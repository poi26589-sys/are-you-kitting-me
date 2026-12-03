const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');

let checks=0;
function check(value,label){assert.ok(value,label);checks++;}
function equal(actual,expected,label){assert.equal(actual,expected,label);checks++;}
function near(actual,expected,label){assert.ok(Math.abs(actual-expected)<1e-9,`${label}: ${actual} !== ${expected}`);checks++;}

const browserSandbox={window:{}};
let browserContextReads=0;
Object.defineProperty(browserSandbox.window,'AudioContext',{get(){browserContextReads++;return null;}});
vm.createContext(browserSandbox);
vm.runInContext(fs.readFileSync(require.resolve('../src/audio.js'),'utf8'),browserSandbox);
check(browserSandbox.window.KittingAudio&&typeof browserSandbox.window.KittingAudio.create==='function','browser IIFE exports KittingAudio.create');
equal(browserContextReads,0,'browser IIFE boot does not read AudioContext');

class Param{
 constructor(value=0){this.value=value;this.events=[];this.ramps=[];this.cancels=[];}
 setValueAtTime(value,time){this.value=value;this.events.push([value,time]);return this;}
 linearRampToValueAtTime(value,time){this.value=value;this.ramps.push([value,time]);return this;}
 cancelScheduledValues(time){this.cancels.push(time);return this;}
}
class GainNode{
 constructor(ctx){this.ctx=ctx;this.gain=new Param(1);this.connections=[];this.disconnected=false;ctx.gains.push(this);}
 connect(node){this.connections.push(node);return node;}
 disconnect(){this.disconnected=true;this.connections=[];}
}
class BufferSource{
 constructor(ctx){this.ctx=ctx;this.loop=false;this.buffer=null;this.onended=null;this.active=false;this.disconnected=false;ctx.sources.push(this);}
 connect(node){this.node=node;return node;}
 start(){this.active=true;this.ctx.activeLoops++;}
 stop(){
  if(!this.active)return;
  this.active=false;this.ctx.activeLoops--;
  if(typeof this.onended==='function')this.onended();
 }
 disconnect(){this.disconnected=true;}
}
class Oscillator{
 constructor(ctx){this.ctx=ctx;this.frequency=new Param(0);this.onended=null;this.active=false;this.disconnected=false;this.type='sine';ctx.oscillators.push(this);}
 connect(node){this.node=node;return node;}
 start(){this.active=true;this.ctx.activeVoices++;}
 stop(){
  if(!this.active)return;
  // A live cue keeps its voice until the later onended event; eviction and
  // destroy clear onended first and release the fake voice immediately.
  if(this.onended===null){this.active=false;this.ctx.activeVoices--;}
 }
 disconnect(){this.disconnected=true;}
}
class FakeAudioContext{
 static instances=[];
 static resumeReject=false;
 static deferResume=false;
 constructor(){
  this.sampleRate=8000;this.currentTime=0;this.destination={};this.state='running';this.gains=[];this.sources=[];this.oscillators=[];this.activeLoops=0;this.activeVoices=0;this.resumeCalls=0;this.suspendCalls=0;this.closeCalls=0;this.resumeResolver=null;
  FakeAudioContext.instances.push(this);
 }
 createGain(){return new GainNode(this);}
 createBuffer(channels,length,rate){
  this.bufferArgs=[channels,length,rate];this.bufferCreates=(this.bufferCreates||0)+1;
  return {getChannelData:()=>new Float32Array(length)};
 }
 createBufferSource(){return new BufferSource(this);}
 createOscillator(){return new Oscillator(this);}
 resume(){
  this.resumeCalls++;
  if(FakeAudioContext.resumeReject)return Promise.reject(new Error('resume blocked'));
  if(FakeAudioContext.deferResume)return new Promise(resolve=>{this.resumeResolver=()=>{this.state='running';resolve();};});
  this.state='running';return Promise.resolve();
 }
 resolveResume(){if(this.resumeResolver){const resolve=this.resumeResolver;this.resumeResolver=null;resolve();}}
 suspend(){this.suspendCalls++;this.state='suspended';return Promise.resolve();}
 close(){this.closeCalls++;this.state='closed';return Promise.resolve();}
}

