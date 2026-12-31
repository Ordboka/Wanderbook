import * as T from 'three'
import { TAU, boing, dice, hold, hop, lerp, part, ramp } from '@/engine/ease'
import { SUNRISE, defineFinale, type Cue } from '@/engine/party'
import { V, away, beat, chord, crowd, mould, onLand } from '@/engine/stagecraft'
import { dots } from '@/engine/letters'
import { DRIFT, ground } from '../ground'
import { NAME, TREE, county, draped, hand, hush, over, reachOf, repaint, step } from '../stage'
import { RED, STRAW, goat } from '../models'

export const title = 'The goat eats a letter'
const TONES = ['#dfc27c', '#ecd596', '#cfac62', '#d9b96f']

export default defineFinale({
  text: 'The Gävle Goat takes a lorry full of straw, 12,000 knots tied by hand and a thousand hours of work, every year. Nobody has worked out what it would take to feed it.',
  source: 'https://visitgavle.se/en/about-gavle-goat',

  // People from Gävle lay the name in sheaves of straw on the fields north of the town, across the railways and the E4. The goat smells it from its square, climbs over both fences and follows the real road up there. One G later it cannot get back in, and what went in has to come out again.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage, land = ground(), foot = over(), top = draped(foot); hush(stage)
    const LAID = 4.6, SNIFF = 4.9, OFF = 5.7, EAT = 8.5, FULL = 10.7, BACK = 12.7, PUSH = 13.2, OUT = 14.3, DONE = 15.25, END = 19, AT: [number, number] = [2.55, 4.75], WIDE = 6.4, LONG = 0.74
    const sheet = onLand(stage, NAME, top, { at: AT, wide: WIDE }), S = sheet.size, last = NAME.length - 1, SQUARE = land.spot('gavle')
    // Its square: two fences, because one was not enough, and the camera. Tonight this stands where the town has its sign.
    const HOME = V(SQUARE.x - 0.04, SQUARE.y + 0.02, SQUARE.z), FACE = -0.42, yard = kit.live(root, SQUARE.x, SQUARE.y, SQUARE.z); for (const d of stage.doors) if (d.path.endsWith('/gavle')) away(root, d.group)
    kit.disk(yard, DRIFT, 1.24, 0.03, 0, -0.01, 0, 1.2, 40); for (const r of [0.6, 0.72]) { const n = Math.round(r * 40); for (let i = 0; i < n; i++) { const a = (i / n) * TAU, b = ((i + 1) / n) * TAU; kit.rod(yard, '#e9e4da', [Math.cos(a) * r, 0.02, Math.sin(a) * r], [Math.cos(a) * r, 0.12, Math.sin(a) * r], 0.009); kit.rod(yard, '#e9e4da', [Math.cos(a) * r, 0.1, Math.sin(a) * r], [Math.cos(b) * r, 0.1, Math.sin(b) * r], 0.007) } }
    const camera = kit.group(yard, 0.86, 0, 0.36); kit.rod(camera, '#3d4454', [0, 0, 0], [0, 0.62, 0], 0.014); kit.box(camera, '#e6e9ee', 0.14, 0.06, 0.06, -0.03, 0.6, 0).rotation.y = -0.5; kit.ball(camera, kit.lit('#ff4a3c'), 0.013, -0.03, 0.67, 0.02)

    // ---------- sheaves, laid down one by one ----------
    const sheaf = mould((g) => { kit.rod(g, STRAW, [-0.15, 0, 0], [0.15, 0, 0], 0.045); for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU, r = 0.047, e = 0.02 * dice(i, 2); kit.rod(g, TONES[i % 4], [-0.18 - e, Math.cos(a) * r * 1.35, Math.sin(a) * r * 1.35], [0, Math.cos(a) * r, Math.sin(a) * r], 0.014); kit.rod(g, TONES[(i + 1) % 4], [0, Math.cos(a) * r, Math.sin(a) * r], [0.18 + e, Math.cos(a) * r * 1.35, Math.sin(a) * r * 1.35], 0.014) } kit.rod(g, RED, [-0.02, 0, 0], [0.02, 0, 0], 0.064) })
    const all = dots(sheet.strokes, 0.165).map((d, i) => { const long = 0.12, a = sheet.put(d.x - Math.cos(d.turn) * long, d.y - Math.sin(d.turn) * long), b = sheet.put(d.x + Math.cos(d.turn) * long, d.y + Math.sin(d.turn) * long); return { p: sheet.put(d.x, d.y, 0.04), q: new T.Quaternion().setFromUnitVectors(V(1, 0, 0), b.sub(a).normalize()), letter: d.letter, i, at: 0 } }), of = [...NAME].map((_, l) => all.filter((s) => s.letter === l)); of.forEach((list, l) => list.forEach((s, k) => { s.at = 0.35 + l * 0.17 + (k / list.length) * 2.7 }))
    const straw = crowd(root, sheaf, all.length), G = of[last]; straw.mesh.castShadow = true
    // From the tongue of the G and all the way round.
    const bite = (k: number) => EAT + 0.2 + ((G.length - 1 - k) / G.length) * (FULL - EAT - 0.4)

    // ---------- those who lay it ----------
    const COATS = ['#b8433a', '#3f6fa3', '#d99a35', '#4c7d62', '#7d5a93', '#c96f43', '#39506e', '#b8433a', '#3f6fa3'], crew = COATS.map((c, i) => { const d = hand(kit, root, i, c), hay = kit.live(d, 0, 0.27, 0.2), m = new T.Mesh(sheaf, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.86 })); m.userData.keep = true; m.castShadow = true; hay.add(m); d.scale.setScalar(0.56); return { d, hay } })

    // ---------- the goat ----------
    const guest = kit.live(root), beast = kit.live(guest), body = goat(kit, beast), belly = kit.live(beast, -0.03, 0.66, 0); body.scale.setScalar(0.84); body.position.set(0, 0, 0); guest.visible = false
    { const line = (a: number, r: number): [number, number, number][] => Array.from({ length: 9 }, (_, k) => { const u = k / 8, q = Math.sin(u * Math.PI) ** 0.6 * r; return [lerp(-0.36, 0.36, u), Math.cos(a) * q, Math.sin(a) * q] }); kit.ball(belly, STRAW, 0.33, 0, 0, 0, 0.2, 0.2); for (let i = 0; i < 26; i++) kit.tube(belly, TONES[i % 4], line((i / 26) * TAU, 0.2), 0.019); for (const x of [-0.2, 0, 0.2]) { const r = kit.ring(belly, RED, 0.2 * Math.sin(((x + 0.36) / 0.72) * Math.PI) ** 0.6 + 0.014, 0.014, x, 0, 0); r.rotation.y = Math.PI / 2; r.scale.z = 1.7 } }
    const wisp = kit.live(beast, 0.68, 0.85, 0); for (let i = 0; i < 4; i++) kit.rod(wisp, TONES[i], [0, 0, 0], [0.1 + 0.03 * i, -0.05 + 0.04 * i, 0.07 - 0.045 * i], 0.012)
    // Out over the fences, along the E4, and round to the open side of the G.
    const mid = G.reduce((a, s) => a.add(s.p), V()).divideScalar(G.length), STAND = V(mid.x + 0.72, 0, mid.z + 0.42), FENCE = V(HOME.x - 0.98, 0, HOME.z + 0.35)
    const walk = new T.CatmullRomCurve3([HOME.clone().setY(0), FENCE, V(5.1, 0, 8.1), V(5.12, 0, 7), V(5.2, 0, 6.2), STAND.clone().add(V(-0.12, 0, 0.62)), STAND], false, 'centripetal'), STUCK = 0.235, track = walk.getSpacedPoints(80), under = (x: number, z: number) => Math.hypot(x - HOME.x, z - HOME.z) < 1.2 ? HOME.y : foot(x, z)
    const helpers = [0, 1].map((i) => { const d = hand(kit, root, i + 2, ['#d99a35', '#4c7d62'][i]); d.scale.setScalar(0.7); return d })

    const reach = reachOf(sheet.strokes, (x, y) => sheet.put(x, y)), c = county(stage)
    c.aside(({ x, z, kind }) => (reach(x, z) < (kind === TREE ? 0.42 : 0.46) || track.some((p) => Math.hypot(p.x - x, p.z - z) < 0.36) || (kind === TREE && z > AT[1] && z < AT[1] + 1.3 && x > -1 && x < 6.4) ? 0.3 : -1)); const u = repaint(stage, c, 'gavleborg straw', {}, {})
    const p = V(), w = V(), q = new T.Quaternion(), e = new T.Euler(), e2 = new T.Quaternion(), mouth = V(), fly = (k: number) => OUT + (G.length - 1 - k) * 0.03, steps = beat(OFF, 0.2, 14, (i) => sound.note(i % 2 ? 40 : 43, { voice: 'wood', dur: 0.09, vol: 0.15 }))
    const wide = { turn: -8, pitch: 46, near: 0.25, target: [2.7, 0.2, 5.1] as [number, number, number] }, both = { turn: -8, pitch: 42, near: 0.25, target: [4.1, 0.3, 6.3] as [number, number, number] }, square: [number, number, number] = [HOME.x - 0.25, HOME.y + 0.45, HOME.z + 0.15]
    return {
      seconds: END,
      cues: [
        ...beat(0.35, 0.19, 21, (i) => { sound.hiss({ from: 2400 + 300 * (i % 3), to: 1300, dur: 0.12, vol: 0.1 }); sound.note([48, 52, 55, 60, 64, 67, 72][i % 7], { voice: 'wood', dur: 0.14, vol: 0.12 }) }), [LAID - 0.2, () => sound.tune('60:.5 64:.5 67:1', { bpm: 230, voice: 'wood', vol: 0.12 })], [SNIFF + 0.2, () => { sound.hiss({ from: 700, to: 2200, dur: 0.25, vol: 0.1 }); sound.hiss({ from: 700, to: 2400, dur: 0.25, vol: 0.12, delay: 0.32 }) }], ...steps,
        ...G.filter((_, k) => k % 2 === 0).map((s): Cue => { const k = G.indexOf(s); return [bite(k), () => { sound.hiss({ from: 2400 + 400 * (k % 2), to: 1100, dur: 0.1, vol: 0.19 }); sound.note(43 + (k % 3), { voice: 'wood', dur: 0.07, vol: 0.13 }); sparks.burst(s.p.clone(), { n: 6, colors: TONES, up: 0.6, speed: 0.5, size: 0.03 }) }] }),
        [FULL + 0.05, () => sound.tune('60:1 55:1 51:2', { bpm: 210, voice: 'brass', vol: 0.06 })], ...beat(FULL + 0.6, 0.29, 7, (i) => sound.note(i % 2 ? 33 : 36, { voice: 'wood', dur: 0.14, vol: 0.2 })), [BACK, () => { sound.note(41, { voice: 'wood', dur: 0.2, vol: 0.22 }); sound.hiss({ from: 500, to: 300, dur: 0.2, vol: 0.12 }) }], ...[0, 1, 2].map((i): Cue => [PUSH + i * 0.34, () => sound.glide(120 + i * 25, 170 + i * 40, { dur: 0.28, vol: 0.07, type: 'sawtooth' })]),
        [OUT, () => { sound.glide(95, 48, { dur: 0.75, vol: 0.2, type: 'sawtooth' }); sound.hiss({ from: 500, to: 1900, dur: 0.7, vol: 0.2 }); sparks.burst(mouth.clone(), { n: 30, colors: TONES, up: 1.3, speed: 1.4, size: 0.035 }) }], [DONE, () => { perform('bandy'); sound.note(48, { voice: 'wood', dur: 0.4, vol: 0.24 }); sound.tune('67:.5 72:.5 76:.5 79:1.5', { bpm: 220, voice: 'brass', vol: 0.07 }) }], chord(sound, DONE + 0.1, [48, 60, 64, 67, 72], { dur: 2 }), [END - 1.5, () => sound.glide(300, 210, { dur: 0.5, vol: 0.045, type: 'sawtooth' })],
      ],
      shots: [
        { at: 0, turn: -10, pitch: 33, near: 0.12, target: [AT[0] - 1.5, 0.5, AT[1]] }, { at: 1.5, turn: -9, pitch: 36, near: 0.14, target: [AT[0] - 1, 0.5, AT[1]] }, { at: 3.6, ...wide }, { at: LAID - 0.1, ...wide }, { at: SNIFF + 0.45, turn: -14, pitch: 20, near: 0.115, target: square }, { at: OFF + 0.15, turn: -12, pitch: 23, near: 0.13, target: square }, { at: OFF + 1.6, ...both, near: 0.23 }, { at: EAT, turn: -8, pitch: 30, near: 0.14, target: [mid.x + 0.25, 0.6, mid.z + 0.2] }, { at: FULL + 0.4, turn: -4, pitch: 28, near: 0.135, target: [mid.x + 0.35, 0.65, mid.z + 0.2] }, { at: FULL + 1.4, ...both, near: 0.21, target: [5.3, 0.4, 6.7] },
        { at: BACK + 0.35, turn: -10, pitch: 23, near: 0.13, target: [HOME.x - 0.6, HOME.y + 0.4, HOME.z + 0.3] }, { at: OUT - 0.05, turn: -8, pitch: 27, near: 0.15, target: [HOME.x - 0.7, HOME.y + 0.45, HOME.z] }, { at: OUT + 0.65, ...both }, { at: DONE + 0.2, ...both }, { at: DONE + 1.6, ...both, near: 0.255, target: [3.05, 0.3, 6] }, { at: END, ...both, near: 0.265, target: [3.05, 0.3, 6] },
      ],
      light: (t) => ({ night: 0, ...SUNRISE, much: 0.7 * hold(t, 0, 0.6, END - 0.8, END) }),
      play(t) {
        u.now.value = t; u.there.value = hold(t, 0, 0.3, END - 0.3, END)
        // ---------- where the goat is ----------
        const out = part(t, OFF, EAT - 0.1), back = part(t, FULL + 0.5, BACK), over1 = ramp(t, OUT + 0.45, OUT + 0.95), k = back > 0 ? lerp(1, STUCK, back) * (1 - over1) : out * out * (2.2 - 1.2 * out) > 1 ? 1 : out * (1.25 - 0.25 * out), at = Math.min(1, Math.max(0, k)), moving = (out > 0 && out < 1) || (back > 0 && back < 1) || (over1 > 0 && over1 < 1), full = ramp(t, EAT + 0.3, FULL), thin = ramp(t, OUT - 0.05, OUT + 0.5), fat = full * (1 - thin)
        walk.getPointAt(at, p); walk.getPointAt(Math.min(1, at + 0.012), w); const far = walk.getPointAt(Math.max(0, at - 0.012), V()); w.sub(far); if (back > 0) w.negate(); guest.visible = true; guest.position.set(p.x, under(p.x, p.z), p.z)
        // Two fences, and later a belly that is wider than the gap.
        const near = Math.hypot(p.x - HOME.x, p.z - HOME.z); guest.position.y += 0.3 * Math.max(0, 1 - ((near - 0.66) / 0.42) ** 2) * (moving ? 1 : 0) + (moving ? (0.09 - 0.05 * fat) * Math.abs(Math.sin(t * (17 - 6 * fat))) : 0)
        const way = Math.atan2(-w.z, w.x), stand = Math.PI - 0.5, home = way + (Math.atan2(Math.sin(FACE - way), Math.cos(FACE - way))) * ramp(t, OUT + 0.7, OUT + 1.1), turning = (a: number, b: number, f: number) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * f
        guest.rotation.y = t < OFF ? FACE : t < OFF + 0.35 ? turning(FACE, way, part(t, OFF, OFF + 0.35)) : back <= 0 ? turning(way, stand, ramp(t, EAT - 0.35, EAT - 0.05)) + turning(0, Math.PI, ramp(t, FULL + 0.2, FULL + 0.5)) * 0.8 : back < 0.12 ? turning(stand + Math.PI * 0.8, way, back / 0.12) : home; if (t > OUT + 1.1) guest.rotation.y = FACE
        const strain = hold(t, PUSH, PUSH + 0.2, OUT - 0.1, OUT), chew = hold(t, EAT - 0.05, EAT + 0.1, FULL - 0.2, FULL), rate = TAU * 5, up = hold(t, SNIFF, SNIFF + 0.2, OFF - 0.1, OFF + 0.1), nod = hold(t, END - 1.7, END - 1.4, END, END + 1)
        beast.rotation.z = -chew * (0.13 + 0.09 * Math.sin((t - EAT) * rate)) + 0.13 * up * (0.6 + 0.4 * Math.sin(t * 19)) + (moving ? 0.07 * Math.sin(t * 17) : 0) + 0.1 * strain + strain * 0.03 * Math.sin(t * 40) - 0.16 * boing(t, OUT, 14, 3.4) - 0.1 * nod * Math.abs(Math.sin(t * 6)); if (strain > 0) guest.position.x += 0.04 * strain * Math.sin(t * 18)
        belly.visible = fat > 0.02; belly.scale.set(1 + 0.12 * fat, lerp(0.9, 1.75, fat) * (1 - 0.1 * strain * Math.abs(Math.sin(t * 8.3))), lerp(0.9, 2.1, fat)); belly.position.y = 0.6 - 0.06 * fat; wisp.visible = t > EAT + 0.3 && t < OUT || t > OUT + 0.8
        if (t <= OUT + 0.05) { guest.updateMatrixWorld(true); mouth.set(0.62, 0.86, 0).applyMatrix4(beast.matrix).applyMatrix4(guest.matrix) }
        // ---------- the straw ----------
        const tilt = ramp(t, OUT + 0.5, DONE) * 0.13
        all.forEach((s) => {
          const mine = s.letter === last, n = mine ? G.indexOf(s) : 0, on = part(t, s.at, s.at + 0.28), gone = mine && t > bite(n) && t < OUT; let size = on > 0 && !gone ? 1 : 0; p.copy(s.p); q.copy(s.q); p.y += 0.3 * (1 - on * on) + 0.02 * boing(t, s.at + 0.28, 20, 8)
          if (mine && t >= OUT) { const f = part(t, fly(n), DONE - 0.05 + 0.01 * n); if (f <= 0) size = 0; else { p.sub(mid).applyAxisAngle(w.set(0, 1, 0), tilt).add(mid); p.x += 0.06; q.premultiply(e2.setFromAxisAngle(w.set(0, 1, 0), tilt)); p.lerpVectors(mouth, w.copy(p), f); p.y += 1.7 * hop(f, 0, 1); if (f < 1) q.multiply(e2.setFromEuler(e.set(0, (1 - f) * 7, (1 - f) * (9 + (n % 4))))); size = lerp(0.7, 1, f) } }
          straw.put(s.i, p, q, size * LONG)
        }); straw.send()
        // ---------- a letter each ----------
        crew.forEach(({ d, hay }, l) => {
          const list = of[l], from = list[0].at, i = part(t, from - 0.12, from + 2.7), n = Math.min(list.length - 1, i * (list.length - 1)), a = list[Math.floor(n)].p, b = list[Math.min(list.length - 1, Math.floor(n) + 1)].p, f = n - Math.floor(n); p.lerpVectors(a, b, f); const rest = ramp(t, from + 2.75, from + 3.35), mid0 = (Math.min(...list.map((s) => s.p.x)) + Math.max(...list.map((s) => s.p.x))) / 2; p.x += 0.02; p.z += 0.2; p.lerp(w.set(mid0, 0, AT[1] + S * 0.5 + 0.32 + 0.08 * (l % 2)), rest)
          // Nobody who lays a G wants to stand beside that.
          const run = l === last ? ramp(t, EAT - 1.1, EAT - 0.4) : 0; p.x -= 0.8 * run; p.z += 0.15 * run
          const busy = (i > 0 && i < 1) || (rest > 0 && rest < 1) || (run > 0 && run < 1), joy = hold(t, DONE, DONE + 0.2, END - 1.4, END - 1.1); d.position.set(p.x, foot(p.x, p.z) + (busy ? step(t, l, 0.035) : 0) + 0.12 * joy * Math.abs(Math.sin(t * 8 + l)), p.z); const looks = hold(t, EAT - 0.9, EAT - 0.5, END, END + 1); d.rotation.y = rest < 1 ? lerp(Math.PI, 0.1, rest) : lerp(0.1, l === last ? 0.9 : 1.35, looks) * (1 - joy); hay.visible = i < 0.98 && Math.sin(t * 13 + l) > -0.3; d.l.rotation.x = d.r.rotation.x = i < 1 ? -1.25 + 0.3 * Math.sin(t * 13 + l) : lerp(-0.2, -2.7, Math.max(joy, 0.75 * (l === last ? hold(t, EAT - 0.8, EAT - 0.5, FULL, FULL + 0.4) : 0)))
        })
        // Two shoulders against a round behind.
        walk.getPointAt(STUCK, p); walk.getPointAt(STUCK + 0.02, w); w.sub(p).normalize(); const come = ramp(t, BACK - 0.3, PUSH - 0.05), after = ramp(t, OUT + 0.1, OUT + 0.6), joy = hold(t, DONE, DONE + 0.2, END - 1.4, END - 1.1); helpers.forEach((d, i) => { const s = i ? 1 : -1, back2 = 0.66 + 0.9 * (1 - come) + 0.25 * after - 0.05 * strain * Math.abs(Math.sin(t * 8.3)), x = p.x + w.x * back2 - w.z * s * (0.17 + 0.12 * after), z = p.z + w.z * back2 + w.x * s * (0.17 + 0.12 * after); d.visible = t > BACK - 0.35; d.position.set(x, under(x, z) + (come < 1 ? step(t, i) : 0) + 0.12 * joy * Math.abs(Math.sin(t * 8 + i)), z); d.rotation.set(0.25 * strain, Math.atan2(-w.x, -w.z), 0, 'YXZ'); d.l.rotation.x = d.r.rotation.x = lerp(lerp(-0.4, -1.5, come), -0.3, after) - 2.3 * joy })
      },
    }
  },
})
