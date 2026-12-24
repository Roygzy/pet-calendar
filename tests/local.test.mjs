// SPDX-License-Identifier: AGPL-3.0-only
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8')
const {Almanac,days}=runInNewContext(read('web/days.js')+'\n'+read('web/almanac.js')+'\n;({Almanac,days})')
const byDate=(md,en=false)=>Almanac.info(days.find(d=>d.date==='2027-'+md),en)

test('UTC+8 almanac follows all 365 days and 24 solar terms independently of device locale',()=>{
 const last=[24,23,24,24,26,26,28,30,1,3,3,4]
 const months=[12,1,2,3,4,5,6,7,9,10,11,12]
 let prev
 for(const d of days){
  const now=Almanac.info(d)
  assert.ok(now.date>=1&&now.date<=30)
  if(prev){
   if(now.date===1){
    assert.ok([29,30].includes(prev.date))
    assert.equal(now.month,prev.month%12+1)
   }else{
    assert.equal(now.date,prev.date+1)
    assert.equal(now.month,prev.month)
   }
  }
  prev=now
 }
 for(let i=0;i<12;i++){
  const month=days.filter(d=>d.mo===i+1)
  const a=Almanac.info(month.at(-1))
  assert.equal(a.date,last[i])
  assert.equal(a.month,months[i])
  assert.equal(month.filter(d=>Almanac.info(d).term).length,2)
 }
 assert.equal(byDate('02-05').festival,'除夕')
 assert.equal(byDate('02-06').label,'正月初一 · 春节')
 assert.equal(byDate('04-07').name,'三月初一')
 assert.equal(byDate('06-09').festival,'端午')
 assert.equal(byDate('09-15',true).festival,'Mid-Autumn Festival')
 assert.equal(byDate('12-22').term,'冬至')
})
test('holiday calendar exports local all-day intervals without inserting user content',()=>{
 for(const en of [false,true]){
  const file=Almanac.calendar(days.map(d=>({...d,text:'HIDDEN',q:'HIDDEN',source:'HIDDEN'})),en)
  assert.ok(!file.includes('HIDDEN'))
  const events=file.split('BEGIN:VEVENT\r\n').slice(1)
  assert.equal(events.length,37)
  assert.equal(new Set(events.map(e=>e.split('\r\n')[0])).size,37)
  assert.match(file,/DTSTART;VALUE=DATE:20270206\r\nDTEND;VALUE=DATE:20270207/)
  assert.ok(file.split('\r\n').every(s=>Buffer.byteLength(s)<=75))
  assert.ok(file.endsWith('END:VCALENDAR\r\n'))
 }
})
test('HarmonyOS package restricts the bridge and ships localized permission labels',()=>{
 const app=JSON.parse(read('harmony/AppScope/app.json5')).app
 assert.equal(app.versionName,JSON.parse(read('package.json')).version)
 const m=JSON.parse(read('harmony/entry/src/main/module.json5')).module
 assert.deepEqual(m.deviceTypes,['phone','tablet'])
 assert.deepEqual(m.requestPermissions.map(p=>p.name).sort(),['ohos.permission.INTERNET','ohos.permission.MICROPHONE'])
 const source=read('harmony/entry/src/main/ets/pages/Index.ets')
 assert.match(source,/resource:\/\/rawfile\/web\//)
 assert.match(source,/TYPE_AUDIO_CAPTURE/)
 assert.match(source,/DocumentViewPicker/)
 for(const locale of ['en_US','zh_CN']){
  const strings=JSON.parse(read('harmony/AppScope/resources/'+locale+'/element/string.json')).string
  assert.ok(strings.some(s=>s.name==='microphone_reason'&&s.value))
 }
})
test('HarmonyOS exports bounded byte chunks and does not discard an in-progress save',async()=>{
 const events=[]
 const sandbox={window:{},read:()=>true,en:false,document:{addEventListener(){}},toast:()=>{},t:x=>x,
  file64:async part=>Buffer.from(await part.arrayBuffer()).toString('base64')}
 const bridge=sandbox.window.CalendarHarmony={
  begin:n=>(events.push(n),true),
  append:part=>(events.push(Buffer.from(part,'base64')),true),
  finish:share=>(events.push(share),true),discard:()=>events.push('cancel')
 }
 const {harmonyFile,calendarResult}=runInNewContext(read('web/local.js')+'\n;({harmonyFile,calendarResult})',sandbox)
 const file=new File([Buffer.alloc(210001,7)],'2027.jpg')
 await harmonyFile(file,true)
 assert.equal(events.length,5)
 assert.deepEqual(Buffer.concat(events.slice(1,4)),Buffer.alloc(210001,7))
 assert.equal(events.at(-1),true)
 await harmonyFile(file)
 assert.equal(events.length,5)
 calendarResult(true)
 bridge.append=()=>false
 await harmonyFile(file)
 assert.equal(events.at(-1),'cancel')
})
