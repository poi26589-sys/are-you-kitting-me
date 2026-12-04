(function(root){
 'use strict';

 const FIRST_GUARD_LINE='別、想、套、近、乎，這、題、還、是、算、你、錯。';
 const BLUSH_LINE='我、我才沒有幫你！剛剛那句不算！';
 const NORMAL_ROASTS=[
  '這、麼、簡、單、也、能、猜、錯，你、的、英、文、老、師、在、哭、泣。',
  '別、亂、打、字、了，鍵、盤、都、替、你、感、到、尷、尬。',
  '你、的、答、案、很、有、創、意，可、惜、英、文、沒、有、同、意。',
  '答、案、離、你、很、近，但、你、的、腦、洞、正、在、出、差。',
  '恭、喜，你、成、功、避、開、了、正、確、答、案。'
 ];
 const CATEGORY_LINES={
  love:'告白先收起來，這題還是要靠你自己猜。',
  praise:'少裝可愛，先把答案猜對再說。',
  greeting:'招呼我收到了，但這題不能靠打招呼過關。',
  wtf:'先深呼吸，這不是 WTF 題，是英文片語題。',
  random:'這串字連鍵盤都看不懂，換個像樣的猜法。',
  chinese:'中文我收到了，但答案請交英文。'
 };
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
  let limit=threshold();

  // level (optional): a level may carry its own leak/blush lines (levels 11-15).
  function respond(guess,answer,level){
   const raw=text(guess);
   const normalized=normalize(raw);
   // The parent only sends incorrect nonempty submissions. Being defensive
   // here prevents an accidental empty call from consuming a leak threshold.
   if(!raw.trim()){
    const fallback=NORMAL_ROASTS[randomIndex(random,NORMAL_ROASTS.length)];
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
    const roast=NORMAL_ROASTS[randomIndex(random,NORMAL_ROASTS.length)];
    return {lines:[line(roast)],leaked:false,kind};
   }
   return {
    lines:[line(FIRST_GUARD_LINE),line(CATEGORY_LINES[kind])],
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

  return {
   respond,
   startle,
   resetLevel(){streak=0;limit=threshold();},
   reset(){streak=0;guard=0;limit=threshold();},
   get guard(){return guard;},
   get threshold(){return limit;}
  };
 }

 const api={create,isPraise,isLove,voiceFor,pickVoice,speakable};
 root.KittingDialogue=api;
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
