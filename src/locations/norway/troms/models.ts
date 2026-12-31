// The bigger models on the map of Troms.
import * as T from 'three'
import type { Kit } from '@/engine/kit'
import { dice, lerp } from '@/engine/ease'
import { doll } from '../more-romsdal/parts'
import { birch } from './parts'

/** Trondenes Church, about 1.6 long. The choir points along +z. `lid` is the roof, and there are people inside. */
export function church(kit: Kit, p: T.Object3D) {
  const wall = '#f3efe6', lid = kit.live(p), roof = '#7b4636'
  const room = (w: number, d: number, h: number, z: number) => { for (const s of [-1, 1]) { kit.box(p, wall, 0.07, h, d, s * w / 2, 0, z); kit.box(p, wall, w, h, 0.07, 0, 0, z + s * d / 2); for (const k of [-0.25, 0.2]) { kit.box(p, '#dcd3c2', 0.09, h * 0.52, 0.1, s * w / 2, h * 0.28, z + k * d); kit.box(p, kit.window, 0.1, h * 0.44, 0.065, s * w / 2, h * 0.32, z + k * d) } } kit.box(p, '#b89468', w, 0.02, d, 0, 0, z) }
  room(0.72, 0.95, 0.5, -0.3); room(0.52, 0.55, 0.42, 0.45)
  const roofed = (w: number, d: number, h: number, z: number) => { kit.cut(lid, wall, [[-w / 2, h], [w / 2, h], [0, h + w * 0.82]], d, 0, 0, z); for (const s of [-1, 1]) { const len = Math.hypot(w / 2, w * 0.82) + 0.1, r = kit.box(lid, roof, len, 0.05, d + 0.08, s * w * 0.27, h + w * 0.4, z); r.rotation.z = -s * Math.atan2(w * 0.82, w / 2) } }
  roofed(0.76, 1, 0.5, -0.3); roofed(0.56, 0.6, 0.42, 0.45)
  kit.rod(lid, '#e2b04a', [0, 1.08, -0.78], [0, 1.3, -0.78], 0.012); kit.rod(lid, '#e2b04a', [-0.05, 1.22, -0.78], [0.05, 1.22, -0.78], 0.012)
  kit.box(p, '#6a4632', 0.2, 0.3, 0.05, 0, 0, -0.8) // the door, in the west
  // The old wall for defence, with a gap for the gate.
  for (let i = 0; i < 15; i++) if (i !== 3) { const a = (i / 15) * Math.PI * 2; const b = kit.box(p, i % 2 ? '#a8a69c' : '#b7b4a8', 0.36, 0.13 + 0.05 * dice(i, 4), 0.12, Math.sin(a) * 0.86, -0.02, Math.cos(a) * 1.12 - 0.05); b.rotation.y = a }
  return lid
}

/** An hourglass, 1 high. `run(k)`: how much of the sand has run down. */
export function hourglass(kit: Kit, p: T.Object3D) {
  const g = kit.live(p), wood = '#8a5a34'
  for (const y of [-0.5, 0.44]) kit.disk(g, wood, 0.26, 0.06, 0, y, 0)
  for (const a of [0, 1, 2]) kit.rod(g, wood, [Math.sin(a * 2.1) * 0.22, -0.46, Math.cos(a * 2.1) * 0.22], [Math.sin(a * 2.1) * 0.22, 0.46, Math.cos(a * 2.1) * 0.22], 0.02)
  kit.lathe(g, kit.glass('#d8eef4', 0.35), [[0.18, -0.44], [0.19, -0.3], [0.03, 0], [0.19, 0.3], [0.18, 0.44]])
  const up = kit.live(g, 0, 0.03, 0), down = kit.live(g, 0, -0.43, 0), sand = '#f0c25a'
  kit.lathe(up, sand, [[0.015, 0], [0.16, 0.27], [0, 0.29]]); kit.lathe(down, sand, [[0.17, 0], [0.12, 0.14], [0, 0.26]])
  return Object.assign(g, { run(k: number) { up.scale.set(1 - 0.6 * k, Math.max(0.02, 1 - k), 1 - 0.6 * k); down.scale.set(0.4 + 0.6 * k, Math.max(0.02, k), 0.4 + 0.6 * k) } })
}

