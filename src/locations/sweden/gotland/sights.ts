// What the big things on the map do when somebody reads about them.
import * as T from 'three'
import { TAU, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import type { World3D } from '@/engine/world'
import { doll, face, limb, show } from '../shared'
import { CHURCHES, ground } from './ground'
import { GRASS, LIME, STONE, around, cathedral, church, dogRock, giantChoir, guillemot, light, rauk, rock, ruin, sheep, stepped } from './models'

export type Cue = [number, () => void]
export type Stage = Pick<World3D, 'kit' | 'root' | 'sound' | 'sparks' | 'act' | 'secret'>
export const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z)

export function sights({ kit, root, sound, sparks, act }: Stage) {
  const land = ground(), { spot, floor } = land

  // ---------- the raukar ----------
  {
    const s = spot('raukar'), g = kit.live(root, s.x, s.y, s.z), LOW = -s.y
    const stones = kit.live(g); for (const [x, z, h, i] of [[-0.62, -0.18, 0.78, 1], [-0.22, -0.5, 1.0, 2], [0.24, -0.42, 0.7, 3], [0.62, -0.3, 0.86, 4], [-0.8, 0.28, 0.46, 5], [-0.12, 0.02, 0.5, 6], [0.86, 0.1, 0.4, 7], [0.0, -0.85, 0.5, 9]] as const) rauk(kit, stones, x, z, h, i)
    dogRock(kit, stones, 0.66).position.set(0.3, 0, 0.3); for (let i = 0; i < 26; i++) { const a = dice(i, 1) * TAU, r = 0.35 + 0.6 * dice(i, 2); kit.ball(g, STONE[i % 4], 0.035 + 0.03 * dice(i, 3), Math.cos(a) * r, 0, Math.sin(a) * r, 0.025) }
    const cast = kit.live(g), sea = kit.live(cast), TOP = 1.32; kit.disk(sea, kit.glass('#4fe0d6', 0.24), 1.45, 1, 0, 0, 0, 1.45, 40)
    // The reef: lumps that were alive, and the same lumps when they had turned to stone.
    const at: P3x[] = []; for (const [n, r, y] of [[9, 0.86, 0], [8, 0.7, 0.32], [6, 0.42, 0.04], [5, 0.42, 0.62], [2, 0.14, 0.72]]) for (let i = 0; i < n; i++) { const a = (i / n) * TAU + y * 3; at.push([Math.cos(a) * r, y, Math.sin(a) * r]) }
    const CORAL = ['#ff7f78', '#ffb347', '#d968b4', '#8fd05f', '#ffd08a'], lumps = at.map(([x, y, z], i) => {
      const q = kit.live(cast), dead = kit.live(q), alive = kit.live(q), form: [number, number][] = [[0.24, -0.05], [0.31, 0.08], [0.28, 0.22], [0.16, 0.33]]
      rock(kit, dead, form, i + 20, { rough: 0.14, sides: 9 }); rock(kit, alive, form, i + 20, { rough: 0.14, sides: 9, colors: [CORAL[i % 5], CORAL[(i + 1) % 5]] })
      if (i % 3 === 0) for (let k = 0; k < 5; k++) kit.rod(alive, '#f2a7a0', [0, 0.26, 0], [Math.cos(k * 1.26) * 0.13, 0.46, Math.sin(k * 1.26) * 0.13], 0.024); else if (i % 3 === 1) for (let k = 0; k < 4; k++) kit.ball(alive, '#f0c35c', 0.07, Math.cos(k * 1.6) * 0.13, 0.31, Math.sin(k * 1.6) * 0.13)
      else for (const [u, v] of [[0.05, 0], [-0.07, 0.06]]) { kit.rod(alive, '#efe3c8', [u, 0.28, v], [u, 0.52, v], 0.013); for (let k = 0; k < 6; k++) kit.rod(alive, '#c86f9c', [u, 0.52, v], [u + Math.cos(k * 1.05) * 0.07, 0.62, v + Math.sin(k * 1.05) * 0.07], 0.011) }
      return { q, dead, alive, x, y, z, wave: i > 27 ? 1 : i % 3, a: Math.atan2(z, x) }
    }), HIT = [8.2, 9.3, 10.4]
    // Long straight shells with somebody inside: the sharks of their time.
    const shells = [0, 1, 2, 3, 4].map((i) => { const o = kit.live(cast), c = kit.cone(o, ['#f4e6c4', '#e9b98f', '#f0d9a0'][i % 3], 0.05, 0.34, 0, 0, 0, 9); c.rotation.z = Math.PI / 2; for (let k = 0; k < 3; k++) { const r = kit.ring(o, '#b0703f', 0.045 - k * 0.011, 0.007, -0.06 - k * 0.08, 0, 0); r.rotation.y = Math.PI / 2 } kit.ball(o, '#d98a72', 0.045, 0.03, 0, 0); for (let k = 0; k < 5; k++) kit.rod(o, '#d98a72', [0.05, 0, 0], [0.15, Math.cos(k * 1.26) * 0.035, Math.sin(k * 1.26) * 0.035], 0.008); return o })
    const waves = HIT.map(() => { const o = kit.live(cast), m = kit.ball(o, '#5cc4c4', 0.95, 0, 0, 0, 0.16, 0.14); m.name = 'wave'; kit.ball(o, '#ffffff', 0.9, 0, 0.11, 0.04, 0.06, 0.09); return o }), ewe = sheep(kit, cast, 0.95, 0)
    act('raukar', g, {
      seconds: 14.5,
      cues: [[0.3, () => sound.glide(180, 420, { dur: 1.2, vol: 0.07 })], [1.7, () => sound.tune('72:.5 76:.5 79:.5 84:.5 83:.5 79:.5 76:1', { bpm: 150, voice: 'glass', vol: 0.12 })], [4.2, () => sound.tune('74:.5 77:.5 81:.5 86:1', { bpm: 150, voice: 'glass', vol: 0.09 })], [6, () => sound.glide(420, 120, { dur: 1.3, vol: 0.08 })], ...HIT.map((q): Cue => [q, () => { sound.hiss({ from: 1500, to: 200, dur: 1, vol: 0.3 }); sound.note(33, { voice: 'wood', dur: 0.4, vol: 0.22 }); sparks.burst(V(s.x, s.y + 0.35, s.z - 0.6), { n: 50, colors: ['#ffffff', '#bfeeee', '#e2dac6'], up: 1.7, speed: 1.2 }) }]), [12.9, () => { for (const d of [0, 0.22]) sound.glide(330 - d * 100, 170, { dur: 0.12, vol: 0.13, delay: d }) }], [13.3, () => sound.glide(520, 400, { dur: 0.4, vol: 0.06 })]],
      play(t) {
        // A warm sea, then no sea, then only stone and the waves. What is left at the end is what stands here.
        cast.visible = t > 0; const up = hold(t, 0.2, 1.4, 6.1, 7.2); sea.visible = up > 0.01; sea.position.y = LOW; sea.scale.set(1, Math.max(0.01, up * TOP), 1)
        stones.visible = t < 0.9 || t > 7.8
        lumps.forEach(({ q, dead, alive, x, y, z, wave, a }, i) => {
          const born = pop(part(t, 0.5 + i * 0.03, 1.1 + i * 0.03)), hit = HIT[wave] + 0.12 * dice(i, 6), k = part(t, hit, hit + 0.9); show(q, t < 0.5 ? 0 : k < 1 ? born * (1 - 0.6 * k) : 0, 1.05); q.position.set(x + Math.cos(a) * 0.75 * k, y + 0.35 * k - (y + 0.75) * k * k, z + Math.sin(a) * 0.5 * k + 0.35 * k); q.rotation.set(k * 3, 0, k * 2)
          const stone = 6.3 + (1 - y) * 0.4 + 0.3 * dice(i, 8); alive.visible = t < stone; dead.visible = t >= stone; alive.rotation.z = 0.04 * Math.sin(t * 2 + i)
        })
        shells.forEach((o, i) => { const a = t * (0.5 + 0.06 * i) + i * 1.3, r = 1.0 + 0.1 * (i % 3); show(o, hold(t, 1.4 + i * 0.12, 1.8 + i * 0.12, 5.6, 6.2), 1); o.position.set(Math.cos(a) * r, 0.55 + 0.13 * i + 0.05 * Math.sin(t * 2 + i), Math.sin(a) * r); o.rotation.y = -a - Math.PI / 2 })
        waves.forEach((o, i) => { const k = part(t, HIT[i] - 1, HIT[i] + 0.25); show(o, Math.sin(Math.PI * Math.min(1, k * 1.02)) ** 0.5, 1); o.visible &&= k > 0 && k < 1; o.position.set(0, LOW + 0.02, lerp(-1.9, -0.75, k)); o.scale.y *= 1 + 1.1 * k })
        const walk = ramp(t, 11, 12.6), back = ramp(t, 13.4, 14.3); show(ewe, hold(t, 11, 11.3, 14, 14.4), 0.95); ewe.position.set(lerp(1.25, 0.84, walk) + 0.4 * back, 0.02 + 0.02 * Math.abs(Math.sin(t * 12)) * (walk < 1 || back > 0 ? 1 : 0) + 0.16 * hop(t, 13, 13.35), 0.42); ewe.rotation.y = Math.PI * (1 - ramp(t, 13.05, 13.35)); ewe.head.rotation.z = 0.35 * ramp(t, 12.4, 12.7)
      },
      focus: 0.0875, look: [0, 0.62, 0], walk: [[0, 0, 32], [10.8, 0, 32], [12, 0, 30, 0.88]], photo: 4.4,
    })
  }

  // ---------- Visby and its wall ----------
  {
    const s = spot('visby'), g = kit.live(root, s.x, s.y, s.z), RING: P2[] = [[0.1, 1.06], [-0.62, 1.0], [-0.92, 0.3], [-0.86, -0.5], [-0.62, -1.1], [0.0, -1.16], [0.62, -0.85], [0.95, -0.15], [0.78, 0.6]], GX = -0.2, GZ = 1.035
    const town = kit.group(g); kit.area(town, '#d6ccb0', RING, { y: -0.02, h: 0.03, soft: false }); kit.path(town, '#ece4d0', [[GX, 1.06], [-0.16, 0.7], [-0.25, 0.3], [-0.3, -0.2], [-0.2, -0.75]], 0.1, { y: 0.018 }); kit.path(town, '#ece4d0', [[-0.25, 0.3], [0.2, 0.22], [0.6, 0.15]], 0.08, { y: 0.018 })
    const dome = cathedral(kit, town); dome.position.set(0.3, 0.01, -0.3); dome.scale.setScalar(1.25); const kat = ruin(kit, town); kat.position.set(0.18, 0.01, 0.42); kat.rotation.y = 0.1
    // Stepped gables down by the harbour, small houses up the hill.
    const plots: [number, number, number, number, number, number][] = [[-0.52, 0.72, 0.17, 0.22, 0.25, 0.1], [-0.62, 0.44, 0.18, 0.24, 0.3, 0.05], [-0.68, 0.12, 0.17, 0.22, 0.26, 0], [-0.68, -0.18, 0.19, 0.24, 0.32, 0], [-0.62, -0.48, 0.17, 0.22, 0.26, -0.1], [-0.5, -0.78, 0.18, 0.22, 0.28, -0.2], [-0.42, 0.22, 0.15, 0.2, 0.2, 0.1], [-0.46, -0.03, 0.15, 0.19, 0.18, 0], [-0.44, -0.3, 0.15, 0.2, 0.2, 0], [-0.02, 0.8, 0.16, 0.2, 0.2, -0.2], [0.24, 0.8, 0.15, 0.2, 0.18, 0.1], [0.52, 0.62, 0.15, 0.2, 0.17, 0.3], [0.66, 0.36, 0.15, 0.2, 0.18, 0.6], [0.7, -0.02, 0.15, 0.2, 0.17, 1.2], [0.05, -0.84, 0.16, 0.2, 0.2, 0.2], [0.32, -0.76, 0.15, 0.2, 0.18, -0.3], [-0.22, -0.95, 0.15, 0.18, 0.2, 0.1], [-0.02, 0.06, 0.15, 0.18, 0.17, 0.3]]
    plots.forEach(([x, z, w, d, h, turn], i) => stepped(kit, town, x, z, w, d, h, turn, i))
    for (const [x, z] of [[0.5, 0.02], [0.44, 0.24], [-0.08, 0.5], [0.0, -0.5], [0.62, -0.5], [-0.1, -0.6], [0.36, 0.62], [0.76, 0.2]]) { kit.ball(town, '#6f9a52', 0.075, x, 0.09, z, 0.085); kit.ball(town, '#7dab5c', 0.05, x + 0.05, 0.12, z + 0.02) }
    const steps = around(RING, 34), wall = steps.flatMap(({ x, z, dx, dz }, i) => {
      if (Math.abs(x - GX) < 0.2 && z > 0.9) return []
      const o = kit.live(g, x, 0, z); o.rotation.y = Math.atan2(-dz, dx); const long = 0.215, c = STONE[i % 3]; kit.box(o, c, long, 0.2, 0.055, long / 2, -0.03, 0); for (const u of [0.03, 0.1, 0.17]) kit.box(o, c, 0.04, 0.045, 0.055, u + 0.02, 0.17, 0)
      if (i % 3 === 1) { kit.box(o, STONE[(i + 1) % 3], 0.13, 0.36 + 0.06 * dice(i, 2), 0.13, 0.1, -0.03, 0); for (const u of [-0.045, 0.045]) for (const v of [-0.045, 0.045]) kit.box(o, STONE[i % 3], 0.04, 0.05, 0.04, 0.1 + u, 0.33 + 0.06 * dice(i, 2), v); for (const v of [-1, 1]) kit.box(o, '#4b443c', 0.02, 0.07, 0.004, 0.1, 0.19, v * 0.066) }
      return [{ o, i }]
    })
    const gate = kit.live(g, GX, 0, GZ); for (const x of [-0.13, 0.13]) kit.box(gate, STONE[1], 0.13, 0.46, 0.15, x, -0.03, 0); kit.box(gate, STONE[1], 0.14, 0.2, 0.15, 0, 0.23, 0); for (const x of [-0.16, -0.055, 0.055, 0.16]) for (const z of [-0.055, 0.055]) kit.box(gate, STONE[0], 0.06, 0.06, 0.04, x, 0.43, z); for (const x of [-0.27, 0.27]) kit.box(gate, STONE[0], 0.17, 0.2, 0.055, x, -0.03, 0)
    const grid = kit.live(gate, 0, 0.23, 0.0); for (let i = 0; i < 5; i++) kit.box(grid, '#4a3b30', 0.014, 0.23, 0.014, -0.052 + i * 0.026, 0, 0); for (const y of [0.05, 0.13, 0.2]) kit.box(grid, '#4a3b30', 0.13, 0.014, 0.014, 0, y, 0); grid.scale.y = 0.1
    const roses = kit.live(g), bushes = Array.from({ length: 15 }, (_, i) => { const { x, z } = steps[(i * 2 + 1) % 34], q = kit.live(roses, x, 0, z), out = Math.hypot(x, z) || 1; q.position.set(x + (x / out) * 0.09, 0.0, z + (z / out) * 0.09); q.visible = !(Math.abs(x - GX) < 0.3 && z > 0.9); kit.ball(q, '#5f8f48', 0.07, 0, 0.04, 0, 0.08); for (let k = 0; k < 6; k++) kit.ball(q, ['#e0486a', '#f7a8bb', '#d8303f'][(i + k) % 3], 0.024, Math.cos(k * 1.05) * 0.05, 0.05 + 0.05 * dice(k, i), Math.sin(k * 1.05) * 0.055); return q })
    const cast = kit.live(g), cart = kit.live(cast); kit.box(cart, '#8a5f3c', 0.24, 0.05, 0.15, 0, 0.08, 0); for (const z of [-0.08, 0.08]) { kit.box(cart, '#74502f', 0.24, 0.05, 0.012, 0, 0.12, z); const w = kit.ring(cart, '#5b3f28', 0.065, 0.012, 0, 0.065, z * 1.15); w.name = 'wheel' } for (let i = 0; i < 7; i++) kit.ball(cart, ['#e8ddb8', '#c9b06a', '#7a9a4a'][i % 3], 0.045, -0.08 + (i % 4) * 0.055, 0.16, i > 3 ? 0.03 : -0.03); for (const z of [-0.05, 0.05]) kit.rod(cart, '#74502f', [0.12, 0.1, z], [0.3, 0.12, z], 0.009)
    const farmers = [0, 1, 2].map((i) => { const c = ['#8a6a3c', '#5e7a4a', '#7a4a3a'][i], d = doll(kit, cast, c, { trousers: '#5b4a3c', hair: ['#c9a25a', '#6d4630', '#a9a196'][i], ...(i === 1 ? { skirt: '#4a5f7a', scarf: '#efe6d2' } : { hat: '#a08a5c' }) }); return { d, arms: [limb(kit, d, c, -1), limb(kit, d, c, 1)] } }), flock = [0, 1].map((i) => sheep(kit, cast, 0.6, i)), guard = doll(kit, cast, '#a5303a', { hat: '#9aa3ab', trousers: '#3a3f4c' }), stop = limb(kit, guard, '#a5303a', 1), y = (x: number, z: number) => Math.max(0, floor(s.x + x, s.z + z) - s.y)
    act('visby', g, {
      seconds: 14.5,
      cues: [[0.4, () => sound.hiss({ from: 400, to: 150, dur: 0.8, vol: 0.12 })], ...Array.from({ length: 11 }, (_, i): Cue => [1.6 + i * 0.36, () => sound.note(38 + (i % 4) * 2 + i, { voice: 'wood', dur: 0.12, vol: 0.2 })]), [6.3, () => { sound.note(30, { voice: 'wood', dur: 0.4, vol: 0.3 }); sound.hiss({ from: 900, to: 200, dur: 0.3, vol: 0.16 }) }], [7, () => sound.tune('55:.5 54:.5 53:.5 52:1', { bpm: 170, voice: 'brass', vol: 0.09 })], [9.3, () => sound.tune('60:.5 64:.5 67:.5 72:1', { bpm: 190, voice: 'brass', vol: 0.12 })], [10, () => sound.tune('76:.5 79:.5 84:.5 83:.5 79:.5 84:1.5', { bpm: 180, voice: 'glass', vol: 0.11 })]],
      play(t) {
        // The town had no wall towards the land. Up it goes, all the way round, and down comes the gate in front of the farmers. That was then: now it is open.
        cast.visible = t > 0
        wall.forEach(({ o, i }) => { const at = 1.5 + i * 0.12, k = t < 1.2 ? 1 - ramp(t, 0.2, 0.9) : pop(part(t, at, at + 0.45)); o.visible = k > 0.01; o.scale.y = Math.max(0.01, k) })
        gate.visible = t < 0.9 || t > 5.3; gate.scale.y = Math.max(0.01, t < 1.2 ? 1 - ramp(t, 0.2, 0.9) : pop(part(t, 5.3, 5.8)))
        const shut = part(t, 6.05, 6.3) ** 2 * (1 - ramp(t, 9.2, 9.9)); grid.position.y = lerp(0.23, 0.0, shut); grid.scale.y = lerp(0.1, 1, shut)
        bushes.forEach((q, i) => { const k = t < 1 ? 1 - ramp(t, 0.1, 0.5) : pop(part(t, 9.9 + i * 0.1, 10.5 + i * 0.1)); q.scale.setScalar(Math.max(0.01, k)) })
        // One after the other up to the gate, and through it when it opens.
        const path = (late: number) => { const a = ramp(t, 2.2 + late * 0.7, 5.6 + late * 0.35), b = part(t, 9.9 + late * 0.45, 12.4 + late * 0.45); return b > 0 ? { x: GX + 0.02, z: lerp(1.24 + late * 0.12, 0.45, b), go: b < 1, in: b } : { x: lerp(0.75 + late * 0.27, GX + 0.02 + late * 0.16, a), z: lerp(1.5, 1.24 + 0.05 * late, a), go: a > 0 && a < 1, in: 0 } }
        const place = (o: T.Object3D, late: number, size: number, dx = 0) => { const p = path(late); show(o, hold(t, 1.6 + late * 0.3, 2 + late * 0.3, 12.3 + late * 0.45, 12.7 + late * 0.45) * (p.in >= 1 ? 0 : 1), size); const x = p.x + dx * (1 - p.in); o.position.set(x, y(x, p.z) + 0.015 + (p.go ? 0.02 * Math.abs(Math.sin(t * 10 + late * 3)) : 0), p.z); return p }
        farmers.forEach(({ d, arms }, i) => { const p = place(d, [0, 1.1, 2.0][i], 0.5), cross = hold(t, 6.5, 6.8, 9, 9.4); d.rotation.y = p.go && !p.in ? -Math.PI / 2 - 0.3 : Math.PI; arms.forEach((a, k) => { a.rotation.x = -cross * (2.3 + 0.5 * Math.sin(t * 13 + i + k * 2)) - 2.6 * hold(t, 9.3, 9.6, 10.2, 10.6) }) })
        const c = place(cart, 0.55, 0.9, 0.06); cart.rotation.y = c.in ? Math.PI / 2 : lerp(Math.PI, Math.PI * 0.62, ramp(t, 4.4, 5.6)); if (!c.in) cart.position.z += 0.1; flock.forEach((o, i) => { const p = place(o, 1.5 + i * 0.35, 0.6, 0.1); o.rotation.y = p.in ? Math.PI / 2 : Math.PI - 0.3 })
        show(guard, hold(t, 5.7, 6, 13, 13.4), 0.42); guard.position.set(GX, 0.44, GZ + 0.03); stop.rotation.x = -1.6 * hold(t, 6.2, 6.5, 8.9, 9.2) - 2.6 * hold(t, 9.4, 9.7, 12.6, 13); guard.rotation.y = 0.35 * Math.sin(t * 3) * hold(t, 6.6, 6.9, 8.8, 9.1)
      },
      focus: 0.1, look: [0, 0.62, 0.2], walk: [[0, 0, 44], [4.8, 0, 44], [6.2, 0, 36, 0.7], [9.4, 0, 36, 0.7], [11.5, 0, 44]], photo: 7.4,
    })
  }

  // ---------- the big jump ----------
  {
    const s = spot('karlso'), g = kit.live(root, s.x, 0, s.z), H = 0.98
    rock(kit, g, [[0.92, -0.12], [0.86, 0.1], [0.8, 0.32], [0.79, 0.54], [0.75, 0.76], [0.7, H]], 4, { rough: 0.08, sides: 18, wide: 1.3 }); rock(kit, g, [[0.71, H - 0.03], [0.68, H + 0.02], [0.4, H + 0.05], [0.02, H + 0.06]], 4, { rough: 0.08, sides: 18, wide: 1.3, colors: [GRASS, '#94ad5c', '#b3bd74'] })
    // The back of the island is lower and green.
    { const b = kit.group(g, 0.62, 0, -0.62); rock(kit, b, [[0.8, -0.12], [0.72, 0.2], [0.66, 0.42]], 9, { rough: 0.14, sides: 14, wide: 1.2 }); rock(kit, b, [[0.68, 0.4], [0.6, 0.46], [0.02, 0.52]], 9, { rough: 0.14, sides: 14, wide: 1.2, colors: [GRASS, '#8fa95a'] }) }
    for (const [x, z, h] of [[-0.85, -0.5, 0.3], [-0.45, -0.85, 0.26]]) { kit.ball(g, '#6f9a52', 0.2, x, 0.12, z, h, 0.18) } const tower = kit.group(g, -0.42, H + 0.02, -0.2); light(kit, tower, 0.34); kit.box(g, LIME, 0.2, 0.1, 0.13, -0.12, H + 0.02, -0.32); kit.cut(g, '#b5583a', [[-0.11, 0], [0.11, 0], [0, 0.08]], 0.15, -0.12, H + 0.12, -0.32)
    for (let i = 0; i < 9; i++) kit.ball(g, ['#c65fa0', '#f2c230', '#ffffff'][i % 3], 0.02, -0.05 + 0.6 * dice(i, 4), H + 0.035, -0.35 + 0.7 * dice(i, 5))
    // Three ledges full of birds, looking at us.
    const ledge = (y: number, w: number, z: number, n: number, skip = -1) => { kit.box(g, STONE[3], w, 0.05, 0.24, 0, y - 0.05, z); kit.box(g, STONE[2], w * 0.94, 0.05, 0.18, 0, y - 0.1, z - 0.02); for (let i = 0; i < n; i++) if (i !== skip) { const b = guillemot(kit, g, 1.0 + 0.16 * dice(i, y)); b.position.set(((i + 0.5) / n - 0.5) * w * 0.95, y, z + 0.03 + 0.05 * (dice(i, y * 9) - 0.5)); b.rotation.y = (dice(y, i) - 0.5) * 1.4 } }
    ledge(0.36, 1.2, 0.74, 10); ledge(0.6, 1.05, 0.71, 9); ledge(0.84, 0.95, 0.69, 8, 4); for (let i = 0; i < 5; i++) kit.ball(g, ['#7fc4c0', '#d8e0b8'][i % 2], 0.02, -0.4 + i * 0.2, 0.62, 0.79, 0.026)
    kit.disk(g, '#ece4cf', 0.62, 0.05, 0.1, -0.02, 0.86, 0.56, 22).scale.set(1.25, 1, 0.5); for (let i = 0; i < 16; i++) kit.ball(g, STONE[i % 4], 0.03, -0.5 + 1.2 * dice(i, 1), 0.03, 0.9 + 0.2 * dice(i, 2), 0.02)
    const cast = kit.live(g), KIDS = [[0.06, 0], [-0.38, 4.6], [0.36, 5.1], [-0.2, 5.5], [0.5, 5.9], [0.2, 6.3], [-0.5, 6.6]] as const, families = KIDS.map(([x, late], i) => {
      const o = kit.live(cast), wings = [-1, 1].map((k) => { const w = kit.live(o, k * 0.055, 0.075, 0); kit.ball(w, '#5a5254', 0.05, k * 0.04, 0, 0, 0.012, 0.028); return w }); kit.ball(o, '#6f6668', 0.066, 0, 0.066, 0, 0.066); kit.ball(o, '#fbf9f2', 0.055, 0, 0.056, 0.02, 0.055, 0.052); kit.ball(o, '#6f6668', 0.047, 0, 0.145, 0.006); kit.ball(o, '#fbf9f2', 0.034, 0, 0.133, 0.022); kit.cone(o, '#1e1a1c', 0.011, 0.035, 0, 0.143, 0.045, 5).rotation.x = Math.PI / 2; for (const k of [-1, 1]) { kit.ball(o, '#17141a', 0.009, k * 0.02, 0.157, 0.044); kit.ball(o, '#2a2223', 0.018, k * 0.028, 0.004, 0.02, 0.008, 0.03) }
      const dad = kit.live(cast), b = guillemot(kit, dad, 1.35); b.position.y = -0.1; const rings = i ? [] : [0, 1, 2].map(() => { const r = kit.live(dad, 0, 0.22, -0.05); kit.ring(r, kit.lit('#ffffff'), 0.06, 0.008); return r }); return { o, wings, dad, rings, x, late }
    }), CALLS = [1.3, 2.1, 2.9]
    act('karlso', g, {
      seconds: 15,
      cues: [[0.5, () => sound.hiss({ from: 900, to: 700, dur: 1.5, vol: 0.05 })], ...CALLS.map((q): Cue => [q, () => { sound.glide(230, 170, { dur: 0.35, vol: 0.12 }) }]), [1.75, () => sound.glide(1500, 1900, { dur: 0.12, vol: 0.07 })], [2.55, () => sound.glide(1500, 2000, { dur: 0.12, vol: 0.07 })], [3.6, () => sound.glide(1900, 700, { dur: 1.0, vol: 0.09 })], [4.62, () => { sound.note(55, { voice: 'wood', dur: 0.1, vol: 0.22 }); sparks.burst(V(s.x + 0.1, 0.1, s.z + 0.98), { n: 12, colors: ['#ffffff', '#e2dac6'], up: 0.6, speed: 0.4 }) }], [5.05, () => sound.note(62, { voice: 'wood', dur: 0.08, vol: 0.14 })], [6.2, () => sound.hiss({ from: 1800, to: 700, dur: 0.3, vol: 0.1 })], [6.9, () => sound.tune('79:.5 83:.5 86:1', { bpm: 230, voice: 'glass', vol: 0.12 })], ...KIDS.slice(1).map(([, q], i): Cue => [3.6 + q, () => sound.glide(1700 + i * 120, 700, { dur: 0.7, vol: 0.06 })]), ...KIDS.slice(1).map(([, q], i): Cue => [4.62 + q, () => sound.note(55 + i * 2, { voice: 'wood', dur: 0.08, vol: 0.14 })]), [12.6, () => sound.tune('67:.5 71:.5 74:.5 79:1.5', { bpm: 190, voice: 'glass', vol: 0.12 })]],
      play(t) {
        // It looks down. Its father calls. It would rather not. It jumps.
        cast.visible = t > 0
        families.forEach(({ o, wings, dad, rings, x, late }, i) => {
          const q = t - late, first = !i, j = 3.6, fall = part(q, j, j + 1.0), y0 = 0.84, shore = 0.98, off = ramp(t, 11.2 + 0.12 * i, 14.2 + 0.1 * i), gone = hold(t, 0.2, 0.6, 13.9, 14.6)
          const sea = part(q, 5.6, 6.9), wx = x * 1.15 + 0.04, wz = 1.42 + 0.1 * (i % 3), outX = wx + off * (0.35 * (i % 2 ? -1 : 1) + 0.25), outZ = wz + 1.15 * off
          show(o, first ? gone : hold(q, 2.6, 3, 99, 100) * (1 - ramp(t, 13.9, 14.6)), 1.25); let px: number = x, py: number = y0, pz: number
          if (q < j) { pz = 0.78 + 0.035 * hold(q, 1.4, 1.7, 2, 2.3) + 0.045 * ramp(q, 3.2, 3.5); py += 0.02 * Math.abs(Math.sin(q * 14)) * hold(q, 2.4, 2.5, 3.1, 3.2) - 0.012 * hold(q, 3.25, 3.45, 3.55, 3.6) }
          else if (fall < 1) { pz = lerp(0.825, shore, ramp(fall, 0, 0.7)); py = lerp(y0, 0.03, fall ** 1.8) + 0.1 * hop(fall, 0, 0.45) }
          else if (sea <= 0) { pz = lerp(shore, 1.06, ramp(q, 4.6, 5.5)); py = 0.03 + 0.16 * hop(q, j + 1, j + 1.42) + 0.06 * hop(q, j + 1.42, j + 1.7) }
          else { pz = lerp(1.06, wz - 0.12, ramp(sea, 0, 1)); px = lerp(x, wx, ramp(sea, 0, 1)); py = lerp(0.03, -0.035, ramp(sea, 0.1, 0.35)) + 0.012 * Math.sin(t * 6) }
          if (off > 0) { px = outX; pz = outZ - 0.17; py = -0.035 + 0.01 * Math.sin(t * 5) } o.position.set(px, py, pz); const splat = hold(q, j + 0.98, j + 1.03, j + 1.08, j + 1.2); o.scale.y *= 1 - 0.45 * splat; o.scale.x *= 1 + 0.3 * splat
          o.rotation.set(0.45 * hold(q, 1.4, 1.7, 2, 2.3) + 0.5 * hold(q, j, j + 0.2, j + 0.8, j + 1), 0.4 * Math.sin(q * 7) * hold(q, 2.4, 2.5, 3.1, 3.2), 0.15 * Math.sin(q * 20) * hold(q, 5.3, 5.4, 6.0, 6.2)); wings.forEach((w, k) => { w.rotation.z = (k ? 1 : -1) * (fall > 0 && fall < 1 ? 0.7 * Math.sin(q * 42) + 0.3 : -0.9 + 0.7 * hold(q, 3.2, 3.4, 3.5, 3.6)) })
          show(dad, first ? gone : hold(q, 3.2, 3.7, 99, 100) * (1 - ramp(t, 13.9, 14.6)), 1); const call = CALLS.reduce((m, c) => m + hold(q, c - 0.08, c, c + 0.25, c + 0.4), 0); dad.position.set(outX, -0.02 + 0.014 * Math.sin(t * 2.4 + i) + 0.03 * call, outZ); dad.rotation.set(-0.25 * call, off > 0.02 ? Math.atan2(0.35 * (i % 2 ? -1 : 1) + 0.25, 1.15) : Math.PI, 0)
          rings.forEach((r, k) => { const c = part(t, CALLS[k], CALLS[k] + 0.75); r.visible = c > 0 && c < 1; r.position.set(0, 0.2 + 0.34 * c, 0.1 + 0.3 * c); r.scale.setScalar(0.5 + 2 * c) })
        })
      },
      focus: 0.077, look: [0.04, 0.66, 0.8], walk: [[0, 0, 24], [11, 0, 24], [13.4, 0, 30]], photo: 4.15,
    })
  }

  // ---------- ninety-two churches ----------
  {
    const s = spot('churches'), g = kit.live(root, s.x, s.y, s.z), big = giantChoir(kit, g); big.scale.setScalar(0.98); big.position.set(0.12, 0, -0.1)
    for (let i = 0; i < 9; i++) { const x = -0.75 + i * 0.19, z = 0.52 + 0.12 * (i % 2); kit.box(g, i % 2 ? '#8b8a86' : '#a9a59a', 0.05, 0.1, 0.02, x, 0, z) } for (const [x, z] of [[-0.85, -0.45], [0.88, -0.35], [0.9, 0.15]]) { kit.rod(g, '#8a6a4c', [x, 0, z], [x, 0.25, z], 0.025); kit.ball(g, '#7fa552', 0.17, x, 0.38, z, 0.19) }
    // Nothing tall may stand in front of a show.
    for (const k of ['raukar', 'visby', 'churches', 'hoard', 'truffle', 'stanga'] as const) { const q = spot(k); land.keep(q.x, q.z + q.r + 0.3, 0.55) } { const q = spot('visby'); land.keep(q.x + 0.75, q.z + 1.5, 0.6) }
    const all = CHURCHES.map(([a, b], i) => { const [x, z] = land.clearing(a, b, 0.29), o = church(kit, root, i); o.position.set(x, floor(x, z) - 0.015, z); o.rotation.y = 0.1; o.scale.setScalar(1.3); return { o, late: dice(i, 11) } })
    // A light in every tower: one mesh for each strip of the island, which is why they leave while the churches are being built.
    const lights = Array.from({ length: 10 }, () => kit.live(root)); for (const [i, { o }] of [...all].sort((a, b) => a.o.position.z - b.o.position.z).entries()) for (const k of [-1, 1]) { const w = kit.box(lights[(i / 10) | 0], kit.window, 0.045, 0.055, 0.012, o.position.x - 0.065, o.position.y + 0.075, o.position.z + k * 0.1 + 0.005); w.rotation.y = 0.1 }
    const cast = kit.live(g), masons = [0, 1, 2, 3].map((i) => { const c = ['#b0653c', '#5f7a94', '#c9b27a', '#7d8a55'][i], d = doll(kit, cast, c, { trousers: '#5b4a3c', hat: i % 2 ? '#e9dcc0' : undefined, hair: ['#6d4630', '#c9a25a', '#8a5a34', '#4a3526'][i] }), arm = limb(kit, d, c, 1), hammer = kit.live(arm, 0.02, -0.18, 0); kit.rod(hammer, '#8a6a4c', [0, 0, -0.02], [0, 0, 0.13], 0.01); kit.box(hammer, '#6d737b', 0.07, 0.045, 0.045, 0, -0.022, 0.13); return { d, arm, hammer } })
    const left = kit.live(cast), crane = kit.live(cast, 0.82, 0, 0.28); for (const z of [-0.06, 0.06]) kit.rod(crane, '#8a6a4c', [0, 0, z], [0, 0.95, 0], 0.018); kit.rod(crane, '#8a6a4c', [0.1, 0.8, 0], [-0.42, 1.12, 0], 0.018); const load = kit.live(crane, -0.4, 0, 0); kit.rod(load, '#d9c79a', [0, 0.14, 0], [0, 0.5, 0], 0.006); kit.box(load, '#f6f2e6', 0.15, 0.12, 0.12); const wheel = kit.live(crane, 0, 0.3, 0.09); kit.ring(wheel, '#74502f', 0.13, 0.016); for (const a of [0, 1.57]) kit.rod(wheel, '#74502f', [Math.cos(a) * -0.13, Math.sin(a) * -0.13, 0], [Math.cos(a) * 0.13, Math.sin(a) * 0.13, 0], 0.01)
    for (const [x, z] of [[-0.3, 0.42], [0.02, 0.5], [0.4, 0.42]]) { kit.box(left, '#f0ead8', 0.12, 0.08, 0.09, x, 0, z).rotation.y = x } const ewe = sheep(kit, cast, 0.85, 0), lamb = sheep(kit, cast, 0.5, 2), scale = [60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84], WORK = 7
    act('churches', g, {
      seconds: 16,
      cues: [[0.3, () => sound.glide(500, 160, { dur: 0.6, vol: 0.07 })], ...Array.from({ length: 22 }, (_, i): Cue => [1.3 + i * 0.18, () => sound.note(scale[i % 11] - (i % 2) * 12, { voice: 'glass', dur: 0.8, vol: 0.09 })]), ...[7.2, 7.6, 8, 8.4, 8.8, 9.2, 9.6].map((q, i): Cue => [q, () => { sound.note(70 + (i % 3) * 3, { voice: 'wood', dur: 0.06, vol: 0.16 }); if (i % 2) sparks.burst(V(s.x + 0.2, s.y + 0.15 + i * 0.06, s.z + 0.28), { n: 8, colors: ['#ffffff', '#d2c8b0'], up: 0.6, speed: 0.5 }) }]), [10.3, () => { sound.note(55, { voice: 'glass', dur: 2, vol: 0.18 }); sound.note(43, { voice: 'organ', dur: 1.4, vol: 0.1 }) }], [11, () => sound.note(48, { voice: 'wood', dur: 0.1, vol: 0.2 })], [13.9, () => sound.glide(420, 330, { dur: 0.5, vol: 0.07 })]],
      play(t) {
        // Two hundred years of building in four seconds, all over the island. Then a bell, and the masons go home, and only sheep come back.
        cast.visible = t > 0; for (const l of lights) l.visible = t < 0.05 || t > 5.8
        all.forEach(({ o, late }) => { const at = 1.2 + late * 4, k = t < 1.1 ? 1 - ramp(t, 0.15, 0.7) : pop(part(t, at, at + 0.4)); o.visible = k > 0.02; o.scale.set(1.3, Math.max(0.01, 1.3 * k * (1 + 1.6 * hop(t, at, at + 0.4))), 1.3) })
        const gone = t < 1.2 ? 1 - ramp(t, 0.15, 0.7) : 0; big.courses.forEach((o, i) => { const k = t < 1.2 ? gone : ramp(t, WORK + i * 0.65, WORK + 0.5 + i * 0.65); o.visible = k > 0.01; o.scale.y = Math.max(0.01, k); o.position.y = i * 0.15 * (t < 1.2 ? Math.max(gone, 0.01) : 1) })
        const door = t < 1.2 ? gone : pop(part(t, 8.3, 8.8)), last = t < 1.2 ? gone : ramp(t, 9.4, 10.1); show(big.door, 1); big.door.visible = door > 0.01; big.door.scale.set(1, Math.max(0.01, door), 1); big.panes.visible = t < 0.2 || t > 9.1; big.lid.visible = last > 0.01; big.lid.scale.set(1, Math.max(0.01, last), 1); big.lid.position.y = 0.6 * (t < 1.2 ? Math.max(gone, 0.01) : 1)
        const site = hold(t, 5.6, 6.2, 14.9, 15.5); show(crane, site); show(left, site); wheel.rotation.z = -5 * part(t, WORK, 10.2); load.position.y = 0.16 + 0.42 * Math.abs(Math.sin((t - WORK) * 2.2)) * hold(t, WORK, WORK + 0.2, 10, 10.3)
        masons.forEach(({ d, arm, hammer }, i) => { const x0 = -0.3 + i * 0.3, z0 = 0.5 + 0.08 * (i % 2), k = part(t, 11.1 + i * 0.25, 13.3 + i * 0.25), working = hold(t, 6.6, 6.9, 10.3, 10.5); show(d, hold(t, 5.7 + i * 0.1, 6.1 + i * 0.1, 12.9 + i * 0.25, 13.3 + i * 0.25), 0.5); d.position.set(x0 - k * 1.1, 0.02 * Math.abs(Math.sin(t * 9 + i)) * (k > 0 && k < 1 ? 1 : 0), z0 + 0.25 * ramp(k, 0, 0.4)); face(d, t < 10.4 ? -0.1 : k > 0 ? -1 : 0.2, t < 10.4 ? -1 : k > 0 ? 0.2 : 1); arm.rotation.x = -1.1 - 0.7 * Math.sin(t * 15.7 + i * 1.6) * working + 0.95 * ramp(t, 10.6, 11); hammer.visible = t < 10.9 })
        const come = ramp(t, 12.6, 13.8), off = ramp(t, 15.1, 15.9); show(ewe, hold(t, 12.6, 12.9, 15.4, 15.9), 0.85); ewe.position.set(lerp(1.0, 0.28, come) + 0.4 * off, 0.015 * Math.abs(Math.sin(t * 11)) * (come < 1 ? 1 : 0), 0.62); ewe.rotation.y = Math.PI; ewe.head.rotation.z = -0.8 * hold(t, 14, 14.3, 15, 15.2); show(lamb, hold(t, 12.8, 13.1, 15.4, 15.9), 0.55); lamb.position.set(lerp(1.15, 0.58, come) + 0.4 * off, 0.05 * Math.abs(Math.sin(t * 9)) * (come < 1 ? 1 : 0.6 * hold(t, 14, 14.1, 14.9, 15)), 0.68); lamb.rotation.y = Math.PI
      },
      focus: 0.0744, look: [0.05, 0.62, 0.15], walk: [[0, 0, 54, 5.6], [5.2, 0, 52, 5.6], [6.8, 0, 34], [16, 0, 34]], photo: 9.3,
    })
  }
}
type P3x = [number, number, number]
