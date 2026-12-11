# CLAUDE.md — Are You KITTING Me?

二十一關看圖打字解謎網頁遊戲（第 1–10 關英文俚語、第 11–20 關英文諧音冷笑話、第 21 關《死了都要愛》最終魔王關）。純 HTML / CSS / Vanilla JS + 內嵌 SVG，無後端、無 runtime 相依。從 Manus 匯出（來源版本 `1a0f8e3`，見 `export-info.json`）。

## 啟動與建置

- 需要 Node.js ≥ 20.19。遊玩/建置/伺服器只用 Node 內建模組，**不需 npm install**。
- 本機預覽：`npm run dev`（= `node tools/server.mjs`）→ http://localhost:3000/
  - 換埠：PowerShell `$env:PORT=3001; npm run dev`
  - 伺服器監聽 `0.0.0.0`；每次請求 `/` 都會重新 `build()`，改 `src/` 後重新整理即可。改 `tools/*.mjs` 需重啟。
  - 只服務 `/`、`/index.html`、`/favicon.svg`、`/assets/logo.svg`、`/manus-routes.json` 與 `/images/*.jpg|png`（PNG 用 `image/png`），其餘 404。改了 `tools/*.mjs` 要重啟。
- 建置：`npm run build`（`tools/build.mjs`）→ 輸出 `public/`。`public/index.html` 是**單一自包含檔**（所有 JS/CSS/SVG 內嵌），可直接雙擊開啟或部署到任何靜態主機子路徑。
- **不要直接開 `src/index.html`**：它是含 `__STYLE__`、`__SCRIPT__`、`__CAT__`、`__MASCOT__`、`__INITIAL_SCENE__`、`__FAVICON__` 佔位符的模板。
- **不要手動編輯 `public/index.html`**：它是建置產物，會被覆寫。改 `src/`。

## 手繪插畫（PNG → JPG）

- 原稿：`art-source/*.png`（73 張，含 `level-/mech-/win-01..21`，每張 2–3 MB，**不部署、網頁不載入**；不要放回 `public/images/`，那裡會整包被 Vercel 上傳）。
- 網頁版：`powershell -ExecutionPolicy Bypass -File tools/optimize-images.ps1` 會裁掉白邊、縮圖後存到 `assets/images/`（總共約 16 MB，只在該關載入）：
  - **透明去背 PNG**（`level-/mech-/win-NN`、`cat-idle/celebrate/shocked`，共 66 張，最大 1000×728，每張 <450 KB）：腳本內嵌 C#，從畫面邊緣 flood-fill 亮度 >242 且低彩度（或最暗通道 ≥228 的淺灰）的背景像素設為 alpha 0，外圍 2px 用 color-to-alpha 羽化，畫面內部的白（眼白、反光）保留；再用 median-cut 減成 256 色的 PNG-8＋tRNS（GDI+ 不能寫，所以自己編碼 IHDR/PLTE/tRNS/IDAT）。有些畫作本來就畫到邊緣（布幕、大樹），那是畫面不是白框。
  - **JPEG**（<400 KB）：Google 小姐四張臉、`og-image`、`hero-banner`、`app-icon`、`apple-touch-icon`（都放在不透明的框裡）。
  - PowerShell 在這台機器刪不了檔：重跑前先在 Bash 用完整路徑 `rm -f .../assets/images/*.png .../assets/images/*.jpg`。
  - `npm run build` 把 `assets/images/` 鏡像到 `public/images/`（改名或刪掉的舊圖會被清掉）。換圖時改原稿後重跑這支腳本。Google 小姐四張臉不裁邊（保持同樣構圖）；`og-image` 裁成 1200×630；`hero-banner` 縮成 1200 寬（首次玩法小卡 `#first-tip` 的主視覺）；`app-icon` 裁成 512×512，`apple-touch-icon` 也由它裁成 180×180。
