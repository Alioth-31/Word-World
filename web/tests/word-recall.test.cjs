'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const R=require('../app/js/word-recall.js');
const V=require('../app/js/study-vocabulary.js');
const B=require('../app/js/exam-word-sources.js');
const bank=B.createLibrary(require('../data/exam-papers.json'),require('../data/exam-word-sources.json'));
const usage=V.usageGuide(require('../data/exam-usage.json'));
const catalog=R.catalog(bank,usage);
const start=Date.UTC(2026,11,27,9),day=86400000;
const progress={};
for(const id of ['benefit','concern','company','policy','account for']){
 progress[id]={lastReviewed:new Date(start).toISOString(),lastRating:id==='benefit'?'again':id==='concern'?'hard':'good',
  lastCue:V.cueKey(bank.references(id)[0])};
}
function fixture(ids=['benefit','concern','company','policy']){
 const p=Object.fromEntries(ids.map(id=>[id,progress[id]]));
 return R.begin(null,R.plan(catalog,p,null,start),start);
}
const task=(s)=>catalog.get(s.round.items[s.round.index]);
const answer=(s,word,now=start)=>R.answer(s,task(s),word,progress,now);
test('a letter comparison shows a single local edit, never a supposed synonym or a fragment of markup',()=>{
 assert.deepEqual(R.spellingChange?.('polciy','Policy'),{left:'pol',typed:'ci',target:'ic',right:'y'});
 assert.deepEqual(R.spellingChange('Occurence.','occurrence'),{left:'occur',typed:'',target:'r',right:'ence'});
 assert.deepEqual(R.spellingChange('benefitt','benefit'),{left:'benefit',typed:'t',target:'',right:''});
 assert.deepEqual(R.spellingChange('hold','held'),{left:'h',typed:'o',target:'e',right:'ld'});
 for(const text of ['<b>','profit','benoobt',' benefit! ','','ben efit','benxyt']){
  assert.equal(R.spellingChange(text,'benefit'),null);
 }
});
test('an assisted answer, a different form or a pass keeps its sentence until an independent answer',()=>{
 for(const text of ['benefit','benefits','profit',null]){
  let s=fixture(['benefit']);
  if(text==='benefit')s=R.hint(s,'');
  const original=task(s).key;
  s=R.finish(R.advance(answer(s,text)));
  const next=R.plan(catalog,{benefit:progress.benefit},s,start+day);
  assert.equal(next.items[0].key,original);
  s=R.begin(s,next,start+day);
  s=R.finish(R.advance(answer(s,'benefit',start+day)));
  assert.equal(s.records.benefit.switched,false);
  assert.notEqual(R.plan(catalog,{benefit:progress.benefit},s,start+4*day).items[0].key,original);
 }
});
test('a different sentence with the same annotated meaning is the first transfer step',()=>{
 const options=catalog.list('concern');
 const original=options.find(row=>row.entry?.sense==='担忧');
 const prev={records:{concern:{at:start,outcome:'exact',step:0,key:original.key}}};
 const ordered=[original,options.find(r=>r.entry?.sense==='令人担忧的事'),
  options.find(r=>r!==original&&r.entry?.sense==='担忧')];
 const memory={...progress.concern,lastCue:ordered[2].key};
 const pool=ordered.map(row=>({...row,cue:{before:'',target:row.cue.target,after:'.'}}));
 const p=R.plan({list:()=>pool},{concern:memory},prev,start+day);
 const next=catalog.get(p.items[0]);
 assert.notEqual(next.key,original.key);
 assert.equal(next.entry?.sense,original.entry.sense);
 assert.equal(next.entry?.pos,original.entry.pos);
 const only=R.plan({list:()=>[original]},{concern:progress.concern},prev,start+day);
 assert.equal(only.items[0].key,original.key);
});
test('only the latest independent spaced self-rating can suggest trying a known meaning in writing',()=>{
 const event={id:'company',kind:'word',result:'good',at:new Date(start).toISOString(),
  gapMs:day,first:false,delayed:true,assisted:false};
 const run=ev=>R.plan(catalog,progress,null,start+day,ev);
 assert.equal(run([event]).items[0].word,'company');
 assert.equal(run([event]).focus,'meaning');
 for(const patch of [{kind:'ability'},{gapMs:day-1},{first:true},{result:'again'},{assisted:true},
  {at:new Date(start+2*day).toISOString()},{at:new Date(start-10).toISOString()},{delayed:false}]){
  assert.equal(run([{...event,...patch}]).items[0].word,'benefit');
 }
 const recent={...event,at:new Date(start+1000).toISOString(),result:'again'};
 assert.equal(run([recent,event]).items[0].word,'benefit');
 assert.equal(R.plan(catalog,progress,null,start+91*day,[event]).focus,'weak');
 const old=R.finish(R.advance(answer(fixture(['concern']),null)));
 const due=R.plan(catalog,progress,old,start+day,[event]);
 assert.equal(due.items[0].word,'concern');
 assert.equal(due.focus,'pass');
});
test('seeing the answer in the other writing activity resets the spaced check only for that word',()=>{
 const s=R.finish(R.advance(answer(fixture(['benefit']),'benefit')));
 const p=R.plan(catalog,{benefit:progress.benefit},s,start+day);
 const r=R.begin(s,p,start+day),copy=JSON.stringify(r);
 const submit=records=>R.answer(r,task(r),task(r).cue.target,progress,start+day,{records}).records.benefit;
 assert.equal(submit({benefit:{at:start+5}}).delayed,false);
 assert.equal(submit({benefit:{at:start+5}}).step,0);
 assert.equal(submit({benefit:{at:start}}).delayed,true);
 assert.equal(submit({concern:{at:start+5}}).delayed,true);
 assert.equal(JSON.stringify(r),copy);
});
test('a dictation sentence counts as support even after closing it or restarting, and only on that prompt',()=>{
 const s=fixture();
 const opened=R.contextHint?.(s,'be');
 assert.equal(opened?.round.context,true);
 assert.equal(opened.round.hint,false);
 assert.equal(opened.round.draft,'be');
 assert.deepEqual(s.records,{});
 assert.equal(R.contextHint(opened,''),null);
 const restored=JSON.parse(JSON.stringify(opened));
 assert(R.valid(restored));
 const done=answer(restored,'benefit');
 assert.equal(done.records.benefit.assisted,true);
 assert.equal(done.records.benefit.outcome,'hint');
 assert.equal(R.stats(done.round).exact,0);
 assert.equal(R.contextHint(done,''),null);
 const second=R.advance(done);
 assert(!second.round.context);
 assert.equal(answer(second,task(second).cue.target).round.answers[1].outcome,'exact');
 assert(!R.valid({...s,round:{...s.round,context:'yes'}}));
 const first=R.finish(R.advance(answer(fixture(['benefit']),'benefit')));
 const spaced=R.begin(first,R.plan(catalog,{benefit:progress.benefit},first,start+day),start+day);
 const helped=answer(R.contextHint(spaced,''),task(spaced).cue.target,start+day);
 assert.equal(helped.records.benefit.step,0);
 assert.equal(R.summary(helped).exact,0);
 assert(R.valid(helped));
});
test('practice selects only studied words, gives weak words priority, and locks the source',()=>{
 assert.deepEqual(R.plan(catalog,{},null,start).items,[]);
 const s=fixture();
 assert.equal(s.round.items.length,4);
 assert.equal(task(s).word,'benefit');
 assert.equal(task(s).key,progress.benefit.lastCue);
 assert.equal(task(s).entry.meaning,'从……中获益');
 assert.equal(task(s).cue.target,'benefit');
 assert(R.valid(s));
 assert.equal(R.begin(s,R.plan(catalog,progress,s,start),start),null);
});
test('no source with a second visible occurrence of the target is eligible',()=>{
 const refs=[[2020,1,0,20,0,4],[2020,2,0,40,0,4],[2020,3,0,32,0,4]];
 const l={references:()=>refs,context:(_,i)=>[
  {before:'',target:'Hold',after:' on and HOLD that thought.'},
  {before:'',target:'held',after:' the line while others hold their breath.'},
  {before:'',target:'hold',after:' the line and wait for us.'}
 ][i]};
 const c=R.catalog(l,()=>null);
 assert.deepEqual(c.list('hold').map(row=>row.key),[V.cueKey(refs[2])]);
});

