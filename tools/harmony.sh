#!/bin/sh
# SPDX-License-Identifier: AGPL-3.0-only
# Run with the HarmonyOS command-line tools on PATH. No signing material required.
set -eu
cd "$(dirname "$0")/.."
root="$PWD"
out="${OUT:-$root/build}"
"${CALENDAR_NODE:-node}" tools/source.mjs --check
mkdir -p "$out" harmony/AppScope/resources/base/media harmony/entry/src/main/resources/rawfile
cp web/media/icon512.png harmony/AppScope/resources/base/media/icon.png
# Use the offline asset manifest instead of copying user-generated or ignored files.
"${CALENDAR_NODE:-node}" --input-type=module <<'NODE'
import {readFileSync,copyFileSync,mkdirSync,writeFileSync,rmSync} from 'node:fs'
import {dirname} from 'node:path'
const base='harmony/entry/src/main/resources/rawfile/web/'
const paths=JSON.parse(readFileSync('web/sw.js','utf8').split('\n')[0].split('assets=')[1])
rmSync(base,{recursive:true,force:true})
for(const name of [...paths,'sw.js']){
 if(!/^[a-z0-9_./-]+$/i.test(name)||name.startsWith('/')||name.includes('..'))throw Error(name)
 mkdirSync(dirname(base+name),{recursive:true})
 copyFileSync('web/'+name,base+name)
}
const policy="default-src 'self' resource:; object-src 'none'; frame-src 'none'; base-uri 'none'; style-src 'self' resource: 'unsafe-inline'; img-src 'self' resource: blob: data:; media-src 'self' resource: blob: data:; connect-src https:"
const file=base+'index.html'
writeFileSync(file,readFileSync(file,'utf8').replace('<meta charset="utf-8">','<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="'+policy+'">'))
NODE
if [ "${1:-}" = "--prepare" ]; then exit 0; fi
cd harmony
ohpm install
hvigorw --mode module -p product=default -p module=entry@default -p buildMode=release assembleHap --no-daemon
hap=entry/build/default/outputs/default/entry-default-unsigned.hap
test -s "$hap"
unzip -tq "$hap"
unzip -p "$hap" resources/rawfile/web/source-bundle.js | cmp - "$root/web/source-bundle.js"
cp "$hap" "$out/PetCalendar-HarmonyOS-unsigned.hap"
