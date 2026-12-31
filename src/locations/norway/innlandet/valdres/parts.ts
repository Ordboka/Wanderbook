// The people, tools and buildings of Valdres.
import * as T from 'three'
import type { Kit } from '@/engine/kit'

type P = T.Object3D
export const COATS = { hair: ['#6d4630', '#e0b04a', '#2b2024'] }

/** A steep roof along z, on walls: the plain shape of a village church. */
function nave(kit: Kit, p: P, wall: string, roof: string, w: number, h: number, up: number, d: number, y = 0, z = 0) {
  kit.cut(p, wall, [[-w / 2, 0], [w / 2, 0], [w / 2, h], [0, h + up], [-w / 2, h]], d, 0, y, z)
  const len = Math.hypot(w / 2, up) + 0.1, a = Math.atan2(up, w / 2)
  for (const s of [-1, 1]) kit.box(p, roof, len, 0.05, d + 0.12, (s * w) / 4 + s * 0.03, y + h + up / 2 - 0.02, z).rotation.z = -s * a
}

/** About 2.4 tall and 1.8 long, with the door towards +z. `fine` adds what one only sees up close. */
export function plainChurch(kit: Kit, p: P, wall: string, roof: string, fine = true) {
  nave(kit, p, wall, roof, 0.9, 0.62, 0.62, 1.2); nave(kit, p, wall, roof, 0.6, 0.48, 0.42, 0.55, 0, -0.8); nave(kit, p, wall, roof, 0.42, 0.36, 0.28, 0.3, 0, 0.68)
  kit.box(p, wall, 0.32, 0.5, 0.32, 0, 1.12, 0.17); kit.cone(p, roof, 0.29, 0.78, 0, 1.6, 0.17, 4).rotation.y = Math.PI / 4
  if (!fine) return
  kit.box(p, '#2a1c16', 0.2, 0.32, 0.03, 0, 0, 0.825)
  kit.rod(p, '#d9a53c', [0, 2.36, 0.17], [0, 2.6, 0.17], 0.012); kit.box(p, '#d9a53c', 0.13, 0.025, 0.02, 0, 2.5, 0.17)
  for (const s of [-1, 1]) for (const z of [-0.3, 0.3]) { kit.box(p, '#fff8ec', 0.03, 0.27, 0.2, s * 0.45, 0.22, z); kit.box(p, kit.window, 0.045, 0.21, 0.14, s * 0.45, 0.25, z) }
}

/** The old church of Vang in six numbered pieces, bottom first. Each is a live group with its origin on the ground; `top` is where its number goes. */
export function bigChurch(kit: Kit, p: P) {
  const wall = '#5a3a29', dark = '#3f2a20', roof = '#33261f'
  const piece = (top: number, build: (g: P) => void) => { const g = kit.live(p); build(g); return { g, top } }
  const slopes = (g: P, w: number, h: number, d: number, y: number) => { const len = Math.hypot(w / 2, h) + 0.08, a = Math.atan2(h, w / 2); for (const s of [-1, 1]) kit.box(g, roof, len, 0.06, d, (s * w) / 4 + s * 0.02, y + h / 2, 0).rotation.z = -s * a }
  return [
    piece(0.3, (g) => { kit.box(g, dark, 1.5, 0.1, 1.8); for (const x of [-0.7, -0.35, 0, 0.35, 0.7]) for (const s of [-1, 1]) kit.disk(g, wall, 0.035, 0.42, x, 0.1, s * 0.85, 0.035, 8) }),
    piece(0.6, (g) => { kit.box(g, wall, 1, 0.78, 1.25, 0, 0.1, 0); kit.box(g, '#17110f', 0.24, 0.5, 0.03, 0, 0.1, 0.63) }),
    piece(0.75, (g) => { for (const s of [-1, 1]) { kit.box(g, roof, 0.42, 0.06, 1.9, s * 0.66, 0.58, 0).rotation.z = -s * 0.5; kit.box(g, roof, 1.3, 0.06, 0.4, 0, 0.58, s * 0.8).rotation.x = s * 0.5 } }),
    piece(1.25, (g) => { kit.cut(g, wall, [[-0.5, 0], [0.5, 0], [0, 0.72]], 1.2, 0, 0.88, 0) }),
    piece(1.35, (g) => { slopes(g, 1.05, 0.76, 1.36, 0.88); for (const s of [-1, 1]) { const d = kit.group(g, 0, 1.64, s * 0.66); d.scale.z = s; kit.tube(d, dark, [[0, -0.06, -0.06], [0, 0.12, 0.05], [0, 0.26, 0.16], [0, 0.2, 0.29]], 0.035) } }),
    piece(1.95, (g) => { kit.box(g, wall, 0.3, 0.42, 0.3, 0, 1.55, 0); kit.cone(g, roof, 0.29, 0.7, 0, 1.95, 0, 4).rotation.y = Math.PI / 4; kit.rod(g, '#d9a53c', [0, 2.6, 0], [0, 2.8, 0], 0.014) }),
  ]
}

