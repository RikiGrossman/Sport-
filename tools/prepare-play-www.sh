#!/bin/sh
# www for the Google Play edition: the regular web files, without the GitHub self-update code.
set -e
npm run prepare-www
rm www/js/update-check.js
sed -i '/js\/update-check\.js/d' www/index.html
sed -i "s#'js/update-check\.js',##" www/sw.js
if grep -rnE "update-check|ApkInstaller|releases/tags" www --include=*.js --include=*.html --exclude=capacitor.js; then
  echo "self-update code is still in the Play build"; exit 1
fi
