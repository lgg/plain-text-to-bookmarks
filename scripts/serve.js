import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
const root=new URL('../docs/',import.meta.url);
const assets=new Map([['/','index.html'],['/index.html','index.html'],['/style.css','style.css'],['/app.mjs','app.mjs'],['/converter.mjs','converter.mjs'],['/theme.js','theme.js'],['/icon.svg','icon.svg']]);
const types={html:'text/html',css:'text/css',mjs:'text/javascript',js:'text/javascript',svg:'image/svg+xml'};
const port=process.env.PORT===undefined?8080:Number(process.env.PORT);
if(!Number.isInteger(port)||port<0||port>65535){console.error('PORT must be an integer from 0 to 65535');process.exit(1);}
const server=createServer(async(req,res)=>{
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405,{'Allow':'GET, HEAD'}).end();return;}
  const prefix='/plain-text-to-bookmarks';
  let path=(req.url||'/').split('?')[0];
  if(path===prefix){res.writeHead(302,{Location:prefix+'/'}).end();return;}
  if(path.startsWith(prefix+'/'))path=path.slice(prefix.length);
  const file=assets.get(path);
  if(!file){res.writeHead(404).end('Not found');return;}
  try{const data=await readFile(new URL(file,root));res.writeHead(200,{'Content-Type':types[file.split('.').pop()]+'; charset=utf-8','X-Content-Type-Options':'nosniff'}).end(req.method==='HEAD'?undefined:data);}
  catch{res.writeHead(500).end('Unable to read asset');}
});
server.on('error',error=>{console.error(error.message);process.exitCode=1;});
server.listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+server.address().port+'/'));
