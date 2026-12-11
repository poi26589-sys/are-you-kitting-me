// Non-browser DOM integration. linkedom is a locked development-only dependency.
// pnpm install --frozen-lockfile
// npm run check:integration
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {parseHTML}=require('linkedom');
let checks=0;function check(v,label){assert.ok(v,label);checks++;}
// Deterministic prank tuning: leak on the 3rd nonanswer and arm the 25s retirement on every level,
// unless a test passes its own hooks (hooks:null exercises the real random draws).
const N=21; // levels 1-10 idioms, 11-20 puns, 21 final boss
const FIXED_HOOKS={leakThreshold:3,retirePlan:Array(N).fill(true)};
function setup(saved=null,{denied=false,nativeDialog=true,hooks=FIXED_HOOKS,search=''}={}){
 const {document,Event,HTMLElement}=parseHTML(fs.readFileSync('src/index.html','utf8'));
 const map=new Map(saved?[['kitting-lite-v1',JSON.stringify(saved)]]:[]),timers=new Map(),events=new Map(),intervals=[];
 let now=0,id=0,active=document.body,spoken=0,audioCreated=0,activations=0;
 Object.defineProperty(document,'activeElement',{get:()=>active,configurable:true});
 HTMLElement.prototype.focus=function(){active=this;this.dispatchEvent(new Event('focus'));};
 HTMLElement.prototype.blur=function(){if(active===this)active=document.body;};
 HTMLElement.prototype.scrollIntoView=function(){};
 HTMLElement.prototype.select=function(){};
 const modal=document.getElementById('modal');
 if(nativeDialog){
  Object.defineProperty(modal,'open',{get(){return this.hasAttribute('open')}});
  modal.showModal=function(){this.setAttribute('open','')};modal.close=function(){this.removeAttribute('open');ctx.setTimeout(()=>this.dispatchEvent(new Event('close')),0)};
 }
 const cueLog=[];const audio={activate(){activations++;},configure(){},cue(name){cueLog.push(name);},duck(){},setPaused(){},destroy(){},status:'ready'};
 const speechLines=[],thoughts=[],mascotRef={},effectCalls={confetti:0,spit:0,cat:0,mascotWin:0,activity:0},effects={hasBeans:false,confetti(){effectCalls.confetti++;},spill(){this.hasBeans=true;},clearBeans(){this.hasBeans=false;},spit(){effectCalls.spit++;document.getElementById('answer').value='';},cat(){effectCalls.cat++;},reset(){this.hasBeans=false;}};
 const ctx={document,Event,console,performance:{now:()=>now},setTimeout(fn,ms){const n=++id;timers.set(n,{fn,ms});return n;},clearTimeout(n){timers.delete(n)},setInterval(fn){intervals.push(fn)},
  addEventListener(type,fn){if(!events.has(type))events.set(type,[]);events.get(type).push(fn)},
  KittingAudio:{create(){audioCreated++;return audio;}},
  KittingMascot:{create(options){mascotRef.options=options;const poke=()=>{effectCalls.cat++;options.onCue('meow');options.onMeow?.();};return {win(){effectCalls.mascotWin++;},reset(){},poke,tap:poke,think(text){thoughts.push(text);},eyeRoll(text){effectCalls.eyeRoll=(effectCalls.eyeRoll||0)+1;thoughts.push(text);},activity(){effectCalls.activity++;}};}},
  KittingEffects:{create(){return effects;}},KittingSceneDefs:Array.from({length:N},()=>({})),location:{search,href:'http://localhost:3000/'+search},URLSearchParams,URL,history:{replaced:null,replaceState(_s,_t,url){this.replaced=url;}},
  KittingMechanisms:{create(){return {mount(){},reset(){},win(){},ready:false,stage:0,hits:0};}},
  KittingShare:{release(){},prepare:()=>Promise.resolve({url:'blob:test',blob:{},filename:'score.png'}),nativeShare:()=>Promise.resolve('cancelled'),copy:()=>Promise.resolve(false),download:()=>true,text:()=> 'test-score'},
  SpeechSynthesisUtterance:class{constructor(text){this.text=text}},speechSynthesis:{cancel(){},getVoices:()=>[],speak(line){spoken++;speechLines.push({text:line.text,lang:line.lang,rate:line.rate,pitch:line.pitch});if(line.onstart)line.onstart();if(line.onend)line.onend();}},
  localStorage:{getItem(k){if(denied)throw Error('denied');return map.get(k)||null},setItem(k,v){if(denied)throw Error('denied');map.set(k,v)}}};
 if(hooks)ctx.KittingTestHooks=hooks;
 if(denied)Object.defineProperty(ctx,'speechSynthesis',{get(){throw Error('denied')}});
 ctx.window=ctx;vm.createContext(ctx);
 vm.runInContext(require('./levels-source.cjs'),ctx,{filename:'levels.json'});for(const source of ['core.js','art.js','run.js','dialogue.js','app.js'])vm.runInContext(fs.readFileSync('src/'+source,'utf8'),ctx,{filename:source});
 const $=x=>document.getElementById(x);
 const fire=(element,type)=>element.dispatchEvent(new Event(type,{bubbles:true,cancelable:true}));
 const click=selector=>{const el=document.querySelector(selector);assert.ok(el,'exists '+selector);fire(el,'click')};
 const flush=ms=>{for(const [n,t]of [...timers])if(t.ms===ms){timers.delete(n);t.fn();}};
 const submit=text=>{$('answer').value=text;fire($('answer-form'),'submit')};
 const lifecycle=type=>{for(const fn of events.get(type)||[])fn({persisted:false})};
 return {cueLog,ctx,document,$,click,fire,flush,submit,lifecycle,map,thoughts,cat:mascotRef,timerMs:()=>[...timers.values()].map(t=>t.ms),intervals,effects,effectCalls,speechLines,addTime:ms=>now+=ms,get spoken(){return spoken},get activations(){return activations},get audioCreated(){return audioCreated}};
}
(async()=>{
 const a=setup();check(a.ctx.Kitting.run.elapsedMs===0&&!a.ctx.Kitting.run.started&&a.activations===0,'boot does not start time or optional audio');
 a.fire(a.$('answer'),'focus');a.addTime(2000);check(a.ctx.Kitting.run.elapsedMs===2000,'first puzzle action starts timer');
 a.click('#collection-open');a.addTime(10000);check(a.ctx.Kitting.run.elapsedMs===2000,'collection reading excluded');
 a.click('[data-action="close"]');a.flush(0);a.addTime(1000);check(a.ctx.Kitting.run.elapsedMs===3000,'closing modal resumes');
 a.lifecycle('blur');a.addTime(5000);check(a.ctx.Kitting.run.elapsedMs===3000,'unfocused excluded');a.lifecycle('focus');
 a.submit('wrong');check(a.ctx.Kitting.run.attempts===1&&a.ctx.Kitting.run.mistakes===1,'wrong counted only once');
 check(a.ctx.KittingLevels.length===N,'level data holds '+N+' levels');
 for(let i=0;i<N;i++){
  a.addTime(1000);a.submit(a.ctx.KittingLevels[i].answer);a.flush(2000);
  check(a.document.querySelector('#modal-title').textContent===a.ctx.KittingLevels[i].answer,'correct example card '+i);
  a.addTime(3000);a.click('[data-action="next"]');a.flush(0);
 }
 await Promise.resolve();await Promise.resolve();
 check(a.ctx.Kitting.run.finished&&a.ctx.Kitting.run.solved.length===N,'all '+N+' freeze');
 const frozen=a.ctx.Kitting.run.elapsedMs;a.addTime(50000);check(a.ctx.Kitting.run.elapsedMs===frozen&&frozen===3000+N*1000,'animation reading and result time excluded');
 check(a.document.querySelector('#modal-title').textContent.includes('腦洞全開'),'new full result screen');
 check(a.document.querySelector('.boss-cert-title')?.textContent==='21 關全制霸：諧音梗之王'&&a.document.querySelectorAll('.boss-hearts span').length>0,'full run that beats the boss earns the 21-level certificate with falling hearts');
 check(a.document.querySelector('.editorial-art').classList.contains('boss-crowned'),'black cat wears the crown on the certificate');
 check(!a.$('download-score').disabled&&!a.$('score-image').hidden,'delayed previous close does not cancel new PNG');
 check(a.speechLines.filter(x=>x.lang==='en-US').length===N,'en-US speech invoked after all correct answers');
 check(a.speechLines.filter(x=>x.lang==='en-US').every((x,n)=>x.text.includes(a.ctx.KittingLevels[n].example)),'correct voice includes adult example, not just idiom');
 check(a.effectCalls.confetti===N+1,'every correct answer explodes confetti, plus one for the boss certificate');
 check(JSON.parse(a.map.get('kitting-lite-v1')).bestMs===3000+N*1000,'best committed at last answer');
 check(JSON.parse(a.map.get('kitting-lite-v1')).bestResult.total===N,'best result records its level total');
 const persisted=JSON.parse(a.map.get('kitting-lite-v1'));const restored=setup(persisted);
 a.click('[data-action="share"]');await Promise.resolve();check(a.$('toast').hidden,'cancelled share gives no success toast');
 a.click('[data-action="copy"]');await Promise.resolve();check(!a.$('manual-copy').hidden&&a.$('share-copy').value==='test-score','manual copy fallback visible');
 check(restored.ctx.Kitting.run.finished&&restored.ctx.Kitting.run.elapsedMs===frozen&&restored.$('answer').disabled,'reload preserves frozen run');
 restored.click('#result-open');await Promise.resolve();check(restored.document.querySelector('#modal-title').textContent.includes('腦洞全開'),'result reopens after reload');
 let resolveShare;restored.ctx.KittingShare.nativeShare=()=>new Promise(resolve=>{resolveShare=resolve});
 restored.click('[data-action="share"]');restored.click('[data-action="close"]');resolveShare('shared-text');await Promise.resolve();
 check(!restored.$('modal').open&&restored.$('toast').hidden,'closed result ignores deferred share before close event');
 restored.flush(0);restored.click('#result-open');await Promise.resolve();
 let resolveCopy;restored.ctx.KittingShare.copy=()=>new Promise(resolve=>{resolveCopy=resolve});
 restored.click('[data-action="copy"]');restored.click('[data-action="close"]');resolveCopy(false);await Promise.resolve();
 check(restored.$('manual-copy').hidden&&restored.$('toast').hidden,'closed result ignores deferred copy/focus before close event');
 a.click('[data-action="replay"]');a.flush(0);check(a.ctx.Kitting.run.elapsedMs===0&&a.ctx.Kitting.run.attempts===0&&a.ctx.Kitting.solved.length===N,'replay resets run only');
 check(!a.ctx.Kitting.run.started,'replay waits for first interaction');
 a.fire(a.$('answer'),'focus');a.addTime(1234);a.lifecycle('pagehide');
 const reloaded=setup(JSON.parse(a.map.get('kitting-lite-v1')));check(reloaded.ctx.Kitting.run.elapsedMs===1234&&!reloaded.$('answer').disabled,'partial round reload elapsed');
 const legacy=setup({version:1,current:9,solved:Array.from({length:10},(_,i)=>i),attempts:55,sound:false});
 check(legacy.ctx.Kitting.solved.length===10&&legacy.ctx.Kitting.run.solved.length===0,'old album not new timed run');
 legacy.addTime(1000);legacy.submit(legacy.ctx.KittingLevels[9].answer);legacy.flush(2000);legacy.click('[data-action="next"]');legacy.flush(0);
 check(legacy.ctx.Kitting.current===10&&legacy.$('modal').hasAttribute('open')===false,'old 10-level player continues into level 11');
 for(let n=10;n<N;n++){legacy.submit(legacy.ctx.KittingLevels[n].answer);legacy.flush(2000);legacy.click('[data-action="next"]');legacy.flush(0);}await Promise.resolve();
 check(legacy.document.querySelector('.ticket-cap>span').textContent==='CONTINUED SESSION','legacy partial clearly marked');
 check(JSON.parse(legacy.map.get('kitting-lite-v1')).bestMs===null,'legacy partial cannot set best');
 const settings=setup();settings.click('#sound-toggle');
 settings.$('audio-music').checked=false;settings.fire(settings.$('audio-music'),'change');
 settings.$('audio-sound').checked=false;settings.fire(settings.$('audio-sound'),'change');
 let preferences=JSON.parse(settings.map.get('kitting-lite-v1'));
 check(!preferences.music&&!preferences.sound&&preferences.sfx,'voice/BGM/SFX independent saved preferences');
 settings.$('music-volume').value='0';settings.fire(settings.$('music-volume'),'input');settings.fire(settings.$('music-volume'),'change');
 preferences=JSON.parse(settings.map.get('kitting-lite-v1'));check(preferences.musicVolume===0&&preferences.sfx,'BGM slider leaves SFX preference untouched');
 const blocked=setup(null,{denied:true});blocked.submit(blocked.ctx.KittingLevels[0].answer);blocked.flush(2000);
 check(blocked.ctx.Kitting.solved.length===1&&!blocked.ctx.Kitting.persistent,'blocked speech/storage not gameplay failure');
 const fallback=setup(null,{nativeDialog:false});
 fallback.fire(fallback.$('answer'),'focus');fallback.addTime(1000);
 fallback.$('collection-open').focus();fallback.click('#collection-open');fallback.addTime(9000);
 check(fallback.$('modal').hasAttribute('open')&&fallback.ctx.Kitting.run.elapsedMs===1000,'fallback dialog pauses timer without .open property');
 fallback.click('[data-action="close"]');fallback.addTime(500);
 check(!fallback.$('modal').hasAttribute('open')&&fallback.ctx.Kitting.run.elapsedMs===1500,'fallback close resumes timer');
 check(fallback.document.activeElement===fallback.$('collection-open'),'fallback close restores focus');
 check(JSON.parse(fallback.map.get('kitting-lite-v1')).run.elapsedMs===1000,'fallback close persists elapsed state');
 const fallbackResult=setup(persisted,{nativeDialog:false});fallbackResult.click('#result-open');
 await Promise.resolve();await Promise.resolve();
 check(!fallbackResult.$('download-score').disabled&&!fallbackResult.$('score-image').hidden,'fallback result receives asynchronous image');
 let fallbackCopy;fallbackResult.ctx.KittingShare.copy=()=>new Promise(resolve=>{fallbackCopy=resolve});
 fallbackResult.click('[data-action="copy"]');fallbackResult.click('[data-action="close"]');fallbackCopy(false);await Promise.resolve();
 check(fallbackResult.$('manual-copy').hidden&&fallbackResult.$('toast').hidden,'fallback close invalidates deferred copy UI');
 const focusRace=setup();focusRace.$('sound-toggle').focus();focusRace.click('#sound-toggle');
 focusRace.click('[data-action="close"]');focusRace.$('collection-open').focus();focusRace.flush(0);
 check(focusRace.document.activeElement===focusRace.$('collection-open'),'queued native close does not steal a newer focus target');
 const sass=setup();sass.submit('easy');check(sass.effectCalls.spit===1&&sass.$('answer').value==='','easy is physically ejected');
 check(sass.speechLines[0].lang==='zh-TW'&&sass.speechLines[0].pitch===1.16&&sass.speechLines[0].rate===1.03,'Google-style roast uses the softer, more fluent voice parameters');
 sass.submit('wrong');sass.submit('still wrong');
 check(sass.speechLines.length===5&&sass.speechLines.at(-1).text==='還、沒、猜、到、嗎？'&&sass.speechLines.at(-1).rate===.6,'third error keeps slow replay after accidental leak and blush');
 check(!sass.$('sass-bubble').hidden,'wrong answers have bubble subtitles');
 sass.submit(sass.ctx.KittingLevels[0].answer);check(!sass.$('modal').open&&sass.effectCalls.confetti===1,'victory fires immediately before card');sass.flush(1250);check(!sass.$('modal').open,'gag is not cut short at old 1250ms');sass.flush(2000);check(sass.$('modal').open,'gag card opens after 2 seconds');
 const bean=setup();bean.effects.spill();bean.submit(bean.ctx.KittingLevels[0].answer);check(bean.ctx.Kitting.solved.length===0&&bean.ctx.Kitting.run.attempts===0,'beans actually block answer submission without counting errors');bean.effects.clearBeans();bean.submit(bean.ctx.KittingLevels[0].answer);check(bean.ctx.Kitting.solved.length===1,'cleared beans restore solving');
 const cat=setup();cat.click('#cat-surprise');check(cat.effectCalls.cat===1&&!cat.ctx.Kitting.run.started,'one-second cat entry does not start puzzle clock');
 check(cat.$('sass-bubble').hidden||!cat.$('sass-bubble').textContent.includes(cat.ctx.KittingLevels[0].answer),'meow lands before Miss Google reacts');
 cat.flush(650);const scream=cat.speechLines.find(line=>line.text.includes('哪來的貓叫聲'));
 check(scream&&scream.text.includes(cat.ctx.KittingLevels[0].answer)&&scream.pitch>=1.15&&scream.pitch<=1.22,'cat meow startles Miss Google into blurting the exact answer');
 check(cat.$('sass-bubble').dataset.mood==='blush'&&cat.speechLines.at(-1).text.includes('才沒有被一隻貓嚇到'),'startle ends in the pink shy state');
 check(cat.ctx.Kitting.pranks.startled&&cat.ctx.Kitting.solved.length===0&&cat.ctx.Kitting.run.mistakes===0,'startle leak neither wins nor counts as a mistake');
 const spokenBefore=cat.speechLines.length;cat.click('#cat-surprise');cat.flush(650);
 check(cat.speechLines.length===spokenBefore&&/翻白眼/.test(cat.thoughts.at(-1)),'startle leak fires only once per level (later clicks: eye roll + joke)');
 const catNext=setup();catNext.click('#cat-surprise');catNext.flush(650);catNext.submit(catNext.ctx.KittingLevels[0].answer);catNext.flush(2000);catNext.click('[data-action="next"]');catNext.flush(0);
 check(!catNext.ctx.Kitting.pranks.startled,'next level can be startled again');catNext.click('#cat-surprise');catNext.flush(650);
 check(catNext.speechLines.some(line=>line.text.includes(catNext.ctx.KittingLevels[1].answer)&&line.text.includes('貓叫聲')),'next level startle reveals that level answer');
 const catWon=setup();catWon.submit(catWon.ctx.KittingLevels[0].answer);catWon.click('#cat-surprise');catWon.flush(650);
 check(!catWon.speechLines.some(line=>line.text.includes('貓叫聲')),'solved level does not startle-leak');
 const catLeave=setup();catLeave.click('#cat-surprise');catLeave.submit(catLeave.ctx.KittingLevels[0].answer);catLeave.flush(2000);catLeave.click('[data-action="next"]');catLeave.flush(0);catLeave.flush(650);
 check(!catLeave.speechLines.some(line=>line.text.includes('貓叫聲')),'pending startle is cancelled when the level changes');
 const dodge=setup();vm.runInContext('Math.random=()=>0',dodge.ctx);dodge.$('answer').value='wrong';
 function pointer(type,detail=1){const e=new dodge.ctx.Event(type,{bubbles:true,cancelable:true});Object.defineProperty(e,'detail',{value:detail});dodge.$('submit-answer').dispatchEvent(e);return e;}
 pointer('pointerdown');check(dodge.$('submit-answer').classList.contains('dodged'),'forced pointer evasion happens once');
 pointer('pointerdown');check(!pointer('click').defaultPrevented,'second pointer works even without first compatibility click');
 pointer('pointerdown');check(!pointer('click').defaultPrevented,'later clicks never dodge again');
 const pausedWin=setup();pausedWin.submit(pausedWin.ctx.KittingLevels[0].answer);pausedWin.lifecycle('blur');pausedWin.flush(2000);
 check(!pausedWin.$('modal').open,'background never skips gag into hidden card');pausedWin.lifecycle('focus');
 check(pausedWin.effectCalls.confetti===2&&!pausedWin.$('modal').open,'return replays visible victory before card');pausedWin.flush(2000);check(pausedWin.$('modal').open,'card follows complete replayed two-second gag');
 const pranks=setup();check(pranks.$('letters').hidden&&!pranks.$('letter-hint')&&!pranks.$('love-code'),'no confession-unlock hint button or locked-hint text any more');
 pranks.submit('I LOVE YOU MISS GOOGLE!');check(!pranks.ctx.Kitting.pranks.lettersShown&&pranks.$('letters').hidden&&pranks.document.querySelectorAll('.letter-word').length===0,'confession on a normal level gives no letter hint');
 check(pranks.ctx.Kitting.pranks.confessed&&pranks.ctx.Kitting.run.attempts===0&&pranks.ctx.Kitting.run.mistakes===0&&pranks.$('answer').value===''&&pranks.$('sass-bubble').dataset.mood==='blush'&&pranks.$('miss-google').dataset.face==='shy','confession is a free shy easter egg, not a wrong answer');
 check(!/字母|提示給你/.test(pranks.$('sass-bubble').textContent),'confession line never promises a hint');
 const spokenOnce=pranks.speechLines.length;pranks.submit('love u google');check(pranks.speechLines.length===spokenOnce&&pranks.ctx.Kitting.run.mistakes===0&&pranks.$('answer').value==='','second confession in the same level is quiet (no spam, no penalty)');
 pranks.addTime(24999);check(!pranks.ctx.Kitting.pranks.buttonAway,'button remains before 25 seconds');pranks.addTime(1);pranks.flush(25000);
 check(pranks.ctx.Kitting.pranks.buttonAway&&pranks.$('submit-answer').classList.contains('button-retired')&&pranks.$('submit-answer').getAttribute('aria-hidden')==='true','at25s button leaves visually and accessibility focus');
 check(pranks.$('button-code').textContent.includes('so pretty / 好可愛')&&!pranks.$('button-code').hidden,'retirement code persists independently of bubble');
 pranks.submit('nice try');check(pranks.ctx.Kitting.pranks.buttonAway,'a non-compliment cannot summon');
 pranks.submit(pranks.ctx.KittingLevels[0].answer);check(pranks.ctx.Kitting.solved.length===0&&pranks.ctx.Kitting.pranks.buttonAway,'retired button requires bargain before actual answer');
 const beforeSummon=pranks.ctx.Kitting.run.attempts;pranks.$('answer').value='please, MISS GOOGLE is SO GORGEOUS!';
 const enter=new pranks.ctx.Event('keydown',{bubbles:true,cancelable:true});Object.defineProperty(enter,'key',{value:'Enter'});pranks.$('answer').dispatchEvent(enter);
 check(enter.defaultPrevented&&!pranks.ctx.Kitting.pranks.buttonAway&&pranks.$('answer').value==='','explicit Enter summons even when submit button is invisible');
 check(pranks.$('submit-answer').classList.contains('button-returning')&&pranks.$('submit-answer').getAttribute('aria-hidden')===null&&pranks.speechLines.at(-1).text==='哼，算你識相','summoned button fades in with exact acknowledgement');
 check(pranks.ctx.Kitting.run.attempts===beforeSummon,'summon command does not count as mistake');pranks.addTime(60000);pranks.flush(25000);check(!pranks.ctx.Kitting.pranks.buttonAway,'button retires at most once per level');
 pranks.submit(pranks.ctx.KittingLevels[0].answer);check(pranks.effectCalls.mascotWin===1,'only correct idiom wakes mascot');pranks.flush(2000);pranks.click('[data-action="next"]');pranks.flush(0);
 check(!pranks.ctx.Kitting.pranks.confessed&&!pranks.ctx.Kitting.pranks.retiredOnce&&pranks.$('letters').hidden,'next level resets the confession egg and the 25s bargain');
 const bossLove=setup(null,{search:'?level=21'});bossLove.submit('I love you Google');check(bossLove.ctx.Kitting.current===20&&!bossLove.$('letters').hidden&&bossLove.document.querySelectorAll('.letter-word').length===3&&bossLove.ctx.Kitting.run.mistakes===0&&bossLove.speechLines.length>0,'boss level keeps the special confession egg: belted line plus letter initials');
 const calm=setup(null,{hooks:{leakThreshold:3,retirePlan:[false,true,false,false,false,false,false,false,false,false]}});calm.fire(calm.$('answer'),'focus');calm.addTime(90000);calm.flush(25000);
 check(!calm.ctx.Kitting.pranks.retireArmed&&!calm.ctx.Kitting.pranks.buttonAway&&!calm.$('submit-answer').classList.contains('button-retired'),'unarmed level keeps the submit button past 25 seconds');
 calm.submit(calm.ctx.KittingLevels[0].answer);check(calm.ctx.Kitting.solved.length===1,'unarmed level accepts answers without the praise code');
 calm.flush(2000);calm.click('[data-action="next"]');calm.flush(0);calm.addTime(25000);calm.flush(25000);check(calm.ctx.Kitting.pranks.retireArmed&&calm.ctx.Kitting.pranks.buttonAway,'armed level still retires at 25 seconds');
 const real=setup(null,{hooks:null});const plan=real.ctx.Kitting.pranks.retirePlan;
 check(plan.length===N&&plan.every(x=>typeof x==='boolean')&&!plan.some((x,n)=>x&&plan[n+1]&&plan[n+2]),'real random plan never arms three levels in a row');
 check([2,3,4].includes(real.ctx.Kitting.pranks.leakThreshold),'real leak threshold is drawn from 2-4');
 // Speech engine drops the second line after a cancel: the 2.5s start watchdog shows its subtitle.
 const dropped=setup();let dropCalls=[];dropped.ctx.speechSynthesis.speak=line=>{dropCalls.push(line);if(dropCalls.length===1){line.onstart();line.onend();}};
 dropped.click('#cat-surprise');dropped.flush(650);
 check(dropCalls.length===2&&dropped.$('sass-bubble').dataset.mood!=='blush','second line was queued but the engine stayed silent');
 dropped.flush(2500);check(dropped.$('sass-bubble').dataset.mood==='blush'&&dropped.$('sass-bubble').textContent.includes('才沒有被一隻貓嚇到'),'start watchdog shows the dropped shy line instead of hanging');
 // Engine starts line one but never fires onend: the end watchdog cancels and continues to the shy line.
 const hung=setup();let hungCalls=[],cancels=0;hung.ctx.speechSynthesis.cancel=()=>{cancels++;};hung.ctx.speechSynthesis.speak=line=>{hungCalls.push(line);line.onstart();if(hungCalls.length>1)line.onend();};
 hung.click('#cat-surprise');hung.flush(650);
 check(hungCalls.length===1&&hung.$('sass-bubble').textContent.includes('Piece of cake'),'first leak line starts and then hangs');
 const budget=Math.max(...hung.timerMs().filter(ms=>ms!==45000&&ms!==6500));check(budget>2500&&budget<=20000,'hanging line has a bounded end watchdog ('+budget+'ms)');
 const cancelsBefore=cancels;hung.flush(budget);check(cancels===cancelsBefore+1,'end watchdog clears the stuck speech queue with cancel()');
 hung.flush(90);check(hungCalls.length===2&&hungCalls[1].text.includes('才沒有被一隻貓嚇到')&&hung.$('sass-bubble').dataset.mood==='blush','shy second line is spoken right after the stuck first line');
 // Answering wrong while a line is still speaking cancels the queue and waits briefly before the new line.
 const busy=setup();let busySpoken=[];busy.ctx.speechSynthesis.speaking=true;busy.ctx.speechSynthesis.speak=line=>busySpoken.push(line);
 busy.submit('nope');check(busySpoken.length===1,'first reply speaks immediately');busy.submit('nope again');
 check(busySpoken.length===1,'reply after cancelling live speech waits for the engine to settle');busy.flush(90);check(busySpoken.length===2,'reply speaks after the short settle delay');
 // Double-tap peek: first letter from the cat, a scolding from Miss Google, once per level, no penalty.
 const peek=setup();peek.cat.options.onPeek();
 check(peek.thoughts.at(-1)==='喵？（我剛偷看到答案好像是『P』開頭喔...）','cat peeks the uppercase first letter of the current answer');
 check(peek.speechLines.at(-1).text==='喂！那隻黑貓不准洩漏機密！'&&peek.$('sass-bubble').textContent.includes('不准洩漏機密'),'Miss Google scolds the cat in her bubble');
 check(peek.ctx.Kitting.pranks.peeked&&peek.ctx.Kitting.run.mistakes===0&&peek.ctx.Kitting.run.attempts===0&&!peek.ctx.Kitting.run.started,'peek costs nothing and does not start the clock');
 const peekSpoken=peek.speechLines.length;peek.cat.options.onPeek();check(peek.speechLines.length===peekSpoken&&!peek.thoughts.at(-1).includes('『'),'peek fires only once per level');
 peek.submit(peek.ctx.KittingLevels[0].answer);peek.flush(2000);peek.click('[data-action="next"]');peek.flush(0);peek.cat.options.onPeek();
 check(peek.thoughts.at(-1).includes('『B』'),'next level peeks its own first letter (Break a leg)');
 for(let n=1;n<10;n++){peek.submit(peek.ctx.KittingLevels[n].answer);peek.flush(2000);peek.click('[data-action="next"]');peek.flush(0);}
 const thunderLetter=setup();for(let n=0;n<8;n++){thunderLetter.submit(thunderLetter.ctx.KittingLevels[n].answer);thunderLetter.flush(2000);thunderLetter.click('[data-action="next"]');thunderLetter.flush(0);}
 thunderLetter.cat.options.onPeek();check(thunderLetter.thoughts.at(-1).includes('『S』'),"apostrophe answers still peek a letter (Steal someone's thunder)");
 // Four-tap purr: rescues a retired submit button with the cat's line; otherwise just purrs.
 const purr=setup();purr.cat.options.onPurr();check(purr.thoughts.at(-1).includes('呼嚕')&&!purr.ctx.Kitting.pranks.buttonAway,'purr without a retired button only purrs');
 purr.fire(purr.$('answer'),'focus');purr.addTime(25000);purr.flush(25000);check(purr.ctx.Kitting.pranks.buttonAway,'button retired before the purr');
 purr.$('answer').value='half typed';purr.cat.options.onPurr();
 check(!purr.ctx.Kitting.pranks.buttonAway&&!purr.$('submit-answer').classList.contains('button-retired')&&purr.$('submit-answer').getAttribute('aria-hidden')===null,'purring cat drags the submit button back and makes it clickable');
 check(purr.thoughts.at(-1)==='勉為其難幫你抓回來喵～'&&purr.$('button-code').hidden&&purr.$('answer').value==='half typed','cat rescue shows its line, hides the praise code and keeps the typed guess');
 check(purr.ctx.Kitting.run.mistakes===0,'cat rescue is not a mistake');
 purr.submit(purr.ctx.KittingLevels[0].answer);check(purr.ctx.Kitting.solved.length===1,'rescued button accepts the answer');
 // Any key press or click anywhere resets the idle-yawn countdown.
 const idleCat=setup();const actBefore=idleCat.effectCalls.activity;idleCat.fire(idleCat.document,'pointerdown');idleCat.fire(idleCat.document,'keydown');
 check(idleCat.effectCalls.activity===actBefore+2,'pointerdown and keydown both report activity to the cat');
 const pausedPrank=setup();pausedPrank.fire(pausedPrank.$('answer'),'focus');pausedPrank.addTime(10000);pausedPrank.lifecycle('blur');pausedPrank.addTime(60000);pausedPrank.flush(25000);check(!pausedPrank.ctx.Kitting.pranks.buttonAway,'background60s never retires button');pausedPrank.lifecycle('focus');pausedPrank.addTime(15000);pausedPrank.flush(15000);check(pausedPrank.ctx.Kitting.pranks.buttonAway,'retirement resumes only remaining active15s');
 const chat=setup();chat.submit('hello');check(chat.speechLines[0].text==='別想套近乎，這題還是算你錯。'&&chat.effectCalls.mascotWin===0,'greeting replies without waking cat');chat.submit('你在嗎');chat.submit('asdfgh');check(chat.speechLines.some(line=>line.text.includes(chat.ctx.KittingLevels[0].answer))&&chat.ctx.Kitting.solved.length===0,'third chatter leaks exact answer but does not auto-win');
 check(chat.speechLines.some(line=>line.text==='我、我才沒有幫你！剛剛那句不算！'),'leak is followed by shy spoken denial');
 const muted=setup(null,{denied:true});muted.submit('hello');muted.submit('亂打');muted.submit('wtf');muted.flush(1800);check(muted.$('sass-bubble').dataset.mood==='blush'&&muted.$('sass-bubble').textContent.includes('我、我才沒有幫你'),'denied speech still gets pink shy second subtitle');
 muted.addTime(25000);muted.flush(25000);muted.submit('Miss Google is so cute');check(!muted.ctx.Kitting.pranks.buttonAway,'denied speech cannot block summon command');muted.submit('love you google');check(muted.ctx.Kitting.pranks.confessed&&muted.$('answer').value==='','denied speech cannot block the confession egg');
 const idle=setup();idle.addTime(30000);idle.flush(25000);check(!idle.ctx.Kitting.pranks.buttonAway&&!idle.ctx.Kitting.run.started,'opening page alone cannot retire button');
 const compose=setup();compose.$('answer').value='中文';const composingEnter=new compose.ctx.Event('keydown',{bubbles:true,cancelable:true});Object.defineProperties(composingEnter,{key:{value:'Enter'},isComposing:{value:true}});compose.$('answer').dispatchEvent(composingEnter);check(!composingEnter.defaultPrevented&&compose.ctx.Kitting.run.attempts===0,'IME composing Enter is not submitted');
 const oneEnter=new compose.ctx.Event('keydown',{bubbles:true,cancelable:true});Object.defineProperty(oneEnter,'key',{value:'Enter'});compose.$('answer').dispatchEvent(oneEnter);check(oneEnter.defaultPrevented&&compose.ctx.Kitting.run.attempts===1,'non-composing Enter submits Chinese exactly once');
 const focusRetire=setup();focusRetire.fire(focusRetire.$('answer'),'focus');focusRetire.$('submit-answer').focus();focusRetire.addTime(25000);focusRetire.flush(25000);check(focusRetire.document.activeElement===focusRetire.$('answer'),'retirement returns hidden-button focus to usable input');
 const modalPrank=setup();modalPrank.fire(modalPrank.$('answer'),'focus');modalPrank.addTime(5000);modalPrank.click('#hint-open');modalPrank.addTime(50000);modalPrank.flush(25000);check(!modalPrank.ctx.Kitting.pranks.buttonAway,'reading hint cannot retire submit');modalPrank.click('[data-action="close"]');modalPrank.flush(0);modalPrank.addTime(20000);modalPrank.flush(20000);check(modalPrank.ctx.Kitting.pranks.buttonAway,'modal resumes remaining effective twenty seconds');
 const hidePrank=setup();hidePrank.fire(hidePrank.$('answer'),'focus');hidePrank.addTime(10000);hidePrank.lifecycle('pagehide');hidePrank.addTime(60000);hidePrank.flush(25000);check(!hidePrank.ctx.Kitting.pranks.buttonAway&&hidePrank.ctx.Kitting.run.elapsedMs===10000,'pagehide cancels prank timer and pauses without relying on blur');hidePrank.lifecycle('pageshow');hidePrank.addTime(15000);hidePrank.flush(15000);check(hidePrank.ctx.Kitting.pranks.buttonAway,'pageshow safely resumes active remaining duration');
 chat.submit(chat.ctx.KittingLevels[0].answer);chat.flush(2000);chat.click('[data-action="next"]');chat.flush(0);chat.submit('hello');chat.submit('中文');chat.submit('!!!');check(chat.ctx.Kitting.pranks.guard===2&&chat.speechLines.some(line=>line.text.includes('這次我絕對不會')&&line.text.includes(chat.ctx.KittingLevels[1].answer)),'guard persists across levels while Chinese and symbols count toward second leak');
 const partialSpeech=setup();partialSpeech.submit('hello');partialSpeech.submit('中文');let failedOnce=false;partialSpeech.ctx.speechSynthesis.speak=line=>{if(!failedOnce){failedOnce=true;line.onstart();line.onerror({error:'synthesis-failed'});}};partialSpeech.submit('wtf');partialSpeech.flush(1800);check(partialSpeech.$('sass-bubble').dataset.mood==='blush'&&partialSpeech.$('sass-bubble').textContent.includes('我、我才沒有幫你'),'voice failure after onstart still shows pending shy denial subtitle');
 const syncReject=setup();let queued=0;syncReject.ctx.speechSynthesis.speak=line=>{if(++queued===1){line.onstart();line.onend();}else throw Error('sync reject');};syncReject.submit('hello');syncReject.flush(1800);check(!syncReject.$('sass-bubble').hidden&&!syncReject.$('sass-bubble').textContent.includes('套、近、乎')&&syncReject.$('sass-bubble').textContent.length>12,'second utterance synchronous rejection still shows chat follow-up');
 const syncLeak=setup();syncLeak.submit('hello');syncLeak.submit('中文');let leakQueued=0;syncLeak.ctx.speechSynthesis.speak=line=>{if(++leakQueued===1){line.onstart();line.onend();}else throw Error('sync reject');};syncLeak.submit('wtf');syncLeak.flush(1800);check(syncLeak.$('sass-bubble').dataset.mood==='blush'&&syncLeak.$('sass-bubble').textContent.includes('我、我才沒有幫你'),'synchronous failure of shy line cannot suppress pink denial');
 pranks.click('[data-level="0"]');pranks.addTime(25000);pranks.flush(25000);check(pranks.ctx.Kitting.current===0&&pranks.ctx.Kitting.pranks.retiredOnce&&!pranks.ctx.Kitting.pranks.buttonAway,'returning to a previously retired level cannot retire the button again');
 pranks.click('[data-level="1"]');for(let n=1;n<N;n++){pranks.submit(pranks.ctx.KittingLevels[n].answer);pranks.flush(2000);pranks.click('[data-action="next"]');pranks.flush(0);}pranks.click('[data-action="replay"]');pranks.flush(0);check(!pranks.ctx.Kitting.pranks.retiredOnce&&!pranks.ctx.Kitting.run.started,'replay clears prior-level retirement history');pranks.fire(pranks.$('answer'),'focus');pranks.addTime(25000);pranks.flush(25000);check(pranks.ctx.Kitting.pranks.buttonAway,'new round permits its own first retirement');
 // A 10-level best from before levels 11-15 is retired, not treated as a corrupt save.
 const oldBest={version:2,current:9,solved:Array.from({length:10},(_,i)=>i),attempts:20,sound:true,sfx:true,music:true,musicVolume:.35,run:{elapsedMs:0,attempts:0,mistakes:0,solved:[],started:false,finished:false},bestMs:60000,bestResult:{elapsedMs:60000,attempts:12,mistakes:2,solved:10,complete:true},lastResult:{elapsedMs:60000,attempts:12,mistakes:2,solved:10,complete:true}};
 const migrated=setup(oldBest);check(migrated.ctx.Kitting.solved.length===10&&migrated.ctx.Kitting.current===9,'old 10-level album survives the upgrade');
 check(migrated.$('level-total').textContent==='/ '+N&&migrated.$('solved-counter').textContent==='COLLECTED 10 / '+N,'chrome shows the new level total');
 check(migrated.ctx.Kitting.persistent,'old save is not flagged corrupt');migrated.submit('nope');const migratedSave=JSON.parse(migrated.map.get('kitting-lite-v1'));check(migratedSave.bestMs===null&&migratedSave.bestResult===null&&migratedSave.solved.length===10,'old 10-level best is retired, not compared with 15-level runs');
 check(migrated.ctx.KittingCore.validStored(oldBest),'old 10-level best is valid data, not corruption');
 // ?level=N opens that level directly; out-of-range values are ignored.
 for(let n=11;n<=N;n++){const jump=setup(null,{search:'?level='+n});check(jump.ctx.Kitting.current===n-1&&jump.ctx.Kitting.solved.length===0,'?level='+n+' opens level '+n+' without granting progress');}
 const jumpSave={...oldBest,bestMs:null,bestResult:null,lastResult:null};const jumped=setup(jumpSave,{search:'?level=12'});jumped.submit(jumped.ctx.KittingLevels[11].answer);jumped.flush(2000);jumped.click('[data-action="next"]');jumped.flush(0);
 check(jumped.ctx.Kitting.current===12&&jumped.map.get('kitting-lite-v1')===JSON.stringify(jumpSave),'?level session plays on but never rewrites the real save');
 check(jumped.ctx.KittingCore.validStored(JSON.parse(jumped.map.get('kitting-lite-v1'))),'save stays valid after an out-of-order ?level solve');
 check(setup(null,{search:'?level=99'}).ctx.Kitting.current===0&&setup(null,{search:'?level=abc'}).ctx.Kitting.current===0,'invalid ?level falls back to the saved level');
 // Levels 11-15 carry their own leak, blush and peek lines.
 for(let n=10;n<N;n++){
  const lv=setup(null,{search:'?level='+(n+1)}),level=lv.ctx.KittingLevels[n];
  check(level.leak&&level.blush&&level.peek&&level.hints?.length===3,level.id+' has hints, leak, blush and peek lines');
  lv.submit('hello');lv.submit('中文');lv.submit('asdf');
  check(lv.speechLines.some(x=>x.text===level.leak)&&level.leak.toLowerCase().includes(level.answer.toLowerCase()),level.id+' leak line names the answer');
  check(lv.speechLines.some(x=>x.text===level.blush)&&/^.、/.test(level.blush),level.id+' stuttering blush line follows the leak');
  lv.cat.options.onPeek();check(lv.thoughts.at(-1)===level.peek&&level.peek.includes('『'+level.answer[0].toUpperCase()+'』'),level.id+' cat peeks with its own line');
 }
 // Final boss (level 21): opt-in stage, belted leak, alternate wins, cleanup.
 const B=N-1;
 const plain=setup(null,{search:'?level=20'});check(!plain.$('scene-board').classList.contains('boss-stage')&&plain.$('boss-badge').hidden,'level 20 has no boss decoration');
 const boss=setup(null,{search:'?level=21'});
 check(boss.$('scene-board').classList.contains('boss-stage')&&!boss.$('boss-badge').hidden&&boss.$('boss-badge').textContent==='FINAL STAGE 21','level 21 gets the boss frame and FINAL STAGE 21 badge');
 boss.submit('hello');boss.submit('中文');boss.submit('asdf');
 const belt=boss.speechLines.find(x=>x.text===boss.ctx.KittingLevels[B].leak);
 check(belt&&belt.pitch===1.45&&belt.text.includes('die to love'),'boss leak is belted at pitch 1.45');
 const afterBelt=boss.speechLines[boss.speechLines.indexOf(belt)+1];check(afterBelt&&afterBelt.pitch<1.45&&afterBelt.text===boss.ctx.KittingLevels[B].blush,'shy line after the belt returns to her normal pitch');
 const bossCat=setup(null,{search:'?level=21'});bossCat.click('#cat-surprise');bossCat.flush(650);
 check(bossCat.speechLines.some(x=>x.pitch===1.45&&x.text.includes('die to love'))&&bossCat.speechLines.at(-1).text===bossCat.ctx.KittingLevels[B].blush,'cat scare on the boss level also belts the answer, then the shy line');
 const normalCat=setup(null,{search:'?level=20'});normalCat.click('#cat-surprise');normalCat.flush(650);check(!normalCat.speechLines.some(x=>x.pitch===1.45),'cat scare on level 20 keeps the normal voice');
 for(const [guess,expect] of [['Die  TO love!','魔王，倒下了'],['dead to love','死透了'],['DIE FOR LOVE','正港英文']]){
  const w=setup(null,{search:'?level=21'});w.submit(guess);
  check(w.ctx.Kitting.run.solved.includes(B)&&w.$('answer-feedback').textContent.includes(expect),'boss accepts "'+guess+'" with its own roast');
  check(w.document.querySelector('.editorial-art').classList.contains('boss-crowned'),'beating the boss crowns the cat');
 }
 const cert=setup(null,{search:'?level=21'});cert.submit('die to love');cert.flush(2000);cert.click('[data-action="next"]');cert.flush(0);await Promise.resolve();
 check(cert.document.querySelector('.boss-certificate')&&cert.document.querySelector('.boss-cert-title').textContent.includes('見習'),'partial run that beats the boss gets the apprentice certificate');
 check(cert.document.querySelector('[data-action="replay"]')&&cert.document.querySelector('[data-action="share"]'),'certificate keeps replay and share');
 cert.click('[data-action="replay"]');cert.flush(0);
 check(!cert.$('scene-board').classList.contains('boss-stage')&&cert.$('boss-badge').hidden&&!cert.document.querySelector('.editorial-art').classList.contains('boss-crowned'),'replay clears every boss decoration');
 // ---- UX upgrade ----
 // 1. Fresh players start at 0 / N on level 1; no dev panel without ?dev=1.
 const fresh=setup();check(fresh.ctx.Kitting.current===0&&fresh.$('solved-counter').textContent==='COLLECTED 00 / '+N&&fresh.$('collection-count').textContent==='0/'+N,'new player starts at 0 / '+N+' on level 1');
 check(!fresh.document.getElementById('dev-panel'),'no developer panel on a normal URL');
 // Reset progress: low-key album button, then an explicit confirm panel.
 const progressed=setup({...oldBest,bestMs:null,bestResult:null,lastResult:null,sound:false});progressed.click('#collection-open');
 const resetBtn=progressed.document.querySelector('[data-action="reset-progress"]');const confirmBox=progressed.$('reset-confirm');check(resetBtn&&resetBtn.textContent==='🗑️ 重置所有進度'&&confirmBox&&confirmBox.hidden,'album has a low-key reset button with a hidden confirm panel');
 progressed.fire(resetBtn,'click');check(progressed.ctx.Kitting.solved.length===10&&!confirmBox.hidden&&resetBtn.hidden&&confirmBox.textContent.includes('0 / '+N),'first click only opens the confirm prompt');
 progressed.fire(confirmBox.querySelector('[data-action="reset-cancel"]'),'click');check(confirmBox.hidden&&!resetBtn.hidden&&progressed.ctx.Kitting.solved.length===10,'cancel keeps all progress');
 progressed.fire(resetBtn,'click');progressed.fire(confirmBox.querySelector('[data-action="reset-confirm"]'),'click');progressed.flush(0);
 const wiped=JSON.parse(progressed.map.get('kitting-lite-v1'));
 check(progressed.ctx.Kitting.solved.length===0&&progressed.ctx.Kitting.current===0&&wiped.solved.length===0&&wiped.current===0&&wiped.sound===false,'second click resets to level 1 and 0 / N, keeping sound settings');
 check(progressed.$('solved-counter').textContent==='COLLECTED 00 / '+N,'counter shows 0 after reset');
 // ?reset=1 (a link anyone can paste in a group chat) only asks; nothing is wiped until confirmed.
 const saved10={...oldBest,bestMs:null,bestResult:null,lastResult:null};
 const asked=setup(saved10,{search:'?reset=1&level=5'});
 check(asked.ctx.Kitting.solved.length===10&&JSON.parse(asked.map.get('kitting-lite-v1')).solved.length===10&&asked.$('modal').open&&asked.document.querySelector('[data-action="reset-url-confirm"]'),'?reset=1 keeps the save and opens a confirm dialog');
 asked.click('[data-action="reset-url-cancel"]');
 check(asked.ctx.Kitting.solved.length===10&&JSON.parse(asked.map.get('kitting-lite-v1')).solved.length===10&&!asked.$('modal').open&&asked.ctx.history.replaced==='/','cancelling keeps progress and cleans the URL');
 const agreed=setup(saved10,{search:'?reset=1'});agreed.click('[data-action="reset-url-confirm"]');agreed.flush(0);
 check(agreed.ctx.Kitting.current===0&&agreed.ctx.Kitting.solved.length===0&&JSON.parse(agreed.map.get('kitting-lite-v1')).solved.length===0&&agreed.$('solved-counter').textContent==='COLLECTED 00 / '+N&&agreed.ctx.history.replaced==='/','confirming resets to level 1 at 0 / '+N);
 const devWipe=setup(saved10,{search:'?dev=1&reset=1'});
 check(devWipe.ctx.Kitting.solved.length===0&&!devWipe.$('modal').open&&devWipe.ctx.history.replaced==='/?dev=1','?dev=1&reset=1 wipes immediately (got '+devWipe.ctx.history.replaced+')');
 // ?dev=1: level menu plus one-click unlock.
 const dev=setup(null,{search:'?dev=1'});const panel=dev.document.getElementById('dev-panel');
 check(panel&&panel.querySelectorAll('#dev-jump option').length===N,'?dev=1 shows the level jump menu');
 dev.fire(panel.querySelector('#dev-unlock'),'click');check(dev.ctx.Kitting.solved.length===N&&JSON.parse(dev.map.get('kitting-lite-v1')).solved.length===N,'dev unlock-all solves every level and saves');
 // 2. Miss Google faces.
 const face=()=>faceUser.$('miss-google').dataset.face;
 const faceUser=setup();check(face()==='idle'&&faceUser.$('google-row').dataset.face==='idle','avatar starts idle');
 faceUser.submit('nope');check(face()==='annoyed','wrong answer annoys her');
 faceUser.flush(7000);check(face()==='idle','annoyance wears off back to idle');
 faceUser.submit('love u google');check(face()==='shy'&&faceUser.$('google-row').dataset.face==='shy'&&faceUser.$('letters').hidden&&faceUser.$('answer').value==='','fuzzy confession makes her shy and clears input, without letters');
 faceUser.submit(faceUser.ctx.KittingLevels[0].answer);check(face()==='shocked','correct answer shocks her');
 faceUser.flush(7000);check(face()==='shocked','shocked holds until the next level');
 faceUser.flush(2000);faceUser.click('[data-action="next"]');faceUser.flush(0);check(face()==='idle','next level resets her to idle');
 const leakFace=setup();leakFace.submit('hello');leakFace.submit('中文');leakFace.submit('asdf');check(leakFace.$('miss-google').dataset.face==='shy','blurting the answer makes her shy');
 const retireFace=setup();retireFace.fire(retireFace.$('answer'),'focus');retireFace.addTime(25000);retireFace.flush(25000);
 check(retireFace.ctx.Kitting.pranks.buttonAway&&retireFace.$('miss-google').dataset.face==='annoyed','button walking off annoys her');
 // 3. Fuzzy praise summons the button; Enter still submits while the button is hidden.
 retireFace.$('answer').value='so cute';const enterKey=new retireFace.ctx.Event('keydown',{bubbles:true,cancelable:true});Object.defineProperty(enterKey,'key',{value:'Enter'});retireFace.$('answer').dispatchEvent(enterKey);
 check(!retireFace.ctx.Kitting.pranks.buttonAway&&retireFace.$('answer').value===''&&retireFace.$('miss-google').dataset.face==='shy'&&retireFace.speechLines.some(x=>x.text==='哼，算你識相'),'Enter on "so cute" summons the hidden button, clears the box and makes her shy');
 const zhPraise=setup();zhPraise.fire(zhPraise.$('answer'),'focus');zhPraise.addTime(25000);zhPraise.flush(25000);zhPraise.submit('妳好漂亮');check(!zhPraise.ctx.Kitting.pranks.buttonAway,'Chinese praise summons the button');
 const zhLove=setup();zhLove.submit('我愛你');check(zhLove.$('letters').hidden&&zhLove.ctx.Kitting.pranks.confessed&&zhLove.ctx.Kitting.run.mistakes===0,'Chinese confession is the same free easter egg');
 // 4. Repeat cat clicks: eye roll + joke, no second leak.
 const jokes=setup();jokes.click('#cat-surprise');jokes.flush(650);const spokenAfterFirst=jokes.speechLines.length;jokes.click('#cat-surprise');jokes.flush(650);
 check(jokes.effectCalls.eyeRoll===1&&/翻白眼/.test(jokes.thoughts.at(-1))&&jokes.speechLines.length===spokenAfterFirst,'second cat click rolls its eyes with a joke and does not leak again');
 // Near miss: right idea, wrong word. No attempt, no mistake, a shy custom line.
 const near=setup();near.submit('Easy as pie');
 check(near.ctx.Kitting.run.attempts===0&&near.ctx.Kitting.run.mistakes===0&&near.ctx.Kitting.solved.length===0&&near.$('sass-bubble').textContent.includes('差一點點')&&near.$('miss-google').dataset.face==='shy','near miss costs nothing and gets its own line');
 near.submit('the piece of cake');check(near.ctx.Kitting.solved.length===1,'articles are optional when answering');
 // First visit: one-line how-to card, dismissed for good; never for returning players or previews.
 const tipNew=setup();check(!tipNew.$('first-tip').hidden,'brand-new player sees the one-line how-to card');
 tipNew.click('#first-tip-close');check(tipNew.$('first-tip').hidden&&tipNew.map.get('kitting-lite-tip-seen')==='1','closing the card remembers it');
 check(setup({...oldBest,bestMs:null,bestResult:null,lastResult:null}).$('first-tip').hidden&&setup(null,{search:'?level=3'}).$('first-tip').hidden,'returning players and ?level previews skip the card');
 // 5. More than three wrong answers: input shake and a taunting placeholder.
 const taunt=setup();for(let n=0;n<3;n++)taunt.submit('wrong '+n);
 check(!taunt.document.querySelector('.input-line').classList.contains('taunt-shake')&&taunt.$('answer').placeholder==='輸入你猜到的英文諧音 / 俚語...','three misses: no taunt yet');
 taunt.submit('wrong 3');check(taunt.document.querySelector('.input-line').classList.contains('taunt-shake')&&taunt.$('answer').placeholder==='猜不出來？點上面的 💡 提示看看','fourth miss shakes the box and taunts in the placeholder');
 taunt.submit(taunt.ctx.KittingLevels[0].answer);taunt.flush(2000);taunt.click('[data-action="next"]');taunt.flush(0);
 check(taunt.$('answer').placeholder==='輸入你猜到的英文諧音 / 俚語...'&&!taunt.document.querySelector('.input-line').classList.contains('taunt-shake'),'next level restores the normal placeholder');
 // Progressive hints: opening shows step 1 only; each tap unlocks the next; the count survives closing.
 {const h=setup(),q=sel=>h.document.querySelectorAll(sel),L=h.ctx.KittingLevels[0];
  check(h.$('hint-open').querySelector('small').textContent.includes('共 3 階'),'hint button advertises three steps');
  h.click('#hint-open');check(q('.hint-step.unlocked').length===1&&q('.hint-step.locked').length===2,'first open unlocks step 1 only');
  check(h.document.querySelector('.hint-step.unlocked p').textContent===L.hints[0]&&!h.$('modal-content').textContent.includes(L.hints[1]),'locked steps keep their text hidden');
  h.click('[data-action="hint-next"]');check(q('.hint-step.unlocked').length===2&&q('.hint-step.just-unlocked').length===1,'second tap unlocks step 2 with an unfold');
  h.click('[data-action="hint-next"]');check(q('.hint-step.unlocked').length===3&&!h.document.querySelector('[data-action="hint-next"]')&&h.document.querySelector('.hint-step:last-child .hint-keywords'),'step 3 adds keywords and the unlock button goes away');
  check(h.cueLog.filter(c=>c==='hint').length===3,'each unlock plays the hint chime once');
  h.click('[data-action="close"]');h.flush(0);check(h.$('hint-open').querySelector('small').textContent.includes('3 / 3'),'button shows hint progress');
  h.click('#hint-open');check(q('.hint-step.unlocked').length===3&&!q('.hint-step.just-unlocked').length,'reopening keeps unlocked steps without replaying');h.click('[data-action="close"]');h.flush(0);
  // Wrong answer: rebound sound + class. Right answer: pun card, stamp and stamp sound; next level resets hints.
  h.submit('nope');check(h.cueLog.includes('rebound')&&h.$('answer-form').classList.contains('rebound'),'wrong answer springs back with a rebound sound');
  h.submit(L.answer);check(h.document.querySelector('#scene-board .bingo-stamp'),'win slams the BINGO stamp');h.flush(180);check(h.cueLog.includes('stamp'),'stamp sound plays');
  h.flush(2600);check(!h.document.querySelector('#scene-board .bingo-stamp'),'stamp clears itself');for(const ms of [...new Set(h.timerMs())].filter(ms=>ms>=1000&&ms<=2000))h.flush(ms);const pun=h.document.querySelector('.pun-card p');check(pun&&pun.textContent===L.punExplanation,'answer card shows the pun explanation');
  h.click('[data-action="next"]');h.flush(0);check(!h.document.querySelector('.bingo-stamp')&&h.$('hint-open').querySelector('small').textContent.includes('共 3 階'),'next level starts with fresh hints and no stamp');}
 console.log(`PASS ${checks} non-browser DOM integration checks (share and audio APIs mocked)`);
})().catch(error=>{console.error(error);process.exitCode=1});