/** A trout, 0.7 long, nose along +x. */
export function trout(kit: Kit, g: P) {
  kit.ball(g, '#b9805f', 0.27, 0, 0, 0, 0.09, 0.06); kit.ball(g, '#f0d9bd', 0.23, 0.02, -0.03, 0, 0.065, 0.055)
  kit.cut(g, '#9a6248', [[-0.22, 0], [-0.4, 0.12], [-0.35, 0], [-0.4, -0.12]], 0.03); kit.cut(g, '#9a6248', [[-0.07, 0.07], [0.07, 0.08], [-0.05, 0.15]], 0.02)
  for (const s of [-1, 1]) { kit.ball(g, '#241d2b', 0.016, 0.19, 0.025, s * 0.045); for (const [x, y] of [[0.06, 0.04], [-0.04, 0.03], [-0.13, 0.015]]) kit.ball(g, '#d8402f', 0.015, x, y, s * 0.056) }
}

/** Something to play in a marching band, held in front of a person. */
export function brass(kit: Kit, p: P, kind: string) {
  const g = kit.live(p, 0, 0.4, 0.1), c = '#e8b93f'
  if (kind === 'drum') { const d = kit.group(g, 0, -0.17, 0.12); kit.disk(d, '#c9302c', 0.12, 0.12); kit.disk(d, '#fff8ec', 0.122, 0.02, 0, 0.12, 0); kit.disk(d, '#fff8ec', 0.122, 0.02, 0, -0.01, 0) }
  else if (kind === 'tuba') { kit.lathe(g, c, [[0.02, 0], [0.05, 0.1], [0.07, 0.25], [0.17, 0.38], [0.15, 0.37], [0.02, 0.2]], 0.09, -0.12, 0.06, 14); kit.ring(g, c, 0.09, 0.03, 0.02, -0.06, 0.06) }
  else { const long = kind === 'horn' ? 0.2 : 0.3; kit.rod(g, c, [0, 0, 0], [0, 0, long], 0.016); kit.cone(g, c, kind === 'horn' ? 0.12 : 0.075, 0.14, 0, 0, long + 0.1, 14).rotation.x = -Math.PI / 2; kit.ring(g, c, 0.05, 0.014, 0, -0.04, 0.12).rotation.y = Math.PI / 2 }
  return g
}

/** A cross-country skier with a bib. Blind skiers get dark glasses. */
export function skier(kit: Kit, p: P, color: string, bib: string, blind = false) {
  const s = kit.person(p, 0, 0, 0, { coat: color, trousers: '#23283a', hat: color, size: 1.3 })
  for (const side of [-1, 1]) {
    const front = kit.sign(s.g, bib, 0.1, 0, 0.27, side * 0.1, { bg: '#ffffff', ink: '#1d2740', font: '800 84px system-ui, sans-serif' })
    front.scale.x = Math.min(1, 0.17 / (0.1 * (0.7 + bib.length * 0.5))); if (side < 0) front.rotation.y = Math.PI
  }
  if (blind) kit.box(s.head, '#15151b', 0.14, 0.035, 0.03, 0, 0.055, 0.075)
  const gear = [s.legL, s.legR].map((leg) => { kit.box(leg, '#e9e4f0', 0.045, 0.014, 0.8, 0, -0.18, 0.06); return leg })
  for (const arm of [s.armL, s.armR]) kit.rod(arm, '#3a3d48', [0, -0.13, 0.02], [0, -0.33, -0.22], 0.009)
  return Object.assign(s, {
    stride(k: number, on: number) { gear.forEach((leg, i) => { leg.position.z = (i ? -1 : 1) * 0.11 * Math.sin(k) * on }); s.armL.rotation.x = -0.5 - 0.7 * Math.sin(k) * on; s.armR.rotation.x = -0.5 + 0.7 * Math.sin(k) * on },
  })
}

