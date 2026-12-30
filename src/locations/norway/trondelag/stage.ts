// What the celebrations in shows/ share: the bare ground, the name in one line or two, room to work in, and the animals.
import * as T from 'three'
import { lerp } from '@/engine/ease'
import type { Kit, Paint } from '@/engine/kit'
import type { Stroke } from '@/engine/letters'
import type { Shot, Stagehand } from '@/engine/party'
import { away } from '@/engine/stagecraft'
import { readRelief, type ReliefData } from '@/engine/relief'
import { AWAY, RIM } from './ground'
import data from './relief.json'

/** A phone opens this map from another side and is too narrow for the name in one line. */
export const isTall = () => typeof innerWidth !== 'undefined' && innerWidth / innerHeight < 0.8
export const spelt = (tall: boolean) => (tall ? 'TRØN\nDELAG' : 'TRØNDELAG')
/** The same shots on a phone, which starts 68 degrees further round and from further away. `high` is `near` on a phone. */
export const seen = (tall: boolean, shots: (Shot & { high?: number })[]): Shot[] => shots.map(({ high, ...s }) => (tall ? { ...s, turn: (s.turn ?? 0) - 68, near: high ?? (s.near ?? 1) * 0.76 } : s))

let land: ReturnType<typeof readRelief> | undefined
/** The ground without the roads and yards of the scene: right for the pale land and the hills, where the shows are. */
export const bare = (x: number, z: number) => Math.max(0, (land ??= readRelief(data as ReliefData, { perKm: 0.135, rise: 1.15, rim: RIM.r - 0.05, squeeze: RIM.squeeze, turn: RIM.turn, center: [63.75, 11.05], away: AWAY, bank: 0.1 })).height(x, z))
/** Clouds, planes and gulls wait, and so does whatever comes into the box between these corners. */
export function clear({ root, target }: Stagehand, [x0, z0, x1, z1]: [number, number, number, number], ...ids: string[]) {
  const mine = ids.map((id) => target(id)); for (const o of mine) away(root, o)
  for (const o of root.parent?.children ?? []) if (o !== root && o.userData.live && !mine.includes(o)) away(root, o, () => o.position.y > 1.9 || (o.position.x > x0 && o.position.x < x1 && o.position.z > z0 && o.position.z < z1))
}
/** Where the ink is nearest: how far a point of the paper is from the closest stroke. */
export const inkAt = (strokes: Stroke[]) => { const all = strokes.flatMap((s) => { const n = Math.ceil(s.long / 0.02); return Array.from({ length: n + 1 }, (_, i) => s.at(i / n)) }); return (x: number, y: number) => all.reduce((m, p) => Math.min(m, Math.hypot(p.x - x, p.y - y)), 9) }
/** A way through many points, by distance. */
export function route(pts: { x: number; y: number }[]) {
  const far = [0]; for (let i = 1; i < pts.length; i++) far.push(far[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y)); const long = far[far.length - 1]
  return { long, far, at(d: number, out: { x: number; y: number }) { let lo = 0, hi = far.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (far[m] <= d) lo = m; else hi = m } const k = Math.min(1, Math.max(0, (d - far[lo]) / (far[hi] - far[lo] || 1))); out.x = lerp(pts[lo].x, pts[hi].x, k); out.y = lerp(pts[lo].y, pts[hi].y, k); return out } }
}

