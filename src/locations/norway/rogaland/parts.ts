// What the pages in Rogaland share: small people in one piece, animals, a tractor, and the platform that also has the leading part in the finale.
import * as T from 'three'
import { dice } from '@/engine/ease'
import type { Kit, P2, Paint } from '@/engine/kit'

export type Cue = [at: number, run: () => void]
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
/** Scales a thing in and out of a show. */
export const show = (o: T.Object3D, k: number, size = 1) => { o.visible = k > 0.01; o.scale.setScalar(Math.max(0.01, k * size)) }
/** Turns something that faces +z towards a direction. */
export const face = (o: T.Object3D, dx: number, dz: number) => { if (dx || dz) o.rotation.y = Math.atan2(dx, dz) }
/** A point in the drawing of `o`, for sparks. */
export const inside = (o: T.Object3D, x: number, y: number, z: number) => { o.updateWorldMatrix(true, false); return o.localToWorld(V(x, y, z)) }

export interface Dress { trousers?: string; hair?: string; hat?: string; skirt?: string; skin?: string; scarf?: string }
/** A small person in one still piece, 0.5 tall, so that a crowd stays cheap. Faces +z. */
export function doll(kit: Kit, p: T.Object3D, coat: string, { trousers = '#3a4660', hair = '#6d4630', hat, skirt, skin = '#f0c09a', scarf }: Dress = {}) {
  const g = kit.live(p)
  if (skirt) kit.lathe(g, skirt, [[0, 0], [0.15, 0], [0.1, 0.17], [0, 0.2]], 0, 0.01, 0, 10)
  else for (const s of [-1, 1]) kit.box(g, trousers, 0.065, 0.18, 0.08, s * 0.045, 0, 0)
  kit.lathe(g, coat, [[0, 0], [0.105, 0], [0.1, 0.09], [0.075, 0.19], [0, 0.22]], 0, 0.14, 0, 10)
  kit.ball(g, skin, 0.09, 0, 0.43, 0); kit.ball(g, scarf ?? hair, 0.095, 0, 0.455, -0.022, 0.08)
  for (const s of [-1, 1]) kit.ball(g, '#241d2b', 0.012, s * 0.034, 0.435, 0.084)
  if (hat) { kit.disk(g, hat, 0.085, 0.08, 0, 0.48, -0.005); kit.disk(g, hat, 0.13, 0.02, 0, 0.48, 0.01) }
  return g
}
/** An arm for a doll. Turn it with rotation.x and rotation.z. */
export function limb(kit: Kit, g: T.Object3D, coat: string, s: number, long = 0.17, skin = '#f0c09a') {
  const a = kit.live(g, s * 0.085, 0.325, 0)
  kit.rod(a, coat, [0, 0, 0], [s * 0.02, -long, 0], 0.03); kit.ball(a, skin, 0.032, s * 0.02, -long - 0.015, 0)
  return a
}
/** A boulder with edges, not a ball: `r` is half its size each way. */
export function crag(kit: Kit, p: T.Object3D, colors: string[], [x, y, z]: [number, number, number], r: [number, number, number], detail = 2) {
  const at = new T.IcosahedronGeometry(1, detail).attributes.position, pos: number[] = [], col: number[] = [], c = new T.Color()
  for (let i = 0; i < at.count; i++) {
    const v = [at.getX(i), at.getY(i), at.getZ(i)], k = 0.93 + 0.14 * dice(Math.round(v[0] * 40) + x * 7, Math.round(v[1] * 40) * 3 + Math.round(v[2] * 40) * 11)
    if (i % 3 === 0) c.set(colors[Math.floor(dice(i, x + z) * colors.length)])
    pos.push(x + v[0] * r[0] * k, y + v[1] * r[1] * k, z + v[2] * r[2] * k); col.push(c.r, c.g, c.b)
  }
  return kit.mesh(p, kit.colored(pos, col), '#ffffff')
}
/** Faces +x. */
export function sheep(kit: Kit, p: T.Object3D, wool = '#f6f3ea') {
  const g = kit.live(p)
  kit.ball(g, wool, 0.17, 0, 0.2, 0, 0.13, 0.12); kit.ball(g, '#33302f', 0.06, 0.18, 0.24, 0); for (const s of [-1, 1]) kit.ball(g, '#33302f', 0.025, 0.16, 0.27, s * 0.06, 0.012)
  for (const [u, v] of [[-0.08, -0.05], [-0.08, 0.05], [0.09, -0.05], [0.09, 0.05]]) kit.rod(g, '#33302f', [u, 0, v], [u, 0.12, v], 0.016)
  return g
}
/** Faces +x. */
export function cow(kit: Kit, p: T.Object3D, x: number, y: number, z: number, turn = 0) {
  const g = kit.live(p, x, y, z); g.rotation.y = turn
  kit.ball(g, '#a5432e', 0.24, 0, 0.3, 0, 0.14, 0.13); kit.ball(g, '#fff4e6', 0.1, -0.02, 0.33, 0.07, 0.08, 0.07)
  for (const [u, v] of [[-0.15, -0.07], [-0.15, 0.07], [0.14, -0.07], [0.14, 0.07]]) kit.disk(g, '#8a3525', 0.032, 0.22, u, 0, v, 0.032, 8)
  const head = kit.live(g, 0.24, 0.4, 0)
  kit.ball(head, '#a5432e', 0.095, 0.03, 0, 0); kit.ball(head, '#f3c9b4', 0.055, 0.11, -0.03, 0, 0.045, 0.06)
  for (const s of [-1, 1]) { kit.cone(head, '#f2ead8', 0.018, 0.09, 0, 0.08, s * 0.05, 6); kit.ball(head, '#241d2b', 0.014, 0.09, 0.035, s * 0.05) }
  return { g, head }
}
/** Drives along +x. */
export function tractor(kit: Kit, p: T.Object3D, c: string) {
  const g = kit.live(p)
  kit.box(g, c, 0.42, 0.16, 0.2, 0.12, 0.16, 0); kit.box(g, c, 0.26, 0.2, 0.3, -0.14, 0.16, 0); kit.box(g, kit.glass('#cfe8f0', 0.6), 0.24, 0.2, 0.28, -0.14, 0.36, 0); kit.box(g, c, 0.3, 0.035, 0.34, -0.14, 0.56, 0); kit.rod(g, '#3b3f4c', [0.2, 0.3, 0.06], [0.2, 0.52, 0.06], 0.018)
  for (const s of [-1, 1]) for (const [x, r] of [[-0.16, 0.18], [0.26, 0.11]]) { kit.disk(g, '#22202b', r, 0.08, x, r, s * 0.19 - 0.04, r, 16).rotation.x = Math.PI / 2; kit.disk(g, '#f2c23a', r * 0.45, 0.09, x, r, s * 0.19 - 0.045, r * 0.45, 10).rotation.x = Math.PI / 2 }
  return g
}
/** Points along +x. `rotor` turns. */
export function helicopter(kit: Kit, p: T.Object3D) {
  const g = kit.live(p), rotor = kit.live(g, 0, 0.42, 0)
  kit.ball(g, '#e8402f', 0.34, 0.05, 0.2, 0, 0.17, 0.17); kit.ball(g, '#2f3b4a', 0.15, 0.24, 0.23, 0, 0.11, 0.14); kit.rod(g, '#ffffff', [-0.2, 0.24, 0], [-0.78, 0.3, 0], 0.035); kit.box(g, '#e8402f', 0.1, 0.2, 0.03, -0.78, 0.26, 0)
  for (const s of [-1, 1]) kit.rod(g, '#3b3f4c', [-0.15, 0.02, s * 0.13], [0.22, 0.02, s * 0.13], 0.018)
  for (const a of [0, 1]) kit.box(rotor, '#3b3f4c', a ? 0.05 : 1.2, 0.012, a ? 1.2 : 0.05)
  return { g, rotor }
}

