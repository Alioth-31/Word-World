# Word World

**A passage-first, offline English learning system.**

`0.6.0` · Stable release · [Download APK](https://github.com/Alioth-31/Word-World/releases/tag/v0.6.0) · [Changelog](CHANGELOG.md) · [Release policy](docs/RELEASES.md)

[简体中文](README.md) | English

[![Tests](https://github.com/Alioth-31/Word-World/actions/workflows/test.yml/badge.svg?branch=main)](https://github.com/Alioth-31/Word-World/actions/workflows/test.yml)
[![Code: MIT](https://img.shields.io/badge/Code-MIT-344d48)](LICENSE)

## Learning experience

The Today screen combines a personalized learning plan with Word FC matches. Full-screen navigation opens the dictionary and passages on the left, and records and settings on the right. The team crest opens club customization. Learning data stays on the device; no account or remote service is required.

```mermaid
flowchart LR
    A[Adaptive daily plan] --> B[Vocabulary and passages]
    B --> C[Retrieval and comprehension]
    C --> D[Delayed review and transfer]
    D --> E[Learning evidence and club growth]
    E --> A
```

| Area | Features |
| --- | --- |
| Dictionary | Complete 5,530-entry postgraduate vocabulary dataset with preserved rankings, definitions, IPA and frequency statistics, plus original supplementary entries |
| Passage and usage practice | Retrieval, reading comprehension, sentence structure, collocations, translation and writing self-check; local passage import |
| Memory scheduling | Independent implementation of published FSRS-4.5 long-term equations; separates first attempts, immediate repair, delayed recall and transfer |
| Adaptive planning | Daily capacity, review-load forecast, exam deadline and weekly adjustment |
| Vocabulary screening | General English, 40/80 items, 0–20,000 reference word families; an uncalibrated pilot rather than a standardized score |
| Word FC | Learning-driven matches, player collection, lineup, club customization and seasons; football is integral |

## Run and build

Node.js 22+; the offline preview requires no npm dependencies.

```sh
npm test
npm run preview
```

Open `output/preview.html`. The Android web bundle and browser preview use the same generated content from `web/dist/index.html`, with no runtime downloads of vocabulary, fonts or scripts.

Android debug builds require JDK 21, Android SDK 36 and the project dependencies: `npm install`, `npm run build`, then initialize Android with `npm run android:init` on the first build, `npm run android:sync`, and `npm run android:apk`. Windows users can run `build-android.cmd`. See [Android release instructions](docs/ANDROID-RELEASE.md). Physical-device and signed-release verification remain outstanding.

## Local data and upgrades

The permanent Android application ID is `com.yct.wordworld`. Earlier development installations using `com.wordworld.kaoyan` or `wordworld.yct` are separate apps; use JSON backup and restore to transfer records. Regenerate an existing local native project with the old ID.

When upgrading from `0.6.0-beta.1`, an existing legacy save is migrated if no current save exists. Matching word IDs, due dates, bookmarks, historical records and match data are retained. The original legacy save is left untouched; incompatible skill definitions are not silently treated as equivalent evidence. JSON export and import are available in Settings. Storage may differ across browsers or paths; use a backup to move records.

[Privacy](PRIVACY.en.md) · [Data and licenses](docs/DATA.en.md) · [Current data notices](web/docs/DATA.md) · [Architecture](docs/ARCHITECTURE.md) · [Assessment method](web/docs/VOCABULARY-SIZE.md)

## Source layout

`web/` is the sole default runtime and distribution entry. `app/data/` retains the complete dictionary and statistical assets; other `app/` files and related historical tests remain a frozen compatibility baseline, not part of the new Android or browser build. See [architecture](docs/ARCHITECTURE.md). Distribution includes derived examination counts and original practice passages, not authentic exam text. Third-party vocabulary remains noncommercial; assessment calibration and long-term learning-effect validation remain open.
