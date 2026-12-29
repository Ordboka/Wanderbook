// The real ground around the Geirangerfjord, with a little help: the fjord is wide enough for boats that can be seen,
// the ledges are wide enough for farms, and the walls by the Seven Sisters are as high as they feel.
import * as T from 'three'
import { readRelief, type ReliefData } from '@/engine/relief'
import { lerp, part, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import data from './relief.json'

export const R = 21.7
const look = { perKm: 1.7, rise: 2.2, rim: R - 0.05, slope: 0.55, center: [62.098, 7.09] as [number, number] }
/** Real places. Knows nothing about `shape`, so that `shape` can use it. */
export const at = readRelief(data as ReliefData, look).at

/** The middle of the fjord, from the bend by Blomberg to the quay in Geiranger: the route of the ferry. */
export const fairway: P2[] = [[62.088, 7.026], [62.0889, 7.0471], [62.0925, 7.0705], [62.0951, 7.0776], [62.1037, 7.0973], [62.1117, 7.1111], [62.1161, 7.119], [62.1195, 7.1285], [62.1207, 7.1393], [62.1195, 7.1515], [62.1151, 7.1696], [62.1121, 7.1794], [62.1068, 7.193], [62.104, 7.2005]].map(([a, b]) => at(a, b))
/** How far a spot is from the line through `pts`, and how far along it is (0 to the number of stretches). */
export function along(pts: P2[], x: number, z: number) {
  let best = Infinity, k = 0
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = pts[i - 1], [c, d] = pts[i], s = Math.min(1, Math.max(0, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))), r = Math.hypot(x - lerp(a, c, s), z - lerp(b, d, s))
    if (r < best) { best = r; k = i - 1 + s }
  }
  return [best, k] as const
}
const spot = (lat: number, lon: number, dx = 0, dz = 0): P2 => { const [x, z] = at(lat, lon); return [x + dx, z + dz] }
/** Shelves on the wall: middle, height, and how far they are flat. */
export const skage = { at: spot(62.1102, 7.1211, 0.6, 0.45), y: 1.75, r: 0.8 }, knivs = { at: spot(62.1115, 7.099, -0.14, -1.43), y: 1.7, r: 0.72 }, blom = { at: spot(62.0817, 7.0359, 0.05, 0.3), y: 1.35, r: 0.85 }
/** The village, spread out from the quay to the hotel on the hill. */
export const village: P2 = [11.35, 0.55], VY = 0.2
/** The slope with the hairpins: from the shore at Grande up to Ørnesvingen. */
export const eagle = { foot: spot(62.1165, 7.1836, 0.16, -0.32), top: spot(62.1275, 7.166, -0.25, -0.35), y: 2.15, half: 0.95 }
export const summit = spot(62.0479, 7.2713), hellesylt = spot(62.0866, 6.8652)

/** Storseterfossen: the river runs out over an edge, 1.2 high. */
export const stor = { at: [13.1, -1.6] as P2, y: 1.12, high: 1.2 }

// ---------- the fjord wall, measured from its middle ----------
// s runs along the fjord towards Geiranger, d across it: positive to the Suitor's side, negative to the Sisters'.
export const T1: P2 = [0.63, -0.78], N1: P2 = [0.78, 0.63], O1 = fairway[4], HS = 0.43
export const P = (s: number, d = 0): P2 => [O1[0] + T1[0] * s + N1[0] * d, O1[1] + T1[1] * s + N1[1] * d]

