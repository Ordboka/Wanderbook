import * as T from 'three'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { doll, face, limb, show } from '../shared'
import { ground } from './ground'
import { blossom, cathedral, farm, giant, nest, stork } from './models'
import { V, type Cue, type Stage } from './sights'

export function secrets({ kit, root, sound, sparks, secret }: Stage) {
  const { spot } = ground()

  // ---------- the storks are back ----------
  {
    const s = spot('stork'), g = kit.live(root, s.x, s.y, s.z); farm(kit, g, -0.05, -0.3, { r: 0.56, i: 0 }); kit.disk(g, '#86b84e', 1.05, 0.03, 0, -0.015, 0, 1.02, 30)
    kit.disk(g, '#a9b85c', 0.42, 0.012, 0.42, 0.013, 0.56, 0.42, 22); const pond = kit.disk(g, kit.water('#4a8a98', '#a4d4d2'), 0.35, 0.012, 0.42, 0.016, 0.56, 0.35, 22); pond.scale.z = 0.8
    for (let i = 0; i < 16; i++) { const a = i * 1.1 + 2, r = 0.36 + 0.05 * dice(i, 2); kit.rod(g, '#7f9a45', [0.42 + Math.cos(a) * r, 0, 0.56 + Math.sin(a) * r * 0.82], [0.43 + Math.cos(a) * r, 0.1 + 0.08 * dice(i, 3), 0.56 + Math.sin(a) * r * 0.82], 0.008) }
    // The nest is on the south wing, where the camera is.
    const NX = -0.05, NY = 0.4, NZ = 0.137; nest(kit, g, NX, NY - 0.01, NZ, 0.21); const bird = stork(kit, g, 0.95), mate = stork(kit, g, 0.95), stick = kit.live(mate); kit.rod(stick, '#6f5a44', [0.32, 0.43, -0.1], [0.34, 0.41, 0.12], 0.01); bird.position.set(NX - 0.06, NY + 0.07, NZ); 
    const chicks = [0, 1, 2].map((i) => { const c = kit.live(g, NX - 0.1 + i * 0.1, NY + 0.05, NZ + 0.09); kit.ball(c, '#f2f0ea', 0.05, 0, 0.02, 0, 0.05); kit.ball(c, '#f2f0ea', 0.034, 0, 0.09, 0.01); const b = kit.live(c, 0, 0.09, 0.035); kit.cone(b, '#3a3438', 0.014, 0.06, 0, 0, 0, 5).rotation.x = Math.PI / 2; return { c, b } })
    const frog = kit.live(g); kit.ball(frog, '#5fae3a', 0.055, 0, 0.035, 0, 0.036, 0.045); for (const q of [-1, 1]) { kit.ball(frog, '#7cc650', 0.02, 0.03, 0.07, q * 0.022); kit.ball(frog, '#23232b', 0.009, 0.045, 0.074, q * 0.024); kit.ball(frog, '#4f9a30', 0.03, -0.03, 0.02, q * 0.045, 0.02, 0.015) } kit.disk(g, '#6aa34a', 0.07, 0.008, 0.3, 0.03, 0.6, 0.07, 10)
    const farmer = doll(kit, g, '#3f6fae', { hat: '#d9c48a', trousers: '#4a4650' }), wave = limb(kit, farmer, '#3f6fae', 1); farmer.scale.setScalar(0.62); farmer.position.set(-0.62, 0.01, 0.66)
    const path = new T.CatmullRomCurve3([V(2.2, 1.7, -0.9), V(1.4, 1.35, 0.5), V(0.6, 1.1, 0.7), V(NX + 0.35, NY + 0.45, NZ + 0.12), V(NX + 0.13, NY + 0.07, NZ)]), hunt = new T.CatmullRomCurve3([V(NX + 0.13, NY + 0.07, NZ), V(0.1, 0.75, 0.35), V(0.2, 0.45, 0.75), V(0.16, 0.02, 0.66)]), away = new T.CatmullRomCurve3([V(0.16, 0.02, 0.66), V(0.5, 0.6, 0.8), V(1.2, 1.2, 0.3), V(2.2, 1.7, -0.9)]), go = (c: T.CatmullRomCurve3, k: number, t: number) => { const p = c.getPointAt(k), d = c.getTangentAt(Math.min(0.999, k)); mate.position.copy(p); mate.rotation.y = Math.atan2(-d.z, d.x); const land = Math.min(ramp(k, 0, 0.1), 1 - ramp(k, 0.86, 1)); mate.spread(land, t * 9) }
    const CL: [number, number][] = [[4.0, 5.6]]
    secret('stork', g, {
      seconds: 14,
      cues: [[1.2, () => sound.hiss({ from: 500, to: 900, dur: 1.6, vol: 0.05 })], ...CL.flatMap(([a, b]) => Array.from({ length: Math.round((b - a) / 0.09) }, (_, i): Cue => [a + i * 0.09, () => sound.note(76 + (i % 2) * 2, { voice: 'wood', dur: 0.04, vol: 0.13 })])), ...[6, 6.3, 6.6].map((q, i): Cue => [q, () => sound.glide(900 + i * 150, 1300 + i * 150, { dur: 0.12, vol: 0.05 })]), [8.0, () => sound.glide(180, 120, { dur: 0.16, vol: 0.1 })], [8.6, () => sound.glide(180, 120, { dur: 0.16, vol: 0.1 })], [9.45, () => { sound.hiss({ from: 1200, to: 300, dur: 0.35, vol: 0.16 }); sparks.burst(V(s.x + 0.46, s.y + 0.06, s.z + 0.56), { n: 16, colors: ['#a4d4d2', '#e6f4f4'], up: 1.1, speed: 0.6 }) }], [11, () => sound.hiss({ from: 500, to: 900, dur: 1.4, vol: 0.05 })]],
      play(t) {
        // He comes home from Africa with one more stick. They say hello the way storks do, and then there are more of them.
        mate.visible = t > 0.6 && t < 13.2; stick.visible = t < 3.9
        if (t < 3.6) go(path, ramp(t, 0.6, 3.4) * 0.999, t); else if (t < 7) { mate.position.set(NX + 0.13, NY + 0.07, NZ); mate.rotation.y = lerp(Math.PI * 0.95, 0.3, 0); mate.spread(0) } else if (t < 11) go(hunt, ramp(t, 7, 8.3) * 0.999, t); else go(away, ramp(t, 11, 13.2) * 0.999, t)
        const c = hold(t, 3.8, 4.1, 5.4, 5.8); bird.spread(0.0); bird.rotation.y = lerp(-0.5, 0, hold(t, 2.4, 2.9, 7.4, 8)); bird.clatter(c, t); if (t > 3.6 && t < 7) mate.clatter(c, t + 0.02)
        if (t > 8.4 && t < 10.9) { mate.rotation.y = -0.0; const n = -1.5 * hold(t, 9.15, 9.4, 9.7, 10.1); mate.clatter(n / 1.5, 0) }
        chicks.forEach(({ c: q, b }, i) => { const k = hold(t, 5.9 + i * 0.3, 6.3 + i * 0.3, 12.6, 13.3); q.visible = k > 0.01; q.scale.setScalar(Math.max(0.01, pop(k) * 1.05)); q.position.y = NY + 0.03 + 0.05 * k; b.rotation.x = -0.8 - 0.3 * Math.sin(t * 9 + i * 2) })
        // The frog is faster.
        const dive = part(t, 9.1, 9.45); frog.position.set(lerp(0.3, 0.46, dive), 0.035 + 0.2 * hop(dive, 0, 1) - 0.12 * ramp(t, 9.4, 9.5) * (1 - ramp(t, 11.8, 12.4)) + 0.02 * (hop(t, 7.9, 8.1) + hop(t, 8.5, 8.7)), lerp(0.6, 0.52, dive)); if (t > 11.5) frog.position.set(0.3, 0.035 - 0.1 * (1 - ramp(t, 11.9, 12.5)), 0.6); frog.visible = t < 9.5 || t > 11.9; frog.rotation.y = 2.8
        face(farmer, 0.5, t > 0.8 ? -0.2 : 0.8); farmer.rotation.x = -0.12 * hold(t, 1, 1.4, 6.6, 7); wave.rotation.set(-2.7 * hold(t, 1.4, 1.8, 3.4, 3.8) - 2.7 * hold(t, 11.2, 11.5, 12.8, 13.2), 0, 0.4 * Math.sin(t * 9))
      },
      idle(t) { mate.visible = false; bird.spread(0); bird.rotation.y = -0.5 + 0.5 * Math.sin(t * 0.4); bird.clatter(Math.max(0, Math.sin(t * 0.7) - 0.75) * 4, t); chicks.forEach(({ c }) => (c.visible = false)) },
      focus: 0.1, look: [0.1, 0.42, 0.3], walk: [[0, 0, 28]], photo: 6.9,
    })
  }

  // ---------- the giant under the cathedral ----------
  {
    const s = spot('finn'), g = kit.live(root, s.x, s.y, s.z), stone = '#a9a498', dark = '#8b867b', T0 = 0.56, BAY = 0.46
    kit.disk(g, '#8dbb55', 1.02, 0.03, 0, -0.015, 0, 1.0, 30); kit.disk(g, '#cbbd97', 0.5, 0.01, 0.1, 0.014, 0.62, 0.48, 24)
    // The crypt, cut open like a doll's house: three bays of round arches.
    const crypt = kit.group(g, 0, 0, -0.3); kit.box(crypt, dark, 1.5, 0.03, 0.66, 0, 0.012, 0); kit.box(crypt, '#6f6a62', 1.5, T0, 0.05, 0, 0, -0.32); for (const x of [-0.75, 0.75]) kit.box(crypt, dark, 0.06, T0, 0.68, x, 0, 0); kit.box(crypt, '#7da650', 1.66, 0.05, 0.84, 0, T0 - 0.02, 0)
    const pillar = (x: number, z: number) => { kit.disk(crypt, stone, 0.042, 0.29, x, 0.04, z, 0.042, 12); kit.box(crypt, stone, 0.12, 0.03, 0.12, x, 0.03, z); kit.box(crypt, stone, 0.12, 0.05, 0.12, x, 0.31, z) }
    for (const z of [-0.18, 0.2]) { for (const x of [-BAY / 2, BAY / 2]) pillar(x, z); for (let i = -1; i < 2; i++) { const R = BAY / 2 - 0.05, a = Array.from({ length: 11 }, (_, k): [number, number] => [-R * Math.cos((k / 10) * Math.PI), 0.33 + R * 0.8 * Math.sin((k / 10) * Math.PI)]); kit.cut(crypt, z > 0 ? stone : dark, [[-BAY / 2, 0.33], ...a, [BAY / 2, 0.33], [BAY / 2, T0 - 0.02], [-BAY / 2, T0 - 0.02]], 0.07, i * BAY, 0, z) } }
    const lamp = kit.live(g, 0, 0.33, -0.36); kit.ball(lamp, kit.lit('#ffd98a'), 0.025); kit.halo(lamp, '#ffc870', 0.8, 0, 0, 0.1, { always: true, strength: 0.35 })
    const church = kit.live(g, 0, T0 + 0.03, -0.3); cathedral(kit, church).scale.setScalar(1.02)
    // Two of each: one that lives, and one that has stood here for nine hundred years.
    const HUG = V(-BAY / 2 - 0.125, 0.045, -0.04), HER = V(BAY / 2 + 0.115, 0.045, -0.04), SMALL = 0.4, statues = [giant(kit, g, true), giant(kit, g, true, true)], [finn, wife] = [giant(kit, g), giant(kit, g, false, true)]
    statues.forEach((o, i) => { o.g.position.copy(i ? HER : HUG); o.g.rotation.y = i ? -0.95 : 1.05; o.g.scale.setScalar(i ? 0.34 : SMALL); o.hug(i ? 0.25 : 1) })
    kit.ball(g, '#7fb648', 0.27, 0.72, -0.05, 0.42, 0.17, 0.22) // the hill she sings on
    const lars = doll(kit, g, '#f1ece0', { skirt: '#2f2a30', hair: '#8a6a48' }), arms = [-1, 1].map((q) => limb(kit, lars, '#f1ece0', q)); kit.disk(lars, '#e8bd98', 0.05, 0.012, 0, 0.533, -0.02)
    const sun = kit.live(g), moon = kit.live(g); kit.ball(sun, kit.lit('#ffd23f'), 0.085); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; kit.rod(sun, kit.lit('#ffb52e'), [Math.cos(a) * 0.1, Math.sin(a) * 0.1, 0], [Math.cos(a) * 0.14, Math.sin(a) * 0.14, 0], 0.011) } kit.cut(moon, kit.lit('#e9edf6'), [...Array.from({ length: 13 }, (_, k): [number, number] => { const a = -1.9 + k * 0.317; return [-Math.cos(a) * 0.1, Math.sin(a) * 0.1] }), ...Array.from({ length: 11 }, (_, k): [number, number] => { const a = 1.55 - k * 0.31; return [0.045 - Math.cos(a) * 0.09, Math.sin(a) * 0.082] })], 0.03)
    const say = (text: string, h: number, bg = '#fffdf4', ink = '#33251d') => { const o = kit.live(g); kit.sign(o, text, h, 0, 0, 0, { bg, ink }); return o }, wrong = [say('GUNNAR?', 0.12), say('MAGNUS?', 0.12)], name = say('FINN!', 0.24, '#c8402f', '#fff6df'), song = say('…Finn…', 0.1, '#e6efd4', '#4f6b34'), notes = [0, 1, 2].map((i) => { const o = kit.live(g), c = ['#5a3f8a', '#b8402f', '#2f6f9a'][i]; kit.ball(o, c, 0.024, 0, 0, 0, 0.018, 0.012); kit.box(o, c, 0.008, 0.09, 0.008, 0.02, 0, 0); kit.box(o, c, 0.035, 0.015, 0.008, 0.036, 0.075, 0); return o })
    const BUILD = [1.8, 2.5, 3.2], WORK = V(-0.72, 0.014, 0.42), ASK = [5.6, 6.5], SHOUT = 9.9, FREEZE = 14.1
    secret('finn', g, {
      seconds: 17,
      cues: [[0.2, () => sound.hiss({ from: 700, to: 200, dur: 0.7, vol: 0.12 })], ...BUILD.map((q, i): Cue => [q, () => { sound.note(33 + i * 5, { voice: 'wood', dur: 0.3, vol: 0.34 }); sparks.burst(V(s.x, s.y + T0 + 0.15, s.z + 0.05), { n: 12, colors: ['#cfc8b8', '#a9a498'], up: 0.8, speed: 0.9 }) }]), [4.1, () => sound.note(79, { voice: 'glass', dur: 0.8, vol: 0.14 })], [4.5, () => sound.note(72, { voice: 'glass', dur: 0.8, vol: 0.14 })], ...ASK.flatMap((q): Cue[] => [[q, () => sound.glide(300, 420, { dur: 0.25, vol: 0.1 })], [q + 0.45, () => sound.tune('41:.5 38:1', { bpm: 200, voice: 'brass', vol: 0.12 })]]), [7.5, () => sound.tune('76:1 74:.5 72:1 74:.5 76:1 72:.5 69:1.5', { bpm: 170, voice: 'bell', vol: 0.12 })], [SHOUT, () => { sound.tune('67:.3 79:1', { bpm: 170, voice: 'brass', vol: 0.18 }); sound.note(43, { voice: 'organ', dur: 0.9, vol: 0.14 }) }], [10.5, () => sound.glide(190, 70, { dur: 0.9, type: 'sawtooth', vol: 0.14 })], ...[12.3, 12.75, 13.2, 13.65].map((q, i): Cue => [q, () => { sound.note(30 + (i % 2) * 2, { voice: 'wood', dur: 0.3, vol: 0.32 }); sparks.burst(V(s.x + (i % 2 ? 0.3 : -0.3), s.y + T0 + 0.05, s.z + 0.12), { n: 9, colors: ['#cfc8b8', '#a9a498'], up: 0.3, speed: 0.6 }) }]), [FREEZE, () => { sound.note(84, { voice: 'glass', dur: 1.4, vol: 0.2 }); sound.note(36, { voice: 'organ', dur: 1.2, vol: 0.14 }); for (const p of [HUG, HER]) sparks.burst(V(s.x + p.x, s.y + 0.25, s.z + p.z), { n: 14, colors: ['#d8d3c6', '#a9a498', '#ffffff'], up: 0.5, speed: 0.5 }) }]],
      play(t) {
        const old = t < 0.05 || t >= FREEZE; statues.forEach(({ g: o }, i) => { const k = old ? 1 : 1 - ramp(t, 0.1, 0.5); show(o, k, i ? 0.34 : SMALL) })
        // Three armfuls, and there is a cathedral. At the end he does his best to undo it.
        const up = t < 0.05 ? 1 : t < 1.5 ? 1 - ramp(t, 0.1, 0.8) : BUILD.reduce((m, q) => m + pop(part(t, q, q + 0.35)) / 3, 0), shake = hold(t, 12.2, 12.5, 13.8, FREEZE); church.visible = up > 0.01; church.scale.y = Math.max(0.01, up); church.rotation.z = 0.035 * shake * Math.sin(t * 28); church.position.y = T0 + 0.03 + 0.012 * shake * Math.abs(Math.sin(t * 28))
        const heave = BUILD.reduce((m, q) => m + hold(t, q - 0.4, q - 0.12, q, q + 0.25), 0), flee = ramp(t, 10.9, 12), price = hold(t, 3.9, 4.3, 10, 10.3), mad = hold(t, 10.0, 10.2, 10.9, 11.2)
        const pos = V(0, 0, 0).lerpVectors(WORK, HUG, flee); if (flee > 0 && flee < 1) pos.z += 0.25 * Math.sin(flee * Math.PI); finn.g.position.copy(pos); finn.g.position.y += 0.05 * mad * Math.abs(Math.sin(t * 16)) + 0.04 * heave
        show(finn.g, t > 0.8 && t < FREEZE ? pop(part(t, 0.8, 1.2)) : 0, lerp(0.92, SMALL, flee)); finn.g.rotation.y = lerp(lerp(0.5, 1.7, hold(t, 3.4, 3.8, 10.7, 11)), 1.05, flee) - 1.0 * heave + 0.02 * shake * Math.sin(t * 28); finn.head.rotation.y = 0.55 * ASK.reduce((m, q) => m + hold(t, q + 0.35, q + 0.45, q + 0.8, q + 0.9) * Math.sin((t - q) * 17), 0)
        finn.arms.forEach((a, i) => { a.rotation.set(-2.7 * heave - 1.45 * price * (1 - mad), 0, (i ? 1 : -1) * (0.25 + 0.35 * price + 2.5 * mad)) }); if (flee > 0.5) finn.hug(ramp(flee, 0.5, 1))
        const drop = ramp(t, SHOUT + 0.05, SHOUT + 0.4); [sun, moon].forEach((o, i) => { show(o, t > 4 + i * 0.4 && t < 10.4 ? pop(part(t, 4 + i * 0.4, 4.35 + i * 0.4)) * (1 - drop) : 0); o.position.set(-0.36 - i * 0.02 + (i ? 0.3 : 0), 1.0 + 0.03 * Math.sin(t * 3 + i * 2) + 0.35 * drop, 0.42 + i * 0.05); o.rotation.z = i ? 0 : t * 0.8 })
        // Lars asks, listens, and then he knows.
        const there = hold(t, 1.0, 1.4, 15.9, 16.6), listen = hold(t, 7.3, 7.6, 9.3, 9.6), worry = hold(t, 4.3, 4.6, 5.3, 5.5), joy = hold(t, SHOUT, SHOUT + 0.15, 11.2, 11.6), bless = hold(t, 14.6, 15, 15.6, 15.9)
        show(lars, there, 0.66); lars.position.set(0.12 + 0.12 * listen, 0.022 + 0.06 * joy * Math.abs(Math.sin(t * 9)), 0.68); lars.rotation.y = lerp(lerp(-0.9, 1.2, listen), 0.1, Math.max(joy, 0)) + (t > 11.6 ? 0.0 : 0) - 0.5 * bless; lars.rotation.z = -0.18 * listen + 0.05 * worry * Math.sin(t * 24)
        arms.forEach((a, i) => { a.rotation.set(-2.6 * worry - 1.5 * bless - (i ? 0.5 : 2.5) * listen - 2.7 * joy - 1.2 * ASK.reduce((m, q) => m + hold(t, q, q + 0.12, q + 0.3, q + 0.5), 0) * i, 0, (i ? 1 : -1) * (0.1 + 0.4 * joy)) })
        wrong.forEach((o, i) => { const q = ASK[i], f = part(t, q + 0.5, q + 0.8); show(o, t > q && t < q + 0.8 ? pop(part(t, q, q + 0.2)) * (1 - f) : 0); o.position.set(0.18, 0.5 - 0.25 * f, 0.72); o.rotation.z = -0.5 * f }); show(name, t > SHOUT && t < 11.5 ? pop(part(t, SHOUT, SHOUT + 0.22)) * (1 - ramp(t, 11.2, 11.5)) : 0); name.position.set(0.16, 0.58, 0.74); name.rotation.z = 0.07 * boing(t, SHOUT)
        // The lullaby gives him away. Then there is nothing left to sing about.
        const run = ramp(t, 11.2, 12.2), seat = V(0.72, 0.1, 0.44); wife.g.position.lerpVectors(seat, HER, run); if (run > 0 && run < 1) wife.g.position.z += 0.2 * Math.sin(run * Math.PI); show(wife.g, t > 6.7 && t < FREEZE ? part(t, 6.7, 7.1) : 0, lerp(0.42, 0.34, run)); wife.g.rotation.y = lerp(-0.35, -0.95, run); wife.g.rotation.z = 0.08 * Math.sin(t * 3.2) * hold(t, 7, 7.4, 9.6, 9.9); wife.hug(0.25)
        notes.forEach((o, i) => { const f = ((t - 7.5) * 0.7 + i / 3) % 1; show(o, t > 7.5 + i * 0.3 && t < 9.7 ? Math.min(1, 5 * f, 5 * (1 - f)) : 0); o.position.set(0.66 - 0.4 * f, 0.5 + 0.28 * f + 0.02 * Math.sin(t * 6 + i), 0.52) }); show(song, t > 8.3 && t < 9.8 ? pop(part(t, 8.3, 8.55)) * (1 - ramp(t, 9.5, 9.8)) : 0); song.position.set(0.66, 0.62, 0.52)
      },
      focus: 0.12, look: [0, 0.05, 0.55], walk: [[0, 0, 22]], photo: 10.35,
    })
  }

  // ---------- fifteen minutes ----------
  {
    const s = spot('quarter'), g = kit.live(root, s.x, s.y, s.z), hall = kit.group(g, 0, 0, -0.42), white = '#f7f4ec', shade = '#dcd8cc'
    kit.disk(g, '#8dbb55', 0.93, 0.03, 0, -0.015, 0, 0.9, 30)
    // The white palace of the university, with sphinxes on the roof.
    kit.box(hall, white, 1.1, 0.36, 0.36); kit.box(hall, white, 0.4, 0.44, 0.44, 0, 0, 0.02); for (const [w, h, d, z] of [[1.14, 0.36, 0.4, 0], [0.44, 0.44, 0.48, 0.02]]) kit.box(hall, shade, w, 0.03, d, 0, h, z); for (let i = 0; i < 6; i++) kit.disk(hall, white, 0.017, 0.38, -0.16 + i * 0.064, 0.03, 0.27, 0.015, 8); kit.box(hall, shade, 0.44, 0.03, 0.14, 0, 0, 0.29); kit.cut(hall, white, [[-0.22, 0], [0.22, 0], [0, 0.09]], 0.1, 0, 0.47, 0.228)
    for (const x of [-0.46, -0.35, -0.25, 0.25, 0.35, 0.46]) for (const y of [0.05, 0.2]) kit.box(hall, kit.window, 0.05, 0.09, 0.012, x, y, 0.182); for (const x of [-1, 1]) { kit.ball(hall, shade, 0.06, x * 0.49, 0.42, 0.08, 0.03, 0.03); kit.ball(hall, shade, 0.03, x * 0.49 + 0.04, 0.46, 0.08) }
    const basin = kit.group(g, -0.62, 0, 0.28); kit.disk(basin, '#cfc9ba', 0.16, 0.05, 0, 0, 0, 0.17, 16); kit.disk(basin, kit.water('#4a90a8', '#b4e0e6'), 0.135, 0.055, 0, 0, 0, 0.135, 16); kit.rod(basin, '#cfc9ba', [0, 0, 0], [0, 0.15, 0], 0.02); kit.disk(basin, '#cfc9ba', 0.05, 0.02, 0, 0.14, 0, 0.07, 12)
    for (const x of [-0.8, 0.82]) blossom(kit, g, x, -0.18, 0, 0.42)
    // Lessons are outside today. It is May.
    const desk = kit.group(g, 0, 0, 0.04); kit.box(desk, '#7a5236', 0.13, 0.15, 0.08); kit.box(desk, '#8f6242', 0.16, 0.02, 0.11, 0, 0.15, 0)
    const SEATS = Array.from({ length: 10 }, (_, i): [number, number] => [((i % 5) - 2) * 0.17, 0.42 + Math.floor(i / 5) * 0.2]); for (const z of [0.42, 0.62]) { kit.box(g, '#a87a4c', 0.88, 0.02, 0.08, 0, 0.075, z); for (const x of [-0.38, 0, 0.38]) kit.box(g, '#7a5236', 0.03, 0.075, 0.06, x, 0, z) }
    const prof = doll(kit, g, '#4d4038', { hair: '#d9d6cf', trousers: '#4d4038' }), arms = [-1, 1].map((k) => limb(kit, prof, '#4d4038', k)); prof.scale.setScalar(0.62); prof.position.set(0, 0.02, -0.07)
    const LAZE: [number, number, number][] = [[-0.62, 0.62, 0.6], [-0.34, 0.2, 2.2], [0.66, 0.3, 5.4], [0.78, 0.42, 4.2], [0.5, 0.13, 1], [-0.76, 0.02, 1.2], [0.58, 0.72, 3.4], [-0.3, 0.8, 4.8], [0.36, 0.82, 0.8], [-0.44, 0.44, 5]], pupils = LAZE.map(([x, z, a], i) => { const c = ['#3f78b5', '#e0b84c', '#c9503f', '#5f8a5a', '#8a5fa8', '#e8e2d4', '#e58a2e', '#4a9aa0', '#d9708a', '#6d5a48'][i], d = doll(kit, g, c, { hair: ['#6d4630', '#e2c069', '#23232b', '#a8623a'][i % 4], skin: ['#f0c09a', '#e0a878', '#a8703f'][i % 3] }); if (i % 3 !== 1) { kit.disk(d, '#ffffff', 0.09, 0.03, 0, 0.51, 0, 0.1, 12); kit.box(d, '#23232b', 0.13, 0.015, 0.06, 0, 0.5, 0.09) } return { d, x, z, a, lie: i % 3 === 1 } })
    const cast = kit.live(g), face1 = kit.live(cast, 0, 0.8, -0.12); kit.disk(face1, '#3b3f4a', 0.29, 0.04, 0, 0, -0.03, 0.29, 32).rotation.x = Math.PI / 2; kit.disk(face1, '#fffdf5', 0.26, 0.04, 0, 0, -0.018, 0.26, 32).rotation.x = Math.PI / 2; for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; kit.box(face1, '#23232b', i % 3 ? 0.012 : 0.024, 0.045, 0.01, Math.sin(a) * 0.215, Math.cos(a) * 0.215 - 0.022, 0.025) }
    const slice = kit.mesh(face1, new T.CircleGeometry(0.2, 20, 0, Math.PI / 2), '#f3d21f', 0, 0, 0.024), hour = kit.live(face1, 0, 0, 0.032), minute = kit.live(face1, 0, 0, 0.042); slice.name = 'the quarter'; kit.box(hour, '#23232b', 0.028, 0.13, 0.01); kit.box(minute, '#c8402f', 0.018, 0.2, 0.01)
    const G0 = 8.0
    secret('quarter', g, {
      seconds: 13.5,
      cues: [...[1.2, 1.75, 2.3].map((q): Cue => [q, () => { sound.note(50, { voice: 'bell', dur: 1.2, vol: 0.2 }); sound.note(62, { voice: 'bell', dur: 0.8, vol: 0.08 }) }]), ...Array.from({ length: 10 }, (_, i): Cue => [3.2 + i * 0.45, () => sound.note(i % 2 ? 72 : 76, { voice: 'wood', dur: 0.05, vol: 0.08 })]), [7.9, () => sound.note(79, { voice: 'bell', dur: 0.6, vol: 0.14 })], [8.05, () => { sound.hiss({ from: 500, to: 1600, dur: 0.8, vol: 0.12 }); sound.tune('60:.25 62:.25 64:.25 65:.25 67:.25 69:.25 71:.25 72:.5', { bpm: 170, voice: 'wood', vol: 0.14 }) }], [9.3, () => sound.note(48, { voice: 'wood', dur: 0.2, vol: 0.2 })], [10, () => sound.tune('55:.5 57:.5 55:.5 52:.5 55:1', { bpm: 220, voice: 'brass', vol: 0.07 })]],
      play(t) {
        // Ten o'clock: nothing happens, for a quarter of an hour. Then all of it happens at once.
        const m = ramp(t, 3, 7.9), up = hold(t, 0.3, 0.9, 12.3, 13); cast.visible = t > 0; show(face1, up); minute.rotation.z = -m * (Math.PI / 2); hour.rotation.z = -(10 / 12) * TAU - m * 0.13; slice.scale.setScalar(1); slice.visible = true
        const wait = hold(t, 1.2, 1.6, 7.6, 8); prof.rotation.y = wait * 0.5 * Math.sin((t - 1.4) * 1.3); arms[0].rotation.set(-1.7 * wait * (0.5 + 0.5 * Math.sin(t * 1.3)), 0, 0.5 * wait); arms[1].rotation.set(-2.2 * hold(t, 9.7, 10, 12, 12.4) - 0.3 * Math.sin(t * 7) * hold(t, 9.7, 10, 12, 12.4), 0, 0.2)
        pupils.forEach(({ d, x, z, a, lie }, i) => {
          const q = G0 + 0.05 * i, k = ramp(t, q, q + 0.85), back = ramp(t, 12.1 + i * 0.03, 13.2 + i * 0.02), f = k * (1 - back), [u, v] = SEATS[(i * 7) % 10], run = f > 0.01 && f < 0.99 ? 1 : 0
          d.scale.setScalar(0.52); d.position.set(lerp(x, u, f), 0.02 + 0.06 * Math.abs(Math.sin(t * 16 + i)) * run + 0.045 * f + (lie ? 0.05 * (1 - f) * (1 - run) : 0) + (lie ? 0 : 0.012 * Math.abs(Math.sin(t * 2 + i)) * hold(t, 1, 1.3, 7.8, 8)), lerp(z, v, f) + 0.25 * Math.sin(Math.PI * f) * (v > 0.5 ? 1 : 0)); d.rotation.set(lie ? -1.45 * (1 - ramp(t, q - 0.15, q + 0.05) * (1 - ramp(t, 13, 13.35))) : 0, lerp(a, Math.PI, f), 0)
        })
      },
      focus: 0.1, look: [0, 0.46, 0.15], walk: [[0, 0, 31]], photo: 10.6,
    })
  }

  // ---------- a cake that needs a saw ----------
  {
    const s = spot('spettekaka'), g = kit.live(root, s.x, s.y, s.z); kit.disk(g, '#93bd58', 1.06, 0.03, 0, -0.015, 0, 1.03, 30); kit.disk(g, '#d8c9a4', 0.72, 0.012, 0.05, 0.015, 0.4, 0.7, 24); farm(kit, g, 0, -0.52, { r: 0.44, i: 1 })
    // The hearth: a wall of brick with the fire in front, and the spit in front of that.
    const HX = -0.42, HZ = 0.32, hearth = kit.group(g, HX, 0.02, HZ - 0.12); kit.box(hearth, '#a5573f', 0.74, 0.3, 0.1); kit.box(hearth, '#8d4a36', 0.8, 0.04, 0.14, 0, 0.3, 0); kit.box(hearth, '#b9b2a4', 0.75, 0.04, 0.24, 0, 0, 0.08); for (let i = 0; i < 5; i++) kit.rod(hearth, '#5a4033', [-0.26 + i * 0.12, 0.055, 0.02], [-0.2 + i * 0.12, 0.06, 0.16], 0.02)
    const fire = Array.from({ length: 6 }, (_, i) => { const f = kit.live(hearth, -0.27 + i * 0.108, 0.05, 0.07); kit.cone(f, kit.lit('#ff9a3a'), 0.05, 0.2, 0, 0, 0, 6); kit.cone(f, kit.lit('#ffe08a'), 0.028, 0.12, 0, 0, 0.02, 6); return f }); kit.halo(hearth, '#ffa04a', 0.9, 0, 0.15, 0.15, { strength: 0.6 })
    for (const x of [-0.38, 0.38]) { kit.rod(g, '#4a4650', [HX + x, 0.02, HZ + 0.12], [HX + x, 0.27, HZ + 0.12], 0.014) }
    const spit = kit.live(g), LONG = 0.6, cone = kit.live(spit); kit.rod(cone, '#4a4650', [-0.4, 0, 0], [0.42, 0, 0], 0.012); const wood = kit.cone(cone, '#c9a26e', 0.095, LONG * 1.04, 0.3, 0, 0, 14); wood.rotation.z = Math.PI / 2; kit.rod(cone, '#4a4650', [0.42, 0, 0], [0.42, 0.07, 0], 0.011)
    // Lace, ring upon ring, thicker at the foot (+x on the spit, down on the table).
    const cake = kit.live(spit), rings = 15, tiers = Array.from({ length: 5 }, (_, n) => { const o = kit.live(cake); for (let i = n * 3; i < n * 3 + 3; i++) { const k = i / (rings - 1), r = lerp(0.145, 0.05, k), x = 0.29 - k * LONG * 0.95; const a = kit.ring(o, i % 2 ? '#f4dc86' : '#eecb62', r, 0.024, x, 0, 0); a.rotation.y = Math.PI / 2; for (let j = 0; j < 9; j++) { const b = (j / 9) * TAU + i * 0.4, c = kit.cone(o, '#f7e7a6', 0.016, 0.05, x, Math.cos(b) * (r + 0.012), Math.sin(b) * (r + 0.012), 4); c.rotation.x = b } } return o })
    const icing = kit.live(cake); for (let q = 0; q < 5; q++) { const b = (q / 5) * TAU, pts = Array.from({ length: 9 }, (_, i): [number, number, number] => { const k = i / 8, r = lerp(0.182, 0.085, k), a = b + (i % 2 ? 0.2 : -0.2); return [0.29 - k * LONG * 0.95, Math.cos(a) * r, Math.sin(a) * r] }); kit.tube(icing, q % 2 ? '#f2a0b8' : '#ffffff', pts, 0.012) }
    const piece = kit.live(g); kit.box(piece, '#f4dc86', 0.09, 0.09, 0.05); kit.box(piece, '#f2a0b8', 0.09, 0.02, 0.055, 0, 0.04, 0); const hole = kit.live(g); kit.box(hole, '#6b4a30', 0.095, 0.095, 0.03)
    const TX = 0.42, TZ = 0.42; kit.disk(g, '#f8f4ea', 0.24, 0.02, TX, 0.2, TZ, 0.24, 20); kit.lathe(g, '#ffffff', [[0.24, 0.2], [0.25, 0.1], [0.2, 0.09]], TX, 0.01, TZ, 16); kit.disk(g, '#8a5a34', 0.05, 0.2, TX, 0.01, TZ)
    const baker = doll(kit, g, '#f8f4ea', { skirt: '#4a6a9a', scarf: '#c9503f' }), arms = [-1, 1].map((k) => limb(kit, baker, '#f8f4ea', k)), ladle = kit.live(arms[1], 0.02, -0.19, 0); kit.rod(ladle, '#9aa0a6', [0, 0, 0], [0, 0, 0.16], 0.009); kit.ball(ladle, '#9aa0a6', 0.03, 0, -0.005, 0.18, 0.022); const drip = kit.live(g); kit.rod(drip, '#f7e08a', [0, 0, 0], [0, -0.1, 0], 0.01)
    const saw = kit.live(g); kit.box(saw, '#c9d0d6', 0.26, 0.022, 0.006); kit.tube(saw, '#c8402f', [[-0.13, 0.01, 0], [-0.13, 0.08, 0], [0.13, 0.08, 0], [0.13, 0.01, 0]], 0.01); kit.box(saw, '#23232b', 0.03, 0.1, 0.03, 0.16, -0.02, 0)
    const guests = Array.from({ length: 5 }, (_, i) => doll(kit, g, ['#3f78b5', '#c9503f', '#5f8a5a', '#e0b84c', '#8a5fa8'][i], { hair: ['#c9c5bd', '#e2c069', '#6d4630'][i % 3], ...(i % 2 ? { skirt: ['#c9503f', '#e0b84c'][(i - 1) / 2] } : {}) })), AT = [[0.88, 0.3], [0.84, 0.6], [0.7, 0.84], [0.0, 0.84], [-0.2, 0.68]]
    const POUR = [1.2, 2.0, 2.8, 3.6, 4.4], CUT = 8.4
    const pose = (t: number, w: number) => {
      const lift = ramp(t, 5.8, 7), back = ramp(t, 13.1, 13.9), on = lift * (1 - back), turn = (t > 0 ? Math.min(t, 5.7) : w) * 2.2
      spit.position.set(lerp(HX, TX, on), lerp(0.27, 0.53, on) + 0.35 * Math.sin(Math.PI * on), lerp(HZ + 0.12, TZ, on)); spit.rotation.z = -(Math.PI / 2) * on; cone.rotation.x = turn; cake.rotation.x = turn; cone.visible = t < 6.9 || t > 13.1
      tiers.forEach((o, i) => { const k = t > 13.0 ? 1 - ramp(t, 13, 13.4) : pop(part(t, POUR[i], POUR[i] + 0.7)); o.visible = t > POUR[i] && k > 0.01; o.scale.set(1, Math.max(0.01, k), Math.max(0.01, k)) }); const ic = t > 13 ? 1 - ramp(t, 13, 13.4) : ramp(t, 5.0, 5.7); icing.visible = ic > 0.01; icing.scale.set(1, ic || 0.01, ic || 0.01)
      // Everybody holds their breath: it leans, it thinks about it, it stays.
      if (on === 1) spit.rotation.z = -(Math.PI / 2) + 0.13 * Math.sin((t - 10.2) * 7) * hold(t, 10.1, 10.4, 10.8, 11.6)
      const b2 = ramp(t, 5.6, 6.7) * (1 - ramp(t, 13, 13.8)), i = POUR.reduce((m, q, k) => (t > q - 0.25 ? k : m), 0), px = HX + 0.24 - i * 0.12; baker.scale.setScalar(0.66); baker.position.set(lerp(t > 0.9 && t < 5.7 ? px - 0.02 : HX, 0.14, b2), 0.02, lerp(HZ + 0.42, TZ + 0.06, b2)); baker.rotation.y = lerp(Math.PI, 1.5, b2)
      const pour = hold(t, 0.9, 1.1, 5, 5.3); arms[1].rotation.set(-1.75 * (b2 < 0.1 ? 1 : 0) - 1.45 * hold(t, 7.7, 8, 12.6, 13), 0, 0); arms[0].rotation.x = -1.3 * hold(t, 5.6, 5.8, 7, 7.3); ladle.visible = t < 5.7 || t > 13.6; drip.visible = pour > 0.5 && POUR.some((q) => t > q - 0.1 && t < q + 0.45); drip.position.set(baker.position.x - 0.07, 0.42, HZ + 0.17)
      const sawing = hold(t, CUT, CUT + 0.2, 9.9, 10); saw.visible = t > 7.7 && t < 12.9; saw.position.set(TX - 0.06 + 0.07 * Math.sin(t * 15) * sawing, 0.4 - 0.07 * ramp(t, CUT, 9.9), TZ + 0.17); saw.scale.setScalar(Math.max(0.01, hold(t, 7.7, 8, 12.5, 12.9)))
      const p = ramp(t, 10.0, 10.5), eat = ramp(t, 11.7, 12.2); piece.visible = t > 10 && eat < 1; piece.position.set(lerp(TX, 0.6, p), lerp(0.36, 0.42, p) + 0.12 * hop(p, 0, 1), lerp(TZ + 0.12, 0.76, p)); piece.scale.setScalar(Math.max(0.01, 1 - eat)); hole.visible = t > 10 && t < 13; hole.position.set(TX, 0.35, TZ + 0.125)
      guests.forEach((d, k) => { const c = hold(t, 5.9 + k * 0.12, 6.7 + k * 0.12, 12.8, 13.6), gasp = hold(t, 10.1, 10.25, 11.2, 11.5), joy = hold(t, 11.6, 11.8, 12.6, 12.8); show(d, c, 0.6); d.position.set(AT[k][0], 0.02 + 0.07 * hop(t, 10.1, 10.35) + 0.07 * Math.abs(Math.sin(t * 9 + k)) * joy, AT[k][1]); d.rotation.set(0, 0, 0); face(d, TX - AT[k][0], TZ - AT[k][1]); d.rotateX(-0.2 * gasp) })
    }
    secret('spettekaka', g, {
      seconds: 14,
      cues: [...POUR.map((q, i): Cue => [q, () => { sound.hiss({ from: 2600, to: 1200, dur: 0.5, vol: 0.07 }); sound.note([60, 64, 67, 72, 76][i], { voice: 'glass', dur: 0.6, vol: 0.09 }) }]), [6.9, () => sound.note(43, { voice: 'wood', dur: 0.3, vol: 0.2 })], ...Array.from({ length: 8 }, (_, i): Cue => [CUT + i * 0.2, () => { sound.hiss({ from: i % 2 ? 2400 : 1700, to: i % 2 ? 1700 : 2400, dur: 0.16, vol: 0.13 }); sparks.burst(V(s.x + TX, s.y + 0.38, s.z + TZ + 0.17), { n: 2, colors: ['#f7e7a6', '#ffffff'], up: 0.3, speed: 0.4 }) }]), [10.2, () => sound.glide(330, 240, { dur: 1.2, vol: 0.07 })], [11.65, () => sound.tune('72:.5 76:.5 79:.5 84:1', { bpm: 260, voice: 'brass', vol: 0.1 })]],
      play: (t) => pose(t, 0), idle(t) { pose(0, t); fire.forEach((f, i) => { f.scale.y = 0.8 + 0.3 * Math.sin(t * 9 + i * 2.1) }) },
      focus: 0.092, look: [0.05, 0.38, 0.42], walk: [[0, 0, 28]], photo: 8.9,
    })
  }

  // ---------- a painting you could eat ----------
  {
    const s = spot('apples'), g = kit.live(root, s.x, s.y, s.z), C = 21, RW = 15, D = 0.076; kit.disk(g, '#8dbb55', 1.06, 0.03, 0, -0.015, 0, 1.03, 30)
    // An apple made of apples: R red, D dark red, G green, Y yellow, L leaf, B brown, W the light on it.
    const ART = ['YYYYYYYYYYYBYYYYYYYYY', 'YYYYYYYYYYBBYGGGYYYYY', 'YYYYYYYYYYBYGGGGGYYYY', 'YYYYYYRRYYBYYGGGYYYYY', 'YYYYRRRRRRRRRRRYYYYYY', 'YYYRRRRRRRRRRRRRRYYYY', 'YYRRWWRRRRRRRRRRDYYYY', 'YYRRWRRRRRRRRRRRDDYYY', 'YYRRWRRRRRRRRRRRDDYYY', 'YYRRRRRRRRRRRRRRDDYYY', 'YYYRRRRRRRRRRRRDDYYYY', 'YYYRRRRRRRRRRRDDDYYYY', 'YYYYRRRRRRRRRDDDYYYYY', 'GGGGGRRRRGGRRDDGGGGGG', 'GGGGGGGGGGGGGGGGGGGGG'], INK: Record<string, string> = { Y: '#efc93a', R: '#d63a2c', D: '#8f2030', G: '#7db63c', B: '#5f2a2a', W: '#f6a08a' }
    const easel = kit.live(g, 0, 0, -0.18), W = C * D, H = RW * D, Y0 = 0.16; for (const x of [-W / 2 + 0.1, W / 2 - 0.1]) { kit.rod(easel, '#7a5a3c', [x, 0, 0.02], [x, H + Y0 + 0.02, -0.06], 0.03); kit.rod(easel, '#7a5a3c', [x, 0, -0.5], [x, H * 0.8, -0.08], 0.025) }
    const board = kit.live(easel, 0, Y0, 0.0); board.rotation.x = -0.06; kit.box(board, '#8a6a4c', W + 0.1, H + 0.1, 0.03, 0, -0.05, -0.02); kit.box(board, '#5a4333', W + 0.02, H + 0.02, 0.012, 0, -0.01, -0.002)
    const PICK = [11, 13], rows = ART.map((line, r) => { const o = kit.live(board, 0, (RW - 1 - r + 0.5) * D, 0.022); [...line].forEach((c, i) => { if (i === PICK[0] && r === PICK[1]) return; kit.ball(o, INK[c], D * 0.49, (i - (C - 1) / 2) * D, 0, 0, D * 0.47, D * 0.4) }); return o })
    const last = kit.live(g), px = (PICK[0] - (C - 1) / 2) * D, py = Y0 + (RW - 1 - PICK[1] + 0.5) * D, pz = -0.16; kit.ball(last, '#7db63c', D * 0.49, 0, 0, 0, D * 0.47); kit.rod(last, '#5f2a2a', [0, 0.03, 0], [0.01, 0.055, 0], 0.005)
    const crates = [[-0.78, 0.26], [0.78, 0.22], [-0.62, 0.46]].map(([x, z], i) => { const c = kit.group(g, x, 0.01, z); kit.box(c, '#b98a58', 0.24, 0.1, 0.17); for (let k = 0; k < 12; k++) kit.ball(c, ['#d63a2c', '#efc93a', '#7db63c'][(i + (k % 5 === 4 ? 1 : 0)) % 3], 0.036, -0.08 + (k % 4) * 0.053, 0.11, -0.05 + Math.floor(k / 4) * 0.05); return c }); void crates
    for (let i = 0; i < 7; i++) blossom(kit, g, -0.9 + i * 0.3, -0.72 - 0.12 * Math.cos((i - 3) * 0.6), 0, 0.42)
    const cast = kit.live(g), hands = [-1, 1].map((k) => { const lad = kit.live(cast, k * 0.52, 0, 0.0); for (const x of [-0.05, 0.05]) kit.rod(lad, '#d9b98a', [x, 0, 0.12], [x, 0.95, -0.08], 0.011); for (let i = 1; i < 9; i++) kit.rod(lad, '#d9b98a', [-0.05, i * 0.105, 0.12 - i * 0.022], [0.05, i * 0.105, 0.12 - i * 0.022], 0.008); const d = doll(kit, cast, ['#4a7aa8', '#c9683f'][k > 0 ? 1 : 0], { hair: ['#e2c069', '#6d4630'][k > 0 ? 1 : 0] }); return { lad, d, arm: limb(kit, d, ['#4a7aa8', '#c9683f'][k > 0 ? 1 : 0], 1), k } })
    const flying = Array.from({ length: 12 }, (_, i) => { const q = kit.live(cast); kit.ball(q, ['#d63a2c', '#efc93a', '#7db63c'][i % 3], D * 0.5); return q }), kid = doll(kit, cast, '#e0679a', { hair: '#e2c069' }), grab = limb(kit, kid, '#e0679a', 1), folk = Array.from({ length: 6 }, (_, i) => doll(kit, cast, ['#5f8a5a', '#e8e2d4', '#8a5fa8', '#3f78b5', '#e0b84c', '#7a4a3a'][i], { hair: ['#c9c5bd', '#6d4630', '#23232b'][i % 3], ...(i % 2 ? { skirt: '#4a6a9a' } : {}) })), IN = 1.3, EACH = 0.36
    secret('apples', g, {
      seconds: 14,
      cues: [[0.35, () => { sound.hiss({ from: 900, to: 200, dur: 0.8, vol: 0.16 }); for (let i = 0; i < 9; i++) sound.note(50 + ((i * 5) % 9), { voice: 'wood', dur: 0.06, vol: 0.1, delay: i * 0.08 }) }], ...Array.from({ length: RW }, (_, i): Cue => [IN + i * EACH, () => { sound.note([60, 62, 64, 67, 69][i % 5] + 12 * Math.floor(i / 5) - 12, { voice: 'wood', dur: 0.1, vol: 0.17 }) }]), [7.1, () => { sound.tune('67:.5 72:.5 76:.5 79:1.5', { bpm: 220, voice: 'brass', vol: 0.11 }); sound.hiss({ from: 1500, to: 1300, dur: 1.2, vol: 0.09 }) }], [9.6, () => sound.note(84, { voice: 'glass', dur: 0.3, vol: 0.14 })], [10.4, () => sound.hiss({ from: 3000, to: 900, dur: 0.12, vol: 0.2 })], [10.8, () => sound.hiss({ from: 3000, to: 900, dur: 0.12, vol: 0.16 })], [12.4, () => sound.note(67, { voice: 'wood', dur: 0.12, vol: 0.2 })]],
      play(t) {
        // Down with last year's, up with this year's, from the bottom row to the top. And then somebody is hungry.
        cast.visible = t > 0; rows.forEach((o, r) => { const n = RW - 1 - r, y = (n + 0.5) * D, k = part(t, IN + n * EACH - 0.12, IN + n * EACH + 0.16), f = part(t, 0.3, 0.85) ** 2; const old = t < 1; o.visible = old ? f < 1 : k > 0; o.position.set(0, old ? y - f * (y + 0.1) : y + 0.04 * boing(t, IN + n * EACH + 0.1, 22, 7), 0.022 + (old ? 0.35 * f : 0.25 * (1 - k))); o.scale.set(1, old ? 1 : Math.max(0.01, pop(k)), 1) })
        const top = Math.min(RW - 1, Math.max(0, (t - IN) / EACH)); hands.forEach(({ lad, d, arm, k }, i) => { const on = hold(t, 0.7, 1.1, 6.7, 7.2); show(lad, on); show(d, on, 0.62); const y = Math.max(0.02, Math.min(0.72, top * D - 0.05)), f = y / 0.95; d.position.set(k * 0.52, y, lerp(0.2, 0.06, f)); d.rotation.y = Math.PI; arm.rotation.x = -2.0 - 0.5 * Math.sin(t * 17.4 + i * 3) })
        flying.forEach((q, i) => { const u = (t * 1.4 + i / 12) % 1, side = i % 2 ? 1 : -1, tx = side * (0.1 + 0.55 * dice(i, Math.floor(t * 1.4 + i / 12))), ty = Y0 + top * D; q.visible = t > 1.1 && t < 6.5; q.position.set(lerp(side * 0.78, tx, u), lerp(0.12, ty, u) + 0.45 * hop(u, 0, 1), lerp(0.25, -0.14, u)) })
        const c = ramp(t, 8.6, 9.3), away = ramp(t, 12.6, 13.4), kx = lerp(0.62, px + 0.02, c); show(kid, hold(t, 7.7, 8, 13, 13.6), 0.46); kid.position.set(kx, 0.02 + 0.03 * Math.abs(Math.sin(t * 11)) * (c > 0 && c < 1 ? 1 : 0) + 0.06 * hop(t, 9.35, 9.75), lerp(0.62, 0.05, c)); face(kid, c < 1 ? -0.5 : 0, t > 9.9 ? 1 : -1); grab.rotation.x = -2.9 * hold(t, 9.2, 9.45, 9.7, 10.1) - 2.1 * hold(t, 10.1, 10.4, 12, 12.3)
        // The hole stays until a grown-up has found another green one.
        last.visible = (t < 0.4 || t > IN + EACH) && !(t > 11.2 && t < 12.2); const took = ramp(t, 9.55, 10.1), fix = ramp(t, 12.2, 12.5); if (t < 11.2) last.position.set(px + 0.05 * took, lerp(py, 0.22, took), lerp(pz, 0.17, took)); else last.position.set(px, py, lerp(0.05, pz, fix)); last.scale.setScalar(t > 10.4 && t < 11.2 ? 1 - 0.7 * ramp(t, 10.4, 11.2) : 1)
        folk.forEach((d, i) => { const k = hold(t, 6.8 + i * 0.12, 7.3 + i * 0.12, 13 - i * 0.03, 13.6), x = i < 5 ? [-0.62, -0.38, 0.36, 0.6, 0.84][i] : lerp(0.14, 0.14, away), z = i < 5 ? [0.62, 0.78, 0.8, 0.66, 0.46][i] : lerp(0.7, 0.18, hold(t, 11, 11.9, 12.7, 13.2)); show(d, k, 0.6); d.position.set(x, 0.02 + 0.05 * Math.abs(Math.sin(t * 9 + i)) * (hold(t, 7.3, 7.6, 8.3, 8.6) + hold(t, 12.5, 12.6, 12.9, 13)), z); face(d, -x * 0.4, -1); if (i < 5 && t > 10.3 && t < 11.9) face(d, px - x, 0.05 - z) })
      },
      focus: 0.115, look: [0, 0.6, 0.05], walk: [[0, 0, 24]], photo: 10.8,
    })
  }
  void TAU
}
