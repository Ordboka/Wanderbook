// The models on the map of Trøndelag, and the moustache.
import * as T from 'three'
import { TAU, dice, hold, lerp } from '@/engine/ease'
import type { Kit, P2, P3, Paint } from '@/engine/kit'
import { doll, limb, type Dress } from '../more-romsdal/parts'

/** The pride of Trøndelag: 2 wide, tips up, in the x/y plane. `size` is half its width. */
export function moustache(kit: Kit, p: T.Object3D, size: number, x = 0, y = 0, z = 0, color: Paint = '#5a3a22', thick = 0.22) {
  const half: P2[] = [[0.02, 0.1], [0.16, 0.2], [0.36, 0.17], [0.56, 0.02], [0.72, -0.03], [0.85, 0.05], [0.93, 0.2], [1, 0.17], [0.97, -0.04], [0.82, -0.2], [0.6, -0.26], [0.34, -0.22], [0.12, -0.1]]
  const outline = [...half, [0, -0.05], ...half.map(([a, b]): P2 => [-a, b]).reverse()].map(([a, b]) => new T.Vector2(a, b))
  const g = new T.ExtrudeGeometry(new T.Shape(new T.SplineCurve([...outline, outline[0]]).getPoints(90).slice(0, -1)), { depth: thick, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 2, curveSegments: 1 })
  const m = kit.mesh(p, g.translate(0, 0, -thick / 2), color, x, y, z); m.scale.setScalar(size)
  return m
}
/** Somebody from around here. Arms at [left, right]. */
export function local(kit: Kit, p: T.Object3D, coat: string, dress: Dress & { bart?: string; vest?: string } = {}) {
  const g = doll(kit, p, coat, dress), arms = [limb(kit, g, coat, -1), limb(kit, g, coat, 1)]
  if (dress.vest) kit.lathe(g, dress.vest, [[0, 0], [0.112, 0], [0.108, 0.09], [0.084, 0.17], [0, 0.18]], 0, 0.15, 0, 10)
  if (dress.vest) kit.box(g, coat, 0.05, 0.14, 0.03, 0, 0.17, 0.09)
  if (dress.bart) moustache(kit, g, 0.062, 0, 0.415, 0.088, dress.bart)
  return Object.assign(g, { arms })
}
/** An audience member in three still pieces. Cheap enough for a full house. */
export function spectator(kit: Kit, p: T.Object3D, coat: string, x: number, y: number, z: number, hair = '#6d4630', turn = 0) {
  const g = kit.group(p, x, y, z); g.rotation.y = turn; g.scale.setScalar(0.55)
  kit.lathe(g, coat, [[0, 0], [0.12, 0], [0.1, 0.16], [0, 0.24]], 0, 0, 0, 7); kit.ball(g, '#f0c09a', 0.085, 0, 0.3, 0); kit.ball(g, hair, 0.088, 0, 0.32, -0.02, 0.075)
}

/** A farm as they look here: a long, narrow white house, a red barn, and a yard between them. */
export function farm(kit: Kit, p: T.Object3D, x: number, z: number, y: number, turn: number, house = '#fbf7ec', silo = true) {
  const g = kit.group(p, x, y - 0.03, z); g.rotation.y = turn; g.scale.setScalar(0.85)
  kit.house(g, house, 0, -0.26, { w: 0.2, d: 0.72, h: 0.24, floors: 2, roof: '#4c4a50', turn: Math.PI / 2, chimney: false }); for (const s of [-0.2, 0.18]) kit.box(g, '#9c5a48', 0.05, 0.12, 0.05, s, 0.31, -0.26)
  barn(kit, g, 0.03, 0.24, 0.62, 0.3)
  if (silo) { kit.disk(g, '#dfe3e2', 0.08, 0.38, 0.44, 0, 0.22, 0.08, 10); kit.ball(g, '#c6ccce', 0.08, 0.44, 0.38, 0.22, 0.05) }
  return g
}
export function barn(kit: Kit, p: T.Object3D, x: number, z: number, long: number, wide: number, red = '#a8362b') {
  const g = kit.group(p, x, 0, z); g.rotation.y = Math.PI / 2
  const a = wide / 2, h = wide * 0.75, up = wide * 0.42
  kit.cut(g, red, [[-a, 0], [a, 0], [a, h], [0, h + up], [-a, h]], long)
  for (const s of [-1, 1]) { const r = kit.box(g, '#6f7580', Math.hypot(a, up) + 0.05, 0.03, long + 0.06, (s * a) / 2 + s * 0.012, h + up / 2 - 0.01, 0); r.rotation.z = -s * Math.atan2(up, a) }
  for (const s of [-1, 1]) { kit.box(g, '#fff8ec', 0.02, h * 0.62, long * 0.2, s * a, 0, 0); kit.box(g, '#7c241c', 0.03, h * 0.56, long * 0.17, s * a, 0, 0); for (const k of [-0.32, 0.32]) kit.box(g, '#fff8ec', 0.02, h * 0.2, long * 0.09, s * a, h * 0.45, k * long) }
  return g
}

