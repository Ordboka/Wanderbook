import * as T from 'three'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import { arc, bends, type spell } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, band, beat, chord, crowd, follow, ground, mould, steer } from '@/engine/stagecraft'
import { villa } from '../alesund/villa'
import { NAME, clear, footing, worker, writer } from '../stage'

export const title = 'He only wanted a straight line'
/** Letters as they were drawn around 1905: narrow at the waist, and no more corners than they need. */
const YOUNG: NonNullable<Parameters<typeof spell>[2]> = {
  M: [0.86, () => [bends(0.1, [0, 0], [0.06, 1.08], [0.43, 0.22], [0.8, 1.08], [0.86, 0])]],
  R: [0.62, (p) => [bends(0.02, [0.02, 0], [0.02, 1]), arc(p([0.02, 1], [0.26, 1]), 0.28, 0.71, 0.3, 0.29, 90, -100) as T.Path, (p([0.24, 0.42]) as T.Path).bezierCurveTo(0.42, 0.4, 0.44, 0.02, 0.66, 0) as T.Path]],
  E: [0.58, (p) => [arc(p(), 0.42, 0.5, 0.42, 0.5, 62, 298), p([0.03, 0.56], [0.44, 0.56])]],
  D: [0.7, (p) => [p([0.02, 0], [0.02, 1]), arc(p([0.02, 1], [0.2, 1]), 0.22, 0.5, 0.48, 0.5, 90, -90).lineTo(0.02, 0) as T.Path]],
  A: [0.74, (p) => [arc(p([0, 0], [0.06, 0.62]), 0.37, 0.64, 0.31, 0.36, 180, 0).lineTo(0.74, 0) as T.Path, p([0.05, 0.36], [0.69, 0.36])]],
  L: [0.56, (p) => [(p([0.04, 1], [0.03, 0.24]) as T.Path).bezierCurveTo(0.03, 0, 0.3, 0.04, 0.58, 0.02) as T.Path]],
}
/** The name lies off Ålesund, turned towards somebody who looks from the south-west. The desk stands on an islet by the town. */
const TURN = 24, MID: [number, number, number] = [7.6, 0.05, 13.4], WIDE = 14.4, DESK = [13.82, 3.45], K = 0.5, SLASH = 2, AIM: [number, number, number] = [7.7, 0, 8.7]

