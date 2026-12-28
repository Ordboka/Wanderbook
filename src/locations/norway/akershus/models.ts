// The bigger models on the county map.
import * as T from 'three'
import type { Kit, P2 } from '@/engine/kit'
import { dice } from '@/engine/ease'

const WALL = '#efe3c2', TRIM = '#fffaf0', SLATE = '#4b4f5c'
/** Eidsvoll House, front to +z. The front opens like the doors of a doll's house, and inside is the hall where they sat. */
export function manor(kit: Kit, p: T.Object3D) {
  const W = 2.2, D = 1.2, H = 1, f = D / 2
  kit.box(p, '#b9b3a8', W + 0.12, 0.08, D + 0.12, 0, 0, 0) // the foundation
  kit.box(p, '#b08a62', W - 0.04, 0.02, D - 0.04, 0, 0.08, 0)
  kit.box(p, WALL, W, H, 0.05, 0, 0.08, -f + 0.025); for (const s of [-1, 1]) kit.box(p, WALL, 0.05, H, D - 0.02, s * (W / 2 - 0.025), 0.08, -0.01)
  kit.box(p, TRIM, W + 0.1, 0.05, D + 0.1, 0, H + 0.06, 0)
  // Inside: pale green walls with painted garlands, two windows, and the portrait of nobody in particular.
  kit.box(p, '#a9bfa0', W - 0.1, H - 0.02, 0.02, 0, 0.09, -f + 0.06); for (const s of [-1, 1]) kit.box(p, '#9fb697', 0.02, H - 0.02, D - 0.1, s * (W / 2 - 0.06), 0.09, 0)
  for (let i = -3; i <= 3; i++) { kit.tube(p, '#5d7f55', [[i * 0.29 - 0.13, 0.98, -f + 0.08], [i * 0.29, 0.9, -f + 0.09], [i * 0.29 + 0.13, 0.98, -f + 0.08]], 0.014); if (i % 2) { kit.box(p, TRIM, 0.24, 0.42, 0.02, i * 0.29, 0.38, -f + 0.075); kit.box(p, kit.lit('#cfe8f3'), 0.19, 0.37, 0.02, i * 0.29, 0.405, -f + 0.08) } }
  // The roof slopes on all four sides, and has a small glass room on top.
  const roof = new T.CylinderGeometry(0.5, 1, 1, 4, 1).rotateY(Math.PI / 4).scale(1 / Math.SQRT1_2, 1, 1 / Math.SQRT1_2).translate(0, 0.5, 0), r = kit.mesh(p, roof, SLATE, 0, H + 0.11, 0); r.scale.set((W + 0.16) / 2, 0.4, (D + 0.16) / 2)
  kit.box(p, TRIM, 0.46, 0.2, 0.34, 0, H + 0.5, 0); for (const s of [-1, 1]) { kit.box(p, kit.window, 0.38, 0.11, 0.02, 0, H + 0.55, s * 0.17); kit.box(p, kit.window, 0.02, 0.11, 0.26, s * 0.23, H + 0.55, 0) }
  kit.box(p, SLATE, 0.54, 0.04, 0.42, 0, H + 0.7, 0); for (const s of [-1, 1]) kit.box(p, '#8c5a4a', 0.12, 0.26, 0.12, s * 0.62, H + 0.36, 0)
  for (const [i, w] of [[0, 1.1], [1, 0.9], [2, 0.7]]) kit.box(p, '#c9c3b7', w, 0.035, 0.32 - i * 0.1, 0, i * 0.03, f + 0.2 - i * 0.05)
  // Windows at the back and on the sides.
  for (const y of [0.24, 0.68]) { for (let i = -3; i <= 3; i++) { kit.box(p, TRIM, 0.17, 0.27, 0.02, i * 0.29, y, -f); kit.box(p, dice(i, y) > 0.4 ? kit.window : kit.windowOff, 0.12, 0.22, 0.03, i * 0.29, y + 0.025, -f) } for (const s of [-1, 1]) for (const z of [-0.32, 0, 0.32]) { kit.box(p, TRIM, 0.02, 0.27, 0.17, s * W / 2, y, z); kit.box(p, dice(z, s) > 0.4 ? kit.window : kit.windowOff, 0.03, 0.22, 0.12, s * W / 2, y + 0.025, z) } }
  // The front, in two halves on hinges at the corners.
  const halves = [-1, 1].map((s) => {
    const h = kit.live(p, s * (W / 2 - 0.02), 0.08, f - 0.02), a = (x: number) => x - s * (W / 2 - 0.02)
    kit.box(h, WALL, W / 2 - 0.01, H, 0.05, a(s * W / 4), 0, 0)
    for (const y of [0.16, 0.6]) for (const x of [0.36, 0.66, 0.96]) { kit.box(h, TRIM, 0.18, 0.28, 0.02, a(s * x), y, 0.03); kit.box(h, dice(x * s, y) > 0.35 ? kit.window : kit.windowOff, 0.13, 0.23, 0.03, a(s * x), y + 0.025, 0.03) }
    kit.box(h, '#5b4030', 0.12, 0.4, 0.03, a(s * 0.065), 0, 0.03); kit.box(h, kit.window, 0.1, 0.25, 0.03, a(s * 0.06), 0.6, 0.03)
    for (const x of [0.16, 0.24]) kit.disk(h, TRIM, 0.03, 0.5, a(s * x), 0, 0.13, 0.026, 10) // pillars by the door
    kit.box(h, TRIM, 0.29, 0.05, 0.16, a(s * 0.145), 0.5, 0.09); kit.box(h, TRIM, 0.28, 0.09, 0.02, a(s * 0.14), 0.55, 0.16)
    return h
  })
  return { floor: 0.1, front: f, /** 0 shut, 1 wide open. */ open(k: number) { halves.forEach((h, i) => (h.rotation.y = (i ? 1 : -1) * 2.15 * k)) } }
}
/** An airliner, nose to +x. */
export function plane(kit: Kit, p: T.Object3D, tail = '#c8202f', body = '#fbfbf8') {
  const g = kit.live(p)
  kit.ball(g, body, 0.52, 0, 0.12, 0, 0.075, 0.075); kit.ball(g, '#33405a', 0.05, 0.43, 0.145, 0, 0.022, 0.045)
  for (const s of [-1, 1]) { const w = kit.box(g, '#dfe4e8', 0.15, 0.014, 0.52, -0.04, 0.1, s * 0.27); w.rotation.y = s * 0.45; kit.ball(g, '#7d8794', 0.075, 0.05, 0.065, s * 0.2, 0.03, 0.03); const t = kit.box(g, '#dfe4e8', 0.08, 0.012, 0.18, -0.45, 0.14, s * 0.1); t.rotation.y = s * 0.45 }
  kit.cut(g, tail, [[-0.53, 0], [-0.36, 0], [-0.48, 0.2], [-0.56, 0.2]], 0.016, 0, 0.15, 0)
  return g
}
/** The terminal: a long wave of timber and glass. Front to +z. */
export function terminal(kit: Kit, p: T.Object3D) {
  const wave = (x: number) => 0.34 + 0.1 * Math.cos((x / 1.1) * Math.PI * 0.5)
  kit.box(p, kit.glow('#ffd58a', '#a9cfe0'), 2.1, 0.3, 0.5, 0, 0, 0)
  const roof: P2[] = []; for (let i = 0; i <= 12; i++) { const x = -1.2 + i * 0.2; roof.push([x, wave(x)]) } for (let i = 12; i >= 0; i--) { const x = -1.2 + i * 0.2; roof.push([x, wave(x) - 0.05]) }
  kit.cut(p, '#d9e0e4', roof, 0.74); kit.cut(p, '#c08a55', roof.map(([x, y]) => [x * 0.98, y - 0.05]), 0.66)
  for (let i = -5; i <= 5; i++) { kit.box(p, '#b67c46', 0.035, 0.32, 0.035, i * 0.2, 0, 0.3); kit.box(p, '#f4f7f8', 0.02, 0.3, 0.02, i * 0.2 + 0.1, 0, 0.255) }
  kit.box(p, '#dfe5e8', 0.24, 0.16, 1.1, -0.2, 0, -0.7); kit.box(p, kit.glow('#ffd58a', '#a9cfe0'), 0.26, 0.06, 1, -0.2, 0.06, -0.7) // the pier
  const tower = kit.group(p, 1.55, 0, -0.35); kit.disk(tower, '#e6e8ea', 0.085, 0.95, 0, 0, 0, 0.06, 12); kit.disk(tower, kit.glow('#8fe0ff', '#35516b'), 0.12, 0.14, 0, 0.95, 0, 0.16, 12); kit.disk(tower, '#e6e8ea', 0.17, 0.04, 0, 1.09, 0, 0.13, 12); kit.rod(tower, '#c8372d', [0, 1.12, 0], [0, 1.35, 0], 0.012)
}
/** A steam engine from 1854 and its tender, 0.9 long, towards +x. The tall chimney is at (0.27, 0.42). */
export function steamer(kit: Kit, p: T.Object3D) {
  const g = kit.live(p), wheels: T.Group[] = []
  const boiler = kit.disk(g, '#2f6b4a', 0.085, 0.42, -0.1, 0.2, 0, 0.085, 14); boiler.rotation.z = -Math.PI / 2
  for (const x of [-0.06, 0.08, 0.22]) kit.ring(g, '#d9a441', 0.088, 0.008, x, 0.2, 0).rotation.y = Math.PI / 2
  kit.box(g, '#22242e', 0.58, 0.04, 0.16, 0.05, 0.09, 0); kit.disk(g, '#22242e', 0.03, 0.2, 0.25, 0.27, 0, 0.03, 10); kit.disk(g, '#d9a441', 0.035, 0.03, 0.25, 0.46, 0, 0.055, 10); kit.ball(g, '#d9a441', 0.05, 0.08, 0.29, 0, 0.06)
  kit.box(g, '#8c3a34', 0.05, 0.2, 0.17, -0.17, 0.12, 0); kit.box(g, '#8c3a34', 0.26, 0.13, 0.17, -0.4, 0.1, 0); kit.ball(g, '#22242e', 0.11, -0.4, 0.22, 0, 0.05, 0.07); kit.box(g, '#c8372d', 0.03, 0.05, 0.18, 0.36, 0.08, 0)
  for (const [x, r] of [[0.02, 0.095], [0.24, 0.055], [-0.32, 0.055], [-0.48, 0.055]]) for (const s of [-1, 1]) { const w = kit.live(g, x, r, s * 0.085), d = kit.disk(w, '#8c3a34', r, 0.02, 0, 0, -0.01, r, 14); d.rotation.x = Math.PI / 2; kit.box(w, '#d9a441', r * 1.7, 0.012, 0.024, 0, -0.006, 0); wheels.push(w) }
  return Object.assign(g, { roll(k: number) { wheels.forEach((w) => (w.rotation.z = -k)) } })
}
/** A flat wagon with logs. */
export function timber(kit: Kit, p: T.Object3D) {
  const g = kit.live(p); kit.box(g, '#4a3a34', 0.5, 0.035, 0.16, 0, 0.09, 0)
  for (const [y, z] of [[0.155, -0.05], [0.155, 0.05], [0.235, 0]]) { const l = kit.disk(g, y > 0.2 ? '#b98a58' : '#a67a4c', 0.045, 0.54, -0.27, y, z, 0.045, 8); l.rotation.z = -Math.PI / 2 }
  for (const x of [-0.17, 0.17]) for (const s of [-1, 1]) kit.disk(g, '#22242e', 0.045, 0.02, x, 0.05, s * 0.075 - 0.01, 0.045, 10).rotation.x = Math.PI / 2
  return g
}
/** Today's local train: one carriage, 0.55 long. */
export function carriage(kit: Kit, p: T.Object3D, front: 0 | 1 | -1) {
  const g = kit.live(p); kit.box(g, '#d8d9dc', 0.54, 0.15, 0.15, 0, 0.04, 0); kit.box(g, '#c8202f', 0.55, 0.04, 0.155, 0, 0.045, 0); kit.box(g, kit.glow('#ffe2a0', '#33405a'), 0.5, 0.055, 0.157, 0, 0.11, 0); kit.box(g, '#7d8794', 0.48, 0.02, 0.1, 0, 0.19, 0)
  if (front) { kit.box(g, '#c8202f', 0.06, 0.15, 0.152, front * 0.27, 0.04, 0); kit.box(g, '#22242e', 0.065, 0.055, 0.12, front * 0.272, 0.11, 0) }
  return g
}
/** The art centre: five rooms spread like a hand of cards, low and pale. */
export function artHouse(kit: Kit, p: T.Object3D) {
  for (let i = 0; i < 5; i++) { const g = kit.group(p); g.rotation.y = -1.15 + i * 0.57; kit.cut(g, i % 2 ? '#dfd6c6' : '#e8e0d1', [[-0.17, 0], [0.17, 0], [0.25, 0.22], [0.25, 0.27 + 0.03 * (i % 2)], [-0.25, 0.27 + 0.03 * (i % 2)], [-0.25, 0.22]], 0.7, 0, 0, -0.5); kit.box(g, kit.window, 0.24, 0.13, 0.03, 0, 0.05, -0.85); kit.box(g, '#8f9aa0', 0.4, 0.02, 0.6, 0, 0.3, -0.5) }
  kit.disk(p, '#d8cfbe', 0.34, 0.24, 0, 0, 0, 0.36, 12); kit.disk(p, kit.window, 0.35, 0.1, 0, 0.06, 0, 0.35, 12); kit.disk(p, '#8f9aa0', 0.38, 0.04, 0, 0.24, 0, 0.36, 12)
}
/** The hull of Maud as she came home: black, with bare ribs along the top, on her barge. Points to +x. */
export function maudHull(kit: Kit, p: T.Object3D) {
  kit.box(p, '#59707f', 1.5, 0.1, 0.62, 0, 0, 0); kit.box(p, '#c98a3a', 1.52, 0.03, 0.64, 0, 0.03, 0)
  const hull = new T.Shape([[-0.6, -0.12], [-0.5, -0.2], [0.35, -0.2], [0.62, 0], [0.35, 0.2], [-0.5, 0.2], [-0.6, 0.12]].map(([a, b]) => new T.Vector2(a, b))), m = kit.mesh(p, new T.ExtrudeGeometry(hull, { depth: 0.24, bevelEnabled: true, bevelThickness: 0.07, bevelSize: -0.06, bevelOffset: 0.05, bevelSegments: 2 }).rotateX(-Math.PI / 2), '#3a302c', 0, 0.17, 0); m.name = 'hull'
  kit.box(p, '#6d5644', 0.9, 0.02, 0.32, -0.08, 0.47, 0)
  for (let i = 0; i < 8; i++) for (const s of [-1, 1]) kit.box(p, i % 3 ? '#5a4a40' : '#7a6552', 0.028, 0.09 + 0.09 * dice(i, s), 0.028, -0.5 + i * 0.115, 0.46, s * 0.2)
  for (const x of [-0.45, 0.1]) for (const s of [-1, 1]) kit.rod(p, '#9aa3a8', [x, 0.1, s * 0.29], [x, 0.36, s * 0.22], 0.016)
}
/** A cast-iron stove, two storeys, with a picture on it. Front to +z. */
export function stove(kit: Kit, p: T.Object3D, warm = true) {
  const g = kit.live(p), iron = '#33343c'
  for (const x of [-0.09, 0.09]) for (const z of [-0.05, 0.05]) kit.box(g, iron, 0.025, 0.08, 0.025, x, 0, z)
  kit.box(g, iron, 0.26, 0.2, 0.17, 0, 0.07, 0); kit.box(g, iron, 0.2, 0.15, 0.14, 0, 0.29, 0); kit.box(g, '#25262d', 0.3, 0.025, 0.2, 0, 0.27, 0); kit.box(g, '#25262d', 0.23, 0.025, 0.17, 0, 0.44, 0); kit.ball(g, '#d9a441', 0.028, 0, 0.485, 0)
  kit.ring(g, '#6a6c78', 0.05, 0.01, 0, 0.365, 0.072); if (warm) kit.box(g, kit.lit('#ff8a3a'), 0.12, 0.07, 0.02, 0, 0.12, 0.08)
  return g
}
/** The capital, seen from the county: a pale shape with a few outlines everybody knows. */
export function capital(kit: Kit, p: T.Object3D, height: (x: number, z: number) => number, dry: (x: number, z: number) => boolean) {
  const tone = ['#e3e1da', '#d8d6cf', '#cdccc6']
  for (let i = 0; i < 130; i++) { const a = dice(i, 1) * 6.283, d = Math.sqrt(dice(i, 2)) * 2.3, x = Math.cos(a) * d * 1.25, z = Math.sin(a) * d * 0.8 - 0.55; if (!dry(x, z) || Math.hypot(x + 0.3, z - 0.25) < 0.45) continue; kit.box(p, tone[i % 3], 0.16 + 0.12 * dice(i, 3), 0.14 + 0.24 * dice(i, 4) * (1.3 - d / 2.6), 0.16 + 0.12 * dice(i, 5), x, height(x, z) - 0.03, z).rotation.y = dice(i, 6) }
  const y = height(-0.3, 0.1), hall = kit.group(p, -0.3, y, 0.1) // the City Hall, with its two towers
  kit.box(hall, tone[1], 0.5, 0.2, 0.22, 0, 0, 0); for (const s of [-1, 1]) kit.box(hall, tone[0], 0.17, 0.62, 0.2, s * 0.17, 0, -0.03)
  for (let i = 0; i < 7; i++) kit.box(p, tone[i % 3], 0.09, 0.32 + 0.22 * dice(i, 9), 0.2, 0.42 + i * 0.12, height(0.8, 0) - 0.03, 0.02 + 0.03 * i) // the thin houses by the station
  kit.halo(p, '#ffd9a0', 5, 0, 0.9, -0.3, { strength: 0.35 })
}
