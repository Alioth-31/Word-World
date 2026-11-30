# Changelog

## Unreleased — 0.6.0-beta.2 integration candidate

- Adds the passage-first learning workflow, full-screen navigation, mandatory learning-integrated football, adaptive daily and long-term planning, independent FSRS-4.5 recall modeling, transfer assessment, and general vocabulary-size screening.
- Keeps the 148-entry pilot and its dependency-free offline build under `next/` for review. The main application, complete dictionary, Android entry, app version and legacy backup schema are unchanged.
- Both test suites and both offline builds run from the root package. No generated previews, personal study records, historical checkpoints or APKs are committed.
- Merge remains gated on complete-dictionary integration, cross-version migration, device testing and content rights review.

## 0.6.0-beta.1

- Consolidates the previously local short-lesson, English I vocabulary prioritization, structured sense/phrase, independent recall, adaptive time budget, and learner analytics work into the actual application.
- Adds optional Word FC: daily matches, 3/1/0 points, division progression, tactics, kits, recovery milestones, season and match reports, an evidence-based vocabulary roster and season XI. Academy scouting uses the existing personal new-word order; recovery practice reuses due weak tasks.
- Separates feature styles; builds the standalone preview from the production application rather than publishing an unrelated 36-word demo.
- Preserves existing word keys and schema-3 backup format; immediate correction cannot overwrite the original legacy lapse.
- Beta limitations: 36 structured focus entries and 41 independent use units are a pilot; word-level exam statistics are not per-sense statistics. Full device persistence, signed Android distribution, accessibility audit and empirical learning-effect validation remain release gates.

## 0.5.0

Prior repository development baseline: offline vocabulary, exam statistics, shared dictionary, basic learning and independent skill memory.
