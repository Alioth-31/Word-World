# Android release

The release preparation branch freezes features. The candidate does not constitute a stable public release.

- Application ID: `wordworld.yct` (owner-selected permanent ID for the first stable release). Retain this ID, signing certificate, Capacitor origin and local-storage keys for later upgrades.
- Previous development builds used `com.wordworld.kaoyan`. Android treats the new ID as a separate application: export a JSON backup from the old app, install the new app, and import the backup. In-place upgrading across these IDs is impossible. For a local generated Android project with the old ID, preserve any local native changes and regenerate the Android project before building.
- Root package metadata supplies the version name and Android version code; check previously distributed APKs before assigning a higher code.
- JDK 21, Node.js 22 and Android SDK/build tools 36.0.0.
- Commit the dependency lock produced by the candidate build and repeat the build with `npm ci` before stable distribution.

## Candidate build

Run the Android APK workflow on the release branch. It builds both debug and unsigned release APKs, verifies their package metadata and exact bundled HTML, and uploads checksums and the resolved npm dependency lock. Only the debug artifact is installable without an owner-provided signature; it is for smoke testing, not stable distribution.

## Sign a release APK

Keep the release keystore under the owner's control, outside the repository, with a secure backup. If an earlier distributed build uses a release key, use that same key. Do not commit keystores, passwords or generated APKs. Android SDK build-tools provide `zipalign` and `apksigner`; examples assume those binaries are on PATH:

```sh
zipalign -P 16 -f -v 4 word-world-0.6.0-rc.1-unsigned.apk aligned.apk
apksigner sign --ks /secure/path/word-world.jks --ks-key-alias wordworld --out word-world-0.6.0-rc.1.apk aligned.apk
apksigner verify --verbose --print-certs word-world-0.6.0-rc.1.apk
zipalign -c -P 16 -v 4 word-world-0.6.0-rc.1.apk
```

Use the same release key for the final stable package and future upgrades. A debug signature will not upgrade to a different release signature; export a JSON backup before replacing a mismatched installation.

## Acceptance before stable

Record the exact commit, dependency lock, APK checksum and certificate SHA-256. On physical Android devices verify first launch in airplane mode, vocabulary and practice, delayed review, Word FC, background/force-stop/restart persistence, JSON export/import, file picker/share, text scaling, navigation and upgrade from the signed RC without clearing data. Review bundled third-party notices, attribution and redistribution rights; distribution is noncommercial under the bundled vocabulary terms. Resolve failures before publication.

After acceptance, bump the root version to 0.6.0 and version code to a strictly higher value, rebuild with the committed dependency lock, sign and repeat upgrade checks. Create a GitHub release for the verified commit tagged v0.6.0 and attach only the signed APK, its checksum and release notes. Never publish the debug or unsigned candidate as stable.
