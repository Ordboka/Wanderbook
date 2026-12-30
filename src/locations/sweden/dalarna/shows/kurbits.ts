import * as T from 'three'
import { dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { Stroke } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, band, beat, chord, crowd, mould, pace, pen } from '@/engine/stagecraft'
import { doll, home, limb } from '../../shared'
import { ground } from '../ground'
import { hush, nameOn, repaint } from '../stage'

export const title = 'The gourd grows out of the brush'
const GREEN = '#1f6b57', LIGHT = '#a5c84e', RED = '#dc4a26', GOLD = '#f0b429', BLUE = '#2c5aa0', CREAM = '#f6ecd2'

export default defineFinale({
  text: 'The people who painted Dalarna’s flowery walls were mostly small farmers, and the usual pay was food, a bed or grain. In 1808 a whole set of fourteen wall paintings was worth two barrels of barley.',
  source: 'https://popularhistoria.se/kultur/konst/dalmaleriet-unik-bildvarld-foddes-ur-nod',

  // Two painters decorate the wall of a farm near Malung. The gourd they paint does not stop at the corner of the house: it runs off with the brush and with them, over forests and roofs, across Siljan and the concert hall in the quarry, and ends as a shade for Jonah, who has been sitting in the sun near Falun. Then comes the worm, as in the Bible.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage, land = ground(), soil = (x: number, z: number) => { const l = land.near(x, z, 0.05); return Math.max(0.06, land.floor(x, z), l ? l.l.y : 0) }
    const GO = 2, DONE = 11.7, SHADE = 13, WORM = 13.5, BITE = 15.7, HAT = 16.15, END = 19.4, K = 0.7
    const CX = 2.15, CZ = 2.5, FARM = V(-4.35, 0, 3.75); FARM.y = soil(FARM.x, FARM.z)
    // The plant climbs over whatever stands in its way: roofs, the rim of Dalhalla, the slope of the mine.
    const hall = land.spot('dalhalla'), mine = land.spot('mine'), roofs = land.homes.filter((h) => Math.abs(h.x - CX) < 7 && Math.abs(h.z - CZ) < 2.6), over = (x: number, z: number) => { let y = soil(x, z) + 0.03; for (const h of roofs) if (Math.hypot(h.x - x, h.z - z) < 0.27) y = Math.max(y, h.y + 0.36); const a = Math.hypot((x - hall.x) / 1.12, (z - hall.z) / 0.86), b = Math.hypot(x - mine.x, z - mine.z); if (a < 1.04) y = Math.max(y, hall.y + 0.66 * Math.min(1, (1.04 - a) * 7)); if (b < 1.3) y = Math.max(y, mine.y + 0.55 * Math.min(1, (1.3 - b) * 2.6)); return y }
    const CELL = 0.1, NX = 145, NZ = 46, X0 = -5, Z0 = 0.6, raw = Array.from({ length: NX * NZ }, (_, i) => over(X0 + (i % NX) * CELL, Z0 + Math.floor(i / NX) * CELL)), at = (g: number[], i: number, j: number) => g[Math.min(NZ - 1, Math.max(0, j)) * NX + Math.min(NX - 1, Math.max(0, i))], pass = (g: number[], f: (v: number[]) => number) => g.map((_, k) => { const v: number[] = []; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) v.push(at(g, (k % NX) + a, Math.floor(k / NX) + b)); return f(v) }), mean = (v: number[]) => v.reduce((a, b) => a + b) / 9, cloth = pass(pass(pass(raw, (v) => Math.max(...v)), mean), mean)
    const solid = (x: number, z: number) => { const u = (x - X0) / CELL, v = (z - Z0) / CELL, i = Math.floor(u), j = Math.floor(v); return i < 0 || j < 0 || i > NX - 2 || j > NZ - 2 ? soil(x, z) : lerp(lerp(at(cloth, i, j), at(cloth, i + 1, j), u - i), lerp(at(cloth, i, j + 1), at(cloth, i + 1, j + 1), u - i), v - j) }

    hush(stage)
    const flat = (color: string) => new T.MeshStandardMaterial({ color, roughness: 0.9, side: T.DoubleSide })

    // ---------- the name: one long plant ----------
    // It comes from the corner of the house, the last A gets its bar first, and its foot runs on to Jonah.
    const SEAT = V(9.35, 0, 3.35), name = nameOn(stage, solid, { at: [CX, CZ], wide: 11.3, deep: 1.28, own: {} }), all = name.strokes, legsOf = all.splice(-2, 1)[0], flatOn = (x: number, z: number) => new T.Vector2((x - CX) / name.size, (CZ - z) / (name.size * 1.28)); SEAT.y = soil(SEAT.x, SEAT.z); all.push(legsOf)
    const vine = (a: T.Vector2, b: T.Vector2, bow: number, letter: number): Stroke => { const c = new T.CubicBezierCurve(a, new T.Vector2(lerp(a.x, b.x, 0.3), a.y - bow), new T.Vector2(lerp(a.x, b.x, 0.65), b.y - bow * 0.4), b); return { letter, long: c.getLength(), at: (k) => c.getPointAt(k), way: (k) => c.getTangentAt(k) } }
    all.unshift(vine(flatOn(FARM.x + 0.3, FARM.z + 0.3), all[0].at(0), 0.02, 8)); all.push(vine(legsOf.at(1), flatOn(SEAT.x - 0.55, SEAT.z + 0.08), 0.1, 7))
    const u0 = repaint(stage, 'kurbits', {}, {}, (x, z, house) => Math.max(Math.abs(x - FARM.x) / 0.75, Math.abs(z - FARM.z - 0.45) / 1.05) < 1 || Math.max(Math.abs(x - SEAT.x + 0.15) / 0.95, Math.abs(z - SEAT.z - 0.55) / 1.2) < 1 ? 0.01 : !house && name.blocks(x, z, 0.33) ? Math.max(0.6, lerp(GO, DONE, (x + 3.5) / 11.3) - 1.4 + 0.6 * dice(x, z)) : -1)
    const line = pen(all, 0.02), HALF = 0.041, side = (s: Stroke, o: number): Stroke => ({ ...s, at: (k) => { const p = s.at(k), w = s.way(k); return p.set(p.x - w.y * o, p.y + w.x * o) } })
    const wet = (o: number, half: number, z: number, c: string) => band(root, all.map((s) => side(s, o)), line.starts, flat(c), { half, z, put: (x, y, z) => name.put(x, y, z) })
    const paint = [wet(HALF, HALF + 0.006, 0.016, GREEN), wet(-HALF, HALF, 0.018, LIGHT), wet(0.004, 0.008, 0.024, CREAM)], far = (t: number) => pace(t, GO, DONE, 0.05) * line.long

    // ---------- leaves and flowers, in the same two colours ----------
    const petal = (g: T.Object3D, dark: string, light: string, long: number, fat: number, turn: number, up = 0) => { const h = kit.group(g, 0, up, 0); h.rotation.y = turn; for (const s of [-1, 1]) { const m = kit.cut(h, s > 0 ? dark : light, [[0, 0], [long * 0.28, s * fat * 0.8], [long * 0.55, s * fat], [long * 0.82, s * fat * 0.62], [long, s * fat * 0.05], [long * 0.5, 0]], 0.012); m.rotation.x = -Math.PI / 2 } kit.box(h, CREAM, long * 0.62, 0.004, fat * 0.12, long * 0.42, 0.008, 0) }
    const SHAPES = [
      mould((g) => petal(g, GREEN, LIGHT, 0.4, 0.1, 0)), mould((g) => { petal(g, BLUE, '#9cc3e2', 0.34, 0.1, 0) }),
      // The rose in the middle of it all: a fan, with a fan on it, with a fan on it.
      mould((g) => { for (const a of [-1.15, -0.58, 0, 0.58, 1.15]) petal(g, RED, GOLD, 0.56 - 0.06 * Math.abs(a), 0.13, a, 0.01); for (const a of [-0.8, 0, 0.8]) petal(g, BLUE, '#e9f1f5', 0.36, 0.1, a, 0.026); petal(g, GOLD, '#fff0b8', 0.2, 0.08, 0, 0.042); kit.ball(g, GREEN, 0.07, 0, 0.03, 0, 0.03, 0.09) }),
      mould((g) => { for (const a of [-0.5, 0, 0.5]) petal(g, GOLD, '#fff0b8', 0.3, 0.08, a, 0.01); kit.ball(g, RED, 0.05, 0.02, 0.02, 0, 0.02) }),
    ]
    const taken = all.flatMap((s) => Array.from({ length: Math.ceil(s.long / 0.07) }, (_, k) => s.at(k / Math.ceil(s.long / 0.07)))), sprigs: { p: T.Vector3; at: number; a: number; kind: number; big: number }[] = []
    const clear = (x: number, y: number, r: number) => taken.every((q) => Math.hypot(q.x - x, q.y - y) > r) && sprigs.every((s) => { const u = name.put(x, y, 0, V()); return Math.hypot(s.p.x + Math.cos(s.a) * 0.22 - u.x, s.p.z - Math.sin(s.a) * 0.22 - u.z) > 0.27 })
    const grow = (s: Stroke, i: number, k: number, a: number, kind: number, big: number) => { const p = s.at(k); sprigs.push({ p: name.put(p.x + Math.cos(a) * 0.07, p.y + Math.sin(a) * 0.07, 0.02), at: line.starts[i] + k * s.long, a, kind, big }) }
    // The roses first: on the shoulders of the letters, where there is room.
    all.forEach((s, i) => { let best = 0; for (let k = 0; k <= 1.001; k += 0.02) if (s.at(Math.min(1, k)).y > s.at(best).y + 0.001) best = Math.min(1, k); if (s.at(best).y > 0.4 && s.letter < 7) grow(s, i, best, Math.PI / 2 + (s.letter % 2 ? 0 : 0.35), 2, s.letter % 2 ? 0.86 : 0.74) })
    all.forEach((s, i) => { for (let d = 0.12, n = 0; d < s.long - 0.03; d += 0.085, n++) for (const e of n % 2 ? [1, -1] : [-1, 1]) { const k = d / s.long, w = s.way(k), p = s.at(k), a = Math.atan2(w.y, w.x) + e * 0.95; if (clear(p.x + Math.cos(a) * 0.2, p.y + Math.sin(a) * 0.2, 0.125)) { grow(s, i, k, a, dice(i, n) > 0.8 ? 1 : dice(i, n) < 0.16 ? 3 : 0, 0.72 + 0.2 * dice(i, n + 9)); break } } })
    const tilts = new Map<T.Vector3, T.Quaternion>(), slope = (p: T.Vector3) => { let q = tilts.get(p); if (!q) { const e = 0.28, h = (x: number, z: number) => solid(p.x + x, p.z + z); tilts.set(p, (q = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), V(h(-e, 0) - h(e, 0), 2 * e, h(0, -e) - h(0, e)).normalize()))) } return q }
    const count = [0, 0, 0, 0], garden = SHAPES.map((g, k) => crowd(root, g, Math.max(1, sprigs.filter((s) => s.kind === k).length)))

    // ---------- the farm ----------
    const farm = kit.group(root, FARM.x, FARM.y, FARM.z); home(kit, farm, 'falu', 0, 0, { w: 0.36, d: 0.7, h: 0.32, turn: Math.PI / 2, y: -0.03 }); kit.box(farm, CREAM, 0.6, 0.26, 0.012, 0, 0.02, 0.19)
    const wall = [[-0.2, 0.05, 1.2, 2], [-0.2, 0.05, 2.2, 0], [-0.2, 0.05, 0.4, 0], [0.0, 0.1, 1.9, 1], [0.0, 0.1, 0.9, 3], [0.14, 0.07, 1.5, 2], [0.14, 0.07, 0.3, 0]].map(([x, y, a, k], i) => { const g = kit.live(farm, x, y, 0.204); g.rotation.set(Math.PI / 2, 0, 0); const h = kit.group(g, 0, 0, 0); h.rotation.y = a; const m = new T.Mesh(SHAPES[k], new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 })); m.userData.keep = m.userData.live = m.userData.ghost = true; h.add(m); g.userData.size = k === 2 ? 0.34 : 0.4; return { g, at: 0.3 + i * 0.2 } })

    // ---------- the brush and the two who hang on to it ----------
    const brush = kit.live(root), LONG = 0.95; kit.rod(brush, '#c08a4e', [0, 0.3, 0], [0, LONG, 0], 0.028); kit.disk(brush, '#9aa3a8', 0.075, 0.13, 0, 0.24, 0, 0.05, 12); for (const s of [-1, 1]) { kit.ball(brush, '#e6d3a8', 0.055, s * 0.045, 0.2, 0, 0.09, 0.05); kit.cone(brush, s < 0 ? GREEN : LIGHT, 0.06, 0.2, s * 0.045, 0, 0, 10).rotation.x = Math.PI; } brush.children.slice(-4).forEach((m) => { if (m instanceof T.Mesh && m.geometry instanceof T.ConeGeometry) m.position.y = 0.2 })
    const crew = [0, 1].map((i) => { const d = doll(kit, root, ['#26324f', '#f4efe3'][i], { trousers: '#e0b84c', hair: '#8a5a34', hat: '#23232b' }); kit.box(d, i ? '#2f5a3f' : '#b8322c', 0.09, 0.14, 0.02, 0, 0.17, 0.085); d.scale.setScalar(0.66); return { d, arms: [-1, 1].map((s) => limb(kit, d, ['#26324f', '#f4efe3'][i], s)) } })
    const pots = kit.live(root, FARM.x - 0.42, soil(FARM.x - 0.42, FARM.z + 0.42), FARM.z + 0.42); pots.scale.setScalar(0.6); for (const [i, c] of [GREEN, LIGHT, RED, BLUE].entries()) { kit.disk(pots, '#8d969c', 0.1, 0.15, (i % 2) * 0.25, 0, Math.floor(i / 2) * 0.24, 0.11); kit.disk(pots, c, 0.095, 0.01, (i % 2) * 0.25, 0.146, Math.floor(i / 2) * 0.24) }

    // ---------- Jonah, dressed like anybody else from Rättvik ----------
    const jonah = kit.live(root, SEAT.x, SEAT.y + 0.24 * K, SEAT.z), J = 1.5 * K, stone = kit.live(root, SEAT.x, SEAT.y, SEAT.z); stone.scale.setScalar(K); kit.ball(stone, '#8d8b84', 0.34, 0, 0.08, 0, 0.2, 0.3); kit.ball(stone, '#7d7b76', 0.2, 0.28, 0.02, 0.12, 0.12)
    const body = doll(kit, jonah, '#26324f', { skirt: '#26324f', hair: '#d9d4c8' }); body.scale.setScalar(J); for (const s of [-1, 1]) { kit.rod(body, '#e0b84c', [s * 0.055, 0.05, 0.08], [s * 0.065, 0.03, 0.25], 0.04); kit.rod(body, '#f4efe3', [s * 0.065, 0.03, 0.25], [s * 0.065, -0.13, 0.27], 0.032); kit.box(body, '#2b2430', 0.06, 0.035, 0.11, s * 0.065, -0.17, 0.29) }
    kit.ball(body, '#d9d4c8', 0.075, 0, 0.375, 0.05, 0.075, 0.05); kit.ball(body, '#e9ab84', 0.02, 0, 0.42, 0.09); const brow = kit.live(body, 0, 0.462, 0.083), brows = [-1, 1].map((s) => { const b = kit.live(brow, s * 0.034, 0, 0); kit.box(b, '#b9b3a4', 0.042, 0.011, 0.014); return b })
    const armL = limb(kit, body, '#26324f', -1), armR = limb(kit, body, '#26324f', 1), hat = kit.live(armR, 0.02, -0.21, 0.06); hat.rotation.x = 1.2; kit.disk(hat, '#23232b', 0.13, 0.018); kit.disk(hat, '#23232b', 0.08, 0.09, 0, 0.01, 0); kit.disk(hat, RED, 0.082, 0.02, 0, 0.02, 0)
    const sweat = [0, 1, 2].map(() => { const g = kit.live(body); kit.ball(g, '#8fd0ee', 0.017, 0, 0, 0, 0.024); return g })
    // The sun as they painted it: with a face, and not a kind one.
    const sun = kit.live(root); { kit.disk(sun, GOLD, 0.42, 0.06, 0, 0, 0, 0.42, 28).rotation.x = Math.PI / 2; for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, r = kit.cone(sun, i % 2 ? RED : GOLD, 0.075, i % 2 ? 0.2 : 0.3, Math.cos(a) * 0.43, Math.sin(a) * 0.43, 0.03, 4); r.rotation.z = a - Math.PI / 2; r.scale.z = 0.35 } for (const s of [-1, 1]) { kit.ball(sun, '#5b3218', 0.035, s * 0.14, 0.07, 0.07); const b = kit.box(sun, '#5b3218', 0.14, 0.025, 0.02, s * 0.14, 0.13, 0.07); b.rotation.z = s * 0.25; kit.ball(sun, '#ee8f3c', 0.06, s * 0.22, -0.06, 0.06, 0.06, 0.015) } kit.tube(sun, '#5b3218', [[-0.12, -0.13, 0.07], [0, -0.17, 0.07], [0.12, -0.13, 0.07]], 0.014); kit.rod(sun, '#e09a22', [0, 0.05, 0.07], [0, -0.06, 0.09], 0.02) }

    // ---------- where the plant leaves the ground ----------
    const root0 = name.put(all[all.length - 1].at(1).x, all[all.length - 1].at(1).y), TOP = V(SEAT.x + 0.02, SEAT.y + 2.0 * K, SEAT.z + 0.02), CUT = V(root0.x + 0.12 * K, SEAT.y + 1.15 * K, SEAT.z - 0.12 * K)
    const low = new T.CatmullRomCurve3([root0, V(root0.x + 0.22 * K, root0.y + 0.08 * K, root0.z), V(root0.x + 0.16 * K, SEAT.y + 0.6 * K, SEAT.z - 0.02), CUT]), high = new T.CatmullRomCurve3([V(), V(-0.02, 0.45, -0.05).multiplyScalar(K), V(0.2, 0.95, -0.02).multiplyScalar(K), V(TOP.x - CUT.x - 0.2 * K, TOP.y - CUT.y + 0.12 * K, TOP.z - CUT.z), V().subVectors(TOP, CUT)])
    const stalk = (on: T.Object3D, c: T.Curve<T.Vector3>, r: number, flip = false) => { const N = 40, S = 10, g = new T.TubeGeometry(c, N, r, S), n = g.attributes.position.count, hue = new Float32Array(n * 3), a = new T.Color(GREEN), b = new T.Color(LIGHT); for (let i = 0; i < n; i++) { const q = i % (S + 1) < S / 2 !== flip ? a : b; hue.set([q.r, q.g, q.b], i * 3) } g.setAttribute('color', new T.BufferAttribute(hue, 3)); const m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 })); m.userData.keep = true; m.castShadow = true; m.frustumCulled = false; on.add(m); return (k: number) => { m.visible = k > 0; g.setDrawRange(0, Math.round(k * N) * S * 6) } }
    const upper = kit.live(root), stem = stalk(root, low, 0.05 * K), arch = stalk(upper, high, 0.045 * K, true); upper.position.copy(CUT)
    const leaf = (on: T.Object3D, p: T.Vector3, turn: number, size: number) => { const g = kit.live(on); g.position.copy(p); g.rotation.set(0, turn, 0.25); const m = kit.group(g, 0, 0, 0); petal(m, GREEN, LIGHT, 0.62, 0.17, 0); g.userData.size = size * K; return g }
    const leaves = [leaf(root, low.getPoint(0.45), 2.6, 0.8), leaf(root, low.getPoint(0.72), -0.7, 0.85), leaf(upper, high.getPoint(0.3), 2.8, 1), leaf(upper, high.getPoint(0.5), 0.9, 1.1), leaf(upper, high.getPoint(0.66), -2.4, 1), leaf(upper, high.getPoint(0.8), -0.6, 1.15), leaf(upper, high.getPoint(0.85), 1.4, 1)]
    // A flower like a bell, wide enough for a head.
    const bell = kit.live(root); kit.lathe(bell, RED, [[0.05, 0.36], [0.17, 0.31], [0.22, 0.18], [0.27, 0.06], [0.42, -0.04]], 0, 0, 0, 22); kit.lathe(bell, '#a93318', [[0.41, -0.045], [0.26, 0.05], [0.21, 0.17], [0.15, 0.29], [0, 0.31]], 0, 0, 0, 22); for (let i = 0; i < 8; i++) { const h = kit.group(bell, 0, 0, 0); h.rotation.y = (i / 8) * Math.PI * 2; kit.tube(h, i % 2 ? GOLD : CREAM, [[0.1, 0.35, 0], [0.19, 0.29, 0], [0.235, 0.18, 0], [0.285, 0.06, 0], [0.42, -0.03, 0]], 0.016); kit.ball(h, i % 2 ? BLUE : GOLD, 0.05, 0.42, -0.035, 0, 0.022, 0.07) } kit.ball(bell, GREEN, 0.1, 0, 0.37, 0, 0.05); kit.rod(bell, GREEN, [0, 0.38, 0], [0.02, 0.5, 0], 0.03)
    const worm = Array.from({ length: 7 }, (_, i) => { const g = kit.live(root); kit.ball(g, i % 2 ? '#e79a8c' : '#f0b3a2', i ? 0.062 - i * 0.003 : 0.075, 0, 0, 0); if (!i) for (const s of [-1, 1]) { kit.ball(g, '#ffffff', 0.026, s * 0.035, 0.035, 0.055); kit.ball(g, '#241d2b', 0.013, s * 0.035, 0.037, 0.077) } return g })

    const p = V(), w = V(), u = V(), q = new T.Quaternion(), UP = V(0, 1, 0), HOMES = [V(SEAT.x + 0.62, 0, SEAT.z + 0.3), V(SEAT.x + 0.98, 0, SEAT.z + 0.12)], last = root0.clone()
    /** Where somebody is who walks along the line, also before and after it. */
    const spot = (d: number, i: number, out = V()) => {
      if (d <= line.long) { line.at(d, w); return name.put(w.x, w.y, 0, out) } else out.lerpVectors(last, HOMES[i], Math.min(1, (d - line.long) / 0.6))
      return out.setY(solid(out.x, out.z))
    }
    const mid: [number, number, number] = [2.75, 0.5, 2.6], B = 60 / 176
    const WALTZ = ['74:1 78:1 81:1', '79:1 78:.5 76:.5 74:1', '76:1 79:1 83:1', '81:2 r:1', '83:1 81:.5 79:.5 78:1', '79:1 76:1 71:1', '74:.5 76:.5 78:1 76:1', '74:2 r:1'], BASS = [50, 43, 45, 50, 43, 40, 45, 50]
    return {
      seconds: END,
      cues: [
        ...beat(0.3, 0.2, 7, (i) => { sound.hiss({ from: i % 2 ? 1500 : 2400, to: 900, dur: 0.18, vol: 0.08 }); sound.note([74, 78, 81, 79, 83, 86, 90][i], { voice: 'glass', dur: 0.4, vol: 0.05 }) }), [GO - 0.1, () => sound.glide(200, 520, { dur: 0.5, vol: 0.07 })],
        // A waltz, made up for this, and a swish of the brush for every stroke.
        ...beat(GO, B * 3, 9, (i) => { if (i < 8) sound.tune(WALTZ[i], { bpm: 176, voice: 'brass', vol: 0.05 }); sound.note(BASS[i % 8], { voice: 'organ', dur: B * 2.8, vol: 0.05 }) }), ...beat(GO + B, B, 25, (i) => i % 3 !== 2 && sound.note([57, 62][i % 2], { voice: 'wood', dur: 0.08, vol: 0.07 })),
        ...line.starts.map((s): Cue => { let t = GO; while (far(t) < s && t < DONE) t += 0.03; return [t, () => sound.hiss({ from: 2600, to: 900, dur: 0.35, vol: 0.07 })] }),
        ...sprigs.filter((s) => s.kind === 2).map((s, i): Cue => { let t = GO; while (far(t) < s.at && t < DONE) t += 0.03; return [t + 0.3, () => sound.note([86, 90, 93, 95, 98][i % 5], { voice: 'glass', dur: 0.6, vol: 0.05 })] }),
        [DONE, () => { sound.glide(180, 620, { dur: 1.1, vol: 0.06 }); sound.tune('74:.5 78:.5 81:.5 86:.5 90:1.5', { bpm: 250, voice: 'glass', vol: 0.07 }) }], [SHADE - 0.1, () => sound.glide(260, 170, { dur: 0.6, type: 'triangle', vol: 0.08 })],
        ...beat(WORM + 0.1, 0.24, 5, (i) => sound.note(52 + i * 2, { voice: 'wood', dur: 0.1, vol: 0.1 })), ...beat(WORM + 1.35, 0.16, 6, () => { sound.hiss({ from: 3200, to: 1400, dur: 0.06, vol: 0.13 }); sparks.burst(CUT, { n: 4, colors: [LIGHT, GREEN], up: 0.6, speed: 0.6, size: 0.035 }) }),
        [BITE, () => { sound.note(43, { voice: 'wood', dur: 0.15, vol: 0.3 }); sound.glide(700, 160, { dur: HAT - BITE, vol: 0.07 }) }], [HAT, () => { sound.note(38, { voice: 'wood', dur: 0.3, vol: 0.3 }); sparks.burst(TOP.clone().setY(SEAT.y + 0.9), { n: 18, colors: [RED, GOLD, CREAM], up: 1 }) }],
        [HAT + 0.75, () => { perform('dalhalla', 'midsummer'); sound.tune('74:.5 78:.5 81:.5 86:2', { bpm: 230, voice: 'brass', vol: 0.08 }) }], chord(sound, HAT + 0.75, [38, 50, 57, 62, 66, 69], { dur: 2.2 }),
      ],
      shots: [
        { at: 0, turn: -8, pitch: 23, near: 0.085, target: [FARM.x + 0.05, FARM.y + 0.25, FARM.z] }, { at: GO, turn: -6, pitch: 26, near: 0.1, target: [FARM.x + 0.2, FARM.y + 0.3, FARM.z] }, { at: GO + 1.7, turn: -5, pitch: 40, near: 0.24, target: [-2.2, 0.6, 2.7] }, { at: 7, turn: -4, pitch: 44, near: 0.33, target: [1.2, 0.5, 2.6] }, { at: 9, turn: -4, pitch: 47, near: 0.4, target: mid }, { at: DONE - 0.9, turn: -4, pitch: 47, near: 0.4, target: mid },
        { at: DONE + 0.5, turn: -4, pitch: 21, near: 0.115, target: [SEAT.x - 0.1, SEAT.y + 0.68, SEAT.z] }, { at: HAT - 0.2, turn: 1, pitch: 20, near: 0.11, target: [SEAT.x - 0.08, SEAT.y + 0.68, SEAT.z] }, { at: HAT + 0.75, turn: 1, pitch: 20, near: 0.108, target: [SEAT.x - 0.05, SEAT.y + 0.64, SEAT.z] }, { at: HAT + 2.1, turn: -4, pitch: 46, near: 0.41, target: mid }, { at: END, turn: -4, pitch: 44, near: 0.46, target: [2.9, 0.5, 2.2] },
      ],
      light: (t) => ({ night: 0, sky: ['#6fb4de', '#fff0c4'], sun: '#ffe08a', much: 0.65 * hold(t, 0, 0.8, END - 1, END) }),
      play(t) {
        // The painters carry the brush out of the forest, then put it down and walk in front of it: the paint comes behind them.
        u0.clock.value = t; const d = far(t); paint.forEach((b) => b.shown(d)); spot(d, 0, p); const lift = line.down(d) ? 0 : 0.12, busy = 1 - ramp(t, GO - 0.35, GO - 0.05), out = ramp(t, DONE, DONE + 0.9)
        crew.forEach(({ d: man, arms }, i) => {
          // First they stand at the wall. Then the plant has got hold of the brush, and they of its handle.
          const back = d - 0.2 - i * 0.14 + out * 1.3, at = spot(Math.max(back, 0), i).clone(), next = spot(Math.max(back, 0) + 0.05, i, w).clone(); if (back < 0) at.x += back * name.size; at.lerp(w.set(FARM.x + (i ? -0.2 : 0.12), 0, FARM.z + 0.42), busy); at.y = busy > 0 ? soil(at.x, at.z) : Math.max(at.y, soil(at.x, at.z))
          let turn = Math.atan2(next.x - at.x, next.z - at.z); if (out > 0.98) turn = 0.9; if (busy > 0.02) turn = Math.PI; man.position.copy(at); man.position.y += 0.07 * Math.abs(Math.sin(t * 13 + i)) * (out < 1 && busy < 0.5 ? 1 : 0) + 0.14 * Math.abs(Math.sin(t * 8 + i)) * hold(t, HAT + 0.7, HAT + 0.9, END - 0.4, END); man.rotation.y = turn
          arms.forEach((a, k) => { a.rotation.x = busy > 0.5 ? (k ? -1.5 + 0.45 * Math.sin(t * 13 + i * 2) : -0.3) : out < 1 ? -1.75 + 0.25 * Math.sin(t * 13 + k) : i === 0 && k ? -1.2 : -2.5 * hold(t, HAT + 0.7, HAT + 0.9, END - 0.4, END); a.rotation.z = out === 1 ? 0 : k ? 0.1 : -0.1 })
        })
        // Over their shoulders, and when the work is done upright in the hand of the first.
        const grip = crew[1].d.position.clone().setY(crew[1].d.position.y + 0.34); u.subVectors(grip, p).normalize(); const rest = crew[0].d.position.clone().add(V(0.16, 0.03, 0.14)); p.y += lift; brush.position.copy(p); if (busy > 0) { w.set(FARM.x - 0.18 + 0.36 * part(t, 0.2, 1.6), FARM.y + 0.14 + 0.06 * Math.sin(t * 13), FARM.z + 0.2); brush.position.lerp(w, busy); u.lerp(w.set(0.25, 0.75, 0.8), busy) } brush.position.lerp(rest, out); u.lerp(UP, out).normalize(); brush.quaternion.setFromUnitVectors(UP, u); brush.scale.setScalar(0.72)
        wall.forEach(({ g, at }) => { const k = pop(part(t, at, at + 0.35)); g.visible = k > 0.01; g.scale.setScalar(Math.max(0.01, k * g.userData.size)) })
        count.fill(0); for (const s of sprigs) { const k = part(d - s.at, 0.1, 0.75); garden[s.kind].put(count[s.kind]++, s.p, q.setFromAxisAngle(UP, s.a + 0.05 * Math.sin(t * 2.4 + s.at) + (1 - k) * 1.2).premultiply(slope(s.p)), k > 0 ? 1.22 * s.big * pop(k) : 0) } garden.forEach((g) => g.send())

        // Up, over, and out come the leaves.
        const up = part(t, DONE, DONE + 0.45), over = part(t, DONE + 0.4, DONE + 0.95), fall = ramp(t, BITE, BITE + 0.5), sway = 0.02 * Math.sin(t * 2.2); stem(up); arch(over); upper.rotation.set(-2.2 * fall + 0.12 * Math.sin((t - BITE) * 11) * Math.exp(-Math.max(0, t - BITE) * 2.5) * (t > BITE ? 1 : 0), 0, sway)
        leaves.forEach((l, i) => { const k = pop(part(t, DONE + 0.3 + i * 0.09, DONE + 0.7 + i * 0.09)); l.visible = k > 0.01; l.scale.setScalar(Math.max(0.01, k * l.userData.size)); l.rotation.z = 0.25 + 0.08 * Math.sin(t * 2.6 + i) - 0.6 * fall })
        const open = pop(part(t, DONE + 0.9, SHADE)), drop = part(t, BITE + 0.05, HAT), sits = SEAT.y + 0.24 * K + (0.44 + 0.1 * ramp(t, HAT + 0.4, HAT + 0.65)) * J; bell.visible = open > 0.01; bell.scale.set(Math.max(0.01, open * K), Math.max(0.01, open * K) * (1 - 0.35 * Math.exp(-Math.max(0, t - HAT) * 7) * (t > HAT ? 1 : 0)), Math.max(0.01, open * K)); high.getPoint(1, p); upper.updateMatrix(); if (drop <= 0) { bell.position.copy(p.applyMatrix4(upper.matrix)); bell.position.y -= 0.46 * K } else bell.position.set(SEAT.x, lerp(TOP.y - 0.46 * K, sits, drop * drop), lerp(TOP.z, SEAT.z, drop)); bell.rotation.set(0, 0, drop > 0 ? 0.1 * drop + 0.12 * Math.sin((t - HAT) * 12) * Math.exp(-Math.max(0, t - HAT) * 4) * (t > HAT ? 1 : 0) : sway * 2)
        // Cross, content, worried, and in the end he has a hat.
        const calm = hold(t, SHADE - 0.2, SHADE + 0.1, BITE - 0.6, BITE - 0.4) + ramp(t, HAT + 0.35, HAT + 0.6), fan = 1 - ramp(t, SHADE - 0.3, SHADE); brows.forEach((b, i) => { b.rotation.z = (i ? 1 : -1) * lerp(0.5, -0.3, calm); b.position.y = 0.008 * calm })
        body.rotation.set(-0.05 * calm, lerp(0.05 * Math.sin(t * 3), 0, calm) - 0.3 * hold(t, WORM + 0.8, WORM + 1.2, BITE - 0.1, BITE), 0); body.scale.y = J * (1 - 0.14 * Math.exp(-Math.max(0, t - HAT) * 6) * (t > HAT ? 1 : 0)); armR.rotation.x = lerp(-0.7, -1.75 + 0.3 * Math.sin(t * 15), fan); armR.rotation.z = lerp(0.1, 0.55, fan); armL.rotation.x = -0.75 - 1.6 * hold(t, HAT + 0.35, HAT + 0.6, HAT + 1.3, HAT + 1.6); hat.visible = true
        sweat.forEach((s, i) => { const k = (t * 1.1 + i / 3) % 1; s.visible = fan > 0.5; s.position.set((i - 1) * 0.095, 0.47 - 0.2 * k * k, 0.075); s.scale.setScalar(0.4 + 0.8 * hop(k, 0, 1) + 0.001) })
        // The sun has a good look at him, and is not amused about the plant.
        sun.position.set(SEAT.x + 0.85, SEAT.y + 1.45 + 0.03 * Math.sin(t * 2), SEAT.z - 0.6); sun.rotation.set(0.05, -0.2, 0.12 * Math.sin(t * 1.4)); const hot = pop(part(t, 0, 0.5)) * (1 - ramp(t, END - 0.4, END)); sun.scale.setScalar(Math.max(0.01, 0.62 * hot * (1 + 0.04 * Math.sin(t * 9))))
        // The worm goes up in little arches, eats, and is the only one who has had lunch.
        const on = t > WORM && t < END, climb = part(t, WORM, WORM + 1.25), eats = t > WORM + 1.25 && t < BITE
        worm.forEach((g, i) => { g.visible = on; const k = Math.max(0.02, 0.97 * climb - i * 0.06 * (1 - 0.35 * Math.max(0, Math.sin(t * 13)) * (climb < 1 ? 1 : 0))); low.getPointAt(k, p); g.position.copy(p).add(V(0.02, 0, 0.07 + (climb < 1 ? 0.05 * Math.max(0, Math.sin(t * 13)) * Math.sin((i / 6) * Math.PI) : 0))); if (!i) { g.position.y += eats ? 0.03 * Math.sin(t * 39) : 0; g.rotation.set(eats ? -0.3 : t > BITE ? 0.1 : -0.5, t > BITE ? 0.5 : 0.1, 0) } g.scale.setScalar(Math.max(0.01, (i ? 1 + 0.35 * ramp(t, WORM + 1.4, BITE) * (i < 4 ? 1 : 0) : 1) * K * pop(part(t, WORM, WORM + 0.25)))) })
      },
    }
  },
})
