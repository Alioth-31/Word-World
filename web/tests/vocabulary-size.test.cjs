'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const V = require('../app/js/vocabulary-size.js');

const fixed = () => .25;
const now = new Date('2026-11-30T00:00:00Z');
const snapshot = state => JSON.parse(JSON.stringify(state));
const bank = new Map(V.bank.map(item => [item.word, item]));

function formal(mode = 'quick') {
  const session = V.create(mode, [], fixed, now);
  assert.equal(V.skipPlacement(session), true);
  return session;
}

function finish(mode, choose) {
  const session = formal(mode);
  for (let i = 0; V.question(session) && i < V.limits[mode].max; i++) {
    assert.ok(V.answer(session, choose(V.question(session), session.items[session.cursor])));
  }
  const result = V.score(session, now);
  assert.ok(result);
  return { session, result };
}

test('each frequency band has ten distinct word families with four distinct choices', () => {
  assert.equal(new Set(V.bank.map(item => item.word)).size, 200);
  for (let band = 1; band <= 20; band++) assert.equal(V.bank.filter(item => item.band === band).length, 10);
  assert.ok(V.bank.every(item => new Set(item.options).size === 4));
});

test('exam references retain gaps and overlapping cohorts instead of estimating personal scores', () => {
  const exams = V.examReferences([6200, 6800]);
  assert.deepEqual(exams.map(exam => exam.id), ['cet4', 'cet6', 'english-i', 'ielts']);
  assert.deepEqual(exams[0].study.rows.filter(row => row.overlaps).map(row => row.score), ['490–510', '580–660']);
  assert.equal(exams[1].study, undefined);
  assert.equal(exams[2].study, undefined);
  assert.deepEqual(exams[3].study.rows.filter(row => row.overlaps).map(row => row.score), ['5.5', '6.0', '6.5', '7.0']);
  for (const range of [[0, 3000], [13000, 15000], [6800, 6200], null]) {
    assert.ok(V.examReferences(range).every(exam => !exam.study?.rows.some(row => row.overlaps)));
  }
});

test('English I reports points only for the latest year with all reading A answers checked', () => {
  const { score } = require('../app/js/exam-word-sources.js');
  const library = {
    years: [2026, 2025, 2024, 2009],
    groups: year => Array.from({ length: 4 }, (_, index) => ({
      type: 'reading', key: `${year}:${index + 1}`,
      questions: Array.from({ length: 5 }, (_, i) => ({ number: 21 + 5 * index + i, options: { A: 'x', B: 'y' }, answer: 'A' }))
    }))
  };
  const draft = (group, checked) => ({ checked, answers: Object.fromEntries(group.questions.map((q, i) => [q.number, i ? 'A' : 'B'])) });
  const records = Object.fromEntries(library.years.flatMap(year => library.groups(year).map(group => [group.key, draft(group, true)])));
  records['2026:1'].checked = false;
  delete records['2025:4'].answers[40];
  assert.deepEqual(V.readingAScore(records, library, score), { year: 2024, points: 32 });
  records['2026:1'].checked = true;
  assert.deepEqual(V.readingAScore(records, library, score), { year: 2026, points: 32 });
  assert.equal(V.readingAScore(Object.fromEntries(library.groups(2009).map(group => [group.key, draft(group, true)])), library, score), null);
  assert.equal(V.readingAScore({}, library, score), null);
});

test('a completed quick test with an unresolved interval can keep its answers and continue', () => {
  const {session, result} = finish('quick', (q, item) => bank.get(q.word).band % 2 === 0 ? item.order.indexOf(0) : -1);
  const past = snapshot(session.answers);
  assert.equal(typeof V.extend, 'function');
  assert.equal(V.extend(session), true);
  assert.equal(V.extend(session), false);
  assert.equal(session.mode, 'full');
  assert.equal(V.question(session).index, result.total + 1);
  assert.deepEqual(session.answers, past);
  assert.equal(V.score(session), null);
  const words = new Set([...session.placement.words, ...session.items.map(item => item.word)]);
  assert.equal(words.size, session.placement.words.length + session.items.length);
});