/** The mountains, the ledges and the flat places. */
function sites(y: number, x: number, z: number) {
  if (y <= 0) return y
  const near = 1 - ramp(Math.hypot(x - 1.1, z + 1.2), 2, 5), across = (x - O1[0]) * N1[0] + (z - O1[1]) * N1[1], down = (x - O1[0]) * T1[0] + (z - O1[1]) * T1[1]
  y *= 1 + (across > 0 ? -0.2 : 0.35) * near // taller behind the Sisters, lower where it would hide them
  if (across > 0) y = Math.max(y, 1.25 * ramp(across, 0.95, 1.65) * (1 - ramp(Math.abs(down - HS), 0.3, 0.9)) * (1 - ramp(across, 1.9, 2.6))) // the Suitor falls, he does not stroll
  y = lerp(y, VY + 0.1 * ramp(Math.hypot(x - village[0], z - village[1]), 0.8, 2.6), 1 - ramp(Math.hypot((x - village[0]) / 2.05, (z - village[1]) / 1.8), 1, 1.5))
  for (const s of [skage, knivs, blom]) y = lerp(y, s.y, 1 - ramp(Math.hypot(x - s.at[0], z - s.at[1]), s.r, s.r + 0.6))
  const { foot: [a, b], top: [c, e] } = eagle, l = Math.hypot(c - a, e - b), u = ((x - a) * (c - a) + (z - b) * (e - b)) / l, v = ((x - a) * (e - b) - (z - b) * (c - a)) / l
  y = lerp(y, 0.16 + (eagle.y - 0.16) * part(u, 0, l), (1 - ramp(Math.abs(v), eagle.half, eagle.half + 0.8)) * ramp(u, -0.5, 0) * (1 - ramp(u, l + 0.5, l + 1.3)))
  y = lerp(y, 3.35, 1 - ramp(Math.hypot(x - summit[0], z - summit[1]), 0.75, 1.5)) // room for the platform and a coach
  const sx = x - stor.at[0], sz = z - stor.at[1]
  y = lerp(y, stor.y + stor.high * (1 - ramp(sz, -0.42, -0.2)), (1 - ramp(Math.abs(sx), 1, sx < 0 ? 1.5 : 1.8)) * ramp(sz, -1.5, -0.8) * (1 - ramp(sz, 0.55, 1.1)))
  // The flat bit at Hellesylt, and the step in the valley that the river falls over.
  const hx = x - hellesylt[0], hz = z - hellesylt[1] + 0.15
  y = Math.min(y, lerp(0.16, 9, ramp(Math.hypot(hx / 1.2, hz - 0.65), 1.7, 7)))
  return lerp(y, 0.9, (1 - ramp(Math.abs(hz), 0.5, 0.95)) * (1 - ramp(hx, -0.62, -0.3)))
}
/** The last word belongs to the fjord. */
function fjord(y: number, x: number, z: number) {
  const [d, k] = along(fairway, x, z), wide = 0.95 + 0.1 * ramp(k, 11, 13)
  return d < wide ? -0.35 : lerp(Math.min(y, 0.14), y, y > 0 ? ramp(d, wide, wide + 0.4) : 1)
}
const raw = readRelief(data as ReliefData, { ...look, shape: (y, x, z) => fjord(sites(y, x, z), x, z) }).height

