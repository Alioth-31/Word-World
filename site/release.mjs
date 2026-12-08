export const origin = 'https://wwd.yctstudy.xyz'
export const project = 'Alioth-31/Word-World'
export const githubReleases = 'https://github.com/' + project + '/releases'
export const feedKey = 'updates/android/stable.json'
export const feedObjectKey = 'channels/android/stable.json'
export const apkType = 'application/vnd.android.package-archive'
export const maxApkSize = 200 * 1024 * 1024
export const apkCache = 'public, max-age=31536000, immutable'

export const stableVersion = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/
export const apkName = version => 'word-world-' + version + '.apk'
export const apkKey = version => 'releases/' + version + '/' + apkName(version)

export function findRelease(data) {
  if (data?.schema !== 1 || data.channel !== 'stable' || data.packageName !== 'com.yct.wordworld' ||
      typeof data.version !== 'string' || !stableVersion.test(data.version) ||
      !Number.isInteger(data.versionCode) || data.versionCode < 1 || data.versionCode > 2100000000 ||
      !Number.isSafeInteger(data.size) || data.size < 1 || data.size > maxApkSize ||
      !/^[a-f0-9]{64}$/.test(data.sha256) ||
      !Number.isInteger(data.minSdk) || data.minSdk < 1 ||
      typeof data.publishedAt !== 'string' || !Number.isFinite(Date.parse(data.publishedAt)) ||
      !Array.isArray(data.changelog) || !data.changelog.every(line => typeof line === 'string')) return null
  const downloadPath = '/' + apkKey(data.version)
  const downloadUrl = origin + downloadPath
  if (!Array.isArray(data.downloadUrls) || data.downloadUrls[0] !== downloadUrl) return null
  return { ...data, downloadPath, downloadUrl, backupUrl: githubReleases + '/tag/v' + data.version }
}
