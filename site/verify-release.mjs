import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { apkKey, apkName, findRelease, origin, project, stableVersion } from './release.mjs'

const signer = '4e09ffa541c8e97036d4c07dea0fd40ec5a977fbdd25038dd8f1f5433da7d626'

function tool(name, ...args) {
  const win = process.platform === 'win32'
  const directory = process.env.ANDROID_BUILD_TOOLS ??
    (process.env.ANDROID_HOME && resolve(process.env.ANDROID_HOME, 'build-tools', '36.0.0'))
  if (!directory) throw new Error('Set ANDROID_HOME or ANDROID_BUILD_TOOLS to Android SDK build-tools 36.0.0')
  if (name === 'apksigner') {
    const java = process.env.JAVA_HOME ? resolve(process.env.JAVA_HOME, 'bin', win ? 'java.exe' : 'java') : 'java'
    return execFileSync(java, ['-jar', resolve(directory, 'lib', 'apksigner.jar'), ...args], { encoding: 'utf8' })
  }
  return execFileSync(resolve(directory, win ? 'aapt.exe' : 'aapt'), args, { encoding: 'utf8' })
}

async function verifyRelease(tag, directory) {
  const version = tag.slice(1)
  if (!tag.startsWith('v') || !stableVersion.test(version)) throw new Error('Use a stable GitHub release tag')
  const name = apkName(version)
  const release = JSON.parse(execFileSync('gh', ['release', 'view', tag, '--repo', project, '--json',
    'tagName,isDraft,isPrerelease,publishedAt,body'], { encoding: 'utf8' }))
  if (release.tagName !== tag || release.isDraft || release.isPrerelease || !release.publishedAt) {
    throw new Error('Release must be published on the stable GitHub channel')
  }
  const tagCommit = execFileSync('gh', ['api', 'repos/' + project + '/commits/tags/' + tag,
    '--jq', '.sha'], { encoding: 'utf8' }).trim()
  const comparison = execFileSync('gh', ['api', 'repos/' + project + '/compare/' + tagCommit + '...main',
    '--jq', '.status'], { encoding: 'utf8' }).trim()
  if (comparison !== 'identical' && comparison !== 'ahead') {
    throw new Error('The release tag must point to a commit already included in main')
  }
  const filename = resolve(directory, name)
  const apk = await readFile(filename)
  const sha256 = createHash('sha256').update(apk).digest('hex')
  const sums = await readFile(resolve(directory, 'SHA256SUMS.txt'), 'utf8')
  if (!sums.split(/\r?\n/).some(line => line.trim() === sha256 + '  ' + name)) {
    throw new Error('GitHub APK failed SHA-256 verification')
  }
  const signatures = tool('apksigner', 'verify', '--print-certs', filename)
  const certificates = [...signatures.matchAll(/^Signer #\d+ certificate SHA-256 digest: ([a-f0-9]{64})\s*$/gim)]
  if (certificates.length !== 1 || certificates[0][1].toLowerCase() !== signer) {
    throw new Error('Unexpected Android signing certificate')
  }
  const badging = tool('aapt', 'dump', 'badging', filename)
  const meta = /^package: name='com\.yct\.wordworld' versionCode='(\d+)' versionName='([^']+)'/m.exec(badging)
  const sdk = /^sdkVersion:'(\d+)'/m.exec(badging)
  if (meta?.[2] !== version || !sdk || /^application-debuggable\s*$/m.test(badging)) {
    throw new Error('Unexpected Android package, version or SDK')
  }
  const manifest = {
    schema: 1, channel: 'stable', packageName: 'com.yct.wordworld', version, versionCode: Number(meta[1]),
    size: apk.length, sha256, minSdk: Number(sdk[1]), publishedAt: release.publishedAt,
    downloadUrls: [origin + '/' + apkKey(version)],
    changelog: release.body.replace(/^#.*$/gm, '').split(/\r?\n/)
      .map(line => line.trim().replace(/^[-*]\s+/, '')).filter(Boolean),
  }
  if (!findRelease(manifest)) throw new Error('Invalid Word World release metadata')
  return { ...manifest, highestVersionCode: manifest.versionCode }
}

async function main() {
  const [tag, directory] = process.argv.slice(2)
  if (!tag || !directory) {
    throw new Error('Usage: npm run verify:release -- vMAJOR.MINOR.PATCH <release-directory>')
  }
  const manifest = await verifyRelease(tag, directory)
  console.log(JSON.stringify(manifest, null, 2))
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  main().catch(error => {
    console.error(error.message)
    process.exitCode = 1
  })
}
