# Are You KITTING Me? — 完整可攜原始碼

這是一個以 HTML、CSS、Vanilla JavaScript 與內嵌 SVG 製作的十關英文俚語互動遊戲。包含多段式點擊／拖曳／搖晃機關、懶趴黑貓、Google 小姐關鍵字對話、計時、收藏、成績 PNG、音效及背景音樂。沒有後端、資料庫、登入或遊玩必需的 npm 相依。

## 匯出版本

本包來源版本為 `1a0f8e3ea0ae7f1c24ffad616b0416a74b27dff5`。匯出時已透過網站的版本 metadata 確認它就是線上實際部署的版本（UTC 發布時間：2026-12-02 17:44:44）。

只在匯出副本套用可攜修改，沒有修改或重新發布線上網站：

- `src/share.js` 的固定網域改為相對入口 `./`；原生分享需要絕對 URL 時才從目前頁面動態取得，去除 query／fragment，不寫死任何部署網域。
- 本機 `file://` 或沒有網址環境不提供不可分享的檔案網址；文字／PNG 備援仍保留。
- 分享卡頁尾改用品牌文字，不印出舊部署網域。
- 首頁連結為 `./index.html`，本機 HTTP 伺服器同時支援 `/` 與 `/index.html`，直接開檔與 HTTP 模式都能返回首頁。
- 品牌 Logo 已下載成 `assets/logo.svg`；匯出用 `app.config.ts` 改引用 `./assets/logo.svg`，建置另複製到 `public/assets/logo.svg`。
- 加入本 README、本機配置、資產說明與可攜性回歸測試。

`TODO.md` 與 `plan.md` 是開發歷史紀錄，可能記載舊版本功能／主機或過往量測，並非本機啟動相依。`references/assets.md` 的素材參考頁只是來源說明，沒有引用它的外部素材。

## 快速遊玩：不安裝任何套件

解壓縮後，用桌面瀏覽器直接開啟：

```text
kittinglite-source/public/index.html
```

這個檔案已預先建置，HTML、CSS、JS 與所有遊玩 SVG 都在同一檔案內。不要直接開 `src/index.html`：它是含 `__STYLE__`／`__SCRIPT__` 等佔位符的建置模板。

瀏覽器可能限制 `file://` 的儲存、語音、剪貼簿或原生分享。基本謎題可玩，受限功能有文字／手動備援；若需要穩定的完整功能，請用下一節的本機 HTTP 伺服器。沒有特定語音的裝置不會自動獲得 Google 品牌聲線。

## 本機開發與啟動（建議）

需要 **Node.js 20.19 或更新版本**（建議 Node.js 22 LTS）及隨附的 npm。遊玩與建置只使用 Node 內建模組，**不必先執行 npm install**。

在解壓縮後的專案資料夾開啟終端機：

```bash
cd kittinglite-source
npm run dev
```

也可以直接執行：

```bash
node tools/server.mjs
```

看到 `Kitting Lite listening on 3000` 後，用瀏覽器開啟：

```text
http://localhost:3000/
```

按 `Ctrl+C` 停止。伺服器啟動與每次請求首頁時會重新建置；修改來源後重新整理瀏覽器即可。若修改 `tools/server.mjs` 或 `tools/build.mjs`，請重新啟動 Node 程序。

若 3000 已被占用，可設定其他埠：

```bash
# macOS / Linux
PORT=3001 npm run dev
```

```powershell
# Windows PowerShell
$env:PORT=3001
npm run dev
```

伺服器監聽 `0.0.0.0`，如電腦防火牆允許，同一 Wi-Fi 裝置也可透過該電腦的區域網路 IP 加上埠號測試。不要把沒有存取控制的開發伺服器直接暴露至公網。

## 建置與搬到其他主機

```bash
npm run build
```

輸出在 `public/`。把 **public 裡面的全部內容**部署至任意靜態網站主機即可，支援部署在子資料夾。資源為相對路徑或內嵌內容；分享目的地取自當前部署位置，不依賴原平台。`public/manus-routes.json` 是保留的路由清單，不是遊玩必要 API。

## 專案結構

