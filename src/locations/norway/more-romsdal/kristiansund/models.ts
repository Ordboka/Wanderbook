// The buildings and boats of Kristiansund. Buildings face +z and stand on y = 0, boats point along +x.
import type * as T from 'three'
import { dice, lerp } from '@/engine/ease'
import type { Kit, P2 } from '@/engine/kit'

type P = T.Object3D
const Q = Math.PI / 2

/** Sundbåten: green hull, yellow band, white cabin, and a wheelhouse to look over it all. */
export function ferry(kit: Kit, p: P) {
  const b = kit.live(p), hull = (k: number): P2[] => [[-0.52 * k, -0.2 * k], [0.32 * k, -0.2 * k], [0.55 * k, 0], [0.32 * k, 0.2 * k], [-0.52 * k, 0.2 * k]]
  kit.area(b, '#1f5a45', hull(1), { h: 0.13, y: -0.05, soft: false }); kit.area(b, '#e9b52e', hull(1.03), { h: 0.05, y: 0.07, soft: false }); kit.area(b, '#3f7a60', hull(0.96), { h: 0.02, y: 0.115, soft: false })
  kit.box(b, '#fbfaf4', 0.54, 0.2, 0.33, -0.2, 0.12, 0); kit.box(b, kit.window, 0.46, 0.08, 0.345, -0.2, 0.19, 0); for (let i = 0; i < 4; i++) kit.box(b, '#fbfaf4', 0.03, 0.09, 0.35, -0.365 + i * 0.11, 0.185, 0)
  kit.box(b, '#fbfaf4', 0.2, 0.15, 0.25, -0.05, 0.32, 0); kit.box(b, '#a8683c', 0.21, 0.09, 0.26, -0.045, 0.36, 0); kit.box(b, kit.window, 0.22, 0.07, 0.22, -0.045, 0.37, 0); kit.box(b, '#fbfaf4', 0.24, 0.025, 0.29, -0.05, 0.47, 0)
  kit.rod(b, '#f2efe8', [-0.09, 0.48, 0], [-0.11, 0.72, 0], 0.012); kit.ball(b, kit.glow('#7dff9a', '#9fe0b0'), 0.022, -0.11, 0.73, 0); kit.ring(b, '#e2552e', 0.05, 0.018, 0.085, 0.22, 0.09).rotation.y = Q
  for (const z of [-0.12, 0.12]) kit.disk(b, '#e8ecee', 0.045, 0.1, -0.37, 0.32, z, 0.045, 10)
  return b
}

