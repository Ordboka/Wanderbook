// Skien: the club that waited 69 years, and the street that changed from wood to brick in one hot night.
import * as T from 'three'
import { boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import type { World3D } from '@/engine/world'
import { doll, limb, show } from '../../more-romsdal/parts'
import { fire } from '../../shared'

type Cue = [number, () => void]
const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z)

/** Skien church: red brick, and two towers with green tops. */
export function church({ kit, root }: World3D, [x, z]: P2) {
  const g = kit.group(root, x, 0, z), brick = '#a9513f', stone = '#e6d8c2', copper = '#5f9a86'
  kit.box(g, '#8b8f9c', 1.5, 0.08, 2.3, 0, 0, -0.35); kit.box(g, brick, 0.9, 0.95, 1.7, 0, 0.05, -0.45); kit.cut(g, '#5a5f6b', [[-0.53, 0], [0.53, 0], [0, 0.62]], 1.74, 0, 0.98, -0.45); kit.box(g, brick, 1.4, 0.8, 0.5, 0, 0.05, -0.75); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) kit.box(g, kit.window, 0.03, 0.42, 0.13, s * 0.455, 0.34, 0.1 - i * 0.3)
  for (const s of [-1, 1]) { const X = s * 0.43; kit.box(g, brick, 0.4, 1.75, 0.42, X, 0.05, 0.42); for (const y of [0.62, 1.2, 1.76]) kit.box(g, stone, 0.44, 0.05, 0.46, X, y, 0.42); kit.box(g, kit.window, 0.13, 0.35, 0.03, X, 1.33, 0.635); kit.box(g, kit.window, 0.13, 0.32, 0.03, X, 0.76, 0.635); for (const q of [-1, 1]) for (const r of [-1, 1]) kit.cone(g, copper, 0.05, 0.25, X + q * 0.16, 1.8, 0.42 + r * 0.17, 4); const c = kit.cone(g, copper, 0.25, 1.15, X, 1.8, 0.42, 8); c.rotation.y = 0.39; kit.ball(g, '#e2b04a', 0.035, X, 2.98, 0.42) }
  kit.cut(g, brick, [[-0.25, 0], [0.25, 0], [0.25, 1.05], [0, 1.4], [-0.25, 1.05]], 0.3, 0, 0.05, 0.46); { const w = kit.disk(g, kit.window, 0.13, 0.03, 0, 0.95, 0.6, 0.13, 14); w.rotation.x = Math.PI / 2 } kit.box(g, stone, 0.26, 0.46, 0.04, 0, 0.08, 0.61); kit.box(g, '#5b3a2a', 0.2, 0.42, 0.05, 0, 0.08, 0.615)
  kit.halo(g, '#ffc766', 2.2, 0, 0.9, 1, { strength: 0.35 })
}

