// The real ground of Troms: how it is cut out and turned, what is levelled for the sights and the houses, and whose it is.
import * as T from 'three'
import { known as answered } from '@/engine/answers'
import { readBorder } from '@/engine/border'
import { dice, lerp, ramp } from '@/engine/ease'
import type { Kit, P2, Paint } from '@/engine/kit'
import { strait } from '@/engine/lane'
import { readRelief, type ReliefData, type ReliefLook } from '@/engine/relief'
import border from './border.json'
import data from './relief.json'

/** The island is an oval, long from left to right. The map is turned: south-south-east is away from us, and we stand on the open sea. */
export const R = 26, SQUEEZE = 0.72, LEAN = Math.PI / 2, AWAY = 150
const LOOK: ReliefLook = { perKm: 0.155, rise: 1.3, rim: R - 0.05, squeeze: SQUEEZE, turn: LEAN, center: [69.17, 19.06], away: AWAY, soft: 0, bank: 0.1, slope: 1.2 }
const read = (shape?: ReliefLook['shape']) => readRelief(data as ReliefData, { ...LOOK, shape }), raw = read()
/** Where things stand. Most of them need level ground, which the real map does not offer: [latitude, longitude, how wide, how high]. */
export const SITES = {
  airbase: [69.07, 18.42, 1.35, 0.26], church: [68.8222, 16.5647, 1.3, 0.2], salmon: [68.985, 18.98, 1.15, 0.34], cairn: [69.03, 20.52, 1.2, 0.75], mollis: [69.36, 21.83, 1.5, 0.42],
  horse: [69.575, 20.2, 1, 0.2], riddu: [69.45, 20.6, 1.08, 0.24], lake: [69.7, 20.12, 0.95, 0.42], settlers: [68.84, 18.3, 0.9, 0.4], goats: [70.0, 19.88, 0.95, 0.2], griffin: [69.0, 16.56, 0.72, 0.24],
} as const satisfies Record<string, readonly [number, number, number, number]>
/** Under the models of the pages in here: Tromsø on a level shore, Senja's mountain in a bay of its own. */
const DOORS = [[69.65, 18.956, 0.8, 0.12, 0.35], [69.43, 17.25, 0.72, -0.06, 0.4]] as const
const LAWNS = [...Object.values(SITES).map((s) => [...s, 0.5] as const), ...DOORS].map(([a, b, r, y, soft]) => { const [x, z] = raw.at(a, b); return { x, z, r, y, soft } })
const spot = (id: keyof typeof SITES) => raw.at(SITES[id][0], SITES[id][1])

/** The way into the valley with the other accent: [x, z], seen from the farm. The hills make room for a family with a cow. */
export const TREK: P2[] = [[-2.15, 1.05], [-1.6, 0.82], [-1.0, 0.46], [-0.4, 0.37], [0.7, 0.37]]
/** Specks of a few triangles in the sea, which would look like litter: x, z, how wide. */
const SPECKS = [[16.62, 0.82, 0.3], [-10.6, 7.19, 0.3], [0.39, 11.41, 0.3], [18.95, 4.69, 0.5]]

