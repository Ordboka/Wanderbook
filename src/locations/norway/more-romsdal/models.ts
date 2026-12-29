// The bigger models on the county map.
import * as T from 'three'
import type { Kit, P2, P3 } from '@/engine/kit'
import { TAU, dice } from '@/engine/ease'
import { doll, limb } from './parts'

/** The Atlantic Road on its skerries, along its own line from (5.6, 8.7) to (11.1, 3.4). The ocean is on the +z side. */
export const DECK: P3[] = [[5.6, 0.24, 8.7], [6.4, 0.25, 8.15], [7.3, 0.3, 7.5], [8, 0.95, 7.05], [8.5, 1.32, 6.6], [8.95, 0.95, 6.05], [9.4, 0.3, 5.55], [10.1, 0.25, 4.85], [10.75, 0.24, 4.05], [11.1, 0.23, 3.4]]
export function atlanticRoad(kit: Kit, p: T.Object3D) {
  for (const [x, z, r] of [[6.1, 8.35, 0.8], [7.35, 7.35, 0.42], [9.6, 5.45, 0.75], [10.7, 4.2, 0.65]]) { kit.area(p, '#8f938f', [[x - r, z + 0.1], [x - 0.1, z - r * 0.8], [x + r, z - 0.1], [x + 0.2, z + r * 0.8]], { h: 0.16 }); kit.area(p, '#8cb468', [[x - r * 0.7, z + 0.05], [x - 0.05, z - r * 0.5], [x + r * 0.7, z - 0.05], [x + 0.1, z + r * 0.5]], { h: 0.2 }) }
  const deck = new T.CatmullRomCurve3(DECK.map((v) => new T.Vector3(...v)))
  pave(kit, p, deck, 60)
  for (const k of [0.41, 0.6]) { const v = deck.getPointAt(k); kit.box(p, '#dcdad2', 0.14, v.y + 0.1, 0.24, v.x, -0.15, v.z) }
  return deck
}
/** Tarmac with railings along a line, in `n` pieces. */
export function pave(kit: Kit, p: T.Object3D, deck: T.Curve<T.Vector3>, n: number) {
  for (let i = 0; i < n; i++) {
    const a = deck.getPointAt(i / n), b = deck.getPointAt((i + 1) / n), d = b.clone().sub(a), g = kit.group(p, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2)
    g.rotation.set(0, Math.atan2(-d.z, d.x), Math.asin(d.y / d.length()), 'YXZ'); kit.box(g, '#4c4f58', d.length() + 0.03, 0.05, 0.34, 0, -0.05, 0)
    if (a.y > 0.3) kit.box(g, '#e6e4dc', d.length() + 0.02, 0.1, 0.36, 0, -0.15, 0)
    for (const s of [-1, 1]) kit.box(g, '#f4f1ea', d.length() + 0.03, 0.05, 0.02, 0, 0.03, s * 0.17)
    if (i % 3 === 0) kit.box(g, '#ffffff', 0.07, 0.01, 0.02, 0, 0, 0)
  }
}

/** A breaking wave that rolls towards -x: `w` from front to back, `h` high, `d` to each side. */
export function swell(kit: Kit, p: T.Object3D, w: number, h: number, d: number) {
  const line: P2[] = [[0.62, -0.1], [0.44, 0.16], [0.24, 0.5], [0.06, 0.84], [-0.1, 1], [-0.27, 0.94], [-0.33, 0.76], [-0.22, 0.56], [-0.2, 0.3], [-0.38, -0.1]], tone = ['#2f86ad', '#3489b0', '#4297ba', '#cfeaf2', '#ffffff', '#ffffff', '#dff1f6', '#5fb0cb', '#3a8fb4'], N = 14
  const pos: number[] = [], col: number[] = [], c = new T.Color(), at = (i: number, j: number): P3 => { const v = (i / N) * 2 - 1, k = Math.max(0, 1 - v * v) ** 0.6, [x, y] = line[j], foam = j > 2 && j < 7 ? (dice(i, j) - 0.5) * 0.09 * k : 0; return [(x * (0.35 + 0.65 * k) + 0.3 * v * v + foam) * w, (y * k + foam) * h, v * d] }
  for (let i = 0; i < N; i++) for (let j = 0; j < line.length - 1; j++) for (const f of [[at(i, j), at(i, j + 1), at(i + 1, j)], [at(i + 1, j), at(i, j + 1), at(i + 1, j + 1)]]) { c.set(tone[j]); if (dice(i * 3, j) > 0.6) c.multiplyScalar(0.96); for (const v of f) { pos.push(...v); col.push(c.r, c.g, c.b) } }
  return kit.mesh(p, kit.colored(pos, col), '#ffffff')
}

