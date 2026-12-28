import * as T from 'three'
import { lerp, ramp } from '@/engine/ease'
import type { Kit } from '@/engine/kit'
import { readRelief, type ReliefData } from '@/engine/relief'
import data from './relief.json'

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

/** Builds the land. `sites` get level ground; `roads` lie in the ground without steps. */
export function makeLand(kit: Kit, root: T.Object3D, sites: Site[]) {
  const level = (y: number, x: number, z: number) => {
    // A little more height in the canyon than there is, or nobody would see how deep it goes.
    const [wet, k] = near(stream, x, z), upper = 1 - ramp(k, 0.42, 0.58)
    y = Math.max(y, y > 0.1 ? y + 0.55 * upper * (1 - ramp(wet, 1.2, 3.4)) * ramp(wet, 0.3, 0.8) : y)
    for (const s of sites) { const d = Math.hypot(x - s.x, z - s.z), m = 1 - ramp(d, s.r, s.r + (s.soft ?? 0.7)); if (m > 0) y = lerp(y, s.y, m) }
    const half = lerp(0.24, 0.32, ramp(k, 0.5, 0.95)), edge = lerp(0.22, 0.34, upper)
    if (k > 0.94 && wet < 1.25 && y < 0.16) return -0.3 // no crumbs of land in the river mouth
    return wet < half + edge ? lerp(-0.2, Math.max(y, G * 0.8), ramp(wet, half, half + edge)) : y
  }
  const land = readRelief(data as ReliefData, { ...LOOK, shape: level })
  land.build(kit, root, (m, steep, wobble, x, z) => {
    const y = land.height(x, z), k = near(stream, x, z), gorge = k[0] < 1.1 && k[1] < 0.55
    if (y < 0.09) return '#a9a48e'
    if (steep > (gorge ? 0.95 : 1.25)) return wobble > 0.5 ? '#7a746e' : '#6b6762'
    if (m > 780 + 120 * wobble) return '#f2f6f8'
    if (m > 430) return wobble > 0.66 ? '#a08a55' : wobble > 0.3 ? '#98905c' : '#8a855f'
    if (m > 230) return wobble > 0.7 ? '#b3a04c' : wobble > 0.35 ? '#95a052' : '#86985a'
    return wobble > 0.6 ? '#8ab35c' : wobble > 0.3 ? '#7fa854' : '#759d50'
  }, 0.2)
  /** Where a car drives: on the ground, or on a bridge. */
  const deck = (x: number, z: number) => Math.max(land.height(x, z), G) + 0.045
  function road(paint: string, pts: V2[], width = 0.17) {
    // What runs off the island is cut at the edge.
    const whole = new T.CatmullRomCurve3(pts.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal').getSpacedPoints(pts.length * 6), curve = new T.CatmullRomCurve3(whole.filter((v) => v.length() < R - 0.12)), n = Math.ceil(curve.getLength() / 0.08), P: number[] = [], N: number[] = [], I: number[] = []
    for (let i = 0; i <= n; i++) {
      const v = curve.getPointAt(i / n), t = curve.getTangentAt(i / n), mid = deck(v.x, v.z)
      for (const s of [-1, 1]) { const x = v.x - (s * t.z * width) / 2, z = v.z + (s * t.x * width) / 2; P.push(x, Math.max(mid, deck(x, z)), z); N.push(0, 1, 0) }
      if (i < n) { const k = i * 2; I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2) }
      if (i % 5 === 0 && land.height(v.x, v.z) < 0.02) { kit.box(root, '#d8d4c9', width + 0.07, 0.05, 0.42, v.x, G - 0.02, v.z).rotation.y = Math.atan2(t.x, t.z); if (i % 10 === 0) kit.disk(root, '#bdb8ab', 0.05, G + 0.1, v.x, -0.1, v.z, 0.05, 8) }
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setIndex(I)
    kit.mesh(root, g, paint)
    return curve
  }
  return { ...land, deck, road, /** How far from the river. */ wet: (x: number, z: number) => near(stream, x, z)[0] }
}
