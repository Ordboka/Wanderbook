import * as T from 'three'
import { TAU, boing, dice, hold, hop, lerp, part, ramp } from '@/engine/ease'
import { dots, spell } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, beat, chord, crowd, mould } from '@/engine/stagecraft'
import { DOTTED, NAME, folk, from, plot, quiet } from '../stage'

export const title = 'You take what you have'
const YAW = 50, TOP = 0.88, WIDE = 6.6, MID = 0.52

export default defineFinale({
  text: 'Every Swede can quote Cajsa Warg, who was born in Örebro in 1703 and wrote the cookbook of her century: “You take what you have.” She never wrote it. What her book does say is “you take, if you can get it”, and that is not quite as helpful.',
  source: 'https://sv.wikipedia.org/wiki/Cajsa_Warg',

  // Guests, and no plan. Cajsa Warg empties one basket after the other over the table: sausages, carrots, herring, buns, cucumber. In the last basket there is one pea. The cat goes after it, turns round twice, as cats do, and lies down exactly where something was missing.
  show(stage) {
    const { kit, sound } = stage
    const TOSS = 0.95, GO = 1.6, EACH = 1.22, EMPTY = 7.9, PEA = 9.0, LEAP = 10.0, CURL = 12.3, SPRIG = 13.7, FORK = 15.0, SWAT = 16.0, END = 18.6
    quiet(stage, 3, 14, 2, 15)
    const room = plot(stage, 8.55, 0, 8.85, YAW), F = 0.72, name = spell(NAME, stage, DOTTED), S = WIDE / name.wide, put = (x: number, y: number, z = 0, out = V()) => out.set(x * S, F + TOP + z * S, MID - y * S)

    // ---------- the kitchen, on a floor of its own ----------
    kit.box(room, '#8a5f40', 8.9, F - 0.02, 3.25, 0, 0, -0.12); for (let i = 0; i < 13; i++) kit.box(room, ['#c08a58', '#b47f4e', '#c99462'][i % 3], 8.9, 0.02, 0.243, 0, F - 0.02, -1.62 + i * 0.25)
    kit.box(room, '#e9c98a', 8.9, 1.62, 0.1, 0, F, -1.7); kit.box(room, '#4f7f8a', 8.9, 0.62, 0.12, 0, F, -1.7); kit.box(room, '#f4ead2', 8.9, 0.05, 0.16, 0, F + 0.62, -1.7); kit.box(room, '#6b4a34', 8.94, 0.09, 0.18, 0, F + 1.6, -1.7)
    kit.box(room, '#7a5236', 8.5, 0.05, 0.42, 0, F + 0.74, -1.42); for (const x of [-4.1, -2, 0, 2, 4.1]) kit.box(room, '#6b4630', 0.07, 0.74, 0.36, x, F, -1.42)
    kit.rod(room, '#4a4650', [-4, F + 1.5, -1.6], [4, F + 1.5, -1.6], 0.014); for (let i = 0; i < 13; i++) { const x = -3.7 + i * 0.62, r = 0.1 + 0.05 * dice(i, 3), g = kit.group(room, x, F + 1.5, -1.58); kit.rod(g, '#4a4650', [0, 0, 0], [0, -0.16, 0], 0.009); const pan = kit.disk(g, i % 3 ? '#c9743c' : '#dc8f4c', r, 0.05, 0, 0, 0, r * 0.92, 20); pan.rotation.x = Math.PI / 2; pan.position.set(0, -0.16 - r, 0) }
    // The table, with the good cloth.
    kit.box(room, '#fbf6ea', 7.5, 0.05, 2.2, 0, F + TOP - 0.05, MID - 0.08); kit.box(room, '#fbf6ea', 7.52, 0.24, 0.03, 0, F + TOP - 0.28, MID + 1.02); for (const s of [-1, 1]) kit.box(room, '#fbf6ea', 0.03, 0.24, 2.2, s * 3.76, F + TOP - 0.28, MID - 0.08); kit.box(room, '#3f6fa8', 7.54, 0.035, 0.035, 0, F + TOP - 0.24, MID + 1.022); for (const x of [-3.5, 3.5]) for (const z of [-0.95, 0.8]) kit.box(room, '#7a5236', 0.13, TOP - 0.06, 0.13, x, F, MID + z)
    for (const [x, z] of [[-2.5, -1.02], [0.36, -1.02]]) { kit.disk(room, '#c8962f', 0.09, 0.02, x, F + TOP, MID + z); kit.disk(room, '#c8962f', 0.022, 0.1, x, F + TOP, MID + z); kit.disk(room, '#fff8e6', 0.028, 0.2, x, F + TOP + 0.1, MID + z); kit.ball(room, kit.lit('#ffd36a'), 0.024, x, F + TOP + 0.34, MID + z, 0.045); kit.halo(room, '#ffb54f', 0.9, x, F + TOP + 0.34, MID + z, { always: true, strength: 0.55 }) }

    // ---------- what there is ----------
    const fish = (g: T.Group) => { kit.ball(g, '#3f7299', 0.12, 0, 0.042, 0, 0.042, 0.05); kit.ball(g, '#dfe9ee', 0.108, 0, 0.03, 0.012, 0.032, 0.05); kit.ball(g, '#1d2430', 0.011, 0.085, 0.062, 0.03); for (const s of [-1, 1]) kit.box(g, '#2f5a80', 0.06, 0.012, 0.028, -0.13, 0.036, s * 0.022).rotation.y = s * 0.6 }
    const FOOD: [gap: number, make: (g: T.Group) => void][] = [
      [0.172, (g) => { const c = '#b5402c'; kit.ball(g, c, 0.118, 0, 0.072, 0, 0.07, 0.074); kit.ball(g, '#d9674a', 0.07, 0, 0.115, 0.012, 0.03, 0.026); for (const s of [-1, 1]) kit.ball(g, '#7f2a1e', 0.02, s * 0.115, 0.066, 0) }],
      [0.2, (g) => { const c = kit.cone(g, '#f07f22', 0.068, 0.27, 0, 0.062, 0, 10); c.rotation.z = -Math.PI / 2; c.position.x = -0.13; for (const s of [-1, 0, 1]) kit.ball(g, '#4f9a3c', 0.05, -0.165, 0.075, s * 0.03, 0.022, 0.018).rotation.y = s * 0.6 }],
      [0.2, (g) => { const f = kit.group(g); f.scale.set(1.22, 1.2, 1.5); fish(f as T.Group) }],
      [0.142, (g) => { kit.ball(g, '#d18a36', 0.1, 0, 0.058, 0, 0.062); kit.ball(g, '#a95f20', 0.05, 0, 0.1, 0, 0.022); kit.ball(g, '#f3cf86', 0.024, 0.01, 0.118, 0.01, 0.01) }],
      [0.108, (g) => { const d = kit.group(g); d.rotation.z = 0.35; kit.disk(d, '#2f7a34', 0.097, 0.024, 0, 0.03, 0, 0.097, 18); kit.disk(d, '#cfe9a0', 0.082, 0.026, 0, 0.03, 0, 0.082, 18); kit.disk(d, '#a8d070', 0.045, 0.028, 0, 0.03, 0, 0.045, 12) }],
    ]
    const span = [0, 1, 2, 3, 4, 5].map((l) => { const xs = name.strokes.filter((s) => s.letter === l).flatMap((s) => [0, 0.2, 0.4, 0.6, 0.8, 1].map((k) => s.at(k).x)); return ((Math.min(...xs) + Math.max(...xs)) / 2) * S })
    const beds = FOOD.map(([gap, make], l) => { const strokes = name.strokes.filter((s) => s.letter === l && s.long > 0.1), at = dots(strokes, gap), n = at.length; const c = crowd(room, mould(make), n); c.mesh.castShadow = true; const from = GO + l * EACH; return { c, at: at.map((d, i) => ({ p: put(d.x, d.y), turn: d.turn, i, go: from + (i / n) * (EACH - 0.25) })), n, l, from } })
    const apples = name.strokes.filter((s) => s.letter === 0 && s.long < 0.1).map((s) => { const q = s.at(0.5), g = kit.live(room); kit.ball(g, '#c92f2a', 0.125, 0, 0.108, 0, 0.112); kit.ball(g, '#e8b04a', 0.06, 0.05, 0.15, 0.05, 0.05); kit.rod(g, '#5a3a24', [0, 0.2, 0], [0.02, 0.28, 0], 0.011); kit.ball(g, '#4f9a3c', 0.045, 0.06, 0.25, 0, 0.012, 0.024); return { g, p: put(q.x, q.y - 0.01) } })
    const baskets = span.map((x, l) => { const g = kit.live(room, x, F + 0.79, -1.4); kit.lathe(g, '#b98a4c', [[0, 0], [0.2, 0], [0.27, 0.2], [0.255, 0.2], [0.19, 0.02], [0, 0.02]], 0, 0, 0, 18); kit.ring(g, '#8f6432', 0.262, 0.018, 0, 0.2, 0).rotation.x = Math.PI / 2; for (const y of [0.06, 0.13]) kit.ring(g, '#9c7038', 0.207 + y * 0.32, 0.012, 0, y, 0).rotation.x = Math.PI / 2; const heap = kit.live(g); if (l < 5) for (let i = 0; i < 9; i++) { const q = kit.group(heap, 0.13 * Math.cos(i * 2.4) * (i ? 1 : 0), 0.1 + 0.05 * (i % 3), 0.13 * Math.sin(i * 2.4) * (i ? 1 : 0)); FOOD[l][1](q as T.Group); q.rotation.y = i * 1.3 } return { g, heap, x } })
    const pea = kit.live(room); kit.ball(pea, '#6fbf3a', 0.045); const ox = span[5], RX = 0.38 * S - 0.02, RZ = 0.5 * S - 0.02

    // ---------- who is there ----------
    const cook = folk(kit, room, '#7a3f5a', { skirt: '#5a2f46', hair: '#8a6a4a' }, 2.65); kit.box(cook, '#fbf6ea', 0.13, 0.16, 0.02, 0, 0.13, 0.108); kit.ball(cook, '#fbf6ea', 0.1, 0, 0.485, -0.03, 0.075); kit.ring(cook, '#fbf6ea', 0.093, 0.02, 0, 0.465, -0.018).rotation.x = Math.PI / 2 - 0.25; kit.ball(cook, '#e8927c', 0.016, 0, 0.415, 0.092); for (const s of [-1, 1]) kit.ball(cook, '#f0a58c', 0.018, s * 0.055, 0.405, 0.07, 0.014, 0.01)
    const book = kit.live(room); for (const s of [-1, 1]) { const p = kit.box(book, '#fffaf0', 0.24, 0.03, 0.34, s * 0.12, 0, 0); p.rotation.z = s * 0.16; const c = kit.box(book, '#7a2f2a', 0.26, 0.02, 0.37, s * 0.125, -0.018, 0); c.rotation.z = s * 0.16; for (let i = 0; i < 6; i++) kit.box(book, '#8a8078', 0.17, 0.004, 0.012, s * 0.12, 0.034, -0.12 + i * 0.045).rotation.z = s * 0.16 }
    const girl = folk(kit, room, '#e0a13a', { skirt: '#3f6f8a', hair: '#d9a441' }, 2.1), lord = folk(kit, room, '#3f5fa0', { trousers: '#f0ead8', hair: '#f4f2ec' }, 2.55); for (const s of [-1, 1]) for (const y of [0.4, 0.44]) kit.ball(lord, '#f4f2ec', 0.032, s * 0.093, y, 0.0); kit.box(lord, '#ffffff', 0.09, 0.11, 0.02, 0, 0.26, 0.082).rotation.x = -0.3; kit.ball(lord, '#eaa588', 0.022, 0, 0.42, 0.092); for (const s of [-1, 1]) kit.ball(girl, '#d9a441', 0.03, s * 0.095, 0.4, -0.02, 0.055)
    girl.position.set(-4.08, F, 0.6); girl.rotation.y = 1.15; lord.position.set(4.1, F, 0.3); lord.rotation.y = -1.15
    const spoon = kit.live(girl.arms[1], 0.02, -0.19, 0); kit.rod(spoon, '#cfd6da', [0, 0.03, 0], [0, -0.13, 0], 0.009); kit.ball(spoon, '#cfd6da', 0.026, 0, -0.15, 0, 0.034, 0.01); const fork = kit.live(lord.arms[0], -0.02, -0.19, 0); kit.rod(fork, '#cfd6da', [0, 0.03, 0], [0, -0.12, 0], 0.009); for (const s of [-1, 0, 1]) kit.rod(fork, '#cfd6da', [s * 0.016, -0.11, 0], [s * 0.016, -0.17, 0], 0.005); kit.box(fork, '#cfd6da', 0.042, 0.01, 0.012, 0, -0.115, 0); fork.scale.setScalar(1.5)

    // ---------- the cat: a row of balls that can be a cat or a letter ----------
    const N = 54, coat = crowd(room, new T.SphereGeometry(1, 18, 12), N, new T.MeshStandardMaterial({ roughness: 0.95 })); coat.mesh.castShadow = true; for (let i = 0; i < N; i++) coat.tint(i, i % 6 < 2 && i > 7 ? '#b5591c' : '#ee9438')
    const head = kit.live(room); kit.ball(head, '#ee9438', 0.175, 0, 0, 0, 0.15, 0.15); kit.ball(head, '#fff1dc', 0.07, 0, -0.045, 0.115, 0.05, 0.055); kit.ball(head, '#d9705a', 0.02, 0, -0.012, 0.165, 0.014); for (const s of [-1, 1]) { const e = kit.cone(head, '#ee9438', 0.065, 0.12, s * 0.1, 0.09, 0, 4); e.rotation.z = -s * 0.28; const i = kit.cone(head, '#f6b9a0', 0.036, 0.075, s * 0.099, 0.095, 0.026, 4); i.rotation.z = -s * 0.28; for (const k of [-1, 1]) kit.rod(head, '#fff8ee', [s * 0.05, -0.03, 0.14], [s * 0.21, -0.03 + k * 0.025, 0.12], 0.004) } for (const x of [-0.05, 0, 0.05]) kit.box(head, '#b5591c', 0.02, 0.02, 0.1, x, 0.128, 0.04)
    const open = [-1, 1].map((s) => { const g = kit.live(head, s * 0.066, 0.03, 0.128); kit.ball(g, '#d9ee6a', 0.032); kit.ball(g, '#1d1a22', 0.014, 0, 0, 0.026, 0.025); return g }), shut = [-1, 1].map((s) => { const g = kit.live(head, s * 0.066, 0.02, 0.145); kit.tube(g, '#5a2c14', [[-0.032, 0.008, -0.004], [0, -0.01, 0.004], [0.032, 0.008, -0.004]], 0.007); return g })
    const legs = [0, 1, 2, 3].map((i) => { const g = kit.live(room); kit.rod(g, '#ee9438', [0, 0, 0], [0, -0.2, 0], 0.042); kit.ball(g, '#fff1dc', 0.05, 0, -0.2, 0, 0.034); void i; return g }), paw = kit.live(room); kit.rod(paw, '#ee9438', [0, 0, 0], [0.3, 0.02, 0], 0.05); kit.ball(paw, '#fff1dc', 0.066, 0.32, 0.02, 0)
    const sprig = kit.live(room); for (let i = 0; i < 7; i++) kit.ball(sprig, i % 2 ? '#3f8f3a' : '#57a84a', 0.045, 0.05 * Math.cos(i * 2.4), 0.05 + 0.03 * (i % 3), 0.05 * Math.sin(i * 2.4)); kit.rod(sprig, '#57a84a', [0, 0, 0], [-0.1, 0.0, 0.06], 0.012)
    /** The way of the cat, in units: before 0 along the shelf and down onto the table, after that round and round. */
    const ring = (TAU * (RX + RZ)) / 2, trail = (s: number, out: T.Vector3) => { if (s < 0) { const k = ramp(-s, 0.05, 0.75); return out.set(ox - s, F + lerp(TOP, 0.79, k) + 0.32 * hop(-s, 0.05, 0.75), lerp(MID - RZ, -1.42, k)) } const a = (s / ring) * TAU; return out.set(ox - Math.sin(a) * RX, F + TOP, MID - Math.cos(a) * RZ) }
    const p = V(), q = new T.Quaternion(), a = V(), e = new T.Euler(), sz = V(), REST = -1.0, FINAL = ring * 2.44
    const TUNE = [62, 66, 69, 74, 73, 69, 66, 69, 67, 71, 74, 71, 69, 66, 64, 61], place = (t: number) => { const l = Math.min(5, Math.max(0, (t - GO) / EACH)), i = Math.min(4, Math.floor(l)); return lerp(span[i], span[i + 1], ramp(l - i, 0.72, 1)) }
    return {
      seconds: END,
      cues: [
        ...beat(0.2, 0.3, 5, (i) => sound.note(i % 2 ? 79 : 76, { voice: 'glass', dur: 0.06, vol: 0.09 })), [TOSS, () => sound.glide(300, 700, { dur: 0.25, vol: 0.05 })], [TOSS + 0.55, () => sound.note(40, { voice: 'wood', dur: 0.15, vol: 0.2 })],
        ...beat(GO, EACH / 8, 40, (i) => { sound.note(TUNE[i % 16], { voice: 'glass', dur: 0.14, vol: 0.075 }); if (i % 4 === 0) sound.note([38, 45, 43, 45][(i / 4) % 4], { voice: 'organ', dur: 0.4, vol: 0.06 }) }), ...beds.flatMap((r) => r.at.filter((_, i) => i % 2 === 0).map((d): Cue => [d.go + 0.55, () => { if (r.l === 2) sound.hiss({ from: 900, to: 500, dur: 0.06, vol: 0.09 }); else sound.note([50, 62, 0, 45, 74][r.l], { voice: 'wood', dur: 0.05, vol: 0.09 }) }])),
        ...[0, 0.2, 0.4].map((c): Cue => [EMPTY + 0.75 + c - 0.1, () => sound.hiss({ from: 700, to: 500, dur: 0.1, vol: 0.09 })]), [PEA + 0.35, () => sound.note(88, { voice: 'glass', dur: 0.3, vol: 0.13 })], [PEA + 0.6, () => sound.note(88, { voice: 'glass', dur: 0.2, vol: 0.08 })], [PEA + 0.75, () => sound.note(88, { voice: 'glass', dur: 0.15, vol: 0.05 })],
        [LEAP + 0.35, () => sound.note(43, { voice: 'wood', dur: 0.15, vol: 0.15 })], ...beat(LEAP + 0.5, 0.16, 11, (i) => sound.note([62, 66, 69, 66][i % 4], { voice: 'wood', dur: 0.05, vol: 0.06 })), ...beat(CURL + 0.5, 0.72, 4, (i) => sound.hiss({ from: i % 2 ? 130 : 170, to: i % 2 ? 170 : 130, dur: 0.68, vol: 0.14 })), [CURL + 0.35, () => sound.tune('74:1 69:1 66:1 62:2', { bpm: 260, voice: 'glass', vol: 0.07 })],
        [SPRIG, () => { sound.note(81, { voice: 'glass', dur: 0.6, vol: 0.1 }); sound.note(86, { voice: 'glass', dur: 0.6, vol: 0.07, delay: 0.09 }) }], [FORK + 0.3, () => sound.glide(1500, 1900, { dur: 0.25, vol: 0.03 })], [SWAT, () => { sound.hiss({ from: 5200, to: 3000, dur: 0.4, vol: 0.16 }); sound.note(38, { voice: 'wood', dur: 0.1, vol: 0.2 }) }], [SWAT + 0.35, () => { for (const [i, n] of [91, 86, 93].entries()) sound.note(n, { voice: 'glass', dur: 0.1, vol: 0.08, delay: i * 0.12 }) }],
        [SWAT + 1.0, () => sound.tune('69:.5 74:.5 78:.5 81:2', { bpm: 230, voice: 'glass', vol: 0.09 })], chord(sound, SWAT + 1.35, [38, 50, 57, 62, 66], { dur: 1.2 }),
      ],
      shots: [
        { at: 0, turn: from(YAW - 6), pitch: 15, near: 0.075, target: room.aim(-2.3, F + 1.2, -0.7) }, { at: TOSS + 0.4, turn: from(YAW - 2), pitch: 18, near: 0.085, target: room.aim(-2.1, F + 1.2, -0.6) }, { at: GO + 1.6, turn: from(YAW), pitch: 38, near: 0.2, target: room.aim(-1.1, F + 0.9, 0.1) },
        { at: 5.6, turn: from(YAW), pitch: 44, near: 0.265, target: room.aim(0, F + 0.8, 0.2) }, { at: EMPTY - 0.2, turn: from(YAW), pitch: 42, near: 0.255, target: room.aim(0.2, F + 0.8, 0.2) }, { at: EMPTY + 0.8, turn: from(YAW + 2), pitch: 30, near: 0.12, target: room.aim(2.5, F + 1, 0) }, { at: LEAP + 0.5, turn: from(YAW + 2), pitch: 36, near: 0.115, target: room.aim(2.6, F + 0.95, 0.1) }, { at: CURL + 0.7, turn: from(YAW + 2), pitch: 38, near: 0.115, target: room.aim(2.6, F + 0.95, 0.1) },
        { at: SPRIG + 0.6, turn: from(YAW), pitch: 46, near: 0.245, target: room.aim(0, F + 0.8, 0.2) }, { at: FORK, turn: from(YAW), pitch: 46, near: 0.242, target: room.aim(0, F + 0.8, 0.2) }, { at: SWAT - 0.35, turn: from(YAW - 6), pitch: 28, near: 0.1, target: room.aim(3.1, F + 1.05, 0.35) }, { at: SWAT + 0.7, turn: from(YAW - 4), pitch: 28, near: 0.105, target: room.aim(3.1, F + 1.05, 0.35) }, { at: END - 0.5, turn: from(YAW), pitch: 44, near: 0.242, target: room.aim(0, F + 0.8, 0.2) }, { at: END, turn: from(YAW), pitch: 44, near: 0.242, target: room.aim(0, F + 0.8, 0.2) },
      ],
      light: (t) => ({ night: 0.32 * hold(t, 0, 0.8, END - 0.8, END), sky: ['#3f3a6a', '#d98f6a'], sun: '#ffc98a', much: 0.8 * hold(t, 0, 0.8, END - 0.8, END) }),
      play(t) {
        // ---------- Cajsa Warg ----------
        const work = t > GO && t < GO + 5 * EACH, x = t < GO ? span[0] : place(t), shake = hold(t, EMPTY + 0.45, EMPTY + 0.75, PEA + 0.2, PEA + 0.6), what = hold(t, PEA + 0.7, PEA + 0.9, LEAP + 0.3, LEAP + 0.6), shrug = hold(t, CURL + 0.75, CURL + 0.95, CURL + 1.05, CURL + 1.25), give = hold(t, SPRIG - 0.35, SPRIG - 0.1, SPRIG + 0.05, SPRIG + 0.4), glad = hold(t, SWAT + 1, SWAT + 1.2, END, END + 1)
        cook.position.set(x - (t > EMPTY ? 0.62 * ramp(t, PEA + 0.6, PEA + 1) : 0), F + 0.04 * Math.abs(Math.sin(t * 10.3)) * (work ? 1 : 0), -0.98); cook.rotation.set(0.12 * give, 0.5 * ramp(t, PEA + 0.6, PEA + 0.9) + (work ? 0.18 * Math.sin(t * 5.1) : 0), 0)
        cook.arms.forEach((o, i) => { const s = i ? 1 : -1, w = Math.sin(t * 10.3 + i * Math.PI); o.rotation.set(t < TOSS ? -1.15 : work ? -1.9 + 0.95 * w : -0.3, 0, s * (work ? 0.12 : 0.1)); if (t > TOSS && t < GO) o.rotation.x = -1.15 - 1.6 * hop(t, TOSS, TOSS + 0.5); if (shake) o.rotation.x = lerp(o.rotation.x, -1.75 + 0.18 * Math.sin(t * 31), shake); o.rotation.z += s * (0.9 * shrug + 0.6 * what + 0.9 * glad); o.rotation.x -= 0.6 * shrug + 1.3 * (i ? give : 0) + 1.7 * glad })
        const fly = part(t, TOSS, TOSS + 0.55); book.visible = t < TOSS + 0.55; book.position.set(span[0] + 0.6 * fly, lerp(F + 1.0, F + 0.7, fly) + 0.9 * hop(fly, 0, 1), lerp(-0.62, -1.9, fly)); book.rotation.set(0.75 - 7 * fly, 0, 0)
        if (fly >= 1) book.visible = false
        // ---------- the food, over her head ----------
        for (const { c, at, l } of beds) { for (const { p: to, turn, i, go } of at) { const k = part(t, go, go + 0.55); a.set(span[l] + 0.2 * (dice(i, l) - 0.5), F + 1.0, -1.4); p.lerpVectors(a, to, k); p.y += 1.0 * hop(k, 0, 1) + 0.05 * hop(t, go + 0.55, go + 0.7) + 0.06 * hop(t, SWAT + 0.02, SWAT + 0.2) * (l > 2 ? 1 : 0); c.put(i, p, q.setFromEuler(e.set((1 - k) * 7 * (dice(i, 5) - 0.5), turn + (l === 3 ? i : 0), (1 - k) * 9, 'YXZ')), k > 0 ? 1 : 0) } c.send() }
        baskets.forEach(({ g, heap, x: bx }, l) => { heap.scale.setScalar(Math.max(0.01, 1 - ramp(t, GO + l * EACH + 0.3, GO + (l + 1) * EACH - 0.1))); heap.visible = l < 5 && t < GO + (l + 1) * EACH - 0.12; if (l === 5) { const up = shake; g.position.set(bx - 0.05 * up, F + lerp(0.79, 1.42, up), lerp(-1.4, -0.42, up)); g.rotation.x = 2.7 * hold(t, EMPTY + 0.75, EMPTY + 1.05, PEA + 0.15, PEA + 0.5) + 0.12 * Math.sin(t * 31) * up } })
        apples.forEach(({ g, p: to }, i) => { const go = GO + EACH * 0.72 + i * 0.16, k = part(t, go, go + 0.5); a.set(span[0], F + 1, -1.4); g.position.lerpVectors(a, to, k); g.position.y += 0.9 * hop(k, 0, 1); g.rotation.z = TAU * (1 - k) * (i ? -1 : 1) + 0.35 * boing(t, go + 0.5, 14, 4); g.visible = k > 0 })
        // ---------- one pea ----------
        const f = part(t, PEA, PEA + 0.35), roll = ramp(t, PEA + 0.75, LEAP + 0.6); pea.visible = t > PEA && t < CURL + 0.3; pea.position.set(ox - 0.05 + 0.1 * roll, F + TOP + 0.045 + 0.45 * (1 - f * f) + 0.22 * hop(t, PEA + 0.35, PEA + 0.6) + 0.08 * hop(t, PEA + 0.6, PEA + 0.75), MID - 0.3 + 0.36 * roll)

        // ---------- the cat ----------
        const run = t < LEAP ? REST - 0.06 * hold(t, LEAP - 0.35, LEAP - 0.05, LEAP, LEAP + 0.1) : lerp(REST, FINAL, 1 - (1 - part(t, LEAP, CURL + 0.4)) ** 1.55), curl = ramp(t, CURL - 0.4, CURL + 0.7), sink = ramp(t, CURL - 0.35, CURL + 0.05), walk = hold(t, LEAP, LEAP + 0.2, CURL - 0.3, CURL + 0.3), loaf = 1 - ramp(t, LEAP - 0.2, LEAP), long = lerp(lerp(0.95, 0.72, loaf), ring * 0.93, curl), breath = 0.012 * Math.sin(t * 4.4)
        for (let i = 0; i < N; i++) {
          const k = i / (N - 1), s = run - 0.1 - k * long, tail = part(k, 0.66, 0.74), body = lerp(0.125, 0.15, Math.sin(Math.min(1, k / 0.66) * Math.PI)) + 0.025 * curl * Math.sin(Math.min(1, k / 0.6) * Math.PI) + breath * (1 - tail), r = lerp(body, lerp(0.05, lerp(0.125, 0.07, part(k, 0.74, 1)), curl), tail)
          trail(s, p); p.y += r * 0.9 + 0.19 * (1 - sink) * (1 - loaf) + tail * (1 - sink) * (0.42 * part(k, 0.7, 1) * (1 - loaf)) + 0.09 * tail * hop((t * 0.9) % 1, 0, 1) * part(k, 0.9, 1) * curl; coat.put(i, p, q.identity(), sz.set(r, r * 0.92, r))
        } coat.send()
        trail(run, p); trail(run + 0.05, a); const low = Math.max(sink, loaf * 0.6), wake = hold(t, SWAT - 0.3, SWAT - 0.12, SWAT + 1.1, SWAT + 1.5), face = Math.atan2(a.x - p.x, a.z - p.z); p.y += lerp(0.44, 0.19, low) + 0.02 * Math.sin(t * 13) * walk; const watch = hold(t, PEA + 0.3, PEA + 0.5, LEAP, LEAP + 0.2); if (curl > 0) p.z += 0.09 * curl; head.position.copy(p); let turn = 0.15 - face; turn -= Math.round(turn / TAU) * TAU; head.rotation.set(0.1 + 0.12 * curl - 0.1 * wake, face + turn * Math.max(curl, loaf * (0.4 + 0.6 * watch)) + 0.75 * wake, 0.12 * curl * (1 - wake), 'YXZ')
        const eyes = t < PEA + 0.4 || (t > CURL + 0.55 && t < SWAT - 0.28) || t > SWAT + 1.3; open.forEach((o, i) => { o.visible = !eyes && !(t < SWAT - 0.12 && t > CURL + 0.6 && i === 0) }); shut.forEach((o, i) => (o.visible = !open[i].visible))
        legs.forEach((o, i) => { trail(run - (i < 2 ? 0.2 : 0.62) * (long < 1 ? long / 0.95 : 1), p); o.visible = sink < 0.95 && loaf < 0.7; const s = i % 2 ? 1 : -1; o.position.set(p.x + 0.0, p.y + 0.23 * (1 - sink), p.z + s * 0.07); o.rotation.y = face; o.rotation.x = 0.55 * Math.sin(t * 19 + (i % 3 ? Math.PI : 0)) * walk })
        const hit = hop(t, SWAT - 0.1, SWAT + 0.28); paw.visible = hit > 0.02; paw.position.set(ox + RX + 0.02, F + TOP + 0.2 + 0.12 * hit, MID + 0.1); paw.rotation.set(0, -0.15, 0.55 - 0.9 * part(t, SWAT - 0.1, SWAT + 0.12)); paw.scale.set(Math.max(0.05, hit), 1, 1)
        sprig.visible = t > SPRIG - 0.3; const land = part(t, SPRIG - 0.3, SPRIG); sprig.position.set(ox - RX * 0.72, F + TOP + lerp(0.7, 0.27, land * land), MID - RZ * 0.68)

        // ---------- the guests ----------
        const bang = t < GO ? Math.max(0, Math.sin((t - 0.05) * (Math.PI / 0.3))) : 0; girl.arms[1].rotation.set(-1.2 - 0.5 * bang - 1.2 * glad, 0, 0.1); girl.arms[0].rotation.set(-0.9 - 1.5 * glad - 1.2 * hold(t, CURL + 0.5, CURL + 0.8, SPRIG + 0.6, SPRIG + 1), 0, -0.2); girl.position.y = F + 0.06 * Math.abs(Math.sin(t * 9)) * Math.max(glad, hold(t, CURL + 0.6, CURL + 0.8, SPRIG + 0.5, SPRIG + 0.9))
        const poke = hold(t, FORK, FORK + 0.7, SWAT - 0.02, SWAT + 0.12), shock = hold(t, SWAT, SWAT + 0.12, SWAT + 0.9, SWAT + 1.2); lord.position.set(4.1 - 0.02 * poke + 0.1 * shock, F + 0.1 * hop(t, SWAT, SWAT + 0.3), 0.3); lord.rotation.set(0.14 * poke - 0.18 * shock, -1.25, 0, 'YXZ'); lord.arms[0].rotation.set(-1.15 - 0.4 * bang - 0.25 * poke - 1.3 * shock - 0.9 * glad, 0, -0.1 - 0.4 * shock); lord.arms[1].rotation.set(-0.7 - 1.9 * shock - 1.4 * glad, 0, 0.1 + 0.4 * shock); fork.visible = t < SWAT + 0.08
      },
    }
  },
})
