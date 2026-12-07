import { apkCache, apkKey, apkType, feedKey, feedObjectKey, stableVersion } from './release.mjs'

const noStore = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }

function byteRange(header, size) {
  const parts = /^bytes=(\d*)-(\d*)$/i.exec(header ?? '')
  if (!parts || (!parts[1] && !parts[2])) return null
  const start = parts[1] ? Number(parts[1]) : Math.max(0, size - Number(parts[2]))
  const end = parts[1] && parts[2] ? Math.min(size - 1, Number(parts[2])) : size - 1
  return start <= end ? { offset: start, length: end - start + 1 } : false
}

export async function serveRelease(request, bucket, cache, ctx) {
  const url = new URL(request.url)
  const key = url.pathname.slice(1)
  const version = key.split('/')[1]
  const isFeed = key === feedKey
  const isApk = stableVersion.test(version ?? '') && key === apkKey(version)
  if (!isFeed && !isApk) return new Response(null, { status: 404, headers: noStore })
  const isHead = request.method === 'HEAD'
  if (!isHead && request.method !== 'GET') {
    return new Response(null, { status: 405, headers: { ...noStore, Allow: 'GET, HEAD' } })
  }

  if (isFeed) {
    const item = await (isHead ? bucket.head(feedObjectKey) : bucket.get(feedObjectKey))
    const headers = { ...noStore, 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json; charset=utf-8' }
    if (!item) return new Response(null, { status: 503, headers })
    return new Response(item.body ?? null, { headers })
  }

  const requestedRange = isHead ? null : request.headers.get('Range')
  const cacheKey = new Request(url.origin + url.pathname)
  if (!isHead && !requestedRange && cache) {
    const cached = await cache.match(cacheKey)
    if (cached) return cached
  }

  const metadata = isHead || requestedRange ? await bucket.head(key) : null
  if ((isHead || requestedRange) && !metadata) return new Response(null, { status: 404, headers: noStore })
  const ifRange = request.headers.get('If-Range')
  const range = requestedRange && (!ifRange || ifRange === metadata?.httpEtag)
    ? byteRange(requestedRange, metadata.size)
    : null
  if (range === false) {
    return new Response(null, { status: 416, headers: { ...noStore, 'Content-Range': 'bytes */' + metadata.size } })
  }
  const item = isHead ? metadata : await bucket.get(key, range ? { range } : undefined)
  if (!item) return new Response(null, { status: 404, headers: noStore })
  const size = metadata?.size ?? item.size
  const headers = new Headers({
    ...noStore,
    'Cache-Control': apkCache,
    'Content-Type': apkType,
    'Content-Disposition': 'attachment; filename="word-world-' + version + '.apk"',
    'Content-Length': String(range?.length ?? size),
    'Accept-Ranges': 'bytes',
    ETag: item.httpEtag,
  })
  if (range) {
    headers.set('Content-Range', 'bytes ' + range.offset + '-' + (range.offset + range.length - 1) + '/' + size)
  }
  const response = new Response(isHead ? null : item.body, { status: range ? 206 : 200, headers })
  if (!isHead && !requestedRange && cache) ctx.waitUntil(cache.put(cacheKey, response.clone()))
  return response
}

export default {
  async fetch(request, env, ctx) {
    return serveRelease(request, env.RELEASES, globalThis.caches?.default, ctx)
  },
}
