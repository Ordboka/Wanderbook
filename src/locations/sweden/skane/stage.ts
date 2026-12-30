// What the celebrations of Skåne share: people with two arms, and a few big things for them to work with.
import * as T from 'three'
import type { Kit } from '@/engine/kit'
import { V } from '@/engine/stagecraft'
import { arc, bends, type spell } from '@/engine/letters'
import { doll, limb } from '../shared'

type Look = Parameters<typeof doll>[3]
/** Somebody with a left and a right arm, `l` and `r`. Turn those with rotation.x: -1.5 is straight ahead, -2.8 is up. */
export function folk(kit: Kit, p: T.Object3D, coat: string, look: Look = {}) { const g = doll(kit, p, coat, look), [l, r] = [-1, 1].map((s) => limb(kit, g, coat, s)); return { g, l, r } }
export type Folk = ReturnType<typeof folk>
/** Stands somebody on the ground, looking at a point. */
export const stand = (g: T.Object3D, x: number, y: number, z: number, to?: { x: number; z: number }) => { g.position.set(x, y, z); if (to) g.rotation.y = Math.atan2(to.x - x, to.z - z) }
const UP = V(0, 1, 0), d = V()
/** Lays a rod of length 1 (along +y) from a to b. */
export const span = (o: T.Object3D, a: T.Vector3, b: T.Vector3) => { d.subVectors(b, a); o.position.copy(a); o.scale.set(1, Math.max(0.01, d.length()), 1); o.quaternion.setFromUnitVectors(UP, d.normalize()) }

