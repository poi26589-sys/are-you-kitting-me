// No npm dependencies: verifies exported paths, sharing, and finite local HTTP startup.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {spawn}=require('node:child_process'),net=require('node:net');
const root=path.resolve(__dirname,'..');let checks=0;
function check(value,label){assert.ok(value,label);checks++;}
const html=fs.readFileSync(path.join(root,'public/index.html'),'utf8');
check(!/__STYLE__|__SCRIPT__|__MASCOT__|__INITIAL_SCENE__/.test(html),'prebuilt HTML contains no placeholders');
for(const dir of ['src','tools','public']){
 const inspect=folder=>{for(const entry of fs.readdirSync(folder,{withFileTypes:true})){const p=path.join(folder,entry.name);if(entry.isDirectory())inspect(p);else if(/\.(js|mjs|html|css|svg)$/.test(p))check(!/manus\.space|manuscdn\.com/.test(fs.readFileSync(p,'utf8')),'no fixed original host in '+path.relative(root,p));}};
 inspect(path.join(root,dir));
}
const attrs=[...html.matchAll(/\b(?:src|href)\s*=\s*["']([^"']*)["']/gi)].map(m=>m[1]);
check(attrs.every(v=>!/^https?:|^\/\//.test(v)),'initial HTML assets do not request a remote host');
check(fs.existsSync(path.join(root,'assets/logo.svg'))&&fs.existsSync(path.join(root,'public/assets/logo.svg')),'local branding asset and build copy exist');
const source=fs.readFileSync(path.join(root,'src/share.js'),'utf8');
const result={elapsedMs:1234,attempts:1,mistakes:0,solved:1,complete:false};
function shareAt(href){let payload;const ctx={URL,Promise,console,KittingRun:{format:()=> '00:01'},location:{href},navigator:{share:p=>{payload=p;return Promise.resolve();}}};ctx.window=ctx;vm.createContext(ctx);vm.runInContext(source,ctx);return {api:ctx.KittingShare,payload:()=>payload};}
(async()=>{
 const nested=shareAt('https://example.test/games/kitting/index.html?player=private#score');
 check(nested.api.GAME_URL==='./','declared entry is a relative path');
 check(nested.api.text(result).endsWith('https://example.test/games/kitting/'),'shared text follows current subdirectory without private query');
 await nested.api.nativeShare(null,result);check(nested.payload().url==='https://example.test/games/kitting/','native sharing derives URL dynamically');
 const local=shareAt('http://localhost:3001/?token=private#hash');await local.api.nativeShare(null,result);check(local.payload().url==='http://localhost:3001/','local HTTP URL follows current port');
 const file=shareAt('file:///tmp/kittinglite-source/public/index.html');await file.api.nativeShare(null,result);check(!file.payload().url&&!file.api.text(result).includes('file:'),'file launch does not leak or share local filesystem location');
 const s=net.createServer();await new Promise(resolve=>s.listen(0,'127.0.0.1',resolve));const port=s.address().port;await new Promise(resolve=>s.close(resolve));
 const child=spawn(process.execPath,['tools/server.mjs'],{cwd:root,env:{...process.env,PORT:String(port)},stdio:['ignore','pipe','pipe']});
 let output='';child.stdout.on('data',data=>output+=data);child.stderr.on('data',data=>output+=data);
 try{
  await new Promise((resolve,reject)=>{const timeout=setTimeout(()=>{clearInterval(poll);reject(Error('local server did not become ready: '+output));},10000);const poll=setInterval(()=>{if(output.includes('listening on '+port)){clearTimeout(timeout);clearInterval(poll);resolve();}},50);child.once('error',reject);child.once('exit',code=>{if(code){clearTimeout(timeout);clearInterval(poll);reject(Error('server exited: '+output));}});});
  const response=await fetch('http://127.0.0.1:'+port+'/');const page=await response.text();check(response.status===200&&page.includes('KittingDialogue')&&page.includes('blackcat-svg'),'export starts via Node built-ins and serves full game');
  const direct=await fetch('http://127.0.0.1:'+port+'/index.html');check(direct.status===200,'relative homepage link works for file and HTTP entry');
  const routes=await fetch('http://127.0.0.1:'+port+'/manus-routes.json');check(routes.status===200&&(await routes.json()).routes[0].path==='/','route manifest served as JSON');
  const logo=await fetch('http://127.0.0.1:'+port+'/assets/logo.svg');check(logo.status===200&&(await logo.text()).includes('<svg'),'local logo served without CDN');
 }finally{const done=new Promise(resolve=>child.once('exit',resolve));child.kill('SIGTERM');await done;}
 console.log(`PASS ${checks} portability/source/finite-local-server checks`);
})().catch(error=>{console.error(error);process.exitCode=1;});
