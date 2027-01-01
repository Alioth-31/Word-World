'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

async function run(browser, width, height, preview = false) {
  const entry = preview ? '../../output/preview.html' : '../dist/index.html';
  const page = await browser.newPage({ offline: true, viewport: { width, height }, reducedMotion: 'reduce' });
  const errors = [], requests = [];
  page.setDefaultTimeout(6500);
  page.on('pageerror', error => errors.push(error.message));
  page.on('request', req => { if (/^https?:/.test(req.url())) requests.push(req.url()); });
  const click = selector => page.locator(selector).first().click();
  const shown = selector => page.locator(selector).first().waitFor();
  const check = async selector => {
    await shown(selector);
    const overflow = await page.locator(selector).first().evaluate(el =>
      Math.max(document.body.scrollWidth - innerWidth, el.scrollWidth - el.clientWidth));
    assert(overflow < 2, selector + ' overflow ' + overflow + ' at ' + width);
  };
  await page.goto(pathToFileURL(path.resolve(__dirname, entry)).href);
  if (width === 320) {
    const audit = await page.evaluate(() => {
      const bank = WordWorldExamLibrary, audio = WordWorldPronunciation;
      const missing = orderedWords.filter(w => !w.word.includes(' ') && !audio.recording(w.word)).map(w => w.word);
      let examples = 0;
      for (const [word, readings] of Object.entries(WordWorldRecordings.contexts)) {
        const refs = new Set(bank.references(word).map(ref => WordWorldStudyVocabulary.cueKey(ref)));
        for (const [key, role] of Object.entries(readings)) {
          if (!refs.has(key) || audio.recording(word, null, null, key)?.role !== role) throw Error('Wrong reading for ' + word + ' ' + key);
          examples++;
        }
      }
      const source = document.querySelector('#voice-credits input');
      source.value = 'record';
      source.dispatchEvent(new Event('input'));
      return { missing, examples, credits: document.querySelectorAll('#voice-credits a[href*="curid="]').length };
    });
    assert.equal(audit.missing.length, 0, audit.missing.slice(0, 6).join(', '));
    assert.ok(audit.examples && audit.credits >= 2);
  }
  const ref = await page.evaluate(() => WordWorldPronunciation.recording('benefit').id);
  const sample = fs.readFileSync(path.resolve(__dirname, '../dist/recordings', ref + '.ogg')).toString('base64');
  // A known packaged sample serves as microphone input. Never access a tester's microphone.
  await page.evaluate(sample => {
    const play = HTMLMediaElement.prototype.play;
    window.played = [];
    window.tracks = [];
    window.askCount = 0;
    HTMLMediaElement.prototype.play = function () {
      const item = { url: this.src, rate: this.playbackRate };
      played.push(item);
      this.addEventListener('playing', () => { item.started = true; });
      this.addEventListener('ended', () => { item.end = this.currentTime; });
      return play.call(this);
    };
    navigator.mediaDevices.getUserMedia = async () => {
      askCount++;
      if (askCount === 1) throw new DOMException('Test denial', 'NotAllowedError');
      const ctx = window.micContext ??= new AudioContext();
      await ctx.resume();
      const src = ctx.createBufferSource();
      src.buffer = await ctx.decodeAudioData(Uint8Array.from(atob(sample), c => c.charCodeAt(0)).buffer);
      const dest = ctx.createMediaStreamDestination();
      src.connect(dest);
      src.start(ctx.currentTime + 0.03);
      tracks.push(...dest.stream.getTracks());
      return dest.stream;
    };
  }, sample);

  await click('#pg-start');
  await check('#wl-shell .ww-pronunciation');
  await click('#wl-shell [data-source=recording][data-speed=normal]');
  await page.waitForFunction(() => played.at(-1)?.end > 0);
  await click('#wl-shell [data-source=recording][data-speed=slow]');
  await page.waitForFunction(() => played.at(-1)?.end > 0 && played.at(-1).rate < 1);
  assert.equal(await page.evaluate(() => askCount), 0);
  assert.equal(await page.evaluate(() => played[0].url === played[1].url), true);
  await click('#wl-shell .ww-shadow-open');
  await check('#voice-compare');
  assert.equal(await page.evaluate(() => askCount), 0);
  await click('#voice-record');
  await page.waitForFunction(() => document.getElementById('voice-status').textContent.includes('未授权'));
  await click('#voice-record');
  await shown('#voice-record.recording');
  await page.waitForTimeout(960);
  await click('#voice-record');
  await check('#voice-pair');
  assert.equal(await page.locator('#voice-own .voice-bars i').count(), 48);
  assert.equal(await page.evaluate(() => tracks.at(-1).readyState), 'ended');
  await click('#voice-pair');
  await page.waitForFunction(() => played.at(-1)?.url.startsWith('blob:') && played.at(-1)?.end > 0);
  assert(await page.evaluate(() => played.at(-2).end > 0));
  await click('#voice-record');
  await shown('#voice-record.recording');
  await page.keyboard.press('Escape');
  assert.deepEqual(await page.evaluate(() => [
    document.getElementById('voice-compare').open, document.getElementById('voice-own').childElementCount,
    tracks.every(t => t.readyState === 'ended'), document.getElementById('wl-shell').hidden
  ]), [false, 0, true, false]);
  await page.evaluate(() => micContext.close());
  await page.evaluate(() => { localStorage.clear(); });
  await page.reload();

  const seed = await page.evaluate(async () => {
    for (const id of ['benefit', 'object', 'company', 'record']) {
      state.progress[id] = { lastReviewed: new Date().toISOString(), due: new Date(Date.now() + 86400000).toISOString(),
        lastRating: id === 'benefit' ? 'again' : 'good', interval: 86400000, attempts: 1 };
    }
    await save();
    return JSON.stringify(state.progress);
  });
  const open = async () => { await click('#pg-tools'); await click('#dictation-start'); };
  const round = () => page.evaluate(() => state.dictation.round);
  await open();
  await click('#wr-start');
  await check('#pg-body .voice-prompt');
  const first = (await round()).items[0].word;
  assert.equal(first, 'benefit');
  assert.equal(await page.locator('#pg-body .ww-pronunciation,#pg-body mark,#pg-body .ww-shadow-open').count(), 0);
  assert(!((await page.locator('#pg-body').innerText()).toLowerCase().includes(first)));
  await click('.voice-prompt .wr-secondary');
  assert(!(await round()).context);
  assert.equal(await page.locator('.voice-context .wr-text').count(),0);
  await click('.voice-context summary');
  await page.waitForFunction(()=>state.dictation.round.context,{},{timeout:1500});
  assert(!((await page.locator('.voice-context').innerText()).toLowerCase().includes(first)));
  await click('.voice-context summary');
  assert((await round()).context);
  await page.fill('#wr-input', 'be');
  await click('#wr-hint');
  await shown('.wr-given');
  await page.reload();
  await open();
  await click('#wr-resume');
  await shown('.wr-given');
  assert.equal(await page.inputValue('#wr-input'), 'be');
  assert.equal((await round()).context,true);
  for (let i = 0; i < 4; i++) {
    await shown('#wr-input');
    const r = await round();
    await page.fill('#wr-input', r.items[i].word);
    await click('#wr-check');
    await check('.wr-card');
    await shown('#pg-body .ww-shadow-open');
    await click('#wr-next');
  }
  await shown('#wr-repair');
  assert.match(await page.locator('#pg-body').innerText(), /独立写出 3 \/ 4/);
  await click('#wr-repair');
  await page.fill('#wr-input', first);
  await click('#wr-check');
  await click('#wr-next');
  await click('#wr-finish');
  await page.waitForFunction(() => !state.dictation.round);
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem(key)));
  assert.equal(saved.dictation.records[first].outcome, 'hint');
  assert(!saved.wordRecall);
  assert(!JSON.stringify(saved).includes('blob:'));
  assert.equal(await page.evaluate(() => JSON.stringify(state.progress)), seed);
  await page.keyboard.press('Escape');
  if(width===320){
    await shown('#dictation-start');
    await page.keyboard.press('Escape');
    await click('[data-view=profile]');
    await click('#my-learning');
    await click('[data-sa-view=ability]');
    assert.match(await page.locator('#sa-dictation-count').innerText(),/4 词已练/);
    await click('#sa-dictation-open');
    await check('.wr-history');
    await page.keyboard.press('Escape');
    await shown('#sa-dictation-open');
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
    await click('#pg-tools');
  }
  await click('#word-recall-start');
  await click('#wr-start');
  await shown('#wr-input');
  assert.equal(await page.locator('.voice-prompt').count(), 0);
  assert.equal(await page.evaluate(() => Object.keys(state.dictation.records).length), 4);
  assert.deepEqual(requests, []);
  assert.deepEqual(errors, []);
  await page.close();
  console.log('voice, shadowing, dictation', width, height, entry);
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    for (const [w, h] of [[320, 568], [390, 844], [844, 390], [1024, 768]]) await run(browser, w, h, w === 390);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
