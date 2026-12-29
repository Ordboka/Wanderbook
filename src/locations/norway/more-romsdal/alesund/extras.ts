// Four more stories: the marble church on Giske, the lighthouse at Alnes, the Kaiser's eagle in the town church, and the Swan Pharmacy.
import * as T from 'three'
import type { World3D } from '@/engine/world'
import { TAU, boing, hold, lerp, part, pop, ramp } from '@/engine/ease'
import * as mr from '../parts'
import { show } from '../parts'

type World = World3D<'eagle' | 'swan'>
type Cue = [number, () => void]
const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z)

// ---------- Giske: a church of marble, painted white ----------
export function giske({ kit, root, sound, sparks, act }: World, x: number, z: number, y: number) {
  const g = kit.live(root, x, y, z); g.rotation.y = 0.62
  const W = 0.62, D = 1.05, H = 0.5, UP = 0.5, N = 5, a = W / 2, slate = '#4b4f58', plaster = '#fbfaf5'
  const wall = (p: T.Object3D, c: string, i: number, grow: number) => kit.cut(p, c, [[-a - grow, 0], [a + grow, 0], [a + grow, H], [0, H + UP], [-a - grow, H]], D / N + (i === N - 1 || i === 0 ? grow : 0), 0, 0, (i + 0.5) * (D / N) - D / 2)
  // The nave in five slices, each once in raw marble and once in whitewash.
  const raw = Array.from({ length: N }, (_, i) => {
    const s = kit.live(g), at = (i + 0.5) * (D / N) - D / 2; wall(s, ['#e9b9ae', '#dcc7d6', '#f0cbb8'][i % 3], i, -0.006)
    for (const u of [-1, 1]) for (let k = 0; k < 3; k++) kit.box(s, ['#c98f8a', '#f7e6e0', '#b9a3bd'][(i + k) % 3], 0.02, 0.09, D / N - 0.05, u * a, 0.05 + k * 0.15, at)
    return s
  })
  for (let k = 0; k < 9; k++) kit.box(raw[N - 1], ['#c98f8a', '#f7e6e0', '#b9a3bd'][k % 3], 0.15, 0.09, 0.02, -0.2 + (k % 3) * 0.2, 0.05 + Math.floor(k / 3) * 0.15, D / 2 - 0.003)
  const white = Array.from({ length: N }, (_, i) => { const s = kit.live(g); wall(s, plaster, i, 0.012); return s })
  const whole = kit.live(g); kit.cut(whole, plaster, [[-a - 0.014, 0], [a + 0.014, 0], [a + 0.014, H], [0, H + UP], [-a - 0.014, H]], D + 0.026) // no seams once it is done
  const lid = kit.live(g), slope = Math.atan2(UP, a), len = Math.hypot(UP, a) + 0.1
  for (const s of [-1, 1]) kit.box(lid, slate, len, 0.05, D + 0.14, s * (a / 2 + 0.03), H + UP / 2 - 0.02, 0).rotation.z = -s * slope
  kit.box(lid, slate, 0.09, 0.05, D + 0.14, 0, H + UP - 0.005, 0)
  kit.box(lid, plaster, 0.2, 0.2, 0.2, 0, H + UP - 0.1, D / 2 - 0.16); kit.cone(lid, slate, 0.18, 0.34, 0, H + UP + 0.1, D / 2 - 0.16, 4).rotation.y = Math.PI / 4
  const trim = kit.live(g); for (const s of [-1, 1]) for (const u of [-0.26, 0.1]) { kit.box(trim, slate, 0.03, 0.25, 0.13, s * (a + 0.012), 0.17, u); kit.box(trim, kit.window, 0.04, 0.21, 0.09, s * (a + 0.012), 0.19, u) }
  kit.box(trim, '#b9a08f', 0.24, 0.3, 0.03, 0, 0, D / 2 + 0.012); kit.ball(trim, '#b9a08f', 0.12, 0, 0.3, D / 2 + 0.012, 0.12, 0.016); kit.box(trim, '#6b3f30', 0.16, 0.3, 0.05, 0, 0, D / 2 + 0.012)
  // The chancel is lower, and stands still.
  kit.house(g, plaster, 0, -0.78, { w: 0.46, d: 0.52, h: 0.38, pitch: 0.75, roof: slate, chimney: false, door: false })

  const ship = mr.rowboat(kit, g, '#8a5a3c', 1.05); kit.rod(ship, '#7a5a42', [0.05, 0.05, 0], [0.05, 0.95, 0], 0.018); kit.box(ship, '#e8dcc0', 0.02, 0.45, 0.6, 0.08, 0.42, 0); for (const s of [-0.2, 0, 0.2]) kit.box(ship, '#b5463a', 0.025, 0.45, 0.07, 0.08, 0.42, s)
  const blocks = Array.from({ length: N }, (_, i) => { const b = kit.live(g); kit.box(b, ['#e9b9ae', '#dcc7d6', '#f0cbb8'][i % 3], 0.24, 0.16, 0.2, 0, -0.08, 0); kit.box(b, '#fbeee8', 0.245, 0.02, 0.205, 0, 0.01, 0); return b })
  const mason = mr.doll(kit, g, '#5b6b8f', { hair: '#6d4630', hat: '#c9b48a' }), hands = [-1, 1].map((s) => mr.limb(kit, mason, '#5b6b8f', s))
  const painter = mr.doll(kit, g, '#f4f1ea', { hair: '#e0b04a', trousers: '#f4f1ea', hat: '#fbfaf5' }), brush = mr.limb(kit, painter, '#f4f1ea', 1); kit.rod(brush, '#8a6a4c', [0.02, -0.15, 0], [0.02, -0.4, 0], 0.014); kit.box(brush, '#ffffff', 0.12, 0.08, 0.05, 0.02, -0.46, 0)
  const pilgrim = mr.doll(kit, g, '#8a6a4c', { skirt: '#7a5c42', scarf: '#6b4f3a' }), sum = kit.live(g), tag = kit.sign(sum, '– 100 days', 0.26, 0, 0, 0, { bg: '#c8372d', ink: '#ffffff', font: '800 80px system-ui, sans-serif' }); tag.rotation.y = -0.62
  const world = (v: T.Vector3) => g.localToWorld(v), slice = (i: number) => (i + 0.5) * (D / N) - D / 2, side = a + 0.32
  // The paint goes on from the back to the front.
  const dab = (i: number) => 4.9 + i * 0.36
  act('giske', g, {
    seconds: 11,
    cues: [[0.2, () => sound.tune('57:1 60:.5 64:1', { bpm: 170, voice: 'bell', vol: 0.09 })], ...blocks.map((_, i): Cue => [1.75 + i * 0.36, () => { sound.note([60, 64, 67, 71, 74][i], { voice: 'glass', vol: 0.14, dur: 0.4 }); sparks.burst(world(V(side, 0.5, slice(i))), { n: 7, colors: ['#ffffff', '#f0cbb8', '#dcc7d6'], up: 0.8, speed: 0.6 }) }]),
      [3.7, () => sound.tune('72:.5 76:.5 79:1', { bpm: 230, voice: 'brass', vol: 0.08 })], ...white.map((_, i): Cue => [dab(i), () => { sound.hiss({ from: 1500, to: 700, dur: 0.22, vol: 0.12 }); sparks.burst(world(V(-side, 0.4, slice(i))), { n: 7, colors: ['#ffffff'], up: 0.5, speed: 0.7 }) }]),
      [6.9, () => sound.glide(420, 170, { dur: 0.7, vol: 0.1 })], [8.5, () => { sound.glide(700, 1300, { dur: 0.14, vol: 0.12 }); sparks.burst(world(V(0.24, 0.6, D / 2 + 0.12)), { n: 10, colors: ['#e2453a', '#ff9aa8'], up: 1, speed: 0.5 }) }], [8.8, () => sound.tune('76:.5 79:.5 84:1', { bpm: 240, voice: 'bell', vol: 0.09 })]],
    play(t) {
      // Precious stone comes a long way over the sea. The builder is proud. Then the painter turns up.
      const on = t > 0.3 && t < 10.9, out = 1 - ramp(t, 10, 10.5)
      raw.forEach((s, i) => { const k = pop(part(t, 1.75 + i * 0.36, 2.1 + i * 0.36)); s.visible = on && t > 1.7 && t < 7 && k > 0.01; s.scale.set(1, Math.max(0.01, k), 1) })
      const done = !on || t > dab(N - 1) + 0.24; whole.visible = done
      white.forEach((s, i) => { const k = t < 0.8 ? 1 - ramp(t, 0.3, 0.75) : part(t, dab(i), dab(i) + 0.22); s.visible = k > 0.01 && !done; s.scale.set(1, Math.max(0.01, k), 1) })
      const roof = t < 0.7 ? 1 - ramp(t, 0.25, 0.6) : pop(part(t, 3.5, 3.85)); show(lid, roof); lid.position.y = t > 1 ? 0.5 * (1 - part(t, 3.5, 3.85)) : 0; trim.visible = done
      const sail = part(t, 0.5, 1.6), gone = part(t, 3.5, 4.8) ** 2; show(ship, hold(t, 0.4, 0.7, 4.4, 4.8)); ship.position.set(1.54 + 0.5 * gone, -0.13 + 0.02 * Math.sin(t * 3), lerp(2.1, 0.9, ramp(sail, 0, 1)) - 0.85 * gone); ship.rotation.y = lerp(1.57, 1.25, sail) - 0.2 * gone
      blocks.forEach((b, i) => { const s = 1.4 + i * 0.36, k = part(t, s, s + 0.36); b.visible = t > 0.5 && k < 1; const w = V(ship.position.x - 0.12 + 0.1 * (i % 3), 0.12 + 0.13 * Math.floor(i / 3), ship.position.z + 0.14 - 0.12 * (i % 3)); b.position.lerpVectors(w, V(0, 0.2, slice(i)), k); b.position.y += 0.9 * 4 * k * (1 - k); b.rotation.y = k * 3 })
      const shock = hold(t, 6.6, 6.9, 9.8, 10.2), proud = hold(t, 3.7, 3.9, 4.5, 4.7)
      show(mason, hold(t, 0.8, 1.1, 10, 10.4), 1.35); mason.position.set(0.95, 0.1 * proud * Math.abs(Math.sin(t * 10)), 0.82); mason.rotation.y = lerp(0.8, -0.9, ramp(t, 3.4, 3.7)) + 0.12 * shock * Math.sin(t * 9); mason.rotation.x = -0.1 * shock
      hands.forEach((h, i) => { h.rotation.x = -2.6 * proud - 2.75 * shock; h.rotation.z = (i ? -1 : 1) * 0.35 * shock })
      const go = part(t, 4.8, 6.7), pace = V(-side - 0.02, 0, lerp(-0.3, 0.5, go)), leave = ramp(t, 6.9, 8)
      show(painter, hold(t, 4.3, 4.6, 7.7, 8.1), 1.3); painter.position.set(pace.x + 0.15 * leave, 0.03 * Math.abs(Math.sin(t * 9)), pace.z + 0.55 * leave); painter.rotation.y = lerp(1.2, 0.2, ramp(t, 6.7, 7)); brush.rotation.x = t < 6.8 ? -1.7 + 0.8 * Math.sin(t * 16) : -0.3
      const come = part(t, 7.4, 8.3), kiss = hold(t, 8.3, 8.5, 8.8, 9); show(pilgrim, hold(t, 7.3, 7.6, 10, 10.4), 1.3); pilgrim.position.set(lerp(0.5, 0.24, come), 0.03 * Math.abs(Math.sin(t * 10)) * (come < 1 ? 1 : 0) + 0.14 * Math.abs(Math.sin(t * 9)) * hold(t, 9, 9.1, 9.8, 10), D / 2 + lerp(0.75, 0.2, come) - 0.05 * kiss); pilgrim.rotation.set(-0.2 * kiss, t < 9 ? Math.PI + 0.3 * (1 - come) : lerp(Math.PI, 0, ramp(t, 9, 9.2)), 0)
      show(sum, pop(part(t, 8.8, 9.1)) * out); sum.position.set(0.75, 1.2 + 0.12 * part(t, 8.8, 10), 0.75)
    },
    focus: 0.16, look: [0.35, 0.5, 0.25], walk: [[0, 4, 27, 1]],
  })
}

