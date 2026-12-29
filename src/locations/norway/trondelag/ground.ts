// The ground of the county map: real heights, turned so that the fjord lies along it, with beds for the roads and level plots for the houses.
import type * as T from 'three'
import { readBorder } from '@/engine/border'
import { dice, lerp, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import { readRelief, type ReliefData, type ReliefLook } from '@/engine/relief'
import border from './border.json'
import data from './relief.json'
import { plan } from './ways'

/** The county runs from south-west to north-east, so the map is turned to lie along it. We look out over it from the Swedish side, towards the sea. */
export const RIM = { r: 27.5, squeeze: 0.66, turn: Math.PI / 2 }, AWAY = -45
/** The long lake Snåsavatnet, which the height map does not know as water. */
export const LAKE: P2[] = [[6.85, -1.02], [7.8, -1.12], [8.8, -1.0], [9.7, -0.5], [10.45, 0.12]], WATER = 0.15
const off = (line: readonly P2[], x: number, z: number) => Math.min(...line.slice(1).map((b, i) => { const a = line[i], dx = b[0] - a[0], dz = b[1] - a[1], k = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0] - k * dx, z - a[1] - k * dz) }))
/** Narrow water that is too fine for the height map: the way in to Levanger, the strait of Skarnsundet, the fjord to Namsos. Half as wide as it is, and its line. */
const SOUNDS: [number, P2[]][] = [[0.17, [[-1.5, -0.3], [-0.9, -0.2], [-0.2, 0.15]]], [0.16, [[1.0, 0.15], [1.08, -0.7], [1.5, -1.6]]], [0.24, [[9.3, -5.5], [9.05, -5.95], [9.35, -6.7], [9.85, -7.4], [9.75, -8.2], [9.95, -9.0], [9.9, -9.9]]], [0.1, [[-3.6, 0.6], [-3.0, 0.82]]]]
/** Specks that would look like litter, and a clear sea round what floats or stands in it: x, z, how wide. */
const SEA: [number, number, number][] = [[13.32, -13.54, 0.3], [17.11, -13.54, 0.3], [9.72, -12.9, 0.3], [9.95, -11.41, 0.3], [-0.22, -9.3, 0.3], [11.2, -11.64, 0.3], [-10.35, -9.93, 0.3], [-20.05, -10.36, 0.4], [-8.6, -6.76, 0.5], [-6.67, -11.73, 0.6], [-10.2, -12.7, 0.75], [-10.77, -13.1, 0.3], [-11.21, -13.32, 0.4], [-7.0, -8.3, 0.9], [16.8, -12.4, 1.55]]

/** `r` is how far the ground is level. */
export interface Yard { x: number; z: number; r: number; y: number }
export interface Home { x: number; z: number; turn: number; i: number; /** Which village, or -1 for a farm. */ village: number }
type Village = readonly [lat: number, lon: number, n: number]

