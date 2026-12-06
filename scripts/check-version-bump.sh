#!/bin/sh
# 拡張機能のファイルを変えたのに manifest.json の version が上がっていなければ失敗する
# ストアは同じ version の ZIP を受け付けないため、マージ前に気づけるようにする
# 使い方: ./scripts/check-version-bump.sh <比較するブランチ（例: origin/main）>
set -eu
cd "$(dirname "$0")/.."

BASE_REF=$1

# ZIP に入るファイル（scripts/package.sh と同じ）
EXTENSION_FILES="manifest.json content.js hide.css popup.html popup.js settings.js icons/icon16.png icons/icon32.png icons/icon48.png icons/icon128.png"

# shellcheck disable=SC2086
if git diff --quiet "$BASE_REF"...HEAD -- $EXTENSION_FILES; then
  echo "拡張機能のファイルは変わっていないので、version の確認は飛ばします"
  exit 0
fi

read_version() {
  jq -r .version
}

BASE_VERSION=$(git show "$BASE_REF:manifest.json" | read_version)
HEAD_VERSION=$(read_version < manifest.json)

# sort -V で並べて、HEAD の方が後ろ（大きい）かつ同じでないことを確かめる
HIGHEST=$(printf '%s\n%s\n' "$BASE_VERSION" "$HEAD_VERSION" | sort -V | tail -n 1)
if [ "$HEAD_VERSION" = "$BASE_VERSION" ] || [ "$HIGHEST" != "$HEAD_VERSION" ]; then
  echo "拡張機能のファイルが変わっているので、manifest.json の version を上げてください（今: $HEAD_VERSION、ベース: $BASE_VERSION）" >&2
  exit 1
fi

echo "version が上がっています: $BASE_VERSION → $HEAD_VERSION"
