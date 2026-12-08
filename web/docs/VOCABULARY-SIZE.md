# General vocabulary size screening

## Design

The test is independent of the NETEM/考研 corpus, word reviews, skill reviews, FSRS, match rewards and daily target counters. It measures written receptive form–meaning knowledge by asking for one Chinese definition of an English headword. It does not test production, listening, all meanings or all derivatives. The result is an approximate word-family estimate within a 20,000-family reference population, not a number of distinct word forms, an official VST score, a CEFR placement or an exam score.

The pilot uses 200 original bilingual items, ten in each of 20 BNC/COCA frequency bands. Eight optional familiarity prompts choose the first formal item's band. The model uses evidence from formal meaning choices alone. Each pretest band contributes at most two prompts, which leaves questions in every band for the formal test.

The formal phase starts with coverage of all 20 bands. It then chooses questions that are expected to reduce uncertainty while capping the difference in sample counts across available bands. Quick mode takes 28–52 formal questions and deep mode takes 48–100. After a quick test, a learner whose interval still exceeds the deep mode target can continue with the same answers. The first 12 answers are collected before showing a point estimate. Items and option order persist when a session resumes, including sessions from the previous adaptive bank. Learners can revise earlier responses and review the bilingual answers after submitting a report. Some reviewed items use “没有正确答案” as a correct choice or as a distractor. The latest 30 results are retained, and the prior result's words are deprioritized when sampling a new session. Version 0.6 reports and in-progress fixed forms retain their original scoring.

Each new formal question shows a 15-second countdown and switches to elapsed overtime at zero. Active time pauses when the test closes or the app moves to the background. The report uses first responses for median time, median time on correct answers and the share answered within 15 seconds. The vocabulary estimate uses the submitted meaning evidence.

## Data and provenance

- Paul Nation, BNC/COCA word-family lists, `basewords_130/basewrd1.txt` through `basewrd20.txt`, mirrored in https://github.com/colinfang/word-freq (main, retrieved 2026-11-30). The upstream resources page specifies Creative Commons Attribution-ShareAlike 4.0 or GPL as appropriate; the vocabulary data attribution is retained under CC BY-SA 4.0: https://creativecommons.org/licenses/by-sa/4.0/. Upstream: https://www.wgtn.ac.nz/lals/resources/paul-nations-resources and https://www.wgtn.ac.nz/lals/resources/paul-nations-resources/vocabulary-lists .
- Headword candidates were obtained from each of the 20 actual list files using a deterministic pseudorandom draw of nine uppercase ASCII headwords per band (LCG seed = band × 20173). Four were selected from each candidate set for unambiguous bilingual item writing; therefore the final bank is a curated stratified sample, not a strictly random population sample. The derived band/word bank is attributed to Nation and shared CC BY-SA 4.0. Chinese glosses and distractors are original Word World test material, not copied from the published VST. Canonical data: `app/js/vocabulary-size-data.js`.
- The expanded bank adds six headwords per band drawn from a separate seeded sample of 36 candidates per band (Python random seed = 648371 + band). Every selected headword was checked against the corresponding source file at mirror commit `5aad988f6cacc6392ba23843c1b484c72a447e7b`, with the blob IDs below. The new bilingual choices are original and the expanded file carries the same attribution. Canonical additions are in `app/js/vocabulary-size-extra-data.js`.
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

The model averages over two kinds of knowledge profiles. In the first, a logistic curve describes how mastery declines across the 20 bands. In the second, seven frequency groups can vary independently. A weak frequency prior regularizes the group estimates when observations are sparse. Both models distinguish correct, incorrect, unfamiliar and uncertain responses. A grid of guessing propensities lets the posterior account for chance success on four-choice items. Response rates and priors are pilot assumptions.

The posterior mean of the sum of band mastery probabilities, each weighted by 1,000 families, gives the estimate. Selection maximizes the expected reduction in the variance of that sum subject to the coverage rules. Intervals use posterior variance plus a 550-family allowance for item-bank variation, a normal approximation, and outward rounding to 100 families. The displayed point estimate rounds to one family and the interval shows model uncertainty. Empirical precision and the effects of item wording, familiarity and guessing require learner data. New reports store the 20 posterior means in `bandMastery`, ordered from the highest to lowest frequency band. Stored reports retain the point estimate and range originally saved.

For stored 0.6 forms, the original estimate is clamp(20,000(C−W/3)/N, 0, 20,000) rounded to 500 families. Here N is the number of items, C the correct count and W the wrong count. The old sampling range uses a Hoeffding bound under representative independent sampling.

## Exam score references

The report compares its vocabulary interval with published group-level summary ranges for CET-4 and IELTS. A group is highlighted when the two vocabulary intervals overlap. Its score label gives the actual exam score group from the study. The studies used different vocabulary instruments and did not calibrate this assessment. Any individual exam score comes from the relevant exam or full mock examination.

