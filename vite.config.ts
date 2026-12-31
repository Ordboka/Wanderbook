import { defineConfig } from 'vitest/config'
import type { Plugin } from 'vite'
import { mkdir, readdir } from 'node:fs/promises'
import { availableParallelism } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import splitTexts from './scripts/split-texts.mjs'

/** Test files named on the command line. A run needs no more cores than it has files. */
const named = process.argv.filter((a) => a.endsWith('.test.ts')).length
/** Not quite half the computer, so that two can test at once. */
const share = Math.max(1, Math.floor(availableParallelism() / 2) - 1)

/** The pictures of the finds are 1200 wide, and a page of the Wanderbook shows up to thirty of them as stamps. So the site gets a small one of each, in stamps/. */
const stamps = (): Plugin => {
  let from = '', to = ''
  return {
    name: 'stamps', apply: 'build',
    configResolved({ root, publicDir, build }) { from = join(publicDir, 'photos'); to = join(root, build.outDir, 'stamps') },
    async closeBundle() {
      const { default: sharp } = await import('sharp'), files = (await readdir(from, { recursive: true })).filter((f) => f.endsWith('.webp'))
      await Promise.all([...new Set(files.map((f) => dirname(join(to, f))))].map((dir) => mkdir(dir, { recursive: true })))
      await Promise.all(files.map((f) => sharp(join(from, f)).resize(480).webp({ quality: 75 }).toFile(join(to, f))))
    },
  }
}

export default defineConfig({
  base: './',
  plugins: [stamps()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  plugins: [splitTexts()],
  build: {
    chunkSizeWarningLimit: 900,
    // Every page needs all of these small ones, so they are one file instead of a hundred.
    rolldownOptions: { output: { codeSplitting: { groups: [{ name: 'places', test: /\/location\.ts$/ }] } } },
  },
  // .cache is scrap paper: thousands of pictures, old copies and experiments.
  server: { watch: { ignored: ['**/.cache/**'] } },
  test: {
    include: ['tests/**/*.test.ts'],
    globalSetup: 'tests/queue.ts',
    ...(process.env.CI ? {} : { maxWorkers: Math.min(named || share, share) }),
  },
})
