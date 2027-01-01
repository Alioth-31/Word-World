'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const T=require('../app/js/back-translation.js');
const Bank=require('../app/js/exam-word-sources.js');
const papers=require('../data/exam-papers.json');
const index=require('../data/exam-word-sources.json');
const library=Bank.createLibrary(papers,index);
const catalog=T.createCatalog(library);
const first=catalog.byId.get('2025:46');
const today='2026-12-31',nextDay='2027-01-01';
const advance=(row,action)=>T.advance(first,row,action,today,nextDay);
const wrap=row=>({[first.id]:{...row,day:today,updated:37}});

test('every translation task uses the matching underlined exam text and its own answer',()=>{
 assert.equal(catalog.byYear.size,28);
 assert.equal(catalog.byId.size,140);
 for(const year of library.years){
  const group=library.groups(year).find(g=>g.type.startsWith('translation'));
  const marks=[].concat(group.passage).flatMap(p=>[...p.matchAll(/<u>(.*?)<\/u>/gs)].map(m=>m[1]));
  assert.equal(marks.length,5);
  const items=catalog.byYear.get(year);
  assert.equal(items.length,5);
  group.questions.forEach((question,i)=>{
   const item=items[i];
   assert.equal(question.stem.replace(/\s/g,''),marks[i].replace(/\s/g,''));
   assert.equal(item.zh,question.answer.trim());
   assert.equal(item.number,question.number);
   assert.equal(item.year,year);
   assert.equal(item,catalog.resolve(item.id));
   assert.match(item.zh,/[\u3400-\u9fff]/);
   assert.doesNotMatch(item.en,/<u>|<\/u>|environmen t|migh t|autonomou（s/);
   assert(item.context.includes(item.en)&&item.context.length>item.en.length,item.id);
  });
 }
});

test('vocabulary items resolve to the same indexed occurrence without borrowing another Chinese answer',()=>{
 const item=catalog.fromWord('benefit',1);
 const cue=library.context('benefit',1);
 assert.equal(item.en,cue.before+cue.target+cue.after);
 assert.equal(item.zh,'');
 assert.equal(catalog.resolve(item.id,'benefit').en,item.en);
 assert.equal(T.advance(item,T.blank(item),'reference',today,nextDay),null);
 assert.equal(catalog.resolve('w:2025:0:0:10','benefit'),null);
 assert.equal(catalog.fromWord('__proto__',0),null);
 assert(T.valid({[item.id]:{...T.blank(item),day:today,updated:1}}));
});

test('a personal translation can be recalled tomorrow without replacing the original draft',()=>{
 const row={...T.blank(first),zh:'这是我自己的译文。'};
 const scheduled=advance(row,'postpone');
 assert.equal(scheduled.due,nextDay);
 assert.equal(scheduled.zh,row.zh);
 assert.equal(scheduled.reference,false);
 assert.equal(scheduled.stage,'recall');
 assert.equal(row.stage,'read');
 assert.equal(T.priority(scheduled,today),2);
 assert.equal(T.priority(scheduled,nextDay),0);
 assert(T.valid(wrap(scheduled)));
 assert.equal(advance(scheduled,'compare'),null);
 assert.equal(advance({...scheduled,en:'只有中文'},'compare'),null);
 assert.equal(advance({...row,zh:'only English'},'translate'),null);
 assert.equal(advance(row,'complete'),null);
});

test('reference-only practice and blind rewriting keep the previous response for comparison',()=>{
 const row=advance(T.blank(first),'reference');
 assert.equal(row.reference,true);
 const comparison=advance({...row,en:'My first version.',note:'搭配'},'compare');
 const retry=advance(comparison,'rewrite');
 assert.equal(retry.last,comparison.en);
 assert.equal(retry.en,'');
 assert.equal(retry.note,'搭配');
 assert.equal(retry.stage,'recall');
 assert.equal(advance(retry,'complete'),null);
 assert.equal(advance(comparison,'schedule').due,nextDay);
 const revised=advance({...retry,en:'My revision.'},'compare');
 const done=advance(revised,'complete');
 assert.equal(done.stage,'done');
 assert.equal(done.last,'My first version.');
 assert(T.valid(wrap(done)));
 assert.equal(T.priority(done,today),3);
});

