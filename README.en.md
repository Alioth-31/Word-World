# Word World

**A passage-first, offline English learning system.**

**Latest stable release 0.9.0** · [Official download](https://wwd.yctstudy.xyz/download/) · [GitHub releases](https://github.com/Alioth-31/Word-World/releases/latest) · [Changelog](CHANGELOG.md)

[简体中文](README.md) | English

[![Tests](https://github.com/Alioth-31/Word-World/actions/workflows/test.yml/badge.svg?branch=main)](https://github.com/Alioth-31/Word-World/actions/workflows/test.yml)
[![Code: MIT](https://img.shields.io/badge/Code-MIT-344d48)](LICENSE)

## Learning experience

Today prioritizes due reviews. Each group contains up to six tasks, and you can resume it after reopening the app. The summary shows immediate corrections and delayed recall separately. Eligible learners can try one question in a new context. Learning data stays on the device and no account is required.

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
| Adaptive planning | Resume short study groups built from due reviews and the remaining study budget. New words are ordered using vocabulary assessment and exam relevance |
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

Android debug builds require JDK 21 and Android SDK 36. On Windows, `build-android.cmd` writes `output/word-world-debug.apk`. For a manual build, run `npm ci`, then use `npm run android:init` for a new Android project or `npm run android:sync` for an existing one. Run `npm run android:apk` to build the package. See the [Android release instructions](docs/ANDROID-RELEASE.md) for signing.

## Local data and upgrades

The stable Android app ID is `com.yct.wordworld`. An in-place upgrade from signed version `0.8.0` to `0.9.0` retained learning records on an Android 16 (API 36) emulator. To move records across devices, browsers or earlier test packages, export a JSON backup in Settings. Before restoring, you can preview changes to learning records and bookmarks.

[Privacy](PRIVACY.en.md) · [Data and licenses](docs/DATA.en.md) · [Current data notices](web/docs/DATA.md) · [Architecture](docs/ARCHITECTURE.md) · [Assessment method](web/docs/VOCABULARY-SIZE.md)

## Source layout

`web/` contains the current app and its distribution build. The root `app/` directory holds the compatibility baseline and data and modules shared with the current build. [Architecture](docs/ARCHITECTURE.md) · [Data and licenses](web/docs/DATA.md)
