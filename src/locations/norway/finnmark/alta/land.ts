import * as T from 'three'
import { lerp, ramp } from '@/engine/ease'
import type { Kit } from '@/engine/kit'
import { readRelief, type ReliefData } from '@/engine/relief'
import data from './relief.json'
import { network } from './ways'

export type V2 = [number, number]
/** The island's edge, and the level of ground that people build on. */
export const R = 16.5, G = 0.2
/** Seen from the fjord, with the canyon at the back: this bearing is away from the camera. */
export const AWAY = 165

const LOOK = { perKm: 0.9, rise: 2.5, rim: R - 0.05, center: [69.888, 23.28] as [number, number], away: AWAY, bank: 0.12, slope: 1.6 }
const raw = readRelief(data as ReliefData, LOOK)
export const at = raw.at

/** The Alta river, from the canyon to the fjord. The small bends are left out. */
const RIVER: V2[] = [[69.68, 23.84], [69.7048, 23.815], [69.7231, 23.775], [69.7417, 23.765], [69.7711, 23.6966], [69.7998, 23.6437], [69.8188, 23.6], [69.8214, 23.5458], [69.831, 23.4962], [69.8417, 23.4411], [69.8469, 23.3888], [69.8566, 23.3328], [69.8754, 23.2852], [69.8998, 23.2755], [69.9201, 23.293], [69.935, 23.268], [69.947, 23.2973], [69.9577, 23.3373], [69.9693, 23.3894], [69.985, 23.404]]
export const river = new T.CatmullRomCurve3(RIVER.map(([a, b]) => { const [x, z] = at(a, b); return new T.Vector3(x, 0, z) }), false, 'centripetal')
const stream: V2[] = river.getPoints(260).map((v) => [v.x, v.z])
/** Distance to a line, and how far along it (0 to 1). */
export function near(line: V2[], x: number, z: number): [d: number, k: number] {
  let d = Infinity, k = 0
  for (let i = 1; i < line.length; i++) {
    const [ax, az] = line[i - 1], ux = line[i][0] - ax, uz = line[i][1] - az, q = Math.min(1, Math.max(0, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz || 1))), e = (x - ax - ux * q) ** 2 + (z - az - uz * q) ** 2
    if (e < d) { d = e; k = (i - 1 + q) / (line.length - 1) }
  }
  return [Math.sqrt(d), k]
}

export interface Site { x: number; z: number; r: number; y: number; soft?: number }
/** Here the relief is only a crumb of land in the sea, or a puddle: [x, z, reach, height]. */
const CRUMBS = [[-1.9, 14.1, 0.45, -0.3], [-1.4, 12.2, 0.3, -0.3], [-6.6, 11.85, 0.3, -0.3], [2.75, 8.3, 0.42, -0.3], [8.3, 5.4, 0.55, 0.26]]

/** The ground as it is drawn, triangle by triangle. */
function surface(mesh: T.Mesh, or: (x: number, z: number) => number) {
  const a = mesh.geometry.attributes.position.array, C = 0.25, W = 160, bins: number[][] = [], at = (v: number) => Math.floor(v / C) + W / 2
  for (let i = 0; i < a.length; i += 9) for (let u = at(Math.min(a[i], a[i + 3], a[i + 6])); u <= at(Math.max(a[i], a[i + 3], a[i + 6])); u++) for (let v = at(Math.min(a[i + 2], a[i + 5], a[i + 8])); v <= at(Math.max(a[i + 2], a[i + 5], a[i + 8])); v++) (bins[u * W + v] ??= []).push(i)
  return (x: number, z: number) => {
    for (const i of bins[at(x) * W + at(z)] ?? []) { const ax = a[i], az = a[i + 2], bx = a[i + 3], bz = a[i + 5], cx = a[i + 6], cz = a[i + 8], d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz), u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d, v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d; if (u > -1e-4 && v > -1e-4 && u + v < 1.0001) return u * a[i + 1] + v * a[i + 4] + (1 - u - v) * a[i + 7] }
    return or(x, z)
  }
}

