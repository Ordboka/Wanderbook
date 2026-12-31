import * as T from 'three'
import { defineScene } from '@/core/types'
import { TAU, dice, hold, hop, lerp, part, pop, ramp, smooth } from '@/engine/ease'
import { map } from '@/engine/geo'
import type { P2 } from '@/engine/kit'
import * as vehicles from '@/locations/norway/vehicles'
import { stream, terrain } from '../ground'
import { flyingHill, jumper } from '../models'
import { doll, limb, show, trail } from '../parts'
import place from './location'
import { church as churchModel, crownMark, mineTrain, mint as mintModel, ox as oxModel, press } from './models'
import { PROFILE, WALL, face } from './mountain'

type Cue = [number, () => void]
const R = 12, at = map({ center: [59.6672, 9.6475], perKm: 11, near: 0.6, far: 0.24 })
/** The Numedalslågen comes from the north, and falls in the middle of town. */
const river = stream([[-7.4, -9.6], [-5.6, -7], ...([59.6709, 9.6413, 59.6688, 9.6447, 59.6673, 9.6505, 59.6661, 9.6527, 59.6645, 9.6534, 59.6626, 9.6526].reduce<P2[]>((a, v, i, all) => (i % 2 ? [...a, at(all[i - 1], v)] : a), [])), [3.5, 8], [4.1, 11.6]])
const FALLS: P2 = [1.75, -0.2], FLOW: P2 = [0.8, 0.6], LIFT = 0.45, HIGH = 0.62 // how far the lower town lies above the rim, and how far the river falls
/** Before or after the falls, and how far the drop is spread out: near the river it is sudden, in the streets nobody notices. */
const drop = (x: number, z: number, off: number) => { const q = (x - FALLS[0]) * FLOW[0] + (z - FALLS[1]) * FLOW[1], w = 0.22 + 1.5 * Math.max(0, off - 0.75); return LIFT + HIGH * (1 - ramp(q, -w, w)) }
/** In the mountain's own direction: along the cut, and out from it. */
const own = (x: number, z: number): P2 => { const a = x - WALL.x, b = z - WALL.z, c = Math.cos(WALL.turn), s = Math.sin(WALL.turn); return [a * c - b * s, a * s + b * c] }
const FLAT: [x: number, z: number, r: number][] = [[-0.95, 2.15, 1.75], [0.8, 1, 0.55], [-3.2, -8.2, 0.5]]
function height(x: number, z: number) {
  const off = river.off(x, z), [u, v] = own(x, z), d = Math.hypot(x, z)
  let y = drop(x, z, off); for (const [a, b, r] of FLAT) y = lerp(drop(a, b, 2.5), y, ramp(Math.hypot(x - a, z - b), r, r + 0.7))
  y = lerp(LIFT + HIGH, y, Math.max(ramp(Math.abs(u), 5.7, 6.8), ramp(v, 0.9, 2.6)))
  y += 1.5 * ramp(d, 8, 11.5) * (0.6 + 0.4 * Math.sin(x * 0.9 + z * 0.6)) * ramp(off, 1, 3.5) * (z < 2 ? 1 : ramp(x, 5, 9) * 0.6)
  if (v < -0.75) { let top = 0; for (let i = 1; i < PROFILE.length; i++) { const [a, h] = PROFILE[i - 1], [b, k] = PROFILE[i]; if (u >= a && u <= b) top = lerp(h, k, (u - a) / (b - a)) } if (u < PROFILE[0][0]) top = PROFILE[0][1] * (1 - ramp(PROFILE[0][0] - u, 0, 1.6)); const e = PROFILE[PROFILE.length - 1]; if (u > e[0]) top = e[1] * (1 - ramp(u - e[0], 0, 1.3)); y = Math.max(y, LIFT + HIGH + (top - 0.12) * (1 - 0.72 * ramp(-v, 1.2, 5.5)) + 0.16 * Math.sin(u * 2.3) * Math.sin(v * 2)) }
  return y - 0.42 * (1 - ramp(off, 0.42, 0.68))
}

