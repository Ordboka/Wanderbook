import { defineConfig } from 'vitest/config'
import { fileURLToPath } from 'node:url'

/** Test files named on the command line. A run needs no more cores than it has files. */
const named = process.argv.filter((a) => a.endsWith('.test.ts')).length

export default defineConfig({
  base: './',
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  build: { chunkSizeWarningLimit: 900 },
  // .cache is scrap paper: thousands of pictures, old copies and experiments.
  server: { watch: { ignored: ['**/.cache/**'] } },
  test: {
    include: ['tests/**/*.test.ts'],
    globalSetup: 'tests/queue.ts',
    ...(process.env.CI ? {} : { maxWorkers: Math.min(named || 6, 6) }),
  },
})
