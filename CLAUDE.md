# CLAUDE.md — Are You KITTING Me?

十關英文俚語看圖打字解謎網頁遊戲。純 HTML / CSS / Vanilla JS + 內嵌 SVG，無後端、無 runtime 相依。從 Manus 匯出（來源版本 `1a0f8e3`，見 `export-info.json`）。

## 啟動與建置

- 需要 Node.js ≥ 20.19。遊玩/建置/伺服器只用 Node 內建模組，**不需 npm install**。
- 本機預覽：`npm run dev`（= `node tools/server.mjs`）→ http://localhost:3000/
  - 換埠：PowerShell `$env:PORT=3001; npm run dev`
  - 伺服器監聽 `0.0.0.0`；每次請求 `/` 都會重新 `build()`，改 `src/` 後重新整理即可。改 `tools/*.mjs` 需重啟。
  - 只服務 `/`、`/index.html`、`/favicon.svg`、`/assets/logo.svg`、`/manus-routes.json`，其餘 404。
- 建置：`npm run build`（`tools/build.mjs`）→ 輸出 `public/`。`public/index.html` 是**單一自包含檔**（所有 JS/CSS/SVG 內嵌），可直接雙擊開啟或部署到任何靜態主機子路徑。
- **不要直接開 `src/index.html`**：它是含 `__STYLE__`、`__SCRIPT__`、`__CAT__`、`__MASCOT__`、`__INITIAL_SCENE__`、`__FAVICON__` 佔位符的模板。
- **不要手動編輯 `public/index.html`**：它是建置產物，會被覆寫。改 `src/`。

## 建置流程（tools/build.mjs）

1. 讀取 `src/` 下的模組與 `src/scenes/{id}.js`。
2. 在 `node:vm` 沙箱執行 `art.js`、`mascot.js` 與 10 個 scene，取得 `window.KittingSceneDefs`；**驗證必須剛好 10 個、id 順序吻合、每個至少 2 個 stage**，否則丟錯。
3. 串接 JS 順序：`levels, core, art, run, audio, share, scenes×10, effects, mechanisms, mascot, dialogue, app`（`app.js` 最後，依賴前面掛在 `window.Kitting*` 的全域）。
4. CSS：`style.css + effects.css + mascot.css + 各 scene 的 def.css`。
5. 用 `vm.Script` 語法檢查後寫入 `public/index.html`，並複製 favicon、`assets/logo.svg`、產生 `manus-routes.json`。

## 專案架構（src/）

| 檔案 | 職責 |
|---|---|
| `index.html` | 建置模板 |
| `app.js` | 主控：作答流程、提示、Modal、計時同步、按鈕下班/召回、語音字幕 |
| `levels.js` | **十關資料** `window.KittingLevels` |
| `scenes/*.js` | 十關各自的 SVG 場景、多階段機關、勝利反轉動畫（`window.KittingSceneDefs`） |
| `core.js` | 答案正規化/判定 (`accepts`)、資料驗證、localStorage 存檔 |
| `dialogue.js` | Google 小姐對話狀態機 `window.KittingDialogue`（純本機關鍵字比對） |
| `mechanisms.js` | 拖曳/搖晃/連點/鍵盤機關 |
| `effects.js/.css` | 紙花、豆子入侵、吐字特效 |
| `mascot.js/.css` | 懶趴黑貓 SVG 與動畫 |
| `audio.js` | Web Audio 即時合成音效與 BGM（無音檔） |
| `run.js` | 有效計時、成績紀錄 |
| `share.js` | 成績 PNG、原生分享/複製/下載；分享網址由當前頁面動態取得（無寫死網域） |
| `art.js` | 共用 SVG（貓 logo 等） |

## 關卡資料位置

- 文字內容：`src/levels.js`，陣列順序即關卡順序：
  `cake, leg, beans, bullet, turkey, cost, bush, corners, thunder, tree`
  每關欄位：`id, answer, aliases[], tier, tag, sceneTitle, sceneNote, objects[], egg, win, meaning, literal, hint, keywords, example, translation, usage`。
- 視覺/互動：`src/scenes/<id>.js`（每關一檔，含 `stages[].svg` 與 `css`）。
- **新增/改關卡時**：`levels.js` 的 id 順序、`tools/build.mjs` 的 `sceneIds`、`src/scenes/` 檔名三者必須一致；數量寫死為 10（build.mjs、`app.js` 的 `Array(10)`、測試）。

## Google 小姐互動機制

所有判斷都在本機（`src/dialogue.js` + `src/app.js` 的 `submit()`），無任何 API。語音用瀏覽器 `speechSynthesis`（zh-TW），並同步顯示字幕。

- **字母提示解鎖**：每關提示預設鎖住。輸入含 `google` 且含完整片語 `love you` 的句子（如 `I love you Miss Google`）→ `isLove()` → 解鎖字母提示。
- **按鈕下班**：每關有效計時 25 秒未答對 → 送出按鈕「下班」消失（每輪只觸發一次，`retiredOnce`）。此時：
  - 輸入含 `google` + (`pretty|beautiful|gorgeous|cute`) → `isPraise()` → 召回按鈕（「哼，算你識相」）。
  - 按鈕不在時即使打對答案也不收，要先哄小姐。
- **答錯回嘴**（`dialogue.create().respond`）：
  - 依輸入分類回應：`love / praise / greeting(hi, hello) / wtf / chinese / random(亂打鍵盤) / wrong`。
  - 每關**連續第 3 次答錯**會「不小心」洩漏答案並害羞（第一次與之後台詞不同，`guard` 計數），換關時 `resetLevel()` 重置連錯計數。
- 第 1 關輸入 `easy` 會觸發吐字特效。

## 測試

- 免安裝即可跑：`node tests/{core,run,share,audio,dialogue,portable}.cjs`
- 需先安裝 dev 相依 `linkedom`（`npx pnpm@11.25.0 install --frozen-lockfile`）：`npm run check`、`check:integration`、`check:bundle`（mechanisms/effects/mascot 測試也需要）。
- `tests/*.py` 是舊的 Playwright 腳本，需另裝 Python + Playwright，非必要。

## 其他

- `TODO.md`、`plan.md` 是 Manus 開發歷史紀錄，可能描述舊行為，以程式碼為準。
- 所有資源皆相對路徑或內嵌（`data:`/`blob:`）；原始碼中唯一的 `http://www.w3.org/...` 是 SVG 命名空間，**不可改成相對路徑**。
- 存檔在 localStorage，換埠號/網域即為不同存檔。
