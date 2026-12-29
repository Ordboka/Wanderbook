// The larger models of the Innlandet map. People come from Møre & Romsdal, where they are made in one piece.
import * as T from 'three'
import { TAU, hold, lerp, part, ramp } from '@/engine/ease'
import type { Kit, Paint } from '@/engine/kit'

export interface ElkLook { coat?: Paint; dark?: Paint; leg?: Paint; antler?: Paint; bull?: boolean; size?: number }
/** An elk, called a moose on the other side of the ocean. About 1.1 tall, faces +x. Turn `head.rotation.z` to let it eat. */
export function elk(kit: Kit, p: T.Object3D, { coat = '#5f4535', dark = '#4a3529', leg = '#b9a894', antler = '#d9c3a0', bull = true, size = 1 }: ElkLook = {}) {
  const g = kit.live(p), eye = '#1d1820'
  g.scale.setScalar(size)
  const body = kit.live(g, 0, 0.62, 0)
  kit.ball(body, coat, 0.31, -0.06, 0.02, 0, 0.17, 0.15); kit.ball(body, coat, 0.2, 0.15, 0.1, 0, 0.2, 0.135); kit.ball(body, dark, 0.16, -0.28, 0.0, 0, 0.15, 0.125); kit.ball(body, dark, 0.03, -0.42, 0.04, 0, 0.05, 0.03)
  const legs = [[0.2, 0.075], [0.2, -0.075], [-0.27, 0.075], [-0.27, -0.075]].map(([x, z]) => {
    const l = kit.live(g, x, 0.6, z)
    kit.rod(l, dark, [0, 0.04, 0], [x > 0 ? 0 : -0.03, -0.26, 0], 0.048); kit.rod(l, leg, [x > 0 ? 0 : -0.03, -0.24, 0], [0, -0.57, 0], 0.027); kit.box(l, eye, 0.075, 0.045, 0.055, 0.012, -0.6, 0)
    return l
  })
  const head = kit.live(g, 0.31, 0.78, 0)
  kit.rod(head, coat, [-0.08, -0.03, 0], [0.1, 0.1, 0], 0.095)
  kit.ball(head, coat, 0.1, 0.13, 0.13, 0, 0.09, 0.075); kit.ball(head, coat, 0.12, 0.25, 0.08, 0, 0.066, 0.056); kit.ball(head, dark, 0.075, 0.345, 0.035, 0, 0.07, 0.056)
  kit.ball(head, dark, 0.03, 0.1, -0.03, 0, 0.09, 0.022)
  for (const s of [-1, 1]) {
    kit.ball(head, eye, 0.014, 0.19, 0.145, s * 0.066); kit.ball(head, dark, 0.05, 0.05, 0.2, s * 0.09, 0.03, 0.02)
    kit.ball(head, eye, 0.012, 0.4, 0.05, s * 0.03)
  }
  const antlers = kit.live(head, 0.09, 0.2, 0)
  if (bull) for (const s of [-1, 1]) {
    // The palm of a shovel with fingers, seen best from the front.
    const a = kit.group(antlers, 0, 0, s * 0.05); a.rotation.set(s * 0.45, s > 0 ? 0.35 : -0.35, 0)
    kit.rod(a, antler, [0, -0.02, 0], [0, 0.04, s * 0.14], 0.022)
    const palm = kit.group(a, 0, 0.03, s * 0.12); palm.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2
    kit.cut(palm, antler, [[0, -0.02], [0.12, -0.03], [0.2, 0.02], [0.33, 0.03], [0.27, 0.09], [0.36, 0.16], [0.25, 0.17], [0.28, 0.28], [0.18, 0.21], [0.15, 0.32], [0.09, 0.2], [0.03, 0.26], [0.02, 0.1]], 0.03)
  }
  return { g, body, head, legs, antlers, /** Feed it something that grows as it moves. */ walk(k: number, amount = 0.5) { legs.forEach((l, i) => (l.rotation.z = Math.sin(k + (i === 0 || i === 3 ? 0 : Math.PI)) * amount)); body.position.y = 0.62 + Math.abs(Math.sin(k)) * 0.02 * (amount * 2) } }
}

