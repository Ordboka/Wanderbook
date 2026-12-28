import * as T from 'three'
import type { Kit } from '@/engine/kit'
import { TAU, lerp, smooth } from '@/engine/ease'

export interface ShipLook { len?: number; hull?: string; band?: string; deck?: string; keel?: string; masts?: number; tall?: number; house?: string; sails?: boolean; nest?: boolean }

/** The outline of a round wooden hull. Points along +x, floats at y = 0. */
export function hullOf(kit: Kit, p: T.Object3D, len: number, { hull = '#4a3428', band = '#f3ead6', deck = '#c79a63', keel = '#8f3327' } = {}) {
  const pos: number[] = [], col: number[] = [], c = new T.Color(), n = 14, B = len * 0.15, H = len * 0.17
  const at = (i: number, layer: number, side: number): [number, number, number] => {
    const u = i / n, w = u < 0.45 ? lerp(0.72, 1, smooth(u / 0.45)) : 1 - ((u - 0.45) / 0.55) ** 2.3
    const top = H * (1 + 0.55 * Math.max(0, u - 0.45) ** 1.2 * 1.6 + 0.35 * Math.max(0, 0.35 - u))
    const [k, y] = [[0.62, -0.1], [0.82, top * 0.12], [0.98, top * 0.78], [1, top]][layer]
    return [(u - 0.5) * len + (y / H) * len * 0.05 * (u > 0.5 ? (u - 0.5) * 2 : 0), y, side * Math.max(0.012, w * B * k)]
  }
  const quad = (a: number[], b: number[], d: number[], e: number[], paint: string, flip: boolean) => {
    c.set(paint)
    for (const v of flip ? [a, d, b, b, d, e] : [a, b, d, b, e, d]) { pos.push(...v); col.push(c.r, c.g, c.b) }
  }
  for (let i = 0; i < n; i++) {
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) quad(at(i, k, s), at(i + 1, k, s), at(i, k + 1, s), at(i + 1, k + 1, s), [keel, hull, band][k], s < 0)
    const low = (v: number[]) => [v[0], v[1] - H * 0.16, v[2] * 0.96]
    quad(low(at(i, 3, 1)), low(at(i + 1, 3, 1)), low(at(i, 3, -1)), low(at(i + 1, 3, -1)), deck, false)
    // The inside of the rail, seen from above.
    for (const s of [-1, 1]) quad(low(at(i, 3, s)), low(at(i + 1, 3, s)), at(i, 3, s), at(i + 1, 3, s), band, s > 0)
  }
  for (let k = 0; k < 3; k++) quad(at(0, k, -1), at(0, k, 1), at(0, k + 1, -1), at(0, k + 1, 1), [keel, hull, band][k], false)
  kit.mesh(p, kit.colored(pos, col), '#ffffff')
  return { H, B }
}

/** A polar ship with masts, furled sails, rigging and a barrel for the lookout. */
export function ship(kit: Kit, p: T.Object3D, { len = 3, masts = 2, tall = 2, house = '#fff8ec', sails = true, nest = true, ...look }: ShipLook = {}) {
  const { H, B } = hullOf(kit, p, len, look), wood = '#8a5c38', deckY = H * 0.85
  const xs = masts === 1 ? [0.12] : masts === 2 ? [0.22, -0.18] : [0.28, 0.02, -0.3]
  xs.forEach((k, i) => {
    const x = k * len, h = tall * (i === (masts === 3 ? 1 : 0) ? 1 : 0.86)
    kit.rod(p, wood, [x, deckY, 0], [x, h, 0], 0.035)
    for (const s of [-1, 1]) for (const d of [-0.1, 0.1]) kit.rod(p, '#40343a', [x + d, H, s * B * 0.95], [x, h * 0.88, 0], 0.008)
    if (sails) for (const y of [0.62, 0.8]) { kit.rod(p, wood, [x, h * y + 0.05, -0.42 * y], [x, h * y + 0.05, 0.42 * y], 0.018); kit.rod(p, '#f4ecd8', [x + 0.02, h * y, -0.36 * y], [x + 0.02, h * y, 0.36 * y], 0.045) }
    if (nest && i === (masts === 3 ? 1 : 0)) { kit.disk(p, '#f3ead6', 0.1, 0.2, x, h * 0.9, 0, 0.12, 10); kit.disk(p, '#40343a', 0.1, 0.02, x, h * 0.9 + 0.19, 0, 0.1, 10) }
  })
  kit.rod(p, wood, [len * 0.44, H * 1.15, 0], [len * 0.66, H * 1.75, 0], 0.03)
  kit.rod(p, '#40343a', [len * 0.65, H * 1.72, 0], [xs[0] * len, tall * 0.84, 0], 0.008)
  kit.rod(p, '#40343a', [-len * 0.48, H * 1.1, 0], [xs[xs.length - 1] * len, tall * 0.8, 0], 0.008)
  if (house) { kit.box(p, house, len * 0.17, H * 0.75, B * 1.15, -len * 0.36, deckY, 0); kit.box(p, kit.window, len * 0.175, H * 0.25, B * 0.9, -len * 0.36, deckY + H * 0.35, 0); kit.box(p, '#8f3327', len * 0.2, 0.04, B * 1.3, -len * 0.36, deckY + H * 0.75, 0) }
  return { H, B, deckY }
}

