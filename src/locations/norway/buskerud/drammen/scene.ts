import * as T from 'three'
import { defineScene } from '@/core/types'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp, smooth } from '@/engine/ease'
import { map } from '@/engine/geo'
import type { P2 } from '@/engine/kit'
import * as vehicles from '@/locations/norway/vehicles'
import { stream, terrain } from '../ground'
import { doll, limb, show, trail } from '../parts'
import place from './location'
import { Y, bragernes, brewery, carrier, deckAt, ropeTroll, spiral, theatre, wind, ypsilon } from './models'

type Cue = [number, () => void]
const R = 12, LIFT = 0.42, at = map({ center: [59.7435, 10.2045], perKm: 8, near: 0.7, far: 0.45 })
/** The Drammenselva comes from the west and runs out in the fjord in the south-east. */
const river = stream([[-12.6, -3.2], ...([59.7471, 10.1721, 59.7455, 10.1884, 59.7449, 10.193, 59.743, 10.2, 59.7413, 10.2055, 59.7403, 10.2086, 59.7379, 10.2143].reduce<P2[]>((a, v, i, all) => (i % 2 ? [...a, at(all[i - 1], v)] : a), [])), [5.6, 6.3], [8.6, 9.2]])
const fjord = (x: number, z: number) => Math.hypot((x - 9.2) / 3.6, (z - 8) / 4.1) // under 1 is water
const HOLE: P2 = [-2.3, -7], TOP = 4.35
const wet = (x: number, z: number) => Math.min(river.off(x, z) - 0.8, (fjord(x, z) - 1) * 3)
function height(x: number, z: number) {
  const off = wet(x, z), [hx, hz] = [x - HOLE[0], z - HOLE[1]], d = Math.hypot(hx, hz)
  let y = LIFT + 0.35 * ramp(-z, 1.5, 4.6) + 0.25 * ramp(z, 4.5, 9) * ramp(2 - x, 0, 6)
  // Bragernesåsen: steep towards the town, flat on top.
  const front = -4.75 - 0.5 * Math.sin(x * 0.7), hill = (TOP - 1.1 * ramp(Math.abs(x + 1.2), 4, 9.5) + 0.12 * Math.sin(x * 1.7) * Math.cos(z * 1.9)) * ramp(-z, -front, -front + 1.9)
  y = Math.max(y, hill); if (d < 2.4 && hz < 0.3 && d > 1.5) y = Math.max(y, TOP)
  // The quarry: open towards the town.
  if (d < 1.62 || (hz > 0 && Math.abs(hx) < 1.62 + hz * 0.25)) y = Math.min(y, 0.72)
  return lerp(y, -0.25, 1 - ramp(off, -0.12, 0.2))
}

