// The ground of Akershus: real heights, real lakes, and level sites for what stands on them.
import { known } from '@/engine/answers'
import type { Kit, P2 } from '@/engine/kit'
import type * as T from 'three'
import { readBorder, rings, within } from '@/engine/border'
import { TAU, dice, inReach, lerp, ramp } from '@/engine/ease'
import { readRelief, type ReliefData } from '@/engine/relief'
import border from './border.json'
import data from './relief.json'
import { LAKES } from './water'
import { draw, plan, settle } from './ways'

export const RIM = { r: 24, squeeze: 0.88 }
const RISE = 1.7, BANK = 0.12, PER_KM = 0.335
/** `r` is the room it needs around it, `level` how far the ground is flat, if that is more. */
export type Site = [lat: number, lon: number, r: number, level?: number]
/** The way of the parade in the finale: from Eidsvoll past Lillestrøm, Ski and Drøbak, over the fjord to Asker and Bærum, right round the capital. Nothing is built on it. */
export const PARADE: P2[] = [[3.05, -9.6], [4.4, -8.6], [5.05, -7.2], [5.1, -5.8], [4.85, -4.2], [4.5, -2.6], [4.0, -1.3], [3.1, -0.45], [2.2, 0.2], [1.2, 1.05], [0.98, 2.3], [0.9, 3.6], [0.35, 5.2], [-0.5, 7.0], [-1.7, 8.9], [-3.2, 11.3], [-4.6, 13.3], [-6.2, 13.75], [-9.3, 13.0], [-10.9, 10.6], [-12.2, 8.4], [-12.9, 6.7], [-12.75, 4.6], [-12.6, 2.6], [-12.4, 0.9]]
/** Where the logs are sorted: a corner of the lake, as the scene draws it. */
export const BOOM: P2 = [2.2, 2.89], BOOM_TURN = -0.45, POOL: P2[] = [[-0.75, -0.5], [0, -0.62], [0.75, -0.55], [0.92, 0], [0.85, 0.6], [0.4, 0.95], [0.3, 1.5], [-0.75, 1.4], [-0.85, 0.6], [-0.92, 0]]
/** Towns: where, how many houses, and whether some are blocks. */
const TOWNS: [lat: number, lon: number, n: number, big: number][] = [[59.945, 11.09, 9, 1], [59.72, 10.905, 7, 1], [59.835, 10.41, 7, 0], [59.905, 10.49, 6, 1], [60.145, 11.31, 6, 1], [60.115, 11.52, 6, 0], [59.88, 11.56, 6, 0], [59.66, 10.8, 5, 0], [59.87, 10.66, 5, 0], [59.83, 10.68, 4, 0], [60.335, 11.31, 5, 0], [59.595, 10.77, 5, 0], [59.77, 11.42, 4, 0], [59.955, 10.955, 6, 1], [60.05, 11.18, 4, 0], [60.02, 10.9, 4, 0], [59.735, 10.55, 4, 0], [59.62, 10.42, 3, 0]]
export interface Home { x: number; z: number; turn: number; /** Which one, for the dice. */ i: number; /** The town, or -1 for a farm. */ town: number; n: number; big: boolean }

