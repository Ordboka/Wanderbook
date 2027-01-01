// The sights a little further out: what is under the station, and in the parks a library, a mill and a horse with wings.
import { TAU, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import { show } from '../../../shared'
import { railcar } from '../../../vehicles'
import { GLASS, GOLD, mill } from '../models'
import { local, stroll, swing, type Stage } from '../stage'
import { G, gable, pile } from './land'
import { SIZE, bead, beat, bronze, crowd, horse, point, reach, spot } from './parts'

export function parks(s: Stage) { platform(s); library(s); windmill(s); pegasus(s) }

// ---------- a window on a platform ----------
function platform(s: Stage) {
  const { kit, root, sound, sparks, act } = s, g = kit.live(root, 3.75, G, -7.4), cave = kit.live(g), L = 1.5, D = 0.5, H = 0.5
  // The way down: stairs under a roof of glass.
  const way = kit.group(g, 1.2, 0, 0.05); kit.box(way, '#4a505a', 0.34, 0.006, 0.16, 0, 0, 0.2); for (let i = 0; i < 5; i++) kit.box(way, '#b9bcc0', 0.055, 0.012 - i * 0.002, 0.14, -0.11 + i * 0.056, 0.003, 0.2); for (const x of [-0.18, 0.18]) for (const z of [0.12, 0.28]) kit.box(way, '#7c8a92', 0.014, 0.24, 0.014, x, 0, z); kit.box(way, GLASS, 0.42, 0.016, 0.22, 0, 0.24, 0.2); kit.sign(way, 'NEDRE', 0.06, 0, 0.18, 0.285, { bg: '#1f3a5a', ink: '#ffffff' })
  // A slice of the station below, which comes up to be looked at.
  kit.box(cave, '#8d8f94', L, 0.05, D, 0, -0.05, 0); kit.box(cave, '#c9ccd0', L, 0.06, 0.24, 0, 0, 0.1); kit.box(cave, '#f2d24a', L, 0.004, 0.012, 0, 0.06, -0.005); kit.box(cave, '#3a3f47', L, 0.01, 0.2, 0, 0, -0.13); kit.box(cave, '#5f6570', L, H, 0.03, 0, 0, -D / 2); for (const x of [-1, 1]) kit.cut(cave, '#7b808a', [[-D / 2, 0], [D / 2, 0], [D / 2, 0.12], [-D / 2 + 0.1, H], [-D / 2, H]], 0.03, x * (L / 2 - 0.015), 0, 0).rotation.y = -Math.PI / 2; kit.box(cave, '#a9a298', L, 0.05, 0.1, 0, H, -D / 2 + 0.035); for (const z of [-0.19, -0.1]) kit.box(cave, '#8a9096', L, 0.012, 0.01, 0, 0.01, z)
  // The film: land that goes by behind six windows, and never the same twice.
  const SKY = ['#f4c98a', '#bfd9ea', '#8fd0d8'], GROUND = ['#d9a45c', '#f4f7fa', '#2f86a8'], film = kit.live(cave, 0, 0.17, -D / 2 + 0.018), W = 1.36
  const back = [0, 1, 2].map((i) => { const q = kit.live(film); kit.box(q, kit.glow(SKY[i], SKY[i], 0.7), W, 0.25, 0.004); kit.box(q, kit.glow(GROUND[i], GROUND[i], 0.5), W, 0.075, 0.006); return q })
  const bits = [0, 1, 2].flatMap((w) => Array.from({ length: 9 }, (_, i) => {
    const q = kit.live(film), c = (x: string) => kit.glow(x, x, 0.45)
    if (w === 0) { if (i % 3 === 0) { kit.ball(q, c('#b5803a'), 0.03, 0, 0.1, 0, 0.022, 0.004); kit.ball(q, c('#b5803a'), 0.017, 0, 0.125, 0, 0.018, 0.004); for (const x of [-0.02, 0.018]) kit.box(q, c('#b5803a'), 0.006, 0.05, 0.004, x, 0.045, 0); kit.rod(q, c('#b5803a'), [0.025, 0.1, 0], [0.045, 0.145, 0], 0.006) } else if (i % 3 === 1) { kit.rod(q, c('#7a5a3a'), [0, 0.05, 0], [0.01, 0.16, 0], 0.005); for (let k = 0; k < 5; k++) kit.rod(q, c('#4f8f4a'), [0.01, 0.16, 0], [0.01 + 0.05 * Math.cos(k * 0.78), 0.155 + 0.03 * Math.sin(k * 0.78), 0], 0.006) } else kit.cut(q, c('#e3b878'), [[-0.12, 0.06], [0.12, 0.06], [0, 0.17]], 0.003) }
    else if (w === 1) { if (i % 3) { kit.cut(q, c('#3f6a52'), [[-0.035, 0.06], [0.035, 0.06], [0, 0.19]], 0.004); kit.cut(q, c('#ffffff'), [[-0.016, 0.135], [0.016, 0.135], [0, 0.19]], 0.006) } else kit.cut(q, c('#9fb4c6'), [[-0.13, 0.06], [0.13, 0.06], [0.03, 0.22], [-0.03, 0.17]], 0.003) }
    else if (i % 3) { kit.cut(q, c('#ffffff'), [[-0.005, 0.07], [0.04, 0.07], [-0.005, 0.18]], 0.004); kit.cut(q, c('#c8402f'), [[-0.04, 0.05], [0.045, 0.05], [0.03, 0.03], [-0.03, 0.03]], 0.004) } else kit.cut(q, c('#4f8f6a'), [[-0.1, 0.07], [0.1, 0.07], [0.04, 0.13], [-0.03, 0.11]], 0.003)
    return { q, w, i }
  }))
  for (let i = 0; i <= 6; i++) kit.box(cave, '#4a505a', i % 6 ? 0.045 : 0.08, 0.27, 0.016, lerp(-W / 2, W / 2, i / 6), 0.16, -D / 2 + 0.03); for (const y of [0.15, 0.42]) kit.box(cave, '#4a505a', L - 0.03, 0.025, 0.016, 0, y, -D / 2 + 0.03); kit.halo(cave, '#cfe6f2', 1.1, 0, 0.3, -0.1, { strength: 0.35, always: true })
  const folk = crowd(s, cave, [[-0.45, 0.06, Math.PI], [-0.1, 0.08, Math.PI], [0.2, 0.07, Math.PI], [0.5, 0.12, Math.PI]], 11), bag = kit.live(cave, -0.01, 0.06, 0.1); kit.box(bag, '#c8402f', 0.06, 0.09, 0.04); kit.rod(bag, '#3a3f47', [0, 0.09, 0], [0, 0.13, 0], 0.005)
  const cars = [0, 1, 2].map((i) => { const c = kit.live(cave); railcar(kit, c, 'paga', { len: 0.5, h: 0.19, w: 0.13, nose: i === 0 ? 1 : i === 2 ? -1 : 0 }); return c })
  act('station', g, {
    seconds: 16, focus: 0.05, look: [0, 0.34, -0.1], walk: [[0, 14, 30, 1.25], [2.2, 10, 27, 1.05], [7, 4, 26, 0.95], [11, 12, 27, 1.05], [16, 14, 30, 1.25]], photo: 5.6,
    cues: [[0.2, () => sound.glide(70, 120, { dur: 1.3, vol: 0.14, type: 'sawtooth' })], ...beat(2, 9.6, 0.5, (i) => { sound.note(38, { voice: 'wood', dur: 0.06, vol: 0.09 }); sound.note(38, { voice: 'wood', dur: 0.06, vol: 0.07, delay: 0.12 }); if (i % 5 === 0) sound.tune(['62:1 66:1 69:2', '76:1 79:1 83:2', '67:1 71:1 74:2', '64:1 69:1 72:2'][(i / 5) % 4], { bpm: 120, voice: i % 10 ? 'glass' : 'organ', vol: 0.07 }) }), [10, () => sound.hiss({ from: 300, to: 900, dur: 1.4, vol: 0.14 })], [11.6, () => sound.tune('76:.5 72:1', { bpm: 150, voice: 'bell', vol: 0.12 })], [12.7, () => sound.glide(110, 260, { dur: 1.8, vol: 0.09, type: 'sawtooth' })], [14.3, () => { sound.note(50, { voice: 'brass', dur: 0.5, vol: 0.09 }); sparks.burst(spot(folk[1].g, 0, 0.6, 0), { n: 5, colors: ['#ffffff'], up: 0.3, size: 0.016 }) }]],
    play(t) {
      const up = hold(t, 0.1, 1.7, 15.2, 16); cave.visible = up > 0.01; cave.position.y = lerp(-0.72, 0.08, up)
      const w = t < 4.6 ? 0 : t < 7.3 ? 1 : 2; back.forEach((q, i) => (q.visible = i === w)); bits.forEach(({ q, w: a, i }) => { const x = (((i / 9 + t * 0.2) % 1) - 0.5) * W; q.visible = a === w; q.position.set(-x, 0, 0.005 + (i % 3) * 0.001); q.scale.x = Math.max(0.01, Math.min(1, (W / 2 - Math.abs(x)) * 14)) })
      // The train they were waiting for comes, waits, and leaves. Three of them notice.
      const come = part(t, 10, 11.5), go = part(t, 12.7, 14.2); cars.forEach((c, i) => { const x = 2.2 * (1 - come) ** 2 + 0.52 - i * 0.52 - 2.6 * go * go; c.position.set(x, 0.012, -0.12); c.visible = t > 10 && t < 14.3 && Math.abs(x) < 0.5; c.rotation.y = Math.PI })
      folk.forEach(({ g: m, arms, x, z, turn }, i) => { const on = i !== 1 && t > 11.7; m.visible = !(i !== 1 && t > 12.5); m.position.set(x, 0.06 + 0.01 * Math.abs(Math.sin(t * 2 + i)), z - (on ? 0.14 * ramp(t, 11.7, 12.3) : 0)); m.rotation.y = i === 1 ? turn + 2.5 * hold(t, 13.9, 14.2, 15.9, 16) : turn; reach(arms, i === 1 && t > 14.2 ? 2.5 : 0.1, i === 1 && t > 14.2 ? 0.5 : 0); if (i === 1 && t > 4.6 && t < 9) point({ g: m, arms }, 1.7) })
    },
  })
}

// ---------- a library with a calendar in it ----------
function library(s: Stage) {
  const { kit, root, sound, sparks, act } = s, g = kit.live(root, -5.3, G, 10.05), B = '#a8503a', p = pile(kit)
  // On the right the red castle of 1901, in the middle a round entrance, on the left all that glass.
  p.walls(B, [[1.02, 0.28], [0.38, 0.28], [0.38, -0.28], [1.02, -0.28]], 0, 0.42); gable(p, [[1.02, 0.28], [0.38, 0.28], [0.38, -0.28], [1.02, -0.28]], 0.42, 0.28, B, '#5f8a7a', true); p.done(g); kit.box(g, B, 0.2, 0.7, 0.2, 0.9, 0, 0.24); kit.cone(g, '#5f8a7a', 0.15, 0.24, 0.9, 0.7, 0.24, 4).rotation.y = TAU / 8; for (let f = 0; f < 3; f++) for (let i = 0; i < 4; i++) kit.box(g, (i + f) % 3 ? kit.window : kit.windowOff, 0.055, 0.075, 0.01, 0.44 + i * 0.1, 0.06 + f * 0.125, 0.283); for (const y of [0.3, 0.52]) kit.box(g, kit.window, 0.05, 0.09, 0.01, 0.9, y, 0.343)
  kit.disk(g, '#d9d3c4', 0.2, 0.3, 0.17, 0, 0.02, 0.2, 28); kit.disk(g, GLASS, 0.17, 0.05, 0.17, 0.3, 0.02, 0.17, 28); kit.box(g, '#3a4048', 0.1, 0.13, 0.01, 0.17, 0, 0.221)
  const hall = kit.group(g, -0.5, 0, 0), X = 0.4, Z = 0.3, H = 0.72; kit.box(hall, '#cdb58d', 0.8, 0.02, 0.6); kit.box(hall, '#f1efe8', 0.86, 0.03, 0.66, 0, H, 0); for (const x of [-X, 0, X]) for (const z of [-Z, Z]) kit.box(hall, '#e9e6dc', 0.03, H, 0.03, x, 0, z); for (let f = 1; f < 5; f++) { for (const z of [-Z, Z]) kit.box(hall, '#dfe3e2', 0.8, 0.008, 0.008, 0, f * 0.145, z); for (const x of [-X, X]) kit.box(hall, '#dfe3e2', 0.008, 0.008, 0.6, x, f * 0.145, 0) } for (let i = 1; i < 7; i++) for (const z of [-Z, Z]) kit.box(hall, '#dfe3e2', 0.007, H, 0.007, -X + i * 0.114, 0, z)
  const SPINE = ['#c8402f', '#3f6fa3', '#d99a35', '#4c7d62', '#f1e6cc', '#7d5a93']; for (const y of [0.26, 0.48]) { kit.box(hall, '#dfc9a0', 0.28, 0.015, 0.56, 0.24, y, 0); for (const z of [-0.16, 0.04]) for (let i = 0; i < 8; i++) kit.box(hall, SPINE[(i * 5 + y * 50) % 6 | 0], 0.026, 0.09 + 0.02 * dice(i, z), 0.05, 0.13 + i * 0.03, y + 0.015, z) } for (let i = 0; i < 12; i++) kit.box(hall, SPINE[(i * 5) % 6], 0.026, 0.1 + 0.02 * dice(i), 0.05, 0.02 + i * 0.03, 0.02, -0.18)
  kit.box(hall, '#b08d62', 0.24, 0.01, 0.11, -0.14, 0.085, 0.1); for (const x of [-0.1, 0.1]) kit.box(hall, '#8a6a4c', 0.012, 0.07, 0.09, -0.14 + x, 0.02, 0.1); const lamp = kit.live(hall, -0.06, 0.095, 0.1); kit.rod(lamp, '#3a4048', [0, 0, 0], [0, 0.07, 0], 0.004); kit.cone(lamp, kit.glow('#7fd0a0', '#4c9a6e'), 0.025, 0.02, 0, 0.065, 0, 10)
  const reader = local(s, hall, 5, SIZE, {}, '#3f6fa3'), scarf = kit.live(reader.g), sun = kit.live(reader.g); kit.disk(scarf, '#c8402f', 0.088, 0.055, 0, 0.32, 0.004, 0.08, 12); kit.ball(scarf, '#c8402f', 0.1, 0, 0.475, -0.012, 0.075); kit.disk(sun, '#f2d98a', 0.16, 0.012, 0, 0.46, 0, 0.16, 16); kit.disk(sun, '#f2d98a', 0.085, 0.06, 0, 0.47, 0, 0.07, 14); reader.g.position.set(-0.14, 0.0, -0.01); const book = kit.live(hall, -0.14, 0.1, 0.085); kit.box(book, '#8f2f3a', 0.075, 0.006, 0.05); kit.box(book, '#fffdf4', 0.068, 0.008, 0.045, 0, 0.004, 0); const leaf = kit.live(book, 0, 0.012, 0); kit.box(leaf, '#fffdf4', 0.033, 0.002, 0.043, 0.017, 0, 0)
  // One tree outside and its leaves, which are the calendar.
  const trees = ([[-1.16, 0.12, 1], [-0.72, 0.6, 0.72], [-0.2, 0.62, 0.62]] as const).map(([x, z, k], j) => { const q = kit.live(g, x, 0, z); q.scale.setScalar(k); kit.rod(q, '#7a5a42', [0, 0, 0], [0, 0.42, 0], 0.022); for (const a of [-1, 1]) kit.rod(q, '#7a5a42', [0, 0.25, 0], [a * 0.13, 0.46, 0.03 * a], 0.011); kit.rod(q, '#7a5a42', [0, 0.35, 0], [0.02, 0.6, -0.05], 0.01); const tops = ['#9ccb5f', '#5f9a45', '#e08a2e', '#ffffff'].map((c, n) => { const o = kit.live(q); for (const [u, v, w, r] of [[0, 0.54, 0, 0.17], [0.14, 0.46, 0.03, 0.12], [-0.14, 0.47, -0.03, 0.125]]) if (n < 3) kit.ball(o, c, r, u, v, w, r * 0.85); else kit.ball(o, c, r * 0.3, u, v + 0.01, w, 0.02); return o }); return { tops, j } })
  const snow = kit.live(g); kit.disk(snow, '#f7fafc', 0.42, 0.014, -1.08, 0.008, 0.12, 0.38, 20); kit.box(snow, '#f7fafc', 0.86, 0.02, 0.66, -0.5, H + 0.03, 0)
  const fall = Array.from({ length: 44 }, (_, i) => { const o = kit.live(g); kit.box(o, i % 2 ? '#e08a2e' : '#d8603a', 0.026, 0.003, 0.018); const w = bead(kit, g, '#ffffff', 0.011); return { o, w, i } })
  act('library', g, {
    seconds: 15, focus: 0.055, look: [-0.5, 0.38, 0.1], walk: [[0, 2, 25, 1.25], [5, 8, 23, 1.05], [9, 14, 21, 0.98], [15, 2, 25, 1.2]], photo: 9.6,
    cues: [[0.2, () => sound.tune('72:.5 76:.5 79:1 77:.5 74:.5 76:1.5', { bpm: 150, voice: 'glass', vol: 0.11 })], ...beat(1.5, 13.5, 1.5, () => sound.hiss({ from: 3200, to: 1800, dur: 0.18, vol: 0.05 })), [4.3, () => sound.tune('67:1 71:1 74:2', { bpm: 130, voice: 'wood', vol: 0.15 })], [6.6, () => { sound.hiss({ from: 700, to: 1500, dur: 2, vol: 0.06 }); sound.tune('69:1 65:1 62:2', { bpm: 120, voice: 'organ', vol: 0.08 }) }], [9.4, () => sound.tune('84:1 83:1 79:1 76:2', { bpm: 120, voice: 'glass', vol: 0.1 })], [12.8, () => { sound.tune('72:.5 76:.5 79:.5 84:1.5', { bpm: 170, voice: 'bell', vol: 0.12 }); sparks.burst(spot(g, -1.1, 0.5, 0.15), { n: 18, colors: ['#9ccb5f', '#f6c1d0', '#ffffff'], up: 0.4, speed: 0.4, gravity: 0.5, size: 0.02 }) }]],
    play(t) {
      const on = t > 0, q = on ? t : 0
      trees.forEach(({ tops, j }) => { const d = j * 0.15, k = [Math.max(1 - ramp(q, 3.2 + d, 3.9 + d), ramp(q, 12.6 + d, 13.4 + d)), hold(q, 3.2 + d, 3.9 + d, 6.2 + d, 6.8 + d), hold(q, 6.2 + d, 6.8 + d, 8 + d, 9.3 + d), hold(q, 9.4, 10.2, 12.3, 12.8)]; tops.forEach((o, n) => show(o, k[n])) })
      snow.visible = q > 9.45 && q < 12.88; snow.scale.set(1, Math.max(0.01, hold(q, 9.4, 10.6, 12, 12.9)), 1)
      fall.forEach(({ o, w, i }) => { const a = part(q, 7.2 + dice(i) * 1.6, 8.6 + dice(i) * 1.6), x = -1.16 + (dice(i, 2) - 0.5) * 0.55, z = 0.12 + (dice(i, 3) - 0.5) * 0.5; o.visible = a > 0 && q < 10; o.position.set(x + 0.08 * Math.sin(a * 7 + i), Math.max(0.012, 0.5 * (1 - a)), z); o.rotation.set(a * 6 * (a < 1 ? 1 : 0), i, 0); const f = (q * 0.45 + dice(i, 6)) % 1; w.visible = q > 9.2 && q < 12.2; w.position.set(-1.35 + 1.7 * dice(i, 7) + 0.04 * Math.sin(q * 2 + i), 1.05 * (1 - f), 0.38 + 0.25 * dice(i, 8)) })
      // And in all that time somebody has read one book.
      scarf.visible = q > 9.2 && q < 12.8; sun.visible = q > 3.3 && q < 6.6; lamp.rotation.z = 0; reach(reader.arms, 1.25); reader.g.position.y = 0.005; reader.g.rotation.x = 0.12 + 0.02 * Math.sin(t * 2); const f = (q % 1.5) / 0.5; leaf.rotation.z = on && f < 1 ? Math.PI * ramp(f, 0, 1) : 0; point(reader, on && f < 1 ? 1.5 : 1.25)
    },
  })
}

// ---------- a mill where the guns were ----------
function windmill(s: Stage) {
  const { kit, root, sound, sparks, act, every } = s, g = kit.live(root, -15.28, G, 4.23); kit.disk(g, '#8cb566', 0.66, 0.16, 0, 0, 0, 0.5, 9); kit.disk(g, '#c2b18f', 0.34, 0.012, 0, 0.155, 0.03, 0.34, 18)
  const base = kit.live(g, 0, 0.165, 0), { sails } = mill(kit, base); base.scale.setScalar(1.35); const tail = kit.live(base, 0, 0.74, 0); kit.rod(tail, '#2b2b30', [0, 0, 0], [0, 0.1, 0], 0.005); kit.tube(tail, '#2b2b30', [[0.07, 0.1, 0], [0.02, 0.115, 0], [-0.03, 0.095, 0], [-0.07, 0.12, 0]], 0.008); kit.cone(tail, '#c8402f', 0.01, 0.035, 0.085, 0.1, 0, 5).rotation.z = -TAU / 4
  const gun = kit.live(g); kit.rod(gun, '#3a3a40', [-0.09, 0.08, 0], [0.17, 0.11, 0], 0.028); kit.box(gun, '#7a5a42', 0.2, 0.03, 0.08, -0.04, 0.04, 0); for (const z of [-0.055, 0.055]) kit.ring(gun, '#5a4234', 0.045, 0.01, 0.02, 0.05, z); const shot = bead(kit, g, '#2b2b30', 0.022)
  const soldier = local(s, g, 2, SIZE, { hat: '#26262e', tall: true, trousers: '#e9dcb0' }, '#2f4f8a'), miller = local(s, g, 7, SIZE, { hat: '#fbf8ef', trousers: '#d9d3c4' }, '#f4f0e6'), sacks = [0, 1, 2, 3].map((i) => { const q = kit.live(g); kit.ball(q, i % 2 ? '#d9c49a' : '#e6d8b8', 0.055, 0, 0.05, 0, 0.055, 0.045); kit.cone(q, '#d9c49a', 0.022, 0.035, 0, 0.095, 0, 7); return q }), wind = Array.from({ length: 6 }, (_, i) => { const w = kit.live(g); kit.rod(w, '#ffffff', [-0.16, 0, 0], [0.16, 0, 0], 0.005); return { w, i } })
  let turn = 0; every((_, dt) => { turn += dt * 0.9; if (!playing) sails.rotation.z = -turn }); let playing = false // during the show they make two turns more, and end where they would have been
  act('mill', g, {
    seconds: 15, focus: 0.05, look: [0, 0.98, 0.05], walk: [[0, 14, 14, 1.4], [4.5, 6, 14, 1.6], [9, -12, 15, 1.45], [15, 10, 14, 1.6]], photo: 8.6,
    cues: [[1.6, () => { sound.note(31, { voice: 'wood', dur: 0.5, vol: 0.4 }); sound.hiss({ from: 900, to: 90, dur: 0.6, vol: 0.2 }); sparks.burst(spot(g, 0.3, 0.3, 0.16), { n: 12, colors: ['#ffffff', '#c9c6bd'], up: 0.3, speed: 0.4, gravity: 0, size: 0.03 }) }], [3.2, () => sound.hiss({ from: 300, to: 900, dur: 1.6, vol: 0.08 })], [4.5, () => sound.tune('55:.5 60:.5 64:.5 67:1', { bpm: 190, voice: 'wood', vol: 0.18 })], ...beat(6, 13.8, 0.62, (i) => { sound.note(40 + (i % 2) * 3, { voice: 'wood', dur: 0.08, vol: 0.12 }); sound.hiss({ from: 400, to: 900, dur: 0.4, vol: 0.04 }) }), ...beat(9.3, 11.1, 0.6, (i) => { sound.note(64 + i * 3, { voice: 'bell', dur: 0.2, vol: 0.1 }); sparks.burst(spot(g, 0.22 + i * 0.05, 0.25, 0.34), { n: 6, colors: ['#ffffff', '#f4f0e6'], up: 0.25, speed: 0.2, gravity: 0.4, size: 0.022 }) }), [12.9, () => { sound.glide(600, 1100, { dur: 0.25, vol: 0.06 }); sparks.burst(spot(miller.g, 0, 0.35, 0), { n: 14, colors: ['#ffffff'], up: 0.3, speed: 0.35, gravity: 0.3, size: 0.024 }) }]],
    play(t) {
      playing = t > 0; const on = t > 0, k = on ? pop(part(t, 4.2, 5.1)) : 1; show(base, k, 1.35); sails.rotation.z = -turn - (on ? 2 * TAU * ramp(t, 5, 14.5) : 0); tail.rotation.y = on ? 0.5 * Math.sin(t * 2.1) * (1 - 0.6 * ramp(t, 6, 8)) + 0.3 : 0.3
      const off = ramp(t, 2.9, 4.2); gun.visible = on && t < 4.2; gun.position.set(0.05 + off * 0.9 - 0.06 * hop(t, 1.6, 2), 0.165 - 0.17 * ramp(t, 3.5, 4.2), 0.16); gun.rotation.z = -0.35 * hold(t, 3.3, 3.6, 4.1, 4.2) + 0.1 * hop(t, 1.6, 1.9); const f = part(t, 1.6, 2.5); shot.visible = f > 0 && f < 1; shot.position.set(0.25 + 1.5 * f, 0.28 + 0.9 * f * (1 - f) - 0.25 * f, 0.16)
      soldier.g.visible = on && t < 4.4; { const go = stroll(soldier.g, t, [[0, -0.16, 0.2, 0.165], [2.8, -0.16, 0.2, 0.165], [4.3, 0.75, 0.3, 0]], TAU / 4); swing(soldier.arms, t, go); if (!go) reach(soldier.arms, t < 1.6 ? 1.3 : t < 2.3 ? 2.6 : 0.2, t > 1.5 && t < 2.3 ? 0.3 : 0) }
      miller.g.visible = !on || t > 5.2; const go = stroll(miller.g, t, on ? [[5.2, 0, 0.26, 0.165], [5.6, 0.1, 0.34, 0.165], [7, 0.72, 0.5, 0], [7.4, 0.72, 0.5, 0], [8.8, 0.12, 0.34, 0.165], [15, 0.12, 0.34, 0.165]] : [[0, 0.12, 0.34, 0.165]], 0.6); const load = t > 7.2 && t < 9; if (load) reach(miller.arms, 2.9, 0.1); else if (go) swing(miller.arms, t, true); else reach(miller.arms, t > 12.6 && t < 13.6 ? 1.4 + Math.sin(t * 24) * 0.6 : 0.3, 0.3)
      sacks.forEach((q, i) => { if (i === 3) { q.visible = load; q.position.set(miller.g.position.x, miller.g.position.y + 0.15, miller.g.position.z) } else { const a = on ? part(t, 9.3 + i * 0.6, 9.7 + i * 0.6) : 1; q.visible = a > 0; q.position.set(lerp(0.02, 0.27 + (i % 2) * 0.1, a), 0.165 + 0.25 * a * (1 - a) + (i > 1 ? 0.085 * a : 0), lerp(0.24, 0.3, a)); if (i > 1 && a === 1) q.position.x = 0.32 } })
      wind.forEach(({ w, i }) => { const a = (t * 0.55 + i / 6) % 1; show(w, on ? hold(a, 0, 0.25, 0.7, 1) * ramp(t, 3, 4) : 0); w.position.set(-1 + 2 * a, 0.5 + i * 0.13, 0.35 - (i % 3) * 0.2) })
    },
  })
}

// ---------- a man and a horse, both of them in the air ----------
function pegasus(s: Stage) {
  const { kit, root, sound, sparks, act } = s, g = kit.live(root, -13.96, G, 8.66), LOW = 0.34, HIGH = 1.15, BR = '#4f7468', post = kit.live(g); kit.box(post, '#b5aa9c', 0.13, 1, 0.13); const foot = kit.group(g); kit.box(foot, '#a89c92', 0.3, 0.035, 0.3)
  const top = kit.live(g), aim = kit.live(g), air = kit.live(top), h = horse(kit, air, BR, '#43655a'), wings = [-1, 1].map((q) => { const w = kit.live(h.g, 0.02, 0.3, q * 0.05), fan = (a: P2[]) => a.map(([x, z]): P2 => [x, z * q]); kit.area(w, BR, fan([[0.08, 0], [0.05, 0.26], [-0.01, 0.42], [-0.07, 0.4], [-0.12, 0.3], [-0.17, 0.2], [-0.19, 0.1], [-0.12, 0]]), { y: 0, h: 0.014, soft: false }); kit.area(w, '#5c8577', fan([[0.08, 0], [0.04, 0.2], [-0.05, 0.24], [-0.1, 0.12], [-0.07, 0]]), { y: 0.014, h: 0.01, soft: false }); return w }); h.g.rotation.z = 0.62
  const man = bronze(kit, air, BR, 0.34, false); man.g.position.set(0.16, 0.5, 0); man.g.rotation.set(0, TAU / 4, 0)
  const milles = local(s, g, 4, SIZE, { hat: '#3a3a44', hair: '#d9d6cf' }, '#6b5a44'), folk = crowd(s, g, [[-0.5, 0.42, 2.2], [0.5, 0.42, -2.2], [-0.72, 0.24, 1.9]], 2), jib = kit.live(g); kit.box(jib, '#d9a441', 0.22, 0.1, 0.16, 0, 0.03, 0); kit.box(jib, '#3a4048', 0.24, 0.03, 0.18); kit.rod(jib, '#d9a441', [0.03, 0.1, 0], [-0.42, 1.95, 0], 0.014); const rope = kit.live(jib); kit.rod(rope, '#3a3a40', [-0.42, 1.95, 0], [-0.42, 1, 0], 0.004)
  const loop = (k: number): P2 => [1.15 * Math.sin(k * TAU), 0.55 * Math.sin(k * TAU * 2) * 0.5 - 0.62 * (1 - Math.cos(k * TAU))]
  act('pegasus', g, {
    seconds: 15, focus: 0.055, look: aim, walk: [[0, -18, 13, 1.1], [5, -10, 12, 1.35], [7.2, -4, 12, 1.5], [11, 8, 12, 1.5], [15, -14, 13, 1.2]], photo: 12.9,
    cues: [[0.4, () => sound.note(64, { voice: 'wood', dur: 0.1, vol: 0.14 })], [1.6, () => sound.glide(420, 260, { dur: 0.5, vol: 0.06 })], [3, () => sound.glide(70, 150, { dur: 2.6, vol: 0.1, type: 'sawtooth' })], [5.9, () => { sound.tune('60:.5 67:.5 72:1', { bpm: 150, voice: 'bell', vol: 0.12 }); sparks.burst(spot(g, 0, HIGH, 0), { n: 10, colors: ['#ffffff', '#b5aa9c'], up: 0.2, speed: 0.4, gravity: 1, size: 0.02 }) }], [7.1, () => sound.tune('62:1 69:1 74:1 78:2 76:1 74:1 81:3', { bpm: 158, voice: 'organ', vol: 0.11 })], ...beat(7.2, 11.6, 0.5, () => sound.hiss({ from: 300, to: 900, dur: 0.26, vol: 0.09 })), [12, () => { sound.note(50, { voice: 'bell', dur: 1.2, vol: 0.18 }); sparks.burst(spot(g, 0, HIGH + 0.5, 0), { n: 18, colors: [GOLD, '#ffffff'], up: 0.4, speed: 0.5, gravity: 0.5, size: 0.02 }) }]],
    play(t) {
      const on = t > 0, y = on ? lerp(LOW, HIGH, ramp(t, 3.2, 5.8)) : HIGH; post.scale.y = y; top.position.y = y; const fly = ramp(t, 7.1, 12), up = t > 7 && t < 12, [x, z] = loop(fly); air.position.set(x, 0.55 * hold(fly, 0, 0.3, 0.65, 1), z); air.rotation.set(0, up ? -Math.atan2(loop(fly + 0.01)[1] - loop(fly - 0.01)[1], loop(fly + 0.01)[0] - loop(fly - 0.01)[0]) * hold(t, 7, 7.5, 11.3, 12) : 0, 0)
      aim.position.set(x * 0.45, y + 0.42 + 0.55 * hold(t, 7.2, 8.2, 10.8, 12), z * 0.3)
      h.g.rotation.z = 0.62 - 0.35 * hold(t, 7.2, 7.8, 11.2, 12); h.trot(up ? t * 0.8 : 0.4, 1); const lift = 0.75 + (up ? 0.34 * Math.sin(t * 11) : 0), lean = h.g.rotation.z, tip = 0.3 + 0.38 * Math.sin(lift); wings.forEach((w, i) => (w.rotation.x = (i ? -1 : 1) * lift))
      // He only touches it with the tip of one foot. That is the whole trick.
      man.g.position.set(-tip * Math.sin(lean), 0.01 + tip * Math.cos(lean), 0.05 + 0.38 * Math.cos(lift)); man.g.rotation.set(0.75, TAU / 4, 0, 'YXZ'); reach(man.arms, 2.5, 0.35)
      milles.g.visible = on; stroll(milles.g, t, [[0, 0.1, 0.55], [2.6, 0.1, 0.55], [3.2, -0.15, 0.66], [15, -0.15, 0.66]], Math.PI); point(milles, t < 1.4 ? 0.3 : t < 2.6 ? 2.2 + 0.5 * Math.sin(t * 9) : t < 6 ? 2.5 + 0.4 * Math.sin(t * 4) : up ? 2.9 : 0.2)
      folk.forEach(({ g: m, arms, x: a, z: b, turn }, i) => { m.visible = on; m.position.set(a, up ? 0.02 * Math.abs(Math.sin(t * 7 + i)) : 0, b); m.rotation.y = turn; m.rotation.x = t > 3 ? -0.25 : 0.1; reach(arms, up ? 2.7 : t > 1 && t < 2.6 ? 0.7 : 0.1, up || t > 1 && t < 2.6 ? 0.5 : 0) })
      show(jib, hold(t, 2.4, 2.9, 6, 6.6)); jib.position.set(0.42, 0, -0.1); rope.visible = true
    },
  })

}
