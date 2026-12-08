# Word World

**A passage-first, offline English learning system.**

Source version `0.8.0`. Latest stable version `0.7.0`. [Official download](https://wwd.yctstudy.xyz/download/) · [GitHub releases](https://github.com/Alioth-31/Word-World/releases/latest) · [Changelog](CHANGELOG.md) · [Release policy](docs/RELEASES.md)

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
| Dictionary and study cards | Complete 5,530-entry base vocabulary with supplementary entries, exam context, pronunciation, and a replay of today's new words. Selected text can be bookmarked in study cards |
| Exam and usage practice | 28 bundled textual exams, priority words and phrases from the original passages, selection lookup and bookmarks, reading, sentence structure, translation and writing self-check |
| Memory scheduling | Independent implementation of published FSRS-4.5 long-term equations; separates first attempts, immediate repair, delayed recall and transfer |
| Adaptive planning | New words ordered by vocabulary assessment and exam relevance. Daily plans account for review load, exam deadlines and weekly adjustments |
| Vocabulary screening | Adaptive test with an estimate shown to the nearest word family, an interval rounded outward to hundreds, first-response timing and exam score references |
| Check-ins and reminders | Save or share a study check-in image. Android supports optional daily task notifications and badges for stable updates |
| Word FC | Learning-driven matches, player collection, lineup and seasons, with custom team names, crests and kit colors |

## Run and build

Node.js 22+; the offline preview requires no npm dependencies.

```sh
npm test
npm run preview
```

Open `output/preview.html`. The Android web bundle and browser preview use the same generated content from `web/dist/index.html`, with no runtime downloads of vocabulary, fonts or scripts.

Android debug builds require JDK 21, Android SDK 36 and the project dependencies. Run `npm ci` and `npm run build`, initialize Android with `npm run android:init` on the first build, then run `npm run android:sync` and `npm run android:apk`. Windows users can run `build-android.cmd`. The published 0.6.0 APK was signed and tested on an Android 35 emulator. Physical-device coverage remains limited. [Android release instructions](docs/ANDROID-RELEASE.md)

## Local data and upgrades

The permanent Android application ID is `com.yct.wordworld`. Earlier development installations using `com.wordworld.kaoyan` or `wordworld.yct` are separate apps; use JSON backup and restore to transfer records. Regenerate an existing local native project with the old ID.

When upgrading from `0.6.0-beta.1`, an existing legacy save is migrated if no current save exists. Matching word IDs, due dates, bookmarks, historical records and match data are retained. The original legacy save is left untouched; incompatible skill definitions are not silently treated as equivalent evidence. JSON export and import are available in Settings. Storage may differ across browsers or paths; use a backup to move records.

[Privacy](PRIVACY.en.md) · [Data and licenses](docs/DATA.en.md) · [Current data notices](web/docs/DATA.md) · [Architecture](docs/ARCHITECTURE.md) · [Assessment method](web/docs/VOCABULARY-SIZE.md)

## Source layout

`web/` is the sole default runtime and distribution entry. `app/data/` retains the complete base vocabulary and statistical assets. Other `app/` files and historical tests serve as a compatibility baseline. The development source includes textual exams, the vocabulary index, and dictionary senses under their respective terms. Assessment calibration and long-term learning-effect validation remain open. [Architecture](docs/ARCHITECTURE.md) · [Data and licenses](web/docs/DATA.md)