/** A forest giant with an axe. Faces +z, about 2 tall. */
export function jutul(kit: Kit, p: T.Object3D, { coat = '#6b7a5a', beard = '#c9c4b4', size = 1 } = {}) {
  const g = kit.live(p), skin = '#a9927c'
  g.scale.setScalar(size)
  for (const s of [-1, 1]) { kit.disk(g, '#4d4238', 0.17, 0.5, s * 0.2, 0, 0, 0.19, 9); kit.ball(g, '#3f362f', 0.2, s * 0.21, 0.06, 0.09, 0.1, 0.26) }
  kit.lathe(g, coat, [[0, 0], [0.42, 0], [0.5, 0.22], [0.4, 0.62], [0.2, 0.8], [0, 0.82]], 0, 0.45, 0, 10); kit.ring(g, '#3b2f28', 0.47, 0.035, 0, 0.72, 0).rotation.x = Math.PI / 2
  const head = kit.live(g, 0, 1.3, 0.05)
  kit.ball(head, skin, 0.29, 0, 0.17, 0, 0.28, 0.26); kit.ball(head, skin, 0.1, 0, 0.14, 0.29, 0.085, 0.13); kit.ball(head, beard, 0.27, 0, -0.02, 0.1, 0.24, 0.2); kit.cone(head, beard, 0.2, 0.42, 0, -0.1, 0.16, 8).rotation.x = Math.PI - 0.12
  for (const s of [-1, 1]) { kit.ball(head, '#fff6d8', 0.05, s * 0.115, 0.24, 0.225); kit.ball(head, '#1d1820', 0.026, s * 0.115, 0.235, 0.268); kit.ball(head, beard, 0.09, s * 0.12, 0.32, 0.22, 0.03, 0.05); kit.ball(head, skin, 0.09, s * 0.3, 0.17, 0, 0.13, 0.05) }
  for (const [x, z, h, r] of [[0, 0, 0.42, 0.2], [0.17, -0.05, 0.3, 0.16], [-0.17, -0.02, 0.34, 0.16], [0.03, -0.2, 0.3, 0.17]]) kit.cone(head, '#3f6a48', r, h, x, 0.34, z, 6)
  const arm = (s: number) => { const a = kit.live(g, s * 0.36, 1.12, 0.05); kit.rod(a, coat, [0, 0, 0], [s * 0.1, -0.5, 0.02], 0.13); kit.ball(a, skin, 0.14, s * 0.11, -0.58, 0.03); return a }
  const armL = arm(-1), armR = arm(1), axe = kit.live(armR, 0.11, -0.58, 0.05)
  kit.rod(axe, '#7a5a3c', [0, 0, -0.28], [0, 0, 0.72], 0.04); kit.cut(axe, '#c3ccd4', [[0.0, -0.05], [0.09, -0.2], [0.24, -0.24], [0.24, 0.24], [0.09, 0.2], [0, 0.05]], 0.05, 0, 0, 0).rotation.set(-Math.PI / 2, Math.PI / 2, 0)
  axe.children[axe.children.length - 1].position.set(0, -0.02, 0.62)
  return { g, head, armL, armR, axe }
}