/** Odd: eleven cups, a rather long wait, and then number twelve. */
export function odd({ kit, root, sound, sparks, secret }: World3D, [x, z]: P2, turn: number) {
  const field = kit.live(root, x, 0, z); field.rotation.y = turn; const line = '#f7fbf0'
  kit.box(field, '#5b5f6b', 3.3, 0.05, 2.1); for (let i = 0; i < 6; i++) kit.box(field, i % 2 ? '#6fae4c' : '#7fbd58', 0.5, 0.07, 1.8, -1.25 + i * 0.5, 0, 0)
  for (const s of [-1, 1]) { kit.box(field, line, 3, 0.005, 0.025, 0, 0.07, s * 0.88); kit.box(field, line, 0.025, 0.005, 1.78, s * 1.48, 0.07, 0); kit.box(field, line, 0.025, 0.005, 0.9, s * 1.08, 0.07, 0); for (const q of [-1, 1]) kit.box(field, line, 0.42, 0.005, 0.025, s * 1.28, 0.07, q * 0.44) } kit.box(field, line, 0.025, 0.005, 1.78, 0, 0.07, 0); { const c = kit.ring(field, line, 0.28, 0.012, 0, 0.066, 0); c.rotation.x = Math.PI / 2 }
  // The stand, with a roof, and the ones who never stop singing.
  for (let i = 0; i < 3; i++) kit.box(field, '#8b8f9c', 2.8, 0.14 + i * 0.14, 0.22, 0, 0, -1.12 - i * 0.22); kit.box(field, '#3a3f4c', 2.9, 0.06, 0.95, 0, 1.02, -1.3).rotation.x = 0.12; for (const u of [-1.4, 0, 1.4]) kit.rod(field, '#3a3f4c', [u, 0, -1.72], [u, 1.05, -1.72], 0.03); kit.box(field, '#3a3f4c', 2.9, 0.9, 0.05, 0, 0.1, -1.76)
  const fans = Array.from({ length: 14 }, (_, i) => { const r = i % 2, o = kit.live(field, -1.25 + i * 0.192, 0.14 + r * 0.14, -1.12 - r * 0.22), c = ['#ffffff', '#22242c', '#ffffff', '#c8372d'][i % 4]; kit.lathe(o, c, [[0, 0], [0.075, 0], [0.06, 0.16], [0, 0.18]], 0, 0, 0, 8); kit.ball(o, ['#f0c09a', '#c98f68'][i % 3 ? 0 : 1], 0.055, 0, 0.23, 0); kit.ball(o, i % 5 ? '#22242c' : '#ffffff', 0.058, 0, 0.25, -0.012, 0.045); return o })
  const goal = kit.group(field, 1.46, 0.07, 0); for (const s of [-1, 1]) { kit.rod(goal, '#ffffff', [0, 0, s * 0.36], [0, 0.5, s * 0.36], 0.022); kit.rod(goal, '#ffffff', [0, 0.5, s * 0.36], [0.24, 0, s * 0.36], 0.01) } kit.rod(goal, '#ffffff', [0, 0.5, -0.38], [0, 0.5, 0.38], 0.022); const net = kit.live(goal); for (let i = 0; i < 7; i++) kit.rod(net, '#e6eaf0', [0.02, 0.49, -0.33 + i * 0.11], [0.24, 0, -0.33 + i * 0.11], 0.005); for (let i = 1; i < 5; i++) kit.rod(net, '#e6eaf0', [0.24 - i * 0.045, i * 0.1, -0.36], [0.24 - i * 0.045, i * 0.1, 0.36], 0.005)
  // White shirts, black shorts. The moustache was not optional.
  const lads = ([[-0.7, 0.35, '#4a3426'], [-0.35, -0.35, '#8a5a30'], [0.2, 0.45, '#2b2430'], [-1.05, -0.15, '#c98a3a']] as [number, number, string][]).map(([u, w, hair]) => { const o = kit.live(field, u, 0.07, w), p = doll(kit, o, '#ffffff', { trousers: '#22242c', hair }), arms = [-1, 1].map((s) => limb(kit, p, '#ffffff', s)); for (const s of [-1, 1]) { const m = kit.ball(p, hair, 0.038, s * 0.034, 0.402, 0.084, 0.016, 0.018); m.rotation.z = -s * 0.35 } const beard = kit.live(p, 0, 0.38, 0.075); kit.cone(beard, hair, 0.085, 0.36, 0, 0, 0.012, 8).rotation.x = Math.PI; p.scale.setScalar(1.12); return { o, p, arms, beard, u, w } })
  const keeper = kit.live(field, 1.3, 0.07, 0), kp = doll(kit, keeper, '#e2b04a', { trousers: '#22242c', hair: '#6d4630', hat: '#5b5f6b' }), ka = [-1, 1].map((s) => limb(kit, kp, '#e2b04a', s)); kp.scale.setScalar(1.12); keeper.rotation.y = -Math.PI / 2; for (const s of [-1, 1]) kit.ball(kp, '#6d4630', 0.045, s * 0.04, 0.402, 0.084, 0.018, 0.018)
  const ball = kit.live(field); kit.ball(ball, '#b9743c', 0.07); kit.ring(ball, '#6b4226', 0.069, 0.007)
  const cup = kit.live(field), shiny = '#e9c55a'; kit.disk(cup, '#3a2a22', 0.09, 0.06); kit.lathe(cup, shiny, [[0.02, 0.06], [0.03, 0.13], [0.1, 0.2], [0.13, 0.36], [0.11, 0.36], [0.02, 0.2]], 0, 0, 0, 14); for (const s of [-1, 1]) kit.ring(cup, shiny, 0.06, 0.013, s * 0.14, 0.27, 0)
  const boards = ['1931', '1965', '1989', '2000'].map((y) => { const g = kit.live(field, 0, 1.35, -1.3); kit.box(g, '#22242c', 1.02, 0.46, 0.05, 0, -0.23, -0.035); kit.sign(g, y, 0.36, 0, 0, 0, { bg: '#22242c', ink: '#ffd24a' }); return g })
  const cheer = (n: number) => { sound.hiss({ from: 500, to: 1300, dur: 1.1, vol: 0.2 }); sound.tune('67:.5 72:.5 76:.5 79:1.5', { bpm: 260, voice: 'brass', vol: 0.11 }); sparks.burst(field.localToWorld(V(0, 1.1, -0.6)), { n, colors: ['#ffffff', '#22242c', '#ffd24a'], up: 1.4, speed: 1.3 }) }
  secret('odd', field, {
    seconds: 11,
    cues: [[0.2, () => sound.tune('88:.4 88:1', { bpm: 260, voice: 'glass', vol: 0.08 })], [1, () => sound.note(45, { voice: 'wood', dur: 0.12, vol: 0.3 })], [1.5, () => cheer(26)], [3.3, () => sound.tune('60:2 59:2 57:2', { bpm: 150, voice: 'organ', vol: 0.06 })], ...Array.from({ length: 6 }, (_, i): Cue => [3.6 + i * 0.55, () => sound.note(i % 2 ? 76 : 79, { voice: 'wood', dur: 0.05, vol: 0.1 })]), [7.3, () => sound.note(45, { voice: 'wood', dur: 0.12, vol: 0.3 })], [7.8, () => cheer(60)], [8.7, () => sound.tune('72:.5 76:.5 79:.5 84:2', { bpm: 230, voice: 'brass', vol: 0.12 })]],
    play(t) {
      const kick = (a: number) => part(t, a, a + 0.5), k = t < 5 ? kick(1) : kick(7.3), back = t < 5 ? ramp(t, 3, 3.6) : ramp(t, 10.2, 10.8), home = V(-0.42, 0.14, 0.32), into = V(1.6, 0.36, -0.2)
      ball.position.lerpVectors(home, into, k * (1 - back)); ball.position.y += 0.3 * k * (1 - k); if (k === 1 && !back) ball.position.y = lerp(0.36, 0.14, part(t, t < 5 ? 1.55 : 7.85, t < 5 ? 1.8 : 8.1)); ball.rotation.z = -9 * k * (1 - back); net.scale.x = 1 + 0.6 * Math.max(0, boing(t, t < 5 ? 1.5 : 7.8, 18, 4))
      const joy = hold(t, 1.5, 1.7, 2.9, 3.3) + hold(t, 7.8, 8, 10, 10.4), wait = hold(t, 3.4, 4, 6.9, 7.1), old = part(t, 3.6, 6.8) * (1 - part(t, 7.8, 8.05))
      lads.forEach(({ o, p, arms, beard, u, w }, i) => { const run = i === 0 ? hold(t, 0.5, 0.95, 1.4, 1.9) + hold(t, 6.95, 7.25, 7.7, 8.1) : 0, hug = joy; o.position.set(lerp(u + 0.12 * run, -0.3 + (i - 1.5) * 0.3, hug), 0.07 + 0.17 * Math.abs(Math.sin(t * 8 + (i === 2 ? 1 : i))) * joy, lerp(w, 0.12, hug)); o.rotation.y = lerp(Math.PI / 2 - 0.2 * i, 0, Math.min(1, hug + wait)); p.rotation.x = (i === 0 ? -0.35 * (hop(t, 0.9, 1.25) + hop(t, 7.2, 7.55)) : 0) + 0.22 * wait * (0.6 + 0.4 * Math.sin(t * 2 + i)); arms.forEach((a, n) => a.rotation.set(0, 0, (n ? 1 : -1) * (0.15 + 2.5 * hug))); show(beard, old); beard.scale.y = Math.max(0.01, old * 1.05) })
      const dive = hold(t, 1.05, 1.4, 3.3, 3.8) + hold(t, 7.35, 7.7, 10.4, 10.9); keeper.position.set(1.3, 0.07 + 0.1 * dive, 0.3 * dive); kp.rotation.z = -1.35 * dive; ka.forEach((a, i) => a.rotation.set(0, 0, (i ? 1 : -1) * (0.2 + 2.5 * dive)))
      const up = hold(t, 1.8, 2.1, 2.9, 3.3) + hold(t, 8, 8.3, 10, 10.5); show(cup, pop(Math.min(1, up)), 1.25 * (up > 0 ? 1 : 0)); cup.position.set(-0.3, 0.6 + 0.17 * Math.abs(Math.sin(t * 8 + 1)) * joy, 0.12); cup.rotation.y = t * 2
      fans.forEach((f, i) => (f.position.y = 0.14 + (i % 2) * 0.14 + 0.12 * Math.abs(Math.sin(t * 9 + i * 1.3)) * joy)); boards.forEach((b, i) => show(b, [hold(t, 1.8, 2, 3.7, 3.8), hold(t, 3.9, 4, 5.2, 5.3), hold(t, 5.4, 5.5, 6.7, 6.8), hold(t, 7.8, 8, 10, 10.4)][i]))
    },
    idle(t) { lads[0].p.position.y = 0.05 * Math.abs(Math.sin(t * 3)); ball.position.y = 0.14 + 0.16 * Math.abs(Math.sin(t * 3)); fans.forEach((f, i) => (f.position.y = 0.14 + (i % 2) * 0.14 + 0.03 * Math.max(0, Math.sin(t * 2.4 + i * 0.5)))) },
    focus: 0.14, look: [0, 0.95, -0.2], photo: 9, walk: [[0, 0, 26], [3, 5, 24], [7, -4, 24], [11, 0, 26]],
  })
}

