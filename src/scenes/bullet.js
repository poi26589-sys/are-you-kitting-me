(function(root){
 root.KittingSceneDefs=root.KittingSceneDefs||[];
 const ink='#252722',paper='#f6f3e9',yellow='#f9c94e',orange='#ed764a',mint='#9fbea0';
 const shell=(label,body)=>`<svg class="scene mech-bullet" viewBox="0 0 480 350" xmlns="http://www.w3.org/2000/svg" aria-label="${label}"><g stroke="${ink}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`;
 const floor=`<ellipse cx="240" cy="307" rx="205" ry="12" fill="${ink}" opacity=".10" stroke="none"/>`;
 const stars=`<path d="m34 63 7-8m-1 16h12m384-8 7-8m-1 16h12M31 269l-7 8" fill="none" stroke-width="2"/>`;
 const face=(x,y)=>`<g stroke="none"><circle cx="${x-10}" cy="${y}" r="3.2" fill="${ink}"/><circle cx="${x+10}" cy="${y}" r="3.2" fill="${ink}"/><path d="M${x-8} ${y+12}q8 8 16 0" fill="none" stroke="${ink}" stroke-width="2.5"/></g>`;
 const leverSvg=()=>shell('上鎖的加班零食機，等待解鎖',`${floor}
  <rect x="55" y="34" width="370" height="252" rx="22" fill="${mint}"/>
  <path d="M58 69h364" stroke="${ink}"/><path d="M78 48h324" stroke="${paper}" stroke-width="7"/>
  <text x="84" y="60" font-size="16" font-weight="900" fill="${ink}" stroke="none" letter-spacing="2">OVERTIME SNACK</text>
  <rect x="82" y="87" width="225" height="116" rx="14" fill="${paper}"/>
  <path d="M99 186h191" stroke="${ink}" opacity=".55"/>
  <g transform="translate(124 118) rotate(-7)"><rect x="0" y="0" width="48" height="51" rx="7" fill="${yellow}"/><path d="M8 12h32M8 25h28M8 38h19"/></g>
  <g transform="translate(199 130) rotate(8)"><path d="M-20-19q20-13 40 0v42q-20 13-40 0Z" fill="${orange}"/><path d="M-11-4h22M-12 10h24"/></g>
  <g transform="translate(268 113) rotate(5)"><path d="M0 5q18-22 36 0l-3 48H3Z" fill="${yellow}"/><circle cx="18" cy="28" r="9" fill="${paper}"/></g>
  <rect x="103" y="216" width="185" height="37" rx="8" fill="${ink}"/>
  <path d="M122 227h147v13H122Z" fill="${paper}"/>
  <text x="135" y="197" font-size="13" font-weight="800" fill="${ink}" stroke="none">SELECT A SNACK</text>
  <g transform="translate(346 91)"><path d="M-17 20v-25q0-23 22-23t22 23v25" fill="none"/><rect x="-31" y="12" width="72" height="58" rx="9" fill="${paper}"/><circle cx="5" cy="40" r="7" fill="${yellow}"/><path d="M5 40v16m0-16 12-8"/></g>
  <g data-mech="lever" tabindex="0" role="button" aria-label="點擊解鎖拉桿"><title>點擊解鎖拉桿</title>
   <rect x="326" y="174" width="92" height="111" rx="16" fill="${orange}"/>
   <text x="338" y="199" font-size="12" font-weight="900" fill="${paper}" stroke="none">PULL</text>
   <g transform="translate(372 237)"><path d="M0-45v60" fill="none" stroke="${paper}" stroke-width="11"/><path d="M0-42v57" fill="none"/><rect x="-25" y="-58" width="50" height="22" rx="10" fill="${yellow}"/><circle cy="-47" r="6" fill="${ink}"/></g>
  </g>
  ${stars}`);
 const dragSvg=()=>shell('解鎖後的加班零食機，巨齒張嘴等候',`${floor}
  <path d="M34 72q3-34 38-34h107q30 0 30 34v214H34Z" fill="${mint}"/>
  <path d="M55 88h134v92H55Z" fill="${paper}"/>
  <path d="M69 111h105M69 129h91M69 147h112" opacity=".55"/>
  <text x="70" y="78" font-size="14" font-weight="900" fill="${ink}" stroke="none">UNLOCKED / SNACK 01</text>
  <path d="M78 205h90v34H78Z" fill="${ink}"/><path d="M90 215h66v13H90Z" fill="${paper}"/>
  <g data-mech="bullet" tabindex="0" role="button" aria-label="拖曳冒汗的金色小物"><title>拖曳冒汗的金色小物</title>
   <rect x="122" y="208" width="166" height="90" rx="24" fill="${yellow}" opacity=".12" stroke="none"/>
   <g transform="translate(205 253) rotate(-9)"><path d="M-55-24h70q34 2 43 24-9 23-43 24h-70q-25-5-25-24t25-24Z" fill="${yellow}"/><path d="M-55-24h25v48h-25Z" fill="${mint}"/><path d="M-25-13q14 9 27 0m-27 26q14-9 27 0" fill="none" opacity=".55"/>${face(37,0)}<path d="M65-41q22 22 7 35-18 0-7-35Z" fill="${paper}"/></g>
  </g>
  <g data-drop="teeth">
   <rect x="251" y="71" width="205" height="171" rx="78" fill="${orange}" opacity=".25" stroke="${orange}" stroke-dasharray="7 6"/>
   <path d="M257 144q8-76 102-76t102 76q-8 78-102 78t-102-78Z" fill="${orange}"/>
   <path d="M265 147q7-61 94-61t94 61q-7 62-94 62t-94-62Z" fill="${ink}"/>
   <path d="M280 92q10 42 24 47 14-5 24-47m18-9q8 42 22 55 14-13 22-55m18 8q9 43 23 46 14-3 23-46" fill="${paper}"/>
   <path d="M280 202q11-42 25-45 14 3 24 45m18 9q8-42 22-55 14 13 22 55m18-9q9-43 23-46 14 3 23 46" fill="${paper}"/>
   <text x="288" y="252" font-size="13" font-weight="900" fill="${ink}" stroke="none">DROP IT HERE</text>
  </g>
  <path d="m439 55 7-8m-1 16h12M226 45l7-8m-1 16h12" fill="none" stroke-width="2"/>`);
 root.KittingSceneDefs[3]={
  id:'bullet',
  title:'加班點心，限時免費取用',
  note:'先解鎖，再把冒汗的金色小物送進巨齒。',
  stages:[
   {mode:'tap',target:'lever',count:1,instruction:'點一下拉桿，解鎖這台上鎖的加班零食機。',cue:'clang',svg:leverSvg()},
   {mode:'drag',target:'bullet',drop:'teeth',count:1,instruction:'把冒汗的金色小物拖進巨大的牙齒裡。',cue:'crack',svg:dragSvg()}
  ],
  revealMessage:'牙齒把它壓成打卡鐘：加班，先吞下去。',
  revealCue:'clang',
  spillOnReveal:false,
  winSvg:`<svg class="scene scene-win-bullet" viewBox="0 0 480 350" xmlns="http://www.w3.org/2000/svg" aria-label="巨齒把冒汗小物壓成荒謬打卡鐘"><g stroke="${ink}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
   <ellipse cx="240" cy="307" rx="205" ry="12" fill="${ink}" opacity=".10" stroke="none"/>
   <path d="M55 270V77q0-29 29-29h312q29 0 29 29v193Z" fill="${mint}"/>
   <path d="M74 80h292v196H74Z" fill="${paper}"/>
   <path d="M95 107h250M95 123h196" opacity=".45"/>
   <text x="95" y="70" font-size="14" font-weight="900" fill="${ink}" stroke="none" letter-spacing="2">OVERTIME TIME-CLOCK SNACK</text>
   <g class="win-jaw-top"><path d="M104 91q136-50 272 0v45q-136 48-272 0Z" fill="${orange}"/><path d="M119 119q121-39 242 0l-6 46q-115-37-230 0Z" fill="${ink}"/>
    <path d="M130 126l18-4 8 35-18 5Zm46-13 19-3 5 35-19 4Zm49-5h20v36h-20Zm49 5 19 3-5 35-19-4Zm46 13 18 4-8 36-18-5Z" fill="${paper}"/>
   </g>
   <g class="win-jaw-bottom"><path d="M104 258q136 50 272 0v-45q-136-48-272 0Z" fill="${orange}"/><path d="M119 230q121 39 242 0l-6-46q-115 37-230 0Z" fill="${ink}"/>
    <path d="m130 223 18 5 8-35-18-5Zm46 13 19 4 5-35-19-4Zm49 5h20v-36h-20Zm49-5 19-4-5-35-19 4Zm46-13 18-5-8-36-18 5Z" fill="${paper}"/>
   </g>
   <g transform="translate(240 190)"><g class="bullet-final"><path d="M-72-24h83q36 1 47 24-11 23-47 24h-83q-27-5-27-24t27-24Z" fill="${yellow}"/><path d="M-72-24h25v48h-25Z" fill="${mint}"/><path d="M-47-12q15 9 29 0m-29 24q15-9 29 0" fill="none" opacity=".55"/>${face(31,0)}<path d="M57-44q24 19 7 33-20 0-7-33Z" fill="${paper}"/><g class="clock-face"><circle cx="29" cy="0" r="16" fill="${paper}"/><path d="M29-10v11l9 6" fill="none"/><text x="-61" y="5" font-size="12" font-weight="900" fill="${ink}" stroke="none">18:01</text></g></g></g>
   <path d="M127 288h226" stroke="${orange}" stroke-width="7"/><text x="154" y="300" font-size="13" font-weight="900" fill="${ink}" stroke="none">打卡成功，先別下班</text>
   <path d="m38 64 7-8m-1 16h12m384-8 7-8m-1 16h12" fill="none" stroke-width="2"/>
  </g></svg>`,
  css:`
.mech-bullet [data-mech],.mech-bullet [data-drop]{cursor:pointer}
.mech-bullet [data-mech]:focus-visible{outline:3px solid #252722;outline-offset:5px}
.scene-win-bullet .win-jaw-top{transform-box:fill-box;transform-origin:center bottom;animation:mech-bullet-jaw-top 2s ease-in-out both}
.scene-win-bullet .win-jaw-bottom{transform-box:fill-box;transform-origin:center top;animation:mech-bullet-jaw-bottom 2s ease-in-out both}
.scene-win-bullet .bullet-final{transform-box:fill-box;transform-origin:center;animation:mech-bullet-crush 2s ease-in-out both}
.scene-win-bullet .bullet-final path:first-child{filter:none}
.scene-win-bullet .clock-face{animation:mech-bullet-clock 2s ease-in-out both;transform-box:fill-box;transform-origin:center}
@keyframes mech-bullet-jaw-top{0%,18%{transform:translateY(-12px)}45%{transform:translateY(20px)}68%,100%{transform:translateY(0)}}
@keyframes mech-bullet-jaw-bottom{0%,18%{transform:translateY(12px)}45%{transform:translateY(-20px)}68%,100%{transform:translateY(0)}}
@keyframes mech-bullet-crush{0%,18%{transform:scale(1,1)}38%{transform:scale(.96,.82)}52%{transform:scale(1.15,.48)}70%,100%{transform:scale(1.36,.27)}}
@keyframes mech-bullet-clock{0%,40%{opacity:0;transform:scale(.3)}60%,100%{opacity:1;transform:scale(1)}}
`
 };
})(window);
