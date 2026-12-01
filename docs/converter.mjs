// Shared, dependency-free converter for browsers and Node.js.
const protocols = new Set(['http:', 'https:', 'ftp:']);
export function validURL(value) {
  const url = String(value ?? '').trim();
  if (!/^(?:https?|ftp):\/\/[^/\\]/i.test(url) || /[\u0000-\u0020\u007f\\]/u.test(url)) return null;
  try {
    const parsed = new URL(url);
    return protocols.has(parsed.protocol) && parsed.hostname && !parsed.username && !parsed.password ? url : null;
  } catch { return null; }
}
export function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
}
export function decodeHTML(value) {
  const names = {amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' '};
  return String(value).replace(/&(#x[0-9a-f]+|#[0-9]+|amp|lt|gt|quot|apos|nbsp);/gi, (whole, entity) => {
    if (entity[0] !== '#') return names[entity.toLowerCase()] ?? whole;
    const hex = entity[1].toLowerCase() === 'x';
    const n = parseInt(entity.slice(hex ? 2 : 1), hex ? 16 : 10);
    return n > 0 && n <= 0x10ffff && !(n >= 0xd800 && n <= 0xdfff) ? String.fromCodePoint(n) : '\ufffd';
  });
}
function entry(url, title, folder = []) {
  const clean = validURL(url);
  if (!clean) return null;
  return {url:clean, title:typeof title === 'string' && title.trim() ? title.trim() : clean,
    folder:Array.isArray(folder) ? folder.filter(x=>typeof x==='string' && x.trim()).map(x=>x.trim()).slice(0,100) : []};
}
export function parseText(input, extract = false) {
  const entries = [], rejected = [];
  String(input).replace(/^\uFEFF/,'').split(/\r\n|\n|\r/).forEach((raw,i)=>{
    const line=raw.trim(); if (!line) return;
    if (extract) {
      const matches=line.match(/(?:https?|ftp):\/\/[^\s<>"']+/gi) || [];
      let count=0;
      for (const match of matches) {
        let url=match.replace(/[.,;!?]+$/,'');
        for (const [open,close] of [['(',')'],['[',']'],['{','}']]) {
          while(url.endsWith(close) && url.split(close).length>url.split(open).length) url=url.slice(0,-1);
        }
        const item=entry(url); if(item){entries.push(item);count++;}
      }
      if(!count) rejected.push(i+1);
    } else {
      const [url,...title]=line.split('\t');
      const item=entry(url,title.join('\t'));
      if(item) entries.push(item); else rejected.push(i+1);
    }
  });
  return {entries,rejected};
}
// Parse the Netscape bookmark format without executing or loading input HTML.
export function parseHTML(input) {
  const entries=[], rejected=[], stack=[];
  let pending=null, capture=null, rootSeen=false, rawTag=null;
  const tokens=String(input).match(/<!--[\s\S]*?-->|<(?:[^<>"']|"[^"]*"|'[^']*')*>|[^<]+|</g)||[];
  for(const token of tokens){
    if(token.startsWith('<!--')) continue;
    const tag=token.match(/^<\s*(\/?)\s*([a-z][\w:-]*)\b/i);
    if(!tag){if(capture&&!rawTag)capture.text+=token;continue;}
    const closing=!!tag[1], name=tag[2].toLowerCase();
    if(rawTag){if(closing&&name===rawTag)rawTag=null;continue;}
    if(!closing&&['script','style','textarea','title'].includes(name)){rawTag=name;continue;}
    if(name==='h3'||name==='a'){
      if(!closing){
        const attrs=token.slice(tag[0].length,-1);
        let href='';
        for(const attr of attrs.matchAll(/([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>]+)))?/g)){
          if(attr[1].toLowerCase()==='href'){href=decodeHTML(attr[2]??attr[3]??attr[4]??'');break;}
        }
        capture={name,text:'',url:href};
        if(name==='a')pending=null;
      }else if(capture?.name===name){
        const title=decodeHTML(capture.text);
        if(name==='h3')pending=title.trim();
        else {const item=entry(capture.url,title,stack.filter(Boolean));if(item)entries.push(item);else rejected.push(entries.length+rejected.length+1);}
        capture=null;
      }
    }else if(name==='dl'&&!closing){
      if(!rootSeen){rootSeen=true;stack.push(null);}
      else stack.push(pending||null);
      pending=null;
    }else if(name==='dl'&&closing){stack.pop();pending=null;}
    else if(name==='dt'&&!closing){pending=null;capture=null;}
  }
  return {entries,rejected};
}
export function parseJSON(input) {
  const data=JSON.parse(String(input).replace(/^\uFEFF/,''));
  if(!Array.isArray(data))throw new Error('Expected a JSON array');
  const entries=[],rejected=[];
  data.forEach((value,i)=>{
    const item=typeof value==='string'?entry(value):value&&typeof value==='object'?entry(value.url,value.title,value.folder):null;
    if(item)entries.push(item);else rejected.push(i+1);
  });
  return {entries,rejected};
}
export function csvRows(input) {
  const s=String(input).replace(/^\uFEFF/,''); const rows=[];
  let row=[],field='',quoted=false,closed=false;
  function endField(){row.push(field);field='';closed=false;}
  function endRow(){endField();rows.push(row);row=[];}
  for(let i=0;i<s.length;i++){
    const c=s[i];
    if(quoted){if(c==='"'){if(s[i+1]==='"'){field+='"';i++;}else{quoted=false;closed=true;}}else field+=c;continue;}
    if(c===','){endField();continue;}
    if(c==='\r'||c==='\n'){if(c==='\r'&&s[i+1]==='\n')i++;endRow();continue;}
    if(closed)throw new Error('Invalid CSV quoting');
    if(c==='"'){if(field)throw new Error('Invalid CSV quoting');quoted=true;}else field+=c;
  }
  if(quoted)throw new Error('Unclosed CSV quote');
  if(field||row.length||closed)endRow();
  return rows;
}
export function parseCSV(input) {
  const rows=csvRows(input).filter(row=>row.some(x=>x.trim()));
  if(!rows.length)return {entries:[],rejected:[]};
  const header=rows.shift().map(x=>x.trim().toLowerCase()), u=header.indexOf('url'), t=header.indexOf('title'), f=header.indexOf('folder');
  if(u<0)throw new Error('CSV needs a url column');
  const entries=[],rejected=[];
  rows.forEach((row,i)=>{
    try{
      const folder=f>=0&&row[f]?JSON.parse(row[f]):[];
      if(!Array.isArray(folder))throw new Error('Invalid folder');
      const item=entry(row[u],row[t],folder);
      if(!item)throw new Error('Invalid URL');
      entries.push(item);
    }catch{rejected.push(i+2);}
  });
  return {entries,rejected};
}
export function parse(input,format='text',options={}) {
  if(format==='text')return parseText(input,options.extract);
  if(format==='html')return parseHTML(input);
  if(format==='json')return parseJSON(input);
  if(format==='csv')return parseCSV(input);
  throw new Error('Unknown input format');
}
export function vkFolder(url) {
  try {
    const u=new URL(url);
    if(!['vk.com','www.vk.com','m.vk.com','vk.ru','www.vk.ru','m.vk.ru'].includes(u.hostname.toLowerCase()))return null;
    const match=u.pathname.match(/^\/wall(-?\d+)_\d+\/?$/) || (u.searchParams.get('w')||u.searchParams.get('z')||'').match(/^wall(-?\d+)_\d+(?:\/|$)/);
    return match?'vk '+match[1]:null;
  }catch{return null;}
}
export function transform(entries,{dedupe=false,sort=false,group='none'}={}) {
  if(!['none','domain','vk'].includes(group))throw new Error('Unknown grouping');
  const seen=new Set(), result=[];let duplicates=0;
  for(const value of entries){
    const item=entry(value.url,value.title,value.folder); if(!item)continue;
    const key=new URL(item.url).href;
    if(dedupe&&seen.has(key)){duplicates++;continue;}seen.add(key);
    if(group==='domain')item.folder=[new URL(item.url).hostname.toLowerCase()];
    if(group==='vk')item.folder=[vkFolder(item.url)||'Other'];
    result.push(item);
  }
  if(sort)result.sort((a,b)=>a.folder.join('/').localeCompare(b.folder.join('/'))||a.title.localeCompare(b.title)||a.url.localeCompare(b.url));
  return {entries:result,duplicates};
}
export function toHTML(entries,{title='Bookmarks',timestamp=Math.floor(Date.now()/1000)}={}) {
  const root={items:[],folders:new Map()};
  for(const value of entries){
    const item=entry(value.url,value.title,value.folder);if(!item)continue;
    let node=root;
    for(const name of item.folder){
      if(!node.folders.has(name)){const child={items:[],folders:new Map(),name};node.folders.set(name,child);node.items.push(child);}
      node=node.folders.get(name);
    }
    node.items.push(item);
  }
  const date=Number.isSafeInteger(timestamp)&&timestamp>=0?timestamp:0;
  function render(node,depth){
    const pad='    '.repeat(depth);
    return node.items.map(item=>item.folders?
      pad+'<DT><H3 ADD_DATE="'+date+'">'+escapeHTML(item.name)+'</H3>\n'+pad+'<DL><p>\n'+render(item,depth+1)+pad+'</DL><p>\n':
      pad+'<DT><A HREF="'+escapeHTML(item.url)+'" ADD_DATE="'+date+'">'+escapeHTML(item.title)+'</A>\n').join('');
  }
  return '<!DOCTYPE NETSCAPE-Bookmark-file-1>\n<!-- This is an automatically generated file. -->\n<META HTTP-EQUIV="Content-Type" CONTENT="text/html; charset=UTF-8">\n<TITLE>'+escapeHTML(title)+'</TITLE>\n<H1>'+escapeHTML(title)+'</H1>\n<DL><p>\n'+render(root,1)+'</DL><p>\n';
}
export function serialize(entries,format='html') {
  if(format==='html')return toHTML(entries);
  if(format==='text')return entries.map(x=>x.url).join('\n')+(entries.length?'\n':'');
  if(format==='json')return JSON.stringify(entries,null,2)+'\n';
  if(format==='csv'){
    const quote=s=>'"'+String(s).replace(/"/g,'""')+'"';
    return 'url,title,folder\r\n'+entries.map(x=>[x.url,x.title,JSON.stringify(x.folder)].map(quote).join(',')).join('\r\n')+(entries.length?'\r\n':'');
  }
  throw new Error('Unknown output format');
}
