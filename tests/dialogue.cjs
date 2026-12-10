const assert=require('node:assert/strict');
const dialogue=require('../src/dialogue.js');

let checks=0;
function check(value,label){assert.ok(value,label);checks++;}
function exact(value,label){assert.equal(value,label);checks++;}
function normalLine(item,label){
 exact(item.lang,'zh-TW',label+' language');
 check(item.rate>=1.02&&item.rate<=1.05,label+' rate is natural (1.02-1.05)');
 check(item.pitch>=1.15&&item.pitch<=1.22,label+' pitch is soft female (1.15-1.22)');
 if(item.mood==='blush')exact(item.pitch,1.22,label+' blush pitch is highest');
 check(typeof item.subtitle==='string',label+' subtitle is text');
 check(item.mood==='normal'||item.mood==='blush',label+' mood is bounded');
}

const FIRST='別、想、套、近、乎，這、題、還、是、算、你、錯。';
const BLUSH='我、我才沒有幫你！剛剛那句不算！';
const ROASTS=[
 '這、麼、簡、單、也、能、猜、錯，你、的、英、文、老、師、在、哭、泣。',
 '別、亂、打、字、了，鍵、盤、都、替、你、感、到、尷、尬。',
 '你、的、答、案、很、有、創、意，可、惜、英、文、沒、有、同、意。',
 '答、案、離、你、很、近，但、你、的、腦、洞、正、在、出、差。',
 '恭、喜，你、成、功、避、開、了、正、確、答、案。'
];

check(typeof dialogue.create==='function','create is exported');
check(typeof dialogue.isPraise==='function'&&typeof dialogue.isLove==='function','predicates are exported');

// Command predicates are case-insensitive and accept requested keyword substrings.
for(const word of ['pretty','beautiful','gorgeous','cute','lovely']){
 check(dialogue.isPraise('  MISS, GOOGLE!!! is '+word.toUpperCase()+'  '),word+' praise word');
}
check(dialogue.isPraise('google\n...\t cute'),'punctuation and whitespace normalize');
check(dialogue.isPraise('googleish cute'),'google substring follows the specified inclusive summon rule');
check(dialogue.isPraise('MissGoogleIsSoPretty'),'summon does not require spaces around its keywords');
check(!dialogue.isPraise('google adorable'),'unlisted compliment is not praise');
// Fuzzy code words (mobile-friendly): praise needs only a compliment keyword.
for(const praise of ['cute','soooo CUTE!!','prettyyy','lovely','你好漂亮','好可愛','美'])check(dialogue.isPraise(praise),'fuzzy praise: '+praise);
for(const plain of ['nice','hello','break a leg','你好'])check(!dialogue.isPraise(plain),'not praise: '+plain);
// Confession: (love | like | 愛) together with (google | you | u | 你).
check(dialogue.isLove('GOOGLE — I LOVE, YOU!'),'love phrase tolerates punctuation and case');
for(const love of ['love u google','i love google','love you','LOVE U!!','i like u','like ya','我愛你','愛你','google loveyou','love you google'])check(dialogue.isLove(love),'fuzzy love: '+love);
check(!dialogue.isLove('你很可愛')&&dialogue.isPraise('你很可愛')&&dialogue.isLove('你很可愛，我愛你'),'可愛 is praise, not a confession');
for(const plain of ['love','i love it','google','you','die to love','your love','buy it','like this'])check(!dialogue.isLove(plain),'not love: '+plain);

// Existing generic roast strings remain available verbatim (first 5 of a 15-line pool).
const ROAST_POOL=15;
for(let n=0;n<ROASTS.length;n++){
 const instance=dialogue.create({random:()=>n/ROAST_POOL});
 const result=instance.respond('ordinary wrong answer','Piece of cake');
 exact(result.kind,'wrong','generic wrong kind '+n);
 check(!result.leaked,'generic wrong is not a leak '+n);
 exact(result.lines.length,1,'generic wrong line count '+n);
 exact(result.lines[0].text,ROASTS[n],'existing roast '+n);
 normalLine(result.lines[0],'roast '+n);
}