- **CET-4.** Wang and Du (2014) sampled 30 software students per group in three distinct CET-4 score bands. The reference uses the exam ranges actually listed in Table 2, 350–425, 490–510, and 580–660. Each group's mean bilingual VST estimate plus and minus one standard deviation is rounded outward to 100 families. [Original study, Table 2](https://ccsenet.org/journal/index.php/ijel/article/download/40678/23318#page=3)
- **CET-6.** Xu Jiming (2020) reported a mean CET-6 score of 410.5 and a mean receptive vocabulary estimate of 4,220 for 208 first-year postgraduates who had yet to pass CET-6. That vocabulary levels test sampled the 2K, 3K, and 5K levels plus academic vocabulary, so the figures describe that cohort under a different measurement protocol. Gui (2015) found a correlation of 0.270 between an eight-band VST and CET-6 totals in 37 candidates, below statistical significance in that sample. China's Education Examinations Authority reports both CET totals on a norm-referenced 710-point scale. [Xu study](https://bkqksj.oss-cn-beijing.aliyuncs.com/document/%E6%96%87%E6%B8%8A%28%E9%AB%98%E4%B8%AD%E7%89%88%29/202005/9a41d37e4c01587318430e9152207428.pdf#page=2) · [Gui study, Table 1](https://flr-journal.org/index.php/sll/article/download/6679/7173#page=3) · [Official CET scoring](https://cet.neea.edu.cn/html1/folder/19081/5124-1.htm)
- **Postgraduate English I.** Reading Part A has 20 questions worth 40 marks. Once the learner has answered and checked all four reading groups for a paper in the app, the reference shows the actual section score for the latest complete year. The unified foreign-language exam has 100 marks in total. [Ministry of Education regulations](https://www.moe.gov.cn/srcsite/A15/moe_778/s3261/202609/t20260923_1451734.html) · [English I past paper and answers](https://kaoyan.eol.cn/shiti/yingyu/202312/t20231226_2551123.shtml)
- **IELTS.** Drummond and Croxford (2018) reported VST estimates by IELTS overall band for King's College London foundation students. The app rounds the mean ± one SD intervals in Figure 4 outward to 100 families. There were only five learners in the 8.5 group. The official site also publishes typical Academic Reading conversions, including 23 correct out of 40 for band 6 and 30 for band 7. Those conversions vary by paper. [Original study, Figure 4](https://www.reading.ac.uk/inform/-/media/project/functions/inform/documents/inform-issue18-2018.pdf#page=9) · [Official IELTS scoring](https://ielts.org/take-a-test/your-results/ielts-scoring-in-detail)

## Simulation

Run `node web/scripts/eval-vocabulary-size.cjs 120 82873 quick` or substitute `full` and seed `631997`. An optional final argument is a directory with the previous adaptive implementation and its dependencies. Simulations use eight synthetic profiles, the same word-level responses on shared items, and 960 assessments per row.

| Mode | Seed | Mean absolute error, previous → expanded | Mean interval width, previous → expanded | Coverage, previous → expanded | Mean formal items, previous → expanded |
| --- | ---: | ---: | ---: | ---: | ---: |
| Quick | 82873 | 950 → 883 | 5,097 → 4,674 | 96.5% → 95.8% | 42.3 → 48.3 |
| Quick | 631997 | 937 → 837 | 5,088 → 4,682 | 96.7% → 97.1% | 42.2 → 48.6 |
| Deep | 82873 | 883 → 738 | 4,761 → 3,914 | 96.9% → 95.9% | 68.0 → 99.4 |
| Deep | 631997 | 863 → 709 | 4,745 → 3,919 | 97.1% → 96.7% | 68.0 → 99.2 |

The irregular-frequency profile had higher error and lower coverage on the first seed, with improvement on the second seed. The simulated gains average across profiles and include the effect of longer sessions. Real learner validation requires representative items and observed response data.

## Research references

- Nation, P. & Beglar, D. (2007). A vocabulary size test. *The Language Teacher*, 31(7), 9–13. Specifications: https://www.wgtn.ac.nz/lals/resources/paul-nations-resources/vocabulary-tests/the-vocabulary-size-test/Vocabulary-Size-Test-information-and-specifications.pdf
- Lemhöfer, K. & Broersma, M. (2012). Introducing LexTALE: A quick and valid Lexical Test for Advanced Learners of English. *Behavior Research Methods*, 44, 325–343. https://doi.org/10.3758/s13428-011-0146-0
- Using confidence intervals to determine adequate item sample sizes for vocabulary tests: An essential but overlooked practice. *Language Testing*. https://doi.org/10.1177/0265532220979562
- Drown et al. (2023). Validation of two measures for assessing English vocabulary knowledge on web-based testing platforms: long-form assessments. *Linguistics Vanguard*. https://doi.org/10.1515/lingvan-2022-0115
