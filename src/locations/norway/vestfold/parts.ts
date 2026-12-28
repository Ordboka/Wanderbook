// The models of Vestfold: ships, a whale, a tipping lantern, a red lighthouse and small people.
import * as T from 'three'
import type { Kit, Paint } from '@/engine/kit'

type Parent = T.Object3D

/** A wooden hull that points along +x, with its waterline at y = 0. `rise` lifts the two ends, `sharp` is how late they start to climb. */
export function hull(kit: Kit, p: Parent, colors: [string, string], { len = 2, beam = 0.4, depth = 0.16, side = 0.16, rise = 0.5, sharp = 5 } = {}) {
  const n = 22, pos: number[] = [], col: number[] = [], c = new T.Color()
  const at = (i: number, j: number) => {
    // j runs from one gunwale (0) under the keel (3) to the other (6)
    const u = (i / n) * 2 - 1, up = rise * Math.abs(u) ** sharp, w = (beam / 2) * Math.max(0, 1 - Math.abs(u) ** 2.6), k = (j - 3) / 3, a = Math.abs(k)
    return [(u * len) / 2, up + a ** 1.7 * (depth + side) - depth, Math.sign(k) * a ** 0.6 * w]
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < 6; j++) {
    const q = [at(i, j), at(i + 1, j), at(i, j + 1), at(i + 1, j + 1)]
    c.set(colors[j === 0 || j === 5 ? 1 : 0])
    for (const tri of [[0, 1, 2], [1, 3, 2], [0, 2, 1], [1, 2, 3]]) for (const k of tri) { pos.push(...q[k]); col.push(c.r, c.g, c.b) }
  }
  const m = kit.mesh(p, kit.colored(pos, col), '#ffffff')
  kit.disk(p, '#a98256', 1, 0.02, 0, side * 0.35, 0).scale.set(len * 0.38, 1, beam * 0.4)
  return m
}

/** The Oseberg type: low amidships, with a carved spiral at each end. Its mast and sail come in a group of their own. */
export function longship(kit: Kit, p: Parent, { wood = '#7a5230', light = '#a97a48', sail = '#c33b2e' } = {}) {
  const g = kit.live(p)
  hull(kit, g, [wood, light], { len: 2, beam: 0.46, rise: 0.62, sharp: 6 })
  for (const s of [-1, 1]) kit.tube(g, light, [[s * 0.97, 0.56, 0], [s * 1.02, 0.8, 0], [s * 0.94, 0.98, 0], [s * 0.82, 0.93, 0], [s * 0.83, 0.82, 0], [s * 0.91, 0.84, 0]], 0.032)
  for (let i = 0; i < 7; i++) for (const s of [-1, 1]) {
    const x = -0.54 + i * 0.18, shield = kit.disk(g, (i + (s > 0 ? 1 : 0)) % 2 ? '#e2b04a' : '#2b2a33', 0.075, 0.025, x, 0.17, s * 0.215, 0.075, 12)
    shield.rotation.x = (s * Math.PI) / 2
  }
  const rig = kit.live(g)
  kit.rod(rig, '#8a6238', [0, 0.02, 0], [0, 1.35, 0], 0.025)
  kit.rod(rig, '#8a6238', [0, 1.24, -0.48], [0, 1.24, 0.48], 0.02)
  const cloth = kit.live(rig, 0.03, 1.24, 0)
  for (let i = 0; i < 6; i++) kit.box(cloth, i % 2 ? '#f4ead2' : sail, 0.025, 0.86, 0.155, 0.05 * Math.sin(((i + 0.5) / 6) * Math.PI), -0.86, -0.4 + i * 0.16)
  return Object.assign(g, { rig, cloth })
}

/** The big striped sail at the bow, full of wind: a head at the masthead, two lower corners, and a belly that leans forward (+x). */
export function spinnaker(kit: Kit, p: Parent, color: string) {
  const U = 12, V = 10, pos: number[] = [], col: number[] = [], c = new T.Color()
  const at = (i: number, j: number) => { const u = (i / U) * 2 - 1, v = j / V, wide = 0.15 * (1 + 1.1 * v) * (1 - v) ** 0.7; return [0.09 + 0.13 * (1 - v) + 0.12 * (1 - u * u) * Math.sin(Math.PI * Math.min(1, v * 0.8 + 0.12)), 0.15 + 0.55 * v + 0.03 * (1 - v) * u * u, u * wide] }
  for (let i = 0; i < U; i++) for (let j = 0; j < V; j++) {
    const q = [at(i, j), at(i + 1, j), at(i, j + 1), at(i + 1, j + 1)]
    c.set(i >= 4 && i < 8 && j < 8 ? '#fffaf0' : color)
    for (const tri of [[0, 1, 2], [1, 3, 2], [0, 2, 1], [1, 2, 3]]) for (const k of tri) { pos.push(...q[k]); col.push(c.r, c.g, c.b) }
  }
  for (const s of [-1, 1]) kit.rod(p, '#dfe3e6', [0.22, 0.18, s * 0.15], [-0.2, 0.07, s * 0.05], 0.004)
  return kit.mesh(p, kit.colored(pos, col), '#ffffff')
}

