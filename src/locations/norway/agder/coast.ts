// The three on the outer coast that everybody asks about: the lighthouse at Lindesnes, the restaurant Under, and a cabin with an aerial.
import * as T from 'three'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { World3D } from '@/engine/world'
import type place from './location'
import { TILE, WHITE, curve, sail, ship, size, skerry, spot, statue, type Cue } from './parts'

/** Each stands in a frame of its own, with the sea at y = 0. `turn` is how far the frame of Under is turned: when it comes out of the water it faces us. */
export function outerCoast({ kit, sound, sparks, secret, act, every, night }: World3D<keyof typeof place.secrets>, CAPE: T.Object3D, UNDER: T.Object3D, POST: T.Object3D, turn: number) {
  const splash = (at: T.Vector3, n = 26) => { sound.hiss({ from: 1500, to: 400, dur: 0.5, vol: 0.16 }); sparks.burst(at, { n, colors: ['#ffffff', '#bfeaf5'], up: 1.4, speed: 0.5, gravity: 4, size: 0.05 }) }
  skerry(kit, CAPE, -6.9, 6.1, 2.25, 0.31, 0, 23)
  const knoll = kit.hill(CAPE, -7, 5.8, 1.75, 0.95, { colors: ['#dcc4b2', '#cfb5a3', '#e4d2c2'], rough: 0.1, seed: 3 }), top = knoll(-7, 5.8)
  const cape = kit.live(CAPE, -7, top - 0.04, 5.8)
  const tower = kit.group(cape); tower.scale.setScalar(1.35)
  kit.disk(tower, '#b9b2a8', 0.62, 0.1, 0, -0.06, 0, 0.58)
  kit.lathe(tower, WHITE, [[0.42, 0], [0.4, 0.12], [0.33, 0.2], [0.24, 1.85], [0, 1.85]], 0, 0, 0, 20)
  kit.disk(tower, '#d2322c', 0.305, 0.36, 0, 0.72, 0, 0.283, 20)
  kit.disk(tower, '#d2322c', 0.36, 0.08, 0, 1.83, 0, 0.36, 20); kit.ring(tower, '#d2322c', 0.35, 0.016, 0, 2.06, 0).rotation.x = Math.PI / 2; for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; kit.rod(tower, '#d2322c', [Math.cos(a) * 0.35, 1.9, Math.sin(a) * 0.35], [Math.cos(a) * 0.35, 2.06, Math.sin(a) * 0.35], 0.012) }
  kit.disk(tower, kit.glow('#ffe39a', '#fff1c9', 2), 0.19, 0.36, 0, 1.91, 0, 0.19, 12); kit.disk(tower, '#d2322c', 0.25, 0.05, 0, 2.26, 0); kit.lathe(tower, '#d2322c', [[0.25, 0], [0.18, 0.14], [0, 0.22]], 0, 2.3, 0, 16); kit.ball(tower, '#d2322c', 0.05, 0, 2.56, 0)
  kit.box(tower, '#7a3f35', 0.17, 0.32, 0.06, 0, 0.04, 0.38); for (const y of [0.52, 1.3]) kit.box(tower, kit.window, 0.09, 0.14, 0.05, 0, y, 0.33 - y * 0.05)
  kit.halo(tower, '#ffe39a', 3, 0, 2.08, 0, { strength: 0.75 })
  kit.house(CAPE, WHITE, -8.2, 6.6, { w: 0.72, d: 0.85, h: 0.45, y: 0.24, roof: TILE, turn: 0.5 }); kit.house(CAPE, WHITE, -8.3, 5, { w: 0.6, d: 0.75, h: 0.42, y: 0.26, roof: TILE, turn: -0.3, chimney: false })
  const beams = kit.live(CAPE, -7, top + 2.77, 5.8), light = new T.MeshBasicMaterial({ color: '#ffeeb0', transparent: true, opacity: 0.2, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide })
  for (const s of [-1, 1]) { const c = kit.mesh(beams, new T.ConeGeometry(0.62, 6, 18, 1, true).translate(0, -3, 0), light); c.rotation.z = s * Math.PI / 2 }
  let sweep = 0
  every((t) => { beams.visible = night() > 0.3 || sweep > 0; light.opacity = Math.max(0.2 * night(), 0.3 * sweep); beams.rotation.y = -t * 0.55 })
  // 1656, and the fire that came after.
  const old = kit.live(cape, 1.35, -0.62, 0.9), cabin = kit.live(old)
  for (const [x, z] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) kit.rod(cabin, '#7d5534', [x * 1.3, 0, z * 1.3], [x, 0.95, z], 0.035)
  for (const y of [0.05, 0.42]) kit.box(cabin, '#a87a4c', 0.5, 0.32, 0.5, 0, y, 0); kit.box(cabin, '#8a5f3a', 0.58, 0.05, 0.58, 0, 0.93, 0); kit.cone(cabin, '#6b4a35', 0.48, 0.32, 0, 1.36, 0, 4).rotation.y = Math.PI / 4; for (const [x, z] of [[-0.23, -0.23], [0.23, -0.23], [-0.23, 0.23], [0.23, 0.23]]) kit.rod(cabin, '#7d5534', [x, 0.95, z], [x, 1.38, z], 0.022)
  const candles = kit.live(cabin, 0, 0.98, 0); for (let i = 0; i < 9; i++) { const x = ((i % 3) - 1) * 0.14, z = (Math.floor(i / 3) - 1) * 0.14; kit.rod(candles, '#fff6dc', [x, 0, z], [x, 0.12, z], 0.018); kit.ball(candles, kit.lit('#ffc24a'), 0.024, x, 0.16, z, 0.04) }
  const grate = kit.live(old); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; kit.rod(grate, '#33323c', [Math.cos(a) * 0.17, 0, Math.sin(a) * 0.17], [Math.cos(a) * 0.3, 0.5, Math.sin(a) * 0.3], 0.025) } kit.ring(grate, '#33323c', 0.3, 0.025, 0, 0.48, 0).rotation.x = Math.PI / 2; for (let i = 0; i < 7; i++) kit.ball(grate, i % 2 ? '#26242c' : '#3a353f', 0.1, 0.16 * Math.cos(i * 2.1), 0.32 + 0.03 * (i % 3), 0.16 * Math.sin(i * 2.1))
  const blaze = [0, 1, 2, 3, 4].map((i) => { const g = kit.live(grate, 0.13 * Math.cos(i * 1.26), 0.36, 0.13 * Math.sin(i * 1.26)); kit.cone(g, kit.lit(i % 2 ? '#ff8a2a' : '#ff5a24'), 0.15, 0.85, 0, 0, 0, 7); kit.cone(g, kit.lit('#ffe27a'), 0.09, 0.5, 0, 0, 0.06, 7); return g }), blush = kit.halo(grate, '#ff9a3a', 2.6, 0, 0.8, 0, { always: true, strength: 0.55 })
  const keeper = kit.person(old, 0.6, 0.02, 0.1, { coat: '#2f4468', trousers: '#3b3530', hair: '#d8d8d8', size: 1.35, turn: -1.4 }), spade = kit.live(keeper.armR, 0.03, -0.14, 0); kit.rod(spade, '#a87a4c', [0, 0, -0.1], [0, 0, 0.3], 0.016); kit.box(spade, '#4a4852', 0.13, 0.02, 0.15, 0, -0.01, 0.36)
  const trader = ship(kit, cape, '#7a4a35', '#fff3d6', 1.7, 1.15), wrong = curve([[4.6, 8.4], [3.6, 6.5], [2.15, 4.75]], -top + 0.05), FREE = 0.68, off = wrong.getPointAt(FREE), ahead = wrong.getTangentAt(FREE), right = curve([[off.x, off.z], [off.x + ahead.x * 0.5, off.z + ahead.z * 0.5], [1.4, 5.1], [0, 4.7], [-1.8, 3.9]], -top + 0.05)
  const reef = kit.live(CAPE, -5.35, 0, 9.7); kit.ball(reef, '#a99184', 0.35, 0, 0.02, 0, 0.17, 0.26); kit.ball(reef, '#dcc4b2', 0.22, 0.12, 0.1, 0.03, 0.13)
  act('lindesnes', cape, {
    seconds: 11,
    cues: [
      [0.4, () => sound.tune('79:.25 81:.25 83:.25 86:.5', { voice: 'glass', bpm: 160 })],
      [3, () => { sound.note(36, { voice: 'wood', vol: 0.3 }); sound.hiss({ from: 400, to: 120, dur: 0.6, vol: 0.22 }); splash(spot(cape, 1.75, 0.2 - top, 4.1), 18) }],
      [3.5, () => sound.tune('62:.5 60:.5 57', { voice: 'brass', bpm: 170 })],
      [4.2, () => sound.hiss({ from: 2600, to: 1200, dur: 0.3, vol: 0.12 })],
      [5.6, () => { sound.hiss({ from: 300, to: 900, dur: 1.4, vol: 0.24 }); sparks.burst(spot(old, 0, 0.7, 0), { n: 34, colors: ['#ffb03a', '#ff6a2a', '#ffe27a'], up: 2.4, speed: 0.6, gravity: 1 }) }],
      ...[6.3, 7.1, 7.9].map((s): Cue => [s, () => { sound.note(50, { voice: 'wood', dur: 0.2 }); sparks.burst(spot(old, 0, 0.8, 0), { n: 10, colors: ['#ffb03a', '#ffe27a'], up: 1.8, speed: 0.4, gravity: 1 }) }]),
      [8.4, () => sound.note(48, { voice: 'brass', dur: 1.2, vol: 0.14 })],
    ],
    play(t) {
      size(cabin, t > 0 ? pop(part(t, 0.1, 0.5)) * (1 - ramp(t, 4.6, 5)) : 0); size(candles, 1 - ramp(t, 4.1, 4.3))
      size(grate, t > 5 ? pop(part(t, 5, 5.35)) * (1 - ramp(t, 10.3, 10.8)) : 0)
      const fire = hold(t, 5.5, 5.9, 9.9, 10.3); blaze.forEach((f, i) => size(f, fire * (0.95 + 0.22 * Math.sin(t * 15 + i * 2) + 0.35 * [6.3, 7.1, 7.9].reduce((v, s) => v + hop(t, s, s + 0.6), 0)))); blush.visible = fire > 0.05
      sweep = hold(t, 9, 9.4, 10.2, 10.7)
      if (t < 7) sail(trader, wrong, ramp(t, 0.1, 3.4) - (1 - FREE) * ramp(t, 6, 7)); else sail(trader, right, ramp(t, 7, 10.4)) // stern first off the rock, and then round it
      size(trader, t > 0 ? part(t, 0, 0.4) * (1 - ramp(t, 9.9, 10.5)) : 0); trader.rotation.z = 0.2 * hold(t, 3, 3.1, 5.8, 6.4); trader.rotation.x = 0.14 * boing(t, 3, 14, 2.5)
      size(keeper.g, t > 0 ? 1.35 * part(t, 0.3, 0.6) * (1 - ramp(t, 10.3, 10.8)) : 0)
      keeper.g.rotation.y = lerp(0.9, -1.4, ramp(t, 4.3, 4.7)); const dig = [6.1, 6.9, 7.7].reduce((v, s) => v + hop(t, s, s + 0.5), 0)
      keeper.armR.rotation.x = -0.5 - 1.3 * dig; keeper.armL.rotation.x = -0.4 - 1.2 * dig; keeper.armL.rotation.z = -2.2 * hold(t, 3.2, 3.4, 4.2, 4.5); keeper.g.rotation.x = 0.2 * dig; spade.visible = t > 5
      if (t <= 0) { keeper.armR.rotation.x = keeper.armL.rotation.x = 0 }
    },
    focus: 0.13, look: [1.4, 1.3, 0.8],
  })

  // ---------- Under ----------
  // It slips into the water at Båly, north-east of the lighthouse. The dining room is under the sea, until the show lifts a slice of it out.
  const REST = 0.34, under = kit.live(UNDER, -1.5, REST, 12), slice = kit.live(under), glimmer = kit.halo(UNDER, '#ff9438', 2.6, -1.5, 0.75, 12.6, { strength: 0.4 })
  const concrete = '#8d8a88', dark = '#6e6b6a'
  {
    const tubeOf = (z0: number, y0: number, z1: number, y1: number, w: number, h: number) => { const len = Math.hypot(z1 - z0, y1 - y0), b = kit.box(under, concrete, w, h, len, 0, 0, 0); b.position.set(0, (y0 + y1) / 2 - h / 2, (z0 + z1) / 2); b.rotation.x = -Math.atan2(y1 - y0, z1 - z0) }
    tubeOf(-3.3, 0.72, 0.5, -1.15, 1.25, 0.95)
    const lean = kit.group(under, 0, 1.27, -3.3); lean.rotation.x = Math.atan2(1.87, 3.8)
    for (let i = 0; i < 5; i++) kit.box(lean, dark, 1.27, 0.02, 0.05, 0, 0.0, 0.3 + i * 0.62)
    const name = kit.sign(lean, 'UNDER', 0.32, 0, 0.045, 1.25, { bg: '#8d8a88', ink: '#ffffff', font: '700 88px sans-serif' }); name.rotation.x = -Math.PI / 2
    for (let i = 0; i < 16; i++) kit.ball(lean, i % 3 ? '#2f4a6b' : '#5f8f4a', 0.07, (dice(i, 3) < 0.5 ? -1 : 1) * (0.5 + 0.14 * dice(i, 4)), 0.01, 1.7 + 0.9 * dice(i, 5), 0.04)
    kit.box(under, dark, 0.44, 0.5, 0.06, 0, 0.52, -3.75).rotation.x = 0.46
    kit.box(under, '#caa574', 0.6, 0.05, 0.7, 0, 0.32, -4)
    kit.box(under, concrete, 3.3, 0.22, 1.35, 0, -0.62, 0.85); kit.box(under, concrete, 3.3, 0.2, 1.35, 0, -1.92, 0.85); for (const s of [-1, 1]) kit.box(under, concrete, 0.22, 1.4, 1.35, s * 1.54, -1.8, 0.85)
    kit.box(under, kit.lit('#d98f4e'), 2.9, 1.1, 0.05, 0, -1.74, 0.42); kit.box(under, '#a87a4c', 2.9, 0.04, 1, 0, -1.72, 0.9)
    for (const x of [-0.75, 0.75]) { kit.box(under, '#ffffff', 0.62, 0.05, 0.34, x, -1.45, 1.05); kit.disk(under, '#7d5534', 0.05, 0.27, x, -1.72, 1.05) }
    kit.disk(slice, '#d9c9a0', 2.75, 0.16, 0, -2.3, 1); for (const [x, z, h] of [[-2.2, 1.9, 0.8], [2.25, 1.8, 0.65], [-1.9, 2.5, 0.5], [1.7, 2.8, 0.55], [2.4, 1.2, 0.9]]) { kit.ball(slice, '#7d6f66', 0.22, x, -2.1, z, 0.15); for (const s of [-0.09, 0.05, 0.13]) kit.rod(slice, s > 0 ? '#5f8f4a' : '#9a7a35', [x + s, -2.1, z], [x + s * 2.4, -2.1 + h, z + s], 0.035) }
    kit.disk(slice, kit.glass('#59b8dc', 0.27), 2.75, 2.12, 0, -2.16, 1, 2.75, 48)
  }
  const eaters = [[-1.05, '#c43b5c'], [-0.45, '#3b7ea1'], [0.45, '#e9b23b'], [1.05, '#5b9a78']].map(([x, c], i) => { const g = kit.person(under, x as number, -1.7, 0.95, { coat: c as string, hair: ['#6d4630', '#2b2024', '#d8d8d8', '#e0b04a'][i], skin: i === 1 ? '#8d5a3b' : undefined, size: 1.35 }); g.g.rotation.y = 0.1; return g })
  const dining = kit.live(under); ([[-1.05, '#c43b5c'], [-0.45, '#3b7ea1'], [0.45, '#e9b23b'], [1.05, '#5b9a78']] as const).forEach(([x, coat], i) => statue(kit, dining, x, -1.7, 0.95, { coat, hair: ['#6d4630', '#2b2024', '#d8d8d8', '#e0b04a'][i], skin: i === 1 ? '#8d5a3b' : undefined, size: 1.35, turn: 0.1 }))
  const waiter = kit.person(under, 0, -1.7, 0.75, { coat: '#ffffff', trousers: '#2b2430', hair: '#2b2024', size: 1.5 }), dish = kit.live(waiter.g, 0, 0.29, 0.22); kit.disk(dish, '#e8edf0', 0.15, 0.02)
  const dome = kit.live(dish, 0, 0.02, 0); kit.lathe(dome, '#c5d0d6', [[0.13, 0], [0.12, 0.06], [0.06, 0.12], [0, 0.135]], 0, 0, 0, 14); kit.ball(dome, '#e2b04a', 0.02, 0, 0.145, 0)
  const meal = kit.live(dish, 0, 0.055, 0); kit.ball(meal, '#ff8f6b', 0.12, 0, 0, 0, 0.035, 0.04); kit.cone(meal, '#ff8f6b', 0.055, 0.08, -0.17, 0, 0, 4).rotation.z = -Math.PI / 2
  const fish = (['#8fa36a', '#d98a4a', '#6f93b8', '#e6c25a', '#b9c7cf'] as const).map((c) => { const g = kit.live(under); kit.ball(g, c, 0.3, 0, 0, 0, 0.14, 0.09); kit.ball(g, '#f7f1df', 0.24, 0.02, -0.045, 0, 0.09, 0.085); const tail = kit.live(g, -0.27, 0, 0); kit.cut(tail, c, [[0, 0], [-0.17, 0.13], [-0.12, 0], [-0.17, -0.13]], 0.03); kit.cut(g, c, [[-0.1, 0.1], [0.08, 0.12], [-0.08, 0.22]], 0.02); for (const s of [-1, 1]) { kit.ball(g, '#ffffff', 0.04, 0.2, 0.035, s * 0.065); kit.ball(g, '#1f181a', 0.022, 0.215, 0.037, s * 0.092) } return { g, tail } })
  const swim = (i: number, t: number) => { const a = t * 0.45 + i * 1.26; return new T.Vector3(Math.cos(a) * (1.5 + 0.15 * (i % 3)), -1.45 + 0.22 * i + 0.06 * Math.sin(t + i), 2.55 + Math.sin(a) * 0.5) }
  const drip = (n: number) => { for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; sparks.burst(spot(under, Math.cos(a) * 2.6, -1.9, 1 + Math.sin(a) * 2.6), { n, colors: ['#ffffff', '#bfeaf5'], up: 0.7, speed: 0.6, gravity: 5, size: 0.08 }) } }
  const seat: [number, number][] = [[-1.05, -1.2], [-0.5, -0.88], [0, -1.32], [0.52, -0.88], [1.05, -1.2]]
  act('under', under, {
    seconds: 11.4,
    cues: [
      [0.1, () => { sound.glide(110, 260, { dur: 1.3, type: 'triangle', vol: 0.12 }); sound.hiss({ from: 400, to: 1500, dur: 1.4, vol: 0.18 }) }], [0.9, () => drip(8)], [1.4, () => drip(6)], [11, () => splash(spot(under, 0, -0.3, 0.9), 30)],
      [0.4, () => sound.tune('72 69 65 60', { voice: 'glass', bpm: 150 })],
      ...seat.map((_, i): Cue => [1.6 + i * 0.35, () => sound.glide(300 + i * 40, 500 + i * 50, { dur: 0.15, vol: 0.09 })]),
      [6.2, () => { sound.note(84, { voice: 'bell' }); sound.note(88, { voice: 'bell', delay: 0.1 }) }],
      [6.8, () => { sound.glide(900, 200, { dur: 0.5 }); sound.hiss({ from: 900, to: 300, dur: 0.6, vol: 0.15 }); sparks.burst(spot(under, 0, -1.1, 2), { n: 34, colors: ['#ffffff', '#cdeefa'], up: 1.2, speed: 1.4, gravity: -1.6, size: 0.05 }) }],
    ],
    play(t) {
      const lift = ramp(t, 0.1, 1.5) * (1 - ramp(t, 9.9, 11.1)); under.position.set(-1.5 - 4.2 * lift, REST + 2.05 * lift, 12 + 4.5 * lift); under.rotation.y = -turn * lift; slice.visible = t > 0; glimmer.visible = t <= 0 // out to open water, and round to face us
      dining.visible = t <= 0; eaters.forEach((e) => (e.g.visible = t > 0)); const flee = part(t, 6.8, 7.6), home = ramp(t, 8.6, 10)
      fish.forEach(({ g, tail }, i) => {
        g.visible = t > 0
        const base = swim(i, t), a = t * 0.45 + i * 1.26, here = new T.Vector3(seat[i][0], seat[i][1] + 0.03 * Math.sin(t * 3 + i), 1.95), k = ramp(t, 0.9 + i * 0.35, 2 + i * 0.35)
        const free = Math.atan2(-Math.cos(a) * 0.5, -Math.sin(a) * 1.5)
        const run = new T.Vector3(here.x + [-1, -0.9, 0.5, 0.9, 1][i], here.y + [0, 0.5, 0.55, 0.5, 0][i], 2.4)
        g.position.copy(base).lerp(here, t > 0 ? k * (1 - home) : 0); if (flee > 0) g.position.copy(here).lerp(run, ramp(flee, 0, 1)).lerp(base, home)
        const face = Math.PI / 2 + (i - 2) * 0.12
        g.rotation.y = flee > 0 ? lerp(i < 2 ? Math.PI : 0, free, home) : lerp(free, face, k); tail.rotation.y = 0.5 * Math.sin((flee > 0 && flee < 1 ? 5 : 1) * t * 7 + i)
      })
      const show = ramp(t, 3.6, 4.6) * (1 - ramp(t, 8.8, 9.3))
      waiter.g.visible = t > 3.5 && t < 9.3; waiter.g.position.set(0, -1.7, lerp(0.55, 0.98, show)); waiter.g.scale.setScalar(1.5 * Math.max(0.01, show)); waiter.armL.rotation.x = waiter.armR.rotation.x = -1.2
      const open = hold(t, 6.1, 6.4, 8.4, 8.7); dome.position.set(0.12 * open, 0.02 + 0.22 * open, 0); dome.rotation.z = -0.5 * open
      eaters.forEach((e, i) => { const wave = hold(t, 2.8 + i * 0.15, 3.1, 5.2, 5.6); e.armR.rotation.z = (2.3 + 0.3 * Math.sin(t * 12)) * wave; e.head.rotation.y = 0.35 * Math.sin(t * 1.5 + i) * part(t, 0, 0.5) * (1 - part(t, 9.4, 9.9)); const shock = hold(t, 7, 7.2, 8.4, 8.8); e.armL.rotation.z = -2.2 * shock; if (shock) e.armR.rotation.z = 2.2 * shock })
    },
    focus: 0.11, look: [0, -0.4, 1],
  })

  // ---------- the cabin with the aerial ----------
  skerry(kit, POST, -1.7, 2.5, 0.95, 0.3, 0.7, 27)
  const post = kit.live(POST, -1.7, 0.32, 2.4)
  kit.house(post, '#8f3a30', -0.2, -0.15, { w: 0.62, d: 0.66, h: 0.42, roof: '#4e5a52', pitch: 0.55 })
  const mast = kit.live(post, -0.36, 0.55, -0.1); kit.rod(mast, '#50545e', [0, -0.15, 0], [0, 1, 0], 0.018); for (const [y, w] of [[0.95, 0.22], [0.78, 0.34], [0.61, 0.46]]) kit.rod(mast, '#50545e', [-w / 2, y, 0], [w / 2, y, 0], 0.014)
  const lamp = kit.live(mast, 0, 1.03, 0); kit.ball(lamp, kit.lit('#ff5a4a'), 0.045)
  const watch = kit.person(post, 0.42, 0, 0.2, { coat: '#5d6250', trousers: '#4b4438', hair: '#4a3626', size: 1.35, turn: 1 }); kit.disk(watch.head, '#4b4438', 0.1, 0.035, 0, 0.12, 0.01)
  const glasses = kit.live(watch.head, 0, 0.07, 0.1); for (const s of [-1, 1]) { const g = kit.disk(glasses, '#26262e', 0.026, 0.1, s * 0.034, 0, 0, 0.032, 10); g.rotation.x = Math.PI / 2 }
  const greys = [2.9, 2.2].map((len) => {
    const g = kit.boat(post, 0, 0, { color: '#7c8791', len, cabin: '' }), u = len / 2.9
    kit.box(g, '#929ca5', 1.1 * u, 0.2 * u, 0.42 * u, -0.1 * u, 0.3 * u, 0); kit.box(g, '#929ca5', 0.34 * u, 0.62 * u, 0.3 * u, 0.25 * u, 0.45 * u, 0); kit.disk(g, '#6b757e', 0.14 * u, 0.42 * u, -0.22 * u, 0.48 * u, 0); kit.rod(g, '#6b757e', [0.25 * u, 1 * u, 0], [0.25 * u, 1.45 * u, 0], 0.02)
    for (const [x, y, s] of [[0.72, 0.32, 1], [0.5, 0.42, 1], [-0.72, 0.32, -1], [-0.95, 0.3, -1]]) { kit.box(g, '#a1aab2', 0.22 * u, 0.12 * u, 0.26 * u, x * u, y * u, 0); for (const z of [-0.06, 0.06]) kit.rod(g, '#6b757e', [x * u, (y + 0.07) * u, z * u], [(x + s * 0.32) * u, (y + 0.09) * u, z * u], 0.02) }
    return g
  })
  const lane = curve([[-2.1, -6.7], [-3.3, -3.1], [-4.4, 0.5], [-5.3, 4.5], [-5.2, 7.5]], -0.3) // on the open sea side; there is land in front
  const waves = [0, 1, 2].map(() => { const g = kit.live(mast, 0, 1.03, 0); kit.ring(g, kit.lit('#ffe9a8'), 0.4, 0.018); return g })
  secret('lookout', post, {
    seconds: 11.5,
    cues: [
      [0.3, () => { sound.note(33, { voice: 'organ', dur: 5, vol: 0.12 }) }],
      [6.2, () => sound.note(45, { voice: 'wood' })],
      ...[0, 0.12, 0.24, 0.5, 0.62, 0.88, 1, 1.12, 1.4, 1.52, 1.8, 1.92, 2.04].map((s): Cue => [7.1 + s, () => sound.note(86, { voice: 'glass', dur: 0.08, vol: 0.07 })]),
      [10, () => sound.note(57, { voice: 'organ', dur: 1.2, vol: 0.08 })],
    ],
    play(t) {
      greys.forEach((g, i) => { sail(g, lane, part(t, 0.1 + i * 2, 7.2 + i * 2)); size(g, t > 0 ? part(t, 0.1 + i * 2, 0.7 + i * 2) * (1 - ramp(t, 6.4 + i * 2, 7.2 + i * 2)) : 0) })
      const spy = hold(t, 0.8, 1.1, 4.8, 5.1), duck = hold(t, 3.4, 3.7, 4.4, 4.7), walk = ramp(t, 5.2, 6.1), inside = t > 6.1 && t < 10.4
      watch.g.visible = !inside; watch.g.scale.setScalar(1.35 * (t > 10.4 ? part(t, 10.4, 10.8) + 0.01 : 1 - 0.5 * ramp(t, 5.9, 6.1)))
      watch.g.position.set(t > 10.4 ? 0.42 : lerp(0.42, -0.2, walk), -0.12 * duck, t > 10.4 ? 0.2 : lerp(0.2, 0.44, Math.min(1, walk * 4)) - 0.16 * ramp(walk, 0.8, 1))
      watch.g.rotation.y = t > 10.4 ? 1 : lerp(lerp(-2.5, -0.8, part(t, 0.8, 5)), -1.6, ramp(t, 5, 5.3)) ; if (t <= 0) watch.g.rotation.y = 1
      watch.armL.rotation.x = watch.armR.rotation.x = -2.35 * spy; glasses.visible = spy > 0.5; watch.legL.rotation.x = 0.6 * Math.sin(t * 13) * hold(t, 5.2, 5.4, 5.9, 6.1); watch.legR.rotation.x = -watch.legL.rotation.x
      const send = hold(t, 6.3, 6.8, 9.7, 10.2); mast.position.y = 0.55 + 0.45 * send; lamp.visible = send > 0.9 && Math.sin(t * 21) > -0.2
      waves.forEach((g, i) => { const k = send > 0.9 ? ((t - 7) * 0.7 + i / 3) % 1 : 0; g.visible = k > 0.02; g.scale.setScalar(0.3 + 3 * k); g.rotation.y = 0.1; g.position.y = 1.03 })
    },
    solo: true, focus: 0.13, look: [-1.2, 1.2, 0.8], photo: 3.6,
  })
}