/** Målselvfossen, with its stairs for salmon on the right. Falls towards +z. Returns the pools, from the bottom up. */
export function rapids(kit: Kit, p: T.Object3D) {
  const rock = ['#7d828a', '#8d9198', '#6f747d'], foam = '#f4fafc', river = kit.water('#1f6290', '#7fc3d8'), steps = [[0.95, 0.1], [0.45, 0.26], [0, 0.42], [-0.45, 0.6]] as const
  steps.forEach(([z, y], i) => {
    kit.box(p, rock[i % 3], 1.5, y + 0.3, 0.56, 0.1, -0.3, z); kit.box(p, river, 0.86, 0.02, 0.5, -0.18, y, z)
    if (!i) return
    for (let k = 0; k < 6; k++) { const w = 0.1 + 0.1 * dice(k, i), f = kit.box(p, k % 3 ? foam : '#cfe8ef', w, 0.2, 0.025, -0.52 + k * 0.137, y - 0.17, z + 0.3 + 0.03 * dice(i, k)); f.rotation.x = -0.35 } // white water down the step, broken up by rocks
    for (let k = 0; k < 4; k++) kit.ball(p, rock[(k + i) % 3], 0.07 + 0.05 * dice(k, i + 5), -0.6 + 0.9 * dice(i, k + 3), y - 0.02, z + 0.24, 0.07, 0.08)
  })
  for (let i = 0; i < 16; i++) kit.ball(p, foam, 0.04 + 0.05 * dice(i, 2), -0.6 + 0.85 * dice(i, 1), 0.1, 1.2 + 0.16 * dice(i, 5), 0.03)
  for (let i = 0; i < 9; i++) kit.ball(p, rock[i % 3], 0.13 + 0.09 * dice(i, 8), i < 5 ? -0.72 - 0.08 * dice(i, 9) : 0.92, lerp(0, 0.45, 1 - (i % 5) / 4), 1.1 - (4 - (i % 5)) * 0.42, 0.16)
  const pools: [number, number, number][] = []
  for (let i = 0; i < 6; i++) { const z = 1.1 - i * 0.3, y = 0.08 + i * 0.105; kit.box(p, '#c9c7bf', 0.42, y + 0.12, 0.3, 0.62, 0, z); kit.box(p, river, 0.32, 0.02, 0.22, 0.62, y + 0.11, z); kit.box(p, foam, 0.14, 0.11, 0.03, 0.62, y + 0.01, z + 0.15); pools.push([0.62, y + 0.13, z]) }
  for (const [x, z] of [[-0.85, 0.2], [-0.9, -0.5], [1.05, -0.4], [1.08, 0.3]]) kit.spruce(p, x, z, 0.62, 0.02, { color: '#3f6b46' })
  return pools
}

