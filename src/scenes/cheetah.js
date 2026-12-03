(function(root){
  root.KittingSceneDefs=root.KittingSceneDefs||[];
  const table=`<ellipse cx="240" cy="290" rx="214" ry="46" fill="#9fbea0"/>
    <path d="M40 292q200 62 400 0" fill="none" stroke="#6f8f72" stroke-width="5"/>
    <g transform="translate(92 262) rotate(-12)"><rect width="34" height="48" rx="5" fill="#f6f3e9"/><text x="9" y="32" font-size="20" fill="#ed764a" stroke="none" font-family="sans-serif">♥</text></g>
    <g transform="translate(136 258) rotate(7)"><rect width="34" height="48" rx="5" fill="#f6f3e9"/><text x="9" y="32" font-size="20" fill="#252722" stroke="none" font-family="sans-serif">♠</text></g>
    <g transform="translate(150 230)"><ellipse cx="0" cy="22" rx="20" ry="7" fill="#ed764a"/><ellipse cx="0" cy="15" rx="20" ry="7" fill="#f9c94e"/><ellipse cx="0" cy="8" rx="20" ry="7" fill="#ed764a"/></g>`;
  const cheetah=(cls='')=>`<g class="cheetah-body ${cls}">
      <path d="M268 262q-10-74 38-104 46-26 88 6 32 32 18 98Z" fill="#f9c94e"/>
      <g fill="#252722" stroke="none"><ellipse cx="300" cy="210" rx="6" ry="5"/><ellipse cx="338" cy="190" rx="5" ry="6"/><ellipse cx="372" cy="222" rx="6" ry="5"/><ellipse cx="322" cy="240" rx="5" ry="4"/><ellipse cx="388" cy="188" rx="4" ry="5"/></g>
      <path d="M298 96l-8-28 26 16M364 94l12-27-28 13" fill="#f9c94e"/>
      <circle cx="332" cy="124" r="44" fill="#f9c94e"/>
      <g fill="#252722" stroke="none"><ellipse cx="304" cy="104" rx="4" ry="3"/><ellipse cx="362" cy="102" rx="4" ry="3"/><ellipse cx="350" cy="88" rx="3" ry="3"/></g>
      <ellipse cx="316" cy="120" rx="4.5" ry="6.5" fill="#252722" stroke="none"/>
      <ellipse cx="349" cy="120" rx="4.5" ry="6.5" fill="#252722" stroke="none"/>
      <path d="M314 128q-5 18 2 30M351 128q5 18-2 30" fill="none"/>
      <path d="M325 138h14l-7 7Z" fill="#252722"/>
      <path d="M318 152q14 9 28-3" fill="none"/>
    </g>`;
  const sleeve=`<path d="M288 192q-58 2-82 48l22 12q22-34 64-38Z" fill="#f9c94e"/>
      <g class="cheetah-aces">
        <g transform="translate(262 170) rotate(-24)"><rect width="24" height="34" rx="3" fill="#f6f3e9"/><text x="6" y="24" font-size="17" font-weight="800" fill="#ed764a" stroke="none" font-family="sans-serif">A</text></g>
        <g transform="translate(276 176) rotate(-8)"><rect width="24" height="34" rx="3" fill="#f6f3e9"/><text x="6" y="24" font-size="17" font-weight="800" fill="#252722" stroke="none" font-family="sans-serif">A</text></g>
      </g>`;
  root.KittingSceneDefs[10]={
    id:'cheetah',
    title:'這隻黑貓，為什麼從來不跟人玩撲克牌？',
    note:'先搖晃牌友的袖子，再把證據拍上牌桌。',
    stages:[
      {
        mode:'shake',
        target:'cheetah',
        count:2,
        instruction:'按住牌友左右搖晃，把袖子裡的東西抖出來。',
        cue:'spill',
        svg:`<svg class="scene mech-cheetah" viewBox="0 0 480 350" xmlns="http://www.w3.org/2000/svg" aria-label="搖晃牌友抖出袖子裡的牌">
  <g stroke="#252722" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
    ${table}
    <g data-mech="cheetah" tabindex="0" role="button" aria-label="按住左右搖晃牌友">
      <title>按住左右搖晃牌友</title>
      ${cheetah()}
      ${sleeve}
    </g>
    <text x="34" y="62" fill="#252722" stroke="none" font-size="20" font-family="sans-serif" font-weight="800">今晚手氣……好得很可疑？</text>
    <path d="M36 74q90 10 196 0" fill="none" stroke="#ed764a"/>
  </g>
</svg>`
      },
      {
        mode:'drag',
        target:'ace',
        drop:'evidence',
        count:1,
        instruction:'把掉出來的第五張 A 拖到牌桌的證據框。',
        cue:'clang',
        svg:`<svg class="scene mech-cheetah" viewBox="0 0 480 350" xmlns="http://www.w3.org/2000/svg" aria-label="把第五張 A 拖到證據框">
  <g stroke="#252722" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
    ${table}
    ${cheetah('cheetah-busted')}
    <path d="M288 192q-58 2-82 48l22 12q22-34 64-38Z" fill="#f9c94e"/>
    <path d="M296 72l-10-14M332 64V46M368 72l10-14" fill="none" stroke="#ed764a"/>
    <rect data-drop="evidence" x="196" y="262" width="118" height="58" rx="8" fill="#f6f3e9" stroke="#ed764a" stroke-dasharray="9 7"/>
    <text x="216" y="298" fill="#ed764a" stroke="none" font-size="15" font-family="sans-serif" font-weight="800">EVIDENCE</text>
    <g data-mech="ace" tabindex="0" role="button" aria-label="拖曳第五張 A">
      <title>拖曳第五張 A 到證據框</title>
      <g transform="translate(62 120) rotate(-14)">
        <rect width="62" height="88" rx="7" fill="#f6f3e9"/>
        <text x="16" y="56" font-size="40" font-weight="900" fill="#ed764a" stroke="none" font-family="sans-serif">A</text>
        <text x="6" y="20" font-size="13" fill="#ed764a" stroke="none" font-family="sans-serif">♥</text>
      </g>
    </g>
    <text x="34" y="62" fill="#252722" stroke="none" font-size="19" font-family="sans-serif" font-weight="800">第五張 A？這副牌只有四張。</text>
  </g>
</svg>`
      }
    ],
    revealMessage:'牌桌上多出第五張 A。這位牌友跑超快，而且是個 cheat……咳。',
    revealCue:'whoosh',
    spillOnReveal:false,
    winSvg:`<svg class="scene scene-win-cheetah" viewBox="0 0 480 350" xmlns="http://www.w3.org/2000/svg" aria-label="作弊獵豹一秒衝出牌桌">
  <g stroke="#252722" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
    ${table}
    <g class="win-cheetah-run">
      ${cheetah()}
      <path d="M408 150h44M412 182h52M404 214h40" fill="none" stroke="#ed764a" stroke-width="5"/>
    </g>
    <g class="win-cards" fill="#f6f3e9">
      <g transform="translate(220 120) rotate(-20)"><rect width="30" height="42" rx="4"/><text x="8" y="28" font-size="17" font-weight="800" fill="#ed764a" stroke="none" font-family="sans-serif">A</text></g>
      <g transform="translate(176 92) rotate(18)"><rect width="30" height="42" rx="4"/><text x="8" y="28" font-size="17" font-weight="800" fill="#252722" stroke="none" font-family="sans-serif">A</text></g>
      <g transform="translate(250 64) rotate(-6)"><rect width="30" height="42" rx="4"/><text x="8" y="28" font-size="17" font-weight="800" fill="#ed764a" stroke="none" font-family="sans-serif">A</text></g>
    </g>
    <text x="34" y="62" fill="#252722" stroke="none" font-size="21" font-family="sans-serif" font-weight="800">抓到了！他是個……</text>
  </g>
</svg>`,
    css:`
.mech-cheetah .cheetah-aces{transition:transform .2s}
.mech-cheetah.mech-hit-1 .cheetah-aces{transform:translate(-14px,10px)}
.mech-cheetah .cheetah-busted{animation:mech-cheetah-sweat .5s ease-in-out infinite alternate}
.scene-win-cheetah .win-cheetah-run{animation:mech-cheetah-run 2s ease-in forwards}
.scene-win-cheetah .win-cards{animation:mech-cheetah-cards 2s ease-out both;transform-box:fill-box;transform-origin:center}
@keyframes mech-cheetah-sweat{to{transform:translateX(3px)}}
@keyframes mech-cheetah-run{0%{transform:none}20%{transform:translateX(-12px)}100%{transform:translateX(320px)}}
@keyframes mech-cheetah-cards{0%{opacity:0;transform:translateY(40px) rotate(0)}40%{opacity:1}100%{opacity:1;transform:translateY(-10px) rotate(14deg)}}
`
  };
})(window);
