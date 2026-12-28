// The mountain, cut open like a doll's house: the tunnel for the train, the shaft, the hall, and two small rooms.
import * as T from 'three'
import type { Kit } from '@/engine/kit'

/** Where the cut stands, and which way it looks. */
export const WALL = { x: -6.5, z: 3.1, turn: 0.86 }
/** The skyline, from left to right. */
export const PROFILE: [x: number, y: number][] = [[-4.6, 1.5], [-3.9, 2.5], [-3, 3.1], [-2, 3.5], [-1.2, 4.05], [-0.3, 4.2], [0.6, 4.15], [1.6, 4.25], [2.6, 4.1], [3.5, 3.95], [4.1, 3.2], [4.5, 1.7]]

export function face(kit: Kit, g: T.Object3D) {
  const s = new T.Shape(), go = (pts: number[][]) => pts.forEach(([x, y]) => s.lineTo(x, y)); s.moveTo(-4.6, -0.2)
  // Floor, tunnel, and up the shaft and down again, in one line.
  go([[4.5, -0.2], [4.5, 0.12], [-0.62, 0.12], [-0.72, 0.5], [-0.5, 1.1], [-0.52, 2.2], [-0.44, 3.3], [-0.2, 3.62], [0.24, 3.6], [0.46, 3.25], [0.5, 2.1], [0.52, 1.12], [1.4, 1.04], [2.6, 1.1], [3.6, 1.02], [4.5, 1.08]]); go([...PROFILE].reverse())
  const egg = (x: number, y: number, a: number, b: number, floor: number) => { const h = new T.Path(), pts: T.Vector2[] = []; for (let i = 0; i < 18; i++) { const q = (i / 18) * Math.PI * 2; pts.push(new T.Vector2(x + Math.cos(q) * a * (1 + 0.05 * Math.sin(i * 2.3)), Math.max(floor, y + Math.sin(q) * b * (1 + 0.05 * Math.cos(i * 1.7))))) } h.setFromPoints(pts.filter((p, i) => !i || p.distanceTo(pts[i - 1]) > 0.02)); h.closePath(); s.holes.push(h) }
  egg(-2.65, 0.6, 1.05, 0.72, 0.14); egg(2.55, 1.86, 0.98, 0.5, 1.6); egg(-2.75, 2.2, 0.62, 0.5, 1.84)
  kit.mesh(g, new T.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }).translate(0, 0, -1), '#b4b9be')
  kit.cut(g, '#3b3a44', [[-4.4, -0.15], [4.42, -0.15], [4.42, 1.55], [3.9, 3], [1, 3.9], [-1, 3.8], [-3, 2.9], [-4.3, 1.5]], 0.12, 0, 0, -0.98)
  // Layers, moss on top, and the thin threads that all this was about.
  for (let i = 0; i < PROFILE.length - 1; i++) { const [a, b] = PROFILE[i], [c, d] = PROFILE[i + 1], l = Math.hypot(c - a, d - b), t = kit.box(g, i % 2 ? '#6d9a50' : '#78a458', l + 0.08, 0.1, 1.1, (a + c) / 2, (b + d) / 2 - 0.05, -0.5); t.rotation.z = Math.atan2(d - b, c - a) }
  const vein = kit.lit('#dfeaf4'), thread = (...p: [number, number][]) => { for (let i = 1; i < p.length; i++) kit.rod(g, vein, [p[i - 1][0], p[i - 1][1], 0.004], [p[i][0], p[i][1], 0.004], 0.014) }
  thread([-4.1, 0.5], [-3.95, 1], [-4.05, 1.4], [-3.8, 1.9]); thread([-1.35, 0.4], [-1.15, 1], [-1.3, 1.5], [-1.05, 2.1], [-1.2, 2.7]); thread([-1.3, 1.5], [-1.6, 1.75]); thread([0.85, 1.25], [1, 1.7], [0.9, 2.2], [1.05, 2.5]); thread([3.75, 1.25], [3.9, 1.7], [3.8, 2.2]); thread([-1.7, 2.95], [-1.45, 3.2], [-1.5, 3.5])
  for (const [x, y, w] of [[-3.2, 1.55, 1.1], [3.9, 0.4, 0], [1.5, 2.45, 0.6], [-1.5, 3.05, 0.7], [0, -0.02, 6], [-3.6, 0.05, 1.2]]) if (w) kit.box(g, '#9da3a9', w, 0.05, 0.02, x, y, 0.002).rotation.z = 0.05
}
