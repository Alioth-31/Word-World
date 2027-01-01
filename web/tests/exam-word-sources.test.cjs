'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../app/js/exam-word-sources.js');
const {buildIndex} = require('../../scripts/build-exam-word-sources.cjs');

const paper=(year=2025,text='The data surprised the panel. They addressed the underlying problem using new evidence.')=>({
 year, exam:year<2010?'英语':'英语一', sections:[
  {groups:[{type:'reading',passage:[text],questions:[
   {number:21,stem:'Which response best describes the reported outcome?',explanation:'This invented explanation includes orchard.'}
  ]}]},
  {groups:[{type:'cloze',passage:'The team {{ 11 }} the figures before producing the final report.',questions:[
   {number:11,options:{A:'compare',B:'dispatch'},answer:'A',explanation:'An invented explanation about velocity.'}
  ]}]}
 ]
});

test('the index captures an actual inflection and gives the exact containing sentence', () => {
 const p=paper();
 const index=buildIndex([p],['address','evidence','orchard','velocity','dispatch','outcome','underlying problem']);
 assert.equal(index.stats.words,7);
 assert.equal(index.stats.contexts,3);
 assert.deepEqual(index.entries.outcome[1],[]);
 assert.equal(index.stats.inflectedOnly,1);
 assert.equal(index.stats.matched,5);
 assert.ok(index.entries.dispatch[0]);
 assert.equal(index.entries.dispatch[1].length,0);
 assert.equal(index.entries.orchard,undefined);
 assert.equal(index.entries.velocity,undefined);
 const [reference]=index.entries.address[1];
 const cue=C.excerpt(C.parts(p,2025),reference);
 assert.deepEqual(cue,{before:'They ',target:'addressed',after:' the underlying problem using new evidence.'});
 assert.equal(C.excerpt(C.parts(p,2025),index.entries['underlying problem'][1][0]).target,'underlying problem');
});

test('chooses modern body contexts before historical ones and keeps distinct alternatives', () => {
 const a=paper(2008,'Collecting evidence took longer because the researchers had to interview the original participants.');
 const b=paper(2025,'The team published its evidence after independent researchers had checked the results.');
 const index=buildIndex([a,b],['evidence']);
 assert.deepEqual(index.entries.evidence[1].map(ref=>ref[0]),[2025,2008]);
});

test('the offline library resolves words against the same local paper used for exercises', () => {
 const p=paper(), index=buildIndex([p],['address','evidence','underlying problem']);
 const bank=C.createLibrary({papers:[p],vocabulary:index.vocabulary},index);
 assert.equal(bank.context('address').target,'addressed');
 assert.equal(bank.context('evidence').target,'evidence');
 assert.equal(bank.context('unknown'),null);
 assert.equal(bank.context('address',1),null);
 assert.deepEqual(bank.groups(2025)[0].words.sort(),['address','evidence','underlying problem']);
 assert.equal(bank.groups(2025)[0].title,'阅读 A · Text 1');
 assert.equal(bank.context('address',0,bank.groups(2025)[0].key).target,'addressed');
});

test('each passage retains all matched vocabulary, including short content words and short contexts', () => {
 const words='tax aid law benefit investor economy evidence reform challenge support policy trade welfare community approach impose'.split(' ');
 const index=buildIndex([paper(2025,words.slice(0,12).join(' ')+'. '+words.slice(12).join(' ')+'.')],words);
 const library=C.createLibrary({papers:[paper(2025,words.slice(0,12).join(' ')+'. '+words.slice(12).join(' ')+'.')],vocabulary:index.vocabulary},index);
 const group=library.groups(2025)[0];
 assert.deepEqual(new Set(group.words),new Set(words));
 assert.equal(library.context('tax',0,group.key).target,'tax');
 assert.equal(library.context('community',0,group.key).target,'community');
});

test('recommendations use corpus evidence and passage relevance instead of length or first appearance', () => {
 const vocabulary={
  grammar:{body:1,stem:0,option:0,direct:1},
  benefit:{body:2,stem:1,option:0,direct:3},
  law:{body:1,stem:1,option:0,direct:2},
  their:{body:4,stem:2,option:1,direct:7},
  issue:{body:0,stem:0,option:3,direct:3}
 };
 const evidence={
  grammar:{importance:3987,exam:{rank:790,years:3}},
  benefit:{importance:15,exam:{rank:204,years:10}},
  law:{importance:107,exam:{rank:220,years:11}},
  their:{importance:3197,exam:{rank:16,years:16}},
  issue:{importance:1,exam:{rank:53,years:16}}
 };
 const ranked=C.rankVocabulary(vocabulary,id=>evidence[id]);
 assert.deepEqual(ranked.map(item=>item.id),['benefit','law']);
});

