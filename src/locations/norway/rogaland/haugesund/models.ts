// The bigger toys of Haugesund and Karmøy. They face +x (boats, animals) or +z (houses, people), like the ones in the kit.
import type * as T from 'three'
import type { Kit } from '@/engine/kit'
import { TAU } from '@/engine/ease'

/** The town hall, 1.7 wide: pink, with white columns and steps. */
export function townhall(kit: Kit, p: T.Object3D) {
  const g = kit.live(p), pink = '#e79a9c', trim = '#f7ece2'
  kit.box(g, '#cfc8ba', 1.9, 0.07, 1.05, 0, 0, 0.05); kit.box(g, '#dcd6c8', 0.9, 0.05, 0.3, 0, 0, 0.66)
  kit.block(g, pink, 1.7, 0.86, 0.72, 0, -0.05, { roof: '#5b6a68', trim, floors: 3, bays: 9, y: 0.05 })
  // The middle part steps forward, with tall windows between the columns.
  kit.box(g, pink, 0.72, 0.92, 0.12, 0, 0.05, 0.34); for (let i = 0; i < 5; i++) kit.disk(g, trim, 0.032, 0.62, -0.28 + i * 0.14, 0.22, 0.43, 0.028, 10); kit.box(g, trim, 0.76, 0.05, 0.16, 0, 0.84, 0.39); kit.box(g, trim, 0.76, 0.05, 0.16, 0, 0.19, 0.39)
  for (let i = 0; i < 4; i++) kit.box(g, kit.window, 0.075, 0.44, 0.02, -0.21 + i * 0.14, 0.3, 0.405); kit.box(g, '#6b3f35', 0.16, 0.15, 0.02, 0, 0.05, 0.405)
  kit.cut(g, trim, [[-0.4, 0], [0.4, 0], [0, 0.16]], 0.1, 0, 0.97, 0.36); kit.box(g, trim, 0.2, 0.2, 0.2, 0, 1, -0.05); kit.cone(g, '#5b8a7c', 0.17, 0.22, 0, 1.2, -0.05, 8)
  return g
}
/** Avaldsnes: a long stone church with a west tower. The tower stands at -x. */
export function kingschurch(kit: Kit, p: T.Object3D) {
  const g = kit.live(p), stone = '#b7b2a6', roof = '#4b4f55'
  const gable = (w: number, h: number, up: number, d: number, x: number) => { kit.cut(g, stone, [[-w / 2, 0], [w / 2, 0], [w / 2, h], [0, h + up], [-w / 2, h]], d, x, 0, 0).rotation.y = Math.PI / 2; for (const s of [-1, 1]) { const r = kit.box(g, roof, d + 0.06, 0.04, Math.hypot(w / 2, up) + 0.06, x, h + up / 2, (s * w) / 4); r.rotation.x = s * Math.atan2(up, w / 2) } }
  gable(0.5, 0.4, 0.34, 0.85, 0.1); gable(0.38, 0.32, 0.26, 0.42, 0.72)
  kit.box(g, stone, 0.4, 0.85, 0.42, -0.5, 0, 0); kit.box(g, '#a7a296', 0.44, 0.04, 0.46, -0.5, 0.83, 0); kit.cone(g, roof, 0.3, 0.38, -0.5, 0.87, 0, 4).rotation.y = Math.PI / 4
  for (const s of [-1, 1]) { for (const x of [-0.12, 0.12, 0.36]) kit.box(g, kit.window, 0.06, 0.2, 0.02, x, 0.14, s * 0.25); kit.box(g, kit.window, 0.05, 0.16, 0.02, 0.74, 0.12, s * 0.19) } kit.box(g, '#5b3d2c', 0.13, 0.2, 0.02, -0.5, 0, 0.215)
  return g
}
/** A longhouse with a roof like an upturned boat. Runs along x. */
export function longhouse(kit: Kit, p: T.Object3D, long = 1) {
  const g = kit.group(p)
  for (let i = 0; i < 7; i++) { const u = (i - 3) / 3, w = 0.34 - 0.09 * u * u, h = 0.34 - 0.07 * u * u; kit.cut(g, i % 2 ? '#8a7048' : '#94794e', [[-w / 2, 0.06], [-w / 2 - 0.05, 0.06], [0, h], [w / 2 + 0.05, 0.06], [w / 2, 0.06], [w / 2, 0], [-w / 2, 0]], long / 7 + 0.01, (u * long * 3) / 7, 0, 0).rotation.y = Math.PI / 2 }
  kit.box(g, '#5b3d2c', 0.1, 0.13, 0.03, 0.12, 0, 0.18)
  return g
}
/** A small Viking ship with a sail, 1.1 long. */
export function knarr(kit: Kit, p: T.Object3D, sail = '#b8372d') {
  const g = kit.live(p)
  kit.area(g, '#a8713f', [[-0.46, 0], [-0.3, -0.12], [0.1, -0.14], [0.36, -0.08], [0.5, 0], [0.36, 0.08], [0.1, 0.14], [-0.3, 0.12]], { y: -0.05, h: 0.13 })
  for (const e of [-1, 1]) kit.tube(g, '#8a5a34', [[e * 0.42, 0, 0], [e * 0.52, 0.12, 0], [e * 0.54, 0.28, 0], [e * 0.48, 0.34, 0]], 0.025)
  kit.rod(g, '#8a5a34', [0, 0.05, 0], [0, 0.72, 0], 0.015); kit.rod(g, '#8a5a34', [0, 0.68, -0.26], [0, 0.68, 0.26], 0.012); for (let i = 0; i < 5; i++) kit.box(g, i % 2 ? sail : '#f7efdc', 0.015, 0.42, 0.1, 0.015, 0.25, -0.2 + i * 0.1)
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) kit.disk(g, ['#e2b04a', '#3b5a78'][i % 2], 0.045, 0.02, -0.25 + i * 0.15, 0.06, s * 0.13 - 0.01, 0.045, 9).rotation.x = Math.PI / 2
  return g
}
/** An old fishing boat with two masts, 0.9 long. */
export function smack(kit: Kit, p: T.Object3D, hull = '#6b4a35', sails = true) {
  const g = kit.live(p)
  kit.area(g, hull, [[-0.42, -0.1], [0.2, -0.13], [0.46, 0], [0.2, 0.13], [-0.42, 0.1]], { y: -0.05, h: 0.15, soft: false }); kit.area(g, '#caa56f', [[-0.4, -0.08], [0.18, -0.11], [0.4, 0], [0.18, 0.11], [-0.4, 0.08]], { y: 0.1, h: 0.01, soft: false })
  for (const [x, h] of [[0.12, 0.62], [-0.24, 0.5]]) { kit.rod(g, '#c99a5c', [x, 0.08, 0], [x, h, 0], 0.012); if (sails) kit.cut(g, '#b5532e', [[x - 0.01, 0.2], [x - 0.24, 0.22], [x - 0.16, h - 0.14], [x - 0.01, h - 0.04]], 0.012) }
  return g
}
/** A white leisure boat, 0.6 long. */
export function cruiser(kit: Kit, p: T.Object3D, stripe = '#2f6f9f') {
  const g = kit.group(p)
  kit.area(g, '#fbfaf5', [[-0.28, -0.09], [0.12, -0.1], [0.32, 0], [0.12, 0.1], [-0.28, 0.09]], { y: -0.03, h: 0.12, soft: false }); kit.box(g, stripe, 0.36, 0.02, 0.205, -0.08, 0.05, 0); kit.box(g, kit.window, 0.2, 0.07, 0.14, -0.03, 0.09, 0); kit.box(g, '#fbfaf5', 0.24, 0.02, 0.16, -0.05, 0.16, 0)
  return g
}
/** A herring, 0.24 long, faces +x. */
export function herring(kit: Kit, p: T.Object3D, x = 0, y = 0, z = 0) {
  const g = kit.live(p, x, y, z)
  kit.ball(g, '#cfdce4', 0.1, 0, 0, 0, 0.034, 0.02); kit.ball(g, '#5f8296', 0.09, 0, 0.012, 0, 0.026, 0.016); kit.cone(g, '#7f9dad', 0.04, 0.06, -0.09, 0, 0, 4).rotation.z = -Math.PI / 2; kit.ball(g, '#1b1a22', 0.009, 0.06, 0.008, 0.017)
  return g
}
/** The lady with the torch. Pieces from the feet up, so that she can be put together. */
export function liberty(kit: Kit, p: T.Object3D, color: string) {
  const g = kit.live(p), piece = (y = 0) => kit.live(g, 0, y, 0)
  const skirt = piece(), body = piece(0.42), head = piece(0.78), arm = piece(0.68)
  kit.lathe(skirt, color, [[0, 0], [0.2, 0], [0.17, 0.2], [0.13, 0.42], [0, 0.42]], 0, 0, 0, 12); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; kit.rod(skirt, color, [Math.cos(a) * 0.19, 0, Math.sin(a) * 0.19], [Math.cos(a) * 0.12, 0.42, Math.sin(a) * 0.12], 0.018) }
  kit.lathe(body, color, [[0, 0], [0.13, 0], [0.14, 0.16], [0.1, 0.3], [0, 0.34]], 0, 0, 0, 12); kit.rod(body, color, [-0.12, 0.26, 0], [-0.12, 0.08, 0.12], 0.035); kit.box(body, color, 0.1, 0.16, 0.03, -0.11, 0.06, 0.15)
  kit.ball(head, color, 0.075, 0, 0.06, 0, 0.09); kit.disk(head, color, 0.09, 0.03, 0, 0.1, 0); for (let i = 0; i < 7; i++) { const a = (i / 6) * Math.PI; kit.rod(head, color, [Math.cos(a) * 0.08, 0.12, 0], [Math.cos(a) * 0.17, 0.12 + 0.09 * Math.sin(a) + 0.02, 0], 0.01) }
  kit.rod(arm, color, [0.1, 0, 0], [0.2, 0.36, 0.02], 0.035); kit.cone(arm, color, 0.05, 0.08, 0.205, 0.4, 0.02, 8).rotation.x = Math.PI
  return { g, pieces: [skirt, body, head, arm] }
}
/** A small wooden house with neat eaves, for streets where the ones in the kit would bump into each other. The gable faces +z. */
export function cot(kit: Kit, p: T.Object3D, color: string, x: number, z: number, { w = 0.24, d = 0.3, h = 0.17, y = 0, turn = 0, roof = '#a3654c', chimney = false, door = '#6b3f35' } = {}) {
  const g = kit.group(p, x, y, z), up = w * 0.42; g.rotation.y = turn
  kit.cut(g, color, [[-w / 2, 0], [w / 2, 0], [w / 2, h], [0, h + up], [-w / 2, h]], d, 0, 0, 0)
  for (const s of [-1, 1]) { const r = kit.box(g, roof, Math.hypot(w / 2, up) + 0.035, 0.022, d + 0.05, (s * (w / 2 + 0.012)) / 2, h + up / 2 - 0.004, 0); r.rotation.z = -s * Math.atan2(up, w / 2) }
  for (const s of [-1, 1]) { for (const k of h > 0.23 ? [0.28, 0.72] : [0.42]) for (const q of [-0.26, 0.26]) if (!(s > 0 && q > 0 && k < 0.5)) kit.box(g, kit.window, w * 0.2, h * (h > 0.23 ? 0.26 : 0.36), 0.012, q * w, h * k, s * (d / 2 + 0.003)); for (const q of [-0.25, 0.25]) kit.box(g, kit.window, 0.012, h * 0.34, d * 0.17, s * (w / 2 + 0.003), h * 0.42, q * d) }
  kit.box(g, door, w * 0.22, h * (h > 0.23 ? 0.4 : 0.62), 0.014, 0.26 * w, 0, d / 2 + 0.003); if (chimney) kit.box(g, '#9a5a45', 0.035, 0.09, 0.035, w * 0.12, h + up * 0.72, -d * 0.2)
  return g
}
/** A slim wind turbine. Turn `blades` to make it work. */
export function turbine(kit: Kit, p: T.Object3D, x: number, y: number, z: number, h = 1.3) {
  const g = kit.group(p, x, y, z); g.rotation.y = -1.1; kit.disk(g, '#fbfaf5', 0.035, h, 0, 0, 0, 0.02, 10); kit.ball(g, '#fbfaf5', 0.04, 0, h, 0.02, 0.035, 0.07)
  const blades = kit.live(g, 0, h, 0.08); for (let i = 0; i < 3; i++) { const b = kit.group(blades); b.rotation.z = (i * TAU) / 3; kit.cut(b, '#ffffff', [[-0.012, 0], [0.028, 0.08], [0.008, h * 0.52], [-0.008, h * 0.52]], 0.012) }
  return blades
}
