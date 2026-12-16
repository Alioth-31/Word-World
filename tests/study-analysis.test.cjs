'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),A=require('../app/js/study-analysis.js');
const words=[{word:'account',priority:{level:'P0',rank:50}},{word:'issue',priority:{level:'P0',rank:1}},{word:'fine',priority:{level:'P1',rank:1430}},{word:'May',priority:{level:'P2',rank:3000}}],bank=[{id:'a-explain',word:'account',skill:'context'},{id:'a-ratio',word:'account',skill:'context'},{id:'a-coll',word:'account',skill:'collocation'},{id:'f-spell',word:'fine',skill:'spelling'}];
const now=new Date('2026-11-26T10:00:00Z'),base={words,bank,now,today:'2026-11-26',exam:w=>({years:w.word==='account'?7:1}),isPolysemy:w=>w==='account'};
const word=(id,result,day='2026-11-25',extra={})=>({kind:'word',id,result,day,at:day+'T05:00:00Z',delayed:true,assisted:false,...extra});
const ability=(id,correct,day='2026-11-25',extra={})=>({kind:'ability',id,correct,day,at:day+'T05:00:00Z',delayed:true,first:false,...extra});
test('empty history has no inferred mastery or recall percentage',()=>{const s=A.summarize(base);assert.equal(s.studied,0);assert.equal(s.recall.total,0);assert.equal(A.pct(0,0),null);assert.equal(s.suggestion.action,'study');assert.equal(s.days.length,7);assert.equal(s.totals.active,0)});
test('learned and self-reported known words are mutually exclusive; unknown IDs not counted',()=>{const s=A.summarize({...base,state:{progress:{account:{},alien:{}},known:{account:true,issue:true,may:true,May:true}}});assert.equal(s.studied,1);assert.equal(s.known,2);assert.equal(s.groups[0].studied,1);assert.equal(s.recurring.studied,1)});
test('due items counted independently across words and usages',()=>{const s=A.summarize({...base,state:{progress:{account:{due:'2026-11-25',lastRating:'again'}},abilities:{'a-explain':{memory:{due:'2026-11-26'},lastCorrect:false},'a-ratio':{memory:{due:'2026-12-01'},lastCorrect:true}}}});assert.equal(s.due,2);assert.equal(s.usage.studied,2);assert.equal(s.polysemy.studied,2);assert.equal(s.suggestion.action,'review');assert.deepEqual(s.needs,['account'])});
test('old preview skill state and current production ability state both work',()=>{const s=A.summarize({...base,state:{skills:{'a-explain':{due:'2027-01-01',lastRating:'again'}}}});assert.equal(s.usage.weak,1);assert.equal(s.suggestion.action,'weak');assert.deepEqual(s.needs,['account'])});
test('latest independent delayed observation per word; assisted and first/immediate work excluded',()=>{const s=A.summarize({...base,state:{evidence:[word('account','again','2026-11-24'),word('account','hard'),word('issue','good','2026-11-25',{assisted:true}),word('fine','good','2026-11-25',{delayed:false}),word('May','again','2026-10-26'),word('unknown','good'),word('account','again','2026-11-27')]}});assert.deepEqual(s.recall,{total:1,correct:1})});
test('objective delayed usage metrics exclude initial answers and spelling; distinct targets not merged',()=>{const s=A.summarize({...base,state:{evidence:[ability('a-explain',false,'2026-11-24'),ability('a-explain',true),ability('a-ratio',false),ability('a-coll',true,'2026-11-25',{first:true}),ability('f-spell',true)]}});assert.deepEqual(s.usageRecall,{total:2,correct:1});assert.deepEqual(s.skills[2].delayed,{total:1,correct:1});assert.equal(s.totals.usage,5)});
test('daily new/actual review counts separated and usage-only days count as active',()=>{const state={daily:{'2026-11-26':{new:5,reviews:9},'2026-11-25':{new:2,reviews:1},'2026-11-19':{new:7,reviews:20}},evidence:[ability('a-explain',true,'2026-11-24')]};const s=A.summarize({...base,state});assert.deepEqual(s.totals,{fresh:7,reviews:4,usage:1,active:3});const m=A.summarize({...base,state,period:30});assert.equal(m.totals.fresh,14);assert.equal(m.days.length,30);assert.equal(m.totals.reviews,17)});
test('latest valid delayed event selected by timestamp, not storage order',()=>{const s=A.summarize({...base,state:{evidence:[word('account','good','2026-11-25'),word('account','again','2026-11-20')]}});assert.deepEqual(s.recall,{total:1,correct:1})});
test('bad or future dates and unsupported IDs cannot inflate evidence or activity',()=>{const s=A.summarize({...base,state:{evidence:[ability('unknown',true),word('account','good','broken'),ability('a-ratio',true,'2026-11-27'),ability('a-ratio',true,'2026-11-26',{at:'2026-11-26T20:00:00Z'})]}});assert.equal(s.totals.usage,0);assert.equal(s.usageRecall.total,0)});
test('comparison uses a non-overlapping preceding period and never invents a prior baseline',()=>{const s=A.summarize({...base,state:{daily:{'2026-11-26':{new:3,reviews:7},'2026-11-19':{new:5,reviews:11}}}});assert.deepEqual(s.previous,{fresh:5,reviews:6,usage:0,active:1});assert.equal(A.summarize(base).previous,null);assert.deepEqual(s.totals,{fresh:3,reviews:4,usage:0,active:1})});
test('weak list groups word and usage errors by lexeme, distinguishes due from not due and orders by due then importance',()=>{const s=A.summarize({...base,state:{progress:{account:{due:'2026-12-01',lastRating:'again'},issue:{due:'2026-12-01',lastRating:'again'},fine:{due:'2026-11-25',lastRating:'again'}},abilities:{'a-explain':{memory:{due:'2026-11-25'},lastCorrect:false},'a-ratio':{memory:{due:'2026-12-01'},lastCorrect:false}}}});assert.deepEqual(s.weakDetails.map(w=>w.word),['account','fine','issue']);assert.equal(s.weakDetails[0].forgot,true);assert.equal(s.weakDetails[0].usages.length,2);assert.equal(s.weakDetails[0].due,true);assert.equal(s.weakDetails[2].due,false);assert.equal(s.weakDetails.length,3)});
test('weak details include all distinct words rather than limiting to legacy five suggestions',()=>{const many=Array.from({length:13},(_,i)=>({word:'w'+i,priority:{rank:i,level:'P0'}})),state={progress:Object.fromEntries(many.map(w=>[w.word,{lastRating:'again'}]))};const s=A.summarize({...base,words:many,bank:[],state});assert.equal(s.weakDetails.length,13);assert.equal(s.needs.length,5)});
test('repeated difficulty requires distinct delayed failure days and currently unresolved failure',()=>{const s=A.summarize({...base,state:{progress:{account:{lastRating:'again'},issue:{lastRating:'good'},fine:{lastRating:'again'}},evidence:[word('account','again','2026-11-24'),word('account','again','2026-11-25'),word('issue','again','2026-11-24'),word('issue','again','2026-11-25'),word('fine','again'),word('fine','again','2026-11-25',{at:'2026-11-25T06:00:00Z'}),word('fine','again','2026-11-23',{delayed:false})]}});assert.equal(s.recurrent,1);assert.equal(s.weakDetails[0].word,'account');assert.equal(s.weakDetails[0].repeatDays,2);assert.equal(s.weakDetails[1].repeatDays,1)});
test('focused tasks contain only currently wrong AND due targets, including separate senses, not early or unrelated tasks',()=>{const s=A.summarize({...base,state:{progress:{account:{lastRating:'again',due:'2026-11-25'},issue:{lastRating:'good',due:'2026-11-25'},fine:{lastRating:'again',due:'2026-11-29'}},abilities:{'a-explain':{memory:{due:'2026-11-25'},lastCorrect:false},'a-ratio':{memory:{due:'2026-11-29'},lastCorrect:false},'a-coll':{memory:{due:'2026-11-25'},lastCorrect:true},'f-spell':{memory:{due:'2026-11-25'},lastCorrect:true}}}});assert.deepEqual(s.weakTasks.map(t=>t.id),['word:account','skill:a-explain']);assert.equal(s.weakDetails.find(w=>w.word==='fine').due,false);assert.equal(s.due,5)});
test('elapsed interval bins use newest measured independent word event only; never infer old missing intervals',()=>{const day=86400000,s=A.summarize({...base,state:{evidence:[word('account','again','2026-11-24',{gapMs:day}),word('account','good','2026-11-25',{gapMs:4*day}),word('issue','again','2026-11-25',{gapMs:8*day}),word('fine','good'),word('May','good','2026-11-25',{gapMs:day,assisted:true})]}});assert.deepEqual(s.intervals.map(x=>[x.total,x.correct]),[[0,0],[1,1],[1,0]])});
for (const [zone, bins, nextMidnight] of [
    ['UTC', [[1,0],[1,0],[1,1]], '2026-11-27T00:00:00.000Z'],
    ['Asia/Shanghai', [[1,0],[0,0],[2,1]], '2026-11-26T16:00:00.000Z'],
]) {
    test(`current workload follows local calendar dates in ${zone}`, () => {
        const originalTZ = process.env.TZ;
        process.env.TZ = zone;
        try {
            const state = {
                progress:{
                    account:{due:'2026-11-25T10:00:00Z'},
                    issue:{due:'2026-11-26T20:00:00Z'},
                    fine:{due:'2026-11-27T10:00:00Z'},
                    May:{due:'broken'},
                },
                abilities:{
                    'a-explain':{memory:{due:'2026-11-27T10:00:00Z'}},
                    'a-ratio':{memory:{due:'2027-01-01T00:00:00Z'}},
                },
            };
            const input = {words,bank,now};
            const {workload} = A.summarize({...input,state});
            assert.deepEqual(workload.slice(0,3).map(day=>[day.words,day.usages]),bins);
            assert.equal(workload.reduce((sum,day)=>sum+day.words+day.usages,0),4);

            const beforeMidnight = new Date(Date.parse(nextMidnight)-1).toISOString();
            const {workload:boundary} = A.summarize({...input,state:{
                progress:{account:{due:beforeMidnight}},
                abilities:{'a-explain':{memory:{due:nextMidnight}}},
            }});
            assert.deepEqual(boundary.slice(0,3).map(day=>[day.words,day.usages]),[[0,0],[1,0],[0,1]]);
        } finally {
            if (originalTZ === undefined) delete process.env.TZ;
            else process.env.TZ = originalTZ;
        }
    });
}