/** Eight petals, as on every jumper in the country. In the x/y plane, `r` from the middle to a tip. */
export function star(kit: Kit, p: T.Object3D, color: Paint, r: number, x = 0, y = 0, z = 0) {
  const g = kit.group(p, x, y, z)
  for (let i = 0; i < 8; i++) { const a = (i + 0.5) * TAU / 8, q = kit.cut(g, color, [[0.03 * r, 0.06 * r], [0.33 * r, 0.52 * r], [0, r], [-0.02 * r, 0.12 * r]].map(([u, v]): P2 => [i % 2 ? -u : u, v]), 0.012); q.rotation.z = a }
  return g
}
/** A mitten that hangs by its cuff, fingers down. `h` is its length. Dressed in white and black. */
export function mitten(kit: Kit, p: T.Object3D, h: number, flip = 1) {
  const g = kit.group(p); g.scale.set(h * flip, h, h); const white = '#fbf8ef', ink = '#23232b'
  const shape = new T.SplineCurve(([[-0.2, -0.02], [-0.21, -0.35], [-0.24, -0.62], [-0.18, -0.88], [0, -1], [0.18, -0.88], [0.24, -0.62], [0.24, -0.56], [0.34, -0.72], [0.44, -0.72], [0.45, -0.58], [0.33, -0.38], [0.21, -0.28], [0.2, -0.02]] as P2[]).map(([a, b]) => new T.Vector2(a, b))).getPoints(70)
  kit.mesh(g, new T.ExtrudeGeometry(new T.Shape(shape), { depth: 0.09, bevelThickness: 0.03, bevelSize: 0.02, bevelSegments: 2, curveSegments: 1 }).translate(0, 0, -0.045), white)
  for (const s of [-1, 1]) {
    star(kit, g, ink, 0.2, 0, -0.56, s * 0.078)
    for (const y of [-0.06, -0.14, -0.22]) kit.box(g, ink, 0.38, 0.035, 0.012, 0, y, s * 0.078)
    for (let i = 0; i < 5; i++) kit.box(g, ink, 0.03, 0.03, 0.012, (i - 2) * 0.075, -0.31, s * 0.078).rotation.z = Math.PI / 4
    for (let i = 0; i < 3; i++) kit.box(g, ink, 0.03, 0.03, 0.012, (i - 1) * 0.08, -0.85, s * 0.078).rotation.z = Math.PI / 4
  }
  return g
}

