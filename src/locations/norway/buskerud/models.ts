// The things on the county map: a dancer, a bear, trolls, goats, trains, a church full of flowers and a hill for flying.
import * as T from 'three'
import type { Kit, Paint } from '@/engine/kit'
import { TAU, hop, lerp, part, ramp } from '@/engine/ease'
import * as vehicles from '@/locations/norway/vehicles'
import { doll, pull } from './parts'

// ---------- the halling ----------
export type Dancer = ReturnType<typeof dancer>
/** A man from Hallingdal in his best clothes, one unit tall. Faces +z. `paint` makes the colours, so that a show in the dark can light him up. */
export function dancer(kit: Kit, p: T.Object3D, paint: (c: string) => Paint = (c) => c) {
  const g = kit.live(p), body = kit.live(g, 0, 0.46, 0), black = paint('#23262f'), red = paint('#c23a2c'), white = paint('#f6f1e4'), skin = paint('#f0c09a'), silver = paint('#e3e6ea')
  kit.lathe(body, black, [[0, -0.03], [0.095, -0.02], [0.1, 0.08], [0.125, 0.22], [0.08, 0.3], [0, 0.315]], 0, 0, 0, 14)
  kit.ball(body, red, 0.075, 0, 0.14, 0.062, 0.12, 0.06); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) kit.ball(body, silver, 0.011, s * 0.028, 0.06 + i * 0.05, 0.121)
  kit.ball(body, white, 0.045, 0, 0.3, 0.02, 0.03)
  const head = kit.live(body, 0, 0.32, 0); kit.ball(head, skin, 0.088, 0, 0.09, 0, 0.095); kit.ball(head, paint('#b9803e'), 0.095, 0, 0.12, -0.022, 0.085); kit.ball(head, skin, 0.018, 0, 0.085, 0.09)
  for (const s of [-1, 1]) kit.ball(head, paint('#241d2b'), 0.012, s * 0.034, 0.1, 0.083)
  const arm = (s: number) => { const a = kit.live(body, s * 0.125, 0.26, 0); kit.rod(a, black, [0, 0, 0], [s * 0.03, -0.2, 0], 0.036); kit.ball(a, white, 0.034, s * 0.03, -0.2, 0); kit.ball(a, skin, 0.034, s * 0.033, -0.235, 0); return a }
  const leg = (s: number) => {
    const thigh = kit.live(body, s * 0.055, 0.01, 0); kit.rod(thigh, black, [0, 0, 0], [0, -0.22, 0], 0.05); kit.ball(thigh, red, 0.022, s * 0.045, -0.2, 0)
    const shin = kit.live(thigh, 0, -0.22, 0); kit.rod(shin, white, [0, 0.01, 0], [0, -0.2, 0], 0.036); kit.box(shin, paint('#15161c'), 0.075, 0.05, 0.15, 0, -0.25, 0.028); kit.box(shin, silver, 0.04, 0.02, 0.02, 0, -0.205, 0.075)
    return { thigh, shin }
  }
  const armL = arm(-1), armR = arm(1), legL = leg(-1), legR = leg(1)
  return {
    g, body, head, armL, armR, legL, legR,
    /** `low` crouches, `lean` throws him on his back in the air, `kick` sends one foot up, `up` is how high he is, and `step` lets the feet run. */
    pose({ low = 0, lean = 0, kick = 0, up = 0, step = 0, amount = 0, arms = 0.25 }) {
      body.position.y = 0.46 - 0.2 * low + up; body.rotation.x = -1.42 * lean + 0.3 * low
      const s = Math.sin(step) * amount
      legR.thigh.rotation.x = -1.25 * low - 1.75 * kick + s; legR.shin.rotation.x = 1.75 * low * (1 - kick) + Math.max(0, -s) * 0.9
      legL.thigh.rotation.x = -1.25 * low - s - 0.55 * lean; legL.shin.rotation.x = 1.75 * low + Math.max(0, s) * 0.9 + 1.5 * lean
      armL.rotation.z = -arms - 0.6 * lean; armR.rotation.z = arms + 0.6 * lean; armL.rotation.x = 0.5 * s; armR.rotation.x = -0.5 * s; head.rotation.x = 0.5 * lean
    },
    /** The whole trick around second `K`, when the foot meets the hat. `high` is how far he leaves the floor. */
    trick(t: number, K: number, high = 0.4) {
      const dip = ramp(t, K - 1, K - 0.62) * (1 - ramp(t, K - 0.36, K - 0.24)), air = hop(t, K - 0.36, K + 0.4), lean = ramp(t, K - 0.34, K - 0.05) * (1 - ramp(t, K + 0.05, K + 0.36)), land = hop(t, K + 0.36, K + 0.85)
      this.pose({ low: Math.max(dip, land * 0.8), lean, kick: ramp(t, K - 0.2, K) * (1 - ramp(t, K + 0.03, K + 0.3)), up: high * air, step: t * 11, amount: 0.5 * (1 - Math.max(dip, lean, land)) * (1 - ramp(t, K + 0.8, K + 1)) * ramp(t, 0.1, 0.4), arms: 0.35 + 0.8 * lean })
    },
  }
}
/** A black felt hat with a red band. The brim is at y 0. */
export function hat(kit: Kit, p: T.Object3D, band: Paint = '#c23a2c', felt: Paint = '#20222b') {
  const g = kit.live(p); kit.disk(g, felt, 0.145, 0.022, 0, 0, 0, 0.14, 18); kit.lathe(g, felt, [[0.092, 0], [0.085, 0.1], [0.07, 0.125], [0, 0.115]], 0, 0.01, 0, 16); kit.disk(g, band, 0.094, 0.032, 0, 0.022, 0, 0.0915, 16)
  return g
}
/** A girl in the costume of the valley, on a chair, with a stick. The hat goes on the end: at `tip`. Faces +z. */
export function hatGirl(kit: Kit, p: T.Object3D, paint: (c: string) => Paint = (c) => c) {
  const g = kit.live(p), wood = paint('#9a6a3e')
  for (const x of [-0.09, 0.09]) for (const z of [-0.09, 0.09]) kit.box(g, wood, 0.03, z < 0 ? 0.56 : 0.28, 0.03, x, 0, z)
  kit.box(g, wood, 0.24, 0.03, 0.24, 0, 0.27, 0); kit.box(g, wood, 0.2, 0.07, 0.025, 0, 0.47, -0.09)
  const girl = kit.live(g, 0, 0.3, 0)
  kit.lathe(girl, paint('#23262f'), [[0, 0], [0.17, 0], [0.11, 0.22], [0.06, 0.32], [0, 0.33]], 0, 0.02, 0, 14); kit.disk(girl, paint('#c23a2c'), 0.172, 0.03, 0, 0.03, 0, 0.166, 14); kit.ball(girl, paint('#c23a2c'), 0.085, 0, 0.38, 0, 0.1, 0.07)
  kit.lathe(girl, paint('#f4efe2'), [[0.1, 0], [0.085, 0.24], [0, 0.26]], 0, 0.05, 0.075, 8).scale.z = 0.4
  kit.ball(girl, paint('#f0c09a'), 0.08, 0, 0.55, 0); kit.ball(girl, paint('#d9b05a'), 0.086, 0, 0.575, -0.02, 0.075); for (const s of [-1, 1]) { kit.ball(girl, paint('#241d2b'), 0.011, s * 0.03, 0.56, 0.075); kit.rod(girl, paint('#d9b05a'), [s * 0.07, 0.53, -0.02], [s * 0.09, 0.34, 0.03], 0.02) }
  const arm = kit.live(girl, 0.09, 0.44, 0); kit.rod(arm, paint('#f6f1e4'), [0, 0, 0], [0.02, 0.05, 0.16], 0.03); kit.ball(arm, paint('#f0c09a'), 0.032, 0.02, 0.055, 0.18)
  const other = kit.live(girl, -0.09, 0.44, 0); kit.rod(other, paint('#f6f1e4'), [0, 0, 0], [-0.07, -0.14, 0.05], 0.03)
  const stick = kit.live(arm, 0.02, 0.055, 0.18)
  return { g, girl, arm, stick, other }
}

