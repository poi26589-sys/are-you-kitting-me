# CLAUDE.md — Are You KITTING Me?

二十一關看圖打字解謎網頁遊戲（第 1–10 關英文俚語、第 11–20 關英文諧音冷笑話、第 21 關《死了都要愛》最終魔王關）。純 HTML / CSS / Vanilla JS + 內嵌 SVG，無後端、無 runtime 相依。從 Manus 匯出（來源版本 `1a0f8e3`，見 `export-info.json`）。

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

- 文字內容：`src/levels.js`，陣列順序即關卡順序：
  `cake, leg, beans, bullet, turkey, cost, bush, corners, thunder, tree, cheetah, slippers, copycat, problems, cheese, transparent, sourpuss, tears, purrfect, seconds, dietolove`
  每關欄位：`id, answer, aliases[], tier, tag, sceneTitle, sceneNote, objects[], egg, win, meaning, literal, hint, keywords, example, translation, usage`。
  選填（第 11–21 關有）：`leak`（Google 小姐洩題台詞，取代預設洩題句）、`blush`（結巴害羞台詞，取代預設）、`peek`（黑貓雙擊偷看的整句台詞，取代「『X』開頭」預設句）。
- 視覺/互動：`src/scenes/<id>.js`（每關一檔，含 `stages[].svg` 與 `css`）。
- 揭曉畫面在 `src/art.js`：`renderers` 陣列與 `sceneIds` 也要依同樣順序加一筆。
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

## Google 小姐互動機制

- **動態頭像**（`index.html` 的 `#google-row` > `#miss-google`，SVG 一張畫好四種表情，CSS 依 `data-face` 切換）：`app.js setFace(face, holdMs)`。
  - `idle` 厭世翻白眼（預設，每次 `render()` 重設）。
  - `annoyed` 皺眉＋青筋＋黑線：答錯、按鈕下班、按鈕不在卻交答案、黑貓偷看被罵。7 秒後回 `idle`。
  - `shy` 臉紅冒蒸氣、眼神閃躲：任何 `blush`／`belt` 台詞（告白、誇獎、洩題）。`#google-row[data-face=shy]` 會把氣泡變粉紅。7 秒後回 `idle`。
  - `shocked` 眼鏡滑落：答對時；第一次點黑貓嚇她時也會。答對的震驚臉維持到下一關。
- **第 4 次以上答錯**（同一關 `mistakesByLevel > 3`）：輸入框 `.taunt-shake` 晃一次，placeholder 換成「猜不出來？試試看對 Miss Google 說 love you」，換關時復原。

所有判斷都在本機（`src/dialogue.js` + `src/app.js` 的 `submit()`），無任何 API。語音用瀏覽器 `speechSynthesis`（zh-TW），並同步顯示字幕。

- **暗號模糊比對**（`dialogue.js`，忽略大小寫、空白與標點；英文關鍵字可以夾在長字裡）：
  - 告白 `isLove()`：同時含 (`love`|`like`|`愛`) 與 (`google`|完整單字 `you`/`u`/`ya`|`你`/`妳`)，例如 `love u google`、`i love google`、`我愛你`。「可愛」不算愛（`你很可愛` 是誇獎）。→ 解鎖並展開字母提示、清空輸入框。
  - 誇獎 `isPraise()`：含 `pretty`|`cute`|`beautiful`|`gorgeous`|`lovely`|`漂亮`|`可愛`|`美` 任一個即可（不必提 google）。
  - 21 關的答案和別名都不會誤觸暗號（有測試檢查）；`submit()` 也會先判斷答案，答對的輸入不會被當成暗號。按鈕下班時在輸入框按 Enter／手機「前往」照樣會送出。
- **按鈕下班（隨機關卡）**：每局開始時 `core.retirementPlan()` 為每一關（目前 21 關）各抽一次（`Math.random()<0.4`），且**不會連續 3 關都抽中**（平均約 7.6 關/局，重新挑戰時重抽）。只有抽中的關卡在有效計時 25 秒未答對時，送出按鈕才會「下班」消失（每關最多一次，`retiredOnce`）。此時：
  - 輸入任一誇獎關鍵字 → `isPraise()` → 召回按鈕（「哼，算你識相」，按鈕淡入、輸入框清空、小姐變害羞臉）。
  - 按鈕不在時即使打對答案也不收，要先哄小姐。
  - 沒抽中的關卡超過 25 秒按鈕也不會消失。
