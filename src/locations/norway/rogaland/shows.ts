// The rest of the county: an island on British radio, a platform, two houses under a rock, a lake that is a battery, and a few small stories in between.
import * as T from 'three'
import type P from './location'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { World3D } from '@/engine/world'
import { PAD, STAIRS, V, crag, doll, inside, limb, platform, sheep, show, type Cue } from './parts'
import { helicopter } from '@/locations/norway/air'

type World = World3D<keyof typeof P.secrets>
type Spot = [x: number, y: number, z: number]

/** Out in the west, and in the bedrooms of Britain. */
export function utsira({ kit, root, sound, act }: World, [x, , z]: Spot) {
  const isle = kit.live(root, x, 0, z), G = 0.2
  kit.area(isle, '#8f959b', [[-1.5, -0.2], [-1, -0.8], [-0.3, -0.62], [0.1, -0.75], [0.9, -0.85], [1.45, -0.1], [1.1, 0.6], [0.3, 0.55], [0, 0.7], [-0.9, 0.75]], { y: -0.1, h: 0.2 })
  kit.area(isle, '#8fbc69', [[-1.3, -0.18], [-0.9, -0.65], [-0.3, -0.48], [0.1, -0.6], [0.8, -0.7], [1.25, -0.1], [0.95, 0.45], [0.3, 0.4], [0, 0.52], [-0.8, 0.58]], { h: G })
  const hill = kit.hill(isle, 0.78, -0.2, 0.55, 0.3, { colors: ['#84b661', '#8d9a78'], seed: 3 }), h2 = kit.hill(isle, -0.8, -0.1, 0.5, 0.22, { colors: ['#84b661', '#8d9a78'], seed: 7 })
  // The lighthouse is red, short and broad, on the hill in the west.
  const top = Math.max(G, h2(-0.8, -0.1)), light = kit.group(isle, -0.8, top, -0.1); kit.disk(light, '#c8372d', 0.15, 0.36, 0, 0, 0, 0.12, 12); kit.disk(light, '#f4f1ea', 0.17, 0.03, 0, 0.36, 0, 0.17, 12); kit.disk(light, kit.glow('#ffe39a', '#fff1c9', 1.6), 0.1, 0.13, 0, 0.39, 0, 0.1, 12); kit.cone(light, '#c8372d', 0.14, 0.12, 0, 0.52, 0, 12); kit.halo(light, '#ffd88a', 1.6, 0, 0.46, 0, { strength: 0.6 })
  // Painted walls: the street artists who come to Stavanger have been here too.
  for (const [a, b, c, t] of [[-0.24, 0.17, '#f4efe2', 0.2], [0.13, -0.33, '#c8553d', -0.15], [0.34, 0.17, '#f4f1ea', 0.02], [-0.3, -0.33, '#e6c36a', -0.1]] as const) kit.house(isle, c, a, b, { w: c === '#f4f1ea' ? 0.3 : 0.19, d: 0.22, h: 0.18, y: G - 0.01, turn: t, chimney: false, roof: ['#6a5550', '#8a4c3a', '#5f6b78'][Math.floor((a + 1) * 5) % 3], door: c !== '#f4f1ea' })
  const wall = kit.group(isle, 0.34, G, 0.185); wall.rotation.y = 0.02; kit.box(wall, '#f4f1ea', 0.29, 0.19, 0.02, 0, 0, 0.115); for (const [u, v, r, c] of [[-0.08, 0.09, 0.05, '#ff5fa2'], [0.015, 0.08, 0.06, '#35a79c'], [0.095, 0.1, 0.04, '#f4c02c']] as const) kit.ball(wall, c, r, u, v, 0.125, r, 0.01)
  const mast = kit.group(isle, 0.78, hill(0.78, -0.2), -0.2); kit.rod(mast, '#e8402f', [0, -0.05, 0], [0, 0.85, 0], 0.018); for (const y of [0.3, 0.6]) kit.rod(mast, '#ffffff', [0, y, 0], [0, y + 0.12, 0], 0.02)
  const rings = Array.from({ length: 5 }, () => { const g = kit.live(isle, 0.78, 1.15, -0.2); kit.ring(g, kit.lit('#ffe08a'), 1, 0.012).rotation.x = Math.PI / 2; return g })
  // Somebody in Britain, who has never owned a boat.
  const bed = kit.live(isle), sleeper = kit.live(bed); kit.box(bed, '#8a5a3a', 0.62, 0.12, 0.9, 0, 0, 0); kit.box(bed, '#8a5a3a', 0.66, 0.42, 0.06, 0, 0, -0.46); kit.box(bed, '#8a5a3a', 0.66, 0.24, 0.05, 0, 0, 0.46); kit.box(bed, '#fdfaf2', 0.56, 0.1, 0.84, 0, 0.12, 0); kit.ball(bed, '#ffffff', 0.2, 0, 0.27, -0.3, 0.07, 0.11)
  const quilt = kit.box(bed, '#1d3a72', 0.6, 0.12, 0.56, 0, 0.18, 0.15); quilt.name = 'quilt'; for (const s of [-1, 1]) kit.box(bed, '#ffffff', 0.61, 0.125, 0.03, 0, 0.18, 0.15 + s * 0.12); kit.box(bed, '#c8372d', 0.61, 0.13, 0.05, 0, 0.18, 0.15)
  kit.ball(sleeper, '#f3c9ae', 0.11, 0, 0.37, -0.24); kit.cone(sleeper, '#7fb0dc', 0.11, 0.26, 0, 0.42, -0.27, 10).rotation.x = -0.5; kit.ball(sleeper, '#ffffff', 0.04, 0, 0.66, -0.4); kit.ball(sleeper, '#e8e6e0', 0.07, 0, 0.32, -0.15, 0.03, 0.04)
  const eyes = kit.live(sleeper); for (const s of [-1, 1]) kit.ball(eyes, '#241d2b', 0.015, s * 0.045, 0.385, -0.14)
  const radio = kit.live(bed, 0.44, 0.3, -0.25); kit.box(radio, '#8a5a34', 0.2, 0.02, 0.26, 0, -0.03, 0); kit.rod(radio, '#8a5a34', [0, -0.34, 0], [0, -0.03, 0], 0.02); kit.box(radio, '#a5432e', 0.17, 0.13, 0.1); kit.ball(radio, '#f2e6c8', 0.045, -0.03, 0.065, 0.05, 0.045, 0.012); kit.rod(radio, '#c9d0d4', [0.07, 0.13, 0], [0.12, 0.3, 0], 0.007)
  const zs = [0, 1, 2].map((n) => { const g = kit.live(bed); for (const [a, b] of [[[-0.06, 0.12, 0], [0.06, 0.12, 0]], [[0.06, 0.12, 0], [-0.06, 0, 0]], [[-0.06, 0, 0], [0.06, 0, 0]]] as [Spot, Spot][]) kit.rod(g, kit.lit('#ffffff'), a, b, 0.016); return { g, n } })
  act('utsira', isle, {
    seconds: 12,
    cues: [[0.2, () => sound.hiss({ from: 900, to: 1200, dur: 1.2, vol: 0.05 })], [1, () => sound.tune('67:1.5 72:.5 76:1 74:1.5 72:.5 69:1 67:3 r:1 65:1.5 69:.5 74:1 72:1.5 71:.5 69:1 67:3', { bpm: 150, voice: 'organ', vol: 0.055 })], [1, () => sound.tune('48:3 53:3 48:3 r:1 50:3 55:3 48:3', { bpm: 150, voice: 'wood', vol: 0.08 })], ...[1.2, 3, 4.8, 6.6].map((s): Cue => [s, () => sound.note(91, { voice: 'glass', dur: 0.08, vol: 0.05 })]), [8.2, () => sound.glide(120, 80, { dur: 1, vol: 0.05, type: 'triangle' })]],
    play(t) {
      // The waves of the radio reach a bed. The bed turns out to be a boat, and is off.
      rings.forEach((g, i) => { const k = ((t * 0.42 + i / 5) % 1), on = hold(t, 0.4, 1, 9, 10.4); g.visible = on > 0.02 && k > 0.02; const r = 0.1 + 3.4 * k; g.scale.set(r, on * (1 - k) * 2 + 0.05, r); g.position.y = lerp(1.15, 0.7, k) })
      const come = hold(t, 0.1, 0.8, 11, 11.7), k = part(t, 0, 12); show(bed, t > 0 ? come : 0, 1.05); bed.position.set(lerp(2.3, 3.1, k), 0.03 + 0.05 * Math.sin(t * 2.2), lerp(1.5, 0.95, k)); bed.rotation.set(0.07 * Math.sin(t * 1.9), 0.35 + 0.16 * Math.sin(t * 0.7), 0.1 * Math.sin(t * 2.2 + 1), 'YXZ')
      const off = ramp(t, 3.6, 5); sleeper.rotation.x = -0.08 * (1 - off); sleeper.position.y = 0.03 * (1 - off); eyes.scale.set(1, lerp(1, 0.12, off), 1); eyes.position.y = 0.385 * (1 - lerp(1, 0.12, off))
      radio.scale.setScalar(1 + 0.06 * Math.abs(Math.sin(t * 7)) * (1 - off))
      zs.forEach(({ g, n }) => { const z = ((t - 5) / 2 + n / 3) % 1; show(g, t > 5 && z > 0 ? Math.sin(Math.PI * z) : 0, 1.2); g.position.set(0.12 + 0.3 * z, 0.75 + 0.75 * z, -0.2) })
    },
    focus: 0.165, look: [1.7, 0.45, 0.4], photo: 6.4,
  })
}

