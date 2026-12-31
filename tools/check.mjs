// Looks for things that are wrong in a place, without a browser. The lists are hints, not verdicts: look before you fix.
//
//   npm run hits -- <place>    what runs into each other: at rest, in every show, and in everyday traffic
//   npm run audit -- <place>   what floats, is buried, stands in water, hangs over a slope or drives through a house
//   npm run clash -- <place>   which shows hide or bump into each other in the curtain call, when all play at once
//
// The full lists are in .cache/tools/<place>/. Worst first; the start of each is printed (LINES=50 for more).
//
// Reading `hits`: the first number is how many cells of 5 cm two things share, then how high up, when, and what: `box@scene.ts:120(3.1,-2.0)`
// was made with kit.box on line 120. Whoever stands or sits on something also touches it, and parts of one model touch each other ([own]).
// Reading `audit`: it only knows parts of the kit, not models of your own. A troll that rises from the ground is meant to be buried.
// Reading `clash`: HIDES a > b is a in front of b, TOUCH is through each other, FLOOR is a taking away what b stands on, GONE is
// scenery that disappears. A show that spoils it for the others gets `solo: true`.
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs'
import { toPlace } from '../scripts/run-tests.mjs'

const [kind, arg] = process.argv.slice(2), place = toPlace(arg ?? '')
if (!arg || !existsSync(`src/locations/${place}/scene.ts`)) { console.error(`Which place? For example: npm run ${kind} -- norway/oslo/sagene`); process.exit(1) }
const OUT = `.cache/tools/${place}`, shows = ['shows0', 'shows1', 'shows2'], parts = { hits: ['rest', ...shows, 'life'], audit: ['audit', ...shows], clash: ['all'] }[kind]
mkdirSync(OUT, { recursive: true })
for (const part of parts) rmSync(`${OUT}/${kind}-${part}.txt`, { force: true })

/** Each part takes one core, and waits in the queue for it. */
const run = (PART) => new Promise((done) => {
  const vitest = ['npx', 'vitest', 'run', '--config', 'tools/vitest.config.ts', `tools/${kind}.check.ts`], queued = process.platform === 'win32' ? vitest : ['scripts/queue.sh', '1', ...vitest]
  const p = spawn(queued[0], queued.slice(1), { env: { ...process.env, PLACE: place, OUT, PART }, shell: process.platform === 'win32' })
  let said = ''
  for (const s of [p.stdout, p.stderr]) s.on('data', (d) => { said += d })
  p.on('close', (code) => { if (code) { console.error(said); process.exitCode = 1 } done() })
})
await Promise.all(parts.map(run))
for (const part of parts) {
  const file = `${OUT}/${kind}-${part}.txt`
  if (!existsSync(file)) { console.error(`\n== ${file} was not made: this part did not run`); process.exitCode = 1; continue }
  const lines = readFileSync(file, 'utf8').split('\n').filter(Boolean), most = +(process.env.LINES ?? 15)
  console.log(`\n== ${file}: ${lines.length} lines\n${lines.slice(0, most).join('\n')}`)
}
