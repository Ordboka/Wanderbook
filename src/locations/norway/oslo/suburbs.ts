// The satellite towns in the east. Every one was built in its own years, and looks like it: low blocks with tiled roofs around a green at Lambertseter and Manglerud,
// tall twins on a meadow at Tveita, a long wall of homes and grey towers at Ammerud, white stairs in the forest at Romsås.
// https://no.wikipedia.org/wiki/Lambertseter https://no.wikipedia.org/wiki/Tveita https://no.wikipedia.org/wiki/Ammerud https://no.wikipedia.org/wiki/Roms%C3%A5s
// The stadium at Valle: https://no.wikipedia.org/wiki/Intility_Arena. Vålerenga church: https://no.wikipedia.org/wiki/V%C3%A5lerenga_kirke
import type * as T from 'three'
import { TAU, dice, lerp } from '@/engine/ease'
import type { Kit, P2 } from '@/engine/kit'
import { within as inside } from '@/engine/border'
import { pack } from './districts'

type G3 = T.Object3D
type Tree = (p: G3, x: number, z: number, h: number, y: number) => void
interface Land {
  G: number
  up: (x: number, z: number) => number
  /** Is a rectangle here clear of everything, and inside the zone? */
  fits: (x: number, z: number, w: number, d: number, turn: number, zone: P2[]) => boolean
  spots: (x: number, z: number, w: number, d: number, turn: number) => [number, number, number][]
  take: (x: number, z: number, r: number) => void
  /** Is there room for a tree? */
  open: (x: number, z: number, r: number) => boolean
  tree: Tree
  fir: Tree
}
const ALL: P2[] = [[-60, -60], [60, -60], [60, 60], [-60, 60]]
const PALE = ['#f4f0e6', '#efe2c4', '#e6e9e4', '#f0d9b0', '#e9d3c2'], FRONT = ['#c8553d', '#4f87a0', '#e0a63c', '#6f9466', '#f4f0e6']
/** The fields and estates, and how they are turned. */
const GARDENS: [P2[], number][] = [[[[14.2, 6], [18, 6], [17.8, 12.6], [19, 16], [12.4, 21], [12.6, 13]], 0.2]]
const HIGH: [P2[], number][] = [[[[12.6, -10.6], [16, -12.2], [21, -13.4], [24.4, -9.6], [24.4, -6], [18, -7.6], [14.5, -8.2]], 0.35]]
const SLOPE: P2[] = [[13.4, -17.4], [16, -18.8], [19.6, -20], [22.8, -14], [18.4, -13], [16, -12.2]], TVEITA: P2[] = [[19, -1.4], [23.4, -5.4], [24.8, -1], [24.6, 3.4], [18.6, 3.4]]