- **答錯回嘴**（`dialogue.create().respond`）：
  - 依輸入分類回應：`love / praise / greeting(hi, hello) / wtf / chinese / random(亂打鍵盤) / wrong`。
  - **洩題門檻隨機**：每關開始（`resetLevel()`）與每次洩題後，以 `Math.floor(Math.random()*3)+2` 重抽 2～4 次。連續亂答達門檻就「不小心」說出答案，接著說害羞台詞（粉紅 `blush` 氣泡）。第一次與之後的洩題台詞不同（`guard` 全域計數）。
  - 第 3 次答錯另外會加一句「還、沒、猜、到、嗎？」慢速羞辱（rate .6 / pitch .7，刻意的效果）。
- **黑貓嚇洩題彩蛋**：點擊左側黑貓（桌機 SVG，或手機版 `#cat-surprise` 按鈕）→ `mascot.poke()`：播放合成的 `meow` 音效、跳一下並炸毛（`.blackcat-startled`）、出現「喵～！？」氣泡，然後呼叫 `onMeow` → `app.js startleGoogle()`。約 0.65 秒後 Google 小姐用 `dialogue.startle(answer)` 驚叫說出答案，接著說害羞台詞。**每關限一次**（`startledLevels`，重新挑戰時清空）；已答對或已結算的關卡只會出現貓咪氣泡。點貓不會開始計時。
- 第 1 關輸入 `easy` 會觸發吐字特效。
- **點黑貓**：每關第一次是嚇 Google 小姐洩題（見上）；之後每次點擊黑貓都會翻白眼（`mascot.eyeRoll()`，`.blackcat-eyeroll`），頭上氣泡隨機說一句冷笑話（`CAT_JOKES`，不會連續重複）。
- **過關慶祝**：`mascot.win()` 讓黑貓彈簧式跳起來（`blackcat-spring-up`，接著跳舞、雙爪揮舞），並搭配全螢幕紙花、勝利音效與英文朗讀。黑貓會**一直站著慶祝到進下一關**，`render()` 呼叫 `mascot.reset()` 時才「啪」一聲癱回去（`cat-flop` 音效、`blackcat-flop-thud`）。60 秒只是保險用的計時。
- **機關呼吸燈標籤**：`mechanisms.js addCue()` 在當前機關目標上方畫一個呼吸閃爍的標籤 `.mech-cue`。預設文字依模式是「👆 點我」「👆 拖曳我」「👆 搖一搖」，可以用 stage 的 `cueLabel` 覆寫（第 1 關是「👆 點擊敲碎」）。第一次互動或拖曳中就會隱藏。

## 進度重置與開發者模式

- 新玩家一律從第 1 關、0 / 21 開始（`core.blank()`），程式裡沒有預設全解鎖。
- **重置進度**：收藏圖鑑最下面的低調按鈕，要按兩次確認（5 秒內）。會清空收藏、成績和本輪紀錄，回到第 1 關，但保留音效設定（`resetProgress()`）。
- **`?dev=1`**：右下角出現 DEV 面板，有跳關選單（以 `?dev=1&level=N` 預覽模式開啟）和「一鍵全解鎖」（把全部關卡設為已解並存檔；在 `?level` 預覽中不寫入）。一般網址不會出現。

### 黑貓手勢與小動作（`src/mascot.js` + `app.js`）

- **手勢判斷集中在 `mascot.tap()`**：桌機點黑貓 SVG（或按 Enter／空白鍵）、手機點 `#cat-surprise` 按鈕都走這裡。
  - 每次點擊都記下時間。**最近 2 秒內累積到 4 下** → 立刻判定為嚕貓（`purr`），取消等待中的單擊／雙擊判定。
  - 沒湊滿 4 下時，等 **250ms** 沒有新的點擊才結算：1 下 → 單擊 `poke()`（喵＋嚇 Google 小姐，見上一節）；2～3 下 → 雙擊 `peek()`。
  - 所以快速連點 4 下只會觸發嚕貓；單擊會晚 250ms 才反應。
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