// ---------- roads and rivers ----------
const EL = Math.hypot(eagle.top[0] - eagle.foot[0], eagle.top[1] - eagle.foot[1]), eu: P2 = [(eagle.top[0] - eagle.foot[0]) / EL, (eagle.top[1] - eagle.foot[1]) / EL]
/** On the slope of the Eagle Road: `u` up, `v` across, towards the fjord. */
const hill = (u: number, v: number): P2 => [eagle.foot[0] + eu[0] * u + eu[1] * v, eagle.foot[1] + eu[1] * u - eu[0] * v]
const bends = Array.from({ length: 11 }, (_, i) => { const u = 0.3 + (i * (EL - 0.35)) / 10; let v = i % 2 ? -0.74 : 0.74; while (v > 0.1 && Math.min(raw(...hill(u, v + 0.16)), raw(...hill(u - 0.08, v + 0.1))) < 0.15) v -= 0.02; return { u, v } }) // no bend hangs out over the fjord
export const slope = { hill, bends, EL, eu }
const real = (list: P2[]) => list.map(([a, b]) => at(a, b))
/** From the quay to the top of Dalsnibba. */
export const r63: P2[] = [[11.2, -0.55], [11.45, 0], [12.05, 0.55], [12.38, 1.2], [12.22, 1.9], [12.2, 2.5], ...real([[62.0809, 7.2301], [62.077, 7.2386], [62.0723, 7.249], [62.0693, 7.2585], [62.0622, 7.2616], [62.0575, 7.2579], [62.0533, 7.2516], [62.046, 7.2535], [62.0366, 7.2584], [62.0325, 7.2665]]), [16.35, 12.1], [16.6, 11.2], [16.45, 10.35]]
const toGrande: P2[] = [[11.2, -0.55], [11.15, -1.05], [10.98, -1.62], [10.62, -2.13], [9.96, -2.66], [9.32, -3.2], [8.78, -3.62]]
export const orn: P2[] = [...toGrande, hill(0.12, -0.2), ...bends.flatMap(({ u, v }) => [hill(u - 0.07, v * 0.8), hill(u, v), hill(u + 0.07, v * 0.8)]), hill(EL + 0.25, -0.2), hill(EL + 0.75, -0.5), hill(EL + 1.3, -0.75)]
/** Down Flydalen, past the hotel and into the fjord. */
export const river: P2[] = [[13.75, 7.35], ...real([[62.064, 7.244], [62.071, 7.239]]), [12.7, 4.35], [11.95, 3.65], [11.55, 3.1], [11.05, 2.82], [10.35, 2.7], [9.92, 2.15], [9.96, 1.4], [9.98, 0.6], [9.97, -0.1], [9.97, -0.32]]
/** From the pool under Storseterfossen. */
export const brook: P2[] = [[13.1, -1.2], [12.95, -0.8], [12.55, -0.56], [11.9, -0.5], [11.3, -0.44], [10.9, -0.5], [10.6, -0.62]]

type Bed = { pts: P2[]; ys: number[]; w: number; soft: number; box: [number, number, number, number] }
/** The ground is levelled across a road, and a river only runs down. */
function bed(line: P2[], w: number, soft: number, { falls = false, calm = 0.5, level = Infinity } = {}): Bed {
  const curve = new T.CatmullRomCurve3(line.map(([a, b]) => new T.Vector3(a, 0, b))), n = Math.ceil(curve.getLength() / 0.16), pts = curve.getSpacedPoints(n).map(({ x, z }): P2 => [x, z]), reach = Math.round(calm / 0.16)
  let ys = pts.map(([x, z]) => Math.max(0.12, Math.min(level, raw(x, z))))
  for (let k = 0; k < 2; k++) ys = ys.map((_, i) => { let sum = 0, m = 0; for (let j = Math.max(0, i - reach); j <= Math.min(n, i + reach); j++) { sum += ys[j]; m++ } return sum / m })
  if (falls) ys.forEach((y, i) => { if (i) ys[i] = Math.min(y, ys[i - 1]) })
  const xs = pts.map((p) => p[0]), zs = pts.map((p) => p[1]), far = w + soft
  return { pts, ys, w, soft, box: [Math.min(...xs) - far, Math.max(...xs) + far, Math.min(...zs) - far, Math.max(...zs) + far] }
}
const beds = [bed(toGrande, 0.14, 0.3, { level: VY }), bed(r63, 0.16, 0.4), bed(river, 0.13, 0.35, { falls: true }), bed(brook, 0.08, 0.25, { falls: true, calm: 0.2 })]

