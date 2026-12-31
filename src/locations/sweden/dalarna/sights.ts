// What the big things on the map do when somebody reads about them.
import * as T from 'three'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { Paint } from '@/engine/kit'
import type { World3D } from '@/engine/world'
import { FALU, WHITE, doll, face, home, limb, show } from '../shared'
import { COURSE, ground } from './ground'
import { dalaHorse, parish } from './models'

export type Cue = [number, () => void]
export type Stage = Pick<World3D, 'kit' | 'root' | 'sound' | 'sparks' | 'act' | 'secret'>
export const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z)

export function sights({ kit, root, sound, sparks, act }: Stage) {
  const land = ground(), { spot, floor } = land
  /** A mesh that both sides of a wall need. */
  const bowl = (g: T.Object3D, outline: [number, number][], paint: Paint) => { const m = kit.lathe(g, paint, outline, 0, 0, 0, 30); return m }

  // ---------- the Great Pit ----------
  {
    const s = spot('mine'), g = kit.live(root, s.x, s.y, s.z), H = 0.5
    // Outside a green slope, inside terraces in all the colours of the ore.
    bowl(g, [[1.28, -0.05], [1.12, 0.2], [0.98, 0.42], [0.9, H]], '#8f9a5c'); bowl(g, [[0.9, H], [0.8, H - 0.02]], '#a9806a')
    for (const [r0, y0, r1, y1, c] of [[0.8, 0.48, 0.74, 0.38, '#b5674a'], [0.74, 0.38, 0.66, 0.37, '#c98a5e'], [0.66, 0.37, 0.58, 0.25, '#9c4f3c'], [0.58, 0.25, 0.5, 0.24, '#c29a68'], [0.5, 0.24, 0.4, 0.1, '#7e4238'], [0.4, 0.1, 0.02, 0.06, '#5b4a44']] as const) { const m = kit.lathe(g, c, [[r1, y1], [r0, y0]], 0, 0, 0, 26); m.name = 'terrace' }
    kit.disk(g, '#5b4a44', 0.42, 0.03, 0, 0.05, 0)
    // The hoist over the shaft and the wheelhouse, red of course.
    const house = (x: number, z: number, w: number, d: number, h: number, turn = 0) => { const y = H - 0.03; kit.box(g, '#8d857a', w * 1.05, 0.5, d * 1.05, x, y - 0.49, z).rotation.y = turn; return home(kit, g, 'falu', x, z, { w, d, h, y, turn }) }
    house(-0.72, -0.62, 0.3, 0.42, 0.24, 0.8); house(0.86, -0.3, 0.24, 0.34, 0.2, -1.2)
    const tower = kit.group(g, 0.45, H - 0.02, -0.84); kit.box(tower, '#8d857a', 0.32, 0.12, 0.32, 0, -0.1, 0); kit.cut(tower, FALU, [[-0.15, 0], [0.15, 0], [0.09, 0.62], [-0.09, 0.62]], 0.24); kit.box(tower, WHITE, 0.03, 0.6, 0.25, 0, 0, 0); const cap = kit.cone(tower, '#4d4a50', 0.18, 0.16, 0, 0.6, 0, 4); cap.rotation.y = Math.PI / 4
    const wheel = kit.live(tower, 0, 0.46, 0.15); kit.ring(wheel, '#3e4350', 0.11, 0.014); for (const a of [0, 1.05, 2.1]) kit.rod(wheel, '#3e4350', [Math.cos(a) * -0.11, Math.sin(a) * -0.11, 0], [Math.cos(a) * 0.11, Math.sin(a) * 0.11, 0], 0.008)
    const cast = kit.live(g), plug = kit.live(cast), rubble = Array.from({ length: 16 }, (_, i) => { const q = kit.live(cast); kit.ball(q, ['#8d6a58', '#a5725a', '#7a5b4e'][i % 3], 0.1 + 0.07 * dice(i, 3), 0, 0, 0, 0.09 + 0.05 * dice(i, 4)); return { q, a: dice(i, 1) * TAU, r: 0.12 + 0.5 * dice(i, 2), late: 0.5 * dice(i, 5) } })
    // How it looked before: a hill full of holes, with ladders and windlasses on it.
    kit.lathe(plug, '#93856a', [[0.86, 0], [0.82, 0.04], [0.55, 0.12], [0.2, 0.15], [0, 0.15]], 0, 0, 0, 22); kit.disk(plug, '#7d6b58', 0.82, 0.3, 0, -0.29, 0, 0.85, 22)
    for (const [x, z] of [[-0.4, 0.18], [0.12, 0.38], [0.36, -0.08], [-0.1, -0.3]]) { kit.disk(plug, '#2a2124', 0.085, 0.012, x, 0.135 - 0.05 * Math.hypot(x, z), z, 0.085, 12); for (const k of [-0.09, 0.09]) kit.rod(plug, '#6b4a35', [x + k, 0.08, z], [x + k, 0.27, z], 0.012); kit.rod(plug, '#6b4a35', [x - 0.11, 0.25, z], [x + 0.11, 0.25, z], 0.02) }
    const men = [0, 1, 2, 3].map((i) => { const d = doll(kit, cast, ['#5b4a3c', '#6f5a45', '#4a4650', '#73523c'][i], { hat: '#3a3230', trousers: '#3f3a38', hair: ['#6d4630', '#c9a25a', '#8a5a34', '#4a3526'][i] }); return { d, arm: limb(kit, d, '#5b4a3c', 1) } }), home4 = [[-0.55, 1.0], [-0.2, 1.12], [0.18, 1.12], [0.52, 1.02]], from = [[-0.4, 0.18], [0.12, 0.38], [0.12, 0.38], [0.36, -0.08]]
    const slope = (x: number, z: number, k: number) => { const r = Math.hypot(x, z); return r < 0.86 ? H + 0.02 + 0.12 * (1 - r) * k : lerp(H, 0.05, part(r, 0.92, 1.2)) }
    act('mine', g, {
      seconds: 13,
      cues: [[0.3, () => sound.hiss({ from: 200, to: 500, dur: 0.8, vol: 0.12 })], [1.6, () => sound.tune('62:.5 66:.5 69:.5 74 r:.5 73:.5 69:.5 66:1', { bpm: 200, voice: 'wood', vol: 0.12 })], ...[5.2, 5.9, 6.4].map((q): Cue => [q, () => { sound.note(26, { voice: 'organ', dur: 0.7, vol: 0.2 }); sparks.burst(V(s.x, s.y + 0.65, s.z), { n: 10, colors: ['#a5907c', '#8d7a6a'], up: 0.7, speed: 0.8 }) }]), [6.9, () => { sound.hiss({ from: 700, to: 60, dur: 2.2, vol: 0.4 }); sound.note(21, { voice: 'organ', dur: 1.8, vol: 0.28 }); sparks.burst(V(s.x, s.y + 0.5, s.z), { n: 90, colors: ['#c0ab96', '#a5907c', '#d8c8b4', '#8d7a6a'], up: 2, speed: 1.6 }) }], [7.5, () => sparks.burst(V(s.x, s.y + 0.4, s.z), { n: 60, colors: ['#c0ab96', '#d8c8b4'], up: 1.4, speed: 1.4 })], [10, () => sound.tune('62 66 69 74:2', { bpm: 260, voice: 'wood', vol: 0.14 })]],
      play(t) {
        // Back to 1687: the hill is whole, the men climb out because it is Midsummer, and then the hill goes without them.
        cast.visible = t > 0; const whole = ramp(t, 0.2, 1.1), fall = part(t, 6.8, 7.5) ** 2, shake = hold(t, 5.1, 5.3, 6.7, 6.9)
        plug.visible = t < 7.5; plug.position.set(0.012 * Math.sin(t * 61) * shake, lerp(H - 0.42, H - 0.02, whole) - 0.5 * fall, 0.012 * Math.sin(t * 53) * shake); plug.rotation.z = 0.12 * fall; plug.scale.setScalar(1 - 0.25 * fall)
        rubble.forEach(({ q, a, r, late }) => { const k = part(t, 6.8 + late * 0.6, 7.5 + late); show(q, hold(t, 6.8, 6.85, 11.8, 12.6)); q.position.set(Math.cos(a) * r, Math.max(0.1 + 0.25 * r * r, H + 0.12 + 0.25 * k - 0.95 * k * k), Math.sin(a) * r); q.rotation.set(t * 3 * (1 - k), a, k * 4) })
        men.forEach(({ d, arm }, i) => {
          const k = ramp(t, 1.5 + i * 0.45, 3.6 + i * 0.4), x = lerp(from[i][0], home4[i][0], k), z = lerp(from[i][1], home4[i][1], k), jump = 0.07 * hop(t, 6.95, 7.25) + 0.07 * Math.abs(Math.sin((t - 10) * 7 + i)) * hold(t, 9.9, 10.1, 11.6, 11.8)
          show(d, hold(t, 1.2 + i * 0.45, 1.6 + i * 0.45, 12, 12.6), 0.62); d.position.set(x, slope(x, z, whole) - 0.12 * (1 - ramp(t, 1.2 + i * 0.45, 1.8 + i * 0.45)) + jump + 0.02 * Math.abs(Math.sin(t * 9 + i)) * (k > 0 && k < 1 ? 1 : 0), z)
          face(d, 0.3 - i * 0.2, t > 6.9 && t < 9.9 ? -1 : 1); arm.rotation.x = -2.9 * hold(t, 9.9, 10.2, 11.6, 12) - 1.2 * hold(t, 7, 7.2, 9.4, 9.8)
        })
      },
      idle(t) { wheel.rotation.z = t * 0.6 }, focus: 0.16, look: [0, 0.4, 0.15], walk: [[0, 0, 44]], photo: 7.15,
    })
  }

  // ---------- the biggest Dala horse ----------
  {
    const s = spot('horse'), g = kit.live(root, s.x, s.y, s.z), giant = kit.live(g, 0.05, 0.1, -0.3), big = dalaHorse(kit, giant, 1.5); big.rotation.y = 0
    kit.disk(g, '#b9b4aa', 0.8, 0.12, 0.05, -0.02, -0.3, 0.76, 26); kit.disk(g, '#7fae4c', 0.62, 0.02, 0.05, 0.095, -0.3, 0.6, 26)
    const flock = kit.live(g), little = dalaHorse(kit, flock, 0.44, { parts: true }), log = kit.live(flock), others = [0, 1, 2].map(() => dalaHorse(kit, flock, 0.3)), knife = kit.live(flock), brush = kit.live(flock)
    kit.box(log, '#d2a870', 0.5, 0.5, 0.17); kit.box(log, '#a97c4a', 0.51, 0.05, 0.175, 0, 0.45, 0)
    kit.box(knife, '#7a4a2c', 0.16, 0.045, 0.045, 0.1, 0, 0); kit.cut(knife, '#dfe5e8', [[0.02, 0], [0.02, 0.045], [-0.2, 0.03], [-0.24, 0]], 0.012)
    kit.rod(brush, '#8a5a34', [0, 0.1, 0], [0, 0.5, 0], 0.018); kit.box(brush, '#c9cdd0', 0.055, 0.06, 0.04, 0, 0.07, 0); kit.box(brush, '#e2521f', 0.05, 0.08, 0.035, -0.0, 0, 0)
    const X = 0.05, Z = 0.82
    act('horse', g, {
      seconds: 13,
      cues: [...[0.8, 1.2, 1.6, 2.0, 2.4].map((q, i): Cue => [q, () => { sound.note(74 + i, { voice: 'wood', dur: 0.08, vol: 0.18 }); sound.hiss({ from: 2400, to: 900, dur: 0.15, vol: 0.07 }); sparks.burst(V(s.x + X + 0.2 * Math.sin(i * 2), s.y + 0.4, s.z + Z), { n: 9, colors: ['#e6c896', '#d2a870'], up: 1.2, speed: 0.9 }) }]), [3.3, () => sound.glide(300, 520, { dur: 0.9, vol: 0.05 })], [5, () => sound.tune('72:.5 76:.5 79:.5 76:.5 81:.5 79:1', { bpm: 230, voice: 'glass', vol: 0.12 })], [7.2, () => sound.tune('60:.5 60:.5 67:1 60:.5 60:.5 67:1', { bpm: 300, voice: 'wood', vol: 0.16 })], [9.7, () => { sound.note(43, { voice: 'brass', dur: 0.9, vol: 0.13 }); sound.note(48, { voice: 'brass', dur: 1.1, vol: 0.13, delay: 0.3 }) }]],
      play(t) {
        // A block of wood, a knife, a red coat, a few strokes with two colours on the brush. Then the little one trots off to meet the big one.
        flock.visible = t > 0
        const out = hold(t, 0.1, 0.5, 11.9, 12.7), cut = part(t, 0.8, 2.6), go = ramp(t, 7, 9.2)
        log.visible = t < 2.6; show(log, t < 2.6 ? out : 0); log.position.set(X, 0.02, Z); log.scale.multiply(new T.Vector3(1, 1 - 0.1 * cut, 1 - 0.2 * cut))
        show(little, t >= 2.5 ? out : 0, 0.44); little.position.set(lerp(X, 1.0, go), 0.02 + 0.09 * Math.abs(Math.sin(t * 9)) * hold(t, 7, 7.1, 9.1, 9.25), lerp(Z, 0.35, go)); little.rotation.set(0, Math.PI * 0.75 * ramp(t, 9, 9.7), 0.12 * Math.sin(t * 18) * hold(t, 7, 7.1, 9.1, 9.25))
        little.coat.visible = t > 3.3; little.coat.scale.set(1, Math.max(0.01, ramp(t, 3.3, 4.4)), 1); little.flowers.visible = t > 4.9; const f = pop(part(t, 4.9, 5.7)); little.flowers.scale.set(1, 1, Math.max(0.5, f))
        show(knife, hold(t, 0.4, 0.7, 2.5, 2.8)); const w = ((t - 0.6) / 0.4) % 1; knife.position.set(X + 0.3 - 0.35 * w, 0.62 - 0.18 * w, Z + 0.12); knife.rotation.z = 0.5
        show(brush, hold(t, 2.9, 3.2, 6.2, 6.6)); brush.position.set(X + 0.24 * Math.sin(t * 5), 0.3 + (t < 4.6 ? 0.22 * ramp(t, 3.3, 4.4) - 0.12 : 0.05 + 0.05 * Math.sin(t * 9)), Z + 0.13); brush.rotation.set(0.5, 0, 0.35 * Math.cos(t * 5))
        others.forEach((o, i) => { const k = hold(t, 7.2 + i * 0.2, 7.6 + i * 0.2, 11.8, 12.5); show(o, k, 0.3); o.position.set(-0.75 + i * 0.52, 0.02 + 0.07 * Math.abs(Math.sin(t * 8 + i)) * hold(t, 7.2, 7.4, 11.3, 11.8), 0.72 + 0.12 * (i % 2)); o.rotation.y = 0.5 - i * 0.3 })
        // And the giant bows, as far as concrete can.
        const bow = hold(t, 9.6, 10.2, 11.1, 11.8); giant.rotation.z = -0.1 * bow; giant.position.y = 0.1 + 0.05 * hop(t, 9.3, 9.6)
      },
      focus: 0.165, look: [0.1, 0.6, 0.25], walk: [[0, -24, 38]], photo: 10.4,
    })
  }

  // ---------- the Siljan Ring ----------
  {
    const s = spot('siljan'), g = kit.live(root, s.x, s.y, s.z), R = 26 * 0.112
    // A shatter cone: the kind of stone that only a very big bang can make.
    for (const [x, z, r, h, a] of [[0, 0, 0.28, 0.55, 0.1], [0.26, 0.12, 0.17, 0.34, -0.25], [-0.24, 0.14, 0.15, 0.27, 0.3]]) { const c = kit.cone(g, '#8f8a86', r, h, x, -0.03, z, 9); c.rotation.z = a; for (let i = 0; i < 7; i++) { const b = (i / 7) * TAU + 0.2; const l = kit.rod(g, '#6f6b6c', [x + Math.cos(b) * r * 0.98, -0.02, z + Math.sin(b) * r * 0.98], [x - a * h * 0.95, h * 0.92, z], 0.012); l.name = 'ray' } }
    const cast = kit.live(root, 0, 0, 0), stone = kit.live(cast), glow = kit.lit('#ffb35a'), flash = kit.live(cast), drops = Array.from({ length: 64 }, (_, i) => { const q = kit.live(cast), a = (i / 64) * TAU; kit.ball(q, i % 2 ? kit.lit('#ffcf7a') : kit.lit('#ff9a4a'), 0.12); return { q, a } })
    kit.ball(stone, '#5b4a44', 0.26, 0, 0, 0, 0.22, 0.24); for (let i = 0; i < 7; i++) kit.ball(stone, i % 2 ? glow : kit.lit('#ff7a3a'), 0.2 - i * 0.024, -0.13 - i * 0.17, 0.15 + i * 0.2, -0.05 * i); kit.halo(stone, '#ffb35a', 2, 0, 0, 0, { always: true, strength: 0.5 })
    kit.ball(flash, kit.lit('#fff3cf'), 0.5, 0, 0, 0, 0.34); kit.halo(flash, '#fff0c0', 5, 0, 0.3, 0, { always: true, strength: 0.7 })
    act('siljan', g, {
      seconds: 10,
      cues: [[0.4, () => sound.glide(1400, 160, { dur: 2, vol: 0.09 })], [2.5, () => { sound.note(24, { voice: 'organ', dur: 2.4, vol: 0.3 }); sound.hiss({ from: 900, to: 60, dur: 2.4, vol: 0.4 }); sparks.burst(V(s.x, s.y + 0.4, s.z), { n: 110, colors: ['#fff3cf', '#ffb35a', '#ff7a3a', '#8d7a6a'], up: 4, speed: 3 }) }], [4.6, () => sound.tune('57 64 69 76:3', { bpm: 130, voice: 'glass', vol: 0.12 })]],
      play(t) {
        // Down it comes, and the wave stops where the lakes are now.
        cast.visible = t > 0; const k = part(t, 0.3, 2.5) ** 1.4; show(stone, t < 2.5 ? ramp(t, 0.2, 0.5) : 0, 1.3); stone.position.set(s.x + lerp(3.4, 0, k), s.y + lerp(7, 0.2, k), s.z + lerp(1.0, 0, k)); stone.rotation.set(0, 0.2, -1.05 + 0.25)
        show(flash, hold(t, 2.45, 2.65, 2.7, 3.7), 1.5); flash.position.set(s.x, s.y + 0.1, s.z)
        const out = 1 - (1 - part(t, 2.6, 4.6)) ** 2.4, r = lerp(0.3, R, out)
        drops.forEach(({ q, a }, i) => { show(q, hold(t, 2.55, 2.75, 8.4, 9.6), 1 + 0.35 * Math.sin(t * 5 + i)); const x = s.x + Math.cos(a) * r, z = s.z + Math.sin(a) * r; q.position.set(x, floor(x, z) + 0.42 + 0.5 * Math.sin(Math.PI * out) , z) })
      },
      focus: 0.33, look: [0, 0.4, 0.3], walk: [[0, 0, 52]], photo: 2.9,
    })
  }

  // ---------- Vasaloppet ----------
  {
    const s = spot('gate'), g = kit.live(root, s.x, s.y, s.z), start = spot('salen')
    // The gate in Mora, and the field in Sälen where they all stand waiting.
    for (const x of [-0.42, 0.42]) { kit.box(g, FALU, 0.09, 0.62, 0.09, 0, 0, x); kit.box(g, WHITE, 0.1, 0.04, 0.1, 0, 0.6, x) } kit.box(g, FALU, 0.08, 0.17, 0.98, 0, 0.62, 0); const board = kit.sign(g, 'MÅL · MORA', 0.13, -0.048, 0.705, 0, { bg: WHITE, ink: '#1c3f77', font: '800 84px system-ui, sans-serif' }); board.rotation.y = -Math.PI / 2; const back = kit.sign(g, 'MÅL · MORA', 0.13, 0.048, 0.705, 0, { bg: WHITE, ink: '#1c3f77', font: '800 84px system-ui, sans-serif' }); back.rotation.y = Math.PI / 2
    const line = new T.CatmullRomCurve3([...COURSE.map(([a, b]) => { const v = land.locate(a, b); return V(v.x, 0, v.z) }), V(s.x + 0.3, 0, s.z)]), N = 120, course = line.getSpacedPoints(N).map((v) => V(v.x, floor(v.x, v.z), v.z)); g.rotation.y = Math.atan2(-(course[N].z - course[N - 8].z), course[N].x - course[N - 8].x)
    const field = kit.group(root, start.x, start.y, start.z); kit.box(field, '#6b4a35', 0.03, 0.5, 0.03, 0, 0, -0.35); kit.sign(field, 'SÄLEN', 0.14, 0, 0.42, -0.33, { bg: '#1360a8', ink: '#ffffff', font: '700 90px system-ui, sans-serif' })
    for (let i = 0; i < 5; i++) { const x = -0.42 + i * 0.21; kit.box(field, '#dfe5e8', 0.12, 0.012, 0.05, x, 0.002, 0.42) }
    const cast = kit.live(root), snow: T.Object3D[] = [], smooth = course.map((v, i) => V(v.x, Math.max(...course.slice(Math.max(0, i - 2), i + 3).map((q) => q.y)) + 0.03, v.z))
    // Snow is laid along the course as they come. A ribbon in pieces, so that it can grow.
    for (let k = 0; k < 12; k++) { const q = kit.live(cast), pos: number[] = [], ix: number[] = []; for (let i = k * 10; i <= (k + 1) * 10; i++) { const a = smooth[Math.max(0, i - 1)], b = smooth[Math.min(N, i + 1)], d = Math.hypot(b.x - a.x, b.z - a.z), nx = -(b.z - a.z) / d, nz = (b.x - a.x) / d, v = smooth[i]; for (const [o, y] of [[-0.24, -0.08], [-0.17, 0.0], [0.17, 0.0], [0.24, -0.08]]) pos.push(v.x + nx * o, v.y + y, v.z + nz * o) } for (let i = 0; i < 10; i++) for (let c = 0; c < 3; c++) { const m = i * 4 + c; ix.push(m, m + 1, m + 4, m + 1, m + 5, m + 4) } const m = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setIndex(ix); m.computeVertexNormals(); kit.mesh(q, m, '#f7fbfd'); snow.push(q) }
    const COATS = ['#d8402f', '#2f6fae', '#f2c230', '#4f9a4c', '#7a4a94', '#e58a2e', '#22262f', '#e0679a'], skiers = Array.from({ length: 34 }, (_, i) => {
      const o = kit.live(cast), c = COATS[i % 8]; for (const k of [-0.05, 0.05]) kit.box(o, '#e8c34a', 0.36, 0.012, 0.028, 0.02, 0, k)
      const body = kit.group(o, 0, 0.02, 0); kit.rod(body, '#2b2f3a', [-0.02, 0, 0.05], [0, 0.13, 0.03], 0.024); kit.rod(body, '#2b2f3a', [0.05, 0, -0.05], [0, 0.13, -0.03], 0.024); kit.rod(body, c, [-0.01, 0.13, 0], [0.06, 0.27, 0], 0.045); kit.ball(body, '#f0c09a', 0.042, 0.085, 0.34, 0); kit.ball(body, COATS[(i + 3) % 8], 0.044, 0.075, 0.355, 0, 0.036)
      const poles = kit.live(o, 0.05, 0.24, 0); for (const k of [-0.07, 0.07]) { kit.rod(poles, c, [0, 0, k * 0.7], [0.08, -0.06, k], 0.016); kit.rod(poles, '#3e4350', [0.08, -0.04, k], [-0.06, -0.23, k], 0.007) }
      return { o, poles, lane: ((i * 7) % 5 - 2) * 0.062, late: i * 0.011 + 0.02 * dice(i, 4), cold: dice(i, 6) * 6 }
    }), lead = kit.live(cast), crowd = Array.from({ length: 7 }, (_, i) => parish(kit, cast, i)), wreath = kit.live(cast); const w = kit.ring(wreath, '#3f7a3a', 0.12, 0.03); w.scale.y = 1.15; kit.box(wreath, '#1360a8', 0.03, 0.12, 0.012, 0, -0.2, 0.02)
    const at = (k: number, lane: number, o: T.Object3D) => { const q = Math.min(N - 0.001, Math.max(0, k * N)), i = Math.floor(q), a = smooth[i], b = smooth[i + 1], f = q - i, dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 1; o.position.set(lerp(a.x, b.x, f) - (dz / d) * lane, lerp(a.y, b.y, f) + 0.008, lerp(a.z, b.z, f) + (dx / d) * lane); o.rotation.y = Math.atan2(-dz, dx) }
    act('vasaloppet', g, {
      seconds: 14,
      cues: [[0.3, () => sound.hiss({ from: 1600, to: 500, dur: 1, vol: 0.08 })], [1.3, () => { sound.note(72, { voice: 'brass', dur: 0.5, vol: 0.12 }) }], ...[1.8, 2.6, 3.4, 4.2, 5, 5.8, 6.6, 7.4, 8.2, 9].map((q, i): Cue => [q, () => sound.tune('48:.5 r:.5 53:.5', { bpm: 280, voice: 'wood', vol: 0.09 + 0.004 * i })]), [10.2, () => { sound.tune('67:.5 72:.5 76:.5 79:2', { bpm: 210, voice: 'brass', vol: 0.12 }); sparks.burst(V(s.x, s.y + 0.8, s.z), { n: 30, colors: ['#ffffff', '#f2c230', '#1360a8'], up: 1.6, speed: 1.1 }) }]],
      play(t) {
        // In summer there is only the gate. Then the snow comes, and ninety kilometres of people.
        cast.visible = t > 0; const go = (late: number) => 0.985 * part(t - late * 9, 1.4, 10.1 + late * 4)
        snow.forEach((q, i) => { show(q, 1); q.visible = t > 0.1; const k = pop(part(t, 0.1 + i * 0.07, 0.7 + i * 0.07)) * (1 - ramp(t, 13, 13.8)); q.position.y = -0.14 * (1 - k) })
        skiers.forEach(({ o, poles, lane, late, cold }, i) => { const k = go(late); at(k, lane, o); show(o, hold(t, 0.5, 1, 12.9, 13.5) * (k > 0.98 && i > 8 ? 0 : 1), 0.92); poles.rotation.z = k > 0 && k < 0.98 ? 0.75 * Math.sin(t * 9 + cold) : 0 })
        at(Math.min(0.94, go(0.14)), 0, lead); lead.position.y += 0.15
        crowd.forEach((d, i) => { const a = course[N - 3 - i * 2], b = course[N - 1 - i * 2], dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz), o = i % 2 ? 0.42 : -0.42; show(d, hold(t, 8.2 + i * 0.1, 8.7 + i * 0.1, 12.9, 13.5), 0.6); d.position.set(a.x - (dz / l) * o, floor(a.x - (dz / l) * o, a.z + (dx / l) * o) + 0.06 * Math.abs(Math.sin(t * 6 + i)) * hold(t, 9.6, 9.8, 12.6, 12.8), a.z + (dx / l) * o); face(d, (dz / l) * o, (-dx / l) * o) })
        const first = skiers[0].o; show(wreath, hold(t, 10.3, 10.7, 12.8, 13.3)); wreath.position.copy(first.position); wreath.position.y += 0.2; wreath.rotation.y = first.rotation.y + Math.PI / 2
      },
      focus: 0.21, look: lead, walk: [[0, 0, 40], [8.5, 0, 40], [10.5, -14, 28, 0.62]], photo: 11,
    })
  }

  // ---------- Dalhalla ----------
  {
    const s = spot('dalhalla'), g = kit.live(root, s.x, s.y, s.z), H = 0.62
    // Walls of limestone around a pool of green water. The front is lower, or nobody could see in.
    const top = (a: number) => H * (0.42 + 0.58 * ramp(-Math.sin(a), -0.75, 0.35)), SEG = 40, wall = (pts: (a: number) => [number, number][], colors: string[]) => { const pos: number[] = [], col: number[] = [], c = new T.Color(); for (let i = 0; i < SEG; i++) { const [p, q] = [pts((i / SEG) * TAU), pts(((i + 1) / SEG) * TAU)], [a, b] = [(i / SEG) * TAU, ((i + 1) / SEG) * TAU], P = ([r, y]: [number, number], w: number) => [Math.cos(w) * r * 1.12, y, Math.sin(w) * r * 0.86]; for (let k = 0; k < p.length - 1; k++) for (const tri of [[P(p[k], a), P(p[k + 1], a), P(q[k], b)], [P(q[k], b), P(p[k + 1], a), P(q[k + 1], b)]]) { c.set(colors[k % colors.length]).multiplyScalar(0.92 + 0.14 * dice(i, k)); for (const v of tri) { pos.push(...v); col.push(c.r, c.g, c.b) } } } return kit.mesh(g, kit.colored(pos, col), '#ffffff') }
    wall((a) => { const h = top(a); return [[1.02, -0.06], [0.95, h * 0.7], [0.88, h]] }, ['#6d9a4c', '#7ba653'])
    wall((a) => { const h = top(a); return [[0.88, h], [0.8, h - 0.02], [0.76, h * 0.66], [0.7, h * 0.64], [0.67, h * 0.34], [0.6, h * 0.3], [0.58, 0.02]] }, ['#a8b38a', '#d9cbb0', '#c4b396', '#e2d6bd', '#cbb99c', '#ddd0b5'])
    kit.disk(g, '#cbbfa4', 0.62, 0.02, 0, 0.0, 0, 0.62, 30).scale.set(1.12, 1, 0.86); const pool = kit.disk(g, kit.water('#2f8f8a', '#8fe0cf'), 0.34, 0.02, 0, 0.012, -0.16, 0.34, 26); pool.scale.x = 1.35
    kit.box(g, '#5b4a44', 0.5, 0.06, 0.24, 0, 0.02, -0.2); kit.cut(g, '#eceff0', [[-0.27, 0], [0.27, 0], [0.22, 0.05], [0, 0.12], [-0.22, 0.05]], 0.26, 0, 0.36, -0.2); for (const x of [-0.24, 0.24]) kit.rod(g, '#8b9096', [x, 0.06, -0.3], [x, 0.38, -0.3], 0.012)
    for (let r = 0; r < 3; r++) for (let i = 0; i < 9 - r; i++) kit.box(g, ['#b8322c', '#a52c28'][i % 2], 0.06, 0.05, 0.04, (i - (8 - r) / 2) * 0.09, 0.02 + (2 - r) * 0.0, 0.2 + r * 0.085)
    for (let i = 0; i < 12; i++) { const a = Math.PI + (i / 11) * Math.PI, r = 0.93; kit.spruce(g, Math.cos(a) * r * 1.14, Math.sin(a) * r * 0.9, 0.3, top(a) * 0.78, { color: ['#2c6046', '#27543e'][i % 2] }) }
    const cast = kit.live(g), diva = doll(kit, cast, '#b8283c', { skirt: '#b8283c', hair: '#5a3524' }), arms = [limb(kit, diva, '#b8283c', -1), limb(kit, diva, '#b8283c', 1)], folk = Array.from({ length: 15 }, (_, i) => { const d = doll(kit, cast, ['#2f6fae', '#e0b84c', '#4f8a5a', '#f0ead8', '#7a4a94', '#c96a3c'][i % 6], { hair: ['#6d4630', '#e2c069', '#c9c5bd'][i % 3] }); return d }), rings = Array.from({ length: 12 }, () => { const q = kit.live(cast); kit.ring(q, kit.lit('#ffe08a'), 0.1, 0.011); return q })
    const SING = [1.8, 2.7, 3.6, 5.4, 6.3, 7.2], TUNE = [69, 73, 76, 74, 81, 78]
    act('dalhalla', g, {
      seconds: 11,
      cues: [[0.5, () => sound.hiss({ from: 900, to: 500, dur: 0.9, vol: 0.05 })], ...SING.flatMap((q, i): Cue[] => [[q, () => { sound.note(TUNE[i], { voice: 'organ', dur: 0.8, vol: 0.13 }); sound.note(TUNE[i] - 12, { voice: 'organ', dur: 0.8, vol: 0.06 }) }], [q + 0.55, () => sound.note(TUNE[i], { voice: 'glass', dur: 0.9, vol: 0.09 })], [q + 0.9, () => sound.note(TUNE[i], { voice: 'glass', dur: 0.9, vol: 0.04 })]]), [8.4, () => { sound.hiss({ from: 1500, to: 1300, dur: 1.4, vol: 0.12 }); sparks.burst(V(s.x, s.y + 0.6, s.z - 0.1), { n: 26, colors: ['#e0679a', '#ffffff', '#f2c230'], up: 1.3, speed: 0.8 }) }]],
      play(t) {
        // She sings a note, it runs to the walls, and the walls sing it back.
        cast.visible = t > 0; show(diva, hold(t, 0.3, 0.8, 9.9, 10.5), 0.72); const sing = SING.reduce((m, q) => m + hold(t, q - 0.1, q + 0.1, q + 0.6, q + 0.8), 0); diva.position.set(0, 0.08, -0.16); diva.rotation.x = -0.12 * sing + 0.5 * hold(t, 8.5, 8.8, 9.3, 9.6)
        arms.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * (0.4 + 1.1 * sing); a.rotation.x = -0.5 * sing })
        rings.forEach((r, i) => { const n = i % 6, back = i > 5, k = part(t, SING[n] + (back ? 0.5 : 0), SING[n] + (back ? 1.05 : 0.5)), a = [-2.5, -0.65, -1.57, 2.7, 0.45, -1.2][n], d = back ? 1 - k : k; r.visible = k > 0 && k < 1; r.position.set(Math.cos(a) * d * 0.68, 0.4 + 0.06 * d, -0.16 + (Math.sin(a) * 0.55 + 0.1) * d); r.rotation.y = Math.PI / 2 - a; r.scale.setScalar(0.5 + 1.1 * (back ? 0.4 + k : k)) })
        folk.forEach((d, i) => { const row = Math.floor(i / 5), up = hold(t, 8.3 + (i % 5) * 0.05, 8.6, 9.8, 10.1); show(d, hold(t, 0.2 + i * 0.03, 0.6 + i * 0.03, 10, 10.6), 0.5); d.position.set(((i % 5) - 2) * 0.15 + 0.07 * (row % 2), 0.0 + 0.04 * up * Math.abs(Math.sin(t * 9 + i)), 0.17 + row * 0.12); d.rotation.set(0, Math.PI, 0.09 * Math.sin(t * 2.2) * sing) })
      },
      focus: 0.15, look: [0, 0.3, 0], walk: [[0, 0, 42]], photo: 6.6,
    })
  }
  void boing
}
