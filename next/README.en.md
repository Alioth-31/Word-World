# Word World · 0.6.0-beta.2 integration candidate

[简体中文](README.md) | English · [Project home](../README.en.md)

## Features

- Today: adaptive daily workload, due reviews, focused practice and football matches.
- Dictionary: vocabulary, passage lessons, active recall and reading; full-screen sheet from the lower-left icon.
- Profile: records, settings, long-term study plan and vocabulary-size screening; full-screen sheet from the lower-right icon.
- Club: crest, kits, roster and season progression. Football is an integral part of learning.
- Memory: independent implementation of FSRS-4.5 long-term equations; target retention and delayed evidence remain distinct.
- General vocabulary screening: 40/80 questions across the first 20,000 BNC/COCA word families; not a standardized score.

## Build and test

Node.js 22+, no runtime dependencies to install. From `next/`:

```sh
npm test
npm run build
```

Open `dist/Word-World.html`. The normal build has no preloaded study records and needs no network to obtain fonts, scripts or vocabulary. Optional browser tests require Python, Playwright and Chromium, for example `python validation/vocabulary-size-browser.py`.

## Source layout

`src/` contains page and application entry points; `app/js/` learning modules, `app/styles/` styles, `app/assets/` licensed design assets, `data/` pilot data, `tests/` logic tests, and `validation/` browser regressions.

## Integration gates

This candidate retains a separate source entry and 148 pilot vocabulary entries. It must not replace the existing application's 5,530-entry dictionary before full-corpus integration, legacy backup migration, Android build and device verification. Do not upgrade the main app version or distribute APKs before these gates pass. The screening bank has not been calibrated on real learners and cannot predict examination scores. See [data and licenses](docs/DATA.md) and [assessment methodology](docs/VOCABULARY-SIZE.md). Study records remain in browser storage; the project has no remote study-record server. Device speech synthesis may use the network. Clearing browser data or changing browsers may erase records.
