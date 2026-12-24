#!/bin/sh
# An unsigned developer payload. Apple signing is required for on-device installation.
set -eu
cd "$(dirname "$0")/.."
out="${OUT:-$PWD/build}"
stage="$(mktemp -d)"
mkdir -p "$out" "$stage/Payload"
xcodebuild -project ios/Fubao.xcodeproj -scheme Fubao -configuration Release \
  -destination 'generic/platform=iOS' -derivedDataPath "$stage/DerivedData" \
  CODE_SIGNING_ALLOWED=NO build
ditto --norsrc "$stage/DerivedData/Build/Products/Release-iphoneos/Fubao.app" "$stage/Payload/Fubao.app"
cd "$stage"
test -f Payload/Fubao.app/PlugIns/FubaoWidget.appex/FubaoWidget
test -f Payload/Fubao.app/Fubao
test -f Payload/Fubao.app/web/source-bundle.js
# Remove local source paths from the Mach-O debug symbols before publishing.
xcrun strip -S Payload/Fubao.app/Fubao
xcrun strip -S Payload/Fubao.app/PlugIns/FubaoWidget.appex/FubaoWidget
COPYFILE_DISABLE=1 zip -Xqry "$stage/unsigned.ipa" Payload
cp "$stage/unsigned.ipa" "$out/PetCalendar-iOS-unsigned.ipa"