/** A sea eagle, and the wings to carry a story. */
export function eagle(kit: Kit, p: T.Object3D, size = 1) {
  const g = kit.live(p), brown = '#6b4c34'; g.scale.setScalar(size)
  kit.ball(g, brown, 0.24, 0, 0, 0, 0.12, 0.13); kit.ball(g, '#d9c49c', 0.1, 0.25, 0.07, 0); kit.cone(g, '#f5b92e', 0.05, 0.15, 0.33, 0.05, 0, 7).rotation.z = -Math.PI / 2 - 0.35
  for (const s of [-0.35, 0, 0.35]) kit.box(g, '#ffffff', 0.32, 0.03, 0.1, -0.33, -0.02, s * 0.28).rotation.y = s
  for (const s of [-1, 1]) { kit.ball(g, '#22202b', 0.017, 0.31, 0.1, s * 0.06); kit.rod(g, '#f5b92e', [0.02, -0.08, s * 0.05], [0.06, -0.24, s * 0.04], 0.02) }
  const wings = [-1, 1].map((s) => {
    const w = kit.live(g, 0.03, 0.05, s * 0.09)
    kit.box(w, brown, 0.32, 0.04, 0.62, -0.02, 0, s * 0.31); kit.box(w, '#8a6646', 0.1, 0.05, 0.6, 0.12, 0, s * 0.3)
    for (let i = 0; i < 5; i++) kit.box(w, '#463122', 0.06, 0.028, 0.3, 0.11 - i * 0.065, 0, s * (0.74 - i * 0.02)).rotation.y = s * (0.2 - i * 0.12)
    return w
  })
  return Object.assign(g, {
    flap(k: number) { wings.forEach((w, i) => (w.rotation.x = (i ? -1 : 1) * k)) },
    fold(k: number) { wings.forEach((w, i) => { w.rotation.y = (i ? 1 : -1) * -1.45 * k; w.scale.z = 1 - 0.5 * k }) },
  })
}
/** A small reindeer in one piece, about 0.4 long, facing +x. */
export function reindeer(kit: Kit, p: T.Object3D, size = 1, coat = '#8f7a66') {
  const g = kit.live(p); g.scale.setScalar(size)
  kit.ball(g, coat, 0.17, 0, 0.26, 0, 0.085, 0.075); kit.ball(g, '#efe8da', 0.09, 0.11, 0.28, 0, 0.08, 0.07); kit.rod(g, '#d9cdb8', [0.13, 0.3, 0], [0.21, 0.4, 0], 0.035); kit.ball(g, coat, 0.065, 0.25, 0.41, 0, 0.042, 0.04); kit.ball(g, '#2b2430', 0.016, 0.31, 0.4, 0); kit.ball(g, '#fbf8ef', 0.03, -0.17, 0.29, 0)
  for (const u of [-0.1, 0.1]) for (const v of [-0.04, 0.04]) kit.rod(g, '#5f4f42', [u, 0, v], [u, 0.2, v], 0.016)
  for (const s of [-1, 1]) { kit.tube(g, '#c9b38c', [[0.23, 0.44, s * 0.02], [0.15, 0.55, s * 0.07], [0.2, 0.68, s * 0.09]], 0.01); kit.rod(g, '#c9b38c', [0.16, 0.54, s * 0.065], [0.24, 0.58, s * 0.075], 0.008) }
  return g
}

/** An eight-sided pen for fish, afloat at y = 0, with a net below it. The net and the fish are the caller's to show. */
export function pen(kit: Kit, p: T.Object3D, r: number) {
  const at = (i: number, k = 1): P3 => { const a = ((i + 0.5) / 8) * TAU; return [Math.cos(a) * r * k, 0, Math.sin(a) * r * k] }
  for (let i = 0; i < 8; i++) {
    const [a, , b] = at(i), [c, , d] = at(i + 1), m = kit.group(p, (a + c) / 2, 0.02, (b + d) / 2); m.rotation.y = Math.atan2(-(d - b), c - a)
    kit.box(m, '#c9a26c', Math.hypot(c - a, d - b) + 0.06, 0.045, 0.13); for (const s of [-0.25, 0.25]) kit.disk(m, '#2b2d36', 0.05, 0.1, s * r, -0.07, 0, 0.05, 8)
    kit.rod(p, '#e8e4d8', [a, 0.04, b], [a, 0.3, b], 0.012); kit.rod(p, '#f4f1ea', [a, 0.28, b], [c, 0.28, d], 0.008)
  }
}

