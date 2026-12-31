// The ground of Telemark: the real relief, with the big lakes cut into it, a level spot under every story and every house,
// and a bed for every road, railway and river. The map and the first snow of the finale both stand on it.
import type { Kit, P2, P3, Paint } from '@/engine/kit'
import { within } from '@/engine/border'
import { inReach, lerp, part, ramp } from '@/engine/ease'
import { readRelief, type ReliefData } from '@/engine/relief'
import * as T from 'three'
import lakesData from './lakes.json'
import data from './relief.json'

export const R = 24, AWAY = -35, RISE = 1.3, BANK = 0.1
const LOOK = { perKm: 0.25, rise: RISE, rim: R - 0.05, center: [59.405, 8.64] as [number, number], away: AWAY, soft: 0, bank: BANK }

/** The upper lakes of the canal lie higher here than in real life, or the staircase would have nowhere to go. The two behind them follow. */
export const UP = 0.5, SEA = 0.14
const RAISED: Record<string, number> = { bandak: UP, kviteseid: UP, flavatn: UP, vravatn: 0.56, nisser: 0.56 }

/** Where the stories stand, in units from the middle: x, z, how much level ground, and how high if not as in real life. A few are moved a kilometre or two, to give each other room. */
interface Spot { x: number; z: number; r: number; y?: number }
export const SPOT = {
  heddal: { x: 7.75, z: -1.25, r: 1.5, y: 0.2 }, notodden: { x: 10.4, z: 2.35, r: 0.8, y: 0.4 }, morgedal: { x: -1.85, z: -4.35, r: 0.62 }, tower: { x: 0.82, z: -0.55, r: 0.34, y: 0.5 }, dream: { x: -3.18, z: -0.32, r: 0.85, y: 0.6 },
  eidsborg: { x: -4.72, z: -6.55, r: 0.72 }, mill: { x: -2.77, z: -15.27, r: 0.85 }, rose: { x: -1.23, z: -10.81, r: 0.95 }, fen: { x: 4.3, z: 8.3, r: 0.75 }, dalen: { x: -7.4, z: -7.15, r: 1.2, y: 0.62 }, fyresdal: { x: -8.5, z: 0.7, r: 1.05 },
  rjukan: { x: 6.92, z: -11.12, r: 0.9 }, skien: { x: 8.5, z: 13.38, r: 0.8 },
} satisfies Record<string, Spot>

/** Sondre Norheim's slope in Morgedal: from the top of a small hill down to a level spot by the road. `s` goes down the middle of it, `side` out to the left of the skier. */
const TOP_OF_RUN: P2 = [-3.05, -8.85], RUN_WAY: P2 = [0.515, 0.857]
export const RUN = {
  long: 3.4, half: 0.72, turn: Math.atan2(RUN_WAY[0], RUN_WAY[1]), /** The barn stands in the slope, from here to there. */ barn: [2, 2.5] as P2,
  at: (s: number, side = 0): P2 => [TOP_OF_RUN[0] + RUN_WAY[0] * s + RUN_WAY[1] * side, TOP_OF_RUN[1] + RUN_WAY[1] * s - RUN_WAY[0] * side],
  of: (x: number, z: number): P2 => { const u = x - TOP_OF_RUN[0], w = z - TOP_OF_RUN[1]; return [u * RUN_WAY[0] + w * RUN_WAY[1], u * RUN_WAY[1] - w * RUN_WAY[0]] },
  /** The ground on it: a slope, a step that the barn hides, and a run-out. */
  y: (s: number) => (s < 2 ? lerp(2.15, 1.53, part(s, 0, 2)) : s < 2.4 ? lerp(1.53, 1.14, part(s, 2, 2.4)) : lerp(1.14, 1.05, part(s, 2.4, 3.4))),
  /** Snow has stayed here, with an uneven edge. */
  snowy: (x: number, z: number) => { const [s, side] = RUN.of(x, z), wave = 0.1 * Math.sin(s * 4.1) + 0.06 * Math.sin(s * 9.3 + side * 3); return s > -0.25 + wave && s < 3.5 + wave && Math.abs(side) < 0.8 + wave },
}

