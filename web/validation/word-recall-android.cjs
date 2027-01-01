'use strict';
// Run with the debug app open on Today on a gesture-navigation emulator:
// node web/validation/word-recall-android.cjs <emulator-serial>
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { chromium } = require('playwright');
const { appId } = require('../../capacitor.config.json');
const { androidTouch } = require('./android-touch.cjs');

async function check(page, endpoint, shell) {
  const { tap, back } = androidTouch(page, endpoint, shell);
  const wait = selector => page.locator(selector).first().waitFor();
  page.setDefaultTimeout(10000);
  await wait('#pg-tools');
  const lesson = page.locator('#wl-shell');
  assert(await lesson.isHidden(), 'Close the active word card before starting the recap test');
  // Open a non-scoring recap without changing an existing lesson or its storage.
  const before = await page.evaluateHandle(() => ({ saved: localStorage.getItem(key) }));
  await page.evaluate(() => recapWords(['benefit'], day()));
  await tap('#wl-reveal');
  await tap('#wl-more summary');
  await tap('.wl-compare button:has-text("福利")');
  const example = page.locator('#wl-example');
  await example.filter({ hasText: 'benefit administration' }).waitFor();
  const original = await example.innerText();

  await tap('#wl-reverse');
  await wait('#wl-reverse-prompt');
  assert.match(await page.locator('#wl-reverse-prompt').innerText(), /福利管理/);
  await tap('#wl-reverse-help');
  await wait('#wl-reverse-prompt .wl-context-text');
  assert.doesNotMatch(await lesson.innerText(), /benefit|administration/i);
  await back();
  await wait('#wl-meaning');
  assert.equal(await example.innerText(), original);

  for (const button of ['#wl-cover', '#wl-reverse']) {
    await tap(button);
    await wait('#wl-reveal');
    assert.equal(await page.locator('#wl-meaning').isVisible(), false);
    await tap('#wl-reveal');
    await wait('#wl-meaning');
    assert.equal(await example.innerText(), original);
  }
  await tap('#wl-close');
  await lesson.waitFor({ state: 'hidden' });
  assert(await before.evaluate(s => s.saved === localStorage.getItem(key)), 'Recap changed study data');
  console.log('PASS Android touch, hidden collocation, sentence clue, edge back, both recall directions and unchanged study data');
}

async function run(serial) {
  assert(serial, 'Specify the test emulator serial');
  const adb = (...args) => execFileSync('adb', ['-s', serial, ...args], { encoding: 'utf8', windowsHide: true }).trim();
  const shell = (...args) => adb('shell', ...args);
  const pid = shell('pidof', appId).split(' ')[0];
  const port = adb('forward', 'tcp:0', 'localabstract:webview_devtools_remote_' + pid);
  const endpoint = 'http://127.0.0.1:' + port;
  let browser;
  try {
    browser = await chromium.connectOverCDP(endpoint, { noDefaults: true });
    const page = browser.contexts()[0].pages()[0];
    await check(page, endpoint, shell);
  } finally {
    try { await browser?.close(); }
    finally { adb('forward', '--remove', 'tcp:' + port); }
  }
}

run(process.argv[2] || process.env.ANDROID_SERIAL).catch(error => { console.error(error); process.exitCode = 1; });
