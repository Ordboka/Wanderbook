// What the big things on the map do when somebody reads about them.
import * as T from 'three'
import { TAU, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { World3D } from '@/engine/world'
import { doll, face, limb, show } from '../shared'
import { ground } from './ground'
import { birch, cyclist, horse, office } from './models'

export type Cue = [number, () => void]
export type Stage = Pick<World3D, 'kit' | 'root' | 'sound' | 'sparks' | 'act' | 'secret'>
export const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z)
/** A way over the ground, for whoever faces +x. */
export const way = (pts: [x: number, z: number][], closed = false) => { const c = new T.CatmullRomCurve3(pts.map(([x, z]) => V(x, 0, z)), closed); return (o: T.Object3D, k: number, y = 0) => { const u = Math.min(0.999, Math.max(0.001, k)), p = c.getPointAt(u), d = c.getTangentAt(u); o.position.set(p.x, y, p.z); o.rotation.y = Math.atan2(-d.z, d.x) } }
/** How high the water is at a spot in a lake. */
export const afloat = (k: 'oil' | 'otter') => { const s = ground().spot(k), l = ground().near(s.x, s.z, 3); return { ...s, y: l ? l.l.y : s.y } }

export function sights({ kit, root, sound, sparks, act }: Stage) {
  const { spot } = ground()

  // ---------- Sala: the ground comes up with a mine in it, and out of the mine comes a horse ----------
  {
    const s = spot('silver'), g = kit.live(root, s.x, s.y, s.z), UP = 1.3, SX = 0.5, SZ = 0.34, red = '#9b3a2c', dark = '#3b3a42'
    kit.disk(g, '#8dbb55', 1.3, 0.04, 0, -0.02, 0, 1.27, 36)
    // The shaft house over Queen Christina's shaft, the engine house, and four hundred years of waste rock.
    const mine = kit.group(g, 0.1, 0.02, -0.82); kit.box(mine, '#b9b2a4', 0.86, 0.1, 0.36); kit.box(mine, red, 0.82, 0.24, 0.32, 0, 0.1, 0); const r1 = kit.cut(mine, dark, [[-0.2, 0], [0.2, 0], [0, 0.15]], 0.9, 0, 0.34, 0); r1.rotation.y = Math.PI / 2; kit.box(mine, red, 0.26, 0.66, 0.26, 0.2, 0.1, 0); const r2 = kit.cut(mine, dark, [[-0.17, 0], [0.17, 0], [0, 0.16]], 0.3, 0.2, 0.76, 0); r2.rotation.y = 0
    for (const x of [-0.3, -0.16, -0.02]) { kit.box(mine, '#f8f4ea', 0.075, 0.11, 0.01, x, 0.17, 0.161); kit.box(mine, kit.window, 0.055, 0.09, 0.012, x, 0.18, 0.162) } for (const y of [0.3, 0.52]) { kit.box(mine, '#f8f4ea', 0.09, 0.11, 0.01, 0.2, y, 0.131); kit.box(mine, kit.window, 0.07, 0.09, 0.012, 0.2, y + 0.01, 0.132) } for (const x of [-0.41, 0.41]) kit.box(mine, '#f8f4ea', 0.025, 0.24, 0.33, x, 0.1, 0); for (const x of [0.07, 0.33]) kit.box(mine, '#f8f4ea', 0.022, 0.56, 0.265, x, 0.2, 0)
    for (let i = 0; i < 26; i++) { const a = i * 2.4, d = 0.05 * Math.sqrt(i); kit.ball(g, ['#c9c5bc', '#a8a49e', '#dedad0'][i % 3], 0.05 + 0.03 * dice(i, 2), -0.82 + Math.cos(a) * d, 0.1 - d * 0.32, -0.62 + Math.sin(a) * d, 0.045) }
    for (const [x, z] of [[1.05, -0.45], [-1.1, -0.2], [0.95, -0.8]]) birch(kit, g, x, z, 0.36, 0.01)
    // The block of ground: grass on top, and below it what nobody up here can see.
    const block = kit.live(g, 0, 0, SZ), rock = ['#9a958e', '#aaa59c', '#8a8681', '#b5b0a6'], D = 0.46, slab = (x0: number, x1: number, y0: number, y1: number, i: number) => { const w = x1 - x0, h = y1 - y0, n = Math.max(1, Math.round(w / 0.2)), m = Math.max(1, Math.round(h / 0.16)); for (let a = 0; a < n; a++) for (let b = 0; b < m; b++) kit.box(block, rock[Math.floor(dice(a + i * 7, b + i) * 4)], w / n + 0.002, h / m + 0.002, D - 0.03 * dice(a, b + i), x0 + ((a + 0.5) * w) / n, y0 + (b * h) / m, 0) }
    kit.box(block, '#8dbb55', 1.74, 0.03, D + 0.02, 0, -0.006, 0); kit.box(block, '#7a5a42', 1.7, 0.05, D, 0, -0.056, 0); kit.box(block, '#5b535c', 1.7, 1.25, 0.05, 0, -1.3, -D / 2 + 0.02)
    slab(-0.85, 0.34, -0.32, -0.05, 1); slab(-0.85, -0.7, -1.22, -0.32, 2); slab(-0.7, 0.34, -0.78, -0.68, 3); slab(0.2, 0.34, -0.68, -0.32, 4); slab(0.68, 0.85, -1.22, -0.05, 5); slab(-0.85, 0.85, -1.32, -1.22, 6)
    for (let i = 0; i < 26; i++) { const x = -0.8 + 1.1 * dice(i, 4), low = i % 2; kit.box(block, kit.lit(i % 3 ? '#e9f1f6' : '#c3d3de'), 0.02 + 0.03 * dice(i, 5), 0.01, 0.01, x, low ? -0.735 : -0.28 + 0.18 * dice(i, 6), D / 2 - 0.004).rotation.z = 0.6 * (dice(i, 7) - 0.5) }
    for (const [x, y] of [[-0.5, -0.38], [0.05, -0.38], [-0.62, -0.86], [0.1, -0.86], [0.64, -0.42], [0.64, -0.95]]) { kit.ball(block, kit.lit('#ffcf70'), 0.022, x, y, 0.05); kit.halo(block, '#ffb04a', 0.55, x, y, 0.1, { strength: 0.5, always: true }) }
    kit.box(block, '#e2c25a', 0.34, 0.05, 0.2, -0.5, -1.22, -0.05); kit.box(block, '#7a5236', 0.22, 0.09, 0.09, -0.12, -1.22, -0.13); kit.box(block, '#e2c25a', 0.2, 0.03, 0.07, -0.12, -1.14, -0.13); for (const y of [-1.12, -1.02]) kit.rod(block, '#7a5236', [-0.7, y, 0.18], [-0.38, y, 0.18], 0.011); for (const x of [-0.69, -0.38]) kit.rod(block, '#7a5236', [x, -1.22, 0.18], [x, -0.99, 0.18], 0.013)
    // A frame and a wheel over the shaft, which is what you see of it on other days.
    kit.box(block, '#1c1a20', 0.3, 0.012, 0.3, SX + 0.01, 0.022, 0); for (const x of [-0.19, 0.21]) { for (const z of [-0.15, 0.15]) kit.rod(block, '#8a6a4c', [SX + x, 0.02, z], [SX + x * 0.9, 0.64, 0], 0.016) } kit.rod(block, '#8a6a4c', [SX - 0.22, 0.64, 0], [SX + 0.24, 0.64, 0], 0.02)
    const wheel = kit.live(block, SX, 0.56, 0); kit.ring(wheel, '#5a4a40', 0.07, 0.012).rotation.y = 0; for (let i = 0; i < 3; i++) kit.box(wheel, '#5a4a40', 0.13, 0.012, 0.012, 0, -0.006, 0).rotation.z = (i * Math.PI) / 3
    const rope = kit.live(g), harness = kit.live(g); kit.rod(rope, '#d8c79c', [0, 0, 0], [0, -1, 0], 0.008); for (const x of [-0.07, 0.07]) { kit.rod(harness, '#6b4a30', [x, 0.12, 0.074], [0, 0.42, 0], 0.007); kit.rod(harness, '#6b4a30', [x, 0.12, -0.074], [0, 0.42, 0], 0.007); const b = kit.ring(harness, '#6b4a30', 0.082, 0.011, x, 0.2, 0); b.rotation.y = Math.PI / 2 }
    const A = horse(kit, g, '#b5763f', '#ead9ac'), B = horse(kit, g, '#d3cbbd', '#5a5250'), lad = doll(kit, g, '#6d5a48', { hat: '#4a4038', trousers: '#4a4650' }), lass = doll(kit, g, '#c9503f', { skirt: '#4a6a9a', scarf: '#f4ecd9' }), pull = [-1, 1].map((k) => limb(kit, lass, '#c9503f', k)), lead = limb(kit, lad, '#6d5a48', 1); for (const d of [lad, lass]) d.scale.setScalar(0.6)
    const miner = doll(kit, block, '#54606e', { hat: '#3f3a40' }), pick = limb(kit, miner, '#54606e', 1); miner.scale.setScalar(0.55); miner.position.set(-0.36, -0.68, 0.02); miner.rotation.y = -Math.PI / 2; kit.rod(pick, '#8a6a4c', [0.02, -0.18, -0.08], [0.02, -0.18, 0.2], 0.012); kit.rod(pick, '#c9d0d6', [0.02, -0.27, 0.19], [0.02, -0.09, 0.19], 0.014)
    const goA = way([[-0.5, 0.36], [0, 0.66], [0.75, 0.6], [1.0, 0.15], [0.4, -0.14], [-0.5, -0.12], [-1.0, 0.15], [-0.8, 0.6], [0, 0.78], [0.85, 0.6], [0.95, 0.1], [0.2, -0.1], [-0.6, 0.0], [-0.85, 0.25], [-0.5, 0.36]]), goB = way([[0.12, 0.36], [-0.2, 0.52], [-0.9, 0.4], [-0.85, -0.05], [0.1, -0.2], [0.98, -0.02], [0.9, 0.6], [0.1, 0.8], [-0.85, 0.62], [-1.0, 0.1], [-0.4, -0.2], [0.5, -0.2], [1.0, -0.35], [0.98, -0.85], [0.5, -1.18], [0.1, -1.2]])
    act('silver', g, {
      seconds: 14,
      cues: [[0.9, () => { sound.note(29, { voice: 'organ', dur: 1.6, vol: 0.16 }); sound.hiss({ from: 180, to: 420, dur: 1.5, vol: 0.13 }) }], ...[2.7, 3.2, 3.7].map((q): Cue => [q, () => sound.note(88, { voice: 'glass', dur: 0.3, vol: 0.05 })]), ...Array.from({ length: 9 }, (_, i): Cue => [4.4 + i * 0.3, () => sound.note(43 + i, { voice: 'wood', dur: 0.06, vol: 0.1 })]), [7.4, () => sound.glide(700, 1100, { dur: 0.35, vol: 0.05, type: 'triangle' })], [7.8, () => sound.hiss({ from: 420, to: 160, dur: 1, vol: 0.1 })], ...Array.from({ length: 26 }, (_, i): Cue => [8.7 + i * 0.16 + (i % 3 ? 0.02 : 0), () => sound.note(i % 3 ? 45 : 50, { voice: 'wood', dur: 0.04, vol: 0.09 })]), [9, () => sound.tune('67:.5 71:.5 74:.5 79:1 74:.5 79:1.5', { bpm: 210, voice: 'wood', vol: 0.09 })]],
      play(t) {
        // The block comes up. Down in the stable somebody is fetched, strapped in, and pulled up into the summer.
        const y = UP * hold(t, 0.9, 2.3, 7.7, 8.7), floor = y + 0.022, wind = ramp(t, 4.3, 7)
        block.position.y = y; const deep = floor - 1.24
        if (t < 8.5) { A.position.set(-0.5, floor, 0.36); A.rotation.y = lerp(2.5, 0, hold(t, 5.6, 6.2, 13.6, 14)); A.trot(0, 0); A.nod(lerp(-1, 0.5, hold(t, 5.4, 6, 20, 21))) } else { const k = part(t, 8.6, 13.4), e = k * (1.25 - 0.25 * k); goA(A, e, 0.022); A.trot(hold(t, 8.6, 8.9, 12.8, 13.4), t); A.nod(lerp(-1, 0.3, 1 - ramp(t, 13.3, 13.9))); if (t > 13.2) A.rotation.y = lerp(A.rotation.y, 2.5, ramp(t, 13.2, 13.9)) }
        B.visible = t > 0.8 && t < 13.3
        if (t < 4.2) { const k = ramp(t, 2.8, 4); B.position.set(lerp(-0.42, SX, k), deep, 0.38); B.rotation.y = 0; B.trot(0.4 * hold(t, 2.8, 3, 3.8, 4), t); B.hang(0, 0); B.nod(lerp(-0.6, 0.2, ramp(t, 2.2, 2.7))); if (t < 2.8) B.trot(0, 0) }
        else if (t < 8.5) { const o = ramp(t, 7.0, 7.35); B.position.set(lerp(SX, 0.12, o), lerp(deep, floor + 0.12, wind) - 0.12 * ramp(t, 7.05, 7.4), lerp(0.38, 0.36, o)); B.rotation.set(0, lerp(0, Math.PI, ramp(t, 6.6, 7.2)) + 0.12 * Math.sin(t * 2.4) * hold(t, 4.4, 4.8, 6.4, 6.8), 0.06 * Math.sin(t * 3) * hold(t, 4.4, 4.8, 6.6, 7)); B.trot(0, 0); B.hang(hold(t, 4.3, 4.6, 7, 7.3), t); B.nod(0.9 * ramp(t, 5.6, 6.8) + 0.5 * Math.sin(t * 16) * hold(t, 7.4, 7.6, 8, 8.2)) }
        else { const k = part(t, 8.5, 13.3); goB(B, k * (0.85 + 0.15 * k), 0.022); B.rotation.z = 0; B.trot(ramp(t, 8.5, 8.8), t + 0.1); B.nod(0.3) }
        rope.visible = harness.visible = t > 4.15 && t < 7.3; harness.position.copy(B.position); harness.rotation.copy(B.rotation); const top = y + 0.56; rope.position.set(SX + 0.0, top, SZ); { const hx = B.position.x, hy = B.position.y + 0.42; rope.scale.y = Math.max(0.01, Math.hypot(top - hy, hx - SX)); rope.rotation.z = Math.atan2(hx - SX, top - hy) } wheel.rotation.z = -wind * 16
        lad.visible = t > 0.8 && t < 8.6; lad.position.set(lerp(-0.02, 0.18, ramp(t, 2.9, 3.9)), deep, 0.47); face(lad, lerp(-1, 1, ramp(t, 2.6, 2.9)), 0.35); lead.rotation.x = -1.3 * hold(t, 2.6, 2.9, 4.1, 4.4) - 2.6 * hold(t, 5, 5.3, 6.6, 7)
        lass.position.set(0.79, floor, 0.4); lass.rotation.y = lerp(0, -1.4, hold(t, 3.8, 4.2, 12.8, 13.4)); pull.forEach((a, i) => { a.rotation.x = (-1.4 + 0.6 * Math.sin(t * 9 + i * Math.PI)) * hold(t, 4.2, 4.4, 6.9, 7.1) - 2.7 * hold(t, 9 + i * 0.1, 9.3, 11.8, 12.2) })
        pick.rotation.x = -1.6 + (t < 8.6 ? 0.9 * Math.sin(t * 7) : 0)
      },
      focus: 0.11, look: [0, 1.12, 0.1], walk: [[0, 0, 31]], photo: 6.3,
    })
  }

  // ---------- the Oil Island: a man on fire has an idea ----------
  {
    const s = afloat('oil'), g = kit.live(root, s.x, s.y, s.z), red = '#9b3a2c', roof = '#3f3d44'
    const isle = kit.group(g); kit.disk(isle, '#9a958e', 0.6, 0.07, 0, -0.05, 0, 0.55, 18).scale.z = 0.72; kit.disk(isle, '#86b651', 0.56, 0.05, 0, -0.005, 0, 0.52, 18).scale.z = 0.7; for (let i = 0; i < 12; i++) { const a = i * 0.53 + 0.1; kit.ball(isle, i % 2 ? '#a8a49e' : '#8a8681', 0.04 + 0.03 * dice(i, 1), Math.cos(a) * 0.56, 0.0, Math.sin(a) * 0.4, 0.03) }
    for (const [x, z, h] of [[-0.42, -0.1, 0.44], [-0.3, -0.24, 0.5], [0.42, -0.14, 0.42], [0.12, -0.3, 0.46]]) kit.spruce(isle, x, z, h, 0.03, { color: '#356a48' }); birch(kit, isle, -0.46, 0.08, 0.3, 0.03)
    for (let i = 0; i < 5; i++) kit.box(g, '#a87a4c', 0.075, 0.016, 0.13, 0.5 + i * 0.08, 0.05, 0.1); for (const x of [0.6, 0.82]) kit.rod(g, '#6b4a30', [x, -0.08, 0.16], [x, 0.09, 0.16], 0.012)
    const works = kit.live(g, 0, 0.044, 0), stack = kit.live(g, 0.22, 0.044, -0.13), rest = kit.live(g, 0, 0.044, 0), hut = (p: T.Object3D, x: number, z: number, w: number, d: number, h: number, turn: number) => { const o = kit.group(p, x, 0, z); o.rotation.y = turn; kit.box(o, red, w, h, d); const r = kit.cut(o, roof, [[-d * 0.62, 0], [d * 0.62, 0], [0, d * 0.42]], w + 0.03, 0, h, 0); r.rotation.y = Math.PI / 2; for (const a of [-1, 1]) for (const b of [-1, 1]) kit.box(o, '#f8f4ea', 0.016, h, 0.016, (a * w) / 2, 0, (b * d) / 2); const n = Math.round(w / 0.09); for (let i = 0; i < n; i++) kit.box(o, i === 1 ? '#5b4a3c' : kit.window, 0.036, i === 1 ? h * 0.72 : h * 0.4, 0.01, ((i + 0.5) / n - 0.5) * w * 0.92, i === 1 ? 0 : h * 0.36, d / 2 + 0.002); return o }
    hut(works, 0.02, -0.08, 0.44, 0.15, 0.16, 0); hut(works, -0.12, -0.08, 0.13, 0.17, 0.25, 0); kit.disk(stack, '#a4523c', 0.034, 0.5, 0, 0, 0, 0.024, 10); kit.disk(stack, '#6f3b2c', 0.029, 0.03, 0, 0.48, 0, 0.029, 10)
    hut(rest, -0.3, 0.09, 0.19, 0.11, 0.1, 0.5); const barrel = (p: T.Object3D, x: number, y: number, z: number, c = '#3f6f9a') => { kit.disk(p, c, 0.028, 0.07, x, y, z, 0.028, 10); for (const h of [0.012, 0.05]) kit.disk(p, '#26262c', 0.03, 0.008, x, y + h, z, 0.03, 10) }; for (let i = 0; i < 9; i++) barrel(rest, 0.06 + (i % 5) * 0.066 + (i > 4 ? 0.033 : 0), i > 4 ? 0.07 : 0, 0.13, ['#3f6f9a', '#b5442f', '#4f7a5a'][i % 3])
    // The first factory, on the shore, which is only here for a moment.
    const FX = -0.98, FZ = 0.02, first = kit.live(g, FX, 0.03, FZ); kit.disk(first, '#86b651', 0.27, 0.08, 0, -0.08, 0, 0.25, 16); hut(first, 0, 0, 0.27, 0.15, 0.17, 0.15); kit.disk(first, '#a4523c', 0.026, 0.38, 0.05, 0, -0.1, 0.02, 8); for (let i = 0; i < 3; i++) barrel(first, -0.14 + i * 0.066, 0, 0.14)
    const flames = Array.from({ length: 8 }, (_, i) => { const f = kit.live(g, FX - 0.12 + (i % 4) * 0.08, 0.1 + Math.floor(i / 4) * 0.12, FZ + 0.09 - Math.floor(i / 4) * 0.1); kit.cone(f, kit.lit(i % 2 ? '#ff7a24' : '#ff9a3a'), 0.055, 0.24, 0, 0, 0, 7); kit.cone(f, kit.lit('#ffe08a'), 0.03, 0.14, 0, 0, 0.03, 7); return f })
    const storm = kit.live(g, FX, 0.94, FZ); for (const [x, y, r] of [[0, 0, 0.2], [0.2, -0.03, 0.14], [-0.2, -0.02, 0.15], [0.06, 0.1, 0.13]]) kit.ball(storm, '#5d6478', r, x, y, 0, r * 0.66, r * 0.8); const bolt = kit.live(g, FX, 0, FZ); kit.cut(bolt, kit.lit('#fff6b0'), [[0.07, 0.95], [-0.1, 0.62], [0.0, 0.62], [-0.07, 0.3], [0.17, 0.7], [0.06, 0.7], [0.18, 0.95]], 0.03); kit.halo(bolt, '#fff2b0', 1.5, 0, 0.45, 0.1, { strength: 0.8, always: true })
    const man = doll(kit, g, '#33475e', { hat: '#26242c', trousers: '#4a4650' }), arms = [-1, 1].map((k) => limb(kit, man, '#33475e', k)); man.scale.setScalar(0.56); const coat = [0, 1, 2, 3, 4].map((i) => { const f = kit.live(man, [-0.1, 0.1, 0, -0.08, 0.09][i], [0.16, 0.18, 0.5, 0.3, 0.32][i], [0.05, 0.05, -0.08, -0.04, -0.04][i]); kit.cone(f, kit.lit(i % 2 ? '#ff8a2c' : '#ffc04a'), 0.06, 0.24, 0, 0, 0, 6); return f }), idea = kit.live(g); kit.ball(idea, kit.lit('#ffe48a'), 0.05, 0, 0.03, 0, 0.055); kit.box(idea, '#9aa0a6', 0.035, 0.035, 0.035, 0, -0.045, 0); kit.halo(idea, '#ffd870', 0.6, 0, 0.02, 0, { strength: 0.7, always: true })
    const lamp = kit.live(arms[1], 0.02, -0.21, 0.02); kit.disk(lamp, '#c9973a', 0.05, 0.03, 0, -0.1, 0); kit.disk(lamp, kit.lit('#ffe9a8'), 0.035, 0.09, 0, -0.07, 0, 0.028, 10); kit.disk(lamp, '#c9973a', 0.04, 0.015, 0, 0.02, 0); const shine = kit.halo(lamp, '#ffca68', 0.9, 0, -0.03, 0, { strength: 0.75, always: true })
    const puffs = Array.from({ length: 6 }, () => { const o = kit.live(g); kit.ball(o, '#8f8f96', 0.06); return o }), boat = kit.live(g), hull = kit.boat(boat, 0, 0, { len: 0.42, color: '#f4efe2', cabin: '#ffffff' }); hull.name = 'hull'; kit.box(boat, '#b5442f', 0.36, 0.012, 0.146, -0.02, 0.028, 0); const load = kit.live(boat); for (const x of [0.03, 0.09]) for (const z of [-0.032, 0.032]) barrel(load, x, 0.045, z, '#3f6f9a')
    const JX = 0.72, SPL = V(-0.62, 0, 0.36)
    act('oil', g, {
      seconds: 14,
      cues: [[1.1, () => sound.hiss({ from: 120, to: 260, dur: 1.2, vol: 0.12 })], [2.3, () => { sound.hiss({ from: 5200, to: 700, dur: 0.35, vol: 0.2 }); sound.note(26, { voice: 'wood', dur: 1.2, vol: 0.3, delay: 0.12 }) }], [2.5, () => sound.hiss({ from: 900, to: 1500, dur: 2.4, vol: 0.05 })], ...[2.9, 3.05, 3.2].map((q): Cue => [q, () => sound.note(62, { voice: 'wood', dur: 0.05, vol: 0.1 })]), [3.75, () => { sound.hiss({ from: 2600, to: 300, dur: 0.8, vol: 0.2 }); sparks.burst(V(s.x + SPL.x, s.y + 0.04, s.z + SPL.z), { n: 34, colors: ['#d9f0f4', '#8cc6d4', '#ffffff'], up: 1.5, speed: 0.7 }) }], [6.5, () => sound.tune('72:.25 79:1', { bpm: 180, voice: 'glass', vol: 0.12 })], ...[7.2, 7.65, 8.0].map((q, i): Cue => [q, () => sound.note(48 + i * 4, { voice: 'wood', dur: 0.12, vol: 0.18 })]), [9, () => sound.note(50, { voice: 'brass', dur: 0.5, vol: 0.08 })], [9.4, () => sound.tune('60:.5 64:.5 67:.5 72:1 67:.5 72:1.5', { bpm: 180, voice: 'glass', vol: 0.1 })]],
      play(t) {
        // Lightning, a coat on fire, a splash. And from the water he sees the one place where this can happen again without bothering anybody.
        const gone = hold(t, 0.35, 0.8, 7.1, 7.5), old = hold(t, 0.4, 0.9, 5.3, 6)
        works.scale.set(1, Math.max(0.01, t > 5 ? pop(part(t, 7.1, 7.6)) : 1 - gone), 1); works.visible = works.scale.y > 0.02; const c = t > 5 ? pop(part(t, 7.55, 8)) : 1 - gone; stack.scale.set(1, Math.max(0.01, c), 1); stack.visible = c > 0.02; const e = t > 5 ? pop(part(t, 7.9, 8.4)) : 1 - gone; rest.scale.set(1, Math.max(0.01, e), 1); rest.visible = e > 0.02
        first.visible = old > 0.01; first.scale.set(1, Math.max(0.01, old), 1); const cl = hold(t, 0.9, 1.7, 3.2, 4.2); show(storm, cl); storm.position.x = FX - 0.7 * (1 - ramp(t, 0.9, 1.9)) - 0.6 * ramp(t, 3, 4.2); bolt.visible = (t > 2.3 && t < 2.42) || (t > 2.5 && t < 2.62)
        flames.forEach((f, i) => { const k = hold(t, 2.4 + i * 0.06, 2.8 + i * 0.06, 5, 5.8); f.visible = k > 0.01; f.scale.set(k || 0.01, Math.max(0.01, k * (0.8 + 0.35 * Math.sin(t * 17 + i * 2))), k || 0.01) })
        // He runs, he jumps, he swims, he thinks.
        const ember = t > 2.6 && t < 3.75; coat.forEach((f, i) => { f.visible = ember; f.scale.setScalar(0.8 + 0.35 * Math.sin(t * 21 + i * 2)) }); man.visible = t < 0.4 || t > 2.6; man.rotation.set(0, 0, 0)
        const run = part(t, 2.6, 3.3), jump = part(t, 3.3, 3.75), swim = ramp(t, 4.1, 5.9), climb = ramp(t, 5.9, 6.3), stroll = ramp(t, 8.6, 9.6)
        if (t < 0.4 || t > 9.6) { man.position.set(JX, 0.066, 0.1); man.rotation.y = 0.2 } else if (t < 3.3) { man.position.set(lerp(FX + 0.1, FX + 0.22, run), 0.05 + 0.03 * Math.abs(Math.sin(t * 16)), lerp(FZ + 0.16, FZ + 0.22, run)); face(man, 1, 0.7) } else if (t < 3.75) { man.position.set(lerp(FX + 0.22, SPL.x, jump), 0.05 + 0.3 * hop(jump, 0, 1) - 0.1 * jump, lerp(FZ + 0.22, SPL.z, jump)); face(man, 1, 0.5); man.rotation.x = 1.0 * jump }
        else if (t < 5.9) { man.position.set(lerp(SPL.x, -0.36, swim), -0.17 + 0.012 * Math.sin(t * 6) - 0.08 * hop(t, 3.75, 4.1), lerp(SPL.z, 0.33, swim)); face(man, 1, lerp(1, 0, ramp(t, 4, 4.4))) } else if (t < 8.6) { man.position.set(lerp(-0.36, -0.2, climb), lerp(-0.17, 0.05, climb) + 0.06 * hop(t, 6.5, 6.8), lerp(0.33, 0.22, climb)); face(man, lerp(1, 0.1, climb), lerp(0, 1, climb)); man.rotation.z = 0.12 * Math.sin(t * 30) * hold(t, 6.1, 6.2, 6.4, 6.5) }
        else { man.position.set(lerp(-0.2, JX, stroll), lerp(0.05, 0.066, stroll) + 0.012 * Math.abs(Math.sin(t * 13)), lerp(0.24, 0.1, stroll)); face(man, 1, lerp(1, 0.0, hold(t, 8.6, 8.8, 9.4, 9.7))) }
        const panic = hold(t, 2.6, 2.7, 3.7, 3.8), up = hold(t, 9.7, 10.2, 12.6, 13.4), point = hold(t, 6.5, 6.7, 7.9, 8.3); arms[0].rotation.x = -2.8 * panic - 2.5 * point - 1.4 * hold(t, 4.1, 4.3, 5.6, 5.9) * (1 + 0.4 * Math.sin(t * 7)); arms[1].rotation.x = -2.8 * panic - 1.4 * hold(t, 4.1, 4.3, 5.6, 5.9) * (1 - 0.4 * Math.sin(t * 7)) - 2.6 * up; lamp.visible = t < 0.4 || t > 9.4; lamp.rotation.x = 2.6 * up; shine.visible = up > 0.05; shine.scale.setScalar(0.3 + 1.5 * up)
        show(idea, hold(t, 6.4, 6.6, 7.6, 7.9)); idea.position.set(-0.2, 0.46, 0.22)
        puffs.forEach((o, i) => { const k = part((t - 8.2 + i * 0.55) % 3.3, 0, 3.3), v = hold(t, 8.2 + i * 0.4, 8.6 + i * 0.4, 12.6, 13.4) * hold(k, 0, 0.12, 0.7, 1); show(o, v * (0.6 + 1.1 * k)); o.position.set(0.22 + 0.4 * k * k, 0.58 + 0.6 * k, -0.13) })
        // The lamp oil leaves, and the boat comes home empty.
        const q = ramp(t, 9.2, 13.4), a = q * TAU; boat.position.set(JX + 0.02 - 0.42 * (1 - Math.cos(a)) , 0.012 + 0.006 * Math.sin(t * 2), 0.42 + 0.14 * (1 - Math.cos(a)) + 0.1 * Math.sin(a)); boat.rotation.y = q > 0 && q < 1 ? Math.atan2(-0.14 * Math.sin(a) - 0.1 * Math.cos(a), -0.42 * Math.sin(a)) : -Math.PI / 2; load.visible = t < 0.4 || t > 8.3
      },
      idle(t) { boat.position.y = 0.012 + 0.006 * Math.sin(t * 2) }, focus: 0.08, look: [-0.12, 0.66, 0.1], walk: [[0, 0, 35]], photo: 3.45,
    })
  }

  // ---------- the Asea Stream: the shift is over ----------
  {
    const s = spot('stream'), g = kit.live(root, s.x, s.y, s.z), LONG = 0.74, H = 0.14, WZ = -0.06, bronze = '#7c7042'
    kit.disk(g, '#d3c8b6', 1.36, 0.04, 0, -0.02, 0, 1.34, 40); for (let i = 0; i < 7; i++) kit.box(g, '#c2b5a1', 0.012, 0.004, 1.5, -0.9 + i * 0.3, 0.02, 0.2); for (let i = 0; i < 4; i++) kit.box(g, '#c2b5a1', 2.1, 0.004, 0.012, 0, 0.0204, -0.3 + i * 0.32)
    const works = kit.group(g, -0.45, 0.02, -0.88); office(kit, works, 1.0); kit.box(works, '#1f1b20', 0.17, 0.19, 0.012, 0.1, 0, 0.132); kit.box(works, '#f4ecd9', 0.34, 0.05, 0.02, 0.1, 0.2, 0.135)
    const flats = kit.group(g, 0.72, 0.02, -0.9); kit.block(flats, '#e6b873', 0.62, 0.46, 0.28, 0, 0, { roof: '#8f4f3c', floors: 3 }); kit.box(flats, '#1f1b20', 0.15, 0.18, 0.012, 0.06, 0, 0.142)
    for (const [x, z] of [[-1.16, 0.62], [1.14, 0.68]]) { birch(kit, g, x, z, 0.3, 0.02) } for (const x of [-0.55, 0.55]) kit.lamp(g, x, 0.98, 0.02, 0.42)
    kit.box(g, '#8f6f68', LONG * 2, H, 0.085, 0, 0.02, WZ); kit.box(g, '#a5847b', LONG * 2 + 0.02, 0.014, 0.1, 0, H + 0.008, WZ)
    const LOOK = ['#4f6a8a', '#8a6a48', '#6b7a52', '#a34f3c', '#5a5664', '#3f7a78', '#b08a3c', '#7a4f6a'], SKIRT = [2, 5], TOP = H + 0.022, SIZE = 0.6, at = (i: number) => (-0.86 + i * 0.235) * LONG
    const still = LOOK.map((_, i) => { const c = cyclist(kit, g, bronze, { bronze, skirt: SKIRT.includes(i) ? bronze : '', moving: false }); c.scale.setScalar(SIZE); c.position.set(at(i), TOP, WZ); if (i === 3) { const r = kit.ring(c, '#d8352c', 0.03, 0.012, 0.0, 0.318, 0); r.rotation.x = Math.PI / 2; kit.box(c, '#d8352c', 0.07, 0.022, 0.012, -0.055, 0.305, 0.02).rotation.z = 0.3 } return c })
    const riders = LOOK.map((c, i) => { const o = cyclist(kit, g, c, { cap: ['#5b5148', '#3b4a5c', '#6d4630', '#c9a24a'][i % 4], skirt: SKIRT.includes(i) ? '#c9503f' : '' }); o.scale.setScalar(SIZE); if (i === 3) { const r = kit.ring(o, '#d8352c', 0.03, 0.012, 0.0, 0.318, 0); r.rotation.x = Math.PI / 2 } return o })
    // Along the wall, off its end, and home again the long way round.
    const R = 0.17, legs = [LONG * 2, Math.PI * R, LONG * 2, Math.PI * R], all = legs.reduce((a, b) => a + b, 0)
    const place = (o: T.Object3D, d: number) => { d = ((d % all) + all) % all; let x: number, z = WZ, y = TOP, a = 0; if (d < legs[0]) x = d - LONG; else if ((d -= legs[0]) < legs[1]) { const q = d / R; x = LONG + R * Math.sin(q); z = WZ + R * (1 - Math.cos(q)); a = -q; y = lerp(TOP, 0.022, ramp(d, 0, 0.2)) + 0.03 * hop(d, 0, 0.2) } else if ((d -= legs[1]) < legs[2]) { x = LONG - d; z = WZ + 2 * R; a = -Math.PI; y = 0.022 } else { d -= legs[2]; const q = d / R; x = -LONG - R * Math.sin(q); z = WZ + R * (1 + Math.cos(q)); a = -Math.PI - q; y = lerp(0.022, TOP, ramp(d, legs[3] - 0.24, legs[3] - 0.02)) } o.position.set(x, y, z); o.rotation.y = a }
    const N = 30, coats = ['#5b6b7a', '#7a6a54', '#4a5a4a', '#8a5a48', '#3f4f6a', '#9a8a5c', '#6a4f5a', '#54707a'], crowd = Array.from({ length: N }, (_, i) => { const c = cyclist(kit, g, coats[(i * 5) % 8], { cap: ['#4a4650', '#6b5a48', '#2f3a4a'][i % 3], skirt: i % 6 === 4 ? '#7a8aa0' : '', moving: false }); c.scale.setScalar(SIZE); return c }), lanes = [0, 0.09, 0.18].map((k) => way([[-0.35, -0.82], [-0.35, -0.55], [-0.72 - k * 0.6, -0.4 - k * 0.3], [-1.06 - k, -0.05], [-0.98 - k, 0.42 + k * 0.5], [-0.55, 0.56 + k], [0.2, 0.6 + k], [0.82, 0.5 + k], [1.06 + k, 0.1], [0.98 + k * 0.6, -0.35], [0.78, -0.6], [0.78, -0.84]]))
    const bird = kit.live(g, LONG * 0.93, TOP, WZ); kit.ball(bird, '#3f332e', 0.036, 0, 0.036, 0, 0.03, 0.028); kit.ball(bird, '#ffffff', 0.022, -0.018, 0.038, 0, 0.021, 0.021); kit.ball(bird, '#3f332e', 0.021, -0.026, 0.066, 0); kit.cone(bird, '#26242c', 0.007, 0.03, -0.044, 0.064, 0, 5).rotation.z = Math.PI / 2; const flap = [-1, 1].map((k) => { const w = kit.live(bird, 0, 0.045, k * 0.022); kit.ball(w, '#54443c', 0.026, 0.004, 0, k * 0.022, 0.006, 0.03); return w })
    act('stream', g, {
      seconds: 14,
      cues: [[1, () => { sound.glide(620, 760, { dur: 0.9, vol: 0.06, type: 'sawtooth' }); sound.hiss({ from: 1800, to: 2400, dur: 0.9, vol: 0.06 }) }], ...Array.from({ length: 15 }, (_, i): Cue => [2 + i * 0.6, () => { sound.note(93 + (i % 3) * 2, { voice: 'glass', dur: 0.22, vol: 0.07 }); sound.note(93 + (i % 3) * 2, { voice: 'glass', dur: 0.22, vol: 0.06, delay: 0.11 }) }]), [3.2, () => sound.tune('55:.5 62:.5 67:.5 71:.5 74:1 71:.5 74:.5 79:1.5', { bpm: 190, voice: 'brass', vol: 0.07 })], [11.4, () => sound.note(50, { voice: 'bell', dur: 1.6, vol: 0.14 })]],
      play(t) {
        // The whistle goes, the gate opens, and there they come. The eight on the wall have waited since 1989 to join in.
        crowd.forEach((c, i) => { const k = part(t, 1.5 + i * 0.19, 7.3 + i * 0.19); c.visible = k > 0.02 && k < 0.985; lanes[i % 3](c, k, 0.022); c.rotation.x = 0.05 * Math.sin(t * 7 + i) })
        const alive = t > 3.1 && t < 11.5, d = all * ramp(t, 3.3, 11.2); still.forEach((o) => { o.visible = !alive }); riders.forEach((o, i) => { o.visible = alive; place(o, at(i) + LONG + d); o.pedal(d * 22 + i); o.rotation.x = 0.04 * Math.sin(t * 6 + i) * hold(t, 3.4, 3.8, 10.6, 11.1) })
        const away = hold(t, 3.1, 3.6, 11.1, 11.9); bird.position.set(LONG * 0.93 + 0.1 * away * Math.sin(t * 1.6), TOP + 0.33 * away, WZ + 0.05 * away * Math.cos(t * 2)); flap.forEach((w, i) => { w.rotation.x = (i ? -1 : 1) * 0.8 * Math.sin(t * 30) * away }); if (t > 12) bird.position.y += 0.02 * Math.abs(Math.sin((t - 12) * 6)) * (1 - ramp(t, 13.4, 13.9))
      },
      idle(t) { bird.position.y = TOP + 0.012 * Math.max(0, Math.sin(t * 5)) * (Math.sin(t * 0.8) > 0.3 ? 1 : 0) }, focus: 0.088, look: [0, 0.5, 0.12], walk: [[0, 0, 35]], photo: 6.6,
    })
  }
}
