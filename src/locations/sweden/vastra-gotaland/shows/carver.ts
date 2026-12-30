import * as T from 'three'
import { dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { dots } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, beat, chord, crowd, ground as sheet, pace, pen } from '@/engine/stagecraft'
import { doll, face, limb } from '../../shared'
import { ground } from '../ground'
import { NAME, quiet } from '../stage'

export const title = 'A stone ship sails off'

type P2 = [number, number]
const line = (...p: P2[]) => p, round = (x: number, y: number, r: number, from = 0, to = 360, k = 1): P2[] => Array.from({ length: 13 }, (_, i) => { const a = ((from + ((to - from) * i) / 12) * Math.PI) / 180; return [x + Math.cos(a) * r, y + Math.sin(a) * r * k] })
/** The pictures as they stand on the rocks of Tanum, in letters. What is after the bar moves by itself: arms, legs, crews. */
const SHIP = [line([-0.4, 0.19], [-0.37, 0.07], [-0.27, 0.0], [0.27, 0.0], [0.38, 0.07], [0.42, 0.21]), line([-0.31, 0.1], [0.32, 0.1]), ...[-0.18, -0.06, 0.06, 0.18].map((x) => line([x, 0], [x, 0.1]))], CREW = [-0.26, -0.17, -0.08, 0.01, 0.1, 0.19, 0.27].map((x) => line([x, 0.12], [x, 0.24]))
const BULL = [line([-0.2, 0.2], [0.18, 0.2], [0.24, 0.26]), line([0.24, 0.26], [0.33, 0.3], [0.31, 0.38]), line([0.24, 0.26], [0.22, 0.34], [0.27, 0.4]), line([-0.2, 0.2], [-0.27, 0.12])], LEGS = [-0.18, -0.12, 0.1, 0.16].map((x) => line([x, 0.2], [x, 0.0]))
const BODY = [line([0, 0.16], [0, 0.32]), round(0, 0.38, 0.03), line([0, 0.16], [-0.05, 0.08], [-0.05, 0]), line([0, 0.16], [0.05, 0.08], [0.05, 0])], ARMS = [line([0, 0.29], [-0.09, 0.33], [-0.11, 0.42]), line([0, 0.29], [0.09, 0.33], [0.11, 0.42])]
const WHEEL = [round(0, 0.2, 0.19)], SPOKES = [line([-0.19, 0.2], [0.19, 0.2]), line([0, 0.01], [0, 0.39])], WHALE = [round(0, 0.1, 0.3, 200, 380, 0.4), round(0, 0.1, 0.3, 0, 180, 0.45), line([-0.28, 0.08], [-0.4, 0.16]), line([-0.28, 0.08], [-0.4, 0.0])], SPOUT = [line([0.12, 0.26], [0.1, 0.38], [0.03, 0.4]), line([0.12, 0.26], [0.14, 0.38], [0.21, 0.4])]