/** Points along +x. Any paint, so that it can be made of water. */
export function whale(kit: Kit, p: Parent, paint: Paint, size = 1) {
  const g = kit.live(p)
  g.scale.setScalar(size)
  kit.ball(g, paint, 0.42, 0.08, 0, 0, 0.15, 0.17)
  kit.ball(g, paint, 0.3, 0.32, -0.02, 0, 0.13, 0.15)
  const tail = kit.live(g, -0.26, 0.01, 0)
  kit.ball(tail, paint, 0.27, -0.14, 0, 0, 0.07, 0.07)
  for (const s of [-1, 1]) { const f = kit.ball(tail, paint, 0.08, -0.42, 0.02, s * 0.1, 0.018, 0.15); f.rotation.y = -s * 0.5; const fin = kit.ball(g, paint, 0.05, 0.2, -0.07, s * 0.19, 0.015, 0.13); fin.rotation.y = -s * 0.6 }
  return Object.assign(g, { tail })
}

/** The tipping lantern of Verdens Ende: beach stones, a long arm and an iron basket. Turn `arm` around z. */
export function lantern(kit: Kit, p: Parent) {
  kit.lathe(p, '#9a9186', [[0.56, 0], [0.5, 0.2], [0.36, 0.55], [0.24, 0.78], [0, 0.8]], 0, 0, 0, 12)
  for (let i = 0; i < 26; i++) { const a = i * 2.4, y = 0.06 + 0.68 * (i / 26), r = 0.55 - 0.42 * y; kit.ball(p, ['#b9aea2', '#8a8178', '#c7a896', '#7c7671'][i % 4], 0.085, Math.cos(a) * r, y, Math.sin(a) * r, 0.06) }
  for (const s of [-1, 1]) kit.rod(p, '#5d452f', [0, 0.7, s * 0.08], [0, 1.12, s * 0.06], 0.035)
  const arm = kit.live(p, 0, 1.08, 0)
  kit.rod(arm, '#6d5136', [-0.75, 0, 0], [1.5, 0, 0], 0.036)
  kit.ball(arm, '#7c7671', 0.13, -0.7, -0.1, 0)
  const basket = kit.live(arm, 1.48, -0.02, 0)
  kit.rod(basket, '#2f3138', [0, 0, 0], [0, -0.1, 0], 0.012)
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; kit.rod(basket, '#2f3138', [Math.cos(a) * 0.12, -0.1, Math.sin(a) * 0.12], [Math.cos(a) * 0.08, -0.36, Math.sin(a) * 0.08], 0.011) }
  for (const [y, r] of [[-0.1, 0.12], [-0.23, 0.1], [-0.36, 0.08]]) kit.ring(basket, '#2f3138', r, 0.012, 0, y, 0).rotation.x = Math.PI / 2
  return { arm, basket }
}

/** Færder: cast iron, red with one white band. About 2.2 tall. */
export function lighthouse(kit: Kit, p: Parent) {
  const r = (y: number) => 0.3 - 0.075 * y
  for (const [a, b, c] of [[0, 0.75, '#c5332b'], [0.75, 1.15, '#fbf7ee'], [1.15, 1.75, '#c5332b']] as const) kit.disk(p, c, r(a), b - a, 0, a, 0, r(b), 18)
  kit.disk(p, '#8f2620', 0.25, 0.04, 0, 1.75, 0)
  kit.disk(p, kit.glow('#ffe39a', '#e9f3f4', 2), 0.12, 0.19, 0, 1.79, 0, 0.12, 12)
  kit.cone(p, '#8f2620', 0.17, 0.15, 0, 1.98, 0, 14)
  for (const y of [0.35, 0.95, 1.4]) kit.box(p, kit.window, 0.06, 0.09, 0.03, 0.12, y, r(y) - 0.045).rotation.y = 0.4
  kit.halo(p, '#ffe39a', 2.6, 0, 1.88, 0, { strength: 0.8 })
}

/** A cheap person, 0.5 tall, without joints. Faces +z. */
export function doll(kit: Kit, p: Parent, coat: string, x = 0, y = 0, z = 0, { hair = '#6d4630', skin = '#f0c09a', legs = '#3a4660', turn = 0, skirt = false, hat = '' } = {}) {
  const g = kit.live(p, x, y, z)
  g.rotation.y = turn
  if (!skirt) for (const s of [-1, 1]) kit.box(g, legs, 0.065, 0.18, 0.08, s * 0.045, 0, 0)
  kit.lathe(g, coat, skirt ? [[0.15, 0.03], [0.1, 0.2], [0.075, 0.33], [0, 0.36]] : [[0, 0.14], [0.105, 0.14], [0.1, 0.23], [0.07, 0.33], [0, 0.36]], 0, 0, 0, 10)
  for (const s of [-1, 1]) kit.rod(g, coat, [s * 0.075, 0.31, 0], [s * 0.115, 0.17, 0.02], 0.026)
  kit.ball(g, skin, 0.085, 0, 0.425, 0)
  kit.ball(g, hair, 0.09, 0, 0.45, -0.022, 0.075)
  if (hat) { kit.disk(g, hat, 0.14, 0.018, 0, 0.475, 0, 0.14, 14); kit.disk(g, hat, 0.08, 0.06, 0, 0.485, 0, 0.07, 12) }
  return g
}
