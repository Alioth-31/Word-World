<script setup>
import { onMounted, ref } from 'vue'
import { feedKey, findRelease, githubReleases } from '../../../release.mjs'

defineProps({ notes: Boolean })

const release = ref(null)
const status = ref('loading')
const formatter = new Intl.DateTimeFormat('zh-CN', { dateStyle: 'medium', timeZone: 'Asia/Shanghai' })
const displays = { 24: '7.0', 25: '7.1', 26: '8.0', 27: '8.1', 28: '9', 29: '10',
  30: '11', 31: '12', 32: '12L', 33: '13', 34: '14', 35: '15', 36: '16' }

async function load() {
  status.value = 'loading'
  try {
    const response = await fetch('/' + feedKey, {
      cache: 'no-store', credentials: 'omit', redirect: 'error', signal: AbortSignal.timeout(8_000),
    })
    if (!response.ok) throw new Error('Release unavailable')
    release.value = findRelease(await response.json())
    if (!release.value) throw new Error('Invalid release')
    status.value = 'ready'
  } catch {
    status.value = 'unavailable'
  }
}

onMounted(load)
</script>

<template>
  <div aria-live="polite" :aria-busy="status === 'loading'">
    <template v-if="status === 'ready'">
      <p><strong>v{{ release.version }}</strong> · {{ formatter.format(new Date(release.publishedAt)) }}</p>
      <template v-if="notes">
        <ul v-if="release.changelog.length">
          <li v-for="(line, index) in release.changelog" :key="index">{{ line }}</li>
        </ul>
        <a href="/download/">前往下载</a>
      </template>
      <template v-else>
        <p>Android {{ displays[release.minSdk] || 'API ' + release.minSdk }} 及以上 · {{ (release.size / 1048576).toFixed(1) }} MB</p>
        <p>
          <a class="release-download" :href="release.downloadPath" download>官网下载 APK</a>
          <a class="release-backup" :href="release.backupUrl">GitHub 备用下载</a>
        </p>
        <details>
          <summary>查看 APK 校验值</summary>
          <p class="release-hash">SHA-256 <code>{{ release.sha256 }}</code></p>
        </details>
      </template>
    </template>
    <p v-else-if="status === 'loading'" role="status">正在读取正式版本信息…</p>
    <template v-else>
      <p role="status">暂时无法读取正式版本信息。</p>
      <button class="release-backup" type="button" @click="load">重试</button>
      <a class="release-backup" :href="githubReleases + '/latest'">GitHub 备用下载</a>
    </template>
  </div>
</template>
