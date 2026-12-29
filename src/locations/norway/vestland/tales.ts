// The secrets on the map of Vestland.
import * as T from 'three'
import type { Kit, P2 } from '@/engine/kit'
import type { World3D } from '@/engine/world'
import { TAU, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type place from './location'
import { lighthouse, longship, trollTree } from './models'
import { doll, face, limb, sheep, show } from './parts'

type Cue = [number, () => void]
type Id = keyof (typeof place)['secrets']
const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z)
/** A sweater pattern on a doll: a pale yoke with dots. */
const yoke = (kit: Kit, g: T.Object3D, dark = '#1f3a66') => { kit.lathe(g, '#f4f1ea', [[0.085, 0.245], [0.1, 0.25], [0.09, 0.3], [0.075, 0.33]], 0, 0, 0, 12); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; kit.ball(g, dark, 0.012, Math.sin(a) * 0.098, 0.275, Math.cos(a) * 0.098) } }

export function tales({ kit, root, sound, sparks, secret, every }: World3D<Id>, spot: (lat: number, lon: number) => T.Vector3) {
  const stand = (lat: number, lon: number, size: number) => { const p = spot(lat, lon), g = kit.live(root, p.x, Math.max(0, p.y), p.z); g.scale.setScalar(size); return g }

  // ---------- old Norse sheep ----------
  const heath = stand(60.695, 5.11, 0.86), tufts: P2[] = Array.from({ length: 30 }, (_, i) => { const a = i * 2.4, r = 0.2 * Math.sqrt(i); return [Math.cos(a) * r, Math.sin(a) * r * 0.8] })
  kit.area(heath, '#8a7f5a', [[-1.2, 0], [-0.6, -0.85], [0.5, -0.85], [1.2, -0.1], [0.7, 0.8], [-0.7, 0.8]], { h: 0.06, y: -0.02 }); const bloom = kit.live(heath), shoots = kit.live(heath)
  tufts.forEach(([x, z], i) => { const patch = x > -0.15 && x < 0.75 && z > -0.35; kit.ball(patch ? bloom : heath, ['#a86aa8', '#8f5a9a', '#b981b4', '#7a6a4a'][i % 4], 0.1 + 0.04 * dice(i, 3), x, 0.05, z, 0.075); if (patch) for (const s of [-1, 1]) kit.cone(shoots, '#8ed05a', 0.025, 0.12, x + s * 0.04, 0.04, z + s * 0.03, 5) })
  const barn = kit.group(heath, -0.75, 0.02, -0.45); kit.house(barn, '#a5452f', 0, 0, { w: 0.55, d: 0.6, h: 0.42, turn: 0.35, chimney: false, door: false }); const pane = kit.group(barn, 0.1, 0.12, 0.3); pane.rotation.y = 0.35; kit.box(pane, '#f4f1ea', 0.26, 0.25, 0.03); kit.box(pane, kit.lit('#ffd28a'), 0.21, 0.2, 0.035)
  const indoor = sheep(kit, pane); indoor.scale.setScalar(0.62); indoor.position.set(0, -0.08, -0.02); indoor.rotation.y = -1.3; kit.box(indoor, '#c8372d', 0.05, 0.05, 0.16, 0.16, 0.22, 0)
  const norse = [['#4a4048', 0.05, 0.42, 0.3], ['#d9cdb8', 0.62, 0.5, 2.6], ['#6d5a4c', 0.75, -0.15, -2.4]].map(([c, x, z, r]) => { const s = sheep(kit, heath, { wool: c as string, horns: true, skin: '#2f2830' }); s.position.set(x as number, 0.04, z as number); s.rotation.y = r as number; s.scale.setScalar(0.9); return s })
  const snow = kit.live(heath), flakes = Array.from({ length: 16 }, (_, i) => { const f = kit.live(snow); kit.ball(f, '#ffffff', 0.03 + 0.012 * dice(i, 1)); return f }), cover = kit.live(heath); for (let i = 0; i < 9; i++) kit.ball(cover, '#f7fbfd', 0.2, -0.8 + 0.2 * i, 0.05, 0.4 * Math.sin(i * 2.6), 0.05); const caps = norse.map((s) => { const c = kit.live(s, 0, 0.36, 0); kit.ball(c, '#ffffff', 0.15, 0, 0, 0, 0.05, 0.1); return c })
  const burner = doll(kit, heath, '#e9b23b', { hat: '#c8372d', trousers: '#33405a' }), torch = limb(kit, burner, '#e9b23b', 1); kit.rod(torch, '#6b4a35', [0.02, -0.16, 0], [0.04, -0.36, 0.12], 0.014); kit.cone(torch, kit.lit('#ff9a2e'), 0.045, 0.12, 0.04, -0.34, 0.13); const fires = [0, 1, 2, 3, 4, 5].map((i) => { const f = kit.live(heath, 0.04 + 0.09 * i, 0.05, 0.17 * Math.sin(i * 2) - 0.02); kit.cone(f, kit.lit('#ff8a2a'), 0.08, 0.26); kit.cone(f, kit.lit('#ffe08a'), 0.045, 0.16); return f })
  secret('heath', heath, {
    seconds: 11,
    cues: [[0.3, () => sound.hiss({ from: 400, to: 900, dur: 2, vol: 0.14 })], [1.5, () => sound.glide(420, 330, { dur: 0.5, type: 'sawtooth', vol: 0.05 })], [2.6, () => sound.glide(190, 150, { dur: 0.6, type: 'sawtooth', vol: 0.07 })], [4.9, () => sound.hiss({ from: 900, to: 2200, dur: 2, vol: 0.12 })], [7.6, () => sound.tune('67:.5 72:.5 76:.5 79:1', { bpm: 220, voice: 'glass', vol: 0.1 })], [8.6, () => sound.glide(200, 160, { dur: 0.5, type: 'sawtooth', vol: 0.07 })]],
    play(t) {
      // Winter. One sheep has a warm window and a scarf. The others have not noticed that it is snowing.
      const cold = hold(t, 0.3, 1.8, 3.6, 4.8); snow.visible = t > 0 && t < 4.6; flakes.forEach((f, i) => { const k = (t * 0.6 + dice(i, 7)) % 1; f.position.set(-1 + 2 * dice(i, 2) + 0.1 * Math.sin(t * 3 + i), 1.3 * (1 - k), -0.6 + 1.3 * dice(i, 5)); f.scale.setScalar(Math.max(0.01, hold(t, 0.2, 0.5, 3.9, 4.5))) }); show(cover, cold); caps.forEach((c) => show(c, cold))
      norse.forEach((s, i) => { s.head.rotation.z = -0.75 * (0.5 + 0.5 * Math.sin(t * 2.3 + i * 2)) * (t > 0 ? 1 : 0); s.position.y = 0.04 + (t > 8.2 && t < 9.8 ? 0.09 * Math.abs(Math.sin(t * 8 + i)) : 0) }); indoor.rotation.y = -1.3 + 0.35 * Math.sin(t * 2.2) * hold(t, 0.5, 1, 4, 4.5)
      const work = hold(t, 4.3, 4.8, 7, 7.5); show(burner, work, 0.95); burner.position.set(lerp(-0.25, 0.75, part(t, 4.6, 6.8)), 0.04, -0.62); burner.rotation.y = 0.2; torch.rotation.x = -1.1 + 0.2 * Math.sin(t * 5)
      fires.forEach((f, i) => show(f, hold(t, 4.8 + i * 0.3, 5.1 + i * 0.3, 6 + i * 0.3, 6.6 + i * 0.3) * (0.85 + 0.2 * Math.sin(t * 19 + i * 2)))); const burnt = ramp(t, 5, 7) * (1 - ramp(t, 9.8, 10.8)); bloom.scale.y = 1 - 0.97 * burnt; const up = hold(t, 7.3, 8.2, 9.9, 10.7); shoots.visible = up > 0.01; shoots.scale.y = Math.max(0.01, up)
    },
    idle(t) { norse.forEach((s, i) => { s.head.rotation.z = -0.7 * Math.max(0, Math.sin(t * 0.9 + i * 2)) }) },
    focus: 0.078, look: [0, 0.3, 0], photo: 3,
  })

  // ---------- the herring table ----------
  const quay = stand(61.6, 5.03, 0.9), LONG = 2.7; kit.area(quay, '#b9b3a6', [[-1.6, -0.75], [1.6, -0.75], [1.65, 0.55], [-1.65, 0.55]], { h: 0.09, y: -0.03, soft: false }); for (let i = 0; i < 6; i++) kit.house(quay, ['#f4efe2', '#c8553d', '#e6c36a', '#f4efe2', '#5f8fb0', '#d98a5a'][i], -1.32 + i * 0.53, -0.5, { w: 0.35, d: 0.42, h: 0.42 + 0.12 * (i % 2), floors: 1 + (i % 2), chimney: i % 2 === 0, y: 0.05 })
  kit.box(quay, '#ffffff', LONG, 0.03, 0.26, 0, 0.27, 0.16); kit.box(quay, '#2f6fa8', LONG + 0.01, 0.006, 0.09, 0, 0.3, 0.16); for (let i = 0; i < 7; i++) kit.box(quay, '#8a6a4c', 0.04, 0.2, 0.2, -1.2 + i * 0.4, 0.06, 0.16)
  const fish = (p: T.Object3D) => { const f = kit.live(p); kit.ball(f, '#9fb4c4', 0.075, 0, 0, 0, 0.022, 0.026); kit.ball(f, '#dfe8ee', 0.06, 0, -0.008, 0, 0.018, 0.022); kit.cone(f, '#8aa0b2', 0.03, 0.05, -0.1, -0.025, 0, 4); return f }
  for (let i = 0; i < 12; i++) { const x = -1.2 + i * 0.218; kit.disk(quay, ['#ffffff', '#ffe08a', '#f3b7b0', '#d9e8c8'][i % 4], 0.05, 0.012, x, 0.305, 0.08 + 0.15 * (i % 2)) }
  const eaters = Array.from({ length: 12 }, (_, i) => { const side = i % 2 ? 1 : -1, d = doll(kit, quay, ['#e2453a', '#2f8fd0', '#ffc928', '#5b9a5a', '#c76ab0', '#f4f1ea'][i % 6], { hair: ['#6d4630', '#e0b04a', '#2b2024', '#c9c5c0'][i % 4], skirt: i % 5 === 2 ? '#33405a' : undefined, hat: i === 7 ? '#33405a' : undefined }); d.position.set(-1.25 + Math.floor(i / 2) * 0.49 + (i % 2) * 0.12, 0.05, 0.16 + side * 0.27); d.rotation.y = side > 0 ? Math.PI : 0; d.scale.setScalar(0.82); return d })
  const platter = kit.live(quay, -1.3, 0.31, 0.16); kit.disk(platter, '#c9d3da', 0.13, 0.015, 0, 0, 0, 0.15); const pile = [0, 1, 2, 3, 4, 5].map((i) => { const f = fish(platter); f.position.set(0.02 * Math.sin(i * 3), 0.03 + 0.025 * Math.floor(i / 2), -0.05 + 0.05 * (i % 3)); return f }), thief = kit.gull(quay, 0, 1, 0, 0.95), loot = fish(thief); loot.position.set(0.16, -0.05, 0)
  secret('herring', quay, {
    seconds: 9.5,
    cues: [[0.3, () => sound.tune('60:.5 64:.5 67:.5', { bpm: 220, voice: 'wood', vol: 0.13 })], [1.2, () => sound.glide(200, 700, { dur: 3, vol: 0.05 })], ...[1.6, 2.1, 2.6, 3.1, 3.6].map((s, i): Cue => [s, () => sound.note(67 + i * 2, { voice: 'wood', dur: 0.08, vol: 0.13 })]), [4.5, () => sound.tune('60:.5 59:1', { bpm: 170, voice: 'brass', vol: 0.08 })], [5.6, () => { for (const d of [0, 0.22, 0.44]) sound.glide(1500, 1000, { dur: 0.18, type: 'sawtooth', vol: 0.05, delay: d }) }], [7.4, () => sound.tune('72:.5 72:.5 79:1', { bpm: 220, voice: 'brass', vol: 0.08 })]],
    play(t) {
      // “Would you pass the herring?” It passes everybody. The last one in the row has waited all year.
      const k = ramp(t, 1.1, 4.1), x = lerp(-1.3, 1.24, k) * (1 - ramp(t, 8.4, 9.3)) - 1.3 * ramp(t, 8.4, 9.3); platter.position.x = x; const home = t > 9.2 || t === 0
      pile.forEach((f, i) => { f.visible = home || t < 1.5 + i * 0.5; f.scale.setScalar(home ? 1 : Math.max(0.01, 1 - part(t, 1.35 + i * 0.5, 1.5 + i * 0.5))) })
      eaters.forEach((d, i) => { const near = Math.exp(-(((d.position.x - x) / 0.22) ** 2)) * (t > 0.6 && t < 4.2 ? 1 : 0); d.position.y = 0.05 + 0.08 * near + (t > 7.3 && t < 8.8 ? 0.08 * Math.abs(Math.sin(t * 9 + i)) : 0); d.rotation.x = 0.22 * near + (i > 9 ? 0.3 * hold(t, 4.4, 4.7, 5.6, 6) : 0) })
      const f = part(t, 5, 7.9); thief.visible = t > 5 && t < 7.9; thief.position.set(lerp(2.6, -1.7, f), 0.56 + 1.6 * (2 * f - 1) ** 2, 0.16); thief.rotation.set(0, Math.PI, 0); thief.flap(t * 15); loot.visible = f > 0.5
    },
    idle(t) { eaters.forEach((d, i) => (d.rotation.x = 0.16 * Math.max(0, Math.sin(t * 1.7 + i * 1.9)))) },
    focus: 0.0858, look: [0, 0.3, 0.1], photo: 2.8, walk: [[0, -16, 40]],
  })

  // ---------- Astrup ----------
  const field = stand(61.515, 6.29, 0.95); kit.area(field, '#79ab54', [[-1.25, -0.1], [-0.5, -0.8], [0.7, -0.75], [1.25, 0.1], [0.6, 0.75], [-0.7, 0.75]], { h: 0.07, y: -0.03 }); for (let i = 0; i < 12; i++) kit.ball(field, i % 2 ? '#f6cf3a' : '#ffffff', 0.025, -0.9 + 0.16 * i, 0.05, 0.6 * Math.sin(i * 2.1), 0.018)
  const FIRE = V(0.15, 0.04, -0.12); for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; kit.rod(field, '#6b4a35', [FIRE.x + Math.cos(a) * 0.17, 0.03, FIRE.z + Math.sin(a) * 0.17], [FIRE.x, 0.42, FIRE.z], 0.025) }
  const flames = [0, 1, 2, 3].map((i) => { const f = kit.live(field, FIRE.x + 0.06 * Math.cos(i * 1.8), 0.1, FIRE.z + 0.06 * Math.sin(i * 1.8)); kit.cone(f, kit.lit(['#ff7a2a', '#ffb23e', '#ff5a2a', '#ffe08a'][i]), 0.13 - i * 0.02, 0.5 - i * 0.05, 0, 0, 0, 7); return f }); kit.halo(field, '#ff9a3e', 2.1, FIRE.x, 0.5, FIRE.z, { strength: 0.8 })
  const smoke = Array.from({ length: 6 }, () => { const s = kit.live(field); kit.ball(s, '#c3c8cf', 0.17, 0, 0, 0, 0.13); return s }); every((t) => smoke.forEach((s, i) => { const k = (t * 0.09 + i / 6) % 1; s.position.set(FIRE.x + 0.45 * k * k + 0.03 * Math.sin(t + i), 0.62 + 1.15 * k, FIRE.z - 0.15 * k); show(s, Math.min(1, k * 5, (1 - k) * 3) * (0.35 + 0.75 * k)) }))
  kit.area(field, kit.water('#2b7f98', '#7cc4cc'), [[-0.85, 0.88], [0, 0.8], [0.85, 0.82], [0.8, 1.05], [0, 1.28], [-0.75, 1.1]], { h: 0.05, y: -0.03 })
  const dancers = [['#c8372d', 'x'], ['#33405a', ''], ['#2f7a5a', 'x'], ['#f4f1ea', ''], ['#e9b23b', 'x'], ['#5a4a7a', '']].map(([c, s]) => { const d = doll(kit, field, c, { skirt: s ? '#22242e' : undefined, hair: s ? '#e0b04a' : '#6d4630' }); d.scale.setScalar(0.78); return d }), trees = [trollTree(kit, field, -0.72, 0.03, 0.02, 1.15), trollTree(kit, field, 0.95, 0.03, -0.3, 1), trollTree(kit, field, -0.35, 0.03, -0.58, 0.95)]
  const kid = doll(kit, field, '#22242e', { hair: '#6d4630', trousers: '#22242e' }), man = doll(kit, field, '#8a6a4c', { hair: '#6d4630' }), brush = limb(kit, man, '#8a6a4c', 1), easel = kit.live(field, -0.42, 0.03, 0.55); kit.box(kid, '#ffffff', 0.07, 0.03, 0.05, 0, 0.325, 0.06); kit.rod(brush, '#e8c98a', [0.02, -0.17, 0], [0.02, -0.3, 0.05], 0.01)
  for (const s of [-1, 1]) kit.rod(easel, '#8a6246', [s * 0.17, 0, 0.05], [0, 0.62, 0], 0.014); kit.rod(easel, '#8a6246', [0, 0, -0.2], [0, 0.6, 0], 0.014); const canvas = kit.group(easel, 0, 0.2, 0.08); canvas.rotation.x = -0.12; kit.box(canvas, '#f4f1ea', 0.46, 0.34, 0.02); const paint = kit.live(canvas, 0, 0, 0.012); kit.box(paint, '#1f3f3a', 0.42, 0.3, 0.006, 0, 0.02, 0); kit.box(paint, '#3f7a4a', 0.42, 0.13, 0.008, 0, 0.02, 0); kit.box(paint, '#7fa6b8', 0.42, 0.06, 0.008, 0, 0.25, 0); kit.cone(paint, '#ff8a2a', 0.05, 0.16, 0.04, 0.08, 0.004, 5).scale.z = 0.1; kit.ball(paint, '#ffe08a', 0.025, 0.04, 0.12, 0.008, 0.035, 0.004); for (const x of [-0.13, -0.08, 0.12, 0.17]) kit.box(paint, '#22242e', 0.018, 0.05, 0.006, x, 0.07, 0.006)
  secret('astrup', field, {
    seconds: 11,
    cues: [[0.2, () => sound.hiss({ from: 700, to: 1500, dur: 3, vol: 0.1 })], ...['69:.5 72:.25 74:.25 76:.5 74:.5 72:.5 69:.5', '67:.5 71:.25 72:.25 74:.5 71:.5 67:1', '69:.5 72:.25 74:.25 76:.5 79:.5 76:.5 74:.5'].map((s, i): Cue => [0.8 + i * 1.62, () => sound.tune(s, { bpm: 124, voice: 'organ', vol: 0.05 })]), [4.6, () => sound.glide(140, 90, { dur: 0.9, type: 'sawtooth', vol: 0.05 })], [6.3, () => sound.tune('60:.5 64:.5 67:.5 72:1', { bpm: 200, voice: 'glass', vol: 0.1 })], [9, () => sound.tune('76:.5 79:1', { bpm: 170, voice: 'glass', vol: 0.1 })]],
    play(t) {
      // Everybody dances. The boy looks, and the trees look at the boy. Then he is thirty, and has the whole evening in a frame.
      const on = t > 0 ? 1 : 0, wild = 1 + 0.35 * hold(t, 0.4, 1.4, 9.6, 10.6); flames.forEach((f, i) => f.scale.set(1, wild * (0.85 + 0.18 * Math.sin(t * 13 + i * 2) * on), 1))
      dancers.forEach((d, i) => { const a = (i / 6) * TAU + 0.9 * t * on; d.position.set(FIRE.x + Math.cos(a) * 0.5, 0.04 + 0.08 * Math.abs(Math.sin(t * 6 + i)) * on, FIRE.z + Math.sin(a) * 0.42); d.rotation.y = -a - Math.PI / 2 + 0.6 * on })
      const old = ramp(t, 5.8, 6.4) * (1 - ramp(t, 10.3, 10.8)); show(kid, 1 - old, 0.6); kid.position.set(-0.6 + 0.09 * hold(t, 0.6, 1.1, 5, 5.6), 0.04, 0.2); kid.rotation.y = 1.9; kid.rotation.z = -0.15 * hold(t, 0.6, 1.1, 5, 5.6)
      show(man, old, 0.86); man.position.set(-0.78, 0.04, 0.62); man.rotation.y = 1.9; brush.rotation.x = -1.5 + 0.3 * Math.sin(t * 9) * hold(t, 6.4, 6.6, 8.6, 9); show(easel, old); const done = part(t, 6.6, 8.6); paint.scale.x = Math.max(0.01, done); paint.position.x = -0.21 * (1 - done)
      trees.forEach(({ g, arms }, i) => { const k = hold(t, 3.8 + i * 0.3, 4.4 + i * 0.3, 9.6, 10.4); g.rotation.y = lerp(0, [0.9, -0.9, 0.3][i], k); g.rotation.z = 0.08 * Math.sin(t * 3 + i) * k; arms.forEach((a, j) => (a.rotation.z = (j ? 1 : -1) * (0.5 * k + 0.25 * Math.sin(t * 5 + i) * k))) })
    },
    idle(t) { flames.forEach((f, i) => f.scale.set(1, 0.85 + 0.15 * Math.sin(t * 9 + i * 2), 1)) },
    focus: 0.0819, look: [0, 0.4, 0.05], photo: 8.6,
  })

  // ---------- Dale ----------
  const mill = stand(60.59, 5.82, 0.86); kit.area(mill, '#8cbf68', [[-1.2, -0.6], [1.2, -0.6], [1.3, 0.5], [0, 0.8], [-1.3, 0.5]], { h: 0.08, y: -0.04 }); kit.block(mill, '#f4f1ea', 1.15, 0.6, 0.5, 0, -0.2, { floors: 2, roof: '#a5452f', y: 0.03 }); kit.box(mill, '#c9c5ba', 0.12, 0.95, 0.12, 0.48, 0.03, -0.36); kit.sign(mill, 'DALE', 0.15, 0, 0.5, 0.075, { bg: '#1f3a66', ink: '#ffffff' })
  for (const s of [-1, 1]) { kit.box(mill, '#33405a', 0.05, 0.34, 0.3, s * 0.585, 0.04, -0.16) } const wheel = kit.live(mill, -0.86, 0.3, -0.42); kit.ring(wheel, '#7a5238', 0.24, 0.03); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; kit.box(wheel, '#7a5238', 0.12, 0.1, 0.13, Math.cos(a) * 0.24, Math.sin(a) * 0.24 - 0.05, 0); kit.rod(wheel, '#7a5238', [0, 0, 0], [Math.cos(a) * 0.23, Math.sin(a) * 0.23, 0], 0.014) } kit.box(mill, kit.lit('#d8f0f8'), 0.1, 0.5, 0.05, -1.06, 0.34, -0.42); kit.box(mill, '#8a6246', 0.45, 0.04, 0.13, -1.2, 0.84, -0.42)
  const ewe = sheep(kit, mill), bare = kit.live(mill), hum = kit.live(mill, 0, 0.62, -0.2), pro = doll(kit, mill, '#1f3a66', { hat: '#c8372d', trousers: '#22242e' }); yoke(kit, pro); kit.box(hum, '#a5452f', 0.3, 0.12, 0.3, 0, 0.0, 0)
  { kit.ball(bare, '#f2c9b8', 0.17, 0, 0.2, 0, 0.1, 0.09); kit.ball(bare, '#3a3238', 0.07, 0.22, 0.27, 0, 0.06, 0.05); kit.ball(bare, '#f3eee2', 0.05, 0.17, 0.32, 0); for (const x of [-0.1, 0.1]) for (const z of [-0.05, 0.05]) kit.box(bare, '#3a3238', 0.028, 0.12, 0.028, x, 0, z); const k = kit.ball(bare, '#c8372d', 0.15, 0, 0.21, 0, 0.115, 0.105); k.position.x = 0; for (let i = 0; i < 7; i++) kit.ball(bare, '#ffffff', 0.014, 0.02, 0.21 + 0.1 * Math.cos((i - 3) * 0.55), 0.105 * Math.sin((i - 3) * 0.55) * 1.02) }
  for (const s of [-1, 1]) { kit.box(pro, '#ffc93c', 0.045, 0.02, 0.62, s * 0.06, 0, 0.05); const p = limb(kit, pro, '#1f3a66', s); p.rotation.x = -0.7; kit.rod(p, '#c9ced4', [s * 0.02, -0.17, 0], [s * 0.05, -0.36, -0.12], 0.008) } const rings = [0, 1, 2, 3, 4].map((i) => { const r = kit.live(mill); kit.ring(r, ['#c8372d', '#33405a', '#e9b23b', '#2f7a5a', '#5f8fd0'][i], 0.085, 0.014); return r })
  secret('sweater', mill, {
    seconds: 10,
    cues: [[0.4, () => sound.glide(420, 340, { dur: 0.4, type: 'sawtooth', vol: 0.05 })], ...Array.from({ length: 12 }, (_, i): Cue => [2 + i * 0.18, () => sound.note(i % 3 ? 74 : 67, { voice: 'wood', dur: 0.05, vol: 0.12 })]), [4.3, () => sound.tune('72:.33 72:.33 72:.33 77:1', { bpm: 200, voice: 'brass', vol: 0.09 })], [5.3, () => sound.hiss({ from: 2400, to: 1100, dur: 0.6, vol: 0.12 })], [7, () => sound.glide(520, 430, { dur: 0.5, type: 'sawtooth', vol: 0.05 })]],
    play(t) {
      // In goes a sheep. Out comes the national team. The sheep gets one as well, that is only fair.
      const go = part(t, 0.2, 1.8), work = hold(t, 1.8, 2, 4, 4.3); show(ewe, t < 1.8 ? 1 : ramp(t, 9.3, 9.8)); ewe.position.set(t < 1.8 ? lerp(-0.98, -0.36, go) : -0.98, 0.04 + 0.03 * Math.abs(Math.sin(t * 9)) * (t < 1.8 && t > 0 ? 1 : 0), lerp(0.42, -0.14, t < 1.8 ? Math.min(1, go * 1.6) : 0)); ewe.rotation.y = t < 1.8 ? 0.8 * hold(go, 0, 0.15, 0.5, 0.7) : 0
      wheel.rotation.z = -t * 1.2; hum.position.set(0, 0.62 + 0.06 * Math.abs(Math.sin(t * 17)) * work, -0.2); hum.rotation.y = 0.08 * Math.sin(t * 23) * work
      const out = part(t, 4.2, 5.4), step = ramp(out, 0, 0.5), turn = ramp(out, 0.45, 1); show(pro, t > 4.2 ? 1 - ramp(t, 9, 9.5) : 0, 0.95); pro.position.set(0.3 + 0.62 * step - 0.44 * turn, 0.05 + 0.14 * hop(t, 5.9, 6.4) + 0.14 * hop(t, 7.8, 8.3), lerp(-0.12, 0.5, turn)); pro.rotation.y = lerp(1.57, -0.1, ramp(out, 0.4, 0.9))
      rings.forEach((r, i) => { show(r, hold(t, 5.5 + i * 0.1, 5.8 + i * 0.1, 8.8, 9.2)); r.position.set(0.45 + (i - 2) * 0.09, 0.82 - 0.08 * (i % 2) + 0.03 * Math.sin(t * 3 + i), 0.5) })
      const b = part(t, 6, 7.4), side = ramp(b, 0, 0.45), front = ramp(b, 0.4, 1); show(bare, t > 6 ? 1 - ramp(t, 9, 9.5) : 0); bare.position.set(-0.32 - 0.6 * side + 0.57 * front, 0.04 + 0.03 * Math.abs(Math.sin(t * 9)) * (b < 1 ? 1 : 0), lerp(-0.14, 0.5, front)); bare.rotation.y = -Math.PI + (Math.PI - 0.2) * ramp(b, 0.35, 0.85)
    },
    idle(t) { wheel.rotation.z = -t * 1.2 },
    focus: 0.078, look: [0, 0.36, 0.1], photo: 8,
  })

  // ---------- gold on Bømlo ----------
  const claim = stand(59.66, 5.14, 0.92), rock = ['#8d9290', '#7f868c', '#a3a096']; kit.area(claim, '#93b06a', [[-1.05, -0.4], [0, -0.75], [1.05, -0.4], [1.0, 0.5], [0, 0.75], [-1, 0.5]], { h: 0.08, y: -0.04 }); for (let i = 0; i < 10; i++) kit.ball(claim, rock[i % 3], 0.1 + 0.08 * dice(i, 1), -0.9 + 0.2 * i, 0.04, 0.5 * Math.sin(i * 2.3) - 0.1, 0.07)
  const HOLES: P2[] = [[-0.68, 0.05], [-0.3, -0.38], [0.02, 0.32], [0.3, -0.25], [0.68, 0.12], [-0.38, 0.45], [0.55, 0.5]], digs = HOLES.map(([x, z], i) => { const g = kit.live(claim, x, 0.03, z); kit.disk(g, '#3a332e', 0.14, 0.02); kit.ball(g, rock[i % 3], 0.09, 0.17, 0.02, 0.03, 0.06); return g }), diggers = HOLES.map((_, i) => { const d = doll(kit, claim, ['#8a5c3e', '#5a6a7a', '#7a4a3a', '#6b6a4a'][i % 4], { helmet: ['#c9a86a', '#5a4a3a'][i % 2], trousers: '#4a4038' }), a = limb(kit, d, '#8a5c3e', 1); kit.rod(a, '#a5835c', [0.02, -0.15, 0], [0.02, -0.17, 0.3], 0.014); kit.rod(a, '#6e757c', [0.02, -0.28, 0.27], [0.02, -0.04, 0.3], 0.016); return { d, a } })
  kit.rod(claim, '#6b4a35', [-0.86, 0, -0.42], [-0.72, 0.62, -0.42], 0.022); kit.rod(claim, '#6b4a35', [-0.56, 0, -0.42], [-0.72, 0.62, -0.42], 0.022); kit.rod(claim, '#6b4a35', [-0.72, 0, -0.66], [-0.72, 0.62, -0.42], 0.022)
  const boy = doll(kit, claim, '#c8553d', { hair: '#e0b04a', trousers: '#5a4a3a' }), grip = limb(kit, boy, '#c8553d', 1), lump = kit.live(claim); kit.ball(lump, '#f6c53a', 0.09, 0, 0, 0, 0.075, 0.075); kit.ball(lump, '#ffe27a', 0.05, 0.05, 0.03, 0.03); kit.halo(lump, '#ffd24a', 0.55, 0, 0, 0, { always: true, strength: 0.5 }); const pay = Array.from({ length: 8 }, (_, i) => { const c = kit.live(claim); kit.disk(c, '#d9dde1', 0.045, 0.02, 0, -0.01, 0, 0.045, 14); return c })
  secret('gold', claim, {
    seconds: 10.5,
    cues: [[0.5, () => sound.tune('84:.25 88:.25 91:.5', { bpm: 260, voice: 'glass', vol: 0.12 })], ...Array.from({ length: 8 }, (_, i): Cue => [2 + i * 0.13, () => sound.note(79 + i, { voice: 'glass', dur: 0.1, vol: 0.08 })]), ...Array.from({ length: 16 }, (_, i): Cue => [3.7 + i * 0.24, () => sound.note(i % 2 ? 90 : 86, { voice: 'wood', dur: 0.05, vol: 0.1 })]), [7.8, () => sound.tune('60:.5 58:.5 55:1', { bpm: 170, voice: 'brass', vol: 0.07 })], [9.1, () => sound.tune('84:.25 91:.5', { bpm: 260, voice: 'glass', vol: 0.1 })]],
    play(t) {
      // One boy, one lump, eight coins. Then everybody. Then nobody.
      const found = hold(t, 0.3, 0.8, 1.7, 2); lump.visible = t < 2.1 || t > 9.6; lump.position.set(0.02, lerp(0.06, 0.62, found), lerp(0.5, 0.52, found)); lump.scale.setScalar(t > 9.6 ? Math.max(0.01, ramp(t, 9.6, 10.2)) : Math.max(0.01, 1 - ramp(t, 1.8, 2.1))); boy.position.set(-0.06, 0.04 + 0.08 * Math.abs(Math.sin(t * 8)) * (hold(t, 0.8, 0.9, 1.6, 1.7) + hold(t, 8.8, 8.9, 9.3, 9.4)), 0.56); boy.rotation.y = 0.2; grip.rotation.x = -0.4 - 2.3 * found - 1.2 * hold(t, 8.6, 8.9, 9.4, 9.8); boy.scale.setScalar(0.74)
      pay.forEach((c, i) => { const k = part(t, 2 + i * 0.13, 2.35 + i * 0.13); c.visible = k > 0 && t < 10; c.position.set(0.17, lerp(1, 0.055 + i * 0.022, k ** 2), 0.62); c.scale.setScalar(Math.max(0.01, 1 - ramp(t, 9.6, 10))) })
      digs.forEach((g, i) => show(g, hold(t, 3.3 + i * 0.25, 3.5 + i * 0.25, 9.4, 10)))
      diggers.forEach(({ d, a }, i) => { const s = 3.5 + i * 0.25, k = pop(part(t, s, s + 0.3)) * (1 - ramp(t, 7.4 + i * 0.12, 7.7 + i * 0.12)); d.visible = k > 0.02; d.position.set(HOLES[i][0], 0.02 - 0.42 * (1 - k), HOLES[i][1]); d.scale.set(0.76, Math.max(0.01, 0.76 * Math.min(1, k + 0.1)), 0.76); d.rotation.y = i * 1.3 + t * 0.2; a.rotation.x = -1.7 + 0.9 * Math.sin(t * 11 + i * 1.7) })
    },
    focus: 0.078, look: [0, 0.32, 0.12], photo: 5.8,
  })

  // ---------- the herd at Vingen ----------
  const slab = stand(61.715, 5.4, 0.85), face_ = kit.group(slab, 0, 0.32, 0.05); kit.area(slab, '#7fa85a', [[-1.05, -0.4], [0, -0.7], [1.05, -0.4], [0.95, 0.55], [0, 0.72], [-0.95, 0.55]], { h: 0.07, y: -0.03 }); face_.rotation.x = -0.95; const slabs = kit.area(face_, '#8d9396', [[-0.9, -0.42], [-0.2, -0.52], [0.8, -0.4], [0.95, 0.25], [0.3, 0.5], [-0.7, 0.42]], { h: 0.16, y: -0.12 }); slabs.rotation.x = Math.PI / 2; slabs.position.set(0, 0, -0.1); for (const [x, z, r] of [[-0.75, 0.4, 0.16], [0.8, 0.36, 0.2], [0.55, -0.35, 0.3], [-0.5, -0.38, 0.32]]) kit.ball(slab, '#7f868c', r, x, 0.03, z, r * 0.6)
  const carve = (g: T.Object3D, c: T.Material | string, horns: boolean) => { const l = (a: [number, number], b: [number, number], r = 0.011) => kit.rod(g, c, [a[0], a[1], 0], [b[0], b[1], 0], r); l([-0.12, 0.0], [0.1, 0.02]); l([-0.12, 0], [-0.1, -0.09]); l([-0.1, -0.09], [0.09, -0.07]); l([0.09, -0.07], [0.1, 0.02]); l([0.1, 0.02], [0.17, 0.11]); l([0.17, 0.11], [0.23, 0.08]); l([-0.03, 0.01], [-0.01, -0.08], 0.008); l([0.04, 0.02], [0.05, -0.07], 0.008); if (horns) { l([0.16, 0.11], [0.1, 0.2], 0.008); l([0.13, 0.155], [0.17, 0.21], 0.008); l([0.16, 0.11], [0.2, 0.19], 0.008) } return [-0.1, -0.05, 0.05, 0.09].map((x, i) => { const leg = kit.live(g, x, -0.08, 0); kit.rod(leg, c, [0, 0, 0], [i % 2 ? 0.015 : -0.015, -0.1, 0], 0.009); return leg }) }
  const glow = kit.lit('#ffd98a'), herd = [[-0.58, 0.2], [-0.12, 0.26], [0.36, 0.2], [-0.4, -0.14], [0.1, -0.1], [0.58, -0.12]].map(([x, y], i) => { const plain = kit.live(face_, x, y, 0.055), bright = kit.live(face_, x, y, 0.07); plain.scale.setScalar(0.95); return { x, y, plain, bright, a: carve(plain, '#5b6166', i % 3 === 0), b: carve(bright, glow, i % 3 === 0) } })
  const stag = kit.live(slab); { const c = '#9a5f3a', d = '#5a3a28'; kit.ball(stag, c, 0.23, 0, 0.42, 0, 0.12, 0.1); kit.rod(stag, c, [0.17, 0.46, 0], [0.29, 0.68, 0], 0.055); kit.ball(stag, c, 0.1, 0.34, 0.71, 0, 0.05, 0.05); kit.ball(stag, '#241d2b', 0.02, 0.43, 0.71, 0); kit.ball(stag, '#f2e6d2', 0.05, -0.22, 0.44, 0); for (const x of [-0.14, 0.14]) for (const z of [-0.05, 0.05]) kit.rod(stag, d, [x, 0.36, z], [x, 0, z], 0.022); for (const s of [-1, 1]) { kit.tube(stag, '#e8dcc0', [[0.3, 0.75, s * 0.03], [0.24, 0.9, s * 0.13], [0.28, 1.05, s * 0.17]], 0.013); kit.rod(stag, '#e8dcc0', [0.26, 0.86, s * 0.11], [0.36, 0.93, s * 0.13], 0.011); kit.rod(stag, '#e8dcc0', [0.25, 0.95, s * 0.15], [0.35, 1.02, s * 0.18], 0.01) } }
  secret('deer', slab, {
    seconds: 9.5,
    cues: [[0.3, () => sound.tune('57:1 60:1 64:2', { bpm: 130, voice: 'glass', vol: 0.09 })], ...Array.from({ length: 14 }, (_, i): Cue => [2.2 + i * 0.27, () => sound.note(i % 4 === 0 ? 40 : 45, { voice: 'wood', dur: 0.09, vol: 0.15 })]), [6.6, () => sound.tune('69:.5 72:.5 76:1.5', { bpm: 150, voice: 'glass', vol: 0.1 })]],
    play(t) {
      // The low sun finds them, and for a moment they remember how to run. Somebody comes by to see the family portrait.
      const run = hold(t, 1.8, 2.8, 5.4, 6.3); herd.forEach(({ x, y, bright, plain, a, b }, i) => { const lit = hold(t, 0.4 + i * 0.18, 0.9 + i * 0.18, 7.6, 8.6), go = ramp(t, 2, 6.2), q = x + go * 1.55, w = ((q + 0.78) % 1.55) - 0.78; bright.visible = lit > 0.02; bright.scale.setScalar(Math.max(0.01, 0.95 * Math.min(1, lit * 1.4) * Math.min(1, (0.84 - Math.abs(w)) * 9))); bright.position.set(go > 0.999 ? x : w, y + 0.03 * Math.abs(Math.sin(t * 9 + i)) * run, 0.07); plain.visible = lit < 0.98; [a, b].forEach((l) => l.forEach((leg, j) => (leg.rotation.z = 0.8 * Math.sin(t * 13 + j * 1.6 + i) * run))) })
      const s = hold(t, 5.4, 5.9, 8.7, 9.2); show(stag, s, 0.95); stag.position.set(lerp(1.6, 1.14, ramp(t, 5.4, 6.8)), 0.02 + 0.03 * Math.abs(Math.sin(t * 8)) * (t < 6.8 ? 1 : 0), 0.6); stag.rotation.set(0, Math.PI - 0.35, -0.12 * hold(t, 7, 7.4, 8, 8.4))
    },
    focus: 0.0663, look: [0, 0.34, 0.2], photo: 7,
  })

  // ---------- Utvær ----------
  const skerry = stand(61.037, 4.51, 0.95); kit.area(skerry, '#8d9290', [[-1.15, 0.05], [-0.5, -0.65], [0.6, -0.6], [1.1, 0], [0.5, 0.5], [-0.6, 0.55]], { h: 0.15, y: -0.05 }); kit.area(skerry, '#a3a7a0', [[-0.85, 0], [-0.3, -0.45], [0.5, -0.4], [0.75, 0], [0.3, 0.25], [-0.5, 0.3]], { h: 0.14, y: 0.02 }); kit.ball(skerry, '#8cb468', 0.4, -0.5, 0.12, -0.15, 0.08, 0.22); lighthouse(kit, skerry, 0.62, 0.12, -0.22); kit.house(skerry, '#f4f1ea', 0.2, -0.32, { w: 0.24, d: 0.3, h: 0.2, y: 0.14, chimney: false, turn: 0.3 })
  const crew = kit.live(skerry), ax = [['#8c3a34', '#d9a94a'], ['#3f5f7a', '#8a4a24'], ['#5b7a4a', '#e8dcc0']].map(([c, beard], i) => { const d = doll(kit, crew, c, { helmet: '#8d949c', trousers: '#5a4a3a' }); kit.cone(d, beard, 0.06, 0.14, 0, 0.29, 0.07, 8).rotation.x = Math.PI - 0.2; const a = limb(kit, d, c, 1), b = limb(kit, d, c, -1), blade = kit.live(a, 0.02, -0.17, 0.02), big = [0.46, 0.4, 0.13][i]; kit.box(blade, '#dfe5ea', 0.035, 0.012, big, 0, 0, big / 2 + 0.03); kit.box(blade, '#e2b04a', 0.11, 0.02, 0.025, 0, 0, 0.03); d.position.set(-0.52 + i * 0.34, 0.15, 0.12); d.rotation.y = 0.15 * (1 - i); d.scale.setScalar(0.85); b.rotation.x = -1; return { d, a, b } })
  const fleet = kit.live(crew), long = longship(kit, fleet), later = longship(kit, fleet), loaf = kit.live(crew); kit.ball(loaf, '#b97a3e', 0.1, 0, 0, 0, 0.06, 0.065); later.scale.setScalar(0.7)
  secret('swords', skerry, {
    seconds: 10,
    cues: [...Array.from({ length: 9 }, (_, i): Cue => [0.6 + i * 0.4, () => { sound.hiss({ from: i % 3 === 2 ? 5200 : 3000, to: i % 3 === 2 ? 6500 : 5400, dur: 0.22, vol: i % 3 === 2 ? 0.06 : 0.14 }); if (i % 3 < 2) sparks.burst(skerry.localToWorld(V(-0.5 + (i % 3) * 0.34, 0.2, 0.42)), { n: 8, colors: ['#ffe08a', '#ff9a3e'], up: 0.9, speed: 0.6, size: 0.03, life: 0.5 }) }]), [4.5, () => sound.tune('48:.5 55:1.5', { bpm: 160, voice: 'brass', vol: 0.12 })], [6.3, () => { sound.tune('50:.5 50:.5 57:1', { bpm: 190, voice: 'brass', vol: 0.1 }) }], [8.3, () => sound.note(62, { voice: 'wood', dur: 0.1, vol: 0.12 })]],
    play(t) {
      // Two swords and a bread knife. Then off to conquer England. Lunch has priority for one of them.
      crew.visible = t > 0; const grind = hold(t, 0.4, 0.7, 4.2, 4.5), up = hold(t, 4.5, 4.9, 5.6, 6)
      ax.forEach(({ d, a, b }, i) => { const off = i === 2 ? 0 : ramp(t, 5.7, 6.5), s = hold(t, 0.05, 0.35, 9.3, 9.8); d.scale.setScalar(Math.max(0.01, 0.85 * s * (i === 2 ? 1 : 1 - ramp(t, 9, 9.4)))); d.rotation.x = 0.45 * grind; a.rotation.x = -1.35 * grind + 0.32 * grind * Math.sin(t * TAU * 0.83 * (i === 2 ? 2 : 1) + i * 2) - 2.6 * up * (i < 2 ? 1 : 0.4) - (i === 2 ? 0.9 : 0.4) * ramp(t, 6, 6.5); b.rotation.x = -1 * grind - 0.7 * (1 - grind)
        if (i < 2) { d.position.set(lerp(-0.52 + i * 0.34, long.position.x - 0.12 + i * 0.26, off), lerp(0.15, 0.08, off) + 0.5 * hop(off, 0, 1), lerp(0.12, long.position.z, off)); d.rotation.y = lerp(0.15 * (1 - i), -Math.PI / 2, off) } })
      const sail = ramp(t, 6.4, 9.2); long.position.set(-0.35 - 2.2 * sail, 0.02 + 0.02 * Math.sin(t * 3), 1.12 + 0.3 * sail); long.rotation.y = Math.PI + 0.12; later.position.set(-1.6 - 2.3 * sail, 0.02, 1.6 + 0.25 * sail); later.rotation.y = Math.PI + 0.12; long.scale.setScalar(Math.max(0.01, 0.95 * hold(t, 0.1, 0.5, 9, 9.5))); later.scale.setScalar(Math.max(0.01, 0.7 * hold(t, 3, 3.6, 8.8, 9.4)))
      long.sail.scale.y = later.sail.scale.y = 0.25 + 0.75 * ramp(t, 5.6, 6.8); show(loaf, hold(t, 6.4, 6.8, 9.3, 9.7)); loaf.position.set(0.18, 0.4 + 0.01 * Math.sin(t * 14), 0.32)
    },
    focus: 0.078, look: [-0.25, 0.32, 0.25], photo: 2.4,
  })

  // ---------- Telavåg ----------
  const home = stand(60.26, 4.96, 0.92); kit.area(home, '#8d9290', [[-1.2, -0.35], [0, -0.7], [1.15, -0.35], [1.0, 0.5], [0, 0.62], [-1.05, 0.5]], { h: 0.1, y: -0.05 }); kit.area(home, '#8cbf68', [[-1.0, -0.3], [0, -0.58], [0.95, -0.3], [0.8, 0.35], [0, 0.45], [-0.85, 0.35]], { h: 0.1 }); kit.box(home, '#a5835c', 0.5, 0.05, 0.16, 0.3, 0.05, 0.6)
  const HOMES: [number, number, string, number][] = [[-0.76, -0.02, '#f4efe2', 0.25], [-0.32, -0.36, '#c8553d', -0.05], [0.22, -0.33, '#f4efe2', 0.1], [0.74, -0.06, '#e6c36a', -0.25], [-0.18, 0.2, '#f4efe2', 0.05]], houses = HOMES.map(([x, z, c, r]) => { const g = kit.live(home, x, 0.09, z); g.rotation.y = r; kit.house(g, c, 0, 0, { w: 0.3, d: 0.36, h: 0.26, chimney: false }); return g }), frames = HOMES.map(([x, z, , r]) => { const g = kit.live(home, x, 0.09, z); g.rotation.y = r; for (const a of [-0.13, 0.13]) for (const b of [-0.16, 0.16]) kit.rod(g, '#d9b98a', [a, 0, b], [a, 0.26, b], 0.014); for (const b of [-0.16, 0.16]) { kit.rod(g, '#d9b98a', [-0.13, 0.26, b], [0.13, 0.26, b], 0.014); for (const s of [-1, 1]) kit.rod(g, '#d9b98a', [s * 0.13, 0.26, b], [0, 0.42, b], 0.014) } return g }), stones = HOMES.map(([x, z, , r]) => { const g = kit.live(home, x, 0.09, z); g.rotation.y = r; kit.box(g, '#6e757c', 0.32, 0.05, 0.38); kit.box(g, '#4c4f58', 0.26, 0.055, 0.32); return g }), lights = HOMES.map(([x, z]) => { const l = kit.live(home, x, 0.3, z + 0.23); const s = kit.lit('#ffd28a'); kit.box(l, s, 0.07, 0.07, 0.02); kit.halo(l, '#ffb85c', 0.55, 0, 0.03, 0.03, { always: true, strength: 0.5 }); return l })
  const smack = kit.boat(home, 0.45, 0.83, { len: 0.55, color: '#f4f1ea' }), folk = [['#4a5a6a', ''], ['#7a4a4a', 'x'], ['#c88a4a', '']].map(([c, s], i) => { const d = doll(kit, home, c, { skirt: s ? '#4a4a58' : undefined, hair: ['#6d4630', '#c99a4c', '#e0b04a'][i] }); return { d, a: limb(kit, d, c, 1) } }); kit.rod(folk[0].a, '#8a6246', [0.02, -0.16, 0], [0.02, -0.17, 0.16], 0.013); kit.box(folk[0].a, '#6e757c', 0.05, 0.08, 0.05, 0.02, -0.2, 0.16)
  secret('telavag', home, {
    seconds: 13, solo: true,
    cues: [[0.3, () => sound.tune('57:1 60:1 59:1 57:2', { bpm: 90, voice: 'glass', vol: 0.08 })], [3.4, () => sound.note(33, { voice: 'organ', dur: 3, vol: 0.06 })], ...Array.from({ length: 10 }, (_, i): Cue => [7.2 + i * 0.26, () => sound.note(i % 2 ? 67 : 64, { voice: 'wood', dur: 0.06, vol: 0.13 })]), [10.3, () => sound.tune('57:1 60:1 64:1 69:2', { bpm: 110, voice: 'glass', vol: 0.1 })]],
    play(t) {
      // The lights go out one by one, and it is quiet for a long time. Then somebody comes back with a hammer.
      HOMES.forEach((_, i) => { const off = 1.5 + i * 0.4, gone = ramp(t, 3.2 + i * 0.12, 4 + i * 0.12), start = 7.2 + i * 0.35, frame = ramp(t, start, start + 0.6), back = ramp(t, start + 0.9, start + 1.7), on = 10.2 + i * 0.25; const h = Math.max(1 - gone, back); houses[i].visible = h > 0.01; houses[i].scale.y = Math.max(0.01, h); frames[i].visible = frame > 0.01 && back < 0.99; frames[i].scale.y = Math.max(0.01, frame); show(stones[i], ramp(t, 3, 3.4) * (1 - ramp(t, 12, 12.6))); show(lights[i], t > 0 ? (t < off ? ramp(t, 0.1, 0.5) : t > on ? ramp(t, on, on + 0.2) * (1 - ramp(t, 12.3, 12.8)) : 0) : 0) })
      show(smack, Math.max(1 - ramp(t, 2.6, 3.4), ramp(t, 9.6, 10.6))); smack.position.y = 0.012 * Math.sin(t * 2)
      folk.forEach(({ d, a }, i) => { const k = ramp(t, 5.4 + i * 0.35, 6.8 + i * 0.35), s = hold(t, 5.3 + i * 0.35, 5.6 + i * 0.35, 12.2, 12.7); show(d, s, i === 2 ? 0.5 : 0.76); d.position.set(lerp(0.35, [0.18, 0.5, 0.36][i], k), 0.1, lerp(0.62, [0.33, 0.28, 0.42][i], k)); face(d, i === 0 ? -0.7 : -0.5, i === 0 ? -0.6 : -0.9); if (t > 10.4) d.rotation.y = 0.2 * (1 - i); a.rotation.x = i === 0 && t > 7 && t < 9.9 ? -1.5 + 0.9 * Math.sin(t * 12) : i === 2 && t > 10.4 ? -2.6 + 0.4 * Math.sin(t * 11) : -0.2 })
    },
    focus: 0.078, look: [0, 0.28, 0.1], photo: 11.6,
  })
}
