# General vocabulary size screening

## Design

The test is independent of the NETEM/考研 corpus, word reviews, skill reviews, FSRS, match rewards and daily target counters. It measures written receptive form–meaning knowledge by asking for one Chinese definition of an English headword. It does not test production, listening, all meanings or all derivatives. The result is an approximate word-family estimate within a 20,000-family reference population, not a number of distinct word forms, an official VST score, a CEFR placement or an exam score.

The model follows the frequency-stratified design of Nation & Beglar's Vocabulary Size Test, but uses an original bilingual item bank. LexTALE's recognition score and WordFAM familiarity ratings were reviewed as alternative quick measures; neither is a direct substitute for a meaning-based size estimate. The pilot bank includes four items per 1,000-family band; quick forms A and B use disjoint two-item subsets per band, and the full form uses all four. Order of items within each round and order of options are shuffled and persisted. Forms are not empirically equated. Full or repeated testing may reuse previously seen items. No correctness feedback is provided during testing. Sessions resume at the next unanswered question, including after close or reload; incomplete sessions do not create results. Completed summaries retain the latest 30 assessments.

## Data and provenance

- Paul Nation, BNC/COCA word-family lists, `basewords_130/basewrd1.txt` through `basewrd20.txt`, mirrored in https://github.com/colinfang/word-freq (main, retrieved 2026-11-30). The upstream resources page specifies Creative Commons Attribution-ShareAlike 4.0 or GPL as appropriate; the vocabulary data attribution is retained under CC BY-SA 4.0: https://creativecommons.org/licenses/by-sa/4.0/. Upstream: https://www.wgtn.ac.nz/lals/resources/paul-nations-resources and https://www.wgtn.ac.nz/lals/resources/paul-nations-resources/vocabulary-lists .
- Headword candidates were obtained from each of the 20 actual list files using a deterministic pseudorandom draw of nine uppercase ASCII headwords per band (LCG seed = band × 20173). Four were selected from each candidate set for unambiguous bilingual item writing; therefore the final bank is a curated stratified sample, not a strictly random population sample. The derived band/word bank is attributed to Nation and shared CC BY-SA 4.0. Chinese glosses and distractors are original Word World test material, not copied from the published VST. Canonical data: `app/js/vocabulary-size-data.js`.
- File blob SHAs in band order:
```
3042d54f46850087c76c92e93931cf17e9214b4f
e41d0c1d5770ec096fc32d4acd28e92575c85177
9adde3dcec99e448d39e677ac31d2186e633a48d
35b1496de16097f8ca1eb966265c2a49e8619362
62a90018f0df78be69ad8f3db7c24fce85f199ff
cdf7d2813c3bdfe3894b5f1b27f9f90041e1ea88
c83bcf2a2b2e51176e236fcda5f27e21711e39f4
a2ad0323bc5c29b611155ae1ff5b778db477e442
e3bcb6de458b341a3617506213cba1796f338b5e
ad15aa1b4d25922b7305631935ffd144bf9ae6b7
8c86e10dae4b7e25d7bd053d321b7e433985805a
3e4b9e693772a06def2fdc101dfe318267fc114f
2c202b16bf890833202d79d0797c9d716a2a0afe
ac22681a0cb78c0dcc51afc3dc63d81d800ed1b1
af6bac24624489377f608d3e379e93ceb28dfa0d
10b836f5be1241d503c9beb9d418c9e5242c01ba
2b24a69acd02fcf4b8dd210cfa7fb6642450d4cb
7e4da3b8a69920b6ae29d91c9d200132abdff64c
cdd2f284b27f7f6d157dd0942d4367ae1c1ad3a9
cfde842737035ff6918292a05e9d5d08a7e3c842
```

## Estimator

For N items, C correct answers, W incorrect selections, U skipped/unknown responses, C+W+U=N. Raw extrapolation is 20,000 C/N. The adjusted estimate is clamp(20,000(C-W/3)/N, 0, 20,000), rounded to the nearest 500. This is a project-specific correction for uniform random four-option guesses (a guess has expected score 0); it is not the standard VST scoring rule. Partial knowledge, answer elimination, item ambiguity, and deliberate skipping can violate this assumption. All bands have the same sample size. The result shows raw section accuracy and an indicative model sampling range using Hoeffding's bound, ±20,000(4/3)sqrt(log(40)/(2N)), under independent representative sampling assumptions, clipped to [0,20,000] and rounded outward. Because the actual bank is curated, the range is not an empirical 95% confidence interval and does not capture selection or measurement bias. The data are not suitable for high-stakes use.

Result history is saved separately. The profile exposes the latest result and a formative study suggestion; no global scheduling change or automatic word mastery credit is based on this unvalidated estimate. To integrate into future cold-start planning, first validate the item bank against a published measure, compare quick forms, estimate reliability and item discrimination, and test whether baseline scores predict actual study cost or delayed retrieval.

## Research references

- Nation, P. & Beglar, D. (2007). A vocabulary size test. *The Language Teacher*, 31(7), 9–13. Specifications: https://www.wgtn.ac.nz/lals/resources/paul-nations-resources/vocabulary-tests/the-vocabulary-size-test/Vocabulary-Size-Test-information-and-specifications.pdf
- Lemhöfer, K. & Broersma, M. (2012). Introducing LexTALE: A quick and valid Lexical Test for Advanced Learners of English. *Behavior Research Methods*, 44, 325–343. https://doi.org/10.3758/s13428-011-0146-0
- Using confidence intervals to determine adequate item sample sizes for vocabulary tests: An essential but overlooked practice. *Language Testing*. https://doi.org/10.1177/0265532220979562
- Drown et al. (2023). Validation of two measures for assessing English vocabulary knowledge on web-based testing platforms: long-form assessments. *Linguistics Vanguard*. https://doi.org/10.1515/lingvan-2022-0115