export default defineFinale({
  text: 'The most common rock carving is no ship and no bull but a plain round hollow. Some are as big as half an apple, and there can be hundreds of them in one place. Nobody has yet worked out what they were for. We have a theory.',
  source: 'https://sv.wikipedia.org/wiki/H%C3%A4llristning',

  // A carver taps the last stroke of a ship, and it sails off across the rock with the name in its wake. But the dots are missing, so he puts them in himself. Then somebody drops the paint.
  show(stage) {
    const { kit, root, sound, sparks } = stage, land = ground(), floor = (x: number, z: number) => Math.max(0.06, land.floor(x, z)), CARVED = 2.5, OFF = 3, MOORED = 10.4, DOT = 12.05, DOT2 = 13.35, SPILL = 14.5, END = 18.3
    const name = sheet(stage, NAME, { at: [-3.05, 1.42, 12.75], wide: 6.9, lean: 0.58 }), rock = name.group, mid: [number, number, number] = [-3.05, 1.25, 13]

    // ---------- the rock: smooth in the middle, broken at the edges ----------
    { const W = 4.45, LOW = -2.15, TOP = 1.86, nx = 46, ny = 22, pos: number[] = [], col: number[] = [], c = new T.Color(), at = (i: number, j: number) => { const u = (i / nx) * 2 - 1, v = (j / ny) * 2 - 1, ragged = 1 + 0.05 * Math.sin(i * 1.7 + j) + 0.03 * Math.sin(j * 2.3), e = Math.max(0, Math.abs(u) ** 9 + Math.abs(v) ** 9); return [u * W * (Math.abs(v) > 0.99 || Math.abs(u) > 0.99 ? 1 : ragged > 1 ? 1 + (ragged - 1) * Math.abs(u) ** 8 : 1), lerp(LOW, TOP, (v + 1) / 2) + 0.1 * Math.sin(i * 0.9) * Math.abs(v) ** 8, 0.012 * Math.sin(i * 2.1) * Math.sin(j * 1.7) - 0.75 * Math.min(1.6, e)] }
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const q = [at(i, j), at(i + 1, j), at(i, j + 1), at(i + 1, j + 1)]; for (const tri of [[0, 1, 2], [1, 3, 2]]) { const d = dice(i * 2 + tri[0], j); c.set(d > 0.93 ? '#7c7a62' : ['#7d625b', '#82665e', '#785e57', '#876a62'][Math.floor(d * 4)]).multiplyScalar(0.97 + 0.04 * Math.sin(i * 0.8 + j * 0.25)); for (const k of tri) { pos.push(...q[k]); col.push(c.r, c.g, c.b) } } }
      const m = kit.mesh(rock, kit.colored(pos, col), '#ffffff'); m.receiveShadow = true
      for (let i = 0; i < 26; i++) { const x = -7.15 + i * 0.33, z = 14.35 + 0.35 * dice(i), b = kit.ball(root, ['#8f6f66', '#a98377', '#7d625b'][i % 3], 0.2 + 0.12 * dice(i, 3), x, Math.max(0.0, land.floor(x, z)) + 0.02, z, 0.13, 0.2); b.rotation.y = i; if (Math.abs(x + 4.05) < 0.6) b.scale.multiplyScalar(0.6) }
      for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const p = name.put(s * (4.3 + 0.25 * dice(i, s + 2)), -1.95 + i * 0.66, -0.5), b = kit.ball(root, ['#7d625b', '#8f6f66'][i % 2], 0.42 + 0.34 * dice(i, s + 5), p.x, p.y - 0.3, p.z, 0.36 + 0.2 * dice(i, 8), 0.5); b.rotation.y = i } }

    // ---------- every mark of the hammer ----------
    const water = name.strokes.filter((s) => s.long > 0.1), course = pen(water, 0.02), cups = name.strokes.filter((s) => s.long <= 0.1).map((s) => { const p = s.at(0.5); return V(p.x, p.y) }).sort((a, b) => a.y - b.y || a.x - b.x)
    const marks = water.flatMap((s, i) => dots([s], 0.042).map((d, k, all) => ({ x: d.x + 0.012 * (dice(i, k) - 0.5), y: d.y + 0.012 * (dice(i, k + 50) - 0.5), at: course.starts[i] + ((k + 0.5) / all.length) * s.long })))
    const sample = (ps: P2[][]) => ps.flatMap((p) => { const c = new T.Path(p.map(([x, y]) => new T.Vector2(x, y))), n = Math.max(2, Math.round(c.getLength() / 0.026)); return Array.from({ length: n + 1 }, (_, i) => c.getPointAt(i / n)) })
    interface Fig { still: T.Vector2[]; quick: T.Vector2[]; x: number; y: number; big: number; kind: string; flip?: number }
    const FIGS: Fig[] = [{ still: sample(SHIP), quick: sample(CREW), x: -1.5, y: -1.86, big: 1, kind: 'ship' }, ...([[WHEEL, SPOKES, -3.3, 0.55, 1.35, 'wheel'], [BULL, LEGS, 3.2, 0.95, 1.2, 'bull'], [BULL, LEGS, 3.1, 0.3, 1.1, 'bull'], [BODY, ARMS, -3.35, -1.95, 1.2, 'dance'], [BODY, ARMS, -2.95, -1.95, 1.2, 'dance'], [BODY, ARMS, -2.55, -1.95, 1.2, 'dance'], [WHALE, SPOUT, 0.55, -1.82, 1.1, 'whale'], [BODY, [], 2.0, -1.95, 1.25, 'pair'], [BODY, [], 2.17, -1.95, 1.2, 'pair']] as const).map(([a, b, x, y, big, kind]) => ({ still: sample([...a]), quick: sample([...b]), x, y, big, kind }))]
    const disc = new T.CircleGeometry(1, 9), plain = () => new T.MeshStandardMaterial({ color: '#ffffff', roughness: 1 }), groove = crowd(rock, disc, marks.length + 4, plain()), small = crowd(rock, disc, FIGS.reduce((s, f) => s + f.still.length + f.quick.length, 0), plain())
    const PALE = new T.Color('#f6e3d2'), RED = new T.Color('#f23a1c'), hue = new T.Color(), pour = V(-1.0, 1.5), /** How red something is: the paint runs down from where the pail fell. */ red = (x: number, y: number, t: number) => hue.lerpColors(PALE, RED, ramp(t - SPILL - 0.35 - Math.hypot((x - pour.x) * 0.34, (y - pour.y) * 0.42), 0, 0.22))

    // ---------- the carver, and a daughter who is in charge of the paint ----------
    const SKIN = '#b07d4f', carver = doll(kit, root, '#9b7a4e', { skirt: '#9b7a4e', hair: '#5a3a26', skin: '#e8b48c' }), arms = [-1, 1].map((s) => limb(kit, carver, '#9b7a4e', s, 0.17, '#e8b48c')); kit.ball(carver, '#5a3a26', 0.055, 0, 0.385, 0.06, 0.06, 0.032); kit.box(carver, '#5a3a26', 0.19, 0.025, 0.19, 0, 0.17, 0); kit.ball(arms[1], '#6f7278', 0.045, 0.02, -0.2, 0.03, 0.035, 0.05); kit.ball(arms[0], '#8d9096', 0.026, -0.02, -0.2, 0.03, 0.05, 0.02)
    const girl = doll(kit, root, '#d9b27a', { skirt: '#d9b27a', hair: '#d9a441', skin: '#e8b48c' }), paws = [-1, 1].map((s) => limb(kit, girl, '#d9b27a', s, 0.17, '#e8b48c')); for (const s of [-1, 1]) kit.ball(girl, '#d9a441', 0.032, s * 0.09, 0.4, -0.03, 0.07); kit.box(girl, SKIN, 0.18, 0.022, 0.18, 0, 0.17, 0)
    const pail = kit.live(root); kit.lathe(pail, '#8a6238', [[0, 0], [0.075, 0], [0.095, 0.14], [0.085, 0.14], [0.08, 0.1], [0, 0.1]], 0, 0, 0, 12); const paint = kit.disk(pail, '#e0301a', 0.082, 0.012, 0, 0.1, 0, 0.084, 12); kit.ring(pail, '#5a3a26', 0.094, 0.007, 0, 0.11, 0).rotation.x = Math.PI / 2; const flood = kit.live(rock); kit.ball(flood, '#e0301a', 0.17, 0, 0, 0, 0.12, 0.03); kit.ball(flood, '#e0301a', 0.1, 0.17, -0.05, 0, 0.09, 0.025); kit.ball(flood, '#e0301a', 0.09, -0.16, -0.07, 0, 0.1, 0.025)

    let cleared = false
    const p = V(), w = V(), q = new T.Quaternion(), on = (x: number, y: number, out = V()) => name.put(x, y, 0.01, out), FIRST = on(-1.05, -2.12), START = V(FIRST.x + 0.02, 0, 14.72), first = water[0].at(0), last = water.at(-1)!.at(1)
    const far = (t: number) => pace(t, OFF + 0.9, MOORED - 0.9, 0.06) * course.long, sail = (t: number, out: T.Vector3) => { if (t < OFF + 0.9) { const k = ramp(t, OFF, OFF + 0.9); return out.set(lerp(-1.5, first.x, k), lerp(-1.86, first.y, k * k * 0.4 + k * 0.6), 0) } if (t > MOORED - 0.9) { const k = ramp(t, MOORED - 0.9, MOORED); return out.set(lerp(last.x, 3.3, k), lerp(last.y, -1.87, k), 0) } return course.at(far(t), out) }
    // Where he has to be when: at the ship, at the Ö, at the Ä, and out of the way of the paint.
    const cupO = cups.slice(0, 2), cupA = cups.slice(2, 4), O = V((cupO[0].x + cupO[1].x) / 2, cupO[0].y - 0.3), A = V((cupA[0].x + cupA[1].x) / 2, cupA[0].y - 0.3), tok = (at: number, n: number, step = 0.21): Cue[] => beat(at, step, n, (i) => { sound.note(i % 2 ? 76 : 72, { voice: 'wood', dur: 0.06, vol: 0.2 }); sound.hiss({ from: 5200, to: 3000, dur: 0.05, vol: 0.09 }) })
    const chip = (at: number, where: T.Vector3, n: number, step = 0.21): Cue[] => beat(at, step, n, () => sparks.burst(where, { n: 5, colors: ['#f6e3d2', '#d9a592'], up: 0.9, speed: 0.5, size: 0.028 })), SONG = ['62:.5 65:.5 67:1', '69:.5 67:.5 65:1', '62:.5 65:.5 69:.5 72:.5', '70:.5 69:.5 67:1']
    return {
      seconds: END,
      cues: [
        ...tok(0.3, 10), ...chip(0.3, on(-1.3, -1.68, V()), 10), [CARVED + 0.05, () => sound.glide(180, 330, { dur: 0.5, type: 'triangle', vol: 0.12 })], [OFF, () => { sound.hiss({ from: 400, to: 1100, dur: 1, vol: 0.12 }); sound.note(50, { voice: 'brass', dur: 0.9, vol: 0.09 }) }],
        // Rowing music on a horn that only has a few notes, made up for this.
        ...beat(OFF + 0.8, 0.84, 8, (i) => { sound.tune(SONG[i % 4], { bpm: 143, voice: 'brass', vol: 0.06 }); sound.note([38, 38, 46, 45][i % 4], { voice: 'organ', dur: 0.8, vol: 0.06 }) }), ...beat(OFF + 0.8, 0.42, 16, (i) => { sound.note(i % 2 ? 45 : 38, { voice: 'wood', dur: 0.14, vol: 0.17 }); sound.hiss({ from: 900, to: 350, dur: 0.25, vol: 0.05 }) }),
        [MOORED, () => sound.note(43, { voice: 'wood', dur: 0.2, vol: 0.25 })], [MOORED + 0.5, () => sound.tune('74:.7 71:1.2', { bpm: 220, voice: 'glass', vol: 0.09 })], ...beat(MOORED + 0.95, 0.12, 6, (i) => sound.note(60 + i * 2, { voice: 'wood', dur: 0.04, vol: 0.06 })),
        ...tok(DOT, 4, 0.17), ...chip(DOT, on(O.x, cupO[0].y), 4, 0.17), ...beat(DOT + 0.75, 0.12, 4, (i) => sound.note(68 + i * 2, { voice: 'wood', dur: 0.04, vol: 0.06 })), ...tok(DOT2, 4, 0.17), ...chip(DOT2, on(A.x, cupA[0].y), 4, 0.17), [DOT2 + 0.75, () => sound.tune('69:.5 74:1', { bpm: 230, voice: 'brass', vol: 0.09 })],
        [SPILL - 0.05, () => sound.glide(900, 300, { dur: 0.35, vol: 0.09 })], [SPILL + 0.3, () => { sound.note(40, { voice: 'wood', dur: 0.2, vol: 0.32 }); sound.hiss({ from: 700, to: 250, dur: 1.5, vol: 0.2 }); sparks.burst(on(pour.x, pour.y), { n: 26, colors: ['#e0301a', '#e0452c'], up: 1.1, speed: 0.9 }) }], ...beat(SPILL + 0.6, 0.12, 11, (i) => sound.note(86 - i * 2, { voice: 'glass', dur: 0.4, vol: 0.05 })),
        [SPILL + 2, () => sound.tune('62:.5 65:.5 69:.5 74:2', { bpm: 200, voice: 'brass', vol: 0.09 })], chord(sound, SPILL + 2.45, [38, 50, 57, 62, 65, 69], { dur: 1.4 }),
      ],
      shots: [
        { at: 0, turn: -16, pitch: 20, near: 0.082, target: [FIRST.x - 0.12, 0.6, 14.5] }, { at: OFF, turn: -12, pitch: 24, near: 0.092, target: [FIRST.x - 0.05, 0.7, 14.3] }, { at: OFF + 1.4, turn: -9, pitch: 36, near: 0.2, target: [-4.3, 1.3, 13] }, { at: 6.4, turn: -9, pitch: 42, near: 0.27, target: mid }, { at: MOORED + 0.7, turn: -9, pitch: 42, near: 0.265, target: mid },
        { at: DOT - 0.1, turn: -10, pitch: 34, near: 0.12, target: on(O.x + 0.4, O.y + 0.35).toArray() }, { at: DOT2 + 0.5, turn: -10, pitch: 34, near: 0.11, target: on(A.x, A.y + 0.3).toArray() }, { at: SPILL + 0.35, turn: -10, pitch: 34, near: 0.11, target: on(A.x, A.y + 0.3).toArray() }, { at: SPILL + 1.7, turn: -9, pitch: 42, near: 0.25, target: mid }, { at: END, turn: -9, pitch: 41, near: 0.24, target: mid },
      ],
      light: (t) => ({ night: 0, sky: ['#6b86c4', '#ffc48e'], sun: '#ffc08a', much: 0.75 * hold(t, 0, 0.8, END - 0.8, END) }),
      play(t) {
        const d = far(t); marks.forEach((m, i) => { const k = t > OFF + 0.9 ? pop(part(d - m.at, -0.02, 0.22)) : 0, r = (0.071 + 0.012 * dice(i, 3)) * Math.max(1e-3, k); groove.put(i, p.set(m.x, m.y, 0.026 + 0.004 * dice(i, 4)), q.identity(), r); groove.tint(i, red(m.x, m.y, t)) })
        cups.forEach((c, i) => { const a = (i < 2 ? DOT : DOT2) + (i % 2) * 0.34, k = 0.5 * part(t, a, a + 0.02) + 0.5 * part(t, a + 0.17, a + 0.19); groove.put(marks.length + i, p.set(c.x, c.y, 0.032), q.identity(), 0.092 * Math.max(1e-3, k)); groove.tint(marks.length + i, red(c.x, c.y, t)) }); groove.send()
        // The pictures wake up when the ship has left.
        let n = 0; const awake = hold(t, OFF + 0.6, OFF + 1.2, END, END + 1), row = t * 7.5; sail(t, w); const shiver = 0.02 * Math.sin(t * 60) * hold(t, CARVED, CARVED + 0.15, OFF - 0.1, OFF + 0.1)
        FIGS.forEach((f, k) => {
          const ship = f.kind === 'ship', x = ship ? w.x + shiver : f.x + (f.kind === 'bull' ? 0.12 * Math.sin(t * 0.9 + k) * awake : f.kind === 'whale' ? 0.35 * Math.sin(t * 0.7) * awake : f.kind === 'pair' ? (k % 2 ? 0.03 : -0.03) * ramp(t, SPILL + 1.6, SPILL + 2) * -1 : 0), y = (ship ? w.y + 0.02 * Math.sin(row) * (t > OFF ? 1 : 0) : f.y) + (f.kind === 'dance' ? 0.09 * Math.abs(Math.sin(t * 3.74 + k * 0.5)) * awake : f.kind === 'whale' ? 0.04 * Math.sin(t * 2) * awake : 0), tilt = ship ? 0.1 * Math.sin(row * 0.5) * hold(t, OFF, OFF + 0.3, MOORED - 0.3, MOORED) : f.kind === 'whale' ? 0.12 * Math.cos(t * 2) * awake : 0, c = Math.cos(tilt), sn = Math.sin(tilt), done = ship ? part(t, -0.6, CARVED) : 1
          const one = (v: T.Vector2, i: number, all: number, quick: boolean) => {
            let a = v.x * f.big, b = v.y * f.big
            if (quick) { if (ship) { const up = (v.y - 0.12) * f.big; a += up * 1.1 * Math.sin(row) * hold(t, OFF - 0.2, OFF, MOORED - 0.2, MOORED) + up * 0.7 * Math.sin(t * 8 + v.x * 9) * hold(t, SPILL + 1.6, SPILL + 2, END, END + 1) } else if (f.kind === 'bull') a += (0.2 - v.y) * 0.6 * Math.sin(t * 5 + (v.x > 0 ? 2 : 0) + k) * awake; else if (f.kind === 'dance') b += Math.max(0, Math.abs(v.x) - 0.08) * 3 * Math.sin(t * 7.5 + k * 1.5) * awake * 0.6; else if (f.kind === 'wheel') { const g = t * 0.9 * awake, h = (v.y - 0.2) * f.big; b = 0.2 * f.big + a * Math.sin(g) + h * Math.cos(g); a = a * Math.cos(g) - h * Math.sin(g) } else if (f.kind === 'whale') b = lerp(0.26 * f.big, b, 0.55 + 0.45 * Math.sin(t * 3) * awake) }
            const gone = ship && i / all > done; small.put(n, p.set(x + a * c - b * sn, y + a * sn + b * c, ship ? 0.045 : 0.03), q.identity(), gone ? 1e-4 : (0.02 + 0.006 * dice(n)) * (ship ? 1.15 : 1)); small.tint(n++, ship && t < SPILL ? '#fff6e8' : red(x + a, y + b, t))
          }
          f.still.forEach((v, i) => one(v, i, f.still.length + f.quick.length, false)); f.quick.forEach((v, i) => one(v, f.still.length + i, f.still.length + f.quick.length, true))
        }); small.send()
        // The carver.
        const go = ramp(t, MOORED + 0.95, DOT - 0.1), over = ramp(t, DOT + 0.75, DOT2 - 0.1), flee = ramp(t, SPILL + 0.25, SPILL + 0.75), runs = Math.max(hop(go, 0, 1), hop(over, 0, 1), hop(flee, 0, 1)); START.y = floor(START.x, START.z); const step = on(-1.5, -2.0)
        if (go < 0.35) p.lerpVectors(START, step, go / 0.35); else { on(O.x, O.y, w); p.lerpVectors(step, w, (go - 0.35) / 0.65) } if (over > 0) { on(A.x, A.y, w); p.lerp(w, over) } if (flee > 0) { on(-2.74, 0.22, w); p.lerp(w, flee) }
        carver.position.copy(p); carver.position.y += 0.06 * Math.abs(Math.sin(t * 17)) * Math.min(1, runs * 2) + 0.1 * Math.abs(Math.sin((t - SPILL) * 7)) * hold(t, SPILL + 2, SPILL + 2.2, END, END + 1); carver.scale.setScalar(0.92)
        const kneel = 1 - ramp(t, CARVED - 0.1, CARVED + 0.3), hit = (t < CARVED - 0.1 ? Math.abs(Math.sin(((t - 0.3) / 0.21) * Math.PI)) : 0) + (t > DOT - 0.05 && t < DOT + 0.7 ? Math.abs(Math.sin(((t - DOT) / 0.17) * Math.PI)) : 0) + (t > DOT2 - 0.05 && t < DOT2 + 0.7 ? Math.abs(Math.sin(((t - DOT2) / 0.17) * Math.PI)) : 0), work = Math.max(kneel, hold(t, DOT - 0.2, DOT, DOT + 0.7, DOT + 0.85), hold(t, DOT2 - 0.2, DOT2, DOT2 + 0.7, DOT2 + 0.85)), gaze = hold(t, OFF, OFF + 0.4, MOORED + 0.6, MOORED + 0.9), scratch = hold(t, MOORED + 0.2, MOORED + 0.4, MOORED + 0.85, MOORED + 1), proud = hold(t, DOT2 + 0.8, DOT2 + 1, SPILL + 0.3, SPILL + 0.4), shock = hold(t, SPILL + 0.45, SPILL + 0.6, SPILL + 1.6, SPILL + 1.9), glad = ramp(t, SPILL + 1.9, SPILL + 2.2)
        sail(t, w); on(w.x, w.y, w); const back = Math.max(proud, shock, glad); face(carver, lerp(t < CARVED ? -0.55 : gaze > 0 ? w.x - p.x : 0.02, 0.1, back), lerp(gaze > 0 ? w.z - p.z - 0.4 : -1, 1, back)); if (back > 0 && back < 1) carver.rotation.y = lerp(Math.PI, 0.1, back); carver.rotation.x = 0.35 * work; carver.scale.y = 0.92 * (1 - 0.14 * kneel)
        arms[1].rotation.set(-1.5 * work - 0.5 * hit - 2.7 * scratch - 2.6 * Math.max(shock, glad), 0, 0.35 * proud - 0.5 * scratch - 0.35 * shock + 0.3 * glad); arms[0].rotation.set(-1.25 * work - 2.6 * Math.max(shock, glad) - 0.2, 0, -0.35 * proud + 0.35 * shock - 0.3 * glad)
        // The daughter sees best from the top. She has the pail with her, and that is the mistake.
        const jump = hold(t, OFF, OFF + 0.2, OFF + 1.4, OFF + 1.7) + hold(t, DOT2 + 0.7, DOT2 + 0.8, SPILL - 0.05, SPILL + 0.05); name.put(pour.x - 0.04, 1.6, -0.14, girl.position); girl.position.y += 0.12 * Math.abs(Math.sin((t - DOT2) * 9)) * jump + 0.1 * Math.abs(Math.sin((t - SPILL) * 7 + 1)) * hold(t, SPILL + 2, SPILL + 2.2, END, END + 1); girl.scale.setScalar(0.72)
        girl.rotation.y = 0.15 + 0.3 * Math.sin(t * 1.3) * (1 - ramp(t, SPILL - 0.6, SPILL - 0.3)); const oops = hold(t, SPILL + 0.05, SPILL + 0.2, SPILL + 1.7, SPILL + 2), hip = ramp(t, SPILL + 2, SPILL + 2.3); paws.forEach((a, i) => a.rotation.set(-1.2 * (1 - ramp(t, SPILL - 0.05, SPILL + 0.05)) - 2.75 * Math.max(oops, hip), 0, (i ? -1 : 1) * (0.1 + 0.3 * oops - 0.5 * hip)))
        const tip = ramp(t, SPILL - 0.05, SPILL + 0.3), lying = on(pour.x + 0.02, pour.y - 0.05, V()); w.set(0, 0.17, 0.2).applyAxisAngle(V(0, 1, 0), girl.rotation.y).add(girl.position); pail.position.lerpVectors(w, lying, tip); pail.position.y += 0.2 * hop(tip, 0, 1) + 0.09 * tip; pail.rotation.set(1.9 * tip, 0, 0.3 * tip); paint.visible = tip < 0.5; pail.scale.setScalar(0.9)
        flood.visible = t > SPILL + 0.28; const run = ramp(t, SPILL + 0.28, SPILL + 0.7); flood.position.set(pour.x, pour.y - 0.12 - 0.1 * run, 0.02); flood.scale.set(1.3 * run + 0.01, 1.2 * run + 0.01, 1).multiplyScalar(1 - 0.6 * ramp(t, SPILL + 0.9, SPILL + 2)); if (!cleared) cleared = quiet(stage, -3.05, 13.6, 4.6);
      },
    }
  },
})
