// What several of the shows in Jämtland share: a hill of their own to happen on, a striped track, and letters in the right order.
import * as T from 'three'
import { lerp, part, ramp } from '@/engine/ease'
import type { Stroke } from '@/engine/letters'
import type { Stagehand } from '@/engine/party'
import { V, away } from '@/engine/stagecraft'
export { ROUND_D } from '../dalarna/stage'

type Floor = (x: number, z: number) => number
export interface Hill { at: [number, number]; wide: number; deep: number; /** How high it is. */ top: Floor; /** From here, seen from the middle, it goes down to the land. */ edge?: number }
/** A rise over the forest: sand, rock, snow or a lake. `floor` is what to stand on, on it and beside it. */
export function hill(parent: T.Object3D, material: T.Material, floor: Floor, { at: [cx, cz], wide, deep, top, edge = 0.8 }: Hill) {
  const y: Floor = (x, z) => { const r = Math.hypot((x - cx) / (wide / 2), (z - cz) / (deep / 2)), k = 1 - ramp(r, edge, 1); return k > 0 ? lerp(floor(x, z), top(x, z), k) : floor(x, z) }
  const R = 36, A = 96, pos: number[] = [], ix: number[] = []
  for (let i = 0; i <= R; i++) for (let j = 0; j <= A; j++) { const a = (j / A) * Math.PI * 2, r = (i / R) * 1.01, x = cx + (Math.cos(a) * r * wide) / 2, z = cz + (Math.sin(a) * r * deep) / 2; pos.push(x, y(x, z) + (i === R ? -0.12 : 0.02), z); if (i < R && j < A) { const q = i * (A + 1) + j; ix.push(q, q + 1, q + A + 1, q + 1, q + A + 2, q + A + 1) } }
  const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setIndex(ix); g.computeVertexNormals()
  const m = new T.Mesh(g, material); m.userData.keep = m.userData.ghost = true; m.receiveShadow = true; m.frustumCulled = false; parent.add(m)
  return { m, floor: y, /** From the middle outwards, 0 to 1. */ spread(k: number) { m.visible = k > 0; g.setDrawRange(0, Math.round(k * R) * A * 6) } }
}
/** The strokes of a letter, and apart from them the two dots of the Ä. */
export const dotted = (strokes: Stroke[]) => ({ lines: strokes.filter((s) => s.long > 0.2), dots: strokes.filter((s) => s.long <= 0.2) })

/** A track with stripes along it, that grows like a band. Each lane is [from, to, colour], across, in letters. */
export function ribbon(parent: T.Object3D, strokes: Stroke[], starts: number[], lanes: [number, number, string][], put: (x: number, y: number, z: number) => T.Vector3, z = 0.02, step = 0.03) {
  const material = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: T.DoubleSide }), hue = lanes.map((l) => new T.Color(l[2]))
  const all = strokes.map((s, i) => {
    const n = Math.max(2, Math.ceil(s.long / step)), pos: number[] = [], col: number[] = [], nor: number[] = [], ix: number[] = [], row = lanes.length * 2
    for (let k = 0; k <= n; k++) {
      const p = s.at(k / n), w = s.way(k / n)
      lanes.forEach(([a, b], j) => { for (const o of [a, b]) { pos.push(...put(p.x - w.y * o, p.y + w.x * o, z).toArray()); col.push(hue[j].r, hue[j].g, hue[j].b); nor.push(0, 1, 0) } })
      if (k < n) lanes.forEach((_, j) => { const q = k * row + j * 2; ix.push(q, q + row, q + 1, q + 1, q + row, q + row + 1) })
    }
    const m = new T.Mesh(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('color', new T.Float32BufferAttribute(col, 3)).setAttribute('normal', new T.Float32BufferAttribute(nor, 3)).setIndex(ix), material)
    m.userData.keep = m.userData.ghost = true; m.frustumCulled = false; m.receiveShadow = true; parent.add(m); return { m, n, from: starts[i], long: s.long }
  })
  return { shown(d: number) { for (const { m, n, from, long } of all) { const k = part(d, from, from + long); m.visible = k > 0; m.geometry.setDrawRange(0, Math.round(k * n) * lanes.length * 6) } } }
}
/** Along an arc from one point to another, `up` high in the middle. */
export const arch = (a: T.Vector3, b: T.Vector3, k: number, up: number, out = V()) => { out.lerpVectors(a, b, k); out.y += 4 * up * k * (1 - k); return out }
/** Clouds and cranes have the day off: their shadows would lie across the letters. */
export function clearSky({ root }: Stagehand) { for (const o of root.parent?.children ?? []) if (o !== root && o.userData.live) away(root, o, () => o.position.y > 3.3) }
