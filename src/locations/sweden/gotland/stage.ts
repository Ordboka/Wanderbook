// What the celebrations of Gotland share: a clear view, and somewhere to stand in the middle of the sea.
import type * as T from 'three'
import { TAU, dice } from '@/engine/ease'
import type { Kit, Paint, P2 } from '@/engine/kit'
import type { Stagehand } from '@/engine/party'
import { away } from '@/engine/stagecraft'

/** The clouds, the yachts and the ship to the mainland stay away while the show is on: they would drift right through it. */
export function clear({ root }: Stagehand, ship = true) { for (const o of root.parent?.children ?? []) if (o !== root && o.userData.live) { if (o.name === 'vehicle gotland ferry') { if (ship) away(root, o) } else if (!o.name) away(root, o, () => o.position.y > 5 || o.position.y === 0.01) } }
/** A long low outline with a ragged edge, `wide` along x. */
export const coast = (wide: number, deep: number, seed = 1, n = 22, rough = 0.1): P2[] => Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU, k = 1 + rough * (dice(i, seed) - 0.5) * 2, e = (v: number) => Math.sign(v) * Math.abs(v) ** 0.62; return [(e(Math.cos(a)) * wide * (1 + (k - 1) * 0.35)) / 2, (e(Math.sin(a)) * deep * k) / 2] })
/** A flat island of limestone with clear shallow water around it. Its top is at `h`. */
export function holm(kit: Kit, p: T.Object3D, wide: number, deep: number, { h = 0.12, top = '#e6decb' as Paint, seed = 1 } = {}) {
  const g = kit.live(p); for (const [m, o, y] of [[1.5, 0.28, 0.008], [0.85, 0.4, 0.014]] as const) { const w = kit.area(g, kit.glass('#8fe9d8', o), coast(wide + m, deep + m, seed), { y: y - 0.02, h: 0.02 }); w.userData.keep = w.userData.ghost = true }
  kit.area(g, '#d2c8b0', coast(wide + 0.34, deep + 0.34, seed + 1), { y: -0.3, h: 0.3 + h * 0.4 }); kit.area(g, top, coast(wide, deep, seed + 2, 22, 0.06), { y: -0.3, h: 0.3 + h })
  for (let i = 0; i < 30; i++) { const a = dice(i, seed) * TAU, r = 0.035 + 0.06 * dice(i, 3); kit.ball(g, ['#d8cfb8', '#c4b99f', '#ebe5d4'][i % 3], r, Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.62 * (wide / 2 + 0.1), h * 0.4, Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.62 * (deep / 2 + 0.1), r * 0.7) }
  return g
}
