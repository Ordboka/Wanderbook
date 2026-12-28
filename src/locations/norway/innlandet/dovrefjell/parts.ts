// The animals, trains and buildings of Dovrefjell.
import * as T from 'three'
import { dice } from '@/engine/ease'
import type { Kit, P3 } from '@/engine/kit'

type P = T.Object3D

/** About 1.1 long and 0.8 tall, faces +x. A carpet on four short legs. */
export function muskox(kit: Kit, p: P, x = 0, z = 0, size = 1, turn = 0) {
  const g = kit.live(p, x, 0, z), wool = '#63472f', dark = '#4a3322', pale = '#c9ae86'
  g.scale.setScalar(size); g.rotation.y = turn
  for (const u of [-0.28, 0.2]) for (const s of [-1, 1]) kit.box(g, '#d8c7a6', 0.09, 0.2, 0.09, u, 0, s * 0.13)
  kit.ball(g, wool, 0.46, -0.05, 0.42, 0, 0.29, 0.25)
  kit.ball(g, dark, 0.27, 0.17, 0.53, 0, 0.27, 0.23) // the hump
  kit.ball(g, pale, 0.2, -0.13, 0.66, 0, 0.07, 0.14) // the pale saddle
  kit.lathe(g, dark, [[0.27, 0], [0.33, 0.14], [0.3, 0.32]], 0, 0.07, 0, 14).scale.set(1.45, 1, 0.8) // the skirt of long hair
  const head = kit.live(g, 0.4, 0.5, 0)
  kit.ball(head, dark, 0.17, 0.05, -0.02, 0, 0.19, 0.15); kit.ball(head, wool, 0.12, 0.15, -0.13, 0, 0.12, 0.1); kit.ball(head, '#d9ccb4', 0.05, 0.245, -0.16, 0, 0.055, 0.07)
  kit.box(head, '#e5d6b6', 0.14, 0.09, 0.2, 0.05, 0.12, 0)
  for (const s of [-1, 1]) {
    kit.tube(head, '#e5d6b6', [[0.06, 0.16, s * 0.05], [0.05, 0.1, s * 0.19], [0.08, -0.08, s * 0.23], [0.2, -0.05, s * 0.27]], 0.036)
    kit.ball(head, '#2b2024', 0.032, 0.235, -0.035, s * 0.265); kit.ball(head, '#120e10', 0.02, 0.175, 0, s * 0.1)
  }
  return Object.assign(g, { head })
}

/** 0.5 long, faces +x. White is the Arctic fox in its winter coat. */
export function fox(kit: Kit, p: P, coat: string, size = 1) {
  const g = kit.live(p), red = coat !== '#f7fafb', leg = red ? '#3a2a26' : '#e3e9ec'
  g.scale.setScalar(size)
  kit.ball(g, coat, 0.17, 0, 0.2, 0, 0.1, 0.09)
  for (const u of [-0.1, 0.1]) for (const s of [-1, 1]) kit.box(g, leg, 0.035, 0.15, 0.035, u, 0, s * 0.045)
  const head = kit.live(g, 0.16, 0.3, 0), long = red ? 0.12 : 0.085
  kit.ball(head, coat, 0.085, 0.02, 0, 0, 0.075, 0.08); kit.cone(head, red ? '#fff3e2' : coat, 0.04, long, 0.07, -0.02, 0, 8).rotation.z = -Math.PI / 2; kit.ball(head, '#1d1920', 0.017, 0.07 + long, -0.02, 0)
  for (const s of [-1, 1]) { if (red) kit.cone(head, coat, 0.035, 0.09, -0.01, 0.05, s * 0.045, 6); else kit.ball(head, coat, 0.032, -0.01, 0.065, s * 0.05); kit.ball(head, '#1d1920', 0.012, 0.085, 0.02, s * 0.035) }
  const tail = kit.live(g, -0.15, 0.22, 0)
  kit.ball(tail, coat, 0.14, -0.1, 0.03, 0, 0.065, 0.065); kit.ball(tail, '#fffaf2', 0.05, -0.21, 0.045, 0)
  return Object.assign(g, { head, tail })
}

/** A wild reindeer in one piece, for herds. 0.6 long, faces +x. */
export function deer(kit: Kit, p: P, size = 1, coat = '#7c5f4a') {
  const g = kit.live(p)
  g.scale.setScalar(size)
  kit.ball(g, coat, 0.18, 0, 0.3, 0, 0.1, 0.09); kit.ball(g, '#eadfcd', 0.06, -0.15, 0.32, 0)
  kit.rod(g, '#eadfcd', [0.12, 0.32, 0], [0.22, 0.45, 0], 0.05); kit.ball(g, coat, 0.08, 0.27, 0.46, 0, 0.05, 0.045)
  for (const u of [-0.11, 0.11]) for (const s of [-1, 1]) kit.box(g, coat, 0.035, 0.26, 0.035, u, 0, s * 0.05)
  for (const s of [-1, 1]) { kit.tube(g, '#c9a57c', [[0.22, 0.49, s * 0.02], [0.13, 0.62, s * 0.08], [0.19, 0.76, s * 0.12]], 0.013); kit.rod(g, '#c9a57c', [0.14, 0.6, s * 0.07], [0.27, 0.66, s * 0.08], 0.01) }
  return g
}

