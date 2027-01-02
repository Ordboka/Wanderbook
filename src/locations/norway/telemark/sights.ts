// The sights on the map of Telemark: Munch and his sun, a hotel with dragons, a town with the blues, and a path in the trees.
import * as T from 'three'
import { TAU, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { P2, P3 } from '@/engine/kit'
import type { World3D } from '@/engine/world'
import { doll, limb, show } from '../more-romsdal/parts'
import { fire } from '../shared'

type Cue = [number, () => void]
const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z)

/** Kragerø: a painter fresh from the clinic, a sunrise, and an old acquaintance. */
export function kragero({ kit, root, sound, sparks, act }: World3D, [x, z]: P2, height: (x: number, z: number) => number) {
  const quay = kit.live(root, x, 0, z), base = Math.max(0.02, height(x, z)); quay.scale.setScalar(0.72)
  kit.ball(quay, '#b9a79c', 1.05, 0, 0, 0, 0.3 + base, 0.62); kit.ball(quay, '#a89a94', 0.7, 0.75, 0, 0.2, 0.2 + base, 0.45); kit.ball(quay, '#a9b85c', 0.5, -0.35, 0.2 + base, -0.15, 0.13, 0.3)
  const top = 0.29 + base, munch = doll(kit, quay, '#2f3a55', { hat: '#3a3440', trousers: '#4a4550', hair: '#8a6a4a' }), arm = limb(kit, munch, '#2f3a55', -1); munch.scale.setScalar(1.35); munch.position.set(-0.5, top, 0.18); kit.rod(arm, '#e6d3a4', [-0.02, -0.18, 0], [-0.02, -0.34, 0.03], 0.012)
  // The canvas shows what he has got so far.
  const easel = kit.group(quay, -0.02, top - 0.03, 0.05); easel.rotation.y = -0.42; for (const s of [-1, 1]) kit.rod(easel, '#8a5a36', [s * 0.3, 0, 0.1], [s * 0.08, 0.98, 0], 0.02); kit.rod(easel, '#8a5a36', [0, 0, -0.25], [0, 0.95, 0], 0.02); kit.box(easel, '#fbf6ea', 0.78, 0.56, 0.035, 0, 0.3, 0.05)
  const pic = kit.live(easel, 0, 0.44, 0.075), strokes: T.Object3D[] = []; { const sea = kit.live(pic); kit.box(sea, '#4f86b8', 0.7, 0.14, 0.012, 0, -0.1, 0); strokes.push(sea); for (let i = 0; i < 11; i++) { const g = kit.live(pic), a = Math.PI * (0.02 + (i / 10) * 0.96); kit.rod(g, ['#ffd24a', '#ff8a4a', '#fff2b8', '#e2554a', '#ffd24a', '#7fb8e0'][i % 6], [0, 0, 0.005], [Math.cos(a) * 0.32, Math.sin(a) * 0.32, 0.005], 0.014); strokes.push(g) } const s = kit.live(pic); kit.ball(s, kit.lit('#fff6c8'), 0.075, 0, 0.02, 0.01, 0.075, 0.02); strokes.push(s) }
  // The sun, straight out of the picture.
  const sun = kit.live(quay, 1.5, 0, -0.1), disc = kit.live(sun); kit.ball(disc, kit.lit('#fff3b8'), 0.34, 0, 0, 0, 0.34, 0.1); kit.ring(disc, kit.lit('#ffd24a'), 0.37, 0.04); const glow = kit.halo(sun, '#ffd86a', 3.6, 0, 0, 0.1, { always: true, strength: 0.7 })
  const rays = Array.from({ length: 13 }, (_, i) => { const g = kit.live(sun), a = Math.PI * (-0.03 + (i / 12) * 1.06); g.rotation.z = a; kit.box(g, kit.lit(['#ffd24a', '#ff9a4a', '#fff2b8', '#ff7a5a'][i % 4]), 0.95 + 0.25 * (i % 2), 0.055, 0.02, 0.95 + 0.12 * (i % 2), -0.027, -0.03); return g })
  const glints = Array.from({ length: 7 }, (_, i) => { const g = kit.live(quay, 1.5 + 0.25 * (dice(i) - 0.5), 0.03, 0.35 + i * 0.13); kit.box(g, kit.lit('#ffe59a'), 0.5 - i * 0.05, 0.012, 0.05, 0, 0, 0); return g })
  // Somebody from an earlier picture has come along.
  const jetty = kit.group(quay, -1.35, 0, 0.75); kit.box(jetty, '#9a6b48', 0.95, 0.04, 0.3, 0, 0.13, 0); for (const u of [-0.4, 0, 0.4]) for (const v of [-0.12, 0.12]) kit.rod(jetty, '#7a4e36', [u, -0.1, v], [u, 0.14, v], 0.022)
  const pal = kit.live(quay, -1.35, 0.17, 0.75), sway = kit.live(pal); kit.lathe(sway, '#2f3348', [[0, 0], [0.13, 0], [0.1, 0.2], [0.09, 0.4], [0.05, 0.46], [0, 0.46]], 0, 0, 0, 12); const head = kit.live(sway, 0, 0.56, 0); kit.ball(head, '#ecd9a8', 0.1, 0, 0, 0, 0.14, 0.09); for (const s of [-1, 1]) kit.ball(head, '#3a3440', 0.02, s * 0.036, 0.03, 0.08, 0.028, 0.012); const scream = kit.live(head, 0, -0.06, 0.082); kit.ball(scream, '#3a3440', 0.027, 0, 0, 0, 0.045, 0.012); const smile = kit.live(head); kit.tube(smile, '#3a3440', [[-0.04, -0.05, 0.08], [0, -0.075, 0.085], [0.04, -0.05, 0.08]], 0.009)
  const shades = kit.live(head); kit.box(shades, '#17141c', 0.16, 0.045, 0.02, 0, 0.012, 0.09); const hands = [-1, 1].map((s) => { const a = kit.live(sway, s * 0.09, 0.38, 0.02); kit.rod(a, '#2f3348', [0, 0, 0], [s * 0.02, -0.18, 0], 0.03); kit.ball(a, '#ecd9a8', 0.035, s * 0.02, -0.2, 0, 0.05); return a })
  act('kragero', quay, {
    seconds: 10,
    cues: [[0.4, () => sound.glide(420, 300, { dur: 0.7, type: 'triangle', vol: 0.07 })], [1.4, () => sound.note(48, { voice: 'organ', dur: 5, vol: 0.05 })], ...[60, 64, 67, 72, 76, 79, 84].map((n, i): Cue => [1.8 + i * 0.42, () => sound.note(n, { voice: 'glass', dur: 1.6, vol: 0.09 })]), ...[2.4, 3.3, 4.2, 5].map((s): Cue => [s, () => sound.hiss({ from: 1500, to: 2300, dur: 0.18, vol: 0.06 })]), [6.3, () => { sound.tune('72:.5 76:.5 79:.5 84:2', { bpm: 210, voice: 'brass', vol: 0.09 }); sparks.burst(sun.localToWorld(V(0, 0.5, 0.2)), { n: 30, colors: ['#ffd24a', '#fff2b8', '#ff9a4a'], up: 1.2, gravity: 0.6 }) }], [7.2, () => sound.note(79, { voice: 'wood', dur: 0.15, vol: 0.14 })]],
    play(t) {
      // The sun comes up, the picture fills in, and a certain person stops screaming.
      const out = 1 - ramp(t, 9.1, 9.8), up = ramp(t, 1.4, 4.4) * out, calm = hold(t, 6.6, 7.2, 9, 9.6)
      sun.visible = up > 0.01; disc.position.y = 0; sun.position.y = -0.4 + 0.95 * up; glow.material.opacity = 0.7 * up; rays.forEach((g, i) => { const k = pop(part(t, 3 + Math.abs(i - 6) * 0.16, 3.7 + Math.abs(i - 6) * 0.16)) * out; g.visible = k > 0.01; g.scale.set(Math.max(0.01, k) * (1 + 0.05 * Math.sin(t * 5 + i * 2)), 1, 1) })
      glints.forEach((g, i) => show(g, hold(t, 2.4 + i * 0.2, 2.8 + i * 0.2, 9, 9.5) * (0.8 + 0.25 * Math.sin(t * 6 + i * 2))))
      strokes.forEach((g, i) => show(g, t === 0 ? (i === 0 ? 1 : 0) : i === 0 ? 1 : pop(part(t, 2 + i * 0.32, 2.3 + i * 0.32)) * out))
      const work = hold(t, 1.8, 2.1, 5.9, 6.2); munch.rotation.y = lerp(0.9, 1.5, work) - 0.7 * calm; arm.rotation.x = -1.2 - 0.6 * work - 0.35 * work * Math.sin(t * 12); munch.position.y = top + 0.06 * hop(t, 6.3, 6.7)
      sway.rotation.z = (0.12 * Math.sin(t * (t > 6.6 ? 3 : 2.2)) * (t > 0 ? 1 : 0)); pal.rotation.y = lerp(0.15, 1, calm); scream.scale.setScalar(Math.max(0.01, 1 - calm)); smile.visible = calm > 0.5; shades.visible = calm > 0.6; hands.forEach((h, i) => { const s = i ? 1 : -1; h.rotation.set(lerp(-2.75, -0.2, calm), 0, lerp(-s * 0.22, s * 0.35, calm)) })
    },
    idle(t) { sway.rotation.z = 0.06 * Math.sin(t * 1.6) },
    focus: 0.085, look: [0.2, 0.75, 0.2], photo: 6.6,
  })
}