/** The platform, with a day at work on it. Gives back what the helicopter needs for its normal route. */
export function rig({ kit, root, sound, sparks, act, every }: World, [x, , z]: Spot, home: Spot) {
  const SIZE = 0.82, p = platform(kit, root), { g, deck, flame, drill } = p; g.position.set(x, 0.02, z); g.rotation.y = -0.35; g.scale.setScalar(SIZE)
  for (const [u, v] of [[-0.72, -0.45], [0.72, -0.45], [-0.72, 0.45], [0.72, 0.45]]) kit.ball(g, '#ffffff', 0.2, u, 0.0, v, 0.03, 0.2)
  const heli = helicopter(kit, root); heli.g.scale.setScalar(0.62)
  const pad = V(PAD[0], PAD[1], PAD[2] - 0.2), landed = inside(deck, pad.x, pad.y, pad.z), way = new T.CatmullRomCurve3([V(...home), V(home[0] - 1.6, home[1] + 1.3, home[2] + 4), V(home[0] + 2.4, 1.9, landed.z + 3.3), V(landed.x - 0.9, landed.y + 0.9, landed.z + 1), landed])
  const work = kit.live(deck), crew = ['#ff8a2e', '#ff8a2e'].map((c, i) => { const d = doll(kit, work, c, { trousers: c, hat: ['#f2c23a', '#ffffff'][i] }); return { d, arms: [-1, 1].map((s) => limb(kit, d, c, s)) } }), bag = kit.live(crew[0].d, 0.17, 0.02, 0); kit.box(bag, '#3f6f9a', 0.09, 0.14, 0.18)
  const wheel = kit.live(deck, 0.12, 0.4, 0.565), days = ['day 1', 'day 5', 'day 10', 'day 14'].map((s) => { const b = kit.live(work, -0.6, 1.75, 0.3); kit.sign(b, s, 0.3); return b })
  const hammer = kit.live(crew[1].arms[1], 0.02, -0.18, 0); kit.rod(hammer, '#8a5a34', [0, 0, 0], [0, 0, 0.18], 0.014); kit.box(hammer, '#5d6068', 0.05, 0.1, 0.05, 0, -0.05, 0.18)
  kit.ring(wheel, '#e8402f', 0.065, 0.014).rotation.x = Math.PI / 2; for (const a of [0, 1]) kit.box(wheel, '#e8402f', a ? 0.12 : 0.016, 0.012, a ? 0.016 : 0.12, 0, -0.006, 0); kit.rod(deck, '#6d7680', [0.12, 0.2, 0.565], [0.12, 0.4, 0.565], 0.022)
  /** From the helicopter to the wheel that he has to mind. */
  const steps = [[PAD[0] + 0.24, 0.79, PAD[2] - 0.14], [STAIRS[0], STAIRS[1] + 0.01, STAIRS[4]], [STAIRS[2], STAIRS[3], STAIRS[4]], [0.12, 0.2, 0.42]]
  let busy = false
  const fly = (k: number, t: number, still: boolean) => { const e = Math.min(1, Math.max(0, k)); way.getPointAt(e, heli.g.position); heli.g.position.y += 0.02; const d = way.getTangentAt(e); if (!still && Math.hypot(d.x, d.z) > 0.4) heli.g.rotation.set(0, Math.atan2(-d.z, d.x), 0); heli.rotor.rotation.y = t * 24 }
  const shift = (t: number) => {
    // In by helicopter, two weeks of work, and out again.
    const [a, b] = crew, out = part(t, 2.4, 3.4), back = part(t, 7.8, 8.7), at = out * (1 - back), s = Math.min(2.999, at * 3), n = Math.floor(s), go = at > 0 && at < 1, [p0, p1] = [steps[n], steps[n + 1]]
    show(a.d, hold(t, 2.3, 2.5, 8.6, 8.8), 0.85); a.d.position.set(lerp(p0[0], p1[0], s - n), lerp(p0[1], p1[1], s - n) + (go ? 0.025 * Math.abs(Math.sin(t * 14)) : 0), lerp(p0[2], p1[2], s - n)); a.d.rotation.y = at < 1 ? Math.atan2(p1[0] - p0[0], p1[2] - p0[2]) + (back > 0 ? Math.PI : 0) : 0; bag.visible = at < 1; const turn = 0.8 * Math.sin(t * 5) * (at === 1 ? 1 : 0); wheel.rotation.y = turn
    a.arms.forEach((m, i) => { m.rotation.x = at === 1 ? -1.25 + (i ? 0.22 : -0.22) * turn : 0; m.rotation.z = back > 0.4 && i ? 2.6 : at === 1 ? (i ? -0.25 : 0.25) : 0 })
    show(b.d, 1, 0.85); b.d.position.set(0.44, 0.2, 0.5); b.d.rotation.y = Math.PI / 2 - (t > 0 ? 1.1 * (hold(t, 0.2, 0.5, 2.6, 3) + hold(t, 8, 8.3, 11, 11.6)) : 1.1); b.arms[1].rotation.x = t > 3.2 && t < 7.8 ? -1.5 - 0.8 * Math.cos(((t - 3.6) / 0.4) * TAU + Math.PI) : 0; b.arms[1].rotation.z = t > 3.2 && t < 7.8 ? -0.12 : 0; b.arms[0].rotation.z = -2.5 * hold(t, 8.4, 8.8, 11, 11.6); hammer.visible = t > 3.2 && t < 7.8
    days.forEach((s, i) => { const from = 3.4 + i * 1.2; show(s, t > from && t < from + (i < 3 ? 1.15 : 1.9) ? pop(part(t, from, from + 0.25)) : 0) })
  }
  shift(0)
  act('rig', g, {
    seconds: 12,
    cues: [[0.1, () => { sound.glide(60, 90, { dur: 2.6, type: 'sawtooth', vol: 0.05 }); for (let i = 0; i < 14; i++) sound.hiss({ from: 500, to: 260, dur: 0.09, vol: 0.09, delay: i * 0.17 }) }], ...[3.4, 4.6, 5.8, 7].map((s, i): Cue => [s, () => sound.tune(['60:.5 64:.5', '62:.5 65:.5', '64:.5 67:.5', '67:.5 72:1'][i], { bpm: 260, voice: 'brass', vol: 0.07 })]), ...Array.from({ length: 9 }, (_, i): Cue => [3.6 + i * 0.4, () => sound.note(76, { voice: 'wood', dur: 0.06, vol: 0.1 })]), [8.9, () => { sound.glide(90, 60, { dur: 2.6, type: 'sawtooth', vol: 0.05 }); for (let i = 0; i < 14; i++) sound.hiss({ from: 500, to: 260, dur: 0.09, vol: 0.09, delay: i * 0.17 }) }], [9.4, () => sound.tune('72:.5 76:.5 79:.5 84:1.5', { bpm: 230, voice: 'glass', vol: 0.09 })]],
    play(t) {
      busy = t > 0; if (!busy) return shift(0)
      const down = part(t, 0, 2.2), up = part(t, 8.8, 11.8); fly(t < 5 ? 0.55 + 0.45 * down * (2 - down) : 1 - 0.5 * up * up, t, (t > 1.9 && t < 9.3)); if (t > 9.3) heli.g.rotation.y += Math.PI
      shift(t)
      flame.scale.set(1, 1 + 0.25 * Math.sin(t * 17), 1); drill.rotation.y = t * 5
    },
    idle(t) {
      // The route of every day: out, a short stop, home, and a longer stop.
      const h = (t % 44) / 44, out = ramp(h, 0.06, 0.4), back = ramp(h, 0.52, 0.88); fly(out - back, h < 0.06 || h > 0.88 ? t * 0.15 : t, (h > 0.38 && h < 0.54) || h < 0.08 || h > 0.86); if (h > 0.54 && h < 0.86) heli.g.rotation.y += Math.PI
      flame.scale.set(1, 1 + 0.2 * Math.sin(t * 13) * Math.sin(t * 3.7), 1); drill.rotation.y = t
    },
    focus: 0.125, look: [-0.1, 1.5, 0], photo: 5.2,
  })
  every(() => {
    // While the finale borrows the platform it says so in every frame. When that stops, even halfway, this one is back.
    g.visible = !(g.userData.away-- > 0)
  })
  void sparks; void boing
}

