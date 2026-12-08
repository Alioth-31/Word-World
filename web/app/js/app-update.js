(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.WordWorldUpdate = api;
})(typeof window === 'undefined' ? null : window, function () {
  'use strict';
  const official = 'https://wwd.yctstudy.xyz';
  const endpoint = `${official}/updates/android/stable.json`;
  const packageName = 'com.yct.wordworld';
  const storageKey = 'ww-app-update';
  const source = new URL(official).hostname;
  const interval = 6 * 3600000, retry = 15 * 60000, reminder = 24 * 3600000;
  const maxSize = 200 * 1024 * 1024;
  const stable = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
  const digest = /^[a-f0-9]{64}$/i;

  function parseVersion(value) {
    const match = typeof value === 'string' && /^v?(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/.exec(value);
    const pre = match && match[4] ? match[4].split('.') : [];
    if (!match || match[0] !== value || pre.some(part => /^0\d+$/.test(part))) throw new Error('Invalid SemVer');
    return { core: match.slice(1, 4), pre };
  }

  function compareIdentifiers(left, right) {
    if (left === right) return 0;
    const aNumber = /^\d+$/.test(left), bNumber = /^\d+$/.test(right);
    if (aNumber !== bNumber) return aNumber ? -1 : 1;
    if (aNumber && left.length !== right.length) return Math.sign(left.length - right.length);
    return left < right ? -1 : 1;
  }

  function compareVersions(left, right) {
    const a = parseVersion(left), b = parseVersion(right);
    for (let i = 0; i < a.core.length; i++) {
      const comparison = compareIdentifiers(a.core[i], b.core[i]);
      if (comparison) return comparison;
    }
    if (!a.pre.length || !b.pre.length) return Math.sign(b.pre.length - a.pre.length);
    for (let i = 0; i < Math.min(a.pre.length, b.pre.length); i++) {
      const comparison = compareIdentifiers(a.pre[i], b.pre[i]);
      if (comparison) return comparison;
    }
    return Math.sign(a.pre.length - b.pre.length);
  }

  const apkName = version => `word-world-${version}.apk`;
  const apkUrl = version => `${official}/releases/${version}/${apkName(version)}`;
  const validSize = value => Number.isSafeInteger(value) && value > 0 && value <= maxSize;

  function fromManifest(manifest, trustedDownload = (target, version) => target.href === apkUrl(version)) {
    if (manifest?.schema !== 1 || typeof manifest.channel !== 'string') throw new Error('Invalid update manifest');
    if (manifest.channel !== 'stable') return null;
    const { version, versionCode, size, sha256, downloadUrls } = manifest;
    if (typeof version !== 'string' || version !== version.trim() || !stable.test(version) || manifest.packageName !== packageName ||
        !Number.isInteger(versionCode) || versionCode < 1 || versionCode > 2100000000 ||
        !validSize(size) || typeof sha256 !== 'string' || sha256.length !== 64 || !digest.test(sha256) || !Array.isArray(downloadUrls)) {
      throw new Error('Invalid update manifest');
    }
    const sources = new Set();
    for (const url of downloadUrls) {
      if (typeof url !== 'string') continue;
      let target;
      try { target = new URL(url); } catch { continue; }
      if (target.protocol === 'https:' && !target.username && !target.password && !target.hash && trustedDownload(target, version)) sources.add(target.href);
    }
    const notes = manifest.changelog;
    return {
      version, versionCode, packageName, size, sha256: sha256.toLowerCase(), downloadUrls: [...sources],
      changelog: (Array.isArray(notes) ? notes.filter(line => typeof line === 'string').join('\n') : '').slice(0, 16000),
      releaseUrl: `${official}/download/`
    };
  }

  async function getLatestRelease() {
    const controller = new AbortController();
    const deadline = setTimeout(() => controller.abort(), 8000);
    try {
      const response = await fetch(endpoint, { credentials: 'omit', cache: 'no-store', redirect: 'error', signal: controller.signal });
      if (!response.ok) throw new Error('Official release request failed');
      const release = fromManifest(await response.json());
      if (!release?.downloadUrls.length) throw new Error('Official APK unavailable');
      return release;
    } finally {
      clearTimeout(deadline);
    }
  }

  function createChecker({ currentVersion, currentVersionCode = 0, fetchRelease = getLatestRelease, storage, now = Date.now }) {
    let saved = {}, inFlight;
    try {
      const state = JSON.parse(storage?.getItem(storageKey));
      if (state && typeof state === 'object' && !Array.isArray(state)) {
        saved = state.source === source ? state : { deferred: state.deferred };
      }

    } catch { /* Storage may be unavailable. */ }
    saved.source = source;
    const write = () => {
      try { storage?.setItem(storageKey, JSON.stringify(saved)); } catch { /* Keep throttling in memory. */ }
    };
    const newer = release => release && compareVersions(release.version, currentVersion) > 0 &&
      (release.versionCode == null || release.versionCode > currentVersionCode);
    let remembered;
    try {
      const r = saved.release;
      if (r) {
        const release = fromManifest({ ...r, schema: 1, channel: 'stable', changelog: [r.changelog] });
        if (newer(release) && release.downloadUrls.length) remembered = release;
      }
    } catch { /* An invalid cache must not block a fresh check. */ }
    const inFuture = (value, time, limit) => Number.isFinite(value) && value > time && value - time <= limit;
    function check(manual = false) {
      if (inFlight) return inFlight;
      if (!manual && inFuture(saved.next, now(), interval)) return Promise.resolve({ status: 'skipped', release: remembered });
      inFlight = Promise.resolve().then(fetchRelease).then(release => {
        const available = newer(release);
        remembered = available && release.downloadUrls.length ? release : undefined;
        saved.release = remembered;
        saved.next = now() + interval;
        return available ? { status: release.downloadUrls.length ? 'available' : 'unverified', release } : { status: 'current' };
      }).catch(() => {
        saved.next = now() + retry;
        return { status: 'error', release: remembered };
      }).finally(() => {
        write();
        inFlight = null;
      });
      return inFlight;
    }
    function defer(release) {
      saved.deferred = { version: release.version, until: now() + reminder };
      write();
    }
    function shouldRemind(release) {
      return saved.deferred?.version !== release.version || !inFuture(saved.deferred.until, now(), reminder);
    }
    return { check, defer, shouldRemind };
  }

  return { compareVersions, fromManifest, createChecker };
});
