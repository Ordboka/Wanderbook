// What the celebration stands on: how a phone sees it, everyday traffic that waits, and the real ground and sea bed.
import * as T from 'three'
import type { Stagehand } from '@/engine/party'
import { away } from '@/engine/stagecraft'

/** A phone is too narrow for the name in one line. */
export const isTall = () => typeof innerWidth !== 'undefined' && innerWidth / innerHeight < 0.8
const FINDS = ['lundehund', 'utrost', 'reef', 'lefse', 'whisky', 'coastroad', 'boat', 'tower', 'head', 'borgefjell']
/** Clouds and eagles wait, and so does every boat that comes into the box between these corners. The finds with these ids make room, the others stay. */
export function clear({ root, target, doors }: Stagehand, [x0, z0, x1, z1]: [number, number, number, number], ...ids: string[]) {
  const stay = new Set<T.Object3D>([root, ...FINDS.map(target), ...doors.map((d) => d.group)]), holds = (o: T.Object3D) => { let any = false; o.traverse((c) => { any ||= stay.has(c) }); return any }
  for (const id of ids) away(root, target(id))
  for (const o of root.parent?.children ?? []) if (o.userData.live && !holds(o)) away(root, o, () => o.position.y > 1.9 || (o.position.x > x0 && o.position.x < x1 && o.position.z > z0 && o.position.z < z1))
}
/** How high the real ground is at x, z (0 is the sea), from a map that only answers to latitude and longitude. */
export function footing({ locate }: Pick<Stagehand, 'locate'>) {
  const o = locate(67, 14), a = locate(68, 14).sub(o), b = locate(67, 15).sub(o), det = a.x * b.z - a.z * b.x
  return (x: number, z: number) => { const u = x - o.x, v = z - o.z; return locate(67 + (u * b.z - v * b.x) / det, 14 + (v * a.x - u * a.z) / det).y }
}