/** Two houses with a mountain for a roof. */
export function helleren({ kit, root, sound, sparks, act }: World, [x, y, z]: Spot) {
  const g = kit.live(root, x, y, z); g.rotation.y = -0.12; g.scale.setScalar(0.92)
  // The cliff leans out over the yard. Every row is a layer of rock: how far out, and how high.
  const rows: [out: number, high: number][] = [[-0.62, 0], [-0.6, 0.5], [-0.35, 0.95], [0.28, 1.18], [0.5, 1.32], [0.42, 1.62], [0, 1.86], [-0.7, 1.9]], cols = 13, pos: number[] = [], col: number[] = [], c = new T.Color()
  const spot = (i: number, j: number) => { const [o, h] = rows[i], u = (j / (cols - 1)) * 2 - 1, bow = 1 - u * u; return [u * 1.75, h * (0.72 + 0.28 * Math.sqrt(bow)) * (1 + 0.05 * (dice(i, j) - 0.5)), (o + 0.62) * (0.35 + 0.65 * bow) - 0.62 + 0.09 * (dice(j, i) - 0.5) - (i === rows.length - 1 ? 0.2 : 0)] }
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < cols - 1; j++) for (const [n, f] of [[spot(i, j), spot(i, j + 1), spot(i + 1, j)], [spot(i, j + 1), spot(i + 1, j + 1), spot(i + 1, j)]].entries()) { c.set(i === rows.length - 2 ? '#93a07c' : ['#9a9da1', '#878b90', '#adb0b2', '#7a7e84'][Math.floor(dice(j * 3 + n, i) * 4)]); if (i < 3) c.multiplyScalar(0.8); for (const v of f) { pos.push(...v); col.push(c.r, c.g, c.b) } }
  const rock = kit.mesh(g, kit.colored(pos, col), '#ffffff'); rock.name = 'overhang'
  crag(kit, g, ['#8b8f94', '#999da1', '#7f8388'], [-1.45, 0.1, -0.75], [0.74, 1.2, 0.72]); crag(kit, g, ['#94989c', '#a2a5a8', '#83878c'], [1.5, 0.05, -0.7], [0.74, 1.12, 0.72]); crag(kit, g, ['#8d9189', '#9aa58c', '#84898a'], [0, 0.35, -1.4], [1.6, 1.38, 0.95], 3)
  kit.area(g, '#a9bd80', [[-1.5, -0.6], [1.5, -0.6], [1.6, 0.5], [0.7, 0.95], [-0.8, 0.95], [-1.6, 0.5]], { y: -0.5, h: 0.52, soft: false })
  kit.house(g, '#f4f1ea', -0.52, -0.12, { w: 0.46, d: 0.56, h: 0.34, turn: Math.PI / 2, y: 0.02, trim: '#3f6f9a', roof: '#8f8a80', chimney: false }); kit.house(g, '#b9a58a', 0.42, -0.16, { w: 0.42, d: 0.5, h: 0.32, turn: Math.PI / 2, y: 0.02, trim: '#f4f1ea', roof: '#8f8a80', chimney: false })
  for (const [a, b] of [[-1.42, 0.2], [-0.5, 0.62], [1.12, 0.42], [0.98, 0.62]]) kit.ball(g, '#a4a7a8', 0.09, a, 0.05, b, 0.07)
  const wife = doll(kit, g, '#3f6f9a', { skirt: '#5a4a5e', scarf: '#f4f1ea' }), arms = [-1, 1].map((s) => limb(kit, wife, '#3f6f9a', s)); wife.position.set(-0.08, 0.02, 0.27); wife.scale.setScalar(0.85)
  const line = kit.group(g); for (const s of [0, 1]) kit.rod(line, '#7a5a42', [0.12 + s * 0.74, 0.02, 0.42], [0.12 + s * 0.74, 0.48, 0.42], 0.014); kit.rod(line, '#f4f1ea', [0.12, 0.46, 0.42], [0.86, 0.46, 0.42], 0.006)
  const wash = ['#ffffff', '#c8553d', '#f2c23a', '#ffffff'].map((cl, i) => { const w = kit.live(g, 0.235 + i * 0.17, 0.46, 0.42); kit.box(w, cl, 0.12, 0.17, 0.012, 0, -0.17, 0); return w })
  const wet = kit.live(g), cloud = kit.live(wet), rain = kit.live(wet); for (const [u, v, r] of [[0, 0, 0.6], [0.7, -0.05, 0.45], [-0.7, -0.05, 0.48], [0.25, 0.22, 0.42], [1.2, -0.1, 0.3], [-1.2, -0.1, 0.32]]) kit.ball(cloud, '#76818f', r, u, v, 0, r * 0.6, r * 0.8)
  for (let i = 0; i < 60; i++) { const u = -1.6 + 3.2 * dice(i, 1), v = 0.65 + 0.75 * dice(i, 3), h = 2.2 * dice(i, 2); kit.rod(rain, '#cfe8f5', [u, h, v], [u - 0.03, h + 0.2, v], 0.011) }
  const guest = doll(kit, g, '#e9b23b', { hat: '#e9b23b' }), drip = kit.live(guest); for (let i = 0; i < 5; i++) kit.ball(drip, '#8fd3ee', 0.02, 0.12 * Math.cos(i * 1.3), 0.12 + 0.07 * i, 0.12 * Math.sin(i * 1.3))
  const sip = limb(kit, guest, '#e9b23b', 1); sip.rotation.x = -1; const cup = kit.live(guest, 0.107, 0.225, 0.17); kit.disk(cup, '#ffffff', 0.035, 0.06, 0, 0, 0, 0.045, 10)
  act('helleren', g, {
    seconds: 11,
    cues: [[0.3, () => sound.hiss({ from: 2400, to: 2000, dur: 8, vol: 0.09 })], [0.9, () => { sound.note(33, { voice: 'wood', dur: 1.4, vol: 0.3 }); sound.hiss({ from: 180, to: 90, dur: 1.6, vol: 0.2 }) }], [1.6, () => sound.tune('60:.5 62:.5 64:1 67:.5 64:.5 62:1 60:.5 64:.5 67:1 69:.5 67:.5 64:2', { bpm: 190, voice: 'wood', vol: 0.12 })], ...[3, 3.2, 3.4, 3.6, 3.8].map((s): Cue => [s, () => sound.hiss({ from: 900, to: 500, dur: 0.1, vol: 0.08 })]), [5.4, () => sound.note(88, { voice: 'glass', dur: 0.4 })], [9.2, () => sound.tune('72:.5 76:.5 79', { bpm: 220, voice: 'glass', vol: 0.09 })]],
    play(t, dt) {
      const storm = hold(t, 0.1, 1.1, 8.4, 9.4); show(cloud, storm); cloud.position.set(0.3 * Math.sin(t * 0.5), 2.75, 0.75); rain.visible = storm > 0.3 && t < 9; rain.position.y = -((t * 5) % 0.7) * 0.7
      if (dt && rain.visible) sparks.burst(inside(g, -1.4 + 2.8 * Math.random(), 0.06, 0.7 + 0.4 * Math.random()), { n: 2, colors: ['#cfe8f5', '#ffffff'], up: 0.7, speed: 0.3, size: 0.02, life: 0.4 })
      // It pours. She hangs up the washing.
      wash.forEach((w, i) => { const s = 1.6 + i * 0.75; show(w, t === 0 ? 1 : (1 - ramp(t, 0.2, 0.6) || pop(part(t, s, s + 0.3))) * (t < 0.6 || t > s ? 1 : 0)); w.rotation.x = 0.12 * Math.sin(t * 3 + i) })
      const k = part(t, 1.6, 4.4), hang = t > 1.4 && t < 4.6, look = hold(t, 6.4, 6.8, 7.8, 8.2); wife.position.x = lerp(-0.08, 0.75, k * (1 - ramp(t, 5, 6.2))); wife.position.z = 0.27 + 0.3 * look; wife.rotation.y = 0.5 * Math.sin(t * 0.9) * (t && !hang ? 1 : 0) * (1 - look)
      arms.forEach((m, i) => { m.rotation.x = hang ? -2.7 + 0.35 * Math.sin(t * 8 + i) : look > 0 && i ? -1.5 * look : 0; m.rotation.z = 0 })
      const run = ramp(t, 2.8, 4), leave = ramp(t, 9.6, 10.5); show(guest, hold(t, 2.7, 2.9, 10.3, 10.7), 0.85); guest.position.set(lerp(lerp(-1.75, -1.04, run), -1.75, leave), 0.02 + 0.05 * Math.abs(Math.sin(t * 13)) * (run < 1 ? 1 : 0), lerp(lerp(1.25, 0.26, run), 1.0, leave)); guest.rotation.y = run < 1 ? 2.6 : leave > 0 ? -1.2 : lerp(2.6, 0.5, ramp(t, 4, 4.4)) + 0.5 * boing(t, 4.5, 30, 3)
      drip.visible = t < 5; cup.visible = t > 5.3 && t < 9.5
    },
    idle(t) { wash.forEach((w, i) => (w.rotation.x = 0.12 * Math.sin(t * 1.5 + i))) },
    focus: 0.115, look: [-0.05, 0.85, 0.1], photo: 4.2, walk: [[0, 24, 22], [11, 40, 19]],
  })
}