// ---------- animals and other residents ----------
/** Stands on its hind legs, leaning back. Faces +z. */
export function bear(kit: Kit, p: T.Object3D) {
  const g = kit.live(p), fur = '#7a5233', dark = '#5f3f28', body = kit.live(g)
  kit.ball(body, fur, 0.24, 0, 0.42, 0, 0.34, 0.22); kit.ball(body, '#9a7048', 0.15, 0, 0.42, 0.1, 0.24, 0.13)
  for (const s of [-1, 1]) { kit.ball(body, fur, 0.11, s * 0.13, 0.13, 0.05, 0.14, 0.12); kit.ball(body, dark, 0.085, s * 0.14, 0.05, 0.13, 0.05, 0.12) }
  const head = kit.live(body, 0, 0.78, 0.03); kit.ball(head, fur, 0.16, 0, 0.06, 0, 0.15, 0.15); kit.ball(head, '#b98f62', 0.075, 0, 0.02, 0.14, 0.06, 0.09); kit.ball(head, '#1b1820', 0.03, 0, 0.045, 0.225, 0.022)
  for (const s of [-1, 1]) { kit.ball(head, fur, 0.055, s * 0.11, 0.18, -0.01); kit.ball(head, '#1b1820', 0.017, s * 0.055, 0.085, 0.135) }
  const arms = [-1, 1].map((s) => { const a = kit.live(body, s * 0.2, 0.6, 0.03); kit.ball(a, fur, 0.075, s * 0.03, -0.13, 0.03, 0.18, 0.08); kit.ball(a, dark, 0.065, s * 0.035, -0.29, 0.05); return a })
  return { g, body, head, arms }
}
/** A billy goat that walks along +x. */
export function goat(kit: Kit, p: T.Object3D, size: number, coat = '#f3efe6') {
  const g = kit.live(p), b = kit.live(g); g.scale.setScalar(size)
  kit.ball(b, coat, 0.19, 0, 0.27, 0, 0.12, 0.11); kit.ball(b, coat, 0.07, 0.17, 0.38, 0, 0.11, 0.06); kit.ball(b, coat, 0.085, 0.24, 0.47, 0, 0.055, 0.05); kit.cone(b, '#d8d0bf', 0.03, 0.12, 0.27, 0.33, 0, 6).rotation.x = Math.PI
  for (const s of [-1, 1]) { kit.tube(b, '#8a7458', [[0.19, 0.52, s * 0.03], [0.14, 0.64, s * 0.05], [0.04, 0.66, s * 0.07]], 0.018); kit.ball(b, '#1b1820', 0.012, 0.28, 0.49, s * 0.042); kit.ball(b, coat, 0.035, 0.18, 0.49, s * 0.075, 0.015, 0.03) }
  kit.ball(b, coat, 0.04, -0.2, 0.34, 0, 0.05)
  const legs = [[0.11, -1], [0.11, 1], [-0.12, 1], [-0.12, -1]].map(([x, s]) => { const l = kit.live(b, x, 0.2, s * 0.055); kit.rod(l, coat, [0, 0, 0], [0, -0.16, 0], 0.022); kit.ball(l, '#3b332c', 0.024, 0, -0.18, 0); return l })
  return { g, b, trot(k: number) { legs.forEach((l, i) => (l.rotation.z = 0.6 * Math.sin(k + (i % 2) * Math.PI))); b.position.y = 0.03 * Math.abs(Math.sin(k)) } }
}
/** Kittelsen’s kind: a nose, moss, and two pale eyes that open. Faces +z. */
export function mossTroll(kit: Kit, p: T.Object3D, skin = '#7d6a4e') {
  const g = kit.live(p), head = kit.live(g, 0, 0.3, 0)
  kit.ball(g, '#5f5138', 0.3, 0, 0.12, 0, 0.26, 0.26); for (const [x, z] of [[-0.24, 0.16], [0.24, 0.16], [0.3, -0.06], [-0.3, -0.06]]) kit.ball(g, '#54472f', 0.11, x, 0.02, z, 0.06, 0.14)
  kit.ball(head, skin, 0.26, 0, 0.14, 0, 0.24, 0.23); kit.ball(head, '#64793f', 0.27, 0, 0.26, -0.03, 0.15, 0.23); kit.ball(head, '#8a7656', 0.085, 0, 0.1, 0.25, 0.07, 0.17); kit.ball(head, '#95805e', 0.08, 0, 0.07, 0.39, 0.07, 0.07)
  for (const [x, z, h] of [[-0.12, 0.02, 0.26], [0.09, -0.06, 0.34], [0.17, 0.04, 0.2]]) { const t = kit.spruce(head, x, z, h, 0.36); t.rotation.z = -x }
  for (const s of [-1, 1]) kit.ball(head, skin, 0.09, s * 0.27, 0.14, 0, 0.1, 0.035)
  const lids = [-1, 1].map((s) => { kit.ball(head, '#fff3c4', 0.055, s * 0.105, 0.2, 0.185); kit.ball(head, '#1b1820', 0.024, s * 0.1, 0.2, 0.235); const l = kit.live(head, s * 0.105, 0.2, 0.185); kit.ball(l, '#6b5a3f', 0.062, 0, 0.004, 0.006); return l })
  const mouth = kit.live(head, 0, -0.03, 0.2); kit.ball(mouth, '#2a1518', 0.11, 0, 0, 0, 0.05, 0.05); kit.box(mouth, '#fff3d8', 0.03, 0.05, 0.02, 0.05, -0.03, 0.045)
  return { g, head, mouth, /** 1 is wide awake. */ wake(k: number) { lids.forEach((l) => { l.rotation.x = -1.9 * k; l.position.z = 0.185 - 0.03 * k }) } }
}

