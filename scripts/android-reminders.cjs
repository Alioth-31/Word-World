'use strict';
const fs = require('node:fs');
const path = require('node:path');

function prepareAndroidReminders(main, appId) {
  const java = path.join(main, 'java', ...appId.split('.'));
  const activityPath = path.join(java, 'MainActivity.java');
  const manifestPath = path.join(main, 'AndroidManifest.xml');
  const register = 'registerPlugin(WordWorldReminders.class);';
  let activity = fs.readFileSync(activityPath, 'utf8');
  let manifest = fs.readFileSync(manifestPath, 'utf8');
  if (!activity.includes(register)) {
    const anchor = /^([ \t]*)super\.onCreate\(savedInstanceState\);/m;
    if (!anchor.test(activity)) throw new Error('Register WordWorldReminders in MainActivity');
    activity = activity.replace(anchor, (line, indent) => indent + register + '\n' + line);
  }
  const receiver = 'android:name=".WordWorldReminders$ReminderReceiver"';
  if (!manifest.includes(receiver)) {
    manifest = manifest.replace('</application>', `<receiver ${receiver} android:exported="false">
            <intent-filter>
                <action android:name="android.intent.action.BOOT_COMPLETED" />
                <action android:name="android.intent.action.MY_PACKAGE_REPLACED" />
                <action android:name="android.intent.action.TIME_SET" />
                <action android:name="android.intent.action.TIMEZONE_CHANGED" />
            </intent-filter>
        </receiver>
    </application>`);
  }
  for (const permission of ['POST_NOTIFICATIONS', 'RECEIVE_BOOT_COMPLETED']) {
    const name = 'android.permission.' + permission;
    if (!manifest.includes('"' + name + '"')) {
      manifest = manifest.replace('</manifest>', '    <uses-permission android:name="' + name + '" />\n</manifest>');
    }
  }
  fs.copyFileSync(path.join(__dirname, 'android-reminders', 'WordWorldReminders.java'), path.join(java, 'WordWorldReminders.java'));
  const drawable = path.join(main, 'res', 'drawable');
  fs.mkdirSync(drawable, {recursive:true});
  fs.copyFileSync(path.join(__dirname, 'android-reminders', 'ic_stat_study.xml'), path.join(drawable, 'ic_stat_study.xml'));
  fs.writeFileSync(activityPath, activity);
  fs.writeFileSync(manifestPath, manifest);
}

module.exports = {prepareAndroidReminders};
