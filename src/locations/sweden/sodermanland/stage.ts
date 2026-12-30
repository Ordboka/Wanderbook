// What the celebrations of Södermanland share: the name, a clear view, a stage at the edge of the map, and people who hurry.
import * as T from 'three'
import type { Kit } from '@/engine/kit'
import type { Stagehand } from '@/engine/party'
import { away } from '@/engine/stagecraft'
import { face } from '../shared'
import { ground } from './ground'

export const NAME = 'SÖDERMANLAND'
/** Clouds, and everyday trains, cars and boats within `r` of a spot, stay away while the show is on: they would go right through it. */
export function clear({ root, target }: Stagehand, x: number, z: number, r: number) { const stay = ['gripsholm', 'sundby', 'trosa', 'lion', 'harpsund', 'sigurd'].map(target); for (const o of root.parent?.children ?? []) if (o !== root && o.userData.live && !stay.includes(o)) away(root, o, () => o.position.y > 5 || (Math.hypot(o.position.x - x, o.position.z - z) < r && !!(o.position.x || o.position.z))) }
/** A piece of the map seen from outside: x to the right, z towards the audience, and `floor` is how high the ground is there. `yaw` is where the audience sits, in degrees: 0 south, 90 east. */
export function corner({ kit, root }: Stagehand, yaw: number, out: number, side = 0) {
  const a = (yaw * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), X = s * out + c * side, Z = c * out - s * side, land = ground(), g = kit.live(root, X, 0, Z); g.rotation.y = a
  const map = (x: number, z: number): [number, number] => [X + x * c + z * s, Z - x * s + z * c]
  return { g, x: X, z: Z, map, floor: (x: number, z: number) => land.floor(...map(x, z)), point: (x: number, y: number, z: number): [number, number, number] => { const [u, v] = map(x, z); return [u, y, v] } }
}
/** Goes from a to b in the seconds from..to, on the ground, hopping a little. True while it moves. */
export function hurry(d: T.Object3D, t: number, from: number, to: number, [ax, az]: [number, number], [bx, bz]: [number, number], floor: (x: number, z: number) => number, beat = 13) {
  const k = Math.min(1, Math.max(0, (t - from) / (to - from))), go = k > 0 && k < 1, x = ax + (bx - ax) * k, z = az + (bz - az) * k
  d.position.set(x, floor(x, z) + (go ? 0.03 * Math.abs(Math.sin(t * beat)) : 0), z); d.rotation.z = go ? 0.07 * Math.sin(t * beat) : 0; if (go) face(d, bx - ax, bz - az); return go
}
/** A big coat, for everybody who is somebody. */
export const lapels = (kit: Kit, d: T.Object3D, c: string) => { for (const s of [-1, 1]) kit.box(d, c, 0.018, 0.16, 0.02, s * 0.03, 0.15, 0.09) }