// ---------- trains ----------
/** A row of carriages, each at its own place on the track. All face +x. */
export function express(kit: Kit, p: T.Object3D, n = 3) {
  return Array.from({ length: n }, (_, i) => {
    const g = kit.live(p), size = { len: 0.54, h: 0.17, w: 0.15 }
    return i ? vehicles.railcar(kit, g, 'bergen', size) : vehicles.engine(kit, g, 'bergen', size)
  })
}
export function steamTrain(kit: Kit, p: T.Object3D) {
  const loco = kit.live(p); kit.box(loco, '#22262e', 0.46, 0.05, 0.16, 0, 0.05, 0); const boiler = kit.disk(loco, '#2d4a3c', 0.075, 0.3, 0.2, 0.17, 0, 0.075, 14); boiler.rotation.z = Math.PI / 2; kit.box(loco, '#2d4a3c', 0.15, 0.2, 0.17, -0.15, 0.08, 0); kit.box(loco, '#1b1e25', 0.19, 0.02, 0.2, -0.15, 0.28, 0)
  kit.disk(loco, '#1b1e25', 0.028, 0.12, 0.14, 0.23, 0, 0.04, 10); kit.ball(loco, '#e2b04a', 0.035, 0.02, 0.255, 0); kit.disk(loco, '#e2b04a', 0.076, 0.012, 0.21, 0.17, 0, 0.076, 14).rotation.z = Math.PI / 2; kit.box(loco, '#c8372d', 0.03, 0.05, 0.18, 0.24, 0.05, 0); kit.box(loco, kit.window, 0.08, 0.07, 0.175, -0.15, 0.17, 0)
  for (const x of [-0.12, 0.02, 0.15]) for (const s of [-1, 1]) kit.disk(loco, '#c8372d', 0.05, 0.02, x, 0.05, s * 0.085 - 0.01, 0.05, 12).rotation.x = Math.PI / 2
  const cars = ['#8a4a2c', '#9c5a34'].map((c) => { const g = kit.live(p); kit.box(g, c, 0.44, 0.16, 0.16, 0, 0.07, 0); kit.box(g, '#4a4238', 0.48, 0.03, 0.19, 0, 0.23, 0); kit.box(g, kit.window, 0.37, 0.055, 0.166, 0, 0.13, 0); return g })
  return [loco, ...cars]
}
/** A loco with a wheel of knives in front. Faces +x; the wheel turns around x. */
export function plough(kit: Kit, p: T.Object3D) {
  const g = kit.live(p); kit.box(g, '#d9a53a', 0.5, 0.2, 0.17, -0.06, 0.05, 0); kit.box(g, '#7a5a22', 0.52, 0.03, 0.19, -0.06, 0.25, 0); kit.box(g, kit.window, 0.36, 0.06, 0.178, -0.1, 0.16, 0); kit.box(g, '#b5312a', 0.05, 0.3, 0.3, 0.2, 0, 0)
  const wheel = kit.live(g, 0.24, 0.16, 0); kit.disk(wheel, '#39404e', 0.13, 0.03, 0.01, 0, 0, 0.13, 16).rotation.z = Math.PI / 2; for (let i = 0; i < 8; i++) { const b = kit.group(wheel); b.rotation.x = (i / 8) * TAU; kit.box(b, '#dfe4ea', 0.03, 0.12, 0.03, 0.03, 0.01, 0).rotation.y = 0.6 }
  return { g, wheel }
}