- 去白底：板面插畫與黑貓是真正透明的 PNG，**不再用 `mix-blend-mode: multiply`**（只剩 Google 小姐臉、首頁小卡圖、logo 這些 JPEG 還用 multiply）。黑貓仍畫在 SVG 裡的米白卡片 `.blackcat-paper` 上（卡片是設計的一部分）。`tests/portable.cjs` 會解開每張 PNG 檢查 index 0 是透明、背景真的被挖掉、邊框沒有一圈白。
- **黑貓**：`mascot.js` 的 `ART` 在躺姿／站姿群組的最前面放 `<image>`（`cat-idle`、`cat-celebrate`），SVG 加 `.blackcat-illustrated`，CSS 把向量貓的部件藏起來。姿勢動畫（彈跳、跳舞、翻白眼歪頭、嚕貓）、點擊手勢、愛心、紙花照舊；皇冠座標在 `app.js crownCat()`（躺姿 `[194,46,40]`、站姿 `[138,40,45]`）。 躺姿／站姿、愛心、紙花全部包在 `g.blackcat-card` 裡，用 `clipPath#blackcat-card-clip`（卡片內緣圓角框）裁切，所以彈跳、壓扁、慶祝都不會凸出卡片；漫符、氣泡是 HTML，照常顯示。
- **標題 Logo**：`.brand-cat` 是 `images/app-icon.jpg` 圓形徽章（不再用 `__CAT__` 向量貓；結算卡與證書仍用 `art.catMark()`）。
- **機關畫面復古印刷層**（1930s 橡皮管＋雜誌印刷風，不改任何形狀或判定）：
  - `KittingArt.retro(svg)`（`art.js`）：把舊扁平色 1:1 換成限色色票（墨 `#1a1918`、紙 `#f6f1e7`、芥末 `#e2b44f`、珊瑚 `#d96b52`、鼠尾草 `#8c9a84`，藍／粉改成低彩度版本，對照表 `RETRO_PALETTE`），SVG 加 `retro-print` class 並插入 `<defs>`（`#retro-dots` 網點、`#retro-hatch` 斜線、`#retro-shade` 往右下漸強的遮罩）。`mechanisms.js` 畫每個 stage 與 `winSvg` 前都會套用，`build.mjs` 的初始畫面也是。
  - `KittingArt.decorate(svg)`：每個彩色色塊後面插一個 `.retro-shade` 複本（淺色用網點、深色用斜線，`pointer-events:none`，去掉 id/class/data-*），所以 `[data-mech]` 數量不變。
  - `mechanisms.js addAction()`：目前機關目標旁的橡皮管漫畫線（搖晃＝震動弧線、點擊＝衝擊線、拖曳＝速度線，搖晃／拖曳另有汗滴），會自動刪掉碰到文字、提示標籤或超出畫面的筆畫。
  - `index.html` 的 `#retro-ink` 濾鏡只做線條輕微抖動；`#scene-art::after` 疊紙紋＋網點。`.mech-cue` 不套濾鏡。
  - 新增顏色時：在 `RETRO_PALETTE` 加對照，並決定要放進 `DOTTED` 或 `HATCHED`。CSS 裡依 `fill` 值判斷的選擇器（深色畫布文字、淺色文字）要同時列舊色和新色。
- **Google 小姐**：`#miss-google` 裡四張 `img.mg-photo`（idle／annoyed／shy／shocked），依 `data-face` 切換透明度，圓形米白框裡 multiply。
- **拆機關前插畫**（`mechanisms.js photoStage()`）：每個還沒拆完的 stage 都把向量圖藏起來（`display="none"`），改顯示 `KittingArt.mechUrl(n)` = `images/mech-NN.png`（同一關所有 stage 共用一張，位置是共用安全框 `KittingArt.artBox` = `x=48 y=52 w=384 h=232`（寬 80%、高 66%，不碰 EVIDENCE 標籤和下方文字／tag），透明 PNG 直接疊在紙色上）。
  - 點擊／搖晃 stage：整張圖 `g.mech-photo-art` 就是 `data-mech` 目標（原本向量目標的 `data-mech` 會被拿掉），所以判定、次數、音效、`devicemotion` 都不變。
  - 拖曳 stage：只保留要拖的向量物件和 `data-drop`。
    - 道具 `sticker()`：拿掉半透明／虛線的「卡片底板」（不透明度 <.5 或有 dasharray、且面積 ≥ 道具的一半），道具裡的中文說明文字（例如「木棒」）藏起來、改進提示標籤；內容包進 `g.sticker-body` 平時微微搖擺（拖曳中停止並放大傾斜）。`.mech-sticker` 用米白描邊＋硬陰影 `drop-shadow(3px 4px 0 #1a1918)`，像浮在插畫上的貼紙。拖曳的點擊範圍外擴 10px，且至少 72×72 單位（手機上約 47px 以上）。拖曳 stage 時看板加 `.mechanism-drag-stage`，右下角裝飾 tag `#scene-tag` 會隱藏（`visibility:hidden`），拆完或答對時恢復。
    - 放置區 `dropRing()`：`data-drop` 本身透明（判定範圍不變），上面畫手繪墨線標靶（半徑上限 70×58 單位，並保持在看板內，所以大放置區不會蓋掉插畫主體）：米白光暈＋墨色虛線外圈、珊瑚色旋轉內圈、四個十字刻度、中心點，旁邊斜體小紙條「DROP HERE · 放這裡」。拖曳中指標進入放置區 40px 內時 `.mech-drop-marker.near`：放大 1.12、芥末黃光暈、外圈變實線加粗。
  - 回饋：`.mechanism-bump` 時圖片 Q 彈晃動＋白光閃一下；count>1 的 stage 底部有進度格 `.mech-photo-seg.filled`；搖晃 stage 平時會小幅抖動、點擊 stage 會呼吸。
  - 全部拆完時 `reveal()` 把舊圖疊在 `level-NN.png` 上 0.9 秒淡出（`.mech-photo-fadeout`）。
  - 換圖：原稿 `art-source/mech-NN.png`，`optimize-images.ps1` 裁白邊縮到 1100×800。
