// The buildings of Drøbak. They all face +z.
import * as T from 'three'
import { TAU } from '@/engine/ease'
import type { Kit } from '@/engine/kit'

/** How high the ground is as it is drawn: the triangles are a little above or below the real slope. No ground is -0.3. */
export function surface(mesh: T.Mesh, S = 0.25) {
  const p = mesh.geometry.attributes.position, tiles = new Map<number, number[]>(), key = (x: number, z: number) => Math.floor(x / S) * 4096 + Math.floor(z / S)
  for (let k = 0; k < p.count; k += 3) { const xs = [0, 1, 2].map((i) => p.getX(k + i)), zs = [0, 1, 2].map((i) => p.getZ(k + i)); for (let a = Math.floor(Math.min(...xs) / S); a <= Math.floor(Math.max(...xs) / S); a++) for (let b = Math.floor(Math.min(...zs) / S); b <= Math.floor(Math.max(...zs) / S); b++) { const l = tiles.get(a * 4096 + b); if (l) l.push(k); else tiles.set(a * 4096 + b, [k]) } }
  return (x: number, z: number) => {
    let y = -0.3
    for (const k of tiles.get(key(x, z)) ?? []) { const ax = p.getX(k), az = p.getZ(k), bx = p.getX(k + 1) - ax, bz = p.getZ(k + 1) - az, cx = p.getX(k + 2) - ax, cz = p.getZ(k + 2) - az, d = bx * cz - bz * cx, u = ((x - ax) * cz - (z - az) * cx) / d, v = ((z - az) * bx - (x - ax) * bz) / d; if (u > -1e-6 && v > -1e-6 && u + v < 1 + 1e-6) y = Math.max(y, p.getY(k) * (1 - u - v) + p.getY(k + 1) * u + p.getY(k + 2) * v) }
    return y
  }
}
/** The Christmas house: an old prayer house, yellow, with tall windows, and a wreath that never comes down. */
export function yule(kit: Kit, p: T.Object3D) {
  const Y = '#f2bf3a', W = '#fffaf0', R = '#c8372d', G = '#2f7a4a'
  kit.house(p, Y, 0, -0.25, { w: 1, d: 0.95, h: 0.52, roof: '#6a4a44', door: false, chimney: false, pitch: 0.6 })
  const f = 0.235; kit.box(p, W, 0.28, 0.42, 0.03, 0, 0, f); kit.box(p, R, 0.2, 0.37, 0.05, 0, 0, f); kit.box(p, '#c9c3b7', 0.4, 0.05, 0.16, 0, 0, f + 0.08)
  for (const s of [-1, 1]) { kit.box(p, W, 0.21, 0.36, 0.03, s * 0.33, 0.14, f); kit.box(p, kit.window, 0.16, 0.3, 0.05, s * 0.33, 0.17, f); kit.box(p, W, 0.17, 0.02, 0.06, s * 0.33, 0.31, f); kit.box(p, G, 0.24, 0.05, 0.08, s * 0.33, 0.12, f + 0.02); for (let i = 0; i < 4; i++) kit.ball(p, R, 0.018, s * 0.33 - 0.08 + i * 0.053, 0.17, f + 0.05) }
  kit.ring(p, G, 0.1, 0.034, 0, 0.72, f + 0.03); kit.ball(p, R, 0.032, 0, 0.62, f + 0.07); for (const s of [-1, 1]) kit.box(p, R, 0.03, 0.09, 0.015, s * 0.02, 0.52, f + 0.07).rotation.z = s * 0.3
  for (let i = 0; i <= 12; i++) { const k = i / 12 - 0.5; kit.ball(p, kit.glow(['#ffd24a', '#ff6a5a', '#7fe09a', '#7fc8ff'][i % 4], ['#ffd24a', '#e2453a', '#4fae6a', '#4f9fd8'][i % 4]), 0.024, k * 1.04, 0.56 + 0.52 * (0.5 - Math.abs(k)) * 1.02 - 0.02 * Math.sin(i * 1.6), f + 0.09) }
  for (const s of [-1, 1]) { const x = s * 0.6; for (let i = 0; i < 5; i++) kit.disk(p, i % 2 ? W : R, 0.03, 0.09, x, i * 0.09, f + 0.12, 0.03, 10); kit.tube(p, R, [[x, 0.45, f + 0.12], [x, 0.53, f + 0.12], [x - s * 0.06, 0.57, f + 0.12], [x - s * 0.12, 0.52, f + 0.12]], 0.03) }
}
/** A Christmas tree with lamps and a star, 1 high. */
export function fir(kit: Kit, p: T.Object3D) {
  for (const [y, r] of [[0.1, 0.3], [0.32, 0.24], [0.54, 0.17]]) kit.cone(p, '#2b6b45', r, 0.4, 0, y, 0, 12); kit.disk(p, '#6b4a35', 0.05, 0.12, 0, 0, 0)
  for (let i = 0; i < 22; i++) { const k = i / 22, a = i * 2.4, y = 0.16 + 0.68 * k, r = 0.3 * (1 - k) * 0.86 + 0.02; kit.ball(p, kit.glow(['#ffd24a', '#ff6a5a', '#7fc8ff'][i % 3], ['#ffd24a', '#e2453a', '#4f9fd8'][i % 3]), 0.026, Math.cos(a) * r, y, Math.sin(a) * r) }
  const star = kit.cut(p, kit.glow('#ffe27a', '#ffd24a'), Array.from({ length: 10 }, (_, i): [number, number] => { const r = i % 2 ? 0.04 : 0.1, a = (i / 10) * TAU + Math.PI / 2; return [Math.cos(a) * r, Math.sin(a) * r] }), 0.03, 0, 0.98, 0); return star
}
/** The main fort on Kaholmen: a horseshoe of grey stone with grass on the roof. */
export function fort(kit: Kit, p: T.Object3D) {
  const N = 17, A = -0.35, B = Math.PI + 0.35, R = 0.82, seg = ((B - A) / N) * R * 1.06
  for (let i = 0; i < N; i++) {
    const a = A + ((i + 0.5) / N) * (B - A), g = kit.group(p, Math.cos(a) * R, 0, Math.sin(a) * R * 0.86); g.rotation.y = Math.PI / 2 - a
    kit.box(g, '#a9a79e', seg, 0.42, 0.34); kit.box(g, '#c3c0b6', seg, 0.05, 0.38, 0, 0.42, 0); kit.box(g, '#8fbf5e', seg, 0.05, 0.3, 0, 0.46, 0)
    for (const s of [-1, 1]) kit.box(g, i % 3 ? kit.window : kit.windowOff, 0.075, 0.1, 0.02, 0, s > 0 ? 0.26 : 0.09, 0.17)
    kit.box(g, '#8f8d85', 0.02, 0.4, 0.03, seg / 2, 0, 0.17)
  }
  kit.disk(p, '#cbbf9f', 0.62, 0.03, 0, 0, 0, 0.62, 24); kit.flag(p, -0.05, 0.03, -0.1, { h: 1.15 })
}
/** One of the three great guns, barrel to +x. Turn `g` to aim. `barrel` slides back when it fires, `mouth` is where the shell comes out. */
export function gun(kit: Kit, p: T.Object3D, x: number, z: number) {
  const g = kit.live(p, x, 0, z); kit.disk(g, '#8f8d85', 0.2, 0.08, 0, 0, 0, 0.2, 14); kit.disk(g, '#5a626a', 0.14, 0.03, 0, 0.08, 0, 0.14, 14)
  for (const s of [-1, 1]) kit.cut(g, '#4a525a', [[-0.14, 0], [0.12, 0], [0.05, 0.14], [-0.05, 0.14]], 0.025, 0, 0.11, s * 0.075)
  const barrel = kit.live(g, 0, 0.23, 0), b = kit.disk(barrel, '#39414a', 0.06, 0.62, -0.17, 0, 0, 0.034, 12); b.rotation.z = -Math.PI / 2; barrel.rotation.z = 0.1
  return { g, barrel, mouth: kit.live(barrel, 0.47, 0, 0) }
}
/** The church from 1776, in parts that can go up one by one: walls, roof, tower, spire, clock hand, and the family's private box. The tower is at +x. */
export function church(kit: Kit, p: T.Object3D) {
  const RED = '#b8483a', W = '#fffaf0', TILE = '#5b5560', part = () => kit.live(p), walls = part(), roof = part(), tower = part(), spire = part(), box = part()
  kit.box(p, '#9a968c', 1.24, 0.06, 0.62, -0.1, 0, 0); kit.box(p, '#9a968c', 0.4, 0.06, 0.42, 0.68, 0, 0)
  kit.box(walls, RED, 1.2, 0.44, 0.56, -0.1, 0.06, 0); for (const x of [-0.7, 0.5]) for (const s of [-1, 1]) kit.box(walls, W, 0.045, 0.44, 0.045, x, 0.06, s * 0.28); kit.box(walls, W, 1.24, 0.03, 0.6, -0.1, 0.49, 0)
  for (const s of [-1, 1]) for (const x of [-0.52, -0.1, 0.32]) { kit.box(walls, W, 0.15, 0.29, 0.02, x, 0.14, s * 0.285); kit.box(walls, kit.window, 0.1, 0.24, 0.03, x, 0.165, s * 0.285); kit.box(walls, W, 0.11, 0.014, 0.035, x, 0.28, s * 0.285) }
  const r = kit.cut(roof, TILE, [[-0.36, 0], [0.36, 0], [0, 0.4]], 1.3, -0.1, 0.5, 0); r.rotation.y = Math.PI / 2; for (const s of [-1, 1]) kit.cut(roof, RED, [[-0.28, 0], [0.28, 0], [0, 0.32]], 0.02, -0.1 + s * 0.65, 0.51, 0).rotation.y = Math.PI / 2
  kit.box(tower, RED, 0.36, 0.98, 0.36, 0.68, 0.06, 0); for (const x of [-1, 1]) for (const z of [-1, 1]) kit.box(tower, W, 0.045, 0.98, 0.045, 0.68 + x * 0.17, 0.06, z * 0.17); kit.box(tower, W, 0.42, 0.04, 0.42, 0.68, 1.03, 0); kit.box(tower, W, 0.18, 0.34, 0.02, 0.68, 0.06, 0.185); kit.box(tower, '#4a5a50', 0.13, 0.3, 0.03, 0.68, 0.06, 0.185)
  const face = kit.disk(tower, W, 0.12, 0.02, 0.68, 0.8, 0.18, 0.12, 20); face.rotation.x = Math.PI / 2; const rim = kit.ring(tower, '#d9a441', 0.12, 0.012, 0.68, 0.8, 0.2); rim.name = 'clock'; for (let i = 0; i < 12; i++) kit.ball(tower, '#22242e', 0.007, 0.68 + 0.095 * Math.cos((i / 12) * TAU), 0.8 + 0.095 * Math.sin((i / 12) * TAU), 0.205)
  const hand = kit.live(tower, 0.68, 0.8, 0.215); kit.box(hand, '#22242e', 0.02, 0.095, 0.01, 0, -0.012, 0)
  kit.box(spire, W, 0.27, 0.2, 0.27, 0.68, 1.07, 0); for (const s of [-1, 1]) kit.box(spire, '#33405a', 0.1, 0.12, 0.28 - (s > 0 ? 0 : 0.002), 0.68, 1.1, 0); kit.cone(spire, TILE, 0.24, 0.62, 0.68, 1.27, 0, 8); kit.ball(spire, '#ffd24a', 0.035, 0.68, 1.92, 0); kit.rod(spire, '#ffd24a', [0.68, 1.9, 0], [0.68, 2.06, 0], 0.01)
  kit.box(box, '#2f5a86', 0.34, 0.16, 0.16, -0.31, 0.5, 0.36); kit.box(box, '#ffd24a', 0.38, 0.025, 0.2, -0.31, 0.66, 0.36); kit.box(box, '#ffd24a', 0.38, 0.02, 0.2, -0.31, 0.49, 0.36); for (const s of [-1, 1]) kit.rod(box, '#ffd24a', [-0.31 + s * 0.16, 0.66, 0.43], [-0.31 + s * 0.16, 0.98, 0.43], 0.012); kit.box(box, '#2f5a86', 0.42, 0.04, 0.22, -0.31, 0.98, 0.36)
  return { walls, roof, tower, spire, hand, box }
}