// ---------- buildings ----------
/** The church in Uvdal, seen from its west door at +z. The front swings open. */
export function uvdal(kit: Kit, p: T.Object3D) {
  const wood = '#6b4630', dark = '#4c3324', shingle = '#574034'
  const roof = (g: T.Object3D, w: number, h: number, up: number, d: number, x: number, z: number, turn = 0) => { const r = kit.group(g, x, 0, z), s = Math.atan2(up, w / 2), len = Math.hypot(w / 2, up) + 0.07; r.rotation.y = turn; for (const k of [-1, 1]) { const b = kit.box(r, shingle, len, 0.045, d + 0.1, (k * w) / 4 + k * 0.02, h + up / 2 - 0.01, 0); b.rotation.z = -k * s } }
  kit.cut(p, wood, [[-0.3, 0], [0.3, 0], [0.3, 0.42], [0, 0.84], [-0.3, 0.42]], 0.02, 0, 0, -0.5); for (const s of [-1, 1]) kit.box(p, wood, 0.03, 0.42, 1, s * 0.3, 0, 0) // an empty nave
  roof(p, 0.62, 0.42, 0.43, 1, 0, 0)
  for (const s of [-1, 1]) { const a = kit.group(p, s * 0.42, 0, -0.16); a.rotation.y = Math.PI / 2; kit.cut(a, wood, [[-0.2, 0], [0.2, 0], [0.2, 0.36], [0, 0.64], [-0.2, 0.36]], 0.34); roof(a, 0.42, 0.36, 0.28, 0.34, 0, 0); kit.box(a, kit.window, 0.1, 0.12, 0.35, 0, 0.17, 0) }
  kit.box(p, wood, 0.42, 0.36, 0.36, 0, 0, -0.66); roof(p, 0.44, 0.36, 0.3, 0.36, 0, -0.68)
  kit.box(p, wood, 0.2, 0.3, 0.2, 0, 0.74, 0.02); kit.box(p, dark, 0.24, 0.03, 0.24, 0, 1.03, 0.02); kit.cone(p, shingle, 0.17, 0.5, 0, 1.05, 0.02, 4).rotation.y = Math.PI / 4; kit.rod(p, '#2b2430', [0, 1.5, 0.02], [0, 1.68, 0.02], 0.01); kit.box(p, '#2b2430', 0.09, 0.015, 0.015, 0, 1.61, 0.02)
  // Inside: a blue wall, an orange-red ceiling, and vines on everything.
  const inn = kit.group(p, 0, 0, -0.44), lit = (c: string) => kit.lit(c)
  kit.cut(inn, lit('#2f5f73'), [[-0.28, 0], [0.28, 0], [0.28, 0.42], [0, 0.8], [-0.28, 0.42]], 0.02); for (const s of [-1, 1]) { kit.box(inn, lit('#3a6d80'), 0.012, 0.42, 0.9, s * 0.277, 0, 0.45); const c = kit.box(inn, lit('#c8492e'), 0.49, 0.012, 0.9, s * 0.145, 0.61, 0.45); c.rotation.z = -s * 0.94 }
  kit.box(inn, lit('#a8744a'), 0.56, 0.02, 0.92, 0, 0, 0.45); kit.box(inn, lit('#d9a53a'), 0.2, 0.2, 0.08, 0, 0.02, 0.05); kit.box(inn, lit('#f4e7c4'), 0.14, 0.24, 0.02, 0, 0.24, 0.04)
  const vine = (g: T.Object3D, c: string, pts: [number, number][], w: number, x: number, y: number, z: number, side = 0) => { const m = kit.mesh(g, pull(pts, w), new T.MeshBasicMaterial({ color: c, side: T.DoubleSide }), x, y, z); m.rotation.y = side; return m }
  for (const s of [-1, 1]) for (const [c, x, y, w] of [['#f4e7c4', 0.17, 0.1, 0.05], ['#e8b84a', 0.2, 0.26, 0.04], ['#d95a3a', 0.12, 0.42, 0.04]] as const) vine(inn, c, [[0, 0], [s * 0.07, 0.05], [s * 0.05, 0.13], [-s * 0.02, 0.12], [0, 0.07]], w, s * x - s * 0.04, y, 0.016)
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) vine(inn, ['#f4e7c4', '#e8b84a', '#d95a3a', '#f4e7c4'][i], [[-0.08, 0], [0, 0.1], [0.08, 0.05], [0.04, 0]], 0.05, s * 0.268, 0.08 + 0.12 * (i % 2), 0.2 + i * 0.17, -s * Math.PI / 2)
  // The front, in two halves with half a gable each.
  const doors = [-1, 1].map((s) => { const d = kit.live(p, s * 0.3, 0, 0.5); kit.cut(d, wood, [[0, 0], [-s * 0.3, 0], [-s * 0.3, 0.84], [0, 0.42]], 0.03); for (let i = 1; i < 5; i++) kit.box(d, dark, 0.012, 0.38, 0.036, -s * i * 0.06, 0, 0); kit.box(d, '#8a5c3c', 0.075, 0.26, 0.045, -s * 0.255, 0, 0.003); return d })
  // What grows out of the door.
  const vines = [[-1, '#c8492e', 0.12, 0.55], [1, '#2f7f93', 0.12, 0.6], [-1, '#e8b84a', 0.3, 0.42], [1, '#d95a3a', 0.32, 0.46], [-1, '#3f7f4e', 0.02, 0.36], [1, '#3f7f4e', 0.02, 0.4]].map(([s, c, y, k]) => { const g = kit.live(p, 0, y as number, 0.52), m = s as number, q = k as number; vine(g, c as string, [[0, 0], [m * 0.6 * q, 0.35 * q], [m * 1.35 * q, 0.5 * q], [m * 1.7 * q, 1.1 * q], [m * 1.2 * q, 1.35 * q], [m * 1.0 * q, 0.98 * q], [m * 1.3 * q, 0.9 * q]], 0.13 * q + 0.05, 0, 0, 0); kit.ball(g, kit.lit(c as string), 0.05, m * 1.24 * q, 1.03 * q, 0.02, 0.05, 0.02); kit.ball(g, kit.lit('#f4e7c4'), 0.022, m * 1.24 * q, 1.03 * q, 0.04, 0.022, 0.012); return g })
  return { doors, vines }
}
/** The villa on its island: ochre, with gables, balconies and a tall tower. Front at +z. */
export function fridheim(kit: Kit, p: T.Object3D) {
  const wall = '#dba552', trim = '#7a3b2c', slate = '#4f5a68'
  kit.block(p, wall, 0.8, 0.62, 0.52, 0, 0, { floors: 2, trim, roof: slate })
  for (const [x, w] of [[-0.12, 0.36], [0.27, 0.28]]) { const g = kit.group(p, x, 0.6, 0.02); kit.cut(g, wall, [[-w / 2, 0], [w / 2, 0], [0, w * 1.05]], 0.56); for (const s of [-1, 1]) { const r = kit.box(g, slate, w * 1.24, 0.04, 0.68, (s * w) / 4 + s * 0.015, w * 0.52, 0); r.rotation.z = -s * 1.12 } kit.box(g, kit.window, w * 0.26, w * 0.3, 0.6, 0, w * 0.16, 0); kit.rod(g, trim, [0, w * 1.0, 0.3], [0, w * 1.45, 0.3], 0.012); kit.rod(g, trim, [-0.05, w * 1.2, 0.3], [0.05, w * 1.2, 0.3], 0.01) }
  const r = kit.box(p, slate, 0.84, 0.05, 0.42, 0, 0.7, -0.14); r.rotation.x = -0.5
  kit.block(p, wall, 0.27, 1.12, 0.27, -0.46, 0.2, { floors: 4, trim, roof: slate, bays: 1 }); kit.box(p, trim, 0.34, 0.04, 0.34, -0.46, 1.1, 0.2); kit.cone(p, slate, 0.24, 0.56, -0.46, 1.13, 0.2, 4).rotation.y = Math.PI / 4; kit.rod(p, trim, [-0.46, 1.65, 0.2], [-0.46, 1.85, 0.2], 0.012)
  for (const y of [0.02, 0.32]) { kit.box(p, '#f3e3bf', 0.5, 0.025, 0.14, 0.06, y + 0.26, 0.33); for (let i = 0; i < 5; i++) kit.box(p, trim, 0.02, 0.28, 0.02, -0.17 + i * 0.115, y, 0.39) }
}
/** One white cup that a tea set would be proud of. The painting is in `strokes`, hung around it. */
export function cup(kit: Kit, p: T.Object3D) {
  const g = kit.live(p), china = '#fbfbf8'; kit.lathe(g, china, [[0, 0], [0.24, 0.01], [0.42, 0.06], [0.44, 0.08], [0.25, 0.04], [0, 0.03]], 0, 0, 0, 28); kit.lathe(g, china, [[0.12, 0.04], [0.13, 0.08], [0.25, 0.2], [0.31, 0.38], [0.33, 0.5], [0.31, 0.5], [0.28, 0.36], [0.2, 0.2], [0, 0.16]], 0, 0, 0, 28)
  kit.tube(g, china, [[0.29, 0.42, 0], [0.44, 0.45, 0], [0.47, 0.32, 0], [0.38, 0.24, 0], [0.26, 0.22, 0]], 0.026); kit.disk(g, '#8a5a34', 0.27, 0.01, 0, 0.42, 0, 0.27, 24)
  const blue = new T.MeshStandardMaterial({ color: '#1c3fae', roughness: 0.4, side: T.DoubleSide }), strokes: T.Group[] = []
  for (let i = 0; i < 9; i++) {
    const s = kit.live(g), a = -1.35 + (i / 8) * 2.7; s.rotation.y = a; const f = kit.group(s, 0, 0.3, 0.298); f.rotation.x = 0.25
    if (i % 2) { for (let k = 0; k < 5; k++) { const b = (k / 5) * TAU; kit.ball(f, blue, 0.026, Math.cos(b) * 0.04, Math.sin(b) * 0.04 + 0.03, 0.004, 0.026, 0.006) } kit.ball(f, '#fbfbf8', 0.014, 0, 0.03, 0.012, 0.014, 0.006) }
    else for (const m of [-1, 1]) kit.mesh(f, pull([[0, -0.1], [m * 0.05, -0.03], [m * 0.07, 0.06], [m * 0.02, 0.1], [m * 0.01, 0.05]], 0.034), blue, 0, 0, 0.012)
    strokes.push(s)
  }
  const rim = kit.live(g); for (const [r, y] of [[0.333, 0.49], [0.43, 0.075]]) kit.ring(rim, blue, r, 0.008, 0, y, 0).rotation.x = Math.PI / 2
  return { g, strokes, rim }
}
/** The ski flying hill. The jumper starts at -x, up on the mountain, and lands towards +x. `way(k)` is where the snow is, from the bar to the outrun. */
export function flyingHill(kit: Kit, p: T.Object3D) {
  const up: [number, number][] = [[-1.9, 2.35], [-1.6, 1.95], [-1.25, 1.52], [-0.95, 1.26], [-0.72, 1.17]], down: [number, number][] = [[-0.7, 1.05], [-0.45, 0.98], [-0.05, 0.76], [0.45, 0.44], [0.95, 0.18], [1.35, 0.07], [2, 0.04]]
  const mound = (o: [number, number][], w: number, c: string, low: number) => kit.cut(p, c, [...o, [o[o.length - 1][0], low], [o[0][0], low]], w)
  // The snow ends a little inside the hill, and the track a little outside its girder: two ends in the same plane flicker.
  mound(down.map(([x, y], i) => [x + (i ? (i === down.length - 1 ? 0.015 : 0) : -0.015), y - 0.04]), 0.95, '#5d8049', -0.4); mound(down, 0.52, '#f6fafc', -0.35)
  for (const [x, y] of up.slice(0, -1)) for (const s of [-1, 1]) kit.rod(p, '#8d9097', [x, -0.2, s * 0.13], [x, y - 0.05, s * 0.1], 0.02)
  kit.cut(p, '#c9ccd2', [...up.map(([x, y]): [number, number] => [x, y - 0.03]), ...up.map(([x, y]): [number, number] => [x, y - 0.14]).reverse()], 0.3); const snow = up.map(([x, y], i): [number, number] => [i === up.length - 1 ? x + 0.01 : x, y]); kit.cut(p, '#f6fafc', [...snow, ...snow.map(([x, y]): [number, number] => [x, y - 0.05]).reverse()], 0.2)
  kit.box(p, '#e9e4da', 0.26, 0.3, 0.34, -1.98, 2.18, 0); kit.box(p, '#c8372d', 0.3, 0.04, 0.38, -1.98, 2.48, 0); kit.block(p, '#e9e4da', 0.2, 1.15, 0.24, -0.35, 0.72, { floors: 5, y: -0.05 }); kit.box(p, '#8d9097', 0.12, 0.7, 0.12, -0.35, -0.3, 0.72)
  for (const [x, c] of [[0.35, '#c8372d'], [0.8, '#2f6fb0']] as const) { const [y] = [down.reduce((a, q, i) => (i && q[0] >= x && down[i - 1][0] < x ? lerp(down[i - 1][1], q[1], part(x, down[i - 1][0], q[0])) : a), 0)]; kit.box(p, c, 0.025, 0.012, 0.5, x, y, 0).rotation.z = -0.55 }
  return { up, down }
}
/** Lies on the air, skis in a V, nose first. Flies along +x. */
export function jumper(kit: Kit, p: T.Object3D) {
  const g = kit.live(p), b = kit.live(g); kit.ball(b, '#d8372d', 0.13, 0, 0.09, 0, 0.045, 0.05); kit.rod(b, '#2b2f3c', [-0.08, 0.08, 0], [-0.26, 0.02, 0], 0.035); kit.ball(b, '#ffd24a', 0.045, 0.16, 0.12, 0); for (const s of [-1, 1]) { kit.rod(b, '#d8372d', [0.06, 0.1, s * 0.05], [-0.1, 0.08, s * 0.1], 0.018); const k = kit.live(g, -0.24, 0, s * 0.02); k.rotation.y = -s * 0.24; kit.box(k, '#ffd24a', 0.52, 0.014, 0.04, 0.16, 0, 0) }
  return { g, b }
}
/** Water wheel that turns around z. Hub at 0. */
export function waterwheel(kit: Kit, p: T.Object3D, r = 0.4) {
  const g = kit.live(p); for (const z of [-0.07, 0.07]) kit.ring(g, '#8a5f3a', r, 0.025, 0, 0, z); for (let i = 0; i < 10; i++) { const s = kit.group(g); s.rotation.z = (i / 10) * TAU; kit.box(s, '#a5774a', 0.12, 0.02, 0.16, r, -0.01, 0); if (i % 2) kit.box(s, '#8a5f3a', 0.02, r, 0.02) }
  return g
}
/** A musician in a warm hat, wrapped up to the nose. */
export const warm = (kit: Kit, p: T.Object3D, coat: string, cap: string) => { const d = doll(kit, p, coat, { trousers: '#2f3a52' }); kit.ball(d, cap, 0.1, 0, 0.475, -0.01, 0.075); kit.ball(d, '#ffffff', 0.03, 0, 0.555, -0.01); kit.ring(d, cap, 0.075, 0.03, 0, 0.35, 0).rotation.x = Math.PI / 2; return d }

