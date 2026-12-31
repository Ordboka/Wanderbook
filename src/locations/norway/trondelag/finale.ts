import * as T from 'three'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp, smooth } from '@/engine/ease'
import { crowd, mould } from '@/engine/stagecraft'
import { spell } from '@/engine/letters'
import { show as light } from '@/engine/lights'
import { defineFinale } from '@/engine/party'
import type { Kit, P3 } from '@/engine/kit'
import { show } from '../more-romsdal/parts'
import { tractor } from '../rogaland/parts'
import { B, BEATS, HEI, concert } from './band'
import { guitar, local, moustache } from './parts'
import { bare } from './stage'

// Trønderrock. A guitar without power, a barn that is an amplifier, and one long orange cable that takes the scenic route from one to the other. When the song goes up a tone, all that slack jumps up from the ground at once, and is the name.
const OPEN = 1.4, GO = 1.85, WRITE = 3.2, PLUG = 7.45, ONE = 8.4, WAKE = ONE + 7.4 * B, KEY = ONE + 16 * B, JUMP = KEY - B, THROW = ONE + 22 * B, LAND = ONE + BEATS * B, WINK = LAND + 5 * B, END = 19.9

const R = 0.5523 // makes a quarter of an ellipse out of a curve
/** The whole name in one go, as a cable would write it. The letter Ø is not quite finished yet. */
function handwriting() {
  const p = new T.Path(); let x = 0
  const C = (...a: number[]) => p.bezierCurveTo(x + a[0], a[1], x + a[2], a[3], x + a[4], a[5]), L = (a: number, b: number) => p.lineTo(x + a, b)
  /** `n` quarters round, from quarter `from` (0 is to the right, 1 up). */
  const round = (cx: number, from: number, n: number, way: 1 | -1) => { for (let i = 0; i < n; i++, from += way) { const a = (from * Math.PI) / 2, b = ((from + way) * Math.PI) / 2, [c, s, u, v] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b)], k = way * R; C(cx + 0.24 * (c - k * s), 0.28 + 0.28 * (s + k * c), cx + 0.24 * (u + k * v), 0.28 + 0.28 * (v - k * u), cx + 0.24 * u, 0.28 + 0.28 * v) } }
  p.moveTo(-0.06, 0.97) // T
  C(0.12, 1.09, 0.42, 0.98, 0.64, 1.05); C(0.8, 1.1, 0.8, 1.2, 0.68, 1.2); C(0.46, 1.2, 0.34, 0.95, 0.33, 0.66); L(0.33, 0.2); C(0.33, 0.06, 0.39, 0, 0.5, 0); x += 0.5
  C(0.16, 0, 0.24, 0.14, 0.25, 0.36); C(0.26, 0.6, 0.22, 0.7, 0.15, 0.7); C(0.06, 0.7, 0.05, 0.52, 0.2, 0.5); C(0.36, 0.48, 0.46, 0.53, 0.46, 0.36); L(0.46, 0.17); C(0.46, 0.05, 0.51, 0, 0.6, 0); x += 0.6 // r
  L(0.28, 0); round(0.28, 3, 4, 1); L(0.6, 0); x += 0.6 // o
  C(0.08, 0, 0.12, 0.05, 0.12, 0.17); L(0.12, 0.32); C(0.12, 0.48, 0.2, 0.56, 0.3, 0.56); C(0.41, 0.56, 0.47, 0.48, 0.47, 0.34); L(0.47, 0.17); C(0.47, 0.05, 0.52, 0, 0.61, 0); x += 0.61 // n
  L(0.27, 0); round(0.27, 3, 5, 1); C(0.51, 0.55, 0.68, 0.74, 0.68, 0.97); C(0.68, 1.13, 0.51, 1.13, 0.51, 0.95); L(0.51, 0.17); C(0.51, 0.05, 0.56, 0, 0.66, 0); x += 0.66 // d
  C(0.2, 0, 0.45, 0.18, 0.45, 0.37); C(0.45, 0.49, 0.38, 0.56, 0.29, 0.56); C(0.16, 0.56, 0.08, 0.43, 0.08, 0.28); C(0.08, 0.11, 0.17, 0, 0.31, 0); L(0.46, 0); x += 0.46 // e
  C(0.18, 0, 0.38, 0.5, 0.38, 0.93); C(0.38, 1.06, 0.33, 1.12, 0.27, 1.12); C(0.19, 1.12, 0.16, 1.03, 0.16, 0.92); L(0.16, 0.18); C(0.16, 0.05, 0.21, 0, 0.31, 0); x += 0.31 // l
  C(0.08, 0, 0.1, 0.13, 0.1, 0.28); round(0.34, 2, 6, -1); C(0.58, 0.1, 0.62, 0, 0.73, 0); x += 0.73 // a
  C(0.08, 0, 0.1, 0.13, 0.1, 0.28); round(0.34, 2, 6, -1); L(0.58, -0.2); C(0.58, -0.5, 0.2, -0.52, 0.2, -0.32); C(0.2, -0.14, 0.5, -0.06, 0.85, 0.08) // g
  return p
}
const SLANT = 0.176, O = { x: 1.38, y: 0.28 }, WIDE = 5.32

