// The town of Kongsberg: bridges, the station, houses along the streets, and the forest around it.
import * as T from 'three'
import type { Kit, P2 } from '@/engine/kit'
import { carries } from '@/core/voyage'
import { dice } from '@/engine/ease'
import { GAMLEBRUA, JUMP, MINT, NYBRUA, R, SQUARE, STATION, deck, mid, own, river, ways } from './land'
import type { Height } from './ways'

const PAINT = ['#f3ead8', '#d9a95a', '#b9583f', '#e8d6a8', '#f6f3ea', '#8fa58a', '#c98a5a', '#a8483a'], STONE = '#a7a196'
const inSquare = (x: number, z: number, more: number) => Math.hypot((x - SQUARE.x) / (SQUARE.a + more), (z - SQUARE.z) / (SQUARE.b + more)) < 1

export function bridges(kit: Kit, root: T.Object3D) {
  /** Sides, railings and pillars. The street itself runs over it already. */
  const span = (name: string, [a, b]: [P2, P2], wide: number, color: string, rail: string) => {
    const m = mid([a, b]), e = deck(name, [a, b]), long = Math.hypot(b[0] - a[0], b[1] - a[1]), g = kit.group(root, m[0], (e.a.y + e.b.y) / 2, m[1]); g.rotation.set(0, -Math.atan2(b[1] - a[1], b[0] - a[0]), Math.atan2(e.b.y - e.a.y, long), 'YXZ')
    kit.box(g, color, long, 0.08, wide, 0, -0.105, 0); for (const s of [-1, 1]) { kit.box(g, color, long, 0.05, (wide - 0.38) / 2 + 0.01, 0, -0.03, s * (wide + 0.38) / 4); kit.box(g, rail, long, 0.025, 0.025, 0, 0.17, (s * wide) / 2 - s * 0.02); for (let i = 0; i <= 8; i++) kit.box(g, rail, 0.02, 0.17, 0.02, (i / 8 - 0.5) * (long - 0.02), 0.01, (s * wide) / 2 - s * 0.02) }
    for (const x of [-0.36, 0.36]) kit.box(g, '#a9a59b', 0.1, 0.62, wide * 0.8, x, -0.7, 0)
    return g
  }
  const nybrua = span('main', NYBRUA, 0.54, '#d8d2c4', '#3a4660'); span('east', GAMLEBRUA, 0.5, '#c9b89a', '#7a5a3a')
  // Where a line passes over another one, or over the river: beams along its sides.
  for (const name of ['rail', 'north']) {
    const w = ways.way(name); w.dots.forEach((p, i) => {
      const n = w.dots[i + 1]; if (!p.open || !n) return
      for (const s of [-1, 1]) { const x = (p.x + n.x) / 2 - p.dz * s * (w.half + 0.02), z = (p.z + n.z) / 2 + p.dx * s * (w.half + 0.02), g = kit.group(root, x, (p.y + n.y) / 2, z); g.rotation.set(0, Math.atan2(-p.dz, p.dx), Math.atan2(n.y - p.y, 0.1), 'YXZ'); if (w.rail) { kit.box(g, '#5f6b78', 0.104, 0.15, 0.025, 0, -0.08, 0); kit.box(g, '#74818f', 0.104, 0.018, 0.045, 0, 0.07, 0) } else { kit.box(g, '#8d929c', 0.104, 0.02, 0.02, 0, 0.13, 0); kit.box(g, STONE, 0.104, 0.09, 0.025, 0, -0.08, 0); if (i % 2) kit.box(g, '#8d929c', 0.016, 0.13, 0.016, 0, 0, 0) } }
      const off = river.off(p.x, p.z), next = river.off(n.x, n.z); if (w.rail && (off - 0.33) * (next - 0.33) < 0) { const g = kit.group(root, p.x, p.y - 0.08, p.z); g.rotation.y = Math.atan2(-p.dz, p.dx); kit.box(g, '#a9a59b', 0.1, 0.6, 0.24, 0, -0.6, 0) }
    })
  }
  return nybrua
}

