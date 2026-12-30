import * as T from 'three'
import { dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { defineFinale, type Cue } from '@/engine/party'
import { V, band, beat, blanket, chord, crowd, mould, onLand, pen } from '@/engine/stagecraft'
import { doll, limb } from '../../shared'
import { ground } from '../ground'
import { NAME, along, gent, quiet, stray, turned } from '../stage'

export const title = 'The flower clock is ten minutes late'
const YAW = 45, MID: [number, number] = [-9.8, -9.6]
/** In the order in which they open: petal, middle, how many petals. */
const BEDS = [['#ffd93b', '#e09a1c', 10], ['#5f86ea', '#e8edff', 10], ['#ff8a2e', '#ffd24a', 6], ['#ffffff', '#ffd23f', 9], ['#ee4136', '#5a2350', 5], ['#a070ea', '#ffe27a', 12], ['#f26bb0', '#fff0c0', 8]] as const

export default defineFinale({
  text: 'Linnaeus in Uppsala had a raccoon called Sjupp. He was fond of eggs, almonds, raisins, sugar and cakes, and now and then he fetched them himself, out of the pockets of the students. With the gardener he had fallen out, and screamed whenever he smelled him.',
  source: 'https://en.wikipedia.org/wiki/Sjupp',

  // Day breaks over the garden, and one bed after the other opens at its hour, exactly as Linnaeus has written down. Only the last one stays shut. There is nothing wrong with the watch, nor with the flowers: there is a raccoon in them.
  show(stage) {
    const { kit, root, sound, sparks } = stage, land = ground(), bare = (x: number, z: number) => Math.max(0.12, land.floor(x, z)), floor = (x: number, z: number) => bare(x, z) + 0.1, at = turned(MID, YAW), FACE = (YAW * Math.PI) / 180, on = (u: number, v: number, h = 0) => { const [x, z] = at(u, v); return V(x, floor(x, z) + h, z) }
    const HOURS = [2.3, 3.5, 4.6, 5.7, 6.8, 7.9], DUE = 9.1, SHAKE = 9.8, RUSTLE = 10.9, POP = 11.5, GRAB = 12.5, OPEN = 12.9, SEAT = 15.3, END = 19
    quiet(stage, MID[0], MID[1], 7.5)
    const gravel = blanket(root, new T.MeshStandardMaterial({ color: '#d8c69c', roughness: 0.95 }), bare, { at: [-10.3, -10.1], wide: 11.6, deep: 11.6, over: 0.1, rim: 18.5 })

    // ---------- beds of soil inside a low clipped hedge ----------
    const sheet = onLand(stage, NAME, floor, { at: MID, wide: 9.9, yaw: YAW }), line = pen(sheet.strokes, 0.02), put = (x: number, y: number, z: number) => sheet.put(x, y, z)
    band(root, sheet.strokes, line.starts, new T.MeshStandardMaterial({ color: '#4c8a3c', side: T.DoubleSide }), { half: 0.112, z: 0.006, put }).shown(99); band(root, sheet.strokes, line.starts, new T.MeshStandardMaterial({ color: '#5a3f2e', side: T.DoubleSide }), { half: 0.09, z: 0.013, put }).shown(99)
    const plants = along(sheet.strokes, line.starts, 0.074).map((d, i) => { const s = (i % 2 ? 1 : -1) * 0.043, x = d.x - Math.sin(d.turn) * s, y = d.y + Math.cos(d.turn) * s; return { p: sheet.put(x, y), letter: d.letter, at: d.at, i } }), begins = BEDS.map((_, l) => Math.min(...plants.filter((q) => q.letter === l).map((q) => q.at))), spans = BEDS.map((_, l) => Math.max(...plants.filter((q) => q.letter === l).map((q) => q.at)) - begins[l])
    const counts = BEDS.map((_, l) => plants.filter((q) => q.letter === l).length), petal = new T.SphereGeometry(1, 6, 4), blooms = BEDS.map(([c, m, n], l) => { const b = crowd(root, mould((g) => { for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2, o = kit.mesh(g, petal, k % 2 ? c : new T.MeshStandardMaterial({ color: new T.Color(c).multiplyScalar(0.9) }), Math.cos(a) * 0.062, 0.016 + 0.004 * (k % 2), Math.sin(a) * 0.062); o.scale.set(0.055, 0.012, Math.min(0.036, 0.19 / n)); o.rotation.set(0, -a, 0.22, 'YXZ') } kit.mesh(g, petal, m, 0, 0.018, 0).scale.set(0.032, 0.02, 0.032) }), counts[l]); b.mesh.castShadow = true; return b })
    const buds = crowd(root, mould((g) => { for (const a of [0, 2.1, 4.2]) { const o = kit.mesh(g, petal, a ? '#3f8a3a' : '#5fa548', Math.cos(a) * 0.035, 0.03, Math.sin(a) * 0.035); o.scale.set(0.045, 0.012, 0.02); o.rotation.set(0, -a, 0.6, 'YXZ') } kit.rod(g, '#4c8a3c', [0, 0, 0], [0, 0.085, 0], 0.008); kit.mesh(g, petal, '#7fb95a', 0, 0.095, 0).scale.set(0.017, 0.032, 0.017) }), plants.length)

    // ---------- the orangery, box trees in tubs, and a stand for a sundial ----------
    const house = kit.live(root); house.position.copy(on(2.6, -2.35, -0.04)); house.rotation.y = FACE; kit.box(house, '#f0c568', 2.6, 0.55, 0.5, 0, 0, 0); kit.box(house, '#fbf4e2', 2.68, 0.05, 0.56, 0, 0.53, 0); kit.cut(house, '#5a5560', [[-0.32, 0], [0.32, 0], [0, 0.26]], 2.7, 0, 0.58, 0).rotation.y = Math.PI / 2; for (let i = 0; i < 9; i++) { const x = (i - 4) * 0.275; kit.box(house, '#fbf4e2', 0.17, 0.4, 0.02, x, 0.07, 0.25); kit.box(house, i === 4 ? '#5f7f5a' : kit.window, 0.13, 0.36, 0.02, x, 0.08, 0.256) }
    for (const [u, v] of [[-4.9, -1.45], [-3.3, -1.5], [-1.7, -1.5], [-0.1, -1.5], [4.9, -1.35]]) { const p = on(u, v); kit.box(root, '#c9683f', 0.16, 0.14, 0.16, p.x, p.y - 0.02, p.z); kit.cone(root, '#3f7a3a', 0.12, 0.36, p.x, p.y + 0.11, p.z, 10) }
    const STAND = on(0.2, 1.95), post = kit.group(root, STAND.x, STAND.y - 0.02, STAND.z); kit.disk(post, '#cfc8b8', 0.17, 0.05, 0, 0, 0, 0.15, 12); kit.disk(post, '#dcd5c5', 0.08, 0.34, 0, 0.05, 0, 0.065, 12); kit.disk(post, '#cfc8b8', 0.15, 0.04, 0, 0.38, 0, 0.17, 12)

    // ---------- the professor, his watch, and the students ----------
    const carl = gent(kit, root, '#3f7a52', '#e2b04a', '#2a2a2e'), watch = kit.live(root); { const d = kit.disk(watch, '#e2b04a', 0.062, 0.022, 0, 0, -0.011, 0.062, 18); d.rotation.x = Math.PI / 2; const f = kit.disk(watch, '#fffdf4', 0.05, 0.006, 0, 0, 0.011, 0.05, 18); f.rotation.x = Math.PI / 2; kit.box(watch, '#23262d', 0.007, 0.036, 0.004, 0, 0, 0.018); kit.box(watch, '#23262d', 0.026, 0.007, 0.004, 0.01, 0, 0.018); kit.ring(watch, '#e2b04a', 0.017, 0.005, 0, 0.08, 0) }
    { const b = kit.ball(carl.m, '#f5a3c4', 0.02, -0.07, 0.29, 0.07); b.scale.y *= 1.4 }
    const class_ = [['#a8553c', '#4a3527'], ['#4a68a0', '#c9a25a'], ['#8a6a9c', '#2a2428'], ['#b08a4a', '#7a4a30']].map(([coat, hair]) => { const g = doll(kit, root, coat, { hair, trousers: '#e6dcc4' }), arms = [-1, 1].map((s) => limb(kit, g, coat, s)); kit.box(arms[0], '#f7f0dc', 0.11, 0.015, 0.13, -0.02, -0.2, 0.03); g.scale.setScalar(0.98); return { g, arms } })
    const sjupp = kit.live(root), GREY = '#8b8780', DARK = '#2c2a2e', body = kit.live(sjupp); kit.ball(body, GREY, 0.085, 0, 0.1, 0, 0.08, 0.13); kit.ball(body, '#a8a39a', 0.06, 0, 0.08, 0.03, 0.055, 0.09); const head = kit.live(body, 0, 0.17, 0.13); kit.ball(head, GREY, 0.075, 0, 0, 0, 0.066, 0.065); kit.ball(head, '#f4f0e6', 0.05, 0, -0.018, 0.035, 0.034, 0.045); kit.ball(head, DARK, 0.017, 0, -0.008, 0.082)
    for (const s of [-1, 1]) { kit.ball(head, DARK, 0.03, s * 0.033, 0.012, 0.048, 0.02, 0.018).rotation.z = s * -0.4; kit.ball(head, '#ffffff', 0.009, s * 0.03, 0.016, 0.066); kit.ball(head, '#f4f0e6', 0.026, s * 0.038, 0.036, 0.036, 0.009, 0.014).rotation.z = s * -0.3; kit.ball(head, GREY, 0.024, s * 0.05, 0.06, 0, 0.028, 0.012) } const tail = kit.live(body, 0, 0.12, -0.11); for (let i = 0; i < 6; i++) kit.ball(tail, i % 2 ? DARK : '#a8a39a', 0.045 - 0.003 * Math.abs(i - 2), 0, 0.02 * i, -0.02 - 0.043 * i, 0.04, 0.034); const paws = [-1, 1].flatMap((s) => [0.08, -0.07].map((z) => { const p = kit.live(body, s * 0.05, 0.06, z); kit.rod(p, DARK, [0, 0, 0], [0, -0.055, 0.01], 0.019); return p }))

    const beds = HOURS.map((_, l) => { const xs = sheet.strokes.filter((s) => s.letter === l).flatMap((s) => [0, 0.25, 0.5, 0.75, 1].map((k) => s.at(k).x)); return ((Math.min(...xs) + Math.max(...xs)) / 2) * sheet.size }), LAST = 4.15, stops: [number, number][] = [[0, beds[0] - 0.75], ...HOURS.map((h, l): [number, number] => [h - 0.05, beds[l] - 0.1]), [DUE - 0.1, LAST + 0.85]]
    /** He strolls from bed to bed, and stands still for a moment at each. */
    const stroll = (t: number) => { const i = Math.max(0, stops.findLastIndex(([a]) => a <= t)), a = stops[i], b = stops[i + 1]; return b ? lerp(a[1], b[1], ramp(t, a[0] + (i ? 0.35 : 1.1), b[0])) : a[1] }
    const A = sheet.strokes.filter((s) => s.letter === 6), DEN = sheet.put(A[1].at(0.5).x, A[1].at(0.5).y - 0.02), WAIT = 1.22, p = V(), w = V(), q = new T.Quaternion(), e = new T.Euler(), size = V()
    const opens = plants.map(({ letter, at, i }) => (letter < 6 ? HOURS[letter] + ((at - begins[letter]) / spans[letter]) * 0.75 : OPEN + 1.1 * Math.min(1, plants[i].p.distanceTo(DEN) / 1.4)) + 0.08 * dice(i))
    // Out of the flowers, up to the hand, off along the beds past everybody, and onto the stand.
    const RUN = new T.CatmullRomCurve3([on(LAST + 0.35, 1), on(LAST - 0.5, 1.6), on(2.5, 1.85), on(1.4, 1.95), on(0.7, 1.95)]), LEAP = SEAT - 0.35, hand = V()
    const clock = (t: number) => (t > SEAT + 0.6 ? Math.floor((t - SEAT - 0.6) / 0.42) : -1)
    return {
      seconds: END,
      cues: [
        ...beat(0.2, 0.55, 5, (i) => sound.tune(i % 2 ? '96:.2 99:.2 96:.3' : '101:.2 98:.4', { bpm: 230, voice: 'glass', vol: 0.03 })), ...beat(0.3, 0.42, 21, (i) => sound.note(i % 2 ? 79 : 84, { voice: 'wood', dur: 0.03, vol: 0.05 })),
        // The hour strikes, once more for every bed, and each bed has its own chord.
        ...HOURS.flatMap((h, l): Cue[] => [[h, () => { for (let k = 0; k <= Math.min(l, 3); k++) sound.note(72 + [0, 2, 4, 5, 7, 9][l], { delay: k * 0.17, dur: 0.9, vol: 0.09 }) }], [h + 0.05, () => sound.tune(['67:.3 71:.3 74:.3 79:.8', '69:.3 72:.3 76:.3 81:.8', '71:.3 74:.3 79:.3 83:.8', '72:.3 76:.3 79:.3 84:.8', '74:.3 77:.3 81:.3 86:.8', '76:.3 79:.3 83:.3 88:.8'][l], { bpm: 220, voice: 'glass', vol: 0.06 })], chord(sound, h, [[43, 59], [45, 60], [47, 62], [48, 64], [50, 65], [52, 67]][l], { dur: 1.1, vol: 0.05 })]),
        ...[0, 1, 2].map((k): Cue => [DUE + k * 0.17, () => sound.note(83, { dur: 0.9, vol: 0.09 })]), ...beat(SHAKE, 0.09, 6, (i) => sound.note(i % 2 ? 91 : 88, { voice: 'wood', dur: 0.03, vol: 0.09 })), ...beat(RUSTLE, 0.12, 5, () => sound.hiss({ from: 2600, to: 1500, dur: 0.09, vol: 0.08 })), [POP, () => { sound.glide(260, 760, { dur: 0.18, vol: 0.08 }); sparks.burst(DEN.clone().setY(DEN.y + 0.15), { n: 18, colors: ['#5fa548', '#7fb95a', '#5a3f2e'], up: 1.6, size: 0.035 }) }],
        [GRAB, () => sound.tune('88:.3 91:.3', { bpm: 260, voice: 'wood', vol: 0.12 })], ...beat(GRAB + 0.4, 0.1, 25, (i) => sound.note([60, 64, 67, 64][i % 4] + (i > 12 ? 2 : 0), { voice: 'wood', dur: 0.05, vol: 0.09 })), [OPEN, () => sound.tune('77:.3 81:.3 84:.3 89:1', { bpm: 220, voice: 'glass', vol: 0.08 })], chord(sound, OPEN, [43, 59, 65, 71], { dur: 1.8, vol: 0.05 }),
        // From now on the garden keeps time.
        [SEAT, () => sound.note(60, { voice: 'wood', dur: 0.1, vol: 0.15 })], ...beat(SEAT + 0.6, 0.42, 7, (i) => { sound.note(i % 2 ? 79 : 84, { voice: 'wood', dur: 0.04, vol: 0.12 }); sound.note([67, 69, 71, 72, 74, 76, 79][i], { voice: 'glass', dur: 0.6, vol: 0.1 }) }), chord(sound, SEAT + 2.7, [48, 55, 60, 64, 67, 72], { dur: 1.7 }),
      ],
      shots: [
        { at: 0, turn: 32, pitch: 13, near: 0.06, target: on(beds[0] - 0.45, 1.1, 0.35).toArray() }, { at: HOURS[0] - 0.4, turn: 34, pitch: 17, near: 0.075, target: on(beds[0], 0.7, 0.3).toArray() }, { at: HOURS[1] + 0.6, turn: 36, pitch: 27, near: 0.16, target: on(beds[1] - 0.4, 0.3, 0.2).toArray() }, { at: HOURS[3], turn: 38, pitch: 36, near: 0.26, target: on(beds[2] + 0.4, 0.3, 0.1).toArray() }, { at: HOURS[5] + 0.3, turn: 39, pitch: 45, near: 0.36, target: on(0.2, 0.3, 0).toArray() },
        { at: DUE + 0.3, turn: 34, pitch: 18, near: 0.07, target: on(LAST + 0.15, 0.6, 0.26).toArray() }, { at: GRAB - 0.1, turn: 34, pitch: 18, near: 0.066, target: on(LAST + 0.2, 0.6, 0.24).toArray() }, { at: GRAB + 1.1, turn: 36, pitch: 24, near: 0.12, target: on(3.1, 0.6, 0.2).toArray() }, { at: SEAT - 0.25, turn: 37, pitch: 20, near: 0.07, target: on(0.25, 1.6, 0.35).toArray() }, { at: SEAT + 0.75, turn: 37, pitch: 20, near: 0.07, target: on(0.25, 1.6, 0.35).toArray() }, { at: SEAT + 2, turn: 39, pitch: 46, near: 0.36, target: on(0, 0.35, 0).toArray() }, { at: END, turn: 39, pitch: 45, near: 0.35, target: on(0, 0.35, 0).toArray() },
      ],
      // From just before sunrise to a bright morning.
      light: (t) => { const day = ramp(t, 1, 6.5); return { night: 0.5 * hold(t, 0, 0.8, 1.2, 4.4), sky: day < 0.5 ? ['#5b6fb5', '#ffb27a'] : ['#79b4ea', '#f6efd8'], sun: day < 0.5 ? '#ffb070' : '#fff2cf', much: day < 0.5 ? 0.95 * hold(t, 0, 0.8, 2.6, 3.75) : 0.9 * hold(t, 3.75, 5.2, END - 0.8, END) } },
      play(t) {
        gravel.spread(ramp(t, 0, 0.7)); const tick = clock(t), beatAt = SEAT + 0.6 + tick * 0.42, stir = hold(t, RUSTLE, RUSTLE + 0.1, POP + 0.3, POP + 0.5)
        const nth = [0, 0, 0, 0, 0, 0, 0]
        plants.forEach(({ p: home, letter, i }) => {
          const k = pop(part(t, opens[i], opens[i] + 0.45)), near = letter === 6 ? Math.max(0, 1 - home.distanceTo(DEN) / 0.6) : 0, shake = stir * near * 0.6 * Math.sin(t * 34 + i), nod = tick >= 0 && (tick % 7 === letter || tick > 6) ? hop(t, beatAt, beatAt + 0.4) : 0
          // They turn a little towards the light, all of them together.
          q.setFromEuler(e.set(0.32 + shake + 0.1 * Math.sin(t * 1.6 + home.x), FACE + 0.25 * stray(i, 1), 0.08 * Math.sin(t * 1.9 + home.z) + shake)); p.copy(home).setY(home.y + 0.075 + 0.02 * dice(i, 2) + 0.05 * nod); size.set(k, 0.4 + 0.6 * k, k).multiplyScalar(k > 0.01 ? (1 + 0.18 * nod) * (0.92 + 0.2 * dice(i, 3)) : 0.001); blooms[letter].put(nth[letter]++, p, q, size)
          buds.put(i, p.copy(home).setY(home.y - 0.005), q.setFromEuler(e.set(shake * 0.7, i * 2.4, shake * 0.7)), 1)
        }); blooms.forEach((b) => b.send()); buds.send()

        const x = stroll(t), going = Math.min(1, Math.abs(stroll(t + 0.05) - x) * 30), step = (k: number) => 0.035 * Math.abs(Math.sin(t * 10 + k)) * going, shaking = hold(t, SHAKE, SHAKE + 0.1, SHAKE + 0.5, SHAKE + 0.6), ear = hold(t, SHAKE + 0.6, SHAKE + 0.8, RUSTLE, RUSTLE + 0.15), look = hold(t, RUSTLE + 0.05, RUSTLE + 0.3, POP, POP + 0.12), gone = ramp(t, GRAB, GRAB + 0.25), shrug = ramp(t, GRAB + 0.5, GRAB + 0.8), point = Math.max(...HOURS.map((h) => hold(t, h - 0.25, h, h + 0.25, h + 0.5)), hold(t, DUE - 0.2, DUE, SHAKE - 0.15, SHAKE))
        const side = t > DUE - 0.3 ? -2.3 : 2.5, c = carl.m; c.position.copy(on(x, WAIT)); c.position.y += step(0) + 0.1 * hop(t, POP, POP + 0.3); c.rotation.set(0.45 * look, FACE + (going > 0.3 ? 1.4 : lerp(0.35, side, Math.max(point, shaking, look, ramp(t, DUE - 0.15, DUE)) * (1 - ramp(t, GRAB + 0.3, GRAB + 0.8)))), 0, 'YXZ')
        carl.arms[1].rotation.x = -1.35 - 0.35 * Math.sin(t * 46) * shaking - 0.6 * ear - 0.7 * shrug; carl.arms[1].rotation.z = 0.5 * shrug; carl.arms[0].rotation.x = -2 * point * (1 - shrug) - 1.6 * shrug - 0.2; carl.arms[0].rotation.z = -0.5 * shrug
        c.updateMatrix(); hand.set(0.105, -0.2, 0.03).applyEuler(carl.arms[1].rotation).add(V(0.085, 0.325, 0)).applyMatrix4(c.matrix)
        class_.forEach(({ g, arms }, i) => { const back = stroll(t - 0.16 * (i + 1)), u = Math.min(back, LAST - 0.55) - 0.42 * (i + 1) - 0.05, lean = hold(t, RUSTLE + 0.1, RUSTLE + 0.4, POP, POP + 0.1), jump = GRAB + 0.85 + 0.2 * i; g.position.copy(on(u, WAIT + 0.18 + 0.13 * (i % 2))); g.position.y += step(i + 1) + 0.17 * hop(t, jump, jump + 0.35); g.rotation.set(0.3 * lean, FACE + (going > 0.3 ? 1.5 : 2.6), 0, 'YXZ'); arms[0].rotation.x = -1.2; arms[1].rotation.x = -1.2 + 0.25 * Math.sin(t * 15 + i) * (1 - going) * (t < DUE ? 1 : 0) - 1.5 * hold(t, jump, jump + 0.1, jump + 0.3, jump + 0.5) })

        // The reason.
        const up = pop(part(t, POP, POP + 0.3)), jump = part(t, GRAB - 0.35, GRAB), run = part(t, GRAB + 0.3, LEAP), hopOn = part(t, LEAP, SEAT), top = V(STAND.x, STAND.y + 0.4, STAND.z); sjupp.visible = t > POP - 0.05; let turn = FACE - 0.25, tip = 0
        if (jump <= 0) p.copy(DEN).setY(DEN.y - 0.16 + 0.2 * up); else if (t < GRAB + 0.3) { const d = part(t, GRAB, GRAB + 0.3); p.lerpVectors(DEN.clone().setY(DEN.y + 0.04), hand.clone().addScaledVector(V(-Math.sin(FACE), 0, -Math.cos(FACE)), -0.05).addScaledVector(V(Math.cos(FACE), 0, -Math.sin(FACE)), -0.24).setY(hand.y - 0.2), jump); p.y += 0.12 * hop(jump, 0, 1); if (d > 0) p.lerp(RUN.getPoint(0), d); turn = jump < 1 ? lerp(FACE - 0.25, FACE + 1.2, jump) : lerp(FACE + 1.2, FACE - 1, d); tip = -0.5 * jump * (1 - d) } else if (run < 1) { RUN.getPoint(run, p); RUN.getTangent(run, w); p.y = floor(p.x, p.z) + 0.05 * Math.abs(Math.sin(t * 13)); turn = Math.atan2(w.x, w.z); tip = 0.14 * Math.sin(t * 26) } else { p.lerpVectors(RUN.getPoint(1), top, hopOn); p.y += 0.3 * hop(hopOn, 0, 1); RUN.getTangent(1, w); turn = lerp(Math.atan2(w.x, w.z), FACE, hopOn); tip = -0.75 * hopOn }
        sjupp.position.copy(p); sjupp.rotation.y = turn; sjupp.scale.setScalar(1.25); body.rotation.x = tip; body.position.y = tip < -0.3 ? 0.05 * Math.abs(tip) : 0; head.rotation.set(-tip * 0.9 + 0.1 * Math.sin(t * 5), 0.35 * Math.sin(t * 6) * hold(t, POP + 0.2, POP + 0.3, GRAB - 0.5, GRAB - 0.35), 0); tail.rotation.x = 0.4 + 0.3 * Math.sin(t * 7); paws.forEach((f, i) => (f.rotation.x = run > 0 && run < 1 ? 0.9 * Math.sin(t * 26 + (i % 3 ? Math.PI : 0)) : hopOn >= 1 && i % 2 === 0 ? -1.1 : 0))
        // The watch changes hands.
        if (gone < 0.5) { watch.position.copy(hand).add(V(0, 0.05, 0)); watch.rotation.set(-0.2, c.rotation.y - side * 0.85 * ramp(t, SHAKE, SHAKE + 0.1), 0, 'YXZ') } else { sjupp.updateMatrix(); watch.position.copy(V(0, hopOn >= 1 ? 0.15 : 0.12, hopOn >= 1 ? 0.17 : 0.25).applyMatrix4(sjupp.matrix)); watch.rotation.set(-0.15, turn, hopOn >= 1 ? 0.35 * Math.sin((t - SEAT) * Math.PI / 0.42) : 0, 'YXZ') } watch.scale.setScalar(gone < 0.5 ? 1.15 : 1.5)
      },
    }
  },
})
