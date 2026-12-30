// What the big things on the map do when somebody reads about them. Everything is built towards the camera, which looks in from the sea.
import * as T from 'three'
import { TAU, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { doll, limb, show } from '../shared'
import { V, bather, bathhouse, caravan, faint, lawn, mast, plot, stroll, trolley, type Cue, type Stage } from './models'

type P = readonly [number, number]
export function sights(stage: Stage) {
  const { kit, sound, sparks, act } = stage

  // ---------- Grimeton: hello, America ----------
  {
    const { g } = plot(stage, 'grimeton'); lawn(kit, g, '#a5c765', 1.4, 3); const X = [-1.22, -0.74, -0.26, 0.22, 0.7, 1.18], H = 0.92, Z = -0.45
    for (const x of X) mast(kit, g, x, Z, H)
    // The wires sag from arm to arm, and one comes down to the house.
    for (const z of [-0.15, -0.05, 0.05, 0.15]) X.slice(1).forEach((x, i) => kit.tube(g, '#5d666e', [[X[i], H, Z + z], [(X[i] + x) / 2, H - 0.05, Z + z], [x, H, Z + z]], 0.004))
    const HX = 0.62, HZ = 0.2; kit.rod(g, '#5d666e', [1.18, H - 0.02, Z], [HX + 0.3, 0.26, HZ - 0.1], 0.005)
    const wall = '#f1ebe0', house = kit.group(g, HX, 0.01, HZ); kit.box(house, '#b9b2a6', 0.92, 0.03, 0.46); for (const s of [-1, 1]) { kit.box(house, wall, 0.88, 0.2, 0.03, 0, 0, s * 0.2); kit.box(house, wall, 0.03, 0.2, 0.42, s * 0.425, 0, 0) } for (const x of [-0.36, -0.24, -0.12, 0.12, 0.24, 0.36]) kit.box(house, kit.window, 0.05, 0.11, 0.012, x, 0.06, 0.212); kit.box(house, wall, 0.13, 0.26, 0.06, 0, 0, 0.2); kit.box(house, '#6d7f7a', 0.06, 0.13, 0.012, 0, 0, 0.232)
    const roof = kit.live(house); kit.box(roof, '#e4ddd0', 0.94, 0.025, 0.48, 0, 0.2, 0); kit.box(roof, '#8b8a88', 0.88, 0.02, 0.42, 0, 0.22, 0); kit.box(roof, wall, 0.07, 0.13, 0.07, 0.28, 0.22, -0.08)
    // The machine: a steel wheel between two halves of iron, a gear and a motor.
    const engine = kit.live(house), wheel = kit.live(engine, -0.1, 0.02, 0); { const w = kit.disk(wheel, '#c8d0d6', 0.2, 0.03, 0, 0, -0.015, 0.2, 32); w.rotation.x = Math.PI / 2; for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; kit.box(wheel, i % 4 ? '#7b858d' : '#d9483a', 0.02, 0.05, 0.036, Math.sin(a) * 0.16, Math.cos(a) * 0.16 - 0.025, 0).rotation.z = -a } const q = kit.disk(wheel, '#b98a3a', 0.05, 0.06, 0, 0, -0.03, 0.05, 14); q.rotation.x = Math.PI / 2 }
    for (let i = 0; i < 9; i++) { const a = Math.PI + (i / 8) * Math.PI; kit.box(engine, '#4a6b5c', 0.055, 0.05, 0.11, -0.1 + Math.cos(a) * 0.225, 0.02 + Math.sin(a) * 0.225 - 0.025, 0).rotation.z = a } kit.box(engine, '#4a6b5c', 0.2, 0.13, 0.2, 0.2, -0.11, 0); const motor = kit.disk(engine, '#5d8270', 0.09, 0.2, 0.1, 0.05, 0, 0.09, 16); motor.rotation.z = -Math.PI / 2; kit.box(engine, '#5a5550', 0.7, 0.03, 0.26, 0, -0.24, 0)
    // The man with the key.
    const desk = kit.group(g, -0.16, 0.01, 0.42); kit.box(desk, '#8a5a34', 0.26, 0.02, 0.14, 0, 0.13, 0); for (const s of [-1, 1]) kit.box(desk, '#6f4628', 0.02, 0.13, 0.12, s * 0.11, 0, 0); kit.box(desk, '#3a3438', 0.07, 0.012, 0.04, -0.03, 0.15, 0.01); const key = kit.live(desk, -0.05, 0.17, 0.01); kit.box(key, '#d9a93a', 0.08, 0.008, 0.012, 0.02, 0, 0); kit.ball(key, '#23232b', 0.013, 0.06, 0.012, 0)
    const man = doll(kit, g, '#2f4a6b', { hat: '#23364f', trousers: '#2f4a6b' }), arms = [-1, 1].map((s) => limb(kit, man, '#2f4a6b', s)); man.scale.setScalar(0.6); man.position.set(-0.2, 0.01, 0.27)
    // .... . .---   hej, which is hello
    const U = 0.17, T0 = 2.6, marks: { at: number; long: boolean }[] = []; { let u = 0; for (const c of ['....', '.', '.---']) { for (const m of c) { marks.push({ at: T0 + u * U, long: m === '-' }); u += m === '-' ? 4 : 2 } u += 2 } }
    const beads = marks.map(({ long }) => { const b = faint(kit.live(g)), c = kit.lit('#ff9d1f'), hot = kit.lit('#fff0b8'); if (long) { kit.rod(b, c, [-0.085, 0, 0], [0.085, 0, 0], 0.036); for (const s of [-1, 1]) kit.ball(b, c, 0.036, s * 0.085, 0, 0); kit.rod(b, hot, [-0.07, 0, 0.022], [0.07, 0, 0.022], 0.02) } else { kit.ball(b, c, 0.042); kit.ball(b, hot, 0.024, 0, 0, 0.026) } b.visible = false; return b })
    const lead = new T.CatmullRomCurve3([V(HX - 0.1, 0.45, HZ), V(HX + 0.3, 0.42, HZ - 0.12), V(1.18, H, Z + 0.02), V(0.7, H + 0.02, Z), V(0.22, H + 0.02, Z), V(-0.74, H + 0.02, Z), V(-1.22, H + 0.03, Z), V(-1.6, H + 0.2, Z + 0.35), V(-2.2, H + 0.5, 0.6), V(-3.4, H + 0.9, 1.6)], false, 'centripetal')
    const lamps = X.map((x) => { const l = faint(kit.live(g, x, H + 0.02, Z)); kit.ball(l, kit.lit('#ff5a3c'), 0.032); return l }), FLY = 3.4
    // The post that comes back: people write to say that they heard it.
    const cards = Array.from({ length: 9 }, (_, i) => { const c = faint(kit.live(g)); kit.box(c, i % 3 ? '#fffdf4' : '#dcecf4', 0.13, 0.085, 0.008, 0, -0.04, 0); kit.box(c, ['#c8402f', '#3f78b5', '#5f9a4a'][i % 3], 0.028, 0.03, 0.01, 0.043, 0.003, 0); for (const y of [-0.02, -0.005]) kit.box(c, '#7b7f86', 0.05, 0.005, 0.01, -0.025, y, 0); c.visible = false; return c })
    act('grimeton', g, {
      seconds: 15.5,
      cues: [[0.7, () => sound.glide(70, 260, { dur: 2, vol: 0.07, type: 'sawtooth' })], ...marks.map(({ at, long }): Cue => [at, () => sound.note(76, { voice: 'organ', dur: long ? U * 3 : U * 0.95, vol: 0.12 })]), [9.6, () => sound.tune('72:.5 76:.5 79:1', { bpm: 200, voice: 'glass', vol: 0.12 })], ...[10.1, 10.5, 10.9, 11.3, 11.7].map((q): Cue => [q, () => sound.hiss({ from: 2200, to: 900, dur: 0.12, vol: 0.09 })])],
      play(t) {
        const up = hold(t, 0.7, 1.5, 13.4, 14.4); roof.position.set(-0.02 * up, 0.34 * hold(t, 0.6, 1.2, 14, 14.8), -0.42 * hold(t, 1.0, 1.7, 13.5, 14.2)); roof.rotation.x = -0.5 * hold(t, 1.0, 1.7, 13.5, 14.2); engine.position.y = 0.24 * up; engine.visible = t > 0.5 && t < 15
        wheel.rotation.z = -(ramp(t, 1.2, 3) * t * 9)
        const m = marks.findIndex(({ at, long }) => t >= at && t < at + (long ? U * 3 : U)), down = m >= 0 ? 1 : 0; key.rotation.z = -0.14 * down; arms[1].rotation.x = -1.25 + 0.18 * down; arms[0].rotation.set(-2.7 * hold(t, 9.7, 10, 13, 13.5), 0, 0.3 * Math.sin(t * 8) * hold(t, 9.7, 10, 13, 13.5)); if (t > 9.6) arms[1].rotation.x = lerp(-1.25, -2.7, hold(t, 9.7, 10, 13, 13.5))
        man.rotation.y = 0.35 - 0.8 * hold(t, 7.8, 8.3, 13.2, 13.8); man.position.y = 0.01 + 0.05 * Math.abs(Math.sin(t * 7)) * hold(t, 11.8, 12, 13, 13.3)
        beads.forEach((b, i) => { const k = part(t, marks[i].at, marks[i].at + FLY); b.visible = k > 0 && k < 1; const p = lead.getPointAt(k), d = lead.getTangentAt(Math.min(k, 0.999)), s = 1.3 * pop(part(t, marks[i].at, marks[i].at + 0.25)) * (1 + 0.5 * ramp(k, 0.6, 0.8)) * (1 - ramp(k, 0.9, 1)); b.position.copy(p); b.scale.setScalar(Math.max(0.01, s)); b.rotation.set(0, Math.atan2(-d.z, d.x), Math.atan2(d.y, Math.hypot(d.x, d.z)), 'YXZ') })
        lamps.forEach((l) => { const near = beads.reduce((v, b) => (b.visible ? Math.max(v, 1 - b.position.distanceTo(l.position) / 0.2) : v), 0); l.scale.setScalar(0.5 + 1.1 * near) })
        cards.forEach((c, i) => { const a = 9.4 + i * 0.3, k = part(t, a, a + 1.2), e = 1 - (1 - k) ** 2, x1 = -0.62 + (i % 3) * 0.14, z1 = 0.42 + Math.floor(i / 3) * 0.13; c.visible = k > 0 && t < 15.1; c.position.set(lerp(-2.6, x1, e), lerp(1.9, 0.035 + i * 0.004, e) + 0.1 * Math.sin(k * 12) * (1 - k), lerp(1.2, z1, e)); c.rotation.set(-Math.PI / 2 * ramp(k, 0.75, 1) + 0.6 * Math.sin(k * 14 + i) * (1 - k), 0.5 * (1 - k), 0.2 * (dice(i, 2) - 0.5), 'YXZ'); c.scale.setScalar(Math.max(0.01, 1.15 * (1 - ramp(t, 14.4 + i * 0.03, 14.8 + i * 0.03)))) })
      },
      focus: 0.101, look: [0, 0.36, 0.28], walk: [[0, 0, 26]], photo: 6.6,
    })
  }

  // ---------- the bath house: in, out, in, and never mind the weather ----------
  {
    const { g, out } = plot(stage, 'bath', true), { deck } = bathhouse(kit, g)
    kit.box(g, '#c9ae86', 0.13, 0.025, 1.3, 0, deck - 0.03, -1.05); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { kit.rod(g, '#5c4a3c', [s * 0.05, -0.1, -0.52 - i * 0.22], [s * 0.05, deck, -0.52 - i * 0.22], 0.011); kit.rod(g, '#f7f4ec', [s * 0.062, deck, -0.52 - i * 0.22], [s * 0.062, deck + 0.075, -0.52 - i * 0.22], 0.006) } for (const s of [-1, 1]) kit.rod(g, '#f7f4ec', [s * 0.062, deck + 0.075, -0.45], [s * 0.062, deck + 0.075, -1.68], 0.007)
    // Snow for a few seconds, on everything that has a top.
    const snow = kit.live(g); for (const s of [-1, 1]) { kit.box(snow, '#fbfdff', 0.71, 0.03, 0.31, s * 0.6, deck + 0.215, -0.27); kit.box(snow, '#fbfdff', 0.035, 0.022, 0.5, s * 0.955, deck + 0.135, 0.12); for (const [x, w] of [[0.38, 0.2], [0.85, 0.22]]) kit.box(snow, '#fbfdff', w, 0.022, 0.035, s * x, deck + 0.105, 0.44); for (const z of [-0.37, 0.4]) kit.ball(snow, '#fbfdff', 0.088, s * 0.92, deck + (z < 0 ? 0.34 : 0.31), z, 0.055); kit.box(snow, '#fbfdff', 0.6, 0.008, 0.52, s * 0.62, deck, 0.13) } { const c = kit.cone(snow, '#fbfdff', 0.5, 0.12, 0, deck + 0.285, -0.06, 4); c.rotation.y = Math.PI / 4 } kit.ball(snow, '#fbfdff', 0.09, 0, deck + 0.56, -0.06, 0.055)
    const flakes = Array.from({ length: 6 }, (_, n) => { const f = faint(kit.live(g)); for (let i = 0; i < 16; i++) kit.ball(f, kit.lit('#ffffff'), 0.013 + 0.008 * dice(i, n), (dice(i, n + 1) - 0.5) * 2.5, (dice(i, n + 9) - 0.5) * 0.3, -0.5 + dice(i, n + 20) * 1.8); return f })
    const floes = Array.from({ length: 9 }, (_, i) => { const f = kit.live(g), r = 0.1 + 0.07 * dice(i, 4); kit.area(f, '#eef7fb', Array.from({ length: 7 }, (_, k): [number, number] => { const a = (k / 7) * TAU, q = r * (0.8 + 0.4 * dice(k, i)); return [Math.sin(a) * q, Math.cos(a) * q] }), { y: -0.01, h: 0.035, soft: false }); return { f, x: [-1.15, -0.72, -0.12, 0.16, 0.62, 1.12, -0.45, 0.42, 0.95][i], z: [0.78, 1.12, 0.78, 1.1, 1.18, 0.82, 1.38, 1.4, 1.36][i], side: i % 2 ? 1 : -1 } })
    const puffs = Array.from({ length: 10 }, (_, i) => { const p = faint(kit.live(g)); kit.ball(p, '#f4f6f6', 0.06); return { p, s: i % 2 ? 1 : -1, k: i / 10 } })
    const folk = Array.from({ length: 6 }, (_, i) => { const s = i < 3 ? -1 : 1, k = i % 3, b = bather(kit, g, i), rail = kit.live(g, s * (0.36 + 0.0 * k) + s * (k === 0 ? 0 : k === 1 ? 0.085 : 0.5), deck + 0.112, 0.452); kit.box(rail, b.color, 0.07, 0.012, 0.03); kit.box(rail, b.color, 0.07, 0.08, 0.008, 0, -0.075, 0.014); return { ...b, rail, s, k, door: [s * 0.6, -0.1] as P, edge: [s * (0.54 + 0.07 * k), 0.42] as P, sea: [s * (0.34 + 0.3 * k), 0.88 + 0.16 * (k % 2)] as P } })
    // One dip: out of the door, into the water, around a bit, and home. In winter everything goes faster.
    const DIPS = [[1.0, 2.1, 7.0], [10.0, 10.9, 12.9]], SPL = DIPS.flatMap(([, jump], n) => folk.map(({ sea, k, s }) => ({ at: jump + 0.62 + k * 0.28 + (s > 0 ? 0.14 : 0), sea, n })))
    act('bathhouse', g, {
      seconds: 15.5,
      cues: [...SPL.map(({ at, sea }): Cue => [at, () => { sound.hiss({ from: 1500, to: 300, dur: 0.35, vol: 0.13 }); sparks.burst(out(sea[0], 0.05, sea[1]), { n: 12, colors: ['#e6f6fa', '#a9dcea'], up: 1.1, speed: 0.55, size: 0.028 }) }]), [1.2, () => sound.tune('67:.5 69:.5 71:.5 74:1', { bpm: 190, voice: 'wood', vol: 0.12 })], [5.4, () => sound.hiss({ from: 500, to: 900, dur: 2.2, vol: 0.07 })], [6.1, () => sound.tune('84:.5 83:.5 79:.5 76:1', { bpm: 170, voice: 'glass', vol: 0.1 })], [8.6, () => sound.hiss({ from: 3200, to: 1800, dur: 1.4, vol: 0.09 })], [11.8, () => sound.tune('72:.5 76:.5 79:1', { bpm: 240, voice: 'brass', vol: 0.1 })]],
      play(t) {
        const w = hold(t, 5.4, 6.6, 13.1, 14.2); snow.visible = w > 0.01; snow.scale.set(1, 1, 1); snow.position.y = -0.045 * (1 - w)
        flakes.forEach((f, i) => { const k = (t * 0.5 + i / 6) % 1; f.visible = t > 5.2 + i * 0.12 && t < 13.4 + i * 0.1; f.position.set(0.08 * Math.sin(t + i), 1.25 - k * 1.2, 0.1 * Math.sin(t * 0.7 + i * 2)) })
        floes.forEach(({ f, x, z, side }, i) => { const k = hold(t, 5.6 + i * 0.1, 7.2 + i * 0.1, 13, 14.4 + i * 0.05); f.visible = k > 0.01; f.position.set(x + side * 0.9 * (1 - k), 0.004 * Math.sin(t * 2 + i) - 0.03 * (1 - ramp(k, 0, 0.3)), z); f.rotation.y = i + 0.4 * k + 0.05 * Math.sin(t + i) })
        puffs.forEach(({ p, s, k }) => { const q = (t * 0.55 + k) % 1, on = hold(t, 7.6, 8.4, 14, 14.8); p.visible = on > 0.02; p.position.set(s * 0.72 + 0.12 * q, deck + 0.33 + q * 0.42, -0.32); p.scale.setScalar(Math.max(0.01, on * (0.35 + 1.1 * q) * (1 - ramp(q, 0.7, 1)))) })
        folk.forEach(({ g: b, body, towel, rail, s, k, door, edge, sea }, i) => {
          const n = t < 9 ? 0 : 1, late = k * 0.28 + (s > 0 ? 0.14 : 0), [o, j, h] = DIPS[n].map((v, q) => v + (q === 2 ? late * 0.6 : late)), f = part(t, j, j + 0.62), wet = t > j && t < h + 0.5, fast = n ? 0.7 : 0.8
          b.visible = t > o && t < h + 0.5 + fast; body.visible = wet; towel.visible = !wet; rail.visible = wet; b.scale.setScalar(0.5); b.rotation.set(0, 0, 0)
          if (t < j) { const on = stroll(b, t, door, edge, o, j - 0.15, deck + 0.004); if (!on && t > j - 0.2) b.rotation.y = 0 }
          else if (f < 1) { b.position.set(lerp(edge[0], sea[0], f), lerp(deck, -0.14, f) + 0.24 * hop(f, 0, 1), lerp(edge[1], sea[1], f)); b.rotation.x = 0.35 * Math.sin(f * 3) }
          else if (t < h) { const a = (t - j) * (n ? 0.4 : 0.8) + i; b.position.set(sea[0] + 0.07 * Math.sin(a), -0.135 + 0.014 * Math.sin(t * 4 + i) + (t > 6.4 && !n ? 0.008 * Math.sin(t * 40) : 0), sea[1] + 0.05 * Math.cos(a)); b.rotation.y = 0.8 * Math.sin(a) }
          else if (t < h + 0.5) { const q = part(t, h, h + 0.5); b.position.set(lerp(sea[0], s * 0.61, Math.min(1, q * 2)), lerp(-0.14, deck, ramp(q, 0.4, 1)), lerp(sea[1], edge[1], q)); b.rotation.y = Math.PI }
          else stroll(b, t, [s * 0.61, edge[1]], door, h + 0.5, h + 0.5 + fast, deck + 0.004)
        })
      },
      focus: 0.097, look: [0, 0.16, 0.6], walk: [[0, -4, 34]], photo: 11.9,
    })
  }

  // ---------- Ullared: in with a list, out with a mountain ----------
  {
    const { g, out } = plot(stage, 'ullared'), Y = '#f4c62a'; lawn(kit, g, '#9dbb62', 1.3, 5); kit.box(g, '#a9a7a4', 2.02, 0.024, 1.0, 0, -0.004, 0.42)
    const shop = kit.group(g, 0, 0.01, -0.46); kit.box(shop, Y, 2.0, 0.4, 0.66); kit.box(shop, '#e2b41c', 2.02, 0.05, 0.68); kit.box(shop, '#f7f4ec', 2.02, 0.035, 0.68, 0, 0.34, 0); kit.box(shop, '#8d8f92', 1.94, 0.02, 0.6, 0, 0.4, 0); for (const [x, z] of [[-0.6, -0.1], [-0.2, 0.05], [0.3, -0.12], [0.72, 0.06]]) { kit.box(shop, '#c3c7ca', 0.2, 0.06, 0.14, x, 0.41, z); kit.disk(shop, '#7b8086', 0.045, 0.025, x, 0.47, z) }
    for (const x of [-0.46, 0.46]) { kit.box(shop, '#5b6670', 0.42, 0.25, 0.08, x, 0, 0.32); kit.box(shop, kit.glow('#ffe2a0', '#a9d4e2'), 0.36, 0.2, 0.09, x, 0.01, 0.325); kit.box(shop, '#23303a', 0.13, 0.19, 0.095, x, 0, 0.325); kit.box(shop, '#f7f4ec', 0.5, 0.025, 0.2, x, 0.26, 0.36) } for (const x of [-0.85, 0.0, 0.85]) kit.box(shop, kit.window, 0.16, 0.12, 0.012, x, 0.12, 0.332)
    for (let i = 0; i < 9; i++) kit.box(g, '#f7f4ec', 0.008, 0.026, 0.18, 0.12 + i * 0.11, -0.004, 0.82)
    // The queue has its own fence, so that it can be longer than the yard.
    const IN: P = [-0.46, -0.06], OUT: P = [0.46, -0.06], line = new T.CatmullRomCurve3([V(-1.75, 0, 0.95), V(-0.95, 0, 0.82), V(-0.2, 0, 0.8), V(-0.14, 0, 0.64), V(-0.45, 0, 0.55), V(-0.84, 0, 0.5), V(-0.86, 0, 0.33), V(-0.55, 0, 0.27), V(-0.46, 0, 0.12), V(IN[0], 0, IN[1])], false, 'centripetal'), L = line.getLength(), GAP = 0.27
    for (const z of [0.7, 0.42]) { for (let i = 0; i < 6; i++) kit.rod(g, '#7b8086', [-0.86 + i * 0.12 + (z < 0.5 ? 0.12 : 0), 0.02, z], [-0.86 + i * 0.12 + (z < 0.5 ? 0.12 : 0), 0.13, z], 0.007); const a = z < 0.5 ? 0.12 : 0; kit.rod(g, '#c8402f', [-0.86 + a, 0.12, z], [-0.26 + a, 0.12, z], 0.006) }
    const N = 7, folk = Array.from({ length: N }, (_, i) => { const c = ['#3f78b5', '#c9503f', '#5f9a5a', '#e58a2e', '#8a5fa8', '#2f8f8a', '#d9708a', '#6d7a86', '#b8862f'][i], d = doll(kit, g, c, { hair: ['#6d4630', '#e2c069', '#2b2430', '#c9c5bd'][i % 4], ...(i % 3 ? { skirt: ['#33506f', '#f0ead8', '#7a3f5f'][i % 3] } : {}) }), a = [-1, 1].map((s) => limb(kit, d, c, s, 0.13)); a.forEach((q) => (q.rotation.x = -1.2)); d.scale.setScalar(0.5); const cart = trolley(kit, g); return { d, cart } })
    // What they came for, and what they had not thought of.
    const pile = (i: number) => {
      const o = kit.live(folk[i].cart, 0, 0.1, 0.02), C = TOY; const box = (c: string, w: number, h: number, d: number, x: number, y: number, z = 0) => kit.box(o, c, w, h, d, x, y, z)
      if (i === 0) for (let k = 0; k < 9; k++) box(C[k % 6], 0.15 - 0.004 * k, 0.062, 0.18 - 0.008 * k, 0.014 * Math.sin(k * 2), k * 0.062)
      else if (i === 1) { box('#c98a4a', 0.14, 0.06, 0.2, 0, 0); kit.ball(o, '#b9793a', 0.13, 0, 0.18, 0, 0.14, 0.11); kit.ball(o, '#b9793a', 0.1, 0, 0.37, 0); for (const s of [-1, 1]) { kit.ball(o, '#b9793a', 0.04, s * 0.075, 0.45, 0); kit.ball(o, '#b9793a', 0.05, s * 0.13, 0.22, 0.05, 0.08); kit.ball(o, '#23232b', 0.013, s * 0.035, 0.39, 0.092) } kit.ball(o, '#e9c79a', 0.045, 0, 0.345, 0.075) }
      else if (i === 2) for (let k = 0; k < 14; k++) { const a = k * 2.4, r = 0.075 * (1 - k / 20); kit.disk(o, k % 4 === 3 ? '#cfe4ee' : '#fbfaf5', 0.045, 0.06, Math.cos(a) * r, 0.02 + k * 0.034, Math.sin(a) * r, 0.045, 10) }
      else if (i === 3) { box('#4f9fc9', 0.14, 0.09, 0.2, 0, 0); kit.ball(o, '#f58fb0', 0.13, 0, 0.17, 0, 0.075, 0.15); kit.tube(o, '#f58fb0', [[0, 0.18, 0.1], [0, 0.32, 0.17], [0, 0.44, 0.13], [0, 0.45, 0.06]], 0.032); kit.ball(o, '#f58fb0', 0.05, 0, 0.44, 0.07); kit.cone(o, '#2b2430', 0.022, 0.06, 0, 0.4, 0.02, 6).rotation.x = -2.2 }
      else if (i === 4) { box('#5f9a5a', 0.14, 0.1, 0.2, 0, 0); box('#e0503f', 0.13, 0.09, 0.17, 0, 0.1); kit.disk(o, '#8a6a4c', 0.045, 0.05, 0, 0.19, 0); kit.rod(o, '#c9a26e', [0, 0.2, 0], [0, 0.5, 0], 0.01); kit.lathe(o, '#fbe9b8', [[0.12, 0], [0.06, 0.13], [0, 0.13]], 0, 0.44, 0, 14) }
      else if (i === 5) { for (let k = 0; k < 6; k++) box(C[(k * 2 + 1) % 6], 0.13, 0.055, 0.19, 0, k * 0.055); kit.ball(o, '#f7f4ec', 0.09, 0, 0.42, 0); for (let k = 0; k < 5; k++) { const a = k * 1.256; kit.ball(o, C[k], 0.035, Math.cos(a) * 0.075, 0.42 + 0.05 * Math.sin(k * 2), Math.sin(a) * 0.075) } }
      else if (i === 6) { box('#e2c069', 0.05, 0.05, 0.05, 0, 0) } // he came for one thing, and he got it
      else for (let k = 0; k < 7; k++) box(C[(k + i) % 6], 0.14, 0.05 + 0.02 * (k % 2), 0.18, 0.012 * Math.cos(k * 3), k * 0.062)
      return o
    }
    const TOY = ['#e0503f', '#3f9fd0', '#f7f4ec', '#4fae7a', '#ef8a3a', '#8a5fa8'], piles = [0, 1, 2, 3, 4, 5, 6].map(pile), BAY: P[] = [[-0.04, 0.34], [0.9, 0.16], [0.2, 0.62], [0.72, 0.64], [0.3, 0.24], [1.0, 0.62], [0.5, 0.45]]
    // A caravan or two, for those who need another day.
    for (const [x, z, a, c] of [[-0.66, 1.36, 0.12, '#3f9fd0'], [0.0, 1.38, -0.08, '#e0503f'], [0.64, 1.36, 0.1, '#4fae7a']] as const) { const o = caravan(kit, g, c); o.position.set(x, 0.01, z); o.rotation.y = a }
    const walk = (i: number, k: number, back = false) => { const { d, cart } = folk[i], p = line.getPointAt(k), v = line.getTangentAt(Math.min(0.999, k)); d.position.set(p.x, 0.02, p.z); d.rotation.y = Math.atan2(v.x, v.z); cart.position.set(p.x + v.x * 0.14, 0.02, p.z + v.z * 0.14); cart.rotation.y = d.rotation.y; void back }
    const S0 = 5.0, EACH = 0.62
    const pose = (t: number, w: number) => folk.forEach(({ d, cart }, i) => {
      // In one after the other; out again one after the other; and at the end there is a new queue.
      const at = L - 0.24 - i * GAP, go = t < 13 ? Math.max(0, t - 1.0) * 0.62 : (t - 15.5) * 0.7, dist = at + go, o = S0 + i * EACH, bay = BAY[i], q = part(t, o, o + 0.9), off = part(t, 12.4 + i * 0.05, 13.6 + i * 0.05); let seen = true
      if (t < o && t < 13) { seen = dist < L - 0.02 && dist > 0.02; if (seen) { walk(i, dist / L); d.position.y += 0.012 * Math.abs(Math.sin((t > 1 ? t * 12 : w * 2) + i)) * (t > 1 ? 1 : 0.4) } }
      else if (i < 7 && off < 1) { const a: P = q < 1 ? OUT : bay, b: P = q < 1 ? bay : [1.42, 0.0 + 0.15 * [1, 0, 5, 6, 2, 4, 3][i]], k = q < 1 ? q : off, on = stroll(d, t, a, b, q < 1 ? o : 12.4 + i * 0.05, q < 1 ? o + 0.9 : 13.6 + i * 0.05, 0.02); if (!on) d.rotation.y = off > 0 ? Math.PI / 2 : [-1.1, 0.9, 1.2, -1, 0.8, -1.2, 1][i]; const r = d.rotation.y; cart.position.set(d.position.x + Math.sin(r) * 0.14, 0.02, d.position.z + Math.cos(r) * 0.14); cart.rotation.y = r; const s = 1 - ramp(k, 0.75, 1) * (off > 0 ? 1 : 0); d.scale.setScalar(Math.max(0.01, 0.5 * s)); cart.scale.setScalar(Math.max(0.01, s)); if (q === 1 && off === 0) d.position.y += 0.05 * Math.abs(Math.sin(t * 8 + i)) * hold(t, 10.4, 10.7, 11.9, 12.2) }
      else { seen = dist > 0.02 && t > 13.7; if (seen) { walk(i, dist / L); d.position.y += t < 15.4 ? 0.012 * Math.abs(Math.sin(t * 12 + i)) : 0 } d.scale.setScalar(0.5); cart.scale.setScalar(1) }
      if (t < o) { d.scale.setScalar(0.5); cart.scale.setScalar(1) }
      d.visible = cart.visible = seen; if (piles[i]) { piles[i].visible = t > o - 0.01 && off < 1 && t < 13.7; piles[i].scale.setScalar(0.82); piles[i].rotation.set(0.05 * Math.sin(t * 6 + i), 0, 0.09 * Math.sin(t * 5 + i * 2)) }
    })
    act('ullared', g, {
      seconds: 15.5,
      cues: [[0.9, () => sound.tune('79:.5 76:.5 72:1', { bpm: 170, voice: 'bell', vol: 0.12 })], ...Array.from({ length: 9 }, (_, i): Cue => [1.4 + i * 0.36, () => sound.hiss({ from: 1800, to: 1200, dur: 0.1, vol: 0.06 })]), ...Array.from({ length: 7 }, (_, i): Cue => [S0 + i * EACH, () => { sound.note(88, { voice: 'glass', dur: 0.12, vol: 0.12 }); sound.note([60, 62, 64, 67, 69, 72, 48][i], { voice: 'wood', dur: 0.15, vol: 0.18, delay: 0.25 }) }]), [10.5, () => { sound.tune('72:.5 72:.5 76:.5 79:1.5', { bpm: 230, voice: 'brass', vol: 0.1 }); sparks.burst(out(0.5, 0.5, 0.3), { n: 26, colors: ['#f4c62a', '#e0503f', '#3f9fd0', '#ffffff'], up: 1.4, speed: 0.8, size: 0.03 }) }]],
      play: (t) => pose(t, 0), idle: (t) => pose(0, t),
      focus: 0.096, look: [0.08, 0.1, 0.62], walk: [[0, 0, 31]], photo: 10.9,
    })
    void show
  }
}