/** One of the two sister churches: white stone, a steep roof, a tower in the middle. Faces west (-x), about `long` long. */
export function church(kit: Kit, p: T.Object3D, x: number, z: number, long: number, tower: number) {
  const g = kit.group(p, x, 0, z), wall = '#e9e2d2', roof = '#5b5550', w = long * 0.42
  const nave = kit.group(g, -long * 0.18, 0, 0); nave.rotation.y = Math.PI / 2
  kit.house(nave, wall, 0, 0, { w, d: long * 0.62, h: w * 0.75, roof, pitch: 0.62, chimney: false, door: false, trim: '#cfc6b3' })
  const choir = kit.group(g, long * 0.3, 0, 0); choir.rotation.y = Math.PI / 2
  kit.house(choir, wall, 0, 0, { w: w * 0.78, d: long * 0.38, h: w * 0.55, roof, pitch: 0.6, chimney: false, door: false, trim: '#cfc6b3' })
  kit.box(g, wall, w * 0.62, tower, w * 0.62, long * 0.06, 0, 0); const cap = kit.cone(g, roof, w * 0.52, w * 0.62, long * 0.06, tower, 0, 4); cap.rotation.y = Math.PI / 4
  for (const s of [-1, 1]) kit.box(g, kit.window, w * 0.14, w * 0.2, 0.02, long * 0.06, tower - w * 0.3, s * w * 0.315)
  kit.rod(g, '#d9a83e', [long * 0.06, tower + w * 0.6, 0], [long * 0.06, tower + w * 0.9, 0], 0.014); kit.rod(g, '#d9a83e', [long * 0.06 - 0.05, tower + w * 0.78, 0], [long * 0.06 + 0.05, tower + w * 0.78, 0], 0.012)
  const door = kit.live(g, -long * 0.5, 0, w * 0.13); kit.box(door, '#6a4630', 0.035, w * 0.48, w * 0.26, 0, 0, -w * 0.13)
  return { g, door, mouth: x - long * 0.5 }
}

/** The racing car from the film: long, copper-red and with more pipes than it needs. Faces +x. */
export function racer(kit: Kit, p: T.Object3D) {
  const g = kit.live(p), car = kit.live(g), red = '#c8402c', brass = '#e0a93e', dark = '#2b2a31'
  const hull = kit.lathe(car, red, [[0, -0.62], [0.09, -0.6], [0.17, -0.42], [0.2, -0.1], [0.19, 0.3], [0.14, 0.52], [0, 0.54]], 0, 0.27, 0, 14); hull.rotation.z = -Math.PI / 2; hull.scale.z = 1.15
  kit.cone(car, brass, 0.13, 0.17, 0.5, 0.27, 0, 14).rotation.z = -Math.PI / 2; kit.ring(car, brass, 0.145, 0.022, 0.5, 0.27, 0).rotation.y = Math.PI / 2
  kit.cut(car, red, [[-0.62, 0.3], [-0.72, 0.66], [-0.5, 0.62], [-0.3, 0.36]], 0.04); kit.disk(car, '#fff6df', 0.1, 0.012, -0.05, 0.46, 0)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) kit.tube(car, brass, [[0.34 - i * 0.1, 0.33, s * 0.15], [0.31 - i * 0.1, 0.38, s * 0.24], [0.2 - i * 0.1, 0.33, s * 0.27]], 0.022)
    kit.rod(car, brass, [0.22, 0.32, s * 0.27], [-0.62, 0.32, s * 0.27], 0.034); kit.ball(car, kit.glow('#fff2b8', '#fff7dd'), 0.055, 0.36, 0.42, s * 0.13)
  }
  const wheels = [[0.36, 0.17], [-0.38, 0.21]].flatMap(([x, r]) => [-1, 1].map((s) => { const w = kit.live(car, x, r, s * 0.33); const t = kit.ring(w, dark, r * 0.72, r * 0.3, 0, 0, 0); t.scale.z = 1.3; kit.disk(w, brass, r * 0.3, 0.1, 0, 0, -0.05, r * 0.3, 10).rotation.x = Math.PI / 2; for (let i = 0; i < 4; i++) { const q = (i * TAU) / 8; kit.rod(w, brass, [Math.cos(q) * r * 0.6, Math.sin(q) * r * 0.6, 0], [-Math.cos(q) * r * 0.6, -Math.sin(q) * r * 0.6, 0], 0.012) } return { w, r } }))
  // The crew: an inventor, a bird who is sure of himself, and a hedgehog who is not.
  const crew = [-0.02, -0.22, -0.4].map((x, i) => {
    const c = kit.live(car, x, 0.4, 0)
    if (i === 0) { kit.ball(c, '#3f6fa8', 0.09, 0, 0.02, 0, 0.1, 0.11); kit.ball(c, '#f0c09a', 0.085, 0.01, 0.17, 0); kit.disk(c, '#6b4a35', 0.09, 0.05, 0, 0.2, 0); kit.ball(c, '#e9e2d2', 0.05, 0.075, 0.13, 0, 0.035, 0.06) }
    if (i === 1) { kit.ball(c, '#2f3342', 0.075, 0, 0.05, 0, 0.12, 0.08); kit.ball(c, '#f6f2e6', 0.055, 0.04, 0.05, 0, 0.08, 0.06); kit.ball(c, '#2f3342', 0.06, 0.01, 0.19, 0); kit.cone(c, '#f0a63a', 0.03, 0.13, 0.05, 0.19, 0, 6).rotation.z = -Math.PI / 2 }
    if (i === 2) { kit.ball(c, '#7a5a44', 0.095, -0.02, 0.05, 0, 0.1, 0.1); for (let k = 0; k < 9; k++) { const a = (k * TAU) / 9; kit.cone(c, '#4d382c', 0.025, 0.09, -0.05 + 0.05 * Math.sin(a), 0.1, 0.07 * Math.cos(a), 4).rotation.set(0.7 * Math.cos(a), 0, 0.6) } kit.ball(c, '#d9b89a', 0.06, 0.07, 0.07, 0, 0.045, 0.045); kit.ball(c, '#1d1820', 0.018, 0.13, 0.075, 0) }
    return c
  })
  return { g, car, wheels, crew }
}