/** Dalen Hotel. Dinner is served, and somebody lights the candle. */
export function dalenHotel({ kit, root, sound, sparks, act }: World3D, at: P3) {
  const park = kit.live(root, ...at), wall = '#f2c545', trim = '#fbf3df', roof = '#8a4636', wood = '#7a3f2c'; park.scale.setScalar(0.62); park.rotation.y = 0.12
  const h = kit.group(park, 0, 0, -0.25); kit.box(h, '#8b8f9c', 2.75, 0.14, 1.05, 0, -0.08, 0); kit.box(h, wall, 2.6, 1.05, 0.9, 0, 0.06, 0)
  const gable = (x: number, w: number, d: number, y: number, rise: number, z: number) => { kit.box(h, wall, w, y - 0.06, d, x, 0.06, z); kit.cut(h, wall, [[-w / 2, 0], [w / 2, 0], [0, rise]], d, x, y, z); const a = Math.atan2(rise, w / 2), l = Math.hypot(rise, w / 2) + 0.14; for (const s of [-1, 1]) kit.box(h, roof, l, 0.055, d + 0.14, x + (s * w) / 4 + s * 0.03, y + rise / 2 - 0.02, z).rotation.z = -s * a }
  for (const s of [-1, 1]) { const r = kit.box(h, roof, 2.72, 0.06, 0.7, 0, 1.24, s * 0.25); r.rotation.x = s * 0.62 }
  gable(0, 0.95, 1.2, 1.3, 0.62, 0.06)
  for (const s of [-1, 1]) { // a round tower on each side, with a hat
    kit.disk(h, wall, 0.3, 1.5, s * 1.25, 0.06, 0.32, 0.3, 14); kit.disk(h, trim, 0.32, 0.05, s * 1.25, 1.52, 0.32, 0.32, 14); kit.cone(h, roof, 0.37, 0.85, s * 1.25, 1.57, 0.32, 14); kit.ball(h, '#e2b04a', 0.04, s * 1.25, 2.45, 0.32)
    for (let f = 0; f < 3; f++) for (let j = -1; j < 2; j++) { const a = j * 0.75, w = kit.box(h, kit.window, 0.12, 0.24, 0.03, s * 1.25 + Math.sin(a) * 0.295, 0.2 + f * 0.46, 0.32 + Math.cos(a) * 0.295); w.rotation.y = a }
  }
  for (const f of [0, 1]) { kit.box(h, trim, 1.98, 0.05, 0.34, 0, 0.12 + f * 0.52, 0.76); for (let i = 0; i < 9; i++) kit.rod(h, trim, [-0.96 + i * 0.24, 0.12 + f * 0.52, 0.9], [-0.96 + i * 0.24, 0.64 + f * 0.52, 0.9], 0.02); kit.box(h, trim, 1.98, 0.03, 0.03, 0, 0.32 + f * 0.52, 0.9) } kit.box(h, roof, 2.1, 0.05, 0.44, 0, 1.16, 0.76)
  kit.box(h, wood, 0.24, 0.4, 0.03, 0, 0.14, 0.67)
  const panes = Array.from({ length: 9 }, (_, i) => { const g = kit.live(h), f = i < 4 ? 0 : i < 8 ? 1 : 2, x = f === 2 ? 0 : [-0.72, -0.4, 0.4, 0.72][i % 4]; kit.box(h, '#7d8a94', 0.17, 0.28, 0.02, x, 0.2 + f * 0.52 + (f === 2 ? 0.14 : 0), 0.665); kit.box(g, kit.lit('#ffe08a'), 0.17, 0.28, 0.03, x, 0.2 + f * 0.52 + (f === 2 ? 0.14 : 0), 0.668); return g })
  const dragons = ([[0, 1.98, 0.75, 0], [-0.98, 1.4, 0.12, -1], [0.98, 1.4, 0.12, 1]] as const).map(([x, y, z, s]) => { const g = kit.live(h, x, y, z); g.rotation.y = s ? (s < 0 ? Math.PI : 0) - s * 0.5 : -Math.PI / 2; const neck = kit.live(g); kit.tube(neck, wood, [[-0.12, -0.12, 0], [0.02, 0.06, 0], [0.12, 0.24, 0], [0.24, 0.3, 0]], 0.042); const head = kit.live(neck, 0.26, 0.31, 0); kit.ball(head, wood, 0.085, 0.03, 0, 0, 0.055, 0.055); kit.cone(head, wood, 0.03, 0.1, -0.05, 0.03, 0, 5).rotation.z = 0.9; kit.ball(head, '#c8372d', 0.03, 0.1, -0.02, 0, 0.012, 0.018); for (const q of [-1, 1]) kit.ball(head, '#ffd24a', 0.016, 0.05, 0.035, q * 0.045); return { g, neck, head } })
  // The small table, in the garden tonight.
  const table = kit.live(park, 0.55, 0, 1.15); kit.disk(table, '#ffffff', 0.24, 0.2, 0, 0.14, 0, 0.2, 16); kit.rod(table, '#6b4a35', [0, 0, 0], [0, 0.15, 0], 0.03); kit.rod(table, '#fbf6ea', [0, 0.34, 0], [0, 0.52, 0], 0.022); const candle = kit.live(table, 0, 0.51, 0), wick = fire(kit, candle, 0, 0, 0, 0.2, 0.35), light = kit.halo(candle, '#ffc86a', 1.6, 0, 0.1, 0.05, { always: true, strength: 0.45 }); const cup = kit.live(table, 0.12, 0.34, 0.08); kit.disk(cup, '#8fb8d8', 0.03, 0.055, 0, 0, 0, 0.045)
  const chair = kit.live(park, 0.95, 0, 1.15); kit.box(chair, wood, 0.22, 0.03, 0.22, 0, 0.2, 0); kit.box(chair, wood, 0.03, 0.3, 0.22, 0.1, 0.22, 0); for (const a of [-0.09, 0.09]) for (const b of [-0.09, 0.09]) kit.rod(chair, wood, [a, 0, b], [a, 0.21, b], 0.014)
  const maid = doll(kit, park, '#22202b', { skirt: '#22202b', hair: '#8a5a36' }), tray = limb(kit, maid, '#22202b', 1); kit.box(maid, '#ffffff', 0.13, 0.17, 0.02, 0, 0.09, 0.115); maid.scale.setScalar(1.15); kit.disk(tray, '#d9dde6', 0.09, 0.012, 0.02, -0.2, 0.05)
  const flames = Array.from({ length: 9 }, () => { const g = kit.live(park); kit.ball(g, kit.lit('#ff9a3c'), 0.05); return g })
  for (const [x, z] of [[-1.5, 0.85], [-0.75, 1.25], [1.6, 0.9]]) { kit.ball(park, '#4f7a45', 0.17, x, 0.1, z, 0.16); for (let i = 0; i < 4; i++) kit.ball(park, i % 2 ? '#e2554a' : '#ffffff', 0.035, x + 0.12 * Math.cos(i * 1.6), 0.22, z + 0.12 * Math.sin(i * 1.6)) } kit.flag(park, -1.75, 0, 0.35, { h: 1.6 })
  act('dalen', park, {
    seconds: 10,
    cues: [[0.3, () => sound.tune('64:1 67:.5 71:1 69:.5 67:1.5', { bpm: 120, voice: 'glass', vol: 0.07 })], ...panes.map((_, i): Cue => [0.7 + i * 0.2, () => sound.note(72 + (i % 5) * 2, { voice: 'wood', dur: 0.06, vol: 0.08 })]), [3.4, () => sound.glide(90, 160, { dur: 0.8, type: 'sawtooth', vol: 0.07 })], [4.6, () => { sound.hiss({ from: 500, to: 1600, dur: 0.7, vol: 0.16 }) }], [5.4, () => { sound.note(84, { voice: 'glass', dur: 1.5, vol: 0.11 }); sparks.burst(candle.getWorldPosition(V(0, 0, 0)), { n: 12, colors: ['#ffd24a', '#ff9a3c'], up: 0.6, speed: 0.5 }) }], [6.6, () => sound.glide(180, 140, { dur: 0.5, type: 'triangle', vol: 0.08 })], [7.6, () => { sound.note(88, { voice: 'glass', dur: 0.15, vol: 0.12 }); sound.note(91, { voice: 'glass', dur: 0.4, vol: 0.09, delay: 0.15 }) }]],
    play(t) {
      // The windows wake up, then the dragons do. The candle is for a guest who never comes down. Tonight a cup moves.
      const out = 1 - ramp(t, 9.2, 9.8); panes.forEach((g, i) => (g.visible = t > 0.7 + i * 0.2 && t < 9.1 + i * 0.07)); const wake = hold(t, 3.2, 3.9, 8.6, 9.3)
      dragons.forEach(({ neck, head }, i) => { neck.rotation.z = (0.2 + 0.12 * Math.sin(t * 3 + i * 2)) * wake * (i ? 1 : 1) - (i ? 0 : 0.75 * hold(t, 4.2, 4.6, 5.3, 5.8)); neck.rotation.y = i ? 0.5 * Math.sin(t * 2 + i) * wake : -0.35 * hold(t, 4, 4.5, 5.6, 6); head.rotation.z = -0.3 * hold(t, 4.3, 4.6, 5.3, 5.6) })
      const from = park.worldToLocal(dragons[0].head.getWorldPosition(V(0, 0, 0))), to = V(0.55, 0.6, 1.15); flames.forEach((g, i) => { const k = part(t, 4.6 + i * 0.05, 5.35 + i * 0.05); g.visible = k > 0 && k < 1; g.position.lerpVectors(from, to, k); g.position.y += 0.35 * k * (1 - k); g.scale.setScalar(1.5 - k) })
      const lit = ramp(t, 5.35, 5.6) * out; wick.grow(lit, t); light.material.opacity = 0.45 * lit
      const m = hold(t, 1.6, 2.6, 6.1, 7); show(maid, hold(t, 1.2, 1.5, 6.9, 7.3), 1.15); maid.position.set(lerp(0.05, 0.2, m), 0, lerp(0.62, 1.22, m)); maid.rotation.y = t > 6.1 ? Math.PI + 0.2 : lerp(0.2, 1.2, m); tray.rotation.x = -1.5
      chair.position.x = 0.95 + 0.22 * hold(t, 6.5, 6.9, 7, 7.3); chair.rotation.y = 0.25 * hold(t, 6.5, 6.8, 7, 7.3); const sip = hold(t, 7.3, 7.8, 8.3, 8.8); cup.position.set(0.12 + 0.12 * sip, 0.34 + 0.26 * sip, 0.08); cup.rotation.z = 0.8 * hold(t, 7.7, 8, 8.2, 8.4)
    },
    focus: 0.09, look: [0.15, 0.85, 0.2], photo: 5.1,
  })
}

