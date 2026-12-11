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
check(/property="og:image" content="[^"]*images\/og-image\.jpg"/.test(html)&&/name="twitter:card" content="summary_large_image"/.test(html)&&/rel="apple-touch-icon" sizes="180x180" href="images\/apple-touch-icon\.jpg"/.test(html)&&!html.includes('__SOCIAL__'),'social preview tags are built in');
// Every image the page asks for exists in the build with the exact (lower-case) name: hosts like Vercel are case-sensitive.
{const shipped=new Set(fs.readdirSync(path.join(root,"public/images")));
 const wanted=new Set([...html.matchAll(/images\/([A-Za-z0-9_.-]+\.(?:jpg|jpeg|png|webp))/g)].map(m=>m[1]).filter(name=>!/NN/.test(name)));
 for(let n=1;n<=21;n++){const nn=String(n).padStart(2,"0");wanted.add("level-"+nn+".jpg");wanted.add("mech-"+nn+".jpg");wanted.add("win-"+nn+".jpg");}
 check(/images\/win-/.test(html),"the page builds win-NN.jpg URLs for the BINGO gag");
 check(/images\/mech-/.test(html),"the page builds mech-NN.jpg URLs for locked stages");
 for(const name of wanted)check(shipped.has(name),"referenced image "+name+" is in public/images");
 for(const name of ["hero-banner.jpg","app-icon.jpg","og-image.jpg","apple-touch-icon.jpg"])check(wanted.has(name),name+" is used by the page");
 check([...shipped].every(name=>name===name.toLowerCase()&&/\.jpg$/.test(name)),"public/images ships only lower-case JPEGs (no multi-MB source PNGs)");
 const bytes=[...shipped].reduce((sum,name)=>sum+fs.statSync(path.join(root,"public/images",name)).size,0);
 check(bytes<18*1024*1024,"all illustrations together stay under 18 MB (each is loaded only for its own level)");
 check([...shipped].every(name=>fs.statSync(path.join(root,"public/images",name)).size<400*1024),"every illustration is under 400 KB");}
// Vercel builds get absolute preview URLs even without SITE_URL.
{const {execFileSync}=require("node:child_process");
 const run=env=>{execFileSync(process.execPath,[path.join(root,"tools/build.mjs")],{env:{...process.env,SITE_URL:"",...env},stdio:"ignore"});return fs.readFileSync(path.join(root,"public/index.html"),"utf8");};
 let built=run({VERCEL_ENV:"production",VERCEL_PROJECT_PRODUCTION_URL:"kitting.example.app",VERCEL_URL:"kitting-x1.example.app"});
 check(built.includes("<meta property=\"og:image\" content=\"https://kitting.example.app/images/og-image.jpg\">")&&built.includes("<meta property=\"og:url\" content=\"https://kitting.example.app/\">"),"Vercel production build uses the production domain");
 built=run({VERCEL_ENV:"preview",VERCEL_URL:"kitting-x1.example.app"});
 check(built.includes("content=\"https://kitting-x1.example.app/images/og-image.jpg\""),"Vercel preview build uses its deployment URL");
 built=run({SITE_URL:"https://mine.example/game",VERCEL_ENV:"production",VERCEL_PROJECT_PRODUCTION_URL:"kitting.example.app"});
 check(built.includes("content=\"https://mine.example/game/images/og-image.jpg\"")&&!/undefined/.test(built.match(/<head>[\s\S]*?<\/head>/)[0]),"SITE_URL wins and head has no undefined");
 built=run({});check(built.includes("content=\"images/og-image.jpg\"")&&!built.includes("og:url"),"local build keeps relative previews");}
{const v=JSON.parse(fs.readFileSync(path.join(root,"vercel.json"),"utf8"));check(v.outputDirectory==="public"&&/tools\/build\.mjs/.test(v.buildCommand),"vercel.json builds into public/");}
for(let n=1;n<=21;n++){const nn=String(n).padStart(2,'0');check(fs.existsSync(path.join(root,'public/images/level-'+nn+'.jpg')),'level '+n+' illustration is in the build');check(fs.existsSync(path.join(root,'public/images/mech-'+nn+'.jpg'))&&fs.existsSync(path.join(root,'assets/images/mech-'+nn+'.jpg')),'level '+n+' locked-stage picture is in assets and the build');check(fs.existsSync(path.join(root,'public/images/win-'+nn+'.jpg'))&&fs.existsSync(path.join(root,'assets/images/win-'+nn+'.jpg')),'level '+n+' BINGO picture is in assets and the build');}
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
  for(const name of ['level-01','level-21','mech-01','mech-21','win-01','win-21','cat-shocked','cat-idle','cat-celebrate','google-idle','google-shy','google-annoyed','google-shocked','og-image','apple-touch-icon','hero-banner','app-icon']){const r=await fetch('http://127.0.0.1:'+port+'/images/'+name+'.jpg');check(r.status===200&&r.headers.get('content-type')==='image/jpeg'&&(await r.arrayBuffer()).byteLength<400*1024,name+' illustration served locally and web-sized');}
  check((await fetch('http://127.0.0.1:'+port+'/images/../index.html')).status!==500,'image route does not escape the folder');
  const logo=await fetch('http://127.0.0.1:'+port+'/assets/logo.svg');check(logo.status===200&&(await logo.text()).includes('<svg'),'local logo served without CDN');
 }finally{const done=new Promise(resolve=>child.once('exit',resolve));child.kill('SIGTERM');await done;}
 console.log(`PASS ${checks} portability/source/finite-local-server checks`);
})().catch(error=>{console.error(error);process.exitCode=1;});
