// 拡張機能を読み込んだ Chromium でテストするための Playwright のフィクスチャ
import { createHash } from "node:crypto";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { test as base, chromium, expect } from "@playwright/test";

const EXTENSION_PATH = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FIXTURE_PAGE = path.join(EXTENSION_PATH, "tests/fixtures/youtube.html");

// テストで開く YouTube の URL。中身は FIXTURE_PAGE に差し替える
export const YOUTUBE_URL = "https://www.youtube.com/watch?v=test";

// パッケージ化していない拡張機能の ID は、フォルダの絶対パスの SHA-256 から決まる
// （先頭 32 桁の 16 進数 0〜f を a〜p に置き換えたもの）
// この拡張機能には service worker がなく、ブラウザから ID を取り出しにくいので計算で求める
function unpackedExtensionId(extensionPath) {
  const hex = createHash("sha256").update(extensionPath).digest("hex").slice(0, 32);
  return [...hex].map((char) => String.fromCharCode("a".charCodeAt(0) + parseInt(char, 16))).join("");
}

export const test = base.extend({
  // テストごとに新しいプロフィールで起動するので、chrome.storage の設定は毎回まっさらになる
  context: async ({}, use) => {
    const userDataDir = await mkdtemp(path.join(tmpdir(), "yhd-test-"));
    const context = await chromium.launchPersistentContext(userDataDir, {
      channel: "chromium",
      args: [`--disable-extensions-except=${EXTENSION_PATH}`, `--load-extension=${EXTENSION_PATH}`],
    });
    // 本物の YouTube には出ていかず、テスト用ページを返す
    await context.route("https://www.youtube.com/**", (route) =>
      route.fulfill({ path: FIXTURE_PAGE, contentType: "text/html; charset=utf-8" }),
    );
    await use(context);
    await context.close();
    await rm(userDataDir, { recursive: true, force: true });
  },

  extensionId: async ({}, use) => {
    await use(unpackedExtensionId(EXTENSION_PATH));
  },

  // ポップアップ（popup.html）を開いたページ
  popupPage: async ({ context, extensionId }, use) => {
    const page = await context.newPage();
    await page.goto(`chrome-extension://${extensionId}/popup.html`);
    await use(page);
  },
});

export { expect, FIXTURE_PAGE };
