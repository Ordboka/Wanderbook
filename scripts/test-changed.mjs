// npm run test:changed                      tests what the changes since the last commit can have broken
// npm run test:changed norway/oslo src/ui   the same, but only looks at changes in these places and folders: handy when others work here too
//   -- --list                               only says what it would test
// It follows the imports. A change in one place tests that place, a change in shared parts every place that uses them,
// and a change in the engine everything.
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join, normalize } from 'node:path'
import { placeFiles, vitest } from './run-tests.mjs'

const AT = 'src/locations/', args = process.argv.slice(2).filter((a) => a !== '--list')
const git = (...a) => execFileSync('git', a, { encoding: 'utf8' }).split('\0').filter(Boolean)
const within = (folder) => (f) => f === folder || f.startsWith(`${folder}/`)
const only = args.map((a) => a.replace(/\/$/, '')).map((a) => (existsSync(a) ? a : AT + a))
for (const o of only) if (!existsSync(o)) { console.error(`There is no ${o}`); process.exit(1) }
const changed = [...git('diff', '--name-only', '--no-renames', '-z', 'HEAD'), ...git('ls-files', '-o', '--exclude-standard', '-z')].filter((f) => !only.length || only.some((o) => within(o)(f)))

const files = readdirSync('src', { recursive: true }).map((f) => join('src', f)), IMPORT = /(?:\b(?:import|export)\s+(?!type\b)(?:[^'"`;]*?\bfrom\s*)?|\bimport\s*\(\s*)['"]([^'"]+)['"]/g
/** What a file needs to run. Types do not count: `npm run types` looks after those. */
const needs = new Map(), direct = (file) => {
  if (!needs.has(file)) needs.set(file, !/\.ts$/.test(file) || !existsSync(file) ? [] : [...readFileSync(file, 'utf8').matchAll(IMPORT)].flatMap(([, to]) => {
    const path = to.startsWith('@/') ? `src/${to.slice(2)}` : to.startsWith('.') ? normalize(join(dirname(file), to)) : ''
    return path ? [[path, `${path}.ts`, `${path}/index.ts`].find((p) => /\.\w+$/.test(p) && existsSync(p)) ?? []].flat() : []
  }))
  return needs.get(file)
}
const reach = (...from) => { const seen = new Set(from); for (const f of seen) for (const n of direct(f)) seen.add(n); return seen }
const hits = (...from) => { const all = reach(...from); return changed.some((f) => all.has(f)) }

const places = files.filter((f) => f.endsWith('/location.ts')).map((f) => dirname(f).slice(AT.length)), up = (p) => p.slice(0, Math.max(0, p.lastIndexOf('/')))
const own = (p, ...names) => names.map((n) => `${AT}${p}/${n}`).filter((f) => existsSync(f))
// A file that is gone is in nobody's imports any more: then it is about the place it was in.
const lost = changed.filter((f) => f.startsWith(AT) && !existsSync(f)).map((f) => places.filter((p) => within(AT + p)(f)).sort((a, b) => b.length - a.length)[0])
// The world and the continents lie next to the countries: `within` says what is on them.
const inside = (p) => places.filter((c) => up(c) === p || readFileSync(`${AT}${c}/location.ts`, 'utf8').includes(`within: '${p}'`))
const affected = places.filter((p) => lost.includes(p) || hits(...own(p, 'location.ts', 'scene.ts', 'finale.ts'), ...files.filter((f) => within(`${AT}${p}/shows`)(f)), ...own(up(p), 'counties.json', 'lines.json'), ...inside(p).flatMap((c) => own(c, 'location.ts', 'landmark.ts'))))

const all = changed.some((f) => /^(package(-lock)?\.json|tsconfig\.json|vite\.config\.ts|scripts\/split-texts\.mjs|tests\/queue\.ts)$/.test(f)) || hits('tests/places/check.ts') || (affected.length && affected.length === places.length)
// The registry reads these from every place.
const eager = files.filter((f) => f.startsWith(AT) && /\/(location|design|cars)\.ts$|\/arms\.webp$|\/flag\.svg$/.test(f))
const small = readdirSync('tests').filter((f) => f.endsWith('.test.ts')).map((f) => `tests/${f}`).filter((f) => { const r = reach(f); return hits(...r, ...(r.has('src/core/registry.ts') ? eager : [])) })
// Whoever lives inside a place may use its topics.
const readers = places.filter((p) => !affected.includes(p) && changed.some((f) => f.endsWith('/location.ts') && within(dirname(f))(`${AT}${p}`)))

if (!changed.length) { console.log('Nothing has changed.'); process.exit(0) }
console.log(all ? 'This can touch everything: the whole suite.' : `Places: ${affected.join(' ') || 'none'}\nTexts of: ${readers.join(' ') || 'none'}\nOther tests: ${small.join(' ') || 'none'}`)
if (process.argv.includes('--list')) process.exit(0)
let ok = true
if (all) ok = vitest([])
else {
  const run = placeFiles(affected)
  if (run.length || small.length) ok = vitest([...run, ...small], { PLACE: affected.join(' '), PLACE_FILES: run.length })
  if (readers.length) ok = vitest(['tests/places/1.test.ts', '-t', 'explains its sights'], { PLACE: readers.join(' '), PLACE_FILES: 1 }) && ok
}
process.exit(ok ? 0 : 1)
