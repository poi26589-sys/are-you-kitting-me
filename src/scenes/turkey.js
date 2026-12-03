(function(root){
 const ink='#252722',paper='#f6f3e9',yellow='#f9c94e',orange='#ed764a',mint='#9fbea0';
 const frame=(label,body)=>`<svg class="scene mech-turkey" viewBox="0 0 480 350" xmlns="http://www.w3.org/2000/svg" aria-label="${label}"><g stroke="${ink}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`;
 const words=(x,y,s,v)=>`<text x="${x}" y="${y}" font-size="${s}" fill="${ink}" stroke="none" font-family="Arial,sans-serif" font-weight="800">${v}</text>`;
 const stageIce=()=>frame('神秘冰箱廣告與結冰方塊',`
  <ellipse cx="240" cy="306" rx="198" ry="12" fill="#ded6be" stroke="none" opacity=".55"/>
  <g transform="translate(63 42)">
   <rect x="0" y="0" width="354" height="237" rx="18" fill="${paper}"/>
   <path d="M18 42h318" stroke="${orange}"/>
   ${words(27,30,18,'冰箱新品：新鮮封存')}
   ${words(28,72,13,'冰箱級低溫．安靜到可疑')}
   <rect x="27" y="91" width="300" height="112" rx="12" fill="${mint}"/>
   <path d="M50 126h254M50 155h208M50 182h168" opacity=".35"/>
   ${words(49,115,14,'24H  FROST  LAB')}
   <path d="M305 78v24m-12-12h24M45 218v13m-7-7h14" stroke="${yellow}"/>
  </g>
  <g data-mech="ice" tabindex="0" role="button" aria-label="敲擊神秘冰塊三下">
   <title>敲擊神秘冰塊三下</title>
   <g transform="translate(240 193)">
    <path d="M-103-68-52-91 61-86 101-25 78 76-45 90-102 43Z" fill="#c2dfe2"/>
    <path d="m-72-57 52-19 65 5 29 41-30 14-68-8-58 22Z" fill="#e9f5f0" stroke="none" opacity=".75"/>
    <path d="M-101 43-45 90 78 76" fill="none" stroke="#8ab7c7"/>
    <path class="ice-crack ice-crack-1" d="M-10-76-25-36 3-8-11 29 8 66" fill="none" stroke="#6d9fad"/>
    <path class="ice-crack ice-crack-2" d="M-25-36-64-21M3-8l43-25M-11 29l-47 21M8 66l39-30" fill="none" stroke="#6d9fad"/>
    <path d="M-42-19q16-11 32 0m30 37q17-11 32 0" fill="none" stroke="#8ab7c7" opacity=".7"/>
    ${words(-48,116,14,'敲我，保鮮保固')}
   </g>
  </g>
  <path d="M32 279h416" fill="none" stroke="${orange}" opacity=".65"/>
  <path d="m424 74 8-8m-2 17h13M35 248l-7 8" fill="none" stroke="${yellow}"/>
 `);
 const stageDrag=()=>frame('結冰火雞與誘惑垃圾桶',`
  <ellipse cx="240" cy="307" rx="204" ry="12" fill="#ded6be" stroke="none" opacity=".55"/>
  <path d="M23 72h434v207H23Z" fill="#d7e8e1"/>
  <path d="M23 72h434v35H23Z" fill="${mint}"/>
  ${words(42,97,15,'解凍前展示櫃　請勿靠近誘惑')}
  <g transform="translate(142 126)">
   <rect x="0" y="0" width="24" height="48" rx="3" fill="${ink}"/>
   <rect x="4" y="6" width="16" height="28" fill="${mint}" stroke="none"/>
   <circle cx="12" cy="41" r="2" fill="${paper}" stroke="none"/>
  </g>
  <g transform="translate(175 145)">
   <path d="M0 0h28v30H0Z" fill="${paper}"/>
   <path d="M2 19h24v11H2Z" fill="${orange}"/>
   <path d="M7-5q-8-8 0-14" fill="none"/>
  </g>
  <g transform="translate(203 160)">
   <path d="M0 0h28v9H0Z" fill="${paper}"/><path d="M19 0h9v9h-9Z" fill="${orange}"/>
   <path d="M5-6q-7-8 0-15m10 15q-7-8 0-15" fill="none" stroke="${mint}"/>
  </g>
  <g data-mech="turkey" tabindex="0" role="button" aria-label="拖曳結冰火雞">
   <title>拖曳結冰火雞</title>
   <g transform="translate(277 197)">
    <path d="M-30 34q-94 15-76-45 10-30 34-8-31-61 13-66 28 3 24 41 7-78 38-63 25 12 6 52 39-45 59-14 11 21-25 52" fill="${mint}"/>
    <ellipse cy="18" rx="61" ry="67" fill="#c2dfe2"/>
    <path d="m-45-17 18 20-14 20 19 23m58-60-17 18 16 15-15 18" fill="none" stroke="#8ab7c7"/>
    <path d="M-53-4q35-42 72-4M-34 57q31 15 58-4" fill="none" stroke="${paper}" opacity=".85"/>
    <circle cx="19" cy="-47" r="27" fill="${paper}"/>
    <path d="m40-51 27 14-30 5Z" fill="${yellow}"/>
    <path d="M28-28q-13 26 2 34 17-10 3-34" fill="${orange}"/>
    <circle cx="22" cy="-51" r="3" fill="${ink}"/>
    <path d="M-2 77 2 100l-21 7m40-29 30 22 20-9" fill="none"/>
    <path d="M-67-74v-23m-12 11h24m-21-9 18 18m-18 0 18-18" stroke="#8ab7c7"/>
    ${words(-65,124,13,'結冰但很有主見')}
   </g>
  </g>
  <g data-drop="bin" tabindex="0" role="button" aria-label="誘惑垃圾桶與腳踏板">
   <title>把火雞拖到誘惑垃圾桶，對準腳踏板</title>
   <path d="M365 173h77l-8 109h-61Z" fill="#aab3a1"/>
   <path d="M354 168h99v15h-99Z" fill="${paper}"/>
   <path d="M380 164v-15h45v15m-38 31v53m18-53v53m18-53v53" fill="none"/>
   <path d="M393 286h42v13h-42Z" fill="${yellow}"/>
   <path d="m398 286 16-20 17 20" fill="none" stroke="${orange}"/>
   ${words(356,325,13,'踩這裡，誘惑出桶')}
  </g>
 `);
 const winSvg=`<svg class="scene scene-win-turkey" viewBox="0 0 480 350" xmlns="http://www.w3.org/2000/svg" aria-label="結冰火雞把誘惑垃圾踢走"><g stroke="${ink}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
  <ellipse cx="240" cy="308" rx="205" ry="12" fill="#ded6be" stroke="none" opacity=".55"/>
  ${words(27,54,22,'誘惑快逃！')}
  <path d="M40 77h396" fill="none" stroke="${orange}" opacity=".65"/>
  <g transform="translate(172 188)"><g class="hero-turkey">
   <path d="M-23 33q-91 20-76-47 8-30 32-9-28-64 16-66 27 3 22 41 9-78 40-63 25 12 4 53 42-45 60-11 8 23-26 53" fill="${mint}"/>
   <ellipse cy="18" rx="60" ry="68" fill="#c2dfe2"/>
   <path d="m-43-15 18 20-14 20 19 23m57-59-17 19 16 15-15 18" fill="none" stroke="#8ab7c7"/>
   <path d="M-54-3q35-44 72-5M-34 58q30 16 57-5" fill="none" stroke="${paper}"/>
   <circle cx="18" cy="-47" r="27" fill="${paper}"/>
   <path d="m39-51 28 14-30 5Z" fill="${yellow}"/>
   <path d="M27-28q-12 27 3 34 16-10 3-34" fill="${orange}"/>
   <circle cx="21" cy="-51" r="3" fill="${ink}"/>
   <path d="M-2 77 2 101l-22 9m40-32 39-4 17 13" fill="none"/>
   <path d="M-66-74v-23m-12 11h24m-21-9 18 18m-18 0 18-18" stroke="#8ab7c7"/>
  </g></g>
  <g transform="translate(393 244)"><g class="bin-run">
   <path d="M-32-55h70l-7 94h-56Z" fill="#aab3a1"/>
   <path d="M-43-60h91v14h-91Z" fill="${paper}"/>
   <path d="M-20-64v-14h38v14m-31 28v48m16-48v48m16-48v48" fill="none"/>
   ${words(-30,61,12,'我不收！')}
  </g></g>
  <g transform="translate(301 144)"><g class="temptation-flee temptation-phone">
   <rect x="-14" y="-28" width="28" height="55" rx="4" fill="${ink}"/><rect x="-9" y="-20" width="18" height="31" fill="${mint}" stroke="none"/><circle cy="19" r="2" fill="${paper}" stroke="none"/>
  </g></g>
  <g transform="translate(353 109)"><g class="temptation-flee temptation-tea">
   <path d="M-15-17h30v38h-30Z" fill="${paper}"/><path d="M-13 5h26v16h-26Z" fill="${orange}"/><path d="M15-9q19 1 5 15h-5" fill="none"/><path d="M-7-22q-8-9 0-17m10 17q-8-9 0-17" fill="none" stroke="${mint}"/>
  </g></g>
  <g transform="translate(374 188)"><g class="temptation-flee temptation-cigarette">
   <path d="M-24-4h43v10h-43Z" fill="${paper}"/><path d="M8-4h11v10H8Z" fill="${orange}"/><path d="M-15-11q-8-9 0-17m10 17q-8-9 0-17" fill="none" stroke="${mint}"/>
  </g></g>
  <path d="M254 245q38 28 74 5M278 268l12 7m-3-17 13 1" fill="none" stroke="${orange}" stroke-dasharray="7 8"/>
  ${words(188,301,15,'冰鳥一腳，誘惑全數退場')}
 </g></svg>`;
 root.KittingSceneDefs=root.KittingSceneDefs||[];
 root.KittingSceneDefs[4]={
  id:'turkey',
  title:'冰箱新品：把麻煩冷藏起來？',
  note:'先敲冰，再把冰鳥拖去踩桶子的踏板。',
  stages:[
   {mode:'tap',target:'ice',count:3,instruction:'連點神秘冰塊三下，敲出裂縫。',cue:'crack',svg:stageIce()},
   {mode:'drag',target:'turkey',drop:'bin',count:1,instruction:'把結冰火雞拖進誘惑桶，對準腳踏板。',cue:'clang',svg:stageDrag()}
  ],
  revealMessage:'冰塊裂開了！火雞把手機、奶茶、香菸一起踢出人生。',
  revealCue:'clang',
  spillOnReveal:false,
  winSvg,
  css:`
.mech-turkey .ice-crack{opacity:0;transition:opacity .16s ease}
.mech-turkey.mech-hit-1 .ice-crack-1{opacity:1}
.mech-turkey.mech-hit-2 .ice-crack-1,.mech-turkey.mech-hit-2 .ice-crack-2{opacity:1}
.mech-turkey [data-mech],.mech-turkey [data-drop]{cursor:pointer}
.mech-turkey [data-mech]:focus,.mech-turkey [data-drop]:focus{outline:none;filter:drop-shadow(0 0 6px #f9c94e)}
.scene-win-turkey .hero-turkey{animation:mech-turkey-hero 2s ease-out both;transform-box:fill-box;transform-origin:center bottom}
.scene-win-turkey .temptation-flee{animation:mech-turkey-flee 2s cubic-bezier(.2,.8,.3,1) both;transform-box:fill-box;transform-origin:center}
.scene-win-turkey .temptation-phone{animation-delay:.08s}
.scene-win-turkey .temptation-tea{animation-delay:.18s}
.scene-win-turkey .temptation-cigarette{animation-delay:.28s}
.scene-win-turkey .bin-run{animation:mech-turkey-bin 2s ease-in-out both;transform-box:fill-box;transform-origin:center bottom}
@keyframes mech-turkey-hero{0%{transform:translateY(18px) rotate(-5deg)}45%{transform:translateY(-10px) rotate(4deg)}100%{transform:translateY(0) rotate(0)}}
@keyframes mech-turkey-flee{0%{transform:translate(0,0) rotate(0);opacity:1}58%{transform:translate(27px,-16px) rotate(18deg);opacity:1}100%{transform:translate(124px,22px) rotate(42deg);opacity:.05}}
@keyframes mech-turkey-bin{0%{transform:translateX(0) rotate(0)}45%{transform:translateX(12px) rotate(5deg)}100%{transform:translateX(55px) rotate(12deg)}}
`
 };
})(window);