/** Facing +x, 0.55 tall. It would rather be asleep. */
export function bear(kit: Kit, p: P) {
  const g = kit.live(p), fur = '#6b4530'
  kit.ball(g, fur, 0.33, 0, 0.36, 0, 0.21, 0.2); kit.ball(g, '#5d3b29', 0.19, 0.15, 0.44, 0, 0.17, 0.17)
  const legs = [[-0.18, -1], [-0.18, 1], [0.18, -1], [0.18, 1]].map(([x, s]) => { const l = kit.live(g, x, 0.27, s * 0.11); kit.box(l, fur, 0.12, 0.27, 0.11, 0, -0.27, 0); return l })
  const head = kit.live(g, 0.33, 0.48, 0); kit.ball(head, fur, 0.15, 0.03, 0.02, 0, 0.14, 0.14); kit.ball(head, '#b98d68', 0.085, 0.15, 0, 0, 0.055, 0.065); kit.ball(head, '#1f1a22', 0.03, 0.225, 0.025, 0)
  const jaw = kit.live(head, 0.1, -0.05, 0); kit.ball(jaw, '#8a2f3a', 0.075, 0.05, 0, 0, 0.025, 0.05); kit.ball(jaw, '#b98d68', 0.078, 0.05, -0.022, 0, 0.022, 0.055)
  for (const s of [-1, 1]) { kit.ball(head, '#5d3b29', 0.05, -0.02, 0.14, s * 0.1); kit.ball(head, '#17131a', 0.017, 0.125, 0.07, s * 0.06) }
  return { g, head, trot(k: number, on: number) { legs.forEach((l, i) => (l.rotation.z = Math.sin(k + (i % 3 ? Math.PI : 0)) * on)) }, yawn(k: number) { jaw.rotation.z = -0.7 * k; jaw.scale.y = 1 + 1.4 * k; head.rotation.z = 0.4 * k } }
}

/** The long, flat instrument, lying along x. */
export function langeleik(kit: Kit, p: P, x: number, y: number, z: number) {
  const g = kit.group(p, x, y, z)
  kit.box(g, '#b5743c', 0.6, 0.06, 0.13); kit.box(g, '#8a5226', 0.62, 0.015, 0.14, 0, 0.055, 0)
  for (let i = 0; i < 5; i++) kit.box(g, '#f4e7c4', 0.55, 0.004, 0.004, 0, 0.076, -0.045 + i * 0.022)
  for (let i = 0; i < 7; i++) kit.box(g, '#e2c27a', 0.007, 0.01, 0.035, -0.22 + i * 0.055, 0.07, 0.04)
  for (const s of [-1, 1]) kit.disk(g, '#2a1710', 0.022, 0.004, s * 0.13, 0.071, 0, 0.022, 10)
  kit.ball(g, '#8a5226', 0.05, -0.33, 0.05, 0, 0.04, 0.04)
}

/** A two-wheeled cart, facing +x with its seat over the axle. The wheels turn. */
export function cart(kit: Kit, p: P) {
  const g = kit.live(p), wood = '#7a3f2c'
  kit.box(g, wood, 0.52, 0.07, 0.32, 0, 0.24, 0); kit.box(g, '#8f4d36', 0.06, 0.24, 0.32, -0.24, 0.28, 0); kit.box(g, '#8f4d36', 0.16, 0.12, 0.32, -0.14, 0.3, 0)
  for (const s of [-1, 1]) kit.rod(g, '#5a3d2a', [0.2, 0.27, s * 0.13], [0.95, 0.36, s * 0.12], 0.016)
  const wheels = [-1, 1].map((s) => { const w = kit.live(g, 0, 0.21, s * 0.2); kit.ring(w, '#3a2c28', 0.19, 0.02); for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 4; kit.rod(w, '#a8794c', [-0.18 * Math.cos(a), -0.18 * Math.sin(a), 0], [0.18 * Math.cos(a), 0.18 * Math.sin(a), 0], 0.012) } return w })
  return Object.assign(g, { roll(k: number) { for (const w of wheels) w.rotation.z = -k } })
}

