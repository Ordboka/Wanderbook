import * as T from 'three'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp, smooth } from '@/engine/ease'
import { defineFinale } from '@/engine/party'
import { V, beat, blanket, chord, crowd, ground, mould, pace } from '@/engine/stagecraft'
import { doll, limb } from '../../more-romsdal/parts'
import { bare, clear, grip, hound, inkAt, isTall, seen, spelt } from '../stage'

export const title = 'Ten øre more for a fox'

const FOX = ['...............#.#.', '...............###.', '..##..........####.', '.####.........#####', '.#####.......######', '..####..##########.', '...###############.', '....#############..', '.....###########...', '.....####...####...', '.....##.#...#.##...', '.....#..#...#..#...', '.....#..#...#..#...']

export default defineFinale({
  text: 'A knitter from Selbu remembered what a pair of mittens paid before the war: 80 to 90 øre. With animals in the pattern it was ten øre more, preferably moose, foxes and dogs. Sheep are not mentioned.',
  source: 'https://cdn.shopify.com/s/files/1/0832/4422/0713/files/Selbu_Mittens-excerpt.pdf',

  // Straight from the sheep to the needles: four knitters, two sheep that get thinner with every letter, and a fox who would like to be in the pattern.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage, tall = isTall(), GO = 0.7, NAMED = 9.5, POSE = 10.4, DONE = 12.4, COLD = 12.9, IDEA = 13.9, DRESS = 15.3, END = 19.2, DEEP = 0.46 // so that the meadow covers the woods
    const S = tall ? 1.3 : 1.4, CELL = 0.106, ROW = 0.108, EDGE = 5, word = ground(stage, spelt(tall), { at: V(), wide: 5 }), LW = word.wide * S, LH = word.tall * S, NAME = Math.round(LW / CELL) + 6, COLS = NAME + 22, ROWS = Math.round(LH / ROW) + 2 * EDGE
    const WIDE = COLS * CELL, HIGH = ROWS * ROW, MID = V(tall ? 9.2 : 8.75, 0, tall ? 10.2 : 9.7), X0 = MID.x - WIDE / 2, Z0 = MID.z - HIGH / 2, Z1 = MID.z + HIGH / 2; clear(stage, [0, 6, 18.5, 16], 'jamtland')
    const mown = (x: number, z: number) => { let s = 0; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) s += bare(x + i * 0.55, z + j * 0.45); return s / 9 }, field = (x: number, z: number) => mown(x, z) + DEEP, soft = (x: number, z: number) => field(x, z) + 0.1

    // ---------- a summer meadow, and the knitting that spreads over it ----------
    blanket(root, new T.MeshStandardMaterial({ color: '#739c48', roughness: 0.95, flatShading: true }), mown, { at: [8.9, 10.1], wide: 17.8, deep: 10.4, over: DEEP }).spread(1)
    const flowers = crowd(root, mould((g) => { kit.rod(g, '#4f8a3a', [0, 0, 0], [0, 0.07, 0], 0.006); kit.ball(g, '#ffffff', 0.024, 0, 0.08, 0, 0.012) }), 150), q = new T.Quaternion(), p = V(), a = V(), b = V(), UP = V(0, 1, 0)
    for (let i = 0; i < flowers.n; i++) { const w = dice(i, 1) * TAU, r = Math.sqrt(dice(i, 2)); p.set(8.9 + Math.cos(w) * r * 8, 0, 10.1 + Math.sin(w) * r * 4.6); const under = p.z > Z0 - 0.1 && p.z < Z1 + 0.1 && p.x > X0 - 0.1; p.y = field(p.x, p.z); flowers.put(i, p, q.identity(), under ? 0 : 1.1); flowers.tint(i, ['#ffffff', '#ffe36a', '#d98ac0'][i % 3]) } flowers.send()
    const ink = inkAt(word.strokes), dark = (c: number, r: number) => {
      const e = Math.min(r, ROWS - 1 - r); if (c === 0 || c === COLS - 1 || e === 0) return true; if (e === 1) return c % 2 === 0; if (e === 2) return c % 4 === 1; if (e < EDGE - 1) return false
      if (c < NAME) return ink(((c - 3 + 0.5) * CELL - LW / 2) / S, (HIGH / 2 - (r + 0.5) * ROW) / S) < 0.079
      return FOX[r - Math.floor((ROWS - FOX.length) / 2)]?.[c - NAME] === '#'
    }
    const stitches = crowd(root, mould((g) => { for (const s of [-1, 1]) { const m = kit.box(g, '#ffffff', 0.05, 0.03, 0.122, s * 0.026, 0, 0); m.rotation.y = s * 0.42 } }), COLS * ROWS, new T.MeshStandardMaterial({ roughness: 1 })); stitches.mesh.receiveShadow = true
    for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) { const i = c * ROWS + r, x = X0 + (c + 0.5) * CELL, z = Z0 + (r + 0.5) * ROW, h = soft(x, z); a.set(1, (soft(x + 0.1, z) - soft(x - 0.1, z)) / 0.2, 0).normalize(); b.set(0, (soft(x, z + 0.1) - soft(x, z - 0.1)) / 0.2, 1).normalize(); p.crossVectors(b, a); q.setFromUnitVectors(UP, p); stitches.put(i, p.set(x, h, z), q); stitches.tint(i, dark(c, r) ? (i % 3 ? '#1e1d24' : '#26252d') : i % 3 ? '#fbf7ec' : '#efe9da') } stitches.send()
    const under = new T.BufferGeometry(), pos: number[] = [], ix: number[] = [], M = 14; for (let c = 0; c <= COLS; c++) for (let k = 0; k <= M; k++) { const z = k === 0 ? Z0 - 0.05 : k === M ? Z1 + 0.05 : lerp(Z0 - 0.02, Z1 + 0.02, (k - 1) / (M - 2)), x = X0 + c * CELL; pos.push(x, k % M ? soft(x, z) - 0.004 : field(x, z) - 0.1, z); if (c < COLS && k < M) { const n = c * (M + 1) + k; ix.push(n, n + 1, n + M + 1, n + 1, n + M + 2, n + M + 1) } } under.setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setIndex(ix).computeVertexNormals(); const cloth = new T.Mesh(under, new T.MeshStandardMaterial({ color: '#8d8982', roughness: 1, side: T.DoubleSide })); cloth.userData.keep = cloth.userData.ghost = true; cloth.frustumCulled = false; root.add(cloth)

    // ---------- needles as long as a flagpole, and somebody at every end ----------
    const REACH = HIGH / 2 + 0.62, needles = [0, 1].map(() => { const g = kit.live(root); kit.rod(g, '#d9a860', [0, 0, -REACH], [0, 0, REACH], 0.036); for (const s of [-1, 1]) kit.ball(g, '#c8372d', 0.07, 0, 0, s * REACH); return g }), loops = crowd(root, new T.TorusGeometry(0.055, 0.02, 6, 12), ROWS, new T.MeshStandardMaterial({ roughness: 1 }))
    const LOOKS = [{ coat: '#c8553d', skirt: '#24365c', hair: '#c9cacc' }, { coat: '#3f6f9a', trousers: '#3b3f4a', hair: '#6d4630' }, { coat: '#e0b04a', skirt: '#7a2f2a', hair: '#d9b36a' }, { coat: '#5b7a4a', trousers: '#4a3a30', hair: '#2b2024' }], folk = LOOKS.map(({ coat, ...rest }, i) => { const g = doll(kit, root, coat, rest); g.scale.setScalar(1.35); return { g, arms: [-1, 1].map((s) => limb(kit, g, coat, s)), n: i % 2, side: i < 2 ? 1 : -1 } }) // the first two stand in front

    // ---------- the suppliers ----------
    const flock = ['#fbf6ea', '#26242c'].map((wool, i) => {
      const g = kit.live(root), skin = ['#efc4b0', '#a58a80'][i], face = ['#e8d6c6', '#38343c'][i], other = ['#26242c', '#fbf6ea'][i]; g.scale.setScalar(1.75); const feet = [-1, 1].flatMap((s) => [-1, 1].map((e) => { const l = kit.live(g, s * 0.055, 0.17, e * 0.1); kit.rod(l, face, [0, 0.03, 0], [0, -0.14, 0], 0.018); kit.disk(l, '#2a2326', 0.024, 0.035, 0, -0.17, 0, 0.02, 8); return l })); kit.ball(g, skin, 0.1, 0, 0.25, 0, 0.095, 0.175)
      const fleece = kit.live(g, 0, 0.27, -0.01); for (let k = 0; k < 26; k++) { const y = 1 - (2 * (k + 0.5)) / 26, r = Math.sqrt(1 - y * y), w = k * 2.4; kit.ball(fleece, wool, 0.085, Math.cos(w) * r * 0.13, y * 0.11, Math.sin(w) * r * 0.18) } kit.ball(fleece, wool, 0.15, 0, 0, 0, 0.14, 0.2)
      const head = kit.live(g, 0, 0.37, 0.2); kit.rod(g, skin, [0, 0.27, 0.12], [0, 0.36, 0.2], 0.045); kit.ball(head, face, 0.06, 0, 0, 0.03, 0.062, 0.09); kit.ball(head, wool, 0.045, 0, 0.055, -0.01, 0.035, 0.045); for (const s of [-1, 1]) { const ear = kit.ball(head, face, 0.045, s * 0.085, 0.015, -0.01, 0.018, 0.022); ear.rotation.z = -s * 0.35; kit.ball(head, '#ffffff', 0.021, s * 0.04, 0.03, 0.082); kit.ball(head, '#17131a', 0.012, s * 0.044, 0.03, 0.1) } kit.ball(head, '#d98a90', 0.014, 0, -0.012, 0.118)
      const jumper = kit.live(g, 0, 0.25, 0); kit.ball(jumper, other, 0.13, 0, 0, 0, 0.125, 0.185); for (const z of [-0.115, 0.115]) { kit.ring(jumper, wool, 0.103, 0.011, 0, 0, z); for (let k = 0; k < 12; k++) kit.ball(jumper, wool, 0.011, Math.cos((k / 12) * TAU) * 0.121, Math.sin((k / 12) * TAU) * 0.117, z * 0.65) } kit.rod(jumper, wool, [0, 0.05, 0.13], [0, 0.095, 0.185], 0.058)
      for (const s of [-1, 1]) for (let k = 0; k < 8; k++) { const w = (k / 8) * TAU + TAU / 16, m = kit.ball(jumper, wool, 0.012, s * 0.128, Math.sin(w) * 0.042, Math.cos(w) * 0.042, 0.032, 0.012); m.rotation.x = Math.PI / 2 - w } for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) kit.disk(jumper, wool, 0.032, 0.05, x * 0.055, -0.15, z * 0.1, 0.034, 10)
      return { g, feet, fleece, head, jumper }
    })
    const SEG = 16, yarn = [0, 1].map((i) => crowd(root, new T.CylinderGeometry(0.018, 0.018, 1, 6), SEG, new T.MeshStandardMaterial({ color: ['#fbf6ea', '#26242c'][i], roughness: 1 })))
    const fox = hound(kit, root, { coat: '#d9682a', bushy: true }); fox.g.scale.setScalar(1.75)

    const done = (t: number) => (t < NAMED ? NAME * pace(t, GO, NAMED, 0.07) : NAME + (COLS - NAME) * pace(t, POSE, DONE, 0.12)), front = (t: number) => X0 + Math.max(1, done(t)) * CELL, busy = (t: number) => Math.max(hold(t, GO - 0.4, GO, NAMED - 0.1, NAMED + 0.1), hold(t, POSE - 0.2, POSE, DONE, DONE + 0.2), 1.4 * hold(t, IDEA + 0.3, IDEA + 0.5, DRESS - 0.2, DRESS))
    const FX = X0 + (NAME + 9.5) * CELL, FZ = Z1 + 1.55, stand = [0, 1].map((i) => V(X0 + (NAME - 9 - i * 12) * CELL, 0, Z1 + 1.45 + 0.1 * i)), wide: [number, number, number] = [MID.x, 1.45, MID.z + 0.35], first = V(X0 + 0.35, field(X0, Z1) + 0.4, Z1 + 0.4), cold: [number, number, number] = [stand[0].x - 0.35, field(stand[0].x, stand[0].z) + 0.42, stand[0].z - 0.1], pose: [number, number, number] = [FX - 0.15, field(FX, FZ) + 0.3, FZ - 1.25]
    const TUNE = '67:.5 71:.5 74:.5 72:.5 71:.5 69:.5 71:1 | 69:.5 72:.5 76:.5 74:.5 72:.5 71:.5 69:1', baa = (n: number, dur = 0.5) => { for (let i = 0; i < 7; i++) sound.note(n - (i > 4 ? 1 : 0), { voice: 'brass', dur: dur / 7 * 0.7, vol: 0.075, delay: (i * dur) / 7 }) }
    return {
      seconds: END,
      cues: [
        [0.15, () => baa(58)], ...beat(GO - 0.3, 0.15, 61, (i) => sound.note(i % 2 ? 88 : 84, { voice: 'wood', dur: 0.03, vol: 0.075 })), ...beat(GO, 4 * 0.545, 4, (i) => { sound.tune(i % 2 ? TUNE.split('|')[1].trim() : TUNE.split('|')[0].trim(), { bpm: 110, voice: 'wood', vol: 0.09 }); [43, 50].forEach((n) => sound.note(n + (i % 2 ? 2 : 0), { voice: 'wood', dur: 0.8, vol: 0.09 })) }), ...beat(GO + 1.09, 4 * 0.545, 4, (i) => sound.note(i % 2 ? 50 : 55, { voice: 'wood', dur: 0.8, vol: 0.08 })),
        chord(sound, NAMED, [55, 59, 62, 67], { dur: 0.8, vol: 0.05 }), ...beat(NAMED + 0.1, 0.1, 7, (i) => sound.note(60 + i, { voice: 'wood', dur: 0.04, vol: 0.05 })), ...beat(POSE - 0.1, 0.11, 22, (i) => sound.note(i % 2 ? 88 : 84, { voice: 'wood', dur: 0.03, vol: 0.085 })), [POSE, () => sound.tune('62:.5 66:.5 69:.5 74:1 73:.5 74:1', { bpm: 130, voice: 'brass', vol: 0.06 })], [DONE, () => sound.tune('74:.5 78:.5 81:1', { bpm: 220, voice: 'bell', vol: 0.07 })],
        [COLD, () => { sound.hiss({ from: 500, to: 1500, dur: 0.9, vol: 0.09 }) }], ...beat(COLD + 0.1, 0.06, 26, (i) => sound.note(i % 2 ? 96 : 95, { voice: 'wood', dur: 0.02, vol: 0.05 })), [COLD + 0.4, () => baa(63, 0.6)], [IDEA, () => sound.note(83, { voice: 'bell', dur: 0.5, vol: 0.08 })], ...beat(IDEA + 0.3, 0.05, 21, (i) => sound.note(84 + (i % 2) * 4 + i * 0.4, { voice: 'wood', dur: 0.02, vol: 0.09 })),
        ...[0, 1].flatMap((i) => [[DRESS + 0.3 * i, () => sound.glide(700, 260, { dur: 0.16, vol: 0.1 })], [DRESS + 0.32 + 0.3 * i, () => { sound.note(67 + 4 * i, { voice: 'wood', dur: 0.6, vol: 0.15 }); const at = stand[i]; sparks.burst(V(at.x, field(at.x, at.z) + 0.6, at.z), { n: 14, colors: ['#fbf6ea', '#26242c', '#e2b04a'], up: 1.2, speed: 0.8, size: 0.045 }) }]] as [number, () => void][]),
        [DRESS + 1.1, () => { perform('stiklestad', 'golden'); baa(62, 0.5) }], [DRESS + 1.35, () => baa(55, 0.6)], [DRESS + 1.2, () => sound.tune('67:.5 71:.5 74:.5 79:.5 78:.5 79:1.5', { bpm: 170, voice: 'wood', vol: 0.1 })], chord(sound, DRESS + 2.1, [43, 55, 59, 62, 67], { dur: 1.7 }),
      ],
      shots: seen(tall, [
        { at: 0, turn: 20, pitch: 27, near: 0.066, target: [first.x + 0.25, first.y, first.z + 0.3] }, { at: GO + 0.8, turn: 18, pitch: 30, near: 0.078, target: [first.x + 0.7, first.y, first.z + 0.2] }, { at: 3.2, turn: 10, pitch: 44, near: 0.17, high: 0.19, target: [X0 + WIDE * 0.32, 1.45, MID.z + 0.4] }, { at: 6, turn: 2, pitch: 53, near: 0.24, high: 0.26, target: [MID.x - 0.8, 1.45, MID.z + 0.35] }, { at: NAMED, turn: 0, pitch: 55, near: 0.265, high: 0.27, target: wide }, { at: NAMED + 0.4, turn: 0, pitch: 55, near: 0.265, high: 0.27, target: wide },
        { at: POSE + 0.8, turn: 2, pitch: 42, near: 0.112, target: pose }, { at: DONE + 0.4, turn: 2, pitch: 42, near: 0.108, target: pose }, { at: COLD + 0.7, turn: -4, pitch: 30, near: 0.082, target: cold }, { at: DRESS + 0.9, turn: -4, pitch: 30, near: 0.082, target: cold }, { at: DRESS + 2.4, turn: 0, pitch: 54, near: 0.265, high: 0.27, target: wide }, { at: END, turn: 0, pitch: 53, near: 0.275, high: 0.275, target: wide },
      ]),
      light: () => ({ sky: ['#6fb4e8', '#dff0f4'], sun: '#fff3d8', much: 0.5 }),
      play(t) {
        const n = done(t), x = front(t), full = Math.floor(n), work = busy(t), click = Math.sin(t * 21) * work, y = (z: number) => soft(x, z) + 0.13, tilt = Math.atan2(y(Z0) - y(Z1), HIGH), mid = (y(Z0) + y(Z1)) / 2
        stitches.mesh.count = Math.max(ROWS, full * ROWS); under.setDrawRange(0, Math.max(1, full) * M * 6)
        needles.forEach((g, i) => { g.position.set(x + 0.05 + 0.09 * i, mid + 0.05 * i + 0.03 * (i ? click : -click), MID.z); g.rotation.set(tilt, (i ? 1 : -1) * (0.045 + 0.03 * click), 0, 'YXZ'); g.updateMatrix() })
        for (let r = 0; r < ROWS; r++) { const z = Z0 + (r + 0.5) * ROW; p.set(0, 0, z - MID.z).applyMatrix4(needles[0].matrix); loops.put(r, p, q.identity(), 1); loops.tint(r, dark(Math.min(COLS - 1, full), r) ? '#1e1d24' : '#fbf7ec') } loops.send()

        const seenIt = hold(t, IDEA - 0.3, IDEA, DRESS + 1.2, DRESS + 1.7), party = ramp(t, DRESS + 1.2, DRESS + 1.5)
        folk.forEach(({ g, arms, n: k, side }, i) => {
          p.set(0, 0, side * (REACH - 0.1)).applyMatrix4(needles[k].matrix); g.position.set(p.x + (k ? 0.3 : -0.24), 0, p.z + side * 0.16); g.position.y = field(g.position.x, g.position.z) + 0.035 * Math.abs(Math.sin(t * 8 + i)) * Math.max(work, party); g.rotation.set(0, (side > 0 ? Math.PI : 0) + (side > 0 ? 0.9 : -0.6) * seenIt * (k ? 1 : 0.8) + 0.05 * click, 0.05 * Math.sin(t * 5 + i) * party); g.updateMatrix(); const inv = g.matrix.clone().invert()
          arms.forEach((m, j) => { b.set(0, 0, side * (REACH - 0.02 - 0.2 * j)).applyMatrix4(needles[k].matrix).applyMatrix4(inv); m.scale.setScalar(1); grip(m, b); if (j === (k ? 1 : 0) && party > 0) { m.rotation.set(-2.7 * party, 0, (j ? 1 : -1) * 0.3 + 0.3 * Math.sin(t * 9 + i)); m.scale.setScalar(1) } })
        })

        // Every stitch comes off somebody's back.
        const used = n / COLS, end = part(t, DONE, DONE + 0.5)
        flock.forEach((s, i) => {
          const goal = stand[i], sx = Math.min(goal.x, x + (i ? -0.8 : 1.35)), walk = (t > GO && t < NAMED + 0.2 && sx < goal.x ? 1 : 0) * Math.min(1, (t - GO) / 0.5), shake = hold(t, COLD, COLD + 0.2, DRESS + 0.3 * i, DRESS + 0.35 + 0.3 * i), on = DRESS + 0.3 * i, proud = ramp(t, on + 0.4, on + 0.7)
          s.g.position.set(sx + 0.012 * Math.sin(t * 70 + i) * shake, 0, goal.z); s.g.position.y = field(sx, goal.z) + 0.03 * Math.abs(Math.sin(t * 9 + i)) * walk + 0.28 * hop(t, on + 0.35, on + 0.75) + 0.16 * hop(t, on + 1.5, on + 1.85); s.g.rotation.y = lerp(1.35, i ? 0.75 : -0.45, ramp(t, DONE, COLD + 0.3)) + 0.25 * Math.sin((t - on) * 5) * proud * (1 - ramp(t, END - 1, END))
          s.feet.forEach((l, k) => (l.rotation.x = 0.55 * walk * Math.sin(t * 13 + i + (k === 0 || k === 3 ? 0 : Math.PI)))); s.fleece.visible = used < 0.995; s.fleece.scale.setScalar(lerp(1.28, 0.56, used)); s.fleece.position.y = lerp(0.36, 0.25, used)
          s.head.position.z = lerp(0.32, 0.2, used); s.head.rotation.set(0.35 * hold(t, COLD, COLD + 0.3, IDEA + 0.5, IDEA + 0.8) - 0.25 * proud, (i ? -0.4 : 0.4) * hold(t, COLD, COLD + 0.3, on, on + 0.3), 0.1 * Math.sin(t * 3 + i) * (1 - shake)); s.jumper.visible = t > on
          const fly = part(t, on, on + 0.33); s.g.updateMatrix(); if (fly < 1) { a.set(0, 0.1, REACH - 0.3).applyMatrix4(needles[0].matrix).applyMatrix4(s.g.matrix.clone().invert()); s.jumper.position.lerpVectors(a, b.set(0, 0.25, 0), smooth(fly)); s.jumper.position.y += 0.35 * hop(fly, 0, 1) } else s.jumper.position.set(0, 0.25, 0); s.jumper.rotation.y = 5 * (1 - fly); s.jumper.scale.setScalar(pop(fly) * (1 + 0.12 * boing(t, on + 0.33, 13, 4)))
          // The thread: from the wool, once over the grass, and up to the needle.
          a.set(i ? 0.08 : -0.02, 0.3, -0.08).applyMatrix4(s.g.matrix); b.set(0, 0, REACH - 0.62).applyMatrix4(needles[i].matrix); const at = (k: number, out: T.Vector3) => { out.lerpVectors(a, b, k); out.y += -0.3 * Math.sin(k * Math.PI) + 0.05 * Math.sin(k * 14 - t * 9) * Math.sin(k * Math.PI) * work; out.y = Math.max(out.y, field(out.x, out.z) + 0.03); return out }, u = V(), v = V()
          for (let k = 0; k < SEG; k++) { const lo = lerp(k / SEG, 1, end), hi = lerp((k + 1) / SEG, 1, end); at(lo, u); at(hi, v); p.addVectors(u, v).multiplyScalar(0.5); v.sub(u); const long = v.length(); if (long > 1e-4) q.setFromUnitVectors(UP, v.divideScalar(long)); yarn[i].put(k, p, q, end >= 1 ? 0 : V(1, long * 1.12, 1)) } yarn[i].send(); yarn[i].mesh.visible = end < 1
        })

        // He has heard about the ten øre.
        const come = part(t, NAMED - 0.5, POSE - 0.2), still = hold(t, POSE - 0.1, POSE + 0.1, DONE, DONE + 0.3), admire = ramp(t, DONE + 0.05, DONE + 0.45); fox.g.visible = come > 0; const fx = lerp(FX + (tall ? 3.4 : 2.0), FX, smooth(come)), fz = lerp(FZ + 0.7, FZ, smooth(come)); fox.g.scale.setScalar(1.75 * Math.min(1, come * 8)); fox.g.position.set(fx, field(fx, fz) + 0.12 * hop(t, DONE + 0.4, DONE + 0.7) + 0.12 * hop(t, DRESS + 1.6, DRESS + 1.95), fz)
        fox.g.rotation.y = lerp(lerp(-Math.PI / 2 - 0.5, Math.PI / 2, ramp(t, POSE - 0.35, POSE)), Math.PI * 0.86, admire); fox.trot(t * 17, come > 0 && come < 1 ? 1 : 0); fox.head.rotation.set(-0.3 * still, 0, 0.3 * Math.sin((t - DONE) * 4) * admire * (1 - ramp(t, DONE + 2, DONE + 3))); fox.tail.rotation.set(0.75 * still + 0.3 * admire, 0.75 * Math.sin(t * 11) * admire, 0)
      },
    }
  },
})
