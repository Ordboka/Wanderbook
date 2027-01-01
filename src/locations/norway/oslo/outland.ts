// The land around Oslo belongs to others, so it is pale. But it is not empty: there is forest nearly all the way round, farms in between, and a town where there really is one.
import * as T from 'three'
import { TAU, dice } from '@/engine/ease'
import type { Kit, P2 } from '@/engine/kit'
import { PALE } from '@/engine/outskirts'

/** The towns next door, by where they are on this map: Sandvika, Lillestrøm, Kolbotn and Ski, Nesodden. */
const TOWNS: [a: number, r: number, wide: number, houses: number][] = [[186, 28.6, 3.2, 34], [203, 28.8, 2.2, 14], [352, 28.6, 3, 34], [72, 28.8, 2.6, 26], [20, 29, 2.2, 14], [308, 29, 2, 10]]

export function outland(kit: Kit, root: T.Object3D, { rim, up, free }: { rim: number; up: (x: number, z: number) => number; /** Pale ground with nothing on it, this far from any road or shore. */ free: (x: number, z: number, m: number) => boolean }) {
  const needles = [0, 1].map((i) => new T.ConeGeometry(0.3 - i * 0.09, 0.5, 6, 1, true).translate(0, 0.34 + i * 0.3, 0)), crown = new T.SphereGeometry(0.3, 6, 4).translate(0, 0.42, 0)
  const FIR = ['#97ab92', '#8fa48d', '#a1b298'], LEAF = ['#aebd9b', '#b6c3a2'], WALL = [PALE.wall, PALE.wall2, '#dedccb', '#dad3c6'], ROOF = [PALE.roof, PALE.dark, '#b9aea2']
  const house = (x: number, z: number, n: number, s = 1) => {
    const g = kit.group(root, x, up(x, z) - 0.03, z), w = 0.34, d = 0.46, h = 0.26, rise = 0.17; g.rotation.y = dice(n, 2) * TAU; g.scale.setScalar(s)
    kit.cut(g, WALL[n % 4], [[-w / 2, 0], [w / 2, 0], [w / 2, h], [0, h + rise], [-w / 2, h]], d)
    for (const e of [-1, 1]) kit.box(g, ROOF[n % 3], Math.hypot(w / 2, rise) + 0.05, 0.035, d + 0.08, e * (w / 4 + 0.012), h + rise / 2, 0).rotation.z = -e * Math.atan2(rise, w / 2)
  }
  const fields: P2[] = [], there: P2[] = [], room = (x: number, z: number, r: number) => there.every(([a, b]) => Math.hypot(a - x, b - z) > r)
  TOWNS.forEach(([a, r, wide, many], t) => { for (let i = 0, n = 0; i < many * 5 && n < many; i++) {
    const b = (a / 360) * TAU, q = Math.sqrt(dice(i, t + 3)) * wide, c = dice(i, t + 9) * TAU, x = Math.cos(b) * r + Math.cos(c) * q, z = Math.sin(b) * r + Math.sin(c) * q
    if (!free(x, z, 0.4) || !room(x, z, 0.62)) continue
    n++; there.push([x, z])
    if (i % 9 === 0) { const g = kit.group(root, x, up(x, z) - 0.03, z), h = 0.5 + 0.5 * dice(i, 4); g.rotation.y = 0.3; kit.box(g, WALL[i % 4], 0.5, h, 0.4); kit.box(g, ROOF[i % 3], 0.52, 0.04, 0.42, 0, h, 0) } else house(x, z, i)
  } })
  // Farms: a field or two, a house and a barn.
  for (let i = 0, n = 0; i < 400 && n < 15; i++) {
    const a = dice(i, 21) * TAU, r = 26.6 + 5 * dice(i, 22), x = Math.cos(a) * r, z = Math.sin(a) * r
    if (!room(x, z, 2.3) || !free(x, z, 1.15) || up(x, z) > 0.42) continue
    n++; const turn = dice(i, 23) * TAU, co = Math.cos(turn), si = Math.sin(turn), to = (u: number, v: number): P2 => [x + u * co + v * si, z - u * si + v * co]
    kit.area(root, ['#c9c8a6', '#bcc49f', '#cdc7a0'][i % 3], [to(-0.85, -0.5), to(0.75, -0.6), to(0.85, 0.4), to(-0.75, 0.55)], { y: 0.285, h: 0.03 })
    for (let k = -0.55; k < 0.6; k += 0.22) { const [u, v] = to(k, 0); const s = kit.box(root, '#b5ba95', 0.03, 0.006, 0.8, u, 0.313, v); s.rotation.y = turn }
    fields.push([x, z]); there.push([x, z], to(0.9, 0.9), to(-0.5, 0.95)); for (const [u, v, s] of [[0.5, 0.92, 1.1], [-0.2, 0.95, 0.9]] as const) { const [p, q] = to(u, v); if (free(p, q, 0.3)) house(p, q, i + Math.round(s * 10), s) }
  }
  // The forest stands close together in some places and leaves others open.
  const thick = (x: number, z: number) => 0.56 + 0.3 * Math.sin(x * 0.55 + 1) * Math.cos(z * 0.5) + 0.2 * Math.sin(x * 0.21 - z * 0.33)
  for (let i = 0; i < 1700; i++) {
    const a = dice(i, 31) * TAU, r = Math.sqrt(dice(i, 32) * (rim * rim - 20 * 20) + 20 * 20) - 0.2, x = Math.cos(a) * r, z = Math.sin(a) * r
    if (dice(i, 33) > thick(x, z) || !free(x, z, 0.25) || !room(x, z, 0.5) || fields.some(([a, b]) => Math.hypot(a - x, b - z) < 1.15)) continue
    const g = kit.group(root, x, up(x, z) - 0.03, z), leaf = dice(i, 34) < 0.16; g.scale.setScalar(0.75 + 0.55 * dice(i, 35)); g.rotation.y = a * 9
    if (leaf) kit.mesh(g, crown, LEAF[i % 2]); else for (const c of needles) kit.mesh(g, c, FIR[i % 3])
  }
}
