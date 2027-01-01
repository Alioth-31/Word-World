# Word World · Current runtime source

[简体中文](README.md) | English · [Project home](../README.en.md)

This directory is the sole default runtime entry. Run `npm test` and `npm run preview` from the repository root. The complete dictionary is read from `../app/data/`, not duplicated here; the build checks all 5,530 entries and exam frequency rows. Generated `dist/index.html` is used for Android, and root `output/preview.html` contains identical browser preview content. The build extracts the recordings from `data/recordings/` to `dist/recordings/`. Both entry points read individual clips from that directory using relative paths.

`src/` is the app entry, `app/js/` contains feature modules, `app/styles/` and `app/assets/` contain visual assets, `data/` holds supplementary data, `tests/` contains logic tests, and `validation/` contains browser regressions. Browser regressions require Python, Playwright and Chromium.

[Architecture](../docs/ARCHITECTURE.md) · [Data and licenses](docs/DATA.md) · [Learning path](docs/STUDY-PATH.md) · [Recall model](docs/RECALL-MODEL.md) · [Long-term planning](docs/LONG-TERM-PLAN.md)