export default defineScene(place, {
  // From the south-east: the river and the falls in front, the old town with the big church on the far bank, and behind it the mountain, cut open.
  view: { yaw: 40, pitch: 33, distance: 29.5, target: [-1.1, 0.8, 0.8], portrait: { yaw: 40, pitch: 40, distance: 43, target: [-1.2, 0.4, 0.8] } },
  outside: {},
  sky: { day: ['#6ab0dc', '#eaf3ee'] },
  air: ['river', 'birds', 'leaves', 'church'],
  nearby: { mine: 'pickaxe', mint: 'coins', church: 'organ', ruud: 'skijump', fire: 'fire', ox: 'cows' },
  build({ kit, root, sound, sparks, secret, act, every, locate, night }) {
    const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z), blue = kit.water('#3a7f9f', '#a5d8dd')
    kit.island(root, { r: R, top: '#7fae5e', soil: '#7a5a44', rock: '#6f7178' })
    terrain(kit, root, R, height, (y, steep, k, x, z) => { const off = river.off(x, z), [u, v] = own(x, z); if (off < 0.7) return k > 0.5 ? '#8b8f90' : '#7d8182'; if (steep > 2.2) return k > 0.5 ? '#80858c' : '#8f9396'; if (v < -0.75 && Math.abs(u) < 5.2) return y > 4.4 ? (k > 0.5 ? '#9aa07a' : '#8b9668') : k > 0.6 ? '#4f8450' : '#568a50'; return k > 0.66 ? '#93c06c' : k > 0.3 ? '#8ab963' : '#82b05e' })
    locate(at.spot((x, z) => height(x, z)))

    // ---------- the river ----------
    const n = 90, wet = (from: number, to: number, y: number) => { const pts = Array.from({ length: 24 }, (_, i): P2 => { const v = river.curve.getPointAt(lerp(from, to, i / 23)); return [v.x, v.z] }); kit.path(root, blue, pts, 1.12, { y }) }
    let kf = 0; { let best = 9; for (let i = 0; i <= n * 4; i++) { const v = river.curve.getPointAt(i / (n * 4)), d = Math.hypot(v.x - FALLS[0], v.z - FALLS[1]); if (d < best) { best = d; kf = i / (n * 4) } } }
    wet(0, kf + 0.004, LIFT + HIGH - 0.16); wet(kf - 0.004, 0.999, LIFT - 0.14)
    const falls = kit.live(root, FALLS[0], LIFT, FALLS[1]); falls.rotation.y = Math.atan2(FLOW[0], FLOW[1])
    for (let i = 0; i < 9; i++) { const x = (i - 4) * 0.13, h = 0.62; const f = kit.box(falls, kit.lit(i % 2 ? '#e4f4f7' : '#c8e8ef'), 0.12, h, 0.07, x, -0.15, 0.04 + 0.05 * dice(i, 2)); f.rotation.x = 0.16 }
    for (let i = 0; i < 12; i++) kit.ball(falls, i % 2 ? '#70757a' : '#83888a', 0.12 + 0.1 * dice(i, 1), (dice(i, 2) - 0.5) * 1.3, -0.12 + (i % 3 === 0 ? 0.35 : 0), i % 3 === 0 ? -0.05 : 0.3 + 0.35 * dice(i, 3), 0.11); for (let i = 0; i < 7; i++) kit.ball(falls, kit.lit('#f4fbfc'), 0.12, (i - 3) * 0.16, -0.12, 0.24 + 0.08 * (i % 2), 0.06)

    // ---------- bridges, streets, railway ----------
    const span = (a: P2, b: P2, wide: number, color: string, rail: string, arch = 0.05) => {
      const y0 = height(...a), y1 = height(...b), long = Math.hypot(b[0] - a[0], b[1] - a[1]), g = kit.group(root, (a[0] + b[0]) / 2, (y0 + y1) / 2 + arch, (a[1] + b[1]) / 2); g.rotation.set(0, -Math.atan2(b[1] - a[1], b[0] - a[0]), Math.atan2(y1 - y0, long), 'YXZ')
      kit.box(g, color, long + 0.1, 0.07, wide, 0, -0.03, 0); kit.box(g, '#6b6f78', long, 0.012, wide * 0.7, 0, 0.04, 0); for (const s of [-1, 1]) { kit.box(g, rail, long, 0.025, 0.025, 0, 0.18, (s * wide) / 2); for (let i = 0; i <= 8; i++) kit.box(g, rail, 0.02, 0.17, 0.02, (i / 8 - 0.5) * long, 0.02, (s * wide) / 2) } for (const x of [-0.22, 0.22]) kit.box(g, '#a9a59b', 0.12, 0.75, wide * 0.8, x * long, -0.76, 0)
      return g
    }
    // The New Bridge crosses just above the falls.
    const nb = span([0.72, -0.24], [2.05, -1.3], 0.5, '#d8d2c4', '#3a4660'); span([2.55, 5.75], [4.3, 5.45], 0.42, '#c9b89a', '#7a5a3a'); span([-5.0, -4.3], [-3.6, -5.5], 0.3, '#8d929c', '#8d929c')
    const road = (pts: P2[], w: number, c = '#b9b4a8') => trail(kit, root, c, pts.flatMap((p, i) => (i ? [0.33, 0.66, 1].map((k): P2 => [lerp(pts[i - 1][0], p[0], k), lerp(pts[i - 1][1], p[1], k)]) : [p])), w, height, 0.03)
    road([[0.75, -0.22], [0.1, 0.5], [-0.9, 0.55], [-2.6, 0.3], [-3.9, 1.2]], 0.34); road([[0.1, 0.5], [0.95, 1.9], [1.7, 3.6], [2.55, 5.75]], 0.32); road([[-0.9, 0.55], [-2.8, 2.1], [-2.6, 4.2], [-0.6, 5.2], [2, 5.4]], 0.3); road([[-0.6, 5.2], [-0.9, 8], [0.2, 11]], 0.32)
    road([[2.05, -1.3], [3.5, -1.2], [4.7, 0.6], [5, 3], [4.3, 5.45]], 0.34); road([[3.5, -1.2], [4.8, -3.6], [6.4, -7.2]], 0.32); road([[4.3, 5.45], [6.6, 6.4], [9.6, 6.4]], 0.32)
    const line: P2[] = [[2.2, -11.7], [1.7, -8], [1.7, -5.4], [2.9, -3.3], [5.2, -2.4], [6.6, 0.6], [6.8, 3.4], [8.8, 5], [11.4, 5.2]]; trail(kit, root, '#5d5148', line, 0.2, height, 0.05)
    kit.box(root, '#d9c08a', 0.95, 0.36, 0.42, 4.1, height(4.1, -2.25), -2.2).rotation.y = -0.2; { const g = kit.group(root, 4.1, height(4.1, -2.25) + 0.36, -2.2); g.rotation.y = -0.2; for (const s of [-1, 1]) kit.box(g, '#6a4a42', 1.05, 0.05, 0.34, 0, 0.05, s * 0.12).rotation.x = s * 0.6 }
    // The square in front of the church, as level as everything else that is for show.
    kit.disk(root, '#cfc8b8', 1.5, 0.04, -0.75, drop(-0.95, 2.15, 2.5) - 0.01, 2.2, 1.5, 28)

    // ---------- the town ----------
    const taken: [number, number, number][] = [[-0.95, 2.2, 1.72], [0.8, 0.98, 0.62], [4.1, -2.2, 0.75], [1.2, 0.35, 0.4], [-3.2, -8.2, 2.6], [1.2, 2.75, 0.35], [4.65, 4.8, 0.3]], ways = [[[0.75, -0.22], [0.1, 0.5], [-0.9, 0.55], [-2.6, 0.3], [-3.9, 1.2]], [[0.1, 0.5], [0.95, 1.9], [1.7, 3.6], [2.55, 5.75]], [[-0.9, 0.55], [-2.8, 2.1], [-2.6, 4.2], [-0.6, 5.2], [2, 5.4]], [[-0.6, 5.2], [-0.9, 8], [0.2, 11]], [[2.05, -1.3], [3.5, -1.2], [4.7, 0.6], [5, 3], [4.3, 5.45]], [[3.5, -1.2], [4.8, -3.6], [6.4, -7.2]], [[4.3, 5.45], [6.6, 6.4], [9.6, 6.4]], /* the railway bends between its points */ new T.CatmullRomCurve3(line.map(([x, z]) => V(x, 0, z))).getPoints(60).map((p): P2 => [p.x, p.z])] as P2[][]
    const away = (x: number, z: number) => { let best = 99, dir = 0; for (const w of ways) for (let i = 1; i < w.length; i++) { const [a, b] = w[i - 1], [c, d] = w[i], l = (c - a) ** 2 + (d - b) ** 2, k = Math.min(1, Math.max(0, ((x - a) * (c - a) + (z - b) * (d - b)) / l)), q = Math.hypot(x - lerp(a, c, k), z - lerp(b, d, k)); if (q < best) { best = q; dir = Math.atan2(lerp(a, c, k) - x, lerp(b, d, k) - z) } } return [best, dir] as const }
    const free = (x: number, z: number, r: number) => { const [u, v] = own(x, z); return taken.every(([a, b, c]) => Math.hypot(x - a, z - b) > c + r) && river.off(x, z) > 0.85 + r && Math.hypot(x, z) < R - 0.6 - r && (v > 2.3 || Math.abs(u) > 5.6) }
    const PAINT = ['#f3ead8', '#d9a95a', '#b9583f', '#e8d6a8', '#f6f3ea', '#8fa58a', '#c98a5a', '#a8483a']
    for (let i = 0; i < 1500; i++) {
      const x = (dice(i, 11) * 2 - 1) * 8.4, z = (dice(i, 12) * 2 - 1) * 9.4, [d, dir] = away(x, z), west = river.off(x, z) < 99 && x < 1.5 + z * 0.3, big = !west && dice(i, 13) > 0.72 && Math.hypot(x - 3.5, z) < 3.4; if (d < 0.42 || d > (Math.hypot(x, z) < 4.5 ? 1.15 : 0.62) || !free(x, z, big ? 0.36 : 0.26) || away(x, z)[0] < (big ? 0.55 : 0.42)) continue
      const y = height(x, z) - 0.05; taken.push([x, z, big ? 0.42 : 0.31])
      if (big) kit.block(root, ['#e6dccb', '#c9b9a0', '#d6d9da'][i % 3], 0.72, 0.62 + 0.3 * dice(i, 14), 0.56, x, z, { y, turn: dir }); else kit.house(root, PAINT[Math.floor(dice(i, 15) * 8)], x, z, { w: 0.4, d: 0.52, h: west ? 0.38 : 0.32, y, turn: dir, roof: ['#8a4c3a', '#5a4a4a', '#9a5a42', '#59626b'][i % 4], chimney: i % 2 > 0 })
    }
    for (let i = 0; i < 1700; i++) {
      const x = (dice(i, 1) * 2 - 1) * R, z = (dice(i, 2) * 2 - 1) * R, d = Math.hypot(x, z), [u, v] = own(x, z); if (d > R - 0.35 || river.off(x, z) < 0.95 || away(x, z)[0] < 0.4 || taken.some(([a, b, c]) => Math.hypot(x - a, z - b) < c + 0.12) || (v > -1.15 && v < 2.6 && Math.abs(u) < 5.8)) continue
      const up = v < -1 && Math.abs(u) < 5, y = height(x, z), wood = up ? y < 4.6 : d > 7.4 || dice(i, 3) > 0.86; if (!wood || (up && dice(i, 4) > 0.75)) continue
      taken.push([x, z, 0.1]); if (dice(i, 5) > 0.28) kit.spruce(root, x, z, 0.45 + 0.35 * dice(i, 6), y - 0.04, { color: i % 2 ? '#37704a' : '#2f6344' }); else kit.tree(root, x, z, 0.45 + 0.2 * dice(i, 6), y - 0.04, ['#7db356', '#8fbf5e', '#6ca04e'][i % 3])
    }

    // ---------- the mountain ----------
    const hill = kit.group(root, WALL.x, LIFT + HIGH, WALL.z); hill.rotation.y = WALL.turn; const stage = kit.live(root); stage.position.copy(hill.position); stage.rotation.y = WALL.turn; face(kit, hill); const rock = '#7d8288'
    // The train that carries visitors in.
    const wagons = mineTrain(kit, stage), hall = kit.live(stage, -2.65, 0.14, -0.3), candles = kit.live(hall, 0, 0.29, 0.05), lampAt = [3.6, 2.4, 1.2].map((x) => kit.halo(stage, '#ffc873', 1.1, x, 0.92, -0.3, { always: true, strength: 0.4 }))
    void lampAt; for (const x of [3.6, 2.4, 1.2]) kit.ball(stage, kit.lit('#ffe2a0'), 0.035, x, 0.95, -0.35); kit.box(hill, '#4a3f3a', 5.2, 0.025, 0.03, 3.4, 0.13, -0.42); kit.box(hill, '#4a3f3a', 5.2, 0.025, 0.03, 3.4, 0.13, -0.66); for (let i = 0; i < 9; i++) kit.box(hill, '#6b5240', 0.08, 0.02, 0.4, 0.4 + i * 0.6, 0.115, -0.54)
    kit.box(hill, '#8a7a5a', 1.6, 0.14, 0.7, 5.25, -0.02, -0.54)
    kit.box(hall, '#6b4630', 1.3, 0.03, 0.3, 0, 0.26, 0.05); for (const x of [-0.55, 0, 0.55]) kit.box(hall, '#6b4630', 0.04, 0.26, 0.2, x, 0, 0.05); const diners = Array.from({ length: 5 }, (_, i) => { const d = doll(kit, hall, ['#c8372d', '#2f6fb0', '#e9b23b', '#5b7a4a', '#8a4a7a'][i], { hair: i % 2 ? '#d9b05a' : '#5a3f2a' }); d.position.set(-0.56 + i * 0.28, 0.07, -0.17); d.scale.setScalar(0.85); return d }); for (let i = 0; i < 4; i++) { kit.disk(candles, '#f4f1ea', 0.014, 0.09, -0.45 + i * 0.3, 0, 0); kit.ball(candles, kit.lit('#ffd87a'), 0.02, -0.45 + i * 0.3, 0.11, 0, 0.03) } kit.halo(candles, '#ffb85c', 2, 0, 0.3, 0.2, { always: true, strength: 0.65 })
    const ride = (d: number) => wagons.g.forEach((w, i) => { w.position.set(4.7 - d + i * 0.5, 0.155, -0.54); w.visible = w.position.x < 7.3 })
    act('mine', wagons.g[0], {
      seconds: 10,
      cues: [[0.2, () => { sound.note(76, { dur: 0.4, vol: 0.13 }); sound.note(76, { dur: 0.5, vol: 0.13, delay: 0.22 }) }], ...Array.from({ length: 17 }, (_, i): Cue => [0.9 + i * 0.27, () => { sound.note(i % 2 ? 36 : 38, { voice: 'wood', dur: 0.1, vol: 0.2 }); sound.hiss({ from: 260, to: 180, dur: 0.16, vol: 0.1 }) }]), [5.6, () => sound.tune('60:1 64:1 67:1 72:2 71:1 72:3', { bpm: 230, voice: 'brass', vol: 0.07 })], [6.4, () => sparks.burst(stage.localToWorld(V(-2.65, 1, -0.3)), { n: 26, colors: ['#ffd87a', '#ffffff', '#c8d4e4'], up: 0.5, speed: 0.7 })], ...Array.from({ length: 8 }, (_, i): Cue => [8 + i * 0.22, () => sound.note(38, { voice: 'wood', dur: 0.08, vol: 0.12 })])],
      play(t) { const go = t < 7.4 ? 3.75 * smooth(part(t, 0.7, 5.5)) : 3.75 * (1 - smooth(part(t, 7.4, 9.9))); ride(go); const party = hold(t, 5.4, 6, 7.6, 8.6); show(candles, 0.8 + 0.4 * party); diners.forEach((d, i) => { d.position.y = 0.07 + 0.13 * party * Math.abs(Math.sin(t * 8 + i)); d.rotation.z = 0.12 * party * Math.sin(t * 8 + i) }); wagons.crew.forEach((c, i) => (c.rotation.z = 0.12 * Math.sin(t * 13 + i) * hold(t, 0.7, 1.2, 5, 5.5))) },
      focus: 0.27, look: [-3, 0.7, 0], photo: 6.3,
    })
    // The two poles that never agree.
    const shaft = kit.live(stage, 0, 0, -0.5), poles = [-1, 1].map((s) => { const g = kit.live(shaft, s * 0.17, 0, 0); kit.box(g, '#a5774a', 0.055, 3.5, 0.055, 0, 0.4, -0.06); for (let i = 0; i < 8; i++) { kit.box(g, '#c99a62', 0.17, 0.03, 0.17, 0, 0.32 + i * 0.44, 0.03); kit.rod(g, '#33394a', [0, 0.62 + i * 0.44, -0.02], [0, 0.62 + i * 0.44, 0.06], 0.012) } return g }), S = 0.44, HALF = 0.95, miners = ['#5b4a3a', '#3b4660', '#6a4a3a', '#4f6b52'].map((c) => { const d = doll(kit, shaft, c, { hat: '#3a3530' }); d.scale.setScalar(0.68); kit.ball(d, kit.lit('#ffd87a'), 0.03, 0, 0.53, 0.1); return d })
    const wheel = kit.live(shaft, 0, 3.72, -0.02); kit.ring(wheel, '#8a5f3a', 0.26, 0.035, 0, 0, 0); for (let i = 0; i < 4; i++) { const r = kit.group(wheel); r.rotation.z = (i / 4) * Math.PI; kit.box(r, '#8a5f3a', 0.04, 0.5, 0.03, 0, -0.25, 0) } for (const s of [-1, 1]) kit.rod(shaft, '#6b4630', [s * 0.34, 3.35, -0.05], [0, 3.76, -0.05], 0.03)
    const work = (t: number) => {
      const swing = -Math.cos((t / HALF) * Math.PI) * (S / 2); poles[0].position.y = swing; poles[1].position.y = -swing; wheel.rotation.z = -t * 1.4
      miners.forEach((m, i) => {
        if (!i) { m.position.set(-0.17, 0.35 + S * 2 + swing, 0.03); m.rotation.z = 0.25 + 0.05 * Math.sin(t * 2); return } // this one has fallen asleep, and goes nowhere, twice a minute
        const n = Math.floor(t / HALF), f = t / HALF - n, climb = (n + (1 - Math.cos(f * Math.PI)) / 2) * S, y = (climb + i * S * 2) % (S * 6), k = part(f, 0.86, 1), side = n % 2 ? 1 : -1; m.position.set(0.17 * lerp(side, -side, k), 0.35 - S / 2 + y + S * 0 + 0.05 * hop(k, 0, 1), 0.03); m.rotation.z = 0; show(m, hold(y, 0, 0.12, S * 6 - 0.15, S * 6), 0.68)
      })
    }
    secret('engine', shaft, { seconds: 9.5, cues: Array.from({ length: 9 }, (_, i): Cue => [i * HALF + 0.8, () => { sound.note([60, 64, 67, 72, 67, 64, 60, 67, 72][i], { voice: 'wood', dur: 0.14, vol: 0.18 }); sound.hiss({ from: i % 2 ? 500 : 340, to: i % 2 ? 340 : 500, dur: 0.7, vol: 0.06 }) }]), play: work, idle: work, focus: 0.23, look: [0, 2, 0.5], photo: 4.4 })
    // Fire against the rock.
    const oven = kit.live(stage, 2.35, 1.62, -0.5), blaze = kit.live(oven, 0.34, 0.02, 0), slab = kit.live(oven, 0.62, 0.02, -0.02), silver = kit.live(oven, 0.72, 0, -0.1), stoker = doll(kit, oven, '#8a5a3a', { hat: '#3a3530' }), pick = limb(kit, stoker, '#8a5a3a', 1); stoker.scale.setScalar(0.72); kit.rod(pick, '#a5774a', [0.02, -0.17, 0], [0.02, -0.19, 0.24], 0.012); kit.rod(pick, '#59626b', [0.02, -0.27, 0.22], [0.02, -0.09, 0.24], 0.014)
    for (let i = 0; i < 5; i++) kit.rod(blaze, '#6b4630', [-0.16 + 0.05 * i, 0.01, -0.1], [0.14 - 0.05 * i, 0.07, 0.12], 0.025); const flames = [0, 1, 2, 3, 4].map((i) => { const f = kit.live(blaze, -0.12 + i * 0.06, 0.05, 0.02 * (i % 2)); kit.cone(f, kit.lit(['#ff7a2a', '#ffb52e', '#ff5a24', '#ffd24a', '#ff8a2e'][i]), 0.065, 0.26, 0, 0, 0, 7); return f }); kit.halo(blaze, '#ff8a3a', 1.5, 0, 0.2, 0.2, { always: true, strength: 0.7 })
    kit.mesh(slab, new T.DodecahedronGeometry(0.22, 0), rock, 0, 0.24, 0).scale.set(0.8, 1.15, 1.1); for (let i = 0; i < 6; i++) kit.rod(silver, kit.lit('#e9f2fa'), [0.02 + 0.03 * (i % 2), 0.06 + i * 0.07, 0.1 - 0.05 * (i % 3)], [-0.02 + 0.04 * ((i + 1) % 2), 0.13 + i * 0.07, 0.05 + 0.03 * (i % 2)], 0.016); kit.halo(silver, '#dfefff', 0.9, -0.05, 0.3, 0.15, { always: true, strength: 0.5 })
    secret('fire', oven, {
      seconds: 9.5,
      cues: [...Array.from({ length: 12 }, (_, i): Cue => [0.2 + i * 0.3, () => sound.hiss({ from: 1800 + 900 * dice(i, 1), to: 700, dur: 0.12, vol: 0.1 })]), [0.2, () => sound.hiss({ from: 200, to: 600, dur: 3.6, vol: 0.12 })], ...[3.4, 3.8, 4.1].map((s): Cue => [s, () => sound.note(30, { voice: 'wood', dur: 0.1, vol: 0.4 })]), [4.4, () => { sound.hiss({ from: 900, to: 120, dur: 0.9, vol: 0.3 }); sparks.burst(oven.localToWorld(V(0.55, 0.2, 0.1)), { n: 26, colors: ['#8b8f98', '#5a5f66'], up: 0.9, speed: 0.9, gravity: 4 }) }], ...[5.4, 5.9, 6.4].map((s): Cue => [s, () => { sound.note(72, { voice: 'glass', dur: 0.2, vol: 0.12 }); sparks.burst(oven.localToWorld(V(0.62, 0.3, 0.1)), { n: 6, colors: ['#ffffff', '#cfe3f5'], up: 0.5, speed: 0.5, size: 0.035 }) }]), [6.9, () => sound.tune('76:.5 79:.5 83:.5 88:1.5', { bpm: 240, voice: 'glass' })]],
      play(t) {
        const heat = t ? lerp(0.6, 1.5, ramp(t, 0.2, 3.4)) * (1 - 0.75 * hold(t, 4.3, 4.8, 8.3, 9.2)) : 0.6; flames.forEach((f, i) => f.scale.set(heat, Math.max(0.05, heat * (0.8 + 0.3 * Math.sin(t * 13 + i * 2))), heat))
        const fall = part(t, 4.3, 4.8) * (1 - ramp(t, 8.8, 9.4)); slab.position.set(0.62 - 0.2 * fall, 0.02 - 0.24 * fall, -0.02 + 0.3 * fall); slab.rotation.z = 1.1 * fall + 0.05 * Math.sin(t * 40) * hold(t, 3.3, 3.5, 4.2, 4.3); slab.scale.setScalar(1 - 0.5 * fall); show(silver, Math.max(0.01, fall))
        stoker.position.set(lerp(-0.42, 0.18, hold(t, 4.8, 5.3, 7.6, 8.2)), 0, 0.12); stoker.rotation.y = 1.4; pick.rotation.x = -1.2 - 0.8 * Math.max(0, Math.sin((t - 5.15) * TAU * 2)) * hold(t, 5.2, 5.3, 6.6, 6.8); stoker.rotation.x = -0.25 * hold(t, 4.2, 4.4, 4.8, 5)
      },
      idle(t) { flames.forEach((f, i) => f.scale.set(0.6, 0.6 * (0.8 + 0.3 * Math.sin(t * 9 + i * 2)), 0.6)) },
      focus: 0.17, look: [0.2, 0.35, 0.3], photo: 6.9,
    })
    // What was hidden in the dark.
    const store = kit.live(stage, -2.75, 1.86, -0.5), lid = kit.live(store, 0, 0.26, -0.16), lamp = kit.live(store, 0, 0.1, 0); kit.box(store, '#a5774a', 0.5, 0.05, 0.34, 0, 0, 0); for (const s of [-1, 1]) { kit.box(store, '#b98a55', 0.5, 0.26, 0.025, 0, 0, s * 0.16); kit.box(store, '#b98a55', 0.025, 0.26, 0.34, s * 0.24, 0, 0); kit.box(store, '#8a5f3a', 0.52, 0.03, 0.03, 0, 0.17, s * 0.17 + 0.005 * s) } kit.box(lid, '#b98a55', 0.52, 0.03, 0.34, 0, 0, 0.16)
    const crystal = new T.MeshStandardMaterial({ color: '#eaf6ff', emissive: '#9fd0f0', emissiveIntensity: 0.45, roughness: 0.1 }); kit.lathe(lamp, crystal, [[0, 0], [0.05, 0.03], [0.02, 0.1], [0.045, 0.18], [0.015, 0.3], [0.03, 0.38], [0, 0.42]], 0, 0, 0, 10); for (const [r, y, m] of [[0.21, 0.08, 8], [0.13, 0.24, 6]] as const) for (let i = 0; i < m; i++) { const a = (i / m) * TAU, x = Math.cos(a) * r, z = Math.sin(a) * r; kit.tube(lamp, crystal, [[0, y, 0], [x * 0.6, y - 0.04, z * 0.6], [x, y + 0.03, z]], 0.009); kit.ball(lamp, kit.lit('#ffe6a8'), 0.014, x, y + 0.07, z, 0.024); kit.ball(lamp, kit.lit(['#ffffff', '#b98ae0', '#5a8af0'][i % 3]), 0.014, x, y - 0.03, z, 0.026) } kit.halo(lamp, '#ffe9c0', 1.7, 0, 0.2, 0.1, { always: true, strength: 0.8 })
    kit.ball(store, kit.lit('#d8efff'), 0.018, 0.12, 0.28, 0.17)
    secret('glass', store, {
      solo: true, seconds: 9,
      cues: [[0.3, () => sound.glide(200, 320, { dur: 0.7, type: 'sawtooth', vol: 0.05 })], ...Array.from({ length: 14 }, (_, i): Cue => [1.2 + i * 0.36, () => sound.note([84, 88, 91, 95, 96, 91, 88, 93, 96, 100, 95, 91, 96, 103][i], { voice: 'glass', dur: 1.2, vol: 0.075 })]), [3, () => sound.tune('60:3 64:3 67:4', { bpm: 170, voice: 'organ', vol: 0.05 })], [8.1, () => sound.note(45, { voice: 'wood', dur: 0.2, vol: 0.2 })]],
      play(t) { const up = hold(t, 0.9, 2.6, 6.6, 7.9); lid.rotation.x = -1.9 * hold(t, 0.3, 0.9, 7.9, 8.3); show(lamp, up, 1.15); lamp.position.set(0, lerp(0.05, 0.62, up), 0.75 * up); lamp.rotation.y = t * 0.8 },
      focus: 0.17, look: [0, 0.5, 0.6], photo: 4.8,
    })
    // The kings on the rock.
    const crowns = kit.live(stage, 2.3, 2.52, 0.03), marks = ['C IV', 'F III', 'C V', 'F IV', 'C VI', 'S M', 'F V', 'O I', 'O II', 'H VII', 'O V', 'H V'].map((s, i) => crownMark(kit, crowns, s, (i % 4 - 1.5) * 0.76, 1.02 - Math.floor(i / 4) * 0.5)), cutter = kit.live(crowns), mason = doll(kit, cutter, '#8a8f98', { hat: '#e9b23b' }), hammer = limb(kit, mason, '#8a8f98', 1); mason.rotation.y = Math.PI; mason.scale.setScalar(0.72); kit.rod(cutter, '#e4ddcc', [0, 0.25, 0], [0, 2.4, 0], 0.01); kit.rod(hammer, '#8a5f3a', [0.02, -0.17, 0], [0.02, -0.18, 0.14], 0.012); kit.box(hammer, '#59626b', 0.05, 0.05, 0.09, 0.02, -0.2, 0.14)
    act('monograms', crowns, {
      seconds: 9,
      cues: [...marks.map((_, i): Cue => [0.7 + i * 0.5, () => { sound.note(88 - (i % 2) * 3, { voice: 'glass', dur: 0.08, vol: 0.12 }); sound.note([48, 52, 55, 60, 64, 67, 60, 64, 67, 72, 76, 79][i], { voice: 'brass', dur: 0.4, vol: 0.06 }); sparks.burst(marks[i].getWorldPosition(V(0, 0, 0)), { n: 7, colors: ['#ffe08a', '#d9dce0'], up: 0.3, speed: 0.5, gravity: 2.5, life: 0.6, size: 0.03 }) }]), [6.9, () => { for (const k of [60, 64, 67, 72, 76]) sound.note(k, { voice: 'brass', dur: 1.5, vol: 0.05 }) }]],
      play(t) { const go = t > 0 && t < 8.95, k = Math.min(11, Math.max(0, (t - 0.45) / 0.5)), i = Math.floor(k), f = smooth(part(k - i, 0.45, 1)), a = marks[i].position, b = marks[Math.min(11, i + 1)].position; show(cutter, go ? hold(t, 0.05, 0.4, 7, 7.6) : 0); cutter.position.set(lerp(a.x, b.x, f), lerp(a.y, b.y, f) - 0.32, 0.14); hammer.rotation.x = -1.7 + 0.6 * Math.sin(t * 25); marks.forEach((m, j) => { const lit = go ? pop(part(t, 0.7 + j * 0.5, 1 + j * 0.5)) : 1; m.scale.setScalar(Math.max(0.01, lit * 1.05 * (1 + 0.14 * hop(t, 6.9 + j * 0.03, 7.5 + j * 0.03)))) }) },
      focus: 0.2, look: [0, 0.45, 0.2], photo: 7.2,
    })

    // ---------- the children and the ox ----------
    const peak = (() => { const p = hill.localToWorld(V(-1.05, 0, -1.65)); return V(p.x, height(p.x, p.z), p.z) })(), meadow = kit.live(root); hill.updateWorldMatrix(true, false); { const p = hill.localToWorld(V(-0.85, 0, -1.5)); peak.set(p.x, height(p.x, p.z), p.z) } meadow.position.copy(peak); meadow.rotation.y = 0.55
    kit.disk(meadow, '#8fae62', 0.95, 0.5, 0, -0.5, 0, 0.8, 14); const beast = oxModel(kit, meadow), kids = [['#c8372d', '#3b4a6a', '#d9b05a'], ['#5b7a4a', undefined, '#8a5a34']].map(([c, s, h]) => { const d = doll(kit, meadow, c!, { skirt: s, hair: h!, trousers: '#6a5a48' }); d.scale.setScalar(0.8); return d }), arms = kids.map((d, i) => limb(kit, d, i ? '#5b7a4a' : '#c8372d', 1)), boulder = kit.mesh(meadow, new T.DodecahedronGeometry(0.34, 0), '#83888e', 0.52, 0.16, -0.05), vein = kit.live(meadow, 0.36, 0.06, 0.24), nugget = kit.live(meadow); boulder.scale.set(1, 1.2, 0.8)
    for (let i = 0; i < 7; i++) kit.rod(vein, kit.lit('#f2f8ff'), [i * 0.05, 0.05 + 0.06 * (i % 3), 0.02 * (i % 2)], [i * 0.05 + 0.06, 0.05 + 0.06 * ((i + 1) % 3), 0.01], 0.018); kit.halo(vein, '#e4f2ff', 1.6, 0.15, 0.15, 0.1, { always: true, strength: 0.75 }); kit.mesh(nugget, new T.IcosahedronGeometry(0.075, 0), kit.lit('#eef5fc')); kit.halo(nugget, '#e4f2ff', 0.8, 0, 0, 0, { always: true, strength: 0.7 })
    secret('ox', meadow, {
      seconds: 9.5,
      cues: [[0.2, () => sound.glide(150, 105, { dur: 0.9, type: 'sawtooth', vol: 0.06 })], ...Array.from({ length: 7 }, (_, i): Cue => [1.3 + i * 0.36, () => { sound.hiss({ from: 1200, to: 500, dur: 0.22, vol: 0.14 }); sparks.burst(meadow.localToWorld(V(0.35, 0.12, 0.2)), { n: 5, colors: ['#83888e', '#a9aeb2'], up: 0.7, speed: 0.5, gravity: 4, life: 0.6, size: 0.04 }) }]), [4, () => { sound.tune('84:.4 88:.4 91:.4 96:1.4', { bpm: 260, voice: 'glass', vol: 0.12 }); sparks.burst(meadow.localToWorld(V(0.5, 0.35, 0.25)), { n: 26, colors: ['#ffffff', '#cfe3f5'], up: 1 }) }], [5.6, () => sound.tune('67:.5 72:.5 76:.5 79:1', { bpm: 210, voice: 'wood', vol: 0.14 })], [8, () => sound.glide(140, 110, { dur: 0.8, type: 'sawtooth', vol: 0.06 })]],
      play(t) {
        const rub = hold(t, 1.1, 1.4, 3.7, 4), look2 = hold(t, 4.2, 4.6, 8.4, 9); beast.g.position.set(lerp(-0.12, 0, rub), 0, 0.02 + 0.05 * Math.sin(t * 17) * rub); beast.head.rotation.set(0, 0, -0.35 * rub + 0.12 * Math.sin(t * 17) * rub); beast.head.rotation.y = 0.8 * look2; beast.tail.rotation.x = 0.5 * Math.sin(t * 5)
        show(vein, pop(part(t, 3.9, 4.3)) * (1 - ramp(t, 8.8, 9.4))); kids.forEach((d, i) => { d.position.set(i ? -0.5 : 0.12, 0.03 + 0.12 * hop(t, 4.2 + i * 0.15, 4.6 + i * 0.15) + 0.09 * Math.abs(Math.sin(t * 8 + i)) * hold(t, 5.6, 5.8, 7.8, 8), i ? 0.42 : 0.55); d.rotation.y = i ? 1.7 - 0.5 * look2 : lerp(-0.6, 1.9, hold(t, 4.1, 4.5, 5.1, 5.4)) }); arms[0].rotation.x = -2.9 * hold(t, 5, 5.5, 8, 8.5); arms[1].rotation.x = -2.4 * hold(t, 4.4, 4.7, 5.6, 6)
        const got = hold(t, 4.9, 5.4, 8.1, 8.6); show(nugget, got); nugget.position.set(0.18, 0.55 + 0.1 * Math.abs(Math.sin(t * 8)) * hold(t, 5.6, 5.8, 7.8, 8), 0.56); nugget.rotation.y = t * 2
      },
      idle(t) { beast.head.rotation.z = -0.5 * Math.max(0, Math.sin(t * 0.6)); beast.tail.rotation.x = 0.4 * Math.sin(t * 2.2) },
      focus: 0.17, look: [0.05, 0.4, 0.1], photo: 6.6,
    })

    // ---------- the church ----------
    const kirk = kit.live(root, -1.0, drop(-0.95, 2.15, 2.5) + 0.02, 2.2); kirk.rotation.y = 1.02; const c = churchModel(kit, kirk)
    act('church', kirk, {
      seconds: 11,
      cues: [[0.2, () => sound.note(48, { dur: 2.6, vol: 0.16 })], [1, () => sound.glide(120, 300, { dur: 1.2, vol: 0.06, type: 'triangle' })], [2.4, () => { sound.tune('55:1 60:1 64:1 67:1 72:2 71:1 72:3', { bpm: 150, voice: 'organ', vol: 0.09 }); sound.tune('43:4 48:3 43:1 48:3', { bpm: 150, voice: 'organ', vol: 0.07 }) }], [6.4, () => sound.tune('76:1 74:1 72:1 67:1 69:1 71:1 72:3', { bpm: 180, voice: 'organ', vol: 0.08 })], [8.4, () => sound.glide(300, 120, { dur: 1.2, vol: 0.06, type: 'triangle' })], [9.7, () => { sound.note(36, { voice: 'wood', dur: 0.3, vol: 0.3 }); sound.note(48, { dur: 1.4, vol: 0.14 }) }]],
      play(t) {
        // The lid comes off. Everybody is in their place, and there is a place for everybody.
        const up = smooth(hold(t, 1, 2.3, 8.3, 9.7)); c.lid.position.y = 2.3 * up; c.lid.rotation.y = 0.12 * Math.sin(t * 2) * up; c.pipes.forEach((p, i) => (p.scale.y = 1 + 0.3 * Math.abs(Math.sin(t * 5.2 + i * 1.3)) * hold(t, 2.4, 2.8, 7.8, 8.2))); c.people.forEach((p, i) => { p.position.y = p.userData.y + 0.035 * Math.max(0, Math.sin(t * 3.4 + i * 0.7)) * hold(t, 2.4, 3, 7.8, 8.2) }); c.priest.rotation.y = 0.5 * Math.sin(t * 1.7); c.lamps.forEach((l, i) => (l.rotation.z = 0.06 * Math.sin(t * 2 + i)))
      },
      focus: 0.22, look: [0, 1.0, 0.4], walk: [[0, 4, 34], [11, 26, 40]], photo: 5.6,
    })

    // ---------- money ----------
    const works = kit.live(root, 0.8, height(0.8, 0.98), 0.98); works.rotation.y = 0.95; mintModel(kit, works); const pr = press(kit, works), row = Array.from({ length: 9 }, (_, i) => { const g = kit.live(works); kit.disk(g, i % 3 ? '#dfe4ea' : '#e6b84a', 0.1, 0.03, 0, -0.015, 0, 0.1, 18).rotation.x = Math.PI / 2; kit.disk(g, i % 3 ? '#b9c2cc' : '#c9962e', 0.06, 0.034, 0, -0.017, 0, 0.06, 12).rotation.x = Math.PI / 2; return g })
    act('mint', works, {
      seconds: 9,
      cues: [...row.map((_, i): Cue => [0.6 + i * 0.62, () => { sound.note(36, { voice: 'wood', dur: 0.12, vol: 0.32 }); sound.note([79, 83, 86, 91, 88, 86, 91, 95, 98][i], { voice: 'glass', dur: 0.6, vol: 0.12 }); sparks.burst(works.localToWorld(V(0.36, 0.2, 0.42)), { n: 5, colors: ['#ffffff', '#e6b84a'], up: 0.6, speed: 0.5, life: 0.5, size: 0.03 }) }]), [7.3, () => sound.tune('79:.25 83:.25 86:.25 91:1', { bpm: 200, voice: 'bell', vol: 0.09 })]],
      play(t) {
        const beatAt = row.map((_, i) => 0.6 + i * 0.62), hit = Math.max(...beatAt.map((s) => 1 - Math.min(1, Math.abs(t - s) / 0.16))); pr.ram.position.y = lerp(0.2, 0, Math.max(0, hit)) + (t ? 0 : 0); pr.bar.rotation.y = t * 0.3 + 1.6 * hit
        row.forEach((g, i) => { const s = beatAt[i], out = part(t, s + 0.05, s + 0.9), roll = 0.9 * out, stack = i % 3, end = V(-0.36 + Math.floor(i / 3) * 0.24, 0.02 + 0.034 * stack, 0.72); show(g, t > s && t < 8.99 ? 1 - ramp(t, 8.5, 8.9) : 0); const flat = ramp(out, 0.8, 1); g.position.set(lerp(0.36, end.x, out), lerp(0.12, end.y, flat) + 0.16 * hop(out, 0, 0.5) + 0.09 * hop(t, 7.3 + i * 0.05, 7.8 + i * 0.05), lerp(0.42, end.z, smooth(Math.min(1, out * 1.6)))); g.rotation.set(-1.571 * flat, 0, -roll * 12 * (1 - flat)) })
      },
      focus: 0.16, look: [0, 0.4, 0.3], photo: 7.4,
    })
    const coins = kit.live(root); nb.updateWorldMatrix(true, false); coins.position.setFromMatrixPosition(nb.matrixWorld); coins.quaternion.copy(nb.quaternion); const discs = Array.from({ length: 10 }, (_, i) => { const g = kit.live(coins), s = i % 2 ? 1 : -1; kit.disk(g, ['#dfe4ea', '#e6b84a', '#d18a52'][i % 3], 0.13, 0.035, 0, -0.0175, 0, 0.13, 22).rotation.x = Math.PI / 2; kit.disk(g, ['#aab4c0', '#c9962e', '#b06a38'][i % 3], 0.095, 0.04, 0, -0.02, 0, 0.095, 16).rotation.x = Math.PI / 2; kit.disk(g, ['#dfe4ea', '#e6b84a', '#d18a52'][i % 3], 0.035, 0.046, 0, -0.023, 0, 0.035, 8).rotation.x = Math.PI / 2; g.position.set((Math.floor(i / 2) - 2) * 0.33, 0.19, s * 0.27); g.userData.home = g.position.clone(); return g })
    secret('bridge', coins, {
      seconds: 8,
      cues: [...discs.map((_, i): Cue => [0.4 + i * 0.14, () => sound.note(84 + [0, 4, 7, 12, 7, 4, 0, 4, 7, 12][i], { voice: 'glass', dur: 0.5, vol: 0.1 })]), ...discs.map((_, i): Cue => [5.3 + i * 0.12, () => sound.note(96 - i * 2, { voice: 'glass', dur: 0.3, vol: 0.09 })]), [2, () => sound.tune('60:.5 64:.5 67:.5 72:.5 67:.5 64:.5 60:1', { bpm: 170, voice: 'wood', vol: 0.12 })]],
      play(t) { discs.forEach((g, i) => { const h = g.userData.home as T.Vector3, up = smooth(hold(t, 0.4 + i * 0.14, 1.4 + i * 0.14, 5 + i * 0.12, 5.9 + i * 0.12)), a = (i / 10) * TAU + t * 1.1; g.position.set(lerp(h.x, Math.cos(a) * 0.62, up), lerp(h.y, 1.05 + 0.18 * Math.sin(a * 2), up), lerp(h.z, Math.sin(a) * 0.62, up)); g.rotation.y = lerp(0, t * 7 + i, up > 0.02 ? 1 : 0) * up; g.scale.setScalar(1 + 0.45 * up) }) },
      focus: 0.16, look: [0, 0.5, 0], photo: 3.2,
    })

    // ---------- the ski jump ----------
    const slope = kit.live(root, -3.3, drop(-3.2, -8.2, 2.5), -8.3); slope.rotation.y = 0.6; slope.scale.setScalar(1.25); const f = flyingHill(kit, slope), brothers = [0, 1, 2].map(() => jumper(kit, slope)), chute = new T.CatmullRomCurve3(f.up.map(([x, y]) => V(x, y, 0))), run = new T.CatmullRomCurve3(f.down.slice(4).map(([x, y]) => V(x, y, 0))), steps = kit.live(slope, 1.95, 0, 0.75); for (const [x, h, k] of [[0, 0.22, '#e6b84a'], [-0.2, 0.15, '#dfe4ea'], [0.2, 0.1, '#d18a52']] as const) { kit.box(steps, '#f4f1ea', 0.19, h, 0.2, x, 0, 0); kit.box(steps, k, 0.12, 0.05, 0.205, x, h * 0.4, 0) }
    act('ruud', slope, {
      seconds: 10,
      cues: [[0.3, () => sound.tune('60:.5 60:.5 60:.5 72:1', { bpm: 130, voice: 'wood', vol: 0.12 })], ...[0, 1, 2].flatMap((i): Cue[] => [[1.6 + i * 0.7, () => sound.hiss({ from: 300, to: 1500, dur: 1, vol: 0.13 })], [2.7 + i * 0.7, () => sound.glide(300 + i * 60, 560 + i * 60, { dur: 1.9, vol: 0.05 })], [4.9 + i * 0.7, () => { sound.hiss({ from: 2200, to: 500, dur: 0.5, vol: 0.2 }); sound.note([60, 64, 67][i], { voice: 'brass', dur: 0.4, vol: 0.09 }); sparks.burst(slope.localToWorld(V(1, 0.25, (i - 1) * 0.12)), { n: 16, colors: ['#ffffff', '#dcebf3'], up: 0.8, speed: 0.8 }) }]]), [7.8, () => { sound.tune('67:.5 72:.5 76:.5 79:1.5', { bpm: 220, voice: 'brass', vol: 0.09 }); sparks.burst(slope.localToWorld(V(1.95, 0.8, 0.75)), { n: 30, colors: ['#ffd24a', '#c8372d', '#ffffff'] }) }]],
      play(t) {
        // One after the other, bent like clasp knives, and flapping their arms.
        brothers.forEach(({ g, b }, i) => {
          const s = i * 0.7, a = part(t, 1.6 + s, 2.7 + s) ** 1.7, k = part(t, 2.7 + s, 4.9 + s), l = ramp(t, 4.9 + s, 6.4 + s), z = (i - 1) * 0.12, win = part(t, 7, 7.6); show(g, hold(t, 0.1, 0.4, 9.4, 9.9)); g.rotation.set(0, 0, 0)
          if (k <= 0) { const v = chute.getPointAt(a); g.position.set(v.x - (a ? 0 : i * 0.12), v.y + 0.04 + (a ? 0 : i * 0.07), 0); g.rotation.z = lerp(-0.85, -0.15, a); b.rotation.z = -0.1 } else if (l <= 0) { g.position.set(lerp(-0.72, 0.98, k), lerp(1.21, 0.22, k ** 1.35) + 0.2 * hop(k, 0, 1), z * k); g.rotation.z = lerp(0.1, -0.42, k) + 0.05 * Math.sin(t * 22 + i); b.rotation.z = lerp(0.9, 0.55, k) } else if (win <= 0) { const v = run.getPointAt(Math.min(1, l * 0.9)); g.position.set(v.x + 0.02, v.y + 0.04, z); g.rotation.z = lerp(-0.42, 0, l); b.rotation.z = lerp(0.5, 1.25, ramp(l, 0, 0.3)) } else { const p = [[0, 0.22], [-0.2, 0.15], [0.2, 0.1]][i]; g.position.set(lerp(run.getPointAt(0.9).x, 1.95 + p[0], win), 0.04 + p[1] + 0.5 * hop(win, 0, 1) + 0.09 * hop(t, 7.8 + i * 0.12, 8.3 + i * 0.12), lerp(z, 0.75, win)); g.rotation.y = -1.57 * win; b.rotation.z = 1.35 }
        })
      },
      focus: 0.24, look: [0.2, 0.9, 0], photo: 4.3,
    })

    // ---------- every day ----------
    const logs = Array.from({ length: 7 }, () => { const g = kit.live(root); kit.disk(g, '#a5774a', 0.04, 0.36, 0, -0.18, 0, 0.036, 7).rotation.z = 0; return g }), cars = ['#c8372d', '#f4f1ea', '#2f6fb0'].map((k) => kit.car(root, k)), loops = [ways[4], [[2.05, -1.3], [0.72, -0.24], [0.1, 0.5], [0.95, 1.9], [1.7, 3.6], [2.55, 5.75], [4.3, 5.45]] as P2[]].map((w) => new T.CatmullRomCurve3(w.map(([x, z]) => V(x, 0, z)), false, 'catmullrom', 0.2)), walkers = Array.from({ length: 9 }, (_, i) => { const d = doll(kit, root, ['#c8372d', '#3f6fb0', '#e9b23b', '#5b7a4a', '#f4f1ea', '#8a4a7a'][i % 6], { skirt: i % 3 === 0 ? '#3b4a6a' : undefined, hair: i % 2 ? '#d9b05a' : '#5a3f2a' }); d.scale.setScalar(0.62); return d }), local = [0, 1].map((i) => { return vehicles.railcar(kit, kit.live(root), 'vy', { len: 0.64, h: 0.2, w: 0.17, nose: i ? -1 : 1 }) }), track = new T.CatmullRomCurve3(line.map(([x, z]) => V(x, 0, z))), long = track.getLength(), p = V(0, 0, 0), clouds = [[-6, -8, 0.8], [7, -7, 0.65]].map(([x, z, s]) => ({ g: kit.cloud(root, x, 6.8, z, s), x }))
    every((t) => {
      logs.forEach((g, i) => { const k = (t * 0.018 + i / 7) % 1, v = river.curve.getPointAt(k, p), w = river.curve.getTangentAt(k), over = part(k, kf - 0.002, kf + 0.012); g.position.set(v.x + 0.14 * Math.sin(i * 5), LIFT + lerp(HIGH - 0.16, -0.13, over * over) + 0.01, v.z); g.rotation.set(0, Math.atan2(w.x, w.z), 0, 'YXZ'); g.rotation.x = Math.PI / 2 + 0.9 * hop(over, 0, 1); show(g, hold(k, 0.01, 0.03, 0.96, 0.99)) })
      cars.forEach((g, i) => { const w = loops[i % 2], q = (t * 0.028 + i * 0.36) % 2, b = q > 1, k = b ? 2 - q : q, v = w.getPointAt(k, p), d = w.getTangentAt(k), s = b ? -1 : 1, x = v.x - d.z * 0.08 * s, z = v.z + d.x * 0.08 * s, on = river.off(x, z) < 1; g.position.set(x, on ? (z < 2 ? drop(1.4, -0.77, 0.9) + 0.1 : Math.max(LIFT + 0.1, height(x, z) + 0.06, height(x - 0.15, z) + 0.05)) : height(x, z) + 0.035, z); g.rotation.y = Math.atan2(-d.z * s, d.x * s); show(g, hold(k, 0, 0.04, 0.96, 1), 0.42) })
      walkers.forEach((d, i) => { const a = i * 2.1 + t * (0.05 + 0.02 * dice(i, 3)) * (i % 2 ? 1 : -1), r = 1.3 + 0.12 * (i % 3), x = -0.75 + Math.cos(a) * r, z = 2.2 + Math.sin(a) * r; d.position.set(x, drop(-0.95, 2.15, 2.5) + 0.04 + 0.012 * Math.abs(Math.sin(t * 6 + i)), z); d.rotation.y = i % 2 ? -a : -a + Math.PI; show(d, Math.cos(a - 3.6) > 0.55 ? 0 : 1, 0.62) })
      const q = (t * 0.55) % (long * 2), back = q > long, d = back ? long * 2 - q : q; local.forEach((g, i) => { const k = Math.min(0.995, Math.max(0.005, (d + (i ? -0.33 : 0.33) * (back ? -1 : 1)) / long)), v = track.getPointAt(k, p), w = track.getTangentAt(k); g.position.set(v.x, height(v.x, v.z) + 0.05, v.z); g.rotation.y = Math.atan2(-w.z, w.x) + (back ? Math.PI : 0); show(g, hold(k, 0.02, 0.05, 0.95, 0.98)) })
      clouds.forEach(({ g, x }, i) => (g.position.x = x + 0.7 * Math.sin(t * 0.07 + i * 3))); falls.position.y = LIFT + 0.012 * Math.sin(t * 7); void night
      if (Math.sin(t * 5) > 0.93 && Math.floor(t * 8) % 3 === 0) sparks.burst(falls.localToWorld(V(0.5 * Math.sin(t * 3), -0.05, 0.25)), { n: 2, colors: ['#ffffff'], up: 0.5, speed: 0.25, life: 0.7, size: 0.05 })
    })
  },
})