/** A hill with woods on it. Until it hears something it likes, and then it sings along. About 9 wide and 6.4 high, facing +z. */
function giant(kit: Kit, p: T.Object3D) {
  const H = 6.4, W = 4.9, wide = (y: number) => W * Math.max(0, 1 - y / H) ** 0.72, g = kit.live(p), pos: number[] = [], col: number[] = [], c = new T.Color(), rows = 12, seg = 26
  const at = (i: number, j: number): P3 => { const y = (i / rows) * H, a = ((j % seg) / seg) * TAU, r = i === rows ? 0 : wide(y) * (0.93 + 0.14 * dice(i, j % seg)); return [Math.sin(a) * r, y - 0.2 + (i && i < rows ? 0.14 * (dice(j % seg, i) - 0.5) : 0), Math.cos(a) * r * 0.8] }
  for (let i = 0; i < rows; i++) for (let j = 0; j < seg; j++) for (const [n, tri] of [[at(i, j), at(i, j + 1), at(i + 1, j)], [at(i, j + 1), at(i + 1, j + 1), at(i + 1, j)]].entries()) { const y = i + dice(j, i + n) * 1.6; c.set(y > 10 ? '#f7fafc' : y > 7.2 ? (n ? '#8d949a' : '#7f868e') : y > 3.4 ? (n ? '#93998f' : '#858c86') : y > 2 ? '#7c9a5c' : n ? '#76a456' : '#6d9a50'); for (const v of tri) { pos.push(...v); col.push(c.r, c.g, c.b) } }
  kit.mesh(g, kit.colored(pos, col), '#ffffff')
  const front = (y: number) => wide(y) * 0.8
  kit.ball(g, '#a39b93', 0.62, 0, 2.95, front(2.95) - 0.02, 0.5, 0.62); kit.ball(g, '#948d87', 0.36, -0.42, 2.8, front(2.8) - 0.08, 0.3, 0.36); kit.ball(g, '#948d87', 0.36, 0.42, 2.8, front(2.8) - 0.08, 0.3, 0.36)
  const eyes = [-1, 1].map((s) => { const e = kit.live(g, s * 0.78, 3.85, front(3.85) - 0.12); kit.ball(e, '#fffdf4', 0.42); const pupil = kit.live(e); kit.ball(pupil, '#231d28', 0.19, 0, 0, 0.32); kit.ball(pupil, '#ffffff', 0.055, 0.06, 0.08, 0.49); const lid = kit.live(e); kit.mesh(lid, new T.SphereGeometry(0.46, 18, 9, 0, TAU, 0, Math.PI / 2), '#8b9189'); const brow = kit.live(e, 0, 0.55, 0.3); for (let i = 0; i < 6; i++) kit.cone(brow, '#23482f', 0.13, 0.36, (i - 2.5) * 0.17, -0.02 - 0.03 * Math.abs(i - 2.5), 0, 6).rotation.z = -s * 0.25; return { pupil, lid, brow } })
  // The moustache is the forest: rows of spruce, thick in the middle and curling up at the ends.
  const halves = [-1, 1].map((s) => { const h = kit.live(g, s * 0.12, 2.42, front(2.42) + 0.2); for (let i = 0; i < 46; i++) { const k = (i % 23) / 22, row = Math.floor(i / 23), x = 0.1 + 2.25 * k, droop = -0.62 * Math.sin(k * 2.6) + 1.15 * Math.max(0, k - 0.55) ** 1.5 * 2, fat = 1 - 0.72 * k, m = kit.cone(h, ['#1f4630', '#2a5638', '#23482f'][i % 3], 0.24 * fat + 0.05, 0.95 * fat + 0.26, s * x, droop + (row ? 0.22 * fat : 0), -0.1 - 0.42 * k * k + (row ? -0.14 : 0.1), 6); m.rotation.z = -s * lerp(2.75, 0.55, ramp(k, 0.1, 1)) } return h })
  const mouth = kit.live(g, 0, 1.5, front(1.5) - 0.05); kit.ball(mouth, '#2a1218', 0.7, 0, 0, 0, 0.62, 0.3); kit.ball(mouth, '#c8473f', 0.42, 0, -0.26, 0.14, 0.24, 0.24)
  return { g, eyes, halves, mouth }
}

