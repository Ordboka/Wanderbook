// What the celebrations of the county share: a piece of the map with its own directions, a clear view, people with arms, and a sheet to lay over the land.
import * as T from 'three'
import type { Kit } from '@/engine/kit'
import { arc, bends, dots, type Stroke } from '@/engine/letters'
import type { Stagehand } from '@/engine/party'
import { V, away, onLand } from '@/engine/stagecraft'
import { doll, limb } from '../shared'
import { ground } from './ground'

export const NAME = 'JÖNKÖPING', UP = V(0, 1, 0), RIM = 17.95
/** The map opens at yaw 6. This is what to turn the camera by to look from `yaw`. */
export const from = (yaw: number) => yaw - 6
type Own = NonNullable<Parameters<typeof onLand>[3]['own']>
/** Letters with round corners, for whatever does not like to be folded. */
export const ROUND: Own = {
  N: [0.68, (p) => [bends(0.075, [0.01, 0], [0.01, 1.2], [0.67, -0.2], [0.67, 1])]],
  K: [0.62, (p) => [p([0.01, 0], [0.01, 1]), bends(0.05, [0.58, 1], [0.05, 0.47], [0.61, 0])]],
  P: [0.6, () => [arc(bends(0.09, [0.01, 0], [0.01, 1], [0.3, 1]), 0.3, 0.72, 0.29, 0.28, 90, -90).lineTo(0.13, 0.44) as T.Path]],
  G: [0.74, (p) => [arc(p(), 0.38, 0.5, 0.38, 0.5, 50, 318).lineTo(0.71, 0.4).lineTo(0.69, 0.45).lineTo(0.64, 0.47).lineTo(0.42, 0.47) as T.Path]],
}

