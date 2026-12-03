(function(root){
  root.KittingSceneDefs=root.KittingSceneDefs||[];

  const ink='#252722';
  const paper='#f6f3e9';
  const yellow='#f9c94e';
  const orange='#ed764a';
  const mint='#9fbea0';

  const frame=(label,body)=>`<svg class="scene mech-bush" viewBox="0 0 480 350" xmlns="http://www.w3.org/2000/svg" aria-label="${label}"><g stroke="${ink}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`;
  const floor=()=>`<rect x="18" y="18" width="444" height="284" rx="28" fill="${paper}"/><ellipse cx="240" cy="302" rx="198" ry="12" fill="${mint}" opacity=".34" stroke="none"/>`;
  const board=()=>`<g class="corporate-board"><rect x="126" y="48" width="228" height="196" rx="12" fill="${paper}" stroke="${ink}"/><path d="M150 84h180M150 103h112" fill="none" stroke="${mint}" stroke-width="2.4"/>${txt(150,75,'本季目標',17,'font-weight="900"')}${txt(278,101,'Q4',15,'font-weight="900"')}${txt(150,133,'尚未觸碰的重點',13)}<g class="target-point"><circle cx="240" cy="177" r="42" fill="${yellow}"/><circle cx="240" cy="177" r="28" fill="${orange}"/><circle cx="240" cy="177" r="13" fill="${paper}"/><circle cx="240" cy="177" r="5" fill="${ink}"/><path d="M240 135v-11m0 95v-11m-42-31h-11m95 0h-11" fill="none" stroke-width="2.4"/></g>${txt(240,232,'中心點：仍然完好',12,'text-anchor="middle"')}</g>`;
  const txt=(x,y,value,size=14,extra='')=>`<text x="${x}" y="${y}" font-size="${size}" ${extra}>${value}</text>`;

  function stageOne(){
    return frame('第一幕：把木棒拖到灌木周圍的橘色圓環',`${floor()}${board()}
<g class="leafy-screen" aria-hidden="true">
<path d="M184 235q-20-42 7-67-4-43 32-42 9-39 44-22 36-25 57 12 39-4 44 34 33 16 11 53 14 38-34 55Z" fill="${mint}"/>
<circle cx="240" cy="173" r="35" fill="${mint}" stroke="${ink}" opacity=".9"/>
<circle cx="211" cy="145" r="27" fill="${mint}" stroke="${ink}"/>
<circle cx="273" cy="144" r="29" fill="${mint}" stroke="${ink}"/>
<circle cx="292" cy="193" r="29" fill="${mint}" stroke="${ink}"/>
<circle cx="205" cy="197" r="28" fill="${mint}" stroke="${ink}"/>
</g>
<circle data-drop="orbit" cx="240" cy="272" r="37" fill="${yellow}" fill-opacity=".28" stroke="${orange}" stroke-dasharray="8 7"/>
<path d="M206 273q34 25 68 0M240 235v-13m0 13-8-9m8 9 8-9" fill="none" stroke="${orange}" stroke-width="2.4"/>
${txt(240,283,'繞一圈放這裡',12,'text-anchor="middle" font-weight="800"')}
<g data-mech="stick" tabindex="0" role="button" aria-label="拖動木棒繞過灌木並放到橘色圓環">
<rect x="55" y="145" width="105" height="112" rx="22" fill="${yellow}" opacity=".2" stroke="${orange}" stroke-dasharray="5 5"/>
<g transform="translate(106 204) rotate(-30)">
<path d="M0 46 0-42" fill="none" stroke="${orange}" stroke-width="13"/>
<path d="M0 43 0-45" fill="none" stroke="${ink}" stroke-width="3.4"/>
<circle cy="-47" r="13" fill="${yellow}"/>
<path d="M-11-52q11-12 22 0" fill="none"/>
</g>
${txt(106,239,'木棒',14,'text-anchor="middle" font-weight="900"')}
</g>`);
  }


  function stageTwo(){
    return frame('第二幕：點灌木讓綠色屏幕轉開',`${floor()}${board()}
<g data-decoy="person" role="img" aria-label="旁邊只會簡報的人">
<circle cx="390" cy="167" r="22" fill="${orange}"/>
<path d="M366 198q25-18 49 0l14 67h-78Z" fill="${mint}"/>
<path d="M370 214 345 235m59-19 27 20M380 181q10 8 20 0M365 271h54" fill="none"/>
${txt(390,289,'第 47 張投影片',11,'text-anchor="middle"')}
</g>
<g data-mech="bush" tabindex="0" role="button" aria-label="點灌木讓它旋轉移開並露出中心點">
<rect x="159" y="70" width="162" height="178" rx="30" fill="${mint}" opacity=".14" stroke="${orange}" stroke-dasharray="6 6"/>
<g class="bush-canopy" transform="translate(240 164)">
<path d="M-83 57q-34-28-8-57-10-44 27-47-3-43 37-43 35-29 52 7 45-16 52 22 47 8 32 45 25 37-16 68Z" fill="${mint}"/>
<circle cx="-40" cy="-20" r="34" fill="${mint}"/>
<circle cx="8" cy="-35" r="39" fill="${mint}"/>
<circle cx="45" cy="-5" r="37" fill="${mint}"/>
<circle cx="-32" cy="24" r="37" fill="${mint}"/>
<circle cx="18" cy="29" r="43" fill="${mint}"/>
<path d="M-39 54q39 19 79 0" fill="none"/>
<circle cx="-13" cy="-3" r="4" fill="${ink}" stroke="none"/>
<circle cx="18" cy="-3" r="4" fill="${ink}" stroke="none"/>
<path d="M-9 17q12 10 23 0" fill="none"/>
</g>
${txt(240,265,'點我轉開',14,'text-anchor="middle" font-weight="900"')}
</g>`);
  }

  const winSvg=`<svg class="scene scene-win-bush" viewBox="0 0 480 350" xmlns="http://www.w3.org/2000/svg" aria-label="灌木經理站出來直接宣布重點"><g stroke="${ink}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
<rect x="18" y="18" width="444" height="284" rx="28" fill="${paper}"/>
<ellipse cx="240" cy="302" rx="198" ry="12" fill="${mint}" opacity=".34" stroke="none"/>
<path d="M51 79h127M51 95h96" fill="none" stroke="${mint}" stroke-width="2.4"/>
${txt(51,67,'會議終於有重點',17,'font-weight="900"')}
<g class="target-ring" transform="translate(126 190)">
<circle r="46" fill="${yellow}"/><circle r="31" fill="${orange}"/><circle r="15" fill="${paper}"/><circle r="6" fill="${ink}"/>
<path d="M0-47V-59M0 47v12M-47 0h-12M47 0h12" fill="none" stroke-width="2.4"/>
${txt(0,78,'中心點仍然 untouched',12,'text-anchor="middle" font-weight="800"')}
</g>

<g class="manager-bush" transform="translate(295 154)">
<path d="M-67 52q-28-28-5-54-7-39 24-43-1-38 33-39 31-27 46 6 39-13 45 21 39 7 25 39 22 34-15 62Z" fill="${mint}"/>
<circle cx="-31" cy="-20" r="29" fill="${mint}"/><circle cx="8" cy="-31" r="34" fill="${mint}"/><circle cx="35" cy="-3" r="31" fill="${mint}"/><circle cx="-18" cy="22" r="34" fill="${mint}"/><circle cx="24" cy="24" r="35" fill="${mint}"/>
<path d="M-32 48q33 16 67 0" fill="none"/>
<path d="M-47 72 0 47l49 25-9 49h-78Z" fill="${orange}"/>
<path d="M0 49v76M-17 67 0 80l17-13" fill="none" stroke="${paper}"/>
<path d="M-33 66-72 91m102-26 39 25" fill="none"/>
<circle cx="-14" cy="-2" r="4" fill="${ink}" stroke="none"/><circle cx="16" cy="-2" r="4" fill="${ink}" stroke="none"/>
<path class="manager-mouth" d="M-11 17q13 12 26 0" fill="${paper}"/>
${txt(0,151,'經理',14,'text-anchor="middle" font-weight="900"')}
</g>
<g class="talk-bubble">
<path d="M316 49q0-21 22-21h93q22 0 22 21v39q0 21-22 21h-54l-17 21 1-21h-23q-22 0-22-21Z" fill="${yellow}"/>
${txt(368,75,'我直接講！',17,'text-anchor="middle" font-weight="900"')}
</g>
<g data-decoy="person" role="img" aria-label="終於不用報告的同事"><circle cx="405" cy="205" r="21" fill="${orange}"/><path d="M382 234q23-17 46 0l12 52h-70Z" fill="${mint}"/><path d="M387 252 365 270m51-18 22 18" fill="none"/>${txt(405,292,'散會？',12,'text-anchor="middle"')}</g>
<path d="m40 69 8 8m-1-16h12m382 207 8-8m-1 16h12" fill="none" stroke-width="2.4"/>
</g></svg>`;

  const css=`
.mech-bush{font-family:Arial,"Noto Sans TC",sans-serif;overflow:visible}
.mech-bush text,.scene-win-bush text{fill:${ink};font-family:Arial,"Noto Sans TC",sans-serif}
.mech-bush [data-mech],.mech-bush [data-drop]{cursor:pointer}
.mech-bush [data-mech]:focus{outline:none}
.mech-bush [data-mech]:focus-visible{filter:drop-shadow(0 0 3px ${orange})}
.mech-bush.mech-hit-2 .bush-canopy{animation:mech-bush-spin-away 2s ease-in-out forwards;transform-box:fill-box;transform-origin:center}
.scene-win-bush .manager-bush{animation:mech-bush-manager-sway 2s ease-in-out infinite;transform-box:fill-box;transform-origin:center bottom}
.scene-win-bush .manager-mouth{animation:mech-bush-talk .45s steps(2,end) infinite;transform-box:fill-box;transform-origin:center}
.scene-win-bush .talk-bubble{animation:mech-bush-bubble 2s ease-in-out infinite;transform-box:fill-box;transform-origin:center bottom}
.scene-win-bush .target-ring{animation:mech-bush-pulse 2s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes mech-bush-spin-away{0%{transform:rotate(0deg) scale(1);opacity:1}55%{transform:rotate(145deg) scale(.92);opacity:.9}100%{transform:rotate(270deg) scale(.18);opacity:0}}
@keyframes mech-bush-manager-sway{0%,100%{transform:rotate(-2deg) translateY(0)}50%{transform:rotate(2deg) translateY(-4px)}}
@keyframes mech-bush-talk{0%,100%{transform:scaleY(.7)}50%{transform:scaleY(1.25)}}
@keyframes mech-bush-bubble{0%,100%{transform:translateY(0);opacity:.84}50%{transform:translateY(-7px);opacity:1}}
@keyframes mech-bush-pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}
`;

  root.KittingSceneDefs[6]={
    id:'bush',
    title:'董事會最怕的綠色遮羞布',
    note:'先把棒子繞到圓環，再點灌木讓它自己轉身。',
    stages:[
      {mode:'drag',target:'stick',drop:'orbit',count:1,instruction:'把木棒繞著灌木拖一圈，放到橘色圓環上。',cue:'clang',svg:stageOne()},
      {mode:'tap',target:'bush',count:1,instruction:'點灌木本身，讓綠幕旋轉移開，看看中心點。',cue:'pop',svg:stageTwo()}
    ],
    revealMessage:'灌木當上經理：算了，我直接講重點。',
    revealCue:'pop',
    spillOnReveal:false,
    winSvg,
    css
  };
})(window);
