'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),C=require('../app/js/football-collection.js');
const words=['address','issue','account','May','conduct','claim'].map((word,i)=>({word,meaning:'词义',priority:{level:'P0',rank:i+1}})),key=w=>w==='May'?w:w.toLowerCase(),bank=[{id:'sense-address',word:'address'},{id:'collocation-May',word:'May'}];
const day='2026-11-26',m={day,newTarget:4,newDone:['word:address','word:issue','word:account','word:May'],reviewTargets:['word:address','skill:sense-address','skill:collocation-May'],reviewDone:['word:address','skill:sense-address','skill:collocation-May']};
const p=()=>C.packs([m],words,key,bank);
test('completed goals and assists yield one fixed pack each; no duplicate words in a pack',()=>{const a=p();assert.equal(a.length,2);assert.equal(a.find(x=>x.kind==='recruit').words.length,3);assert.equal(a.find(x=>x.kind==='review').poolSize,2);assert.deepEqual(a.find(x=>x.kind==='review').words.sort(),['May','address']);assert.deepEqual(p(),C.packs([{...m,newDone:[...m.newDone].reverse(),reviewDone:[...m.reviewDone].reverse()}],words,key,bank));});
test('partial tasks, zero goals and unknown IDs cannot create a card pack',()=>{assert.deepEqual(C.packs([{...m,newDone:['word:address','word:address'],reviewDone:[]}],words,key,bank),[]);assert.deepEqual(C.packs([{...m,newTarget:0,reviewTargets:[]}],words,key,bank),[]);assert.deepEqual(C.packs([{...m,newTarget:1,newDone:['word:unknown'],reviewTargets:[]}],words,key,bank),[]);});
test('opening is always available for earned packs, idempotent and fixed across storage reloads',()=>{const a=p(),s={enabled:false};assert.equal(C.open(s,a,'unknown'),false);assert.equal(C.open(s,a,a[0].id),true);const reload=JSON.parse(JSON.stringify(s));assert.equal(C.open(reload,a,a[0].id),false);assert.deepEqual(reload.openedPacks,[a[0].id]);});
test('collection deduplicates repeat recruitment and uses live evidence, not pack rarity',()=>{const a=p(),football={enabled:true};a.forEach(x=>C.open(football,a,x.id));const state={football,progress:{address:{due:'2026-11-27T00:00:00Z'}},evidence:[]};const original=JSON.stringify(state);const roster={starter:[{word:'address',successDays:3}],rotation:[{word:'May',failed:true,due:true}]};const result=C.collection({state,packs:a,words,key,roster});assert.equal(new Set(result.map(c=>c.id)).size,result.length);assert.equal(result.find(c=>c.id==='address').group,'starter');assert.equal(result.find(c=>c.id==='May').failed,true);assert.deepEqual(C.recommendedXI(result).map(x=>x.id),['address']);assert.equal(JSON.stringify(state),original);const failed=C.collection({state,packs:a,words,key,roster:{rotation:[{word:'address',failed:true}]}});assert.equal(failed.find(c=>c.id==='address').failed,true);assert.equal(C.recommendedXI(failed).length,0);});
test('old backups with no opened packs start with unclaimed packs and no invented collection',()=>{assert.deepEqual(C.collection({state:{football:{enabled:true}},packs:p(),words,key}),[]);});
test('a review pack may be earned for honest unsuccessful recall; it does not promote the card',()=>{const a=C.packs([{...m,newTarget:0,newDone:[],quality:[{id:'word:address',success:false}]}],words,key,bank),football={enabled:true};assert.equal(a.length,1);C.open(football,a,a[0].id);const cards=C.collection({state:{football},packs:a,words,key,roster:{rotation:[{word:'address',failed:true}]}});assert.equal(cards.find(x=>x.id==='address').failed,true);assert.equal(C.recommendedXI(cards).length,0);});
test('recommended squad is limited to eleven distinct eligible cards, sorted by priority',()=>{const cards=Array.from({length:14},(_,i)=>({id:String(i),rank:14-i,group:'starter',successDays:2}));cards[13].failed=true;const xi=C.recommendedXI(cards);assert.equal(xi.length,11);assert.equal(xi[0].id,'12');assert.ok(xi.every(c=>!c.failed));});
test('unplanned review IDs do not satisfy the frozen target',()=>{assert.deepEqual(C.packs([{...m,newTarget:0,reviewDone:['word:issue','word:account','word:claim']}],words,key,bank),[]);});
test('arrival results distinguish new players from returning ones without mutation',()=>{const cards=[{id:'address'},{id:'issue'}],previous=[cards[0]],pack={words:['address','issue','issue','unknown']};const before=JSON.stringify({cards,previous,pack});const r=C.revealSummary(pack,cards,previous);assert.deepEqual(r.rows.map(c=>[c.id,c.returning]),[['address',true],['issue',false]]);assert.equal(r.newCount,1);assert.equal(r.returnCount,1);assert.equal(JSON.stringify({cards,previous,pack}),before);});
test('curated chemistry separates ownership from stable memory and excludes incomplete catalog groups',()=>{const catalog=['claim','evidence','maintain','address','issue'].map(word=>({word})),cards=[{id:'claim',group:'starter'},{id:'evidence',group:'starter',failed:true}];const r=C.chemistry(cards,catalog);assert.equal(r.length,1);assert.equal(r[0].id,'argument');assert.equal(r[0].collected,2);assert.equal(r[0].stable,1);assert.equal(r[0].members[2].owned,false);});

test('highlight animates only new milestones in the current lesson, with no repeat win or repeated reward',()=>{
 const base={day,closed:false,goal:0,assist:0,home:0,away:1,points:0,saves:0};
 const goal={...base,goal:1,home:1,points:1};
 const win={...goal,assist:1,home:2,points:3,closed:true,saves:1};
 assert.equal(C.matchHighlight(base,base),null);
 assert.deepEqual(C.matchHighlight(base,goal),{kind:'goal',title:'进球！',score:'1 : 1',detail:'新词目标完成',rewards:1});
 const h=C.matchHighlight(goal,win);assert.equal(h.kind,'win');assert.equal(h.rewards,1);assert.match(h.detail,/联赛 \+3 分/);
 assert.equal(C.matchHighlight(win,win),null);assert.equal(C.matchHighlight(null,win),null);
 assert.equal(C.matchHighlight(goal,{...win,day:'2026-11-27'}),null);
 assert.equal(C.matchHighlight(goal,win,[day+':review']).rewards,0);
});
test('a new independent recovery alone is a save and cannot produce a pack',()=>{
 const b={day,closed:false,goal:0,assist:0,home:0,away:1,points:0,saves:0};
 const a={...b,saves:1};assert.equal(C.matchHighlight(b,a).kind,'save');assert.equal(C.matchHighlight(b,a).rewards,0);
});
