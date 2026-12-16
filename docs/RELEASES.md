# Release policy

Use `MAJOR.MINOR.PATCH` in `package.json` for `main` and Android builds. Increment the minor version for compatible features and the patch version for compatible fixes. Data and backup schemas have their own versions. Group a complete version update in one pull request. Build, sign and verify distribution APKs locally, then upload them as GitHub Release assets.

The first stable release, [v0.6.0](https://github.com/Alioth-31/Word-World/releases/tag/v0.6.0), established the `com.yct.wordworld` application ID and release certificate. Android `versionCode` increases independently of SemVer. The root `androidVersionCode` controls generated native metadata. See the [official Android download](https://wwd.yctstudy.xyz/download/), the [GitHub release](https://github.com/Alioth-31/Word-World/releases/latest) and [Android release instructions](ANDROID-RELEASE.md).

## Gates

1. Keep routine changes local. Start each version from the latest `main`. When the owner asks to sync a complete version update, push it to the shared `dev` branch and open one PR against `main` for collaborators and CI to test. Include the scope and test results. Keep follow-up changes for that version in the same PR.
2. After source checks pass, build and sign the candidate APK locally from the verified development commit. Upload the checked package to the corresponding GitHub prerelease and link it in the pull request when the candidate is published. Update and retest the development branch and candidate when testing finds issues. Keep personal data and generated builds outside Git.
3. Verify signed Android installation, in-place upgrade with learning-data retention, and in-app update failure recovery before updating `main`. Publish the accepted APK and matching checksum from the verified commit as `vMAJOR.MINOR.PATCH`. Keep the Android package ID and certificate and use a greater `versionCode` for builds that must upgrade a previously distributed package.
4. Give the website maintainer the tag, signed APK, checksum and release notes. Keep the previous versions in the website changelog, verify the download and stable manifest, and display one latest stable version in each root README.