export function ground(kit: Kit, root: T.Object3D, sites: Record<string, Site>, keep: [x: number, z: number, r: number][]) {
  const flat: { x: number; z: number; r: number; wide: number; y: number }[] = [], lakes: { ring: P2[]; y: number; box: number[] }[] = [], plots: { x: number; z: number; r: number; y: number }[] = []
  let ways: ReturnType<typeof plan> | undefined
  const shape = (y: number, x: number, z: number) => {
    if (y > 0) {
      for (const s of flat) { const d = Math.hypot(x - s.x, z - s.z); if (d < s.wide * 1.4 + 0.2) y = lerp(s.y, y, ramp(d, s.wide, s.wide * 1.4 + 0.2)) }
      let most = 0, sum = 0, all = 0; for (const p of plots) { if (!inReach(x - p.x, z - p.z, p.r + 0.4)) continue; const d = Math.hypot(x - p.x, z - p.z), k = 1 - ramp(d, p.r, p.r + 0.4); if (k > 0) { const heavy = k ** 6; most = Math.max(most, k); sum += p.y * heavy; all += heavy } } if (all) y = lerp(y, sum / all, most)
      if (ways) y = ways.bed(y, x, z)
    }
    for (const { ring, y: top, box } of lakes) if (x > box[0] && x < box[1] && z > box[2] && z < box[3] && within(ring, x, z)) return Math.min(y, top - 0.02 - Math.min(0.06, off(ring, x, z)))
    for (const { ring, y: top, box } of lakes) if (x > box[0] && x < box[1] && z > box[2] && z < box[3]) { const d = off(ring, x, z); if (d < 0.5) y = Math.max(top + 0.03 * ramp(d, 0, 0.2), lerp(top, y, ramp(d, 0.05, 0.5))) }
    return y
  }
  const land = readRelief(data as ReliefData, { perKm: PER_KM, rise: RISE, rim: RIM.r - 0.05, squeeze: RIM.squeeze, center: [60.0, 11.05], bank: BANK, shape })
  const level = (metres: number) => BANK + (metres / 1000) * RISE
  for (const [lat, lon, r, wide = r] of Object.values(sites)) { const [x, z] = land.at(lat, lon); flat.push({ x, z, r, wide, y: level(land.metres(x, z)) }) }
  const blue = kit.water('#2f7fa6', '#8fd0dc')
  const lake = (y: number, shore: P2[]) => {
    // Cut off at the edge of the map, and kept away from what stands on level ground.
    let ring = shore; for (let k = 0; k < 6; k++) ring = ring.filter((p, i, all) => { const a = all[(i + all.length - 1) % all.length], b = all[(i + 1) % all.length], u = [a[0] - p[0], a[1] - p[1]], v = [b[0] - p[0], b[1] - p[1]]; return i % 2 === k % 2 || (u[0] * v[0] + u[1] * v[1]) / (Math.hypot(u[0], u[1]) * Math.hypot(v[0], v[1]) || 1) < 0.72 }) // no bays as thin as a needle
    const N = 72, edge = RIM.r - 0.12, on = (i: number): P2 => [Math.cos((i / N) * TAU) * edge * RIM.squeeze, Math.sin((i / N) * TAU) * edge]
    for (let i = 0; i < N && ring.length; i++) { const [a, b] = [on(i), on(i + 1)], side = (p: P2) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]), next: P2[] = []; ring.forEach((p, k) => { const q = ring[(k + 1) % ring.length], s = side(p), t = side(q); if (s >= 0) next.push(p); if (s >= 0 !== t >= 0) { const u = s / (s - t); next.push([lerp(p[0], q[0], u), lerp(p[1], q[1], u)]) } }); ring = next }
    if (ring.length < 3) return
    ring = ring.flatMap((p, k): P2[] => { const q = ring[(k + 1) % ring.length], n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.25)); return Array.from({ length: n }, (_, i): P2 => [lerp(p[0], q[0], i / n), lerp(p[1], q[1], i / n)]) }).map(([x, z]): P2 => { for (const s of flat) { const d = Math.hypot(x - s.x, z - s.z) || 0.01, r = s.wide + 0.22; if (d < r && s.wide > 1) return [s.x + ((x - s.x) / d) * r, s.z + ((z - s.z) / d) * r] } return [x, z] }).filter((p, i, all) => !i || Math.hypot(p[0] - all[i - 1][0], p[1] - all[i - 1][1]) > 0.02)
    const xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1]); lakes.push({ ring, y, box: [Math.min(...xs) - 0.5, Math.max(...xs) + 0.5, Math.min(...zs) - 0.5, Math.max(...zs) + 0.5] })
    kit.area(root, blue, ring, { y: y - 0.05, h: 0.055, soft: false })
  }
  for (const [metres, shore] of LAKES) lake(level(metres), Array.from({ length: shore.length / 2 }, (_, i): P2 => land.at(shore[i * 2], shore[i * 2 + 1])))
  const water = level(101); lake(water, POOL.map(([x, z]): P2 => [BOOM[0] + x * Math.cos(BOOM_TURN) + z * Math.sin(BOOM_TURN), BOOM[1] - x * Math.sin(BOOM_TURN) + z * Math.cos(BOOM_TURN)]))
  const { own: exact, draw: border_ } = readBorder(border, land), own = quick(rings(border, (a, b) => land.at(a, b)), exact)
  ways = plan(land.height); const { free } = ways
  /** The plain north-east of the city is the granary of the county: a patchwork. The rest is forest. */
  const acre = land.at(sites.acre[0], sites.acre[1]), woods = (metres: number, x: number, z: number) => Math.hypot(x - acre[0], z - acre[1]) > 1.25 && (metres > 235 + 40 * Math.sin(x * 1.3) || (Math.sin(x * 0.9 + 1.7) * Math.sin(z * 0.8 + x * 0.35) > 0.38 && metres > 90))
  const FIELDS = ['#a5cb68', '#8fbf5e', '#bcd36c', '#b3906a', '#97c463', '#8abb5c', '#86b659', '#a5cb68', '#9fc866', '#ddd066', '#92c161', '#a9cd6b']
  const NEAR: P2[] = Array.from({ length: 8 }, (_, i) => [Math.cos(i * 0.785), Math.sin(i * 0.785)]), around = known((x: number, z: number, r: number, is: (a: number, b: number) => boolean) => NEAR.some(([a, b]) => is(x + a * r, z + b * r))), inland = (x: number, z: number) => NEAR.filter(([a, b]) => own(x + a * 0.55, z + b * 0.55)).length > 5, sea = (x: number, z: number) => land.height(x, z) <= 0, [ox, oz] = land.at(59.92, 10.76)
  /** The real shore is finer than this ground, so slivers of our own beaches fall outside the border. They are ours all the same. */
  const ours = (x: number, z: number) => own(x, z) || inland(x, z) || (Math.hypot(x - ox, z - oz) > 1.9 && (around(x, z, 0.2, sea) || around(x, z, 0.4, sea)) && around(x, z, 0.4, own))
  const wet = (x: number, z: number) => land.height(x, z) <= 0.02 || lakes.some((l) => within(l.ring, x, z)), dry = (x: number, z: number, r: number) => !wet(x, z) && NEAR.every(([a, b]) => [r / 2, r].every((q) => land.height(x + a * q, z + b * q) > 0.1 && !wet(x + a * q, z + b * q)))
  // ---------- who lives where ----------
  const parade = PARADE.slice(1).flatMap((q, i): P2[] => { const p = PARADE[i]; return Array.from({ length: 12 }, (_, k): P2 => [lerp(p[0], q[0], k / 12), lerp(p[1], q[1], k / 12)]) })
  const taken = Object.values(sites).map(([a, b, r]) => { const [x, z] = land.at(a, b); return { x, z, r } }).concat(keep.map(([x, z, r]) => ({ x, z, r })))
  /** Is there room for something `r` wide? Between the roads, the sights and the neighbours, and not where the parade comes by. */
  const room = (x: number, z: number, r: number, crowd = 0.32) => free(x, z) > r && taken.every((o) => Math.hypot(o.x - x, o.z - z) > o.r + r) && parade.every(([a, b]) => Math.hypot(a - x, b - z) > r + crowd)
  const homes: Home[] = [], settle_ = (h: Omit<Home, 'turn'>, turn: number, r: number, wide: number) => { homes.push({ ...h, turn }); taken.push({ x: h.x, z: h.z, r }); plots.push({ x: h.x, z: h.z, r: wide, y: land.height(h.x, h.z) }) }, centres = TOWNS.map(([a, b]) => land.at(a, b))
  for (const [k, [, , n, big]] of TOWNS.entries()) {
    let done = 0
    for (let i = 0; i < 160 && done < n; i++) {
      const a = dice(i, k) * TAU, d = 0.12 + (0.95 + 0.5 * (i / 160)) * Math.sqrt(dice(i, k + 50)), x = centres[k][0] + Math.cos(a) * d, z = centres[k][1] + Math.sin(a) * d
      if (!own(x, z) || !dry(x, z, 0.34) || !land.level(x, z, 0.2, 0.17) || !room(x, z, 0.31) || free(x, z) < 0.36) continue
      settle_({ x, z, i, town: k, n: done, big: !!big && done < 4 }, 0.4 * Math.floor(dice(k, i) * 4), 0.31, 0.22); done++
    }
  }
  for (let i = 0, farms = 0; i < 1800 && farms < 34; i++) {
    const x = (dice(i, 11) - 0.5) * 36, z = (dice(i, 12) - 0.5) * 44; if (land.out(x, z) > 22.8 || !own(x, z) || woods(land.metres(x, z), x, z) || !dry(x, z, 0.7) || !land.level(x, z, 0.42, 0.13) || !room(x, z, 0.62)) continue
    settle_({ x, z, i, town: -1, n: farms, big: false }, dice(i, 13) * TAU, 0.7, 0.42); farms++
  }
  const mesh = land.build(kit, root, (m, steep, wobble, x, z) => {
    if (!ours(x, z)) return wobble > 0.5 ? '#bcc2b0' : '#b5bcaa'
    if (woods(m, x, z)) return wobble > 0.5 ? '#5f9a52' : '#578f4d'
    if (steep > 0.9 || m < 6) return wobble > 0.5 ? '#86b865' : '#7db05e'
    const u = Math.floor((x * 0.92 + z * 0.39) / 0.85), v = Math.floor((z * 0.92 - x * 0.39) / 0.62); return FIELDS[Math.floor(dice(u, v) * 11.99)]
  })
  border_(kit, root, { inside: (x, z) => land.out(x, z) < RIM.r - 0.25 && !inland(x, z) && !around(x, z, 0.42, sea) && !around(x, z, 0.22, sea) && free(x, z) > 0.12 && homes.every((h) => Math.hypot(h.x - x, h.z - z) > (h.town < 0 ? 0.6 : 0.36)) })
  const skin = surface(mesh); for (const w of ways.all) for (const p of w.pts) if (w.sort === 'river') p.wet = lakes.some((l) => within(l.ring, p.x, p.z))
  for (const w of ways.all) settle(w, skin, w.sort === 'river' ? 0.02 : w.sort === 'rail' ? 0.045 : 0.035)
  draw(kit, root, ways, blue)
  /** Where something this wide stands on the ground as it is drawn, and how far down its foundation has to go. */
  const footing = (x: number, z: number, w: number, d: number, turn = 0) => { const hs = [-1, -0.5, 0, 0.5, 1].flatMap((a) => [-1, -0.5, 0, 0.5, 1].map((b) => { const u = (a * w) / 2, v = (b * d) / 2; return skin(x + u * Math.cos(turn) + v * Math.sin(turn), z - u * Math.sin(turn) + v * Math.cos(turn)) })); return { y: Math.max(...hs), low: Math.min(...hs) } }
  /** Inside the border, and far enough from the logs along it. */
  const inner = (x: number, z: number, r: number) => own(x, z) && !around(x, z, r, (a, b) => !own(a, b))
  return { ...land, own, ours, inner, ways, free, room, homes, skin, footing, water, taken, woods, wet }
}

