import * as T from 'three'
import { dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import { dots } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, beat, chord, crowd } from '@/engine/stagecraft'
import { horse } from '../models'
import { NAME, folk, hush, name, site } from '../stage'

export const title = 'Is there a bathroom down here?'
const ROCK = '#5a5666', FACE = -0.55

export default defineFinale({
  text: 'Whoever spends a night deep down in the Sala silver mine in winter is not alone. A couple of thousand bats live there at that time of the year. They sleep upside down until spring, and it is best to let them.',
  source: 'https://www.salasilvergruva.se/historia-och-fakta/',

  // A guest in the deepest hotel room wakes up and has to go. He takes his lantern through the dark, and the silver lights up behind him. The bathroom is taken, and there is a queue.
  show(stage) {
    const { kit, sound } = stage; hush(stage)
    const WALK = 2.6, THERE = 9.7, OPEN = 10.5, AWAKE = 11.5, SHUT = 12.15, LOCK = 12.55, TURN = 14.1, END = 19.2, at = site(stage, [-12.3, -9.3], -127, 1.24), { g } = at, word = name(stage, 10.3, [0.1, 0]), M = word.size, MID = 1.5

    // ---------- a hill, cut open ----------
    const top = (x: number) => 2.72 + 0.16 * Math.sin(x * 0.9 + 1) + 0.06 * Math.sin(x * 2.7), W = 6.75, line: P2[] = Array.from({ length: 28 }, (_, i) => { const x = W - (i / 27) * 2 * W; return [x, top(x)] })
    kit.cut(g, ROCK, [[-W, -1.4], [W, -1.4], ...line], 1.5, 0, 0, FACE - 0.75); kit.cut(g, '#4f7a45', [...line.map(([x, y]): P2 => [x, y + 0.07]), ...[...line].reverse().map(([x, y]): P2 => [x, y - 0.06])], 1.56, 0, 0, FACE - 0.75); kit.box(g, '#4b4756', W * 2, 1.4, 1.25, 0, -1.4, 0.05); kit.box(g, '#6a6472', W * 2, 0.03, 1.25, 0, -0.02, 0.05)
    for (let i = 0; i < 26; i++) { const x = -6.4 + i * 0.51, s = 0.25 + 0.22 * dice(i); if (Math.abs(x + 4.55) > 0.55) kit.spruce(g, x, FACE - 0.35 - 0.9 * dice(i, 3), s * 1.6, top(x) + 0.03) }
    const lump = new T.DodecahedronGeometry(1, 0); for (let i = 0; i < 120; i++) { const x = (dice(i, 1) - 0.5) * 13.2, high = i % 2, y = high ? 2.35 + 0.22 * dice(i, 2) : 0.42 * dice(i, 2) ** 1.5; if (!high && (x < -4.95 || x > 5.2)) continue; const m = kit.mesh(g, lump, ['#625d70', '#524e5e', '#6d6779'][i % 3], x, y, FACE); m.scale.set(0.16 + 0.16 * dice(i, 4), 0.09 + 0.08 * dice(i, 5), 0.07); m.rotation.z = dice(i, 6) * 3 }
    // The house over the shaft, and a cable all the way down.
    { const x = -5.75, h = top(x) + 0.02; kit.box(g, '#9b3a2c', 0.5, 0.42, 0.42, x, h, FACE - 0.4); kit.cut(g, '#3b3a42', [[-0.32, 0], [0.32, 0], [0, 0.26]], 0.5, x, h + 0.42, FACE - 0.4); kit.box(g, kit.window, 0.09, 0.12, 0.01, x, h + 0.16, FACE - 0.185); kit.box(g, '#1d1b24', 0.3, h - 1.25, 0.02, x, 1.25, FACE + 0.005); for (let i = 0; i < 12; i++) kit.box(g, '#8a6a4c', 0.17, 0.014, 0.02, x, 1.32 + i * 0.118, FACE + 0.02); for (const s of [-1, 1]) kit.box(g, '#8a6a4c', 0.016, h - 1.25, 0.02, x + s * 0.085, 1.25, FACE + 0.02) }

    // ---------- the bedroom ----------
    const arch = (r: number, h: number): P2[] => [[-r, 0], [r, 0], ...Array.from({ length: 13 }, (_, i): P2 => { const a = (i / 12) * Math.PI; return [Math.cos(a) * r, h + Math.sin(a) * 0.32] })], BX = -5.82
    kit.cut(g, '#8d8a96', arch(0.88, 0.95), 0.05, BX, 0, FACE + 0.01); kit.cut(g, '#7d5f58', arch(0.8, 0.93), 0.05, BX, 0, FACE + 0.025); kit.box(g, '#a4523c', 1.5, 0.012, 0.9, BX, 0.01, 0.02)
    const bed = kit.group(g, BX - 0.12, 0, -0.02); kit.box(bed, '#8a6a4c', 0.86, 0.17, 0.78); kit.box(bed, '#fdfcf6', 0.84, 0.06, 0.76, 0, 0.16, 0); for (const x of [-1, 1]) { kit.rod(bed, '#dfe6ee', [x * 0.42, 0, -0.4], [x * 0.42, 0.62, -0.4], 0.022); kit.ball(bed, '#f4f8fc', 0.036, x * 0.42, 0.63, -0.4); kit.rod(bed, '#dfe6ee', [x * 0.42, 0, 0.4], [x * 0.42, 0.36, 0.4], 0.02); kit.ball(bed, '#f4f8fc', 0.03, x * 0.42, 0.37, 0.4); kit.box(bed, '#ffffff', 0.32, 0.06, 0.16, x * 0.2, 0.22, -0.28) } for (const y of [0.34, 0.46, 0.58]) kit.rod(bed, '#dfe6ee', [-0.42, y, -0.4], [0.42, y, -0.4], 0.014)
    const quilt = kit.live(bed); kit.box(quilt, '#4f6fa8', 0.82, 0.06, 0.52, 0, 0.215, 0.12); for (let i = 0; i < 4; i++) kit.box(quilt, '#dfe6ee', 0.03, 0.063, 0.525, -0.3 + i * 0.2, 0.215, 0.12)
    const sleeper = kit.live(bed); { const s = kit.group(sleeper, -0.2, 0.3, -0.22); kit.ball(s, '#f0c09a', 0.09); kit.ball(s, '#c9983f', 0.095, 0, 0.01, -0.03, 0.09); for (const q of [-1, 1]) kit.box(s, '#6d4630', 0.03, 0.006, 0.006, q * 0.034, 0.012, 0.088); kit.ball(sleeper, '#5a7ab4', 0.13, -0.2, 0.24, 0.08, 0.07, 0.24) }
    const night = kit.group(g, BX + 0.55, 0, -0.32); kit.box(night, '#8a6a4c', 0.2, 0.24, 0.2); kit.disk(night, '#dfe6ee', 0.05, 0.02, 0, 0.24, 0); kit.halo(g, '#ffb867', 1.7, BX + 0.1, 0.75, -0.25, { always: true, strength: 0.34 })

    // ---------- the smallest room ----------
    const DX = 6.0, hut = kit.group(g, DX, 0, -0.22), WALL = '#9b3a2c'; for (const s of [-1, 1]) kit.box(hut, WALL, 0.03, 0.86, 0.52, s * 0.29, 0, 0); kit.box(hut, '#241d26', 0.58, 0.86, 0.03, 0, 0, -0.25); kit.box(hut, '#5b3a30', 0.58, 0.03, 0.5, 0, 0, 0); kit.box(hut, '#5b3a30', 0.56, 0.24, 0.24, 0, 0, -0.12); kit.box(hut, WALL, 0.6, 0.07, 0.03, 0, 0.8, 0.25); const lid = kit.box(hut, '#3b3a42', 0.74, 0.04, 0.68, 0, 0.88, 0.02); lid.rotation.x = 0.1; kit.rod(hut, '#8a6a4c', [-0.27, 0.77, 0.06], [0.27, 0.77, 0.06], 0.012)
    const door = kit.live(hut, 0.275, 0, 0.27); kit.box(door, '#b5483a', 0.55, 0.79, 0.03, -0.275, 0.015, 0); for (const x of [-0.18, -0.37]) kit.box(door, '#8f3528', 0.008, 0.79, 0.032, x, 0.015, 0); { const h = new T.Shape(); h.moveTo(0, -0.075); h.bezierCurveTo(-0.13, 0.01, -0.07, 0.1, 0, 0.045); h.bezierCurveTo(0.07, 0.1, 0.13, 0.01, 0, -0.075); kit.mesh(door, new T.ExtrudeGeometry(h, { depth: 0.036, bevelEnabled: false }), '#1b161d', -0.275, 0.6, -0.017) } kit.ball(door, '#e2b04a', 0.02, -0.49, 0.38, 0.03)
    const lock = kit.live(door, -0.45, 0.46, 0.02), free = kit.live(lock), taken = kit.live(lock); for (const [o, c] of [[free, '#5fd07a'], [taken, '#ff4a34']] as const) { const d = kit.disk(o, kit.lit(c), 0.03, 0.008, 0, 0, 0, 0.03, 16); d.rotation.x = Math.PI / 2 }
    const peep = [-1, 1].map((s) => { const o = kit.live(door, -0.275 + s * 0.028, 0.615, 0.021); kit.ball(o, kit.lit('#fff6dc'), 0.017); kit.ball(o, '#17131a', 0.008, 0, 0, 0.013); return o })
    const bats = Array.from({ length: 4 }, (_, i) => { const o = kit.live(hut, -0.19 + i * 0.127, 0.755, 0.06 + 0.02 * (i % 2)), c = ['#c09a80', '#b08a76', '#cba488', '#b89482'][i]; o.scale.setScalar(1.15); kit.ball(o, c, 0.048, 0, -0.09, 0, 0.075, 0.042); for (const s of [-1, 1]) { kit.ball(o, '#7a5f60', 0.022, s * 0.034, -0.085, 0.022, 0.078, 0.026); kit.cone(o, c, 0.017, 0.045, s * 0.026, -0.2, 0.01, 6).rotation.x = Math.PI; kit.rod(o, '#4a3a3c', [s * 0.015, -0.02, 0], [s * 0.015, 0.018, 0], 0.005) } kit.ball(o, c, 0.04, 0, -0.17, 0.014); kit.ball(o, '#e8a0a0', 0.009, 0, -0.166, 0.054); const eyes = kit.live(o, 0, -0.178, 0.045); for (const s of [-1, 1]) { kit.ball(eyes, kit.lit('#fff6dc'), 0.015, s * 0.018, 0, 0); kit.ball(eyes, '#17131a', 0.007, s * 0.018, 0, 0.012) } return { o, eyes } })
    const wing = kit.live(hut, -0.19, 0.6, 0.12); kit.cut(wing, '#6b5250', [[0, 0.03], [-0.16, 0.05], [-0.3, 0.01], [-0.22, -0.01], [-0.17, -0.06], [-0.1, -0.02], [-0.04, -0.06]], 0.01)

    // ---------- silver ----------
    const all = word.strokes.flatMap((s) => (s.long < 0.1 ? Array.from({ length: 16 }, (_, i) => ({ x: s.at(0.5).x + 0.075 * (dice(i, 1) - 0.5) * 1.5, y: s.at(0.5).y + 0.075 * (dice(i, 2) - 0.5) * 1.5, letter: s.letter })) : [0, 1].flatMap((k) => dots([s], 0.05).map((d, i) => { const o = (k ? 1 : -1) * 0.024 + 0.03 * (dice(i + s.letter * 90, k + 1) - 0.5); return { x: d.x - Math.sin(d.turn) * o, y: d.y + Math.cos(d.turn) * o, letter: d.letter } })))), ore = crowd(g, new T.OctahedronGeometry(1, 0), all.length, new T.MeshBasicMaterial()), q = new T.Quaternion(), e = new T.Euler(), p = V(), hue = new T.Color(), dull = new T.Color('#4c4858'), pale = new T.Color('#b9cbe6'), white = new T.Color('#ffffff')
    const stones = all.map((d, i) => ({ x: word.lay(d.x, d.y).x, y: MID + d.y * M })); stones.forEach((s, i) => ore.put(i, p.set(s.x, s.y, FACE + 0.015), q.setFromEuler(e.set(dice(i, 3) * 3, dice(i, 4) * 3, dice(i, 5) * 3)), (0.024 + 0.026 * dice(i, 6)) * M))
    const gleams = [...NAME].map((_, l) => kit.halo(g, '#8fb4ff', 1.6, word.middle[l], MID, FACE + 0.1, { always: true, strength: 0.0001 }).material as T.SpriteMaterial)

    // ---------- everybody who has to go ----------
    const robe = (c: string, look: Parameters<typeof folk>[3], cap: string, size: number) => { const f = folk(kit, g, c, { skirt: c, ...look }, size); for (let i = 0; i < 3; i++) kit.box(f.g, '#8fa9cf', 0.012, 0.17, 0.01, -0.05 + i * 0.05, 0.015, 0.147 - 0.01 * Math.abs(i - 1)).rotation.x = -0.29; if (cap) { kit.cone(f.g, cap, 0.098, 0.17, 0, 0.475, -0.01, 12); kit.rod(f.g, cap, [0, 0.62, -0.01], [0.09, 0.6, -0.01], 0.02); kit.ball(f.g, '#ffffff', 0.028, 0.105, 0.585, -0.01) } for (const s of [-1, 1]) kit.ball(f.g, '#a4523c', 0.035, s * 0.05, 0.01, 0.08, 0.02, 0.06); return f }
    const he = robe('#e9eef6', { hair: '#6d4630' }, '#c8402f', 0.95), wife = robe('#f3d9e2', { hair: '#c9983f' }, '', 0.92), king = robe('#f4eeda', { hair: '#23202a' }, '', 0.98), pony = horse(kit, g, '#8a6a4c', '#2f2622')
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) kit.ball(king.g, '#23202a', 0.042, s * 0.09, 0.42 - i * 0.05, -0.02); kit.disk(king.g, '#f2c230', 0.075, 0.05, 0, 0.51, -0.01, 0.085, 12); for (let i = 0; i < 6; i++) kit.cone(king.g, '#f2c230', 0.02, 0.05, Math.cos(i * 1.047) * 0.078, 0.555, Math.sin(i * 1.047) * 0.078 - 0.01, 5); kit.box(king.g, '#ffffff', 0.12, 0.14, 0.012, 0, 0.2, 0.105)
    pony.scale.setScalar(1.25); { const l = kit.live(he.arms[1], 0.015, -0.2, 0.02); l.name = 'lamp'; kit.ring(l, '#b98a3f', 0.03, 0.006, 0, -0.03, 0); kit.disk(l, '#b98a3f', 0.036, 0.015, 0, -0.075, 0, 0.026); kit.disk(l, kit.lit('#ffe2a0'), 0.03, 0.065, 0, -0.14, 0, 0.03, 10); kit.disk(l, '#b98a3f', 0.04, 0.015, 0, -0.155, 0) } const lamp = he.arms[1].children.at(-1) as T.Object3D
    const pool = kit.halo(g, '#ffc06a', 2.9, 0, 1, FACE + 0.35, { always: true, strength: 0.55 }), spark = kit.halo(g, '#ffe2a0', 0.7, 0, 0.5, 0.2, { always: true, strength: 0.9 })

    const walkTo = (t: number) => { const k = part(t, WALK, THERE), a = 0.1; return lerp(-5.05, 5.32, k < a ? (k * k) / (2 * a) / (1 - a) : k > 1 - a ? 1 - (1 - k) ** 2 / (2 * a) / (1 - a) : (k - a / 2) / (1 - a)) }, passed = (x: number) => { let t = WALK; while (walkTo(t) < x && t < THERE) t += 0.03; return t }, lit = [...NAME].map((_, l) => passed(word.middle[l])), seen = stones.map((s) => passed(s.x - 0.25)), SCALE = [69, 72, 76, 79, 77, 76, 72, 74, 76, 81, 84]
    // A small tune for tiptoes, made up for this.
    const TIP = [57, 0, 64, 0, 60, 0, 64, 0, 55, 0, 62, 0, 59, 0, 62, 0], step = (THERE - WALK) / 24, JIG = '69:.5 72:.5 76:.5 72:.5 69:.5 72:.5 77:1 67:.5 71:.5 74:.5 71:.5 67:.5 71:.5 76:1'
    return {
      seconds: END,
      cues: [
        ...[0.3, 1.5].map((t, i): Cue => [t, () => { sound.note(88 + i * 3, { voice: 'glass', dur: 0.25, vol: 0.07 }); sound.note(88 + i * 3, { voice: 'glass', dur: 0.2, vol: 0.02, delay: 0.3 }) }]), [0.95, () => sound.tune('62:.4 67:.4', { bpm: 260, voice: 'wood', vol: 0.12 })], [1.9, () => sound.hiss({ from: 3000, to: 5000, dur: 0.2, vol: 0.08 })],
        ...beat(WALK + 0.15, step, 24, (i) => { sound.note(TIP[(i * 2) % 16], { voice: 'wood', dur: 0.12, vol: 0.13 }); sound.hiss({ from: 900, to: 600, dur: 0.05, vol: 0.04 }) }), ...lit.map((t, i): Cue => [t, () => [0, 7, 12].forEach((o, k) => sound.note(SCALE[i] + o, { voice: 'glass', dur: 1.3, vol: 0.05, delay: k * 0.06 }))]),
        [THERE + 0.1, () => sound.tune('76:.5 81:1', { bpm: 240, voice: 'glass', vol: 0.08 })], [OPEN, () => sound.glide(240, 520, { dur: 0.55, vol: 0.05, type: 'sawtooth' })], ...[0, 1, 2, 3].map((i): Cue => [AWAKE + i * 0.09, () => sound.note(93 + i * 2, { voice: 'wood', dur: 0.05, vol: 0.1 })]), [SHUT, () => sound.glide(520, 240, { dur: 0.25, vol: 0.05, type: 'sawtooth' })], [SHUT + 0.27, () => sound.note(38, { voice: 'wood', dur: 0.2, vol: 0.3 })], [LOCK, () => sound.note(70, { voice: 'wood', dur: 0.04, vol: 0.2 })],
        ...beat(LOCK + 0.5, 0.24, 5, (i) => sound.note(i % 2 ? 57 : 60, { voice: 'wood', dur: 0.06, vol: 0.1 })), [TURN + 0.3, () => sound.tune('64:.6 60:.6 57:1', { bpm: 190, voice: 'brass', vol: 0.045 })], [TURN + 1.3, () => { sound.tune(JIG, { bpm: 250, voice: 'glass', vol: 0.09 }) }], ...beat(TURN + 1.3, 0.24, 12, (i) => sound.note([45, 52, 45, 52, 45, 52, 43, 50, 43, 50, 43, 50][i], { voice: 'wood', dur: 0.1, vol: 0.16 })), chord(sound, END - 1.2, [45, 57, 64, 69, 72, 76], { dur: 1.2 }),
      ],
      shots: [
        { at: 0, turn: at.turn + 12, pitch: 14, near: 0.05, target: at.aim(BX + 0.2, 0.5, 0) }, { at: WALK, turn: at.turn + 8, pitch: 12, near: 0.052, target: at.aim(BX + 0.6, 0.55, 0) }, { at: 4.2, turn: at.turn + 4, pitch: 9, near: 0.095, target: at.aim(-2.9, 1.05, 0) }, { at: 7.4, turn: at.turn - 2, pitch: 9, near: 0.12, target: at.aim(2.6, 1.1, 0) }, { at: THERE - 0.1, turn: at.turn - 8, pitch: 10, near: 0.07, target: at.aim(5.3, 0.65, 0) },
        { at: OPEN + 0.2, turn: at.turn - 16, pitch: 9, near: 0.044, target: at.aim(5.78, 0.5, 0) }, { at: TURN - 0.4, turn: at.turn - 14, pitch: 9, near: 0.044, target: at.aim(5.72, 0.5, 0) }, { at: TURN + 0.7, turn: at.turn - 8, pitch: 11, near: 0.078, target: at.aim(4.6, 0.6, 0) }, { at: TURN + 1.5, turn: at.turn - 7, pitch: 11, near: 0.082, target: at.aim(4.5, 0.6, 0) }, { at: TURN + 3, turn: at.turn, pitch: 14, near: 0.285, target: at.aim(0, 1.05, 0) }, { at: END, turn: at.turn, pitch: 14, near: 0.3, target: at.aim(0.05, 1.05, 0) },
      ],
      light: (t) => ({ night: 0.74 * hold(t, 0, 0.4, END - 0.5, END), sky: ['#07080f', '#1a1c30'], sun: '#ffdcae', much: 0.95 * hold(t, 0, 0.4, END - 0.6, END), dim: 0.9 }),
      play(t) {
        const x = walkTo(t), up = ramp(t, 0.75, 1.15), out = ramp(t, 1.25, 1.75), tip = hold(t, WALK, WALK + 0.2, THERE - 0.3, THERE), stepping = (t - WALK) / step * Math.PI, wait = hold(t, LOCK + 0.1, LOCK + 0.4, END, END + 1), need = (k: number) => Math.sin(t * 13 + k), look = hold(t, TURN + 0.05, TURN + 0.25, TURN + 1.1, TURN + 1.4), fright = hop(t, AWAKE + 0.05, AWAKE + 0.45), back = ramp(t, AWAKE + 0.1, SHUT + 0.2)
        // Out of bed.
        const lie = V(BX + 0.08, 0.27, -0.12), stand = V(BX + 0.62, 0, 0.3)
        if (t < WALK) { he.g.position.lerpVectors(lie, stand, out); he.g.position.y += 0.18 * hop(t, 1.25, 1.75); he.g.rotation.set(-1.45 * (1 - up), 1.35 * out, 0); if (t > 1.8) he.g.position.x = lerp(stand.x, -5.05, ramp(t, 1.9, WALK)) } else { he.g.position.set(x - 0.16 * back, 0.05 * tip * Math.abs(Math.sin(stepping)) + 0.14 * fright + 0.025 * wait * Math.abs(need(0)), 0.3); he.g.rotation.set(0.08 * tip, lerp(lerp(1.35, 1.75, ramp(t, THERE - 0.3, THERE)), -1.2, look), 0.07 * tip * Math.sin(stepping) + 0.11 * wait * need(0)) }
        he.g.position.z = t < WALK ? he.g.position.z : lerp(0.3, 0.38, ramp(t, THERE - 1, THERE))
        he.arms[1].rotation.set(-1.25 * ramp(t, 1.8, 2.1) + 0.1 * tip * Math.sin(stepping), 0, 0); he.arms[0].rotation.set(-0.3 * tip - 1.2 * hold(t, OPEN - 0.3, OPEN, OPEN + 0.4, OPEN + 0.7) - 0.9 * wait, 0, 0.5 * wait); lamp.rotation.x = -he.arms[1].rotation.x; lamp.visible = t > 1.85
        he.g.updateMatrixWorld(true); lamp.localToWorld(p.set(0, -0.1, 0)); g.worldToLocal(p); const on = ramp(t, 1.85, 2.05) * (0.92 + 0.08 * Math.sin(t * 17) * Math.sin(t * 7)); spark.position.copy(p); spark.scale.setScalar(0.75 * Math.max(0.01, on)); pool.position.set(p.x, 1.05, FACE + 0.4); pool.scale.setScalar(2.9 * Math.max(0.01, on))
        sleeper.visible = t < LOCK - 0.7; quilt.position.set(0.05 * out, 0, 0.14 * out); quilt.rotation.y = -0.12 * out
        // What the lantern has touched goes on shining.
        for (let i = 0; i < stones.length; i++) { const k = ramp(t, seen[i], seen[i] + 0.35), flash = hold(t, seen[i], seen[i] + 0.15, seen[i] + 0.35, seen[i] + 1.1), tw = Math.max(0, Math.sin(t * (2.5 + 2 * dice(i, 7)) + i * 2.4)) ** 6; hue.copy(dull).lerp(pale, k * (0.72 + 0.28 * dice(i, 8))).lerp(white, Math.min(1, k * Math.max(0.9 * flash, tw))); ore.mesh.setColorAt(i, hue) } ore.send(); gleams.forEach((m, l) => (m.opacity = 0.2 * ramp(t, lit[l] - 0.2, lit[l] + 0.4)))
        // Taken.
        const swing = ramp(t, OPEN, OPEN + 0.55) * (1 - ramp(t, SHUT, SHUT + 0.27)); door.rotation.y = 1.9 * swing + 0.03 * hold(t, SHUT + 0.27, SHUT + 0.29, SHUT + 0.31, SHUT + 0.36); bats.forEach(({ o, eyes }, i) => { const w = part(t, AWAKE + i * 0.09, AWAKE + 0.14 + i * 0.09); eyes.scale.setScalar(Math.max(0.01, pop(w))); o.rotation.z = 0.05 * Math.sin(t * 1.8 + i) * (1 - w); o.visible = t > OPEN - 0.1 && t < SHUT + 0.4 }); wing.visible = t > SHUT - 0.2 && t < SHUT + 0.3; wing.scale.setScalar(Math.max(0.01, 1.5 * ramp(t, SHUT - 0.2, SHUT))); wing.rotation.set(0, lerp(1.2, 0.1, ramp(t, SHUT, SHUT + 0.25)), 0)
        const locked = t > LOCK; free.visible = !locked; taken.visible = locked; lock.scale.setScalar(1 + 0.8 * hop(t, LOCK, LOCK + 0.25)); peep.forEach((o) => { o.visible = t > LOCK + 0.5; o.scale.set(1, Math.max(0.05, 1 - hold(t, LOCK + 1.1, LOCK + 1.16, LOCK + 1.2, LOCK + 1.26) - hold(t, END - 1.3, END - 1.24, END - 1.2, END - 1.14)), 1) })
        // One does not push in.
        ;[{ o: wife.g, i: 0 }, { o: pony, i: 1 }, { o: king.g, i: 2 }].forEach(({ o, i }) => { const k = ramp(t, LOCK - 0.6 + i * 0.25, TURN + 0.1 + i * 0.25), to = [4.62, 3.92, 3.2][i], bob = hold(k, 0, 0.05, 0.95, 1), stay = ramp(t, TURN + 0.3 + i * 0.25, TURN + 0.6 + i * 0.25); o.visible = t > LOCK - 0.6 + i * 0.25; o.position.set(lerp(to - 3.4, to, k), 0.03 * bob * Math.abs(Math.sin(t * 11 + i)) + 0.025 * stay * Math.abs(need(i + 1)), 0.32); o.rotation.set(0, i === 1 ? 0.08 : 1.2, (i === 1 ? 0.03 : 0.11) * stay * need(i + 1)); if (i === 1) { pony.trot(0.4 * bob, t); pony.nod(0.3 * Math.sin(t * 3)) } })
        for (const f of [wife, king]) f.arms.forEach((a, k) => a.rotation.set(-0.75, 0, k ? -0.5 : 0.5))
      },
    }
  },
})
