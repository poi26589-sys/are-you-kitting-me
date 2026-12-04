(function(root){
  root.KittingSceneDefs=root.KittingSceneDefs||[];
  const clock=(face,mech=false)=>`<g ${mech?'data-mech="clock" tabindex="0" role="button" aria-label="敲時鐘"':''}>${mech?'<title>敲響午夜鐘聲</title>':''}
      <circle cx="160" cy="180" r="100" fill="#fffcf2"/>
      <g stroke-width="3"><path d="M160 90v14M160 256v14M70 180h14M236 180h14" fill="none"/></g>
      <path class="clock-hands" d="M160 180V112M160 180l34 22" fill="none" stroke-width="5"/>
      <path class="clock-second" d="M160 180l-50 50" fill="none" stroke="#ed764a" stroke-width="2.6"/>
      ${face}
    </g>`;
  const hungry=`<ellipse cx="138" cy="160" rx="5" ry="8" fill="#252722" stroke="none"/><ellipse cx="182" cy="160" rx="5" ry="8" fill="#252722" stroke="none"/><path d="M146 214q14 -10 28 0" fill="none"/>`;
  const plate=`<g data-mech="plate" tabindex="0" role="button" aria-label="拖曳盤子"><title>把盤子遞給時鐘</title><g transform="translate(330 230)"><ellipse cx="60" cy="30" rx="60" ry="22" fill="#fffcf2"/><ellipse cx="60" cy="26" rx="38" ry="12" fill="#f9c94e"/></g></g>`;
  root.KittingSceneDefs[19]={
    id:'seconds',
    title:'為什麼時鐘在半夜看起來特別餓？',
    note:'因為它一直在「續第二份」……先敲響午夜，再把盤子遞給它。',
    stages:[
      {mode:'tap',target:'clock',count:3,instruction:'連敲時鐘三下，敲響午夜十二點。',cue:'clang',
        svg:`<svg class="scene mech-seconds" viewBox="0 0 480 350" xmlns="http://www.w3.org/2000/svg" aria-label="半夜的時鐘">
  <g stroke="#252722" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
    ${clock(hungry,true)}
    <path d="M380 70q-30 20-10 50 30 0 40-20-20 0-30-30Z" fill="#f9c94e"/>
    <text x="300" y="300" fill="#252722" stroke="none" font-size="22" font-family="sans-serif" font-weight="900">咕嚕～</text>
    <text x="34" y="52" fill="#252722" stroke="none" font-size="20" font-family="sans-serif" font-weight="800">23:59……</text>
  </g>
</svg>`},
      {mode:'drag',target:'plate',drop:'clock',count:1,instruction:'把那盤點心拖給時鐘。',cue:'pop',
        svg:`<svg class="scene mech-seconds" viewBox="0 0 480 350" xmlns="http://www.w3.org/2000/svg" aria-label="把盤子拖給時鐘">
  <g stroke="#252722" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
    ${clock(`<ellipse cx="138" cy="160" rx="5" ry="8" fill="#252722" stroke="none"/><ellipse cx="182" cy="160" rx="5" ry="8" fill="#252722" stroke="none"/><ellipse cx="160" cy="218" rx="16" ry="12" fill="#252722"/>`)}
    <rect data-drop="clock" x="60" y="80" width="200" height="200" rx="16" fill="none" stroke="#ed764a" stroke-dasharray="9 7"/>
    ${plate}
    <text x="34" y="52" fill="#252722" stroke="none" font-size="20" font-family="sans-serif" font-weight="800">00:00，它張開嘴了。</text>
  </g>
</svg>`}
    ],
    revealMessage:'第一盤秒殺，它還在等下一盤。',
    revealCue:'victory',
    spillOnReveal:false,
    winSvg:`<svg class="scene scene-win-seconds" viewBox="0 0 480 350" xmlns="http://www.w3.org/2000/svg" aria-label="吃飽的時鐘">
  <g stroke="#252722" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
    ${clock(`<path d="M130 160q8-8 16 0M174 160q8-8 16 0" fill="none"/><path d="M144 206q16 16 32 0" fill="none"/>`)}
    <g transform="translate(300 250)"><ellipse cx="60" cy="30" rx="60" ry="22" fill="#fffcf2"/></g>
    <text x="300" y="220" fill="#ed764a" stroke="none" font-size="22" font-family="sans-serif" font-weight="900">再來一盤！</text>
    <text x="34" y="52" fill="#252722" stroke="none" font-size="20" font-family="sans-serif" font-weight="800">每一秒，都是續盤的理由。</text>
  </g>
</svg>`,
    css:`
.mech-seconds .clock-second,.scene-win-seconds .clock-second{transform-box:view-box;transform-origin:160px 180px}
.mech-seconds.mech-hit-1 .clock-second{transform:rotate(120deg)}
.mech-seconds.mech-hit-2 .clock-second{transform:rotate(240deg)}
.mech-seconds .clock-second{transition:transform .3s ease-out}
.scene-win-seconds .clock-second{animation:mech-seconds-spin 1s linear infinite}
@keyframes mech-seconds-spin{to{transform:rotate(360deg)}}
`
  };
})(window);