/** The lake that is a battery. `[x, z]` is the middle of a bowl in the ground, `low` its bottom. */
export function blasjo({ kit, root, sound, sparks, act }: World, [x, low, z]: Spot, high: number, r: number) {
  const g = kit.live(root, x, 0, z), lake = kit.live(g), W = r * 1.02
  const outline = Array.from({ length: 22 }, (_, i): [number, number] => { const a = (i / 22) * TAU, k = 1 + 0.12 * Math.sin(a * 3 + 1) + 0.09 * Math.sin(a * 5); return [Math.cos(a) * W * 1.25 * k, Math.sin(a) * W * 0.8 * k] })
  const shore = outline.filter(([, b]) => b < 0.45); kit.area(lake, kit.water('#2d7fae', '#a8e0ea'), [...shore.filter(([a]) => a > 0 ).sort((p, q) => q[1] - p[1]), ...shore.filter(([a]) => a <= 0).sort((p, q) => p[1] - q[1]), [-1.45, 0.8], [1.45, 0.8]], { h: 0.03, soft: false }) // straight along the dam
  // One of the big dams: a wall of stones between two hills, facing us.
  const dam = kit.group(g, 0, 0, r * 0.98), H = high - low + 0.32; const face = kit.group(dam, 0, low - 0.14, -0.05); face.rotation.x = -0.16; kit.cut(face, '#8f8b82', [[-1.75, H], [1.75, H], [1.75, 0], [-1.75, 0]], 0.16)
  for (let j = 0; j < 7; j++) for (let i = 0; i < 23; i++) kit.box(face, ['#b8b4aa', '#a09c93', '#c4c0b6', '#aca89e'][Math.floor(dice(i, j) * 4)], 0.13 + 0.03 * dice(j, i), 0.115 + 0.03 * dice(i, j + 9), 0.05, -1.68 + (i + (j % 2) / 2) * 0.149, 0.02 + (j * (H - 0.04)) / 7, 0.075 + 0.02 * dice(i + 3, j)).rotation.z = 0.16 * (dice(i, j + 4) - 0.5) // stone on stone
  kit.box(dam, '#d9d5ca', 3.3, 0.04, 0.26, 0, high + 0.16, -0.18); for (let i = 0; i < 11; i++) kit.box(dam, '#efece2', 0.04, 0.08, 0.03, -1.5 + i * 0.3, high + 0.19, -0.08)
  // A village that wants to cook its supper.
  const flat = low - 0.18, homes = [[-1.1, 0.55], [-0.55, 0.78], [0, 0.6], [0.55, 0.78], [1.1, 0.55]].map(([a, b], i) => { const h = kit.live(g, a, flat, r + b); kit.house(h, ['#c8553d', '#f4efe2', '#e6c36a', '#8fb0c4', '#f4efe2'][i], 0, 0, { w: 0.27, d: 0.32, h: 0.24, y: -0.03, chimney: false, turn: [0.2, -0.1, 0.1, -0.2, -0.15][i] }); const shine = kit.live(h, 0, -0.03, 0); shine.rotation.y = [0.2, -0.1, 0.1, -0.2, -0.15][i]; kit.box(shine, kit.lit('#ffd76a'), 0.075, 0.11, 0.02, 0.065, 0.078, 0.18); for (const s of [-1, 1]) for (const k of [-0.077, 0.077]) kit.box(shine, kit.lit('#ffd76a'), 0.02, 0.11, 0.075, s * 0.155, 0.078, k); const bulb = kit.live(h, 0, 0.62, 0); kit.ball(bulb, kit.lit('#ffe680'), 0.1); kit.disk(bulb, '#8b98a8', 0.045, 0.07, 0, -0.15, 0, 0.05, 8); kit.halo(bulb, '#ffd76a', 0.9, 0, 0, 0.05, { always: true, strength: 0.6 }); return { shine, bulb } })
  const rain = kit.live(g), drops = kit.live(rain); for (const [u, v, q] of [[0, 0, 0.5], [0.55, -0.05, 0.38], [-0.55, -0.05, 0.4], [0.2, 0.18, 0.36]]) kit.ball(rain, '#8b97a6', q, u, v, 0, q * 0.62, q * 0.8); for (let i = 0; i < 30; i++) { const u = -0.9 + 1.8 * dice(i, 1), v = -0.4 + 0.8 * dice(i, 3), h = -0.3 - 0.75 * dice(i, 2); kit.rod(drops, '#cfe8f5', [u, h, v], [u, h - 0.13, v], 0.012) }
  const jets = [-0.35, 0, 0.35].map((u) => { const j = kit.live(g, u, low - 0.05, r + 0.09); kit.tube(j, '#eef8fb', [[0, 0.12, -0.05], [0, 0.12, 0.08], [0, -0.02, 0.2], [0, -0.14, 0.26]], 0.04); return j })
  for (const u of [-0.35, 0, 0.35]) kit.box(dam, '#3f4145', 0.13, 0.13, 0.05, u, low, 0.055) // where the water comes out
  act('blasjo', g, {
    seconds: 11,
    cues: [[0.2, () => sound.glide(60, 110, { dur: 5, type: 'sawtooth', vol: 0.04 })], [0.6, () => sound.hiss({ from: 700, to: 1100, dur: 5, vol: 0.1 })], ...homes.map((_, i): Cue => [1.2 + i * 0.75, () => { sound.note(84, { voice: 'wood', dur: 0.05, vol: 0.16 }); sound.note([60, 64, 67, 72, 76][i], { voice: 'glass', vol: 0.12 }) }]), [6.4, () => sound.hiss({ from: 2600, to: 2000, dur: 3, vol: 0.09 })], [9.6, () => sound.tune('60:.5 67:.5 72:1.5', { bpm: 200, voice: 'bell', vol: 0.1 })]],
    play(t, dt) {
      // One light after the other goes on, and the lake pays. Then autumn comes and fills it up again.
      const used = 0.78 * ramp(t, 0.8, 5.4) * (1 - ramp(t, 6.8, 10.2)); lake.position.y = lerp(high, low + 0.03, used); const s = lerp(1, 0.72, used); lake.scale.set(s, 1, s)
      homes.forEach(({ shine, bulb }, i) => { const k = part(t, 1.2 + i * 0.75, 1.45 + i * 0.75) * (1 - ramp(t, 10, 10.6)); shine.visible = k > 0.1; show(bulb, k && pop(k)); bulb.position.y = 0.62 + 0.03 * Math.sin(t * 3 + i) })
      jets.forEach((j, i) => show(j, hold(t, 0.6 + i * 0.1, 1 + i * 0.1, 5.4, 5.8))); if (dt && t > 0.9 && t < 5.4) sparks.burst(inside(g, -0.4 + 0.8 * Math.random(), low - 0.12, r + 0.32), { n: 1, colors: ['#ffffff', '#dff4fb'], up: 0.7, speed: 0.4, size: 0.03, life: 0.5 })
      const wet = hold(t, 6.1, 6.7, 9.8, 10.5); show(rain, wet, 1.2); rain.position.set(lerp(-1.2, 0.5, part(t, 6, 10.5)), high + 1.65, -0.1); drops.position.y = -((t * 2.4) % 0.35)
    },
    focus: 0.135, look: [0, high - 0.2, 0.6], photo: 5, walk: [[0, -8, 42], [11, 14, 40]],
  })
}

