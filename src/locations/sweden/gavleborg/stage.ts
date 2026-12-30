// What the celebrations of Gävleborg share: the name, level ground for it outside the county, people with two arms, and a clear view.
import * as T from 'three'
import type { Kit } from '@/engine/kit'
import { TAU, lerp, part, smooth } from '@/engine/ease'
import type { Stagehand } from '@/engine/party'
import { away, blanket } from '@/engine/stagecraft'
import { limb } from '../shared'
import { ground } from './ground'
import { folk } from './models'

export const NAME = 'GÄVLEBORG'
/** Everyday traffic, the clouds and the ship stay away while a show is on: they would go right through it. What else is in the way, `also`. */
export function hush({ root }: Stagehand, also: (o: T.Object3D) => boolean = () => false) { for (const o of root.parent?.children ?? []) if (o !== root && o.userData.live && (o.position.y > 5 || o.name.startsWith('vehicle') || Math.abs(o.position.y - 0.01) < 1e-3 || also(o))) away(root, o) }
/** What to multiply a point with so that it is on the island: 1 for most of them. */
export const inside = (x: number, z: number, rim = 18.85) => Math.min(1, rim / Math.max(1e-6, Math.hypot(x / 0.82, z)))
/** Snow that somebody has trodden flat, `top` high, with soft slopes down to the land around it. */
export function yard(stage: Stagehand, { at: [x, z], wide, deep, top, color = '#dbe6f6' }: { at: [number, number]; wide: number; deep: number; top: number; color?: string }) {
  const land = ground(), floor = (u: number, v: number) => { const r = Math.hypot((u - x) / (wide / 2), (v - z) / (deep / 2)), low = Math.max(land.floor(u, v), 0); return lerp(top, low - 0.03, smooth(part(r, 0.84, 1))) }
  const m = blanket(stage.root, new T.MeshStandardMaterial({ color, roughness: 0.9 }), floor, { at: [x, z], wide, deep, over: 0 }); m.spread(1)
  // The island is narrower than it is long. Nothing hangs over its edge.
  const p = m.m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const k = inside(p.getX(i), p.getZ(i)); if (k < 1) p.setXYZ(i, p.getX(i) * k, floor(p.getX(i) * k, p.getZ(i) * k), p.getZ(i) * k) } m.m.geometry.computeVertexNormals()
  return floor
}
export type Hand = T.Group & { l: T.Group; r: T.Group }
/** Somebody for minus fifteen, with two arms. */
export function hand(kit: Kit, p: T.Object3D, i: number, coat: string) { const d = folk(kit, p, i, coat); return Object.assign(d, { l: limb(kit, d, coat, -1), r: limb(kit, d, coat, 1) }) as Hand }
/** A step: how high the feet are. */
export const step = (t: number, i = 0, h = 0.04) => h * Math.abs(Math.sin(t * 10 + i))
export { TAU }
