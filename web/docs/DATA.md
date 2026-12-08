# Data and third-party notices

The repository MIT license applies to original project code, not independently licensed content.

| Resource | Scope and license |
| --- | --- |
| Original supplementary dictionary and authored exercises | Original project material; not a complete examination syllabus. |
| BNC/COCA bands | Paul Nation, frequency-band/headword selections, CC BY-SA 4.0. See [methodology and attribution](VOCABULARY-SIZE.md). The derived vocabulary-size item data file is distributed under CC BY-SA 4.0. |
| Font Awesome SVG | CC BY 4.0; [notices](../app/assets/LICENSES.txt). |
| Modified Inter and Noto Sans CJK subsets | SIL OFL 1.1; renamed Word World font families; [notices](../app/assets/LICENSES.txt). |
| Exam-related data | Original practice passages, questions, translations and commentary, plus derived occurrence counts. Twelve original practice groups cover the topics of 2024–2026 English I Reading Part A, Texts 1–4 per year. Their references identify the corresponding test year and text number. |
| Exam papers and vocabulary contexts | The textual exam bank and linked vocabulary index cover 2010–2025 English I and 1998–2009 unified English papers from [structured-kaoyan-english](https://github.com/LIziak112/structured-kaoyan-english). Explanations follow the upstream CC BY-NC 4.0 notice and remain attributed to their authors or publishers. |
| FSRS-4.5 | Published equations, independently implemented; [methodology](RECALL-MODEL.md). |

The canonical build reads the existing 5,530-entry dictionary from `app/data/` and preserves its separate CC BY-NC-SA 4.0 terms, documented in [the source data policy](../../docs/DATA.md). The bundled papers use the pinned upstream revision. The source reports possible transcription errors and distinguishes its own permissions from the rights of the original holders. See [upstream terms](https://github.com/LIziak112/structured-kaoyan-english/blob/ce0e9ac7c48e74738ffaeb04ff7033e69ea314c9/LICENSE.md).

The passage catalog links to publicly accessible copies of the [2024 paper](https://kaoyan.eol.cn/shiti/yingyu/202312/t20231226_2551123.shtml), [2025 paper](https://kaoyan.eol.cn/shiti/yingyu/202412/t20241226_2648402.shtml), and [2026 paper](https://static.kaoyan.cn/file/question/2025/12/27/4644ae5c80a12b9a2135e54dc56c0724.pdf), as well as an external [2010–2026 index](https://english-exam.lazynote.cn/kaoyan/english-one/). Learners can open these sources online or paste a passage and selected target words into a local study group. The external copies are reference editions and may contain transcription differences.

## 真题例句索引

词卡索引覆盖 5,691 个词库条目，在 28 套试卷的英文正文、题干和选项中检出 4,186 个。原形命中 3,690 个，仅通过谨慎的屈折匹配检出 496 个。3,875 个词至少有一条可直接用于词卡的完整语境，2,777 个词有第二条。完形语境按题库参考选项补全。历年真题共有 1,384 道文字题，235 个题组已关联词库释义与本组语境。主观题支持填写后对照参考。作答与复习评分分别保存在本机。

每组索引记录正文、题干和选项中能匹配到词库的词项。重点展示随篇幅和候选质量调整，最多 24 项。新增 78 个带中文释义的搭配，包括常用动词搭配、论证与转折结构和主题术语。排序优先考虑正文出现、跨句复现、题目关联、词频和词库重要性，过滤明显的基础词、仅见于选项的词及重复词形。正文中的词块可按限定规则匹配动词屈折和指定名词复数，并保留实际原文词形。补充词的英语一词频沿用与基础词同样的正文口径，名次与原词库的 5,530 条统计对照。

当前筛选在本地运行，以来源角色过滤、难度参考、局部重复分布和词元序列匹配作为启发，依据固定题库人工补充释义。相关方法参考 [StudyForge](https://github.com/Sccaryboi1999/StudyForge)、[vocabulary-scanner](https://github.com/ShingWong08/vocabulary_scanner)、[YAKE](https://github.com/INESCTEC/yake) 和 [spaCy](https://spacy.io/usage/rule-based-matching)。

复算时，把固定提交的语料准备在项目外，运行 `node scripts/build-exam-word-sources.cjs <语料目录>`。脚本验证 28 份 JSON 的 Git blob 校验值，生成 `web/data/exam-word-sources.json` 和 `web/data/exam-papers.json`。真题页和词卡共享题库正文。应用题库保留文字、选项、答案和解析，图示类写作题保留文字题干并标注。该索引与原有的 2010–2025 英语一词频统计采用不同的语料范围和筛选条件。

## 个性化新词顺序

新词队列将真题重要性与最近一次词汇测评的频段掌握估计结合，优先推荐难度接近当前水平的词。测评中已经答对或没有认出的词也会参与排序。应用依旧根据独立学习记录安排到期复习。词族频段索引只包含项目词条和数字频段，覆盖 5,458 个词库拼写。复算可使用 `node scripts/build-study-word-bands.cjs <basewords_130 目录>`，输入为镜像提交 `5aad988f6cacc6392ba23843c1b484c72a447e7b` 中 Paul Nation 的 BNC/COCA 词表前 20 频段。 [原始词表与说明](https://www.wgtn.ac.nz/lals/resources/paul-nations-resources/vocabulary-lists) · [生成使用的镜像](https://github.com/colinfang/word-freq)

## 划词与详细释义

真题原文和词库支持直接查义。学习词卡中划词可收藏，词义通过词卡上的「查看释义」显示。

应用内的查词面板使用 Princeton WordNet 3.0 的词性、英文定义、例句和同义词，以及 Chinese Open Wordnet 的简体中文词项。中文词项按 Princeton 同义词集 ID 对齐。词形还原遵循 WordNet 的屈折例外与词性规则，多种可能的词头分别显示。词条义项由读者结合原句核对。

生成索引覆盖内置词库和真题中找到的标准词头及短语。将 WordNet 3.0 解包到临时目录的 `wordnet/`，并把 Open Multilingual Wordnet 的 `wn-data-cmn.tab` 和中文词库许可证（保存为 `COW-LICENSE`）放在该目录，运行 `node scripts/build-word-lookup.cjs <目录>`。许可证收录在应用的「开源许可与数据署名」。 [Princeton WordNet](https://wordnet.princeton.edu/) · [Chinese Open Wordnet](https://bond-lab.github.io/cow/) · [中文词库数据与许可](https://github.com/omwn/omw-data/tree/main/wns/cow)
