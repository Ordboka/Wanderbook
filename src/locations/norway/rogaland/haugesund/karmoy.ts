// Karmøy: the king's farm by the narrow strait, stones with a past, a copper mine and a small white town.
import * as T from 'three'
import { TAU, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { G } from './land'
import { cot, kingschurch, knarr, liberty, smack } from './models'
import { doll, limb, show } from './parts'
import type { Haugesund } from './scene'

type Cue = [number, () => void]
/** Circles where nobody else may build: x, z, radius. */
export const busy: [number, number, number][] = [[2.1, -0.5, 0.95], [-0.95, -1.2, 0.75], [4.45, -1, 0.6], [1.1, 9.3, 1.25], [3.2, 0.5, 0.6], [-0.95, 1.3, 0.55], [2.5, 2.1, 0.62], [-0.1, -10.9, 1.2]]

export function karmoySide({ kit, root, sound, sparks, secret, act }: Haugesund) {
  const W = (o: T.Object3D, x = 0, y = 0, z = 0) => o.localToWorld(new T.Vector3(x, y, z))
  /** A path over the water, slow at a stop when the show wants it. */
  const way = (...pts: [number, number][]) => new T.CatmullRomCurve3(pts.map(([x, z]) => new T.Vector3(x, 0, z)))
  const sail = (o: T.Object3D, c: T.CatmullRomCurve3, k: number, t: number) => { const u = Math.min(0.999, Math.max(0.001, k)), p = c.getPointAt(u), d = c.getTangentAt(u); o.position.set(p.x, 0.012 * Math.sin(t * 2.4), p.z); o.rotation.set(0.03 * Math.sin(t * 1.7), Math.atan2(-d.z, d.x), 0) }

  // ---------- Avaldsnes ----------
  const farm = kit.live(root, 2, G, -0.55), church = kingschurch(kit, farm); church.scale.setScalar(0.65)
  for (let i = 0; i < 22; i++) { const a = (i / 22) * TAU; if (Math.abs(a - 1.57) > 0.25 && Math.abs(a - 4.65) > 0.32 && Math.abs(a - 0.5) > 0.35) kit.ball(farm, '#a7a296', 0.05, 0.1 + 0.62 * Math.cos(a), 0.01, 0.42 * Math.sin(a), 0.035) }
  for (let i = 0; i < 9; i++) kit.box(farm, '#c2bcae', 0.035, 0.06, 0.015, -0.3 + (i % 5) * 0.16, 0, 0.25 + 0.07 * Math.floor(i / 5))
  // A jetty, a chair and a chest: that is all a king needs here.
  const post = kit.live(root, 2.66, 0, -0.12); post.rotation.y = -0.35; kit.box(post, '#9a7b57', 0.5, 0.03, 0.3, 0.02, G - 0.01, 0); for (const x of [0.02, 0.24]) for (const z of [-0.12, 0.12]) kit.rod(post, '#6d5540', [x, -0.08, z], [x, G, z], 0.018)
  const chair = kit.group(post, -0.1, G + 0.02, -0.02); kit.box(chair, '#6b3f2a', 0.15, 0.09, 0.15); kit.box(chair, '#6b3f2a', 0.03, 0.27, 0.16, -0.075, 0, 0); for (const z of [-0.07, 0.07]) kit.ball(chair, '#e2b04a', 0.022, -0.075, 0.29, z)
  const chest = kit.live(post, 0.13, G + 0.02, 0.07); kit.box(chest, '#8a5a34', 0.13, 0.07, 0.09); kit.box(chest, '#e2b04a', 0.02, 0.075, 0.095); const flap = kit.live(chest, 0, 0.07, -0.045); kit.box(flap, '#74492a', 0.135, 0.025, 0.095, 0, 0, 0.047)
  const king = kit.live(post, -0.09, G + 0.03, -0.02); king.rotation.y = Math.PI / 2; const lord = doll(kit, king, '#7a2f3f', { hair: '#e0b04a' }), wave = limb(kit, lord, '#7a2f3f', -1); limb(kit, lord, '#7a2f3f', 1); kit.ball(lord, '#e0b04a', 0.07, 0, 0.36, 0.06, 0.09, 0.05); kit.disk(lord, '#e2b04a', 0.078, 0.05, 0, 0.51, -0.01, 0.09, 8)
  const guard = doll(kit, post, '#4f6b52', { hair: '#b5532e', hat: '#8d9095' }); guard.position.set(0.12, G + 0.02, -0.09); guard.rotation.y = Math.PI / 2; kit.rod(guard, '#8a5a34', [0.14, 0, 0.05], [0.14, 0.75, 0.05], 0.013); kit.cone(guard, '#c9ced2', 0.03, 0.1, 0.14, 0.74, 0.05, 4)
  const first = knarr(kit, root), second = knarr(kit, root, '#3b6a8a'), skipper = [first, second].map((s, i) => { const g = doll(kit, s, ['#3f7fb5', '#c79a4a'][i], { hair: '#6d4630' }); g.position.set(-0.28, 0.08, 0); g.scale.setScalar(0.62); g.rotation.y = -Math.PI / 2 - 0.4; return g })
  const lane = way([3.75, 1.35], [3.95, 0.7], [3.8, 0.05], [3.42, -0.42], [3.1, -1.0], [3.06, -1.7], [2.75, -2.7], [2.2, -3.5]), coins = Array.from({ length: 9 }, () => { const g = kit.live(root); kit.disk(g, '#f2c23a', 0.032, 0.014, 0, 0, 0, 0.032, 10); return g })
  act('avaldsnes', farm, {
    seconds: 11.5,
    cues: [[0.2, () => sound.tune('50:1 57:1 55:.5 53:.5 50:1.5', { bpm: 120, voice: 'wood', vol: 0.15 })], [3, () => sound.tune('57:.5 57:.5 62:1.5', { bpm: 170, voice: 'brass', vol: 0.1 })], ...coins.map((_, i): Cue => [4.7 + i * 0.2 + 0.5, () => sound.note(76 + ((i * 5) % 12), { voice: 'glass', vol: 0.1, dur: 0.12 })]), [7.1, () => sound.note(45, { voice: 'wood', vol: 0.2 })], [7.5, () => sound.hiss({ from: 400, to: 900, dur: 1.4, vol: 0.12 })], [8.6, () => sound.tune('57:.5 57:.5 62:1', { bpm: 190, voice: 'brass', vol: 0.08 })], [9.5, () => sound.glide(320, 180, { dur: 0.6, vol: 0.08 })]],
    play(t) {
      const a = 0.44 * ramp(t, 0.3, 3.4) + 0.56 * ramp(t, 7.4, 10.8), b = 0.36 * ramp(t, 6.4, 9.2), end = 1 - ramp(t, 10.7, 11.3)
      sail(first, lane, a, t); show(first, ramp(t, 0.1, 0.5) * end, 0.62); sail(second, lane, b, t + 1); show(second, ramp(t, 6.2, 6.7) * end, 0.62)
      wave.rotation.x = -2.8 * (hold(t, 2.7, 3.1, 4.2, 4.6) + hold(t, 8.4, 8.8, 9.6, 10)); show(king, 1, 0.52); show(guard, 1, 0.5); guard.position.x = 0.12 + 0.05 * hold(t, 3, 3.2, 7.1, 7.4)
      skipper[0].rotation.x = 0.35 * hold(t, 3.8, 4.1, 4.4, 4.7); skipper[1].rotation.x = 0.4 * hold(t, 9.3, 9.6, 10.6, 11)
      flap.rotation.x = -1.7 * hold(t, 4.2, 4.5, 6.9, 7.1)
      const from = W(first, -0.2, 0.42, 0), to = W(chest, 0, 0.06, 0); coins.forEach((c, i) => { const k = part(t, 4.7 + i * 0.2, 5.25 + i * 0.2); c.visible = k > 0 && k < 1; c.position.lerpVectors(from, to, k); c.position.y += 0.4 * hop(k, 0, 1); c.rotation.set(k * 9, 0, k * 7) })
    },
    focus: 0.13, look: [0.85, 0.1, 0.3], photo: 5.6, walk: [[0, 26, 44], [11, 40, 46]],
  })

  // ---------- the needle ----------
  const lawn = kit.live(root, 2.02, G, -0.83), stone = kit.live(lawn); kit.cut(stone, '#8f8b82', [[-0.05, -0.02], [0.05, -0.02], [0.042, 0.3], [0.012, 0.46], [-0.02, 0.44], [-0.045, 0.3]], 0.05, 0, 0, -0.025).rotation.y = Math.PI / 2; kit.ball(lawn, '#7fae58', 0.09, 0, 0, 0, 0.02)
  const top = kit.live(lawn); kit.cut(top, '#a7a296', [[-0.012, 0], [0.016, 0], [0.004, 0.07]], 0.04)
  const priest = kit.live(lawn), padre = doll(kit, priest, '#22202b', { skirt: '#22202b', hair: '#8d8a80' }); kit.disk(padre, '#ffffff', 0.09, 0.025, 0, 0.345, 0); const hammer = limb(kit, padre, '#22202b', 1); kit.rod(hammer, '#8a5a34', [0.02, -0.15, 0], [0.02, -0.42, 0], 0.012); kit.box(hammer, '#6b6f78', 0.05, 0.05, 0.11, 0.02, -0.44, 0); const lamp = kit.live(padre, -0.13, 0.12, 0.08); kit.ball(lamp, kit.lit('#ffd27a'), 0.03); kit.halo(lamp, '#ffc56a', 0.55, 0, 0, 0, { always: true, strength: 0.7 })
  const ladder = kit.live(lawn, 0, 0, -0.2); ladder.rotation.x = 0.33; for (const s of [-0.045, 0.045]) kit.rod(ladder, '#b98a52', [s, 0, 0], [s, 0.46, 0], 0.009); for (let i = 1; i < 8; i++) kit.rod(ladder, '#b98a52', [-0.045, i * 0.056, 0], [0.045, i * 0.056, 0], 0.007)
  secret('needle', lawn, {
    seconds: 9.4,
    cues: [[0.3, () => sound.glide(110, 80, { dur: 1.3, vol: 0.12 })], [1.7, () => sound.tune('74:.5 73:1', { bpm: 160, voice: 'wood', vol: 0.12 })], ...Array.from({ length: 6 }, (_, i): Cue => [3 + i * 0.22, () => sound.note(60 + i * 2, { voice: 'wood', vol: 0.09, dur: 0.08 })]), ...[4.9, 5.4, 5.9].map((s): Cue => [s, () => { sound.note(90, { voice: 'glass', vol: 0.12, dur: 0.08 }); sparks.burst(W(lawn, 0, 0.45, 0.05), { n: 7, colors: ['#ffe9b0', '#a7a296'], size: 0.018, speed: 0.5 }) }]), [6.3, () => sound.note(41, { voice: 'wood', vol: 0.2 })], [7.1, () => sound.tune('67:.5 71:.5 74:1', { bpm: 170, voice: 'glass', vol: 0.1 })]],
    play(t) {
      const lean = 0.09 + 0.1 * ramp(t, 0.3, 1.6) - 0.1 * ramp(t, 6.4, 7.4); stone.rotation.x = lean + 0.012 * Math.sin(t * 40) * hold(t, 0.3, 0.5, 1.4, 1.6)
      const chip = part(t, 5.92, 6.35), back = ramp(t, 8.7, 9.3); top.visible = true; top.position.set(0.0 + 0.16 * chip * (1 - back), lerp(0.43, 0.02, chip * chip * (1 - back)), lerp(0.43 * Math.sin(lean), -0.12, chip * (1 - back))); top.rotation.set(lean + 3 * chip * (1 - back), 0, 2 * chip * (1 - back)); top.scale.setScalar(1)
      const on = hold(t, 1.3, 1.6, 8.3, 8.8), climb = ramp(t, 3, 4.4) * (1 - ramp(t, 6.8, 7.8)); show(priest, on, 0.42); show(ladder, hold(t, 2.3, 2.7, 8, 8.5)); priest.position.set(0, 0.29 * climb + 0.012 * Math.abs(Math.sin(t * 14)) * (climb > 0.01 && climb < 0.99 ? 1 : 0), -0.28 + 0.13 * climb); padre.rotation.x = -0.3 * hold(t, 1.7, 2, 2.4, 2.7)
      hammer.rotation.x = -1.5 * hold(t, 4.4, 4.7, 6.2, 6.6) - 0.9 * Math.max(0, ...[4.9, 5.4, 5.9].map((s) => hop(t, s - 0.35, s)))
    },
    focus: 0.075, look: [0, 0.24, 0], photo: 5.3, walk: [[0, -78, 18], [9, -66, 22]],
  })

  // ---------- five girls ----------
  const meadow = kit.live(root, 4.45, G, -1), girls = Array.from({ length: 5 }, (_, i) => {
    const a = (i / 5) * TAU + 0.3, g = kit.live(meadow, 0.24 * Math.cos(a), 0, 0.24 * Math.sin(a)), rock = kit.live(g), c = ['#a7a296', '#b7b2a6', '#9a958a'][i % 3]
    kit.cut(rock, c, [[-0.045, -0.02], [0.045, -0.02], [0.05, 0.2], [0.02, 0.36 + 0.03 * i], [-0.035, 0.33]], 0.03, 0, 0, -0.015).rotation.y = Math.PI / 2 - a
    const maid = doll(kit, g, ['#d8433a', '#e8b23a', '#4c9a72', '#7a5aa6', '#3f7fb5'][i], { skirt: ['#d8433a', '#e8b23a', '#4c9a72', '#7a5aa6', '#3f7fb5'][i], hair: ['#e0b04a', '#b5532e', '#6d4630', '#f0d080', '#2b2024'][i] }), arm = limb(kit, maid, '#fbf9f2', 1); maid.rotation.y = -1.3; return { g, rock, maid, arm, i }
  })
  const saint = knarr(kit, root, '#e2b04a'), olav = doll(kit, saint, '#3b5a78', { hair: '#b5532e' }), finger = limb(kit, olav, '#3b5a78', -1); kit.disk(olav, '#e2b04a', 0.078, 0.05, 0, 0.51, -0.01, 0.09, 8); kit.ball(olav, '#b5532e', 0.065, 0, 0.36, 0.06, 0.09, 0.05); olav.position.set(0.24, 0.08, 0); olav.scale.setScalar(0.72)
  const north = way([3.95, 0.7], [3.78, 0.1], [3.62, -0.55], [3.5, -1.0], [3.1, -1.6], [2.8, -2.4], [2.4, -3.2])
  secret('maidens', meadow, {
    seconds: 10,
    cues: [[0.3, () => sound.tune('72:.5 76:.5 79:.5 84:1', { bpm: 220, voice: 'glass', vol: 0.1 })], [1.2, () => sound.tune('67:.5 69:.5 71:.5 74:1 71:.5 74:1 76:.5 74:.5 71:1', { bpm: 190, voice: 'wood', vol: 0.12 })], [4.6, () => sound.tune('55:.5 50:1.5', { bpm: 140, voice: 'brass', vol: 0.12 })], ...girls.map((_, i): Cue => [5.4 + i * 0.25, () => { sound.note(52 - i * 2, { voice: 'wood', vol: 0.18 }); sparks.burst(W(girls[i].g, 0, 0.2, 0), { n: 9, colors: ['#d8d4c8', '#a7a296'], size: 0.025, speed: 0.5 }) }]), [7.6, () => sound.hiss({ from: 400, to: 800, dur: 1.5, vol: 0.1 })]],
    play(t) {
      girls.forEach(({ rock, maid, arm, i }) => { const wake = part(t, 0.3 + i * 0.12, 0.7 + i * 0.12), k = pop(wake) * (1 - part(t, 5.35 + i * 0.25, 5.5 + i * 0.25)); show(maid, k, 0.52); show(rock, 1 - Math.min(1, k)); maid.position.y = 0.06 * Math.abs(Math.sin(t * 7 + i)) * hold(t, 1.2, 1.5, 4.6, 4.8); arm.rotation.set(0, 0, 2.6 + 0.4 * Math.sin(t * 11 + i)) })
      const k = 0.5 * ramp(t, 0.8, 4) + 0.5 * ramp(t, 6.9, 9.6); sail(saint, north, k, t); show(saint, ramp(t, 0.6, 1) * (1 - ramp(t, 9.2, 9.8)), 0.66); olav.rotation.y = lerp(Math.PI / 2, Math.PI - 0.2, hold(t, 3.8, 4.2, 6.7, 7.1)); finger.rotation.x = -1.6 * hold(t, 4.3, 4.6, 6.5, 6.8)
    },
    focus: 0.12, look: [-0.4, 0.15, 0.05], photo: 3.6, walk: [[0, 40, 36], [10, 50, 38]], solo: true,
  })

  // ---------- Visnes ----------
  const mine = kit.live(root, -0.95, G, -1.2), COAST = -1.05; mine.rotation.y = COAST
  const brown = '#b4623a', green = '#7fb8a0'; kit.box(mine, '#b7b2a6', 0.3, 0.06, 0.3, 0.12, 0, 0.1); kit.box(mine, '#c9c3b4', 0.2, 0.14, 0.2, 0.12, 0.06, 0.1)
  kit.hill(mine, -0.42, -0.12, 0.3, 0.24, { colors: ['#a06a48', '#8d8a80', '#7a6a58'], seed: 4 }); kit.box(mine, '#3a2f2a', 0.14, 0.15, 0.06, -0.36, 0, 0.13); for (const x of [-0.44, -0.28]) kit.box(mine, '#8a5a34', 0.03, 0.18, 0.05, x, 0, 0.15); kit.box(mine, '#8a5a34', 0.22, 0.03, 0.05, -0.36, 0.17, 0.15)
  for (const z of [0.25, 0.33]) kit.box(mine, '#5a5a60', 0.44, 0.012, 0.012, -0.2, 0.012, z); for (let i = 0; i < 8; i++) kit.box(mine, '#6d5540', 0.02, 0.01, 0.13, -0.4 + i * 0.057, 0.004, 0.29)
  const rusty = liberty(kit, mine, brown), aged = liberty(kit, mine, green); for (const s of [rusty, aged]) { s.g.position.set(0.12, 0.2, 0.1); s.g.scale.setScalar(0.52) }
  const cart = kit.live(mine, -0.36, 0.03, 0.29); kit.box(cart, '#6b6f78', 0.13, 0.08, 0.1, 0, 0.02, 0); for (const x of [-0.04, 0.04]) for (const z of [-0.05, 0.05]) kit.disk(cart, '#33394a', 0.022, 0.01, x, 0.01, z, 0.022, 8).rotation.x = Math.PI / 2; for (let i = 0; i < 5; i++) kit.ball(cart, brown, 0.03, -0.04 + 0.02 * i, 0.1, 0.02 * (i % 2 ? 1 : -1))
  const digger = doll(kit, mine, '#4a5568', { hat: '#8a5a34' }), shove = [-1, 1].map((s) => limb(kit, digger, '#4a5568', s)), sir = doll(kit, mine, '#33394a', { hat: '#1b1a22', tall: true, trousers: '#8d8a80' }), cloud = kit.live(mine, 0.12, 1.12, 0.1); for (const [x, r] of [[-0.12, 0.08], [0, 0.11], [0.12, 0.085]]) kit.ball(cloud, '#dfe5ea', r, x, 0, 0, r * 0.75); const drops = Array.from({ length: 10 }, (_, i) => { const g = kit.live(mine); kit.ball(g, '#8fc4dd', 0.012, 0, 0, 0, 0.03); return { g, i } })
  const lumps = Array.from({ length: 4 }, () => { const g = kit.live(mine); kit.ball(g, brown, 0.05); return g })
  secret('copper', mine, {
    seconds: 10,
    cues: [[0.3, () => sound.hiss({ from: 300, to: 500, dur: 1, vol: 0.12 })], ...[0, 1, 2, 3].map((i): Cue => [1.9 + i * 0.7, () => { sound.note([55, 60, 64, 67][i], { voice: 'wood', vol: 0.18 }); sound.note([79, 84, 88, 91][i], { voice: 'glass', vol: 0.08 }) }]), [4.7, () => { sound.tune('67:.5 72:.5 76:1', { bpm: 170, voice: 'brass', vol: 0.09 }); sparks.burst(W(mine, 0.22, 0.65, 0.1), { n: 22, colors: ['#ffd24a', '#f0a060'], size: 0.025, speed: 0.7 }) }], [5.8, () => sound.hiss({ from: 3500, to: 2500, dur: 2, vol: 0.13 })], [8.2, () => sound.tune('76:.5 79:1', { bpm: 170, voice: 'glass', vol: 0.1 })]],
    play(t) {
      shove.forEach((a) => { a.rotation.x = -1.3 }); const run = ramp(t, 0.3, 1.3) * (1 - ramp(t, 8.8, 9.7)), off = ramp(t, 0.1, 0.5); cart.position.x = -0.36 + 0.26 * run
      const wet = ramp(t, 5.9, 7.9), going = t > 0.02
      aged.pieces.forEach((p, i) => { const k = going ? (t > 5.8 ? ramp(wet, (3 - i) * 0.2, (3 - i) * 0.2 + 0.4) : 1 - off) : 1; p.scale.set(1 + 0.03 * k, 1, 1 + 0.03 * k); p.visible = k > 0.4; rusty.pieces[i].visible = going && k <= 0.4 && t > 1.6 + i * 0.7 + 0.28; rusty.pieces[i].scale.setScalar(Math.max(0.01, pop(part(t, 1.88 + i * 0.7, 2.2 + i * 0.7)))) })
      lumps.forEach((g, i) => { const k = part(t, 1.4 + i * 0.7, 1.95 + i * 0.7); g.visible = k > 0 && k < 1; g.position.set(lerp(cart.position.x, 0.12, k), lerp(0.12, 0.3 + i * 0.1, k) + 0.3 * hop(k, 0, 1), lerp(0.29, 0.1, k)) })
      show(digger, hold(t, 0.1, 0.4, 8.8, 9.3), 0.42); digger.position.set(cart.position.x - 0.12, 0.012 + 0.012 * Math.abs(Math.sin(t * 9)) * (t < 1.4 ? 1 : 0), 0.29); digger.rotation.y = Math.PI / 2; show(sir, hold(t, 0.8, 1.1, 8.6, 9.1), 0.44); sir.position.set(0.36, 0, 0.3); sir.rotation.y = -0.9 + 0.3 * Math.sin(t * 2); sir.rotation.x = -0.18 * hold(t, 4.6, 4.9, 5.6, 5.9)
      show(cloud, hold(t, 5.3, 5.8, 8, 8.6)); cloud.position.x = 0.12 - 0.6 * (1 - ramp(t, 5.2, 5.9)); drops.forEach(({ g, i }) => { const k = (t * 1.9 + i * 0.37) % 1; g.visible = t > 5.8 && t < 8; g.position.set(0.12 + 0.3 * (dice(i, 4) - 0.5), 1.08 - 0.85 * k, 0.1 + 0.2 * (dice(i, 7) - 0.5)) })
    },
    focus: 0.11, look: [0, 0.4, 0.1], photo: 4.9, walk: [[0, -4, 20], [10, 12, 20]],
  })

  // ---------- Skudeneshavn ----------
  const port = kit.live(root, 1.12, 0, 9.35), shades = ['#fdfcf7', '#fdfcf7', '#f7f2e6', '#fdfcf7', '#efe3c2'], roofs = ['#a3654c', '#8a5648', '#75808a']
  const hut = (x: number, z: number, turn: number, i: number, sea = false) => cot(kit, port, sea ? ['#fdfcf7', '#b84a38', '#fdfcf7', '#d9a24a'][i % 4] : shades[i % 5], x, z, { w: 0.18, d: 0.23, h: sea ? 0.11 : 0.13, y: G, turn, roof: roofs[i % 3], chimney: !sea })
  const R2 = Math.PI / 2
  // Boathouses with their feet at the water, a narrow street behind, and one more row.
  for (let i = 0; i < 4; i++) { hut(-0.5 - 0.02 * Math.max(0, i - 1), -0.4 + i * 0.235, R2, i, true); hut(0.52 + 0.02 * Math.max(0, i - 1), -0.4 + i * 0.235, -R2, i + 1, true) }
  for (let i = 0; i < 5; i++) { hut(-0.9, -0.62 + i * 0.25, R2, i); if (i < 4) { hut(0.92, -0.66 + i * 0.235, -R2, i + 2); hut(-1.27, -0.5 + i * 0.27, R2, i + 1) } } for (let i = 0; i < 4; i++) hut(-0.42 + i * 0.26, -1.0, 0, i + 2)
  for (const x of [-0.725, 0.725]) kit.path(port, '#b9b1a2', [[x, -0.82], [x, -0.1], [x, 0.42]], 0.07, { y: G + 0.012 }); kit.path(port, '#b9b1a2', [[-0.76, -0.79], [0, -0.79], [0.76, -0.79]], 0.08, { y: G + 0.012 }); kit.box(port, '#c9c2b2', 0.7, G + 0.01, 0.12, -0.02, 0, -0.62)
  for (const [x, z] of [[-1.58, -0.35], [-1.56, 0.25], [1.18, -0.5], [0.23, -1.32], [-1.05, -0.95]]) kit.tree(port, x, z, 0.32, G)
  // Planks along the water, so that people have somewhere to stand.
  for (const s of [-1, 1]) { kit.box(port, '#a98a63', 0.1, 0.025, 1.08, s * 0.335, G - 0.01, -0.04); for (let i = 0; i < 5; i++) kit.rod(port, '#6d5540', [s * 0.29, -0.06, -0.5 + i * 0.24], [s * 0.29, G + 0.01, -0.5 + i * 0.24], 0.012) }
  const beacon = kit.group(root, 2.12, G, 9.72); kit.disk(beacon, '#fdfcf7', 0.07, 0.26, 0, 0, 0, 0.055, 12); kit.disk(beacon, '#c8372d', 0.068, 0.02, 0, 0.26, 0, 0.068, 12); kit.disk(beacon, kit.lit('#ffe6a0'), 0.04, 0.07, 0, 0.28, 0, 0.04, 10); kit.cone(beacon, '#c8372d', 0.065, 0.06, 0, 0.35, 0, 12); kit.halo(beacon, '#ffd98a', 0.7, 0, 0.32, 0)
  const flagged = Array.from({ length: 9 }, (_, i) => { const g = smack(kit, root, ['#a8713f', '#fbfaf5', '#3f6f63', '#7a3f35'][i % 4], i % 2 === 0); for (let j = 0; j < 7; j++) { const u = j / 6; kit.box(g, ['#d8433a', '#ffd24a', '#3f7fb5', '#ffffff', '#4c9a72'][(j + i) % 5], 0.05, 0.05, 0.008, lerp(0.42, -0.42, u), 0.18 + 0.46 * Math.sin(u * Math.PI) ** 0.7, 0.02) } return g })
  const lines = flagged.map((_, i) => { const row = i % 3, x = 1.09 + [-0.2, 0.2, 0][row], z = 9.0 + Math.floor(i / 3) * 0.33 + [0, 0.02, 0.17][row]; return way([-0.2 - 0.1 * i, 11.3], [0.6, 11.35], [1.05, 10.9], [x, z + 0.75], [x, z]) })
  const folk = Array.from({ length: 12 }, (_, i) => { const s = i % 2 ? 1 : -1, g = doll(kit, port, ['#d8433a', '#3f7fb5', '#e8b23a', '#4c9a72', '#7a5aa6', '#e07a9a'][i % 6], { hair: ['#6d4630', '#e0b04a', '#2b2024', '#b5532e'][i % 4], hat: i % 5 === 2 ? '#f4e4b8' : undefined }); g.position.set(s * 0.33, G + 0.015, -0.55 + Math.floor(i / 2) * 0.17); g.rotation.y = -s * R2; return g })
  const player = kit.live(port, 0, G, -0.6), man = doll(kit, player, '#22304a', { hat: '#22202b', hair: '#d8d4c8' }), box = kit.live(man, 0, 0.24, 0.12), halves = [-1, 1].map((s) => { const g = kit.live(box); kit.box(g, '#c8202e', 0.045, 0.13, 0.08, 0, -0.065, 0); kit.box(g, '#ffffff', 0.012, 0.1, 0.03, s * 0.018, -0.05, 0.042); return g }), bellows = kit.box(kit.live(box), '#f4efe2', 1, 0.11, 0.065, 0, -0.055, 0)
  act('skudeneshavn', port, {
    seconds: 11,
    cues: [[0.2, () => sound.tune('67:.5 72:.5 76:.5 72:.5 79:1 76:.5 74:.5 72:.5 71:.5 69:1 65:.5 69:.5 74:.5 69:.5 77:1 76:.5 74:.5 72:1.5 r:.5 76:.5 79:.5 84:2', { bpm: 158, voice: 'organ', vol: 0.07 })], ...Array.from({ length: 16 }, (_, i): Cue => [0.2 + i * 0.57, () => sound.note(i % 4 === 3 ? 43 : [48, 55, 52][i % 3], { voice: 'wood', vol: 0.11, dur: 0.15 })]), ...[4.6, 6.2].map((s): Cue => [s, () => { sound.glide(170, 168, { dur: 0.5, vol: 0.09 }) }]), [8.8, () => sparks.burst(W(port, 0, 0.7, 0), { n: 40, colors: ['#d8433a', '#ffd24a', '#3f7fb5', '#ffffff'], size: 0.03 })]],
    play(t) {
      flagged.forEach((g, i) => { const k = ramp(t, 0.4 + i * 0.42, 4.2 + i * 0.42); sail(g, lines[i], k, t + i); show(g, ramp(t, 0.2 + i * 0.42, 0.7 + i * 0.42) * (1 - ramp(t, 9.8, 10.7)), 0.36) })
      folk.forEach((g, i) => { show(g, hold(t, 0.8 + i * 0.16, 1.2 + i * 0.16, 9.8, 10.4), 0.36); g.position.y = G + 0.015 + (t > 2 && t < 9.6 ? 0.03 * Math.abs(Math.sin(t * 5.5 + i)) : 0); g.rotation.z = 0.08 * Math.sin(t * 5.5 + i) })
      show(player, hold(t, 0.05, 0.35, 10, 10.6), 0.5); const w = 0.08 + 0.05 * Math.sin(t * 5.5); halves.forEach((h, i) => { h.position.x = (i ? 1 : -1) * w }); bellows.scale.x = 2 * w - 0.03; man.rotation.z = 0.07 * Math.sin(t * 5.5); man.rotation.y = -0.6
    },
    focus: 0.13, look: [0, 0.1, 0.35], photo: 7.4, walk: [[0, 34, 34], [11, 58, 32]],
  })

}
