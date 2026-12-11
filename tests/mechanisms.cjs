const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {parseHTML}=require('linkedom');
const ids=['cake','leg','beans','bullet','turkey','cost','bush','corners','thunder','tree','cheetah','slippers','copycat','problems','cheese','transparent','sourpuss','tears','purrfect','seconds','dietolove'];
let checks=0;const check=(value,label)=>{assert.ok(value,label);checks++;};
function setup(){
 const {document,Event,Element}=parseHTML('<html><body><div id="board"><div id="host"></div></div></body></html>');
 let time=0,interactions=0,reveals=0;const timers=new Map();let id=0;
 Element.prototype.getBoundingClientRect=function(){return this.hasAttribute('data-drop')?{left:200,right:300,top:100,bottom:220,width:100,height:120}:{left:0,right:480,top:0,bottom:350,width:480,height:350};};
 const ctx={document,console,Date:{now:()=>time},setTimeout(fn,ms){const n=++id;timers.set(n,{fn,ms});return n;},clearTimeout:n=>timers.delete(n)};ctx.window=ctx;vm.createContext(ctx);
 for(const file of ['art.js',...ids.map(n=>'scenes/'+n+'.js'),'mechanisms.js'])vm.runInContext(fs.readFileSync('src/'+file,'utf8'),ctx,{filename:file});
 const host=document.getElementById('host'),board=document.getElementById('board');
 const mech=ctx.KittingMechanisms.create({host,board,onInteract:()=>interactions++,onReveal:()=>reveals++,onCue(){},onBubble(){}});
 function fire(target,type,props={}){time+=500;const e=new Event(type,{bubbles:true,cancelable:true});for(const [key,value] of Object.entries(props))Object.defineProperty(e,key,{value});target.dispatchEvent(e);}
 return {ctx,host,board,document,mech,fire,timers,get interactions(){return interactions;},get reveals(){return reveals;}};
}
const a=setup();
for(let n=0;n<ids.length;n++){
 const def=a.ctx.KittingSceneDefs[n];check(def.id===ids[n],ids[n]+' correct definition');check(def.stages.length>=2,ids[n]+' multiple stages');
 if(n>0)check(!/cake|蛋糕/i.test(def.stages.map(s=>s.svg).join('')+def.winSvg),ids[n]+' no repeated cake decoration');
 else check(!/data-mech="cake"/.test(def.stages[0].svg)&&/data-mech="rock"/.test(def.stages[0].svg),'cake is hidden until rock is opened');
 a.mech.mount(n);check(!a.mech.ready&&a.mech.stage===0,ids[n]+' starts concealed');
 for(let s=0;s<def.stages.length;s++){
  const step=def.stages[s];check(a.mech.stage===s,ids[n]+' stage '+s+' active');
  const target=a.host.querySelector('[data-mech="'+step.target+'"]');check(!!target,ids[n]+' target '+s+' rendered');
  check(target.getAttribute('tabindex')==='0',ids[n]+' target '+s+' keyboard access');
  if(step.mode==='drag'){
   check(!!a.host.querySelector('[data-drop="'+step.drop+'"]'),ids[n]+' drop target '+s);
   a.fire(target,'pointerdown',{pointerId:1,clientX:20,clientY:30,button:0,isPrimary:true});
   a.fire(target,'pointermove',{pointerId:1,clientX:230,clientY:150});
   a.fire(target,'pointerup',{pointerId:1,clientX:230,clientY:150});
  }else{
   for(let hit=0;hit<step.count;hit++)a.fire(target,'keydown',{key:'Enter'});
  }
 }
 check(a.mech.ready,ids[n]+' reveal achieved');check(!!a.host.querySelector('[data-prop]'),ids[n]+' reveal original clues');
 a.mech.win();check(a.host.querySelector('svg.scene-win .win-art')?.getAttribute('href')==='images/win-'+String(n+1).padStart(2,'0')+'.png'&&a.board.classList.contains('mechanism-winning'),ids[n]+' BINGO shows its hand-drawn win picture');check(String(a.ctx.KittingSceneDefs[n].winSvg).includes('scene-win-'+ids[n]),ids[n]+' keeps a unique vector victory scene as fallback');
 check(a.document.querySelector('.mechanism-helper').hidden,ids[n]+' helper hidden during victory');
}
check(a.reveals===ids.length,'all '+ids.length+' reveal callbacks');
check(a.interactions>20,'multiple genuine actions, not one-click posters');
a.mech.mount(0);const rock=a.host.querySelector('[data-mech]');a.fire(rock,'click');check(a.mech.hits===1&&!a.mech.ready,'cake rock first crack');a.fire(rock,'click');check(a.mech.hits===2&&!a.mech.ready,'cake rock second crack');a.fire(rock,'click');check(a.mech.stage===1,'cake rock opens exactly on third tap');
const drag=a.host.querySelector('[data-mech]');a.fire(drag,'pointerdown',{pointerId:2,clientX:20,clientY:30,button:0});a.fire(drag,'pointermove',{pointerId:2,clientX:50,clientY:45});a.fire(drag,'pointerup',{pointerId:2,clientX:50,clientY:45});check(!a.mech.ready,'missed drag does not reveal');a.fire(drag,'keydown',{key:'Enter'});check(a.mech.ready,'keyboard can replace precise drag');
a.mech.mount(2);const can=a.host.querySelector('[data-mech]');a.fire(can,'pointerdown',{pointerId:3,clientX:100,clientY:100,button:0});for(let n=0;n<12;n++)a.fire(can,'pointermove',{pointerId:3,clientX:n%2?50:150,clientY:100});check(a.mech.stage>0||a.mech.hits>0,'shake reversals progress can');a.mech.reset();check(!a.board.classList.contains('mechanism-dragging'),'reset releases gesture');
a.mech.destroy();check(!a.document.querySelector('.mechanism-helper')&&!a.document.querySelector('.mechanism-status'),'destroy removes controls');check(a.timers.size===0,'destroy clears all timers');
// Retro print pass: palette swap keeps every interactive target and never leaves the old flat colours.
{const r=setup(),art=r.ctx.KittingArt,old=/#(252722|f6f3e9|f9c94e|ed764a|9fbea0|fffcf2)\b/i;
 for(const def of r.ctx.KittingSceneDefs)for(const [n,st] of def.stages.entries()){const out=art.retro(st.svg);
  check(!old.test(out)&&/class="retro-print /.test(out)&&out.includes('id="retro-dots"')&&out.includes('id="retro-hatch"'),def.id+' stage '+(n+1)+' uses the retro palette and print patterns');
  check(out.includes('data-mech="'+st.target+'"'),def.id+' stage '+(n+1)+' keeps its interactive target');}
 // Picture mode: every locked stage shows its level's mech-NN.png and keeps exactly one live target.
 for(const [i,def] of r.ctx.KittingSceneDefs.entries())for(let n=0;n<def.stages.length;n++){
  r.mech.mount(i);
  for(let k=0;k<n;k++){const st=def.stages[k],t=r.host.querySelector('[data-mech="'+st.target+'"]');
   if(st.mode==='drag')r.fire(t,'keydown',{key:'Enter'});else for(let c=0;c<(st.count||1);c++)r.fire(t,'click');}
  const st=def.stages[n],svg=r.host.querySelector('svg'),want='images/mech-'+String(i+1).padStart(2,'0')+'.png',tag=def.id+' stage '+(n+1);
  check(r.mech.stage===n&&svg.classList.contains('mech-photo')&&svg.querySelector('.mech-photo-img')?.getAttribute('href')===want,tag+' shows '+want);
  const live=[...svg.querySelectorAll('[data-mech]')].filter(e=>e.getAttribute('display')!=='none'&&!e.closest('[display="none"]'));
  check(live.length>=1&&live.every(e=>e.dataset.mech!==st.target||!e.closest('[display="none"]'))&&svg.querySelectorAll('[data-mech="'+st.target+'"]').length===1,tag+' keeps exactly one visible '+st.target+' target');
  if(st.mode==='drag'){const prop=svg.querySelector('[data-mech="'+st.target+'"]');check(prop.classList.contains('mech-sticker')&&prop.querySelector('.sticker-body')&&[...prop.querySelectorAll('text')].every(t=>!/[\u3400-\u9fff]/.test(t.textContent)||t.getAttribute('display')==='none'),tag+' drag prop is a sticker with its caption moved to the cue tag');}
  if(st.mode==='drag'){const zone=svg.querySelector('[data-drop="'+st.drop+'"]');check(zone&&!zone.closest('[display="none"]'),tag+' keeps its drop zone');}
  else check(svg.querySelector('[data-mech="'+st.target+'"]').classList.contains('mech-photo-art'),tag+': the whole picture is the '+st.mode+' target');
  check([...svg.querySelectorAll('.retro-shade')].every(e=>!e.hasAttribute('data-mech')&&e.getAttribute('pointer-events')==='none'),tag+' shading copies are inert');
 }
 r.mech.mount(1);const gift=r.host.querySelector('[data-mech="gift"]');check(gift.classList.contains('mech-photo-art'),'leg shake target is the picture');
 r.mech.mount(0);const rockArt=r.host.querySelector('[data-mech="rock"]');r.fire(rockArt,'click');
 check(r.host.querySelectorAll('.mech-photo-seg.filled').length===1&&r.host.querySelectorAll('.mech-photo-seg').length===3,'multi-tap stage shows a 1/3 progress bar');
 r.mech.destroy();}
// Geometry with a stubbed getBBox (linkedom has none): the level-21 mic is small and near the top.
{const g=setup(),proto=Object.getPrototypeOf(g.host);let owner=proto;while(owner&&!Object.prototype.hasOwnProperty.call(owner,'getAttribute'))owner=Object.getPrototypeOf(owner);
 owner.getBBox=function(){return {x:66,y:64,width:34,height:86};};
 g.mech.mount(0);check(!g.board.classList.contains('mechanism-drag-stage'),'tap stage keeps the corner tag');
 const rock=g.host.querySelector('[data-mech]');for(let n=0;n<3;n++)g.fire(rock,'click');
 check(g.mech.stage===1&&g.board.classList.contains('mechanism-drag-stage'),'drag stage hides the corner tag');
 const cake=g.host.querySelector('.mech-sticker'),hit=cake.querySelector(':scope > rect[fill="transparent"]');
 check(Number(hit.getAttribute('width'))>=72&&Number(hit.getAttribute('height'))>=86,'small drag props get at least a 72-unit grab area');
 const tagRect=g.host.querySelector('.mech-cue .cue-tag-paper');check(tagRect&&Number(tagRect.getAttribute('y'))>=42,'cue tag starts below the EVIDENCE strip');
 check(g.host.querySelector('.mech-drop-marker .drop-ring-outer')&&/DROP HERE/.test(g.host.querySelector('.drop-slip-text').textContent),'drop zone is an inked ring with a DROP HERE slip');
 g.fire(cake,'keydown',{key:'Enter'});check(g.mech.ready&&!g.board.classList.contains('mechanism-drag-stage'),'reveal brings the corner tag back');
 g.mech.mount(0);for(let n=0;n<3;n++)g.fire(g.host.querySelector('[data-mech]'),'click');g.mech.win();check(!g.board.classList.contains('mechanism-drag-stage'),'answering mid-drag-stage also brings the corner tag back');
 delete owner.getBBox;}
{const src=fs.readFileSync(__dirname+'/../src/mechanisms.js','utf8');const emoji=/[\u{1F000}-\u{1FAFF}\u2934\u2935]/u;check(!emoji.test(src.slice(src.indexOf('const CUE_LABELS'),src.indexOf('const EMOJI'))),'cue labels use typewriter text, no emoji');
 for(const def of setup().ctx.KittingSceneDefs)for(const st of def.stages)check(!st.cueLabel||!emoji.test(st.cueLabel),def.id+' cueLabel has no emoji');}
console.log('PASS '+checks+' multi-stage mechanism assertions');
