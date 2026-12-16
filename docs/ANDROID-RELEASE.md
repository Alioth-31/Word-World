# Android release

See the [latest signed release](https://github.com/Alioth-31/Word-World/releases/latest). Build and sign distribution APKs locally using the existing owner-controlled key. GitHub Actions runs source checks and isolated Android tests.

- Retain application ID `com.yct.wordworld`, the release signing certificate, the Capacitor origin and local-storage keys for upgrades.
- Previous development builds used `com.wordworld.kaoyan` or `wordworld.yct`. Android treats the new ID as a separate application: export a JSON backup from the old app, install the new app, and import the backup. In-place upgrading across these IDs is impossible. For a local generated Android project with the old ID, preserve any local native changes and regenerate the Android project before building.
- Root package metadata supplies the version name and Android version code; check previously distributed APKs before assigning a higher code.
- JDK 21, Node.js 22 and Android SDK/build tools 36.0.0.
- Use the committed dependency lock with `npm ci` to restore the local build environment.

## Candidate build

Build from the verified `dev` commit. Run `npm ci`, then `npm run android:init` for a new Android project or `npm run android:sync` for an existing one. Run `npm test` with the synchronized bundle. From `android/`, run `gradlew.bat assembleRelease --no-daemon` on Windows or `./gradlew assembleRelease --no-daemon` on macOS or Linux.

Keep each candidate and its `SHA256SUMS.txt` in `output/android/candidates/<version>/<versionCode>/`. Upload the verified candidate to a GitHub draft or prerelease and link it from the existing PR. After acceptance, publish the exact verified package and keep it locally in `output/android/<version>/` with its checksum. The preview and debug build use `output/preview.html` and `output/word-world-debug.apk`.

## Sign a release APK

Sign locally with the existing owner-controlled release key so the resulting APK can upgrade an installed release. Keep the key, credentials and backups outside the repository. Upload only the verified APK and release verification files to GitHub. The Android SDK Build Tools provide `zipalign` and `apksigner`.

```sh
VERSION=$(node -p "require('./package.json').version")
CODE=$(node -p "require('./package.json').androidVersionCode")
CANDIDATE="output/android/candidates/$VERSION/$CODE"
ALIGNED=$(mktemp -d)/aligned.apk
mkdir -p "$CANDIDATE"
zipalign -P 16 -f 4 android/app/build/outputs/apk/release/app-release-unsigned.apk "$ALIGNED"
apksigner sign --ks "$WORD_WORLD_KEYSTORE" --ks-key-alias wordworld \
  --out "$CANDIDATE/word-world-$VERSION.apk" "$ALIGNED"
apksigner verify --verbose --print-certs "$CANDIDATE/word-world-$VERSION.apk"
zipalign -c -P 16 4 "$CANDIDATE/word-world-$VERSION.apk"
```

Set `WORD_WORLD_KEYSTORE` to the location of your existing key. Write `SHA256SUMS.txt` beside the APK with its SHA-256 and exact filename.

Use the same release key for the final stable package and future upgrades. A debug signature will not upgrade to a different release signature; export a JSON backup before replacing a mismatched installation.

## Acceptance before stable

The updater reads the stable manifest at `https://wwd.yctstudy.xyz/updates/android/stable.json` and verifies APK size, SHA-256, package ID, version code and signing certificate. Keep the established certificate (`4e09ffa541c8e97036d4c07dea0fd40ec5a977fbdd25038dd8f1f5433da7d626`). The Android preparation step applies the updater bridge and manifest entries to a generated native project.

Use Android Studio or a physical Android device to verify a signed in-place upgrade from the current stable APK and confirm learning records survive. Separately test the in-app updater, including failed or cancelled downloads, the install-source settings prompt, cancellation at Android's installer and retry.

Record the tested commit, version code, APK checksum and certificate SHA-256. Review the bundled third-party notices. After approval, publish `word-world-<version>.apk` and `SHA256SUMS.txt` under `v<version>` from the verified commit on `main`. The website maintainer verifies the public APK before advancing the stable manifest. See the [website runbook](../site/README.md).
