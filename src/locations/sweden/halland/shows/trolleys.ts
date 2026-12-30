import * as T from 'three'
import { dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { arc } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, beat, crowd, mould, pace } from '@/engine/stagecraft'
import { doll, limb } from '../../shared'
import { clear, hush, name, stand, walk, type Own } from '../stage'

export const title = 'She only needs one thing'

/** Letters that rows of trolleys can roll into from below, and never through each other. */
const ROLL: Own = {
  H: [0.62, (p) => [p([0, 0], [0, 1.02]), p([0.5, 0.52], [0.13, 0.52]), p([0.62, 0], [0.62, 1.02])]],
  A: [0.7, (p) => [p([0, 0], [0.32, 0.97]), p([0.7, 0], [0.39, 0.97]), p([0.52, 0.32], [0.2, 0.32])]],
  L: [0.52, (p) => [p([0.54, 0], [0, 0], [0, 1.02])]],
  D: [0.68, (p) => [arc(arc(p(), 0.24, 0.5, 0.44, 0.5, -64, -90).lineTo(0, 0).lineTo(0, 1).lineTo(0.24, 1) as T.Path, 0.24, 0.5, 0.44, 0.5, 90, -26)]],
}

export default defineFinale({
  text: 'The shop in the village of Ullared has 3,500 parking spaces and 10,000 shopping baskets, for those who think that a trolley is too much. In one year 133 million items go through the checkouts. Most people who drive there will tell you that they only needed one thing.',
  source: 'https://www.gekas.se/en/about-us/gekas-ullared-in-figures',

  // Trolley collectors have just lined up every trolley as the name when a lady comes for one. They hang together. She gets the whole D, goes in, and comes out after closing time.
  show(stage) {
    const { kit, sound } = stage, { g, w, to } = stand(stage); clear(stage); { const m = w(-5, 0, -8.8); hush(stage, m.x, m.z, 9) }
    const DONE = 6.9, LADY = 7.2, COIN = 8.75, PULL = 9.3, GONE = 12.2, BACK = 13.7, HOME = 16.2, SOCKS = 16.6, END = 19.4, Y = 0.74
    // ---------- a car park, laid level over the hills, with a door at each end ----------
    kit.box(g, '#9b9a94', 17.6, 0.62, 3.75, -4.95, Y - 0.66, -8.8); kit.box(g, '#474b55', 17.4, 0.05, 3.6, -4.95, Y - 0.05, -8.8); for (let i = 0; i < 31; i++) { const x = -11.9 + i * 0.44; if (x < 1.4) kit.box(g, '#e9e6dc', 0.025, 0.006, 0.42, x, Y, -10.34) }
    const doors = [1, -1].map((s) => { const x = s > 0 ? 3.15 : -13.05, o = kit.live(g, x, Y, -8.1); kit.box(o, '#f2c230', 0.9, 0.98, 1.75, 0, 0, 0); kit.box(o, '#8e939b', 0.96, 0.09, 1.82, 0, 0.98, 0); kit.box(o, '#3a3f49', 0.02, 0.62, 0.96, -s * 0.452, 0, 0); kit.box(o, kit.glow('#ffe2a0', '#5b6675', 1.1), 0.022, 0.58, 0.88, -s * 0.455, 0, 0); kit.box(o, '#c43d35', 0.16, 0.05, 1.3, -s * 0.5, 0.68, 0); for (const z of [-0.6, 0.6]) kit.box(o, kit.window, 0.02, 0.3, 0.22, -s * 0.455, 0.2, z); return o })
    for (const x of [-10.2, -6.6, -3.3, 0.6]) { kit.rod(g, '#8d959c', [x, Y, -10.52], [x, Y + 1.15, -10.52], 0.022); kit.rod(g, '#8d959c', [x, Y + 1.15, -10.52], [x, Y + 1.2, -10.2], 0.016); kit.box(g, kit.glow('#ffe7b0', '#dfe5e8', 1.6), 0.1, 0.025, 0.2, x, Y + 1.18, -10.2); kit.halo(g, '#ffdf9a', 1.7, x, Y + 1.12, -10.15) }
    // ---------- the rows: out of a door, along the front, and up into a letter ----------
    const word = name(stage, [-5.15, -8.78], 12.5, () => Y, ROLL), LANE = -7.28, SIZE = 1.36, GAP = 0.158
    const rows = word.strokes.map((s, i) => {
      const left = s.letter < 4, a = word.put(s.at(0).x, s.at(0).y), d = s.way(0), up = V(d.x, 0, -d.y), door = V(left ? -12.7 : 2.8, Y, -8.1), side = left ? -1 : 1, bar = Math.abs(d.x) > 0.95 && s.long < 0.5
      const way = new T.CatmullRomCurve3([door, V(door.x - side * 0.7, Y, -8.0), V(...(s.letter === 6 ? [1.5, Y, -7.95] as const : [door.x - side * 1.35, Y, LANE] as const)), ...(s.letter === 6 ? [] : [V(a.x + side * 0.7 - up.x * 0.5, Y, LANE)]), ...(bar ? [V(a.x - 0.05, Y, LANE - 0.25), V(a.x + 0.06, Y, a.z + 0.3)] : s.letter === 6 ? [V(a.x + 0.42, Y, a.z - 0.02)] : [a.clone().addScaledVector(up, -0.3)]), a], false, 'centripetal'), pts = way.getSpacedPoints(80); pts.pop()
      const n = Math.ceil(s.long * 90); for (let k = 0; k <= n; k++) { const q = s.at(k / n); pts.push(word.put(q.x, q.y)) }
      const far = [0]; for (let k = 1; k < pts.length; k++) far.push(far[k - 1] + pts[k].distanceTo(pts[k - 1]))
      const all = far.at(-1)!, long = s.long * word.size, count = Math.max(4, Math.round((long - 0.08) / GAP)), at = (d: number, out: T.Vector3) => { const x = Math.min(all, Math.max(0, d)); let lo = 0, hi = far.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (far[m] <= x) lo = m; else hi = m } return out.lerpVectors(pts[lo], pts[hi], (x - far[lo]) / Math.max(1e-6, far[hi] - far[lo])) }
      return { s, i, all, long, count, at, left, from: 0, go: 0, end: 0, letter: s.letter }
    })
    // One row after the other through each door, the farthest first.
    for (const side of [true, false]) { const mine = rows.filter((r) => r.left === side).sort((a, b) => (side ? b.letter - a.letter : a.letter - b.letter) || (a.s.long < 0.5 ? -1 : 1)); let t = side ? -1.5 : -1.1; const v = side ? 5.6 : 5.0; for (const r of mine) { r.go = t; r.end = t + r.all / v + 0.5; t += (r.long + 0.55) / v } const late = Math.max(...mine.map((r) => r.end)), k = (DONE - 0.3 + 1.5) / (late + 1.5); mine.forEach((r) => { r.go = -1.5 + (r.go + 1.5) * k; r.end = -1.5 + (r.end + 1.5) * k }) }
    let sum = 0; for (const r of rows) { r.from = sum; sum += r.count }
    const cart = mould((m) => { const c = '#dfe6ea', dark = '#aab4bb'; kit.box(m, dark, 0.15, 0.01, 0.22, 0, 0.075, 0.02); for (const s of [-1, 1]) { for (const y of [0.1, 0.13, 0.165]) kit.box(m, c, 0.008, 0.012, 0.23, s * 0.077, y, 0.02); for (const z of [-0.08, 0.02, 0.12]) kit.box(m, c, 0.008, 0.09, 0.01, s * 0.077, 0.085, z); for (const z of [-0.07, 0.11]) kit.box(m, '#2f3440', 0.018, 0.035, 0.035, s * 0.06, 0, z); kit.box(m, dark, 0.01, 0.06, 0.2, s * 0.062, 0.025, 0.02); kit.box(m, c, 0.012, 0.13, 0.012, s * 0.07, 0.1, -0.1) } for (const z of [-0.09, 0.135]) for (const y of [0.1, 0.165]) kit.box(m, c, 0.155, 0.012, 0.008, 0, y, z); kit.box(m, '#e33b2e', 0.17, 0.026, 0.026, 0, 0.22, -0.105) })
    const carts = crowd(g, cart, sum, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, metalness: 0.1, emissive: '#5d6a78', emissiveIntensity: 0.35 })), D = rows.at(-1)!, box = crowd(g, mould((m) => { kit.box(m, '#ffffff', 1, 1, 1) }), D.count * 2), PAINT = ['#e0503f', '#3f9fd0', '#f2c230', '#4fae7a', '#ef8a3a', '#d9709a', '#fbf8f0', '#8a5fd0']; carts.mesh.castShadow = true
    for (let i = 0; i < D.count * 2; i++) box.tint(i, PAINT[(i * 5 + (i >> 3)) % 8])
    // ---------- those who do the work, and the customer ----------
    const crew = rows.map((_, i) => { const o = kit.live(g), m = doll(kit, o, '#f5e02a', { trousers: '#2f3a52', hair: ['#6d4630', '#e2c069', '#2b2430', '#a8623a'][i % 4], hat: i % 3 ? undefined : '#c43d35' }), arms = [-1, 1].map((s) => limb(kit, m, '#f5e02a', s)); kit.lathe(m, '#e8edf0', [[0.1, 0], [0.108, 0], [0.104, 0.035], [0.096, 0.035]], 0, 0.2, 0, 10); o.scale.setScalar(1.05); return { o, m, arms } })
    const lady = kit.live(g), her = doll(kit, lady, '#8a4a9a', { skirt: '#5a3468', hair: '#e9e6e0' }), arms = [-1, 1].map((s) => limb(kit, her, '#8a4a9a', s)); kit.ball(her, '#e9e6e0', 0.05, 0, 0.55, -0.04); kit.disk(her, '#e0709a', 0.1, 0.035, 0, 0.505, 0.0); for (const s of [-1, 1]) kit.ring(her, '#3a3040', 0.026, 0.005, s * 0.034, 0.437, 0.092); const bag = kit.live(arms[0], -0.02, -0.17, 0); kit.box(bag, '#c43d35', 0.05, 0.1, 0.13, 0, -0.14, 0); kit.rod(bag, '#8f2c26', [0, -0.04, -0.05], [0, 0.02, 0], 0.008); kit.rod(bag, '#8f2c26', [0, -0.04, 0.05], [0, 0.02, 0], 0.008); lady.scale.setScalar(1.15)
    const coin = kit.live(g); { const c = kit.disk(coin, '#f2c230', 0.045, 0.014, 0, -0.007, 0); c.rotation.x = Math.PI / 2 }
    const socks = kit.live(g); for (const s of [-1, 1]) { kit.cut(socks, '#c43d35', [[-0.03, 0.2], [0.03, 0.2], [0.03, 0.07], [0.1, 0.05], [0.1, 0], [-0.03, 0]], 0.03, s * 0.065 - 0.02, -0.19, 0); kit.box(socks, '#fbf8f0', 0.064, 0.03, 0.034, s * 0.065 - 0.02, -0.02, 0) } 
    const tail = (r: (typeof rows)[number], d: number) => d - (r.count - 1) * GAP - 0.17, p = V(), a = V(), b = V(), q = new T.Quaternion(), e = new T.Euler(), size = V(), spot = tail(D, D.all), IN = D.all - 0.1 // so far back that the last of them is through the door
    const RAG = '67:.5 71:.5 74:1 71:.5 74:1 71:.5 72:.5 76:.5 79:1 76:.5 74:1.5 69:.5 72:.5 76:1 72:.5 74:.5 71:.5 67:1 71:.5 69:.5 66:.5 62:.5 66:.5 69:1 67:.5 71:.5 74:1 79:1 78:.5 76:.5 74:.5 71:.5 67:1.5'
    return {
      seconds: END,
      cues: [
        [0.2, () => sound.tune(RAG, { bpm: 268, voice: 'wood', vol: 0.13 })], ...beat(0.2, 0.448, 14, (i) => { sound.note([43, 50, 43, 50, 48, 55, 43, 50, 45, 52, 50, 57, 43, 50][i], { voice: 'brass', dur: 0.16, vol: 0.045 }) }), ...beat(0.2, 0.09, 70, (i) => sound.note(96 + ((i * 5) % 7), { voice: 'glass', dur: 0.03, vol: 0.022 })),
        ...rows.map((r): Cue => [r.end, () => { sound.note(74 + (r.i % 4) * 3, { voice: 'bell', dur: 0.15, vol: 0.05 }); sound.hiss({ from: 3200, to: 2200, dur: 0.09, vol: 0.09 }) }]), [DONE + 0.05, () => sound.glide(480, 280, { dur: 0.6, vol: 0.05, type: 'triangle' })],
        ...beat(LADY + 0.1, 0.17, 8, (i) => sound.note(67 + (i % 2) * 3, { voice: 'wood', dur: 0.05, vol: 0.1 })), [COIN, () => { sound.note(100, { voice: 'bell', dur: 0.25, vol: 0.09 }); sound.note(48, { voice: 'wood', dur: 0.08, vol: 0.22, delay: 0.16 }) }],
        ...beat(PULL, 0.075, 37, (i) => { sound.note(91 + ((i * 3) % 8), { voice: 'glass', dur: 0.05, vol: 0.045 }); if (i % 3 === 0) sound.hiss({ from: 2800, to: 1900, dur: 0.07, vol: 0.05 }) }), [PULL + 1.1, () => sound.glide(700, 360, { dur: 0.8, vol: 0.06, type: 'triangle' })],
        ...beat(GONE + 0.15, 0.11, 13, (i) => { sound.note(i % 2 ? 88 : 93, { voice: 'bell', dur: 0.05, vol: 0.05 }) }), ...[0.2, 0.65, 1.1].map((d): Cue => [GONE + d, () => sound.note(41, { voice: 'wood', dur: 0.12, vol: 0.2 })]), [BACK - 0.12, () => { sound.note(84, { voice: 'bell', dur: 0.8, vol: 0.1 }); sound.note(79, { voice: 'bell', dur: 0.8, vol: 0.1, delay: 0.18 }) }],
        ...beat(BACK, 0.08, 30, (i) => { sound.note(79 + ((i * 3) % 8), { voice: 'glass', dur: 0.05, vol: 0.05 }); if (i % 4 === 0) sound.note(43, { voice: 'wood', dur: 0.06, vol: 0.12 }) }), [HOME, () => { sound.note(38, { voice: 'wood', dur: 0.2, vol: 0.3 }); sound.hiss({ from: 2500, to: 900, dur: 0.2, vol: 0.12 }) }],
        [SOCKS + 0.25, () => { sound.tune('74:.5 79:.5 83:1.5', { bpm: 230, voice: 'glass', vol: 0.12 }) }], [SOCKS + 1.0, () => { sound.tune('67:.5 71:.5 74:.5 79:2', { bpm: 230, voice: 'brass', vol: 0.06 }); for (const n of [43, 55, 59, 62]) sound.note(n, { voice: 'organ', dur: 1.7, vol: 0.035 }) }],
      ],
      shots: [
        { at: 0, turn: 6, pitch: 24, near: 0.15, target: to(0.9, Y + 0.2, -7.8) }, { at: 1.2, turn: 6, pitch: 28, near: 0.15, target: to(0.2, Y + 0.2, -7.9) }, { at: 3, turn: 3, pitch: 40, near: 0.3, target: to(-2.6, Y, -8.4) }, { at: 5.4, turn: 0, pitch: 58, near: 0.48, target: to(-4.9, Y, -8.5) }, { at: DONE + 0.4, turn: 0, pitch: 60, near: 0.48, target: to(-4.9, Y, -8.5) },
        { at: COIN - 0.35, turn: 8, pitch: 27, near: 0.068, target: to(1.2, Y + 0.25, -7.95) }, { at: PULL + 0.1, turn: 8, pitch: 27, near: 0.068, target: to(1.2, Y + 0.25, -7.95) }, { at: PULL + 1.3, turn: 4, pitch: 40, near: 0.19, target: to(0.9, Y + 0.1, -8.4) }, { at: BACK, turn: 6, pitch: 36, near: 0.17, target: to(1.0, Y + 0.1, -8.3) }, { at: HOME - 0.7, turn: 4, pitch: 40, near: 0.18, target: to(0.8, Y + 0.1, -8.4) },
        { at: SOCKS, turn: 10, pitch: 24, near: 0.062, target: to(0.95, Y + 0.34, -7.95) }, { at: SOCKS + 0.95, turn: 10, pitch: 24, near: 0.062, target: to(0.95, Y + 0.34, -7.95) }, { at: SOCKS + 2, turn: 0, pitch: 59, near: 0.48, target: to(-4.8, Y, -8.5) }, { at: END, turn: 0, pitch: 59, near: 0.49, target: to(-4.8, Y, -8.5) },
      ],
      light: (t) => { const dusk = ramp(t, PULL + 0.6, GONE + 1.2); return { night: 0.62 * dusk, sky: ['#6fa9d8', '#ffdca6'], sun: '#ffcf86', much: 0.75 * hold(t, 0, 0.8, PULL + 0.6, GONE + 1) } },
      play(t) {
        const gone = pace(t, PULL, GONE, 0.25), again = pace(t, BACK, HOME, 0.2), back = t > GONE + 0.3, full = back ? 1 : 0
        for (const r of rows) {
          const d = r === D && t > PULL ? D.all - (IN + 0.35) * (gone - again) : r.all * pace(t, r.go, r.end, 0.16), out = part(d, 0, 0.01)
          for (let k = 0; k < r.count; k++) { const s = d - k * GAP - 0.14, show = s > 0.02 && out > 0; r.at(s, p); r.at(Math.min(r.all, s + 0.09), a); r.at(Math.max(0, s - 0.09), b); a.sub(b); const yaw = Math.atan2(a.x, a.z), jig = Math.abs(d - r.all) > 0.01 ? 0.012 * Math.abs(Math.sin(t * 40 + k)) : 0; p.y = Y + 0.002 + jig; carts.put(r.from + k, p, q.setFromEuler(e.set(0, yaw, 0)), show ? SIZE : 0)
            if (r === D) for (const n of [0, 1]) { const h = 0.09 + 0.11 * dice(k, n + 3), y = 0.09 * SIZE + (n ? 0.085 + 0.1 * dice(k, 3) : 0); b.copy(p); b.y += y; box.put(k * 2 + n, b, q.setFromEuler(e.set(0, yaw + (dice(k, n) - 0.5) * 0.7, 0)), full && show ? size.set(0.1 + 0.05 * dice(k, n + 6), h, 0.1 + 0.05 * dice(k, n + 7)) : 0) } }
          // Whoever pushes is behind the last one, and steps aside when it stands.
          const { o, m, arms: push } = crew[r.i], s = tail(r, d), there = part(t, r.end + 0.05, r.end + 0.4), end = tail(r, r.all); m.rotation.set(0, 0, 0); push.forEach((l) => l.rotation.set(-1.35, 0, 0)); o.visible = s > 0.02 || t > r.end
          if (t < r.end) { r.at(s, p); r.at(s + 0.12, a); o.position.set(p.x, Y + 0.05 * Math.abs(Math.sin(t * 17 + r.i)), p.z); o.rotation.y = Math.atan2(a.x - p.x, a.z - p.z); m.rotation.x = 0.2 }
          else { r.at(end, p); const bar = r.s.long < 0.5, tx = p.x + (r === D ? 1.25 : bar ? -0.05 : r.letter % 2 ? 0.16 : -0.02), tz = r === D ? -7.32 : bar ? LANE + 0.02 : LANE + 0.12 * (r.i % 2); o.position.set(lerp(p.x, tx, there), Y + (there < 1 ? 0.04 * Math.abs(Math.sin(t * 17)) : 0), lerp(p.z, tz, there)); const stare = hold(t, PULL + 0.35 + r.i * 0.03, PULL + 0.6 + r.i * 0.03, END, END + 1); o.rotation.y = lerp(0.2 - 0.4 * dice(r.i), r === D ? -1.3 : 1.75, stare * (r.letter > 2 ? 1 : 0.9)); push.forEach((l, k) => l.rotation.set(lerp(-0.15, -2.75, hold(t, PULL + 0.5 + dice(r.i) * 0.4, PULL + 0.8 + dice(r.i) * 0.4, GONE + 0.2, GONE + 0.5)) - 2.5 * hold(t, r.end + 0.4, r.end + 0.6, DONE + 0.2, DONE + 0.5) * (k ? 1 : 0), 0, (k ? -1 : 1) * 0.3)); o.position.y += 0.1 * hop(t, PULL + 0.45 + dice(r.i) * 0.3, PULL + 0.75 + dice(r.i) * 0.3) }
        }
        carts.send(); box.send();
        // One coin, one trolley.
        const start = [2.68, -8.05] as const; D.at(spot - 0.05, a); const stop = [a.x, a.z] as const; lady.visible = t > LADY && !(t > GONE - 0.35 && t < BACK + 0.12); her.rotation.set(0, 0, 0); D.at(D.all - (D.count - 1) * GAP - 0.14, b)
        const drop = part(t, COIN - 0.3, COIN + 0.05); coin.visible = drop > 0 && drop < 1; coin.position.set(lerp(stop[0] - 0.05, b.x + 0.1, drop), Y + 0.35 + 0.22 * hop(drop, 0, 1), lerp(stop[1] + 0.1, b.z, drop)); coin.rotation.y = t * 18
        if (t < COIN - 0.4) { if (walk(lady, t, start, stop, LADY, COIN - 0.45, () => Y, 15, 0.04)) arms.forEach((l, s) => l.rotation.set(0.5 * Math.sin(t * 15 + s * 3), 0, 0)) }
        else if (t < PULL) { lady.position.set(stop[0], Y, stop[1]); D.at(spot + 0.1, a); lady.rotation.y = Math.atan2(a.x - stop[0], a.z - stop[1]) + 0.5 * hold(t, COIN - 0.35, COIN - 0.25, COIN + 0.1, COIN + 0.2); arms[1].rotation.set(-1.3 - 0.5 * hop(t, COIN - 0.35, COIN), 0, 0); arms[0].rotation.set(-1.3 * ramp(t, COIN + 0.15, COIN + 0.35), 0, 0) }
        else { const d = tail(D, D.all - (IN + 0.35) * (gone - again)) - 0.05, going = gone > 0 && gone < 1, coming = again > 0 && again < 1; D.at(Math.max(0, d), p); D.at(Math.max(0, d) + 0.12, a); if (d < 0) p.x -= d; if (p.x > 2.75) lady.visible = false; lady.position.set(p.x, Y + (going || coming ? 0.05 * Math.abs(Math.sin(t * 17)) : 0), p.z); lady.rotation.y = Math.atan2(a.x - p.x, a.z - p.z) + (going ? Math.PI : 0); if (d < 0.05) lady.rotation.y = -Math.PI / 2 + (going ? Math.PI : 0); arms.forEach((l) => l.rotation.set(going ? 1.0 : -1.35, 0, 0)); her.rotation.x = 0.16; if (t > SOCKS - 0.2) { const k = ramp(t, SOCKS - 0.2, SOCKS + 0.1); lady.rotation.y = lerp(lady.rotation.y, 0.1, k); her.rotation.x = 0.16 * (1 - k); arms[1].rotation.set(lerp(-1.35, -2.75, k), 0, 0.25 * k); arms[0].rotation.set(-1.35 * (1 - k), 0, 0); lady.position.y += 0.06 * Math.abs(Math.sin((t - SOCKS) * 9)) * hold(t, SOCKS + 0.2, SOCKS + 0.3, SOCKS + 1, SOCKS + 1.1) } }
        socks.visible = t > SOCKS - 0.1; socks.position.copy(lady.position).add(V(0.25, 0.74, 0.1)); socks.scale.setScalar(1.15 * Math.max(0.01, pop(part(t, SOCKS - 0.1, SOCKS + 0.2)))); socks.rotation.set(0, 0.1, 0.1 * Math.sin(t * 9))
        // The shop has never had it so good.
        const busy = hold(t, GONE, GONE + 0.1, BACK - 0.3, BACK - 0.1); doors[0].scale.set(1 + 0.05 * busy * Math.sin(t * 34), 1 + 0.07 * busy * Math.sin(t * 27), 1 + 0.05 * busy * Math.sin(t * 31 + 1)); doors[0].rotation.x = 0.03 * busy * Math.sin(t * 23)
      },
    }
  },
})