// Conversational inputs are differentiated, but each chat-style response opens with
// the exact requested defensive line. "this" must not be recognized as "hi".
const categories=[
 ['Miss Google so cute','praise'],
 ['cute','praise'],
 ['beautiful!','praise'],
 ['hello there','greeting'],
 ['HI!','greeting'],
 ['WTF?!','wtf'],
 ['asdfghjkl 123','random'],
 ['這是一段中文亂碼','chinese']
];
for(const [guess,kind] of categories){
 const result=dialogue.create({random:()=>0}).respond(guess,'Piece of cake');
 exact(result.kind,kind,guess+' category');
 check(!result.leaked,guess+' is not an early leak');
 exact(result.lines[0].text,FIRST,guess+' opens with defensive line');
 check(result.lines.length>=2,guess+' has differentiated follow-up');
 result.lines.forEach((item,n)=>normalLine(item,guess+' line '+n));
}
// Pools never repeat the same line twice in a row, even when random() keeps returning 0.
{const same=dialogue.create({random:()=>0,leakThreshold:99});const seen=[];for(let n=0;n<6;n++)seen.push(same.respond('nope'+n,'Piece of cake').lines[0].text);
 check(seen.every((t,n)=>n===0||t!==seen[n-1]),'wrong roasts never repeat back to back');
 const chat=dialogue.create({random:()=>0,leakThreshold:99});const g1=chat.respond('hello','x'),g2=chat.respond('hi','x'),g3=chat.respond('hello again','x');
 check(g1.lines[0].text===FIRST&&g2.lines[0].text!==FIRST&&g2.lines[0].text!==g1.lines[1].text&&g3.lines[0].text!==g2.lines[0].text,'guard line only opens the first chat; greetings rotate');
 chat.resetLevel();check(chat.respond('hello','x').lines[0].text===FIRST,'guard line returns on a new level');
 const pools={greeting:'hello ',random:'asdf'};for(const [kind,prefix] of Object.entries(pools)){const d=dialogue.create({random:Math.random,leakThreshold:999});const texts=new Set();for(let n=0;n<400;n++){const r=d.respond(prefix+(kind==='random'?'':n),'x');texts.add(r.lines.at(-1).text);}check(texts.size>=10,kind+' pool has at least 10 lines (got '+texts.size+')');}
 const wrongTexts=new Set();const w=dialogue.create({random:Math.random,leakThreshold:999});for(let n=0;n<400;n++)wrongTexts.add(w.respond('nope','x').lines[0].text);check(wrongTexts.size>=10,'wrong-answer pool has at least 10 lines');
 const boss={id:'dietolove',boss:{pitch:1.45},leak:'x'};const b=dialogue.create({random:Math.random,leakThreshold:999});const bossTexts=new Set();for(let n=0;n<400;n++)bossTexts.add(b.respond('nope','Die to love',boss).lines[0].text);
 check(bossTexts.size>=10&&[...bossTexts].every(t=>!ROASTS.includes(t)),'boss stage has its own 10+ roasts');
 const near=dialogue.create().nearMiss({near:{line:'差一點'}});check(near.kind==='near'&&!near.leaked&&near.lines[0].text==='差一點'&&near.lines[0].mood==='blush','near miss uses the level line, shy');
 const bossNear=dialogue.create().nearMiss({boss:{pitch:1.45},near:{line:'吼'}});check(bossNear.lines[0].mood==='belt'&&bossNear.lines[0].pitch===1.45,'boss near miss is belted');
 check(dialogue.create().nearMiss({}).lines[0].text.includes('差一點點'),'near miss has a default line');}
const thisResult=dialogue.create().respond('this','Piece of cake');
check(thisResult.kind!=='greeting','this is not hi');
const loveYouResult=dialogue.create().respond('loveyou google','Piece of cake');
check(loveYouResult.kind==='love'&&dialogue.isLove('loveyou google'),'loveyou google now counts as a confession');
const googleishResult=dialogue.create().respond('googleish cute','Piece of cake');
check(googleishResult.kind==='praise'&&dialogue.isPraise('googleish cute'),'inclusive praise keywords remain praise chat too');

