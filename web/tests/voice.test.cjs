'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { recordings, choose, roles, clipUrl, createPlayback } = require('../app/js/pronunciation.js');
const { createCapture, envelope } = require('../app/js/voice-compare.js');
const recall = require('../app/js/word-recall.js');
const { sources, licenses, clips } = require('../data/recordings/index.json');
const words = Object.create(null);
for (const [word, role, id] of clips) (words[word] ??= []).push({ role, id });
const env = { WordWorldRecordings: { words } };

test('each recording has its own Opus stream, attribution, duration and measured envelope', () => {
  let bytes, start = 0, group;
  const used = new Set();
  for (const [word, role, id, source, file, size, ms, bars] of clips) {
    if (group !== word[0]) {
      if (bytes) assert.equal(start, bytes.length);
      group = word[0];
      start = 0;
      bytes = fs.readFileSync(path.resolve(__dirname, '../data/recordings', group + '.ogg'));
    }
    assert.ok(!used.has(id) && file && sources[source]?.[0], word);
    used.add(id);
    const license = sources[source][1];
    assert.ok(license === 'Public domain' || /^https:\/\/creativecommons\.org\//.test(licenses[license]), file);
    const stream = bytes.subarray(start, start + size);
    assert.equal(stream.toString('ascii', 28, 36), 'OpusHead');
    assert.equal(stream[37], 1);
    let offset = 0, sequence = 0, end;
    const serial = typeof id === 'number' ? id : parseInt(id.slice(4), 16);
    while (offset < size) {
      assert.equal(stream.toString('ascii', offset, offset + 4), 'OggS', word);
      assert.equal(stream.readUInt32LE(offset + 14), serial);
      assert.equal(stream.readUInt32LE(offset + 18), sequence++);
      end = stream[offset + 5] & 4;
      if (end) assert.equal(Math.round((stream.readUInt32LE(offset + 6) - stream.readUInt16LE(38)) / 48), ms);
      const segments = stream[offset + 26];
      const payload = stream.subarray(offset + 27, offset + 27 + segments).reduce((a, b) => a + b, 0);
      offset += 27 + segments + payload;
    }
    assert.equal(offset, size);
    assert.equal(end, 4);
    assert.match(bars, /^[0-9a-z]{48}$/);
    assert.ok(bars.includes('z') && ms >= 150, word);
    assert.ok(role ? roles[role] : words[word].length === 1, word);
    start += size;
  }
  assert.equal(start, bytes.length);
});

test('lookups distinguish homographs and never synthesize phrases out of single words', () => {
  const object = recordings(env, '  Object ');
  assert.notEqual(choose(object, 'v.').id, choose(object, 'n.').id);
  assert.equal(choose(recordings(env, 'lead'), 'n.', '铅').role, 'metal');
  assert.equal(choose(recordings(env, 'read')).role, 'present');
  assert.equal(choose(recordings(env, 'read'), 'past').role, 'past');
  assert.equal(choose(recordings(env, 'live'), 'adv.').role, 'adj/adv');
  assert.deepEqual(recordings(env, 'benefit from a better company'), []);
  assert.deepEqual(recordings(env, 'constructor'), []);
  assert.deepEqual(recordings(env, 'Polish'), []);
  assert.equal(clipUrl({location:{pathname:'/output/preview.html'}}, {id:12}), '../web/dist/recordings/12.ogg');
  assert.equal(clipUrl({location:{pathname:'/'}}, {id:12}), './recordings/12.ogg');
});

test('a recorded word bypasses speech synthesis, stops immediately and ignores stale failures', async () => {
  const players = [], events = [];
  let synthetic = 0;
  class Audio {
    constructor(src) { this.src = src; players.push(this); }
    play() { return new Promise((resolve, reject) => { this.fail = reject; }); }
    pause() { this.paused = true; }
  }
  const playback = createPlayback({ ...env, Audio, setTimeout, clearTimeout,
    Capacitor: {getPlatform() { synthetic++; return 'android'; }} });
  playback.play('company', 1, event => events.push(event));
  playback.play('benefit', 0.78, event => events.push(event));
  assert.equal(players[0].paused, true);
  assert.equal(players[1].playbackRate, 0.78);
  assert.ok(players[1].preservesPitch);
  assert.match(players[1].src, /^\.\/recordings\/\d+\.ogg$/);
  players[0].fail(Error('interrupted'));
  await Promise.resolve();
  assert.deepEqual(events, ['playing', 'idle', 'playing']);
  players[1].onerror();
  assert.equal(events.at(-1), 'error');
  assert.equal(synthetic, 0);
});

test('a late microphone grant after closing releases the track without starting a recorder', async () => {
  let grant, released = 0, started = 0;
  const events = [];
  const capture = createCapture({
    navigator: {mediaDevices:{getUserMedia: () => new Promise(resolve => { grant = resolve; })}},
    MediaRecorder: class { constructor() { started++; } }, OfflineAudioContext: class {},
    clearTimeout
  }, state => events.push(state), () => assert.fail('no take expected'));
  const pending = capture.start();
  capture.cancel();
  grant({getTracks: () => [{stop() { released++; }}]});
  await pending;
  assert.deepEqual(events, ['pending']);
  assert.equal(started, 0);
  assert.equal(released, 1);
});

test('microphone denial is recoverable and silent input cannot produce a fake waveform', async () => {
  const events = [];
  const capture = createCapture({
    navigator: { mediaDevices: { getUserMedia: () => Promise.reject({name:'NotAllowedError'}) } },
    MediaRecorder: class {}, OfflineAudioContext: class {}, clearTimeout
  }, (state, msg) => events.push([state, msg]), () => assert.fail('unexpected take'));
  await capture.start();
  await capture.start();
  assert.equal(events.filter(([state]) => state === 'error').length, 2);
  assert.match(events.at(-1)[1], /未授权/);
  const raw = new Float32Array(4800);
  assert.equal(envelope(raw), '');
  raw.fill(0.08, 0, 100);
  assert.equal(envelope(raw), 'z' + '0'.repeat(47));
});

test('dictation only accepts exact spoken forms from the original sentence', () => {
  const rows = ['held', 'Hold', 'holds'].map((target, i) => ({word:'hold', cue:{target}, key:String(i)}));
  const original = {list:() => rows, get:task => rows[task.index]};
  const listening = recall.listeningCatalog(original, word => word === 'hold' && {id:42});
  assert.deepEqual(listening.list('hold').map(row => row.cue.target), ['Hold']);
  assert.equal(listening.get({index:0}), null);
  assert.equal(listening.get({index:1}).clip.id, 42);
  assert.equal(rows[1].clip, undefined);
  assert.deepEqual(recall.listeningCatalog(original, () => null).list('hold'), []);
});
