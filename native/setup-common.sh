#!/bin/sh
# Shared by both editions (called from setup-android.sh and play/setup-play.sh). Argument: the app's package name.
set -e
ID="$1"
J="android/app/src/main/java/$(echo "$ID" | tr . /)"
test -d "$J" || { echo "Package folder not found: $J"; exit 1; }
mkdir -p android/app/src/main/res/drawable
cp native/res/ic_stat_workout.xml android/app/src/main/res/drawable/
M=android/app/src/main/AndroidManifest.xml
if ! grep -q SCHEDULE_EXACT_ALARM "$M"; then
  sed -i 's#<manifest xmlns:android="http://schemas.android.com/apk/res/android"#& xmlns:tools="http://schemas.android.com/tools"#' "$M"
  # The notifications plugin declares it; the reminder does not need exact alarms and Play restricts them
  sed -i 's#</manifest>#    <uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" tools:node="remove" />
</manifest>#' "$M"
fi
grep -q 'xmlns:tools' "$M" || { echo "manifest was not updated"; exit 1; }