/** Kjeungskjær, about 1.5 tall on a rock hardly wider than itself. Returns where the lamp is. */
export function lighthouse(kit: Kit, p: T.Object3D) {
  const red = '#cf3329', white = '#f7f4ea'
  kit.area(p, '#83868a', [[-0.62, 0.1], [-0.4, -0.42], [0.2, -0.5], [0.66, -0.12], [0.5, 0.42], [-0.25, 0.5]], { h: 0.13, y: -0.02 }); for (const [x, z, r] of [[0.95, 0.35, 0.16], [-0.95, -0.2, 0.13], [0.75, -0.55, 0.1]]) kit.ball(p, '#777a80', r, x, 0, z, r * 0.5)
  kit.disk(p, '#d3cab8', 0.36, 0.12, 0, 0.08, 0, 0.34, 8); kit.disk(p, red, 0.31, 0.86, 0, 0.2, 0, 0.23, 8); kit.disk(p, white, 0.3, 0.035, 0, 1.05, 0, 0.3, 8)
  for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * TAU; kit.rod(p, white, [Math.sin(a) * 0.28, 1.08, Math.cos(a) * 0.28], [Math.sin(a) * 0.28, 1.17, Math.cos(a) * 0.28], 0.008) } kit.ring(p, white, 0.28, 0.009, 0, 1.17, 0).rotation.x = Math.PI / 2
  kit.disk(p, kit.glow('#ffe08a', '#cfe4ea'), 0.14, 0.2, 0, 1.08, 0, 0.14, 8); kit.cone(p, red, 0.19, 0.17, 0, 1.28, 0, 8); kit.ball(p, '#e2b04a', 0.022, 0, 1.46, 0)
  for (let i = 0; i < 8; i++) for (let f = 0; f < 4; f++) if ((i + f) % 2 === 0) { const a = ((i + 0.5) / 8) * TAU, d = (0.31 - 0.08 * ((f + 0.5) / 4)) * Math.cos(Math.PI / 8) + 0.004, w = kit.group(p, Math.sin(a) * d, 0.27 + f * 0.2, Math.cos(a) * d); w.rotation.y = a; kit.box(w, white, 0.075, 0.11, 0.012); kit.box(w, kit.window, 0.05, 0.085, 0.018, 0, 0.012, 0) }
  kit.halo(p, '#ffe08a', 2.2, 0, 1.18, 0.1, { strength: 0.6 })
  return new T.Vector3(0, 1.18, 0)
}

/** Hell station with its goods shed, about 1.7 long. Front at +z, where the platform is. */
export function station(kit: Kit, p: T.Object3D) {
  const yellow = '#e3b455', trim = '#fff8ec'
  kit.box(p, '#b9b4a8', 2.3, 0.07, 0.36, 0, 0, 0.52)
  kit.house(p, yellow, -0.45, 0, { w: 0.5, d: 0.95, h: 0.5, floors: 2, roof: '#6b3b34', turn: Math.PI / 2, trim })
  kit.house(p, '#b5432f', 0.62, 0, { w: 0.46, d: 0.85, h: 0.34, roof: '#4c4a50', turn: Math.PI / 2, trim, chimney: false, door: false })
  kit.box(p, '#5b2d22', 0.24, 0.27, 0.03, 0.42, 0.03, 0.235)
  for (const x of [0.32, 1]) kit.rod(p, '#33394a', [x, 0.05, 0.5], [x, 0.56, 0.5], 0.013)
  kit.sign(p, 'GODS-EXPEDITION', 0.135, 0.66, 0.5, 0.52, { bg: '#fffdf2', ink: '#1f2430', font: '700 70px Georgia, serif' })
  for (const x of [-0.95, 0.12]) kit.rod(p, '#33394a', [x, 0.05, 0.62], [x, 0.5, 0.62], 0.016)
  kit.box(p, '#33394a', 1.1, 0.025, 0.03, -0.415, 0.72, 0.62); for (const x of [-0.95, 0.12]) kit.rod(p, '#33394a', [x, 0.4, 0.62], [x, 0.74, 0.62], 0.016)
  kit.sign(p, 'HELL', 0.24, -0.415, 0.6, 0.64, { bg: '#1d3a72', ink: '#ffffff', font: '800 92px Arial, sans-serif' })
}

