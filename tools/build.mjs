import {readFile,mkdir,writeFile,copyFile} from 'node:fs/promises';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const sceneIds=['cake','leg','beans','bullet','turkey','cost','bush','corners','thunder','tree'];
export async function build(){
 const read=name=>readFile(path.join(root,'src',name),'utf8');
 const [template,css,levels,core,art,run,audio,share,effects,effectsCss,mechanisms,app,mascot,mascotCss,dialogue]=await Promise.all(['index.html','style.css','levels.js','core.js','art.js','run.js','audio.js','share.js','effects.js','effects.css','mechanisms.js','app.js','mascot.js','mascot.css','dialogue.js'].map(read));
 const sceneSources=await Promise.all(sceneIds.map(id=>read('scenes/'+id+'.js')));
 const sandbox={window:{}};vm.createContext(sandbox);vm.runInContext(art,sandbox);
 vm.runInContext(mascot,sandbox);
 for(const source of sceneSources)vm.runInContext(source,sandbox);
 const defs=sandbox.window.KittingSceneDefs;
 if(!defs||defs.length!==10||defs.some((def,n)=>!def||def.id!==sceneIds[n]||def.stages.length<2))throw new Error('Ten complete mechanism definitions are required');
 const cat=sandbox.window.KittingArt.catMark();
 const favicon=encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="22" fill="#f9c94e"/>${cat.replace(/<\/?svg[^>]*>/g,'')}</svg>`);
 const script=[levels,core,art,run,audio,share,...sceneSources,effects,mechanisms,mascot,dialogue,app].join('\n').replace(/<\/script/gi,'<\\/script');
 const styles=[css,effectsCss,mascotCss,...defs.map(def=>def.css||'')].join('\n');
 new vm.Script(script,{filename:'inline-game.js'});
 // Callback replacements preserve authored SVG dollar signs and JavaScript text.
 const html=template.replace('__STYLE__',()=>styles).replaceAll('__CAT__',()=>cat).replace('__MASCOT__',()=>sandbox.window.KittingMascot.svg()).replace('__INITIAL_SCENE__',()=>defs[0].stages[0].svg).replace('__FAVICON__',()=>favicon).replace('__SCRIPT__',()=>script);
 const embedded=html.match(/<script>([\s\S]*?)<\/script>/);
 if(!embedded)throw new Error('Missing embedded game script');
 new vm.Script(embedded[1],{filename:'built-game.js'});
 await mkdir(path.join(root,'public'),{recursive:true});
 await writeFile(path.join(root,'public/index.html'),html);
 await writeFile(path.join(root,'public/manus-routes.json'),JSON.stringify({routes:[{path:'/',title:'Are You KITTING Me?'}]})+'\n');
 await copyFile(path.join(root,'src/favicon.svg'),path.join(root,'public/favicon.svg'));
 await mkdir(path.join(root,'public/assets'),{recursive:true});
 await copyFile(path.join(root,'assets/logo.svg'),path.join(root,'public/assets/logo.svg'));
 return {html,bytes:Buffer.byteLength(html)};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){const result=await build();console.log(`Built self-contained HTML: ${result.bytes} bytes (no runtime dependencies)`);}