test('selects a short, passage-specific list and excludes ordinary high-frequency words', () => {
 const main={body:5,stem:2,answer:0,option:0,direct:7};
 const pool={the:main,study:main,group:main,literacy:main};
 const data={
  the:{cefr:'B2',importance:1,exam:{rank:1,years:16}},
  study:{cefr:'A2',importance:1,exam:{rank:2,years:16}},
  group:{cefr:'B1',importance:2,exam:{rank:3,years:16}},
  literacy:{importance:648,exam:{rank:897,years:3}}
 };
 for(const id of ['allocate','benefit','challenge','coherent','constraint','contribute','decline','dispute',
  'ensure','evaluate','implication','incentive','interpret','reform','significant']){
  pool[id]={body:2,stem:0,answer:0,option:0,direct:2};
  data[id]={cefr:'B2',importance:220,exam:{rank:390,years:8}};
 }
 const result=C.rankVocabulary(pool,id=>data[id],180);
 assert.equal(result.length,11);
 assert.equal(result[0].id,'literacy');
 assert.equal(result.some(item=>['the','study','group'].includes(item.id)),false);
});

test('longer passages can show more priority vocabulary and keep useful phrases visible', () => {
 const counts={body:2,stem:1,answer:0,option:0,direct:3};
 const entries=Object.fromEntries(Array.from({length:27},(_,i)=>['candidate'+i,counts]));
 entries['result in']=counts;
 entries['according to']=counts;
 const evidence=id=>({cefr:'B2',importance:150,exam:{rank:210,years:9}});
 const short=C.rankVocabulary(entries,evidence,160),long=C.rankVocabulary(entries,evidence,440);
 assert.equal(short.length,10);
 assert.equal(long.length,24);
 assert.equal(long[0].id,'result in');
 assert.equal(long.some(row=>row.id==='according to'),false);
 assert.equal(C.rankVocabulary(entries,evidence,900).length,24);
});

test('recommendations promote usable original-text chunks and trim filler without discarding index data', () => {
 const text='The committee found evidence of faster growth. There is little room to raise prices. The plan may be at odds with the stated policy.';
 const p=paper(2025,text);
 const index=buildIndex([p],['committee','found','faster','little','room','at odds with','stated policy']);
 const library=C.createLibrary({papers:[p],vocabulary:index.vocabulary},index);
 const group=library.groups(2025)[0];
 const ranked=C.rankVocabulary(group.vocabulary,id=>({cefr:id==='faster'?'A2':'B2',importance:145,exam:{rank:205,years:8}}),30);
 assert.ok(ranked.some(row=>row.id==='at odds with'));
 assert.ok(ranked.every(row=>!['found','faster','little','room'].includes(row.id)));
 assert.ok(group.words.includes('room'));
 assert.equal(library.context('at odds with',0,group.key).target,'at odds with');
});

test('separate sentences matter more than repeated mentions in one sentence', () => {
 const p=paper(2024,'The claim cited evidence, evidence that few shared. Citation rules varied. Evidence would later support the narrower claim.');
 const {vocabulary}=buildIndex([p],['claim','evidence']);
 assert.equal(vocabulary['2024:1'].claim.bodySentences,2);
 assert.equal(vocabulary['2024:1'].evidence.bodySentences,2);
 const counts={body:3,stem:0,direct:3};
 const ranked=C.rankVocabulary({acquire:{...counts,bodySentences:1},verdict:{...counts,bodySentences:3}},()=>({importance:150,exam:{rank:210,years:10}}));
 assert.deepEqual(ranked.map(row=>row.id),['verdict','acquire']);
});

test('duplicate phrase forms share a recommendation and embedded singletons stay discoverable', () => {
 const p=paper(2025,'The new streaming services began operating in March. The report examined the wider impact on creators.');
 const {vocabulary}=buildIndex([p],['streaming service','streaming services','stream','impact on','impact','creator']);
 const group=vocabulary['2025:1'];
 const ranked=C.rankVocabulary(group,()=>({importance:150,exam:{rank:210,years:10}}));
 assert.ok(group['streaming service']&&group['streaming services']);
 assert.equal(ranked.filter(row=>row.id.startsWith('streaming service')).length,1);
 assert.ok(group.impact);
 assert.equal(ranked.some(row=>row.id==='impact'),false);
});

