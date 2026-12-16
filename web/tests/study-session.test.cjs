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

test('one original score and one immediate correction survive reload without creating delayed evidence', () => {
    const active = create();
    const open = S.advance(active, active.lesson, {...active.lesson,phase:'answer'});
    const repair = {...task,id:task.id+':repair',repair:true};
    const scored = S.advance(open, open.lesson, {...open.lesson,phase:'graded',tasks:[task,repair]},
        {kind:'word',response:'again',delayed:true});
    assert.equal(scored.applied.length,1);
    assert.deepEqual(scored.results,{independent:1, delayed:1, delayedCorrect:0, corrections:0, skipped:0});
    assert.equal(S.advance(scored,open.lesson,open.lesson,{kind:'word',response:'again'}),null);
    const restored = S.restore(JSON.parse(JSON.stringify(scored)));
    assert.equal(restored.lesson.phase,'graded');
    assert.equal(restored.feedback.response,'again');
    const next = S.advance(restored, restored.lesson, {...restored.lesson,index:1,phase:'repairJudge'});
    const fixed = S.advance(next,next.lesson,{...next.lesson,phase:'graded'},{kind:'repair',response:'good'});
    assert.equal(fixed.results.corrections,1);
    assert.equal(fixed.results.delayed,1);
    assert.equal(fixed.applied.length,2);
    assert.equal(S.advance(fixed,fixed.lesson,fixed.lesson,{kind:'repair',response:'good'}),null);
});

test('unsupported session structures do not become a new queue or emit new evidence', () => {
    const active = create();
    assert.equal(S.restore({...active,v:7}),null);
    assert.equal(S.restore({...active,lesson:{...active.lesson,index:3}}),null);
    assert.equal(S.restore({...active,lesson:{...active.lesson,tasks:[task,task]}}),null);
    assert.equal(S.restore({...active,lesson:{...active.lesson,phase:'repairJudge'}}),null);
    assert.equal(S.restore({...active,applied:[task.id]}),null);
});