test('possessives and compounds do not disclose the spelling in a clue',()=>{
 const refs=[[2020,1,0,20,0,4],[2020,2,0,40,0,4]];
 const c=R.catalog({references:()=>refs,context:(_,i)=>({
  before:i?'policy-making and ':'the policy’s cost affects ',target:'policy',after:'.'
 })},()=>null);
 assert.deepEqual(c.list('policy'),[]);
 const cue={before:'the policy’s cost affects ',target:'policy',after:'.'};
 assert.equal(V.reverseCue({word:'policy',meaning:'政策'},cue).context,null);
});
test('exact form, inflection, alternate answer, clue and reveal are distinct',()=>{
 const item=catalog.list('hold').find(x=>x.cue.target==='held');
 assert.equal(R.check(item,' HELD. ',false),'exact');
 assert.equal(R.check(item,'hold',false),'form');
 assert.equal(R.check(item,'kept',false),'different');
 assert.equal(R.check(item,'held',true),'hint');
 assert.equal(R.check(item,null,false),'pass');
 assert.equal(R.check(item,'   ',false),null);
 assert.equal(R.check(catalog.list('account for').find(x=>x.cue.target==='account for'),'ACCOUNT    FOR',false),'exact');
});
test('one response per stage, grading and retries cannot overwrite the first result',()=>{
 const s=fixture(),before=JSON.stringify(s);
 const bad=answer(s,'help');
 assert.equal(JSON.stringify(s),before);
 assert.equal(bad.records.benefit.outcome,'different');
 assert.equal(answer(bad,'benefit'),null);
 assert.equal(R.answer(s,catalog.list('policy')[0],'policy',progress,start),null);
 let r=R.advance(bad);
 while(r.round.index<r.round.items.length)r=R.advance(answer(r,task(r).cue.target));
 assert.equal(R.stats(r.round).exact,3);
 const retry=R.repair(r);
 assert.equal(retry.round.index,4);
 assert.equal(retry.round.items[4].word,'benefit');
 const done=R.advance(answer(retry,'benefit'));
 assert.equal(done.records.benefit.outcome,'different');
 assert.equal(R.stats(done.round).corrected,1);
 assert.equal(R.stats(done.round).exact,3);
 assert.equal(R.repair(done),null);
 assert(R.valid(done));
});
test('only an unassisted spaced success advances the writing interval',()=>{
 let s=R.finish(R.advance(answer(fixture(['benefit']),'benefit')));
 assert.equal(s.records.benefit.step,0);
 assert.equal(R.due(s.records.benefit),start+day);
 assert.equal(R.plan(catalog,{benefit:progress.benefit},s,start+day-1).items.length,0);
 const p=R.plan(catalog,{benefit:progress.benefit},s,start+day);
 assert.equal(p.items.length,1);
 assert.notEqual(p.items[0].key,s.records.benefit.key);
 s=R.begin(s,p,start+day);
 const ok=answer(s,task(s).cue.target,start+day);
 assert.equal(ok.records.benefit.step,1);
 assert.equal(R.due(ok.records.benefit),start+4*day);
 assert.equal(ok.records.benefit.delayed,true);
 assert.equal(ok.records.benefit.switched,true);
 const aided=answer(R.hint(s,''),task(s).cue.target,start+day);
 assert.equal(aided.records.benefit.step,0);
 assert.equal(aided.records.benefit.outcome,'hint');
 const recent={benefit:{...progress.benefit,lastReviewed:new Date(start+1000).toISOString()}};
 const warm=R.answer(s,task(s),task(s).cue.target,recent,start+day);
 assert.equal(warm.records.benefit.delayed,false);
 assert.equal(warm.records.benefit.step,0);
});
test('an unfinished draft and a hint remain recoverable without counting an answer',()=>{
 const s=fixture();
 const started=R.hint(s,'bene');
 const copy=JSON.parse(JSON.stringify(started));
 assert(R.valid(undefined)&&R.valid(copy));
 assert.deepEqual(copy.records,{});
 assert.equal(copy.round.draft,'bene');
 assert.equal(copy.round.hint,true);
 assert.equal(R.advance(copy),null);
 assert.equal(R.hint(copy,'b'),null);
 assert.equal(R.finish(copy),null);
 assert.equal(R.valid({...copy,round:{...copy.round,index:3}}),false);
 assert.equal(R.valid({...copy,round:{...copy.round,draft:'a'.repeat(120)}}),false);
 assert.equal(R.valid({...copy,records:{benefit:{step:20}}}),false);
 assert.equal(R.valid({...copy,round:{...copy.round,items:[...copy.round.items,copy.round.items[0]]}}),false);
});

