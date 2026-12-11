(function(root, factory){
 'use strict';
 var api=factory(root);
 if(typeof module==='object'&&module.exports)module.exports=api;
 else if(root)root.KittingAudio=api;
})(typeof window!=='undefined'?window:(typeof globalThis!=='undefined'?globalThis:this),function(root){
 'use strict';

 var DEFAULTS={music:true,sfx:true,volume:.35};
 var SFX={
  tap:{frequency:392,duration:.075,volume:.16,type:'triangle',slide:0},
  hint:{frequency:587.33,duration:.14,volume:.14,type:'sine',slide:110},
  correct:{frequency:659.25,duration:.18,volume:.18,type:'triangle',slide:131.5},
  wrong:{frequency:174.61,duration:.18,volume:.15,type:'sine',slide:-43.65},
  complete:{frequency:523.25,duration:.42,volume:.2,type:'triangle',slide:261.63},
  whoosh:{frequency:1500,duration:.32,volume:.17,type:'sawtooth',slide:-1420},
  'cat-flop':{frequency:140,duration:.1,volume:.22,type:'triangle',slide:-100},
  crack:{duration:.16,volume:.23,type:'square',sequence:[
   {at:0,frequency:1760,slide:-540,duration:.025},
   {at:.026,frequency:430,slide:90,duration:.11}
  ]},
  clang:{frequency:1180,duration:.68,volume:.28,type:'sawtooth',slide:-820,vibrato:58,vibratoRate:11},
  spill:{duration:.38,volume:.14,type:'sine',sequence:[
   {at:0,frequency:740,slide:-110,duration:.08},
   {at:.07,frequency:660,slide:-130,duration:.1},
   {at:.16,frequency:570,slide:-150,duration:.1},
   {at:.26,frequency:460,slide:-100,duration:.1}
  ]},
  // UI button press: a tiny wooden "tock" (quieter and shorter than the mechanism tap).
  press:{frequency:880,duration:.045,volume:.09,type:'triangle',slide:-260},
  // Wrong answer rebound: the input springs back like a rubber band ("bwoing-oing").
  rebound:{duration:.36,volume:.12,type:'sine',sequence:[
   {at:0,frequency:260,slide:-90,duration:.09},
   {at:.09,frequency:330,slide:-120,duration:.09},
   {at:.18,frequency:240,slide:-80,duration:.08},
   {at:.26,frequency:290,slide:-110,duration:.1}
  ]},
  // Win easter egg: rubber stamp "ka-chunk" + sparkle as the BINGO stamp lands.
  stamp:{duration:.5,volume:.17,type:'triangle',sequence:[
   {at:0,frequency:110,slide:-50,duration:.07},
   {at:.07,frequency:1568,slide:0,duration:.08},
   {at:.15,frequency:2093,slide:0,duration:.08},
   {at:.23,frequency:2637,slide:-200,duration:.25}
  ]},
  pop:{duration:.13,volume:.2,type:'triangle',sequence:[
   {at:0,frequency:180,slide:500,duration:.035},
   {at:.035,frequency:760,slide:-70,duration:.08}
  ]},
  cat:{duration:.42,volume:.16,type:'triangle',sequence:[
   {at:0,frequency:330,slide:170,duration:.16},
   {at:.15,frequency:500,slide:-80,duration:.16},
   {at:.31,frequency:410,slide:-45,duration:.1}
  ]},
  // Soft, high "mew~": rising onset, bright peak, gentle falling tail.
  meow:{duration:.58,volume:.12,type:'sine',sequence:[
   {at:0,frequency:640,slide:380,duration:.14},
   {at:.13,frequency:1020,slide:90,duration:.16},
   {at:.28,frequency:1110,slide:-260,duration:.16},
   {at:.43,frequency:850,slide:-230,duration:.15}
  ]},
  // Rubber-hose "boing!": a short, high, wobbling spring-mew.
  boing:{duration:.34,volume:.13,type:'sine',sequence:[
   {at:0,frequency:420,slide:820,duration:.06},
   {at:.06,frequency:1240,slide:-560,duration:.07},
   {at:.13,frequency:700,slide:420,duration:.06},
   {at:.19,frequency:1120,slide:-520,duration:.13}
  ]},
  // Fluffed-up meltdown: a low, raspy growl-hiss.
  hiss:{duration:.62,volume:.11,type:'sawtooth',sequence:[
   {at:0,frequency:210,slide:-70,duration:.22},
   {at:.2,frequency:170,slide:60,duration:.2},
   {at:.4,frequency:230,slide:-120,duration:.2}
  ]},
  // Warm ~1.5s purr: a low buzzy tone, slowly wandering in pitch, whose
  // loudness pulses ~22 times a second like a cat's rumble.
  purr:{frequency:72,slide:-10,duration:1.5,volume:.2,type:'sawtooth',vibrato:3,vibratoRate:1.4,tremolo:.85,tremoloRate:22},
  victory:{duration:.75,volume:.23,type:'triangle',sequence:[
   {at:0,frequency:523.25,slide:15,duration:.18},
   {at:.18,frequency:659.25,slide:18,duration:.18},
   {at:.36,frequency:783.99,slide:24,duration:.18},
   {at:.54,frequency:1046.5,slide:0,duration:.21}
  ]}
 };
 var MUSIC_NOTES=[261.63,329.63,392,329.63,293.66,349.23,440,349.23];

 function finite(value,fallback){
  return typeof value==='number'&&isFinite(value)?value:fallback;
 }
 function volume(value,fallback){
  var next=finite(value,fallback);
  return Math.max(0,Math.min(1,next));
 }
 function safe(fn){
  try{return fn();}catch(_){return undefined;}
 }
 function consume(value,onReject,onResolve){
  var then,chain;
  if(!value)return;
  try{then=value.then;}catch(error){safe(function(){onReject(error);});return;}
  if(typeof then!=='function')return;
  try{
   chain=then.call(value,function(result){if(typeof onResolve==='function')safe(function(){onResolve(result);});},function(reason){safe(function(){onReject(reason);});});
  }catch(error2){safe(function(){onReject(error2);});return;}
  // A hostile thenable can return another rejected promise. Consume it too.
  if(chain&&chain!==value)safe(function(){
   var chainedThen=chain.then;
   if(typeof chainedThen==='function')chainedThen.call(chain,function(){},function(){});
  });
 }
 function disconnect(node){
  if(node)safe(function(){node.disconnect();});
 }
 function stop(node,at){
  if(node)safe(function(){
   if(typeof node.stop==='function')node.stop(at);
  });
 }
 function now(context){
  return Math.max(0,finite(safe(function(){return context.currentTime;}),0));
 }
 function setGain(node,value,context){
  if(!node)return;
  safe(function(){
   var param=node.gain;
   if(!param)return;
   // Direct assignment makes pause/duck changes immediate even on tiny fakes.
   param.value=value;
   if(typeof param.setValueAtTime==='function')param.setValueAtTime(value,now(context));
  });
 }
 function setParam(param,value,context){
  if(!param)return;
  safe(function(){
   param.value=value;
   if(typeof param.setValueAtTime==='function')param.setValueAtTime(value,now(context));
  });
 }
 function scheduleValue(param,value,time,context){
  if(!param)return;
  safe(function(){
   if(typeof param.setValueAtTime==='function')param.setValueAtTime(value,time);
   else param.value=value;
  });
 }
 function scheduleRamp(param,value,time,context){
  if(!param)return;
  safe(function(){
   if(typeof param.linearRampToValueAtTime==='function')param.linearRampToValueAtTime(value,time);
   else if(typeof param.setValueAtTime==='function')param.setValueAtTime(value,time);
   else param.value=value;
  });
 }
 function cancelScheduled(param,time){
  if(param&&typeof param.cancelScheduledValues==='function')safe(function(){param.cancelScheduledValues(time);});
 }
 function scheduleVoiceParam(param,from,to,start,end,context){
  if(!param)return;
  cancelScheduled(param,start);
  safe(function(){param.value=from;});
  scheduleValue(param,from,start,context);
  if(end>start)scheduleRamp(param,to,end,context);
  else safe(function(){param.value=to;});
 }
 function scheduleSequence(param,tone,start,end,context){
  var sequence=tone&&tone.sequence;
  if(!param||!sequence||!sequence.length)return false;
  var span=Math.max(0,end-start),first=sequence[0]||{};
  var firstFrequency=Math.max(1,finite(first.frequency,finite(tone.frequency,220)));
  scheduleValue(param,firstFrequency,start,context);
  for(var i=0;i<sequence.length;i++){
   var note=sequence[i]||{};
   var at=Math.max(0,Math.min(span,finite(note.at,0)));
   var frequency=Math.max(1,finite(note.frequency,firstFrequency));
   var duration=Math.max(0,finite(note.duration,0));
   var noteEnd=Math.max(at,Math.min(span,at+duration));
   var glide=Math.min(.012,Math.max(0,span-at));
   if(i>0)scheduleRamp(param,frequency,start+at+glide,context);
   scheduleRamp(param,Math.max(1,frequency+finite(note.slide,0)),start+noteEnd,context);
  }
  return true;
 }
 function scheduleVibrato(param,tone,start,end,context){
  if(!param||!tone)return false;
  var span=Math.max(0,end-start),from=Math.max(1,finite(tone.frequency,220));
  var to=Math.max(1,from+finite(tone.slide,0));
  var depth=Math.max(0,finite(tone.vibrato,0));
  var rate=Math.max(0,finite(tone.vibratoRate,8));
  scheduleValue(param,from,start,context);
  if(!span){safe(function(){param.value=to;});return true;}
  var step=Math.min(.045,span),count=Math.max(1,Math.ceil(span/step));
  for(var i=1;i<=count;i++){
   var progress=i/count,time=span*progress,base=from+(to-from)*progress;
   var wobble=i===count?0:Math.sin(progress*Math.PI*2*rate*span)*depth*(1-progress*.35);
   scheduleRamp(param,Math.max(1,base+wobble),start+time,context);
  }
  return true;
 }
 function scheduleToneFrequency(osc,tone,start,end,context){
  if(!osc||!tone)return;
  if(scheduleSequence(osc.frequency,tone,start,end,context))return;
  if(tone.vibrato){scheduleVibrato(osc.frequency,tone,start,end,context);return;}
  scheduleVoiceParam(osc.frequency,tone.frequency,tone.frequency+(tone.slide||0),start,Math.min(end,start+.005),context);
 }
 function scheduleVoiceEnvelope(node,peak,start,end,context){
  var param=node&&node.gain;
  if(!param)return;
  var attackEnd=Math.min(end,start+.005);
  var releaseStart=Math.max(attackEnd,end-.03);
  cancelScheduled(param,start);
  safe(function(){param.value=0;});
  scheduleValue(param,0,start,context);
  scheduleRamp(param,peak,attackEnd,context);
  scheduleValue(param,peak,releaseStart,context);
  scheduleRamp(param,0,end,context);
 }
 // Amplitude pulsing (tremolo) for purr-like cues: alternate between the
 // peak and a dip within the normal envelope.
 function scheduleTremolo(node,tone,start,end,context){
  var param=node&&node.gain;
  if(!param||!tone||!tone.tremolo)return false;
  var peak=Math.max(0,finite(tone.volume,.1)),depth=Math.max(0,Math.min(1,finite(tone.tremolo,.5)));
  var rate=Math.max(1,finite(tone.tremoloRate,20)),low=peak*(1-depth);
  var attackEnd=Math.min(end,start+.04),releaseStart=Math.max(attackEnd,end-.12);
  cancelScheduled(param,start);
  safe(function(){param.value=0;});
  scheduleValue(param,0,start,context);
  scheduleRamp(param,peak,attackEnd,context);
  var half=1/(rate*2),t=attackEnd,high=false;
  while(t+half<releaseStart){t+=half;scheduleRamp(param,high?peak:low,t,context);high=!high;}
  scheduleRamp(param,low,releaseStart,context);
  scheduleRamp(param,0,end,context);
  return true;
 }
 function audioConstructor(root){
  var Ctor=null;
  // This function is only called by activate(), never while the module boots.
  try{Ctor=root&&root.AudioContext;}catch(_){Ctor=null;}
  if(typeof Ctor!=='function')try{Ctor=root&&root.webkitAudioContext;}catch(_){Ctor=null;}
  return typeof Ctor==='function'?Ctor:null;
 }
 function renderMusic(context){
  var rate=Math.max(8000,Math.floor(finite(safe(function(){return context.sampleRate;}),44100)));
  var length=Math.max(1,Math.floor(rate*8));
  var buffer=safe(function(){return context.createBuffer(1,length,rate);});
  if(!buffer)return null;
  var data=safe(function(){return buffer.getChannelData(0);});
  if(!data||typeof data.length!=='number')return buffer;
  for(var i=0;i<data.length;i++){
   var t=i/rate;
   var noteIndex=Math.floor(t)%MUSIC_NOTES.length;
   var note=MUSIC_NOTES[noteIndex];
   var beat=t%1;
   var boundary=Math.min(1,Math.min(beat/.008,(1-beat)/.008));
   var pluck=Math.exp(-beat*4.8);
   var body=Math.sin(2*Math.PI*note*t)*pluck*.19;
   var sparkle=Math.sin(2*Math.PI*note*2*t+Math.sin(t*2)*.25)*pluck*.045;
   var bass=Math.sin(2*Math.PI*(note/2)*t)*Math.exp(-beat*2.4)*.075;
   var edge=Math.min(1,Math.min(t/.035,(8-t)/.035));
   data[i]=Math.max(-.8,Math.min(.8,(body+sparkle+bass)*Math.max(0,edge)*Math.max(0,boundary)));
  }
  return buffer;
 }

 function create(options){
  var opts={music:DEFAULTS.music,sfx:DEFAULTS.sfx,volume:DEFAULTS.volume};
  var context=null,masterGain=null,musicGain=null,sfxGain=null;
  var musicBuffer=null,musicSource=null,voices=[];
  var paused=false,ducked=false,resumeSerial=0,status='idle';

  function applyOptions(next){
   if(!next||typeof next!=='object')return;
   if(typeof next.music==='boolean')opts.music=next.music;
   if(typeof next.sfx==='boolean')opts.sfx=next.sfx;
   if(typeof next.volume==='number'&&isFinite(next.volume))opts.volume=volume(next.volume,opts.volume);
  }
  applyOptions(options);

  function failResume(expected,serial){
   if(context===expected&&status!=='destroyed'&&(!serial||serial===resumeSerial)&&!paused)status='blocked';
  }
  function resume(expected){
   if(!expected||context!==expected||paused)return;
   var serial=++resumeSerial;
   var result;
   try{
    if(typeof expected.resume!=='function'){failResume(expected,serial);return;}
    result=expected.resume();
   }catch(_){failResume(expected,serial);return;}
   consume(result,function(){failResume(expected,serial);},function(){
    if(context!==expected||status==='destroyed'||serial!==resumeSerial)return;
    if(paused){
     setGain(masterGain,0,expected);status='paused';suspend(expected);
    }else{
     setGain(masterGain,1,expected);status='active';
    }
   });
  }
  function suspend(expected){
   if(!expected)return;
   var result;
   try{
    if(typeof expected.suspend!=='function')return;
    result=expected.suspend();
   }catch(_){return;}
   consume(result,function(){});
  }
  function close(expected){
   if(!expected)return;
   var result;
   try{
    if(typeof expected.close!=='function')return;
    result=expected.close();
   }catch(_){return;}
   consume(result,function(){});
  }
  function stopMusic(){
   var old=musicSource;
   musicSource=null;
   if(!old)return;
   safe(function(){old.onended=null;});
   stop(old,now(context));
   disconnect(old);
  }
  function ensureMusic(){
   if(!context||!opts.music||musicSource)return;
   if(!musicBuffer)musicBuffer=renderMusic(context);
   if(!musicBuffer)return;
   var source=safe(function(){return context.createBufferSource();});
   if(!source)return;
   var started=false;
   safe(function(){source.buffer=musicBuffer;source.loop=true;});
   safe(function(){source.connect(musicGain);});
   safe(function(){source.onended=function(){if(musicSource===source)musicSource=null;};});
   try{
    if(typeof source.start!=='function')throw Error('buffer source unavailable');
    source.start(0);started=true;
   }catch(_){started=false;}
   if(started)musicSource=source;
   else{safe(function(){source.onended=null;});stop(source,now(context));disconnect(source);}
  }
  function finishVoice(voice){
   if(!voice||voice.done)return;
   voice.done=true;
   var index=voices.indexOf(voice);
   if(index>=0)voices.splice(index,1);
   safe(function(){voice.osc.onended=null;});
   disconnect(voice.osc);disconnect(voice.gain);
  }
  function stopVoice(voice){
   if(!voice)return;
   finishVoice(voice);
   stop(voice.osc,now(context));
  }
  function makeGraph(){
   var master,music,sfx;
   try{
    if(!context||typeof context.createGain!=='function')return false;
    master=context.createGain();music=context.createGain();sfx=context.createGain();
    if(!master||!music||!sfx)return false;
    setGain(master,paused?0:1,context);
    setGain(music,opts.volume*(ducked?.2:1),context);setGain(sfx,opts.sfx?1:0,context);
    music.connect(master);sfx.connect(master);master.connect(context.destination);
   }catch(_){
    disconnect(music);disconnect(sfx);disconnect(master);return false;
   }
   masterGain=master;musicGain=music;sfxGain=sfx;
   return true;
  }
  function build(){
   var Ctor=audioConstructor(root);
   if(!Ctor){status='blocked';return false;}
   var made;
   try{made=new Ctor();}catch(_){status='blocked';return false;}
   var then;
   try{then=made&&made.then;}catch(_){then=null;}
   if(typeof then==='function'){
    status='blocked';consume(made,function(){});return false;
   }
   if(!made){status='blocked';return false;}
   context=made;
   if(!makeGraph()){
    var bad=context;context=null;masterGain=null;musicGain=null;sfxGain=null;
    close(bad);status='blocked';return false;
   }
   if(opts.music)ensureMusic();
   if(paused){
    status='paused';setGain(masterGain,0,context);suspend(context);
   }else{
    status='active';resume(context);
   }
   return true;
  }
  function activate(){
   if(context){
    var state=safe(function(){return context.state;});
    if(!paused&&(status==='blocked'||status==='suspended'||status==='interrupted'||state==='suspended'||state==='interrupted'))resume(context);
    return;
   }
   if(!opts.music&&!opts.sfx){status='silent';return;}
   build();
  }
  function configure(next){
   applyOptions(next);
   if(!context)return;
   setGain(masterGain,paused?0:1,context);
   setGain(musicGain,opts.volume*(ducked?.2:1),context);
   setGain(sfxGain,opts.sfx?1:0,context);
   if(!opts.sfx)while(voices.length)stopVoice(voices[0]);
   if(opts.music)ensureMusic();else stopMusic();
  }
  function cue(name){
   var tone=SFX[name];
   if(!tone||!context||!sfxGain||!opts.sfx||paused||status==='blocked'||status==='suspended'||status==='interrupted')return;
   while(voices.length>=8)stopVoice(voices[0]);
   var osc=safe(function(){return context.createOscillator();});
   var gain=safe(function(){return context.createGain();});
   if(!osc||!gain){disconnect(osc);disconnect(gain);return;}
   var voice={osc:osc,gain:gain,done:false};
   try{
    osc.type=tone.type;
    osc.connect(gain);gain.connect(sfxGain);
    osc.onended=function(){finishVoice(voice);};
    voices.push(voice);
    var start=now(context),end=start+tone.duration;
    scheduleToneFrequency(osc,tone,start,end,context);
    if(!scheduleTremolo(gain,tone,start,end,context))scheduleVoiceEnvelope(gain,tone.volume,start,end,context);
    if(typeof osc.start!=='function'||typeof osc.stop!=='function')throw Error('oscillator unavailable');
    osc.start(start);
    osc.stop(end);
   }catch(_){
    finishVoice(voice);stop(osc,now(context));
   }
  }
  function duck(value){
   ducked=!!value;
   if(context)setGain(musicGain,opts.volume*(ducked?.2:1),context);
  }
  function setPaused(value){
   paused=!!value;
   if(!context)return;
   if(paused){
    setGain(masterGain,0,context);status='paused';suspend(context);
   }else{
    setGain(masterGain,1,context);
    resume(context);
   }
  }
  function destroy(){
   var old=context;
   stopMusic();
   while(voices.length)stopVoice(voices[0]);
   disconnect(musicGain);disconnect(sfxGain);disconnect(masterGain);
   resumeSerial++;
   context=null;masterGain=null;musicGain=null;sfxGain=null;musicBuffer=null;status='destroyed';
   close(old);
  }
  return {
   activate:activate,
   configure:configure,
   cue:cue,
   duck:duck,
   setPaused:setPaused,
   destroy:destroy,
   get status(){return status;}
  };
 }
 return {create:create};
});
