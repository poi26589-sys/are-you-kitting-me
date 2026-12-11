// No npm dependencies: verifies exported paths, sharing, and finite local HTTP startup.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {spawn}=require('node:child_process'),net=require('node:net');
const root=path.resolve(__dirname,'..');let checks=0;
function check(value,label){assert.ok(value,label);checks++;}
const html=fs.readFileSync(path.join(root,'public/index.html'),'utf8');
check(!/__STYLE__|__SCRIPT__|__MASCOT__|__INITIAL_SCENE__/.test(html),'prebuilt HTML contains no placeholders');
for(const dir of ['src','tools','public']){
 const inspect=folder=>{for(const entry of fs.readdirSync(folder,{withFileTypes:true})){const p=path.join(folder,entry.name);if(entry.isDirectory())inspect(p);else if(/\.(js|mjs|json|html|css|svg)$/.test(p))check(!/manus\.space|manuscdn\.com/.test(fs.readFileSync(p,'utf8')),'no fixed original host in '+path.relative(root,p));}};
 inspect(path.join(root,dir));
}
const attrs=[...html.matchAll(/\b(?:src|href)\s*=\s*["']([^"']*)["']/gi)].map(m=>m[1]);
check(attrs.every(v=>!/^https?:|^\/\//.test(v)),'initial HTML assets do not request a remote host');
check(/property="og:image" content="[^"]*images\/og-image\.jpg"/.test(html)&&/name="twitter:card" content="summary_large_image"/.test(html)&&/rel="apple-touch-icon" sizes="180x180" href="images\/apple-touch-icon\.jpg"/.test(html)&&!html.includes('__SOCIAL__'),'social preview tags are built in');
// Every image the page asks for exists in the build with the exact (lower-case) name: hosts like Vercel are case-sensitive.
{const shipped=new Set(fs.readdirSync(path.join(root,"public/images")));
 const wanted=new Set([...html.matchAll(/images\/([A-Za-z0-9_.-]+\.(?:jpg|jpeg|png|webp))/g)].map(m=>m[1]).filter(name=>!/NN/.test(name)));
 for(let n=1;n<=21;n++){const nn=String(n).padStart(2,"0");wanted.add("level-"+nn+".png");wanted.add("mech-"+nn+".png");wanted.add("win-"+nn+".png");}
 check(/images\/win-/.test(html),"the page builds win-NN.png URLs for the BINGO gag");
 check(/images\/mech-/.test(html),"the page builds mech-NN.png URLs for locked stages");
 for(const name of wanted)check(shipped.has(name),"referenced image "+name+" is in public/images");
 for(const name of ["hero-banner.jpg","app-icon.jpg","og-image.jpg","apple-touch-icon.jpg"])check(wanted.has(name),name+" is used by the page");
 check([...shipped].every(name=>name===name.toLowerCase()&&/\.(jpg|png)$/.test(name)),"public/images ships only lower-case web images (no multi-MB source PNGs)");
 // Board pictures and cat poses are transparent palette PNGs; the photo-frame images stay JPEG.
 const cutouts=[...shipped].filter(name=>/^(level|mech|win)-\d\d\.png$|^cat-(idle|celebrate|shocked)\.png$/.test(name));check(cutouts.length===66,"66 transparent cut-out PNGs ship (got "+cutouts.length+")");
 check(![...shipped].some(name=>/^(level|mech|win)-\d\d\.jpg$|^cat-(idle|celebrate|shocked)\.jpg$/.test(name)),"no opaque white-box JPEG copies of the cut-outs remain");
 const zlib=require("node:zlib");
 for(const name of cutouts){const png=fs.readFileSync(path.join(root,"public/images",name)),chunks={};let idat=[];
  for(let o=8;o<png.length;){const len=png.readUInt32BE(o),t=png.toString("latin1",o+4,o+8),body=png.subarray(o+8,o+8+len);if(t==="IDAT")idat.push(body);else chunks[t]=body;o+=12+len;}
  const ihdr=chunks.IHDR,trns=chunks.tRNS;check(png.readUInt32BE(0)===0x89504e47&&ihdr&&ihdr[9]===3&&trns&&trns[0]===0,name+" is a palette PNG whose index 0 is fully transparent");
  // Corners are background, so they must decode to alpha 0 (no white box).
  const w=ihdr.readUInt32BE(0),h=ihdr.readUInt32BE(4),raw=zlib.inflateSync(Buffer.concat(idat)),px=(x,y)=>raw[y*(w+1)+1+x],alpha=i=>i<trns.length?trns[i]:255;
  // No white box: every pixel on the picture's border is either transparent or real ink/paint (some drawings bleed to the edge).
  const plte=chunks.PLTE,whiteish=i=>alpha(i)>40&&Math.min(plte[i*3],plte[i*3+1],plte[i*3+2])>238;let edgeWhite=0;
  for(let x=0;x<w;x++){if(whiteish(px(x,0)))edgeWhite++;if(whiteish(px(x,h-1)))edgeWhite++;}for(let y=0;y<h;y++){if(whiteish(px(0,y)))edgeWhite++;if(whiteish(px(w-1,y)))edgeWhite++;}
  check(edgeWhite<=(w+h)*2*.01,name+" has no opaque white box around it ("+edgeWhite+" whitish border px)");
  let clear=0;for(let i=0;i<w*h;i+=7)if(alpha(raw[Math.floor(i/w)*(w+1)+1+i%w])===0)clear++;check(clear/(w*h/7)>.05,name+" really cut its background out");}
 const bytes=[...shipped].reduce((sum,name)=>sum+fs.statSync(path.join(root,"public/images",name)).size,0);
 check(bytes<18*1024*1024,"all illustrations together stay under 18 MB (each is loaded only for its own level)");
 check([...shipped].every(name=>fs.statSync(path.join(root,"public/images",name)).size<(name.endsWith(".png")?450:400)*1024),"every illustration is web-sized (JPEG < 400 KB, cut-out PNG < 450 KB)");}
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
for(let n=1;n<=21;n++){const nn=String(n).padStart(2,'0');check(fs.existsSync(path.join(root,'public/images/level-'+nn+'.png')),'level '+n+' illustration is in the build');check(fs.existsSync(path.join(root,'public/images/mech-'+nn+'.png'))&&fs.existsSync(path.join(root,'assets/images/mech-'+nn+'.png')),'level '+n+' locked-stage picture is in assets and the build');check(fs.existsSync(path.join(root,'public/images/win-'+nn+'.png'))&&fs.existsSync(path.join(root,'assets/images/win-'+nn+'.png')),'level '+n+' BINGO picture is in assets and the build');}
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
  for(const name of ['level-01','level-21','mech-01','mech-21','win-01','win-21','cat-shocked','cat-idle','cat-celebrate','google-idle','google-shy','google-annoyed','google-shocked','og-image','apple-touch-icon','hero-banner','app-icon']){const ext=/^(level|mech|win|cat)-/.test(name)?'.png':'.jpg',r=await fetch('http://127.0.0.1:'+port+'/images/'+name+ext);check(r.status===200&&r.headers.get('content-type')===(ext==='.png'?'image/png':'image/jpeg')&&(await r.arrayBuffer()).byteLength<450*1024,name+' illustration served locally and web-sized');}
  check((await fetch('http://127.0.0.1:'+port+'/images/../index.html')).status!==500,'image route does not escape the folder');
  const logo=await fetch('http://127.0.0.1:'+port+'/assets/logo.svg');check(logo.status===200&&(await logo.text()).includes('<svg'),'local logo served without CDN');
 }finally{const done=new Promise(resolve=>child.once('exit',resolve));child.kill('SIGTERM');await done;}
 console.log(`PASS ${checks} portability/source/finite-local-server checks`);
})().catch(error=>{console.error(error);process.exitCode=1;});
