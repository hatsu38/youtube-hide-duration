#!/bin/sh
# ロゴ（斜線の入ったストップウォッチ）を描いて、拡張機能用の各サイズの PNG を書き出す
# 必要なもの: ImageMagick 7（magick コマンド）
set -eu
cd "$(dirname "$0")"

RED='#ff0033'

magick -size 512x512 xc:none \
  -fill "$RED" -draw 'roundrectangle 16,16 496,496 112,112' \
  -fill none -stroke white -strokewidth 40 -draw 'circle 256,264 256,112' \
  -stroke none -fill white -draw 'roundrectangle 216,56 296,96 16,16' \
  -stroke white -strokewidth 36 -draw 'line 256,264 256,176' -draw 'line 256,264 320,304' \
  -stroke none -fill white -draw 'circle 256,264 256,282' -draw 'circle 256,176 256,194' -draw 'circle 320,304 320,322' \
  -stroke "$RED" -strokewidth 88 -draw 'line 104,112 408,416' \
  -stroke white -strokewidth 40 -draw 'line 104,112 408,416' \
  -stroke none -fill white -draw 'circle 104,112 104,132' -draw 'circle 408,416 408,436' \
  logo.png

for size in 16 32 48 128; do
  magick logo.png -resize "${size}x${size}" "icon${size}.png"
done