/** The staircase: the lowest gate is here, on the shore of Norsjø, and it climbs along `turn`. */
export const LOCKS = { x: 5.35, z: 7.35, turn: 2.7, scale: 0.52, room: 1.3, rooms: 3 }
const climb = (d: number): P2 => [LOCKS.x + Math.cos(LOCKS.turn) * d, LOCKS.z - Math.sin(LOCKS.turn) * d], LONG = LOCKS.scale * LOCKS.room * LOCKS.rooms
const TOP = climb(LONG + 0.02)

type Sort = 'road' | 'rail' | 'river' | 'snow' | 'stairs'
interface Plan { sort: Sort; wide: number; line: P2[]; /** Fixed heights at the two ends. */ from?: number; to?: number; /** How far it takes to get back to the real ground. */ soft?: number }
/** Everything long and thin. Water first, for the others build bridges over it. */
const PLANS = {
  canal: { sort: 'river', wide: 0.3, line: [TOP, [3.15, 6.2], [2.9, 5.7], [2.7, 5.2], [2.35, 4.6]], from: UP, to: UP, soft: 0.8 },
  skienselva: { sort: 'river', wide: 0.2, line: [[6.6, 11.75], [7.2, 12.1], [7.65, 12.55], [7.72, 13.2], [7.45, 13.95], [6.85, 14.3], [6.4, 14.35]], from: SEA, to: 0 },
  sauar: { sort: 'river', wide: 0.17, line: [[8.0, 4.6], [7.95, 5.0], [7.6, 5.3], [7.1, 5.35], [6.6, 5.6]], from: SEA, to: SEA },
  tinne: { sort: 'river', wide: 0.13, line: [[9.25, -4.2], [9.35, -3.2], [9.3, -2.2], [9.45, -1.2], [9.4, -0.2], [9.3, 0.6], [9.35, 1.35]] },
  mana: { sort: 'river', wide: 0.12, line: [[2.55, -12.1], [3.6, -12.05], [4.9, -11.85], [6.0, -11.85], [6.9, -11.95], [7.75, -11.6], [8.6, -11.05], [9.6, -10.95], [10.7, -11.0]] },
  bo: { sort: 'river', wide: 0.12, line: [[3.0, 1.35], [3.55, 1.95], [4.3, 2.65], [5.1, 3.5], [5.7, 4.4], [5.85, 5.2], [5.9, 5.9]] },
  tokke: { sort: 'river', wide: 0.1, line: [[-3.5, -11.1], [-4.1, -11.0], [-4.7, -10.75], [-5.4, -10.5]] },
  tokke2: { sort: 'river', wide: 0.1, line: [[-5.35, -9.5], [-5.4, -8.6], [-5.75, -7.8], [-5.98, -7.0], [-6.1, -6.3], [-6.6, -5.65]] },
  stairs: { sort: 'stairs', wide: 0.56, line: [climb(-0.1), climb(LONG / 2), TOP], from: SEA - 0.04, to: UP - 0.13, soft: 0.6 },
  e134: { sort: 'road', wide: 0.19, line: [[-7.9, -19.6], [-7.2, -18], [-6.15, -15.6], [-5.55, -13.9], [-4.85, -12.3], [-4.6, -10.9], [-4.65, -9.4], [-4.35, -8.1], [-3.6, -6.9], [-2.7, -5.85], [-1.75, -5.35], [-0.75, -4.95], [0.05, -4.1], [0.55, -3.15], [1.25, -2.65], [2.1, -2.45], [2.9, -2.0], [3.9, -1.65], [5.0, -1.0], [5.9, -0.3], [6.8, 0.35], [7.8, 0.72], [8.7, 0.8], [9.35, 0.92], [10.1, 1.15], [10.95, 1.3], [11.7, 1.65], [12.5, 2.05], [13.3, 2.4]] },
  main: { sort: 'rail', wide: 0.15, line: [[13.4, 3.95], [12.4, 3.7], [11.3, 3.5], [10.4, 3.65], [9.75, 4.2], [9.15, 5.0], [8.5, 5.5], [7.85, 5.05], [7.25, 4.4], [6.5, 3.95], [5.3, 3.85], [4.5, 4.5], [3.8, 5.25], [2.88, 5.55], [2.2, 6.4], [1.95, 7.6], [1.5, 8.7], [0.8, 9.6], [0.5, 10.7], [0.42, 12.2], [0.2, 13.8], [-0.4, 15.0], [-1.5, 15.3], [-2.5, 14.9]] },
  branch: { sort: 'rail', wide: 0.15, line: [[9.15, 5.0], [8.5, 5.55], [8.1, 6.4], [8.0, 7.8], [8.1, 9.4], [8.4, 10.9], [9.0, 12.2], [9.35, 13.3], [9.1, 14.4], [8.55, 15.3], [8.2, 16.2]] },
  relay: { sort: 'snow', wide: 0.86, line: [[-1.72, -3.98], [-1.42, -3.68], [-1.1, -3.42], [-0.92, -3.02], [-0.62, -2.76], [-0.22, -2.62], [0.02, -2.28], [0.36, -2.04], [0.62, -1.9]], soft: 0.5 },
} satisfies Record<string, Plan>
type Name = keyof typeof PLANS

