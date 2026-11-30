/* FSRS-4.5 long-term equations, with Word World learning-step and migration policy.
   https://github.com/open-spaced-repetition/awesome-fsrs/wiki/The-Algorithm */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.WordWorldRecallModel=api;})(typeof window==='undefined'?null:window,function(){
'use strict';
const DAY=86400000,VERSION='fsrs-4.5-ww1',RETENTION=.9,FACTOR=19/81;
const W=[.4872,1.4003,3.7145,13.8206,5.1618,1.2298,.8975,.031,1.6474,.1367,1.0461,2.1072,.0793,.3246,1.587,.2272,2.8755];
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const grades={again:1,hard:2,good:3,easy:4};
const initialDifficulty=g=>clamp(W[4]-(g-3)*W[5],1,10);
function recall(days,stability){return Math.pow(1+FACTOR*Math.max(0,days)/Math.max(.01,stability),-.5);}
function interval(stability,retention=RETENTION){return stability/FACTOR*(Math.pow(clamp(retention,.7,.99),-2)-1);}
function valid(m){return m?.version===VERSION&&Number.isFinite(m.stability)&&m.stability>=.01&&m.stability<=36500&&Number.isFinite(m.difficulty)&&m.difficulty>=1&&m.difficulty<=10&&Number.isFinite(Date.parse(m.anchor));}
function initial(g,now,origin='new'){return {version:VERSION,stability:W[g-1],difficulty:initialDifficulty(g),anchor:new Date(now).toISOString(),origin,delayedUpdates:0};}
// A legacy interval is only a starting proxy; keep the original due date until a real review.
function migrate(prev,now){if(valid(prev?.recallModel)&&Date.parse(prev.recallModel.anchor)<=now)return {...prev.recallModel};if(!prev)return null;const last=Date.parse(prev.lastReviewed),g=grades[prev.lastRating]||3,m=initial(g,Number.isFinite(last)&&last<=now?last:now,'legacy');if(Number.isFinite(prev.interval)&&prev.interval>=DAY)m.stability=clamp(prev.interval/DAY,.1,90);return m;}
function update(m,g,elapsed){const s=m.stability,d=m.difficulty,r=recall(elapsed,s);const growth=Math.exp(W[8])*(11-d)*Math.pow(s,-W[9])*Math.expm1(W[10]*(1-r))*(g===2?W[15]:1)*(g===4?W[16]:1);const lapse=W[11]*Math.pow(d,-W[12])*Math.expm1(W[13]*Math.log1p(s))*Math.exp(W[14]*(1-r));return {...m,stability:clamp(g===1?Math.min(s,lapse):s*(1+growth),.01,36500),difficulty:clamp(W[7]*initialDifficulty(3)+(1-W[7])*(d-W[6]*(g-3)),1,10)};}
function schedule(prev,rating,now=Date.now()){
 const g=grades[rating]||1,previous=migrate(prev,now),last=Date.parse(prev?.lastReviewed),elapsed=Number.isFinite(last)?Math.max(0,(now-last)/DAY):0,delayed=!!previous&&elapsed>=1;
 let model=previous||initial(g,now),wait;
 if(delayed){model=update(model,g,elapsed);model.delayedUpdates=(Number.isSafeInteger(model.delayedUpdates)?model.delayedUpdates:0)+1;}
 else if(previous&&g===1&&prev.lastRating!=='again')model=update(model,g,elapsed);
 // Same-day successes cannot increase stability or extend a future interval.
 if(g===1)wait=60000;
 else if(!previous||prev.lastRating==='again'&&!delayed)wait=g===2?DAY/2:DAY;
 else if(!delayed){const due=Date.parse(prev.due);wait=Number.isFinite(due)&&due>now?due-now:(g===2?DAY/2:DAY);}
 else wait=clamp(Math.round(interval(model.stability)),1,90)*DAY;
 model.anchor=new Date(now).toISOString();
 return {due:new Date(now+wait).toISOString(),interval:wait,attempts:(Number(prev?.attempts)||0)+1,lastRating:rating,lastReviewed:model.anchor,recallModel:model};
}
function estimate(record,now=Date.now()){const m=record?.recallModel;if(!valid(m)||Date.parse(m.anchor)>now)return null;return recall((now-Date.parse(m.anchor))/DAY,m.stability);}
function summary(records,now=Date.now()){const values=records.map(r=>estimate(r,now)).filter(x=>x!==null);return {modeled:values.length,total:records.length,belowTarget:values.filter(x=>x<RETENTION).length};}
return {VERSION,DAY,RETENTION,recall,interval,valid,migrate,update,schedule,estimate,summary};
});
