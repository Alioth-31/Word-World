(function(root, factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else root.WordWorldStudySession = api;
})(typeof window === 'undefined' ? null : window, function() {
    'use strict';
    const statistics = () => ({independent:0, delayed:0, delayedCorrect:0, corrections:0,
        repairRecalled:0, repairMissed:0, skipped:0});
    const phases = ['probe','answer','graded','retry','repairJudge','skillFeedback'];
    const isDue = (record, now) => Date.parse(record?.due) <= now;
    const reviewOrder = (a,b) => Date.parse(a.due)-Date.parse(b.due) ||
        (a.priority??Infinity)-(b.priority??Infinity) || a.id.localeCompare(b.id,'en');

    const recallCounts = () => ({clear:0, effortful:0, missed:0});
    const emptySummary = () => ({v:1, repair:recallCounts(), word:recallCounts(), skill:{correct:0, incorrect:0}});

    function validSummary(summary, results) {
        if (summary?.v !== 1) return false;
        const shape = emptySummary();
        for (const lane of ['word','repair','skill']) {
            for (const key of Object.keys(shape[lane])) {
                const count = summary[lane]?.[key];
                if (!Number.isSafeInteger(count) || count < 0 || count > 12) return false;
            }
        }
        const {word, repair, skill} = summary;
        const recalled = word.clear + word.effortful + skill.correct;
        return repair.clear + repair.effortful === results.repairRecalled &&
            repair.missed === results.repairMissed &&
            results.repairRecalled + results.repairMissed === results.corrections &&
            recalled === results.delayedCorrect &&
            recalled + word.missed + skill.incorrect === results.delayed;
    }

    function recordSummary(summary, event) {
        if (!summary || (event.kind !== 'repair' && (!event.delayed || event.assisted))) return summary;
        const lane = event.kind;
        if (!['repair','word','skill'].includes(lane)) return summary;
        const key = lane === 'skill'
            ? (typeof event.correct === 'boolean' ? (event.correct ? 'correct' : 'incorrect') : null)
            : ({good:'clear',hard:'effortful',again:'missed'})[event.response];
        if (!Object.hasOwn(summary[lane],key)) return summary;
        return {...summary,[lane]:{...summary[lane],[key]:summary[lane][key]+1}};
    }

    function start(lesson, id, now) {
        return {v:1, id, createdAt:new Date(now).toISOString(), lesson, applied:[], wordRatings:{}, results:statistics(), summaryV1:emptySummary(), feedback:null};
    }

    function restore(raw) {
        const lesson = raw?.lesson;
        const saved = raw?.results;
        // Older groups recorded the number of repair attempts without their outcomes.
        const results = saved && saved.repairRecalled === undefined && saved.repairMissed === undefined
            ? {...saved, repairRecalled:0, repairMissed:0} : saved;
        if (raw?.v !== 1 || typeof raw.id !== 'string' || !raw.id || !Number.isFinite(Date.parse(raw.createdAt)) ||
            !Array.isArray(lesson?.tasks) || !lesson.tasks.length || lesson.tasks.length > 12 ||
            !Number.isSafeInteger(lesson.index) || lesson.index < 0 || lesson.index > lesson.tasks.length ||
            !phases.includes(lesson.phase) || !Array.isArray(raw.applied) ||
            raw.applied.some(id => typeof id !== 'string') || raw.applied.length > 12 ||
            Object.keys(statistics()).some(key => !Number.isSafeInteger(results?.[key]) || results[key] < 0) ||
            results.repairRecalled+results.repairMissed>results.corrections) return null;
        const taskIDs=new Set();
        let main=0;
        for(const task of lesson.tasks){
            if(!task || !['word','skill'].includes(task.kind) || typeof task.word!=='string' ||
                typeof task.id!=='string' || taskIDs.has(task.id) || !Number.isSafeInteger(task.contentRevision)) return null;
            const id=task.kind==='word'?'word:'+task.word:'skill:'+task.skillId;
            if(task.id!==id+(task.repair?':repair':'') || (task.repair&&!taskIDs.has(id)) || (!task.repair&&++main>6))return null;
            taskIDs.add(task.id);
        }
        const current=lesson.tasks[lesson.index],phase=lesson.phase;
        const feedbackPhase=phase==='graded'||phase==='skillFeedback';
        if (!current&&lesson.phase!=='probe') return null;
        if (new Set(raw.applied).size!==raw.applied.length || raw.applied.some(id=>!taskIDs.has(id))) return null;
        if (raw.applied.length!==lesson.index+Number(feedbackPhase) ||
            lesson.tasks.slice(0,raw.applied.length).some((task,i)=>task.id!==raw.applied[i]))return null;
        if (current?.kind==='skill' && !['probe','skillFeedback'].includes(phase))return null;
        if (current?.kind==='word' && phase==='skillFeedback')return null;
        if (['retry','repairJudge'].includes(phase) && !current?.repair)return null;
        if (feedbackPhase){
            const expected=current.kind==='skill'?'skill':current.repair?'repair':'word';
            if(raw.feedback?.task!==current.id||raw.feedback.kind!==expected)return null;
            if(expected==='skill'&&typeof raw.feedback.response!=='string'&&!Number.isInteger(raw.feedback.response))return null;
            if(expected!=='skill'&&!['again','hard','good'].includes(raw.feedback.response))return null;
        }
        // Optional recap data never invalidates the saved lesson or its scores.
        const ratings=raw.wordRatings;
        if (!ratings || typeof ratings !== 'object' || Array.isArray(ratings) ||
            Object.entries(ratings).some(([id,rating])=>!raw.applied.includes(id) ||
                !lesson.tasks.some(t=>t.kind==='word' && t.id===id) || !['again','hard','good'].includes(rating))) {
            raw={...raw,wordRatings:{}};
        }
        if (!validSummary(raw.summaryV1,results)) return {...raw, results, summaryV1:null};
        return results===saved ? raw : {...raw, results};
    }

    function advance(active, before, next, event) {
        if (!active || active.lesson !== before) return null;
        const task = before.tasks[before.index];
        if (!event) return {...active, lesson:next, feedback:null};
        if (!task || active.applied.includes(task.id)) return null;
        const results = {...active.results};
        if (event.kind === 'skip') results.skipped++;
        if (event.kind === 'repair') {
            results.corrections++;
            if (event.response === 'again') results.repairMissed++;
            else results.repairRecalled++;
        }
        if (event.kind === 'word' || event.kind === 'skill') {
            results.independent++;
            if (event.delayed) {
                results.delayed++;
                if (event.correct || (event.kind==='word'&&event.response!=='again')) results.delayedCorrect++;
            }
        }
        const feedback=event.kind==='skip'?null:{...event,task:task.id};
        const summaryV1 = recordSummary(active.summaryV1,event);
        const wordRatings = event.kind==='word'||event.kind==='repair'
            ? {...active.wordRatings,[task.id]:event.response} : active.wordRatings;
        return {...active, summaryV1, wordRatings, lesson:next, applied:[...active.applied,task.id], results, feedback};
    }
    return {isDue,reviewOrder,start,restore,advance};
});