test('authoring adds genuine, independently glossed phrases to the bundled reading recommendations', () => {
 const bank=require('../data/exam-papers.json');
 const supplements=require('../data/original-vocabulary.json');
 const index=require('../data/exam-word-sources.json');
 const library=C.createLibrary(bank,index);
 const target='at odds with';
 const group=library.years.flatMap(library.groups).find(group=>group.type==='reading'&&group.vocabulary[target]?.body);
 assert.ok(supplements.find(row=>row.word===target)?.meaning);
 assert.ok(group);
 assert.equal(library.context(target,0,group.key).target.toLowerCase(),target);
 assert.ok(C.rankVocabulary(group.vocabulary,id=>supplements.find(row=>row.word===id)).some(row=>row.id===target));
});

test('a curated phrase matches the actual inflected form in the original sentence', () => {
 const p=paper(2025,'The experiment resulted in a modest improvement for both groups.');
 const index=buildIndex([p],['result in']);
 const library=C.createLibrary({papers:[p],vocabulary:index.vocabulary},index);
 assert.equal(library.context('result in').target,'resulted in');
});

test('normalization retains question data and removes image payloads, including inline references', () => {
 const p=paper();
 p.sections.push({groups:[{type:'writing',images:['image.png'],questions:[
  {number:52,stem:'Write a short essay. ![Cartoon](image.png)',answer:'Sample response.',explanation:'Reference notes.'}
 ]}]});
 const out=C.textPaper(p);
 assert.equal(out.sections[2].groups[0].visual,true);
 assert.match(out.sections[2].groups[0].questions[0].stem,/Write a short essay/);
 assert.equal(out.sections[2].groups[0].questions[0].explanation,'Reference notes.');
 assert.ok(!JSON.stringify(out).includes('image.png'));
});

test('paper scoring uses per-question and shared choices and excludes subjective answers', () => {
 const questions=[{number:1,answer:'A',options:{A:'one',B:'two'}},{number:2,answer:'C'}];
 const group={questions,options:{B:'three',C:'four'}};
 assert.deepEqual(C.score(group,{1:'B',2:'C'}),{correct:1,answered:2,total:2});
 assert.deepEqual(C.score(group,{1:'A',2:'invalid'}),{correct:1,answered:1,total:2});
 assert.deepEqual(C.score({questions:[{number:1,answer:'Sample response'}]},{1:'Sample response'}),{correct:0,answered:0,total:0});
});

test('2013 cloze scoring agrees with the verified answer text and question explanations', () => {
 const bank=require('../data/exam-papers.json');
 const group=bank.papers.find(p=>p.year===2013).sections.flatMap(s=>s.groups).find(g=>g.type==='cloze');
 const expected=['grants','external','picture','For example','fearful','on','if','test','success','chosen',
  'otherwise','conducted','rated','took','then','marked','before','drop','undo','necessary'];
 const options=[
  ['grants','submits','transmits','delivers'],['minor','external','crucial','objective'],
  ['issue','vision','picture','moment'],['Above all','On average','In principle','For example'],
  ['fond','fearful','capable','thoughtless'],['in','for','to','on'],['if','until','though','unless'],
  ['test','emphasize','share','promote'],['decision','quality','status','success'],['found','studied','chosen','identified'],
  ['otherwise','defensible','replaceable','exceptional'],['inspired','expressed','conducted','secured'],
  ['assigned','rated','matched','arranged'],['put','got','took','gave'],['instead','then','ever','rather'],
  ['selected','passed','marked','introduced'],['below','after','above','before'],['jump','float','fluctuate','drop'],
  ['achieve','undo','maintain','disregard'],['necessary','possible','promising','helpful']
 ];
 assert.equal(group.questions.length,20);
 for(const q of group.questions){
  assert.deepEqual(Object.values(q.options),options[q.number-1],`options for question ${q.number}`);
  assert.equal(q.options[q.answer],expected[q.number-1],`question ${q.number}`);
  assert.match(q.explanation,new RegExp('答案：\\*\\*\\s*'+q.answer+'\\)'));
 }
 const q6=group.questions.find(q=>q.number===6);
 assert.equal(C.score({questions:[q6]},{6:'D'}).correct,1);
 assert.equal(C.score({questions:[q6]},{6:'B'}).correct,0);
});

