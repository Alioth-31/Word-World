'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),T=require('../app/js/context-transfer'),E=require('../app/js/exam-practice');
const D=T.DAY,now=Date.parse('2026-11-29T12:00:00Z'),today=new Date(now).toLocaleDateString('sv-SE');
const first=T.bank[0],second=T.bank[1],stamp=n=>new Date(n).toISOString();
const trained=(at=now-D)=>({lastRating:'good',lastReviewed:stamp(at),due:stamp(now+D),attempts:2,recallModel:{stability:4}});
test('20 held-out passages link to ten existing comprehension skills and differ from training prompts',()=>{assert.equal(T.bank.length,20);assert.equal(new Set(T.bank.map(q=>q.skill)).size,10);assert.equal(new Set(T.bank.map(q=>q.text)).size,20);for(const q of T.bank){const s=E.bank.find(x=>x.id===q.skill);assert.ok(s);assert.ok([...s.variants,s.transfer].every(v=>!q.text.includes(v.prompt)));assert.equal(new Set(q.options).size,4);assert.ok(q.options[q.correct]&&q.explanation);}});
test('only first unseen context is unlocked after successful practice 24 hours ago',()=>{assert.deepEqual(T.ready({[first.skill]:trained(now-D+1)},[],now),[]);assert.deepEqual(T.ready({[first.skill]:trained()},[],now),[first]);assert.deepEqual(T.ready({[first.skill]:{...trained(),lastRating:'again'}},[],now),[]);});
test('first failed diagnostic schedules repair without modifying memory or practice evidence, repeat rejected',()=>{const p=trained(),state={skills:{[first.skill]:p},evidence:[]},old=JSON.stringify(p.recallModel);assert.equal(T.submit(state,first.id,-1,now).correct,false);assert.equal(p.due,stamp(now));assert.equal(JSON.stringify(p.recallModel),old);assert.equal(p.attempts,2);assert.equal(p.lastReviewed,stamp(now-D));assert.deepEqual(state.evidence,[]);assert.equal(T.submit(state,first.id,first.correct,now),null);});
test('second novel context requires seven days, and successful re-practice after a first failure',()=>{const e={id:first.id,correct:false,at:stamp(now-8*D),gapMs:D};assert.deepEqual(T.ready({[first.skill]:trained(now-9*D)},[e],now),[]);assert.deepEqual(T.ready({[first.skill]:trained(now-2*D)},[{...e,at:stamp(now-6*D)}],now),[]);assert.deepEqual(T.ready({[first.skill]:trained(now-2*D)},[e],now),[second]);});
test('daily diagnostics reserve review budget, stop for unfinished group, and cap at three per day',()=>{const records=Object.fromEntries(T.bank.map(q=>[q.skill,trained()])),base={records,attempts:[],now,today,remaining:500,target:1200,debt:0};assert.equal(T.planned(base).length,3);assert.equal(T.planned({...base,debt:460}).length,0);assert.equal(T.planned({...base,unfinished:true}).length,0);const attempts=T.planned(base).map(q=>({id:q.id,correct:true,at:stamp(now),gapMs:D}));assert.equal(T.planned({...base,attempts}).length,0);});
test('first and follow-up outcomes are distinct, malformed and duplicate records ignored',()=>{const a={id:first.id,correct:false,at:stamp(now-8*D),gapMs:D},b={id:second.id,correct:true,at:stamp(now),gapMs:D};const results=[a,{...a,correct:true,at:stamp(now)},b,{...b,id:'bogus'},{...b,at:stamp(now+D)}];assert.deepEqual(T.normalize(results,now),[a,b]);assert.deepEqual(T.profile(results,now)[0],{id:'meaning',total:1,correct:0,follow:1,followCorrect:1});});

test('one diagnostic requires 45 seconds after accounting for outstanding work',()=>{
 const plan={records:{[first.skill]:trained()},attempts:[],now,today,target:900,remaining:45};
 assert.deepEqual(T.planned(plan),[first]);
 assert.deepEqual(T.planned({...plan,remaining:44}),[]);
 assert.deepEqual(T.planned({...plan,debt:1}),[]);
 assert.deepEqual(T.planned({...plan,unfinished:true}),[]);
});
