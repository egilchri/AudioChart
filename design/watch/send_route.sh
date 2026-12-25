#!/bin/zsh
# Send a route GPX (AudioChart's Routes panel → ⬇ Export) to the watch.
#   design/watch/send_route.sh [file.gpx]     (default: newest .gpx in ~/Downloads)
# Works with the emulator or a real watch connected over adb (Wi-Fi debugging).
# The watch app picks it up within a second if it's running, else on Start.
set -e
ADB=~/Library/Android/sdk/platform-tools/adb
GPX=${1:-$(ls -t ~/Downloads/*.gpx 2>/dev/null | head -1)}
[ -f "$GPX" ] || { echo "No GPX file found (export one from AudioChart's Routes panel)."; exit 1; }
DEST=/sdcard/Android/data/com.egilchri.audiochart.watch/files
$ADB shell mkdir -p $DEST
$ADB push "$GPX" $DEST/route.gpx.tmp >/dev/null
$ADB shell mv $DEST/route.gpx.tmp $DEST/route.gpx
echo "Sent $(basename "$GPX") to the watch."