export default defineScene(place, {
  // From the south, over the roofs of Strømsø: the river, the bridges, the church, and the hill with a corkscrew in it.
  view: { yaw: 8, pitch: 34, distance: 30, target: [-0.6, 0.6, -0.9], portrait: { yaw: 8, pitch: 42, distance: 44, target: [-0.6, 0.4, -0.6] } },
  outside: {},
  sky: { day: ['#63a9da', '#e9f2f0'] },
  air: ['river', 'town', 'birds', 'church'],
  nearby: { cars: 'car', sprint: 'skis', church: 'bell', theatre: 'piano', spiral: 'car', troll: 'troll' },
  build({ kit, root, sound, sparks, secret, act, every, locate }) {
    const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z), blue = kit.water('#35799c', '#9fd3dc')
    kit.island(root, { r: R, top: blue, soil: '#2f6b8c', rock: '#6f7178' })
    terrain(kit, root, R, height, (y, steep, k, x, z) => { const off = wet(x, z); if (off < 0.15) return k > 0.5 ? '#b9b3a4' : '#aaa598'; if (steep > 2.4) return k > 0.5 ? '#80797c' : '#8d868a'; if (y > 1.4) return k > 0.5 ? '#548a52' : '#4b7f4c'; return k > 0.66 ? '#93c06c' : k > 0.3 ? '#8ab963' : '#82b05e' }, 0.3)
    kit.path(root, blue, Array.from({ length: 40 }, (_, i): P2 => { const v = river.curve.getPointAt(0.03 + i * 0.0226); return [v.x, v.z] }), 1.85, { y: 0.03 })
    locate(at.spot((x, z) => Math.max(0.05, height(x, z))))

    // ---------- streets ----------
    const road = (pts: P2[], w: number, c = '#b9b4a8') => trail(kit, root, c, pts.flatMap((p, i) => (i ? [0.25, 0.5, 0.75, 1].map((k): P2 => [lerp(pts[i - 1][0], p[0], k), lerp(pts[i - 1][1], p[1], k)]) : [p])), w, height, 0.03)
    const WAYS: P2[][] = [[[-10.6, -4.3], [-6.4, -3.1], [-2.6, -2.2], [0, -1.5], [2.6, 0.2], [4.6, 2], [6.6, 3]], [[-8, -4.7], [-4.6, -4.1], [-1.5, -3.6], [2.6, -2.2], [5.4, -0.2], [8, 1]], [[-1.5, -3.6], [-1.7, -4.9], [-2.3, -5.6]], [[0.45, -2.3], [0.1, -0.9], [-0.75, 0.55]], [[-0.45, 2.1], [0.3, 3.8], [1.1, 5.4], [2.2, 7.2], [2.4, 11]], [[-10.2, 0.6], [-6, 1.3], [-3, 2.2], [0.3, 3.8], [2.6, 5.4]], [[-7.6, 5.2], [-3.6, 5.2], [1.1, 5.4]], [[5.4, -0.2], [5.7, -2.2], [5.4, -3.9]], [[-3, 2.2], [-3.4, 5.2], [-3, 9.6]]]
    WAYS.forEach((w, i) => road(w, i === 3 ? 0.62 : 0.3, i === 3 ? '#d6cfbf' : undefined)); const RAIL: P2[] = [[-11.6, 1.7], [-6, 2.3], [-2.6, 3.2], [0.1, 4.6], [1.5, 6.6], [1.7, 11.7]]; trail(kit, root, '#5d5148', RAIL, 0.2, height, 0.05)
    // The town bridge, and the long motorway bridge at the mouth.
    const deck = (a: P2, b: P2, y: number, w: number, color: string, posts: number) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), g = kit.group(root, (a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2); g.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]); kit.box(g, color, l, 0.08, w, 0, -0.04, 0); kit.box(g, '#5b5f68', l, 0.01, w * 0.76, 0, 0.04, 0); for (const s of [-1, 1]) kit.box(g, '#dfe2e4', l, 0.05, 0.02, 0, 0.06, (s * w) / 2); for (let i = 0; i < posts; i++) kit.box(g, '#a9a59b', 0.1, y + 0.2, w * 0.6, ((i + 0.5) / posts - 0.5) * l, -y - 0.2, 0) }
    deck([-0.82, 0.05], [-0.34, 2.75], LIFT + 0.12, 0.5, '#d8d2c4', 3); const E18: [P2, P2] = [[6.3, 0.9], [2.9, 11]]; deck(E18[0], E18[1], 1.15, 0.42, '#d3d6d8', 12)

    // ---------- the hill and the Spiral ----------
    const well = kit.live(root, HOLE[0], 0.7, HOLE[1]), lamps = spiral(kit, well), lookout = kit.live(root, HOLE[0], TOP + 0.03, HOLE[1]), pit = [-1, 1]; for (const s of pit) for (let i = 0; i < 7; i++) kit.mesh(root, new T.DodecahedronGeometry(0.3 + 0.12 * dice(i, s + 2), 0), i % 2 ? '#7d777b' : '#8d868a', HOLE[0] + s * (1.62 + 0.1 * (i % 2) + 0.05 * i), 0.9 + 3.1 * (1 - i / 7) * dice(i, 4 + s) + 0.1, HOLE[1] + 0.1 + i * 0.22)
    kit.cut(lookout, '#5f9a56', [[-2.1, 0], [2.1, 0], [2.1, 0.12], [-2.1, 0.12]], 1.1, 0, -0.14, -1.7); kit.area(lookout, '#c9c2b2', [[-1.35, -0.3], [1.35, -0.3], [1.6, -1.6], [-1.6, -1.6]], { y: -0.02, h: 0.05, soft: false }); for (let i = 0; i < 9; i++) kit.box(lookout, '#8a5f3a', 0.03, 0.17, 0.03, -1.3 + i * 0.325, 0.03, -0.36); kit.box(lookout, '#8a5f3a', 2.65, 0.03, 0.03, 0, 0.19, -0.36)
    kit.house(lookout, '#8a4a2c', 0.85, -1.15, { w: 0.6, d: 0.7, h: 0.34, y: 0.03, turn: -0.2, roof: '#4f5a4a' }); kit.flag(lookout, 1.35, 0.03, -0.6, { h: 0.9 })
    const cars = ['#e2352c', '#ffd24a', '#3fa9e0', '#f4f1ea', '#5fbf6a'].map((c) => { const g = kit.car(well, c); g.scale.setScalar(0.52); return g }), dizzy = doll(kit, well, '#e2352c', { hair: '#d9b05a' }), hue = new T.Color(), turnedOut = (k: number, g: T.Object3D) => { const p = wind(k, 0.79), q = wind(Math.min(1, k + 0.002), 0.79), s = wind(Math.max(0, k - 0.002), 0.79); g.position.copy(p); g.position.y += 0.01; g.rotation.set(0, Math.atan2(-(q.z - s.z), q.x - s.x), Math.atan2(q.y - s.y, Math.hypot(q.x - s.x, q.z - s.z)), 'YXZ') }
    const eye = kit.live(well, 0, 1.2, 0), lights = (t: number, on: number) => lamps.forEach((m, i) => { const k = i / 66; hue.setHSL((k * 1.4 - t * 0.28 + 9) % 1, 0.9, 0.6); m.color.set('#ffd58a').lerp(hue, on) })
    act('spiral', well, {
      seconds: 11,
      cues: [[0.2, () => { sound.note(67, { voice: 'brass', dur: 0.12, vol: 0.09 }); sound.note(67, { voice: 'brass', dur: 0.2, vol: 0.09, delay: 0.2 }) }], [0.6, () => sound.glide(90, 240, { dur: 6.8, type: 'sawtooth', vol: 0.035 })], ...Array.from({ length: 26 }, (_, i): Cue => [0.7 + i * 0.25, () => sound.note(48 + [0, 4, 7, 12][i % 4] + Math.floor(i / 4) * 2, { voice: 'glass', dur: 0.3, vol: 0.1 })]), [7.4, () => { sound.tune('72:.5 76:.5 79:.5 84:1', { bpm: 230, voice: 'bell', vol: 0.12 }); sparks.burst(well.localToWorld(V(0, 4, -0.8)), { n: 34, colors: ['#ffd24a', '#e2352c', '#3fa9e0', '#ffffff'], up: 1.6 }) }], [8.2, () => sound.glide(700, 300, { dur: 1.6, vol: 0.07, type: 'triangle' })]],
      play(t) {
        // Six and a half times round. The driver gets out, and goes on turning.
        cars.forEach((g, i) => { const k = part(t, 0.4 + i * 0.32, 7.1 + i * 0.32); turnedOut(k, g); show(g, t > 0 ? hold(k, 0, 0.02, 0.985, 1) : 0, 0.55) }); lights(t, hold(t, 0.2, 1, 9.6, 10.8)); eye.position.y = lerp(1.2, 3.7, ramp(t, 0.8, 7.2))
        const out = hold(t, 7.3, 7.6, 10.2, 10.8), a = Math.PI * 2.3 * (t - 7.3) * (1 - 0.35 * part(t, 7.3, 10.2)); show(dizzy, out, 0.8); dizzy.position.set(0.3 * Math.sin(a * 0.5), 3.68, -0.95 + 0.14 * Math.cos(a * 0.5)); dizzy.rotation.set(0.12 * Math.sin(a), a, 0.2 * Math.sin(a * 0.7))
      },
      idle(t) { lights(t, 0.55); const k = (t * 0.045) % 1; turnedOut(k, cars[1]); show(cars[1], hold(k, 0, 0.03, 0.97, 1), 0.55) },
      focus: 0.24, look: eye, walk: [[0, 0, 12], [7, 0, 28], [11, 0, 34]], photo: 5.2,
    })
    const him = ropeTroll(kit, kit.group(lookout, -0.75, 0.03, -0.75), 1.15), small = [0.7, 0.5].map((s, i) => ropeTroll(kit, kit.group(lookout, -1.2 + i * 0.95, 0.03, -0.62 + 0.1 * i), s))
    secret('troll', him.g, {
      seconds: 8.5,
      cues: [[0.3, () => sound.glide(110, 80, { dur: 0.6, type: 'sawtooth', vol: 0.07 })], ...Array.from({ length: 13 }, (_, i): Cue => [1 + i * 0.2, () => sound.note(50 + i, { voice: 'wood', dur: 0.08, vol: 0.16 })]), [3.7, () => { sound.glide(300, 1300, { dur: 0.7, vol: 0.08 }); sound.tune('60:.5 67:.5 72:1', { bpm: 260, voice: 'wood', vol: 0.15 }) }], [5, () => sound.tune('72:.5 76:.5 72:.5 79:1', { bpm: 250, voice: 'glass' })], [6.7, () => sound.note(40, { voice: 'wood', dur: 0.2, vol: 0.3 })]],
      play(t) {
        // Wound up tight, and let go.
        const tight = ramp(t, 0.9, 3.5) * (t < 3.7 ? 1 : 0), go = part(t, 3.7, 6.7), spin = -tight * 2.2 + (t > 3.7 ? -2.2 + (1 - (1 - go) ** 2.4) * (TAU * 5 + 2.2) : 0); him.g.rotation.y = spin; him.g.scale.set(1.15 * (1 + 0.12 * tight), 1.15 * (1 - 0.22 * tight), 1.15 * (1 + 0.12 * tight)); him.g.position.y = 1.5 * hop(go, 0, 0.75); him.rope.scale.set(1 + 0.5 * hop(go, 0, 0.8), 1, 1 + 0.5 * hop(go, 0, 0.8)); him.head.rotation.x = -0.2 * hold(t, 6.8, 7.1, 8, 8.4); him.head.rotation.z = 0.25 * boing(t, 6.7, 9, 2)
        small.forEach(({ g, head }, i) => { g.position.y = 0.22 * hop(t, 5 + i * 0.2, 5.5 + i * 0.2) + 0.22 * hop(t, 5.6 + i * 0.2, 6.1 + i * 0.2); g.rotation.y = 0.3 - i * 0.7; head.rotation.x = -0.6 * hold(t, 3.8, 4, 4.8, 5.2) })
      },
      idle(t) { him.head.rotation.y = 0.5 * Math.sin(t * 0.5) }, focus: 0.13, look: [0, 0.55, 0], photo: 4.8,
    })

    // ---------- the square, the church, the race ----------
    const cy = height(0.95, -3), kirk = kit.live(root, 0.95, cy - 0.02, -3.25); kirk.rotation.y = -0.12; bragernes(kit, kirk); kit.disk(kirk, '#7fae5e', 0.95, 0.05, 0, -0.03, -0.55, 0.95, 22); const stalls = Array.from({ length: 10 }, (_, i) => { const p = [[-0.35, 1.0], [0.38, 1.25], [-0.45, 1.75], [0.25, 2.0], [-0.62, 2.5], [0.08, 2.75], [-0.72, 3.2], [-0.02, 3.4], [-0.3, 2.1], [-0.25, 2.95]][i], w = kirk.localToWorld(V(p[0] * 1.25 - 0.15, 0, p[1])), g = kit.live(kirk, p[0] * 1.25 - 0.15, height(w.x + 0, w.z) - cy + 0.05, p[1]), c = ['#e2352c', '#ffc93c', '#2f8fd0', '#3f9a5a', '#f07a2a'][i % 5]; kit.rod(g, '#8a5f3a', [0, 0, 0], [0, 0.36, 0], 0.013); kit.box(g, '#b98a55', 0.24, 0.12, 0.15, 0, 0, 0.02); for (let k = 0; k < 5; k++) kit.ball(g, ['#e2352c', '#ff9a2e', '#7fbf4a', '#ffd24a', '#c84a8a'][(k + i) % 5], 0.028, -0.08 + k * 0.04, 0.13, 0.03 + 0.03 * (k % 2)); const top = kit.live(g, 0, 0.33, 0); for (let k = 0; k < 8; k++) kit.mesh(top, new T.ConeGeometry(0.22, 0.1, 3, 1, true, (k / 8) * TAU, TAU / 8), k % 2 ? '#fbf6ea' : c, 0, 0.03, 0); return { g, top } })
    act('church', kirk, {
      seconds: 9,
      cues: [...[0.3, 1.3, 2.3, 3.3].map((s, i): Cue => [s, () => sound.note([48, 55, 52, 48][i], { dur: 2.6, vol: 0.14 })]), ...stalls.map((_, i): Cue => [0.9 + i * 0.3, () => { sound.note(67 + [0, 2, 4, 7, 9, 12, 14, 16, 19, 21][i], { voice: 'wood', dur: 0.14, vol: 0.17 }) }]), [4.6, () => sound.tune('67:.5 72:.5 76:.5 74:.5 72:.5 74:.5 76:.5 72:1 67:.5 72:1', { bpm: 190, voice: 'brass', vol: 0.06 })]],
      play(t) { stalls.forEach(({ g, top }, i) => { const s = 0.9 + i * 0.3, shut = t ? ramp(t, 0.1, 0.6) * (1 - pop(part(t, s, s + 0.45))) : 0; top.scale.set(1 - 0.82 * shut, 1 + 1.3 * shut, 1 - 0.82 * shut); g.rotation.y = 0.5 * Math.sin(t * 4 + i) * hold(t, 4.6, 5, 8, 8.5)}) },
      focus: 0.24, look: [-0.2, 1.1, 0.9], photo: 5.4,
    })
    const clear = (t: number) => stalls.forEach(({ g }) => show(g, 1 - hold(t, 0.1, 0.7, 10.3, 10.9))), LOOP = new T.CatmullRomCurve3(([[-0.1, -0.65], [0.25, -1.5], [0.3, -2.3], [0.05, -3.2], [0.2, -4.35], [1, -4.75], [1.75, -4.2], [1.8, -3.1], [1.35, -2.25], [0.75, -1.4], [0.45, -0.55]] as P2[]).map(([x, z]) => V(x, height(x, z), z))), snow = kit.live(root, 0.3, 0, -1.2), bed = Array.from({ length: 30 }, (_, i) => { const p = LOOP.getPointAt((i + 0.5) / 30), q = LOOP.getTangentAt((i + 0.5) / 30), g = kit.live(snow, p.x - 0.3, height(p.x, p.z) + 0.02, p.z + 1.2); g.rotation.y = Math.atan2(q.x, q.z); kit.box(g, '#fbfdff', 0.36, 0.055, LOOP.getLength() / 30 + 0.05); for (const s of [-0.1, 0, 0.1]) kit.box(g, '#d5e3ee', 0.012, 0.058, LOOP.getLength() / 30 + 0.05, s, 0, 0); return g })
    const lorry = kit.live(snow), bib = ['#e2352c', '#ffd24a', '#2f6fb0', '#3f9a5a'], racers = bib.map((c) => { const g = kit.live(snow), b = doll(kit, g, c, { trousers: '#22263a', hat: c }); for (const s of [-1, 1]) kit.box(g, '#f4f1ea', 0.03, 0.015, 0.5, s * 0.05, 0, 0.03); const poles = [-1, 1].map((s) => { const a = limb(kit, b, c, s); kit.rod(a, '#22262e', [s * 0.03, -0.17, 0], [s * 0.05, -0.34, -0.12], 0.008); return a }); return { g, b, poles } }), waxer = racers[0]; kit.box(lorry, '#e07a2a', 0.2, 0.2, 0.22, 0.24, 0.05, 0); kit.box(lorry, '#8d9097', 0.38, 0.06, 0.24, -0.06, 0.05, 0); kit.ball(lorry, '#fbfdff', 0.17, -0.06, 0.14, 0, 0.12, 0.11); for (const x of [-0.16, 0.05, 0.24]) for (const z of [-0.1, 0.1]) kit.ball(lorry, '#22262e', 0.05, x, 0.05, z, 0.05, 0.02)
    secret('sprint', snow, {
      seconds: 11,
      cues: [[0.2, () => { sound.glide(70, 110, { dur: 2.6, type: 'sawtooth', vol: 0.06 }); sound.hiss({ from: 400, to: 1200, dur: 2.6, vol: 0.13 }) }], ...[3, 3.4, 3.8].map((s): Cue => [s, () => sound.note(72, { voice: 'wood', dur: 0.1, vol: 0.16 })]), [4.2, () => sound.note(84, { voice: 'brass', dur: 0.4, vol: 0.1 })], ...Array.from({ length: 16 }, (_, i): Cue => [4.3 + i * 0.29, () => { sound.hiss({ from: 2600, to: 1500, dur: 0.12, vol: 0.07 }); if (i % 2) sound.note([76, 79, 74, 81][i % 4], { voice: 'bell', dur: 0.15, vol: 0.05 }) }]), [9, () => { sound.tune('67:.5 72:.5 76:.5 79:1.5', { bpm: 230, voice: 'brass', vol: 0.09 }); sparks.burst(snow.localToWorld(V(0.15, 0.9, 0.65)), { n: 40, colors: [...bib, '#ffffff'], up: 2 }) }]],
      play(t) {
        clear(t); const go = part(t, 0.3, 2.9); bed.forEach((g, i) => { const k = pop(part(go, i / 30, i / 30 + 0.05)) * (1 - ramp(t, 9.7 + i * 0.02, 10.3 + i * 0.02)); show(g, 1); g.visible = k > 0.02; g.scale.set(Math.max(0.01, Math.min(1, k)), Math.max(0.01, k), Math.max(0.01, Math.min(1, k))) })
        { const p = LOOP.getPointAt(Math.min(0.999, go)), q = LOOP.getTangentAt(Math.min(0.999, go)); show(lorry, hold(t, 0.2, 0.5, 2.8, 3.2)); lorry.position.set(p.x - 0.3, height(p.x, p.z) + 0.05, p.z + 1.2); lorry.rotation.y = Math.atan2(-q.z, q.x) }
        racers.forEach(({ g, b, poles }, i) => {
          const pace = 1 - 0.045 * Math.abs(i - 1), sway = 0.09 * (i % 2 ? 1 : -1), k = t < 4.2 ? 0.015 : Math.min(0.97, 0.015 + 0.99 * pace * smooth(part(t, 4.2, 8.9)) + 0.03 * Math.sin(t * 1.7 + i * 2) * hold(t, 4.5, 5.5, 8, 9)), p = LOOP.getPointAt(k), q = LOOP.getTangentAt(k), run = hold(t, 4.2, 4.4, 8.7, 9.1); show(g, i ? hold(t, 2.9, 3.3, 10, 10.6) : 1, 0.72)
          if (!i && (t < 2.9 || t > 10.4)) { g.position.set(-0.85, height(-0.55, -0.7) + 0.03, 0.5); g.rotation.y = 0.7; poles.forEach((a) => (a.rotation.x = -0.8)); b.rotation.x = 0.35; return }
          g.position.set(p.x - 0.3 - q.z * sway, height(p.x, p.z) + 0.085, p.z + 1.2 + q.x * sway); g.rotation.y = Math.atan2(q.x, q.z); const st = Math.sin(t * 11 + i * 1.3); b.rotation.x = 0.3 * run + 0.18 * st * run; poles.forEach((a, s) => (a.rotation.x = lerp(-0.4, -1.1 + 1.1 * st * (s ? 1 : -1), run) - 1.9 * hold(t, 9, 9.2, 10, 10.3) * (i === 1 ? 1 : 0)))
        })
      },
      idle(t) { waxer.poles[1].rotation.x = -0.8 + 0.4 * Math.sin(t * 5) },
      focus: 0.25, look: [0.5, 0.3, -1.3], walk: [[0, 0, 48], [4.2, 0, 48], [6.6, 38, 58], [8.9, 0, 44]], photo: 8.2,
    })

    // ---------- the theatre ----------
    const stage = kit.live(root, -1.75, height(-1.75, -1.15), -1.3); stage.rotation.y = 0.22; const th = theatre(kit, stage), diva = doll(kit, stage, '#d6336c', { skirt: '#d6336c', hair: '#3b2f2a' }), wave = limb(kit, diva, '#f0c09a', 1), masks = [-1, 1].map((s) => { const g = kit.live(stage); kit.ball(g, kit.lit(s < 0 ? '#ffd24a' : '#8fc7f0'), 0.2, 0, 0, 0, 0.23, 0.05); for (const k of [-1, 1]) kit.ball(g, '#2b2430', 0.035, k * 0.075, 0.06, 0.045, 0.025, 0.02); kit.tube(g, '#2b2430', [[-0.09, s < 0 ? -0.05 : -0.12, 0.045], [0, s < 0 ? -0.12 : -0.06, 0.05], [0.09, s < 0 ? -0.05 : -0.12, 0.045]], 0.014); return g })
    act('theatre', stage, {
      seconds: 11,
      cues: [[0.3, () => { sound.glide(500, 120, { dur: 1.3, vol: 0.08, type: 'triangle' }); sound.note(36, { voice: 'organ', dur: 2, vol: 0.07 }) }], ...[0, 1, 2, 3, 4].flatMap((i): Cue[] => [[2.2 + i * 0.62, () => sound.note([48, 55, 60, 64, 67][i], { voice: 'wood', dur: 0.2, vol: 0.28 })], [2.45 + i * 0.62, () => { sound.note([60, 64, 67, 72, 76][i], { voice: 'brass', dur: 0.4, vol: 0.06 }); sparks.burst(stage.localToWorld(V(0, 0.45 + i * 0.25, 0.4)), { n: 9, colors: ['#e9dcc0', '#ffffff'], up: 0.5, speed: 0.7, size: 0.04 }) }]]), [5.8, () => sound.hiss({ from: 600, to: 1500, dur: 0.8, vol: 0.09 })], [6.5, () => sound.tune('72:1 79:1.5 77:.5 76:1 84:3', { bpm: 170, voice: 'glass', vol: 0.12 })], [9, () => { for (let i = 0; i < 9; i++) sound.hiss({ from: 2400, to: 1400, dur: 0.07, vol: 0.1 }); sparks.burst(stage.localToWorld(V(0, 0.9, 0.8)), { n: 30, colors: ['#e2352c', '#ff8fb0', '#ffffff'], up: 1 }) }]],
      play(t) {
        // Gone, all but the walls. Then up again, piece by piece, from memory.
        th.layers.forEach((g, i) => { const off = t ? part(t, 0.3 + (4 - i) * 0.12, 0.9 + (4 - i) * 0.12) : 0, on = part(t, 2 + i * 0.62, 2.5 + i * 0.62), k = off * (1 - pop(on)); g.visible = !(off >= 1 && on <= 0); g.position.y = on > 0 ? 1.1 * (1 - ramp(on, 0, 1)) : -0.7 * off; g.rotation.y = on > 0 ? 0.5 * (1 - ramp(on, 0, 1)) : 0; g.scale.setScalar(Math.max(0.01, on > 0 ? 1 : 1 - 0.3 * k)) })
        const open = hold(t, 5.8, 6.5, 10, 10.7); th.curtains.forEach((c, i) => { c.scale.x = 1 - 0.72 * open; c.position.x = (i ? 1 : -1) * lerp(0.1, 0.26, open) }); show(diva, open, 0.72); diva.position.set(0, 0.06, lerp(0.42, 0.66, ramp(t, 6.2, 6.9)) ); diva.rotation.x = 0.7 * hop(t, 9, 9.9); wave.rotation.x = -2.5 * hold(t, 6.6, 7, 8.6, 9)
        masks.forEach((m, i) => { const k = hold(t, 6.6 + i * 0.3, 7.2 + i * 0.3, 9.8, 10.5); show(m, pop(k), 1.1); m.position.set((i ? 1 : -1) * 0.5, 1.75 + 0.35 * k + 0.07 * Math.sin(t * 3 + i * 2), 0.6); m.rotation.set(0, 0.25 * Math.sin(t * 2 + i), (i ? -1 : 1) * 0.2) })
      },
      focus: 0.19, look: [0, 0.85, 0.2], photo: 7.8,
    })

    // ---------- Ypsilon ----------
    const bridge = kit.live(root, -4.35, LIFT + 0.02, -1.05); bridge.rotation.y = 0.12; const strings = ypsilon(kit, bridge), folk = ['#e2352c', '#ffd24a', '#3fa9e0'].map((c, i) => doll(kit, bridge, c, { hair: ['#d9b05a', '#3b2f2a', '#8a5a34'][i], skirt: i === 1 ? '#3b4a6a' : undefined })), ends: P2[] = [Y.south, Y.west, Y.east], glow = new T.Color(), SONG = [0, 9, 2, 11, 5, 14, 7, 3, 12, 1, 10, 6, 15, 4, 13, 8], KEYS = [48, 52, 55, 60, 64, 67, 72, 76, 50, 57, 62, 65, 69, 74, 77, 81]
    const walkTo = (d: T.Object3D, i: number, k: number, t: number) => { const inwards = i ? 1 - k : k, v = i ? deckAt(Y.mid, ends[i], inwards) : deckAt(Y.south, Y.mid, inwards), to = i ? Y.mid : Y.mid; d.position.copy(v); d.position.y += 0.012 * Math.abs(Math.sin(t * 9)); d.rotation.y = Math.atan2(to[0] - ends[i][0], to[1] - ends[i][1]); return d }
    act('ypsilon', bridge, {
      seconds: 10.5,
      cues: SONG.map((n, i): Cue => [0.5 + i * 0.48, () => { const k = KEYS[n]; sound.note(k, { voice: 'glass', dur: 2, vol: 0.12 }); sound.note(k - 12, { voice: 'wood', dur: 0.4, vol: 0.09 }) }]).concat([[8.4, () => { for (const k of [48, 55, 60, 64, 67, 72, 76]) sound.note(k, { voice: 'glass', dur: 2.2, vol: 0.08 }) }]]),
      play(t) {
        // A bridge with sixteen strings a side is a harp, whatever the engineers say.
        strings.forEach(({ g, m }, n) => { const s = 0.5 + SONG.indexOf(n) * 0.48, k = t > s ? Math.exp(-(t - s) * 1.7) : 0, all = t > 8.4 ? Math.exp(-(t - 8.4) * 1.4) : 0, a = Math.max(k, all); glow.setHSL(0.08 + n * 0.055, 0.9, 0.6); m.emissive.set('#ffffff').lerp(glow, Math.min(1, a * 3)); m.emissiveIntensity = 0.12 + 2.4 * a; m.color.set('#eef1f4').lerp(glow, a); g.rotation.x = 0.035 * a * Math.sin(t * 60 + n); g.scale.set(1 + 0.02 * a * Math.sin(t * 50), 1, 1) })
        folk.forEach((d, i) => { walkTo(d, i, 0.9 * part(t, 0.3, 5) * (1 - part(t, 8.9, 10.5) * 0.98), t); if (t > 5) { d.position.y += 0.1 * Math.abs(Math.sin(t * 7 + i)) * hold(t, 5.1, 5.4, 8.4, 8.8) } show(d, hold(t, 0, 0.3, 10, 10.4), 0.62) })
      },
      idle(t) { folk.forEach((d, i) => { const q = (t * 0.06 + i * 0.7) % 2, k = q > 1 ? 2 - q : q; walkTo(d, i, k * 0.98, t); if (q > 1) d.rotation.y += Math.PI; show(d, hold(k, 0, 0.04, 2, 3), 0.62) }) },
      focus: 0.23, look: [0, 1.15, -0.1], photo: 8.6,
    })

    // ---------- the brewery ----------
    const aass = kit.live(root, 3.35, height(3.35, 1.0) - 0.02, 0.85); aass.rotation.y = -0.3; brewery(kit, aass); const mug = kit.live(aass, 0.98, 0, 0.3), GLASS = new T.MeshStandardMaterial({ color: '#dff0f5', transparent: true, opacity: 0.3, roughness: 0.05, depthWrite: false }), beer = kit.live(mug, 0, 0.04, 0), head = kit.live(mug), drips = [0, 1, 2, 3, 4].map((i) => { const g = kit.live(mug); g.rotation.y = i * 1.3; kit.ball(g, '#fffaf0', 0.07, 0, 0, 0.29, 0.13, 0.05); return g }), thirsty = doll(kit, aass, '#2f6fb0', { hair: '#8a5a34' }); kit.disk(mug, GLASS, 0.24, 1.05, 0, 0, 0, 0.29, 24); kit.disk(mug, '#cfe3ea', 0.25, 0.04, 0, 0, 0, 0.25, 24); kit.disk(beer, kit.lit('#f0a828'), 0.22, 0.86, 0, 0, 0, 0.265, 24); for (let i = 0; i < 11; i++) kit.ball(head, '#fffaf0', 0.11 + 0.03 * (i % 3), Math.cos(i * 0.63) * (i ? 0.17 : 0), 0.02 * (i % 2), Math.sin(i * 0.63) * (i ? 0.17 : 0), 0.09)
    secret('foam', aass, {
      seconds: 9,
      cues: [[0.3, () => sound.hiss({ from: 500, to: 1600, dur: 2.6, vol: 0.13 })], ...Array.from({ length: 14 }, (_, i): Cue => [0.5 + i * 0.2, () => sound.note(55 + i * 1.5, { voice: 'wood', dur: 0.06, vol: 0.1 })]), [3.2, () => sound.glide(250, 700, { dur: 1.2, vol: 0.07, type: 'triangle' })], [4.7, () => sound.glide(300, 800, { dur: 0.4, vol: 0.08 })], [5.2, () => { sound.hiss({ from: 1200, to: 300, dur: 0.3, vol: 0.16 }); sparks.burst(mug.localToWorld(V(0, 1.25, 0.2)), { n: 20, colors: ['#fffaf0'], up: 1, speed: 0.6 }) }], [6.4, () => sound.tune('60:.5 64:.5 67:.5 72:1', { bpm: 220, voice: 'brass', vol: 0.08 })]],
      play(t) {
        const fill = t ? Math.max(0.03, ramp(t, 0.3, 3.1)) : 1, over = ramp(t, 2.8, 4.4) * (1 - ramp(t, 7.8, 8.8)); beer.scale.y = fill; head.position.y = 0.04 + 0.88 * fill; head.scale.set(1 + 0.5 * over, 1 + 1.6 * over, 1 + 0.5 * over); drips.forEach((g, i) => { const k = part(t, 3.4 + i * 0.25, 5.6 + i * 0.25) * (1 - ramp(t, 7.8, 8.6)); show(g, k > 0 ? 1 : 0); g.position.y = 0.95 - 0.8 * k; g.scale.y = 1 + 1.5 * k })
        const jump = hop(t, 4.7, 5.7); show(thirsty, hold(t, 3, 3.4, 8.3, 8.8), 0.8); thirsty.position.set(lerp(1.7, 1.42, ramp(t, 3, 4)) - 0.2 * jump, 0.02 + 1.05 * jump, 0.55); thirsty.rotation.y = -1.9 + 1.6 * ramp(t, 5.8, 6.2)
      },
      focus: 0.16, look: [0.5, 0.65, 0.2], photo: 5.1,
    })

    // ---------- the port ----------
    const HX = 8.2, HZ = 3.7, quay = kit.live(root, HX, LIFT + 0.03, HZ), ship = carrier(kit, quay), PAINT = ['#f4f1ea', '#2b303a', '#e2352c', '#3fa9e0', '#c9cdd3', '#5b7a4a', '#ffd24a'], fleet = Array.from({ length: 18 }, (_, i) => { const g = kit.live(quay); kit.box(g, PAINT[(i * 3) % 7], 0.24, 0.06, 0.12, 0, 0.03, 0); kit.box(g, '#33405a', 0.14, 0.05, 0.105, -0.01, 0.085, 0); kit.box(g, PAINT[(i * 3) % 7], 0.12, 0.012, 0.11, -0.01, 0.133, 0); return g })
    kit.area(quay, '#b3b1ab', [[-2.0, -1.45], [2.0, -1.2], [1.9, 0.55], [-2.3, 0.75]], { y: -0.45, h: 0.45, soft: false }); for (let i = 0; i < 7; i++) kit.box(quay, '#f4f1ea', 0.012, 0.005, 0.34, -1.6 + i * 0.32, 0.005, -0.85); for (let i = 0; i < 7; i++) kit.box(quay, '#f4f1ea', 0.012, 0.005, 0.34, -1.6 + i * 0.32, 0.005, -0.35); kit.box(quay, '#8d9097', 0.05, 0.9, 0.05, 1.5, 0, -0.8); kit.box(quay, '#8d9097', 0.05, 0.9, 0.05, 1.5, 0, -0.3); kit.box(quay, '#e07a2a', 0.9, 0.07, 0.6, 1.3, 0.9, -0.55); ship.g.position.set(0.95, -0.24, 1.05); ship.g.rotation.y = 0.05
    secret('cars', ship.g, {
      seconds: 10,
      cues: [[0.2, () => { sound.note(38, { voice: 'brass', dur: 1.2, vol: 0.12 }); sound.note(45, { voice: 'brass', dur: 1.2, vol: 0.08 }) }], [1, () => sound.glide(240, 130, { dur: 0.7, type: 'sawtooth', vol: 0.05 })], ...fleet.map((_, i): Cue => [1.8 + i * 0.32, () => sound.note([60, 62, 64, 67, 69, 72, 74, 76, 79][i % 9], { voice: 'wood', dur: 0.1, vol: 0.14 })]), [8.3, () => { for (const k of [67, 71, 74]) { sound.note(k, { voice: 'brass', dur: 0.12, vol: 0.06 }); sound.note(k, { voice: 'brass', dur: 0.3, vol: 0.06, delay: 0.2 }) } }]],
      play(t) {
        ship.ramp.rotation.z = lerp(-1.35, 0.1, t ? hold(t, 0.9, 1.7, 9, 9.8) : 0)
        fleet.forEach((g, i) => {
          const row = Math.floor(i / 6), spot = V(-1.44 + (i % 6) * 0.32, 0.005, [-0.85, -0.35, 0.12][row]), s = 1.8 + i * 0.32, k = t ? part(t, s, s + 1.5) : 1
          // Off the ramp, along the quay, and backwards into the only free space, like everybody else.
          const a = V(-0.5, 0.06, 1.1), b = V(-1.75, 0.005, 0.9), c = V(spot.x, 0.005, spot.z + 0.42), way = new T.CatmullRomCurve3([a, b, c, spot], false, 'catmullrom', 0.4), v = way.getPoint(k), w = way.getTangent(Math.min(0.99, k)); show(g, k > 0 ? hold(k, 0, 0.06, 2, 3) : 0); g.position.copy(v); g.rotation.y = lerp(Math.atan2(-w.z, w.x), Math.PI / 2, ramp(k, 0.7, 1)); g.position.y += 0.05 * hop(t, 8.3 + (i % 6) * 0.04, 8.6 + (i % 6) * 0.04)
        })
      },
      focus: 0.2, look: [-0.9, 0.3, -0.9], walk: [[0, 150, 40], [10, 130, 46]], photo: 7,
    })

    // ---------- warm water ----------
    const bath = kit.live(root, 1.35, height(1.35, 0.72) + 0.02, 0.78), tub = kit.live(bath, 0.2, 0, -0.2), bather = doll(kit, tub, '#f0c09a', { hair: '#8a5a34', trousers: '#f0c09a' }), arm = limb(kit, bather, '#f0c09a', 1), duck = kit.live(tub), beads = Array.from({ length: 12 }, () => { const m = new T.MeshBasicMaterial({ color: '#3f8fff' }), g = kit.live(bath); kit.ball(g, m, 0.05); return { g, m } }), pipe = new T.CatmullRomCurve3([V(-0.35, -0.75, 1.15), V(-0.35, 0.1, 0.72), V(-0.35, 0.34, 0.4), V(-0.35, 0.36, 0), V(-0.3, 0.42, -0.3), V(0.02, 0.5, -0.3), V(0.1, 0.38, -0.25)])
    kit.mesh(bath, new T.TubeGeometry(pipe, 50, 0.075, 10), new T.MeshStandardMaterial({ color: '#dff0f5', transparent: true, opacity: 0.35, roughness: 0.05, depthWrite: false })); kit.box(bath, '#3f6f8a', 0.36, 0.42, 0.34, -0.35, 0, 0.2); kit.box(bath, '#e9eef0', 0.4, 0.05, 0.38, -0.35, 0.42, 0.2); kit.disk(bath, '#e9eef0', 0.12, 0.02, -0.17, 0.22, 0.2, 0.12, 16).rotation.z = -Math.PI / 2
    kit.lathe(tub, '#fbfcfc', [[0.02, 0.05], [0.2, 0.05], [0.27, 0.2], [0.3, 0.3], [0.26, 0.29], [0.2, 0.12], [0, 0.1]], 0, 0, 0, 20).scale.x = 1.35; for (const x of [-0.2, 0.2]) for (const z of [-0.12, 0.12]) kit.ball(tub, '#e6b84a', 0.035, x, 0.035, z); const bathWater = kit.disk(tub, '#9adbe8', 0.25, 0.02, 0, 0.22, 0, 0.25, 18); bathWater.scale.x = 1.35; for (let i = 0; i < 9; i++) kit.ball(tub, '#ffffff', 0.05, 0.28 * Math.cos(i * 0.7), 0.25, 0.18 * Math.sin(i * 0.7), 0.035); bather.position.set(0.12, -0.07, 0); bather.rotation.y = -0.6; kit.ball(duck, '#ffd24a', 0.045, 0, 0, 0, 0.035); kit.ball(duck, '#ffd24a', 0.028, 0.03, 0.045, 0); kit.cone(duck, '#ff8a2e', 0.012, 0.03, 0.055, 0.045, 0, 5).rotation.z = -Math.PI / 2
    const flow = (t: number, fast: number) => beads.forEach(({ g, m }, i) => { const k = (t * fast + i / 12) % 1; pipe.getPointAt(k, g.position); m.color.set(k < 0.42 ? '#3f8fff' : '#ff5a34'); g.scale.setScalar(k < 0.42 ? 0.8 : 1.15) })
    secret('pump', bath, {
      seconds: 8.5,
      cues: [...Array.from({ length: 12 }, (_, i): Cue => [0.3 + i * 0.5, () => { sound.note(i % 2 ? 50 : 45, { voice: 'wood', dur: 0.12, vol: 0.14 }); sound.glide(300, 520, { dur: 0.2, vol: 0.04 }) }]), ...[2.4, 3.3, 4.2, 5.1, 6].map((s): Cue => [s, () => sparks.burst(tub.localToWorld(V(0, 0.4, 0)), { n: 8, colors: ['#ffffff', '#eef6f8'], up: 0.8, speed: 0.25, gravity: -0.35, life: 1.7, size: 0.07 })]), [3.4, () => sound.tune('72:.5 74:.5 76:1 72:.5 76:.5 79:1.5', { bpm: 150, voice: 'glass' })], [6.6, () => sound.tune('91:.2 91:.3', { bpm: 200, voice: 'brass', vol: 0.05 })]],
      play(t) { flow(t, 0.34); const warm = hold(t, 2.2, 3, 7.4, 8.2); arm.rotation.x = -2.4 * warm + 0.5 * Math.sin(t * 7) * warm; bather.position.y = -0.07 + 0.02 * Math.sin(t * 3) * warm; bather.rotation.z = 0.12 * Math.sin(t * 2.6) * warm; duck.position.set(-0.17 + 0.05 * Math.sin(t * 1.3), 0.27 + 0.01 * Math.sin(t * 4) + 0.12 * hop(t, 6.6, 7), 0.02); duck.rotation.y = t * 0.7 },
      idle(t) { flow(t, 0.1); duck.position.y = 0.27 + 0.008 * Math.sin(t * 3) }, focus: 0.13, look: [0, 0.35, 0.1], photo: 4.6,
    })

    // ---------- houses and trees ----------
    const taken: [number, number, number][] = [[0.95, -3.7, 1.15], [0.35, -1.6, 0.72], [0.1, -0.7, 0.6], [-1.75, -1.3, 0.92], [-4.35, -1.1, 1.0], [-5.3, -2.8, 0.55], [-3.1, -2.7, 0.5], [3.35, 0.85, 1.1], [4.3, 1.1, 0.5], [1.35, 0.75, 0.75], [HX, HZ - 0.3, 2.3], [HOLE[0], HOLE[1] + 1.5, 1.9], [-0.3, 3.35, 0.7], [0.25, 7.3, 0.95], [0.3, -4.5, 0.6], [1.8, -3.2, 0.6]]
    const away = (x: number, z: number) => { let best = 99, dir = 0; for (const w of [...WAYS, RAIL]) for (let i = 1; i < w.length; i++) { const [a, b] = w[i - 1], [c, d] = w[i], l = (c - a) ** 2 + (d - b) ** 2, k = Math.min(1, Math.max(0, ((x - a) * (c - a) + (z - b) * (d - b)) / l)), q = Math.hypot(x - lerp(a, c, k), z - lerp(b, d, k)); if (q < best) { best = q; dir = Math.atan2(lerp(a, c, k) - x, lerp(b, d, k) - z) } } return [best, dir] as const }
    const bridgeGap = (x: number, z: number) => { const [[a, b], [c, d]] = E18, l = Math.hypot(c - a, d - b); return Math.abs((c - a) * (b - z) - (a - x) * (d - b)) / l > 0.55 }
    const free = (x: number, z: number, r: number) => taken.every(([a, b, c]) => Math.hypot(x - a, z - b) > c + r) && wet(x, z) > (r > 0.2 ? 0.34 : 0.18) + r && Math.hypot(x, z) < R - 0.45 - r && bridgeGap(x, z), flat = (x: number, z: number) => Math.abs(height(x + 0.3, z) - height(x - 0.3, z)) + Math.abs(height(x, z + 0.3) - height(x, z - 0.3)) < 0.35
    const HOUSE = ['#f3ead8', '#d9a95a', '#b9583f', '#f6f3ea', '#e8d6a8', '#8fa58a', '#c98a5a', '#fbfaf5'], BLOCK = ['#e6d2b0', '#d9b48a', '#c98f70', '#e9e4da', '#cfd5d6', '#b8674c']
    for (let i = 0; i < 2600; i++) {
      const x = (dice(i, 11) * 2 - 1) * 10.6, z = (dice(i, 12) * 2 - 1) * 10.6, d0 = Math.hypot(x - 0.2, z - 0.4), big = d0 < 5.2 && dice(i, 13) > 0.3; if (height(x, z) > 1 || !free(x, z, big ? 0.4 : 0.27) || !flat(x, z)) continue
      const [d, dir] = away(x, z); if (d < (big ? 0.58 : 0.46) || d > (d0 < 6 ? 1.5 : 0.75)) continue
      const y = height(x, z) - 0.06; taken.push([x, z, big ? 0.44 : 0.32]); const front = z > 1 && x > -6 && x < 3 // nothing tall between the camera and the river
      if (big) kit.block(root, BLOCK[Math.floor(dice(i, 15) * 6)], 0.76, (front ? 0.42 : 0.5) + (front ? 0.14 : 0.36) * dice(i, 14), 0.6, x, z, { y, turn: dir }); else kit.house(root, HOUSE[Math.floor(dice(i, 15) * 8)], x, z, { w: 0.42, d: 0.54, h: 0.34, y, turn: dir, roof: ['#8a4c3a', '#5a4a4a', '#9a5a42', '#59626b'][i % 4], chimney: i % 3 > 0 })
    }
    // Strømsø church, the station and the football ground.
    { const g = kit.group(root, 0.25, height(0.25, 7.3), 7.2); g.rotation.y = 0.3; kit.box(g, '#f6f3ea', 0.6, 0.45, 1, 0, 0, -0.2); kit.cut(g, '#f6f3ea', [[-0.3, 0], [0.3, 0], [0, 0.3]], 1, 0, 0.45, -0.2); for (const s of [-1, 1]) { kit.box(g, '#59626b', 0.46, 0.04, 1.08, s * 0.16, 0.6, -0.2).rotation.z = -s * 0.785; for (let i = 0; i < 3; i++) kit.box(g, kit.window, 0.03, 0.24, 0.1, s * 0.3, 0.12, -0.5 + i * 0.3) } kit.box(g, '#f6f3ea', 0.28, 0.85, 0.28, 0, 0, 0.36); kit.cone(g, '#59626b', 0.23, 0.6, 0, 0.85, 0.36, 4).rotation.y = Math.PI / 4 }
    { const g = kit.group(root, -0.55, height(-0.4, 3.2), 3.2); g.rotation.y = -0.45; kit.box(g, '#e6c98e', 0.95, 0.34, 0.36); kit.box(g, '#e6c98e', 0.32, 0.46, 0.4); for (let i = 0; i < 6; i++) kit.box(g, kit.window, 0.08, 0.15, 0.37, -0.4 + i * 0.16, 0.1, 0); kit.box(g, '#7a4a3a', 1.02, 0.05, 0.42, 0, 0.34, 0); kit.box(g, '#7a4a3a', 0.38, 0.05, 0.46, 0, 0.46, 0) }
    for (let i = 0; i < 2600; i++) {
      const x = (dice(i, 1) * 2 - 1) * R, z = (dice(i, 2) * 2 - 1) * R, d = Math.hypot(x, z), y = height(x, z), up = y > 1.5; if (d > R - 0.3 || !free(x, z, up ? 0.02 : 0.13) || (!up && !flat(x, z)) || height(x - 0.2, z - 0.2) > y + 0.5 || height(x + 0.2, z - 0.2) > y + 0.5 || height(x, z + 0.25) < y - 0.6 || away(x, z)[0] < 0.36 || (up ? false : d < 7 && dice(i, 3) < 0.8) || (Math.hypot(x - HOLE[0], z - HOLE[1]) < 2.35) || y > 4.8) continue; if (up && y < 3.2 && dice(i, 4) > 0.5) continue
      taken.push([x, z, 0.1]); if (up ? dice(i, 5) > 0.12 : dice(i, 5) > 0.72) kit.spruce(root, x, z, 0.42 + 0.34 * dice(i, 6), y - 0.05, { color: i % 2 ? '#37704a' : '#2f6344' }); else kit.tree(root, x, z, 0.4 + 0.18 * dice(i, 6), y - 0.04, ['#7db356', '#8fbf5e', '#6ca04e'][i % 3])
    }

    // ---------- every day ----------
    const boats = ['#c8372d', '#f4f1ea', '#e9b23b'].map((c) => kit.boat(root, 0, 0, { len: 0.44, color: c })), lane = new T.CatmullRomCurve3(E18.map(([x, z]) => V(x, 1.2, z))), auto = Array.from({ length: 6 }, (_, i) => { const g = kit.car(root, ['#f4f1ea', '#c8372d', '#2f6fb0', '#59626b', '#e9b23b', '#3f9a5a'][i]); g.scale.setScalar(0.42); return g }), train = [0, 1, 2].map((i) => { return vehicles.railcar(kit, kit.live(root), 'vy', { len: 0.54, h: 0.2, w: 0.16, nose: ([1, 0, -1] as const)[i] }) }), track = new T.CatmullRomCurve3(RAIL.map(([x, z]) => V(x, 0, z))), long = track.getLength(), p = V(0, 0, 0), swim = [0, 1, 2].map((i) => { const g = kit.live(root); kit.ball(g, '#f0c09a', 0.05, 0, 0.03, 0); kit.ball(g, ['#e2352c', '#ffd24a', '#3f9a5a'][i], 0.052, 0, 0.045, -0.005, 0.04); return g }), clouds = [[-6, -5, 0.8], [7, -6, 0.65]].map(([x, z, s]) => ({ g: kit.cloud(root, x, 7.2, z, s), x }))
    every((t) => {
      boats.forEach((b, i) => { const q = (t * 0.011 + i * 0.66) % 2, back = q > 1, k = 0.12 + 0.74 * (back ? 2 - q : q), v = river.curve.getPointAt(k, p), w = river.curve.getTangentAt(k), s = back ? -1 : 1; b.position.set(v.x - w.z * 0.36 * s, 0.04 + 0.01 * Math.sin(t * 2 + i), v.z + w.x * 0.36 * s); b.rotation.y = Math.atan2(-w.z * s, w.x * s) })
      auto.forEach((g, i) => { const s = i % 2 ? -1 : 1, k = (t * 0.05 + i / 6) % 1, v = lane.getPointAt(s > 0 ? k : 1 - k, p), w = lane.getTangentAt(0.5); g.position.set(v.x - w.z * 0.09 * s, 1.2, v.z + w.x * 0.09 * s); g.rotation.y = Math.atan2(-w.z * s, w.x * s); show(g, hold(k, 0, 0.03, 0.97, 1), 0.42) })
      const q = (t * 0.7) % (long * 2), back = q > long, d = back ? long * 2 - q : q; train.forEach((g, i) => { const k = Math.min(0.995, Math.max(0.005, (d + (1 - i) * 0.55 * (back ? -1 : 1)) / long)), v = track.getPointAt(k, p), w = track.getTangentAt(k); g.position.set(v.x, height(v.x, v.z) + 0.06, v.z); g.rotation.y = Math.atan2(-w.z, w.x) + (back ? Math.PI : 0); show(g, hold(k, 0.02, 0.05, 0.95, 0.98)) })
      swim.forEach((g, i) => g.position.set(-2.6 + 0.4 * i + 0.25 * Math.sin(t * 0.4 + i * 2), 0.03 + 0.012 * Math.sin(t * 3 + i), 0.12 + 0.18 * Math.cos(t * 0.4 + i * 2) + 0.12 * i)); clouds.forEach(({ g, x }, i) => (g.position.x = x + 0.7 * Math.sin(t * 0.07 + i * 3)))
    })
  },
})
