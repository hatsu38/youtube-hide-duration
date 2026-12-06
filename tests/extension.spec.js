// 拡張機能を読み込んだ Chromium で、YouTube のページの要素が設定どおりに隠れるかを確かめる
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { test, expect, YOUTUBE_URL, FIXTURE_PAGE } from "./fixtures.js";

const HIDE_CSS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../hide.css");

// data-test の値ごとに、すべての要素が見えている / 隠れていることを確かめる
async function expectAll(page, testId, state) {
  const elements = page.locator(`[data-test="${testId}"]`);
  const count = await elements.count();
  expect(count, `data-test="${testId}" の要素がテスト用ページにありません`).toBeGreaterThan(0);
  for (let i = 0; i < count; i++) {
    const element = elements.nth(i);
    const label = await element.evaluate((node) => node.outerHTML.split(">")[0] + ">");
    if (state === "hidden") {
      await expect(element, `${label} が隠れていません`).toBeHidden();
    } else {
      await expect(element, `${label} が表示されていません`).toBeVisible();
    }
  }
}

// ポップアップのスイッチを押す（チェックボックス本体は隠れているので、見た目のスイッチを押す）
async function toggleSetting(popupPage, setting) {
  await popupPage.locator(`label.toggle:has(input[data-setting="${setting}"]) .switch`).click();
}

test.describe("初期状態", () => {
  test("再生時間とコメントがすべて隠れ、それ以外は表示されたまま", async ({ page }) => {
    await page.goto(YOUTUBE_URL);
    await expectAll(page, "duration", "hidden");
    await expectAll(page, "comments", "hidden");
    await expectAll(page, "visible", "visible");
  });

  test("ポップアップのスイッチはどちらもオンになっている", async ({ popupPage }) => {
    await expect(popupPage.locator('input[data-setting="hideDuration"]')).toBeChecked();
    await expect(popupPage.locator('input[data-setting="hideComments"]')).toBeChecked();
  });
});

test.describe("ポップアップでの切り替え", () => {
  test("再生時間をオフにすると、開いている YouTube のタブで再生時間だけが表示される", async ({ page, popupPage }) => {
    await page.goto(YOUTUBE_URL);
    await toggleSetting(popupPage, "hideDuration");

    await expectAll(page, "duration", "visible");
    await expectAll(page, "comments", "hidden");
  });

  test("コメントをオフにすると、開いている YouTube のタブでコメントだけが表示される", async ({ page, popupPage }) => {
    await page.goto(YOUTUBE_URL);
    await toggleSetting(popupPage, "hideComments");

    await expectAll(page, "comments", "visible");
    await expectAll(page, "duration", "hidden");
  });

  test("オフにした設定は保存され、ポップアップと新しいタブに引き継がれる", async ({
    context,
    popupPage,
    extensionId,
  }) => {
    await toggleSetting(popupPage, "hideDuration");
    await expect(popupPage.locator('input[data-setting="hideDuration"]')).not.toBeChecked();

    const reopenedPopup = await context.newPage();
    await reopenedPopup.goto(`chrome-extension://${extensionId}/popup.html`);
    await expect(reopenedPopup.locator('input[data-setting="hideDuration"]')).not.toBeChecked();
    await expect(reopenedPopup.locator('input[data-setting="hideComments"]')).toBeChecked();

    const page = await context.newPage();
    await page.goto(YOUTUBE_URL);
    await expectAll(page, "duration", "visible");
    await expectAll(page, "comments", "hidden");
  });

  test("オフにしてからオンに戻すと、また隠れる", async ({ page, popupPage }) => {
    await page.goto(YOUTUBE_URL);
    await toggleSetting(popupPage, "hideDuration");
    await expectAll(page, "duration", "visible");

    await toggleSetting(popupPage, "hideDuration");
    await expectAll(page, "duration", "hidden");
  });
});

test.describe("テスト用ページの網羅性", () => {
  // hide.css にセレクタを足したのに、テスト用ページに要素を足し忘れると、そのセレクタはテストされない。
  // それを防ぐため、すべてのセレクタがテスト用ページのどこかに当たり、当たった要素が隠れるべき要素であることを確かめる
  test("hide.css のすべてのセレクタが、テスト用ページの隠れるべき要素に当たる", async ({ page }) => {
    await page.goto(`file://${FIXTURE_PAGE}`);
    const css = await readFile(HIDE_CSS, "utf8");

    const problems = await page.evaluate((cssText) => {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(cssText);
      const results = [];
      for (const rule of sheet.cssRules) {
        for (const selector of rule.selectorText.split(/,(?![^[]*\])/)) {
          // 先頭の html.yhd-hide-xxx を外し、どの設定で隠れるべきかを読み取る
          const match = selector.trim().match(/^html\.yhd-hide-(duration|comments)\s+(.+)$/);
          if (!match) {
            results.push(`${selector.trim()} が html.yhd-hide-duration か html.yhd-hide-comments で始まっていません`);
            continue;
          }
          const [, expectedTestId, target] = match;
          const elements = [...document.querySelectorAll(target)];
          if (elements.length === 0) {
            results.push(`${target} に当たる要素がテスト用ページにありません`);
          } else if (elements.some((element) => element.dataset.test !== expectedTestId)) {
            results.push(`${target} が data-test="${expectedTestId}" 以外の要素に当たっています`);
          }
        }
      }
      return results;
    }, css);

    expect(problems).toEqual([]);
  });
});
