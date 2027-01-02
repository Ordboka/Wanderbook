// Newer guests of the town: a ship that is taller than the houses, an iron man with wet feet, a wall that answers back, and a sloop with 52 people in it.
import * as T from 'three'
import type P from './location'
import { boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { Kit, P2 } from '@/engine/kit'
import type { World3D } from '@/engine/world'
import { V, doll, inside, limb, show, type Cue } from '../parts'

type World = World3D<keyof typeof P.secrets>
const G = 0.3

/** The cruise ship. It lies outside until somebody asks, and then it comes in. `quay(s, n)` is a point in the harbour. */
export function vagen({ kit, root, sound, act }: World, quay: (s: number, n: number) => P2, F: number) {
  const lane = (k: number) => quay(lerp(14.4, 5.4, k), 1.1 * (1 - Math.min(1, k * 1.25)) ** 1.6 + 0.02), [x0, z0] = lane(0), [x1, z1] = lane(1), ship = kit.live(root), hull = kit.live(ship), turn = Math.atan2(quay(0, 0)[0] - quay(1, 0)[0], quay(0, 0)[1] - quay(1, 0)[1]) - Math.PI / 2
  kit.area(hull, '#1d3a72', [[-2.5, -0.44], [1.6, -0.46], [2.7, 0], [1.6, 0.46], [-2.5, 0.44]], { h: 0.3, soft: false, y: -0.05 }); kit.area(hull, '#ffffff', [[-2.55, -0.45], [1.7, -0.47], [2.85, 0], [1.7, 0.47], [-2.55, 0.45]], { h: 0.5, soft: false, y: 0.25 })
  for (let i = 0; i < 5; i++) { const w = 3.9 - i * 0.3; kit.box(hull, '#ffffff', w, 0.24, 0.84 - i * 0.03, -0.45 - i * 0.05, 0.72 + i * 0.25, 0); kit.box(hull, kit.window, w - 0.2, 0.09, 0.86 - i * 0.03, -0.45 - i * 0.05, 0.78 + i * 0.25, 0); kit.box(hull, '#dfe6ea', w + 0.06, 0.02, 0.88 - i * 0.03, -0.45 - i * 0.05, 0.95 + i * 0.25, 0) }
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) kit.ball(hull, '#f2a23a', 0.13, -1.9 + i * 0.58, 0.66, s * 0.46, 0.06, 0.05)
  kit.disk(hull, '#e8402f', 0.22, 0.5, -1.6, 1.95, 0, 0.17); kit.disk(hull, '#ffffff', 0.21, 0.09, -1.6, 2.15, 0, 0.2); kit.box(hull, '#bfe4f2', 0.8, 0.03, 0.4, 0.2, 1.97, 0); kit.tube(hull, '#f2c23a', [[-0.5, 1.97, 0.1], [-0.5, 2.5, 0.1], [-0.2, 2.4, -0.15], [0, 2.15, 0.1], [0.1, 2, 0.1]], 0.04)
  const puffs = [0, 1, 2].map((i) => { const p = kit.live(ship); kit.ball(p, '#eef1f3', 0.16 + 0.03 * i); return p })
  // The people who live in the white house by the quay were about to have breakfast.
  const [hx, hz] = quay(4, 1.75), couple = kit.live(root, hx, G, hz); couple.rotation.y = 0.576 - Math.PI / 2; const pair = ['#3b7ea1', '#d8573c'].map((c, i) => { const d = doll(kit, couple, c, { hair: ['#e4e2dc', '#e0b04a'][i] }); d.position.set(i * 0.34 - 0.17, 0.02, 0); return { d, arm: limb(kit, d, c, i ? 1 : -1) } }), cup = kit.live(pair[0].arm, -0.03, -0.2, 0.03); kit.disk(cup, '#ffffff', 0.04, 0.07, 0, 0, 0, 0.05, 10)
  const crowd = Array.from({ length: 14 }, (_, i) => { const g = kit.live(root); kit.lathe(g, ['#ff8f3a', '#3fa7c0', '#f4c02c', '#ff5fa2', '#ffffff', '#6fb653'][i % 6], [[0, 0], [0.12, 0], [0.1, 0.2], [0, 0.28]], 0, 0, 0, 9); kit.ball(g, '#f0c09a', 0.085, 0, 0.35, 0); kit.disk(g, ['#ffffff', '#f0d58a'][i % 2], 0.11, 0.025, 0, 0.4, 0, 0.1, 10); return { g, i } })
  const [ax, az] = quay(4.9, 0.6), [bx, bz] = quay(4.6, 1.14), [cx, cz] = quay(-0.6, 1.02), eye = kit.live(root)
  act('vagen', ship, {
    seconds: 12,
    cues: [[0.4, () => { sound.note(38, { voice: 'brass', dur: 1.5, vol: 0.15 }); sound.note(45, { voice: 'brass', dur: 1.5, vol: 0.1 }) }], [0.5, () => sound.glide(50, 70, { dur: 3.6, type: 'sawtooth', vol: 0.05 })], [3.1, () => sound.glide(900, 500, { dur: 0.3, vol: 0.07 })], [4.6, () => sound.note(33, { voice: 'wood', dur: 0.6, vol: 0.3 })], [5.1, () => sound.tune('67:.5 71:.5 74:.5 71:.5 72:.5 69:.5 67:1 67:.5 71:.5 74:.5 79:.5 78:.5 76:.5 74:1', { bpm: 220, voice: 'wood', vol: 0.12 })], ...Array.from({ length: 12 }, (_, i): Cue => [5.3 + i * 0.26, () => sound.hiss({ from: 5000, to: 3000, dur: 0.05, vol: 0.05 })]), [9.6, () => { sound.note(38, { voice: 'brass', dur: 1.1, vol: 0.13 }); sound.note(45, { voice: 'brass', dur: 1.1, vol: 0.09 }) }]],
    play(t) {
      // It comes in past the breakfast table, and lets everybody out at once.
      const inn = ramp(t, 0.4, 4.6), out = ramp(t, 9.6, 11.9), k = inn * (1 - out), [sx, sz] = lane(k); ship.position.set(sx, 0.015 * Math.sin(t * 1.6), sz); ship.rotation.y = turn; hull.position.y = 0.05 * boing(t, 4.6, 12, 4)
      puffs.forEach((p, i) => { const u = (t * 0.7 + i / 3) % 1; show(p, t > 0.3 && t < 11.7 ? Math.sin(Math.PI * u) : 0, 1 + u); p.position.set(-1.6 - 0.5 * u, 2.5 + 0.9 * u, 0) })
      const gawk = hold(t, 1.6, 2.6, 9, 10); pair.forEach(({ d, arm }, i) => { d.rotation.x = -0.28 * gawk; d.position.y = 0.02 + 0.14 * hop(t, 3.1 + i * 0.15, 3.5 + i * 0.15); arm.rotation.x = i ? -2.5 * hold(t, 5.6, 6, 8.4, 8.8) : -1.2; arm.rotation.z = i ? 0.35 * Math.sin(t * 9) * hold(t, 5.6, 6, 8.4, 8.8) : 0 }); cup.rotation.x = 1.6 * hold(t, 3.1, 3.4, 5, 5.4)
      crowd.forEach(({ g, i }) => { const s = 4.9 + i * 0.22, a = part(t, s, s + 0.5), b = part(t, s + 0.5, s + 3), side = 0.24 * ((i % 3) - 1); show(g, t > s ? hold(t, s, s + 0.15, s + 2.7, s + 3) : 0, 1); const x = a < 1 ? lerp(ax, bx, a) : lerp(bx, cx, b), z = a < 1 ? lerp(az, bz, a) : lerp(bz, cz, b); g.position.set(x + side * 0.8, (a < 1 ? lerp(0.55, G, a) : G) + 0.05 * Math.abs(Math.sin(t * 13 + i * 2)), z + side * 0.5); g.rotation.y = a < 1 ? 0.6 : 0.576 })
      const f = ramp(t, 0.3, 4) * (1 - ramp(t, 10.8, 11.9)); eye.position.set(lerp(x0, x1, 0.2 + 0.75 * f), 1, lerp(z0, z1, 0.2 + 0.75 * f))
    },
    focus: 0.29 * F, look: eye, photo: 6.8, walk: [[0, 6, 28], [5, 14, 33], [12, 8, 30]],
  })
}

