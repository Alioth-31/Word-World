import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { apkCache, apkKey, apkName, apkType, feedObjectKey, findRelease, origin, project, stableVersion } from './release.mjs'

const jsonType = 'application/json; charset=utf-8'
const signer = '4e09ffa541c8e97036d4c07dea0fd40ec5a977fbdd25038dd8f1f5433da7d626'
const archiveKey = version => 'release-manifests/' + version + '.json'
const digest = bytes => createHash('sha256').update(bytes).digest('hex')
const formatManifest = manifest => Buffer.from(JSON.stringify(manifest, null, 2) + '\n')

function validated(bytes) {
  const manifest = JSON.parse(bytes)
  if (!findRelease(manifest)) throw new Error('Invalid Word World release metadata')
  return manifest
}

function compareStableVersions(left, right) {
  const candidate = left.split('.').map(BigInt)
  const installed = right.split('.').map(BigInt)
  for (let i = 0; i < candidate.length; i++) {
    if (candidate[i] > installed[i]) return 1
    if (candidate[i] < installed[i]) return -1
  }
  return 0
}

async function verifyPublic(manifest, fetchPublic) {
  const response = await fetchPublic(manifest.downloadUrls[0], {
    redirect: 'error',
    cache: 'no-store',
    signal: AbortSignal.timeout(5 * 60_000),
  })
  if (!response.ok) throw new Error('Public APK download failed with HTTP ' + response.status)
  const hash = createHash('sha256')
  let size = 0
  for await (const chunk of response.body) {
    size += chunk.byteLength
    if (size > manifest.size) throw new Error('Public APK size mismatch')
    hash.update(chunk)
  }
  if (size !== manifest.size || hash.digest('hex') !== manifest.sha256) {
    throw new Error('Public APK failed size or SHA-256 verification')
  }
}

export async function publishStable({ storage, manifest, apk, fetchPublic = fetch, rollback = false }) {
  if (!findRelease(manifest)) throw new Error('Invalid Word World release metadata')
  const previous = await storage.read(feedObjectKey)
  const active = previous ? validated(previous.bytes) : null
  const same = active?.version === manifest.version
  const highestVersionCode = Math.max(active?.versionCode ?? 0, active?.highestVersionCode ?? 0)
  if (same && (active.sha256 !== manifest.sha256 || active.versionCode !== manifest.versionCode)) {
    throw new Error('A different APK is already published for this version')
  }
  if (!same && rollback && (!active || manifest.versionCode >= active.versionCode)) {
    throw new Error('Rollback must target an older release')
  }
  if (!same && !rollback && (manifest.versionCode <= highestVersionCode ||
      (active && compareStableVersions(manifest.version, active.version) <= 0))) {
    throw new Error('Refusing to publish an older or previously withdrawn release')
  }

  if (!rollback) {
    const key = apkKey(manifest.version)
    if (!apk || apk.length !== manifest.size || digest(apk) !== manifest.sha256) {
      throw new Error('APK does not match the release metadata')
    }
    const created = await storage.put(key, apk, {
      match: '*', type: apkType, cache: apkCache, filename: apkName(manifest.version),
    })
    if (!created) {
      const existing = await storage.read(key)
      if (!existing || digest(existing.bytes) !== manifest.sha256) {
        throw new Error('A different APK already occupies this version')
      }
    }
  }
  await verifyPublic(manifest, fetchPublic)
  if (same) return false
  if (!rollback) {
    const created = await storage.put(archiveKey(manifest.version), formatManifest(manifest),
      { match: '*', type: jsonType, cache: 'no-store' })
    if (!created) {
      const saved = validated((await storage.read(archiveKey(manifest.version))).bytes)
      if (saved.sha256 !== manifest.sha256 || saved.versionCode !== manifest.versionCode) {
        throw new Error('Archived release metadata differs from the APK')
      }
      manifest = saved
    }
  }
  const pointer = { ...manifest, highestVersionCode: Math.max(highestVersionCode, manifest.versionCode) }
  if (!await storage.put(feedObjectKey, formatManifest(pointer), {
    match: previous?.etag ?? '*', type: jsonType, cache: 'no-store',
  })) throw new Error('Stable release changed in parallel. Recheck the active release before retrying.')
  return true
}

