#!/bin/sh
# SPDX-License-Identifier: AGPL-3.0-only
set -eu
cd "$(dirname "$0")/.."
out="${OUT:-$PWD/build}"
mkdir -p "$out"
stage="$(mktemp -d)"
node tools/source.mjs --check
node --input-type=module - "$stage" "$out" <<'NODE'
import {mkdirSync,copyFileSync,readFileSync,writeFileSync} from 'node:fs'
import {dirname} from 'node:path'
import {runInNewContext} from 'node:vm'
const [root,out]=process.argv.slice(2)
const read=f=>readFileSync('web/'+f,'utf8')
const assets=JSON.parse(read('sw.js').split('\n')[0].split('assets=')[1])
for(const key of [...assets,'sw.js']){
 if(!/^[\w./-]+$/.test(key)||key.startsWith('/')||key.includes('..'))throw Error(key)
 mkdirSync(dirname(root+'/'+key),{recursive:true})
 copyFileSync('web/'+key,root+'/'+key)
}
writeFileSync(root+'/index.html',read('index.html').replace('<head>','<head><meta name="calendar-static" content="true">'))
const {Almanac,days}=runInNewContext(read('days.js')+'\n'+read('almanac.js')+'\n;({Almanac,days})')
for(const en of [true,false])writeFileSync(out+'/PetCalendar-2027-'+(en?'en':'zh')+'.ics',Almanac.calendar(days,en))
NODE
cp LICENSE NOTICE.md "$stage/"
(cd "$stage" && COPYFILE_DISABLE=1 zip -qXr "$stage.zip" .)
cp "$stage.zip" "$out/PetCalendar-Web.zip"
