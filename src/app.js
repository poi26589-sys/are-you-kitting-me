(function(){
 'use strict';
 const levels=window.KittingLevels,core=window.KittingCore,art=window.KittingArt,TOTAL=levels.length;
 const run=window.KittingRun,share=window.KittingShare,$=id=>document.getElementById(id);
 // Test/dev shortcut: ?level=N opens level N directly (1..TOTAL). Such a session is a
 // preview: it reads the save but never writes it, so out-of-order solves cannot
 // grant progress or leave an inconsistent save behind.
 // ?reset=1 never wipes on its own: a link shared in a group chat must not erase a friend's
 // progress. It opens a confirm dialog (yes = level 1, 0 / TOTAL). Only ?dev=1&reset=1 wipes
 // straight away. Either way the parameters are dropped from the address bar.
 const query=(()=>{try{return new URLSearchParams(window.location?.search||'');}catch(_){return null;}})();
 const resetRequested=!!query&&query.get('reset')==='1',devReset=resetRequested&&query.get('dev')==='1';
 function cleanUrl(drop){try{const url=new URL(window.location.href);drop.forEach(key=>url.searchParams.delete(key));return url.pathname+url.search+url.hash;}catch(_){return null;}}
 const jumpLevel=resetRequested?null:(()=>{try{const n=Number(new URLSearchParams(window.location?.search||'').get('level'));if(Number.isInteger(n)&&n>=1&&n<=TOTAL)return n-1;}catch(_){}return null;})();
 function startLevel(saved){return jumpLevel===null?saved:jumpLevel;}
 let storage;
 try{storage=window.localStorage;}catch(_){storage={getItem(){throw Error('Storage unavailable');},setItem(){throw Error('Storage unavailable');}};}
 function wipeSave(){try{if(typeof storage.removeItem==='function')storage.removeItem(core.KEY);else storage.setItem(core.KEY,'');}catch(_){}}
 function dropResetFromUrl(){const clean=cleanUrl(['reset','level']);try{if(clean!==null)window.history.replaceState(null,'',clean);}catch(_){}}
 if(devReset){wipeSave();dropResetFromUrl();}
 const local=core.store(jumpLevel===null?storage:{getItem:key=>storage.getItem(key),setItem(){}});
 let state=local.state,index=startLevel(state.current),won=false,solving=false,animationTimer=0,eggTimer=0,toastTimer=0,returnFocus=null,speech=null;
 let sessionActive=false,focused=true,speechEpoch=0,speechTimer=0,modalEpoch=0,card=null,resultView=null;
 let sassTimer=0,slowSubtitleTimer=0,dodgeTimer=0,dodgeUsed=false,skipDodgeClick=false;
 let retirementTimer=0,returnButtonTimer=0,levelTimeBase=0,buttonAway=false,retiredOnce=false,confessedLevel=false,catTimer=0;
 // Optional deterministic overrides for the Node test harness only.
 const testHooks=window.KittingTestHooks||{};
 const subtitleTimers=new Set(),retiredLevels=new Set(),startledLevels=new Set(),peekedLevels=new Set(),dialogue=window.KittingDialogue.create({leakThreshold:testHooks.leakThreshold});
 let retirePlan=testHooks.retirePlan||core.retirementPlan();
 const praiseCode='（誇她一句就好，例如: so pretty / 好可愛，再按鍵盤送出 / 前往鍵）';
 const TAUNT_PLACEHOLDER='猜不出來？點上面的 💡 提示看看',DEFAULT_PLACEHOLDER='輸入你猜到的英文諧音 / 俚語...';
 // Repeat clicks on the cat: an eye roll and a bad joke, never the same twice in a row.
 const CAT_JOKES=['喵。（翻白眼）我不是懶，我在省電模式。','喵。（翻白眼）黑貓為什麼過馬路？為了到對面睡覺。','喵。（翻白眼）What do you call a pile of cats? A meowntain.','喵。（翻白眼）貓最愛的顏色？Purr-ple。','喵。（翻白眼）為什麼貓不玩躲貓貓？因為牠本來就是貓。','喵。（翻白眼）別戳了，再戳就收你罐罐錢。','喵。（翻白眼）貓咪的英文考試考幾分？Purr-fect，跟你不一樣。','喵。（翻白眼）我九條命，一條都不想拿來陪你猜謎。'];
 let lastJoke=-1;
 const CAT_LINES=CAT_JOKES.concat((window.KittingMascot.tsundere||[]).map(line=>'喵！（翻白眼）'+line));
 function catJoke(){let n=Math.floor(Math.random()*CAT_LINES.length);if(n===lastJoke)n=(n+1)%CAT_LINES.length;lastJoke=n;return CAT_LINES[n];}
 // Miss Google's face: idle / annoyed / shy / shocked. Shy and annoyed relax back
 // to idle after a while; shocked holds until the next level renders.
 const FACE_LABELS={idle:'面無表情',annoyed:'不耐煩',shy:'害羞',shocked:'震驚'},FACE_HOLD_MS=7000;
 let faceTimer=0;
 function setFace(face,holdMs=0){
  clearTimeout(faceTimer);faceTimer=0;
  const avatar=document.getElementById('miss-google'),row=document.getElementById('google-row');
  if(avatar){avatar.dataset.face=face;avatar.setAttribute('aria-label','Google 小姐：'+(FACE_LABELS[face]||face));}
  if(row)row.dataset.face=face;
  if(holdMs)faceTimer=setTimeout(()=>{faceTimer=0;setFace('idle');},holdMs);
 }
 const retirementText='想太久了，按鈕下班了。想叫它回來？在輸入框用英文誇獎 Google 小姐超漂亮試試看。';
 const mistakesByLevel=Array(TOTAL).fill(0);
 const clock=run.clock(state.run.elapsedMs),audio=window.KittingAudio.create({music:state.music,sfx:state.sfx,volume:state.musicVolume});
 const modal=$('modal'),board=$('scene-board'),input=$('answer');
 const mascot=window.KittingMascot.create({host:document.querySelector('.editorial-art'),onCue:name=>{if(['meow','purr','boing','hiss'].includes(name))audio.activate();audio.cue(name);},onBubble:message=>bubble(message,'THE CAT IS OFF DUTY'),onMeow:startleGoogle,onPeek:catPeek,onPurr:catPurr,onRage:catRage});
 const effects=window.KittingEffects.create({board,input,form:$('answer-form'),onCue:name=>{audio.activate();audio.cue(name);},onBubble:message=>bubble(message,'THE CAT HAS OPINIONS'),onInteract:()=>audio.activate()});
 const mechanisms=window.KittingMechanisms.create({host:$('scene-art'),board,onInteract:beginInteraction,onCue:name=>audio.cue(name),onBubble:message=>bubble(message,'EVIDENCE IS MISBEHAVING'),onReveal:def=>{if(def?.spillOnReveal)effects.spill();}});
 function isModalOpen(){return modal.hasAttribute('open');}
 function persist(){state.run.elapsedMs=clock.elapsedMs;state=local.save(state);updateChrome();}
 function syncClock(){
  if(sessionActive&&state.run.started&&!state.run.finished&&!won&&!solving&&!isModalOpen()&&!document.hidden&&focused)clock.start();else clock.pause();
  updateTimer();syncRetirement();
 }
 function syncRetirement(){
  clearTimeout(retirementTimer);retirementTimer=0;
  if(!retirePlan[index]||!clock.running||won||solving||retiredOnce||state.run.finished)return;
  const remaining=Math.max(0,25000-(clock.elapsedMs-levelTimeBase));
  if(remaining===0){retireButton();return;}
  retirementTimer=setTimeout(()=>{retirementTimer=0;syncRetirement();},remaining);
 }
 function retireButton(){
  retiredLevels.add(index);retiredOnce=true;buttonAway=true;clearTimeout(dodgeTimer);skipDodgeClick=false;setFace('annoyed',FACE_HOLD_MS);
  const button=$('submit-answer');button.classList.remove('dodged','button-returning');button.classList.add('button-retired');
  button.setAttribute('aria-hidden','true');button.tabIndex=-1;
  if(document.activeElement===button)input.focus({preventScroll:true});
  $('button-code').hidden=false;$('button-code').textContent=retirementText+' '+praiseCode;
  audio.cue('whoosh');presentLines([{text:retirementText,subtitle:retirementText+' '+praiseCode}]);
 }
 function summonButton(byCat=false){
  buttonAway=false;const button=$('submit-answer');button.classList.remove('button-retired');button.classList.add('button-returning');
  button.removeAttribute('aria-hidden');button.removeAttribute('tabindex');$('button-code').hidden=true;
  if(byCat)mascot.think('勉為其難幫你抓回來喵～',3600);else{input.value='';setFace('shy',FACE_HOLD_MS);presentLines([{text:'哼，算你識相',mood:'blush'}]);}
  clearTimeout(returnButtonTimer);returnButtonTimer=setTimeout(()=>button.classList.remove('button-returning'),850);
  feedback(byCat?'黑貓把按鈕抓回來了。現在輸入真正的英文俚語。':'按鈕回來了。現在輸入真正的英文俚語。');input.setAttribute('aria-invalid','false');
  if(!byCat)input.focus();
 }
 // Four quick taps: the purring cat drags a retired submit button back.
 function catPurr(){
  if(buttonAway&&!won&&!solving&&!state.run.finished){summonButton(true);return;}
  mascot.think('呼嚕嚕～♡（再摸一下也可以）',2600);
 }
 // Double tap: the cat "peeks" the first letter once per level; free, no penalty.
 function catPeek(){
  if(won||solving||state.run.finished){mascot.think('喵？（這題都解開了還偷看什麼）',2800);return;}
  if(peekedLevels.has(index)){mascot.think('喵…（再偷看會被 Google 小姐罵，不要。）',2800);return;}
  peekedLevels.add(index);
  const letter=(levels[index].answer.trim().match(/[a-z]/i)||['?'])[0].toUpperCase();
  mascot.think(levels[index].peek||'喵？（我剛偷看到答案好像是『'+letter+'』開頭喔...）',4500);
  setFace('annoyed',FACE_HOLD_MS);presentLines([{text:'喂！那隻黑貓不准洩漏機密！'}]);
 }
 function updateTimer(){
  $('run-time').textContent=run.format(clock.elapsedMs);
  $('run-status').textContent=state.run.finished?'本輪已結算':clock.running?'解謎中':state.run.started?'已暫停':'首次操作起算';
  $('run-time').closest('.run-strip').dataset.running=String(clock.running);
 }
 // Browsers start Web Audio suspended until a tap, and iPhone's silent switch mutes it.
 // A corner chip says so instead of leaving players in silence.
 function wantsSound(){return !!(state.sound||state.music||state.sfx);}
 function updateSoundChip(){
  const chip=$('sound-unlock');if(!chip)return;
  const status=audio.status,blocked=status==='blocked'||status==='suspended'||status==='interrupted';
  chip.hidden=!wantsSound()||!(blocked||!soundTried);
  chip.textContent=soundTried?'🔇 聲音被擋住了，點一下再試（iPhone 請關閉靜音模式）':'🔇 點一下開啟聲音';
 }
 let soundTried=false,speechWarm=false;
 // iOS only lets speechSynthesis start from a tap; a silent utterance on the first tap
 // unlocks it, so lines that come later from a timer (the cat startle) are not dropped.
 function warmSpeech(){
  if(speechWarm)return;speechWarm=true;
  try{const engine=window.speechSynthesis,Utterance=window.SpeechSynthesisUtterance;if(engine&&typeof Utterance==='function'&&!engine.speaking){const line=new Utterance(' ');line.volume=0;line.lang='zh-TW';engine.speak(line);}}catch(_){}
 }
 function unlockSound(){
  if(!soundTried){soundTried=true;warmSpeech();}
  audio.activate();setTimeout(updateSoundChip,450);
 }
 function beginInteraction(){
  if(!document.hidden&&!focused){focused=true;audio.setPaused(false);}
  sessionActive=true;if(!state.run.finished)state.run.started=true;
  audio.activate();syncClock();
 }
 function updateChrome(){
  $('collection-count').textContent=state.solved.length+'/'+TOTAL;
  $('solved-counter').textContent='COLLECTED '+String(state.solved.length).padStart(2,'0')+' / '+TOTAL;
  $('storage-status').textContent=local.persistent?'本機自動存檔':'暫存模式 · 關頁可能遺失';
  $('storage-status').classList.toggle('memory',!local.persistent);
  const dot=document.createElement('i');$('storage-status').prepend(dot);
  $('sound-icon').textContent=state.sound||state.music||state.sfx?'♪':'×';
  $('collection-open').setAttribute('aria-label','開啟收藏圖鑑，已收藏 '+state.solved.length+'／'+TOTAL);$('level-total').textContent='/ '+TOTAL;
  $('result-open').hidden=!state.lastResult;
  $('result-open').textContent=state.run.finished?'本輪成績卡 ↗':'上次成績卡 ↗';
  updateTimer();
 }
 // Phones: when the virtual keyboard is up (visualViewport shrinks), body.keyboard-open
 // compacts Miss Google and the page scrolls so her row and the input share the visible area.
 const viewport=window.visualViewport||null;let fullViewport=0;
 function keyboardOpen(){
  if(!viewport||window.innerWidth>700||document.activeElement!==input)return false;
  fullViewport=Math.max(fullViewport,viewport.height,window.innerHeight||0);
  return viewport.height<fullViewport*.8;
 }
 function keepGoogleInView(){
  if(!viewport||!document.body.classList.contains('keyboard-open'))return;
  const row=$('google-row').getBoundingClientRect(),field=input.getBoundingClientRect(),top=viewport.offsetTop||0,limit=viewport.height-8;
  let delta=row.top-top-6;
  if(field.bottom-delta-top>limit)delta=field.bottom-top-limit;
  if(Math.abs(delta)>3)window.scrollBy(0,delta);
 }
 function syncKeyboard(){const open=keyboardOpen();document.body.classList.toggle('keyboard-open',open);if(open)requestAnimationFrame(keepGoogleInView);}
 function toast(message){clearTimeout(toastTimer);$('toast').textContent=message;$('toast').hidden=false;toastTimer=setTimeout(()=>$('toast').hidden=true,3500);}
 function bubble(message,kicker='毒舌小姐 / 翻譯你的勇氣',mood='normal'){
  clearTimeout(sassTimer);const box=$('sass-bubble');box.replaceChildren();
  box.dataset.mood=mood;if(mood==='blush'||mood==='belt')setFace('shy',FACE_HOLD_MS);
  const caption=document.createElement('b');caption.textContent=kicker;box.append(caption,document.createTextNode(message));box.hidden=false;
  if(viewport&&document.body.classList.contains('keyboard-open'))requestAnimationFrame(keepGoogleInView);
  sassTimer=setTimeout(()=>box.hidden=true,6500);
 }
 // Speech robustness: some engines drop an utterance queued right after cancel(),
 // or never fire onend (Chrome long-utterance bug, voiceless webviews). Lines are
 // therefore spoken one at a time, each guarded by a start and an end watchdog.
 const SPEECH_SETTLE_MS=90,SPEECH_START_TIMEOUT_MS=2500,SPEECH_SUBTITLE_HOLD_MS=1800;
 let lastLiveCancelAt=-Infinity;
 function speechBudget(item){
  const chars=String(item.text||'').length,perChar=(item.lang||'en-US')==='zh-TW'?230:85;
  return Math.min(20000,1500+chars*perChar/Math.max(.5,item.rate??.9));
 }
 function cancelSpeech(){
  speechEpoch++;clearTimeout(speechTimer);clearTimeout(slowSubtitleTimer);for(const id of subtitleTimers)clearTimeout(id);subtitleTimers.clear();audio.duck(false);
  if(speech)try{const live=!!(speech.speaking||speech.pending);speech.cancel();if(live)lastLiveCancelAt=performance.now();}catch(_){}
 }
 function fallbackLines(lines,start,epoch){
  lines.slice(start).forEach((item,offset)=>{
   if(item.started||item.fallbackScheduled)return;item.fallbackScheduled=true;
   const id=setTimeout(()=>{subtitleTimers.delete(id);if(epoch===speechEpoch&&!item.started&&!won&&!isModalOpen()&&!document.hidden)bubble(item.subtitle||item.text,'毒舌小姐 / 翻譯你的勇氣',item.mood||'normal');},1800*(offset+1));subtitleTimers.add(id);
  });
 }
 function speakLines(lines){
  if(!state.sound||document.hidden)return;
  let epoch=0,queuedIndex=0;
  // Optional browser getters are never read during startup.
  try{
   cancelSpeech();audio.activate();speech=window.speechSynthesis;
   if(!speech||typeof window.SpeechSynthesisUtterance!=='function'){toast('裝置沒有可用語音，文字解析照常提供。');return;}
   epoch=++speechEpoch;
   let voices=[];try{voices=speech.getVoices();}catch(_){}
   const adults=voices.filter(v=>/^en[-_]US$/i.test(v.lang)&&!/(child|kid|cartoon|novelty)/i.test(v.name));
   const missGoogle=window.KittingDialogue.pickVoice(voices);
   const release=()=>{if(epoch!==speechEpoch)return;clearTimeout(speechTimer);audio.duck(false);};
   audio.duck(true);speechTimer=setTimeout(release,45000);
   // Timers live in subtitleTimers so cancelSpeech() (any newer line) clears them.
   const later=(ms,fn)=>{const id=setTimeout(()=>{subtitleTimers.delete(id);if(epoch===speechEpoch)fn();},ms);subtitleTimers.add(id);return id;};
   const forget=id=>{if(id){clearTimeout(id);subtitleTimers.delete(id);}};
   const showSubtitle=item=>{if(item.subtitle&&!won&&!isModalOpen()&&!document.hidden)bubble(item.subtitle,'毒舌小姐 / 翻譯你的勇氣',item.mood||'normal');};
   const englishVoice=adults.find(v=>/Samantha|Alex|Aria|Jenny|Google US|Aaron|David/i.test(v.name))||adults[0]||null;
   const speakAt=n=>{
    if(epoch!==speechEpoch)return;
    if(n>=lines.length){release();return;}
    queuedIndex=n;
    const item=lines[n],zh=(item.lang||'en-US')==='zh-TW';
    let done=false,watchdog=0;
    const next=delay=>{if(done)return;done=true;forget(watchdog);if(delay)later(delay,()=>speakAt(n+1));else speakAt(n+1);};
    // The engine dropped this line or hung on it (onend never came): flush the
    // queue, make sure its subtitle was seen, then carry on with the next line.
    const stuck=()=>{
     if(done)return;const started=item.started;
     if(!started){item.fallbackScheduled=true;showSubtitle(item);}
     try{speech.cancel();}catch(_){}
     next(started?SPEECH_SETTLE_MS:SPEECH_SUBTITLE_HOLD_MS);
    };
    // Slow-insult lines (rate < .8) keep their deliberate syllable-by-syllable delivery.
    const line=new SpeechSynthesisUtterance(zh&&(item.rate??1)>=.8?window.KittingDialogue.speakable(item.text):item.text);line.lang=item.lang||'en-US';line.rate=item.rate??.9;line.pitch=item.pitch??1;line.volume=1;
    line.voice=zh?missGoogle:englishVoice;
    line.onstart=()=>{if(done||epoch!==speechEpoch)return;item.started=true;audio.duck(true);showSubtitle(item);forget(watchdog);watchdog=later(speechBudget(item),stuck);};
    line.onend=()=>{if(epoch!==speechEpoch)return;next(0);};
    line.onerror=event=>{
     if(done||epoch!==speechEpoch)return;
     if(['canceled','interrupted'].includes(event.error)){next(0);return;}
     done=true;forget(watchdog);release();
     toast('語音暫不可用；不影響作答與收藏。');
     showSubtitle(item);
     fallbackLines(lines,n+1,epoch);
    };
    watchdog=later(SPEECH_START_TIMEOUT_MS,stuck);
    try{speech.speak(line);}
    catch(_){done=true;forget(watchdog);clearTimeout(speechTimer);audio.duck(false);fallbackLines(lines,Math.max(1,n),epoch);toast('這個瀏覽器暫時擋住語音，仍可正常遊玩。');}
   };
   // Give the engine a moment to flush a queue we just cancelled before speaking again.
   const settle=SPEECH_SETTLE_MS-(performance.now()-lastLiveCancelAt);
   if(settle>0)later(settle,()=>speakAt(0));else speakAt(0);
  }catch(_){clearTimeout(speechTimer);audio.duck(false);fallbackLines(lines,Math.max(1,queuedIndex),epoch||speechEpoch);toast('這個瀏覽器暫時擋住語音，仍可正常遊玩。');}
 }
 function say(value){speakLines([{text:value,lang:'en-US',rate:.9,pitch:1}]);}
 function presentLines(items){
  cancelSpeech();
  const lines=items.map(item=>({lang:'zh-TW',...window.KittingDialogue.voiceFor(item.text,item.mood),...item,subtitle:item.subtitle||item.text}));
  bubble(lines[0].subtitle,'毒舌小姐 / 翻譯你的勇氣',lines[0].mood||'normal');speakLines(lines);
  // Muted/unsupported speech still gets the complete reply, including the shy second line.
  for(let n=1;n<lines.length;n++){
   if(lines[n].fallbackScheduled)continue;
   const id=setTimeout(()=>{subtitleTimers.delete(id);if(!lines[n].fallbackScheduled&&!lines.some(line=>line.started)&&!won&&!isModalOpen()&&!document.hidden){lines[n].fallbackScheduled=true;bubble(lines[n].subtitle,'毒舌小姐 / 翻譯你的勇氣',lines[n].mood||'normal');}},1800*n);
   subtitleTimers.add(id);
  }
 }
 function roast(guess){
  const response=dialogue.respond(guess,levels[index].answer,levels[index]),lines=response.lines;
  setFace(response.leaked?'shy':'annoyed',FACE_HOLD_MS);
  if(mistakesByLevel[index]===3)lines.push({text:'還、沒、猜、到、嗎？',lang:'zh-TW',rate:.6,pitch:.7,subtitle:'還、沒、猜、到、嗎？（慢速羞辱模式）',mood:response.leaked?'blush':'normal'});
  presentLines(lines);
 }
 // 5+ pokes in 3s. On phones the sidebar cat is hidden, so the line goes to the speech bubble.
 function catRage(line){audio.activate();const button=$('cat-surprise');if(button){button.classList.remove('cat-rage-shake');void button.offsetWidth;button.classList.add('cat-rage-shake');}if(window.matchMedia&&window.matchMedia('(max-width:700px)').matches)bubble('喵嘶——！'+line,'THE CAT IS OFF DUTY');}
 function startleGoogle(){
  clearTimeout(catTimer);catTimer=0;
  const level=index;
  if(won||solving||state.run.finished||startledLevels.has(level)){mascot.eyeRoll(catJoke());return;}
  startledLevels.add(level);setFace('shocked',FACE_HOLD_MS);
  // Let the meow land first, then she jumps and blurts the answer.
  catTimer=setTimeout(()=>{catTimer=0;if(level!==index||won||solving)return;presentLines(dialogue.startle(levels[level].answer,levels[level]).lines);},650);
 }
 const TIP_KEY='kitting-lite-tip-seen';
 function tipSeen(){try{return storage.getItem(TIP_KEY)==='1';}catch(_){return false;}}
 function updateFirstTip(){
  const tip=$('first-tip');if(!tip)return;
  tip.hidden=!(jumpLevel===null&&state.solved.length===0&&!state.run.finished&&!tipSeen());
 }
 function closeFirstTip(){const tip=$('first-tip');if(tip)tip.hidden=true;try{storage.setItem(TIP_KEY,'1');}catch(_){}}
 function render(){
  clearTimeout(animationTimer);clearTimeout(catTimer);catTimer=0;clearTimeout(eggTimer);won=false;solving=false;
  cancelSpeech();clearTimeout(sassTimer);clearTimeout(dodgeTimer);clearTimeout(retirementTimer);clearTimeout(returnButtonTimer);$('sass-bubble').hidden=true;effects.reset();mascot.reset();dodgeUsed=false;skipDodgeClick=false;
  board.querySelector('.bingo-stamp')?.remove();$('answer-form').classList.remove('rebound');updateHintButton();retirementTimer=0;buttonAway=false;retiredOnce=retiredLevels.has(index);confessedLevel=false;levelTimeBase=clock.elapsedMs;dialogue.resetLevel();
  $('submit-answer').classList.remove('dodged','button-retired','button-returning');$('submit-answer').removeAttribute('aria-hidden');$('submit-answer').removeAttribute('tabindex');
  $('button-code').hidden=true;
  const level=levels[index];state.current=index;setBossStage(level.boss);setFace('idle');
  input.placeholder=DEFAULT_PLACEHOLDER;input.closest('.input-line')?.classList.remove('taunt-shake');
  $('level-number').textContent=String(index+1).padStart(2,'0');$('tier').textContent=level.tier;
  $('scene-title').textContent=window.KittingSceneDefs[index]?.title||level.sceneTitle;$('scene-note').textContent=window.KittingSceneDefs[index]?.note||level.sceneNote;
  $('evidence-letter').textContent=String.fromCharCode(65+index);$('scene-tag').textContent=level.tag;
  board.classList.remove('solved');mechanisms.mount(index);
  if(typeof art.illustrationUrl==='function'&&typeof Image==='function'){try{new Image().src=art.illustrationUrl(index);if(typeof art.winUrl==='function')new Image().src=art.winUrl(index);}catch(_){}}
  updateFirstTip();
  $('egg-message').classList.remove('visible');$('egg-message').textContent='';
  $('letters').hidden=true;$('letters').innerHTML='';
  input.value='';input.disabled=state.run.finished;input.setAttribute('aria-invalid','false');
  $('submit-answer').disabled=false;$('submit-answer').querySelector('span').textContent=state.run.finished?'查看戰績':'送出答案';
  feedback(state.run.finished?'本輪已結算。可查看成績，或從第一關開始全新計時。':'大小寫、標點不計較。腦洞，才是重點。');
  $('level-map').innerHTML=levels.map((_,n)=>`<button type="button" class="level-dot${state.solved.includes(n)?' done':''}${n===index?' current':''}" data-level="${n}" aria-label="第 ${n+1} 關${state.solved.includes(n)?'，已通關':n===index?'，目前關卡':'，尚未解鎖'}" ${n===index?'aria-current="step"':''}></button>`).join('');
  updateChrome();syncClock();
 }
 // Opt-in final-boss presentation (a level with a `boss` block). Other levels never
 // get these classes; every render resets them.
 function setBossStage(boss){
  board.classList.toggle('boss-stage',!!boss);
  const badge=$('boss-badge');if(badge){badge.hidden=!boss;badge.textContent=boss?String(boss.badge||'FINAL STAGE'):'';}
  crownCat(false);
 }
 // The crown sits right after each head path of the mascot SVG (lying and upright
 // poses), so it follows that pose's own transforms and animations.
 function crownCat(on){
  const host=document.querySelector('.editorial-art');if(!host)return;
  host.classList.toggle('boss-crowned',on);
  for(const old of host.querySelectorAll('.boss-head-crown'))old.remove();
  if(!on)return;
  for(const head of host.querySelectorAll('.blackcat-head')){
   const [x,y,w]=head.classList.contains('blackcat-upright-head')?[138,40,45]:[194,46,40];
   head.insertAdjacentHTML('afterend',`<svg class="boss-head-crown" x="${x}" y="${y}" width="${w}" height="${Math.round(w*.6)}" viewBox="0 0 120 70" aria-hidden="true"><path d="M8 62 14 18l26 24L60 6l20 36 26-24 6 44Z" fill="#f9c94e" stroke="#252722" stroke-width="5" stroke-linejoin="round"/><circle cx="60" cy="40" r="8" fill="#c8202f"/></svg>`);
  }
 }
 const BOSS_CROWN='<svg class="boss-cert-crown" viewBox="0 0 120 70" aria-hidden="true"><path d="M8 62 14 18l26 24L60 6l20 36 26-24 6 44Z" fill="#f9c94e" stroke="#252722" stroke-width="4" stroke-linejoin="round"/><circle cx="60" cy="40" r="7" fill="#c8202f"/></svg>';
 function bossCertificate(boss,complete){
  const hearts=Array.from({length:16},(_,n)=>`<span style="left:${(n*37+7)%96}%;animation-delay:${((n*7)%16)*.2}s">${n%3?'♥':'✦'}</span>`).join('');
  const title=complete?String(boss.certificate||'全制霸'):'魔王已倒下：諧音梗之王（見習）';
  const note=complete?'死了都要愛，你也愛到了最後一關。':'完成全部 '+TOTAL+' 關的計時挑戰，證書就會升級成「'+TOTAL+' 關全制霸」。';
  return `<section class="boss-certificate" aria-label="最終魔王關通關證書"><div class="boss-hearts" aria-hidden="true">${hearts}</div><span class="boss-cert-kicker">CERTIFICATE · FINAL STAGE ${TOTAL}</span><div class="boss-cert-cat" aria-hidden="true">${BOSS_CROWN}${art.catMark()}</div><h3 class="boss-cert-title">${title}</h3><p class="boss-cert-note">${note}</p></section>`;
 }
 // Progress reset (album, two-step confirm): back to 0 / TOTAL at level 1.
 // Sound preferences survive; everything earned is cleared.
 function resetProgress(){
  hintSteps.clear();
  const keep={sound:state.sound,sfx:state.sfx,music:state.music,musicVolume:state.musicVolume};
  cancelSpeech();effects.reset();dialogue.reset();retiredLevels.clear();startledLevels.clear();peekedLevels.clear();retirePlan=testHooks.retirePlan||core.retirementPlan();mistakesByLevel.fill(0);
  closeModal();state={...core.blank(),...keep};clock.reset();sessionActive=false;share.release(card);card=null;resultView=null;index=0;render();persist();
  toast('進度已重置：從第 1 關、0 / '+TOTAL+' 重新開始。');
  if(jumpLevel!==null){wipeSave();const clean=cleanUrl(['level']);try{if(clean!==null)window.location.replace(clean);}catch(_){}}
 }
 // Developer backdoor: only with ?dev=1 in the URL. A level menu (opens that level
 // as a ?level preview) and a one-click unlock of every level.
 const devMode=(()=>{try{return new URLSearchParams(window.location?.search||'').get('dev')==='1';}catch(_){return false;}})();
 function mountDevPanel(){
  if(!devMode||document.getElementById('dev-panel'))return;
  const panel=document.createElement('div');panel.id='dev-panel';panel.className='dev-panel';
  panel.innerHTML='<b>DEV MODE · ?dev=1</b><label>跳關 <select id="dev-jump">'+levels.map((level,n)=>'<option value="'+(n+1)+'"'+(n===index?' selected':'')+'>'+String(n+1).padStart(2,'0')+' '+level.id+'</option>').join('')+'</select></label><button type="button" id="dev-unlock">一鍵全解鎖</button>';
  document.body.append(panel);
  panel.querySelector('#dev-jump').addEventListener('change',event=>{const params=new URLSearchParams(window.location.search);params.set('dev','1');params.set('level',event.target.value);window.location.search=params.toString();});
  panel.querySelector('#dev-unlock').addEventListener('click',()=>{state.solved=levels.map((_,n)=>n);persist();render();toast('已解鎖全部 '+TOTAL+' 關'+(jumpLevel===null?'（已寫入存檔）。':'（跳關預覽中，不會寫入存檔）。'));});
 }
 function bossInRun(){const n=levels.findIndex(level=>level.boss);return n>=0&&state.run.solved.includes(n)?levels[n].boss:null;}
 function feedback(message,status=''){$('answer-feedback').textContent=message;$('answer-feedback').className='answer-feedback '+status;}
 function openModal(content,mode='info'){
  modalEpoch++;if(!isModalOpen())returnFocus=document.activeElement;input.blur();
  $('modal-content').innerHTML=content;modal.classList.toggle('result-dialog',mode==='result');
  if(!isModalOpen()){if(typeof modal.showModal==='function')modal.showModal();else modal.setAttribute('open','');}
  modal.scrollTop=0;syncClock();persist();
 }
 function closeModal(){if(typeof modal.close==='function')modal.close();else{modal.removeAttribute('open');onModalClosed();}}
 const top=kicker=>`<div class="modal-top"><span class="modal-kicker">${kicker}</span><button class="close-modal" data-action="close" aria-label="關閉視窗">×</button></div>`;
 // Touch feedback: short haptic tick where supported (Android; iOS ignores it).
 function vibrate(pattern){try{const ua=navigator.userActivation;if(state.sfx&&navigator.vibrate&&(!ua||ua.hasBeenActive))navigator.vibrate(pattern);}catch(_){}}
 // Win easter egg: a rubber "BINGO!" stamp slams onto the board, then fades with the answer card.
 function bingoStamp(){
  board.querySelector('.bingo-stamp')?.remove();
  const stamp=document.createElement('div');stamp.className='bingo-stamp';stamp.setAttribute('aria-hidden','true');stamp.innerHTML='<span>BINGO!</span><small>CASE CLOSED</small>';
  board.appendChild(stamp);setTimeout(()=>audio.cue('stamp'),180);setTimeout(()=>stamp.remove(),2600);
 }
 // Progressive hints: three steps per level (levels.json hints[]), unlocked one at a time.
 // Opening the panel shows step 1; each further step needs an explicit tap. Keywords join step 3.
 const hintSteps=new Map();const HINT_LABELS=['看圖','拆字','臨門一腳'];
 const hintCount=n=>hintSteps.get(n)||0;
 function hintList(level){return Array.isArray(level.hints)&&level.hints.length?level.hints:[level.hint||level.keywords||''];}
 function updateHintButton(){
  const level=levels[index],total=hintList(level).length,seen=Math.min(total,hintCount(index)),small=$('hint-open').querySelector('small');
  if(small)small.textContent=seen?'已看 '+seen+' / '+total+' 階提示':'漸進提示 · 共 '+total+' 階';
  $('hint-open').dataset.seen=String(seen);
 }
 function hintPanel(fresh=-1){
  const level=levels[index],hints=hintList(level),seen=Math.min(hints.length,hintCount(index));
  const steps=hints.map((text,n)=>n<seen
   ?`<li class="hint-step unlocked${n===fresh?' just-unlocked':''}"><span class="hint-badge">STEP ${n+1}</span><span class="hint-name">${HINT_LABELS[n]||'提示'}</span><p>${text}</p>${n===hints.length-1&&level.keywords?`<div class="hint-keywords">${level.keywords}</div>`:''}</li>`
   :`<li class="hint-step locked" aria-label="第 ${n+1} 階提示尚未解鎖"><span class="hint-badge">STEP ${n+1}</span><span class="hint-name">${HINT_LABELS[n]||'提示'}</span><p class="hint-sealed">LOCKED · 先自己想想看</p></li>`).join('');
  const more=seen<hints.length?`<button class="secondary-button hint-next" data-action="hint-next">解鎖第 ${seen+1} 階提示 <span aria-hidden="true">＋</span></button>`:'';
  return top('A LITTLE NUDGE. NOT A SPOILER.')+`<h2 id="modal-title">給腦洞一點方向。</h2><ol class="hint-ladder">${steps}</ol><p class="usage">提示一階比一階直白。測試版免費，不扣分。</p><div class="modal-actions">${more}<button class="primary-button" data-action="close">我有靈感了，回去作答 <span>↗</span></button></div>`;
 }
 function unlockHint(){
  const total=hintList(levels[index]).length,seen=hintCount(index);if(seen>=total)return false;
  hintSteps.set(index,seen+1);audio.cue('hint');updateHintButton();return true;
 }
 function showHintWithAd(){
  // Future rewarded-ad integration point; playtest has no ad SDK or fake ad reward.
  beginInteraction();const fresh=hintCount(index)===0&&unlockHint()?0:-1;if(fresh<0)audio.cue('tap');
  openModal(hintPanel(fresh));
 }
 function nextHint(){if(!unlockHint())return;const fresh=hintCount(index)-1;$('modal-content').innerHTML=hintPanel(fresh);const next=modal.querySelector('.hint-next')||modal.querySelector('[data-action="close"]');try{next&&next.focus();}catch(_){}}
 window.showHintWithAd=showHintWithAd;
 // Letter count + first letters: only the boss level's confession egg shows them now.
 function showLetters(){
  audio.cue('hint');$('letters').hidden=false;
  {const words=levels[index].answer.split(' ');$('letters').innerHTML=words.map(word=>{const chars=word.replace(/[^a-z]/gi,'');return `<span class="letter-word">${chars[0].toUpperCase()}${' _'.repeat(chars.length-1)}<small>${chars.length} 個字母</small></span>`;}).join('');}
 }
 function egg(target){
  beginInteraction();audio.cue('tap');const level=levels[index];target.classList.remove('poked');void target.getBoundingClientRect();target.classList.add('poked');
  $('egg-message').textContent=level.egg;$('egg-message').classList.add('visible');
  clearTimeout(eggTimer);eggTimer=setTimeout(()=>$('egg-message').classList.remove('visible'),3600);
  if(index===0&&target.classList.contains('cake'))say('Easy!');
  if(index===1&&target.classList.contains('cast')){const clap=document.createElement('div');clap.className='applause';clap.setAttribute('aria-hidden','true');clap.innerHTML='<span>CLAP!</span><span>CLAP!</span><span>BRAVO!</span>';board.append(clap);setTimeout(()=>clap.remove(),1300);}
 }
 function cardContent(n,fromAlbum=false){
  const level=levels[n];
  return top(fromAlbum?'THE COLLECTION / '+String(n+1).padStart(2,'0'):'IDIOM UNLOCKED / '+String(n+1).padStart(2,'0'))+(fromAlbum?'':`<div class="win-banner">${level.win}</div>`)+`<h2 id="modal-title">${level.answer}</h2><p class="modal-meaning">${level.meaning}</p><p>${level.literal}</p>${level.punExplanation?`<div class="pun-card"><span class="eyebrow">PUN EXPLAINED / 雙關解析</span><p>${level.punExplanation}</p></div>`:''}<div class="example-card"><span class="eyebrow">IN REAL LIFE / 成人實戰</span><blockquote lang="en">“${level.example}”</blockquote><p>${level.translation}</p></div><p class="usage"><strong>道地用法</strong> · ${level.usage}</p><div class="modal-actions"><button class="secondary-button" data-action="speak" data-card="${n}">美式重聽 ♪</button>${fromAlbum?'<button class="primary-button" data-action="album">回收藏圖鑑 <span>↗</span></button>':`<button class="primary-button" data-action="next">${index===TOTAL-1||state.run.finished?'看看我的戰績':'下一個腦洞'} <span>↗</span></button>`}</div>`;
 }
 function showCard(n,fromAlbum=false){openModal(cardContent(n,fromAlbum));}
 function submit(event){
  event.preventDefault();if(solving)return;
  if(state.run.finished){finish(true);return;}
  if(won){showCard(index);return;}
  beginInteraction();const guess=input.value;
  if(effects.hasBeans){bubble('紅豆正在霸佔鍵盤。先撥開它們，或按「全部清掉」。','TOP SECRET / BEAN INVASION');return;}
  if(!guess.trim()){feedback('先輸入一句英文，再把腦洞交出來。','error');input.setAttribute('aria-invalid','true');input.focus();return;}
  const verdict=core.judge(levels[index],guess),correct=verdict==='correct';
  if(verdict==='near'){
   setFace('shy',FACE_HOLD_MS);audio.cue('pop');input.setAttribute('aria-invalid','false');
   feedback('差一點點！意思對了，換個字試試（不算答錯）。');presentLines(dialogue.nearMiss(levels[index]).lines);
   try{input.select();}catch(_){}
   return;
  }
  if(buttonAway&&!correct&&window.KittingDialogue.isPraise(guess)){summonButton();return;}
  if(!correct&&window.KittingDialogue.isLove(guess)){
   // Hidden easter egg: no penalty, no hint, and only one full reaction per level (no spam).
   input.value='';input.setAttribute('aria-invalid','false');
   if(confessedLevel){feedback('告白已讀不回。專心猜英文吧！');return;}
   confessedLevel=true;const reply=dialogue.confess(levels[index]);
   presentLines(reply.lines);
   if(reply.boss){showLetters();feedback('魔王關限定：字母提示出現了！');}else feedback('Google 小姐被你嚇到了（不扣分）。');
   return;
  }
  if(buttonAway&&correct){setFace('annoyed',FACE_HOLD_MS);presentLines([{text:'按鈕還沒上班，先把我哄好再交答案。',subtitle:'按鈕還沒上班，先把我哄好再交答案。 '+praiseCode}]);return;}
  state.attempts++;state.run.attempts++;
  if(!correct){
   state.run.mistakes++;mistakesByLevel[index]++;audio.cue('wrong');persist();input.setAttribute('aria-invalid','true');feedback('你的答案被拒收了。小姐有話要說。','error');roast(guess);
   if(index===0&&core.normalize(guess)==='easy'){effects.spit(guess);feedback('easy 被吐出來了。要的是俚語，不是偷懶的形容詞。','error');}
   $('answer-form').classList.remove('shake','rebound');void input.offsetWidth;$('answer-form').classList.add('shake','rebound');audio.cue('rebound');vibrate([18,40,18]);
   if(mistakesByLevel[index]>3){const line=input.closest('.input-line');if(line){line.classList.remove('taunt-shake');void line.offsetWidth;line.classList.add('taunt-shake');}input.placeholder=TAUNT_PLACEHOLDER;}
   return;
  }
  solving=true;won=true;syncClock();input.setAttribute('aria-invalid','false');input.blur();input.disabled=true;$('submit-answer').disabled=true;
  if(!state.solved.includes(index))state.solved.push(index);
  if(!state.run.solved.includes(index))state.run.solved.push(index);
  state.run.elapsedMs=clock.elapsedMs;
  if(state.run.solved.length===TOTAL){state.run.finished=true;run.record(state);}
  persist();clearTimeout(sassTimer);$('sass-bubble').hidden=true;effects.clearBeans();mechanisms.win();effects.confetti();mascot.win();audio.cue('victory');board.classList.add('solved');bingoStamp();vibrate(30);$('egg-message').classList.remove('visible');
  const boss=levels[index].boss,altWin=boss&&boss.wins&&boss.wins[core.normalize(guess)];
  if(boss)crownCat(true);
  setFace('shocked');
  feedback('BINGO! '+(altWin||levels[index].win),'success');say(levels[index].answer+'. '+levels[index].example);
  const current=index;
  scheduleVictoryCard(current);
 }
 function scheduleVictoryCard(current=index){
  clearTimeout(animationTimer);
  animationTimer=setTimeout(()=>{animationTimer=0;if(current!==index||document.hidden||!focused)return;solving=false;$('submit-answer').disabled=false;$('submit-answer').querySelector('span').textContent='查看解析';showCard(index);},2000);
 }
 function album(){
  openModal(top('THE COLLECTION')+`<h2 id="modal-title">腦洞收藏室<span class="orange">.</span></h2><p>已解鎖 ${state.solved.length} / ${TOTAL} 句。不是只會背，是下次真的用得上。</p><div class="collection-list">`+levels.map((level,n)=>state.solved.includes(n)?`<button class="collection-item" data-action="card" data-card="${n}"><span>${String(n+1).padStart(2,'0')}</span><div><b>${level.answer}</b><small>${level.meaning}</small></div><span>↗</span></button>`:`<div class="collection-item locked"><span>${String(n+1).padStart(2,'0')}</span><div><b>尚未解鎖</b><small>${level.tier} · 答對後自動收藏</small></div><span>○</span></div>`).join('')+'</div><button type="button" class="reset-progress" data-action="reset-progress">🗑️ 重置所有進度</button><div class="reset-confirm" id="reset-confirm" role="alertdialog" aria-labelledby="reset-confirm-text" hidden><p id="reset-confirm-text">確定要清空全部收藏、成績與進度，回到第 1 關（0 / '+TOTAL+'）嗎？這個動作無法復原。</p><button type="button" class="reset-yes" data-action="reset-confirm">確定歸零</button><button type="button" class="reset-no" data-action="reset-cancel">取消</button></div>');
 }
 function finish(previous=false){
  cancelSpeech();clock.pause();
  let result;
  if(previous&&state.lastResult)result=state.lastResult;
  else{state.run.elapsedMs=clock.elapsedMs;state.run.finished=true;result=run.record(state);persist();}
  resultView={...result};share.release(card);card=null;
  // Beating the opt-in final boss in this run adds the certificate with a crowned cat and falling hearts.
  const boss=bossInRun();
  const certificate=boss?bossCertificate(boss,result.complete):'';
  if(boss){crownCat(true);effects.confetti();}
  const best=state.bestMs===null?'完成完整 '+TOTAL+' 關，即可留下最佳紀錄。':'本機最佳 '+run.format(state.bestMs)+' · 完整 '+(state.bestResult?.total||TOTAL)+' 關';
  openModal(top(boss?'FINAL BOSS / DEFEATED':result.complete?'CERTIFIED / LITERAL LEGEND':'CONTINUED / BRAIN IN PROGRESS')+certificate+`<div class="result-title"><div><h2 id="modal-title">${result.complete?'腦洞全開。<br>英文也到位。':'這次的腦洞，<br>值得留一張。'}</h2><p>${result.complete?'You’ve got to be KITTING me!':'Keep thinking outside the litter box.'}</p>${typeof share.title==='function'?'<p class="result-badge">稱號：【'+share.title(result)+'】</p>':''}</div><div class="result-cat" aria-hidden="true">${art.catMark()}</div></div><section class="result-ticket" aria-label="本輪挑戰成績"><div class="ticket-cap"><span>${result.complete?'ROUND COMPLETE':'CONTINUED SESSION'}</span><b>${result.solved}<small>/${result.total||10}</small></b></div><div class="result-time"><span>本輪有效遊玩時間</span><strong>${run.format(result.elapsedMs)}</strong><small>${result.complete?(result.total||10)+' 關全部答對時停表':'接續遊玩 · 非完整 '+(result.total||10)+' 關通關時間'}</small></div><div class="result-stats"><div><b>${result.attempts}</b><span>本輪作答</span></div><div><b>${result.mistakes}</b><span>答錯次數</span></div><div><b>${state.solved.length}<small>/${TOTAL}</small></b><span>永久收藏</span></div></div><p class="best-time">${best}</p></section><p class="timer-rules">首次解謎操作起算；切到背景、失焦及閱讀彈窗暫停。提示免費，不扣次數。僅供本機好友挑戰，非驗證排行榜。</p><div class="share-heading"><h3>把腦洞，傳染出去。</h3><span>YOUR SCORE. THEIR PROBLEM.</span></div><div class="share-actions"><button class="primary-button" data-action="share" id="share-score" disabled>準備分享卡中… <span>↗</span></button><div><button class="secondary-button" data-action="download" id="download-score" disabled>儲存 PNG 成績卡</button><button class="secondary-button" data-action="copy">複製戰績與連結</button></div></div><details class="card-preview"><summary>預覽社群分享卡 <span>＋</span></summary><img id="score-image" width="1080" height="1350" alt="本輪挑戰成績分享卡" hidden><p id="image-status">正在本機製作圖片，不上傳個人成績。</p></details><div id="manual-copy" hidden><label for="share-copy">無法自動複製，請選取下方文案：</label><textarea id="share-copy" readonly rows="5"></textarea></div><div class="modal-actions result-footer"><button class="secondary-button" data-action="replay">再挑戰一次 ↺</button><button class="text-button" data-action="album">複習全部收藏 ↗</button></div><p class="usage">重新挑戰會重設本輪計時及作答次數，不會刪除收藏。分享連結需網站設為 Public，朋友才能免登入開啟。</p>`,'result');
  const epoch=modalEpoch;
  share.prepare(result,art.catMark()).then(prepared=>{
   if(epoch!==modalEpoch||!isModalOpen()){share.release(prepared);return;}
   card=prepared;$('score-image').src=card.url;$('score-image').hidden=false;
   $('image-status').textContent='1080 × 1350 PNG · Safari／LINE 可長按圖片儲存，再貼到社群。';
   $('download-score').disabled=false;$('share-score').disabled=false;$('share-score').innerHTML='分享我的腦洞成績 <span>↗</span>';
  }).catch(()=>{if(epoch!==modalEpoch||!isModalOpen())return;$('image-status').textContent='此瀏覽器無法製作圖片，仍可分享或複製戰績文字。';$('share-score').disabled=false;$('share-score').innerHTML='分享戰績文字 <span>↗</span>';});
 }
 function next(){
  cancelSpeech();effects.reset();closeModal();if(index===TOTAL-1||state.run.finished){finish();return;}
  index++;render();persist();$('scene-title').scrollIntoView({block:'nearest',behavior:'auto'});
 }
 function settings(){
  const switchRow=(key,title,note)=>`<label class="audio-row" for="audio-${key}"><span><b>${title}</b><small>${note}</small></span><input type="checkbox" role="switch" id="audio-${key}" data-preference="${key}" ${state[key]?'checked':''}></label>`;
  openModal(top('A SOUND DECISION')+'<h2 id="modal-title">好聽，也可以安靜。</h2><p>三種聲音，照你的節奏。設定只保留在這個瀏覽器。</p><div class="audio-settings">'+switchRow('music','背景音樂 BGM','輕巧俏皮的合成旋律，循環陪你拆機關。')+`<label class="volume-row" for="music-volume"><span>BGM 音量 <b id="volume-value">${Math.round(state.musicVolume*100)}%</b></span><input type="range" id="music-volume" min="0" max="100" step="5" value="${Math.round(state.musicVolume*100)}"></label>`+switchRow('sfx','機關與狂歡音效','敲裂、鏘啷、豆子、怪叫與答對的合成音效。')+switchRow('sound','毒舌小姐＋美式英文','答錯中文棒讀；答對朗讀片語與成人例句，收藏卡可重聽。')+'</div><div class="modal-actions"><button class="secondary-button" data-action="test-sfx">試聽音效 ♪</button><button class="primary-button" data-action="close">就這個節奏 <span>↗</span></button></div><p class="usage">第一次操作後才啟用聲音；背景頁面自動靜音，語音時 BGM 自動降音。實際聲線依裝置提供，未必有 Google 語音；若瀏覽器或 LINE 阻擋音訊，字幕與作答照常。</p>');
 }
 function how(){openModal(top('THE RULES ARE QUESTIONABLE')+'<h2 id="modal-title">把英文，想得歪一點。</h2><div class="how-step"><b>01</b><p><strong>先拆機關，別相信第一眼。</strong>連點敲裂、按住左右搖，或拖到標記區。跟著畫布下方指令操作；不方便拖曳時，可用輔助按鈕或聚焦物件按 Enter。紅豆擋住輸入框？拖開、點掉，或全部清掉。</p></div><div class="how-step"><b>02</b><p><strong>答案交出來，小姐有話說。</strong>英文輸入，按 Enter 或送出；大小寫、標點及常見變化都接受。閒聊、中文或亂碼也會接話，連續亂答幾次（每關 2～4 次不定）她可能氣到害羞洩題；第三錯另有慢速走音。送出偶爾躲一次，第二次就乖了。答對立刻灑花、黑貓站起跳舞兩秒再啪聲趴回，並朗讀美式片語與成人例句。</p></div><div class="how-step"><b>03</b><p><strong>'+TOTAL+' 關，留下你的腦洞紀錄。</strong>首次解謎操作起算；背景、失焦及彈窗閱讀暫停。全部 '+TOTAL+' 關答對停表，結算可儲存或分享成績卡。一般提示免費。想對 Google 小姐告白也可以，只是她不會因此放水。部分關卡（隨機抽出）有效思考超過25秒，送出按鈕會下班；輸入 Miss Google is so pretty 並按 Enter，才能召回。暗號會固定顯示，不怕忘記。左邊黑貓只想趴睡，猜錯也不理你。</p></div><p class="usage">進度僅存在此瀏覽器，不跨裝置同步。無儲存權限時可當頁遊玩。舊版接續不捏造歷史時間，可重新挑戰完整 '+TOTAL+' 關。右上音符分別開關 BGM、音效與中英文語音；語音受限仍有字幕。</p><div class="modal-actions"><button class="primary-button" data-action="close">懂了，我去拆拆看 <span>↗</span></button></div>');}
 if($('first-tip-close'))$('first-tip-close').addEventListener('click',closeFirstTip);
 $('answer-form').addEventListener('submit',submit);input.addEventListener('focus',beginInteraction);input.addEventListener('input',beginInteraction);
 input.addEventListener('keydown',event=>{if(event.key==='Enter'&&!event.isComposing&&event.keyCode!==229){event.preventDefault();submit(event);}});
 $('cat-surprise').addEventListener('click',()=>mascot.tap());
 // Any key press or click anywhere wakes the cat from its idle-yawn countdown.
 document.addEventListener('pointerdown',()=>{mascot.activity();if(!soundTried&&wantsSound())unlockSound();},true);
 if($('sound-unlock'))$('sound-unlock').addEventListener('click',()=>{beginInteraction();soundTried=true;warmSpeech();unlockSound();});
 if(viewport){viewport.addEventListener('resize',syncKeyboard);}
 input.addEventListener('focus',()=>setTimeout(syncKeyboard,350));input.addEventListener('blur',()=>setTimeout(()=>document.body.classList.remove('keyboard-open'),120));document.addEventListener('keydown',()=>mascot.activity(),true);
 $('submit-answer').addEventListener('pointerdown',event=>{
  if(dodgeUsed){skipDodgeClick=false;return;}
  let reduced=false;try{reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(_){}
  if(reduced||dodgeUsed||buttonAway||solving||won||state.run.finished||effects.hasBeans||!input.value.trim()||event.button>0||Math.random()>=.16)return;
  dodgeUsed=true;skipDodgeClick=true;event.preventDefault();audio.activate();audio.cue('pop');$('submit-answer').classList.add('dodged');bubble('抓不到我吧。好啦，第二次讓你按。','THE BUTTON HAS LEFT THE CHAT');
  clearTimeout(dodgeTimer);dodgeTimer=setTimeout(()=>{$('submit-answer').classList.remove('dodged');skipDodgeClick=false;},600);
 });
 $('submit-answer').addEventListener('click',event=>{if(skipDodgeClick&&event.detail!==0){event.preventDefault();event.stopImmediatePropagation();skipDodgeClick=false;}},true);
$('hint-open').addEventListener('click',showHintWithAd);
 // Every real button gets a press sound and a squash (CSS .pressed); mechanisms and the cat keep their own sounds.
 document.addEventListener('pointerdown',event=>{
  const button=event.target.closest&&event.target.closest('button');
  if(!button||button.disabled||button.closest('.blackcat-host,#cat-surprise')||button.classList.contains('kfx-bean'))return;
  const busy=!button.classList.contains('pressed')&&typeof getComputedStyle==='function'&&getComputedStyle(button).animationName!=='none';
  if(!busy){button.classList.remove('pressed');void button.offsetWidth;button.classList.add('pressed');}setTimeout(()=>button.classList.remove('pressed'),260);
  if(state.sfx&&button.id!=='submit-answer'&&button.id!=='hint-open'&&!button.dataset.action?.match(/^(hint-next|test-sfx)$/)){audio.activate();audio.cue('press');}
 },{passive:true});
 $('collection-open').addEventListener('click',album);$('how-open').addEventListener('click',how);$('mobile-how').addEventListener('click',how);
 $('sound-toggle').addEventListener('click',settings);$('result-open').addEventListener('click',()=>finish(true));
 board.addEventListener('click',event=>{const target=event.target.closest('[data-prop]');if(target)egg(target);});
 board.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){const target=event.target.closest('[data-prop]');if(target){event.preventDefault();egg(target);}}});
 $('level-map').addEventListener('click',event=>{
  const button=event.target.closest('[data-level]');if(!button||solving)return;
  const n=Number(button.dataset.level);if(n===index)return;
  if(!state.solved.includes(n)&&!(n>0&&state.solved.includes(n-1))){toast('先解開前面的腦洞，下一關才會開門。');return;}
  cancelSpeech();index=n;render();persist();
 });
 modal.addEventListener('change',event=>{
  const key=event.target.dataset.preference;
  if(!['music','sfx','sound'].includes(key))return;
  state[key]=event.target.checked;if(key==='sound'&&!state.sound)cancelSpeech();
  audio.configure({music:state.music,sfx:state.sfx,volume:state.musicVolume});audio.activate();persist();
 });
 modal.addEventListener('input',event=>{
  if(event.target.id!=='music-volume')return;
  state.musicVolume=Number(event.target.value)/100;$('volume-value').textContent=Math.round(state.musicVolume*100)+'%';
  audio.configure({volume:state.musicVolume});audio.activate();
 });
 modal.addEventListener('change',event=>{if(event.target.id==='music-volume')persist();});
 modal.addEventListener('click',event=>{
  const button=event.target.closest('[data-action]');if(!button)return;
  switch(button.dataset.action){
   case 'close':closeModal();break;
   case 'hint-next':nextHint();break;
   case 'next':next();break;
   case 'album':album();break;
   case 'card':showCard(Number(button.dataset.card),true);break;
   case 'speak':{const level=levels[Number(button.dataset.card)];say(level.answer+'. '+level.example);break;}
   case 'test-sfx':if(!state.sfx){toast('先開啟遊戲音效，就能試聽。');break;}audio.activate();audio.cue('correct');break;
   case 'share':if(resultView){const epoch=modalEpoch;share.nativeShare(card,resultView).then(status=>{if(epoch!==modalEpoch||!isModalOpen())return;if(status==='shared-image')toast('已交給裝置分享工具。');else if(status==='shared-text')toast('已交給裝置分享工具；圖片可另行儲存。');else if(status!=='cancelled')toast('此環境無法開啟分享；請儲存圖片或複製文案。');});}break;
   case 'download':toast(share.download(card)?'已啟動圖片下載。若另開圖片，請長按儲存。':'請展開分享卡，長按圖片儲存。');break;
   case 'copy':if(resultView){const result={...resultView},epoch=modalEpoch;share.copy(result).then(ok=>{if(epoch!==modalEpoch||!isModalOpen())return;if(ok)toast('已複製戰績與連結！貼到 LINE，換朋友動腦。');else{$('manual-copy').hidden=false;$('share-copy').value=share.text(result);$('share-copy').focus();$('share-copy').select();toast('瀏覽器限制自動複製，請手動選取複製。');}});}break;
   case 'reset-progress':{const box=$('reset-confirm');if(box){box.hidden=false;button.hidden=true;const cancel=box.querySelector('.reset-no');if(cancel)cancel.focus();}break;}
   case 'reset-cancel':{const box=$('reset-confirm');if(box)box.hidden=true;const again=document.querySelector('[data-action="reset-progress"]');if(again){again.hidden=false;again.focus();}break;}
   case 'reset-confirm':resetProgress();break;
   case 'reset-url-confirm':dropResetFromUrl();resetProgress();break;
   case 'reset-url-cancel':dropResetFromUrl();closeModal();toast('已保留你的進度，什麼都沒刪。');break;
   case 'replay':hintSteps.clear();cancelSpeech();effects.reset();dialogue.reset();retiredLevels.clear();startledLevels.clear();peekedLevels.clear();retirePlan=testHooks.retirePlan||core.retirementPlan();mistakesByLevel.fill(0);closeModal();state.run=core.blankRun();clock.reset();sessionActive=false;share.release(card);card=null;index=0;render();persist();break;
  }
 });
 function onModalClosed(){
  if(isModalOpen())return;modalEpoch++;syncClock();persist();
  const active=document.activeElement;
  // Native close is queued: do not steal focus from a new puzzle interaction.
  if((active===document.body||modal.contains(active))&&returnFocus&&returnFocus.isConnected&&returnFocus!==input)try{returnFocus.focus({preventScroll:true});}catch(_){}
 }
 modal.addEventListener('close',onModalClosed);
 function background(){
  const paused=document.hidden||!focused;audio.setPaused(paused);
  if(paused){cancelSpeech();clearTimeout(animationTimer);animationTimer=0;effects.reset();mascot.reset();mechanisms.reset();board.classList.add('mechanism-paused');}
  else{board.classList.remove('mechanism-paused');if(solving&&!animationTimer){mechanisms.win();effects.confetti();mascot.win();scheduleVictoryCard();}}
  syncClock();persist();
 }
 document.addEventListener('visibilitychange',background);
 window.addEventListener('blur',()=>{focused=false;background();});window.addEventListener('focus',()=>{focused=true;background();});
 window.addEventListener('pagehide',event=>{focused=false;background();if(!event.persisted)audio.destroy();});
 window.addEventListener('pageshow',()=>{focused=true;background();});
 // Only the small text timer ticks; music loops in the audio engine, never a JS PCM feeder.
 setInterval(()=>{if(clock.running)updateTimer();},500);
 setInterval(()=>{if(clock.running)persist();},5000);
 render();mountDevPanel();updateSoundChip();
 if(resetRequested&&!devReset)openModal(top('RESET LINK / ARE YOU SURE?')+'<h2 id="modal-title">要把進度全部歸零嗎？</h2><p>這個連結帶有「重置進度」指令。確定後會清空這個瀏覽器裡的收藏、成績與本輪紀錄，回到第 1 關（0 / '+TOTAL+'），無法復原。</p><div class="modal-actions"><button class="secondary-button" data-action="reset-url-cancel">不要，保留進度</button><button class="primary-button" data-action="reset-url-confirm">確定歸零 <span>↗</span></button></div>');
 window.Kitting={get current(){return index;},get solved(){return state.solved.slice();},get persistent(){return local.persistent;},get run(){return {...state.run,solved:state.run.solved.slice(),elapsedMs:clock.elapsedMs};},get audioStatus(){return audio.status;},get mechanism(){return {ready:mechanisms.ready,stage:mechanisms.stage,hits:mechanisms.hits};},get beansBlocking(){return effects.hasBeans;},get pranks(){return {buttonAway,retiredOnce,confessed:confessedLevel,lettersShown:!document.getElementById('letters').hidden,guard:dialogue.guard,leakThreshold:dialogue.threshold,retireArmed:!!retirePlan[index],retirePlan:retirePlan.slice(),startled:startledLevels.has(index),peeked:peekedLevels.has(index)};}};
})();
