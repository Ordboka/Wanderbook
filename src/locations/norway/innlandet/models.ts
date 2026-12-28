// The larger models of the Innlandet map. People come from Møre & Romsdal, where they are made in one piece.
import type * as T from 'three'
import { TAU } from '@/engine/ease'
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
  for (let i = 0; i < 5; i++) { const a = (i * TAU) / 5 + 0.3; for (const [d, r] of [[-0.42, 0.86], [-0.17, 0.95], [0, 1.32], [0.17, 0.95], [0.42, 0.86]] as const) out.push([Math.cos(a + d) * r, Math.sin(a + d) * r]) }
  kit.area(p, wall, out, { y: -0.45, h: 0.7, soft: false }); kit.area(p, grass, out.map(([x, z]): [number, number] => [x * 0.93, z * 0.93]), { y: 0.2, h: 0.09, soft: false })
  kit.area(p, '#cbb98e', out.map(([x, z]): [number, number] => { const d = Math.hypot(x, z); return [(x / d) * 0.62, (z / d) * 0.62] }), { y: 0.25, h: 0.05 })
  for (const [x, z, w, d, turn] of [[0, -0.42, 0.34, 0.95, Math.PI / 2], [-0.5, 0.06, 0.32, 0.7, 0.12]] as const) kit.house(p, '#e8c465', x, z, { w, d, h: 0.3, y: 0.29, turn, roof: '#9c4a38', pitch: 0.5 })
  kit.flag(p, 0.52, 0.29, -0.28, { h: 0.85 })
}
