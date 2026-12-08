import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdtemp, rmdir, unlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { findRelease } from '../release.mjs'
import { serveRelease } from '../worker.mjs'
import { publishStable, readVerifiedRelease } from '../publish.mjs'

const apk = Buffer.from('signed apk fixture')
const version = '0.7.1'
const key = 'releases/0.7.1/word-world-0.7.1.apk'
const url = 'https://wwd.yctstudy.xyz/' + key
const current = 'channels/android/stable.json'
const feedPath = 'updates/android/stable.json'
const sha256 = createHash('sha256').update(apk).digest('hex')
const manifest = {
  schema: 1, channel: 'stable', packageName: 'com.yct.wordworld', version, versionCode: 70001,
  size: apk.length, sha256, minSdk: 24, publishedAt: '2026-12-07T00:00:00Z',
  changelog: ['版本说明'], downloadUrls: [url],
}

test('web release card and Android use the exact WW artifact URL', () => {
  assert.equal(findRelease(manifest).downloadUrl, url)
  assert.equal(findRelease({ ...manifest, downloadUrls: [url + '?other=1'] }), null)
  assert.equal(findRelease({ ...manifest, downloadUrls: [url.replace('wwd.', 'other.')] }), null)
  assert.equal(findRelease({ ...manifest, downloadUrls: [url.replace('wwd.', 'ww.')] }), null)
  assert.equal(findRelease({ ...manifest, channel: 'beta' }), null)
})

function fakeBucket() {
  const contents = new Map([[key, apk], [current, Buffer.from(JSON.stringify(manifest))]])
  return {
    async head(name) {
      if (contents.has(name)) return { size: contents.get(name).length, httpEtag: '"test"' }
    },
    async get(name, options) {
      const metadata = await this.head(name)
      if (!metadata) return null
      const range = options?.range
      const body = range ? contents.get(name).subarray(range.offset, range.offset + range.length) : contents.get(name)
      return { ...metadata, body }
    },
  }
}

test('public route provides an uncached manifest, immutable APK and byte ranges', async () => {
  const bucket = fakeBucket()
  const request = (path, init) => serveRelease(new Request('https://wwd.yctstudy.xyz/' + path, init), bucket)
  const feed = await request(feedPath, { headers: { Origin: 'https://localhost' } })
  assert.equal(feed.status, 200)
  assert.equal(feed.headers.get('cache-control'), 'no-store')
  assert.equal(feed.headers.get('access-control-allow-origin'), '*')
  assert.deepEqual(await feed.json(), manifest)
  const part = await request(key, { headers: { Range: 'bytes=0-5' } })
  assert.equal(part.status, 206)
  assert.equal(part.headers.get('content-range'), 'bytes 0-5/' + apk.length)
  assert.equal(await part.text(), 'signed')
  const all = await request(key)
  assert.match(all.headers.get('cache-control'), /immutable/)
  assert.deepEqual(Buffer.from(await all.arrayBuffer()), apk)
  assert.equal((await request(key, { method: 'HEAD' })).headers.get('content-length'), String(apk.length))
  assert.equal((await request(key, { headers: { Range: 'bytes=999-' } })).status, 416)
  assert.equal((await request('release-manifests/0.7.1.json')).status, 404)
  assert.equal((await request(current)).status, 404)
  assert.equal((await request(key, { method: 'PUT' })).status, 405)
})

function fakeStorage() {
  const objects = new Map()
  const writes = []
  return {
    objects, writes,
    async read(name) { return objects.get(name) ?? null },
    async put(name, bytes, options) {
      const old = objects.get(name)
      if (options.match === '*' ? old : old?.etag !== options.match) return false
      objects.set(name, { bytes, etag: String(writes.length) })
      writes.push(name)
      return true
    },
  }
}

test('publishing verifies public bytes before moving the stable pointer', async () => {
  const storage = fakeStorage()
  await assert.rejects(publishStable({ storage, apk, manifest, fetchPublic: async () => new Response('wrong') }), /public APK/i)
  assert.equal(storage.objects.has(current), false)
  await publishStable({ storage, apk, manifest, fetchPublic: async () => new Response(apk) })
  assert.deepEqual(storage.writes, [key, 'release-manifests/0.7.1.json', current])
  const next = { ...manifest, version: '0.7.0', versionCode: 70000,
    downloadUrls: [url.replaceAll('0.7.1', '0.7.0')] }
  await assert.rejects(publishStable({ storage, apk, manifest: next, fetchPublic: async () => new Response(apk) }), /older/i)
  const changed = Buffer.from('other signed apk!!')
  await assert.rejects(publishStable({ storage, apk: changed, manifest: { ...manifest, size: changed.length,
    sha256: createHash('sha256').update(changed).digest('hex') }, fetchPublic: async () => new Response(changed) }), /different APK/i)
})

test('a rollback is idempotent and an old sync cannot silently reactivate its withdrawn APK', async () => {
  const storage = fakeStorage()
  const fetchPublic = async () => new Response(apk)
  const later = { ...manifest, version: '0.7.2', versionCode: 70002,
    downloadUrls: [url.replaceAll('0.7.1', '0.7.2')] }
  await publishStable({ storage, apk, manifest, fetchPublic })
  await publishStable({ storage, apk, manifest: later, fetchPublic })
  await publishStable({ storage, manifest, fetchPublic, rollback: true })
  assert.equal(await publishStable({ storage, manifest, fetchPublic, rollback: true }), false)
  await assert.rejects(publishStable({ storage, apk, manifest: later, fetchPublic }), /withdrawn/)
  const release = JSON.parse((await storage.read(current)).bytes)
  assert.equal(release.version, version)
  assert.equal(release.highestVersionCode, 70002)
})

test('the publishing step ties its input to the verified tag and rechecks the APK bytes', async t => {
  const directory = await mkdtemp(join(tmpdir(), 'word-world-verified-release-'))
  const apkFile = join(directory, 'word-world-0.7.1.apk')
  const manifestFile = join(directory, 'verified-release.json')
  await writeFile(apkFile, apk)
  await writeFile(manifestFile, JSON.stringify(manifest))
  t.after(async () => {
    await unlink(apkFile)
    await unlink(manifestFile)
    await rmdir(directory)
  })

  assert.deepEqual(await readVerifiedRelease('v0.7.1', directory), { apk, manifest })
  await assert.rejects(readVerifiedRelease('v0.7.2', directory), /tag/i)
  await writeFile(apkFile, Buffer.alloc(apk.length, 1))
  const altered = await readVerifiedRelease('v0.7.1', directory)
  const storage = fakeStorage()
  await assert.rejects(publishStable({ storage, ...altered }), /does not match/i)
  assert.deepEqual(storage.writes, [])
})