/** A tractor with a seed drill behind it, .8 long, that drives along +x. The drill goes up and down. */
export function tractor(kit: Kit, p: T.Object3D) {
  const g = kit.live(p), red = '#d23a2a', dark = '#2a2a32'
  kit.box(g, red, 0.27, 0.13, 0.15, 0.17, 0.14, 0); kit.box(g, dark, 0.012, 0.1, 0.12, 0.31, 0.15, 0); kit.box(g, '#3a3a44', 0.42, 0.05, 0.12, 0.08, 0.1, 0); kit.rod(g, dark, [0.2, 0.26, 0.05], [0.2, 0.42, 0.05], 0.012)
  kit.box(g, red, 0.2, 0.03, 0.24, -0.06, 0.44, 0); for (const x of [-0.14, 0.03]) for (const z of [-0.1, 0.1]) kit.rod(g, dark, [x, 0.17, z], [x, 0.45, z], 0.009); kit.box(g, dark, 0.09, 0.05, 0.12, -0.09, 0.17, 0)
  for (const s of [-1, 1]) { const f = kit.box(g, red, 0.2, 0.02, 0.07, -0.08, 0.29, s * 0.14); f.rotation.z = 0.05; kit.box(g, kit.glow('#fff2b8', '#fff7dd'), 0.012, 0.03, 0.03, 0.312, 0.21, s * 0.045) }
  const wheels = ([[-0.1, 0.14, 0.13], [0.24, 0.085, 0.09]] as const).flatMap(([x, r, z]) => [-1, 1].map((s) => { const w = kit.live(g, x, r, s * z), t = kit.disk(w, dark, r, 0.06, 0, 0, -0.03, r, 14); t.rotation.x = Math.PI / 2; const h = kit.disk(w, '#f0c93a', r * 0.5, 0.068, 0, 0, -0.034, r * 0.5, 10); h.rotation.x = Math.PI / 2; for (let i = 0; i < 8; i++) { const b = kit.box(w, dark, 0.026, 0.022, 0.062, Math.cos(i * 0.785) * r, Math.sin(i * 0.785) * r, 0); b.rotation.z = i * 0.785 - Math.PI / 2 } return { w, r } }))
  const drill = kit.live(g, -0.26, 0.1, 0); kit.box(drill, '#2f6fb0', 0.13, 0.13, 0.42, -0.12, 0.05, 0); kit.box(drill, '#24568a', 0.15, 0.02, 0.44, -0.12, 0.18, 0); kit.rod(drill, dark, [0.08, 0.02, 0], [-0.08, 0.06, 0], 0.014); for (let i = 0; i < 6; i++) { kit.rod(drill, '#8d969c', [-0.14, 0.06, -0.175 + i * 0.07], [-0.2, -0.08, -0.175 + i * 0.07], 0.009); const w = kit.disk(drill, '#5a6068', 0.035, 0.012, -0.2, -0.06, -0.181 + i * 0.07, 0.035, 10); w.rotation.x = Math.PI / 2 }
  return Object.assign(g, { /** How far it has driven, and how far the drill is lifted. */ roll(far: number, lift = 0) { for (const { w, r } of wheels) w.rotation.z = -far / r; drill.rotation.z = -0.5 * lift } })
}
/** An Å with a ring that stays open, also in broad strokes. Its ring comes last. */
export const RING = { x: 0.37, y: 1.13, r: 0.165 }
export const WIDER: NonNullable<Parameters<typeof spell>[2]> = { Å: [0.74, (p) => [p([0, 0], [0.37, 0.9], [0.74, 0]), p([0.18, 0.3], [0.56, 0.3]), arc(p(), RING.x, RING.y, RING.r, RING.r, -90, 270)]] }
/** Letters without corners, for what can only go round them: rails, and apple peel. */
export const ROUND: typeof WIDER = {
  K: [0.62, (p) => [p([0, 0], [0, 1]), bends(0.07, [0.6, 1], [0.02, 0.47], [0.62, 0])]], Å: [0.8, (p) => [bends(0.08, [0, 0], [0.4, 1.01], [0.8, 0]), p([0.2, 0.31], [0.6, 0.31]), arc(p(), 0.4, 1.24, RING.r, RING.r, -90, 270)]],
  N: [0.7, (p) => [bends(0.055, [0, 0], [0, 1.14], [0.7, -0.14], [0.7, 1])]], E: [0.56, (p) => [bends(0.09, [0.56, 1], [0, 1], [0, 0], [0.56, 0]), p([0.14, 0.51], [0.5, 0.51])]],
}
/** A Linderöd pig: grey-pink with black patches, 1 long, that looks along +x. `mouth` is where things go in. */
export function pig(kit: Kit, p: T.Object3D) {
  const g = kit.live(p), skin = '#e3b6a4', black = '#35303a', body = kit.live(g, -0.08, 0.36, 0); kit.ball(body, skin, 0.4, 0, 0, 0, 0.25, 0.25); for (const [x, y, z, r] of [[-0.16, 0.12, 0.13, 0.13], [0.12, 0.13, -0.1, 0.12], [0.05, 0.0, 0.18, 0.1], [-0.2, 0.05, -0.17, 0.11], [0.2, 0.05, 0.16, 0.06]]) kit.ball(body, black, r * 1.15, x, y, z, r * 0.95, r * 0.8)
  const legs = [[0.18, 0.13], [0.18, -0.13], [-0.3, 0.13], [-0.3, -0.13]].map(([x, z], i) => { const l = kit.live(g, x, 0.24, z); kit.disk(l, i % 3 ? skin : black, 0.05, 0.24, 0, -0.24, 0, 0.065, 9); kit.disk(l, '#4a3a38', 0.052, 0.04, 0, -0.24, 0, 0.052, 9); return l })
  const tail = kit.live(g, -0.46, 0.42, 0); kit.tube(tail, skin, Array.from({ length: 12 }, (_, i): [number, number, number] => [-i * 0.012, Math.sin(i * 0.75) * 0.05, Math.cos(i * 0.75) * 0.05]), 0.014)
  const head = kit.live(g, 0.28, 0.42, 0); kit.ball(head, skin, 0.19, 0.06, 0, 0, 0.17, 0.165); kit.ball(head, black, 0.1, 0.05, 0.09, 0.09, 0.08, 0.075); const snout = kit.disk(head, '#d99a8c', 0.075, 0.13, 0.19, -0.035, 0, 0.068, 12); snout.rotation.z = -Math.PI / 2; for (const s of [-1, 1]) { kit.ball(head, '#5a3a38', 0.013, 0.322, -0.03, s * 0.027); kit.ball(head, '#1f1b22', 0.021, 0.17, 0.075, s * 0.095); const e = kit.ball(head, s > 0 ? black : skin, 0.085, 0.05, 0.14, s * 0.13, 0.02, 0.065); e.rotation.set(s * 0.6, 0, -0.5) }
  const jaw = kit.live(head, 0.14, -0.09, 0); kit.ball(jaw, '#cf9284', 0.085, 0.06, -0.01, 0, 0.03, 0.055)
  return Object.assign(g, { body, legs, tail, head, jaw, mouth: V(0.6, 0.31, 0) })
}