/** Mollisfossen in its canyon, about 1.9 high. The river runs in front, from right to left. */
export function canyon(kit: Kit, p: T.Object3D) {
  const tone = ['#84807c', '#77726e', '#938c84', '#6a6664']
  // One wall of layered rock with a notch in the middle, bent around the pool, and the plateau on top.
  const U = 22, L = 7, pos: number[] = [], col: number[] = [], c = new T.Color(), rim = (i: number) => 1.72 - 0.2 * Math.abs(i / U - 0.5) * 2 + 0.12 * dice(i, 3), notch = (i: number) => Math.exp(-(((i / U - 0.5) / 0.045) ** 2))
  const v = (i: number, j: number) => { const u = (i / U) * 2 - 1, k = Math.min(1, j / L), h = rim(i), over = j > L ? 1 : 0; return [u * 1.42, over ? h - 0.05 : k * h - (k === 1 ? 0.12 * notch(i) : 0), -0.42 + 0.5 * u * u - 0.2 * notch(i) - 0.22 * k * k - over * (0.75 + 0.5 * u * u) + (over ? 0 : 0.13 * (dice(i, j) - 0.5))] }
  for (let i = 0; i < U; i++) for (let j = 0; j <= L; j++) for (const t of [[v(i, j), v(i + 1, j), v(i, j + 1)], [v(i + 1, j), v(i + 1, j + 1), v(i, j + 1)]]) { c.set(j === L ? (dice(i, 1) > 0.5 ? '#b5843c' : '#a59e4c') : tone[j % 4]).multiplyScalar(0.94 + 0.12 * dice(i * 2 + t[2][0], j)); for (const q of t) { pos.push(...q); col.push(c.r, c.g, c.b) } }
  const wall = kit.mesh(p, kit.colored(pos, col), '#ffffff'); wall.name = 'cliff'
  for (let i = 0; i < 13; i++) { const u = -1.25 + i * 0.21; if (Math.abs(u) > 0.15) birch(kit, p, u, -0.85 + 0.45 * u * u - 0.15 * dice(i, 3), 0.3 + 0.1 * dice(i, 2), rim(Math.round(((u / 1.42 + 1) / 2) * U)) - 0.09) }
  for (let i = 0; i < 12; i++) if (i < 2 || i > 9) kit.ball(p, tone[i % 4], 0.1 + 0.09 * dice(i, 6), -1.2 + i * 0.22, 0.03, 0.02 + 0.3 * ((i - 5.5) / 5.5) ** 2 + 0.08 * dice(i, 7), 0.1)
  // The brook on the plateau, and the fall: thin at the lip, a wide veil at the foot, in front of the wall all the way.
  const river = kit.water('#1f6290', '#7fc3d8'), lip = 1.72 - 0.02
  kit.box(p, river, 0.13, 0.02, 0.62, 0, lip - 0.02, -1.13)
  for (const [n, hue, wide, out] of [[0, '#c4e0ea', 0.34, 0], [1, '#e8f4f9', 0.22, 0.03], [2, '#ffffff', 0.1, 0.055]] as const) {
    const veil: number[] = [], M = 14, edge = (m: number, s: number) => { const q = m / M, w = 0.05 + wide * q ** 1.3 * (0.75 + 0.5 * dice(m * 2 + s, n + 4)); return [s ? w / 2 : -w / 2, lip * (1 - q) + 0.03, -0.8 + 0.34 * Math.sqrt(q) * (0.6 + 0.4 * q) + out + 0.05 * Math.sin(Math.PI * Math.min(1, q * 5))] }
    for (let m = 0; m < M; m++) veil.push(...edge(m, 0), ...edge(m + 1, 0), ...edge(m, 1), ...edge(m, 1), ...edge(m + 1, 0), ...edge(m + 1, 1))
    const c2 = new T.Color(hue); kit.mesh(p, kit.colored(veil, veil.map((_, q) => [c2.r, c2.g, c2.b][q % 3])), '#ffffff')
  }
  for (let i = 0; i < 11; i++) kit.ball(p, '#ffffff', 0.07 + 0.05 * dice(i, 8), -0.27 + 0.054 * i, 0.06, -0.36 + 0.14 * dice(i, 9), 0.06)
  // The river comes past, with a bay in to the foot of the fall.
  for (const [w, d, z, y] of [[1.42, 0.42, 0.6, -0.018], [0.78, 0.62, 0.05, -0.014]]) kit.disk(p, river, 1, 0.045, 0, y, z, 1, 28).scale.set(w, 1, d)
  for (let i = 0; i < 6; i++) if (i !== 3 && i !== 4) birch(kit, p, -1.3 + i * 0.43, 1.1 + 0.08 * dice(i, 1), 0.36, 0) // not where Reisa leaves
}

