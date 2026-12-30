// What the celebrations of Norrbotten share: things laid over the land and the bay, and a way to say where something is beside a slanting name.
import * as T from 'three'
import type { Kit, P2, Paint } from '@/engine/kit'
import { V } from '@/engine/stagecraft'
import { ground } from './ground'

export const RIM = 18.75
export const floor = (x: number, z: number) => Math.max(0.06, ground().floor(x, z))
/** Beside a name that lies at `at` and is turned by `yaw`: `u` to the right and `v` towards whoever reads it. */
export function beside([x, z]: [number, number], yaw: number, up: (x: number, z: number) => number = floor) {
  const a = (yaw * Math.PI) / 180, c = Math.cos(a), n = Math.sin(a)
  return { rad: a, at: (u: number, v: number, over = 0, out = V()) => { out.set(x + u * c + v * n, 0, z - u * n + v * c); return out.setY(up(out.x, out.z) + over) } }
}
/** Snow, a meadow or ice over the land, with straight sides and a ragged edge. Houses are left out. It grows from the middle, or from the left with `sweep`. */
export function cover(parent: T.Object3D, material: T.Material, { at, wide, deep, yaw = 0, over = 0.06, up = floor }: { at: [number, number]; wide: number; deep: number; yaw?: number; over?: number; up?: (x: number, z: number) => number }) {
  const R = 40, A = 132, pos: number[] = [], ix: number[] = [], b = beside(at, yaw, () => 0), p = V()
  for (let i = 0; i <= R; i++) for (let j = 0; j <= A; j++) {
    const a = (j / A) * Math.PI * 2, c = Math.cos(a), n = Math.sin(a), r = ((i / R) * (1 + 0.025 * Math.sin(a * 7 + 1) + 0.02 * Math.sin(a * 16))) / (c ** 6 + n ** 6) ** (1 / 6)
    b.at((c * r * wide) / 2, (n * r * deep) / 2, 0, p); const l = Math.hypot(p.x, p.z), k = Math.min(1, RIM / l); p.x *= k; p.z *= k
    pos.push(p.x, up(p.x, p.z) + over * (i > R - 1 || ground().homes.some((h) => Math.hypot(h.x - p.x, h.z - p.z) < 0.36) ? -0.6 : 1), p.z); if (i < R && j < A) { const q = i * (A + 1) + j; ix.push(q, q + A + 1, q + 1, q + 1, q + A + 1, q + A + 2) }
  }
  const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setIndex(ix); g.computeVertexNormals(); if (g.attributes.normal.getY(20 * (A + 1) + 7) < 0) { g.setIndex(ix.map((_, i) => ix[i - (i % 3) + [0, 2, 1][i % 3]])); g.computeVertexNormals() }
  const m = new T.Mesh(g, material); m.userData.keep = m.userData.ghost = true; m.receiveShadow = true; m.frustumCulled = false; parent.add(m)
  return { m, spread(k: number) { m.visible = k > 0; g.setDrawRange(0, Math.round(k * R) * A * 6) } }
}
export const turnTo = (a: number, b: number, k: number) => a + ((((b - a + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) - Math.PI) * k
/** Curtains of northern light, over whatever stands below them. `glow` 0 to 1, and they wave with t. */
export function aurora(parent: T.Object3D, folds: { from: [number, number, number]; to: [number, number, number]; tall: number; seed: number }[]) {
  const N = 70, sheets = folds.map(({ from, to, tall, seed }) => {
    const pos = new Float32Array((N + 1) * 9), col = new Float32Array((N + 1) * 9), ix: number[] = []; for (let i = 0; i < N; i++) for (const r of [0, 1]) { const q = i * 3 + r; ix.push(q, q + 3, q + 1, q + 1, q + 3, q + 4) }
    const g = new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(pos, 3)).setAttribute('color', new T.BufferAttribute(col, 3)).setIndex(ix), m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false }))
    m.userData.keep = m.userData.live = m.userData.ghost = true; m.frustumCulled = false; parent.add(m); return { m, g, pos, col, from: V(...from), to: V(...to), tall, seed }
  }), p = V(), n = V()
  return { play(t: number, glow: number) {
    for (const { m, g, pos, col, from, to, tall, seed } of sheets) {
      m.visible = glow > 0.01; if (!m.visible) continue; n.subVectors(to, from).cross(V(0, 1, 0)).normalize()
      for (let i = 0; i <= N; i++) { const u = i / N, w = 0.9 * Math.sin(u * 9 + t * 0.7 + seed) + 0.5 * Math.sin(u * 21 - t * 1.1 + seed * 2), s = glow * Math.sin(u * Math.PI) ** 0.7 * (0.55 + 0.3 * Math.sin(u * 34 + t * 2.3 + seed) + 0.15 * Math.sin(u * 71 - t * 3)); p.lerpVectors(from, to, u).addScaledVector(n, w)
        for (const [k, h, c] of [[0, 0, [0, 0, 0]], [1, 0.22, [0.08, 0.6, 0.27]], [2, 1, [0.1, 0, 0.16]]] as const) { const q = (i * 3 + k) * 3; pos[q] = p.x; pos[q + 1] = p.y + 0.35 * Math.sin(u * 11 - t * 0.8 + seed) + h * tall * (0.8 + 0.2 * Math.sin(u * 13 + t)); pos[q + 2] = p.z; for (const e of [0, 1, 2]) col[q + e] = c[e] * s } }
      g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true
    }
  } }
}
/** The bay as one flat piece, over the drifting ice of spring, so that something can happen on it. The coast sticks out of it. */
export const bay = (kit: Kit, parent: T.Object3D, paint: Paint, y = 0.036) => kit.area(parent, paint, [...Array.from({ length: 24 }, (_, i): P2 => { const a = 0.53 + (i / 23) * 0.92; return [Math.cos(a) * 18.75, Math.sin(a) * 18.75] }), [2.7, 13.4], [4.4, 10], [9, 9.3], [13.5, 9.3]], { y, h: 0.01, soft: false })
