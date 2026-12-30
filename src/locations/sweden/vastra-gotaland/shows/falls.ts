import * as T from 'three'
import { TAU, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { dots } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, band, beat, chord, crowd, ground as sheet, mould, pen } from '@/engine/stagecraft'
import { doll, face, limb } from '../../shared'
import { ground } from '../ground'
import { NAME } from '../stage'

export const title = 'The falls stand still for a photo'

export default defineFinale({
  text: 'When the king and queen came to see the falls at Trollhättan in 1754, they had their names carved into the rock beside them. Royal guests have gone on doing so ever since. The rock is called the King’s Cave, and people call it the royal guest book.',
  source: 'https://www.vastsverige.com/trollhattan-vanersborg/produkter/kungsgrottan/',

  // Eleven at night, and the gates open. The keeper plays them like an organ, and the water comes down as letters. A flash, and everything stands still, until a child cannot leave it alone.
  show(stage) {
    const { kit, root, sound, sparks } = stage, land = ground(), floor = (x: number, z: number) => Math.max(0.06, land.floor(x, z))
    const X = 7.4, Z = 13.3, Y = 0.42, H = 3.75, WIDE = 8.5, OPEN = 3.1, SHUT = 5, PLAY = 6.2, FLASH = 8.7, POKE = 11.9, AGAIN = 13.1, PRINT = 13.9, END = 18.4, FALL = 1.45
    const GATE = Y + H - 0.27, POOL = Y + 0.1, name = sheet(stage, NAME, { at: [X, Y + 0.52 + 1.27, Z + 0.3], wide: 7.7, lean: 0 })
    /** The time of the water, and of everybody who watches it. A photo stops it. */
    const wet = (t: number) => (t < FLASH ? t : t < POKE ? FLASH : t - POKE + FLASH)

    // ---------- the dam ----------
    const dam = kit.live(root, X, Y, Z), stone = ['#4b5263', '#545c6e', '#464d5d'], N = 32, PITCH = (WIDE - 0.3) / N, gx = (i: number) => X + (i - (N - 1) / 2) * PITCH
    for (let r = 0; r < 9; r++) for (let i = 0; i < 15; i++) { const w = WIDE / 14.5, x = -WIDE / 2 + (i + (r % 2 ? 0 : 0.5)) * w; if (Math.abs(x) > WIDE / 2 + 0.01) continue; kit.box(dam, stone[Math.floor(dice(i, r) * 3)], w * 0.985, 0.36, 0.3, x, -0.12 + r * 0.368, -0.04 * dice(r, i)) }
    kit.box(dam, '#2c3240', WIDE, H - 0.3, 0.2, 0, -0.1, -0.12); kit.box(dam, '#8d8f98', WIDE + 0.7, 0.09, 0.62, 0, H, -0.02); for (let i = 0; i <= N; i++) kit.box(dam, '#8d8f98', 0.04, 0.55, 0.22, gx(i) - X - PITCH / 2, H - 0.55, 0.12)
    for (const z of [-0.3, 0.27]) { for (const y of [0.2, 0.33]) kit.rod(dam, '#c9ced1', [-WIDE / 2 - 0.3, H + y, z], [WIDE / 2 + 0.3, H + y, z], 0.012); for (let i = 0; i < 18; i++) kit.rod(dam, '#c9ced1', [-WIDE / 2 - 0.3 + (i * (WIDE + 0.6)) / 17, H + 0.05, z], [-WIDE / 2 - 0.3 + (i * (WIDE + 0.6)) / 17, H + 0.33, z], 0.01) }
    // Rock on both sides, with trees that have seen it before.
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const y = i * 0.42, b = kit.ball(dam, ['#6d6a72', '#7c7780', '#625f68'][i % 3], 0.62 - i * 0.03, s * (WIDE / 2 + 0.2 + 0.18 * dice(i, s)), y, 0.12 + 0.3 * dice(i, 4) - 0.05 * i, 0.44, 0.6 - i * 0.03); b.rotation.y = i }
    for (const [x, z, h] of [[-4.75, 0.75, 0.9], [4.7, 0.6, 1]] as const) kit.spruce(dam, x, z, h, 0.1, { color: '#2f5f48' })
    kit.area(dam, kit.water('#1d4a78', '#7fb9e0'), [[-WIDE / 2, 0.1], [WIDE / 2, 0.1], [WIDE / 2, 1.0], [-WIDE / 2, 1.0]], { y: 0.0, h: 0.09, soft: false }); for (let i = 0; i < 22; i++) { const b = kit.ball(dam, ['#6d6a72', '#7c7780', '#625f68'][i % 3], 0.24, -WIDE / 2 + (i / 21) * WIDE, 0.02, 1.08 + 0.06 * dice(i), 0.13, 0.17); b.rotation.y = i }
    const gates = crowd(root, mould((g) => { kit.box(g, '#b8503a', PITCH - 0.05, 0.4, 0.05); kit.box(g, '#d8d2c2', PITCH - 0.05, 0.03, 0.06, 0, 0.36, 0) }), N)

    // ---------- the clock, and the keeper with his wheel and his levers ----------
    const tower = kit.group(dam, -WIDE / 2 + 0.35, H + 0.09, -0.12); kit.box(tower, '#a8553c', 0.62, 0.72, 0.4); kit.box(tower, '#f4efe3', 0.68, 0.05, 0.46, 0, 0.72, 0); kit.cone(tower, '#4d4a50', 0.5, 0.3, 0, 0.77, 0, 4).rotation.y = Math.PI / 4
    const dial = kit.live(tower, 0, 0.45, 0.21), disc = kit.disk(dial, kit.lit('#fff3cf'), 0.2, 0.02, 0, 0, 0, 0.2, 24); disc.rotation.x = Math.PI / 2; for (let i = 0; i < 12; i++) kit.box(dial, '#26303f', i % 3 ? 0.012 : 0.02, 0.03, 0.01, Math.sin((i / 12) * TAU) * 0.165, Math.cos((i / 12) * TAU) * 0.165 - 0.015, 0.024); const hour = kit.live(dial, 0, 0, 0.03), minute = kit.live(dial, 0, 0, 0.036); kit.box(hour, '#26303f', 0.024, 0.11, 0.008); kit.box(minute, '#26303f', 0.016, 0.16, 0.008)
    const keeper = doll(kit, dam, '#2f4f7f', { trousers: '#26303f', hat: '#26303f', hair: '#c9c5bd' }), hands = [-1, 1].map((s) => limb(kit, keeper, '#2f4f7f', s)), KX = -WIDE / 2 + 1.35; keeper.position.set(KX, H + 0.09, -0.06); kit.ball(keeper, '#c9c5bd', 0.05, 0, 0.4, 0.075, 0.022, 0.02)
    const wheel = kit.live(dam, KX, H + 0.42, 0.2); kit.ring(wheel, '#d8402f', 0.17, 0.02); for (const a of [0, 1.05, 2.1]) kit.rod(wheel, '#d8402f', [Math.cos(a) * 0.17, Math.sin(a) * 0.17, 0], [-Math.cos(a) * 0.17, -Math.sin(a) * 0.17, 0], 0.013); kit.rod(dam, '#5a606c', [KX, H + 0.09, 0.22], [KX, H + 0.42, 0.22], 0.025)
    const LX = KX + 0.75, levers = Array.from({ length: 8 }, (_, i) => { const l = kit.live(dam, LX - 0.35 + i * 0.1, H + 0.22, 0.12); kit.rod(l, '#c9ced1', [0, 0, 0], [0, 0.2, 0], 0.011); kit.ball(l, i % 2 ? '#f2c230' : '#d8402f', 0.032, 0, 0.21, 0); return l }); kit.box(dam, '#5a606c', 0.9, 0.16, 0.12, LX, H + 0.09, 0.12); kit.halo(dam, '#ffd58a', 2.2, KX + 0.3, H + 0.6, 0.35, { always: true, strength: 0.42 })

    // ---------- the water ----------
    const lit = () => new T.MeshBasicMaterial({ color: '#ffffff' }), sheets = crowd(root, new T.BoxGeometry(1, 1, 1).translate(0, -0.5, 0), N * 2, new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.5, depthWrite: false })), drop = new T.SphereGeometry(1, 6, 5), spray = crowd(root, drop, 620, lit())
    const letters = dots(name.strokes, 0.056).flatMap((d, i) => [-1, 0, 1].map((k) => { const o = k * 0.047, p = name.put(d.x - Math.sin(d.turn) * o + 0.012 * (dice(i, k + 2) - 0.5), d.y + Math.cos(d.turn) * o + 0.02 * (dice(i, k + 5) - 0.5)); return { p, r: 0.026 + 0.012 * dice(i, k + 8), row: d.letter > 6 ? 1 : 0, gate: Math.round((p.x - gx(0)) / PITCH) } })), ink = crowd(root, drop, letters.length, lit())
    const hue = new T.Color(), HUES = ['#ff5fa8', '#ffb03a', '#58e08a', '#4fc3ff', '#a98bff'].map((c) => new T.Color(c)), tint = (x: number, t: number, white: number) => { const k = (((x - X) / WIDE + 0.5) * 2.2 + t * 0.35 + 20) % HUES.length, i = Math.floor(k); return hue.lerpColors(HUES[i], HUES[(i + 1) % HUES.length], k - i).lerp(WHITE, white) }, WHITE = new T.Color('#ffffff')
    const mist = Array.from({ length: 7 }, (_, i) => kit.halo(root, ['#ff9ac8', '#ffd59a', '#a8f0c0', '#a8dcff', '#cbb8ff'][i % 5], 2.6, X - 3.6 + i * 1.2, Y + 0.35, Z + 0.7, { always: true, strength: 0.3 }))
    /** How far a gate is open at this time of the water, but for the letters. */
    const wide = (w: number, i: number) => { const a = Math.abs(i - 15.5) * 0.045; return hold(w, OPEN + a, OPEN + a + 0.12, SHUT + a, SHUT + a + 0.12) + ramp(w, AGAIN - POKE + FLASH + a, AGAIN - POKE + FLASH + a + 0.12) }, plunge = (s: number) => 1.6 * s + 2.4 * s * s
    // Which gate has to be open when: where a letter still has to come through.
    const slots = new Set(letters.map(({ p, gate }) => `${gate},${Math.round((FLASH - (GATE - p.y) / FALL) * 12)}`))

    // ---------- those who have waited since ten o'clock ----------
    const COATS = ['#d8502f', '#e0b84c', '#4f8a5a', '#f0ead8', '#7a4a94', '#e0679a', '#2f9a94', '#2f6fae'], fz = (x: number) => Z + 1.75 + 0.35 * dice(x, 3)
    const fans = [-3.85, -3.4, -2.95, -0.95, -0.5, 0.95, 1.45, 1.95, 2.4, 2.9, 3.35, 3.8].map((u, i) => { const x = X + u, z = fz(i), c = COATS[i % 8], d = doll(kit, root, c, { hair: ['#6d4630', '#e2c069', '#4a3526', '#c9c5bd', '#a8562e'][i % 5], skirt: i % 4 === 2 ? COATS[(i + 3) % 8] : undefined }), a = limb(kit, d, c, 1), b = limb(kit, d, c, -1), brolly = kit.live(a, 0.02, -0.18, 0); kit.rod(brolly, '#4a4640', [0, 0.04, 0], [0, -0.42, 0], 0.011); const cloth = kit.live(brolly, 0, -0.42, 0); kit.lathe(cloth, COATS[(i + 3) % 8], [[0, 0], [0.09, 0.012], [0.19, 0.07], [0.25, 0.15]], 0, 0, 0, 9); const p = V(x, floor(x, z), z); d.position.copy(p); d.scale.setScalar(0.95); return { d, a, b, cloth, p, i } })
    const PH = V(X + 0.16, 0, Z + 2.15); PH.y = floor(PH.x, PH.z)
    const snap = doll(kit, root, '#6b4f8a', { hat: '#8a5a34', hair: '#6d4630' }), grip = [-1, 1].map((s) => limb(kit, snap, '#6b4f8a', s, 0.19)); const stand = kit.live(root, PH.x, PH.y, PH.z - 0.42); for (const a of [0.3, 2.4, 4.5]) kit.rod(stand, '#8a5a34', [Math.cos(a) * 0.17, 0, Math.sin(a) * 0.17], [0, 0.42, 0], 0.014); kit.box(stand, '#33394a', 0.2, 0.17, 0.2, 0, 0.42, 0); { const l = kit.disk(stand, '#c9a24a', 0.055, 0.09, 0, 0.505, -0.1, 0.06, 14); l.rotation.x = -Math.PI / 2 } const flash = kit.live(root, PH.x + 0.24, PH.y + 0.95, PH.z - 0.42); kit.rod(flash, '#8d969c', [0, -0.45, 0], [0, 0, 0], 0.012); kit.box(flash, '#8d969c', 0.2, 0.03, 0.06); const bang = kit.live(flash, 0, 0.12, 0); kit.halo(bang, '#ffffff', 7, 0, 0, 0, { always: true, strength: 1 }); kit.halo(bang, '#fff6d8', 2.5, 0, 0, 0, { always: true, strength: 1 })
    // The child in yellow, who is the only one that a photo cannot stop.
    const kid = doll(kit, root, '#f2c230', { trousers: '#2f6fae', hat: '#f2c230', hair: '#a8562e' }), reach = [-1, 1].map((s) => limb(kit, kid, '#f2c230', s, 0.2)), dropAt = letters.filter((l) => l.row && l.p.x < X - 1 && l.p.x > X - 2.4).reduce((a, b) => (b.p.y < a.p.y ? b : a)); kid.scale.setScalar(0.92)
    const EDGE = V(dropAt.p.x - 0.1, Y + 0.13, Z + 0.98), FROM = V(X - 0.9, floor(X - 0.9, Z + 2.2), Z + 2.2)

    // ---------- the photo ----------
    const photo = kit.live(root), PW = 1.5; kit.box(photo, kit.lit('#f1ead8'), PW + 0.12, 0.94, 0.02, 0, -0.5, 0); kit.box(photo, kit.lit('#1b2740'), PW, 0.72, 0.024, 0, -0.34, 0.002); const print = kit.live(photo, 0, 0.02, 0.022), ps = PW * 0.88 / name.wide; print.scale.setScalar(ps); const pens = pen(name.strokes), glowing = new T.MeshBasicMaterial({ color: '#dff4ff', side: T.DoubleSide }); band(print, name.strokes, pens.starts, glowing, { half: 0.065 }).shown(1e6)
    kit.ball(photo, kit.lit('#e8a888'), 0.12, PW / 2 - 0.07, -0.3, 0.012, 0.09, 0.012).rotation.z = 0.5; const dark = new T.MeshBasicMaterial({ color: '#1b2740', transparent: true, depthWrite: false }); const veil = kit.mesh(photo, new T.PlaneGeometry(PW, 0.72), dark, 0, 0.02, 0.028)

    for (const [x, z] of [[-4.1, 2.1], [-0.72, 1.55], [2.65, 1.6]]) kit.lamp(root, X + x, Z + z, floor(X + x, Z + z), 0.9)
    const p = V(), s = V(), q = new T.Quaternion(), splash = (at: number, n = 5): Cue[] => beat(at, 0.16, n, () => { for (let k = 0; k < 4; k++) sparks.burst(V(X + (dice(at, k) - 0.5) * 7.6, POOL + 0.1, Z + 0.5), { n: 16, colors: ['#ffffff', '#bfe4ff', '#ffd0ea'], up: 2.2, speed: 1.2 }) }), mid: [number, number, number] = [X, Y + 1.95, Z]
    // One line of a hymn-like tune for the levers, made up for this.
    const ORGAN = [55, 62, 67, 71, 69, 67, 74, 71, 67, 69, 71, 74, 76, 74, 71, 79]
    return {
      seconds: END,
      cues: [
        ...beat(0.3, 0.5, 3, (i) => sound.note(i % 2 ? 79 : 84, { voice: 'wood', dur: 0.05, vol: 0.12 })), [1.85, () => sound.note(55, { voice: 'bell', dur: 1.6, vol: 0.16 })], ...beat(2.2, 0.22, 4, (i) => sound.glide(300 + i * 40, 420 + i * 40, { dur: 0.16, type: 'sawtooth', vol: 0.03 })),
        [OPEN, () => { sound.hiss({ from: 300, to: 1300, dur: 2.6, vol: 0.32 }); sound.note(31, { voice: 'organ', dur: 2.2, vol: 0.14 }) }], ...splash(OPEN + 0.9, 8), [SHUT + 0.3, () => sound.hiss({ from: 900, to: 200, dur: 0.6, vol: 0.12 })],
        ...beat(PLAY, 0.156, 16, (i) => { sound.note(ORGAN[i], { voice: 'organ', dur: 0.3, vol: 0.09 }); sound.note(ORGAN[i] + 12, { voice: 'glass', dur: 0.3, vol: 0.05 }); sound.hiss({ from: 1800, to: 900, dur: 0.14, vol: 0.07 }) }), ...beat(PLAY, 0.625, 4, (i) => sound.note([43, 47, 50, 43][i], { voice: 'organ', dur: 0.6, vol: 0.09 })),
        // Nothing moves, and nothing sounds but one high chord.
        [FLASH, () => { sound.stop(); sound.note(96, { voice: 'wood', dur: 0.05, vol: 0.3 }); sound.hiss({ from: 6000, to: 1500, dur: 0.22, vol: 0.3 }) }], chord(sound, FLASH + 0.25, [79, 86, 91], { dur: 2.8, vol: 0.018, voice: 'glass' }), ...beat(9.9, 0.17, 8, (i) => sound.note(i % 2 ? 69 : 72, { voice: 'wood', dur: 0.05, vol: 0.07 })),
        [POKE, () => sound.note(93, { voice: 'glass', dur: 0.8, vol: 0.2 })], [POKE + 0.12, () => { sound.hiss({ from: 2600, to: 200, dur: 1.3, vol: 0.42 }); sound.note(28, { voice: 'organ', dur: 1, vol: 0.16 }) }], ...splash(POKE + 0.3, 5), [AGAIN, () => sound.hiss({ from: 500, to: 900, dur: 4.6, vol: 0.13 })],
        [PRINT, () => sound.glide(240, 380, { dur: 0.6, type: 'sawtooth', vol: 0.035 })], ...beat(PRINT + 0.8, 0.16, 4, (i) => sound.note([74, 79, 83, 86][i], { voice: 'glass', dur: 0.5, vol: 0.09 })), [PRINT + 1.5, () => sound.tune('67:.5 71:.5 74:.5 79:2', { bpm: 200, voice: 'brass', vol: 0.09 })], chord(sound, PRINT + 1.9, [43, 55, 62, 67, 71], { dur: 2 }), ...beat(PRINT + 2, 0.4, 5, (i) => sound.note(88 + (i % 3) * 2, { voice: 'wood', dur: 0.04, vol: 0.05 })),
      ],
      shots: [
        { at: 0, turn: -40, pitch: 9, near: 0.08, target: [PH.x - 0.15, PH.y + 0.65, PH.z - 0.5] }, { at: 1.4, turn: -34, pitch: 9, near: 0.08, target: [PH.x - 0.15, PH.y + 0.65, PH.z - 0.5] }, { at: 2.2, turn: -6, pitch: 12, near: 0.13, target: [X + KX + 0.1, Y + H + 0.5, Z] }, { at: 3, turn: -6, pitch: 12, near: 0.13, target: [X + KX + 0.1, Y + H + 0.5, Z] }, { at: 4.1, turn: -9, pitch: 16, near: 0.29, target: mid },
        { at: 5.3, turn: -9, pitch: 16, near: 0.29, target: mid }, { at: 6, turn: -8, pitch: 15, near: 0.2, target: [X - 1.2, Y + 2.7, Z] }, { at: 7.3, turn: -9, pitch: 17, near: 0.29, target: mid }, { at: 10.6, turn: -9, pitch: 17, near: 0.27, target: mid }, { at: 11.4, turn: -12, pitch: 13, near: 0.1, target: [EDGE.x + 0.15, EDGE.y + 0.42, EDGE.z] }, { at: POKE + 0.15, turn: -12, pitch: 13, near: 0.1, target: [EDGE.x + 0.15, EDGE.y + 0.42, EDGE.z] },
        { at: POKE + 1, turn: -9, pitch: 16, near: 0.27, target: mid }, { at: PRINT - 0.1, turn: -9, pitch: 14, near: 0.2, target: [PH.x, PH.y + 0.9, PH.z] }, { at: PRINT + 0.8, turn: -9, pitch: 10, near: 0.098, target: [PH.x, PH.y + 0.88, PH.z] }, { at: END, turn: -9, pitch: 10, near: 0.094, target: [PH.x, PH.y + 0.88, PH.z] },
      ],
      light: (t) => ({ night: 0.66 * ramp(t, 0.3, 2.4) * (1 - ramp(t, END - 0.5, END)), sky: ['#1a2558', '#5a5f9c'], sun: '#b9c4ff', much: 0.8 * hold(t, 0, 0.8, END - 0.5, END), dim: 0 }),
      play(t) {
        const w = wet(t), still = t >= FLASH && t < POKE, m = lerp(-1.2, 0, part(t, 0.2, 1.85)) + (t > 1.85 ? 0.06 * Math.exp((1.85 - t) * 6) * Math.sin(t * 40) : 0); minute.rotation.z = (-m / 60) * TAU; hour.rotation.z = TAU / 12 - ((m / 60) * TAU) / 12
        // The gates, in which the letters are cut out of the water.
        const tick = Math.round(w * 12)
        for (let i = 0; i < N; i++) {
          const letter = w > PLAY - 0.3 && w < FLASH + 0.02 && (slots.has(`${i},${tick}`) || slots.has(`${i},${tick - 1}`)) ? 0.7 : 0, open = Math.min(1, Math.max(wide(w, i), letter)); gates.put(i, p.set(gx(i), GATE - 0.19 + 0.24 * open, Z + 0.17), q.identity())
          const a = Math.abs(i - 15.5) * 0.045; for (const [k, on, off] of [[0, OPEN + a, SHUT + a], [1, AGAIN - POKE + FLASH + a, 99]] as const) { const lead = w - on, tail = w - off, top = GATE - (tail > 0 ? plunge(tail) : 0), low = Math.max(POOL, GATE - (lead > 0 ? plunge(lead) : 0)); sheets.put(i * 2 + k, p.set(gx(i), top, Z + 0.3), q, top - low > 0.01 ? s.set(PITCH * 0.92, top - low, 0.05 + 0.02 * Math.sin(t * 9 + i)) : 1e-4); sheets.tint(i * 2 + k, tint(gx(i), t, 0.25)) }
        }
        gates.send(); sheets.send()
        for (let i = 0; i < spray.n; i++) { const g = Math.floor(dice(i, 1) * N), k = (w * (1.1 + 0.4 * dice(i, 2)) + dice(i, 3)) % 1, y = GATE - (GATE - POOL) * k * (0.45 + 0.55 * k), born = w - k / (1.1 + 0.4 * dice(i, 2)); spray.put(i, p.set(gx(g) + (dice(i, 4) - 0.5) * PITCH, y, Z + 0.34), q, wide(born, g) > 0.5 ? s.set(0.022, 0.07 + 0.1 * k, 0.022) : 1e-4) } spray.send()
        const after = Math.max(0, w - FLASH), pull = after > 0 ? plunge(after) : -FALL * (FLASH - w), hush = hold(t, FLASH, FLASH + 0.1, POKE, POKE + 0.1)
        letters.forEach((l, i) => { const y = l.p.y - pull, wob = l === dropAt ? 1 + 0.5 * Math.sin(t * 30) * hold(t, POKE - 0.25, POKE - 0.1, POKE + 0.1, POKE + 0.2) : 1, r = l.r * (1 + 0.12 * hush * Math.sin(t * 3 + i)) * wob * (l === dropAt ? 1.5 : 1); p.set(l.p.x, y, l.p.z); ink.put(i, p, q, y > GATE || y < POOL ? 1e-4 : s.set(r, r * lerp(1.45, 1.05, hush), r)); ink.tint(i, tint(l.p.x + l.row * 1.7, still ? FLASH : t, 0.42)) }); ink.send()
        const foam = Math.min(1, wide(w - 0.8, 15)) + 0.35 * hold(w, PLAY + 0.8, PLAY + 1.4, FLASH - 0.1, FLASH) + 0.8 * hold(t, POKE + 0.3, POKE + 0.6, POKE + 1.2, POKE + 1.6); mist.forEach((o, i) => { o.visible = foam > 0.03; o.scale.setScalar(Math.max(0.01, 2.6 * Math.min(1.2, foam) * (1 + 0.1 * Math.sin(w * 5 + i * 2)))) })
        // The keeper is at the wheel, and then at the keys.
        const keys = ramp(t, 5.2, 5.9), turning = hold(t, 2.1, 2.3, 3.2, 3.4); wheel.rotation.z = -7 * ramp(t, 2.1, 3.3) + 7 * ramp(t, SHUT - 0.4, SHUT + 0.2); keeper.position.x = lerp(KX, LX, keys); keeper.position.y = H + 0.09 + 0.02 * Math.abs(Math.sin(w * 20)) * hold(w, PLAY, PLAY + 0.2, FLASH, FLASH + 0.1)
        const press = (i: number) => hold(w, PLAY, PLAY + 0.1, FLASH - 0.1, FLASH) * Math.sin(w * 20 + i * 2.4); hands.forEach((h, i) => { h.rotation.set(-1.45 + 0.35 * turning * Math.sin(t * 9 + i * 3) + 0.3 * press(i), 0, (i ? 1 : -1) * 0.15) }); levers.forEach((l, i) => (l.rotation.x = 0.5 * press(i)))
        // The people. A photo stops them too.
        const joy = hold(w, OPEN + 0.2, OPEN + 0.6, SHUT, SHUT + 0.5) + hold(w, PLAY + 0.8, PLAY + 1.2, FLASH + 0.05, FLASH + 0.4) + hold(t, PRINT + 1.4, PRINT + 1.8, END, END + 1), shelter = ramp(w, OPEN + 0.7, OPEN + 1.1)
        fans.forEach(({ d, a, b, cloth, p: at, i }) => { const high = Math.min(1, joy); d.position.y = at.y + 0.07 * high * Math.abs(Math.sin(w * 8 + i)); const look = ramp(t, PRINT + 0.6 + i * 0.04, PRINT + 1.1 + i * 0.04); face(d, lerp(0.1 * Math.sin(i), PH.x - at.x, look), lerp(-1, PH.z - 0.1 - at.z, look)); a.rotation.set(lerp(-0.1, Math.PI, shelter), 0, lerp(0.05, -0.12, shelter)); b.rotation.set(-2.6 * high, 0, -0.25); const o = pop(ramp(w, OPEN + 0.9 + 0.05 * i, OPEN + 1.25 + 0.05 * i)); cloth.scale.set(lerp(0.16, 1, o), lerp(1.7, 1, o), lerp(0.16, 1, o)) })
        const up = ramp(t, PRINT + 0.25, PRINT + 0.85), drip = hold(t, POKE + 0.5, POKE + 0.8, PRINT, PRINT + 0.4); snap.position.copy(PH); snap.position.x += 0.1 * Math.sin(t * 40) * drip * 0.3; snap.rotation.y = lerp(Math.PI, 0.05, ramp(t, PRINT - 0.3, PRINT + 0.2)); snap.scale.setScalar(1.02); snap.rotation.x = -0.12 * hold(t, FLASH - 1, FLASH - 0.6, FLASH + 0.1, FLASH + 0.5); grip.forEach((g, i) => g.rotation.set(lerp(-1.45, -2.95, up), 0, (i ? 1 : -1) * lerp(0.05, -0.32, up)))
        stand.visible = true; bang.scale.setScalar(Math.max(0.01, hold(t, FLASH - 0.03, FLASH + 0.02, FLASH + 0.06, FLASH + 0.3))); bang.visible = t > FLASH - 0.03 && t < FLASH + 0.3
        photo.visible = t > PRINT - 0.25; const k = ramp(t, PRINT - 0.2, PRINT + 0.8); photo.position.set(PH.x, lerp(PH.y + 0.3, PH.y + 1.02, k), PH.z + lerp(-0.1, 0.03, k)); photo.scale.setScalar(lerp(0.12, 0.8, k)); photo.rotation.set(-0.08, 0.02, 0.05 * Math.sin(t * 22) * hold(t, PRINT + 0.5, PRINT + 0.7, PRINT + 1.1, PRINT + 1.4) + 0.02); dark.opacity = 1 - ramp(t, PRINT + 0.5, PRINT + 1.4); veil.visible = dark.opacity > 0.01
        const run = ramp(t, 9.8, 11.2), wade = hop(run, 0.7, 1), fell = ramp(t, POKE + 0.35, POKE + 0.55); kid.position.lerpVectors(FROM, EDGE, run); kid.position.y += 0.08 * Math.abs(Math.sin(t * 14)) * (run > 0 && run < 1 ? 1 : 0) + 0.1 * wade; face(kid, lerp(EDGE.x - FROM.x, 0.12, ramp(run, 0.85, 1)), -1); if (t > POKE + 0.7) kid.rotation.y = lerp(kid.rotation.y, 6.1, ramp(t, POKE + 0.7, POKE + 1))
        const poke = hold(t, 11.3, POKE - 0.05, POKE + 0.1, POKE + 0.4); reach[1].rotation.set(-2.75 * poke - 0.2, 0, 0.05); reach[0].rotation.set(-0.2, 0, -1.2 * fell); if (fell > 0) reach[1].rotation.z = 1.2 * fell; kid.scale.set(0.92, 0.92 * (1 - 0.25 * hold(t, POKE + 0.3, POKE + 0.4, POKE + 0.5, POKE + 0.75)), 0.92)
      },
    }
  },
})