/** A river boat, long and thin, along +x. */
export function longboat(kit: Kit, p: T.Object3D) {
  const g = kit.live(p), b = kit.boat(g, 0, 0, { len: 1.05, color: '#b98a54', cabin: '' }); b.scale.z = 0.5
  kit.box(g, '#2b2f3a', 0.07, 0.14, 0.06, -0.54, 0.05, 0)
  return g
}

/** The Anna Rogde, 1.5 long, along +x. `set(k)` hoists the sails. */
export function schooner(kit: Kit, p: T.Object3D) {
  const g = kit.live(p), hull = kit.boat(g, 0, 0, { len: 1.35, color: '#2f3a44', cabin: '' }), cloth = '#f2e6cc', sails: T.Object3D[] = []
  kit.box(hull, '#c9a26a', 1, 0.02, 0.34, -0.12, 0.15, 0); kit.box(g, '#f4f1ea', 0.22, 0.1, 0.16, -0.42, 0.16, 0); kit.rod(g, '#7a5636', [0.6, 0.14, 0], [0.98, 0.3, 0], 0.016)
  for (const x of [-0.25, 0.25]) { kit.rod(g, '#8a6a4c', [x, 0.1, 0], [x, 1.25, 0], 0.02); const s = kit.live(g, x, 0.32, 0.01); kit.cut(s, cloth, [[-0.02, 0], [-0.44, 0.02], [-0.36, 0.56], [-0.02, 0.76]], 0.012); sails.push(s) }
  for (const [a, b] of [[0.92, 0.28], [0.7, 0.2]]) { const s = kit.live(g, a, b, 0); kit.cut(s, cloth, [[0, 0], [-0.4, 0.05], [0.26 - a, 1.12 - b]], 0.012); sails.push(s) }
  kit.flag(g, -0.64, 0.12, 0, { h: 0.4 }).scale.setScalar(0.6)
  return Object.assign(g, { set(k: number) { sails.forEach((s) => (s.scale.y = Math.max(0.05, k))) } })
}

/** The griffin of Bjarkøy, all gold. Faces +x. `flap(k)`. */
export function griffin(kit: Kit, p: T.Object3D) {
  const g = kit.live(p), gold = new T.MeshStandardMaterial({ color: '#f0b93a', roughness: 0.35, metalness: 0.25 }), dark = '#c98a1e'
  kit.ball(g, gold, 0.24, 0, 0.3, 0, 0.12, 0.1); kit.ball(g, gold, 0.13, 0.17, 0.38, 0, 0.16, 0.1); kit.ball(g, gold, 0.09, 0.24, 0.57, 0)
  const beak = kit.cone(g, '#fff1c4', 0.04, 0.12, 0.31, 0.56, 0, 6); beak.rotation.z = -Math.PI / 2 - 0.3
  for (const s of [-1, 1]) { kit.cone(g, gold, 0.025, 0.09, 0.21, 0.63, s * 0.045, 5); kit.ball(g, '#2b2018', 0.014, 0.3, 0.59, s * 0.05); kit.rod(g, gold, [0.16, 0.3, s * 0.06], [0.24, 0.02, s * 0.07], 0.025); kit.rod(g, gold, [-0.16, 0.28, s * 0.07], [-0.14, 0.02, s * 0.08], 0.032) }
  kit.tube(g, gold, [[-0.22, 0.32, 0], [-0.36, 0.38, 0], [-0.4, 0.55, 0], [-0.32, 0.62, 0]], 0.018); kit.ball(g, dark, 0.045, -0.31, 0.63, 0)
  const wings = [-1, 1].map((s) => { const w = kit.live(g, 0.06, 0.44, s * 0.06); for (let i = 0; i < 4; i++) { const f = kit.ball(w, i % 2 ? dark : gold, 0.07, -0.05 - i * 0.055, 0.03, s * (0.2 - i * 0.025), 0.018, 0.22 - i * 0.02); f.rotation.y = s * (0.15 + i * 0.12) } return w })
  return Object.assign(g, { flap(k: number) { wings.forEach((w, i) => (w.rotation.x = (i ? -1 : 1) * k)) } })
}