export default defineFinale({
  text: 'Nobody planned to make Ålesund an Art Nouveau town. According to the people at its Art Nouveau centre, several architects with the same sort of ideas simply turned up at the same time. It has been hard to find a straight line there ever since.',
  source: 'https://www.fjordnorway.com/en/inspiration/alesund--the-art-nouveau-town',

  // An architect rules one straight line. The line has other plans: it slips off his board and into the sea, every plain grey house it swims past becomes a villa with a tower, and out on the water it puts out leaves and flowers and curls into the name. He throws his ruler after it, and that is just what the Ø was missing: one straight line.
  show(stage) {
    const { kit, root, sound, sparks } = stage, RULE = 0.4, BOLT = 2.5, SEA = 5.3, WRITE = 6.4, WROTE = 11.5, FLING = 12.9, SPLASH = 14.1, TASH = 15.9, END = 19.3
    clear(stage, 'xbow')
    const floor = footing(stage), all = ground(stage, NAME, { at: MID, wide: WIDE, yaw: TURN, own: YOUNG }), slash = all.strokes[SLASH], strokes = all.strokes.filter((_, i) => i !== SLASH), pen = writer(strokes, WRITE, WROTE, 0.05)

    // ---------- the drawing board, on an islet in front of the town ----------
    const set = kit.live(root, DESK[0], Math.max(floor(DESK[0], DESK[1]), floor(DESK[0] + 0.15, DESK[1]), floor(DESK[0], DESK[1] - 0.3)) + 0.01, DESK[1]); set.scale.setScalar(K); kit.disk(set, '#8f938f', 1.25, 0.3, 0, -0.32, -0.3, 1.15, 11); kit.disk(set, '#8cbd68', 1.12, 0.04, 0, -0.035, -0.3, 1.05, 11)
    const desk = kit.live(set), board = kit.live(desk, 0, 0.68, 0); board.rotation.x = 0.34
    for (const s of [-1, 1]) { kit.rod(desk, '#7d5c3e', [s * 0.62, 0, 0.3], [s * 0.45, 0.68, 0], 0.035); kit.rod(desk, '#7d5c3e', [s * 0.62, 0, -0.35], [s * 0.45, 0.68, 0], 0.035) } kit.box(board, '#a8825a', 1.7, 0.05, 1.05, 0, -0.05, 0); kit.box(board, '#fdfaf0', 1.55, 0.012, 0.9, 0, 0, 0); for (const [x, z, w, d] of [[0.45, -0.1, 0.5, 0.012], [0.45, -0.34, 0.5, 0.012], [0.2, -0.22, 0.012, 0.25], [0.7, -0.22, 0.012, 0.25]]) kit.box(board, '#8a90a0', w, 0.004, d, x, 0.012, z) // a box: that is his house
    kit.box(set, '#8a6846', 1.3, 0.22, 0.5, 0, 0, -0.8)
    const ruler = kit.live(board, -0.05, 0.02, 0.13), bent = kit.live(ruler), stiff = kit.live(ruler); kit.box(stiff, '#e0b54a', 1.3, 0.02, 0.09); kit.tube(bent, '#e0b54a', Array.from({ length: 14 }, (_, i): [number, number, number] => [-0.65 + i * 0.1, 0.02 + 0.03 * Math.sin(i), 0.13 * Math.sin(i * 1.05)]), 0.03)
    const he = worker(kit, set, { coat: '#3b4458', trousers: '#2b3040', hair: '#4a3326', size: 2.1 }), pencil = kit.live(set); kit.rod(pencil, '#c8443a', [0, 0.05, 0], [0, 0.34, 0], 0.02); kit.cone(pencil, '#e9d2a0', 0.02, 0.05, 0, 0.05, 0, 8).rotation.x = Math.PI
    kit.disk(he.head, '#22242e', 0.092, 0.11, 0, 0.115, -0.01, 0.088); kit.disk(he.head, '#22242e', 0.13, 0.014, 0, 0.115, -0.005); kit.box(he.g, '#fbf6ea', 0.07, 0.1, 0.02, 0, 0.27, 0.078); kit.box(he.g, '#c8443a', 0.05, 0.025, 0.02, 0, 0.32, 0.085); kit.ball(he.head, '#eab48e', 0.018, 0, 0.045, 0.09)
    const tash = [-1, 1].map((s) => Array.from({ length: 13 }, (_, i) => { const b = kit.live(he.head); kit.ball(b, '#3a2518', lerp(0.019, 0.007, i / 12)); return { b, s, u: i / 12 } })).flat()
    const onBoard = (x: number, z: number) => { desk.updateMatrix(); board.updateMatrix(); return V(x, 0.03, z).applyMatrix4(board.matrix).applyMatrix4(desk.matrix) }, L0 = onBoard(-0.65, 0.06), L1 = onBoard(0.6, 0.06), out = (v: T.Vector3) => v.clone().multiplyScalar(K).add(set.position)

    // ---------- plain grey houses, and what becomes of them ----------
    const HOUSES = ([[13.15, 0.72, 0.5, '#f0c763', 1], [14.32, 2.08, 0.2, '#e79a86', -1], [15.42, 1.0, -0.1, '#9fc4b4', 1], [16.35, 2.25, -0.35, '#f3e4c3', -1]] as const).map(([x, z, turn, color, turret], i) => {
      const y = 0.03 + 0.5 * Math.max(...[[0, 0], [0.18, 0.15], [-0.18, 0.15], [0.18, -0.15], [-0.18, -0.15]].map(([a, b]) => floor(x + a, z + b))), g = kit.live(root, x, y, z), plain = kit.live(g), fine = kit.live(g); g.rotation.y = turn; kit.disk(g, '#8f938f', 0.42, y + 0.1, 0, -y - 0.08, 0, 0.36, 9)
      kit.box(plain, '#a7a8a6', 0.5, 0.5, 0.42); kit.box(plain, '#8f918f', 0.53, 0.03, 0.45, 0, 0.5, 0); for (const u of [-0.15, 0, 0.15]) for (const v of [0.08, 0.3]) kit.box(plain, u || v > 0.1 ? '#5d6670' : '#5b5048', 0.08, u || v > 0.1 ? 0.11 : 0.18, 0.02, u, u || v > 0.1 ? v : 0, 0.21)
      villa(kit, fine, color, 0, 0, { w: 0.52, d: 0.46, h: 0.62, turret, floors: 2, plain: true, dome: ['#4f9c86', '#5f7fa8', '#b5563c', '#4f9c86'][i] })
      return { g, plain, fine, x, z, when: 0 }
    })

    // ---------- the line that has a will of its own ----------
    const first = all.put(strokes[0].at(0).x, strokes[0].at(0).y), a0 = out(L1), WAY: P2[] = [[13.75, 2.5], [13.3, 1.55], [13.9, 1.3], [14.7, 1.55], [15.1, 1.6], [15.75, 1.65], [15.95, 2.7], [15.3, 3.4], [15.2, 4.5], [13.9, 6.2], [14.3, 7.6], [12.4, 8.2], [10.6, 9.5], [8.4, 9.1], [6.2, 10.3], [3.6, 10.6], [1.6, 12.6], [1.2, 14.6]]
    const course = new T.CatmullRomCurve3([a0, a0.clone().add(V(0.09, 0.03, -0.03)), a0.clone().add(V(0.13, -0.06, -0.3)), ...WAY.map(([x, z]) => V(x, Math.max(0.05, floor(x, z) + 0.03), z)), first], false, 'centripetal'), N = 520, spots = course.getSpacedPoints(N).map((p, i) => (i < 12 ? p : p.setY(Math.max(0, floor(p.x, p.z)) + 0.05))), swim = (t: number) => (t < SEA ? 0.36 * part(t, BOLT, SEA) : 0.36 + 0.64 * part(t, SEA, WRITE)), at = (t: number) => { const k = Math.min(N - 0.001, swim(t) * N), i = Math.floor(k); return V().lerpVectors(spots[i], spots[i + 1], k - i) }, when = (u: number) => (u < 0.36 ? lerp(BOLT, SEA, u / 0.36) : lerp(SEA, WRITE, (u - 0.36) / 0.64))
    for (const h of HOUSES) { let best = 9; spots.slice(0, 210).forEach((p, i) => { const d = Math.hypot(p.x - h.x, p.z - h.z); if (d < best) { best = d; h.when = when(i / N) } }) }
    const green = new T.MeshStandardMaterial({ color: '#d5ec9c', roughness: 0.7, emissive: '#6f8a30', emissiveIntensity: 0.5 }), stem = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(spots.filter((_, i) => i % 2 === 0)), N, 0.045, 6), green); stem.userData.keep = stem.userData.ghost = true; stem.frustumCulled = false; root.add(stem)
    const ruled = new T.Mesh(new T.TubeGeometry(new T.LineCurve3(L0, L1), 40, 0.02, 7), kit.lit('#3a3f52')); ruled.userData.keep = ruled.userData.ghost = true; set.add(ruled)
    const letters = band(all.group, strokes, pen.starts, green, { half: 0.052, round: 8, z: 0.02, step: 0.025 })
    // Leaves of water lilies on both sides, and a flower here and there.
    const s = all.size, leaf = mould((g) => { const pts: P2[] = Array.from({ length: 15 }, (_, i) => { const a = 0.35 + (i / 14) * (TAU - 0.7); return [Math.cos(a) * 0.17, Math.sin(a) * 0.17] }); kit.area(g, '#ffffff', [[0.02, 0], ...pts], { h: 0.014, soft: false }) }), lily = mould((g) => { for (const [n, r, y, c] of [[8, 0.12, 0.03, '#f7b9cf'], [6, 0.075, 0.07, '#ffffff']] as const) for (let k = 0; k < n; k++) { const b = kit.ball(g, c, 0.075, Math.cos((k / n) * TAU) * r, y, Math.sin((k / n) * TAU) * r, 0.022, 0.036); b.rotation.set(0, -(k / n) * TAU, 0.5, 'YXZ') } kit.ball(g, '#ffc93a', 0.045, 0, 0.09, 0, 0.04) })
    const pads = [
      ...Array.from({ length: 64 }, (_, i) => { const u = 0.1 + (0.89 * i) / 64, k = Math.floor(u * N), p = spots[k], d = spots[k + 1].clone().sub(p).normalize(), side = i % 2 ? 1 : -1; return { p: V(p.x - d.z * side * 0.17, Math.max(0.03, floor(p.x - d.z * side * 0.17, p.z + d.x * side * 0.17) + 0.03), p.z + d.x * side * 0.17), when: when(u) + 0.15, big: 0.8 + 0.4 * dice(i), turn: dice(i, 2) * TAU, flower: i % 9 === 5, stays: false } }),
      ...strokes.flatMap((l, j) => { const n = Math.round(l.long / 0.105); return Array.from({ length: n }, (_, i) => { const k = (i + 0.5) / n, p = l.at(k), w = l.way(k), side = i % 2 ? 1 : -1, o = 0.07; return { p: all.put(p.x - w.y * side * o, p.y + w.x * side * o, 0).setY(0.045 + 0.004 * (i % 3)), when: pen.when(pen.starts[j] + k * l.long) + 0.12, big: (0.62 + 0.22 * dice(i, j)) * (s / 2.3), turn: dice(i, j + 3) * TAU, flower: false, stays: true } }) }),
      ...strokes.map((l, j) => { const p = l.at(j % 2 ? 0 : 1); return { p: all.put(p.x, p.y, 0.05), when: pen.when(pen.starts[j] + (j % 2 ? 0 : l.long)) + 0.3, big: 1.35, turn: j, flower: true, stays: true } }),
    ], leaves = pads.filter((p) => !p.flower), lilies = pads.filter((p) => p.flower), low = crowd(root, leaf, leaves.length), high = crowd(root, lily, lilies.length); low.mesh.castShadow = false
    leaves.forEach((_, i) => low.tint(i, ['#5fa850', '#79bb58', '#4b9455'][Math.floor(dice(i, 7) * 3)]))

    // ---------- the ruler, once more ----------
    const s0 = all.put(slash.at(0).x, slash.at(0).y), s1 = all.put(slash.at(1).x, slash.at(1).y), goal = s0.clone().lerp(s1, 0.5).setY(0.16), LONG = s0.distanceTo(s1), thrown = kit.live(root); kit.box(thrown, '#f2b93a', 1, 0.05, 0.085, 0, -0.025, 0); for (let i = 1; i < 14; i++) kit.box(thrown, '#7a4a20', 0.006, 0.004, i % 5 ? 0.03 : 0.05, i / 14 - 0.5, 0.025, i % 5 ? 0.025 : 0.016); const straight = steer(new T.Quaternion(), s1.clone().sub(s0)), hand0 = out(V(-0.1, 1.05, -0.5))

    const B = 60 / 168, WALTZ = '67:1 72:1 76:1 79:2 76:1 77:1 74:1 71:1 74:2 67:1 69:1 72:1 77:1 81:2 77:1 76:1 72:1 74:1 72:2'
    const q = new T.Quaternion(), e = new T.Euler(), HIM = out(V(0, 0.75, -0.2)).toArray() as [number, number, number]
    return {
      seconds: END,
      cues: [
        [RULE + 0.3, () => sound.hiss({ from: 3200, to: 3600, dur: 1.2, vol: 0.045 })], [BOLT - 0.35, () => sound.note(72, { voice: 'wood', dur: 0.1, vol: 0.16 })], [BOLT, () => sound.glide(300, 1100, { dur: 0.6, vol: 0.08, type: 'triangle' })], [BOLT + 0.35, () => sound.hiss({ from: 1800, to: 700, dur: 0.3, vol: 0.09 })],
        ...HOUSES.map((h, i): Cue => [h.when, () => { sound.glide(150 + i * 40, 520 + i * 90, { dur: 0.4, vol: 0.1, type: 'triangle' }); sound.note([72, 76, 79, 84][i], { voice: 'glass', dur: 0.6, vol: 0.09 }); sparks.burst([h.x, h.g.position.y + 0.7, h.z], { n: 18, colors: ['#4f9a86', '#d9a02e', '#f3e4c3'], up: 1, speed: 0.8, size: 0.035 }) }]),
        // A waltz, made up for this, since nothing here can walk straight.
        [SEA, () => sound.tune(WALTZ, { bpm: 168, voice: 'organ', vol: 0.06 })], ...beat(SEA, B, 21, (i) => { const c = [48, 43, 43, 53, 48, 43, 48][Math.floor(i / 3)]; if (i % 3) { sound.note(c + 12, { voice: 'wood', dur: 0.12, vol: 0.07 }); sound.note(c + 16, { voice: 'wood', dur: 0.12, vol: 0.06 }) } else sound.note(c, { voice: 'wood', dur: 0.25, vol: 0.15 }) }),
        ...lilies.slice(-strokes.length).map((l, i): Cue => [l.when, () => sound.note([84, 88, 91, 96, 93, 88][i % 6], { voice: 'glass', dur: 0.4, vol: 0.05 })]),
        [FLING - 0.45, () => sound.glide(180, 120, { dur: 0.3, type: 'sawtooth', vol: 0.08 })], [FLING, () => sound.glide(420, 1300, { dur: 0.5, type: 'triangle', vol: 0.08 })], ...Array.from({ length: 7 }, (_, i): Cue => [FLING + 0.1 + i * 0.15, () => sound.hiss({ from: 1800, to: 900, dur: 0.07, vol: 0.06 })]),
        [SPLASH, () => { sound.hiss({ from: 1700, to: 350, dur: 0.5, vol: 0.18 }); sound.note(48, { voice: 'wood', dur: 0.3, vol: 0.24 }); for (const v of [s0, goal, s1]) sparks.burst(v, { n: 22, colors: ['#ffffff', '#a9ddec'], up: 2, speed: 1, size: 0.07 }) }], chord(sound, SPLASH + 0.1, [48, 55, 60, 64, 67, 72], { dur: 2 }),
        [TASH, () => { sound.glide(260, 980, { dur: 0.22, vol: 0.12, type: 'triangle' }) }], [TASH + 0.3, () => { sound.glide(300, 1240, { dur: 0.25, vol: 0.12, type: 'triangle' }) }], [TASH + 1, () => sound.tune('67:1 72:1 76:1 84:3', { bpm: 240, voice: 'glass', vol: 0.1 })], chord(sound, TASH + 1.7, [48, 60, 64, 67], { dur: 1.5 }),
      ],
      shots: [
        { at: 0, turn: 14, pitch: 26, near: 0.075, target: HIM }, { at: BOLT - 0.1, turn: 12, pitch: 26, near: 0.075, target: HIM }, ...follow(at, BOLT + 0.4, SEA, (t) => ({ turn: lerp(12, 16, part(t, BOLT, SEA)), pitch: 33, near: lerp(0.1, 0.17, ramp(t, BOLT, SEA)), off: [0, 0.3, 0] })),
        { at: WRITE + 0.7, turn: TURN, pitch: 42, near: 0.55, target: AIM }, { at: WROTE + 0.45, turn: TURN, pitch: 42, near: 0.55, target: AIM }, { at: FLING - 0.35, turn: 14, pitch: 22, near: 0.075, target: HIM }, { at: FLING + 0.05, turn: 14, pitch: 22, near: 0.08, target: HIM }, { at: SPLASH - 0.05, turn: TURN, pitch: 42, near: 0.55, target: AIM }, { at: SPLASH + 0.8, turn: TURN, pitch: 42, near: 0.55, target: AIM },
        { at: TASH - 0.2, turn: 10, pitch: 13, near: 0.042, target: out(V(0, 1.0, -0.6)).toArray() as [number, number, number] }, { at: TASH + 0.9, turn: 8, pitch: 13, near: 0.042, target: out(V(0, 1.0, -0.6)).toArray() as [number, number, number] }, { at: TASH + 2.1, turn: TURN, pitch: 42, near: 0.55, target: AIM }, { at: END, turn: TURN, pitch: 41, near: 0.56, target: AIM },
      ],
      light: (t) => ({ night: 0.12, sky: ['#7f9fdc', '#ffd9a4'], sun: '#ffcf96', much: 0.85 * hold(t, 0, 0.8, END - 0.9, END) }),
      play(t) {
        // One line with a ruler. It holds still for half a second.
        const draw = part(t, RULE + 0.3, BOLT - 0.5), wig = hold(t, BOLT - 0.4, BOLT - 0.1, BOLT + 0.2, BOLT + 0.4), gone = part(t, BOLT + 0.1, BOLT + 0.5), v = V()
        ruled.visible = draw > 0 && gone < 1; ruled.geometry.setDrawRange(Math.floor(gone * 40) * 7 * 6, Math.max(0, Math.floor(draw * 40) - Math.floor(gone * 40)) * 7 * 6); ruled.position.y = 0.02 * wig * Math.sin(t * 40)
        stem.visible = t > BOLT; stem.geometry.setDrawRange(0, Math.floor(swim(t) * N) * 36); letters.shown(t < WRITE ? -1 : pen.far(t))
        for (const [list, c] of [[leaves, low], [lilies, high]] as const) { list.forEach((l, i) => { const k = part(t, l.when, l.when + 0.4); v.copy(l.p); if (l.p.y < 0.07) v.y += 0.012 * Math.sin(t * 2.4 + l.p.x * 1.5); c.put(i, v, q.setFromEuler(e.set(0, l.turn, 0)), k > 0 ? l.big * pop(k) * (l.flower ? 1.1 + 0.25 * boing(t, SPLASH + 0.1 + goal.distanceTo(l.p) * 0.04, 12, 3) : 1) : 0) }); c.send() }
        for (const h of HOUSES) { const k = part(t, h.when, h.when + 0.5); h.plain.visible = k < 0.2; h.plain.scale.set(1 + 0.6 * k, 1 - 2 * Math.min(0.4, k), 1); h.fine.visible = k > 0.12; h.fine.scale.set(lerp(0.8, 1, k), Math.max(0.01, pop(k)), lerp(0.8, 1, k)); h.fine.rotation.y = 0.12 * boing(t, h.when + 0.3, 13, 4) }
        // The architect: he draws, he shouts after it, he throws what he has in his hand.
        const hand = onBoard(lerp(-0.65, 0.6, draw), 0.06), look = ramp(t, BOLT, BOLT + 0.3), cross = hold(t, BOLT + 0.1, BOLT + 0.3, 5, 5.5) + hold(t, WROTE + 0.4, WROTE + 0.7, FLING - 0.4, FLING - 0.3), wind = hold(t, FLING - 0.4, FLING - 0.1, FLING, FLING + 0.12), proud = ramp(t, SPLASH, SPLASH + 0.4)
        he.g.position.set(lerp(-0.25, 0.3, draw) * (1 - 0.8 * look), 0.22 + 0.12 * cross * Math.abs(Math.sin(t * 9)), -0.8); he.g.rotation.set(t < BOLT ? 0.04 : 0, lerp(1.0 * look, -0.5, ramp(t, 5.4, 6.2)) * (1 - ramp(t, SPLASH, SPLASH + 0.6)), 0); he.head.rotation.x = 0.12 * (1 - look)
        if (t < BOLT) { he.armR.rotation.set(-1.35, 0, 0.35 - 0.3 * draw); he.armL.rotation.set(-1.2, 0, 0) } else { he.armR.rotation.set(-2.5 * cross - 2.9 * wind - 1.2 * hold(t, FLING, FLING + 0.1, FLING + 0.5, FLING + 0.8) - 0.6 * proud, 0, 0.45 * proud + 0.3 * cross * Math.sin(t * 18)); he.armL.rotation.set(-2.5 * cross - 0.6 * proud, 0, -0.45 * proud - 0.3 * cross * Math.sin(t * 18)) }
        pencil.visible = t < BOLT + 0.15; pencil.position.copy(hand); pencil.rotation.set(-0.35, 0, -0.35)
        // Straight, straight, straight, and then not.
        tash.forEach(({ b, s, u }) => { const at = TASH + (s > 0 ? 0.3 : 0), k = Math.max(0, pop(part(t, at, at + 0.5))) * (1 + 0.3 * boing(t, at + 0.4, 18, 4)), long = 0.15, bend = k * 7.2; let x = 0, y = 0, a = 0; const n = 14; for (let i = 0; i < n * u; i++) { a = bend * Math.max(0, i / n - 0.25) ** 1.25; x += (Math.cos(a) * long * (1 + 0.45 * k)) / n; y += (Math.sin(a) * long * (1 + 0.45 * k)) / n } b.position.set(s * (0.008 + x), 0.022 + y, 0.093 - 0.16 * x * (1 - 0.4 * k)) })
        const wow = hold(t, TASH + 0.65, TASH + 0.8, END, END + 1); if (wow) { he.armL.rotation.set(-0.5 * wow, 0, -1.4 * wow); he.armR.rotation.set(-0.5 * wow, 0, 1.4 * wow) }
        ruler.visible = t < FLING - 0.4; bent.visible = false; ruler.position.y = 0.02 + 0.06 * wig
        const f = part(t, FLING, SPLASH), size = lerp(1.3 * K, LONG, ramp(f, 0, 0.9)); thrown.visible = t >= FLING - 0.4; thrown.position.lerpVectors(hand0, goal, f); thrown.position.y += 3.4 * hop(f, 0, 1) + (f >= 1 ? 0.12 * Math.max(0, boing(t, SPLASH, 9, 3)) : 0) + (t < FLING ? 0.12 * wind : 0); thrown.scale.set(size, lerp(0.4, 1.6, f), lerp(0.6, 3.6, f)); thrown.quaternion.copy(straight); if (f < 1) thrown.quaternion.premultiply(q.setFromEuler(e.set(0, (1 - f) * TAU * 3, 0)))
      },
    }
  },
})
