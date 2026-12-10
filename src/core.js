(function(root){
 'use strict';
 const KEY='kitting-lite-v1';
 function normalize(value){
  return String(value).normalize('NFKC').toLowerCase().replace(/[’'`]/g,'').replace(/[^a-z0-9]+/g,' ').trim().replace(/\s+/g,' ');
 }
 // Articles are optional ("a piece of cake" = "piece of cake", "cut the corners" = "cut corners").
 function bare(text){return text.split(' ').filter(word=>word&&word!=='a'&&word!=='an'&&word!=='the').join(' ');}
 // Edit distance with an early exit once it exceeds max (we only ever ask "is it <= 1?").
 function within(a,b,max){
  if(Math.abs(a.length-b.length)>max)return false;
  let prev=Array.from({length:b.length+1},(_,n)=>n);
  for(let i=1;i<=a.length;i++){
   const row=[i];let best=i;
   for(let j=1;j<=b.length;j++){const cost=a[i-1]===b[j-1]?0:1;row[j]=Math.min(prev[j]+1,row[j-1]+1,prev[j-1]+cost);if(row[j]<best)best=row[j];}
   if(best>max)return false;prev=row;
  }
  return prev[b.length]<=max;
 }
 // Near misses: right idea, wrong word (cheater for cheetah, perfect for purrfect). Checked
 // before the typo allowance so "perfect" is never accepted as a one-letter slip of "purfect".
 function isNear(level,value){
  const answer=bare(normalize(value));
  return !!answer&&(level.near?.words||[]).some(word=>bare(normalize(word))===answer);
 }
 // "correct" | "near" | "wrong".
 function judge(level,value){
  if(exact(level,value))return 'correct';
  if(isNear(level,value))return 'near';
  // One slip of the finger is forgiven on longer answers, never on the boss stage, where a
  // single letter is the whole joke (die to love / die to live).
  const answer=bare(normalize(value));
  if(!level.boss&&answer.replace(/ /g,'').length>=6&&[level.answer,...level.aliases].some(x=>{const want=bare(normalize(x));return want.replace(/ /g,'').length>=6&&within(answer,want,1);}))return 'correct';
  return 'wrong';
 }
 function accepts(level,value){return judge(level,value)==='correct';}
 function exact(level,value){
  const answer=normalize(value);
  if(!answer)return false;
  if([level.answer,...level.aliases].some(x=>normalize(x)===answer))return true;
  if(answer&&[level.answer,...level.aliases].some(x=>bare(normalize(x))===bare(answer)))return true;
  const inflections={beans:['spills the beans'],bullet:['bites the bullet'],turkey:['goes cold turkey','quitting cold turkey'],bush:['beats around the bush','beats about the bush'],tree:['barks up the wrong tree']};
  if((inflections[level.id]||[]).some(x=>x===answer||bare(x)===bare(answer)))return true;
  if(level.id==='cost'&&/^costs? (me|you|him|her|us|them) an arm and a leg$/.test(answer))return true;
  // Possessive is an open slot, not a different idiom (e.g. Maya's thunder).
  return level.id==='thunder' && (/^(steal|steals|stealing|stole) (someones|somebodys|my|your|his|her|their|our|[a-z]+s) thunder$/.test(answer)||/^(steal|steals|stealing|stole|stolen) thunder$/.test(bare(answer)));
 }
 const MAX_MS=100*60*60*1000-1;
 // The level count comes from the loaded level data; saves and results written
 // before levels 11-15 existed carry no total and were 10-level runs.
 const LEGACY_TOTAL=10;
 function levelCount(){const list=root.KittingLevels;return Array.isArray(list)&&list.length?list.length:LEGACY_TOTAL;}
 function resultTotal(r){return r&&r.total!==undefined?r.total:LEGACY_TOTAL;}
 const bounded=(n,max)=>Number.isFinite(n)?Math.max(0,Math.min(max,Math.floor(n))):0;
 function blankRun(){return {elapsedMs:0,attempts:0,mistakes:0,solved:[],started:false,finished:false};}
 function cleanRun(value){
  const run=blankRun();if(!value||typeof value!=='object')return run;
  const total=levelCount();
  run.solved=Array.isArray(value.solved)?[...new Set(value.solved.filter(n=>Number.isInteger(n)&&n>=0&&n<total))].sort((a,b)=>a-b):[];
  run.elapsedMs=bounded(value.elapsedMs,MAX_MS);
  run.attempts=Math.max(run.solved.length,bounded(value.attempts,99999));
  run.mistakes=Math.min(run.attempts-run.solved.length,bounded(value.mistakes,99999));
  run.started=value.started===true||run.attempts>0||run.elapsedMs>0;
  run.finished=value.finished===true&&run.started&&run.solved.length>0;
  return run;
 }
 function validResult(r){
  if(!r||typeof r!=='object')return false;
  const total=resultTotal(r);
  return Number.isInteger(total)&&total>=1&&total<=levelCount()&&Number.isInteger(r.elapsedMs)&&r.elapsedMs>=0&&r.elapsedMs<=MAX_MS&&Number.isInteger(r.solved)&&r.solved>=0&&r.solved<=total&&Number.isInteger(r.attempts)&&r.attempts>=r.solved&&r.attempts<=99999&&Number.isInteger(r.mistakes)&&r.mistakes>=0&&r.mistakes<=r.attempts-r.solved&&r.complete===(r.solved===total);
 }
 function copyResult(r){return {elapsedMs:r.elapsedMs,attempts:r.attempts,mistakes:r.mistakes,solved:r.solved,complete:r.complete,total:resultTotal(r)};}
 function blank(){return {version:2,current:0,solved:[],attempts:0,sound:true,sfx:true,music:true,musicVolume:.35,run:blankRun(),bestMs:null,bestResult:null,lastResult:null};}
 function clean(value){
  const next=blank();
  if(!value||typeof value!=='object'||Array.isArray(value))return next;
  const total=levelCount();
  if(Array.isArray(value.solved)){
   const solved=new Set(value.solved.filter(n=>Number.isInteger(n)&&n>=0&&n<total));
   for(let n=0;n<total&&solved.has(n);n++)next.solved.push(n);
  }
  if(Number.isInteger(value.current))next.current=Math.max(0,Math.min(total-1,next.solved.length,value.current));
  if(Number.isInteger(value.attempts))next.attempts=Math.max(0,Math.min(99999,value.attempts));
  if(typeof value.sound==='boolean')next.sound=value.sound;
  // A v1 speech mute also defaults newly introduced channels to muted.
  next.sfx=typeof value.sfx==='boolean'?value.sfx:next.sound;
  next.music=typeof value.music==='boolean'?value.music:next.sound;
  if(typeof value.musicVolume==='number'&&Number.isFinite(value.musicVolume))next.musicVolume=Math.max(0,Math.min(1,value.musicVolume));
  next.run=cleanRun(value.run);
  // A best time only counts for a full run of the current level set; an older
  // 10-level best is not comparable with a 15-level run and is retired.
  if(validResult(value.bestResult)&&value.bestResult.complete&&resultTotal(value.bestResult)===total&&value.bestMs===value.bestResult.elapsedMs&&next.solved.length===total){
   next.bestMs=value.bestResult.elapsedMs;next.bestResult=copyResult(value.bestResult);
  }
  if(validResult(value.lastResult))next.lastResult=copyResult(value.lastResult);
  return next;
 }
 function validStored(value){
  if(!value||typeof value!=='object'||Array.isArray(value)||![1,2].includes(value.version))return false;
  if(!Number.isInteger(value.current)||value.current<0||value.current>levelCount()-1||!Array.isArray(value.solved))return false;
  if(!Number.isInteger(value.attempts)||value.attempts<0||value.attempts>99999||typeof value.sound!=='boolean')return false;
  const safe=clean(value);
  if(safe.current!==value.current||safe.solved.length!==value.solved.length||!safe.solved.every((n,i)=>n===value.solved[i]))return false;
  if(value.version===1)return true;
  if(typeof value.sfx!=='boolean'||typeof value.music!=='boolean'||typeof value.musicVolume!=='number'||value.musicVolume<0||value.musicVolume>1||!Number.isFinite(value.musicVolume))return false;
  if(!value.run||Object.keys(safe.run).some(k=>JSON.stringify(safe.run[k])!==JSON.stringify(value.run[k])))return false;
  if(!safe.run.solved.every(n=>safe.solved.includes(n)))return false;
  // A genuine best from an older, smaller level set is valid data; clean() retires it.
  const retiredBest=value.bestMs!==null&&validResult(value.bestResult)&&value.bestResult.complete&&value.bestMs===value.bestResult.elapsedMs&&resultTotal(value.bestResult)!==levelCount();
  if(!retiredBest&&(value.bestMs!==safe.bestMs||(value.bestMs===null?value.bestResult!==null:!validResult(value.bestResult)||!value.bestResult.complete)))return false;
  return value.lastResult===null||(validResult(value.lastResult)&&value.lastResult.solved<=safe.solved.length);
 }
 function store(storage){
  let state=blank(),persistent=true,memoryOnly=false;
  try{const raw=storage.getItem(KEY);if(raw){const parsed=JSON.parse(raw);if(!validStored(parsed)){persistent=false;memoryOnly=true;}else state=clean(parsed);}}catch(_){persistent=false;memoryOnly=true;}
  return {
   get state(){return state;},get persistent(){return persistent;},
   save(next){state=clean(next);if(memoryOnly)return state;try{storage.setItem(KEY,JSON.stringify(state));persistent=true;}catch(_){persistent=false;}return state;}
  };
 }
 // Which levels arm the 25-second "button goes off duty" prank this round:
 // each level ~40%, never three armed levels in a row.
 function retirementPlan(random=Math.random,count=levelCount(),chance=.4){
  const plan=[];
  for(let n=0;n<count;n++){
   let roll=1;try{roll=Number(random());}catch(_){}
   plan.push(!(plan[n-1]&&plan[n-2])&&Number.isFinite(roll)&&roll<chance);
  }
  return plan;
 }
 const api={normalize,accepts,judge,isNear,clean,validStored,store,blank,blankRun,retirementPlan,levelCount,MAX_MS,KEY};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.KittingCore=api;
})(typeof window==='undefined'?globalThis:window);
