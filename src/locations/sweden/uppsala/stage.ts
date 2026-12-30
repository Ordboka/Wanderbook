// What the celebrations of the county share: the name, a sky without traffic, and crowds of small people.
import * as T from 'three'
import { dice } from '@/engine/ease'
import type { Kit } from '@/engine/kit'
import { dots, type Stroke } from '@/engine/letters'
import type { Stagehand } from '@/engine/party'
import { V, away, crowd, mould } from '@/engine/stagecraft'
import { ground } from './ground'
import { doll, limb } from '../shared'
import { COATS, figure } from './models'

export const NAME = 'UPPSALA', UP = V(0, 1, 0)
/** Clouds and geese stay out of the picture while the show is on, and trains, cars and boats out of the circle around (x, z). */
export function quiet({ root }: Stagehand, x: number, z: number, r: number) { for (const o of root.parent?.children ?? []) if (o !== root && o.userData.live) away(root, o, () => o.position.y > 5 || 'flap' in o || Math.hypot(o.position.x - x, o.position.z - z) < r) }
/** Points of the strokes in the order they are written, each with how far the pen is then. */
export const along = (strokes: Stroke[], starts: number[], gap: number) => strokes.flatMap((s, i) => dots([s], gap).map((d, k, all) => ({ ...d, at: starts[i] + ((k + 0.5) / all.length) * s.long })))
/** Directions for a stage that is turned: `u` to the right and `v` towards the audience, in units. */
export const turned = ([x, z]: [number, number], yaw: number) => { const c = Math.cos((yaw * Math.PI) / 180), n = Math.sin((yaw * Math.PI) / 180); return (u: number, v: number): [number, number] => [x + u * c + v * n, z - u * n + v * c] }
/** A crowd, eight coats, with their arms down or up. `put` them all every time, and `send`. */
export function people(kit: Kit, root: T.Object3D, n: number) {
  const looks = [false, true].map((arms) => COATS.map((_, k) => { const c = crowd(root, mould((g) => figure(kit, g, 0, 0, 0, k * 5 + 1, { arms, coat: COATS[k] })), Math.ceil(n / 8)); c.mesh.castShadow = true; return c })), q = new T.Quaternion()
  return { put(i: number, p: T.Vector3, turn: number, size: number, up: boolean) { q.setFromAxisAngle(UP, turn); for (const k of [0, 1]) looks[k][i % 8].put(Math.floor(i / 8), p, q, k === +up ? size : 0) }, send() { looks.flat().forEach((c) => c.send()) } }
}
/** Always the same scatter around 0, from -1 to 1. */
export const stray = (i: number, k: number) => dice(i, k) * 2 - 1
/** The sea freezes and the land around (x, z) turns white, from the middle outwards. `k` from 0 to 1. */
export function winter({ root }: Stagehand, [cx, cz]: [number, number], far: number) {
  const land = ground(), STEP = 0.2, layers = [{ color: '#8fb4d4', rough: 0.3, wet: true }, { color: '#f1f6fb', rough: 0.85, wet: false }].map(({ color, rough, wet }) => {
    const cells: [number, number, number][] = [], y = (x: number, z: number) => (wet ? 0.07 : Math.max(land.height(x, z), land.floor(x, z)) + 0.035), step = wet ? STEP * 2 : STEP
    for (let x = -19; x < 19; x += step) for (let z = -19; z < 19; z += step) { const r = Math.hypot(x + step / 2 - cx, z + step / 2 - cz); if (r > far + 0.6 * Math.sin(x * 2) * Math.cos(z * 1.7) || Math.hypot(x + step / 2, z + step / 2) > 18.62) continue; const hs = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b]) => land.height(x + a * step, z + b * step)); if (wet ? hs.some((h) => h < 0.12) : hs.some((h) => h > 0.06)) cells.push([r, x, z]) }
    cells.sort((a, b) => a[0] - b[0]); const pos = new Float32Array(cells.length * 18); cells.forEach(([, x, z], i) => pos.set([[0, 0], [0, 1], [1, 0], [1, 0], [0, 1], [1, 1]].flatMap(([a, b]) => [x + a * step, y(x + a * step, z + b * step), z + b * step]), i * 18))
    const g = new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(pos, 3)); g.computeVertexNormals(); const m = new T.Mesh(g, new T.MeshStandardMaterial({ color, roughness: rough })); m.userData.keep = m.userData.ghost = true; m.receiveShadow = true; m.frustumCulled = false; root.add(m); return { m, g, n: cells.length }
  })
  return (k: number) => layers.forEach(({ m, g, n }) => { m.visible = k > 0; g.setDrawRange(0, Math.round(k * n) * 6) })
}
/** A learned man of the 1700s: white wig, knee breeches, and a three-cornered hat that comes off. */
export function gent(kit: Kit, root: T.Object3D, coat: string, trim: string, hat: string) {
  const m = doll(kit, root, coat, { hair: '#f2efe6', trousers: '#efe6d2' }); for (const s of [-1, 1]) for (const y of [0.4, 0.36]) kit.ball(m, '#f2efe6', 0.03, s * 0.088, y, -0.01)
  kit.box(m, '#ffffff', 0.05, 0.09, 0.02, 0, 0.27, 0.075); kit.box(m, trim, 0.018, 0.16, 0.012, 0, 0.15, 0.1)
  const top = kit.live(m, 0, 0.505, -0.005); kit.disk(top, hat, 0.08, 0.06, 0, 0, 0, 0.065, 12); for (const a of [0, 2.094, 4.189]) kit.box(top, hat, 0.2, 0.05, 0.016, Math.sin(a) * 0.075, 0, Math.cos(a) * 0.075).rotation.y = a
  const arms = [-1, 1].map((s) => limb(kit, m, coat, s)); m.scale.setScalar(1.18); return { m, top, arms }
}
