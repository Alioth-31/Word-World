/* Daily workload controller. Parameters are conservative engineering defaults, not a validated ability score. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.WordWorldDailyAdaptive=api;})(typeof window==='undefined'?null:window,function(){
'use strict';
const DAY=86400000,clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),sum=xs=>xs.reduce((a,b)=>a+b,0),median=xs=>{const a=xs.slice().sort((a,b)=>a-b);return a.length?(a[(a.length-1)>>1]+a[a.length>>1])/2:0;};
const validDay=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d));
const recent=(d,today,n=14)=>validDay(d)&&d<today&&Date.parse(today)-Date.parse(d)<=n*DAY;
const positive=n=>Number.isFinite(n)?Math.max(0,n):0;
function history(state,today){
 const times=new Map();for(const e of state.timings||[]){if(!recent(e.day,today)||!Number.isFinite(e.seconds)||e.seconds<2||e.seconds>180)continue;times.set(e.day,(times.get(e.day)||0)+e.seconds);}
 const observed=[...times.values()],rows=Object.entries(state.adaptiveDays||{}).filter(([d,r])=>recent(d,today)&&r&&r.target>0),completion=rows.length?rows.filter(([d,r])=>r.completed===true).length/rows.length:null;
 const seen=new Set(),objective=[],self=[];for(const e of [...(state.evidence||[])].sort((a,b)=>String(a.at).localeCompare(String(b.at)))){if(!recent(e.day,today)||e.delayed!==true||e.assisted||e.first===true||!(e.gapMs>=DAY))continue;const k=e.kind+':'+e.id+':'+e.day;if(seen.has(k))continue;seen.add(k);if(e.kind==='ability'&&typeof e.correct==='boolean')objective.push(Number(e.correct));else if(e.kind==='word'&&['good','easy','hard','again'].includes(e.result))self.push(Number(['good','easy'].includes(e.result)));}
 // A passage's most recent due assessment only; immediate retries never replace it.
 for(const r of Object.values(state.passageGroups?.records||{})){const a=r.assessment;if(!a||!r.first||!recent(String(a.at||'').slice(0,10),today)||Date.parse(a.at)-Date.parse(r.first.at)<DAY||!Number.isInteger(a.correct)||!Number.isInteger(a.total)||a.total<1||a.total>16||a.correct<0||a.correct>a.total)continue;objective.push(...Array(a.correct).fill(1),...Array(a.total-a.correct).fill(0));}
 return {active:observed.length,median:median(observed),planDays:rows.length,completion,objective:{n:objective.length,rate:objective.length?sum(objective)/objective.length:null},self:{n:self.length,rate:self.length?sum(self)/self.length:null}};
}
function create(state,today,cap,wordCap,debt){const h=history(state,today),ceiling=clamp(positive(cap)||30,10,120)*60,limit=clamp(Math.floor(positive(wordCap)||20),1,40);
 // A cold start uses a modest time target, then adapts to observed sustainable active days.
 let target=h.active>=3?clamp(h.median*1.12,Math.min(600,ceiling),ceiling):Math.min(ceiling,1200);
 if(h.planDays>=3&&h.completion<.5)target*=.85;else if(h.planDays>=3&&h.completion>=.8&&h.active>=3)target*=1.1;
 target=Math.round(clamp(target,Math.min(600,ceiling),ceiling)/30)*30;
 const rate=h.objective.n>=5?h.objective.rate:null,self=h.self.n>=5?h.self.rate:null;
 let factor=rate===null?.55:rate<.60?.35:rate<.80?.55:rate<.90?.75:1;
 if(self!==null&&self<.65)factor=Math.min(factor,.5);if(h.planDays>=3&&h.completion<.5)factor*=.8;
 const available=Math.max(0,target-positive(debt)),newLimit=available<120?0:Math.min(limit,Math.max(Math.min(6,limit),Math.floor(limit*factor)),Math.floor(available/55));
 return {target,newLimit,wordCap:limit,budgetCap:ceiling,initialDebt:Math.round(positive(debt)),history:h,assigned:{},linked:0,spent:0,completed:false};
}
function ensure(state,today,cap,wordCap,debt){state.adaptiveDays??={};let p=state.adaptiveDays[today];if(!p||!Number.isFinite(p.target)||!Number.isFinite(p.newLimit)||!p.assigned){p=create(state,today,cap,wordCap,debt);state.adaptiveDays[today]=p;}for(const k of Object.keys(state.adaptiveDays))if(!validDay(k)||Date.parse(today)-Date.parse(k)>90*DAY)delete state.adaptiveDays[k];return p;}
function capacity(p,cap,wordCap,spent,dailyNew,newSkills=0){const target=Math.min(p.target,Math.max(0,cap*60)),newLimit=Math.min(p.newLimit,wordCap),reserved=sum(Object.values(p.assigned).map(a=>a.mode==='new'?positive(a.units):0)),used=Math.max(0,positive(dailyNew)-positive(p.linked))+reserved+positive(newSkills),completed=Math.max(0,positive(dailyNew)-positive(p.linked))+positive(newSkills)+sum(Object.values(p.assigned).filter(a=>a.mode==='new'&&a.done).map(a=>positive(a.units)));return {target,newLimit,used,completed,remaining:Math.max(0,target-spent),newRemaining:Math.max(0,newLimit-used)};}
function mode(g,r,now=Date.now()){return r&&!r.complete?(r.reviewing?'review':r.first?'extra':'new'):!r?'new':r.due&&Date.parse(r.due)<=now?'review':'extra';}
function estimate(g,r,costs,samples=[],now=Date.now()){const m=mode(g,r,now),n=g.cards.length,per=median(samples.filter(x=>x.mode===m&&x.units>0&&x.seconds>=30&&x.seconds<=3600).slice(-20).map(x=>x.seconds/x.units));const defaultCost=n*(m==='review'?costs.diagnostic+8:costs.newWord+costs.diagnostic)+ (g.practiceId?160:90);let cost=per?Math.max(defaultCost*.55,Math.min(defaultCost*1.8,(defaultCost*3+per*n*Math.min(8,samples.filter(x=>x.mode===m).length))/(3+Math.min(8,samples.filter(x=>x.mode===m).length)))):defaultCost;
 if(r&&!r.complete){const done=(r.ratings||[]).filter(x=>typeof x==='boolean').length+(r.answers||[]).filter(x=>typeof x==='boolean').length;const total=n*(m==='review'?1:2);cost*=clamp(1-done/Math.max(1,total)*.8,.20,1);}return Math.ceil(cost);}
function units(g,context,key){return new Set(g.cards.filter(c=>!context[key(c)]).map(key)).size;}
function reviewAllocation(groups,records,baseItems,remaining,costs,samples,now=Date.now()){
 const rows=[...baseItems.map(x=>({...x,kind:'base'})),...groups.filter(g=>records[g.id]?.complete&&Date.parse(records[g.id].due)<=now).map(g=>({kind:'group',id:g.id,group:g,due:records[g.id].due,cost:estimate(g,records[g.id],costs,samples,now)}))].sort((a,b)=>Date.parse(a.due)-Date.parse(b.due)||a.cost-b.cost);
 let left=Math.max(0,remaining);const selected=[];for(const x of rows){if(x.cost>left)continue;selected.push(x);left-=x.cost;}return {selected,groups:selected.filter(x=>x.kind==='group').length,base:selected.filter(x=>x.kind==='base').length,debt:sum(rows.map(x=>x.cost)),left};
}
function select({groups,records,context,key,baseCount,baseDebt,baseItems,baseMin=Infinity,baseNew=false,remaining,newRemaining,costs,samples,now=Date.now()}){
 const unfinished=groups.find(g=>records[g.id]&&!records[g.id].complete);if(unfinished)return {kind:'group',group:unfinished,resume:true,estimate:estimate(unfinished,records[unfinished.id],costs,samples,now)};
 const due=groups.filter(g=>records[g.id]?.complete&&Date.parse(records[g.id].due)<=now).sort((a,b)=>Date.parse(records[a.id].due)-Date.parse(records[b.id].due));
 const groupDebt=sum(due.map(g=>estimate(g,records[g.id],costs,samples,now)));
 if(remaining<=0)return {kind:'done',reason:'budget',groupDebt};
 if(Array.isArray(baseItems)&&(due.length||baseCount)){const a=reviewAllocation(groups,records,baseItems,remaining,costs,samples,now),first=a.selected[0];if(!first)return {kind:'done',reason:'debt',groupDebt};return first.kind==='group'?{kind:'group',group:first.group,review:true,estimate:first.cost,groupDebt}:{kind:'base',review:true,groupDebt};}
 // Due work always precedes introductions; choose a complete, affordable unit rather than overload the day.
 if(due.length){const g=due.find(g=>estimate(g,records[g.id],costs,samples,now)<=remaining);if(g&&(!baseCount||baseDebt+groupDebt<=remaining||baseDebt>remaining))return {kind:'group',group:g,review:true,estimate:estimate(g,records[g.id],costs,samples,now),groupDebt};}
 if(baseCount)return remaining>=baseMin?{kind:'base',review:true,groupDebt}:{kind:'done',reason:'debt',groupDebt};
 if(due.length)return {kind:'done',reason:'debt',groupDebt};
 const fresh=groups.filter(g=>!records[g.id]);const fitting=fresh.filter(g=>units(g,context,key)<=newRemaining&&estimate(g,null,costs,samples,now)<=remaining);const g=fitting[0];
 return g?{kind:'group',group:g,estimate:estimate(g,null,costs,samples,now),groupDebt:0}:baseNew&&newRemaining>0?{kind:'base',review:false,groupDebt:0}:{kind:'done',reason:fresh.length?'quota':'catalog',groupDebt:0};
}
function assign(p,g,r,context,key,now=Date.now()){const m=mode(g,r,now);if(!p.assigned[g.id]&&m!=='extra')p.assigned[g.id]={mode:m,units:m==='new'?units(g,context,key):0,done:false};}
function finish(p,g,r){if(p.assigned[g.id])p.assigned[g.id].done=true;}
return {history,create,ensure,capacity,estimate,units,select,assign,finish,mode,reviewAllocation};});
