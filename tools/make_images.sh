#!/bin/sh
# Renders the link-preview card (og.png) and the app icons with headless
# Chrome. Run after ./build.sh whenever the course list or counts change.
# macOS: uses sips to scale the icon; needs network for the Google Fonts.
set -e
cd "$(dirname "$0")/.."
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
shot() {  # shot <html> <out.png> <w,h>
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
    --allow-file-access-from-files --virtual-time-budget=8000 --window-size="$3" \
    --screenshot="$2" "file://$PWD/$1" >/dev/null 2>&1
}
shot tools/og.html og.png 1200,630
shot tools/icon.html icon-512.png 512,512
sips -z 192 192 icon-512.png --out icon-192.png >/dev/null
sips -z 180 180 icon-512.png --out apple-touch-icon.png >/dev/null
sips -z 48 48 icon-512.png --out favicon-48.png >/dev/null
for f in og.png icon-512.png icon-192.png apple-touch-icon.png favicon-48.png; do
  printf '%-22s %s bytes\n' "$f" "$(wc -c < "$f" | tr -d ' ')"
done
