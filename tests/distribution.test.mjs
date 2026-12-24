// SPDX-License-Identifier: AGPL-3.0-only
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8')

test('both install guides point to the same release and phone app',()=>{
 const {version}=JSON.parse(read('package.json'))
 for(const file of ['README.md','README.en.md']){
  const doc=read(file)
  for(const suffix of ['macOS-universal.dmg','Windows-x64-Setup.exe','Windows-x64.zip','Android.apk','iOS-unsigned.ipa','HarmonyOS-unsigned.hap','Web.zip','SHA256SUMS.txt']){
   const name=suffix==='SHA256SUMS.txt'?suffix:'PetCalendar-'+version+'-'+suffix
   assert.ok(doc.includes('/releases/download/v'+version+'/'+name+')'),file+' '+name)
  }
  assert.ok(doc.includes('https://roygzy.github.io/pet-calendar/'))
 }
 for(const file of ['android/AndroidManifest.xml','mac/Info.plist','ios/Fubao.xcodeproj/project.pbxproj','windows/installer.nsi']){
  assert.ok(read(file).includes(version),file)
 }
})

for(const path of ['/','/pet-calendar/'])test('offline navigation is confined to '+path,async()=>{
 const origin='https://example.org',scope=origin+path
 const callbacks={},files=new Map(),other='petcalendar-community-2027-220-%2Fother%2F'
 const expired='petcalendar-community-2027-220-'+encodeURIComponent(path)
 const deleted=[]
 runInNewContext(read('web/sw.js'),{
  URL,self:{registration:{scope},location:{origin},clients:{claim(){}},skipWaiting(){},
   addEventListener:(name,fn)=>callbacks[name]=fn},
  caches:{open:async()=>({put:(key,res)=>files.set(key,res),match:key=>files.get(key)}),
   keys:()=>[other,expired],delete:key=>deleted.push(key)},
  fetch:url=>({url,ok:true,headers:{get:()=>''}})
 })
 for(const event of ['install','activate']){
  let result
  callbacks[event]({waitUntil:p=>result=p})
  await result
 }
 assert.deepEqual(deleted,[expired])
 assert.ok([...files.keys()].every(key=>key.startsWith(scope)))
 function request(url,method='GET'){
  let result
  callbacks.fetch({request:{url,method},respondWith:p=>result=p})
  return result
 }
 assert.equal((await request(scope)).url,scope)
 assert.equal((await request(scope+'index.html?launch')).url,scope)
 assert.equal((await request(scope+'art/m12.js')).url,scope+'art/m12.js')
 assert.equal(request(scope+'api/price'),undefined)
 assert.equal(request('https://other.example.org'+path+'index.html'),undefined)
 assert.equal(request(scope,'POST'),undefined)
 if(path!=='/')assert.equal(request(origin+'/index.html'),undefined)
})
