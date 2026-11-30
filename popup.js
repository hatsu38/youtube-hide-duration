// ポップアップのスイッチと chrome.storage.sync の設定を結びつける

const checkboxes = document.querySelectorAll("input[data-setting]");

chrome.storage.sync.get(DEFAULT_SETTINGS, (settings) => {
  for (const checkbox of checkboxes) {
    checkbox.checked = Boolean(settings[checkbox.dataset.setting]);
  }
});

for (const checkbox of checkboxes) {
  checkbox.addEventListener("change", () => {
    chrome.storage.sync.set({ [checkbox.dataset.setting]: checkbox.checked });
  });
}
