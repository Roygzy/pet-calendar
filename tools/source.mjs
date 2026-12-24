// SPDX-License-Identifier: AGPL-3.0-only
// Fixed path list, deterministic stored ZIP. Only rebuild from a reviewed, clean tree.
import {readFileSync,writeFileSync,lstatSync} from 'node:fs'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {crc32} from 'node:zlib'
const root=new URL('../',import.meta.url)
function read(file){
 if(!/^[\w./-]+$/.test(file)||file.startsWith('/')||file.split('/').some(p=>!p||p==='.'||p==='..'||p==='.git'))throw Error('Invalid source path')
 const parts=file.split('/')
 for(let i=1;i<=parts.length;i++){
  if(lstatSync(new URL(parts.slice(0,i).join('/'),root)).isSymbolicLink())throw Error('Symlink in source: '+file)
 }
 if(file!=='server/.env.example'&&/(^|\/)\.env|\.sqlite|\.db$|\.p12$|\.pem$|\.key$|\.keystore$|\.jks$|source-bundle\.js$/.test(file))throw Error('Not distributable: '+file)
 const b=readFileSync(new URL(file,root))
 if(b.length>1500000||b.includes(0))throw Error('Expected small text file: '+file)
 return b
}
export function sourceFiles(){
 const paths=read('tools/source-files.txt').toString().trim().split(/\r?\n/)
 if(new Set(paths).size!==paths.length||paths.length>2000)throw Error('Invalid source manifest')
 return new Map(paths.map(name=>[name,read(name)]))
}
function zip(entries){
 const files=[],directory=[]
 let offset=0
 for(const [name,content] of entries){
  const path=Buffer.from('pet-calendar/'+name)
  const h=Buffer.alloc(30)
  h.writeUInt32LE(0x04034b50)
  h.writeUInt16LE(20,4)
  h.writeUInt16LE(33,12) // 1980-01-01
  h.writeUInt32LE(crc32(content),14)
  h.writeUInt32LE(content.length,18)
  h.writeUInt32LE(content.length,22)
  h.writeUInt16LE(path.length,26)
  const c=Buffer.alloc(46)
  c.writeUInt32LE(0x02014b50)
  c.writeUInt16LE(0x0314,4)
  h.copy(c,6,4,30)
  c.writeUInt32LE((name.endsWith('.sh')?0o100755:0o100644)*65536,38)
  c.writeUInt32LE(offset,42)
  files.push(h,path,content)
  directory.push(c,path)
  offset+=h.length+path.length+content.length
 }
 const dir=Buffer.concat(directory),tail=Buffer.alloc(22)
 tail.writeUInt32LE(0x06054b50)
 tail.writeUInt16LE(entries.size,8);tail.writeUInt16LE(entries.size,10)
 tail.writeUInt32LE(dir.length,12);tail.writeUInt32LE(offset,16)
 return Buffer.concat([...files,dir,tail])
}
export function generate(){
 const inputs=sourceFiles()
 const {version,license}=JSON.parse(inputs.get('package.json'))
 if(license!=='AGPL-3.0-only')throw Error('Check source licensing')
 return 'const communitySource='+JSON.stringify({version,license:inputs.get('LICENSE').toString(),zip:zip(inputs).toString('base64')})+'\n'
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const target=fileURLToPath(new URL('web/source-bundle.js',root))
 const next=generate()
 if(process.argv.includes('--check')){
  if(readFileSync(target,'utf8')!==next)throw Error('Refresh source bundle with node tools/source.mjs')
 }else writeFileSync(target,next)
}