/** Four men with buckets, against a wooden town in August. */
export function bigFire({ kit, root, sound, sparks, secret }: World3D, [x, z]: P2, turn: number) {
  const street = kit.live(root, x, 0, z); street.rotation.y = turn
  const old = kit.live(street, 0, 0, -0.2); { kit.house(old, '#d9a441', -0.36, 0, { w: 0.72, d: 0.8, h: 0.72, roof: '#8a4a38', chimney: true }); kit.house(old, '#c9d0c4', 0.38, -0.02, { w: 0.7, d: 0.78, h: 0.85, roof: '#6a4a42', chimney: false }) }
  const brick = kit.live(street, 0, 0, -0.2); kit.block(brick, '#b5614a', 1.45, 1.35, 0.8, 0, 0, { floors: 3, bays: 5, roof: '#5a5f6b', trim: '#efe0c8' }); for (const s of [-1, 0, 1]) kit.cut(brick, '#b5614a', [[-0.18, 0], [0.18, 0], [0.18, 0.12], [0.08, 0.12], [0.08, 0.24], [-0.08, 0.24], [-0.08, 0.12], [-0.18, 0.12]], 0.1, s * 0.48, 1.36, 0.36); for (const s of [-1, 1]) kit.disk(brick, '#5f9a86', 0.1, 0.32, s * 0.66, 1.4, 0.3, 0.02, 8)
  const flames = ([[-0.5, 0.95, 0.1, 0.9], [-0.15, 1.05, 0.15, 1.1], [0.25, 1.15, 0.1, 1.2], [0.55, 0.95, 0.15, 0.9], [-0.35, 0.3, 0.45, 0.7], [0.45, 0.35, 0.42, 0.75]] as [number, number, number, number][]).map(([u, y, w, s], i) => fire(kit, street, u, y, w - 0.2, s, i % 3 ? 0.1 : 0.35))
  const high = flames.map((f) => f.position.y), smoke = Array.from({ length: 7 }, (_, i) => { const g = kit.live(street); kit.ball(g, i % 2 ? '#6b6470' : '#857d86', 0.2); return g })
  kit.disk(street, '#8a7a6a', 0.17, 0.26, 1.35, 0, 0.72, 0.18, 14); kit.disk(street, '#5fb0cf', 0.15, 0.02, 1.35, 0.25, 0.72); kit.rod(street, '#5b3f2c', [1.5, 0, 0.72], [1.5, 0.62, 0.72], 0.03); kit.rod(street, '#5b3f2c', [1.5, 0.6, 0.72], [1.2, 0.5, 0.72], 0.02)
  const coats = ['#4a5a7a', '#8a4638', '#5f7a4a', '#5a4a6a'], men = coats.map((c, i) => { const p = doll(kit, street, c, { hat: i % 2 ? '#3a3440' : undefined, hair: ['#4a3426', '#8a5a30', '#d9b06a', '#6d4630'][i] }), arms = [-1, 1].map((s) => limb(kit, p, c, s)); p.scale.setScalar(1.05); p.position.set(-0.3 + i * 0.42, 0, 0.72); return { p, arms } })
  const buckets = Array.from({ length: 4 }, () => { const g = kit.live(street), water = kit.live(g); kit.disk(g, '#a9764a', 0.05, 0.1, 0, 0, 0, 0.065, 10); kit.disk(water, '#8fd6ec', 0.058, 0.012, 0, 0.095, 0); return { g, water } }), splash = Array.from({ length: 12 }, (_, i) => { const g = kit.live(street); kit.ball(g, '#8fd6ec', 0.035 + 0.02 * dice(i)); return g })
  const plan = kit.live(street, -0.95, 0, 0.72), boss = doll(kit, plan, '#22242c', { hat: '#22242c', tall: true, hair: '#8a5a36' }), point = limb(kit, boss, '#22242c', 1); boss.scale.setScalar(1.1); kit.box(point, '#b5614a', 0.13, 0.06, 0.07, 0.02, -0.26, 0)
  secret('fire', street, {
    seconds: 10.5,
    cues: [[0.3, () => sound.hiss({ from: 300, to: 1100, dur: 1, vol: 0.14 })], ...[0.8, 1.3, 1.8].map((s): Cue => [s, () => { sound.note(74, { voice: 'bell', dur: 0.6, vol: 0.14 }) }]), ...[2.2, 3, 3.8, 4.6].map((s): Cue => [s, () => { sound.hiss({ from: 1800, to: 500, dur: 0.35, vol: 0.13 }) }]), ...[1.6, 2.6, 3.6, 4.4].map((s): Cue => [s, () => sound.hiss({ from: 250, to: 700, dur: 0.9, vol: 0.12 })]), [4.9, () => { sound.hiss({ from: 900, to: 90, dur: 0.9, vol: 0.26 }); sound.note(33, { voice: 'wood', dur: 0.4, vol: 0.28 }); sparks.burst(street.localToWorld(V(0, 0.6, 0)), { n: 34, colors: ['#6b6470', '#ff9a3c', '#3a3440'], up: 1.2, speed: 1.1 }) }], [6, () => sound.tune('72:.5 76:1', { bpm: 230, voice: 'glass', vol: 0.09 })], ...[6.4, 6.8, 7.2, 7.6].map((s, i): Cue => [s, () => { sound.note(48 + i * 4, { voice: 'wood', dur: 0.15, vol: 0.25 }) }]), [8, () => sound.tune('67:.5 72:.5 76:.5 79:1.5', { bpm: 210, voice: 'brass', vol: 0.09 })]],
    play(t) {
      const burn = hold(t, 0.3, 1.6, 4.7, 5.3), down = ramp(t, 9.5, 9.9), back = ramp(t, 9.9, 10.35), fall = ramp(t, 4.7, 5.5), built = part(t, 6.4, 8) * (1 - down)
      flames.forEach((f, i) => f.grow(hold(t, 0.3 + i * 0.22, 1 + i * 0.25, 4.8, 5.4) * (1 + 0.5 * burn * part(t, 3, 4.5)), t)); old.scale.set(1, Math.max(0.01, t < 9.8 ? 1 - fall : back), 1); old.visible = t < 5.5 || t > 9.9; flames.forEach((f, i) => (f.position.y = high[i] * (t < 9 ? 1 - 0.95 * fall : 1)))
      // One floor at a time, because bricks do not hurry.
      const floor = Math.min(3, Math.floor(built * 4) + pop(part(built * 4 % 1, 0, 0.45))) / 3; brick.visible = built > 0.01; brick.scale.set(1, Math.max(0.01, down > 0 ? 1 - down : built >= 1 ? 1 : Math.min(1.04, floor)), 1)
      smoke.forEach((g, i) => { const k = (t * 0.42 + i / 7) % 1, s = hold(t, 0.8, 1.6, 5.2, 6.2); show(g, s * (0.5 + 1.5 * k) * (1 - k ** 3)); g.position.set((dice(i) - 0.5) * 0.9 + 0.4 * k, 1.2 + 1.5 * k, -0.35) })
      // Half of them turn to the well while the other half turn to the fire, so two always meet. The first one has to face the heat.
      const beat = Math.cos(((t - 1.8) / 0.8) * Math.PI * 2), swing = (i: number) => (i ? (i % 2 ? -1.2 : 1.2) * beat : lerp(Math.PI - 0.35, 1.2, 0.5 + 0.5 * beat)), busy = hold(t, 0.3, 0.6, 4.7, 5), sad = hold(t, 5.1, 5.4, 6, 6.4), cheer = hold(t, 8, 8.3, 9.4, 9.8)
      men.forEach(({ p, arms }, i) => { p.rotation.y = lerp(0.3 * (i % 2 ? 1 : -1), swing(i), busy) + (Math.PI * (t > 5.4 ? 1 : 0)) * hold(t, 5.4, 6, 7.7, 8.1); p.rotation.x = 0.2 * sad; p.position.y = 0.1 * Math.abs(Math.sin(t * 8 + i)) * cheer; arms.forEach((a, n) => a.rotation.set(-1.25 * busy, 0, (n ? 1 : -1) * (0.12 + 2.5 * cheer))) })
      // From hand to hand, and then on the heap.
      buckets.forEach(({ g, water }, j) => { const s = t - 0.6 - j * 0.8, man = 3 - Math.min(3, Math.floor(s / 0.4)), k = part(s, 1.6, 2), a = men[man]?.p.rotation.y ?? 0; water.visible = s < 1.6; show(g, s > 0 ? hold(s, 0, 0.12, 9, 9) * (1 - ramp(t, 9, 9.4)) : 0); if (s < 0) g.position.set(1.15, 0.24, 0.8); else if (s < 1.6) g.position.set(-0.3 + man * 0.42 + 0.21 * Math.sin(a), 0.24, 0.72 + 0.21 * Math.cos(a)); else g.position.set(lerp(-0.24, -0.6 - 0.15 * (j % 2), k), lerp(0.24, 0, k) + 0.9 * k * (1 - k), lerp(0.52, 0.36 + 0.15 * (j >> 1), k)) })
      splash.forEach((g, i) => { const a = [2.2, 3, 3.8, 4.6][i % 4] + 0.025 * i, k = part(t, a, a + 0.55); g.visible = k > 0 && k < 1; g.position.set(-0.3 + 0.3 * k * (dice(i, 3) - 0.3), 0.4 + 0.8 * k * (1 - k) + 0.35 * k, lerp(0.7, 0.2, k)) })
      show(plan, hold(t, 5.8, 6.1, 9.4, 9.8)); boss.rotation.y = 0.9; point.rotation.x = -2 - 0.35 * Math.sin(t * 9) * hold(t, 6.2, 6.5, 7.8, 8)
    },
    focus: 0.13, look: [0.15, 0.95, 0.1], photo: 3.7, walk: [[0, -20, 42], [4.6, -16, 40], [8, -24, 40], [10.4, -20, 42]],
  })
}
