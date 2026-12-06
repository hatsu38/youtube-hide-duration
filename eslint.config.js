// ESLint の設定（flat config）
import js from "@eslint/js";
import globals from "globals";

export default [
  {
    ignores: ["node_modules/", "dist/", "test-results/", "playwright-report/"],
  },
  js.configs.recommended,
  {
    // 拡張機能のスクリプト。manifest と popup.html で順に読み込まれ、グローバルを共有する
    files: ["content.js", "popup.js", "settings.js"],
    languageOptions: {
      sourceType: "script",
      globals: {
        ...globals.browser,
        chrome: "readonly",
        // settings.js で定義し、content.js と popup.js で使う
        DEFAULT_SETTINGS: "writable",
        SETTING_CLASS_NAMES: "writable",
      },
    },
    rules: {
      // settings.js の定数は他のファイルから使うので、ここでは未使用に見えても問題ない
      "no-unused-vars": ["error", { varsIgnorePattern: "^(DEFAULT_SETTINGS|SETTING_CLASS_NAMES)$" }],
      // settings.js で const 宣言したものを「グローバルの再宣言」と誤検知しないようにする
      "no-redeclare": ["error", { builtinGlobals: false }],
    },
  },
  {
    // 開発用のツールとテスト（Node.js で動く）
    files: ["*.config.js", "tests/**/*.js"],
    languageOptions: {
      sourceType: "module",
      globals: globals.node,
    },
  },
  {
    files: ["tests/**/*.js"],
    languageOptions: {
      // page.evaluate() に渡す関数はブラウザの中で動く
      globals: { ...globals.node, ...globals.browser },
    },
    rules: {
      // Playwright のフィクスチャは、使わない引数も ({}, use) のように分割代入で受け取る決まり
      "no-empty-pattern": "off",
    },
  },
];
