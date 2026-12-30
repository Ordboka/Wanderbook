import * as T from 'three'
import { TAU, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { dots } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, beat, chord, crowd, mould } from '@/engine/stagecraft'
import { folk, hush, name, site } from '../stage'

export const title = 'Two slices are missing'
const SKIN = '#3f8438', R = 0.118, THICK = 0.036, CAKE = 0.3, LANE = -0.74

export default defineFinale({
  text: 'The first to grow the Västerås cucumber in the town was a German gardener called Bernhard Johan Bohnsack, in the 1700s. It was sold all over Sweden, and some of it went abroad. The one on the cake is a good deal longer than most.',
  source: 'https://sv.wikipedia.org/wiki/V%C3%A4ster%C3%A5s',

  // A cucumber as long as a cake goes through a slicer, and the slices roll into place. Two of them roll on, on to the eyes of somebody who is having a rest. He would rather keep them.
  show(stage) {
    const { kit, sound, sparks } = stage; hush(stage)
    const GO = 1.5, OVER = 10.6, MISS = 11.6, LIFT = 13.1, BACK = 14, TOSS = 15.1, END = 18.6, at = site(stage, [-13.1, 2.5], -90, 0.85), { g } = at, word = name(stage, 11, [0.25, 0.06])

    // ---------- a table with a cloth, and on it a sandwich cake ----------
    kit.box(g, '#f3f6fa', 13, 0.05, 3.9, 0, -0.05, 0); kit.box(g, '#dfe7f0', 12.9, 0.95, 3.8, 0, -1, 0); for (let i = 0; i < 26; i++) kit.box(g, i % 2 ? '#3f78b5' : '#f3f6fa', 0.5, 0.2, 0.03, -6.25 + i * 0.5, -0.24, 1.94); for (let i = 0; i < 8; i++) kit.box(g, i % 2 ? '#3f78b5' : '#f3f6fa', 0.03, 0.2, 0.49, -6.49, -0.24, -1.7 + i * 0.49)
    for (let i = 0; i < 25; i++) kit.box(g, '#a9c6e6', 0.05, 0.002, 3.9, -6 + i * 0.5, 0, 0); for (let i = 0; i < 7; i++) kit.box(g, '#a9c6e6', 13, 0.002, 0.05, 0, 0.001, -1.7 + i * 0.55)
    const slab = (c: string, y: number, h: number, out = 0) => kit.box(g, c, 11.9 + out, h, 1.86 + out, 0.25, y, 0.03); kit.box(g, '#c99a62', 12.15, 0.03, 2.1, 0.25, 0, 0.03); slab('#efd29a', 0.03, 0.07); slab('#f7a9a0', 0.1, 0.03, 0.03); slab('#efd29a', 0.13, 0.06); slab('#8fc05a', 0.19, 0.025, 0.03); slab('#efd29a', 0.21, 0.05); slab('#fffdf6', 0.25, CAKE - 0.25, 0.05)
    for (let i = 0; i < 60; i++) for (const s of [-1, 1]) kit.ball(g, '#fffdf6', 0.05, -5.65 + i * 0.2, CAKE, 0.03 + s * 0.92, 0.045); for (const x of [-5.72, 6.2]) for (let i = 0; i < 9; i++) kit.ball(g, '#fffdf6', 0.05, x, CAKE, -0.75 + i * 0.2, 0.045)
    for (const [x, z] of [[-5.45, 0.62], [-5.45, -0.5], [5.95, 0.62], [5.95, -0.5]]) { const p = kit.group(g, x, CAKE, z); for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU, q = kit.ring(p, '#ff9d78', 0.045, 0.02, Math.cos(a) * 0.09, 0.03, Math.sin(a) * 0.09); q.rotation.set(Math.PI / 2, 0, a) } kit.ball(p, '#5f9d3a', 0.04, 0, 0.05, 0, 0.07) }

    // ---------- the slicer, and a cucumber as long as the cake ----------
    const Y = 0.72, Z = -1.42, KNIFE = -5.35, LONG = 10.9
    for (const x of [-4.9, -2.6, 0.2, 3, 5.4]) { kit.box(g, '#b98a58', 0.08, Y - 0.19, 0.36, x, 0, Z); kit.box(g, '#a67a4c', 0.1, 0.05, 0.46, x, Y - 0.22, Z) }
    for (const z of [-0.36, 0.36]) kit.box(g, '#8d969c', 0.1, Y + 0.05, 0.05, KNIFE - 0.1, 0, Z + z); const blade = kit.live(g, KNIFE, Y, Z); kit.ring(blade, '#8d969c', 0.35, 0.022).rotation.y = Math.PI / 2; for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU; const b = kit.box(blade, '#e6ecef', 0.012, 0.34, 0.09, 0, 0, 0); b.rotation.x = a } const crank = kit.live(g, KNIFE - 0.18, Y, Z); kit.rod(crank, '#59626c', [0.2, 0, 0], [0, 0, 0], 0.02); kit.rod(crank, '#59626c', [0, 0, 0], [0, 0.17, 0], 0.018); kit.rod(crank, '#b0503c', [0, 0.17, 0], [-0.14, 0.17, 0], 0.024)
    const cuke = kit.live(g, KNIFE, Y, Z), body = kit.disk(cuke, SKIN, 0.17, 1, 0, 0, 0, 0.17, 20); body.rotation.z = -Math.PI / 2; body.userData.keep = true; const tail = kit.live(cuke); kit.ball(tail, SKIN, 0.17, 0, 0, 0, 0.17, 0.17); kit.rod(tail, '#7a9a4a', [0.15, 0, 0], [0.27, 0.05, 0], 0.024); const cut = kit.disk(cuke, '#d3eba4', 0.155, 0.02, 0, 0, 0, 0.155, 20); cut.rotation.z = Math.PI / 2
    const warts = crowd(cuke, mould((o) => kit.ball(o, '#6db554', 0.02)), 210)

    // ---------- the slices ----------
    const all = word.strokes.flatMap((s, k) => (s.long < 0.1 ? [] : dots([s], 0.198).map((d) => ({ p: word.lay(d.x, d.y, CAKE), letter: s.letter, k }))))
    all.sort((a, b) => a.letter - b.letter || b.p.z - a.p.z || a.p.x - b.p.x); const eyesAt = all.findIndex((a) => a.letter === 2), slices = all.map((a) => ({ ...a, lost: -1 })); slices.splice(eyesAt, 0, ...[0, 1].map((i) => ({ p: V(), letter: 1, k: 0, lost: i })))
    const N = slices.length, SPEED = 5.2, start = (i: number) => GO + 0.25 + (i / N) * (OVER - GO - 2.4), disc = crowd(g, mould((o) => { kit.disk(o, SKIN, R, THICK, 0, -THICK / 2, 0, R, 18); kit.disk(o, '#9ccf58', R * 0.87, THICK + 0.006, 0, -THICK / 2 - 0.003, 0, R * 0.87, 18); kit.disk(o, '#c9e88f', R * 0.6, THICK + 0.01, 0, -THICK / 2 - 0.005, 0, R * 0.6, 14); for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; kit.ball(o, '#f3f7cf', 0.013, Math.cos(a) * R * 0.42, 0, Math.sin(a) * R * 0.42, THICK * 0.65, 0.008) } }), N); disc.mesh.castShadow = true

    // ---------- the people ----------
    const cook = folk(kit, g, '#c8553c', { hair: '#dcd8d0', skirt: '#33415e' }, 1.35); kit.box(cook.g, '#ffffff', 0.13, 0.2, 0.02, 0, 0.08, 0.108); kit.ball(cook.g, '#dcd8d0', 0.05, 0, 0.54, -0.03); cook.g.position.set(KNIFE - 0.36, 0, Z - 0.3)
    const lad = folk(kit, g, '#3f78b5', { hair: '#c9983f', trousers: '#5b5148' }, 1.3), girl = folk(kit, g, '#f2c230', { hair: '#8a4a2a', skirt: '#3f7a78' }, 1.1); for (const s of [-1, 1]) kit.ball(girl.g, '#8a4a2a', 0.035, s * 0.1, 0.4, -0.02, 0.07)
    const CHAIR = V(-3.95, 0, 1.45), chair = kit.group(g, CHAIR.x, 0, CHAIR.z), TILT = -0.98; for (const s of [-1, 1]) { kit.rod(chair, '#a67a4c', [s * 0.21, 0.02, 0.42], [s * 0.21, 0.52, -0.42], 0.018); kit.rod(chair, '#a67a4c', [s * 0.21, 0.0, -0.3], [s * 0.21, 0.3, -0.05], 0.018); kit.rod(chair, '#a67a4c', [s * 0.21, 0.24, 0.06], [s * 0.21, 0, 0.12], 0.018) } for (let i = 0; i < 6; i++) { const b = kit.box(chair, i % 2 ? '#e2574a' : '#ffffff', 0.07, 0.012, 0.98, -0.175 + i * 0.07, 0.27, 0); b.rotation.x = 0.537 }
    const man = folk(kit, g, '#7fb3a0', { hair: '#b9b2a8', trousers: '#d9b27c' }, 1.35); man.g.position.set(CHAIR.x, 0.06, CHAIR.z + 0.31); man.g.rotation.x = TILT; man.arms.forEach((a, i) => a.rotation.set(-0.35, 0, i ? -0.55 : 0.55)); kit.ball(man.g, '#f0c09a', 0.022, 0, 0.42, 0.094); kit.ball(man.g, '#b9b2a8', 0.03, 0, 0.395, 0.083, 0.012)
    const lids = [-1, 1].map((s) => { const l = kit.live(man.g, s * 0.034, 0.436, 0.083); kit.ball(l, '#f0c09a', 0.019); return l }), eye = (s: number, out: T.Vector3) => { man.g.updateMatrix(); return out.set(s * 0.042, 0.437, 0.106).applyMatrix4(man.g.matrix) }
    const reds = [0, 1].map(() => { const e = kit.live(g); kit.ball(e, '#e23b2a', 0.12, 0, 0.055, 0, 0.09, 0.12); for (let i = 0; i < 5; i++) { const w = i * 1.257; kit.rod(e, '#3f7a2f', [0, 0.143, 0], [Math.sin(w) * 0.065, 0.132, Math.cos(w) * 0.065], 0.011) } return e }), dotAt = word.strokes.filter((s) => s.long < 0.1).map((s) => word.lay(s.at(0.5).x, s.at(0.5).y, CAKE))
    kit.box(g, '#c99a62', 0.5, 0.03, 0.32, -2.55, 0, 1.45)

    const p = V(), e = new T.Euler(), q = new T.Quaternion(), flat = new T.Quaternion(), a = V(), feed = (t: number) => part(t, GO + 0.2, OVER - 2.1), spun = (t: number) => { const k = Math.max(0, Math.min(t, OVER - 1.9) - 0.3); return 13 * k - 5 * Math.min(k, 1) * (1 - Math.min(k, 1) / 2) }
    /** Rolls along the back of the cake, turns towards us, and falls over. */
    const roll = (i: number, t: number) => {
      const s = slices[i], lost = s.lost >= 0, x = lost ? CHAIR.x - 0.12 + s.lost * 0.24 : s.p.x, z = lost ? 1.0 : s.p.z, from = start(i), u = (t - from) * SPEED, FALL = 0.42, x0 = KNIFE + 0.12, bend = 0.3, first = x - x0 - bend, second = Math.max(0.05, z - LANE - bend), arc = (bend * Math.PI) / 2, total = first + arc + second, end = from + total / SPEED
      if (t < from) return 0
      let dir = 0, y = CAKE + R; if (u < first) { p.set(x0 + u, 0, LANE); const d = part(t, from, from + FALL * 0.5); p.z = lerp(Z, LANE, d); y = lerp(Y, y, d * d) } else if (u < first + arc) { const w = (u - first) / bend; p.set(x0 + first + bend * Math.sin(w), 0, LANE + bend * (1 - Math.cos(w))); dir = w } else { p.set(x, 0, Math.min(z, LANE + bend + (u - first - arc))); dir = Math.PI / 2 }
      const over = lost ? 0 : ramp(t, end, end + 0.28); if (!lost) y = lerp(y, CAKE + THICK / 2 + 0.004, over); e.set(Math.PI / 2 - (Math.PI / 2) * over, -dir, 0, 'YXZ'); q.setFromEuler(e); q.multiply(flat.setFromAxisAngle(a.set(0, 1, 0), Math.min(u, total) / R)); p.y = y
      if (lost && t > end) { const k = part(t, end, end + 0.55), stay = p.clone(); eye(s.lost ? 1 : -1, a); p.lerpVectors(stay, a, k); p.y += 0.42 * hop(k, 0, 1); q.slerp(flat.setFromEuler(e.set(Math.PI / 2 + TILT, 0, 0)), ramp(k, 0.3, 1)); const snore = 0.02 * Math.max(0, Math.sin(t * 2.2)) * +(k >= 1); p.y += snore; p.z += snore * 0.6
        if (s.lost === 1) { const up = hold(t, LIFT, LIFT + 0.3, BACK, BACK + 0.25); p.y += 0.16 * up; p.x += 0.13 * up; q.multiply(flat.setFromAxisAngle(a.set(0, 0, 1), -0.7 * up)) } return lerp(1, 0.52, k) }
      return 1
    }
    const lost = slices.findIndex((s) => s.lost === 0), PLOP = start(lost) + 1.35, TUNE = ['72:.5 76:.5 79:.5 76:.5 77:.5 76:.5 74:1', '74:.5 77:.5 81:.5 77:.5 79:.5 77:.5 76:1', '76:.5 79:.5 84:.5 79:.5 81:.5 79:.5 77:1', '79:.5 77:.5 74:.5 71:.5 72:1 72:1'], BAR = 4 * 60 / 214
    return {
      seconds: END,
      cues: [
        ...beat(0.5, 0.25, 4, () => sound.note(50, { voice: 'wood', dur: 0.08, vol: 0.1 })), ...beat(GO + 0.2, 0.12, Math.round((OVER - 2.3 - GO) / 0.12), (i) => { sound.hiss({ from: 3600, to: 1800, dur: 0.05, vol: 0.08 }); sound.note(i % 2 ? 91 : 88, { voice: 'wood', dur: 0.02, vol: 0.035 }) }),
        ...[0, 1, 2, 3, 0, 1, 2, 3].map((k, i): Cue => [GO + 0.3 + i * BAR, () => { sound.tune(TUNE[k], { bpm: 214, voice: 'glass', vol: 0.075 }); const b = [48, 55, 48, 43][k]; sound.tune(`${b}:1 ${b + 16}:1 ${b + 7}:1 ${b + 16}:1`, { bpm: 214, voice: 'wood', vol: 0.12 }) }]), ...[0, 0.05].map((d, i): Cue => [PLOP + d, () => sound.note(66 + i * 5, { voice: 'wood', dur: 0.1, vol: 0.18 })]), [PLOP + 0.35, () => sound.glide(95, 65, { dur: 0.9, vol: 0.09, type: 'sawtooth' })],
        [OVER + 0.2, () => sound.tune('72:.5 76:.5 79:.5 84:1', { bpm: 280, voice: 'brass', vol: 0.06 })], [MISS - 0.1, () => sound.tune('68:.6 67:1', { bpm: 220, voice: 'brass', vol: 0.05 })], [LIFT - 0.75, () => sound.glide(95, 65, { dur: 0.8, vol: 0.12, type: 'sawtooth' })], [LIFT + 0.05, () => sound.glide(500, 900, { dur: 0.25, vol: 0.05 })], [LIFT + 0.4, () => sound.note(40, { voice: 'brass', dur: 0.4, vol: 0.09 })], [BACK, () => sound.glide(900, 500, { dur: 0.22, vol: 0.05 })],
        [TOSS, () => sound.glide(300, 800, { dur: 0.4, vol: 0.05 })], ...[0, 1].map((i): Cue => [TOSS + 0.65 + i * 0.18, () => { sound.note(76 + i * 8, { voice: 'glass', dur: 0.8, vol: 0.14 }); sound.note(52, { voice: 'wood', dur: 0.1, vol: 0.2 }); sparks.burst(at.out(dotAt[i].x, CAKE + 0.06, dotAt[i].z), { n: 9, colors: ['#ffffff', '#ff8f7a'], up: 1, speed: 0.6, size: 0.03 }) }]), [TOSS + 1.15, () => sound.tune('79:.5 77:.5 76:.5 74:.5 72:.5 79:.5 84:1.5', { bpm: 250, voice: 'brass', vol: 0.07 })], chord(sound, TOSS + 2, [48, 55, 60, 64, 67, 72], { dur: 1.4 }), [END - 1.1, () => sound.glide(95, 62, { dur: 0.9, vol: 0.1, type: 'sawtooth' })],
      ],
      shots: [
        { at: 0, turn: at.turn - 16, pitch: 18, near: 0.075, target: at.aim(KNIFE + 0.35, 0.65, -1.1) }, { at: 1.9, turn: at.turn - 12, pitch: 22, near: 0.085, target: at.aim(KNIFE + 0.7, 0.6, -0.9) }, { at: 3, turn: at.turn - 4, pitch: 38, near: 0.095, target: at.aim(-4.1, 0.35, 0.35) }, { at: PLOP + 0.5, turn: at.turn - 3, pitch: 38, near: 0.095, target: at.aim(-4, 0.3, 0.5) }, { at: PLOP + 2.3, turn: at.turn + 3, pitch: 40, near: 0.2, target: at.aim(-1.4, 0.2, 0) }, { at: OVER - 1.6, turn: at.turn, pitch: 48, near: 0.3, target: at.aim(0.1, 0.1, 0) }, { at: MISS - 0.2, turn: at.turn, pitch: 50, near: 0.31, target: at.aim(0.1, 0.1, 0) },
        { at: LIFT - 0.4, turn: at.turn - 7, pitch: 42, near: 0.05, target: at.aim(CHAIR.x + 0.2, 0.42, CHAIR.z - 0.2) }, { at: BACK + 0.35, turn: at.turn - 7, pitch: 42, near: 0.05, target: at.aim(CHAIR.x + 0.2, 0.42, CHAIR.z - 0.2) }, { at: TOSS + 0.3, turn: at.turn - 3, pitch: 42, near: 0.1, target: at.aim(-3.7, 0.4, 0.5) }, { at: TOSS + 1.9, turn: at.turn, pitch: 50, near: 0.3, target: at.aim(0.1, 0.1, 0) }, { at: END, turn: at.turn, pitch: 48, near: 0.325, target: at.aim(0.2, 0.1, 0) },
      ],
      light: (t) => ({ night: 0, sky: ['#6fb4ea', '#e6f3ea'], sun: '#fffbe8', much: 0.9 * hold(t, 0, 0.8, END - 0.7, END) }),
      play(t) {
        const left = LONG * (1 - feed(t)), w = spun(t); blade.rotation.x = w; crank.rotation.x = w; body.scale.set(1, Math.max(0.01, left), 1); cuke.visible = left > 0.05; tail.position.x = left
        for (let i = 0; i < warts.n; i++) { const x = (i / warts.n) * LONG - (LONG - left), v = i * 2.4; warts.put(i, a.set(x, Math.cos(v) * 0.165, Math.sin(v) * 0.165), q.identity(), x > 0.05 ? 0.7 + 0.6 * dice(i) : 0) } warts.send()
        slices.forEach((_, i) => { const k = roll(i, t); disc.put(i, p, q, k) }); disc.send()
        // She turns, and he pushes, all the way.
        const joy = hold(t, TOSS + 0.9, TOSS + 1.1, END - 0.2, END), busy = 1 - ramp(t, OVER - 2, OVER - 1.6); cook.g.rotation.y = 0.5; cook.arms[1].rotation.set(-1.75 - 0.42 * Math.cos(w) * busy - 0.9 * joy, 0, 0.1); cook.arms[0].rotation.set(-0.4 - 2 * joy, 0, 0); cook.g.position.y = 0.03 * Math.abs(Math.sin(w / 2)) * busy + 0.09 * joy * Math.abs(Math.sin(t * 8))
        const walk = left * 3.2 * +(left > 0.05), after = ramp(t, OVER - 2, OVER - 1.2); lad.g.position.set(KNIFE + Math.max(left, 0.6) + 0.42, 0.03 * Math.abs(Math.sin(walk)) + 0.09 * joy * Math.abs(Math.sin(t * 8 + 1)), Z); lad.g.rotation.set(0.2 * (1 - after), lerp(-Math.PI / 2, 0.15, after), 0); lad.arms.forEach((o) => (o.rotation.x = lerp(-1.5, -0.2, after) - 2.4 * joy))
        // Somebody counts, looks for the two that are missing, and finds them. It is a pity to wake him.
        const come = ramp(t, MISS - 1.5, LIFT - 0.5), up = hold(t, LIFT - 0.15, LIFT + 0.25, BACK + 0.05, BACK + 0.35), fetch = hold(t, BACK + 0.3, BACK + 0.6, TOSS, TOSS + 0.2), aside = ramp(t, BACK + 0.25, TOSS - 0.1), startle = hold(t, LIFT + 0.35, LIFT + 0.45, BACK, BACK + 0.3)
        girl.g.position.set(lerp(lerp(3.4, CHAIR.x + 0.44, come), -2.95, aside), 0.03 * Math.abs(Math.sin(t * 11)) * (hold(come, 0, 0.05, 0.95, 1) + hold(aside, 0, 0.05, 0.95, 1)) + 0.09 * joy * Math.abs(Math.sin(t * 8 + 2)), lerp(1.5, 1.3, come) - 0.05 * startle); girl.g.rotation.y = lerp(lerp(-1.5, -1.75, come), lerp(-2.6, 0.1, ramp(t, TOSS + 0.7, TOSS + 1)), aside)
        girl.arms[0].rotation.set(-1.15 * up - 0.1 - 2.4 * joy - 1.3 * fetch - 1.2 * hold(t, TOSS - 0.05, TOSS + 0.1, TOSS + 0.3, TOSS + 0.6), 0, 0); girl.arms[1].rotation.set(-0.7 * up - 0.1 - 2.4 * joy - 1.3 * fetch - 1.2 * hold(t, TOSS - 0.05, TOSS + 0.1, TOSS + 0.3, TOSS + 0.6), 0, 0)
        lids.forEach((l, i) => l.scale.setScalar(i === 1 ? Math.max(0.01, 1 - hold(t, LIFT + 0.3, LIFT + 0.36, BACK + 0.1, BACK + 0.2)) : 1)); man.arms[0].rotation.x = -0.35 - 0.12 * startle
        const face = girl.g.rotation.y; reds.forEach((o, i) => { const from = TOSS + 0.05 + i * 0.18, k = part(t, from, from + 0.6), d = dotAt[i]; a.set(-2.65 + i * 0.22, 0.03, 1.45); if (t > BACK + 0.5) a.lerp(p.set(girl.g.position.x + 0.26 * Math.sin(face) - (i ? 0.12 : -0.12) * Math.cos(face), 0.3, girl.g.position.z + 0.26 * Math.cos(face) + (i ? 0.12 : -0.12) * Math.sin(face)), ramp(t, BACK + 0.5, TOSS - 0.2)); o.position.lerpVectors(a, d, k); o.position.y += 0.7 * hop(k, 0, 1); o.rotation.x = -TAU * k; o.scale.setScalar(k >= 1 ? 0.9 + 0.1 * pop(part(t, from + 0.6, from + 0.9)) : 0.9) })
      },
    }
  },
})
