import {readFile,mkdir,writeFile,copyFile,readdir} from 'node:fs/promises';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
// Scene files load in this order; it must match the level order in src/levels.js.
const sceneIds=['cake','leg','beans','bullet','turkey','cost','bush','corners','thunder','tree','cheetah','slippers','copycat','problems','cheese','transparent','sourpuss','tears','purrfect','seconds','dietolove'];
function vercelUrl(env){
 const host=env.VERCEL_ENV==='production'&&env.VERCEL_PROJECT_PRODUCTION_URL||env.VERCEL_URL;
 return host?'https://'+String(host).replace(/^https?:\/\//,''):'';
}
function siteUrl(value){
 if(!value)return '';
 let url;try{url=new URL(value);}catch(_){throw new Error('SITE_URL must be an absolute http(s) URL, got '+value);}
 if(!/^https?:$/.test(url.protocol))throw new Error('SITE_URL must use http or https');
 url.search='';url.hash='';if(!url.pathname.endsWith('/'))url.pathname+='/';
 return url.href.replace(/["<>]/g,'');
}
export async function build(){
 const read=name=>readFile(path.join(root,'src',name),'utf8');
 const [template,css,levels,core,art,run,audio,share,effects,effectsCss,mechanisms,app,mascot,mascotCss,dialogue]=await Promise.all(['index.html','style.css','levels.js','core.js','art.js','run.js','audio.js','share.js','effects.js','effects.css','mechanisms.js','app.js','mascot.js','mascot.css','dialogue.js'].map(read));
 const sceneSources=await Promise.all(sceneIds.map(id=>read('scenes/'+id+'.js')));
 const sandbox={window:{}};vm.createContext(sandbox);vm.runInContext(levels,sandbox);vm.runInContext(art,sandbox);
 vm.runInContext(mascot,sandbox);
 for(const source of sceneSources)vm.runInContext(source,sandbox);
 const defs=sandbox.window.KittingSceneDefs;
 const levelIds=(sandbox.window.KittingLevels||[]).map(level=>level.id);
 if(levelIds.join()!==sceneIds.join())throw new Error('Level order in src/levels.js ('+levelIds.join()+') must match sceneIds ('+sceneIds.join()+')');
 if(!defs||defs.length!==sceneIds.length||defs.some((def,n)=>!def||def.id!==sceneIds[n]||def.stages.length<2))throw new Error(sceneIds.length+' complete mechanism definitions are required');
 for(const [n,def] of defs.entries()){
  for(const step of def.stages){
   if(!step.svg.includes('data-mech="'+step.target+'"'))throw new Error(def.id+' stage target '+step.target+' is missing from its SVG');
   if(step.mode==='drag'&&!step.svg.includes('data-drop="'+step.drop+'"'))throw new Error(def.id+' drag stage drop '+step.drop+' is missing from its SVG');
  }
  if(!sandbox.window.KittingArt.scene(n).includes('data-prop='))throw new Error(def.id+' revealed scene needs clickable props');
 }
 const cat=sandbox.window.KittingArt.catMark();
 const favicon=encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="22" fill="#f9c94e"/>${cat.replace(/<\/?svg[^>]*>/g,'')}</svg>`);
 const script=[levels,core,art,run,audio,share,...sceneSources,effects,mechanisms,mascot,dialogue,app].join('\n').replace(/<\/script/gi,'<\\/script');
 const styles=[css,effectsCss,mascotCss,...defs.map(def=>def.css||'')].join('\n');
 new vm.Script(script,{filename:'inline-game.js'});
 // Callback replacements preserve authored SVG dollar signs and JavaScript text.
 // Social previews: crawlers (LINE, Facebook, X) need an absolute og:image URL and do not run
 // JavaScript. Set SITE_URL at build time (e.g. SITE_URL=https://example.com/kitting/); without
 // it the tags stay relative, which local play and most hosts still accept.
 // On Vercel, fall back to its system variables (production domain, else this deployment).
 const site=siteUrl(process.env.SITE_URL||vercelUrl(process.env));
 const socialTags=(site?`<meta property="og:url" content="${site}">\n `:'')+`<meta property="og:image" content="${site}images/og-image.jpg">\n <meta property="og:image:width" content="1200">\n <meta property="og:image:height" content="630">\n <meta name="twitter:image" content="${site}images/og-image.jpg">`;
 const html=template.replace('__SOCIAL__',()=>socialTags).replace('__STYLE__',()=>styles).replaceAll('__CAT__',()=>cat).replace('__MASCOT__',()=>sandbox.window.KittingMascot.svg()).replace('__INITIAL_SCENE__',()=>sandbox.window.KittingArt.retro(defs[0].stages[0].svg)).replace('__FAVICON__',()=>favicon).replace('__SCRIPT__',()=>script);
 const embedded=html.match(/<script>([\s\S]*?)<\/script>/);
 if(!embedded)throw new Error('Missing embedded game script');
 new vm.Script(embedded[1],{filename:'built-game.js'});
 await mkdir(path.join(root,'public'),{recursive:true});
 await writeFile(path.join(root,'public/index.html'),html);
 await writeFile(path.join(root,'public/manus-routes.json'),JSON.stringify({routes:[{path:'/',title:'Are You KITTING Me?'}]})+'\n');
 await copyFile(path.join(root,'src/favicon.svg'),path.join(root,'public/favicon.svg'));
 await mkdir(path.join(root,'public/assets'),{recursive:true});
 await copyFile(path.join(root,'assets/logo.svg'),path.join(root,'public/assets/logo.svg'));
 // Web-sized illustrations (made by tools/optimize-images.ps1 from the source PNGs).
 await mkdir(path.join(root,'public/images'),{recursive:true});
 for(const name of await readdir(path.join(root,'assets/images')))if(/\.jpg$/.test(name))await copyFile(path.join(root,'assets/images',name),path.join(root,'public/images',name));
 return {html,bytes:Buffer.byteLength(html),site};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){const result=await build();console.log(`Built self-contained HTML: ${result.bytes} bytes (no runtime dependencies)`+(result.site?` · social previews use ${result.site}`:' · social previews use relative URLs (set SITE_URL for LINE)'));}
