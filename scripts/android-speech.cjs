'use strict';
const fs = require('node:fs');
const path = require('node:path');

function prepareAndroidSpeech(main, appId) {
  const java = path.join(main, 'java', ...appId.split('.'));
  const activityPath = path.join(java, 'MainActivity.java');
  const manifestPath = path.join(main, 'AndroidManifest.xml');
  const register = 'registerPlugin(WordWorldSpeech.class);';
  let activity = fs.readFileSync(activityPath, 'utf8');
  let manifest = fs.readFileSync(manifestPath, 'utf8');
  if (!activity.includes(register)) {
    const onCreate = /^([ \t]*)super\.onCreate\(savedInstanceState\);/m;
    if (!onCreate.test(activity)) throw new Error('Register WordWorldSpeech in the customized MainActivity');
    activity = activity.replace(onCreate, (line, indent) => indent + register + '\n' + line);
  }
  // Capacitor's WebChromeClient requests both permissions on getUserMedia({ audio: true }).
  const mic = [
    ['android.permission.RECORD_AUDIO', '<uses-permission android:name="android.permission.RECORD_AUDIO" />'],
    ['android.permission.MODIFY_AUDIO_SETTINGS', '<uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />'],
    ['android.hardware.microphone', '<uses-feature android:name="android.hardware.microphone" android:required="false" />']
  ].filter(([name]) => !manifest.includes(name)).map(([, item]) => '    ' + item);
  if (mic.length) manifest = manifest.replace(/^([ \t]*)<application\b/m, mic.join('\n') + '\n\n$&');
  const action = '<action android:name="android.intent.action.TTS_SERVICE" />';
  if (!manifest.includes('android.intent.action.TTS_SERVICE')) {
    const intent = `<intent>\n            ${action}\n        </intent>`;
    if (manifest.includes('</queries>')) {
      manifest = manifest.replace('</queries>', `    ${intent}\n    </queries>`);
    } else {
      const application = /^([ \t]*)<application\b/m;
      if (!application.test(manifest)) throw new Error('Add the TTS service query to the Android manifest');
      manifest = manifest.replace(application, `    <queries>\n        ${intent}\n    </queries>\n\n$&`);
    }
  }
  fs.copyFileSync(path.join(__dirname, 'android-speech', 'WordWorldSpeech.java'), path.join(java, 'WordWorldSpeech.java'));
  fs.writeFileSync(activityPath, activity);
  fs.writeFileSync(manifestPath, manifest);
}

module.exports = { prepareAndroidSpeech };
