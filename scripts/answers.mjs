// The answers a visitor would otherwise work out on every visit (src/engine/answers.ts), the last step of `npm run build`:
// builds every place once and writes dist/answers/<build>/<place>.bin. A place that is not quicker with them gets none.
import { fork } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { availableParallelism } from 'node:os'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'
import { createHash } from 'node:crypto'
import { Mesh } from 'three'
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
  let files = 0, once = 0, bytes = 0
  const maker = async ({ around, places, touched, World }, path) => {
    const place = places.get(path), [def, next, touches, children] = await Promise.all([place.scene(), around(place), touched(place), Promise.all(place.children.map(async (c) => ({ path: c.path, info: c.info, landmark: await c.landmark?.() })))])
    return () => (built = new World(place.info, def, children, silence, next, touches))
  }
  /** Everything about how the place that was built last looks. */
  let built
  const looks = () => { const h = createHash('md5'); built.root.updateMatrixWorld(true); built.root.traverse((o) => { h.update(new Float64Array(o.matrixWorld.elements)); if (o instanceof Mesh) for (const a of Object.values(o.geometry.attributes)) h.update(a.array) }); return h.digest('hex') }
  const time = (f) => { const t = performance.now(); f(); return performance.now() - t }
  let tools = await all()
  for (const path of [...tools.places.keys()].filter((_, i) => i % of === part)) {
    const make = await maker(tools, path)
    let tape; const slow = time(() => { tape = tools.record(make) })
    if (!tape.values.length) continue
    const first = looks(); let raw = tools.pack(tape), quick
    /** With the answers it has to be the very same place, to the last corner. */
    const same = (how) => { try { quick = time(() => tools.replay(tools.unpack(raw), how)); return looks() === first } catch { return false } }
    const again = same(make)
    if (!again || tape.keeps) {
      // Some places are a little different on the next visit. Then the answers are for the first one only.
      if (!again) { raw = tools.pack({ ...tape, once: true }); once++ }
      server.moduleGraph.invalidateAll(); tools = await all()
      if (!same(await maker(tools, path))) { console.warn(`${path} is never the same twice, so it gets no answers`); continue }
    }
    if (slow - quick < WORTH) continue
    const file = `${dist}/answers/${build}/${path}.bin`, zip = gzipSync(raw, { level: 9 })
    mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, zip); files++; bytes += zip.length
  }
  await server.close()
  console.log(`answers for ${files} places (${once} for the first visit only), ${Math.round(bytes / 1024)} kB`)
  process.exit(0)
}
