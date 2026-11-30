'use strict';
const fs=require('node:fs'),path=require('node:path');
const root=__dirname;
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const mode={badge:'<span class="tag">英语一词汇</span>',key:'ww-v9-preview',seed:''};
function expand(file,stack=[]){
 if(stack.includes(file)||! /^(src|app|data|docs)\/[\w./-]+$/.test(file)||file.split('/').includes('..'))throw Error('Invalid include: '+file);
 return read(file).replace(/(?:\/\* @(include|mode|data) ([\w./-]+) \*\/|<!-- @(include) ([\w./-]+) -->|\{\{(mode):([\w./-]+)\}\})/g,(_,t1,v1,t2,v2,t3,v3)=>{
  const type=t1||t2||t3,value=v1||v2||v3;
  if(type==='data'){if(value!=='data/original-vocabulary.json')throw Error('Unknown data source');return 'window.WordWorldOriginalVocabulary='+JSON.stringify(JSON.parse(read(value))).replace(/</g,'\\u003c')+';';}
  if(type==='include')return expand(value,[...stack,file]);
  if(!Object.hasOwn(mode,value))throw Error('Unknown mode: '+value);return mode[value];
 });
}
const html=expand('src/index.html');
const output=path.join(root,'dist','Word-World.html');
fs.mkdirSync(path.dirname(output),{recursive:true});
fs.writeFileSync(output,html);console.log(output,Buffer.byteLength(html));
