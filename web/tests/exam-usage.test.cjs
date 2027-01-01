'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const V=require('../app/js/study-vocabulary.js');
const Bank=require('../app/js/exam-word-sources.js');
const papers=require('../data/exam-papers.json');
const index=require('../data/exam-word-sources.json');
const library=Bank.createLibrary(papers,index);

test('a sense belongs to its precise occurrence and never follows the headword across examples',()=>{
 const [a,b]=library.references('benefit');
 const source=library.context('benefit',0);
 const rows=[{word:'benefit',key:V.cueKey(a),chunk:'benefit from',meaning:'从……中获益',pos:'v.'}];
 const guide=V.usageGuide(rows);
 assert.equal(guide('benefit',a,source),rows[0]);
 assert.equal(guide('benefit',b,source),null);
 assert.equal(guide('benefit',a,{before:'benefit from, ',target:'benefit',after:' children'}),null);
 assert.equal(guide('benefit',a,{...source,after:' fromage and milk'}),null);
 assert.equal(guide('other',a,source),null);
});

test('a difficult example comes back first, a recalled word rotates, and all examples stay accessible',()=>{
 const refs=library.references('benefit');
 const lastCue=V.cueKey(refs[2]);
 const input=[1,2,4,5,0,3];
 const missed=V.nextExamples(input,refs,{attempts:3,lastCue,lastRating:'again'});
 assert.equal(missed[0],2);
 assert.equal(V.nextExamples(input,refs,{attempts:3,lastCue,lastRating:'hard'})[0],2);
 assert.equal(V.nextExamples(input,refs,{attempts:3,lastCue,lastRating:'good'})[0],4);
 assert.equal(V.nextExamples(input,refs,{attempts:3,lastCue:'missing'})[0],5);
 assert.deepEqual(V.nextExamples(input,refs),input);
 assert.deepEqual(input,[1,2,4,5,0,3]);
 assert.deepEqual(missed.slice().sort(),[0,1,2,3,4,5]);
 assert.deepEqual(V.nextExamples([],[],{}),[]);
});

test('pronounced and written forms keep their contextual senses and collocations apart',()=>{
 const guide=V.usageGuide(require('../data/exam-usage.json'));
 const notes=word=>library.references(word).map((ref,i)=>guide(word,ref,library.context(word,i)));
 assert.deepEqual(notes('apply').slice(0,4).map(r=>r?.sense),['施加','申请','适用','运用']);
 assert.deepEqual(notes('stress').slice(0,2).map(r=>r?.pos),['n.','v.']);
 assert.equal(notes('grant')[3]?.meaning,'被视为理所当然');
 assert.equal(notes('grant')[5]?.meaning,'被视为理所当然');
 assert(!library.references('grant').some((_,i)=>library.context('grant',i).target==='Grant'));
 assert(!papers.vocabulary['2023:6'].grant); // The president's surname.
 const cue=library.context('apply',3);
 const reverse=V.reverseCue({word:'apply'},cue,notes('apply')[3]);
 assert.equal(reverse.phrase,true);
 assert(!/apply|these skills/.test(reverse.context.before+reverse.context.after));
});

test('each published usage note matches the highlighted word and its original exam excerpt',()=>{
 const rows=require('../data/exam-usage.json');
 const guide=V.usageGuide(rows);
 const seen=new Set();
 for(const row of rows){
  const {word,key,chunk,meaning,pos}=row;
  const refs=library.references(word);
  const i=refs.findIndex(ref=>V.cueKey(ref)===key);
  assert(i>=0,word+' missing '+key);
  const cue=library.context(word,i);
  assert.equal(guide(word,refs[i],cue),row,word+' '+chunk);
  assert(!seen.has(word+' '+key));
  seen.add(word+' '+key);
  assert.match(row.sense,/[\u3400-\u9fff]/);
  assert.match(meaning,/[\u3400-\u9fff]/);
  assert.match(pos,/^(?:n|v|adj|adv|prep|conj|phr|det)\.$/);
  assert(!row.tip||row.tip.length<=65);
 }
 assert(rows.length>=574);
});

test('the same phrase can take a proportion or explain a cause, and the gloss follows that exact sentence',()=>{
 const find=V.usageGuide(require('../data/exam-usage.json'));
 const note=(id,i)=>find(id,library.references(id)[i],library.context(id,i));
 assert.equal(note('financial',1).sense,'财务的');
 assert.equal(note('financial',1).meaning,'财务记录');
 assert.match(note('account for',1).meaning,/百分之八十/);
 assert.match(note('account for',3).meaning,/为何/);
 assert.match(note('turn out',1).meaning,/培养/);
 assert.match(note('turn out',2).meaning,/发现/);
 assert.match(note('result in',4).meaning,/促成/);
 assert.match(note('result from',4).meaning,/引起/);
});
