import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const root=new URL('../docs/',import.meta.url);
test('Pages assets are local, resolve at a repository subpath, and referenced IDs exist',async()=>{
  const html=await readFile(new URL('index.html',root),'utf8');
  const app=await readFile(new URL('app.mjs',root),'utf8');
  const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size,ids.length);
  for(const [,id] of app.matchAll(/\$\('([^']+)'\)/g))assert.ok(ids.includes(id),id);
  for(const [,path] of html.matchAll(/<(?:script|img|link)\b[^>]*\b(?:src|href)="([^"]+)"/g)){
    assert.ok(!path.startsWith('/')&&!path.includes(':'),path);
    assert.ok((await readFile(new URL(path,root))).length>0,path);
  }
  assert.match(html,/connect-src 'none'/);
  assert.match(html,/script-src 'self'/);
  assert.doesNotMatch(app,/\.innerHTML\s*=/);
  assert.equal((await readFile(new URL('.nojekyll',root))).length,0);
});

test('local HTTP server serves correct relative paths, types, and methods',async(t)=>{
  const {spawn}=await import('node:child_process');
  const {once}=await import('node:events');
  const {fileURLToPath}=await import('node:url');
  const child=spawn(process.execPath,[fileURLToPath(new URL('../scripts/serve.js',import.meta.url))],{env:{...process.env,PORT:'0'},stdio:['ignore','pipe','pipe']});
  const done=once(child,'exit');
  t.after(async()=>{if(child.exitCode===null&&child.signalCode===null)child.kill();await done;});
  let timer;
  const address=await new Promise((resolve,reject)=>{
    timer=setTimeout(()=>reject(new Error('Server did not start')),5000);
    child.once('error',reject);child.once('exit',code=>reject(new Error('Server exited: '+code)));
    let output='';child.stdout.on('data',chunk=>{output+=chunk;const match=output.match(/http:\/\/127\.0\.0\.1:\d+\//);if(match)resolve(match[0]);});
  }).finally(()=>clearTimeout(timer));
  for(const path of ['', 'plain-text-to-bookmarks/','plain-text-to-bookmarks/index.html','plain-text-to-bookmarks/style.css','plain-text-to-bookmarks/app.mjs','plain-text-to-bookmarks/converter.mjs','plain-text-to-bookmarks/theme.js','plain-text-to-bookmarks/icon.svg']){
    const res=await fetch(address+path);assert.equal(res.status,200,path);assert.equal(res.headers.get('x-content-type-options'),'nosniff');assert.ok((await res.text()).length>0,path);
  }
  assert.match((await fetch(address+'plain-text-to-bookmarks/app.mjs',{method:'HEAD'})).headers.get('content-type'),/javascript/);
  const redirect=await fetch(address+'plain-text-to-bookmarks',{redirect:'manual'});assert.equal(redirect.status,302);assert.equal(redirect.headers.get('location'),'/plain-text-to-bookmarks/');
  assert.equal((await fetch(address+'missing')).status,404);
  assert.equal((await fetch(address,{method:'POST'})).status,405);
});

test('root Pages publication redirects to the real application without JavaScript',async()=>{
  const html=await readFile(new URL('../index.html',root),'utf8');
  assert.match(html,/<meta http-equiv="refresh" content="0; url=\.\/docs\/">/);
  assert.match(html,/<a href="\.\/docs\/">/);
  assert.doesNotMatch(html,/<script\b/i);
  assert.match(await readFile(new URL('index.html',root),'utf8'),/src="app\.mjs"/);
  assert.equal((await readFile(new URL('../.nojekyll',root))).length,0);
});

test('web markup exposes opt-in UTM, folder preview and paginated separate diagnostics',async()=>{const html=await readFile(new URL('index.html',root),'utf8'),app=await readFile(new URL('app.mjs',root),'utf8');assert.match(html,/<input type="checkbox" id="stripUtm">/);assert.match(html,/id="issuePanel" hidden/);assert.match(html,/id="previewNext"/);assert.match(html,/id="issueNext"/);assert.match(app,/element\('details'\)/);assert.match(app,/stripUtm:\$\('stripUtm'\)\.checked/);assert.match(app,/renderIssues\(\)/);});

test('diagnostic candidates are paginated and text records can be located',async()=>{const app=await readFile(new URL('app.mjs',root),'utf8');assert.match(app,/issue\.candidates\.slice\(page\*ISSUE_SIZE/);assert.match(app,/source\.setSelectionRange/);});

test('web footer and both READMEs match package version',async()=>{const {version}=JSON.parse(await readFile(new URL('../package.json',root),'utf8'));const html=await readFile(new URL('index.html',root),'utf8');assert.ok(html.includes('id="appVersion">v'+version+'</span>'));for(const name of ['README.md','README-ru.md']){const readme=await readFile(new URL('../'+name,root),'utf8');assert.ok(readme.includes('![Version v'+version+'](https://img.shields.io/badge/version-v'+version+'-'),name);assert.ok(readme.includes('--strip-utm'),name);}});
