// Building a place asks the same questions on every visit: how high is the ground here, does a house fit there. The answers
// never change, so they are worked out once, when the site is published (scripts/answers.mjs), and read back in the same order.
// Whoever has no answers, or finds that the questions are not the same ones, works everything out as before.

type Ask = (...a: any[]) => number | boolean

/** What was asked while a place was built: the answers in order, and where every `CHECK`th question was about. `exact` are the ones that were not rounded. `once`: only for the first visit, because the place is another one after that. */
export interface Tape { values: ArrayLike<number>; spots: ArrayLike<number>; exact: ReadonlySet<number>; once?: boolean; /** Something in it is kept for the next visit, so that one is not like the first. */ keeps?: boolean }
const CHECK = 32, NEAR = 1e-3
/** Answers are rounded to this, so that they pack well. Those that come back again and again (the rim, the sea) are kept as they are. */
const FINE = 8192, OFTEN = 8, MOST = 255
/** Far from any real answer. */
const YES = 1e6 + 1, NO = 1e6

let say: ((f: Ask, a: any[]) => number) | null = null
let skip: ((made: boolean, make: () => void) => void) | null = null
/** What this visit has asked for already, of all that is kept. */
const had = new Set<object>()

/** Wraps a question that is slow to work out and always has the same answer for the same numbers, and changes nothing. Outside the building of a place it is just the question. */
export const known = <F extends Ask>(f: F): F => ((...a: any[]) => { if (!say) return f(...a); const v = say(f, a); return v === YES ? true : v === NO ? false : v }) as F
/** The first number from `i` on that fits, or `most`. For whoever throws dice until there is room: one answer for all the throws that missed. */
export const first = known((i: number, most: number, fits: (i: number) => boolean) => { while (i < most && !fits(i)) i++; return i })
/** Makes something on the first visit and keeps it. The answers it took are passed over on the next one. */
export function kept<X>(make: () => X): () => X {
  let it: { own: X } | undefined
  const run = () => { it = { own: make() } }
  return () => { if (say && skip && !had.has(run)) { had.add(run); skip(!!it, run) } else if (!it) run(); return it!.own }
}
/** A list of points that takes long to work out: a river, a road. Every point has the same few numbers. */
export function points<P extends number[]>(size: P['length'], f: () => P[]): P[] {
  let own: P[] | undefined
  const ask = known((i: number, k: number) => { own ??= f(); return k < 0 ? own.length : own[i][k] }), out = Array.from({ length: ask(0, -1) }, () => new Array(size) as P)
  for (let k = 0; k < size; k++) out.forEach((p, i) => { p[k] = ask(i, k) })
  return out
}
/** A colour, as a number. */
export const shade = <A extends any[]>(f: (...a: A) => number) => { const part = known((...a: A) => f(...a) / FINE); return (...a: A) => part(...a) * FINE }
/** The first number of whatever a question is about. */
const at = (a: any): number => (typeof a === 'number' ? a : typeof a?.x === 'number' ? a.x : 0)
/** Never to the other side of zero: that is where the water begins. */
const round = (y: number) => (Math.round(y * FINE) || Math.sign(y)) / FINE

/** Runs `build` and writes down every answer. */
export function record(build: () => void): Tape {
  const values: number[] = [], spots: number[] = [], exact = new Set([YES, NO]), seen = new Map<number, number>()
  say = (f, a) => {
    const mine = say; say = null // what a question asks in its turn is part of its answer
    try {
      const y = f(...a), v = y === true ? YES : y === false ? NO : (y as number) + 0 /* minus zero does not survive packing */
      if (!exact.has(v) && exact.size < MOST) { const n = (seen.get(v) ?? 0) + 1; seen.set(v, n); if (n >= OFTEN || !(Math.abs(v) < 4096)) exact.add(v) }
      if (values.length % CHECK === 0) spots.push(at(a[0]), at(a[1]))
      const said = exact.has(v) ? v : round(v)
      values.push(said)
      return said
    } finally { say = mine }
  }
  let keeps = false
  skip = (made, make) => {
    const i = values.length; if (i % CHECK === 0) spots.push(0, 0)
    values.push(-1); if (made) return
    make(); values[i] = values.length - i - 1; keeps = true
  }
  had.clear()
  try { build() } finally { say = skip = null }
  return { values, spots, exact, keeps }
}

