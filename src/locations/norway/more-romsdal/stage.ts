// What the celebrations in shows/ share: the name, a clear sea in front of the islands, and people who work.
import * as T from 'three'
import type { Kit, PersonLook } from '@/engine/kit'
import type { Stagehand } from '@/engine/party'
import type { Stroke } from '@/engine/letters'
import { V, away, pace, pen } from '@/engine/stagecraft'

export const NAME = 'MØRE &\nROMSDAL', LINE = 'MØRE OG ROMSDAL'
const FINDS = ['puffin', 'xbow', 'chair', 'aasen', 'kettle', 'cave', 'atlantic', 'ona', 'smola', 'rodven', 'alps', 'vinnu']

/** Clouds, gulls, fishing boats and the coastal express would go right through a show out at sea. `more` takes sights away as well. */
export function clear({ root, target, doors }: Stagehand, ...more: string[]) {
  const stay = new Set<T.Object3D>([root, ...FINDS.filter((id) => !more.includes(id)).map(target), ...doors.map((d) => d.group)]), holds = (o: T.Object3D) => { let any = false; o.traverse((c) => { any ||= stay.has(c) }); return any }
  for (const o of target('ona').parent?.children ?? []) if (o.userData.live && !holds(o)) away(root, o, () => o.position.y > 1.5 || o.position.z > 5.5)
}
/** Somebody at work, facing +z. A `skirt` hides the legs, a `scarf` the hair. */
export function worker(kit: Kit, p: T.Object3D, look: PersonLook & { skirt?: string; scarf?: string; apron?: string; helmet?: string } = {}) {
  const w = kit.person(p, 0, 0, 0, look)
  if (look.skirt) kit.lathe(w.g, look.skirt, [[0, 0.02], [0.15, 0.02], [0.11, 0.17], [0, 0.22]], 0, 0, 0, 12)
  if (look.apron) kit.box(w.g, look.apron, 0.12, 0.2, 0.02, 0, 0.05, 0.125).rotation.x = -0.12
  if (look.scarf) { kit.ball(w.head, look.scarf, 0.098, 0, 0.078, -0.022, 0.092, 0.09); kit.cone(w.head, look.scarf, 0.05, 0.1, 0, -0.04, -0.09, 6).rotation.x = 0.7 }
  if (look.helmet) { kit.ball(w.head, look.helmet, 0.095, 0, 0.1, -0.005, 0.07); kit.disk(w.head, look.helmet, 0.115, 0.014, 0, 0.09, 0.012) }
  return w
}
/** A pen over some of the strokes that starts at `from` and is done at `to`, and when it passes a spot. */
export function writer(strokes: Stroke[], from: number, to: number, lift = 0.2) {
  const p = pen(strokes, lift), far = (t: number) => pace(t, from, to, 0.08) * p.long
  return { ...p, far, when(d: number) { let a = from, b = to; for (let i = 0; i < 26; i++) { const m = (a + b) / 2; if (far(m) < d) a = m; else b = m } return (a + b) / 2 } }
}
/** Turns something that faces +z towards a spot. */
export const facing = (o: T.Object3D, x: number, z: number) => { o.rotation.y = Math.atan2(x - o.position.x, z - o.position.z) }
export { V }
