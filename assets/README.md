# 素材清單與位置

## 實體 SVG 檔案

- `assets/logo.svg`：原專案品牌 Logo 的本機副本，消除品牌 metadata 的 CDN 相依。
- `src/favicon.svg`：原始 favicon。
- `public/favicon.svg` 與 `public/assets/logo.svg`：供成品部署的建置副本。

## 程式內嵌圖片

- `src/scenes/cake.js`：Piece of cake。
- `src/scenes/leg.js`：Break a leg。
- `src/scenes/beans.js`：Spill the beans。
- `src/scenes/bullet.js`：Bite the bullet。
- `src/scenes/turkey.js`：Cold turkey。
- `src/scenes/cost.js`：Cost an arm and a leg。
- `src/scenes/bush.js`：Beat around the bush。
- `src/scenes/corners.js`：Cut corners。
- `src/scenes/thunder.js`：Steal someone's thunder。
- `src/scenes/tree.js`：Barking up the wrong tree。
- `src/mascot.js`：懶趴／站立黑貓與小型紙花 SVG。
- `src/art.js`：品牌貓與共用／保留的 SVG 圖形。
- `src/effects.js`：豆子與全螢幕紙花、吐字等 DOM／SVG 特效。

上述均有完整可編輯程式碼，不是只保留截圖。樣式與動畫在各關檔案及 `style.css`、`effects.css`、`mascot.css` 內。建置後全部內嵌至 `public/index.html`。

## 音效與音樂

`src/audio.js` 包含 Web Audio 合成引擎、BGM 與完整短音效宣告，包括 tap、hint、correct、wrong、complete、crack、clang、spill、pop、cat、victory、whoosh、cat-flop。它們由振盪器、包絡、頻率序列及產生的音訊 buffer 播放，沒有需要下載的 MP3／WAV。

Google 小姐與英文例句朗讀由 `src/app.js` 呼叫裝置的 `speechSynthesis`，對話內容在 `src/dialogue.js` 與 `src/levels.js`。沒有外部 Google 語音音檔或 API Key；系統聲線不屬於本專案檔案，實際語音支援依裝置而異。

## 生成的成績 PNG

`src/share.js` 用 Canvas 即時生成，僅存在玩家當頁的 `blob:` URL，不是固定素材，也沒有上傳到伺服器。ZIP 不包含任何玩家個人成績。
