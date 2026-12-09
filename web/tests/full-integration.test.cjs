'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const C=require('../app/js/full-catalog.js'),M=require('../app/js/state-migration.js');
const root=path.resolve(__dirname,'../..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
function assets(){const ctx={window:{}};for(const f of ['vocabulary.js','exam1.js','abilities.js','exam-senses.js'])vm.runInNewContext(read('app/data/'+f),ctx);return ctx.window;}
const due='2026-12-10T00:00:00.000Z',lastReviewed='2026-11-29T00:00:00.000Z',record={due,lastReviewed,interval:950400000,reviews:4,lastRating:'good'};
const item={id:'same',word:'May',skill:'context',variants:[{prompt:'May',answer:'五月'}]};
test('actual bundled dictionary and exam rows are complete; preserve every entry and ranking',()=>{const w=assets();assert.equal(w.WORD_WORLD_META.sample,false);const original=[{word:'issue',meaning:'different gloss',example:'An issue.',exampleZh:'一个问题。'},{word:'test-supplement',meaning:'补充',priority:{rank:1},example:'A test.',exampleZh:'测试。'}];const result=C.integrate(w.WORD_WORLD_VOCAB,w.WORD_WORLD_EXAM1,original);assert.equal(result.exam.size,5530);assert.equal(result.words.length,5531);const base=new Map(w.WORD_WORLD_VOCAB.map(x=>[x.word,x]));for(const x of result.words.slice(0,5530)){const old=base.get(x.word);assert.equal(x.meaning,old.meaning);assert.deepEqual(x.priority,old.priority);assert.deepEqual(x.tags,old.tags);assert.ok(result.exam.has(x.word));}assert.equal(result.words.find(x=>x.word==='issue').example,'An issue.');assert.equal(result.words.at(-1).priority.rank,undefined);assert.throws(()=>C.integrate(w.WORD_WORLD_VOCAB.slice(0,-1),w.WORD_WORLD_EXAM1,[]));});
test('legacy migration retains case-sensitive IDs, due dates, original evidence and unchanged skill definitions only',()=>{const old={schema:3,progress:{may:record,May:record,march:record,March:record,internet:record},saved:{May:true,internet:true},known:{march:true,other:true},abilities:{same:{attempts:3,correct:2,lastCorrect:true,memory:record},changed:{attempts:1,lastCorrect:true,memory:record}},prefs:{goal:30,budgetMinutes:45},daily:{'2026-11-29':{new:3,reviews:4}},evidence:[{kind:'word',id:'internet',day:'2026-11-29',at:lastReviewed,result:'good'},{kind:'ability',id:'same',day:'2026-11-29',at:lastReviewed,skill:'context',correct:true,variant:0},{kind:'ability',id:'changed',day:'2026-11-29',at:lastReviewed,skill:'context',correct:true,variant:0}],football:{kit:'away',matches:[{day:'2026-11-29',newDone:['word:internet'],reviewTargets:['word:May'],reviewDone:['word:May']}]}};const words=['may','May','march','March','Internet','other'].map(word=>({word}));const result=M.legacy(old,words,[item,{...item,id:'changed',variants:[]}],[item,{...item,id:'changed'}]);assert.equal(Object.keys(result.progress).length,5);assert.equal(result.progress.Internet.due,due);assert.equal(result.progress.Internet.attempts,4);assert.deepEqual(result.savedWords,['May','Internet']);assert.equal(result.known.other,true);assert.equal(result.skills.same.due,due);assert.equal(result.skills.changed,undefined);assert.equal(result.legacyMigration.archivedSkills,1);assert.equal(result.goal,30);assert.equal(result.budget,45);assert.equal(result.football.matches[0].newDone[0],'word:Internet');assert.deepEqual(result.evidence.map(e=>e.id),['Internet','same']);const decoded=M.decode(M.encode(result,JSON.stringify(old)),words,[item],[item]);assert.deepEqual(decoded.legacy,old);assert.equal(decoded.state.progress.May.due,due);});
test('migration is idempotent and never overwrites existing current or legacy state',()=>{const old=JSON.stringify({schema:3,progress:{may:record},prefs:{goal:20}}),map=new Map([[M.LEGACY_KEY,old]]);const storage={getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v)};const words=[{word:'may'}];const a=M.load(storage,words,[],[]);assert.equal(a.source,'legacy');const current=map.get(M.KEY);assert.equal(map.get(M.LEGACY_KEY),old);assert.equal(M.load(storage,words,[],[]).source,'current');assert.equal(map.get(M.KEY),current);map.set(M.KEY,'malformed');assert.equal(M.load(storage,words,[],[]).source,'error');assert.equal(map.get(M.KEY),'malformed');});
test('fresh state and restored maps do not inherit vocabulary-like object keys',()=>{const state=M.current({...M.defaults(),progress:JSON.parse('{"constructor":{"due":"2026-12-10T00:00:00.000Z"}}')});assert.equal(Object.getPrototypeOf(state.progress),null);assert.equal(state.progress.constructor.due,due);assert.equal(state.progress.toString,undefined);assert.throws(()=>M.decode({schema:3,progress:{}},[],[],[]));});
test('backup import rejects an invalid word due date instead of discarding the record',()=>{
 for(const badDue of ['2026-13-10T00:00:00.000Z','2026-02-30T00:00:00.000Z']){
  const backup=M.encode({...M.defaults(),progress:{financial:{...record,due:badDue}}});
  assert.throws(()=>M.decode(backup,[{word:'financial'}],[],[]),/financial.*due/);
 }
});
test('backup import rejects a damaged recall model instead of resetting memory evidence',()=>{
 const recallModel={version:'fsrs-4.5-ww1',stability:'broken',difficulty:5,anchor:lastReviewed,delayedUpdates:12};
 const backup=M.encode({...M.defaults(),progress:{financial:{...record,recallModel}}});
 assert.throws(()=>M.decode(backup,[{word:'financial'}],[],[]),/financial.*recallModel/);
});
test('backup import rejects malformed saved words and daily records',()=>{
 for(const [change,field] of [[{savedWords:{}},'savedWords'],[{savedWords:['financial',null]},'savedWords'],
  [{evidence:'bad'},'evidence'],[{evidence:[{kind:'word',id:'financial',day:'2026-12-09',at:'bad',result:'good'}]},'evidence'],
  [{daily:{'2026-02-30':{new:1,reviews:1}}},'daily'],
  [{daily:{'2026-12-09T12:00:00Z':{new:1,reviews:1}}},'daily'],
  [{daily:{'2026-12-09':{new:0,reviews:0,newWords:['financial']}}},'newWords']]){
  assert.throws(()=>M.decode(M.encode({...M.defaults(),...change}),[],[],[]),new RegExp(field));
 }
 for(const field of ['saved','known']){
  assert.throws(()=>M.decode({schema:3,progress:{},prefs:{},[field]:[]},[],[],[]),new RegExp(field));
 }
 for(const field of ['evidence','timings']){
  assert.throws(()=>M.decode({schema:3,progress:{},prefs:{},[field]:'damaged'},[],[],[]),new RegExp(field));
 }
});
test('backup import writes the active state once and preserves both old archives on failure and success',()=>{
 const old={schema:3,progress:{},prefs:{goal:10}},incoming={schema:3,progress:{financial:record},prefs:{goal:20}};
 const before=JSON.stringify({...M.defaults(),progress:{other:record}}),oldRaw=JSON.stringify(old);
 const map=new Map([[M.KEY,before],[M.LEGACY_KEY,oldRaw]]);
 const result=M.decode(incoming,[{word:'financial'}],[],[]);
 const failed={getItem:k=>map.get(k),setItem:()=>{throw Error('storage full')}};
 assert.throws(()=>M.writeImport(failed,M.KEY,result),/storage full/);
 assert.equal(map.get(M.KEY),before);assert.equal(map.get(M.LEGACY_KEY),oldRaw);
 let writes=0;
 const storage={getItem:k=>map.get(k),setItem:(k,v)=>{writes++;map.set(k,v)}};
 M.writeImport(storage,M.KEY,result);
 assert.equal(writes,1);assert.equal(map.get(M.LEGACY_KEY),oldRaw);
 const restored=M.load(storage,[{word:'financial'}],[],[]).state;
 assert.equal(restored.progress.financial.due,due);
 assert.deepEqual(restored.importedLegacyArchives,[incoming]);
 assert.deepEqual(M.encode(restored,oldRaw).legacy,old);
 assert.deepEqual(M.encode(restored,null).legacy,incoming);
});
test('repeated imports retain earlier legacy archives even when the next backup has none',()=>{
 const first={schema:3,progress:{financial:record},prefs:{goal:20}};
 const second={schema:3,progress:{other:record},prefs:{goal:20}};
 const map=new Map(),storage={getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v)};
 M.writeImport(storage,M.KEY,M.decode(first,[{word:'financial'}],[],[]));
 M.writeImport(storage,M.KEY,M.decode(second,[{word:'other'}],[],[]));
 M.writeImport(storage,M.KEY,M.decode(M.encode(M.defaults()),[],[],[]));
 const restored=M.load(storage,[],[],[]).state;
 assert.deepEqual(restored.importedLegacyArchives,[first,second]);
 assert.deepEqual(M.decode(M.encode(restored),[],[],[]).state.importedLegacyArchives,[first,second]);
});
test('successful recovery retains unreadable original state bytes in subsequent backups',()=>{
 for(const raw of ['{broken-json',JSON.stringify({schema:1,progress:{financial:record}}),JSON.stringify({...M.defaults(),importedLegacyArchives:[null]})]){
  const map=new Map([[M.KEY,raw]]),storage={getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v)};
  M.writeImport(storage,M.KEY,M.decode(M.encode(M.defaults()),[],[],[]));
  M.writeImport(storage,M.KEY,M.decode(M.encode(M.defaults()),[],[],[]));
  const restored=M.load(storage,[],[],[]).state;
  assert.deepEqual(M.encode(restored).state.importedRawArchives,[raw]);
  assert.doesNotThrow(()=>M.decode(M.encode(restored),[],[],[]));
 }
});
test('today’s recap keeps first-learned words separate from regular reviews across restoration',()=>{
 const when='2026-12-07';
 const state=M.current({...M.defaults(),progress:{older:record,earlier:record,latest:record},daily:{
  [when]:{new:2,reviews:4,newWords:['latest','latest']}
 },evidence:[
  {kind:'word',id:'older',day:'2026-12-06'},
  {kind:'word',id:'older',day:when},
  {kind:'word',id:'earlier',day:when},
  {kind:'word',id:'latest',day:when},
 ]});
 assert.deepEqual(state.daily[when].newWords,['latest']);
 assert.deepEqual(M.newWordsOn(state,when),['earlier','latest']);
 assert.deepEqual(M.newWordsOn(state,'2026-12-08'),[]);
});