async function r2Storage() {
  const { CLOUDFLARE_ACCOUNT_ID, WW_R2_ACCESS_KEY_ID, WW_R2_SECRET_ACCESS_KEY } = process.env
  if (!CLOUDFLARE_ACCOUNT_ID || !WW_R2_ACCESS_KEY_ID || !WW_R2_SECRET_ACCESS_KEY) {
    throw new Error('Set CLOUDFLARE_ACCOUNT_ID and the Word World R2 publishing credentials')
  }
  const { AwsClient } = await import('aws4fetch')
  const client = new AwsClient({
    accessKeyId: WW_R2_ACCESS_KEY_ID, secretAccessKey: WW_R2_SECRET_ACCESS_KEY, service: 's3', region: 'auto',
  })
  const endpoint = 'https://' + CLOUDFLARE_ACCOUNT_ID + '.r2.cloudflarestorage.com/word-world-releases/'
  return {
    async read(key) {
      const result = await client.fetch(endpoint + key, { signal: AbortSignal.timeout(60_000) })
      if (result.status === 404) return null
      if (!result.ok) throw new Error('R2 read failed with HTTP ' + result.status)
      return { bytes: Buffer.from(await result.arrayBuffer()), etag: result.headers.get('ETag') }
    },
    async put(key, bytes, { match, type, cache, filename }) {
      const headers = { 'Content-Type': type, 'Cache-Control': cache }
      headers[match === '*' ? 'If-None-Match' : 'If-Match'] = match
      if (filename) headers['Content-Disposition'] = 'attachment; filename="' + filename + '"'
      const result = await client.fetch(endpoint + key, {
        method: 'PUT', headers, body: bytes, signal: AbortSignal.timeout(90_000),
      })
      if (result.status === 412) return false
      if (!result.ok) throw new Error('R2 write failed with HTTP ' + result.status)
      return true
    },
  }
}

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

export async function readGitHubRelease(tag, directory) {
  const version = tag.slice(1)
  if (!tag.startsWith('v') || !stableVersion.test(version)) throw new Error('Use a stable GitHub release tag')
  const name = apkName(version)
  const release = JSON.parse(execFileSync('gh', ['release', 'view', tag, '--repo', project, '--json',
    'tagName,isDraft,isPrerelease,publishedAt,body'], { encoding: 'utf8' }))
  if (release.tagName !== tag || release.isDraft || release.isPrerelease || !release.publishedAt) {
    throw new Error('Release must be published on the stable GitHub channel')
  }
  const filename = resolve(directory, name)
  const apk = await readFile(filename)
  const sha256 = digest(apk)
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
  return { apk, manifest }
}

export async function readVerifiedRelease(tag, directory) {
  const manifest = validated(await readFile(resolve(directory, 'verified-release.json')))
  if ('v' + manifest.version !== tag) throw new Error('Verified manifest does not match the release tag')
  const apk = await readFile(resolve(directory, apkName(manifest.version)))
  return { apk, manifest }
}

async function main() {
  const [tag, argument, directory] = process.argv.slice(2)
  if (!tag || !argument) {
    throw new Error('Usage: npm run sync -- vMAJOR.MINOR.PATCH <download-directory|--rollback|--verify [directory]|--publish-verified directory>')
  }
  if (argument === '--verify') {
    const { manifest } = await readGitHubRelease(tag, directory ?? '.')
    console.log(JSON.stringify(manifest, null, 2))
    return
  }
  const storage = await r2Storage()
  if (argument === '--rollback') {
    const version = tag.slice(1)
    if (!tag.startsWith('v') || !stableVersion.test(version)) throw new Error('Use a stable release tag')
    const archived = await storage.read(archiveKey(version))
    if (!archived) throw new Error('The target release has no verified manifest in R2')
    await publishStable({ storage, manifest: validated(archived.bytes), rollback: true })
  } else {
    const release = argument === '--publish-verified'
      ? await readVerifiedRelease(tag, directory)
      : await readGitHubRelease(tag, argument)
    await publishStable({ storage, ...release })
  }
  console.log('Verified stable Word World ' + tag)
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  main().catch(error => {
    console.error(error.message)
    process.exitCode = 1
  })
}
