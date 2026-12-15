#!/bin/sh
# Play edition only. Run from repo root after `npx cap add android`.
# Adds Google Play in-app updates: the PlayUpdate plugin + Play's app-update library.
set -e
J=android/app/src/main/java/com/baktana/shortworkout/play
test -d "$J" || { echo "Play package folder not found: $J"; exit 1; }
cp native/play/PlayUpdatePlugin.java native/play/MainActivity.java "$J/"
G=android/app/build.gradle
grep -q "^dependencies {" "$G" || { echo "dependencies block not found"; exit 1; }
grep -q "com.google.android.play:app-update" "$G" || sed -i '0,/^dependencies {/s//dependencies {\n    implementation "com.google.android.play:app-update:2.1.0"/' "$G"
grep -n "app-update" "$G"