/** Dalane: a rock that is at home on the moon. */
export function moon({ kit, root, sound, sparks, secret }: World, [x, y, z]: Spot) {
  const g = kit.live(root, x, y, z), greys = ['#c4c5c6', '#aeb0b3', '#d3d4d4', '#9b9ea2']
  kit.area(g, '#b4b6b8', [[-1.15, -0.5], [-0.3, -0.8], [0.8, -0.65], [1.2, 0], [0.8, 0.7], [-0.4, 0.75], [-1.1, 0.4]], { y: -0.4, h: 0.42 })
  for (const [a, b, r, h] of [[-0.8, -0.35, 0.42, 0.3], [0.75, -0.4, 0.5, 0.38], [0.1, -0.6, 0.4, 0.26], [0.95, 0.25, 0.26, 0.15], [-0.85, 0.35, 0.25, 0.12]]) crag(kit, g, greys, [a, 0, b], [r, h, r * 0.8])
  for (const [a, b, r] of [[-0.3, 0.42, 0.17], [0.42, 0.45, 0.12], [0.3, -0.12, 0.1]]) { const edge = kit.ring(g, '#cfd0d1', r, 0.035, a, 0.02, b); edge.rotation.x = Math.PI / 2; edge.scale.z = 0.6; kit.disk(g, '#97999d', r, 0.012, a, 0.018, b) }
  const suit = '#f7f8fa', man = kit.live(g), legs = [-1, 1].map((s) => { const l = kit.live(man, s * 0.075, 0.2, 0); kit.rod(l, suit, [0, 0, 0], [0, -0.13, 0], 0.06); kit.ball(l, '#d9dde2', 0.07, 0, -0.16, 0.02, 0.045, 0.1); return l }), arms = [-1, 1].map((s) => { const a = kit.live(man, s * 0.13, 0.4, 0); kit.rod(a, suit, [0, 0, 0], [s * 0.05, -0.17, 0.02], 0.048); kit.ball(a, '#d9dde2', 0.052, s * 0.055, -0.2, 0.03); return a })
  kit.ball(man, suit, 0.15, 0, 0.32, 0, 0.17, 0.12); kit.ball(man, suit, 0.15, 0, 0.58, 0); kit.ball(man, '#d9a53c', 0.122, 0, 0.585, 0.05, 0.1, 0.122); kit.box(man, '#e3e6ea', 0.24, 0.3, 0.12, 0, 0.26, -0.15); kit.box(man, '#c8372d', 0.05, 0.03, 0.02, -0.05, 0.38, 0.115); kit.box(man, '#1d3a72', 0.05, 0.03, 0.02, 0.05, 0.38, 0.115)
  const boy = doll(kit, g, '#5b7a4a', { hair: '#3a2a20', trousers: '#8a7a5a' }), pick = limb(kit, boy, '#5b7a4a', 1); kit.rod(pick, '#8a5a34', [0.02, -0.18, 0], [0.02, -0.18, 0.2], 0.012); kit.box(pick, '#4b4f5a', 0.04, 0.13, 0.035, 0.02, -0.24, 0.19); kit.box(boy, '#a5682e', 0.16, 0.18, 0.09, 0, 0.17, -0.12)
  const ewe = sheep(kit, g); ewe.position.set(0.62, 0.02, 0.5); ewe.rotation.y = 2.7; crag(kit, g, greys, [-0.09, 0.02, 0.24], [0.11, 0.1, 0.09], 1); const orb = kit.live(g, -0.85, 1.55, -0.5); kit.ball(orb, kit.lit('#fff8df'), 0.3); for (const [a, b, r] of [[-0.1, 0.08, 0.07], [0.08, -0.06, 0.09], [0.1, 0.13, 0.05]]) kit.ball(orb, kit.lit('#e2dabb'), r, a, b, 0.24, r, 0.05); kit.halo(orb, '#fff3c4', 1.3, 0, 0, 0, { always: true, strength: 0.4 })
  const piece = kit.live(arms[1], 0.06, -0.24, 0.08); kit.ball(piece, '#e9eaec', 0.055, 0, 0, 0, 0.045)
  const bound = (t: number, a: number) => 0.55 * hop(t, a, a + 1.15)
  secret('moon', g, {
    seconds: 11,
    cues: [...[0.6, 1, 1.4].map((s): Cue => [s, () => { sound.note(86, { voice: 'wood', dur: 0.06, vol: 0.18 }); sparks.burst(inside(g, -0.09, 0.14, 0.24), { n: 6, colors: ['#e9eaec', '#c4c5c6'], up: 0.9, speed: 0.6, size: 0.025 }) }]), [2, () => sound.glide(300, 900, { dur: 1.4, vol: 0.07 })], [4.2, () => { sound.note(40, { voice: 'wood', vol: 0.25 }); sparks.burst(inside(g, -0.05, 0.05, 0.1), { n: 24, colors: ['#d3d4d4', '#aeb0b3'], up: 0.7, speed: 0.9, gravity: 1, life: 1.6, size: 0.04 }) }], ...[4.7, 5.9, 7.1].map((s, i): Cue => [s, () => sound.tune(['60:1 67:1', '64:1 71:1', '67:1 72:2'][i], { bpm: 170, voice: 'glass', vol: 0.1 })]), [8.7, () => sound.glide(330, 280, { dur: 0.4, type: 'sawtooth', vol: 0.04 })]],
    play(t) {
      // A student with a hammer looks up, jumps, and comes down fourteen years later.
      const was = t > 0 && t < 3.1, leap = part(t, 2, 4.2), y2 = 1.35 * 4 * leap * (1 - leap); boy.visible = was; man.visible = !was
      boy.position.set(-0.3, 0.02 + (t > 2 ? y2 : 0), 0.05); boy.rotation.set(0, 0.35, t > 2 ? -3 * part(t, 2, 3.1) * 0 : 0); pick.rotation.x = -1.1 - 0.9 * Math.max(0, Math.cos(((t - 0.6) / 0.4) * TAU)) * (t > 0.3 && t < 1.7 ? 1 : 0); boy.rotation.x = -0.35 * hold(t, 1.6, 1.8, 2, 2.2)
      const steps: [number, number, number][] = [[4.7, -0.3, 0.05], [5.9, 0.12, 0.3], [7.1, 0.3, 0.02]]; let mx = -0.3, mz = 0.05, up = t > 3 && t < 4.2 ? y2 : 0, go = 0
      if (t > 0) steps.forEach(([s, a, b], i) => { const k = ramp(t, s, s + 1.15), [, c, d] = steps[i + 1] ?? [0, -0.3, 0.05]; if (t > s) { mx = lerp(a, c, k); mz = lerp(b, d, k); up = bound(t, s); go = Math.sin(k * Math.PI) } })
      if (t > 4.2 && t < 4.7) { mx = -0.3; mz = 0.05 }
      man.position.set(mx, 0.02 + up, mz); man.rotation.set(0.12 * go, 0.25 + 0.4 * Math.sin(t * 0.9) * (t > 4.2 ? 1 : 0), 0); legs.forEach((l, i) => (l.rotation.x = (i ? 1 : -1) * 0.6 * go)); arms.forEach((a, i) => (a.rotation.z = (i ? 1 : -1) * (0.35 + 0.8 * Math.min(1, up * 2)))); const showOff = hold(t, 8.4, 8.8, 10, 10.5); arms[1].rotation.x = -2.4 * showOff; piece.visible = showOff > 0.05
      show(orb, hold(t, 1.2, 1.7, 10.2, 10.8)); ewe.position.y = 0.02 + bound(t, 6.1) * 0.9 + bound(t, 7.3) * 0.7; ewe.rotation.z = 0.12 * Math.sin(t * 4) * (ewe.position.y > 0.03 ? 1 : 0)
    },
    idle(t) { man.position.y = 0.02 + 0.22 * Math.max(0, Math.sin(t * 1.1)); arms.forEach((a, i) => (a.rotation.z = (i ? 1 : -1) * (0.35 + 0.35 * Math.max(0, Math.sin(t * 1.1))))) },
    focus: 0.11, look: [0, 0.95, 0], photo: 6.5,
  })
}

