// Shared, dependency-free converter for browsers and Node.js.
const protocols = new Set(['http:', 'https:', 'ftp:']);
export const MAX_INPUT_BYTES=10*1024*1024;
const MAX_RECORDS=100000;
const MAX_CSV_CELLS=500000;
function limit(message,code='RECORD_LIMIT'){
  const error=new Error(message);error.code=code;throw error;
}
function countRecord(entries,rejected){
  if(entries.length+rejected.length>=MAX_RECORDS)limit('Input exceeds 100,000 records');
}
// UTF-8 by default, UTF-16 only when explicitly identified by its BOM.
export function decodeInput(bytes){
  if(bytes.byteLength>MAX_INPUT_BYTES)limit('Input exceeds 10 MiB','INPUT_LIMIT');
  const data=bytes instanceof Uint8Array?bytes:new Uint8Array(bytes);
  const encoding=data[0]===0xff&&data[1]===0xfe?'utf-16le':data[0]===0xfe&&data[1]===0xff?'utf-16be':'utf-8';
  try{return new TextDecoder(encoding,{fatal:true}).decode(data);}
  catch{limit('Invalid input encoding; use UTF-8 or UTF-16 with BOM','ENCODING');}
}
export function validURL(value) {
  if (typeof value !== 'string') return null;
  const url = value.trim();
  if (!/^(?:https?|ftp):\/\/[^/\\]/i.test(url) || /[\u0000-\u0020\u007f\\<>"\x60]/u.test(url)) return null;
  try {
    if (url.slice(url.indexOf('://')+3).split(/[/?#]/,1)[0].includes('@')) return null;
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
  if (!clean || (title != null && typeof title !== 'string')) return null;
  if (!Array.isArray(folder) || folder.length>100 || folder.some(x=>typeof x!=='string')) return null;
  return {url:clean, title:typeof title === 'string' && title.trim() ? title.trim() : clean,
    folder:folder.filter(x=>x.trim()).map(x=>x.trim())};
}
export function parseText(input, extract = false) {
  const entries = [], rejected = [];
  const source=String(input).replace(/^\uFEFF/,'');
  let i=0,lineNumber=0;
  while(i<source.length){
    let end=i;
    while(end<source.length&&source[end]!=='\r'&&source[end]!=='\n')end++;
    const line=source.slice(i,end).trim();lineNumber++;
    i=end+(source[end]==='\r'&&source[end+1]==='\n'?2:1);
    if(!line)continue;
    countRecord(entries,rejected);
    const tab=line.indexOf('\t');
    const exact=tab<0?entry(line):entry(line.slice(0,tab),line.slice(tab+1));
    if(exact){entries.push(exact);continue;}
    if (extract) {
      const matches=line.matchAll(/(?:https?|ftp):\/\/[^\s<>"']+/gi);
      let count=0;
      for (const [match] of matches) {
        let tail=match.length;
        while(tail&&'.,;!?'.includes(match[tail-1]))tail--;
        let url=match.slice(0,tail);
        const balance={')':0,']':0,'}':0};
        for(const ch of url){
          if(ch==='(')balance[')']--;else if(ch==='[')balance[']']--;else if(ch==='{')balance['}']--;
          else if(Object.hasOwn(balance,ch))balance[ch]++;
        }
        let end=url.length;
        while(end&&balance[url[end-1]]>0){balance[url[end-1]]--;end--;}
        url=url.slice(0,end);
        const item=entry(url); if(item){countRecord(entries,rejected);entries.push(item);count++;}
      }
      if(!count) rejected.push(lineNumber);
    } else rejected.push(lineNumber);
  }
  return {entries,rejected};
}
// Scan once; never instantiate a DOM or execute/load imported markup.
function* htmlTokens(s){
  let i=0;
  while(i<s.length){
    if(s[i]!=='<'){
      let end=s.indexOf('<',i);if(end<0)end=s.length;
      yield s.slice(i,end);i=end;continue;
    }
    if(s.startsWith('<!--',i)){
      const end=s.indexOf('-->',i+4);i=end<0?s.length:end+3;continue;
    }
    let j=i+1,quote='';
    for(;j<s.length;j++){
      const ch=s[j];
      if(quote){if(ch===quote)quote='';}
      else if(ch==='"'||ch==="'")quote=ch;
      else if(ch==='>'||ch==='<')break;
    }
    if(j===s.length)break;
    if(s[j]==='<'){i=j;continue;}
    const token=s.slice(i,j+1);i=j+1;yield token;
    const raw=token.match(/^<\s*(script|style|textarea|title|iframe|xmp|noembed|noframes|template|noscript)\b/i);
    if(raw){
      const close=new RegExp('</\\s*'+raw[1]+'\\s*>','ig');close.lastIndex=i;
      const match=close.exec(s);if(!match)break;
      yield match[0];i=close.lastIndex;
    }
  }
}
// Parse the Netscape bookmark format without executing or loading input HTML.
export function parseHTML(input) {
  const entries=[], rejected=[], stack=[], folders=[];
  let folderChars=0,expanded=0;
  let pending=null, capture=null, rawTag=null;
  function rejectCapture(){if(capture?.name==='a'){countRecord(entries,rejected);rejected.push(entries.length+rejected.length+1);}capture=null;}
  const tokens=htmlTokens(String(input));
  for(const token of tokens){
    if(token.startsWith('<!--')) continue;
    const tag=token.match(/^<\s*(\/?)\s*([a-z][\w:-]*)\b/i);
    if(!tag){if(capture&&!rawTag)capture.text+=token;continue;}
    const closing=!!tag[1], name=tag[2].toLowerCase();
    if(rawTag){if(closing&&name===rawTag)rawTag=null;continue;}
    if(!closing&&['script','style','textarea','title','iframe','xmp','noembed','noframes','template','noscript'].includes(name)){rawTag=name;continue;}
    if(name==='h3'||name==='a'){
      if(!closing){
        rejectCapture();
        const attrs=token.slice(tag[0].length,-1);
        let href='';
        for(const attr of attrs.matchAll(/([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'<>]+)))?/g)){
          if(attr[1].toLowerCase()==='href'){href=decodeHTML(attr[2]??attr[3]??attr[4]??'');break;}
        }
        capture={name,text:'',url:href};
        if(name==='a')pending=null;
      }else if(capture?.name===name){
        const title=decodeHTML(capture.text);
        if(name==='h3')pending=title.trim();
        else {
          countRecord(entries,rejected);
          const item=entry(capture.url,title,folders);
          if(item){
            expanded+=folderChars+item.url.length+item.title.length+folders.length*8+32;
            if(expanded>32*1024*1024){const error=new Error('Expanded bookmark data exceeds 32 MiB');error.code='EXPANSION_LIMIT';throw error;}
            entries.push(item);
          }else rejected.push(entries.length+rejected.length+1);
        }
        capture=null;
      }
    }else if(name==='dl'&&!closing){
      rejectCapture();
      if(stack.length>=100000)limit('HTML structure exceeds 100,000 nested lists');
      stack.push(!!pending);
      if(pending){folders.push(pending);folderChars+=pending.length;}
      pending=null;
    }else if(name==='dl'&&closing){rejectCapture();if(stack.pop())folderChars-=folders.pop().length;pending=null;}
    else if(name==='dt'&&!closing){pending=null;rejectCapture();}
  }
  rejectCapture();
  return {entries,rejected};
}
export function parseJSON(input) {
  const data=JSON.parse(String(input).replace(/^\uFEFF/,''));
  if(!Array.isArray(data))throw new Error('Expected a JSON array');
  if(data.length>MAX_RECORDS)limit('Input exceeds 100,000 records');
  const entries=[],rejected=[];
  data.forEach((value,i)=>{
    const item=typeof value==='string'?entry(value):value&&typeof value==='object'?entry(value.url,value.title,value.folder):null;
    if(item)entries.push(item);else rejected.push(i+1);
  });
  return {entries,rejected};
}
export function csvRows(input) {
  const s=String(input).replace(/^\uFEFF/,''); const rows=[];
  let row=[],field='',quoted=false,closed=false,cells=0;
  function endField(){if(++cells>MAX_CSV_CELLS||row.length>=128)limit('CSV exceeds cell or column limit');row.push(field);field='';closed=false;}
  function endRow(){if(rows.length>=MAX_RECORDS+1)limit('CSV exceeds 100,000 records');endField();rows.push(row);row=[];}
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
  const rows=csvRows(input).map((row,i)=>({row,index:i+1})).filter(({row})=>row.some(x=>x.trim()));
  if(!rows.length)return {entries:[],rejected:[]};
  const header=rows.shift().row.map(x=>x.trim().toLowerCase()), u=header.indexOf('url'), t=header.indexOf('title'), f=header.indexOf('folder');
  if(new Set(header).size!==header.length)throw new Error('Duplicate CSV columns');
  if(u<0)throw new Error('CSV needs a url column');
  const entries=[],rejected=[];
  rows.forEach(({row,index})=>{
    try{
      if(row.length!==header.length)throw new Error('Invalid column count');
      const folder=f>=0&&row[f]?JSON.parse(row[f]):[];
      if(!Array.isArray(folder))throw new Error('Invalid folder');
      const item=entry(row[u],row[t],folder);
      if(!item)throw new Error('Invalid URL');
      entries.push(item);
    }catch{rejected.push(index);}
  });
  return {entries,rejected};
}
export function parse(input,format='text',options={}) {
  if(typeof input!=='string')throw new TypeError('Expected text input');
  if(input.length>MAX_INPUT_BYTES||new TextEncoder().encode(input).byteLength>MAX_INPUT_BYTES)limit('Input exceeds 10 MiB','INPUT_LIMIT');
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
    const item=entry(value?.url,value?.title,value?.folder); if(!item)continue;
    const parsed=new URL(item.url);
    if(group==='domain')item.folder=[parsed.hostname.toLowerCase()];
    if(group==='vk')item.folder=[vkFolder(item.url)||'Other'];
    if(dedupe){
      const key=JSON.stringify([item.folder,parsed.href]);
      if(seen.has(key)){duplicates++;continue;}seen.add(key);
    }
    result.push(item);
  }
  if(sort)result.sort((a,b)=>a.folder.join('/').localeCompare(b.folder.join('/'))||a.title.localeCompare(b.title)||a.url.localeCompare(b.url));
  return {entries:result,duplicates};
}
export function toHTML(entries,{title='Bookmarks',timestamp=Math.floor(Date.now()/1000)}={}) {
  const root={items:[],folders:new Map()};
  for(const value of entries){
    const item=entry(value?.url,value?.title,value?.folder);if(!item)continue;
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
  entries=entries.map(x=>entry(x?.url,x?.title,x?.folder)).filter(Boolean);
  if(format==='text')return entries.map(x=>x.url).join('\n')+(entries.length?'\n':'');
  if(format==='json')return JSON.stringify(entries,null,2)+'\n';
  if(format==='csv'){
    const quote=s=>'"'+String(s).replace(/"/g,'""')+'"';
    // Spreadsheet applications can execute quoted cells as formulas.
    // Prefix risky titles with a literal apostrophe; use JSON for exact round trips.
    const safeTitle=s=>/^[\s\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u206f]*[=+\-@]/u.test(s.normalize('NFKC'))||/^[\u0000-\u001f\u007f-\u009f]/u.test(s)?"'"+s:s;
    return 'url,title,folder\r\n'+entries.map(x=>[x.url,safeTitle(x.title),JSON.stringify(x.folder)].map(quote).join(',')).join('\r\n')+(entries.length?'\r\n':'');
  }
  throw new Error('Unknown output format');
}