- **關卡插畫**：機關全部完成後（`mechanisms.js draw()` 的 ready 狀態）顯示 `KittingArt.illustration(n)` = `images/level-NN.png`，包在一個 `data-prop` 群組裡，點它照樣觸發彩蛋文字與晃動。原本的機關 stage SVG 與答對後的 `winSvg` 不變。插畫也放在 `artBox` 安全框裡。`render()` 會預載本關插畫。
- **過關彩蛋插畫**：答對後 `mechanisms.js win()` 改顯示 `KittingArt.winIllustration(n)` = `images/win-NN.png`（`svg.scene-win`，同一個 `artBox`），從線索插畫交叉淡入、`win-pop` 彈出再左右晃，搭配原本的紙花、勝利音效和 `win` 台詞。各關的向量 `winSvg` 只在沒有 `winIllustration` 時當備用。`render()` 會預載本關的 win 圖。換圖：原稿 `art-source/win-NN.png`。
- **豆子入侵**（第 3 關 `effects.spill()`）：14 顆 `.kfx-bean` 是程式畫的 SVG，但畫風跟 `level-03` 一致（墨色粗描邊、番茄紅、網點、米白反光、派切眼睛），不是扁平粉色色塊。
- **社群預覽**：`<head>` 有 `og:type`、`og:image`（1200×630）、`twitter:card=summary_large_image`、`apple-touch-icon`。LINE／Facebook 爬蟲不跑 JS，需要絕對網址：建置時設 `SITE_URL`（PowerShell：`$env:SITE_URL="https://你的網域/路徑/"; npm run build`），會產生 `og:url` 與絕對 `og:image`；沒設時：在 Vercel 上自動改用 `VERCEL_PROJECT_PRODUCTION_URL`（production）或 `VERCEL_URL`（preview）產生 `https://` 網址；本機建置則是相對路徑。`vercel.json`：不安裝相依、`node tools/build.mjs`、輸出 `public/`，`/images/*` 快取一天。
- **GitHub Pages**：`.github/workflows/pages.yml` 在推到 `main` 時用 Node 22 執行 `node tools/build.mjs`（`SITE_URL=https://<owner>.github.io/<repo>/` 自動依倉庫名稱產生），把 `public/` 發佈到 Pages。倉庫的 Pages 來源要設成 GitHub Actions。`public/images/` 與 `art-source/` 不進 git（CI 會從 `assets/images/` 重新複製）。

## 建置流程（tools/build.mjs）

1. 讀取 `src/` 下的模組與 `src/scenes/{id}.js`。
2. 在 `node:vm` 沙箱執行 `levels.js`、`art.js`、`mascot.js` 與所有 scene，取得 `window.KittingSceneDefs`。驗證（不符就丟錯）：`levels.js` 的 id 順序必須等於 `sceneIds`；定義數量等於 `sceneIds.length`、id 順序吻合、每個至少 2 個 stage；每個 stage 的 `data-mech`（拖曳關還有 `data-drop`）必須出現在它的 SVG 裡；`KittingArt.scene(n)` 揭曉畫面必須有 `data-prop`。
3. 串接 JS 順序：`levels, core, art, run, audio, share, scenes×21, effects, mechanisms, mascot, dialogue, app`（`app.js` 最後，依賴前面掛在 `window.Kitting*` 的全域）。
4. CSS：`style.css + effects.css + mascot.css + 各 scene 的 def.css`。
5. 用 `vm.Script` 語法檢查後寫入 `public/index.html`，並複製 favicon、`assets/logo.svg`、產生 `manus-routes.json`。

## 專案架構（src/）

| 檔案 | 職責 |
|---|---|
| `index.html` | 建置模板 |
| `app.js` | 主控：作答流程、提示、Modal、計時同步、按鈕下班/召回、語音字幕 |
| `levels.js` | **關卡資料** `window.KittingLevels`（目前 21 關） |
| `scenes/*.js` | 每關各自的 SVG 場景、多階段機關、勝利反轉動畫（`window.KittingSceneDefs`） |
| `core.js` | 答案正規化/判定 (`accepts`)、資料驗證、localStorage 存檔、按鈕下班關卡抽籤 (`retirementPlan`) |
| `dialogue.js` | Google 小姐對話狀態機 `window.KittingDialogue`（純本機關鍵字比對） |
| `mechanisms.js` | 拖曳/搖晃/連點/鍵盤機關 |
| `effects.js/.css` | 紙花、豆子入侵、吐字特效 |
| `mascot.js/.css` | 懶趴黑貓 SVG 與動畫；點擊手勢判斷（單擊、雙擊、連點 4 下）、閒置打哈欠、頭上小氣泡 |
| `audio.js` | Web Audio 即時合成音效與 BGM（無音檔），包含 `meow` 貓叫與 `purr` 呼嚕 |
| `run.js` | 有效計時、成績紀錄 |
| `share.js` | 成績 PNG、原生分享/複製/下載；分享網址由當前頁面動態取得（無寫死網域） |
| `art.js` | 共用 SVG（貓 logo 等） |

## 關卡資料位置

