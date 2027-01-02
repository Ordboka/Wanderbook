// The things that belong to Drammen: a corkscrew road, a bridge with three ends, a church, a theatre, a brewery, a car ship and a troll on a rope.
import * as T from 'three'
import type { Kit, P2, Paint } from '@/engine/kit'
import { TAU, lerp } from '@/engine/ease'

export const SPIRAL = { r: 0.92, low: 0.12, high: 3.75, turns: 6.5 }
/** Where the road is after a part `k`, seen from the middle of the hole. It starts and ends at the front and the back. */
export const wind = (k: number, r = SPIRAL.r, out = new T.Vector3()) => { const a = Math.PI / 2 + k * SPIRAL.turns * TAU; return out.set(Math.cos(a) * r, lerp(SPIRAL.low, SPIRAL.high, k), Math.sin(a) * r) }
export function spiral(kit: Kit, p: T.Object3D) {
  // The inside of the hill: half a well, and a floor.
  kit.mesh(p, new T.CylinderGeometry(1.5, 1.5, 4, 26, 1, true, Math.PI * 0.5, Math.PI).translate(0, 1.95, 0), new T.MeshStandardMaterial({ color: '#6d6a72', roughness: 1, side: T.DoubleSide, flatShading: true }))
  for (let i = 0; i < 34; i++) { const a = Math.PI + (i * 2.4) % Math.PI, y = 0.2 + (i / 34) * 3.5; kit.mesh(p, new T.DodecahedronGeometry(0.17 + 0.09 * ((i * 7) % 3), 0), i % 2 ? '#7a7780' : '#625f68', Math.cos(a) * 1.5, y, Math.sin(a) * 1.5) }
  kit.disk(p, '#77747c', 1.5, 0.06, 0, -0.02, 0, 1.5, 32); kit.disk(p, '#8a8790', 0.34, 3.715, 0, 0, 0, 0.3, 10); kit.disk(p, '#7a7780', 0.4, 0.12, 0, 3.6, 0, 0.45, 10)
  // The road, with a wall on the inside and light along the outside.
  const ribbon = (a: number, b: number, lift: number, thick: number, paint: Paint) => { const n = 300, pos: number[] = [], ix: number[] = [], v = new T.Vector3(); for (let i = 0; i <= n; i++) for (const [r, y] of [[a, lift], [b, lift], [b, lift - thick], [a, lift - thick]]) { wind(i / n, r, v); pos.push(v.x, v.y + y, v.z) } for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { const q = i * 4 + k, w = i * 4 + ((k + 1) % 4); ix.push(q, w, q + 4, w, w + 4, q + 4) } const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setIndex(ix); g.computeVertexNormals(); return kit.mesh(p, g, paint) }
  ribbon(1.17, 0.67, 0, 0.07, '#50525c'); ribbon(1.2, 1.16, 0.09, 0.15, '#c9c6c0'); ribbon(0.69, 0.66, 0.05, 0.1, '#a9a6a0'); ribbon(0.935, 0.905, 0.006, 0.01, '#f3efe2')
  const lamps = Array.from({ length: 66 }, (_, i) => { const m = new T.MeshBasicMaterial({ color: '#ffd58a' }), g = kit.live(p); wind((i + 0.5) / 66, 1.185, g.position); g.position.y += 0.12; kit.ball(g, m, 0.028); return m })
  return lamps
}
/** The three ends of the bridge and the place where they meet, flat on the ground. */
export const Y = { south: [-0.35, 2.05] as P2, mid: [0, -0.35] as P2, west: [-1.0, -1.75] as P2, east: [1.25, -1.6] as P2, rise: 0.62 }
export const deckAt = (from: P2, to: P2, k: number, out = new T.Vector3()) => out.set(lerp(from[0], to[0], k), Y.rise * Math.sin((from === Y.south ? 0.5 : 0) * Math.PI * k + (from === Y.south ? 0 : Math.PI / 2 * (1 - k))) + 0.04, lerp(from[1], to[1], k))
export function ypsilon(kit: Kit, p: T.Object3D, paint: (c: string) => Paint = (c) => c) {
  const white = paint('#f6f7f8'), strings: { g: T.Group; m: T.MeshStandardMaterial; at: T.Vector3 }[] = [], v = new T.Vector3(), w = new T.Vector3()
  const leg = (a: P2, b: P2) => { for (let i = 0; i < 12; i++) { deckAt(a, b, i / 12, v); deckAt(a, b, (i + 1) / 12, w); const l = v.distanceTo(w), g = kit.group(p, (v.x + w.x) / 2, (v.y + w.y) / 2, (v.z + w.z) / 2); g.rotation.set(0, -Math.atan2(w.z - v.z, w.x - v.x), Math.asin((w.y - v.y) / l), 'YXZ'); kit.box(g, white, l + 0.05, 0.05, 0.3, 0, -0.05, 0); kit.box(g, paint('#dfe2e4'), l + 0.05, 0.01, 0.24, 0, 0, 0); for (const s of [-1, 1]) { kit.box(g, white, l + 0.03, 0.012, 0.012, 0, 0.13, s * 0.145); kit.box(g, white, 0.012, 0.13, 0.012, 0, 0, s * 0.145) } } }
  leg(Y.south, Y.mid); leg(Y.mid, Y.west); leg(Y.mid, Y.east)
  // Two white needles that lean away from each other.
  for (const s of [-1, 1]) {
    const foot = new T.Vector3(s * 0.34, -0.55, -0.3), top = new T.Vector3(s * 0.95, 2.75, -0.42), d = top.clone().sub(foot), n = kit.group(p, foot.x, foot.y, foot.z); n.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize()); kit.disk(n, white, 0.05, d.length() * 0.5, 0, 0, 0, 0.075, 10); kit.disk(n, white, 0.075, d.length() * 0.5, 0, d.length() * 0.5, 0, 0.012, 10); kit.disk(p, '#a9a59b', 0.18, 0.4, foot.x, foot.y - 0.1, foot.z, 0.15, 12)
    for (let i = 0; i < 8; i++) {
      const north = i < 4, k = north ? 0.25 + i * 0.22 : 0.15 + (i - 4) * 0.22, end = north ? deckAt(Y.mid, s < 0 ? Y.west : Y.east, k, new T.Vector3()) : deckAt(Y.south, Y.mid, k, new T.Vector3()); end.x += s * 0.14 * (north ? 0 : 1); const up = foot.clone().lerp(top, 0.62 + 0.045 * (i % 4) + 0.12 * (north ? 1 : 0.6)), m = new T.MeshStandardMaterial({ color: '#eef1f4', emissive: '#ffffff', emissiveIntensity: 0.12 }), g = kit.live(p, end.x, end.y, end.z)
      kit.rod(g, m, [0, 0, 0], [up.x - end.x, up.y - end.y, up.z - end.z], 0.015); strings.push({ g, m, at: end.clone().lerp(up, 0.4) })
    }
  }
  return strings
}
/** Bragernes church: red brick, tall and thin tower. Front +z. */
export function bragernes(kit: Kit, p: T.Object3D) {
  const brick = '#a4523c', light = '#d8b48a', slate = '#4a5660'; kit.box(p, brick, 0.86, 0.72, 1.7, 0, 0, -0.75); kit.cut(p, brick, [[-0.43, 0], [0.43, 0], [0, 0.6]], 1.7, 0, 0.72, -0.75); for (const s of [-1, 1]) { const r = kit.box(p, slate, 0.8, 0.05, 1.8, s * 0.23, 0.99, -0.75); r.rotation.z = -s * 0.95; for (let i = 0; i < 5; i++) { const z = -0.1 - i * 0.33; kit.box(p, brick, 0.09, 0.66, 0.09, s * 0.46, 0, z); if (i < 4) { kit.box(p, light, 0.03, 0.42, 0.15, s * 0.43, 0.16, z - 0.165); kit.box(p, kit.window, 0.04, 0.38, 0.1, s * 0.43, 0.18, z - 0.165) } } }
  kit.box(p, brick, 0.46, 1.75, 0.46, 0, 0, 0.2); for (const y of [0.75, 1.3, 1.72]) kit.box(p, light, 0.5, 0.045, 0.5, 0, y, 0.2); for (const [x, z] of [[-0.23, -0.03], [0.23, -0.03], [-0.23, 0.43], [0.23, 0.43]]) { kit.box(p, brick, 0.1, 1.9, 0.1, x, 0, z); kit.cone(p, slate, 0.07, 0.26, x, 1.9, z, 6) }
  kit.cone(p, slate, 0.31, 1.45, 0, 1.76, 0.2, 8); kit.ball(p, '#e6b84a', 0.035, 0, 3.23, 0.2); kit.rod(p, '#e6b84a', [0, 3.2, 0.2], [0, 3.42, 0.2], 0.012); kit.rod(p, '#e6b84a', [-0.06, 3.34, 0.2], [0.06, 3.34, 0.2], 0.012)
  kit.cut(p, light, [[-0.14, 0], [0.14, 0], [0.14, 0.32], [0, 0.5], [-0.14, 0.32]], 0.04, 0, 0, 0.44); kit.cut(p, '#4a2f26', [[-0.1, 0], [0.1, 0], [0.1, 0.3], [0, 0.43], [-0.1, 0.3]], 0.05, 0, 0, 0.445); for (const s of [0, 1, 2, 3]) { const a = (s * Math.PI) / 2, x = Math.sin(a) * 0.235, z = 0.2 + Math.cos(a) * 0.235; const d = kit.disk(p, '#f4f1e6', 0.12, 0.02, x, 1.52, z, 0.12, 16); d.rotation.set(Math.PI / 2, 0, -a, 'YXZ'); d.rotation.set(0, 0, 0); d.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(Math.sin(a), 0, Math.cos(a))); kit.box(p, kit.window, s % 2 ? 0.03 : 0.12, 0.3, s % 2 ? 0.12 : 0.03, x, 0.9, z) }
}
/** The theatre. Front +z: round arches, a balcony, and a gable. In layers, for those who have to build it twice. */
export function theatre(kit: Kit, p: T.Object3D) {
  const wall = '#ecdcb4', white = '#fbf6e8', roof = '#6a7780', layers = Array.from({ length: 5 }, () => kit.live(p)), [a, b, c, d, e] = layers, W = 1.25, D = 1.05
  // Only the walls are always there.
  for (const [w, l, x, z] of [[W, 0.06, 0, -D / 2], [0.06, D, -W / 2, 0], [0.06, D, W / 2, 0]]) kit.box(p, wall, w, 0.8, l, x, 0, z); kit.box(p, '#c9bfa6', W + 0.2, 0.05, D + 0.24, 0, 0, 0.05)
  for (const x of [-0.5, -0.25, 0.25, 0.5]) kit.box(p, wall, 0.1, 0.8, 0.1, x * 1.15, 0, D / 2); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) for (const y of [0.12, 0.5]) kit.box(p, kit.window, 0.03, 0.22, 0.13, (s * W) / 2 + s * 0.02, y, -0.32 + i * 0.32)
  kit.box(a, white, W + 0.08, 0.05, 0.16, 0, 0.42, D / 2 + 0.02); for (let i = 0; i < 9; i++) kit.box(a, white, 0.025, 0.09, 0.025, -0.4 + i * 0.1, 0.47, D / 2 + 0.17); kit.box(a, white, 0.9, 0.02, 0.05, 0, 0.555, D / 2 + 0.17); kit.box(a, white, 0.9, 0.03, 0.2, 0, 0.44, D / 2 + 0.09)
  for (let i = 0; i < 5; i++) { const x = -0.46 + i * 0.23; kit.disk(b, white, 0.075, 0.03, x, 0.7, D / 2 + 0.05, 0.075, 16).rotation.x = Math.PI / 2; if (i !== 2) kit.box(b, i % 4 ? kit.window : kit.window, 0.13, 0.2, 0.03, x, 0.5, D / 2 + 0.01) } kit.box(b, white, W + 0.1, 0.07, D + 0.1, 0, 0.8, 0)
  kit.box(c, wall, W - 0.1, 0.22, D - 0.1, 0, 0.86, 0); kit.cut(c, white, [[-0.42, 0], [0.42, 0], [0, 0.24]], 0.1, 0, 0.88, D / 2 - 0.02); kit.cut(c, '#c9a24a', [[-0.26, 0.03], [0.26, 0.03], [0, 0.17]], 0.03, 0, 0.88, D / 2 + 0.04)
  kit.mesh(d, new T.ConeGeometry(1, 1, 4, 1).rotateY(Math.PI / 4).scale(0.88, 0.34, 0.74).translate(0, 0.17, 0), roof, 0, 1.08, -0.05); kit.box(e, wall, 0.5, 0.3, 0.4, 0, 1.2, -0.25); kit.box(e, white, 0.56, 0.04, 0.46, 0, 1.5, -0.25); kit.mesh(e, new T.ConeGeometry(1, 1, 4, 1).rotateY(Math.PI / 4).scale(0.4, 0.2, 0.34).translate(0, 0.1, 0), roof, 0, 1.54, -0.25); kit.ball(e, '#e6b84a', 0.04, 0, 1.78, -0.25)
  const curtains = [-1, 1].map((s) => { const g = kit.live(p, s * 0.2, 0.08, D / 2 - 0.02); for (let i = 0; i < 5; i++) kit.disk(g, i % 2 ? '#b32430' : '#8f1a26', 0.028, 0.32, (i - 2) * 0.04, 0, 0, 0.028, 8); return g })
  return { layers, curtains }
}
export function brewery(kit: Kit, p: T.Object3D) {
  const brick = '#b06a48'; kit.block(p, brick, 0.95, 0.72, 0.62, 0, 0, { roof: '#59626b', turn: 0 }); kit.block(p, '#c98a5a', 0.55, 0.98, 0.55, -0.68, 0.02, { roof: '#59626b' }); kit.disk(p, '#a3553c', 0.09, 1.25, 0.32, 0.4, -0.42, 0.065, 10); kit.sign(p, 'AASS', 0.2, 0.02, 0.86, 0.3, { bg: '#1f5a3c', ink: '#ffe9b0' }); for (const x of [-0.95, -0.72]) kit.lathe(p, '#c9cdd3', [[0.1, 0], [0.1, 0.5], [0.05, 0.6], [0, 0.62]], x, 0, 0.48, 12)
}
/** A car carrier: a shoe box that goes to sea. Bow along +x, the ramp comes down at the stern. */
export function carrier(kit: Kit, p: T.Object3D) {
  const g = kit.live(p); kit.cut(g, '#2f4a7a', [[-1.5, 0], [1.35, 0], [1.62, 0.34], [-1.5, 0.34]], 0.72, 0, -0.12, 0); kit.cut(g, '#f1f3f4', [[-1.5, 0.22], [1.58, 0.22], [1.7, 1.02], [-1.5, 1.02]], 0.7, 0, 0, 0); kit.box(g, '#d9dcdf', 2.9, 0.04, 0.6, 0.05, 1.02, 0); kit.box(g, '#f8f8f6', 0.3, 0.2, 0.62, 1.25, 1.06, 0); kit.box(g, '#2b3a52', 0.31, 0.07, 0.56, 1.26, 1.15, 0); kit.box(g, '#e07a2a', 0.24, 0.26, 0.2, -1.05, 1.06, 0); for (const s of [-1, 1]) { kit.box(g, '#2f4a7a', 2.2, 0.08, 0.02, 0, 0.62, s * 0.35); for (let i = 0; i < 9; i++) kit.box(g, '#b9bfc6', 0.1, 0.05, 0.02, -1.2 + i * 0.3, 0.84, s * 0.35) } kit.box(g, '#20242c', 0.03, 0.46, 0.5, -1.5, 0.26, 0)
  const ramp = kit.live(g, -1.52, 0.27, 0); kit.box(ramp, '#59626b', 0.78, 0.035, 0.46, -0.39, 0, 0)
  return { g, ramp }
}
/** A wooden troll wound round with rope. */
export function ropeTroll(kit: Kit, p: T.Object3D, size = 1) {
  const g = kit.live(p), wood = '#9a6a3e'; g.scale.setScalar(size); kit.lathe(g, wood, [[0, 0], [0.17, 0.01], [0.2, 0.12], [0.16, 0.32], [0.1, 0.4], [0, 0.42]], 0, 0.05, 0, 12); for (const s of [-1, 1]) { kit.ball(g, '#6b4630', 0.08, s * 0.09, 0.04, 0.05, 0.045, 0.12); kit.rod(g, wood, [s * 0.16, 0.32, 0], [s * 0.29, 0.16, 0.07], 0.03); kit.ball(g, wood, 0.042, s * 0.3, 0.14, 0.08) }
  const rope = kit.live(g), n = 6.5; kit.tube(rope, '#e2c68e', Array.from({ length: 60 }, (_, i) => { const k = i / 59, a = k * n * TAU, r = lerp(0.215, 0.13, k ** 1.4); return [Math.cos(a) * r, 0.08 + k * 0.33, Math.sin(a) * r] as [number, number, number] }), 0.018)
  const head = kit.live(g, 0, 0.46, 0); kit.ball(head, wood, 0.15, 0, 0.1, 0, 0.13, 0.13); kit.ball(head, '#b98a55', 0.05, 0, 0.08, 0.15, 0.045, 0.085); for (const s of [-1, 1]) { kit.ball(head, '#fffdf4', 0.036, s * 0.058, 0.145, 0.105); kit.ball(head, '#241d2b', 0.017, s * 0.058, 0.145, 0.138); kit.ball(head, wood, 0.05, s * 0.16, 0.1, 0, 0.065, 0.025) } for (let i = 0; i < 9; i++) kit.rod(head, '#e2c68e', [0, 0.2, 0], [0.13 * Math.cos(i * 0.7), 0.33 + 0.03 * (i % 2), 0.1 * Math.sin(i * 0.7)], 0.014)
  return { g, rope, head }
}
