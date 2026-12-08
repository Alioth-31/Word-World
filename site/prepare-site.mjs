import { copyFile, mkdir } from 'node:fs/promises'

await mkdir(new URL('./docs/public/', import.meta.url), { recursive: true })
await copyFile(new URL('../assets/logo.png', import.meta.url),
  new URL('./docs/public/word-world.png', import.meta.url))