export function ground(sites: readonly (readonly [x: number, z: number, r: number, y?: number])[], pads: readonly (readonly [lat: number, lon: number, r: number, y: number])[], farms: readonly (readonly [x: number, z: number, ...unknown[]])[], villages: readonly Village[], keep: readonly [x: number, z: number, r: number][]) {
  const look: ReliefLook = { perKm: 0.135, rise: 1.15, rim: RIM.r - 0.05, squeeze: RIM.squeeze, turn: RIM.turn, center: [63.75, 11.05], away: AWAY, bank: 0.1 }, read = (shape?: ReliefLook['shape']) => readRelief(data as ReliefData, { ...look, shape }), raw = read()
  const level = (all: readonly Yard[], soft: number) => (y: number, x: number, z: number) => { for (const p of all) { const d = Math.hypot(x - p.x, z - p.z); if (d < p.r + soft) y = lerp(p.y, y, ramp(d, p.r, p.r + soft)) } return y }
  const yards = sites.map(([x, z, r, y]): Yard => ({ x, z, r, y: y ?? Math.min(0.55, Math.max(0.13, raw.height(x, z))) })), doors = pads.map(([a, b, r, y]): Yard => { const [x, z] = raw.at(a, b); return { x, z, r, y } }), flat = level([...yards, ...doors], 0.6), lakeAt = (x: number, z: number) => off(LAKE, x, z)
  const real = (y: number, x: number, z: number) => {
    for (const [a, b, r] of SEA) if (Math.hypot(x - a, z - b) < r) return Math.min(y, -0.15)
    y = flat(y, x, z)
    for (const [half, line] of SOUNDS) { const d = off(line, x, z); if (d < half + 0.4) y = d < half ? Math.min(y, -0.12) : y > 0 ? lerp(0.08, y, ramp(d, half, half + 0.4)) : y }
    const l = lakeAt(x, z); return l < 1 && y > 0 ? lerp(WATER - 0.03, y, ramp(l, 0.3, 0.8)) : y
  }
  const ways = plan(read(real).height), first = read((y, x, z) => { const v = real(y, x, z); return v > 0 ? ways.bed(v, x, z) : v }), edges = readBorder(border, raw)
  // Along the coast the shore of the height map and the shore of the border do not quite agree. From Hitra to Leka, and all round the fjord, it is ours.
  // Asking the border is slow, and we ask often. Far from it, the four corners of a square already agree.
  const known = new Map<number, boolean>(), corner = (i: number, j: number) => { const k = i * 1000 + j; let v = known.get(k); if (v === undefined) known.set(k, (v = edges.own(i * 0.4, j * 0.4))); return v }
  const inside = (x: number, z: number) => { const i = Math.floor(x / 0.4), j = Math.floor(z / 0.4), v = corner(i, j); return corner(i + 1, j) === v && corner(i, j + 1) === v && corner(i + 1, j + 1) === v ? v : edges.own(x, z) }
  const coast = (x: number, z: number) => z < 3 && x < 17.2 && x > (z < -8 ? -14 : -9.6), own = (x: number, z: number) => coast(x, z) || inside(x, z)

  // ---------- who lives where ----------
  const taken: [number, number, number][] = [...keep, ...doors.map(({ x, z }): [number, number, number] => [x, z, 0.95]), ...yards.map(({ x, z, r }): [number, number, number] => [x, z, r + 0.1])]
  const free = (x: number, z: number, r: number) => taken.every(([a, b, c]) => Math.hypot(x - a, z - b) > c + r) && ways.free(x, z) > r && raw.out(x, z) < RIM.r - 0.8 && lakeAt(x, z) > r + 0.35
  /** Nothing hangs out over the water or stands with its feet in it. */
  const dry = (x: number, z: number, r: number) => Array.from({ length: 8 }, (_, i) => first.height(x + r * Math.cos(i * 0.785), z + r * Math.sin(i * 0.785))).every((y) => y > 0.05)
  const homes: Home[] = [], plots: Yard[] = [], settle = (h: Home, r: number, wide: number) => { homes.push(h); taken.push([h.x, h.z, r]); plots.push({ x: h.x, z: h.z, r: wide, y: Math.max(0.11, first.height(h.x, h.z)) }) }
  farms.forEach(([x, z], i) => { for (let n = 0; n < 60; n++) { const u = x + 0.09 * n * Math.cos(n * 2.4), v = z + 0.09 * n * Math.sin(n * 2.4); if (!own(u, v) || !first.level(u, v, 0.42, 0.24) || !free(u, v, 0.52) || ways.free(u, v) < 0.66 || !dry(u, v, 0.62)) continue; settle({ x: u, z: v, turn: 0, i, village: -1 }, 0.56, 0.46); break } })
  villages.forEach(([lat, lon, n], village) => {
    const [x, z] = raw.at(lat, lon)
    for (let i = 0, built = 0; i < 200 && built < n; i++) {
      const a = i * 2.4, d = 0.18 * Math.sqrt(i * 1.6), u = x + Math.cos(a) * d, v = z + Math.sin(a) * d; if (!own(u, v) || !first.level(u, v, 0.2, 0.14) || !free(u, v, 0.29) || ways.free(u, v) < 0.36 || !dry(u, v, 0.3)) continue
      settle({ x: u, z: v, turn: 0.4 * (dice(i, n) - 0.5) + (dice(i, lat) > 0.5 ? Math.PI / 2 : 0), i, village }, 0.29, 0.22); built++
    }
  })
  const houses = level(plots, 0.3), land = read((y, x, z) => { const v = real(y, x, z); return v > 0 ? ways.bed(houses(v, x, z), x, z) : v })
  return { ...land, yards, ways, edges, own, inside, coast, free, lakeAt, homes, taken }
}

/** The ground as it is drawn, in big triangles: a little above or below `height`. 0 where there is only sea. */
export function surface(mesh: T.Mesh) {
  const a = mesh.geometry.attributes.position.array, C = 0.3, W = 200, bins: number[][] = Array.from({ length: W * W }), at = (v: number) => Math.floor(v / C) + W / 2
  for (let i = 0; i < a.length; i += 9) for (let u = at(Math.min(a[i], a[i + 3], a[i + 6])); u <= at(Math.max(a[i], a[i + 3], a[i + 6])); u++) for (let v = at(Math.min(a[i + 2], a[i + 5], a[i + 8])); v <= at(Math.max(a[i + 2], a[i + 5], a[i + 8])); v++) (bins[u * W + v] ??= []).push(i)
  return (x: number, z: number) => {
    for (const i of bins[at(x) * W + at(z)] ?? []) { const ax = a[i], az = a[i + 2], bx = a[i + 3], bz = a[i + 5], cx = a[i + 6], cz = a[i + 8], d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz), u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d, v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d; if (u > -1e-4 && v > -1e-4 && u + v < 1.0001) return u * a[i + 1] + v * a[i + 4] + (1 - u - v) * a[i + 7] }
    return 0
  }
}
