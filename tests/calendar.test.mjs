import {test} from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFileSync} from 'node:fs'
function src(path){return readFileSync(new URL('../'+path,import.meta.url),'utf8')}
const c=vm.createContext({})
for(const name of ['days','chinese','english','reading-core']) vm.runInContext(src('web/'+name+'.js'),c)
const {days,Readings:R}=vm.runInContext('({days,Readings})',c)
const dates=days.map(d=>d.date)
test('365 real 2027 dates with independent illustrations',()=>{
 for(let i=1;i<=12;i++)vm.runInContext(src('web/art/m'+i+'.js'),c)
 const art=vm.runInContext('art',c)
 assert.equal(days.length,365)
 assert.equal(new Set(days.map(d=>art[d.tile])).size,365)
 for(const [i,d] of days.entries()){
  const ref=new Date(Date.UTC(2027,0,i+1))
  assert.equal(ref.toISOString().slice(0,10),d.date)
  assert.equal(d.seq,i+1)
  assert.equal(d.dow,(ref.getUTCDay()+6)%7)
  assert.match(art[d.tile],/^data:image\/jpeg;base64,/)
 }
})
for(const en of [false,true]){
 const pool=R.library(en,days), lang=en?'en':'zh'
 const year=p=>R.schedule(pool,dates,p)
 const keys=p=>year(p).map(x=>x.id)
 test(lang+' — independently sourced readings, styles and default widget edition',()=>{
  const widget=JSON.parse(src('ios/Widget/Days/'+(en?'english':'calendar')+'.json'))
  assert.equal(pool.length,en?402:376)
  assert.equal(new Set(pool.map(x=>x.q)).size,pool.length)
  assert.equal(new Set(pool.map(x=>x.id)).size,pool.length)
  if(en)assert.equal(new Set(pool.map(x=>x.n)).size,pool.length)
  for(const e of pool){
   assert.ok(R.categories.includes(e.style))
   for(const k of ['q','a','b','source','n'])assert.ok(e[k]?.trim(),e.id+' '+k)
   if(en){
    assert.match(e.url,/^https:\/\/www\.gutenberg\.org\//)
    assert.ok(e.detail.trim())
    assert.doesNotMatch([e.q,e.a,e.b,e.n,e.source,e.detail].join(' '),/\p{Script=Han}|Confucius|Lao Tzu|Li Bai/u)
   }
   for(const f of ['tile','date','seq','day','mo','dow'])assert.ok(!(f in e))
  }
  assert.equal(Object.keys(widget).length,365)
  for(const [i,e] of year(R.reader()).entries()){
   const {mo,day,dow,date}=days[i]
   assert.deepEqual(widget[date.slice(5)],{mo,day,dow,q:e.q,source:e.source})
  }
 })
 test(lang+' — all 31 nonempty style mixes use their entire pool before repeating',()=>{
  for(let mask=1;mask<32;mask++){
   const profile=R.reader('Test',8719)
   profile.styles=R.categories.filter((_,i)=>mask&(1<<i))
   const count=pool.filter(x=>profile.styles.includes(x.style)).length
   const deck=year(profile), initial=keys(profile)
   assert.equal(deck.length,365)
   assert.ok(deck.every(x=>profile.styles.includes(x.style)))
   assert.equal(new Set(initial.slice(0,count)).size,Math.min(365,count))
   assert.deepEqual(initial,keys(profile))
   assert.notDeepEqual(initial,keys({...profile,seed:893}))
   for(const idx of [0,156,364]){
    const before=keys(profile)
    R.next(pool,dates,profile,idx)
    const after=keys(profile)
    assert.notEqual(after[idx],before[idx])
    assert.ok(after.every((x,i)=>i===idx||before[i]===x))
    assert.ok(after[idx]!==after[idx-1]&&after[idx]!==after[idx+1])
    assert.ok(year(profile).every(x=>profile.styles.includes(x.style)))
    if(count>365)assert.equal(new Set(after).size,365)
   }
   const {profiles,active}=R.normalize(JSON.parse(JSON.stringify({profiles:[R.reader(),profile],active:1})))
   assert.equal(active,1)
   assert.deepEqual(keys(profiles[1]),keys(profile))
   assert.deepEqual(keys(profiles[0]),keys(R.reader()))
   profiles[1].custom={}
   assert.deepEqual(keys(profiles[1]),initial)
  }
 })
 test(lang+' — repeated daily replacements leave the other dates intact',()=>{
  const profile=R.reader(),original=keys(profile)
  for(let i=0;i<50;i++){
   const before=keys(profile)[364]
   R.next(pool,dates,profile,364)
   const after=keys(profile)
   assert.notEqual(before,after[364])
   assert.equal(new Set(after).size,365)
   assert.deepEqual(original.slice(0,364),after.slice(0,364))
  }
 })
}
test('empty or invalid local profiles revert to a usable calendar',()=>{
 const safe=R.normalize({active:99,profiles:[{styles:[]},{styles:['none']},null]})
 assert.equal(safe.active,0)
 assert.deepEqual(safe.profiles[0],R.reader())
})
