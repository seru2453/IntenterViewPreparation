import { copyFile, mkdir } from 'node:fs/promises'

await copyFile('dist/index.html', 'dist/404.html')
await mkdir('dist/oauth/consent', { recursive: true })
await copyFile('dist/index.html', 'dist/oauth/consent/index.html')
