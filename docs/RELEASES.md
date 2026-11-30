# Release policy

Use Semantic Versioning (`MAJOR.MINOR.PATCH`) independently of data and backup schema versions. The root `package.json` is the sole product version source. Content metadata and learning-record schemas retain their independent revisions. Never bump for individual local experiments.

| Channel | Purpose | Example |
| --- | --- | --- |
| Development | Work on a `dev/*` branch | Unreleased |
| Beta | Integrated source milestone; incomplete device validation | `0.6.0-beta.2` |
| RC | Feature freeze; full regression and installation/update tests | `0.6.0-rc.1` |
| Stable | Verified signed/tagged distribution and upgrade path | `0.6.0` |
| Patch | Compatible stable-series bug fix | `0.6.1` |

The current merged source milestone is `0.6.0-beta.2`. The release preparation branch now builds `0.6.0` for owner-local personal distribution, pending signature and device acceptance. This version designation is not a claim that a public stable release has been published. The stable target is `0.6.0`; no stable APK or release tag is asserted. Android versionCode must increase for each distributed APK independently of SemVer. The root `androidVersionCode` field controls the generated Android project. The RC is 60001 and the personal 0.6.0 build is 60002, subject to checking previous distributed version codes. See [Android release instructions](ANDROID-RELEASE.md).

## Gates

1. Review one coherent checkpoint with no personal data or generated bundles tracked; full vocabulary and identifiers must be preserved.
2. Source checks, both legacy and current unit tests, and canonical offline build pass. Verify exact PR head CI before merging. Resolve failures, not merely suppress them.
3. Beta integration may merge to main once source and upgrade contracts pass; RC additionally requires Android emulator installation and upgrade regression, physical-device offline/persistence/backup/update tests, accessibility review, Android build, and data-rights review.
4. Stable requires release approval, verified signed/tagged distribution, and release notes. Tag `v` + package version; mark beta and RC releases as prereleases. Do not publish debug APKs as stable.
5. Do not auto-merge or publish future milestones without explicit owner authorization.
