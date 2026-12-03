(function(root){
 root.KittingSceneDefs=root.KittingSceneDefs||[];
 const ink='#252722',paper='#f6f3e9',yellow='#f9c94e',orange='#ed764a',mint='#9fbea0';
 const frame=(label,inside)=>`<svg class="scene mech-tree" viewBox="0 0 480 350" xmlns="http://www.w3.org/2000/svg" aria-label="${label}"><g stroke="${ink}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">${inside}</g></svg>`;
 const ground='<ellipse cx="240" cy="306" rx="205" ry="13" fill="'+paper+'" opacity=".72" stroke="none"/>';
 const tree=(x,y,extra='')=>`<g transform="translate(${x} ${y})" class="tree"><path d="M-17-12h34l10 145H-27Z" fill="${orange}"/><path d="M-8 52 47 2M-6 79-49 29M12 91l42 38" fill="none"/><path d="M-82-18q-31-42 13-57-5-44 36-39 27-37 55-3 44-2 43 35 44 16 21 55 31 35-18 62Z" fill="${mint}"/>${extra}</g>`;
 const cat=(x,y)=>`<g transform="translate(${x} ${y})"><path d="M-30 14q-8-36 0-65l22 16q12-6 25 0l23-17 1 52q14 36-8 48h-47q-25-10-16-34Z" fill="${orange}"/><path d="M30 37q43-5 28-33-7-12-14-4" fill="none"/><ellipse cx="-9" cy="-18" rx="3" ry="5" fill="${ink}"/><ellipse cx="11" cy="-18" rx="3" ry="5" fill="${ink}"/><path d="M-12 1q12 14 24 0M-24-4l-20 1m22 9-18 8m49-17 20 1m-22 8 18 8" fill="none"/><path d="m-4-5 4 4 4-4Z" fill="${ink}"/></g>`;
 const dog=(x,y,fill=mint)=>`<g transform="translate(${x} ${y})"><ellipse cx="0" cy="18" rx="55" ry="28" fill="${fill}"/><path d="M-40 35v34m22-32v32m34-32v32m18-38v35" fill="none"/><path d="M16 3q-8-48 21-55 27-6 38 24l19 12-21 14H30Z" fill="${fill}"/><path d="M30-50q-28-14-29 20 7 27 26 11Z" fill="${orange}"/><circle cx="57" cy="-39" r="3" fill="${ink}"/><path d="m79-28 12 4-10 8M69-69l14-20m4 35 21-3m-41-19 1-17" fill="none"/><path d="M-52 10q-28-22-22-40" fill="none"/></g>`;
 const stageOne=frame('點一下獵犬，讓牠對著可疑樹影吠叫',`${ground}${tree(133,156,'<path class="suspect-silhouette" d="M-13-32q-18-22 1-38l10-20 13 21q29-3 27 22 15 18-6 35Z" fill="${ink}" opacity=".9"/><circle cx="9" cy="-40" r="3" fill="${paper}" stroke="none"/>')} ${tree(363,161,'<path d="M-45 35q24-18 48 0m-5 9q24-17 46 1" fill="none" stroke="${paper}" opacity=".6"/>')}<g data-mech="dog" tabindex="0" role="button" aria-label="點擊獵犬讓牠吠叫"><title>點擊獵犬讓牠吠叫</title>${dog(122,247)}<path d="M-2 0q34-23 61-1M5 12q36-14 60 2M14 24q29-7 48 4" transform="translate(120 247)" class="bark-lines" fill="none"/></g><g class="stage-note" fill="${ink}" stroke="none"><text x="29" y="49" font-size="16" font-weight="800">可疑影子？</text><path d="m111 53 20 18" fill="none" stroke="${ink}"/></g>`);
 const stageTwo=frame('拖曳放大鏡到隔壁的樹，看看真正的動靜',`${ground}${tree(133,156,'<path class="suspect-silhouette" d="M-13-32q-18-22 1-38l10-20 13 21q29-3 27 22 15 18-6 35Z" fill="${ink}" opacity=".55"/>')}<g data-drop="right-tree" aria-label="把放大鏡拖到隔壁樹"><title>把放大鏡拖到隔壁樹</title><ellipse cx="363" cy="139" rx="57" ry="76" fill="${yellow}" opacity=".2" stroke="${ink}" stroke-dasharray="8 7"/><path d="M331 195q33 14 65 0" fill="none" stroke="${ink}" opacity=".45"/></g>${tree(363,161)}<g class="laughing-cat"><path d="M-53 18q11-24 31-27" transform="translate(363 110)" fill="none"/><g transform="translate(363 110)">${cat(0,0)}</g><text x="390" y="81" font-size="24" font-weight="900" fill="${ink}" stroke="none">哈！</text></g><g data-mech="magnifier" tabindex="0" role="button" aria-label="拖曳放大鏡到隔壁樹"><title>拖曳放大鏡到隔壁樹</title><g transform="translate(224 249)"><circle cx="0" cy="-7" r="34" fill="${paper}" opacity=".92"/><circle cx="0" cy="-7" r="25" fill="${mint}" opacity=".42"/><path d="M23 17 54 48" fill="none" stroke-width="3.4"/><path d="M-30-39 7-47" fill="none" stroke="${orange}"/></g></g><g fill="${ink}" stroke="none"><text x="24" y="47" font-size="16" font-weight="800">線索改道</text><path d="m108 51 51 45" fill="none" stroke="${ink}"/></g>`);
 const winSvg=`<svg class="scene scene-win-tree" viewBox="0 0 480 350" xmlns="http://www.w3.org/2000/svg" aria-label="獵犬發現找錯樹，石化後裂開"><g stroke="${ink}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="240" cy="306" rx="206" ry="13" fill="${paper}" opacity=".72" stroke="none"/>${tree(108,150,'<path d="M-45 22q34-22 69 0" fill="none" stroke="'+paper+'" opacity=".65"/>')}${tree(373,154)}<g class="win-cat">${cat(374,102)}<text x="407" y="71" font-size="27" font-weight="900" fill="${ink}" stroke="none">笑死！</text></g><g class="mistake-sign"><path d="M172 54h136v48H172Z" fill="${yellow}"/><text x="240" y="85" text-anchor="middle" font-size="18" font-weight="900" fill="${ink}" stroke="none">找錯樹了！</text><path d="m205 108 19 21m51-21-19 21" fill="none"/></g><g class="stone-dog"><g class="stone-left"><path d="M-56 30Q-68 5-51-13-33-31 0-24v66q-28 18-56-12Z" transform="translate(239 214)" fill="${mint}"/><path d="M-41 36v31m20-31v28" transform="translate(239 214)" fill="none"/><path d="M-39-16q-22-32-4-55 21-15 43 1V-24Z" transform="translate(239 214)" fill="${mint}"/></g><g class="stone-right"><path d="M0-24q33-7 51 11 17 18 5 43-28 30-56 12Z" transform="translate(239 214)" fill="${mint}"/><path d="M20 35v31m20-34v29" transform="translate(239 214)" fill="none"/><path d="M0-70q22-16 43-1 18 23-4 55H0Z" transform="translate(239 214)" fill="${mint}"/><circle cx="28" cy="-49" r="3" transform="translate(239 214)" fill="${ink}"/></g><path class="stone-crack" d="M239 139l-10 24 12 18-14 19 13 21-10 24" fill="none"/><path d="M201 192q-14 7-25-3m72 3q14 7 25-3" fill="none"/></g><g class="win-spark" fill="${yellow}"><path d="m83 76 7 18 18 7-18 7-7 18-7-18-18-7 18-7Z"/><path d="m418 235 6 14 14 6-14 6-6 14-6-14-14-6 14-6Z"/></g></g></svg>`;
 root.KittingSceneDefs[9]={
  id:'tree',
  title:'嫌疑犯就在這棵樹上！',
  note:'先點狗狗讓牠汪，再把放大鏡拖去隔壁樹。',
  stages:[
   {mode:'tap',target:'dog',count:1,instruction:'點一下獵犬，聽牠對可疑樹影汪一聲。',cue:'tap',svg:stageOne},
   {mode:'drag',target:'magnifier',drop:'right-tree',count:1,instruction:'拖曳放大鏡到右邊那棵樹，找出真正的笑聲。',cue:'pop',svg:stageTwo}
  ],
  revealMessage:'抓錯樹啦！狗狗恍然大悟，竟然整隻石化又裂開。',
  revealCue:'pop',
  spillOnReveal:false,
  winSvg,
  css:`
.mech-tree [data-mech],.mech-tree [data-drop]{cursor:pointer;outline:none}
.mech-tree [data-mech]:focus-visible,.mech-tree [data-drop]:focus-visible{outline:3px solid #ed764a;outline-offset:5px}
.mech-tree .bark-lines{opacity:0;transform-origin:120px 247px}
.mech-tree.mech-hit-1 .bark-lines{opacity:1;animation:mech-tree-bark .45s ease-out both}
.mech-tree .laughing-cat{opacity:0;transform-origin:363px 110px}
.mech-tree.mech-hit-2 .laughing-cat{opacity:1;animation:mech-tree-cat-pop .55s cubic-bezier(.2,1.5,.45,1) both}
.scene-win-tree .stone-dog{animation:mech-tree-petrify 2s ease-in-out both;transform-box:fill-box;transform-origin:center}
.scene-win-tree .stone-left{animation:mech-tree-crack-left 2s ease-in-out both;transform-box:fill-box;transform-origin:right center}
.scene-win-tree .stone-right{animation:mech-tree-crack-right 2s ease-in-out both;transform-box:fill-box;transform-origin:left center}
.scene-win-tree .stone-crack{stroke-dasharray:130;stroke-dashoffset:130;animation:mech-tree-cracks 2s ease-in-out both}
.scene-win-tree .win-cat{animation:mech-tree-laugh 2s ease-in-out both;transform-box:fill-box;transform-origin:center}
@keyframes mech-tree-bark{0%{opacity:0;transform:scale(.7)}100%{opacity:1;transform:scale(1)}}
@keyframes mech-tree-cat-pop{0%{opacity:0;transform:scale(.3) rotate(-12deg)}100%{opacity:1;transform:scale(1) rotate(0)}}
@keyframes mech-tree-petrify{0%{transform:translateY(-8px) rotate(-2deg)}35%{transform:translateY(0) rotate(1deg)}62%{transform:translateY(1px) scale(1.02)}100%{transform:translateY(0) scale(1)}}
@keyframes mech-tree-crack-left{0%,48%{transform:translateX(0)}72%,100%{transform:translateX(-14px) rotate(-3deg)}}
@keyframes mech-tree-crack-right{0%,48%{transform:translateX(0)}72%,100%{transform:translateX(14px) rotate(3deg)}}
@keyframes mech-tree-cracks{0%,30%{stroke-dashoffset:130}70%,100%{stroke-dashoffset:0}}
@keyframes mech-tree-laugh{0%,45%{transform:rotate(0)}63%{transform:rotate(5deg)}78%,100%{transform:rotate(-3deg)}}
`
 };
})(window);
