# Word World · 词页

**以语篇为核心的离线英语学习系统。**

当前源码版本 `0.9.0`，最新正式版 `0.8.0`。[词页官网与下载](https://wwd.yctstudy.xyz/download/) · [GitHub 备用下载](https://github.com/Alioth-31/Word-World/releases/latest) · [版本记录](CHANGELOG.md) · [发布规范](docs/RELEASES.md)

简体中文 | [English](README.en.md)

[![Tests](https://github.com/Alioth-31/Word-World/actions/workflows/test.yml/badge.svg?branch=main)](https://github.com/Alioth-31/Word-World/actions/workflows/test.yml)
[![Code: MIT](https://img.shields.io/badge/Code-MIT-344d48)](LICENSE)

## 学习体验

今日首页优先安排到期复习。开始一组后，退出或重新打开应用仍可从上次的位置继续。左侧进入词书与真题语篇，右侧进入学习档案与设置。学习记录保存在本地，无需账户或网络。

```mermaid
flowchart LR
    A[每日自适应计划] --> B[词汇与语篇]
    B --> C[主动提取与理解]
    C --> D[延迟复习及迁移检测]
    D --> E[学习证据与球队成长]
    E --> A
```

| 模块 | 功能 |
| --- | --- |
| 词书与词卡 | 完整 5,530 词基础词库，附补充词、真题语境、发音和今日所学回看。词卡内划词可收藏 |
| 真题与专项 | 内置 28 套文字试卷，精选原文重点词与搭配，支持划词查义和收藏、阅读、长难句、翻译及写作自检 |
| 记忆调度 | 基于 FSRS-4.5 公开公式的记忆模型，区分首次、即时纠错、延迟回忆和迁移证据 |
| 个性化规划 | 短组学习按到期时间和剩余预算安排，可随时退出和继续。新词顺序参考词汇测评和真题重要性 |
| 词汇量检测 | 自适应测评显示个位词族估计、百位取整的区间、首答用时和分数参考 |
| 打卡与提醒 | 可分享或保存学习打卡图。Android 支持可选的每日任务提醒，以及正式版更新红点 |
| Word FC | 学习驱动的比赛、球员收藏、阵容和赛季记录，支持自定义队名、队徽和球衣配色 |

## 运行与构建

Node.js 22+；离线预览不需要安装 npm 依赖。

```bash
npm test
npm run preview
```

打开 `output/preview.html`。Android 和浏览器预览共用 `web/dist/index.html` 的同一构建内容，不需要在线获取词库、字体或脚本。

Android 调试构建需要 JDK 21、Android SDK 36 及项目依赖：`npm ci`、`npm run build`，然后初始化 Capacitor Android（首次执行 `npm run android:init`），`npm run android:sync`、`npm run android:apk`。Windows 可使用 `build-android.cmd`。发行候选版构建及签名流程见 [Android 发行说明](docs/ANDROID-RELEASE.md)。正式 APK 已签名发布，并通过 Android 35 模拟器回归；物理设备兼容性尚未全面验证。

## 学习数据与兼容性

正式 Android 包名为 `com.yct.wordworld`。此前使用 `com.wordworld.kaoyan` 或 `wordworld.yct` 的测试安装与新版是不同应用，请通过设置中的 JSON 备份与恢复迁移记录；本地旧原生工程需重新生成。

从旧版 `0.6.0-beta.1` 升级时，若已有旧版存档且没有新版存档，将自动迁移可对应的词条、复习日期、收藏、历史记录及比赛数据。原始旧存档保持不变；专项题定义不完全一致时不直接合并掌握证据。设置中提供 JSON 备份与恢复。不同浏览器或打开路径可能具有独立存储，请使用备份文件迁移。

[隐私说明](PRIVACY.md) · [数据与第三方许可](docs/DATA.md) · [新版数据说明](web/docs/DATA.md) · [构建架构](docs/ARCHITECTURE.md) · [测评方法](web/docs/VOCABULARY-SIZE.md)

## 源码

`web/` 是当前唯一默认运行和发布入口。`app/data/` 保留原有完整词库与统计资产。其余 `app/` 文件和对应历史测试保留为旧版兼容性基线。开发版包含真题文字题库、词汇索引及词典义项，第三方内容按各自许可使用。测评校准和长期学习效果仍待验证。[架构说明](docs/ARCHITECTURE.md) · [数据与许可](web/docs/DATA.md)