/** Restauration, the first emigrant ship. Stavanger on the left, New York on the right, and very little Atlantic in between. */
export function sloop({ kit, root, sound, sparks, secret }: World, [x, z]: P2, turn: number, F: number) {
  const g = kit.live(root, x, 0, z); g.rotation.y = turn
  for (const s of [-1, 1]) { kit.box(g, s < 0 ? '#a87a4c' : '#8f8881', 0.85, 0.24, 0.9, s * 1.75, -0.02, 0); for (const v of [-0.36, 0.36]) kit.rod(g, '#6b4a35', [s * 1.4, -0.15, v], [s * 1.4, 0.36, v], 0.035) } kit.flag(g, -2.02, 0.22, -0.3, { h: 0.75 }); const pole = kit.group(g, 2.02, 0.22, -0.3); kit.rod(pole, '#d9d2c4', [0, 0, 0], [0, 0.8, 0], 0.018); for (let i = 0; i < 5; i++) kit.box(pole, i % 2 ? '#ffffff' : '#c8372d', 0.4, 0.05, 0.012, 0.2, 0.54 + i * 0.05, 0); kit.box(pole, '#1d3a72', 0.17, 0.15, 0.016, 0.09, 0.64, 0)
  const ship = kit.live(g), body = kit.live(ship); kit.area(body, '#6b4a35', [[-0.62, -0.2], [0.2, -0.25], [0.75, 0], [0.2, 0.25], [-0.62, 0.2]], { h: 0.3, soft: false, y: -0.06 }); kit.area(body, '#e2c79a', [[-0.64, -0.21], [0.2, -0.26], [0.78, 0], [0.2, 0.26], [-0.64, 0.21]], { h: 0.05, soft: false, y: 0.2 }); kit.box(body, '#f4efe2', 0.32, 0.14, 0.24, -0.34, 0.25, 0); kit.rod(body, '#8a6242', [0.08, 0.2, 0], [0.08, 1.45, 0], 0.03); kit.rod(body, '#8a6242', [0.7, 0.26, 0], [1.05, 0.42, 0], 0.02)
  const sail = kit.live(body, 0.08, 0.36, 0); kit.cut(sail, '#fff8ea', [[-0.03, 0], [-0.62, 0.02], [-0.45, 0.78], [-0.03, 0.98]], 0.02); kit.cut(sail, '#fff8ea', [[0.05, 0.02], [0.86, 0.06], [0.05, 0.92]], 0.02)
  const folk = Array.from({ length: 18 }, (_, i) => { const d = kit.live(g); kit.lathe(d, ['#3f6f9a', '#c8553d', '#5b7a4a', '#8a5a9e', '#6d5238', '#e9b23b'][i % 6], [[0, 0], [0.1, 0], [0.085, 0.16], [0, 0.23]], 0, 0, 0, 9); kit.ball(d, '#f0c09a', 0.07, 0, 0.28, 0); kit.ball(d, i % 2 ? '#f4f1ea' : '#4a2f22', 0.074, 0, 0.3, -0.018); return { d, i } })
  const heads = Array.from({ length: 11 }, (_, i) => { const d = kit.live(body); kit.ball(d, '#f0c09a', 0.07); kit.ball(d, i % 2 ? '#f4f1ea' : '#4a2f22', 0.074, 0, 0.02, -0.018); d.position.set(-0.5 + i * 0.1, 0.34 + (i > 1 && i < 5 ? 0.1 : 0), 0.13 * (i % 3 - 1)); return d }), baby = kit.live(body, 0.42, 0.42, 0.12); kit.ball(baby, '#ffffff', 0.09, 0, 0, 0, 0.075, 0.12); kit.ball(baby, '#f3c9ae', 0.055, 0, 0.03, 0.08)
  const officer = doll(kit, g, '#1d3a72', { hat: '#1d3a72', trousers: '#f4efe2' }), arm = limb(kit, officer, '#1d3a72', 1); officer.position.set(1.62, 0.22, 0.1); officer.rotation.y = -0.9; const paper = kit.live(arm, 0.02, -0.22, 0.02); kit.box(paper, '#fff6df', 0.18, 0.24, 0.012, 0, -0.2, 0)
  const signs = [['52', '#33251d'], ['53', '#33251d'], ['TOO MANY!', '#b8263a'], ['all right', '#2f6b3a']].map(([s, ink]) => { const b = kit.live(g); kit.sign(b, s, 0.36, 0, 0, 0, { ink }); return b })
  secret('sloop', g, {
    seconds: 12,
    cues: [...folk.map((_, i): Cue => [0.6 + i * 0.17, () => sound.note(52 + ((i * 3) % 14), { voice: 'wood', dur: 0.07, vol: 0.15 })]), [4, () => sound.tune('60:1 64:.5 67:1 65:.5 64:1 62:.5 60:1', { bpm: 170, voice: 'brass', vol: 0.06 })], [4.2, () => sound.hiss({ from: 400, to: 900, dur: 3, vol: 0.12 })], [6.2, () => { sound.glide(700, 950, { dur: 0.18, vol: 0.09 }); sound.glide(700, 950, { dur: 0.18, vol: 0.09, delay: 0.28 }) }], [7.9, () => sound.tune('48:.5 47:.5 46:1', { bpm: 170, voice: 'brass', vol: 0.09 })], [9.4, () => { sound.note(45, { voice: 'wood', vol: 0.3 }); sound.tune('72:.5 76:.5 79:1.5', { bpm: 220, voice: 'bell', vol: 0.11 }) }], [9.5, () => sparks.burst(inside(ship, 0, 0.9, 0), { n: 26, colors: ['#ffffff', '#c8372d', '#1d3a72'], up: 1.6, speed: 1 })]],
    play(t) {
      const on = t > 0, over = ramp(t, 4.2, 7.6), home = ramp(t, 11.2, 11.9), low = on ? 0.1 * part(t, 0.6, 3.8) * (1 - home) : 0, wild = hold(t, 4.4, 5, 7, 7.6)
      ship.position.set(lerp(-0.62, 0.36, over * (1 - home)), -low + 0.05 * wild * Math.sin(t * 5), 0); body.rotation.set(0.1 * wild * Math.sin(t * 3.1), 0, 0.14 * wild * Math.sin(t * 4.3)); sail.scale.set(1, Math.max(0.01, on ? ramp(t, 3.8, 4.4) * (1 - home) + (1 - ramp(t, 0.1, 0.4)) + ramp(t, 11.6, 12) : 1), 1)
      // Fifty-two people go into one small ship. Do not ask how.
      folk.forEach(({ d, i }) => { const s = 0.6 + i * 0.17, k = part(t, s, s + 0.75), j = part(k, 0.55, 1); show(d, on && k > 0 && k < 1 ? hold(k, 0, 0.12, 0.92, 1) : 0); d.position.set(lerp(-2.7, -0.75 + 0.25 * j, k), lerp(0.31, 0.22, part(k, 0.2, 0.35)) + 0.04 * Math.abs(Math.sin(k * 16)) + 0.3 * hop(j, 0, 1), lerp(0.26, 0.02, k)); d.rotation.y = Math.PI / 2 })
      heads.forEach((h, i) => { show(h, on && t > 0.9 + i * 0.27 ? 1 - home : 0); h.position.y = 0.34 + (i > 1 && i < 5 ? 0.1 : 0) + 0.03 * Math.sin(t * 8 + i * 2) + 0.09 * hold(t, 9.5, 9.7, 10.8, 11.1) * Math.abs(Math.sin(t * 9 + i)) }); show(baby, t > 6.2 ? pop(part(t, 6.2, 6.5)) * (1 - home) : 0); baby.rotation.z = 0.2 * Math.sin(t * 7)
      const times = [[2.4, 6.1], [6.2, 7.8], [7.9, 9.3], [9.4, 11.1]]; signs.forEach((s, i) => { const [a, b] = times[i]; show(s, t > a && t < b ? pop(part(t, a, a + 0.25)) : 0); s.position.set(i < 2 ? ship.position.x : 0.9, 1.72, 0.1) })
      const stop = hold(t, 7.8, 8.1, 9.1, 9.4); arm.rotation.x = -1.5 * stop - 2.4 * hold(t, 9.4, 9.6, 10.8, 11.2); paper.visible = t > 9.3 && t < 11.2; officer.position.y = 0.22 + 0.05 * Math.abs(Math.sin(t * 14)) * stop; officer.rotation.y = lerp(-0.9, -1.3, stop)
    },
    idle(t) { ship.position.y = 0.02 * Math.sin(t * 1.4); body.rotation.x = 0.03 * Math.sin(t * 1.1) },
    focus: 0.2 * F, look: [0, 0.75, 0], photo: 6.9,
  })
  void V; void dice
}