test('ordinary usage outranks an organization name, except when recovering a missed example',()=>{
 const refs=bank.references('policy');
 const candidates=catalog.list('policy');
 const title=candidates.find(row=>row.cue.target==='Policy');
 const first=V.cueKey(refs[0]);
 const newItem=memory=>catalog.get(R.plan(catalog,{policy:memory},null,start).items[0]);
 const ordinary=newItem({...progress.policy,lastCue:first});
 assert.equal(ordinary.cue.target,'policy');
 assert.notEqual(ordinary.key,first);
 assert.equal(newItem({...progress.policy,lastCue:title.key,lastRating:'again'}).key,title.key);
});

test('a late submission cannot turn a prompt seen before the interval into a delayed success',()=>{
 const first=R.finish(R.advance(answer(fixture(['benefit']),'benefit')));
 const plan=R.plan(catalog,{benefit:progress.benefit},first,start+day);
 const open=R.begin(first,plan,start+day);
 const recent={benefit:{...progress.benefit,lastReviewed:new Date(start+day-1).toISOString()}};
 const result=R.answer(open,task(open),task(open).cue.target,recent,start+day*3);
 assert.equal(result.records.benefit.delayed,false);
 assert.equal(result.records.benefit.step,0);
});

test('an imported answer must agree with its stored evidence and include the submitted words',()=>{
 const s=answer(R.hint(fixture(),'ben'),'benefit');
 assert(R.valid(s));
 for(const patch of [{typed:''},{outcome:'exact',assisted:false},{delayed:true},{switched:true}]){
  const copy=structuredClone(s);
  Object.assign(copy.round.answers[0],patch);
  assert(!R.valid(copy));
 }
});