/** A Sámi tent. */
export function lavvu(kit: Kit, p: T.Object3D, x: number, z: number, size = 1, color = '#efe6d2') {
  const g = kit.group(p, x, 0, z); g.scale.setScalar(size)
  kit.cone(g, color, 0.34, 0.6, 0, 0, 0, 10); kit.box(g, '#5a4636', 0.12, 0.26, 0.05, 0, 0, 0.27).rotation.x = -0.5
  for (let i = 0; i < 5; i++) kit.rod(g, '#6b4a35', [0, 0.5, 0], [Math.sin(i * 1.26) * 0.1, 0.72, Math.cos(i * 1.26) * 0.1], 0.01)
  return g
}
/** A small training plane, or with `jet` a fighter. Along +x. */
export function plane(kit: Kit, p: T.Object3D, jet = false) {
  const g = kit.live(p), c = jet ? '#7d8791' : '#f2c23c'
  if (jet) { const n = kit.cone(g, c, 0.08, 0.75, -0.3, 0.06, 0, 6); n.rotation.z = -Math.PI / 2; kit.cut(g, '#6d7680', [[-0.32, 0], [0.12, 0], [-0.22, 0.36], [-0.34, 0.36]], 0.02, 0, 0.06, 0).rotation.x = Math.PI / 2; kit.cut(g, '#6d7680', [[-0.32, 0], [0.12, 0], [-0.22, -0.36], [-0.34, -0.36]], 0.02, 0, 0.06, 0).rotation.x = Math.PI / 2; for (const s of [-1, 1]) kit.cut(g, c, [[-0.34, 0], [-0.16, 0], [-0.3, 0.17], [-0.38, 0.17]], 0.015, 0, 0.08, s * 0.08).rotation.x = s * 0.3; kit.ball(g, '#2c3a4a', 0.09, 0.12, 0.09, 0, 0.035, 0.035); return Object.assign(g, { prop: kit.live(g) }) }
  kit.ball(g, c, 0.28, 0, 0.12, 0, 0.065, 0.06); kit.ball(g, '#9fd0e4', 0.1, 0.05, 0.17, 0, 0.055, 0.05); kit.box(g, c, 0.13, 0.018, 0.86, 0.06, 0.16, 0); kit.box(g, c, 0.08, 0.015, 0.28, -0.25, 0.14, 0); kit.box(g, '#ba1f33', 0.08, 0.13, 0.018, -0.25, 0.14, 0)
  for (const s of [-1, 1]) kit.ball(g, '#22242c', 0.03, 0.03, 0.03, s * 0.1)
  const prop = kit.live(g, 0.29, 0.12, 0); kit.box(prop, '#3a3d46', 0.015, 0.24, 0.025, 0, -0.12, 0)
  return Object.assign(g, { prop })
}
/** People on benches in rows, looking along +z. */
export const crowd = (kit: Kit, p: T.Object3D, spots: [number, number, number][], size: number, coats = ['#8a4038', '#3f5f7a', '#6b7a45', '#a9803c', '#5a4a6c', '#4c6b66']) => spots.map(([x, y, z], i) => { const d = doll(kit, p, coats[i % coats.length], { skirt: i % 2 ? '#4a4048' : undefined, scarf: i % 2 ? ['#f0e6d2', '#c8372d', '#33638c'][i % 3] : undefined, hair: ['#6d4630', '#c9a25a', '#8a8580'][i % 3] }); d.position.set(x, y, z); d.scale.setScalar(size); return d })
