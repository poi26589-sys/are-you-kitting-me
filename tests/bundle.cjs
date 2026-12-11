// Built-HTML smoke check: actual game modules, linkedom, fake platform APIs.
// This is not a browser layout, device-voice, or performance test.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {parseHTML}=require('linkedom');
let checks=0;const check=(v,label)=>{assert.ok(v,label);checks++;};
const html=fs.readFileSync('public/index.html','utf8');
check(!/__MASCOT__|__SCRIPT__|__STYLE__|__INITIAL_SCENE__/.test(html),'all build placeholders replaced');
const {document,Event,HTMLElement}=parseHTML(html),events=new Map(),timers=new Map(),storage=new Map();
let now=0,id=0,active=document.body;
Object.defineProperty(document,'activeElement',{get:()=>active,configurable:true});
HTMLElement.prototype.focus=function(){active=this;this.dispatchEvent(new Event('focus'));};
HTMLElement.prototype.blur=function(){if(active===this)active=document.body;};
HTMLElement.prototype.scrollIntoView=function(){};
const modal=document.getElementById('modal');
modal.showModal=function(){this.setAttribute('open','');};
modal.close=function(){this.removeAttribute('open');this.dispatchEvent(new Event('close'));};
const ctx={document,console,Event,performance:{now:()=>now},innerWidth:1280,innerHeight:900,
 setTimeout(fn,ms){const n=++id;timers.set(n,{fn,at:now+ms});return n;},clearTimeout(n){timers.delete(n);},setInterval(){},
 addEventListener(type,fn){if(!events.has(type))events.set(type,[]);events.get(type).push(fn);},
 matchMedia:()=>({matches:false}),
 localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},
 SpeechSynthesisUtterance:class{constructor(text){this.text=text;}},
 speechSynthesis:{cancel(){},getVoices:()=>[{name:'Microsoft Zhiwei',lang:'zh-TW'},{name:'Microsoft HsiaoChen Online (Natural) - Chinese (Taiwan)',lang:'zh-TW'}],speak(line){spoken.push(line);line.onstart?.();line.onend?.();}}};
