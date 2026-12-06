const test=require('node:test'),assert=require('node:assert/strict'),M=require('../app/js/passage-groups.js');
test('original built-in passages preserve all target forms and valid questions',()=>{for(const g of M.groups){assert.ok(g.label.startsWith('原创训练'));assert.equal(g.source,undefined);assert.ok(g.cards.every(c=>M.occurs(g.text,c.term)));assert.ok(g.options[g.correct]);}});
test('each 2024–2026 English I reading passage has a linked original study group',()=>{
 const D=require('../app/js/exam-difficulty.js');
 const groups=M.groups.filter(g=>g.examReference);
 assert.deepEqual(groups.slice(0,3).map(g=>g.id),['2025-t1-s2','2024-t2-s6','2025-t3-end']);
 assert.equal(new Set(groups.map(g=>g.id)).size,12);
 for(const year of [2024,2025,2026]){
  const source=M.paperSources[year],yearGroups=D.select(groups,{},String(year));
  assert.match(source.url,/^https:\/\/(?:kaoyan\.eol\.cn|static\.kaoyan\.cn)\//);
  assert.ok(source.publisher);
  assert.deepEqual(yearGroups.map(g=>g.examReference.textNumber),[1,2,3,4]);
  for(const g of yearGroups){
   assert.ok(g.translation&&g.explanation);
   assert.equal(new Set(g.options).size,g.options.length);
   assert.equal(new Set(g.cards.map(c=>M.norm(c.term))).size,g.cards.length);
  }
 }
 const id=groups.at(-1).id;
 assert.equal(M.normalize({records:{[id]:{...M.fresh(),drafts:{translation:'草稿'}}}}).records[id].drafts.translation,'草稿');
});
test('recall checks exact surface forms, case and punctuation',()=>{const c=M.groups[0].cards[2];assert.equal(M.check(c,'Broadened.'),true);assert.equal(M.check(c,'broaden'),false);assert.equal(M.check(c,''),false);});
test('import preserves user text and rejects absent terms and duplicates',()=>{const v={title:'Local',text:'This evidence is important for research.',terms:'evidence | 证据'};assert.equal(M.importGroup(v).cards[0].term,'evidence');assert.throws(()=>M.importGroup({...v,terms:'claim | 主张'}));assert.throws(()=>M.importGroup({...v,terms:'evidence | 证据\nEvidence | 证据'}));});
test('resume before new groups; due reviews before new groups',()=>{let s=M.normalize(null);assert.equal(M.choose(s).id,M.groups[0].id);s.records[M.groups[1].id]=M.fresh();assert.equal(M.choose(s).id,M.groups[1].id);s.records[M.groups[1].id].complete=true;s.records[M.groups[1].id].due=new Date(0).toISOString();assert.equal(M.choose(s).id,M.groups[1].id);});
test('review intervals expand only on success',()=>{assert.equal(Date.parse(M.nextDue(2,true,0)),7*86400000);assert.equal(Date.parse(M.nextDue(2,false,0)),86400000);});
test('context cue masks each exact target without touching longer words or regex syntax',()=>{assert.equal(M.cloze('Claim and claims; claim.','claim'),'____ and claims; ____.');assert.equal(M.cloze('A (test) is a test.','(test)'),'A ____ is a test.');assert.equal(M.cloze('Use AS WELL AS a phrase.','as well as'),'Use ____ a phrase.');});
test('resume keeps answer evidence and draft separate from correction',()=>{const g=M.groups[0],r=M.fresh();r.answers=[false,true];r.responses=['wrong',g.cards[1].term];r.repairs=[true,false];r.drafts={'recall:2':'partial',translation:'草稿',invalid:'x'};const clean=M.normalize({records:{[g.id]:r}}).records[g.id];assert.deepEqual(clean.answers,[false,true]);assert.deepEqual(clean.responses,r.responses);assert.deepEqual(clean.repairs,r.repairs);assert.deepEqual(clean.drafts,{'recall:2':'partial',translation:'草稿'});});
