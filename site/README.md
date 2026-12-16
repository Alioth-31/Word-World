# Word World · 词页官网

从 `site/` 执行 `npm ci`、`npm test` 和 `npm run build`。`npm run dev` 用 Wrangler 本地预览，`npm run deploy` 部署到 `wwd.yctstudy.xyz`。站点通过 `wrangler.jsonc` 读取私有 R2 桶 `word-world-releases`。只有官网页面、手册或更新日志修改时，才需要重新部署站点。

## 手动发布 Android 正式版

使用现有的 Wrangler 登录会话。在本地构建并签名 APK，确认正式标签对应的提交已进入 `main`，再把 APK 和 `SHA256SUMS.txt` 发布到 GitHub Releases。下面的 PowerShell 示例从 `site/` 执行，验包使用 JDK 21 和 Android SDK Build Tools 36.0.0。

```powershell
$tag = Read-Host '输入已发布的正式标签'
$version = $tag.TrimStart('v')
$apk = "word-world-$version.apk"
$releaseDir = Join-Path ([IO.Path]::GetTempPath()) ("word-world-$version-" + [Guid]::NewGuid().ToString("N"))
gh release download $tag --repo Alioth-31/Word-World --dir $releaseDir --pattern $apk --pattern SHA256SUMS.txt
if ($LASTEXITCODE -ne 0) { throw 'GitHub 发行附件下载失败' }
$verified = npm run --silent verify:release -- $tag $releaseDir
if ($LASTEXITCODE -ne 0) { throw '正式 APK 验证失败' }
$manifest = Join-Path $releaseDir 'verified-release.json'
$verified | Set-Content -LiteralPath $manifest -Encoding utf8NoBOM
```

验包命令只读取 GitHub 正式 Release 和本地文件，核对正式标签、包名、版本、签名和 SHA-256，并生成待发布清单。

1. 保存当前正式清单作为回退副本。确认待发包的 `versionCode` 大于当前清单的 `highestVersionCode` 或 `versionCode`。
2. 把已验签 APK 上传至 R2 的对应版本路径。若官网已能下载这个版本，先核对整包摘要，一致即可复用。每个正式版本的下载路径应始终对应同一份文件。

   ```powershell
   npx --no-install wrangler r2 object put "word-world-releases/releases/$version/$apk" --file "$releaseDir/$apk" --content-type "application/vnd.android.package-archive" --remote
   ```

3. 从 `https://wwd.yctstudy.xyz/releases/<版本>/<APK 文件名>` 下载完整文件，核对大小和 SHA-256。通过后，归档已验包清单，最后替换正式清单。每一步确认成功后再执行下一步。

   ```powershell
   npx --no-install wrangler r2 object put "word-world-releases/release-manifests/$version.json" --file $manifest --content-type "application/json; charset=utf-8" --cache-control "no-store" --remote
   npx --no-install wrangler r2 object put "word-world-releases/channels/android/stable.json" --file $manifest --content-type "application/json; charset=utf-8" --cache-control "no-store" --remote
   ```

4. 回读 `https://wwd.yctstudy.xyz/updates/android/stable.json`，核对版本、下载地址和摘要。在官网下载页和应用内检查更新。按 GitHub 正式发行说明补充 `docs/changelog/index.md`，并部署官网页面。

若需回退，先确认归档清单对应的旧 APK 可下载且摘要一致。将该清单的 `highestVersionCode` 保留为已发布过的最高构建号，再用 Wrangler 写入 `channels/android/stable.json` 并回读确认。
