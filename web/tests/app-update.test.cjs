'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');

const U = require('../app/js/app-update.js');
const sha256 = 'a'.repeat(64);
const url = 'https://wwd.yctstudy.xyz/releases/0.7.0/word-world-0.7.0.apk';
const official = { schema: 1, channel: 'stable', version: '0.7.0', versionCode: 60004, packageName: 'com.yct.wordworld',
  size: 1052416, sha256, changelog: ['更新词汇量测评'], downloadUrls: [url] };

test('stable versions outrank prereleases and compare numeric identifiers numerically', () => {
  assert.equal(typeof U.compareVersions, 'function');
  assert.equal(U.compareVersions('v0.10.0', '0.9.5'), 1);
  assert.equal(U.compareVersions('0.7.0', '0.7.0-rc.12'), 1);
  assert.equal(U.compareVersions('0.7.0-rc.2', '0.7.0-rc.12'), -1);
  assert.equal(U.compareVersions('0.7.0+debug', '0.7.0'), 0);
  assert.throws(() => U.compareVersions('0.07.0', '0.7.0'));
});

test('manifest adapter keeps only configured HTTPS sources and validates package metadata', () => {
  assert.equal(typeof U.fromManifest, 'function');
  const mirror = 'https://updates.example.test/word-world-0.7.0.apk';
  const manifest = {
    ...official, versionCode: 70000,
    size: 1052416, sha256, changelog: ['更新词汇量测评'], downloadUrls: ['http://updates.example.test/a.apk', mirror, url, mirror]
  };
  assert.deepEqual(U.fromManifest(manifest, target => target.href === mirror || target.href === url).downloadUrls, [mirror, url]);
  assert.deepEqual(U.fromManifest(manifest).downloadUrls, [url]);
  assert.throws(() => U.fromManifest({ ...manifest, packageName: 'com.example.other' }));
  assert.throws(() => U.fromManifest({ ...manifest, versionCode: 0 }));
  assert.equal(U.fromManifest({ ...manifest, channel: 'beta' }), null);
});

test('concurrent checks share a request, and a version-specific deferral survives a reload', async () => {
  assert.equal(typeof U.createChecker, 'function');
  let time = 1000;
  let resolve;
  const pending = new Promise(done => { resolve = done; });
  const values = new Map();
  const config = { currentVersion: '0.6.0', fetchRelease: () => pending, now: () => time,
    storage: { getItem: key => values.get(key), setItem: (key, value) => values.set(key, value) } };
  const checker = U.createChecker(config);
  const first = checker.check();
  assert.equal(first, checker.check(true));
  resolve(U.fromManifest(official));
  const result = await first;
  assert.equal(result.status, 'available');
  assert.equal((await checker.check()).status, 'skipped');
  const relaunched = U.createChecker(config);
  assert.equal((await relaunched.check()).release?.version, '0.7.0');
  checker.defer(result.release);
  const restarted = U.createChecker(config);
  assert.equal(restarted.shouldRemind(result.release), false);
  assert.equal(restarted.shouldRemind({ version: '0.7.1' }), true);
  assert.equal((await restarted.check(true)).status, 'available');
  time += 24 * 3600000;
  assert.equal(restarted.shouldRemind(result.release), true);
  assert.equal((await restarted.check()).status, 'available');
});

test('failed checks retry after 15 minutes and manifest versionCode protects against downgrade', async () => {
  assert.equal(typeof U.createChecker, 'function');
  let time = 1000;
  let fail = true;
  const checker = U.createChecker({ currentVersion: '0.6.0', currentVersionCode: 60002, now: () => time,
    fetchRelease: () => {
      if (fail) throw new Error('offline');
      return { ...U.fromManifest(official), versionCode: 60002 };
    } });
  assert.equal((await checker.check()).status, 'error');
  fail = false;
  time += 15 * 60000 - 1;
  assert.equal((await checker.check()).status, 'skipped');
  time += 1;
  assert.equal((await checker.check()).status, 'current');
});
