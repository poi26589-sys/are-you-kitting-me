(function(root){
 root.KittingSceneDefs=root.KittingSceneDefs||[];
 const ink='#252722',paper='#f6f3e9',yellow='#f9c94e',orange='#ed764a',mint='#9fbea0';
 const shell=(label,content)=>`<svg class="scene mech-leg" viewBox="0 0 480 350" xmlns="http://www.w3.org/2000/svg" aria-label="${label}"><g stroke="${ink}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">${content}</g></svg>`;
 const floor=`<path d="M18 291h444" fill="none"/><ellipse cx="240" cy="294" rx="194" ry="10" fill="${paper}" opacity=".8" stroke="none"/>`;
 const actor=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-20 76-29 123m28-43 25 44m-59 0h18m24 0h18" fill="none"/><path d="M-25 10Q0 0 24 11l8 67h-63Z" fill="${mint}"/><path d="M-22 17-48 50M22 18l35 20" fill="none"/><circle cy="-13" r="26" fill="#efc3a6"/><path d="M-26-15q-3-36 31-29l22 17-24-4-15 19Z" fill="${ink}"/><ellipse cx="-9" cy="-13" rx="2.6" ry="4" fill="${ink}"/><ellipse cx="10" cy="-13" rx="2.6" ry="4" fill="${ink}"/><path d="M-7 3q7-5 14 0" fill="none"/><path d="M30-8q10-11 17 0m-8-8q4-11 9-4" fill="none" stroke="${orange}"/><path d="M-39 25q-12 7-5 17 8 5 13-3" fill="${paper}"/><circle cx="-32" cy="30" r="2" fill="${orange}" stroke="none"/></g>`;
 const gift=(open=false)=>open?`<g transform="translate(134 203) rotate(-4)"><path d="M-57-28h114v90H-57Z" fill="${orange}"/><path d="M-57 2h114M-7-28v90" fill="none"/><path d="M-68-38h136v22H-68Z" fill="${yellow}"/><path d="M-40-51q-12-20 4-27 18 3 23 18m16 8q8-22 25-15 12 15-8 25" fill="none"/><path d="M-10-4q10-13 20 0" fill="none"/><path d="m-18 28 10 10 22-25" fill="none" stroke="${paper}"/></g>`:`<g transform="translate(134 205) rotate(-4)"><path d="M-57-28h114v92H-57Z" fill="${orange}"/><path d="M-57 2h114M-7-28v92" fill="none"/><rect x="-68" y="-40" width="136" height="22" rx="3" fill="${yellow}"/><path d="M-7-40v22M-37-52q-12-18 4-24 17 4 22 19m12 5q8-22 25-15 12 15-8 25" fill="none"/><text x="0" y="-2" text-anchor="middle" font-size="14" font-weight="900" fill="${ink}" stroke="none">GOOD LUCK</text><path d="M-22 31h42" fill="none" stroke="${paper}"/></g>`;
 const curtain=`<path d="M20 36h78v222H20Zm440 0h-78v222h78Z" fill="${orange}"/><path d="M30 58h58m304 0h58" stroke="${paper}"/>`;
 root.KittingSceneDefs[1]={
  id:'leg',
  title:'這份好運禮物，怎麼有點像骨科掛號？',
  note:'先搖開密封禮物，再把石膏腿送上台。',
  stages:[
   {
    mode:'shake',target:'gift',count:1,
    instruction:'抓住密封禮物，用力搖一搖，聽聽裡面在緊張什麼。',cue:'pop',
    svg:shell('舞台上有緊張演員與密封的好運禮物',`${curtain}<path d="M91 63h298" stroke="${yellow}" stroke-width="7"/><path d="M104 63 151 268m225-205-47 205" stroke="${paper}" opacity=".55"/>${actor(184,183,.86)}<path d="M177 91q25-19 50 0l-8 23h-34Z" fill="${paper}"/><text x="202" y="108" text-anchor="middle" font-size="15" fill="${ink}" stroke="none">呃……</text><g data-mech="gift" tabindex="0" role="button" aria-label="搖晃密封的好運禮物"><title>搖晃密封的好運禮物</title>${gift(false)}</g>${floor}<path d="M381 253h43" fill="none"/><path d="M391 253v-26m22 26v-26" fill="none"/><circle cx="402" cy="218" r="9" fill="${yellow}"/>`)
   },
   {
    mode:'drag',target:'leg',drop:'actor',count:1,
    instruction:'按住石膏腿，拖到演員胸前的虛線區。',cue:'clang',
    svg:shell('把石膏腿拖到演員胸前的舞台定位區',`${curtain}<path d="M91 63h298" stroke="${yellow}" stroke-width="7"/><g data-drop="actor" aria-label="把石膏腿拖到演員胸前的虛線區"><ellipse cx="184" cy="177" rx="78" ry="103" fill="${mint}" opacity=".28" stroke="${orange}" stroke-dasharray="9 8"/><text x="184" y="274" text-anchor="middle" font-size="13" font-weight="900" fill="${orange}" stroke="none">放這裡</text></g>${actor(184,183,.84)}<path d="M174 91q23-19 47 0l-7 22h-33Z" fill="${paper}"/><text x="195" y="107" text-anchor="middle" font-size="14" fill="${ink}" stroke="none">救命！</text><g data-mech="leg" tabindex="0" role="button" aria-label="拖曳石膏腿"><title>拖曳石膏腿</title><g transform="translate(330 174) rotate(-12)"><path d="M-38-82h62v119l43 17v31H-38Z" fill="${paper}"/><path d="M-36-60h58M-36-38h58M-36-16h58M-36 6h58M-36 28h72" stroke="#b8b9b0" stroke-width="2"/><path d="M-25-78v127m33-127v134" stroke="${mint}" stroke-width="3"/><path d="M-13-37q12-15 24 0" fill="none" stroke="${orange}"/><path d="M-25 53h89" fill="none"/><path d="M-12-94q-8-12 4-18 14 4 17 17" fill="none" stroke="${orange}"/></g></g>${floor}<path d="M414 109l9 9 18-23" fill="none" stroke="${yellow}"/>`)
   }
  ],
  revealMessage:'演員還在緊張，石膏腿已經搶走麥克風！',
  revealCue:'clang',
  spillOnReveal:false,
  winSvg:`<svg class="scene scene-win-leg" viewBox="0 0 480 350" xmlns="http://www.w3.org/2000/svg" aria-label="石膏腿變成搶盡風頭的舞台麥克風"><g stroke="${ink}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><rect x="0" y="0" width="480" height="350" rx="18" fill="${paper}" stroke="none"/><path d="M18 286h444" fill="none"/><path d="M23 27q47 18 81 0v223H23Zm434 0q-47 18-81 0v223h81Z" fill="${orange}"/><path d="M35 53q30 17 57 0m353 0q-30 17-57 0M35 96q30 17 57 0m353 0q-30 17-57 0M35 139q30 17 57 0m353 0q-30 17-57 0M35 182q30 17 57 0m353 0q-30 17-57 0" fill="none" stroke="${paper}" stroke-width="2" opacity=".4"/><path d="M77 70h326" stroke="${yellow}" stroke-width="8"/><text x="240" y="55" text-anchor="middle" font-size="21" font-weight="900" fill="${ink}" stroke="none">LEG AUDITION</text><g transform="translate(143 209) scale(.72)">${actor(0,0,1)}</g><g class="mech-leg-jealous"><path d="M126 174q-19-13-29 4m8-4-19-9m27 9 8-18" fill="none" stroke="${orange}"/><text x="84" y="220" text-anchor="middle" font-size="12" font-weight="900" fill="${orange}" stroke="none">又是你</text></g><g class="mech-leg-mic"><path d="M257 98h39v113h-39Z" fill="${paper}"/><path d="M257 119h39m-39 23h39m-39 23h39m-39 23h39m-23-90v113m27-113v113" stroke="#b8b9b0" stroke-width="2"/><path d="M273 211v40m-47 0h94" fill="none"/><path d="M230 251h94" fill="none"/><path d="M270 77q-12-17 4-27 17 5 21 23" fill="none" stroke="${orange}"/><path d="M253 93q24-29 48 0" fill="none" stroke="${yellow}" stroke-width="7"/><path d="M246 91q-7-29 16-37m50 37q7-29-16-37" fill="none" stroke="${yellow}" stroke-width="7"/><path d="M274 42v-16" fill="none" stroke="${orange}"/><circle cx="274" cy="15" r="7" fill="${yellow}"/></g><g class="mech-leg-star"><path d="m350 92 7 19 20 1-16 12 5 20-16-11-17 11 6-20-16-12 20-1Z" fill="${yellow}"/><path d="m395 161 5 13 14 1-11 8 4 14-12-8-12 8 4-14-11-8 14-1Z" fill="${yellow}"/></g><g class="mech-leg-confetti"><path d="m343 232 13 16m16-19 5 21m16-16 14 11m-74-8-8 15m-20-6-4 17" fill="none" stroke="${yellow}" stroke-width="6"/></g><text x="365" y="271" text-anchor="middle" font-size="17" font-weight="900" fill="${ink}" stroke="none">BRAVO!</text></g></svg>`,
  css:`
.mech-leg [data-mech],.mech-leg [data-drop]{cursor:pointer;}
.mech-leg [data-mech]:focus-visible,.mech-leg [data-drop]:focus-visible{outline:3px solid ${orange};outline-offset:5px;}
.scene-win-leg .mech-leg-mic{transform-box:fill-box;transform-origin:50% 92%;animation:mech-leg-mic-sway 2s ease-in-out infinite;}
.scene-win-leg .mech-leg-star{transform-box:fill-box;transform-origin:50% 50%;animation:mech-leg-star-pop 2s ease-out both;}
.scene-win-leg .mech-leg-confetti{animation:mech-leg-confetti-burst 2s ease-out both;}
@keyframes mech-leg-mic-sway{0%,100%{transform:rotate(-3deg) translateY(0);}50%{transform:rotate(4deg) translateY(-5px);}}
@keyframes mech-leg-star-pop{0%{opacity:0;transform:scale(.2) rotate(-18deg);}55%{opacity:1;transform:scale(1.18) rotate(8deg);}100%{opacity:1;transform:scale(1) rotate(0);}}
@keyframes mech-leg-confetti-burst{0%{opacity:0;transform:translateY(14px);}35%{opacity:1;}100%{opacity:1;transform:translateY(-3px);}}
`
 };
})(window);
