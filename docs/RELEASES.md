# Release policy

Use Semantic Versioning (`MAJOR.MINOR.PATCH`) independently of data and backup schema versions. The root `package.json` is the sole product version source. Content metadata and learning-record schemas retain their independent revisions. Never bump for individual local experiments.

| Channel | Purpose | Example |
| --- | --- | --- |
| Alpha | Internal development checkpoint on a `dev/*` branch | `0.7.0-alpha.1` |
| Beta | Integrated source milestone; incomplete device validation | `0.6.0-beta.2` |
| RC | Feature freeze; full regression and installation/update tests | `0.6.0-rc.1` |
| Stable | Verified signed/tagged distribution and upgrade path | `0.6.0` |
| Patch | Compatible stable-series bug fix | `0.6.1` |

The current stable release is [v0.6.0](https://github.com/Alioth-31/Word-World/releases/tag/v0.6.0), tagged at `fa80c7059a7e7332bce55f7edfc15e2dd385490b`. Android application ID `com.yct.wordworld`, versionCode 60002. The signed APK passed v2/v3 verification and the exact source passed Android emulator regression. Physical-device coverage remains limited. Android versionCode must increase for each distributed APK independently of SemVer; the root `androidVersionCode` controls generated native metadata. See [Android release instructions](ANDROID-RELEASE.md).

## Gates

1. Review one coherent checkpoint with no personal data or generated bundles tracked; full vocabulary and identifiers must be preserved.
2. Source checks, both legacy and current unit tests, and canonical offline build pass. Verify exact PR head CI before merging. Resolve failures, not merely suppress them.
3. Beta integration may merge to main once source and upgrade contracts pass; RC additionally requires Android emulator installation and upgrade regression, physical-device offline/persistence/backup/update tests, accessibility review, Android build, and data-rights review.
4. Stable requires release approval, verified signed/tagged distribution, and release notes. Tag `v` + package version; mark beta and RC releases as prereleases. Do not publish debug APKs as stable.
5. Do not auto-merge or publish future milestones without explicit owner authorization.
