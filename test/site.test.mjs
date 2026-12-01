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