// Every incorrect nonempty submission counts, including chat and Chinese input.
const countAll=dialogue.create({random:()=>0,leakThreshold:3});
countAll.respond('hello','Piece of cake');
countAll.respond('你在嗎','Piece of cake');
const countThird=countAll.respond('asdfgh','Piece of cake');
check(countThird.leaked,'hello plus Chinese plus random leaks on third nonanswer');
const emojiStreak=dialogue.create({random:()=>0,leakThreshold:3});
emojiStreak.respond('🙂','Piece of cake');
emojiStreak.respond('你在嗎','Piece of cake');
check(emojiStreak.respond('asdfgh','Piece of cake').leaked,'emoji-only nonempty input counts toward streak');

// With a fixed threshold of 3, the third submission leaks the exact first answer and immediate blush line.
const sequence=dialogue.create({random:()=>0,leakThreshold:3});
check(!sequence.respond('one','Piece of cake').leaked,'first nonanswer is safe');
check(!sequence.respond('two','Piece of cake').leaked,'second nonanswer is safe');
const firstLeak=sequence.respond('three','Piece of cake');
check(firstLeak.leaked,'third nonanswer leaks');
exact(firstLeak.kind,'leak','first leak kind');
exact(firstLeak.lines.length,2,'first leak line count');
exact(firstLeak.lines[0].text,'煩死了！答案就是 Piece of cake 啦！……咦？我剛剛是不是說出來了？！','exact first leak');
exact(firstLeak.lines[1].text,BLUSH,'exact blush line');
exact(firstLeak.lines[0].mood,'normal','leak confession mood');
exact(firstLeak.lines[1].mood,'blush','blush mood');
normalLine(firstLeak.lines[0],'first leak confession');
normalLine(firstLeak.lines[1],'first leak blush');
exact(sequence.guard,1,'guard increments on first leak');

sequence.respond('four','Break a leg');
const secondLeak=sequence.respond('five','Break a leg');
check(!secondLeak.leaked,'fifth nonanswer does not leak');
const sixthLeak=sequence.respond('six','Break a leg');
check(sixthLeak.leaked,'sixth nonanswer leaks');
exact(sixthLeak.lines[0].text,'哼，這次我絕對不會再不小心說出 Break a leg 了……啊！又說出來了！','exact guarded later leak');
exact(sixthLeak.lines[1].text,BLUSH,'later leak blush line');
exact(sequence.guard,2,'guard persists and increments globally');

sequence.resetLevel();
check(sequence.guard===2,'resetLevel preserves global guard');
sequence.respond('new one','Cold turkey');
sequence.respond('new two','Cold turkey');
const levelLeak=sequence.respond('new three','Cold turkey');
check(levelLeak.leaked,'resetLevel starts a new third-streak');
exact(sequence.guard,3,'new level leak increments global guard');
sequence.reset();
exact(sequence.guard,0,'reset clears global guard');
const resetFirst=sequence.respond('again one','Bite the bullet');
sequence.respond('again two','Bite the bullet');
const resetLeak=sequence.respond('again three','Bite the bullet');
exact(resetLeak.lines[0].text,'煩死了！答案就是 Bite the bullet 啦！……咦？我剛剛是不是說出來了？！','reset restores first-leak wording');
check(resetFirst.lines[0].mood==='normal'&&!resetLeak.lines[1].leaked,'reset sequence is fresh and blush is text only');

// The answer is emitted as text data only, never as markup.
const unsafe=dialogue.create({leakThreshold:3});
const safe=unsafe.respond('one','<script>alert(1)</script>');
unsafe.respond('two','<script>alert(1)</script>');
const unsafeLeak=unsafe.respond('three','<script>alert(1)</script>');
check(!/[<>]/.test(unsafeLeak.lines[0].text),'leaked answer strips markup delimiters');
check(!/document|speechSynthesis/.test(require('node:fs').readFileSync(require('node:path').join(__dirname,'../src/dialogue.js'),'utf8')),'dialogue stays pure without DOM or speech');
check(safe.lines[0].lang==='zh-TW','safe normal response remains a normal line');

