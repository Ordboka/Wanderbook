import * as T from 'three'
import { dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { defineFinale, type Cue } from '@/engine/party'
import { V, crowd } from '@/engine/stagecraft'
import { doll, limb } from '../../shared'
import { ground } from '../ground'
import { clear, leap, name, seal, stand, walk } from '../stage'

export const title = 'Somebody is listening'
const CODE: Record<string, string> = { H: '....', A: '.-', L: '.-..', N: '-.', D: '-..', T: '-', C: '-.-.', K: '-.-' }
/** When every dot and dash of a word starts, how long it lasts, and which letter it belongs to. `u` is as long as a dot. */
const key = (word: string, from: number, u: number) => { const out: { at: number; long: number; letter: number; n: number; of: number }[] = []; let t = from; [...word].forEach((c, letter) => { [...CODE[c]].forEach((m, n) => { const d = m === '-' ? 3 : 1; out.push({ at: t, long: d * u, letter, n, of: CODE[c].length }); t += (d + 1) * u }); t += 2 * u }); return out }

export default defineFinale({
  text: 'When newer transmitters came to Grimeton, the old one was kept. Its long waves reach down into the sea, so it could talk to submarines under water, and it did so until the end of the Cold War. What the seals made of it, nobody has asked.',
  source: 'https://grimeton.org/en/history',

  // A warm night. The telegraphist has carried his key down to the water, and sends the name in Morse. Then he listens for an answer, and gets a lot of them.
  show(stage) {
    const { kit, sound, sparks } = stage, { g, w, to, floor } = stand(stage), land = ground(); clear(stage)
    const SEND = key('HALLAND', 1.5, 0.082), FLY = 1.15, SENT = SEND.at(-1)!.at + SEND.at(-1)!.long, DONE = SENT + FLY + 0.2, FIRST = DONE + 1.6, WALK = FIRST + 3.1, UP = WALK + 0.7, TACK = key('TACK', UP + 1.0, 0.075), TURN = TACK[4].at, END = TACK.at(-1)!.at + 2.1
    // ---------- a jetty with a desk, and a line up to the station ----------
    const PX = -3.1, D = 0.14, DZ = 5.62; { for (let i = 0; i < 17; i++) kit.box(g, i % 3 ? '#a98a64' : '#9a7c58', 1.5, 0.03, 0.112, PX, D - 0.03, 4.3 + i * 0.12); for (const x of [-0.68, 0.68]) for (const z of [4.7, 5.5, 6.18]) kit.rod(g, '#5c4a3c', [PX + x, -0.15, z], [PX + x, D + (z > 6 ? 0.16 : 0), z], 0.035) }
    const desk = kit.live(g, PX, D, DZ); kit.box(desk, '#8a5a34', 0.72, 0.03, 0.34, 0, 0.23, 0); for (const s of [-1, 1]) kit.box(desk, '#6f4628', 0.05, 0.23, 0.3, s * 0.31, 0, 0); kit.box(desk, '#3a3438', 0.2, 0.025, 0.12, 0.12, 0.26, 0.05)
    const arm = kit.live(desk, 0.07, 0.31, 0.05); kit.box(arm, '#e0ad3c', 0.18, 0.016, 0.026, 0.04, -0.006, 0); kit.ball(arm, '#20202a', 0.027, 0.13, 0.018, 0, 0.018); kit.box(desk, '#b98a3a', 0.03, 0.05, 0.05, 0.07, 0.27, 0.05)
    const pad = kit.live(desk, -0.14, 0.262, 0.04); kit.box(pad, '#fffdf4', 0.17, 0.012, 0.2); const lines = Array.from({ length: 6 }, (_, i) => { const l = kit.live(pad, -0.065, 0.013, -0.07 + i * 0.028); kit.box(l, '#2f3f6a', 0.13, 0.003, 0.009, 0.065, 0, 0); return l })
    kit.rod(desk, '#4a4f58', [-0.3, 0.26, -0.08], [-0.3, 0.44, -0.08], 0.01); kit.cone(desk, '#2f6b52', 0.075, 0.07, -0.3, 0.42, -0.08, 14); kit.ball(desk, kit.lit('#ffe9a6'), 0.03, -0.3, 0.42, -0.08); kit.halo(desk, '#ffd98a', 1.3, -0.3, 0.42, -0.06, { always: true }); kit.disk(desk, '#e8e2d4', 0.03, 0.05, 0.3, 0.26, -0.06)
    const chair = kit.live(g, PX + 0.05, D, DZ - 0.34); kit.box(chair, '#7a5434', 0.22, 0.025, 0.2, 0, 0.13, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) kit.box(chair, '#6a4629', 0.025, 0.13, 0.025, a * 0.09, 0, b * 0.08)
    const s0 = land.spot('grimeton'), mast = (x: number, y: number, z: number) => V(-5.12 + x, s0.y + y, 0.69 + z), poles = [[-2.55, 4.0], [-2.75, 2.7], [-3.3, 1.5]].map(([x, z]) => { const y = floor(x, z); kit.rod(g, '#6a513c', [x, y - 0.1, z], [x, y + 0.72, z], 0.022); kit.box(g, '#6a513c', 0.2, 0.025, 0.025, x, y + 0.66, z); return V(x, y + 0.7, z) })
    const wire = [V(PX + 0.17, D + 0.3, DZ + 0.03), V(PX + 0.5, D + 0.02, DZ - 0.3), V(PX + 0.62, D + 0.05, 4.5), ...poles, mast(1.18, 0.92, -0.45)]; wire.slice(1).forEach((b, i) => { const a = wire[i], m = a.clone().lerp(b, 0.5); m.y -= i > 1 ? 0.07 : 0; kit.tube(g, '#3a3f48', [a, m, b].map((p) => p.toArray() as [number, number, number]), 0.008) })
    const line = new T.CatmullRomCurve3([...wire, mast(0.2, 0.96, -0.45), mast(-1.2, 1.0, -0.45)], false, 'centripetal')
    const lamps = [-1.22, -0.74, -0.26, 0.22, 0.7, 1.18].map((x) => { const l = kit.live(g); l.position.copy(mast(x, 0.97, -0.45)); kit.ball(l, kit.lit('#ff5a3c'), 0.035); kit.halo(l, '#ff6a40', 0.5, 0, 0, 0, { always: true }); return l })
    // ---------- the telegraphist ----------
    const man = kit.live(g), him = doll(kit, man, '#e9eef2', { hat: '#3f6fa8', trousers: '#4a6488', hair: '#c9c5bd' }), arms = [-1, 1].map((s) => limb(kit, him, '#e9eef2', s)); for (const s of [-1, 1]) { kit.ball(him, '#20202a', 0.034, s * 0.092, 0.435, 0, 0.042); kit.ball(him, '#c9c5bd', 0.024, s * 0.022, 0.392, 0.09, 0.012, 0.014) } kit.tube(him, '#20202a', [[-0.095, 0.45, 0], [-0.07, 0.535, 0], [0, 0.56, 0], [0.07, 0.535, 0], [0.095, 0.45, 0]], 0.011); kit.rod(arms[0], '#f2c230', [-0.02, -0.18, 0], [-0.02, -0.23, 0.05], 0.009)
    // ---------- the name: lights on the water, each letter lit by its own code ----------
    const word = name(stage, [0.75, 7.95], 12.2, () => 0.05), PULSE = SEND.map((m) => ({ ...m, home: V(), lit: m.at + FLY })), dots: { p: T.Vector3; at: number; m: number }[] = []
    ;[...'HALLAND'].forEach((_, letter) => {
      const mine = word.strokes.filter((s) => s.letter === letter), all = mine.reduce((s, k) => s + k.long, 0), parts = PULSE.filter((m) => m.letter === letter), sum = parts.reduce((s, m) => s + m.long, 0); let from = 0
      for (const s of mine) { const n = Math.round(s.long / 0.085); for (let i = 0; i <= n; i++) { const d = (from + (s.long * i) / n) / all, p = s.at(i / n); let q = 0, k = 0; while (k < parts.length - 1 && d > (q + parts[k].long) / sum) q += parts[k++].long; dots.push({ p: word.put(p.x, p.y), at: parts[k].lit + ((d - q / sum) / (parts[k].long / sum)) * parts[k].long, m: PULSE.indexOf(parts[k]) }) } from += s.long }
    })
    PULSE.forEach((m, i) => { const mine = dots.filter((d) => d.m === i); m.home.copy(mine[0].p) })
    // Bright in the middle, and nothing at the edge.
    const shine = new T.CircleGeometry(0.32, 16).rotateX(-Math.PI / 2); shine.setAttribute('color', new T.Float32BufferAttribute(Array.from({ length: shine.attributes.position.count }, (_, i) => (i ? [0, 0, 0] : [1, 1, 1])).flat(), 3))
    const lights = crowd(g, new T.SphereGeometry(0.066, 10, 7), dots.length, new T.MeshBasicMaterial({ color: '#ffd374' })), glow = crowd(g, shine, dots.length, new T.MeshBasicMaterial({ color: '#ff8a2a', vertexColors: true, transparent: true, opacity: 0.2, depthWrite: false, blending: T.AdditiveBlending })), sent = crowd(g, new T.SphereGeometry(1, 12, 8), PULSE.length * 2, new T.MeshBasicMaterial({ color: '#ffd05a' }))
    // ---------- the audience ----------
    const PLACES: [number, number, number][] = [[-1.75, 6.25, 2.5], [-4.6, 6.3, 0.6], [-0.95, 5.95, 2.9], [-5.5, 5.85, 0.3], [-2.45, 6.62, 1.9], [-0.3, 6.45, 2.7], [-3.85, 6.72, 1.0]], herd = PLACES.map(([x, z, yaw], i) => ({ ...seal(kit, g, ['#a3acb8', '#8a929e', '#b8b1a2'][i % 3]), x, z, yaw, at: FIRST + [0, 0.9, 1.25, 1.55, 1.8, 2.0, 2.25][i], size: [1, 1.05, 0.9, 1.1, 0.7, 0.95, 0.9][i] })), star = seal(kit, g, '#aab2bc', '#d3d6d8')
    // Short and long, as he has taught them.
    const BARK = herd.flatMap((h, i) => [[0.2, 1], [0.42, 1], [0.64, 2.4], ...(i ? [[1.25, 2.2], [1.7, 1]] : [[1.05, 1]])].map(([d, long]) => ({ i, at: h.at + d, long: long * 0.12 })))
    const papers = Array.from({ length: 5 }, (_, i) => { const p = kit.live(g); kit.box(p, '#fffdf4', 0.17, 0.006, 0.2); for (let k = 0; k < 4; k++) kit.box(p, '#2f3f6a', 0.12, 0.008, 0.009, 0, 0, -0.06 + k * 0.035); return { p, at: FIRST + 1.25 + i * 0.33 } })
    const q = new T.Quaternion(), none = new T.Quaternion(), p = V(), a = V(), b = V(), wide = V(), X = V(1, 0, 0), EDGE = [PX - 0.5, 6.12] as const, SEAT = [PX + 0.05, DZ - 0.33] as const
    const ark = (long: number, i: number, vol = 0.085) => { sound.glide(330 - i * 22, 210 - i * 14, { dur: long + 0.06, vol, type: 'sawtooth' }); sound.hiss({ from: 700, to: 400, dur: long, vol: vol * 0.7 }) }
    return {
      seconds: END,
      cues: [
        [0.1, () => sound.hiss({ from: 260, to: 420, dur: 1.8, vol: 0.05 })], [0.5, () => sound.glide(70, 210, { dur: 1.5, vol: 0.05, type: 'sawtooth' })],
        ...SEND.map(({ at, long }): Cue => [at, () => { sound.note(76, { voice: 'organ', dur: long, vol: 0.12 }); sound.note(100, { voice: 'wood', dur: 0.03, vol: 0.04 }) }]),
        ...PULSE.map((m, i): Cue => [m.lit, () => { sound.note([48, 52, 55, 60, 52, 57, 60][m.letter] + 12 * (m.n % 2) + 12, { voice: 'glass', dur: 0.5, vol: 0.045 }); sparks.burst(w(m.home.x, 0.05, m.home.z), { n: 5 + (i % 3), colors: ['#ffd98a', '#8fc7e8'], up: 1, speed: 0.4, size: 0.035 }) }]),
        [DONE, () => { for (const n of [48, 55, 60, 64]) sound.note(n, { voice: 'organ', dur: 1.1, vol: 0.03 }) }],
        ...herd.map((h): Cue => [h.at - 0.1, () => { sound.hiss({ from: 900, to: 1900, dur: 0.2, vol: 0.07 }); sparks.burst(w(h.x, 0.04, h.z), { n: 8, colors: ['#bfe4f5', '#ffffff'], up: 0.9, speed: 0.6, size: 0.035 }) }]), ...BARK.map((k): Cue => [k.at, () => ark(k.long, k.i, k.i ? 0.055 : 0.1)]),
        ...papers.map(({ at }): Cue => [at, () => sound.hiss({ from: 2600, to: 1400, dur: 0.12, vol: 0.07 })]), [UP, () => sound.hiss({ from: 1000, to: 2200, dur: 0.3, vol: 0.1 })], [UP + 0.6, () => sound.note(43, { voice: 'wood', dur: 0.2, vol: 0.2 })],
        ...TACK.map(({ at, long }): Cue => [at, () => { sound.note(76, { voice: 'organ', dur: long, vol: 0.13 }); for (const n of [55, 64]) sound.note(n, { voice: 'glass', dur: long, vol: 0.04 }) }]), [TACK.at(-1)!.at + 0.4, () => { for (let i = 0; i < 9; i++) { sound.hiss({ delay: i * 0.13, from: 1500, to: 900, dur: 0.06, vol: 0.12 }) } ark(0.3, 0, 0.09); sound.tune('67:.5 72:.5 76:1.5', { bpm: 200, voice: 'glass', vol: 0.1, delay: 0.3 }) }],
      ],
      shots: [
        { at: 0, turn: -8, pitch: 16, near: 0.055, target: to(PX, 0.38, DZ + 0.1) }, { at: 2.3, turn: -4, pitch: 16, near: 0.052, target: to(PX, 0.38, DZ + 0.1) }, { at: 3.7, turn: 0, pitch: 36, near: 0.32, target: to(-2.6, 0.2, 5) }, { at: 5.4, turn: 0, pitch: 46, near: 0.47, target: to(0.4, 0, 6.6) }, { at: DONE - 0.3, turn: 0, pitch: 50, near: 0.49, target: to(0.75, 0, 6.8) },
        { at: DONE + 0.6, turn: 0, pitch: 50, near: 0.5, target: to(0.75, 0, 6.8) }, { at: DONE + 1.6, turn: 6, pitch: 21, near: 0.075, target: to(PX + 0.35, 0.28, 5.9) }, { at: FIRST + 0.9, turn: 6, pitch: 20, near: 0.07, target: to(PX + 0.35, 0.28, 5.9) }, { at: WALK, turn: 2, pitch: 24, near: 0.1, target: to(PX + 0.2, 0.2, 6.0) }, { at: UP + 0.6, turn: -4, pitch: 18, near: 0.062, target: to(PX - 0.05, 0.36, 5.8) }, { at: TURN + 0.5, turn: -4, pitch: 18, near: 0.062, target: to(PX - 0.05, 0.36, 5.8) },
        { at: TURN + 1.9, turn: 0, pitch: 48, near: 0.48, target: to(0.4, 0, 6.7) }, { at: END, turn: 0, pitch: 48, near: 0.49, target: to(0.4, 0, 6.7) },
      ],
      light: () => ({ night: 1 }),
      play(t) {
        const sending = SEND.find((m) => t >= m.at && t < m.at + m.long), late = TACK.find((m) => t >= m.at && t < m.at + m.long), press = sending || late ? 1 : 0, talks = part(t, TACK[0].at - 0.2, TACK[0].at) * (t < TACK.at(-1)!.at + TACK.at(-1)!.long ? 1 : 0); arm.rotation.z = 0.1 - 0.13 * press
        // Along the wire, from mast to mast, and out over the sea.
        PULSE.forEach((m, i) => { for (const n of [0, 1]) { const k = part(t, m.at + n * 0.02, m.lit), long = m.long > 0.15 ? 2.6 : 1, f = 0.52; if (k > 0 && k < 1) { if (k < f) { line.getPointAt(k / f, p); line.getTangentAt(Math.min(0.999, k / f), a) } else { const u = (k - f) / (1 - f), e = mast(-1.2, 1.0, -0.45); p.lerpVectors(e, m.home, u); p.y += 2.1 * hop(u, 0, 1); a.subVectors(m.home, e).multiplyScalar(1); a.y += 8.4 * (1 - 2 * u) } q.setFromUnitVectors(X, a.normalize()) } sent.put(i * 2 + n, p, q, k > 0 && k < 1 && !n ? wide.set(0.075 * long, 0.075, 0.075) : 0) } }); sent.send()
        lamps.forEach((l, i) => l.scale.setScalar(0.7 + 0.8 * SEND.reduce((v, m) => Math.max(v, hold(t, m.at + FLY * (0.4 + (5 - i) * 0.024), m.at + FLY * (0.4 + (5 - i) * 0.024) + 0.05, m.at + FLY * 0.46 + (5 - i) * 0.03, m.at + FLY * 0.6)), 0)))
        dots.forEach((d, i) => { const k = part(t, d.at, d.at + 0.35), on = k > 0 ? pop(k) + 0.7 * hop(t, d.at, d.at + 0.4) : 0, wink = lerp(1, late ? 1.25 : 0.42, talks), bob = 0.05 + 0.012 * Math.sin(t * 2 + d.p.x * 2 + d.p.z); p.copy(d.p).setY(bob); lights.put(i, p, none, on * wink); lights.tint(i, late ? '#ffffff' : talks ? '#a8743a' : '#ffffff'); p.y = 0.03; glow.put(i, p, none, on * wink * (1 + 0.12 * Math.sin(t * 3 + i))) }); lights.send(); glow.send()
        // He sends, he listens, he writes down what he hears, and takes a closer look.
        const hears = hold(t, SENT + 0.5, SENT + 0.8, FIRST + 0.1, FIRST + 0.25), start = hold(t, FIRST + 0.2, FIRST + 0.3, FIRST + 0.75, FIRST + 0.95), writes = hold(t, FIRST + 0.85, FIRST + 1.05, WALK - 0.2, WALK), hurry = ramp(t, FIRST + 1.2, FIRST + 2.2), away = walk(man, t, SEAT, [PX - 0.52, DZ - 0.33], WALK, WALK + 0.35, () => D) || walk(man, t, [PX - 0.52, DZ - 0.33], EDGE, WALK + 0.35, WALK + 0.9, () => D)
        if (t < WALK) { man.position.set(SEAT[0], D + 0.1 + 0.13 * hop(t, FIRST + 0.2, FIRST + 0.5) + 0.02 * Math.abs(Math.sin(t * 9)) * writes * hurry, SEAT[1]); man.rotation.set(0, -0.35 * hears + 0.65 * hold(t, FIRST + 0.15, FIRST + 0.35, FIRST + 0.8, FIRST + 1) + 0.45 * Math.sin(t * 5) * writes * hurry, 0) } else if (!away && t > WALK + 0.8) man.rotation.y = 0.3 + 0.25 * Math.sin((t - WALK) * 2.2) * (t < TURN ? 1 : 0)
        him.rotation.set(0.12 * writes, 0, 0.13 * hears); const seen = ramp(t, TURN, TURN + 0.18); if (seen > 0) { man.rotation.y = lerp(man.rotation.y, 2.55, seen); man.position.y = D + 0.16 * hop(t, TURN + 0.15, TURN + 0.42) }
        const look = hold(t, WALK + 0.85, WALK + 1.1, TURN, TURN + 0.15); arms[1].rotation.set(lerp(lerp(-1.35 + 0.16 * press * (t < WALK ? 1 : 0), -2.7, Math.max(hears, start)), -0.2, ramp(t, WALK, WALK + 0.2) * (1 - look)) - 1.1 * look, 0, -0.5 * hears - 0.5 * look); arms[0].rotation.set(lerp(-0.9, -1.35, writes) - 0.2 * start * 6 + 0.1 * Math.sin(t * (28 + 14 * hurry)) * writes, 0, 0.18 * Math.sin(t * 31) * writes + 0.5 * seen); if (seen) arms[1].rotation.set(-0.4, 0, 0.5)
        lines.forEach((l, i) => { const k = ((t - FIRST - 0.95) * (1 + 1.4 * hurry) * 1.5) % 6.5; l.scale.x = Math.max(0.01, t < FIRST + 0.95 ? 0.01 : t > WALK ? 1 : part(k, i, i + 0.9)) })
        papers.forEach(({ p: o, at }, i) => { const k = part(t, at, at + 1.1), x = PX - 0.14 + (i % 2 ? 1 : -1) * (0.55 + 0.35 * dice(i, 2)), z = DZ + 0.15 + 0.55 * dice(i, 3); o.visible = k > 0; o.position.set(lerp(PX - 0.14, x, k), Math.abs(x - PX) > 0.72 ? lerp(D + 0.28, 0.03, k) + 0.45 * hop(k, 0, 1) : lerp(D + 0.28, D + 0.008 + i * 0.004, k) + 0.45 * hop(k, 0, 1), lerp(DZ, z, k)); o.rotation.set(2.5 * Math.sin(k * 7) * (1 - k), i * 1.3 * k, 1.4 * Math.sin(k * 9 + i) * (1 - k)) })
        herd.forEach((h, i) => { const k = pop(part(t, h.at - 0.15, h.at + 0.2)), bark = BARK.reduce((v, m) => (m.i === i ? Math.max(v, hold(t, m.at, m.at + 0.04, m.at + m.long, m.at + m.long + 0.06)) : v), 0), claps = ramp(t, TACK.at(-1)!.at + 0.4, TACK.at(-1)!.at + 0.5), up = lerp(-0.62, -0.2 + 0.07 * claps, k); h.g.visible = t > h.at - 0.2; h.g.scale.setScalar(h.size); h.g.position.set(h.x, (up + 0.05 * bark + 0.012 * Math.sin(t * 2.2 + i)) * h.size, h.z); const to = t > UP ? Math.atan2(-(SEAT[1] - h.z), SEAT[0] - h.x) : h.yaw; h.g.rotation.set(0, lerp(h.yaw, to, ramp(t, UP, UP + 0.4)), 1.0 + 0.1 * bark, 'YXZ'); h.head.rotation.z = -0.75 + 0.35 * bark; h.jaw.rotation.z = -0.55 * bark; h.flap.forEach((f, s) => { f.rotation.set((s ? -1 : 1) * (0.6 + 0.8 * Math.abs(Math.sin(t * 12 + i))) * claps, 0, 0) }) })
        // While he looks out to sea, somebody takes his chair.
        const j = part(t, UP, UP + 0.6); star.g.visible = t > UP - 0.05; leap(star.g, j, a.set(PX + 1.25, -0.4, DZ + 0.1), b.set(SEAT[0], D + 0.13, SEAT[1] - 0.05), 0.62); star.g.rotation.set(0, lerp(-Math.PI, -Math.PI / 2, ramp(j, 0.3, 1)), lerp(1.2, 0.95, j) + 0.03 * press, 'YXZ'); star.head.rotation.set(0.35 * hold(t, TURN + 0.1, TURN + 0.3, TURN + 1, TURN + 1.3), 0, -0.85 - 0.08 * press); star.jaw.rotation.z = -0.4 * press; star.flap[1].rotation.set(0, 0, (0.9 + 0.35 * press) * ramp(j, 0.9, 1)); star.flap[1].scale.y = 1 + 0.9 * ramp(j, 0.8, 1); star.g.scale.setScalar(0.95)
      },
    }
  },
})
