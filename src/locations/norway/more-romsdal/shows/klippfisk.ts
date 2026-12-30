import * as T from 'three'
import { TAU, boing, dice, hold, hop, lerp, part, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import { dots } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, beat, chord, crowd, mould, onLand } from '@/engine/stagecraft'
import { NAME, clear, facing, worker, writer } from '../stage'

export const title = 'A pinch too much salt'
const TOP = 0.3, MID: [number, number] = [0, 14.5], WIDE = 13.8, BENCH = [-4.7, 18.75], TUB = [1.7, 18.7], SLASH = 2

export default defineFinale({
  text: 'Before a cod may call itself klippfisk it is salted and left in a pile for about a month. Then it is washed in the sea, and salted again. Only after that does it get to lie in the sun. Nobody has ever complained that it was bland.',
  source: 'https://no.wikipedia.org/wiki/Klippfisk',

  // The biggest cod gets far too much salt. The others are laid out on the rocks as the name, and the big one is to be the stroke through the Ø. A gull wants it first, and changes its mind.
  show(stage) {
    const { kit, root, sound, sparks } = stage, LAY = 2.7, LAID = 9, LIFT = 8.3, GRAB = 9.9, TASTE = 11.2, DROP = 12.35, SLAP = 13.05, DRINK = 14.3, END = 18.9
    clear(stage)
    const name = onLand(stage, NAME, () => TOP + 0.03, { at: MID, wide: WIDE }), size = name.size

    // ---------- a bare rock in the sea ----------
    const rim = (w: number, d: number, seed: number): P2[] => Array.from({ length: 26 }, (_, i) => { const a = (i / 26) * TAU, k = 1 + 0.05 * (dice(i, seed) - 0.5) * 2, e = (v: number) => Math.sign(v) * Math.abs(v) ** 0.55; return [(e(Math.cos(a)) * w * k) / 2, 15.65 + (e(Math.sin(a)) * d * k) / 2] })
    kit.area(root, kit.glass('#8fd6dc', 0.5), rim(17.6, 9.9, 1), { y: -0.01, h: 0.03 }); kit.area(root, '#5f5d5c', rim(16.7, 9.1, 2), { y: -0.3, h: 0.44 }); kit.area(root, '#7a7672', rim(16.2, 8.7, 3), { y: -0.3, h: 0.3 + TOP })
    for (let i = 0; i < 16; i++) { const x = (dice(i, 1) - 0.5) * 14.6, z = 11.8 + dice(i, 2) * 7.4, m = kit.box(root, i % 2 ? '#6d6966' : '#86827c', 0.7 + dice(i, 3) * 1.4, 0.012, 0.05 + 0.05 * dice(i, 4), x, TOP - 0.004, z); m.rotation.y = 0.25 + 0.3 * (dice(i, 5) - 0.5) }

    // ---------- fish ----------
    const cod = (g: T.Object3D) => {
      kit.area(g, '#a89a80', [[-0.26, -0.13], [-0.1, -0.165], [0.08, -0.08], [0.2, -0.035], [0.29, -0.09], [0.29, 0.09], [0.2, 0.035], [0.08, 0.08], [-0.1, 0.165], [-0.26, 0.13], [-0.2, 0]], { h: 0.022, soft: false })
      kit.area(g, '#fbf3dd', [[-0.24, -0.115], [-0.1, -0.145], [0.08, -0.065], [0.19, -0.02], [0.27, -0.065], [0.27, 0.065], [0.19, 0.02], [0.08, 0.065], [-0.1, 0.145], [-0.24, 0.115], [-0.18, 0]], { y: 0.012, h: 0.022, soft: false }); kit.box(g, '#dcc9a2', 0.32, 0.008, 0.014, -0.02, 0.032, 0)
    }
    const slash = name.strokes[SLASH], s0 = slash.at(0), s1 = slash.at(1), from = name.put(s0.x, s0.y), to = name.put(s1.x, s1.y), goal = from.clone().lerp(to, 0.5).setY(TOP + 0.09), lay = Math.atan2(-(to.z - from.z), to.x - from.x), LONG = from.distanceTo(to) / 0.55
    const whopper = kit.live(root), salted = kit.live(whopper); cod(whopper); whopper.scale.set(LONG, LONG * 0.42, LONG * 0.46); kit.ball(salted, '#ffffff', 0.12, -0.07, 0.03, 0, 0.07, 0.1); for (let i = 0; i < 9; i++) kit.ball(salted, '#ffffff', 0.012 + 0.008 * dice(i), -0.2 + 0.05 * i, 0.035, 0.06 * Math.sin(i * 2.2), 0.016, 0.03)

    // ---------- eight who lay them out ----------
    // Each has a letter or two. They go backwards, like somebody planting potatoes.
    const COATS = ['#b8483a', '#3f6f9e', '#5d8a55', '#c98f35', '#7d5a8c', '#3f8a8c', '#a8553f', '#50629a'], all = name.strokes.map((s, i) => ({ s, i })).filter(({ i }) => i !== SLASH), JOBS = [[0], [1], [2, 3], [5], [7, 8], [9], [10, 11], [12, 13]]
    const crew = JOBS.map((letters, i) => { const strokes = all.filter(({ s }) => letters.includes(s.letter)).map(({ s }) => s), pen = writer(strokes, LAY + i * 0.09, LAID - (7 - i) * 0.06), w = worker(kit, root, { coat: COATS[i], skirt: ['#3a4256', '#4d4038'][i % 2], apron: '#efe9da', scarf: ['#fbf6ea', '#e9c14a', '#c8443a'][i % 3], size: 1.45 }), hold = kit.live(w.g, 0, 0.24, 0.16); for (let k = 0; k < 3; k++) { const g = kit.group(hold, 0, k * 0.022, 0); g.rotation.y = Math.PI / 2; g.scale.setScalar(0.55); cod(g) } return { w, pen, strokes, hold } })
    const fish = crew.flatMap(({ pen, strokes }, c) => strokes.flatMap((s, i) => { const all = dots([s], 0.088); return all.map((d, k) => { const at = pen.starts[i] + ((k + 0.5) / all.length) * s.long; return { c, when: pen.when(at), p: name.put(d.x, d.y), turn: d.turn + Math.PI / 2 + (k % 2 ? Math.PI : 0) + (dice(k, c) - 0.5) * 0.16, i: k } }) }))
    const rows = crowd(root, mould(cod), fish.length); rows.mesh.receiveShadow = true

    // ---------- the bench, the salt and the tub ----------
    const bench = kit.live(root, BENCH[0], TOP, BENCH[1]); for (const x of [-1, 0, 1]) { kit.box(bench, '#9a7450', 0.09, 0.05, 1, x, 0.36, 0); for (const z of [-0.36, 0.36]) kit.rod(bench, '#7d5c3e', [x, 0.37, z * 0.8], [x, 0, z * 1.2], 0.035) }
    const step = kit.group(root, BENCH[0] - 0.35, TOP, BENCH[1] - 0.85); kit.box(step, '#a8825a', 0.62, 0.3, 0.42); kit.box(step, '#8a6846', 0.64, 0.03, 0.44, 0, 0.14, 0)
    const sack = kit.group(root, BENCH[0] + 0.75, TOP, BENCH[1] - 0.95); kit.lathe(sack, '#d9c9a4', [[0, 0], [0.34, 0], [0.38, 0.25], [0.3, 0.55], [0.34, 0.66], [0.27, 0.62], [0, 0.6]]); kit.ball(sack, '#ffffff', 0.27, 0, 0.6, 0, 0.13)
    const salter = worker(kit, root, { coat: '#c8443a', skirt: '#3a4256', apron: '#ffffff', scarf: '#fbf6ea', size: 1.6 }), spade = kit.live(salter.g), load = kit.live(spade, 0, 0.03, 0.5); kit.rod(spade, '#8a6846', [0, 0, -0.16], [0, 0, 0.4], 0.016); kit.box(spade, '#8d969e', 0.17, 0.02, 0.22, 0, -0.01, 0.48); kit.ball(load, '#ffffff', 0.1, 0, 0, 0, 0.07, 0.1)
    const tub = kit.live(root, TUB[0], TOP, TUB[1]); kit.disk(tub, '#a8825a', 0.42, 0.42, 0, 0, 0, 0.5, 18); for (const y of [0.08, 0.3]) kit.disk(tub, '#5d5f66', 0.44 + y * 0.18, 0.035, 0, y, 0, 0.45 + y * 0.18, 18); kit.disk(tub, '#54422f', 0.45, 0.01, 0, 0.42, 0); const water = kit.live(tub); kit.disk(water, '#6fc3dc', 0.44, 0.012, 0, 0.425, 0)
    const bearers = [0, 1, 2].map((i) => worker(kit, root, { coat: ['#3f8a8c', '#c98f35', '#7d5a8c'][i], skirt: '#4d4038', apron: '#efe9da', scarf: ['#c8443a', '#fbf6ea', '#e9c14a'][i], size: 1.55 })), pail = kit.live(root); kit.disk(pail, '#8d969e', 0.12, 0.24, 0, 0, 0, 0.16, 14); kit.disk(pail, '#6fc3dc', 0.14, 0.01, 0, 0.22, 0)

    // ---------- the gull ----------
    const gull = kit.live(root), belly = kit.live(gull), head = kit.live(gull, 0.4, 0.16, 0), jaw = kit.live(head, 0.12, -0.03, 0), eyes = kit.live(head), feet = kit.live(gull), tongue = kit.live(jaw)
    kit.ball(belly, '#fdfdfb', 0.42, 0, 0, 0, 0.23, 0.24); kit.cone(gull, '#fdfdfb', 0.14, 0.4, -0.3, 0.02, 0, 8).rotation.z = Math.PI / 2; kit.ball(head, '#fdfdfb', 0.18, 0, 0, 0, 0.17, 0.16); kit.cone(head, '#f2b233', 0.065, 0.27, 0.13, 0.01, 0, 8).rotation.z = -Math.PI / 2; kit.cone(jaw, '#dd9a20', 0.05, 0.21, 0, 0, 0, 8).rotation.z = -Math.PI / 2; kit.ball(head, '#d8402f', 0.025, 0.31, -0.02, 0); kit.ball(tongue, '#e0506a', 0.1, 0.17, -0.02, 0, 0.018, 0.035)
    for (const s of [-1, 1]) { const e = kit.live(eyes, 0.08, 0.07, s * 0.12); kit.ball(e, '#ffffff', 0.055); kit.ball(e, '#16141c', 0.028, 0.035, 0, s * 0.022); kit.rod(feet, '#f2b233', [0, -0.18, s * 0.09], [0.02, -0.44, s * 0.09], 0.022); kit.ball(feet, '#f2b233', 0.08, 0.05, -0.44, s * 0.09, 0.016, 0.06) }
    const wings = [-1, 1].map((s) => { const w = kit.live(gull, 0, 0.1, s * 0.18), tip = kit.live(w, -0.02, 0, s * 0.62); kit.area(w, '#b9c4cd', [[-0.2, 0], [0.2, 0], [0.17, s * 0.66], [-0.17, s * 0.66]], { h: 0.035, soft: false }); kit.area(tip, '#b9c4cd', [[-0.15, 0], [0.19, 0], [0.02, s * 0.5], [-0.17, s * 0.4]], { h: 0.03, soft: false }); kit.area(tip, '#22242e', [[-0.165, s * 0.36], [0.07, s * 0.36], [-0.12, s * 0.72]], { h: 0.034, soft: false }); return { w, tip, s } })
    const lift = V(BENCH[0], TOP + 0.45, BENCH[1]), held = V(BENCH[0] + 2.3, TOP + 0.87, BENCH[1] + 0.55), high = V(1.2, 6.1, 14.4), stand = V(TUB[0] + 0.85, TOP + 0.72, TUB[1] - 0.05), q = new T.Quaternion(), e = new T.Euler(), p = V()
    const slap = (at: number, v: number): Cue => [at, () => { sound.hiss({ from: 900, to: 260, dur: 0.12, vol: v }); sound.note(43, { voice: 'wood', dur: 0.12, vol: v * 0.7 }) }]
    const B = 60 / 132, SONG = '67:1 72:1 72:.5 74:.5 76:1 74:.5 72:.5 74:1 67:1 69:1 72:1 71:.5 69:.5 67:2'
    const salt = (at: number, n: number): Cue => [at, () => { sound.hiss({ from: 5200, to: 3000, dur: 0.3, vol: 0.09 }); sparks.burst([BENCH[0] - 0.25, TOP + 1.05, BENCH[1] - 0.1], { n, colors: ['#ffffff'], up: 0.5, speed: 0.5, size: 0.028, life: 0.7, spread: 0.3 }) }]
    return {
      seconds: END,
      cues: [
        salt(0.75, 30), salt(1.45, 40), salt(2.1, 60), salt(2.5, 70), ...[0.55, 1.25, 1.95].map((s, i): Cue => [s, () => sound.note(60 + i * 4, { voice: 'wood', dur: 0.12, vol: 0.12 })]),
        // A working song, made up for this, in time with the fish.
        [LAY, () => sound.tune(SONG, { bpm: 132, voice: 'organ', vol: 0.055 })], ...beat(LAY, B / 2, 27, (i) => { sound.hiss({ from: 1100, to: 420, dur: 0.06, vol: i % 2 ? 0.05 : 0.09 }); if (i % 2 === 0) sound.note([48, 55, 52, 55][(i / 2) % 4], { voice: 'wood', dur: 0.15, vol: 0.1 }) }),
        [GRAB - 0.75, () => { sound.glide(1500, 900, { dur: 0.25, type: 'triangle', vol: 0.08 }); sound.glide(1500, 850, { dur: 0.3, type: 'triangle', vol: 0.08, delay: 0.3 }) }], [GRAB, () => { sound.hiss({ from: 500, to: 1600, dur: 0.4, vol: 0.13 }); sound.glide(300, 800, { dur: 0.5, vol: 0.06 }) }],
        ...[0, 0.17, 0.34].map((d): Cue => [TASTE + d, () => sound.note(76, { voice: 'wood', dur: 0.06, vol: 0.13 })]), [TASTE + 0.65, () => sound.glide(420, 1700, { dur: 0.45, type: 'sawtooth', vol: 0.05 })], [DROP, () => sound.glide(1700, 240, { dur: SLAP - DROP, vol: 0.09 })],
        slap(SLAP, 0.3), [SLAP, () => sparks.burst(goal.clone().setY(TOP + 0.3), { n: 110, colors: ['#ffffff'], up: 1.6, speed: 2.2, size: 0.04, spread: 0.9 })], chord(sound, SLAP + 0.12, [48, 55, 60, 64, 67, 72], { dur: 2.2 }), [SLAP + 0.12, () => sound.tune('72:.5 76:.5 79:.5 84:1.5', { bpm: 230, voice: 'brass', vol: 0.07 })],
        ...beat(DRINK + 0.2, 0.24, 9, (i) => { sound.glide(170 + i * 16, 320 + i * 24, { dur: 0.13, vol: 0.13 }) }), [17.15, () => sound.glide(130, 70, { dur: 0.45, type: 'sawtooth', vol: 0.09 })], [17.65, () => sound.tune('67:.5 72:1', { bpm: 200, voice: 'wood', vol: 0.13 })],
      ],
      shots: [
        { at: 0, turn: 6, pitch: 20, near: 0.088, target: [BENCH[0] + 0.1, 0.95, BENCH[1] - 0.2] }, { at: 2.4, turn: 2, pitch: 22, near: 0.092, target: [BENCH[0] + 0.1, 0.95, BENCH[1] - 0.2] }, { at: 4.6, turn: -4, pitch: 38, near: 0.24, target: [-1.6, 0.4, 14.4] }, { at: 7.6, turn: 3, pitch: 50, near: 0.4, target: [0, 0.4, 14.9] },
        { at: GRAB - 0.5, turn: 5, pitch: 26, near: 0.15, target: [BENCH[0] + 1.4, 1.3, BENCH[1]] }, { at: GRAB + 0.1, turn: 5, pitch: 22, near: 0.17, target: [BENCH[0] + 2.4, 2.2, BENCH[1] - 0.6] }, { at: TASTE, turn: 4, pitch: 11, near: 0.115, target: [1.3, 5.9, 14.4] }, { at: DROP, turn: 2, pitch: 11, near: 0.115, target: [1.3, 5.9, 14.4] },
        { at: SLAP + 0.15, turn: 0, pitch: 54, near: 0.41, target: [0, 0.4, 14.8] }, { at: SLAP + 1.5, turn: 0, pitch: 54, near: 0.41, target: [0, 0.4, 14.8] }, { at: DRINK + 1, turn: -8, pitch: 20, near: 0.1, target: [TUB[0] + 0.3, 0.95, TUB[1]] }, { at: 17.1, turn: -8, pitch: 20, near: 0.1, target: [TUB[0] + 0.3, 0.95, TUB[1]] }, { at: END - 0.3, turn: 0, pitch: 50, near: 0.42, target: [0, 0.4, 15] },
      ],
      light: (t) => ({ night: 0, sky: ['#3f9be0', '#e9f6f4'], sun: '#fff3d0', much: 0.8 * hold(t, 0, 0.8, END - 0.8, END) }),
      play(t) {
        // Salt, more salt, and the rest of the bucket.
        const throws = [0.6, 1.3, 1.95, 2.4], dig = throws.reduce((v, s) => v + hold(t, s - 0.3, s, s + 0.12, s + 0.3), 0), k = Math.min(1, dig), busy = 1 - ramp(t, 3, 3.4)
        salter.g.position.set(BENCH[0] - 0.35, TOP + 0.3, BENCH[1] - 0.8); salter.g.rotation.set(0.12 * k * busy, 0.9 * (1 - k) * busy, 0); spade.position.set(0.03, 0.27, 0.13); spade.rotation.set(lerp(0.5, -0.15, k), 0, k * busy * 2.2 * ramp(k, 0.6, 1)); load.visible = k < 0.8 && t < 2.5; salter.armR.rotation.x = salter.armL.rotation.x = -0.9 - 0.4 * k; salter.armL.rotation.z = 0.35; salter.armR.rotation.z = -0.35
        const heap = throws.reduce((v, s) => v + 0.25 * ramp(t, s, s + 0.25), 0); salted.visible = heap > 0.01; salted.scale.set(0.6 + 0.45 * heap, 0.3 + 0.9 * heap, 0.6 + 0.45 * heap).multiplyScalar(Math.max(0.01, 1 - ramp(t, SLAP - 0.05, SLAP + 0.15))) // it flies off when the fish lands
        // The rows.
        crew.forEach(({ w, pen, hold: arms }, i) => {
          const d = Math.min(pen.long, pen.far(t) + 0.17), away = ramp(t, LAID + 0.1, LAID + 0.9), at = pen.at(d), z = at.z; name.put(at.x, at.y, 0, w.g.position); const way = pen.way(Math.min(pen.long, pen.far(t)), 0.12), moving = t > LAY && t < LAID
          w.g.position.x -= way.x * -0.1; w.g.position.y = TOP + 0.02 + Math.max(0, z) * 1.3
          if (moving) w.g.rotation.set(0.55, Math.atan2(-way.x, way.y), 0, 'YXZ'); else w.g.rotation.set(0.55 * (1 - ramp(t, LAID, LAID + 0.3)) * ramp(t, LAY - 0.4, LAY), lerp(Math.atan2(-way.x, way.y), 0, t < LAY ? 1 - ramp(t, LAY - 0.4, LAY) : ramp(t, LAID, LAID + 0.4)), 0, 'YXZ')
          w.walk(t * 17 + i, moving ? 0.6 : 0); if (moving) { w.armL.rotation.x = -0.9 - 0.5 * Math.max(0, Math.sin(t * 21 + i)); w.armR.rotation.x = -0.9 - 0.5 * Math.max(0, -Math.sin(t * 21 + i)) }
          arms.visible = t < LAID
          // Off the letters, so that they can be read: each to the nearest free bit of rock.
          if (away > 0) { const tx = i < 4 ? [-7.1, -6.3, 5.9, 6.7][i] : [-7.2, 5.2, 6.1, 7][i - 4], tz = i < 4 ? 13.2 : 18.4; w.g.position.lerp(p.set(tx, TOP, tz), away); if (away < 1) { w.g.rotation.y = Math.atan2(tx - w.g.position.x, tz - w.g.position.z); w.walk(t * 17, 0.8) } else facing(w.g, t < SLAP ? high.x : t < DRINK ? 0 : TUB[0], t < SLAP ? 20 : t < DRINK ? 22 : TUB[1] + 6) }
          const fist = hold(t, GRAB + 0.1 + i * 0.03, GRAB + 0.3 + i * 0.03, SLAP, SLAP + 0.2); if (fist > 0) w.armR.rotation.x = -2.6 * fist + 0.35 * Math.sin(t * 19 + i) * fist
          if (t > SLAP) { const joy = hold(t, SLAP, SLAP + 0.2, 14.6, 15); w.g.position.y += 0.14 * joy * Math.abs(Math.sin(t * 9 + i * 0.6)); w.armL.rotation.x = w.armR.rotation.x = -2.7 * joy }
        })
        fish.forEach(({ c, when, p: home, turn, i }, n) => {
          const k = part(t, when - 0.18, when), s = 0.76 * (size / 2.2), jolt = 0.12 * hop(t, SLAP + home.distanceTo(goal) * 0.03, SLAP + 0.25 + home.distanceTo(goal) * 0.03) * (t > SLAP ? 1 : 0)
          p.copy(home); if (k < 1) p.lerp(crew[c].w.g.position, (1 - k) * 0.7); p.y = home.y + 0.4 * (1 - k * k) + (i % 2) * 0.007 + jolt; rows.put(n, p, q.setFromEuler(e.set((1 - k) * 1.2, turn, 0, 'YXZ')), k > 0 ? s : 0)
        }); rows.send()
        // The big one: on the bench, on three shoulders, in the air, and then where it belongs.
        const up = ramp(t, LIFT, LIFT + 0.5), go = ramp(t, LIFT + 0.4, GRAB), fall = part(t, DROP, SLAP), rise = ramp(t, GRAB, TASTE - 0.1), carried = lift.clone().lerp(held, go); carried.z = lerp(lift.z, held.z, up); carried.y = lerp(lift.y, TOP + 0.87, up) + 0.03 * Math.sin(t * 16) * hold(t, LIFT + 0.4, LIFT + 0.6, GRAB - 0.1, GRAB)
        const swoop = part(t, GRAB - 0.95, GRAB), fly = V(); if (t < GRAB) fly.set(lerp(9, held.x - 0.2, swoop), lerp(6, held.y + 0.75, 1 - (1 - swoop) ** 2.2), lerp(12, held.z, swoop)); else if (t < DROP + 0.4) { fly.lerpVectors(p.set(held.x - 0.2, held.y + 0.75, held.z), high, rise); fly.y += 0.12 * Math.sin(t * 9) * rise } else { const k = ramp(t, DROP + 0.4, DRINK - 0.25); fly.lerpVectors(high, stand, k); fly.z += 1.3 * hop(k, 0, 1); fly.x += 1.2 * hop(k, 0, 1) }
        const sat = t > DRINK - 0.25, sip = hold(t, DRINK - 0.1, DRINK + 0.2, 16.6, 16.9), full = ramp(t, DRINK + 0.2, 16.6); gull.visible = t > GRAB - 0.95; gull.position.copy(fly); gull.scale.setScalar(1.35)
        const glide = t > DROP && !sat; gull.rotation.set(0, t < GRAB ? lerp(Math.PI - 0.4, Math.PI - 0.1, swoop) : sat ? Math.PI : lerp(Math.PI - 0.1, -0.35, ramp(t, GRAB, GRAB + 0.5)) + (glide ? ramp(t, DROP + 0.4, DRINK - 0.3) * (Math.PI + 0.35) : 0), t < GRAB ? -0.35 * (1 - swoop) : 0, 'YXZ'); gull.rotation.z -= 0.55 * sip * (sat ? 1 : 0)
        const chew = hold(t, TASTE - 0.1, TASTE + 0.05, TASTE + 0.5, TASTE + 0.6), yuck = hold(t, TASTE + 0.6, TASTE + 0.75, DRINK - 0.2, DRINK); head.rotation.z = -1.15 * chew + 0.35 * yuck - 0.75 * sip; head.rotation.x = 0.55 * yuck * Math.sin(t * 34); eyes.children.forEach((e) => e.scale.setScalar(1 + 0.95 * yuck)); jaw.rotation.z = -0.75 * yuck - 0.3 * Math.abs(Math.sin(t * 20)) * chew - 0.2 * Math.abs(Math.sin(t * 13)) * sip; tongue.visible = yuck > 0.3; tongue.rotation.z = -0.35 * yuck; head.rotation.y = 0
        belly.scale.set(1 + 0.15 * full, 1 + 0.75 * full, 1 + 0.9 * full); belly.position.y = 0.1 * full; const burp = boing(t, 17.15, 26, 4); gull.position.y += 0.06 * Math.abs(burp) + 0.09 * full; head.scale.setScalar(1 + 0.12 * burp); if (t > 17.1 && t < 17.6) jaw.rotation.z = -0.8 * hold(t, 17.1, 17.18, 17.45, 17.6)
        const flap = Math.sin(t * (t < GRAB ? 14 : rise < 1 ? 24 : 17)); wings.forEach(({ w, tip, s }) => { if (sat) { const f = ramp(t, DRINK - 0.25, DRINK); w.scale.z = tip.scale.z = 1 - 0.42 * f; w.rotation.set(s * 0.3 * f, -s * 1.42 * f, 0); tip.rotation.set(0, -s * 0.2 * f, 0) } else { w.scale.z = tip.scale.z = 1; w.rotation.set(-s * 0.55 * flap * (glide ? 0.4 : 1), 0, 0); tip.rotation.set(-s * 0.35 * Math.sin(t * 17 - 0.8), 0, 0) } }); feet.rotation.z = sat ? 0.55 * sip : -0.9; feet.visible = true
        if (t < GRAB) { whopper.position.copy(carried); whopper.rotation.set(0, lerp(0, 0.12, go), 0) } else if (t < DROP) { whopper.position.copy(fly).add(p.set(0.05, -0.74, 0)); whopper.rotation.set(0.12 * Math.sin(t * 8), lerp(0.12, -0.35, ramp(t, GRAB, GRAB + 0.5)), 0.08 * Math.sin(t * 6)) } else { whopper.position.lerpVectors(p.copy(high).add(V(0.05, -0.74, 0)), goal, fall); whopper.position.y = lerp(high.y - 0.74, goal.y, fall * fall); whopper.rotation.set(TAU * 2 * fall, lerp(-0.35, lay, fall), 0, 'YXZ'); whopper.position.y += 0.1 * Math.abs(boing(t, SLAP, 14, 6)) }
        bearers.forEach((b, i) => { const x = (i - 1) * 1.05, idle = V(BENCH[0] + [-1.75, 1.9, 2.35][i], TOP, BENCH[1] + [0.1, 0.35, -0.35][i]), under = V(carried.x + x, TOP, carried.z), near = ramp(t, LIFT - 0.7, LIFT); b.g.position.lerpVectors(idle, under, near); if (near < 1) b.g.position.z += 0.35 * hop(near, 0, 1); b.walk(t * 14, (near > 0 && near < 1) || (go > 0 && go < 1) ? 0.6 : 0); b.g.rotation.y = near < 0.05 ? -0.6 : near < 1 ? -1.4 : t < GRAB + 0.25 ? lerp(-1.4, 0.9, ramp(t, LIFT, LIFT + 0.4)) : 0.5
          const carry = hold(t, LIFT - 0.2, LIFT + 0.2, GRAB + 0.4, GRAB + 0.7), fist = hold(t, GRAB + 0.7, GRAB + 0.9, SLAP, SLAP + 0.2); if (carry + fist > 0) { b.armL.rotation.x = -3 * carry; b.armR.rotation.x = -3 * carry - (2.7 + 0.35 * Math.sin(t * 19 + i)) * fist } b.head.rotation.x = -0.6 * hold(t, GRAB, GRAB + 0.2, SLAP, SLAP + 0.3)
          // The last of them knows what a gull needs now.
          if (i === 2) { const w = ramp(t, SLAP + 0.8, DRINK + 0.6), bye = V(TUB[0] - 0.95, TOP, TUB[1] + 0.05); b.g.position.lerp(bye, w); if (w > 0 && w < 1) { b.walk(t * 14, 0.7); b.g.rotation.y = 1.4 } else if (w === 1) b.g.rotation.y = 1.3; b.armR.rotation.x = b.armL.rotation.x = w > 0 ? -1.2 - 0.25 * hold(t, 17.5, 17.8, 19, 20) : b.armR.rotation.x; pail.visible = w > 0; pail.position.copy(b.g.position).add(p.set(0.38, 0.36 + 0.12 * hold(t, 17.5, 17.8, 19, 20), 0.03)) } })
        water.scale.set(1 - 0.12 * full, 1, 1 - 0.12 * full); water.position.y = -0.36 * full
      },
    }
  },
})