/** A sailing ship with two masts. `sails` can be furled by scaling them. */
export function ship(kit: Kit, p: P, { len = 1.9, hull = '#3a3540', band = '#f0e6cf', square = true, sail = '#f6ecd2' } = {}) {
  const g = kit.live(p), a = len / 2, line = (k: number, up: number): P2[] => [[-a * k, -0.11 * len * k], [a * 0.35, -0.13 * len * k], [a * 0.8, -0.07 * len * k], [a * (0.98 + up), 0], [a * 0.8, 0.07 * len * k], [a * 0.35, 0.13 * len * k], [-a * k, 0.11 * len * k]]
  kit.area(g, '#7a3a30', line(0.9, 0), { h: 0.1, y: -0.08, soft: false }); kit.area(g, hull, line(0.97, 0.03), { h: 0.13, y: 0, soft: false }); kit.area(g, band, line(1, 0.06), { h: 0.035, y: 0.12, soft: false }); kit.area(g, hull, line(1.01, 0.08), { h: 0.05, y: 0.15, soft: false }); kit.area(g, '#c9a06a', line(0.94, 0.02), { h: 0.01, y: 0.2, soft: false })
  kit.box(g, hull, len * 0.16, 0.12, len * 0.17, -a * 0.8, 0.2, 0); kit.box(g, kit.window, len * 0.162, 0.05, len * 0.12, -a * 0.8, 0.24, 0); kit.box(g, '#8a6a4c', len * 0.12, 0.06, len * 0.1, -a * 0.1, 0.21, 0)
  kit.rod(g, '#7a5a42', [a * 0.9, 0.2, 0], [a * 1.42, 0.36, 0], 0.018)
  const sails = [a * 0.42, -a * 0.36].flatMap((x, m) => {
    const top = len * (m ? 0.66 : 0.74); kit.rod(g, '#7a5a42', [x, 0.15, 0], [x, top + 0.18, 0], 0.02)
    for (const s of [-1, 1]) kit.rod(g, '#5a4a3c', [x - 0.06, 0.2, s * len * 0.11], [x, top, 0], 0.006)
    if (!square) { const s = kit.live(g, x - 0.02, 0.32, 0); kit.cut(s, sail, [[0, 0], [-len * 0.3, 0], [-len * 0.24, len * 0.36], [0, len * 0.44]], 0.015); kit.rod(g, '#7a5a42', [x, 0.31, 0], [x - len * 0.31, 0.31, 0], 0.012); return [s] }
    return [0, 1].map((i) => { const w = len * (i ? 0.26 : 0.34), h = len * (i ? 0.17 : 0.21), y = 0.32 + (i ? len * 0.24 : 0) + h, s = kit.live(g, x + 0.03, y, 0); kit.rod(g, '#7a5a42', [x + 0.02, y, -w / 2 - 0.03], [x + 0.02, y, w / 2 + 0.03], 0.012); const c = kit.ball(s, sail, h * 0.5, 0.01, -h / 2, 0, h * 0.5, w / 2); c.scale.x = 0.05; return s })
  })
  const jib = kit.live(g, 0, 0, 0); kit.cut(jib, sail, [[a * 1.38, 0.36], [a * 0.62, 0.3], [a * 0.47, len * 0.62]], 0.012)
  return { g, sails, jib }
}

