import * as T from 'three'
import { TAU, boing, dice, hold, hop, lerp, part, ramp, smooth } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import { eyeOf, seen } from '@/engine/landscape'
import { arc, bends, spell, type Pen } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, away, crowd, mould } from '@/engine/stagecraft'
import { B, music } from './fele'
import { CHEER, GAZE, IDLE, KAST, PAIR, TWO, SQUAT, STEP, county, glaze, page, troupe, type Paint, type Plan } from './halling'
import { dancer, hat, hatGirl } from './models'

const NAME = 'BUSKERUD', WIDE = 0.088 // half a stroke of the brush, in letters
const curve = (...p: P2[]) => { const c = new T.Path(); c.moveTo(...p[0]); c.bezierCurveTo(...p[1], ...p[2], ...p[3]); return c }
/** Letters as a painter of roses makes them: a few round pulls of the brush, and no corners. */
const BRUSH: Record<string, [wide: number, draw: Pen]> = {
  B: [0.62, (p) => [p([0.03, 1], [0.03, 0]), arc(p([0.05, 0.97], [0.27, 0.97]), 0.27, 0.755, 0.27, 0.215, 90, -90).lineTo(0.09, 0.54) as T.Path, arc(p([0.2, 0.54], [0.3, 0.54]), 0.3, 0.285, 0.31, 0.255, 90, -90).lineTo(0.05, 0.03) as T.Path]],
  U: [0.68, () => [bends(0.33, [0.02, 1], [0.02, -0.001], [0.67, -0.001], [0.67, 1])]],
  S: [0.6, () => { const c = curve([0.55, 0.83], [0.46, 1.06], [0.02, 1.07], [0.04, 0.75]); c.bezierCurveTo(0.06, 0.45, 0.6, 0.58, 0.58, 0.26); c.bezierCurveTo(0.56, -0.07, 0.08, -0.08, 0.01, 0.2); return [c] }],
  K: [0.64, (p) => [p([0.03, 1], [0.03, 0]), curve([0.58, 1], [0.5, 0.72], [0.34, 0.56], [0.1, 0.48]), curve([0.24, 0.53], [0.42, 0.44], [0.46, 0.08], [0.66, 0.01])]],
  E: [0.56, () => [bends(0.2, [0.55, 0.985], [0.03, 0.985], [0.03, 0.015], [0.57, 0.015]), curve([0.08, 0.51], [0.2, 0.55], [0.32, 0.55], [0.48, 0.5])]],
  R: [0.64, (p) => [p([0.03, 1], [0.03, 0]), arc(p([0.05, 0.97], [0.28, 0.97]), 0.28, 0.735, 0.29, 0.235, 90, -90).lineTo(0.09, 0.5) as T.Path, curve([0.25, 0.49], [0.44, 0.42], [0.46, 0.08], [0.66, 0.01])]],
  D: [0.68, (p) => [p([0.03, 1], [0.03, 0]), arc(p([0.05, 0.97], [0.2, 0.97]), 0.2, 0.5, 0.48, 0.47, 90, -90).lineTo(0.05, 0.03) as T.Path]],
}
const RED = '#cf3322', FLAME = '#f0742f', BLUE = '#2c6fae', SKY = '#6db4dc', LEAF = '#3f7d4a', LIME = '#93b954', OCHRE = '#e9a52f', SUN = '#ffd772', INK = '#23303f', TEAL = '#4f8791'
/** The farms where they dance, valley by valley: where, how many, and after which beat they cannot stand still any longer. */
const FARMS: [x: number, z: number, n: number, beat: number][] = [[-6.4, -11.4, 14, 5], [-9.3, -12, 9, 6], [-4.4, -9.8, 11, 7], [-10.2, -8, 12, 8], [-13, -11.6, 11, 9], [-12.6, -3.6, 12, 11], [-16.6, -3.4, 7, 13], [-1.8, -9.2, 9, 10], [2.4, -8.8, 11, 12], [-1.6, -1.8, 9, 13], [6.4, -7.4, 8, 14], [10.6, -7, 9, 15], [14.6, -8.4, 11, 16], [8.6, -0.6, 8, 15], [12, 3.4, 10, 16], [15.6, 1, 10, 17], [14.2, 7.2, 12, 17]]
/** Couples and single dancers on the grass round the one with the hat, seen from the camera: to the right, towards us, and what they do. */
const LAWN: [x: number, z: number, what: number][] = [[-1.25, 0.1, PAIR], [-1.42, -0.72, PAIR], [-0.72, -1.2, PAIR], [0.02, -1.62, PAIR], [1.35, 0.3, PAIR], [-2.1, 0.55, PAIR], [-2.2, -0.45, PAIR], [-1.5, -1.6, PAIR], [2.05, 0.95, PAIR], [2.2, 0.1, PAIR], [-0.62, -2.2, SQUAT], [-1.95, 1.3, SQUAT], [-2.9, 0.1, KAST], [1.95, -0.6, SQUAT], [-2.35, -1.3, KAST], [2.75, 0.7, KAST], [-3.0, 1.0, STEP], [-0.25, -1.05, STEP], [-3.1, -0.9, PAIR], [1.5, 1.35, STEP]]
const COATS = ['#2b3245', '#2f5f73', '#4f6f43', '#74563a', '#3d4f86', '#1f2229', '#7a3e58'], BODICES = ['#c23a2c', '#2f6f8f', '#3f7d4a', '#8a3a62', '#d08a2a', '#3c5ca0']

