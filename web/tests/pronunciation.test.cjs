'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
const { createPlayback } = require('../app/js/pronunciation.js');

function browser(voices = []) {
  const spoken = [];
  const speechSynthesis = {
    getVoices: () => voices,
    speak: utterance => spoken.push(utterance),
    cancel: () => spoken.at(-1)?.onerror({ error: 'canceled' })
  };
  const SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  return { speechSynthesis, SpeechSynthesisUtterance, spoken, setTimeout, clearTimeout };
}

function android(native, env = {}) {
  return { ...env, Capacitor: {
    getPlatform: () => 'android',
    isPluginAvailable: name => name === 'WordWorldSpeech',
    Plugins: { WordWorldSpeech: native }
  } };
}

test('browser plays English with the chosen speed and prefers a local voice', () => {
  const local = { lang: 'en-GB', localService: true };
  const env = browser([{ lang: 'zh-CN', localService: true }, { lang: 'en-US' }, local]);
  const playback = createPlayback(env);
  const feedback = [];
  playback.play('  Read the example.  ', 0.72, (...event) => feedback.push(event));
  const [utterance] = env.spoken;
  assert.equal(utterance.text, 'Read the example.');
  assert.equal(utterance.voice, local);
  assert.equal(utterance.lang, 'en-GB');
  assert.equal(utterance.rate, 0.72);
  utterance.onend();
  assert.deepEqual(feedback.map(event => event[0]), ['playing', 'idle']);
});

test('new playback replaces the previous request without inheriting cancelled callbacks', () => {
  const env = browser();
  const playback = createPlayback(env);
  const events = [];
  playback.play('address', 1, status => events.push(`first:${status}`));
  playback.play('an address', 1, status => events.push(`second:${status}`));
  env.spoken[0].onend();
  assert.equal(env.spoken.length, 2);
  playback.stop();
  assert.deepEqual(events, ['first:playing', 'first:idle', 'second:playing', 'second:idle']);
});

test('Android uses native speech and replaces it with browser speech if the engine fails', async () => {
  const env = browser();
  const nativeCalls = [];
  const native = { speak(options) { nativeCalls.push(options); return Promise.reject({ code: 'voice' }); } };
  const playback = createPlayback(android(native, env));
  const feedback = [];
  playback.play('address', 1, (...event) => feedback.push(event));
  assert.deepEqual(nativeCalls, [{ text: 'address', rate: 1 }]);
  assert.equal(env.spoken.length, 0);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(env.spoken[0].text, 'address');
  env.spoken[0].onend();
  assert.deepEqual(feedback.map(event => event[0]), ['playing', 'idle']);
});

test('unsupported devices and unavailable English voices get readable feedback', async () => {
  const messages = [];
  const capture = (status, message) => { if (status === 'error') messages.push(message); };
  createPlayback({}).play('school', 1, capture);
  const env = browser([{ lang: 'zh-CN', localService: true }]);
  createPlayback(env).play('school', 1, capture);
  assert.equal(env.spoken.length, 0);
  createPlayback(android({ speak: () => Promise.reject({ code: 'voice' }) })).play('school', 1, capture);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(messages.length, 3);
  assert.match(messages[0], /浏览器/);
  assert.match(messages[1], /英语语音/);
  assert.match(messages[2], /系统/);
});
