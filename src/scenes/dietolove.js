(function(root){
  root.KittingSceneDefs=root.KittingSceneDefs||[];
  const stage=`<path d="M0 300h480v50H0Z" fill="#3a1418" stroke="none"/><path class="boss-spot" d="M240 0L120 300h240Z" fill="#f9c94e" fill-opacity=".18" stroke="none"/>`;
  const guitar=(mech=false)=>`<g ${mech?'data-mech="guitar" tabindex="0" role="button" aria-label="搖晃電吉他"':''} class="boss-guitar">${mech?'<title>搖滾電吉他：大力搖晃</title>':''}
      <path d="M70 250q-30-40 10-70 20-10 40 10 30-10 40 20 10 40-40 60-30 10-50-20Z" fill="#c8202f"/>
      <path d="M120 200l90-110" fill="none" stroke-width="8"/><path d="M200 82l24-14 6 12-22 16Z" fill="#252722"/>
      <circle cx="100" cy="230" r="10" fill="#252722"/>
    </g>`;
  const amp=(mech=false)=>`<g ${mech?'data-mech="amp" tabindex="0" role="button" aria-label="轉大音量"':''}>${mech?'<title>把音量轉到最大</title>':''}
      <path d="M330 190h110v110H330Z" fill="#252722"/><circle cx="385" cy="250" r="34" fill="#3a1418" stroke="#fffcf2"/>
      <g class="boss-knob"><circle cx="420" cy="206" r="9" fill="#f9c94e"/><path d="M420 206v-8" stroke-width="3"/></g>
      <text x="338" y="184" fill="#c8202f" stroke="none" font-size="14" font-family="sans-serif" font-weight="900">VOL 11</text>
    </g>`;
  const google=`<g class="boss-singer"><circle cx="250" cy="170" r="40" fill="#fffcf2"/><path d="M226 150q24-30 48 0" fill="#252722"/><ellipse cx="238" cy="172" rx="4" ry="6" fill="#252722" stroke="none"/><ellipse cx="262" cy="172" rx="4" ry="6" fill="#252722" stroke="none"/><path d="M210 290q0-80 40-80t40 80Z" fill="#eea6a0"/><text x="228" y="276" fill="#252722" stroke="none" font-size="12" font-family="sans-serif" font-weight="900">MISS G</text></g>`;
  const mic=`<g data-mech="mic" tabindex="0" role="button" aria-label="拖曳麥克風"><title>把麥克風拖給 Google 小姐</title><g transform="translate(60 60)"><path d="M20 30l-14 60" stroke-width="6"/><circle cx="24" cy="20" r="16" fill="#9a9a9a"/></g></g>`;
  const text=value=>`<text x="34" y="52" fill="#fffcf2" stroke="none" font-size="20" font-family="sans-serif" font-weight="900">${value}</text>`;
  root.KittingSceneDefs[20]={
    id:'dietolove',
    title:'【FINAL BOSS】就算進度歸零、系統當機，就算「死了都要愛」！',
    note:'華語 KTV 必點破音搖滾神曲！別想用高級文法，試著用老外聽了會以為你要跟誰同歸於盡的三字中式直譯，讓 Google 小姐飆高音唱出來吧！',
    stages:[
      {mode:'shake',target:'guitar',count:2,instruction:'抓住電吉他用力搖兩下，把搖滾魂搖醒。',cue:'clang',
        svg:`<svg class="scene scene-dark mech-dietolove" viewBox="0 0 480 350" xmlns="http://www.w3.org/2000/svg" aria-label="魔王關舞台上的電吉他">
  <rect width="480" height="350" fill="#1d0b0e"/>
  <g stroke="#252722" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">${stage}${google}${guitar(true)}${amp()}${text('最終舞台，吉他還沒插電。')}</g>
</svg>`},
      {mode:'tap',target:'amp',count:3,instruction:'連點音箱三下，把音量轉到 11。',cue:'clang',
        svg:`<svg class="scene scene-dark mech-dietolove" viewBox="0 0 480 350" xmlns="http://www.w3.org/2000/svg" aria-label="把音箱音量轉大">
  <rect width="480" height="350" fill="#1d0b0e"/>
  <g stroke="#252722" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">${stage}${google}${guitar()}${amp(true)}${text('還不夠大聲！')}</g>
</svg>`},
      {mode:'drag',target:'mic',drop:'singer',count:1,instruction:'把麥克風拖給 Google 小姐，讓她開唱。',cue:'pop',
        svg:`<svg class="scene scene-dark mech-dietolove" viewBox="0 0 480 350" xmlns="http://www.w3.org/2000/svg" aria-label="把麥克風遞給 Google 小姐">
  <rect width="480" height="350" fill="#1d0b0e"/>
  <g stroke="#252722" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">${stage}${google}
    <rect data-drop="singer" x="196" y="116" width="108" height="180" rx="12" fill="none" stroke="#f9c94e" stroke-dasharray="9 7"/>
    ${guitar()}${amp()}${mic}${text('全場安靜，等她開口。')}</g>
</svg>`}
    ],
    revealMessage:'聚光燈亮起，全場等她飆出那三個英文字。',
    revealCue:'victory',
    spillOnReveal:false,
    winSvg:`<svg class="scene scene-dark scene-win-dietolove" viewBox="0 0 480 350" xmlns="http://www.w3.org/2000/svg" aria-label="Google 小姐飆高音，舞台燈爆掉">
  <rect width="480" height="350" fill="#1d0b0e"/>
  <g stroke="#252722" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">${stage}
    <g class="win-belt">${google}<g transform="translate(232 196)"><path d="M10 0l-6 40" stroke-width="5"/><circle cx="12" cy="-6" r="10" fill="#9a9a9a"/></g></g>
    <g class="win-notes" fill="#f9c94e" stroke="none" font-size="30" font-family="sans-serif" font-weight="900"><text x="300" y="120">♪</text><text x="160" y="110">♫</text><text x="330" y="170">♥</text></g>
    ${guitar()}${amp()}
    <g class="win-burst" stroke="#f9c94e" stroke-width="5"><path d="M120 20l20 30M240 10v34M360 20l-20 30" fill="none"/></g>
    ${text('DIE TO LOVE～～～！')}</g>
</svg>`,
    css:`
.mech-dietolove .boss-knob{transition:transform .25s;transform-box:fill-box;transform-origin:center}
.mech-dietolove.mech-hit-1 .boss-knob{transform:rotate(90deg)}
.mech-dietolove.mech-hit-2 .boss-knob{transform:rotate(200deg)}
.mech-dietolove.mech-hit-1 .boss-guitar{transform:rotate(-6deg);transform-box:fill-box;transform-origin:center}
.mech-dietolove .boss-spot{animation:boss-spot 2.4s ease-in-out infinite alternate;transform-box:view-box;transform-origin:240px 0}
.scene-win-dietolove .win-belt{animation:boss-belt .18s linear 16 alternate}
.scene-win-dietolove .win-notes{animation:boss-notes 1.6s ease-out infinite}
.scene-win-dietolove .win-burst{animation:boss-burst .5s ease-in-out infinite alternate}
@keyframes boss-spot{from{transform:rotate(-8deg)}to{transform:rotate(8deg)}}
@keyframes boss-belt{from{transform:translateX(-2px)}to{transform:translateX(2px)}}
@keyframes boss-notes{from{transform:translateY(0);opacity:1}to{transform:translateY(-40px);opacity:0}}
@keyframes boss-burst{from{opacity:.2}to{opacity:1}}
/* Final-boss presentation. Every rule hangs off a class that app.js only sets
   for a level with a boss block, and removes again on every level render. */
.scene-board.boss-stage{border-color:#7a1420;box-shadow:0 0 0 3px #c8202f,0 0 34px 6px rgba(200,32,47,.55),inset 0 0 60px rgba(122,20,32,.35);background:radial-gradient(ellipse at 50% 0,rgba(249,201,78,.16),transparent 62%),#1d0b0e;animation:boss-glow 2.2s ease-in-out infinite alternate}
.scene-board.boss-stage .evidence,.scene-board.boss-stage .egg-message{color:#fffcf2}
.boss-badge{display:none}
.scene-board.boss-stage .boss-badge:not([hidden]){display:inline-block;position:absolute;bottom:12px;left:12px;z-index:3;padding:5px 12px;border:2px solid #f9c94e;border-radius:999px;background:#c8202f;color:#fffcf2;font:900 13px/1 sans-serif;letter-spacing:.12em;box-shadow:0 0 14px rgba(249,201,78,.7);animation:boss-badge 1.1s ease-in-out infinite alternate}
.editorial-art .boss-head-crown{overflow:visible;pointer-events:none}
.editorial-art.boss-crowned .boss-head-crown path{animation:boss-crown-drop .7s cubic-bezier(.2,1.6,.4,1) both;transform-box:fill-box;transform-origin:center}
.boss-certificate{position:relative;margin:0 0 18px;padding:22px 18px 18px;border:3px double #c8202f;border-radius:14px;background:linear-gradient(160deg,#fff8e6,#ffe9ea);text-align:center;overflow:hidden}
.boss-certificate .boss-cert-kicker{display:block;color:#c8202f;font:900 12px/1 sans-serif;letter-spacing:.2em}
.boss-certificate .boss-cert-title{margin:10px 0 6px;color:#7a1420;font-size:24px;font-weight:900}
.boss-certificate .boss-cert-crown{display:block;width:64px;margin:0 auto -10px;position:relative;z-index:1}
#sass-bubble[data-mood="belt"]{border-color:#c8202f;background:#fff0f0;box-shadow:0 0 0 3px #c8202f}
.boss-certificate .boss-cert-cat{width:120px;margin:0 auto}
.boss-certificate .boss-cert-note{margin:6px 0 0;font-size:14px}
.boss-hearts{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.boss-hearts span{position:absolute;top:-30px;color:#c8202f;font-size:18px;animation:boss-heart 3.2s linear infinite}
.boss-hearts span:nth-child(3n){color:#f9c94e}.boss-hearts span:nth-child(4n){color:#eea6a0}
@keyframes boss-glow{from{box-shadow:0 0 0 3px #c8202f,0 0 18px 2px rgba(200,32,47,.4),inset 0 0 50px rgba(122,20,32,.3)}to{box-shadow:0 0 0 3px #c8202f,0 0 40px 10px rgba(200,32,47,.65),inset 0 0 70px rgba(122,20,32,.45)}}
@keyframes boss-badge{from{transform:scale(1)}to{transform:scale(1.06)}}
@keyframes boss-crown-drop{from{transform:translateY(-40px) rotate(-20deg);opacity:0}to{transform:none;opacity:1}}
@keyframes boss-heart{0%{transform:translateY(0) rotate(0);opacity:0}10%{opacity:1}100%{transform:translateY(420px) rotate(240deg);opacity:0}}
@media (prefers-reduced-motion:reduce){.scene-board.boss-stage,.boss-badge,.boss-hearts span,.mech-dietolove .boss-spot,.scene-win-dietolove *{animation:none!important}.boss-hearts{display:none}}
`
  };
})(window);