export function suburbs(kit: Kit, root: G3, land: Land) {
  const { G, up, tree, fir } = land, pick = <X>(list: readonly X[], n: number, k: number) => list[Math.floor(dice(n, k) * list.length)], lit = (n: number, k: number) => (dice(n, k) < 0.6 ? kit.window : kit.windowOff)
  const claim = (x: number, z: number, w: number, d: number, turn: number, r = 0.1) => { for (const [a, b, c] of land.spots(x, z, Math.max(w, d), Math.min(w, d), w < d ? turn + Math.PI / 2 : turn)) land.take(a, b, c + r) }
  const level = (x: number, z: number, r: number) => [[0, 0], [r, r], [-r, r], [r, -r], [-r, -r]].every(([a, b]) => up(x + a, z + b) < G + 0.06)
  /** The nearest free and level spot. */
  const seek = (x: number, z: number, w: number, d: number, turn: number, far = 2.6): P2 | null => {
    for (let r = 0; r <= far; r += 0.2) for (let i = 0; i < (r ? 14 : 1); i++) { const a = (i / 14) * TAU, u = x + Math.cos(a) * r, v = z + Math.sin(a) * r; if (land.fits(u, v, w, d, turn, ALL) && level(u, v, Math.min(w, d) / 2)) { claim(u, v, w, d, turn); return [u, v] } }
    return null
  }
  const group = (x: number, z: number, turn: number, y = up(x, z) - 0.02) => { const g = kit.group(root, x, y, z); g.rotation.y = turn; return g }

  // ---------- the kinds of houses. The front, with the balconies, is at +z ----------
  const FLOOR = 0.155
  /** Three or four floors and a tiled roof, balconies one above the other. */
  const lamella = (p: G3, x: number, z: number, turn: number, w: number, floors: number, n: number, wall = pick(PALE, n, 1)) => {
    const g = kit.group(p, x, 0, z), h = floors * FLOOR + 0.04, d = 0.36, front = pick(FRONT, n, 2), stairs = Math.round(w / 0.55); g.rotation.y = turn
    kit.box(g, '#cfc8bb', w + 0.04, 0.03, d + 0.04); kit.box(g, wall, w, h, d)
    kit.cut(g, pick(['#b0593f', '#9c4d3a', '#bd6c4b', '#6d6a6b'], n, 3), [[-d / 2 - 0.03, 0], [d / 2 + 0.03, 0], [d / 2 + 0.03, 0.02], [0, 0.17], [-d / 2 - 0.03, 0.02]], w + 0.05, 0, h, 0).rotation.y = Math.PI / 2
    for (let i = 0; i < stairs; i++) {
      const u = lerp(-w / 2, w / 2, (i + 0.5) / stairs)
      for (let f = 0; f < floors; f++) { const y = 0.05 + f * FLOOR; kit.box(g, lit(n + i, f), 0.13, 0.08, d + 0.012, u - 0.13, y, 0); kit.box(g, lit(n + i, f + 9), 0.11, 0.08, d + 0.012, u + 0.13, y, 0); if (f) { kit.box(g, front, 0.17, 0.05, 0.07, u + 0.13, y - 0.02, d / 2 + 0.035) } }
      kit.box(g, '#4a5f6a', 0.055, 0.1, 0.012, u, 0.02, -d / 2 - 0.004); kit.box(g, '#f4f0e6', 0.1, 0.014, 0.06, u, 0.125, -d / 2 - 0.02); kit.box(g, '#8f5a48', 0.06, 0.09, 0.06, u, h + 0.12, 0)
    }
  }
  /** Rows of balconies from end to end, as in the sixties. */
  const slab = (p: G3, x: number, z: number, turn: number, w: number, floors: number, n: number, wall: string, rail: string) => {
    const g = kit.group(p, x, 0, z), h = floors * FLOOR + 0.05, d = 0.36, bays = Math.max(2, Math.round(w / 0.24)); g.rotation.y = turn
    kit.box(g, wall, w, h, d); kit.box(g, '#8b9096', w - 0.05, 0.03, d - 0.05, 0, h, 0); kit.box(g, wall, 0.14, 0.1, 0.16, w * 0.2, h + 0.02, 0)
    for (let f = 0; f < floors; f++) { const y = 0.05 + f * FLOOR; for (let i = 0; i < bays; i++) kit.box(g, lit(n + i, f * 3), 0.15, 0.075, d + 0.012, lerp(-w / 2, w / 2, (i + 0.5) / bays), y, 0); if (f) kit.box(g, rail, w * 0.95, 0.045, 0.055, 0, y - 0.03, d / 2 + 0.027) }
  }
  /** One flat on top of the other round a lift. */
  const point = (p: G3, x: number, z: number, floors: number, n: number, wall: string) => {
    const g = kit.group(p, x, 0, z), h = floors * FLOOR + 0.05, w = 0.5
    kit.box(g, wall, w, h, w); kit.box(g, '#f4f0e6', w + 0.03, 0.03, w + 0.03, 0, h, 0); kit.box(g, wall, 0.22, 0.12, 0.22, 0, h + 0.02, 0)
    for (let f = 0; f < floors; f++) { const y = 0.05 + f * FLOOR; for (const k of [-0.12, 0.12]) { kit.box(g, lit(n + f, k), 0.13, 0.08, w + 0.012, k, y, 0); kit.box(g, lit(n + f, k + 2), w + 0.012, 0.08, 0.13, 0, y, k) } if (f) for (const s of [-1, 1]) kit.box(g, '#ffffff', 0.13, 0.045, 0.13, s * (w / 2 - 0.02), y - 0.03, s * (w / 2 - 0.02)) }
  }
  /** Small houses wall to wall, each with its own colour and a hedge. */
  const row = (p: G3, x: number, z: number, turn: number, many: number, n: number) => {
    const g = kit.group(p, x, 0, z); g.rotation.y = turn
    for (let i = 0; i < many; i++) { const u = (i - (many - 1) / 2) * 0.27, h = 0.22 + 0.03 * (i % 2); kit.cut(g, pick(['#b5483c', '#e9c46a', '#f4f0e6', '#8fa9ba', '#c98a5a', '#7f9a82'], n + i, 4), [[-0.15, 0], [0.15, 0], [0.15, h], [0, h + 0.12], [-0.15, h]], 0.27, u, 0, 0).rotation.y = Math.PI / 2; kit.cut(g, '#5f5a5c', [[-0.18, h - 0.03], [0, h + 0.12], [0.18, h - 0.03], [0.18, h], [0, h + 0.15], [-0.18, h]], 0.27, u, 0, 0).rotation.y = Math.PI / 2; for (const k of [-0.06, 0.07]) kit.box(g, lit(n + i, k), 0.07, 0.08, 0.312, u + k, 0.09, 0); kit.box(g, '#7ba25c', 0.2, 0.05, 0.035, u, 0, 0.3) }
  }
  /** A slide, swings and a sandpit. */
  const playground = (p: G3, x: number, z: number) => {
    const g = kit.group(p, x, 0.03, z); kit.disk(g, '#e6d3a3', 0.25, 0.012); kit.box(g, '#b8402a', 0.14, 0.03, 0.14, 0.1, 0.005, 0.1); kit.box(g, '#f0e0b0', 0.11, 0.032, 0.11, 0.1, 0.005, 0.1)
    for (const s of [-1, 1]) for (const k of [-0.05, 0.05]) kit.rod(g, '#3b7ea1', [-0.05 + s * 0.11, 0, -0.1 + k], [-0.05 + s * 0.11, 0.2, -0.1], 0.008); kit.rod(g, '#3b7ea1', [-0.16, 0.2, -0.1], [0.06, 0.2, -0.1], 0.008)
    for (const u of [-0.1, 0]) { kit.box(g, '#e0442f', 0.05, 0.01, 0.03, u, 0.07, -0.1); for (const s of [-0.02, 0.02]) kit.rod(g, '#5d626b', [u + s, 0.07, -0.1], [u + s, 0.2, -0.1], 0.003) }
    kit.rod(g, '#f2b632', [-0.17, 0.17, 0.1], [-0.02, 0.02, 0.12], 0.02); kit.rod(g, '#5d626b', [-0.17, 0, 0.1], [-0.17, 0.17, 0.1], 0.008)
  }
  const grass = '#a9cb7f', gravel = '#e2d8bf'
  /** The green that everybody shares, with a path round it. */
  const green = (g: G3, w: number, d: number) => {
    const a = w / 2, b = d / 2, round = (k: number): P2[] => [[-a * k, -b * 0.7 * k], [-a * 0.7 * k, -b * k], [a * 0.7 * k, -b * k], [a * k, -b * 0.7 * k], [a * k, b * 0.7 * k], [a * 0.7 * k, b * k], [-a * 0.7 * k, b * k], [-a * k, b * 0.7 * k]]
    kit.area(g, grass, round(1), { y: -0.02, h: 0.045 })
  }

  // ---------- each place by itself ----------
  // Ammerud: the long wall at the foot of the forest, bent along the hill, in front of it the towers.
  const WALL = Array.from({ length: 9 }, (_, i) => { const a = lerp(-0.42, 0.42, i / 8); return { u: Math.sin(a) * 5.2, v: (1 - Math.cos(a)) * 5.2, turn: a } })
  const long = ((): [number, number] | null => { for (let r = 0; r < 3; r += 0.25) for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, x = 19.4 + Math.cos(a) * r, z = -14.6 + Math.sin(a) * r, t = 0.5; if (WALL.every((s) => land.fits(x + s.u * Math.cos(t) + s.v * Math.sin(t), z - s.u * Math.sin(t) + s.v * Math.cos(t), 0.54, 0.5, t - s.turn, ALL))) return [x, z] } return null })()
  if (long) { const t = 0.5; WALL.forEach((s, i) => { const x = long[0] + s.u * Math.cos(t) + s.v * Math.sin(t), z = long[1] - s.u * Math.sin(t) + s.v * Math.cos(t); claim(x, z, 0.54, 0.5, t - s.turn, 0.12); slab(group(x, z, t - s.turn), 0, 0, 0, 0.545, 8, i * 7, i % 2 ? '#e6e9e4' : '#dde2df', i % 3 ? '#c5d0d4' : '#4f87a0') }) }
  for (const [x, z] of [[17.2, -12.6], [18.4, -12.9], [20.9, -12.3], [22.2, -11.3]]) { const at = seek(x, z, 0.95, 0.75, 0.35, 1.2); if (at) { const g = group(...at, 0.35); kit.box(g, grass, 1.05, 0.03, 0.85); slab(g, 0, -0.05, 0, 0.8, 11, Math.round(x * 9), '#c9cdcb', '#eef0ec'); tree(g, 0.38, 0.33, 0.45, 0.02); tree(g, -0.3, 0.34, 0.4, 0.02) } }
  // Tveita: three tall houses, each of two halves that have slid past each other, on a meadow full of dandelions.
  const meadow = seek(21, -0.2, 3.2, 2.5, 0.5, 2.5) ?? seek(21, -0.2, 2.6, 2, 0.5, 3)
  if (meadow) {
    const g = group(...meadow, 0.5); green(g, 3.3, 2.6)
    for (const [x, z] of [[-0.95, -0.7], [0.75, -0.8], [0.55, 0.45]]) for (const s of [-1, 1]) slab(g, x + s * 0.33, z + s * 0.08, 0, 0.66, 12, Math.round(x * 50 + s), '#efe6d3', '#fbf7ec')
    for (let i = 0; i < 60; i++) { const x = (dice(i, 1) - 0.5) * 2.7, z = (dice(i, 2) - 0.5) * 2.1; if (![[-0.95, -0.7], [0.75, -0.8], [0.55, 0.45]].some(([a, b]) => Math.abs(x - a) < 0.75 && Math.abs(z - b) < 0.35)) kit.ball(g, '#f5d327', 0.026, x, 0.032, z, 0.014) }
    for (const [x, z] of [[-1.35, 0.1], [-1.15, 0.75], [-0.75, 1.05], [-0.1, 1.1], [1.4, 0.1], [0.05, -0.3], [-0.2, 0.55]]) tree(g, x, z, 0.5 + 0.12 * dice(x * 9, z), 0.02)
    playground(g, -0.55, 0.3); kit.path(g, gravel, [[-1.5, -0.25], [-0.9, -0.15], [-0.25, 0.05], [0.2, 0.9], [0.6, 1.2]], 0.09, { y: 0.032 })
  }
  // Valle: the stands are as red and blue as the team, and the roof has stripes.
  const valle = seek(18.3, -3.4, 1.95, 1.6, 0.35, 2.6)
  if (valle) {
    const g = group(...valle, 0.35), L = 1.15, W = 0.75, pitch = '#6fb04e'; kit.box(g, '#cfc8bb', 1.9, 0.03, 1.5); kit.box(g, pitch, L, 0.04, W); for (let i = 0; i < 8; i += 2) kit.box(g, '#7fbe5c', L / 8, 0.043, W, -L / 2 + (i + 0.5) * (L / 8), 0, 0)
    for (const [w, d, x, z] of [[L * 0.92, 0.008, 0, -W * 0.44], [L * 0.92, 0.008, 0, W * 0.44], [0.008, W * 0.88, -L * 0.46, 0], [0.008, W * 0.88, L * 0.46, 0], [0.008, W * 0.88, 0, 0]]) kit.box(g, '#ffffff', w, 0.046, d, x, 0, z)
    kit.ring(g, '#ffffff', 0.09, 0.004, 0, 0.046, 0).rotation.x = Math.PI / 2
    for (const [turn, off, w] of [[0, W / 2, L], [Math.PI, W / 2, L], [Math.PI / 2, L / 2, W], [-Math.PI / 2, L / 2, W]]) {
      const s = kit.group(g, Math.sin(turn) * off, 0.03, Math.cos(turn) * off); s.rotation.y = turn
      for (let i = 0; i < 4; i++) kit.box(s, i % 2 ? '#c5303a' : '#2f5fa8', w, 0.05 + i * 0.05, 0.07, 0, 0, 0.06 + i * 0.07)
      kit.box(s, '#5d626b', w + 0.02, 0.34, 0.03, 0, 0, 0.33); const n = Math.round(w / 0.1); for (let i = 0; i < n; i++) kit.box(s, i % 2 ? '#eef0ee' : '#7f878d', w / n, 0.02, 0.34, lerp(-w / 2, w / 2, (i + 0.5) / n), 0.34, 0.19)
    }
    for (const x of [-1, 1]) for (const z of [-1, 1]) { const u = x * (L / 2 + 0.2), v = z * (W / 2 + 0.2); kit.rod(g, '#dfe6ea', [u, 0, v], [u, 0.72, v], 0.014); kit.box(g, kit.glow('#fff6d8', '#f4f4ea'), 0.11, 0.08, 0.03, u, 0.72, v).rotation.y = Math.atan2(-x, -z) }
  }
  // Vålerenga church, of grey stone, in its own park. The tower stands to one side.
  const park = seek(15.5, 3.4, 1.25, 0.95, -0.2, 2)
  if (park) {
    const g = group(...park, -0.2), stone = '#b9b5aa', slate = '#6f7a72'; kit.box(g, grass, 1.3, 0.03, 1)
    kit.box(g, stone, 0.72, 0.28, 0.32, 0.08, 0.02, 0); kit.cut(g, slate, [[-0.19, 0], [0.19, 0], [0, 0.24]], 0.74, 0.08, 0.3, 0).rotation.y = Math.PI / 2; kit.box(g, stone, 0.24, 0.24, 0.44, 0.3, 0.02, 0); kit.cut(g, slate, [[-0.14, 0], [0.14, 0], [0, 0.17]], 0.46, 0.3, 0.26, 0)
    for (const k of [-0.1, 0.04, 0.5 - 0.35]) kit.box(g, kit.window, 0.04, 0.14, 0.335, k, 0.1, 0); kit.box(g, stone, 0.2, 0.66, 0.2, -0.33, 0.02, 0.16); kit.cone(g, '#8b948b', 0.15, 0.55, -0.33, 0.68, 0.16, 4).rotation.y = Math.PI / 4; kit.box(g, '#2b2f37', 0.06, 0.1, 0.205, -0.33, 0.5, 0.16); kit.ball(g, '#e2b04a', 0.02, -0.33, 1.24, 0.16)
    for (const [x, z] of [[-0.54, -0.34], [-0.1, -0.4], [0.3, -0.42], [0.6, -0.1]]) tree(g, x, z, 0.44, 0.02)
  }

  // ---------- the estates ----------
  /** Three blocks round a green, or two and a row of small houses, or one by itself. */
  const estate = (x: number, z: number, w: number, d: number, turn: number, n: number, tall: boolean) => {
    const g = group(x, z, turn), kind = n % 3, trees: P2[] = []
    green(g, w, d)
    if (w > 2.3) {
      if (tall) { slab(g, -0.1, -d / 2 + 0.28, 0, 1.7, 5, n, pick(PALE, n, 5), pick(FRONT, n, 6)); point(g, w / 2 - 0.4, 0.15, 9, n, pick(['#d9a25c', '#e9dcc0', '#b9c6c8'], n, 7)); row(g, -0.45, d / 2 - 0.3, Math.PI, 5, n) }
      else { lamella(g, -0.25, -d / 2 + 0.28, 0, 1.6, 4, n); lamella(g, w / 2 - 0.28, 0.15, -Math.PI / 2, 1.1, 3, n + 1); if (kind) lamella(g, -0.45, d / 2 - 0.3, Math.PI, 1.1, 3, n + 2); else { point(g, -0.8, d / 2 - 0.4, 8, n, '#f0cf7c') } }
      playground(g, 0.15, -0.02); trees.push([-0.5, 0.02], [-w / 2 + 0.25, 0.1], [-w / 2 + 0.3, -0.35], [0.6, d / 2 - 0.25], [0.62, -0.25], [-0.15, 0.3]); kit.path(g, gravel, [[-w / 2 + 0.1, -0.1], [-0.6, -0.28], [0.1, -0.33], [0.5, 0.05], [0.45, d / 2 - 0.05]], 0.08, { y: 0.032 })
    } else if (w > 1.3) {
      if (tall && kind) slab(g, 0, -0.2, 0, 1.25, 4 + (n % 2) * 2, n, pick(PALE, n, 5), pick(FRONT, n, 6)); else lamella(g, 0, -0.2, 0, 1.25, 3 + (n % 2), n)
      if (d > 1.2) row(g, 0.1, 0.32, Math.PI, 4, n + 3)
      trees.push([-0.66, 0.15], [d > 1.2 ? 0.72 : 0.3, 0.2])
    } else { row(g, 0, 0, n % 2 ? 0 : Math.PI, 3, n); trees.push([0.6, 0.12]) }
    for (const [a, b] of trees) tree(g, a, b, 0.46 + 0.18 * dice(n, a * 7 + b), 0.02)
  }
  for (const [list, tall] of [[GARDENS, false], [HIGH, true]] as const) for (const [zone, turn] of list) pack(zone, [[2.7, 2], [1.7, 1.3], [1.6, 0.8], [1.05, 0.62]], 0.42, turn, (x, z, w, d) => land.fits(x, z, w, d, turn, zone) && level(x, z, d / 2), (x, z, w, d, n) => { claim(x, z, w, d, turn, 0.16); estate(x, z, w, d, turn, n, tall) }, 0.35)
  pack(TVEITA, [[1.7, 1.3], [1.05, 0.62]], 0.5, 0.5, (x, z, w, d) => land.fits(x, z, w, d, 0.5, TVEITA) && level(x, z, d / 2), (x, z, w, d, n) => { claim(x, z, w, d, 0.5, 0.2); estate(x, z, w, d, 0.5, n, false) }, 0.35)
  // Romsås: white houses that climb like stairs, with the forest right up to the doors.
  pack(SLOPE, [[1.35, 0.8]], 0.55, 0.35, (x, z, w, d) => land.fits(x, z, w, d, 0.35, SLOPE) && Math.abs(up(x + 0.5, z) - up(x - 0.5, z)) < 0.3, (x, z, w, d, n) => {
    claim(x, z, w, d, 0.35, 0.12); const g = group(x, z, 0.35 + 0.5 * (dice(n, 1) - 0.5)), way = n % 2 ? 1 : -1
    for (let i = 0; i < 4; i++) slab(g, way * (i - 1.5) * 0.32, (i % 2 ? 0.13 : -0.1), 0, 0.33, 2 + i, n + i * 5, '#f6f4ee', i % 2 ? '#d8a06a' : '#ffffff')
    fir(g, -0.5 * way, 0.42, 0.55, -0.02); fir(g, 0.6 * way, -0.4, 0.6, -0.02)
  }, 0.35)

  // Small woods fill what is left. That is why it is so green out here.
  const woods: P2[] = [[12.9, -19.5], [20, -20.5], [25, -13], [25, 3.5], [22.5, 14], [18, 18], [12, 21.5], [12.8, 12], [14.4, 5.6], [18.6, 3.4], [18.5, -4], [13.6, -6.8]]
  land.take(18.3, -10.4, 1.9) // the farmer's field
  for (let i = 0; i < 900; i++) { const x = 12 + 13 * dice(i, 31), z = -20.5 + 42 * dice(i, 32), dense = Math.sin(x * 1.3 + 1) * Math.cos(z * 1.1) + 0.5 * dice(i, 33); if (dense < -0.12 || !inside(woods, x, z) || !land.open(x, z, 0.16)) continue; land.take(x, z, 0.13); (dense > 0.72 && dice(i, 34) < 0.75 ? fir : tree)(root, x, z, 0.5 + 0.35 * dice(i, 35), up(x, z) - 0.03) }
}
