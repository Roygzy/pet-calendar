// SPDX-License-Identifier: AGPL-3.0-only
import http from 'node:http'
import {readFileSync} from 'node:fs'
import {generate} from '../tools/source.mjs'
import {DatabaseSync} from 'node:sqlite'
import {randomBytes,createHash} from 'node:crypto'
import {readFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {providers} from './providers.mjs'

// Expose only the reviewed bundle, never stream a live checkout or environment.
const prefix='const communitySource='
const sourceData=readFileSync(new URL('../web/source-bundle.js',import.meta.url),'utf8')
const distribution=JSON.parse(sourceData.slice(prefix.length))
const zipBytes=Buffer.from(distribution.zip,'base64')
const hash=s=>createHash('sha256').update(s).digest('hex')
const token=()=>randomBytes(32).toString('hex')
const count=10
export function price(unit=20){
 if(!Number.isSafeInteger(unit)||unit<=0||unit*count*2>500)throw Error('Price out of bounds / 报价超限')
 return unit*count*2
}
export function paid(s,row){
 return s.id===row.session&&s.client_reference_id===row.ref&&s.mode==='payment'&&s.livemode===true&&
   s.payment_status==='paid'&&s.status==='complete'&&s.currency==='cny'&&s.amount_total===row.fen
}
export function service(env={},injected){
 const mode=env.MODE||'offline',demo=mode==='demo',live=mode==='live'
 if(!['offline','live','demo'].includes(mode))throw Error('MODE')
 const ready=demo||live
 const fen=price(Number(env.UNIT_FEN||20))
 if(live&&sourceData!==generate())throw Error('Update corresponding source before live deployment / 正式部署前请更新对应源码')
 if(live&&!env.DB_FILE)throw Error('DB_FILE')
 const provider=live?(injected||providers(env)):null
 const db=new DatabaseSync(live?env.DB_FILE:':memory:')
 db.exec(`PRAGMA secure_delete=ON;
 CREATE TABLE IF NOT EXISTS orders(ref TEXT PRIMARY KEY, ticket TEXT UNIQUE, session TEXT UNIQUE, fen INTEGER, expires INTEGER, paid INTEGER, digest TEXT);
 CREATE TABLE IF NOT EXISTS assets(ref TEXT, slot INTEGER, image TEXT, PRIMARY KEY(ref,slot));`)
 const query=s=>db.prepare(s)
 function purge(){
  query('DELETE FROM orders WHERE expires<=?').run(Date.now())
  query('DELETE FROM assets WHERE NOT EXISTS(SELECT 1 FROM orders WHERE orders.ref=assets.ref)').run()
 }
 purge()
 const timer=setInterval(purge,60000);timer.unref()
 const limits=new Map()
 const origins=new Set([env.PUBLIC_ORIGIN,'null','file://','https://calendar.invalid','http://127.0.0.1:45237'].filter(Boolean))
 const server=http.createServer(async(req,res)=>{
  const en=!req.headers['accept-language']?.startsWith('zh')
  const t=(zh,us)=>en?us:zh
  const send=(status,data,mime='application/json')=>{
   res.writeHead(status,{'Content-Type':mime,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY'})
   res.end(mime==='application/json'?JSON.stringify(data):data)
  }
  const fail=(n,zh,us)=>send(n,{error:t(zh,us)})
  try{
   const path=new URL(req.url,'http://localhost').pathname,origin=req.headers.origin
   const local='http://'+req.headers.host
   if(!live&&!/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(local))return send(403,{})
   res.setHeader('Link','</source.zip>; rel="describedby"; type="application/zip", </license>; rel="license"')
   if((req.method==='GET'||req.method==='HEAD')&&path==='/source.zip'){
    res.setHeader('Content-Disposition','attachment; filename="pet-calendar-'+distribution.version+'-source.zip"')
    res.setHeader('Content-Length',zipBytes.length)
    return send(200,zipBytes,'application/zip')
   }
   if((req.method==='GET'||req.method==='HEAD')&&path==='/license'){
    return send(200,distribution.license,'text/plain;charset=UTF-8')
   }
   if(path==='/return')return send(200,'请返回原应用，在「我的宠物」中继续订单。\nReturn to My pet in your original app and resume your order.','text/plain;charset=UTF-8')
   if(!path.startsWith('/api/')){
    if(req.method!=='GET'||!/^\/(?:((art|media)\/)?[\w.-]+\.(html|webmanifest|css|js|png|svg|txt))?$/.test(path))return send(404,{})
    const file=path==='/'?'/index.html':path
    const type={js:'text/javascript',html:'text/html',css:'text/css',webmanifest:'application/manifest+json',png:'image/png',svg:'image/svg+xml',txt:'text/plain'}[file.split('.').pop()]
    const bytes=await readFile(new URL('../web'+file,import.meta.url)).catch(()=>null)
    if(!bytes)return send(404,{})
    res.setHeader('Content-Security-Policy',"default-src 'self'; img-src 'self' blob: data:; media-src 'self' blob:; connect-src 'self' https:; style-src 'self' 'unsafe-inline'; frame-src 'none'; object-src 'none'; base-uri 'none'")
    return send(200,bytes,type)
   }
   if(origin){
    if(!(live?origins.has(origin):origin===local))return send(403,{})
    res.setHeader('Access-Control-Allow-Origin',origin)
    res.setHeader('Vary','Origin')
    res.setHeader('Access-Control-Allow-Headers','authorization,content-type,accept-language')
    res.setHeader('Access-Control-Allow-Methods','POST, GET, OPTIONS')
   }
   if(req.method==='OPTIONS')return send(204,{})
   if(path==='/api/price'&&req.method==='GET')return send(200,{ready,fen,count,demo,currency:'CNY'})
   if(!ready)return fail(503,'服务未开启','Service offline')
   if(req.method!=='POST'||!req.headers['content-type']?.startsWith('application/json'))return send(415,{})
   const id=req.socket.remoteAddress+'-'+Math.floor(Date.now()/60000)
   if(limits.size>2000)limits.clear()
   limits.set(id,(limits.get(id)||0)+(path==='/api/order'?10:1))
   if(limits.get(id)>180)return fail(429,'稍后重试','Try again later')
   const chunks=[];let bytes=0
   for await(const chunk of req){
    bytes+=chunk.length
    if(bytes>(path==='/api/render'?3500000:2048))return fail(413,'图片过大','Payload too large')
    chunks.push(chunk)
   }
   let data
   try{data=JSON.parse(Buffer.concat(chunks).toString())}catch{return send(400,{})}
   if(path==='/api/order'){
    if(data.fen!==fen||data.consent!==true)return fail(400,'请重新确认价格与授权','Review price and consent')
    const ref=token(),secret=token()
    const s=demo?{id:token(),url:null}:await provider.create(ref,fen,en)
    if(!s.id||(!demo&&new URL(s.url).origin!=='https://checkout.stripe.com'))throw Error('checkout')
    query('INSERT INTO orders VALUES (?,?,?,?,?,?,NULL)').run(ref,hash(secret),s.id,fen,Date.now()+86400000,demo?1:0)
    return send(200,{token:secret,url:s.url,reference:ref.slice(0,12)})
   }
   const ticket=req.headers.authorization?.match(/^Bearer ([a-f0-9]{64})$/)?.[1]
   const row=ticket&&query('SELECT * FROM orders WHERE ticket=? AND expires>?').get(hash(ticket),Date.now())
   if(!row)return fail(401,'订单无效或已过期','Invalid or expired order')
   if(path==='/api/status'){
    if(!row.paid&&paid(await provider.status(row.session),row)){
     query('UPDATE orders SET paid=1 WHERE ref=?').run(row.ref);row.paid=1
    }
    return send(200,{paid:!!row.paid})
   }
   if(path!=='/api/render')return send(404,{})
   if(!row.paid)return fail(402,'等待收款','Payment required')
   const {images,i,consent}=data
   if(consent!==true||!Number.isInteger(i)||i<0||i>=count||!Array.isArray(images)||![2,3].includes(images.length)||
      images.some(x=>typeof x!=='string'||x.length>1100000||!/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+=*$/.test(x)))return fail(400,'照片格式错误','Invalid photos')
   const digest=hash(JSON.stringify(images))
   if(row.digest&&digest!==row.digest)return fail(409,'照片与订单不符','Photos changed')
   const asset=n=>query('SELECT image FROM assets WHERE ref=? AND slot=?').get(row.ref,n)
   const cached=asset(i)
   if(cached?.image)return send(200,cached)
   if(cached)return fail(409,'任务处理中或结果待核对，请勿重新付款','Pending or needs support. Do not pay again.')
   if(i>0&&!asset(i-1)?.image)return fail(409,'请按顺序生成','Complete the previous pose first')
   if(!row.digest)query('UPDATE orders SET digest=? WHERE ref=?').run(digest,row.ref)
   // Reserve before leaving this synchronous section. An ambiguous failure stays locked.
   query('INSERT INTO assets VALUES (?,?,NULL)').run(row.ref,i)
   const input=i?[images[i%images.length],asset(0).image]:images
   const image=demo?images[i%images.length]:await provider.render(input,i)
   query('UPDATE assets SET image=? WHERE ref=? AND slot=?').run(image,row.ref,i)
   return send(200,{image})
  }catch{return fail(502,'服务暂不可用。如已支付，请保留订单号，勿重复付款','Service unavailable. Keep your order reference and do not pay twice.')}
 })
 server.on('close',()=>{clearInterval(timer);db.close()})
 return server
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 process.umask(0o077)
 const port=Number(process.env.PORT||8788)
 service(process.env).listen(port,'127.0.0.1',()=>console.log('Pet Calendar / 爱宠日历  http://127.0.0.1:'+port))
}