// Default leak threshold is drawn per level from 2, 3 or 4 (Math.floor(Math.random()*3)+2).
const seen=new Set();
for(let n=0;n<300;n++){const t=dialogue.create().threshold;check([2,3,4].includes(t),'threshold '+t+' is within 2-4');seen.add(t);}
exact(seen.size,3,'all of 2, 3 and 4 occur');
const realMath=Math.random;
try{
 for(const [roll,expected] of [[0,2],[.34,3],[.99,4]]){
  Math.random=()=>roll;const d=dialogue.create();exact(d.threshold,expected,'roll '+roll+' gives threshold '+expected);
  for(let n=1;n<expected;n++)check(!d.respond('x'+n,'Cut corners').leaked,'no leak before threshold '+expected+' (#'+n+')');
  check(d.respond('last','Cut corners').leaked,'leak exactly at threshold '+expected);
 }
 let rolls=[0,.99];Math.random=()=>rolls.shift()??0;
 const redraw=dialogue.create();exact(redraw.threshold,2,'first level threshold');redraw.resetLevel();exact(redraw.threshold,4,'resetLevel draws a new threshold');
}finally{Math.random=realMath;}

// Cat-startle leak: exact scream with the answer, then the pink shy line.
const startled=dialogue.create({leakThreshold:3}).startle('Spill the beans');
exact(startled.kind,'startle','startle kind');check(startled.leaked,'startle reveals the answer');
exact(startled.lines[0].text,'呀啊！哪來的貓叫聲嚇死我了！答案是 Spill the beans 啦！……不、不准偷聽！','exact startle line');
exact(startled.lines[1].mood,'blush','startle ends in blush');
startled.lines.forEach((item,n)=>normalLine(item,'startle line '+n));
check(!/[<>]/.test(dialogue.create().startle('<b>x</b>').lines[0].text),'startle answer strips markup');

// Voice choice: natural female zh-TW voices first, male voices last.
const v=(name,lang='zh-TW')=>({name,lang});
exact(dialogue.pickVoice([v('Microsoft Zhiwei Online (Natural) - Chinese (Taiwan)'),v('Microsoft Yating'),v('Google 國語（臺灣）'),v('Microsoft HsiaoChen Online (Natural) - Chinese (Taiwan)')]).name,'Microsoft HsiaoChen Online (Natural) - Chinese (Taiwan)','HsiaoChen Online preferred');
exact(dialogue.pickVoice([v('Microsoft Zhiwei'),v('Meijia'),v('Google 國語（臺灣）')]).name,'Google 國語（臺灣）','Google Taiwan before Meijia');
exact(dialogue.pickVoice([v('Microsoft Zhiwei'),v('Meijia')]).name,'Meijia','Meijia before male');
exact(dialogue.pickVoice([v('Some Male'),v('Some Female')]).name,'Some Female','Female keyword wins; Female is not mistaken for Male');
exact(dialogue.pickVoice([v('Microsoft Zhiwei')]).name,'Microsoft Zhiwei','male only as last resort');
exact(dialogue.pickVoice([v('Samantha','en-US'),v('Tingting','zh-CN')]),null,'no zh-TW voice leaves browser default');
exact(dialogue.pickVoice([v('Meijia','zh_TW')]).name,'Meijia','underscore locale accepted');

// Speech drops the deadpan 、 separators; stutters and slow lines elsewhere stay.
exact(dialogue.speakable(ROASTS[0]),'這麼簡單也能猜錯，你的英文老師在哭泣。','roast is spoken fluently');
exact(dialogue.speakable(BLUSH),BLUSH,'single stutter is kept');

console.log(`PASS ${checks} dialogue assertions`);
