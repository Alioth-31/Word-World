# Word World · 词页

**以语篇为核心的离线英语学习系统。**

**最新正式版 0.9.0** · [词页官网与下载](https://wwd.yctstudy.xyz/download/) · [GitHub 备用下载](https://github.com/Alioth-31/Word-World/releases/latest) · [版本记录](CHANGELOG.md)

简体中文 | [English](README.en.md)

[![Tests](https://github.com/Alioth-31/Word-World/actions/workflows/test.yml/badge.svg?branch=main)](https://github.com/Alioth-31/Word-World/actions/workflows/test.yml)
[![Code: MIT](https://img.shields.io/badge/Code-MIT-344d48)](LICENSE)

## 学习体验

今日首页优先安排到期复习。短组最多安排六项，退出或重新打开应用后可以接着学。小结分别显示即时纠错和延迟回忆的结果，符合条件时可做一道新语境检测。学习记录保存在设备上，无需注册。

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

Android 调试构建使用 JDK 21 和 Android SDK 36。Windows 可运行 `build-android.cmd`，输出 `output/word-world-debug.apk`。手动构建先执行 `npm ci`，首次执行 `npm run android:init`，之后使用 `npm run android:sync` 同步网页，再用 `npm run android:apk` 打包。发行构建及签名见 [Android 发行说明](docs/ANDROID-RELEASE.md)。

## 学习数据与兼容性

正式 Android 版使用 `com.yct.wordworld`。`0.9.0` 已在 Android 16（API 36）模拟器验证从签名版 `0.8.0` 覆盖升级并保留学习记录。迁移到其他设备、浏览器或较早的测试包时，可在设置中导出 JSON 备份。恢复前可以查看学习记录和收藏的数量变化。

[隐私说明](PRIVACY.md) · [数据与第三方许可](docs/DATA.md) · [新版数据说明](web/docs/DATA.md) · [构建架构](docs/ARCHITECTURE.md) · [测评方法](web/docs/VOCABULARY-SIZE.md)

## 源码

`web/` 是当前应用和发布构建的入口。根目录 `app/` 保留兼容基线和应用构建引用的数据、模块。[架构说明](docs/ARCHITECTURE.md) · [数据与许可](web/docs/DATA.md)