/** A skier in one piece, knees bent, with one free arm. Faces +x. */
export function skier(kit: Kit, p: T.Object3D, color: string, { hat = '#ffffff', skis = '#e9b23b', old = false } = {}) {
  const g = kit.live(p), body = kit.live(g)
  for (const s of [-1, 1]) {
    kit.box(g, skis, 0.72, 0.018, 0.045, 0.04, 0, s * 0.055); const tip = kit.box(g, skis, 0.09, 0.018, 0.045, 0.43, 0.02, s * 0.055); tip.rotation.z = 0.6
    kit.rod(body, old ? '#7a6248' : '#26324a', [0, 0.02, s * 0.055], [0.07, 0.13, s * 0.05], 0.034); kit.rod(body, old ? '#7a6248' : '#26324a', [0.07, 0.13, s * 0.05], [-0.02, 0.24, s * 0.04], 0.038)
  }
  const top = kit.live(body, -0.02, 0.23, 0); top.rotation.z = -0.35
  kit.lathe(top, color, [[0, 0], [0.09, 0], [0.1, 0.1], [0.07, 0.2], [0, 0.23]], 0, 0, 0, 10); kit.ball(top, '#f0c09a', 0.085, 0.02, 0.3, 0); kit.ball(top, hat, 0.09, 0, 0.33, 0, 0.075); kit.ball(top, color, 0.026, -0.02, 0.41, 0)
  for (const s of [-1, 1]) kit.ball(top, '#241d2b', 0.012, 0.1, 0.31, s * 0.03)
  const arm = (s: number) => { const a = kit.live(top, 0.01, 0.18, s * 0.085); kit.rod(a, color, [0, 0, 0], [0.03, -0.16, s * 0.015], 0.028); kit.ball(a, '#f0c09a', 0.03, 0.03, -0.17, s * 0.015); return a }
  return { g, body, top, armL: arm(-1), armR: arm(1) }
}

