#!/usr/bin/env node
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parse, transform, serialize } from './docs/converter.mjs';

const formats = new Set(['text','html','csv','json']);
const help = 'Usage: text2bookmark [input|-] [-o output|-] [--from text|html|csv|json] [--to html|text|csv|json] [--dedupe] [--sort] [--group none|domain|vk] [--extract]\n';
export async function run(args=process.argv.slice(2), defaults={}) {
  const options={from:'text',to:'html',group:'none',...defaults};
  let input,output;
  for(let i=0;i<args.length;i++){
    const a=args[i];
    if(a==='--help'||a==='-h'){process.stdout.write(help);return 0;}
    if(a==='--version'||a==='-v'){process.stdout.write('2.0.0\n');return 0;}
    if(['-o','--output','--from','--to','--group'].includes(a)){
      const val=args[++i];if(val===undefined||val.startsWith('--'))throw new Error('Missing value for '+a);
      if(a==='-o'||a==='--output')output=val;else options[a.slice(2)]=val;
    }else if(['--dedupe','--sort','--extract'].includes(a)){options[a.slice(2)]=true;}
    else if(a.startsWith('-')&&a!=='-')throw new Error('Unknown option: '+a);
    else if(input===undefined)input=a;else throw new Error('Unexpected argument: '+a);
  }
  if(!formats.has(options.from)||!formats.has(options.to))throw new Error('Unknown format');
  if(!['none','domain','vk'].includes(options.group))throw new Error('Unknown grouping');
  input??=defaults.input??'links.txt';
  output??=defaults.output??('bookmarks.'+({text:'txt'}[options.to]||options.to));
  const source=await readFile(input==='-'?'/dev/stdin':input,'utf8').catch(async err=>{
    if(input!=='-')throw err;
    process.stdin.setEncoding('utf8');let data='';for await(const chunk of process.stdin)data+=chunk;return data;
  });
  const parsed=parse(source,options.from,options);
  const converted=transform(parsed.entries,options);
  if(!converted.entries.length)throw new Error('No valid bookmarks found');
  const data=serialize(converted.entries,options.to);
  if(output==='-')process.stdout.write(data);
  else {
    if(input!=='-'&&resolve(input)===resolve(output))throw new Error('Input and output must differ');
    await mkdir(dirname(output),{recursive:true});await writeFile(output,data,{encoding:'utf8',flag:'wx'});
  }
  process.stderr.write('Converted '+converted.entries.length+'; rejected '+parsed.rejected.length+'; duplicates removed '+converted.duplicates+'\n');
  return 0;
}
export async function main(defaults={}) {
  try{process.exitCode=await run(process.argv.slice(2),defaults);}
  catch(error){console.error(error.message);process.exitCode=1;}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href)await main();
