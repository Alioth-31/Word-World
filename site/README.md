# Word World · 词页官网

运行 `npm ci`、`npm test`、`npm run build`。从本目录执行 `npm run dev` 可以用 Wrangler 本地预览，正式部署命令是 `npm run deploy`。部署使用 `wrangler.jsonc` 绑定 `wwd.yctstudy.xyz` 和私有 R2 桶 `word-world-releases`。正文与手册在 `docs/`，官网使用项目的原始应用图标。

## 首次部署

在澄题现有 Cloudflare 账号启用 R2 并创建 `word-world-releases` 私有桶。部署官网后，为该桶创建仅限读写该桶对象的 R2 S3 凭据。在 GitHub 的 `word-world-official` 环境中仅允许 `main` 分支部署。该环境的 Actions Secrets 为 `WW_R2_ACCESS_KEY_ID` 和 `WW_R2_SECRET_ACCESS_KEY`。本地发布还需要 `CLOUDFLARE_ACCOUNT_ID`，并通过 `ANDROID_HOME` 或 `ANDROID_BUILD_TOOLS` 指向 SDK Build Tools 36.0.0。

用 GitHub Releases 官方产物初始化正式版。Windows 项目构建环境使用 JDK 21。

```sh
gh release download v0.7.0 --repo Alioth-31/Word-World --dir /path/to/release --pattern 'word-world-0.7.0.apk' --pattern SHA256SUMS.txt
npm run sync -- v0.7.0 /path/to/release
```

发布脚本检查 GitHub 正式发行状态、文件校验值、签名证书、包名及版本。它以条件写入保存 APK，通过官网直链回读完整文件，再保存历史清单并更新正式版指针。公网清单路径为 `/updates/android/stable.json`，对应私有 R2 对象 `channels/android/stable.json`。两次更新发生冲突时，后一次任务退出并保留已生效的指针。

## 后续发行和回退

在本地构建并签名 APK，上传该文件和 `SHA256SUMS.txt` 到 GitHub 正式 Release。正式版发布后，Actions 从 `main` 启动官网同步。验包任务确认标签提交已进入 `main`，并核对 APK 的包名、版本、大小、SHA-256 和正式签名。独立的上传任务核对收到的文件后写入 R2，凭据只供上传和回退步骤使用。需要补发或重试时，在 `main` 上运行 `Sync official Android download`，选择 `sync` 并填写正式标签。

用 `rollback` 和已同步的旧正式标签恢复清单，也可以本地执行 `npm run sync -- vMAJOR.MINOR.PATCH --rollback`。回退只改变官网和应用查更指向。发布流程保留已经公开过的最高 `versionCode`，防止重试旧任务后重新推送撤回版本。下一份修复包使用更高的 `versionCode`。

上线时检查官网、清单和安装包的 HTTPS 状态，在移除 GitHub 网络可达性的环境中检查全流程，并用大陆电信、联通、移动分别验证首页、版本清单和整包下载。
