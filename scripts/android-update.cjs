'use strict';
const fs = require('node:fs');
const path = require('node:path');

function prepareAndroidUpdater(main, appId) {
  const java = path.join(main, 'java', ...appId.split('.'));
  const activityPath = path.join(java, 'MainActivity.java');
  const manifestPath = path.join(main, 'AndroidManifest.xml');
  let activity = fs.readFileSync(activityPath, 'utf8');
  let manifest = fs.readFileSync(manifestPath, 'utf8');
  if (!activity.includes('registerPlugin(WordWorldUpdater.class);')) {
    const template = /(public class MainActivity extends BridgeActivity\s*\{)\s*\}/;
    if (!template.test(activity)) throw new Error('Configure WordWorldUpdater in the customized MainActivity');
    activity = activity.replace(template, `$1
    @Override
    public void onCreate(android.os.Bundle savedInstanceState) {
        registerPlugin(WordWorldUpdater.class);
        super.onCreate(savedInstanceState);
    }
}`);
  }
  if (!manifest.includes('android:name="android.permission.REQUEST_INSTALL_PACKAGES"')) {
    manifest = insertBefore(manifest, '</manifest>', '    <uses-permission android:name="android.permission.REQUEST_INSTALL_PACKAGES" />\n');
  }
  const provider = 'android:name=".WordWorldUpdater$UpdateFileProvider"';
  if (!manifest.includes(provider)) {
    manifest = insertBefore(manifest, '</application>', `<provider
            ${provider}
            android:authorities="\${applicationId}.updates"
            android:exported="false"
            android:grantUriPermissions="true">
            <meta-data android:name="android.support.FILE_PROVIDER_PATHS" android:resource="@xml/update_file_paths" />
        </provider>
    `);
  }
  const resources = path.join(main, 'res', 'xml');
  fs.mkdirSync(resources, { recursive: true });
  fs.copyFileSync(path.join(__dirname, 'android-updater', 'WordWorldUpdater.java'), path.join(java, 'WordWorldUpdater.java'));
  fs.writeFileSync(path.join(resources, 'update_file_paths.xml'), '<paths><cache-path name="updates" path="wordworld-update/" /></paths>\n');
  fs.writeFileSync(activityPath, activity);
  fs.writeFileSync(manifestPath, manifest);
}

function insertBefore(source, anchor, insertion) {
  const at = source.indexOf(anchor);
  if (at < 0 || source.indexOf(anchor, at + anchor.length) >= 0) throw new Error('Unexpected Android manifest template');
  return source.slice(0, at) + insertion + source.slice(at);
}

module.exports = { prepareAndroidUpdater };
