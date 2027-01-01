// The answers a visitor would otherwise work out on every visit (src/engine/answers.ts), the last step of `npm run build`:
// builds every place once and writes dist/answers/<build>/<place>.bin. A place that is not quicker with them gets none.
// What came out is kept in .cache/answers, by all the code the place is made of, so the next build only does the places that changed.
import { fork } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, utimesSync, writeFileSync } from 'node:fs'
import { availableParallelism } from 'node:os'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gunzipSync, gzipSync } from 'node:zlib'
import { createHash } from 'node:crypto'
import { Mesh } from 'three'
import { createServer } from 'vite'

const root = fileURLToPath(new URL('..', import.meta.url)), dist = process.env.BENCHMARK_DIR ?? `${root}/dist`, store = process.env.BENCHMARK_DIR ? `${root}/.cache/benchmark-answers` : `${root}/.cache/answers`, part = process.argv[2]
/** Milliseconds a place has to win here. A phone wins many times that. */
const WORTH = 25

if (!part) {
  // Not quite half the computer, like the tests (vite.config.ts), but on a small one all cores but one.
  const cores = availableParallelism(), many = process.env.BENCHMARK_DIR ? 2 : Math.max(1, Math.min(4, cores - 1), Math.floor(cores / 2) - 1), total = { files: 0, once: 0, bytes: 0, kept: 0 }
  // Some places take a hundred times longer than others, so nobody has a fixed share: whoever is done asks for the next one.
  let next = 0
  const start = Date.now() - 2000 // not every disk is precise
  const codes = await Promise.all(Array.from({ length: many }, (_, i) => new Promise((done) => {
    const worker = fork(fileURLToPath(import.meta.url), [i])
    worker.on('exit', done).on('message', (sum) => { if (sum) for (const k in total) total[k] += sum[k]; else worker.send(next++) })
  })))
  if (codes.some((c) => c !== 0)) process.exit(1)
  // What nobody asked for in two weeks goes. GitHub takes the store along from one time to the next, so there only what is in use stays.
  const old = process.env.CI ? start : start - 14 * 864e5
  for (const f of readdirSync(store)) if (statSync(`${store}/${f}`).mtimeMs < old) rmSync(`${store}/${f}`)
  console.log(`answers for ${total.files} places (${total.once} for the first visit only), ${Math.round(total.bytes / 1024)} kB, ${total.kept} of ${next - many} places unchanged`)
} else {
  // The name the page itself goes by: it changes with every change in the code.
  const build = readFileSync(`${dist}/index.html`, 'utf8').match(/<script[^>]+src="[^"]*?([^/"]+)\.js"/)[1]
  globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} })
  const server = await createServer({ root, configFile: `${root}/vite.config.ts`, cacheDir: `${root}/.cache/tools/vite-answers-${part}`, logLevel: 'error', optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true, hmr: false, ws: false, watch: { ignored: ['**'] } /* null does not survive the merge with vite.config.ts */ } })
  const load = (file) => server.ssrLoadModule(`/src/${file}.ts`)
  const all = async () => ({ ...(await load('core/registry')), ...(await load('engine/world')), ...(await load('engine/answers')) })
  const silence = new Proxy({}, { get: () => () => 0 })
  const sum = { files: 0, once: 0, bytes: 0, kept: 0 }
  /** Everything a place is built from: its code and all that imports, the code it shares with the others, and what is known about it, the places inside and those next door. The registry reads every place, so of that one only the file itself counts. */
  const ours = createHash('md5').update(process.version).update(readFileSync(fileURLToPath(import.meta.url))).update(readFileSync(`${root}/package-lock.json`)).update(readFileSync(`${root}/src/core/registry.ts`)).digest('hex')
  const print = async ({ places, around, trail }, path) => {
    const { ssr } = server.environments, place = places.get(path), at = (p, file) => `/src/locations/${p.path}/${file}.ts`, code = new Map()
    const walk = async (url) => {
      if (!url.startsWith('/src/') || code.has(url)) return
      code.set(url, ''); const made = await ssr.transformRequest(url)
      code.set(url, made.code.split('\n//# source')[0].trim()) /* the map that is added once it has run */; for (const dep of made.deps) await walk(dep)
    }
    for (const url of ['/src/engine/world.ts', '/src/engine/answers.ts', at(place, 'scene'), ...trail(place).map((p) => at(p, 'touches')), ...place.children.map((c) => at(c, 'landmark'))]) if (existsSync(root + url)) await walk(url)
    const h = createHash('md5').update(ours).update(path).update(JSON.stringify([place.info, place.children.map((c) => [c.path, c.info]), await around(place)]))
    for (const id of [...code.keys()].sort()) h.update(id).update(code.get(id))
    return h.digest('hex')
  }
  const maker = async ({ around, places, touched, World }, path) => {
    const place = places.get(path), [def, next, touches, children] = await Promise.all([place.scene(), around(place), touched(place), Promise.all(place.children.map(async (c) => ({ path: c.path, info: c.info, landmark: await c.landmark?.() })))])
    return () => (built = new World(place.info, def, children, silence, next, touches))
  }
  /** Everything about how the place that was built last looks. */
  let built
  const looks = () => { const h = createHash('md5'); built.root.updateMatrixWorld(true); built.root.traverse((o) => { h.update(new Float64Array(o.matrixWorld.elements)); if (o instanceof Mesh) for (const a of Object.values(o.geometry.attributes)) h.update(a.array) }); return h.digest('hex') }
  const time = (f) => { const t = performance.now(); f(); return performance.now() - t }
  let tools = await all()
  const paths = process.env.BENCHMARK_DIR ? ['world', 'norway', 'norway/oslo/sagene'] : [...tools.places.keys()], turn = () => new Promise((got) => { process.once('message', (i) => got(paths[i])); process.send(null) })
  const publish = (path, zip, once) => { const file = `${dist}/answers/${build}/${path}.bin`; mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, zip); sum.files++; sum.once += once; sum.bytes += zip.length }
  mkdirSync(store, { recursive: true })
  for (let path; (path = await turn()); ) {
    const make = await maker(tools, path), known = `${store}/${await print(tools, path)}`
    /** An empty file is for a place without answers. */
    const keep = (zip) => { writeFileSync(`${known}.${part}`, zip); renameSync(`${known}.${part}`, known) }
    if (existsSync(known)) { const zip = readFileSync(known), now = new Date(); utimesSync(known, now, now); sum.kept++; if (zip.length) publish(path, zip, gunzipSync(zip)[12]); continue }
    let tape; const slow = time(() => { tape = tools.record(make) })
    if (!tape.values.length) { keep(''); continue }
    const first = looks(); let raw = tools.pack(tape), quick
    /** With the answers it has to be the very same place, to the last corner. */
    const same = (how) => { quick = -Infinity; try { quick = time(() => tools.replay(tools.unpack(raw), how)); return looks() === first } catch { return false } }
    const again = same(make)
    // Not the same, and not quicker either: then it will not be on a first visit.
    if (!again && slow - quick < WORTH) { keep(''); continue }
    if (!again || tape.keeps) {
      // Some places are a little different on the next visit. Then the answers are for the first one only.
      if (!again) { raw = tools.pack({ ...tape, once: true }) }
      server.moduleGraph.invalidateAll(); tools = await all()
      if (!same(await maker(tools, path))) { console.warn(`${path} is never the same twice, so it gets no answers`); keep(''); continue }
    }
    if (slow - quick < WORTH) { keep(''); continue }
    const zip = gzipSync(raw, { level: 9 })
    keep(zip); publish(path, zip, again ? 0 : 1)
  }
  await server.close()
  process.send(sum, () => process.exit(0))
}
