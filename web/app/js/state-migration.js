/* Preserve raw legacy data separately from the new evidence model. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.WordWorldStateMigration=api;})(typeof window==='undefined'?null:window,function(){
 'use strict';
 const LEGACY_KEY='wordworld_state_v1',KEY='ww-v9-preview';
 const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
 const integer=x=>Number.isSafeInteger(x)&&x>=0?x:0;
 const date=x=>typeof x==='string'&&Number.isFinite(Date.parse(x));
 const day=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&date(x);
 const dict=x=>Object.assign(Object.create(null),plain(x)?x:{});
 const cap=(x,values,fallback)=>values.includes(Number(x))?Number(x):fallback;
 function defaults(){return {schema:1,progress:dict(),skills:dict(),known:dict(),timings:[],daily:dict(),evidence:[],savedWords:[],goal:20,budget:30};}
 function wordIds(values){
  return [...new Set(Array.isArray(values)?values.filter(id=>typeof id==='string'&&id.length>0&&id.length<=180):[])];
 }
 function dailyRecord(r){
  const record={new:integer(r.new),reviews:Math.max(integer(r.new),integer(r.reviews))};
  if(Array.isArray(r.newWords))record.newWords=wordIds(r.newWords).slice(0,record.new);
  return record;
 }
 function newWordsOn(state,when){
  const record=state.daily?.[when];
  const stored=wordIds(record?.newWords).filter(id=>Object.hasOwn(state.progress||{},id));
  const missing=integer(record?.new)-stored.length;
  if(missing<=0)return stored;
  // Older saves carry the count and evidence, but no list. Use their earliest word event.
  const seen=new Set(),selected=new Set(stored),inferred=[];
  for(const event of state.evidence||[]){
   if(event?.kind!=='word'||seen.has(event.id))continue;
   seen.add(event.id);
   if(event.day!==when||event.delayed||selected.has(event.id)||!Object.hasOwn(state.progress||{},event.id))continue;
   inferred.push(event.id);
   if(inferred.length>=missing)break;
  }
  return [...inferred,...stored];
 }
 function validRecord(r){return plain(r)&&date(r.due)&&(!Object.hasOwn(r,'lastReviewed')||date(r.lastReviewed));}
 function sameItem(a,b){return a&&b&&a.word===b.word&&a.skill===b.skill&&JSON.stringify(a.variants)===JSON.stringify(b.variants);}
 function legacy(raw,words,bank,oldBank){
  if(!plain(raw)||raw.schema!==3||!plain(raw.progress)||!plain(raw.prefs))throw Error('旧版存档格式不兼容');
  const out=defaults(),wordIds=new Map(words.map(w=>[w.word==='May'||w.word==='March'?w.word:w.word.toLowerCase(),w.word])),newBank=new Map(bank.map(s=>[s.id,s]));
  const mapId=k=>wordIds.get(k),same=new Set(oldBank.filter(s=>sameItem(s,newBank.get(s.id))).map(s=>s.id));
  for(const [id,r] of Object.entries(raw.progress)){const w=mapId(id);if(w&&validRecord(r))out.progress[w]={...r,attempts:Math.max(1,integer(r.reviews),integer(r.attempts),integer(r.reps))};}
  for(const [id,v] of Object.entries(plain(raw.saved)?raw.saved:{})){const w=mapId(id);if(w&&v===true)out.savedWords.push(w);}
  for(const [id,v] of Object.entries(plain(raw.known)?raw.known:{})){const w=mapId(id);if(w&&v===true&&!Object.hasOwn(out.progress,w))out.known[w]=true;}
  for(const [id,r] of Object.entries(plain(raw.abilities)?raw.abilities:{}))if(same.has(id)&&plain(r)&&validRecord(r.memory)&&integer(r.attempts)>0&&typeof r.lastCorrect==='boolean')out.skills[id]={...r.memory,attempts:r.attempts,correct:Math.min(r.attempts,integer(r.correct)),firstCorrect:r.firstCorrect===true,lastCorrect:r.lastCorrect,lastRating:r.lastCorrect?'good':'again'};
  out.evidence=(Array.isArray(raw.evidence)?raw.evidence:[]).flatMap(e=>{if(!plain(e))return [];if(e.kind==='ability')return same.has(e.id)?[e]:[];const id=mapId(e.id);return id?[{...e,id}]:[];});
  out.timings=Array.isArray(raw.timings)?raw.timings:[];
  for(const [d,r] of Object.entries(plain(raw.daily)?raw.daily:{}))if(day(d)&&plain(r))out.daily[d]=dailyRecord(r);
  out.goal=cap(raw.prefs.goal,[10,15,20,30,40],20);out.budget=cap(raw.prefs.budgetMinutes,[10,20,30,45,60],30);
  // Preserve completed match facts. ID changes only for the original lowercase word keys.
  const task=id=>typeof id==='string'&&id.startsWith('word:')&&mapId(id.slice(5))?'word:'+mapId(id.slice(5)):id;
  const tasks=a=>Array.isArray(a)?a.map(task):[];
  if(plain(raw.football))out.football={kit:raw.football.kit,matches:(Array.isArray(raw.football.matches)?raw.football.matches:[]).filter(plain).map(m=>({...m,reviewTargets:tasks(m.reviewTargets),reviewDone:tasks(m.reviewDone),newDone:tasks(m.newDone),quality:(Array.isArray(m.quality)?m.quality:[]).filter(plain).map(q=>({...q,id:task(q.id)})),timeline:(Array.isArray(m.timeline)?m.timeline:[]).filter(plain).map(q=>({...q,...(q.id?{id:task(q.id)}:{})}))}))};
  out.legacyMigration={at:new Date().toISOString(),words:Object.keys(out.progress).length,skills:Object.keys(out.skills).length,archivedSkills:Object.keys(plain(raw.abilities)?raw.abilities:{}).length-Object.keys(out.skills).length};
  return out;
 }
 function current(raw){
  if(!plain(raw)||raw.schema!==1||!plain(raw.progress)||!plain(raw.skills)||!plain(raw.daily))throw Error('学习存档格式不兼容');
  const out={...defaults(),...raw};
  out.progress=dict(raw.progress);out.skills=dict(raw.skills);out.known=dict(raw.known);out.daily=dict(raw.daily);
  for(const [id,r] of Object.entries(out.progress))if(!validRecord(r))delete out.progress[id];
  for(const [id,r] of Object.entries(out.skills))if(!validRecord(r))delete out.skills[id];
  for(const [d,r] of Object.entries(out.daily))if(!day(d)||!plain(r))delete out.daily[d];else out.daily[d]=dailyRecord(r);
  out.timings=Array.isArray(raw.timings)?raw.timings:[];out.savedWords=Array.isArray(raw.savedWords)?raw.savedWords:[];
  out.goal=cap(raw.goal,[10,15,20,30,40],20);out.budget=cap(raw.budget,[10,20,30,45,60],30);
  return out;
 }
 // Import must reject damaged learning records before the normal migration can
 // discard invalid entries or fill defaults. Existing local-load behavior stays separate.
 function importDate(value){
  const match=typeof value==='string'&&/^(\d{4}-\d{2}-\d{2})(?:T(?:[01]\d|2[0-3]):[0-5]\d(?:[:][0-5]\d(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:?\d{2}))?$/.exec(value);
  if(!match||!date(value))return false;
  const calendar=new Date(match[1]+'T00:00:00.000Z');
  return Number.isFinite(calendar.getTime())&&calendar.toISOString().slice(0,10)===match[1];
 }
 function validateImport(raw,{startup=false}={}){
  if(!plain(raw))throw Error('学习存档格式不兼容');
  const records=(map,path)=>{
   if(!plain(map))throw Error(path+' 格式不兼容');
   for(const [id,record] of Object.entries(map)){
    const label=path+'.'+id;
    if(!plain(record))throw Error(label+' 格式不兼容');
    for(const field of ['due','lastReviewed']){
     if((field==='due'||Object.hasOwn(record,field))&&!importDate(record[field]))throw Error(label+'.'+field+' 日期无效');
    }
    for(const field of ['attempts','reviews','reps','interval']){
     if(Object.hasOwn(record,field)&&(!Number.isFinite(record[field])||record[field]<0))throw Error(label+'.'+field+' 数值无效');
    }
    if(Object.hasOwn(record,'recallModel')){
     const model=record.recallModel;
     if(!plain(model)||model.version!=='fsrs-4.5-ww1'||!Number.isFinite(model.stability)||model.stability<.01||model.stability>36500||!Number.isFinite(model.difficulty)||model.difficulty<1||model.difficulty>10||!importDate(model.anchor)||(model.delayedUpdates!==undefined&&(!Number.isSafeInteger(model.delayedUpdates)||model.delayedUpdates<0)))throw Error(label+'.recallModel 格式不兼容');
    }
   }
  };
  if(raw.schema===1){
   records(raw.progress,'progress');records(raw.skills,'skills');
   if(!startup&&raw.activeSession!=null){
    const sessions=typeof module==='object'&&module.exports?require('./study-session.js'):window.WordWorldStudySession;
    if(!sessions.restore(raw.activeSession))throw Error('activeSession 学习组格式不兼容');
   }
   if(raw.known!==undefined&&!plain(raw.known))throw Error('known 格式不兼容');
   for(const field of ['savedWords','timings','evidence','importedLegacyArchives','importedRawArchives'])if(raw[field]!==undefined&&!Array.isArray(raw[field]))throw Error(field+' 格式不兼容');
   if(raw.savedWords?.some(id=>typeof id!=='string'||!id||id.length>180))throw Error('savedWords 格式不兼容');
   if(raw.importedLegacyArchives?.some(item=>!plain(item)||item.schema!==3))throw Error('importedLegacyArchives 格式不兼容');
   if(raw.importedRawArchives?.some(item=>typeof item!=='string'))throw Error('importedRawArchives 格式不兼容');
  }
  else if(raw.schema===3){
   records(raw.progress,'progress');
   for(const field of ['saved','known'])if(raw[field]!==undefined&&!plain(raw[field]))throw Error(field+' 格式不兼容');
   if(raw.abilities!==undefined){
    if(!plain(raw.abilities))throw Error('abilities 格式不兼容');
    for(const [id,ability] of Object.entries(raw.abilities)){
     if(!plain(ability))throw Error('abilities.'+id+' 格式不兼容');
     if(Object.hasOwn(ability,'memory'))records({[id]:ability.memory},'abilities');
    }
   }
  }else throw Error('学习存档格式不兼容');
  if(raw.evidence!==undefined){
   if(!Array.isArray(raw.evidence)||raw.evidence.length>5000)throw Error('evidence 格式不兼容');
   for(const [index,event] of raw.evidence.entries()){
    const kind=event?.kind,validKind=(kind==='word'&&['again','hard','good','easy'].includes(event.result))||
     (kind==='ability'&&['context','collocation','spelling'].includes(event.skill)&&typeof event.correct==='boolean'&&Number.isSafeInteger(event.variant)&&event.variant>=0)||
     (kind==='diagnostic'&&['unknown','partial','accurate'].includes(event.result))||(kind==='familiar'&&event.result==='known');
    if(!plain(event)||typeof event.id!=='string'||!event.id||event.id.length>180||!day(event.day)||!importDate(event.day)||!importDate(event.at)||!validKind)throw Error('evidence.'+index+' 格式不兼容');
   }
  }
  if(raw.timings!==undefined){
   if(!Array.isArray(raw.timings)||raw.timings.length>4000)throw Error('timings 格式不兼容');
   const kinds=['wordReview','newWord','abilityReview','newAbility','materialReview','diagnostic','repair'];
   for(const [index,timing] of raw.timings.entries())if(!plain(timing)||!kinds.includes(timing.kind)||!day(timing.day)||!importDate(timing.day)||!Number.isFinite(timing.seconds)||timing.seconds<2||timing.seconds>180)throw Error('timings.'+index+' 格式不兼容');
  }
  if(raw.daily!==undefined){
   if(!plain(raw.daily))throw Error('daily 格式不兼容');
   for(const [id,entry] of Object.entries(raw.daily)){
    if(!day(id)||!importDate(id)||!plain(entry))throw Error('daily.'+id+' 格式不兼容');
    for(const field of ['new','reviews'])if(Object.hasOwn(entry,field)&&(!Number.isSafeInteger(entry[field])||entry[field]<0))throw Error('daily.'+id+'.'+field+' 数值无效');
    if(Object.hasOwn(entry,'newWords')&&(!Array.isArray(entry.newWords)||entry.newWords.some(word=>typeof word!=='string'||!word||word.length>180)||new Set(entry.newWords).size!==entry.newWords.length||entry.newWords.length>integer(entry.new)))throw Error('daily.'+id+'.newWords 格式不兼容');
   }
  }
  if(raw.adaptiveDays!==undefined){
   if(!plain(raw.adaptiveDays))throw Error('adaptiveDays 每日计划格式不兼容');
   for(const [id,plan] of Object.entries(raw.adaptiveDays)){
    const path='adaptiveDays.'+id;
    if(!day(id)||!importDate(id)||!plain(plan)||!Number.isFinite(plan.target)||plan.target<0||
       !Number.isSafeInteger(plan.newLimit)||plan.newLimit<0||!plain(plan.assigned))throw Error(path+' 每日计划格式不兼容');
    for(const [key,assignment] of Object.entries(plan.assigned)){
     if(!plain(assignment)||!['new','review'].includes(assignment.mode)||!Number.isSafeInteger(assignment.units)||assignment.units<0||
        (assignment.done!==undefined&&typeof assignment.done!=='boolean'))throw Error(path+'.assigned.'+key+' 语篇安排格式不兼容');
    }
   }
  }
  if(raw.passageTiming!==undefined){
   if(!Array.isArray(raw.passageTiming))throw Error('passageTiming 语篇计时格式不兼容');
   for(const [i,row] of raw.passageTiming.entries()){
    if(!plain(row)||!['new','review'].includes(row.mode)||!Number.isSafeInteger(row.units)||row.units<1||
       !Number.isFinite(row.seconds)||row.seconds<0)throw Error('passageTiming.'+i+' 语篇计时格式不兼容');
   }
  }
  if(raw.roadmapLedger!==undefined){
   if(!plain(raw.roadmapLedger))throw Error('roadmapLedger 计划记录格式不兼容');
   for(const [id,entry] of Object.entries(raw.roadmapLedger)){
    if(!day(id)||!importDate(id)||!plain(entry)||['planned','actual','seconds'].some(field=>
     !Number.isFinite(entry[field])||entry[field]<0))throw Error('roadmapLedger.'+id+' 计划记录格式不兼容');
   }
  }
 }
 function readCurrent(raw,validateExtra){
  const data=JSON.parse(raw);
  validateImport(data,{startup:true});
  validateExtra?.(data);
  return current(data);
 }
 function load(storage,words,bank,oldBank,key=KEY,{persistLegacy=true,validateExtra}={}){
  let raw,old;
  try{
   raw=storage.getItem(key);old=storage.getItem(LEGACY_KEY);
   if(raw!==null)return {state:readCurrent(raw,validateExtra),source:'current'};
   if(old!==null){
    const data=JSON.parse(old);
    validateImport(data,{startup:true});
    const state=legacy(data,words,bank,oldBank);
    if(persistLegacy)storage.setItem(key,JSON.stringify(state));
    return {state,source:'legacy'};
   }
   return {state:defaults(),source:'fresh'};
  }catch(error){return {state:defaults(),source:'error',error:String(error)};}
 }
 function decode(raw,words,bank,oldBank){
  const envelope=plain(raw)&&Object.hasOwn(raw,'format');
  if(envelope&&(raw.format!=='word-world-backup'||raw.version!==1))throw Error('备份文件格式或版本不兼容');
  const payload=envelope?raw.state:raw;
  validateImport(payload);
  if(payload.schema===3)return {state:legacy(payload,words,bank,oldBank),legacy:payload};
  if(envelope&&Object.hasOwn(raw,'legacy')&&(!plain(raw.legacy)||raw.legacy.schema!==3))throw Error('legacy 旧版归档格式不兼容');
  return {state:current(payload),legacy:envelope?raw.legacy??null:null};
 }
 const counts=state=>({words:Object.keys(state?.progress||{}).length,saved:state?.savedWords?.length||0});
 function inspectImport(text,words,bank,oldBank,validateExtra){
  const needBytes=new TextEncoder().encode(text).length;
  if(needBytes>20*1024*1024)return {ok:false,issues:['备份文件超过 20 MiB。'],needBytes};
  let raw;
  try{raw=JSON.parse(text);}catch{return {ok:false,issues:['无法读取备份文件，请检查 JSON 格式。'],needBytes};}
  try{
   const result=decode(raw,words,bank,oldBank);
   validateExtra?.(result.state);
   return {ok:true,...result,summary:counts(result.state),issues:[],needBytes};
  }catch(error){return {ok:false,issues:[error.message],needBytes};}
 }
 function serializeImport(priorRaw,result,validateExtra){
  let next=result.state;
  let prior=null,unreadable=null;
  if(priorRaw!==null){try{prior=JSON.parse(priorRaw);current(prior);validateImport(prior);validateExtra?.(prior);}catch{unreadable=priorRaw;prior=null;}}
  const combine=(...lists)=>{const seen=new Set(),out=[];for(const list of lists)for(const item of list||[]){const id=JSON.stringify(item);if(!seen.has(id)){seen.add(id);out.push(item);}}return out;};
  const archives=combine(Array.isArray(prior?.importedLegacyArchives)?prior.importedLegacyArchives:[],next.importedLegacyArchives,result.legacy?[result.legacy]:[]);
  const rawArchives=combine(Array.isArray(prior?.importedRawArchives)?prior.importedRawArchives:[],next.importedRawArchives,unreadable?[unreadable]:[]);
  if(archives.length||rawArchives.length)next={...next,...(archives.length?{importedLegacyArchives:archives}:{}),...(rawArchives.length?{importedRawArchives:rawArchives}:{})};
  return JSON.stringify(next);
 }
 function writeImport(storage,key,result){storage.setItem(key,serializeImport(storage.getItem(key),result));}
 function encode(state,legacyRaw=null){let legacyData=null;try{const v=JSON.parse(legacyRaw||'null');if(plain(v)&&v.schema===3)legacyData=v;}catch{}if(!legacyData&&Array.isArray(state.importedLegacyArchives))legacyData=state.importedLegacyArchives.at(-1)||null;return {format:'word-world-backup',version:1,exportedAt:new Date().toISOString(),state,...(legacyData?{legacy:legacyData}:{})};}
 return {KEY,LEGACY_KEY,defaults,load,current,readCurrent,legacy,decode,encode,inspectImport,counts,serializeImport,writeImport,sameItem,newWordsOn};
});
