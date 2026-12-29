// npm run test:place norway/oslo/sagene [more places]   checks only those. The whole suite is for when you are done.
import { spawnSync } from 'node:child_process'

const list = process.argv.slice(2).map((p) => p.replace(/^.*src\/locations\//, '').replace(/\/$/, ''))
if (!list.length) { console.error('Which place? For example: npm run test:place norway/oslo/sagene'); process.exit(1) }
process.exit(spawnSync('npx', ['vitest', 'run', 'tests/places/1.test.ts'], { stdio: 'inherit', env: { ...process.env, PLACE: list.join(' ') } }).status ?? 1)
