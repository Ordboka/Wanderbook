// What the celebrations of Östergötland share: the name with directions of its own, people with two arms, and a map that holds its breath.
import * as T from 'three'
import type { Kit } from '@/engine/kit'
import type { Stroke, spell } from '@/engine/letters'
import type { Stagehand } from '@/engine/party'
import { V, away, onLand } from '@/engine/stagecraft'
import { doll, limb } from '../shared'
import { ground } from './ground'

export const NAME = 'ÖSTERGÖTLAND'
/** The map opens at 5 degrees. */
const OPEN = 5, FINDS = ['berg', 'vadstena', 'cacti', 'medevi', 'rok', 'football']
/** Traffic, sails, clouds, the thunder and the combines stay away while a show is on. Sights and finds stay. */
export function hush(stage: Stagehand) { const stay = new Set<T.Object3D>([stage.root, ...FINDS.map((k) => stage.target(k))]); for (const o of stage.root.parent?.children ?? []) if (o.userData.live && !stay.has(o)) away(stage.root, o) }
/** The name on a piece of the map that is seen from `yaw`. `on` goes `u` to the right of its middle and `v` towards the audience, in units. */
export function site(stage: Stagehand, { at, wide, yaw, level, own }: { at: [number, number]; wide: number; yaw: number; level?: number | ((x: number, z: number) => number); own?: Parameters<typeof spell>[2] }) {
  const land = ground(), rad = (yaw * Math.PI) / 180, c = Math.cos(rad), n = Math.sin(rad), floor = (x: number, z: number) => (typeof level === 'function' ? level(x, z) : (level ?? Math.max(land.floor(x, z), 0.05))), name = onLand(stage, NAME, floor, { at, wide, yaw, own })
  return {
    ...name, rad, turn: yaw - OPEN, floor, /** For somebody who looks along +z and goes this way in letters. */ face: (x: number, y: number) => rad + Math.atan2(x, -y), /** For something that points along +x. */ along: (x: number, y: number) => rad + Math.atan2(y, x),
    on(u: number, v: number, h = 0, out = V()) { out.set(at[0] + u * c + v * n, 0, at[1] - u * n + v * c); return out.setY(floor(out.x, out.z) + h) },
  }
}
export type Site = ReturnType<typeof site>
/** The ground without its lakes, for a bed or a field that does not dip into them. */
export const filled = (x: number, z: number) => { const land = ground(), y = (a: number, b: number) => Math.max(land.floor(a, b), 0.05); let s = 0; for (let i = 0; i < 8; i++) s += y(x + 1.1 * Math.cos(i * 0.785), z + 1.1 * Math.sin(i * 0.785)); return Math.max(y(x, z), s / 8) + 0.02 }
/** Part of a stroke, and it is a stroke again. */
export const piece = (s: Stroke, a: number, b: number): Stroke => ({ letter: s.letter, long: s.long * (b - a), at: (k) => s.at(a + (b - a) * k), way: (k) => s.way(a + (b - a) * k) })
export const letters = (all: Stroke[], from: number, to = from) => all.filter((s) => s.letter >= from && s.letter <= to)
/** The same strokes for `n` pairs of hands, who all have as much to do. */
export function share(all: Stroke[], n: number) {
  const sum = all.reduce((a, s) => a + s.long, 0), out: Stroke[][] = Array.from({ length: n }, () => []); let from = 0
  for (const s of all) { for (let i = 0; i < n; i++) { const a = Math.max(0, ((i * sum) / n - from) / s.long), b = Math.min(1, (((i + 1) * sum) / n - from) / s.long); if (b - a > 0.02) out[i].push(piece(s, a, b)) } from += s.long }
  return out
}
/** Somebody with two arms: 0 is the left one, 1 the right one. */
export function person(kit: Kit, p: T.Object3D, coat: string, look: Parameters<typeof doll>[3] = {}, size = 0.6) { const g = doll(kit, p, coat, look), arms = [-1, 1].map((s) => limb(kit, g, coat, s, 0.17, look.skin)); g.scale.setScalar(size); return { g, arms } }
/** An oval of ground of its own that lies on the land, `wide` and `deep`, cut off at the rim. */
export function patch(parent: T.Object3D, at: Site, material: T.Material, wide: number, deep: number, over: number, rim = 18.3) {
  const R = 16, A = 80, pos: number[] = [], ix: number[] = [], p = V()
  for (let i = 0; i <= R; i++) for (let j = 0; j <= A; j++) { const a = (j / A) * Math.PI * 2, r = (i / R) * (1 + 0.03 * Math.sin(a * 7 + 1) + 0.02 * Math.sin(a * 17)); at.on((Math.cos(a) * r * wide) / 2, (Math.sin(a) * r * deep) / 2, 0, p); const k = Math.min(1, rim / Math.hypot(p.x, p.z)); pos.push(p.x * k, at.floor(p.x * k, p.z * k) + (i === R ? -0.05 : over), p.z * k); if (i < R && j < A) { const q = i * (A + 1) + j; ix.push(q, q + A + 1, q + 1, q + 1, q + A + 1, q + A + 2) } }
  const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setIndex(ix); g.computeVertexNormals(); (material as T.MeshStandardMaterial).side = T.DoubleSide
  const m = new T.Mesh(g, material); m.receiveShadow = true; m.userData.keep = m.userData.ghost = true; m.frustumCulled = false; parent.add(m); return m
}
export { V }
