import * as T from 'three'
import { dice, hold, lerp, part, ramp } from '@/engine/ease'
import { dots } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, band, beat, chord, crowd, mould } from '@/engine/stagecraft'
import { NAME, UP, hush, letter, name, site } from '../stage'

export const title = 'Somebody is not pedalling'
const SKIN = '#f0c09a', DARK = '#26262c', LAST = 10
const LOOKS = [['#4f6a8a', '#3b4a5c'], ['#a34f3c', '#5b5148'], ['#6b7a52', '#e0bd62'], ['#c79a3f', '#3b3440'], ['#3f7a78', '#7a3f35'], ['#8a5a78', '#e2c9a0'], ['#54698f', '#2f3a4a'], ['#b5653f', '#4f5f50'], ['#5d7f5a', '#6d4630'], ['#8f9aa6', '#a34f3c'], ['#d8a93c', '#4a5a7a']]

export default defineFinale({
  text: 'No town in Sweden has more cycle paths than Västerås: about 340 kilometres in all. There are special maps for cyclists, which show the main routes. It takes a while to try them all, and pedalling is not optional.',
  source: 'https://sv.wikipedia.org/wiki/V%C3%A4ster%C3%A5s',

  // The works in Västerås made electricity, and the workers came by bicycle. Here they do both at once: one long bicycle, and everybody keeps a letter alight. All but one of them.
  show(stage) {
    const { kit, sound } = stage; hush(stage)
    const FIRST = 1.9, EACH = 0.6, STARE = 9.1, CLOSE = 10.6, SEES = 11.9, HELPS = 12.7, LIT = 14.1, BITE = 16.2, END = 18.6, at = site(stage, [13.9, -3.4], 90, 0.45), { g } = at
    kit.box(g, '#77706c', 12.7, 0.7, 3.5, 0, -0.76, -0.1); kit.box(g, '#9a8f86', 12.5, 0.06, 3.3, 0, -0.06, -0.1); for (let i = 0; i < 12; i++) kit.box(g, '#867b74', 12.4, 0.003, 0.014, 0, 0, -1.6 + i * 0.27)

    // ---------- the sign ----------
    const LEAN = -0.3, sign = kit.live(g, 0, 0.98, -0.92); sign.rotation.x = LEAN; const word = name(stage, 11, [0, 0]), M = word.size
    kit.box(sign, '#2a3040', 11.9, 1.95, 0.07, 0, -0.75, -0.08); kit.box(sign, '#a4523c', 12.04, 0.05, 0.12, 0, 1.2, -0.08); kit.box(sign, '#a4523c', 12.04, 0.05, 0.12, 0, -0.79, -0.08); for (const x of [-1, 1]) kit.box(sign, '#a4523c', 0.05, 2.0, 0.12, x * 5.99, -0.77, -0.08)
    for (let i = 0; i < 7; i++) { const x = -5.7 + i * 1.9; kit.rod(g, '#59626c', [x, 0, -0.76], [x, 1.0, -1.02], 0.03); kit.rod(g, '#59626c', [x, 0, -1.6], [x, 1.55, -1.24], 0.025) }
    const bulbs = NAME.split('').map((_, l) => letter(word.strokes, l).flatMap((s) => (s.long < 0.1 ? [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => V((s.at(0.5).x + a * 0.034) * M, (s.at(0.5).y + b * 0.034) * M, 0)) : dots([s], 0.088).map((d) => V(d.x * M, d.y * M, 0))))), many = bulbs.reduce((a, b) => a + b.length, 0), lamps = crowd(sign, new T.IcosahedronGeometry(0.034, 2), many, new T.MeshBasicMaterial()), q = new T.Quaternion()
    { let n = 0; bulbs.flat().forEach((p) => lamps.put(n++, p, q)) } const off = new T.Color('#5a6478'), on = new T.Color('#ffe7ac'), hue = new T.Color()
    const glows = NAME.split('').map((_, l) => { const m = new T.MeshBasicMaterial({ color: '#ffae4a', transparent: true, opacity: 0, blending: T.AdditiveBlending, depthFunc: T.LessDepth, side: T.DoubleSide }); band(sign, letter(word.strokes, l), letter(word.strokes, l).map(() => 0), m, { half: 0.075, put: (x, y) => V(x * M, y * M, -0.025) }).shown(99); return m })

    // ---------- one bicycle for eleven, with its nose to the left ----------
    const bike = kit.live(g, 0, 0, 0.62), wheel = (x: number) => { const w = kit.live(bike, x, 0.15, 0); kit.ring(w, DARK, 0.135, 0.016, 0, 0, 0); for (let i = 0; i < 4; i++) { const a = i * 0.785; kit.rod(w, '#b4bac0', [-Math.cos(a) * 0.13, -Math.sin(a) * 0.13, 0], [Math.cos(a) * 0.13, Math.sin(a) * 0.13, 0], 0.004) } return w }, xs = word.middle.map((x) => x + 0.05), front = xs[0] - 0.55, back = xs[LAST] + 0.42, wheels = [front, ...[1, 3, 5, 7].map((i) => (xs[i] + xs[i + 1]) / 2), back].map(wheel), paint = '#c8402f'
    kit.rod(bike, paint, [xs[0] - 0.3, 0.34, 0], [back - 0.28, 0.34, 0], 0.017); kit.rod(bike, paint, [xs[0] - 0.05, 0.17, 0], [back, 0.15, 0], 0.014); kit.rod(bike, paint, [xs[0] - 0.3, 0.34, 0], [xs[0] - 0.05, 0.17, 0], 0.015); kit.rod(bike, paint, [front, 0.15, 0], [xs[0] - 0.36, 0.58, 0], 0.015); kit.rod(bike, paint, [back, 0.15, 0], [back - 0.28, 0.34, 0], 0.013); for (const w of wheels.slice(1, -1)) kit.rod(bike, paint, [w.position.x, 0.15, 0], [w.position.x, 0.34, 0], 0.012)
    const beam = kit.live(bike, front + 0.02, 0.47, 0); kit.ball(beam, kit.lit('#fff3cf'), 0.036); kit.halo(beam, '#ffd98a', 0.8, 0, 0, 0, { always: true, strength: 0.55 })
    for (const [i, x] of xs.entries()) {
      kit.rod(bike, paint, [x + 0.02, 0.17, 0], [x + 0.09, 0.44, 0], 0.013); kit.box(bike, DARK, 0.11, 0.022, 0.07, x + 0.095, 0.44, 0); if (i) kit.rod(bike, paint, [x - 0.24, 0.34, 0], [x - 0.28, 0.58, 0], 0.012); kit.rod(bike, DARK, [x - 0.29, 0.585, -0.09], [x - 0.29, 0.585, 0.09], 0.013)
      // What the pedals drive: a dynamo, and a cable to the letter.
      kit.box(g, '#5a7f74', 0.24, 0.15, 0.16, x + 0.02, 0, 0.2); const c = kit.disk(g, '#c98b3f', 0.05, 0.05, x + 0.02, 0.085, 0.28, 0.05, 12); c.rotation.x = Math.PI / 2; kit.tube(g, '#1f2128', [[x + 0.02, 0.1, 0.12], [x + 0.03, 0.03, -0.15], [x + 0.02, 0.05, -0.55], [x, 0.3, -0.72]], 0.014)
    }

    // ---------- the riders ----------
    const crew = xs.map((x, i) => {
      const [coat, hair] = LOOKS[i], o = kit.live(bike, x + 0.09, 0.47, 0), body = kit.live(o); o.rotation.y = Math.PI
      kit.rod(body, coat, [0, 0.03, 0], [0.09, 0.2, 0], 0.072); kit.ball(body, coat, 0.08, 0.092, 0.2, 0); kit.ball(body, coat, 0.078, 0, 0.03, 0)
      const head = kit.live(body, 0.12, 0.345, 0); kit.ball(head, SKIN, 0.078); kit.ball(head, hair, 0.08, -0.018, 0.02, 0, 0.068); for (const s of [-1, 1]) kit.ball(head, '#241d2b', 0.011, 0.07, 0.012, s * 0.03); if (i % 3 !== 2) { kit.ball(head, hair, 0.083, -0.004, 0.042, 0, 0.05); kit.box(head, hair, 0.07, 0.012, 0.09, 0.08, 0.04, 0) } else kit.ball(head, hair, 0.045, -0.075, 0.05, 0)
      const arms = [-1, 1].map((s) => { const a = kit.live(body, 0.095, 0.215, s * 0.075); kit.rod(a, coat, [0, 0, 0], [0.2, 0, 0], 0.026); kit.ball(a, SKIN, 0.03, 0.225, 0, 0); return a }); return { o, body, head, arms }
    }), lazy = crew[LAST], bread = kit.live(lazy.arms[1], 0.25, 0.02, 0)
    kit.box(bread, '#c98f4e', 0.1, 0.02, 0.085, 0, -0.012, 0); kit.box(bread, '#6db554', 0.108, 0.012, 0.093, 0, 0.008, 0); kit.box(bread, '#e7b36f', 0.1, 0.02, 0.085, 0, 0.02, 0)
    const cheek = kit.live(lazy.head, 0.055, -0.022, 0.028); kit.ball(cheek, SKIN, 0.034)
    const legs = crowd(bike, new T.CylinderGeometry(0.85, 1, 1, 9).translate(0, 0.5, 0), 44, new T.MeshStandardMaterial({ roughness: 0.9 })), feet = crowd(bike, mould((o) => kit.box(o, DARK, 0.095, 0.034, 0.045, -0.018, -0.03, 0)), 22), cranks = crowd(bike, mould((o) => { kit.box(o, '#c4cad0', 0.02, 0.075, 0.014, 0, 0, 0); kit.box(o, DARK, 0.03, 0.014, 0.05, 0, 0.068, 0.02) }), 22)
    for (let i = 0; i < 22; i++) for (const k of [0, 1]) legs.tint(i * 2 + k, k ? '#4a4f5e' : '#4a4f5e')
    const hip = V(), foot = V(), knee = V(), d = V(), p = V(), size = V(), bone = (n: number, a: T.Vector3, b: T.Vector3, r: number) => { d.subVectors(b, a); const long = d.length(); legs.put(n, a, q.setFromUnitVectors(UP, d.normalize()), size.set(r, long, r)) }

    const lights = NAME.split('').map((_, i) => (i < LAST ? FIRST + i * EACH : HELPS + 0.5)), bright = (t: number, i: number) => {
      const a = lights[i], k = part(t, a, a + (i < LAST ? 0.5 : LIT - a)), flick = k > 0 && k < 1 ? k * (0.35 + 0.65 * +(dice(Math.floor(t * 16), i) < 0.35 + k * 0.6)) : k
      return flick * (i === LAST ? 1 - 0.9 * hold(t, BITE, BITE + 0.12, BITE + 0.75, BITE + 0.95) * (0.5 + 0.5 * +(dice(Math.floor(t * 14)) < 0.6)) : 1) * (1 + (i < LAST ? 0.12 * hold(t, STARE - 0.6, STARE - 0.2, STARE + 1, STARE + 1.4) : 0))
    }, turning = (t: number) => { const e = Math.max(0, t - 0.8); return e < 5 ? 0.55 * e * e : 13.75 + 5.5 * (e - 5) }, SCALE = [55, 59, 62, 67, 66, 62, 64, 67, 71, 74]
    const bell = (t: number, n: number, v = 0.07): Cue[] => beat(t, 0.09, 3, () => sound.note(n, { voice: 'bell', dur: 0.12, vol: v }))
    return {
      seconds: END,
      cues: [
        [0.15, () => { sound.glide(420, 640, { dur: 0.9, vol: 0.06, type: 'triangle' }); sound.hiss({ from: 1500, to: 2100, dur: 0.9, vol: 0.05 }) }], ...beat(1.2, 1.5, 11, (i) => sound.note(31, { voice: 'organ', dur: 1.7, vol: 0.02 + 0.006 * Math.min(6, i) })),
        ...lights.slice(0, LAST).flatMap((t, i): Cue[] => [[t, () => sound.hiss({ from: 6000, to: 3000, dur: 0.12, vol: 0.05 })], [t + 0.3, () => { sound.note(SCALE[i], { voice: 'glass', dur: 1, vol: 0.11 }); sound.note(SCALE[i] - 12, { voice: 'organ', dur: 0.6, vol: 0.05 }) }]]), ...beat(FIRST, 0.15, 48, (i) => sound.note(i % 2 ? 90 : 86, { voice: 'wood', dur: 0.02, vol: 0.02 })),
        [FIRST + LAST * EACH + 0.3, () => sound.tune('54:.5 53:1', { bpm: 200, voice: 'brass', vol: 0.05 })], ...[0, 1, 2, 3, 4].map((i): Cue => [STARE + i * 0.26, () => sound.note(62 - i * 2, { voice: 'wood', dur: 0.12, vol: 0.1 })]), ...beat(CLOSE + 0.3, 0.24, 5, () => sound.hiss({ from: 1500, to: 900, dur: 0.07, vol: 0.13 })), [SEES + 0.1, () => sound.glide(300, 150, { dur: 0.35, vol: 0.09 })],
        [HELPS - 0.2, () => sound.note(48, { voice: 'wood', dur: 0.15, vol: 0.2 })], ...beat(HELPS + 0.5, 0.11, 12, (i) => sound.hiss({ from: 5000, to: 2500, dur: 0.05, vol: 0.03 + 0.03 * dice(i) })), [LIT, () => sound.tune('67:.5 71:.5 74:.5 79:1.5', { bpm: 260, voice: 'glass', vol: 0.1 })], chord(sound, LIT + 0.25, [43, 55, 59, 62, 67, 71], { dur: 2.2 }), ...bell(LIT + 0.5, 91), ...bell(LIT + 0.8, 88), ...bell(LIT + 1.05, 95),
        [BITE, () => sound.glide(260, 120, { dur: 0.6, vol: 0.07, type: 'triangle' })], ...[0, 1, 2, 3].flatMap((i) => bell(BITE + 0.4 + i * 0.07, 88 + i * 3, 0.06)), [BITE + 1, () => sound.note(79, { voice: 'glass', dur: 1.2, vol: 0.12 })], chord(sound, BITE + 1, [43, 55, 62, 67, 71, 74], { dur: 1.6 }),
      ],
      shots: [
        { at: 0, turn: at.turn - 18, pitch: 9, near: 0.05, target: at.aim(xs[0] - 0.05, 0.6, 0.5) }, { at: 1.7, turn: at.turn - 14, pitch: 9, near: 0.055, target: at.aim(xs[0] + 0.05, 0.75, 0.3) }, { at: 3.6, turn: at.turn - 8, pitch: 12, near: 0.1, target: at.aim(-3.2, 0.95, 0) }, { at: 6.4, turn: at.turn - 3, pitch: 14, near: 0.16, target: at.aim(0.4, 0.95, 0) }, { at: STARE - 0.2, turn: at.turn, pitch: 21, near: 0.31, target: at.aim(0, 0.8, 0) }, { at: STARE + 0.7, turn: at.turn - 6, pitch: 15, near: 0.15, target: at.aim(2.9, 0.8, 0) },
        { at: CLOSE + 0.4, turn: at.turn - 24, pitch: 9, near: 0.05, target: at.aim(xs[LAST] - 0.12, 0.68, 0.5) }, { at: HELPS + 0.6, turn: at.turn - 22, pitch: 9, near: 0.055, target: at.aim(xs[LAST] - 0.12, 0.8, 0.4) }, { at: LIT + 0.9, turn: at.turn, pitch: 20, near: 0.3, target: at.aim(0, 0.8, 0) }, { at: END, turn: at.turn, pitch: 21, near: 0.31, target: at.aim(0, 0.8, 0) },
      ],
      light: (t) => ({ night: 0.72 * hold(t, 0, 0.6, END - 0.6, END), sky: ['#2b3a78', '#d98a78'], sun: '#b9a8ff', much: 0.85 * hold(t, 0, 0.6, END - 0.6, END) }),
      play(t) {
        let n = 0; const roll = turning(t), wake = ramp(t, SEES, SEES + 0.15), work = ramp(t, HELPS - 0.35, HELPS), again = hold(t, BITE - 0.25, BITE + 0.05, BITE + 0.6, BITE + 0.85)
        bulbs.forEach((b, l) => { const k = bright(t, l); hue.copy(off).lerp(on, Math.min(1, k)); for (let i = 0; i < b.length; i++) lamps.mesh.setColorAt(n++, hue); glows[l].opacity = 0.5 * k }); lamps.send(); beam.scale.setScalar(Math.max(0.01, ramp(t, 1, 1.8)))
        wheels.forEach((w) => (w.rotation.z = roll * 1.6))
        crew.forEach(({ o, body, head, arms }, i) => {
          const idle = i === LAST, spin = idle ? Math.max(0, t - HELPS) * 5.2 : roll + i * 0.35, push = idle ? work : ramp(t, 0.8, 2) + 0.7 * hold(t, STARE - 0.9, STARE - 0.6, STARE + 0.1, STARE + 0.5), sit = idle ? 1 - work : 0
          body.position.y = 0.012 * push * Math.sin(spin * 2); body.rotation.set(0.05 * push * Math.sin(spin), 0, sit * 0.62 - 0.12 * Math.min(1, push) * (idle ? 0.5 : 1)); o.position.x = xs[i] + 0.09 + 0.05 * sit
          // From the front to the back they look round, to see who it is.
          const from = STARE + i * 0.13, look = idle ? 0 : hold(t, from, from + 0.3, HELPS + 0.3 + i * 0.05, HELPS + 0.7 + i * 0.05) + hold(t, BITE + 0.15, BITE + 0.4, BITE + 1.2, BITE + 1.5) * +(i > 4); head.rotation.set(0, idle ? -0.75 * hold(t, SEES, SEES + 0.12, SEES + 0.4, SEES + 0.6) : -2.35 * Math.min(1, look), idle ? 0.12 * wake * (1 - work) - 0.35 * sit : -0.05)
          if (look > 0 && !idle) body.rotation.y = -0.5 * Math.min(1, look)
          arms.forEach((a, k) => (a.rotation.set(0, k ? 0.05 : -0.05, -0.55 + 0.1 * push)))
        })
        { const sit = 1 - work, eat = Math.max(sit * (0.55 + 0.45 * Math.sin(t * 5)) * (1 - wake), again), a = lazy.arms[1]; a.rotation.set(0, lerp(0.1, 0.55, eat), lerp(-0.25, 0.62, eat) + 0.2 * work * (1 - again)); lazy.arms[0].rotation.set(0, 0, lerp(-1.25, -0.5, work)); cheek.scale.setScalar(0.7 + 0.45 * Math.abs(Math.sin(t * 9)) * (sit * (1 - wake) + again)); bread.rotation.z = -0.3 }
        for (let i = 0; i < 11; i++) for (const s of [0, 1]) {
          const idle = i === LAST, z = s ? 0.05 : -0.05, a = (idle ? Math.max(0, t - HELPS) * 5.2 : turning(t) + i * 0.35) + s * Math.PI, cx = xs[i] + 0.02, up = idle ? 1 - ramp(t, HELPS - 0.4 + s * 0.12, HELPS - 0.12 + s * 0.12) : 0
          foot.set(cx + 0.07 * Math.cos(a), 0.19 + 0.07 * Math.sin(a), z); cranks.put(i * 2 + s, p.set(cx, 0.19, z * 0.7), q.setFromAxisAngle(V(0, 0, 1), a - Math.PI / 2)); if (up) foot.lerp(p.set(xs[i] - 0.33 - s * 0.03, 0.64 + 0.01 * s, z * 0.8), up)
          hip.set(xs[i] + 0.085 + 0.05 * up, 0.49, z); d.subVectors(foot, hip); const far = Math.min(0.399, d.length()), h = Math.sqrt(0.2 ** 2 - (far / 2) ** 2); d.normalize(); knee.copy(hip).addScaledVector(d, far / 2); knee.x += h * d.y * 1; knee.y -= h * d.x * 1; if (up > 0.5) knee.y += 0.02
          foot.copy(hip).addScaledVector(d, far); const f = i * 4 + s * 2; p.copy(knee); bone(f, hip, p, 0.036); bone(f + 1, p, foot, 0.027); feet.put(i * 2 + s, foot, q.setFromAxisAngle(V(0, 0, 1), -1.2 * up))
        } legs.send(); feet.send(); cranks.send()
      },
    }
  },
})
