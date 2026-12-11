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
    board.classList.remove('mechanism-drag-stage');
    host.innerHTML=typeof root.KittingArt.illustration==='function'?root.KittingArt.illustration(index):root.KittingArt.scene(index);
    status.textContent='機關拆開了。現在，把荒謬翻成英文。';helper.hidden=true;return;
   }
   const step=stage();
   if(!step){ready=true;draw();return;}
   host.innerHTML=retroSvg(step.svg);
   photoStage(host.querySelector('svg'),step);
   board.dataset.stage=String(stageIndex);board.dataset.hits=String(hits);
   board.classList.toggle('mechanism-drag-stage',step.mode==='drag');
   for(const target of host.querySelectorAll('[data-mech]')){
    if(typeof target.getBBox!=='function')continue;
    try{const box=target.getBBox(),hit=document.createElementNS('http://www.w3.org/2000/svg','rect'),pad=step.mode==='drag'?10:0;
     const MIN=step.mode==='drag'?72:1,hw=Math.max(MIN,box.width+pad*2),hh=Math.max(MIN,box.height+pad*2);
     for(const [key,value] of Object.entries({x:box.x+box.width/2-hw/2,y:box.y+box.height/2-hh/2,width:hw,height:hh,fill:'transparent',stroke:'none','pointer-events':'all','aria-hidden':'true'}))hit.setAttribute(key,String(value));
     target.insertBefore(hit,target.firstChild);
    }catch(_){}
   }
   const svg=host.querySelector('svg');if(svg)svg.classList.add('mech-hit-'+Math.min(hits,3));
   shade(svg);addCue(svg,step);addAction(svg,step);
   status.textContent='機關 '+(stageIndex+1)+' / '+def.stages.length+' · '+step.instruction+(step.count>1?' ['+hits+'/'+step.count+']':'');
   helper.hidden=false;
   helper.textContent=step.mode==='tap'?'不方便點？點這裡也可以敲':step.mode==='shake'?'不方便甩或搖？點這裡連敲':'不方便拖？點這裡完成組合';
  }
  // Picture mode: the level's hand-drawn mech-NN.png (transparent) replaces the flat vector art.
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
   if(drag){for(const zone of svg.querySelectorAll('[data-drop]'))dropRing(svg,zone);for(const prop of svg.querySelectorAll('[data-mech]'))sticker(svg,prop,step);}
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
  const NS='http://www.w3.org/2000/svg';
  const make=(tag,attrs,parent)=>{const el=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs||{}))el.setAttribute(k,String(v));if(parent)parent.append(el);return el;};
  const bboxOf=el=>{try{const b=typeof el.getBBox==='function'?el.getBBox():null;return b&&b.width?b:null;}catch(_){return null;}};
  const CJK=/[\u3400-\u9fff]/;
  // Drop zone: the original element stays (invisible) so the drop test is unchanged; on top of
  // the picture we ink a hand-drawn target ring with an italic "drop here" slip. It swells and
  // its ink thickens while a dragged prop is close (see move()).
  function dropRing(svg,zone){
   const box=bboxOf(zone);zone.setAttribute('opacity','0');if(!box)return;
   const cx=box.x+box.width/2,cy=box.y+box.height/2;
   // Capped so a big drop zone never buries the picture (the drop test still uses the whole zone),
   // and kept inside the board with room for its ticks and halo.
   const rx=Math.max(26,Math.min(70,box.width/2,cx-14,466-cx)),ry=Math.max(18,Math.min(58,box.height/2,cy-46,336-cy));
   const ring=make('g',{class:'mech-drop-marker','pointer-events':'none','aria-hidden':'true'});
   if(zone.getAttribute('transform'))ring.setAttribute('transform',zone.getAttribute('transform'));
   const body=make('g',{class:'drop-ring'},ring);
   make('ellipse',{cx,cy,rx,ry,class:'drop-ring-fill'},body);
   make('ellipse',{cx,cy,rx,ry,class:'drop-ring-halo'},body);
   make('ellipse',{cx:cx+1.5,cy:cy-1,rx:rx*.64,ry:ry*.64,class:'drop-ring-halo drop-ring-halo-inner'},body);
   make('ellipse',{cx,cy,rx,ry,class:'drop-ring-outer'},body);
   make('ellipse',{cx:cx+1.5,cy:cy-1,rx:rx*.64,ry:ry*.64,class:'drop-ring-inner'},body);
   const tick=(x1,y1,x2,y2)=>{const d='M'+x1+' '+y1+'L'+x2+' '+y2;make('path',{d,class:'drop-ring-halo'},body);make('path',{d,class:'drop-ring-tick'},body);};
   tick(cx,cy-ry-9,cx,cy-ry+5);tick(cx,cy+ry-5,cx,cy+ry+9);tick(cx-rx-9,cy,cx-rx+5,cy);tick(cx+rx-5,cy,cx+rx+9,cy);
   make('circle',{cx,cy,r:3.2,class:'drop-ring-dot'},body);
   // Italic slip under the ring (above it if the ring sits low on the board).
   const below=cy+ry+12<318,sy=below?cy+ry+12:cy-ry-30;
   const slipText='DROP HERE · 放這裡',sw=Math.round(textWidth(slipText,10.5)*1.12+18),sx=Math.min(476-sw,Math.max(4,cx-sw/2));
   const slip=make('g',{class:'drop-slip'},ring);
   make('rect',{x:sx+2.5,y:sy+3,width:sw,height:19,rx:2,class:'drop-slip-shadow'},slip);
   make('rect',{x:sx,y:sy,width:sw,height:19,rx:2,class:'drop-slip-paper',transform:'rotate(-3 '+cx+' '+(sy+9)+')'},slip);
   const t=make('text',{x:sx+sw/2,y:sy+13.5,'text-anchor':'middle',class:'drop-slip-text',transform:'rotate(-3 '+cx+' '+(sy+9)+')'},slip);t.textContent=slipText;
   zone.after(ring);
  }
  // Draggable prop: drop translucent "card" plates behind it, move its caption into the cue tag,
  // and wrap its art in a body that sways gently until it is grabbed. The drag transform stays on
  // the [data-mech] element itself, so the CSS sway never fights the pointer.
  function sticker(svg,prop,step){
   const box=bboxOf(prop);
   if(box)for(const el of prop.querySelectorAll('rect,ellipse,circle,path,polygon')){
    const op=Number(el.getAttribute('opacity')||el.getAttribute('fill-opacity')||1),b=bboxOf(el);
    if(b&&(op<.5||el.getAttribute('stroke-dasharray'))&&b.width*b.height>=box.width*box.height*.5)el.setAttribute('display','none');
   }
   const names=[];
   for(const text of prop.querySelectorAll('text'))if(CJK.test(text.textContent||'')){names.push(text.textContent.trim());text.setAttribute('display','none');}
   if(names.length&&!svg.dataset.propName)svg.dataset.propName=names[0];
   const body=make('g',{class:'sticker-body'});for(const child of [...prop.childNodes])body.append(child);prop.append(body);
   prop.classList.add('mech-sticker');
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
  // A breathing typewriter tag with a hand-inked arrow pointing at the active target, so players
  // notice the picture is interactive before guessing blind. It hides once they interact.
  const CUE_LABELS={tap:'TAP · 點我',drag:'DRAG · 拖曳我',shake:'SHAKE · 左右甩（或搖手機）'};
  const EMOJI=/[\u{1F000}-\u{1FAFF}\u{2190}-\u{21FF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\uFE0F]/gu;
  const textWidth=(str,size)=>[...str].reduce((w,ch)=>w+(/[\u2e80-\uffff]/.test(ch)?size*1.02:size*.62),0);
  function addCue(svg,step){
   const target=svg&&svg.querySelector('[data-mech="'+step.target+'"]');
   const box=target&&bboxOf(target);if(!box)return;
   let label=String(step.cueLabel||CUE_LABELS[step.mode]||CUE_LABELS.tap).replace(EMOJI,'').trim();
   if(step.mode==='drag'&&svg.dataset.propName)label='DRAG · '+svg.dataset.propName;
   const size=12,width=Math.round(textWidth(label,size)+30),height=24;
   // The EVIDENCE strip runs along the top ~34 units of the board: the tag always sits below it.
   const x=Math.min(480-width/2-8,Math.max(width/2+8,box.x+box.width/2));let y=Math.max(height+42,box.y-18);
   // Never sit on a drop ring: flip below the target instead.
   const zones=[...svg.querySelectorAll('.mech-drop-marker')].map(bboxOf).filter(Boolean);
   const covers=yy=>zones.some(z=>x-width/2<z.x+z.width&&z.x<x+width/2&&yy-height<z.y+z.height&&z.y<yy);
   let up=true;if(covers(y)){const below=Math.min(338,box.y+box.height+height+18);if(!covers(below)){y=below;up=false;}}
   const cue=make('g',{class:'mech-cue','aria-hidden':'true','pointer-events':'none'});
   const tag=make('g',{class:'cue-tag',transform:'rotate(-2.5 '+x+' '+(y-height/2)+')'},cue);
   make('rect',{x:x-width/2+3,y:y-height+3.5,width,height,rx:2.5,class:'cue-tag-shadow'},tag);
   make('rect',{x:x-width/2,y:y-height,width,height,rx:2.5,class:'cue-tag-paper'},tag);
   make('circle',{cx:x-width/2+9,cy:y-height/2,r:3,class:'cue-tag-hole'},tag);
   const t=make('text',{x:x+5,y:y-height/2+4.3,'text-anchor':'middle',class:'cue-tag-text'},tag);t.textContent=label;
   // Hand-drawn arrow from the tag to the target edge (skipped when the tag already touches it).
   const tipY=up?Math.max(y+4,box.y-3):Math.min(y-height-4,box.y+box.height+3),fromY=up?y+3:y-height-3;
   if(Math.abs(tipY-fromY)>7){const bend=x+(x>240?-14:14);
    make('path',{d:'M'+(x-4)+' '+fromY+'Q'+bend+' '+((fromY+tipY)/2)+' '+x+' '+tipY,class:'cue-arrow'},cue);
    const d=up?-1:1;make('path',{d:'M'+(x-5)+' '+(tipY+6*d)+'L'+x+' '+tipY+'L'+(x+5.5)+' '+(tipY+5*d),class:'cue-arrow'},cue);}
   svg.append(cue);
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
   for(const ring of host.querySelectorAll('.mech-drop-marker.near'))ring.classList.remove('near');
   board.classList.remove('mechanism-dragging');
  }
  function reset(){
   releaseGesture();for(const id of timers)clearTimeout(id);timers.clear();
   suppressClickUntil=0;winning=false;board.classList.remove('mechanism-reveal','mechanism-winning','mechanism-dragging','mechanism-drag-stage');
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
   if(stage()?.mode==='drag'){const zone=host.querySelector('[data-drop="'+stage().drop+'"]'),r=zone?.getBoundingClientRect(),near=!!r&&event.clientX>=r.left-40&&event.clientX<=r.right+40&&event.clientY>=r.top-40&&event.clientY<=r.bottom+40;for(const ring of host.querySelectorAll('.mech-drop-marker'))ring.classList.toggle('near',near);}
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
