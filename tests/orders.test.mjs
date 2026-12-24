import {test} from 'node:test'
import assert from 'node:assert/strict'
import {service,price} from '../server/app.mjs'
import {once} from 'node:events'
const images=['data:image/jpeg;base64,/9j/AA==','data:image/jpeg;base64,/9j/BA==']
test('CNY fen ceiling',()=>{
 assert.equal(price(),400);assert.equal(price(25),500)
 for(const n of [26,0,NaN,1.2,-1])assert.throws(()=>price(n))
})
async function start(t,env,provider){
 const server=service(env,provider)
 server.listen(0,'127.0.0.1');await once(server,'listening')
 t.after(()=>server.close())
 return async(path,data,secret)=>{
  const r=await fetch('http://127.0.0.1:'+server.address().port+'/api/'+path,{
   method:data?'POST':'GET',headers:{'Content-Type':'application/json',Authorization:'Bearer '+secret},
   body:JSON.stringify(data)
  })
  return [r.status,await r.json()]
 }
}
test('free mode never creates a charge',async t=>{
 const call=await start(t,{})
 assert.equal((await call('price'))[1].ready,false)
 assert.equal((await call('order',{fen:400,consent:true}))[0],503)
})
test('demo is explicit and isolated',async t=>{
 const call=await start(t,{MODE:'demo'})
 const [,r]=await call('order',{fen:400,consent:true})
 assert.equal(r.url,null)
 assert.equal((await call('render',{i:0,images,consent:true},r.token))[1].image,images[0])
})
test('server verification, replay, scope, 10-slot budget and failed-request lock',async t=>{
 let session,calls=0
 const provider={
  create:async(ref,fen)=>{
   session={id:'cs_x',client_reference_id:ref,currency:'cny',amount_total:fen,mode:'payment',livemode:true,status:'complete',payment_status:'unpaid'}
   return {...session,url:'https://checkout.stripe.com/test'}
  },
  status:async()=>session,
  render:async(img,i)=>{calls++;if(i===9)throw Error();await new Promise(r=>setTimeout(r,25));return img[0]}
 }
 const call=await start(t,{MODE:'live',DB_FILE:':memory:'},provider)
 assert.equal((await call('order',{fen:1,consent:true}))[0],400)
 const [,r]=await call('order',{fen:400,consent:true})
 const draw=(i,x=images)=>call('render',{i,images:x,consent:true},r.token)
 assert.equal((await call('status',{},'bad'))[0],401)
 assert.equal((await draw(0))[0],402)
 assert.equal((await call('status',{},r.token))[1].paid,false)
 session.payment_status='paid'
 for(const [k,v] of Object.entries({currency:'usd',amount_total:1,mode:'setup',id:'bad',livemode:false,client_reference_id:'bad',status:'open'})){
  const old=session[k];session[k]=v
  assert.equal((await call('status',{},r.token))[1].paid,false)
  session[k]=old
 }
 assert.equal((await call('status',{},r.token))[1].paid,true)
 assert.equal((await draw(1))[0],409)
 assert.equal((await draw(10))[0],400)
 assert.equal((await draw(0,['x','y']))[0],400)
 const race=await Promise.all([draw(0),draw(0)])
 assert.ok(race.some(x=>x[0]===200));assert.equal(calls,1)
 assert.equal((await draw(0))[0],200)
 assert.equal((await draw(1,images.slice().reverse()))[0],409)
 for(let i=1;i<9;i++)assert.equal((await draw(i))[0],200)
 assert.equal((await draw(9))[0],502)
 assert.equal((await draw(9))[0],409)
 assert.equal(calls,10)
})