- 文字內容：`src/levels.json`（純 JSON 題庫，與程式邏輯分離；`build.mjs levelsScript()` 驗證後內嵌成 `window.KittingLevels`，測試用 `tests/levels-source.cjs` 讀同一份），陣列順序即關卡順序：
  `cake, leg, beans, bullet, turkey, cost, bush, corners, thunder, tree, cheetah, slippers, copycat, problems, cheese, transparent, sourpuss, tears, purrfect, seconds, dietolove`
  每關欄位：`id, answer, aliases[], tier, tag, sceneTitle, sceneNote, objects[], egg, win, meaning, literal, hint, keywords, example, translation, usage, hints[3], punExplanation`。
  - `hints`：三階段提示（1 看圖 → 2 拆字 → 3 臨門一腳），前兩階不可出現答案單字、任何一階不可寫出完整答案（`tests/core.cjs` 檢查）。`keywords` 在第 3 階一起顯示。
  - `punExplanation`：答對後解答卡的「PUN EXPLAINED / 雙關解析」段落（`.pun-card`），必須提到答案。
  選填（第 11–21 關有）：`leak`（Google 小姐洩題台詞，取代預設洩題句）、`blush`（結巴害羞台詞，取代預設）、`peek`（黑貓雙擊偷看的整句台詞，取代「『X』開頭」預設句）。
- 視覺/互動：`src/scenes/<id>.js`（每關一檔，含 `stages[].svg` 與 `css`）。
- 揭曉畫面在 `src/art.js`：`renderers` 陣列與 `sceneIds` 也要依同樣順序加一筆。
- **深色畫布**：深色背景的關卡（目前只有 `dietolove`）SVG 要加 `scene-dark` class（`art.js` 的 `darkScenes` 也要列入），裡面的文字一律變成 `#FAF7F0` 並加深色描邊／陰影；只有 `fill="#252722"` 的字（放在淺色色塊上）保持深色。任何關卡寫 `fill="#fffcf2"`／`#f6f3e9`／白色的 `<text>` 也會被保留成淺色（否則 `.scene text` 會強制變成墨色）。
- **題目文字不可洩題**：`sceneNote`／`note`、stage 的 `instruction` 與文字標籤、`revealMessage`（答題前就會顯示）都不能直接寫出答案字（含中文直譯，例如 cheese 的「起司」）。答對後才出現的 `win`／`meaning` 等不受限。
- **新增/改關卡時**：`levels.js` 的 id 順序、`tools/build.mjs` 的 `sceneIds`、`src/art.js` 的 `sceneIds`/`renderers`、`src/scenes/` 檔名必須一致（build 會檢查）。關卡數量不再寫死：`app.js` 用 `TOTAL=levels.length`，`core.levelCount()` / `run.js` 讀 `window.KittingLevels.length`（沒有資料時退回 10）。測試裡的數量（`tests/integration.cjs` 的 `N`、`bundle.cjs`、`mechanisms.cjs` 的 `ids`）要手動更新。
- **直接跳關**：`?level=N`（1～總關數）直接開第 N 關，方便測試。這種連線是**預覽模式**：讀取存檔但絕不寫入，所以不會給進度，也不會留下不連續的存檔。超出範圍或非數字就忽略。
- **存檔與舊版相容**：成績（`bestResult`/`lastResult`）會記 `total`（關卡數）；舊存檔沒有 `total` 視為 10 關。舊的 10 關最佳紀錄會在載入時被淘汰（`bestMs` 歸零），但不算壞檔（`validStored` 的 `retiredBest` 例外），已解的 10 關收藏保留，玩家可以接著玩第 11 關。

## 最終魔王關（第 21 關 `dietolove`）

全部是 **opt-in**：只有帶 `boss` 欄位的關卡才會觸發，前 20 關的行為完全不變。

- 資料：`levels.js` 的 `boss:{badge, pitch, certificate, wins}`。答案 `Die to love`，別名 `dead to love`、`die for love`（`core.accepts` 忽略大小寫、多餘空白與標點）。
- **舞台**：`app.js render()` 每次都會呼叫 `setBossStage(level.boss)`。魔王關時 `#scene-board` 加上 `.boss-stage`（暗紅聚光燈邊框），`#boss-badge` 顯示 `FINAL STAGE 21`。切關或重新挑戰時會清掉 class、徽章和皇冠。樣式都寫在 `src/scenes/dietolove.js` 的 `css`，而且只掛在這些 class 底下。
- **飆高音洩題**：`dialogue.bossLeak(level)` 把 `level.leak` 以 `boss.pitch`（1.45，限制在 0～2）送出，mood 為 `belt`（氣泡變紅框）。聊天破防（`respond`）和點黑貓（`startle(answer, level)`）都用這句，接著是 `level.blush` 害羞台詞。pitch 只設在那一句的 utterance 上，下一句自動回到正常聲線；播放沿用逐句播放加看門狗，不會卡住。
- **不同吐槽**：答對時 `boss.wins[core.normalize(guess)]` 有對應就用它，否則用 `level.win`。
- **皇冠**：答對魔王關或結算時呼叫 `crownCat(true)`，在黑貓 SVG 每個 `.blackcat-head` 後面插入 `.boss-head-crown`（躺姿和站姿都有），所以皇冠會跟著該姿勢動。
- **通關證書**：本輪打倒魔王後（`state.run.solved` 含魔王關），`finish()` 會在結算畫面最上面加上 `.boss-certificate`：戴皇冠的貓、飄落的愛心、多一次紙花。全部 21 關都答對時標題是 `boss.certificate`（「21 關全制霸：諧音梗之王」）；接續遊玩或 `?level=21` 預覽時是「魔王已倒下：諧音梗之王（見習）」。原本的重新挑戰與分享按鈕都保留。
- **歌詞**：洩題台詞只用歌名「死了都要愛」，沒有引用其他歌詞。

