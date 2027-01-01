import { spawnSync } from 'node:child_process'

/** Runs vitest and says whether all went well. */
export const vitest = (args, env = {}) => spawnSync(process.execPath, ['node_modules/vitest/vitest.mjs', 'run', ...args], { stdio: 'inherit', env: { ...process.env, ...env } }).status === 0

/** The files in tests/places that check these places: one for every three places, so that they run side by side. */
export const placeFiles = (places) => Array.from({ length: Math.min(8, Math.ceil(places.length / 3)) }, (_, i) => `tests/places/${i + 1}.test.ts`)

export const toPlace = (path) => path.replace(/^.*src\/locations\//, '').replace(/\/$/, '')