export default defineFinale({
  text: 'In 2009 Alexander Rybak won the Eurovision Song Contest for Norway with a fiddle, and with three men behind him who danced the halling. So half of Europe has seen what a good wedding in Hallingdal looks like.',
  source: 'https://en.wikipedia.org/wiki/Fairytale_(Alexander_Rybak_song)',

  // Three kicks above Gol, each higher than the last, while farm after farm down the valley starts to dance. The third one takes the hats off the whole county, and they paint its name on the real hills.
  // Then everybody gets their own hat back, and his is on the stick again.
  show({ kit, root, sound, sparks, sky, facing, reach, perform, target }) {
    const beat = (n: number) => 0.4 + n * B, K1 = beat(4), K2 = beat(8), K3 = beat(12), LANDED = K3 + 1.5, SNAP = beat(14), BLOOM = beat(15), HOME = beat(19), FALL = beat(22), SIT = beat(23.5), GIVE = beat(24.5), DONE = beat(26), END = 19, step = (n: number) => beat(Math.round(n * 1.4) / 2)
    const tall = typeof innerWidth !== 'undefined' && innerWidth / innerHeight < 0.8, turn = (yaw: number) => yaw - (tall ? -58 : 13), clock = { value: 0 }, land = county({ root }), { floor } = land

    // ---------- what makes room ----------
    const gone = ['kast', 'uvdal', 'coins', 'ice', 'train'].map(target); for (const o of gone) away(root, o)
    for (const o of root.parent?.children ?? []) if (o !== root && o.userData.live && !gone.includes(o)) away(root, o, () => o.position.y > 3.4)

    // ---------- the page: the whole county, as it is seen in the end ----------
    const YAW = 5, NEAR = tall ? 0.84 : 0.8, PITCH = tall ? 54 : 51, LOOK: [number, number, number] = [0.2, 0, tall ? -2 : -0.6], eye = eyeOf(LOOK, PITCH, NEAR, YAW, tall ? 169.5 : 67.5), look = seen(floor, eye), cos = Math.cos((YAW * Math.PI) / 180), sin = Math.sin((YAW * Math.PI) / 180), MID: P2 = [-0.4, -5.2]
    const name = spell(NAME, { sky, facing, reach }, BRUSH), SIZE = 36 / name.wide, HIGH = SIZE * 1.24, flat = (u: number, v: number): P2 => [MID[0] + u * cos - v * sin, MID[1] - u * sin - v * cos], onPage = `mat2(${cos.toFixed(5)},${(-sin).toFixed(5)},${(-sin).toFixed(5)},${(-cos).toFixed(5)})*(flat_-vec2(${MID[0]},${MID[1]}))`
    /** From the ground to the page. */
    const back = (x: number, z: number): P2 => { const k = floor(x, z) / eye.y, a = (x - eye.x * k) / (1 - k) - MID[0], b = (z - eye.z * k) / (1 - k) - MID[1]; return [a * cos - b * sin, -a * sin - b * cos] }
    const paints: Paint[] = [], under: Paint[] = [], NUDGE = 0.7, whole = name.strokes.reduce((a, s) => a + s.long, 0)
    // The letters are there at once: every hat that lies on a line is a splash of paint, and the splashes meet.
    for (const s of name.strokes) { const N = Math.ceil(s.long / 0.03), hats = Math.max(1, Math.round((s.long * SIZE) / NUDGE)); under.push({ color: RED, light: FLAME, edge: 0.13, pull: Array.from({ length: N + 1 }, (_, i) => { const k = i / N, p = s.at(k), d = k * s.long, end = Math.min(1, Math.min(d + 0.012, s.long - d + 0.012) / (WIDE * 0.95)); return { u: p.x * SIZE, v: p.y * HIGH, w: WIDE * SIZE * (0.84 + 0.26 * Math.sin(Math.PI * k)) * Math.sqrt(1 - (1 - end) ** 2), t: SNAP + 0.09 * Math.abs(((k * hats) % 1) * 2 - 1) } }) }) }
    // Scrolls with leaves that curl off them, and roses, wherever the county has room for them.
    const spline = (line: P2[]) => new T.SplineCurve(line.map(([u, v]) => new T.Vector2(u, v)))
    const comma = (line: P2[], w: number, color: string, light: string, t: number, long = 0.14, fat = 0.62) => { const c = spline(line), N = 16; paints.push({ color, light, edge: 0.06, pull: Array.from({ length: N + 1 }, (_, i) => { const k = i / N, p = c.getPoint(k); return { u: p.x, v: p.y, w: Math.max(0.012, w * Math.sin(Math.PI * k ** fat) ** 0.8), t: t + k * long } }) }) }
    const TONES: [string, string][] = [[LEAF, LIME], [OCHRE, SUN], [INK, TEAL], [RED, FLAME]]
    const vine = (line: P2[], a: number, b: number, leaves: number, size: number, tone = 0) => {
      const c = spline(line), N = 70
      const pull = Array.from({ length: N + 1 }, (_, i) => { const k = i / N, p = c.getPoint(k), t = lerp(a, b, k); return { u: p.x, v: p.y, w: 0.24 * Math.sin(Math.PI * Math.min(1, 0.06 + 0.94 * k) ** 0.8) ** 0.6 + 0.01, t } })
      for (let i = 0; i < leaves; i++) { const k = (i + 0.6) / (leaves + 0.3), p = c.getPoint(k), d = c.getTangent(k).angle(), s = i % 2 ? 1 : -1, l = size * (0.85 + 0.3 * dice(i, leaves)), at = (r: number, q: number): P2 => [p.x + r * l * Math.cos(d + s * q), p.y + r * l * Math.sin(d + s * q)]; comma([[p.x, p.y], at(0.45, 0.42), at(0.85, 0.75), at(1.02, 1.12)], 0.3 * size ** 0.6, ...TONES[(i + tone) % 4], lerp(a, b, k) + 0.03) }
      paints.push({ pull, color: BLUE, light: SKY })
    }
    const rose = (u: number, v: number, r: number, t: number, [a, b]: [string, string], [c, d]: [string, string]) => {
      const ring = (n: number, r0: number, r1: number, w: number, tone: [string, string], at: number, turned: number) => { for (let i = 0; i < n; i++) { const q = turned + (i / n) * TAU, x = Math.cos(q), y = Math.sin(q); comma([[u + x * r0, v + y * r0], [u + x * lerp(r0, r1, 0.6), v + y * lerp(r0, r1, 0.6)], [u + x * r1, v + y * r1]], w, ...tone, at + i * 0.012, 0.1, 1.5) } }
      ring(8, r * 0.25, r, r * 0.33, [a, b], t, 0.2); ring(6, r * 0.12, r * 0.62, r * 0.2, [c, d], t + 0.08, 0.6); ring(5, 0, r * 0.3, r * 0.13, ['#fff3d8', '#ffffff'], t + 0.15, 0)
    }
    // And on the next beat it all bursts into flower.
    const G = (d: number) => BLOOM + d * 0.17, R1: [string, string] = [RED, FLAME], R2: [string, string] = [OCHRE, SUN], R3: [string, string] = [BLUE, SKY]
    vine([[-1.6, -5.1], [-5, -6.1], [-8.6, -5], [-12.4, -6.6], [-15.6, -6.2], [-17.2, -8.2], [-16, -9.6], [-15.1, -8.6]], G(0), G(2), 11, 1.75); vine([[0.6, -5.2], [3.4, -4.7], [6.4, -6.1], [8.8, -5.3], [10.6, -6.2]], G(0), G(1.7), 7, 1.5, 1)
    vine([[14.7, -5], [17, -6.4], [15.2, -8.8], [17.1, -11.2], [15.6, -13.2], [16.6, -14.9]], G(0.2), G(2.2), 8, 1.6, 2); vine([[-17.6, 4.7], [-15, 5.6], [-12.6, 5], [-10, 6.2]], G(0.3), G(1.6), 5, 1.4, 1); vine([[3.4, 4.6], [6.4, 5.3], [9.4, 4.7], [12.6, 5.6], [15.6, 4.6]], G(0.3), G(1.9), 6, 1.4)
    rose(-0.5, -5.3, 1.3, G(0.4), R1, R2); rose(-10.3, -7.6, 1.45, G(1), R2, R1); rose(-15.9, -9.4, 1.1, G(1.9), R3, R2); rose(5.4, -7.6, 1.1, G(1.3), R3, R2); rose(17.6, -8.6, 1.2, G(1.3), R1, R2); rose(15, -15.4, 1.05, G(2), R2, R1); rose(-19.1, -0.8, 1.05, G(1.2), R2, R1); rose(9.4, 6.7, 1.3, G(1.2), R1, R2); rose(-13.8, 7, 1.1, G(1.1), R3, R2)
    paints.push(...under); const FRAME: [number, number, number, number] = [-22, -18, 21, 9], paper = glaze({ root }, land.still, page(paints, FRAME, SNAP - 0.02, BLOOM + 1), eye, onPage, FRAME, SNAP - 0.02, BLOOM + 1, land.ours)

    // ---------- the lawn above Gol ----------
    const C = V(-7.52, 0, -13.36), YARD = 80, S = 0.8, P = 0.66; C.y = floor(C.x, C.z); const yard = kit.live(root, C.x, C.y, C.z); yard.rotation.y = (YARD * Math.PI) / 180; yard.scale.setScalar(S); yard.updateMatrixWorld(true)
    const near = (x: number, z: number) => { const v = yard.localToWorld(V(x, 0, z)); return v.setY(floor(v.x, v.z)) }
    const loft = kit.live(root); { const v = near(1.02, -0.98); loft.position.copy(v).setY(v.y - 0.03); loft.rotation.y = 0.9; kit.box(loft, '#5f4030', 0.5, 0.32, 0.46); kit.box(loft, '#6e4a35', 0.66, 0.34, 0.6, 0, 0.32, 0); kit.cut(loft, '#6e4a35', [[-0.33, 0], [0.33, 0], [0, 0.3]], 0.56, 0, 0.66, 0); for (const s of [-1, 1]) kit.box(loft, '#7f9a4c', 0.47, 0.05, 0.72, s * 0.19, 0.8, 0).rotation.z = -s * 0.74; kit.box(loft, '#c23a2c', 0.14, 0.24, 0.02, 0, 0, 0.24); for (let i = 0; i < 4; i++) kit.box(loft, '#4b3326', 0.09, 0.2, 0.02, -0.225 + i * 0.15, 0.4, 0.31) }
    const man = dancer(kit, yard, (c) => ({ '#23262f': '#b52a22', '#c23a2c': '#232c44' })[c] ?? c), girl = hatGirl(kit, yard), pole = kit.live(girl.stick); kit.rod(pole, '#b98a55', [0, -0.1, 0], [0, 1, 0], 0.014); girl.g.position.set(0.5, 0, -0.12); girl.g.rotation.y = -1.25

    // ---------- everybody else ----------
    type Folk = Parameters<typeof troupe>[3][number]
    const close = { he: [] as Folk[], she: [] as Folk[] }, far = { he: [] as Folk[], she: [] as Folk[] }, bows: Folk[] = [], taken: [number, number, number][] = [[C.x, C.z, 0.72], ...[[1.02, -0.98, 0.46], [0.5, -0.2, 0.2], [0.2, 1.3, 0.62], [0.5, 2.3, 0.75], [1.3, 1.7, 0.75], [-0.55, 1.05, 0.42], [-0.35, 1.9, 0.5], [-0.3, -1.2, 0.35]].map(([x, z, r]): [number, number, number] => { const v = near(x, z); return [v.x, v.z, r] }), [-14.6, -10, 1.7], [-11.3, -1.7, 1.25], [-2.2, -10, 0.85], [5.1, -10, 0.9], [7.7, -3.5, 1.2], [12.5, 1.2, 1.5], [16.7, -1.2, 1.7], [7.2, 1.2, 0.9], [14.5, 7.8, 0.9], [19.6, 2.5, 0.8]]; let count = 0
    const coat = (she: boolean) => { const l = she ? BODICES : COATS; return l[Math.floor(dice(++count, 7) * l.length)] }
    /** After the third kick: a long look up, then a jump for joy, and on they go, bare-headed. When the last hat comes down they all stand still to see what he does. */
    const later = (p: T.Vector3, then: number, x = dice(p.x, p.z)): Plan => { const two = then === PAIR ? TWO : 0, off = K3 + 0.1 + p.distanceTo(C) * 0.04; return [[off, GAZE + two], [beat(14) + x * 0.5, CHEER + two], [beat(15 + Math.floor(x * 2.9)), then], [FALL + 0.1 + x * 0.25, IDLE + two], [DONE, CHEER + two], [DONE + 0.9 + x * 0.5, then]] }
    const add = (to: typeof close, p: T.Vector3, what: number, from: number, yaw: number, size: number, shift = 0) => {
      const plan = (d: number): Plan => [[-9, d === PAIR ? TWO : IDLE], [from, d], ...later(p, d)]
      if (what === PAIR) { to.he.push({ p, yaw, size, shift, coat: coat(false), plan: plan(PAIR) }); to.she.push({ p, yaw, size: size * 0.95, shift, coat: coat(true), plan: plan(PAIR) }) }
      else to[what > 9 ? 'she' : 'he'].push({ p, yaw, size: size * (0.94 + 0.1 * dice(count, 3)), shift, coat: coat(what > 9), plan: plan(what % 10) })
    }
    for (const [x, z, y] of [[0.38, -1.12, 0.1], [0.7, -0.72, -0.35], [1.5, -0.55, -0.6]]) taken.push([near(x, z).x, near(x, z).z, 0.17]), bows.push({ p: near(x, z), yaw: yard.rotation.y + y, size: P * 1.04, shift: x > 1 ? 1 : 0, coat: coat(false), plan: [[-9, IDLE]] })
    // Round the letters: near enough to follow every stroke, and never on the wet paint.
    const ink = name.strokes.flatMap((s) => { const N = Math.ceil(s.long / 0.06); return Array.from({ length: N + 1 }, (_, i): P2 => { const p = s.at(i / N); return [p.x * SIZE, p.y * HIGH] }) }), away2 = (x: number, z: number) => { const [u, v] = back(x, z); let d = 9; for (const [a, b] of ink) d = Math.min(d, Math.hypot(a - u, b - v)); return d }
    const spot = (x: number, z: number, r: number, far2 = 1.9): P2 | null => { for (let i = 0; i < 260; i++) { const d = 0.17 * Math.sqrt(i); if (d > far2) break; const u = x + d * Math.cos(i * 2.4), v = z + d * Math.sin(i * 2.4); if (taken.some(([a, b, c]) => Math.hypot(a - u, b - v) < c + r) || !land.room(u, v, r) || away2(u, v) < 0.75) continue; taken.push([u, v, r]); return [u, v] } return null }
    LAWN.forEach(([x, z, what], i) => { const v = near(x, z), at = spot(v.x, v.z, what === PAIR ? 0.29 : 0.2, 2.4), l = at && yard.worldToLocal(V(at[0], C.y, at[1])); if (at && l && (l.z < 0.75 || l.x < -1.25)) add(close, V(at[0], floor(...at), at[1]), what, i < 6 ? -5 : step(Math.min(12, i - 4)), Math.atan2(C.x - at[0], C.z - at[1]) + 0.5 * (dice(i, 4) - 0.5), P, (i * 3) % 8) })
    const kinds = [PAIR, SQUAT, PAIR, 11, KAST, PAIR, STEP, 13, PAIR, 12, SQUAT]
    FARMS.forEach(([x, z, n, b], f) => { for (let i = 0; i < n; i++) { const what = kinds[(i + f * 3) % kinds.length], at = spot(x, z, what === PAIR ? 0.29 : 0.19); if (!at) continue; const p = V(at[0], floor(...at), at[1]); if (!i) bows.push({ p, yaw: 0.4, size: P, shift: f % 2, coat: coat(false), plan: [[-9, IDLE]] }); else add(far, p, what, step(b + (i % 3)), p.distanceTo(C) < 4 ? Math.atan2(C.x - p.x, C.z - p.z) : 0.8 * (dice(i, f) - 0.5), P, (i * 2) % 8) } })
    for (let i = 0, n = 0; i < 900 && n < 74; i++) { const x = -19 + 38 * dice(i, 21), z = -9.4 + 9.8 * dice(i, 22), d = away2(x, z), what = kinds[i % kinds.length], r = what === PAIR ? 0.29 : 0.19; if (d < 0.85 || d > 1.5 || taken.some(([a, b, c]) => Math.hypot(a - x, b - z) < c + r) || !land.room(x, z, r)) continue; taken.push([x, z, r]); n++; add(far, V(x, floor(x, z), z), what, step(9 + Math.floor(8 * dice(i, 23))), 0.9 * (dice(i, 24) - 0.5), P, (i * 2) % 8) }
    const groups = [troupe(root, 'he', true, close.he, clock), troupe(root, 'he', false, far.he, clock), troupe(root, 'she', true, close.she, clock), troupe(root, 'she', false, far.she, clock), troupe(root, 'fiddler', true, bows, clock)]

    // ---------- the hats ----------
    const his = hat(kit, root), heads = [groups[0], groups[1], groups[4]].flatMap((g) => g.people.map((o, i) => ({ g, i, o }))), swarm = crowd(root, mould((g) => { kit.disk(g, '#23262f', 0.145, 0.022, 0, 0, 0, 0.14, 10); kit.lathe(g, '#23262f', [[0.092, 0], [0.085, 0.1], [0.07, 0.125], [0, 0.115]], 0, 0.01, 0, 10); kit.disk(g, '#ffffff', 0.097, 0.036, 0, 0.022, 0, 0.094, 10) }), heads.length); swarm.mesh.castShadow = true
    // A place on a line of a letter for each of them, and one for his. From left to right, so that nobody has to cross the whole county.
    const n = heads.length + 1, first = K3 + 0.1, BIG = 5.4, spots = name.strokes.flatMap((s) => { const m = Math.max(1, Math.round((s.long / whole) * n)); return Array.from({ length: m }, (_, i) => { const p = s.at((i + 0.5) / m); return { u: p.x, at: look(...flat(p.x * SIZE, p.y * HIGH)) } }) }).sort((a, b) => a.u - b.u)
    for (const o of spots) o.at.y += 0.12
    const mine = spots[Math.round(0.3 * spots.length)].at, order = heads.map((h, i) => ({ i, u: back(h.o.p.x, h.o.p.z)[0] })).sort((a, b) => a.u - b.u), seat: number[] = []; order.forEach(({ i }, k) => (seat[i] = Math.min(spots.length - 1, Math.floor((k / order.length) * spots.length))))
    const flights = heads.map(({ o }, i) => { swarm.tint(i, [RED, OCHRE, SKY, LIME][seat[i] % 4]); return { to: spots[seat[i]].at, off: first + Math.min(0.32, o.p.distanceTo(C) * 0.03), at: SNAP - 0.24 + 0.1 * dice(i, 8), home: HOME + 0.3 + 1.2 * dice(i, 31) } })
    const q = new T.Quaternion(), e = new T.Euler(), a = V(), on = V(), tip = V(), dir = V(), UP = V(0, 1), aim = new T.Quaternion()

    // ---------- the tune ----------
    // It is in fele.ts. Here is only what the hats and the feet of the one man add to it.
    const kick = (K: number, n: number): Cue[] => [[K - 0.4, () => sound.note(38, { voice: 'wood', dur: 0.2, vol: 0.34 })], [K, () => { sound.note(64, { voice: 'wood', dur: 0.1, vol: 0.36 }); sound.glide(420, 1500 + n * 300, { dur: 0.5 + n * 0.15, vol: 0.06 }) }]]
    const LONG = [0.62, 1.12, 2.7], KX = 0.17, long = (t: number) => { const l = lerp(LONG[0], LONG[1], ramp(t, K1 + 1, K1 + 1.5)); return lerp(lerp(l, LONG[2], ramp(t, K2 + 1, K3 - 0.95)), LONG[0], ramp(t, K3 + 1.2, K3 + 2.2)) }
    const him: [number, number, number] = [C.x, C.y + 0.62, C.z], upper: [number, number, number] = [C.x, C.y + 1.55, C.z], last: [number, number, number] = [C.x, C.y + 0.5, C.z], z = tall ? 0.52 : 1

    return {
      seconds: END,
      cues: [
        ...music(sound, beat(0)), ...kick(K1, 0), ...kick(K2, 1),
        [K2 + 1, () => sound.glide(260, 1250, { dur: K3 - 1.9 - K2, vol: 0.05, type: 'triangle' })], [K3 - 0.72, () => { sound.glide(140, 1700, { dur: 0.72, vol: 0.1 }); sound.hiss({ from: 300, to: 3000, dur: 0.72, vol: 0.18 }) }],
        [SNAP, () => { for (let l = 0; l < 8; l++) sparks.burst(spots[Math.floor(((l + 0.5) / 8) * spots.length)].at.toArray(), { n: 14, colors: [RED, FLAME, SUN, '#fff3d8'], up: 1.6, speed: 2.4, gravity: 3, life: 0.8, size: 0.12 }) }],
        [K3, () => { sound.note(33, { voice: 'wood', dur: 0.5, vol: 0.45 }); sound.hiss({ from: 3200, to: 400, dur: 0.7, vol: 0.28 }); sparks.burst(tip.toArray(), { n: 50, colors: [SUN, FLAME, '#fff3d8', SKY], up: 1.4, speed: 2.2, gravity: 2.4, life: 1.2, size: 0.06 }) }],
        ...Array.from({ length: 12 }, (_, i): Cue => [first + i * 0.085, () => sound.note(62 + [0, 4, 7, 12, 16, 19][i % 6] + (i > 5 ? 12 : 0), { voice: 'wood', dur: 0.08, vol: 0.16 })]), // pop, pop, pop, all down the valley
        ...Array.from({ length: 16 }, (_, i): Cue => [HOME + 0.45 + i * 0.075, () => sound.note(62 + [0, 4, 7, 9, 12, 16, 19, 21][i % 8], { voice: 'wood', dur: 0.08, vol: 0.15 })]),
        // The last one takes its time. The music stops, and everybody looks at him.
        [FALL - 0.8, () => sound.glide(1500, 380, { dur: 0.8, vol: 0.06 })], [FALL, () => sound.note(50, { voice: 'wood', dur: 0.12, vol: 0.4 })], [FALL + 0.45, () => sound.note(38, { voice: 'wood', dur: 0.1, vol: 0.12 })],
        [SIT, () => { sound.note(33, { voice: 'wood', dur: 0.4, vol: 0.4 }); sound.hiss({ from: 600, to: 160, dur: 0.3, vol: 0.16 }); sparks.burst(near(-0.1, 0.2).toArray(), { n: 16, colors: ['#c9b27a', '#93a55a'], up: 0.5, speed: 0.6, gravity: 2, life: 0.6, size: 0.04 }) }],
        [GIVE, () => sound.glide(700, 420, { dur: DONE - GIVE - 0.2, vol: 0.04, type: 'triangle' })], [DONE - 0.12, () => sound.note(62, { voice: 'wood', dur: 0.1, vol: 0.3 })],
        [DONE, () => { perform('heat', 'bear'); }],
      ],
      shots: [
        { at: 0, turn: turn(94), pitch: 10, near: 0.1 * z, target: him }, { at: K1, turn: turn(90), pitch: 8, near: 0.078 * z, target: him }, { at: K2, turn: turn(80), pitch: 8, near: 0.09 * z, target: him }, { at: K3 - 0.9, turn: turn(70), pitch: 9, near: 0.145 * z, target: upper }, { at: K3 + 0.05, turn: turn(64), pitch: 13, near: 0.17 * z, target: upper },
        { at: SNAP - 0.02, turn: turn(YAW), pitch: PITCH, near: NEAR, target: LOOK }, { at: beat(20.2), turn: turn(YAW), pitch: PITCH, near: NEAR, target: LOOK },
        { at: FALL - 0.1, turn: turn(62), pitch: 16, near: 0.08 * z, target: last }, { at: DONE + 0.35, turn: turn(66), pitch: 17, near: 0.07 * z, target: last }, { at: DONE + 1.75, turn: turn(YAW), pitch: PITCH, near: NEAR, target: LOOK }, { at: END, turn: turn(YAW), pitch: PITCH, near: NEAR, target: LOOK },
      ],
      light: (t) => ({ night: 0.06, sky: ['#4b7db4', '#ffd9a6'], sun: '#ffd3a0', much: 0.8 * hold(t, 0, 1.4, END - 1, END) }),
      play(t) {
        clock.value = (t - 0.4) / B; paper.clock.value = t; paper.fade.value = 1 - ramp(t, END - 0.5, END - 0.05); paper.g.visible = t > SNAP - 0.05
        const grow = hold(t, 0, 0.3, END - 0.3, END); yard.scale.setScalar(S * Math.max(0.01, grow)); loft.scale.setScalar(Math.max(0.01, grow)); for (const g of groups) g.pose(t, () => grow)

        // The man. He dances, kicks, kicks higher, and then goes up like a rocket.
        const lap = t < K1 ? ramp(t, 0.3, K1 - 0.9) : t < K2 ? ramp(t, K1 + 0.6, K2 - 0.8) : ramp(t, K2 + 0.5, K3 - 1.05), dance = hold(t, 0.1, 0.4, K3 - 1.3, K3 - 1.1), L = long(t), K = t < K1 + 1 ? K1 : K2, high = K === K1 ? 0.43 : 0.95, UPPER = LONG[2] + 0.02, land2 = LANDED
        if (t < K2 + 0.95) man.trick(t, K, high)
        else if (t < K3 + 0.02) { const crouch = ramp(t, K3 - 1.2, K3 - 0.82) * (1 - ramp(t, K3 - 0.76, K3 - 0.66)), k = part(t, K3 - 0.73, K3), lean = ramp(t, K3 - 0.3, K3 - 0.04); man.pose({ low: crouch, lean, kick: ramp(t, K3 - 0.17, K3), up: UPPER * (1 - (1 - k) ** 2), step: (t * Math.PI) / B, amount: 0.5 * dance, arms: 0.35 + 0.8 * lean }) }
        else {
          const k = part(t, K3, land2), low = hop(t, land2, land2 + 0.6), party = hold(t, land2 + 0.8, land2 + 1, FALL, FALL + 0.2), glad = hold(t, DONE + 0.05, DONE + 0.25, END, END + 1), sat = ramp(t, SIT - 0.22, SIT) * (1 - ramp(t, DONE + 0.1, DONE + 0.35)), hopped = Math.abs(Math.sin(((t - 0.4) * Math.PI) / B)), look2 = hold(t, FALL + 0.15, FALL + 0.35, SIT - 0.25, SIT - 0.1)
          man.pose({ low: 0.9 * low + 0.3 * party * (1 - hopped), lean: 1 - ramp(t, K3 + 0.05, K3 + 0.5), kick: 1 - ramp(t, K3 + 0.05, K3 + 0.4), up: k < 1 ? UPPER * (1 - k) + 2.6 * hop(k, 0, 1) : 0.16 * hopped * (party + glad), step: (t * Math.PI) / B, amount: 0.7 * party, arms: lerp(0.35, 2.4, Math.max(glad, k > 0.05 && k < 1 ? 1 : 0)) }); if (k > 0.05 && k < 1) man.body.rotation.x = -k * TAU * 3
          man.head.rotation.x = -0.5 * look2
          if (sat) { const { legL, legR, body, armL, armR, head } = man; body.position.y = lerp(body.position.y, 0.075, sat); body.rotation.x = lerp(body.rotation.x, -0.16, sat); for (const [l, s] of [[legL, 0.22], [legR, -0.22]] as const) { l.thigh.rotation.set(-1.42 * sat, s * sat, 0); l.shin.rotation.x = lerp(l.shin.rotation.x, 0.06, sat) } armL.rotation.set(0.75 * sat, 0, -0.5); armR.rotation.set(0.75 * sat, 0, 0.5); const puff = Math.sin(t * 13) * sat; body.scale.setScalar(1 + 0.018 * puff); head.rotation.x = 0.22 * sat - 0.1 * puff } else man.body.scale.setScalar(1)
        }
        man.g.position.set(lerp(-0.42, KX + 0.12 * ramp(t, K3 - 0.8, K3), t < K3 ? hold(t, K - 1, K - 0.4, K + 0.5, K + 1) * (t < K2 + 0.95 ? 1 : 0) + ramp(t, K3 - 1.3, K3 - 0.8) : 1 - ramp(t, K3 + 0.3, land2) * 0.8), 0, 0.22)
        man.g.rotation.y = t < K3 ? 1.35 + lap * TAU * (t < K2 + 0.6 ? 1 : 2) : lerp(1.35, 0.35, ramp(t, K3 + 0.3, land2)) + TAU * ramp(t, land2 + 0.9, FALL - 0.4)

        // The girl lets out more stick, and leans back to see the end of it. In the end it comes down to him, hat and all.
        girl.arm.rotation.x = -0.12 * boing(t, K1, 16, 4) - 0.12 * boing(t, K2, 16, 4) - 0.1 * boing(t, FALL, 16, 4); girl.girl.rotation.x = -0.16 * hold(t, K2 + 1.4, K3 - 1, K3 + 1.2, K3 + 1.8) + 0.12 * hold(t, GIVE, GIVE + 0.4, DONE + 0.1, DONE + 0.4); girl.other.rotation.z = -1.9 * hold(t, DONE + 0.05, DONE + 0.25, END, END + 1)
        pole.quaternion.identity(); pole.scale.y = L; yard.updateWorldMatrix(true, true); man.head.localToWorld(on.set(0, 0.165, 0))
        const give = smooth(part(t, GIVE, DONE - 0.12)) * (1 - ramp(t, DONE + 0.02, DONE + 0.4)); if (give) { girl.stick.worldToLocal(dir.copy(on)); const far2 = dir.length(); pole.quaternion.slerp(aim.setFromUnitVectors(UP, dir.normalize()), give); pole.scale.y = lerp(L, far2, give) } else pole.rotation.z = 0.04 * Math.sin(t * 7) * ramp(L, 1.2, 2.6)
        pole.updateWorldMatrix(true, true); pole.localToWorld(tip.set(0, 1, 0))

        // His own hat: off the stick, over their heads and back on it, twice. The third time it leads all the others, and is the last to come home.
        let s = S, tilt = 0, spin = 0
        if (t < K3) { a.copy(tip); const kk = t < K1 + 1.3 ? K1 : K2, k = part(t, kk, kk + 0.95); if (k > 0 && k < 1) { a.y += S * (0.75 + (kk === K2 ? 0.45 : 0)) * hop(k, 0, 1); tilt = k * TAU; spin = k * TAU * 2 } }
        else if (t < SNAP + 0.08) { const k = part(t, K3, SNAP - 0.2); a.lerpVectors(tip, mine, smooth(k)); a.y += 4.5 * hop(k, 0, 1); s = S * lerp(1, 5, k); tilt = k * TAU; spin = k * 9 }
        else if (t < HOME) { a.copy(mine); s = 0 }
        else if (t < FALL) { const k = part(t, HOME, FALL - 0.7), d = part(t, FALL - 0.7, FALL); a.copy(tip).setY(tip.y + 7); a.lerp(mine, 1 - smooth(k)); a.y -= 7 * d * d; s = S * lerp(5, 1, ramp(k, 0.3, 1)); tilt = k * TAU; spin = (FALL - t) * 7 }
        else { a.copy(t < DONE ? tip : on); a.y += t < DONE ? 0 : 0.35 * hop(t, DONE + 0.55, DONE + 1.05); tilt = 0.12 * boing(t, FALL, 18, 5) }
        his.position.copy(a); his.quaternion.setFromEuler(e.set(tilt, yard.rotation.y, 0.28 * Math.sin(spin), 'YXZ')); his.scale.setScalar(s * grow + 0.001)

        // And everybody else's: off with a pop, all to their place at the same time, and splash. Later they get up out of the paint again and go home.
        heads.forEach(({ g, i, o }, n) => {
          const f = flights[n], leave = f.home - 0.95, gone = t > f.off && t < f.home; g.hat(i, gone ? 0 : 1); if (!gone || (t > SNAP + 0.08 && t < leave)) { swarm.put(n, a.set(0, -9, 0), q.identity(), 0); return }
          let size = o.size, tip2 = 0; g.crown(i, on)
          if (t < SNAP + 0.08) { const k = part(t, f.off, f.at), flop = part(t, SNAP - 0.06, SNAP + 0.08); a.lerpVectors(on, f.to, smooth(k)); a.y += (2 + 1.4 * dice(n, 5)) * hop(k, 0, 1) ** 0.8 + 0.5 * hop(t, f.at, SNAP); size *= lerp(1, BIG, ramp(k, 0.15, 0.9)) * (1 + 0.3 * flop); tip2 = k * TAU * 2 }
          else { const k = part(t, leave, f.home); a.lerpVectors(f.to, on, smooth(k)); a.y += 1.8 * hop(k, 0, 1); size *= lerp(BIG, 1, ramp(k, 0.2, 0.95)); tip2 = TAU * smooth(k) }
          swarm.put(n, a, q.setFromEuler(e.set(tip2, o.yaw + 6 * (t - SNAP) * part(Math.abs(t - SNAP), 0.2, 0.5), 0, 'YXZ')), size)
        }); swarm.send()
      },
    }
  },
})