export function town(kit: Kit, root: T.Object3D, ground: Height) {
  /** Stands on the highest of its corners, with stone under the others. */
  const stand = (x: number, z: number, turn: number, w: number, d: number) => { const c = Math.cos(turn), s = Math.sin(turn), ys = [-1, 0, 1].flatMap((a) => [-1, 0, 1].map((b) => { const u = (a * w) / 2, v = (b * d) / 2; return ground(x + u * c + v * s, z - u * s + v * c) })), lo = Math.min(...ys), y = Math.max(...ys) + 0.012; return { y, lo, base() { const g = kit.group(root, x, lo - 0.05, z); g.rotation.y = turn; kit.box(g, STONE, w + 0.03, y - lo + 0.05, d + 0.03) } } }
  // The station, between its street and the track, and a platform on the other side of the house.
  const rail = ways.way('rail'), s = rail.dots.reduce((b, d, i) => (Math.hypot(d.x - STATION[0], d.z - STATION[1]) < Math.hypot(rail.dots[b].x - STATION[0], rail.dots[b].z - STATION[1]) ? i : b), 0), q = rail.dots[s], turn = Math.atan2(-q.dz, q.dx), side = Math.sign((STATION[0] - q.x) * -q.dz + (STATION[1] - q.z) * q.dx), put = (o: number): P2 => [q.x - q.dz * side * o, q.z + q.dx * side * o]
  { const [x, z] = put(0.8), g = kit.group(root, x, 0, z), [px, pz] = put(0.32), p = kit.group(root, px, 0, pz); g.rotation.y = turn + (side < 0 ? Math.PI : 0); p.rotation.y = turn
    stand(x, z, g.rotation.y, 1.16, 0.46).base(); const top = stand(x, z, g.rotation.y, 1.16, 0.46).y
    const h = carries(kit.group(g, 0, top, 0), 'sorland'); kit.house(h, '#d9c08a', 0, 0, { w: 0.44, d: 1.14, h: 0.36, turn: Math.PI / 2, roof: '#6a4a42', door: false, pitch: 0.5 }); for (const v of [-1, 1]) { kit.box(h, '#fff8ec', 0.18, 0.29, 0.03, 0, 0, v * 0.22); kit.box(h, '#5a3528', 0.13, 0.25, 0.045, 0, 0, v * 0.22) } kit.sign(h, 'KONGSBERG', 0.07, 0, 0.3, 0.255, { bg: '#24507a', ink: '#ffffff' })
    kit.box(p, '#c4bfb4', 1.9, 0.09, 0.2, 0, q.y - 0.05, 0); kit.box(p, '#f4f1ea', 1.9, 0.006, 0.025, 0, q.y + 0.04, -side * 0.075) }

  // ---------- houses, in rows along the streets, with their doors to them ----------
  const taken: [number, number, number][] = [[MINT[0], MINT[1], 0.75], [STATION[0], STATION[1], 0.75], [STATION[0] + 0.45, STATION[1] + 0.35, 0.45], [JUMP[0], JUMP[1], 2.2], [JUMP[0] + 1.8, JUMP[1] - 0.6, 1.3]], homes: [number, number, number][] = []
  const inHill = (x: number, z: number, more = 0) => { const [u, v] = own(x, z); return v < 2.1 + more && Math.abs(u) < 5.7 + more && v > -9 }
  const free = (x: number, z: number, r: number) => taken.every(([a, b, c]) => Math.hypot(x - a, z - b) > c + r) && homes.every(([a, b, c]) => Math.hypot(x - a, z - b) > c + r) && !inSquare(x, z, r + 0.03) && river.off(x, z) > 0.72 + r && Math.hypot(x, z) < R - 0.9 && !inHill(x, z, 0.3)
  let count = 0
  const row = (name: string, thick: number, from: number, to: number, kind: 'wood' | 'town' | 'work' = 'wood') => {
    const w = ways.way(name); for (const k of [-1, 1]) for (let i = Math.round(from / 0.1); i < Math.min(w.dots.length, to / 0.1); i++) {
      const p = w.dots[i], n = count + 1, big = kind === 'work' || (kind === 'town' && dice(n, 13) > 0.62), W = kind === 'work' ? 1 : big ? 0.72 : 0.4, D = big ? 0.54 : 0.5, o = w.half + D / 2 + 0.2, x = p.x - p.dz * k * o, z = p.z + p.dx * k * o, r = big ? W / 2 + 0.1 : 0.375
      if (p.open || dice(i, k + 5) > thick || !free(x, z, r) || ways.near(x, z).d < D / 2 + 0.16 || ways.near(x, z, (v) => v.rail).d < 0.5) continue
      const face = Math.atan2(p.x - x, p.z - z), t = stand(x, z, face, W, D); if (t.y - t.lo > 0.16) continue
      t.base(); homes.push([x, z, r]); count++
      if (big) kit.block(root, kind === 'work' ? ['#dfe3e6', '#9fb2bf', '#c9cfd3'][count % 3] : ['#e6dccb', '#c9b9a0', '#d6d9da'][count % 3], W, kind === 'work' ? 0.62 : 0.6 + 0.26 * dice(n, 14), D, x, z, { y: t.y, turn: face })
      else kit.house(root, PAINT[Math.floor(dice(n, 15) * 8)], x, z, { w: W, d: D, h: name === 'grend' || name === 'eiker' ? 0.32 : 0.37, y: t.y, turn: face, roof: ['#8a4c3a', '#5a4a4a', '#9a5a42', '#59626b'][n % 4], chimney: n % 2 > 0 })
    }
  }
  const long = (name: string) => ways.way(name).len
  row('storgata', 1, 0.3, 9, 'town'); row('main', 1, long('main') - 5.2, 99); row('west', 1, 0.3, 99); row('glabak', 0.9, 0.3, 99, 'town'); row('main', 0.7, 7.4, long('main') - 7, 'town'); row('north', 0.8, 0.6, 4.6); row('east', 0.6, 0.4, 99); row('south', 0.8, 0.4, 2.6); row('south', 0.5, 3, 5.4, 'work'); row('grend', 0.05, 0.5, 8.5); row('eiker', 0.06, 0.5, 5); row('main', 0.03, 1.5, 7)

  // ---------- trees ----------
  const trees: P2[] = []
  for (let i = 0; i < 2600; i++) {
    const x = (dice(i, 1) * 2 - 1) * R, z = (dice(i, 2) * 2 - 1) * R, d = Math.hypot(x, z), [u, v] = own(x, z), up = v < -1.15 && Math.abs(u) < 5
    if (d > R - 0.35 || river.off(x, z) < 1 || ways.near(x, z).d < (ways.near(x, z, (w) => w.rail).d < 0.3 ? 0.3 : 0.24) || (!up && inHill(x, z)) || inSquare(x, z, 0.2) || taken.some(([a, b, c]) => Math.hypot(x - a, z - b) < c + 0.2) || homes.some(([a, b, c]) => Math.hypot(x - a, z - b) < c + 0.24) || trees.some(([a, b]) => Math.hypot(x - a, z - b) < 0.36)) continue
    if (Math.hypot(u + 0.85, v + 1.5) < 1.25) continue // the meadow of the ox
    const y = ground(x, z), wood = up ? y < 4.6 : d > 8.6 || (d > 6 && dice(i, 6) > 0.5) || dice(i, 3) > 0.82; if (!wood || (up && dice(i, 4) > 0.75)) continue
    trees.push([x, z]); if (dice(i, 5) > 0.28) kit.spruce(root, x, z, 0.45 + 0.3 * dice(i, 6), y - 0.03, { color: i % 2 ? '#37704a' : '#2f6344' }); else kit.tree(root, x, z, 0.42 + 0.18 * dice(i, 6), y - 0.03, ['#7db356', '#8fbf5e', '#6ca04e'][i % 3])
  }
  /** Where a train stops: halfway along the platform. */
  return { stop: s * (rail.len / (rail.dots.length - 1)), homes: homes.length }
}