/** Kvitsøy: small islands, and small rooms for small lobsters. */
export function lobster({ kit, root, sound, sparks, secret }: World, [x, , z]: Spot) {
  const g = kit.live(root, x, 0, z), G = 0.14
  for (const [a, b, r, s] of [[0, 0, 0.95, 1], [-1.35, 0.25, 0.32, 2], [1.3, -0.3, 0.36, 3], [1.15, 0.55, 0.22, 4], [-1.1, -0.5, 0.26, 5]]) { const o = Array.from({ length: 9 }, (_, i): [number, number] => { const t = (i / 9) * TAU, k = r * (0.82 + 0.3 * dice(i, s)); return [a + Math.cos(t) * k, b + Math.sin(t) * k * 0.72] }); kit.area(g, '#a5a8a6', o, { y: -0.08, h: 0.16 }); kit.area(g, '#96c06e', o.map(([u, v]) => [a + (u - a) * 0.84, b + (v - b) * 0.84]), { h: G }) }
  kit.house(g, '#ffffff', -1.35, 0.22, { w: 0.2, d: 0.24, h: 0.16, y: G - 0.02, chimney: false, roof: '#a5523c' }); const lh = kit.group(g, 1.3, G, -0.32); kit.disk(lh, '#ffffff', 0.09, 0.42, 0, 0, 0, 0.065, 12); kit.disk(lh, kit.glow('#ffe39a', '#fff1c9', 1.6), 0.055, 0.08, 0, 0.42, 0, 0.055, 10); kit.cone(lh, '#c8372d', 0.08, 0.08, 0, 0.5, 0, 10)
  // The hotel: four rooms, open at the front.
  const inn = kit.group(g, 0, G, -0.12), room = (i: number) => -0.54 + i * 0.36
  kit.box(inn, '#c8553d', 1.52, 0.44, 0.05, 0, 0, -0.18); for (let i = 0; i < 5; i++) kit.box(inn, '#fff8ec', 0.035, 0.42, 0.36, -0.72 + i * 0.36, 0, 0); kit.box(inn, '#fff8ec', 1.48, 0.03, 0.36, 0, 0, 0); kit.box(inn, '#5a4a4a', 1.62, 0.05, 0.46, 0, 0.42, 0); for (let i = 0; i < 4; i++) { kit.box(inn, ['#8fc3d9', '#e6c36a', '#a9cf9a', '#e0a3b4'][i], 0.32, 0.38, 0.02, room(i), 0.03, -0.15); kit.box(inn, '#f2c23a', 0.12, 0.05, 0.02, room(i), 0.37, 0.19) }
  const crab = (p: T.Object3D, s: number) => {
    const l = kit.live(p), blue = '#2f4a78', dark = '#24385c', b = kit.group(l); b.scale.setScalar(s)
    kit.ball(b, blue, 0.1, 0, 0.09, 0, 0.075, 0.14); for (let i = 0; i < 3; i++) kit.ball(b, i % 2 ? blue : dark, 0.085 - i * 0.012, 0, 0.08, -0.14 - i * 0.075, 0.055, 0.05); kit.ball(b, dark, 0.09, 0, 0.06, -0.36, 0.02, 0.05)
    for (const q of [-1, 1]) { kit.rod(b, dark, [q * 0.03, 0.12, 0.12], [q * 0.12, 0.26, 0.26], 0.007); kit.ball(b, '#ffffff', 0.025, q * 0.045, 0.15, 0.1); kit.ball(b, '#16141c', 0.013, q * 0.045, 0.155, 0.12); for (let i = 0; i < 3; i++) kit.rod(b, dark, [q * 0.07, 0.07, 0.03 - i * 0.05], [q * 0.17, 0, 0.05 - i * 0.07], 0.01) }
    const claws = [-1, 1].map((q) => { const c = kit.live(l, q * 0.1 * s, 0.1 * s, 0.12 * s), k = kit.group(c); k.scale.setScalar(s); kit.rod(k, blue, [0, 0, 0], [q * 0.05, 0.02, 0.09], 0.02); kit.ball(k, blue, 0.06, q * 0.055, 0.03, 0.15, 0.035, 0.085); kit.ball(k, dark, 0.03, q * 0.02, 0.03, 0.17, 0.025, 0.06); return c })
    return { l, claws }
  }
  const guests = [0, 1, 2, 3, 4].map(() => crab(g, 0.8)), porter = doll(kit, g, '#8c2f3a', { hat: '#8c2f3a' }), arm = limb(kit, porter, '#8c2f3a', 1); kit.box(porter, '#e2b04a', 0.02, 0.18, 0.02, 0, 0.16, 0.1)
  porter.position.set(0.88, G, 0.32); porter.rotation.y = -0.6; porter.scale.setScalar(0.85)
  const dust = kit.live(g); for (let i = 0; i < 7; i++) kit.ball(dust, '#e3ded2', 0.12, Math.cos(i) * 0.13, 0.14 + 0.05 * (i % 3), Math.sin(i * 1.7) * 0.08); const ouch = [0, 1, 2].map((i) => { const s = kit.live(g); kit.ball(s, kit.lit('#ffd23f'), 0.035); return { s, i } })
  const inRoom = (i: number) => V(room(i), G + 0.03, -0.12), door = (i: number) => V(room(i), G, 0.34)
  secret('lobster', g, {
    seconds: 11.5,
    cues: [...[0.6, 1.5, 2.4].map((s, i): Cue => [s, () => sound.tune(['72:.5 76:.5', '74:.5 77:.5', '76:.5 79:.5'][i], { bpm: 260, voice: 'bell', vol: 0.1 })]), [4, () => sound.tune('60:.5 59:.5 58:1', { bpm: 200, voice: 'wood', vol: 0.15 })], ...Array.from({ length: 7 }, (_, i): Cue => [5.2 + i * 0.22, () => sound.note(50 + ((i * 5) % 11), { voice: 'wood', dur: 0.08, vol: 0.2 })]), [6.9, () => sound.glide(500, 130, { dur: 0.6, vol: 0.09 })], [8.2, () => sound.note(45, { voice: 'brass', dur: 0.25, vol: 0.12 })], [9.3, () => sound.tune('67:.5 72:1', { bpm: 200, voice: 'bell', vol: 0.1 })]],
    play(t) {
      const out = 1 - hold(t, 10.5, 10.95, 11.05, 11.4), fight = hold(t, 5.1, 5.3, 6.7, 6.9)
      guests.forEach(({ l, claws }, i) => {
        const still = t === 0 || t > 11, last = i === 4, n = last ? 3 : i, s = last ? 3.9 : 0.5 + i * 0.9, k = still ? (last ? 0 : 1) : ramp(t, s, s + 1), eaten = i === 3 && t > 6.8
        l.visible = still ? !last : t > s - 0.3 && !eaten && out > 0.02; const from = V(-0.85, -0.12, 0.74), a = door(n), b = inRoom(n)
        if (k < 0.7) l.position.lerpVectors(from, a, k / 0.7).setY(lerp(-0.12, G, ramp(k, 0.02, 0.2))); else l.position.lerpVectors(a, b, (k - 0.7) / 0.3)
        if (last && t > 4.9) l.position.set(room(3) + 0.05 * fight * Math.sin(t * 31), G + 0.03, lerp(-0.06 + 0.05 * fight * Math.cos(t * 27), 0.12, ramp(t, 6.9, 7.3))); if (i === 3 && fight > 0) l.position.set(room(3) - 0.05 * Math.sin(t * 31), G + 0.05, -0.14)
        l.rotation.y = k < 0.7 && !still ? 1.75 : k < 1 ? Math.PI : last ? lerp(Math.PI, 0, ramp(t, 6.9, 7.4)) : lerp(still ? 0 : Math.PI, 0, still ? 1 : ramp(t, s + 1.1, s + 1.5)); l.scale.setScalar((last && t > 6.8 ? 1.22 + 0.1 * boing(t, 8.2, 20, 4) : 1) * Math.max(0.01, out))
        claws.forEach((c, q) => { c.rotation.x = -0.5 * Math.abs(Math.sin(t * (fight && n === 3 ? 26 : 3) + q + i)) - (last ? 0.9 * hold(t, 7.4, 7.7, 9.8, 10.2) : 0); c.rotation.y = (q ? 1 : -1) * 0.25 * Math.sin(t * 4 + i) })
      })
      show(dust, fight, 1 + 0.25 * Math.sin(t * 40)); dust.position.set(room(3), G + 0.04, 0.05); dust.rotation.z = t * 6; ouch.forEach(({ s, i }) => { show(s, fight); const a = t * 9 + i * 2.1; s.position.set(room(3) + 0.32 * Math.cos(a), G + 0.36 + 0.12 * Math.sin(a * 1.3), 0.16) })
      arm.rotation.x = t > 0 && t < 5 ? -1.4 : -2.6 * hold(t, 7.2, 7.5, 9, 9.4); arm.rotation.z = 0.3 * Math.sin(t * 6) * hold(t, 7.2, 7.5, 9, 9.4); porter.rotation.y = lerp(-0.6, -1.3, hold(t, 5, 5.4, 9.6, 10)); porter.position.y = G + 0.1 * hop(t, 5.2, 5.6)
    },
    idle(t) { guests.forEach(({ l, claws }, i) => { l.visible = i < 4; claws.forEach((c, q) => (c.rotation.x = -0.5 * Math.max(0, Math.sin(t * 1.6 + i * 1.4 + q * 0.7)))) }) },
    focus: 0.09, look: [0, 0.45, 0.05], photo: 6,
  })
  void sparks
}