/** A piece of the map as the audience sees it from `yaw`: a to the right, b towards them, and no lakes to fall into. */
export function site(stage: Stagehand, x: number, z: number, yaw: number, { wide = 9, deep = 5 } = {}) {
  const { kit, root } = stage, land = ground(), w = (yaw * Math.PI) / 180, c = Math.cos(w), s = Math.sin(w), g = kit.live(root, x, 0, z); g.rotation.y = w; g.updateMatrixWorld(true)
  const own = g.matrixWorld.clone(), back = own.clone().invert(), bare = (a: number, b: number) => { const u = x + a * c + b * s, v = z - a * s + b * c; return Math.max(0.05, land.floor(u, v), land.near(u, v, 0.4)?.l.y ?? 0) }, kept = new Map<string, number>()
  /** Smooth, and never below the real ground. */
  const y = (a: number, b: number) => { const k = `${a.toFixed(2)} ${b.toFixed(2)}`; let v = kept.get(k); if (v === undefined) { const ring = (r: number) => { let sum = 0; for (let i = 0; i < 8; i++) sum += bare(a + r * Math.cos(i * 0.785), b + r * Math.sin(i * 0.785)); return sum / 8 }; v = Math.max(bare(a, b), ring(0.9), ring(1.9) - 0.03) + 0.04; if (kept.size < 60000) kept.set(k, v) } return v }
  const out = (a: number, h: number, b: number) => V(a, h, b).applyMatrix4(own), p = V()
  // Everyday traffic, clouds and mist would go right through it.
  for (const o of root.parent?.children ?? []) if (o !== root && o.userData.live) away(root, o, () => { p.copy(o.position).applyMatrix4(back); return o.position.y > 5 || (Math.abs(p.x) < wide && Math.abs(p.z) < deep) })
  return { g, y, bare, out, aim: (a: number, h: number, b: number) => out(a, h, b).toArray() as [number, number, number], into: (a: number, h: number, b: number) => V(a, h, b).applyMatrix4(back), rim: (a: number, b: number) => Math.hypot(x + a * c + b * s, z - a * s + b * c) }
}
export type Site = ReturnType<typeof site>
/** Something laid over that piece of land, that spreads from the middle and stops at the rim of the island. */
export function cover(s: Site, material: T.Material, { a = 0, b = 0, wide, deep, over = 0.05 }: { a?: number; b?: number; wide: number; deep: number; over?: number }) {
  const R = 40, A = 110, pos: number[] = [], ix: number[] = []
  for (let j = 0; j <= A; j++) { const w = (j / A) * Math.PI * 2, e = (v: number) => Math.sign(v) * Math.abs(v) ** 0.7, rough = 1 + 0.03 * Math.sin(w * 7 + 1) + 0.025 * Math.sin(w * 13); let u = (e(Math.cos(w)) * wide * rough) / 2, v = (e(Math.sin(w)) * deep * rough) / 2, n = 0; while (s.rim(a + u, b + v) > RIM && n++ < 80) { u *= 0.98; v *= 0.98 } for (let i = 0; i <= R; i++) { const k = i / R; pos.push(a + u * k, s.y(a + u * k, b + v * k) + over * (i > R - 1 ? -0.6 : 1), b + v * k); if (i < R && j < A) { const q = j * (R + 1) + i; ix.push(q, q + R + 1, q + 1, q + 1, q + R + 1, q + R + 2) } } }
  // In rings, so that it can grow.
  const rings: number[] = []; for (let i = 0; i < R; i++) for (let j = 0; j < A; j++) rings.push(...ix.slice((j * R + i) * 6, (j * R + i) * 6 + 6))
  const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setIndex(rings); g.computeVertexNormals(); const m = new T.Mesh(g, material); m.userData.keep = m.userData.ghost = true; m.receiveShadow = true; m.frustumCulled = false; s.g.add(m)
  return { m, spread(k: number) { m.visible = k > 0; g.setDrawRange(0, Math.round(k * R) * A * 6) } }
}
/** Somebody with arms: `arms[0]` is on their right. */
export function folk(kit: Kit, p: T.Object3D, coat: string, look: Parameters<typeof doll>[3] = {}, size = 0.7) { const g = doll(kit, p, coat, look), arms = [-1, 1].map((s) => limb(kit, g, coat, s, 0.17, look.skin)); g.scale.setScalar(size); return { g, arms } }
/** Points of the strokes in the order they are written, each with how far the pen is then. */
export const along = (strokes: Stroke[], starts: number[], gap: number) => strokes.flatMap((s, i) => dots([s], gap).map((d, k, all) => ({ ...d, at: starts[i] + ((k + 0.5) / all.length) * s.long, stroke: i })))
/** An arm with an elbow, for somebody big: from the shoulder to wherever the hand has to be. The elbow goes towards `bend`. */
export function joint(kit: Kit, p: T.Object3D, color: string, r: number, upper: number, lower: number) {
  const parts = [upper, lower].map((l, i) => { const o = kit.live(p); kit.disk(o, color, r * (i ? 0.9 : 1.1), 1, 0, 0, 0, r * (i ? 0.72 : 0.95), 10); return { o, l } }), knob = kit.live(p); kit.ball(knob, color, r)
  const d = V(), e = V(), q = V()
  return (from: T.Vector3, to: T.Vector3, bend: T.Vector3) => {
    d.subVectors(to, from); const far = Math.max(0.05, d.length()), k = Math.max(1, far / ((upper + lower) * 0.995)), u = upper * k, w = lower * k, x = (u * u - w * w + far * far) / (2 * far), h = Math.sqrt(Math.max(0, u * u - x * x)); d.normalize(); q.copy(bend).addScaledVector(d, -bend.dot(d)).normalize(); e.copy(from).addScaledVector(d, x).addScaledVector(q, h)
    for (const [i, a, b] of [[0, from, e], [1, e, to]] as const) { const { o } = parts[i]; o.position.copy(a); q.subVectors(b, a); o.scale.set(1, q.length(), 1); o.quaternion.setFromUnitVectors(UP, q.normalize()) } knob.position.copy(e)
  }
}
export const turnY = (q: T.Quaternion, a: number) => q.setFromAxisAngle(UP, a)
export { V }
