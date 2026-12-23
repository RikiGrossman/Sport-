#!/bin/sh
# Google Play edition only. Run from repo root after `npx cap add android`, instead of native/setup-android.sh.
# No in-app APK updater, no REQUEST_INSTALL_PACKAGES and no committed debug key: the bundle is signed with the upload key.
set -e
: "${PLAY_APP_ID:?set PLAY_APP_ID to the Play package name}"
J="android/app/src/main/java/$(echo "$PLAY_APP_ID" | tr . /)"
test -d "$J" || { echo "Package folder not found: $J (is capacitor.config.json using $PLAY_APP_ID?)"; exit 1; }
for f in native/GoogleSignInPlugin.java native/play/PlayUpdatePlugin.java native/play/MainActivity.java; do
  sed "s/^package .*;/package $PLAY_APP_ID;/" "$f" > "$J/$(basename "$f")"
done
G=android/app/build.gradle
grep -q "^dependencies {" "$G" || { echo "dependencies block not found"; exit 1; }
sed -i '0,/^dependencies {/s//dependencies {\n    implementation "androidx.credentials:credentials:1.3.0"\n    implementation "androidx.credentials:credentials-play-services-auth:1.3.0"\n    implementation "com.google.android.libraries.identity.googleid:googleid:1.1.1"\n    implementation "com.google.android.play:app-update:2.1.0"/' "$G"
grep -q "com.google.android.play:app-update" "$G" || { echo "dependencies were not added"; exit 1; }
sh native/setup-common.sh "$PLAY_APP_ID"
