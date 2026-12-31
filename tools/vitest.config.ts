// For the checks in this folder. They report instead of pass or fail, so the test suite leaves them alone.
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

const root = fileURLToPath(new URL('..', import.meta.url))
export default defineConfig({
  root,
  cacheDir: `${root}/.cache/tools/vitest`,
  resolve: { alias: { '@': `${root}/src` } },
  test: { include: ['tools/*.check.ts'], reporters: ['dot'] },
})