/** Rødven stave church, about 1.3 high. The poles stay where they are; `body` can sway. Its door faces +x. */
export function crutchChurch(kit: Kit, p: T.Object3D) {
  const body = kit.live(p), tar = '#5b4030', dark = '#3f2d24'
  kit.house(body, tar, 0, 0, { w: 0.62, d: 1.1, h: 0.52, pitch: 0.85, roof: dark, trim: '#e9dfca', chimney: false, door: false, turn: Math.PI / 2 })
  kit.house(body, tar, -0.72, 0, { w: 0.42, d: 0.42, h: 0.4, pitch: 0.85, roof: dark, trim: '#e9dfca', chimney: false, door: false, turn: Math.PI / 2 })
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) kit.box(body, dark, 0.02, 0.5, 0.02, -0.5 + i * 0.125, 0.01, s * 0.315) // upright planks
  kit.box(body, dark, 0.22, 0.32, 0.22, 0, 0.95, 0); const spire = kit.cone(body, dark, 0.2, 0.42, 0, 1.24, 0, 4); spire.geometry.rotateY(Math.PI / 4)
  kit.box(body, kit.window, 0.12, 0.12, 0.23, 0, 1.05, 0); kit.rod(body, '#e2b04a', [0, 1.62, 0], [0, 1.8, 0], 0.012); kit.rod(body, '#e2b04a', [-0.05, 1.74, 0], [0.05, 1.74, 0], 0.012)
  const door = kit.live(body, 0.565, 0, -0.1); kit.box(body, '#1b1512', 0.02, 0.36, 0.2, 0.55, 0, 0); kit.box(door, '#a5532f', 0.02, 0.36, 0.2, 0, 0, 0.1)
  for (const x of [-0.42, 0, 0.42]) for (const s of [-1, 1]) kit.rod(p, '#8a6a4c', [x, 0, s * 0.72], [x, 0.5, s * 0.3], 0.028)
  return { body, door }
}

/** A wind turbine, about 2.4 high, facing +z. Turn `rotor` around z. `last` is the third blade, which can change colour. */
export function turbine(kit: Kit, p: T.Object3D, x: number, y: number, z: number, size = 1) {
  const g = kit.live(p, x, y, z); g.scale.setScalar(size)
  kit.disk(g, '#f2f4f5', 0.07, 1.6, 0, 0, 0, 0.04, 10); kit.box(g, '#e4e8ea', 0.12, 0.12, 0.26, 0, 1.56, 0)
  const rotor = kit.live(g, 0, 1.62, 0.17); kit.ball(rotor, '#e4e8ea', 0.06)
  const blade = (q: T.Object3D, c: string) => kit.cut(q, c, [[-0.02, 0], [0.05, 0.12], [0.015, 0.86], [-0.012, 0.86]], 0.02)
  const arms = [0, 1, 2].map((i) => { const a = kit.live(rotor); a.rotation.z = (i * Math.PI * 2) / 3; blade(a, '#f7f8f8'); return a })
  const black = kit.live(arms[0], 0, 0, 0.004); blade(black, '#22242e').scale.set(1.15, 1, 1.4)
  return { g, rotor, black }
}

