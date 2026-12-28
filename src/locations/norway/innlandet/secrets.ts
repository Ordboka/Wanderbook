// The small stories on the map of Innlandet.
import * as T from 'three'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { doll, limb, show } from '../more-romsdal/parts'
import { ground } from './ground'
import { racer } from './models'
import type { Cue, Spots, Stage } from './sights'

const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z)

export function secrets({ kit, root, sound, sparks, secret }: Stage, at: Spots) {
  const { height } = ground()

  // ---------- Il Tempo Gigante ----------
  {
    const s = at.racer, site = kit.live(root, s.x, s.y, s.z), ring = Array.from({ length: 20 }, (_, i): [number, number] => [Math.cos((i / 20) * TAU) * 0.98, Math.sin((i / 20) * TAU) * 0.72])
    kit.path(site, '#c9b083', ring, 0.42, { y: 0.03, closed: true }); kit.house(site, '#e9e4d6', 0, -0.05, { w: 0.5, d: 0.72, h: 0.32, turn: Math.PI / 2, roof: '#55606a', chimney: false }); for (const [x, c] of [[-0.42, '#c8402c'], [0.44, '#e0a93e']] as const) { kit.rod(site, '#efe9da', [x, 0, 0.32], [x, 0.5, 0.32], 0.012); kit.box(site, c, 0.18, 0.11, 0.012, x + 0.09, 0.38, 0.32) }
    const r = racer(kit, site), flame = kit.live(r.car, -0.75, 0.32, 0), smoke = Array.from({ length: 7 }, () => { const q = kit.live(site); kit.ball(q, '#e9e6e0', 0.1); return q }); kit.cone(flame, kit.lit('#ff8a2a'), 0.085, 0.36, 0, 0, 0, 8).rotation.z = Math.PI / 2; kit.cone(flame, kit.lit('#ffe07a'), 0.045, 0.2, 0, 0, 0, 8).rotation.z = Math.PI / 2
    const SIZE = 0.62, spin = (t: number) => { const k = part(t, 1.4, 6.6); return TAU * 4 * (k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) ** 2) }
    const pose = (a: number) => { const q = Math.PI / 2 - a; r.g.position.set(Math.cos(q) * 0.98, 0.04, Math.sin(q) * 0.72); r.g.rotation.y = Math.atan2(0.72 * Math.cos(q), 0.98 * Math.sin(q)) }
    secret('racer', site, {
      seconds: 8,
      cues: [[0.1, () => sound.glide(60, 130, { dur: 0.7, type: 'sawtooth', vol: 0.09 })], [0.7, () => sound.glide(70, 170, { dur: 0.7, type: 'sawtooth', vol: 0.09 })], [1.4, () => sound.glide(90, 420, { dur: 2.6, type: 'sawtooth', vol: 0.07 })], [4, () => sound.glide(430, 90, { dur: 2.6, type: 'sawtooth', vol: 0.07 })], ...[2.2, 3.5, 4.6].map((q): Cue => [q, () => sound.hiss({ from: 1500, to: 300, dur: 0.16, vol: 0.2 })]), [6.8, () => { sound.note(40, { voice: 'wood', dur: 0.2, vol: 0.3 }); sound.hiss({ from: 800, to: 200, dur: 0.6, vol: 0.14 }) }]],
      play(t) {
        // Four times around the museum. The bird waves. The hedgehog has his eyes shut.
        const a = spin(t), fast = hold(t, 1.6, 3.2, 5, 6.5); pose(a); r.g.scale.setScalar(SIZE); r.car.rotation.z = 0.12 * hold(t, 1.3, 1.5, 1.7, 2.2); r.car.rotation.x = -0.14 * fast; r.car.position.y = 0.02 * Math.abs(Math.sin(t * 38)) * (t > 0 ? 1 : 0) + 0.1 * boing(t, 6.8, 16, 5)
        r.wheels.forEach(({ w, r: q }) => (w.rotation.z = (-a * 0.85) / (q * SIZE))); show(flame, fast > 0.05 ? fast * (0.8 + 0.3 * Math.sin(t * 50)) : 0, 1.2)
        r.crew[1].position.y = 0.4 + 0.07 * fast; r.crew[1].rotation.x = 0.35 * Math.sin(t * 9) * fast; r.crew[2].position.y = 0.4 - 0.07 * fast
        smoke.forEach((q, i) => { const k = (t * 1.6 + i / 7) % 1, b = spin(Math.max(0, t - k * 0.6)) - 0.35, on = t > 0 && t < 7.6; show(q, on ? (1 - k) * (0.5 + k) * (t < 1.4 || t > 6.6 ? 0.7 : 1) : 0, 1.5); q.position.set(Math.cos(Math.PI / 2 - b) * 0.98, 0.2 + k * 0.5, Math.sin(Math.PI / 2 - b) * 0.72) })
      },
      idle(t) { pose(0); r.car.position.y = 0.012 * Math.abs(Math.sin(t * 24)); r.car.rotation.x = 0.02 * Math.sin(t * 31); smoke.forEach((q, i) => { const k = (t * 0.9 + i / 7) % 1; show(q, i < 3 ? (1 - k) * 0.7 : 0, 1); q.position.set(-0.5 - k * 0.3, 0.22 + k * 0.45, 0.72) }) },
      focus: 0.09, look: [0, 0.3, 0.1], photo: 3.6,
    })
  }

  // ---------- Løten, December 1863 ----------
  {
    const s = at.birth, site = kit.live(root, s.x, s.y, s.z), cast = kit.live(site), sky = kit.live(cast, 0, 0, -0.62)
    /* the Røros line runs between the farm and the family */ kit.house(site, '#f2ead8', -0.5, -0.74, { w: 0.5, d: 0.72, h: 0.36, turn: Math.PI / 2, roof: '#5b4a48' }); kit.house(site, '#a8402f', 0.3, -1.05, { w: 0.34, d: 0.46, h: 0.26, y: -0.05, turn: 0.2, roof: '#4d4a50', chimney: false }); kit.tree(site, 0.86, 0.2, 0.55, 0, '#d99a34')
    const cradle = kit.live(site, 0.05, 0, 0.3), baby = kit.live(cradle, 0, 0.17, 0), hands = [-1, 1].map((q) => { const h = kit.live(baby, q * 0.12, 0.05, 0.05); kit.rod(h, '#f4efe6', [q * 0.02, -0.12, -0.03], [0, 0, 0], 0.028); kit.ball(h, '#efc39f', 0.034, 0, 0.01, 0, 0.05, 0.03); return h }), mouth = kit.live(baby, 0, 0.055, 0.105)
    kit.box(cradle, '#8a5a3a', 0.42, 0.13, 0.24, 0, 0.05, 0); kit.box(cradle, '#f6f2ea', 0.36, 0.03, 0.19, 0, 0.17, 0); for (const q of [-0.16, 0.16]) kit.cut(cradle, '#6a4630', [[-0.17, 0.06], [-0.1, 0], [0.1, 0], [0.17, 0.06]], 0.03, q, 0, 0).rotation.y = Math.PI / 2; for (const q of [-1, 1]) kit.cut(cradle, '#8a5a3a', [[-0.12, 0], [0.12, 0], [0.12, 0.16], [0, 0.24], [-0.12, 0.16]], 0.025, q * 0.21, 0.05, 0).rotation.y = Math.PI / 2
    kit.lathe(baby, '#f4efe6', [[0, -0.12], [0.11, -0.12], [0.08, 0], [0, 0.02]], 0, 0, 0, 12); kit.ball(baby, '#efc39f', 0.105, 0, 0.11, 0.01, 0.125, 0.1); kit.ball(baby, '#c9a06a', 0.03, 0, 0.235, 0.02, 0.018, 0.03); for (const q of [-1, 1]) kit.ball(baby, '#2a2230', 0.018, q * 0.042, 0.135, 0.1, 0.022, 0.012); kit.ball(mouth, '#5a2430', 0.032, 0, 0, 0, 0.045, 0.014)
    // The sky that he will paint one day.
    const bands = ['#e2552d', '#f0943a', '#f6c24d', '#3f6f9f', '#2d4a78'].map((c, i) => { const q = kit.live(sky); kit.tube(q, kit.lit(c), Array.from({ length: 9 }, (_, k): [number, number, number] => [-1.05 + k * 0.2625, 1.32 - i * 0.15 + 0.07 * Math.sin(k * 1.5 + i * 0.7), 0.012 * i]), 0.075); return q })
    const parents = [doll(kit, site, '#6a3f4f', { skirt: '#6a3f4f', scarf: '#f4f1ea' }), doll(kit, site, '#26324a', { hat: '#26222b' })], arms = parents.flatMap((p, i) => [-1, 1].map((q) => limb(kit, p, ['#6a3f4f', '#26324a'][i], q)))
    parents.forEach((p, i) => { p.position.set(i ? 0.5 : -0.42, 0, 0.18); p.rotation.y = i ? -0.7 : 0.7; p.scale.setScalar(0.92) })
    secret('firstcry', site, {
      seconds: 8,
      cues: [[0.3, () => sound.tune('72:.7 71:.7 72:1', { bpm: 220, voice: 'glass', vol: 0.09 })], [1.9, () => { sound.glide(620, 990, { dur: 0.7, type: 'sawtooth', vol: 0.06 }); sound.glide(630, 1010, { dur: 0.7, vol: 0.09 }) }], [2.7, () => { sound.glide(980, 700, { dur: 2, type: 'sawtooth', vol: 0.05 }); sound.glide(1000, 690, { dur: 2, vol: 0.08 }) }], [5.6, () => sound.tune('67:.5 64:1', { bpm: 200, voice: 'wood', vol: 0.12 })]],
      play(t) {
        const cry = hold(t, 1.8, 2.2, 4.7, 5.2), up = hold(t, 1, 1.6, 5.4, 6.4); cast.visible = t > 0; baby.position.y = 0.17 + 0.17 * up; baby.scale.setScalar(1 + 0.75 * up); baby.rotation.z = 0.06 * Math.sin(t * 23) * cry; cradle.rotation.z = t > 0 ? 0.1 * Math.sin(t * 4) * (1 - ramp(t, 7.2, 7.9)) : 0
        hands.forEach((h, i) => { h.position.set((i ? 1 : -1) * lerp(0.12, 0.105, up), lerp(0.03, 0.1, up), lerp(0.05, 0.08, up)) }); mouth.scale.set(0.5 + 0.55 * cry, 0.35 + 1.25 * cry, 1); mouth.position.y = 0.075 - 0.02 * cry
        bands.forEach((b, i) => { show(b, pop(part(t, 1.9 + i * 0.09, 2.5 + i * 0.09)) * (1 - ramp(t, 5 + i * 0.06, 5.6 + i * 0.06))); b.position.y = 0.035 * Math.sin(t * 7 + i); b.rotation.z = 0.02 * Math.sin(t * 5 + i) })
        parents.forEach((p, i) => { p.rotation.x = -0.14 * cry; p.position.y = 0.03 * Math.abs(Math.sin(t * 15 + i)) * cry }); arms.forEach((a, i) => { a.rotation.z = (i % 2 ? 1 : -1) * 2.45 * cry; a.rotation.x = -0.3 * cry })
      },
      focus: 0.075, look: [0.02, 0.55, 0], walk: [[0, 4, 27]], photo: 3.4,
    })
  }

  // ---------- potato gold ----------
  {
    const s = at.farm, site = kit.live(root, s.x, s.y, s.z), cast = kit.live(site)
    kit.house(site, '#a8402f', -0.62, -0.42, { w: 0.46, d: 0.7, h: 0.32, turn: Math.PI / 2, roof: '#4d4a50', chimney: false }); kit.box(site, '#f2ead8', 0.5, 0.36, 0.4, 0.45, 0, -0.5); kit.box(site, '#8a8f98', 0.54, 0.04, 0.44, 0.45, 0.36, -0.5); kit.disk(site, '#c9ccd0', 0.05, 0.42, 0.6, 0.36, -0.55); kit.sign(site, 'POTETGULL', 0.11, 0.45, 0.24, -0.29, { bg: '#c8372d', ink: '#ffe39a', font: '900 84px Arial, sans-serif' })
    kit.box(site, '#8a6a48', 1.7, 0.05, 0.78, 0, -0.02, 0.42); for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) { kit.ball(site, '#79593b', 0.12, -0.74 + i * 0.185, 0.03, 0.14 + r * 0.19, 0.045, 0.06); if (!(r === 2 && i > 3 && i < 7)) kit.ball(site, (i + r) % 3 ? '#6f9a4a' : '#8aa84a', 0.055, -0.74 + i * 0.185, 0.09, 0.14 + r * 0.19, 0.05) }
    const farmer = doll(kit, site, '#4f6f9a', { hat: '#d9b05a', trousers: '#5a4a3a' }), arm = limb(kit, farmer, '#4f6f9a', 1), fork = kit.live(arm, 0.02, -0.17, 0); kit.rod(fork, '#8a6040', [0, 0.16, 0], [0, -0.26, 0], 0.013); for (const x of [-0.04, 0, 0.04]) kit.rod(fork, '#7a7f88', [x, -0.26, 0], [x, -0.36, 0.01], 0.009); farmer.position.set(0.52, 0.04, 0.52); farmer.rotation.y = -1.2; arm.rotation.x = -0.5
    const spud = kit.live(cast), slices = Array.from({ length: 9 }, () => { const q = kit.live(cast), raw = kit.live(q), gold = kit.live(q); kit.disk(raw, '#f3e6b4', 0.115, 0.018, 0, 0, 0, 0.115, 12); kit.disk(gold, '#f2b53a', 0.115, 0.014, 0, 0, 0, 0.105, 12); kit.ball(gold, '#dd952a', 0.05, 0.02, 0.012, 0.01, 0.01); return { q, raw, gold } }), bag = kit.live(cast, -0.42, 0.04, 0.5)
    kit.ball(spud, '#c79a5e', 0.2, 0, 0, 0, 0.145, 0.145); for (let i = 0; i < 6; i++) kit.ball(spud, '#9a7040', 0.016, 0.15 * Math.cos(i * 2.2), 0.1 * Math.sin(i * 3.1), 0.12); kit.lathe(bag, '#c8372d', [[0, 0], [0.14, 0], [0.17, 0.06], [0.17, 0.3], [0.14, 0.36]], 0, 0, 0, 12).scale.z = 0.6; kit.ball(bag, '#f2b53a', 0.08, 0, 0.18, 0.09, 0.08, 0.02)
    secret('crisps', site, {
      seconds: 9,
      cues: [[0.7, () => sound.hiss({ from: 500, to: 200, dur: 0.3, vol: 0.18 })], [1.5, () => { sound.glide(180, 520, { dur: 0.6, vol: 0.1 }); sparks.burst(V(s.x + 0.2, s.y + 0.15, s.z + 0.5), { n: 18, colors: ['#79593b', '#8a6a48'], up: 1.6 }) }], ...Array.from({ length: 9 }, (_, i): Cue => [2.7 + i * 0.12, () => sound.note(84 + (i % 3), { voice: 'wood', dur: 0.05, vol: 0.12 })]), [4.1, () => sound.hiss({ from: 3000, to: 6000, dur: 1.2, vol: 0.12 })], ...Array.from({ length: 9 }, (_, i): Cue => [5.5 + i * 0.13, () => sound.note(72 + [0, 2, 4, 7, 9, 12, 14, 16, 19][i], { voice: 'glass', dur: 0.2, vol: 0.1 })]), ...[7.4, 7.7, 8].map((q): Cue => [q, () => sound.hiss({ from: 4200, to: 1800, dur: 0.09, vol: 0.22 })])],
      play(t) {
        cast.visible = t > 0; const dig = hold(t, 0.2, 0.5, 1.5, 1.8); arm.rotation.x = -0.5 - 0.7 * hop(t, 0.2, 0.75) - 1 * hop(t, 0.9, 1.6) - 1.6 * hold(t, 7.1, 7.4, 8.3, 8.7); farmer.rotation.x = 0.2 * dig; farmer.position.y = 0.04 + 0.07 * hop(t, 1.55, 1.95); fork.visible = t < 2 || t > 8.7
        const up = pop(part(t, 1.45, 2.1)); show(spud, t < 2.7 ? up : 1 - part(t, 2.7, 3.9)); spud.position.set(0.05, 0.05 + 0.85 * up, 0.55); spud.rotation.set(0, 0, 0.3 * Math.sin(t * 2))
        slices.forEach(({ q, raw, gold }, i) => {
          const cut = 2.7 + i * 0.12, k = ramp(t, cut, cut + 0.45), in1 = part(t, 5.4 + i * 0.13, 5.95 + i * 0.13), a = (i / 9) * TAU + t * 0.9, r = 0.42 * k; q.visible = t > cut && in1 < 1; const x = 0.05 + Math.cos(a) * r, y = 0.9 + Math.sin(a) * r * 0.75; q.position.set(lerp(x, -0.42, in1), lerp(y, 0.42, in1) + 0.4 * hop(in1, 0, 1), lerp(0.62, 0.5, in1)); q.rotation.set(1.25 + 0.4 * Math.sin(t * 5 + i), 0.3 * Math.cos(t * 4 + i), 0)
          const fried = ramp(t, 4.1 + i * 0.06, 4.7 + i * 0.06); raw.visible = fried < 0.5; gold.visible = fried >= 0.5; q.scale.setScalar(1 + 0.25 * hop(fried, 0, 1))
        })
        show(bag, pop(part(t, 4.8, 5.2)) * (1 - ramp(t, 8.4, 8.8)), 1 + 0.06 * boing(t, 6.6, 18, 3))
      },
      focus: 0.09, look: [0, 0.5, 0.3], photo: 4.9,
    })
  }

  // ---------- Morokulien ----------
  {
    const s = at.fun, site = kit.live(root, s.x, s.y, s.z), stone = '#ded8cb'
    kit.area(site, '#a9c065', [[-0.95, -0.75], [0.95, -0.75], [1.05, 0.2], [0.8, 0.9], [-0.8, 0.9], [-1.05, 0.2]], { y: -0.06, h: 0.08 }); kit.box(site, '#fff3d6', 0.035, 0.012, 1.7, 0, 0.022, 0.06)
    kit.box(site, '#b5afa2', 0.62, 0.08, 0.5, 0, 0, -0.32); kit.box(site, stone, 0.44, 0.1, 0.34, 0, 0.08, -0.32); for (const q of [-1, 1]) { const c = kit.box(site, stone, 0.12, 1.05, 0.18, q * 0.085, 0.18, -0.32); c.rotation.z = q * 0.02; const m = kit.group(site, q * 0.13, 1.22, -0.32); kit.lathe(m, stone, [[0, 0], [0.06, 0], [0.05, 0.13], [0, 0.16]], 0, 0, 0, 8); kit.ball(m, stone, 0.045, 0, 0.19, 0); kit.rod(m, stone, [0, 0.12, 0.02], [-q * 0.13, 0.1, 0.03], 0.02) }
    kit.house(site, '#a8402f', 0.62, -0.42, { w: 0.34, d: 0.42, h: 0.22, roof: '#4d4a50', turn: -0.3 }); kit.flag(site, -0.72, 0, -0.2, { h: 0.95 }); kit.flag(site, 0.4, 0, -0.02, { h: 0.95, field: '#1f66a8', edge: '#f7cc2f', cross: '#f7cc2f' })
    const pair = [doll(kit, site, '#ba1f33', { hair: '#d9b05a' }), doll(kit, site, '#1f66a8', { hair: '#6d4630' })], arms = pair.map((p, i) => limb(kit, p, ['#ba1f33', '#1f66a8'][i], i ? -1 : 1, 0.16)), waves = [0, 1, 2].map(() => { const q = kit.live(site, 0.62, 0.62, -0.42); kit.ring(q, kit.lit('#ffd77a'), 0.2, 0.012); return q }), mast = kit.group(site, 0.62, 0.4, -0.42); kit.rod(mast, '#7a7f88', [0, 0, 0], [0, 0.4, 0], 0.01)
    const grip = (t: number, hard: number) => pair.forEach((p, i) => { const g = i ? 1 : -1; p.position.set(g * 0.17, 0.02 + 0.09 * Math.abs(Math.sin(t * 8 + i * 1.57)) * hard, 0.42); p.rotation.set(0, (-g * Math.PI) / 2, -g * 0.12 * Math.sin(t * 8) * hard); arms[i].rotation.x = -1.35 + 0.28 * Math.sin(t * (6 + 9 * hard)) * (0.4 + hard); arms[i].rotation.y = 0 })
    secret('morokulien', site, {
      seconds: 8,
      cues: [[0.2, () => sound.tune('67:.5 72:.5 76:.5 74:.5 72:.5 69:.5 67:1', { bpm: 230, voice: 'brass', vol: 0.09 })], ...[2.2, 2.7, 3.2, 4.4, 4.9, 5.4].map((q, i): Cue => [q, () => { sound.note(i < 3 ? 76 : 81, { voice: 'wood', dur: 0.09, vol: 0.12 }); sound.note(i < 3 ? 72 : 77, { voice: 'wood', dur: 0.09, vol: 0.12, delay: 0.14 }) }]), [6.1, () => sparks.burst(V(s.x, s.y + 0.8, s.z + 0.4), { n: 46, colors: ['#ba1f33', '#ffffff', '#1f66a8', '#f7cc2f'], up: 1.8, speed: 1.2 })]],
      play(t) {
        // It starts as an ordinary handshake.
        const hard = hold(t, 1, 3.6, 6.2, 7.6); grip(t, hard); if (t === 0) grip(0, 0)
        const turn = TAU * ramp(t, 3.4, 5.8); pair.forEach((p, i) => { const g = i ? 1 : -1, a = turn + (g < 0 ? Math.PI : 0); p.position.x = Math.cos(a) * 0.17; p.position.z = 0.42 + Math.sin(a) * 0.17; p.rotation.y = -g * Math.PI / 2 - turn })
        waves.forEach((q, i) => { const k = (t * 0.8 + i / 3) % 1; show(q, t > 1.5 && t < 7.4 ? 0.4 + 2.4 * k : 0); q.position.y = 0.8; q.rotation.y = 0 })
      },
      idle(t) { grip(t, 0.04); waves.forEach((q) => show(q, 0)) },
      focus: 0.085, look: [0, 0.6, 0.1], walk: [[0, 14, 24]], photo: 5,
    })
  }

  // ---------- Hundorp, 1021 ----------
  {
    const s = at.thing, site = kit.live(root, s.x, s.y, s.z), wood = '#8a5a36', deep = '#6d4427'
    kit.area(site, '#b5b85e', [[-0.95, -0.7], [0.95, -0.7], [1.05, 0.3], [0.7, 0.9], [-0.7, 0.9], [-1.05, 0.3]], { y: -0.06, h: 0.08 }); for (const [x, z, r] of [[-0.75, -0.62, 0.3], [0.05, -0.85, 0.36], [0.85, -0.55, 0.26]]) kit.ball(site, '#93ab54', r, x, 0, z, r * 0.55)
    // Thor, in two halves, which nobody has noticed yet.
    const god = kit.live(site, -0.1, 0.02, -0.1); kit.disk(god, '#8f8a80', 0.26, 0.09, 0, 0, 0, 0.22, 9)
    const halves = [-1, 1].map((q) => { const h = kit.live(god, q * 0.02, 0.09, 0); const g = new T.LatheGeometry([[0, 0], [0.17, 0], [0.19, 0.25], [0.15, 0.5], [0.12, 0.56], [0.15, 0.64], [0.15, 0.8], [0.1, 0.9], [0, 0.92]].map(([a, b]) => new T.Vector2(a, b)), 9, q > 0 ? 0 : Math.PI, Math.PI); kit.mesh(h, g, wood).position.x = -q * 0.02; kit.box(h, '#33241a', 0.012, 0.8, 0.2, 0, 0.04, 0); kit.ball(h, '#fff1c9', 0.032, q * 0.052, 0.74, 0.135); kit.ball(h, '#241d2b', 0.016, q * 0.05, 0.74, 0.163); kit.box(h, deep, 0.085, 0.024, 0.04, q * 0.055, 0.785, 0.14).rotation.z = q * 0.3; kit.cone(h, '#b5562f', 0.075, 0.3, q * 0.05, 0.4, 0.115, 6).rotation.set(Math.PI, 0, 0); h.children.at(-1)!.position.y = 0.66; kit.rod(h, wood, [q * 0.15, 0.48, 0], [q * 0.24, 0.3, 0.1], 0.04); return h })
    const mallet = kit.live(halves[1], 0.24, 0.3, 0.1); kit.rod(mallet, deep, [0, -0.1, 0], [0, 0.22, 0], 0.018); kit.box(mallet, '#9aa0a8', 0.2, 0.1, 0.1, 0, 0.2, 0)
    const crowd = [['#7a6a4a', -0.75, 0.42], ['#5b7a4a', -0.48, 0.62], ['#8a4a3a', -0.16, 0.72], ['#4a5a7a', 0.16, 0.66]].map(([c, x, z], i) => { const d = doll(kit, site, c as string, { hair: ['#c9a05a', '#6d4630', '#b5562f', '#3a2f2a'][i], skirt: i % 2 ? undefined : c as string }); d.position.set(x as number, 0.02, z as number); d.scale.setScalar(0.85); return d })
    const king = doll(kit, site, '#a8202f', { hair: '#d9b05a', skirt: '#a8202f' }), point = limb(kit, king, '#a8202f', 1, 0.2); kit.disk(king, '#f0bd3a', 0.088, 0.045, 0, 0.5, -0.01, 0.1, 8); king.position.set(0.52, 0.02, 0.28); king.rotation.y = -1.1
    const man = doll(kit, site, '#4f5a4a', { hair: '#3a2f2a' }), swing = limb(kit, man, '#4f5a4a', 1), club = kit.live(swing, 0.02, -0.17, 0); kit.rod(club, deep, [0, 0.05, 0], [0, -0.3, 0], 0.024); kit.ball(club, deep, 0.055, 0, -0.32, 0); man.position.set(0.3, 0.02, -0.12); man.rotation.y = -Math.PI / 2; man.scale.setScalar(0.95)
    const sun = kit.live(site); kit.ball(sun, kit.lit('#ffd24a'), 0.24); kit.halo(sun, '#ffc14d', 1.7, 0, 0, 0, { always: true, strength: 0.75 })
    const mice = Array.from({ length: 9 }, (_, i) => { const m = kit.live(site); if (i < 6) { kit.ball(m, ['#8b8580', '#a39a90', '#6f6862'][i % 3], 0.085, 0, 0.055, 0, 0.055, 0.055); kit.ball(m, '#8b8580', 0.04, 0.075, 0.06, 0); for (const q of [-1, 1]) kit.ball(m, '#e2b0a8', 0.02, 0.065, 0.1, q * 0.028); kit.rod(m, '#d9a8a0', [-0.07, 0.04, 0], [-0.19, 0.03, 0.02], 0.008) } else { kit.tube(m, '#4f7a3f', Array.from({ length: 7 }, (_, k): [number, number, number] => [0.13 - k * 0.06, 0.025, 0.035 * Math.sin(k * 1.6)]), 0.022); kit.ball(m, '#4f7a3f', 0.032, 0.15, 0.035, 0) } return m })
    secret('idol', site, {
      seconds: 10,
      cues: [[0.3, () => sound.tune('43:1 46:1 43:1.5', { bpm: 130, voice: 'brass', vol: 0.12 })], [1.6, () => [60, 64, 67, 72].forEach((k, i) => sound.note(k, { voice: 'organ', dur: 2.4, vol: 0.05, delay: i * 0.12 }))], [4.1, () => { sound.note(36, { voice: 'wood', dur: 0.4, vol: 0.4 }); sound.hiss({ from: 1800, to: 300, dur: 0.5, vol: 0.24 }); sparks.burst(V(s.x - 0.1, s.y + 0.6, s.z), { n: 26, colors: [wood, deep, '#c99a63'], up: 1.7, speed: 1.3 }) }], ...Array.from({ length: 9 }, (_, i): Cue => [4.5 + i * 0.22, () => sound.glide(1700 + 300 * (i % 3), 2300, { dur: 0.07, vol: 0.06 })])],
      play(t) {
        const up = hold(t, 1.4, 3.2, 8, 9.4), look = hold(t, 2.1, 2.6, 4, 4.3), open = hold(t, 4.05, 4.5, 8.6, 9.5); show(sun, up > 0.01 ? 1 : 0); sun.position.set(1.35, -0.15 + 1.35 * up, -0.75)
        point.rotation.x = -0.15 - 1.9 * hold(t, 1.7, 2.1, 7.6, 8.2); king.rotation.y = lerp(-1.1, 2.3, hold(t, 1.7, 2.1, 4.4, 4.9))
        crowd.forEach((d, i) => { const base = Math.atan2(-0.1 - d.position.x, -0.1 - d.position.z); d.rotation.y = lerp(base, Math.atan2(1.3 - d.position.x, -0.75 - d.position.z), look); d.position.y = 0.02 + 0.16 * Math.abs(Math.sin(t * 8 + i)) * hold(t, 4.6, 4.9, 7.2, 7.8) })
        swing.rotation.x = -0.1 - 2.6 * ramp(t, 3.1, 3.7) * (1 - ramp(t, 3.95, 4.1)) - 1.1 * hold(t, 3.95, 4.1, 5, 5.6); man.position.x = 0.3 - 0.06 * hold(t, 3.7, 4, 5, 5.6)
        halves.forEach((h, i) => { const q = i ? -1 : 1; h.rotation.z = q * (1.12 * open + 0.06 * boing(t, 4.5, 16, 4)) }); 
        mice.forEach((m, i) => { const k = part(t, 4.35 + i * 0.2, 6.5 + i * 0.25), a = [0.4, 2.5, 1.4, 0.9, 2.1, 1.7, 0.1, 3, 1.2][i], d = 0.1 + 1.25 * k; m.visible = k > 0 && k < 1; m.position.set(-0.1 + Math.cos(a) * d, 0.03 + (i < 6 ? 0.04 * Math.abs(Math.sin(t * 16 + i)) : 0) + 0.3 * hop(k, 0, 0.16), -0.1 + Math.sin(a) * d * 0.95); m.rotation.y = -a + (i < 6 ? 0 : 0.3 * Math.sin(t * 9 + i)); m.scale.setScalar(1.25 * (1 - ramp(k, 0.9, 1) * 0.95)) })
      },
      focus: 0.085, look: [0.15, 0.5, 0], walk: [[0, 4, 28]], photo: 5.4,
    })
  }

  // ---------- Skjåk ----------
  {
    const s = at.dry, site = kit.live(root, s.x, s.y, s.z), cast = kit.live(site), brown = kit.live(site), green = kit.live(site), field = [[-0.6, 0.12], [0.55, 0.1], [0.65, 0.72], [-0.55, 0.76]] as [number, number][]
    kit.area(brown, '#cdb06a', field, { y: -0.01, h: 0.05 }); for (let i = 0; i < 18; i++) kit.rod(brown, '#b8934a', [-0.45 + 0.18 * (i % 6), 0.03, 0.24 + 0.18 * Math.floor(i / 6)], [-0.45 + 0.18 * (i % 6) + 0.03, 0.1, 0.24 + 0.18 * Math.floor(i / 6)], 0.012)
    kit.area(green, '#79b344', field, { y: 0, h: 0.055 }); for (let i = 0; i < 18; i++) kit.ball(green, i % 2 ? '#a5cf63' : '#8fc552', 0.062, -0.45 + 0.18 * (i % 6), 0.08, 0.24 + 0.18 * Math.floor(i / 6), 0.05)
    kit.house(site, '#7a5236', 0.62, -0.25, { w: 0.34, d: 0.46, h: 0.24, turn: 0.3, roof: '#6f8a4a' })
    // The gutter comes down from the mountains in the north, on stilts.
    const top = V(-0.5, 0.82, -1.05), low = V(-0.38, 0.2, 0.1), dir = low.clone().sub(top); for (const q of [-0.035, 0.035]) kit.rod(site, '#9a744c', [top.x + q, top.y, top.z], [low.x + q, low.y, low.z], 0.022); kit.rod(site, '#7a5a3c', [top.x, top.y - 0.02, top.z], [low.x, low.y - 0.02, low.z], 0.03); for (const k of [0.3, 0.6, 0.92]) { const p = top.clone().addScaledVector(dir, k); kit.rod(site, '#7a5a3c', [p.x, Math.min(p.y - 0.1, height(s.x + p.x, s.z + p.z) - s.y - 0.05), p.z], [p.x, p.y, p.z], 0.02) }
    const cloud = kit.cloud(cast, 0, 0, 0, 0.62, '#8d9aa8'), pale = kit.cloud(cast, 0, 0, 0, 0.42, '#ffffff'), rain = Array.from({ length: 16 }, () => { const q = kit.live(cast); kit.rod(q, '#5aa6d8', [0, 0, 0], [0.02, -0.13, 0], 0.012); return q }), drops = Array.from({ length: 12 }, () => { const q = kit.live(cast); kit.ball(q, '#5fb4dc', 0.05, 0, 0, 0, 0.035, 0.06); return q })
    const farmer = doll(kit, site, '#6a4a3a', { hat: '#4a4650' }), arm = limb(kit, farmer, '#6a4a3a', 1), brolly = kit.live(arm, 0.02, -0.17, 0), canopy = kit.live(brolly, 0, -0.42, 0); farmer.position.set(0.22, 0.03, 0.86); farmer.rotation.y = 0.2; kit.rod(brolly, '#4a4650', [0, 0.06, 0], [0, -0.44, 0], 0.011); kit.cone(canopy, '#c8372d', 0.28, 0.14, 0, 0, 0, 10).rotation.x = Math.PI
    secret('dry', site, {
      seconds: 10,
      cues: [[0.4, () => sound.hiss({ from: 2600, to: 1600, dur: 2.2, vol: 0.13 })], [1.2, () => sound.note(38, { voice: 'organ', dur: 1, vol: 0.08 })], [3.7, () => sound.tune('60:.5 59:.5 58:.5 57:1', { bpm: 190, voice: 'brass', vol: 0.09 })], [5.4, () => sound.hiss({ from: 600, to: 2400, dur: 3, vol: 0.12 })], [6.6, () => sound.tune('60 64 67 72 76', { bpm: 330, voice: 'glass', vol: 0.12 })]],
      play(t) {
        // It pours in the west, all the way up to the mountains. Then the cloud is empty, and he has to think of something.
        cast.visible = t > 0; const go = part(t, 0, 4.4), x = lerp(-2.5, 0.35, go), dry = ramp(x, -1.15, -0.75); show(cloud, hold(t, 0.05, 0.4, 9, 9) * (1 - dry), 0.62); show(pale, dry * (1 - ramp(t, 4.6, 5.6)), 0.42 * (1 - 0.25 * ramp(t, 3, 5))); cloud.position.set(x, 1.7, 0.1); pale.position.copy(cloud.position)
        rain.forEach((q, i) => { const k = (t * 2.2 + dice(i, 1)) % 1, u = x - 0.4 + 0.8 * dice(i, 2); q.visible = t > 0.3 && dry < 0.6; q.position.set(u, lerp(1.6, Math.max(0, height(s.x + u, s.z + 0.1) - s.y), k), 0.1 + 0.4 * (dice(i, 3) - 0.5)) })
        const closed = ramp(t, 4.2, 4.7) * (1 - ramp(t, 9.1, 9.7)); arm.rotation.x = lerp(-3.05, -0.35, closed); canopy.scale.set(lerp(1, 0.3, closed), lerp(1, 1.9, closed), lerp(1, 0.3, closed)); farmer.rotation.y = lerp(0.2, -2.5, hold(t, 4.6, 5.2, 8.6, 9.4)); farmer.position.y = 0.03 + 0.08 * Math.abs(Math.sin(t * 7)) * hold(t, 6.8, 7, 8.4, 8.6)
        drops.forEach((q, i) => { const k = t - 5.2 - i * 0.16, m = k > 0 ? (k * 0.62) % 1 : 0; q.visible = k > 0 && t < 8.8; if (m < 0.72) q.position.copy(top).addScaledVector(dir, m / 0.72).add(V(0, 0.03, 0)); else q.position.set(lerp(low.x, 0.1 + 0.4 * (dice(i) - 0.5), (m - 0.72) / 0.28), 0.12, lerp(low.z, 0.5, (m - 0.72) / 0.28)); q.scale.setScalar(m < 0.72 ? 1 : 1 - (m - 0.72) * 2.5) })
        const k = ramp(t, 6.3, 7.4) * (1 - ramp(t, 9, 9.8)); show(green, k > 0.01 ? 1 : 0); green.scale.set(1, Math.max(0.01, k), 1); green.position.y = 0.012 * k; brown.scale.y = 1
      },
      focus: 0.1, look: [-0.25, 0.65, 0.05], walk: [[0, 6, 66]], photo: 7.4,
    })
  }
}