## 漸進式提示（`app.js hintPanel()`）

- 💡 按鈕開啟時自動解鎖第 1 階；面板裡「解鎖第 N 階提示」一次解一階（`hint` 音效＋`.just-unlocked` 展開動畫），未解鎖的階顯示斜線封條 `LOCKED`。已解階數記在 `hintSteps`（每關，本輪有效；重新挑戰／重置進度時清空），按鈕小字顯示「已看 N / 3 階提示」。不扣分、不計作答。

## 行動端觸控與回饋

- `body` 禁止長按反白與 iOS 長按選單（`user-select:none`、`-webkit-touch-callout:none`），輸入框與例句仍可選取；圖片／SVG 不可拖出。
- safe-area：頁首、外框、toast、聲音提示、DEV 面板都用 `env(safe-area-inset-*)`（`viewport-fit=cover`）；dialog 高度扣掉上下安全區。
- 小按鈕（關閉 ×、文字按鈕）用透明 `::after` 擴到至少 44×44px；主要按鈕 `min-height:44px`。
- 回饋：所有按鈕按下時 `.pressed` Q 彈壓扁＋`press` 音效（送出、提示、試聽另有自己的音效；黑貓與豆子不算）；答錯 `.rebound` 橡皮筋彈回＋`rebound` 音效＋短震動；答對 `bingoStamp()` 蓋上「BINGO! CASE CLOSED」印章＋`stamp` 音效。震動只在使用者點過頁面後、且音效開啟時才觸發。

## Google 小姐互動機制

- **動態頭像**（`index.html` 的 `#google-row` > `#miss-google`，SVG 一張畫好四種表情，CSS 依 `data-face` 切換）：`app.js setFace(face, holdMs)`。
  - `idle` 厭世翻白眼（預設，每次 `render()` 重設）。
  - `annoyed` 皺眉＋青筋＋黑線：答錯、按鈕下班、按鈕不在卻交答案、黑貓偷看被罵。7 秒後回 `idle`。
  - `shy` 臉紅冒蒸氣、眼神閃躲：任何 `blush`／`belt` 台詞（告白、誇獎、洩題）。`#google-row[data-face=shy]` 會把氣泡變粉紅。7 秒後回 `idle`。
  - `shocked` 眼鏡滑落：答對時；第一次點黑貓嚇她時也會。答對的震驚臉維持到下一關。
- **第 4 次以上答錯**（同一關 `mistakesByLevel > 3`）：輸入框 `.taunt-shake` 晃一次，placeholder 換成「猜不出來？點上面的 💡 提示看看」，換關時復原。

所有判斷都在本機（`src/dialogue.js` + `src/app.js` 的 `submit()`），無任何 API。語音用瀏覽器 `speechSynthesis`（zh-TW），並同步顯示字幕。

- **暗號模糊比對**（`dialogue.js`，忽略大小寫、空白與標點；英文關鍵字可以夾在長字裡）：
  - 告白 `isLove()`：同時含 (`love`|`like`|`愛`) 與 (`google`|完整單字 `you`/`u`/`ya`|`你`/`妳`)，例如 `love u google`、`i love google`、`我愛你`。「可愛」不算愛（`你很可愛` 是誇獎）。→ 純彩蛋：清空輸入框、不算作答也不扣分，小姐害羞並說一句 `dialogue.confess()` 的傲嬌台詞（`love` 池，不提提示）。**每關只有第一次**有反應（`confessedLevel`），之後同關再告白只顯示「告白已讀不回」。**只有魔王關**另有特別彩蛋：飆高音台詞（belt）並顯示字母數與首字母（`showLetters()`）。已經沒有「字母提示 · 告白解鎖」按鈕。
  - **答案判定** `core.judge(level, guess)` → `correct`／`near`／`wrong`（`accepts()` = `correct`）：冠詞 a/an/the 可有可無；6 個字母以上的答案容許 1 個拼字錯誤（魔王關不適用，`die to live` 不算）；`level.near = {words, line}` 是「差一點點」：不算作答、不算答錯、不累積洩題，小姐用該關台詞害羞回應（魔王關用 belt 高音）。near 比錯字容許先判斷，所以 `perfect` 不會因為接近別名 `purfect` 而過關。第 21 關另收 `dead also love`、`die also love` 等中式直譯別名。
  - 誇獎 `isPraise()`：含 `pretty`|`cute`|`beautiful`|`gorgeous`|`lovely`|`漂亮`|`可愛`|`美` 任一個即可（不必提 google）。
  - 21 關的答案和別名都不會誤觸暗號（有測試檢查）；`submit()` 也會先判斷答案，答對的輸入不會被當成暗號。按鈕下班時在輸入框按 Enter／手機「前往」照樣會送出。
