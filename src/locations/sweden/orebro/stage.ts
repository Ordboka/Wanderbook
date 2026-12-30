// What the celebrations of the county share: a clear view, people with arms, and the five places around it with room for a name.
import * as T from 'three'
import type { Kit, P3 } from '@/engine/kit'
import type { Stagehand } from '@/engine/party'
import { V, away } from '@/engine/stagecraft'
import { arc, dots, type Stroke, type spell } from '@/engine/letters'
import { doll, limb, type Dress } from '@/locations/norway/more-romsdal/parts'
import { ground } from './ground'

export const NAME = 'ÖREBRO', UP = V(0, 1, 0)
/** What to turn the camera by to look from `yaw`: 0 is the south, 90 the east. The map opens at -6. */
export const from = (yaw: number) => yaw + 6
export const floor = (x: number, z: number) => Math.max(0.05, ground().floor(x, z))
/** Clouds, showers, cranes and the scene's own rainbow stay away while the show is on, and trains and cars stay out of this rectangle. */
export function quiet({ root }: Stagehand, x0: number, x1: number, z0: number, z1: number) {
  for (const o of root.parent?.children ?? []) if (o !== root && o.userData.live) away(root, o, () => { const { x, y, z } = o.position; return y > 3 || 'flap' in o || 'set' in o || (x > x0 && x < x1 && z > z0 && z < z1) })
}
/** A piece of the map with its own directions: +x to the right and +z towards an audience that looks from `yaw`. `aim` is where something in it is on the map. */
export function plot({ kit, root }: Stagehand, x: number, y: number, z: number, yaw: number) {
  const g = kit.live(root, x, y, z); g.rotation.y = (yaw * Math.PI) / 180; g.updateMatrix(); const own = g.matrix.clone()
  return Object.assign(g, { aim: (a: number, b: number, c: number) => V(a, b, c).applyMatrix4(own).toArray() as P3 })
}
/** Points of the strokes in the order they are written, each with how far the pen is then. */
export const along = (strokes: Stroke[], starts: number[], gap: number) => strokes.flatMap((s, i) => dots([s], gap).map((d, k, all) => ({ ...d, at: starts[i] + ((k + 0.5) / all.length) * s.long })))
/** Somebody with arms: `arms[0]` is on the left as we see it. */
export function folk(kit: Kit, p: T.Object3D, coat: string, look: Dress = {}, size = 0.62) { const g = doll(kit, p, coat, look), arms = [-1, 1].map((s) => limb(kit, g, coat, s, 0.17, look.skin)); g.scale.setScalar(size); return Object.assign(g, { arms }) }
/** Three short lines, as in a comic: this is where the noise comes from. Turn it to the audience and scale it. */
export function squeak(kit: Kit, p: T.Object3D, color = '#e8402c') { const g = kit.live(p); for (const a of [-0.6, 0, 0.6]) kit.rod(g, kit.lit(color), [Math.sin(a) * 0.09, Math.cos(a) * 0.09, 0], [Math.sin(a) * 0.2, Math.cos(a) * 0.2, 0], 0.012); return g }
export { V }
/** The dots of the Ö a little higher, so that they do not grow together with it when they are made of something thick. */
export const DOTTED: NonNullable<Parameters<typeof spell>[2]> = { Ö: [0.76, (p) => [arc(p(), 0.38, 0.5, 0.38, 0.5, -90, 270), ...[0.17, 0.59].map((x) => p([x - 0.03, 1.27], [x + 0.03, 1.27]))]] }
/** The same with dots long enough for somebody to walk along. */
export const BARS: typeof DOTTED = { Ö: [0.76, (p) => [...DOTTED.Ö[1](p).slice(0, 1), ...[0.17, 0.59].map((x) => p([x - 0.07, 1.24], [x + 0.07, 1.24]))]] }
