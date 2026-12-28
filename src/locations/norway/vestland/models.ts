// The bigger models on the map of Vestland.
import * as T from 'three'
import type { Kit, P3 } from '@/engine/kit'
import { TAU, dice } from '@/engine/ease'
import { doll } from './parts'

/** Hornelen: straight up in front (+z), a long green back. `wall(x, k)` is a spot on the face, k from the sea (0) to the edge (1). */
export function cliff(kit: Kit, p: T.Object3D, tall = 2.9) {
  const nu = 16, nv = 16, top = (u: number) => tall * (1 - 0.62 * Math.abs(u - 0.05) ** 1.9) * (1 - 0.06 * dice(Math.round(u * 8), 4)), rib = (i: number) => 0.2 * (dice(i, 1) - 0.5)
  const at = (i: number, j: number): P3 => {
    const u = (i / nu) * 2 - 1, v = j / nv, rough = 0.13 * (dice(i, j) - 0.5), x = u * 1.35
    if (v <= 0.55) { const k = v / 0.55; return [x, top(u) * k - 0.12 * (1 - k), 0.05 - 0.3 * k - 0.35 * u * u + rib(i) + rough * 0.35] }
    const k = (v - 0.55) / 0.45; return [x * (1 + 0.15 * k), top(u) * (1 - k ** 1.35) + (k < 0.95 ? rough : -0.1), -0.25 - 0.35 * u * u - 1.9 * k]
  }
  const pos: number[] = [], col: number[] = [], c = new T.Color()
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) for (const f of [[[i, j], [i + 1, j], [i, j + 1]], [[i + 1, j], [i + 1, j + 1], [i, j + 1]]]) {
    const face = j < nv * 0.55 - 0.5, band = j === 2 + (i % 3) || j === 5 + ((i * 5) % 4)
    c.set(face ? (band && dice(i, j) > 0.45 ? '#7d9a5e' : ['#737a81', '#858c92', '#959a9c', '#666d75'][Math.floor(dice(i, 7) * 2.4 + dice(i * 2 + f[1][1], j) * 1.6)]) : dice(i, j + 3) > 0.7 ? '#8d9290' : j < nv * 0.7 ? '#8b9a62' : '#6fa554')
    for (const [a, b] of f) { pos.push(...at(a, b)); col.push(c.r, c.g, c.b) }
  }
  kit.mesh(p, kit.colored(pos, col), '#ffffff')
  return { wall: (x: number, k: number): P3 => { const u = x / 1.35; return [x, top(u) * k, 0.16 - 0.3 * k - 0.35 * u * u] }, top: (x: number) => top(x / 1.35) }
}

