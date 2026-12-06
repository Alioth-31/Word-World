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
 function load(storage,words,bank,oldBank,key=KEY){
  let raw,old;
  try{raw=storage.getItem(key);old=storage.getItem(LEGACY_KEY);if(raw)return {state:current(JSON.parse(raw)),source:'current'};
   if(old){const state=legacy(JSON.parse(old),words,bank,oldBank);storage.setItem(key,JSON.stringify(state));return {state,source:'legacy'};}
   return {state:defaults(),source:'fresh'};
  }catch(error){return {state:defaults(),source:'error',error:String(error)};}
 }
 function decode(raw,words,bank,oldBank){const payload=plain(raw)&&raw.format==='word-world-backup'&&raw.version===1?raw.state:raw;if(payload?.schema===3)return {state:legacy(payload,words,bank,oldBank),legacy:payload};const state=current(payload);const archive=plain(raw?.legacy)&&raw.legacy.schema===3?raw.legacy:null;return {state,legacy:archive};}
 function encode(state,legacyRaw=null){let legacyData=null;try{const v=JSON.parse(legacyRaw||'null');if(plain(v)&&v.schema===3)legacyData=v;}catch{}return {format:'word-world-backup',version:1,exportedAt:new Date().toISOString(),state,...(legacyData?{legacy:legacyData}:{})};}
 return {KEY,LEGACY_KEY,defaults,load,current,legacy,decode,encode,sameItem,newWordsOn};
});