// ---------- animals, all facing +z ----------
const legs = (kit: Kit, g: T.Object3D, color: Paint, foot: Paint, h: number, r: number, wide: number, long: number) => [-1, 1].flatMap((s) => [-1, 1].map((e) => { const l = kit.live(g, s * wide, h, e * long); kit.rod(l, color, [0, 0.03, 0], [0, -h + 0.03, 0], r); kit.disk(l, foot, r * 1.35, 0.045, 0, -h, 0.004, r * 1.1, 8); return l }))
/** A stocky farm horse, 0.75 to the ears. `trot(k, much)` moves its legs, `look(side, down)` its head. */
export function horse(kit: Kit, p: T.Object3D, coat: string, mane = '#1f1b1c') {
  const g = kit.live(p), body = kit.live(g), feet = legs(kit, g, coat, mane, 0.25, 0.034, 0.068, 0.17)
  kit.ball(body, coat, 0.125, 0, 0.37, 0, 0.125, 0.27); kit.ball(body, coat, 0.12, 0, 0.38, -0.17, 0.125, 0.12); const tail = kit.live(body, 0, 0.44, -0.27); kit.ball(tail, mane, 0.036, 0, -0.13, -0.03, 0.15, 0.04)
  const neck = kit.live(body, 0, 0.42, 0.2); kit.rod(neck, coat, [0, -0.03, -0.02], [0, 0.2, 0.1], 0.068); for (let i = 0; i < 5; i++) kit.ball(neck, mane, 0.045, 0.012, 0.03 + i * 0.048, -0.045 + i * 0.026, 0.05, 0.03)
  const head = kit.live(neck, 0, 0.2, 0.11); kit.ball(head, coat, 0.065, 0, 0.015, 0.02, 0.068, 0.075); kit.rod(head, coat, [0, 0, 0.03], [0, -0.09, 0.13], 0.043); kit.ball(head, '#c9b8a6', 0.045, 0, -0.095, 0.135, 0.04, 0.042); kit.ball(head, mane, 0.036, 0, 0.075, 0.035, 0.05, 0.035)
  for (const s of [-1, 1]) { kit.cone(head, coat, 0.022, 0.07, s * 0.035, 0.065, -0.01, 6); kit.ball(head, '#ffffff', 0.018, s * 0.05, 0.02, 0.062); kit.ball(head, '#17131a', 0.012, s * 0.056, 0.02, 0.071); kit.ball(head, '#3a2c2a', 0.008, s * 0.022, -0.09, 0.172) }
  return { g, body, head, neck, feet, tail, trot(k: number, much = 1) { feet.forEach((l, i) => (l.rotation.x = 0.55 * much * Math.sin(k + (i === 0 || i === 3 ? 0 : Math.PI)))); body.position.y = 0.018 * much * Math.abs(Math.sin(k)); tail.rotation.x = 0.35 * much; tail.rotation.z = 0.15 * Math.sin(k * 0.5) }, look(side: number, down = 0) { neck.rotation.y = side * 0.6; head.rotation.y = side * 0.55; neck.rotation.x = down } }
}
/** Something with four short legs, a nose and a tail: a fox or a dog. */
export function hound(kit: Kit, p: T.Object3D, { coat, belly = '#ffffff', sock = '#2a2326', bushy = false }: { coat: string; belly?: string; sock?: string; bushy?: boolean }) {
  const g = kit.live(p), feet = legs(kit, g, sock, sock, 0.15, 0.02, 0.045, 0.1); kit.ball(g, coat, 0.08, 0, 0.21, 0, 0.078, 0.17); kit.ball(g, belly, 0.06, 0, 0.19, 0.09, 0.066, 0.08)
  const head = kit.live(g, 0, 0.3, 0.17); kit.ball(head, coat, 0.075, 0, 0.02, 0, 0.066, 0.07); kit.cone(head, belly, 0.045, 0.13, 0, 0, 0.03, 9).rotation.x = Math.PI / 2 + 0.1; kit.ball(head, '#17131a', 0.018, 0, -0.008, 0.16)
  for (const s of [-1, 1]) { kit.ball(head, '#17131a', 0.012, s * 0.033, 0.04, 0.062); kit.cone(head, coat, 0.032, 0.085, s * 0.043, 0.06, -0.01, 5); kit.cone(head, sock, 0.018, 0.04, s * 0.043, 0.108, -0.01, 5) }
  const tail = kit.live(g, 0, 0.24, -0.15); if (bushy) { kit.ball(tail, coat, 0.06, 0, 0.015, -0.12, 0.06, 0.15); kit.ball(tail, belly, 0.042, 0, 0.02, -0.25, 0.042, 0.06) } else kit.rod(tail, coat, [0, 0, 0], [0, 0.13, -0.08], 0.018)
  return { g, head, tail, trot(k: number, much = 1) { feet.forEach((l, i) => (l.rotation.x = 0.6 * much * Math.sin(k + (i === 0 || i === 3 ? 0 : Math.PI)))) } }
}
/** Puts an arm out so that the hand is at `to`, seen from the doll. */
export function grip(arm: T.Object3D, to: T.Vector3) { const d = to.clone().sub(arm.position), n = d.length(); arm.quaternion.setFromUnitVectors(DOWN, d.normalize()); arm.scale.set(1, Math.min(2.2, Math.max(0.5, n / 0.185)), 1) }
const DOWN = new T.Vector3(0, -1, 0)
