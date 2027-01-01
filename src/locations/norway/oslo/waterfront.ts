// The harbour promenade, from Filipstad to Sørenga, and what stands along it.
// Nobel Peace Center: https://no.wikipedia.org/wiki/Nobels_Fredssenter. Christian Radich lies under the fortress: https://www.visitoslo.com/no/attraksjon/christian-radich
// SALT is built like the racks for drying fish: https://www.visitoslo.com/attraction/salt. The sea bath: https://no.wikipedia.org/wiki/S%C3%B8renga_sj%C3%B8bad
import type * as T from 'three'
import { dice, lerp } from '@/engine/ease'
import type { Kit, P2 } from '@/engine/kit'

type G3 = T.Object3D
type Tree = (p: G3, x: number, z: number, h: number, y: number) => void
/** The corners of the shore, in the order they come from the west. The promenade runs along all of them. */
const TJUV = 4, BRYGGA = 5, AKER = 6, HALL = 7, FORT = 9, RADICH = 11, VIPPE = 12, LANG = 14, OPERA = 16, MUNCH = 19
/** How far the quay reaches out over the water at each corner, where it is more than usual: round the fortress, which stands on the edge, and where the land behind it is rounder than the quay. */
const OUT: Record<number, number> = { [TJUV]: 0.24, [BRYGGA]: 0.14, [FORT]: 0.5, [FORT + 1]: 0.7, [RADICH]: 0.45, [VIPPE + 1]: 0.24, [MUNCH]: 0.14, [MUNCH + 1]: 0.2 }
/** New houses at Tjuvholmen and behind Aker Brygge: where, how wide, deep and high, and the colour. */
const HOMES = [[-8.75, 4.95, 0.56, 0.5, 0.78, '#7a5648'], [-9.5, 4.55, 0.5, 0.5, 0.96, '#dfe3e0'], [-10.2, 4.75, 0.5, 0.46, 0.66, '#5d6a72'], [-10.85, 4.5, 0.5, 0.5, 0.8, '#c9b08c'], [-8.72, 4.1, 0.6, 0.46, 0.66, '#e9e2d3']] as const
const PEACE: P2 = [-5.2, 1.66], SALT = { at: 0.6, off: -0.78 }
/** Where the pier of Sørenga begins and ends. */
const PIER: [P2, P2] = [[9, 10.45], [7.3, 11.95]]

export const waterside: [number, number, number][] = [...HOMES.map(([x, z]): [number, number, number] => [x, z, 0.92]), [-7.6, 3.75, 1.05], [-7, 3.45, 0.9], [...PEACE, 1.1], [2.65, 8.75, 1.35], [2.85, 8.1, 1.1]]

