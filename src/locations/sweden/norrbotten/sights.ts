// What the big things of the county do when somebody reads about them.
import * as T from 'three'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import type { World3D } from '@/engine/world'
import { WHITE, doll, face, flag, limb, show } from '../shared'
import { ground } from './ground'
import { birch, kirunaChurch, sleeper, sleigh, stoneChurch, trailers } from './models'

export type Cue = [number, () => void]
export type Stage = Pick<World3D, 'kit' | 'root' | 'sound' | 'sparks' | 'act' | 'secret' | 'every'>
export const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z)
/** The bob of somebody who walks between two moments. */
export const bob = (t: number, a: number, b: number, i = 0) => (t > a && t < b ? 0.025 * Math.abs(Math.sin(t * 9 + i)) : 0)

export function sights({ kit, root, sound, sparks, act }: Stage) {
  const land = ground(), { spot } = land

  // ---------- the church that took the road ----------
  {
    const s = spot('church'), g = kit.live(root, s.x, s.y, s.z), OLD = -0.66, NEW = 0.6, SIZE = 0.9, UP = 0.13, REST = 0.035
    kit.box(g, '#a9adb2', 2.2, 0.016, 0.62, 0, 0.004, -0.02); for (const z of [-0.36, 0.32]) kit.box(g, '#f4f8fa', 2.16, 0.045, 0.06, 0, 0, z)
    kit.box(g, '#c9c4ba', 0.74, 0.02, 0.74, NEW, 0.014, -0.02)
    const slab = kit.live(g, OLD, 0, -0.02); kit.box(slab, '#c9c4ba', 0.7, 0.024, 0.7, 0, 0.008, 0); kit.box(slab, '#a5a097', 0.56, 0.01, 0.56, 0, 0.026, 0)
    // The mountain that is being emptied: terraces of waste rock, and the tower over the shaft.
    for (const [r, y, h, c] of [[0.42, 0, 0.12, '#a3a7ae'], [0.32, 0.12, 0.11, '#dfe7ec'], [0.23, 0.23, 0.1, '#92979f'], [0.13, 0.33, 0.07, '#e6edf1']] as const) kit.disk(g, c, r, h, -0.72, y, -0.82, r * 0.9, 11)
    const head = kit.group(g, -0.2, 0, -0.84); kit.box(head, '#6f8fa8', 0.2, 0.62, 0.2); kit.box(head, '#5c7a94', 0.3, 0.16, 0.24, 0, 0.62, 0); kit.box(head, kit.window, 0.26, 0.04, 0.245, 0, 0.68, 0); kit.box(head, '#dfe7ec', 0.31, 0.02, 0.25, 0, 0.78, 0); kit.rod(head, '#5c7a94', [0.1, 0.5, 0.05], [0.4, 0.02, 0.05], 0.022)
    // The new centre, with its round town hall.
    kit.disk(g, '#d9c69a', 0.2, 0.2, 0.62, 0, -0.84, 0.2, 26); kit.disk(g, kit.window, 0.203, 0.03, 0.62, 0.07, -0.84, 0.203, 26); kit.disk(g, kit.window, 0.203, 0.03, 0.62, 0.135, -0.84, 0.203, 26); kit.disk(g, '#f2f6f8', 0.2, 0.015, 0.62, 0.2, -0.84); for (const x of [-0.03, 0.03]) kit.rod(g, '#3e4350', [0.9 + x, 0, -0.8], [0.9 + x, 0.52, -0.8], 0.012); kit.box(g, '#3e4350', 0.1, 0.1, 0.05, 0.9, 0.42, -0.8); kit.disk(g, WHITE, 0.036, 0.056, 0.9, 0.47, -0.828).rotation.x = Math.PI / 2
    const church = kit.live(g), body = kirunaChurch(kit, church, SIZE), cast = kit.live(g), rig = trailers(kit, cast), pilot = doll(kit, cast, '#f2d21f', { hat: '#ffffff', trousers: '#2b3a5a' }), hands = limb(kit, pilot, '#f2d21f', 1); kit.box(pilot, '#23222a', 0.13, 0.045, 0.06, 0, 0.22, 0.13); void body
    const cracks = kit.live(cast, OLD, 0.03, -0.02); for (let i = 0; i < 9; i++) { let a = (i / 9) * TAU + 0.3, x = 0.2 * Math.cos(a), z = 0.2 * Math.sin(a); for (let k = 0; k < 4; k++) { const u = x + 0.1 * Math.cos(a), v = z + 0.1 * Math.sin(a); kit.rod(cracks, '#2c2730', [x, 0, z], [u, 0, v], 0.013 - k * 0.0025); x = u; z = v; a += (dice(i, k) - 0.5) * 1.7 } }
    const hole = kit.live(cast, OLD, 0.024, -0.02); kit.disk(hole, '#7b6f6a', 0.44, 0.012, 0, 0, 0, 0.41, 17); kit.disk(hole, '#4c4247', 0.35, 0.015, 0, 0, 0, 0.34, 15); kit.disk(hole, '#1f1a22', 0.26, 0.018, 0.02, 0, -0.03, 0.25, 13); for (let i = 0; i < 12; i++) { const a = i * 2.4, r = 0.4 + 0.06 * dice(i, 1); kit.ball(hole, ['#8d8078', '#a59a90'][i % 2], 0.035 + 0.02 * dice(i, 2), Math.cos(a) * r, 0.01, Math.sin(a) * r, 0.025) }
    const COATS = ['#2f6fae', '#d8402f', '#e8b63e', '#3f7a5c', '#7a4a94', '#c96a3c', '#22262f', '#e0679a', '#5a8fa8', '#b8322c'], crowd = COATS.map((c, i) => { const d = doll(kit, cast, c, { hat: i % 3 === 2 ? '#3a4660' : undefined, hair: ['#e2c069', '#6d4630', '#c9c5bd'][i % 3], skirt: i % 4 === 1 ? '#3a4660' : undefined }), arm = limb(kit, d, c, 1), cup = kit.live(arm, 0.02, -0.19, 0); kit.disk(cup, '#ffffff', 0.032, 0.06, 0, -0.01, 0.02, 0.038, 9); kit.disk(cup, '#5b3a26', 0.033, 0.005, 0, 0.05, 0.02, 0.033, 9); const back = i > 4; return { d, arm, cup, x: back ? -0.5 + (i - 5) * 0.27 : -0.95 + i * 0.45, z: back ? -0.58 : 0.98 + 0.08 * (i % 2), back } })
    const camera = kit.live(cast, 0.18, 0, 0.86); for (const a of [0.4, 2.5, 4.6]) kit.rod(camera, '#3e4350', [0, 0.22, 0], [0.09 * Math.cos(a), 0, 0.09 * Math.sin(a)], 0.009); kit.box(camera, '#23222a', 0.08, 0.08, 0.15, 0, 0.2, 0); kit.box(camera, '#d8362e', 0.02, 0.02, 0.02, 0, 0.28, 0.05)
    const at = (t: number) => (t < 3.4 ? lerp(NEW, OLD, ramp(t, 0.25, 1.3)) : lerp(OLD, NEW, part(t, 3.4, 9.6)))
    act('church', g, {
      seconds: 14.5,
      cues: [[0.3, () => sound.glide(260, 900, { dur: 0.9, vol: 0.06 })], [1.6, () => { sound.note(28, { voice: 'organ', dur: 1, vol: 0.2 }); sound.hiss({ from: 300, to: 90, dur: 0.9, vol: 0.18 }) }], [2.3, () => sound.glide(130, 210, { dur: 0.6, vol: 0.07 })], ...[3.5, 4.5, 5.5, 6.5, 7.5, 8.5].map((q, i): Cue => [q, () => { sound.hiss({ from: 160, to: 130, dur: 0.95, vol: 0.12 }); sound.tune('43:.5 47:.5 50:.5 47:.5', { bpm: 150, voice: 'wood', vol: 0.09 + i * 0.006 }) }]), [6.3, () => { sound.hiss({ from: 500, to: 50, dur: 1.2, vol: 0.3 }); sound.note(24, { voice: 'organ', dur: 1, vol: 0.22 }); sparks.burst(V(s.x + OLD, s.y + 0.1, s.z), { n: 34, colors: ['#e9eff3', '#b9aca2', '#8d8078'], up: 1.1, speed: 0.9 }) }], ...[11, 11.8, 12.6].map((q): Cue => [q, () => { sound.note(67, { voice: 'bell', dur: 1.4, vol: 0.13 }); sound.note(60, { voice: 'bell', dur: 1.4, vol: 0.08, delay: 0.4 }) }])],
      play(t) {
        // Rewind to the old place, then: up on wheels, down the road, and the ground falls in where it stood.
        cast.visible = t > 0; const x = at(t), lift = hold(t, 2.1, 2.7, 10.5, 11), shake = hold(t, 1.5, 1.6, 2, 2.2)
        church.position.set(x + 0.008 * Math.sin(t * 57) * shake, REST + UP * lift + 0.06 * hop(t, 0.25, 1.3) + (t > 3.4 && t < 9.6 ? 0.003 * Math.sin(t * 17) : 0), -0.02); church.rotation.z = 0.02 * Math.sin(t * 41) * shake + 0.004 * Math.sin(t * 5) * hold(t, 3.4, 3.6, 9.4, 9.6)
        const under = t < 3.4 ? lerp(-1.25, OLD, ramp(t, 2.6, 3.3)) : t < 11 ? x : lerp(NEW, 1.35, ramp(t, 11, 12)); show(rig, hold(t, 2.5, 2.8, 11.6, 12), 0.92); rig.position.set(under, 0.02, -0.02); rig.roll(under)
        show(cracks, hold(t, 1.4, 2, 12.9, 13.7)); cracks.scale.y = 1; show(hole, hold(t, 6.2, 6.9, 13.2, 14)); hole.scale.y = 1; slab.visible = t < 6.5 || t > 13.6; slab.position.y = -0.05 * part(t, 6.2, 6.5) * (t < 13 ? 1 : 0); slab.rotation.z = -0.12 * part(t, 6.2, 6.5) * (t < 13 ? 1 : 0)
        show(pilot, hold(t, 2.6, 3, 13.3, 13.9), 0.55); pilot.position.set(Math.min(1.0, x + 0.42), 0.02 + bob(t, 3.4, 9.6), 0.44); pilot.rotation.y = t > 3.4 && t < 9.6 ? -0.5 : t < 10 ? -2.4 : 0; hands.rotation.x = -1.2 + 0.12 * Math.sin(t * 6)
        crowd.forEach(({ d, arm, cup, x: px, z, back }, i) => {
          const coffee = hold(t, 11.2 + (i % 5) * 0.1, 11.6 + (i % 5) * 0.1, 13.3, 13.7), near = Math.exp(-(((px - x) / 0.35) ** 2)) * hold(t, 3.4, 3.6, 9.5, 10)
          show(d, hold(t, 2.4 + i * 0.09, 2.8 + i * 0.09, 13.6, 14.2), 0.55); d.position.set(px, 0.01 + 0.05 * Math.abs(Math.sin(t * 8 + i)) * near, z)
          face(d, lerp(x - px, 0.1, coffee), back ? 0.6 : lerp(-0.7, 0.8, coffee)); arm.rotation.set(lerp(-0.2, -2.7, near) - 1.5 * coffee - 0.5 * hold(t, 12.2 + (i % 4) * 0.12, 12.5 + (i % 4) * 0.12, 12.8, 13.1), 0, 0.5 * Math.sin(t * 9 + i) * near); show(cup, coffee)
        })
        show(camera, hold(t, 2.6, 3, 13.6, 14.2), 0.9); camera.rotation.y = Math.atan2(x - 0.18, -1)
      },
      focus: 0.104, look: [0, 0.32, 0.15], walk: [[0, 0, 33]], photo: 7,
    })
  }

  // ---------- the Icehotel ----------
  {
    const s = spot('icehotel'), g = kit.live(root, s.x, s.y, s.z), SNOW = '#e3eef6', ICE = '#8ecbe6', DEEP = '#6db7da', R: P2[] = Array.from({ length: 22 }, (_, i): P2 => { const a = (i / 22) * TAU; return [Math.cos(a) * 1.04 * (1 + 0.06 * Math.sin(a * 3)), 0.78 + Math.sin(a) * 0.29] })
    kit.disk(g, '#d3e0e9', 1.0, 0.012, 0, 0, -0.25, 0.97, 30).scale.z = 0.72
    kit.area(g, '#eef5f8', R.map(([x, z]): P2 => [x * 1.07, 0.78 + (z - 0.78) * 1.2]), { y: 0, h: 0.022 }); kit.area(g, kit.water('#2b7598', '#8cc7d8'), R, { y: 0.01, h: 0.018 })
    const arch = (w: number, h: number, n = 14): P2[] => Array.from({ length: n + 1 }, (_, i): P2 => { const a = Math.PI - (i / n) * Math.PI; return [Math.cos(a) * w, Math.sin(a) * h] })
    const summer = kit.live(g); kit.disk(summer, '#7fae55', 1.0, 0.016, 0, 0, -0.25, 0.97, 30).scale.z = 0.72; for (let i = 0; i < 34; i++) { const a = i * 2.4, r = 0.93 * Math.sqrt(i / 34); kit.ball(summer, ['#f2c230', '#ffffff', '#c98fd0'][i % 3], 0.02, Math.cos(a) * r, 0.026, -0.25 + Math.sin(a) * r * 0.7) }
    const halls = [[-0.58, -0.38, 0.27, 0.34, 0.62], [0.58, -0.38, 0.27, 0.34, 0.62], [0, -0.3, 0.36, 0.52, 0.74]].map(([x, z, w, h, d]) => {
      const o = kit.live(g, x, 0, z); kit.cut(o, SNOW, arch(w, h), d); kit.cut(o, '#cfe2ee', arch(w * 1.05, h * 1.05), 0.05, 0, 0, d / 2)
      const n = Math.round(h * 22); for (let i = 0; i <= n; i++) { const a = Math.PI - (i / n) * Math.PI, b = kit.box(o, i % 2 ? ICE : DEEP, 0.075, (Math.PI * h) / n * 0.92, 0.06, Math.cos(a) * w * 0.86, Math.sin(a) * h * 0.86 - 0.02, d / 2 + 0.03); b.rotation.z = a }
      kit.cut(o, '#b9e2f2', arch(w * 0.6, h * 0.66), 0.02, 0, 0, d / 2 + 0.02); kit.cut(o, kit.glow('#bfeaff', '#4f93b6'), arch(w * 0.32, h * 0.46), 0.03, 0, 0, d / 2 + 0.025)
      return o
    })
    // What the artists leave outside: a bear of ice and two columns of ice balls.
    const statue = kit.live(g, 0.44, 0.01, 0.22), rough = kit.live(g, 0.44, 0.01, 0.22); kit.box(statue, SNOW, 0.26, 0.05, 0.18); kit.ball(statue, ICE, 0.12, 0, 0.17, 0, 0.08, 0.07); kit.ball(statue, ICE, 0.06, 0.14, 0.22, 0, 0.05, 0.05); kit.ball(statue, DEEP, 0.022, 0.2, 0.215, 0); for (const z of [-0.028, 0.028]) kit.ball(statue, DEEP, 0.018, 0.115, 0.27, z); for (const x of [-0.07, 0.07]) for (const z of [-0.035, 0.035]) kit.disk(statue, ICE, 0.026, 0.12, x, 0.04, z, 0.026, 7); kit.box(rough, ICE, 0.32, 0.27, 0.16)
    const column = kit.live(g, -0.52, 0.01, 0.14); for (let i = 0; i < 5; i++) kit.ball(column, i % 2 ? DEEP : ICE, 0.095 - i * 0.014, 0.012 * Math.sin(i * 2), 0.07 + i * 0.12, 0)
    const lid = kit.live(g); kit.area(lid, '#d4e8f2', R.map(([x, z]): P2 => [x * 0.99, z]), { y: 0.027, h: 0.012 }); const HOLE: P2 = [0.05, 0.68]; kit.box(lid, kit.water('#2b7598', '#8cc7d8'), 0.34, 0.004, 0.2, HOLE[0], 0.038, HOLE[1])
    const cast = kit.live(g), floes = Array.from({ length: 11 }, (_, i) => { const q = kit.live(cast), r = 0.09 + 0.06 * dice(i, 1); kit.disk(q, '#e6f3f9', r, 0.02, 0, 0, 0, r * 0.95, 6); return { q, x: -0.85 + i * 0.17, z: 0.78 + 0.3 * (dice(i, 2) - 0.5) } })
    const puddle = kit.live(cast); kit.disk(puddle, kit.water('#7cc3de', '#d4eef7'), 0.5, 0.014, 0, 0.016, 0, 0.5, 26); const sun = kit.live(cast); kit.ball(sun, kit.lit('#ffd76a'), 0.13); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; kit.rod(sun, kit.lit('#ffd76a'), [Math.cos(a) * 0.17, Math.sin(a) * 0.17, 0], [Math.cos(a) * 0.24, Math.sin(a) * 0.24, 0], 0.016) }
    const blocks = Array.from({ length: 6 }, (_, i) => { const q = kit.live(cast); kit.box(q, i % 2 ? ICE : DEEP, 0.2, 0.15, 0.13); return q }), angler = doll(kit, cast, '#e8b63e', { trousers: '#5a8fa8', hat: '#e9dcc0' }), rod = kit.live(angler, 0.1, 0.25, 0.1), men = [0, 1].map((i) => { const d = doll(kit, cast, ['#d8402f', '#2f5a86'][i], { hat: ['#2b2f3a', '#e8b63e'][i], trousers: '#2b2f3a' }); return { d, arms: [limb(kit, d, ['#d8402f', '#2f5a86'][i], -1), limb(kit, d, ['#d8402f', '#2f5a86'][i], 1)] } })
    kit.rod(rod, '#8a5a34', [0, 0, 0], [0.1, 0.22, 0.34], 0.01); kit.rod(rod, '#dfe5e8', [0.1, 0.22, 0.34], [0.1, -0.24, 0.4], 0.004); const saw = kit.live(men[0].d, 0, 0.2, 0.17); kit.cut(saw, '#c9cdd0', [[-0.02, 0], [0.02, 0], [0.012, -0.3], [-0.02, -0.3]], 0.008); kit.rod(saw, '#8a5a34', [-0.07, 0, 0], [0.07, 0, 0], 0.012); const chisel = kit.live(men[1].d, 0.09, 0.24, 0.12); kit.rod(chisel, '#8a5a34', [0, 0, 0], [0, 0.02, 0.1], 0.014); kit.box(chisel, '#c9cdd0', 0.03, 0.01, 0.08, 0, 0.018, 0.13)
    const guest = kit.live(cast); kit.lathe(guest, '#d8402f', [[0, 0], [0.09, 0.02], [0.11, 0.15], [0.1, 0.32], [0.07, 0.38]], 0, 0, 0, 12); kit.ball(guest, '#f0c09a', 0.085, 0, 0.42, 0.02); kit.ball(guest, '#d8402f', 0.105, 0, 0.44, -0.03, 0.1); for (const x of [-0.032, 0.032]) kit.ball(guest, '#241d2b', 0.012, x, 0.43, 0.1)
    const STACK: [number, number][] = [[-0.3, 0], [-0.1, 0], [0.1, 0], [0.3, 0], [-0.2, 1], [0.2, 1]]
    act('icehotel', g, {
      seconds: 15,
      cues: [[0.4, () => sound.tune('72:.5 76:.5 79:.5 84:1', { bpm: 170, voice: 'glass', vol: 0.09 })], ...Array.from({ length: 9 }, (_, i): Cue => [1.1 + i * 0.22, () => { sound.note(84 - ((i * 5) % 12), { voice: 'glass', dur: 0.12, vol: 0.1 }); sparks.burst(V(s.x - 0.5 + 0.25 * (i % 5), s.y + 0.25, s.z), { n: 6, colors: ['#8ecbe6', '#d4eef7'], up: 0.5, speed: 0.5, size: 0.035 }) }]), [3.2, () => sound.hiss({ from: 500, to: 900, dur: 1.4, vol: 0.12 })], [4.2, () => sound.tune('79:.5 81:.5 79:.5 76:1', { bpm: 190, voice: 'wood', vol: 0.12 })], [6, () => { sound.glide(1300, 500, { dur: 0.6, vol: 0.06 }); sparks.burst(V(s.x, s.y + 1.1, s.z + 0.2), { n: 70, colors: ['#ffffff', '#e4f1f8'], up: 0.3, speed: 1.2, gravity: 0.9, life: 2, spread: 0.7, size: 0.035 }) }], ...[6.9, 7.3, 7.7, 8.1].map((q): Cue => [q, () => sound.hiss({ from: 1500, to: 700, dur: 0.25, vol: 0.09 })]), ...[7.7, 8.1, 8.5, 8.9, 9.3, 9.7].map((q, i): Cue => [q, () => sound.note(48 + i * 2, { voice: 'wood', dur: 0.12, vol: 0.18 })]), [10.2, () => sound.tune('60:.5 64:.5 67:.5 72:1', { bpm: 230, voice: 'glass', vol: 0.12 })], ...[10.9, 11.2, 11.5].map((q, i): Cue => [q, () => { sound.note(76 + i * 3, { voice: 'glass', dur: 0.1, vol: 0.12 }); sparks.burst(V(s.x + 0.44, s.y + 0.25, s.z + 0.28), { n: 9, colors: ['#d4eef7', '#8ecbe6'], up: 0.8, speed: 0.6, size: 0.035 }) }]), [13.6, () => sound.tune('67:.5 64:.5 60:1', { bpm: 130, voice: 'glass', vol: 0.09 })]],
      play(t) {
        // Spring takes the hotel back to the river, summer goes fishing, winter cuts new blocks, and up it goes again.
        cast.visible = t > 0; const melt = ramp(t, 0.9, 3.1), built = (i: number) => pop(part(t, 9.9 + i * 0.25, 10.6 + i * 0.25)), stand = (i: number) => (t < 5 ? 1 - melt : built(i))
        halls.forEach((o, i) => { const k = stand(i); o.visible = k > 0.02; o.scale.set(1 + 0.22 * (t < 5 ? melt : 0), Math.max(0.01, k), 1 + 0.12 * (t < 5 ? melt : 0)) })
        const art = t < 5 ? 1 - ramp(t, 0.7, 2.4) : ramp(t, 11.3, 11.7), heap = ramp(t, 10.1, 10.6) * (1 - ramp(t, 11.3, 11.7)); show(statue, art); show(rough, heap); show(column, t < 5 ? 1 - ramp(t, 0.6, 2.2) : pop(part(t, 11.6, 12.2)))
        show(puddle, hold(t, 1.2, 3, 3.3, 4.4), 1.5); puddle.scale.y = 1; puddle.position.set(0, 0, lerp(-0.2, 0.55, ramp(t, 2.9, 4.2)))
        show(sun, hold(t, 0.2, 0.8, 5.2, 5.9)); sun.position.set(lerp(-0.95, 0.9, part(t, 0.2, 5.9)), 0.62 + 0.24 * Math.sin(Math.PI * part(t, 0.2, 5.9)), -0.75); sun.rotation.z = t * 0.5
        summer.visible = t > 2.8 && t < 6.5; summer.scale.set(1, 1, 1); const green = hold(t, 2.8, 3.7, 5.8, 6.4); summer.scale.set(Math.max(0.01, green), 1, Math.max(0.01, green)); summer.position.z = -0.25 * (1 - green)
        const open = hold(t, 2.4, 2.6, 5.9, 6.5); lid.visible = t < 2.5 || t > 5.9; lid.scale.y = 1; lid.position.y = -0.03 * open; floes.forEach(({ q, x, z }, i) => { show(q, hold(t, 2.4, 2.6, 4.4 + i * 0.05, 5 + i * 0.05)); q.position.set(Math.min(0.95, x + 0.28 * Math.max(0, t - 2.6) * (0.7 + 0.5 * dice(i, 4))), 0.024, lerp(z, 0.78, 0.5 * part(x + 0.28 * (t - 2.6), 0.5, 0.95))); q.rotation.y = t * 0.4 + i })
        show(angler, hold(t, 3.7, 4.1, 5.5, 5.9), 0.6); angler.position.set(-0.35, 0.015, 0.3); angler.rotation.y = 0.35; rod.rotation.x = -0.35 * hop(t, 4.5, 5) + 0.05 * Math.sin(t * 3)
        // Two people with a long saw and strong arms. The river gives the walls.
        const [a, b] = men, off = hold(t, 6.4, 6.8, 13.1, 13.6); show(a.d, off, 0.6); a.d.position.set(HOLE[0] - 0.24, 0.04, HOLE[1] - 0.02); a.d.rotation.y = 1.4; saw.position.y = 0.2 + 0.05 * Math.sin(t * 15) * hold(t, 6.8, 7, 9.4, 9.6); a.arms.forEach((m) => (m.rotation.x = -1.2 + 0.3 * Math.sin(t * 15) * hold(t, 6.8, 7, 9.4, 9.6)))
        const go = ramp(t, 10, 10.7); show(b.d, off, 0.6); b.d.position.set(lerp(0.42, 0.4, go), 0.02 + bob(t, 10, 10.7), lerp(0.46, 0.42, go)); b.d.rotation.y = lerp(-2.4, -Math.PI, go); chisel.visible = t > 10; chisel.position.z = 0.12 + 0.05 * Math.sin(t * 20) * hold(t, 10.8, 10.9, 11.6, 11.7); b.arms.forEach((m, i) => (m.rotation.x = -1.3 - 0.4 * Math.sin(t * 5 + i) * hold(t, 7.4, 7.6, 9.8, 10)))
        blocks.forEach((q, i) => { const from = 7.2 + i * 0.4, k = ramp(t, from, from + 0.55), [u, v] = STACK[i], out = part(t, from - 0.3, from); show(q, hold(t, from - 0.3, from - 0.1, 9.9 + i * 0.03, 10.3 + i * 0.03)); q.position.set(lerp(HOLE[0], u, k), lerp(-0.13 + 0.18 * out, 0.012 + v * 0.155, k) + 0.4 * hop(t, from, from + 0.55), lerp(HOLE[1], 0.12, k)); q.rotation.y = 0 })
        // And somebody who has paid for it, on the way to bed.
        const hopIn = part(t, 11.6, 13.4), n = Math.floor(hopIn * 5), f = hopIn * 5 - n; show(guest, hold(t, 11.3, 11.6, 13.3, 13.6), 0.62); guest.position.set(lerp(-0.68, 0, Math.min(1, (n + f) / 4)), 0.02 + 0.32 * f * (1 - f), lerp(0.47, 0.18, Math.min(1, (n + f) / 4))); guest.rotation.y = hopIn < 0.8 ? 0.4 : lerp(0.4, Math.PI, part(hopIn, 0.8, 0.95))
      },
      focus: 0.088, look: [0, 0.3, 0.2], walk: [[0, 0, 36]], photo: 12.4,
    })
  }

  // ---------- Kebnekaise ----------
  {
    const s = spot('kebnekaise'), g = kit.live(root, s.x, s.y, s.z), N: P2 = [-0.46, -0.3], S: P2 = [0.42, 0.12], tones = ['#dfe8ee', '#9aa5b2', '#eef4f8', '#8894a3', '#a3adb8', '#7f8b9a']
    const hn = kit.hill(g, ...N, 1.02, 1.36, { colors: tones, peak: 1.12, rough: 0.13, seed: 3 }), hs = kit.hill(g, ...S, 0.98, 1.12, { colors: tones, peak: 1.05, rough: 0.12, seed: 7 }), hm = kit.hill(g, 0, -0.16, 0.8, 0.98, { colors: tones, peak: 1.05, rough: 0.12, seed: 5 }), rock = (x: number, z: number) => Math.max(hn(x, z), hs(x, z), hm(x, z)), TN = hn(...N), TS = hs(...S)
    // The glacier between them, and the cap of ice that used to be the top of Sweden.
    kit.tube(g, '#e4f3fa', [[-0.02, rock(-0.02, -0.02) + 0.01, -0.02], [-0.06, rock(-0.06, 0.25) + 0.02, 0.25], [-0.1, rock(-0.1, 0.5) + 0.02, 0.5], [-0.02, rock(-0.02, 0.72) + 0.01, 0.72]], 0.075)
    const cap = kit.live(g, S[0], TS - 0.17, S[1]); kit.lathe(cap, '#f7fcff', [[0.25, 0], [0.2, 0.1], [0.13, 0.19], [0.05, 0.25], [0, 0.26]], 0, 0, 0, 13); kit.lathe(cap, '#a5d8ee', [[0.27, -0.05], [0.262, 0], [0.225, 0.055]], 0, 0, 0, 13)
    const top = (k: number) => TS - 0.17 + 0.26 * k, LOW = 0.92, HIGH = 1.85, banner = kit.live(g), cast = kit.live(g); flag(kit, banner, 0, 0, 0, 0.42)
    const climber = doll(kit, cast, '#e2702e', { trousers: '#2b3a5a', hat: '#2f6fae' }), arms = [-1, 1].map((k) => limb(kit, climber, '#e2702e', k)); kit.box(climber, '#3f7a5c', 0.14, 0.18, 0.08, 0, 0.17, -0.12)
    const board = (text: string) => { const q = kit.live(cast); kit.rod(q, '#5a4a40', [0, 0, 0], [0, 0.2, 0], 0.01); kit.box(q, '#5a4a40', 0.36, 0.13, 0.012, 0, 0.17, 0); kit.sign(q, text, 0.11, 0, 0.235, 0.008, { bg: '#fffaf0', ink: '#1f4f7a', font: '800 84px system-ui, sans-serif' }); return q }
    const fixed = board('2097'), marks = ['2120', '2112', '2104', '2096', '2088'].map(board), level = kit.live(cast), sun = kit.live(cast); for (let i = 0; i < 13; i++) kit.box(level, '#e2402f', 0.05, 0.014, 0.014, i * 0.08, 0, 0); kit.ball(sun, kit.lit('#ffd76a'), 0.13); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; kit.rod(sun, kit.lit('#ffd76a'), [Math.cos(a) * 0.17, Math.sin(a) * 0.17, 0], [Math.cos(a) * 0.24, Math.sin(a) * 0.24, 0], 0.016) }
    level.position.set(N[0] + 0.05, TN, N[1]); level.rotation.y = -Math.atan2(S[1] - N[1], S[0] - N[0])
    const ridge = (k: number) => { const x = lerp(S[0], N[0], k), z = lerp(S[1], N[1], k) + 0.07 * Math.sin(Math.PI * k); return V(x, k < 0.25 ? Math.max(rock(x, z), top(LOW) - 0.26 * (k / 0.25)) : rock(x, z), z) }
    act('kebnekaise', g, {
      seconds: 14,
      cues: [[0.3, () => sound.glide(300, 800, { dur: 0.9, vol: 0.05 })], [1.6, () => sound.tune('67:.5 72:.5 76:1', { bpm: 230, voice: 'brass', vol: 0.12 })], ...Array.from({ length: 13 }, (_, i): Cue => [3.6 + i * 0.27, () => { sound.note(88 - ((i * 5) % 14), { voice: 'glass', dur: 0.1, vol: 0.09 }); sparks.burst(V(s.x + S[0], s.y + TS + 0.05, s.z + S[1] + 0.15), { n: 5, colors: ['#8ecbe6', '#d4eef7'], up: 0.3, speed: 0.6, size: 0.035 }) }]), [7.5, () => sound.tune('60:.5 59:.5 58:1', { bpm: 170, voice: 'brass', vol: 0.08 })], ...[8.4, 8.8, 9.2, 9.6, 10, 10.4].map((q, i): Cue => [q, () => sound.note(50 + (i % 2) * 3, { voice: 'wood', dur: 0.08, vol: 0.12 })]), [11.1, () => { sound.tune('67:.5 72:.5 76:.5 79:1.5', { bpm: 220, voice: 'brass', vol: 0.13 }); sparks.burst(V(s.x + N[0], s.y + TN + 0.35, s.z + N[1]), { n: 26, colors: ['#1267a8', '#fbcb16', '#ffffff'], up: 1.1, speed: 0.8 }) }]],
      play(t) {
        // The flag was on the ice. The ice went down, the rock did not, so the flag has to move.
        cast.visible = t > 0; const melt = t < 3.4 ? lerp(LOW, HIGH, ramp(t, 0.3, 1.3)) : lerp(HIGH, LOW, part(t, 3.6, 7.2)); cap.scale.set(1 + 0.1 * (melt - LOW), melt, 1 + 0.1 * (melt - LOW))
        const y = top(melt), walk = ramp(t, 8.2, 10.8), p = t < 8.2 ? V(S[0], y, S[1]) : ridge(walk), moving = t > 8.2 && t < 10.8
        show(climber, hold(t, 1.2, 1.5, 13, 13.6), 0.5); climber.position.set(p.x + (t < 8.2 ? -0.07 : -0.07 + 0.17 * walk), p.y - 0.01 + bob(t, 8.2, 10.8) + 0.05 * Math.abs(Math.sin(t * 9)) * (hold(t, 1.6, 1.7, 2.8, 2.9) + hold(t, 11, 11.1, 12.6, 12.7)), p.z + 0.03); climber.rotation.y = moving ? -1.6 : -1.2 * hold(t, 7.2, 7.5, 8, 8.2); climber.rotation.x = 0.35 * hold(t, 5.4, 5.7, 6.6, 6.9)
        arms.forEach((m, i) => (m.rotation.x = -2.8 * (hold(t, 1.5, 1.7, 2.8, 3) + hold(t, 11, 11.2, 12.6, 12.9)) - (i ? 1.2 : 0) * hold(t, 7.9, 8.1, 10.8, 11)))
        const old = t > 1 && t < 10.9; show(banner, t < 1 ? 1 - ramp(t, 0.3, 0.7) : ramp(t, 1, 1.4)); if (old) banner.position.set(p.x + 0.04 - 0.02 * walk, p.y + (moving ? 0.07 : -0.02), p.z + (moving ? 0.05 : 0)); else banner.position.set(N[0], TN - 0.03, N[1])
        show(fixed, hold(t, 1.8, 2.2, 12.9, 13.5), 1.1); fixed.position.set(N[0] - 0.3, rock(N[0] - 0.3, N[1] + 0.12) + 0.0, N[1] + 0.12); const step = Math.min(4, Math.floor(part(t, 3.6, 7.3) * 5)); marks.forEach((q, i) => { show(q, i === step ? hold(t, 1.8, 2.2, 12.9, 13.5) : 0, 1.1); q.position.set(S[0] + 0.33, Math.max(rock(S[0] + 0.33, S[1] + 0.05), y - 0.36), S[1] + 0.05) })
        show(level, hold(t, 2.6, 3, 11, 11.5)); show(sun, hold(t, 3, 3.6, 7.2, 7.8)); sun.position.set(lerp(0.75, 1.3, part(t, 3, 7.8)), TN + 0.12 + 0.14 * Math.sin(Math.PI * part(t, 3, 7.8)), -0.3); sun.rotation.z = t * 0.5
      },
      focus: 0.108, look: [0, 1.0, 0], walk: [[0, 0, 24]], photo: 11.6,
    })
    cap.scale.y = LOW
  }

  // ---------- Gammelstad ----------
  {
    const s = spot('gammelstad'), g = kit.live(root, s.x, s.y, s.z), nave = stoneChurch(kit, g); nave.position.set(-0.1, 0, -0.26); nave.scale.setScalar(1.15)
    kit.disk(g, '#cdc49a', 1.12, 0.012, 0, 0, 0, 1.08, 34); kit.disk(g, '#e8eef0', 0.6, 0.016, 0, 0, -0.28, 0.58, 26).scale.x = 1.35
    const HERO: P2 = [0.08, 0.5], SPOTS: [number, number, number][] = [[-0.62, -0.86, 0.3], [-0.24, -0.96, 0], [0.16, -0.96, 0], [0.56, -0.86, -0.2], [-0.94, -0.52, 0.8], [0.92, -0.5, -0.7], [-1.0, -0.12, 0.9], [1.0, -0.1, -0.9], [-0.92, 0.28, 0.55], [0.94, 0.3, -0.5], [-0.62, 0.42, 0.25], [0.72, 0.62, -0.3]]
    const sets = [0, 1, 2, 3].map(() => [kit.live(g), kit.live(g)] as const); SPOTS.forEach(([x, z, turn], i) => sleeper(kit, g, sets[i % 3][0], sets[i % 3][1], x, z, turn, i)); sleeper(kit, g, sets[3][0], sets[3][1], ...HERO, 0, 3, 1.35)
    birch(kit, g, -0.75, 0.05, 0.6, 0); birch(kit, g, 0.72, -0.05, 0.6, 0)
    const cast = kit.live(g), sleds = [0, 1].map(() => sleigh(kit, cast)), WEAR = ['#7a2f38', '#3f5a4c', '#2f4a6b', '#5a4a40', '#8a6a3c', '#4a3a5a'], folk = WEAR.map((c, i) => doll(kit, cast, c, i % 2 ? { hat: '#2b2430', trousers: '#3a3230' } : { skirt: ['#5a2430', '#2f4a6b', '#4a3a30'][i / 2], scarf: ['#f4efe3', '#e8b63e', '#c9d6dd'][i / 2] }))
    const boy = doll(kit, cast, '#2f5a86', { trousers: '#3a3230', hair: '#e2c069' }), arms = [-1, 1].map((k) => limb(kit, boy, '#2f5a86', k)), girl = doll(kit, cast, '#b8322c', { skirt: '#3a4660', hair: '#8a5a34' }), hand = limb(kit, girl, '#b8322c', -1), pot = kit.live(hand, -0.02, -0.19, 0.03); kit.disk(pot, '#c8773c', 0.05, 0.08, 0, 0, 0, 0.032, 10); kit.rod(pot, '#c8773c', [0.03, 0.03, 0], [0.09, 0.08, 0], 0.01); const cap = kit.live(boy); kit.disk(cap, '#2b2430', 0.08, 0.05, 0.13, 0.2, 0.08)
    const notes = [0, 1, 2, 3, 4].map((i) => { const q = kit.live(cast); kit.ball(q, '#2f4a6b', 0.03, 0, 0, 0, 0.022, 0.014); kit.rod(q, '#2f4a6b', [0.025, 0, 0], [0.025, 0.12, 0], 0.007); kit.box(q, '#2f4a6b', 0.045, 0.02, 0.01, 0.045, 0.1, 0); void i; return q }), DOOR: P2 = [HERO[0] - 0.08, HERO[1] + 0.22], WINDOW: P2 = [HERO[0] + 0.12, HERO[1] + 0.32], PATH: [P2, P2, P2] = [[-0.45, 0.8], [-0.45, 0.2], [-0.22, 0.04]]
    act('gammelstad', g, {
      seconds: 15.5,
      cues: [...[0.6, 0.9, 1.2, 1.5, 1.8, 2.1].map((q): Cue => [q, () => sound.note(88, { voice: 'glass', dur: 0.1, vol: 0.07 })]), ...[3, 3.3, 3.6, 3.9].map((q, i): Cue => [q, () => sound.note(46 + i * 2, { voice: 'wood', dur: 0.09, vol: 0.2 })]), ...[4.4, 5.2, 6].map((q): Cue => [q, () => sound.note(60, { voice: 'bell', dur: 1.3, vol: 0.14 })]), ...[7.9, 8.1, 8.3].map((q): Cue => [q, () => sound.note(62, { voice: 'wood', dur: 0.07, vol: 0.22 })]), [8.8, () => sound.tune('67:.5 69:.5 71 74 71:.5 69:.5 67 69:1.5', { bpm: 210, voice: 'brass', vol: 0.09 })], [11.1, () => sound.tune('79:.5 83:.5 86', { bpm: 210, voice: 'glass', vol: 0.12 })], ...[13.7, 13.95, 14.2, 14.45].map((q, i): Cue => [q, () => sound.note(52 - i * 2, { voice: 'wood', dur: 0.09, vol: 0.2 })])],
      play(t) {
        // They come, the shutters open, church, and then somebody sings at a window. On Monday it is as shut as before.
        cast.visible = t > 0; const open = (i: number) => t > 3 + i * 0.3 && t < 13.7 + i * 0.25; sets.forEach(([a, b], i) => { a.visible = !open(i); b.visible = open(i) })
        nave.bell.rotation.z = 0.7 * Math.sin((t - 4.3) * 7.5) * hold(t, 4.2, 4.4, 6.4, 6.9)
        sleds.forEach((q, i) => { const m = i ? -1 : 1, x = m * lerp(-1.06, -0.74, ramp(t, 0.6, 2.3)) - m * 0.32 * ramp(t, 12.9, 14.3), away = t > 12.8; show(q, hold(t, 0.4, 0.8, 13.9, 14.4), 0.62); q.position.set(x, 0.012 + 0.012 * Math.abs(Math.sin(t * 9)) * (t < 2.3 || away ? 1 : 0), 0.93 - 0.12 * Math.abs(x) + (i ? 0.02 : 0)); q.rotation.y = (i ? Math.PI : 0) + (away ? Math.PI * ramp(t, 12.6, 13) : 0) })
        folk.forEach((d, i) => {
          const left = i < 3, go = 4 + (i % 3) * 0.35 + (left ? 0 : 0.2), k = part(t, go, go + 2.4), m = left ? 1 : -1, a: P2 = left ? [-0.62 + (i % 3) * 0.14, 0.8] : [0.62 - (i % 3) * 0.14, 0.86], [, b, c] = PATH, bend: P2 = left ? b : [0.27, 0.2]
          const [p, q, f] = k < 0.5 ? [a, bend, k * 2] : [bend, c, k * 2 - 1]; show(d, hold(t, 2.3 + i * 0.1, 2.7 + i * 0.1, go + 2.2, go + 2.5), 0.5); d.position.set(lerp(p[0], q[0], f), 0.014 + bob(t, go, go + 2.4, i), lerp(p[1], q[1], f)); if (k > 0) face(d, q[0] - p[0], q[1] - p[1]); else d.rotation.y = 0.4 * m
        })
        const come = ramp(t, 7, 7.8), inside = ramp(t, 11.7, 12.5), bx = lerp(lerp(0.75, WINDOW[0], come), DOOR[0] + 0.02, inside), bz = lerp(lerp(1.0, WINDOW[1], come), DOOR[1], inside), knock = hold(t, 7.8, 7.9, 8.4, 8.5), sing = hold(t, 8.7, 9, 11, 11.2)
        show(boy, hold(t, 6.8, 7.1, 12.3, 12.6), 0.62); boy.position.set(bx, 0.014 + bob(t, 7, 7.8) + bob(t, 11.7, 12.5), bz); boy.rotation.set(-0.12 * sing, t < 7.8 ? -1.9 : lerp(lerp(Math.PI, 2.0, sing), -2.4, ramp(t, 11.4, 11.8)), 0.08 * Math.sin(t * 5) * sing); arms.forEach((m, i) => m.rotation.set(-0.9 * sing - (i ? 1.7 + 0.3 * Math.sin(t * 31) : 0) * knock, 0, (i ? 1 : -1) * (0.15 + 0.9 * sing)))
        notes.forEach((q, i) => { const k = part(t, 8.8 + i * 0.38, 10.4 + i * 0.38); show(q, k > 0 && k < 1 ? Math.min(1, 6 * k, 5 * (1 - k)) : 0, 1.15); q.position.set(bx + 0.05 + 0.12 * Math.sin(k * 5 + i) + 0.1 * (i % 3), 0.38 + 0.5 * k, bz + 0.02); q.rotation.z = 0.25 * Math.sin(k * 7) })
        show(girl, hold(t, 11, 11.3, 12.5, 12.8), 0.6); girl.position.set(DOOR[0] - 0.12 * (1 - inside), 0.014 + 0.05 * hop(t, 11.3, 11.6), DOOR[1] + 0.03); girl.rotation.y = lerp(0.6, 2.6, inside); hand.rotation.x = -1.5 - 0.2 * Math.sin(t * 6)
      },
      focus: 0.107, look: [0, 0.28, 0.25], walk: [[0, 0, 34], [6.6, 0, 34], [8, 0, 28, 0.66], [12.4, 0, 28, 0.66], [13.6, 0, 34]], photo: 9.9,
    })
    sets.forEach(([, b]) => (b.visible = false))
  }
  void boing
}
