'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { applyVersion } = require('../scripts/android-version.cjs');
const source = 'defaultConfig {\n    applicationId "wordworld.yct"\n    versionCode 1\n    versionName "1.0"\n}\n';
test('generated native version matches the product version', () => {
  const result = applyVersion(source, '0.6.0-rc.1', 60001, 'wordworld.yct');
  assert.match(result, /versionCode 60001/);
  assert.match(result, /versionName "0\.6\.0-rc\.1"/);
  assert.equal(applyVersion(result, '0.6.0-rc.1', 60001, 'wordworld.yct'), result);
});
test('unexpected native template or invalid metadata fails closed', () => {
  assert.throws(() => applyVersion(source, '0.6.0', 0, 'wordworld.yct'));
  assert.throws(() => applyVersion(source, '0.6.0', 60002, 'com.example.other'));
  assert.throws(() => applyVersion(source.replace('versionCode 1', ''), '0.6.0', 60002, 'wordworld.yct'));
});