// ---------- places for houses ----------
/** Summer farms, two houses each. */
export const farms: P2[] = [...real([[62.1002, 7.1275], [62.0934, 7.1186]]), [10.55, 3.95], ...real([[62.1316, 7.1932], [62.0424, 7.0966], [62.0483, 7.0001], [62.1123, 7.2602]])]
export const FARM = 0.64
/** Everything that stands on a slope gets a level plot: x, z, half its width, and if it matters how high. */
const plots = ([...farms.flatMap(([x, z]) => [[x, z, 0.26], [x + FARM, z, 0.22]]), [12.98, 0.5, 0.3], [13.08, 1.2, 0.3], [12.95, 1.9, 0.3], [12.82, 2.62, 0.3, 0.75], [11.68, -1, 0.42, VY], [9.25, 0.45, 0.52, 0.21], [9.55, 1.15, 0.36, 0.21], [-19.68, 0.6, 0.32], [-20.45, 0.42, 0.3], [-7.17, -14.44, 0.32], [-6.75, -15, 0.32]] as [number, number, number, number?][]).map(([x, z, r, y = Math.max(0.16, raw(x, z))]) => ({ x, z, r, y }))
/** High up: tarns that thaw in June. */
export const tarns = ([[62.0775, 7.115, 0.42], [62.1385, 7.09, 0.5], [62.1305, 7.225, 0.36], [62.064, 7.06, 0.4], [62.148, 7.03, 0.34]] as [number, number, number][]).map(([lat, lon, w]) => { const [x, z] = at(lat, lon), hs = Array.from({ length: 12 }, (_, i) => raw(x + w * Math.cos(i), z + w * 0.7 * Math.sin(i))).sort((a, b) => a - b); return { x, z, w, y: hs[4], flat: hs[11] - hs[0] < 0.55 } }).filter((p) => p.flat)

function shape(y: number, x: number, z: number) {
  y = sites(y, x, z)
  if (y > 0) {
    for (const { pts, ys, w, soft, box } of beds) if (x > box[0] && x < box[1] && z > box[2] && z < box[3]) {
      const [d, k] = along(pts, x, z); if (d > w + soft) continue
      const i = Math.min(ys.length - 2, Math.floor(k)); y = lerp(lerp(ys[i], ys[i + 1], k - i), y, ramp(d, w, w + soft))
    }
    for (const p of tarns) { const d = Math.hypot(x - p.x, (z - p.z) / 0.7); if (d < p.w * 1.2 + 0.4) y = lerp(p.y, y, ramp(d, p.w * 1.2, p.w * 1.2 + 0.4)) }
    for (const p of plots) { const d = Math.max(Math.abs(x - p.x), Math.abs(z - p.z)); if (d < p.r + 0.3) y = lerp(p.y, y, ramp(d, p.r, p.r + 0.3)) }
  }
  return fjord(y, x, z)
}
export const land = readRelief(data as ReliefData, { ...look, shape })
export const height = land.height
/** From the middle of the fjord towards the wall: how far out the shore is. */
export function shore([x, z]: P2, [dx, dz]: P2) { let d = 0; while (d < 6 && height(x + dx * d, z + dz * d) <= 0) d += 0.03; return d }
/** The ground as it is drawn, in flat triangles. On a wall that is not quite `height`, and what lies on the rock has to know. */
export function skin(ground: T.Mesh) {
  const p = ground.geometry.attributes.position.array, CELL = 0.3, n = Math.ceil((R * 2) / CELL) + 2, head = new Int32Array(n * n).fill(-1), next = new Int32Array(p.length / 9), cell = (v: number) => Math.floor((v + R) / CELL) + 1
  for (let t = 0; t < next.length; t++) { const i = t * 9, k = cell((p[i] + p[i + 3] + p[i + 6]) / 3) * n + cell((p[i + 2] + p[i + 5] + p[i + 8]) / 3); next[t] = head[k]; head[k] = t }
  return (x: number, z: number) => {
    const a = cell(x), b = cell(z); let best = -0.35
    for (let u = a - 1; u <= a + 1; u++) for (let v = b - 1; v <= b + 1; v++) for (let t = head[u * n + v] ?? -1; t >= 0; t = next[t]) {
      const i = t * 9, ax = p[i], az = p[i + 2], bx = p[i + 3], bz = p[i + 5], cx = p[i + 6], cz = p[i + 8], d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz), e = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d, f = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d
      if (e > -1e-4 && f > -1e-4 && e + f < 1.0001) best = Math.max(best, e * p[i + 1] + f * p[i + 4] + (1 - e - f) * p[i + 7])
    }
    return best
  }
}