// ---------- Godøya: the lighthouse that was not allowed to shine ----------
export function alnes({ kit, root, sound, sparks, act }: World, x: number, z: number, y: number) {
  const g = kit.live(root, x, y, z), white = '#f7f5ee', red = '#c8372d', tower = kit.live(g), lamp = kit.live(tower, 0, 1.0, 0)
  kit.box(tower, '#a9a59b', 0.5, 0.06, 0.5)
  // Square and a little narrower at the top, white with two red bands.
  for (const [i, c] of [white, red, white, red, white].entries()) { const s = 0.42 - i * 0.022; kit.box(tower, c, s, 0.18, s, 0, 0.06 + i * 0.18, 0) }
  for (const h of [0.3, 0.66]) kit.box(tower, kit.window, 0.08, 0.1, 0.03, 0, h, 0.2)
  kit.box(tower, '#5a3a2c', 0.11, 0.17, 0.03, 0, 0.06, 0.21); kit.box(tower, white, 0.46, 0.035, 0.46, 0, 0.95, 0)
  kit.disk(lamp, kit.glow('#ffe08a', '#cfe4ea'), 0.13, 0.15, 0, 0, 0, 0.13, 12); kit.cone(lamp, red, 0.19, 0.17, 0, 0.15, 0, 12); kit.ball(lamp, '#e2b04a', 0.025, 0, 0.33, 0); kit.halo(lamp, '#ffe08a', 1.8, 0, 0.07, 0.14, { strength: 0.5 })
  const ray = new T.MeshBasicMaterial({ color: '#fff0b4', transparent: true, opacity: 0.5, depthWrite: false, side: T.DoubleSide }), beam = kit.live(g, 0, 1.08, 0)
  for (const s of [-1, 1]) { const c = kit.cone(beam, ray, 0.26, 1.7, 0, 0, 0, 14); c.geometry.translate(0, -1.7, 0); c.rotation.z = (s * Math.PI) / 2; c.castShadow = false }

  const hut = kit.live(g), flames: T.Object3D[] = []; kit.house(hut, '#a98a66', 0, 0, { w: 0.46, d: 0.42, h: 0.32, roof: '#5a4a42', chimney: false, trim: '#e9dfca' })
  const shelf = kit.box(hut, '#6b4a35', 0.42, 0.03, 0.1, 0, 0.36, 0.27); shelf.name = 'shelf'
  for (const i of [0, 1, 2]) { kit.disk(hut, '#fff6df', 0.026, 0.11, -0.13 + i * 0.13, 0.39, 0.27); const f = kit.live(hut, -0.13 + i * 0.13, 0.5, 0.27); kit.cone(f, kit.lit('#ffb53a'), 0.03, 0.09, 0, 0, 0, 7); flames.push(f) }
  const keeper = mr.doll(kit, g, '#26365c', { hair: '#e8e4dc', hat: '#1f2a48' }), arms = [-1, 1].map((s) => mr.limb(kit, keeper, '#26365c', s))
  const boat = mr.rowboat(kit, g, '#d8573c', 0.85), fisher = mr.doll(kit, boat, '#e9b23b', { hair: '#6d4630', hat: '#e9b23b' }), peer = mr.limb(kit, fisher, '#e9b23b', 1); fisher.position.set(0, 0.06, 0)
  const cake = kit.live(g); kit.disk(cake, '#ffffff', 0.2, 0.02, 0, 0, 0, 0.2, 18); for (const i of [0, 1, 2, 3]) kit.disk(cake, i % 2 ? '#e2705a' : '#fff6e4', 0.13 - i * 0.014, 0.075, 0, 0.02 + i * 0.075, 0, 0.12 - i * 0.014, 16)
  const wicks = [0, 1, 2].map((i) => { const u = Math.cos(i * 2.1) * 0.05, w = Math.sin(i * 2.1) * 0.05; kit.disk(cake, '#7fc3d8', 0.01, 0.07, u, 0.32, w); const f = kit.live(cake, u, 0.39, w); kit.cone(f, kit.lit('#ffb53a'), 0.018, 0.05, 0, 0, 0, 6); return f })
  const stops = new T.CatmullRomCurve3([V(-1.05, -0.17, 1.8), V(-1.1, -0.17, 1.4), V(-0.95, -0.17, 1.1), V(-0.68, -0.17, 0.92)])
  act('alnes', g, {
    seconds: 11,
    cues: [[0.3, () => sound.glide(500, 220, { dur: 0.5, vol: 0.08 })], ...[1.2, 1.55, 1.9].map((s, i): Cue => [s, () => { sound.note(72 + i * 2, { voice: 'glass', vol: 0.12, dur: 0.3 }); sound.hiss({ from: 2400, to: 1500, dur: 0.12, vol: 0.06 }) }]), [2.8, () => sound.tune('55:.5 54:.5 55:1', { bpm: 200, voice: 'wood', vol: 0.12 })],
      [4.3, () => { sound.note(38, { voice: 'wood', vol: 0.3, dur: 0.3 }); sparks.burst(g.localToWorld(V(-0.6, 0, 0.85)), { n: 16, colors: ['#ffffff', '#a9ddec'], up: 1.1 }) }], ...[5.4, 5.6, 5.8, 6].map((s, i): Cue => [s, () => sound.note(55 + i * 4, { voice: 'wood', vol: 0.14, dur: 0.12 })]), [6.3, () => { sound.note(48, { voice: 'brass', dur: 1, vol: 0.13 }); sound.note(55, { voice: 'brass', dur: 1, vol: 0.1 }) }],
      [8.3, () => sound.tune('67:.5 71:.5 74:.5 79:1', { bpm: 230, voice: 'bell', vol: 0.1 })]],
    play(t) {
      // Three candles on a shelf. A fisherman cannot find the harbour. A proper tower. And three candles again, on a cake.
      const tall = t < 1 ? 1 - ramp(t, 0.3, 0.8) : pop(part(t, 5.4, 6.1)), old = hold(t, 0.8, 1.1, 5, 5.35), out = 1 - ramp(t, 10.2, 10.7)
      tower.visible = tall > 0.01; tower.scale.set(1, Math.max(0.01, tall), 1); show(hut, old)
      flames.forEach((f, i) => { const k = part(t, 1.2 + i * 0.35, 1.4 + i * 0.35); show(f, k); f.scale.y *= 1 + 0.25 * Math.sin(t * 15 + i * 2) })
      const on = hold(t, 6.2, 6.5, 9.9, 10.3); beam.visible = on > 0.01; beam.scale.set(Math.max(0.01, on), 1, 1); beam.rotation.y = 0.5 + (t - 6.2) * 1.5; ray.opacity = 0.5 * on
      const k = t < 4.3 ? 0.66 * part(t, 1.6, 4.3) : lerp(0.66, 1, ramp(t, 6.5, 7.6)), p = stops.getPoint(k), bump = boing(t, 4.3, 16, 3)
      show(boat, hold(t, 1.4, 1.8, 10.2, 10.7)); boat.position.copy(p); boat.position.y += 0.06 + 0.015 * Math.sin(t * 3) + 0.06 * Math.max(0, bump); boat.rotation.set(0.25 * bump, 0.05 + 0.25 * Math.sin(t * 1.4) * (t < 4.3 ? 1 : 0), 0.3 * bump)
      const seek = hold(t, 2.2, 2.5, 4.1, 4.3), cross = hold(t, 4.7, 4.9, 5.4, 5.6), joy = hold(t, 6.6, 6.8, 9.8, 10.1)
      fisher.rotation.y = 1.2 * Math.sin(t * 2.2) * seek + 0.6 * (cross + joy); fisher.position.y = 0.06 + 0.07 * joy * Math.abs(Math.sin(t * 8)); fisher.scale.setScalar(1.05); peer.rotation.x = -2.3 * seek - (2.5 + 0.5 * Math.sin(t * 22)) * cross - 2.8 * joy
      const step = ramp(t, 7.3, 8.1); show(keeper, t < 6 ? hold(t, 1, 1.3, 4.9, 5.2) : hold(t, 7.1, 7.4, 10.2, 10.7), 1.3); keeper.position.set(t < 6 ? 0.42 : lerp(0.12, 0.34, step), 0.02 * Math.abs(Math.sin(t * 9)) * (step > 0 && step < 1 ? 1 : 0), t < 6 ? 0.36 : lerp(0.3, 0.6, step)); keeper.rotation.y = t < 6 ? -0.8 + 0.6 * ramp(t, 2.1, 2.4) : -0.15
      arms.forEach((m, i) => { m.rotation.x = t < 6 ? (i ? 0 : -1.7 * hold(t, 1.1, 1.3, 2, 2.3)) - 0.3 * hold(t, 4.4, 4.6, 5, 5.2) : -1.45 })
      show(cake, hold(t, 7.4, 7.8, 10.2, 10.7), 0.62); cake.position.set(keeper.position.x - 0.03, keeper.position.y + 0.33, keeper.position.z + 0.27); wicks.forEach((f, i) => show(f, part(t, 8.2 + i * 0.15, 8.4 + i * 0.15) * out))
    },
    focus: 0.14, look: [-0.3, 0.5, 0.45], walk: [[0, 0, 27, 1]],
  })
}

