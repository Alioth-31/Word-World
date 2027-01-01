'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {createHash} = require('node:crypto');
const {makeMatcher,candidates,countPaper,aggregate} = require('./exam1-frequency-core.cjs');
const C = require('../web/app/js/exam-word-sources.js');

const segmenter = new Intl.Segmenter('en',{granularity:'sentence'});
const tokenPattern = /[A-Za-z]+(?:['’‐‑-][A-Za-z]+)*/g;
const tokenKey = text=>text.toLowerCase().replace(/’/g,"'").replace(/[‐‑]/g,'-');
const phraseVerbs=new Set(('account appeal associate attribute benefit break build call carry comply contribute cope '+
 'deal depend distinguish draw engage expose focus give lead look point raise range reach rely respond result rule '+
 'serve stem take turn work').split(' '));
const pluralPhrases=new Set(['stock market','streaming service']);
const historicalPapers = new Map([
 [1998,'1250985f4bd9763f5a3ca847e9164229e28f8c58'],
 [1999,'bc3cbabffb6cd0afbb0a6945d348e0118bac465b'],
 [2000,'0e8c4b347314cccdd8ac238bb083acf295e608bd'],
 [2001,'4b3eb7a3f457bf82b06f50f697014427d7af750d'],
 [2002,'6bf9a52f71292d51563c86e7c1f53e3b2ae783ae'],
 [2003,'5a62d1a01e8f498f027333502464072121b9268e'],
 [2004,'c0dac74e95973585ffca7ed723d2316edd6cfa7b'],
 [2005,'ffebbc767f4752ef887b40338a792f670bbd7eca'],
 [2006,'3711beac26db9a937759c055a28a62a8992aa2b6'],
 [2007,'18b2e422e0383ae59143aafae741f0f807b55641'],
 [2008,'8701230d934e1f6b0f142c5abc6224bcd25161d6'],
 [2009,'51e86096f20201b4cd7cd4e3a047f14c2c0c04c9']
]);

function sentenceWindows(text) {
 return Array.from(segmenter.segment(C.sentenceInput(text)),({segment,index})=>{
  segment=text.slice(index,index+segment.length);
  const sentence=segment.trim();
  const start=index+segment.length-segment.trimStart().length;
  const count=[...sentence.matchAll(tokenPattern)].length;
  const usable=count>=7&&count<=64&&sentence.length<=480&&!sentence.includes('____')
   &&/[.!?]["'”’)]*$/.test(sentence);
  return {start,end:start+sentence.length,short:count>=5&&count<7&&/^[A-Z]/.test(sentence)&&!sentence.includes(','),score:usable?Math.max(2,16-Math.abs(count-21)):0};
 });
}

function contextBounds(text,sentence,start,end){
 const first=sentence?.start??0,last=sentence?.end??text.length;
 if(last-first<=480)return [first,last];
 const left=text.indexOf(' ',Math.max(first,start-95));
 const right=text.lastIndexOf(' ',Math.min(last,end+125));
 return [left>=first&&left<start?left+1:start,right>=end?right:end];
}

function buildIndex(papers,words) {
 const matcher=makeMatcher(words);
 const matches=new Map(),documents=new Map();
 for(const paper of papers){
  const year=paper.year,modern=year>=2010;
  for(const [partIndex,part] of C.parts(paper,year).entries()){
   const sentences=sentenceWindows(part.text);
   const tokens=[...part.text.matchAll(tokenPattern)];
   const document=year+':'+part.document;
   const quality=part.field==='body'?(part.type==='reading'?48:40):part.field==='stem'?22:18;
   let cursor=0;
   for(const [i,token] of tokens.entries()){
    const start=token.index,last=start+token[0].length;
    while(sentences[cursor]&&sentences[cursor].end<=start)cursor++;
    const sentence=sentences[cursor];
    // In the Yellowstone passage this is a surname, even though the
    // sentence splitter starts a fresh excerpt after the middle initial.
    if(token[0]==='Grant'&&/\bUlysses S\.\s+$/.test(part.text.slice(0,start)))continue;
    const exact=matcher.exact(token[0]);
    const inferred=exact?null:matcher.inferred(token[0]);
    if(exact||inferred)add(exact||inferred,last,!!inferred);
    const head=tokenKey(token[0]);
    const inflections=[...candidates(head)].filter(base=>phraseVerbs.has(base)&&matcher.phrases.has(base));
    const heads=[head,...inflections];
    for(const base of heads){
     for(const phrase of matcher.phrases.get(base)||[]){
      const following=tokens.slice(i,i+phrase.parts.length);
      if(following.length!==phrase.parts.length)continue;
      let inflected=base!==head;
      const matched=following.every((item,k)=>{
       if(!k)return true;
       const previous=following[k-1],surface=tokenKey(item[0]);
       if(!/^\s+$/.test(part.text.slice(previous.index+previous[0].length,item.index)))return false;
       if(surface===phrase.parts[k])return true;
       if(k!==following.length-1||!pluralPhrases.has(phrase.word)||!surface.endsWith('s')||!candidates(surface).has(phrase.parts[k]))return false;
       inflected=true;
       return true;
      });
      if(!matched)continue;
      // In "from one point to the next", "to" introduces the destination.
      if(phrase.word==='point to'&&head==='point'&&/\bfrom\s+(?:one|a|this|that|the)\s+$/i.test(part.text.slice(0,start)))continue;
      const final=following.at(-1);
      add(phrase.word,final.index+final[0].length,inflected);
     }
    }

    function add(word,end,inflected){
     if(!matches.has(word))matches.set(word,{best:null,examples:new Map(),exact:false,modern:false});
     const match=matches.get(word);
     match.exact||=!inflected;
     match.modern||=modern;
     const rank=(inflected?0:28)+(modern?18:0)+quality+year/10000;
     if(!match.best||rank>match.best.rank)match.best={rank,ref:[year,partIndex,start,end,inflected?1:0]};
     const complete=sentence?.score&&start>=sentence.start&&end<=sentence.end;
     const [from,to]=complete?[sentence.start,sentence.end]:contextBounds(part.text,sentence,start,end);
     const ref=[year,partIndex,Math.min(from,start),Math.max(to,end),start,end];
     if(complete||(sentence?.short&&start>=sentence.start&&end<=sentence.end)){
      const text=part.text.slice(from,to);
      if(C.readableContext(part,text)&&!/^[a-z]/.test(text)&&!(start===from&&/^Text [1-5]\s/.test(text))){
       const key=text.toLowerCase().replace(/\s+/g,' ');
       const previous=match.examples.get(key),value=rank+(sentence.score||-120);
       if(!previous||value>previous.rank)match.examples.set(key,{document,rank:value,ref});
      }
     }
     if(!documents.has(document))documents.set(document,new Map());
     const pool=documents.get(document);
     if(!pool.has(word))pool.set(word,{body:0,stem:0,answer:0,option:0,direct:0,rank:-1,bodySentences:0,lastBodySentence:null});
     const record=pool.get(word);
     record[part.field]++;
     if(!inflected)record.direct++;
     if(part.field==='body'){
      const sentenceKey=`${partIndex}:${cursor}`;
      if(record.lastBodySentence!==sentenceKey){
       record.bodySentences++;
       record.lastBodySentence=sentenceKey;
      }
     }
     const preferred=(part.field==='body'?100:part.field==='stem'?50:part.field==='answer'?35:0)
      +(complete?18:0)+(inflected?0:15)+(sentence?.score||0);
     if(preferred>record.rank)Object.assign(record,{rank:preferred,ref,field:part.field});
    }
   }
  }
 }
 const entries={};
 const stats={words:words.length,matched:matches.size,exact:0,inflectedOnly:0,englishI:0,contexts:0,second:0,excerpts:0};
 for(const word of words){
  const match=matches.get(word);
  if(!match)continue;
  // Prefer different passages before drawing another sentence from the same one.
  const seen=new Set(),primary=[],extra=[],short=[];
  for(const item of [...match.examples.values()].sort((a,b)=>b.rank-a.rank)){
   if(item.rank<0){short.push(item.ref);continue;}
   (seen.has(item.document)?extra:primary).push(item.ref);
   seen.add(item.document);
  }
  const examples=primary.concat(extra,short).slice(0,6);
  stats.excerpts+=examples.length;
  entries[word]=[match.best.ref,examples];
  if(match.exact)stats.exact++;
  else stats.inflectedOnly++;
  if(match.modern)stats.englishI++;
  if(examples.length)stats.contexts++;
  if(examples.length>=2)stats.second++;
 }
 const vocabulary=Object.fromEntries([...documents].map(([key,terms])=>[
  key,Object.fromEntries([...terms].map(([word,{rank,lastBodySentence,bodySentences,...record}])=>[
   word,bodySentences>1?{...record,bodySentences}:record
  ]))
 ]));
 return {stats,entries,vocabulary};
}

function correctPaper(paper) {
 if(paper.year!==2013)return paper;
 const group=paper.sections.flatMap(section=>section.groups).find(item=>item.type==='cloze');
 const question=group?.questions.find(item=>item.number===6);
 // The pinned source key says B (for), while its explanation and the answer
 // text identify D (on). Keep option order stable for saved answers.
 if(question?.options?.B!=='for'||question.options.D!=='on'||!['B','D'].includes(question.answer))throw Error('Unexpected 2013 cloze question 6');
 question.answer='D';
 return paper;
}

function generate(folder) {
 const root=path.resolve(__dirname,'..');
 const manifest=require('../data/exam1-source.json');
 const known=new Map([...historicalPapers,...manifest.papers.map(p=>[p.year,p.blob])]);
 const sandbox={window:{}};
 vm.runInNewContext(fs.readFileSync(path.join(root,'app/data/vocabulary.js'),'utf8'),sandbox,{timeout:10000});
 const supplemental=require('../web/data/original-vocabulary.json');
 const words=[...new Set([...sandbox.window.WORD_WORLD_VOCAB,...supplemental].map(w=>w.word))];
 const years=[...known.keys()];
 const papers=years.map(year=>{
  const name=C.name(year);
  const buffer=fs.readFileSync(path.join(folder,'data',name,name+'.json'));
  const expected=known.get(year);
  const blob=createHash('sha1').update('blob '+buffer.length+'\0').update(buffer).digest('hex');
  if(blob!==expected)throw Error('Source revision mismatch: '+name);
  return correctPaper(C.textPaper(JSON.parse(buffer.toString('utf8'))));
 });
 const {stats,entries,vocabulary}=buildIndex(papers,words);
 const base=new Set(sandbox.window.WORD_WORLD_VOCAB.map(item=>item.word));
 const counts=aggregate(papers.filter(paper=>paper.year>=2010).map(paper=>countPaper(paper,paper.year,words)),words).records;
 const baseline=require('../data/exam1-frequency.json').words;
 const supplementalExam=Object.fromEntries(words.filter(word=>!base.has(word)).map(word=>{
  const {exact,inferred,years}=counts[word],total=exact+inferred;
  // Compare against the fixed 5,530-word frequency table used elsewhere in the app.
  const rank=total?1+baseline.filter(row=>row.exact+row.inferred>total).length:null;
  return [word,[word,exact,inferred,years,rank]];
 }));
 const asset={schema:1,repository:manifest.repository,revision:manifest.revision,years,stats,entries,supplementalExam};
 const groups=papers.flatMap(paper=>paper.sections.flatMap(section=>section.groups));
 const questions=groups.flatMap(group=>group.questions);
 for(const group of groups){
  const ids=new Set();
  for(const q of group.questions){
   const options=C.choices(group,q);
   if(!Number.isInteger(q.number)||ids.has(q.number)||!q.answer||(options&&!Object.hasOwn(options,q.answer))){
    throw Error('Incomplete or duplicate question '+q.number+' in '+group.type);
   }
   ids.add(q.number);
  }
 }
 const bank={schema:2,papers,vocabulary,questions:questions.length};
 fs.writeFileSync(path.join(root,'web/data/exam-word-sources.json'),JSON.stringify(asset)+'\n');
 fs.writeFileSync(path.join(root,'web/data/exam-papers.json'),JSON.stringify(bank)+'\n');
 console.log(JSON.stringify({...stats,papers:papers.length,questions:questions.length,groups:groups.length,linkedGroups:Object.keys(vocabulary).length}));
}

if(require.main===module) {
 if(!process.argv[2])throw Error('Pass the local directory of the pinned corpus');
 generate(path.resolve(process.argv[2]));
}
module.exports={buildIndex,correctPaper};
