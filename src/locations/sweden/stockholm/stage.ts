// What the celebrations of the county share: the name, a clear sea, and winter.
import * as T from 'three'
import type { Stagehand } from '@/engine/party'
import { V, away, band, blanket, onLand } from '@/engine/stagecraft'
import { dots, type Stroke } from '@/engine/letters'
import { ground } from './ground'

export const NAME = 'STOCKHOLMS\nLÄN'
const ROOM = 0.3
/** The second line a little lower, so that there is room for the dots over the A, which everything is about. */
export function roomy<S extends { strokes: Stroke[] }>(sheet: S) { for (const s of sheet.strokes) { const { at } = s, low = s.letter > 10 ? ROOM : 0; s.at = (k) => { const v = at(k); v.y += ROOM / 2 - low; return v } } return sheet }
export const lying = (stage: Stagehand, floor: (x: number, z: number) => number, where: { at: [number, number]; wide: number; yaw?: number }) => roomy(onLand(stage, NAME, floor, where))
/** Which strokes belong to these letters. L is 11, Ä is 12, N is 13. The dots of the Ä are left out: they are the end of every show. */
export const letters = (strokes: Stroke[], from: number, to = from) => strokes.filter((s) => s.letter >= from && s.letter <= to && s.long > 0.1)
/** Where the two dots of the Ä belong. */
export const umlaut = (strokes: Stroke[]) => strokes.filter((s) => s.letter === 12 && s.long < 0.1).map((s) => s.at(0.5))
/** Everyday traffic that would run through the show goes home: boats at sea, trains on the pale land. */
export function hush(stage: Stagehand, ...names: string[]) { const all: T.Object3D[] = []; stage.root.parent?.traverse((o) => { if (names.some((n) => o.name === `vehicle ${n}`)) all.push(o) }); stage.root.parent?.children.forEach((o) => { if (o.userData.live && o.position.y > 5) all.push(o) }); /* and the clouds */ all.forEach((o) => away(stage.root, o)) }
export const SHIPS = ['yacht', 'steamer', 'finland', 'fjordboat']
/** Points of the strokes, in the order they are written, each with how far the pen is then. */
export const along = (strokes: Stroke[], starts: number[], gap: number) => strokes.flatMap((s, i) => dots([s], gap).map((d, k, all) => ({ ...d, at: starts[i] + ((k + 0.5) / all.length) * s.long })))

/** A band with a round patch on every sharp corner: without it there is a hole in the top of an A. */
export function ink(parent: T.Object3D, strokes: Stroke[], starts: number[], material: T.Material, opts: { half: number; z?: number; step?: number; put(x: number, y: number, z: number, out?: T.Vector3): T.Vector3 }) {
  const line = band(parent, strokes, starts, material, opts), { half, z = 0, put } = opts, a = put(0, 0, z), size = put(1, 0, z).setY(a.y).distanceTo(a)
  const patches = strokes.flatMap((s, i) => { const n = Math.ceil(s.long / 0.02), out: { m: T.Mesh; at: number }[] = []; for (let k = 1; k <= n; k++) if (s.way((k - 1) / n).dot(s.way(k / n)) < 0.75) { const p = s.at((k - 0.5) / n), m = new T.Mesh(new T.CircleGeometry(half * size, 18).rotateX(-Math.PI / 2), material); m.position.copy(put(p.x, p.y, z)); m.position.y += 0.0015; m.userData.keep = m.userData.ghost = true; parent.add(m); out.push({ m, at: starts[i] + (k / n) * s.long }) } return out })
  return { shown(d: number) { line.shown(d); for (const { m, at } of patches) m.visible = d >= at } }
}
/** The sea freezes from the shore outwards, and the county turns white. `k` from 0 to 1. */
export function winter(stage: Stagehand) {
  const land = ground(), { root } = stage
  const ice = blanket(root, new T.MeshStandardMaterial({ color: '#3f6d92', roughness: 0.32, metalness: 0.1 }), () => 0.02, { at: [0, 0], wide: 42, deep: 42, over: 0.05, rim: 18.95 })
  const STEP = 0.2, cells: [number, number, number][] = [], y = (x: number, z: number) => Math.max(land.height(x, z), land.floor(x, z)) + 0.035
  for (let x = -19; x < 19; x += STEP) for (let z = -19; z < 19; z += STEP) { const r = Math.hypot(x + STEP / 2, z + STEP / 2); if (r < 18.7 && [[0, 0], [1, 0], [0, 1], [1, 1]].some(([a, b]) => land.height(x + a * STEP, z + b * STEP) > 0.06)) cells.push([r, x, z]) }
  cells.sort((a, b) => a[0] - b[0])
  const pos = new Float32Array(cells.length * 18); cells.forEach(([, x, z], i) => { const c = [[0, 0], [0, 1], [1, 0], [1, 0], [0, 1], [1, 1]].flatMap(([a, b]) => [x + a * STEP, y(x + a * STEP, z + b * STEP), z + b * STEP]); pos.set(c, i * 18) })
  const g = new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(pos, 3)); g.computeVertexNormals()
  const snow = new T.Mesh(g, new T.MeshStandardMaterial({ color: '#eef4fa', roughness: 0.85 })); snow.userData.keep = snow.userData.ghost = true; snow.receiveShadow = true; snow.frustumCulled = false; root.add(snow)
  return (k: number) => { ice.spread(k); snow.visible = k > 0; g.setDrawRange(0, Math.round(k * cells.length) * 6) }
}
/** Which way something on the sheet goes, as a direction on the map. */
export const heading = (put: (x: number, y: number, z?: number, out?: T.Vector3) => T.Vector3, w: T.Vector3) => { const a = put(0, 0), b = put(w.x, w.y); return b.sub(a).setY(0).normalize() }
export { V }