- **按鈕下班（隨機關卡）**：每局開始時 `core.retirementPlan()` 為每一關（目前 21 關）各抽一次（`Math.random()<0.4`），且**不會連續 3 關都抽中**（平均約 7.6 關/局，重新挑戰時重抽）。只有抽中的關卡在有效計時 25 秒未答對時，送出按鈕才會「下班」消失（每關最多一次，`retiredOnce`）。此時：
  - 輸入任一誇獎關鍵字 → `isPraise()` → 召回按鈕（「哼，算你識相」，按鈕淡入、輸入框清空、小姐變害羞臉）。
  - 按鈕不在時即使打對答案也不收，要先哄小姐。
  - 沒抽中的關卡超過 25 秒按鈕也不會消失。
- **答錯回嘴**（`dialogue.create().respond`）：每類台詞是一個池子（一般答錯 15 句、打招呼 10、亂打 10、中文 8、WTF／告白／誇獎各 6，魔王關另有 11 句 `BOSS_ROASTS`），`pick()` 不會連續抽到同一句；「別想套近乎」開場只在每關第一次閒聊出現。
  - 依輸入分類回應：`love / praise / greeting(hi, hello) / wtf / chinese / random(亂打鍵盤) / wrong`。
  - **洩題門檻隨機**：每關開始（`resetLevel()`）與每次洩題後，以 `Math.floor(Math.random()*3)+2` 重抽 2～4 次。連續亂答達門檻就「不小心」說出答案，接著說害羞台詞（粉紅 `blush` 氣泡）。第一次與之後的洩題台詞不同（`guard` 全域計數）。
  - 第 3 次答錯另外會加一句「還、沒、猜、到、嗎？」慢速羞辱（rate .6 / pitch .7，刻意的效果）。
- **黑貓嚇洩題彩蛋**：點擊左側黑貓（桌機 SVG，或手機版 `#cat-surprise` 按鈕）→ `mascot.poke()`：播放合成的 `meow` 音效、跳一下並炸毛（`.blackcat-startled`）、出現「喵～！？」氣泡，然後呼叫 `onMeow` → `app.js startleGoogle()`。約 0.65 秒後 Google 小姐用 `dialogue.startle(answer)` 驚叫說出答案，接著說害羞台詞。**每關限一次**（`startledLevels`，重新挑戰時清空）；已答對或已結算的關卡只會出現貓咪氣泡。點貓不會開始計時。
- 第 1 關輸入 `easy` 會觸發吐字特效。
- **點黑貓**：每關第一次是嚇 Google 小姐洩題（見上）；之後每次點擊黑貓都會翻白眼（`mascot.eyeRoll()`，`.blackcat-eyeroll`），頭上氣泡隨機說一句冷笑話（`CAT_JOKES`，不會連續重複）。
- **過關慶祝**：`mascot.win()` 讓黑貓彈簧式跳起來（`blackcat-spring-up`，接著跳舞、雙爪揮舞），並搭配全螢幕紙花、勝利音效與英文朗讀。黑貓會**一直站著慶祝到進下一關**，`render()` 呼叫 `mascot.reset()` 時才「啪」一聲癱回去（`cat-flop` 音效、`blackcat-flop-thud`）。60 秒只是保險用的計時。
- **機關提示標籤**：`mechanisms.js addCue()` 在當前機關目標旁畫一張打字機風紙標籤 `.mech-cue`（米白紙、墨線、芥末色打孔、硬陰影、Courier 字體），再畫一條手繪箭頭指向目標，輕微上下浮動。文字依模式是 `TAP · 點我`、`DRAG · 拖曳我`（拖曳道具有中文名稱時改成 `DRAG · 木棒`）、`SHAKE · 左右甩（或搖手機）`，可以用 stage 的 `cueLabel` 覆寫（第 1 關是 `TAP · 點擊敲碎`），emoji 會被濾掉。標籤一律在 y≥42 以下，不會壓到上方 EVIDENCE 列（手機上那一列約到 y=37）；會壓到放置區時改放到目標下方（最低到 y=338）。EVIDENCE 列右側文字是打字機字體的「點・搖・拖 找線索」（不用箭頭符號）。第一次互動或拖曳中就會隱藏。

## 手機與首次體驗