// ---------- the town church, and the eagle in its window ----------
export function church({ kit, root, sound, sparks, secret }: World, x: number, z: number, y: number) {
  const g = kit.live(root, x, y, z); g.rotation.y = 0.75; g.scale.setScalar(1.2)
  kit.house(g, '#b3aea6', 0, 0, { w: 0.74, d: 1.05, h: 0.55, pitch: 0.8, roof: '#4e5a63', chimney: false, trim: '#d8d5cb', door: false })
  kit.box(g, '#a5a19a', 0.42, 1.35, 0.42, 0.44, 0, -0.28); kit.cone(g, '#5f8f80', 0.36, 0.66, 0.44, 1.35, -0.28, 4).rotation.y = Math.PI / 4; kit.ball(g, '#e2b04a', 0.03, 0.44, 2.02, -0.28)
  for (const h of [0.45, 1]) { kit.box(g, kit.window, 0.13, 0.22, 0.44, 0.44, h, -0.28); kit.box(g, kit.window, 0.44, 0.22, 0.13, 0.44, h, -0.28) }
  const front = 0.53, arch = (w: number, h: number): [number, number][] => [[-w, 0], [w, 0], [w, h], ...Array.from({ length: 7 }, (_, i): [number, number] => [Math.cos((i / 6) * Math.PI) * w, h + Math.sin((i / 6) * Math.PI) * w])]
  kit.box(g, '#b3aea6', 0.7, 0.34, 0.03, 0, 0, front); kit.cut(g, '#d8d5cb', arch(0.13, 0.2), 0.05, 0, 0, front + 0.02); kit.cut(g, '#6b3f30', arch(0.09, 0.19), 0.06, 0, 0, front + 0.03)
  const pane = (px: number, w: number, h: number, base: string, bits: string[]) => { kit.cut(g, '#e6e1d4', arch(w + 0.025, h + 0.01), 0.04, px, 0.38, front + 0.02); kit.cut(g, kit.glow(base, base), arch(w, h), 0.05, px, 0.395, front + 0.025); bits.forEach((c, i) => kit.box(g, kit.glow(c, c), w * 1.7, 0.035, 0.012, px, 0.41 + i * (h / bits.length), front + 0.05)) }
  pane(-0.23, 0.085, 0.2, '#2f7fb0', ['#58bdec', '#e2453a']); pane(0, 0.1, 0.36, '#3b5fb0', ['#8a5aae']); pane(0.23, 0.085, 0.2, '#e8b83a', ['#d8862e'])
  // St Olav in the middle: a crown, a beard and an axe. The town's ship on one side of him, the eagle on the other.
  const king = kit.live(g, 0, 0.46, front + 0.065); kit.box(king, '#c8372d', 0.09, 0.15, 0.02); kit.ball(king, '#f0c09a', 0.035, 0, 0.18, 0, 0.035, 0.015); kit.ball(king, '#d9a04a', 0.03, 0, 0.155, 0.006, 0.03, 0.015); kit.box(king, '#f2c14a', 0.07, 0.03, 0.02, 0, 0.21, 0)
  const axe = kit.live(king, 0.055, 0.09, 0.012); kit.rod(axe, '#8a6a4c', [0, -0.08, 0], [0, 0.13, 0], 0.008); kit.cut(axe, '#dfe6ea', [[0, 0.06], [0.05, 0.04], [0.05, 0.13], [0, 0.11]], 0.012)
  kit.cut(g, '#fff6e4', [[-0.05, 0], [0.05, 0], [0.065, 0.03], [-0.065, 0.03]], 0.015, -0.23, 0.46, front + 0.055); kit.cut(g, '#fff6e4', [[-0.035, 0], [0.045, 0], [0, 0.08]], 0.015, -0.23, 0.5, front + 0.055)
  const home = V(0.23, 0.5, front + 0.075), eagle = kit.live(g), black = '#22212b', wings = [-1, 1].map((s) => { const w = kit.live(eagle, s * 0.02, 0.02, 0); kit.cut(w, black, [[0, 0.03], [s * 0.06, 0.07], [s * 0.085, 0.045], [s * 0.075, -0.03], [s * 0.05, -0.02], [s * 0.04, -0.05], [s * 0.02, -0.03], [0, -0.04]], 0.012); return w })
  kit.ball(eagle, black, 0.028, 0, 0, 0, 0.055, 0.02); kit.ball(eagle, black, 0.022, 0, 0.07, 0.004); kit.cone(eagle, '#f2a03a', 0.012, 0.035, 0, 0.07, 0.022, 5).rotation.x = Math.PI / 2; kit.cone(eagle, black, 0.035, 0.05, 0, -0.085, 0, 4); kit.ball(eagle, '#e2453a', 0.006, 0.01, 0.078, 0.022)
  const visitor = mr.doll(kit, g, '#5aa0d8', { hair: '#6d4630' }), grip = mr.limb(kit, visitor, '#5aa0d8', 1), waffle = kit.live(g); kit.disk(waffle, '#e2a84a', 0.075, 0.03, 0, 0, 0, 0.075, 8); kit.disk(waffle, '#c8372d', 0.035, 0.012, 0, 0.03, 0)
  // Out of the window, once round the tower, down for the waffle, and home.
  const loop = new T.CatmullRomCurve3([home, V(0.35, 0.75, 1.1), V(1.05, 1.35, 0.7), V(1.2, 1.9, -0.35), V(0.5, 2.25, -0.95), V(-0.35, 2, -0.3), V(-0.3, 1.45, 0.75), V(0.02, 0.62, 1.12)]), back = new T.CatmullRomCurve3([V(0.02, 0.62, 1.12), V(0.45, 1.15, 1.35), V(0.75, 1.1, 0.95), V(0.45, 0.72, 0.8), home])
  secret('eagle', g, {
    seconds: 10,
    cues: [[0.4, () => sound.glide(900, 1500, { dur: 0.25, vol: 0.1 })], [0.9, () => { sound.tune('84:.3 88:.3 91:.3', { bpm: 240, voice: 'glass', vol: 0.12 }); sparks.burst(g.localToWorld(home.clone()), { n: 16, colors: ['#e8b83a', '#58bdec', '#ffffff'], up: 0.8 }) }], ...[1.5, 2.1, 2.7, 3.3].map((s): Cue => [s, () => sound.hiss({ from: 500, to: 250, dur: 0.18, vol: 0.09 })]), [4.5, () => { sound.note(79, { voice: 'wood', vol: 0.2, dur: 0.1 }); sound.glide(1500, 800, { dur: 0.3, vol: 0.1 }) }],
      [5.6, () => sound.tune('48:.5 48:.5 43:1', { bpm: 220, voice: 'brass', vol: 0.12 })], [7.6, () => { sound.note(88, { voice: 'glass', vol: 0.16, dur: 0.5 }); sound.note(52, { voice: 'wood', vol: 0.18, dur: 0.1 }) }], [8.2, () => sound.tune('72:.5 76:.5 79:1', { bpm: 230, voice: 'bell', vol: 0.09 })]],
    play(t) {
      const k = part(t, 0.9, 4.6), r = part(t, 5.7, 7.6), air = t > 0.9 && t < 7.6, hover = t >= 4.6 && t < 5.7
      const p = r > 0 ? back.getPoint(r) : loop.getPoint(k), d = r > 0 ? back.getTangent(Math.min(0.999, r)) : loop.getTangent(Math.min(0.999, k)), size = 1 + 2.9 * (hold(t, 0.9, 1.6, 6.6, 7.6))
      eagle.position.copy(p); if (hover) eagle.position.y += 0.35 * ramp(t, 4.6, 5) + 0.04 * Math.sin(t * 8); if (r > 0) eagle.position.y += 0.35 * (1 - ramp(r, 0, 0.35))
      eagle.rotation.set(0, air && !hover && r < 0.9 ? Math.atan2(d.x, d.z) : 0, t < 0.9 ? 0.2 * Math.sin(t * 22) * hold(t, 0.2, 0.4, 0.8, 0.9) : 0); eagle.scale.setScalar(size); wings.forEach((w, i) => (w.rotation.y = air ? (i ? -1 : 1) * 0.75 * Math.sin(t * 13) : 0))
      show(visitor, hold(t, 1.4, 1.8, 9.3, 9.7), 1.1); visitor.position.set(-0.12, 0.12 * Math.abs(Math.sin(t * 9)) * hold(t, 4.6, 4.8, 6, 6.3), 1.12); visitor.rotation.y = lerp(0.2, Math.PI - 0.4, hold(t, 4.8, 5.1, 8.6, 9)); grip.rotation.x = -1.5 - 1.2 * hold(t, 4.6, 4.8, 6, 6.3)
      const mine = t > 4.5; show(waffle, t < 4.5 ? hold(t, 1.6, 1.9, 9, 9.1) : 1 - ramp(t, 7.9, 9.4), 1); if (mine) waffle.position.copy(eagle.position).add(V(0, -0.11 * size + 0.02, t > 7.6 ? 0.03 : 0.02)); else waffle.position.set(-0.01, 0.35, 1.34)
      const angry = hold(t, 5.5, 5.7, 7.4, 7.7); show(king, 1 + 0.75 * angry); king.position.z = front + 0.065 + 0.16 * angry; king.rotation.y = 0.35 * angry; axe.rotation.z = -0.5 * angry * Math.abs(Math.sin(t * 9))
    },
    focus: 0.16, look: [0.15, 0.95, 0.4], photo: 3.1, walk: [[0, 34, 27, 1]],
  })
  return g
}

