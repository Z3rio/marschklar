#!/usr/bin/env bash
# Renders design/artwork.html to assets/images. Needs ffmpeg. Usage: CHROME=/path/to/chrome scripts/make-artwork.sh
set -euo pipefail
cd "$(dirname "$0")/.."
root=$(pwd -W 2>/dev/null || pwd)
tmp=$(mktemp -d)
win=$(cd "$tmp" && (pwd -W 2>/dev/null || pwd))
# render <output> <width> <height> <query> [ffmpeg options]
render() {
  # The page is smaller than the window in headless Chrome, so use a larger window and crop.
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 --allow-file-access-from-files \
    --default-background-color=00000000 --virtual-time-budget=8000 --window-size=$(($2 + 200)),$(($3 + 200)) \
    --screenshot="$win/shot.png" "file:///$root/design/artwork.html?w=$2&h=$3&$4" >/dev/null 2>&1
  for _ in $(seq 40); do [ -s "$tmp/shot.png" ] && break; sleep 0.25; done # Chrome on Windows returns early
  sleep 0.5
  ffmpeg -v error -y -i "$win/shot.png" -vf "crop=$2:$3:0:0" ${5:-} "$root/assets/images/$1"
  rm "$tmp/shot.png"
}
render terrain-spruce.jpg 1290 1200 "terrain=spruce&seed=7" "-q:v 3"
render terrain-lingon.jpg 1290 1200 "terrain=lingon&seed=19" "-q:v 3"
render icon.png 1024 1024 "terrain=spruce&seed=7&deep=1&m=760" "-pix_fmt rgb24" # iOS icons may not have alpha
render icon-background.png 1024 1024 "terrain=spruce&seed=7&deep=1" "-pix_fmt rgb24"
render icon-foreground.png 1024 1024 "m=460"
render splash.png 480 480 "m=440"
rm -r "$tmp"
