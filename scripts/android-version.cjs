'use strict';
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const pkg = require('../package.json');
const cap = require('../capacitor.config.json');
const { prepareAndroidUpdater } = require('./android-update.cjs');
const { prepareAndroidSpeech } = require('./android-speech.cjs');
const { prepareAndroidReminders } = require('./android-reminders.cjs');

function applyVersion(source, version, code, appId) {
  if (!/^\d+\.\d+\.\d+(?:-(?:alpha|beta|rc)\.\d+)?$/.test(version) ||
      !Number.isInteger(code) || code < 1 || code > 2100000000) {
    throw new Error('Invalid Android version metadata');
  }
  if (!/^[a-z][\w]*(?:\.[a-z][\w]*)+$/.test(appId)) throw new Error('Invalid application ID');
  const ids = [...source.matchAll(/^\s*applicationId\s*(?:=\s*)?["']([^"']+)["']\s*$/gm)];
  if (ids.length !== 1 || ids[0][1] !== appId) throw new Error('Unexpected Android applicationId; preserve local native changes and regenerate the Android project for ' + appId);
  function replaceOne(text, pattern, value) {
    if ([...text.matchAll(pattern)].length !== 1) throw new Error('Unexpected Gradle version template: ' + pattern);
    return text.replace(pattern, (_, prefix) => prefix + value);
  }
  source = replaceOne(source, /^(\s*versionCode\s+(?:=\s*)?)\d+\s*$/gm, String(code));
  source = replaceOne(source, /^(\s*versionName\s+(?:=\s*)?)["'][^"']+["']\s*$/gm, JSON.stringify(version));
  return source;
}

function prepareAndroidNavigation(main, appId) {
  const java = path.join(main, 'java', ...appId.split('.'));
  const activity = path.join(java, 'MainActivity.java');
  const source = fs.readFileSync(activity, 'utf8');
  const register = 'registerPlugin(WordWorldNavigation.class);';
  if (!source.includes(register)) {
    const anchor = /^([ \t]*)super\.onCreate\(savedInstanceState\);/m;
    if (!anchor.test(source)) throw new Error('Register WordWorldNavigation in MainActivity');
    fs.writeFileSync(activity, source.replace(anchor, (line, indent) => indent + register + '\n' + line));
  }
  fs.copyFileSync(path.join(__dirname, 'android-navigation', 'WordWorldNavigation.java'), path.join(java, 'WordWorldNavigation.java'));
  const manifest = path.join(main, 'AndroidManifest.xml');
  const xml = fs.readFileSync(manifest, 'utf8');
  if (!xml.includes('android:enableOnBackInvokedCallback')) {
    fs.writeFileSync(manifest, xml.replace('<application', '<application\n        android:enableOnBackInvokedCallback="true"'));
  }
}

function main() {
  const file = path.join(root, 'android/app/build.gradle');
  fs.writeFileSync(file, applyVersion(fs.readFileSync(file, 'utf8'), pkg.version, pkg.androidVersionCode, cap.appId));
  const mainSource = path.join(root, 'android/app/src/main');
  prepareAndroidUpdater(mainSource, cap.appId);
  prepareAndroidSpeech(mainSource, cap.appId);
  prepareAndroidReminders(mainSource, cap.appId);
  prepareAndroidNavigation(mainSource, cap.appId);
  const notices = path.join(root, 'web/dist/notices');
  fs.mkdirSync(notices, { recursive: true });
  for (const [source, name] of [
    ['LICENSE', 'CODE-MIT.txt'],
    ['app/THIRD_PARTY.txt', 'VOCABULARY-NOTICES.txt'],
    ['app/data/LICENSE-CC-BY-NC-SA-4.0.txt', 'CC-BY-NC-SA-4.0.txt'],
    ['web/app/assets/LICENSES.txt', 'ASSET-LICENSES.txt'],
    ['web/data/WORDNET-LICENSES.txt', 'WORDNET-LICENSES.txt'],
    ['web/docs/DATA.md', 'CURRENT-DATA.md'],
    ['docs/DATA.md', 'SOURCE-DATA.md'],
    ['web/docs/VOCABULARY-SIZE.md', 'VOCABULARY-SIZE.md']
  ]) fs.copyFileSync(path.join(root, source), path.join(notices, name));
  console.log('Android version:', pkg.version, pkg.androidVersionCode);
}
module.exports = { applyVersion, prepareAndroidNavigation };
if (require.main === module) main();