/** Finnøy: the weather stays outside. */
export function tomato({ kit, root, sound, secret }: World, [x, y, z]: Spot) {
  const g = kit.live(root, x, y, z), W = 0.78, D = 0.42, H = 0.42
  kit.box(g, '#c9b78f', W * 2, 0.03, D * 2); for (const a of [-1, 0, 1]) for (const b of [-1, 1]) { kit.rod(g, '#ffffff', [a * W, 0, b * D], [a * W, H, b * D], 0.014); kit.rod(g, '#ffffff', [a * W, H, b * D], [a * W, H + 0.26, 0], 0.014) } for (const b of [-1, 1]) kit.rod(g, '#ffffff', [-W, H, b * D], [W, H, b * D], 0.014); kit.rod(g, '#ffffff', [-W, H + 0.26, 0], [W, H + 0.26, 0], 0.014)
  const pane = kit.glass('#dcf3f2', 0.26); kit.box(g, pane, W * 2, H, 0.01, 0, 0, D); kit.box(g, pane, W * 2, H, 0.01, 0, 0, -D); for (const s of [-1, 1]) { kit.box(g, pane, 0.01, H, D * 2, s * W, 0, 0); const r = kit.box(g, pane, W * 2, 0.01, 0.5, 0, H + 0.13, s * D * 0.5); r.rotation.x = s * 0.55 }
  const lampy = kit.live(g); kit.box(lampy, kit.glow('#ffb0d8', '#fff1f6', 1.6), W * 1.8, 0.025, 0.05, 0, H + 0.12, -0.12); kit.halo(g, '#ff9ad0', 2.2, 0, 0.35, 0, { strength: 0.75 })
  for (const a of [-0.62, -0.42, 0.42, 0.62]) for (const b of [-0.24, 0.02]) { kit.rod(g, '#4f8a46', [a, 0.03, b], [a, 0.42, b], 0.012); for (let i = 0; i < 4; i++) kit.ball(g, i % 2 ? '#5fa650' : '#4d9446', 0.055, a + (i % 2 ? 0.035 : -0.035), 0.12 + i * 0.085, b, 0.035) }
  const fruit = Array.from({ length: 16 }, (_, i) => { const f = kit.live(g, [-0.62, -0.42, 0.42, 0.62][i % 4] + (i % 2 ? 0.04 : -0.04), 0.11 + 0.08 * Math.floor(i / 4), i % 3 ? 0.08 : -0.18), green = kit.live(f), red = kit.live(f); kit.ball(green, '#a9c84e', 0.04); kit.ball(red, '#e2362b', 0.05); return { green, red, i } })
  const lazy = doll(kit, g, '#ffd23f', { trousers: '#f0c09a', hair: '#e0b04a' }), seat = kit.live(g, 0, 0.13, 0.2); seat.rotation.x = -1; kit.box(seat, '#3fa7c0', 0.22, 0.56, 0.03, 0, -0.03, -0.115); kit.box(seat, '#3fa7c0', 0.22, 0.03, 0.12, 0, -0.035, -0.06); for (const [a, b] of [[0.16, 0.16], [-0.12, 0.36]]) for (const s of [-1, 1]) kit.rod(g, '#ffffff', [s * 0.1, 0.03, a], [s * 0.1, b - 0.06, a], 0.01); for (const s of [-1, 1]) kit.ball(lazy, '#22202b', 0.03, s * 0.038, 0.44, 0.075, 0.026, 0.015); kit.disk(lazy, '#f0d58a', 0.15, 0.015, 0, 0.5, 0, 0.15, 14); kit.disk(lazy, '#f0d58a', 0.085, 0.06, 0, 0.5, 0, 0.07, 12)
  const arms = [-1, 1].map((s) => limb(kit, lazy, '#ffd23f', s)), snack = kit.live(arms[1], 0.02, -0.23, 0); kit.ball(snack, '#e2362b', 0.05); kit.cone(snack, '#4f8a46', 0.03, 0.03, 0, 0.04, 0, 5)
  const DOWN = V(0, -1, 0), REST = new T.Quaternion(), PLUCK = new T.Quaternion().setFromUnitVectors(DOWN, V(1, 0.15, 0.1).normalize()), BITE = new T.Quaternion().setFromUnitVectors(DOWN, V(-0.4, 0.08, 0.75).normalize())
  const storm = kit.live(g), rain = kit.live(storm); for (const [u, v, r] of [[0, 0, 0.5], [0.6, -0.05, 0.4], [-0.6, -0.05, 0.42], [0.2, 0.2, 0.36]]) kit.ball(storm, '#76818f', r, u, v, 0, r * 0.6, r * 0.8); for (let i = 0; i < 44; i++) { const u = -1.2 + 2.4 * dice(i, 1), v = -0.7 + 1.4 * dice(i, 3), low = Math.abs(v) < D + 0.05 && Math.abs(u) < W + 0.05 ? 0.42 : 1.15, h = -0.3 - low * dice(i, 2); kit.rod(rain, '#cfe8f5', [u, h, v], [u - 0.04, h - 0.14, v], 0.011) }
  const ewe = sheep(kit, g); ewe.scale.setScalar(0.85)
  secret('tomato', g, {
    seconds: 10.5,
    cues: [[0.4, () => sound.hiss({ from: 2200, to: 2600, dur: 7, vol: 0.09 })], [1, () => sound.note(34, { voice: 'wood', dur: 1.3, vol: 0.25 })], [1.6, () => sound.tune('67:.5 r:.5 71:.5 74:.5 r:.5 72:.5 r:.5 69:.5 67:1 r:.5 64:.5 67:1.5', { bpm: 170, voice: 'wood', vol: 0.13 })], ...Array.from({ length: 8 }, (_, i): Cue => [2.2 + i * 0.32, () => sound.note(72 + [0, 2, 4, 7, 9, 12, 14, 16][i], { voice: 'glass', dur: 0.12, vol: 0.08 })]), [6.6, () => sound.hiss({ from: 1500, to: 700, dur: 0.12, vol: 0.15 })], [7.4, () => sound.glide(320, 260, { dur: 0.5, type: 'sawtooth', vol: 0.05 })]],
    play(t) {
      const bad = hold(t, 0.1, 1, 8.8, 9.8); show(storm, bad); storm.position.set(0.15 * Math.sin(t), 1.75, -0.2); rain.position.y = -((t * 4) % 0.3)
      fruit.forEach(({ green, red, i }) => { const s = 2.2 + i * 0.16, k = t === 0 ? 1 : 1 - ramp(t, 0.2, 0.7) + ramp(t, s, s + 0.4); show(red, k * (1 + 0.25 * hop(t, s, s + 0.5))); show(green, 1 - k) })
      lazy.position.set(0, 0.13, 0.2); lazy.rotation.x = -1; snack.visible = t > 5.4 && t < 6.6; arms[1].quaternion.slerpQuaternions(REST, PLUCK, ramp(t, 4.8, 5.3)); if (t > 5.4) arms[1].quaternion.slerpQuaternions(PLUCK, t < 6.6 ? BITE : REST, t < 6.6 ? ramp(t, 5.5, 6) : 1); if (t >= 6.6) arms[1].quaternion.slerpQuaternions(BITE, REST, ramp(t, 6.8, 7.3))
      // A sheep in the rain presses its nose against the glass.
      const come = ramp(t, 3, 4.4), go = ramp(t, 9.4, 10.2); const near = come * (1 - go); ewe.position.set(lerp(0.95, 0.4, near), 0.03 * Math.abs(Math.sin(t * 9)) * (near > 0 && near < 1 ? 1 : 0), lerp(0.76, 0.6, near)); ewe.rotation.y = lerp(2.4, 2.1, near) + 0.05 * Math.sin(t * 9) * hold(t, 6.6, 6.8, 8.6, 9); ewe.rotation.x = 0.1 * boing(t, 5, 30, 3)
    },
    idle(t) { lazy.rotation.z = 0.03 * Math.sin(t * 0.9); ewe.rotation.y = 2.4 + 0.3 * Math.sin(t * 0.5) },
    focus: 0.09, look: [0.05, 0.6, 0.1], photo: 6.2, walk: [[0, -6, 34], [10.5, 12, 32]],
  })
}

