(function(root){
 'use strict';
 const MAX_MS=100*60*60*1000-1;
 function clock(initial=0,now=()=>performance.now()){
  let base=Math.max(0,Math.min(MAX_MS,Math.floor(initial))),anchor=null;
  const value=()=>Math.min(MAX_MS,Math.floor(base+(anchor===null?0:Math.max(0,now()-anchor))));
  return {
   get elapsedMs(){return value();},get running(){return anchor!==null;},
   start(){if(anchor===null)anchor=now();},
   pause(){base=value();anchor=null;},
   reset(){base=0;anchor=null;}
  };
 }
 function format(ms){
  const seconds=Math.floor(Math.max(0,Math.min(MAX_MS,ms))/1000);
  const h=Math.floor(seconds/3600),m=Math.floor(seconds%3600/60),s=seconds%60;
  return (h?String(h).padStart(2,'0')+':':'')+String(m).padStart(2,'0')+':'+String(s).padStart(2,'0');
 }
 // Results remember how many levels the run had, so old 10-level results stay readable.
 function levelCount(){const list=root.KittingLevels;return Array.isArray(list)&&list.length?list.length:10;}
 function snapshot(run,total=levelCount()){return {elapsedMs:run.elapsedMs,attempts:run.attempts,mistakes:run.mistakes,solved:run.solved.length,complete:run.solved.length===total,total};}
 function record(state){
  const result=snapshot(state.run);state.lastResult=result;
  if(result.complete&&(state.bestMs===null||result.elapsedMs<state.bestMs)){state.bestMs=result.elapsedMs;state.bestResult={...result};}
  return result;
 }
 const api={clock,format,snapshot,record};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.KittingRun=api;
})(typeof window==='undefined'?globalThis:window);
