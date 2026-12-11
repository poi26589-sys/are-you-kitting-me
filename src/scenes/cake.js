(function(root){
  root.KittingSceneDefs=root.KittingSceneDefs||[];
  root.KittingSceneDefs[0]={
    id:'cake',
    title:'這顆石頭，居然在解微積分？',
    note:'先讓石頭鬆口，再把甜點拖給算式。',
    stages:[
      {
        mode:'tap',cueLabel:'TAP · 點擊敲碎',
        target:'rock',
        count:3,
        instruction:'連點石頭三下，讓它裂開。',
        cue:'clang',
        svg:`<svg class="scene mech-cake" viewBox="0 0 480 350" xmlns="http://www.w3.org/2000/svg" aria-label="連點石頭破解無解微積分">
  <g stroke="#252722" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
    <g class="math-sheet" transform="rotate(-6 143 170)">
      <path d="M35 54 235 42 252 279 48 293Z" fill="#f6f3e9"/>
      <path d="M52 79 215 70M56 244 229 232" stroke="#9fbea0" stroke-width="5"/>
      <text x="57" y="113" fill="#252722" font-size="22" font-family="sans-serif">∫₀∞ x² dx = ?</text>
      <text x="57" y="153" fill="#252722" font-size="19" font-family="sans-serif">d/dx e^(x²) = ???</text>
      <text x="57" y="194" fill="#252722" font-size="19" font-family="sans-serif">Σ 1/n = ∞ ?</text>
      <path d="M62 211q33-12 63 0t65 0" fill="none" stroke="#ed764a"/>
      <text x="62" y="228" fill="#ed764a" font-size="15" font-family="sans-serif" font-weight="800">NOPE / NOPE / NOPE</text>
    </g>
    <g data-mech="rock" tabindex="0" role="button" aria-label="連點裂開石頭">
      <title>連點裂開石頭</title>
      <path d="M274 254q-12-43 15-78 25-32 71-35 47-4 76 29 27 30 20 76-8 41-47 55-56 19-101-1-27-12-34-46Z" fill="#252722"/>
      <path d="M297 193q22-27 58-30 36-2 61 18-31 12-58 9-31-4-61 3Z" fill="#9fbea0" stroke="none"/>
      <path d="M292 239q22-19 44-5t40 1q21-18 50-2" fill="none" stroke="#f9c94e" stroke-width="7"/>
      <path class="mech-crack-1" d="M351 165 344 193l16 20-13 28 17 24" fill="none" stroke="#ed764a"/>
      <path class="mech-crack-2" d="M375 176 389 198l-15 18 19 22m-47-14-23 19" fill="none" stroke="#f9c94e"/>
      <path d="M291 276q35 18 76 4" fill="none" stroke="#f6f3e9" stroke-width="4"/>
    </g>
  </g>
</svg>`
      },
      {
        mode:'drag',
        target:'cake',
        drop:'calculus',
        count:1,
        instruction:'把草莓蛋糕拖到難纏的算式上。',
        cue:'pop',
        svg:`<svg class="scene mech-cake" viewBox="0 0 480 350" xmlns="http://www.w3.org/2000/svg" aria-label="把草莓蛋糕拖到無解算式">
  <g stroke="#252722" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
    <g class="math-sheet" transform="rotate(-4 143 170)">
      <rect data-drop="calculus" x="34" y="51" width="220" height="238" rx="8" fill="#f6f3e9" stroke="#ed764a" stroke-dasharray="9 7"/>
      <path d="M48 70h192" stroke="#9fbea0" stroke-width="7"/>
      <text x="58" y="113" fill="#252722" font-size="21" font-family="sans-serif">∫₀∞ x² dx = ?</text>
      <text x="58" y="153" fill="#252722" font-size="18" font-family="sans-serif">d/dx e^(x²) = ???</text>
      <text x="58" y="193" fill="#252722" font-size="18" font-family="sans-serif">Σ 1/n = ∞ ?</text>
      <path d="M58 215q31-13 62 0t65 0" fill="none" stroke="#ed764a"/>
      <text x="80" y="256" fill="#252722" font-size="15" font-family="sans-serif" font-weight="800">DROP HERE</text>
    </g>
    <g data-mech="cake" tabindex="0" role="button" aria-label="拖曳草莓蛋糕">
      <title>拖曳草莓蛋糕到算式</title>
      <g transform="translate(292 126) rotate(5 76 78)">
        <ellipse cx="77" cy="173" rx="91" ry="12" fill="#f9c94e" stroke="none"/>
        <path d="M8 62 128 38l28 88-124 31Z" fill="#f9c94e"/>
        <path d="m8 91 124 14 24 21-124 31Z" fill="#ed764a"/>
        <path d="M8 62 128 38l28 49L8 72Z" fill="#f6f3e9"/>
        <path d="M8 63v19q13 20 22 1 13 21 25 3 14 22 26 4 14 22 27 3 14 18 26 1 15 19 28-2" fill="#f6f3e9"/>
        <path d="M72 39q-14-19 2-29-2-17 15-20 2 14 17 21 19 13-2 32Z" fill="#ed764a"/>
        <path d="m75 13 12-8 7 7 10-5 1 11" fill="#9fbea0"/>
        <path d="m81 27 2 4m14-3 2 4m-12 7 2 4" stroke="#252722" stroke-width="2.4"/>
        <ellipse cx="73" cy="105" rx="4" ry="6" fill="#252722" stroke="none"/>
        <ellipse cx="103" cy="100" rx="4" ry="6" fill="#252722" stroke="none"/>
        <path d="M76 119q13 12 27-2" fill="none"/>
      </g>
    </g>
  </g>
</svg>`
      }
    ],
    revealMessage:'蛋糕把待業的微積分教授和課本一起吃掉了！',
    revealCue:'pop',
    spillOnReveal:false,
    winSvg:`<svg class="scene scene-win-cake" viewBox="0 0 480 350" xmlns="http://www.w3.org/2000/svg" aria-label="蛋糕吃掉待業的微積分教授與課本">
  <g stroke="#252722" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
    <ellipse cx="240" cy="307" rx="202" ry="12" fill="#9fbea0" opacity=".45" stroke="none"/>
    <path d="M39 71h42M60 50v42M414 75h31M430 59v31" stroke="#f9c94e" stroke-width="5"/>
    <g transform="translate(96 139)">
      <g class="win-professor">
        <path d="M-38 62q6-36 44-36t43 36l15 102h-116Z" fill="#9fbea0"/>
        <path d="M-32 72-68 112m103-40 39 30" fill="none"/>
        <path d="M-25 160-36 203m59-43 12 43m-64 0h25m26 0h26" fill="none"/>
        <circle cx="2" cy="-3" r="31" fill="#ed764a"/>
        <path d="M-29-9q-7-42 34-40 28 2 30 30l-19-13-18 19Z" fill="#252722"/>
        <circle cx="-8" cy="-4" r="3.5" fill="#252722" stroke="none"/>
        <circle cx="13" cy="-4" r="3.5" fill="#252722" stroke="none"/>
        <path d="M-8 14q11 8 21-1" fill="none"/>
        <path d="M-50 79h48v36h-48Z" fill="#f9c94e"/>
        <text x="-44" y="103" fill="#252722" stroke="none" font-size="15" font-family="sans-serif" font-weight="800">待業中</text>
      </g>
    </g>
    <g transform="translate(154 215)">
      <g class="win-book">
        <path d="M0 0h72v74H0Z" fill="#f6f3e9"/>
        <path d="M72 0h48v74H72Z" fill="#9fbea0"/>
        <path d="M72 0v74" fill="none"/>
        <text x="9" y="29" fill="#252722" stroke="none" font-size="15" font-family="sans-serif" font-weight="800">CALC</text>
        <text x="8" y="49" fill="#ed764a" stroke="none" font-size="14" font-family="sans-serif">∞ = ?</text>
      </g>
    </g>
    <path d="M215 169q36-20 68 0" fill="none" stroke="#ed764a" stroke-dasharray="7 8"/>
    <g transform="translate(278 154)">
      <g class="win-cake">
        <path d="M-17 25 99 4l25 110-126 30Z" fill="#f9c94e"/>
        <path d="m-17 55 126 17 15 27-126 31Z" fill="#ed764a"/>
        <path d="M-17 25 99 4l25 49-126-12Z" fill="#f6f3e9"/>
        <path d="M-17 26v19q12 20 23 1 13 22 24 3 14 21 27 2 14 21 27 2 14 19 26 0 15 18 27-3" fill="#f6f3e9"/>
        <path d="M51 5q-15-22 1-31-2-16 16-21 3 14 17 21 18 15-1 34Z" fill="#ed764a"/>
        <path d="m54-21 12-8 8 7 9-6 2 11" fill="#9fbea0"/>
        <g class="win-mouth">
          <ellipse cx="51" cy="78" rx="39" ry="29" fill="#252722"/>
          <path d="M22 68q28 12 58 0v14q-28 13-58 0Z" fill="#f6f3e9" stroke="none"/>
          <path d="M25 95q28-15 54 0" fill="none" stroke="#ed764a"/>
        </g>
        <ellipse cx="19" cy="61" rx="4" ry="6" fill="#252722" stroke="none"/>
        <ellipse cx="82" cy="50" rx="4" ry="6" fill="#252722" stroke="none"/>
      </g>
    </g>
    <g class="win-crumb" transform="translate(375 119)">
      <circle cx="0" cy="0" r="7" fill="#f9c94e"/>
      <circle cx="23" cy="-17" r="5" fill="#ed764a"/>
      <circle cx="39" cy="8" r="6" fill="#f9c94e"/>
    </g>
    <text x="243" y="52" fill="#252722" stroke="none" font-size="20" font-family="sans-serif" font-weight="800">教授，請進嘴。</text>
  </g>
</svg>`,
    css:`
.mech-cake .mech-crack-1,.mech-cake .mech-crack-2{opacity:0;transition:opacity .18s ease-out}
.mech-cake.mech-hit-1 .mech-crack-1,.mech-cake.mech-hit-2 .mech-crack-1,.mech-cake.mech-hit-2 .mech-crack-2{opacity:1}
.mech-cake .mech-crack-2{stroke-dasharray:7 4}
.scene-win-cake .win-cake{animation:mech-cake-chomp 2s ease-in-out both;transform-box:fill-box;transform-origin:center}
.scene-win-cake .win-mouth{animation:mech-cake-mouth 2s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
.scene-win-cake .win-professor{animation:mech-cake-professor 2s ease-in forwards;transform-box:fill-box;transform-origin:center}
.scene-win-cake .win-book{animation:mech-cake-book 2s .08s ease-in forwards;transform-box:fill-box;transform-origin:center}
.scene-win-cake .win-crumb{animation:mech-cake-crumb 2s .65s ease-out both;transform-box:fill-box;transform-origin:center}
@keyframes mech-cake-chomp{0%,100%{transform:translateY(0) scale(1)}38%{transform:translateY(-5px) scale(1.04,.96)}68%{transform:translateY(2px) scale(.98,1.03)}}
@keyframes mech-cake-mouth{0%,100%{transform:scaleY(1)}42%{transform:scaleY(.78)}67%{transform:scaleY(1.18)}}
@keyframes mech-cake-professor{0%{transform:translate(0,0) rotate(0)}63%{transform:translate(103px,-8px) rotate(-8deg)}100%{transform:translate(150px,-11px) rotate(-13deg) scale(.55)}}
@keyframes mech-cake-book{0%{transform:translate(0,0) rotate(0)}62%{transform:translate(85px,-34px) rotate(25deg)}100%{transform:translate(136px,-51px) rotate(42deg) scale(.45)}}
@keyframes mech-cake-crumb{0%{opacity:0;transform:translate(0,20px) scale(.4)}35%{opacity:1}100%{opacity:0;transform:translate(17px,-30px) scale(1)}}
`
  };
})(window);
