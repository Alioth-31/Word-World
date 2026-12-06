'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../app/js/word-context.js');
const senses = require('../../app/data/exam-senses.js');

test('the learning sentence comes from the containing passage and marks the actual text', () => {
 const text = 'Our accounts are up to date. The fee accounts for a third of the budget. We can reduce it.';
 const cue = C.passageSentence(text, 'accounts for');
 assert.deepEqual(cue, {
  before: 'The fee ', target: 'accounts for', after: ' a third of the budget.'
 });
 assert.equal(C.passageSentence('The claimant spoke.', 'claim'), null);
 assert.equal(C.passageSentence('The reader’s response mattered.', "reader's").target, 'reader’s');
});

test('a word preview uses a verified matching example and identifies its contextual gloss', () => {
 const word = {word:'decline', meaning:'v. 下降', example:'Sales declined in March.', exampleZh:'三月份销量下降。'};
 assert.equal(C.preview(word, null).cue.target, 'declined');
 assert.equal(C.preview(word, null).meaning, '');
 assert.equal(C.preview(word, senses.decline).meaning, senses.decline.focus);
 assert.equal(C.preview(word, {...senses.decline, example:'No target word.'}).translation, word.exampleZh);
 assert.equal(C.preview({word:'claim',example:'The claimant spoke.'}), null);
});

test('follow-up exercises contain a distinct new context with a valid answer and evidence', () => {
 for (const [word, question] of Object.entries(C.practice)) {
  assert.ok(senses[word], word);
  assert.notEqual(question.sentence, senses[word].example, word);
  assert.ok(C.mark(question.sentence, question.target), word);
  const {before, after} = C.mark(question.sentence, question.target);
  assert.ok(C.mark(before, question.evidence) || C.mark(after, question.evidence), word);
  assert.equal(new Set(question.options).size, 3, word);
  assert.ok(question.options[question.correct], word);
  assert.ok(question.explanation, word);
  assert.match(question.translation, /\p{Script=Han}/u, word);
 }
 assert.ok(Object.keys(C.practice).length >= 36);
});