/** A white-tailed eagle that flies along +x. `flap(k)` between -1 and 1. */
export function eagle(kit: Kit, p: T.Object3D, size = 1) {
  const g = kit.live(p), brown = '#6b5038', pale = '#c9ad82'; g.scale.setScalar(size)
  kit.ball(g, brown, 0.24, 0, 0, 0, 0.085, 0.09); kit.ball(g, pale, 0.085, 0.24, 0.035, 0, 0.07, 0.065); kit.cone(g, '#f2c14a', 0.03, 0.1, 0.31, 0.03, 0, 6).rotation.z = -Math.PI / 2 - 0.25
  kit.cut(g, '#fbfaf5', [[-0.18, 0], [-0.4, 0.1], [-0.42, -0.1]], 0.02).rotation.x = Math.PI / 2
  for (const s of [-1, 1]) kit.ball(g, '#1b1820', 0.014, 0.29, 0.055, s * 0.045)
  const wings = [-1, 1].map((s) => { const w = kit.live(g, 0.02, 0.03, s * 0.06), o: P2[] = [[-0.13, 0], [0.12, 0], [0.15, 0.3], [0.06, 0.62], [-0.02, 0.66], [-0.05, 0.6], [-0.09, 0.63], [-0.12, 0.54], [-0.15, 0.3]]; kit.area(w, brown, o.map(([a, b]): P2 => [a, b * s]), { h: 0.025, soft: false }); return w })
  return Object.assign(g, { flap(k: number) { wings.forEach((w, i) => (w.rotation.x = (i ? -1 : 1) * k * 0.5)) } })
}

/** Ona: the red lighthouse on its rock, and the houses below. About 2.4 wide. */
export function ona(kit: Kit, p: T.Object3D) {
  kit.area(p, '#8f938f', [[-1.25, 0.15], [-0.8, -0.65], [0.3, -0.75], [1.25, -0.3], [1.1, 0.5], [0.2, 0.75], [-0.8, 0.65]], { h: 0.14 }); kit.area(p, '#97c46d', [[-1.05, 0.1], [-0.65, -0.5], [0.3, -0.58], [1.05, -0.22], [0.9, 0.35], [0.1, 0.52], [-0.65, 0.48]], { h: 0.19 })
  const rock = kit.hill(p, -0.2, -0.22, 0.62, 0.75, { colors: ['#97c46d', '#8d9490', '#9aa09b'], rough: 0.25, seed: 3 })
  const y = rock(-0.2, -0.22) - 0.04, x = -0.2, z = -0.22
  kit.disk(p, '#d3cab8', 0.19, 0.06, x, y, z); kit.disk(p, '#d2342a', 0.15, 0.6, x, y + 0.04, z, 0.105, 14); kit.disk(p, '#f7f5ee', 0.15, 0.03, x, y + 0.64, z, 0.15, 14)
  kit.disk(p, kit.glow('#ffe08a', '#cfe4ea'), 0.085, 0.14, x, y + 0.67, z, 0.085, 10); kit.cone(p, '#d2342a', 0.13, 0.14, x, y + 0.81, z, 12); kit.halo(p, '#ffe08a', 1.7, x, y + 0.74, z + 0.1, { strength: 0.55 })
  for (const [c, u, v, t] of [['#8fb0c4', -0.9, 0.06, 0.4], ['#f4efe2', -0.62, 0.36, 0.1], ['#e6c36a', -0.2, 0.4, -0.1], ['#c8553d', 0.2, 0.36, 0.1], ['#f4efe2', 0.62, 0.2, -0.2], ['#c8553d', 0.45, -0.26, 0.4], ['#f4efe2', 0.88, -0.14, 0.6]] as [string, number, number, number][]) kit.house(p, c, u, v, { w: 0.18, d: 0.2, h: 0.17, y: Math.max(0.17, rock(u, v) - 0.03), turn: t, chimney: false, roof: v > 0.3 ? '#6a5550' : '#5f6b78' })
  return new T.Vector3(x, y + 0.74, z)
}

