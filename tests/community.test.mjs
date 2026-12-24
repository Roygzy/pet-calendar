import {test} from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFileSync,readdirSync} from 'node:fs'
import {once} from 'node:events'
import {service} from '../server/app.mjs'
const read=p=>readFileSync(new URL('../'+p,import.meta.url))
const source=p=>read(p).toString()
test('each widget photo is exactly its dated Web drawing',()=>{
 const ctx=vm.createContext({})
 vm.runInContext(source('web/days.js'),ctx)
 for(let i=1;i<=12;i++)vm.runInContext(source('web/art/m'+i+'.js'),ctx)
 const {days,art}=vm.runInContext('({days,art})',ctx)
 for(const d of days){
  const actual=read('ios/Widget/Days/'+d.date.slice(5)+'.jpg')
  assert.equal(actual.readUInt16BE(),0xffd8)
  assert.equal(art[d.tile],'data:image/jpeg;base64,'+actual.toString('base64'),d.date)
 }
})
test('every gesture frame and synthesized clip is bundled',()=>{
 const {scenes,poses,sounds}=vm.runInNewContext(['days.js','art/poses.js','media/audio.js'].map(p=>source('web/'+p)).join('\n')+'\n;({scenes,poses,sounds})')
 assert.equal(poses.length,48)
 const names=['garden.wav']
 for(const [name,scene] of Object.entries(scenes)){
  for(const f of scene.frames)assert.match(poses[f.id-1],/^data:image\/jpeg;base64,/)
  for(let i=0;i<3;i++)names.push(name+i+'.wav')
 }
 for(const name of names){
  const wav=Buffer.from(sounds[name],'base64')
  assert.equal(wav.toString('ascii',0,4),'RIFF')
  assert.equal(wav.readUInt32LE(4),wav.length-8)
 }
})
test('offline host exposes all cached assets and keeps private paths outside the static site',async t=>{
 const s=service()
 s.listen(0,'127.0.0.1')
 await once(s,'listening')
 t.after(()=>s.close())
 const request=p=>fetch('http://127.0.0.1:'+s.address().port+'/'+p)
 const list=JSON.parse(source('web/sw.js').split('\n')[0].split('assets=')[1])
 for(const name of list){
  const res=await request(name)
  assert.equal(res.status,200,name)
  assert.ok(Buffer.from(await res.arrayBuffer()).equals(read('web/'+name)),name)
 }
 for(const p of ['server/.env.example','server/app.mjs','.git/config','photos/index.jpg','private/orders.db','LICENSE']){
  assert.equal((await request(p)).status,404,p)
 }
 assert.equal((await (await request('api/price')).json()).ready,false)
})
test('examples have no production credentials and public scripts parse',()=>{
 const settings=source('server/.env.example')
 assert.match(settings,/^MODE=offline$/m)
 for(const key of ['DB_FILE','STRIPE_SECRET_KEY','DASHSCOPE_API_KEY','WORKSPACE_ID','PUBLIC_ORIGIN']){
  assert.match(settings,new RegExp('^'+key+'=$','m'))
 }
 for(const p of readdirSync(new URL('../web/',import.meta.url)).filter(p=>p.endsWith('.js'))){
  new vm.Script(source('web/'+p),{filename:p})
 }
})
