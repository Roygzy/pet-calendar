#!/bin/sh
# Build a universal drag-to-Applications disk image using macOS.
set -eu
cd "$(dirname "$0")/.."
out="${OUT:-$PWD/build}"
OUT="$out" sh tools/mac.sh
stage="$(mktemp -d)"
ditto -xk "$out/PetCalendar-macOS.zip" "$stage"
codesign --verify --deep --strict "$stage/Pet Calendar Community.app"
ln -s /Applications "$stage/Applications"
cp -X LICENSE "$stage/LICENSE.txt"
cp -X NOTICE.md "$stage/NOTICE.md"
cp -X web/poetry-license.txt "$stage/poetry-license.txt"
hdiutil create -volname "Pet Calendar 2027" -srcfolder "$stage" -fs HFS+ -format UDZO -ov "$out/PetCalendar.dmg"
hdiutil verify "$out/PetCalendar.dmg"
