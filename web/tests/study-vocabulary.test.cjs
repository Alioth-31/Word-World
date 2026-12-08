'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const Study = require('../app/js/study-vocabulary.js');

const catalog = [{word:'easy'}, {word:'next'}, {word:'advanced'}, {word:'unmapped'}];
const bands = { easy:1, next:4, advanced:14 };
const report = { estimate:3900, range:[3100,4800], bandMastery:[.98,.95,.85,.54,.36,.15,.1,.08,.06,.05,.04,.03,.02,.01,.01,.01,.01,.01,.01,.01] };
const ordered = (...args) => Study.order(catalog, bands, ...args).map(row => row.word);

test('new vocabulary favors exam-ranked words near the measured learning level', () => {
  assert.deepEqual(ordered(null), catalog.map(row => row.word));
  assert.equal(ordered(Study.profile(report))[0], 'next');
  assert.equal(ordered(Study.profile(report)).length, catalog.length);
});

test('older measurements still guide ordering and explicit uncertainty remains useful', () => {
  const old = {estimate:3900, range:[3100,4800]};
  assert.equal(ordered(Study.profile(old))[0], 'next');
  const evidence = [{word:'easy', answer:'不确定', correct:false}, {word:'next', answer:'定义', correct:true}];
  assert.equal(ordered(Study.profile(report,evidence))[0], 'easy');
  assert.equal(Study.profile({estimate:3900,range:[4800,3100]}), null);
});
