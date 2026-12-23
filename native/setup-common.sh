#!/bin/sh
# Shared by both editions (called from setup-android.sh and play/setup-play.sh). Argument: the app's package name.
set -e
ID="$1"
J="android/app/src/main/java/$(echo "$ID" | tr . /)"
test -d "$J" || { echo "Package folder not found: $J"; exit 1; }
for f in native/WorkoutTimerPlugin.java native/WorkoutTimerService.java; do
  sed "s/^package .*;/package $ID;/" "$f" > "$J/$(basename "$f")"
done
mkdir -p android/app/src/main/res/drawable
cp native/res/ic_stat_workout.xml android/app/src/main/res/drawable/
M=android/app/src/main/AndroidManifest.xml
if ! grep -q WorkoutTimerService "$M"; then
  sed -i 's#<manifest xmlns:android="http://schemas.android.com/apk/res/android"#& xmlns:tools="http://schemas.android.com/tools"#' "$M"
  sed -i 's#^\( *\)</application>#\1    <service android:name=".WorkoutTimerService" android:exported="false" android:foregroundServiceType="mediaPlayback" />\n&#' "$M"
  for p in FOREGROUND_SERVICE FOREGROUND_SERVICE_MEDIA_PLAYBACK WAKE_LOCK VIBRATE POST_NOTIFICATIONS; do
    sed -i "s#</manifest>#    <uses-permission android:name=\"android.permission.$p\" />\n</manifest>#" "$M"
  done
  # The notifications plugin declares it; the reminder does not need exact alarms and Play restricts them
  sed -i 's#</manifest>#    <uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" tools:node="remove" />\n</manifest>#' "$M"
fi
grep -q 'WorkoutTimerService' "$M" && grep -q 'xmlns:tools' "$M" || { echo "manifest was not updated"; exit 1; }
