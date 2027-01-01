/* Shared representation for the offline exam bank and vocabulary contexts. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.WordWorldExamWords=api;
})(typeof window==='undefined'?null:window,function(){
 'use strict';
 const types=new Set(['reading','cloze','ordering','matching','gap_fill','heading_matching',
  'translation','translation_sentences','writing']);
 const labels={cloze:'完形填空',ordering:'阅读 B · 排序',matching:'阅读 B · 匹配',
  gap_fill:'阅读 B · 选句填空',heading_matching:'阅读 B · 标题匹配',
  translation:'翻译',translation_sentences:'翻译',writing:'写作'};
 const basicWords=new Set(('a an the and but or so yet to of in on at by for as from up out it he she we they you '+
  'i me us him her them its their my your our his this that these those who whom whose which when where what why '+
  'how be am is are was were been being have has had do does did not no yes can could will would shall should may '+
  'might must some any all both each more most much many few one two three there here very also only even such '+
  'than then just about after again among another because before between if into over same still through under whether while with '+
  'amount back bad big case come day different down far first found give go good group high home last large life like little look low make '+
  'name need new next now number often old own part people percent person place play point price put question read right say see show since small study '+
  'take tell thing think time use want water way well work world write year '+
  'across already around became become book bring called change children during early enough face family feel find finish follow friend '+
  'get happen help human idea keep kind know later learn let long million move other paper probably really room run school seem simple simply '+
  'something sometimes start student today together too try turn understand until without young yourself themselves').split(' '));
 const basicPhrases=new Set(['according to','a lot of','air conditioning','ice cream','in the','living room','no longer','one of','ought to']);
 const phraseFamilies=new Map([['streaming services','streaming service']]);

 function withoutImages(text){
  return typeof text==='string'?text.replace(/!\[([^\]]*)\]\([^)]*\)/g,'$1')
   .replace(/<img\b[^>]*>/gi,'').trim():undefined;
 }
 function optionsText(options){
  return options&&Object.fromEntries(Object.entries(options).map(([key,text])=>[key,withoutImages(text)]));
 }
 function textPaper(paper){
  return {year:paper.year,exam:paper.exam,sections:paper.sections.map(section=>({
   title:section.title,instructions:withoutImages(section.instructions),score:section.score,
   groups:section.groups.map(group=>({
    type:group.type,title:withoutImages(group.title),
    visual:!!group.images?.length||group.questions?.some(q=>q.image||/!\[|<img\b/i.test(q.stem||''))||undefined,
    passage:Array.isArray(group.passage)?group.passage.map(withoutImages):withoutImages(group.passage),
    options:optionsText(group.options),order:group.order,
    questions:(group.questions||[]).map(q=>({
     number:q.number,score:q.score,stem:withoutImages(q.stem),options:optionsText(q.options),
     answer:withoutImages(q.answer),explanation:withoutImages(q.explanation)
    }))
   }))
  }))};
 }

 function clean(text){
  return text.normalize('NFC').replace(/<\/?u>/gi,'').replace(/<[^>]*>/g,' ')
   .replace(/\{\{\s*\d+\s*\}\}/g,' ____ ').trim();
 }

 function groupsOf(paper){
  let reading=0,writing=0;
  return paper.sections.flatMap(section=>(section.groups||[]).filter(group=>types.has(group.type)).map(group=>{
   let title=labels[group.type];
   if(group.type==='reading')title=(paper.year>=2005?'阅读 A':'阅读理解')+' · Text '+(++reading);
   if(group.type==='writing'&&paper.year>=2005)title+=' · Part '+(++writing===1?'A':'B');
   return {...group,heading:title,instructions:section.instructions};
  }));
 }

 function parts(paper,year){
  if(paper?.year!==year||paper.exam!==(year<2010?'英语':'英语一')||!Array.isArray(paper.sections)){
   throw Error('Unexpected exam paper: '+year);
  }
  const result=[];
  for(const [index,group] of groupsOf(paper).entries()){
    const add=(raw,field)=>{
     if(typeof raw!=='string')return;
     const text=clean(raw);
     if(text&&/[a-z]/i.test(text)&&!/[\u3400-\u9fff]/.test(text)){
      result.push({type:group.type,document:index+1,field,text});
     }
    };
    const body=Array.isArray(group.passage)?group.passage:[group.passage];
    const fills=group.type==='cloze'?new Map(group.questions.map(q=>[q.number,q.options?.[q.answer]])):null;
    for(const text of body){
     if(fills&&typeof text==='string'){
      add(text.replace(/\{\{\s*(\d+)\s*\}\}/g,(blank,n)=>fills.get(Number(n))||blank),'body');
     }else add(text,'body');
    }
    Object.values(group.options||{}).forEach(text=>add(text,'option'));
    for(const q of group.questions||[]){
     add(q.stem,'stem');
     Object.entries(q.options||{}).forEach(([letter,text])=>add(text,letter===q.answer?'answer':'option'));
    }
  }
  return result;
 }

 function name(year){return year<2010?String(year):year+'-1';}

 function excerpt(rows,reference){
  const [,index,from,to,start,end]=reference;
  const text=rows[index]?.text;
  if(!text||from<0||from>start||start>=end||end>to||to>text.length)return null;
  return {before:text.slice(from,start),target:text.slice(start,end),after:text.slice(end,to)};
 }

 function choices(group,question){
  const options=question.options||group.options;
  return options&&Object.keys(options).length?options:null;
 }
 function score(group,answers={}){
  const result={correct:0,answered:0,total:0};
  for(const question of group.questions){
   const options=choices(group,question);
   if(!options)continue;
   result.total++;
   const answer=answers[question.number];
   if(!Object.hasOwn(options,answer))continue;
   result.answered++;
   if(answer===question.answer)result.correct++;
  }
  return result;
 }

 function practiceOverview(groups,records){
  const pending=[],wrong=[];
  let checked=0;
  for(const group of groups){
   const row=records[group.key];
   if(!row)continue;
   if(!row.checked){
    if(Object.keys(row.answers).length)pending.push(group);
    continue;
   }
   checked++;
   for(const question of group.questions){
    const options=choices(group,question),answer=row.answers[question.number];
    if(options&&Object.hasOwn(options,answer)&&answer!==question.answer){
     wrong.push({group,question,answer,at:Date.parse(row.checkedAt)||0});
    }
   }
  }
  wrong.sort((a,b)=>b.at-a.at);
  return {checked,pending,wrong};
 }
 function rankEvidence(rank){
  return Number.isFinite(rank)&&rank>0?Math.max(0,1-Math.log1p(rank/165)/Math.log1p(5538/165)):0;
 }

 function rankVocabulary(vocabulary,lookup,passageSize=440){
  const limit=Math.min(24,Math.max(4,Math.round(passageSize/20)+2));
  const hasPassage=passageSize>0;
  const ranked=Object.entries(vocabulary).map(([id,match])=>{
   const info=lookup(id)||{},exam=info.exam;
   const phrase=id.includes(' ');
   const key=id.toLowerCase();
   const basic=phrase?basicPhrases.has(key):basicWords.has(key)||['A1','A2'].includes(info.cefr);
   const relevant=match.body>0||(!hasPassage&&match.stem>0);
   if(basic||!relevant)return null;
   const repetition=match.body?0.05+0.14*Math.min(1,Math.log2(match.body)/2.4):0;
   const spread=match.bodySentences>1?0.08*Math.min(1,(match.bodySentences-1)/2):0;
   const questionWeight=match.stem||match.answer?0.13:0;
   const frequency=rankEvidence(exam?.rank);
   const importance=info.importance?rankEvidence(info.importance):0.65*frequency;
   const expression=phrase?0.28:0;
   const proficiency=['B2','C1','C2'].includes(info.cefr)?0.05:0;
   const priority=0.23*frequency+0.2*importance+0.07*(exam?.years||0)/16+repetition+spread+questionWeight
    +expression+proficiency-(match.direct?0:0.035);
   return priority>=(phrase?0.29:0.32)?{id,match,info,priority,phrase}:null;
  }).filter(Boolean).sort((a,b)=>b.priority-a.priority||a.id.localeCompare(b.id,'en'));
  const seen=new Set();
  const phrases=ranked.filter(item=>{
   if(!item.phrase)return false;
   const family=phraseFamilies.get(item.id)||item.id;
   if(seen.has(family))return false;
   seen.add(family);
   return true;
  }).slice(0,Math.min(8,Math.ceil(limit/3)));
  const words=ranked.filter(item=>!item.phrase&&!coveredByPhrase(item.match,phrases));
  return [...phrases,...words.slice(0,limit-phrases.length)];
 }

 // In an ordering task the lettered paragraphs are the entire passage. Long
 // reader letters in a matching task are stored as stems. Keep bank fields intact.
 function groupVocabulary(group,lookup){
  let source=group.passage||'';
  let column;
  if(group.type==='ordering'){
   source=Object.values(group.options||{});
   column='option';
  }else if(group.type==='matching'&&!source.length){
   source=group.questions.map(q=>q.stem).filter(text=>text?.length>=400);
   if(source.length)column='stem';
  }
  const text=Array.isArray(source)?source.join(' '):source;
  const size=text.match(/[A-Za-z]+(?:['’\-][A-Za-z]+)*/g)?.length||0;
  let rows=group.vocabulary;
  if(column)rows=Object.fromEntries(Object.entries(rows).map(([id,row])=>[
   id,{...row,body:row[column],stem:0,answer:0}
  ]));
  return rankVocabulary(rows,lookup,size);
 }

 function coveredByPhrase(match,phrases){
  if(match.body!==1||match.stem||match.answer||!match.ref)return false;
  const [year,part,,,start,end]=match.ref;
  return phrases.some(({match:{ref}})=>ref&&ref[0]===year&&ref[1]===part&&ref[4]<=start&&end<=ref[5]);
 }

 // Replace line wrapping and internal periods only in the segmentation input.
 // Each character still maps to the original UTF-16 offset, including for phrases.
 function sentenceInput(text){
  return text.replace(/[\r\n\u2028\u2029]/g,' ')
   .replace(/\b(?:Mr|Ms|Mrs|Dr|Prof|St|Gen|Gov|Sen|Rep|Rev|e\.g|i\.e|(?:[A-Z]\.)+[A-Z])\.(?=\s*\S)/g,
    abbr=>abbr.replace(/\./g,'·'))
   // A strong boundary lets Segmenter split "result.While" without shifting
   // source offsets. Read every visible character from the untouched paper.
   .replace(/([a-z]{2})\.(?=[A-Z][a-z]{2,}\b)/g,'$1!');
 }
 function readableContext(part,text){
  // The matching papers store full reader letters under the author's name.
  const letter=part.type==='matching'&&part.field==='stem'&&/^[^\n]{1,60}\n[\s\S]{400}/.test(part.text);
  const passage=letter||part.field==='body'||(part.field==='option'&&['ordering','gap_fill'].includes(part.type));
  // Two extracted book titles interrupt the prose in the 2023 reading section.
  return passage&&!/^(?:The Bench If |The Bookseller The )/.test(text)&&!/[?＿]|_{3,}|\{\{|\[\s*\d+\s*\]/.test(text)&&/[.!]["'”’)]*$/.test(text);
 }

 function createLibrary(bank,index){
  const papers=new Map(bank.papers.map(paper=>[paper.year,paper]));
  const cached=new Map();
  function source(year){
   if(!cached.has(year))cached.set(year,parts(papers.get(year),year));
   return cached.get(year);
  }
  function references(word,groupKey){
   const refs=Object.hasOwn(index.entries,word)?index.entries[word][1]:[];
   const selected=Object.hasOwn(bank.vocabulary[groupKey]||{},word)?bank.vocabulary[groupKey][word].ref:null;
   if(!selected)return refs;
   const [year,part,from,to]=selected,row=source(year)[part];
   if(!row||!readableContext(row,row.text.slice(from,to)))return refs;
   return [selected,...refs.filter(ref=>ref[0]!==year||ref[1]!==part||ref[2]!==from||ref[3]!==to)].slice(0,6);
  }
  // Only restore verified word spacing after looking up the indexed text.
  const spacing={anassistant:'an assistant',inmuseums:'in museums',andfair:'and fair'};
  const cleanExcerpt=text=>text.replace(/[①-⑳_]/g,'').replace(/\((?:4[1-9]|50|7[1-5])\)\s*/g,'')
   .replace(/\s+/g,' ').replace(/ *，/g,',').replace(/ +([,;:.!])/g,'$1')
   .replace(/,(?=[A-Za-z])/g,', ').replace(/\b(?:anassistant|inmuseums|andfair)\b/g,word=>spacing[word]);
  const leading=text=>cleanExcerpt(text).replace(/^(?:Text [1-5] |[（(]?\s*\d{2}\s*[）)]\s*)/,'').trimStart();
  function resolve(ref){
   if(!ref)return null;
   const cue=excerpt(source(ref[0]),ref);
   if(cue){
    // Strip source markup only after resolving the original character offsets.
    cue.before=leading(cue.before).replace(/,$/,', ');
    cue.after=cleanExcerpt(cue.after).trimEnd();
    cue.target=cleanExcerpt(cue.target);
   }
   return cue;
  }
  function context(word,alternative=0,groupKey){
   return resolve(references(word,groupKey)[alternative]);
  }
  // The paper glossary can quote the question itself. Word lessons and reading
  // continue using context(), which only accepts complete reading sentences.
  function passageExcerpt(word,groupKey){
   const ref=bank.vocabulary[groupKey]?.[word]?.ref;
   if(!ref)return null;
   const [year,index]=ref,part=source(year)[index];
   if(!part||year+':'+part.document!==groupKey||part.field==='answer')return null;
   if(part.field==='option'&&!['ordering','gap_fill'].includes(part.type))return null;
   return resolve(ref);
  }
  // Adjacent sentences must come from the same passage, never the question or another option.
  const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter('en',{granularity:'sentence'}):null;
  function surroundings(word,alternative=0,groupKey){
   const ref=references(word,groupKey)[alternative];
   if(!ref||!segmenter)return null;
   const [year,index,from,to]=ref,rows=source(year),part=rows[index];
   if(!part||!readableContext(part,part.text.slice(from,to)))return null;
   function adjacent(direction){
    let text=direction<0?part.text.slice(0,from):part.text.slice(to);
    if(!text.trim()){
     const other=rows[index+direction];
     if(part.field!=='body'||other?.field!=='body'||other.document!==part.document)return '';
     text=other.text;
    }
    const segments=segmenter.segment(sentenceInput(text));
    const segment=direction<0?segments.containing(text.trimEnd().length-1):segments.containing(text.length-text.trimStart().length);
    const sentence=segment&&text.slice(segment.index,segment.index+segment.segment.length).trim();
    if(!sentence||/^[a-z]/.test(sentence)||sentence.split(/\s+/).length<4||sentence.length>420||!readableContext(part,sentence))return '';
    return leading(sentence).trim();
   }
   const previous=adjacent(-1),next=adjacent(1);
   return previous||next?{previous,next}:null;
  }
  function groups(year){
   const paper=papers.get(year);
   return paper?groupsOf(paper).map((group,i)=>{
    const key=year+':'+(i+1);
    const vocabulary=bank.vocabulary[key]||{};
    const correction=year===2013&&group.type==='cloze'&&group.questions.find(q=>q.number===6);
    const contentRevision=correction?.answer==='D'&&correction.options?.D==='on'&&correction.options?.B==='for'?'2013-cloze-2':undefined;
    return {...group,key,title:group.heading,vocabulary,words:Object.keys(vocabulary),contentRevision};
   }):[];
  }
  function normalise(raw){
   const records={};
   for(const year of papers.keys()){
    for(const group of groups(year)){
     const existing=raw?.[group.key];
     if(!existing||typeof existing!=='object')continue;
     if(group.contentRevision&&existing.contentRevision&&existing.contentRevision!==group.contentRevision){
      records[group.key]={answers:{},checked:false,contentRevision:group.contentRevision,historical:existing};
      continue;
     }
     const answers={};
     for(const q of group.questions){
      const value=existing.answers?.[q.number],options=choices(group,q);
      if(typeof value==='string'&&(options?Object.hasOwn(options,value):value.trim())){
       answers[q.number]=value.slice(0,2000);
      }
     }
     if(Object.keys(answers).length||existing.checked===true||existing.historical){
      const checked=existing.checked===true;
      records[group.key]={answers,checked};
      if(typeof existing.checkedAt==='string')records[group.key].checkedAt=existing.checkedAt;
      if(group.contentRevision){
       const target=records[group.key];
       target.contentRevision=group.contentRevision;
       if(existing.rescored===true||(!existing.contentRevision&&checked&&answers[6]))target.rescored=true;
       if(existing.historical&&typeof existing.historical==='object')target.historical=existing.historical;
      }
     }
    }
   }
   return records;
  }
  function importIssue(raw){
   if(raw===undefined)return null;
   const map=value=>value&&typeof value==='object'&&!Array.isArray(value);
   if(!map(raw))return 'paperPractice';
   for(const [key,record] of Object.entries(raw)){
    const prefix='paperPractice.'+key;
    const group=groups(Number(key.split(':')[0])).find(g=>g.key===key);
    if(!group||!map(record)||!map(record.answers)||
       (record.checked!==undefined&&typeof record.checked!=='boolean'))return prefix;
    // An unknown historical revision remains readable as an archive.
    if(group.contentRevision&&record.contentRevision&&record.contentRevision!==group.contentRevision)continue;
    for(const [number,value] of Object.entries(record.answers)){
     const q=group.questions.find(question=>String(question.number)===number);
     const options=q&&choices(group,q);
     if(!q||typeof value!=='string'||!value.trim()||value.length>2000||(options&&!Object.hasOwn(options,value)))return prefix+'.answers.'+number;
    }
   }
   return null;
  }
  return {years:[...papers.keys()].sort((a,b)=>b-a),groups,references,context,passageExcerpt,surroundings,normalise,importIssue};
 }

 return {sentenceInput,readableContext,parts,name,excerpt,textPaper,createLibrary,choices,score,practiceOverview,rankVocabulary,groupVocabulary};
});
