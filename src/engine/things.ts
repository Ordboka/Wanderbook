// Actors for `touches.ts`: whoever goes through a gallery in the rock, floats below the island or drops by when it is quiet.
import * as T from 'three'
import { TAU, dice, hold, hop, part, ramp } from './ease'
import type { P3, Paint } from './kit'
import { lantern, orbit, visitor, type Corner, type Pause, type gallery } from './touches'

type Gallery = ReturnType<typeof gallery>

// ---------- in the rock

/** Somebody who walks up and down in a gallery with a lamp in hand. */
export function walker(c: Corner, way: Gallery, look: Parameters<Corner['kit']['person']>[4] = {}, { from = 0.1, to = 0.9, seconds = 46, light = '#ffb85c', at = 0 } = {}) {
  const man = c.kit.person(c.root, 0, 0, 0, { coat: '#5a4a3c', size: 1.3, ...look })
  if (light) lantern(c, man.armR, 0.05, -0.2, 0.05, { color: light })
  c.every((t) => {
    const u = (t / seconds + at) % 1, back = u > 0.5, k = back ? 2 - 2 * u : 2 * u
    way.put(man.g, from + (to - from) * k)
    man.g.rotation.y += back ? -Math.PI / 2 : Math.PI / 2 // people face +z, and the way goes along +x
    man.walk(t * 6, 0.55)
  })
  return man
}
/** Goes through a gallery from one end to the other, again and again. `make` builds each car facing +x; `gap` is from the middle of one to the next. */
export function shuttle(c: Corner, way: Gallery, make: ((g: T.Group) => void)[], { seconds = 14, rest = 6, gap = 0.6, up = 0, back = false } = {}) {
  const cars = make.map((m) => { const g = c.kit.live(c.root); m(g); return g }), all = way.long + gap * cars.length
  c.every((t) => {
    const s = (Math.min(1, (t % (seconds + rest)) / seconds) * all)
    cars.forEach((g, i) => {
      const k = (s - i * gap) / way.long
      g.visible = k > 0.03 && k < 0.97
      if (g.visible) { way.put(g, back ? 1 - k : k, { up }); if (back) g.rotation.y += Math.PI }
    })
  })
}
/** A cart on four wheels with something in it. */
export const cart = (c: Corner, load: Paint, box: Paint = '#6b4a32') => (g: T.Group) => {
  c.kit.cut(g, box, [[-0.17, 0.08], [0.17, 0.08], [0.22, 0.28], [-0.22, 0.28]], 0.24)
  for (let i = 0; i < 6; i++) c.kit.ball(g, load, 0.065, (i % 3 - 1) * 0.11, 0.3 + 0.03 * dice(i), (i < 3 ? -1 : 1) * 0.055)
  for (const x of [-0.11, 0.11]) for (const z of [-0.13, 0.13]) c.kit.disk(g, '#22202b', 0.055, 0.03, x, 0.055, z - 0.015, 0.055, 12).rotation.x = Math.PI / 2
}
/** Cars, trains and whatever else needs a road: a line of dashes on the floor and lamps in the roof. */
export function lights(c: Corner, way: Gallery, n: number, color = '#ffd08a', up = 0.6) {
  for (let i = 0; i < n; i++) { const g = c.kit.group(c.root); way.put(g, (i + 0.5) / n, { up, ahead: false }); lantern(c, g, 0, 0, 0, { color, size: 0.8, strength: 0.55 }) }
}

// ---------- in the air

/** Birds behind one another in a V, or a school of fish. `make` builds one facing +x and gives back how it moves. */
export function flock(c: Corner, n: number, make: (g: T.Group, i: number) => (t: number) => void, { wide = 0.75, ...way }: Parameters<typeof orbit>[2] & { wide?: number } = {}) {
  return orbit(c, (g) => {
    const all = Array.from({ length: n }, (_, i) => { const one = c.kit.live(g), side = i % 2 ? 1 : -1, row = Math.ceil(i / 2); one.position.set(-row * wide, 0, side * row * wide * 0.7); const move = make(one, i); return (t: number) => { one.position.y = 0.09 * Math.sin(t * 1.3 + i * 2); move(t + i * 0.37) } })
    return (t) => { for (const move of all) move(t) }
  }, way)
}

