import * as T from 'three'
import { TAU, boing, dice, hold, hop, lerp, part, ramp } from '@/engine/ease'
import { dots, spell } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, beat, chord, crowd, follow, mould } from '@/engine/stagecraft'
import { LINE, clear, eyeOf, facing, footing, seen, worker, writer } from '../stage'

export const title = 'A pinch too much salt'
/** Big enough to be seen, and one letter after the other where there is dry land for it: how far each is moved aside, and its middle. */
const SIZE = 2.25, SPOTS = [[-2.2, -3.1], [-2, -2.9], [-2, -3.3], [-2, -3.5], [0, 0], [-2.2, -3.7], [-2.2, -4.3], [0, 0], [-0.2, -4.5], [-0.4, -4.1], [-0.6, -3.5], [-0.8, -2.9], [-1, -2.3], [-1.2, -2.1], [-1.4, -1.9]]
const PITCH = 45, NEAR = 0.75, AIM: [number, number, number] = [-1.4, 0, -1.4]
/** On the green in front of Trollkirka, where a stream comes out of the mountain. */
const BENCH = [-5.45, 3.62], POOL = V(-4.23, 0.33, 4.2)

export default defineFinale({
  text: 'Before a cod may call itself klippfisk it is salted and left in a pile for about a month. Then it is washed in the sea, and salted again. Only after that does it get to lie in the sun. Nobody has ever complained that it was bland.',
  source: 'https://no.wikipedia.org/wiki/Klippfisk',

  // The biggest cod gets far too much salt. A gull takes it for a flight along the whole coast, over eight women who lay out the others on every bit of dry land. Then it tastes it. The big one lands where the last letter was missing its foot, and the gull drinks the stream of Trollkirka dry.
  show(stage) {
    const { kit, root, sound, sparks } = stage, GRAB = 2.75, LAY = 2.7, LAID = 9.4, TASTE = 9.3, DROP = 10.35, SLAP = 11, DRINK = 13.6, EMPTY = 16.2, BURP = 16.5, END = 19.2
    clear(stage)
    const floor = footing(stage), look = seen(floor, eyeOf(AIM, PITCH, NEAR)), name = spell(LINE, stage, { L: [0.52, (p) => [p([0, 1], [0, 0]), p([0.08, 0], [0.56, 0])]] }), put = (letter: number, x: number, y: number, out = V()) => look(SPOTS[letter][0] + x * SIZE, SPOTS[letter][1] - y * SIZE, out)

    // ---------- fish ----------
    const cod = (g: T.Object3D) => {
      kit.area(g, '#a89a80', [[-0.26, -0.13], [-0.1, -0.165], [0.08, -0.08], [0.2, -0.035], [0.29, -0.09], [0.29, 0.09], [0.2, 0.035], [0.08, 0.08], [-0.1, 0.165], [-0.26, 0.13], [-0.2, 0]], { h: 0.022, soft: false })
      kit.area(g, '#fbf3dd', [[-0.24, -0.115], [-0.1, -0.145], [0.08, -0.065], [0.19, -0.02], [0.27, -0.065], [0.27, 0.065], [0.19, 0.02], [0.08, 0.065], [-0.1, 0.145], [-0.24, 0.115], [-0.18, 0]], { y: 0.012, h: 0.022, soft: false }); kit.box(g, '#dcc9a2', 0.32, 0.008, 0.014, -0.02, 0.032, 0)
    }
    const foot = name.strokes[name.strokes.length - 1], goal = put(14, foot.at(0.5).x - 0.06, foot.at(0.5).y), LONG = (foot.long * SIZE) / 0.5; goal.y = Math.max(...[-0.5, -0.25, 0, 0.25, 0.5].map((x) => floor(goal.x + x, goal.z))) + 0.12
    const whopper = kit.live(root), salted = kit.live(whopper); cod(whopper); kit.ball(salted, '#ffffff', 0.12, -0.07, 0.03, 0, 0.07, 0.1); for (let i = 0; i < 9; i++) kit.ball(salted, '#ffffff', 0.012 + 0.008 * dice(i), -0.2 + 0.05 * i, 0.035, 0.06 * Math.sin(i * 2.2), 0.016, 0.03)

    // ---------- eight who lay them out ----------
    const COATS = ['#b8483a', '#3f6f9e', '#5d8a55', '#c98f35', '#7d5a8c', '#3f8a8c', '#a8553f', '#50629a'], JOBS = [[0], [1, 2], [3], [5, 6], [8, 9], [10], [11, 12], [13, 14]], all = name.strokes.slice(0, -1)
    const crew = JOBS.map((letters, i) => { const strokes = all.filter((s) => letters.includes(s.letter)), pen = writer(strokes, LAY + i * 0.22, LAID - (7 - i) * 0.22), w = worker(kit, root, { coat: COATS[i], skirt: ['#3a4256', '#4d4038'][i % 2], apron: '#efe9da', scarf: ['#fbf6ea', '#e9c14a', '#c8443a'][i % 3], size: 1.05 }), hold = kit.live(w.g, 0, 0.24, 0.16); for (let k = 0; k < 3; k++) { const g = kit.group(hold, 0, k * 0.022, 0); g.rotation.y = Math.PI / 2; g.scale.setScalar(0.55); cod(g) }
      // Which letter she is at, and where to go when it is done: a step down, out of the way.
      const which = (d: number) => strokes[Math.max(0, pen.starts.findLastIndex((a) => a <= d + 0.001))].letter, last = strokes[strokes.length - 1].letter, xs = strokes.filter((s) => s.letter === last).map((s) => s.at(0.5).x), rest = last === 14 ? put(14, xs[0] + 1.05, -0.3) : put(last, xs[0] + 0.1, -0.82); return { w, pen, strokes, hold, which, rest } })
    const up = V(0, 1, 0), tilt = (p: T.Vector3) => { const e = 0.12, n = V(floor(p.x - e, p.z) - floor(p.x + e, p.z), 2 * e, floor(p.x, p.z - e) - floor(p.x, p.z + e)).normalize().lerp(up, 0.35).normalize(); return new T.Quaternion().setFromUnitVectors(up, n) }
    const fish = crew.flatMap(({ pen, strokes }, c) => strokes.flatMap((s, i) => { const row = dots([s], 0.07); return row.map((d, k) => { const at = pen.starts[i] + ((k + 0.5) / row.length) * s.long, p = put(s.letter, d.x, d.y), wet = p.y < 0.02, turn = d.turn + Math.PI / 2 + (k % 2 ? Math.PI : 0) + (dice(k, c) - 0.5) * 0.16; if (wet) p.y = 0.1; else p.y += 0.05; return { c, when: pen.when(at), p, wet, i: k, q: (wet ? new T.Quaternion() : tilt(p)).multiply(new T.Quaternion().setFromAxisAngle(up, turn)) } }) }))
    // Where a fjord is in the way they lie on the skerries.
    for (const f of fish) if (f.wet) kit.disk(root, '#8f938f', 0.2, 0.12, f.p.x, -0.04, f.p.z, 0.15, 7)
    const rows = crowd(root, mould(cod), fish.length); rows.mesh.receiveShadow = rows.mesh.castShadow = true

    // ---------- the bench and the salt ----------
    const K = 0.62, set = kit.live(root, BENCH[0], floor(BENCH[0], BENCH[1]) + 0.01, BENCH[1]); set.scale.setScalar(K)
    for (const x of [-0.7, 0, 0.7]) { kit.box(set, '#9a7450', 0.09, 0.05, 0.8, x, 0.36, 0); for (const z of [-0.3, 0.3]) kit.rod(set, '#7d5c3e', [x, 0.37, z * 0.8], [x, 0, z * 1.2], 0.035) }
    kit.box(set, '#a8825a', 0.62, 0.3, 0.42, -0.25, 0, -0.8)
    const sack = kit.group(set, 0.75, 0, -0.85); kit.lathe(sack, '#d9c9a4', [[0, 0], [0.34, 0], [0.38, 0.25], [0.3, 0.55], [0.34, 0.66], [0.27, 0.62], [0, 0.6]]); kit.ball(sack, '#ffffff', 0.27, 0, 0.6, 0, 0.13)
    const salter = worker(kit, set, { coat: '#c8443a', skirt: '#3a4256', apron: '#ffffff', scarf: '#fbf6ea', size: 1.7 }), spade = kit.live(salter.g), load = kit.live(spade, 0, 0.03, 0.5); kit.rod(spade, '#8a6846', [0, 0, -0.16], [0, 0, 0.4], 0.016); kit.box(spade, '#8d969e', 0.17, 0.02, 0.22, 0, -0.01, 0.48); kit.ball(load, '#ffffff', 0.1, 0, 0, 0, 0.07, 0.1)

    // ---------- the stream, which somebody will need ----------
    const bed = [[0.0, 0.28], [-0.03, 0.17], [-0.06, 0.12], [-0.08, 0.1], [-0.06, 0.1], [-0.04, 0.1], [-0.03, 0.1], [-0.05, 0.1], [-0.07, 0.1]].map(([dx, r], i) => { const g = kit.live(root, POOL.x + dx, POOL.y + 0.01 + i * 0.0006, POOL.z - (i ? 0.16 + i * 0.105 : 0)); kit.disk(g, i % 2 ? '#8a7a62' : '#94836a', r * 1.06, 0.008, 0, 0, 0, r * 1.06, 12); return g }), puddle = kit.live(root, POOL.x, POOL.y + 0.012, POOL.z); kit.disk(puddle, '#6cc4dd', 0.29, 0.012, 0, 0, 0, 0.29, 16)

    // ---------- the gull ----------
    const gull = kit.live(root), belly = kit.live(gull), head = kit.live(gull, 0.4, 0.16, 0), jaw = kit.live(head, 0.12, -0.03, 0), eyes = kit.live(head), feet = kit.live(gull), tongue = kit.live(jaw)
    kit.ball(belly, '#fdfdfb', 0.42, 0, 0, 0, 0.23, 0.24); kit.cone(gull, '#fdfdfb', 0.14, 0.4, -0.3, 0.02, 0, 8).rotation.z = Math.PI / 2; kit.ball(head, '#fdfdfb', 0.18, 0, 0, 0, 0.17, 0.16); kit.cone(head, '#f2b233', 0.065, 0.27, 0.13, 0.01, 0, 8).rotation.z = -Math.PI / 2; kit.cone(jaw, '#dd9a20', 0.05, 0.21, 0, 0, 0, 8).rotation.z = -Math.PI / 2; kit.ball(head, '#d8402f', 0.025, 0.31, -0.02, 0); kit.ball(tongue, '#e0506a', 0.1, 0.17, -0.02, 0, 0.018, 0.035)
    for (const s of [-1, 1]) { const e = kit.live(eyes, 0.08, 0.07, s * 0.12); kit.ball(e, '#ffffff', 0.055); kit.ball(e, '#16141c', 0.028, 0.035, 0, s * 0.022); kit.rod(feet, '#f2b233', [0, -0.18, s * 0.09], [0.02, -0.44, s * 0.09], 0.022); kit.ball(feet, '#f2b233', 0.08, 0.05, -0.44, s * 0.09, 0.016, 0.06) }
    const wings = [-1, 1].map((s) => { const w = kit.live(gull, 0, 0.1, s * 0.18), tip = kit.live(w, -0.02, 0, s * 0.62); kit.area(w, '#b9c4cd', [[-0.2, 0], [0.2, 0], [0.17, s * 0.66], [-0.17, s * 0.66]], { h: 0.035, soft: false }); kit.area(tip, '#b9c4cd', [[-0.15, 0], [0.19, 0], [0.02, s * 0.5], [-0.17, s * 0.4]], { h: 0.03, soft: false }); kit.area(tip, '#22242e', [[-0.165, s * 0.36], [0.07, s * 0.36], [-0.12, s * 0.72]], { h: 0.034, soft: false }); return { w, tip, s } })
    const lift = V(BENCH[0], set.position.y + 0.41 * K, BENCH[1]), GULL = 0.72, BIG = LONG, stand = V(POOL.x + 0.5, floor(POOL.x + 0.5, POOL.z) + 0.47 * GULL, POOL.z + 0.02), over = V(goal.x + 0.1, 3.3, goal.z + 0.1)
    // Out over the land and along the coast, from the first letter to the last.
    const way = new T.CatmullRomCurve3([lift.clone().add(V(-0.1, 0.55, 0)), V(-8, 2, 2.6), V(-13, 2.7, 0.4), V(-14.6, 2.9, -1.8), V(-11, 2.8, -3), V(-4, 2.7, -3.4), V(4, 2.8, -3.6), V(10, 3, -2.8), over], false, 'centripetal'), sail = (t: number) => { const k = part(t, GRAB, TASTE); return way.getPointAt(k * k * (3 - 2 * k) * 0.35 + k * 0.65) }
    const q = new T.Quaternion(), e = new T.Euler(), p = V()
    const slap = (at: number, v: number): Cue => [at, () => { sound.hiss({ from: 900, to: 260, dur: 0.12, vol: v }); sound.note(43, { voice: 'wood', dur: 0.12, vol: v * 0.7 }) }]
    const B = 60 / 132, SONG = '67:1 72:1 72:.5 74:.5 76:1 74:.5 72:.5 74:1 67:1 69:1 72:1 71:.5 69:.5 67:1'
    const salt = (at: number, n: number): Cue => [at, () => { sound.hiss({ from: 5200, to: 3000, dur: 0.3, vol: 0.09 }); sparks.burst(lift.clone().add(V(0, 0.45, 0)), { n, colors: ['#ffffff'], up: 0.4, speed: 0.4, size: 0.02, life: 0.7, spread: 0.2 }) }]
    return {
      seconds: END,
      cues: [
        salt(0.75, 30), salt(1.35, 40), salt(1.95, 60), salt(2.35, 70), ...[0.55, 1.15, 1.75].map((s, i): Cue => [s, () => sound.note(60 + i * 4, { voice: 'wood', dur: 0.12, vol: 0.12 })]),
        [GRAB - 0.6, () => sound.glide(1500, 850, { dur: 0.3, type: 'triangle', vol: 0.08 })], [GRAB, () => { sound.hiss({ from: 500, to: 1600, dur: 0.4, vol: 0.13 }); sound.glide(300, 800, { dur: 0.5, vol: 0.06 }) }], [GRAB + 0.25, () => { sound.note(74, { voice: 'brass', dur: 0.12, vol: 0.07 }); sound.note(70, { voice: 'brass', dur: 0.25, vol: 0.07, delay: 0.14 }) }],
        // A working song, made up for this, in time with the fish.
        [LAY + 0.4, () => sound.tune(SONG, { bpm: 132, voice: 'organ', vol: 0.055 })], ...beat(LAY + 0.4, B / 2, 26, (i) => { sound.hiss({ from: 1100, to: 420, dur: 0.06, vol: i % 2 ? 0.05 : 0.09 }); if (i % 2 === 0) sound.note([48, 55, 52, 55][(i / 2) % 4], { voice: 'wood', dur: 0.15, vol: 0.1 }) }),
        ...[0, 0.17, 0.34].map((d): Cue => [TASTE + d, () => sound.note(76, { voice: 'wood', dur: 0.06, vol: 0.13 })]), [TASTE + 0.55, () => sound.glide(420, 1700, { dur: 0.4, type: 'sawtooth', vol: 0.05 })], [DROP, () => sound.glide(1700, 240, { dur: SLAP - DROP, vol: 0.09 })],
        slap(SLAP, 0.3), [SLAP, () => sparks.burst(goal.clone().setY(goal.y + 0.2), { n: 110, colors: ['#ffffff'], up: 1.6, speed: 2, size: 0.05, spread: 0.7 })], chord(sound, SLAP + 0.12, [48, 55, 60, 64, 67, 72], { dur: 2.2 }), [SLAP + 0.12, () => sound.tune('72:.5 76:.5 79:.5 84:1.5', { bpm: 230, voice: 'brass', vol: 0.07 })],
        ...beat(DRINK + 0.15, 0.24, 10, (i) => { sound.glide(170 + i * 16, 320 + i * 24, { dur: 0.13, vol: 0.13 }) }), [EMPTY + 0.02, () => sound.hiss({ from: 2500, to: 900, dur: 0.25, vol: 0.09 })], [BURP, () => sound.glide(130, 60, { dur: 0.5, type: 'sawtooth', vol: 0.1 })], [BURP + 0.75, () => sound.tune('67:.5 72:.5 76:1', { bpm: 200, voice: 'wood', vol: 0.13 })],
      ],
      shots: [
        { at: 0, turn: 8, pitch: 24, near: 0.09, target: [BENCH[0] + 0.35, 0.75, BENCH[1] - 0.2] }, { at: GRAB - 0.2, turn: 6, pitch: 25, near: 0.1, target: [BENCH[0] + 0.3, 0.8, BENCH[1] - 0.2] },
        ...follow(sail, GRAB + 0.35, TASTE - 0.5, (t) => ({ turn: 0, pitch: lerp(30, 38, part(t, GRAB, 5)), near: lerp(0.18, 0.34, ramp(t, GRAB, 4.6)), off: [0.4, -1.2, 0.4] })), { at: TASTE + 0.15, turn: 4, pitch: 26, near: 0.17, target: [over.x - 0.3, over.y - 0.6, over.z] }, { at: DROP, turn: 4, pitch: 26, near: 0.17, target: [over.x - 0.3, over.y - 0.9, over.z] },
        { at: SLAP + 0.5, turn: 0, pitch: PITCH, near: NEAR, target: AIM }, { at: DRINK - 1.1, turn: 0, pitch: PITCH, near: NEAR, target: AIM }, { at: DRINK + 0.3, turn: 6, pitch: 27, near: 0.09, target: [POOL.x + 0.1, 0.6, POOL.z - 0.35] }, { at: BURP + 0.6, turn: 6, pitch: 27, near: 0.095, target: [POOL.x + 0.1, 0.6, POOL.z - 0.35] }, { at: BURP + 1.9, turn: 0, pitch: PITCH, near: NEAR, target: AIM }, { at: END, turn: 0, pitch: PITCH, near: NEAR + 0.01, target: AIM },
      ],
      light: (t) => ({ night: 0, sky: ['#3f9be0', '#e9f6f4'], sun: '#fff3d0', much: 0.8 * hold(t, 0, 0.8, END - 0.8, END) }),
      play(t) {
        // Salt, more salt, and the rest of the bucket.
        const throws = [0.6, 1.2, 1.8, 2.25], dig = throws.reduce((v, s) => v + hold(t, s - 0.3, s, s + 0.12, s + 0.3), 0), k = Math.min(1, dig), busy = 1 - ramp(t, GRAB, GRAB + 0.2), fist = hold(t, GRAB + 0.1, GRAB + 0.3, 5, 5.4)
        salter.g.position.set(-0.25, 0.3, -0.75); salter.g.rotation.set(0.12 * k * busy, 0.9 * (1 - k) * busy, 0); spade.position.set(0.03, 0.27, 0.13); spade.rotation.set(lerp(0.5, -0.15, k), 0, k * busy * 2.2 * ramp(k, 0.6, 1)); load.visible = k < 0.8 && t < 2.3; salter.armR.rotation.x = -0.9 - 0.4 * k; salter.armL.rotation.x = -0.9 - 0.4 * k - fist * (1.6 + 0.4 * Math.sin(t * 22)); salter.armL.rotation.z = 0.35 * (1 - fist); salter.armR.rotation.z = -0.35; salter.head.rotation.x = -0.5 * fist
        const heap = throws.reduce((v, s) => v + 0.25 * ramp(t, s, s + 0.25), 0); salted.visible = heap > 0.01; salted.scale.set(0.6 + 0.45 * heap, 0.3 + 0.9 * heap, 0.6 + 0.45 * heap).multiplyScalar(Math.max(0.01, 1 - ramp(t, SLAP - 0.05, SLAP + 0.15))) // it flies off when the fish lands
        crew.forEach(({ w, pen, hold: arms, which, rest }, i) => {
          const far = pen.far(t), d = Math.min(pen.long, far + 0.12), at = pen.at(d), moving = t > LAY && far < pen.long - 0.01, off = far >= pen.long - 0.01 ? ramp(t, LAID - (7 - i) * 0.22 + 0.1, LAID - (7 - i) * 0.22 + 0.8) : 0; put(which(far), at.x, at.y, w.g.position); w.g.position.lerp(rest, off); w.g.position.y = Math.max(0.03, floor(w.g.position.x, w.g.position.z)) + Math.max(0, at.z) * 1.2 * (1 - off)
          const way = pen.way(Math.min(pen.long, far), 0.12); w.g.rotation.set(moving ? 0.55 : 0, moving ? Math.atan2(-way.x, way.y) : 0, 0, 'YXZ'); w.walk(t * 17 + i, moving || (off > 0 && off < 1) ? 0.6 : 0); if (moving) { w.armL.rotation.x = -0.9 - 0.5 * Math.max(0, Math.sin(t * 21 + i)); w.armR.rotation.x = -0.9 - 0.5 * Math.max(0, -Math.sin(t * 21 + i)) }
          arms.visible = moving; if (off === 1 && t < SLAP) facing(w.g, over.x, 6); w.head.rotation.x = off === 1 && t < SLAP ? -0.4 : 0; if (t > SLAP) { const joy = hold(t, SLAP, SLAP + 0.2, DRINK - 0.8, DRINK - 0.5) + hold(t, BURP + 1, BURP + 1.3, END, END + 1); w.g.position.y += 0.12 * joy * Math.abs(Math.sin(t * 9 + i * 0.6)); w.armL.rotation.x = w.armR.rotation.x = -2.7 * joy }
        })
        fish.forEach(({ c, when, p: home, q: turn, i }, n) => {
          const k = part(t, when - 0.18, when), far = home.distanceTo(goal), jolt = t > SLAP ? 0.14 * hop(t, SLAP + far * 0.025, SLAP + 0.25 + far * 0.025) : 0
          p.copy(home); if (k < 1) p.lerp(crew[c].w.g.position, (1 - k) * 0.7); p.y = Math.max(p.y, home.y) + 0.35 * (1 - k * k) + (i % 2) * 0.007 + jolt; rows.put(n, p, q.setFromEuler(e.set((1 - k) * 1.2, 0, 0)).premultiply(turn), k > 0 ? 0.74 : 0)
        }); rows.send()
        // The gull: down, off with it, along the coast, a bite, and then to the nearest water.
        const swoop = part(t, GRAB - 0.8, GRAB), fall = part(t, DROP, SLAP), fly = V(), home = ramp(t, DROP + 0.5, DRINK - 0.2)
        if (t < GRAB) fly.lerpVectors(p.set(-1.5, 4.2, 6), sail(GRAB), 1 - (1 - swoop) ** 1.6); else if (t < DROP + 0.5) { fly.copy(sail(t)); fly.y += 0.07 * Math.sin(t * 9) } else { fly.lerpVectors(over, stand, home); fly.y += 1.2 * hop(home, 0, 1) }
        const sat = t > DRINK - 0.2, sip = hold(t, DRINK, DRINK + 0.2, EMPTY, EMPTY + 0.25), full = ramp(t, DRINK + 0.2, EMPTY); gull.visible = t > GRAB - 0.8; gull.position.copy(fly); gull.scale.setScalar(GULL)
        const a = sail(t), b = sail(t + 0.08).sub(a), course = t < GRAB ? 2.6 : t < TASTE ? Math.atan2(-b.z, b.x || 0.01) : t < DROP + 0.5 ? 0 : sat ? Math.PI : Math.PI - 0.2; gull.rotation.set(0, course, -0.55 * sip * (sat ? 1 : 0), 'YXZ')
        const chew = hold(t, TASTE - 0.1, TASTE + 0.05, TASTE + 0.45, TASTE + 0.55), yuck = hold(t, TASTE + 0.55, TASTE + 0.7, DRINK - 0.2, DRINK); head.rotation.z = -1.15 * chew + 0.35 * yuck - 0.75 * sip; head.rotation.x = 0.55 * yuck * Math.sin(t * 34); eyes.children.forEach((e) => e.scale.setScalar(1 + 0.95 * yuck)); jaw.rotation.z = -0.75 * yuck - 0.3 * Math.abs(Math.sin(t * 20)) * chew - 0.2 * Math.abs(Math.sin(t * 13)) * sip; tongue.visible = yuck > 0.3; tongue.rotation.z = -0.35 * yuck
        belly.scale.set(1 + 0.3 * full, 1 + 1.3 * full, 1 + 1.5 * full); belly.position.y = 0.16 * full; const burp = boing(t, BURP, 26, 4); gull.position.y += 0.06 * Math.abs(burp) + 0.1 * full; head.position.y = 0.16 + 0.14 * full; head.scale.setScalar(1 + 0.12 * burp); if (t > BURP - 0.05 && t < BURP + 0.45) jaw.rotation.z = -0.8 * hold(t, BURP - 0.05, BURP + 0.03, BURP + 0.3, BURP + 0.45)
        const flap = Math.sin(t * (t < GRAB ? 14 : t < TASTE ? 15 : 22)); wings.forEach(({ w, tip, s }) => { if (sat) { const f = ramp(t, DRINK - 0.2, DRINK); w.scale.z = tip.scale.z = 1 - 0.42 * f; w.rotation.set(s * 0.3 * f, -s * 1.42 * f, 0); w.position.z = s * (0.18 + 0.2 * full); tip.rotation.set(0, -s * 0.2 * f, 0) } else { w.scale.z = tip.scale.z = 1; w.position.z = s * 0.18; w.rotation.set(-s * 0.55 * flap, 0, 0); tip.rotation.set(-s * 0.35 * Math.sin(t * 15 - 0.8), 0, 0) } }); feet.rotation.z = sat ? 0.55 * sip : -0.9
        const grow = lerp(1, BIG, ramp(t, GRAB, GRAB + 0.8)); whopper.scale.set(grow, grow * 0.45, grow * 0.72)
        if (t < GRAB) { whopper.position.copy(lift); whopper.rotation.set(0, 0, 0) } else if (t < DROP) { whopper.position.copy(fly).add(p.set(0, -0.36, 0)); whopper.rotation.set(0.12 * Math.sin(t * 8), course, 0.08 * Math.sin(t * 6), 'YXZ') } else { whopper.position.lerpVectors(p.copy(over).add(V(0, -0.36, 0)), goal, fall); whopper.position.y = lerp(over.y - 0.36, goal.y, fall * fall); whopper.rotation.set((TAU * 2 + 0.45) * fall, 0, 0, 'YXZ'); whopper.position.y += 0.1 * Math.abs(boing(t, SLAP, 14, 6)) }
        // What was a stream.
        bed.forEach((g, i) => { const k = ramp(t, DRINK + 0.3 + i * 0.22, DRINK + 0.7 + i * 0.22); g.visible = t > DRINK && k > 0; g.scale.set(Math.max(0.01, i ? k : 1), 1, Math.max(0.01, i ? k : 1)) }); puddle.visible = t > DRINK && full < 0.98; puddle.scale.set(Math.max(0.01, 1 - full), 1, Math.max(0.01, 1 - full))
      },
    }
  },
})
