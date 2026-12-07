# Release policy

Use `MAJOR.MINOR.PATCH` in `package.json` for `main` and Android builds. Increment the minor version for compatible features and the patch version for compatible fixes. Data and backup schemas have their own versions. Group a complete version update in one pull request and use CI artifacts for test APKs.

The current stable release is [v0.6.0](https://github.com/Alioth-31/Word-World/releases/tag/v0.6.0), tagged at `fa80c7059a7e7332bce55f7edfc15e2dd385490b`. Android application ID `com.yct.wordworld`, versionCode 60002. The signed APK passed v2/v3 verification and the exact source passed Android emulator regression. Physical-device coverage remains limited. Android versionCode must increase for each distributed APK independently of SemVer; the root `androidVersionCode` controls generated native metadata. See [Android release instructions](ANDROID-RELEASE.md).

## Gates

1. Keep routine changes local. When the owner asks to sync a complete version update, push its development branch and open one PR against `main` for collaborators and CI to test. Include the scope and test results. Keep follow-up changes for that version in the same PR.
2. Merge with owner approval after the exact PR head passes source tests, the offline build, and CI. Keep personal data and generated builds outside Git. Preserve vocabulary IDs and backup compatibility.
3. Publish only when ready to distribute the APK. Check Android installation and in-place upgrade, persistence, backup/restore, and bundled data notices. With owner approval, tag the verified `main` commit as `vMAJOR.MINOR.PATCH` and attach the release-signed APK, release notes, and checksum. Keep the Android package ID and signing certificate and increase `versionCode` for each distributed APK.
