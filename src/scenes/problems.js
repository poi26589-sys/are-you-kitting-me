(function(root){
  root.KittingSceneDefs=root.KittingSceneDefs||[];
  const desk=`<path d="M20 286h440v18H20Z" fill="#b58b61"/><path d="M40 304v40M440 304v40" fill="none"/>`;
  const sadBook=(open=false)=>`<g>
      <path d="M150 ${open?118:96}h180v170H150Z" fill="#9fbea0"/>
      ${open?`<path d="M150 118q-90-10-120 20v150q30-30 120-20Z" fill="#f6f3e9"/><path d="M330 118q90-10 120 20v150q-30-30-120-20Z" fill="#f6f3e9"/>`:`<path d="M162 96v170" fill="none" stroke="#6f8f72" stroke-width="6"/><text x="190" y="150" fill="#252722" stroke="none" font-size="22" font-family="sans-serif" font-weight="900">MATH</text>`}
      <path d="M210 ${open?196:186}q10-8 20 0M260 ${open?196:186}q10-8 20 0" fill="none"/>
      <path d="M226 ${open?232:222}q20-14 40 0" fill="none"/>
      <path class="book-tear" d="M216 ${open?204:194}q-6 14 0 22" fill="none" stroke="#7fb3d5" stroke-width="5"/>
    </g>`;
  root.KittingSceneDefs[13]={
    id:'problems',
    title:'數學課本為什麼看起來總是那麼憂鬱？',
    note:'先把它搖醒，再翻開它滿滿的心事。',
    stages:[
      {
        mode:'shake',
        target:'book',
        count:2,
        instruction:'按住課本左右搖，把它搖醒。',
        cue:'clang',
        svg:`<svg class="scene mech-problems" viewBox="0 0 480 350" xmlns="http://www.w3.org/2000/svg" aria-label="搖醒憂鬱的數學課本">
  <g stroke="#252722" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
    ${desk}
    <g data-mech="book" tabindex="0" role="button" aria-label="按住左右搖課本">
      <title>按住左右搖課本</title>
      ${sadBook(false)}
    </g>
    <path d="M356 90q20-20 40 0M376 70q20-20 40 0" fill="none" stroke="#9fbea0"/>
    <text x="34" y="52" fill="#252722" stroke="none" font-size="20" font-family="sans-serif" font-weight="800">它已經嘆氣三節課了。</text>
  </g>
</svg>`
      },
      {
        mode:'tap',
        target:'page',
        count:3,
        instruction:'連點課本內頁三下，翻開它的心事。',
        cue:'tap',
        svg:`<svg class="scene mech-problems" viewBox="0 0 480 350" xmlns="http://www.w3.org/2000/svg" aria-label="連點翻開課本內頁">
  <g stroke="#252722" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
    ${desk}
    <g data-mech="page" tabindex="0" role="button" aria-label="連點翻頁">
      <title>連點翻頁</title>
      ${sadBook(true)}
      <g class="worry-1"><text x="44" y="170" fill="#252722" stroke="none" font-size="15" font-family="sans-serif">1. x² = ?</text></g>
      <g class="worry-2"><text x="44" y="200" fill="#252722" stroke="none" font-size="15" font-family="sans-serif">2. 為什麼是我？</text></g>
      <g class="worry-3"><text x="344" y="170" fill="#ed764a" stroke="none" font-size="15" font-family="sans-serif">3. 人生 = ?</text></g>
    </g>
    <text x="34" y="52" fill="#252722" stroke="none" font-size="20" font-family="sans-serif" font-weight="800">「別看……我的題目好多。」</text>
  </g>
</svg>`
      }
    ],
    revealMessage:'第 1 題到第 999 題，全部都是它的心事。',
    revealCue:'spill',
    spillOnReveal:false,
    winSvg:`<svg class="scene scene-win-problems" viewBox="0 0 480 350" xmlns="http://www.w3.org/2000/svg" aria-label="課本哭到所有題目糊掉">
  <g stroke="#252722" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
    ${desk}
    ${sadBook(true)}
    <g class="win-tears" fill="#7fb3d5" stroke="none">
      <ellipse cx="216" cy="230" rx="5" ry="8"/><ellipse cx="270" cy="236" rx="5" ry="8"/><ellipse cx="240" cy="258" rx="6" ry="9"/>
    </g>
    <g class="win-blur"><text x="44" y="190" fill="#7fb3d5" stroke="none" font-size="22" font-family="sans-serif" font-weight="800">x²÷?=…</text><text x="340" y="190" fill="#7fb3d5" stroke="none" font-size="22" font-family="sans-serif" font-weight="800">≈∞!?</text></g>
    <text x="34" y="52" fill="#252722" stroke="none" font-size="20" font-family="sans-serif" font-weight="800">題目全糊了。終於……沒問題了。</text>
  </g>
</svg>`,
    css:`
.mech-problems .book-tear{opacity:.85}
.mech-problems .worry-1,.mech-problems .worry-2,.mech-problems .worry-3{opacity:0;transition:opacity .2s}
.mech-problems.mech-hit-1 .worry-1,.mech-problems.mech-hit-2 .worry-1,.mech-problems.mech-hit-2 .worry-2{opacity:1}
.scene-win-problems .win-tears{animation:mech-problems-drip 1s ease-in infinite}
.scene-win-problems .win-blur{animation:mech-problems-blur 2s ease-out forwards}
@keyframes mech-problems-drip{0%{transform:none;opacity:1}100%{transform:translateY(40px);opacity:0}}
@keyframes mech-problems-blur{0%{opacity:1;filter:none}100%{opacity:.5;filter:blur(2px)}}
`
  };
})(window);
