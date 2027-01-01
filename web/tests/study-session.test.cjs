'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('../app/js/study-session.js');
const now = Date.parse('2026-12-16T15:59:59.000Z');
const task = {id:'word:financial',kind:'word',word:'financial',review:true,contentRevision:1};
const create = () => S.start({tasks:[task],index:0,phase:'probe'},'group-1',now);

test('due has an inclusive boundary and ordering uses relevance for equal dates', () => {
    const later = {due:new Date(now+1).toISOString()};
    const due = {due:new Date(now).toISOString()};
    assert.equal(S.isDue(later, now),false);
    assert.equal(S.isDue(due, now),true);
    assert.equal(S.isDue(due, now+1),true);
    const a = {...task, due:due.due, priority:4}, b = {...a,id:'skill:priority',priority:1};
    assert.deepEqual([a,b].sort(S.reviewOrder).map(row=>row.id), [b.id,a.id]);
});

test('immediate recall outcomes survive reload without creating delayed evidence', () => {
    const active = create();
    const open = S.advance(active, active.lesson, {...active.lesson,phase:'answer'});
    const repair = {...task,id:task.id+':repair',repair:true};
    const scored = S.advance(open, open.lesson, {...open.lesson,phase:'graded',tasks:[task,repair]},
        {kind:'word',response:'again',delayed:true});
    assert.equal(scored.applied.length,1);
    assert.deepEqual(scored.results,{independent:1, delayed:1, delayedCorrect:0, corrections:0,
        repairRecalled:0, repairMissed:0, skipped:0});
    assert.equal(S.advance(scored,open.lesson,open.lesson,{kind:'word',response:'again'}),null);
    const restored = S.restore(JSON.parse(JSON.stringify(scored)));
    assert.equal(restored.lesson.phase,'graded');
    assert.equal(restored.feedback.response,'again');
    const next = S.advance(restored, restored.lesson, {...restored.lesson,index:1,phase:'repairJudge'});
    for (const response of ['good','hard','again']) {
        const graded = S.advance(next,next.lesson,{...next.lesson,phase:'graded'},{kind:'repair',response});
        const reloaded = S.restore(JSON.parse(JSON.stringify(graded)));
        assert.deepEqual(reloaded.results,{independent:1, delayed:1, delayedCorrect:0, corrections:1,
            repairRecalled:Number(response!=='again'), repairMissed:Number(response==='again'), skipped:0});
        assert.equal(reloaded.summaryV1.repair[{good:'clear',hard:'effortful',again:'missed'}[response]],1);
        assert.deepEqual(reloaded.summaryV1.word,{clear:0,effortful:0,missed:1});
        assert.deepEqual(reloaded.wordRatings,{[task.id]:'again',[repair.id]:response});
        assert.deepEqual(S.restore({...graded,wordRatings:{'word:other':'hard'}}).wordRatings,{});
        assert.deepEqual(S.restore({...graded,wordRatings:{[task.id]:'invalid'}}).wordRatings,{});
        assert.equal(reloaded.applied.length,2);
        assert.equal(reloaded.feedback.response,response);
        assert.equal(S.advance(reloaded,reloaded.lesson,reloaded.lesson,{kind:'repair',response}),null);
    }
});

test('old completed groups preserve the repair attempt without inventing its outcome', () => {
    const active = create();
    const repair = {...task,id:task.id+':repair',repair:true};
    const older = {...active,lesson:{tasks:[task,repair],index:2,phase:'probe'},applied:[task.id,repair.id],
        results:{independent:1,delayed:1,delayedCorrect:0,corrections:1,skipped:0}};
    const restored = S.restore(older);
    assert.equal(restored.results.corrections,1);
    assert.equal(restored.results.repairRecalled,0);
    assert.equal(restored.results.repairMissed,0);
    assert.equal(S.restore({...restored,results:{...restored.results,repairRecalled:2}}),null);
});

test('unsupported session structures do not become a new queue or emit new evidence', () => {
    const active = create();
    assert.equal(S.restore({...active,v:7}),null);
    assert.equal(S.restore({...active,lesson:{...active.lesson,index:3}}),null);
    assert.equal(S.restore({...active,lesson:{...active.lesson,tasks:[task,task]}}),null);
    assert.equal(S.restore({...active,lesson:{...active.lesson,phase:'repairJudge'}}),null);
    assert.equal(S.restore({...active,applied:[task.id]}),null);
});

test('delayed self-ratings, assisted attempts and scored practice stay separate across reload',()=>{
    const tasks=[task,{...task,word:'abandon',id:'word:abandon'},
        {kind:'skill',word:'account',id:'skill:exam-context-account',skillId:'exam-context-account',contentRevision:1}];
    let active=S.start({tasks,index:0,phase:'probe'},'mixed',now);
    const events=[{kind:'word',response:'hard',delayed:true},
        {kind:'word',response:'good',assisted:true,delayed:false},
        {kind:'skill',response:0,correct:true,delayed:true}];
    for(const event of events){
        const before=active.lesson;
        active=S.restore(JSON.parse(JSON.stringify(S.advance(active,before,{...before,index:before.index+1},event))));
    }
    assert.deepEqual(active.summaryV1.word,{clear:0,effortful:1,missed:0});
    assert.deepEqual(active.summaryV1.skill,{correct:1,incorrect:0});
    for(const summaryV1 of [undefined,{v:1},{...active.summaryV1,word:{clear:0,effortful:2,missed:0}}]){
        const saved=S.restore({...active,summaryV1});
        assert.equal(saved.summaryV1,null);
        assert.deepEqual(saved.results,active.results);
    }
});

test('old groups do not start collecting partial detail after an upgrade',()=>{
    const old=S.restore({...create(),summaryV1:undefined});
    const after=S.advance(old,old.lesson,{...old.lesson,index:1},{kind:'word',response:'good',delayed:true});
    assert.equal(after.summaryV1,null);
    assert.equal(after.results.delayedCorrect,1);
});
