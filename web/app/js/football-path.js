/* Football is a projection of the learning path; it owns neither a question bank nor a review schedule. */
(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./study-path.js'):root.WordWorldStudyPath);if(typeof module==='object'&&module.exports)module.exports=api;else root.WordWorldFootballPath=api;})(typeof window==='undefined'?null:window,function(Path){
'use strict';
const id=g=>'passage:'+g.id, cardId=c=>'ctx:'+Path.key(c), DAY=86400000;
function objective(g,r,now=Date.now()){
 if(!g||!Array.isArray(g.cards)||!g.cards.length||g.custom)return null;
 const mode=!r?.first?'recruit':r.reviewing&&!r.complete||r.complete&&Number.isFinite(Date.parse(r.due))&&Date.parse(r.due)<=now?'review':null;
 if(!mode)return null;
 return {id:id(g),title:g.title,mode,cards:[...new Set(g.cards.map(cardId))]};
}
function normalize(p){if(!p||typeof p.id!=='string'||!/^passage:[\w-]{1,100}$/.test(p.id)||!['recruit','review'].includes(p.mode)||typeof p.title!=='string')return null;const cards=[...new Set((Array.isArray(p.cards)?p.cards:[]).filter(x=>typeof x==='string'&&x.startsWith('ctx:')&&x.length<=400))].slice(0,16);return cards.length?{id:p.id,title:p.title.slice(0,100),mode:p.mode,cards}:null;}
function catalog(groups){const out=new Map();for(const g of groups.filter(x=>!x.custom))for(const c of g.cards){const id=cardId(c);if(!out.has(id))out.set(id,{id,word:c.term,meaning:c.meaning,contextKey:Path.key(c),base:c.base||c.term,groupIds:[g.id],priority:{level:'语篇',rank:100000}});else if(!out.get(id).groupIds.includes(g.id))out.get(id).groupIds.push(g.id);}return [...out.values()];}
function player(w,state,now=Date.now()){
 const p=state.contextUnits?.[w.contextKey],history=p?.delayedSuccesses||[],stable=p?.correct===true&&history.length>=2&&history.some(e=>e.gap>=7*DAY);
 const dates=w.groupIds.map(id=>state.passageGroups?.records?.[id]?.due).filter(d=>Number.isFinite(Date.parse(d))).sort((a,b)=>Date.parse(a)-Date.parse(b));
 return {id:w.id,word:w.word,meaning:w.meaning,tier:'语篇',rank:w.priority.rank,group:p?(stable?'starter':'rotation'):'academy',due:dates.some(d=>Date.parse(d)<=now),dueAt:dates[0]||null,failed:p?.correct===false,successDays:history.length};
}
function eligibleCompletion(path,g,r){return !!path&&path.id===id(g)&&r.complete===true&&r.last?.total===g.cards.length&&g.cards.every((_,i)=>typeof r.answers[i]==='boolean')&&(path.mode==='review'?r.reviewing===true:!!r.first);}
return {id,cardId,objective,normalize,catalog,player,eligibleCompletion};
});
