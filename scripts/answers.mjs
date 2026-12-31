// The answers a visitor would otherwise work out on every visit (src/engine/answers.ts), the last step of `npm run build`:
// builds every place once and writes dist/answers/<build>/<place>.bin. A place that is not quicker with them gets none.
import { fork } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { availableParallelism } from 'node:os'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'
import { createServer } from 'vite'

const root = fileURLToPath(new URL('..', import.meta.url)), dist = `${root}/dist`, [part, of] = process.argv.slice(2).map(Number)
/** Milliseconds a place has to win here. A phone wins many times that. */
const WORTH = 25

if (!of) {
  const many = Math.max(1, Math.min(4, availableParallelism() - 1))
  const codes = await Promise.all(Array.from({ length: many }, (_, i) => new Promise((done) => fork(fileURLToPath(import.meta.url), [i, many]).on('exit', done))))
  if (codes.some((c) => c !== 0)) process.exit(1)
} else {
  // The name the page itself goes by: it changes with every change in the code.
  const build = readFileSync(`${dist}/index.html`, 'utf8').match(/<script[^>]+src="[^"]*?([^/"]+)\.js"/)[1]
  globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} })
  const server = await createServer({ root, configFile: `${root}/vite.config.ts`, cacheDir: `${root}/.cache/tools/vite-answers-${part}`, logLevel: 'error', optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true, hmr: false, ws: false, watch: null } })
  const load = (file) => server.ssrLoadModule(`/src/${file}.ts`)
  const all = async () => ({ ...(await load('core/registry')), ...(await load('engine/world')), ...(await load('engine/answers')) })
  const silence = new Proxy({}, { get: () => () => 0 })
  let files = 0, bytes = 0
  const maker = async ({ around, places, touched, World }, path) => {
    const place = places.get(path), [def, next, touches, children] = await Promise.all([place.scene(), around(place), touched(place), Promise.all(place.children.map(async (c) => ({ path: c.path, info: c.info, landmark: await c.landmark?.() })))])
    return () => void new World(place.info, def, children, silence, next, touches)
  }
  const time = (f) => { const t = performance.now(); f(); return performance.now() - t }
  let tools = await all()
  for (const path of [...tools.places.keys()].filter((_, i) => i % of === part)) {
    const make = await maker(tools, path)
    let tape; const slow = time(() => { tape = tools.record(make) })
    if (!tape.values.length) continue
    const raw = tools.pack(tape); let quick
    const again = (how) => time(() => tools.replay(tools.unpack(raw), how))
    try { quick = again(make) } catch {
      // Some places keep their ground for the next visit, and then have less to ask. The answers are for the first one.
      server.moduleGraph.invalidateAll(); tools = await all()
      try { quick = again(await maker(tools, path)) } catch (error) { console.warn(`${path} never asks the same twice, so it gets no answers`, error); continue }
    }
    if (slow - quick < WORTH) continue
    const file = `${dist}/answers/${build}/${path}.bin`, zip = gzipSync(raw, { level: 9 })
    mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, zip); files++; bytes += zip.length
  }
  await server.close()
  console.log(`answers for ${files} places, ${Math.round(bytes / 1024)} kB`)
  process.exit(0)
}