/** The island of Kinn: a mountain that somebody has cut in two, and a small stone church on the lawn in front. */
export function kinn(kit: Kit, p: T.Object3D) {
  kit.area(p, '#8d9290', [[-1.6, 0.1], [-1.1, -0.9], [0.4, -1.15], [1.5, -0.5], [1.55, 0.5], [0.4, 1.0], [-1.1, 0.9]], { h: 0.09, y: -0.03 }); kit.area(p, '#8cbf68', [[-1.45, 0.1], [-1, -0.8], [0.4, -1.0], [1.35, -0.4], [1.4, 0.4], [0.4, 0.84], [-1, 0.76]], { h: 0.1 })
  // Two halves with one sheer side each, that face one another.
  for (const s of [-1, 1]) {
    const n = 9, high = s < 0 ? 1.55 : 1.3, pos: number[] = [], col: number[] = [], c = new T.Color(), at = (i: number, j: number): P3 => { const a = (i / n) * Math.PI, k = j / 6, r = (1 - k) ** 0.75, wild = 0.07 * (dice(i, j + s) - 0.5) * (j < 6 ? 1 : 0); return [s * (0.09 + (0.12 * k) + Math.sin(a) * 0.95 * r) + wild, high * k * (1 - 0.1 * dice(i, 9)) + 0.04, -0.52 + Math.cos(a) * 0.55 * r + wild] }
    for (let i = 0; i < n; i++) for (let j = 0; j < 6; j++) for (const t of [[at(i, j), at(i + 1, j), at(i, j + 1)], [at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]]) { const f = s > 0 ? t : [t[0], t[2], t[1]]; c.set(j > 3 || dice(i, j + s * 3) > 0.62 ? ['#7c838a', '#8d9290'][(i + j) % 2] : ['#77a659', '#86b563'][i % 2]); for (const q of f) { pos.push(...q); col.push(c.r, c.g, c.b) } }
    for (let j = 0; j < 6; j++) for (const t of [[at(0, j), at(0, j + 1), at(n, j)], [at(0, j + 1), at(n, j + 1), at(n, j)]]) { const f = s > 0 ? t : [t[0], t[2], t[1]]; c.set(['#5f666e', '#6e757c'][j % 2]); for (const q of f) { pos.push(...q); col.push(c.r, c.g, c.b) } }
    kit.mesh(p, kit.colored(pos, col), '#ffffff')
  }
  const k = kit.group(p, -0.5, 0.1, 0.24); k.rotation.y = 0.16
  const hall = (x: number, w: number, d: number, h: number, up: number) => { const m = kit.cut(k, '#c9c5b8', [[-d / 2, 0], [d / 2, 0], [d / 2, h], [0, h + up], [-d / 2, h]], w); m.rotation.y = Math.PI / 2; m.position.x = x; for (const s of [-1, 1]) { const r = kit.box(k, '#565d66', w + 0.05, 0.035, Math.hypot(up, d / 2) + 0.06, x, h + up / 2 - 0.005, (s * d) / 4 + s * 0.012); r.rotation.x = s * Math.atan2(up, d / 2) } }
  hall(0, 0.5, 0.3, 0.25, 0.22); hall(0.36, 0.24, 0.22, 0.2, 0.15); kit.box(k, '#6d4a34', 0.015, 0.15, 0.09, -0.253, 0, 0); for (const x of [-0.12, 0.1]) kit.box(k, kit.window, 0.035, 0.12, 0.012, x, 0.08, 0.151); kit.box(k, '#f4f1ea', 0.1, 0.12, 0.1, -0.14, 0.42, 0); kit.cone(k, '#565d66', 0.09, 0.13, -0.14, 0.54, 0, 4).rotation.y = Math.PI / 4
}

/** The hotel at Finse, 2.1 wide, brown wood and red trim, with a door to the snow in front (+z). */
export function hotel(kit: Kit, p: T.Object3D) {
  kit.house(p, '#a5452f', -0.35, 0, { w: 0.5, d: 1.15, h: 0.46, floors: 2, turn: Math.PI / 2, pitch: 0.5, roof: '#4d4a50', door: false, chimney: false }); kit.house(p, '#a5452f', 0.42, 0.06, { w: 0.62, d: 0.62, h: 0.5, floors: 2, pitch: 0.6, roof: '#4d4a50', door: false })
  const door = kit.group(p, -0.35, 0, 0.27); kit.box(door, '#fff3dc', 0.26, 0.33, 0.04); kit.box(door, kit.lit('#ffcf86'), 0.2, 0.29, 0.05)
  kit.box(p, '#f4f8fa', 1.2, 0.05, 0.16, -0.35, 0.76, 0); kit.box(p, '#f4f8fa', 0.16, 0.05, 0.5, 0.42, 0.9, 0.06)
}
/** A walking machine from another planet, made of boxes. Four legs that can swing. Walks along +x. */
export function walker(kit: Kit, p: T.Object3D) {
  const g = kit.live(p), grey = '#aeb4ba', dark = '#868d95', body = kit.live(g, 0, 0.62, 0); kit.box(body, grey, 0.62, 0.24, 0.3); kit.box(body, dark, 0.5, 0.05, 0.32, 0, 0.09, 0); kit.box(body, dark, 0.44, 0.07, 0.24, 0, -0.06, 0)
  const head = kit.live(body, 0.36, 0.13, 0); kit.rod(head, dark, [-0.08, 0, 0], [0.1, 0, 0], 0.04); kit.box(head, grey, 0.24, 0.16, 0.18, 0.2, -0.08, 0); kit.box(head, kit.lit('#ff5a4e'), 0.015, 0.03, 0.13, 0.322, 0.0, 0)
  const legs = [0, 1, 2, 3].map((i) => { const l = kit.live(g, i % 2 ? 0.2 : -0.2, 0.64, i < 2 ? -0.13 : 0.13); kit.box(l, dark, 0.07, 0.34, 0.05, 0, -0.33, 0); kit.box(l, grey, 0.055, 0.3, 0.045, 0, -0.6, 0); kit.disk(l, dark, 0.075, 0.05, 0, -0.64, 0, 0.06, 8); return l })
  return { g, body, head, legs }
}

