// What the celebrations of Kronoberg share: a clear view, people with arms, letters that stand, and fields for names to lie in.
import * as T from 'three'
import type { Kit } from '@/engine/kit'
import type { spell, Stroke } from '@/engine/letters'
import { arc } from '@/engine/letters'
import type { Stagehand } from '@/engine/party'
import { V, away, onLand } from '@/engine/stagecraft'
import { doll, limb } from '../shared'
import { ground } from './ground'

export const NAME = 'KRONOBERG', YAW = -16, UP = V(0, 1, 0)
type Own = NonNullable<Parameters<typeof spell>[2]>
type Floor = (x: number, z: number) => number
/** The shower, the rainbow and the clouds are off, and so is whatever drives through this piece of the map. */
export function hush({ root }: Stagehand, x0: number, x1: number, z0: number, z1: number) {
  for (const o of root.parent?.children ?? []) if (o !== root && o.userData.live) { const { position: p } = o; away(root, o, () => p.y > 2 || Math.hypot(p.x - 8.1, p.z + 5.9) < 0.01 || (p.x > x0 && p.x < x1 && p.z > z0 && p.z < z1)) }
}
/** A piece of the map with its own directions: +x to the right and +z towards an audience that looks from `yaw`. */
export function plot({ kit, root }: Stagehand, x: number, y: number, z: number, yaw: number) {
  const g = kit.live(root, x, y, z); g.rotation.y = (yaw * Math.PI) / 180; g.updateMatrixWorld(true); const own = g.matrixWorld.clone(), back = own.clone().invert()
  return { g, aim: (a: number, b: number, c: number) => V(a, b, c).applyMatrix4(own).toArray() as [number, number, number], out: (a: number, b: number, c: number) => V(a, b, c).applyMatrix4(own), into: (v: T.Vector3) => v.clone().applyMatrix4(back) }
}
/** What to turn the camera by to look from `yaw`. */
export const from = (yaw: number) => yaw - YAW
export function folk(kit: Kit, p: T.Object3D, coat: string, look: Parameters<typeof doll>[3] = {}, size = 0.7) { const g = doll(kit, p, coat, look), arms = [-1, 1].map((s) => limb(kit, g, coat, s, 0.17, look.skin)); g.scale.setScalar(size); return { g, arms } }
/** Something to stand on, also where the map has a lake: it is filled up to its shores. */
export const filled = (): Floor => { const land = ground(), y: Floor = (x, z) => Math.max(land.floor(x, z), 0.05); return (x, z) => { let s = 0; for (let i = 0; i < 8; i++) s += y(x + 0.9 * Math.cos(i * 0.785), z + 0.9 * Math.sin(i * 0.785)); return Math.max(y(x, z), s / 8) } }
/** Ground for a field: over every bump and every road, worked out once for each spot. */
export const level = (): Floor => {
  const y = filled(), seen = new Map<number, number>(), S = 0.25, at = (i: number, j: number) => { const key = i * 1000 + j; let v = seen.get(key); if (v === undefined) { v = y(i * S, j * S); for (let k = 0; k < 8; k++) v = Math.max(v, y(i * S + 0.3 * Math.cos(k * 0.785), j * S + 0.3 * Math.sin(k * 0.785))); seen.set(key, v) } return v }
  return (x, z) => { const u = x / S, v = z / S, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j; return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b }
}
/** Letters that grow from one end, each new stroke out of an older one. */
export const GROWN: Own = {
  K: [0.62, (p) => [p([0, 0], [0, 1]), p([0, 0.42], [0.57, 1]), p([0.2, 0.61], [0.62, 0])]],
  E: [0.55, (p) => [p([0.55, 0], [0, 0], [0, 1], [0.55, 1]), p([0, 0.52], [0.46, 0.52])]],
  R: [0.62, (p) => [arc(p([0, 0], [0, 1], [0.3, 1]), 0.3, 0.74, 0.29, 0.26, 90, -90).lineTo(0, 0.48) as T.Path, p([0.27, 0.48], [0.62, 0])]],
  G: [0.74, (p) => [arc(p([0.44, 0.46], [0.73, 0.46]), 0.38, 0.5, 0.38, 0.5, -35, -310)]],
}
/** The name standing up, every letter on its own piece of ground. In a letter x is 0 in the middle and y is 0 at its foot. */
export function upright(stage: Stagehand, floor: Floor, where: { at: [number, number]; wide: number; yaw: number; own?: Own }) {
  const sheet = onLand(stage, NAME, floor, where), size = sheet.size
  const letters = [...NAME].map((c, i) => {
    const mine = sheet.strokes.filter((s) => s.letter === i), xs = mine.flatMap((s) => Array.from({ length: 21 }, (_, k) => s.at(k / 20).x)), a = Math.min(...xs), b = Math.max(...xs), mid = (a + b) / 2, g = stage.kit.live(stage.root), foot = sheet.put(mid, -0.5)
    g.position.copy(foot); g.position.y = Math.min(...[-0.3, 0, 0.3].map((d) => sheet.put(mid + d, -0.5).y)); g.rotation.y = (where.yaw * Math.PI) / 180; g.scale.setScalar(size)
    return { c, g, foot: g.position.clone(), mid, wide: b - a, strokes: mine.map((s): Stroke => ({ ...s, at: (k) => { const v = s.at(k); return v.set(v.x - mid, v.y + 0.5) } })) }
  })
  return { ...sheet, letters }
}
/** A field in the directions of a name, with ragged edges: x and y as on the sheet. */
export function field(parent: T.Object3D, put: (x: number, y: number, z: number) => T.Vector3, material: T.Material, [x0, x1, y0, y1]: [number, number, number, number], over = 0.03, step = 0.12) {
  const nx = Math.ceil((x1 - x0) / step), ny = Math.ceil((y1 - y0) / step), pos: number[] = [], ix: number[] = [], rag = (k: number, s: number) => 0.09 * Math.sin(k * 2.7 + s) + 0.05 * Math.sin(k * 7.1 + s * 3)
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
    const u = (i / nx) * 2 - 1, v = (j / ny) * 2 - 1, edge = i === 0 || j === 0 || i === nx || j === ny, x = (x0 + x1) / 2 + (u * (x1 - x0)) / 2, y = (y0 + y1) / 2 + (v * (y1 - y0)) / 2
    pos.push(...put(x + Math.abs(u) ** 6 * rag(y, 1 + u), y + Math.abs(v) ** 6 * rag(x, 4 + v), edge ? -0.02 : over).toArray())
    if (i < nx && j < ny) { const q = j * (nx + 1) + i; ix.push(q, q + 1, q + nx + 1, q + 1, q + nx + 2, q + nx + 1) }
  }
  const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setIndex(ix); g.computeVertexNormals()
  const m = new T.Mesh(g, material); m.userData.keep = m.userData.ghost = true; m.receiveShadow = true; m.frustumCulled = false; parent.add(m); return m
}
export { V }
/** The same places for letters that are built some other way. `words` says how wide each of them is. */
export function onSheet(stage: Stagehand, floor: Floor, { at, wide, yaw, words }: { at: [number, number]; wide: number; yaw: number; words: Record<string, number> }) {
  return upright(stage, floor, { at, wide, yaw, own: Object.fromEntries(Object.entries(words).map(([c, w]) => [c, [w, (p) => [p([0, 0], [w, 0])]]])) as Own })
}
