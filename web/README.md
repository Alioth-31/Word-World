# Word World · 当前应用源码

简体中文 | [English](README.en.md) · [项目主页](../README.md)

此目录是当前应用的唯一默认运行入口。在仓库根目录执行 `npm test` 和 `npm run preview`。完整词库来自 `../app/data/`，不在此目录复制；构建时验证全部 5,530 条词汇和考频记录。生成的 `dist/index.html` 由 Android 构建使用，根目录 `output/preview.html` 为同一内容的浏览器预览。真人录音从 `data/recordings/` 构建到 `dist/recordings/`，在两端按词读取。预览页通过相对路径使用该目录。

`src/` 为应用入口，`app/js/` 为功能模块，`app/styles/` 与 `app/assets/` 为视觉资源，`data/` 为补充数据，`tests/` 为逻辑测试，`validation/` 为浏览器回归。运行浏览器回归需要 Python、Playwright 和 Chromium。

[架构](../docs/ARCHITECTURE.md) · [数据与许可](docs/DATA.md) · [学习路径](docs/STUDY-PATH.md) · [记忆模型](docs/RECALL-MODEL.md) · [长期计划](docs/LONG-TERM-PLAN.md)
