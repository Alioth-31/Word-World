# Source architecture

The root package defines the integrated application version. `web/` is the canonical runtime; `app/data/` is the existing versioned content source. `app/` outside `data/` and legacy unit tests remain a compatibility reference for the 0.6.0-beta.1 upgrade, not a second supported runtime.

| Area | Location | Contract |
| --- | --- | --- |
| Canonical composition | `web/src/` | One offline HTML entry, integrated learning/navigation |
| Content | `app/data/`, `web/data/`, `web/app/js/full-catalog.js` | 5,530 stable source IDs and exam rows retained; original extras have no fabricated ranking |
| Learning | `web/app/js/`, `web/src/application.js` | Shared daily budget, independent task evidence, local import |
| Memory | `web/app/js/recall-model.js` | Independent FSRS-4.5 long-term equations; migration preserves existing due dates |
| State | `web/app/js/state-migration.js` | Legacy schema-3 remains unchanged; current schema-1 saved separately; portable backup envelope v1 |
| Football | `web/app/js/football-*.js` | Rewards follow real study events; no enable/disable state or memory-date mutation |
| Build | `web/build-offline.cjs`, root `package.json`, `capacitor.config.json` | Canonical offline build, identical HTML for preview and Android; missing full data fails build |
| Verification | `tests/`, `web/tests/`, `web/validation/` | Legacy contracts, actual dictionary integrity, migration, current browser regressions |

Root `npm run preview` writes `output/preview.html` and `web/dist/index.html`. Root `npm run build` tests before building; the Android webDir is `web/dist`. No generated preview, APK, personal record or raw external corpus is tracked. Explicit source-data refresh remains a separate operation. The old preview can be built for recovery with `npm run preview:legacy`, writing `output/legacy-preview.html` only.

Original source definitions and all rank/count fields are retained; supplementary examples do not overwrite source definitions. Legacy skill records are transferred only when their question variants, word and skill match exactly; the original record is preserved in the legacy save and exported backup. Missing evidence must not be treated as verified mastery.
