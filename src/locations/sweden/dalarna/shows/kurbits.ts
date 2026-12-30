import * as T from 'three'
import { dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { Stroke } from '@/engine/letters'
import { defineFinale, type Cue, type Shot } from '@/engine/party'
import { V, band, beat, chord, crowd, follow, mould, onLand, pace, pen } from '@/engine/stagecraft'
import { doll, limb } from '../../shared'
import { ground } from '../ground'
import { ROUND_D } from '../stage'

export const title = 'The gourd grows out of the brush'
const GREEN = '#1f6b57', LIGHT = '#a5c84e', RED = '#dc4a26', GOLD = '#f0b429', BLUE = '#2c5aa0', CREAM = '#f6ecd2'

export default defineFinale({
  text: 'The people who painted Dalarna’s flowery walls were mostly small farmers, and the usual pay was food, a bed or grain. In 1808 a whole set of fourteen wall paintings was worth two barrels of barley.',
  source: 'https://popularhistoria.se/kultur/konst/dalmaleriet-unik-bildvarld-foddes-ur-nod',

  // Jonah sits in the sun and is cross about it. Two painters roll out a paper and drag a brush with two colours over it. The gourd they paint does not stop at the edge: it grows on, over his head. Then comes the worm, as in the Bible.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage, land = ground(), solid = (x: number, z: number) => Math.max(0.06, land.floor(x, z))
    // Paper does not follow every stone.
    const sheet = (x: number, z: number) => { let s = 0, m = 0; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const h = solid(x + i * 0.4, z + j * 0.4); s += h / 9; m = Math.max(m, h) } return lerp(s, m, 0.85) + 0.12 }
    const ROLL = 0.9, LAID = 2.9, GO = 2.9, DONE = 11.7, SHADE = 13, WORM = 13.5, BITE = 15.7, HAT = 16.15, END = 19.4
    const CX = 4.7, CZ = -10, X0 = -1.9, X1 = 11.3, Z0 = CZ - 1.95, Z1 = CZ + 1.6

    // ---------- the paper, with the zigzag of the painters of Ullvi along the bottom ----------
    const ribbon = (paint: T.Material, z0: number, z1: number, over: number, zig = 0) => {
      const N = 132, R = zig ? 1 : 16, pos: number[] = [], ix: number[] = []
      for (let i = 0; i <= N; i++) { const x = lerp(X1, X0, i / N), dz = zig * (Math.abs((i % 6) - 3) - 1.5); for (let j = 0; j <= R; j++) { const z = lerp(z0, z1, j / R) + dz; pos.push(x, sheet(x, z) + over, z); if (i < N && j < R) { const q = i * (R + 1) + j; ix.push(q, q + R + 1, q + 1, q + 1, q + R + 1, q + R + 2) } } }
      const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setIndex(ix); g.computeVertexNormals(); const m = new T.Mesh(g, paint); m.userData.keep = m.userData.ghost = true; m.receiveShadow = true; m.frustumCulled = false; root.add(m)
      return (k: number) => { m.visible = k > 0; g.setDrawRange(0, Math.round(k * N) * R * 6) }
    }
    const flat = (color: string) => new T.MeshStandardMaterial({ color, roughness: 0.9, side: T.DoubleSide })
    const paper = [ribbon(flat(CREAM), Z0, Z1, 0), ribbon(flat(BLUE), Z0 + 0.06, Z0 + 0.13, 0.035), ribbon(flat(BLUE), Z1 - 0.13, Z1 - 0.06, 0.035), ribbon(flat(RED), Z1 - 0.32, Z1 - 0.26, 0.035, 0.035)]
    const roll = kit.live(root); { const r = kit.disk(roll, CREAM, 0.16, Z1 - Z0, 0, 0, 0, 0.16, 18); r.rotation.x = Math.PI / 2; r.position.z = -(Z1 - Z0) / 2; for (const s of [-1, 1]) kit.ball(roll, '#c9b88e', 0.1, 0, 0, s * (Z1 - Z0) / 2, 0.1, 0.02); for (let i = 0; i < 5; i++) kit.box(roll, '#e2d3ab', 0.012, 0.03, Z1 - Z0, 0.16, -0.015, 0).position.applyAxisAngle(V(0, 0, 1), i * 1.257) }

    // ---------- the name: one long plant ----------
    // The last A gets its bar first, and its foot runs out to the edge.
    const name = onLand(stage, 'DALARNA', sheet, { at: [CX, CZ - 0.1], wide: 11.3, own: ROUND_D }), all = name.strokes, tail = all.splice(-2, 2); all.push(tail[1], tail[0])
    { const a = tail[0].at(1), w = tail[0].way(1), edge = (X1 + 0.12 - CX) / name.size, c = new T.CubicBezierCurve(new T.Vector2(a.x, a.y), new T.Vector2(a.x + w.x * 0.16, a.y + w.y * 0.16), new T.Vector2(a.x + 0.16, a.y - 0.02), new T.Vector2(edge, a.y + 0.16)); all.push({ letter: 7, long: c.getLength(), at: (k) => c.getPointAt(k), way: (k) => c.getTangentAt(k) }) }
    const line = pen(all, 0.02), HALF = 0.041, side = (s: Stroke, o: number): Stroke => ({ ...s, at: (k) => { const p = s.at(k), w = s.way(k); return p.set(p.x - w.y * o, p.y + w.x * o) } })
    const wet = (o: number, half: number, z: number, c: string) => band(root, all.map((s) => side(s, o)), line.starts, flat(c), { half, z, put: (x, y, z) => name.put(x, y, z) })
    const paint = [wet(HALF, HALF + 0.006, 0.012, GREEN), wet(-HALF, HALF, 0.014, LIGHT), wet(0.004, 0.008, 0.02, CREAM)], far = (t: number) => pace(t, GO, DONE, 0.05) * line.long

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
    const grow = (s: Stroke, i: number, k: number, a: number, kind: number, big: number) => { const p = s.at(k); sprigs.push({ p: name.put(p.x + Math.cos(a) * 0.07, p.y + Math.sin(a) * 0.07, 0.016), at: line.starts[i] + k * s.long, a, kind, big }) }
    // The roses first: on the shoulders of the letters, where there is room.
    all.forEach((s, i) => { let best = 0; for (let k = 0; k <= 1.001; k += 0.02) if (s.at(Math.min(1, k)).y > s.at(best).y + 0.001) best = Math.min(1, k); if (s.at(best).y > 0.4 && s.letter !== 7) grow(s, i, best, Math.PI / 2 + (s.letter % 2 ? 0 : 0.35), 2, s.letter % 2 ? 0.86 : 0.74) })
    all.forEach((s, i) => { for (let d = 0.12, n = 0; d < s.long - 0.03; d += 0.085, n++) for (const e of n % 2 ? [1, -1] : [-1, 1]) { const k = d / s.long, w = s.way(k), p = s.at(k), a = Math.atan2(w.y, w.x) + e * 0.95; if (clear(p.x + Math.cos(a) * 0.2, p.y + Math.sin(a) * 0.2, 0.125)) { grow(s, i, k, a, dice(i, n) > 0.8 ? 1 : dice(i, n) < 0.16 ? 3 : 0, 0.72 + 0.2 * dice(i, n + 9)); break } } })
    const count = [0, 0, 0, 0], garden = SHAPES.map((g, k) => crowd(root, g, Math.max(1, sprigs.filter((s) => s.kind === k).length)))

    // ---------- the brush and the two who drag it ----------
    const brush = kit.live(root), LONG = 1.5; kit.rod(brush, '#c08a4e', [0, 0.3, 0], [0, LONG, 0], 0.028); kit.disk(brush, '#9aa3a8', 0.075, 0.13, 0, 0.24, 0, 0.05, 12); for (const s of [-1, 1]) { kit.ball(brush, '#e6d3a8', 0.055, s * 0.045, 0.2, 0, 0.09, 0.05); kit.cone(brush, s < 0 ? GREEN : LIGHT, 0.06, 0.2, s * 0.045, 0, 0, 10).rotation.x = Math.PI; } brush.children.slice(-4).forEach((m) => { if (m instanceof T.Mesh && m.geometry instanceof T.ConeGeometry) m.position.y = 0.2 })
    const crew = [0, 1].map((i) => { const d = doll(kit, root, ['#26324f', '#f4efe3'][i], { trousers: '#e0b84c', hair: '#8a5a34', hat: '#23232b' }); kit.box(d, i ? '#2f5a3f' : '#b8322c', 0.09, 0.14, 0.02, 0, 0.17, 0.085); d.scale.setScalar(0.95); return { d, arms: [-1, 1].map((s) => limb(kit, d, ['#26324f', '#f4efe3'][i], s)) } })
    const pots = kit.live(root, 12.95, solid(12.95, -8.35), -8.35); for (const [i, c] of [GREEN, LIGHT, RED, BLUE].entries()) { kit.disk(pots, '#8d969c', 0.1, 0.15, (i % 2) * 0.25, 0, Math.floor(i / 2) * 0.24, 0.11); kit.disk(pots, c, 0.095, 0.01, (i % 2) * 0.25, 0.146, Math.floor(i / 2) * 0.24) }

    // ---------- Jonah, dressed like anybody else from Rättvik ----------
    const SEAT = V(12.45, solid(12.45, -9.3), -9.3), jonah = kit.live(root, SEAT.x, SEAT.y + 0.24, SEAT.z), J = 1.5, stone = kit.live(root, SEAT.x, SEAT.y, SEAT.z); kit.ball(stone, '#8d8b84', 0.34, 0, 0.08, 0, 0.2, 0.3); kit.ball(stone, '#7d7b76', 0.2, 0.28, 0.02, 0.12, 0.12)
    const body = doll(kit, jonah, '#26324f', { skirt: '#26324f', hair: '#d9d4c8' }); body.scale.setScalar(J); for (const s of [-1, 1]) { kit.rod(body, '#e0b84c', [s * 0.055, 0.05, 0.08], [s * 0.065, 0.03, 0.25], 0.04); kit.rod(body, '#f4efe3', [s * 0.065, 0.03, 0.25], [s * 0.065, -0.13, 0.27], 0.032); kit.box(body, '#2b2430', 0.06, 0.035, 0.11, s * 0.065, -0.17, 0.29) }
    kit.ball(body, '#d9d4c8', 0.075, 0, 0.375, 0.05, 0.075, 0.05); kit.ball(body, '#e9ab84', 0.02, 0, 0.42, 0.09); const brow = kit.live(body, 0, 0.462, 0.083), brows = [-1, 1].map((s) => { const b = kit.live(brow, s * 0.034, 0, 0); kit.box(b, '#b9b3a4', 0.042, 0.011, 0.014); return b })
    const armL = limb(kit, body, '#26324f', -1), armR = limb(kit, body, '#26324f', 1), hat = kit.live(armR, 0.02, -0.21, 0.06); hat.rotation.x = 1.2; kit.disk(hat, '#23232b', 0.13, 0.018); kit.disk(hat, '#23232b', 0.08, 0.09, 0, 0.01, 0); kit.disk(hat, RED, 0.082, 0.02, 0, 0.02, 0)
    const sweat = [0, 1, 2].map(() => { const g = kit.live(body); kit.ball(g, '#8fd0ee', 0.017, 0, 0, 0, 0.024); return g })
    // The sun as they painted it: with a face, and not a kind one.
    const sun = kit.live(root); { kit.disk(sun, GOLD, 0.42, 0.06, 0, 0, 0, 0.42, 28).rotation.x = Math.PI / 2; for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, r = kit.cone(sun, i % 2 ? RED : GOLD, 0.075, i % 2 ? 0.2 : 0.3, Math.cos(a) * 0.43, Math.sin(a) * 0.43, 0.03, 4); r.rotation.z = a - Math.PI / 2; r.scale.z = 0.35 } for (const s of [-1, 1]) { kit.ball(sun, '#5b3218', 0.035, s * 0.14, 0.07, 0.07); const b = kit.box(sun, '#5b3218', 0.14, 0.025, 0.02, s * 0.14, 0.13, 0.07); b.rotation.z = s * 0.25; kit.ball(sun, '#ee8f3c', 0.06, s * 0.22, -0.06, 0.06, 0.06, 0.015) } kit.tube(sun, '#5b3218', [[-0.12, -0.13, 0.07], [0, -0.17, 0.07], [0.12, -0.13, 0.07]], 0.014); kit.rod(sun, '#e09a22', [0, 0.05, 0.07], [0, -0.06, 0.09], 0.02) }

    // ---------- where the plant leaves the paper ----------
    const root0 = name.put(all[all.length - 1].at(1).x, all[all.length - 1].at(1).y), TOP = V(SEAT.x + 0.02, SEAT.y + 2.0, SEAT.z + 0.02), CUT = V(root0.x + 0.12, SEAT.y + 1.15, SEAT.z - 0.12)
    const low = new T.CatmullRomCurve3([root0, V(root0.x + 0.22, root0.y + 0.08, root0.z), V(root0.x + 0.16, SEAT.y + 0.6, SEAT.z - 0.02), CUT]), high = new T.CatmullRomCurve3([V(), V(-0.02, 0.45, -0.05), V(0.2, 0.95, -0.02), V(TOP.x - CUT.x - 0.2, TOP.y - CUT.y + 0.12, TOP.z - CUT.z), V().subVectors(TOP, CUT)])
    const stalk = (on: T.Object3D, c: T.Curve<T.Vector3>, r: number, flip = false) => { const N = 40, S = 10, g = new T.TubeGeometry(c, N, r, S), n = g.attributes.position.count, hue = new Float32Array(n * 3), a = new T.Color(GREEN), b = new T.Color(LIGHT); for (let i = 0; i < n; i++) { const q = i % (S + 1) < S / 2 !== flip ? a : b; hue.set([q.r, q.g, q.b], i * 3) } g.setAttribute('color', new T.BufferAttribute(hue, 3)); const m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 })); m.userData.keep = true; m.castShadow = true; m.frustumCulled = false; on.add(m); return (k: number) => { m.visible = k > 0; g.setDrawRange(0, Math.round(k * N) * S * 6) } }
    const upper = kit.live(root), stem = stalk(root, low, 0.05), arch = stalk(upper, high, 0.045, true); upper.position.copy(CUT)
    const leaf = (on: T.Object3D, p: T.Vector3, turn: number, size: number) => { const g = kit.live(on); g.position.copy(p); g.rotation.set(0, turn, 0.25); const m = kit.group(g, 0, 0, 0); petal(m, GREEN, LIGHT, 0.62, 0.17, 0); g.userData.size = size; return g }
    const leaves = [leaf(root, low.getPoint(0.45), 2.6, 0.8), leaf(root, low.getPoint(0.72), -0.7, 0.85), leaf(upper, high.getPoint(0.3), 2.8, 1), leaf(upper, high.getPoint(0.5), 0.9, 1.1), leaf(upper, high.getPoint(0.66), -2.4, 1), leaf(upper, high.getPoint(0.8), -0.6, 1.15), leaf(upper, high.getPoint(0.85), 1.4, 1)]
    // A flower like a bell, wide enough for a head.
    const bell = kit.live(root); kit.lathe(bell, RED, [[0.05, 0.36], [0.17, 0.31], [0.22, 0.18], [0.27, 0.06], [0.42, -0.04]], 0, 0, 0, 22); kit.lathe(bell, '#a93318', [[0.41, -0.045], [0.26, 0.05], [0.21, 0.17], [0.15, 0.29], [0, 0.31]], 0, 0, 0, 22); for (let i = 0; i < 8; i++) { const h = kit.group(bell, 0, 0, 0); h.rotation.y = (i / 8) * Math.PI * 2; kit.tube(h, i % 2 ? GOLD : CREAM, [[0.1, 0.35, 0], [0.19, 0.29, 0], [0.235, 0.18, 0], [0.285, 0.06, 0], [0.42, -0.03, 0]], 0.016); kit.ball(h, i % 2 ? BLUE : GOLD, 0.05, 0.42, -0.035, 0, 0.022, 0.07) } kit.ball(bell, GREEN, 0.1, 0, 0.37, 0, 0.05); kit.rod(bell, GREEN, [0, 0.38, 0], [0.02, 0.5, 0], 0.03)
    const worm = Array.from({ length: 7 }, (_, i) => { const g = kit.live(root); kit.ball(g, i % 2 ? '#e79a8c' : '#f0b3a2', i ? 0.062 - i * 0.003 : 0.075, 0, 0, 0); if (!i) for (const s of [-1, 1]) { kit.ball(g, '#ffffff', 0.026, s * 0.035, 0.035, 0.055); kit.ball(g, '#241d2b', 0.013, s * 0.035, 0.037, 0.077) } return g })

    const p = V(), w = V(), u = V(), q = new T.Quaternion(), UP = V(0, 1, 0), HOMES = [V(10.75, 0, -7.95), V(10.25, 0, -7.9)], last = root0.clone()
    /** Where somebody is who walks along the line, also before and after it. */
    const spot = (d: number, i: number, out = V()) => {
      const back = V(X0 - 0.5, 0, CZ + 0.5 + i * 0.4)
      if (d < 0) { line.at(0, w); name.put(w.x, w.y, 0, out).lerp(back, Math.min(1, -d / 0.9)) } else if (d <= line.long) { line.at(d, w); return name.put(w.x, w.y, 0, out) } else out.lerpVectors(last, HOMES[i], Math.min(1, (d - line.long) / 0.95))
      return out.setY(out.x > X0 && out.x < X1 && out.z > Z0 && out.z < Z1 ? sheet(out.x, out.z) : solid(out.x, out.z))
    }
    const tip = (t: number) => spot(far(t), 0), mid: [number, number, number] = [5.4, 0.5, -9.4], B = 60 / 176
    const WALTZ = ['74:1 78:1 81:1', '79:1 78:.5 76:.5 74:1', '76:1 79:1 83:1', '81:2 r:1', '83:1 81:.5 79:.5 78:1', '79:1 76:1 71:1', '74:.5 76:.5 78:1 76:1', '74:2 r:1'], BASS = [50, 43, 45, 50, 43, 40, 45, 50]
    return {
      seconds: END,
      cues: [
        ...beat(0.25, 0.42, 3, () => sound.hiss({ from: 700, to: 350, dur: 0.25, vol: 0.07 })), [0.5, () => sound.glide(190, 120, { dur: 0.5, type: 'sawtooth', vol: 0.03 })], [ROLL, () => sound.hiss({ from: 500, to: 1500, dur: LAID - ROLL, vol: 0.09 })],
        // A waltz, made up for this, and a swish of the brush for every stroke.
        ...beat(GO, B * 3, 9, (i) => { if (i < 8) sound.tune(WALTZ[i], { bpm: 176, voice: 'brass', vol: 0.05 }); sound.note(BASS[i % 8], { voice: 'organ', dur: B * 2.8, vol: 0.05 }) }), ...beat(GO + B, B, 25, (i) => i % 3 !== 2 && sound.note([57, 62][i % 2], { voice: 'wood', dur: 0.08, vol: 0.07 })),
        ...line.starts.map((s): Cue => { let t = GO; while (far(t) < s && t < DONE) t += 0.03; return [t, () => sound.hiss({ from: 2600, to: 900, dur: 0.35, vol: 0.07 })] }),
        ...sprigs.filter((s) => s.kind === 2).map((s, i): Cue => { let t = GO; while (far(t) < s.at && t < DONE) t += 0.03; return [t + 0.3, () => sound.note([86, 90, 93, 95, 98][i % 5], { voice: 'glass', dur: 0.6, vol: 0.05 })] }),
        [DONE, () => { sound.glide(180, 620, { dur: 1.1, vol: 0.06 }); sound.tune('74:.5 78:.5 81:.5 86:.5 90:1.5', { bpm: 250, voice: 'glass', vol: 0.07 }) }], [SHADE - 0.1, () => sound.glide(260, 170, { dur: 0.6, type: 'triangle', vol: 0.08 })],
        ...beat(WORM + 0.1, 0.24, 5, (i) => sound.note(52 + i * 2, { voice: 'wood', dur: 0.1, vol: 0.1 })), ...beat(WORM + 1.35, 0.16, 6, () => { sound.hiss({ from: 3200, to: 1400, dur: 0.06, vol: 0.13 }); sparks.burst(CUT, { n: 4, colors: [LIGHT, GREEN], up: 0.6, speed: 0.6, size: 0.035 }) }),
        [BITE, () => { sound.note(43, { voice: 'wood', dur: 0.15, vol: 0.3 }); sound.glide(700, 160, { dur: HAT - BITE, vol: 0.07 }) }], [HAT, () => { sound.note(38, { voice: 'wood', dur: 0.3, vol: 0.3 }); sparks.burst(TOP.clone().setY(SEAT.y + 1.2), { n: 18, colors: [RED, GOLD, CREAM], up: 1 }) }],
        [HAT + 0.75, () => { perform('paint', 'horse', 'midsummer', 'toilet'); sound.tune('74:.5 78:.5 81:.5 86:2', { bpm: 230, voice: 'brass', vol: 0.08 }) }], chord(sound, HAT + 0.75, [38, 50, 57, 62, 66, 69], { dur: 2.2 }),
      ],
      shots: [
        { at: 0, turn: -4, pitch: 14, near: 0.12, target: [SEAT.x, SEAT.y + 1.0, SEAT.z] }, { at: ROLL + 0.2, turn: -4, pitch: 17, near: 0.13, target: [SEAT.x - 0.2, SEAT.y + 0.95, SEAT.z] }, { at: LAID - 0.1, turn: -10, pitch: 34, near: 0.24, target: [0.6, 0.8, -9.8] },
        ...follow(tip, GO + 0.6, 5.6, (t): Omit<Shot, 'at' | 'target'> & { off?: [number, number, number] } => ({ turn: -10, pitch: lerp(32, 38, part(t, 3.4, 5.6)), near: lerp(0.15, 0.23, part(t, 3.4, 5.6)), off: [0.5, 0.2, 0.2] })),
        { at: 8, turn: -9, pitch: 48, near: 0.4, target: mid }, { at: DONE - 1.4, turn: -9, pitch: 49, near: 0.42, target: mid }, { at: DONE + 0.4, turn: -4, pitch: 15, near: 0.14, target: [SEAT.x - 0.2, SEAT.y + 1.05, SEAT.z] }, { at: HAT - 0.2, turn: 2, pitch: 13, near: 0.125, target: [SEAT.x - 0.15, SEAT.y + 1.1, SEAT.z] }, { at: HAT + 0.75, turn: 2, pitch: 13, near: 0.12, target: [SEAT.x - 0.1, SEAT.y + 1.0, SEAT.z] },
        { at: HAT + 2.1, turn: -9, pitch: 47, near: 0.43, target: [6, 0.5, -9.4] }, { at: END, turn: -9, pitch: 46, near: 0.45, target: [6, 0.5, -9.4] },
      ],
      light: (t) => ({ night: 0, sky: ['#6fb4de', '#fff0c4'], sun: '#ffe08a', much: 0.65 * hold(t, 0, 0.8, END - 1, END) }),
      play(t) {
        const laid = ramp(t, ROLL, LAID), rx = lerp(X1, X0, laid); paper.forEach((f) => f(laid)); roll.visible = laid < 1; roll.position.set(rx, sheet(rx, CZ) + 0.14, (Z0 + Z1) / 2); roll.rotation.z = (X1 - rx) / 0.16; roll.scale.set(1.5 - 0.8 * laid, 1.5 - 0.8 * laid, 1)
        // The painters push the roll, then take the brush and walk in front of it: the paint comes behind them.
        const d = far(t); paint.forEach((b) => b.shown(d)); spot(d, 0, p); const lift = line.down(d) ? 0 : 0.12, out = ramp(t, DONE, DONE + 0.9)
        crew.forEach(({ d: man, arms }, i) => {
          const rolling = t < LAID ? 1 - ramp(t, LAID - 0.45, LAID) : 0, lead = d + 0.27 + i * 0.17 + out * 1.2, at = spot(t < GO ? -0.9 + 0.9 * ramp(t, LAID - 0.45, LAID) + (0.27 + i * 0.17) * ramp(t, LAID - 0.45, LAID) : lead, i), next = spot(lead + 0.05, i, w).clone(), push = V(rx + 0.42, 0, CZ + (i ? 0.75 : -0.75)); push.y = sheet(push.x, push.z)
          let turn = Math.atan2(next.x - at.x, next.z - at.z); if (out > 0.98) turn = 0.9; at.lerp(push, rolling); man.position.copy(at); man.position.y += 0.05 * Math.abs(Math.sin(t * 13 + i)) * (out < 1 ? 1 : 0) + 0.14 * Math.abs(Math.sin(t * 8 + i)) * hold(t, HAT + 0.7, HAT + 0.9, END - 0.4, END); man.rotation.y = rolling > 0.5 ? -Math.PI / 2 : turn
          arms.forEach((a, k) => { a.rotation.x = rolling > 0.5 ? -1.35 + 0.25 * Math.sin(t * 14 + k * 3) : out < 1 ? (k ? -2.0 : -0.5 + 0.4 * Math.sin(t * 13)) : i === 0 && k ? -1.2 : -2.5 * hold(t, HAT + 0.7, HAT + 0.9, END - 0.4, END); a.rotation.z = rolling > 0.5 || out === 1 ? 0 : k ? 0.1 : -0.1 })
        })
        // Over their shoulders, and when the work is done upright in the hand of the first.
        brush.visible = t > LAID - 0.3; const grip = crew[1].d.position.clone().setY(crew[1].d.position.y + 0.44); u.subVectors(grip, p).normalize(); const rest = crew[0].d.position.clone().add(V(0.2, 0.04, 0.2)); p.y += lift; brush.position.copy(p).lerp(rest, out); u.lerp(UP, out).normalize(); brush.quaternion.setFromUnitVectors(UP, u); brush.scale.setScalar(pop(part(t, LAID - 0.3, LAID)) || 0.01)
        count.fill(0); for (const s of sprigs) { const k = part(d - s.at, 0.1, 0.75); garden[s.kind].put(count[s.kind]++, s.p, q.setFromAxisAngle(UP, s.a + 0.05 * Math.sin(t * 2.4 + s.at) + (1 - k) * 1.2), k > 0 ? 1.22 * s.big * pop(k) : 0) } garden.forEach((g) => g.send())

        // Up, over, and out come the leaves.
        const up = part(t, DONE, DONE + 0.45), over = part(t, DONE + 0.4, DONE + 0.95), fall = ramp(t, BITE, BITE + 0.5), sway = 0.02 * Math.sin(t * 2.2); stem(up); arch(over); upper.rotation.set(-2.2 * fall + 0.12 * Math.sin((t - BITE) * 11) * Math.exp(-Math.max(0, t - BITE) * 2.5) * (t > BITE ? 1 : 0), 0, sway)
        leaves.forEach((l, i) => { const k = pop(part(t, DONE + 0.3 + i * 0.09, DONE + 0.7 + i * 0.09)); l.visible = k > 0.01; l.scale.setScalar(Math.max(0.01, k * l.userData.size)); l.rotation.z = 0.25 + 0.08 * Math.sin(t * 2.6 + i) - 0.6 * fall })
        const open = pop(part(t, DONE + 0.9, SHADE)), drop = part(t, BITE + 0.05, HAT), sits = SEAT.y + 0.24 + (0.44 + 0.1 * ramp(t, HAT + 0.4, HAT + 0.65)) * J; bell.visible = open > 0.01; bell.scale.set(Math.max(0.01, open), Math.max(0.01, open) * (1 - 0.35 * Math.exp(-Math.max(0, t - HAT) * 7) * (t > HAT ? 1 : 0)), Math.max(0.01, open)); high.getPoint(1, p); upper.updateMatrix(); if (drop <= 0) { bell.position.copy(p.applyMatrix4(upper.matrix)); bell.position.y -= 0.46 } else bell.position.set(SEAT.x, lerp(TOP.y - 0.46, sits, drop * drop), lerp(TOP.z, SEAT.z, drop)); bell.rotation.set(0, 0, drop > 0 ? 0.1 * drop + 0.12 * Math.sin((t - HAT) * 12) * Math.exp(-Math.max(0, t - HAT) * 4) * (t > HAT ? 1 : 0) : sway * 2)
        // Cross, content, worried, and in the end he has a hat.
        const calm = hold(t, SHADE - 0.2, SHADE + 0.1, BITE - 0.6, BITE - 0.4) + ramp(t, HAT + 0.35, HAT + 0.6), fan = 1 - ramp(t, SHADE - 0.3, SHADE); brows.forEach((b, i) => { b.rotation.z = (i ? 1 : -1) * lerp(0.5, -0.3, calm); b.position.y = 0.008 * calm })
        body.rotation.set(-0.05 * calm, lerp(0.05 * Math.sin(t * 3), 0, calm) - 0.3 * hold(t, WORM + 0.8, WORM + 1.2, BITE - 0.1, BITE), 0); body.scale.y = J * (1 - 0.14 * Math.exp(-Math.max(0, t - HAT) * 6) * (t > HAT ? 1 : 0)); armR.rotation.x = lerp(-0.7, -1.75 + 0.3 * Math.sin(t * 15), fan); armR.rotation.z = lerp(0.1, 0.55, fan); armL.rotation.x = -0.75 - 1.6 * hold(t, HAT + 0.35, HAT + 0.6, HAT + 1.3, HAT + 1.6); hat.visible = true
        sweat.forEach((s, i) => { const k = (t * 1.1 + i / 3) % 1; s.visible = fan > 0.5; s.position.set((i - 1) * 0.095, 0.47 - 0.2 * k * k, 0.075); s.scale.setScalar(0.4 + 0.8 * hop(k, 0, 1) + 0.001) })
        // The sun has a good look at him, and is not amused about the plant.
        sun.position.set(SEAT.x + 1.15, SEAT.y + 1.95 + 0.04 * Math.sin(t * 2), SEAT.z - 0.9); sun.rotation.set(0.05, -0.2, 0.12 * Math.sin(t * 1.4)); const hot = pop(part(t, 0, 0.5)) * (1 - ramp(t, END - 0.4, END)); sun.scale.setScalar(Math.max(0.01, hot * (1 + 0.04 * Math.sin(t * 9))))
        // The worm goes up in little arches, eats, and is the only one who has had lunch.
        const on = t > WORM && t < END, climb = part(t, WORM, WORM + 1.25), eats = t > WORM + 1.25 && t < BITE
        worm.forEach((g, i) => { g.visible = on; const k = Math.max(0.02, 0.97 * climb - i * 0.06 * (1 - 0.35 * Math.max(0, Math.sin(t * 13)) * (climb < 1 ? 1 : 0))); low.getPointAt(k, p); g.position.copy(p).add(V(0.02, 0, 0.1 + (climb < 1 ? 0.07 * Math.max(0, Math.sin(t * 13)) * Math.sin((i / 6) * Math.PI) : 0))); if (!i) { g.position.y += eats ? 0.03 * Math.sin(t * 39) : 0; g.rotation.set(eats ? -0.3 : t > BITE ? 0.1 : -0.5, t > BITE ? 0.5 : 0.1, 0) } g.scale.setScalar(Math.max(0.01, (i ? 1 + 0.35 * ramp(t, WORM + 1.4, BITE) * (i < 4 ? 1 : 0) : 1) * pop(part(t, WORM, WORM + 0.25)))) })
      },
    }
  },
})
