(function(root){
  root.KittingSceneDefs=root.KittingSceneDefs||[];
  const ghost=(sheet,clear=false)=>`<g class="ghost-body${clear?' ghost-clear':''}">
      <path d="M300 110q60 0 60 70v110l-15-14-15 14-15-14-15 14-15-14-15 14-15-14-15 14V180q0-70 60-70Z" fill="${clear?'#e8f2f6':'#fffcf2'}" ${clear?'stroke-dasharray="8 7" fill-opacity=".55"':''}/>
      <ellipse cx="282" cy="180" rx="7" ry="11" fill="#252722" stroke="none"/><ellipse cx="318" cy="180" rx="7" ry="11" fill="#252722" stroke="none"/>
      <path d="M288 214q12 9 24 0" fill="none"/>
      ${clear?`<g class="ghost-belly"><path d="M282 240h36l-4 24h-28Z" fill="#f9c94e"/><path d="M282 240q18-10 36 0" fill="#ae6d3c"/></g>`:''}
      ${sheet}
    </g>`;
  const sheet=`<g data-mech="sheet" tabindex="0" role="button" aria-label="掀開床單"><title>掀開床單</title><path class="ghost-sheet" d="M226 92q74-30 148 0l18 210H208Z" fill="#eea6a0" fill-opacity=".92"/><path d="M250 140h100M244 190h112M238 240h124" fill="none" stroke-dasharray="4 10"/></g>`;
  const torch=`<g data-mech="flashlight" tabindex="0" role="button" aria-label="拖曳手電筒"><title>拖曳手電筒照幽靈</title><g transform="translate(40 230)"><path d="M0 20h70v30H0Z" fill="#252722"/><path d="M70 12l30-10v66l-30-10Z" fill="#f9c94e"/></g></g>`;
  root.KittingSceneDefs[15]={
    id:'transparent',
    title:'幽靈為什麼永遠不會說謊？',
    note:'因為大家都能「一眼看穿」牠們是……先掀開床單，再用手電筒照照看。',
    stages:[
      {mode:'tap',target:'sheet',count:3,instruction:'連點床單三下，把幽靈的偽裝掀開。',cue:'pop',
        svg:`<svg class="scene mech-transparent" viewBox="0 0 480 350" xmlns="http://www.w3.org/2000/svg" aria-label="被床單蓋住的幽靈">
  <g stroke="#252722" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
    ${ghost(sheet)}
    <text x="34" y="52" fill="#252722" stroke="none" font-size="20" font-family="sans-serif" font-weight="800">嫌疑犯：「我什麼都沒偷吃。」</text>
  </g>
</svg>`},
      {mode:'drag',target:'flashlight',drop:'ghost',count:1,instruction:'把手電筒拖到幽靈身上，照照牠說的是不是真話。',cue:'clang',
        svg:`<svg class="scene mech-transparent" viewBox="0 0 480 350" xmlns="http://www.w3.org/2000/svg" aria-label="把手電筒拖向幽靈">
  <g stroke="#252722" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
    ${ghost('')}
    <rect data-drop="ghost" x="230" y="100" width="140" height="200" rx="12" fill="none" stroke="#ed764a" stroke-dasharray="9 7"/>
    ${torch}
    <text x="34" y="52" fill="#252722" stroke="none" font-size="20" font-family="sans-serif" font-weight="800">床單掀了，牠還在裝沒事。</text>
  </g>
</svg>`}
    ],
    revealMessage:'光一照就穿過去了——連肚子裡的布丁都看得到。',
    revealCue:'victory',
    spillOnReveal:false,
    winSvg:`<svg class="scene scene-win-transparent" viewBox="0 0 480 350" xmlns="http://www.w3.org/2000/svg" aria-label="被照到透明的幽靈">
  <g stroke="#252722" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
    <path class="win-beam" d="M140 250L250 120v170Z" fill="#f9c94e" fill-opacity=".45" stroke="none"/>
    <g transform="translate(40 230)"><path d="M0 20h70v30H0Z" fill="#252722"/><path d="M70 12l30-10v66l-30-10Z" fill="#f9c94e"/></g>
    ${ghost('',true)}
    <text x="34" y="52" fill="#252722" stroke="none" font-size="20" font-family="sans-serif" font-weight="800">證據確鑿：布丁在肚子裡。</text>
  </g>
</svg>`,
    css:`
.mech-transparent.mech-hit-1 .ghost-sheet{transform:translateY(-10px)}
.mech-transparent.mech-hit-2 .ghost-sheet{transform:translateY(-26px) rotate(-3deg)}
.mech-transparent .ghost-sheet{transition:transform .25s ease-out;transform-box:fill-box;transform-origin:top center}
.scene-win-transparent .ghost-clear{animation:mech-ghost-fade 2.4s ease-in-out infinite alternate}
.scene-win-transparent .win-beam{animation:mech-ghost-beam 1s ease-in-out infinite alternate}
@keyframes mech-ghost-fade{from{opacity:1}to{opacity:.55}}
@keyframes mech-ghost-beam{from{opacity:.4}to{opacity:1}}
`
  };
})(window);
