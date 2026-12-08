'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
const U = require('../app/js/app-update.js');

const stable = {
  schema: 1, channel: 'stable', packageName: 'com.yct.wordworld', version: '0.7.1', versionCode: 70001,
  size: 145, sha256: '1'.repeat(64), changelog: ['hello'],
  downloadUrls: ['https://wwd.yctstudy.xyz/releases/0.7.1/word-world-0.7.1.apk']
};

test('requests only the WW feed and restores its verified candidate without reaching GitHub', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => new Response(JSON.stringify(stable)));
  const values = new Map();
  const storage = { getItem: key => values.get(key), setItem: (key, value) => values.set(key, value) };
  const config = { storage, currentVersion: '0.7.0', currentVersionCode: 60004 };
  const result = await U.createChecker(config).check(true);
  assert.equal(fetch.mock.calls[0].arguments[0], 'https://wwd.yctstudy.xyz/updates/android/stable.json');
  assert.equal(result.status, 'available');
  assert.deepEqual(result.release.downloadUrls, stable.downloadUrls);
  assert.equal((await U.createChecker(config).check()).release.version, '0.7.1');
  assert.equal(fetch.mock.callCount(), 1);
});

test('rejects non-official APK links instead of passing them to the native updater', async t => {
  t.mock.method(globalThis, 'fetch', async () => new Response(JSON.stringify({
    ...stable, downloadUrls: ['https://evil.invalid/word-world-0.7.1.apk']
  })));
  const result = await U.createChecker({ currentVersion: '0.7.0', currentVersionCode: 60004 }).check(true);
  assert.equal(result.status, 'error');
  assert.equal(result.release, undefined);
});

test('the download button does not fetch an APK withdrawn since the update notice', async () => {
  const { readFileSync } = require('node:fs');
  const { runInNewContext } = require('node:vm');
  const elements = new Map();
  const element = id => {
    if (!elements.has(id)) elements.set(id, {
      textContent: id === 'app-update-version' ? '0.7.0' : '', hidden: false,
      content: { cloneNode() {} }, addEventListener() {}, showModal() {},
      getAttribute() { return null; }, setAttribute() {}, classList: { add() {} },
      append(child) { this.child = child; }
    });
    return elements.get(id);
  };
  let checks = 0, downloads = 0;
  const native = {
    async restoreDownload() { return { ready: false }; },
    async download() { downloads++; },
    async addListener() {},
  };
  const window = {
    WordWorldUpdate: {
      createChecker: () => ({
        async check() {
          return ++checks === 1 ? { status: 'available', release: U.fromManifest(stable) } : { status: 'current' };
        },
      }),
    },
    Capacitor: { getPlatform: () => 'android', Plugins: { WordWorldUpdater: native } },
  };
  const source = readFileSync(require.resolve('../app/js/app-update-ui.js'), 'utf8');
  const document = {
    getElementById: element, querySelector: () => element('profile'), addEventListener() {},
    createElement: () => ({ setAttribute() {} }),
  };
  runInNewContext(source, { window, document, setTimeout() {} });
  window.WordWorldUpdateUI.mount({ append() {} });
  element('app-update-check').onclick();
  await new Promise(resolve => setImmediate(resolve));
  const button = element('app-update-action');
  assert.equal(button.textContent, '下载更新');
  assert.equal(element('profile').child.hidden, false);
  await button.onclick();
  assert.equal(checks, 2);
  assert.equal(downloads, 0);
  assert.equal(element('app-update-status').textContent, '该更新已停止分发。');
  assert.equal(element('profile').child.hidden, true);
});