test('placement changes the first formal band without contributing scored responses', () => {
  const learnsFew = V.create('quick', [], fixed, now);
  const learnsMany = V.create('quick', [], fixed, now);
  assert.equal(V.question(learnsFew).stage, 'placement');
  for (let i = 0; i < 8; i++) {
    assert.equal(V.answerPlacement(learnsFew, 'unknown'), true);
    assert.equal(V.answerPlacement(learnsMany, 'known'), true);
  }
  assert.ok(bank.get(V.question(learnsFew).word).band < bank.get(V.question(learnsMany).word).band);
  for (const session of [learnsFew, learnsMany]) {
    const placement = new Set(session.placement.words);
    assert.equal(placement.size, 8);
    assert.ok(!placement.has(V.question(session).word));
    assert.equal(V.estimate(session), null);
  }
});

test('quick and full assessments sample every band and can stop before the limit', () => {
  const quick = finish('quick', () => -1);
  const full = finish('full', () => -1);
  assert.ok(quick.result.total >= 28 && quick.result.total < 52);
  assert.ok(full.result.total >= 48 && full.result.total < 100);
  assert.equal(new Set(quick.session.items.map(item => bank.get(item.word).band)).size, 20);
  assert.equal(new Set(quick.session.items.map(item => item.word)).size, quick.result.total);
  assert.equal(quick.result.range[0], 0);
  assert.ok(quick.result.estimate < 1000);
});

test('responses update estimates from uneven difficulty, guesses and uncertainty', () => {
  const knownAll = finish('quick', (_, item) => item.order.indexOf(0)).result;
  const { session, result: familiar } = finish('quick', (question, item) => bank.get(question.word).band <= 6 ? item.order.indexOf(0) : -2);
  const guesses = finish('quick', (_, item) => item.order.indexOf(2)).result;
  assert.ok(knownAll.estimate > 19000);
  assert.equal(knownAll.range[1], 20000);
  assert.ok(familiar.estimate > 4500 && familiar.estimate < 8000);
  assert.ok(familiar.unsure > 0);
  assert.equal(familiar.unknown, 0);
  assert.equal(familiar.bandMastery.length, 20);
  assert.ok(familiar.bandMastery.every(value => Number.isFinite(value) && value >= 0 && value <= 1));
  assert.ok(familiar.bandMastery[0] > familiar.bandMastery[19]);
  const expected = Math.round(1000 * familiar.bandMastery.reduce((sum, value) => sum + value, 0));
  assert.equal(familiar.estimate, expected);
  assert.equal(V.estimate(session).point, expected);
  assert.notEqual(expected % 100, 0);
  assert.ok(familiar.range.every(value => value % 100 === 0));
  assert.ok(guesses.estimate < 2000);
  assert.ok(familiar.sections.every(section => section.n > 0));
});

test('previous question can be revised after a reload and updates the estimate', () => {
  const session = formal();
  const first = V.question(session);
  assert.equal(V.answer(session, 4), false);
  assert.ok(V.answer(session, -1));
  const second = V.question(session);
  const before = V.estimate(session);
  assert.ok(V.goBack(session));
  const restored = V.normalize({ session: snapshot(session) }).session;
  assert.equal(V.question(restored).word, first.word);
  assert.equal(V.question(restored).selected, -1);
  assert.ok(V.answer(restored, restored.items[0].order.indexOf(0)));
  assert.ok(V.estimate(restored).point > before.point);
  assert.equal(V.question(restored).word, second.word);
  assert.equal(V.finish({ session: restored, history: [] }), null);
});

test('reports active first-response times across a pause, a revision and overtime', () => {
  const session = formal();
  assert.equal(typeof V.recordElapsed, 'function');
  assert.equal(V.recordElapsed(session, 3200), true);
  const resumed = V.normalize({ session: snapshot(session) }).session;
  assert.equal(V.elapsed(resumed), 3200);
  V.recordElapsed(resumed, 5200);
  V.answer(resumed, resumed.items[0].order.indexOf(0));
  V.recordElapsed(resumed, 19200);
  V.answer(resumed, -2);
  assert.equal(V.goBack(resumed), true);
  assert.equal(V.recordElapsed(resumed, 24000), false);
  V.answer(resumed, resumed.items[1].order.indexOf(0));
  while (V.question(resumed)) V.answer(resumed, -1);
  const report = V.score(resumed, now);
  assert.deepEqual(report.timing, { timed: 2, medianMs: 12200, correctMedianMs: 5200, withinLimit: 1 });
});

