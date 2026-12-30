// What the celebrations of Halland share: a floor turned to the audience (x to the right in the picture, z towards it), the name, and a clear view.
import * as T from 'three'
import { hop, lerp, part } from '@/engine/ease'
import type { Kit } from '@/engine/kit'
import type { spell } from '@/engine/letters'
import type { Stagehand } from '@/engine/party'
import { V, away, onLand } from '@/engine/stagecraft'
import { FACE, ground } from './ground'

export const NAME = 'HALLAND'
export type Own = NonNullable<Parameters<typeof spell>[2]>
/** Everything of a show goes in `g`. `back` looks from inland, out to sea. `w` is where something in it is on the map. */
export function stand({ kit, root }: Stagehand, back = false) {
  const g = kit.live(root), a = FACE + (back ? Math.PI : 0), c = Math.cos(a), s = Math.sin(a), land = ground(); g.rotation.y = a
  const w = (x: number, y: number, z: number) => V(x * c + z * s, y, -x * s + z * c)
  return { g, w, to: (x: number, y: number, z: number) => w(x, y, z).toArray() as [number, number, number], floor: (x: number, z: number) => Math.max(0.01, land.floor(x * c + z * s, -x * s + z * c)) }
}
export type Stand = ReturnType<typeof stand>
export const name = (stage: Stagehand, at: [number, number], wide: number, floor: (x: number, z: number) => number, own?: Own) => onLand(stage, NAME, floor, { at, wide, own })
/** Everyday life that would sail, drive or fly right through a show stays away: everything afloat, everything in the sky, and whatever `more` says. */
export function clear({ root }: Stagehand, more: (o: T.Object3D) => boolean = () => false) {
  const land = ground(), bath = land.spot('bath'), out = (o: T.Object3D) => { const { x, y, z } = o.position; return y > 0.95 || (y < 0.05 && land.height(x, z) <= 0 && Math.hypot(x - bath.x, z - bath.z) > 0.1) || more(o) }
  for (const o of root.parent?.children ?? []) if (o !== root && o.userData.live) away(root, o, () => out(o))
}
/** Whatever drives by near a spot stays away too. What stands in the middle of a sight is left alone. */
export function hush({ root }: Stagehand, x: number, z: number, r: number) {
  const land = ground(), still = SPOTS.map((k) => land.spot(k))
  for (const o of root.parent?.children ?? []) if (o !== root && o.userData.live) away(root, o, () => Math.hypot(o.position.x - x, o.position.z - z) < r && !still.some((s) => Math.hypot(o.position.x - s.x, o.position.z - s.z) < 0.1))
}
const SPOTS = ['onsala', 'bath', 'grimeton', 'ullared', 'beach', 'laholm'] as const
/** Walks from a to b and looks where it goes. True while it does. */
export function walk(o: T.Object3D, t: number, a: readonly [number, number], b: readonly [number, number], t0: number, t1: number, floor: (x: number, z: number) => number, step = 13, high = 0.035) {
  const k = part(t, t0, t1), on = k > 0 && k < 1, x = lerp(a[0], b[0], k), z = lerp(a[1], b[1], k)
  o.position.set(x, floor(x, z) + (on ? high * Math.abs(Math.sin(t * step)) : 0), z); if (on) o.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1])
  return on
}
/** From a to b through the air, `up` high in the middle. */
export const leap = (o: T.Object3D, k: number, a: T.Vector3, b: T.Vector3, up: number) => { o.position.lerpVectors(a, b, k); o.position.y += up * hop(k, 0, 1) }

/** A seal, nose along +x, `size` 1 is .8 long. `head` turns, `flap` claps the flippers. */
export function seal(kit: Kit, p: T.Object3D, color = '#6f7680', belly = '#a9adb2') {
  const g = kit.live(p); kit.ball(g, color, 0.26, -0.06, 0.12, 0, 0.12, 0.13); kit.ball(g, belly, 0.2, 0, 0.1, 0, 0.105, 0.125); kit.ball(g, color, 0.14, 0.12, 0.17, 0, 0.13, 0.115)
  for (const s of [-1, 1]) { const f = kit.ball(g, color, 0.09, -0.36, 0.06, s * 0.05, 0.018, 0.04); f.rotation.y = s * 0.35 }
  const head = kit.live(g, 0.2, 0.27, 0); kit.ball(head, color, 0.095, 0, 0, 0, 0.09, 0.088); kit.ball(head, belly, 0.05, 0.075, -0.02, 0, 0.038, 0.052); kit.ball(head, '#22222a', 0.017, 0.122, -0.006, 0)
  for (const s of [-1, 1]) { kit.ball(head, '#15151c', 0.02, 0.07, 0.028, s * 0.046); kit.ball(head, '#ffffff', 0.006, 0.086, 0.036, s * 0.049); for (const y of [-0.03, -0.02]) kit.rod(head, '#e8e8ea', [0.1, y, s * 0.03], [0.1, y - 0.012, s * 0.085], 0.0025) }
  const jaw = kit.live(head, 0.05, -0.045, 0); kit.ball(jaw, belly, 0.04, 0.02, 0, 0, 0.016, 0.034)
  const flap = [-1, 1].map((s) => { const f = kit.live(g, 0.12, 0.12, s * 0.1); kit.ball(f, color, 0.045, 0.02, -0.06, s * 0.03, 0.09, 0.018); return f })
  return { g, head, jaw, flap }
}
/** Every straight line a stroke of its own, for letters that are laid with something long: nothing lies across a corner. */
export const SPLIT: Own = {
  A: [0.7, (p) => [p([0, 0], [0.32, 0.96]), p([0.38, 0.96], [0.7, 0]), p([0.2, 0.3], [0.5, 0.3])]],
  L: [0.52, (p) => [p([0, 1.04], [0, -0.04]), p([0.08, 0], [0.56, 0])]],
  N: [0.66, (p) => [p([0, 0], [0, 1.03]), p([0.05, 0.9], [0.61, 0.1]), p([0.66, -0.03], [0.66, 1])]],
}
