/* Pointer-driven stage machines. No engine, content API or global touch lock. */
(function(root){
 'use strict';
 function create(options){
  const {host,board,onInteract,onCue,onBubble,onReveal}=options;
  const defs=root.KittingSceneDefs||[];
  let index=0,stageIndex=0,hits=0,ready=false,winning=false,gesture=null,suppressClickUntil=0;
  let helper=null,status=null,destroyed=false;
  const timers=new Set();
  const later=(fn,ms)=>{const id=setTimeout(()=>{timers.delete(id);if(!destroyed)fn();},ms);timers.add(id);return id;};
  const call=(fn,...args)=>{if(typeof fn==='function')fn(...args);};
  function definition(){return defs[index];}
  function stage(){return definition()?.stages[stageIndex];}
  function ensureChrome(){
   if(!status){status=document.createElement('div');status.className='mechanism-status';status.setAttribute('role','status');status.setAttribute('aria-live','polite');board.after(status);}
   if(!helper){helper=document.createElement('button');helper.type='button';helper.className='mechanism-helper';helper.addEventListener('click',assist);status.after(helper);}
  }
  function draw(){
   const def=definition();ensureChrome();
   board.dataset.mechanism=def?.id||'';board.classList.toggle('mechanism-ready',ready);
   if(ready){
    host.innerHTML=typeof root.KittingArt.illustration==='function'?root.KittingArt.illustration(index):root.KittingArt.scene(index);
    status.textContent='機關拆開了。現在，把荒謬翻成英文。';helper.hidden=true;return;
   }
   const step=stage();
   if(!step){ready=true;draw();return;}
   host.innerHTML=retroSvg(step.svg);
   photoStage(host.querySelector('svg'),step);
   board.dataset.stage=String(stageIndex);board.dataset.hits=String(hits);
   for(const target of host.querySelectorAll('[data-mech]')){
    if(typeof target.getBBox!=='function')continue;
    try{const box=target.getBBox(),hit=document.createElementNS('http://www.w3.org/2000/svg','rect');
     for(const [key,value] of Object.entries({x:box.x,y:box.y,width:Math.max(1,box.width),height:Math.max(1,box.height),fill:'transparent',stroke:'none','pointer-events':'all','aria-hidden':'true'}))hit.setAttribute(key,String(value));
     target.insertBefore(hit,target.firstChild);
    }catch(_){}
   }
   const svg=host.querySelector('svg');if(svg)svg.classList.add('mech-hit-'+Math.min(hits,3));
   shade(svg);addCue(svg,step);addAction(svg,step);
   status.textContent='機關 '+(stageIndex+1)+' / '+def.stages.length+' · '+step.instruction+(step.count>1?' ['+hits+'/'+step.count+']':'');
   helper.hidden=false;
   helper.textContent=step.mode==='tap'?'不方便點？點這裡也可以敲':step.mode==='shake'?'不方便甩或搖？點這裡連敲':'不方便拖？點這裡完成組合';
  }
  // Picture mode: the level's hand-drawn mech-NN.jpg replaces the flat vector art.
  // Tap / shake stages: the whole picture becomes the target (same data-mech id, so
  // every rule, count, cue and sound is unchanged). Drag stages keep only the vector
  // piece to drag and its drop zone, floating on the picture as cream-edged stickers.
  const PHOTO_BOX=root.KittingArt?.artBox||{x:48,y:52,width:384,height:232};
  function photoStage(svg,step){
   const url=typeof root.KittingArt?.mechUrl==='function'?root.KittingArt.mechUrl(index):'';
   if(!svg||!url||!step)return;
   const ns='http://www.w3.org/2000/svg',drag=step.mode==='drag';
   const anchors=drag?[...svg.querySelectorAll('[data-mech],[data-drop]')]:[];
   const target=svg.querySelector('[data-mech="'+step.target+'"]');
   const label=target?.getAttribute('aria-label')||step.instruction||'';
   const keep=el=>anchors.some(a=>a===el||a.contains(el));
   const chain=el=>anchors.some(a=>el.contains(a));
   const hide=el=>{if(keep(el))return;if(chain(el)){for(const child of [...el.children])hide(child);return;}
    const tag=String(el.tagName||'').toLowerCase();if(tag==='defs'||tag==='title')return;el.setAttribute('display','none');};
   for(const child of [...svg.children])hide(child);
   if(!drag)for(const el of svg.querySelectorAll('[data-mech]'))for(const name of ['data-mech','tabindex','role','aria-label'])el.removeAttribute(name);
   const art=document.createElementNS(ns,'g');art.setAttribute('class','mech-photo-art');
   if(!drag){art.setAttribute('data-mech',step.target);art.setAttribute('tabindex','0');art.setAttribute('role','button');art.setAttribute('aria-label',label);}
   else art.setAttribute('aria-hidden','true');
   const img=document.createElementNS(ns,'image');
   for(const [k,v] of Object.entries({...PHOTO_BOX,href:url,preserveAspectRatio:'xMidYMid meet',class:'mech-photo-img'}))img.setAttribute(k,String(v));
   const flash=document.createElementNS(ns,'rect');
   for(const [k,v] of Object.entries({...PHOTO_BOX,rx:10,fill:'#fffbe9',class:'mech-photo-flash','pointer-events':'none'}))flash.setAttribute(k,String(v));
   art.append(img,flash);
   // Drop zones: same element (so the drop test is unchanged), drawn as a clean dashed "drop here" frame.
   if(drag)for(const zone of svg.querySelectorAll('[data-drop]')){
    let box=null;try{box=typeof zone.getBBox==='function'?zone.getBBox():null;}catch(_){}
    zone.setAttribute('opacity','0');
    if(!box||!box.width)continue;
    const pad=6,marker=document.createElementNS(ns,'g');marker.setAttribute('class','mech-drop-marker');
    const frame=document.createElementNS(ns,'rect');
    for(const [k,v] of Object.entries({x:box.x-pad,y:box.y-pad,width:box.width+pad*2,height:box.height+pad*2,rx:14}))frame.setAttribute(k,String(v));
    const tag=document.createElementNS(ns,'text');
    for(const [k,v] of Object.entries({x:box.x+box.width/2,y:box.y+box.height/2+6,'text-anchor':'middle','font-size':17,'font-weight':900}))tag.setAttribute(k,String(v));
    tag.textContent='放這裡 ⤵';marker.append(frame,tag);if(zone.getAttribute('transform'))marker.setAttribute('transform',zone.getAttribute('transform'));marker.setAttribute('pointer-events','none');zone.after(marker);
   }
   const first=[...svg.children].find(c=>String(c.tagName).toLowerCase()!=='defs');svg.insertBefore(art,first||null);
   svg.classList.add('mech-photo','mech-photo-'+step.mode);
   const count=Math.max(1,step.count||1);
   if(count>1){
    const bar=document.createElementNS(ns,'g');bar.setAttribute('class','mech-photo-progress');bar.setAttribute('aria-hidden','true');bar.setAttribute('pointer-events','none');
    const w=Math.min(36,150/count),gap=6,total=count*w+(count-1)*gap,x0=240-total/2;
    for(let i=0;i<count;i++){const seg=document.createElementNS(ns,'rect');
     for(const [k,v] of Object.entries({x:x0+i*(w+gap),y:320,width:w,height:9,rx:4.5,'data-i':i,class:'mech-photo-seg'}))seg.setAttribute(k,String(v));bar.append(seg);}
    svg.append(bar);
   }
   progress(svg,hits);
  }
  function progress(svg,n){
   if(!svg)return;
   for(const seg of svg.querySelectorAll('.mech-photo-seg'))seg.classList.toggle('filled',Number(seg.getAttribute('data-i'))<n);
  }
  function retroSvg(svg){return typeof root.KittingArt?.retro==='function'?root.KittingArt.retro(svg):svg;}
  function shade(svg){try{if(typeof root.KittingArt?.decorate==='function')root.KittingArt.decorate(svg);}catch(_){}}
  // Rubber-hose cartoon marks around the active target: vibration arcs for shake,
  // impact ticks for tap, speed lines + a sweat drop for drag. Decorative only.
  function addAction(svg,step){
   const target=svg&&svg.querySelector('[data-mech="'+step.target+'"]');
   if(!target||typeof target.getBBox!=='function')return;
   let box;try{box=target.getBBox();}catch(_){return;}
   if(!box||!box.width)return;
   const ns='http://www.w3.org/2000/svg',ink='#1a1918',g=document.createElementNS(ns,'g');
   g.setAttribute('class','mech-action mech-action-'+step.mode);g.setAttribute('aria-hidden','true');g.setAttribute('pointer-events','none');
   const l=box.x-8,r=box.x+box.width+8,t=box.y-6,b=box.y+box.height,cy=box.y+box.height/2;
   const paths=[];
   if(step.mode==='shake'){
    paths.push(`M${l} ${cy-18}q-9 18 0 36M${l-9} ${cy-26}q-13 26 0 52`,`M${r} ${cy-18}q9 18 0 36M${r+9} ${cy-26}q13 26 0 52`);
   }else if(step.mode==='tap'){
    const cx=box.x+box.width/2;
    paths.push(`M${cx-24} ${t-2}l-7-11M${cx} ${t-6}v-13M${cx+24} ${t-2}l7-11`,`M${l} ${cy-10}h-12M${r} ${cy-10}h12`);
   }else{
    paths.push(`M${l} ${cy-14}h-22M${l-4} ${cy}h-30M${l} ${cy+14}h-18`);
   }
   for(const d of paths.flatMap(all=>all.split(/(?=M)/))){const p=document.createElementNS(ns,'path');p.setAttribute('d',d);p.setAttribute('fill','none');p.setAttribute('stroke',ink);p.setAttribute('stroke-width','3');p.setAttribute('stroke-linecap','round');g.append(p);}
   if(step.mode!=='tap'){const drop=document.createElementNS(ns,'path');const dx=r-2,dy=t+6;drop.setAttribute('class','mech-sweat');drop.setAttribute('d',`M${dx} ${dy}q-7 10-7 15a7 7 0 0 0 14 0q0-5-7-15Z`);drop.setAttribute('fill','#c6d3cc');drop.setAttribute('stroke',ink);drop.setAttribute('stroke-width','2.4');g.append(drop);}
   const cue=svg.querySelector('.mech-cue');svg.insertBefore(g,cue||null);
   // Never draw over words, the cue tag or past the edge: drop any mark that would.
   try{
    const boxes=[...svg.querySelectorAll('text')].filter(t=>!t.closest('.mech-action')).map(t=>t.getBBox());
    if(cue)boxes.push(cue.getBBox());
    const hit=(a,b)=>a.x<b.x+b.width+3&&b.x<a.x+a.width+3&&a.y<b.y+b.height+3&&b.y<a.y+a.height+3;
    for(const mark of [...g.children]){const m=mark.getBBox();if(m.x<3||m.y<3||m.x+m.width>477||m.y+m.height>347||boxes.some(b=>hit(m,b)))mark.remove();}
    if(!g.children.length)g.remove();
   }catch(_){}
  }
  // A breathing "touch me" tag above the active target, so players notice the
  // picture is interactive before guessing blind. It fades once they interact.
  const CUE_LABELS={tap:'👆 點我',drag:'👆 拖曳我',shake:'👆 左右甩一甩（或搖晃手機）'};
  function addCue(svg,step){
   const target=svg&&svg.querySelector('[data-mech="'+step.target+'"]');
   if(!target||typeof target.getBBox!=='function')return;
   let box;try{box=target.getBBox();}catch(_){return;}
   if(!box||!box.width)return;
   const label=String(step.cueLabel||CUE_LABELS[step.mode]||CUE_LABELS.tap),ns='http://www.w3.org/2000/svg';
   const width=Math.round(label.length*15+22),height=28;
   const x=Math.min(480-width/2-6,Math.max(width/2+6,box.x+box.width/2));let y=Math.max(height+4,box.y-10);
   // Never sit on a "drop here" frame: flip below the target instead.
   const zones=[...svg.querySelectorAll('.mech-drop-marker rect')].map(r=>{try{return r.getBBox();}catch(_){return null;}}).filter(Boolean);
   const covers=yy=>zones.some(z=>x-width/2<z.x+z.width&&z.x<x+width/2&&yy-height<z.y+z.height&&z.y<yy);
   if(covers(y)){const below=Math.min(346,box.y+box.height+height+8);if(!covers(below))y=below;}
   const cue=document.createElementNS(ns,'g');cue.setAttribute('class','mech-cue');cue.setAttribute('aria-hidden','true');cue.setAttribute('pointer-events','none');
   const rect=document.createElementNS(ns,'rect');
   for(const [key,value] of Object.entries({x:x-width/2,y:y-height,width,height,rx:14,fill:'#252722',stroke:'#f9c94e','stroke-width':2.5}))rect.setAttribute(key,String(value));
   const text=document.createElementNS(ns,'text');
   for(const [key,value] of Object.entries({x,y:y-9,'text-anchor':'middle','font-size':14,'font-weight':900,fill:'#fff9de',stroke:'none','font-family':'sans-serif'}))text.setAttribute(key,String(value));
   text.textContent=label;cue.append(rect,text);svg.append(cue);
  }
  let motionAsked=false,lastShake=0,lastAccel=null;
  function askMotion(){
   if(motionAsked)return;motionAsked=true;
   const Motion=root.DeviceMotionEvent;
   try{if(Motion&&typeof Motion.requestPermission==='function')Motion.requestPermission().catch(()=>{});}catch(_){}
  }
  function motion(event){
   if(ready||winning||stage()?.mode!=='shake')return;
   const a=event.accelerationIncludingGravity||event.acceleration;if(!a||a.x==null)return;
   const now=Date.now();
   if(lastAccel){
    const jolt=Math.abs(a.x-lastAccel.x)+Math.abs((a.y||0)-lastAccel.y)+Math.abs((a.z||0)-lastAccel.z);
    if(jolt>24&&now-lastShake>380){lastShake=now;call(onInteract);advance();}
   }
   lastAccel={x:a.x,y:a.y||0,z:a.z||0};
  }
  if(typeof root.addEventListener==='function')root.addEventListener('devicemotion',motion);
  function releaseGesture(){
   if(gesture){try{gesture.target.releasePointerCapture(gesture.id);}catch(_){}gesture.target.style.transform='';gesture=null;}
   board.classList.remove('mechanism-dragging');
  }
  function reset(){
   releaseGesture();for(const id of timers)clearTimeout(id);timers.clear();
   suppressClickUntil=0;winning=false;board.classList.remove('mechanism-reveal','mechanism-winning','mechanism-dragging');
  }
  function mount(n,{revealed=false}={}){reset();index=n;stageIndex=0;hits=0;ready=revealed;draw();}
  function reveal(){
   if(ready||winning)return;
   const before=host.querySelector('svg.mech-photo .mech-photo-img')?.getAttribute('href');
   ready=true;releaseGesture();draw();board.classList.add('mechanism-reveal');
   // Cross-fade: the "before" picture melts away on top of the solved illustration.
   const after=host.querySelector('svg.scene-illustration');
   if(before&&after){
    const fade=document.createElementNS('http://www.w3.org/2000/svg','image');
    for(const [k,v] of Object.entries({...PHOTO_BOX,href:before,preserveAspectRatio:'xMidYMid meet',class:'mech-photo-fadeout','pointer-events':'none','aria-hidden':'true'}))fade.setAttribute(k,String(v));
    after.append(fade);later(()=>fade.remove(),950);
   }
   call(onCue,definition()?.revealCue||'clang');
   call(onBubble,definition()?.revealMessage||'原來，線索一直在裡面。');
   call(onReveal,definition());later(()=>board.classList.remove('mechanism-reveal'),1000);
  }
  function advance(){
   if(ready||winning)return;
   const step=stage();call(onInteract);call(onCue,step.mode==='tap'&&hits+1<(step.count||1)?'crack':step.cue||'tap');hits++;
   const svg=host.querySelector('svg');
   if(svg){for(let n=0;n<4;n++)svg.classList.remove('mech-hit-'+n);svg.classList.add('mech-hit-'+Math.min(hits,3));}
   progress(svg,hits);
   board.dataset.hits=String(hits);
   if(hits<Math.max(1,step.count||1)){
    status.textContent='機關 '+(stageIndex+1)+' / '+definition().stages.length+' · '+step.instruction+' ['+hits+'/'+step.count+']';
    board.classList.remove('mechanism-bump');void board.offsetWidth;board.classList.add('mechanism-bump');return;
   }
   stageIndex++;hits=0;
   if(stageIndex>=definition().stages.length)reveal();
   else{
    draw();board.classList.remove('mechanism-bump');void board.offsetWidth;board.classList.add('mechanism-bump');
    call(onBubble,stage().instruction);
   }
  }
  function assist(){
   if(ready||winning)return;const step=stage();
   if(step.mode==='drag')hits=Math.max(0,(step.count||1)-1);
   advance();
  }
  function click(event){
   if(ready||winning||Date.now()<suppressClickUntil)return;
   const decoy=event.target.closest('[data-decoy]');
   if(decoy){call(onInteract);call(onCue,'pop');call(onBubble,decoy.getAttribute('aria-label')||'這個看起來很重要，但它只是來上班的。');return;}
   const target=event.target.closest('[data-mech]');
   if(!target||target.dataset.mech!==stage()?.target)return;
   if(stage().mode==='drag'){call(onInteract);call(onBubble,'拖到圖上的目標位置；也可以按下方組合按鈕。');return;}
   advance();
  }
  function key(event){
   if(ready||winning||!['Enter',' '].includes(event.key))return;
   const target=event.target.closest('[data-mech]');
   if(!target||target.dataset.mech!==stage()?.target)return;
   event.preventDefault();assist();
  }
  function down(event){
   if(ready||winning||event.button>0||gesture||event.isPrimary===false)return;
   const step=stage(),target=event.target.closest('[data-mech]');
   if(!target||target.dataset.mech!==step?.target||step.mode==='tap')return;
   if(step.mode==='shake')askMotion();
   call(onInteract);
   gesture={target,id:event.pointerId,x:event.clientX,y:event.clientY,lastX:event.clientX,direction:0,reversals:0,travel:0,moved:false};
   try{target.setPointerCapture(event.pointerId);}catch(_){}
   board.classList.add('mechanism-dragging');
  }
  function move(event){
   if(!gesture||gesture.id!==event.pointerId)return;
   const g=gesture,dx=event.clientX-g.x,dy=event.clientY-g.y,delta=event.clientX-g.lastX;
   if(Math.abs(dx)+Math.abs(dy)>8)g.moved=true;
   g.lastX=event.clientX;g.travel+=Math.abs(delta);
   if(Math.abs(delta)>5){const dir=Math.sign(delta);if(g.direction&&dir!==g.direction)g.reversals++;g.direction=dir;}
   const svg=host.querySelector('svg'),rect=svg?.getBoundingClientRect();
   const scale=rect?.width?480/rect.width:1;
   g.target.style.transform='translate('+Math.max(-200,Math.min(200,dx*scale))+'px,'+Math.max(-150,Math.min(150,dy*scale))+'px)';
   if(stage()?.mode==='shake'&&g.reversals>=2&&g.travel>70){
    g.reversals=0;g.travel=0;suppressClickUntil=Date.now()+350;
    const before=stageIndex;advance();
    if(stageIndex!==before||ready)releaseGesture();
   }
  }
  function end(event){
   if(!gesture||gesture.id!==event.pointerId)return;
   const g=gesture,step=stage(),moved=g.moved;
   if(step?.mode==='drag'&&moved){
    const drop=host.querySelector('[data-drop="'+step.drop+'"]'),rect=drop?.getBoundingClientRect();
    const inside=rect&&event.clientX>=rect.left-12&&event.clientX<=rect.right+12&&event.clientY>=rect.top-12&&event.clientY<=rect.bottom+12;
    releaseGesture();suppressClickUntil=Date.now()+350;
    if(inside)advance();else{call(onCue,'pop');call(onBubble,'差一點。把它拖到虛線／標記的目標裡。');}
   }else{releaseGesture();if(moved)suppressClickUntil=Date.now()+350;}
  }
  function cancelled(){releaseGesture();suppressClickUntil=Date.now()+350;}
  function win(){
   reset();ready=true;winning=true;
   ensureChrome();helper.hidden=true;status.textContent='BINGO! 現在請欣賞兩秒鐘的胡鬧。';
   const before=host.querySelector('svg.scene-illustration:not(.scene-win) .illustration-art')?.getAttribute('href');
   if(typeof root.KittingArt?.winIllustration==='function'&&root.KittingArt.winUrl(index)){
    // Stage three: the hand-drawn BINGO gag picture, cross-fading out of the clue picture.
    host.innerHTML=root.KittingArt.winIllustration(index);
    const after=host.querySelector('svg');
    if(before&&after){
     const fade=document.createElementNS('http://www.w3.org/2000/svg','image');
     for(const [k,v] of Object.entries({...PHOTO_BOX,href:before,preserveAspectRatio:'xMidYMid meet',class:'mech-photo-fadeout','pointer-events':'none','aria-hidden':'true'}))fade.setAttribute(k,String(v));
     after.append(fade);later(()=>fade.remove(),950);
    }
   }else{host.innerHTML=retroSvg(definition()?.winSvg||root.KittingArt.scene(index));shade(host.querySelector('svg'));}
   board.classList.add('mechanism-winning','mechanism-ready');
  }
  const listeners=[['click',click],['keydown',key],['pointerdown',down],['pointermove',move],['pointerup',end],['pointercancel',cancelled]];
  for(const [name,fn] of listeners)host.addEventListener(name,fn);
  function destroy(){reset();destroyed=true;if(typeof root.removeEventListener==='function')root.removeEventListener('devicemotion',motion);for(const [name,fn] of listeners)host.removeEventListener(name,fn);helper?.remove();status?.remove();}
  return {mount,reveal,win,reset,destroy,get ready(){return ready;},get stage(){return stageIndex;},get hits(){return hits;},get definition(){return definition();}};
 }
 root.KittingMechanisms={create};
})(window);