/** A train that runs along +x: an engine and `n` carriages, each a live group, to lay along a track. */
export function wagons(kit: Kit, p: T.Object3D, paint: string[], long = 0.5, roof = '#3b4150') {
  return paint.map((c, i) => {
    const g = kit.live(p); kit.box(g, '#262a33', long * 0.94, 0.05, 0.14, 0, 0.02, 0); kit.box(g, c, long * 0.94, 0.15, 0.17, 0, 0.06, 0); kit.box(g, kit.glow('#ffd58a', '#dfe9ee'), long * 0.8, 0.055, 0.178, 0, 0.125, 0); kit.box(g, roof, long * 0.96, 0.03, 0.15, 0, 0.21, 0)
    if (i === 0) { kit.box(g, '#ffe39a', 0.02, 0.04, 0.12, long * 0.475, 0.07, 0); kit.rod(g, '#30343f', [-0.06, 0.23, 0], [0.04, 0.33, 0], 0.01); kit.rod(g, '#30343f', [0.04, 0.33, 0], [-0.04, 0.4, 0], 0.01); kit.box(g, '#30343f', 0.02, 0.012, 0.15, -0.04, 0.4, 0) }
    return g
  })
}

/** The monastery on the hill: low, wooden, with a small bell. Front at +z. About 1.6 wide. */
export function monastery(kit: Kit, p: T.Object3D) {
  const wood = '#c79a63', roof = '#50555e'
  kit.house(p, wood, -0.35, -0.2, { w: 0.42, d: 1, h: 0.34, roof, turn: Math.PI / 2, trim: '#fff8ec', chimney: false, door: false })
  kit.house(p, '#f3ecdc', 0.42, 0, { w: 0.5, d: 0.75, h: 0.52, pitch: 0.8, roof, trim: '#fff8ec', chimney: false })
  kit.rod(p, '#6b4a35', [0.3, 0.86, 0.2], [0.3, 1.22, 0.2], 0.018); kit.rod(p, '#6b4a35', [0.54, 0.86, 0.2], [0.54, 1.22, 0.2], 0.018); kit.box(p, roof, 0.36, 0.03, 0.14, 0.42, 1.2, 0.2); kit.rod(p, '#e2b04a', [0.42, 1.22, 0.2], [0.42, 1.42, 0.2], 0.012); kit.rod(p, '#e2b04a', [0.36, 1.35, 0.2], [0.48, 1.35, 0.2], 0.012)
  // The shop by the road, where you pay yourself.
  kit.box(p, '#b5834f', 0.5, 0.05, 0.26, -0.5, 0, 0.42); for (const x of [-0.73, -0.27]) kit.box(p, '#8a5f38', 0.03, 0.5, 0.24, x, 0, 0.42); kit.box(p, '#8a5f38', 0.5, 0.48, 0.02, -0.5, 0, 0.31); for (const y of [0.17, 0.32]) kit.box(p, '#c79a63', 0.46, 0.02, 0.2, -0.5, y, 0.42); const r = kit.box(p, roof, 0.6, 0.03, 0.4, -0.5, 0.5, 0.44); r.rotation.x = 0.18
  const bell = kit.live(p, 0.42, 1.18, 0.2); kit.lathe(bell, '#e2b04a', [[0, 0], [0.045, -0.02], [0.055, -0.1], [0.085, -0.17], [0.07, -0.17], [0, -0.1]], 0, 0, 0, 12)
  return bell
}
/** A golden wheel with an orange rind. */
export const cheeseWheel = (kit: Kit, p: T.Object3D, r = 0.1) => { const g = kit.live(p); kit.disk(g, '#d9843a', r, r * 0.55, 0, 0, 0, r, 18); kit.disk(g, '#f0b45e', r * 0.86, r * 0.02, 0, r * 0.55, 0, r * 0.8, 18); return g }
/** Seeds for a field of barley: short golden rows. */
export function barley(kit: Kit, p: T.Object3D, x: number, z: number, w: number, d: number, y: number) {
  for (let i = 0; i < Math.round(d / 0.1); i++) kit.box(p, dice(i, x) > 0.5 ? '#e6c566' : '#dab653', w, 0.07, 0.06, x, y, z - d / 2 + 0.05 + i * 0.1)
}

