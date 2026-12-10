(function(root){
 'use strict';
 const TITLE='Are You KITTING Me?';
 // Portable entry point. Resolve only at runtime; never retain query/player data.
 const GAME_URL='./';
 function destination(){
  try{const url=new URL(GAME_URL,root.location.href);return /^https?:$/.test(url.protocol)?url.href:GAME_URL;}catch(_){return GAME_URL;}
 }
 const time=ms=>root.KittingRun.format(ms);
 // A title earned by the run, for the result screen, the PNG card and the shared text.
 function title(result){
  const total=result.total||10,mistakes=Math.max(0,Number(result.mistakes)||0),solved=Number(result.solved)||0;
  if(result.complete&&mistakes===0)return '零失誤・諧音梗之神';
  if(result.complete&&mistakes>=10)return '被 Google 小姐罵哭 '+mistakes+' 次的諧音梗之王';
  if(result.complete)return '諧音梗之王';
  if(mistakes>=10)return '被 Google 小姐罵哭 '+mistakes+' 次';
  if(solved>=Math.ceil(total/2))return '腦洞見習生';
  return '剛被黑貓絆倒的新手';
 }
 const TAUNTS=[
  '你敢來挑戰嗎？我賭你撐不到第 4 關就會對 Google 小姐告白。',
  '不服來戰，輸的人請全組喝飲料。',
  '點進去之前，先把英文老師的電話準備好。',
  '聽說第 21 關的魔王會讓人在辦公室飆高音。',
  '我已經被一隻黑貓嘲笑過了，換你。'
 ];
 // Picked from the run itself, so the same result always shares the same line.
 function taunt(result){return TAUNTS[Math.abs((Number(result.attempts)||0)+(Number(result.mistakes)||0)*7)%TAUNTS.length];}
 function text(result){
  const total=result.total||10;
  const achievement=result.complete?'連破 '+total+' 關':'本次解開 '+result.solved+'/'+total+' 關（接續紀錄，非完整 '+total+' 關計時）';
  return '我在《'+TITLE+'》拿到稱號【'+title(result)+'】！'+achievement+'，有效遊玩時間 '+time(result.elapsedMs)+'，作答 '+result.attempts+' 次、答錯 '+result.mistakes+' 次。\n'+taunt(result)+'\n'+destination();
 }
 function rounded(ctx,x,y,w,h,r,fill){
  ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();ctx.fillStyle=fill;ctx.fill();
 }
 function label(ctx,value,x,y,size,color='#252722',weight=700){
  ctx.font=weight+' '+size+'px Arial, "PingFang TC", "Microsoft JhengHei", sans-serif';ctx.fillStyle=color;ctx.fillText(value,x,y);
 }
 function loadMark(svg){
  return new Promise(resolve=>{
   const image=new Image();let done=false;
   const finish=value=>{if(done)return;done=true;clearTimeout(limit);resolve(value);};
   const limit=setTimeout(()=>finish(null),1500);
   image.onload=()=>finish(image);image.onerror=()=>finish(null);
   if(!/\sxmlns=/.test(svg))svg=svg.replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"');
   image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
  });
 }
 async function prepare(result,svg){
  const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1350;
  const ctx=canvas.getContext('2d');if(!ctx)throw Error('Canvas unavailable');
  ctx.fillStyle='#f6f3e9';ctx.fillRect(0,0,1080,1350);
  rounded(ctx,42,42,996,1266,30,'#252722');rounded(ctx,48,48,984,1254,26,'#f6f3e9');
  ctx.textAlign='left';label(ctx,'THE IDIOM EXPERIMENT / VOL. 01',92,112,23,'#73776c',400);
  label(ctx,'Are You',92,214,74);label(ctx,'KITTING Me?',92,298,86);
  ctx.fillStyle='#e87447';ctx.fillRect(92,329,110,10);
  const mark=await loadMark(svg);
  rounded(ctx,688,150,278,224,36,'#f9c94e');if(mark)ctx.drawImage(mark,720,156,208,208);
  rounded(ctx,92,405,896,82,13,result.complete?'#dfe8d5':'#f4e7bc');
  const total=result.total||10;
  ctx.textAlign='center';label(ctx,result.complete?total+' / '+total+' — LITERAL LEGEND':result.solved+' / '+total+' — KEEP THE BRAINWAVE',540,458,31);
  label(ctx,'稱號【'+title(result)+'】',540,535,result.complete&&result.mistakes>=10?27:33,'#252722',900);
  label(ctx,result.complete?'腦洞全開，'+total+' 關全破。':'接續遊玩紀錄 · 非完整 '+total+' 關計時',540,592,24,'#73776c',400);
  label(ctx,time(result.elapsedMs),540,739,result.elapsedMs>=3600000?124:156,'#e87447',900);
  label(ctx,'有效遊玩時間 / ACTIVE PLAY TIME',540,795,27,'#73776c',400);
  ctx.strokeStyle='#d9dacd';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(132,853);ctx.lineTo(948,853);ctx.stroke();
  label(ctx,String(result.attempts),330,948,76);label(ctx,String(result.mistakes),750,948,76);
  label(ctx,'作答次數 / ATTEMPTS',330,996,24,'#73776c',400);label(ctx,'答錯次數 / MISSES',750,996,24,'#73776c',400);
  label(ctx,'Think outside the litter box.',540,1092,37);
  label(ctx,'首次操作起算；背景與彈窗暫停 · 本機紀錄，非排行榜',540,1140,22,'#73776c',400);
  label(ctx,'#AreYouKITTINGMe',540,1207,26,'#e87447');
  label(ctx,'Are You KITTING Me? · Portable Edition',540,1253,24,'#73776c',400);
  const blob=await new Promise((resolve,reject)=>{
   let done=false;const limit=setTimeout(()=>{if(!done){done=true;reject(Error('PNG timed out'));}},4000);
   canvas.toBlob(value=>{if(done)return;done=true;clearTimeout(limit);value?resolve(value):reject(Error('PNG unavailable'));},'image/png');
  });
  const url=URL.createObjectURL(blob);
  return {blob,url,filename:'are-you-kitting-me-'+time(result.elapsedMs).replace(/:/g,'-')+'.png',text:text(result)};
 }
 // Invoke share synchronously inside the click handler: no image await loses iOS activation.
 function nativeShare(card,result){
  try{
   if(typeof navigator.share!=='function')return Promise.resolve('unsupported');
   const payload={title:TITLE,text:text(result)};
   if(card&&typeof File==='function'&&typeof navigator.canShare==='function'){
    try{const file=new File([card.blob],card.filename,{type:'image/png'});if(navigator.canShare({files:[file]}))payload.files=[file];}catch(_){}
   }
   if(!payload.files){const url=destination();if(/^https?:/.test(url))payload.url=url;}
   return Promise.resolve(navigator.share(payload)).then(()=>payload.files?'shared-image':'shared-text',error=>error&&error.name==='AbortError'?'cancelled':'failed');
  }catch(error){return Promise.resolve(error&&error.name==='AbortError'?'cancelled':'failed');}
 }
 function download(card){
  if(!card)return false;
  try{const link=document.createElement('a');link.href=card.url;link.download=card.filename;link.rel='noopener';document.body.append(link);link.click();link.remove();return true;}catch(_){return false;}
 }
 function copy(result){
  try{if(navigator.clipboard&&typeof navigator.clipboard.writeText==='function')return Promise.resolve(navigator.clipboard.writeText(text(result))).then(()=>true,()=>false);}catch(_){}
  return Promise.resolve(false);
 }
 function release(card){if(card)try{URL.revokeObjectURL(card.url);}catch(_){} }
 const api={prepare,text,title,nativeShare,download,copy,release,GAME_URL};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.KittingShare=api;
})(typeof window==='undefined'?globalThis:window);