/** The mountain with a church in it: rock outside, banded white marble inside, and a front of two halves that swing open. The mouth is at +z. */
export function trollChurch(kit: Kit, p: T.Object3D) {
  const A = 1.02, D = 0.86, NA = 32, NE = 8, rock = ['#7f868c', '#8b9296', '#747b84', '#969b98'], moss = ['#7f9d62', '#8b9a72'], marble = ['#fdfcf8', '#e2e7ec', '#f6f1e8', '#cdd6de']
  /** A spot on the shell: `i` goes round, with 0 in front, and `j` goes up. */
  const at = (i: number, j: number, inner: boolean): P3 => {
    const n = ((i % NA) + NA) % NA, edge = n % (NA / 4) === 0, near = Math.min(n, NA - n) < 3, a = ((n + (inner || edge ? 0 : (dice(j, n) - 0.5) * 0.7)) / NA) * TAU, e = ((j + (inner || !j || j === NE ? 0 : (dice(n + 7, j) - 0.5) * 0.6)) / NE) * (Math.PI / 2), r = (inner ? 0.86 : 1.05) + (j === NE ? 0.02 : (dice(n, j + (inner ? 40 : 0)) - 0.5) * (inner ? 0.07 : 0.24) * (near && j < 3 ? 0.3 : 1)) + (inner || near ? 0 : 0.09 * Math.sin(a * 5 + 1) * Math.sin(e * 2)), w = Math.cos(e) ** (inner ? 0.8 : 1) * r
    return [Math.sin(a) * A * w, j === 0 ? -0.06 : r * (inner ? 1.3 * Math.sin(e) : 1.75 * Math.sin(e) ** 1.15), Math.cos(a) * D * w]
  }
  // White marble stays white in the dark, with all those candles.
  const glow = new T.MeshStandardMaterial({ color: '#ffffff', emissive: '#8f8c88', emissiveIntensity: 0.6, vertexColors: true, flatShading: true, roughness: 0.7 })
  const shell = (g: T.Object3D, from: number, to: number, dx: number) => {
    const c = new T.Color(), sides = [0, 1].map(() => ({ pos: [] as number[], col: [] as number[] })), tri = (q: P3[], color: string, to = 0) => { c.set(color); for (const v of q) { sides[to].pos.push(v[0] - dx, v[1], v[2]); sides[to].col.push(c.r, c.g, c.b) } }
    for (let i = from; i < to; i++) for (let j = 0; j < NE; j++) for (const inner of [false, true]) {
      const [q, s, u, v] = [at(i, j, inner), at(i + 1, j, inner), at(i, j + 1, inner), at(i + 1, j + 1, inner)], tone = (k: number) => (inner ? marble[(j + Math.floor(dice(i, j + k) * 1.6)) % 4] : (j > 5 || (i + j * 3) % 11 < 3) && dice(i, j + k) > 0.3 ? moss[k] : rock[Math.floor(dice(i * 2 + k, j) * 4)])
      if (inner) { tri([q, u, s], tone(0), 1); tri([s, u, v], tone(1), 1) } else { tri([q, s, u], tone(0)); tri([s, v, u], tone(1)) }
    }
    // The cut edges, where the rock is as thick as it is.
    for (const [i, flip] of [[from, false], [to, true]] as const) for (let j = 0; j < NE; j++) { const [q, s, u, v] = [at(i, j, false), at(i, j, true), at(i, j + 1, false), at(i, j + 1, true)]; if (flip) { tri([q, s, u], '#a9aeb0'); tri([s, v, u], '#b8bcbc') } else { tri([q, u, s], '#a9aeb0'); tri([s, u, v], '#b8bcbc') } }
    kit.mesh(g, kit.colored(sides[0].pos, sides[0].col), '#ffffff'); kit.mesh(g, kit.colored(sides[1].pos, sides[1].col), glow).userData.keep = true
  }
  const back = kit.group(p); shell(back, NA / 4, (3 * NA) / 4, 0)
  for (const [x, z, r, h, c] of [[-0.8, -0.75, 0.62, 1.15, 0], [0.85, -0.8, 0.56, 0.9, 1], [0.1, -1, 0.6, 1.3, 3], [-1.25, -0.5, 0.35, 0.5, 2], [1.3, -0.55, 0.3, 0.42, 0]]) kit.cone(back, rock[c], r, h, x, -0.05, z, 7).rotation.y = x * 3
  for (const [x, z, k] of [[-1.45, -0.8, 0.3], [1.5, -0.75, 0.26]]) kit.spruce(back, x, z, k, -0.03)
  const right = kit.live(p, A, 0, 0), left = kit.live(p, -A, 0, 0); shell(right, 0, NA / 4, A); shell(left, (3 * NA) / 4, NA, -A)
  const hall = kit.live(p), floor = Array.from({ length: 25 }, (_, i): [number, number] => { const a = (i / 24) * TAU; return [Math.sin(a) * A * 0.86, Math.cos(a) * D * 0.86] })
  kit.area(hall, '#eef0ee', floor, { h: 0.05, soft: false }); kit.path(hall, kit.lit('#6cc4dd'), [[0, -0.2], [0.02, 0.2], [-0.03, 0.5], [0, 0.72]], 0.14, { y: 0.056 })
  kit.disk(hall, '#ffffff', 0.3, 0.1, 0, 0.03, -0.36, 0.35, 20); kit.disk(hall, kit.lit('#6cc4dd'), 0.27, 0.02, 0, 0.12, -0.36, 0.28, 20); kit.box(hall, kit.lit('#a9e0f0'), 0.15, 0.9, 0.03, 0, 0.13, -0.56)
  for (const [x, z, h] of [[-0.2, -0.5, 0.42], [0.22, -0.48, 0.34], [-0.72, -0.2, 0.26], [0.74, -0.18, 0.3]]) kit.cone(hall, '#f4f3ee', 0.06, h, x, 0.05, z, 6) // stalagmites, for candlesticks
  for (const [x, z, h] of [[-0.3, -0.35, 0.22], [0.28, -0.3, 0.28], [-0.12, -0.22, 0.14], [0.5, -0.25, 0.2]]) kit.cone(hall, '#ffffff', 0.05, h, x, 1.0 - 0.5 * Math.abs(x), z, 6).rotation.x = Math.PI
  kit.halo(hall, '#ffd38a', 1.6, -0.55, 0.45, 0.2, { always: true, strength: 0.3 }); kit.halo(hall, '#ffd38a', 1.6, 0.55, 0.45, 0.2, { always: true, strength: 0.3 }); kit.halo(hall, '#bfeaf6', 1.5, 0, 0.6, -0.3, { always: true, strength: 0.35 })
  return { hall, doors: [left, right], wide: A }
}

