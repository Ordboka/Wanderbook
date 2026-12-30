// What the big things on the map do when somebody reads about them.
import type * as T from 'three'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import type { World3D } from '@/engine/world'
import { doll, limb, rowboat, show } from '../sweden/shared'
import { ground } from './ground'
import { BRICK, DARK, SAND, TILE, V, baroque, bushes, cross, fisher, flag, lawn, pine, round, vane } from './models'

export type Cue = [number, () => void]
export type Stage = Pick<World3D, 'kit' | 'root' | 'sound' | 'sparks' | 'act' | 'secret' | 'every'>
/** People who are on their way: how far, and whether their feet move. */
export const step = (t: number, k: number, fast = 10) => (k > 0 && k < 1 ? 0.022 * Math.abs(Math.sin(t * fast)) : 0)

export function sights({ kit, root, sound, sparks, act }: Stage) {
  const land = ground(), { spot, floor } = land

  // ---------- Trakai: the castle that was built twice ----------
  {
    const s = spot('trakai'), g = kit.live(root, s.x, s.y, s.z)
    kit.disk(g, '#b9b184', 1.5, 0.02, 0, -0.012, 0, 1.48, 44); kit.disk(g, kit.water('#2f7fb0', '#8fd2e4'), 1.43, 0.02, 0, 0, 0, 1.43, 44); kit.area(g, '#86b356', [[-0.78, -0.35], [-0.35, -0.72], [0.4, -0.74], [0.82, -0.3], [0.8, 0.28], [0.35, 0.56], [-0.4, 0.58], [-0.82, 0.22]], { y: 0, h: 0.06 })
    for (const [x, z, r] of [[-1.15, -0.55, 0.14], [1.12, -0.68, 0.17], [-0.98, 0.78, 0.13]]) { kit.disk(g, '#86b356', r, 0.045, x, 0, z, r * 0.85, 14); kit.tree(g, x - 0.03, z, 0.32, 0.03); kit.spruce(g, x + 0.07, z - 0.03, 0.26, 0.03) }
    // The footbridge to the shore in front.
    for (let i = 0; i < 9; i++) { kit.box(g, i % 2 ? '#b08a5c' : '#a57f52', 0.15, 0.02, 0.105, 0.1, 0.075, 0.6 + i * 0.1); if (i % 2 === 0) for (const k of [-1, 1]) kit.rod(g, '#7a5a3c', [0.1 + k * 0.07, 0, 0.6 + i * 0.1], [0.1 + k * 0.07, 0.14, 0.6 + i * 0.1], 0.01) } for (const k of [-1, 1]) kit.rod(g, '#7a5a3c', [0.1 + k * 0.07, 0.135, 0.58], [0.1 + k * 0.07, 0.135, 1.42], 0.007)
    // Each part is a piece that can be taken down, and put up again.
    const bits: T.Object3D[] = [], bit = (make: (p: T.Object3D) => void, x = 0, z = 0) => { const o = kit.live(g, x, 0.055, z); make(o); bits.push(o); return o }
    const windows = (p: T.Object3D, n: number, w: number, y: number, z: number) => { for (let i = 0; i < n; i++) { const x = ((i + 0.5) / n - 0.5) * w; for (const k of [-1, 1]) { kit.box(p, kit.window, 0.028, 0.065, 0.012, x, y, k * z); kit.cone(p, DARK, 0.022, 0.025, x, y + 0.062, k * z, 4) } } }
    const wall = (x: number, z: number, long: number, turn: number) => bit((p) => { p.rotation.y = turn; kit.box(p, '#8d8378', long, 0.07, 0.07); kit.box(p, BRICK, long, 0.23, 0.062); kit.box(p, DARK, long, 0.02, 0.08, 0, 0.16, 0); for (let i = 0; i < Math.round(long / 0.08); i++) kit.box(p, BRICK, 0.045, 0.04, 0.062, -long / 2 + 0.04 + i * 0.08, 0.23, 0) }, x, z)
    wall(-0.34, 0.4, 0.6, 0); wall(0.4, 0.4, 0.42, 0); wall(-0.66, 0.02, 0.72, Math.PI / 2); wall(0.63, 0.02, 0.72, Math.PI / 2)
    for (const [x, z, h] of [[-0.66, 0.4, 0.3], [0.63, 0.4, 0.3], [-0.66, -0.38, 0.32]]) bit((p) => round(kit, p, 0.115, h, 0, 0, 0.19), x, z)
    bit((p) => { for (const k of [-1, 1]) kit.box(p, BRICK, 0.06, 0.4, 0.17, k * 0.085, 0, 0); kit.box(p, BRICK, 0.12, 0.2, 0.17, 0, 0.2, 0); kit.box(p, '#4a3527', 0.11, 0.2, 0.02, 0, 0, -0.05); kit.cut(p, TILE, [[-0.14, 0], [0.14, 0], [0, 0.17]], 0.19, 0, 0.4, 0) }, 0.1, 0.42)
    const wing = (x: number, h: number) => bit((p) => { kit.box(p, '#8d8378', 0.22, 0.07, 0.5); kit.box(p, BRICK, 0.21, h, 0.49); for (let i = 0; i < 3; i++) for (const k of [-1, 1]) for (const y of [0.12, 0.28]) { kit.box(p, kit.window, 0.012, 0.06, 0.035, k * 0.106, y, -0.16 + i * 0.16) } kit.cut(p, TILE, [[-0.14, 0], [0.14, 0], [0, 0.18]], 0.52, 0, h, 0); kit.cut(p, BRICK, [[-0.1, 0], [0.1, 0], [0, 0.14]], 0.53, 0, h, 0); windows(p, 2, 0.17, 0.26, 0.25) }, x, -0.28)
    wing(-0.3, 0.42); wing(0.36, 0.42)
    for (const i of [0, 1, 2]) bit((p) => { const w = 0.27 - i * 0.012, y = i * 0.27; p.position.y += y; if (!i) kit.box(p, '#8d8378', w + 0.02, 0.09, w + 0.02); kit.box(p, i % 2 ? '#ad4e37' : BRICK, w, 0.275, w); for (const k of [-1, 1]) { kit.box(p, kit.window, 0.04, 0.1, 0.012, 0, 0.1, k * (w / 2 + 0.002)); kit.box(p, kit.window, 0.012, 0.1, 0.04, k * (w / 2 + 0.002), 0.1, 0) } if (i === 2) { kit.box(p, DARK, 0.29, 0.03, 0.29, 0, 0.25, 0); const c = kit.cone(p, TILE, 0.225, 0.3, 0, 0.275, 0, 4); c.rotation.y = Math.PI / 4 } }, 0.03, -0.5)
    // Behind, not in front: the stumps that were left, and what grew there.
    const ruin = kit.live(g, 0, 0.055, 0); for (const [x, z, w, h] of [[-0.5, 0.4, 0.2, 0.1], [-0.66, 0.1, 0.07, 0.16], [0.52, 0.4, 0.16, 0.08], [0.63, -0.1, 0.07, 0.14], [-0.3, -0.42, 0.2, 0.17], [0.38, -0.42, 0.2, 0.13], [0.03, -0.5, 0.26, 0.24], [0.1, 0.42, 0.1, 0.12]]) { kit.box(ruin, '#9d8a7a', w, h, 0.08, x, 0, z); kit.box(ruin, BRICK, w * 0.5, h * 1.35, 0.075, x - w * 0.2, 0, z) } for (let i = 0; i < 18; i++) kit.box(ruin, i % 2 ? BRICK : '#8d8378', 0.05, 0.03, 0.035, lerp(-0.6, 0.6, dice(i, 1)), 0, lerp(-0.45, 0.4, dice(i, 2))).rotation.y = i
    const wild = [[-0.15, -0.1], [0.2, -0.2], [-0.45, -0.15], [0.45, 0.15], [-0.2, 0.22]].map(([x, z], i) => { const o = kit.live(g, x, 0.05, z); kit.tree(o, 0, 0, 0.42 + 0.1 * (i % 2), 0, ['#6fa653', '#83b45c'][i % 2]); return o })
    const boats = ['#c8402f', '#f0ead8'].map((c, i) => { const b = kit.live(g); rowboat(kit, b, c, 0.34); const d = doll(kit, b, i ? '#3f78b5' : '#e2b24a', i ? { hat: '#efe3c0' } : { skirt: '#c85f7a', hair: '#e2c069' }); d.scale.setScalar(0.34); d.position.set(-0.03, 0.02, 0); d.rotation.y = -Math.PI / 2; const oars = [-1, 1].map((k) => { const o = kit.live(b, -0.01, 0.07, k * 0.05); kit.rod(o, '#d9b98a', [0, 0, 0], [0.02, -0.04, k * 0.16], 0.006); return o }); return { b, oars } })
    const crew = [0, 1, 2, 3].map((i) => { const c = ['#4a6a8a', '#8a6a3c', '#6f7f5a', '#a5563c'][i], d = doll(kit, g, c, { hat: '#8d8f94', trousers: '#4a4a52' }), a = limb(kit, d, c, 1), brick = kit.live(a, 0.02, -0.2, 0.02); kit.box(brick, BRICK, 0.13, 0.07, 0.08); return { d, a, brick } }), POST: P2[] = [[-0.45, 0.56], [0.5, 0.56], [0.86, -0.15], [-0.15, 0.12]]
    const pennant = [[-0.66, 0.4, 0.54], [0.63, 0.4, 0.54]].map(([x, z, y]) => { const o = kit.live(g, x, y, z); kit.rod(o, '#e8e0cc', [0, 0, 0], [0, 0.17, 0], 0.007); kit.box(o, '#c1272d', 0.12, 0.07, 0.008, 0.066, 0.09, 0); return o })
    const order = [0, 1, 2, 3, 7, 4, 5, 6, 8, 9, 10, 11, 12], rise = (i: number) => 6.3 + order.indexOf(i) * 0.45
    act('trakai', g, {
      seconds: 15,
      cues: [[1.1, () => sound.hiss({ from: 700, to: 90, dur: 1.8, vol: 0.28 })], ...[1.2, 1.5, 1.9, 2.2].map((q, i): Cue => [q, () => { sound.note(33 - i, { voice: 'wood', dur: 0.3, vol: 0.24 }); sparks.burst(V(s.x - 0.4 + i * 0.3, s.y + 0.25, s.z - 0.1), { n: 18, colors: ['#c9b49a', '#b5533a', '#e2dac6'], up: 0.8, speed: 0.7 }) }]), [3.4, () => sound.tune('67:1 64:.5 65:.5 62:1.5', { bpm: 110, voice: 'glass', vol: 0.09 })], ...order.map((_, i): Cue => [rise(order[i]) + 0.25, () => { sound.note(45 + i, { voice: 'wood', dur: 0.1, vol: 0.2 }) }]), [12.4, () => { sound.tune('60:.5 64:.5 67:.5 72:1.5', { bpm: 170, voice: 'brass', vol: 0.13 }); sparks.burst(V(s.x, s.y + 1.1, s.z - 0.4), { n: 30, colors: ['#fdb913', '#ffffff', '#c1272d'], up: 1, speed: 0.8 }) }]],
      play(t) {
        // Down it comes. For three hundred years people row past a heap of bricks. Then they put it back, piece by piece.
        bits.forEach((o, i) => { const f = part(t, 1 + 0.08 * ((i * 5) % 13), 2 + 0.08 * ((i * 5) % 13)), k = t < 5 ? 1 - f * f : pop(part(t, rise(i), rise(i) + 0.5)); o.visible = k > 0.01; o.scale.y = Math.max(0.01, k); o.rotation.z = t < 5 ? 0.12 * f * (i % 2 ? 1 : -1) : 0 })
        show(ruin, hold(t, 1.4, 2.4, 6.4, 10.5), 1); wild.forEach((o, i) => show(o, hold(t, 2.7 + i * 0.3, 4 + i * 0.3, 5.9 + i * 0.12, 6.3 + i * 0.12), 1))
        boats.forEach(({ b, oars }, i) => { const k = part(t, 2.6 + i * 0.7, 6.6 + i * 0.7), a = t <= 0 ? 0 : k; show(b, t > 0 ? hold(a, 0, 0.07, 0.93, 1) : 0, 1); b.position.set(lerp(-1.02, -0.22, a), 0.035 + 0.006 * Math.sin(t * 3), 0.78 + 0.14 * i); b.rotation.y = 0.05; if (i) { b.position.set(lerp(1.15, 0.4, a), 0.035, 0.82); b.rotation.y = Math.PI - 0.1 } oars.forEach((o) => (o.rotation.y = 0.5 * Math.sin(t * 4))) })
        crew.forEach(({ d, a, brick }, i) => { const [x, z] = POST[i], on = hold(t, 5.7 + i * 0.15, 6.1 + i * 0.15, 13.4, 13.9); show(d, on, 0.42); d.position.set(x + 0.06 * Math.sin(t * 1.6 + i), 0.06 + 0.07 * hop(t, 12.4 + i * 0.1, 12.8 + i * 0.1) + 0.05 * hop(t, 12.85 + i * 0.1, 13.15 + i * 0.1), z); d.rotation.y = [2.6, -2.7, -1.2, 2.2][i] + (t > 12.2 ? -([2.6, -2.7, -1.2, 2.2][i]) * ramp(t, 12.2, 12.5) : 0); const lift = t < 12.2 ? 0.5 + 0.5 * Math.sin(t * 5 + i * 1.7) : 1; a.rotation.x = -0.6 - 1.9 * lift; brick.visible = t < 12.2 && Math.cos(t * 5 + i * 1.7) > -0.2 })
        pennant.forEach((o, i) => { const k = t < 1.6 ? 1 - ramp(t, 0.9, 1.2) : pop(part(t, 12.2 + i * 0.15, 12.6 + i * 0.15)); show(o, k, 1); o.rotation.y = 0.2 * Math.sin(t * 5 + i) })
      },
      idle(t) { pennant.forEach((o, i) => (o.rotation.y = 0.2 * Math.sin(t * 2.4 + i))) },
      focus: 0.08, look: [0, 0.68, 0.1], walk: [[0, 0, 30], [5, 0, 30], [11, -12, 27]], photo: 14.4,
    })
  }

  // ---------- Vilnius: a wolf made of iron ----------
  {
    const s = spot('vilnius'), g = kit.live(root, s.x, s.y, s.z), HX = 0.18, HZ = -0.42, TOP = 0.62
    lawn(kit, g, 1.6, '#8dba5c'); kit.lathe(g, '#6f9f4c', [[0.72, 0], [0.62, 0.16], [0.5, 0.36], [0.42, 0.54], [0.34, TOP], [0, TOP + 0.02]], HX, 0, HZ, 22); kit.path(g, '#d9ccab', [[HX + 0.55, HZ + 0.45], [HX + 0.2, HZ + 0.62]], 0.06, { y: 0.02 }); bushes(kit, g, [[-0.42, -0.5], [-0.35, -0.78], [0.02, -1.1], [0.5, -1.06], [0.82, -0.68], [0.8, -0.3]], 0.13)
    const castle = kit.live(g, HX, TOP, HZ); for (const [w, y, h] of [[0.17, 0, 0.2], [0.155, 0.19, 0.17], [0.14, 0.35, 0.15]]) { kit.disk(castle, w > 0.16 ? '#a9674c' : BRICK, w, h, 0, y, 0, w * 0.97, 8); for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.39; kit.box(castle, '#3b2f2b', 0.035, 0.07, 0.02, Math.sin(a) * w * 0.9, y + 0.06, Math.cos(a) * w * 0.9).rotation.y = a } } kit.disk(castle, DARK, 0.15, 0.025, 0, 0.49, 0, 0.15, 8); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; kit.box(castle, BRICK, 0.045, 0.045, 0.03, Math.sin(a) * 0.13, 0.51, Math.cos(a) * 0.13).rotation.y = a } flag(kit, castle, 0, 0.5, 0, 0.4).scale.setScalar(0.8)
    for (const [a, w] of [[-0.5, 0.2], [2.5, 0.16]]) { const b = kit.box(castle, '#9d8a7a', w, 0.09, 0.05, Math.cos(a) * 0.25, 0, Math.sin(a) * 0.25); b.rotation.y = 1.2 }
    // Below: the cathedral, white as a temple, and its bell tower that stands by itself. Around them the old town, all roofs and spires.
    const town: T.Object3D[] = [], put = (x: number, z: number, make: (p: T.Object3D) => void) => { const o = kit.live(g, x, 0.012, z); make(o); town.push(o) }
    put(-0.42, 0.16, (p) => { kit.disk(p, '#e6dfcf', 0.42, 0.01, 0.06, -0.004, 0.02, 0.42, 26); kit.box(p, '#f8f5ec', 0.3, 0.24, 0.42, 0, 0, -0.05); kit.cut(p, '#6f8f86', [[-0.18, 0], [0.18, 0], [0, 0.1]], 0.46, 0, 0.24, -0.05); kit.cut(p, '#f8f5ec', [[-0.17, 0], [0.17, 0], [0, 0.095]], 0.1, 0, 0.24, 0.18); for (let i = 0; i < 6; i++) kit.disk(p, '#ffffff', 0.016, 0.23, -0.14 + i * 0.056, 0, 0.21, 0.013, 8); kit.box(p, '#d9d2c0', 0.33, 0.02, 0.1, 0, 0, 0.2); for (const x of [-0.1, 0, 0.1]) kit.ball(p, '#e8dfc8', 0.018, x, x ? 0.29 : 0.36, 0.22, 0.03) })
    put(-0.8, 0.44, (p) => { kit.disk(p, '#ece4d2', 0.075, 0.2, 0, 0, 0, 0.072, 12); for (const [r, y, h] of [[0.062, 0.2, 0.13], [0.055, 0.33, 0.12], [0.046, 0.45, 0.1]]) { kit.disk(p, '#fbf8f0', r, h, 0, y, 0, r, 8); kit.disk(p, '#d9c9a4', r + 0.01, 0.012, 0, y + h - 0.01, 0, r + 0.01, 8); for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU; kit.box(p, '#4b443c', 0.022, 0.05, 0.012, Math.sin(a) * r * 0.97, y + 0.03, Math.cos(a) * r * 0.97).rotation.y = a } } kit.cone(p, '#6f8f86', 0.055, 0.17, 0, 0.55, 0, 8) })
    put(0.5, 0.42, (p) => { baroque(kit, p, '#f4d9a8') }); put(1.08, 0.18, (p) => { baroque(kit, p, '#f7efe4').scale.setScalar(0.9) }); put(-1.08, -0.28, (p) => { const q = baroque(kit, p, '#eec3b0'); q.scale.setScalar(0.8); q.rotation.y = 0.35 })
    // St Anne's: red brick, all points.
    put(0.86, 0.7, (p) => { kit.box(p, BRICK, 0.2, 0.2, 0.34, 0, 0, -0.05); kit.cut(p, DARK, [[-0.12, 0], [0.12, 0], [0, 0.14]], 0.34, 0, 0.2, -0.05); for (const [x, h] of [[-0.085, 0.36], [0, 0.42], [0.085, 0.36]]) { kit.box(p, '#c2603f', 0.045, h, 0.05, x, 0, 0.13); kit.cone(p, DARK, 0.03, 0.15, x, h, 0.13, 6) } kit.box(p, '#3b2f2b', 0.03, 0.12, 0.01, 0, 0.05, 0.16) })
    const PLASTER = ['#f0d9a0', '#e9b98f', '#f3ead4', '#d9c9a0', '#e6a98a', '#c9d2b8']; ([[0.12, 0.6], [-0.1, 0.78], [0.2, 0.92], [-0.42, 0.78], [-0.22, 1.06], [0.52, 1.02], [0.76, 1.12], [-0.62, 1.06], [0.4, 1.25], [0.05, 1.28], [1.16, 0.62], [1.22, -0.22], [-1.1, 0.5], [-0.9, 0.82], [-1.28, 0.1], [-0.72, -0.98], [1.12, 0.92], [-0.98, -0.72]] as const).forEach(([x, z], i) => put(x, z, (p) => kit.house(p, PLASTER[i % 6], 0, 0, { w: 0.17, d: 0.23, h: 0.17 + 0.05 * (i % 3), turn: [0.1, 1.5, -0.15, 1.7][i % 4], roof: ['#b8553a', '#a84c35', '#c2674a'][i % 3], trim: '#fbf6ea', floors: 2, chimney: i % 2 === 0, door: false })))
    // The hunt: a fire, a tent, a duke who is asleep, and what he dreams of.
    const cast = kit.live(g), camp = kit.live(cast, -0.2, 0.01, 0.55), duke = kit.live(camp, 0.02, 0, 0.12); { const d = doll(kit, duke, '#a5303a', { hair: '#b9a98a', trousers: '#5b4a3c' }); kit.disk(d, '#e2b04a', 0.09, 0.05, 0, 0.5, -0.01, 0.1, 8) }
    kit.cut(camp, '#e6d4a4', [[-0.2, 0], [0.2, 0], [0, 0.3]], 0.3, -0.42, 0, -0.05).rotation.y = 0.6; const flame = kit.live(camp, 0.42, 0, 0.12); for (let i = 0; i < 4; i++) kit.rod(camp, '#6b4a35', [0.42 + Math.cos(i * 1.57) * 0.09, 0, 0.12 + Math.sin(i * 1.57) * 0.09], [0.42, 0.07, 0.12], 0.015); kit.cone(flame, kit.lit('#ff9a2e'), 0.06, 0.18, 0, 0.02, 0, 7); kit.cone(flame, kit.lit('#ffe27a'), 0.035, 0.12, 0, 0.02, 0.01, 7)
    const priest = doll(kit, cast, '#f3efe2', { skirt: '#e9e2cc', hair: '#dcdcdc' }); kit.cone(priest, '#e4e0d8', 0.055, 0.17, 0, 0.26, 0.07, 8).rotation.x = Math.PI; const point = limb(kit, priest, '#f3efe2', 1), zed = [0, 1, 2].map(() => { const o = kit.live(cast); kit.ball(o, '#ffffff', 0.055); return o })
    const wolf = kit.live(cast, HX, TOP, HZ + 0.03), IRON = '#6c757f', LIGHT = '#8d97a2'; kit.box(wolf, IRON, 0.5, 0.19, 0.17, -0.02, 0.23, 0); kit.box(wolf, LIGHT, 0.2, 0.23, 0.2, 0.15, 0.22, 0); for (const x of [-0.21, 0.18]) for (const z of [-0.065, 0.065]) { kit.box(wolf, IRON, 0.055, 0.25, 0.05, x, 0, z); kit.box(wolf, '#4a525b', 0.085, 0.035, 0.06, x + 0.01, 0, z) } kit.rod(wolf, IRON, [-0.25, 0.37, 0], [-0.44, 0.24, 0], 0.035); for (let i = 0; i < 5; i++) kit.ball(wolf, '#c3cbd3', 0.013, -0.2 + i * 0.09, 0.37, 0.087)
    const head = kit.live(wolf, 0.22, 0.43, 0); kit.rod(head, LIGHT, [-0.05, -0.06, 0], [0.05, 0.06, 0], 0.085); kit.box(head, IRON, 0.17, 0.13, 0.14, 0.07, 0.03, 0); kit.box(head, LIGHT, 0.14, 0.055, 0.085, 0.2, 0.06, 0); const jaw = kit.live(head, 0.13, 0.05, 0); kit.box(jaw, '#4a525b', 0.13, 0.03, 0.075, 0.065, -0.025, 0); for (const k of [-1, 1]) { kit.cone(head, IRON, 0.035, 0.09, 0.03, 0.15, k * 0.045, 4); kit.ball(head, kit.lit('#ffcf4a'), 0.017, 0.145, 0.115, k * 0.066) }
    const rings = [0, 1, 2, 3].map(() => { const o = kit.live(cast); kit.ring(o, kit.lit('#fff3cf'), 0.12, 0.009); return o }), HOWL = [3.6, 5]
    act('vilnius', g, {
      seconds: 15,
      cues: [[0.5, () => sound.hiss({ from: 300, to: 200, dur: 1.6, vol: 0.07 })], [2.3, () => { sound.note(31, { voice: 'wood', dur: 0.5, vol: 0.3 }) }], ...HOWL.map((q, i): Cue => [q, () => { for (const d of [0, 0.09, 0.2]) { sound.glide(200 + i * 30 + d * 90, 460 + i * 40 + d * 160, { dur: 0.6, vol: 0.07, delay: d }); sound.glide(460 + i * 40 + d * 160, 330, { dur: 0.7, vol: 0.06, delay: d + 0.6 }) } }]), [7, () => sound.tune('72:.25 72:.25', { bpm: 170, voice: 'wood', vol: 0.15 })], [8, () => sound.tune('60:.5 64:.5 67:1', { bpm: 170, voice: 'glass', vol: 0.12 })], [9, () => { sound.note(38, { voice: 'wood', dur: 0.3, vol: 0.26 }); sparks.burst(V(s.x + HX, s.y + TOP + 0.2, s.z + HZ), { n: 34, colors: ['#c3cbd3', '#ffcf4a', '#b5533a'], up: 1.2, speed: 0.9 }) }], ...town.map((_, i): Cue => [9.8 + i * 0.13, () => sound.note(60 + ((i * 5) % 12), { voice: 'wood', dur: 0.06, vol: 0.12 })]), [12.6, () => sound.tune('67:.5 72:.5 76:.5 79:1.5', { bpm: 170, voice: 'brass', vol: 0.12 })]],
      play(t) {
        // No town yet, only a hill. He sleeps by the fire. Something heavy lands on the hill and howls. A priest explains, and the city grows.
        cast.visible = t > 0
        town.forEach((o, i) => { const k = t < 2 ? 1 - ramp(t, 0.1 + i * 0.02, 0.55 + i * 0.02) : pop(part(t, 9.8 + i * 0.13, 10.3 + i * 0.13)); o.visible = k > 0.01; o.scale.setScalar(Math.max(0.01, k)) })
        const c = t < 2 ? 1 - ramp(t, 0.1, 0.6) : pop(part(t, 9, 9.6)); castle.visible = c > 0.01; castle.scale.setScalar(Math.max(0.01, c))
        show(camp, hold(t, 0.6, 1, 9.3, 9.8), 1.4); const up = ramp(t, 6.6, 7.1); duke.scale.setScalar(0.62); duke.rotation.set(-1.45 * (1 - up), lerp(0.25, 2.7, ramp(t, 7.5, 8)), 0); duke.position.set(0.02, lerp(0.05, 0, up) + 0.09 * hop(t, 6.75, 7.15), lerp(0.24, 0.12, up)); flame.scale.set(1, 0.85 + 0.25 * Math.sin(t * 13), 1)
        zed.forEach((o, i) => { const k = (t * 0.45 + i / 3) % 1; show(o, hold(t, 1.2, 1.5, 6.3, 6.6) * Math.sin(Math.PI * k), 0.5 + k); o.position.set(lerp(-0.18, HX, k), 0.12 + 0.55 * k, lerp(0.6, HZ + 0.35, k)) })
        const land = part(t, 1.9, 2.3), howl = HOWL.reduce((m, q) => m + hold(t, q - 0.35, q, q + 1, q + 1.25), 0), k = t < 6 ? (t > 1.9 ? 1 : 0) : 1 - ramp(t, 8.7, 9.1); show(wolf, k, 1.02); wolf.position.y = TOP + 0.9 * (1 - land * land) + 0.02 * Math.abs(boing(t, 2.3, 18, 5)); wolf.rotation.y = 0.12 * Math.sin(t * 0.8) - 0.35; head.rotation.z = 0.75 * howl; jaw.rotation.z = -0.5 * howl
        rings.forEach((o, i) => { const q = HOWL[i >> 1] + 0.1 + (i % 2) * 0.4, k = part(t, q, q + 1); o.visible = k > 0 && k < 1; o.position.set(HX + 0.27, TOP + 0.75 + 0.45 * k, HZ + 0.1); o.scale.setScalar(0.4 + 2.6 * k) })
        const inn = ramp(t, 6.4, 7.4); show(priest, hold(t, 6.3, 6.6, 9.4, 9.8), 0.86); priest.position.set(lerp(1.0, 0.62, inn), 0.012 + step(t, inn), 0.8); priest.rotation.y = lerp(-1.57, -2.6, ramp(t, 7.3, 7.7)); point.rotation.x = -2.2 * hold(t, 7.6, 7.9, 8.9, 9.3)
      },
      focus: 0.088, look: [0, 1.02, 0], walk: [[0, 0, 28], [8.6, 0, 28], [12, 0, 33, 1.08]], photo: 4.1,
    })
    land.keep(s.x, s.z + 1.9, 0.6)
  }

  // ---------- the Hill of Crosses ----------
  {
    const s = spot('crosses'), g = kit.live(root, s.x, s.y, s.z); lawn(kit, g, 1.2, '#93bd60')
    const h = (x: number, z: number) => Math.max(0, 0.4 * Math.exp(-(((x + 0.36) / 0.36) ** 2) - (z / 0.36) ** 2) + 0.36 * Math.exp(-(((x - 0.38) / 0.4) ** 2) - (z / 0.38) ** 2) + 0.1 * Math.exp(-((x / 0.8) ** 2) - (z / 0.5) ** 2) - 0.015)
    { const pos: number[] = [], col: number[] = [], n = 26, S = 2 / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const q = [[i, j], [i, j + 1], [i + 1, j], [i + 1, j + 1]].map(([a, b]) => [-1 + a * S, -1 + b * S] as const); if (q.some(([a, b]) => Math.hypot(a, b) > 1.05)) continue; for (const k of [0, 1, 2, 2, 1, 3]) { const [a, b] = q[k], c = dice(i, j) > 0.5 ? [0.32, 0.52, 0.16] : [0.36, 0.56, 0.2]; pos.push(a, 0.012 + h(a, b), b); col.push(...c) } } kit.mesh(g, kit.colored(pos, col), '#ffffff').name = 'hill' }
    // A path between the two tops, and steps.
    for (let i = 0; i < 9; i++) kit.box(g, '#c9b48a', 0.15, 0.022, 0.09, 0.01, h(0.01, 0.98 - i * 0.12) + 0.004, 0.98 - i * 0.12)
    const LOTS = 9, lots = Array.from({ length: LOTS }, () => kit.live(g))
    let n = 0; for (let i = 0; i < 900 && n < 190; i++) { const x = (dice(i, 1) - 0.5) * 1.75, z = (dice(i, 2) - 0.5) * 1.3; if (h(x, z) < 0.045 || Math.abs(x - 0.01) < 0.1) continue; const c = cross(kit, lots[n % LOTS], 0.1 + 0.2 * dice(i, 3) ** 2 + (n % 23 === 0 ? 0.15 : 0), i % 20); c.position.set(x, h(x, z) + 0.005, z); c.rotation.set(0.08 * (dice(i, 5) - 0.5), 0.6 * (dice(i, 4) - 0.5), 0.14 * (dice(i, 6) - 0.5)); n++ }
    // The machine, in three goes, and those who come back when it is gone.
    const cast = kit.live(g), dozer = kit.live(cast); kit.box(dozer, '#5f6b46', 0.24, 0.11, 0.18, 0, 0.06, 0); kit.box(dozer, '#6f7c52', 0.12, 0.12, 0.15, -0.04, 0.17, 0); kit.box(dozer, '#2a3036', 0.1, 0.06, 0.155, -0.03, 0.2, 0); for (const z of [-1, 1]) { kit.box(dozer, '#2b2a2e', 0.28, 0.085, 0.05, 0, 0, z * 0.1); for (let i = 0; i < 3; i++) kit.ball(dozer, '#77756f', 0.024, -0.09 + i * 0.09, 0.043, z * 0.12) } kit.box(dozer, '#8d8b80', 0.025, 0.14, 0.3, 0.19, 0.0, 0); kit.rod(dozer, '#2b2a2e', [0.07, 0.15, 0.04], [0.07, 0.27, 0.04], 0.012)
    const COAT = ['#5a4a6a', '#3f5f7a', '#7a4a3a', '#4f6a4a', '#8a6a3c', '#44505f'], folk = Array.from({ length: 6 }, (_, i) => { const d = doll(kit, cast, COAT[i], i % 2 ? { skirt: '#4a4238', scarf: ['#e8ddc8', '#c8534a', '#9ab0c8'][i >> 1] } : { hat: '#4a4440', trousers: '#3a3830' }), c = cross(kit, d, 0.52, [1, 2, 7, 6, 13, 10][i]); c.position.set(0.12, 0.12, 0.09); c.rotation.z = -0.3; const l = kit.live(d, -0.13, 0.17, 0.09); kit.box(l, kit.lit('#ffd98a'), 0.045, 0.065, 0.045); kit.box(l, '#3a3a42', 0.055, 0.014, 0.055, 0, 0.065, 0); kit.halo(l, '#ffc870', 0.8, 0, 0.03, 0, { strength: 0.45, always: true }); return { d, c } })
    const PUSH = [1.5, 5.3, 8.3], BACK = [3.1, 6.6, 9.7]
    act('crosses', g, {
      seconds: 15,
      cues: [...PUSH.map((q): Cue => [q - 0.5, () => { sound.hiss({ from: 130, to: 210, dur: 1.5, vol: 0.2 }); sound.note(28, { voice: 'wood', dur: 0.5, vol: 0.16 }) }]), ...BACK.flatMap((q, r) => [0, 1, 2, 3].map((i): Cue => [q + 0.5 + i * 0.22, () => sound.note([62, 65, 69, 74][i] + r * 2, { voice: 'glass', dur: 0.7, vol: 0.09 })])), [12.2, () => sound.tune('62:1 69:1 74:1 77:1 81:2', { bpm: 130, voice: 'glass', vol: 0.11 })]],
      play(t) {
        // A machine clears the hill. By morning there are crosses again. It comes back, and so do they, and there are more of them each time.
        cast.visible = t > 0; const FULL = [0.35, 0.65, 1]
        lots.forEach((o, i) => { let k = 1; if (t > 0) { const u = (i + 0.5) / LOTS; k = 1 - ramp(t, PUSH[0] + u * 0.7, PUSH[0] + u * 0.7 + 0.25); BACK.forEach((q, r) => { if (u > FULL[r]) return; k = Math.max(k, pop(part(t, q + 0.5 + i * 0.16, q + 0.95 + i * 0.16)) * (r < 2 ? 1 - ramp(t, PUSH[r + 1] + u * 0.7, PUSH[r + 1] + u * 0.7 + 0.25) : 1)) }) } o.visible = k > 0.01; o.scale.set(1, Math.max(0.01, k), 1) })
        const p = PUSH.findIndex((q) => t > q - 1 && t < q + 1.5), q = PUSH[Math.max(0, p)], k = part(t, q - 0.9, q + 1.3), x = lerp(-1.02, 1.02, k), z = 0.42; show(dozer, p < 0 ? 0 : hold(t, q - 0.95, q - 0.7, q + 1.05, q + 1.35), 1.25); dozer.position.set(x, h(x, z) + 0.012, z); dozer.rotation.z = Math.atan2(h(x + 0.1, z) - h(x - 0.1, z), 0.2); dozer.position.y += 0.005 * Math.sin(t * 40)
        folk.forEach(({ d, c }, i) => { const r = BACK.findIndex((b) => t > b - 0.7 && t < b + 2.1), b = BACK[Math.max(0, r)], last = r === 2 || t > 11.4, a = ramp(t, b - 0.6 + i * 0.07, b + 0.6 + i * 0.07), ux = [-0.62, -0.42, -0.18, 0.2, 0.44, 0.66][i], uz = [0.34, 0.4, 0.44, 0.45, 0.4, 0.34][i], fx = ux * 1.35, fz = 0.92, on = last ? (t > 9 ? ramp(t, 9.0, 9.4) * (1 - ramp(t, 14, 14.6)) : 0) : r < 0 || i > 2 + r * 2 ? 0 : hold(t, b - 0.65, b - 0.35, b + 1.1, b + 1.45), X = lerp(fx, ux, last && t > 10.4 ? 1 : a), Z = lerp(fz, uz, last && t > 10.4 ? 1 : a); show(d, on, 0.42); d.position.set(X, h(X, Z) + 0.012 + step(t, a), Z); d.rotation.y = lerp(Math.PI, 0, last ? ramp(t, 11.6, 12.4) : 0); c.visible = t < b + 0.75 + i * 0.07 })
      },
      focus: 0.066, look: [0, 0.42, 0.18], walk: [[0, 0, 27], [11, 0, 27], [14, 0, 31, 1.05]], photo: 13.3, solo: true,
    })
    land.keep(s.x, s.z + 1.45, 0.5)
  }

  // ---------- the dune that ate a village ----------
  {
    const s = spot('dune'), g = kit.live(root, s.x, s.y, s.z), R = 0.92
    kit.disk(g, '#e9d8a8', R + 0.1, 0.05, 0, -0.045, 0, R, 40)
    const pos: number[] = [], col: number[] = [], n = 24, S = 1.44 / n, hill = (x: number, z: number) => { const u = (x + 0.08) / (x < -0.08 ? 0.56 : 0.36), d = Math.hypot(u, z / 0.62); return 0.62 * Math.max(0, 1 - d * d) ** (x < -0.08 ? 1.25 : 1.0) }
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const q = [[i, j], [i, j + 1], [i + 1, j], [i + 1, j + 1]].map(([a, b]) => [-0.72 + a * S, -0.72 + b * S] as const); if (q.every(([a, b]) => hill(a, b) <= 0)) continue; for (const k of [0, 1, 2, 2, 1, 3]) { const [a, b] = q[k], c = 0.9 + 0.1 * dice(i, j); pos.push(a, hill(a, b), b); col.push(0.86 * c, 0.72 * c, 0.42 * c) } }
    const dune = kit.live(g, -0.3, 0, -0.06); kit.mesh(dune, kit.colored(pos, col), '#ffffff')
    const NEW: [number, number, number][] = [[0.6, 0.38, 0.2], [0.66, -0.08, -0.2], [0.55, -0.5, 0.35], [0.3, 0.66, 0.5]], OLD: [number, number, number][] = [[-0.12, 0.12, 0.2], [0.1, 0.36, -0.2], [0.02, -0.26, 0.3], [-0.3, 0.42, 0.4]]
    const now = NEW.map(([x, z, turn], i) => { const o = kit.live(g, x, 0, z); fisher(kit, o, 0, 0, { turn, i, w: 0.21, d: 0.3, h: 0.14 }); return o }), old = OLD.map(([x, z, turn], i) => { const o = kit.live(g, x, 0, z); fisher(kit, o, 0, 0, { turn, i: i + 1, w: 0.21, d: 0.3, h: 0.14 }); return o })
    const pole = kit.group(g, 0.36, 0, 0.2); kit.rod(pole, '#8a6a4c', [0, 0, 0], [0, 0.42, 0], 0.015); const top = vane(kit, pole, 0.95); top.position.y = 0.4
    const woods = ([[0.12, 0.5], [0.24, 0.02], [0.2, -0.36], [0.34, -0.2], [0.08, -0.62], [0.05, 0.72], [0.34, -0.62], [0.42, -0.34]] as const).map(([x, z], i) => { const o = kit.live(g, x, 0, z); pine(kit, o, 0, 0, 0, 0.36 + 0.06 * (i % 3), i); return o })
    const COAT = ['#3f6f8a', '#a5563c', '#6a7a4a', '#c9a24a'], folk = OLD.map(([x, z], i) => { const d = doll(kit, g, COAT[i], i % 2 ? { skirt: '#4a4a5a', scarf: '#f0e8d8' } : { hat: '#5b4a3c' }), load = kit.live(d, 0, 0.55, 0); kit.box(load, ['#8a5f3c', '#d9c9a4', '#7a5a7a', '#9c6b3f'][i], 0.2, 0.12, 0.15); if (i === 1) { kit.ball(load, '#ffffff', 0.05, 0.03, 0.16, 0); kit.cone(load, '#e0982e', 0.012, 0.04, 0.09, 0.16, 0, 5).rotation.z = -1.57 } return { d, x, z, load } })
    const dust = Array.from({ length: 22 }, (_, i) => { const o = kit.live(g); kit.ball(o, i % 2 ? SAND : '#d9c48c', 0.018, 0, 0, 0, 0.01); return o })
    act('dunes', g, {
      seconds: 14.5,
      cues: [[0.8, () => sound.hiss({ from: 500, to: 900, dur: 2.6, vol: 0.13 })], [2.8, () => sound.hiss({ from: 700, to: 400, dur: 2.8, vol: 0.16 })], ...[3.6, 4.4, 5.2, 5.8].map((q, i): Cue => [q, () => sound.glide(330 - i * 30, 180, { dur: 0.4, vol: 0.08 })]), ...NEW.map((_, i): Cue => [8 + i * 0.4, () => sound.note(50 + i * 3, { voice: 'wood', dur: 0.12, vol: 0.2 })]), ...[0, 1, 2, 3, 4, 5, 6, 7].map((i): Cue => [10 + i * 0.2, () => sound.note(67 + [0, 2, 4, 7, 9, 12, 14, 16][i], { voice: 'glass', dur: 0.12, vol: 0.09 })]), [12.2, () => sound.tune('64:.5 67:.5 72:1.5', { bpm: 150, voice: 'glass', vol: 0.12 })]],
      play(t) {
        // The village used to stand here. The wind blows, the hill walks, and everybody has to pack. Then somebody plants trees, and it stops.
        const T0 = t > 0, go = ramp(t, 1.4, 6.6), x = T0 ? lerp(-0.66, -0.3, go) : -0.3; dune.position.x = x; dune.scale.setScalar(T0 ? lerp(0.5, 1, ramp(t, 0.9, 5)) * lerp(1, 0.7, hold(t, 0, 0.5, 0.5, 1.5)) : 1); if (T0 && t < 0.8) dune.position.x = lerp(-0.3, -0.66, ramp(t, 0.1, 0.8))
        old.forEach((o, i) => { const k = T0 ? hold(t, 0.4 + i * 0.1, 0.8 + i * 0.1, 98, 99) : 0; show(o, k, 1); const deep = ramp(t, [4.2, 5.3, 4.8, 3.2][i], [5.6, 6.7, 6.2, 4.6][i]); o.position.y = -0.36 * deep; o.rotation.z = 0.18 * deep; if (deep >= 1) o.visible = false })
        now.forEach((o, i) => { const k = T0 && t < 1.2 ? 1 - ramp(t, 0.1, 0.5) : T0 ? pop(part(t, 7.9 + i * 0.4, 8.4 + i * 0.4)) : 1; show(o, k, 1) })
        woods.forEach((o, i) => { const k = !T0 ? 1 : t < 1.2 ? 1 - ramp(t, 0.1, 0.5) : pop(part(t, 9.9 + i * 0.2, 10.6 + i * 0.2)); show(o, k, 1) })
        folk.forEach(({ d, x, z, load }, i) => { const a = ramp(t, 3 + i * 0.35, 6.4 + i * 0.35), [nx, nz] = NEW[i], X = lerp(x + 0.14, nx - 0.12, a), Z = lerp(z + 0.16, nz + 0.24, a); show(d, T0 ? hold(t, 0.9 + i * 0.1, 1.2 + i * 0.1, 12.9, 13.6) : 0, 0.4); d.position.set(X, 0.005 + step(t, a) + 0.08 * hop(t, 12.2 + i * 0.1, 12.6 + i * 0.1), Z); d.rotation.y = a > 0 && a < 1 ? Math.atan2(nx - x, nz - z) : t < 3 + i * 0.35 ? -1.3 * ramp(t, 1.6, 2) : 0.2; load.visible = t > 2.7 + i * 0.35 && t < 7.6 })
        const blow = T0 ? hold(t, 0.8, 1.4, 6.4, 7.4) : 0; dust.forEach((o, i) => { const k = (t * 0.5 + i / 22) % 1; o.visible = blow > 0.05; o.scale.setScalar(Math.max(0.01, blow * Math.sin(Math.PI * k) * 1.4)); o.position.set(x - 0.2 + 1.1 * k, 0.32 + 0.3 * dice(i, 1) + 0.05 * Math.sin(t * 5 + i), -0.5 + 1.1 * dice(i, 2)) })
        top.rotation.y = 0.25 * Math.sin(t * 2) + 0.35 * blow * Math.sin(t * 11)
      },
      idle(t) { top.rotation.y = 0.35 * Math.sin(t * 0.7) },
      focus: 0.062, look: [0.0, 0.42, 0.12], walk: [[0, 0, 32], [14, 0, 32]], photo: 5,
    })
  }

  // ---------- two million people, hand in hand ----------
  {
    const way = land.way('a2'), mid = (() => { const a = land.locate(55.53, 24.55); let best = 0, d = 9; for (let k = 0; k < way.long; k += 0.1) { const q = way.at(k), e = Math.hypot(q.x - a.x, q.z - a.z); if (e < d) { d = e; best = k } } return best })(), HALF = 2.5, NP = 50, m = way.at(mid), side = 0.17, stand = (d: number) => { const p = way.at(d), x = p.x - p.dz * side, z = p.z + p.dx * side; return { x, z, y: Math.max(floor(x, z), 0), dx: p.dx, dz: p.dz } }
    // What stands here every day: three flags by the road, for three countries that did it together.
    const b = land.locate(55.36, 24.95), g = kit.live(root, b.x, b.y, b.z); { let best = 1e9, at: P2 = [b.x, b.z]; for (let i = 0; i < 400; i++) { const a = i * 2.4, r = 0.08 * Math.sqrt(i), x = m.x - 0.62 + Math.cos(a) * r, z = m.z + 0.1 + Math.sin(a) * r; if (r < best && land.free(x, z, 0.5)) { best = r; at = [x, z] } } g.position.set(at[0], floor(...at) - 0.01, at[1]); land.keep(at[0], at[1], 0.45); for (let k = -HALF; k <= HALF; k += 0.4) { const q = way.at(mid + k); land.keep(q.x + 0.55, q.z, 0.42); land.keep(q.x + 1.2, q.z + 0.35, 0.4) } }
    g.rotation.y = 0.9; kit.disk(g, '#d9d2c0', 0.42, 0.035, 0, -0.01, 0, 0.41, 24).scale.set(1.35, 1, 0.8); for (const [x, ...look] of [[-0.5], [-0.08, ['#9e3039', '#ffffff', '#9e3039'], [2, 1, 2]], [0.34, ['#0072ce', '#17161b', '#ffffff']]] as [number, string[]?, number[]?][]) flag(kit, g, x, 0.02, 0, 1, ...look).scale.setScalar(0.72)
    kit.box(g, '#8d8b86', 0.3, 0.08, 0.1, 0, 0.02, 0.2); kit.sign(g, '1989', 0.07, 0, 0.065, 0.252, { bg: '#8d8b86', ink: '#ffffff' })
    const COAT = ['#c8402f', '#f0ead8', '#3f78b5', '#e2a93a', '#4f8a5a', '#8a5a9a', '#e58a6a', '#5fa0a8', '#d86a8a', '#7a6a5a'], cast = kit.live(root), chain = Array.from({ length: NP }, (_, i) => {
      const d = doll(kit, cast, COAT[(i * 7) % 10], { hair: ['#e2c069', '#6d4630', '#a98a5a', '#4a3a30', '#c9b9a0'][i % 5], ...(i % 3 === 1 ? { skirt: COAT[(i * 3 + 4) % 10] } : {}), ...(i % 11 === 4 ? { hat: '#efe3c0' } : {}) }), p = stand(mid - HALF + (2 * HALF * i) / (NP - 1)), arms = [-1, 1].map((k) => limb(kit, d, COAT[(i * 7) % 10], k, 0.16)), up = i % 9 === 4 ? kit.live(d, 0.12, 0.45, 0) : undefined
      if (up) { flag(kit, up, 0, 0, 0, 0.42, ...(i % 27 === 4 ? [[ '#fdb913', '#006a44', '#c1272d'], [1, 1, 1]] as [string[], number[]] : i % 27 === 13 ? [['#9e3039', '#ffffff', '#9e3039'], [2, 1, 2]] as [string[], number[]] : [['#0072ce', '#17161b', '#ffffff'], [1, 1, 1]] as [string[], number[]])).scale.setScalar(0.8) }
      return { d, p, arms, u: i / (NP - 1), i }
    })
    const buses = [0, 1, 2].map((i) => { const o = kit.live(cast); kit.box(o, ['#e8dcc0', '#d8533c', '#f0c23a'][i], 0.36, 0.13, 0.13, 0, 0.035, 0); kit.box(o, '#33405a', 0.31, 0.055, 0.135, 0, 0.09, 0); kit.box(o, '#f7f2e4', 0.35, 0.015, 0.125, 0, 0.163, 0); for (const x of [-0.11, 0.11]) for (const z of [-0.06, 0.06]) kit.ball(o, '#22202b', 0.033, x, 0.033, z, 0.033, 0.014); return o }), eye = kit.live(root); eye.position.set(m.x, m.y + 0.58, m.z)
    act('balticway', g, {
      seconds: 15,
      cues: [[0.6, () => sound.hiss({ from: 180, to: 320, dur: 1.6, vol: 0.12 })], [2.4, () => sound.tune('79:.25 79:.25 79:.5', { bpm: 120, voice: 'wood', vol: 0.12 })], ...[0, 1, 2, 3, 4, 5].map((i): Cue => [3 + i * 0.4, () => sound.note(55 + [0, 4, 7, 12, 16, 19][i], { voice: 'wood', dur: 0.1, vol: 0.13 })]), [6.6, () => sound.tune('60:1 64:1 67:1 72:2 71:1 67:1 69:1 72:3', { bpm: 128, voice: 'glass', vol: 0.12 })], [11.6, () => sound.tune('60:.5 64:.5 67:.5 72:2', { bpm: 140, voice: 'brass', vol: 0.13 })]],
      play(t) {
        // Buses bring them. They find their place, take each other's hands, and one wave runs from one end of the picture to the other.
        const on = t > 0; cast.visible = on
        buses.forEach((o, i) => { const k = part(t, 0.3 + i * 0.25, 5.4 + i * 0.25), d = mid - HALF - 1.2 + i * -0.3 + (2 * HALF + 2.4) * k, p = way.at(d); o.visible = on && k > 0 && k < 1; o.scale.setScalar(Math.max(0.01, hold(k, 0, 0.06, 0.94, 1))); o.position.set(p.x, p.y + 0.055, p.z); o.rotation.y = Math.atan2(-p.dz, p.dx) })
        chain.forEach(({ d, p, arms, u, i }) => {
          const come = 1.2 + 4 * u + 0.3 * dice(i, 2), a = ramp(t, come, come + 0.8), back = ramp(t, 13.6 + 0.4 * dice(i, 4), 14.4 + 0.4 * dice(i, 4)), far = 0.2 * (1 - a), x = p.x + p.dz * far, z = p.z - p.dx * far; show(d, on ? Math.min(1, part(t, come, come + 0.2)) * (1 - back) : 0, 0.4)
          const join = ramp(t, 5.9, 6.5), wave = Math.exp(-((((t - 7.2) / 3.6 - u) * 9) ** 2)), all = hold(t, 11.5, 11.9, 12.9, 13.4), lift = Math.max(wave, all); d.position.set(x, p.y + 0.01 + step(t + i, a) + 0.035 * lift, z); d.rotation.y = Math.atan2(-p.dz, p.dx); arms.forEach((l, k) => { l.rotation.set(0, 0, (k ? 1 : -1) * (0.75 * join + 1.7 * lift)) })
        })
        const go = ramp(t, 6.6, 11), q = way.at(mid + lerp(-1.0, 0.8, go) * (on ? 1 : 0)); eye.position.set(q.x, q.y + 0.58, q.z)
      },
      focus: 0.066, look: eye, walk: [[0, 58, 32], [6, 58, 28], [11, 52, 28], [13.5, 46, 36, 1.4]], photo: 9.4,
    })
  }
}
