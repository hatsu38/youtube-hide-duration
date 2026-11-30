// ポップアップのスイッチと chrome.storage.sync の設定を結びつける

const checkboxes = document.querySelectorAll("input[data-setting]");

chrome.storage.sync.get(DEFAULT_SETTINGS, (settings) => {
  for (const checkbox of checkboxes) {
    checkbox.checked = Boolean(settings[checkbox.dataset.setting]);
  }
  // 初期状態を反映してからアニメーションを有効にする（開いた瞬間にスイッチが動かないように）
  requestAnimationFrame(() => document.body.classList.add("ready"));
});

for (const checkbox of checkboxes) {
  checkbox.addEventListener("change", () => {
    chrome.storage.sync.set({ [checkbox.dataset.setting]: checkbox.checked });
  });
}
