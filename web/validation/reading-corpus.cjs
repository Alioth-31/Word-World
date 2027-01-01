'use strict';
// Exercise the exact catalog, ranking and rendering code packaged in the offline app.
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const assert=require('node:assert/strict');
const url=pathToFileURL(path.resolve(__dirname,'../dist/index.html')).href;

function audit(){
 const bank=WordWorldExamLibrary,V=WordWorldStudyVocabulary;
 const check=(ok,reason)=>{if(!ok)throw Error(reason);};
 const examples={terms:0,multiple:0,sentences:0,expandable:0,termsWithNeighbors:0,annotated:0};
 const distinct=new Set(),terms=new Set(),pairs=new Set();
 const eligible=WordWorldWordRecall.catalog(bank,WordWorldReading.usage),reusable=new Set();
 const writing={terms:0,multiple:0,links:0,notes:0,notedTerms:0};
 for(const {word:id} of words){
  const refs=bank.references(id);
  if(!refs.length)continue;
  const prompts=eligible.list(id);
  if(prompts.length)writing.terms++;
  if(prompts.length>=2)writing.multiple++;
  if(prompts.some(item=>item.entry))writing.notedTerms++;
  for(const item of prompts){
   const {word,key,cue}=item;
   const round=WordWorldWordRecall.begin(null,{items:[{word,key}]});
   check(WordWorldWordRecall.valid(round),id+' invalid prompt');
   check(WordWorldWordRecall.check(item,cue.target,false)==='exact',id+' reference not accepted');
   check(WordWorldWordRecall.check(item,cue.target,true)==='hint',id+' assisted recall');
   reusable.add(cue.before+cue.target+cue.after);
   writing.links++;
   if(item.entry)writing.notes++;
  }
  examples.terms++;
  if(refs.length>1)examples.multiple++;
  let expanded=false;
  for(const i of refs.keys()){
   const cue=bank.context(id,i),text=cue.before+cue.target+cue.after;
   check(!/[?①-⑳_]|\{\{/.test(text),id+' incomplete sentence');
   examples.sentences++;
   distinct.add(text);
   const around=bank.surroundings(id,i);
   if(around){
    check(!/\{\{|\?/.test(around.previous+around.next),id+' neighbor');
    examples.expandable++;
    expanded=true;
   }
   const note=WordWorldReading.phrase(id,cue);
   if(note){
    check(text.includes(note.text)&&note.text.toLowerCase().includes(cue.target.toLowerCase()),id+' phrase');
    examples.annotated++;
    terms.add(id);
    pairs.add(note.phrase);
   }
  }
  if(expanded)examples.termsWithNeighbors++;
 }
 examples.distinct=distinct.size;
 examples.annotatedTerms=terms.size;
 examples.phrases=pairs.size;
 const readings={papers:bank.years.length,groups:0,questions:0,withGlossary:0,terms:0,readingTerms:0,orderingTerms:0};
 for(const group of bank.years.flatMap(bank.groups)){
  readings.groups++;
  readings.questions+=group.questions.length;
  const focus=WordWorldExamWords.groupVocabulary(group,id=>{
   const entry=word(id);
   return entry&&{...examInfo(entry),cefr:entry.priority?.cefr};
  });
  check(focus.length<=24,group.key+' limit');
  if(focus.length)readings.withGlossary++;
  if(group.type==='reading')readings.readingTerms+=focus.length;
  if(group.type==='ordering'){
   check(focus.length>0,group.key+' missing paragraphs');
   readings.orderingTerms+=focus.length;
  }
  for(const {id} of focus){
   check(!['A1','A2'].includes(word(id).priority?.cefr),group.key+' basic word '+id);
   check(bank.passageExcerpt(id,group.key)?.target,group.key+' missing local excerpt '+id);
   readings.terms++;
  }
 }
 const period=bank.years.filter(y=>y>=2010).length*4;
 const collections=new Map(),featured=new Set(),cycleOne=new Set();
 let changed=0;
 for(let i=0;i<2*period;i++){
  const date=RM.add('2026-01-01',i);
  const section=WordWorldReading.collections({read:()=>state,day:()=>date,word,examInfo,wordsOn:()=>[]}).find(x=>x.group);
  check(section?.ids.length===6,date+' incomplete selection');
  const seen=new Set();
  let previous=null;
  for(const id of section.ids){
   const r=bank.references(id,section.group)[0];
   const local=bank.passageExcerpt(id,section.group);
   const cue=bank.context(id,0,section.group);
   check(local&&JSON.stringify(local)===JSON.stringify(cue),date+' unrelated excerpt '+id);
   const text=cue.before+cue.target+cue.after;
   check(!seen.has(text),date+' duplicate excerpt');
   check(!previous||r[1]>previous[1]||r[1]===previous[1]&&r[2]>previous[2],date+' reading order');
   previous=r;
   seen.add(text);
   featured.add(id);
   if(i<period)cycleOne.add(id);
  }
  const ids=section.ids.join('|');
  if(i<period)collections.set(section.group,ids);
  else if(collections.get(section.group)!==ids)changed++;
 }
 check(collections.size===period,'rotation skips a paper');
 const profiles=[null,900,4300,8500].map(n=>{
  const profile=n?V.profile({estimate:n,range:[n-700,n+700]}):null;
  const ranked=V.order(orderedWords,WordWorldStudyWordBands,profile);
  const balanced=V.balance(ranked,profile);
  check(balanced.length===words.length&&new Set(balanced).size===words.length,'missing vocabulary');
  for(let start=0;start<words.length;start+=16){
   const before=new Set(ranked.slice(start,start+16));
   check(balanced.slice(start,start+16).every(row=>before.has(row)),'rank window');
  }
  const basic=rows=>rows.slice(0,4).filter(w=>['A1','A2'].includes(w.priority?.cefr)).length;
  return {estimate:n,initialBasic:basic(ranked),balancedBasic:basic(balanced),first:balanced.slice(0,4).map(w=>w.word)};
 });
 writing.distinct=reusable.size;
 return {examples,writing,readings,rotation:{passages:period,first:cycleOne.size,both:featured.size,changed},profiles};
}

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  const page=await browser.newPage({offline:true});
  await page.goto(url);
  const result=await page.evaluate(audit);
  assert.equal(result.readings.questions,1384);
  assert.equal(result.readings.withGlossary,235);
  assert(result.examples.terms>=3995&&result.examples.multiple>=3018);
  assert(result.writing.terms>=3989&&result.writing.multiple>=3009);
  assert(result.writing.notedTerms>=108);
  assert(result.rotation.both>result.rotation.first);
  console.log(JSON.stringify(result));
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