/** A river is a line with a height of its own, and falls all the way. It widens where it meets a waterfall or the sea: [x, z, water level, width]. */
type Bend = readonly [x: number, z: number, y: number, wide: number]
const along = (from: P2, bends: Bend[]): Bend[] => bends.map(([x, z, y, w]) => [from[0] + x, from[1] + z, y, w]), [sx, sz] = spot('salmon'), [mx, mz] = spot('mollis')
const down = (path: [number, number][], last: Bend[], from: number, wide: number): Bend[] => { const p = path.map(([a, b]) => raw.at(a, b)); return [...p.map(([x, z], i): Bend => [x, z, lerp(from, 0.06, (i + 0.6) / p.length), wide]), ...last] }
export const RIVERS: Bend[][] = [
  // Målselva, above the falls and below them. Reisa, from under Mollisfossen, and the brook on the plateau above it.
  along([sx, sz], [[0.1, -3, 1.2, 0.02], [0.42, -2.4, 1.06, 0.18], [0.36, -1.8, 0.95, 0.26], [0.05, -1.1, 0.875, 0.46], [-0.13, -0.5, 0.862, 0.62]]),
  [...along([sx, sz], [[0.13, 0.9, 0.35, 1.08], [0.2, 1.22, 0.345, 0.86]]), ...down([[69.055, 18.84], [69.085, 18.77], [69.12, 18.7], [69.17, 18.6]], [[2.3, 2.45, 0.08, 0.28], [1.6, 3.0, 0.05, 0.32], [1.1, 3.42, -0.01, 0.5], [0.94, 3.95, -0.06, 0.5], [1.0, 4.7, -0.12, 0.5]], 0.32, 0.26)],
  along([mx, mz], [[0.3, -3.1, 2.2, 0.02], [0.06, -2.1, 2, 0.12], [0, -1.24, 1.93, 0.12]]),
  [...along([mx, mz], [[0.0, 0.5, 0.45, 0.3], [0.14, 0.95, 0.44, 0.36]]), ...down([[69.45, 21.55], [69.55, 21.3], [69.65, 21.15]], [[-15.68, 2.9, 0.06, 0.3], [-15.6, 3.5, 0, 0.42], [-15.66, 3.95, -0.1, 0.6]], 0.36, 0.26)],
]
export interface Flow { x: number; z: number; y: number; w: number; dx: number; dz: number }
export const flows: Flow[][] = RIVERS.map((bends) => {
  const c = new T.CatmullRomCurve3(bends.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal'), n = (bends.length - 1) * 12
  return Array.from({ length: n + 1 }, (_, i) => { const v = c.getPoint(i / n), t = c.getTangent(i / n), k = Math.min(bends.length - 2, Math.floor(i / 12)), u = i / 12 - k, a = bends[k], b = bends[k + 1]; return { x: v.x, z: v.z, y: lerp(a[2], b[2], u), w: lerp(a[3], b[3], ramp(u, 0, 1)), dx: t.x, dz: t.z } })
})
const beds = flows.flat()
/** Units to the bank of the nearest river: below zero is in it. */
export const bank = (x: number, z: number) => { let d = 9; for (const f of beds) if (Math.abs(f.x - x) < d + 1 && Math.abs(f.z - z) < d + 1) d = Math.min(d, Math.hypot(f.x - x, f.z - z) - f.w / 2); return d }
const [tx, tz] = spot('settlers'), track = new T.CatmullRomCurve3(TREK.map(([x, z]) => new T.Vector3(tx + x, 0, tz + z))).getSpacedPoints(40)

/** Too narrow for this map, but this is the way of the coastal ship: inside Senja, inside Andøya, and round both sides of the island of Tromsø, and through Kågsundet (https://no.wikipedia.org/wiki/K%C3%A5gsundet). */
const SOUNDS = [strait([[8.3, 4.1], [7, 4], [5.7, 4.25], [4.7, 5.1], [3.6, 6], [3, 6.7], [2.6, 7.6]]), strait([[18.3, 7.4], [19.1, 7.6], [20.2, 7.45], [21.2, 7.3], [22.2, 7.5]]),
  strait([[1.2, 6.9], [1.09, 6.14], [0.87, 5.33], [0.24, 4.88], [-0.6, 4.79], [-1.45, 4.82], [-2.04, 5.29], [-2.36, 6.1], [-2.65, 6.9], [-2.72, 7.6], [-3.15, 8.25], [-3.95, 8.6], [-5.4, 8.65], [-6.6, 8.5]], 0.26),
  strait([[-2.5, 6.1], [-3.4, 6.22], [-4.5, 6.4], [-5.3, 6.95], [-5.75, 7.75], [-6.5, 8.45], [-7.6, 8.5], [-8.5, 8.15], [-9.1, 7.6]], 0.28), strait([[-14.7, 7.7], [-15.6, 7.75], [-16.5, 7.6], [-17.3, 7.45], [-18.1, 7.4]], 0.26), strait([[-20.5, 9.35], [-21.4, 9.47], [-22.19, 8.89], [-22.7, 8.5]], 0.26)]
const shape = (y: number, x: number, z: number) => {
  if (y > 0 && SPECKS.some(([a, b, r]) => Math.hypot(x - a, z - b) < r)) return -0.2
  for (const l of LAWNS) { const d = Math.hypot(x - l.x, z - l.z); if (d < l.r + l.soft) y = lerp(y, l.y, 1 - ramp(d, l.r, l.r + l.soft)) }
  if (Math.abs(x - tx + 0.8) < 2.4 && Math.abs(z - tz - 0.6) < 1.6) { let d = 9; for (const p of track) d = Math.min(d, Math.hypot(p.x - x, p.z - z)); y = lerp(y, SITES.settlers[3], 1 - ramp(d, 0.3, 0.7)) }
  // The plateau that Mollisfossen comes down from, round the back and the sides of its canyon.
  const cx = (x - mx) / 0.88, cz = (z - mz) / 0.88; if (Math.abs(cx) < 3.4 && cz < 1.6 && cz > -4) { const u = Math.abs(cx) / 1.42, front = u < 1 ? -0.64 + 0.5 * u * u : -0.14 + (u - 1) * 1.6, up = ramp(front - cz, 0.14, 0.45) * (1 - ramp(Math.abs(cx), 1.7, 3.3)) * (1 - ramp(-cz, 2.4, 4)); y = lerp(y, Math.max(y, 1.84), up) }
  let best = 9, level = 0, low = 9; for (const f of beds) { if (Math.abs(f.x - x) > 1.5 || Math.abs(f.z - z) > 1.5) continue; const d = Math.hypot(f.x - x, f.z - z) - f.w / 2; if (d < 0.1) low = Math.min(low, f.y); if (d < best) { best = d; level = f.y } }
  level = Math.min(level, low)
  if (best < 0.8) y = lerp(y, level - 0.045, 1 - ramp(best, 0.2, 0.75))
  // The river above Målselvfossen stops where the steps begin.
  if (Math.abs(x - sx) < 1.15 && Math.abs(z - sz) < 1) y = lerp(y, Math.min(y, SITES.salmon[3]), ramp(z - sz, -0.62, -0.42) * (1 - ramp(Math.abs(x - sx), 0.95, 1.15)))
  return SOUNDS.reduce((v, open) => open(v, x, z), y)
}
const first = read(shape), sites = LAWNS.map(({ x, z, r }) => [x, z, r + 0.4])

/** Asked a hundred thousand times, so the answers are kept, for squares of 0.26. */
const known = (f: (x: number, z: number) => boolean) => { const seen = new Map<number, boolean>(); return answered((x: number, z: number) => { const u = Math.round(x / 0.26), v = Math.round(z / 0.26), key = u * 4096 + v; let yes = seen.get(key); if (yes === undefined) seen.set(key, (yes = f(u * 0.26, v * 0.26))); return yes }) }
const mine = known(readBorder(border, first).own)
/**
 * Whose ground it is. The border is drawn in the sea, a little roughly: a shore that sticks out over it is still ours, and so is the
 * level ground at the sites. The islands in the right-hand corner are Vesterålen, down to the last headland.
 */
export const own = known((x, z) => {
  if ((x > 13.4 && z > 6.4) || (x > 23.3 && z < -3.4)) return false
  if (mine(x, z) || sites.some(([a, b, r]) => Math.hypot(x - a, z - b) < r)) return true
  let yes = 0, all = 0
  for (const r of [0.5, 0.9, 1.4]) for (let i = 0; i < 8; i++) { const u = x + r * Math.cos(i * 0.785 + r), v = z + r * Math.sin(i * 0.785 + r); if (first.height(u, v) > 0.02) { all++; if (mine(u, v)) yes++ } }
  return yes > all * 0.62
})

/** Harstad, Finnsnes, Sørreisa, Setermoen, Målselv, Sommarøy, Lyngseidet, Olderdalen, Skibotn, Storslett, Skjervøy, Hansnes, Burfjord, Bjarkøy …: [latitude, longitude, houses]. */
const VILLAGES = [[68.798, 16.52, 12], [69.23, 18.0, 9], [69.147, 18.155, 4], [68.86, 18.35, 5], [69.17, 18.52, 4], [69.63, 18.02, 3], [69.575, 20.25, 5], [69.605, 20.53, 3], [69.39, 20.27, 5], [69.77, 21.02, 7], [70.03, 20.97, 7], [69.97, 19.63, 4], [69.93, 22.05, 4], [69.0, 16.6, 3], [68.99, 18.9, 2], [68.77, 16.18, 4], [68.68, 17.0, 3], [68.87, 17.85, 3], [69.85, 20.2, 2], [69.53, 19.2, 3], [69.35, 19.2, 3], [70.13, 19.9, 2], [69.24, 19.9, 3], [70.2, 21.5, 2], [68.62, 17.55, 3], [69.45, 20.9, 2]] as const
const taken: [x: number, z: number, r: number][] = LAWNS.map((l, i) => [l.x, l.z, l.r + (i < 11 ? 0.12 : 0.3)]); { const [gx, gz] = spot('griffin'); taken.push([sx + 0.6, sz + 1.6, 0.5], [gx, gz - 1, 0.5]) } // nothing in front of the man who fishes, or behind the griffin
/** Room for something `r` wide? */
export const free = (x: number, z: number, r: number) => first.out(x, z) < R - 0.8 && bank(x, z) > r + 0.08 && track.every((p) => Math.hypot(p.x - x, p.z - z) > 0.3 + r) && taken.every(([a, b, c]) => Math.hypot(x - a, z - b) > c + r)
export const take = (x: number, z: number, r: number) => void taken.push([x, z, r])
export interface Home { x: number; z: number; turn: number; i: number; lon: number }
export const HOUSE = { w: 0.24, d: 0.3, h: 0.22 }
export const homes: Home[] = VILLAGES.flatMap(([lat, lon, n]) => {
  const [x, z] = raw.at(lat, lon), list: Home[] = []
  for (let i = 0; i < 230 && list.length < n; i++) {
    const a = i * 2.4, d = 0.17 * Math.sqrt(i * 1.6), u = x + Math.cos(a) * d, v = z + Math.sin(a) * d
    if (!first.level(u, v, 0.2, 0.15) || first.height(u, v) > 0.5 || !own(u, v) || !free(u, v, 0.27)) continue
    list.push({ x: u, z: v, turn: 0.5 * (dice(i, n) - 0.5) + (dice(i, lat) > 0.6 ? Math.PI / 2 : 0), i, lon }); take(u, v, 0.27)
  }
  return list
})
const settled = taken.length
/** Every visit builds the map anew, and what stood there last time takes no room. */
export const vacate = () => void (taken.length = settled)
/** The land with all of that in it, and a small level plot for every house. */
const plots = homes.map((h) => ({ x: h.x, z: h.z, y: Math.max(0.1, first.height(h.x, h.z)) }))
export const land = read((y, x, z) => { y = shape(y, x, z); for (const p of plots) { const d = Math.hypot(x - p.x, z - p.z); if (d < 0.52) y = lerp(y, p.y, 1 - ramp(d, 0.26, 0.52)) } return y })

/** The ground as it is drawn, in big triangles: a little above or below `height`. 0 where there is only sea. */
export function surface(mesh: T.Mesh) {
  const a = mesh.geometry.attributes.position.array, C = 0.3, W = 200, bins: number[][] = Array.from({ length: W * W }), at = (v: number) => Math.floor(v / C) + W / 2
  for (let i = 0; i < a.length; i += 9) for (let u = at(Math.min(a[i], a[i + 3], a[i + 6])); u <= at(Math.max(a[i], a[i + 3], a[i + 6])); u++) for (let v = at(Math.min(a[i + 2], a[i + 5], a[i + 8])); v <= at(Math.max(a[i + 2], a[i + 5], a[i + 8])); v++) (bins[u * W + v] ??= []).push(i)
  return (x: number, z: number) => {
    for (const i of bins[at(x) * W + at(z)] ?? []) { const ax = a[i], az = a[i + 2], bx = a[i + 3], bz = a[i + 5], cx = a[i + 6], cz = a[i + 8], d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz), u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d, v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d; if (u > -1e-4 && v > -1e-4 && u + v < 1.0001) return Math.max(0, u * a[i + 1] + v * a[i + 4] + (1 - u - v) * a[i + 7]) }
    return 0
  }
}

/** The water of a river, between the banks that `land` has cut for it. */
export function river(kit: Kit, root: T.Object3D, flow: Flow[], paint: Paint) {
  const pos: number[] = [], ix: number[] = []
  flow.forEach((f, i) => { for (const s of [-1, 1]) pos.push(f.x - (s * f.dz * f.w) / 2, f.y, f.z + (s * f.dx * f.w) / 2); if (i) { const k = i * 2 - 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2) } })
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals()
  const m = kit.mesh(root, g, paint); m.name = 'river'; return m
}