let AudioCtor=FakeAudioContext;
let contextReads=0;
let speechReads=0;
Object.defineProperty(globalThis,'AudioContext',{configurable:true,get(){contextReads++;return AudioCtor;}});
Object.defineProperty(globalThis,'speechSynthesis',{configurable:true,get(){speechReads++;throw new Error('speech must not be touched');}});
const audioApi=require('../src/audio.js');

// Boot and pre-activation calls do not inspect AudioContext or speech.
const beforeContexts=FakeAudioContext.instances.length;
const silent=audioApi.create({music:false,sfx:false,volume:9});
equal(silent.status,'idle','initial status is idle');
silent.configure({music:true,sfx:true,volume:.4});
silent.duck(true);silent.setPaused(true);silent.cue('tap');
equal(FakeAudioContext.instances.length,beforeContexts,'pre-activation calls create no context');
equal(contextReads,0,'boot does not read AudioContext');
equal(speechReads,0,'audio module does not read speech');

// A normal instance has one context and one looping source despite repeated activation.
const audio=audioApi.create({music:true,sfx:true,volume:.35});
audio.activate();
const ctx=FakeAudioContext.instances[0];
check(ctx,'activate creates a context only after the gesture');
equal(FakeAudioContext.instances.length,1,'one context after first activation');
equal(ctx.sources.length,1,'one buffer source created');
equal(ctx.activeLoops,1,'one active music loop');
equal(ctx.bufferCreates,1,'music PCM buffer generated once');
equal(audio.status,'active','active status');
audio.activate();audio.activate();
equal(FakeAudioContext.instances.length,1,'repeated activate does not duplicate context');
equal(ctx.sources.length,1,'repeated activate does not duplicate loop');

// All named SFX work and the active voice pool stays bounded.
for(const name of ['tap','hint','correct','wrong','complete'])audio.cue(name);
for(let i=0;i<40;i++)audio.cue('tap');
check(ctx.activeVoices<=8,'active SFX voices are bounded at eight');
check(ctx.gains.length>=3,'master, music and SFX gains exist');
const master=ctx.gains[0],music=ctx.gains[1],sfx=ctx.gains[2];
near(sfx.gain.value,1,'SFX gain is independent');
near(music.gain.value,.35,'BGM gain follows configured volume');

// Cartoon cues are scheduled through the existing SFX graph and remain one
// logical voice each, even when they contain several note/frequency events.
const newCueNames=['crack','clang','spill','pop','cat','victory','whoosh','cat-flop'];
const newCueStart=ctx.oscillators.length;
for(const name of newCueNames)audio.cue(name);
equal(ctx.oscillators.length,newCueStart+newCueNames.length,'all new cues create oscillators');
const newCueOscillators=ctx.oscillators.slice(newCueStart);
check(newCueOscillators.every(osc=>osc.node&&osc.node.connections.includes(sfx)),'new cues route through the existing SFX gain');
check(newCueOscillators.some(osc=>osc.frequency.ramps.length>3),'new cues schedule frequency sequences');
const clangOscillator=newCueOscillators[1];
check(clangOscillator.frequency.ramps.length>=10,'clang schedules falling vibrato motion');
const victoryOscillator=newCueOscillators[5];
check(victoryOscillator.frequency.ramps.some(event=>event[0]===1046.5&&event[1]===.75),'victory fanfare reaches its final note at three quarters of a second');
check(newCueOscillators[6].frequency.ramps.some(event=>event[0]===80),'retiring button whoosh slides down sharply');
check(newCueOscillators[7].frequency.ramps.some(event=>event[0]===40),'cat flop has short low slap');
check(ctx.activeVoices<=8,'new cue burst remains bounded at eight voices');
const meowStart=ctx.oscillators.length;audio.cue('meow');
equal(ctx.oscillators.length,meowStart+1,'meow is one logical voice');
const meowOsc=ctx.oscillators[meowStart];
check(meowOsc.node.connections.includes(sfx)&&meowOsc.type==='sine','meow is a soft sine voice routed through SFX');
check(meowOsc.frequency.ramps.some(event=>event[0]>=1000)&&meowOsc.frequency.ramps.length>3,'meow rises to a high, gentle peak');
check(ctx.activeVoices<=8,'meow keeps the voice cap');
const purrStart=ctx.oscillators.length;audio.cue('purr');equal(ctx.oscillators.length,purrStart+1,'purr is one logical voice');
const purrOsc=ctx.oscillators[purrStart];
check(purrOsc.type==='sawtooth'&&purrOsc.frequency.ramps.every(event=>event[0]<90),'purr is a low warm buzz under 90Hz');
check(Math.max(...purrOsc.frequency.ramps.map(event=>event[1]))>=1.4,'purr lasts about 1.5 seconds');
const purrGain=purrOsc.node;
check(purrGain&&purrGain.gain.ramps.length>40,'purr gain pulses (tremolo) instead of a flat envelope');

