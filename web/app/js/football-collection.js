/* Word FC collection: rewards are derived from frozen match records. */
(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./word-topics.js'):root.WordWorldTopics);if(typeof module==='object'&&module.exports)module.exports=api;else root.WordWorldFootballCollection=api;})(typeof window==='undefined'?null:window,function(GROUPS){
 'use strict';
 const PACK_SIZE=3;
 const labels={starter:'首发',rotation:'轮换',academy:'青训',known:'自认熟悉'};
 function hash(value){let h=2166136261;for(let i=0;i<value.length;i++){h^=value.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
 function packs(matches=[],words=[],key=w=>w,bank=[]){
  const catalog=new Map(words.map(w=>[w.id||key(w.word),w]));
  const skillWords=new Map(bank.map(i=>[i.id,key(i.word)]));
  const wordId=id=>typeof id==='string'?(id.startsWith('word:')?id.slice(5):id.startsWith('skill:')?skillWords.get(id.slice(6)):null):null;
  const result=[];
  for(const m of matches){
   for(const [kind,target,done] of [['recruit',m.newTarget,m.newDone],['review',m.reviewTargets?.length,m.reviewDone]]){
    if(!Number.isInteger(target)||target<=0||!Array.isArray(done))continue;
    const tasks=[...new Set(done.filter(id=>typeof id==='string'&&(kind==='recruit'?(id.startsWith('word:')||m.path?.mode==='recruit'&&id===m.path.id):m.reviewTargets.includes(id))))];
    if(tasks.length<target)continue;
    const id=m.day+':'+kind;
    const ids=[...new Set(tasks.flatMap(t=>m.path?.id===t&&m.path.mode===kind?(m.path.cards||[]):[wordId(t)]).filter(w=>catalog.has(w)))];
    ids.sort((a,b)=>hash(id+'|'+a)-hash(id+'|'+b)||(a<b?-1:a>b?1:0));
    if(ids.length)result.push({id,day:m.day,kind,words:ids.slice(0,PACK_SIZE),poolSize:ids.length});
   }
  }
  return result.sort((a,b)=>b.day.localeCompare(a.day)||a.kind.localeCompare(b.kind));
 }
 function open(state,available,id){
  if(!available.some(p=>p.id===id))return false;
  state.openedPacks??=[];
  if(state.openedPacks.includes(id))return false;
  state.openedPacks.push(id);return true;
 }
 function collection({state={},packs=[],words=[],key=w=>w,roster={}}={}){
  const catalog=new Map(words.map(w=>[w.id||key(w.word),w])),groups=new Map(),owned=new Map(),opened=new Set(state.football?.openedPacks||[]);
  for(const [group,rows] of Object.entries(roster))for(const w of rows)groups.set(w.id||key(w.word),{...w,group});
  for(const p of packs){if(!opened.has(p.id))continue;for(const id of p.words){const w=catalog.get(id);if(!w)continue;const prev=owned.get(id);if(prev){prev.appearances++;if(p.day<prev.joined)prev.joined=p.day;continue;}
    const r=groups.get(id),record=state.progress&&Object.hasOwn(state.progress,id)?state.progress[id]:null;
    owned.set(id,{id,word:w.word,meaning:w.meaning||'',tier:w.priority?.level||'',rank:w.priority?.rank??Number.MAX_SAFE_INTEGER,group:r?.group||'academy',failed:!!r?.failed,due:!!r?.due,dueAt:r?.dueAt||record?.due||null,successDays:r?.successDays||0,joined:p.day,appearances:1});
  }}
  return [...owned.values()].sort((a,b)=>Number(b.failed)-Number(a.failed)||Number(b.due)-Number(a.due)||a.rank-b.rank||(a.id<b.id?-1:a.id>b.id?1:0));
 }
 function recommendedXI(cards=[]){return cards.filter(c=>c.group==='starter'&&!c.failed).sort((a,b)=>a.rank-b.rank||b.successDays-a.successDays||(a.id<b.id?-1:a.id>b.id?1:0)).slice(0,11);}
 // Curated learning relationships, not inferred from spelling or a fictional chemistry score.
 function chemistry(cards=[],words=[],key=w=>w){
  const catalog=new Map(words.map(w=>[w.id||key(w.word),w])),owned=new Map(cards.map(w=>[w.id,w]));
  return GROUPS.filter(g=>g.words.every(w=>catalog.has(key(w)))).map(g=>{
   const members=g.words.map(w=>{const id=key(w),c=owned.get(id);return {id,word:catalog.get(id).word,owned:!!c,stable:!!c&&c.group==='starter'&&!c.failed};});
   return {...g,members,collected:members.filter(w=>w.owned).length,stable:members.filter(w=>w.stable).length};
  }).sort((a,b)=>b.collected-a.collected||b.stable-a.stable||a.id.localeCompare(b.id));
 }
 function revealSummary(pack,cards,previous=[]){
  const prior=new Set(previous.map(c=>c.id)),byId=new Map(cards.map(c=>[c.id,c]));
  const rows=[...new Set(pack?.words||[])].map(id=>byId.get(id)).filter(Boolean).map(c=>({...c,returning:prior.has(c.id)}));
  return {rows,newCount:rows.filter(c=>!c.returning).length,returnCount:rows.filter(c=>c.returning).length};
 }
 // Compare the frozen match state at lesson start and finish; only new milestones animate.
 function matchSnapshot(match,F){
  if(!match)return null;
  const v=F.score(match),q=F.moments(match);
  return {day:match.day,closed:!!match.closed,goal:v.goal,assist:v.assist,home:v.home,away:v.away,points:v.points,saves:q.saves};
 }
 function matchHighlight(before,after,opened=[]){
  if(!before||!after||before.day!==after.day||before.closed)return null;
  const goal=after.goal>before.goal,assist=after.assist>before.assist,saves=Math.max(0,after.saves-before.saves),win=after.closed&&!before.closed&&after.points===3;
  if(!goal&&!assist&&!saves&&!win)return null;
  const claimed=new Set(opened),rewards=[goal&&!claimed.has(after.day+':recruit'),assist&&!claimed.has(after.day+':review')].filter(Boolean).length;
  return {kind:win?'win':goal?'goal':assist?'assist':'save',title:win?'终场胜利':goal?'进球！':assist?'助攻成功':'关键扑救',score:after.home+' : '+after.away,detail:[goal?'新词目标完成':'',assist?'到期复习目标完成':'',saves?'关键扑救 × '+saves:'',win?'联赛 +3 分':''].filter(Boolean).join(' · '),rewards};
 }
 return {PACK_SIZE,labels,packs,open,collection,recommendedXI,chemistry,revealSummary,matchSnapshot,matchHighlight};
});
