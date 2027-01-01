(function(root,factory){
 if(typeof module==='object'&&module.exports)module.exports=factory(require('./study-vocabulary.js'));
 else root.WordWorldWordRecall=factory(root.WordWorldStudyVocabulary);
})(typeof window==='undefined'?null:window,function(V){
 'use strict';
 const DAY=86400000;
 const intervals=[1,3,7,14,30];
 const outcomes=['exact','hint','form','different','pass'];
 const limit=4,maxLength=80;
 const normalize=text=>text.normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").replace(/[‐‑–]/g,'-')
  .trim().replace(/[.,;:!?，。！？]+$/g,'').trim().replace(/\s+/g,' ');
 const time=value=>Number.isSafeInteger(value)&&value>=0&&value<8640000000000000-DAY*31;

 // Use the exact indexed occurrence. A second copy, including another known
 // inflection in the same sentence, would give away the answer.
 function catalog(bank,usage){
  const cache=new Map();
  function list(word){
   if(cache.has(word))return cache.get(word);
   const refs=bank.references(word);
   const rows=refs.map((ref,i)=>({word,key:V.cueKey(ref),ref,cue:bank.context(word,i)}))
    .filter(row=>row.cue&&row.key&&row.cue.target.length<=maxLength&&/^[a-z]+(?:[ '’-][a-z]+)*$/i.test(row.cue.target));
   const forms=new Set([normalize(word),...rows.map(row=>normalize(row.cue.target))]);
   const filtered=rows.filter(({cue})=>!V.exposesAnswer(cue.before,forms)&&!V.exposesAnswer(cue.after,forms));
   for(const row of filtered){
    row.entry=usage(word,row.ref,row.cue);
    row.forms=forms;
   }
   if(filtered.length)cache.set(word,filtered);
   return filtered;
  }
  const get=item=>item?list(item.word).find(row=>row.key===item.key):null;
  return {list,get};
 }
 // Dictation uses a complete recorded headword or phrase. An inflected
 // original (e.g. "held" for "hold") belongs to the text exercise.
 function listeningCatalog(source,recording){
  function withAudio(row){
   if(!row||normalize(row.cue.target)!==normalize(row.word))return null;
   const clip=recording(row.word,row.entry?.pos,row.entry?.sense,row.key);
   return clip?{...row,clip}:null;
  }
  return {
   list:word=>source.list(word).map(withAudio).filter(Boolean),
   get:item=>withAudio(source.get(item))
  };
 }
 const due=record=>record.at+intervals[record.step]*DAY;
 const weak=rating=>rating==='again'?2:rating==='hard'?1:0;
 const sentence=key=>key.split(':',4).join(':');
 function plan(catalog,progress,state,now=Date.now(),evidence=[]){
  const latest=new Map();
  for(const e of evidence){
   if(e.kind!=='word')continue;
   const at=Date.parse(e.at);
   if(at<=now&&now-at<=90*DAY&&at>=(latest.get(e.id)?.at??0))latest.set(e.id,{e,at});
  }
  const candidates=[];
  for(const [word,memory] of Object.entries(progress||{})){
   const prev=Object.hasOwn(state?.records||{},word)?state.records[word]:null;
   if(!memory||prev&&due(prev)>now)continue;
   const {e,at}=latest.get(word)||{},reviewed=Date.parse(memory.lastReviewed);
   // A self-rating can suggest a writing trial. It cannot earn writing credit.
   const meaning=e&&at===reviewed&&e.delayed===true&&e.assisted===false&&e.first!==true&&
    Number.isFinite(e.gapMs)&&e.gapMs>=DAY&&e.result===memory.lastRating&&['good','easy'].includes(e.result);
   const priority=prev?(prev.outcome==='exact'?4:5):meaning?3:weak(memory.lastRating);
   const order=prev?due(prev):-(reviewed||0);
   const focus=prev?.outcome||(meaning?'meaning':priority?'weak':'');
   candidates.push({word,memory,prev,priority,order,focus});
  }
  candidates.sort((a,b)=>b.priority-a.priority||a.order-b.order);
  const items=[],used=new Set();
  let focus='';
  for(const candidate of candidates){
   const {word,memory,prev}=candidate;
   const options=catalog.list(word);
   if(!options.length)continue;
   const original=prev?.key||memory.lastCue;
   const prior=options.find(row=>row.key===original);
   const revisit=prev?prev.outcome!=='exact':weak(memory.lastRating);
   const rank=row=>{
    const proper=/^[A-Z]/.test(row.cue.target)&&/[a-z]/i.test(row.cue.before)&&/^[a-z]/.test(word);
    const tooLong=Math.max(0,(row.cue.before+row.cue.after).split(/\s+/).length-24);
    return (row.entry?0:6)+tooLong/4+
     (proper?8:0)+(prev&&memory.lastCue===row.key?3:0)+
     (prior&&prior.ref[0]===row.ref[0]?2:0);
   };
   let available=options.filter(row=>!used.has(sentence(row.key)));
   if(!available.length)continue;
   if(prior&&revisit&&available.includes(prior))available=[prior];
   else if(prior&&!revisit){
    const other=available.filter(row=>sentence(row.key)!==sentence(prior.key));
    const same=prior.entry&&other.filter(row=>row.entry?.pos===prior.entry.pos&&row.entry.sense===prior.entry.sense);
    if(other.length)available=same?.length?same:other;
   }
   const selected=available.sort((a,b)=>rank(a)-rank(b))[0];
   used.add(sentence(selected.key));
   if(!items.length)focus=candidate.focus;
   items.push({word,key:selected.key});
   if(items.length===limit)break;
  }
  return {items,focus};
 }
 function begin(state,plan,now=Date.now()){
  if(state?.round||!plan?.items?.length||plan.items.length>limit)return null;
  return {records:state?.records||{},round:{started:now,index:0,items:plan.items,answers:[],draft:'',hint:false}};
 }
 function check(item,text,hint){
  if(text===null)return 'pass';
  if(typeof text!=='string'||text.length>maxLength)return null;
  const typed=normalize(text);
  if(!/[a-z]/.test(typed))return null;
  if(typed===normalize(item.cue.target))return hint?'hint':'exact';
  return item.forms.has(typed)?'form':'different';
 }
 // Only contrast a local spelling difference. A longer alternative may
 // express another meaning and cannot be diagnosed from string distance.
 function spellingChange(text,original){
  const a=normalize(text),b=normalize(original);
  if(a===b||!/^[a-z]{3,}$/.test(a)||!/^[a-z]{4,}$/.test(b)||Math.abs(a.length-b.length)>1)return null;
  let start=0,end=0;
  while(a[start]===b[start])start++;
  while(end<Math.min(a.length,b.length)-start&&a.at(-1-end)===b.at(-1-end))end++;
  const typed=a.slice(start,a.length-end),target=b.slice(start,b.length-end);
  if(Math.max(typed.length,target.length)>1&&!(typed.length===2&&target===typed[1]+typed[0]))return null;
  return {left:b.slice(0,start),typed,target,right:b.slice(b.length-end)};
 }
 const writing=s=>s?.round&&s.round.index<s.round.items.length&&s.round.answers.length===s.round.index;
 function draft(state,text){
  if(!writing(state)||typeof text!=='string'||text.length>maxLength)return null;
  return {...state,round:{...state.round,draft:text}};
 }
 function hint(state,text){
  const next=draft(state,text);
  if(!next||next.round.hint)return null;
  next.round.hint=true;
  return next;
 }
 function contextHint(state,text){
  const next=draft(state,text);
  if(!next||next.round.context)return null;
  next.round.context=true;
  return next;
 }
 function answer(state,item,text,progress,now=Date.now(),other){
  if(!writing(state)||!item||!time(now))return null;
  const r=state.round,task=r.items[r.index],memory=progress[item.word];
  if(!memory||task.key!==item.key||task.word!==item.word)return null;
  const assisted=r.hint||r.context===true;
  const outcome=check(item,text,assisted);
  if(!outcome)return null;
  const old=state.records[task.word];
  // A long pause on an already visible prompt cannot earn a delayed result.
  const lastSeen=Math.max(Date.parse(memory.lastReviewed),other?.records?.[item.word]?.at??0);
  const delayed=!!old&&!task.retry&&r.started>=due(old)&&now>=r.started&&r.started-lastSeen>=DAY;
  const switched=!!old&&sentence(old.key)!==sentence(task.key);
  const step=delayed&&outcome==='exact'?Math.min(old.step+1,intervals.length-1):0;
  const result={outcome,typed:text||'',assisted,delayed,switched};
  const records={...state.records};
  if(task.retry){
   if(!old)return null;
   // Rewriting is feedback, never a second scored attempt. Anchor spacing at
   // this exposure even if the learner came back to finish on another day.
   records[task.word]={...old,at:Math.max(old.at,now)};
  }else{
   records[task.word]={key:task.key,at:now,outcome,step,delayed,switched,assisted};
  }
  return {records,round:{...r,answers:[...r.answers,result],draft:'',hint:false,context:false}};
 }
 function advance(state){
  const r=state?.round;
  if(!r||r.answers.length!==r.index+1)return null;
  return {...state,round:{...r,index:r.index+1}};
 }
 function stats(round){
  const result={exact:0,total:0,assisted:0,corrections:0,corrected:0,delayed:0,delayedExact:0};
  round.answers.forEach((answer,i)=>{
   if(round.items[i].retry){
    result.corrections++;
    if(answer.outcome==='exact')result.corrected++;
    return;
   }
   result.total++;
   if(answer.outcome==='exact')result.exact++;
   if(answer.assisted)result.assisted++;
   if(answer.delayed){
    result.delayed++;
    if(answer.outcome==='exact')result.delayedExact++;
   }
  });
  return result;
 }
 function repair(state){
  const r=state?.round;
  if(!r||r.index!==r.items.length||r.items.some(item=>item.retry))return null;
  const missed=r.items.filter((_,i)=>r.answers[i].outcome!=='exact').map(item=>({...item,retry:true}));
  if(!missed.length)return null;
  return {...state,round:{...r,items:[...r.items,...missed]}};
 }
 function finish(state){
  if(!state?.round||state.round.index!==state.round.items.length)return null;
  return {records:state.records};
 }

 function summary(state,now=Date.now()){
  const rows=Object.values(state?.records||{});
  const ready=rows.filter(r=>due(r)<=now).length;
  const spaced=rows.filter(r=>r.delayed);
  const matched=spaced.filter(r=>r.outcome==='exact');
  const next=rows.reduce((t,row)=>Math.min(t,due(row)),Infinity);
  return {count:rows.length,ready,next,pending:!!state?.round,delayed:spaced.length,
   exact:matched.length,switched:matched.filter(r=>r.switched).length};
 }
 const plain=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
 const wordOK=s=>typeof s==='string'&&s.length>0&&s.length<=maxLength&&/^[a-z]+(?:[ '’-][a-z]+)*$/i.test(s);
 const keyOK=s=>typeof s==='string'&&/^\d{4}(?::\d{1,8}){5}$/.test(s);
 const field=s=>typeof s==='string'&&s.length<=maxLength;
 const validResult=r=>plain(r)&&outcomes.includes(r.outcome)&&['assisted','delayed','switched'].every(k=>typeof r[k]==='boolean')&&
  !(r.outcome==='exact'&&r.assisted)&&!(r.outcome==='hint'&&!r.assisted);
 function valid(state){
  if(state===undefined)return true;
  if(!plain(state)||!plain(state.records)||Object.keys(state.records).length>10000)return false;
  for(const [word,r] of Object.entries(state.records)){
   if(!wordOK(word)||!validResult(r)||!time(r.at)||!keyOK(r.key)||
    !Number.isInteger(r.step)||r.step<0||r.step>=intervals.length||r.step&&(!r.delayed||r.outcome!=='exact'))return false;
  }
  const r=state.round;
  if(r===undefined)return true;
  if(!plain(r)||!time(r.started)||!field(r.draft)||typeof r.hint!=='boolean'||!Array.isArray(r.items)||
   !Array.isArray(r.answers)||!r.items.length||r.items.length>2*limit||!Number.isInteger(r.index)||r.index<0||
   r.index>r.items.length||r.answers.length>r.items.length||![r.index,r.index+1].includes(r.answers.length))return false;
  if(r.context!==undefined&&typeof r.context!=='boolean')return false;
  if(!writing(state)&&(r.hint||r.draft||r.context))return false;
  const first=new Map(),redone=new Set();
  for(const [i,item] of r.items.entries()){
   if(!plain(item)||!wordOK(item.word)||!keyOK(item.key))return false;
   if(item.retry===true){
    const original=first.get(item.word);
    if(original===undefined||r.items[original].key!==item.key||redone.has(item.word)||
      !r.answers[original]||r.answers[original].outcome==='exact')return false;
    redone.add(item.word);
   }else{
    if(item.retry!==undefined||redone.size||first.has(item.word)||first.size>=limit)return false;
    first.set(item.word,i);
   }
   if(i<r.answers.length){
    const a=r.answers[i],record=state.records[item.word];
    if(!validResult(a)||!field(a.typed)||!record||record.key!==item.key||
     (a.outcome==='pass'?a.typed!=='':!/[a-z]/.test(normalize(a.typed)))||
     (item.retry?a.delayed:['outcome','assisted','delayed','switched'].some(k=>record[k]!==a[k])))return false;
   }
  }
  return true;
 }
 return {catalog,listeningCatalog,plan,begin,check,spellingChange,draft,hint,contextHint,answer,advance,stats,repair,finish,summary,due,valid,maxLength};
});
