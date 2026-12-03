(function(root){
  root.KittingSceneDefs=root.KittingSceneDefs||[];
  const floor=`<path d="M0 266h480v84H0Z" fill="#e8d9b0" stroke="none"/>
    <path d="M0 266h480M60 266l-30 84M180 266l-14 84M300 266l14 84M420 266l30 84" fill="none" stroke="#c9b688" stroke-width="3"/>`;
  const foot=(x,y)=>`<g transform="translate(${x} ${y})">
      <path d="M0 0q-8 40 6 62 18 22 64 18 34-3 36-22 2-18-30-22-30-4-38-36Z" fill="#eea6a0"/>
      <g fill="#eea6a0"><ellipse cx="96" cy="50" rx="8" ry="7"/><ellipse cx="100" cy="64" rx="7" ry="6"/><ellipse cx="94" cy="76" rx="6" ry="5"/></g>
      <path d="M-4-60V2M38-60V8" fill="none"/>
    </g>`;
  root.KittingSceneDefs[11]={
    id:'slippers',
    title:'用香蕉皮做的鞋子，叫什麼？',
    note:'先把香蕉剝開，再把香蕉皮穿上光腳丫。',
    stages:[
      {
        mode:'tap',
        target:'banana',
        count:3,
        instruction:'連點香蕉三下，把皮一瓣一瓣剝開。',
        cue:'pop',
        svg:`<svg class="scene mech-slippers" viewBox="0 0 480 350" xmlns="http://www.w3.org/2000/svg" aria-label="連點香蕉剝皮">
  <g stroke="#252722" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
    ${floor}
    ${foot(318,196)}
    <g data-mech="banana" tabindex="0" role="button" aria-label="連點剝香蕉">
      <title>連點剝香蕉</title>
      <g transform="translate(118 70)">
        <path d="M40 20q-6-22 8-26l6 14" fill="#9fbea0"/>
        <path d="M48 10q70 30 60 140-10 60-50 70-40-10-50-70-10-110 40-140Z" fill="#f9c94e"/>
        <path class="peel-1" d="M48 10q-60 30-66 120 30 10 46-20Z" fill="#f9c94e"/>
        <path class="peel-2" d="M48 10q66 30 72 120-30 10-46-20Z" fill="#f9c94e"/>
        <path class="peel-3" d="M50 12q-8 70 0 130" fill="none" stroke="#c9a23a"/>
        <ellipse cx="38" cy="80" rx="4" ry="6" fill="#252722" stroke="none"/>
        <ellipse cx="62" cy="80" rx="4" ry="6" fill="#252722" stroke="none"/>
        <path d="M40 100q10 8 20 0" fill="none"/>
      </g>
    </g>
    <text x="34" y="52" fill="#252722" stroke="none" font-size="20" font-family="sans-serif" font-weight="800">今日穿搭：缺一雙鞋。</text>
  </g>
</svg>`
      },
      {
        mode:'drag',
        target:'peel',
        drop:'foot',
        count:1,
        instruction:'把香蕉皮拖到光腳丫上，當成鞋子穿。',
        cue:'whoosh',
        svg:`<svg class="scene mech-slippers" viewBox="0 0 480 350" xmlns="http://www.w3.org/2000/svg" aria-label="把香蕉皮拖到光腳丫">
  <g stroke="#252722" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
    ${floor}
    ${foot(318,196)}
    <rect data-drop="foot" x="296" y="226" width="150" height="80" rx="10" fill="none" stroke="#ed764a" stroke-dasharray="9 7"/>
    <text x="316" y="330" fill="#ed764a" stroke="none" font-size="14" font-family="sans-serif" font-weight="800">PUT IT ON</text>
    <g data-mech="peel" tabindex="0" role="button" aria-label="拖曳香蕉皮">
      <title>拖曳香蕉皮到光腳丫</title>
      <g transform="translate(70 170)">
        <path d="M50 10q-60 10-50 70 20 14 40-12 10 30 34 30 20-24 10-40 26 10 40-10-30-40-74-38Z" fill="#f9c94e"/>
        <path d="M50 12q0 30-10 56M52 12q14 26 22 56" fill="none" stroke="#c9a23a"/>
        <path d="M44 8q2-14 12-14" fill="none" stroke="#9fbea0" stroke-width="6"/>
      </g>
    </g>
    <text x="34" y="52" fill="#252722" stroke="none" font-size="20" font-family="sans-serif" font-weight="800">剝好了。這不就是一雙……</text>
  </g>
</svg>`
      }
    ],
    revealMessage:'香蕉皮鞋，上腳。走一步，滑三步。',
    revealCue:'whoosh',
    spillOnReveal:false,
    winSvg:`<svg class="scene scene-win-slippers" viewBox="0 0 480 350" xmlns="http://www.w3.org/2000/svg" aria-label="穿著香蕉皮拖鞋一路滑過地板">
  <g stroke="#252722" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
    ${floor}
    <g class="win-slide">
      <g transform="translate(70 200)">
        <path d="M0 0q-8 40 6 62 18 22 64 18 34-3 36-22 2-18-30-22-30-4-38-36Z" fill="#eea6a0"/>
        <path d="M-10 70q60 26 126 8l4-16q-60 18-124 0Z" fill="#f9c94e"/>
        <path d="M-4-60V2M38-60V8" fill="none"/>
      </g>
      <path d="M40 304h-30M60 318H6M44 290H20" fill="none" stroke="#ed764a" stroke-width="5"/>
    </g>
    <text class="win-score" x="330" y="120" fill="#ed764a" stroke="none" font-size="64" font-family="sans-serif" font-weight="900">10.0</text>
    <text x="34" y="52" fill="#252722" stroke="none" font-size="20" font-family="sans-serif" font-weight="800">滑行！轉體！完美落地！</text>
  </g>
</svg>`,
    css:`
.mech-slippers .peel-1,.mech-slippers .peel-2{transform-box:fill-box;transition:transform .25s ease-out}
.mech-slippers .peel-1{transform-origin:right top}.mech-slippers .peel-2{transform-origin:left top}
.mech-slippers.mech-hit-1 .peel-1,.mech-slippers.mech-hit-2 .peel-1{transform:rotate(-38deg)}
.mech-slippers.mech-hit-2 .peel-2{transform:rotate(38deg)}
.scene-win-slippers .win-slide{animation:mech-slippers-slide 2s cubic-bezier(.3,.1,.3,1) forwards}
.scene-win-slippers .win-score{animation:mech-slippers-score 2s ease-out both;transform-box:fill-box;transform-origin:center}
@keyframes mech-slippers-slide{0%{transform:none}70%{transform:translateX(250px) rotate(-6deg)}100%{transform:translateX(230px) rotate(0)}}
@keyframes mech-slippers-score{0%,55%{opacity:0;transform:scale(.4)}75%{opacity:1;transform:scale(1.2)}100%{opacity:1;transform:none}}
`
  };
})(window);
