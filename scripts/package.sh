#!/bin/sh
# Chrome Web Store にアップロードする ZIP を dist/ に作る
# 拡張機能の動作に要るファイルだけを入れ、README や開発用スクリプトは入れない
set -eu
cd "$(dirname "$0")/.."

VERSION=$(sed -n 's/^ *"version": *"\([^"]*\)".*/\1/p' manifest.json)
OUTPUT="dist/youtube-hide-duration-${VERSION}.zip"

FILES="
manifest.json
content.js
hide.css
popup.html
popup.js
settings.js
icons/icon16.png
icons/icon32.png
icons/icon48.png
icons/icon128.png
"

mkdir -p dist
rm -f "$OUTPUT"
# shellcheck disable=SC2086
zip -q -X "$OUTPUT" $FILES

echo "作成しました: $OUTPUT"
unzip -l "$OUTPUT"