/** A small troll with a candle and a mouth to sing with. Faces +z. */
export function troll(kit: Kit, p: T.Object3D, i: number) {
  const g = kit.live(p), skin = ['#7d8a62', '#8f7a5e', '#6f8078', '#97845f'][i % 4]
  kit.ball(g, ['#5c4a38', '#4b5540', '#6a4a40', '#54506a'][i % 4], 0.15, 0, 0.16, 0, 0.17, 0.13); kit.ball(g, skin, 0.12, 0, 0.4, 0, 0.11, 0.11); kit.ball(g, skin, 0.05, 0, 0.38, 0.12, 0.045, 0.07)
  for (const s of [-1, 1]) { kit.ball(g, skin, 0.05, s * 0.13, 0.42, 0, 0.055, 0.02); kit.ball(g, '#fff6d0', 0.022, s * 0.045, 0.44, 0.095); kit.ball(g, '#1b1820', 0.011, s * 0.045, 0.44, 0.115) }
  for (let k = 0; k < 5; k++) kit.cone(g, '#3b332c', 0.03, 0.14, (k - 2) * 0.045, 0.47, -0.02, 4).rotation.z = (2 - k) * 0.25
  kit.rod(g, '#fff6df', [0.17, 0.18, 0.08], [0.17, 0.32, 0.08], 0.018); kit.ball(g, kit.lit('#ffc84a'), 0.025, 0.17, 0.36, 0.08, 0.04)
  const mouth = kit.live(g, 0, 0.335, 0.097); kit.ball(mouth, '#2a1518', 0.034, 0, 0, 0, 0.034, 0.02)
  return { g, mouth }
}

/** One Eiffel Tower, 1 high. */
export function eiffel(kit: Kit, p: T.Object3D) {
  const g = kit.live(p), iron = '#8a6248', at = (y: number) => 0.2 * (1 - y) ** 2.1 + 0.012
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) kit.tube(g, iron, Array.from({ length: 7 }, (_, i): P3 => { const y = i / 6.3, w = at(y); return [a * w, y, b * w] }), 0.018)
  for (const y of [0.18, 0.4]) kit.box(g, '#74513a', at(y) * 2 + 0.07, 0.03, at(y) * 2 + 0.07, 0, y, 0)
  for (const y of [0.09, 0.29, 0.52, 0.66]) kit.box(g, iron, at(y) * 2, 0.014, at(y) * 2, 0, y, 0)
  kit.rod(g, iron, [0, 0.6, 0], [0, 1, 0], 0.012)
  return g
}

