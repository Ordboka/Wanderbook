// The sights on the map of Vestland, and what happens there.
import { carries } from '@/core/voyage'
import * as T from 'three'
import type { P2, P3 } from '@/engine/kit'
import type { World3D } from '@/engine/world'
import { boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type place from './location'
import { cliff, gantry, hotel, kinn, platform, walker, witch } from './models'
import { doll, face, limb, ring, show } from './parts'
import * as ships from '../ships'

type Cue = [number, () => void]
type Id = keyof (typeof place)['secrets']
const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z)

export function sights({ kit, root, sound, sparks, act }: World3D<Id>, spot: (lat: number, lon: number) => T.Vector3, roads: T.Curve<T.Vector3>[], ground: (x: number, z: number) => number) {
  const stand = (x: number, y: number, z: number, size: number) => { const g = kit.live(root, x, y, z); g.scale.setScalar(size); return g }

  // ---------- Hornelen ----------
  const hAt = spot(61.856, 5.247), horn = stand(hAt.x, 0, hAt.z, 0.95), { wall, top } = cliff(kit, horn), king = doll(kit, horn, '#c8372d', { hair: '#e0b04a', trousers: '#33405a' }), arms = [-1, 1].map((s) => limb(kit, king, '#c8372d', s))
  kit.disk(king, '#f6c53a', 0.08, 0.05, 0, 0.5, -0.01, 0.09, 10); for (let i = 0; i < 6; i++) { const [x, z] = ring(i, 6, 0.082); kit.cone(king, '#f6c53a', 0.02, 0.06, x, 0.54, z - 0.01, 4) } const cape = kit.live(king, 0, 0.35, -0.08); kit.box(cape, '#8a1f2a', 0.2, 0.3, 0.02, 0, -0.3, -0.02)
  const hag = witch(kit, horn), cup = kit.live(horn), below = kit.live(horn), liner = ships.liner(kit, kit.live(below), 'hurtigruten', 1.5); kit.disk(cup, '#ffffff', 0.05, 0.08, 0, 0, 0, 0.06, 12); liner.scale.setScalar(0.8)
  const WAY: P2[] = [[0.15, 0.02], [-0.2, 0.28], [0.12, 0.5], [-0.12, 0.72], [0.05, 0.97]], TOPX = 0.05, eye = kit.live(horn), SEAT = V(TOPX, top(TOPX) - 0.03, -0.3)
  act('hornelen', horn, {
    seconds: 12,
    cues: [...Array.from({ length: 11 }, (_, i): Cue => [0.6 + i * 0.42, () => sound.note([48, 50, 52, 55, 57, 60][Math.floor(i / 2)] + (i % 2 ? 7 : 0), { voice: 'wood', dur: 0.08, vol: 0.14 })]), [3.1, () => sound.hiss({ from: 700, to: 300, dur: 0.5, vol: 0.12 })], [5.6, () => sound.tune('60:.5 64:.5 67:.5 72:1.5', { bpm: 210, voice: 'brass', vol: 0.1 })], [6.6, () => sound.glide(500, 1150, { dur: 1.2, vol: 0.06 })], [8.4, () => sound.tune('76:.5 73:.5', { bpm: 200, voice: 'glass', vol: 0.1 })], [9.6, () => sound.note(41, { voice: 'brass', dur: 1.1, vol: 0.1 })]],
    play(t) {
      // The king proves that he can. At the top somebody drops in who does this twice a year, and shares her coffee.
      const slip = hop(t, 3, 3.6), k = Math.max(0, part(t, 0.5, 5.2) - 0.035 * slip) * 4, i = Math.min(3, Math.floor(k)), u = lerp(WAY[i][0], WAY[i + 1][0], k - i), v = lerp(WAY[i][1], WAY[i + 1][1], k - i), up = ramp(t, 5.2, 5.6), p = wall(u, v), here = hold(t, 0.1, 0.5, 11.2, 11.7), away = t > 0
      king.visible = away; king.scale.setScalar(Math.max(0.01, 0.92 * here)); king.position.set(...p); king.position.z += 0.06; king.position.lerp(SEAT, up); king.position.y += 0.18 * hop(t, 5.15, 5.6) + (t > 5.6 && t < 6.7 ? 0.09 * Math.abs(Math.sin(t * 9)) : 0); king.rotation.set(0, Math.PI * (1 - up) + 0.9 * hold(t, 7.2, 7.6, 11, 11.4), 0.12 * Math.sin(t * 7.5) * (1 - up))
      arms.forEach((a, j) => (a.rotation.x = t < 5.2 ? -2.6 + 0.45 * Math.sin(t * 7.5 + j * Math.PI) : -2.9 * hold(t, 5.4, 5.7, 6.6, 7) - (j ? 1.5 : 0) * hold(t, 8.2, 8.5, 10.8, 11.2))); cape.rotation.x = 0.25 + 0.15 * Math.sin(t * 5)
      eye.position.set(0, lerp(1.35, SEAT.y - 0.1, ramp(t, 2.5, 5.5) * (1 - ramp(t, 11, 11.9))), 0)
      const come = ramp(t, 6.4, 7.8), go = ramp(t, 10.2, 11.7); hag.visible = t > 6.4 && t < 11.75; hag.position.set(lerp(3.2, TOPX + 0.52, come) - 3.4 * go, SEAT.y + 0.12 + 1.1 * (1 - come) + 1.1 * go + 0.03 * Math.sin(t * 3), -0.25 - 0.5 * go); hag.rotation.set(0, Math.PI, 0.25 * (hop(t, 6.4, 7.6) - hop(t, 10.2, 11.7))); hag.scale.setScalar(0.92); hag.who.rotation.y = Math.PI / 2 - 0.5 * hold(t, 7.7, 8, 10, 10.3)
      show(cup, hold(t, 7.9, 8.1, 10.9, 11.2)); cup.position.set(lerp(TOPX + 0.4, TOPX + 0.19, ramp(t, 8.1, 8.6)), SEAT.y + 0.27, -0.12)
      const s = part(t, 0, 12); liner.position.set(lerp(-1.45, 1.25, s), 0.01 * Math.sin(t * 2), 0.85); show(liner, hold(t, 0.1, 0.8, 11.2, 11.9), 0.8)
    },
    focus: 0.0975, look: eye, photo: 9,
  })

  // ---------- Kinn ----------
  const kAt = spot(61.48, 4.69), isle = stand(kAt.x, 0, kAt.z, 0.9); kinn(kit, isle)
  const cast = [['#c8372d', '#f6c53a'], ['#5a4a3a', ''], ['#2f7a9a', 'x']].map(([c, s], i) => { const d = doll(kit, isle, c, { skirt: i ? c : undefined, hair: ['#6d4630', '#8a8a8e', '#e0b04a'][i] }); if (i === 0) kit.disk(d, s, 0.075, 0.07, 0, 0.49, -0.01, 0.09, 8); return { d, a: limb(kit, d, c, 1), b: limb(kit, d, c, -1) } })
  const crowd = Array.from({ length: 9 }, (_, i) => doll(kit, isle, ['#ffc928', '#2f8fd0', '#e2453a', '#5b9a5a', '#f4f1ea', '#c76ab0'][i % 6], { hat: i % 3 === 0 ? ['#c8372d', '#33405a', '#ffd24a'][i / 3] : undefined, hair: ['#6d4630', '#2b2024', '#e0b04a'][i % 3] })), fleet = ['#f4f1ea', '#c8553d', '#2f6fa8'].map((c) => { const g = kit.live(isle); kit.boat(g, 0, 0, { len: 0.55, color: c }); return g })
  const ray = new T.MeshBasicMaterial({ color: '#fff0b8', transparent: true, opacity: 0.3, depthWrite: false, side: T.DoubleSide }), sun = kit.live(isle, 0, 1.15, -1.2), shaft = kit.live(sun); { const m = kit.mesh(shaft, new T.CylinderGeometry(0.06, 0.36, 2.1, 16, 1, true).translate(0, -1.05, 0), ray); m.rotation.x = -1.02 }
  act('kinn', isle, {
    seconds: 11.5,
    cues: [[0.3, () => sound.hiss({ from: 300, to: 700, dur: 2, vol: 0.12 })], [1, () => { for (let i = 0; i < 6; i++) sound.note(45, { voice: 'wood', dur: 0.05, vol: 0.1, delay: i * 0.22 }) }], [3.4, () => sound.note(67, { voice: 'bell', dur: 1.6, vol: 0.11 })], [4.4, () => sound.tune('57:1 60:1 64:1 62:.5 60:.5 64:2', { bpm: 116, voice: 'organ', vol: 0.09 })], [4.4, () => sound.tune('45:3 41:1.5 45:2', { bpm: 116, voice: 'organ', vol: 0.06 })], [8.1, () => sound.tune('69:.5 72:.5 76:1.5', { bpm: 170, voice: 'glass', vol: 0.1 })], ...Array.from({ length: 9 }, (_, i): Cue => [8.9 + i * 0.13, () => sound.hiss({ from: 2200, to: 1500, dur: 0.06, vol: 0.12 })])],
    play(t) {
      // The boats empty on to the grass, a bell, a love story, and the sun knows its cue.
      const on = t > 0
      fleet.forEach((g, i) => { const k = ramp(t, 0.1 + i * 0.35, 2 + i * 0.35), x = 0.05 + i * 0.52; show(g, on ? hold(t, 0, 0.4, 10.6, 11.2) : 0); g.position.set(lerp(x + 2.4, x, k), 0.012 * Math.sin(t * 3 + i), lerp(2.2, 1.22 - 0.1 * i, k)); g.rotation.y = Math.PI - 0.5 * k })
      crowd.forEach((d, i) => { const s = 1.9 + i * 0.16, k = part(t, s, s + 1.1), row = Math.floor(i / 3), x = 0.42 + (i % 3) * 0.24 + 0.1 * row, z = 0.24 + row * 0.2; show(d, hold(t, s, s + 0.2, 10.3, 10.9), 0.62); d.position.set(lerp(0.4 + (i % 3) * 0.4, x, k), 0.1 + 0.05 * Math.abs(Math.sin(t * 10 + i)) * (k < 1 || t > 8.9 ? 1 : 0), lerp(0.95, z, k)); face(d, k < 1 ? -0.1 : 0.12 - x, k < 1 ? -1 : 0.5 - z) })
      cast.forEach(({ d, a, b }, i) => { const s = 3.5 + i * 0.25; show(d, hold(t, s, s + 0.3, 10.4, 11), 0.72); const love = ramp(t, 6.2, 7.6); d.position.set([0.12, -0.02, 0.1][i] + (i === 0 ? -0.02 : i === 2 ? 0.02 : -0.2) * love, 0.1, [0.62, 0.35, 0.18][i] + (i === 0 ? -0.13 : i === 2 ? 0.13 : 0) * love); if (i === 1) face(d, 1, 0.2); else d.rotation.y = lerp(1.4, i ? 0.2 : Math.PI - 0.2, love) + 1.3 * ramp(t, 8.8, 9.2) * (i ? 1 : -1); a.rotation.x = -1.3 * hold(t, 4.4 + i * 0.6, 4.8 + i * 0.6, 7.8, 8.6) - 0.4 * Math.sin(t * 3 + i) - (i === 1 ? 1.4 : 0.6) * love; b.rotation.x = -0.6 * Math.max(0, Math.sin(t * 2.3 + i)) - 0.8 * love; d.rotation.x = 0.45 * hold(t, 9, 9.3, 9.8, 10.1) })
      const sunny = hold(t, 7.4, 8.4, 10.2, 11); shaft.visible = sunny > 0.01; ray.opacity = 0.42 * sunny
    },
    focus: 0.0936, look: [0.05, 0.55, 0.1], photo: 8.7,
  })

  // ---------- Gulating ----------
  const gAt = spot(60.97, 5.12), thing = stand(gAt.x, gAt.y, gAt.z, 0.9); kit.area(thing, '#9acb6c', [[-1.2, -0.1], [-0.6, -0.8], [0.6, -0.85], [1.25, -0.1], [1.0, 0.8], [-0.9, 0.85]], { h: 0.06, y: -0.02 })
  const POLES = 12, bend = (i: number): P3 => { const a = Math.PI * (1.12 + (i / POLES) * -1.24) + Math.PI / 2 + Math.PI / 2; return [Math.cos(a) * 0.95, 0, -0.08 + Math.sin(a) * 0.62] }
  for (let i = 0; i <= POLES; i++) { const [x, , z] = bend(i); kit.rod(thing, '#a5835c', [x, 0, z], [x, 0.26, z], 0.017); if (i) { const [u, , w] = bend(i - 1); kit.rod(thing, '#efe6cf', [u, 0.22, w], [x, 0.22, z], 0.01) } }
  kit.ball(thing, '#8d9290', 0.2, 0, 0.05, -0.38, 0.17); kit.ball(thing, '#a3a7a0', 0.15, 0.1, 0.03, -0.3, 0.09); const speaker = doll(kit, thing, '#2f5f9a', { hair: '#c9c5b8', trousers: '#5a4a3a' }), point = limb(kit, speaker, '#2f5f9a', 1); kit.cone(speaker, '#d8d4c8', 0.06, 0.2, 0, 0.25, 0.07, 8).rotation.x = Math.PI - 0.15; speaker.position.set(0, 0.2, -0.4)
  const farmers = Array.from({ length: 11 }, (_, i) => { const a = Math.PI * (1.06 + (i / 10) * 0.88), d = doll(kit, thing, ['#8c3a34', '#5b7a4a', '#8a6a4c', '#3f5f7a', '#b98a3e'][i % 5], { hair: ['#d9a94a', '#8a4a24', '#6d4630', '#c9c5b8'][i % 4], trousers: '#5a4a3a' }), h = limb(kit, d, '#8a6a4c', 1); d.position.set(Math.cos(a) * 0.76 * (i === 5 ? 0 : 1), 0.03, 0.02 + Math.sin(a) * 0.44); if (i === 5) d.position.set(0.3, 0.03, -0.5); d.scale.setScalar(0.72); face(d, -d.position.x, 0.6 - d.position.z); return { d, h, y: d.rotation.y } }), knife = kit.live(point, 0.02, -0.18, 0); kit.box(knife, '#6b4a35', 0.03, 0.03, 0.1, 0, -0.015, 0.03); kit.box(knife, '#dfe5ea', 0.012, 0.07, 0.24, 0, -0.045, 0.2)
  const halves = [-1, 1].map((s) => { const g = kit.live(thing); // a whale in two halves that fit
    if (s < 0) { kit.mesh(g, new T.SphereGeometry(0.17, 14, 10, 0, Math.PI).rotateY(-Math.PI / 2), '#3f5870').scale.set(1.7, 0.85, 1); kit.box(g, '#dfe6ea', 0.2, 0.05, 0.2, -0.12, -0.13, 0); for (const z of [-1, 1]) kit.ball(g, '#ffffff', 0.022, -0.2, 0.0, z * 0.12) } else { kit.mesh(g, new T.SphereGeometry(0.17, 14, 10, 0, Math.PI).rotateY(Math.PI / 2), '#3f5870').scale.set(2.2, 0.85, 1); for (const z of [-1, 1]) { const f = kit.ball(g, '#3f5870', 0.12, 0.42, 0.09, z * 0.07, 0.02, 0.06); f.rotation.set(0, -z * 0.6, 0.6) } }
    kit.disk(g, '#f2b9a8', 0.165, 0.01, 0, 0, 0, 0.165, 18).geometry.rotateZ(Math.PI / 2).scale(1, 0.85, 1); return g })
  const rivals = [['#c8553d', '#d9a94a'], ['#e6c36a', '#8a4a24']].map(([c, h]) => { const d = doll(kit, thing, c, { hair: h, trousers: '#5a4a3a' }), a = [-1, 1].map((s) => limb(kit, d, c, s)); d.scale.setScalar(0.86); return { d, a } })
  act('gulating', thing, {
    seconds: 11,
    cues: [[0.3, () => sound.tune('50:.5 57:1', { bpm: 150, voice: 'brass', vol: 0.1 })], ...[1.2, 1.9, 2.6, 3.3].map((s, i): Cue => [s, () => sound.glide(i % 2 ? 210 : 260, i % 2 ? 160 : 200, { dur: 0.4, type: 'sawtooth', vol: 0.05 })]), [4.6, () => sound.note(43, { voice: 'wood', dur: 0.2, vol: 0.25 })], [5.5, () => { for (const [n, d] of [[50, 0], [54, 0.05], [57, 0.1]]) sound.note(n, { voice: 'organ', dur: 0.7, vol: 0.06, delay: d }) }], [7.25, () => sound.hiss({ from: 3500, to: 1500, dur: 0.25, vol: 0.18 })], [7.9, () => sound.tune('62:.5 66:.5 69:1.5', { bpm: 190, voice: 'wood', vol: 0.16 })]],
    play(t) {
      // “My whale.” “My whale.” The assembly has a think, and the law comes down from its stone with a knife.
      const pull = hold(t, 1, 1.3, 3.9, 4.3), tug = 0.12 * Math.sin((t - 1) * 4.4) * pull, cut = ramp(t, 7.35, 7.9), end = t > 10.2 ? ramp(t, 10.2, 10.8) : 0, off = cut * (1 - end), vote = hold(t, 5.2, 5.6, 6.5, 6.9)
      halves.forEach((g, i) => { g.position.set((i ? 0.42 : -0.32) * off * 0.6 + tug - 0.05, 0.18, 0.62); g.rotation.z = 0 })
      rivals.forEach(({ d, a }, i) => { const s = i ? 1 : -1; d.position.set(s * (i ? 0.63 : 0.5) + (i ? 0.42 : -0.32) * off * 0.6 + tug - 0.05, 0.03 + (t > 8 && t < 9.4 ? 0.09 * Math.abs(Math.sin(t * 8 + i)) : 0), 0.62); d.rotation.set(0, lerp(-s * Math.PI / 2, 0, hold(t, 4.4, 4.8, 9.6, 10.4) * (1 - cut * 0.4)), 0); d.rotation.z = -s * 0.22 * pull * (0.6 + 0.4 * Math.sin((t - 1) * 4.4 * s)); a.forEach((l) => (l.rotation.x = -1.35 - 1.3 * hold(t, 7.9, 8.2, 9.2, 9.6))) })
      const down = ramp(t, 6.3, 6.95) * (1 - ramp(t, 9.5, 10.3)), walk = down > 0 && down < 1 ? 1 : 0; speaker.position.set(-0.05 * down, lerp(0.2, 0.03, ramp(down, 0, 0.4)) + 0.05 * hop(t, 4.4, 4.8) + 0.04 * walk * Math.abs(Math.sin(t * 11)), lerp(-0.4, 0.33, down)); speaker.rotation.y = t > 9.5 ? Math.PI * hold(t, 9.5, 9.7, 10.2, 10.4) : 0; show(knife, hold(t, 6.2, 6.4, 9.3, 9.6)); point.rotation.x = -2.9 * hold(t, 0.2, 0.6, 1.2, 1.6) - 2.9 * hold(t, 4.3, 4.6, 5.2, 5.6) - 2.6 * hold(t, 6.6, 6.95, 7.1, 7.3) - 0.9 * hold(t, 7.1, 7.3, 7.9, 8.3)
      farmers.forEach(({ d, h, y }, i) => { const yes = vote * (i === 7 ? hold(t, 5.9, 6.2, 9, 9) : 1); h.rotation.set(-2.95 * yes, 0, 0.35 * yes); h.scale.y = 1 + 0.7 * yes; d.rotation.y = y + 0.35 * Math.sin(t * 3 + i * 2) * hold(t, 4.5, 4.7, 5.1, 5.3); d.position.y = 0.03 + (t > 8 && t < 9.2 ? 0.05 * Math.abs(Math.sin(t * 9 + i * 2)) : 0) })
    },
    idle(t) { rivals.forEach(({ d }, i) => (d.rotation.z = (i ? -1 : 1) * 0.1 * Math.max(0, Math.sin(t * 1.3 + i)))) },
    focus: 0.0819, look: [0, 0.32, 0.12], photo: 5.9,
  })

  // ---------- the floating bridge ----------
  const bAt = spot(60.525, 5.26), sound2 = stand(bAt.x, 0, bAt.z, 1), HALF = 1.3, line = (u: number): P3 => [u * HALF, 0.15 + 0.33 * ramp(u, 0.35, 0.8), 0.02 + 0.42 * (1 - u * u)], deck = kit.live(sound2), N = 9
  const spans = Array.from({ length: N }, (_, i) => { const a = line((i / N) * 2 - 1), b = line(((i + 1) / N) * 2 - 1), g = kit.live(deck, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dz), m = kit.group(g); m.rotation.y = Math.atan2(-dz, dx); m.rotation.z = Math.atan2(dy, l); m.rotation.order = 'YXZ'; kit.box(m, '#5c6370', l + 0.03, 0.035, 0.17); kit.box(m, '#f7f4ec', l + 0.03, 0.03, 0.012, 0, 0.035, 0.085); kit.box(m, '#f7f4ec', l + 0.03, 0.03, 0.012, 0, 0.035, -0.085); kit.box(m, '#e8b83e', l * 0.5, 0.004, 0.012, 0, 0.036, 0)
    const f = i < 6; if (f) { const q = kit.group(g); q.rotation.y = Math.atan2(-dz, dx); kit.box(q, '#e9e5da', 0.13, 0.12, 0.34, 0, -0.17, 0); kit.box(q, '#c8553d', 0.135, 0.03, 0.35, 0, -0.13, 0) } else if (i !== 7) kit.box(g, '#d8d4c8', 0.055, 0.6, 0.12, i === 6 ? 0.08 : -0.02, -0.62, 0); return { g, home: g.position.clone() } })
  { const [x, y, z] = line(0.5); for (const s of [-1, 1]) kit.rod(deck, '#e9e5da', [x + 0.06, 0, z + s * 0.1], [x + 0.06, y + 0.62, z + s * 0.03], 0.024); for (let i = 1; i < 5; i++) for (const s of [-1, 1]) { const [a, b, c] = line(0.545 + s * i * 0.095); kit.rod(deck, '#f7f4ec', [x + 0.06, y + 0.6 - i * 0.05, z], [a, b + 0.03, c], 0.007) } }
  const barge = kit.live(sound2), crane = kit.live(barge), pier = kit.live(sound2), boss = doll(kit, barge, '#ff8a2e', { helmet: '#ffd24a' }), scratch = limb(kit, boss, '#ff8a2e', 1), bubbles = [0, 1, 2, 3, 4].map(() => { const b = kit.live(sound2); kit.ball(b, '#eaf7fb', 0.045); return b }), auto = [0, 1].map((i) => { const c = kit.car(sound2, i ? '#ffc93c' : '#e2453a', 0, 0, 0, 'plain'); return c })
  kit.box(barge, '#8a4c3a', 0.9, 0.1, 0.36, 0, -0.02, 0); kit.box(barge, '#c9a05a', 0.86, 0.015, 0.32, 0, 0.08, 0); kit.rod(crane, '#f2b632', [0.2, 0.08, 0], [-0.32, 1.25, 0.1], 0.03); kit.box(crane, '#f2b632', 0.16, 0.16, 0.16, 0.24, 0.08, 0); kit.disk(pier, '#d8d4c8', 0.1, 1.05, 0, 0, 0, 0.1, 14); kit.disk(pier, '#c8553d', 0.103, 0.06, 0, 0.9, 0, 0.103, 14); boss.position.set(-0.08, 0.1, 0.08); boss.scale.setScalar(0.62); auto.forEach((c) => c.scale.setScalar(0.62)); const cable = kit.live(sound2); kit.rod(cable, '#33394a', [0, 0, 0], [0, 1, 0], 0.008)
  // The cars come along the road on one side and go on along the road on the other.
  const road = (c: T.Curve<T.Vector3>) => c.getSpacedPoints(7).map((p) => V(p.x - bAt.x, Math.max(0, ground(p.x, p.z)) + 0.045, p.z - bAt.z)), lane = new T.CatmullRomCurve3([...road(roads[0]).slice(1).reverse(), ...Array.from({ length: 17 }, (_, i) => { const [x, y, z] = line(i / 8 - 1); return V(x, y + 0.035, z) }), ...road(roads[1]).slice(1)])
  const drive = (c: T.Object3D, k: number, back = false) => { const u = Math.min(1, Math.max(0, back ? 1 - k : k)), s = back ? -1 : 1, p = lane.getPointAt(u), d = lane.getTangentAt(u), l = Math.hypot(d.x, d.z); c.position.set(p.x - (s * d.z * 0.042) / l, p.y, p.z + (s * d.x * 0.042) / l); c.rotation.set(0, Math.atan2(-d.z * s, d.x * s), s * Math.atan2(d.y, l), 'YXZ'); show(c, k < 1 ? Math.min(1, k * 25, (1 - k) * 25) : 0, 0.62) }
  act('floating', sound2, {
    seconds: 12,
    cues: [[0.2, () => sound.glide(300, 120, { dur: 0.8, vol: 0.08 })], [2, () => sound.glide(420, 90, { dur: 2.2, vol: 0.09 })], ...[3.2, 3.6, 4, 4.5].map((s, i): Cue => [s, () => sound.glide(240 - i * 30, 420 - i * 40, { dur: 0.16, vol: 0.12 })]), [4.8, () => sound.tune('60:.5 58:1', { bpm: 170, voice: 'wood', vol: 0.15 })], ...Array.from({ length: N }, (_, i): Cue => [6.9 + i * 0.17, () => { sound.note(55 + [0, 2, 4, 7, 9, 12, 14, 16, 19][i], { voice: 'wood', dur: 0.12, vol: 0.16 }); if (i < 6) sparks.burst(sound2.localToWorld(V(spans[i].home.x, 0.05, spans[i].home.z + 0.15)), { n: 6, colors: ['#ffffff', '#a9ddec'], up: 0.7, speed: 0.5, size: 0.035, life: 0.5 }) }]), [9.4, () => sound.tune('70:.4 70:.4', { bpm: 240, voice: 'brass', vol: 0.09 })]],
    play(t) {
      // A pillar goes down, and down, and is gone. Somebody has a better idea, and it floats.
      const build = t > 0 && t < 11.99, gone = ramp(t, 0.2, 0.9)
      spans.forEach(({ g, home }, i) => { const k = pop(part(t, 6.4 + i * 0.17, 6.95 + i * 0.17)), out = build ? gone * (1 - Math.min(1, ramp(t, 6.3 + i * 0.17, 6.9 + i * 0.17))) : 0; g.position.set(home.x, home.y - 0.05 * boing(t, 6.95 + i * 0.17, 14, 5), home.z - 0.4 * out); g.visible = out < 0.97; g.scale.setScalar(Math.max(0.01, out > 0 ? (t < 3 ? 1 - gone : Math.min(1, k + 0.35)) : 1)) })
      deck.children.forEach((c) => { if (c instanceof T.Mesh) c.visible = !build || t < 0.5 || t > 8.3 })
      const on = hold(t, 0.7, 1.2, 5.8, 6.4), sink = part(t, 2, 4.4); show(barge, on); barge.position.set(0.3, 0.02 * Math.sin(t * 2.4) + 0.03 * boing(t, 4.5, 9, 2), -0.12); show(pier, on * (sink < 1 ? 1 : 0)); pier.position.set(-0.05, lerp(0.35, -1.12, sink ** 1.5), 0.02); show(cable, on * (t < 4.4 ? 1 : 0)); cable.position.set(-0.03, pier.position.y + 1.05, 0); cable.scale.y = Math.max(0.01, 1.25 - cable.position.y)
      boss.rotation.y = -0.6 + 0.3 * Math.sin(t * 2); boss.rotation.x = 0.35 * hold(t, 3.4, 3.8, 4.6, 5); scratch.rotation.x = -2.7 * hold(t, 4.6, 4.9, 5.7, 6.1) + 0.2 * Math.sin(t * 14) * hold(t, 4.6, 4.9, 5.7, 6.1)
      bubbles.forEach((b, i) => { const s = 3.9 + i * 0.2; show(b, hop(t, s, s + 0.7)); b.position.set(-0.05 + 0.1 * Math.sin(i * 3), 0.03, 0.08 + 0.05 * Math.cos(i * 2)) })
      auto.forEach((c, i) => { if (t === 0) c.visible = false; else drive(c, part(t, 8.5 + i * 0.3, 11.5 + i * 0.3), i === 1) })
    },
    idle(t) { auto.forEach((c, i) => drive(c, ((t * 0.075 + i * 0.5) % 1.25), i === 1)) },
    focus: 0.0936, look: [0, 0.35, 0.15], photo: 9.9,
  })

  // ---------- Stord ----------
  const sAt = spot(59.76, 5.47), yard = stand(sAt.x, 0, sAt.z, 0.95); for (const x of [-0.95, 0.95]) kit.box(yard, '#b9b3a6', 0.62, 0.22, 1.1, x, -0.1, 0); kit.box(yard, '#b9b3a6', 2.52, 0.22, 0.6, 0, -0.1, -0.8); const goliath = kit.group(yard, 0, 0.12, 0), trolley = gantry(kit, goliath)
  kit.block(yard, '#e9e5da', 0.8, 0.5, 0.44, 0.2, -0.86, { roof: '#2f78b8', y: 0.1, floors: 1 }); kit.block(yard, '#c8553d', 0.5, 0.36, 0.4, -0.75, -0.86, { roof: '#6a5a58', y: 0.1, floors: 1 }); for (const [x, z, c] of [[-1.1, 0.3, '#c8372d'], [-1.1, 0.12, '#2f78b8'], [1.12, 0.25, '#f2b632'], [1.12, 0.05, '#5b9a5a']] as const) kit.box(yard, c, 0.22, 0.12, 0.13, x, 0.12, z)
  const rig = platform(kit, yard), slings = kit.live(rig.rooms, 0, 0.4, 0), tugs = ['#c8372d', '#2f6fa8'].map((c) => { const g = kit.live(yard); kit.boat(g, 0, 0, { len: 0.42, color: c, cabin: '#f7f4ec' }); return g }), ropes = tugs.map(() => { const r = kit.live(yard); kit.rod(r, '#efe6cf', [0, 0, 0], [0, 0, 1], 0.008); return r }), hands = Array.from({ length: 6 }, (_, i) => { const d = doll(kit, yard, i % 2 ? '#ff8a2e' : '#2f6fa8', { helmet: ['#ffd24a', '#ffffff', '#ffd24a'][i % 3] }), a = limb(kit, d, i % 2 ? '#ff8a2e' : '#2f6fa8', 1); d.position.set(i < 3 ? -0.76 - i * 0.15 : 0.76 + (i - 3) * 0.15, 0.12, 0.44 - 0.09 * (i % 3)); d.scale.setScalar(0.6); return { d, a } })
  for (const x of [-0.1, 0.1]) kit.rod(slings, '#33394a', [x, 0, 0], [x, 0.4, 0], 0.009)
  const HANG = 0.36
  act('stord', yard, {
    seconds: 12,
    cues: [[0.3, () => sound.glide(110, 80, { dur: 1.8, type: 'sawtooth', vol: 0.05 })], [2.2, () => { sound.note(36, { voice: 'wood', dur: 0.4, vol: 0.32 }); sound.note(67, { voice: 'bell', dur: 0.8, vol: 0.08 }) }], [3, () => sound.hiss({ from: 500, to: 1500, dur: 0.4, vol: 0.15 })], [4.1, () => { for (const d of [0, 0.45]) sound.note(46 + d * 10, { voice: 'brass', dur: 0.35, vol: 0.09, delay: d }) }], [5.4, () => sound.tune('60:.5 64:.5 67:.5 72:1 67:.5 72:1.5', { bpm: 170, voice: 'brass', vol: 0.08 })], [9.8, () => sound.glide(700, 900, { dur: 0.3, vol: 0.06 })], [10.6, () => sound.tune('55:.5 60:.5', { bpm: 200, voice: 'wood', vol: 0.15 })]],
    play(t) {
      // The hotel lands on the factory. Then the whole town waves goodbye to the view. The next one is already on its way.
      const down = ramp(t, 0.4, 2.2), sail = ramp(t, 4.2, 9), fresh = t > 9.6 ? pop(part(t, 9.8, 10.6)) : 1; rig.rooms.position.y = 0.6 + (t < 9.6 ? HANG * (1 - down) : HANG); slings.visible = t < 2.5 || t > 9.6; trolley.position.x = -0.31
      const veer = -0.5 * ramp(sail, 0.15, 0.7); rig.position.set(t < 9.6 ? veer : 0, 0.015 * Math.sin(t * 1.6) - 0.05 * boing(t, 2.2, 9, 3), t < 9.6 ? 2.7 * sail : 0); rig.scale.setScalar(t < 9.6 ? Math.max(0.01, 1 - ramp(t, 8.8, 9.5)) : Math.max(0.01, fresh)); rig.flame.scale.setScalar(Math.max(0.01, t < 9.6 ? ramp(t, 2.7, 3.1) * (1 + 0.2 * Math.sin(t * 17)) : 0))
      tugs.forEach((g, i) => { const s = i ? 1 : -1, z = 1.05 + 2.7 * sail; show(g, hold(t, 2.8, 3.4, 8.7, 9.3)); g.position.set(s * 0.32 - 0.5 * ramp(sail, 0.05, 0.6), 0, z + 0.3 * (1 - ramp(t, 2.8, 3.8))); g.rotation.y = -Math.PI / 2 - s * 0.15; const r = ropes[i]; show(r, t > 3.8 && t < 8.8 ? 1 : 0); r.position.set(rig.position.x + s * 0.3, 0.14, rig.position.z + 0.33); r.rotation.y = Math.atan2(g.position.x - r.position.x, z - r.position.z); r.scale.z = Math.max(0.01, z - 0.2 - r.position.z) })
      hands.forEach(({ d, a }, i) => { a.rotation.x = -2.7 * hold(t, 4, 4.4, 8.8, 9.3) + 0.45 * Math.sin(t * 11 + i) * hold(t, 4, 4.4, 8.8, 9.3) - 1.4 * hold(t, 0.4, 0.7, 2, 2.3); d.position.y = 0.12 + (t > 2.2 && t < 3 ? 0.07 * Math.abs(Math.sin(t * 9 + i)) : 0) })
    },
    focus: 0.0975, look: [0, 0.65, 0.3], photo: 5.8,
  })

  // ---------- Finse ----------
  const fAt = spot(60.6, 7.5), camp = stand(fAt.x, fAt.y, fAt.z, 0.95), inn = kit.group(camp, 0, 0, -0.45); hotel(kit, inn)
  kit.sign(camp, 'FINSE 1222', 0.12, 0.92, 0.33, 0.1, { bg: '#1f3a66', ink: '#ffffff' }); for (const x of [0.68, 1.16]) kit.rod(camp, '#6e757c', [x, 0, 0.08], [x, 0.42, 0.08], 0.015); for (const [x, z, r] of [[-1.3, 0.3, 0.2], [1.5, -0.15, 0.16], [1.25, 1.05, 0.13], [-0.9, 0.95, 0.12]]) kit.ball(camp, '#ffffff', r, x, 0, z, r * 0.5)
  const DOOR = V(-0.35, 0.02, -0.12), hero = doll(kit, camp, '#e6d8b8', { hair: '#d9b25a', trousers: '#e6d8b8' }), wave = [-1, 1].map((s) => limb(kit, hero, '#e6d8b8', s)), film = kit.live(camp, -0.66, 0, 0.12), chief = doll(kit, camp, '#2f6fa8', { hat: '#c8372d' }), clap = limb(kit, chief, '#2f6fa8', 1), slate = kit.live(clap, 0.02, -0.2, 0.03), lid = kit.live(slate, -0.07, 0.1, 0), aide = doll(kit, camp, '#c8372d', { hair: '#2b2024' }), tea = kit.live(camp), beast = walker(kit, camp)
  kit.box(hero, '#33394a', 0.14, 0.035, 0.03, 0, 0.445, 0.075); kit.box(hero, '#c9b48a', 0.13, 0.1, 0.06, 0, 0.2, -0.1); for (const [x, z] of [[-0.1, 0.05], [0.1, 0.05], [0, -0.1]]) kit.rod(film, '#33394a', [x, 0, z], [0, 0.3, 0], 0.012); kit.box(film, '#22242e', 0.1, 0.11, 0.18, 0, 0.29, 0); kit.disk(film, '#33394a', 0.045, 0.07, 0, 0.345, 0.13).rotation.x = Math.PI / 2; for (const z of [-0.05, 0.07]) kit.disk(film, '#33394a', 0.055, 0.03, 0, 0.44, z).rotation.z = Math.PI / 2
  kit.box(slate, '#22242e', 0.15, 0.1, 0.012); kit.box(lid, '#f4f1ea', 0.15, 0.025, 0.014, 0.07, 0, 0); kit.disk(tea, '#c8372d', 0.04, 0.07, 0, 0, 0, 0.045, 12); kit.ball(tea, '#ffffff', 0.03, 0, 0.12, 0)
  const snow = Array.from({ length: 26 }, (_, i) => { const f = kit.live(camp); kit.ball(f, '#ffffff', 0.022 + 0.014 * dice(i, 4)); return f })
  carries(camp, 'bergen') // the train stops outside the hotel
  act('finse', camp, {
    seconds: 12,
    cues: [[0.2, () => sound.hiss({ from: 500, to: 1300, dur: 4, vol: 0.16 })], [1, () => sound.note(60, { voice: 'wood', dur: 0.06, vol: 0.3 })], [1.2, () => sound.tune('43:.5 43:.5 43:.5 48:1 55:1', { bpm: 200, voice: 'brass', vol: 0.09 })], ...Array.from({ length: 5 }, (_, i): Cue => [3 + i * 0.6, () => sound.note(33 + (i % 2) * 2, { voice: 'wood', dur: 0.2, vol: 0.24 })]), [4.2, () => sound.hiss({ from: 1500, to: 400, dur: 0.4, vol: 0.2 })], [6, () => { sound.glide(900, 200, { dur: 0.4, vol: 0.08 }); sound.note(29, { voice: 'wood', dur: 0.4, vol: 0.32 }); sparks.burst(camp.localToWorld(V(0.85, 0.15, 0.5)), { n: 26, colors: ['#ffffff', '#dfeaf2'], up: 1, speed: 0.9 }) }], [6.9, () => sound.note(72, { voice: 'wood', dur: 0.06, vol: 0.3 })], [9.2, () => sound.tune('72:.5 76:.5 79:1', { bpm: 200, voice: 'glass', vol: 0.1 })]],
    play(t) {
      // A lonely man in an endless snowstorm, on an unknown planet. “Cut!” There is tea.
      const out = part(t, 1.2, 4.1), back = part(t, 7.2, 8.7), fall = hold(t, 4.1, 4.45, 6.9, 7.3), run = (out > 0 && out < 1) || (back > 0 && back < 1); show(hero, hold(t, 0.8, 1.1, 11, 11.5), 0.86); hero.position.set(lerp(DOOR.x, 0.12, out) + (DOOR.x + 0.02 - 0.12) * back, 0.02 + 0.05 * Math.abs(Math.sin(t * 11)) * (run ? 1 : 0) + 0.05 * fall, lerp(DOOR.z, 1.12, out) + (0.14 - 1.12) * back); hero.rotation.set(1.35 * fall, t < 7 ? 0.35 + 0.25 * Math.sin(t * 3) * (1 - fall) : t < 8.7 ? Math.PI + 0.4 : 0.3, 0, 'YXZ'); wave.forEach((a, i) => (a.rotation.x = run ? 0.9 * Math.sin(t * 11 + i * Math.PI) : -2.5 * fall - (i && t > 8.8 ? 1.4 : 0)))
      const clapT = hop(t, 0.85, 1.1) + hop(t, 6.75, 7); show(chief, t > 0 ? hold(t, 0, 0.4, 11.2, 11.7) : 0, 0.8); chief.position.set(-0.93, 0.02, 0.22); chief.rotation.y = 0.75; clap.rotation.x = -1.5 - 1.0 * hold(t, 6.5, 6.7, 7.4, 7.8); slate.rotation.x = 1.4; lid.rotation.z = 0.5 * (1 - Math.min(1, clapT * 1.6)) * hold(t, 0.4, 0.6, 7.6, 8); chief.position.y = 0.02 + 0.1 * hop(t, 6.6, 7)
      show(aide, hold(t, 7.6, 8, 11, 11.5), 0.8); aide.position.set(-0.08, 0.02, 0.1); aide.rotation.y = -0.6; show(tea, hold(t, 7.7, 8, 10.9, 11.3)); tea.position.set(lerp(-0.12, -0.25, ramp(t, 8.8, 9.2)), 0.2 + 0.1 * hold(t, 9.3, 9.7, 10.2, 10.6), 0.27)
      const m = part(t, 2.4, 6), slip = hold(t, 5.9, 6.15, 10.4, 10.9); show(beast.g, hold(t, 2, 2.6, 10.8, 11.4), 0.95); beast.g.position.set(lerp(1.75, 0.95, m), 0.01, 0.52); beast.g.rotation.y = Math.PI + 0.35; beast.body.position.y = 0.62 - 0.5 * slip + 0.02 * Math.sin(t * 10) * (m > 0 && m < 1 ? 1 : 0); beast.body.rotation.z = -0.22 * slip; beast.head.rotation.z = -0.3 * slip + 0.25 * Math.sin(t * 5) * hold(t, 7, 7.4, 9, 9.6); beast.legs.forEach((l, i) => { l.rotation.z = 0.32 * Math.sin(t * 10.4 / 2 + (i === 1 || i === 2 ? Math.PI : 0)) * (m > 0 && m < 1 ? 1 : 0) + (i % 2 ? 1.15 : -1.15) * slip; l.position.y = 0.64 - 0.44 * slip })
      const gale = hold(t, 0.1, 0.8, 6.6, 7.4); snow.forEach((f, i) => { const k = (t * 0.85 + dice(i, 7)) % 1; f.visible = gale > 0.02; f.position.set(lerp(1.7, -1.6, k), 0.15 + 1.1 * dice(i, 2) - 0.25 * k + 0.06 * Math.sin(t * 5 + i), -0.2 + 1.7 * dice(i, 5)); f.scale.setScalar(Math.max(0.01, gale)) })
    },
    focus: 0.0819, look: [0, 0.35, 0.2], photo: 3.6,
  })
}