const STEP = 0.08
/** A line on the ground, cut into equal steps. */
export interface Way extends Plan { name: Name; pts: { x: number; z: number; y: number; dx: number; dz: number }[]; long: number; /** Where it is after `d` units: the ground there, and the direction. */ at(d: number): { x: number; y: number; z: number; dx: number; dz: number } }

/** The villages: where, how many houses, and whether they are painted white, as they are along the coast. */
const VILLAGES: [x: number, z: number, n: number, white?: boolean][] = [
  [4.75, 2.95, 5], [6.9, 7.6, 3], [2.9, 7.6, 4], [0.3, -0.7, 5], [-2.95, 1.75, 2], [-4.6, -5.0, 3], [-7.4, 7.5, 4], [1.45, 10.4, 4], [-1.4, 16.1, 3], [6.4, 4.6, 3], [10.2, -1.1, 3], [-6.0, -9.4, 3], [-2.0, -12.75, 2], [9.0, -11.75, 2], [11.9, -11.3, 3], [-9.6, -0.9, 3], [11.4, 0.7, 4], [0.5, 2.95, 3], [7.2, 8.6, 2], [-3.75, -11.75, 3], [3.3, 9.4, 2],
  [0.6, 17.4, 8, true], [6.1, 17.2, 6, true], [5.0, 16.4, 4, true], [2.2, 18.0, 3, true], [7.6, 15.6, 4, true], [4.4, 17.4, 3, true],
]
export interface Home { x: number; z: number; y: number; white: boolean; i: number }