// ---------- the Swan Pharmacy by the canal ----------
export function pharmacy({ kit, root, sound, sparks, secret, every }: World, at: T.Vector3, turn: number, there: () => boolean) {
  const g = kit.live(root, at.x, at.y, at.z); g.rotation.y = turn
  const F = 0.42 // the front of the house
  kit.box(g, '#fff6e4', 0.32, 0.42, 0.04, 0, 0, F); kit.ball(g, '#fff6e4', 0.16, 0, 0.42, F, 0.12, 0.02); kit.box(g, '#2f6a5a', 0.22, 0.42, 0.06, 0, 0, F); kit.box(g, kit.window, 0.13, 0.16, 0.07, 0, 0.2, F)
  kit.sign(g, 'APOTEK', 0.13, 0, 0.63, F + 0.04, { bg: '#2f6a5a', ink: '#ffe9a8', font: '700 80px Georgia, serif' })
  const px = -0.32, py = 0.98, pz = F + 0.3; kit.rod(g, '#d9a63a', [px, py - 0.02, F - 0.03], [px, py - 0.02, pz + 0.16], 0.016); kit.rod(g, '#d9a63a', [px, py - 0.2, F - 0.03], [px, py - 0.02, pz], 0.012)
  const swan = kit.live(g), neck = kit.live(swan, 0, 0.11, 0.12), snow = '#ffffff'; kit.ball(swan, snow, 0.1, 0, 0.09, 0, 0.08, 0.16); kit.cone(swan, snow, 0.06, 0.12, 0, 0.13, -0.17, 6).rotation.x = -0.9
  kit.tube(neck, snow, [[0, 0, 0], [0, 0.1, 0.06], [0, 0.2, 0.01], [0, 0.26, 0.05]], 0.026); kit.ball(neck, snow, 0.042, 0, 0.27, 0.07, 0.036, 0.05); kit.cone(neck, '#f08a2e', 0.02, 0.07, 0, 0.26, 0.13, 6).rotation.x = Math.PI / 2; for (const s of [-1, 1]) kit.ball(neck, '#1c1b26', 0.008, s * 0.03, 0.285, 0.095)
  kit.cone(neck, '#f2c14a', 0.035, 0.04, 0, 0.3, 0.06, 6)
  const wings = [-1, 1].map((s) => { const w = kit.live(swan, s * 0.07, 0.13, 0); kit.ball(w, '#f1f4f7', 0.03, s * 0.02, 0, -0.03, 0.05, 0.14); const far = kit.live(w); kit.ball(far, snow, 0.12, s * 0.13, 0.01, -0.03, 0.014, 0.09); return { w, far } })
  const phial = kit.live(neck, 0, 0.2, 0.17); kit.disk(phial, '#7a4a2e', 0.035, 0.08, 0, -0.05, 0); kit.disk(phial, '#7a4a2e', 0.014, 0.04, 0, 0.03, 0); kit.box(phial, '#fff6e4', 0.05, 0.035, 0.05, 0, -0.03, 0.012)
  const patient = mr.doll(kit, g, '#8a5a9e', { hair: '#6d4630', scarf: '#6d4630' }), arms = [-1, 1].map((s) => mr.limb(kit, patient, '#8a5a9e', s)), scarf = kit.disk(patient, '#e9b23b', 0.095, 0.06, 0, 0.335, 0), nose = kit.live(patient, 0, 0.42, 0.095); kit.ball(nose, '#e2453a', 0.03); scarf.name = 'scarf'
  const bubbles = Array.from({ length: 6 }, (_, i) => { const b = kit.live(g); kit.ball(b, ['#8fe0b0', '#b6f0d0'][i % 2], 0.045); return b }), perch = V(px, py, pz), land = V(-0.12, 0, 0.84), stand = V(0.48, 0, 0.8)
  every(() => { g.visible = there() })
  secret('swan', g, {
    seconds: 10,
    cues: [...[0.6, 0.85, 1.1].map((s): Cue => [s, () => sound.hiss({ from: 700, to: 300, dur: 0.12, vol: 0.12 })]), [1.9, () => { sound.glide(300, 900, { dur: 0.3, vol: 0.12 }); sound.hiss({ from: 2500, to: 500, dur: 0.4, vol: 0.2, delay: 0.3 }); }], [2.25, () => sparks.burst(g.localToWorld(V(0.48, 0.6, 0.97)), { n: 14, colors: ['#ffffff', '#cfeef6'], up: 0.6, speed: 1 })], [2.9, () => sound.tune('67:.5 64:.5', { bpm: 190, voice: 'brass', vol: 0.1 })], ...[3.3, 3.6, 3.9].map((s): Cue => [s, () => sound.hiss({ from: 500, to: 250, dur: 0.16, vol: 0.1 })]),
      [4.7, () => sound.glide(700, 300, { dur: 0.4, vol: 0.1 })], [5.3, () => sound.glide(200, 120, { dur: 0.3, type: 'sawtooth', vol: 0.05 })], ...[5.9, 6.25, 6.6].map((s, i): Cue => [s, () => sound.note(76 + i * 4, { voice: 'glass', vol: 0.14, dur: 0.15 })]), [7, () => sound.tune('72:.5 76:.5 79:.5 84:1', { bpm: 240, voice: 'bell', vol: 0.1 })]],
    play(t) {
      // A cold walks in. The sign over the door has seen worse.
      const cough = 0.12 * Math.abs(Math.sin(t * 12)) * hold(t, 0.4, 0.5, 1.2, 1.4), wind = hold(t, 1.8, 2.15, 2.2, 2.3), blow = hold(t, 2.2, 2.27, 2.4, 2.7)
      show(patient, hold(t, 0.1, 0.4, 9.3, 9.7), 1.3); const come = part(t, 0.2, 1.6), well = hold(t, 7, 7.2, 9, 9.3); patient.position.copy(stand).add(V(0.5 * (1 - come), 0.03 * Math.abs(Math.sin(t * 9)) * (come < 1 ? 1 : 0) + 0.18 * well * Math.abs(Math.sin(t * 9)), 0.35 * (1 - come)))
      patient.rotation.set(-0.3 * wind + 0.45 * blow + cough, lerp(-1.6, 0.1, ramp(t, 1.4, 1.7)) - 0.9 * hold(t, 3.8, 4.1, 7, 7.2) + TAU * ramp(t, 7.1, 8), 0.12 * Math.sin(t * 26) * hold(t, 5.1, 5.3, 5.8, 6)); arms.forEach((m) => (m.rotation.x = -1.4 * hold(t, 0.4, 0.5, 1.2, 1.4) - 2.7 * well)); show(nose, (t < 7 ? 1 : 1 - ramp(t, 7, 7.3)) * (1 + 0.6 * wind))
      const down = ramp(t, 3.1, 4.1), up = ramp(t, 7.9, 9), fly = hold(t, 3, 3.2, 4, 4.2) + hold(t, 7.8, 8, 8.9, 9.1), way = down - up; swan.position.lerpVectors(perch, land, way); swan.position.y += 0.35 * Math.sin(Math.PI * way) * (way > 0 && way < 1 ? 1 : 0); swan.scale.setScalar(1.55)
      swan.rotation.set(0.35 * boing(t, 2.35, 18, 3), 1.3 * hold(t, 3.4, 4, 7.6, 8.4), 0.3 * boing(t, 2.35, 14, 3)); neck.rotation.x = 0.35 * hold(t, 2.7, 2.9, 3.1, 3.3) + 0.55 * hold(t, 4.5, 4.8, 5.2, 5.5) + 0.12 * Math.sin(t * 9) * well
      wings.forEach(({ w, far }, i) => { const s = i ? 1 : -1, k = Math.min(1, fly + hold(t, 7, 7.2, 7.5, 7.8)); show(far, k); w.rotation.z = s * (0.15 + 0.75 * Math.sin(t * 17)) * k })
      show(phial, hold(t, 3, 3.2, 7.4, 7.7)); phial.rotation.x = 1.5 * hold(t, 4.6, 4.8, 5.2, 5.5)
      bubbles.forEach((b, i) => { const k = part(t, 5.9 + i * 0.2, 7.2 + i * 0.2); show(b, k > 0 && k < 1 ? Math.sin(Math.PI * k) : 0, 1 + 0.3 * (i % 3)); b.position.set(stand.x - 0.1 + 0.12 * Math.sin(i * 2.3 + k * 5), 0.6 + 0.8 * k, stand.z + 0.12) })
    },
    focus: 0.13, look: [0.1, 0.6, 0.6], photo: 4.9, walk: [[0, 85, 33, 1]],
  })
}
