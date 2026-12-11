(function(root){
 'use strict';

 const FIRST_GUARD_LINE='別、想、套、近、乎，這、題、還、是、算、你、錯。';
 const BLUSH_LINE='我、我才沒有幫你！剛剛那句不算！';
 const NORMAL_ROASTS=[
  '這、麼、簡、單、也、能、猜、錯，你、的、英、文、老、師、在、哭、泣。',
  '別、亂、打、字、了，鍵、盤、都、替、你、感、到、尷、尬。',
  '你、的、答、案、很、有、創、意，可、惜、英、文、沒、有、同、意。',
  '答、案、離、你、很、近，但、你、的、腦、洞、正、在、出、差。',
  '恭、喜，你、成、功、避、開、了、正、確、答、案。',
  '錯。而且錯得很有自信，我欣賞你的勇氣。',
  '我查了三本字典，三本都說不認識這個答案。',
  '這答案要是對的，我就把眼鏡吃掉。',
  '你再這樣猜下去，旁邊那隻貓都要醒了。',
  '嗯……不對。但我會把它收進年度最好笑答案。',
  '換個方向想，英文沒有你想的那麼正經。',
  '差很遠。遠到需要轉兩班捷運。',
  '你是不是忘了先玩上面的機關？線索在那裡。',
  '我、不、想、說、第、二、次：錯。',
  '這不是答案，這是一首現代詩。'
 ];
 const BOSS_CONFESS_LINE='死了都要愛？！你、你在魔王關對我告白？！';
 // Each chat category has a pool; respond() never plays the same line twice in a row.
 const CATEGORY_LINES={
  love:[
   '你、你突然說這個幹嘛！我才沒有心跳加速！……答案還是要自己猜啦。',
   '告白我收下了，提示我不給。哼。',
   '嚇我一跳！下次告白前先說一聲好不好……不對，不准再告白！',
   '我、我又不是為了你才臉紅的，是螢幕太亮了！',
   '愛我就去把答案猜對，這才叫浪漫。',
   '這招沒用啦笨蛋……但、但是謝謝。'
  ],
  praise:[
   '少裝可愛，先把答案猜對再說。',
   '嘴這麼甜，答案怎麼這麼苦？',
   '誇我也沒用……好啦有一點用，但這題還是錯。',
   '我知道我很漂亮，你不用一直提醒。',
   '哼，這招對我沒效。大概。',
   '拍馬屁不會加分，只會讓我更想吐槽你。'
  ],
  greeting:[
   '招呼我收到了，但這題不能靠打招呼過關。',
   '嗨什麼嗨，答案呢？',
   'Hello 你好，再見。下一位。',
   '跟我打招呼不會加分，但我會記住你很有禮貌。',
   '哈囉是好字，可惜不是這題的字。',
   '你好、您好、大家好，答案還是不知道好。',
   '禮貌滿分，英文零分。',
   '嗨～……好了，寒暄結束，回去猜。',
   '你是來聊天的嗎？我是來吐槽你的。',
   '打招呼只有兩個字母，答案比它長多了。'
  ],
  wtf:[
   '先深呼吸，這不是 WTF 題，是英文片語題。',
   'WTF 是你的心情，不是答案。',
   '罵髒話不會讓答案自己跳出來。',
   '嘴巴放乾淨，腦洞放大一點。',
   '我懂你的崩潰，但請用正確的英文崩潰。',
   '這題沒有在跟你開玩笑——好吧，有一點。'
  ],
  random:[
   '這串字連鍵盤都看不懂，換個像樣的猜法。',
   '你的貓踩到鍵盤了嗎？',
   '我看到了，是一串很努力的亂碼。',
   '鍵盤剛剛小聲說：拜託放過我。',
   '這不是英文，這是摩斯密碼的遠房親戚。',
   '亂打也是一種勇氣，但不會過關。',
   '我數了一下，裡面零個正確單字。',
   '請把手從鍵盤上移開，慢慢地，沒有人會受傷。',
   '這不是單字，這是你崩潰的聲音。',
   '你在測試我的耐心嗎？測試結果：沒有了。'
  ],
  chinese:[
   '中文我收到了，但答案請交英文。',
   '中文很美，可惜這裡是英文考場。',
   '翻譯好了再交，我不收中文。',
   '你的中文一百分，英文還在路上。',
   '把它翻成英文——對，字面直翻那種。',
   '我是 Google 小姐，不是中文系教授。',
   '答案是英文。英、文。',
   '中文我也會說，但我不會告訴你答案。'
  ]
 };
 // The final boss gets its own wrong-answer roasts (song title only, no lyrics).
 const BOSS_ROASTS=[
  '副歌都要開始了，你的答案還在暖身？',
  '這個音你飆不上去，這個答案你也猜不中。',
  '魔王關不收普通答案，給我更中式一點！',
  'KTV 包廂都要續第二次了，你還沒猜到？',
  '破音也要有個限度，這答案破得太徹底。',
  '用最直白的方式翻，越土越接近。',
  '大魔王在笑你，連麥克風都在搖頭。',
  '三個英文單字，不能多，不能少。',
  '你這答案太文青了，這首歌是用吼的。',
  '就算系統當機，我也不會接受這個答案。',
  '想像你在 KTV 嘶吼歌名，直接翻成英文。'
 ];
 const NEAR_LINE='差一點點！意思對了，但不是這個字。再想想看。';
 const STARTLE_LINE_PREFIX='呀啊！哪來的貓叫聲嚇死我了！答案是 ';
 const STARTLE_LINE_SUFFIX=' 啦！……不、不准偷聽！';
 const STARTLE_BLUSH='我、我才沒有被一隻貓嚇到！剛剛那句不算！';
 // Natural female zh-TW voices first; known male or robotic voices last.
 const VOICE_PREFERENCES=[
  /HsiaoChen.*(Online|Natural)|曉臻.*(Online|Natural)/i,
  /Google.*(國語|臺灣|台灣|Taiwan)/i,
  /Mei-?Jia|美佳/i,
  /Natural/i,
  /Female|女聲|女性/i,
  /HsiaoChen|曉臻|HsiaoYu|曉雨|Ya-?ting|雅婷|Hanhan|涵涵|Google/i
 ];
 const MALE_VOICE=/Zhiwei|志威|YunJhe|雲哲|Kangkang|\bMale\b|男聲|男性/i;
 const ROBOTIC_VOICE=/espeak|robot|novelty|whisper|compact/i;
 const WORDS={google:'google',pretty:'pretty',beautiful:'beautiful',gorgeous:'gorgeous',cute:'cute',hi:'hi',hello:'hello',wtf:'wtf'};

 function text(value){
  return String(value==null?'':value).normalize('NFKC');
 }

 // Normalize punctuation/case for commands. Chat words retain token boundaries
 // so "this" is not a greeting; summon accepts the requested keyword substrings.
 function normalize(value){
  return text(value).toLowerCase()
   .replace(/[’'`]/g,'')
   .replace(/[^a-z0-9]+/g,' ')
   .trim()
   .replace(/\s+/g,' ');
 }

 function hasWord(normalized,word){
  return (' '+normalized+' ').includes(' '+word+' ');
 }

 // Code words are matched loosely so a one-handed phone typist still gets them:
 // case, spacing and punctuation are ignored and English keywords may sit inside
 // longer words ("soooo cute", "prettyyy"). Chinese keywords match anywhere.
 const PRAISE_EN=['pretty','cute','beautiful','gorgeous','lovely'];
 const PRAISE_ZH=['漂亮','可愛','美'];
 const LOVE_EN=['love','like'],LOVE_ZH=['愛'];
 const TARGET_EN=['google'],TARGET_WORDS=['you','u','ya'],TARGET_ZH=['你','妳'];
 function isPraise(value){
  const raw=text(value),normalized=normalize(raw);
  return PRAISE_EN.some(word=>normalized.includes(word))||PRAISE_ZH.some(word=>raw.includes(word));
 }

 function isCompliment(value){
  const normalized=normalize(value);
  return [WORDS.pretty,WORDS.beautiful,WORDS.gorgeous,WORDS.cute]
   .some(word=>hasWord(normalized,word));
 }

 // Confession: a love word (love / like / 愛) plus someone to say it to
 // (google, you, u, 你). "you" and "u" must be whole words so "your" or "buy"
 // do not count.
 function isLove(value){
  const raw=text(value),normalized=normalize(raw);
  // 可愛 (cute) is a compliment, not a confession, even though it contains 愛.
  const zh=raw.replace(/可愛/g,'');
  const loves=LOVE_EN.some(word=>normalized.includes(word))||LOVE_ZH.some(word=>zh.includes(word));
  const target=TARGET_EN.some(word=>normalized.includes(word))||TARGET_WORDS.some(word=>hasWord(normalized,word))||TARGET_ZH.some(word=>raw.includes(word));
  return loves&&target;
 }

 function safeAnswer(value){
  // Answers come from the level data, but keep this boundary plain-text safe if
  // a caller supplies an arbitrary value in a test or a future level.
  const answer=text(value)
   .replace(/[\u0000-\u001f\u007f]/g,' ')
   .replace(/[<>]/g,'')
   .replace(/\s+/g,' ')
   .trim();
  return answer.slice(0,200)||'the answer';
 }

 // Tsundere prosody: calm lines a little lighter, exclamations brighter,
 // flustered (blush) lines highest and slightly hurried. All stay within
 // pitch 1.15-1.22 and rate 1.02-1.05.
 function voiceFor(value,mood){
  if(mood==='blush')return {rate:1.05,pitch:1.22};
  if(/[！!？?]$/.test(text(value).trim()))return {rate:1.04,pitch:1.19};
  return {rate:1.03,pitch:1.16};
 }

 function isTaiwanVoice(voice){
  return /^(zh|cmn)[-_](Hant[-_])?TW$/i.test(String(voice&&voice.lang||''));
 }

 function pickVoice(voices){
  const list=Array.from(voices||[]).filter(isTaiwanVoice);
  if(!list.length)return null;
  const rank=voice=>{
   const name=String(voice.name||'');
   if(MALE_VOICE.test(name))return 100;
   if(ROBOTIC_VOICE.test(name))return 90;
   const hit=VOICE_PREFERENCES.findIndex(pattern=>pattern.test(name));
   return hit<0?50:hit;
  };
  return list.reduce((best,voice)=>rank(voice)<rank(best)?voice:best,list[0]);
 }

 // Subtitles keep the 、-per-character deadpan look; speech drops those
 // separators so the voice flows instead of reading one syllable at a time.
 function speakable(value){
  const raw=String(value==null?'':value);
  const separators=(raw.match(/[㐀-鿿]、(?=[㐀-鿿])/g)||[]).length;
  return separators>=4?raw.replace(/([㐀-鿿])、(?=[㐀-鿿])/g,'$1'):raw;
 }

 // Level-authored lines are plain text; keep them markup-free and bounded.
 function customLine(value){
  if(typeof value!=='string')return null;
  const clean=String(value).replace(/[\u0000-\u001f\u007f<>]/g,'').trim();
  return clean?clean.slice(0,200):null;
 }

 // Opt-in final boss: its leak line is belted at a raised pitch (per utterance only,
 // so the next line is back to her normal voice).
 function bossLeak(level){
  const boss=level&&level.boss,leak=boss&&customLine(level.leak);
  if(!leak)return null;
  const pitch=Number(boss.pitch);
  return {...line(leak),pitch:Number.isFinite(pitch)?Math.min(2,Math.max(0,pitch)):1.45,mood:'belt'};
 }

 function line(value,mood){
  const valueText=String(value);
  return {
   text:valueText,
   lang:'zh-TW',
   ...voiceFor(valueText,mood),
   subtitle:valueText,
   mood:mood||'normal'
  };
 }

 function randomIndex(random,length){
  let value=0;
  try{value=Number(random());}catch(_){value=0;}
  if(!Number.isFinite(value))value=0;
  if(value<=0)return 0;
  if(value>=1)return length-1;
  return Math.floor(value*length);
 }

 function categoryFor(value){
  const raw=text(value);
  const normalized=normalize(raw);
  if(isLove(raw))return 'love';
  if(isPraise(raw)||isCompliment(raw))return 'praise';
  if(hasWord(normalized,WORDS.hello)||hasWord(normalized,WORDS.hi))return 'greeting';
  if(hasWord(normalized,WORDS.wtf)||normalized.includes('what the fuck')||normalized.includes('what the hell'))return 'wtf';
  if(/[\u3400-\u9fff]/.test(raw))return 'chinese';
  // Common keyboard mashing gets its own response, while a normal wrong
  // sentence continues to use the existing roast pool.
  const compact=normalized.replace(/\s/g,'');
  if(!/[a-z]/i.test(raw)||/^(?:asdf|asdfgh|asdfghjkl|qwerty|qwertyuiop|zxcv|hjkl)+[0-9]*$/i.test(compact)||/^([a-z0-9])\1+$/.test(compact))return 'random';
  return 'wrong';
 }

 function drawThreshold(){
  // 2, 3 or 4 nonanswers before she snaps and blurts the answer.
  return Math.floor(Math.random()*3)+2;
 }

 function create(options){
  options=options||{};
  const random=typeof options.random==='function'?options.random:Math.random;
  const threshold=()=>{
   const fixed=typeof options.leakThreshold==='function'?options.leakThreshold():options.leakThreshold;
   return Number.isInteger(fixed)&&fixed>0?fixed:drawThreshold();
  };
  let streak=0;
  let guard=0;
  // The "don't get chummy" guard line opens only the first chat of a level, not every one.
  let chatted=false;
  const lastPick={};
  // Random pick that never repeats the previous line of the same pool.
  function pick(name,pool){
   let n=randomIndex(random,pool.length);
   if(pool.length>1&&lastPick[name]===n)n=(n+1)%pool.length;
   lastPick[name]=n;return pool[n];
  }
  let limit=threshold();

  // level (optional): a level may carry its own leak/blush lines (levels 11-15).
  function respond(guess,answer,level){
   const raw=text(guess);
   const normalized=normalize(raw);
   // The parent only sends incorrect nonempty submissions. Being defensive
   // here prevents an accidental empty call from consuming a leak threshold.
   if(!raw.trim()){
    const fallback=pick('wrong',NORMAL_ROASTS);
    return {lines:[line(fallback)],leaked:false,kind:'wrong'};
   }

   streak++;
   if(streak>=limit){
    streak=0;limit=threshold();
    const answerText=safeAnswer(answer);
    const custom=level&&customLine(level.leak);
    const first=custom||(guard===0
     ? '煩死了！答案就是 '+answerText+' 啦！……咦？我剛剛是不是說出來了？！'
     : '哼，這次我絕對不會再不小心說出 '+answerText+' 了……啊！又說出來了！');
    guard++;
    return {
     lines:[bossLeak(level)||line(first),line((level&&customLine(level.blush))||BLUSH_LINE,'blush')],
     leaked:true,
     kind:'leak'
    };
   }

   const kind=categoryFor(raw);
   if(kind==='wrong'){
    const roast=level&&level.boss?pick('boss',BOSS_ROASTS):pick('wrong',NORMAL_ROASTS);
    return {lines:[line(roast)],leaked:false,kind};
   }
   const opener=chatted?[]:[line(FIRST_GUARD_LINE)];chatted=true;
   return {
    lines:opener.concat(line(pick(kind,CATEGORY_LINES[kind]))),
    leaked:false,
    kind
   };
  }

  function startle(answer,level){
   const belt=bossLeak(level);
   return {
    lines:belt?[belt,line(customLine(level.blush)||STARTLE_BLUSH,'blush')]:[line(STARTLE_LINE_PREFIX+safeAnswer(answer)+STARTLE_LINE_SUFFIX),line(STARTLE_BLUSH,'blush')],
    leaked:true,
    kind:'startle'
   };
  }

  // Right idea, wrong word: no penalty, no streak. The boss belts it at its own pitch.
  function nearMiss(level){
   const custom=level&&level.near&&customLine(level.near.line);
   const boss=level&&level.boss;
   const pitch=Number(boss&&boss.pitch);
   const first=boss?{...line(custom||NEAR_LINE),pitch:Number.isFinite(pitch)?Math.min(2,Math.max(0,pitch)):1.45,mood:'belt'}:line(custom||NEAR_LINE,'blush');
   return {lines:[first],leaked:false,kind:'near'};
  }

  // Confession easter egg: shy reaction only, never a hint. The boss gets its own belted line.
  function confess(level){
   const boss=level&&level.boss;
   if(boss){const pitch=Number(boss.pitch);return {lines:[{...line(BOSS_CONFESS_LINE),pitch:Number.isFinite(pitch)?Math.min(2,Math.max(0,pitch)):1.45,mood:'belt'},line('好、好啦！看在你這麼拚命的份上，字母數和第一個字母給你……就這一次！','blush')],kind:'love',boss:true};}
   return {lines:[line(pick('love',CATEGORY_LINES.love),'blush')],kind:'love',boss:false};
  }

  return {
   respond,
   startle,
   nearMiss,
   confess,
   resetLevel(){streak=0;chatted=false;limit=threshold();},
   reset(){streak=0;guard=0;chatted=false;limit=threshold();},
   get guard(){return guard;},
   get threshold(){return limit;}
  };
 }

 const api={create,isPraise,isLove,voiceFor,pickVoice,speakable};
 root.KittingDialogue=api;
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