interface Plan { sites: Site[]; /** A runway: from, to, half the width of its bank. */ strip: [V2, V2, number]; /** A summit, and how high the mountains around it may be. */ top: [x: number, z: number, y: number, most: number]; /** Deep water for a ship: x, z, turn, half the length and the width. */ berth: [number, number, number, number, number]; roads: (net: ReturnType<typeof network>) => void }
/** Builds the land. `sites` get level ground; the roads lie in the ground without steps. */
export function makeLand(kit: Kit, root: T.Object3D, { sites, strip, top, berth, roads }: Plan) {
  const [X, Z, high, most] = top, [bx, bz, turn, long, wide] = berth, dx = strip[1][0] - strip[0][0], dz = strip[1][1] - strip[0][1]
  const before = (y: number, x: number, z: number) => {
    for (const [a, b, r, h] of CRUMBS) { const m = 1 - ramp(Math.hypot(x - a, z - b), r * 0.6, r); if (m > 0) y = h < 0 ? Math.min(y, lerp(y, h, m)) : Math.max(y, lerp(y, h, m)) }
    // The observatory stands on the highest top around, or nobody would believe it.
    const d = Math.hypot(x - X, z - Z); if (d < 7 && y > most) y = most + (y - most) * lerp(0.25, 1, ramp(d, 4, 7))
    if (d < 2) y = Math.max(y, lerp(high, y, ramp(d, 0.55, 2)))
    // A little more height in the canyon than there is, or nobody would see how deep it goes.
    const [wet, k] = near(stream, x, z), upper = 1 - ramp(k, 0.42, 0.58)
    y = Math.max(y, y > 0.1 ? y + 0.55 * upper * (1 - ramp(wet, 1.2, 3.4)) * ramp(wet, 0.3, 0.8) : y)
    for (const s of sites) { const e = Math.hypot(x - s.x, z - s.z), m = 1 - ramp(e, s.r, s.r + (s.soft ?? 0.7)); if (m > 0) y = lerp(y, s.y, m) }
    const q = Math.min(1, Math.max(0, ((x - strip[0][0]) * dx + (z - strip[0][1]) * dz) / (dx * dx + dz * dz))), e = Math.hypot(x - strip[0][0] - dx * q, z - strip[0][1] - dz * q), m = 1 - ramp(e, strip[2], strip[2] + 0.3)
    return m > 0 ? lerp(y, G, m) : y
  }
  const river = (y: number, x: number, z: number) => {
    const [wet, k] = near(stream, x, z), upper = 1 - ramp(k, 0.42, 0.58), half = lerp(0.24, 0.32, ramp(k, 0.5, 0.95)), edge = lerp(0.22, 0.34, upper)
    const u = (x - bx) * Math.cos(turn) - (z - bz) * Math.sin(turn), v = (x - bx) * Math.sin(turn) + (z - bz) * Math.cos(turn), sea = Math.hypot(u / long, v / wide)
    if (sea < 1.08) y = Math.min(y, lerp(-0.3, y, ramp(sea, 0.95, 1.08)))
    if (k > 0.94 && wet < 1.25 && y < 0.16) return -0.3 // no crumbs of land in the river mouth
    return wet < half + edge ? lerp(-0.2, Math.max(y, G * 0.8), ramp(wet, half, half + edge)) : y
  }
  const raw = readRelief(data as ReliefData, { ...LOOK, shape: before }), net = network(raw.height, (x, z) => near(stream, x, z)[0] < 0.6, G)
  roads(net)
  const land = readRelief(data as ReliefData, { ...LOOK, shape: (y, x, z) => river(net.bed(before(y, x, z), x, z), x, z) })
  const mesh = land.build(kit, root, (m, steep, wobble, x, z) => {
    const y = land.height(x, z), k = near(stream, x, z), gorge = k[0] < 1.1 && k[1] < 0.55
    if (y < 0.09) return '#a9a48e'
    if (steep > (gorge ? 0.95 : 1.25)) return wobble > 0.5 ? '#7a746e' : '#6b6762'
    if (m > 820 + 40 * wobble && steep < 0.8) return '#f2f6f8'
    if (m > 430) return wobble > 0.66 ? '#a08a55' : wobble > 0.3 ? '#98905c' : '#8a855f'
    if (m > 230) return wobble > 0.7 ? '#b3a04c' : wobble > 0.35 ? '#95a052' : '#86985a'
    return wobble > 0.6 ? '#8ab35c' : wobble > 0.3 ? '#7fa854' : '#759d50'
  }, 0.2)
  const height = surface(mesh, land.height); net.settle(height)
  /** The highest and the lowest ground under a rectangle. */
  const under = (x: number, z: number, w: number, d: number, turn: number) => { const hs = [-1, -0.5, 0, 0.5, 1].flatMap((a) => [-1, -0.5, 0, 0.5, 1].map((b) => { const u = (a * w) / 2, v = (b * d) / 2; return height(x + u * Math.cos(turn) + v * Math.sin(turn), z - u * Math.sin(turn) + v * Math.cos(turn)) })); return [Math.max(...hs), Math.min(...hs)] }
  return { ...land, height, under, free: net.free, /** How far from the river. */ wet: (x: number, z: number) => near(stream, x, z)[0] }
}