/** The recliner. It faces +z; `back` leans with rotation.x, `foot` is the stool in front. */
export function recliner(kit: Kit, p: T.Object3D) {
  const g = kit.live(p), hide = '#b5532e', wood = '#6b4632'
  kit.disk(g, wood, 0.3, 0.05); kit.disk(g, wood, 0.05, 0.16, 0, 0.04, 0)
  const seat = kit.live(g, 0, 0.2, 0); kit.box(seat, hide, 0.56, 0.15, 0.52); kit.box(seat, '#a34726', 0.5, 0.05, 0.46, 0, 0.14, 0.01)
  for (const s of [-1, 1]) { kit.box(seat, hide, 0.1, 0.12, 0.46, s * 0.32, 0.18, 0); kit.rod(seat, wood, [s * 0.32, 0, 0.16], [s * 0.32, 0.2, 0.16], 0.025) }
  const back = kit.live(seat, 0, 0.12, -0.22); kit.box(back, hide, 0.54, 0.62, 0.13, 0, 0, 0); kit.box(back, '#a34726', 0.44, 0.24, 0.05, 0, 0.36, 0.07); kit.box(back, '#a34726', 0.46, 0.26, 0.05, 0, 0.05, 0.07)
  const foot = kit.live(p, 0, 0, 0.62); kit.disk(foot, wood, 0.17, 0.04); kit.disk(foot, wood, 0.04, 0.12, 0, 0.03, 0); kit.box(foot, hide, 0.42, 0.13, 0.3, 0, 0.14, 0)
  return { g, seat, back, foot }
}

/** A bubble with a word in it, turned to the reader. */
export function speech(kit: Kit, p: T.Object3D, word: string, ink = '#33251d') {
  const g = kit.live(p), w = 0.3 * (0.7 + word.length * 0.5)
  kit.sign(g, word, 0.3, 0, 0, 0.02, { bg: '#fffaf0', ink }); kit.box(g, '#fffaf0', w + 0.05, 0.36, 0.02, 0, -0.18, 0); kit.cut(g, '#fffaf0', [[-0.05, 0], [0.05, 0], [-0.04, -0.13]], 0.02, 0, -0.17, 0)
  return g
}

/** A skier who faces +x. "body" leans forward over the skis with rotation.z, and the arms hold the sticks. */
export function skier(kit: Kit, p: T.Object3D, coat: string, hat: string) {
  const g = kit.live(p), body = kit.live(g, 0, 0.03, 0), d = doll(kit, body, coat, { hair: hat, trousers: '#2b3350' }); d.rotation.y = Math.PI / 2
  kit.ball(d, hat, 0.03, 0, 0.55, -0.02); kit.box(d, '#22242e', 0.13, 0.04, 0.03, 0, 0.425, 0.08) // a bobble and goggles
  for (const s of [-1, 1]) { kit.box(g, '#ffd24a', 0.56, 0.016, 0.045, 0.04, 0.004, s * 0.05); kit.rod(g, '#ffd24a', [0.31, 0.012, s * 0.05], [0.37, 0.05, s * 0.05], 0.014) }
  const arms = [-1, 1].map((s) => { const a = limb(kit, d, coat, s); kit.rod(a, '#33394a', [s * 0.03, -0.17, 0.02], [s * 0.05, -0.22, -0.3], 0.009); return a })
  return { g, body, arms }
}

/** The kettle at the other end of the pipe. */
export function kettle(kit: Kit, p: T.Object3D) {
  const g = kit.live(p), steel = '#c9d2d8'
  kit.lathe(g, steel, [[0, 0], [0.3, 0], [0.33, 0.1], [0.26, 0.32], [0.12, 0.42], [0, 0.43]]); kit.ball(g, '#22242e', 0.045, 0, 0.46, 0); kit.rod(g, steel, [0.24, 0.18, 0], [0.48, 0.38, 0], 0.045)
  kit.tube(g, '#22242e', [[-0.24, 0.34, 0], [-0.18, 0.62, 0], [0.12, 0.64, 0], [0.2, 0.38, 0]], 0.028)
  return g
}
