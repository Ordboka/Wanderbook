import * as T from 'three'
import { boing, dice, hold, hop, lerp, part, ramp } from '@/engine/ease'
import { arc, spell } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, beat, chord } from '@/engine/stagecraft'
import { doll, face, home, limb } from '../../shared'
import { NAME, clear, corner, hurry } from '../stage'

export const title = 'Sharp enough'
const YAW = 180, PAPER = '#fffdf6', LINE = 2.12, LOW = 0.42, UP = 0.13

export default defineFinale({
  text: 'In 1771 part of Eskilstuna became a free town, where people who worked in metal paid no tax. It grew into Sweden’s City of Steel, known for its chisels, cutlery, keys and scissors.',
  source: 'https://en.wikipedia.org/wiki/Eskilstuna',

  // The smiths of Eskilstuna have made a very big pair of scissors. They try them on folded paper, and then, by accident, on the master.
  show(stage) {
    const { kit, sound, sparks } = stage, C = corner(stage, YAW, 14.35), { g, floor } = C, END = 19.4
    clear(stage, C.x, C.z, 9)
    const LAST = 1.35, LIFT = 1.7, CUT = 3.2, DONE = 5.6, PULL = 6.1, OPEN = 10.6, LOOK = 11.9, SNIP = 14, CHIN = 14.75, PICK = 15.2, DOLLS = 16.3

    // ---------- the smithy, two posts and a line on pulleys ----------
    const WIDE = 13, L0 = -6.62, post = (x: number) => { const y = floor(x, -0.15), o = kit.live(g, x, y, -0.15); kit.rod(o, '#8a6a4c', [0, -0.2, 0], [0, LINE - y + 0.22, 0], 0.035); kit.rod(o, '#8a6a4c', [0, LINE - y + 0.12, 0], [0, LINE - y + 0.12, 0.17], 0.022); const w = kit.live(o, 0, LINE - y, 0.15); kit.disk(w, '#c9a24a', 0.085, 0.03, 0, -0.015, 0, 0.085, 16).rotation.x = Math.PI / 2; kit.rod(w, '#6b4431', [-0.07, 0, 0.02], [0.07, 0, 0.02], 0.01); return w }
    const wheels = [post(-7.12), post(7.1)]; for (const y of [0.075, -0.075]) kit.rod(g, '#d9cfae', [-7.12, LINE + y, 0], [7.1, LINE + y, 0], 0.009); const rope = kit.live(g); for (const z of [-0.03, 0.03]) kit.rod(rope, '#d9cfae', [-7.19, 0.75, z], [-7.19, LINE, z], 0.009)
    const hut = home(kit, g, 'falu', -8.05, -0.62, { w: 0.78, d: 0.8, h: 0.5, y: floor(-8.05, -0.5) - 0.03, turn: 0.5, chimney: true }); hut.name = 'smithy'
    const AX = -7.75, AZ = 0.72, ay = floor(AX, AZ), anvil = kit.live(g, AX, ay, AZ); anvil.scale.setScalar(1.35); kit.disk(anvil, '#8a6a4c', 0.11, 0.17, 0, 0, 0, 0.1, 10); kit.box(anvil, '#4a4f58', 0.12, 0.07, 0.1, 0, 0.17, 0); kit.box(anvil, '#5c626c', 0.27, 0.05, 0.13, 0, 0.24, 0); kit.cone(anvil, '#5c626c', 0.05, 0.13, -0.13, 0.265, 0, 8).rotation.z = Math.PI / 2

    // ---------- the scissors: two blades that turn on a bolt, the points along -z ----------
    const steel = new T.MeshStandardMaterial({ color: '#dfe5ea', roughness: 0.25, metalness: 0.35 }), shears = kit.live(g), blades = [-1, 1].map((s) => { const b = kit.live(shears), t = new T.Group(); b.add(t); t.rotation.x = -Math.PI / 2; kit.cut(t, steel, [[-s * 0.05, -0.1], [s * 0.035, -0.1], [s * 0.05, 0.1], [s * 0.01, 0.92], [-s * 0.045, 0.1]], 0.022, 0, 0, s * 0.012); kit.rod(b, '#2f3a48', [0, s * 0.01, 0.06], [-s * 0.13, 0, 0.42], 0.026); const r = kit.ring(b, '#2f3a48', 0.085, 0.024, -s * 0.17, 0, 0.5); r.rotation.x = Math.PI / 2; return b }); kit.disk(shears, '#c9a24a', 0.03, 0.06, 0, -0.03, 0)
    const hot = kit.halo(shears, '#ff8a3c', 0.9, 0, 0.04, -0.3, { always: true, strength: 0.7 })

    // ---------- the paper: a stack of twelve folds, one letter on each ----------
    const own: Parameters<typeof spell>[2] = { Ö: [0.76, (p) => [arc(p(), 0.38, 0.5, 0.38, 0.5, -90, 270)]] }, name = spell(NAME, stage, own), size = WIDE / (name.wide + 0.26), letters = [...NAME]
    const TALL = (LINE - LOW) / size, glare = (c: string) => new T.MeshStandardMaterial({ color: c, roughness: 0.9, emissive: c, emissiveIntensity: 0.4 }), white = glare(PAPER), card = ['#23598c', '#2c6aa3'].map(glare) // the sun is behind them here
    let edge = -(name.wide + 0.26) / 2; const mine = letters.map((_, i) => name.strokes.filter((s) => s.letter === i)), WID: Record<string, number> = { S: 0.6, Ö: 0.76, D: 0.68, E: 0.55, R: 0.6, M: 0.84, A: 0.7, N: 0.66, L: 0.52 }
    const folds = letters.map((c, i) => {
      const w = WID[c] + 0.26, mid = edge + 0.13, o = kit.live(g), sheet = kit.live(o), tone = white, lay = kit.group(sheet), bar = (x0: number, y0: number, x1: number, y1: number, h = 0.17) => { const m = kit.box(lay, tone, Math.hypot(x1 - x0, y1 - y0) + 0.004, h, 0.03, (x0 + x1) / 2, (y0 + y1) / 2, 0), a = Math.atan2(y1 - y0, x1 - x0); m.rotation.z = a; m.position.x += (Math.sin(a) * h) / 2; m.position.y -= (Math.cos(a) * h) / 2 }
      lay.scale.setScalar(size); edge += w
      for (const s of mine[i]) { const n = Math.max(1, Math.ceil(s.long / 0.05)); let from = 0; const knob = (k: number) => { const p = s.at(k), d = kit.disk(lay, tone, 0.085, 0.03, p.x - mid + 0.13, p.y + 0.5 + UP, -0.015, 0.085, 14); d.rotation.x = Math.PI / 2 }; knob(0); knob(1); for (let k = 1; k <= n; k++) if (k === n || s.way((from + 0.5) / n).dot(s.way((k + 0.5) / n)) < 0.995) { const a = s.at(from / n), b = s.at(k / n); bar(a.x - mid + 0.13, a.y + 0.5 + UP, b.x - mid + 0.13, b.y + 0.5 + UP); if (k < n) knob(k / n); from = k } }
      kit.box(lay, card[i % 2], w, TALL, 0.012, w / 2, 0, -0.022); for (const y of [0.03, TALL - 0.055]) kit.box(lay, white, w, 0.025, 0.014, w / 2, y, -0.018)
      if (c === 'Ö') for (const x of [0.2, 0.56]) kit.disk(lay, white, 0.08, 0.03, x + 0.13, 1.17 + UP, -0.015, 0.08, 16).rotation.x = Math.PI / 2
      return { o, i, w: w * size }
    }), blank = kit.live(g); kit.box(blank, PAPER, 0.42, LINE - LOW - 0.03, 1.0, 0, 0, -0.5); for (let i = 0; i < 5; i++) kit.box(blank, '#d8ccb0', 0.004, LINE - LOW - 0.03, 1.004, -0.14 + i * 0.07, 0, -0.5)
    const chips = Array.from({ length: 54 }, (_, i) => { const o = kit.live(g); kit.cut(o, i % 3 ? PAPER : '#f3ead6', i % 2 ? [[-0.05, -0.03], [0.06, -0.04], [0.01, 0.06]] : [[-0.05, -0.04], [0.05, -0.03], [0.04, 0.05], [-0.03, 0.04]], 0.006); return { o, i, at: CUT + 0.3 + (i / 54) * (DONE - CUT - 0.4) } })

    // ---------- the master with his beard, two journeymen and an apprentice ----------
    const S = 0.95, apron = '#6b4431', master = doll(kit, g, '#e9e2d0', { hair: '#f4f1ea', trousers: '#4a4650' }), beard = kit.live(master, 0, 0.4, 0.085), ma = [-1, 1].map((s) => limb(kit, master, '#e9e2d0', s)); kit.box(master, apron, 0.15, 0.22, 0.02, 0, 0.1, 0.1)
    const wool = (o: T.Object3D) => { kit.lathe(o, '#f4f1ea', [[0, -0.34], [0.03, -0.3], [0.06, -0.16], [0.075, -0.03], [0.05, 0.02], [0, 0.03]], 0, 0, 0, 10).scale.z = 0.55 }; wool(beard); kit.ball(master, '#f4f1ea', 0.045, 0, 0.415, 0.082, 0.014, 0.02); const stub = kit.live(master, 0, 0.375, 0.07); kit.box(stub, '#f4f1ea', 0.09, 0.028, 0.03, 0, -0.012, 0)
    const hammer = kit.live(ma[1], 0.02, -0.19, 0); kit.rod(hammer, '#8a6a4c', [0, 0, -0.03], [0, 0, 0.2], 0.012); kit.box(hammer, '#5c626c', 0.06, 0.12, 0.06, 0, -0.06, 0.2)
    const pair = ['#3f6f9a', '#a8483f'].map((c, i) => { const d = doll(kit, g, c, { hair: i ? '#3a2f2a' : '#d8a85a', trousers: '#3a4660' }); kit.box(d, apron, 0.15, 0.2, 0.02, 0, 0.1, 0.1); return { d, arms: [-1, 1].map((s) => limb(kit, d, c, s)) } })
    const girl = doll(kit, g, '#e0a83a', { hair: '#c9803a', skirt: '#5a6f8a' }), ga = [-1, 1].map((s) => limb(kit, girl, '#e0a83a', s)); kit.ball(girl, '#c9803a', 0.04, 0, 0.53, -0.04)
    const tuft = kit.live(g), hair = kit.live(tuft); wool(hair)
    // What came off him, unfolded: seven little masters, hand in hand, and every one has a beard.
    const row = Array.from({ length: 7 }, (_, i) => { const o = kit.live(g), k = kit.group(o, 0.075, 0, 0), c = i % 2 ? '#f4f1ea' : '#ffffff'; kit.cut(k, c, [[-0.075, 0.13], [-0.03, 0.15], [-0.022, 0.09], [-0.04, 0], [-0.012, 0], [0, 0.05], [0.012, 0], [0.04, 0], [0.022, 0.09], [0.03, 0.15], [0.075, 0.13], [0.075, 0.155], [0.03, 0.182], [-0.03, 0.182], [-0.075, 0.155]], 0.008); kit.ball(k, c, 0.036, 0, 0.21, 0, 0.036, 0.01); kit.cut(k, '#c9b48c', [[-0.028, 0.205], [0.028, 0.205], [0, 0.125]], 0.012); return o })

    const STACK = L0 + 0.24, MX = -6.4, MZ = 0.72, SW = [MX + 0.46, MZ + 0.5], fy = (x: number, z: number) => Math.max(0.1, floor(x, z)), hang = (p: number) => fy(p, 0.5)
    const wide = { turn: YAW - 8, pitch: 17, near: 0.41, target: C.point(0.1, 1.05, 0) }, shop = C.point(-7.2, 0.7, 0.5), beardAt = C.point(MX + 0.16, hang(MX) + 0.46, MZ)
    return {
      seconds: END,
      cues: [
        ...[0.35, 0.85, LAST].map((at, i): Cue => [at, () => { sound.note(i === 2 ? 81 : 77, { voice: 'bell', dur: i === 2 ? 1 : 0.35, vol: 0.14 }); sound.note(41, { voice: 'wood', dur: 0.1, vol: 0.2 }); sparks.burst(C.point(AX, ay + 0.46, AZ), { n: 16, colors: ['#ffd76a', '#ff9a3c', '#fff6dd'], up: 1.8, speed: 1.3, size: 0.026 }) }]), [LIFT + 0.1, () => sound.hiss({ from: 2600, to: 900, dur: 0.7, vol: 0.08 })],
        ...beat(CUT, 0.4, 6, (i) => { sound.hiss({ from: 3200, to: 6000, dur: 0.16, vol: 0.13 }); sound.note([88, 90, 88, 91, 90, 93][i], { voice: 'bell', dur: 0.1, vol: 0.05, delay: 0.15 }) }),
        // Every fold that opens is a flick of paper and a note.
        ...folds.map(({ i }): Cue => [PULL + ((11 - i) / 11) * (OPEN - PULL - 0.9) + 0.35, () => { sound.hiss({ from: 1600, to: 3400, dur: 0.12, vol: 0.09 }); sound.note([60, 64, 67, 69, 72, 71, 74, 76, 79, 77, 81, 84][11 - i], { voice: 'glass', dur: 0.8, vol: 0.09 }) }]), ...beat(PULL, 0.5, 9, (i) => sound.note([48, 52, 55, 52][i % 4], { voice: 'wood', dur: 0.2, vol: 0.13 })), chord(sound, OPEN, [48, 55, 60, 64, 67, 72], { dur: 1.7 }),
        [LOOK + 0.9, () => sound.tune('67:.5 69:.5 71:.5 72:1', { bpm: 200, voice: 'wood', vol: 0.12 })], [SNIP, () => { sound.hiss({ from: 3200, to: 6000, dur: 0.18, vol: 0.18 }); sound.note(93, { voice: 'bell', dur: 0.15, vol: 0.09 }) }], [SNIP + 0.5, () => sound.note(45, { voice: 'wood', dur: 0.12, vol: 0.12 })], [CHIN, () => sound.tune('60:.5 r:.5 60:.5 59:1', { bpm: 210, voice: 'brass', vol: 0.06 })],
        ...beat(DOLLS, 0.09, 7, (i) => { sound.hiss({ from: 1600, to: 3400, dur: 0.08, vol: 0.09 }); sound.note([72, 74, 76, 77, 79, 81, 84][i], { voice: 'glass', dur: 0.5, vol: 0.09 }) }), chord(sound, 17.4, [60, 64, 67, 72, 76], { dur: 1.6, voice: 'glass', vol: 0.06 }),
      ],
      shots: [
        { at: 0, turn: YAW + 12, pitch: 15, near: 0.1, target: shop }, { at: LIFT + 0.4, turn: YAW + 20, pitch: 15, near: 0.095, target: shop }, { at: CUT, turn: YAW + 30, pitch: 14, near: 0.12, target: C.point(-6.65, 0.92, 0.8) }, { at: DONE + 0.2, turn: YAW + 30, pitch: 14, near: 0.12, target: C.point(-6.6, 0.92, 0.8) }, { at: PULL + 2.7, ...wide }, { at: LOOK, ...wide },
        { at: LOOK + 1.5, turn: YAW + 6, pitch: 13, near: 0.082, target: beardAt }, { at: DOLLS + 1.15, turn: YAW + 2, pitch: 13, near: 0.08, target: beardAt }, { at: END - 0.5, ...wide },
      ],
      light: (t) => ({ night: 0, sky: ['#86b4ea', '#f6f3e4'], sun: '#fff6e0', much: 0.7 * hold(t, 0, 1, END - 0.6, END) }),
      play(t) {
        // The stack hangs at the left end. The line takes the far end away, and the folds open one after the other.
        const k = ramp(t, PULL, OPEN); blank.visible = t < DONE - 0.1; blank.position.set(STACK, LOW, 0.5 + 0.02 * Math.sin(t * 16) * (t > CUT && t < DONE ? 1 : 0)); let x = L0, z = 0
        folds.forEach(({ o, i, w }) => {
          const u = part(k, ((11 - i) / 11) * 0.72, ((11 - i) / 11) * 0.72 + 0.28), breeze = 0.05 * Math.sin(t * 2.2 + i * 0.9) * u + 0.16 * boing(t, PULL + ((11 - i) / 11) * (OPEN - PULL - 0.9) + 1, 13, 3), a = lerp(1.535, 0.17, ramp(u, 0, 1)) * (i % 2 ? -1 : 1) + breeze; o.visible = t >= DONE - 0.1; o.position.set(x, LOW, z + 0.45 * (1 - ramp(k, 0, 0.2))); o.rotation.y = a; x += w * Math.cos(a) + 0.03 * (1 - u); z -= w * Math.sin(a); z *= lerp(1, 0.55, u)
        })
        wheels.forEach((w) => (w.rotation.z = -k * 60));
        chips.forEach(({ o, i, at }) => { const f = part(t, at, at + 0.9 + 0.5 * dice(i, 4)), a = dice(i) * 6.3, r = 0.25 + 0.75 * dice(i, 2), px = STACK + 0.1 + Math.cos(a) * r * f * 0.9 + 0.15, pz = 0.45 + Math.abs(Math.sin(a)) * r * f; o.visible = f > 0; o.position.set(px, lerp(0.75 + 0.9 * dice(i, 7), hang(px) + 0.012, f * f) + 0.35 * hop(f, 0, 0.7), pz); o.rotation.set(f < 1 ? t * 5 + i : -Math.PI / 2, f < 1 ? t * 3 : 0, i) })
        // The scissors: from the anvil to the paper, along the line, and to a place where they should not be.
        const lift = ramp(t, LIFT, LIFT + 0.4), carry = ramp(t, LIFT + 0.4, CUT), lay = ramp(t, DONE, DONE + 0.7), to = ramp(t, LOOK + 0.35, SNIP - 0.25), leave = ramp(t, SNIP + 0.35, SNIP + 1.1), sx = lerp(lerp(lerp(AX, STACK + 0.02, carry), -5.4, lay), SW[0], to) + 1.5 * leave, sz = lerp(lerp(lerp(AZ + 0.25, 1.5, carry), 1.75, lay), SW[1] + 0.27, to) + 0.3 * leave, ground0 = fy(sx, sz), sy = lerp(ay + 0.41, ground0 + 0.3, lift)
        const gape = t < LIFT ? 0.0 : hold(t, CUT - 0.3, CUT - 0.1, DONE - 0.1, DONE + 0.1) * (0.06 + 0.32 * Math.abs(Math.cos((t - CUT) * 7.85))) + 0.42 * hold(t, SNIP - 0.7, SNIP - 0.45, SNIP - 0.06, SNIP + 0.03), dir = lerp(lerp(1.57, 0, carry), 0.42, to); shears.position.set(sx, sy + 0.02 * Math.sin(t * 5) * lift, sz); shears.rotation.set(0, dir, 0); blades.forEach((b, i) => (b.rotation.y = (i ? 1 : -1) * gape)); hot.visible = t < LIFT + 0.6; (hot.material as T.SpriteMaterial).opacity = 0.7 * (1 - part(t, LAST, LIFT + 0.6))
        shears.updateMatrix(); pair.forEach(({ d, arms }, i) => {
          const s = i ? 1 : -1, hand = V(-s * (0.17 + 0.0), 0, 0.5).applyAxisAngle(V(0, 1, 0), s * gape), h = V(hand.x - s * 0.1, 0, hand.z + 0.2).applyMatrix4(shears.matrix), early = 1 - ramp(t, LIFT - 0.3, LIFT + 0.1); h.x = lerp(h.x, AX + (i ? 1.0 : 0.6), early); h.z = lerp(h.z, AZ + (i ? 0.2 : 0.62), early); d.position.set(h.x, fy(h.x, h.z) + (carry > 0 && carry < 1 || to > 0 && to < 1 || leave > 0 && leave < 1 ? 0.025 * Math.abs(Math.sin(t * 13 + i)) : 0), h.z); d.scale.setScalar(S)
          if (t < LIFT) face(d, -1, -0.3); else { const p = V(0, 0, -0.5).applyMatrix4(shears.matrix); face(d, p.x - h.x, p.z - h.z) } if (t > OPEN - 3.6 && t < LOOK + 0.3) face(d, 0.7 - i * 0.2, -0.7)
          // While they carry them they look the wrong way.
          if (to > 0 && t < SNIP + 0.1) face(d, 0.9, -0.35 + i * 0.1); if (t > SNIP + 0.3 && t < DOLLS) face(d, -1, -0.5); if (t > DOLLS) face(d, -0.9, 0.25)
          arms.forEach((a, j) => { a.rotation.x = t < LIFT ? -0.2 : -1.25 + 0.1 * Math.sin(t * 12 + j) * (carry < 1 ? 1 : 0); a.rotation.z = 0 }); const oh = hold(t, SNIP + 0.45, SNIP + 0.6, 15.3, 15.6); arms[i ? 1 : 0].rotation.x -= 1.4 * oh
        })
        // The master: a last blow, the line, and then he steps back to look at it.
        master.scale.setScalar(S * 1.05); const blow = Math.max(...[0.35, 0.85, LAST].map((h) => hold(t, h - 0.32, h - 0.08, h - 0.05, h + 0.01))), PX = -7.32, PZ = 0.26
        if (t < DONE - 0.6) { hurry(master, t, LIFT + 0.6, LIFT + 1.5, [AX - 0.4, AZ - 0.24], [PX - 0.05, PZ + 0.15], fy); if (t < LIFT + 0.6) face(master, 1, 0.5); else if (t > LIFT + 1.5) face(master, 1, 0.1) } else if (!hurry(master, t, LOOK - 0.9, LOOK + 0.6, [PX - 0.05, PZ + 0.15], [MX, MZ], fy)) face(master, t < LOOK - 0.8 ? 0.45 : t < CHIN + 0.35 ? 0.75 : t < PICK + 0.9 ? 0.4 : 0.8, t < LOOK - 0.8 ? -0.2 : t < CHIN + 0.35 ? 0.35 : 1)
        const tug = t > PULL && t < OPEN ? Math.sin(t * 9) : 0, proud = hold(t, LOOK + 0.7, LOOK + 1, SNIP + 0.3, CHIN - 0.1), feel = hold(t, CHIN - 0.05, CHIN + 0.15, DOLLS + 0.6, DOLLS + 0.9), laugh = hold(t, DOLLS + 0.9, DOLLS + 1.1, END, END + 1); ma.forEach((a, i) => a.rotation.set((t < LIFT + 0.4 ? (i ? -0.9 - 1.3 * blow : -0.5) : 0) + (t > PULL - 0.2 && t < OPEN ? -1.9 + 0.75 * tug * (i ? 1 : -1) : 0) + 0.5 * proud - 2.35 * feel - 2.7 * laugh, 0, (i ? -1 : 1) * (0.5 * feel) + (i ? 1 : -1) * 0.2 * proud)); hammer.visible = t < LIFT + 0.6; master.rotation.x = -0.1 * proud; master.position.y += 0.05 * Math.abs(Math.sin(t * 9)) * laugh
        const off = t > SNIP; beard.visible = !off; stub.visible = off; beard.rotation.x = -0.12 - 0.25 * proud + 0.05 * Math.sin(t * 6)
        // It lands softly, and somebody small has been waiting for that.
        const down = part(t, SNIP, SNIP + 0.5), up = ramp(t, PICK, PICK + 0.4), b0 = V(MX + 0.09, hang(MX) + 0.38, MZ + 0.06), land = V(MX + 0.18, hang(MX) + 0.05, MZ + 0.36), GX = MX + 0.5, GZ = MZ + 0.24, held = V(GX - 0.06, fy(GX, GZ) + 0.36, GZ + 0.16); tuft.visible = off && t < DOLLS; tuft.scale.setScalar(S); if (up > 0) tuft.position.lerpVectors(land, held, up); else tuft.position.lerpVectors(b0, land, down); tuft.rotation.set(0, 0, 1.45 * Math.min(down, 1) * (1 - up)); tuft.position.x += 0.05 * Math.sin(down * 9) * (1 - down)
        girl.visible = t > LOOK; girl.scale.setScalar(0.72); if (!hurry(girl, t, SNIP + 0.45, PICK - 0.05, [MX - 1.5, MZ + 0.75], [GX, GZ], fy)) face(girl, t < PICK ? 0.9 : 0, t < PICK ? -0.3 : 1); girl.rotation.x = 0.6 * hop(t, PICK - 0.1, PICK + 0.35); const show = ramp(t, DOLLS - 0.1, DOLLS + 0.4); ga.forEach((a, i) => a.rotation.set(t > PICK ? -1.45 : 0.3 * Math.sin(t * 13 + i * 3) * (t > SNIP + 0.45 ? 1 : 0), 0, (i ? 1 : -1) * 0.5 * show))
        const far = 1.0 * show; let rx = lerp(GX - 0.05, MX - 0.42, far), rz = GZ + 0.2; row.forEach((o, i) => { const a = lerp(1.5, 0.35, ramp(show, i * 0.05, 0.7 + i * 0.04)) * (i % 2 ? -1 : 1); o.visible = t > DOLLS - 0.02; o.position.set(rx, fy(GX, GZ) + 0.1, rz); o.scale.setScalar(1.35); o.rotation.y = a; rx += 0.2025 * Math.cos(a); rz -= 0.2025 * Math.sin(a) })
      },
    }
  },
})