test('2013 cloze historical answers keep their text and time when the corrected key is used', () => {
 const bank = require('../data/exam-papers.json');
 const library = C.createLibrary(bank, {entries:{}});
 const group = library.groups(2013).find(g => g.type === 'cloze');
 const answer = {answers:{6:'D'}, checked:true, checkedAt:'2026-12-08T12:00:00.000Z'};
 const old = library.normalise({[group.key]:answer})[group.key];
 assert.equal(group.contentRevision,'2013-cloze-2');
 assert.equal(old.rescored,true);
 assert.deepEqual(old.answers,answer.answers);
 assert.equal(old.checkedAt,answer.checkedAt);
 assert.equal(C.score(group,old.answers).correct,1);
 assert.deepEqual(library.normalise({[group.key]:old})[group.key],old);
 const unknown = library.normalise({[group.key]:{...answer,contentRevision:'unverified'}})[group.key];
 assert.deepEqual(unknown.answers,{});
 assert.equal(unknown.checked,false);
 assert.deepEqual(unknown.historical.answers,answer.answers);
 assert.equal(library.importIssue({[group.key]:answer}),null);
 assert.equal(library.importIssue({[group.key]:{...answer,answers:{6:'Z'}}}),`paperPractice.${group.key}.answers.6`);
 assert.equal(library.importIssue({[group.key]:{...answer,contentRevision:'uncertain',answers:{6:'Z'}}}),null);
});

