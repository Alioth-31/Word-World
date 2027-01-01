# Word World

**A passage-first, offline English learning system.**

**Latest stable release 0.10.0** · [Official download](https://wwd.yctstudy.xyz/download/) · [GitHub releases](https://github.com/Alioth-31/Word-World/releases/latest) · [Changelog](CHANGELOG.md)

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
| Dictionary and study cards | 5,530 core entries plus supplementary words, pronunciation and examples. Bookmark selected text, compare meanings across exam sentences or recall an English phrase from its Chinese meaning. Revisit a day's new or difficult words from the calendar |
| Pronunciation and dictation | Listen to recorded speakers, slow down playback or choose a different reading. Compare your own voice with the recording. Practice spelling studied words by ear and check the original exam sentence |
| Guided reading | Follow selected sentences from one exam passage, expand the context, listen at a slower pace and explore phrases. Revisit today's words and bookmarks |
| Exam practice | Choose a question type across 28 bundled exams, resume an unfinished paper and look up selected words. Retry mistakes while keeping the original score |
| Word recall | Fill gaps in exam sentences and compare spellings and word forms. Revisit a difficult sentence first, then try a different one after writing the word independently. Hints, corrections and delayed attempts are tracked separately |
| Back translation | Choose from 60 reading excerpts, 140 exam translation prompts or sentences linked to studied words. Hide and recall parts of long sentences, compare drafts with the original or your previous version, and revisit expressions from your notes |
| Memory scheduling | Published FSRS-4.5 equations for reviews. First attempts, immediate retries, delayed recall and transfer are tracked separately |
| Adaptive planning | Due reviews and the daily budget guide short study groups. Screening results, exam relevance and sentence difficulty inform word and example selection |
| Vocabulary screening | A word-family estimate, a range rounded outward to hundreds, first-response timing and exam score references |
| Check-ins and reminders | Save or share a check-in image. On Android, schedule daily reminders, send a test notification and track stable update downloads |
| Word FC | Learning-driven matches, player collection, lineup and seasons, with custom team names, crests and kit colors |

## Run and build

Node.js 22+; the offline preview requires no npm dependencies.

```sh
npm test
npm run preview
```

Open `output/preview.html` and keep the generated `web/dist/recordings/` directory in the same project. The Android web bundle and browser preview use the same generated content from `web/dist/index.html`, with no runtime downloads of vocabulary, fonts or scripts.

Android debug builds require JDK 21 and Android SDK 36. On Windows, `build-android.cmd` writes `output/word-world-debug.apk`. For a manual build, run `npm ci`, then use `npm run android:init` for a new Android project or `npm run android:sync` for an existing one. Run `npm run android:apk` to build the package. See the [Android release instructions](docs/ANDROID-RELEASE.md) for signing.

## Local data and upgrades

The stable Android app ID is `com.yct.wordworld`. Install the update over the previous stable release to keep your learning records on the device. To move records across devices, browsers or earlier test packages, export a JSON backup in Settings. Before restoring, you can preview changes to learning records and bookmarks.

[Privacy](PRIVACY.en.md) · [Data and licenses](docs/DATA.en.md) · [Current data notices](web/docs/DATA.md) · [Architecture](docs/ARCHITECTURE.md) · [Assessment method](web/docs/VOCABULARY-SIZE.md)

## Source layout

`web/` contains the current app and its distribution build. The root `app/` directory holds the compatibility baseline and data and modules shared with the current build. [Architecture](docs/ARCHITECTURE.md) · [Data and licenses](web/docs/DATA.md)