/** A steam engine, 0.9 long, smokebox towards +x. */
export function engine(kit: Kit, p: P) {
  const g = kit.live(p), black = '#26282e', red = '#b8322a'
  kit.box(g, red, 0.86, 0.05, 0.2, 0, 0.1, 0); kit.rod(g, black, [-0.12, 0.26, 0], [0.4, 0.26, 0], 0.115)
  kit.box(g, black, 0.26, 0.32, 0.25, -0.27, 0.15, 0); kit.box(g, kit.window, 0.12, 0.1, 0.26, -0.27, 0.32, 0); kit.box(g, black, 0.33, 0.03, 0.3, -0.27, 0.47, 0)
  kit.disk(g, black, 0.04, 0.17, 0.3, 0.36, 0, 0.055, 10); kit.ball(g, '#d9a53c', 0.05, 0.06, 0.38, 0); kit.ball(g, kit.glow('#fff2b8', '#fff7dd'), 0.035, 0.41, 0.33, 0)
  for (const x of [-0.27, -0.05, 0.17]) for (const s of [-1, 1]) kit.disk(g, red, 0.075, 0.03, x, 0.08, s * 0.11 - 0.015, 0.075, 12).rotation.x = Math.PI / 2
  return g
}

/** A wooden railway coach, 0.85 long. */
export function coach(kit: Kit, p: P) {
  const g = kit.live(p)
  kit.box(g, '#8a4a2c', 0.84, 0.26, 0.24, 0, 0.13, 0); kit.box(g, '#5f6068', 0.88, 0.04, 0.27, 0, 0.39, 0); kit.box(g, '#26282e', 0.8, 0.04, 0.18, 0, 0.09, 0)
  for (let i = 0; i < 5; i++) kit.box(g, kit.window, 0.1, 0.11, 0.25, -0.32 + i * 0.16, 0.23, 0)
  for (const x of [-0.27, 0.27]) for (const s of [-1, 1]) kit.disk(g, '#26282e', 0.055, 0.03, x, 0.06, s * 0.1 - 0.015, 0.055, 10).rotation.x = Math.PI / 2
  return g
}

/** A bicycle that points along +x, with somebody on it if `coat` is given. */
export function bicycle(kit: Kit, p: P, frame: string, coat = '') {
  const g = kit.live(p)
  for (const x of [-0.17, 0.17]) kit.ring(g, '#26282e', 0.1, 0.012, x, 0.11, 0)
  for (const [a, b] of [[[-0.17, 0.11, 0], [-0.06, 0.27, 0]], [[-0.06, 0.27, 0], [0.13, 0.27, 0]], [[0.13, 0.33, 0], [0.17, 0.11, 0]], [[-0.17, 0.11, 0], [0, 0.11, 0]], [[0, 0.11, 0], [0.13, 0.27, 0]]] as [[number, number, number], [number, number, number]][]) kit.rod(g, frame, a, b, 0.013)
  kit.rod(g, '#26282e', [0.12, 0.34, -0.08], [0.12, 0.34, 0.08], 0.012); kit.box(g, '#26282e', 0.09, 0.025, 0.05, -0.07, 0.28, 0)
  const rider = coat ? kit.person(g, -0.07, 0.15, 0, { coat, hat: '#f4f4ee', size: 0.85, turn: Math.PI / 2 }) : undefined
  if (rider) { rider.armL.rotation.x = rider.armR.rotation.x = -1.2; rider.g.rotation.order = 'YXZ'; rider.g.rotation.x = 0.2 }
  return Object.assign(g, { pedal(k: number) { if (rider) { rider.legL.rotation.x = -0.7 + 0.5 * Math.sin(k); rider.legR.rotation.x = -0.7 - 0.5 * Math.sin(k) } } })
}
