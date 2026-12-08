# Android release

Version 0.6.0 is published as a signed [stable release](https://github.com/Alioth-31/Word-World/releases/tag/v0.6.0). Keep bundled notices and use the same owner-controlled signing key for subsequent versions. The first release used owner-local signing; the private key was not transferred to GitHub.

- Application ID: `com.yct.wordworld` (permanent reverse-domain-style ID for the first stable release). Retain this ID, signing certificate, Capacitor origin and local-storage keys for later upgrades.
- Previous development builds used `com.wordworld.kaoyan` or `wordworld.yct`. Android treats the new ID as a separate application: export a JSON backup from the old app, install the new app, and import the backup. In-place upgrading across these IDs is impossible. For a local generated Android project with the old ID, preserve any local native changes and regenerate the Android project before building.
- Root package metadata supplies the version name and Android version code; check previously distributed APKs before assigning a higher code.
- JDK 21, Node.js 22 and Android SDK/build tools 36.0.0.
- Use the committed dependency lock with `npm ci` to restore the local build environment.

## Candidate build

Build the candidate APK locally from the checked `dev` commit. Run `npm run build` and `npm run android:sync`, then run `gradlew.bat assembleRelease --no-daemon` in `android/` on Windows. Use `./gradlew` on macOS or Linux. GitHub Actions runs the source checks for the pull request.

For a complete version, verify the local package and upload it to the GitHub prerelease for that development commit. Link the prerelease in the pull request. After testing and owner approval, update `main` to that commit and promote the release with the same verified APK. Tag a new candidate if the source or APK changes after publication.

## Sign a release APK

Sign locally with the existing owner-controlled release key so the resulting APK can upgrade an installed release. Keep the key, credentials and backups outside the repository. Upload only the verified APK and release verification files to GitHub. The Android SDK Build Tools provide `zipalign` and `apksigner`.

```sh
zipalign -P 16 -f -v 4 word-world-0.6.0-unsigned.apk aligned.apk
apksigner sign --ks /secure/path/word-world.jks --ks-key-alias wordworld --out word-world-0.6.0.apk aligned.apk
apksigner verify --verbose --print-certs word-world-0.6.0.apk
zipalign -c -P 16 -v 4 word-world-0.6.0.apk
```

Use the same release key for the final stable package and future upgrades. A debug signature will not upgrade to a different release signature; export a JSON backup before replacing a mismatched installation.

## Acceptance before stable

The updater reads the stable manifest at `https://wwd.yctstudy.xyz/updates/android/stable.json`. Publish the locally signed APK as `word-world-<version>.apk` under tag `v<version>` with `SHA256SUMS.txt`. The website sync verifies the GitHub assets and copies the exact APK before advancing the stable manifest. See the [website runbook](../site/README.md). The app verifies the APK size and SHA-256 before inspecting its package ID, version code and signing certificate. Keep the certificate used for 0.6.0 (`4e09ffa541c8e97036d4c07dea0fd40ec5a977fbdd25038dd8f1f5433da7d626`). The Android preparation step applies the updater bridge and its manifest entries each time a native project is generated.

Before publishing, exercise cancellation and retry, the install-source settings prompt, return to the app, and the Android install confirmation. After covering the update path with the stable signing key, check vocabulary assessments, learning records and backups on the upgraded installation.

Record the exact commit, dependency lock, APK checksum and certificate SHA-256. Verify installation and a versionCode-increasing upgrade on a local Android emulator. On physical Android devices verify first launch in airplane mode, vocabulary and practice, delayed review, Word FC, background and restart persistence, JSON export/import, file picker/share, text scaling, navigation and in-place upgrade. Review the bundled third-party notices and redistribution terms before publication.

For later versions, increase the versionCode. After final approval, create or promote the GitHub Release from the verified commit on `main`. Attach the locally built and signed APK, checksum and certificate verification record.