- **鍵盤避讓**：Google 小姐列（`#google-row`）與手機黑貓按鈕放在輸入框**上方**。輸入框聚焦且 `visualViewport` 高度縮到 80% 以下時，`body.keyboard-open` 讓頭像縮小、隱藏次要文字，`keepGoogleInView()` 捲動讓小姐和輸入框同時在鍵盤上方（新台詞出現時也會再對齊一次）。
- 輸入框：`autocorrect="off" autocapitalize="off" autocomplete="off" spellcheck="false"`，佔位文字「輸入你猜到的英文諧音 / 俚語...」。暗號提示寫「按鍵盤送出 / 前往鍵」，不寫 Enter。
- **聲音提示**：要聲音但還沒點過、或 `audio.status` 是 blocked/suspended 時，左下角 `#sound-unlock` 顯示「🔇 點一下開啟聲音」（點過仍被擋則提示關閉 iPhone 靜音模式）。第一次 pointerdown 會送一句無聲的 `speechSynthesis` 預熱 iOS 語音。
- **搖晃機關**：標籤「👆 左右甩一甩（或搖晃手機）」；除了拖曳左右甩，也聽 `devicemotion`（每次明顯晃動算一下）。iOS 需要權限，第一次碰搖晃目標時呼叫 `DeviceMotionEvent.requestPermission()`。
- **首次玩法小卡** `#first-tip`：0 收藏、非 `?level` 預覽、沒關過時出現；關掉後記在 localStorage `kitting-lite-tip-seen`。
- **稱號與分享**：`share.title(result)`（零失誤・諧音梗之神／諧音梗之王／被 Google 小姐罵哭 X 次…）顯示在結算畫面、成績 PNG 和分享文字；分享文字另附一句依成績固定的挑釁邀請。

## 進度重置與開發者模式

- 新玩家一律從第 1 關、0 / 21 開始（`core.blank()`），程式裡沒有預設全解鎖。
- **重置進度**：收藏圖鑑最下面的低調按鈕「🗑️ 重置所有進度」，按下後先展開確認面板（`#reset-confirm`：確定歸零／取消）。確定後清空收藏、成績和本輪紀錄，回到第 1 關，但保留音效設定（`resetProgress()`）；若在 `?level` 預覽中，還會清掉存檔並導回不帶 `level` 的網址。
- **`?reset=1`**：**不會**自己刪檔（避免群組連結誤清朋友存檔），而是開一個確認視窗（`reset-url-confirm`／`reset-url-cancel`）；確定才 `resetProgress()`，兩種選擇都會把 `reset`／`level` 從網址拿掉。只有 `?dev=1&reset=1` 會開機前直接刪除存檔。
- **`?dev=1`**：右下角出現 DEV 面板，有跳關選單（以 `?dev=1&level=N` 預覽模式開啟）和「一鍵全解鎖」（把全部關卡設為已解並存檔；在 `?level` 預覽中不寫入）。一般網址不會出現。

### 黑貓手勢與小動作（`src/mascot.js` + `app.js`）

- **桌機黑貓舞台**（≥1001px，`style.css` 與 `mascot.css` 最後的 media query）：`Think outside the litter box.` 縮成頂部一行標語（`.editorial-tagline`，桌機隱藏 `<br>`），`.editorial-art` 約占卡片 60% 高、黑貓 SVG 放大到寬 104%，旁邊有手繪道具 `.cat-prop`（打翻的咖啡杯 `.prop-coffee`、毛線球 `.prop-yarn`，寫在 `index.html`）。翻白眼時躺姿會一起歪頭，慶祝站姿放大 1.1 倍。平板與手機維持原本版面（道具隱藏）。

- **手勢判斷集中在 `mascot.tap()`**：桌機點黑貓 SVG（或按 Enter／空白鍵）、手機點 `#cat-surprise` 按鈕都走這裡。
  - 每次點擊都記下時間。**最近 2 秒內累積到 4 下** → 立刻判定為嚕貓（`purr`），取消等待中的單擊／雙擊判定。
  - 沒湊滿 4 下時，等 **250ms** 沒有新的點擊才結算：1 下 → 單擊 `poke()`（喵＋嚇 Google 小姐，見上一節）；2～3 下 → 雙擊 `peek()`。
  - 所以快速連點 4 下只會觸發嚕貓；單擊會晚 250ms 才反應。
- **每次點擊立刻的橡皮管反應** `jolt()`（在手勢判斷之前）：`.blackcat-boing`（壓扁 `scale(1.12,.85)` → 彈起 `translateY(-14px)` 左右抖 → 回彈，0.72s）、`.blackcat-shock-face` 把躺姿圖換成 `images/cat-shocked.png` 0.9 秒、`boing` 彈簧喵音效、頭上噴 2～3 個 `.blackcat-fx` 漫符（⁉ ⚡ !）。單擊的 `poke()` 另外在頭上氣泡說一句傲嬌 OS（`TSUNDERE_LINES`，也混進 app 重複點擊的 `catJoke()` 池）。
- **炸毛暴走** `rage()`：**連續**狂戳（間隔都 ≤0.7s）在 3 秒內達 5 下 → 卡片 `.blackcat-rage-shake` 劇震、貓抖動、冒黑煙 `.blackcat-fx-smoke` 和 💢、`hiss` 音效、氣泡「夠了沒！有這力氣還不去猜題！」，並取消待結算的單擊／雙擊。手機版（≤700px，側欄隱藏）由 `app.js catRage()` 讓 `#cat-surprise` 震動並把台詞放進小姐的對話框。4 下嚕貓仍先觸發，第 5 下才暴走。
- **雙擊偷看** → `app.js catPeek()`：黑貓歪頭（`.blackcat-peeking`），頭上氣泡顯示「喵？（我剛偷看到答案好像是『X』開頭喔...）」，X 是答案第一個英文字母的大寫。Google 小姐同時說「喂！那隻黑貓不准洩漏機密！」（語音＋氣泡）。**每關限一次**（`peekedLevels`），不扣分、不計作答次數。
- **連點 4 下嚕貓** → `catPurr()`：瞇眼笑臉、翻肚扭動、冒小愛心（`.blackcat-purring`，1.8 秒），播放 `purr` 音效。
  - 這關按鈕剛好下班時，會呼叫 `summonButton(true)` 把按鈕抓回來，頭上氣泡顯示「勉為其難幫你抓回來喵～」，不需要輸入誇獎暗號，也不會清掉已輸入的文字。
  - 否則只顯示「呼嚕嚕～♡」。
