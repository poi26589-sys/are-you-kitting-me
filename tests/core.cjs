const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const core=require('../src/core.js');
const ctx={window:{}};vm.createContext(ctx);vm.runInContext(require('./levels-source.cjs'),ctx);vm.runInContext(fs.readFileSync('src/art.js','utf8'),ctx);
const levels=ctx.window.KittingLevels;let checks=0;
function check(v,label){assert.ok(v,label);checks++;}
for(const [n,level] of levels.entries()){
 check(core.accepts(level,level.answer),level.id+' canonical');
 check(core.accepts(level,'  '+level.answer.toUpperCase()+'!!!  '),level.id+' case/punctuation');
 for(const alias of level.aliases)check(core.accepts(level,alias),level.id+' alias '+alias);
 check(!core.accepts(level,'completely wrong answer'),level.id+' reject wrong');
 check(level.example&&level.translation&&level.usage&&level.literal&&level.hints?.length===3&&level.punExplanation,level.id+' adult card complete');
 const svg=ctx.window.KittingArt.scene(n);check(svg.includes('data-prop=')&&svg.includes('role="button"'),level.id+' interactive SVG');
}
check(core.accepts(levels[8],"Steal Maya’s thunder!"),'possessive name');
check(!core.accepts(levels[0],'cake'),'no incomplete answer');
check(!core.accepts(levels[0],''),'no empty answer');
check(core.normalize('Piece.of—cake!!!')==='piece of cake','punctuation separators');
for(const [n,answer] of [[2,'spills the beans'],[3,'bites the bullet'],[6,'beats around the bush'],[8,"steals someone's thunder"],[9,'barks up the wrong tree']])check(core.accepts(levels[n],answer),'common third-person '+answer);
const clean=core.clean({current:500,solved:[0,1,1,-1,10,'2'],attempts:-5,sound:'false'});
check(clean.current===2&&clean.solved.join(',')==='0,1'&&clean.attempts===0&&clean.sound,'typed bounds and sequential current');
check(core.clean({current:9,solved:[9]}).solved.length===0&&core.clean({current:9,solved:[]}).current===0,'corruption cannot skip levels or leak collection');
for(const raw of ['[]','null','"bad"','{"solved":"bad"}','{broken']){
 const damaged=core.store({getItem(){return raw;},setItem(){throw Error('must not overwrite damaged data');}});
 damaged.save({current:1,solved:[0]});check(!damaged.persistent&&damaged.state.current===1,'corrupt save uses memory '+raw);
}
let denied=core.store({getItem(){throw Error('blocked');},setItem(){throw Error('blocked');}});
denied.save({current:2,solved:[0,1],attempts:3});check(!denied.persistent&&denied.state.current===2&&denied.state.solved.length===2,'memory fallback');
let corrupt=core.store({getItem(){return '{broken';},setItem(){}});check(corrupt.state.current===0,'corrupt json safe');
const data=new Map();const local=core.store({getItem(k){return data.get(k);},setItem(k,v){data.set(k,v);}});local.save({current:4,solved:[0,1,2,3],attempts:8,sound:false});
check(core.store({getItem(k){return data.get(k);}}).state.current===4,'saved progress resumes');
const sources=['src/app.js','src/core.js','src/art.js','src/index.html'].map(p=>fs.readFileSync(p,'utf8')).join('\n');
check(!/serviceWorker|caches\.|\.wasm|new AudioContext|Godot|<progress|id="loading"/.test(sources),'no engine worker boot audio or loader');
// Button-retirement plan: ~40% per level, never three armed levels in a row.
{let armed=0,longest=0;for(let r=0;r<5000;r++){const plan=core.retirementPlan();check(plan.length===10,'plan covers ten levels (core loaded without level data falls back to 10)');let run=0;for(const x of plan){run=x?run+1:0;longest=Math.max(longest,run);}armed+=plan.filter(Boolean).length;}
check(longest<=2,'never more than two consecutive armed levels');const rate=armed/50000;check(rate>.3&&rate<.45,'armed rate is about 40% (got '+rate.toFixed(3)+')');}
check(core.retirementPlan(()=>0).join()===[true,true,false,true,true,false,true,true,false,true].join(),'always-hit roll still breaks every third level');
check(core.retirementPlan(()=>.4).every(x=>!x)&&core.retirementPlan(()=>.39).filter(Boolean).length===7,'threshold is strictly below .4');
check(core.retirementPlan(()=>{throw Error('x')}).every(x=>!x)&&core.retirementPlan(()=>NaN).every(x=>!x),'broken random arms nothing');
// judge(): articles optional, near misses, one-letter typos on longer answers, never on the boss.
{const by=id=>levels.find(level=>level.id===id),J=(id,v)=>core.judge(by(id),v);
 for(const [id,v] of [['cake','the piece of cake'],['leg','broke a leg'],['beans','spill beans'],['cost','cost an arm and leg'],['corners','cutting the corners'],['thunder','steal the thunder'],['tree','barking up wrong tree'],['slippers','slipers'],['transparent','see-through'],['dietolove','dead also love'],['dietolove','DIE TO LOVE!']])check(J(id,v)==='correct',id+' accepts '+v);
 for(const [id,v] of [['cheetah','cheater'],['purrfect','perfect'],['dietolove','love to death'],['dietolove','dying to love'],['cake','easy as pie']])check(J(id,v)==='near'&&!core.accepts(by(id),v),id+' near miss '+v);
 for(const [id,v] of [['dietolove','die to live'],['tears','bears'],['cake','cake'],['leg','']])check(J(id,v)==='wrong',id+' rejects '+JSON.stringify(v));
 for(const level of levels)for(const word of level.near?.words||[])check(!core.accepts(level,word),level.id+' near word is never accepted: '+word);}
// levels.json: valid JSON, three-step hints that never give the answer away early, and a pun explanation.
{const raw=JSON.parse(fs.readFileSync('src/levels.json','utf8'));check(Array.isArray(raw)&&raw.length===levels.length,'src/levels.json parses as the level array');
 const norm=t=>String(t).toLowerCase().replace(/[\u2018\u2019]/g,"'").replace(/[^a-z' ]+/g,' ');
 for(const level of levels){
  check(Array.isArray(level.hints)&&level.hints.length===3&&level.hints.every(h=>typeof h==='string'&&h.trim().length>=8),level.id+' has three hint steps');
  check(new Set(level.hints).size===3,level.id+' hint steps are all different');
  const words=norm(level.answer).split(/\s+/).filter(w=>w.length>=3&&w!=='the'),whole=norm(level.answer).trim();
  for(const [n,hint] of level.hints.entries()){const h=' '+norm(hint)+' ';
   check(!h.includes(' '+whole+' '),level.id+' hint '+(n+1)+' never spells the whole answer');
   if(n<2)check(words.every(w=>!h.includes(' '+w+' ')),level.id+' hint '+(n+1)+' contains no answer word');}
  check(typeof level.punExplanation==='string'&&level.punExplanation.length>=30&&norm(level.punExplanation).includes(norm(level.answer).split(/\s+/).find(w=>w.length>=3)||''),level.id+' has a pun explanation that names the answer');
  check(!('hint' in level),level.id+' uses hints[] instead of the old single hint');}}
console.log(`PASS ${checks} core/content/SVG checks across all ${levels.length} levels`);
