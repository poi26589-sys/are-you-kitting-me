import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {build} from './build.mjs';
const port=Number(process.env.PORT||3000);
await build();
http.createServer(async(req,res)=>{
 try{
  const pathname=new URL(req.url,'http://localhost').pathname;
  if(pathname==='/'||pathname==='/index.html'){
   const result=await build();res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});res.end(result.html);return;
  }
  const files={'/manus-routes.json':['manus-routes.json','application/json'],'/favicon.svg':['favicon.svg','image/svg+xml'],'/assets/logo.svg':['assets/logo.svg','image/svg+xml']};
  if(files[pathname]){const [name,type]=files[pathname];res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store'});res.end(await readFile(new URL('../public/'+name,import.meta.url)));return;}
  res.writeHead(404,{'Content-Type':'text/plain'});res.end('Not found');
 }catch(error){console.error(error);res.writeHead(500);res.end('Build error');}
}).listen(port,'0.0.0.0',()=>console.log(`Kitting Lite listening on ${port}`));
