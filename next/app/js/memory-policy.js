/* Evidence-based scheduling heuristics; estimates are not calibrated recall probabilities. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.WordWorldMemoryPolicy=api;})(typeof window==='undefined'?null:window,function(){
'use strict';
const DAY=86400000,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function observations(events,kind,now=Date.now()){
 const seen=new Set(),out=[];for(const e of [...(events||[])].sort((a,b)=>Date.parse(a.at)-Date.parse(b.at))){const at=Date.parse(e.at);if(e.kind!==kind||e.delayed!==true||e.first||e.assisted||!(e.gapMs>=DAY)||!Number.isFinite(at)||at>now||now-at>90*DAY)continue;const k=e.id+'|'+e.day;if(seen.has(k))continue;const ok=kind==='word'?['good','easy'].includes(e.result):e.correct;if(typeof ok!=='boolean')continue;seen.add(k);out.push({...e,ok});}return out;
}
function profile(events,kind,now=Date.now()){
 const rows=observations(events,kind,now),n=rows.length,correct=rows.filter(e=>e.ok).length;
 // Shrink sparse individual data toward a neutral 80% reference; keep channels independent.
 const rate=(correct+8)/(n+10);return {n,correct,rate,factor:n<5?1:clamp(rate/.8,.65,1.15)};
}
function schedule(prev,rating,history={factor:1},now=Date.now(),group=false){
 const gap=now-Date.parse(prev?.lastReviewed),old=Number(prev?.interval)||0,delayed=!!prev&&gap>=DAY,success=['good','easy'].includes(rating),factor=clamp(Number(history.factor)||1,.65,1.15);let interval;
 if(!success)interval=group?DAY:rating==='hard'?DAY/2:60000;
 else if(!prev)interval=DAY;
 else if(!delayed)interval=Math.max(DAY,Number.isFinite(Date.parse(prev.due))?Date.parse(prev.due)-now:0);
 else {const base=Math.max(DAY,old),observed=Math.min(Math.max(DAY,gap),base*1.5),growth=rating==='easy'?2.4:2;interval=clamp(Math.round(Math.max(base,observed)*growth*factor/DAY)*DAY,DAY,90*DAY);}
 // Do not extend an already-established future due date by repeated same-day success.
 if(success&&prev&&!delayed&&old>=DAY&&Date.parse(prev.due)>now)interval=Date.parse(prev.due)-now;
 return {due:new Date(now+interval).toISOString(),interval,attempts:(prev?.attempts||0)+1,lastRating:rating,lastReviewed:new Date(now).toISOString()};
}
const dimensions=[['meaning','语境理解'],['expression','搭配与表达'],['form','词形与拼写']];
function dimension(s){return ['output','corpusUse','contrast'].includes(s?.dimension)||s?.skill==='collocation'?'expression': ['form','family'].includes(s?.dimension)||s?.skill==='spelling'?'form':'meaning';}
function abilityProfile(events,skills,now=Date.now()){
 const byId=new Map(skills.map(s=>[s.id,s])),rows=observations(events,'ability',now);return dimensions.map(([id,label])=>{const data=rows.filter(e=>byId.has(e.id)&&dimension(byId.get(e.id))===id),n=data.length,correct=data.filter(e=>e.ok).length,rate=(correct+4)/(n+5);return {id,label,n,correct,rate,weight:n<3?1:clamp(1+(0.8-rate)*2,.65,1.8)};});
}
function orderSkills(skills,profiles){const by=new Map(profiles.map(p=>[p.id,p]));return skills.map((s,i)=>({s,i,w:by.get(dimension(s))?.weight||1})).sort((a,b)=>b.w-a.w||a.i-b.i).map(x=>x.s);}
function allocation({profiles,eligible,quota,remaining,cost,done=0}){
 const possible=Math.min(eligible.length,Math.max(0,quota),Math.floor(remaining/Math.max(1,cost)));if(!possible)return 0;
 // Reserve a bounded share for eligible skills even without evidence; increase only for supported weakness.
 const weak=profiles.some(p=>p.n>=3&&p.rate<.72),share=weak?.40:.25;return Math.min(possible,Math.max(0,Math.max(1,Math.ceil((quota+done)*share))-done));
}
return {DAY,observations,profile,schedule,dimension,abilityProfile,orderSkills,allocation};});
