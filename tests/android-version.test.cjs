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

test('Android navigation, study notifications and their resources survive repeated native sync', t => {
  const fs = require('node:fs');
  const path = require('node:path');
  const {prepareAndroidNavigation} = require('../scripts/android-version.cjs');
  const {prepareAndroidReminders} = require('../scripts/android-reminders.cjs');
  const temp = fs.realpathSync(require('node:os').tmpdir());
  const main = fs.mkdtempSync(path.join(temp, 'word-world-native-'));
  t.after(() => {
    assert.equal(path.dirname(fs.realpathSync(main)),temp);
    fs.rmSync(main, {force:true,recursive:true});
  });
  const appId = 'com.yct.wordworld';
  const java = path.join(main, 'java', ...appId.split('.'));
  const manifest = path.join(main, 'AndroidManifest.xml');
  const activity = path.join(java, 'MainActivity.java');
  fs.mkdirSync(java, {recursive:true});
  fs.writeFileSync(activity, '    super.onCreate(savedInstanceState);\n');
  fs.writeFileSync(manifest, '<manifest><application></application></manifest>');
  for (let i=0;i<2;i++) {
    prepareAndroidReminders(main, appId);
    prepareAndroidNavigation(main, appId);
  }
  const xml = fs.readFileSync(manifest,'utf8');
  assert.equal(xml.match(/enableOnBackInvokedCallback="true"/g).length,1);
  assert.equal(xml.match(/POST_NOTIFICATIONS/g).length,1);
  assert.equal(xml.match(/WordWorldReminders\$ReminderReceiver/g).length,1);
  const registered = fs.readFileSync(activity,'utf8');
  for (const name of ['WordWorldNavigation','WordWorldReminders']) {
    assert.equal(registered.split('registerPlugin('+name+'.class);').length,2);
    assert.ok(fs.existsSync(path.join(java,name+'.java')));
  }
  assert.ok(fs.existsSync(path.join(main,'res/drawable/ic_stat_study.xml')));
});
