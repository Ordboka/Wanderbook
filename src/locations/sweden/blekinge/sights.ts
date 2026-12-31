// What the big things on the map do when somebody reads about them.
import * as T from 'three'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { Kit } from '@/engine/kit'
import type { World3D } from '@/engine/world'
import { doll, home, limb, show } from '../shared'
import { ground } from './ground'
import { cherry, beech, fredrik, oak, ropewalk, springhouse, townhouse, villa, warship } from './models'

export type Cue = [number, () => void]
export type Stage = Pick<World3D, 'kit' | 'root' | 'sound' | 'sparks' | 'act' | 'secret'>
type Spot = Parameters<ReturnType<typeof ground>['spot']>[0]
/** The ground of a find. `out` is where something in it is on the map. */
export function plot({ kit, root }: Pick<Stage, 'kit' | 'root'>, k: Spot) {
  const s = ground().spot(k), g = kit.live(root, s.x, s.y, s.z)
  return { s, g, out: (x: number, y: number, z: number) => { g.updateMatrixWorld(); return g.localToWorld(new T.Vector3(x, y, z)) } }
}
/** A lawn with an edge that nobody drew with a compass. */
export function lawn(kit: Kit, g: T.Object3D, color: string, r: number, seed = 1, z = 0, x = 0, h = 0.033) { return kit.area(g, color, Array.from({ length: 13 }, (_, i): [number, number] => { const a = (i / 13) * TAU, q = r * (0.86 + 0.16 * dice(i, seed)); return [x + Math.sin(a) * q, z + Math.cos(a) * q] }), { y: -0.02, h }) }
/** Walks from a to b between two moments, and looks where it goes. Returns true while it does. */
export function stroll(o: T.Object3D, t: number, a: [number, number], b: [number, number], t0: number, t1: number, y = 0) {
  const k = part(t, t0, t1), on = k > 0 && k < 1; o.position.set(lerp(a[0], b[0], k), y + (on ? 0.018 * Math.abs(Math.sin(t * 13)) : 0), lerp(a[1], b[1], k)); if (on) o.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1])
  return on
}
/** A doll with two arms. */
export const man = (kit: Kit, p: T.Object3D, c: string, look: Parameters<typeof doll>[3], size: number) => { const d = doll(kit, p, c, look), arms = [-1, 1].map((s) => limb(kit, d, c, s)); d.scale.setScalar(size); return { d, arms } }
/** A doll that never moves by itself: it becomes one with whatever carries it. */
export const extra = (kit: Kit, p: T.Object3D, c: string, look: Parameters<typeof doll>[3], size: number) => { const d = doll(kit, p, c, look); d.userData.live = false; d.scale.setScalar(size); return d }

