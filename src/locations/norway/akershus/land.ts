// The ground of Akershus: real heights, real lakes, and level sites for what stands on them.
import type { Kit, P2 } from '@/engine/kit'
import type * as T from 'three'
import { readBorder, rings, within } from '@/engine/border'
import { dice, lerp, ramp } from '@/engine/ease'
import { readRelief, type ReliefData } from '@/engine/relief'
import border from './border.json'
import data from './relief.json'
import { LAKES, RIVERS } from './water'
import { trail } from './parts'

export const RIM = { r: 24, squeeze: 0.88 }
const RISE = 1.7, BANK = 0.12, PER_KM = 0.335
export type Site = [lat: number, lon: number, r: number]

export function ground(kit: Kit, root: T.Object3D, sites: Record<string, Site>) {
  const flat: { x: number; z: number; r: number; y: number }[] = [], lakes: { ring: P2[]; y: number; box: number[] }[] = []
  const shape = (y: number, x: number, z: number) => {
    if (y > 0) for (const s of flat) { const d = Math.hypot(x - s.x, z - s.z); if (d < s.r * 1.5) y = lerp(s.y, y, ramp(d, s.r, s.r * 1.5)) }
    for (const { ring, y: top, box } of lakes) {
      if (x < box[0] || x > box[1] || z < box[2] || z > box[3]) continue
      let d = 9; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [ax, az] = ring[j], dx = ring[i][0] - ax, dz = ring[i][1] - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); d = Math.min(d, Math.hypot(x - ax - t * dx, z - az - t * dz)) }
      if (within(ring, x, z)) y = Math.min(y, top - 0.02 - Math.min(0.06, d)); else if (d < 0.5) y = Math.max(top + 0.03 * ramp(d, 0, 0.2), lerp(top, y, ramp(d, 0.05, 0.5)))
    }
    return y
  }
  const land = readRelief(data as ReliefData, { perKm: PER_KM, rise: RISE, rim: RIM.r - 0.05, squeeze: RIM.squeeze, center: [60.0, 11.05], bank: BANK, shape })
  const level = (metres: number) => BANK + (metres / 1000) * RISE
  for (const [lat, lon, r] of Object.values(sites)) { const [x, z] = land.at(lat, lon); flat.push({ x, z, r, y: level(land.metres(x, z)) }) }
  const blue = kit.water('#2f7fa6', '#8fd0dc')
  for (const [metres, shore] of LAKES) {
    const ring = Array.from({ length: shore.length / 2 }, (_, i): P2 => land.at(shore[i * 2], shore[i * 2 + 1])).map(([x, z]): P2 => { const d = land.out(x, z), k = d > RIM.r - 0.3 ? (RIM.r - 0.3) / d : 1; return [x * k, z * k] }).filter((p, i, all) => !i || Math.hypot(p[0] - all[i - 1][0], p[1] - all[i - 1][1]) > 0.02)
    if (ring.every(([x, z]) => land.out(x, z) > RIM.r - 0.6)) continue
    const xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1]), y = level(metres); lakes.push({ ring, y, box: [Math.min(...xs) - 0.5, Math.max(...xs) + 0.5, Math.min(...zs) - 0.5, Math.max(...zs) + 0.5] })
    kit.area(root, blue, ring, { y: y - 0.05, h: 0.055, soft: false })
  }
  const { own: exact, draw } = readBorder(border, land), own = quick(rings(border, (a, b) => land.at(a, b)), exact)
  /** The plain north-east of the city is the granary of the county: a patchwork. The rest is forest. */
  const woods = (metres: number, x: number, z: number) => metres > 235 + 40 * Math.sin(x * 1.3) || (Math.sin(x * 0.9 + 1.7) * Math.sin(z * 0.8 + x * 0.35) > 0.38 && metres > 90)
  const FIELDS = ['#a5cb68', '#8fbf5e', '#bcd36c', '#b3906a', '#97c463', '#8abb5c', '#86b659', '#a5cb68', '#9fc866', '#ddd066', '#92c161', '#a9cd6b']
  const NEAR: P2[] = Array.from({ length: 8 }, (_, i) => [Math.cos(i * 0.785), Math.sin(i * 0.785)]), around = (x: number, z: number, r: number, is: (a: number, b: number) => boolean) => NEAR.some(([a, b]) => is(x + a * r, z + b * r)), inland = (x: number, z: number) => NEAR.filter(([a, b]) => own(x + a * 0.55, z + b * 0.55)).length > 5, sea = (x: number, z: number) => land.height(x, z) <= 0, [ox, oz] = land.at(59.92, 10.76)
  /** The real shore is finer than this ground, so slivers of our own beaches fall outside the border. They are ours all the same. */
  const ours = (x: number, z: number) => own(x, z) || inland(x, z) || (Math.hypot(x - ox, z - oz) > 1.9 && (around(x, z, 0.2, sea) || around(x, z, 0.4, sea)) && around(x, z, 0.4, own))
  land.build(kit, root, (m, steep, wobble, x, z) => {
    if (!ours(x, z)) return wobble > 0.5 ? '#bcc2b0' : '#b5bcaa'
    if (woods(m, x, z)) return wobble > 0.5 ? '#5f9a52' : '#578f4d'
    if (steep > 0.9 || m < 6) return wobble > 0.5 ? '#86b865' : '#7db05e'
    const u = Math.floor((x * 0.92 + z * 0.39) / 0.85), v = Math.floor((z * 0.92 - x * 0.39) / 0.62); return FIELDS[Math.floor(dice(u, v) * 11.99)]
  })
  draw(kit, root, { inside: (x, z) => land.out(x, z) < RIM.r - 0.25 && !inland(x, z) && !around(x, z, 0.42, sea) && !around(x, z, 0.22, sea) })
  /** The rivers go round what stands on level ground, and not under the runway. */
  const aside = ([x, z]: P2): P2 => { for (const s of flat) { const d = Math.hypot(x - s.x, z - s.z) || 0.01; if (d < s.r * 1.12 && s.r > 0.7 && s.r !== 0.95) return [s.x + ((x - s.x) / d) * s.r * 1.12, s.z + ((z - s.z) / d) * s.r * 1.12] } return [x, z] }
  const streams: P2[] = []
  for (const [wide, course] of RIVERS) {
    const pts = Array.from({ length: course.length / 2 }, (_, i): P2 => aside(land.at(course[i * 2], course[i * 2 + 1]))), runs: P2[][] = [[]]
    for (const p of pts) if (land.out(...p) < RIM.r - 0.3) runs[runs.length - 1].push(p); else if (runs[runs.length - 1].length) runs.push([])
    for (const r of runs) if (r.length > 2) { const m = trail(kit, root, blue, r, wide, land.height, 0.045); streams.push(...m.curve.getSpacedPoints(Math.ceil(m.curve.getLength() / 0.2)).map((p): P2 => [p.x, p.z])) }
  }
  return { ...land, own, ours, streams, woods, level: (x: number, z: number, r = 0.3, most = 0.12) => land.level(x, z, r, most), wet: (x: number, z: number) => land.height(x, z) <= 0.02 || lakes.some((l) => within(l.ring, x, z)) }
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