export function telemark(rise = RISE) {
  const raw = readRelief(data as ReliefData, { ...LOOK, rise }), flats = Object.values(SPOT as Record<string, Spot>).map((s) => ({ ...s, y: s.y ?? Math.max(0.17, raw.height(s.x, s.z)) }))
  const lakes = Object.entries(lakesData as Record<string, number[]>).map(([name, [ele, ...p]]) => {
    const ring: P2[] = Array.from({ length: p.length / 2 }, (_, i) => raw.at(p[i * 2], p[i * 2 + 1])), xs = ring.map((q) => q[0]), zs = ring.map((q) => q[1])
    return { name, ring, y: RAISED[name] ?? BANK + 0.02 + (ele / 1000) * rise, fat: name === 'seljord' ? 0.27 : 0.09, box: [Math.min(...xs) - 1.6, Math.max(...xs) + 1.6, Math.min(...zs) - 1.6, Math.max(...zs) + 1.6] }
  })
  /** How far from the shore, below zero on the water. */
  const off = (ring: P2[], x: number, z: number) => {
    let best = 9
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [ax, az] = ring[j], dx = ring[i][0] - ax, dz = ring[i][1] - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); const ex = x - ax - t * dx, ez = z - az - t * dz; if (inReach(ex, ez, best)) best = Math.min(best, Math.hypot(ex, ez)) }
    return within(ring, x, z) ? -best : best
  }
  const near = (l: (typeof lakes)[number], x: number, z: number) => x > l.box[0] && x < l.box[1] && z > l.box[2] && z < l.box[3]
  const wet = (x: number, z: number, room = 0) => lakes.some((l) => near(l, x, z) && off(l.ring, x, z) < l.fat + room)

  // ---------- the ground, one layer at a time: level spots, lakes, then what is laid through it, then the houses ----------
  const ways: Way[] = [], homes: Home[] = [], CELL = 0.5, key = (x: number, z: number) => Math.floor(x / CELL) * 4096 + Math.floor(z / CELL)
  const beds = new Map<number, [way: Way, i: number][]>(), plots = new Map<number, Home[]>(), file = <V>(m: Map<number, V[]>, x: number, z: number, r: number, v: V) => { const n = Math.ceil(r / CELL); for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const k = key(x + i * CELL, z + j * CELL), l = m.get(k); if (l) l.push(v); else m.set(k, [v]) } }
  const ORDER: Record<Sort, number> = { snow: 0, rail: 1, road: 2, river: 3, stairs: 4 }
  const land = readRelief(data as ReliefData, { ...LOOK, rise, shape(y, x, z) {
    for (const f of flats) { const d = Math.hypot(x - f.x, z - f.z); if (d < f.r + 0.6) y = lerp(y, f.y, 1 - ramp(d, f.r, f.r + 0.6)) }
    { const [s, side] = RUN.of(x, z), w = ramp(s, -0.65, -0.05) * (1 - ramp(s, RUN.long, RUN.long + 0.55)) * (1 - ramp(Math.abs(side), RUN.half, RUN.half + 0.8)); if (w > 0) y = lerp(y, RUN.y(s), w) }
    for (const l of lakes) if (near(l, x, z)) {
      const d = off(l.ring, x, z) - l.fat
      if (d < 0) return Math.max(0.01, l.y - 0.02 - 0.22 * ramp(-d, 0, 0.12))
      if (d < 0.45) y = lerp(Math.max(l.y + 0.03, Math.min(y, l.y + 0.12)), Math.max(y, l.y + 0.03), ramp(d, 0, 0.45))
      else if (RAISED[l.name] && d < 1.5) y = Math.max(y, l.y + 0.03 - 0.3 * (d - 0.45))
    }
    const bed = beds.get(key(x, z))
    if (bed) {
      const close = new Map<Way, [d: number, y: number]>()
      for (const [w, i] of bed) { const p = w.pts[i], d = Math.hypot(x - p.x, z - p.z); if (d < (close.get(w)?.[0] ?? 9)) close.set(w, [d, p.y]) }
      // The canal begins where the staircase ends.
      const up = (x - LOCKS.x) * Math.cos(LOCKS.turn) - (z - LOCKS.z) * Math.sin(LOCKS.turn), aside = Math.abs((x - LOCKS.x) * Math.sin(LOCKS.turn) + (z - LOCKS.z) * Math.cos(LOCKS.turn))
      for (const w of close.keys()) if (w.sort === 'stairs' ? up > LONG : w.name === 'canal' && up < LONG && aside < 0.5) close.delete(w)
      for (const [w, [d, h]] of [...close].sort((a, b) => ORDER[a[0].sort] - ORDER[b[0].sort])) { const half = w.wide / 2 + 0.17, soft = w.soft ?? 0.4; if (d < half + soft && (y > 0.02 || w.sort === 'river')) y = lerp(h, y, ramp(d, half, half + soft)) }
    }
    for (const h of plots.get(key(x, z)) ?? []) { const d = Math.hypot(x - h.x, z - h.z); if (d < 0.62) y = lerp(h.y, y, ramp(d, 0.29, 0.62)) }
    return y
  } }), { height } = land

  const lakeAt = (x: number, z: number) => lakes.find((l) => near(l, x, z) && off(l.ring, x, z) < l.fat)
  for (const [name, plan] of (Object.entries(PLANS) as [Name, Plan][])) {
    const curve = new T.CatmullRomCurve3(plan.line.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal'); curve.arcLengthDivisions = 600
    const long = curve.getLength(), n = Math.round(long / STEP), ps = Array.from({ length: n + 1 }, (_, i) => { const p = curve.getPointAt(i / n), d = curve.getTangentAt(i / n); return { x: p.x, z: p.z, y: 0, dx: d.x, dz: d.z } }), river = plan.sort === 'river'
    let hs = ps.map((p, i) => plan.from !== undefined && plan.to !== undefined ? lerp(plan.from, plan.to, i / n) : river ? lakeAt(p.x, p.z)?.y ?? height(p.x, p.z) : Math.max(0.06, height(p.x, p.z)))
    if (plan.from === undefined) {
      if (river) for (let i = 1; i <= n; i++) hs[i] = Math.min(hs[i], hs[i - 1]) // water never runs uphill
      const wide = river ? 6 : 8, soft = (a: number[]) => a.map((_, i) => { let s = 0, w = 0; for (let k = -wide; k <= wide; k++) { const j = Math.min(n, Math.max(0, i + k)), g = wide + 1 - Math.abs(k); s += a[j] * g; w += g } return s / w })
      hs = soft(river ? hs : soft(hs))
      if (!river) hs = hs.map((h, i) => { let y = h; for (const w of ways) if (w.sort === 'river') for (const q of w.pts) { const d = Math.hypot(q.x - ps[i].x, q.z - ps[i].z); if (d < 0.8) y = Math.max(y, q.y + 0.15 - 0.4 * Math.max(0, d - 0.16)) } return y })
    }
    // Where a river meets a lake it dives under the surface.
    ps.forEach((p, i) => { const l = river && lakeAt(p.x, p.z); p.y = l ? l.y - 0.05 : hs[i] })
    const way: Way = { ...plan, name, pts: ps, long, at(d) { const k = Math.min(n - 0.001, Math.max(0, (d / long) * n)), i = Math.floor(k), f = k - i, a = ps[i], b = ps[i + 1]; return { x: lerp(a.x, b.x, f), y: lerp(a.y, b.y, f), z: lerp(a.z, b.z, f), dx: lerp(a.dx, b.dx, f), dz: lerp(a.dz, b.dz, f) } } }
    ps.forEach((p, i) => file(beds, p.x, p.z, plan.wide / 2 + 0.17 + (plan.soft ?? 0.4), [way, i])); ways.push(way)
  }

  /** How far to the nearest road, track or river. */
  const clear = (x: number, z: number) => { let best = 9; for (const w of ways) for (let i = 0; i < w.pts.length; i += 2) best = Math.min(best, Math.hypot(x - w.pts[i].x, z - w.pts[i].z) - w.wide / 2); return best }
  // ---------- the houses find a place each ----------
  const onRun = (x: number, z: number, room: number) => { const [s, side] = RUN.of(x, z); return s > -0.4 - room && s < RUN.long + 0.4 + room && Math.abs(side) < RUN.half + 0.3 + room }
  const reserved = (x: number, z: number, room: number) => onRun(x, z, room) || flats.some((f) => Math.hypot(x - f.x, z - f.z) < f.r + room || (Math.abs(x - f.x) < f.r * 0.7 && z > f.z && z < f.z + f.r + 0.75))
  for (const [vx, vz, n, white = false] of VILLAGES) for (let i = 0, built = 0; i < 160 && built < n; i++) {
    const a = i * 2.4, d = 0.24 * Math.sqrt(i * 1.5), x = vx + Math.cos(a) * d, z = vz + Math.sin(a) * d, hs = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => height(x + 0.3 * Math.cos(k * 0.785), z + 0.3 * Math.sin(k * 0.785)))
    if (Math.min(...hs) < 0.08 || Math.max(...hs) - Math.min(...hs) > 0.42 || land.out(x, z) > R - 1.2 || wet(x, z, 0.28) || clear(x, z) < 0.27 || reserved(x, z, 0.28) || homes.some((h) => Math.hypot(h.x - x, h.z - z) < 0.52)) continue
    const h: Home = { x, z, y: Math.max(0.14, hs.reduce((s, v) => s + v, 0) / 8), white, i: homes.length }; homes.push(h); built++
  }
  for (const h of homes) file(plots, h.x, h.z, 0.62, h)
  // Houses that stand close share the slope between them, so ask the finished ground.
  // One that cannot stand level is not built.
  for (let i = homes.length - 1; i >= 0; i--) { const h = homes[i]; h.y = height(h.x, h.z); if ([0, 1, 2, 3, 4, 5, 6, 7].some((k) => Math.abs(height(h.x + 0.24 * Math.cos(k * 0.785), h.z + 0.24 * Math.sin(k * 0.785)) - h.y) > 0.09)) homes.splice(i, 1) }

  /** The water in the lakes, one sheet each. It ends under the shore. */
  function fill(kit: Kit, p: T.Object3D) {
    const pos: number[] = [], paint = kit.water('#2d7196', '#8ccbd8'), S = 0.13
    for (const l of lakes) for (let x = l.box[0]; x < l.box[1]; x += S) for (let z = l.box[2]; z < l.box[3]; z += S) if (off(l.ring, x + S / 2, z + S / 2) < l.fat + 0.13 && land.out(x, z) < R - 0.2) pos.push(x, l.y, z, x, l.y, z + S, x + S, l.y, z, x + S, l.y, z, x, l.y, z + S, x + S, l.y, z + S)
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2))
    return kit.mesh(p, g, paint)
  }
  return { ...land, lakes: Object.fromEntries(lakes.map((l) => [l.name, l])), ways: Object.fromEntries(ways.map((w) => [w.name, w])) as Record<Name, Way>, homes, wet, clear, reserved, fill }
}
export type Land = ReturnType<typeof telemark>

