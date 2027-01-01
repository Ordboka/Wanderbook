import { defineConfig } from 'vitest/config'
import type { Plugin } from 'vite'
import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { copyFile, mkdir, readFile, readdir, rename } from 'node:fs/promises'
import { availableParallelism } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import splitTexts from './scripts/split-texts.mjs'

/** Test files named on the command line. A run needs no more cores than it has files. */
const named = process.argv.filter((a) => a.endsWith('.test.ts')).length
/** Not quite half the computer, so that two can test at once. */
const share = Math.max(1, Math.floor(availableParallelism() / 2) - 1)

/** The pictures of the finds are 1200 wide, and a page of the Wanderbook shows up to thirty of them as stamps. So the site gets a small one of each, in stamps/. They are kept in .cache, by what is in the picture: making them all takes longer than the rest of the build. */
const stamps = (): Plugin => {
  let from = '', to = '', kept = ''
  return {
    name: 'stamps', apply: 'build',
    configResolved({ root, publicDir, build }) { from = join(publicDir, 'photos'); to = join(root, build.outDir, 'stamps'); kept = join(root, '.cache/stamps-480-75') },
    async closeBundle() {
      const { default: sharp } = await import('sharp'), files = (await readdir(from, { recursive: true })).filter((f) => f.endsWith('.webp'))
      await Promise.all([kept, ...new Set(files.map((f) => dirname(join(to, f))))].map((dir) => mkdir(dir, { recursive: true })))
      await Promise.all(files.map(async (f, i) => {
        const photo = await readFile(join(from, f)), small = join(kept, `${createHash('md5').update(photo).digest('hex')}.webp`), half = `${small}.${process.pid}-${i}`
        if (!existsSync(small)) { await sharp(photo).resize(480).webp({ quality: 75 }).toFile(half); await rename(half, small) } // never half a picture, also if the build is stopped
        await copyFile(small, join(to, f))
      }))
    },
  }
}

export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  plugins: [splitTexts(), stamps()],
  build: {
    chunkSizeWarningLimit: 900,
    // Every page needs all of these small ones, so they are one file instead of a hundred. And three.js stays the same when the site changes, so browsers can keep it.
    rolldownOptions: { output: { codeSplitting: { groups: [{ name: 'places', test: /\/location\.ts$/ }, { name: 'three', test: /node_modules[\\/]three[\\/]build[\\/]/ }] } } },
  },
  // .cache is scrap paper: thousands of pictures, old copies and experiments.
  server: { watch: { ignored: ['**/.cache/**'] } },
  test: {
    include: ['tests/**/*.test.ts'],
    globalSetup: 'tests/queue.ts',
    ...(process.env.CI ? {} : { maxWorkers: Math.min(named || share, share) }),
  },
})