const mutedNewCueStart=ctx.oscillators.length;
audio.configure({sfx:false});
for(const name of newCueNames)audio.cue(name);
equal(ctx.oscillators.length,mutedNewCueStart,'muted SFX blocks every new cue');
audio.configure({sfx:true});

audio.duck(true);near(music.gain.value,.07,'duck lowers BGM to twenty percent');near(sfx.gain.value,1,'duck leaves SFX unchanged');
audio.duck(false);near(music.gain.value,.35,'duck off restores configured BGM gain');

audio.setPaused(true);near(master.gain.value,0,'pause mutes master immediately');equal(ctx.suspendCalls,1,'pause suspends context');equal(audio.status,'paused','paused status');
audio.setPaused(false);near(master.gain.value,1,'resume restores fixed master gain');check(ctx.resumeCalls>=2,'resume uses existing context');equal(FakeAudioContext.instances.length,1,'pause resume does not create context');
const pausedNewCueStart=ctx.oscillators.length;
audio.setPaused(true);
for(const name of newCueNames)audio.cue(name);
equal(ctx.oscillators.length,pausedNewCueStart,'paused audio blocks every new cue');
audio.setPaused(false);

// Configuration stops/restarts music without making a second active loop.
audio.configure({music:false,volume:.6});equal(ctx.activeLoops,0,'music off stops loop');near(master.gain.value,1,'configure keeps master fixed while BGM changes');near(music.gain.value,.6,'configure updates BGM gain');
audio.configure({music:true});equal(ctx.activeLoops,1,'music on restarts one loop');equal(ctx.bufferCreates,1,'restarting music reuses PCM buffer');
 const oscillatorsBefore=ctx.oscillators.length;
 audio.configure({volume:0});near(music.gain.value,0,'BGM volume zero mutes only music');near(sfx.gain.value,1,'BGM volume zero keeps SFX gain on');audio.cue('correct');equal(ctx.oscillators.length,oscillatorsBefore+1,'BGM volume zero still permits SFX');
 audio.configure({sfx:false});near(sfx.gain.value,0,'SFX off mutes its gain immediately');equal(ctx.activeVoices,0,'SFX off stops existing voices');audio.cue('correct');equal(ctx.oscillators.length,oscillatorsBefore+1,'SFX off suppresses cues');
 audio.configure({sfx:true,volume:.6});near(sfx.gain.value,1,'SFX can be enabled independently');audio.cue('correct');equal(ctx.oscillators.length,oscillatorsBefore+2,'re-enabled SFX creates a voice');check(ctx.activeVoices<=8,'re-enabled SFX remains bounded');