test('word alignment ignores casing, typographic apostrophes and punctuation while preserving all text',()=>{
 const source='When it’s cold, we stay in. We read.';
 const response="when it's cold we stay inside... We study!";
 const result=T.align(source,response);
 const text=parts=>parts.map(p=>p.text).join('');
 const changed=parts=>parts.filter(p=>p.different).map(p=>p.text);
 assert.equal(text(result.source),source);
 assert.equal(text(result.response),response);
 assert.deepEqual(changed(result.source),['in','read']);
 assert.deepEqual(changed(result.response),['inside','study']);
 assert.equal(T.align('One one two','one TWO.').source.filter(x=>x.different).length,1);
 assert.deepEqual(changed(T.align('We can!','we can').source),[]);
 assert.match(T.checkpoint('We may go.','We go.'),/语气/);
 assert.match(T.checkpoint('We did not go.','We went.'),/否定/);
 assert.match(T.checkpoint('In 2020','In 2021'),/数字/);
});

test('aligned edits pair omissions, substitutions and additions at the same reading position',()=>{
 const a='We may work in teams today.',b='We work in pairs today too.';
 const result=T.align(a,b);
 assert.deepEqual(result.changes?.map(c=>[c.source,c.response]),[
  ['may',''],['teams','pairs'],['','too']
 ]);
 assert.deepEqual(result.source.filter(p=>p.different).map(p=>p.change),[0,1]);
 assert.deepEqual(result.response.filter(p=>p.different).map(p=>p.change),[1,2]);
 assert.deepEqual(T.align("We’re here!","we're here").changes,[]);
 const figures=T.align('Up 3.1% in 2025.','Up 3.1 in 2024.');
 assert.deepEqual(figures.changes.map(c=>[c.source,c.response]),[['3.1%','3.1'],['2025','2024']]);
 assert.match(T.checkpoint('The share was 3.1%.','The share was 3.1.'),/数字/);
});

test('expression recall masks a unique whole phrase and compares without accepting extra words',()=>{
 const prompt={en:'We rely on one another.',phrase:'rely on'};
 assert.deepEqual(T.cloze?.(prompt),{before:'We ',target:'rely on',after:' one another.'});
 assert.equal(T.cloze({...prompt,en:'We rely on you. They RELY ON us.'}),null);
 assert.equal(T.cloze({...prompt,en:'We rely only on you.'}),null);
 assert.equal(T.cloze({en:'It matters.'}),null);
 assert(T.sameExpression('rely on','  RELY    on. '));
 assert(T.sameExpression('it’s clear',"it's clear"));
 for(const text of ['rely','relies on','rely on me','rely on中文',''])assert(!T.sameExpression('rely on',text));
});

test('contrast prompts notice meaning changes in either direction and prioritize them over articles',()=>{
 assert.match(T.checkpoint('We may go.','We must go.'),/语气/);
 assert.match(T.checkpoint('It is safe.','It is not safe.'),/否定/);
 assert.match(T.checkpoint('It fell twice.','It fell 3% twice.'),/数字/);
 const rows=T.align('The rate may rise by 12%.','A rate must rise by 2%.').changes;
 assert.equal(T.priorityChange(rows),2);
 assert.equal(T.priorityChange(rows.slice(0,2)),1);
 assert.equal(T.priorityChange(rows.slice(0,1)),0);
 assert.doesNotMatch(T.checkpoint('It may rain.','It MAY rain!'),/语气/);
});