/** The fortress above the river: low stone walls with corners like arrowheads, and yellow barracks. */
export function fortress(kit: Kit, p: T.Object3D) {
  const wall = '#9a948a', grass = '#9db862', out: [number, number][] = []
  for (let i = 0; i < 5; i++) { const a = (i * TAU) / 5 + 0.3; for (const [d, r] of [[-0.42, 0.84], [-0.2, 0.86], [-0.27, 1.08], [0, 1.3], [0.27, 1.08], [0.2, 0.86], [0.42, 0.84]] as const) out.push([Math.cos(a + d) * r, Math.sin(a + d) * r]) }
  kit.area(p, wall, out, { y: -0.45, h: 0.7, soft: false }); kit.area(p, grass, out.map(([x, z]): [number, number] => [x * 0.93, z * 0.93]), { y: 0.2, h: 0.09, soft: false })
  kit.area(p, '#cbb98e', out.map(([x, z]): [number, number] => { const d = Math.hypot(x, z); return [(x / d) * 0.62, (z / d) * 0.62] }), { y: 0.25, h: 0.05 })
  for (const [x, z, w, d, turn] of [[0, -0.42, 0.34, 0.95, Math.PI / 2], [-0.5, 0.06, 0.32, 0.7, 0.12]] as const) kit.house(p, '#e8c465', x, z, { w, d, h: 0.3, y: 0.29, turn, roof: '#9c4a38', pitch: 0.5 })
  kit.flag(p, 0.52, 0.29, -0.28, { h: 0.85 })
}

