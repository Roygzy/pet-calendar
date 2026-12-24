import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {once} from 'node:events'
import {crc32} from 'node:zlib'
import {service} from '../server/app.mjs'
import {generate,sourceFiles} from '../tools/source.mjs'
const text=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8')
const bundle=text('web/source-bundle.js')
const {license,version,zip}=JSON.parse(bundle.slice('const communitySource='.length))
const data=Buffer.from(zip,'base64')

test('community release uses AGPL v3 only and keeps third-party notices',()=>{
 const pkg=JSON.parse(text('package.json'))
 assert.equal(pkg.license,'AGPL-3.0-only')
 assert.equal(version,pkg.version)
 assert.equal(license,text('LICENSE'))
 assert.match(license,/GNU AFFERO GENERAL PUBLIC LICENSE/)
 assert.match(license,/Remote Network Interaction/)
 assert.match(text('web/poetry-license.txt'),/JackeyGao/)
 assert.match(text('web/index.html'),/id="sourceNav"/)
 assert.match(text('.github/pull_request_template.md'),/CLA v1.0/)
})
test('offline ZIP matches the reviewed source tree and contains no recursive or runtime data',()=>{
 assert.equal(generate(),bundle)
 const sources=sourceFiles()
 const entries=new Map()
 let offset=0
 while(data.readUInt32LE(offset)===0x04034b50){
  const size=data.readUInt32LE(offset+18),n=data.readUInt16LE(offset+26)
  const file=data.toString('utf8',offset+30,offset+30+n)
  assert.ok(file.startsWith('pet-calendar/'))
  const name=file.slice(13)
  const bytes=data.subarray(offset+30+n,offset+30+n+size)
  assert.equal(crc32(bytes),data.readUInt32LE(offset+14))
  assert.ok(sources.has(name)&&sources.get(name).equals(bytes),name)
  assert.ok(!entries.has(name))
  entries.set(name,bytes)
  offset+=30+n+size
 }
 assert.equal(entries.size,sources.size)
 assert.equal(data.readUInt32LE(offset),0x02014b50)
 assert.equal(data.readUInt32LE(data.length-22),0x06054b50)
 for(const file of ['LICENSE','CLA.md','BRAND.md','COMMERCIAL.md','tools/source-files.txt','tools/source.mjs','tools/art/pip.js','tools/art/audio.mjs','ios/Fubao.swift','android/CalendarActivity.java','windows/main.go','mac/main.swift','web/community.js','server/app.mjs','server/providers.mjs'])assert.ok(entries.has(file),file)
 for(const file of ['web/source-bundle.js','server/.env','private/orders.db','.git/config'])assert.ok(!entries.has(file))
})
for(const mode of ['offline','demo','live'])test(mode+' exposes free corresponding source without authentication',async t=>{
 const s=service({MODE:mode,DB_FILE:':memory:'},{})
 s.listen(0,'127.0.0.1')
 await once(s,'listening')
 t.after(()=>s.close())
 const get=(path,method='GET')=>fetch('http://127.0.0.1:'+s.address().port+path,{method})
 const res=await get('/source.zip')
 assert.equal(res.status,200)
 assert.equal(res.headers.get('content-type'),'application/zip')
 assert.ok(Buffer.from(await res.arrayBuffer()).equals(data))
 assert.equal(await (await get('/license')).text(),license)
 assert.match((await get('/api/price')).headers.get('Link'),/source\.zip/)
 assert.equal((await get('/source.zip','HEAD')).headers.get('content-length'),String(data.length))
 assert.equal((await get('/source.zip','POST')).status,404)
})