test('every exam prompt has a lossless reading guide and an expression from that exact sentence',()=>{
 const guides=require('../data/back-translation-guides.json');
 const prompts=T.createCatalog(library,[],guides).byId;
 assert.deepEqual(Object.keys(guides).sort(),[...catalog.byId.keys()].sort());
 for(const [id,item] of prompts){
  assert.equal(item.en,catalog.byId.get(id).en);
  assert.equal(item.zh,catalog.byId.get(id).zh);
  assert(item.chunks?.length>=2&&item.chunks.length<=7,id);
  assert(item.chunks.every(part=>/[a-z]/i.test(part)),id);
  assert.equal(item.chunks.join(''),item.en,id);
  assert.match(item.guide,/[\u3400-\u9fff]/,id);
  const parts=T.cloze(item);
  assert(parts,id);
  assert.equal(parts.before+item.phrase+parts.after,item.en,id);
 }
 const row=prompts.get('2025:46');
 assert.equal(row.phrase,'have seen');
 assert.equal(row.chunks[0].trim(),'Recent decades have seen');
 const unmatched=T.createCatalog(library,[],{'2025:46':{phrase:'missing',guide:'不应出现',starts:['nowhere']}}).byId.get('2025:46');
 assert.equal(unmatched.phrase,undefined);
 assert.equal(unmatched.en,first.en);
});

test('due work is prioritized ahead of new drafts, scheduled and completed translations',()=>{
 const draft={...T.blank(first),zh:'中文',updated:10};
 const pending={...draft,stage:'recall'};
 const rows={a:{...draft,stage:'done',updated:50},b:{...pending,due:nextDay},c:draft,d:{...pending,due:today,updated:1}};
 assert.deepEqual(T.records(rows,today).map(([id])=>id),['d','c','b','a']);
 assert.deepEqual(T.totals(rows,today),{done:1,pending:1,due:1,scheduled:1});
 assert.deepEqual(T.totals(rows,nextDay),{done:1,pending:1,due:2,scheduled:0});
 assert.deepEqual(T.records(undefined,today),[]);
});

test('optional backup data rejects malformed stages, invalid dates and oversized drafts',()=>{
 const draft=T.blank(first);
 assert(T.valid(undefined));
 assert(T.valid({}));
 assert(T.valid(wrap(draft)));
 for(const bad of [{stage:'done'}, {zh:4}, {reference:1}, {stage:'wrong'}, {due:'2028-05-08'}, {en:'a'.repeat(1201)}]){
  assert(!T.valid(wrap({...draft,...bad})));
 }
 const data=wrap(draft);
 data[first.id].day='2026-02-29';
 assert(!T.valid(data));
 assert(!T.valid([]));
 assert(!T.valid({constructor:wrap(draft)[first.id]}));
});

test('60 short reading prompts retain the exact passage, a localized reference and a matching expression',()=>{
 const phrases=require('../data/back-translation-phrases.json');
 const short=T.createCatalog(library,phrases);
 assert.equal(phrases.length,60);
 assert.equal(short.curated.size,60);
 assert.equal(short.topics.size,10);
 const used=new Set(),years=new Set();
 for(const items of short.topics.values()){
  assert.equal(items.length,6);
  for(const item of items){
   assert(!used.has(item.en));
   used.add(item.en);
   years.add(item.year);
   const [,year,part,from,to]=item.id.split(':').map(Number);
   const row=Bank.parts(papers.papers.find(p=>p.year===year),year)[part];
   assert.equal(row.type,'reading');
   assert.equal(row.field,'body');
   assert.equal(item.en,row.text.slice(from,to).replace(/\s+/g,' '));
   assert.equal(short.resolve(item.id,item.term).en,item.en);
   assert(item.en.includes(item.phrase));
   assert.equal(T.cloze(item).target,item.phrase);
   assert.match(item.zh,/[\u3400-\u9fff]/);
   assert.match(item.guide,/[\u3400-\u9fff]/);
   const words=item.en.split(/\s+/).length;
   assert(words>=8&&words<=16);
   const r=T.advance(item,T.blank(item),'reference',today,nextDay);
   assert(T.valid({[item.id]:{...r,updated:1}},phrases));
  }
 }
 assert.equal(years.size,16);
});