/** A ruff, 0.35 tall, faces +x. No collar gives a plain one. */
export function ruff(kit: Kit, p: P, collar?: string, size = 1) {
  const g = kit.live(p), body = collar ? '#8a6b4b' : '#a88f6c'
  g.scale.setScalar(size)
  for (const s of [-1, 1]) kit.rod(g, '#e08a2b', [0, 0, s * 0.03], [0, 0.13, s * 0.03], 0.012)
  kit.ball(g, body, 0.14, 0, 0.2, 0, 0.085, 0.085); kit.cone(g, '#6d5239', 0.05, 0.14, -0.1, 0.2, 0, 6).rotation.z = 1.4
  const mane = kit.live(g, 0.1, 0.25, 0)
  if (collar) { kit.ball(mane, collar, 0.085, 0.03, 0, 0, 0.13, 0.14); for (const s of [-1, 1]) kit.ball(mane, collar, 0.035, 0.03, 0.15, s * 0.055, 0.06) }
  kit.ball(g, body, 0.055, 0.14, 0.33, 0); kit.rod(g, body, [0.08, 0.23, 0], [0.14, 0.33, 0], 0.03); kit.cone(g, '#e08a2b', 0.014, 0.11, 0.18, 0.325, 0, 6).rotation.z = -1.75
  for (const s of [-1, 1]) kit.ball(g, '#14100f', 0.011, 0.17, 0.35, s * 0.035)
  return Object.assign(g, { mane })
}

export interface Dress { trousers?: string; hair?: string; hat?: string; skirt?: string; pack?: string; crown?: boolean; tall?: string }
/** A person in one piece: cheap in a crowd. Faces +z. */
export function doll(kit: Kit, p: P, coat: string, { trousers = '#3a4660', hair = '#6d4630', hat, skirt, pack, crown, tall }: Dress = {}) {
  const g = kit.live(p)
  if (skirt) kit.lathe(g, skirt, [[0, 0], [0.13, 0], [0.09, 0.17], [0, 0.2]], 0, 0.01, 0, 10)
  else for (const s of [-1, 1]) kit.box(g, trousers, 0.065, 0.18, 0.08, s * 0.045, 0, 0)
  kit.lathe(g, coat, [[0, 0], [0.105, 0], [0.1, 0.09], [0.075, 0.19], [0, 0.22]], 0, 0.14, 0, 10)
  kit.ball(g, '#f0c09a', 0.09, 0, 0.43, 0); kit.ball(g, hat ?? hair, 0.094, 0, 0.455, -0.022, 0.08)
  for (const s of [-1, 1]) { kit.ball(g, '#241d2b', 0.012, s * 0.034, 0.435, 0.084); kit.rod(g, coat, [s * 0.08, 0.32, 0], [s * 0.12, 0.19, 0.03], 0.027) }
  if (pack) { kit.box(g, pack, 0.17, 0.24, 0.1, 0, 0.17, -0.13); kit.rod(g, '#e8d9b0', [-0.1, 0.44, -0.13], [0.1, 0.44, -0.13], 0.035) }
  if (crown) { kit.disk(g, '#f0c23a', 0.075, 0.06, 0, 0.5, 0, 0.09, 10); for (let i = 0; i < 5; i++) kit.cone(g, '#f0c23a', 0.025, 0.06, 0.075 * Math.cos(i * 1.26), 0.55, 0.075 * Math.sin(i * 1.26), 5) }
  if (tall) { kit.disk(g, tall, 0.12, 0.02, 0, 0.5, 0); kit.disk(g, tall, 0.07, 0.13, 0, 0.51, 0, 0.075, 12) }
  return g
}