test('the bundled corpus includes all 28 papers and reconstructs every indexed sentence locally', () => {
 const bank=require('../data/exam-papers.json');
 const index=require('../data/exam-word-sources.json');
 const library=C.createLibrary(bank,index);
 assert.equal(library.years.length,28);
 assert.equal(bank.questions,1384);
 assert.equal(library.years.flatMap(library.groups).reduce((total,group)=>total+group.questions.length,0),bank.questions);
 for(const word of ['researcher','consumer','development','practice']){
  const row=index.supplementalExam[word];
  assert.ok(row[1]+row[2]>0,word);
  assert.ok(row[3]>1,word);
  assert.ok(library.context(word),word);
 }
 let excerpts=0;
 for(const [word,[,refs]] of Object.entries(index.entries)){
  const seen=new Set();
  assert.ok(refs.length<=6,word);
  for(const i of refs.keys()){
   const cue=library.context(word,i);
   assert.ok(cue?.target,word);
   const text=cue.before+cue.target+cue.after;
   assert.doesNotMatch(text,/[?①-⑳_]|\{\{/);
   assert.ok(!seen.has(text),word);
   seen.add(text);
   excerpts++;
  }
 }
 assert.equal(excerpts,index.stats.excerpts);
 assert.equal(Object.values(index.entries).filter(([,refs])=>refs.length>=2).length,index.stats.second);
 const group=library.groups(2025).find(group=>group.type==='reading');
 const question=group.questions[0],draft={answers:{[question.number]:question.answer,500:'invalid'},checked:true};
 assert.deepEqual(library.normalise({[group.key]:draft,'1888:2':draft}),{
  [group.key]:{answers:{[question.number]:question.answer},checked:true}
 });
});

test('context cards use distinct passage sentences, not questions or distractors',()=>{
 const first='The evidence supports a more cautious response to these changes.';
 const p=paper(2025,[first,first,'What does the evidence tell us about the proposal?',
  'The committee found further evidence of a change in demand.'].join(' '));
 p.sections[0].groups[0].questions[0].options={A:'The evidence clearly supports an entirely different conclusion.'};
 const index=buildIndex([p],['evidence']);
 const library=C.createLibrary({papers:[p],vocabulary:index.vocabulary},index);
 assert.equal(library.references('evidence').length,2);
 assert.equal(library.references('evidence','2025:1').length,2);
 for(const ref of library.references('evidence'))assert.equal(ref[1],0);
 const papers=Array.from({length:8},(_,i)=>paper(2010+i,'A report in '+(2010+i)+' offered new evidence on differences in pay.'));
 assert.equal(buildIndex(papers,['evidence']).entries.evidence[1].length,6);
});

test('line wrapping and abbreviations retain the complete original sentence and its neighbors',()=>{
 const p=paper(2025,'The directors met in the city before the vote. Dr. Walker used U.S. data to study the\nimpact on young workers. The group published its report in May.');
 const index=buildIndex([p],['impact','directors']);
 const library=C.createLibrary({papers:[p],vocabulary:index.vocabulary},index);
 assert.deepEqual(library.context('impact'),{before:'Dr. Walker used U.S. data to study the ',target:'impact',after:' on young workers.'});
 assert.deepEqual(library.surroundings('impact'),{
  previous:'The directors met in the city before the vote.',
  next:'The group published its report in May.'
 });
 assert.equal(library.surroundings('missing'),null);
 assert.equal(library.surroundings('directors').previous,'');
});

test('missing spaces between sentences do not move source offsets or merge adjacent cues',()=>{
 const text='The council announced its decision after the hearing.While the evidence is limited,most people support the plan.The terms of the agreement are clear andfair.';
 const p=paper(2025,text);
 const index=buildIndex([p],['evidence','support']);
 const library=C.createLibrary({papers:[p],vocabulary:index.vocabulary},index);
 const [ref]=library.references('evidence');
 assert.equal(C.sentenceInput(text).length,text.length);
 assert.equal(text.slice(ref[2],ref[3]),'While the evidence is limited,most people support the plan.');
 assert.equal(text.slice(ref[4],ref[5]),'evidence');
 assert.deepEqual(library.context('evidence'),{before:'While the ',target:'evidence',after:' is limited, most people support the plan.'});
 assert.deepEqual(library.surroundings('support'),{
  previous:'The council announced its decision after the hearing.',
  next:'The terms of the agreement are clear and fair.'
 });
 assert.equal(p.sections[0].groups[0].passage[0],text);
});

test('neighbors stay in the same reading and never expose an exam question',()=>{
 const p=paper(2025);
 const text='The team presented new evidence at the public hearing.';
 p.sections[0].groups[0].passage=[text,'What was the main reason for this decision?'];
 const index=buildIndex([p],['evidence']);
 const library=C.createLibrary({papers:[p],vocabulary:index.vocabulary},index);
 assert.equal(library.surroundings('evidence'),null);
 assert.equal(library.context('evidence').target,'evidence');
});

test('practice counts a mistake only for checked objective answers and leaves original scores intact',()=>{
 const g={key:'2025:2',type:'reading',questions:[1,2,3].map(number=>({number,options:{A:'yes',B:'no'},answer:'A'}))};
 g.questions.push({number:4,answer:'reference'});
 const groups=[g,{...g,key:'2024:2'},{...g,key:'2023:2'}];
 const records={'2025:2':{checked:true,answers:{1:'A',2:'B',4:'self'}},'2024:2':{checked:false,answers:{2:'B'}},'2023:2':{checked:false,answers:{},historical:{answers:{2:'B'}}}};
 const copy=structuredClone(records);
 const result=C.practiceOverview(groups,records);
 assert.equal(result.wrong.length,1);
 assert.equal(result.wrong[0].question.number,2);
 assert.equal(result.checked,1);
 assert.equal(result.pending.length,1);
 assert.equal(result.pending[0].key,'2024:2');
 assert.deepEqual(records,copy);
});

test('ordering paragraphs and full matching letters count as reading material only for those formats',()=>{
 const evidence=()=>({cefr:'B2',exam:{rank:75,years:12},importance:150});
 const paragraphs={'A':'A detailed review of the evidence led to a change in policy.'};
 const record={body:0,option:1,stem:0,answer:0,direct:1};
 const g={type:'ordering',options:paragraphs,vocabulary:{evidence:record},questions:[]};
 assert.deepEqual(C.groupVocabulary(g,evidence).map(x=>x.id),['evidence']);
 assert.equal(record.body,0);
 assert.deepEqual(C.groupVocabulary({...g,type:'reading',passage:'Some other text.'},evidence),[]);
 const letter={type:'matching',vocabulary:{evidence:{...record,stem:1}},questions:[{stem:paragraphs.A.repeat(8)}]};
 assert.equal(C.groupVocabulary(letter,evidence)[0].match.body,1);
});

test('paper glossary stays in its source group even if the full question is unsuitable for a word lesson',()=>{
 const library=C.createLibrary(require('../data/exam-papers.json'),require('../data/exam-word-sources.json'));
 const group=library.groups(2020)[1],term='on the verge of';
 assert.equal(library.passageExcerpt(term,group.key).target,term);
 assert.equal(library.context(term,0,group.key),null);
 assert.equal(library.passageExcerpt(term,'1900:1'),null);
 const matches=library.years.flatMap(library.groups).filter(g=>g.type==='ordering');
 assert.equal(matches.length,8);
 for(const g of matches){
  const items=C.groupVocabulary(g,()=>({cefr:'B2',importance:150,exam:{rank:120,years:7}}));
  assert.ok(items.length>0&&items.length<=24);
  for(const {id} of items)assert.ok(library.passageExcerpt(id,g.key)?.target,id);
 }
});

test('a destination after a noun is not a phrasal verb',()=>{
 const text='An outline guides us from one point to the next. These findings point to a different possibility.';
 const p=paper(2025,text);
 const index=buildIndex([p],['point','point to']);
 const library=C.createLibrary({papers:[p],vocabulary:index.vocabulary},index);
 assert.equal(library.references('point to').length,1);
 assert.equal(library.context('point to').before,'These findings ');
 assert.equal(library.references('point').length,2);
});