/** Notodden: the factory chimneys keep the beat. */
export function blues({ kit, root, sound, sparks, act }: World3D, at: P3) {
  const town = kit.live(root, ...at), brick = '#a5533f'; town.scale.setScalar(0.62); town.rotation.y = -0.15
  kit.block(town, brick, 1.7, 0.6, 0.55, 0.05, -0.6, { roof: '#5b4a48', floors: 2, bays: 7 }); for (let i = 0; i < 4; i++) kit.cut(town, brick, [[-0.21, 0], [0.21, 0], [0.21, 0.22]], 0.55, -0.55 + i * 0.42, 0.6, -0.6)
  const stacks = [-0.62, 0.05, 0.72].map((x, i) => { const g = kit.live(town, x, 0.6, -0.72), h = [0.95, 1.25, 0.85][i]; kit.disk(g, brick, 0.12, h, 0, 0, 0, 0.085, 12); kit.disk(g, '#f2efe8', 0.1, 0.09, 0, h - 0.16, 0, 0.098, 12); return { g, h } }), puffs = stacks.flatMap((_, i) => [0, 1, 2].map((j) => { const g = kit.live(town); kit.ball(g, '#ffffff', 0.16); kit.ball(g, '#eef0f2', 0.12, 0.12, 0.05, 0); return { g, i, j } }))
  kit.box(town, '#7a4e36', 1.55, 0.18, 0.62, 0.05, 0, 0.12); for (const x of [-0.7, 0.8]) kit.rod(town, '#3a3f4c', [x, 0.18, -0.12], [x, 1.02, -0.12], 0.025); kit.box(town, '#24304a', 1.6, 0.2, 0.04, 0.05, 0.86, -0.12); kit.sign(town, 'BLUES', 0.17, 0.05, 0.955, -0.09, { bg: '#24304a', ink: '#ffd24a' })
  const amps = [-0.52, 0.62].map((x) => { const g = kit.live(town, x, 0.18, -0.02); kit.box(g, '#22202b', 0.26, 0.32, 0.16); kit.disk(g, '#6b6470', 0.09, 0.01, 0, 0.17, 0.08).rotation.x = Math.PI / 2; return g })
  const guitar = (p: T.Object3D, c: string) => { const g = kit.live(p, 0.02, 0.22, 0.13); kit.ball(g, c, 0.085, -0.05, 0, 0, 0.07, 0.025); kit.ball(g, c, 0.06, 0.03, 0, 0, 0.05, 0.024); kit.rod(g, '#e6d3a4', [0.05, 0, 0.01], [0.3, 0.05, 0.01], 0.014); kit.box(g, '#e6d3a4', 0.06, 0.05, 0.02, 0.31, 0.03, 0.01); g.rotation.z = 0.25; return g }
  const man = (x: number, z: number, coat: string, o: object) => { const g = doll(kit, town, coat, o), a = [-1, 1].map((s) => limb(kit, g, coat, s)); g.scale.setScalar(1.05); g.position.set(x, 0.18, z); return { g, a, x, z } }
  const lead = man(0.05, 0.28, '#22202b', { hat: '#22202b', trousers: '#22202b' }), harp = man(-0.32, 0.22, '#5b3f8a', { hair: '#d9d2c4' }), drum = man(0.32, -0.02, '#c8372d', { hair: '#6d4630' }); const axe = guitar(lead.g, '#e2453a'); kit.box(lead.g, '#17141c', 0.13, 0.03, 0.02, 0, 0.43, 0.085); kit.box(harp.g, '#d9dde6', 0.1, 0.035, 0.03, 0, 0.39, 0.1); kit.disk(drum.g, '#f2efe8', 0.11, 0.1, 0, 0.12, 0.17); kit.disk(drum.g, '#e2b04a', 0.09, 0.012, 0.2, 0.3, 0.12)
  const crowd = ['#e9b23b', '#3f7fc0', '#5b7a4a', '#e87fa3', '#c8553d', '#f2efe8'].map((c, i) => { const g = doll(kit, town, c, i % 3 === 1 ? { hat: '#ffd24a' } : {}); g.position.set(-0.62 + (i % 3) * 0.48 + (i > 2 ? 0.22 : 0), 0, 0.72 + (i > 2 ? 0.28 : 0)); g.rotation.y = Math.PI; g.scale.setScalar(0.95); return g })
  const notes = [0, 1, 2, 3].map((i) => { const g = kit.live(town); kit.ball(g, kit.lit(['#ffd24a', '#8fd8ff', '#ff8a8a', '#a8e08a'][i]), 0.05, 0, 0, 0, 0.04); kit.box(g, '#ffffff', 0.015, 0.17, 0.015, 0.042, 0, 0); return g })
  const BEAT = 0.5, START = 1
  act('notodden', town, {
    seconds: 10.5,
    // Four bars of a slow shuffle of our own, and the shift whistle joins in.
    cues: [[0.2, () => { for (const d of [0, 0.25, 0.5]) sound.note(84, { voice: 'wood', dur: 0.05, vol: 0.14, delay: d }) }], ...[45, 50, 45, 52].flatMap((root0, bar): Cue[] => [0, 1, 2, 3].map((b): Cue => [START + (bar * 4 + b) * BEAT, () => { const up = [0, 4, 7, 9][b]; sound.note(root0 - 12 + up, { voice: 'brass', dur: 0.4, vol: 0.09 }); sound.note(root0 + (b % 2 ? 9 : 7), { voice: 'wood', dur: 0.2, vol: 0.12 }); sound.note(root0 + 7, { voice: 'wood', dur: 0.1, vol: 0.09, delay: BEAT * 0.67 }); if (b % 2) sound.hiss({ from: 3000, to: 1600, dur: 0.1, vol: 0.13 }); else sound.note(33, { voice: 'wood', dur: 0.1, vol: 0.25 }) }])),
      ...([[1, '72:.67 r:.33 75:.67 76:.33 79:1'], [3.1, '81:.67 79:.33 76:.67 75:.33 72:1'], [5, '72:.67 r:.33 75:.67 76:.33 81:1.4'], [7, '84:.67 81:.33 79:.67 75:.33 76:.4 72:1.2']] as [number, string][]).map(([s, m]): Cue => [s, () => sound.tune(m, { bpm: 120, voice: 'brass', vol: 0.07 })]), [9, () => { sound.note(69, { voice: 'organ', dur: 1, vol: 0.08 }); sound.note(72.5, { voice: 'organ', dur: 1, vol: 0.07 }); sparks.burst(town.localToWorld(V(0.05, 1.2, 0.1)), { n: 26, colors: ['#ffd24a', '#8fd8ff', '#ff8a8a'], up: 1.6 }) }]],
    play(t) {
      const on = hold(t, 0.9, 1.1, 9, 9.4), beat = (t - START) / BEAT, pulse = on * (1 - ((beat % 1) + 1) % 1), sway = on * Math.sin((beat * Math.PI) / 2)
      stacks.forEach(({ g }, i) => { const mine = Math.floor(beat) % 3 === i ? pulse : 0; g.scale.set(1 + 0.18 * mine, 1 + 0.16 * mine, 1 + 0.18 * mine) })
      puffs.forEach(({ g, i, j }) => { const s = START + BEAT * (i + j * 6), k = (part(t, s, s + 2.6)); show(g, t > s && k < 1 ? Math.sin(Math.PI * Math.min(1, k * 1.1 + 0.15)) * 1.2 : 0); g.position.set([-0.62, 0.05, 0.72][i] + 0.35 * k, 0.6 + stacks[i].h + 0.1 + 0.85 * k, -0.72) })
      amps.forEach((g) => g.scale.setScalar(1 + 0.12 * pulse)); const solo = hold(t, 5, 5.4, 8.8, 9.3)
      lead.g.position.set(0.05, 0.18 + 0.05 * pulse, 0.28 + 0.08 * solo); lead.g.rotation.set(-0.35 * solo, 0.15 * sway, 0.08 * sway); lead.a[0].rotation.set(-0.9 + 0.5 * on * Math.sin(t * 25), 0, 0.5); lead.a[1].rotation.set(-1.2, 0, 0.6); axe.rotation.z = 0.25 + 0.45 * solo
      harp.g.rotation.set(0.12 * pulse, 0.3 + 0.2 * sway, 0); harp.a.forEach((a, i) => a.rotation.set(-2.1, 0, i ? -0.45 : 0.45)); drum.a.forEach((a, i) => (a.rotation.x = -1.2 - 0.6 * on * Math.max(0, Math.sin(beat * Math.PI + i * Math.PI)))); drum.g.position.y = 0.18 + 0.02 * pulse
      crowd.forEach((g, i) => { g.rotation.z = 0.16 * sway * (i % 2 ? 1 : -1); g.position.y = 0.07 * on * Math.abs(Math.sin(beat * Math.PI * 0.5 + i * 0.1)) + 0.1 * hop(t, 9, 9.4) })
      notes.forEach((g, i) => { const s = 2 + i * 1.6, k = part(t, s, s + 2); show(g, k > 0 && k < 1 ? hold(k, 0, 0.2, 0.7, 1) * 1.2 : 0); g.position.set(-0.3 + i * 0.22, 0.75 + 0.8 * k, 0.4); g.rotation.z = 0.3 * Math.sin(t * 5 + i) })
    },
    idle(t) { lead.a[0].rotation.set(-0.9 + 0.15 * Math.sin(t * 4), 0, 0.5) },
    focus: 0.08, look: [0.05, 0.75, 0.2], photo: 6.2,
  })
}

