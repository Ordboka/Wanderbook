import * as T from 'three'
import { dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { ink } from '@/engine/landscape'
import { defineFinale } from '@/engine/party'
import { V, away as hide, beat, chord, crowd, follow, mould, onLand, pace, pen } from '@/engine/stagecraft'
import { doll, limb } from '../../shared'
import { ground } from '../ground'
import { NAME, along, county, gent, quiet, stray } from '../stage'

export const title = 'There is a hole in the seed bag'
const MID: [number, number] = [-6.5, 1.5], WIDE = 10.8
/** One kind for every letter: petal, middle, how many petals. */
const BEDS = [['#ffd93b', '#e09a1c', 10], ['#5f86ea', '#e8edff', 10], ['#ff8a2e', '#ffd24a', 6], ['#ffffff', '#ffd23f', 9], ['#ee4136', '#5a2350', 5], ['#a070ea', '#ffe27a', 12], ['#f26bb0', '#fff0c0', 8]] as const

export default defineFinale({
  text: 'Linnaeus in Uppsala had a raccoon called Sjupp. He was fond of eggs, almonds, raisins, sugar and cakes, and now and then he fetched them himself, out of the pockets of the students. With the gardener he had fallen out, and screamed whenever he smelled him.',
  source: 'https://en.wikipedia.org/wiki/Sjupp',

  // On an excursion a raccoon takes the bag with the seeds, and there is a hole in it. So wherever he runs, something comes up: over the river, past the royal mounds and through the woods in the west, where he writes the name backwards. Linnaeus and his students run behind. The last seed is a sunflower, and it lifts him out of reach. But he is fond of cakes.
  show(stage) {
    const { kit, root, sound, sparks } = stage, land = ground(), floor = (x: number, z: number) => Math.max(0.08, land.floor(x, z)), GRAB = 1.3, WRITE = 4.3, DONE = 11.3, UP = 11.7, CAKE = 13.5, BOW = 14, BITE = 14.8, BACK = 15.3, END = 19
    // From the last letter to the first.
    const sheet = onLand(stage, NAME, floor, { at: MID, wide: WIDE }), S = sheet.size, strokes = [...sheet.strokes].sort((a, b) => b.letter - a.letter), line = pen(strokes, 0.02), page = ink(strokes, line.starts, sheet.wide, 1), w = V(), first = sheet.put(strokes[0].at(0).x, strokes[0].at(0).y), last = sheet.put(strokes.at(-1)!.at(1).x, strokes.at(-1)!.at(1).y)
    const m = land.spot('linnaeus'), WAY = new T.CatmullRomCurve3([[m.x - 0.25, m.z + 0.45], [m.x - 0.95, m.z - 0.35], [0.5, 7], [0.25, 5.6], [-0.3, 4.95], [-1.6, 4.85], [-2.4, 3.9], [first.x + 0.35, first.z + 0.45], [first.x, first.z]].map(([x, z]) => V(x, 0, z)), false, 'centripetal'), LONG = WAY.getLength()
    /** Where he is: over the land first, then along the strokes. */
    const run = (t: number, out = V()) => { if (t < WRITE) WAY.getPointAt(part(t, GRAB + 0.35, WRITE) ** 1.15, out); else { line.at(pace(t, WRITE, DONE, 0.05) * line.long, w); sheet.put(w.x, w.y, 0, out) } return out.setY(floor(out.x, out.z)) }

    // ---------- the seeds: where each one falls, and when ----------
    const when = (d: number) => { let a = WRITE, b = DONE; for (let k = 0; k < 16; k++) { const c = (a + b) / 2; if (pace(c, WRITE, DONE, 0.05) * line.long < d) a = c; else b = c } return a }
    const road = Array.from({ length: Math.round(LONG / 0.15) }, (_, i) => { const k = (i + 0.5) / Math.round(LONG / 0.15), p = WAY.getPointAt(k), v = WAY.getTangentAt(k), s = 0.1 * stray(i, 1); return { p: V(p.x - v.z * s, 0, p.z + v.x * s), at: GRAB + 0.35 + k ** (1 / 1.15) * (WRITE - GRAB - 0.35), kind: Math.floor(dice(i, 2) * 7), size: 0.75 } })
    const seeds = [...road, ...along(strokes, line.starts, 0.066).map((d, i) => { const s = (i % 2 ? 1 : -1) * 0.052; return { p: sheet.put(d.x - Math.sin(d.turn) * s, d.y + Math.cos(d.turn) * s), at: when(d.at), kind: d.letter, size: 1 } })].filter(({ p }) => land.dry(p.x, p.z)); seeds.forEach(({ p }) => p.setY(floor(p.x, p.z)))
    const counts = BEDS.map((_, k) => seeds.filter((s) => s.kind === k).length), leaf = new T.CircleGeometry(1, 5).rotateX(-Math.PI / 2), blooms = BEDS.map(([c, mid, n], k) => crowd(root, mould((g) => { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, o = kit.mesh(g, leaf, i % 2 ? c : new T.MeshStandardMaterial({ color: new T.Color(c).multiplyScalar(0.88) }), Math.cos(a) * 0.075, 0.1 + 0.004 * (i % 2), Math.sin(a) * 0.075); o.scale.set(0.066, 1, Math.min(0.05, 0.25 / n)); o.rotation.set(0, -a, 0.25, 'YXZ') } kit.disk(g, mid, 0.038, 0.02, 0, 0.1, 0, 0.026, 6); kit.box(g, '#4c8a3c', 0.014, 0.1, 0.014, 0, 0, 0) }), counts[k]))

    // ---------- the wood makes room, and the soil under the name turns fresh and green ----------
    const cells = new Map<string, typeof seeds>(); for (const s of seeds) for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) { const k = `${Math.floor(s.p.x / 0.5) + i},${Math.floor(s.p.z / 0.5) + j}`; cells.set(k, [...(cells.get(k) ?? []), s]) }
    const met = (x: number, z: number, r: number) => (cells.get(`${Math.floor(x / 0.5)},${Math.floor(z / 0.5)}`) ?? []).filter((s) => Math.hypot(s.p.x - x, s.p.z - z) < r * (s.size < 1 ? 0.7 : 1)).reduce((a, s) => Math.min(a, s.at), 99), far = { value: 0 }
    const u = county(stage, 'garden', { page: { value: page.map }, far }, {
      ground: `vec2 q=${page.uv(`(w.x-(${MID[0].toFixed(3)}))/${S.toFixed(4)}`, `(${MID[1].toFixed(3)}-w.z)/${S.toFixed(4)}`)};if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec2 k=texture2D(page,q).rg;c=mix(c,vec3(.10,.30,.05)*(.8+.4*nn(w.xz*6.)),(1.-smoothstep(.12,.17,k.r+.04*nn(w.xz*5.)))*(1.-smoothstep(far-.1,far+.05,k.g)));}`,
    }, (x, z) => { const a = Math.min(met(x, z, 0.36), met(x, z - 0.24, 0.3), met(x, z - 0.44, 0.24)); return a < 99 ? Math.max(0.2, a - 0.5) : Math.abs(x - last.x) < 0.85 && z > last.z - 0.5 && z < last.z + 2.9 ? DONE - 1.4 + 0.5 * dice(x, z) : -1 })
    quiet(stage, (x, z) => Math.abs(x - MID[0]) < 6 && Math.abs(z - MID[1]) < 1.4)

    // The professor of the map is the one who runs.
    hide(root, stage.target('linnaeus').children.find((o) => o.userData.live && Math.abs(o.scale.x - 0.62) < 0.01)!)

    // ---------- the raccoon with the bag, the professor, and three students ----------
    const sjupp = kit.live(root), GREY = '#8b8780', DARK = '#2c2a2e', body = kit.live(sjupp); kit.ball(body, GREY, 0.085, 0, 0.1, 0, 0.08, 0.13); kit.ball(body, '#a8a39a', 0.06, 0, 0.08, 0.03, 0.055, 0.09); const head = kit.live(body, 0, 0.17, 0.13); kit.ball(head, GREY, 0.075, 0, 0, 0, 0.066, 0.065); kit.ball(head, '#f4f0e6', 0.05, 0, -0.018, 0.035, 0.034, 0.045); kit.ball(head, DARK, 0.017, 0, -0.008, 0.082)
    for (const s of [-1, 1]) { kit.ball(head, DARK, 0.03, s * 0.033, 0.012, 0.048, 0.02, 0.018).rotation.z = s * -0.4; kit.ball(head, '#ffffff', 0.009, s * 0.03, 0.016, 0.066); kit.ball(head, '#f4f0e6', 0.026, s * 0.038, 0.036, 0.036, 0.009, 0.014).rotation.z = s * -0.3; kit.ball(head, GREY, 0.024, s * 0.05, 0.06, 0, 0.028, 0.012) } const tail = kit.live(body, 0, 0.12, -0.11); for (let i = 0; i < 6; i++) kit.ball(tail, i % 2 ? DARK : '#a8a39a', 0.045 - 0.003 * Math.abs(i - 2), 0, 0.02 * i, -0.02 - 0.043 * i, 0.04, 0.034); const paws = [-1, 1].flatMap((s) => [0.08, -0.07].map((z) => { const p = kit.live(body, s * 0.05, 0.06, z); kit.rod(p, DARK, [0, 0, 0], [0, -0.055, 0.01], 0.019); return p }))
    const sack = (p: T.Object3D) => { const g = kit.live(p); kit.ball(g, '#c9a878', 0.075, 0, 0, 0, 0.08, 0.06); kit.cone(g, '#b8935f', 0.045, 0.06, 0, 0.055, 0, 8).rotation.x = Math.PI; kit.rod(g, '#8a4a3a', [-0.02, 0.07, 0], [0.02, 0.07, 0], 0.014); kit.ball(g, '#4a3527', 0.016, 0.04, -0.045, 0.03); return g }, bag = sack(root), seed = crowd(root, mould((g) => kit.ball(g, '#5a3f2e', 0.017)), 40)
    const SIZE = 0.62, carl = gent(kit, root, '#3f7a52', '#e2b04a', '#2a2a2e'), prize = carl.top.clone(); body.add(prize); prize.position.set(0, 0.245, 0.12); prize.scale.setScalar(0.85)
    const cake = kit.live(root); kit.disk(cake, '#e9b872', 0.07, 0.05, 0, 0, 0, 0.075, 12); kit.disk(cake, '#fff3f6', 0.078, 0.02, 0, 0.05, 0, 0.06, 12); kit.ball(cake, '#d8344a', 0.024, 0, 0.085, 0)
    const pupils = [['#a8553c', '#4a3527'], ['#4a68a0', '#c9a25a'], ['#8a6a9c', '#2a2428']].map(([coat, hair]) => { const g = doll(kit, root, coat, { hair, trousers: '#e6dcc4' }), arms = [-1, 1].map((s) => limb(kit, g, coat, s)); g.scale.setScalar(SIZE * 1.12); return { m: g, arms } }), pack = [carl, ...pupils]; carl.m.scale.setScalar(SIZE * 1.2)

    // ---------- the last seed: a stalk of twelve joints that can bow ----------
    const JOINTS = 12, BIT = 0.098, stalk = kit.live(root); stalk.position.copy(last); const joints: T.Object3D[] = []; for (let i = 0, p: T.Object3D = stalk; i < JOINTS; i++) { p = kit.live(p, 0, i ? BIT : 0, 0); kit.disk(p, i % 2 ? '#4f9440' : '#478a39', 0.034 - 0.001 * i, BIT + 0.012, 0, 0, 0, 0.033 - 0.001 * i, 7); if (i > 1 && i < 9 && i % 2) { const s = i % 4 === 1 ? 1 : -1, l = kit.mesh(p, leaf, new T.MeshStandardMaterial({ color: '#5da84a', side: T.DoubleSide }), s * 0.13, 0.05, 0.02); l.scale.set(0.13, 1, 0.07); l.rotation.set(0.3, 0, s * 0.35) } joints.push(p) }
    const face = kit.live(joints.at(-1)!, 0, BIT, 0); kit.disk(face, '#5a3a22', 0.17, 0.035, 0, 0, 0, 0.15, 18); kit.disk(face, '#4f9440', 0.08, 0.05, 0, -0.045, 0, 0.15, 12); for (let i = 0; i < 32; i++) { const a = (i / 16) * Math.PI * 2 + (i > 15 ? 0.2 : 0), o = kit.mesh(face, leaf, new T.MeshStandardMaterial({ color: i > 15 ? '#f2a81d' : '#ffcf2e', side: T.DoubleSide }), Math.cos(a) * 0.23, i > 15 ? 0.008 : 0.022, Math.sin(a) * 0.23); o.scale.set(0.11, 1, 0.042); o.rotation.set(0, -a, 0.16, 'YXZ') }

    const p = V(), v = V(), q = new T.Quaternion(), e = new T.Euler(), hand = V(), bow = (t: number) => ramp(t, BOW, BITE - 0.1) * (1 - pop(part(t, BACK, BACK + 0.55))), PACK = [[0.02, 1.2, Math.PI], [-0.42, 0.75, 2.4], [0.45, 0.72, -2.5], [0.62, 1.05, -2.6]], NEAR: [number, number, number] = [last.x + 0.05, last.y + 0.68, last.z + 0.3], ALL: [number, number, number] = [MID[0] + 0.1, 0, MID[1] + 0.5]
    const TUNE = [67, 71, 74, 79, 76, 74, 71, 74, 72, 76, 79, 84, 81, 79, 76, 72, 69, 72, 76, 81, 79, 76, 72, 76, 74, 78, 81, 86, 84, 81, 78, 74]
    return {
      seconds: END,
      cues: [
        ...beat(0.1, 0.5, 3, (i) => sound.tune(i % 2 ? '96:.2 99:.2 96:.3' : '101:.2 98:.4', { bpm: 230, voice: 'glass', vol: 0.03 })), [GRAB - 0.3, () => sound.glide(300, 700, { dur: 0.25, vol: 0.06 })], [GRAB, () => sound.tune('88:.3 91:.3', { bpm: 260, voice: 'wood', vol: 0.12 })],
        // Every seed is a note, and every letter has its own chord.
        ...beat(GRAB + 0.4, 0.14, Math.floor((DONE - GRAB - 0.4) / 0.14), (i) => { sound.note(TUNE[i % 32], { voice: 'glass', dur: 0.4, vol: 0.055 }); if (i % 2 === 0) sound.note(i % 4 ? 60 : 55, { voice: 'wood', dur: 0.05, vol: 0.09 }) }),
        ...[...NAME].map((_, l) => chord(sound, when(line.starts[strokes.findIndex((s) => s.letter === 6 - l)]), [[43, 59, 62], [48, 60, 64], [45, 60, 64], [50, 62, 66], [43, 59, 67], [48, 64, 67], [50, 66, 69]][l], { dur: 1, vol: 0.045 })),
        // One seed is left.
        [UP - 0.25, () => sound.note(91, { voice: 'wood', dur: 0.04, vol: 0.1 })], [UP, () => { sound.glide(180, 1100, { dur: 0.55, vol: 0.1 }); sparks.burst(last.clone().setY(last.y + 0.05), { n: 16, colors: ['#5fa548', '#7fb95a', '#5a3f2e'], up: 1.3, size: 0.02 }) }], [UP + 0.6, () => sound.tune('79:.3 83:.3 86:.3 91:1', { bpm: 230, voice: 'brass', vol: 0.06 })], chord(sound, UP + 0.6, [43, 55, 59, 62, 67], { dur: 1.2 }),
        [CAKE, () => sound.tune('84:.4 88:.6', { bpm: 200, voice: 'glass', vol: 0.08 })], [BOW, () => sound.glide(520, 170, { dur: 0.75, vol: 0.07 })], [BITE, () => sound.tune('76:.2 79:.2', { bpm: 280, voice: 'wood', vol: 0.13 })], [BACK, () => sound.glide(200, 1200, { dur: 0.3, vol: 0.09 })],
        [BACK + 0.6, () => sound.tune('79:.5 78:.5 79:.5 83:.5 86:.5 91:1.5', { bpm: 210, voice: 'brass', vol: 0.07 })], chord(sound, BACK + 0.7, [43, 55, 59, 62, 67], { dur: 1 }), chord(sound, BACK + 1.7, [50, 54, 60, 66, 69], { dur: 0.7 }), chord(sound, BACK + 2.4, [43, 55, 62, 67, 71, 79], { dur: 1.3 }),
      ],
      shots: [
        { at: 0, turn: -10, pitch: 27, near: 0.056, target: [m.x - 0.3, m.y + 0.2, m.z + 0.35] }, { at: GRAB, turn: -10, pitch: 27, near: 0.056, target: [m.x - 0.3, m.y + 0.2, m.z + 0.35] }, ...follow(run, GRAB + 0.5, WRITE + 0.2, (t) => ({ turn: -8, pitch: lerp(26, 38, part(t, GRAB, WRITE)), near: lerp(0.11, 0.24, part(t, GRAB, WRITE)) }), 0.3),
        { at: WRITE + 1.9, turn: -6, pitch: 47, near: 0.35, target: [MID[0] + 1.2, 0, MID[1] + 0.6] }, { at: DONE - 1.3, turn: -6, pitch: 48, near: 0.36, target: ALL }, { at: DONE + 0.2, turn: -4, pitch: 25, near: 0.094, target: NEAR }, { at: BACK + 0.9, turn: -4, pitch: 22, near: 0.092, target: NEAR }, { at: BACK + 2.4, turn: -6, pitch: 47, near: 0.37, target: ALL }, { at: END, turn: -6, pitch: 46, near: 0.4, target: ALL },
      ],
      light: (t) => ({ sky: ['#79b4ea', '#f6efd8'], sun: '#fff2cf', much: 0.8 * hold(t, 0, 0.8, END - 0.8, END) }),
      play(t) {
        u.clock.value = t; far.value = pace(t, WRITE, DONE, 0.05) * line.long; const nth = BEDS.map(() => 0)
        seeds.forEach((s, i) => { const k = pop(part(t, s.at + 0.15, s.at + 0.6)); q.setFromEuler(e.set(0.3 + 0.08 * Math.sin(t * 1.7 + s.p.x), 0.4 * stray(i, 3), 0.08 * Math.sin(t * 2 + s.p.z))); blooms[s.kind].put(nth[s.kind]++, s.p, q, k * s.size * (0.9 + 0.25 * dice(i, 4))) }); blooms.forEach((b) => b.send())

        // He sits still for a moment, and then he is off.
        const grown = pop(part(t, UP, UP + 0.6)), b = bow(t), runs = t > GRAB + 0.35 && t < DONE; stalk.visible = t > UP; joints.forEach((j, i) => (j.rotation.x = b * 0.165 + 0.012 * Math.sin(t * 2.2 + i * 0.4))); stalk.scale.set(0.5 + 0.5 * grown, Math.max(0.01, grown), 0.5 + 0.5 * grown); face.rotation.x = 0.5 - 1.1 * b
        let turn = 0, tip = 0; run(t, p); run(t + 0.05, v).sub(p)
        if (t < GRAB) { const k = ramp(t, 0.35, GRAB - 0.05); p.set(lerp(m.x - 1.05, m.x - 0.32, k), 0, m.z + 0.52); p.y = floor(p.x, p.z); turn = 1.5; p.y += 0.02 * Math.abs(Math.sin(t * 16)) * +(k > 0 && k < 1) } else if (runs) { turn = Math.atan2(v.x, v.z); p.y += 0.05 * Math.abs(Math.sin(t * 15)); tip = 0.16 * Math.sin(t * 30) } else if (t < UP) { turn = lerp(Math.PI, 0, ramp(t, DONE, DONE + 0.25)); tip = -0.2 } else { stalk.updateMatrixWorld(true); p.set(0, 0.04, 0).applyMatrix4(face.matrixWorld); tip = -0.55 + 1.15 * b; p.y += 0.03 * hop(t, BACK + 0.7, BACK + 0.95) }
        sjupp.position.copy(p); sjupp.rotation.y = turn; sjupp.scale.setScalar(0.98); body.rotation.x = tip; body.position.y = tip < -0.3 ? 0.05 * Math.abs(tip) : 0; head.rotation.set(-tip * 0.6 + 0.1 * Math.sin(t * 5), 0.35 * Math.sin(t * 5) * hold(t, UP + 0.6, UP + 0.8, CAKE - 0.2, CAKE), 0); tail.rotation.x = 0.4 + 0.3 * Math.sin(t * 7); paws.forEach((f, i) => (f.rotation.x = runs ? 0.9 * Math.sin(t * 30 + (i % 3 ? Math.PI : 0)) : t > UP && i % 2 === 0 ? -1.1 : 0))
        sjupp.updateMatrixWorld(true); const mouth = head.localToWorld(v.set(0, -0.06, 0.13)).clone()
        // The bag gets thinner all the way.
        if (t < GRAB) bag.position.set(m.x - 0.12, floor(m.x - 0.12, m.z + 0.52) + 0.06, m.z + 0.52); else bag.position.copy(mouth).setY(mouth.y - 0.02); bag.scale.setScalar(t < GRAB ? 1 : lerp(1.05, 0.4, part(t, GRAB, DONE))); bag.visible = t < CAKE
        for (let i = 0; i < seed.n; i++) { const k = (t * 2.4 + i / seed.n) % 1, then = t - k * 0.35; run(then, v); v.y += 0.12 * (1 - k * k); v.x += 0.05 * stray(i, 1); v.z += 0.05 * stray(i, 2); seed.put(i, v, q.identity(), runs && then > GRAB + 0.4 ? 1 : 0) } seed.send()

        // They keep running until there is nobody left to catch.
        pack.forEach(({ m: g, arms }, i) => {
          const [ax, az, look] = PACK[i], behind = 0.45 + 0.24 * i, home = p.set(m.x - 0.45 + [0.42, -0.1, 0.55, 0.85][i] , 0, m.z + [0.24, 0.05, -0.08, 0.2][i]), go = ramp(t, GRAB + 0.2, GRAB + 0.6 + behind), away = ramp(t, DONE + 0.1, DONE + 0.7 + 0.1 * i); run(t - behind, v); const goal = V(last.x + ax, 0, last.z + az), was = home.clone().lerp(v, go).lerp(goal, away)
          home.set(m.x - 0.45 + [0.42, -0.1, 0.55, 0.85][i], 0, m.z + [0.24, 0.05, -0.08, 0.2][i]); run(t + 0.05 - behind, v); home.lerp(v, ramp(t + 0.05, GRAB + 0.2, GRAB + 0.6 + behind)).lerp(goal, ramp(t + 0.05, DONE + 0.1, DONE + 0.7 + 0.1 * i)).sub(was)
          const busy = t > GRAB + 0.2 && away < 1, jump = hop(t, UP + 0.1 + 0.06 * i, UP + 0.45 + 0.06 * i), glad = i ? hold(t, BACK + 0.6 + 0.1 * i, BACK + 0.8 + 0.1 * i, END, END + 1) : 0; g.position.copy(was).setY(floor(was.x, was.z) + 0.05 * Math.abs(Math.sin(t * 13 + i)) * +busy + 0.12 * jump + 0.07 * glad * Math.abs(Math.sin(t * 7 + i))); g.rotation.y = busy ? Math.atan2(home.x, home.z) : t < GRAB + 0.2 ? [-0.9, 0.5, 0.2, -0.5][i] : look
          arms.forEach((a, k) => (a.rotation.x = busy ? -2.2 + 0.7 * Math.sin(t * 13 + k * Math.PI + i) : t < GRAB + 0.2 ? -0.7 - 0.3 * Math.sin(t * 5 + i + k) : -0.3 - 2.4 * glad - (k ? 0 : 1.2 * hold(t, UP + 0.4, UP + 0.6, CAKE - 0.2, CAKE) * +(i > 0))))
        })
        const taken = t > BITE, lift = hold(t, CAKE - 0.2, CAKE + 0.2, BACK + 0.3, BACK + 0.8), c = carl.m; carl.arms[1].rotation.x = lerp(carl.arms[1].rotation.x, -2.75, lift); c.updateMatrix(); hand.set(0.02, -0.24, 0.02).applyEuler(carl.arms[1].rotation).add(V(0.085, 0.325, 0)).applyMatrix4(c.matrix)
        // First the cake, and because the hat is so close anyway, that too.
        carl.top.visible = !taken; prize.visible = taken; cake.visible = t > CAKE - 0.2 && t < BACK + 2.2; cake.scale.setScalar(0.9 * ramp(t, CAKE - 0.2, CAKE)); if (taken) cake.position.copy(body.localToWorld(v.set(0, 0.04, 0.2))); else cake.position.copy(hand)
      },
    }
  },
})