/** A polar bear on all fours. Faces +x. */
export function bear(kit: Kit, p: T.Object3D, size = 1) {
  const g = kit.live(p), body = kit.live(g), fur = '#fdf6e2', dark = '#1f1a22'
  g.scale.setScalar(size)
  const legs = [[0.2, 0.09], [0.2, -0.09], [-0.2, 0.09], [-0.2, -0.09]].map(([x, z]) => { const l = kit.live(g, x, 0.24, z); kit.rod(l, fur, [0, 0.04, 0], [0, -0.17, 0], 0.07); kit.ball(l, fur, 0.085, 0.025, -0.19, 0, 0.05, 0.07); return l })
  kit.ball(body, fur, 0.34, -0.02, 0.36, 0, 0.2, 0.19); kit.ball(body, fur, 0.2, -0.2, 0.38, 0, 0.2, 0.19)
  const head = kit.live(body, 0.36, 0.44, 0)
  kit.rod(head, fur, [-0.14, -0.04, 0], [0.04, 0.03, 0], 0.11); kit.ball(head, fur, 0.13, 0.08, 0.05, 0, 0.115, 0.115); kit.ball(head, fur, 0.09, 0.2, 0.02, 0, 0.06, 0.065); kit.ball(head, dark, 0.032, 0.285, 0.035, 0)
  for (const s of [-1, 1]) { kit.ball(head, fur, 0.04, 0.02, 0.155, s * 0.085); kit.ball(head, dark, 0.017, 0.175, 0.085, s * 0.06) }
  return { g, body, head, walk(k: number, a = 0.5) { legs.forEach((l, i) => (l.rotation.z = Math.sin(k + (i === 0 || i === 3 ? 0 : Math.PI)) * a)) } }
}

/** A sledge dog. Faces +x. */
export function dog(kit: Kit, p: T.Object3D, coat = '#6d6a72') {
  const g = kit.live(p), legs = [0.09, -0.1].map((x) => { const l = kit.live(g, x, 0.12, 0); for (const s of [-1, 1]) kit.rod(l, '#f4efe6', [0, 0, s * 0.04], [0, -0.12, s * 0.04], 0.02); return l })
  kit.ball(g, coat, 0.16, 0, 0.17, 0, 0.075, 0.07); kit.ball(g, coat, 0.075, 0.17, 0.26, 0); kit.ball(g, '#f4efe6', 0.045, 0.235, 0.24, 0, 0.032, 0.035); kit.ball(g, '#1f1a22', 0.017, 0.278, 0.25, 0)
  for (const s of [-1, 1]) kit.cone(g, coat, 0.028, 0.07, 0.15, 0.31, s * 0.045, 6)
  const tail = kit.live(g, -0.15, 0.2, 0)
  kit.tube(tail, '#f4efe6', [[0, 0, 0], [-0.06, 0.08, 0], [0, 0.14, 0], [0.05, 0.1, 0]], 0.026)
  return { g, tail, run(k: number) { legs[0].rotation.z = Math.sin(k) * 0.8; legs[1].rotation.z = -Math.sin(k) * 0.8 } }
}

/** An upright bearded seal, whiskers and all. Faces +z. */
export function seal(kit: Kit, p: T.Object3D) {
  const g = kit.live(p), coat = '#8d8279', head = kit.live(g, 0, 0.5, 0.02)
  kit.lathe(g, coat, [[0, -0.3], [0.24, -0.2], [0.25, 0.05], [0.19, 0.3], [0.13, 0.48], [0, 0.55]], 0, 0, 0, 14)
  kit.ball(head, coat, 0.17, 0, 0.05, 0, 0.15, 0.16); kit.ball(head, '#b9aea2', 0.095, 0, 0, 0.13, 0.065, 0.075); kit.ball(head, '#1f1a22', 0.032, 0, 0.045, 0.2)
  for (const s of [-1, 1]) {
    kit.ball(head, '#1f1a22', 0.027, s * 0.075, 0.1, 0.125)
    for (let i = 0; i < 4; i++) kit.tube(head, '#fffdf6', [[s * 0.05, -0.005 - i * 0.012, 0.18], [s * 0.17, -0.02 - i * 0.03, 0.22], [s * (0.27 - i * 0.03), -0.08 - i * 0.035, 0.2], [s * (0.25 - i * 0.03), -0.11 - i * 0.035, 0.17]], 0.009)
  }
  const flips = [-1, 1].map((s) => { const f = kit.live(g, s * 0.19, 0.17, 0.04); kit.ball(f, coat, 0.045, s * 0.03, -0.1, 0.02, 0.13, 0.07); return f })
  return { g, head, flips }
}

/** A flat, slightly crooked piece of sea ice. */
export function floe(kit: Kit, p: T.Object3D, r: number, x: number, z: number, seed = 1, h = 0.12) {
  const pts = Array.from({ length: 8 }, (_, i): [number, number] => { const a = (i / 8) * TAU, d = r * (0.82 + 0.3 * Math.abs(Math.sin(i * 2.3 + seed * 3.7))); return [x + Math.cos(a) * d, z + Math.sin(a) * d] })
  kit.area(p, '#a9d3e2', pts.map(([a, b]): [number, number] => [x + (a - x) * 1.06, z + (b - z) * 1.06]), { y: -0.04, h: h * 0.7, soft: false })
  return kit.area(p, '#f4fafd', pts, { y: 0, h, soft: false })
}
