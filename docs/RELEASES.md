# Release policy

Use `MAJOR.MINOR.PATCH` in `package.json` for `main` and Android builds. Increment the minor version for compatible features and the patch version for compatible fixes. Data and backup schemas have their own versions. Group a complete version update in one pull request. Build, sign and verify distribution APKs locally, then upload them as GitHub Release assets.

The first stable release, [v0.6.0](https://github.com/Alioth-31/Word-World/releases/tag/v0.6.0), established the `com.yct.wordworld` application ID and release certificate. Android `versionCode` increases independently of SemVer. The root `androidVersionCode` controls generated native metadata. See the [official Android download](https://wwd.yctstudy.xyz/download/), the [GitHub release](https://github.com/Alioth-31/Word-World/releases/latest) and [Android release instructions](ANDROID-RELEASE.md).

## Gates

1. Keep routine changes local. Start each version from the latest `main`. When the owner asks to sync a complete version update, push it to the shared `dev` branch and open one PR against `main` for collaborators and CI to test. Include the scope and test results. Keep follow-up changes for that version in the same PR.
2. After source checks pass, build and sign the candidate APK locally from the verified development commit. Upload the checked package to the corresponding GitHub prerelease and link it in the pull request when the candidate is published. Update and retest the development branch and candidate when testing finds issues. Keep personal data and generated builds outside Git.
3. Verify Android installation, in-place upgrade, persistence, backup/restore and bundled data notices. With owner approval, update `main` to the verified commit. Promote an existing prerelease when its tag and APK match that exact commit. Otherwise publish the verified build as `vMAJOR.MINOR.PATCH`. Keep the Android package ID and signing certificate and increase `versionCode` for each new distributed APK.
