// The ground of Kongsberg: the river with its falls, the mountain, and beds for streets and rails. All from the real map.
import * as T from 'three'
import type { Kit, P2 } from '@/engine/kit'
import { dice, lerp, ramp } from '@/engine/ease'
import { map } from '@/engine/geo'
import { PROFILE, WALL } from './mountain'
import { chart } from './ways'

/** The town at its real distances, the country around it squeezed. */
export const R = 14.5, at = map({ center: [59.6672, 9.6475], perKm: 11, near: 0.6, far: 0.24 })
/** The Numedalslågen comes from the north, swings round the old town, falls in the middle of it, and leaves to the south. */
export const river = (() => {
  const points: P2[] = [[-4.4, -14.3], [-3, -12], [-1.75, -10.4], [-2.4, -8.4], [-3.75, -6.6], [-3.95, -5.4], [-3.7, -4.4], [-2.95, -3.5], [-1.75, -2], [-0.1, -1.25], [0.93, -0.62], [1.86, -0.12], [2.97, 1.15], [3.25, 2.9], [3, 5.9], [2.1, 7.8], [1.15, 9.6], [0.5, 11.6], [0.8, 14.4]]
  const curve = new T.CatmullRomCurve3(points.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal'); curve.arcLengthDivisions = 600; const dots = curve.getSpacedPoints(330)
  return { curve, dots, off(x: number, z: number) { let d = 1e9; for (const v of dots) d = Math.min(d, (v.x - x) ** 2 + (v.z - z) ** 2); return Math.sqrt(d) } }
})()
/** How far along the river the falls are, how far the lower town lies above the rim, and how far the river falls. */
export const DROP = (() => { let k = 0, best = 9; river.dots.forEach((v, i) => { const d = Math.hypot(v.x - 1.86, v.z + 0.12); if (d < best) { best = d; k = i / 330 } }); return k })(), LIFT = 0.45, HIGH = 0.62
const fall = river.curve.getPointAt(DROP), flow = river.curve.getTangentAt(DROP)
export const FALLS: P2 = [fall.x, fall.z], FLOW: P2 = [flow.x, flow.z]
/** Before or after the falls, and how far the drop is spread out: near the river it is sudden, in the streets nobody notices. */
export const drop = (x: number, z: number, off: number) => { const q = (x - FALLS[0]) * FLOW[0] + (z - FALLS[1]) * FLOW[1], w = 0.22 + 1.5 * Math.max(0, off - 0.75); return LIFT + HIGH * (1 - ramp(q, -w, w)) }
/** In the mountain's own direction: along the cut, and out from it. */
export const own = (x: number, z: number): P2 => { const a = x - WALL.x, b = z - WALL.z, c = Math.cos(WALL.turn), s = Math.sin(WALL.turn); return [a * c - b * s, a * s + b * c] }

/** Level ground for what everybody comes to see. */
export const CHURCH: P2 = [-1.15, 2.2], MINT: P2 = [1.35, 1.42], JUMP: P2 = [-9.1, -6.3], STATION: P2 = [1.5, -5.55]
const FLAT: [spot: P2, r: number][] = [[CHURCH, 1.9], [MINT, 0.8], [JUMP, 2.9], [STATION, 0.75]]
export const level = ([x, z]: P2) => drop(x, z, 2.5)
/** The ground before anybody dug in it. */
function land(x: number, z: number) {
  const off = river.off(x, z), [u, v] = own(x, z), d = Math.hypot(x, z)
  let y = drop(x, z, off)
  y = lerp(LIFT + HIGH, y, Math.max(ramp(Math.abs(u), 5.7, 6.8), ramp(v, 0.9, 2.6)))
  y += 1.5 * ramp(d, 10, 14) * (0.6 + 0.4 * Math.sin(x * 0.9 + z * 0.6)) * ramp(off, 1, 3.5) * lerp(1, ramp(x, 5, 9) * 0.6, ramp(z, 0.5, 4))
  for (const [p, r] of FLAT) y = lerp(level(p), y, ramp(Math.hypot(x - p[0], z - p[1]), r, r + 0.8))
  if (v < -0.75) { let top = 0; for (let i = 1; i < PROFILE.length; i++) { const [a, h] = PROFILE[i - 1], [b, k] = PROFILE[i]; if (u >= a && u <= b) top = lerp(h, k, (u - a) / (b - a)) } if (u < PROFILE[0][0]) top = PROFILE[0][1] * (1 - ramp(PROFILE[0][0] - u, 0, 1.6)); const e = PROFILE[PROFILE.length - 1]; if (u > e[0]) top = e[1] * (1 - ramp(u - e[0], 0, 1.3)); y = Math.max(y, LIFT + HIGH + (top - 0.12) * (1 - 0.72 * ramp(-v, 1.2, 5.5)) + 0.16 * Math.sin(u * 2.3) * Math.sin(v * 2)) }
  return y
}
/** The two old crossings in the middle of town: just above the falls, and at the southern end. */
export const NYBRUA: [P2, P2] = [[0.75, 0.2], [1.52, -1.25]], GAMLEBRUA: [P2, P2] = [[2.22, 5.37], [3.82, 5.6]]
export const mid = ([[a, b], [c, d]]: [P2, P2]): P2 => [(a + c) / 2, (b + d) / 2]
export const ways = chart({
  // From Drammen, under the railway, over the New Bridge, and down through the old town.
  main: { line: [[14.4, 1.9], [11.2, 1.3], [9, 1.2], [7.6, -0.6], [6.3, -2.8], [4.6, -3.5], [3.3, -3.1], [2.3, -2.4], [1.56, -1.33], [0.68, 0.33], [0.5, 0.95], [0.5, 1.9], [0.75, 3.4], [1.2, 4.6], [1.35, 5.3]], lifts: [{ at: [4.6, -3.5], up: -0.3, open: 0.3, slope: 1.5 }, { at: mid(NYBRUA), up: 0.07, open: 0.7, slope: 0.7 }] },
  // Up the valley to Numedal, on the west bank, over the railway.
  north: { line: [[0.56, 0.6], [-0.2, 0.12], [-1, -0.25], [-2.2, -1], [-3.4, -2.4], [-4.55, -3.75], [-5.1, -4.6], [-5.7, -5.7], [-5.6, -8], [-4.7, -10.4], [-6.1, -13.1]], lifts: [{ at: [-5.1, -4.6], up: 0.72, open: 0.42, slope: 1.35, over: true }] },
  east: { line: [[3.3, -3.1], [3.9, -2.1], [4.2, -0.6], [4.35, 1.6], [4.45, 3.6], [4.42, 4.9], [4.2, 5.55], [3.8, 5.6], [3, 5.48], [2.25, 5.37], [1.35, 5.3]], lifts: [{ at: mid(GAMLEBRUA), up: 0.07, open: 0.7, slope: 0.7 }] },
  west: { line: [[-1, -0.25], [-2.3, 0.4], [-2.95, 1.8], [-2.95, 3.6], [-2.1, 4.9], [-0.6, 5.35], [1.35, 5.3]] },
  south: { line: [[-0.6, 5.35], [-0.95, 7.6], [-1.35, 10.4], [-1.3, 14.4]] },
  storgata: { line: [[2.3, -2.4], [2.3, -3.5], [1.75, -4.75]] },
  glabak: { line: [[2.3, -3.2], [1, -2.75], [-0.4, -3.2], [-0.95, -4.5], [-0.2, -5.3], [1.75, -4.75]] },
  eiker: { line: [[6.3, -2.8], [6.8, -4.6], [8.6, -6], [12.9, -6.6]] },
  grend: { line: [[7.6, -0.6], [6.9, 1.6], [7, 4.2], [7.8, 7], [9.6, 10.8]] },
  // The Sørlandet line comes up the east bank, crosses above the town, and leaves along the foot of the mountain.
  rail: { rail: true, line: [[5, 13.6], [4.1, 12.4], [3.5, 10.6], [3.9, 8.7], [5, 7], [5.4, 5.2], [5.3, 3.4], [5.25, 1], [5.2, -1.4], [4.6, -3.5], [3.3, -5], [2, -5.97], [0.7, -6.75], [-0.6, -7.1], [-1.7, -7], [-2.8, -6.55], [-4.45, -5.35], [-5.2, -4.3], [-5.25, -3], [-4.42, -1], [-4.22, 1.5], [-4.45, 4], [-4.2, 6.2], [-4.1, 8.5], [-3.3, 11.5], [-3.2, 14.1]], lifts: [{ at: [4.6, -3.5], up: 0.12, open: 0.36, slope: 3, over: true }, { at: [-5.1, -4.6], up: -0.2, open: 0.6, slope: 2.4 }] },
}, land, (x, z, half) => river.off(x, z) < 0.62 + half * 0.5)
/** Where on its street a bridge begins and ends. Between those the road is straight, so that it lies on the bridge all the way. */
export const deck = (name: string, ends: [P2, P2]) => { const l = ways.way(name).dots, [i, j] = ends.map(([x, z]) => l.reduce((b, d, k) => (Math.hypot(d.x - x, d.z - z) < Math.hypot(l[b].x - x, l[b].z - z) ? k : b), 0)); return { a: l[i], b: l[j], dots: l.slice(Math.min(i, j), Math.max(i, j) + 1) } }
for (const [name, ends] of [['main', NYBRUA], ['east', GAMLEBRUA]] as const) { const { dots } = deck(name, ends), n = dots.length - 1, from = dots[0].y, to = dots[n].y; dots.forEach((d, i) => { d.y = lerp(from, to, i / n); d.open = true }) }
/** The square that the church stands on: half as wide and half as long. */
export const SQUARE = { x: CHURCH[0] - 0.03, z: CHURCH[1], a: 1.42, b: 1.8 }
export const height = (x: number, z: number) => lerp(level(CHURCH) - 0.02, ways.bed(x, z, land(x, z)), ramp(Math.hypot((x - SQUARE.x) / SQUARE.a, (z - SQUARE.z) / SQUARE.b), 1.13, 1.45)) - 0.42 * (1 - ramp(river.off(x, z), 0.42, 0.68))

const GRID = 0.32, N = Math.ceil(R / GRID), corner = (i: number, j: number): P2 => { const x = i * GRID, z = j * GRID, d = Math.hypot(x, z), rim = R - 0.02; return d > rim ? [(x * rim) / d, (z * rim) / d] : [x, z] }
/** The island in flat facets, and the height of the ground as it is drawn. */
export function terrain(kit: Kit, p: T.Object3D, color: (y: number, steep: number, wobble: number, x: number, z: number) => string) {
  const known = new Map<number, number>(), high = (i: number, j: number) => { const k = (i + 500) * 1000 + j + 500; let y = known.get(k); if (y === undefined) known.set(k, (y = height(...corner(i, j)))); return y }
  const pos: number[] = [], col: number[] = [], c = new T.Color(), spot = (i: number, j: number) => { const [x, z] = corner(i, j); return [x, high(i, j), z] }
  for (let i = -N; i < N; i++) for (let j = -N; j < N; j++) {
    const q = [spot(i, j), spot(i + 1, j), spot(i, j + 1), spot(i + 1, j + 1)]; if (Math.hypot((i + 0.5) * GRID, (j + 0.5) * GRID) > R + GRID) continue
    for (const tri of (i + j) % 2 ? [[0, 2, 1], [1, 2, 3]] : [[0, 2, 3], [0, 3, 1]]) {
      const [a, b, d] = tri.map((k) => q[k]), ys = [a[1], b[1], d[1]], x = (a[0] + b[0] + d[0]) / 3, z = (a[2] + b[2] + d[2]) / 3, area = Math.abs((b[0] - a[0]) * (d[2] - a[2]) - (d[0] - a[0]) * (b[2] - a[2])); if (area < 1e-5) continue
      c.set(color((ys[0] + ys[1] + ys[2]) / 3, (Math.max(...ys) - Math.min(...ys)) / GRID, dice(i * 2 + tri[1], j), x, z)); for (const v of [a, b, d]) { pos.push(...v); col.push(c.r, c.g, c.b) }
    }
  }
  // The cut edge, down to the rim of the island.
  for (let i = 0; i < 120; i++) { const v = [i, i + 1].map((k) => { const a = (k / 120) * Math.PI * 2, x = Math.cos(a) * (R - 0.02), z = Math.sin(a) * (R - 0.02); return [x, height(x, z), z] }), [a, b] = v; c.set('#8a6248').multiplyScalar(0.92 + 0.16 * dice(i, 7)); for (const q of [a, b, [a[0], -0.1, a[2]], b, [b[0], -0.1, b[2]], [a[0], -0.1, a[2]]]) { pos.push(...q); col.push(c.r, c.g, c.b) } }
  const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); kit.mesh(p, g, '#ffffff')
  return (x: number, z: number) => { const i = Math.floor(x / GRID), j = Math.floor(z / GRID), u = x / GRID - i, v = z / GRID - j, a = high(i, j), b = high(i + 1, j), d = high(i, j + 1), e = high(i + 1, j + 1); return (i + j) % 2 ? (u + v < 1 ? a + (b - a) * u + (d - a) * v : e + (d - e) * (1 - u) + (b - e) * (1 - v)) : u > v ? a + (b - a) * u + (e - b) * v : a + (e - d) * u + (d - a) * v }
}
