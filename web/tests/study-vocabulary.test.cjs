'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const Study = require('../app/js/study-vocabulary.js');

test('a reverse cue follows the exact phrase and hides the phrase rather than only its headword',()=>{
  const word={word:'benefit',meaning:'利益'};
  const cue={before:'Workers ',target:'benefit',after:' from education.'};
  const entry={chunk:'benefit from',meaning:'从……中获益',sense:'获益'};
  assert.deepEqual(Study.reverseCue?.(word,cue,entry),{
    gloss:'从……中获益',phrase:true,context:{before:'Workers ',after:' education.'}
  });
  assert.deepEqual(Study.reverseCue(word,cue,{chunk:'wrong phrase',meaning:'无效'}),{
    gloss:'利益',phrase:false,context:{before:'Workers ',after:' from education.'}
  });
  assert.deepEqual(Study.reverseCue(word,null,null),{gloss:'利益',phrase:false,context:null});
});

test('a repeated answer, an alternate form, or an English gloss cannot give the reverse cue away',()=>{
  const word={word:'hold',meaning:'握住'};
  const cue={before:'They ',target:'held',after:' what they could hold.'};
  assert.equal(Study.reverseCue?.(word,cue)?.context,null);
  assert.equal(Study.reverseCue(word,{...cue,after:' what they HELD.'}).context,null);
  assert.equal(Study.reverseCue(word,{...cue,after:' another one.'},null,['another']).context,null);
  assert.equal(Study.reverseCue({...word,meaning:'握住 hold'},null),null);
  assert.equal(Study.reverseCue({word:'it',meaning:'它'}, {before:'They do ',target:'it',after:' willingly.'}).context.after,' willingly.');
});

const catalog = [{word:'easy'}, {word:'next'}, {word:'advanced'}, {word:'unmapped'}];
const bands = { easy:1, next:4, advanced:14 };
const report = { estimate:3900, range:[3100,4800], bandMastery:[.98,.95,.85,.54,.36,.15,.1,.08,.06,.05,.04,.03,.02,.01,.01,.01,.01,.01,.01,.01] };
const ordered = (...args) => Study.order(catalog, bands, ...args).map(row => row.word);

test('new vocabulary favors exam-ranked words near the measured learning level', () => {
  assert.deepEqual(ordered(null), catalog.map(row => row.word));
  assert.equal(ordered(Study.profile(report))[0], 'next');
  assert.equal(ordered(Study.profile(report)).length, catalog.length);
});

test('older measurements still guide ordering and explicit uncertainty remains useful', () => {
  const old = {estimate:3900, range:[3100,4800]};
  assert.equal(ordered(Study.profile(old))[0], 'next');
  const evidence = [{word:'easy', answer:'不确定', correct:false}, {word:'next', answer:'定义', correct:true}];
  assert.equal(ordered(Study.profile(report,evidence))[0], 'easy');
  assert.equal(Study.profile({estimate:3900,range:[4800,3100]}), null);
});

test('short groups balance entry difficulty inside a bounded exam-ranked block',()=>{
 const rows=Array.from({length:36},(_,i)=>({word:'w'+i,priority:{cefr:i%16<6?'A2':'B2'}}));
 const easy=group=>group.slice(0,4).filter(w=>w.priority.cefr==='A2').length;
 const cold=Study.balance(rows,null);
 assert.equal(easy(cold),1);
 assert.equal(easy(Study.balance(rows,Study.profile({estimate:900,range:[500,1500]}))),2);
 assert.equal(easy(Study.balance(rows,Study.profile({estimate:7200,range:[6600,7800]}))),0);
 assert.equal(Study.balance(rows,Study.profile({estimate:7200,range:[6600,7800]},[{word:'w0',correct:false}]))[0],rows[0]);
 assert.deepEqual(new Set(cold),new Set(rows));
 assert.equal(cold.length,rows.length);
 assert.deepEqual(new Set(cold.slice(0,16)),new Set(rows.slice(0,16)));
 assert.equal(rows[0].word,'w0');
});

test('a context is selected for reading burden and source variety without losing alternatives',()=>{
 const options=[
  {text:'The service grew steadily and more customers were satisfied with the experience.',document:'a',around:true},
  {text:'A service with unprecedented technical complexity requires exceptional strategic coordination.',document:'b',around:true},
  {text:'More people could now use the service in their own home.',document:'c',around:true}
 ];
 const common=Object.fromEntries((options[0].text+' '+options[2].text).toLowerCase().match(/[a-z]+/g).map(s=>[s,1]));
 const profile=Study.profile({estimate:1300,range:[800,1700]});
 const ranked=Study.contextOrder(options,common,profile,new Set(['c']));
 assert.equal(ranked[0],0);
 assert.deepEqual(ranked.slice().sort(),[0,1,2]);
 assert.deepEqual(Study.contextOrder([],{},null),[]);
 assert.deepEqual(Study.contextOrder([options[0]],{},null),[0]);
});

test('an explanation is anchored to the highlighted occurrence, including inflections',()=>{
 const guide=Study.phraseGuide([{word:'benefit from',meaning:'从……获益'}],{'a lasting impact':'持久的影响'});
 assert.deepEqual(guide('benefit',{before:'They ',target:'benefited',after:' from the policy.'}),{text:'benefited from',phrase:'benefit from',meaning:'从……获益'});
 assert.equal(guide('benefit',{before:'We benefit from a ',target:'benefit',after:' plan.'}),null);
 assert.equal(guide('benefit',{before:'They ',target:'benefit',after:', from time to time.'}),null);
 assert.equal(guide('benefit',{before:'They ',target:'benefit',after:' fromage producers.'}),null);
 assert.equal(guide('impact',{before:'A lasting ',target:'impact',after:' remains.'}).text,'A lasting impact');
 assert.equal(guide('impact',{before:'a partial lasting ',target:'impact',after:' remains.'}),null);
});