/** Sokndal, during the war: a rude word that everybody wanted. */
export function jossing({ kit, root, sound, sparks, secret }: World, [x, y, z]: Spot) {
  const g = kit.live(root, x, y, z); kit.area(g, '#b9b39c', [[-0.95, -0.35], [0.9, -0.4], [1, 0.35], [0, 0.55], [-0.95, 0.4]], { y: -0.4, h: 0.42 })
  kit.house(g, '#f4efe2', 0.62, -0.3, { w: 0.4, d: 0.42, h: 0.32, y: 0.02, turn: -0.25, chimney: true, roof: '#5f6b78' }); for (const s of [-1, 1]) kit.rod(g, '#6b4a35', [-0.62 + s * 0.24, 0, -0.22], [-0.62 + s * 0.24, 0.62, -0.22], 0.02); kit.box(g, '#8a6242', 0.6, 0.36, 0.03, -0.62, 0.26, -0.22)
  const note = () => { const n = kit.live(g); kit.sign(n, 'JØSSING', 0.085, 0, 0, 0, { bg: '#fff6df', ink: '#8c1f1f' }); return n }, poster = kit.sign(g, 'JØSSING!', 0.12, -0.62, 0.45, -0.2, { bg: '#fff6df', ink: '#8c1f1f' }); poster.rotation.z = 0.06
  const boss = doll(kit, g, '#4b4f45', { trousers: '#33362f', hat: '#33362f', hair: '#2b2024' }), arms = [-1, 1].map((s) => limb(kit, boss, '#4b4f45', s)), folk = [['#3f6f9a', 'x', '#e8c26a'], ['#c8553d', '', '#6d4630'], ['#5b7a4a', 'x', '#d9d4c8'], ['#e9b23b', '', '#3a2a20']].map(([c, s, h], i) => { const d = doll(kit, g, c, { skirt: s ? '#4a4658' : undefined, hair: h, scarf: i === 2 ? '#c8372d' : undefined }), n = note(); d.add(n); n.position.set(0, 0.26, 0.12); return { d, n, arm: limb(kit, d, c, 1) } })
  secret('jossing', g, {
    seconds: 11, solo: true, // a story from the war
    cues: [[0.8, () => sound.tune('48:.5 47:.5 46:1', { bpm: 170, voice: 'brass', vol: 0.09 })], [1.9, () => sound.note(60, { voice: 'wood', dur: 0.1, vol: 0.2 })], [3, () => sound.tune('67:.5 71:.5 74:1', { bpm: 210, voice: 'glass', vol: 0.11 })], ...[4.6, 5.5, 6.4].map((s, i): Cue => [s, () => sound.tune(['67:.5 72:.5', '69:.5 74:.5', '71:.5 76:.5'][i], { bpm: 250, voice: 'wood', vol: 0.14 })]), [7.6, () => { sound.glide(500, 160, { dur: 0.7, vol: 0.09 }); sparks.burst(inside(g, -0.35, 0.6, 0.15), { n: 22, colors: ['#fff6df', '#f2e6c8'], up: 1.6, speed: 0.7, gravity: 1.6, life: 1.8, size: 0.05 }) }], [8.2, () => sound.tune('60:.5 64:.5 67:.5 72:1.5', { bpm: 190, voice: 'brass', vol: 0.08 })]],
    play(t) {
      const on = hold(t, 0.1, 0.5, 10.3, 10.8); boss.visible = true; boss.position.set(lerp(-0.42, -0.14, hold(t, 1.2, 1.7, 2.4, 2.9)) - 0.75 * ramp(t, 8, 9.4) * (1 - ramp(t, 10.4, 10.9)), 0.02 + 0.04 * Math.abs(Math.sin(t * 11)) * hold(t, 8, 8.1, 9.3, 9.4), 0.18); boss.rotation.y = t > 8 && t < 10.4 ? -1.3 : 1.1
      arms.forEach((a, i) => { a.rotation.x = -1.5 * hold(t, 1.4, 1.7, 2.2, 2.5); a.rotation.z = (i ? 1 : -1) * 2.6 * hold(t, 7.3, 7.6, 8.1, 8.5) })
      folk.forEach(({ d, n, arm }, i) => { const s = i ? 3.7 + i * 0.9 : 1.9, come = i ? ramp(t, 2.9 + i * 0.6, 3.8 + i * 0.6) : 1; show(d, i ? hold(t, 2.8 + i * 0.6, 3.1 + i * 0.6, 9.75 + i * 0.25, 10 + i * 0.25) : 1, 0.92); const gone = i ? ramp(t, 9.2 + i * 0.25, 9.9 + i * 0.25) : 0, out = come * (1 - gone); d.position.set(i ? lerp(0.45, 0.12 + i * 0.26, out) : 0.12, 0.02 + (t > s + 0.2 && t < 9.6 ? 0.06 * Math.abs(Math.sin(t * 7 + i)) : 0), i ? lerp(0.05, 0.27 - 0.03 * i, out) : 0.22); d.rotation.y = i && gone > 0 ? Math.PI : i && come < 1 ? 0.6 : lerp(-0.9, 0, ramp(t, s, s + 0.6)); show(n, t > s && t < 10.4 ? pop(part(t, s, s + 0.25)) : 0); arm.rotation.x = -0.9 * hold(t, s + 0.5, s + 0.8, s + 1.6, s + 1.9); arm.rotation.z = -0.5 * hold(t, s + 0.5, s + 0.8, s + 1.6, s + 1.9) + 0.25 * Math.sin(t * 16) * hold(t, s + 0.7, s + 0.9, s + 1.5, s + 1.7) })
      void on
    },
    idle(t) { boss.rotation.y = 1.1 + 0.3 * Math.sin(t * 0.7) },
    focus: 0.085, look: [0.05, 0.4, 0], photo: 6.8,
  })
}
