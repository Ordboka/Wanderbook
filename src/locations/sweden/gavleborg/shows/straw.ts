import * as T from 'three'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { SUNRISE, defineFinale, type Cue } from '@/engine/party'
import { V, away, chord, ground, mould } from '@/engine/stagecraft'
import type { Stroke } from '@/engine/letters'
import { NAME, hand, hush, step, yard } from '../stage'
import { RED, STRAW, goat } from '../models'

export const title = 'The goat eats a letter'
const TONES = ['#dfc27c', '#ecd596', '#cfac62', '#d9b96f'], R = 0.085

export default defineFinale({
  text: 'The Gävle Goat takes a lorry full of straw, 12,000 knots tied by hand and a thousand hours of work, every year. Nobody has worked out what it would take to feed it.',
  source: 'https://visitgavle.se/en/about-gavle-goat',

  // The name is tied out of straw and pushed upright, letter by letter. Then somebody comes who is made of straw as well, and hungry. What went in has to come out again.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage, TOP = 1.02, AT: [number, number] = [-7.5, 5.3], WIDE = 11.6
    hush(stage); yard(stage, { at: [-7.3, 5.6], wide: 16.6, deep: 7.4, top: TOP })
    // The one on the square has gone for a walk.
    const square = stage.target('goat').children.find((o) => Math.abs(o.position.x + 0.04) < 1e-3 && o.userData.live); if (square) away(root, square)
    const UP = 2.4, GAP = 0.36, COME = 6.6, EAT = 8.3, FULL = 11.2, PUSH = 12.3, OUT = 13.5, DONE = 14.5, END = 18.2
    const sheet = ground(stage, NAME, { at: [AT[0], TOP, AT[1]], wide: WIDE, lean: 0 }), S = sheet.size, last = NAME.length - 1

    // ---------- letters of straw ----------
    /** A sheaf along a line: a core, single straws around it, and red ribbon. */
    const sheaf = (g: T.Object3D, pts: T.Vector3[], seed: number, ties = true) => {
      const curve = new T.CatmullRomCurve3(pts, false, 'centripetal'), long = curve.getLength(), n = Math.max(3, Math.ceil(long / 0.07)); kit.tube(g, STRAW, curve.getSpacedPoints(n).map((p) => p.toArray()), R)
      for (let i = 0; i < 11; i++) { const a = (i / 11) * TAU, from = -0.02 - 0.03 * dice(i, seed), line = Array.from({ length: n + 1 }, (_, k) => { const u = k / n, p = curve.getPointAt(u), w = curve.getTangentAt(u), side = V(-w.y, w.x, 0), tw = a + 0.5 * u; p.addScaledVector(side, Math.cos(tw) * R).setZ(p.z + Math.sin(tw) * R); if (!k) p.addScaledVector(w, from); if (k === n) p.addScaledVector(w, 0.02 + 0.03 * dice(i, seed + 3)); return p.toArray() }); kit.tube(g, TONES[i % 4], line as [number, number, number][], 0.017) }
      if (ties) { const m = Math.max(1, Math.round(long / 0.34)); for (let i = 0; i < m; i++) { const u = (i + 0.5) / m, r = kit.ring(g, RED, R * 1.13, 0.014); r.position.copy(curve.getPointAt(u)); r.quaternion.setFromUnitVectors(V(0, 0, 1), curve.getTangentAt(u)); r.scale.z = 2 } }
    }
    /** The straight and the round parts of a stroke, one sheaf each: straw does not go round a corner. */
    const pieces = (s: Stroke) => { const n = Math.max(2, Math.ceil(s.long / 0.03)), out: T.Vector3[][] = [[]]; for (let k = 0; k <= n; k++) { const p = s.at(k / n); out.at(-1)!.push(V(p.x, p.y, 0)); if (k > 0 && k < n && s.way((k - 0.6) / n).dot(s.way((k + 0.6) / n)) < 0.92) out.push([V(p.x, p.y, 0)]) } return out.filter((l) => l.length > 1 && l[0].distanceTo(l.at(-1)!) + l.length * 0.01 > 0.05).map((l) => (l.length < 5 ? l : l.filter((_, i) => i % 3 === 0 || i === l.length - 1))) }
    const straw = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), poles: number[] = []
    const letters = [...NAME].map((_, i) => {
      const own = sheet.strokes.filter((s) => s.letter === i), xs = own.flatMap((s) => [0, 0.25, 0.5, 0.75, 1].map((k) => s.at(k).x)), mid = (Math.min(...xs) + Math.max(...xs)) / 2; poles.push(mid)
      const g = kit.live(root, AT[0], TOP + 0.02, AT[1]); g.scale.setScalar(S)
      if (i < last) { const m = new T.Mesh(mould((q) => { q.position.y = 0.5 + R; own.forEach((s, k) => pieces(s).forEach((l, j) => sheaf(q, l, i * 9 + k * 3 + j))) ; if (i === 1) for (const x of [-0.18, 0.18]) kit.rod(q, '#8a6a4c', [mid + x, 0.42, 0], [mid + x, 0.68, 0], 0.012) }), straw); m.castShadow = true; m.userData.keep = true; g.add(m) }
      return g
    })
    // The last one in mouthfuls, from the tongue of the G and all the way round.
    const G = sheet.strokes.filter((s) => s.letter === last)[0], BITES = 15, bites = Array.from({ length: BITES }, (_, i) => { const a = 1 - (i + 1) / BITES, b = 1 - i / BITES, list = Array.from({ length: 5 }, (_, k) => { const p = G.at(lerp(a, b, k / 4)); return V(p.x, p.y, 0) }), c = list[2].clone(), g = kit.live(letters[last], c.x, c.y + 0.5 + R, 0), m = new T.Mesh(mould((q) => sheaf(q, list.map((p) => p.clone().sub(c)), i, true)), straw); m.castShadow = true; m.userData.keep = true; g.add(m); return { g, home: g.position.clone() } })
    const bite = (i: number) => EAT + (i + 0.6) * ((FULL - EAT) / BITES), world = (i: number) => bites[i].home.clone().multiplyScalar(S).add(letters[last].position)

    // ---------- the guest ----------
    const guest = kit.live(root), beast = kit.live(guest), body = goat(kit, beast), belly = kit.live(beast, -0.03, 0.66, 0); body.scale.setScalar(0.86); body.position.set(0, 0, 0)
    { const line = (a: number, r: number): [number, number, number][] => Array.from({ length: 9 }, (_, k) => { const u = k / 8, q = Math.sin(u * Math.PI) ** 0.6 * r; return [lerp(-0.36, 0.36, u), Math.cos(a) * q, Math.sin(a) * q] }); kit.ball(belly, STRAW, 0.33, 0, 0, 0, 0.2, 0.2); for (let i = 0; i < 26; i++) kit.tube(belly, TONES[i % 4], line((i / 26) * TAU, 0.2), 0.019); for (const x of [-0.2, 0, 0.2]) { const r = kit.ring(belly, RED, 0.2 * Math.sin(((x + 0.36) / 0.72) * Math.PI) ** 0.6 + 0.014, 0.014, x, 0, 0); r.rotation.y = Math.PI / 2; r.scale.z = 1.7 } }
    const G_X = AT[0] + poles[last] * S, STAND = G_X + 1.35

    // ---------- the crew ----------
    const COATS = ['#b8433a', '#3f6fa3', '#d99a35', '#4c7d62', '#7d5a93', '#c96f43', '#39506e', '#b8433a', '#3f6fa3'], crew = COATS.map((c, i) => { const d = hand(kit, root, i, c); d.scale.setScalar(0.92); return d })
    const tier = [hand(kit, root, 2, '#d99a35'), hand(kit, root, 5, '#4c7d62')]; tier.forEach((d) => d.scale.setScalar(0.92))
    const ends = [0, 1].map((i) => { const c = kit.live(root); kit.rod(c, RED, [0, 0, 0], [0, 0.3, 0], 0.016); return { c, i } }), bow = kit.live(root); for (const s of [-1, 1]) { kit.ball(bow, RED, 0.07, s * 0.075, 0.015, 0, 0.045, 0.02); kit.rod(bow, RED, [0, 0, 0], [s * 0.08, -0.12, 0.01], 0.014) } kit.ball(bow, RED, 0.03)
    const heap = kit.live(root, AT[0] - WIDE / 2 + 1.5, TOP, AT[1] + 1.3); for (let i = 0; i < 9; i++) { const y = i < 5 ? 0.07 : i < 8 ? 0.19 : 0.31, x = i < 5 ? (i - 2) * 0.15 : i < 8 ? (i - 6) * 0.15 : 0; kit.rod(heap, TONES[i % 4], [x, y, -0.3], [x, y, 0.3], 0.07); for (const z of [-0.15, 0.15]) kit.rod(heap, RED, [x, y, z], [x, y, z + 0.025], 0.076) }
    const q = V(), knot = V(AT[0] + (poles[0] - 0.12) * S, TOP + 0.24, AT[1] - 0.1), rise = (i: number) => UP + i * GAP
    return {
      seconds: END,
      cues: [
        ...[0.5, 1.0, 1.5].map((t, i): Cue => [t, () => { sound.hiss({ from: 2600, to: 4200, dur: 0.22, vol: 0.12 }); sound.note(55 + i * 2, { voice: 'wood', dur: 0.12, vol: 0.14 }) }]), [1.9, () => sound.note(79, { voice: 'glass', dur: 0.4, vol: 0.08 })],
        ...[...NAME].flatMap((_, i): Cue[] => [[rise(i), () => sound.glide(150 + i * 12, 260 + i * 16, { dur: 0.4, vol: 0.04, type: 'sawtooth' })], [rise(i) + 0.5, () => { sound.note([48, 52, 55, 60, 64, 67, 72, 76, 79][i], { voice: 'wood', dur: 0.35, vol: 0.2 }); sound.hiss({ from: 900, to: 300, dur: 0.2, vol: 0.12 }); q.set(AT[0] + poles[i] * S, TOP + 0.08, AT[1]); sparks.burst(q.clone(), { n: 12, colors: ['#ffffff', '#ecd596'], up: 0.9, speed: 0.9, size: 0.04 }) }]]),
        ...Array.from({ length: 8 }, (_, i): Cue => [COME + i * 0.18, () => sound.hiss({ from: 700, to: 400, dur: 0.09, vol: 0.13 })]), [EAT - 0.35, () => sound.glide(330, 250, { dur: 0.4, vol: 0.05, type: 'sawtooth' })],
        ...bites.map((_, i): Cue => [bite(i), () => { sound.hiss({ from: 2400 + 500 * (i % 2), to: 1100, dur: 0.12, vol: 0.2 }); sound.note(43 + (i % 3), { voice: 'wood', dur: 0.07, vol: 0.13 }); sparks.burst(world(i), { n: 7, colors: TONES, up: 0.6, speed: 0.6, size: 0.032 }) }]),
        [FULL + 0.3, () => sound.tune('60:1 55:1 51:2', { bpm: 190, voice: 'brass', vol: 0.06 })], ...[0, 1, 2].map((i): Cue => [PUSH + i * 0.38, () => sound.glide(120 + i * 25, 170 + i * 40, { dur: 0.3, vol: 0.07, type: 'sawtooth' })]),
        [OUT, () => { sound.glide(95, 48, { dur: 0.75, vol: 0.2, type: 'sawtooth' }); sound.hiss({ from: 500, to: 1900, dur: 0.6, vol: 0.2 }); sparks.burst([STAND - 0.75, TOP + 0.9, AT[1]], { n: 34, colors: TONES, up: 1.4, speed: 1.6, size: 0.035 }) }],
        [DONE, () => { perform('bandy'); sound.note(48, { voice: 'wood', dur: 0.4, vol: 0.24 }); sound.tune('67:.5 72:.5 76:.5 79:1.5', { bpm: 220, voice: 'brass', vol: 0.07 }) }], chord(sound, DONE + 0.1, [48, 60, 64, 67, 72], { dur: 2 }), [END - 1.75, () => sound.note(43, { voice: 'wood', dur: 0.1, vol: 0.16 })], [END - 1.3, () => sound.glide(300, 210, { dur: 0.5, vol: 0.045, type: 'sawtooth' })],
      ],
      shots: [
        { at: 0, turn: -10, pitch: 16, near: 0.1, target: [knot.x, TOP + 0.35, AT[1]] }, { at: UP - 0.1, turn: -6, pitch: 14, near: 0.12, target: [knot.x + 0.2, TOP + 0.45, AT[1]] }, { at: UP + 2.4, turn: -8, pitch: 15, near: 0.37, target: [AT[0], TOP + 0.9, AT[1]] }, { at: COME + 0.1, turn: -8, pitch: 15, near: 0.37, target: [AT[0] + 0.2, TOP + 0.9, AT[1]] },
        { at: EAT, turn: -12, pitch: 11, near: 0.15, target: [G_X + 0.5, TOP + 0.75, AT[1]] }, { at: FULL + 0.5, turn: 2, pitch: 11, near: 0.145, target: [G_X + 0.6, TOP + 0.75, AT[1]] }, { at: PUSH + 0.5, turn: 6, pitch: 12, near: 0.15, target: [G_X + 0.7, TOP + 0.7, AT[1]] }, { at: OUT, turn: 0, pitch: 12, near: 0.17, target: [G_X + 0.3, TOP + 0.75, AT[1]] },
        { at: DONE + 1, turn: -8, pitch: 15, near: 0.36, target: [AT[0] + 0.6, TOP + 0.7, AT[1]] }, { at: END, turn: -8, pitch: 14, near: 0.385, target: [AT[0] + 0.5, TOP + 0.7, AT[1]] },
      ],
      light: (t) => ({ night: 0, ...SUNRISE, much: 0.7 * hold(t, 0, 0.6, END - 0.8, END) }),
      play(t) {
        // Up they go, pushed from behind.
        letters.forEach((g, i) => { const k = part(t, rise(i), rise(i) + 0.5); g.rotation.x = -(Math.PI / 2) * 0.96 * (1 - k * k) + 0.05 * boing(t, rise(i) + 0.5, 22, 6); g.position.y = TOP + 0.02 + 0.13 * (1 - k) })
        // One mouthful after another, and all of it back at once.
        bites.forEach(({ g, home }, i) => { const b = bite(i), back = part(t, OUT + i * 0.035, OUT + 0.55 + i * 0.03); g.visible = t < b || back > 0; g.position.copy(home); g.scale.setScalar(1); g.rotation.set(0, 0, 0); if (back > 0 && back < 1) { q.set(STAND - 0.72, TOP + 0.88, AT[1]).sub(letters[last].position).divideScalar(S); g.position.lerpVectors(q, home, back); g.position.y += 0.75 * hop(back, 0, 1); g.rotation.z = (1 - back) * (6 + i); g.scale.setScalar(lerp(0.6, 1, back)) } })
        const tilt = ramp(t, OUT + 0.6, DONE) * 0.09; { const g = letters[last], a = t > OUT ? -tilt + 0.05 * boing(t, DONE, 18, 4) : 0, foot = poles[last] * S; g.rotation.z = a; g.position.x = AT[0] + foot * (1 - Math.cos(a)); if (t > OUT) g.position.y = TOP + 0.02 - foot * Math.sin(a) }
        // Trots in, eats, cannot move any more.
        const come = part(t, COME, EAT - 0.3), full = ramp(t, EAT + 0.3, FULL), thin = ramp(t, OUT - 0.05, OUT + 0.5), fat = full * (1 - thin), chew = hold(t, EAT - 0.1, EAT + 0.1, FULL - 0.1, FULL + 0.1), long = ramp(t, END - 2, END - 1.5), strain = hold(t, PUSH, PUSH + 0.2, OUT - 0.1, OUT)
        guest.visible = t > COME; guest.position.set(lerp(1.9, STAND, 1 - (1 - come) ** 1.4) - 0.16 * ramp(t, EAT + 1, FULL) * (1 - thin) + 0.7 * ramp(t, OUT, OUT + 0.3) - 0.42 * long, TOP + (come > 0 && come < 1 ? 0.12 * Math.abs(Math.sin(t * 17)) : 0), AT[1] + 0.12); guest.rotation.y = Math.PI
        const dip = chew * (0.1 + 0.1 * Math.sin((t - EAT) * TAU * (BITES / (FULL - EAT)))); beast.rotation.z = -dip + (come > 0 && come < 1 ? 0.07 * Math.sin(t * 17) : 0) - 0.16 * boing(t, OUT, 14, 3.4) + strain * 0.03 * Math.sin(t * 40) + 0.1 * strain - 0.12 * long
        belly.visible = fat > 0.02; belly.scale.set(1 + 0.1 * fat, lerp(0.9, 1.75, fat) * (1 - 0.1 * strain * Math.abs(Math.sin(t * 8.3))), lerp(0.9, 2.1, fat)); belly.position.y = 0.6 - 0.06 * fat
        // A knot, and another knot.
        const pull = Math.abs(Math.sin(part(t, 0.25, 1.75) * Math.PI * 3)), tied = pop(part(t, 1.7, 1.95)); bow.visible = t > 1.7 && t < UP + 0.02; bow.position.set(knot.x, knot.y + 0.03, knot.z); bow.scale.setScalar(Math.max(0.01, tied * 1.15))
        tier.forEach((d, i) => { const s = i ? 1 : -1, off = ramp(t, UP - 0.3, UP + 0.5); d.position.set(knot.x + s * (0.42 + 0.1 * pull), TOP + step(t, i) * (off > 0 && off < 1 ? 1 : 0), knot.z + 0.12 + off * 1.0); d.rotation.set(0, off > 0.1 ? (t > UP + 3 ? Math.PI : lerp(-s * 1.4, 0, off)) : -s * 1.4, 0); const a = off > 0.1 ? 0.3 : 1.35 + 0.25 * pull; d.l.rotation.x = d.r.rotation.x = -a - 1.7 * hold(t, DONE, DONE + 0.2, END - 2, END - 1.7) * Math.abs(Math.sin(t * 6 + i)); d.position.x += s * off * 0.35 })
        ends.forEach(({ c, i }) => { const s = i ? 1 : -1; c.visible = t < 1.7; const a = V(knot.x + s * 0.02, knot.y, knot.z), b = V(knot.x + s * (0.25 + 0.1 * pull), knot.y + 0.05, knot.z + 0.1); c.position.copy(a); c.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); c.scale.set(1, a.distanceTo(b) / 0.3, 1) })
        // Behind the letters, and then behind the goat.
        crew.forEach((d, i) => {
          const r = rise(i), k = part(t, r, r + 0.5), x = AT[0] + poles[i] * S, helper = i >= 7, s = i === 7 ? -1 : 1; let z = AT[1] - lerp(1.45, 0.42, k), px = x + 0.02, arm = -2.5 + 0.7 * k, turn = 0, y = TOP + step(t, i) * (k > 0 && k < 1 ? 1 : 0)
          if (k >= 1) arm = lerp(arm, -0.2, ramp(t, r + 0.6, r + 0.9))
          const out = ramp(t, DONE + 0.2, DONE + 0.9); if (!helper) { z = lerp(z, AT[1] + 0.55, 0); y += 0.16 * Math.abs(Math.sin(t * 8 + i)) * hold(t, DONE, DONE + 0.2, END - 2.2, END - 2); arm -= 2.4 * hold(t, DONE, DONE + 0.2, END - 2.2, END - 1.9) }
          else {
            // Round the back of the G, shoulder against the belly, and one of them stays to keep an eye on things.
            const go = ramp(t, EAT + 1.7, FULL + 0.2), push = ramp(t, FULL + 0.5, PUSH), back = ramp(t, OUT + 0.1, OUT + 0.6), wide = AT[1] + (s < 0 ? -1.0 : 1.2)
            const via = V(lerp(x, STAND + 0.75, go), 0, lerp(z, wide, Math.min(1, go * 3))), belt = V(STAND + 0.86, 0, AT[1] + 0.12 + s * 0.2); via.lerp(belt, push); px = via.x - 0.07 * strain * Math.abs(Math.sin(t * 8.3)) + 0.8 * back; z = via.z + s * 0.2 * back; y = TOP + step(t, i) * ((go > 0 && go < 1) || (push > 0 && push < 1) ? 1 : 0) + 0.14 * Math.abs(Math.sin(t * 8 + i)) * hold(t, DONE, DONE + 0.2, END - 2.2, END - 2)
            turn = go > 0 && go < 1 ? 1.4 : go >= 1 ? -Math.PI / 2 : 0; arm = go > 0 ? lerp(-0.3, -1.5, push) * (1 - back) - 2.5 * hold(t, DONE, DONE + 0.2, END - 2.2, END - 1.9) : arm
          }
          void out; d.position.set(px, y, z); d.rotation.set(helper ? 0.2 * strain : 0, turn, 0, 'YXZ'); d.l.rotation.x = d.r.rotation.x = arm
        })
      },
    }
  },
})
