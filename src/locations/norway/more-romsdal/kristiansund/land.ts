// The ground Kristiansund stands on: the four "lands" around the harbour, their streets, and the houses along them.
import type * as T from 'three'
import { dice, lerp, ramp } from '@/engine/ease'
import type { Kit, P2 } from '@/engine/kit'
import { readRelief, type ReliefData } from '@/engine/relief'
import { trail } from '../parts'
import data from './relief.json'

export const R = 18
/** Where Grip lies in the scene: the right direction, north-west, with some 12 kilometres of sea left out. */
export const GRIP: P2 = [-11.3, -11.3]
/** Level building sites: x, z, radius, height. */
const sites: [x: number, z: number, r: number, y: number][] = [[-5.3, -1.7, 1.75, 0.72], [-6.6, 2.1, 1.25, 0.8], [-4.05, 2.4, 1.15, 0.5], [-9.1, -4, 1.05, 1.42], [-3.8, -7.1, 1.2, 0.3], [-9.6, -2.45, 1.7, 1.02], [6.8, 5.2, 0.9, 0.72], [-7, -8.6, 1.9, 0.7], [1.75, 7.15, 1.3, 0.2]]
export const land = readRelief(data as ReliefData, {
  perKm: 11, rise: 18, rim: R - 0.05, center: [63.1135, 7.7355],
  shape(y, x, z) {
    for (const [a, b, r, h] of sites) { const k = 1 - ramp(Math.hypot(x - a, z - b), r * 0.75, r * 1.35); if (k > 0 && y > 0.02) y = lerp(y, h, k) }
    const a = Math.atan2(z - GRIP[1], x - GRIP[0]), far = 3.3 + 0.28 * Math.sin(a * 5 + 1) + 0.16 * Math.sin(a * 11)
    return lerp(y, -0.35, 1 - ramp(Math.hypot(x - GRIP[0], z - GRIP[1]), far - 0.3, far + 0.3)) // the sea around Grip
  },
})
export const { height } = land

/** Real streets, from OpenStreetMap. The first ones are drawn wide. */
export const roads: Record<string, P2[]> = {
  langveien: [[-6.9, -6.3], [-6.1, -3.75], [-5.2, -3.85], [-4.4, -3.2], [-4.05, -2.4], [-3.95, -1.7], [-3.6, 0.2], [-3.05, 2.4], [-3.4, 3.9], [-3.7, 5.1], [-4.7, 5.6], [-5.4, 6.4], [-6.3, 7.05]],
  krana: [[-4.4, -11.2], [-4.6, -9], [-4.62, -7.2], [-4.5, -6], [-3.1, -4.7], [-2.1, -3], [-1.6, -1.6], [-1.5, 0.3], [-1.75, 1.6], [-3.05, 2.4]],
  strandgata: [[2.4, -3.1], [4.4, -2.65], [6.4, -3], [8.3, -4], [10.2, -5.4], [11.8, -7.2], [11.5, -9.9], [11.4, -12.2]],
  nergata: [[9.8, -1], [10.9, 0.7], [8.6, 2.6], [5.9, 3.4], [5.8, 4.8], [7.2, 7.4], [8.7, 8.3], [11.1, 8.3], [13.3, 7.7], [15.3, 6.7]],
  dalegata: [[10.9, 0.7], [12.1, -0.2], [13.8, -0.7], [15.4, -0.6], [16.6, -0.2]],
  heinsagata: [[-4.7, 11.2], [-3.5, 11.1], [-2.3, 11], [-0.4, 11.4], [0.9, 10], [1.6, 8.7], [2.6, 7.9], [3.7, 8.4], [4.6, 9.9], [4.75, 11.4], [4.1, 12.3]],
  hagbart: [[-9.3, -7.2], [-9.9, -6.2], [-8.6, -5.6], [-6.1, -3.75]],
  vugga: [[-15.6, -2.2], [-13.3, -2.3], [-11.3, -1.35], [-8.2, -1.35], [-7.2, -2.3], [-6.1, -3.75]],
  politi: [[-3.6, 0.2], [-5.8, 0.4], [-8, 0.6], [-10.5, 1.4]],
  marstrand: [[-3.7, 4.5], [-5.6, 4.9], [-8.7, 5.2], [-8.8, 6.7]],
  bodtker: [[-8, 0.6], [-8.1, 2.4], [-7.4, 3.9], [-7.2, 5]],
  dala: [[-4.4, -11.2], [-6.4, -11.1], [-7.2, -10.4]],
  gomaberg: [[4.4, -2.65], [4.5, -4.6], [3.4, -6.1], [1.2, -6.7], [0.9, -8.2], [0.2, -9.6], [-0.3, -11.2], [-2.5, -11.4], [-4.4, -11.2]],
  furu: [[3.4, -6.1], [5.8, -7.6], [8.4, -8.3], [11.6, -8.3]],
  dalabergan: [[-0.3, -11.2], [-0.4, -14.2], [-2, -15.6], [-4.4, -14.5], [-4.4, -11.2]],
  roslyng: [[0.2, -9.6], [2.3, -9.6], [4.4, -10.2], [6.4, -10.6], [8, -10], [8.4, -8.3]],
  kvennberg: [[12.3, 1.3], [9.7, 3.7], [8.2, 4.7], [8.3, 6.2], [7.2, 7.4]],
  bassen: [[9.7, 3.7], [11.9, 4], [13.8, 4.6], [15.3, 6.7]],
  hoy: [[12.1, -0.2], [12.3, 1.3], [14.4, 2], [15.6, 3.6]],
  wessel: [[-0.4, 11.4], [-1.1, 13.5], [-3.6, 13], [-4.7, 11.2]],
  skjaerva: [[-3.6, 13], [-6.4, 13.6], [-8.2, 13.9]],
}
const wide = ['langveien', 'krana', 'strandgata', 'nergata', 'dalegata', 'heinsagata']
const paint = ['#c8402f', '#e8b23a', '#f3ead6', '#3f86a8', '#d9773a', '#6fa58c', '#f0d27a', '#a53a34', '#f7f3e8', '#7fb0c9', '#cf5f4a', '#4f8a6b', '#e9dcc0', '#d99a9a', '#5b7fae', '#efc25a']
const tiles = ['#8f4a38', '#4d4a52', '#a4553f', '#5c5a60', '#6e4238']

