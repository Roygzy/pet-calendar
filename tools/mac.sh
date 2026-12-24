#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
out="${OUT:-$PWD/build}"
d="$(mktemp -d)"
app="$d/Pet Calendar Community.app"
a="$app/Contents"
mkdir -p "$out" "$a/MacOS" "$a/Resources"
cp -X mac/Info.plist "$a"
cp -X mac/Fubao.icns "$a/Resources/"
cp -RX web "$a/Resources/"
for arch in x86_64 arm64; do
 swiftc -target "$arch-apple-macosx14.0" -module-cache-path "$out/../.swift-cache" -O mac/main.swift -o "$d/pet-$arch"
done
lipo -create "$d/pet-arm64" "$d/pet-x86_64" -output "$a/MacOS/PetCalendar"
codesign --force -s - "$app"
codesign --verify --deep --strict "$app"
ditto -c -k --keepParent "$app" "$out/PetCalendar-macOS.zip"
ditto --norsrc "$app" "$out/Pet Calendar Community.app"
