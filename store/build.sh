#!/bin/sh
# ストア掲載用の画像を HTML から書き出す
# 必要なもの: Google Chrome（ヘッドレスで撮影）、ImageMagick 7（余白の切り落とし）
set -eu
cd "$(dirname "$0")"

CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"

# HTML を指定サイズで撮影し、ストアの規定サイズちょうどに揃える
render() {
  name=$1
  width=$2
  height=$3
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
    --allow-file-access-from-files --window-size="${width},${height}" \
    --screenshot="$PWD/${name}.png" "file://$PWD/${name}.html" >/dev/null 2>&1
  # ストアはアルファチャンネル付きの PNG を受け付けないため外す
  magick "${name}.png" -crop "${width}x${height}+0+0" +repage -background white -alpha remove -alpha off "${name}.png"
  echo "作成しました: store/${name}.png (${width}x${height})"
}

render screenshot-1 1280 800
render promo-small 440 280
