// What the celebrations in shows/ share: the name, the real ground, water and colour on it, a clear sea in front of the islands, and people who work.
import * as T from 'three'
import type { Kit, P2, PersonLook } from '@/engine/kit'
import type { Stagehand } from '@/engine/party'
import type { Stroke } from '@/engine/letters'
import { V, away, pace, pen } from '@/engine/stagecraft'

export { coat, eyeOf, ink, river, seen } from '@/engine/landscape'
export const NAME = 'MØRE &\nROMSDAL', LINE = 'MØRE OG ROMSDAL'
const FINDS = ['puffin', 'xbow', 'chair', 'aasen', 'kettle', 'cave', 'atlantic', 'ona', 'smola', 'rodven', 'alps', 'vinnu']

/** Clouds, gulls, fishing boats and the coastal express would go right through a show out at sea. `more` takes sights away as well. */
export function clear({ root, target, doors }: Stagehand, ...more: string[]) {
  const stay = new Set<T.Object3D>([root, ...FINDS.filter((id) => !more.includes(id)).map(target), ...doors.map((d) => d.group)]), holds = (o: T.Object3D) => { let any = false; o.traverse((c) => { any ||= stay.has(c) }); return any }
  for (const o of target('ona').parent?.children ?? []) if (o.userData.live && !holds(o)) away(root, o, () => o.position.y > 1.5 || o.position.z > 5.5)
}

/** How high the real ground is at x, z (0 is the sea), from a map that only answers to latitude and longitude. */
export function footing({ locate }: Pick<Stagehand, 'locate'>) {
  const o = locate(62.5, 7), a = locate(63.5, 7).sub(o), b = locate(62.5, 8).sub(o), det = a.x * b.z - a.z * b.x
  return (x: number, z: number) => { const u = x - o.x, v = z - o.z; return locate(62.5 + (u * b.z - v * b.x) / det, 7 + (v * a.x - u * a.z) / det).y }
}
/** The way by water from Geiranger to the open sea off Ålesund, through the real fjords. */
export const FJORD: P2[] = [[10.6, -15], [11.2, -15], [11.6, -14.4], [11.9, -13.8], [11.5, -13.3], [10.9, -13.1], [10.3, -12.8], [9.8, -12.2], [9.6, -11.6], [9.1, -11], [8.8, -10.4], [8.4, -9.8], [8.4, -8.6], [8.4, -7.4], [7.8, -6.8], [7.3, -6.2], [7.3, -5.6], [7.6, -5], [8.2, -4.4], [8.8, -3.8], [10, -3.6], [11.2, -3.4], [12.4, -3], [13.6, -2.9], [14.8, -2.4], [15.4, -1.8], [16, -1.2], [16.3, -0.6], [16.6, 0.3], [16.3, 1.2], [15.7, 1.9], [15.6, 3], [15.4, 4.2], [14.6, 5.6]]

/** Somebody at work, facing +z. A `skirt` hides the legs, a `scarf` the hair. */
export function worker(kit: Kit, p: T.Object3D, look: PersonLook & { skirt?: string; scarf?: string; apron?: string } = {}) {
  const w = kit.person(p, 0, 0, 0, look)
  if (look.skirt) kit.lathe(w.g, look.skirt, [[0, 0.02], [0.15, 0.02], [0.11, 0.17], [0, 0.22]], 0, 0, 0, 12)
  if (look.apron) kit.box(w.g, look.apron, 0.12, 0.2, 0.02, 0, 0.05, 0.125).rotation.x = -0.12
  if (look.scarf) { kit.ball(w.head, look.scarf, 0.098, 0, 0.078, -0.022, 0.092, 0.09); kit.cone(w.head, look.scarf, 0.05, 0.1, 0, -0.04, -0.09, 6).rotation.x = 0.7 }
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