```text
kittinglite-source/
├── README.md                    本文件
├── package.json                 開發、建置、測試命令
├── pnpm-lock.yaml               固定開發相依版本
├── pnpm-workspace.yaml          套件安裝設定
├── .gitignore                   忽略依賴、測試輸出與環境秘密
├── app.config.ts                匯出用品牌 metadata（本機不需要執行）
├── local-project.config.json    無秘密的本機建置／埠號說明
├── export-info.json             來源版本與匯出變更
├── assets/
│   ├── logo.svg                 本機品牌圖示
│   └── README.md                圖片與音效素材位置說明
├── src/
│   ├── index.html               主畫面建置模板
│   ├── style.css                版面與互動樣式
│   ├── app.js                   作答、提示、介面、語音與生命週期
│   ├── levels.js                十關答案、別名、提示、例句與翻譯
│   ├── core.js                  答案判定、資料驗證、本機存檔
│   ├── run.js                   有效計時與成績紀錄
│   ├── art.js                   共用及保留的 SVG 插畫／品牌繪製
│   ├── scenes/*.js              十關各自的 SVG、階段及反轉動畫
│   ├── mechanisms.js           拖曳／搖晃／連點／鍵盤機關
│   ├── mascot.js / mascot.css   黑貓 SVG、兩秒慶祝與趴倒
│   ├── dialogue.js              純本機關鍵字與害羞洩題狀態機
│   ├── effects.js / effects.css 紙花、豆子與吐字特效
│   ├── audio.js                 Web Audio 合成音效與 BGM
│   ├── share.js                 成績 PNG／原生分享／複製／下載
│   └── favicon.svg              原始網站圖示
├── tools/
│   ├── build.mjs                內嵌全部遊玩程式及 SVG 的建置器
│   └── server.mjs               Node 內建 HTTP 本機伺服器
├── public/
│   ├── index.html               預先建置，可直接開啟的遊戲
│   ├── favicon.svg
│   ├── assets/logo.svg
│   └── manus-routes.json
├── tests/                       核心、音效、機關、DOM與可攜性測試
├── references/assets.md         原始視覺來源說明
├── plan.md                      開發計畫歷史
└── TODO.md                      功能與過往驗證紀錄
```

## 圖片、音效與語音素材

沒有遺失的 PNG／JPG、MP3／WAV 素材：

- 關卡、貓、紙花、豆子等圖案是 `src/` 中的 SVG 程式碼，建置後內嵌在 HTML。
- 短音效與背景音樂由 `src/audio.js` 使用 Web Audio API 即時合成，沒有外部音檔。
- 中文／英文朗讀使用瀏覽器 `window.speechSynthesis` 與裝置可用聲線，沒有可打包的 Google 語音音檔。部分裝置聲線需系統下載或連網；無聲線時使用字幕。音質、聲線及語音支援依瀏覽器與作業系統而異。
- `http://www.w3.org/2000/svg` 是 SVG 命名空間識別符，**不是下載圖片的網址**，不可改成相對路徑。`data:` 是內嵌圖像，`blob:` 是當頁產生的成績 PNG；均非遠端素材引用。

## 開發測試（才需要安裝相依）

唯一 npm 開發相依為 `linkedom`，只供非瀏覽器 DOM 測試。建議依鎖檔使用 pnpm：

```bash
npx pnpm@11.25.0 install --frozen-lockfile
npm run check
npm run check:integration
npm run check:bundle
npm run check:portable
```

也可用 `npm install` 安裝開發相依，但 npm 不使用 pnpm 鎖檔。`check:bundle` 會先建置，再測試成品內的真實模組連接。

保留的 `check:browser`／`check:interactions` 是過往 Python Playwright 測試腳本；若要自行執行，需要另行安裝 Python、Playwright 與 Chromium，並可透過 `TEST_URL` 指定本機網址。這些額外工具不是遊戲啟動需求，ZIP 不包含它們。

## 遊玩與資料限制

- 每關字母提示預設鎖定，輸入 `I love you Miss Google` 並按 Enter 解鎖。
- 按鈕下班後，輸入 `Miss Google is so pretty` 並按 Enter 召回。
- 收藏與成績存在瀏覽器 localStorage，不在伺服器；換主機／埠號／裝置視為不同儲存來源。ZIP 不包含任何玩家存檔。
- 首次操作後才啟用聲音。拒絕儲存、音訊、剪貼簿或分享權限時不會保證該裝置具完整功能，但保留當頁遊玩與相應備援。
- 本包不含 `node_modules`、`.git`、快取、測試輸出、平台憑證或 `.env` 秘密。沒有需要填入的 API Key。

## 本次匯出驗證

在 Node.js 22.23.4 環境，原核心／對話／機關／音訊與 DOM 測試、成品模組煙霧測試均通過。另驗證相對資源、不同部署子路徑／本機埠號的動態分享、file URL 備援，以及使用無 node_modules 的匯出目錄實際啟動 HTTP 伺服器與首頁／Logo／路由回應。沒有把這些 Node／模擬 API 檢查宣稱成實體 iPhone、OS 分享或聲線音質測試。
