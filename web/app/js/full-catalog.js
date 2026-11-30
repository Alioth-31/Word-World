/* Full dictionary is authoritative; original learning examples are supplementary. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.WordWorldFullCatalog=api;})(typeof window==='undefined'?null:window,function(){
 'use strict';
 function integrate(base,exam,pilot){
  if(!Array.isArray(base)||!Array.isArray(exam?.rows)||!Array.isArray(pilot))throw Error('Missing dictionary assets');
  const ids=new Set(base.map(w=>w.word)),rows=new Map(exam.rows.map(r=>[r[0],r]));
  if(base.length!==5530||ids.size!==base.length||rows.size!==base.length||!base.every(w=>typeof w.word==='string'&&w.word&&typeof w.meaning==='string'&&w.meaning&&w.priority&&rows.has(w.word)))throw Error('Incomplete or mismatched 5,530-entry dictionary');
  if(exam.schema!==1||exam.years?.length!==16||!exam.years.every((y,i)=>y===2010+i)||!exam.rows.every(r=>Array.isArray(r)&&r.length===5&&r.slice(1,4).every(n=>Number.isSafeInteger(n)&&n>=0)&&r[3]<=16&&(r[4]===null||Number.isSafeInteger(r[4])&&r[4]>0)))throw Error('Invalid English I frequency asset');
  const supplements=new Map(pilot.map(w=>[w.word,w]));
  const words=base.map(w=>{const p=supplements.get(w.word);return {...w,...(p?.example&&p.exampleZh?{example:p.example,exampleZh:p.exampleZh,exampleSource:p.exampleSource||'原创学习例句'}:{})};});
  for(const p of pilot)if(!ids.has(p.word)){words.push({...p,priority:{},frequency:undefined});ids.add(p.word);}
  return {words,exam:rows};
 }
 // Prior release used lowercase keys except for the distinct month entries.
 function oldKey(id){return id==='May'||id==='March'?id:id.toLowerCase();}
 function oldIds(words){const ids=new Map();for(const w of words){const k=oldKey(w.word);if(!ids.has(k)||w.word===k)ids.set(k,w.word);}return ids;}
 return {integrate,oldKey,oldIds};
});
