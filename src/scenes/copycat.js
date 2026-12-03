(function(root){
  root.KittingSceneDefs=root.KittingSceneDefs||[];
  const kitten=(x,y,s=1,cls='')=>`<g class="${cls}" transform="translate(${x} ${y}) scale(${s})">
      <path d="M-26 30q-6-34 26-40 32 6 26 40Z" fill="#252722"/>
      <path d="M-22-6l-4-20 16 10M22-6l4-20-16 10" fill="#252722"/>
      <circle cx="0" cy="-2" r="20" fill="#252722"/>
      <ellipse cx="-7" cy="-4" rx="3" ry="4" fill="#f9c94e" stroke="none"/>
      <ellipse cx="7" cy="-4" rx="3" ry="4" fill="#f9c94e" stroke="none"/>
      <path d="M-4 6q4 3 8 0" fill="none" stroke="#f6f3e9" stroke-width="2"/>
    </g>`;
  const copier=(button='')=>`<g>
      <path d="M150 160h240v120H150Z" fill="#f6f3e9"/>
      <path d="M150 160l20-28h200l20 28Z" fill="#9fbea0"/>
      <path d="M180 140h180" fill="none" stroke="#6f8f72" stroke-width="6"/>
      <path d="M390 228h46v24h-46" fill="#f6f3e9"/>
      <path d="M168 196h120v14H168Z" fill="#252722"/>
      <g fill="#252722" stroke="none"><circle cx="314" cy="203" r="4"/><circle cx="330" cy="203" r="4"/></g>
      ${button}
      <path d="M160 280v20M380 280v20" fill="none"/>
    </g>`;
  root.KittingSceneDefs[12]={
    id:'copycat',
    title:'小貓掉進影印機，印出來的叫什麼？',
    note:'先把小貓放上影印玻璃，再狂按影印鍵。',
    stages:[
      {
        mode:'drag',
        target:'kitten',
        drop:'glass',
        count:1,
        instruction:'把小貓拖到影印機的玻璃上。',
        cue:'pop',
        svg:`<svg class="scene mech-copycat" viewBox="0 0 480 350" xmlns="http://www.w3.org/2000/svg" aria-label="把小貓拖到影印玻璃上">
  <g stroke="#252722" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
    ${copier()}
    <rect data-drop="glass" x="176" y="100" width="190" height="56" rx="6" fill="#dfe8d5" stroke="#ed764a" stroke-dasharray="9 7"/>
    <text x="226" y="134" fill="#ed764a" stroke="none" font-size="14" font-family="sans-serif" font-weight="800">GLASS</text>
    <g data-mech="kitten" tabindex="0" role="button" aria-label="拖曳小貓">
      <title>拖曳小貓到影印玻璃</title>
      ${kitten(76,250,1.3)}
    </g>
    <text x="34" y="52" fill="#252722" stroke="none" font-size="20" font-family="sans-serif" font-weight="800">辦公室新進員工：一隻貓。</text>
  </g>
</svg>`
      },
      {
        mode:'tap',
        target:'copy',
        count:3,
        instruction:'連按綠色影印鍵三下。',
        cue:'tap',
        svg:`<svg class="scene mech-copycat" viewBox="0 0 480 350" xmlns="http://www.w3.org/2000/svg" aria-label="連按影印鍵">
  <g stroke="#252722" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
    ${copier(`<g data-mech="copy" tabindex="0" role="button" aria-label="按影印鍵"><title>按影印鍵</title><circle cx="352" cy="244" r="22" fill="#9fbea0"/><text x="337" y="250" fill="#252722" stroke="none" font-size="14" font-family="sans-serif" font-weight="900">COPY</text></g>`)}
    ${kitten(270,120,1.1)}
    <g class="copy-out">
      ${kitten(414,214,.55,'copy-1')}
      ${kitten(440,214,.55,'copy-2')}
    </g>
    <text x="34" y="52" fill="#252722" stroke="none" font-size="20" font-family="sans-serif" font-weight="800">喵？這玻璃好冰。</text>
  </g>
</svg>`
      }
    ],
    revealMessage:'影印機吐出一模一樣的貓。每一隻都說自己是正版。',
    revealCue:'pop',
    spillOnReveal:false,
    winSvg:`<svg class="scene scene-win-copycat" viewBox="0 0 480 350" xmlns="http://www.w3.org/2000/svg" aria-label="影印機吐出一整排一模一樣的貓">
  <g stroke="#252722" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
    ${copier()}
    <g class="win-copies">
      ${kitten(70,320,.8,'win-copy')}${kitten(130,320,.8,'win-copy')}${kitten(190,320,.8,'win-copy')}${kitten(250,320,.8,'win-copy')}${kitten(310,320,.8,'win-copy')}${kitten(370,320,.8,'win-copy')}${kitten(430,320,.8,'win-copy')}
    </g>
    <text x="34" y="52" fill="#252722" stroke="none" font-size="20" font-family="sans-serif" font-weight="800">誰是本尊？大家都說是我。</text>
  </g>
</svg>`,
    css:`
.mech-copycat .copy-1,.mech-copycat .copy-2{opacity:0;transition:opacity .2s}
.mech-copycat.mech-hit-1 .copy-1,.mech-copycat.mech-hit-2 .copy-1,.mech-copycat.mech-hit-2 .copy-2{opacity:1}
.scene-win-copycat .win-copies>g{animation:mech-copycat-pop .5s ease-out both}
.scene-win-copycat .win-copies>g:nth-child(2){animation-delay:.15s}.scene-win-copycat .win-copies>g:nth-child(3){animation-delay:.3s}
.scene-win-copycat .win-copies>g:nth-child(4){animation-delay:.45s}.scene-win-copycat .win-copies>g:nth-child(5){animation-delay:.6s}
.scene-win-copycat .win-copies>g:nth-child(6){animation-delay:.75s}.scene-win-copycat .win-copies>g:nth-child(7){animation-delay:.9s}
@keyframes mech-copycat-pop{from{opacity:0}to{opacity:1}}
`
  };
})(window);
