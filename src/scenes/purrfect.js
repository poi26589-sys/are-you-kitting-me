(function(root){
  root.KittingSceneDefs=root.KittingSceneDefs||[];
  const cat=(abs=false)=>`<g class="gym-cat">
      <path d="M150 300q-60 0-60-70 0-50 60-60 60 10 60 60 0 70-60 70Z" fill="#252722"/>
      ${abs?`<g fill="none" stroke="#fffcf2" stroke-width="2.4"><path d="M138 210h24M138 232h24M138 254h24M138 276h24M150 200v90"/></g>`:''}
      <path d="M112 140l-8-44 36 24M188 140l8-44-36 24" fill="#252722"/>
      <circle cx="150" cy="158" r="46" fill="#252722"/>
      <ellipse cx="134" cy="154" rx="6" ry="9" fill="#f9c94e" stroke="none"/><ellipse cx="166" cy="154" rx="6" ry="9" fill="#f9c94e" stroke="none"/>
      <path d="M142 178q8 6 16 0" fill="none" stroke="#fffcf2"/>
    </g>`;
  const mirror=(inner,mech=false)=>`<g ${mech?'data-mech="mirror" tabindex="0" role="button" aria-label="擦鏡子"':''}>${mech?'<title>擦亮鏡子</title>':''}
      <path d="M290 80h130v230H290Z" fill="#e8f2f6"/>
      <g class="mirror-fog"><path d="M296 86h118v218H296Z" fill="#fffcf2" fill-opacity=".85" stroke="none"/></g>
      ${inner}
    </g>`;
  const dumbbell=`<g data-mech="dumbbell" tabindex="0" role="button" aria-label="拖曳啞鈴"><title>把啞鈴拖給黑貓</title><g transform="translate(300 250)"><path d="M10 20h80" stroke-width="8"/><path d="M0 4h18v32H0ZM82 4h18v32H82Z" fill="#ed764a"/></g></g>`;
  root.KittingSceneDefs[18]={
    id:'purrfect',
    title:'黑貓練出八塊肌照鏡子，會用哪個「貓咪版完美」誇自己？',
    note:'先把啞鈴拖給黑貓，再擦亮鏡子。',
    stages:[
      {mode:'drag',target:'dumbbell',drop:'cat',count:1,instruction:'把啞鈴拖給黑貓，讓牠練一下。',cue:'clang',
        svg:`<svg class="scene mech-purrfect" viewBox="0 0 480 350" xmlns="http://www.w3.org/2000/svg" aria-label="把啞鈴拖給黑貓">
  <g stroke="#252722" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
    ${cat(false)}
    <rect data-drop="cat" x="86" y="96" width="130" height="210" rx="12" fill="none" stroke="#ed764a" stroke-dasharray="9 7"/>
    ${dumbbell}
    <text x="34" y="52" fill="#252722" stroke="none" font-size="20" font-family="sans-serif" font-weight="800">黑貓：今天是練腿日。不，練腹肌日。</text>
  </g>
</svg>`},
      {mode:'tap',target:'mirror',count:2,instruction:'連點鏡子兩下，把霧氣擦掉。',cue:'pop',
        svg:`<svg class="scene mech-purrfect" viewBox="0 0 480 350" xmlns="http://www.w3.org/2000/svg" aria-label="起霧的鏡子">
  <g stroke="#252722" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
    ${cat(true)}
    ${mirror(`<g transform="translate(205 0)">${cat(true)}</g>`,true)}
    <text x="34" y="52" fill="#252722" stroke="none" font-size="20" font-family="sans-serif" font-weight="800">練完了，鏡子卻起霧了。</text>
  </g>
</svg>`}
    ],
    revealMessage:'鏡子一亮，八塊肌閃閃發光——完美，加上呼嚕。',
    revealCue:'victory',
    spillOnReveal:false,
    winSvg:`<svg class="scene scene-win-purrfect" viewBox="0 0 480 350" xmlns="http://www.w3.org/2000/svg" aria-label="對鏡子秀肌肉的黑貓">
  <g stroke="#252722" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
    <g class="win-flex">${cat(true)}</g>
    <path d="M290 80h130v230H290Z" fill="#e8f2f6"/><g transform="translate(205 0)">${cat(true)}</g>
    <text x="230" y="70" fill="#ed764a" stroke="none" font-size="26" font-family="sans-serif" font-weight="900" class="win-purr">purrrr…</text>
    <text x="34" y="52" fill="#252722" stroke="none" font-size="20" font-family="sans-serif" font-weight="800">十分滿分。</text>
  </g>
</svg>`,
    css:`
.mech-purrfect .mirror-fog{transition:opacity .25s}
.mech-purrfect.mech-hit-1 .mirror-fog{opacity:.45}
.scene-win-purrfect .win-flex{animation:mech-purr-flex .5s ease-in-out 6 alternate;transform-box:fill-box;transform-origin:bottom center}
.scene-win-purrfect .win-purr{animation:mech-purr-wobble .3s ease-in-out infinite alternate}
@keyframes mech-purr-flex{from{transform:scale(1)}to{transform:scale(1.06,1.03)}}
@keyframes mech-purr-wobble{from{transform:translateY(0)}to{transform:translateY(-4px)}}
`
  };
})(window);