const lastOscillator=ctx.oscillators[ctx.oscillators.length-1];
const lastVoiceGain=ctx.gains[ctx.gains.length-1];
check(lastOscillator.frequency.ramps.some(event=>event[0]===790.75&&event[1]===.005),'SFX frequency uses a short ramp');
check(lastVoiceGain.gain.events.some(event=>event[0]===.18&&event[1]===.15)&&lastVoiceGain.gain.ramps.some(event=>event[0]===0&&event[1]===.18),'SFX gain has a thirty millisecond release ramp');

// Destroy is quiet, closes resources, and permits a clean later activation.
audio.destroy();equal(audio.status,'destroyed','destroyed status');equal(ctx.activeLoops,0,'destroy stops music');equal(ctx.activeVoices,0,'destroy stops voices');equal(ctx.closeCalls,1,'destroy closes context');audio.activate();equal(FakeAudioContext.instances.length,2,'activate after destroy recreates context');equal(FakeAudioContext.instances[1].activeLoops,1,'recreated context has one loop');audio.destroy();

(async()=>{
 // Constructor rejection/missing constructor is contained and retryable.
 class ThrowContext{constructor(){throw new Error('constructor blocked');}}
 AudioCtor=ThrowContext;
 const blocked=audioApi.create();
 blocked.activate();blocked.configure({music:false});blocked.cue('tap');blocked.duck(true);blocked.setPaused(true);blocked.setPaused(false);
 equal(blocked.status,'blocked','constructor rejection becomes blocked status');
 AudioCtor=FakeAudioContext;blocked.activate();
 equal(FakeAudioContext.instances.length,3,'constructor rejection retries without a duplicate context');blocked.destroy();
 AudioCtor=null;
 const missing=audioApi.create();missing.activate();equal(missing.status,'blocked','missing constructor becomes blocked status');
 AudioCtor=FakeAudioContext;missing.activate();
 equal(FakeAudioContext.instances.length,4,'missing constructor retries on a later gesture');missing.destroy();

 // A rejected resume is consumed, then a later gesture recovers the same context.
 FakeAudioContext.resumeReject=true;
 const resumeBlocked=audioApi.create();resumeBlocked.activate();
 const retryContext=FakeAudioContext.instances[4];
 await new Promise(resolve=>setImmediate(resolve));
 equal(resumeBlocked.status,'blocked','rejected resume marks the instance blocked');
 const contextCount=FakeAudioContext.instances.length;
 FakeAudioContext.resumeReject=false;resumeBlocked.activate();
 await new Promise(resolve=>setImmediate(resolve));
 equal(resumeBlocked.status,'active','later activate retries and restores active status');
 equal(FakeAudioContext.instances.length,contextCount,'resume retry reuses the existing context');
 resumeBlocked.setPaused(true);FakeAudioContext.resumeReject=false;resumeBlocked.setPaused(false);
 await new Promise(resolve=>setImmediate(resolve));
 equal(resumeBlocked.status,'active','setPaused(false) after recovery keeps SFX-ready active status');
 resumeBlocked.cue('tap');check(retryContext.oscillators.length>0,'recovered context accepts SFX');resumeBlocked.destroy();

 // If resume resolves after pause, the callback must keep the graph muted and suspend again.
 FakeAudioContext.deferResume=true;
 const pending=audioApi.create();pending.activate();
 const pendingContext=FakeAudioContext.instances[5];
 pending.setPaused(true);pendingContext.resolveResume();
 await new Promise(resolve=>setImmediate(resolve));
 near(pendingContext.gains[0].gain.value,0,'pending resume resolving after pause keeps master muted');
 equal(pending.status,'paused','pending resume resolving after pause keeps paused status');
 check(pendingContext.suspendCalls>=2,'pending resume resolving after pause suspends again');
 const pendingOscillators=pendingContext.oscillators.length;pending.cue('tap');equal(pendingContext.oscillators.length,pendingOscillators,'paused pending context does not play SFX');pending.destroy();
 FakeAudioContext.deferResume=false;
 equal(speechReads,0,'no speech access during all audio operations');
 console.log(`PASS ${checks} audio assertions`);
})().catch(error=>{console.error(error);process.exitCode=1;});
