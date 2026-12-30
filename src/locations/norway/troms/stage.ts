// What the celebrations in shows/ share: an empty sea and sky, snow on everything there is, people in winter clothes, and arms that reach.
import * as T from 'three'
import { paint } from '@/engine/bake'
import type { Kit } from '@/engine/kit'
import type { Stagehand } from '@/engine/party'
import type { Stroke } from '@/engine/letters'
import { V, away, pace, pen } from '@/engine/stagecraft'
import { doll, limb, type Dress } from '../more-romsdal/parts'
import { land } from './ground'

/** Clouds and the eagle wait, and so does everything alive in the box between these corners: ferries, sights, the pages in here. */
export function clear({ root, doors }: Stagehand, [x0, z0, x1, z1]: [number, number, number, number]) {
  const pages = new Set<T.Object3D>(doors.map((d) => d.group))
  for (const o of root.parent?.children ?? []) if (o !== root && (o.userData.live || pages.has(o))) away(root, o, () => o.position.y > 2.6 || (o.position.x > x0 && o.position.x < x1 && o.position.z > z0 && o.position.z < z1))
}
/** Snow on whatever lies flat enough: hills, roofs, birches. `line` is how far down it has come. */
export function winter({ root }: Stagehand, color = '#f1f6fb') {
  const m = new T.MeshStandardMaterial({ color, roughness: 0.85, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }), line = { value: 9 }
  m.onBeforeCompile = (s) => {
    s.uniforms.line = line
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vSnow;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSnow=vec2(position.y,normal.y);')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vSnow;uniform float line;').replace('#include <color_fragment>', '#include <color_fragment>\nif(vSnow.y<.42||vSnow.x<max(line,.07))discard;')
  }
  for (const o of [...(root.parent?.children ?? [])]) if (o instanceof T.Mesh && o.material === paint) { const s = new T.Mesh(o.geometry, m); s.position.copy(o.position); s.quaternion.copy(o.quaternion); s.scale.copy(o.scale); s.userData.keep = s.userData.ghost = true; s.receiveShadow = true; root.add(s) }
  return line
}
export const bare = (x: number, z: number) => Math.max(0, land.height(x, z))

/** Somebody with two arms. Faces +z. */
export function hand(kit: Kit, p: T.Object3D, coat: string, dress: Dress = {}, size = 1) { const g = doll(kit, p, coat, dress), arms = [-1, 1].map((s) => limb(kit, g, coat, s)); g.scale.setScalar(size); return { g, arms } }
const DOWN = V(0, -1, 0)
/** Stretches an arm so that the hand is at `to`, seen from the doll. */
export function grip(arm: T.Object3D, to: T.Vector3) { const d = to.clone().sub(arm.position), n = d.length(); arm.quaternion.setFromUnitVectors(DOWN, d.normalize()); arm.scale.set(1, Math.min(2, Math.max(0.5, n / 0.185)), 1) }
/** Turns something that faces +z towards a spot. */
export const face = (o: T.Object3D, x: number, z: number) => { o.rotation.y = Math.atan2(x - o.position.x, z - o.position.z) }
export const show = (o: T.Object3D, k: number, size = 1) => { o.visible = k > 0.01; o.scale.setScalar(Math.max(0.01, k * size)) }

/** A pen over some strokes that starts at `from` and is done at `to`, and when it passes a spot. */
export function writer(strokes: Stroke[], from: number, to: number, lift = 0.2) {
  const p = pen(strokes, lift), far = (t: number) => pace(t, from, to, 0.06) * p.long
  return { ...p, far, when(d: number) { let a = from, b = to; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (far(m) < d) a = m; else b = m } return (a + b) / 2 } }
}
/** A piece of land of its own, triangle by triangle, as the rest of the map. */
export function rise(kit: Kit, p: T.Object3D, [x0, x1]: [number, number], [z0, z1]: [number, number], cell: number, height: (x: number, z: number) => number, color: (y: number, steep: number, x: number, z: number, i: number) => string) {
  const nx = Math.ceil((x1 - x0) / cell), nz = Math.ceil((z1 - z0) / cell), pos: number[] = [], col: number[] = [], c = new T.Color()
  const at = Array.from({ length: (nx + 1) * (nz + 1) }, (_, k) => { const x = x0 + (k % (nx + 1)) * cell, z = z0 + Math.floor(k / (nx + 1)) * cell; return [x, height(x, z), z] })
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = j * (nx + 1) + i
    for (const f of (i + j) % 2 ? [[k, k + nx + 1, k + 1], [k + 1, k + nx + 1, k + nx + 2]] : [[k, k + nx + 1, k + nx + 2], [k, k + nx + 2, k + 1]]) {
      const v = f.map((n) => at[n]), ys = v.map((q) => q[1]); if (Math.max(...ys) < -0.05) continue
      c.set(color((ys[0] + ys[1] + ys[2]) / 3, (Math.max(...ys) - Math.min(...ys)) / cell, v[0][0], v[0][2], k * 2 + f[1])); for (const q of v) { pos.push(...q); col.push(c.r, c.g, c.b) }
    } }
  const m = kit.mesh(p, kit.colored(pos, col), '#ffffff'); m.receiveShadow = m.castShadow = true; return m
}
export { V }