/** One of Antony Gormley's iron men, all alike. In one piece. */
export const ironMan = (kit: Kit, p: T.Object3D, x: number, y: number, z: number, turn = 0, size = 1) => {
  const g = kit.group(p, x, y, z), c = '#8a4f33', d = '#74402a'; g.rotation.y = turn; g.scale.setScalar(size)
  for (const s of [-1, 1]) { kit.rod(g, c, [s * 0.045, 0, 0], [s * 0.04, 0.24, 0], 0.042); kit.rod(g, d, [s * 0.115, 0.22, 0], [s * 0.095, 0.42, 0], 0.028) } kit.ball(g, c, 0.1, 0, 0.35, 0, 0.14, 0.07); kit.ball(g, c, 0.072, 0, 0.545, 0, 0.085); return g
}

/** The last of the 23, who has walked as far as he could. `spot` is where he stands in the sea, `shore` where the lady stands. */
export function iron({ kit, root, sound, sparks, secret }: World, spot: P2, shore: P2, F: number) {
  const g = kit.live(root, spot[0], 0, spot[1]); ironMan(kit, g, 0, -0.42, 0, 0, 1.75); kit.ring(g, '#e6f5f8', 0.27, 0.018, 0, 0.02, 0).rotation.x = Math.PI / 2
  const dx = shore[0] - spot[0], dz = shore[1] - spot[1], way = Math.atan2(-dx, -dz), lady = doll(kit, g, '#c04f8a', { skirt: '#5a4a6e', hair: '#e4e2dc', hat: '#8a5a9e' }), arms = [-1, 1].map((s) => limb(kit, lady, '#c04f8a', s)); lady.position.set(dx, G, dz); lady.rotation.y = way; lady.scale.setScalar(1.25)
  const buoy = kit.live(g); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; kit.rod(buoy, i % 2 ? '#ffffff' : '#ff6a2a', [Math.cos(a) * 0.2, 0, Math.sin(a) * 0.2], [Math.cos(a + 0.79) * 0.2, 0, Math.sin(a + 0.79) * 0.2], 0.055) }
  const line = kit.live(g), rope = kit.live(line); kit.rod(rope, '#f4e3b0', [0, 0, 0], [0, 0, 1], 0.012); const scarf = kit.live(g, 0, 0.44, 0); kit.ring(scarf, '#e8402f', 0.11, 0.035).rotation.x = Math.PI / 2; kit.box(scarf, '#e8402f', 0.07, 0.24, 0.03, 0.07, -0.24, 0.11); const bird = kit.gull(g, 0, 0, 0, 0.8), words = kit.live(g, dx, 1.35, dz); kit.sign(words, '“Hello?”', 0.28)
  secret('iron', g, {
    seconds: 11,
    cues: [[0.5, () => sound.tune('64:.5 71:1', { bpm: 190, voice: 'wood', vol: 0.15 })], [1.7, () => sound.tune('64:.5 72:1', { bpm: 190, voice: 'wood', vol: 0.18 })], [2.8, () => sound.glide(300, 900, { dur: 0.8, vol: 0.09 })], [3.7, () => { sound.note(76, { voice: 'bell', dur: 0.5, vol: 0.2 }); sparks.burst(inside(g, 0, 0.3, 0), { n: 14, colors: ['#ffffff', '#bfe6ee'], up: 1.1, speed: 0.6 }) }], ...[4.4, 5, 5.6].map((s): Cue => [s, () => sound.glide(160, 210, { dur: 0.35, type: 'sawtooth', vol: 0.05 })]), [6.3, () => { sound.glide(600, 200, { dur: 0.3, vol: 0.09 }); sound.note(40, { voice: 'wood', vol: 0.25, delay: 0.25 }) }], [8.2, () => sound.glide(1500, 1100, { dur: 0.3, vol: 0.06 })], [9, () => sound.tune('60:.5 64:.5 67', { bpm: 190, voice: 'glass', vol: 0.1 })]],
    play(t) {
      // She has shouted twice. She throws the lifebuoy, and pulls. Nobody has ever been so hard to rescue.
      const fly = part(t, 2.8, 3.7), pull = t > 4.2 && t < 6.2 ? Math.max(0, Math.sin((t - 4.2) * 10.4)) : 0, fall = hold(t, 6.2, 6.4, 7, 7.4), gone = 1 - ramp(t, 10.3, 10.8), hx = dx, hz = dz
      buoy.visible = gone > 0.02 && t > 0; buoy.scale.setScalar(Math.max(0.01, gone)); buoy.position.set(lerp(hx, 0, fly), lerp(0.75, 0.2, fly) + 1.2 * hop(fly, 0, 1), lerp(hz, 0, fly)); buoy.rotation.set(lerp(1.3, 0, fly) + fly * Math.PI * 2, 0, 0); if (fly === 0) buoy.position.x += 0.02
      show(words, t > 0.5 && t < 2.6 ? pop(part(t, 0.5, 0.8)) * (1 + 0.3 * hold(t, 1.7, 1.85, 2.3, 2.6)) : 0)
      lady.position.set(dx * (1 + 0.12 * pull), G + 0.08 * hop(t, 1.7, 2), dz * (1 + 0.12 * pull)); lady.rotation.set(-0.5 * pull * (pull > 0 ? 1 : 0) - 1.2 * fall, way, 0, 'YXZ'); arms.forEach((a, i) => { a.rotation.x = t > 2.4 && t < 6.2 ? -1.5 - 0.9 * hold(t, 2.5, 2.7, 2.8, 3) : -2.6 * (i ? 1 : 0) * hold(t, 0.4, 0.6, 2.2, 2.4); a.rotation.z = i && t < 2.4 ? 0.4 * Math.sin(t * 12) * hold(t, 0.4, 0.6, 2.2, 2.4) : 0 })
      line.visible = t > 2.9 && t < 6.3; const a = V(lady.position.x * 0.9, G + 0.35, lady.position.z * 0.9), b = buoy.position; line.position.copy(a); line.rotation.y = Math.atan2(b.x - a.x, b.z - a.z); rope.rotation.x = -Math.atan2(b.y - a.y, Math.hypot(b.x - a.x, b.z - a.z)); rope.scale.z = Math.max(0.01, a.distanceTo(b))
      // Then she gives him her scarf instead.
      const give = part(t, 7.5, 8.1); show(scarf, t > 7.5 ? ramp(t, 7.5, 7.7) * gone : 0, 1.3); scarf.position.set(lerp(dx, 0, give), lerp(G + 0.45, 0.44, give) + 0.5 * hop(give, 0, 1), lerp(dz, 0, give)); const land = ramp(t, 7.6, 8.8); bird.visible = t > 7.6; bird.position.set(lerp(-2, 0, land), lerp(2, 0.76, land) + 0.9 * part(t, 10, 11), lerp(-1.4, 0, land)); bird.rotation.y = -0.6; bird.flap(land < 1 || t > 10 ? t * 16 : 0); if (t > 10.7) bird.visible = false
    },
    idle(t) { scarf.visible = false; bird.visible = t % 18 > 6; bird.position.set(0, 0.76, 0); bird.rotation.y = 0.5 * Math.sin(t * 0.4); bird.flap(0) },
    focus: 0.17 * F, look: [dx * 0.5 - 0.7, 0.5, dz * 0.5 - 0.7], photo: 5.8,
  })
}