/** How far it is to the shore. */
/** How far it is to the shore, up to 0.5. */
function off(ring: P2[], x: number, z: number) { let d = 0.5; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [ax, az] = ring[j], dx = ring[i][0] - ax, dz = ring[i][1] - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); const ex = x - ax - t * dx, ez = z - az - t * dz; if (inReach(ex, ez, d)) d = Math.min(d, Math.hypot(ex, ez)) } return d }

/** The ground as it is drawn, in big triangles: a little above or below `height`. */
function surface(mesh: T.Mesh) {
  const a = mesh.geometry.attributes.position.array, C = 0.3, W = 180, bins: number[][] = Array.from({ length: W * W }), at = (v: number) => Math.floor(v / C) + W / 2
  for (let i = 0; i < a.length; i += 9) for (let u = at(Math.min(a[i], a[i + 3], a[i + 6])); u <= at(Math.max(a[i], a[i + 3], a[i + 6])); u++) for (let v = at(Math.min(a[i + 2], a[i + 5], a[i + 8])); v <= at(Math.max(a[i + 2], a[i + 5], a[i + 8])); v++) (bins[u * W + v] ??= []).push(i)
  return (x: number, z: number) => {
    for (const i of bins[at(x) * W + at(z)] ?? []) { const ax = a[i], az = a[i + 2], bx = a[i + 3], bz = a[i + 5], cx = a[i + 6], cz = a[i + 8], d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz), u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d, v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d; if (u > -1e-4 && v > -1e-4 && u + v < 1.0001) return u * a[i + 1] + v * a[i + 4] + (1 - u - v) * a[i + 7] }
    return 0
  }
}