/** A platform for the North Sea: four yellow legs, a deck full of things, a tower and a helideck. 1.5 high, floats at y 0. */
export function platform(kit: Kit, p: T.Object3D) {
  const g = kit.live(p); for (const x of [-0.33, 0.33]) for (const z of [-0.25, 0.25]) { kit.disk(g, '#f2b632', 0.085, 0.62, x, -0.12, z, 0.085, 12); kit.disk(g, '#c8372d', 0.088, 0.1, x, -0.02, z, 0.088, 12) } for (const z of [-0.25, 0.25]) kit.rod(g, '#f2b632', [-0.33, 0.12, z], [0.33, 0.12, z], 0.035)
  kit.box(g, '#6e7680', 0.94, 0.09, 0.74, 0, 0.48, 0); kit.box(g, '#f2b632', 0.98, 0.03, 0.78, 0, 0.57, 0); const rooms = kit.live(g, -0.33, 0.6, 0); kit.box(rooms, '#f4f1ea', 0.26, 0.36, 0.6); for (let i = 0; i < 3; i++) kit.box(rooms, kit.window, 0.27, 0.045, 0.52, 0, 0.06 + i * 0.105, 0); kit.disk(rooms, '#4f7d5a', 0.24, 0.025, -0.09, 0.38, 0, 0.24, 8); kit.ring(rooms, '#ffffff', 0.12, 0.012, -0.09, 0.407, 0).rotation.x = Math.PI / 2
  kit.box(g, '#8fa3b3', 0.28, 0.22, 0.24, 0.0, 0.6, 0.2); kit.box(g, '#c8d0d6', 0.24, 0.3, 0.22, 0.02, 0.6, -0.2); kit.disk(g, '#d8dde1', 0.07, 0.26, 0.38, 0.6, 0.26); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) kit.rod(g, '#d8372f', [0.26 + a * 0.12, 0.6, b * 0.12], [0.26 + a * 0.03, 1.36, b * 0.03], 0.016); for (let i = 0; i < 5; i++) { const w = 0.24 - i * 0.036; kit.box(g, '#d8372f', w, 0.016, w, 0.26, 0.7 + i * 0.14, 0) }
  kit.rod(g, '#6e7680', [0.4, 0.62, -0.28], [0.78, 1.0, -0.42], 0.018); const flame = kit.live(g, 0.8, 1.02, -0.43); kit.cone(flame, kit.lit('#ffb23e'), 0.045, 0.17); kit.cone(flame, kit.lit('#fff0b0'), 0.024, 0.1)
  return Object.assign(g, { flame, rooms })
}
/** A big gantry crane, 1.6 high, that straddles x. The trolley runs along it. */
export function gantry(kit: Kit, p: T.Object3D) {
  const c = '#2f78b8'; for (const x of [-0.75, 0.75]) { for (const z of [-0.2, 0.2]) kit.rod(p, c, [x, 0, z], [x, 1.5, z * 0.4], 0.035); kit.box(p, '#f2b632', 0.1, 0.07, 0.56, x, 0, 0) } kit.box(p, c, 1.75, 0.14, 0.2, 0, 1.45, 0); kit.box(p, '#ffffff', 0.7, 0.08, 0.21, 0, 1.48, 0)
  const t = kit.live(p, 0.1, 1.42, 0); kit.box(t, '#f2b632', 0.18, 0.08, 0.26, 0, -0.03, 0); return t
}
/** Ferries and ships. Points along +x. `kind` 'express' is the coastal ship, 'ferry' takes cars, 'cat' is the fast one. */
export function ship(kit: Kit, p: T.Object3D, kind: 'express' | 'ferry' | 'cat') {
  const len = { express: 1.5, ferry: 0.8, cat: 0.55 }[kind], g = kit.boat(p, 0, 0, { len, color: kind === 'express' ? '#22262e' : kind === 'ferry' ? '#2f6fa8' : '#f4f1ea', cabin: '' })
  if (kind === 'express') { kit.box(g, '#c8372d', 1.1, 0.05, 0.36, -0.1, 0.17, 0); kit.box(g, '#f7f4ec', 1.0, 0.17, 0.32, -0.12, 0.2, 0); kit.box(g, kit.window, 0.9, 0.035, 0.33, -0.12, 0.27, 0); kit.box(g, '#f7f4ec', 0.7, 0.09, 0.26, -0.18, 0.37, 0); kit.box(g, kit.window, 0.62, 0.03, 0.27, -0.16, 0.4, 0); kit.box(g, '#c8372d', 0.16, 0.16, 0.12, -0.3, 0.46, 0); kit.box(g, '#22262e', 0.17, 0.04, 0.13, -0.3, 0.6, 0) }
  else if (kind === 'ferry') { kit.box(g, '#f7f4ec', 0.62, 0.13, 0.25, -0.05, 0.1, 0); kit.box(g, '#2f3b4c', 0.63, 0.05, 0.2, -0.05, 0.12, 0); kit.box(g, '#f7f4ec', 0.2, 0.09, 0.2, -0.05, 0.23, 0); kit.box(g, kit.window, 0.21, 0.035, 0.21, -0.05, 0.26, 0) }
  else { kit.box(g, '#d8372f', 0.42, 0.03, 0.19, -0.04, 0.07, 0); kit.box(g, '#ffffff', 0.32, 0.09, 0.16, -0.06, 0.1, 0); kit.box(g, '#2f3b4c', 0.33, 0.035, 0.165, -0.05, 0.13, 0) }
  return g
}
/** A longship with shields along the side. Points along +x. */
export function longship(kit: Kit, p: T.Object3D) {
  const g = kit.live(p); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) kit.tube(g, ['#7a4f35', '#8a5c3e', '#6b4530'][i], Array.from({ length: 9 }, (_, j): P3 => { const u = j / 4 - 1; return [u * 0.66, 0.02 + i * 0.045 + 0.2 * u ** 4, s * (0.15 + i * 0.012) * (1 - u ** 4)] }), 0.028)
  kit.box(g, '#5a3a28', 0.95, 0.03, 0.22, 0, 0.03, 0); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const d = kit.disk(g, ['#c8372d', '#f2c14a', '#2f5f9a'][i % 3], 0.055, 0.015, -0.33 + i * 0.13, 0.13, s * 0.185, 0.055, 12); d.geometry.rotateX(Math.PI / 2) }
  kit.tube(g, '#7a4f35', [[0.64, 0.2, 0], [0.72, 0.34, 0], [0.76, 0.46, 0], [0.84, 0.47, 0]], 0.026); kit.rod(g, '#6b4530', [0, 0.05, 0], [0, 0.8, 0], 0.02); const sail = kit.live(g, 0.02, 0.76, 0); for (let i = 0; i < 6; i++) kit.box(sail, i % 2 ? '#f4efe2' : '#c8372d', 0.02, 0.44, 0.105, 0.03 * Math.sin((i / 5) * Math.PI), -0.46, -0.262 + i * 0.105)
  return Object.assign(g, { sail })
}
/** Utvær lighthouse: a red iron tower, 1.05 high. */
export function lighthouse(kit: Kit, p: T.Object3D, x: number, y: number, z: number) {
  const g = kit.group(p, x, y, z); kit.disk(g, '#c8372d', 0.15, 0.36, 0, 0, 0, 0.13, 14); kit.disk(g, '#c8372d', 0.13, 0.42, 0, 0.36, 0, 0.1, 14); kit.disk(g, '#ffffff', 0.132, 0.1, 0, 0.33, 0, 0.126, 14); kit.disk(g, '#33394a', 0.15, 0.03, 0, 0.78, 0); kit.disk(g, kit.glow('#fff0b0', '#e8f2f4', 1.6), 0.08, 0.13, 0, 0.81, 0); kit.cone(g, '#c8372d', 0.12, 0.12, 0, 0.94, 0); kit.halo(g, '#ffe2a0', 1.6, 0, 0.88, 0, { strength: 0.7 })
  return g
}
/** A tree that has been pruned into somebody. */
export function trollTree(kit: Kit, p: T.Object3D, x: number, y: number, z: number, s: number) {
  const g = kit.live(p, x, y, z), bark = '#5c4636'; g.scale.setScalar(s); kit.disk(g, bark, 0.11, 0.42, 0, 0, 0, 0.09, 7); kit.ball(g, bark, 0.15, 0, 0.5, 0, 0.17, 0.13); kit.ball(g, bark, 0.035, 0, 0.47, 0.14, 0.05); for (const e of [-1, 1]) { kit.ball(g, '#fff3c4', 0.03, e * 0.055, 0.54, 0.115); kit.ball(g, '#241d2b', 0.014, e * 0.055, 0.54, 0.142) } kit.rod(g, '#33241c', [-0.05, 0.4, 0.115], [0.05, 0.41, 0.115], 0.01)
  for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; kit.rod(g, '#7f9a4a', [Math.cos(a) * 0.08, 0.62, Math.sin(a) * 0.07], [Math.cos(a) * 0.2, 0.84 + 0.06 * dice(i, 2), Math.sin(a) * 0.17], 0.013) }
  const arms = [-1, 1].map((e) => { const a = kit.live(g, e * 0.1, 0.34, 0); kit.rod(a, bark, [0, 0, 0], [e * 0.2, 0.05, 0.04], 0.03); for (let i = -1; i <= 1; i++) kit.rod(a, bark, [e * 0.2, 0.05, 0.04], [e * 0.29, 0.07 + i * 0.06, 0.06], 0.012); return a })
  return { g, arms }
}
/** The witch and her broom, on the way to Germany. Flies along +x. */
export function witch(kit: Kit, p: T.Object3D) {
  const g = kit.live(p), who = doll(kit, g, '#3a2f4a', { skirt: '#3a2f4a', hair: '#c9c5b8', skin: '#e8c9a0' }); who.rotation.y = Math.PI / 2; kit.cone(who, '#2a2236', 0.1, 0.24, 0, 0.5, -0.01); kit.disk(who, '#2a2236', 0.16, 0.015, 0, 0.5, -0.01)
  const broom = kit.live(g, 0, 0.1, 0); kit.rod(broom, '#8a5c3e', [-0.3, 0, 0], [0.4, 0, 0], 0.016); kit.cone(broom, '#d9a94a', 0.08, 0.24, -0.5, 0, 0, 8).geometry.rotateZ(-Math.PI / 2)
  return Object.assign(g, { who, broom })
}