class Astray extends Error {}
/** Runs `build` with the answers of last time. Throws if other questions are asked than then. */
export function replay({ values, spots }: Tape, build: () => void) {
  let i = 0
  say = (_, a) => {
    if (i % CHECK === 0) { const k = (i / CHECK) * 2; if (!(Math.abs(at(a[0]) - spots[k]) < NEAR && Math.abs(at(a[1]) - spots[k + 1]) < NEAR)) throw new Astray() }
    if (i >= values.length) throw new Astray()
    return values[i++]
  }
  skip = (made, make) => {
    if (i >= values.length) throw new Astray()
    const n = values[i++], mine = say
    if (made) i += Math.max(0, n)
    else if (n >= 0) make()
    else try { say = null; make() } finally { say = mine } // it was there already when the answers were written down
  }
  had.clear()
  try { build() } finally { say = skip = null }
  if (i !== values.length) throw new Astray()
}

/** Differences from one answer to the next, a layer for each byte: most of it zeros, which zips well. */
export function pack({ values, spots, exact, once }: Tape): Uint8Array {
  const list = [...exact], place = new Map(list.map((v, i) => [v, i + 1])), n = values.length, out = new Uint8Array(16 + list.length * 8 + spots.length * 4 + n * 5), head = new DataView(out.buffer)
  head.setUint32(0, n, true); head.setUint32(4, list.length, true); head.setUint32(8, spots.length, true); head.setUint32(12, once ? 1 : 0, true)
  let at = 16
  for (const v of list) { head.setFloat64(at, v, true); at += 8 }
  for (let i = 0; i < spots.length; i++) { head.setFloat32(at, spots[i], true); at += 4 }
  for (let i = 0, last = 0; i < n; i++) {
    const same = place.get(values[i]); if (same) { out[at + i] = same; continue }
    const q = Math.round(values[i] * FINE), d = q - last, z = d < 0 ? -d * 2 - 1 : d * 2
    if (q / FINE !== values[i] || z >= 2 ** 32) throw new Error(`cannot pack ${values[i]}`)
    last = q; out[at + n + i] = z & 255; out[at + 2 * n + i] = (z >> 8) & 255; out[at + 3 * n + i] = (z >> 16) & 255; out[at + 4 * n + i] = z >>> 24
  }
  return out
}
export function unpack(bytes: Uint8Array): Tape {
  const head = new DataView(bytes.buffer, bytes.byteOffset), n = head.getUint32(0, true), many = head.getUint32(4, true), seen = head.getUint32(8, true), values = new Float64Array(n), spots = new Float32Array(seen), exact: number[] = []
  let at = 16
  for (let i = 0; i < many; i++, at += 8) exact.push(head.getFloat64(at, true))
  for (let i = 0; i < seen; i++, at += 4) spots[i] = head.getFloat32(at, true)
  for (let i = 0, last = 0; i < n; i++) {
    const same = bytes[at + i]; if (same) { values[i] = exact[same - 1]; continue }
    const z = (bytes[at + n + i] | (bytes[at + 2 * n + i] << 8) | (bytes[at + 3 * n + i] << 16)) + bytes[at + 4 * n + i] * 2 ** 24
    last += z & 1 ? -(z + 1) / 2 : z / 2; values[i] = last / FINE
  }
  return { values, spots, exact: new Set(exact), once: head.getUint32(12, true) === 1 }
}

/** Fetches the answers for a place. No answers is fine too. The name of this build is in the address: those of another one are of no use. */
const got = new Map<string, Promise<Tape | undefined>>()
export const answers = (path: string) => { if (!got.has(path)) got.set(path, fetched(path).then((tape) => { if (!tape) got.delete(path); return tape })); return got.get(path)! }
async function fetched(path: string): Promise<Tape | undefined> {
  if (!import.meta.env.PROD || typeof DecompressionStream === 'undefined') return
  try {
    const build = document.querySelector<HTMLScriptElement>('script[type=module][src]')!.src.match(/([^/]+)\.js/)![1], got = await fetch(`/answers/${build}/${path}.bin`)
    if (!got.ok || got.headers.get('content-type')?.includes('html')) return
    return unpack(new Uint8Array(await new Response(got.body!.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()))
  } catch { return }
}
const been = new Set<Tape>()
/** Makes something with the answers, or without them if they do not fit: another browser may round a sum the other way. */
export function quickly<X>(tape: Tape | undefined, make: () => X): X {
  if (tape && !(tape.once && been.has(tape))) try { been.add(tape); let made!: X; replay(tape, () => { made = make() }); return made } catch (error) { if (!(error instanceof Astray)) console.warn(error) }
  return make()
}