/** The stairs from the helicopter deck: from x and y, to x and y, and z. */
export const STAIRS = [-0.36, 0.78, -0.06, 0.2, 0.5] as const
export const PAD: [x: number, y: number, z: number] = [-0.74, 0.8, 0.42]
/**
 * An oil platform. The deck is 0.95 above the sea when it works, and everything on it is part of `deck`.
 * Each leg hangs from a hip under the deck and has a knee, for those who want to walk: `long` is one half of it.
 */
export function platform(kit: Kit, p: T.Object3D, { boots = false, long = 0.62 } = {}) {
  const g = kit.live(p), yellow = '#f2b92e', steel = '#c9d0d4', deck = kit.live(g, 0, 0.95, 0)
  const legs = [[-0.72, -0.45], [0.72, -0.45], [-0.72, 0.45], [0.72, 0.45]].map(([x, z]) => {
    const hip = kit.live(deck, x, -0.02, z), knee = kit.live(hip, 0, -long, 0)
    kit.disk(hip, yellow, 0.12, long, 0, -long, 0, 0.12, 14); kit.ball(knee, '#d99a1e', 0.117)
    kit.disk(knee, yellow, 0.12, long, 0, -long, 0, 0.12, 14)
    if (boots) { kit.ball(knee, '#3f7a4a', 0.2, 0, -long + 0.02, 0.07, 0.13, 0.27); kit.disk(knee, '#3f7a4a', 0.16, 0.26, 0, -long, 0, 0.17, 14); kit.disk(knee, '#f2e6c8', 0.175, 0.04, 0, -long + 0.25, 0, 0.175, 14) } // rubber boots: it is going to be wet
    return { hip, knee }
  })
  kit.box(deck, '#d8573c', 1.9, 0.2, 1.35); kit.box(deck, '#b8432c', 1.94, 0.05, 1.39, 0, 0.17, 0); for (const s of [-1, 1]) { kit.rod(deck, yellow, [-0.9, 0.34, s * 0.67], [0.9, 0.34, s * 0.67], 0.012); for (let i = 0; i < 7; i++) kit.rod(deck, yellow, [-0.9 + i * 0.3, 0.2, s * 0.67], [-0.9 + i * 0.3, 0.34, s * 0.67], 0.01) }
  // Where people live: a white block with a helicopter deck on top.
  kit.box(deck, '#f4f1ea', 0.62, 0.54, 0.7, -0.6, 0.2, -0.22); for (const y of [0.28, 0.46, 0.62]) { kit.box(deck, kit.window, 0.52, 0.07, 0.72, -0.6, y, -0.22); kit.box(deck, kit.window, 0.64, 0.07, 0.6, -0.6, y, -0.22) }
  kit.disk(deck, '#4b7a5a', 0.46, 0.05, PAD[0], 0.74, PAD[2] - 0.2, 0.46, 20); kit.ring(deck, '#f2e6c8', 0.3, 0.018, PAD[0], 0.8, PAD[2] - 0.2).rotation.x = Math.PI / 2; kit.rod(deck, steel, [-0.95, 0.2, 0.55], [-0.95, 0.74, 0.4], 0.03)
  for (const s of [-1, 1]) { kit.rod(deck, yellow, [STAIRS[0], STAIRS[1], STAIRS[4] + s * 0.09], [STAIRS[2], STAIRS[3], STAIRS[4] + s * 0.09], 0.014); kit.rod(deck, yellow, [STAIRS[0], STAIRS[1] + 0.13, STAIRS[4] + s * 0.09], [STAIRS[2], STAIRS[3] + 0.13, STAIRS[4] + s * 0.09], 0.008) } for (let i = 0; i < 8; i++) kit.box(deck, steel, 0.07, 0.014, 0.17, STAIRS[0] + ((STAIRS[2] - STAIRS[0]) * (i + 0.5)) / 8, STAIRS[1] + ((STAIRS[3] - STAIRS[1]) * (i + 0.5)) / 8, STAIRS[4])
  // The derrick over the well.
  const DX = 0.3, DZ = -0.05, H = 1.75
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) kit.rod(deck, yellow, [DX + a * 0.27, 0.2, DZ + b * 0.27], [DX + a * 0.07, H, DZ + b * 0.07], 0.024)
  for (let i = 0; i < 5; i++) { const w = 0.25 - i * 0.036, y = 0.32 + i * 0.28; for (const s of [-1, 1]) { kit.rod(deck, yellow, [DX - w * s, y, DZ + w], [DX + w * s, y + 0.26, DZ + w], 0.013); kit.rod(deck, yellow, [DX + w, y, DZ - w * s], [DX + w, y + 0.26, DZ + w * s], 0.013); kit.rod(deck, yellow, [DX - w, y, DZ - w * s], [DX - w, y + 0.26, DZ + w * s], 0.013) } }
  kit.box(deck, '#e8402f', 0.2, 0.1, 0.2, DX, H, DZ)
  // A crane, tanks, and the flame at the end of its boom.
  kit.disk(deck, steel, 0.09, 0.4, 0.78, 0.2, 0.42, 0.09, 12); kit.rod(deck, '#e98a2c', [0.78, 0.6, 0.42], [0.25, 1.05, 0.6], 0.03); kit.box(deck, '#e98a2c', 0.18, 0.14, 0.16, 0.78, 0.56, 0.42)
  for (const x of [0.66, 0.86]) kit.disk(deck, '#dfe3e2', 0.095, 0.3, x, 0.2, -0.42, 0.095, 14)
  kit.rod(deck, steel, [0.9, 0.25, -0.5], [1.55, 1, -0.75], 0.03)
  const flame = kit.live(deck, 1.58, 1.02, -0.76); kit.ball(flame, kit.lit('#ff8a1f'), 0.13, 0, 0.14, 0, 0.21); kit.ball(flame, kit.lit('#ffe07a'), 0.075, 0, 0.1, 0.06, 0.12); kit.halo(flame, '#ff9a3a', 1.3, 0, 0.18, 0, { always: true, strength: 0.4 })
  const drill = kit.live(deck, DX, 0.2, DZ); kit.disk(drill, '#6d7680', 0.045, 1.3, 0, -0.1, 0, 0.045, 10); for (let i = 0; i < 6; i++) kit.box(drill, '#e8edf0', 0.14, 0.03, 0.05, 0, 0.05 + i * 0.2, 0).rotation.y = i * 0.8
  return { g, deck, legs, flame, drill, top: V(DX, H + 0.1, DZ) }
}
/** A road, a railway or a river that follows the ground, through [x, z] points. */
export function trail(kit: Kit, p: T.Object3D, color: Paint, points: P2[], width: number, height: (x: number, z: number) => number, over = 0.05) {
  const m = kit.path(p, color, points, width, { y: 0 }), at = m.geometry.attributes.position
  for (let i = 0; i < at.count; i += 2) { // both edges at one height, or it tilts on a slope
    const [a, b, c, d] = [at.getX(i), at.getZ(i), at.getX(i + 1), at.getZ(i + 1)], y = over + Math.max(0, height(a, b), height(c, d), height((a + c) / 2, (b + d) / 2))
    at.setY(i, y); at.setY(i + 1, y)
  }
  m.geometry.computeVertexNormals()
  return m // m.curve is flat: lift what drives on it with `height`
}
