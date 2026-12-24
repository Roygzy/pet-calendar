#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
out="${OUT:-$PWD/build}"
mkdir -p "$out"
dir="$(mktemp -d)"
cp windows/main.go "$dir/"
cp -R web "$dir/"
cd "$dir"
CGO_ENABLED=0 GOOS=windows GOARCH=amd64 go build -trimpath -ldflags="-s -w -H windowsgui" -o "$out/PetCalendar-2027.exe" main.go
cd "$out"
zip -q PetCalendar-Windows-x64.zip PetCalendar-2027.exe
