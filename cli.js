#!/usr/bin/env node
import { readFile, writeFile, mkdir, stat } from 'node:fs/promises';
import { realpathSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parse, transform, serialize, decodeInput, MAX_INPUT_BYTES } from './docs/converter.mjs';

const formats = new Set(['text','html','csv','json']);
const help = 'Usage: text2bookmark [input|-] [-o output|-] [--from text|html|csv|json] [--to html|text|csv|json] [--strict] [--dedupe] [--strip-utm] [--sort] [--group none|domain|vk] [--extract]\n';
export async function run(args=process.argv.slice(2), defaults={}) {
  const options={from:'text',to:'html',group:'none',...defaults};
  let input,output, positionalOnly=false;
  for(let i=0;i<args.length;i++){
    const a=args[i];
    if(positionalOnly){if(input===undefined)input=a;else throw new Error('Unexpected argument: '+a);continue;}
    if(a==='--'){positionalOnly=true;continue;}
    if(a==='--help'||a==='-h'){process.stdout.write(help);return 0;}
    if(a==='--version'||a==='-v'){const {version}=JSON.parse(await readFile(new URL('./package.json',import.meta.url),'utf8'));process.stdout.write(version+'\n');return 0;}
    if(['-o','--output','--from','--to','--group'].includes(a)){
      const val=args[++i];if(!val||(val.startsWith('-')&&val!=='-'))throw new Error('Missing value for '+a);
      if(a==='-o'||a==='--output')output=val;else options[a.slice(2)]=val;
    }else if(a==='--strip-utm'){options.stripUtm=true;}
    else if(['--strict','--dedupe','--sort','--extract'].includes(a)){options[a.slice(2)]=true;}
    else if(a.startsWith('-')&&a!=='-')throw new Error('Unknown option: '+a);
    else if(input===undefined)input=a;else throw new Error('Unexpected argument: '+a);
  }
  if(!formats.has(options.from)||!formats.has(options.to))throw new Error('Unknown format');
  if(!['none','domain','vk'].includes(options.group))throw new Error('Unknown grouping');
  input??=defaults.input??'links.txt';
  output??=defaults.output??((defaults.outputBase??'bookmarks')+'.'+({text:'txt'}[options.to]||options.to));
  const MAX=MAX_INPUT_BYTES;
  let source;
  if(input==='-'){
    const chunks=[];let size=0;
    for await(const chunk of process.stdin){size+=chunk.length;if(size>MAX)throw new Error('Input exceeds 10 MiB');chunks.push(chunk);}
    source=decodeInput(Buffer.concat(chunks));
  }else{
    const info=await stat(input);if(!info.isFile()||info.size>MAX)throw new Error('Input must be a regular file up to 10 MiB');
    const data=await readFile(input);if(data.length>MAX)throw new Error('Input exceeds 10 MiB');source=decodeInput(data);
  }
  const parsed=parse(source,options.from,options);
  if(options.strict&&parsed.rejected.length)throw new Error('Rejected '+parsed.rejected.length+' invalid or unsupported records; output not written (--strict)');
  const converted=transform(parsed.entries,options);
  if(!converted.entries.length)throw new Error('No valid bookmarks found');
  const data=serialize(converted.entries,options.to);
  if(output==='-')process.stdout.write(data);
  else {
    if(input!=='-'&&resolve(input)===resolve(output))throw new Error('Input and output must differ');
    await mkdir(dirname(output),{recursive:true});await writeFile(output,data,{encoding:'utf8',flag:'wx'});
  }
  process.stderr.write('Converted '+converted.entries.length+'; rejected '+parsed.rejected.length+'; duplicates removed '+converted.duplicates+(options.stripUtm?'; UTM links cleaned '+converted.cleaned:'')+'\n');
  return 0;
}
export async function main(defaults={}) {
  try{process.exitCode=await run(process.argv.slice(2),defaults);}
  catch(error){console.error(error.message);process.exitCode=1;}
}
let direct=false;
try{direct=!!process.argv[1]&&import.meta.url===pathToFileURL(realpathSync(process.argv[1])).href;}catch{}
if(direct)await main();
