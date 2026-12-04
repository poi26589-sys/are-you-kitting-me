(function(root){
  root.KittingSceneDefs=root.KittingSceneDefs||[];
  const cat=(face)=>`<g class="sour-cat">
      <path d="M300 300q-70 0-70-70 0-50 70-60 70 10 70 60 0 70-70 70Z" fill="#252722"/>
      <path d="M258 140l-8-46 38 26M342 140l8-46-38 26" fill="#252722"/>
      <circle cx="300" cy="160" r="50" fill="#252722"/>
      ${face}
    </g>`;
  const calm=`<ellipse cx="282" cy="156" rx="6" ry="9" fill="#f9c94e" stroke="none"/><ellipse cx="318" cy="156" rx="6" ry="9" fill="#f9c94e" stroke="none"/><path d="M292 180q8 6 16 0" fill="none" stroke="#fffcf2"/>`;
  const sour=`<g data-mech="face" tabindex="0" role="button" aria-label="戳黑貓的臉"><title>戳一戳皺起來的臉</title><circle cx="300" cy="160" r="50" fill="#252722"/><path class="sour-eyes" d="M272 150l18 8-18 8M328 150l-18 8 18 8" fill="none" stroke="#f9c94e"/><path class="sour-mouth" d="M290 186q10-12 20 0" fill="none" stroke="#fffcf2"/><path d="M262 128l10 6M338 128l-10 6" fill="none" stroke="#fffcf2"/></g>`;
  const lemon=`<g data-mech="lemon" tabindex="0" role="button" aria-label="拖曳檸檬"><title>把檸檬拖給黑貓</title><g transform="translate(70 200)"><ellipse cx="50" cy="40" rx="50" ry="36" fill="#f9e04e"/><path d="M0 40l-10-6M100 40l10-6" fill="none"/><path d="M50 4q6-14 20-12" fill="none" stroke="#9fbea0" stroke-width="5"/></g></g>`;
  root.KittingSceneDefs[16]={
    id:'sourpuss',
    title:'黑貓吞下超酸檸檬，會變成什麼「酸臉貓」？',
    note:'先把檸檬拖給黑貓，再看牠的臉皺成一團。',
    stages:[
      {mode:'drag',target:'lemon',drop:'cat',count:1,instruction:'把超酸檸檬拖給毫無戒心的黑貓。',cue:'pop',
        svg:`<svg class="scene mech-sourpuss" viewBox="0 0 480 350" xmlns="http://www.w3.org/2000/svg" aria-label="把檸檬拖給黑貓">
  <g stroke="#252722" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
    ${cat(calm)}
    <rect data-drop="cat" x="230" y="96" width="140" height="210" rx="12" fill="none" stroke="#ed764a" stroke-dasharray="9 7"/>
    ${lemon}
    <text x="34" y="52" fill="#252722" stroke="none" font-size="20" font-family="sans-serif" font-weight="800">黑貓：那顆黃色的看起來很甜。</text>
  </g>
</svg>`},
      {mode:'tap',target:'face',count:3,instruction:'連戳黑貓的臉三下，看它皺到什麼程度。',cue:'pop',
        svg:`<svg class="scene mech-sourpuss" viewBox="0 0 480 350" xmlns="http://www.w3.org/2000/svg" aria-label="臉皺成一團的黑貓">
  <g stroke="#252722" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
    ${cat(sour)}
    <g transform="translate(380 230) scale(.5)"><ellipse cx="50" cy="40" rx="50" ry="36" fill="#f9e04e"/><path d="M50 4v72" stroke-dasharray="6 6"/></g>
    <text x="34" y="52" fill="#252722" stroke="none" font-size="20" font-family="sans-serif" font-weight="800">咬下去的那一秒……</text>
  </g>
</svg>`}
    ],
    revealMessage:'酸到整張臉縮成一顆酸梅。',
    revealCue:'victory',
    spillOnReveal:false,
    winSvg:`<svg class="scene scene-win-sourpuss" viewBox="0 0 480 350" xmlns="http://www.w3.org/2000/svg" aria-label="擺臭臉的黑貓">
  <g stroke="#252722" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
    <g class="win-shiver">${cat(`<path d="M272 150l18 8-18 8M328 150l-18 8 18 8" fill="none" stroke="#f9c94e"/><path d="M286 188q14-16 28 0" fill="none" stroke="#fffcf2"/>`)}</g>
    <text x="250" y="90" fill="#9fbea0" stroke="none" font-size="34" font-family="sans-serif" font-weight="900" class="win-sour">酸！</text>
    <text x="34" y="52" fill="#252722" stroke="none" font-size="20" font-family="sans-serif" font-weight="800">今日臭臉貓，營業中。</text>
  </g>
</svg>`,
    css:`
.mech-sourpuss .sour-eyes,.mech-sourpuss .sour-mouth{transition:transform .2s;transform-box:fill-box;transform-origin:center}
.mech-sourpuss.mech-hit-1 .sour-mouth{transform:scale(.8)}
.mech-sourpuss.mech-hit-2 .sour-mouth{transform:scale(.6)}
.mech-sourpuss.mech-hit-2 .sour-eyes{transform:scaleY(.6)}
.scene-win-sourpuss .win-shiver{animation:mech-sour-shiver .12s linear 14 alternate}
.scene-win-sourpuss .win-sour{animation:mech-sour-pop 1.2s ease-out both}
@keyframes mech-sour-shiver{from{transform:translateX(-3px)}to{transform:translateX(3px)}}
@keyframes mech-sour-pop{0%{opacity:0;transform:translateY(20px)}100%{opacity:1;transform:none}}
`
  };
})(window);
