/* Workload forecast, separate from memory scheduling. A scenario is not a retention prediction. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.WordWorldRoadmap=api;})(typeof window==='undefined'?null:window,function(){
'use strict';
const DAY=86400000,MAX_DAYS=366,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),num=x=>Number.isFinite(x)?Math.max(0,x):0;
function validDate(d){return typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d+'T00:00:00Z').toISOString().slice(0,10)===d;}
const offset=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/DAY),add=(d,i)=>new Date(Date.parse(d)+i*DAY).toISOString().slice(0,10);
function settings(raw={},today){const date=validDate(raw?.exam)&&offset(today,raw.exam)>=0&&offset(today,raw.exam)<=MAX_DAYS?raw.exam:'';return {exam:date,reserve:[7,14,21,28].includes(raw?.reserve)?raw.reserve:14};}
function dueDay(iso,today){const t=new Date(iso);if(!iso||!Number.isFinite(t.getTime()))return null;return Math.max(0,offset(today,t.toLocaleDateString('sv-SE')));}
function loadCurve(items,today,days,failure){const known=Array(days).fill(0),expected=Array(days).fill(0);for(const item of items){const i=dueDay(item.due,today);if(i===null||i>=days)continue;const cost=num(item.cost);known[i]+=cost;
 // Follow-up times are approximations after the actual next due date. No record is mutated.
 let at=i,step=clamp(Math.ceil(num(item.interval)/DAY)||1,1,30);for(let k=0;k<8;k++){at+=step;if(at>=days)break;expected[at]+=cost*failure;step=Math.min(60,step*2);}
 }return {known,expected};}
// Compare only recorded, comparable plan days; missing days are not fabricated.
function weekly(ledger={},today){
 const rows=Array.from({length:7},(_,i)=>{const day=add(today,i-7),r=ledger[day];return {day,planned:r&&Number.isFinite(r.planned)?num(r.planned):null,actual:r&&Number.isFinite(r.actual)?num(r.actual):null,seconds:r&&Number.isFinite(r.seconds)?num(r.seconds):null};});
 const observed=rows.filter(r=>r.planned!==null&&r.actual!==null),eligible=observed.filter(r=>r.planned>0),planned=eligible.reduce((n,r)=>n+r.planned,0),actual=eligible.reduce((n,r)=>n+Math.min(r.planned,r.actual),0),ratio=planned?actual/planned:null;
 return {rows,days:observed.length,planned:observed.reduce((n,r)=>n+r.planned,0),actual:observed.reduce((n,r)=>n+r.actual,0),seconds:observed.reduce((n,r)=>n+(r.seconds||0),0),ratio, factor:eligible.length>=3&&planned>=12?clamp(ratio,.65,1):1};
}
function recordDay(ledger,today,planned,actual,seconds){
 const old=ledger[today];ledger[today]={planned:old&&Number.isFinite(old.planned)?old.planned:Math.floor(num(planned)),actual:Math.floor(num(actual)),seconds:Math.round(num(seconds))};
 for(const k of Object.keys(ledger))if(!validDate(k)||offset(k,today)>90)delete ledger[k];return ledger[today];
}
function scenario({today,items=[],remaining=0,target=1200,newLimit=10,todayLimit=newLimit,newCost=70,reviewCost=35,rate=null,config={},spent=0,pace=1,minCohort=1}){
 const prefs=settings(config,today),until=prefs.exam?offset(today,prefs.exam):null,horizon=until===null?84:Math.max(1,until),days=Math.max(28,horizon+14),lastNew=until===null?horizon:Math.max(0,until-prefs.reserve),failure=1+(rate===null?.30:clamp(1-rate,0,1)*.8),budget=num(target),future=budget*.9,initialBudget=Math.max(0,budget-num(spent)),nc=Math.max(1,num(newCost)),rc=Math.max(1,num(reviewCost)),stock=Math.floor(num(remaining)),limit=clamp(Math.floor(num(newLimit)),0,40),futureLimit=limit?Math.max(1,Math.floor(limit*clamp(Number.isFinite(pace)?pace:1,.65,1))):0,{known,expected}=loadCurve(items,today,days,failure);
 const lags=[1,3,7,15,31,61,121,241],added=Array(days).fill(0),rows=[];let backlog=0,left=stock,covered=0,completionDay=null,reviewPeak=0;
 // Every simulated cohort must fit the next 14 days, including those beyond the forecast horizon.
 function fits(i,n,carry){for(let j=i;j<Math.min(i+15,days);j++){const cap=j===0?initialBudget:future,lag=j-i,work=known[j]+expected[j]+added[j]+(lag===0?n*nc:lags.includes(lag)?n*rc*failure:0);carry=Math.max(0,carry+work-cap);if(carry>Math.max(30,future*.2))return false;}return carry<=1;}
 for(let i=0;i<days;i++){
  const cap=i===0?initialBudget:future,review=known[i]+expected[i]+added[i]+backlog,available=Math.max(0,cap-review),canNew=i<lastNew&&i<horizon,required=canNew?Math.ceil(left/Math.max(1,lastNew-i)):0;
  // In a dated plan aim for the required pace with 20% schedule slack, not maximum daily load.
  const desired=prefs.exam?Math.max(Math.floor(num(minCohort)),Math.ceil(left/Math.max(1,(lastNew-i)*.8))):Infinity;
  let n=canNew?Math.min(left,i===0?Math.min(limit,Math.floor(num(todayLimit))):futureLimit,Math.floor(available/nc),desired):0;
  while(n>0&&!fits(i,n,backlog))n--;
  if(i<horizon){left-=n;covered+=n;if(left===0&&completionDay===null)completionDay=add(today,i);}
  for(const lag of lags)if(i+lag<days)added[i+lag]+=n*rc*failure;
  const carry=backlog;backlog=Math.max(0,review-cap);reviewPeak=Math.max(reviewPeak,review);
  rows.push({day:add(today,i),known:known[i],projected:expected[i]+added[i],carry,review,new:n,newSeconds:n*nc,budget:cap,overflow:backlog,required,phase:canNew?'build':i<horizon?'consolidate':'after'});
 }
 const window=rows.slice(0,Math.min(14,horizon)),next=rows.slice(0,Math.min(7,horizon));return {prefs,until,horizon,lastNew,safe:rows[0].new,remaining:stock,covered,shortfall:Math.max(0,stock-covered),completionDay,peak:reviewPeak,weekNew:next.reduce((n,r)=>n+r.new,0),weekReview:next.reduce((n,r)=>n+r.known+r.projected,0),window,phase:lastNew>0?'build':'consolidate',failure,hasDebt:rows.slice(0,horizon).some(r=>r.overflow>1),required:lastNew?Math.ceil(stock/lastNew):0,futureLimit,rows:rows.slice(0,horizon)};
}
return {validDate,offset,add,settings,dueDay,loadCurve,scenario,weekly,recordDay};});
