#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
: "${JAVA_HOME:?set JAVA_HOME}" "${ANDROID_JAR:?android-35/android.jar}" "${BT:?build-tools directory}" "${KEYSTORE:?keystore file}" "${KS_PASS:?local key password}"
export PATH="$JAVA_HOME/bin:$BT:$PATH"
out="${OUT:-$PWD/build}"
d="$(mktemp -d)"
mkdir -p "$d/res/drawable-nodpi" "$d/res/values" "$d/res/values-zh" "$d/classes" "$out"
cp web/media/icon192.png "$d/res/drawable-nodpi/pet.png"
echo '<resources><string name="app_name">Pet Calendar</string></resources>' > "$d/res/values/strings.xml"
echo '<resources><string name="app_name">小栗日历</string></resources>' > "$d/res/values-zh/strings.xml"
aapt2 compile --dir "$d/res" -o "$d/res.zip"
aapt2 link -I "$ANDROID_JAR" --manifest android/AndroidManifest.xml -A web -o "$d/base.apk" "$d/res.zip"
javac -encoding UTF-8 --release 8 -classpath "$ANDROID_JAR" -d "$d/classes" android/*.java
jar cf "$d/app.jar" -C "$d/classes" .
java -cp "$BT/lib/d8.jar" com.android.tools.r8.D8 --min-api 28 --lib "$ANDROID_JAR" --output "$d" "$d/app.jar"
cd "$d"
zip -q base.apk classes.dex
zipalign -f -p 4 base.apk aligned.apk
apk="$out/PetCalendar-Android.apk"
java -jar "$BT/lib/apksigner.jar" sign --ks "$KEYSTORE" --ks-pass env:KS_PASS --out "$apk" aligned.apk
java -jar "$BT/lib/apksigner.jar" verify --verbose --print-certs "$apk"
aapt dump badging "$apk" |head -8
