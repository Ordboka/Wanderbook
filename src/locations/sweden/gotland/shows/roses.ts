import * as T from 'three'
import { dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { dots } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, band, beat, chord, crowd, ground as sheet, mould } from '@/engine/stagecraft'
import { doll, limb } from '../../shared'
import { STONE } from '../models'
import { clear, holm } from '../stage'

export const title = 'Roses climb the wall'
const AT = V(-8.5, 0, -0.2), YAW = -110, LONG = 9.9, ROWS = 11, ROW = 0.185, STEP = 0.42, DEEP = 0.34, BASE = 0.12, TOP = BASE + ROWS * ROW, WIDE = 8.3, MIDDLE = BASE + 0.36 + WIDE / 6.26 / 2

export default defineFinale({
  text: 'In 2012 a piece of Visby’s wall fell down. Putting it back took three years and nine million kronor. Just before it was finished, fifteen masons from all over the Nordic countries came to see how you repair something that is 700 years old.',
  source: 'https://www.svt.se/nyheter/lokalt/ost/murare-lar-sig-av-ringmursbygge',

  // Four masons build a wall and stand on it while they do. A gardener waters the foot of it, and roses climb up and write. Then somebody knocks: there is no gate, and the masons are on the wrong side.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage, BUILD = 0.5, EACH = 0.53, BUILT = BUILD + ROWS * EACH, WATER = 6.9, GROWN = 12.2, KNOCK = 12.7, OUT = 13.6, THROW = 14.7, CATCH = 15.4, END = 18.6
    clear(stage); const g = kit.live(root); g.position.copy(AT); g.rotation.y = (YAW * Math.PI) / 180; g.updateMatrixWorld(true); const world = (x: number, y: number, z: number) => g.localToWorld(V(x, y, z))
    holm(kit, g, LONG + 1.5, 2.3, { h: BASE, seed: 4 })

    // ---------- the wall, stone by stone ----------
    const name = sheet(stage, 'GOTLAND', { at: [0, 0, 0], wide: WIDE, lean: 0 }), S = name.size; g.add(name.group); name.group.position.set(0, MIDDLE, DEEP / 2 + 0.03)
    const O = name.strokes[1], hole = V((O.at(0).x) * S, MIDDLE, 0), stones: { x: number; y: number; w: number; row: number; at: number; out: number; i: number }[] = []
    const sweep = (row: number, x: number) => { const k = (((x + LONG / 2) / LONG) * 4) % 1, u = row % 2 ? 1 - k : k; return BUILD + (row + 0.06 + u * 0.8) * EACH }
    for (let row = 0; row < ROWS; row++) for (let n = 0, x = -LONG / 2; x < LONG / 2 - 0.01; n++) { const w = Math.min(LONG / 2 - x, n === 0 && row % 2 ? STEP / 2 : STEP * (0.86 + 0.28 * dice(n, row))), c = x + w / 2, y = BASE + row * ROW; stones.push({ x: c, y, w, row, at: sweep(row, c), out: Math.abs(c - hole.x) < 0.3 && Math.abs(y + ROW / 2 - hole.y) < 0.3 ? OUT + 0.12 * dice(n, row) + 0.12 * Math.abs(y + ROW / 2 - hole.y) : 99, i: stones.length }); x += w }
    const wall = crowd(g, mould((q) => { kit.box(q, '#ffffff', 1, 1, 1) }), stones.length); wall.mesh.castShadow = wall.mesh.receiveShadow = true; stones.forEach(({ i }) => wall.tint(i, new T.Color(STONE[Math.floor(dice(i, 3) * 4)]).multiplyScalar(0.9 + 0.12 * dice(i, 4))))
    const teeth = kit.live(g, 0, TOP, 0); for (let i = 0; i < 17; i++) kit.box(teeth, STONE[i % 4], 0.3, 0.2, DEEP, -LONG / 2 + 0.29 + i * 0.5825, 0, 0)
    // Two towers of the kind Visby has: a saddle over the wall, and a black cap.
    const towers = [-1, 1].map((s) => { const o = kit.live(g, s * (LONG / 2 + 0.28), BASE - 0.02, 0); for (let i = 0; i < 8; i++) kit.box(o, STONE[(i + (s > 0 ? 1 : 0)) % 4], 0.8 - (i % 2) * 0.012, 0.36, 0.74 - (i % 2) * 0.012, 0, i * 0.355, 0); for (const y of [1.0, 1.9]) { kit.box(o, '#4b443c', 0.07, 0.26, 0.02, 0, y, 0.37); kit.box(o, '#4b443c', 0.07, 0.26, 0.02, 0, y, -0.37) } for (const x of [-0.29, 0, 0.29]) for (const z of [-0.29, 0.29]) kit.box(o, STONE[2], 0.19, 0.16, 0.13, x, 2.84, z); return o })

    // ---------- the masons ----------
    const crew = ['#b0653c', '#4f7196', '#c9a552', '#6f8450'].map((c, i) => { const d = doll(kit, g, c, { trousers: '#5b4a3c', hat: i % 2 ? '#e9dcc0' : undefined, hair: ['#6d4630', '#c9a25a', '#8a5a34', '#3f3028'][i] }), arms = [limb(kit, d, c, -1), limb(kit, d, c, 1)]; kit.box(arms[1], '#8d969c', 0.05, 0.012, 0.13, 0.02, -0.2, 0.07); return { d, arms } })

    // ---------- the gardener, and what comes up behind the can ----------
    const eve = doll(kit, g, '#4f8a5a', { skirt: '#e9e2d0', hat: '#e0c57e', hair: '#a9502c' }), armL = limb(kit, eve, '#4f8a5a', -1), armR = limb(kit, eve, '#4f8a5a', 1), can = kit.live(armR, 0.02, -0.2, 0); kit.disk(can, '#5f8fa8', 0.06, 0.1, 0, -0.1, 0.02, 0.055, 12); kit.rod(can, '#5f8fa8', [0, -0.07, 0.07], [0, 0.0, 0.2], 0.014); kit.disk(can, '#4d7a92', 0.03, 0.02, 0, -0.005, 0.205); kit.ring(can, '#4d7a92', 0.045, 0.009, 0, 0.0, 0.02).rotation.y = Math.PI / 2
    const drops = crowd(g, mould((q) => { kit.ball(q, '#bfe8f5', 0.016) }), 24), SPEED = 2.5, when = (x: number) => WATER + ((x + WIDE / 2) / WIDE) * (GROWN - WATER - 1.5), starts: number[] = []
    // Each letter begins when the water gets there, so the length along it stands for time.
    { const left = new Map<number, number>(); name.strokes.forEach((s) => left.set(s.letter, Math.min(left.get(s.letter) ?? 9, ...[0, 0.25, 0.5, 0.75, 1].map((k) => s.at(k).x)))); const used = new Map<number, number>(); for (const s of name.strokes) { const u = used.get(s.letter) ?? 0; starts.push(when(left.get(s.letter)! * S) * SPEED + u); used.set(s.letter, u + s.long * 0.72) } }
    const leaf = new T.MeshStandardMaterial({ color: '#3f7a3c', roughness: 0.9 }), vine = band(name.group, name.strokes, starts, leaf, { half: 0.055, round: 7, z: 0.0 })
    // Every letter has a root in the ground. T and the rest stand on it.
    const roots = [0, 1, 2, 3, 4, 5, 6].map((n) => { const all = name.strokes.filter((s) => s.letter === n).flatMap((s) => [0, 0.02, 0.24, 0.25, 0.26, 0.5, 0.75, 1].map((k) => s.at(k))), low = all.reduce((a, b) => (b.y < a.y - 0.01 ? b : a)), o = kit.live(g, low.x * S, BASE, DEEP / 2 + 0.05); kit.rod(o, '#4f6f3a', [0, 0, 0.05], [0, MIDDLE - BASE - S / 2, 0], 0.022); for (let i = 0; i < 5; i++) kit.ball(o, '#4f8a45', 0.055, 0.07 * Math.cos(i * 2.2), 0.03 + 0.05 * i, 0.05, 0.04); return { o, at: Math.min(...starts.filter((_, i) => name.strokes[i].letter === n)) / SPEED } })
    const spots = name.strokes.flatMap((s, i) => dots([s], 0.052).map((d, k, all) => ({ d, at: (starts[i] + ((k + 0.5) / all.length) * s.long) / SPEED }))), HUES = ['#c81f3a', '#e0385a', '#d42a30', '#f08aa4'], rose = crowd(name.group, mould((q) => { kit.ball(q, '#ffffff', 0.062, 0, 0, 0, 0.062, 0.045); for (let i = 0; i < 5; i++) kit.ball(q, '#d8d8d8', 0.034, Math.cos(i * 1.257) * 0.045, Math.sin(i * 1.257) * 0.045, 0.012, 0.034, 0.03); kit.ball(q, '#ffffff', 0.026, 0, 0, 0.036) }), spots.length), green = crowd(name.group, mould((q) => { kit.ball(q, '#4f8f48', 0.05, 0, 0, 0, 0.028, 0.015) }), spots.length)
    spots.forEach((_, i) => { rose.tint(i, HUES[Math.floor(dice(i, 2) * 4)]); green.tint(i, i % 3 ? '#ffffff' : '#c9e6a0') })
    const gift = kit.live(g); kit.rod(gift, '#4f8a45', [0, -0.16, 0], [0, 0, 0], 0.01); kit.ball(gift, '#d42a30', 0.06, 0, 0.02, 0); for (let i = 0; i < 5; i++) kit.ball(gift, '#e0385a', 0.034, Math.cos(i * 1.257) * 0.04, 0.02, Math.sin(i * 1.257) * 0.04)

    const p = V(), q = new T.Quaternion(), e = new T.Euler(), z = V(), aim = (x: number, y: number) => world(x, y, 0.2).toArray() as [number, number, number], H = V(hole.x, hole.y, 0), BELL = [50, 57, 53, 60, 55, 62]
    return {
      seconds: END,
      cues: [
        // The bells of the cathedral go with the work, a chink for every few stones.
        ...beat(BUILD, EACH, ROWS, (i) => { sound.note(BELL[i % 6], { dur: 1.6, vol: 0.11 }); sound.note(BELL[i % 6] - 12, { dur: 2, vol: 0.06 }) }), ...beat(BUILD + 0.05, EACH / 4, ROWS * 4 - 2, (i) => sound.note(76 + ((i * 5) % 9), { voice: 'wood', dur: 0.04, vol: 0.06 })),
        [BUILT, () => { sound.note(38, { voice: 'wood', dur: 0.3, vol: 0.2 }); sound.hiss({ from: 700, to: 200, dur: 0.3, vol: 0.08 }) }], ...beat(WATER, 0.36, 11, () => sound.hiss({ from: 3200, to: 4200, dur: 0.34, vol: 0.035 })), ...beat(WATER + 0.2, 0.27, 19, (i) => sound.note([74, 77, 81, 79, 84, 81, 86, 82, 89][i % 9], { voice: 'glass', dur: 0.6, vol: 0.05 })), ...beat(WATER + 0.2, 1.08, 5, (i) => [[50, 57, 65], [46, 58, 62], [53, 57, 60], [48, 55, 64], [50, 57, 65]][i].forEach((n) => sound.note(n, { voice: 'organ', dur: 1.05, vol: 0.03 }))),
        ...[0, 0.2, 0.55].map((d): Cue => [KNOCK + d, () => sound.note(45, { voice: 'wood', dur: 0.09, vol: 0.3 })]), [OUT, () => { sound.hiss({ from: 900, to: 160, dur: 0.6, vol: 0.2 }); sparks.burst(world(H.x, H.y, 0.4), { n: 30, colors: ['#e2dac6', '#d2c8b0', '#ffffff'], up: 0.7, speed: 0.8, size: 0.05 }) }], ...[0.42, 0.52, 0.66].map((d, i): Cue => [OUT + d, () => sound.note(36 + i * 3, { voice: 'wood', dur: 0.2, vol: 0.24 })]),
        [THROW, () => sound.glide(420, 900, { dur: 0.5, vol: 0.05 })], [CATCH, () => { perform(); sound.tune('74:.5 77:.5 81:.5 86:2', { bpm: 210, voice: 'glass', vol: 0.12 }); BELL.slice(0, 4).forEach((n, i) => sound.note(n + 12, { delay: i * 0.28, dur: 2, vol: 0.08 })) }], chord(sound, CATCH, [50, 57, 62, 65, 69], { dur: 2.6 }),
      ],
      shots: [{ at: 0, turn: YAW + 26, pitch: 15, near: 0.1, target: aim(-3.4, 0.5) }, { at: 1.5, turn: YAW + 22, pitch: 15, near: 0.12, target: aim(-3.1, 0.75) }, { at: BUILT - 0.6, turn: YAW + 6, pitch: 25, near: 0.35, target: aim(0, 2) }, { at: WATER + 0.3, turn: YAW + 14, pitch: 12, near: 0.15, target: aim(-3, 0.95) }, { at: WATER + 1.7, turn: YAW + 12, pitch: 12, near: 0.17, target: aim(-1.4, 1.0) }, { at: GROWN - 1.2, turn: YAW + 6, pitch: 19, near: 0.3, target: aim(0, 1.7) }, { at: KNOCK, turn: YAW + 6, pitch: 19, near: 0.3, target: aim(0, 1.7) }, { at: OUT - 0.1, turn: YAW + 6, pitch: 9, near: 0.075, target: aim(H.x + 0.22, 0.86) }, { at: CATCH + 0.8, turn: YAW + 6, pitch: 9, near: 0.07, target: aim(H.x + 0.2, 0.9) }, { at: CATCH + 2, turn: YAW + 6, pitch: 20, near: 0.3, target: aim(0, 1.7) }, { at: END, turn: YAW + 6, pitch: 21, near: 0.31, target: aim(0, 1.7) }],
      light: (t) => ({ night: 0, sky: ['#7fb9e2', '#ffeccb'], sun: '#fff0d2', much: 0.7 * hold(t, 0, 1, END - 1, END) }),
      play(t) {
        g.position.y = -0.45 * (1 - ramp(t, 0, 0.5)) - 0.45 * ramp(t, END - 0.35, END)
        // Which row they are on, and where along it.
        const r = Math.min(ROWS - 1e-3, Math.max(0, (t - BUILD) / EACH)), row = Math.floor(r), k = Math.min(1, Math.max(0, (r - row - 0.06) / 0.8)), u = row % 2 ? 1 - k : k, up = BASE + (row + ramp(r - row, 0.86, 1)) * ROW, built = t > BUILT, at = (i: number) => -LONG / 2 + ((i + 0.08 + 0.84 * u) / 4) * LONG
        for (const s of stones) {
          const k = part(t, s.at, s.at + 0.24), f = part(t, s.out, s.out + 0.55), m = Math.min(3, Math.floor(((s.x + LONG / 2) / LONG) * 4)); p.set(lerp(at(m), s.x, k), s.y + 0.5 * ROW + (1 - k) * 0.34 + 0.12 * hop(k, 0, 1), 0); e.set(0, (1 - k) * 0.8, (1 - k) * 0.6)
          if (f > 0) { p.x += (s.x - H.x) * 1.3 * f; p.z = lerp(0, 0.5 + 0.32 * dice(s.i, 7), f); p.y = lerp(p.y, BASE + ROW / 2, f * f) + 0.12 * hop(f, 0, 0.6); e.set(f * 1.57, f * (dice(s.i, 8) - 0.5) * 3, 0) }
          wall.put(s.i, p, q.setFromEuler(e), k > 0 ? z.set(s.w - 0.005, ROW - 0.005, DEEP * (0.94 + 0.08 * dice(s.i, 5))).multiplyScalar(0.4 + 0.6 * k) : 0)
        }
        wall.send(); teeth.scale.y = Math.max(0.01, pop(part(t, BUILT - 0.1, BUILT + 0.3))); teeth.visible = t > BUILT - 0.1; towers.forEach((o, i) => { o.scale.y = Math.max(0.01, ramp(t, BUILD + i * 0.3, BUILT)) })
        // Up with the wall, and then down on the wrong side of it.
        crew.forEach(({ d, arms }, i) => {
          const jump = part(t, BUILT + 0.5 + i * 0.1, BUILT + 1.1 + i * 0.1), peek = i === 1 ? ramp(t, OUT + 0.35, OUT + 0.7) : ramp(t, CATCH + 0.1 + i * 0.12, CATCH + 0.5 + i * 0.12), catching = i === 1 ? hold(t, THROW + 0.1, CATCH - 0.1, CATCH + 0.6, CATCH + 1) : 0; d.scale.setScalar(1.12)
          if (!built) { d.position.set(at(i), up + 0.03 * Math.abs(Math.sin(t * 13 + i)), -0.02); d.rotation.y = (row % 2 ? -1 : 1) * 1.1; arms.forEach((a, n) => { a.rotation.x = -0.9 - 0.7 * Math.sin(t * 24 + n * 2 + i) }) }
          else if (!peek) { d.position.set(at(i), lerp(TOP + 0.02, 0, jump * jump) + 0.3 * hop(jump, 0, 1), -0.02 - 0.6 * jump); d.rotation.y = jump ? Math.PI : 0; arms.forEach((a) => { a.rotation.x = -2.7 * hold(t, BUILT, BUILT + 0.2, BUILT + 1.6, BUILT + 2) }) }
          else if (i === 1) { d.position.set(H.x, H.y - 0.5 + 0.04 * Math.sin(t * 3) - 0.5 * (1 - peek), -0.24 + 0.16 * peek); d.rotation.y = 0.25 * Math.sin((t - OUT) * 3.2) * (1 - ramp(t, THROW, THROW + 0.3)); arms.forEach((a, n) => { a.rotation.x = -1.5 - 1.1 * (n ? catching : 0) - 1.2 * (n ? 0 : hold(t, CATCH + 0.6, CATCH + 0.9, 99, 100)) * (0.8 + 0.2 * Math.sin(t * 12)) }) }
          else { d.position.set(at(i) + (i === 0 ? 0.3 : 0), TOP - 0.45 * (1 - peek) + 0.06, -0.3); d.rotation.y = 0; arms.forEach((a, n) => { a.rotation.x = -2.7 + 0.35 * Math.sin(t * 13 + i + n) }) }
        })
        // She waters from one end to the other, and looks up a little late.
        const walk = part(t, WATER, GROWN - 1.5), back = ramp(t, GROWN - 1.4, KNOCK + 0.2), going = walk > 0 && walk < 1, x = lerp(lerp(-WIDE / 2 - 0.5, WIDE / 2 - 0.45, walk), H.x + 0.62, back), start = hop(t, OUT + 0.02, OUT + 0.4), throws = hold(t, THROW - 0.25, THROW, THROW + 0.25, THROW + 0.6), come = ramp(t, WATER - 0.7, WATER)
        eve.visible = t > BUILT - 0.2; eve.scale.setScalar(1.15); eve.position.set(x - 0.5 * (1 - come), BASE + 0.03 * Math.abs(Math.sin(t * 10)) * (going || (back > 0 && back < 1) ? 1 : 0) + 0.16 * start, lerp(0.72, 0.78, back)); eve.rotation.y = back <= 0 ? Math.PI - 0.75 : back < 1 ? -Math.PI / 2 : lerp(Math.PI + 0.5, Math.PI + 0.35, throws) - 0.5 * ramp(t, CATCH + 1, CATCH + 1.5)
        armR.rotation.x = -1.25 + 0.12 * Math.sin(t * 7) + (back > 0 ? 1.1 * ramp(back, 0, 0.5) : 0); can.rotation.x = 0.95 * (going ? 1 : 0) + (back > 0 ? 0 : 0); armL.rotation.x = -0.3 - 2.4 * throws - 2.5 * hold(t, CATCH + 0.1, CATCH + 0.3, END, END + 1) * (0.85 + 0.15 * Math.sin(t * 13)) - 1.6 * start
        eve.updateMatrixWorld(true); can.updateMatrixWorld(true); const from = g.worldToLocal(can.localToWorld(V(0, 0, 0.21))); for (let i = 0; i < 24; i++) { const f = (t * 2.4 + i / 24) % 1; p.set(from.x + 0.02 * (dice(i) - 0.5) + 0.1 * f * 0.5 + (dice(i, 1) - 0.5) * 0.12 * f, lerp(from.y, BASE, f * f), lerp(from.z, 0.3, f) + (dice(i, 2) - 0.5) * 0.08 * f); drops.put(i, p, q.identity(), going ? 1 : 0) } drops.send()
        // Green first, then red.
        vine.shown(t * SPEED); roots.forEach(({ o, at }) => { const k = part(t, at - 0.3, at + 0.05); o.visible = k > 0; o.scale.y = Math.max(0.01, k) })
        spots.forEach(({ d, at }, i) => { const k = part(t, at + 0.12 + 0.3 * dice(i, 5), at + 0.6 + 0.3 * dice(i, 5)), l = part(t, at, at + 0.25), a = dice(i, 6) * 6.3, r = 0.036 * dice(i, 7); q.setFromEuler(e.set(0, 0, a)); rose.put(i, p.set(d.x + Math.cos(a) * r, d.y + Math.sin(a) * r, 0.045 + 0.02 * dice(i, 9)), q, k > 0 ? pop(k) * (0.72 + 0.34 * dice(i, 8)) * (1 + 0.05 * Math.sin(t * 3 + i)) : 0); const b = a + 2, s = 0.075 + 0.025 * dice(i, 10); green.put(i, p.set(d.x + Math.cos(b) * s, d.y + Math.sin(b) * s, 0.02), q.setFromEuler(e.set(0, 0, b)), l * (0.7 + 0.5 * dice(i, 11))) }); rose.send(); green.send()
        // One for the man in the O. It ends up in his hat.
        const f = part(t, THROW, CATCH), hand = V(eve.position.x - 0.08, eve.position.y + 0.72, eve.position.z), hat = V(H.x + 0.075, crew[1].d.position.y + 0.6, crew[1].d.position.z + 0.1), palm = V(H.x + 0.13, H.y + 0.13, 0.12); gift.visible = t > THROW - 0.5
        if (f < 1) { gift.position.lerpVectors(hand, palm, f); gift.position.y += 0.45 * hop(f, 0, 1); gift.rotation.set(0, 0, -f * 6.28) } else { const h = ramp(t, CATCH + 0.4, CATCH + 0.75); gift.position.lerpVectors(palm, hat, h); gift.rotation.set(0, 0, -0.4 * h) }
      },
    }
  },
})
