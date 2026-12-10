(function(root){
  root.KittingSceneDefs=root.KittingSceneDefs||[];
  const mouse=(smile=false)=>`<g>
      <ellipse cx="350" cy="250" rx="46" ry="38" fill="#c9c2b0"/>
      <circle cx="322" cy="176" r="22" fill="#c9c2b0"/><circle cx="378" cy="176" r="22" fill="#c9c2b0"/>
      <circle cx="322" cy="176" r="11" fill="#eea6a0" stroke="none"/><circle cx="378" cy="176" r="11" fill="#eea6a0" stroke="none"/>
      <circle cx="350" cy="206" r="34" fill="#c9c2b0"/>
      <ellipse cx="338" cy="200" rx="4" ry="6" fill="#252722" stroke="none"/><ellipse cx="362" cy="200" rx="4" ry="6" fill="#252722" stroke="none"/>
      <circle cx="350" cy="214" r="4" fill="#eea6a0"/>
      ${smile?`<path d="M330 222q20 22 40 0Z" fill="#252722"/><path d="M344 224h12v9h-12Z" fill="#f6f3e9" stroke-width="2"/>`:`<path d="M340 226h20" fill="none"/>`}
      <path d="M396 262q40 6 44 40" fill="none"/>
    </g>`;
  const camera=(button='')=>`<g>
      <path d="M40 250l44-30v80l-44-30Z" fill="#9fbea0"/>
      <path d="M84 176h120v104H84Z" fill="#252722"/>
      <path d="M110 160h40l8 16h-56Z" fill="#252722"/>
      <circle cx="144" cy="228" r="34" fill="#f6f3e9"/><circle cx="144" cy="228" r="20" fill="#7fb3d5"/>
      <circle cx="136" cy="220" r="5" fill="#f6f3e9" stroke="none"/>
      ${button}
    </g>`;
  const shutter=`<g data-mech="shutter" tabindex="0" role="button" aria-label="按快門"><title>按快門</title><path d="M170 150h30v16h-30Z" fill="#ed764a"/><text x="160" y="140" fill="#ed764a" stroke="none" font-size="13" font-family="sans-serif" font-weight="900">CLICK</text></g>`;
  root.KittingSceneDefs[14]={
    id:'cheese',
    title:'貓咪改行當攝影師，按快門前最愛喊哪個字？',
    note:'先把點心塞給老鼠模特兒，再按下快門。',
    stages:[
      {
        mode:'drag',
        target:'cheese',
        drop:'model',
        count:1,
        instruction:'把點心拖給一臉嚴肅的老鼠模特兒。',
        cue:'pop',
        svg:`<svg class="scene mech-cheese" viewBox="0 0 480 350" xmlns="http://www.w3.org/2000/svg" aria-label="把點心拖給老鼠模特兒">
  <g stroke="#252722" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
    ${camera()}
    ${mouse(false)}
    <rect data-drop="model" x="290" y="150" width="120" height="150" rx="10" fill="none" stroke="#ed764a" stroke-dasharray="9 7"/>
    <g data-mech="cheese" tabindex="0" role="button" aria-label="拖曳點心">
      <title>拖曳點心給老鼠</title>
      <g transform="translate(206 70)">
        <path d="M0 50 90 10v60L0 90Z" fill="#f9c94e"/>
        <path d="M0 50 90 10l20 10-90 40Z" fill="#f9c94e"/>
        <g fill="#c9a23a" stroke="none"><circle cx="30" cy="66" r="7"/><circle cx="64" cy="44" r="5"/><circle cx="66" cy="70" r="6"/></g>
      </g>
    </g>
    <text x="34" y="52" fill="#252722" stroke="none" font-size="20" font-family="sans-serif" font-weight="800">模特兒拒絕微笑。</text>
  </g>
</svg>`
      },
      {
        mode:'tap',
        target:'shutter',
        count:2,
        instruction:'連按快門兩下，拍下最燦爛的笑容。',
        cue:'pop',
        svg:`<svg class="scene mech-cheese" viewBox="0 0 480 350" xmlns="http://www.w3.org/2000/svg" aria-label="連按相機快門">
  <g stroke="#252722" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
    ${camera(shutter)}
    ${mouse(true)}
    <g transform="translate(300 262) scale(.6)"><path d="M0 50 90 10v60L0 90Z" fill="#f9c94e"/></g>
    <rect class="cheese-flash" x="0" y="0" width="480" height="350" fill="#fffdf4" stroke="none"/>
    <text x="34" y="52" fill="#252722" stroke="none" font-size="20" font-family="sans-serif" font-weight="800">好，看這邊，喊——</text>
  </g>
</svg>`
      }
    ],
    revealMessage:'喀嚓！老鼠一聽到那個字，門牙全部亮出來。',
    revealCue:'victory',
    spillOnReveal:false,
    winSvg:`<svg class="scene scene-win-cheese" viewBox="0 0 480 350" xmlns="http://www.w3.org/2000/svg" aria-label="老鼠笑出整排門牙的照片">
  <g stroke="#252722" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
    <g class="win-photo">
      <path d="M250 110h200v210H250Z" fill="#f6f3e9"/>
      <g transform="translate(0 -40)">${mouse(true)}</g>
    </g>
    ${camera()}
    <path class="win-flash" d="M210 120l20-30M230 150h36M214 170l26 18" fill="none" stroke="#f9c94e" stroke-width="6"/>
    <text x="34" y="52" fill="#252722" stroke="none" font-size="20" font-family="sans-serif" font-weight="800">喀嚓！今日最佳笑容。</text>
  </g>
</svg>`,
    css:`
.mech-cheese .cheese-flash{opacity:0;pointer-events:none}
.mech-cheese.mech-hit-1 .cheese-flash{animation:mech-cheese-flash .35s ease-out}
.scene-win-cheese .win-photo{animation:mech-cheese-photo 2s ease-out both;transform-box:fill-box;transform-origin:center}
.scene-win-cheese .win-flash{animation:mech-cheese-blink .4s ease-in-out 4 alternate}
@keyframes mech-cheese-flash{0%{opacity:.95}100%{opacity:0}}
@keyframes mech-cheese-photo{0%{opacity:0;transform:rotate(-14deg) scale(.6)}50%{opacity:1}100%{opacity:1;transform:rotate(4deg) scale(1)}}
@keyframes mech-cheese-blink{from{opacity:0}to{opacity:1}}
`
  };
})(window);
