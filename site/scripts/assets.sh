#!/bin/sh
# Derives every image the site ships from the owner's originals in
# research_notes/landing-inspo/. The originals stay there; only exports land in site/.
# Run again after swapping an original:   sh scripts/assets.sh
# Needs ImageMagick 7 (magick). Astro makes the WebP sizes from src/assets at build time.
set -eu
cd "$(dirname "$0")/.."

INSPO=../research_notes/landing-inspo
KIT="$INSPO/chatgpt-site-v2"                     # the owner's landing page: sky, cursor, icons, fonts
PANORAMA="$INSPO/sky/sky-panorama-wide.png"      # behind the app icons
MASCOT="$INSPO/sky/freestyle/mascot-yellow-cutout.png"
OG="$INSPO/sky/freestyle/og-image.png"
OUTLINE='#241D16'                                # the mascot's own pen colour

for f in "$KIT/assets/sky.webp" "$KIT/assets/cursor.png" "$KIT/assets/icons.svg" "$PANORAMA" "$MASCOT" "$OG"; do
  [ -f "$f" ] || { echo "Missing original: $f" >&2; exit 1; }
done
mkdir -p src/assets/fonts public
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT

# 1. The landing page's own artwork, as it is.
cp "$KIT/assets/sky.webp" "$KIT/assets/cursor.png" src/assets/
cp "$KIT/assets/icons.svg" public/icons.svg
cp "$KIT"/fonts/*.woff src/assets/fonts/

# 2. Mascot: drop the faint alpha noise, trim the empty margin. Steps 3 and 4 start from it.
magick "$MASCOT" -channel A -level 4%,100% +channel -trim +repage "$TMP/mascot-full.png"
magick "$TMP/mascot-full.png" -resize 900x900 "$TMP/mascot.png"

# 3. Mini cursor for the task state (24 px, 20 px while it draws). The pen line and the
#    eyes of the big sprite vanish at that size, so this one gets a thicker line and
#    larger, wider-set eyes. The numbers are for a 479 px wide mascot (half size, which
#    keeps the dilation quick); measure again if the mascot original changes.
#    It lands in the same box as cursor.png, so both share one tip and one notch and
#    the page can swap them in place.
BOX=$(magick src/assets/cursor.png -alpha extract -threshold 15% -format '%@' info:)   # WxH+X+Y of the artwork
CANVAS=$(magick identify -format '%wx%h' src/assets/cursor.png)
ART=${BOX%%+*}
OFFSET=${BOX#*+}
RING=26                                          # pen line, about 1.4 px at 24 px
magick "$TMP/mascot-full.png" -resize 479x "$TMP/half.png"
BODY="#$(magick "$TMP/half.png" -format '%[hex:p{237,190}]' info: | cut -c1-6)"
magick "$TMP/half.png" \
  -fill "$BODY" -draw 'ellipse 237,235 62,40 0,360' \
  -fill "$OUTLINE" -draw 'ellipse 200,235 18,31 0,360' -draw 'ellipse 274,235 18,31 0,360' \
  -gravity center -background none -extent 540x566 \
  \( +clone -alpha extract -morphology Dilate "Disk:$RING" -background "$OUTLINE" -alpha shape \) \
  +swap -background none -compose Over -composite -trim +repage \
  -resize "$ART" -background none -gravity NorthWest -splice "${OFFSET%%+*}x${OFFSET#*+}" -extent "$CANVAS" \
  src/assets/cursor-mini.png

# 4. Icons. Small sizes get a thicker pen line so the shape still reads at 16 px.
magick "$TMP/mascot.png" -resize 400x400 -gravity center -background none -extent 512x512 \
  \( +clone -alpha extract -morphology Dilate Disk:17 -background "$OUTLINE" -alpha shape \) \
  +swap -background none -compose Over -composite \
  \( +clone -resize 32x32 -write public/favicon-32.png +delete \) \
  -define icon:auto-resize=48,32,16 public/favicon.ico
#    App icons: a square of the painting with the mascot on it (full bleed; iOS rounds the corners).
H=$(magick identify -format '%h' "$PANORAMA")
magick "$PANORAMA" -gravity SouthEast -crop "${H}x${H}+260+0" +repage -resize 512x512 \
  \( "$TMP/mascot.png" -resize 330x330 \) -gravity center -geometry +0-14 -compose Over -composite \
  public/icon-512.png
magick public/icon-512.png -resize 192x192 public/icon-192.png
magick public/icon-512.png -resize 180x180 public/apple-touch-icon.png

# 5. Social images: centre crop, no stretching, 8-bit palette to keep them light.
magick "$OG" -resize '1200x630^' -gravity center -extent 1200x630 -dither FloydSteinberg -colors 255 PNG8:public/og.png
magick "$OG" -resize '1280x640^' -gravity center -extent 1280x640 -dither FloydSteinberg -colors 255 PNG8:public/github-social-preview.png

ls -l src/assets src/assets/fonts public | awk 'NF > 8 {print $5, $9}'
