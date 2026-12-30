import * as T from 'three'
import { dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { defineFinale, type Cue } from '@/engine/party'
import { band, beat, chord, crowd, mould, pen } from '@/engine/stagecraft'
import type { Stroke } from '@/engine/letters'
import { limb, show } from '../../shared'
import { cruiser } from '../models'
import { NAME, V, hush, letters, person, share, site } from '../stage'

export const title = 'The canal is dug by hand'
/** Where each letter gets its water: how far from its left side. */
const TAP = [0.38, 0.3, 0.33, 0, 0, 0.38, 0.38, 0.33, 0, 0, 0], LOW = -0.8

export default defineFinale({
  text: 'Hans Brask, a bishop of Linköping, wanted a canal here in the early 1500s. Then ships could get past the Danes and the toll they took in the Sound. It was a good idea, and people thought about it carefully. The digging began in 1810.',
  source: 'https://en.wikipedia.org/wiki/G%C3%B6ta_Canal',

  // Twenty-four soldiers dig the name, somebody opens the lock, and the first holiday boat follows the water to the end. The end is a D, and a D goes round and round.
  show(stage) {
    const { kit, root, sound, sparks } = stage; hush(stage)
    const GO = 1.9, DUG = 9.3, OPEN = 10.2, LAST = 12.4, SAIL = 10.9, TURN = 14.2, END = 18.8, at = site(stage, { at: [6.85, 12.95], wide: 12, yaw: 36.3 }), S = at.size, put = (x: number, y: number, z: number) => at.put(x, y, z)
    const mud = new T.MeshStandardMaterial({ color: '#6b4a34', roughness: 1, side: T.DoubleSide }), wet = new T.MeshStandardMaterial({ color: '#2b86b4', roughness: 0.25, emissive: '#1f6f9c', emissiveIntensity: 0.25, side: T.DoubleSide })
    const sides = [...NAME].map((_, i) => Math.min(...letters(at.strokes, i).flatMap((s) => Array.from({ length: 41 }, (_, k) => s.at(k / 40).x))))

    // ---------- twelve letters, two men each ----------
    const men = [...NAME].flatMap((_, i) => share(letters(at.strokes, i), 2).map((strokes, j) => { const line = pen(strokes, 0.02); return { strokes, line, i, j, trench: band(root, strokes, line.starts, mud, { half: 0.1, z: 0.055, put }) } }))
    const flood = [...NAME].map((_, i) => { const strokes = letters(at.strokes, i), line = pen(strokes, 0.02); return { line, water: band(root, strokes, line.starts, wet, { half: 0.078, z: 0.068, put }) } })
    // The long ditch below the name, which ends in the D, and a tap for each of the others.
    const left = -at.wide / 2 - 0.35, dx = sides[11], curve = new T.CurvePath<T.Vector2>(); curve.add(new T.LineCurve(new T.Vector2(left, LOW), new T.Vector2(dx - 0.22, LOW))); curve.add(new T.QuadraticBezierCurve(new T.Vector2(dx - 0.22, LOW), new T.Vector2(dx, LOW), new T.Vector2(dx, -0.5)))
    const ditch: Stroke = { letter: 99, long: curve.getLength(), at: (k) => curve.getPointAt(k)!, way: (k) => curve.getTangentAt(k)! }, taps = TAP.map((a, i): Stroke => { const x = sides[i] + a; return { letter: i, long: -0.5 - LOW, at: (k) => new T.Vector2(x, lerp(LOW, -0.5, k)), way: () => new T.Vector2(0, 1) } })
    const ditchMud = band(root, [ditch], [0], mud, { half: 0.066, z: 0.055, put }), ditchWet = band(root, [ditch], [0], wet, { half: 0.05, z: 0.068, put }), tapMud = taps.map((s) => band(root, [s], [0], mud, { half: 0.045, z: 0.055, put })), tapWet = taps.map((s) => band(root, [s], [0], wet, { half: 0.03, z: 0.067, put }))
    const when = (x: number) => lerp(OPEN, LAST, part(x, left, dx))

    // ---------- the men and what they throw out ----------
    const body = crowd(root, mould((g) => { person(kit, g, '#f2ead8', { trousers: '#2f4f86', hat: '#26304a', hair: '#8a5a34' }, 1).arms.forEach((a) => { a.visible = false; a.removeFromParent() }) }), men.length), tool = crowd(root, mould((g) => {
      for (const s of [-1, 1]) { const a = limb(kit, g, '#f2ead8', s); a.position.y = 0; a.rotation.set(-0.95, 0, -s * 0.35) } kit.rod(g, '#b98a58', [0, 0.02, 0.1], [0, -0.3, 0.26], 0.014); kit.box(g, '#8d9498', 0.1, 0.12, 0.014, 0, -0.42, 0.29); kit.box(g, '#b98a58', 0.085, 0.07, 0.02, 0, -0.33, 0.27)
    }), men.length); body.mesh.castShadow = true
    const near = (x: number, y: number) => { let d = 9; for (const s of at.strokes) for (let k = 0; k <= 24; k++) { const p = s.at(k / 24); d = Math.min(d, Math.hypot(p.x - x, p.y - y)) } return d }
    const lumps = men.flatMap((m, n) => m.strokes.flatMap((s, si) => Array.from({ length: Math.max(1, Math.round(s.long / 0.085)) }, (_, k) => { const u = (k + 0.5) / Math.max(1, Math.round(s.long / 0.085)), p = s.at(u), w = s.way(u), q = k % 2 ? 1 : -1, o = 0.14 + 0.03 * dice(k, n); return { x: p.x - w.y * o * q, y: p.y + w.x * o * q, from: p, d: m.line.starts[si] + u * s.long, m, big: 0.6 + 0.6 * dice(k, n + 9), n } }))).filter((l) => near(l.x, l.y) > 0.115)
    const clods = crowd(root, mould((g) => kit.ball(g, '#ffffff', 0.05, 0, 0, 0, 0.032)), lumps.length), EARTH = new T.Color('#7d5a40'), GRASS = new T.Color('#79a84c'), hue = new T.Color()

    // ---------- the man with the plan, and the gate ----------
    const boss = person(kit, root, '#23335c', { trousers: '#efe7d2', hat: '#23232b', tall: true, hair: '#c9c2b6' }, 0.8), plan = kit.live(boss.g, 0, 0.27, 0.17); kit.box(plan, '#fbf3dc', 0.26, 0.19, 0.008, 0, -0.09, 0); kit.box(plan, '#2b86b4', 0.2, 0.014, 0.014, 0, -0.06, 0); kit.ring(plan, '#2b86b4', 0.034, 0.007, 0.06, -0.02, 0).scale.z = 1.6; boss.arms.forEach((a, i) => a.rotation.set(-1.3, 0, i ? -0.25 : 0.25))
    const lock = kit.live(root), sluice = at.put(left + 0.12, LOW, 0.05), gate = [-1, 1].map((q) => { const o = kit.live(lock, 0, 0, q * 0.085); kit.box(o, '#37343b', 0.018, 0.15, 0.085, 0, 0, -q * 0.0425); kit.box(o, '#ffffff', 0.024, 0.016, 0.17, 0, 0.15, q * 0.01); return o }); lock.position.copy(sluice); lock.rotation.y = at.rad; for (const q of [-1, 1]) kit.box(lock, '#b8ad97', 0.24, 0.1, 0.05, 0, -0.03, q * 0.115); kit.area(lock, kit.water('#2b86b4', '#9ad3de'), [[-0.62, -0.2], [-0.02, -0.075], [-0.02, 0.075], [-0.62, 0.2]], { y: 0, h: 0.015, soft: false })
    const keeper = person(kit, root, '#f2ead8', { trousers: '#2f4f86', hair: '#6d4630', hat: '#26304a' }, 0.6)
    // ---------- the two of them ----------
    const boat = cruiser(kit, root), he = person(kit, boat, '#2f5f8a', { hair: '#6d4630', hat: '#f7f5ee', trousers: '#e9dfc8' }, 0.42), she = person(kit, boat, '#e2503c', { hair: '#e2c069', trousers: '#f4efe3' }, 0.42); he.g.position.set(-0.11, 0.068, 0); she.g.position.set(0.125, 0.068, 0)
    const cloud = kit.live(root); for (const [x, y, r] of [[-0.08, 0, 0.06], [0, 0.03, 0.08], [0.09, 0, 0.06], [0.02, -0.02, 0.06]]) kit.ball(cloud, '#4d4a5c', r, x, y, 0, r * 0.8); const bolt = kit.live(cloud); kit.cut(bolt, kit.lit('#ffd84a'), [[0.02, -0.03], [-0.03, -0.11], [0.0, -0.11], [-0.02, -0.18], [0.05, -0.09], [0.015, -0.09], [0.045, -0.03]], 0.012); cloud.rotation.y = at.rad
    const loop = pen(letters(at.strokes, 11), 0.02), p = V(), w = V(), e = new T.Euler(), q = new T.Quaternion(), a = V()
    /** How many letters the boat has come: along the ditch first, and then round the D for ever. */
    const way = (t: number) => (t < TURN ? ditch.long * (0.012 + 0.988 * part(t, SAIL, TURN) ** 1.08) : ditch.long + (t - TURN) * 1.75), spot = (d: number, out: T.Vector3) => { if (d < ditch.long) { const v = ditch.at(Math.max(0, d) / ditch.long); return out.set(v.x, v.y, 0) } return loop.at((d - ditch.long) % loop.long, out) }

    const dee = at.put(dx + 0.34, 0), mid = at.on(0, 0.1).toArray(), MARCH = '55:.5 60:1 60:.5 64:.5 62:.5 60:.5 67:1 64:.5 60:.5 62:1 59:.5 55:.5 60:1.5 55:.5 60:1 60:.5 64:.5 67:.5 69:.5 67:1 65:.5 62:.5 64:.5 62:.5 60:1.5'
    return {
      seconds: END,
      cues: [
        [0.7, () => sound.glide(1900, 2300, { dur: 0.22, vol: 0.06 })], [1.05, () => sound.glide(1900, 2500, { dur: 0.5, vol: 0.07 })],
        ...beat(GO + 0.3, 0.52, 14, (i) => { sound.hiss({ from: 900, to: 300, dur: 0.13, vol: 0.15 }); sound.note(i % 2 ? 40 : 43, { voice: 'wood', dur: 0.08, vol: 0.16 }) }), [GO + 0.3, () => sound.tune(MARCH, { bpm: 231, voice: 'brass', vol: 0.05 })],
        [DUG, () => sound.glide(1900, 2500, { dur: 0.4, vol: 0.06 })], [OPEN - 0.45, () => sound.glide(180, 120, { dur: 0.5, vol: 0.09, type: 'triangle' })], [OPEN, () => { sound.hiss({ from: 300, to: 1700, dur: 2.6, vol: 0.2 }); sparks.burst(sluice.clone().setY(sluice.y + 0.1), { n: 40, colors: ['#bfe6f0', '#ffffff'], up: 1.4, speed: 0.9, size: 0.035 }) }],
        ...TAP.map((_, i): Cue => [when(sides[i]) + 0.1, () => sound.note([60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84][i], { voice: 'glass', dur: 0.5, vol: 0.07 })]), [SAIL + 0.3, () => sound.tune('67:.4 67:.8', { bpm: 200, voice: 'brass', vol: 0.06 })],
        // Second time round.
        ...beat(TURN + 1.2, 0.3, 10, (i) => sound.glide(i % 2 ? 520 : 250, i % 2 ? 390 : 180, { dur: 0.17, vol: 0.055, type: 'triangle' })), [16.9, () => sound.tune('60:.5 59:.5 58:.5 57:1.5', { bpm: 190, voice: 'brass', vol: 0.06 })], chord(sound, 17.4, [48, 55, 60, 64, 67], { dur: 1.3 }),
      ],
      shots: [
        { at: 0, turn: at.turn - 6, pitch: 17, near: 0.058, target: at.on(-5.75, 0.75, 0.28).toArray() }, { at: GO + 0.6, turn: at.turn - 2, pitch: 22, near: 0.09, target: at.on(-5.3, 0.2, 0.2).toArray() }, { at: 5, turn: at.turn, pitch: 34, near: 0.24, target: at.on(-2.6, 0.1, 0.1).toArray() }, { at: 8, turn: at.turn, pitch: 50, near: 0.37, target: mid }, { at: DUG - 0.1, turn: at.turn, pitch: 50, near: 0.37, target: mid },
        { at: OPEN - 0.1, turn: at.turn - 8, pitch: 30, near: 0.14, target: at.on(-5.6, 0.6, 0.1).toArray() }, { at: SAIL + 0.4, turn: at.turn - 4, pitch: 32, near: 0.16, target: at.on(-3.6, 0.5, 0.1).toArray() }, { at: TURN - 0.1, turn: at.turn, pitch: 36, near: 0.14, target: dee.clone().add(V(-0.2, 0.05, 0)).toArray() }, { at: 16.2, turn: at.turn + 4, pitch: 36, near: 0.11, target: dee.toArray() }, { at: 17.7, turn: at.turn, pitch: 50, near: 0.37, target: mid }, { at: END, turn: at.turn, pitch: 50, near: 0.38, target: mid },
      ],
      light: (t) => ({ night: 0, sky: ['#6fb2e6', '#fdeec4'], sun: '#fff0c8', much: 0.6 * hold(t, 0, 1, END - 1, END) }),
      play(t) {
        const k = part(t, GO, DUG), rest = ramp(t, DUG, DUG + 0.6)
        men.forEach(({ line, trench, i, j }, n) => {
          const own = part(t, GO + 0.12 * ((i * 5 + j) % 4), DUG - 0.15 * ((i * 3 + j) % 4)), d = own * line.long, swing = (t * 1.92 + n * 0.13) % 1, busy = k > 0 && own < 1 ? 1 : 0; trench.shown(own > 0 ? d : -1)
          line.at(d, p); line.way(d, 0.12, w)
          // When it is done they stand beside it, and look at what they did.
          const x = p.x, y = p.y, side = j ? 1 : -1; at.put(lerp(x, sides[i] + (j ? 0.5 : 0.1), rest), lerp(y, LOW - 0.24 - 0.06 * (n % 3), rest), 0, a); a.y += 0.035 + 0.014 * busy * Math.abs(Math.sin(swing * Math.PI)) + 0.1 * hop((t * 1.9 + n * 0.23) % 1, 0, 1) * hold(t, OPEN + 0.4, OPEN + 0.8, 15, 15.6)
          const ahead = at.face(w.x, w.y), to = busy || rest < 0.01 ? ahead : lerp(ahead, at.rad + Math.PI + 0.1 * side + 0.35 * Math.sin(t * 3.3) * ramp(t, 15.5, 16), rest), size = 0.6 * S
          body.put(n, a, q.setFromEuler(e.set(0.28 * busy * Math.sin(swing * Math.PI), to, 0, 'YXZ')), size)
          a.y += 0.325 * size; const lift = busy ? -0.9 * hop(swing, 0.35, 1) : 0; tool.put(n, a, q.setFromEuler(e.set(lift - 1.5 * rest * hold(t, OPEN + 0.4, OPEN + 0.8, 15, 15.6) + 0.1, to + busy * 0.9 * hop(swing, 0.5, 1) * side, 0, 'YXZ')), size)
        }); body.send(); tool.send()
        lumps.forEach(({ x, y, from, d, m, big, n }, i) => { const own = part(t, GO + 0.12 * ((m.i * 5 + m.j) % 4), DUG - 0.15 * ((m.i * 3 + m.j) % 4)), late = (own * m.line.long - d) / m.line.long * (DUG - GO), f = part(late, 0, 0.35); at.put(lerp(from.x, x, f), lerp(from.y, y, f), 0, a); a.y += 0.05 + 0.3 * hop(f, 0, 1); clods.put(i, a, q.identity(), late > 0 ? big : 0); const g = ramp(t, when(sides[m.i]) + 0.4 + 0.5 * dice(i, n), when(sides[m.i]) + 1.2 + 0.5 * dice(i, n)); clods.tint(i, hue.copy(EARTH).lerp(GRASS, g)) }); clods.send()
        const cut = part(t, GO + 1.5, DUG); ditchMud.shown(cut > 0 ? cut * ditch.long : -1); tapMud.forEach((b, i) => b.shown(t > DUG - 0.9 + i * 0.05 ? taps[i].long * part(t, DUG - 0.9 + i * 0.05, DUG - 0.3 + i * 0.03) : -1))
        const front = part(t, OPEN, LAST); ditchWet.shown(front > 0 ? front * ditch.long : -1); tapWet.forEach((b, i) => { const s = when(sides[i] + TAP[i]); b.shown(t > s ? taps[i].long * part(t, s, s + 0.2) : -1) }); flood.forEach(({ line, water }, i) => { const s = i < 11 ? when(sides[i] + TAP[i]) + 0.2 : LAST; water.shown(t > s ? line.long * part(t, s, s + 0.9) : -1) })
        const open = ramp(t, OPEN - 0.45, OPEN + 0.15); gate.forEach((o, i) => (o.rotation.y = (i ? 1 : -1) * 1.45 * open)); at.put(left + 0.1, LOW - 0.3, 0, p); keeper.g.position.copy(p); keeper.g.rotation.y = at.rad + Math.PI + 0.3; keeper.arms.forEach((o) => (o.rotation.x = -1.4 + 0.4 * Math.sin(t * 9) * hold(t, OPEN - 0.5, OPEN - 0.4, OPEN, OPEN + 0.2)))
        // He walks along with the plan, and in the end he turns it round.
        const walk = part(t, 3.2, 12.6), stop = ramp(t, 12.5, 12.9), flip = ramp(t, 16, 16.5); at.put(lerp(-at.wide / 2 + 0.05, dx + 0.95, walk), lerp(LOW - 0.42, LOW - 0.02, ramp(walk, 0.9, 1)), 0, p); boss.g.position.copy(p); boss.g.position.y += 0.025 * Math.abs(Math.sin(t * 9)) * (walk > 0 && walk < 1 ? 1 : 0); boss.g.rotation.y = lerp(lerp(at.rad + 0.5, at.face(1, 0), hold(t, 3, 3.4, 12.6, 12.7)), at.rad - 0.6, stop); plan.rotation.z = Math.PI * flip; boss.arms[1].rotation.x = -1.3 - 1.4 * hold(t, 0.5, 0.7, 1.5, 1.8); boss.g.rotation.z = 0.12 * hold(t, 16.6, 16.9, 18, 18.4)
        const d = way(t), row = hold(t, TURN + 1, TURN + 1.3, 18.3, 18.6); spot(d - 0.14, p); spot(d + 0.14, w); boat.visible = t > SAIL - 0.3; const size = pop(part(t, SAIL - 0.3, SAIL)); at.put((p.x + w.x) / 2, (p.y + w.y) / 2, 0.068, a); boat.position.copy(a); boat.position.y += 0.004 * Math.sin(t * 5); boat.rotation.y = at.along(w.x - p.x, w.y - p.y); boat.scale.setScalar(Math.max(0.01, 1.15 * size))
        he.g.rotation.y = Math.PI / 2 + 0.25 * Math.sin(t * 6) * row; she.g.rotation.y = lerp(Math.PI / 2, -Math.PI / 2, row); [...he.arms, ...she.arms].forEach((o, i) => { const mine = (Math.sin(t * 5) > 0) === i < 2; o.rotation.set(-0.3 - row * (mine ? 1.7 + 0.6 * Math.sin(t * 15 + i) : 0.3), 0, (i % 2 ? 1 : -1) * row * (mine ? 0.5 : 0)) })
        cloud.position.copy(a); cloud.position.y += 0.5; show(cloud, row * (1.1 + 0.1 * Math.sin(t * 9))); bolt.visible = Math.sin(t * 7) > 0.3
      },
    }
  },
})
