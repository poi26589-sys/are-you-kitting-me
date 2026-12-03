const assert=require('node:assert/strict');
const dialogue=require('../src/dialogue.js');

let checks=0;
function check(value,label){assert.ok(value,label);checks++;}
function exact(value,label){assert.equal(value,label);checks++;}
function normalLine(item,label){
 exact(item.lang,'zh-TW',label+' language');
 exact(item.rate,.95,label+' rate');
 exact(item.pitch,1.15,label+' pitch');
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
for(const word of ['pretty','beautiful','gorgeous','cute']){
 check(dialogue.isPraise('  MISS, GOOGLE!!! is '+word.toUpperCase()+'  '),word+' praise word');
}
check(dialogue.isPraise('google\n...\t cute'),'punctuation and whitespace normalize');
check(dialogue.isPraise('googleish cute'),'google substring follows the specified inclusive summon rule');
check(dialogue.isPraise('MissGoogleIsSoPretty'),'summon does not require spaces around its keywords');
check(!dialogue.isPraise('google adorable'),'unlisted compliment is not praise');
check(!dialogue.isPraise('cute'),'compliment without google is not praise');
check(dialogue.isLove('GOOGLE — I LOVE, YOU!'),'love phrase tolerates punctuation and case');
check(!dialogue.isLove('google loveyou'),'loveyou is not the love you phrase');
check(!dialogue.isLove('google love  yourself'),'different love phrase is not love');
check(dialogue.isLove('googleish love you'),'love also accepts any string containing google');

// Existing generic roast strings remain available verbatim and are selected by random().
for(let n=0;n<ROASTS.length;n++){
 const instance=dialogue.create({random:()=>n/ROASTS.length});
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
const thisResult=dialogue.create().respond('this','Piece of cake');
check(thisResult.kind!=='greeting','this is not hi');
const loveYouResult=dialogue.create().respond('loveyou google','Piece of cake');
check(loveYouResult.kind!=='love'&&!dialogue.isLove('loveyou google'),'loveyou is not love');
const googleishResult=dialogue.create().respond('googleish cute','Piece of cake');
check(googleishResult.kind==='praise'&&dialogue.isPraise('googleish cute'),'inclusive praise keywords remain praise chat too');

// Every incorrect nonempty submission counts, including chat and Chinese input.
const countAll=dialogue.create({random:()=>0});
countAll.respond('hello','Piece of cake');
countAll.respond('你在嗎','Piece of cake');
const countThird=countAll.respond('asdfgh','Piece of cake');
check(countThird.leaked,'hello plus Chinese plus random leaks on third nonanswer');
const emojiStreak=dialogue.create({random:()=>0});
emojiStreak.respond('🙂','Piece of cake');
emojiStreak.respond('你在嗎','Piece of cake');
check(emojiStreak.respond('asdfgh','Piece of cake').leaked,'emoji-only nonempty input counts toward streak');

// The third submission leaks the exact first answer and immediate blush line.
const sequence=dialogue.create({random:()=>0});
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
const unsafe=dialogue.create();
const safe=unsafe.respond('one','<script>alert(1)</script>');
unsafe.respond('two','<script>alert(1)</script>');
const unsafeLeak=unsafe.respond('three','<script>alert(1)</script>');
check(!/[<>]/.test(unsafeLeak.lines[0].text),'leaked answer strips markup delimiters');
check(!/document|speechSynthesis/.test(require('node:fs').readFileSync(require('node:path').join(__dirname,'../src/dialogue.js'),'utf8')),'dialogue stays pure without DOM or speech');
check(safe.lines[0].lang==='zh-TW','safe normal response remains a normal line');

console.log(`PASS ${checks} dialogue assertions`);