/** One piece of a train, 1 long, along +x. */
export function carriage(kit: Kit, p: P, kind: 'loco' | 'steam' | 'coach' | 'old') {
  const g = kit.live(p)
  for (const u of [-0.3, 0, 0.3]) for (const s of [-1, 1]) kit.disk(g, '#23222a', 0.07, 0.03, u, 0.07, s * 0.12 - 0.015, 0.07, 12).rotation.x = Math.PI / 2
  if (kind === 'steam') {
    kit.box(g, '#2a2d33', 0.95, 0.06, 0.28, 0, 0.1, 0); kit.disk(g, '#2f5a45', 0.13, 0.58, 0.44, 0.31, 0).rotation.z = Math.PI / 2; kit.disk(g, '#1f2126', 0.135, 0.05, 0.47, 0.31, 0).rotation.z = Math.PI / 2
    kit.box(g, '#2f5a45', 0.32, 0.4, 0.3, -0.3, 0.14, 0); kit.box(g, '#1f2126', 0.38, 0.03, 0.34, -0.3, 0.54, 0); kit.box(g, kit.window, 0.33, 0.12, 0.2, -0.3, 0.36, 0)
    kit.disk(g, '#1f2126', 0.045, 0.2, 0.33, 0.41, 0, 0.06, 10); kit.ball(g, '#d9a53c', 0.055, 0.12, 0.45, 0); kit.ball(g, kit.glow('#fff2b8', '#fff7dd'), 0.04, 0.48, 0.45, 0)
    kit.cone(g, '#b23a2c', 0.16, 0.2, 0.44, 0.1, 0, 4).rotation.z = -Math.PI / 2 // the snow plough
    return g
  }
  const c = kind === 'old' ? '#7a4a2e' : '#c33a35', top = kind === 'old' ? '#3f3a3a' : '#5c6068'
  kit.box(g, c, 0.94, 0.3, 0.27, 0, 0.12, 0); kit.box(g, top, 0.9, 0.05, 0.25, 0, 0.42, 0)
  if (kind === 'loco') { kit.box(g, c, 0.14, 0.18, 0.25, 0.5, 0.12, 0); kit.box(g, '#26303f', 0.05, 0.11, 0.22, 0.465, 0.29, 0); for (const s of [-1, 1]) kit.ball(g, kit.glow('#fff2b8', '#fff7dd'), 0.03, 0.57, 0.18, s * 0.08) }
  kit.box(g, kind === 'old' ? '#e3c795' : '#e9e5da', 0.945, 0.035, 0.275, 0, 0.2, 0)
  for (const u of [-0.32, -0.11, 0.11, 0.32]) for (const s of [-1, 1]) kit.box(g, kit.window, 0.13, 0.11, 0.02, u, 0.26, s * 0.135)
  return g
}

/** The mountains as Sohlberg saw them, 2.4 wide, in separate layers: each is a live group and slides in by itself. */
export function winterNight(kit: Kit, p: P) {
  const layer = (z: number, build: (g: P) => void) => { const g = kit.live(p, 0, 0, z); build(g); return g }
  const tree = (g: P, pts: P3[]) => kit.tube(g, '#101a3d', pts, 0.022)
  return [
    layer(0, (g) => { kit.box(g, kit.lit('#1d3f9c'), 2.4, 1.6, 0.03); kit.box(g, kit.lit('#2a59bd'), 2.4, 0.75, 0.034) }),
    layer(0.05, (g) => { kit.cut(g, kit.lit('#7fb2ea'), [[-1.2, 0.35], [-1.2, 0.75], [-0.95, 0.95], [-0.7, 0.92], [-0.42, 1.12], [-0.2, 0.86], [0, 0.72], [0.2, 0.9], [0.45, 1.2], [0.62, 1.16], [0.85, 0.9], [1.2, 0.72], [1.2, 0.35]], 0.04) }),
    layer(0.09, (g) => { kit.cut(g, kit.lit('#c3e0fa'), [[-0.85, 0.35], [-0.6, 0.72], [-0.44, 1.04], [-0.36, 0.8], [-0.2, 0.55], [0, 0.45], [0.25, 0.66], [0.47, 1.1], [0.56, 0.84], [0.75, 0.6], [0.9, 0.35]], 0.03); kit.cut(g, kit.lit('#3d70cd'), [[-1.2, 0], [-1.2, 0.5], [-0.5, 0.36], [0, 0.44], [0.6, 0.34], [1.2, 0.5], [1.2, 0]], 0.05) }),
    layer(0.14, (g) => {
      kit.cut(g, kit.lit('#18285f'), [[-1.2, 0], [-1.2, 0.26], [-0.7, 0.14], [0, 0.09], [0.7, 0.15], [1.2, 0.28], [1.2, 0]], 0.04)
      for (const s of [-1, 1]) { tree(g, [[s * 1.1, 0.1, 0.03], [s * 1.02, 0.7, 0.03], [s * 1.08, 1.45, 0.03]]); tree(g, [[s * 1.04, 0.55, 0.03], [s * 0.86, 0.85, 0.03], [s * 0.82, 1.15, 0.03]]); tree(g, [[s * 1.03, 0.8, 0.03], [s * 1.15, 1.05, 0.03], [s * 1.14, 1.3, 0.03]]); tree(g, [[s * 0.86, 0.1, 0.03], [s * 0.82, 0.35, 0.03], [s * 0.72, 0.62, 0.03]]) }
    }),
  ]
}