/** A grey wall, a painter on a ladder, and a dog who does not know anything about art. */
export function nuart({ kit, root, sound, sparks, secret }: World, [x, z]: P2, turn: number, F: number) {
  const g = kit.live(root, x, G, z); g.rotation.y = turn; kit.box(g, '#b9bcbc', 2.5, 1.65, 0.9, 0, 0, -0.5); kit.box(g, '#8f9498', 2.6, 0.07, 1, 0, 1.65, -0.5); for (const s of [-1, 1]) kit.box(g, kit.window, 0.02, 0.3, 0.3, s * 1.26, 0.9, -0.5); kit.area(g, '#cfc9bb', [[-1.5, -0.05], [1.5, -0.05], [1.5, 1.1], [-1.95, 1.1], [-1.95, -0.05]], { h: 0.03, soft: false })
  const paints: [string, number, number, number, number][] = [['#ff5fa2', -0.7, 1.05, 0.42, 0.3], ['#35a79c', 0.1, 0.5, 0.75, 0.32], ['#f4c02c', 0.75, 1.1, 0.36, 0.34], ['#6b5bc4', -0.85, 0.42, 0.3, 0.26], ['#3fa7c0', 0.95, 0.4, 0.24, 0.24]], blobs = paints.map(([c, a, b, r, h], i) => { const o = kit.live(g, a, b, -0.045 + i * 0.002); kit.ball(o, c, r, 0, 0, 0, h, 0.012); return o })
  const cat = kit.live(g), belly = '#ff8a2e', flat = 0.02; kit.ball(cat, belly, 0.36, 0, 0.36, 0, 0.27, flat); kit.ball(cat, belly, 0.22, 0.42, 0.66, 0.004, 0.19, flat); for (const s of [-1, 1]) { kit.cut(cat, belly, [[-0.08, 0], [0.08, 0], [s * 0.03, 0.17]], 0.03, 0.42 + s * 0.12, 0.78, 0); kit.ball(cat, '#ffffff', 0.055, 0.42 + s * 0.08, 0.69, 0.02, 0.065, 0.012); kit.ball(cat, '#22202b', 0.024, 0.44 + s * 0.08, 0.69, 0.034, 0.045, 0.008) } for (let i = 0; i < 4; i++) kit.box(cat, '#c8553d', 0.05, 0.24, 0.02, -0.22 + i * 0.13, 0.4, 0.014).rotation.z = 0.2; for (const [a] of [[-0.24], [-0.08], [0.12], [0.26]]) kit.box(cat, belly, 0.075, 0.2, 0.03, a, 0, 0); const tail = kit.live(cat, -0.33, 0.42, 0); kit.tube(tail, belly, [[0, 0, 0], [-0.2, 0.05, 0], [-0.26, 0.28, 0], [-0.16, 0.42, 0]], 0.045)
  const artist = doll(kit, g, '#2b2e38', { trousers: '#5a6472', hat: '#e4537a' }), arm = limb(kit, artist, '#2b2e38', 1), can = kit.live(arm, 0.02, -0.21, 0); kit.disk(can, '#e4e8ea', 0.035, 0.1, 0, -0.07, 0, 0.035, 10); artist.scale.setScalar(1.25); const ladder = kit.live(g); for (const s of [-1, 1]) kit.rod(ladder, '#d9d2c4', [s * 0.12, 0, 0.34], [s * 0.1, 0.95, 0.04], 0.016); for (let i = 0; i < 6; i++) kit.rod(ladder, '#d9d2c4', [-0.12, 0.12 + i * 0.15, 0.3 - i * 0.047], [0.12, 0.12 + i * 0.15, 0.3 - i * 0.047], 0.012)
  const dog = kit.live(g); kit.ball(dog, '#8a5a34', 0.17, 0, 0.21, 0, 0.1, 0.09); kit.ball(dog, '#8a5a34', 0.09, 0.19, 0.33, 0); kit.ball(dog, '#5a3a22', 0.05, 0.27, 0.31, 0, 0.035, 0.04); for (const s of [-1, 1]) { kit.ball(dog, '#5a3a22', 0.045, 0.16, 0.35, s * 0.085, 0.07, 0.02); for (const u of [-0.1, 0.1]) kit.rod(dog, '#8a5a34', [u, 0, s * 0.05], [u, 0.16, s * 0.05], 0.022) } kit.rod(dog, '#8a5a34', [-0.15, 0.25, 0], [-0.26, 0.38, 0], 0.02)
  secret('nuart', g, {
    seconds: 11,
    cues: [...paints.map((_, i): Cue => [0.6 + i * 0.5, () => { sound.hiss({ from: 3200, to: 2400, dur: 0.4, vol: 0.1 }); sound.note([60, 64, 67, 71, 74][i], { voice: 'wood', dur: 0.12, vol: 0.12 }) }]), [3.3, () => sound.hiss({ from: 3200, to: 2000, dur: 0.8, vol: 0.12 })], [4.2, () => sound.tune('67:.5 72:1', { bpm: 210, voice: 'glass', vol: 0.12 })], ...[5.3, 5.6, 6.1, 6.4].map((s): Cue => [s, () => sound.glide(420, 220, { dur: 0.1, type: 'sawtooth', vol: 0.09 })]), [6.8, () => sound.glide(900, 1500, { dur: 0.35, vol: 0.09 })], [7.3, () => sound.glide(900, 300, { dur: 0.4, vol: 0.1 })], [8, () => sound.tune('60:.5 63:.5 65:.5 66:.5 67:1', { bpm: 230, voice: 'brass', vol: 0.06 })]],
    play(t) {
      const wipe = t > 0 && t < 0.5 ? 1 - part(t, 0.1, 0.5) : 1; blobs.forEach((b, i) => { const s = 0.6 + i * 0.5; show(b, t === 0 ? 1 : t < 0.5 ? wipe : pop(part(t, s, s + 0.4))) })
      const round = (k: number) => 0.15 + (Math.PI - 0.3) * (ramp(k, 0.2, 0.3) - ramp(k, 0.7, 0.8))
      // The cat is only paint. The dog says so, loudly. The cat gets up.
      const made = t === 0 ? 1 : t < 0.5 ? wipe : pop(part(t, 3.3, 4)), step = ramp(t, 6.7, 7.1), chase = part(t, 7.2, 9.4), back = ramp(t, 9.8, 10.6), path = (k: number): P2 => { const a = k * Math.PI * 2; return [0.05 + 0.8 * Math.sin(a), 0.62 - 0.3 * Math.cos(a)] }
      show(cat, made); const [cx, cz] = path(chase), loose = step * (1 - back); cat.position.set(lerp(-0.15, cx, loose), lerp(0.45, 0.04 + 0.09 * Math.abs(Math.sin(t * 13)) * (chase > 0 && chase < 1 ? 1 : 0), loose), lerp(-0.02, cz, loose)); cat.rotation.y = loose > 0.9 && chase < 1 ? round(chase) : 0; tail.rotation.z = 0.3 * Math.sin(t * (t > 5 ? 14 : 4))
      const come = ramp(t, 4.3, 5.1), flee = 0.2 + part(t, 7.2, 9.4), [dx, dz] = path(flee), leave = ramp(t, 9.4, 9.95), home = part(t, 9.95, 10.45), run = t > 7.2; dog.visible = t > 4.2 && t < 10.5; dog.scale.setScalar(1.15); dog.position.set(run ? lerp(dx, 1.62, leave) : lerp(1.62, 0.81, part(come, 0.5, 1)), 0.03 + 0.08 * (hop(t, 5.3, 5.5) + hop(t, 5.6, 5.8) + hop(t, 6.1, 6.3) + hop(t, 6.4, 6.6)) + (run && t < 10 ? 0.06 * Math.abs(Math.sin(t * 15)) : 0), run ? lerp(lerp(dz, 0.55, leave), -0.75, home) : lerp(-0.75, 0.55, part(come, 0, 0.55))); dog.rotation.y = run ? (home > 0 ? lerp(0, Math.PI / 2, part(home, 0, 0.3)) : leave > 0 ? 0.15 * (1 - leave) : round(flee % 1)) : lerp(-Math.PI / 2, -Math.PI * 1.12, part(come, 0.4, 0.7))
      // He moves the ladder along the wall from blot to blot, and gets out of the way when the dog comes.
      const REST = -1.72, x = [...paints.map((p) => p[1]), 0.1, REST].reduce((a, b, i) => lerp(a, b, i < 6 ? ramp(t, 0.25 + i * 0.5, 0.55 + i * 0.5) : ramp(t, 4.2, 4.8)), REST), up = ramp(t, 0.3, 0.55) * (1 - ramp(t, 3.95, 4.2))
      ladder.visible = t > 0.2 && t < 4.3; ladder.position.x = x; artist.position.set(x, 0.03 + 0.42 * up, lerp(0.62, 0.26, up)); artist.rotation.y = up > 0 ? Math.PI : t > 4.2 && t < 4.8 ? -1.6 : 0.8; artist.rotation.z = 0
      arm.rotation.x = up ? -2 + 0.4 * Math.sin(t * 14) : -2.7 * hold(t, 6.9, 7.1, 9, 9.4)
    },
    idle(t) { tail.rotation.z = 0.25 * Math.sin(t * 1.3) },
    focus: 0.19 * F, look: [0, 0.75, 0.2], photo: 8.2,
  })
}