// ---------- when nobody touches anything

/** What `stopBy` needs to know about whoever comes: how it walks, and what it does while it stands. */
export interface Guest { g: T.Object3D; walk?(k: number): void; act?(t: number, k: number): void }
const RAD = Math.PI / 180
/** The calmest way over the rim, across the near side and over the rim again. No houses, no trees, and in the picture where it matters. */
function lane(c: Corner, from: number, to: number, mid: number, swims: boolean) {
  const n = 30, rim = c.reach * 0.97
  let best = { cost: Infinity, r: 0, turn: 0, y: [] as number[] }
  const at = (k: number, r: number, turn: number) => { const a = (c.front + from + turn + (to - from) * k) * RAD, far = r + (rim - r) * (1 - ramp(k, 0, 0.4) + ramp(k, 0.6, 1)); return { a, x: Math.sin(a) * far, z: Math.cos(a) * far } }
  for (const turn of [0, -20, 20]) for (const deep of [0.9, 0.81, 0.72, 0.63, 0.54, 0.44, 0.34]) {
    const r = c.reach * deep, spots = Array.from({ length: n + 1 }, (_, i) => at(i / n, r, turn)), y = spots.map((p) => c.top(p.x, p.z)), stop = at(mid, r, turn)
    const steps = y.reduce((sum, v, i) => sum + Math.abs(v - (y[i - 1] ?? v)) ** 1.5, 0), cost = steps + 0.5 * Math.max(...y) + (c.seen(stop.x, y[Math.round(mid * n)] + 0.25 * c.big, stop.z) ? 0 : 9) + 0.2 * (0.9 - deep) + (swims ? 0 : 5 * +c.wet(stop.x, stop.z) + 0.3 * spots.filter((p) => c.wet(p.x, p.z)).length)
    if (cost < best.cost) best = { cost, r, turn, y }
  }
  const { r, turn, y } = best
  return { long: r * Math.abs(to - from) * RAD, at(k: number) { const u = Math.min(n - 0.001, Math.max(0, k * n)), i = Math.floor(u); return { ...at(k, r, turn), y: y[i] + (y[i + 1] - y[i]) * (u - i) } } }
}
/** Somebody climbs over the rim, comes across the map, stops in front of the audience to have a look, and goes on. `guest` is built facing +x. */
export function stopBy(c: Corner, { g, walk, act }: Guest, { from = -62, stop = 0, to = 62, come = 7, stay = 5, pace = 7, swims = false, turn = 0.8, cues }: { from?: number; stop?: number; to?: number; come?: number; stay?: number; pace?: number; /** Is as happy on water as on land. */ swims?: boolean; /** How far it turns to the audience, 1 is all the way. */ turn?: number; cues?: Pause['cues'] } = {}): Pause {
  const mid = (stop - from) / (to - from), way = lane(c, from, to, mid, swims), seconds = come * 2 + stay, size = g.scale.x * c.big
  return { seconds, cues, play(t) {
    g.visible = t > 0 && t < seconds
    if (!g.visible) return
    g.scale.setScalar(size)
    const k = mid * part(t, 0, come) + (1 - mid) * part(t, come + stay, seconds), p = way.at(k), next = way.at(k + 0.01), last = way.at(k - 0.01)
    const over = 1 - Math.min(ramp(t, 0, 0.9), 1 - ramp(t, seconds - 0.9, seconds)), look = turn * hold(t, come - 0.4, come + 0.4, come + stay - 0.4, come + stay + 0.4)
    g.position.set(p.x, p.y - 1.6 * size * over * over, p.z)
    const ahead = Math.atan2(-(next.z - last.z), next.x - last.x), off = Math.atan2(Math.sin(p.a - Math.PI / 2 - ahead), Math.cos(p.a - Math.PI / 2 - ahead))
    g.rotation.set(0, ahead + off * look, 0)
    walk?.(((k * way.long) / size) * pace)
    act?.(t - come, part(t, come, come + stay))
  } }
}
/** The first dry ground from the rim inwards, `turn` degrees from the front. */
export function ashore(c: Corner, turn: number): P3 {
  const a = (c.front + turn) * RAD, at = (r: number): P3 => { const x = Math.sin(a) * r, z = Math.cos(a) * r; return [x, c.top(x, z), z] }
  for (let deep = 0.9; deep > 0.2; deep -= 0.04) { const p = at(c.reach * deep); if (!c.wet(p[0], p[2])) return p }
  return at(c.reach * 0.9)
}
/** A dry and level spot for somebody to stand, as near to the audience as possible. */
export function plot(c: Corner, wide = 0.3): P3 {
  let best: P3 = [0, c.top(0, 0), 0], score = -Infinity
  for (const deep of [0.9, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3, 0.2]) for (let i = -4; i <= 4; i++) {
    const a = (c.front + i * 11) * RAD, x = Math.sin(a) * c.reach * deep, z = Math.cos(a) * c.reach * deep, y = c.top(x, z)
    const k = deep - Math.abs(i) * 0.03 - (c.wet(x, z) ? 2 : 0) - (c.seen(x, y + 0.4 * c.big, z) ? 0 : 3) - 2 * Math.max(...[[wide, 0], [-wide, 0], [0, wide], [0, -wide]].map(([u, v]) => Math.abs(c.top(x + u * c.big, z + v * c.big) - y)))
    if (k > score) { score = k; best = [x, y, z] }
  }
  return best
}
/** Comes flying, sits down on the best roof or tree there is, and flies on. */
export function perch(c: Corner, g: T.Object3D, pose: (t: number, standing: number) => void, { spot = lookout(c), up = 0, ...way }: Parameters<typeof visitor>[3] & { spot?: P3; up?: number; cues?: Pause['cues'] } = {}): Pause {
  const fly = visitor(c, g, [spot[0], spot[1] + up, spot[2]], way), seconds = way?.seconds ?? 18
  return { seconds, cues: way?.cues, play(t) { pose(t, fly(t)) } }
}
/** Something high up that the audience can see: a ridge, a tower, a treetop. */
export function lookout(c: Corner, { least = 0.5, most = 2.6 } = {}): P3 {
  const a = (c.front * Math.PI) / 180, n = 13
  let best: P3 = [0, c.top(0, 0), 0], score = -Infinity
  for (let i = 0; i < n * n; i++) {
    const u = ((i % n) / (n - 1) - 0.5) * 1.1 * c.reach, v = (Math.floor(i / n) / (n - 1) - 0.3) * 1.1 * c.reach // right, and towards the audience
    if (Math.hypot(u, v) > c.reach * 0.75) continue
    const x = u * Math.cos(a) + v * Math.sin(a), z = -u * Math.sin(a) + v * Math.cos(a), y = c.top(x, z), k = (y > most || y < least ? -5 : y) + (v / c.reach) * 1.4 - Math.abs(u / c.reach) * 0.8
    if (k > score) { score = k; best = [x, y, z] }
  }
  return best
}
/** Where the lit windows are, or whatever else has one certain paint, for lights of another kind. Call it from `build`, before everything is melted together. */
export function windows(c: Corner, most = 24, paint: T.Material = c.kit.window): P3[] {
  const all: P3[] = [], v = new T.Vector3()
  c.root.traverseVisible((o) => { if (o instanceof T.Mesh && o.material === paint) all.push(o.getWorldPosition(v).toArray()) })
  return all.filter((_, i) => i % Math.ceil(all.length / most) === 0)
}
/** Small hops on the spot, for whoever is happy to be here. */
export const hops = (t: number, n: number, seconds = 0.45) => (t < 0 || t > n * seconds ? 0 : hop(t % seconds, 0, seconds))
export { TAU }
