import * as T from 'three'
import { TAU, dice, hold, hop, lerp, part, ramp } from '@/engine/ease'
import { dots } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, away, chord, crowd, ground as sheet, mould } from '@/engine/stagecraft'
import { doll, limb } from '../../shared'
import { STONE, rock, sheep } from '../models'
import { clear, holm } from '../stage'

export const title = 'Stones from the right side'
const AT = V(1.7, 0, -12.6), YAW = -6, WIDE = 9.6, Y0 = 0.1

export default defineFinale({
  text: 'The Old Man of Hoburgen, in the far south of Gotland, is a rock with the head of a man, but only from one angle. So there is a sign that tells you where to stand. From anywhere else he is just a rock.',
  source: 'https://sv.wikipedia.org/wiki/Hoburgsgubben',

  // Three waves break a cliff to pieces and leave a row of odd stones. A family looks at them, this way and that, and sees nothing. Then the girl finds the spot where you have to stand. One of the stones they sit on is not a stone.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage, HIT = [1.5, 2.8, 4.1], COME = 4.7, FOUND = 7.9, SEEN = 11.2, UP = 14.0, END = 19
    clear(stage); away(root, stage.target('raukar')) // the real ones would stand in front
    const g = kit.live(root); g.position.copy(AT); g.rotation.y = (YAW * Math.PI) / 180; g.updateMatrixWorld(true); const world = (x: number, y: number, z: number) => V(x, y, z).applyMatrix4(own), own = g.matrixWorld.clone(), aim = (x: number, y: number, z: number) => world(x, y, z).toArray() as [number, number, number]
    holm(kit, g, WIDE + 2, 4.3, { h: 0.07, seed: 9 }).position.z = 0.55

    // ---------- the letters, each as far from us as it likes ----------
    const name = sheet(stage, 'GOTLAND', { at: [0, 0, 0], wide: WIDE, lean: 0 }), S = (WIDE * 1.02) / (name.wide + 1.14), AWAY = [-0.35, 0.3, -0.5, 0.1, -0.6, 0.3, -0.35], depth = (letter: number, x: number) => AWAY[letter] + 0.16 * Math.sin(x * 9), spots = name.strokes.flatMap((s) => dots([s], 0.075)).map((d) => ({ ...d, x: d.x + (d.letter - 3) * 0.19 })) /* stones are fat, so a little more room between the letters */, kinds = [0, 1, 2, 3].map((k) => mould((q) => { rock(kit, q, [[0.045, -0.075], [0.078, -0.045], [0.084, 0.0], [0.066, 0.025], [0.08, 0.05], [0.05, 0.08]], k * 3 + 2, { rough: 0.24, sides: 9 }) }))
    const lumps = kinds.map((m) => { const c = crowd(g, m, Math.ceil(spots.length / 4)); c.mesh.castShadow = c.mesh.receiveShadow = true; return c })
    const set = spots.map((d, i) => ({ p: V(d.x * S, Y0 + (d.y + 0.5) * S + 0.05, depth(d.letter, d.x)), turn: dice(i, 1) * TAU, size: V(S * (1 + 0.3 * dice(i, 2)), S * (1.05 + 0.2 * dice(i, 3)), S * (1.4 + 0.7 * dice(i, 4))), i }))
    { const q = new T.Quaternion(), e = new T.Euler(); set.forEach(({ p, turn, size, i }) => { const c = lumps[i % 4]; c.put(Math.floor(i / 4), p, q.setFromEuler(e.set(0, turn, 0)), size); c.tint(Math.floor(i / 4), new T.Color(['#ffffff', '#f3ead9', '#e9e2d2'][i % 3])) }); lumps.forEach((c) => { for (let i = Math.ceil(spots.length / 4) - 1; i * 4 + lumps.indexOf(c) >= spots.length; i--) c.put(i, V(), q, 0); c.send() }) }
    for (const [i, a] of AWAY.entries()) { const all = spots.filter((d) => d.letter === i).map((d) => d.x * S), x0 = Math.min(...all), x1 = Math.max(...all); for (let k = 0; k < 9; k++) kit.ball(g, STONE[k % 4], 0.07 + 0.07 * dice(k, i), lerp(x0, x1, dice(k, i + 3)), 0.08, a + 0.5 * (dice(k, i + 5) - 0.5), 0.05) }

    // ---------- what the sea takes away ----------
    const CW = 0.56, CH = 0.36, COLS = Math.ceil((WIDE + 0.7) / CW), LAYERS = 5, cliff = crowd(g, mould((q) => { rock(kit, q, [[0.6, -0.5], [0.68, -0.3], [0.62, -0.1], [0.7, 0.1], [0.64, 0.34], [0.66, 0.5]], 5, { rough: 0.1, sides: 7 }) }), COLS * LAYERS * 3); cliff.mesh.castShadow = cliff.mesh.receiveShadow = true
    const blocks = Array.from({ length: COLS * LAYERS * 3 }, (_, i) => { const c = i % COLS, l = Math.floor(i / COLS) % LAYERS, r = Math.floor(i / (COLS * LAYERS)); cliff.tint(i, ['#ffffff', '#f0e8d8', '#e4dac4'][(l + r) % 3]); return { i, x: (c + 0.5 - COLS / 2) * CW, y: 0.02 + (l + 0.5) * CH, z: (r - 1) * 0.78, go: HIT[(c * 7 + l * 5 + r * 3) % 3] + 0.12 * dice(i, 1) + 0.04 * (2 - r), turn: dice(i, 2) * TAU } })
    // A breaker in cross-section, from its back to the lip that falls over, and foam where it is thin.
    const CURL = [[1.5, 0], [0.9, 0.22], [0.4, 0.6], [0.08, 0.95], [-0.2, 1.08], [-0.46, 1.02], [-0.6, 0.84], [-0.4, 0.9], [-0.2, 0.8], [-0.1, 0.5], [-0.2, 0.2], [-0.5, 0]], wave = HIT.map((_, w) => { const pos: number[] = [], col: number[] = [], c = new T.Color(), N = 44, at = (i: number, j: number) => { const x = (j / N - 0.5) * 12.4, k = (0.82 + 0.14 * Math.sin(x * 0.9 + w * 2) + 0.08 * Math.sin(x * 2.3 + w)) * Math.sin(Math.PI * Math.min(1, Math.max(0.02, 0.06 + (j / N) * 0.88))) ** 0.4; return [x, CURL[i][1] * k, CURL[i][0] * (0.8 + 0.2 * k) + 0.16 * Math.sin(x * 0.7 + w)] }; for (let j = 0; j < N; j++) for (let i = 0; i < CURL.length - 1; i++) for (const [a, b] of [[i, j], [i, j + 1], [i + 1, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]]) { pos.push(...at(a, b)); const lip = a >= 4 && a <= 7; c.set(lip ? '#ffffff' : a > 7 ? '#7fd6cf' : a > 2 ? '#48b3b8' : '#2b93a6'); if (a > 9 || (a === 3 && dice(b, w) > 0.6)) c.set('#e8fbf8'); col.push(c.r, c.g, c.b) } const o = kit.live(g), m = kit.mesh(o, kit.colored(pos, col), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, side: T.DoubleSide })); m.userData.keep = true; return o })

    // ---------- the family ----------
    const LEDGE = 1.95, people = [['#d8573c', { hat: '#f0e6cc', trousers: '#d9c79a' }, 1.5], ['#3f78b5', { skirt: '#f2efe6', hair: '#e2c069' }, 1.4], ['#f2c230', { trousers: '#3f8f86', hair: '#c9682f' }, 1.0]] as const, X = [-1.1, -0.15, 0.8], cast = people.map(([c, look, size]) => { const d = doll(kit, g, c, look), arms = [limb(kit, d, c, -1), limb(kit, d, c, 1)]; d.scale.setScalar(size); return { d, arms, size } })
    const camera = kit.live(cast[0].d, 0, 0.3, 0.13); kit.box(camera, '#2b2e36', 0.09, 0.06, 0.05); const lens = kit.disk(camera, '#4a5160', 0.022, 0.045, 0, 0.03, 0.02); lens.rotation.x = Math.PI / 2
    const MARK = V(1.6, 0.075, LEDGE + 0.2), post = kit.live(g, MARK.x + 0.52, 0.07, MARK.z - 0.12); kit.rod(post, '#8a6a4c', [0, 0, 0], [0, 0.62, 0], 0.024); kit.box(post, '#24567c', 0.36, 0.26, 0.03, 0, 0.5, 0.01); kit.ball(post, '#ffffff', 0.11, 0, 0.63, 0.026, 0.062, 0.01); kit.ball(post, '#24567c', 0.045, 0, 0.63, 0.034, 0.045, 0.01); kit.ball(post, '#ffffff', 0.014, 0.015, 0.645, 0.044, 0.014, 0.006)
    const feet = kit.live(g, MARK.x, 0.075, MARK.z); kit.disk(feet, '#f7c93a', 0.2, 0.006, 0, 0, 0, 0.2, 24); for (const s of [-1, 1]) { kit.ball(feet, '#24567c', 0.036, s * 0.06, 0.008, -0.035, 0.005, 0.058); kit.ball(feet, '#24567c', 0.028, s * 0.055, 0.008, 0.06, 0.005, 0.032) }
    const seat = V(3.0, 0.06, LEDGE + 0.12), woolly = sheep(kit, g, 2.5, 0); woolly.position.copy(seat); kit.ball(g, STONE[2], 0.2, 3.7, 0.1, LEDGE - 0.1, 0.13); kit.ball(g, STONE[1], 0.14, 2.4, 0.1, LEDGE - 0.35, 0.1)

    const p = V(), z = V(), q = new T.Quaternion(), e = new T.Euler()
    return {
      seconds: END,
      cues: [
        [0, () => sound.hiss({ from: 300, to: 700, dur: 1.5, vol: 0.12 })], ...HIT.map((at, i): Cue => [at, () => { sound.hiss({ from: 1700, to: 160, dur: 1.2, vol: 0.32 }); sound.note(31 - i, { voice: 'wood', dur: 0.6, vol: 0.32 }); for (let k = 0; k < 5; k++) sparks.burst(world((k - 2) * 1.9, 0.8, 1.1), { n: 26, colors: ['#ffffff', '#dff6f4', '#e2dac6'], up: 2.6, speed: 1.6, size: 0.07 }) }]), ...HIT.flatMap((at) => [0.45, 0.6, 0.8].map((d, i): Cue => [at + d, () => sound.note(40 + i * 4, { voice: 'wood', dur: 0.12, vol: 0.14 })])),
        // Hm? Hm. A question in the bass that gets its answer when they find the spot.
        [COME + 0.6, () => sound.tune('62:1 65:1 68:2', { bpm: 150, voice: 'wood', vol: 0.12 })], [COME + 1.9, () => sound.tune('61:1 64:1 67:2', { bpm: 150, voice: 'wood', vol: 0.12 })], ...[0.9, 1.3, 2.1].map((d): Cue => [COME + d, () => sound.note(98, { voice: 'wood', dur: 0.03, vol: 0.06 })]),
        [FOUND - 0.35, () => sound.tune('79:.5 84:1', { bpm: 260, voice: 'glass', vol: 0.12 })], ...[[0, [50, 57, 62]], [0.85, [53, 60, 65]], [1.7, [55, 62, 67]], [2.5, [57, 64, 69]]].map(([d, n]): Cue => [FOUND + 0.4 + (d as number), () => (n as number[]).forEach((m) => sound.note(m, { voice: 'organ', dur: 0.95, vol: 0.05 }))]), [SEEN, () => { perform('visby', 'churches', 'karlso', 'stanga', 'hoard', 'truffle'); sound.tune('74:.5 78:.5 81:.5 86:2.5', { bpm: 170, voice: 'glass', vol: 0.12 }) }], chord(sound, SEEN, [50, 57, 62, 66, 69], { dur: 2.6, vol: 0.055 }),
        [SEEN + 0.7, () => sound.note(98, { voice: 'wood', dur: 0.03, vol: 0.08 })], [UP - 0.25, () => { for (const d of [0, 0.24, 0.42]) sound.glide(330 - d * 90, 190, { dur: 0.2, vol: 0.13, delay: d, type: 'triangle' }) }], [UP + 0.2, () => sound.glide(600, 1100, { dur: 0.35, vol: 0.06 })], ...[0, 1, 2, 3, 4, 5, 6, 7].map((i): Cue => [UP + 1.1 + i * 0.27, () => sound.note(i % 2 ? 74 : 69, { voice: 'wood', dur: 0.05, vol: 0.12 })]), [UP + 2.8, () => sound.tune('74:.5 78:.5 81:.5 86:1.5', { bpm: 200, voice: 'glass', vol: 0.1 })],
      ],
      shots: [{ at: 0, turn: 52, pitch: 15, near: 0.22, target: aim(0.4, 0.8, 0.6) }, { at: 1.4, turn: 56, pitch: 15, near: 0.2, target: aim(0.8, 0.8, 0.6) }, { at: HIT[2] + 0.5, turn: 64, pitch: 14, near: 0.2, target: aim(0.4, 0.8, 0.6) }, { at: COME + 1, turn: 60, pitch: 11, near: 0.115, target: aim(-0.4, 0.75, 0.9) }, { at: FOUND - 0.3, turn: 52, pitch: 12, near: 0.115, target: aim(0, 0.75, 1) }, { at: SEEN, turn: 0, pitch: 16, near: 0.26, target: aim(0, 1.35, 0) }, { at: UP - 1.2, turn: 0, pitch: 16, near: 0.26, target: aim(0, 1.35, 0) }, { at: UP - 0.1, turn: 14, pitch: 13, near: 0.1, target: aim(2.65, 0.65, LEDGE) }, { at: UP + 1.2, turn: 12, pitch: 13, near: 0.105, target: aim(2.85, 0.7, LEDGE) }, { at: UP + 2.9, turn: 0, pitch: 16, near: 0.26, target: aim(0, 1.35, 0) }, { at: END, turn: 0, pitch: 16, near: 0.265, target: aim(0, 1.35, 0) }],
      light: (t) => ({ night: 0.12, sky: ['#6f86c4', '#ffc39a'], sun: '#ffb27c', much: 0.95 * hold(t, 0, 0.8, END - 1, END) }),
      play(t) {
        g.position.y = -2.2 * (1 - ramp(t, 0, 0.7)) - 2.4 * ramp(t, END - 0.35, END) ** 2; post.visible = feet.visible = woolly.visible = t > HIT[2] + 0.15
        for (const { i, x, y, z: d, go, turn } of blocks) { const k = part(t, go, go + 0.95); cliff.put(i, p.set(x + (dice(i, 3) - 0.5) * 0.9 * k, Math.max(-0.4, y + 0.5 * k - (y + 1.1) * k * k), d + (d < 0 ? -0.6 : 0.9) * k), q.setFromEuler(e.set(k * 2.4 * (dice(i, 4) - 0.3), turn, k * 2 * (dice(i, 5) - 0.5))), k < 1 ? z.set(CW, CH * 1.04, 0.72).multiplyScalar(1 - 0.35 * k) : 0) } cliff.send()
        wave.forEach((o, i) => { const k = part(t, HIT[i] - 1.25, HIT[i]), f = part(t, HIT[i], HIT[i] + 0.8); o.visible = k > 0 && f < 1; o.position.set(0, -1.1 + 1.12 * ramp(k, 0, 0.7) - 1.3 * f, lerp(4.4, 1.7, k) + 0.4 * f); o.scale.set(1, 1 + 0.25 * k, 1) })
        // This way? That way? She walks on and looks at her feet.
        const go = ramp(t, COME, COME + 1), found = ramp(t, FOUND - 1.3, FOUND - 0.35), lean = (i: number) => hold(t, COME + 1.1 + i * 0.25, COME + 1.5 + i * 0.25, FOUND - 0.4, FOUND) * Math.sin((t - COME) * 2.6 + i * 2.1), call = hold(t, FOUND - 0.2, FOUND, SEEN + 1.2, SEEN + 1.6), join = ramp(t, FOUND + 0.3, FOUND + 1.6), sit = ramp(t, SEEN + 1.6, UP - 1.1)
        cast.forEach(({ d, arms, size }, i) => {
          d.visible = t > COME - 0.3; const mid = i === 2; let x = lerp(X[i] - 3.1, X[i], go), y = 0.07, w = LEDGE + 0.12 * i; const walk = (go > 0 && go < 1) || (mid ? (found > 0 && found < 1) || (sit > 0 && sit < 0.9) : join > 0 && join < 1)
          if (mid) { x = lerp(x, MARK.x, found); w = lerp(w, MARK.z, found) } else { x = lerp(x, MARK.x - 0.95 + 0.44 * i, join); w = lerp(w, MARK.z + 0.02, join) }
          y += walk ? 0.05 * Math.abs(Math.sin(t * 11 + i)) : 0; d.rotation.set(0, go < 1 ? Math.PI / 2 : mid && found > 0 && found < 1 ? Math.PI / 2 : Math.PI - 0.15 * i, 0); d.rotation.z = 0.42 * lean(i); arms.forEach((a, n) => { a.rotation.set(walk ? 0.5 * Math.sin(t * 11 + i + n * 3) : -0.2, 0, 0) })
          if (i === 0) arms.forEach((a, n) => a.rotation.set(-1.35, 0, (n ? -1 : 1) * 0.35)); if (i === 1 && t > SEEN - 0.2) arms.forEach((a) => (a.rotation.x = -2.6 * hold(t, SEEN - 0.2, SEEN + 0.1, SEEN + 1, SEEN + 1.4)))
          if (mid) { const j = hop(t, FOUND, FOUND + 0.35) + hop(t, FOUND + 0.4, FOUND + 0.75) + hop(t, SEEN, SEEN + 0.35); y += 0.2 * j; arms.forEach((a, n) => { if (call > 0.1 && sit <= 0) a.rotation.x = -(n ? 2.7 : 1.4) * call + 0.3 * Math.sin(t * 12) }); if (sit > 0) { x = lerp(MARK.x, seat.x - 0.05, sit); y += 0; w = lerp(w, seat.z + 0.02, sit); d.rotation.y = lerp(Math.PI / 2, 0.3, ramp(sit, 0.8, 1)) } }
          d.position.set(x, y, w)
        })
        // It gets up, girl and all.
        const rise = ramp(t, UP, UP + 0.45), off = part(t, UP + 1.1, UP + 3.4), on = ramp(t, UP - 1.3, UP - 0.9), kid = cast[2]
        woolly.position.set(seat.x + 1.2 * off, 0.07 - 0.27 * (1 - rise) + 0.03 * Math.abs(Math.sin(t * 11)) * (off > 0 && off < 1 ? 1 : 0), seat.z); woolly.rotation.y = 0; woolly.head.rotation.set(0, 0, -1.5 * (1 - ramp(t, UP - 0.4, UP - 0.05))); { const h = ramp(t, UP - 0.5, UP - 0.15); woolly.head.scale.setScalar(Math.max(0.01, h)); woolly.head.position.set(lerp(0.02, 0.13, h), lerp(0.17, 0.22, h), 0) }
        if (on > 0) { kid.d.position.set(woolly.position.x - 0.06, lerp(0.07, woolly.position.y + 0.56, on) + 0.12 * hop(on, 0, 1), seat.z + 0.02); kid.d.rotation.set(0, lerp(0.3, 0.6, on), 0.08 * Math.sin(t * 11) * (off > 0 ? 1 : 0)); kid.arms.forEach((a, n) => { const w = hold(t, UP, UP + 0.2, END, END + 1); a.rotation.set(-0.3 - 2.3 * w * (0.88 + 0.12 * Math.sin(t * 14)), 0, (n ? 1 : -1) * 0.5 * w) }) }
        if (t > UP) for (const i of [0, 1]) { cast[i].d.rotation.y = lerp(Math.PI, i ? 0.95 : 1.1, ramp(t, UP, UP + 0.4)); if (i) cast[1].arms.forEach((a) => (a.rotation.x = -2.2 * hold(t, UP + 0.1, UP + 0.3, UP + 1.6, UP + 2))) }
      },
    }
  },
})