/** Bjergsted: the concert hall, half red concrete, half glass. */
export function concertHall(kit: Kit, root: T.Object3D, [x, z]: P2, turn: number) {
  const g = kit.group(root, x, G, z); g.rotation.y = turn
  kit.box(g, '#d9d5cb', 2.6, 0.12, 1.5, 0, 0, 0); kit.box(g, '#9c4a36', 1.05, 1.15, 1.2, -0.6, 0.12, 0); kit.box(g, kit.glow('#ffd98a', '#a9c9d6', 0.9), 1.1, 1, 1.15, 0.6, 0.12, 0); kit.box(g, '#eceeed', 2.5, 0.08, 1.4, 0, 1.27, 0); for (let i = 0; i < 6; i++) kit.box(g, '#dfe4e6', 0.03, 0.995, 1.18, 0.12 + i * 0.19, 0.12, 0)
}

/** The Geopark: a playground made of old oil gear. */
export function geopark(kit: Kit, root: T.Object3D, [x, z]: P2) {
  const g = kit.group(root, x, G, z); kit.area(g, '#6b7078', [[-0.8, -0.5], [0.7, -0.55], [0.85, 0.35], [0, 0.6], [-0.85, 0.4]], { h: 0.03 })
  for (const [a, b, r, c] of [[-0.42, 0, 0.26, '#ff8a2e'], [0.35, -0.15, 0.3, '#f4c02c'], [0.15, 0.32, 0.18, '#e4537a']] as const) kit.ball(g, c, r, a, 0.02, b, r * 0.5); kit.tube(g, '#ff8a2e', [[-0.7, 0, 0.25], [-0.5, 0.5, 0.25], [0.1, 0.55, 0.05], [0.6, 0.3, 0.2], [0.65, 0, 0.25]], 0.06)
  const kids = ['#e8402f', '#3fa7c0', '#6fb653'].map((c, i) => { const d = doll(kit, g, c); d.scale.setScalar(0.62); d.position.set([-0.42, 0.35, 0.15][i], 0.14, [0, -0.15, 0.32][i]); return d })
  return (t: number) => kids.forEach((d, i) => { d.position.y = 0.13 + 0.24 * Math.abs(Math.sin(t * 2.6 + i * 1.1)); d.rotation.y = i * 2 + t * 0.4 })
}