export function sights(stage: Stage) {
  const { kit, sound, sparks, act } = stage

  // ---------- a rope as long as the house ----------
  {
    const { g, out } = plot(stage, 'ropewalk'), BZ = 0.3, FL = 0.03
    lawn(kit, g, '#9ac65c', 1.12, 2); kit.box(g, '#b9b3a8', 1.86, 0.026, 0.16, 0, 0, 0.72); kit.box(g, '#cbbfa8', 1.5, 0.018, 0.13, 0.02, 0, -0.3)
    // The city: straight streets, two churches, and houses in the colours of a cake shop.
    const city = kit.group(g, 0, 0.008, 0); city.scale.setScalar(0.6) // made smaller as a whole, so that the eaves are not too wide
    for (const [x, z, i] of [[-0.86, -0.27, 0], [-0.55, -0.55, 1], [-0.26, -0.55, 2], [0.36, -0.55, 3], [0.66, -0.52, 4], [0.95, -0.3, 5], [-0.46, -0.86, 6], [-0.17, -0.93, 3], [0.4, -0.88, 0]] as const) townhouse(kit, city, x / 0.6, z / 0.6, i, 0, i % 2 ? 0 : Math.PI / 2, 0.29, 0.29, 0.4)
    const f = fredrik(kit, g, 0.42); f.position.set(0.07, 0.01, -0.66); for (const [x, z, i] of [[-0.8, -0.56, 1], [0.86, -0.62, 2]] as const) cherry(kit, g, x, z, 0, 0.3, i)
    const { g: house, lid, floor, w } = ropewalk(kit, g, 2.02); house.position.z = BZ
    // The wheel, and a sledge at the other end that is dragged along as the rope gets shorter.
    const WX = -w / 2 + 0.07, wheel = kit.live(g, WX, floor + 0.115, BZ), rim = kit.ring(wheel, '#5a3f2c', 0.088, 0.011); rim.rotation.y = Math.PI / 2; for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI; kit.rod(wheel, '#5a3f2c', [0, Math.sin(a) * 0.088, Math.cos(a) * 0.088], [0, -Math.sin(a) * 0.088, -Math.cos(a) * 0.088], 0.006) } kit.box(g, '#6f523a', 0.02, 0.1, 0.02, WX, floor, BZ - 0.09); kit.box(g, '#6f523a', 0.02, 0.1, 0.02, WX, floor, BZ + 0.09)
    const sledge = kit.live(g, w / 2 - 0.1, floor, BZ); kit.box(sledge, '#6f523a', 0.09, 0.03, 0.2); kit.box(sledge, '#6f523a', 0.02, 0.12, 0.16, 0.02, 0.03, 0)
    const A = -0.52, B = 0.56, SIZE = 0.36, YY = floor + 0.085, lanes = [-0.105, 0, 0.105], spinners = lanes.map((z, i) => { const m = man(kit, g, ['#e8e0cc', '#4f7a9c', '#c9a25a'][i], { trousers: ['#4a5560', '#5a4636', '#39424c'][i], hat: ['#3a4a5c', '#7a4a34', '#44403c'][i] }, SIZE); const hemp = kit.ball(m.d, '#ead9a0', 0.13, 0, 0.2, 0.02, 0.05, 0.13); return { ...m, hemp, z } }), turner = man(kit, g, '#a4503c', { trousers: '#3a4048', hair: '#d9c9a4' }, SIZE)
    const yarns = lanes.map(() => { const y = kit.live(g); kit.box(y, '#f3e6b8', 1, 0.009, 0.009, 0.5, -0.0045, 0); return y })
    // The finished rope: three strands round each other. It is made from the sledge towards the wheel.
    const N = 34, LONG = 1.12, rope = kit.live(g), twist = kit.live(rope), beads = Array.from({ length: N }, (_, i) => { const b = kit.live(twist, -(i + 0.5) * (LONG / N), 0, 0); for (let k = 0; k < 3; k++) { const a = i * 0.7 + (k * TAU) / 3, m = kit.ball(b, ['#d8b878', '#c39c5c', '#e8cf95'][k], 0.027, 0, Math.sin(a) * 0.014, Math.cos(a) * 0.014, 0.0155, 0.0155); m.rotation.set(0, -Math.cos(a + 1.5) * 0.4, Math.sin(a + 1.5) * 0.4) } return b })
    const SX = 1.42, SZ = 0.92, ship = kit.live(g, SX, -0.1, SZ), { sails, g: hullOf } = warship(kit, ship, 0.86, true, -0.75); hullOf.rotation.y = -0.35; const puff = kit.live(g); for (const [x, y, r] of [[0, 0, 0.07], [0.07, 0.03, 0.055], [-0.05, 0.04, 0.05]]) kit.ball(puff, '#ffffff', r, x, y, 0)
    const OUTB = 10.2
    act('ropewalk', g, {
      seconds: 17,
      cues: [[0.8, () => sound.glide(120, 210, { dur: 0.8, vol: 0.08 })], ...Array.from({ length: 9 }, (_, i): Cue => [2 + i * 0.4, () => sound.note([62, 66, 69][i % 3], { voice: 'wood', dur: 0.12, vol: 0.12 })]), [5.62, () => { sound.note(38, { voice: 'wood', dur: 0.2, vol: 0.26 }); sound.glide(700, 300, { dur: 0.3, vol: 0.08 }); sparks.burst(out(B + 0.12, 0.25, BZ), { n: 9, colors: ['#ffe25a', '#ffffff'], up: 0.7, speed: 0.4 }) }], ...Array.from({ length: 11 }, (_, i): Cue => [6.7 + i * 0.27, () => sound.note(50 + i, { voice: 'wood', dur: 0.09, vol: 0.12 })]), [9.7, () => sound.tune('62:.5 66:.5 69:.5 74:1', { bpm: 170, voice: 'wood', vol: 0.15 })], ...[12, 12.2, 12.4, 12.6, 12.8, 13].map((q): Cue => [q, () => sound.hiss({ from: 500, to: 1300, dur: 0.22, vol: 0.1 })]), [13.35, () => { sound.note(33, { voice: 'wood', dur: 0.6, vol: 0.3 }); sound.hiss({ from: 900, to: 90, dur: 0.6, vol: 0.18 }); sound.tune('62:.5 69:.5 74:.5 78:1.5', { bpm: 150, voice: 'brass', vol: 0.12 }) }], [16, () => sound.glide(210, 110, { dur: 0.7, vol: 0.08 })]],
      play(t) {
        lid.rotation.x = -1.75 * ramp(t, 0.8, 1.6) * (1 - ramp(t, 15.8, 16.6)) + 0.05 * boing(t, 1.6, 16, 5)
        const inside = t > 1 && t < 16.3, front = ramp(t, 6.7, 9.6), slide = 0.14 * front; wheel.rotation.x = 7 * Math.max(0, Math.min(t, 5.6) - 1.9) + 14 * Math.max(0, Math.min(t, 9.6) - 6.7); sledge.position.x = w / 2 - 0.1 - slide * hold(t, 6.7, 9.6, 15.6, 16.2)
        // Down the lane backwards, and one of them does not look behind him.
        spinners.forEach(({ d, arms, hemp, z }, i) => {
          d.visible = inside; const end = B - (i === 1 ? -0.1 : 0.03 * i), t1 = [5.3, 5.6, 5.0][i], x = lerp(A, end, part(t, 1.9, t1)), walk = t > 1.9 && t < t1; d.rotation.set(0, 0, 0)
          const SPOT: [number, number] = [0.44 - i * 0.3, BZ + 0.1], QUAY: [number, number] = [0.72 - i * 0.36, 0.74]
          if (t < 5.7) { d.position.set(x, floor + (walk ? 0.014 * Math.abs(Math.sin(t * 9 + i)) : 0), BZ + z); d.rotation.y = -Math.PI / 2; if (i === 1) d.rotation.x = -0.35 * hop(t, 5.55, 5.7) }
          else if (t < 6.4) { if (!stroll(d, t, [end, BZ + z], SPOT, 5.8, 6.4, floor)) d.rotation.y = -Math.PI / 2; if (i === 1) d.rotation.z = 0.25 * Math.sin(t * 14) * hold(t, 5.7, 5.8, 6.1, 6.3) }
          else if (t < OUTB) { d.position.set(SPOT[0], floor, SPOT[1]); d.rotation.y = t < 9.7 ? Math.PI : 0 }
          else if (t < 15) { if (!stroll(d, t, SPOT, QUAY, OUTB, OUTB + 0.9, FL)) d.rotation.y = 0.9; d.position.y += 0.06 * Math.abs(Math.sin(t * 9 + i)) * hold(t, 13.3, 13.5, 14.7, 14.9) }
          else stroll(d, t, QUAY, [A, BZ + z], 15, 15.8, floor)
          show(hemp, 1 - 0.85 * ramp(t, 2, t1) * (1 - ramp(t, 15, 15.6))); hemp.scale.set(0.13 * hemp.scale.x, 0.05 * hemp.scale.y, 0.13 * hemp.scale.z); hemp.visible = t < 5.8 || t > 15.2
          const pull = hold(t, 1.8, 2, 5.6, 5.8), carry = hold(t, 9.7, 9.9, 11.9, 12.1), glad = hold(t, 13.3, 13.5, 14.7, 14.9); arms.forEach((a, s) => a.rotation.set(-1.35 * pull + 0.25 * Math.sin(t * 9 + s * 3) * pull - 1.4 * carry - 2.8 * glad, 0, (s ? 1 : -1) * 0.3 * glad))
        })
        turner.d.visible = inside; turner.d.position.set(WX + 0.02, floor, BZ + 0.14); turner.d.rotation.y = Math.PI; { const on = t > 1.9 && t < 5.6 ? 1 : t > 6.7 && t < 9.6 ? 2 : 0; turner.arms.forEach((a, s) => a.rotation.set(on ? -1.2 + 0.5 * Math.sin(t * 7 * on + s) : -2.6 * hold(t, 13.3, 13.5, 14.7, 14.9), 0, 0)) }
        const RX = w / 2 - 0.12 - slide, FX = RX - (LONG - 0.02) * front
        yarns.forEach((y, i) => { const { d, z } = spinners[i], held = t < 5.75, x1 = held ? d.position.x - 0.05 : FX; y.visible = t > 1.9 && t < 9.6 && x1 > WX + 0.02; y.position.set(WX, YY, BZ + z * 0.7); const zz = held ? BZ + z : BZ, dx = x1 - WX, dz = zz - (BZ + z * 0.7); y.scale.x = Math.max(0.01, Math.hypot(dx, dz)); y.rotation.set(0, Math.atan2(-dz, dx), 0) })
        // Out of the front, along the quay, and up into the ship.
        const go = ramp(t, OUTB, OUTB + 0.9), aboard = ramp(t, 11.1, 12); rope.visible = t > 6.7 && t < 12; rope.position.set(lerp(lerp(RX, RX + 0.1, go), SX - 0.2, aboard), YY + 0.1 * ramp(t, 9.7, 10.1) + 0.03 * Math.sin(t * 13) * hold(t, OUTB, OUTB + 0.1, 11, 11.2) + 0.08 * aboard, lerp(BZ, 0.8, go)); rope.scale.x = Math.max(0.02, 1 - aboard); twist.rotation.x = 9 * Math.max(0, Math.min(t, 9.6) - 6.7); beads.forEach((b, i) => (b.visible = front * N > i))
        sails.forEach((s, i) => (s.scale.y = 0.14 + 0.86 * pop(part(t, 12 + i * 0.2, 12.35 + i * 0.2)) * (1 - ramp(t, 15 + i * 0.1, 15.5 + i * 0.1)))); ship.rotation.z = 0.03 * Math.sin(t * 1.7) + 0.05 * boing(t, 13.35, 9, 2); ship.position.y = -0.1 + 0.008 * Math.sin(t * 2)
        { const k = part(t, 13.35, 14.6); puff.visible = k > 0 && k < 1; puff.position.set(SX - 0.1 - 0.12 * k, 0.03 + 0.2 * k, SZ + 0.2 + 0.1 * k); puff.scale.setScalar(Math.max(0.01, pop(Math.min(1, k * 4)) * (1 - k * k))) }
      },
      idle(t) { ship.rotation.z = 0.02 * Math.sin(t * 1.3); spinners.forEach((s) => (s.d.visible = false)); turner.d.visible = rope.visible = puff.visible = false; yarns.forEach((y) => (y.visible = false)) },
      focus: 0.08, look: [0.34, 0.26, 0.36], walk: [[0, 0, 36], [9.6, 0, 36], [11.4, 14, 30]], photo: 8.9,
    })
  }

  // ---------- six glasses before breakfast ----------
  {
    const { g, out } = plot(stage, 'brunn'), CZ = -0.22, RX = 0.66, RZ = 0.4
    lawn(kit, g, '#a5d064', 1.05, 3); kit.area(g, '#e6d9bd', Array.from({ length: 28 }, (_, i): [number, number] => [Math.sin((i / 28) * TAU) * (RX + 0.12), CZ + Math.cos((i / 28) * TAU) * (RZ + 0.12)]), { y: 0, h: 0.018 })
    kit.area(g, '#a5d064', Array.from({ length: 24 }, (_, i): [number, number] => [Math.sin((i / 24) * TAU) * (RX - 0.13), CZ + Math.cos((i / 24) * TAU) * (RZ - 0.13)]), { y: 0, h: 0.022 }); const spring = springhouse(kit, g, 0.84); spring.position.set(0, 0.015, CZ - 0.02)
    villa(kit, g, -0.72, -0.74, '#e9c983', 0.35, 0.44); villa(kit, g, 0.02, -0.92, '#c9d8c2', 0, 0.46); villa(kit, g, 0.74, -0.7, '#e3a98c', -0.4, 0.42)
    for (const [x, z, h, i] of [[-0.98, -0.3, 0.4, 0], [0.99, -0.28, 0.42, 1], [-0.38, -0.9, 0.42, 2], [0.42, -0.9, 0.38, 3]]) beech(kit, g, x, z, 0, h, i); for (const [x, z, i] of [[-0.97, 0.12, 0], [0.98, 0.14, 1]]) cherry(kit, g, x, z, 0, 0.34, i)
    for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU, x = Math.sin(a) * 0.45, z = CZ + Math.cos(a) * 0.3; if (Math.cos(a) < 0.85) kit.ball(g, ['#e2574c', '#f2c230', '#ffffff', '#c96fb0'][i % 4], 0.022, x, 0.035, z, 0.018) }
    // The maid behind a table with glasses, and a clock that everybody keeps an eye on.
    kit.box(g, '#ffffff', 0.3, 0.012, 0.09, 0, 0.13, 0.03); for (const s of [-1, 1]) kit.box(g, '#d9d2c2', 0.014, 0.12, 0.07, s * 0.13, 0.015, 0.03); for (let i = 0; i < 5; i++) kit.disk(g, kit.glass('#e8b987', 0.85), 0.013, 0.035, -0.11 + i * 0.055, 0.142, 0.03, 0.015, 8)
    const maid = man(kit, g, '#3f5f86', { skirt: '#3f5f86', scarf: '#ffffff' }, 0.42); kit.box(maid.d, '#ffffff', 0.12, 0.2, 0.02, 0, 0.06, 0.12); maid.d.position.set(0, 0.02, -0.055)
    const KX = 0.86, KZ = 0.32; kit.rod(g, '#3a4a44', [KX, 0, KZ], [KX, 0.52, KZ], 0.016); const dial = kit.group(g, KX, 0.62, KZ); const rim = kit.disk(dial, '#3a4a44', 0.135, 0.05, 0, 0, -0.025, 0.135, 24); rim.rotation.x = Math.PI / 2; const face = kit.disk(dial, '#fffdf4', 0.115, 0.01, 0, 0, 0.02, 0.115, 24); face.rotation.x = Math.PI / 2; for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; kit.box(dial, '#3a2a22', i % 3 ? 0.008 : 0.014, i % 3 ? 0.014 : 0.024, 0.006, Math.sin(a) * 0.096, Math.cos(a) * 0.096 - 0.01, 0.031) }
    const hour = kit.live(dial, 0, 0, 0.036), minute = kit.live(dial, 0, 0, 0.042); kit.box(hour, '#3a2a22', 0.018, 0.062, 0.006); kit.box(minute, '#c2402f', 0.01, 0.092, 0.006)
    // The band, which plays the walk.
    const band = [0, 1].map((i) => { const m = man(kit, g, '#a8362f', { trousers: '#f4efe0', hat: '#7a231f' }, 0.44); m.d.position.set(-0.92 + i * 0.17, 0.015, 0.42 + i * 0.08); m.d.rotation.y = 0.8; const horn = kit.group(m.d, 0, 0.3, 0.13); if (i) { kit.disk(horn, '#f4efe0', 0.12, 0.09, 0, -0.06, 0.02, 0.12, 16).rotation.x = 0.2 } else { const bell = kit.cone(horn, '#e8b83a', 0.1, 0.17, 0.02, 0.24, 0.02, 14); bell.rotation.x = Math.PI + 0.3; kit.ring(horn, '#e8b83a', 0.065, 0.018, 0, -0.02, 0) } return m })
    // Breakfast stands ready the whole time, which does not make it easier.
    const TZ = 0.72, W = 1.32; kit.box(g, '#ffffff', W, 0.014, 0.17, 0, 0.12, TZ); kit.box(g, '#f1ead8', W, 0.07, 0.006, 0, 0.055, TZ + 0.085); for (let i = 0; i < 6; i++) { const x = (i - 2.5) * 0.215; kit.box(g, '#8a6a4c', 0.09, 0.08, 0.07, x, 0, TZ - 0.17); kit.disk(g, '#dfe9ec', 0.036, 0.006, x, 0.134, TZ - 0.02, 0.04, 14); kit.ball(g, ['#d9983f', '#c9803a'][i % 2], 0.024, x, 0.153, TZ - 0.02, 0.018); kit.disk(g, '#ffffff', 0.014, 0.026, x + 0.06, 0.134, TZ + 0.03, 0.018, 9) } for (const x of [-0.32, 0.32]) { kit.lathe(g, '#cfd6da', [[0, 0], [0.028, 0], [0.034, 0.03], [0.018, 0.065], [0, 0.075]], x, 0.134, TZ + 0.02, 12) } kit.disk(g, '#f7e2b0', 0.05, 0.045, 0, 0.134, TZ + 0.02, 0.045, 14); kit.ball(g, '#c9303a', 0.014, 0, 0.19, TZ + 0.02)
    const LOOK: [string, Parameters<typeof doll>[3]][] = [['#8f5f9c', { skirt: '#8f5f9c', hat: '#f4efe0' }], ['#3a3f4c', { hat: '#26262c', tall: true }], ['#e6a0a8', { skirt: '#e6a0a8', hat: '#c9566a', hair: '#c9a05a' }], ['#6d6250', { hat: '#8a7a5a', trousers: '#4a4438' }], ['#6fa3a0', { skirt: '#6fa3a0', hat: '#f2d98a' }], ['#4a5a7a', { hat: '#26262c', tall: true, hair: '#d9d6cf' }]]
    const guests = LOOK.map(([c, l]) => { const m = man(kit, g, c, l, 0.46), cup = kit.live(m.d, 0.05, 0.3, 0.17); kit.disk(cup, kit.glass('#e59a5a', 0.9), 0.032, 0.07, 0, 0, 0, 0.038, 9); kit.rod(cup, '#f4fbff', [0, 0.02, 0], [-0.045, 0.125, -0.06], 0.007); return { ...m, cup } })
    // They slow down where the glasses are. One comes past every .62 seconds.
    const LAP = 6 * 0.62, turn = (i: number, t: number) => { const u = (t / LAP + i / 6) * TAU; return u + 0.55 * Math.sin(u + Math.PI) }, T0 = 0, STOP = 9.35, at = (i: number, t: number): [number, number] => { const a = turn(i, t); return [Math.sin(a) * RX, CZ + Math.cos(a) * RZ] }
    const chair = (i: number): [number, number] => [([4, 1, 5, 2, 0, 3][i] - 2.5) * 0.215, TZ - 0.15], walk = (t: number) => Math.min(t, STOP) - T0, sips = Array.from({ length: 14 }, (_, n) => 0.62 * (n + 1)).filter((q) => q > 0.9 && q < 9)
    act('brunn', g, {
      seconds: 15.5,
      cues: [...sips.map((q, n): Cue => [q, () => { sound.glide(260 + (n % 3) * 40, 620, { dur: 0.16, vol: 0.07 }); sound.note([48, 55][n % 2], { voice: 'brass', dur: 0.14, vol: 0.1 }) }]), ...sips.map((q, n): Cue => [q + 0.31, () => sound.note([64, 67, 71, 67][n % 4], { voice: 'brass', dur: 0.1, vol: 0.05 })]), ...[0, 1, 2].map((i): Cue => [9.35 + i * 0.22, () => sound.note(79, { voice: 'bell', dur: 0.7, vol: 0.16 })]), [9.9, () => sound.hiss({ from: 500, to: 1100, dur: 0.7, vol: 0.1 })], [10.9, () => { sound.tune('60:.5 64:.5 67:.5 72:1.5', { bpm: 170, voice: 'wood', vol: 0.15 }); sparks.burst(out(0, 0.3, TZ), { n: 18, colors: ['#ffffff', '#f7e2b0'], up: 0.8, speed: 0.6 }) }], ...[11.6, 12.2, 12.8].map((q): Cue => [q, () => sound.note(90, { voice: 'glass', dur: 0.2, vol: 0.09 })])],
      play(t) {
        const rest = ramp(t, 14.2, 15.3), end = 6 + 3 * part(t, 0.9, STOP); { const h = lerp(end, 6, rest); hour.rotation.z = -(h / 12) * TAU; minute.rotation.z = -(h % 1) * TAU }
        guests.forEach(({ d, arms, cup }, i) => {
          const start = at(i, 0), from = at(i, walk(STOP)), seat = chair(i), go = 9.9 + i * 0.05; let drink = 0, brr = 0; d.rotation.set(0, 0, 0)
          if (t < go) {
            const a = turn(i, walk(t)), [x, z] = at(i, walk(t)), u = ((((walk(t) / LAP + i / 6) % 1) + 1) % 1), near = Math.min(u, 1 - u), on = t > 0.02 && t < STOP; d.position.set(x, 0.02 + (on ? 0.014 * Math.abs(Math.sin(t * 10 + i)) : 0), z)
            drink = on ? Math.max(0, 1 - near / 0.085) : 0; brr = on && u > 0.05 && u < 0.24 ? Math.sin(((u - 0.05) / 0.19) * Math.PI) : 0
            const along = Math.atan2(Math.cos(a) * RX, -Math.sin(a) * RZ); d.rotation.y = lerp(along, along > 0 ? 0 : 0, Math.min(1, drink * 1.6 + brr * 0.6)); d.rotation.z = 0.16 * Math.sin(t * 38) * brr; if (t >= STOP) d.rotation.y = 0.2 * i - 0.5
          } else if (t < 14) { const side: [number, number] = [seat[0] * 1.05, 0.4]; if (t < go + 0.45) stroll(d, t, from, side, go, go + 0.45, 0.02); else if (!stroll(d, t, side, seat, go + 0.45, go + 0.8, lerp(0.02, 0.05, part(t, go + 0.45, go + 0.8)))) d.rotation.y = 0; if (t > go + 0.8) d.position.y = 0.05 + 0.012 * Math.abs(Math.sin(t * 5 + i)) }
          else if (!stroll(d, t, seat, start, 14, 15.3, 0.02)) d.rotation.y = 0
          const eat = hold(t, 11.2, 11.5, 13.6, 13.9), bite = eat * Math.max(0, Math.sin(t * 6 + i * 1.7)), hurry = hold(t, 9.9, 10, 10.6, 10.8); cup.visible = drink > 0.05; arms.forEach((a, s) => a.rotation.set((s ? -1.75 : -0.9) * drink - 0.6 * brr - 2.4 * hurry - (0.7 + 1.1 * (s ? bite : 0)) * eat, 0, s && drink ? -0.35 * drink : (s ? 1 : -1) * 0.7 * brr)); d.scale.set(0.46 * (1 + 0.14 * brr), 0.46 * (1 - 0.13 * brr), 0.46 * (1 + 0.14 * brr))
        })
        maid.arms.forEach((a, s) => a.rotation.set(-1.2 - 0.35 * Math.sin((t / 0.62) * TAU + s * 3) * hold(t, 0.8, 1, 9, 9.3), 0, 0)); band.forEach((m, i) => { const on = hold(t, 0.8, 1, 9, 9.3); m.arms.forEach((a, s) => a.rotation.set(-1.2 + (i ? 0.45 * Math.sin((t / 0.62) * TAU + s * Math.PI) : 0) * on, 0, (s ? -1 : 1) * 0.3)); m.d.scale.y = 0.44 * (1 + 0.07 * Math.max(0, Math.sin((t / 0.62) * TAU)) * on) })
      },
      focus: 0.078, look: [0.02, 0.3, 0.22], walk: [[0, 0, 33], [9.3, 0, 33], [10.8, 0, 28, 0.78], [13.8, 0, 28, 0.78], [15, 0, 33]], photo: 12.1,
    })
  }

  // ---------- four days in June ----------
  {
    const { g, out } = plot(stage, 'rock')
    lawn(kit, g, '#a6d162', 1.25, 5); lawn(kit, g, '#b9dc7a', 0.95, 8, 0.1, 0, 0.037)
    for (const [x, z, i, s] of [[-0.86, -0.54, 0, 'falu'], [0.93, -0.02, 2, 'falu']] as const) home(kit, g, s, x, z, { y: 0.01, w: 0.24, d: 0.32, h: 0.19, i, turn: i ? -0.6 : 0.6, chimney: true }); oak(kit, g, 0.98, -0.42, 0, 0.42, 1); cherry(kit, g, 0.8, -0.62, 0, 0.32, 0); cherry(kit, g, -0.72, -0.86, 0, 0.32, 1); beech(kit, g, 0.98, 0.42, 0, 0.36, 2)
    // Those who live here all year.
    const cow = (c: string, patch: string) => { const o = kit.live(g), b = kit.group(o); kit.ball(b, c, 0.105, 0, 0.13, 0, 0.066, 0.062); kit.box(b, c, 0.17, 0.09, 0.1, 0, 0.095, 0); kit.ball(b, patch, 0.05, 0.03, 0.155, 0.035, 0.042, 0.04); kit.ball(b, patch, 0.045, -0.06, 0.15, -0.03, 0.04, 0.045); for (const x of [-0.065, 0.065]) for (const z of [-0.035, 0.035]) kit.box(b, '#f4efe4', 0.022, 0.1, 0.022, x, 0, z); const head = kit.live(o, 0.095, 0.165, 0); kit.ball(head, c, 0.05, 0.035, 0, 0, 0.036, 0.034); kit.ball(head, '#f0b8a8', 0.026, 0.078, -0.012, 0, 0.022, 0.026); for (const s of [-1, 1]) { kit.ball(head, '#1d1a1c', 0.007, 0.055, 0.017, s * 0.027); kit.rod(head, '#efe6cf', [0.015, 0.025, s * 0.02], [0.02, 0.062, s * 0.042], 0.006); kit.ball(head, patch, 0.018, 0.005, 0.014, s * 0.042, 0.01, 0.012) } o.scale.setScalar(1.15); return { o, head } }
    const cows = [cow('#f4efe4', '#3a302c'), cow('#a8573a', '#f4efe4'), cow('#f4efe4', '#3a302c')], FIELD: [number, number, number][] = [[-0.52, 0.86, 0.35], [0.02, 0.98, 2.75], [0.56, 0.84, 2.6]]; cows.forEach(({ o }, i) => { o.position.set(FIELD[i][0], 0.018, FIELD[i][1]); o.rotation.y = FIELD[i][2] })
    for (let i = 0; i < 11; i++) { kit.box(g, '#b9a68a', 0.016, 0.11, 0.016, -0.95 + i * 0.19, 0.01, 0.68) } for (const y of [0.05, 0.09]) kit.box(g, '#cbb89a', 1.9, 0.012, 0.008, 0, y, 0.68)
    // The stage comes in two halves, on wheels, and closes like a mouth organ in its case.
    const half = [-1, 1].map((s) => { const o = kit.live(g); kit.box(o, '#26262c', 0.52, 0.13, 0.36, s * 0.26, 0.03, 0); kit.box(o, '#17171b', 0.5, 0.6, 0.03, s * 0.25, 0.14, -0.165); kit.box(o, '#8f959c', 0.56, 0.03, 0.42, s * 0.28, 0.72, 0); kit.box(o, '#33343c', 0.54, 0.05, 0.4, s * 0.27, 0.745, 0); for (const z of [-0.18, 0.19]) kit.box(o, '#b9bec4', 0.026, 0.62, 0.026, s * 0.52, 0.12, z); for (let i = 0; i < 4; i++) kit.box(o, '#0f0f12', 0.12, 0.1, 0.09, s * 0.6, 0.03 + i * 0.105, 0.14); for (const x of [0.12, 0.42]) kit.disk(o, '#1d1a1c', 0.032, 0.03, s * x, 0.032, 0.185, 0.032, 10).rotation.x = Math.PI / 2; return o })
    const LAMPS = ['#ff4d3d', '#ffd23d', '#4da3ff', '#c65dff'], beams = LAMPS.map((c, i) => { const o = kit.live(g, -0.36 + i * 0.24, 0.71, -0.42); kit.box(o, '#0f0f12', 0.05, 0.04, 0.05, 0, -0.02, 0); const m = new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.34, depthWrite: false, side: T.DoubleSide }), b = kit.cone(o, m, 0.12, 0.6, 0, -0.61, 0, 14); b.castShadow = false; return o })
    const flames = [-1, 1].map((s) => { const o = kit.live(g, s * 0.42, 0.16, -0.33); kit.cone(o, kit.lit('#ff8a2a'), 0.05, 0.34, 0, 0, 0, 8); kit.cone(o, kit.lit('#ffe07a'), 0.03, 0.22, 0, 0, 0.012, 8); return o })
    const STAR = [['#18181c', '#d9b45a'], ['#18181c', '#3a2a22'], ['#2c2c34', '#b5482e']], band = STAR.map(([c, hair], i) => { const m = man(kit, g, c, { trousers: '#18181c', hair }, 0.5), mane = kit.live(m.d, 0, 0.47, -0.02); kit.ball(mane, hair, 0.1, 0, 0.0, -0.02, 0.085, 0.09); kit.ball(mane, hair, 0.075, 0, -0.1, -0.06, 0.12, 0.04); if (i !== 1) { const axe = kit.group(m.d, 0, 0.23, 0.12); axe.rotation.z = 0.35; kit.cut(axe, i ? '#4da3ff' : '#e8303a', [[-0.16, 0.08], [-0.02, 0.025], [0.03, 0.05], [0.03, -0.05], [-0.02, -0.025], [-0.16, -0.08], [-0.08, 0]], 0.03); kit.box(axe, '#3a2a22', 0.25, 0.022, 0.02, 0.14, -0.011, 0) } return { ...m, mane } })
    const drums = kit.live(g); for (const [x, z, r] of [[0, 0.03, 0.07], [-0.12, 0.02, 0.045], [0.12, 0.02, 0.045]]) { const d = kit.disk(drums, '#c9303a', r, 0.07, x, 0.07, z, r, 14); d.rotation.x = Math.PI / 2; const f = kit.disk(drums, '#f4efe4', r * 0.88, 0.074, x, 0.07, z, r * 0.88, 14); f.rotation.x = Math.PI / 2 } for (const s of [-1, 1]) { kit.rod(drums, '#b9bec4', [s * 0.19, 0, 0], [s * 0.19, 0.17, 0], 0.005); kit.disk(drums, '#e8c24a', 0.055, 0.006, s * 0.19, 0.17, 0, 0.055, 12) }
    // Rows of eight, all in black. Every other row comes from the left.
    const HAIR = ['#3a2a22', '#d9b45a', '#6d4630', '#8a8078', '#b5482e', '#1d1a1c'], rows = Array.from({ length: 5 }, (_, r) => { const o = kit.live(g), n = r % 2 ? 8 : 9; for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 0.155 + 0.03 * (dice(i, r) - 0.5), d = extra(kit, o, ['#1b1b20', '#26262e', '#1b1b20', '#3a2230'][(i * 3 + r) % 4], { trousers: ['#26304a', '#1b1b20'][i % 2], hair: HAIR[(i * 5 + r) % 6] }, 0.39 + 0.05 * dice(i, r + 4)); d.position.set(x, 0, 0.03 * (dice(i, r + 9) - 0.5)); d.rotation.y = Math.PI; if ((i + r) % 5 !== 2) kit.ball(d, HAIR[(i * 5 + r) % 6], 0.085, 0, 0.36, -0.055, 0.13, 0.045); for (const s of (i + r) % 3 ? [1] : [-1, 1]) { kit.rod(d, '#f0c09a', [s * 0.09, 0.32, 0], [s * 0.13, 0.56, 0.03], 0.024); for (const q of [-1, 1]) kit.rod(d, '#f0c09a', [s * 0.13 + q * 0.016, 0.56, 0.03], [s * 0.13 + q * 0.022, 0.63, 0.03], 0.009) } } return o })
    const BEAT = 0.42, R0 = 4.2, R1 = 12.6, beat = (t: number) => (t - R0) / BEAT, hits = Array.from({ length: 20 }, (_, i) => R0 + i * BEAT), RIFF = [40, 40, 43, 40, 45, 43, 40, 38]
    act('rock', g, {
      seconds: 17,
      cues: [[0.4, () => sound.note(50, { voice: 'brass', dur: 0.7, vol: 0.07 })], [1.1, () => sound.glide(70, 120, { dur: 1.2, vol: 0.1 })], [2.3, () => sound.note(36, { voice: 'wood', dur: 0.3, vol: 0.28 })], [2.6, () => sound.hiss({ from: 500, to: 1500, dur: 1.5, vol: 0.12 })], ...hits.flatMap((q, i): Cue[] => [[q, () => { const n = RIFF[i % 8]; sound.note(n, { voice: 'brass', dur: 0.3, vol: 0.13 }); sound.note(n + 7, { voice: 'brass', dur: 0.3, vol: 0.1 }); sound.note(i % 2 ? 48 : 31, { voice: 'wood', dur: 0.12, vol: 0.26 }) }], [q + BEAT / 2, () => sound.hiss({ from: 5000, to: 3000, dur: 0.06, vol: 0.05 })]]), ...[R0 + 8 * BEAT, R0 + 16 * BEAT].map((q): Cue => [q, () => { sound.hiss({ from: 300, to: 2200, dur: 0.6, vol: 0.2 }); for (const s of [-1, 1]) sparks.burst(out(s * 0.42, 0.4, -0.33), { n: 26, colors: ['#ff8a2a', '#ffe07a', '#ff4d3d'], up: 2.2, speed: 0.6 }) }]), [R1, () => { sound.tune('40:3', { bpm: 120, voice: 'brass', vol: 0.15 }); sound.hiss({ from: 900, to: 1800, dur: 1.6, vol: 0.14 }) }], [15.6, () => sound.note(48, { voice: 'brass', dur: 0.9, vol: 0.08 })]],
      play(t) {
        const come = ramp(t, 0.9, 2.3), gone = ramp(t, 14.2, 15.6), k = come * (1 - gone), stageOn = t > 0.85 && t < 15.65, SZ = -0.5
        half.forEach((o, i) => { const s = i ? 1 : -1; o.visible = stageOn; o.position.set(s * (1 - k) * 2.6, 0.012, SZ - 0.02 * boing(t, 2.3, 22, 6)); o.scale.setScalar(Math.max(0.01, Math.min(1, k * 7))) })
        const b = beat(t), playing = t > R0 && t < R1, bang = playing ? Math.max(0, Math.cos(b * TAU)) : 0, on = hold(t, 2.6, 2.9, 14, 14.2)
        beams.forEach((o, i) => { o.visible = t > 3.6 && t < 13.6; o.rotation.set(-0.75 + 0.25 * Math.sin(b * 1.6 + i), 0, 0.5 * Math.sin(b * 1.2 + i * 1.6)) }); flames.forEach((o) => { const q = Math.max(hold(t, R0 + 8 * BEAT, R0 + 8 * BEAT + 0.1, R0 + 8 * BEAT + 0.6, R0 + 8 * BEAT + 0.9), hold(t, R0 + 16 * BEAT, R0 + 16 * BEAT + 0.1, R0 + 16 * BEAT + 0.6, R0 + 16 * BEAT + 0.9)); show(o, q * (0.9 + 0.15 * Math.sin(t * 40))) })
        band.forEach(({ d, arms, mane }, i) => { const x = [-0.27, 0, 0.27][i], z = SZ + [0.06, -0.09, 0.08][i], y = 0.17; d.visible = on > 0; if (t < 3.6) d.position.set(lerp(x * 0.3, x, ramp(t, 2.6, 3.4)), y, lerp(SZ - 0.12, z, ramp(t, 2.6, 3.4))); else d.position.set(x, y + (playing && i !== 1 ? 0.05 * bang : 0) + 0.12 * hop(t, R1 - 0.1, R1 + 0.4), lerp(z, SZ - 0.12, ramp(t, 13.6, 14))); d.scale.setScalar(0.5 * Math.max(0.02, on)); d.rotation.set(playing ? 0.42 * bang : 0, [0.35, 0, -0.35][i], 0); mane.rotation.x = playing ? 1.2 * bang - 0.5 : 0; arms.forEach((a, s) => a.rotation.set(i === 1 ? -1.4 + (playing ? 0.7 * Math.sin(b * TAU * 2 + s * Math.PI) : 0) : s ? -1.0 + (playing ? 0.5 * Math.sin(b * TAU * 2) : 0) : -1.25, 0, i === 1 ? 0 : s ? -0.5 : 0.8)); if (t > R1 && t < 13.6) arms[1].rotation.set(-2.9, 0, 0.3) })
        drums.visible = stageOn && k > 0.98; drums.position.set(0, 0.17, SZ + 0.06)
        rows.forEach((o, i) => { const a = ramp(t, 2.6 + i * 0.16, 3.9 + i * 0.16), q = ramp(t, 13.2 + i * 0.12, 14.6 + i * 0.12), x = -1.6 * (1 - a + q), off = (i * 0.07) % 0.2, bb = playing ? Math.max(0, Math.cos((b - off) * TAU)) : 0; o.visible = a > 0 && q < 1; o.scale.setScalar(Math.max(0.01, Math.min(1, Math.min(a, 1 - q) * 2.5))); o.position.set(x + (i % 2 ? 0.03 : -0.02), 0.02 + 0.045 * (playing ? Math.abs(Math.sin(b * Math.PI + i * 0.2)) : 0) + 0.02 * Math.abs(Math.sin(t * 12)) * (a < 1 || q > 0 ? 1 : 0), -0.14 + i * 0.155); o.rotation.x = -0.34 * bb })
        // They look up. They chew on it. They get it.
        cows.forEach(({ o, head }, i) => { const late = R0 + 7 * BEAT + i * 2 * BEAT, into = hold(t, late, late + 0.3, 16 + i * 0.2, 16.6), look = hold(t, 1.2 + i * 0.1, 1.6 + i * 0.1, 15.8, 16.5); o.rotation.y = lerp(FIELD[i][2], [1.0, 1.5, 2.1][i], look); head.rotation.z = -0.75 * (1 - look) + 0.12 * Math.sin(t * 5 + i) * (1 - into) - 0.85 * into * Math.max(0, Math.cos(b * TAU)) + 0.25 * into; o.position.y = 0.018 + 0.02 * into * Math.abs(Math.sin(b * Math.PI)) })
      },
      idle(t) { cows.forEach(({ head }, i) => (head.rotation.z = -0.75 + 0.12 * Math.sin(t * 2 + i))) },
      focus: 0.088, look: [0, 0.5, -0.05], walk: [[0, 0, 32]], photo: 8.0,
    })
  }
}
