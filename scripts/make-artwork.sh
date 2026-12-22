#!/usr/bin/env bash
# Renders design/map.html to assets/images. Needs ffmpeg. Usage: CHROME=/path/to/chrome scripts/make-artwork.sh
set -euo pipefail
cd "$(dirname "$0")/.."
root=$(pwd -W 2>/dev/null || pwd)
tmp=$(mktemp -d)
win=$(cd "$tmp" && (pwd -W 2>/dev/null || pwd))
# render <output> <width> <height> <query> [ffmpeg options]
render() {
  # The page is smaller than the window in headless Chrome, so use a larger window and crop.
  local shot="${1%.*}.shot.png"
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 --allow-file-access-from-files \
    --default-background-color=00000000 --user-data-dir="$win/${1%.*}" --virtual-time-budget=20000 --window-size=$(($2 + 200)),$(($3 + 200)) \
    --screenshot="$win/$shot" "file:///$root/design/map.html?w=$2&h=$3&$4" >/dev/null 2>&1
  for _ in $(seq 160); do [ -s "$tmp/$shot" ] && break; sleep 0.25; done # Chrome on Windows returns early
  sleep 0.5
  ffmpeg -v error -y -i "$win/$shot" -vf "crop=$2:$3:0:0" ${5:-} "$root/assets/images/$1"
}
for map in "karta-1 23" "karta-2 77"; do
  read -r name seed <<<"$map"
  render "$name.webp" 1290 1700 "seed=$seed" "-c:v libwebp -quality 82" &
  render "$name-natt.webp" 1290 1700 "seed=$seed&dark=1" "-c:v libwebp -quality 82" &
done
wait
render icon.png 1024 1024 "seed=5&zoom=2&mark=880" "-pix_fmt rgb24" & # iOS icons may not have alpha
render icon-background.png 1024 1024 "seed=5&zoom=2" "-pix_fmt rgb24" &
render icon-foreground.png 1024 1024 "map=0&halo=1&mark=600" & # Android crops to the middle two thirds
render icon-monochrome.png 1024 1024 "map=0&mark=600" &
wait
render splash.png 480 480 "map=0&mark=440" &
render splash-dark.png 480 480 "map=0&mark=440&ink=%23ff7ddb" &
wait
sleep 1
rm -r "$tmp" || true # Chrome may still be closing its profile
