// What the celebrations in shows/ share: a clear sea, an islet to stand on, the name in one line or two, and how a phone sees it.
import type * as T from 'three'
import { TAU, dice } from '@/engine/ease'
import type { Kit, P2, Paint } from '@/engine/kit'
import { arc, type spell } from '@/engine/letters'
import type { Shot, Stagehand } from '@/engine/party'
import { away } from '@/engine/stagecraft'

/** A phone is too narrow for the name in one line. */
export const isTall = () => typeof innerWidth !== 'undefined' && innerWidth / innerHeight < 0.8
export const spelt = (tall: boolean) => (tall ? 'NORD\nLAND' : 'NORDLAND')
/** `high` is `near` on a phone, and `aim` what is in the middle there. */
export const seen = (tall: boolean, shots: (Shot & { high?: number; aim?: Shot['target'] })[]): Shot[] => shots.map(({ high, aim, ...s }) => (tall ? { ...s, near: high ?? s.near, target: aim ?? s.target } : s))

/** Clouds and eagles wait, and so does every boat that comes into the box between these corners. The finds with these ids make room. */
export function clear({ root, target }: Stagehand, [x0, z0, x1, z1]: [number, number, number, number], ...ids: string[]) {
  const mine = ids.map((id) => target(id)); for (const o of mine) away(root, o)
  for (const o of root.parent?.children ?? []) if (o !== root && o.userData.live && !mine.includes(o)) away(root, o, () => o.position.y > 1.9 || (o.position.x > x0 && o.position.x < x1 && o.position.z > z0 && o.position.z < z1))
}
const power = (v: number, k: number) => Math.sign(v) * Math.abs(v) ** k
/** A long outline with a ragged edge, `wide` along x. */
export const coast = (wide: number, deep: number, seed = 1, n = 26, rough = 0.1): P2[] => Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU, k = 1 + rough * (dice(i, seed) - 0.5) * 2; return [(power(Math.cos(a), 0.62) * wide * (1 + (k - 1) * 0.3)) / 2, (power(Math.sin(a), 0.62) * deep * k) / 2] })
/** A low island of rock and grass with shallow water around it. Its top is at `h`. */
export function holm(kit: Kit, p: T.Object3D, wide: number, deep: number, { h = 0.12, top = '#93c46a' as Paint, rock = '#8d9290', seed = 1 } = {}) {
  const g = kit.live(p), w = kit.area(g, kit.glass('#8fdfe6', 0.35), coast(wide + 1.1, deep + 1.1, seed), { y: 0, h: 0.012 }); w.userData.keep = w.userData.ghost = true
  kit.area(g, rock, coast(wide + 0.35, deep + 0.35, seed + 1), { y: -0.05, h: 0.05 + h * 0.6 }); kit.area(g, top, coast(wide, deep, seed + 2, 26, 0.07), { y: -0.05, h: 0.05 + h })
  for (let i = 0; i < 34; i++) { const a = dice(i, seed) * TAU, r = 0.05 + 0.1 * dice(i, 3); kit.ball(g, ['#7f868c', '#999e9c', '#8a8f88'][i % 3], r, power(Math.cos(a), 0.62) * (wide / 2 + 0.12), h * 0.3, power(Math.sin(a), 0.62) * (deep / 2 + 0.12), r * 0.65) }
  return g
}
/** A D that begins and ends at the bottom right, so that nobody has to walk the same way twice. */
export const ROUND_D: NonNullable<Parameters<typeof spell>[2]> = { D: [0.68, (p) => [arc(arc(p(), 0.24, 0.5, 0.44, 0.5, -52, -90).lineTo(0, 0).lineTo(0, 1).lineTo(0.24, 1) as T.Path, 0.24, 0.5, 0.44, 0.5, 90, -52)]] }
