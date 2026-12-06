'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { applyVersion } = require('../scripts/android-version.cjs');
const source = 'defaultConfig {\n    applicationId "com.yct.wordworld"\n    versionCode 1\n    versionName "1.0"\n}\n';
test('current package version can be applied to Android', () => {
  const { version, androidVersionCode } = require('../package.json');
  const result = applyVersion(source, version, androidVersionCode, 'com.yct.wordworld');
  assert.ok(result.includes('versionName "' + version + '"'));
  assert.ok(result.includes('versionCode ' + androidVersionCode));
});
test('generated native version matches the product version', () => {
  const result = applyVersion(source, '0.6.0-rc.1', 60001, 'com.yct.wordworld');
  assert.match(result, /versionCode 60001/);
  assert.match(result, /versionName "0\.6\.0-rc\.1"/);
  assert.equal(applyVersion(result, '0.6.0-rc.1', 60001, 'com.yct.wordworld'), result);
});
test('unexpected native template or invalid metadata fails closed', () => {
  assert.throws(() => applyVersion(source, '0.6.0', 0, 'com.yct.wordworld'));
  assert.throws(() => applyVersion(source, '0.6.0', 60002, 'com.example.other'));
  assert.throws(() => applyVersion(source.replace('versionCode 1', ''), '0.6.0', 60002, 'com.yct.wordworld'));
});
