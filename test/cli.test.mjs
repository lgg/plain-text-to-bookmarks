import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,writeFile,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const cli=fileURLToPath(new URL('../cli.js',import.meta.url));
test('CLI stdin/stdout, flags, and errors',()=>{const invoke=(args,input='')=>spawnSync(process.execPath,[cli,...args],{input,encoding:'utf8'});const r=invoke(['-','-o','-','--to','json','--dedupe'],'https://a.com\nhttps://a.com/');assert.equal(r.status,0,r.stderr);assert.equal(JSON.parse(r.stdout).length,1);assert.notEqual(invoke(['-','-o','-'],'bad').status,0);assert.notEqual(invoke(['--wat']).status,0);assert.equal(invoke(['--help']).status,0);});
test('CLI creates output and refuses overwrite',async()=>{const dir=await mkdtemp(join(tmpdir(),'bookmarks-'));try{const input=join(dir,'in.txt'),output=join(dir,'out','bookmarks.html');await writeFile(input,'https://a.com');let r=spawnSync(process.execPath,[cli,input,'-o',output],{encoding:'utf8'});assert.equal(r.status,0,r.stderr);assert.match(await readFile(output,'utf8'),/NETSCAPE-Bookmark/);r=spawnSync(process.execPath,[cli,input,'-o',output],{encoding:'utf8'});assert.notEqual(r.status,0);assert.notEqual(spawnSync(process.execPath,[cli,input,'-o',input]).status,0);}finally{await rm(dir,{recursive:true,force:true});}});

test('CLI follows a symlink, as npm global bin does',async()=>{if(process.platform==='win32')return;const {symlink}=await import('node:fs/promises');const dir=await mkdtemp(join(tmpdir(),'bookmarks-bin-'));try{const link=join(dir,'text2bookmark');await symlink(cli,link);const r=spawnSync(process.execPath,[link,'--version'],{encoding:'utf8'});assert.equal(r.status,0,r.stderr);assert.equal(r.stdout.trim(),'2.0.0');}finally{await rm(dir,{recursive:true,force:true});}});

test('CLI validates arguments and file input limit',async()=>{const dir=await mkdtemp(join(tmpdir(),'bookmarks-'));try{const input=join(dir,'large.txt');await writeFile(input,Buffer.alloc(10*1024*1024+1));for(const args of [[input,'-o','-'],[dir,'-o','-'],['--from','invalid'],['--group','invalid'],['-o'],['a','b']]){const r=spawnSync(process.execPath,[cli,...args],{encoding:'utf8'});assert.notEqual(r.status,0,args.join(' '));}await writeFile(join(dir,'-input'),'https://a.com');const r=spawnSync(process.execPath,[cli,'-o','-','--','-input'],{cwd:dir,encoding:'utf8'});assert.equal(r.status,0,r.stderr);}finally{await rm(dir,{recursive:true,force:true});}});

test('CLI reads UTF-16 BOM and rejects malformed UTF-8',()=>{const input=Buffer.concat([Buffer.from([255,254]),Buffer.from('https://a.com\tПривет','utf16le')]);const r=spawnSync(process.execPath,[cli,'-','-o','-','--to','json'],{input,encoding:'utf8'});assert.equal(r.status,0,r.stderr);assert.equal(JSON.parse(r.stdout)[0].title,'Привет');const bad=spawnSync(process.execPath,[cli,'-','-o','-'],{input:Buffer.from([255]),encoding:'utf8'});assert.notEqual(bad.status,0);assert.match(bad.stderr,/encoding/);});

test('strict mode prevents partial output and non-strict mode reports rejected records',()=>{const input='https://a.com\nnot a URL';const strict=spawnSync(process.execPath,[cli,'-','-o','-','--strict'],{input,encoding:'utf8'});assert.notEqual(strict.status,0);assert.equal(strict.stdout,'');assert.match(strict.stderr,/Rejected 1/);const partial=spawnSync(process.execPath,[cli,'-','-o','-'],{input,encoding:'utf8'});assert.equal(partial.status,0,partial.stderr);assert.match(partial.stderr,/rejected 1/);assert.match(partial.stdout,/https:\/\/a.com/);});

test('strict extraction detects a partially invalid line',()=>{const r=spawnSync(process.execPath,[cli,'-','-o','-','--extract','--strict'],{input:'See https://a.com and https://[bad]',encoding:'utf8'});assert.notEqual(r.status,0);assert.equal(r.stdout,'');assert.match(r.stderr,/Rejected 1/);});