const spoken=[];
// Fixed prank tuning so this smoke test is deterministic (3rd-chat leak, every level armed).
ctx.KittingTestHooks={leakThreshold:3,retirePlan:Array(21).fill(true)};
ctx.window=ctx;vm.createContext(ctx);
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
vm.runInContext(script,ctx,{filename:'built-inline-game.js'});
const $=id=>document.getElementById(id);
const click=element=>element.dispatchEvent(new Event('click',{bubbles:true,cancelable:true}));
const submit=value=>{$('answer').value=value;const e=new Event('keydown',{bubbles:true,cancelable:true});Object.defineProperty(e,'key',{value:'Enter'});$('answer').dispatchEvent(e);};
function advance(ms){const target=now+ms;for(;;){let next=null;for(const [n,t]of timers)if(t.at<=target&&(!next||t.at<next.t.at))next={n,t};if(!next)break;timers.delete(next.n);now=next.t.at;next.t.fn();}now=target;}
check(ctx.Kitting.current===0&&ctx.KittingSceneDefs.length===21,'built game initializes all 21 real mechanism definitions');
check(document.querySelectorAll('.level-dot').length===21&&document.querySelector('#scene-art [data-mech]'),'real mechanism controller mounts interactive first scene');
const cat=document.querySelector('.editorial-art .blackcat-svg');
check(cat&&cat.dataset.pose==='lying','built sidebar mounts actual lazy black cat');
check(!document.querySelector('.cat-hotspot-nose'),'old orange-cat controller is not instantiated');
check(cat.closest('.blackcat-host')&&/.blackcat-host .blackcat-svg{cursor:pointer/.test(html),'built cat is marked clickable with a pointer cursor');
click(cat);check(!cat.classList.contains('blackcat-startled'),'single tap waits 250ms to rule out a double tap');
advance(250);check(cat.dataset.pose==='lying'&&!ctx.Kitting.run.started&&cat.classList.contains('blackcat-startled'),'real cat poke startles but stays lazy without starting puzzle timer');
advance(650);const scream=spoken.find(line=>line.text.includes('貓叫聲'));
check(ctx.Kitting.pranks.startled&&scream&&scream.text.includes('Piece of cake')&&$('sass-bubble').dataset.mood==='blush','real meow startles Miss Google into a shy answer leak');
check(scream.voice&&scream.voice.name.includes('HsiaoChen')&&scream.pitch>=1.15&&scream.pitch<=1.22&&scream.rate>=1.02&&scream.rate<=1.05,'real speech picks the natural female zh-TW voice with soft parameters');
advance(2000);const bubbleBefore=$('sass-bubble').textContent;click(cat);advance(650);const catThought=document.querySelector('.editorial-art .blackcat-thought');check(catThought&&catThought.textContent.includes('翻白眼')&&!$('sass-bubble').textContent.includes(ctx.KittingLevels[ctx.Kitting.current].answer)&&bubbleBefore.length>0,'real startle is limited to once per level; later clicks get an eye roll and a joke');
advance(2500);click(cat);advance(100);click(cat);advance(250);const thoughtBox=document.querySelector('.editorial-art .blackcat-thought');
check(cat.classList.contains('blackcat-peeking')&&!thoughtBox.hidden&&thoughtBox.textContent.includes('『P』'),'real double tap peeks the first letter in the cat thought bubble');
check($('sass-bubble').textContent.includes('不准洩漏機密'),'real peek makes Miss Google scold the cat');
advance(2500);for(let n=0;n<4;n++){click(cat);advance(60);}
check(cat.classList.contains('blackcat-purring')&&!cat.classList.contains('blackcat-peeking')&&!cat.classList.contains('blackcat-startled'),'real four quick taps purr without also poking or peeking');
advance(3000);
submit('hello');submit('中文亂打');submit('???');
check(ctx.Kitting.pranks.guard===1&&ctx.Kitting.run.mistakes===3&&cat.dataset.pose==='lying','real dialogue leaks third chat without waking actual mascot');
check($('sass-bubble').dataset.mood==='blush','real speech callbacks synchronize pink shy bubble');
advance(25000);check(ctx.Kitting.pranks.buttonAway&&$('submit-answer').classList.contains('button-retired'),'real effective clock retires actual submit at25s');
submit('MISS GOOGLE is so BEAUTIFUL');check(!ctx.Kitting.pranks.buttonAway&&$('answer').value===''&&ctx.Kitting.run.mistakes===3,'actual Enter summons without adding mistakes');
submit('I love you Miss Google');check($('letters').hidden&&document.querySelectorAll('.letter-word').length===0&&$('miss-google').dataset.face==='shy','actual love command is a shy easter egg without letters');
submit('Piece of cake');check(cat.dataset.pose==='standing'&&document.querySelectorAll('.kfx-confetti-piece').length===72,'real victory wakes cat and creates bounded fullscreen confetti immediately');
check(document.querySelector('.mechanism-winning')&&!modal.hasAttribute('open'),'actual staged scene begins two-second gag before card');
advance(1999);check(cat.dataset.pose==='standing'&&!modal.hasAttribute('open'),'actual mascot and card wait full2s');
advance(1);check(cat.dataset.pose==='standing'&&modal.hasAttribute('open')&&$('modal-title').textContent==='Piece of cake','mascot keeps cheering while the answer card is open');
click(document.querySelector('[data-action="next"]'));
check(cat.dataset.pose==='lying'&&cat.classList.contains('blackcat-flopping'),'next level flops the cheering cat back down');check(ctx.Kitting.current===1&&!ctx.Kitting.pranks.lettersUnlocked&&$('letters').hidden,'real next-level transition re-locks letters and remounts scene');
submit('asdf');submit('你很可愛');submit('wtf');check(ctx.Kitting.pranks.guard===2,'actual cross-level guarded dialogue retains its memory');
console.log(`PASS ${checks} built-HTML real-module DOM smoke checks (not a browser)`);