/** Fyresdal: the path that climbs to the treetops, gently enough for wheels. */
export function treetops({ kit, root, sound, act }: World3D, at: P3) {
  const wood = kit.live(root, ...at), plank = '#c99a62', leg = '#8a5f3c', RISE = 0.95; wood.scale.setScalar(0.8)
  // From the ground, in bends, and then once around the ring.
  const bends: P3[] = [[-1.05, 0.05, 0.9], [-0.45, 0.13, 1.02], [0.2, 0.26, 0.88], [0.05, 0.38, 0.58], [-0.6, 0.5, 0.5], [-1, 0.62, 0.2], [-0.78, 0.74, -0.12]], ring: P3[] = Array.from({ length: 12 }, (_, i) => { const a = Math.PI + (i / 12) * TAU; return [0.05 + Math.cos(a) * 0.66, lerp(0.84, RISE, Math.min(1, i / 3)), -0.35 - Math.sin(a) * 0.5] })
  const path = new T.CatmullRomCurve3([...bends, ...ring, [-0.6, RISE, -0.4] as P3].map((p) => V(...p))), N = 74
  for (let i = 0; i < N; i++) { const u = (i + 0.5) / N, p = path.getPointAt(u), d = path.getTangentAt(u), a = -Math.atan2(d.z, d.x), g = kit.group(wood, p.x, p.y, p.z); g.rotation.y = a; kit.box(g, i % 2 ? plank : '#bd8d56', 0.125, i % 2 ? 0.03 : 0.032, 0.22, 0, 0, 0); for (const s of [-1, 1]) { kit.box(g, leg, 0.13, 0.018, 0.018, 0, 0.115, s * 0.105); if (i % 2) kit.box(g, leg, 0.016, 0.12, 0.016, 0, 0.01, s * 0.105) } if (i % 5 === 2 && p.y > 0.15) for (const s of [-1, 1]) kit.rod(wood, leg, [p.x + s * 0.05, -0.05, p.z], [p.x, p.y + 0.01, p.z], 0.018) }
  const pines: [number, number, number][] = [[0.05, -0.35, 1.45], [-0.32, -0.3, 1.2], [0.9, 0.2, 1.25], [0.95, -0.3, 1.5], [-0.95, -0.55, 1.3], [0.35, -0.95, 1.4], [-0.45, -0.95, 1.25], [0.75, 0.75, 0.95], [-1.3, 0.35, 1.15], [-0.35, 0.74, 0.62]]
  pines.forEach(([x, z, h], i) => { kit.rod(wood, '#a86a45', [x, -0.05, z], [x + 0.03, h, z], 0.035); for (const [a, b, r] of [[0, 0, 0.2], [0.13, -0.13, 0.15], [-0.13, -0.1, 0.15], [0.02, 0.15, 0.14]]) kit.ball(wood, i % 3 ? '#3f7a4e' : '#4f8a52', r, x + 0.03 + a, h + b, z + a * 0.6, r * 0.62) })
  const roller = kit.live(wood), kid = kit.person(roller, 0, 0.055, 0, { coat: '#e2453a', hat: '#ffd24a', size: 0.72 }); kid.legL.rotation.x = kid.legR.rotation.x = -1.4; kit.box(roller, '#33405a', 0.13, 0.03, 0.13, 0, 0.09, -0.01); kit.box(roller, '#33405a', 0.13, 0.14, 0.02, 0, 0.1, -0.075); const wheels = [-1, 1].map((s) => { const w = kit.live(roller, s * 0.08, 0.075, -0.01); const r = kit.ring(w, '#22202b', 0.065, 0.012); r.rotation.y = Math.PI / 2; for (let i = 0; i < 3; i++) { const b = kit.box(w, '#c9ced8', 0.008, 0.12, 0.008, 0, -0.06, 0); b.rotation.x = 0; const q = kit.group(w); q.rotation.x = (i * Math.PI) / 3; q.add(b) } return w })
  const gran = kit.person(wood, 0, 0, 0, { coat: '#3f7fc0', hair: '#d9d2c4', size: 0.92 }), squirrel = kit.live(wood), red = '#c8602c'; kit.ball(squirrel, red, 0.05, 0, 0.055, 0, 0.055, 0.045); kit.ball(squirrel, red, 0.036, 0.045, 0.115, 0); kit.ball(squirrel, '#fff3e0', 0.028, 0.03, 0.05, 0, 0.035); for (const s of [-1, 1]) { kit.cone(squirrel, red, 0.012, 0.04, 0.04, 0.14, s * 0.02, 4); kit.ball(squirrel, '#1f1a22', 0.008, 0.074, 0.12, s * 0.018) } kit.tube(squirrel, red, [[-0.04, 0.03, 0], [-0.1, 0.07, 0], [-0.09, 0.16, 0], [-0.13, 0.2, 0]], 0.03)
  const lunch = kit.live(wood); kit.box(lunch, '#c98a4a', 0.07, 0.02, 0.06); kit.box(lunch, '#e2b04a', 0.06, 0.012, 0.05, 0, 0.02, 0); const lead = kit.live(wood), END = 0.63
  act('treetops', wood, {
    seconds: 10.5,
    cues: [...Array.from({ length: 13 }, (_, i): Cue => [0.4 + i * 0.42, () => sound.note([60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84, 86, 88][i], { voice: 'wood', dur: 0.18, vol: 0.12 })]), [6.1, () => sound.tune('84:.4 88:.4 91:1', { bpm: 260, voice: 'glass', vol: 0.09 })], [6.9, () => { sound.glide(1100, 1500, { dur: 0.08, vol: 0.1 }); sound.glide(1200, 1600, { dur: 0.08, vol: 0.1, delay: 0.14 }) }], [8, () => { sound.glide(900, 500, { dur: 0.25, vol: 0.09 }); sound.tune('76:.5 79:.5 84:1.5', { bpm: 230, voice: 'brass', vol: 0.08 }) }]],
    play(t) {
      // Up through the roots, the trunks and the tops. At the top somebody is waiting for lunch.
      const k = t > 9.6 ? 0.03 : lerp(0.03, END, smoothUp(part(t, 0.3, 5.9))), gk = Math.max(0.005, k - 0.03), p = path.getPointAt(k), d = path.getTangentAt(k), s = Math.max(0.01, t > 9.6 ? ramp(t, 9.7, 10.3) : 1 - ramp(t, 9.2, 9.55)), face = hold(t, 6, 6.4, 9, 9.3)
      roller.position.copy(p).setY(p.y + 0.03); roller.rotation.y = lerp(Math.atan2(d.x, d.z), 0.3, face); roller.scale.setScalar(s); wheels.forEach((w) => (w.rotation.x = k * 70)); const q = path.getPointAt(gk), e = path.getTangentAt(gk); gran.g.position.set(q.x, q.y + 0.03, q.z); gran.g.rotation.y = lerp(Math.atan2(e.x, e.z), 0.3, face); gran.g.scale.setScalar(0.92 * s); gran.walk(t * 10, t > 0.3 && t < 5.9 ? 0.5 : 0); gran.armL.rotation.x = gran.armR.rotation.x = t < 6 ? -1.1 : -0.2; kid.armR.rotation.x = -0.6 - 1.2 * hold(t, 7, 7.4, 8.1, 8.5); kid.armL.rotation.z = -2.4 * hold(t, 8.2, 8.5, 9, 9.3)
      const hopIn = part(t, 5.4, 6.8), far = V(0.78, 1.42, 0.05), rail = V(p.x + 0.2, p.y + 0.17, p.z + 0.17); squirrel.visible = true; if (t > 0) squirrel.position.lerpVectors(far, rail, hopIn * (1 - ramp(t, 8.8, 9.4))); else squirrel.position.copy(far); squirrel.position.y += 0.16 * Math.abs(Math.sin(hopIn * Math.PI * 3)) + 0.05 * hop(t, 8, 8.3); squirrel.rotation.y = t > 0 ? Math.PI - 0.6 : 0.4; squirrel.scale.setScalar(1.25)
      const give = part(t, 7.3, 8); lunch.visible = t > 6.5 && t < 9; lunch.position.lerpVectors(V(p.x + 0.03, p.y + 0.24, p.z + 0.12), squirrel.position.clone().add(V(-0.05, 0.11, 0.03)), give); lunch.scale.setScalar(1 - 0.6 * part(t, 8.2, 8.9)); lead.position.lerpVectors(V(-0.1, 0.65, 0.1), V(p.x, p.y + 0.2, p.z), hold(t, 0.5, 2, 9, 9.8))
    },
    idle(t) { squirrel.position.y = 1.42 + 0.03 * Math.max(0, Math.sin(t * 5)); squirrel.rotation.y = 0.4 + 0.5 * Math.sin(t * 0.7) },
    focus: 0.085, look: [-0.05, 0.65, 0.1], photo: 7.8,
  })
}
const smoothUp = (k: number) => lerp(k, k * k * (3 - 2 * k), 0.6)