export function waterfront(kit: Kit, root: G3, G: number, shore: P2[], tree: Tree, free: (x: number, z: number) => boolean, every: (f: (t: number) => void) => void) {
  const stone = '#d5cebf', wood = '#b08a62', white = '#f6f3ea'
  const way = (i: number) => { const [a, b] = [shore[i], shore[i + 1]], n = Math.hypot(b[0] - a[0], b[1] - a[1]); return { ux: (b[0] - a[0]) / n, uz: (b[1] - a[1]) / n, n } }
  /** A place on the quay between corner i and the next. +x goes along it to the east, +z out over the water. */
  const spot = (i: number, k: number, off: number, y = G + 0.04) => { const { ux, uz } = way(i), [a, b] = [shore[i], shore[i + 1]], g = kit.group(root, lerp(a[0], b[0], k) - uz * off, y, lerp(a[1], b[1], k) + ux * off); g.rotation.y = Math.atan2(-uz, ux); return g }
  /** The shore moved sideways, with the corners kept. */
  const beside = (off: (i: number) => number) => shore.map(([x, z], i): P2 => {
    const a = way(Math.max(0, i - 1)), b = way(Math.min(shore.length - 2, i)), nx = -a.uz - b.uz, nz = a.ux + b.ux, n = Math.hypot(nx, nz), stretch = Math.min(1.6, 1 / Math.max(0.3, (-a.uz * nx + a.ux * nz) / n))
    return [x + (nx / n) * off(i) * stretch, z + (nz / n) * off(i) * stretch]
  })
  const out = (i: number) => OUT[i] ?? 0.08
  const strip = (c: string, from: (i: number) => number, to: (i: number) => number, y: number, h: number) => kit.area(root, c, [...beside(to), ...beside(from).reverse()], { y, h, soft: false })
  strip('#a79f90', () => -0.1, out, -0.06, G + 0.07); strip(stone, () => -0.36, (i) => out(i) - 0.012, G - 0.02, 0.055); strip(wood, (i) => out(i) - 0.13, (i) => out(i) + 0.012, G, 0.045)

  const bollard = (g: G3, x: number, z: number) => { kit.disk(g, '#33394a', 0.022, 0.05, x, 0, z, 0.018, 8); kit.disk(g, '#33394a', 0.03, 0.014, x, 0.05, z, 0.03, 8) }
  const bench = (g: G3, x: number, z: number, face = 1) => { kit.box(g, '#8a5c3a', 0.2, 0.014, 0.06, x, 0.05, z); kit.box(g, '#8a5c3a', 0.2, 0.06, 0.012, x, 0.06, z - face * 0.033); for (const s of [-0.07, 0.07]) kit.box(g, '#4a5058', 0.014, 0.05, 0.05, x + s, 0, z) }
  for (let i = 0; i < shore.length - 1; i++) {
    const { n } = way(i), many = Math.round(n / 0.5)
    for (let j = 0; j < many; j++) {
      const g = spot(i, (j + 0.5) / many, 0), o = lerp(out(i), out(i + 1), (j + 0.5) / many)
      if (!free(g.position.x, g.position.z)) continue
      bollard(g, 0, o - 0.05)
      if (i !== OPERA && i !== HALL && i !== TJUV) { if (j % 3 === 1) bench(g, 0.12, -0.2); if (j % 3 === 2 && i !== TJUV - 1 && i !== FORT + 1) kit.lamp(g, 0, -0.28, 0, 0.5) }
      kit.box(g, '#2b2f37', 0.05, 0.11, 0.03, 0.2, -0.22, o + 0.012) // a fender
    }
  }

  // ---------- houses ----------
  /** Glass and balconies, and a garden on the roof. Its front is at +z. */
  const modern = (g: G3, w: number, d: number, h: number, c: string, n: number) => {
    const floors = Math.max(3, Math.round(h / 0.155)), step = h / floors, lit = (k: number) => (dice(n, k) < 0.62 ? kit.window : kit.windowOff)
    kit.box(g, stone, w + 0.12, 0.03, d + 0.12); kit.box(g, c, w, h, d)
    for (let f = 0; f < floors; f++) {
      const y = f * step + 0.04
      for (const k of [-0.25, 0.25]) { kit.box(g, lit(f * 5 + k), w * 0.43, step * 0.56, d + 0.012, k * w, y, 0); kit.box(g, lit(f * 7 + k), w + 0.012, step * 0.56, d * 0.4, 0, y, k * d) }
      if (f) for (const s of [-1, 1]) kit.box(g, white, w * 0.36, 0.045, 0.07, (f % 2 ? -0.22 : 0.22) * w, y - 0.03, s * (d / 2 + 0.03))
    }
    kit.box(g, white, w + 0.03, 0.025, d + 0.03, 0, h, 0); kit.box(g, '#8fb07a', w - 0.08, 0.02, d - 0.08, 0, h + 0.018, 0); kit.box(g, kit.window, w * 0.36, 0.1, d * 0.5, -w * 0.18, h + 0.02, 0); kit.box(g, white, w * 0.42, 0.018, d * 0.58, -w * 0.18, h + 0.12, 0)
  }
  HOMES.forEach(([x, z, w, d, h, c], i) => { const g = kit.group(root, x, G, z); g.rotation.y = [1.17, 0.35, 0.35, 0.35, 0.5][i]; modern(g, w, d, h, c, i + 3) })

  // Aker Brygge: the halls of the old shipyard, in brick, with tall windows towards the boats and restaurants in front.
  const arch = (w: number, h: number): P2[] => [[-w / 2, 0], [w / 2, 0], ...Array.from({ length: 7 }, (_, i): P2 => { const a = (i / 6) * Math.PI; return [(Math.cos(a) * w) / 2, h - w / 2 + (Math.sin(a) * w) / 2] })]
  const shed = (g: G3, w: number, d: number, h: number, c: string) => {
    const rise = w * 0.3, a = w / 2
    kit.cut(g, c, [[-a, 0], [a, 0], [a, h], [0, h + rise], [-a, h]], d); kit.cut(g, '#5f646c', [[-a - 0.03, h - 0.015], [0, h + rise], [a + 0.03, h - 0.015], [a + 0.03, h + 0.025], [0, h + rise + 0.04], [-a - 0.03, h + 0.025]], d + 0.05)
    for (const x of [-0.3, 0, 0.3]) { kit.cut(g, '#e8d5b5', arch(0.135, h * 0.72), d + 0.012, x * w, 0.06, 0); kit.cut(g, kit.window, arch(0.1, h * 0.66), d + 0.024, x * w, 0.07, 0) }
    for (const k of [-0.28, 0, 0.28]) kit.box(g, kit.window, w + 0.012, h * 0.45, d * 0.15, 0, h * 0.28, k * d)
    kit.disk(g, kit.window, 0.045, d + 0.02, 0, h + rise * 0.32, -d / 2 - 0.01, 0.045, 14).rotation.x = Math.PI / 2
  }
  for (const [k, w, d, h, c] of [[0.07, 0.56, 0.66, 0.5, '#b5533c'], [0.25, 0.52, 0.58, 0.44, '#a4523c'], [0.415, 0.46, 0.34, 0.4, '#c06a48']] as const) shed(spot(AKER, k, -0.42 - d / 2, G), w, d, h, c)
  // Two sheds on the quay at Vippetangen, and trees behind them.
  for (const [k, c] of [[0.34, '#e6c9a0'], [0.52, '#8fa9ba']] as const) shed(spot(RADICH, k, -0.78, G + 0.02), 0.5, 0.5, 0.26, c)
  for (let i = 0; i < 5; i++) tree(spot(RADICH, 0.24 + i * 0.1, -1.28, G), 0, 0, 0.55 + 0.12 * dice(i, 8), 0.02)
  const parasol = (g: G3, x: number, z: number, c: string) => { kit.rod(g, '#f4efe2', [x, 0, z], [x, 0.28, z], 0.008); kit.cone(g, c, 0.15, 0.07, x, 0.25, z, 8); kit.disk(g, '#f4efe2', 0.055, 0.012, x, 0.1, z); for (const s of [-1, 1]) kit.box(g, '#8a5c3a', 0.04, 0.065, 0.04, x + s * 0.09, 0, z) }
  ;['#d8573c', '#f6f1e4', '#3b7ea1', '#f2b632', '#f6f1e4', '#5b8f6a'].forEach((c, i) => parasol(spot(AKER, 0.03 + i * 0.085, -0.27), 0, 0, c))

  // The glass lift on Tjuvholmen.
  const lift = spot(BRYGGA, 0.2, -0.2, G), TOP = 1.9; for (const x of [-1, 1]) for (const z of [-1, 1]) kit.rod(lift, '#dfe6ea', [x * 0.075, 0, z * 0.075], [x * 0.075, TOP, z * 0.075], 0.012)
  for (let y = 0; y < TOP - 0.1; y += 0.19) { kit.rod(lift, '#dfe6ea', [-0.075, y, 0.075], [0.075, y + 0.19, 0.075], 0.007); kit.rod(lift, '#dfe6ea', [0.075, y, -0.075], [-0.075, y + 0.19, -0.075], 0.007); kit.box(lift, '#dfe6ea', 0.17, 0.012, 0.17, 0, y, 0) }
  kit.box(lift, '#cfd8dc', 0.3, 0.025, 0.3, 0, TOP, 0); kit.box(lift, kit.glass('#bfe0ea', 0.45), 0.28, 0.1, 0.28, 0, TOP + 0.025, 0)
  const car = kit.live(lift); kit.box(car, kit.glow('#ffe2a0', '#8fc0d2'), 0.12, 0.17, 0.12)
  every((t) => { car.position.y = lerp(0.02, TOP - 0.18, 0.5 - 0.5 * Math.cos(t * 0.22)) })

  // ---------- the Nobel Peace Center: a railway station once ----------
  const peace = kit.group(root, PEACE[0], G, PEACE[1]), cream = '#f3e2b3', trim = '#fffaf0', slate = '#6b757d'
  kit.box(peace, stone, 1.2, 0.05, 0.62); kit.box(peace, cream, 1.08, 0.3, 0.38, 0, 0.04, -0.03); kit.box(peace, trim, 1.12, 0.025, 0.42, 0, 0.34, -0.03); kit.box(peace, slate, 1.02, 0.05, 0.34, 0, 0.36, -0.03)
  kit.box(peace, cream, 0.42, 0.48, 0.44, 0, 0.04, 0); kit.box(peace, trim, 0.46, 0.025, 0.47, 0, 0.51, 0)
  for (const x of [-0.235, 0.235]) { kit.box(peace, cream, 0.15, 0.64, 0.16, x, 0.04, 0.16); kit.box(peace, trim, 0.19, 0.025, 0.2, x, 0.68, 0.16); kit.cone(peace, slate, 0.12, 0.07, x, 0.7, 0.16, 4).rotation.y = Math.PI / 4; kit.cut(peace, kit.window, arch(0.065, 0.13), 0.172, x, 0.5, 0.16); kit.box(peace, '#2f5a86', 0.05, 0.3, 0.008, x, 0.15, 0.246) }
  for (const x of [-0.105, 0, 0.105]) { kit.cut(peace, '#33405a', arch(0.07, 0.16), 0.012, x, 0.05, 0.222); kit.cut(peace, kit.window, arch(0.065, 0.13), 0.012, x, 0.26, 0.222) }
  for (const s of [-1, 1]) for (const k of [0.36, 0.48]) for (const y of [0.08, 0.22]) kit.box(peace, kit.window, 0.05, 0.09, 0.39, s * k, y, -0.03)

  // ---------- boats at their moorings ----------
  /** A small boat that stays where it is. The bow points along +x. */
  const craft = (p: G3, x: number, z: number, turn: number, len: number, hull: string, { cabin = white, mast = 0, y = 0 } = {}) => {
    const g = kit.group(p, x, y, z), a = len / 2, b = len * 0.15; g.rotation.y = turn
    kit.area(g, hull, [[-a, -b], [a * 0.3, -b], [a, 0], [a * 0.3, b], [-a, b]], { y: -0.04, h: 0.05 + len * 0.13, soft: false }); const top = len * 0.13 + 0.01
    kit.box(g, wood, len * 0.66, 0.008, b * 1.5, -len * 0.12, top, 0)
    if (cabin) { kit.box(g, cabin, len * 0.36, len * 0.13, b * 1.2, -len * 0.08, top, 0); kit.box(g, kit.window, len * 0.37, len * 0.055, b * 1.23, -len * 0.08, top + len * 0.05, 0) }
    for (let i = 0; i < mast; i++) { const m = len * (mast > 1 ? 0.22 - i * 0.42 : 0.1); kit.rod(g, '#8a6242', [m, top, 0], [m, top + len * 0.95, 0], 0.009); kit.rod(g, '#f4efe2', [m, top + len * 0.2, 0], [m - len * 0.33, top + len * 0.2, 0], 0.016) }
    return g
  }
  const marina = kit.live(root)
  ;[0.07, 0.33, 0.59].forEach((k, p) => {
    const quay = spot(AKER, k, 0, 0), berth = kit.group(marina, quay.position.x, 0, quay.position.z); berth.rotation.y = quay.rotation.y
    kit.box(quay, wood, 0.1, 0.05, 1, 0, 0.05, 0.58); for (const z of [0.5, 1.02]) kit.disk(quay, '#6b5a48', 0.02, 0.26, 0.05, -0.05, z, 0.02, 7)
    for (const s of p < 2 ? [-1, 1] : [-1]) for (let j = 0; j < 3; j++) { const n = p * 7 + j * 3 + s; craft(berth, s * 0.23, 0.36 + j * 0.27, s > 0 ? 0 : Math.PI, 0.31 + 0.05 * dice(n, 1), ['#f7f6f0', '#23407a', '#f7f6f0', '#a8323a', '#f7f6f0', '#2f5a54'][Math.floor(dice(n, 2) * 6)], dice(n, 3) < 0.5 ? { cabin: '', mast: 1 } : {}) }
  })
  every((t) => { marina.position.y = 0.01 * Math.sin(t * 1.1) })
  // The piers in front of the City Hall, with the boats to the islands and an old sailing ship.
  for (const x of [-5.4, -3.45]) { kit.box(root, '#a79f90', 0.26, 0.2, 1.75, x, G - 0.2, 3.66); kit.box(root, wood, 0.27, 0.02, 1.76, x, G - 0.01, 3.66); for (let z = 3.3; z < 4.6; z += 0.4) for (const s of [-1, 1]) { const g = kit.group(root, x + s * 0.1, G + 0.01, z); bollard(g, 0, 0) } kit.lamp(root, x, 4.42, G, 0.5) }
  craft(root, -5.73, 3.95, -Math.PI / 2, 0.95, '#6b3f2c', { cabin: '', mast: 2 }); craft(root, -3.13, 3.5, Math.PI / 2, 0.72, '#f7f6f0')
  { const g = kit.group(root, -5.4, G + 0.01, 3.2); kit.box(g, '#23407a', 0.16, 0.16, 0.14); kit.box(g, white, 0.2, 0.02, 0.18, 0, 0.16, 0); kit.box(g, kit.window, 0.1, 0.07, 0.15, 0, 0.06, 0) }

  // ---------- Christian Radich, a full-rigged ship ----------
  const radich = spot(RADICH, 0.36, 0.54, 0), L = 1.75, B = 0.15, hull = (k: number, w: number): P2[] => [[-0.5 * L * k, -B * 0.6 * w], [-0.4 * L * k, -B * w], [0.22 * L * k, -B * w], [0.4 * L * k, -B * 0.5 * w], [0.5 * L * k, 0], [0.4 * L * k, B * 0.5 * w], [0.22 * L * k, B * w], [-0.4 * L * k, B * w], [-0.5 * L * k, B * 0.6 * w]]
  kit.area(radich, '#f7f6f0', hull(1, 1), { y: -0.05, h: 0.26, soft: false }); kit.area(radich, '#2b2f37', hull(1.003, 1.02), { y: -0.05, h: 0.09, soft: false }); kit.area(radich, wood, hull(0.96, 0.88), { y: 0.19, h: 0.03, soft: false })
  for (const x of [-0.42, 0.14]) { kit.box(radich, white, 0.26, 0.07, 0.15, x, 0.22, 0); kit.box(radich, kit.window, 0.2, 0.03, 0.156, x, 0.245, 0) }
  kit.rod(radich, '#c9a06a', [L * 0.46, 0.2, 0], [L * 0.66, 0.34, 0], 0.014)
  const masts = [[0.5, 1.2], [-0.05, 1.32], [-0.57, 1.1]] as const
  for (const [x, h] of masts) {
    kit.rod(radich, '#c9a06a', [x, 0.2, 0], [x, 0.2 + h, 0], 0.014)
    for (const k of [0.34, 0.52, 0.68, 0.82]) { const w = 0.34 * (1.18 - k * 0.72); kit.rod(radich, '#8a6242', [x + 0.02, 0.2 + h * k, -w], [x + 0.02, 0.2 + h * k, w], 0.009); kit.rod(radich, '#f7f3e6', [x + 0.022, 0.216 + h * k, -w * 0.88], [x + 0.022, 0.216 + h * k, w * 0.88], 0.015) }
    for (const s of [-1, 1]) for (const a of [-0.07, 0.05]) kit.rod(radich, '#5d626b', [x + a, 0.21, s * B * 0.95], [x, 0.2 + h * 0.66, 0], 0.004)
  }
  for (const [a, b] of [[[L * 0.66, 0.34], [0.5, 1.25]], [[0.5, 1.3], [-0.05, 0.9]], [[-0.05, 1.4], [-0.57, 0.85]]] as const) kit.rod(radich, '#5d626b', [a[0], a[1], 0], [b[0], b[1], 0], 0.004)
  kit.flag(radich, -L * 0.48, 0.2, 0, { h: 0.34 }); kit.box(radich, '#c9a06a', 0.07, 0.015, 0.2, -0.2, 0.3, -0.2)

  // ---------- SALT ----------
  const salt = spot(LANG, SALT.at, SALT.off, G), pole = '#b48a5c'
  const rack = (g: G3, x: number, z: number, long: number, a: number, h: number) => {
    const n = Math.round(long / 0.16)
    for (let i = 0; i <= n; i++) { const u = x - long / 2 + (long * i) / n; for (const s of [-1, 1]) kit.rod(g, i % 2 ? pole : '#9a7448', [u, 0, z + s * a], [u, h * 1.08, z - s * a * 0.08], 0.013) }
    for (const s of [-1, 1]) for (const k of [0.3, 0.52, 0.74, 0.98]) kit.rod(g, pole, [x - long / 2 - 0.04, h * k, z + s * a * (1 - k)], [x + long / 2 + 0.04, h * k, z + s * a * (1 - k)], 0.01)
    for (let i = 0; i < n; i++) for (const s of [-1, 1]) if (dice(i, s + 3) < 0.6) kit.box(g, '#d8c9a8', 0.03, 0.08, 0.012, x - long / 2 + (long * (i + 0.5)) / n, h * 0.52 - 0.085, z + s * a * 0.48)
  }
  kit.box(salt, wood, 1.75, 0.035, 1); rack(salt, 0.1, -0.2, 1.3, 0.3, 0.72); rack(salt, -0.55, 0.27, 0.5, 0.2, 0.46)
  kit.house(salt, '#8f4a34', 0.15, 0.28, { w: 0.24, d: 0.24, h: 0.15, y: 0.035, roof: '#4e4a48', pitch: 0.16, chimney: false }); kit.box(salt, '#2b2f37', 0.3, 0.14, 0.17, 0.6, 0.035, 0.3); kit.box(salt, '#ffdf9a', 0.2, 0.06, 0.18, 0.6, 0.08, 0.3)
  for (let i = 0; i < 7; i++) kit.ball(salt, kit.glow('#ffd58a', '#fff3d6'), 0.017, -0.5 + i * 0.2, 0.4 - 0.06 * Math.sin((i / 6) * Math.PI), 0.1)

  // ---------- Bjørvika ----------
  for (const [i, n, off] of [[LANG, 4, -0.5], [OPERA - 1, 6, -0.52], [OPERA, 5, -0.5], [MUNCH - 1, 3, -0.55]] as const) for (let j = 0; j < n; j++) { const k = i === LANG ? 0.05 + j * 0.1 : (j + 0.5) / n, g = spot(i, k, off, G); kit.box(g, '#8f8672', 0.15, 0.06, 0.15); tree(g, 0, 0, 0.5 + 0.1 * dice(j, i), 0.03) }

  // ---------- Sørenga ----------
  kit.area(root, '#a79f90', [[9.3, 10], [9.4, 11.2], [7.7, 12.6], [6.8, 11.9], [7.7, 11]], { y: -0.05, h: G + 0.05, soft: false }); kit.area(root, wood, [[9.3, 10.02], [9.39, 11.19], [7.7, 12.58], [6.82, 11.9], [7.71, 11.02]], { y: G - 0.02, h: 0.045, soft: false })
  const [[ax, az], [bx, bz]] = PIER, long = Math.hypot(bx - ax, bz - az), turn = Math.atan2(az - bz, bx - ax), pier = (s: number, off: number, y: number) => { const g = kit.group(root, ax + ((bx - ax) * s - (bz - az) * off) / long, y, az + ((bz - az) * s + (bx - ax) * off) / long); g.rotation.y = turn; return g }
  ;[['#e9e2d3', 0.8], ['#a7553f', 0.64], ['#5d6a72', 0.74], ['#d9c7a4', 0.5]].forEach(([c, h], i) => { const g = pier(0.1 + i * 0.6, 0, G + 0.02); modern(g, 0.42, 0.52, h as number, c as string, i + 21); if (i < 3) tree(g, 0.3, 0.12, 0.42, 0) })
  // The sea bath floats at the end of it: a long deck with two pools, a diving tower, and everybody in the sun.
  const bath = pier(long + 1.06, 0.05, 0), pool = kit.water('#3fb3c9', '#b5ecf2')
  for (const [w, d, x, z] of [[1.5, 0.1, 0, -0.28], [1.5, 0.1, 0, 0.28], [0.1, 0.5, -0.7, 0], [0.1, 0.5, 0.7, 0], [0.12, 0.5, 0.15, 0]]) kit.box(bath, '#c9a67a', w, 0.16, d, x, -0.04, z)
  kit.box(bath, pool, 0.76, 0.05, 0.46, -0.28, -0.01, 0); kit.box(bath, pool, 0.46, 0.05, 0.46, 0.43, -0.01, 0); for (const z of [-0.1, 0, 0.1]) kit.box(bath, '#f6d23c', 0.7, 0.006, 0.01, -0.28, 0.041, z)
  for (let i = 0; i < 3; i++) kit.box(bath, wood, 0.42, 0.05 * (3 - i), 0.05, -0.45, 0.12, -0.31 + i * 0.045)
  for (const s of [-1, 1]) kit.rod(bath, white, [0.7 + s * 0.035, 0.1, 0.2], [0.7 + s * 0.035, 0.5, 0.2], 0.01); for (const y of [0.28, 0.48]) kit.box(bath, white, 0.24, 0.015, 0.1, 0.62, y, 0.2)
  ;[[-0.5, 0.3, '#e0442f'], [-0.35, 0.29, '#3b7ea1'], [0.1, 0.28, '#e9b23b']].forEach(([x, z, c], i) => kit.box(bath, c as string, 0.07, 0.008, 0.16, x as number, 0.12, z as number).rotateY(i * 0.3))

  // ---------- people ----------
  const skin = '#f0c09a', folk: [G3, number, string][] = [[spot(AKER, 0.2, -0.12), 1.2, '#d8573c'], [spot(AKER, 0.24, -0.13), -1.2, '#3b7ea1'], [spot(AKER, 0.62, -0.1), 1.5, '#8a5a9e'], [spot(TJUV, 0.4, -0.15), 0.2, '#e0a63c'], [spot(HALL, 0.4, -0.02), 3, '#5b8f6a'], [spot(FORT, 0.5, 0.2), 1.6, '#c4604a'], [spot(RADICH, 0.3, -0.2), 0, '#33405a'], [spot(VIPPE, 0.5, 0), 0.1, '#2f5a54'], [spot(LANG, 0.5, -0.1), 1.4, '#d8405a'], [spot(LANG, 0.76, -0.2), 2.8, '#e9b23b'], [spot(OPERA, 0.25, -0.15), 1.5, '#3b7ea1'], [spot(MUNCH, 0.4, -0.2), -1.3, '#d8573c']]
  for (const [g, face, coat] of folk) kit.person(g, 0, 0, 0, { coat, size: 0.5, turn: face })
  kit.person(bath, 0.2, 0.12, -0.28, { coat: skin, trousers: '#e0442f', size: 0.45, turn: 2 }); kit.person(bath, 0.56, 0.49, 0.2, { coat: skin, trousers: '#2f6fa0', size: 0.45, turn: -1.5 })
}
