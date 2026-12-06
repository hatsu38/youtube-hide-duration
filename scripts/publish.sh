#!/bin/sh
# ZIP を Chrome Web Store にアップロードし、審査に出す（Chrome Web Store API V2）
# 審査に通ると、そのまま公開される
#
# 必要な環境変数:
#   CWS_ACCESS_TOKEN  https://www.googleapis.com/auth/chromewebstore スコープのアクセストークン
#   CWS_PUBLISHER_ID  デベロッパーダッシュボードの「パブリッシャー」→「設定」にある ID
#   CWS_EXTENSION_ID  拡張機能の ID
# 使い方: ./scripts/publish.sh dist/youtube-hide-duration-1.2.0.zip
set -eu

ZIP_FILE=$1
: "${CWS_ACCESS_TOKEN:?CWS_ACCESS_TOKEN を設定してください}"
: "${CWS_PUBLISHER_ID:?CWS_PUBLISHER_ID を設定してください}"
: "${CWS_EXTENSION_ID:?CWS_EXTENSION_ID を設定してください}"

API="https://chromewebstore.googleapis.com"
ITEM="publishers/${CWS_PUBLISHER_ID}/items/${CWS_EXTENSION_ID}"
RESPONSE_FILE=$(mktemp)
trap 'rm -f "$RESPONSE_FILE"' EXIT

# API を呼び、HTTP ステータスが 2xx でなければレスポンスを出して失敗する
call_api() {
  status=$(curl -sS -o "$RESPONSE_FILE" -w '%{http_code}' -H "Authorization: Bearer ${CWS_ACCESS_TOKEN}" "$@")
  case "$status" in
    2??) ;;
    *)
      echo "API がエラーを返しました（HTTP $status）:" >&2
      cat "$RESPONSE_FILE" >&2
      exit 1
      ;;
  esac
}

# レスポンスのどこかにある uploadState を取り出す（無ければ空）
upload_state() {
  jq -r '[.. | .uploadState? // empty][0] // empty' "$RESPONSE_FILE"
}

echo "アップロードします: $ZIP_FILE"
call_api -X POST -T "$ZIP_FILE" "${API}/upload/v2/${ITEM}:upload"
cat "$RESPONSE_FILE"
echo

# サイズが大きいと IN_PROGRESS で返るので、終わるまで待つ
attempt=0
while [ "$(upload_state)" = "IN_PROGRESS" ]; do
  attempt=$((attempt + 1))
  if [ "$attempt" -gt 30 ]; then
    echo "アップロードの処理が 5 分たっても終わりませんでした" >&2
    exit 1
  fi
  sleep 10
  call_api -X GET "${API}/v2/${ITEM}:fetchStatus"
done

case "$(upload_state)" in
  *FAIL* | *NOT_FOUND*)
    echo "アップロードに失敗しました:" >&2
    cat "$RESPONSE_FILE" >&2
    exit 1
    ;;
esac

echo "審査に出します"
call_api -X POST -H "Content-Type: application/json" -d '{}' "${API}/v2/${ITEM}:publish"
cat "$RESPONSE_FILE"
echo
echo "審査に出しました。結果はデベロッパーダッシュボードとメールで届きます"