/** The wooden heart of Viewpoint Snøhetta: a wall of stacked pine, milled into benches and hollows on both sides. */
export const PINE = { half: 1.36, h: 0.72, door: [0.4, 0.68] } as const
const smooth = (pts: [y: number, z: number][], y: number) => {
  let i = 1
  while (i < pts.length - 1 && pts[i][0] < y) i++
  const [a, p] = pts[i - 1], [b, q] = pts[i], k = Math.min(1, Math.max(0, (y - a) / (b - a)))
  return p + (q - p) * k * k * (3 - 2 * k)
}
/** Where the surface is, seen from the sunny side (`front`) or from the fireside. */
export function pine(x: number, y: number, front: boolean) {
  const seat = 0.5 + 0.5 * Math.sin(x * 2.7 + 0.5), roll = Math.sin(x * 2.1 - 0.7), curl = Math.sin(x * 3.1 + 1.4)
  return front
    ? smooth([[0, 0.34 + 0.14 * seat], [0.13, 0.36 + 0.14 * seat], [0.25 + 0.07 * roll, 0.2 - 0.05 * roll], [0.48, 0.16 - 0.08 * curl], [0.72, 0.33 + 0.17 * roll]], y)
    : smooth([[0, -0.18 - 0.07 * curl], [0.12, -0.2 - 0.07 * curl], [0.2, -0.07], [0.42, 0.04 + 0.04 * roll], [0.72, -0.24 - 0.14 * curl]], y)
}
/** The wall in `n` slices from left to right, with the doorway left open. Each is a live group standing at its own middle. */
export function pineWall(kit: Kit, p: P, n = 10) {
  const { half, h, door: [d0, d1] } = PINE, left = Math.round((n * (half + d0)) / (2 * half - d1 + d0)), rows = 16, cols = 6
  const tints = ['#d99a58', '#cf8d4c', '#e0a564', '#c98546', '#d6954f'].map((c) => new T.Color(c)), cap = new T.Color('#b97a40')
  return Array.from({ length: n }, (_, i) => {
    const [a, b] = i < left ? [-half + ((half + d0) * i) / left, -half + ((half + d0) * (i + 1)) / left] : [d1 + ((half - d1) * (i - left)) / (n - left), d1 + ((half - d1) * (i - left + 1)) / (n - left)]
    const mid = (a + b) / 2, g = kit.live(p, mid, 0, 0), pos: number[] = [], nor: number[] = [], col: number[] = [], v = new T.Vector3()
    const put = (x: number, y: number, z: number, c: T.Color, m: P3) => { pos.push(x - mid, y, z); nor.push(...m); col.push(c.r, c.g, c.b) }
    const quad = (q: [P3, P3][], c: T.Color, flip: boolean) => { for (const k of flip ? [0, 2, 1, 1, 2, 3] : [0, 1, 2, 1, 3, 2]) put(...q[k][0], c, q[k][1]) }
    for (const front of [true, false]) for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
      const s = front ? 1 : -1, beam = r >> 1
      const at = (x: number, y: number): [P3, P3] => { const e = 0.012, f = (u: number, w: number) => pine(u, w, front); v.set(-s * (f(x + e, y) - f(x - e, y)) / (2 * e), -s * (f(x, y + e) - f(x, y - e)) / (2 * e), s).normalize(); return [[x, y, f(x, y)], [v.x, v.y, v.z]] }
      const x0 = a + ((b - a) * k) / cols, x1 = a + ((b - a) * (k + 1)) / cols, y0 = (h * r) / rows, y1 = (h * (r + 1)) / rows
      quad([at(x0, y0), at(x1, y0), at(x0, y1), at(x1, y1)], tints[Math.floor(dice(beam, Math.floor((x0 + x1) / 0.9 + beam * 0.37)) * 5)], !front)
    }
    for (const [x, s] of [[a, -1], [b, 1]] as const) for (let r = 0; r < rows; r++) { const m: P3 = [s, 0, 0], y0 = (h * r) / rows, y1 = (h * (r + 1)) / rows; quad([[[x, y0, pine(x, y0, false)], m], [[x, y0, pine(x, y0, true)], m], [[x, y1, pine(x, y1, false)], m], [[x, y1, pine(x, y1, true)], m]], cap, s > 0) }
    for (let k = 0; k < cols; k++) { const m: P3 = [0, 1, 0], x0 = a + ((b - a) * k) / cols, x1 = a + ((b - a) * (k + 1)) / cols; quad([[[x0, h, pine(x0, h, true)], m], [[x1, h, pine(x1, h, true)], m], [[x0, h, pine(x0, h, false)], m], [[x1, h, pine(x1, h, false)], m]], cap, false) }
    const geo = kit.colored(pos, col)
    geo.setAttribute('normal', new T.Float32BufferAttribute(nor, 3))
    kit.mesh(g, geo, '#ffffff')
    return g
  })
}
