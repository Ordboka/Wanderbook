// Small people in one piece, rowing boats, roads that follow the ground, and the colours of the ground.
import * as T from 'three'
import type { Kit, P2, Paint } from '@/engine/kit'

export interface Dress { trousers?: string; hair?: string; hat?: string; tall?: boolean; skirt?: string; skin?: string; scarf?: string }
/** A small person in one still piece, 0.5 tall, so that a crowd stays cheap. Faces +z. */
export function doll(kit: Kit, p: T.Object3D, coat: string, { trousers = '#3a4660', hair = '#6d4630', hat, tall, skirt, skin = '#f0c09a', scarf }: Dress = {}) {
  const g = kit.live(p)
  if (skirt) kit.lathe(g, skirt, [[0, 0], [0.15, 0], [0.1, 0.17], [0, 0.2]], 0, 0.01, 0, 10)
  else for (const s of [-1, 1]) kit.box(g, trousers, 0.065, 0.18, 0.08, s * 0.045, 0, 0)
  kit.lathe(g, coat, [[0, 0], [0.105, 0], [0.1, 0.09], [0.075, 0.19], [0, 0.22]], 0, 0.14, 0, 10)
  kit.ball(g, skin, 0.09, 0, 0.43, 0); kit.ball(g, scarf ?? hair, 0.095, 0, 0.455, -0.022, 0.08)
  for (const s of [-1, 1]) kit.ball(g, '#241d2b', 0.012, s * 0.034, 0.435, 0.084)
  if (hat) { kit.disk(g, hat, 0.085, tall ? 0.2 : 0.08, 0, 0.48, -0.005); kit.disk(g, hat, 0.13, 0.02, 0, 0.48, 0.01) }
  return g
}
/** An arm for a doll. Turn it with rotation.x. */
export function limb(kit: Kit, g: T.Object3D, coat: string, s: number, long = 0.17, skin = '#f0c09a') {
  const a = kit.live(g, s * 0.085, 0.325, 0)
  kit.rod(a, coat, [0, 0, 0], [s * 0.02, -long, 0], 0.03); kit.ball(a, skin, 0.032, s * 0.02, -long - 0.015, 0)
  return a
}
/** Points along +x. */
export function rowboat(kit: Kit, p: T.Object3D, color: string, len = 0.9) {
  const b = kit.boat(p, 0, 0, { color, len, cabin: '' })
  kit.box(b, '#8a6a4c', len * 0.1, 0.03, len * 0.3, 0, len * 0.11, 0)
  return b
}
/** Scales a thing in and out of a show. */
export const show = (o: T.Object3D, k: number, size = 1) => { o.visible = k > 0.01; o.scale.setScalar(Math.max(0.01, k * size)) }
/** Turns something that faces +z towards a direction. */
export const face = (o: T.Object3D, dx: number, dz: number) => { if (dx || dz) o.rotation.y = Math.atan2(dx, dz) }
/** A road, a railway or a river that follows the ground, through [x, z] points. `over` lifts it, `height` is the ground. */
export function trail(kit: Kit, p: T.Object3D, color: Paint, points: P2[], width: number, height: (x: number, z: number) => number, over = 0.05) {
  const m = kit.path(p, color, points, width, { y: 0 }), at = m.geometry.attributes.position
  for (let i = 0; i < at.count; i += 2) { // both edges at one height, or it tilts on a slope
    const [a, b, c, d] = [at.getX(i), at.getZ(i), at.getX(i + 1), at.getZ(i + 1)], y = over + Math.max(0, height(a, b), height(c, d), height((a + c) / 2, (b + d) / 2))
    at.setY(i, y); at.setY(i + 1, y)
  }
  m.geometry.computeVertexNormals()
  return m // m.curve is flat: lift what drives on it with `height`
}
/** Something with one outline in x/y that swells and tapers along z, like a wave. Stations: [z, scale, shift in x]. */
export function loft(kit: Kit, p: T.Object3D, color: Paint, outline: P2[], stations: [z: number, k: number, x: number][]) {
  const pos: number[] = [], pt = ([x, y]: P2, [z, k, dx]: [number, number, number]) => [x * k + dx, y * k, z]
  for (let j = 1; j < stations.length; j++) outline.forEach((a, i) => { const b = outline[(i + 1) % outline.length], [s, e] = [stations[j - 1], stations[j]]; pos.push(...pt(a, s), ...pt(b, s), ...pt(b, e), ...pt(a, s), ...pt(b, e), ...pt(a, e)) })
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals()
  return kit.mesh(p, g, color)
}
/** The water of a long lake: one sheet that runs in under the shores, so that there are no edges to see. */
export function tarn(kit: Kit, p: T.Object3D, water: Paint, line: P2[], y = 0.012) {
  const beyond = ([a, b]: P2, [c, d]: P2): P2 => { const k = 0.45 / Math.hypot(a - c, b - d); return [a + (a - c) * k, b + (b - d) * k] }
  return kit.path(p, water, [beyond(line[0], line[1]), ...line, beyond(line[line.length - 1], line[line.length - 2])], 1.05, { y })
}
/** The ground of the west coast, for `readRelief().build`: fields by the sea, birch and heather above, then rock, and snow on the tops. */
export function ground({ fields = 60, trees = 450, rock = 900, snow = 1250, cliff = 1.5 } = {}) {
  return (metres: number, steep: number, wobble: number) => {
    if (metres > snow + wobble * 250 && steep < cliff * 1.5) return '#f5f9fb'
    if (steep > cliff && metres > 40) return wobble > 0.5 ? '#7b828a' : '#8d9290'
    if (metres > rock + wobble * 150) return wobble > 0.4 ? '#8d9290' : '#8b9a72'
    if (metres > trees + wobble * 80) return wobble > 0.5 ? '#8b9a72' : '#7f9d62'
    if (metres > fields) return wobble > 0.5 ? '#6a9d55' : '#639550'
    return wobble > 0.5 ? '#8cbd68' : '#84b661'
  }
}
