'use strict';
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const D=require('../web/app/js/word-lookup.js');
const E=require('../web/app/js/exam-word-sources.js');

const posNames={n:'noun',v:'verb',a:'adj',r:'adv'};
const cleanHead=text=>D.key(text.replace(/_/g,' '));
const lines=text=>text.split(/\r?\n/);

function build(folder){
 const exam=require('../web/data/exam-papers.json');
 const root=path.resolve(__dirname,'..');
 const read=name=>fs.readFileSync(path.join(folder,'wordnet',name),'utf8');
 const original=require('../web/data/original-vocabulary.json');
 const sandbox={window:{}};
 vm.runInNewContext(fs.readFileSync(path.join(root,'app/data/vocabulary.js'),'utf8'),sandbox,{timeout:10000});
 const index=new Map(),exceptions=Object.create(null);
 for(const [pos,name] of Object.entries(posNames)){
  for(const line of lines(read('index.'+name))){
   if(!line||line.startsWith(' '))continue;
   const fields=line.split(/\s+/),word=cleanHead(fields[0]);
   if(!word)continue;
   if(!index.has(word))index.set(word,[]);
   index.get(word).push(...fields.slice(6+Number(fields[3])).filter(Boolean).map(offset=>[pos,offset+'-'+pos]));
  }
  for(const line of lines(read(name+'.exc'))){
   if(!line.trim())continue;
   const [form,...roots]=line.trim().split(/\s+/).map(cleanHead);
   if(form)(exceptions[form]??=[]).push(...roots.filter(Boolean).map(root=>[pos,root]));
  }
 }

 const needed=new Set();
 const add=term=>{
  for(const [head] of D.heads(term,exceptions))if(index.has(head))needed.add(head);
 };
 for(const {word} of [...sandbox.window.WORD_WORLD_VOCAB,...original])add(word);
 for(const paper of exam.papers){
  for(const part of E.parts(paper,paper.year)){
   const tokens=[...part.text.matchAll(/\p{Script=Latin}+(?:['’\-]\p{Script=Latin}+)*/gu)];
   for(let i=0;i<tokens.length;i++){
    let value=tokens[i][0];
    add(value);
    for(let j=i+1;j<tokens.length&&j<i+7;j++){
     const before=tokens[j-1],next=tokens[j];
     if(!/^\s+$/.test(part.text.slice(before.index+before[0].length,next.index)))break;
     value+=' '+next[0];
     const phrase=D.key(value);
     if(index.has(phrase))needed.add(phrase);
    }
   }
  }
 }

 const entries=Object.fromEntries([...needed].sort().map(term=>[term,index.get(term)]));
 const wantedSenses=new Set(Object.values(entries).flatMap(rows=>rows.map(([,id])=>id)));
 const chinese=new Map();
 for(const line of lines(fs.readFileSync(path.join(folder,'wn-data-cmn.tab'),'utf8'))){
  const [synset,tag,lemma]=line.split('\t');
  const id=synset.replace(/-s$/,'-a');
  if(tag!=='cmn:lemma'||!lemma?.trim()||!wantedSenses.has(id))continue;
  if(!chinese.has(id))chinese.set(id,new Set());
  chinese.get(id).add(lemma.trim());
 }
 const senses={};
 for(const [pos,name] of Object.entries(posNames)){
  for(const line of lines(read('data.'+name))){
   if(!/^\d{8} /.test(line))continue;
   const [header,...gloss]=line.split('|'),fields=header.trim().split(/\s+/);
   const id=fields[0]+'-'+pos;
   if(!wantedSenses.has(id))continue;
   const wordCount=Number.parseInt(fields[3],16);
   const synonyms=[];
   for(let j=0;j<wordCount;j++)synonyms.push(fields[4+j*2].replace(/_/g,' ').replace(/\((?:a|p|ip)\)$/,''));
   const full=gloss.join('|').trim(),boundary=full.search(/;\s*"/);
   const definition=boundary<0?full:full.slice(0,boundary).trim();
   const examples=boundary<0?[]:[...full.slice(boundary).matchAll(/"([^"]+)"/g)].slice(0,2).map(match=>match[1]);
   senses[id]=[definition,[...(chinese.get(id)||[])].slice(0,6),examples,[...new Set(synonyms)].slice(0,7)];
  }
 }
 if(wantedSenses.size!==Object.keys(senses).length)throw Error('WordNet data and index are inconsistent');
 const selected=Object.fromEntries(Object.entries(exceptions).flatMap(([form,roots])=>{
  const matched=roots.filter(([,root])=>needed.has(root));
  return matched.length?[[form,matched]]:[];
 }));
 const asset={schema:1,entries,senses,exceptions:selected};
 const out=path.join(root,'web/data');
 fs.writeFileSync(path.join(out,'word-lookup.json'),JSON.stringify(asset)+'\n');
 const licenses=[read('LICENSE'),fs.readFileSync(path.join(folder,'COW-LICENSE'),'utf8')];
 const notices=licenses.map(license=>license.replace(/\r\n/g,'\n').replace(/[ \t]+$/gm,'').trim());
 fs.writeFileSync(path.join(out,'WORDNET-LICENSES.txt'),notices.join('\n\n')+'\n');
 console.log(JSON.stringify({entries:needed.size,senses:wantedSenses.size,chinese:chinese.size}));
}

if(!process.argv[2])throw Error('Pass the directory containing the WordNet files and Chinese lemma table');
build(path.resolve(process.argv[2]));
