# Android release

Version 0.6.0 is published as a signed [stable release](https://github.com/Alioth-31/Word-World/releases/tag/v0.6.0). Keep bundled notices and use the same owner-controlled signing key for subsequent versions. The first release used owner-local signing; the private key was not transferred to GitHub.

- Application ID: `com.yct.wordworld` (permanent reverse-domain-style ID for the first stable release). Retain this ID, signing certificate, Capacitor origin and local-storage keys for later upgrades.
- Previous development builds used `com.wordworld.kaoyan` or `wordworld.yct`. Android treats the new ID as a separate application: export a JSON backup from the old app, install the new app, and import the backup. In-place upgrading across these IDs is impossible. For a local generated Android project with the old ID, preserve any local native changes and regenerate the Android project before building.
- Root package metadata supplies the version name and Android version code; check previously distributed APKs before assigning a higher code.
- JDK 21, Node.js 22 and Android SDK/build tools 36.0.0.
- The dependency lock is committed; all CI builds use `npm ci`.

## Candidate build

Run the Android APK workflow on the development branch and link the run in its pull request. It builds both debug and unsigned release APKs, verifies their package metadata and bundled HTML, and uploads checksums and the resolved npm dependency lock. Use the debug artifact for smoke testing and keep the package version in `MAJOR.MINOR.PATCH` form.

For a complete version, a locally signed APK can be attached to a GitHub prerelease on the verified development commit. After testing and owner approval, update `main` to that commit and promote the release with the same verified APK. Tag a new candidate if the source or APK changes after publication.

## Sign a release APK

On Windows, run `powershell -ExecutionPolicy Bypass -File scripts/setup-android-signing.ps1` once after installing GitHub CLI and a JDK. This creates or reuses an owner-held PKCS12 key in the user home directory, sets the four encrypted repository secrets without printing their contents, and refuses to replace a configured key when the local key is missing. It then starts the signed candidate build (default release branch, override with `-Ref`). Alternatively configure repository Actions secrets `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, and `ANDROID_KEY_PASSWORD`. Run the Android APK workflow manually with `sign_release` enabled. The signed artifact is separate from the debug and unsigned artifacts. The key is not written to the repository and is removed from the runner after signing. The workflow only publishes if manually dispatched on main with both `sign_release` and `publish_stable` enabled, a stable SemVer version, and a successfully verified signed artifact. Enabling publication constitutes confirmation that physical-device and data-rights acceptance has been recorded. Never enable publication for RC builds.

Keep the release keystore under the owner's control, outside the repository, with a secure backup. If an earlier distributed build uses a release key, use that same key. Do not commit keystores, passwords or generated APKs. Android SDK build-tools provide `zipalign` and `apksigner`; examples assume those binaries are on PATH:

```sh
zipalign -P 16 -f -v 4 word-world-0.6.0-unsigned.apk aligned.apk
apksigner sign --ks /secure/path/word-world.jks --ks-key-alias wordworld --out word-world-0.6.0.apk aligned.apk
apksigner verify --verbose --print-certs word-world-0.6.0.apk
zipalign -c -P 16 -v 4 word-world-0.6.0.apk
```

Use the same release key for the final stable package and future upgrades. A debug signature will not upgrade to a different release signature; export a JSON backup before replacing a mismatched installation.

## Acceptance before stable

The updater reads the stable manifest at `https://wwd.yctstudy.xyz/updates/android/stable.json`. Publish the final APK as `word-world-<version>.apk` under tag `v<version>`. The official publishing job verifies the GitHub asset and syncs the same APK to the site before advancing the stable manifest. See the [website runbook](../site/README.md). The app verifies both before inspecting the package ID, version code and signing certificate. Keep the certificate used for 0.6.0 (`4e09ffa541c8e97036d4c07dea0fd40ec5a977fbdd25038dd8f1f5433da7d626`). The Android preparation step applies the updater bridge and its manifest entries each time a native project is generated.

Before publishing, exercise cancellation and retry, the install-source settings prompt, return to the app, and the Android install confirmation. After covering the update path with the stable signing key, check vocabulary assessments, learning records and backups on the upgraded installation.

Record the exact commit, dependency lock, APK checksum and certificate SHA-256. CI additionally installs the APK on an Android emulator, tests offline learning and persisted records, checks an actual versionCode-increasing debug upgrade, and signs/verifies an isolated test release with a disposable CI key. The disposable key is never used for distribution. On physical Android devices verify first launch in airplane mode, vocabulary and practice, delayed review, Word FC, background/force-stop/restart persistence, JSON export/import, file picker/share, text scaling, navigation and upgrade from the signed RC without clearing data. Review bundled third-party notices, attribution and redistribution rights; distribution is noncommercial under the bundled vocabulary terms. Resolve failures before publication.

Version 0.6.0 (code 60002) passed source/browser and emulator validation and the released APK passed signature and checksum verification. For later versions increment the code. Create the release from main using the explicit publish workflow inputs. The workflow tags the verified commit and attaches only the signed APK, checksum and certificate verification record. Never publish the debug or unsigned candidate as stable.
