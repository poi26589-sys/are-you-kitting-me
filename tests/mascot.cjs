const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {parseHTML}=require('linkedom');
let checks=0;
const check=(value,label)=>{assert.ok(value,label);checks++;};
const {document,Event,HTMLElement}=parseHTML('<html><body><aside><div id="cat" class="editorial-art"><span class="speech-sticker">KEEP THIS</span><svg aria-hidden="true" viewBox="0 0 100 100"><circle cx="50" cy="50" r="20"/></svg><span class="doodle-star">✳</span></div></aside></body></html>');
const timers=new Map();let timerId=0;let now=0;let cues=[];let bubbles=[];let meows=0;
const ctx={document,console,setTimeout(fn,ms){const id=++timerId;timers.set(id,{fn,ms,at:now+ms});return id;},clearTimeout(id){timers.delete(id);},matchMedia:()=>({matches:false})};
ctx.window=ctx;vm.createContext(ctx);vm.runInContext(fs.readFileSync('src/mascot.js','utf8'),ctx);
const buildCtx={window:{}};vm.createContext(buildCtx);vm.runInContext(fs.readFileSync('src/mascot.js','utf8'),buildCtx);
const staticSvg=buildCtx.window.KittingMascot.svg();
check(typeof staticSvg==='string'&&staticSvg.startsWith('<svg')&&staticSvg.endsWith('</svg>'),'build-time export returns a complete inline SVG without DOM');
check(staticSvg.includes('blackcat-lazy-pose')&&staticSvg.includes('blackcat-upright-pose')&&(staticSvg.match(/blackcat-paw-raised/g)||[]).length===2,'build-time SVG contains lazy and standing poses with both raised paws');
function advance(ms){const target=now+ms;while(true){let next=null;for(const [id,item] of timers){if(item.at<=target&&(!next||item.at<next.item.at))next={id,item};}if(!next)break;timers.delete(next.id);now=next.item.at;next.item.fn();}now=target;}
const host=document.getElementById('cat');const sticker=host.querySelector('.speech-sticker');const doodle=host.querySelector('.doodle-star');
const mascot=ctx.KittingMascot.create({host,onCue:name=>cues.push(name),onBubble:text=>bubbles.push(text),onMeow:()=>meows++});
const svg=host.querySelector('svg');
check(svg!==null&&svg!==host.querySelector('svg[aria-hidden="true"]'),'create replaces only the original SVG');
check(host.querySelector('.speech-sticker')===sticker&&host.querySelector('.doodle-star')===doodle,'sticker and other host content stay intact');
check(svg.classList.contains('blackcat-svg')&&svg.classList.contains('blackcat-lazy'),'initial mascot is the lazy pose');
check(svg.getAttribute('data-pose')==='lying'&&svg.querySelector('.blackcat-lazy-pose'),'initial pose lies horizontally');
check(svg.querySelector('.blackcat-body').getAttribute('fill')==='#070807'&&svg.querySelectorAll('[fill="#070807"]').length>=5,'mascot body is pitch black');
check(svg.querySelectorAll('.blackcat-eye').length===1&&svg.querySelector('.blackcat-eye-lid'),'lazy face has half-lidded eyes');
check(svg.querySelectorAll('.blackcat-confetti-piece').length===12&&svg.querySelector('.blackcat-ground'),'bounded inline SVG confetti and a pale ground are present');
check(cues.length===0&&bubbles.length===0,'startup emits no cue or bubble');
mascot.poke();check(bubbles.length===1&&bubbles[0].includes('喵')&&!svg.classList.contains('blackcat-celebrating'),'poke gives a startled meow subtitle');check(cues.length===1&&cues[0]==='meow'&&meows===1,'poke emits exactly one meow cue and notifies the game');check(svg.getAttribute('data-pose')==='lying'&&svg.classList.contains('blackcat-startled'),'startled cat hops but stays lying');advance(850);check(!svg.classList.contains('blackcat-startled')&&!svg.classList.contains('blackcat-poked'),'startle animation cleans itself up');cues=[];
mascot.win();check(svg.classList.contains('blackcat-celebrating')&&svg.getAttribute('data-pose')==='standing','win immediately enters celebration');check(svg.querySelectorAll('.blackcat-paw-raised').length===2,'celebration raises both paws');check(cues.length===0,'win waits before the flop cue');advance(10000);check(cues.length===0&&svg.classList.contains('blackcat-celebrating'),'cat keeps cheering for the whole victory, not just two seconds');
const bubbleEl=()=>host.querySelector('.blackcat-thought');mascot.eyeRoll('joke');check(bubbleEl().textContent==='joke'&&!svg.classList.contains('blackcat-eyeroll')&&svg.classList.contains('blackcat-celebrating'),'clicking a cheering cat shows the joke without interrupting the dance');
mascot.reset();check(cues.length===1&&cues[0]==='cat-flop','next level flops the cat back down with exactly the cat-flop cue');check(svg.classList.contains('blackcat-lazy')&&!svg.classList.contains('blackcat-celebrating')&&svg.classList.contains('blackcat-flopping')&&svg.getAttribute('data-pose')==='lying','cat lies back down on reset');advance(340);check(!svg.classList.contains('blackcat-flopping'),'thud animation cleans itself up');
mascot.eyeRoll('another joke');check(svg.classList.contains('blackcat-eyeroll')&&bubbleEl().textContent==='another joke'&&!bubbleEl().hidden,'lying cat rolls its eyes and tells the joke');advance(1500);check(!svg.classList.contains('blackcat-eyeroll'),'eye roll ends on its own');
mascot.poke();check(svg.classList.contains('blackcat-poked'),'poke marks only its transient subtitle state');mascot.reset();check(cues.length===2&&cues[1]==='meow'&&!svg.classList.contains('blackcat-startled')&&svg.classList.contains('blackcat-lazy')&&!svg.classList.contains('blackcat-poked')&&!svg.classList.contains('blackcat-flopping'),'reset clears poked and flop classes without a cue');advance(2000);
mascot.win();check(timers.size>0,'win owns a cleanup-safe timer');mascot.destroy();check(timers.size===0&&host.querySelector('svg')===host.querySelector('svg[aria-hidden="true"]'),'destroy clears timers and restores the original SVG');check(host.querySelector('.speech-sticker')===sticker&&host.classList.contains('blackcat-host')===false,'destroy preserves siblings and removes its host marker');mascot.win();mascot.poke();advance(3000);check(cues.length===2&&bubbles.length===2&&meows===2,'destroy makes later API calls harmless');
// Gesture classifier: single / double / four-tap purr, plus idle yawn.
{
 let ev=[];const boings=[];const cat2=ctx.KittingMascot.create({host,now:()=>now,onCue:name=>name==='boing'?boings.push(now):ev.push('cue:'+name),onRage:line=>ev.push('rage:'+line),onBubble:()=>{},onMeow:()=>ev.push('single'),onPeek:()=>ev.push('double'),onPurr:()=>ev.push('purr')});
 const svg2=host.querySelector('svg.blackcat-svg');const thought=host.querySelector('.blackcat-thought');
 check(svg2&&thought&&thought.hidden,'second mascot mounts with a hidden thought bubble');
 check(svg2.querySelector('.blackcat-yawn-mouth')&&svg2.querySelector('.blackcat-happy-eyes')&&svg2.querySelector('.blackcat-smile')&&svg2.querySelectorAll('.blackcat-heart').length===4,'expression layers and four hearts exist');
 cat2.tap();check(ev.length===0,'single tap is not resolved immediately');advance(249);check(ev.length===0,'still waiting at 249ms');
 advance(1);check(ev.join()==='cue:meow,single'&&svg2.classList.contains('blackcat-startled'),'single tap resolves at 250ms as a meow poke');
 ev=[];advance(2100);
 cat2.tap();advance(120);cat2.tap();advance(249);check(ev.length===0,'double tap waits for the burst to settle');
 advance(1);check(ev.join()==='double'&&svg2.classList.contains('blackcat-peeking'),'two taps within 250ms are a double tap (peek), not a poke');
 advance(1600);check(!svg2.classList.contains('blackcat-peeking'),'peek tilt cleans itself up');
 ev=[];advance(2100);
 cat2.tap();advance(80);cat2.tap();advance(80);cat2.tap();advance(80);cat2.tap();
 check(ev.join()==='purr,cue:purr'||ev.join()==='cue:purr,purr','four quick taps purr immediately');advance(1000);check(ev.length===2,'purr cancels the pending single/double resolution');
 check(svg2.classList.contains('blackcat-purring'),'purring shows the happy belly-up expression');advance(800);check(!svg2.classList.contains('blackcat-purring'),'purr expression lasts ~1.8s');
 ev=[];advance(2100);
 cat2.tap();advance(400);cat2.tap();advance(400);cat2.tap();advance(400);cat2.tap();
 check(ev.filter(e=>e==='single').length===3&&ev.includes('purr'),'four slower taps within 2s: three pokes then a purr');
 ev=[];advance(2100);
 cat2.tap();advance(700);cat2.tap();advance(700);cat2.tap();advance(700);cat2.tap();advance(300);
 check(!ev.includes('purr'),'four taps spread over more than 2s do not purr');
 // Rubber-hose reaction on every tap; 5+ taps inside 3s is a full meltdown.
 ev=[];advance(3100);boings.length=0;
 cat2.tap();check(boings.length===1&&svg2.classList.contains('blackcat-boing')&&svg2.classList.contains('blackcat-shock-face'),'a tap springs right away: boing cue, squash-and-stretch and the startled drawing');
 check(svg2.querySelector('image.blackcat-art-shocked')?.getAttribute('href')==='images/cat-shocked.png','startled drawing is in the lying pose');
 check(host.querySelectorAll('.blackcat-fx').length>=2,'surprise symbols burst out');
 advance(899);check(svg2.classList.contains('blackcat-shock-face'),'startled face holds ~0.9s');advance(1);check(!svg2.classList.contains('blackcat-shock-face')&&!svg2.classList.contains('blackcat-boing'),'then the cat flops back to the idle drawing');
 advance(100);check(host.querySelectorAll('.blackcat-fx').length===0,'symbols clean themselves up');
 check(ctx.KittingMascot.tsundere.includes(thought.textContent),'a poke shows a tsundere thought line');
 ev=[];advance(3100);
 for(let i=0;i<4;i++){cat2.tap();advance(800);}
 check(!ev.some(e=>e.startsWith('rage:')),'taps with pauses over 0.7s never add up to a meltdown');
 ev=[];advance(3100);
 for(let i=0;i<5;i++){cat2.tap();advance(200);}
 check(ev.includes('rage:'+ctx.KittingMascot.rageLine)&&ev.includes('cue:hiss'),'five taps within 3s trigger the meltdown with a hiss');
 check(host.classList.contains('blackcat-rage-shake')&&svg2.classList.contains('blackcat-raging')&&host.querySelectorAll('.blackcat-fx-smoke').length>=3,'meltdown shakes the card and puffs black smoke');
 check(thought.textContent==='夠了沒！有這力氣還不去猜題！','meltdown line shows above the cat');
 const afterRage=ev.length;advance(400);check(ev.length===afterRage,'meltdown cancels the pending poke/peek');
 advance(1400);check(!host.classList.contains('blackcat-rage-shake')&&!svg2.classList.contains('blackcat-raging'),'meltdown settles after ~1.7s');
 ev=[];advance(3100);
 // Idle yawn after 12s with no activity; any activity interrupts it.
 ev=[];cat2.activity();advance(11999);check(!svg2.classList.contains('blackcat-yawning'),'no yawn before 12s of inactivity');
 advance(1);check(svg2.classList.contains('blackcat-yawning')&&!thought.hidden&&['呼啊～好睏...','人類想太久了吧...','ZZZ...'].includes(thought.textContent),'12s idle plays a yawn with a sleepy thought');
 check(ev.length===0,'yawning is silent');
 advance(2500);check(!svg2.classList.contains('blackcat-yawning')&&thought.hidden,'yawn lasts 2.5s');
 const firstLine=thought.textContent;advance(12000);check(svg2.classList.contains('blackcat-yawning')&&thought.textContent!==firstLine,'next yawn rotates to a different line');
 cat2.activity();check(!svg2.classList.contains('blackcat-yawning')&&thought.hidden,'any activity stops the yawn immediately');
 advance(6000);cat2.activity();advance(6000);check(!svg2.classList.contains('blackcat-yawning'),'activity restarts the 12s countdown');
 cat2.think('hello',1000);check(thought.textContent==='hello'&&!thought.hidden,'think shows a custom thought');advance(1000);check(thought.hidden,'thought hides after its duration');
 cat2.destroy();check(timers.size===0&&!host.querySelector('.blackcat-thought'),'destroy clears gesture/idle timers and removes the thought bubble');
}
const css=fs.readFileSync('src/mascot.css','utf8');check(/\.editorial-art>svg\{[\s\S]*width:92%;[\s\S]*left:4%;[\s\S]*height:auto;[\s\S]*max-height:270px;[\s\S]*bottom:0;[\s\S]*transform:none;/.test(css),'responsive editorial SVG placement override is present');check(/blackcat-dance/.test(css)&&/blackcat-flop/.test(css)&&/\.blackcat-svg \.blackcat-confetti \.blackcat-confetti-piece/.test(css),'celebration dance, flop, and scoped confetti styles are present');check(/prefers-reduced-motion:reduce/.test(css)&&/blackcat-celebrating/.test(css),'reduced motion keeps a static celebration state for JS timer control');
check(/.blackcat-host .blackcat-svg{cursor:pointer/.test(css)&&/@keyframes blackcat-startle/.test(css),'clickable cat has a pointer cursor and startle animation');
check(/blackcat-yawning .blackcat-yawn-mouth{animation:blackcat-yawn 2.5s/.test(css)&&/blackcat-ear-twitch/.test(css)&&/blackcat-heart-float/.test(css)&&/blackcat-tilt/.test(css)&&/.blackcat-thought{position:absolute/.test(css),'yawn, ear twitch, hearts, tilt and thought bubble styles exist');
console.log('PASS '+checks+' black mascot DOM/timer assertions');