/** An electric guitar, 1 long, lying in the x/y plane with its head to the right. */
export function guitar(kit: Kit, p: T.Object3D) {
  const g = kit.live(p), body: [number, number][] = [[-0.5, 0], [-0.47, 0.13], [-0.36, 0.17], [-0.25, 0.12], [-0.15, 0.13], [-0.05, 0.19], [0.02, 0.17], [-0.03, 0.08], [-0.03, -0.05], [0, -0.13], [-0.06, -0.15], [-0.15, -0.11], [-0.25, -0.12], [-0.36, -0.18], [-0.47, -0.13]]
  const shape = new T.Shape(new T.SplineCurve([...body, body[0]].map(([a, b]) => new T.Vector2(a, b))).getPoints(80).slice(0, -1))
  kit.mesh(g, new T.ExtrudeGeometry(shape, { depth: 0.045, bevelThickness: 0.012, bevelSize: 0.01, bevelSegments: 2, curveSegments: 1 }).translate(0, 0, -0.03), '#d8322c')
  const plate = new T.Shape(new T.SplineCurve(([[-0.4, -0.12], [-0.33, -0.02], [-0.2, 0.05], [-0.06, 0.12], [-0.05, -0.06], [-0.13, -0.09], [-0.25, -0.09], [-0.34, -0.14], [-0.4, -0.12]] as const).map(([a, b]) => new T.Vector2(a, b))).getPoints(50).slice(0, -1)); kit.mesh(g, new T.ExtrudeGeometry(plate, { depth: 0.008, bevelEnabled: false }).translate(0, 0, 0.026), '#fbf4e2')
  for (const x of [-0.29, -0.2, -0.11]) kit.box(g, '#2a2830', 0.028, 0.085, 0.02, x, -0.042, 0.036); kit.box(g, '#c9ccd2', 0.045, 0.085, 0.02, -0.38, -0.042, 0.036); for (const [x, y] of [[-0.3, -0.115], [-0.36, -0.13]]) kit.disk(g, '#22202b', 0.014, 0.02, x, y, 0.034, 0.012, 10).rotation.x = Math.PI / 2
  kit.box(g, '#8a5a34', 0.44, 0.052, 0.025, 0.16, -0.026, 0.02); for (let i = 0; i < 13; i++) kit.box(g, '#e6e2d6', 0.004, 0.052, 0.004, 0.375 - 0.37 * (1 - 0.94 ** (i * 1.35)) * 1.25, -0.026, 0.046); for (const x of [0.26, 0.19, 0.12]) kit.ball(g, '#fbf4e2', 0.007, x, 0, 0.046)
  kit.cut(g, '#c98a4a', [[0.37, -0.03], [0.41, -0.045], [0.5, -0.03], [0.52, 0.01], [0.47, 0.045], [0.41, 0.04], [0.37, 0.03]], 0.025, 0, 0, 0.012); for (let i = 0; i < 6; i++) kit.ball(g, '#dfe2e6', 0.0085, 0.4 + i * 0.018, 0.052 - i * 0.001, 0.012)
  for (let i = 0; i < 6; i++) kit.box(g, '#f2f2ee', 0.79, 0.0022, 0.002, 0.005, -0.019 + i * 0.0076, 0.052)
  return g
}