/** Draws the ground, the streets and the town. `keep` lists the spots that must stay free: [x, z, radius]. */
export function settle(kit: Kit, root: T.Object3D, keep: [number, number, number][]) {
  land.build(kit, root, (metres, steep, wobble) => (metres < 2.2 || steep > 1.3 ? (wobble > 0.5 ? '#aaa69b' : '#9b978d') : wobble > 0.93 && metres > 8 ? '#a8a598' : metres > 38 + wobble * 14 ? (wobble > 0.5 ? '#6f9f58' : '#66964f') : wobble > 0.5 ? '#8fbb69' : '#86b361'))
  const lines = Object.entries(roads).map(([name, p]) => { const w = wide.includes(name) ? 0.34 : 0.24; return { w, m: trail(kit, root, w > 0.3 ? '#8f8f94' : '#a5a29c', p, w, height, 0.045), rows: w > 0.3 ? 2 : 1 } })
  const dots = lines.flatMap(({ m, w }) => { const n = Math.ceil(m.curve.getLength() / 0.12); return Array.from({ length: n + 1 }, (_, i) => { const v = m.curve.getPointAt(i / n); return [v.x, v.z, w / 2] as const }) })
  const taken = keep.map((k) => [...k] as [number, number, number])
  const clear = (x: number, z: number, r: number) => Math.hypot(x, z) < R - 0.75 && taken.every(([a, b, c]) => Math.hypot(x - a, z - b) > c + r) && dots.every(([a, b, c]) => Math.hypot(x - a, z - b) > c + r * 0.92)
  // Round spots are not enough between houses: the eaves of two neighbours must not meet either.
  const plots: { x: number; z: number; turn: number; a: number; b: number }[] = [], apart = (p: (typeof plots)[number], q: (typeof plots)[number]) => [p.turn, p.turn + Math.PI / 2, q.turn, q.turn + Math.PI / 2].some((t) => { const reach = (o: typeof p) => o.a * Math.abs(Math.cos(t - o.turn)) + o.b * Math.abs(Math.sin(t - o.turn)); return Math.abs((p.x - q.x) * Math.cos(t) - (p.z - q.z) * Math.sin(t)) > reach(p) + reach(q) })
  /** A house on a stone foundation that evens out the slope. */
  const home = (x: number, z: number, turn: number, i: number, most = 0.34) => {
    const s = 0.88 + 0.3 * dice(i, 4), w = 0.42 * s, d = 0.5 * s, r = Math.hypot(w, d) / 2
    const plot = { x, z, turn, a: w / 2 + 0.085, b: d / 2 + 0.085 }
    if (!clear(x, z, r + 0.02) || !plots.every((q) => apart(plot, q))) return false
    const hs = [[0, 0], [w, d], [-w, d], [w, -d], [-w, -d]].map(([a, b]) => { const u = (a * Math.cos(turn) + b * Math.sin(turn)) / 2, v = (b * Math.cos(turn) - a * Math.sin(turn)) / 2; return height(x + u, z + v) }), low = Math.min(...hs), y = Math.max(...hs) - 0.02
    if (low < 0.06 || y - low > most) return false
    if (y - low > 0.06) kit.box(root, '#8f8b84', w + 0.03, y - low + 0.06, d + 0.03, x, low - 0.05, z).rotation.y = turn
    kit.house(root, paint[Math.floor(dice(i, 9) * paint.length)], x, z, { w, d, h: (dice(i, 6) > 0.45 ? 0.46 : 0.34) * s, floors: dice(i, 6) > 0.45 ? 2 : 1, y, turn, roof: tiles[Math.floor(dice(i, 2) * tiles.length)], pitch: 0.5, chimney: dice(i, 5) > 0.5 })
    taken.push([x, z, r]); plots.push(plot); return true
  }
  let count = 0
  lines.forEach(({ m, w, rows }, n) => {
    const long = m.curve.getLength()
    for (let row = 0; row < rows; row++) for (const s of [-1, 1]) for (let d = 0.3; d < long - 0.2; d += 0.12) {
      const k = d / long, v = m.curve.getPointAt(k), t = m.curve.getTangentAt(k), off = w / 2 + 0.37 + row * 0.72, i = n * 97 + row * 31 + s * 7 + Math.round(d * 10)
      if (dice(i, 1) < 0.18) continue // gardens and gaps
      if (home(v.x - t.z * s * off, v.z + t.x * s * off, Math.atan2(t.z * s, -t.x * s), i)) { count++; d += 0.42 }
    }
  })
  return { clear, taken, count, lines: Object.fromEntries(Object.keys(roads).map((name, i) => [name, lines[i].m.curve])) }
}
/** Goes from dry land in a direction until it meets the sea. `turn` is the direction, as rotation.y of something facing +z. */
export function shore(x: number, z: number, turn: number): P2 {
  for (let i = 0; i < 80 && height(x, z) > 0.03; i++) { x += Math.sin(turn) * 0.05; z += Math.cos(turn) * 0.05 }
  return [x, z]
}