- **閒置打哈欠**：12 秒沒有任何 `pointerdown` 或 `keydown`（`app.js` 在 document 上監聽，呼叫 `mascot.activity()`）→ 播 2.5 秒的哈欠動畫（`.blackcat-yawning`：張嘴、耳朵抖動、伸懶腰）。頭上氣泡隨機輪流顯示「呼啊～好睏...／人類想太久了吧...／ZZZ...」，不會連續兩次出現同一句。一有操作立刻停止並重新計時；分頁在背景或貓在忙時會延後。
- **頭上小氣泡** `mascot.think(text, ms)`：半透明的 `.blackcat-thought`，放在 `.editorial-art` 裡。黑貓自己的台詞都顯示在這裡，Google 小姐的台詞仍然用 `#sass-bubble`。
- 音效：`audio.js` 的 `purr` 是約 1.5 秒、72Hz 的鋸齒波，音量以每秒 22 次起伏（引擎新增的 `tremolo` 支援，`scheduleTremolo()`）。
- 這些動作都不會開始計時。`prefers-reduced-motion` 時會關掉動畫，但保留張嘴、愛心等靜態表情。

### 語音（`src/dialogue.js` + `app.js speakLines()`）

- **聲線挑選** `pickVoice()`：只從 zh-TW 語音中挑，優先順序：HsiaoChen Online/Natural → Google 國語（臺灣）→ Meijia → 名稱含 Natural → 名稱含 Female/女聲 → 其他已知女聲；男聲（Zhiwei、YunJhe、`\bMale\b`…）與機械音排最後。沒有 zh-TW 語音時回傳 `null`，交給瀏覽器預設。
- **語氣參數** `voiceFor(text, mood)`：一般句 pitch 1.16 / rate 1.03，驚嘆或問句 1.19 / 1.04，害羞（blush）1.22 / 1.05。
- **`speakable()`**：台詞裡大量出現的「字、字、字」頓號只影響語音，朗讀時會去掉，避免逐字棒讀；畫面字幕保留原樣。單一結巴（「我、我才…」）和 rate < .8 的慢速句不處理。
- **逐句播放加看門狗**（修正第二句害羞台詞卡住的問題）：
  - 台詞一次只送一句給引擎，前一句的 `onend` 觸發後才送下一句，不再一次全部排進佇列。
  - 每句送出後 2.5 秒內沒有 `onstart` → 判定被引擎吞掉：先顯示該句字幕，`speechSynthesis.cancel()`，1.8 秒後繼續下一句。
  - 已開始播放但超過預估時長（`speechBudget`：1.5 秒 + 每字約 230ms ÷ rate，上限 20 秒）仍沒有 `onend` → `cancel()`，90ms 後繼續下一句。
  - `cancelSpeech()` 若真的中斷了正在播放的語音，下一段語音會等 90ms 讓引擎清空佇列後才開始。
  - 所有計時器都放在 `subtitleTimers`，有新台詞時（`cancelSpeech()`）會一併清掉。
- 測試專用：`window.KittingTestHooks = {leakThreshold, retirePlan}` 可以固定洩題門檻與下班關卡；正式遊玩時沒有設定這個值。

## 測試

- 已執行過 `npm install`（`node_modules/` 已在 .gitignore）。完整驗證流程：`npm run check && npm run check:integration && npm run check:bundle && npm run check:portable`
- 整合測試與成品測試預設使用 `KittingTestHooks`（第 3 次洩題、每關都會下班）；要測真實隨機抽籤，請在 `setup()` 傳 `{hooks:null}`。
- 免安裝即可跑：`node tests/{core,run,share,audio,dialogue,portable}.cjs`
- 需先安裝 dev 相依 `linkedom`（`npx pnpm@11.25.0 install --frozen-lockfile`）：`npm run check`、`check:integration`、`check:bundle`（mechanisms/effects/mascot 測試也需要）。
- `tests/*.py` 是舊的 Playwright 腳本，需另裝 Python + Playwright，非必要。

## 其他

- `TODO.md`、`plan.md` 是 Manus 開發歷史紀錄，可能描述舊行為，以程式碼為準。
- 所有資源皆相對路徑或內嵌（`data:`/`blob:`）；原始碼中唯一的 `http://www.w3.org/...` 是 SVG 命名空間，**不可改成相對路徑**。
- 存檔在 localStorage，換埠號/網域即為不同存檔。
