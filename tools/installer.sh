#!/bin/sh
# Build the x64 launcher, portable ZIP and a bilingual per-user Windows installer.
set -eu
cd "$(dirname "$0")/.."
out="${OUT:-$PWD/build}"
OUT="$out" sh tools/windows.sh
node --input-type=module - "$out/Pip.ico" <<'NODE'
import {readFileSync,writeFileSync} from 'node:fs'
const png=readFileSync('web/media/icon192.png'), ico=Buffer.alloc(22)
ico.writeUInt16LE(1,2);ico.writeUInt16LE(1,4)
ico[6]=ico[7]=192
ico.writeUInt16LE(1,10);ico.writeUInt16LE(32,12)
ico.writeUInt32LE(png.length,14);ico.writeUInt32LE(22,18)
writeFileSync(process.argv[2],Buffer.concat([ico,png]))
NODE
makensis -INPUTCHARSET UTF8 "-DBUILD=$out" windows/installer.nsi
