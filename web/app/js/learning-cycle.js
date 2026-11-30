/* Shared read models for the local learning and club workspaces. */
(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./word-topics.js'):root.WordWorldTopics);if(typeof module==='object'&&module.exports)module.exports=api;else root.WordWorldCycle=api;})(typeof window==='undefined'?null:window,function(groups){
 'use strict';
 function topics(words,progress={}){const ids=new Set(words.map(w=>w.word));return groups.filter(g=>g.words.every(id=>ids.has(id))).map(g=>({...g,learned:g.words.filter(id=>Object.hasOwn(progress,id)).length}));}
 function favorites(raw,words){const ids=new Set(words.map(w=>w.word));return [...new Set(Array.isArray(raw)?raw:[])].filter(id=>ids.has(id));}
 function taskSummary(p={},daily={},goal=0){const tasks=Array.isArray(p.tasks)?p.tasks:[],review=tasks.filter(t=>t.review||t.due).length,fresh=tasks.filter(t=>t.kind==='word'&&!t.review&&!t.due).length,usage=tasks.length-review-fresh;return {review,fresh,usage,total:tasks.length,seconds:Math.max(0,Number(p.seconds)||0),progress:goal>0?Math.min(100,Math.max(0,(Number(daily.new)||0)/goal*100)):0};}
 function activity(daily={},today=new Date()){const days=[];for(let i=6;i>=0;i--){const d=new Date(today);d.setDate(d.getDate()-i);const id=d.toLocaleDateString('sv-SE'),r=daily[id]||{},fresh=Math.max(0,Number(r.new)||0),review=Math.max(0,(Number(r.reviews)||0)-fresh);days.push({id,label:d.getDate(),fresh,review,total:fresh+review});}return {days,active:days.filter(d=>d.total>0).length,fresh:days.reduce((s,d)=>s+d.fresh,0),review:days.reduce((s,d)=>s+d.review,0)};}
 // An editable roster is cosmetic. Missing or no longer stable players remain visible as rotation candidates.
 function lineup(raw,cards){const byId=new Map(cards.map(c=>[c.id,c])),seen=new Set();return (Array.isArray(raw)?raw:[]).filter(id=>byId.has(id)&&!seen.has(id)&&seen.add(id)).slice(0,11).map(id=>byId.get(id));}
 function honors(t={}){const c=t.career||{},archive=t.archive||[];return [
  {id:'debut',title:'职业首秀',desc:'完成首场有效比赛',count:c.played||0,target:1},
  {id:'scorer',title:'锋线新星',desc:'累计完成 5 次新词进球',count:c.goals||0,target:5},
  {id:'creator',title:'中场指挥官',desc:'累计完成 5 次复习助攻',count:c.assists||0,target:5},
  {id:'keeper',title:'关键先生',desc:'获得 3 次关键扑救',count:c.saves||0,target:3},
  {id:'season',title:'赛季完赛',desc:'完成一个七场赛季',count:archive.length,target:1},
  {id:'promotion',title:'晋级纪念',desc:'首次晋级',count:archive.filter(a=>a.promoted).length,target:1}
 ].map(a=>({...a,earned:a.count>=a.target}));}
 return {topics,favorites,taskSummary,activity,lineup,honors};
});