/** Asking the border itself is slow: it has thousands of corners. Away from it, a grid of small squares knows the answer. */
function quick(all: P2[][], exact: (x: number, z: number) => boolean) {
  const CELL = 0.12, N = Math.ceil((2 * RIM.r + 2) / CELL), HALF = (N * CELL) / 2, inside = new Uint8Array(N * N), close = new Uint8Array(N * N), at = (v: number) => Math.floor((v + HALF) / CELL)
  const mark = (x: number, z: number) => { const c = at(x), r = at(z); for (let j = Math.max(0, r - 3); j <= Math.min(N - 1, r + 3); j++) close.fill(1, j * N + Math.min(N, Math.max(0, c - 3)), j * N + Math.min(N, Math.max(0, c + 4))) }
  for (const ring of all) {
    const cuts: number[][] = Array.from({ length: N }, () => [])
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [ax, az] = ring[j], [bx, bz] = ring[i], n = Math.ceil(Math.hypot(bx - ax, bz - az) / CELL) || 1; for (let k = 0; k <= n; k++) mark(ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n)
      for (let r = Math.max(0, at(Math.min(az, bz)) - 1); r <= Math.min(N - 1, at(Math.max(az, bz)) + 1); r++) { const z = (r + 0.5) * CELL - HALF; if (az > z !== bz > z) cuts[r].push(ax + ((z - az) / (bz - az)) * (bx - ax)) }
    }
    cuts.forEach((xs, r) => { xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) for (let c = Math.max(0, at(xs[i])); c <= Math.min(N - 1, at(xs[i + 1])); c++) inside[r * N + c] = 1 })
  }
  return (x: number, z: number) => { const c = at(x), r = at(z); if (c < 0 || r < 0 || c >= N || r >= N) return false; const k = r * N + c; return close[k] ? exact(x, z) : inside[k] === 1 }
}