// ---------- on the way up Høgevarde ----------
/** A woman out for a walk, with a rucksack, and a bucket in her left hand. About 0.55 tall, faces +z. */
export function berryPicker(kit: Kit, p: T.Object3D) {
  const g = kit.live(p), body = kit.live(g, 0, 0.2, 0), coat = '#d8453a', skin = '#f0c09a', hair = '#7a4a2a'
  kit.lathe(body, coat, [[0, -0.05], [0.095, -0.05], [0.082, 0.06], [0.072, 0.13], [0, 0.16]], 0, 0, 0, 12)
  kit.ball(body, '#2f6f7f', 0.075, 0, 0.065, -0.095, 0.09, 0.05); kit.box(body, '#e9b23b', 0.1, 0.025, 0.03, 0, 0.135, -0.1)
  const head = kit.live(body, 0, 0.17, 0); kit.ball(head, skin, 0.082, 0, 0.06, 0); kit.ball(head, hair, 0.088, 0, 0.082, -0.022, 0.074); kit.ball(head, hair, 0.034, 0, 0.045, -0.11, 0.065); kit.disk(head, '#2f6f7f', 0.087, 0.026, 0, 0.09, -0.004, 0.083, 14)
  for (const s of [-1, 1]) kit.ball(head, '#241d2b', 0.011, s * 0.031, 0.062, 0.077)
  const legs = [-1, 1].map((s) => { const l = kit.live(g, s * 0.043, 0.2, 0); kit.rod(l, '#3b4660', [0, 0, 0], [0, -0.16, 0], 0.035); kit.box(l, '#6b4630', 0.06, 0.045, 0.1, 0, -0.2, 0.015); return l })
  const arm = (s: number) => { const a = kit.live(body, s * 0.085, 0.125, 0); kit.rod(a, coat, [0, 0, 0], [s * 0.02, -0.16, 0], 0.027); kit.ball(a, skin, 0.028, s * 0.02, -0.18, 0); return a }
  const right = arm(-1), left = arm(1), hand = kit.live(right, -0.02, -0.2, 0), bucket = kit.live(left, 0.02, -0.185, 0)
  for (const s of [-1, 1]) kit.rod(bucket, '#8d9097', [0, 0, 0], [s * 0.046, -0.06, 0], 0.005)
  kit.lathe(bucket, '#f4f1ea', [[0, 0], [0.038, 0], [0.05, 0.075], [0.044, 0.075], [0.036, 0.012], [0, 0.012]], 0, -0.135, 0, 14)
  const haul = kit.live(bucket, 0, -0.125, 0); for (let i = 0; i < 7; i++) kit.ball(haul, '#f59a23', 0.017, i ? Math.cos(i * 1.047) * 0.024 : 0, i ? 0.004 : 0.012, i ? Math.sin(i * 1.047) * 0.024 : 0)
  const held = kit.live(hand); kit.ball(held, '#f59a23', 0.026)
  return {
    g, head, hand, held, haul,
    /** `step` and `stride` move the feet, `bend` takes her down to the ground, `drop` moves her hand to the bucket, `eat` to her mouth, and `cheer` up in the air. */
    pose({ step = 0, stride = 0, bend = 0, drop = 0, eat = 0, cheer = 0 }) {
      const s = Math.sin(step) * stride; legs[0].rotation.x = -0.6 * s; legs[1].rotation.x = 0.6 * s
      body.rotation.x = 1.25 * bend + 0.08 * stride; body.position.y = 0.2 + 0.012 * stride * Math.abs(Math.cos(step))
      right.rotation.set(0.5 * s - 1.25 * bend - 0.95 * drop - 2.3 * eat - 2.9 * cheer, 0, 0.75 * drop + 0.4 * eat)
      left.rotation.x = -0.25 - 0.75 * Math.max(bend, drop); bucket.rotation.x = -left.rotation.x - body.rotation.x
    },
  }
}