/** The surface of a way: it lies in its bed, level from side to side. */
export function ribbon(kit: Kit, p: T.Object3D, color: Paint, way: Way, { wide = way.wide, over = 0.025, loose = false } = {}) {
  const pos: number[] = [], ix: number[] = [], pts = way.pts, n = pts.length - 1
  /** Snow has no straight edges: round at both ends, and a little uneven on the way. */
  const half = (i: number, s: number) => (wide / 2) * (loose ? Math.sqrt(1 - Math.max(0, 1 - Math.min(i, n - i) * (way.long / n) / (wide * 0.6)) ** 2) * (0.9 + 0.1 * Math.sin(i * 0.55 + s * 2) + 0.05 * Math.sin(i * 1.3 - s)) : 1)
  pts.forEach((q, i) => { for (const s of [-1, 1]) pos.push(q.x - s * q.dz * half(i, s), q.y + over, q.z + s * q.dx * half(i, s)); if (i) { const k = i * 2 - 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2) } })
  const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setIndex(ix); g.computeVertexNormals()
  return kit.mesh(p, g, color)
}

/** A bridge wherever a road or a railway comes to water. */
export function bridges(kit: Kit, p: T.Object3D, ways: Way[]) {
  const spots: P3[] = []
  for (const w of ways) if (w.sort === 'road' || w.sort === 'rail') for (const r of ways) if (r.sort === 'river') {
    let best = 9, at = w.pts[0], under = r.pts[0]
    for (const a of w.pts) for (const b of r.pts) { const d = Math.hypot(a.x - b.x, a.z - b.z); if (d < best) { best = d; at = a; under = b } }
    if (best > 0.09 || spots.some(([x, , z]) => Math.hypot(x - at.x, z - at.z) < 0.3)) continue
    spots.push([at.x, at.y, at.z])
    const g = kit.group(p, at.x, at.y, at.z), across = Math.abs(at.dx * under.dz - at.dz * under.dx), long = r.wide / Math.max(0.45, across) + 0.24, deck = w.wide + 0.05, stone = w.sort === 'rail' ? '#8b8580' : '#b5aca0'; g.rotation.y = Math.atan2(-at.dz, at.dx)
    kit.box(g, stone, long, 0.05, deck, 0, -0.04, 0); for (const s of [-1, 1]) { kit.box(g, stone, 0.07, 0.24, deck, (s * (long - 0.07)) / 2, -0.24, 0); kit.box(g, w.sort === 'rail' ? '#5b6475' : '#fbf6ea', long, 0.022, 0.016, 0, 0.075, (s * deck) / 2); for (const k of [-0.42, 0, 0.42]) kit.box(g, w.sort === 'rail' ? '#5b6475' : '#fbf6ea', 0.014, 0.08, 0.014, k * long, 0, (s * deck) / 2) }
  }
}
