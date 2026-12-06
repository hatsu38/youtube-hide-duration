<img src="icons/logo.png" alt="" width="96" height="96" />

# ネタバレガード for YouTube

日本語 | [English](README.en.md)

YouTube で動画の再生時間とコメント欄を見えなくする Chrome 拡張機能です。
残り時間やシークバー、コメントから展開や結末を知ってしまうのを防ぎます。
ツールバーのアイコンから、再生時間とコメントをそれぞれ On/Off できます。

## 隠すもの

- サムネイル
  - 右下の再生時間（例: `12:34`）
  - 途中まで見た動画の進捗バー
  - ホバーしたときのプレビュー再生に出る残り時間
- プレーヤー
  - 現在時刻と総時間（例: `1:23 / 12:34`）
  - シークバーと、ホバー時のプレビュー
  - Shorts のシークバー
  - 再生が終わった後に出る「次の動画」の再生時間
- コメント
  - 通常動画のコメント欄
  - Shorts のコメントボタンとコメントパネル

PC 版（www.youtube.com）とモバイル版（m.youtube.com）の両方が対象です。

## インストール

### Chrome Web Store から

公開の準備中です。公開したらここにリンクを載せます。

### ソースから（開発用）

1. Chrome で `chrome://extensions` を開く
2. 右上の「デベロッパーモード」をオンにする
3. 「パッケージ化されていない拡張機能を読み込む」を押し、このリポジトリのフォルダを選ぶ

`hide.css` などを変更したら、拡張機能ページで再読み込みしてから YouTube のタブを更新してください。

## 使い方

ツールバーのアイコンを押すとポップアップが開きます。

- 再生時間を隠す
- コメントを隠す

をそれぞれスイッチで切り替えられます。設定は開いている YouTube のタブにすぐ反映され、Chrome の同期設定で保存されます。初期状態はどちらも「隠す」です。

## 開発

拡張機能そのものは依存パッケージを使いません。lint とテストのためだけに Node.js（バージョンは `.node-version`）を使います。

```sh
npm install
npx playwright install chromium
```

| コマンド         | 内容                                                         |
| ---------------- | ------------------------------------------------------------ |
| `npm run lint`   | ESLint（JS）・Stylelint（CSS）・Prettier の整形チェック      |
| `npm run format` | Prettier で JS・CSS・HTML・JSON を整形する                   |
| `npm test`       | 拡張機能を読み込んだ Chromium で、隠れ方と切り替えを確かめる |

テストは、`www.youtube.com` へのアクセスを YouTube の DOM を真似たテスト用ページ（`tests/fixtures/youtube.html`）に差し替えて動かします。本物の YouTube にはつなぎません。
`hide.css` にセレクタを足したら、テスト用ページにも当たる要素を足してください。足し忘れるとテストが失敗します。

## Chrome Web Store への公開

### はじめて公開するとき

1. [Chrome Web Store デベロッパーダッシュボード](https://chrome.google.com/webstore/devconsole) でデベロッパー登録をする（登録料 5 ドル、初回のみ）
2. アップロード用の ZIP を作る

   ```sh
   ./scripts/package.sh
   ```

   `dist/youtube-hide-duration-<version>.zip` ができます。
3. ダッシュボードで「新しいアイテム」から ZIP をアップロードする
4. [store/listing.md](store/listing.md) を見ながら、説明文・カテゴリ・権限が必要な理由・データ使用の申告を入力する
5. 画像を登録する
   - ストアアイコン：`icons/icon128.png`
   - スクリーンショット：`store/screenshot-1.png`
   - 小さいプロモーション タイル：`store/promo-small.png`
6. プライバシーポリシーの URL に `https://github.com/hatsu38/youtube-hide-duration/blob/main/PRIVACY.md` を入れて、審査に出す

### 更新を出すとき

1. `manifest.json` の `version` を上げる（同じ番号ではアップロードできません）
2. `./scripts/package.sh` で ZIP を作り直す
3. ダッシュボードの「パッケージ」から新しい ZIP をアップロードし、審査に出す

ストア用の画像を作り直すときは `./store/build.sh` を実行します（Google Chrome と ImageMagick が必要です）。

## 構成

| ファイル | 役割 |
| --- | --- |
| `hide.css` | 隠す要素のセレクタ。`<html>` のクラスで効き方が切り替わる |
| `content.js` | 設定を読み、`<html>` に `yhd-hide-duration` / `yhd-hide-comments` を付け外しする |
| `settings.js` | 設定の既定値とクラス名の対応（content.js と popup.js で共有） |
| `popup.html` / `popup.js` | 切り替え用のポップアップ（オプション画面も兼ねる） |
| `icons/build.sh` | ロゴと各サイズのアイコンを生成する（ImageMagick が必要） |
| `scripts/package.sh` | ストアにアップロードする ZIP を `dist/` に作る |
| `store/` | ストアの掲載文（`listing.md`）と、掲載用画像の元 HTML・書き出しスクリプト |
| `PRIVACY.md` | プライバシーポリシー |

## 注意点

- シークバーを隠すので、クリックでのシークはできません。キーボードの `←` / `→`（5 秒）、`J` / `L`（10 秒）は使えます。
- YouTube は DOM 構造をよく変えるため、隠しきれない箇所が出ることがあります。その場合は `hide.css` にセレクタを追加してください。
- 説明欄のチャプターのタイムスタンプ、再生リストの合計時間、ライブチャットは対象外です。
