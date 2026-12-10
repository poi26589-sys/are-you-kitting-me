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
 a.mech.win();check(!!a.host.querySelector('.scene-win-'+ids[n]),ids[n]+' unique victory scene');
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
 r.mech.mount(1);const svg=r.host.querySelector('svg');
 check(svg.classList.contains('retro-print')&&svg.querySelectorAll('.retro-shade').length>0,'rendered stages get halftone shading');
 check([...svg.querySelectorAll('.retro-shade')].every(n=>!n.hasAttribute('data-mech')&&n.getAttribute('pointer-events')==='none'),'shading copies are inert (no data-mech, no pointer events)');
 check(svg.querySelectorAll('[data-mech]').length===r.ctx.KittingSceneDefs[1].stages[0].svg.split('data-mech="').length-1,'shading does not duplicate interactive targets');
 r.mech.destroy();}
console.log('PASS '+checks+' multi-stage mechanism assertions');
