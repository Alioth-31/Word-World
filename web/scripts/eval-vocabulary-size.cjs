'use strict';
const V = require('../app/js/vocabulary-size.js');
const legacy = require('../app/js/vocabulary-size-legacy.js');
const originalBank = require('../app/js/vocabulary-size-data.js');
const estimator = require('../app/js/vocabulary-size-estimator.js');
const path = require('node:path');
const rng = seed => () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
const bands = Array.from({ length: 20 }, (_, i) => i + 1);
const curve = (level, width) => bands.map(band => 1 / (1 + Math.exp((band - .5 - level) / width)));
const profiles = [
  { name: '基础', p: curve(2.6, .8), guess: .16, slip: .06 },
  { name: '中低', p: curve(4.15, 1.25), guess: .11, slip: .04 },
  { name: '中等', p: curve(6.2, 1.65), guess: .36, slip: .07 },
  { name: '中高', p: curve(8.4, 1.95), guess: .57, slip: .09 },
  { name: '较高', p: curve(12, 2.3), guess: .41, slip: .11 },
  { name: '频繁猜测', p: curve(4.8, 1.1), guess: .89, slip: .06, chance: .29 },
  { name: '专业词突出', p: [.95, .94, .71, .45, .28, .24, .22, .76, .68, .63, .55, .45, .19, .16, .13, .08, .07, .03, .03, .01], guess: .32, slip: .05 },
  { name: '频段不规则', p: [.93, .87, .64, .65, .70, .30, .23, .35, .44, .17, .15, .54, .13, .15, .12, .30, .14, .06, .08, .04], guess: .48, slip: .08 }
];

function response(item, profile, random) {
  // Independent mastery and response traits. Correct/wrong use the same word-level draws in both formats.
  const mastery = random() < profile.p[item.band - 1];
  const placement = mastery ? (random() < .91 ? 'known' : 'unsure') :
    (random() < .14 ? 'known' : random() < .22 ? 'unsure' : 'unknown');
  let outcome;
  if (mastery) outcome = random() > profile.slip ? 0 : random() < .8 ? 1 : 3;
  else if (random() < profile.guess) outcome = random() < (profile.chance ?? .25) ? 0 : 1;
  else outcome = random() < .67 ? 2 : 3;
  return { placement, outcome, band: item.band - 1 };
}

function scoreFixed(facts, index, mode) {
  const firstForm = index % 2 === 0;
  const items = mode === 'full' ? originalBank : originalBank.filter((_, i) => (i % 4 < 2) === firstForm);
  const observations = items.map(item => {
    const fact = facts.get(item.word);
    return [fact.band, fact.outcome];
  });
  const form = mode === 'full' ? 'all' : firstForm ? 'A' : 'B';
  const session = {
    version: legacy.VERSION, mode, form, started: '2026-01-01',
    items: items.map(item => ({ word: item.word, order: [0, 1, 2, 3] })),
    answers: observations.map(([, outcome]) => outcome < 2 ? outcome : -1)
  };
  const old = legacy.score(session);
  const fixedBayes = estimator.fit(observations);
  return { old, fixedBayes: Math.round(fixedBayes.mean * 10) * 100 };
}

function scoreAdaptive(engine, facts, seed, mode) {
  const session = engine.create(mode, [], rng(seed));
  let question;
  while ((question = engine.question(session))) {
    const fact = facts.get(question.word);
    if (question.stage === 'placement') engine.answerPlacement(session, fact.placement);
    else {
      const item = session.items[session.cursor];
      const option = fact.outcome < 2 ? item.order.indexOf(fact.outcome) : fact.outcome === 2 ? -1 : -2;
      engine.answer(session, option);
    }
  }
  return engine.score(session);
}

const runs = Number(process.argv[2] ?? 80);
const seed = Number(process.argv[3] ?? 241391);
const mode = process.argv[4] ?? 'quick';
const previous = process.argv[5] ? require(path.resolve(process.argv[5], 'vocabulary-size.js')) : null;
if (!Number.isInteger(runs) || runs < 1 || !Number.isInteger(seed) || !['quick', 'full'].includes(mode)) {
  throw new Error('Pass a positive trial count, integer seed and quick or full mode');
}
const random = rng(seed), totals = [];
for (const profile of profiles) {
  const target = 1000 * profile.p.reduce((sum, probability) => sum + probability, 0);
  let oldError = 0, fixedError = 0, adaptiveError = 0, bias = 0, coverage = 0, oldCoverage = 0, questions = 0;
  let width = 0, previousError = 0, previousWidth = 0, previousCoverage = 0, previousQuestions = 0;
  for (let i = 0; i < runs; i++) {
    const facts = new Map(V.bank.map(item => [item.word, response(item, profile, random)]));
    const { old, fixedBayes } = scoreFixed(facts, i, mode);
    const sessionSeed = Math.floor(random() * 4294967296);
    const result = scoreAdaptive(V, facts, sessionSeed, mode);
    oldError += Math.abs(old.estimate - target);
    fixedError += Math.abs(fixedBayes - target);
    adaptiveError += Math.abs(result.estimate - target);
    bias += result.estimate - target;
    coverage += Number(result.range[0] <= target && target <= result.range[1]);
    oldCoverage += Number(old.range[0] <= target && target <= old.range[1]);
    questions += result.total;
    width += result.range[1] - result.range[0];
    if (previous) {
      const before = scoreAdaptive(previous, facts, sessionSeed, mode);
      previousError += Math.abs(before.estimate - target);
      previousWidth += before.range[1] - before.range[0];
      previousCoverage += Number(before.range[0] <= target && target <= before.range[1]);
      previousQuestions += before.total;
    }
  }
  totals.push({ name: profile.name, target, oldError, fixedError, adaptiveError, bias, coverage, oldCoverage, questions,
    width, previousError, previousWidth, previousCoverage, previousQuestions });
}
const print = (name, target, stats, n) => ({
  profile: name, target: Math.round(target), fixedMAE: Math.round(stats.oldError / n),
  fixedBayesMAE: Math.round(stats.fixedError / n), adaptiveMAE: Math.round(stats.adaptiveError / n),
  adaptiveBias: Math.round(stats.bias / n), fixedCoverage: (100 * stats.oldCoverage / n).toFixed(1) + '%',
  adaptiveCoverage: (100 * stats.coverage / n).toFixed(1) + '%',
  rangeWidth: Math.round(stats.width / n), formalItems: (stats.questions / n).toFixed(1),
  ...(previous ? {
    previousMAE: Math.round(stats.previousError / n), previousWidth: Math.round(stats.previousWidth / n),
    previousCoverage: (100 * stats.previousCoverage / n).toFixed(1) + '%', previousItems: (stats.previousQuestions / n).toFixed(1)
  } : {})
});
const labels = ['oldError', 'fixedError', 'adaptiveError', 'bias', 'coverage', 'oldCoverage', 'questions',
  'width', 'previousError', 'previousWidth', 'previousCoverage', 'previousQuestions'];
const all = Object.fromEntries(labels.map(label => [label, totals.reduce((sum, row) => sum + row[label], 0)]));
console.log(`${mode}, seed ${seed}, ${runs * profiles.length} simulated assessments`);
console.table([...totals.map(row => print(row.name, row.target, row, runs)),
  print('ALL', 0, all, runs * profiles.length)]);
