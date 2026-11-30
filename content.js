// 設定に合わせて <html> のクラスを付け外しし、hide.css の効き方を切り替える

function applySettings(settings) {
  const root = document.documentElement;
  for (const [key, className] of Object.entries(SETTING_CLASS_NAMES)) {
    root.classList.toggle(className, Boolean(settings[key]));
  }
}

// 設定を読み込むまでの一瞬に再生時間が見えないよう、まず既定値（すべて隠す）を当てる
applySettings(DEFAULT_SETTINGS);

chrome.storage.sync.get(DEFAULT_SETTINGS, applySettings);

// ポップアップで切り替えたら、開いているタブにもすぐ反映する
chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName !== "sync") return;
  chrome.storage.sync.get(DEFAULT_SETTINGS, applySettings);
});