/** A house with a room under the pointed roof, open at the gable towards +z, 0.72 wide and 0.76 high. The front door is on the other side. A woman is painting the wall up there, first blue and then yellow again. `move` takes the time. */
export function attic(kit: Kit, p: T.Object3D, base: number) {
  const W = 0.36, D = 0.68, LOW = 0.3, RISE = 0.46, DEEP = 0.27, tilt = Math.atan2(RISE, W), slope = Math.hypot(RISE, W), wall = '#f2ead8', trim = '#fffaf0', roof = '#7a4438', colors = ['#f0c65c', '#5f9fb4']
  kit.box(p, '#a9a294', 0.74, base, D + 0.02, 0, -base, 0); kit.box(p, wall, W * 2, LOW, D)
  // The back half of the attic is closed. In front of it are only the two sides of the roof, with boards on the inside.
  kit.cut(p, wall, [[-W, 0], [W, 0], [0, RISE]], D - DEEP, 0, LOW, -DEEP / 2)
  for (const s of [-1, 1]) {
    const side = (c: string, thick: number, off: number, deep: number, z: number, more = 0) => { const m = kit.box(p, c, slope + more, thick, deep, s * (W / 2 + off * Math.sin(tilt)), LOW + RISE / 2 + off * Math.cos(tilt) - thick / 2, z); m.rotation.z = -s * tilt; return m }
    side(roof, 0.035, 0.018, D + 0.08, 0, 0.07); side('#f7f1e4', 0.012, -0.006, DEEP - 0.01, D / 2 - DEEP / 2); for (const k of [0.25, 0.5, 0.75]) kit.box(p, '#d9cfba', 0.004, 0.004, DEEP - 0.02, s * W * k * 0.96, LOW + RISE * (1 - k) - 0.022, D / 2 - DEEP / 2)
    side(trim, 0.03, -0.012, 0.02, D / 2 + 0.002)
    for (const z of [-0.18, 0.18]) for (const [c, m, o] of [[trim, 0.03, 0.01], [kit.window, 0, 0.02]] as const) kit.box(p, c, 0.02, 0.13 + m, 0.12 + m, s * (W + o - 0.006), 0.1 - m / 2, z)
    for (const x of [-0.2, 0.2]) for (const [c, m, o] of [[trim, 0.03, 0.01], [kit.window, 0, 0.02]] as const) kit.box(p, c, 0.12 + m, 0.13 + m, 0.02, x, 0.1 - m / 2, s * (D / 2 + o - 0.006))
  }
  for (const [c, m, o] of [[trim, 0.03, 0.01], [kit.window, 0, 0.02]] as const) kit.box(p, c, 0.1 + m, 0.11 + m, 0.02, 0, LOW + 0.12 - m / 2, -D / 2 - o + 0.006)
  kit.box(p, trim, 0.13, 0.225, 0.02, 0, 0, -D / 2 - 0.004); kit.box(p, '#2f5f6f', 0.1, 0.21, 0.02, 0, 0, -D / 2 - 0.012); for (const i of [0, 1, 2]) kit.box(p, '#c4bdae', 0.17, base * (1 - i / 3), 0.05, 0, -base, -D / 2 - 0.035 - i * 0.05)
  kit.box(p, '#9c5a48', 0.09, 0.2, 0.09, 0.15, LOW + RISE * 0.55, -0.16)

  // The room: its floor, and the wall she is working on.
  const room = kit.group(p, 0, LOW, D / 2), BACK = -DEEP, top = (x: number) => (RISE - 0.03) * (1 - Math.abs(x) / (W - 0.024))
  kit.box(room, '#b98a5a', W * 2 - 0.03, 0.012, DEEP - 0.005, 0, 0, -DEEP / 2); kit.box(room, '#eee9dd', 0.5, 0.003, 0.17, 0, 0.012, BACK + 0.095); kit.box(room, trim, W * 2 + 0.03, 0.03, 0.02, 0, -0.018, 0.004)
  kit.cut(room, colors[0], [[-0.33, 0.012], [0.33, 0.012], [0, RISE - 0.03]], 0.004, 0, 0, BACK + 0.003)
  // Every layer of paint is a row of strips, each as high as the roof allows. The second colour goes on top of the first.
  const N = 8, WIDE = 0.6 / N, coats = [1, 0].map((c, layer) => Array.from({ length: N }, (_, i) => { const a = -0.3 + i * WIDE, b = a + WIDE, m = kit.live(room, 0, 0.012, BACK + 0.007 + layer * 0.003); kit.cut(m, colors[c], [[a, 0], [b, 0], [b, top(b) - 0.012], [a, top(a) - 0.012]], 0.003); return m }))
  kit.rod(room, '#33394a', [0, RISE - 0.03, -0.1], [0, RISE - 0.075, -0.1], 0.003); kit.ball(room, kit.glow('#ffe2a0', '#fff3d6'), 0.016, 0, RISE - 0.085, -0.1); kit.halo(room, '#ffdca0', 0.8, 0, 0.2, -0.06, { strength: 0.45 })
  colors.forEach((c, i) => { const x = i ? 0.2 : 0.245, z = i ? -0.07 : -0.13; kit.disk(room, '#c3c9ce', 0.021, 0.036, x, 0.014, z, 0.024, 12); kit.disk(room, c, 0.02, 0.003, x, 0.048, z, 0.02, 12) })
  { const g = kit.group(room, -0.235, 0.012, -0.12); g.rotation.y = 0.5; for (const s of [-1, 1]) for (const k of [-1, 1]) kit.rod(g, '#c9ccd2', [s * 0.025, 0, k * 0.03], [s * 0.02, 0.09, k * 0.005], 0.003); for (const [y, z] of [[0.03, 0.02], [0.06, 0.0125], [0.09, 0]]) kit.box(g, '#c9ccd2', 0.05, 0.004, 0.018, 0, y, z) } // a stepladder that she does not need

  const hair = '#ffeaa8', denim = '#4a6a94', her = kit.person(room, 0, 0.012, BACK + 0.15, { coat: '#f4f1ea', trousers: denim, hair, size: 0.46, turn: Math.PI })
  kit.lathe(her.g, denim, [[0, 0], [0.108, 0], [0.104, 0.09], [0.096, 0.1]], 0, 0.138, 0, 12); for (const s of [-1, 1]) for (const z of [-1, 1]) kit.rod(her.g, denim, [s * 0.05, 0.23, z * 0.082], [s * 0.045, 0.345, z * 0.03], 0.012) // dungarees
  kit.ball(her.head, hair, 0.04, 0, 0.175, -0.03); kit.ring(her.head, '#d8573c', 0.084, 0.014, 0, 0.1, -0.012).rotation.x = Math.PI / 2 - 0.25; kit.ball(her.head, colors[1], 0.012, 0.05, 0.045, 0.066, 0.009)
  const tool = kit.live(room), POLE = 0.17; kit.rod(tool, '#a5673f', [0, 0, 0.02], [0, 0, POLE], 0.0045); kit.rod(tool, '#c9ccd2', [0, 0, 0], [0, 0, 0.022], 0.003)
  const roller = kit.live(room), sleeves = colors.map((c) => { const g = kit.live(roller); kit.rod(g, c, [-0.027, 0, 0], [0.027, 0, 0], 0.011); return g })
  const at = new T.Vector3(), grip = new T.Vector3(), way = new T.Vector3(), v = new T.Vector3(), inv = new T.Matrix4(), rest = [-1, 1].map((s) => new T.Vector3(s * 0.025, -0.145, 0).normalize()), Z = new T.Vector3(0, 0, 1)
  return (time: number) => {
    // Three seconds for each strip, up and down. Then she steps back to look, and is not quite sure about the colour.
    const ROUND = N * 3 + 5, all = time % (ROUND * 2), round = all < ROUND ? 0 : 1, t = all % ROUND, i = Math.min(N - 1, Math.floor(t / 3)), k = Math.min(1, t / 3 - i), think = hold(t, N * 3, N * 3 + 0.8, ROUND - 0.9, ROUND), mid = (n: number) => -0.3 + (n + 0.5) * WIDE
    coats.forEach((coat, layer) => coat.forEach((m, n) => { const h = layer < round ? 1 : layer > round ? 0 : n < i ? 1 : n > i ? 0 : ramp(k, 0.08, 0.72); m.visible = h > 0.001; m.scale.y = Math.max(0.001, h) }))
    const next = i < N - 1 ? mid(i + 1) : mid(i), step = ramp(k, 0.86, 1), x = lerp(lerp(mid(i), next, step), mid(0), hold(t, ROUND - 0.9, ROUND, ROUND + 1, ROUND + 2)), high = Math.max(0.03, top(Math.abs(mid(i)) + WIDE / 2) - 0.02)
    const y = lerp(0.028, high, k < 0.72 ? ramp(k, 0.08, 0.72) : 1 - ramp(k, 0.72, 0.98)), stand = Math.max(-0.1, Math.min(0.1, x * 0.6 + 0.03))
    her.g.position.set(lerp(stand, 0, think), 0.012, BACK + 0.15 + 0.035 * think); her.g.rotation.y = Math.PI - (x - stand) * 1.6 * (1 - think); her.walk(time * 8, 0.25 * hold(k, 0.84, 0.88, 0.97, 1) * (1 - think))
    at.set(lerp(x, 0.14, think), lerp(y, 0.16, think), BACK + 0.022 + 0.09 * think); grip.set(her.g.position.x + lerp(0.02, 0.05, think), lerp(0.09 + y * 0.12, 0.05, think), her.g.position.z - 0.05); way.subVectors(grip, at).normalize()
    tool.position.copy(at); tool.quaternion.setFromUnitVectors(Z, way); roller.position.copy(at); roller.rotation.x = y * 60; sleeves.forEach((g, c) => (g.visible = c === 1 - round))
    her.g.updateMatrix(); inv.copy(her.g.matrix).invert()
    for (const [arm, n, d] of [[her.armL, 0, 0.11], [her.armR, 1, 0.155]] as const) { v.copy(way).multiplyScalar(d).add(at).applyMatrix4(inv).sub(arm.position); const long = v.length(); arm.quaternion.setFromUnitVectors(rest[n], v.normalize()); arm.scale.setScalar(Math.min(1.3, Math.max(0.75, long / 0.147))) }
    if (think > 0.5) { her.armL.scale.setScalar(1); her.armL.rotation.set(-2.1, 0, 0.75) } // a hand on the chin
    her.head.rotation.set(lerp(-0.5 * part(y, 0.1, 0.35), -0.15, think), 0, 0.2 * think * Math.sin((t - N * 3) * 2.2))
  }
}