export interface BikerLook { paint: string; coat: string; trousers: string; hair: string; helmet: string; /** A heavy machine with a high handlebar and leather bags. */ old?: boolean }
/** A motorcycle and its rider, 0.6 long, on its way towards +z. `move` takes the time, how far they have come, and the speed from 0 to 1. */
export function motorbike(kit: Kit, p: T.Object3D, { paint, coat, trousers, hair, helmet, old = false }: BikerLook) {
  const g = kit.live(p), ink = '#22242e', steel = '#c3c9ce', bar = old ? 0.4 : 0.34; g.rotation.order = 'YXZ'
  const wheels = [-0.19, old ? 0.23 : 0.2].map((z) => { kit.ring(g, ink, 0.088, 0.024, 0, 0.112, z).rotation.y = Math.PI / 2; const w = kit.live(g, 0, 0.112, z); for (const a of [0, 1, 2]) kit.rod(w, steel, [0, 0.08 * Math.cos(a * 1.047), 0.08 * Math.sin(a * 1.047)], [0, -0.08 * Math.cos(a * 1.047), -0.08 * Math.sin(a * 1.047)], 0.006); return w }), front = old ? 0.23 : 0.2
  kit.box(g, '#6f7680', 0.09, 0.11, 0.14, 0, 0.08, 0.01); for (const y of [0.1, 0.125, 0.15]) kit.box(g, steel, 0.1, 0.01, 0.12, 0, y, 0.01) // the engine
  kit.ball(g, paint, 0.055, 0, 0.245, 0.055, 0.045, 0.1); kit.box(g, ink, 0.085, 0.035, 0.2, 0, 0.215, -0.11); kit.ball(g, paint, 0.035, 0, 0.215, -0.2, 0.03, 0.08)
  for (const s of [-1, 1]) { kit.rod(g, steel, [s * 0.03, 0.112, front], [s * 0.03, 0.3, front - 0.09], 0.01); kit.rod(g, steel, [s * 0.055, 0.09, 0.05], [s * 0.055, 0.085, -0.27], 0.016); kit.rod(g, steel, [s * 0.03, 0.3, front - 0.09], [s * 0.085, bar, 0.08], 0.008); kit.rod(g, ink, [s * 0.08, bar, 0.085], [s * 0.12, bar, 0.06], 0.013) }
  kit.ball(g, ink, 0.036, 0, 0.29, front - 0.06); kit.ball(g, kit.glow('#fff2b8', '#fff7dd'), 0.03, 0, 0.29, front - 0.042); kit.box(g, kit.glow('#ff5a4a', '#c8303c'), 0.04, 0.02, 0.012, 0, 0.225, -0.282)
  if (old) for (const s of [-1, 1]) kit.box(g, '#5a3a28', 0.035, 0.085, 0.12, s * 0.075, 0.13, -0.2) // leather bags
  else kit.cut(g, kit.glass('#bfe4f2', 0.6), [[-0.05, 0], [0.05, 0], [0.03, 0.08], [-0.03, 0.08]], 0.008, 0, 0.32, front - 0.05).rotation.x = -0.5
  const who = kit.person(g, 0, 0.11, -0.09, { coat, trousers, hair, size: 0.86 }), h = who.head; who.g.rotation.x = old ? -0.04 : 0.24
  kit.ball(h, helmet, 0.099, 0, 0.1, -0.014, 0.082, 0.104); kit.ball(h, hair, 0.088, 0, 0.045, -0.024, 0.058, 0.074)
  if (old) kit.box(who.g, '#5a3a28', 0.11, 0.1, 0.012, 0, 0.19, -0.085); else { kit.box(h, ink, 0.13, 0.03, 0.02, 0, 0.055, 0.075); kit.box(who.g, '#e8742c', 0.12, 0.018, 0.012, 0, 0.22, -0.088) }
  for (const [l, s] of [[who.legL, -1], [who.legR, 1]] as const) l.rotation.set(old ? -1.15 : -0.75, 0, s * 0.3)
  return { g, move(t: number, far: number, speed: number) {
    const wave = speed > 0.5 ? hold(t % 13, 5, 5.4, 6.8, 7.2) : 0, look = hold(t % 17, 9, 9.4, 10.4, 10.8), up = old ? -1.5 : -1.25; for (const w of wheels) w.rotation.x = far / 0.052
    who.armL.rotation.set(lerp(up, -0.5, wave), 0, -0.3 - 0.9 * wave); who.armR.rotation.set(up, 0, 0.3); h.rotation.set(old ? 0 : -0.15, (old ? 0.9 : -0.4) * look, 0)
    who.g.position.y = 0.11 + 0.003 * Math.sin(t * 37); who.legL.rotation.z = -0.3 - 0.35 * (1 - Math.min(1, speed * 4)) // a foot on the ground while they wait
  } }
}
