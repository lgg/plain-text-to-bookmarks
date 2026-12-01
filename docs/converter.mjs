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
  if (!/^(?:https?|ftp):\/\/[^/\\]/i.test(url) || /[\s\u0000-\u0020\u007f-\u009f\u061c\u200b-\u200f\u202a-\u202e\u2060-\u206f\uD800-\uDFFF\\<>"\x60]/u.test(url)) return null;
  try {
    if (url.slice(url.indexOf('://')+3).split(/[/?#]/,1)[0].includes('@')) return null;
    const parsed = new URL(url);
    return protocols.has(parsed.protocol) && parsed.hostname && !parsed.username && !parsed.password ? url : null;
  } catch { return null; }
}
export function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
}
// HTML4 named references plus standard uppercase aliases and apos.
const htmlNames=new Map('AElig:c6 AMP:26 Aacute:c1 Acirc:c2 Agrave:c0 Alpha:391 Aring:c5 Atilde:c3 Auml:c4 Beta:392 COPY:a9 Ccedil:c7 Chi:3a7 Dagger:2021 Delta:394 ETH:d0 Eacute:c9 Ecirc:ca Egrave:c8 Epsilon:395 Eta:397 Euml:cb GT:3e Gamma:393 Iacute:cd Icirc:ce Igrave:cc Iota:399 Iuml:cf Kappa:39a LT:3c Lambda:39b Mu:39c Ntilde:d1 Nu:39d OElig:152 Oacute:d3 Ocirc:d4 Ograve:d2 Omega:3a9 Omicron:39f Oslash:d8 Otilde:d5 Ouml:d6 Phi:3a6 Pi:3a0 Prime:2033 Psi:3a8 QUOT:22 REG:ae Rho:3a1 Scaron:160 Sigma:3a3 THORN:de Tau:3a4 Theta:398 Uacute:da Ucirc:db Ugrave:d9 Upsilon:3a5 Uuml:dc Xi:39e Yacute:dd Yuml:178 Zeta:396 aacute:e1 acirc:e2 acute:b4 aelig:e6 agrave:e0 alefsym:2135 alpha:3b1 amp:26 and:2227 ang:2220 apos:27 aring:e5 asymp:2248 atilde:e3 auml:e4 bdquo:201e beta:3b2 brvbar:a6 bull:2022 cap:2229 ccedil:e7 cedil:b8 cent:a2 chi:3c7 circ:2c6 clubs:2663 cong:2245 copy:a9 crarr:21b5 cup:222a curren:a4 dArr:21d3 dagger:2020 darr:2193 deg:b0 delta:3b4 diams:2666 divide:f7 eacute:e9 ecirc:ea egrave:e8 empty:2205 emsp:2003 ensp:2002 epsilon:3b5 equiv:2261 eta:3b7 eth:f0 euml:eb euro:20ac exist:2203 fnof:192 forall:2200 frac12:bd frac14:bc frac34:be frasl:2044 gamma:3b3 ge:2265 gt:3e hArr:21d4 harr:2194 hearts:2665 hellip:2026 iacute:ed icirc:ee iexcl:a1 igrave:ec image:2111 infin:221e int:222b iota:3b9 iquest:bf isin:2208 iuml:ef kappa:3ba lArr:21d0 lambda:3bb lang:27e8 laquo:ab larr:2190 lceil:2308 ldquo:201c le:2264 lfloor:230a lowast:2217 loz:25ca lrm:200e lsaquo:2039 lsquo:2018 lt:3c macr:af mdash:2014 micro:b5 middot:b7 minus:2212 mu:3bc nabla:2207 nbsp:a0 ndash:2013 ne:2260 ni:220b not:ac notin:2209 nsub:2284 ntilde:f1 nu:3bd oacute:f3 ocirc:f4 oelig:153 ograve:f2 oline:203e omega:3c9 omicron:3bf oplus:2295 or:2228 ordf:aa ordm:ba oslash:f8 otilde:f5 otimes:2297 ouml:f6 para:b6 part:2202 permil:2030 perp:22a5 phi:3c6 pi:3c0 piv:3d6 plusmn:b1 pound:a3 prime:2032 prod:220f prop:221d psi:3c8 quot:22 rArr:21d2 radic:221a rang:27e9 raquo:bb rarr:2192 rceil:2309 rdquo:201d real:211c reg:ae rfloor:230b rho:3c1 rlm:200f rsaquo:203a rsquo:2019 sbquo:201a scaron:161 sdot:22c5 sect:a7 shy:ad sigma:3c3 sigmaf:3c2 sim:223c spades:2660 sub:2282 sube:2286 sum:2211 sup:2283 sup1:b9 sup2:b2 sup3:b3 supe:2287 szlig:df tau:3c4 there4:2234 theta:3b8 thetasym:3d1 thinsp:2009 thorn:fe tilde:2dc times:d7 trade:2122 uArr:21d1 uacute:fa uarr:2191 ucirc:fb ugrave:f9 uml:a8 upsih:3d2 upsilon:3c5 uuml:fc weierp:2118 xi:3be yacute:fd yen:a5 yuml:ff zeta:3b6 zwj:200d zwnj:200c'.split(' ').map(pair=>{const [key,hex]=pair.split(':');return [key,String.fromCodePoint(parseInt(hex,16))];}));
export function decodeHTML(value) {
  return String(value).replace(/&(#(?:[xX][0-9a-fA-F]+|[0-9]+)|[A-Za-z][A-Za-z0-9]{0,31});/g, (whole, entity) => {
    if (entity[0] !== '#') return htmlNames.get(entity) ?? whole;
    const hex = entity[1].toLowerCase() === 'x';
    const n = parseInt(entity.slice(hex ? 2 : 1), hex ? 16 : 10);
    return n > 0 && n <= 0x10ffff && !(n >= 0xd800 && n <= 0xdfff) ? String.fromCodePoint(n) : '\ufffd';
  });
}
function entry(url, title, folder = []) {
  const clean = validURL(url);
  if (!clean || (title != null && typeof title !== 'string')) return null;
  if (!Array.isArray(folder) || folder.length>100 || folder.some(x=>typeof x!=='string')) return null;
  // Avoid silent replacement of NUL or unpaired UTF-16 surrogates during export.
  const invalidText=/[\u0000\uD800-\uDFFF]/u;
  if ((typeof title==='string'&&invalidText.test(title))||folder.some(x=>invalidText.test(x))) return null;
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
    // Do not recover a URL while silently discarding an invalid explicit title.
    if(tab>=0&&validURL(line.slice(0,tab))){rejected.push(lineNumber);continue;}
    if (extract) {
      const matches=line.matchAll(/(?:https?|ftp):\/\/[^\s<>"']*/gi);
      let count=0,invalid=false;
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
        const item=entry(url); if(item){countRecord(entries,rejected);entries.push(item);count++;}else invalid=true;
      }
      if(!count||invalid){countRecord(entries,rejected);rejected.push(lineNumber);}
    } else rejected.push(lineNumber);
  }
  return {entries,rejected};
}
// Find the end of a tag without treating quoted markup as another tag.
function tagEnd(s,start){
  let j=start,quote='';
  for(;j<s.length;j++){
    const ch=s[j];
    if(quote){if(ch===quote)quote='';}
    else if(ch==='"'||ch==="'")quote=ch;
    else if(ch==='>'||ch==='<')break;
  }
  return j;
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
    const j=tagEnd(s,i+1);
    if(j===s.length||s[j]==='<'){
      // Report a truncated anchor opening instead of silently losing a record.
      if(/^<\s*a(?=[\s/>]|$)/i.test(s.slice(i,j)))yield null;
      if(j===s.length)break;
      i=j;continue;
    }
    const token=s.slice(i,j+1);i=j+1;yield token;
    if(/^<\s*plaintext(?=[\s/>])/i.test(token))break;
    const raw=token.match(/^<\s*(script|style|textarea|title|iframe|xmp|noembed|noframes|noscript)(?=[\s/>])/i);
    if(raw){
      const close=new RegExp('</\\s*'+raw[1]+'(?=[\\s/>])','ig');close.lastIndex=i;
      let found=false,match;
      while((match=close.exec(s))){
        const end=tagEnd(s,close.lastIndex);
        if(end===s.length)break;
        if(s[end]==='<'){close.lastIndex=end;continue;}
        yield s.slice(match.index,end+1);i=end+1;found=true;break;
      }
      if(!found)break;
    }
  }
}
// Parse the Netscape bookmark format without executing or loading input HTML.
export function parseHTML(input) {
  const entries=[], rejected=[], stack=[], folders=[];
  let folderChars=0,expanded=0;
  let pending=null, capture=null, rawTag=null, templateDepth=0;
  function rejectCapture(){if(capture?.name==='a'){countRecord(entries,rejected);rejected.push(entries.length+rejected.length+1);}capture=null;}
  const tokens=htmlTokens(String(input));
  for(const token of tokens){
    if(token===null){
      if(!rawTag&&!templateDepth){rejectCapture();countRecord(entries,rejected);rejected.push(entries.length+rejected.length+1);}
      continue;
    }
    if(token.startsWith('<!--')) continue;
    const tag=token.match(/^<\s*(\/?)\s*([a-z][\w:-]*)(?=[\s/>])/i);
    if(!tag){if(capture&&!rawTag&&!templateDepth)capture.text+=token;continue;}
    const closing=!!tag[1], name=tag[2].toLowerCase();
    if(rawTag){if(closing&&name===rawTag)rawTag=null;continue;}
    if(!closing&&['script','style','textarea','title','iframe','xmp','noembed','noframes','noscript'].includes(name)){rawTag=name;continue;}
    if(name==='template'){templateDepth=closing?Math.max(0,templateDepth-1):templateDepth+1;continue;}
    if(templateDepth)continue;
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
    if(!['http:','https:'].includes(u.protocol))return null;
    const pattern=/^wall(-?\d+)_\d+(?:\/|$)/;
    const match=u.pathname.match(/^\/wall(-?\d+)_\d+\/?$/) || (u.searchParams.get('w')||'').match(pattern) || (u.searchParams.get('z')||'').match(pattern);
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
  if(sort)result.sort((a,b)=>{
    for(let i=0;i<Math.min(a.folder.length,b.folder.length);i++){
      const order=a.folder[i].localeCompare(b.folder[i]);
      if(order)return order;
      // Distinguish canonically equivalent but different folder names.
      if(a.folder[i]!==b.folder[i])return a.folder[i]<b.folder[i]?-1:1;
    }
    return a.folder.length-b.folder.length||a.title.localeCompare(b.title)||a.url.localeCompare(b.url);
  });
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
