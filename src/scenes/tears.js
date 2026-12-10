(function(root){
  root.KittingSceneDefs=root.KittingSceneDefs||[];
  const book=(extra='')=>`<g class="tears-book">
      <path d="M120 110h120v190H120Z" fill="#fffcf2"/><path d="M240 110h120v190H240Z" fill="#fffcf2"/>
      <path d="M240 110v190" fill="none"/>
      <text x="140" y="150" fill="#252722" stroke="none" font-size="16" font-family="sans-serif" font-weight="900">HISTORY</text>
      <path d="M140 170h80M140 190h80M140 210h60M260 150h80M260 170h80M260 190h60" fill="none" stroke-width="2"/>
      <ellipse cx="170" cy="240" rx="5" ry="8" fill="#7fb3d5" stroke="none"/><ellipse cx="300" cy="230" rx="5" ry="8" fill="#7fb3d5" stroke="none"/>
      ${extra}
    </g>`;
  const page=`<g data-mech="page" tabindex="0" role="button" aria-label="撕書頁"><title>撕一下書頁</title><path class="tears-rip" d="M300 210l20 20-16 16 22 24" fill="none" stroke="#ed764a" stroke-width="5"/><path d="M250 200h100v90H250Z" fill="#fffcf2" fill-opacity=".01"/></g>`;
  const tissue=`<g data-mech="tissue" tabindex="0" role="button" aria-label="拖曳衛生紙"><title>把衛生紙拖到淚水上</title><g transform="translate(380 70)"><path d="M0 30h70v40H0Z" fill="#9fbea0"/><path d="M20 30q15-30 30 0" fill="#fffcf2"/></g></g>`;
  root.KittingSceneDefs[17]={
    id:'tears',
    title:'為什麼歷史課本的每一頁，摸起來都濕濕的？',
    note:'因為裡面充滿了……先撕撕看書頁，再遞上衛生紙。',
    stages:[
      {mode:'tap',target:'page',count:3,instruction:'連點書頁三下，把它撕出裂痕。',cue:'pop',
        svg:`<svg class="scene mech-tears" viewBox="0 0 480 350" xmlns="http://www.w3.org/2000/svg" aria-label="濕濕的歷史課本">
  <g stroke="#252722" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
    ${book(page)}
    <text x="34" y="52" fill="#252722" stroke="none" font-size="20" font-family="sans-serif" font-weight="800">這頁怎麼摸起來濕濕的？</text>
  </g>
</svg>`},
      {mode:'drag',target:'tissue',drop:'puddle',count:1,instruction:'把衛生紙拖到課本下面那灘水上。',cue:'clang',
        svg:`<svg class="scene mech-tears" viewBox="0 0 480 350" xmlns="http://www.w3.org/2000/svg" aria-label="課本下方的一灘淚水">
  <g stroke="#252722" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
    ${book('<path d="M300 210l20 20-16 16 22 24" fill="none" stroke="#ed764a" stroke-width="5"/>')}
    <ellipse cx="240" cy="318" rx="120" ry="16" fill="#7fb3d5" fill-opacity=".7"/>
    <rect data-drop="puddle" x="130" y="296" width="220" height="44" rx="10" fill="none" stroke="#ed764a" stroke-dasharray="9 7"/>
    ${tissue}
    <text x="34" y="52" fill="#252722" stroke="none" font-size="20" font-family="sans-serif" font-weight="800">它……在哭？</text>
  </g>
</svg>`}
    ],
    revealMessage:'書頁有裂痕，也有淚痕——英文裡，這兩種痕跡拼法一模一樣。',
    revealCue:'victory',
    spillOnReveal:false,
    winSvg:`<svg class="scene scene-win-tears" viewBox="0 0 480 350" xmlns="http://www.w3.org/2000/svg" aria-label="哭完被膠帶補好的課本">
  <g stroke="#252722" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
    ${book('<path d="M290 220l60 30" stroke="#f9c94e" stroke-width="14" opacity=".8"/>')}
    <g class="win-drops"><ellipse cx="160" cy="90" rx="6" ry="10" fill="#7fb3d5" stroke="none"/><ellipse cx="320" cy="80" rx="6" ry="10" fill="#7fb3d5" stroke="none"/><ellipse cx="240" cy="70" rx="6" ry="10" fill="#7fb3d5" stroke="none"/></g>
    <text x="34" y="52" fill="#252722" stroke="none" font-size="20" font-family="sans-serif" font-weight="800">貼好膠帶，繼續哭。</text>
  </g>
</svg>`,
    css:`
.mech-tears .tears-rip{opacity:0;transition:opacity .2s}
.mech-tears.mech-hit-1 .tears-rip{opacity:.45}
.mech-tears.mech-hit-2 .tears-rip{opacity:.9}
.scene-win-tears .win-drops{animation:mech-tears-fall 1.4s ease-in infinite}
@keyframes mech-tears-fall{from{transform:translateY(0);opacity:1}to{transform:translateY(60px);opacity:0}}
`
  };
})(window);
