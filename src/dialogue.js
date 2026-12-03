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

 function isPraise(value){
  const normalized=normalize(value);
  return normalized.includes(WORDS.google)&&[
   WORDS.pretty,WORDS.beautiful,WORDS.gorgeous,WORDS.cute
  ].some(word=>normalized.includes(word));
 }

 function isCompliment(value){
  const normalized=normalize(value);
  return [WORDS.pretty,WORDS.beautiful,WORDS.gorgeous,WORDS.cute]
   .some(word=>hasWord(normalized,word));
 }

 function isLove(value){
  const normalized=normalize(value);
  return normalized.includes(WORDS.google)&&(' '+normalized+' ').includes(' love you ');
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

 function line(value,mood){
  const valueText=String(value);
  return {
   text:valueText,
   lang:'zh-TW',
   rate:.95,
   pitch:1.15,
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

 function create(options){
  options=options||{};
  const random=typeof options.random==='function'?options.random:Math.random;
  let streak=0;
  let guard=0;

  function respond(guess,answer){
   const raw=text(guess);
   const normalized=normalize(raw);
   // The parent only sends incorrect nonempty submissions. Being defensive
   // here prevents an accidental empty call from consuming a leak threshold.
   if(!raw.trim()){
    const fallback=NORMAL_ROASTS[randomIndex(random,NORMAL_ROASTS.length)];
    return {lines:[line(fallback)],leaked:false,kind:'wrong'};
   }

   streak++;
   if(streak%3===0){
    const answerText=safeAnswer(answer);
    const first=guard===0
     ? '煩死了！答案就是 '+answerText+' 啦！……咦？我剛剛是不是說出來了？！'
     : '哼，這次我絕對不會再不小心說出 '+answerText+' 了……啊！又說出來了！';
    guard++;
    return {
     lines:[line(first),line(BLUSH_LINE,'blush')],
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

  return {
   respond,
   resetLevel(){streak=0;},
   reset(){streak=0;guard=0;},
   get guard(){return guard;}
  };
 }

 const api={create,isPraise,isLove};
 root.KittingDialogue=api;
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
