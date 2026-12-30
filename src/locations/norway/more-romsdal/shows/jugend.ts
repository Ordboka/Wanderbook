import * as T from 'three'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp, smooth } from '@/engine/ease'
import type { Paint } from '@/engine/kit'
import { arc, bends, type spell } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, band, beat, chord, ground } from '@/engine/stagecraft'
import { NAME, clear, worker, writer } from '../stage'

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
const Z = 12.9, FRONT = Z + 0.02, FOOT = 1.55, WIDE = 11.6, W = 15, H = 7.9, DESK: [number, number] = [-4.1, 17.4], Q = 0.32

// Which letters each shoot writes. The space and the new line count as well.
const JOBS = [[0, 2, 7], [1, 3, 8], [5, 9, 11], [10, 12, 13]]

export default defineFinale({
  text: 'Nobody planned to make Ålesund an Art Nouveau town. According to the people at its Art Nouveau centre, several architects with the same sort of ideas simply turned up at the same time. It has been hard to find a straight line there ever since.',
  source: 'https://www.fjordnorway.com/en/inspiration/alesund--the-art-nouveau-town',

  // An architect draws one straight line for a plain grey house. The line has other plans: it grows leaves, runs up the wall and flowers into the name. In the end only his moustache is still straight.
  show(stage) {
    const { kit, root, sound, sparks } = stage, RULE = 0.5, BOLT = 2.7, WRITE = 4.9, WROTE = 10.6, BLOOM = 11, TASH = 14.8, END = 19
    clear(stage, 'ona')
    const name = ground(stage, NAME, { at: [0, FOOT + 3.1, FRONT + 0.1], wide: WIDE, lean: 0, own: YOUNG }), gold = new T.MeshStandardMaterial({ color: '#d9a02e', roughness: 0.35, metalness: 0.35, emissive: '#6a3f08', emissiveIntensity: 0.55 }), leafy = '#4f8a55'

    // ---------- the quay ----------
    kit.box(root, '#8d8a86', 18.6, Q + 0.3, 8.6, 0, -0.3, 15.2); kit.box(root, '#b4afa6', 18.8, 0.07, 8.8, 0, Q - 0.06, 15.2)
    for (let i = 0; i < 13; i++) kit.rod(root, '#6d5a48', [-9 + i * 1.5, -0.2, 19.72], [-9 + i * 1.5, Q + 0.12, 19.72], 0.09)
    for (const x of [-7.4, 7.4]) { kit.disk(root, '#33394a', 0.12, 0.26, x, Q, 19.1, 0.15) ; kit.ball(root, '#33394a', 0.17, x, Q + 0.28, 19.1, 0.07) }

    // ---------- the house, first as it was meant ----------
    const plain = kit.live(root, 0, Q, Z), fine = kit.live(root, 0, Q, Z), grey: Paint = '#a7a8a6'
    kit.box(plain, grey, W, H, 2.4, 0, 0, -1.25); kit.box(plain, '#8f918f', W + 0.1, 0.12, 2.5, 0, H, -1.25)
    const door = (g: T.Object3D, x: number, c: Paint, round: boolean) => { const w = 0.9, h = 1.0; kit.box(g, c, w, h, 0.08, x, 0, 0.02); if (round) { const a = kit.disk(g, c, w / 2, 0.08, x, h, -0.02, w / 2, 24); a.rotation.x = Math.PI / 2 } }
    for (let i = 0; i < 7; i++) { const x = (i - 3) * 2; door(plain, x, i === 3 ? '#5b5048' : '#5d6670', false) }
    // The coat of plaster, which spreads from below.
    const coat = kit.live(fine), dress = kit.live(fine), towers = [-1, 1].map((s) => kit.live(fine, s * (W / 2 - 0.1), 0, -0.9)), crown = kit.live(fine, 0, H, -0.2), CREAM = '#f3e4c3', STONE = '#c9a58c'
    kit.box(coat, CREAM, W + 0.08, H, 2.46, 0, 0, -1.25)
    kit.box(dress, STONE, W + 0.16, 0.34, 2.56, 0, 0, -1.26); kit.box(dress, STONE, W + 0.14, 0.09, 2.54, 0, FOOT + 0.02, -1.25); const lamps = kit.glow('#ffcf7a', '#4f6f86')
    for (let i = 0; i < 7; i++) { const x = (i - 3) * 2, big = i === 3; for (const [k, c, z] of [[1.22, STONE, 0], [1, big ? '#2f6a5c' : lamps, 0.05]] as const) { const g = kit.group(dress, x, 0, z); g.scale.set(k, k * 0.98, 1); door(g, 0, c, true) } if (!big) { kit.box(dress, '#fff8ea', 0.05, 1.4, 0.04, x, 0, 0.11); kit.box(dress, '#fff8ea', 0.9, 0.05, 0.04, x, 0.95, 0.11) } else for (const s of [-1, 1]) kit.ball(dress, '#d9a02e', 0.05, x + s * 0.1, 0.6, 0.13) }
    towers.forEach((g, i) => { const h = H + (i ? 1.5 : 0.7), r = 0.95, roof = '#4f9a86'; kit.disk(g, i ? '#ecd3b4' : CREAM, r, h, 0, 0, 0, r, 20); kit.disk(g, STONE, r + 0.06, 0.36, 0, 0, 0, r + 0.04, 20); for (const y of [2.2, 4.2, 6.2]) for (const a of [-0.5, 0.35]) { const w = kit.group(g, Math.sin(a) * r, y, Math.cos(a) * r); w.rotation.y = a; kit.box(w, STONE, 0.42, 0.95, 0.07); kit.box(w, lamps, 0.3, 0.8, 0.1, 0, 0.07, 0) } kit.disk(g, STONE, r + 0.12, 0.14, 0, h, 0, r + 0.18, 20)
      kit.lathe(g, roof, i ? [[1.12, 0], [1.02, 0.3], [0.62, 0.85], [0.4, 1.5], [0.2, 2.2], [0, 2.9]] : [[1.08, 0], [1.2, 0.35], [1.12, 0.8], [0.7, 1.2], [0.3, 1.45], [0.16, 1.9], [0, 2.5]], 0, h + 0.14, 0, 20); kit.ball(g, '#d9a02e', 0.13, 0, h + (i ? 3.05 : 2.65), 0) })
    { // a gable that nobody could have drawn with a ruler
      const o: [number, number][] = [], arcs = 44; for (let i = 0; i <= arcs; i++) { const u = (i / arcs) * 2 - 1, y = 1.75 * Math.cos((u * Math.PI) / 2) ** 0.75 + 0.42 * Math.cos(u * Math.PI * 2.5) * (1 - u * u); o.push([u * 4.3, Math.max(0, y)]) }
      kit.cut(crown, STONE, [[-4.5, -0.1], ...o.map(([x, y]): [number, number] => [x * 1.04, y + 0.13]), [4.5, -0.1]], 0.5, 0, 0, 0); kit.cut(crown, CREAM, [[-4.3, -0.1], ...o, [4.3, -0.1]], 0.56, 0, 0, 0); kit.disk(crown, STONE, 0.62, 0.62, 0, 1.05, -0.31, 0.62, 28).rotation.x = Math.PI / 2; const eye = kit.disk(crown, lamps, 0.5, 0.68, 0, 1.05, -0.31, 0.5, 28); eye.rotation.x = Math.PI / 2; for (let i = 0; i < 4; i++) kit.box(crown, '#fff8ea', 0.04, 1, 0.04, 0, 1.05, 0.38).rotation.z = (i * Math.PI) / 4
    }

    // ---------- the drawing board ----------
    const desk = kit.live(root, DESK[0], Q, DESK[1]), board = kit.live(desk, 0, 0.68, 0); board.rotation.x = 0.34
    for (const s of [-1, 1]) { kit.rod(desk, '#7d5c3e', [s * 0.62, 0, 0.3], [s * 0.45, 0.68, 0], 0.035); kit.rod(desk, '#7d5c3e', [s * 0.62, 0, -0.35], [s * 0.45, 0.68, 0], 0.035) } kit.box(board, '#a8825a', 1.7, 0.05, 1.05, 0, -0.05, 0); kit.box(board, '#fdfaf0', 1.55, 0.012, 0.9, 0, 0, 0); for (const [x, z, w, d] of [[0.45, -0.1, 0.5, 0.012], [0.45, -0.34, 0.5, 0.012], [0.2, -0.22, 0.012, 0.25], [0.7, -0.22, 0.012, 0.25]]) kit.box(board, '#8a90a0', w, 0.004, d, x, 0.012, z) // a box: that is his house
    kit.box(root, '#8a6846', 1.3, 0.22, 0.5, DESK[0], Q, DESK[1] - 0.8)
    const ruler = kit.live(board, -0.05, 0.02, 0.13), bent = kit.live(ruler), stiff = kit.live(ruler); kit.box(stiff, '#e0b54a', 1.3, 0.02, 0.09); kit.tube(bent, '#e0b54a', Array.from({ length: 14 }, (_, i): [number, number, number] => [-0.65 + i * 0.1, 0.02 + 0.03 * Math.sin(i), 0.13 * Math.sin(i * 1.05)]), 0.03)
    const he = worker(kit, root, { coat: '#3b4458', trousers: '#2b3040', hair: '#4a3326', size: 2.1 }), pencil = kit.live(root); kit.rod(pencil, '#c8443a', [0, 0.05, 0], [0, 0.34, 0], 0.02); kit.cone(pencil, '#e9d2a0', 0.02, 0.05, 0, 0.05, 0, 8).rotation.x = Math.PI
    kit.disk(he.head, '#22242e', 0.092, 0.11, 0, 0.115, -0.01, 0.088); kit.disk(he.head, '#22242e', 0.13, 0.014, 0, 0.115, -0.005); kit.box(he.g, '#fbf6ea', 0.07, 0.1, 0.02, 0, 0.27, 0.078); kit.box(he.g, '#c8443a', 0.05, 0.025, 0.02, 0, 0.32, 0.085); kit.ball(he.head, '#eab48e', 0.018, 0, 0.045, 0.09)
    const tash = [-1, 1].map((s) => Array.from({ length: 13 }, (_, i) => { const b = kit.live(he.head); kit.ball(b, '#3a2518', lerp(0.019, 0.007, i / 12)); return { b, s, u: i / 12 } })).flat()
    const mason = worker(kit, root, { coat: '#c9803f', trousers: '#5d5348', hair: '#c8702e', hat: '#7a6a58', size: 1.75 }), boy = worker(kit, root, { coat: '#5d8a6a', trousers: '#4d4038', hair: '#e0b04a', size: 1.3 }), pot = kit.live(root); kit.disk(pot, '#b5563c', 0.12, 0.2, 0, 0, 0, 0.16)

    // ---------- the line that grows ----------
    const line = (pts: [number, number, number][]) => new T.CatmullRomCurve3(pts.map((p) => V(...p)), false, 'centripetal'), onBoard = (x: number, z: number) => { desk.updateMatrix(); board.updateMatrix(); return V(x, 0.03, z).applyMatrix4(board.matrix).applyMatrix4(desk.matrix) }
    const L0 = onBoard(-0.65, 0.06), L1 = onBoard(0.6, 0.06), wall = (x: number, y: number): [number, number, number] => [x, y, FRONT + 0.12], X = W / 2 - 1.12
    const stems = [
      { c: line([L0.toArray(), L1.toArray()] as [number, number, number][]), a: RULE + 0.3, b: BOLT - 0.5 },
      { c: line([L1.toArray() as [number, number, number], [-2.9, 1.7, 17.4], [-2.2, 1.0, 17], [-2.4, 0.42, 16.3], [-1.2, 0.4, 15.4], [-2.6, 0.4, 14.7], [-4.6, 0.4, 14.9], [-5.6, 0.42, 14], [-6.3, 0.5, 13.3], wall(-X, 1.2), wall(-X - 0.12, 2.6), wall(-X + 0.12, 4.2), wall(-X - 0.1, 5.8), wall(-X + 0.1, 7), wall(-X + 0.6, 7.65), wall(-X + 1.25, 7.55), wall(-X + 1.35, 7.1), wall(-X + 0.95, 7)]), a: BOLT, b: WRITE + 1.6 },
      { c: line([[-1.2, 0.4, 15.4], [0.6, 0.4, 15.9], [2.4, 0.4, 14.9], [4.6, 0.4, 15.3], [5.8, 0.42, 14], [6.3, 0.5, 13.3], wall(X, 1.2), wall(X + 0.12, 2.6), wall(X - 0.12, 4.2), wall(X + 0.1, 5.8), wall(X - 0.1, 7), wall(X - 0.6, 7.65), wall(X - 1.25, 7.55), wall(X - 1.35, 7.1), wall(X - 0.95, 7)]), a: BOLT + 0.75, b: WRITE + 2.1 },
    ].map((s, i) => { const n = i ? 260 : 40, m = new T.Mesh(new T.TubeGeometry(s.c, n, i ? 0.062 : 0.02, 7), i ? gold : kit.lit('#3a3f52')); m.userData.keep = m.userData.ghost = true; m.frustumCulled = false; root.add(m); return { ...s, m, n } })
    const PENS = JOBS.map((letters, i) => { const strokes = name.strokes.filter((s) => letters.includes(s.letter)); return writer(strokes, WRITE + i * 0.35, WROTE - (3 - i) * 0.3, 0.02) }), GROUPS = JOBS.map((l) => name.strokes.filter((s) => l.includes(s.letter)))
    const shade = new T.MeshStandardMaterial({ color: '#7a3f22', roughness: 0.9 }), inks = PENS.flatMap((p, i) => [[gold, 0.072, 8, 0], [shade, 0.112, 0, -0.035]].map(([m, half, round, z]) => ({ i, b: band(name.group, GROUPS[i], p.starts, m as T.Material, { half: half as number, round: round as number, z: z as number, step: 0.025 }) })))
    // Leaves along the stems, and flowers where something ends.
    const sprout = (at: T.Vector3, turn: number, when: number, big: number, flower: string | null) => {
      const g = kit.live(root); g.position.copy(at); g.rotation.z = turn
      if (flower) { for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU, b = kit.ball(g, flower, 0.115, Math.cos(a) * 0.12, Math.sin(a) * 0.12, 0.03, 0.062, 0.03); b.rotation.z = a } kit.ball(g, '#f6d25a', 0.07, 0, 0, 0.07, 0.07, 0.04) } else { kit.ball(g, leafy, 0.17, 0.17, 0, 0, 0.065, 0.025); kit.ball(g, '#7fb56a', 0.12, 0.16, 0.01, 0.018, 0.022, 0.014) }
      return { g, when, big, flower: !!flower }
    }
    const buds = [...stems.slice(1).flatMap((s, j) => Array.from({ length: 30 }, (_, i) => { const u = (i + 1) / 31, p = s.c.getPointAt(u), d = s.c.getTangentAt(u), flat = p.z > FRONT + 0.3, side = i % 2 ? 1 : -1; const b = sprout(p, flat ? 0 : Math.atan2(d.y, d.x) + side * 0.95, lerp(s.a, s.b, u) + 0.12, 1 + 0.3 * dice(i, j), i % 7 === 6 && !flat ? '#d8483c' : null); if (flat) { b.g.rotation.set(0, Math.atan2(-d.z, d.x) + side * 0.95, 0.3); b.g.position.y += 0.03 } return b })),
      ...stems.slice(1).map((s, j) => sprout(s.c.getPointAt(1).add(V(0, 0, 0.05)), 0, s.b + 0.1 + j * 0.05, 2.1, '#d8483c')),
      ...GROUPS.flatMap((g, i) => g.flatMap((s, j) => { const end = s.at(1), w = s.way(1), p = name.put(end.x, end.y, 0.05), when = PENS[i].when(PENS[i].starts[j] + s.long); return s.long < 0.75 ? [] : [sprout(p, 0, Math.max(when, BLOOM - 1.2 + end.x * 0.12 + 0.4), 0.86, ['#d8483c', '#e8857a'][j % 2]), sprout(p.clone().add(V(0, 0, -0.06)), Math.atan2(w.y, w.x) + 0.7, when + 0.1, 0.75, null)] }))]

    const B = 60 / 168, WALTZ = '67:1 72:1 76:1 79:2 76:1 77:1 74:1 71:1 74:2 67:1 69:1 72:1 77:1 81:2 77:1 76:1 72:1 74:1 72:3'
    const plop = (at: number, k: number): Cue => [at, () => sound.note(k, { voice: 'glass', dur: 0.4, vol: 0.055 })]
    return {
      seconds: END,
      cues: [
        [RULE + 0.3, () => sound.hiss({ from: 3200, to: 3600, dur: 1.3, vol: 0.045 })], [BOLT - 0.4, () => sound.note(72, { voice: 'wood', dur: 0.1, vol: 0.16 })], [BOLT, () => sound.glide(300, 1100, { dur: 0.6, vol: 0.08, type: 'triangle' })], [3.55, () => sound.glide(500, 180, { dur: 0.35, vol: 0.09, type: 'triangle' })],
        // A waltz, made up for this, since nothing here can walk straight.
        [WRITE - 0.4, () => sound.tune(WALTZ, { bpm: 168, voice: 'organ', vol: 0.06 })], ...beat(WRITE - 0.4, B, 21, (i) => { const c = [48, 43, 43, 53, 48, 43, 48][Math.floor(i / 3)]; if (i % 3) { sound.note(c + 12, { voice: 'wood', dur: 0.12, vol: 0.07 }); sound.note(c + 16, { voice: 'wood', dur: 0.12, vol: 0.06 }) } else sound.note(c, { voice: 'wood', dur: 0.25, vol: 0.15 }) }),
        ...buds.filter((b) => b.flower).map((b, i): Cue => plop(b.when, [84, 88, 91, 96, 93, 88][i % 6])), [WRITE + 0.3, () => sound.hiss({ from: 400, to: 1300, dur: 2.2, vol: 0.08 })],
        ...[BLOOM, BLOOM + 0.35].map((s, i): Cue => [s, () => { sound.glide(150 + i * 40, 520 + i * 90, { dur: 0.45, vol: 0.1, type: 'triangle' }); sparks.burst([i ? W / 2 : -W / 2, H + 1.5, Z], { n: 24, colors: ['#4f9a86', '#d9a02e', '#f3e4c3'], up: 1.6, size: 0.07 }) }]), [BLOOM + 0.7, () => { sound.glide(120, 420, { dur: 0.5, vol: 0.1, type: 'triangle' }) }], chord(sound, BLOOM + 1.1, [48, 55, 60, 64, 67, 72], { dur: 2.4 }),
        [TASH - 0.75, () => sound.tune('64:.5 64:.5', { bpm: 260, voice: 'wood', vol: 0.12 })], [TASH, () => { sound.glide(260, 980, { dur: 0.22, vol: 0.12, type: 'triangle' }) }], [TASH + 0.3, () => { sound.glide(300, 1240, { dur: 0.25, vol: 0.12, type: 'triangle' }) }], [16.4, () => sound.tune('67:1 72:1 76:1 84:3', { bpm: 240, voice: 'glass', vol: 0.1 })], chord(sound, 17.05, [48, 60, 64, 67], { dur: 1.7 }),
      ],
      shots: [
        { at: 0, turn: 8, pitch: 22, near: 0.066, target: [DESK[0] + 0.05, 1.25, DESK[1] - 0.2] }, { at: BOLT - 0.1, turn: 3, pitch: 22, near: 0.066, target: [DESK[0] + 0.15, 1.25, DESK[1] - 0.2] }, { at: 3.9, turn: 4, pitch: 22, near: 0.17, target: [-2.8, 1.5, 15.6] }, { at: WRITE + 1.4, turn: -5, pitch: 11, near: 0.33, target: [-0.6, 4, 14] }, { at: BLOOM + 0.2, turn: 5, pitch: 9, near: 0.4, target: [0, 5, 14] },
        { at: 13.3, turn: 3, pitch: 9, near: 0.41, target: [0, 5.1, 14] }, { at: TASH - 0.35, turn: 6, pitch: 7, near: 0.062, target: [DESK[0] + 1.45, 1.35, DESK[1] + 0.9] }, { at: 16.2, turn: 0, pitch: 7, near: 0.062, target: [DESK[0] + 1.45, 1.35, DESK[1] + 0.9] }, { at: 17.6, turn: 0, pitch: 9, near: 0.4, target: [0, 5, 14] }, { at: END, turn: 0, pitch: 9, near: 0.41, target: [0, 5, 14] },
      ],
      light: (t) => ({ night: lerp(0.08, 0.55, ramp(t, 9, 13)), sky: ['#7f8fd0', '#ffd6a0'], sun: '#ffc489', much: 0.9 * hold(t, 0, 0.8, END - 0.9, END) }),
      play(t) {
        // One line with a ruler. It holds still for half a second.
        const draw = part(t, RULE + 0.3, BOLT - 0.5), wig = hold(t, BOLT - 0.4, BOLT - 0.1, BOLT + 0.6, BOLT + 0.9)
        stems.forEach(({ m, n, a, b }, i) => { const k = i ? smooth(part(t, a, b)) * 0.6 + 0.4 * part(t, a, b) : draw; m.visible = k > 0.001 && (i > 0 || t < WRITE); m.geometry.setDrawRange(0, Math.floor(k * n) * 7 * 6) }); stems[0].m.position.y = 0.02 * wig * Math.sin(t * 40)
        const soft = ramp(t, BOLT + 0.5, BOLT + 0.7); stiff.visible = soft < 0.5; bent.visible = soft >= 0.5; bent.scale.set(1, 1, 1 + 0.6 * boing(t, BOLT + 0.6, 22, 4)); ruler.position.y = 0.02 + 0.06 * wig
        inks.forEach(({ i, b }) => b.shown(t < WRITE ? -1 : PENS[i].far(t)))
        buds.forEach(({ g, when, big, flower }) => { const k = part(t, when, when + 0.45); g.visible = k > 0; g.scale.setScalar(Math.max(0.01, big * pop(k) * (1 + (flower ? 0.12 * boing(t, BLOOM + 1.1, 12, 3) : 0)))) })
        // Plaster from below, then turrets, then the gable.
        const c = ramp(t, WRITE + 0.2, WRITE + 2.6), up = (g: T.Object3D, at: number) => { const k = part(t, at, at + 0.55); g.visible = k > 0; g.scale.set(1, Math.max(0.01, pop(k)), 1) }
        coat.visible = c > 0; coat.scale.y = Math.max(0.01, c); up(dress, WRITE + 0.3); up(towers[0], BLOOM - 0.1); up(towers[1], BLOOM + 0.25); up(crown, BLOOM + 0.6)
        // The architect: he draws, he looks after it, he goes to have a word with it.
        const hand = onBoard(lerp(-0.65, 0.6, draw), 0.06), far = ramp(t, 3.6, 4.7), turn = ramp(t, TASH - 1.2, TASH - 0.8); he.g.position.set(lerp(DESK[0] + lerp(-0.25, 0.3, draw), DESK[0] + 1.45, far), Q + 0.22 * (1 - ramp(t, 3.5, 3.7)), lerp(DESK[1] - 0.8, DESK[1] + 0.9, far)); if (far > 0 && far < 1) he.g.position.x += 0.75 * hop(far, 0, 1)
        he.g.rotation.y = t < BOLT ? 0 : lerp(lerp(1.1 * ramp(t, BOLT, BOLT + 0.3), Math.PI, far), TAU, turn); he.walk(t * 13, far > 0 && far < 1 ? 0.6 : 0); he.g.rotation.x = 0.12 * (1 - ramp(t, BOLT, BOLT + 0.2)); he.head.rotation.x = 0.12 * (1 - ramp(t, BOLT, BOLT + 0.2)) - 0.35 * hold(t, 4.8, 5.4, TASH - 1.3, TASH - 1)
        if (t < BOLT) { he.armR.rotation.x = -1.35; he.armL.rotation.x = -1.2; he.armR.rotation.z = 0.35 - 0.3 * draw } else { const huff = hold(t, 5.2, 5.6, 9, 9.6); he.armR.rotation.x = -0.5 * huff - 2.6 * hold(t, BOLT, BOLT + 0.2, 3.4, 3.7) - 2.2 * hold(t, 9.6, 9.9, 12, 12.6); he.armL.rotation.x = he.armR.rotation.x; he.armR.rotation.z = 0.7 * huff; he.armL.rotation.z = -0.7 * huff }
        he.g.rotation.x *= t < BOLT ? 0.3 : 1; pencil.visible = t < BOLT + 0.15; pencil.position.copy(hand); pencil.rotation.set(-0.35, 0, -0.35)
        // Straight, straight, straight, and then not.
        tash.forEach(({ b, s, u }) => { const at = TASH + (s > 0 ? 0.3 : 0), k = Math.max(0, pop(part(t, at, at + 0.5))) * (1 + 0.3 * boing(t, at + 0.4, 18, 4)), long = 0.15, bend = k * 7.2; let x = 0, y = 0, a = 0; const n = 14; for (let i = 0; i < n * u; i++) { a = bend * Math.max(0, i / n - 0.25) ** 1.25; x += (Math.cos(a) * long * (1 + 0.45 * k)) / n; y += (Math.sin(a) * long * (1 + 0.45 * k)) / n } b.position.set(s * (0.008 + x), 0.022 + y, 0.093 - 0.16 * x * (1 - 0.4 * k)) })
        const wow = hold(t, 15.5, 15.7, 17.2, 17.6), bow = hop(t, 17.3, 18.3); if (t > TASH) { he.armL.rotation.x = he.armR.rotation.x = -0.15 - 0.4 * wow; he.armL.rotation.z = -1.5 * wow; he.armR.rotation.z = 1.5 * wow; he.g.rotation.x = 0.55 * bow }
        // The mason watches with the boy, and is the first to notice.
        const near = ramp(t, 12.6, 13.6); mason.g.position.set(lerp(-7.2, DESK[0] + 2.35, near), Q, lerp(16.6, DESK[1] + 0.75, near)); mason.g.rotation.y = near > 0 && near < 1 ? 1.4 : t < 12.6 ? (t < WRITE ? 1.3 : 2.6) : -1.15 + 0.9 * ramp(t, 16.2, 16.6); mason.walk(t * 13, near > 0 && near < 1 ? 0.6 : 0); if (near === 1) mason.armR.rotation.x = -1.75 * hold(t, TASH - 0.95, TASH - 0.7, 16, 16.4)
        boy.g.position.set(3.2, Q, 17.3); boy.g.rotation.y = lerp(Math.PI + 0.5, 0.2, ramp(t, 12, 12.6)); boy.armL.rotation.x = boy.armR.rotation.x = -2.8 * hold(t, BLOOM, BLOOM + 0.3, 13, 13.4) - 2.8 * hold(t, 17.4, 17.6, 19, 20); boy.g.position.y += 0.2 * (hold(t, BLOOM, BLOOM + 0.3, 12.6, 13) + hold(t, 17.3, 17.5, 18.6, 18.9)) * Math.abs(Math.sin(t * 8)); pot.position.set(3.9, Q, 17.3)
      },
    }
  },
})