test('none-of-the-above distractors are offered on both valid and absent answers', () => {
  let seed = 19;
  const random = () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
  const session = V.create('full', [], random, now);
  V.skipPlacement(session);
  let noneCorrect = 0, noneIncorrect = 0;
  while (V.question(session)) {
    const question = V.question(session);
    if (question.options.includes('没有正确答案')) {
      const truth = bank.get(question.word).options[0];
      if (question.options.includes(truth)) noneIncorrect++;
      else noneCorrect++;
    }
    V.answer(session, session.items[session.cursor].order.indexOf(0));
  }
  assert.ok(noneCorrect > 0);
  assert.ok(noneIncorrect > 0);
  assert.equal(V.score(session, now).correct, session.answers.length);
});

test('finishing saves a result once and rejects corrupted stored sessions', () => {
  const { session } = finish('quick', () => -1);
  const data = V.normalize({ session: snapshot(session) });
  assert.ok(V.finish(data, now));
  assert.equal(V.finish(data, now), null);
  assert.equal(V.normalize(data).history.length, 1);
  const malformed = formal();
  malformed.items[0].order = [0, 0, 1, 2];
  assert.equal(V.normalize({ session: malformed }).session, null);
});

test('answer review skips missing or malformed history data', () => {
  assert.deepEqual(V.review(), []);
  assert.deepEqual(V.review({ version: V.VERSION, mode: 'unknown', items: [], answers: [] }), []);
  const { result } = finish('quick', () => -1);
  const entries = V.review(result);
  assert.equal(entries.length, result.total);
  result.items[0].order = [];
  assert.deepEqual(V.review(result), entries.slice(1));
});

test('version 0.6 histories and in-progress forms still load and score', () => {
  const legacy = 'bnc-coca-20k-pilot-1';
  const session = {
    version: legacy, mode: 'quick', form: 'B', started: now.toISOString(),
    items: require('../app/js/vocabulary-size-data.js').filter((_, i) => i % 4 >= 2).map(item => ({ word: item.word, order: [2, 0, 3, 1] })),
    answers: Array(39).fill(1)
  };
  const data = V.normalize({ session });
  assert.equal(V.question(data.session).word, session.items[39].word);
  assert.ok(V.answer(data.session, -1));
  const report = V.finish(data, now);
  assert.equal(report.version, legacy);
  assert.equal(report.estimate, 19500);
  assert.equal(V.normalize(snapshot(data)).history[0].estimate, 19500);
  const previewReport = { ...report, version: 'bnc-coca-adaptive-pilot-2' };
  const restoredPreview = V.normalize({ history: [previewReport], legacySession: session });
  assert.equal(restoredPreview.history[0].estimate, 19500);
  assert.equal(restoredPreview.session.form, 'B');
});

test('a saved adaptive session keeps its current question and answers when the bank expands', () => {
  const previousBank = require('../app/js/vocabulary-size-data.js');
  const session = {
    version: 'bnc-coca-20k-adaptive-1', mode: 'full', started: now.toISOString(), phase: 'formal', seed: 42,
    pool: previousBank.map(item => item.word), placement: {words: [], answers: []},
    items: [
      {word: 'really', order: [0, 1, 2, 3], none: 3},
      {word: 'cool', order: [0, 2, 1, 3], none: 0}
    ], answers: [-1], cursor: 1, timing: {pendingMs: 3000, firstResponses: [{ms: 2500, choice: -1}]}
  };
  const restored = V.normalize({session}).session;
  assert.equal(restored.pool.length, 200);
  assert.equal(V.question(restored).word, 'cool');
  assert.deepEqual(restored.answers, [-1]);
  assert.equal(V.elapsed(restored), 3000);
});