// ---------- a house in Lier ----------
/** An American football referee, fast asleep: striped shirt, white trousers, cap, whistle, and closed eyes. Stands and faces +z like kit.person; lay him down. */
export function referee(kit: Kit, p: T.Object3D, cap: string, hair: string) {
  const m = kit.person(p, 0, 0, 0, { coat: '#ffffff', trousers: '#f4f4f2', hair }), ink = '#15171f', skin = '#f0c09a'
  const at = (a: number, r: number, y: number): [number, number, number] => [Math.sin(a) * r, y, Math.cos(a) * r]
  for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; kit.rod(m.g, ink, at(a, 0.101, 0.145), at(a, 0.097, 0.23), 0.012); kit.rod(m.g, ink, at(a, 0.097, 0.23), at(a, 0.066, 0.335), 0.012) }
  for (const [arm, s] of [[m.armL, -1], [m.armR, 1]] as const) { for (const k of [0.15, 0.5, 0.85]) kit.ball(arm, ink, 0.031, s * 0.025 * k, -0.13 * k, 0, 0.011); arm.rotation.set(-0.35, 0, -s * 0.5) } // hands on the stomach
  for (const s of [-1, 1]) { kit.ball(m.head, skin, 0.018, s * 0.032, 0.07, 0.076); kit.rod(m.head, ink, [s * 0.018, 0.064, 0.094], [s * 0.046, 0.064, 0.087], 0.004) }
  kit.ball(m.head, cap, 0.093, 0, 0.105, -0.012, 0.074); kit.ball(m.head, cap, 0.062, 0, 0.115, 0.075, 0.012, 0.05); for (const a of [-0.6, 0, 0.6]) kit.rod(m.head, cap === ink || cap === '#23262f' ? '#ffffff' : '#c9ccd2', [Math.sin(a) * 0.08, 0.13, Math.cos(a) * 0.08 - 0.012], [0, 0.18, -0.012], 0.004)
  kit.rod(m.g, ink, [-0.03, 0.33, 0.07], [0, 0.26, 0.1], 0.005); kit.rod(m.g, ink, [0.03, 0.33, 0.07], [0, 0.26, 0.1], 0.005); kit.ball(m.g, '#e2b04a', 0.014, 0, 0.25, 0.108)
  return m
}
/** A woman with a dog on a lead, 0.21 tall, walking towards +z. `move` takes the time, how far they have come, how briskly she walks, and how busy the dog is with a smell. With `drag` it hangs behind and digs its paws in, and `tug` is how hard she is pulling just now. */
export function dogWalker(kit: Kit, p: T.Object3D) {
  const all = kit.live(p), size = 0.42, inner = kit.live(all), her = kit.person(inner, 0, 0, 0, { coat: '#c2477a', trousers: '#2f3a52', hair: '#8a5a30' }); inner.scale.setScalar(size)
  kit.ball(her.head, '#8a5a30', 0.05, 0, 0.02, -0.075, 0.1, 0.04); for (const s of [-1, 1]) kit.ball(her.head, '#8a5a30', 0.026, s * 0.076, 0.03, -0.02, 0.075, 0.035)
  const fur = '#dfc49c', dog = kit.live(inner, -0.1, 0, 0.2), nose = kit.live(dog, 0, 0.17, 0.09), wag = kit.live(dog, 0, 0.15, -0.1)
  kit.ball(dog, fur, 0.055, 0, 0.135, 0, 0.052, 0.115); kit.ball(dog, fur, 0.04, 0, 0.125, 0.075, 0.045, 0.042); kit.ring(dog, '#d8322c', 0.04, 0.009, 0, 0.16, 0.085).rotation.x = 0.7
  kit.ball(nose, fur, 0.045, 0, 0.035, 0.02); kit.ball(nose, fur, 0.025, 0, 0.02, 0.06, 0.02, 0.032); kit.ball(nose, '#15171f', 0.01, 0, 0.028, 0.092); for (const s of [-1, 1]) { kit.ball(nose, fur, 0.016, s * 0.042, 0.04, 0.01, 0.034, 0.02); kit.ball(nose, '#15171f', 0.007, s * 0.02, 0.05, 0.06) }
  kit.rod(wag, fur, [0, 0, 0], [0, 0.07, -0.05], 0.014); kit.ball(wag, fur, 0.018, 0, 0.075, -0.053)
  const paws = [0, 1].map((i) => { const g = kit.live(dog); for (const [s, z] of [[-1, 0.07], [1, -0.07]]) { const x = (i ? -s : s) * 0.03; kit.rod(g, fur, [x, 0.12, z], [x, 0.03, z], 0.015); kit.ball(g, fur, 0.017, x, 0.017, z) } return g })
  const lead = kit.live(inner), hand = new T.Vector3(), aim = new T.Vector3(); kit.rod(lead, '#d8322c', [0, 0, 0], [0, 0, 1], 0.007);
  return { all, move(t: number, far: number, going: number, sniff: number, drag: number, tug: number) {
    const beat = far * 32, pull = drag * tug, passing = Math.sin(Math.PI * drag), trot = Math.max(going * (1 - drag), passing), feet = beat * 1.5 + drag * 16
    her.walk(beat, 0.5 * going); her.g.rotation.x = 0.1 * drag + 0.16 * pull; her.armL.rotation.set(lerp(-0.78, 0.95, drag), 0, 0); her.head.rotation.set(0.25 * sniff, -0.4 * sniff - 1.1 * pull, 0) // she looks back at it
    // Behind her it leans back on stiff legs and shakes its head. In front it trots.
    dog.position.set(-0.1 - 0.05 * passing - 0.015 * Math.sin(far * 6) * (1 - drag), 0.012 * Math.abs(Math.sin(feet)) * trot, lerp(0.2 + 0.03 * Math.sin(far * 4), -0.36 - 0.03 * (1 - tug), drag)); dog.rotation.set(-0.2 * drag - 0.08 * pull, -0.5 * sniff + 0.1 * pull * Math.sin(t * 9), 0)
    paws.forEach((g, i) => { g.position.z = (i ? -1 : 1) * 0.028 * Math.sin(feet) * trot + 0.03 * drag }); wag.rotation.set(-1.7 * drag, 0, 0.6 * Math.sin(t * (9 + 5 * sniff)) * (1 - drag))
    nose.rotation.set(sniff * (1 + 0.12 * Math.sin(t * 14)) + 0.15 * drag, 0.35 * pull * Math.sin(t * 11), 0); nose.position.y = 0.17 - 0.07 * sniff
    // The lead goes from her hand to the collar, wherever they are.
    for (const o of [her.armL, her.g, dog]) o.updateMatrix(); hand.set(-0.028, -0.145, 0).applyMatrix4(her.armL.matrix).applyMatrix4(her.g.matrix); aim.set(0, 0.17, 0.08).applyMatrix4(dog.matrix)
    lead.position.copy(hand); lead.scale.z = aim.distanceTo(hand); lead.rotation.set(-Math.asin((aim.y - hand.y) / lead.scale.z), Math.atan2(aim.x - hand.x, aim.z - hand.z), 0, 'YXZ')
  } }
}
