import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
const root=new URL('../docs/',import.meta.url);
const assets=new Map([['/','index.html'],['/index.html','index.html'],['/style.css','style.css'],['/app.mjs','app.mjs'],['/converter.mjs','converter.mjs'],['/theme.js','theme.js'],['/icon.svg','icon.svg']]);
const types={html:'text/html',css:'text/css',mjs:'text/javascript',js:'text/javascript',svg:'image/svg+xml'};
createServer(async(req,res)=>{
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405,{'Allow':'GET, HEAD'}).end();return;}
  const prefix='/plain-text-to-bookmarks';
  let path=(req.url||'/').split('?')[0];
  if(path===prefix){res.writeHead(302,{Location:prefix+'/'}).end();return;}
  if(path.startsWith(prefix+'/'))path=path.slice(prefix.length);
  const file=assets.get(path);
  if(!file){res.writeHead(404).end('Not found');return;}
  try{const data=await readFile(new URL(file,root));res.writeHead(200,{'Content-Type':types[file.split('.').pop()]+'; charset=utf-8','X-Content-Type-Options':'nosniff'}).end(req.method==='HEAD'?undefined:data);}
  catch{res.writeHead(500).end('Unable to read asset');}
}).listen(8080,'127.0.0.1',()=>console.log('http://127.0.0.1:8080/'));
