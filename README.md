# Word World · 词页

**以语篇为核心的离线英语学习系统。**

**最新正式版 0.10.0** · [词页官网与下载](https://wwd.yctstudy.xyz/download/) · [GitHub 备用下载](https://github.com/Alioth-31/Word-World/releases/latest) · [版本记录](CHANGELOG.md)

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
| 词书与词卡 | 5,530 个基础词及补充词，附发音和例句。学习时可划词收藏，揭示释义后可切换真题例句、看词想义或看中文回想英文搭配。日历可回看某天的新词或薄弱词 |
| 听音与跟读 | 词卡可播放真人录音、慢放和切换读音。跟读后连续回听原声和自己。专项听写选用已学词，拼写后对照真题原句 |
| 真题伴读 | 连读同一篇真题中的重点句，展开上下文、慢速朗读、查看原句搭配，也可重读今日新词和收藏词 |
| 专项练习 | 28 套文字试卷，按题型选卷、继续作答、划词查义。错题可单独重练，保留原卷得分 |
| 真题填词 | 补全真题原句，核对拼写、词形和搭配。卡住时先重看原句，独立写出后优先换句练习。提示、当场订正和隔日复测分别记录 |
| 回译训练 | 选 60 句阅读短句、140 道翻译真题或所学词的原句。长句可分意群遮读，回译后逐处对照原文或上次写法，从笔记重练重点表达 |
| 记忆调度 | 基于 FSRS-4.5 公开公式安排复习，分别记录首次学习、即时纠错、延迟回忆和迁移检测 |
| 个性化规划 | 按到期任务和时间预算安排短组，结合词汇测评、真题重要性和语句难度挑选新词及例句 |
| 词汇量检测 | 显示词族估计值、按百位向外取整的区间、首答用时和考试分数参考 |
| 打卡与提醒 | 可分享或保存打卡图。Android 支持设置每日提醒、试发通知和查看正式版下载进度 |
| Word FC | 学习驱动的比赛、球员收藏、阵容和赛季记录，支持自定义队名、队徽和球衣配色 |

## 运行与构建

Node.js 22+；离线预览不需要安装 npm 依赖。

```bash
npm test
npm run preview
```

打开 `output/preview.html`，保留同一项目下的 `web/dist/recordings/` 录音目录。Android 和浏览器预览共用 `web/dist/index.html` 的同一构建内容，不需要在线获取词库、字体或脚本。

Android 调试构建使用 JDK 21 和 Android SDK 36。Windows 可运行 `build-android.cmd`，输出 `output/word-world-debug.apk`。手动构建先执行 `npm ci`，首次执行 `npm run android:init`，之后使用 `npm run android:sync` 同步网页，再用 `npm run android:apk` 打包。发行构建及签名见 [Android 发行说明](docs/ANDROID-RELEASE.md)。

## 学习数据与兼容性

正式 Android 版使用 `com.yct.wordworld`。从上一正式版升级时，直接覆盖安装即可保留本机学习记录。迁移到其他设备、浏览器或较早的测试包时，可在设置中导出 JSON 备份。恢复前可以查看学习记录和收藏的数量变化。

[隐私说明](PRIVACY.md) · [数据与第三方许可](docs/DATA.md) · [新版数据说明](web/docs/DATA.md) · [构建架构](docs/ARCHITECTURE.md) · [测评方法](web/docs/VOCABULARY-SIZE.md)

## 源码

`web/` 是当前应用和发布构建的入口。根目录 `app/` 保留兼容基线和应用构建引用的数据、模块。[架构说明](docs/ARCHITECTURE.md) · [数据与许可](web/docs/DATA.md)