/** Kirkelandet Church: leaning ribs of white concrete with dark copper between them. */
export function church(kit: Kit, p: P) {
  const g = kit.group(p), white = '#f4f2ea', copper = ['#4d423d', '#5a4c45', '#54655c', '#463c39']
  const side = (o: [number, number][], wide: number, x: number, c = white) => { const m = kit.cut(g, c, o, wide, x, 0, 0); m.rotation.y = -Q; return m } // the outline is [forward, up]
  const front = (x: number, wide: number, z: number, lean: number, h: number, ribs: number) => {
    for (let i = 0; i <= ribs; i++) side([[z, 0], [z + 0.07, 0], [z + lean + 0.09, h + 0.02], [z + lean, h + 0.02]], 0.028, x + (i / ribs - 0.5) * wide)
    const rows = Math.round(h / 0.15), w = wide / ribs - 0.03
    for (let i = 0; i < ribs; i++) for (let j = 0; j < rows; j++) { const k = (j + 0.5) / rows, m = kit.box(g, j ? copper[Math.floor(dice(i + x * 9, j) * 4)] : kit.window, w, h / rows - 0.012, 0.03, x + ((i + 0.5) / ribs - 0.5) * wide, (j / rows) * h, z + lean * k + 0.02); m.rotation.x = j ? 0.28 : 0 }
    kit.box(g, '#39343a', wide + 0.06, 0.03, 0.12, x, h + 0.01, z + lean + 0.03)
  }
  side([[-1.05, 0], [0.2, 0], [0.42, 1.55], [-1.05, 1.02]], 0.72, 0.36); front(0.36, 0.72, 0.2, 0.22, 1.55, 4)
  side([[-1.05, 0], [0, 0], [0.17, 1.17], [-1.05, 0.85]], 0.86, -0.42, '#ece9df'); front(-0.42, 0.86, 0, 0.17, 1.17, 6)
  // The tall end above the altar, with its coloured glass.
  side([[-1.6, 0], [-1, 0], [-1, 1.12], [-1.72, 1.6]], 0.62, 0.02); side([[-1.74, 1.5], [-1, 1.06], [-1, 1.13], [-1.76, 1.62]], 0.66, 0.02, '#6f9486')
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) kit.box(g, kit.glow(['#ff6a4a', '#ffb347', '#ffe07a', '#6fc3e8', '#8a7be0'][(i + (s > 0 ? 2 : 0)) % 5], ['#b0503f', '#cf9440', '#d8c070', '#5b93ad', '#6d66a8'][(i + (s > 0 ? 2 : 0)) % 5]), 0.02, 0.1, 0.24, 0.02 + s * 0.315, 0.14 + i * 0.115, -1.24)
  kit.box(g, '#f0ede4', 0.5, 0.26, 0.5, 0.95, 0, 0); kit.box(g, kit.window, 0.36, 0.09, 0.51, 0.95, 0.1, 0.005); kit.box(g, '#4b4a50', 0.54, 0.03, 0.54, 0.95, 0.26, 0)
  return g
}
/** Festiviteten: a brown block of local stone with a steep slate roof and a gable in the middle. */
export function festiviteten(kit: Kit, p: P) {
  const g = kit.group(p), stone = '#93806c', slate = '#64706c', pale = '#c9bda6'
  kit.box(g, stone, 1.4, 0.8, 1.1); kit.box(g, '#7d6c5b', 1.44, 0.1, 1.14); kit.box(g, pale, 1.46, 0.04, 1.16, 0, 0.78, 0)
  const roof = kit.disk(g, slate, 1, 0.42, 0, 0.82, 0, 0.62, 4); roof.rotation.y = Math.PI / 4; const lid = kit.group(g); lid.add(roof); lid.scale.set(1.03, 1, 0.82)
  kit.cut(g, stone, [[-0.32, 0], [0.32, 0], [0.32, 0.9], [0, 1.27], [-0.32, 0.9]], 0.5, 0, 0, 0.36)
  for (const s of [-1, 1]) { const r = kit.box(g, slate, 0.53, 0.05, 0.56, s * 0.17, 1.06, 0.36); r.rotation.z = -s * 0.857 }
  for (const x of [-0.56, 0.56]) for (const y of [0.16, 0.48]) for (const u of [-0.07, 0.07]) kit.box(g, kit.window, 0.09, 0.2, 0.03, x + u, y, 0.555)
  for (const x of [-0.18, 0, 0.18]) { kit.box(g, kit.window, 0.1, 0.18, 0.03, x, 0.5, 0.61); kit.ball(g, kit.window, 0.05, x, 0.68, 0.605, 0.05, 0.02); kit.box(g, kit.window, 0.07, 0.09, 0.03, x * 0.6, 0.86, 0.61) }
  for (const z of [-0.32, 0, 0.32]) for (const y of [0.16, 0.48]) for (const s of [-1, 1]) kit.box(g, kit.window, 0.03, 0.2, 0.13, s * 0.705, y, z)
  kit.box(g, '#6d5e4f', 0.42, 0.36, 0.16, 0, 0, 0.66); kit.box(g, '#2f2730', 0.2, 0.27, 0.18, 0, 0, 0.67); kit.box(g, pale, 0.5, 0.05, 0.22, 0, 0.36, 0.68); for (let i = 0; i < 6; i++) kit.box(g, '#4b433f', 0.02, 0.09, 0.02, -0.2 + i * 0.08, 0.41, 0.77)
  kit.box(g, '#b5ada0', 0.7, 0.04, 0.3, 0, 0, 0.82)
  return g
}
/** Normoria: a house of glass with a box of sandstone on top, next to the old school. */
export function normoria(kit: Kit, p: P) {
  const g = kit.group(p), frame = '#34363f'
  kit.box(g, frame, 1.5, 0.52, 1.05); kit.box(g, '#a89a86', 1.05, 0.42, 0.72, -0.1, 0.52, -0.1); for (let i = 0; i < 14; i++) kit.box(g, i % 2 ? '#9b8c78' : '#b5a792', 0.16, 0.09, 0.735, -0.52 + (i % 7) * 0.14, 0.58 + Math.floor(i / 7) * 0.17, -0.1)
  for (let i = 0; i < 8; i++) { kit.box(g, kit.window, 0.14, 0.32, 0.03, -0.63 + i * 0.18, 0.04, 0.52); kit.box(g, kit.window, 0.03, 0.32, 0.09, 0.745, 0.04, -0.44 + i * 0.125) }
  kit.sign(g, 'NORMORIA', 0.13, 0.1, 0.44, 0.545, { bg: frame, ink: '#ffffff', font: '800 100px system-ui, sans-serif' })
  kit.box(g, '#b9b2a4', 1.2, 0.04, 0.3, 0.05, 0, 0.66)
  return g
}
/** The white tower on Varden: eight sides, tall windows, a glass room on top. */
export function tower(kit: Kit, p: P) {
  const g = kit.group(p), white = '#faf8f1', grey = '#a9aaa4'
  kit.disk(g, '#b5b2a8', 0.5, 0.05, 0, 0, 0, 0.5, 8); kit.disk(g, white, 0.27, 0.62, 0, 0.04, 0, 0.25, 8); kit.disk(g, white, 0.27, 0.05, 0, 0.62, 0, 0.31, 8); kit.disk(g, white, 0.3, 0.6, 0, 0.67, 0, 0.29, 8); kit.disk(g, white, 0.29, 0.05, 0, 1.25, 0, 0.33, 8); kit.disk(g, white, 0.32, 0.3, 0, 1.3, 0, 0.32, 8); kit.disk(g, white, 0.35, 0.04, 0, 1.59, 0, 0.35, 8); kit.cone(g, '#8d8478', 0.34, 0.13, 0, 1.63, 0, 8)
  for (let i = 0; i < 8; i++) {
    const s = kit.group(g); s.rotation.y = (i + 0.5) * (Math.PI / 4) // flat sides, not corners
    kit.box(s, kit.window, 0.1, 0.24, 0.02, 0, 0.88, 0.272); kit.ball(s, kit.window, 0.05, 0, 1.12, 0.272, 0.05, 0.01); kit.box(s, kit.window, 0.15, 0.15, 0.02, 0, 1.37, 0.293); for (let k = -2; k < 3; k++) { kit.box(s, grey, 0.025, 0.09, 0.02, k * 0.042, 0.7, 0.275); kit.box(s, grey, 0.025, 0.04, 0.02, k * 0.045, 1.31, 0.292) }
  }
  kit.rod(g, '#3b3f4a', [0, 1.75, 0], [0, 2.02, 0], 0.012); kit.box(g, '#c8372d', 0.2, 0.05, 0.05, 0, 0.09, 0.33)
  return g
}
/** The telegraph: a mast with six flaps, three on each side. Turn a flap with rotation.z: 0 is straight out. */
export function telegraph(kit: Kit, p: P) {
  kit.disk(p, '#d8b25c', 0.2, 0.3, 0, 0, 0, 0.19, 8); kit.cone(p, '#5a4a4a', 0.26, 0.18, 0, 0.3, 0, 8); kit.box(p, '#7a4a35', 0.1, 0.2, 0.03, 0, 0, 0.19); kit.box(p, kit.window, 0.08, 0.08, 0.03, 0.11, 0.14, 0.155)
  kit.rod(p, '#5b4a3c', [0, 0.3, 0], [0, 1.65, 0], 0.03); for (const s of [-1, 1]) kit.rod(p, '#8d929c', [s * 0.45, 0.02, -0.12], [0, 1.4, 0], 0.007)
  return [0, 1, 2].flatMap((i) => [-1, 1].map((s) => { const f = kit.live(p, s * 0.03, 0.75 + i * 0.36, 0.02), box = kit.box(f, '#241f2c', 0.34, 0.13, 0.03, s * 0.19, -0.065, 0); kit.box(f, '#f4d35e', 0.3, 0.09, 0.035, s * 0.19, -0.045, 0); box.name = 'flap'; return { f, s } }))
}
/** Milnbrygga: a long white wharf on poles, with a red tiled roof and two hoists. The water is in front. */
export function milnbrygga(kit: Kit, p: P, long = 3) {
  const g = kit.group(p), white = '#f3efe3', a = long / 2, W = 0.42
  for (let i = 0; i < 12; i++) kit.rod(g, '#5d4c3e', [lerp(-a + 0.06, a - 0.06, i / 11), -0.3, W - 0.04], [lerp(-a + 0.06, a - 0.06, i / 11), 0.2, W - 0.04], 0.03)
  kit.box(g, '#8a7a66', long + 0.06, 0.05, W * 2 + 0.06, 0, 0.16, 0)
  kit.box(g, white, long, 0.62, W * 2, 0, 0.2, 0); const top = kit.cut(g, white, [[-W, 0], [W, 0], [0, 0.42]], long, 0, 0.82, 0); top.rotation.y = Q
  for (const s of [-1, 1]) { const r = kit.box(g, '#a9472f', long + 0.12, 0.05, 0.64, 0, 1.01, s * 0.23); r.rotation.x = s * 0.785 }
  for (const x of [-a * 0.42, a * 0.42]) {
    kit.box(g, white, 0.34, 0.5, 0.5, x, 0.78, 0.2); kit.cut(g, white, [[-0.17, 0], [0.17, 0], [0, 0.2]], 0.56, x, 1.28, 0.21); for (const s of [-1, 1]) { const r = kit.box(g, '#a9472f', 0.28, 0.035, 0.62, x + s * 0.095, 1.36, 0.21); r.rotation.z = -s * 0.87 }
    kit.box(g, '#6b4a35', 0.05, 0.05, 0.3, x, 1.24, 0.56); kit.box(g, '#3a3340', 0.16, 0.2, 0.03, x, 0.95, 0.45)
    for (const y of [0.26, 0.56]) kit.box(g, '#e6c14f', 0.17, 0.2, 0.03, x, y, W + 0.005)
  }
  for (let i = 0; i < 9; i++) if (i !== 2 && i !== 6) for (const y of [0.32, 0.6]) kit.box(g, kit.window, 0.1, 0.12, 0.03, lerp(-a + 0.2, a - 0.2, i / 8), y, W + 0.005)
  return g
}
/** The workshop at Mellemværftet: bricks in a black frame, red boards at the end. */
export function workshop(kit: Kit, p: P) {
  const g = kit.group(p), L = 1.9
  kit.box(g, '#b07a5c', L, 0.62, 0.62); const loft = kit.cut(g, '#b23a2e', [[-0.32, 0], [0.32, 0], [0, 0.32]], L + 0.02, 0, 0.62, 0); loft.rotation.y = Q
  for (const s of [-1, 1]) { const r = kit.box(g, '#6f747b', L + 0.12, 0.04, 0.5, 0, 0.77, s * 0.17); r.rotation.x = s * 0.785 }
  for (const y of [0, 0.3, 0.58]) kit.box(g, '#26232b', L + 0.02, 0.035, 0.65, 0, y, 0); for (let i = 0; i < 9; i++) kit.box(g, '#26232b', 0.035, 0.62, 0.65, lerp(-L / 2, L / 2, i / 8), 0, 0)
  for (let i = 0; i < 8; i++) for (const y of [0.09, 0.38]) if (y > 0.1 || (i !== 2 && i !== 6)) kit.box(g, kit.window, 0.13, 0.16, 0.66, lerp(-L / 2, L / 2, (i + 0.5) / 8), y, 0)
  for (const i of [2, 6]) kit.box(g, '#c8452f', 0.2, 0.27, 0.67, lerp(-L / 2, L / 2, (i + 0.5) / 8), 0.02, 0)
  kit.disk(g, '#9c5a48', 0.06, 0.5, 0.55, 0.75, -0.1, 0.05, 8)
  return g
}
/** The stave church on Grip: red boards, slate roof, a spire with a weathercock. */
export function gripChurch(kit: Kit, p: P) {
  const g = kit.group(p), red = '#c0432b', slate = '#a7aba6'
  kit.house(g, red, 0, 0, { w: 0.4, d: 0.72, h: 0.26, pitch: 0.62, roof: slate, chimney: false, door: false, trim: red }); kit.box(g, red, 0.23, 0.34, 0.23, 0, 0.4, 0.22); kit.cone(g, '#8f7d62', 0.2, 0.5, 0, 0.74, 0.22, 4).rotation.y = Math.PI / 4
  kit.rod(g, '#3b3f4a', [0, 1.2, 0.22], [0, 1.36, 0.22], 0.008); kit.box(g, '#3b3f4a', 0.09, 0.03, 0.008, 0.03, 1.32, 0.22)
  kit.house(g, red, 0, 0.44, { w: 0.24, d: 0.2, h: 0.16, roof: slate, chimney: false, door: false, trim: red }); kit.box(g, '#5a2a22', 0.12, 0.15, 0.02, 0, 0, 0.55)
  return g
}
/** Nordlandet Church: grey stone with a square tower. */
export function stoneChurch(kit: Kit, p: P) {
  const g = kit.group(p), stone = '#a5a39b'
  kit.house(g, stone, 0, 0, { w: 0.55, d: 0.95, h: 0.4, pitch: 0.8, roof: '#56616a', chimney: false, trim: '#cfcbbf', door: false }); kit.box(g, '#989790', 0.36, 0.95, 0.36, 0, 0, 0.55); kit.cone(g, '#5f8f80', 0.3, 0.5, 0, 0.95, 0.55, 4).rotation.y = Math.PI / 4
  kit.box(g, kit.window, 0.1, 0.2, 0.03, 0, 0.62, 0.73); kit.box(g, '#5a4438', 0.13, 0.2, 0.03, 0, 0, 0.73)
  return g
}
/** A bridge from a to b, both [x, y, z], arched up to `top`. */
export function bridge(kit: Kit, p: P, a: [number, number, number], b: [number, number, number], top: number, piers: number[]) {
  const n = 16, at = (k: number): [number, number, number] => [lerp(a[0], b[0], k), lerp(a[1], b[1], k) + top * Math.sin(Math.PI * k), lerp(a[2], b[2], k)], turn = Math.atan2(-(b[2] - a[2]), b[0] - a[0])
  for (let i = 0; i < n; i++) {
    const u = at(i / n), v = at((i + 1) / n), len = Math.hypot(v[0] - u[0], v[1] - u[1], v[2] - u[2]), g = kit.group(p, (u[0] + v[0]) / 2, (u[1] + v[1]) / 2, (u[2] + v[2]) / 2)
    g.rotation.set(0, turn, Math.asin((v[1] - u[1]) / len), 'YXZ'); kit.box(g, '#cfcbc0', len + 0.02, 0.07, 0.38, 0, -0.07, 0); kit.box(g, '#5c5f68', len + 0.02, 0.012, 0.28); for (const s of [-1, 1]) kit.box(g, '#8d959c', len + 0.02, 0.07, 0.015, 0, 0, s * 0.18)
  }
  for (const k of piers) { const v = at(k); kit.box(p, '#bdb9ae', 0.12, v[1] + 0.25, 0.3, v[0], -0.3, v[2]).rotation.y = turn }
  return at
}