export default defineFinale({
  text: '“Trønderrock”: loud guitars, sung in the dialect of Trøndelag. A journalist gave it the name in 1972, and it has never quite been turned down since. The other thing people here are known for is the [moustache](bart). Not everybody has one. We checked with a mountain.',
  source: 'https://en.wikipedia.org/wiki/Tr%C3%B8nder_rock',
  show(stage) {
    const { kit, root, sound, sparks, locate, facing, sky } = stage, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), UP = V(0, 1, 0)
    const word = spell('*', stage, { '*': [WIDE, () => [handwriting()]] }), stroke = word.strokes[0]
    const lean = <P extends { x: number; y: number }>(p: P) => { p.x += SLANT * (p.y + 0.5) - 0.1; return p }

    // ---------- the band, on a hay trailer ----------
    const deck = kit.live(root); deck.position.copy(locate(63.44, 11.86)); const SIZE = 2.6; deck.scale.setScalar(SIZE)
    kit.box(deck, '#a5784a', 2.5, 0.07, 1.05, 0, 0.26, 0); for (let i = 0; i < 9; i++) kit.box(deck, '#8a5f38', 0.02, 0.075, 1.05, -1.12 + i * 0.28, 0.262, 0); kit.box(deck, '#c8372d', 2.54, 0.09, 0.03, 0, 0.2, 0.53)
    for (const x of [-0.85, 0.85]) for (const s of [-1, 1]) { kit.disk(deck, '#22242e', 0.17, 0.09, x, 0.17, s * 0.42 - 0.04, 0.17, 16).rotation.x = Math.PI / 2; kit.disk(deck, '#e6c36a', 0.07, 0.1, x, 0.17, s * 0.42 - 0.04, 0.07, 12).rotation.x = Math.PI / 2 }
    for (const [x, z, t] of [[-1.05, -0.36, 0.1], [1.08, -0.34, -0.2], [0.75, -0.42, 0.3]]) { const b = kit.group(deck, x, 0.33, z); b.rotation.y = t; kit.box(b, '#e3c264', 0.34, 0.2, 0.22); for (const u of [-0.1, 0.1]) kit.box(b, '#b98f3a', 0.012, 0.205, 0.225, u, 0, 0) }
    for (let i = 0; i < 11; i++) { const x = -1.2 + i * 0.24, y = 1.2 - 0.13 * Math.sin((i / 10) * Math.PI); kit.ball(deck, kit.lit(['#ffd27a', '#ff9a76', '#fff0c0'][i % 3]), 0.03, x, y, -0.5) } kit.tube(deck, '#33394a', Array.from({ length: 11 }, (_, i): P3 => [-1.2 + i * 0.24, 1.225 - 0.13 * Math.sin((i / 10) * Math.PI), -0.5]), 0.006); for (const x of [-1.2, 1.2]) kit.rod(deck, '#7a5a42', [x, 0.3, -0.5], [x, 1.26, -0.5], 0.016)
    const looks = [{ coat: '#c8553d', vest: '#2a2420', hair: '#4a2f1d', bart: '#4a2f1d', trousers: '#33405a' }, { coat: '#e6c36a', vest: '#3a2a20', hair: '#8a5a34', bart: '#8a5a34', trousers: '#2b2d36' }, { coat: '#8fb0c4', vest: '#2a2420', hair: '#2b2024', bart: '#2b2024', trousers: '#4a3a30' }, { coat: '#5b7a4a', hair: '#a8481f', trousers: '#33405a' }]
    const [lead, box, drum, bass] = looks.map(({ coat, ...rest }, i) => { const g = local(kit, deck, coat, rest); g.position.set([0.06, -0.62, 0.52, 1.0][i], 0.33, [0.3, 0.18, -0.12, 0.26][i]); g.rotation.y = [0, 0.3, -0.1, -0.35][i]; return g }) // the one on bass is a woman, and has no moustache. She does not need one
    kit.ball(bass, '#a8481f', 0.092, 0, 0.36, -0.055, 0.15, 0.06)
    const axe = guitar(kit, root), low = guitar(kit, bass); low.scale.setScalar(0.62); low.position.set(0.03, 0.27, 0.14); low.rotation.z = 0.4
    const bellows = kit.live(box, 0, 0.24, 0.13), ends = [-1, 1].map((s) => { const e = kit.live(bellows); kit.box(e, '#b3263c', 0.05, 0.2, 0.12, 0, -0.1, 0); kit.box(e, '#fbf8ef', 0.02, 0.16, 0.03, s * 0.03, -0.08, 0.05); return e }), folds = kit.live(bellows); for (let i = 0; i < 8; i++) kit.box(folds, i % 2 ? '#22242e' : '#fbf8ef', 0.125, 0.17, 0.1, (i - 3.5) * 0.125, -0.085, 0)
    const kitDrums = kit.group(deck, 0.52, 0.33, 0.1); kit.disk(kitDrums, '#c8372d', 0.14, 0.13, 0, 0.14, 0.02, 0.14, 18).rotation.x = Math.PI / 2; kit.disk(kitDrums, '#fbf8ef', 0.13, 0.135, 0, 0.14, 0.02, 0.13, 18).rotation.x = Math.PI / 2; for (const s of [-1, 1]) { kit.disk(kitDrums, '#c8372d', 0.075, 0.08, s * 0.13, 0.27, -0.03, 0.075, 14); kit.disk(kitDrums, '#fbf8ef', 0.07, 0.085, s * 0.13, 0.27, -0.03, 0.07, 14); kit.rod(kitDrums, '#c9ccd2', [s * 0.27, 0, -0.06], [s * 0.25, 0.44, -0.06], 0.007) } const plates = [-1, 1].map((s) => { const c = kit.live(kitDrums, s * 0.25, 0.44, -0.06); kit.disk(c, '#e2b04a', 0.11, 0.008, 0, 0, 0, 0.02, 16); return c }); for (const a of drum.arms) kit.rod(a, '#e3c9a0', [0, -0.17, 0], [0, -0.2, 0.17], 0.008)

    // What pulled the stage here. Its exhaust pipe is the only special effect they could afford.
    const pull = tractor(kit, deck, '#c8372d'); pull.position.set(-1.86, 0, 0); pull.rotation.y = Math.PI; pull.scale.setScalar(1.25); kit.rod(deck, '#33394a', [-1.6, 0.24, 0], [-1.2, 0.26, 0], 0.025)
    const flame = kit.live(pull, 0.2, 0.5, 0.06); light(flame, new T.Mesh(new T.ConeGeometry(0.075, 0.5, 9, 1, true).translate(0, 0.25, 0), new T.MeshBasicMaterial({ color: '#ff8a2a', transparent: true, opacity: 0.8, depthWrite: false, blending: T.AdditiveBlending })), 2); light(flame, new T.Mesh(new T.ConeGeometry(0.04, 0.28, 9, 1, true).translate(0, 0.14, 0), new T.MeshBasicMaterial({ color: '#fff0b0', transparent: true, depthWrite: false, blending: T.AdditiveBlending })), 2)
    /** Lamps on the posts, and what they do to the evening. */
    const beams = ['#ff9a3c', '#ff4f3a', '#ff4f3a', '#ff9a3c'].map((c, i) => {
      const lamp = kit.live(deck, [-1.2, -0.85, 0.85, 1.2][i], 0.38, -0.5), geo = new T.CylinderGeometry(0.42, 0.035, 3.6, 18, 1, true).translate(0, 1.8, 0), hue = new T.Color(c), at = geo.attributes.position, col = new Float32Array(at.count * 3); for (let k = 0; k < at.count; k++) if (at.getY(k) < 1) hue.toArray(col, k * 3)
      kit.disk(lamp, '#22242e', 0.05, 0.1, 0, -0.06, 0, 0.065, 12); geo.setAttribute('color', new T.BufferAttribute(col, 3)); const ray = light(lamp, new T.Mesh(geo, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending })), 2); return { lamp, ray: ray.material }
    })
    // Everybody from the farms around. They come running when the accordion begins, and stay for the rest.
    const COATS = ['#5a7f9c', '#c8553d', '#e6c36a', '#5b7a4a', '#8a4f7a', '#d9d2c0'], HAIR = ['#4a2f1d', '#d9b26a', '#2b2024', '#8a5a34', '#a8481f', '#6d4630'], PER = 6
    const folk = COATS.map((coat, i) => crowd(root, mould((g) => {
      kit.lathe(g, coat, [[0, 0], [0.105, 0], [0.1, 0.09], [0.075, 0.19], [0, 0.22]], 0, 0.14, 0, 9); for (const s of [-1, 1]) kit.box(g, i % 2 ? '#33405a' : '#4a3a30', 0.065, 0.18, 0.08, s * 0.045, 0, 0); kit.ball(g, '#f0c09a', 0.09, 0, 0.43, 0); kit.ball(g, HAIR[i], 0.095, 0, 0.455, -0.022, 0.08)
      // One fist or two. One of them has taken off a cap to wave it.
      for (const s of i % 3 ? [1] : [-1, 1]) { kit.rod(g, coat, [s * 0.085, 0.32, 0], [s * 0.15, 0.52, 0.05], 0.03); kit.ball(g, '#f0c09a', 0.034, s * 0.155, 0.545, 0.055) } if (i % 3) kit.rod(g, coat, [-0.085, 0.32, 0], [-0.13, 0.17, 0.02], 0.03); if (i === 4) kit.disk(g, '#c8372d', 0.085, 0.05, 0.16, 0.57, 0.06)
    }), PER)), seats = Array.from({ length: COATS.length * PER }, (_, i) => { const row = i % 3, k = Math.floor(i / 3) / (COATS.length * PER / 3 - 1); return { x: (k - 0.5) * (3.1 + row * 0.5) + 0.16 * (dice(i) - 0.5) + (row === 1 ? 0.12 : 0), z: 1.3 + row * 0.36 + 0.12 * dice(i, 2), late: 0.9 * dice(i, 3), side: k < 0.5 ? -1 : 1, size: 0.9 + 0.2 * dice(i, 4) } })
    const spot = V(), turned = new T.Quaternion(), stance = new T.Euler(0, 0, 0, 'YXZ')

    // ---------- the barn ----------
    const amp = kit.live(root); amp.position.copy(locate(63.0, 10.12)); const red = '#a8362b', AW = 4.6, AH = 2.5
    for (const [w, h, d, x, y, z] of [[AW, AH, 0.12, 0, 0, -1], [0.12, AH, 2, -AW / 2, 0, 0], [0.12, AH, 2, AW / 2, 0, 0], [AW, 0.36, 0.12, 0, AH - 0.36, 1], [0.42, AH, 0.12, -AW / 2 + 0.21, 0, 1], [0.42, AH, 0.12, AW / 2 - 0.21, 0, 1]]) kit.box(amp, red, w, h, d, x, y, z)
    const lid = kit.live(amp); for (const s of [-1, 1]) { const r = kit.box(lid, '#6f7580', AW + 0.4, 0.1, 1.5, 0, AH + 0.36, s * 0.6); r.rotation.x = s * 0.6 } for (const s of [-1, 1]) kit.cut(lid, red, [[-1, 0], [1, 0], [0, 0.78]], 0.12, 0, 0, 0).applyMatrix4(new T.Matrix4().makeTranslation(s * AW / 2, AH - 0.02, 0).multiply(new T.Matrix4().makeRotationY(Math.PI / 2)))
    kit.box(amp, '#1d1a20', AW - 0.8, AH - 0.4, 0.1, 0, 0.02, 0.5); kit.box(amp, '#c9973a', AW - 0.84, 0.06, 0.12, 0, AH - 0.46, 0.55); kit.box(amp, '#c9973a', AW - 0.84, 0.06, 0.12, 0, 0.04, 0.55)
    const cones = [-0.92, 0.92].map((x) => { const c = kit.live(amp, x, 1.06, 0.58); kit.disk(c, '#3a363f', 0.82, 0.1, 0, 0, 0, 0.82, 28).rotation.x = Math.PI / 2; kit.disk(c, '#8b8a92', 0.68, 0.06, 0, 0, 0.09, 0.4, 28).rotation.x = Math.PI / 2; kit.ring(c, '#c9ccd2', 0.8, 0.04, 0, 0, 0.1); kit.ball(c, '#e2b04a', 0.24, 0, 0, 0.14, 0.24, 0.14); return c })
    const doors = [-1, 1].map((s) => { const d = kit.live(amp, s * (AW / 2 - 0.42), 0, 1.02), w = AW / 2 - 0.42; kit.box(d, '#8f2c22', w, AH - 0.36, 0.08, (-s * w) / 2, 0, 0); for (const y of [0.06, AH - 0.5]) kit.box(d, '#fff8ec', w, 0.09, 0.1, (-s * w) / 2, y, 0); const x = kit.box(d, '#fff8ec', Math.hypot(w, AH - 0.6), 0.09, 0.1, (-s * w) / 2, (AH - 0.4) / 2, 0); x.rotation.z = s * Math.atan2(AH - 0.6, w); return d })
    // It goes to eleven.
    const dial = kit.live(amp, 0, AH + 0.55, 1.35); kit.disk(dial, '#fff6df', 1.02, 0.1, 0, 0, 0, 1.02, 36).rotation.x = Math.PI / 2; kit.ring(dial, '#22242e', 1.02, 0.06, 0, 0, 0.06); const turnOf = (n: number) => (0.5 - (n - 5.5) * 0.136) * Math.PI
    for (let n = 0; n <= 11; n++) { const a = turnOf(n); kit.sign(dial, `${n}`, n === 11 ? 0.34 : 0.19, Math.cos(a) * 0.8, Math.sin(a) * 0.8, n === 11 ? 0.125 : 0.115, { bg: n === 11 ? '#d8322c' : '#fff6df', ink: n === 11 ? '#ffffff' : '#22242e', font: '800 96px Arial, sans-serif' }) }
    const knob = kit.live(dial, 0, 0, 0.1); kit.disk(knob, '#22242e', 0.42, 0.18, 0, 0, 0, 0.36, 24).rotation.x = Math.PI / 2; kit.box(knob, '#fff6df', 0.34, 0.07, 0.03, 0.22, -0.035, 0.18)

    // ---------- the mountain ----------
    const { g: mountain, eyes, halves, mouth } = giant(kit, root), hillAt = locate(64.02, 10.98); hillAt.y = 0
    const spots: [number, number, number, number][] = [[63.43, 10.395, 0.55, 0.42], [63.0, 10.9, 0.95, 0.4], [63.73, 9.54, 0.7, 0.42], [64.47, 11.7, 0.6, 0.42], [64.1, 11.95, 0.6, 0.55], [65.1, 11.55, 1.2, 0.5], [62.68, 11.32, 0.6, 0.4], [63.62, 8.75, 0.7, 0.5], [62.75, 9.8, 0.6, 0.5]]
    const beards = spots.map(([a, b, y, s], i) => { const g = kit.live(root); moustache(kit, g, s * 2.6, 0, 0, 0, ['#4a2f1d', '#8a5a34', '#2b2024', '#c98a3a'][i % 4], 0.3); g.position.copy(locate(a, b)); g.position.y += y; return g })

    // ---------- the cable ----------
    const ground = [[63.0, 10.32], [62.86, 10.75], [62.95, 11.3], [63.2, 11.95], [63.62, 12.25], [64.05, 12.6], [64.42, 12.5], [64.62, 11.95], [64.42, 11.2], [64.12, 10.45], [63.85, 9.85], [63.62, 9.2], [63.4, 8.75]].map(([a, b]) => { const v = locate(a, b); v.y += 0.22; return v }), RUN = 330, WORD = 760, RINGS = RUN + WORD + 90, SIDES = 7
    // And how it lies until then: past everybody, up to Namdalen, out to the coast and back.
    const tour = [[63.0, 10.32], [62.86, 10.75], [62.95, 11.3], [63.2, 12.05], [63.62, 12.35], [64.05, 12.75], [64.45, 13.1], [64.85, 13.0], [64.95, 12.4], [64.62, 11.95], [64.42, 11.2], [64.12, 10.3], [63.85, 9.85], [63.62, 9.2], [63.4, 8.75], [63.12, 9.1], [63.22, 9.7], [63.1, 10.5], [63.3, 10.95], [63.12, 11.4]].map(([a, b]) => { const v = locate(a, b); v.y = 0; return v }), lying = Array.from({ length: RINGS }, () => V()), up = Array.from({ length: RINGS }, () => V())
    ground[0].copy(amp.position).add(V(1.2, 0.35, 1.7))
    const spine = Array.from({ length: RINGS }, () => V()), fat = new Float32Array(RINGS), way = new Float32Array(RINGS), tube = (glow: boolean) => {
      const geo = new T.BufferGeometry(), ix: number[] = []; geo.setAttribute('position', new T.BufferAttribute(new Float32Array(RINGS * SIDES * 3), 3)); geo.setAttribute('color', new T.BufferAttribute(new Float32Array(RINGS * SIDES * 3), 3))
      for (let i = 0; i < RINGS - 1; i++) for (let j = 0; j < SIDES; j++) { const a = i * SIDES + j, b = i * SIDES + ((j + 1) % SIDES); ix.push(a, b, a + SIDES, b, b + SIDES, a + SIDES) }
      geo.setIndex(ix); return light(root, new T.Mesh(geo, glow ? new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.16, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide }) : new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })), glow ? 3 : 0)
    }, cable = tube(false), aura = tube(true)
    const plug = kit.live(root); kit.disk(plug, '#22242e', 0.16, 0.5, 0, 0, 0, 0.2, 14).rotation.z = -Math.PI / 2; kit.disk(plug, '#e2b04a', 0.075, 0.42, 0.48, 0, 0, 0.065, 12).rotation.z = -Math.PI / 2; kit.ball(plug, '#e2b04a', 0.085, 0.92, 0, 0, 0.075, 0.075); kit.ring(plug, '#22202b', 0.075, 0.014, 0.72, 0, 0).rotation.y = Math.PI / 2
    let last = '', full = 1, wordAt = 0, wordEnd = 0
    const jack = V(), front = V(), right = V(), a = V(), b = V(), n1 = V(), n2 = V()
    /** Where the cable lies. It only has to be worked out again when the camera has turned. */
    function layCable(t: number) {
      const move = T.MathUtils.clamp(t, JUMP, KEY + 0.5), key = `${facing().toFixed(3)} ${word.size.toFixed(2)} ${word.middle.y.toFixed(2)} ${move.toFixed(3)}`; if (key === last) return; last = key
      const start = word.put(lean(stroke.at(0))), end = word.put(lean(stroke.at(1))), first = lean(stroke.at(0.004)), dir = word.put(first).sub(start).normalize(), s = word.size
      const climb = new T.CatmullRomCurve3([...ground, sky(-1.02, -0.32).addScaledVector(front, -4), start.clone().addScaledVector(right, -0.42 * s).addScaledVector(UP, -0.42 * s), start.clone().addScaledVector(dir, -0.12 * s), start], false, 'centripetal')
      const fall = new T.CatmullRomCurve3([end, end.clone().addScaledVector(right, 0.2 * s).addScaledVector(UP, 0.02 * s), end.clone().addScaledVector(right, 0.3 * s).addScaledVector(UP, -0.35 * s).addScaledVector(front, 4), jack.clone().addScaledVector(right, 4.8).addScaledVector(UP, 0.3).addScaledVector(front, 1.3), jack.clone().addScaledVector(right, 1.3).addScaledVector(UP, -0.75).addScaledVector(front, 0.95), jack.clone().addScaledVector(right, 0.1).addScaledVector(UP, -0.4).addScaledVector(front, 0.4), jack], false, 'centripetal')
      climb.arcLengthDivisions = 600
      for (let i = 0; i < RINGS; i++) { if (i < RUN) climb.getPointAt(i / RUN, up[i]); else if (i < RUN + WORD) word.put(lean(stroke.at((i - RUN) / WORD)), up[i]); else fall.getPointAt((i - RUN - WORD) / (RINGS - RUN - WORD - 1), up[i]); fat[i] = i < RUN ? lerp(0.13, 0.036 * s, ramp(i / RUN, 0.72, 0.98)) : i < RUN + WORD ? 0.036 * s : lerp(0.036 * s, 0.09, ramp((i - RUN - WORD) / 90, 0.05, 0.7)) }
      if (move < KEY + 0.5) {
        const walk = new T.CatmullRomCurve3([ground[0], ...tour.slice(1), jack.clone().addScaledVector(right, 2.6).addScaledVector(front, 1.6), jack], false, 'centripetal'); walk.arcLengthDivisions = 600
        for (let i = 0; i < RINGS; i++) {
          const u = i / (RINGS - 1), v = walk.getPointAt(u, lying[i]), end = Math.min(ramp(u, 0, 0.02), 1 - ramp(u, 0.955, 1)); v.x += 0.35 * Math.sin(u * 95) * end; v.z += 0.35 * Math.cos(u * 71) * end; v.y = lerp(u < 0.5 ? ground[0].y : jack.y, bare(v.x, v.z) + 0.16, end)
          // It goes like a rope that somebody jerks: from the guitar and backwards, a little too far, and then it hangs still.
          const late = 0.1 * (1 - u), k = part(move, JUMP + late, JUMP + late + 0.26), e = k * k * (3 - 2 * k) + 0.09 * boing(move, JUMP + late + 0.26, 17, 7)
          spine[i].lerpVectors(v, up[i], e); fat[i] = lerp(0.13, fat[i], Math.min(1, e))
        }
      } else for (let i = 0; i < RINGS; i++) spine[i].copy(up[i])
      way[0] = 0; for (let i = 1; i < RINGS; i++) way[i] = way[i - 1] + spine[i].distanceTo(spine[i - 1]); full = way[RINGS - 1]; wordAt = way[RUN]; wordEnd = way[RUN + WORD - 1]
      n1.copy(UP)
      for (let i = 0; i < RINGS; i++) {
        a.copy(spine[Math.min(RINGS - 1, i + 1)]).sub(spine[Math.max(0, i - 1)]).normalize(); n1.addScaledVector(a, -n1.dot(a)); if (n1.lengthSq() < 1e-6) n1.copy(front); n1.normalize(); n2.crossVectors(a, n1)
        for (let j = 0; j < SIDES; j++) { const q = (j / SIDES) * TAU, c = Math.cos(q), d = Math.sin(q); b.copy(n1).multiplyScalar(c).addScaledVector(n2, d); const k = i * SIDES + j, r = fat[i]; for (const [m, grow] of [[cable, 1], [aura, 1.75]] as const) m.geometry.attributes.position.setXYZ(k, spine[i].x + b.x * r * grow, spine[i].y + b.y * r * grow, spine[i].z + b.z * r * grow); shade[k] = 0.74 + 0.26 * b.y + 0.12 * b.dot(front) }
      }
      cable.geometry.attributes.position.needsUpdate = aura.geometry.attributes.position.needsUpdate = true
    }
    const shade = new Float32Array(RINGS * SIDES), index = (d: number) => { let lo = 0, hi = RINGS - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (way[m] < d) lo = m + 1; else hi = m } return lo }
    const beat = (t: number) => (t < ONE ? 0 : t < LAND ? Math.exp(-(((t - ONE) / B) % 1) * 3.4) : Math.max(Math.exp((LAND - t) * 1.6), t < WINK ? 0 : Math.exp((WINK - t) * 4)))
    /** How loud the neighbours are. */
    const shout = (t: number) => HEI.reduce((m, b) => Math.max(m, hold(t, ONE + b * B - 0.05, ONE + b * B + 0.03, ONE + b * B + 0.16, ONE + b * B + 0.36)), 0)
    const q1 = new T.Quaternion(), q2 = new T.Quaternion(), m4 = new T.Matrix4(), held = V(), him: P3 = [0, 1.5, 0], band: P3 = [0, 2, 0], face: P3 = [0, 4, 0], small = SIZE * 0.62
    const near = Math.PI / 180, locateY = amp.position.y
    return {
      seconds: END,
      cues: [
        // Nobody can hear a thing. Then the accordion begins, which has never needed any power.
        ...concert(sound, ONE, 0.4, PLUG),
        [OPEN, () => { sound.glide(180, 90, { dur: 0.4, type: 'sawtooth', vol: 0.05 }); sound.note(36, { voice: 'wood', dur: 0.3, vol: 0.24, delay: 0.3 }) }], [GO - 0.1, () => sound.glide(300, 1100, { dur: 0.35, vol: 0.06, type: 'triangle' })],
        [JUMP, () => sound.glide(220, 1500, { dur: B, vol: 0.07, type: 'triangle' })],
        [END - 0.45, () => sound.note(81, { voice: 'glass', dur: 0.4, vol: 0.05 })],
      ],
      shots: [{ at: 0, turn: -14, pitch: 9, near: 0.17, target: him }, { at: 1.2, turn: -10, pitch: 10, near: 0.18, target: him }, { at: 1.8, turn: -6, pitch: 15, near: 0.36, target: [-7, 1.6, 4.6] }, { at: 2.6, turn: 2, pitch: 24, near: 0.7, target: [0, 2, 0] }, { at: 3.6, turn: 0, pitch: 27, near: 0.8, target: [0, 1, 0] }, { at: PLUG - 1, turn: 3, pitch: 25, near: 0.74, target: [0, 1, 0] }, { at: PLUG - 0.15, turn: -6, pitch: 12, near: 0.3, target: [-6.6, 2.2, 4.6] }, { at: ONE - 0.45, turn: -5, pitch: 11, near: 0.29, target: [-6.6, 2.4, 4.6] },
        // Close to the band for two bars, up to the mountain for two, and then all of it.
        { at: ONE - 0.05, turn: -9, pitch: 15, near: 0.185, target: band }, { at: ONE + 6.4 * B, turn: 7, pitch: 12, near: 0.15, target: band }, { at: ONE + 8 * B, turn: 3, pitch: 9, near: 0.38, target: face }, { at: KEY - 2.6 * B, turn: -4, pitch: 8, near: 0.33, target: face }, { at: KEY - 0.5 * B, turn: 0, pitch: 10.5, near: 1 }, { at: END, turn: 0, pitch: 10, near: 0.97 }],
      light: (t) => ({ night: lerp(0.35, 0.78, ramp(t, 1, 5)) * (1 - 0.3 * beat(t) * (t < LAND + 1 ? 1 : 0)), sky: ['#2c3570', '#f08a5a'], sun: '#ff9a62', much: 0.9 * hold(t, 0, 1, END - 1, END) }),
      play(t) {
        const yaw = facing(); front.set(Math.sin(yaw), 0, Math.cos(yaw)); word.lay(0.32, 0.265); right.copy(word.right)
        const out = 1 - ramp(t, END - 0.7, END - 0.1), hit = beat(t), loud = hold(t, ONE, ONE + 0.1, LAND + 2 * B, LAND + 3 * B), yell = shout(t), power = hold(t, ONE - 0.05, ONE, END - 1, END - 0.5)
        // The band.
        show(deck, Math.max(0.02, Math.min(1, t * 6)) * out, SIZE); deck.rotation.y = yaw; const groove = Math.abs(Math.sin(((t - ONE) / B) * Math.PI)) * hold(t, ONE, ONE + 0.1, LAND, LAND + 0.2) + 0.25 * Math.abs(Math.sin((t - GO) * 9.5)) * hold(t, WRITE, WRITE + 1, PLUG, PLUG + 0.1)
        for (const [i, g] of [lead, box, drum, bass].entries()) { g.position.y = 0.33 + 0.06 * groove * (i === 2 ? 0.4 : 1) + 0.15 * yell * (i === 2 ? 0.3 : 1); g.rotation.z = 0.09 * Math.sin(((t - ONE) / B) * Math.PI * 0.5 + i) * loud; g.rotation.x = -0.3 * hold(t, WRITE, WRITE + 0.6, PLUG - 0.4, PLUG) * (i ? 1 : 0.6) + (0.34 * hit - 0.06) * loud * (1 - yell) }
        lead.rotation.y = -0.5 * hold(t, 1.05, 1.25, 1.7, 2); lead.arms[1].rotation.x = t < 1.5 ? -0.75 - 0.35 * Math.sin(t * 24) * hold(t, 0.35, 0.4, 1.2, 1.3) : t < PLUG ? -0.75 : t > ONE + 2 * B && t < ONE + 6 * B ? -0.8 - TAU * ((t - ONE) / B) : -0.8 - 0.7 * hit; lead.arms[1].rotation.z = 2.7 * hold(t, ONE - 0.45, ONE - 0.15, ONE - 0.08, ONE + 0.04); lead.arms[0].rotation.x = -1.15; const free = ramp(t, THROW, THROW + 0.15); lead.arms.forEach((m, i) => { if (free > 0) { m.rotation.x = lerp(m.rotation.x, 0, free); m.rotation.z = (i ? 1 : -1) * 2.6 * free } else if (i === 0) m.rotation.z = -0.35 })
        const air = 0.45 + 0.3 * Math.sin(((t - ONE) / B) * Math.PI) * loud + 0.1 * Math.sin(t * 5) * hold(t, 1.6, 1.8, 2.2, 2.4); folds.scale.x = air; ends.forEach((e, i) => (e.position.x = (i ? 1 : -1) * (0.5 * air + 0.02))); box.arms.forEach((m, i) => { m.rotation.x = -1.1; m.rotation.z = (i ? 1 : -1) * (0.25 + 0.9 * air) })
        drum.arms.forEach((m, i) => (m.rotation.x = -1.1 + 0.5 * Math.sin(((t - ONE) / B) * TAU + i * Math.PI) * Math.max(loud, 0.5 * hold(t, WRITE, WRITE + 0.5, PLUG, PLUG + 0.1)) - 1.2 * hold(t, LAND, LAND + 0.2, LAND + 1.4, LAND + 1.9))); plates.forEach((c, i) => (c.rotation.z = 0.35 * hit * Math.sin(t * 30 + i))); bass.arms.forEach((m, i) => { m.rotation.x = -0.9 - (i ? 0.35 * hit : 0) })

        // The tractor, the lamps and the neighbours.
        pull.position.y = 0.03 * hit; const fire = Math.max(yell, hit * hold(t, KEY - 0.02, KEY, LAND + 1, LAND + 1.4)) * out; flame.visible = fire > 0.05; flame.scale.set(0.8 + 0.4 * fire, (0.5 + 1.5 * fire) * (0.85 + 0.15 * Math.sin(t * 70)), 0.8 + 0.4 * fire)
        beams.forEach(({ lamp, ray }, i) => { const w = ((t - ONE) / B) * Math.PI * 0.25; lamp.rotation.set(-0.18 + 0.22 * Math.sin(w + i * 1.3), 0, [0.85, 0.45, -0.45, -0.85][i] + 0.24 * Math.sin(w + (i % 2) * Math.PI)); ray.opacity = power * (0.16 + 0.36 * hit) })
        const eager = hold(t, WRITE + 0.5, WRITE + 1, PLUG - 0.3, PLUG); seats.forEach((q, i) => {
          const come = ramp(t, WRITE + q.late, WRITE + 2.2 + q.late), x = q.x + q.side * (1 - come) * 3.2, off = i * 0.37, up = Math.abs(Math.sin(((t - ONE) / B) * Math.PI + 0.35 * Math.sin(off))) * loud * 0.13 + 0.17 * yell + 0.05 * Math.abs(Math.sin(((t - ONE) / B) * Math.PI + off)) * eager + 0.07 * Math.abs(Math.sin(t * 13 + off)) * hold(come, 0, 0.1, 0.9, 1)
          spot.set(deck.position.x + (Math.cos(yaw) * x + Math.sin(yaw) * q.z) * SIZE, 0, deck.position.z + (Math.cos(yaw) * q.z - Math.sin(yaw) * x) * SIZE); spot.y = bare(spot.x, spot.z) + 0.06 + up * SIZE
          turned.setFromEuler(stance.set(0.1 * hit * loud, yaw + Math.PI - q.side * (1 - come) * 1.2 + 0.25 * Math.sin(off * 9), 0.12 * Math.sin(((t - ONE) / B) * Math.PI * 0.5 + off * 0.4) * loud)); folk[i % COATS.length].put(Math.floor(i / COATS.length), spot, turned, SIZE * 0.72 * q.size * out * (come > 0.005 ? 1 : 0))
        }); for (const f of folk) f.send()

        // The barn opens, and is not a barn.
        const wide = ramp(t, OPEN, OPEN + 0.55) - 0.12 * boing(t, OPEN + 0.55, 16, 4); show(amp, Math.min(1, t * 6 + 0.02) * out, 1.25); amp.rotation.y = yaw + 0.18; doors.forEach((d, i) => (d.rotation.y = (i ? 1 : -1) * 2.35 * wide)); cones.forEach((c) => { c.scale.setScalar(1 + 0.13 * hit); c.position.z = 0.58 + 0.2 * hit }); amp.position.y = locateY + 0.1 * hit; lid.position.y = (t < KEY ? 0.16 : 0.42) * hit; lid.rotation.z = 0.05 * hit * Math.sin(Math.floor((t - ONE) / B) * 2.4)
        show(dial, pop(part(t, OPEN + 0.5, OPEN + 0.9)), 1.15); dial.position.y = AH + 0.55 + lid.position.y; knob.rotation.z = turnOf(t < PLUG ? 0 : lerp(0, 10, ramp(t, PLUG + 0.05, PLUG + 0.4)) + pop(part(t, PLUG + 0.58, PLUG + 0.76))) + 0.04 * hit * Math.sin(t * 50) - 3 * TAU * smooth(part(t, KEY, KEY + 1.4)) // and eleven is not the end of it

        // The guitar: with him, and later a good deal higher up.
        deck.updateWorldMatrix(true, false); held.set(0.03, 0.27, 0.13).applyMatrix4(m4.multiplyMatrices(deck.matrixWorld, new T.Matrix4().compose(lead.position, q1.setFromEuler(lead.rotation), V(1, 1, 1)))); q1.setFromAxisAngle(UP, yaw + lead.rotation.y); q2.setFromAxisAngle(V(0, 0, 1), 0.42); q1.multiply(q2); jack.copy(held).addScaledVector(right, -0.4 * small)
        layCable(t)
        const fly = part(t, THROW, LAND), big = word.size * 1.12, tilt = 58 * near, home = word.put(lean({ x: O.x - WIDE / 2 - Math.cos(58 * near) * 0.19, y: O.y - 0.5 - Math.sin(58 * near) * 0.19 }), b).addScaledVector(front, word.size * 0.09); axe.position.lerpVectors(held, home, smooth(fly)); axe.position.y += word.size * 0.5 * hop(fly, 0, 1); q2.setFromAxisAngle(UP, yaw).multiply(new T.Quaternion().setFromAxisAngle(V(0, 0, 1), tilt)); axe.quaternion.slerpQuaternions(q1, q2, smooth(fly)); axe.rotateZ(-TAU * 2 * smooth(fly)); if (t > LAND) axe.rotateZ(0.12 * boing(t, LAND, 18, 3.4)); show(axe, Math.min(1, t * 6 + 0.02) * out, lerp(small, big, fly * fly))

        // The cable runs round the whole county, and in the end it finds the guitar.
        const tip = t < THROW ? full * lerp(part(t, GO, PLUG), smooth(part(t, GO, PLUG)), 0.6) : lerp(full, wordEnd, ramp(t, THROW, THROW + 0.6)), k = index(tip), root0 = index(lerp(0, wordAt * 0.985, ramp(t, LAND + 0.05, LAND + 0.9)))
        for (const m of [cable, aura]) m.geometry.setDrawRange(root0 * SIDES * 6, Math.max(0, k - root0) * SIDES * 6)
        cable.visible = t > GO && out > 0.02; aura.visible = t > ONE && out > 0.02
        const at = (c: T.BufferAttribute | T.InterleavedBufferAttribute, i: number, r: number, g: number, bl: number) => c.setXYZ(i, r, g, bl), spark = full - (t - ONE) * full * 3.2, blaze = full - (t - KEY) * full * 4, dim = out ** 2, col = cable.geometry.attributes.color, glow = aura.geometry.attributes.color
        for (let i = root0; i <= k; i++) { const on = t > ONE && way[i] > spark ? 1 : 0, p = on * (t > KEY && way[i] > blaze ? 0.74 + 0.26 * hit : 0.16 + 0.3 * hit), wave = on * Math.exp(-(((way[i] - (t > KEY ? blaze : spark)) / 6) ** 2)), warm = 0.16 * on * Math.sin(way[i] * 0.35 - t * 14); for (let j = 0; j < SIDES; j++) { const s = shade[i * SIDES + j]; at(col, i * SIDES + j, lerp(1.0 * s, 1.25, p), lerp(0.4 * s, 0.83 + warm + wave, p), lerp(0.09 * s, 0.34 + warm + 0.35 * hit + wave, p)); at(glow, i * SIDES + j, p * dim, 0.52 * p * dim, 0.16 * p * dim) } }
        col.needsUpdate = glow.needsUpdate = true; (cable.material as T.MeshBasicMaterial).transparent = out < 1; (cable.material as T.MeshBasicMaterial).opacity = out
        const head = Math.max(1, k); plug.position.copy(spine[head]); a.copy(spine[head]).sub(spine[head - 1]).normalize(); if (t > THROW) a.copy(right).addScaledVector(UP, 0.4).normalize(); plug.quaternion.setFromUnitVectors(V(1, 0, 0), a); show(plug, t > GO - 0.15 && (t < PLUG || t > THROW) ? pop(part(t, GO - 0.15, GO + 0.15)) * out : 0, Math.max(0.7, fat[head] * 6))

        // And the mountain wakes up.
        const up = pop(part(t, 2.5, 3.6)) * out; show(mountain, up, 1.22); mountain.position.copy(hillAt).addScaledVector(front, -1); mountain.rotation.y = yaw + Math.PI * (1 - smooth(part(t, WAKE, WAKE + 1.9 * B))); mountain.scale.y *= 1 + 0.045 * hit; const awake = ramp(t, WAKE + 1.4 * B, WAKE + 2.4 * B), wink = hold(t, WINK - 0.05, WINK + 0.04, WINK + 0.35, WINK + 0.5); mountain.rotation.order = 'YXZ'; mountain.rotation.x = (0.13 * hit * loud - 0.09 * yell) * awake; mountain.rotation.z = 0.05 * awake * loud * Math.sin(((t - ONE) / B) * Math.PI * 0.5)
        const sing = yell * awake; mouth.visible = sing > 0.03; mouth.scale.set(0.75 + 0.25 * sing, Math.max(0.05, sing), 1)
        face[0] = mountain.position.x; face[1] = 3.4; face[2] = mountain.position.z
        eyes.forEach(({ pupil, lid, brow }, i) => { const shut = 1 - awake * (1 - (i ? wink : 0)); lid.rotation.x = lerp(-0.75, 1.35, shut); pupil.rotation.set(-0.5 * hold(t, THROW, THROW + 0.3, LAND + 0.9, LAND + 1.2), -0.45 * hold(t, THROW, THROW + 0.4, LAND + 0.9, LAND + 1.2), 0); brow.position.y = 0.55 + 0.22 * hit * awake + 0.12 * awake })
        for (const o of [...halves, ...eyes.map((e) => e.brow)]) o.visible = t > WAKE
        halves.forEach((h, i) => { const s = i ? 1 : -1; h.rotation.z = s * (0.2 * awake * Math.sin(((t - ONE) / B) * Math.PI) * hold(t, ONE, ONE + 0.2, LAND, LAND + 0.3) + 0.3 * hold(t, LAND, LAND + 0.25, END - 1, END - 0.6) + 0.25 * sing); h.scale.setScalar(1 + 0.12 * hit * awake) })
        beards.forEach((g, i) => { const s = WAKE + B + (i * B) / 2, m = pop(part(t, s, s + 0.25)) * out; show(g, m); g.rotation.set(0, yaw, 0.16 * Math.sin(((t - ONE) / B) * Math.PI + i) * loud) })
        if (Math.abs(t - LAND) < 0.03) for (const x of [-1.2, 1.2]) sparks.burst(spot.set(x, 1.26, -0.5).applyMatrix4(deck.matrixWorld).clone(), { n: 26, colors: ['#ffe08a', '#ffffff', '#ff9a4a'], up: 5, speed: 1.2 })
        if (Math.abs(t - PLUG) < 0.03 || Math.abs(t - LAND) < 0.03) sparks.burst((t > LAND - 0.1 ? home : jack).clone(), { n: t > LAND - 0.1 ? 40 : 16, colors: ['#ffe08a', '#ffffff', '#ff9a4a'], up: 2.4, speed: t > LAND - 0.1 ? 5 : 1.6 })
        him[0] = deck.position.x; him[1] = deck.position.y + 1.7; him[2] = deck.position.z; band[0] = him[0]; band[1] = him[1] + 0.45; band[2] = him[2]
      },
    }
  },
})
