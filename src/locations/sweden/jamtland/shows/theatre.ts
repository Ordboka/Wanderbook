import * as T from 'three'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { defineFinale, type Cue } from '@/engine/party'
import { V, band, beat, chord, crowd, follow, mould, onLand, pace, pen } from '@/engine/stagecraft'
import { doll, limb } from '../../shared'
import { ground } from '../ground'
import { ROUND_D, arch, clearSky, hill } from '../stage'

export const title = 'The river gets away'
const MID: [number, number] = [8.4, -8.8], LEVEL = 1.72, STAND = [8.4, -5.05] as const

export default defineFinale({
  text: 'The night the river took the wrong way is now a play, about Wild Huss, and it is acted at the dead waterfall itself. The audience sit on a big platform that turns to follow the story. It was built in 1993, and what turns it is the motor of a power shovel.',
  source: 'https://adventuresweden.com/?p=3321',

  // Wild Huss digs a small canal in a hill of sand. The river likes it, and chases him through the whole name. The audience turn with him, and the river leaves him one dry spot to bow on.
  show(stage) {
    const { kit, root, sound, sparks } = stage, land = ground(); clearSky(stage)
    const CUT = 2.7, GO = 3.7, DONE = 13, LEAP = 13.6, BOW = 15, END = 18.8
    const wobble = (x: number, z: number) => LEVEL + 0.03 * Math.sin(x * 2.1 + z) * Math.sin(z * 1.7), sand = hill(root, new T.MeshStandardMaterial({ color: '#e6cb8f', roughness: 0.95 }), land.floor, { at: MID, wide: 11.6, deep: 4.9, top: wobble, edge: 0.84 }), floor = (x: number, z: number) => sand.floor(x, z) + 0.02
    const name = onLand(stage, 'JÄMTLAND', floor, { at: [MID[0] + 0.25, MID[1] + 0.12], wide: 8.9, own: ROUND_D }), line = pen(name.strokes, 0.4), put = (x: number, y: number, z: number) => name.put(x, y, z)
    const bank = band(root, name.strokes, line.starts, new T.MeshStandardMaterial({ color: '#8d6a3f', side: T.DoubleSide }), { half: 0.125, z: 0.008, put }), foam = band(root, name.strokes, line.starts, new T.MeshStandardMaterial({ color: '#e4f5fb', side: T.DoubleSide }), { half: 0.094, z: 0.016, put }), water = band(root, name.strokes, line.starts, new T.MeshStandardMaterial({ color: '#1f7fc0', roughness: 0.3, side: T.DoubleSide }), { half: 0.074, z: 0.026, put })
    // Pines and stones on its slopes, as on a real ridge of sand.
    const wood = kit.live(root); for (let i = 0; i < 30; i++) { const a = 0.15 + (i / 30) * TAU, r = 0.93 + 0.05 * dice(i, 1), x = MID[0] + Math.cos(a) * r * 5.8, w = MID[1] + Math.sin(a) * r * 2.45; if (Math.abs(x - STAND[0]) < 2 && w > MID[1]) continue; if (i % 3) kit.spruce(wood, x, w, 0.34 + 0.16 * dice(i, 2), floor(x, w) - 0.03, { color: ['#3f7050', '#4a7a52'][i % 2] }); else kit.ball(wood, '#a39a8c', 0.12 + 0.06 * dice(i, 3), x, floor(x, w), w, 0.09) }
    // The lake that has nowhere to go yet, up behind the first letter, and the ditch from it.
    const a0 = name.strokes[0].at(0), first = name.put(a0.x, a0.y), POND = V(first.x - 0.95, 0, first.z - 0.35), pond = kit.live(root), blue = new T.MeshStandardMaterial({ color: '#1f7fc0', roughness: 0.3 }); { const rim = kit.disk(pond, '#8d6a3f', 0.6, 0.43, 0, -0.4, 0, 0.6, 30); rim.scale.z = 0.7; const w = kit.mesh(pond, new T.CylinderGeometry(0.52, 0.52, 0.03, 30), blue, 0, 0.022, 0); w.scale.z = 0.68 } pond.position.set(POND.x, floor(first.x, first.z), POND.z)
    const ditch = kit.live(root), run0 = V(POND.x + 0.45, 0, POND.z), long = Math.hypot(first.x - run0.x, first.z - run0.z); kit.box(ditch, '#8d6a3f', long, 0.16, 0.24, long / 2, -0.148, 0); const wet = kit.live(ditch); kit.mesh(wet, new T.BoxGeometry(long, 0.012, 0.15), blue, long / 2, 0.018, 0); ditch.position.set(run0.x, floor(first.x, first.z) + 0.01, run0.z); ditch.rotation.y = Math.atan2(-(first.z - run0.z), first.x - run0.x)

    // ---------- Huss ----------
    const huss = kit.live(root), man = doll(kit, huss, '#3d5a86', { hat: '#2b2a30', tall: true, trousers: '#e2d6b8', hair: '#8a4a2a', scarf: undefined }), arms = [-1, 1].map((s) => limb(kit, man, '#3d5a86', s)), legs = [-1, 1].map((s) => { const l = kit.live(man, s * 0.05, 0.17, 0); kit.rod(l, '#e2d6b8', [0, 0, 0], [0, -0.13, 0], 0.036); kit.box(l, '#2b2a30', 0.06, 0.05, 0.11, 0, -0.18, 0.02); return l }), tails = kit.live(man, 0, 0.24, -0.08); for (const s of [-1, 1]) kit.box(tails, '#33496e', 0.07, 0.19, 0.02, s * 0.045, -0.19, 0); kit.box(man, '#ffffff', 0.07, 0.07, 0.02, 0, 0.3, 0.075)
    const spade = kit.live(arms[1], 0.02, -0.18, 0); kit.rod(spade, '#a97b4c', [0, 0.14, 0], [0, -0.22, 0.04], 0.013); kit.box(spade, '#5d646b', 0.09, 0.12, 0.014, 0, -0.33, 0.05)
    const drops = crowd(root, mould((g) => kit.ball(g, '#ffffff', 0.07)), 84); for (let i = 0; i < drops.n; i++) drops.tint(i, ['#ffffff', '#cfeefa', '#5fb4e2'][i % 3])

    // ---------- the audience, on its big turntable ----------
    const base = kit.live(root, STAND[0], 0, STAND[1]), y0 = 1.35; kit.disk(base, '#6e6a68', 1.35, 1.2, 0, 0.05, 0, 1.25, 36); kit.ring(base, '#4a4a50', 1.24, 0.03, 0, y0 - 0.08, 0).rotation.x = Math.PI / 2
    const table = kit.live(base, 0, y0, 0); kit.disk(table, '#b98a58', 1.22, 0.06, 0, -0.05, 0, 1.22, 36); for (let i = 0; i < 3; i++) kit.box(table, ['#a5794b', '#97693f', '#8a5f3a'][i], 1.75, 0.1 + i * 0.16, 0.34, 0, 0, 0.02 + i * 0.36)
    const engine = kit.live(table, 1.0, 0.01, -0.35); kit.box(engine, '#f0b52a', 0.26, 0.2, 0.3); kit.disk(engine, '#33353c', 0.025, 0.16, 0.05, 0.2, -0.06)
    const COATS = ['#c8553c', '#3f78b5', '#e2a93a', '#4f8a5a', '#8a5a9a', '#e8e0d0'], seats = Array.from({ length: 24 }, (_, i) => ({ x: -0.77 + (i % 8) * 0.22, row: Math.floor(i / 8), hue: COATS[Math.floor(dice(i, 3) * 6)] })), folk = COATS.map((c, k) => crowd(root, mould((g) => { doll(kit, g, c, { hair: ['#6d4630', '#e2c069', '#c9c2b6', '#3a2a24'][k % 4], hat: k === 2 ? '#f4f1ea' : undefined }) }), 24)), hands = crowd(root, mould((g) => kit.ball(g, '#f0c09a', 0.034)), 48)
    // The one who has seen where the water went.
    const fish = kit.live(root); kit.ball(fish, '#c9d3dc', 0.13, 0, 0, 0, 0.055, 0.04); kit.ball(fish, '#e58a78', 0.1, 0, -0.022, 0, 0.04, 0.036); const fin = kit.cone(fish, '#8d9aa6', 0.065, 0.1, -0.19, 0, 0, 4); fin.rotation.z = -Math.PI / 2; fin.scale.z = 0.35; kit.ball(fish, '#1c1a20', 0.012, 0.09, 0.015, 0.034)

    const q = new T.Quaternion(), e = new T.Euler(), p = V(), w = V(), o = V(), z = line.at(line.long, V()), last = name.put(z.x, z.y), D = name.strokes[name.strokes.length - 1], ISLE = (() => { const a = D.at(0.02), b = D.at(0.36); return name.put((a.x + b.x) / 2 + 0.03, 0) })()
    const flood = (t: number) => pace(t, GO, DONE, 0.07) * line.long, LEAD = (t: number) => 0.34 + 0.16 * Math.sin(t * 2.3), man3 = (t: number, out = V()) => { const d = Math.min(line.long, flood(t) + LEAD(t)); line.at(d, out); return name.put(out.x, out.y, out.z, out) }
    const START = V(first.x + 0.22, 0, first.z + 0.02).setY(floor(first.x + 0.22, first.z)), step = (x: V3, y: V3) => Math.atan2(y.x - x.x, y.z - x.z); type V3 = T.Vector3
    const hops = line.starts.slice(1).map((d) => { let t = GO; while (flood(t) + LEAD(t) < d) t += 0.02; return t }), clap = (at: number, n: number): Cue[] => beat(at, 0.075, n, (i) => sound.hiss({ from: 2500 - (i % 3) * 300, to: 1500, dur: 0.06, vol: 0.055 })), DIG = [0.35, 0.95, 1.55, 2.15]
    return {
      seconds: END,
      cues: [
        ...DIG.flatMap((t, i): Cue[] => [[t + 0.12, () => { sound.hiss({ from: 900, to: 300, dur: 0.16, vol: 0.16 }); sound.note(43 + i * 2, { voice: 'wood', dur: 0.12, vol: 0.12 }) }], [t + 0.35, () => sparks.burst(START.clone().add(V(-0.2, 0.2, 0.1)), { n: 9, colors: ['#e6cb8f', '#c9a663'], up: 1.5, speed: 0.8, size: 0.04 })]]),
        [CUT, () => { sound.glide(500, 900, { dur: 0.2, vol: 0.06 }); sound.hiss({ from: 1800, to: 900, dur: 0.9, vol: 0.07 }) }], [CUT + 0.55, () => sound.note(76, { voice: 'wood', dur: 0.1, vol: 0.12 })],
        [GO, () => { sound.hiss({ from: 200, to: 1300, dur: 2.2, vol: 0.3 }); sound.note(33, { voice: 'wood', dur: 0.6, vol: 0.4 }) }], ...beat(GO + 1.8, 1.3, 6, () => sound.hiss({ from: 500, to: 1100, dur: 1.5, vol: 0.16 })),
        // A chase, in quick feet.
        ...beat(GO + 0.1, 0.145, 62, (i) => sound.note([57, 60, 64, 60, 58, 61, 64, 61][i % 8] + (Math.floor(i / 16) % 2) * 2, { voice: 'wood', dur: 0.07, vol: i % 4 ? 0.08 : 0.15 })), ...hops.map((t): Cue => [t, () => sound.glide(320, 620, { dur: 0.16, vol: 0.05 })]),
        ...beat(GO + 0.8, 1.6, 6, () => sound.glide(82, 74, { dur: 0.9, vol: 0.05, type: 'sawtooth' })),
        [LEAP, () => sound.glide(300, 700, { dur: 0.4, vol: 0.08 })], [LEAP + 0.55, () => { sound.note(48, { voice: 'wood', dur: 0.2, vol: 0.25 }); sparks.burst(ISLE, { n: 12, colors: ['#e6cb8f'], up: 0.9, size: 0.04 }) }], [BOW - 0.4, () => sound.glide(82, 60, { dur: 0.8, vol: 0.06, type: 'sawtooth' })],
        ...clap(BOW + 0.2, 34), [BOW + 0.2, () => sound.tune('67:.5 72:.5 76:.5 79:1 77:.5 76:.5 74:.5 72:2', { bpm: 200, voice: 'brass', vol: 0.08 })], chord(sound, BOW + 2.2, [48, 55, 60, 64, 67], { dur: 1.6 }), [BOW + 1.35, () => sound.glide(700, 300, { dur: 0.3, vol: 0.07 })], [BOW + 1.75, () => { sound.note(55, { voice: 'wood', dur: 0.12, vol: 0.3 }); sound.hiss({ from: 1500, to: 700, dur: 0.15, vol: 0.12 }) }],
      ],
      shots: [
        { at: 0, turn: -14, pitch: 24, near: 0.08, target: [START.x - 0.2, LEVEL + 0.3, START.z] }, { at: CUT + 0.6, turn: -6, pitch: 22, near: 0.075, target: [START.x - 0.1, LEVEL + 0.28, START.z] },
        ...follow((t) => man3(t), GO + 0.4, 7.2, (t) => ({ turn: -4, pitch: lerp(30, 42, part(t, GO, 7.2)), near: lerp(0.095, 0.17, part(t, GO, 7.2)), off: [-0.1, 0.1, 0.35] })),
        { at: 9.2, turn: -3, pitch: 50, near: 0.31, target: [8.4, 1.2, -7.9] }, { at: DONE - 0.4, turn: -3, pitch: 50, near: 0.31, target: [8.4, 1.2, -7.9] }, { at: LEAP + 0.3, turn: -2, pitch: 30, near: 0.13, target: [ISLE.x - 0.1, LEVEL + 0.3, ISLE.z + 0.3] }, { at: BOW + 2, turn: 0, pitch: 28, near: 0.12, target: [ISLE.x - 0.1, LEVEL + 0.3, ISLE.z + 0.3] }, { at: BOW + 3, turn: -3, pitch: 50, near: 0.31, target: [8.4, 1.2, -7.9] }, { at: END, turn: -3, pitch: 49, near: 0.32, target: [8.4, 1.2, -7.9] },
      ],
      light: (t) => ({ night: 0.12 * hold(t, 0, 1, END - 1, END), sky: ['#7a9fd0', '#ffd9a0'], sun: '#ffd8a0', much: 0.7 * hold(t, 0, 1, END - 1, END) }),
      play(t) {
        sand.spread(t > 0 && t < END ? 1 : 0); const d = t < GO ? -1 : flood(t); bank.shown(d + 0.04); foam.shown(d); water.shown(d - 0.03)
        ditch.scale.x = Math.max(0.01, part(t, 0.2, CUT - 0.2)); wet.scale.x = Math.max(0.01, part(t, CUT, GO)); wet.visible = t > CUT
        // The head of the river: it does not flow, it jumps.
        for (let i = 0; i < drops.n; i++) {
          const back = 0.5 * dice(i, 1) ** 1.5, x = d - back, wild = dice(i, 2) * TAU + t * 7, r = 0.05 + 0.05 * dice(i, 3)
          if (t < GO || x < 0 || t > DONE + 0.6) { drops.put(i, p.set(0, 0, 0), q.identity(), 0); continue }
          line.at(x, o); name.put(o.x + Math.cos(wild) * r, o.y + Math.sin(wild) * r, o.z + 0.04 + 0.13 * Math.abs(Math.sin(wild * 1.3)) * (1 - back), p); drops.put(i, p, q.identity(), (1.35 - back) * (1 - ramp(t, DONE, DONE + 0.6)))
        } drops.send()
        const runs = t > GO && t < DONE, dig = DIG.reduce((s, a) => s + hop(t, a, a + 0.5), 0), leap = part(t, LEAP, LEAP + 0.55)
        if (t < GO) { huss.position.copy(START); huss.position.x += 0.06 * Math.sin(part(t, CUT + 0.5, GO) * 30) * hold(t, CUT + 0.8, CUT + 0.9, GO, GO + 0.1); huss.rotation.y = lerp(-1.1, 0.1, hold(t, CUT + 0.35, CUT + 0.55, GO, GO + 0.2)) }
        else if (t < LEAP) { man3(t, p); if (t < GO + 0.4) p.lerpVectors(START, p.clone(), part(t, GO, GO + 0.4)); if (flood(t) + LEAD(t) >= line.long) p.lerp(w.copy(last).add(V(0.1, 0, 0.3)), ramp(t, DONE - 0.6, DONE)); huss.position.copy(p); if (runs) { man3(t + 0.05, w); if (w.distanceToSquared(p) > 1e-6) huss.rotation.y = step(p, w) } else huss.rotation.y = lerp(huss.rotation.y, -2.4, 0.3) }
        else { arch(w.copy(last).add(V(0.1, 0, 0.3)), ISLE, leap, 0.75, huss.position); huss.rotation.y = lerp(-2.2, 0, ramp(t, LEAP + 0.5, BOW - 0.4)) + TAU * leap * 0 }
        if (t >= DONE && t < LEAP) huss.rotation.y = -2.2
        const beatNow = t * 21, bow = hold(t, BOW, BOW + 0.35, BOW + 0.75, BOW + 1.05) + hold(t, BOW + 2.2, BOW + 2.5, BOW + 2.9, BOW + 3.2), aghast = hold(t, CUT + 0.55, CUT + 0.75, GO, GO + 0.2), go = runs || (leap > 0 && leap < 1)
        man.position.y = runs ? 0.045 * Math.abs(Math.sin(beatNow)) : 0; man.rotation.x = 0.25 * dig + (runs ? 0.22 : 0) + 0.85 * bow; legs.forEach((l, i) => { l.rotation.x = go ? 1.1 * Math.sin(beatNow + i * Math.PI) : 0 }); tails.rotation.x = go ? -1.1 + 0.2 * Math.sin(t * 25) : -0.1 - 0.3 * bow
        arms[0].rotation.x = go ? -2.5 + 0.5 * Math.sin(beatNow) : -0.9 * dig - 1.9 * aghast - 0.4 * bow; arms[1].rotation.x = go ? -2.6 - 0.5 * Math.sin(beatNow) : -0.35 - 0.8 * dig + 0.35 * bow; spade.rotation.x = go ? 2.6 : 0.4; huss.scale.setScalar(0.92)
        // They follow him round, and the platform groans.
        const turn = t < DONE ? Math.atan2(huss.position.x - STAND[0], STAND[1] - huss.position.z) : lerp(Math.atan2(last.x - STAND[0], STAND[1] - last.z), Math.atan2(ISLE.x - STAND[0], STAND[1] - ISLE.z), ramp(t, LEAP, BOW)), yaw = -turn + 0.02 * boing(t, BOW, 12, 2); table.rotation.y = yaw; base.position.y = 0; engine.position.y = 0.01 + 0.008 * Math.sin(t * 40); const cheer = hold(t, BOW + 0.1, BOW + 0.4, END - 0.3, END), gasp = hold(t, GO, GO + 0.15, GO + 0.6, GO + 0.9)
        const seen = COATS.map(() => 0), c = Math.cos(yaw), n = Math.sin(yaw)
        seats.forEach(({ x, row, hue }, i) => {
          const sz = 0.02 + row * 0.36 + 0.02, up = 0.1 + row * 0.16 - 0.03 + (0.1 + 0.03 * Math.sin(i)) * cheer * Math.abs(Math.sin(t * 8 + i * 0.9)) + 0.08 * gasp, k = COATS.indexOf(hue); p.set(STAND[0] + x * c + sz * n, y0 + up, STAND[1] - x * n + sz * c); q.setFromEuler(e.set(0, yaw + Math.PI, 0)); folk[k].put(seen[k]++, p, q, 0.68)
          for (const s of [-1, 1]) { const apart = 0.03 + 0.035 * Math.abs(Math.sin(t * 19 + i)), hx = x + s * apart, hz = sz - 0.08; w.set(STAND[0] + hx * c + hz * n, y0 + up + 0.36, STAND[1] - hx * n + hz * c); hands.put(i * 2 + (s + 1) / 2, w, q, cheer) }
        }); folk.forEach((f, k) => { for (let i = seen[k]; i < f.n; i++) f.put(i, p, q, 0); f.send() }); hands.send()
        // A salmon, for the leading man.
        const f = part(t, BOW + 1.2, BOW + 1.75), hat = w.copy(ISLE).add(V(0, 0.7, 0)); fish.visible = f > 0 && t < END; if (f < 1) { arch(V(ISLE.x + 0.75, LEVEL, ISLE.z + 0.1), hat, f, 0.6, fish.position); fish.rotation.set(0, Math.PI, f * 5) } else { fish.position.copy(hat).add(V(0, 0.01 * Math.sin(t * 30) - 0.34 * bow, 0.33 * bow)); fish.rotation.set(0.85 * bow, 0.3, 0.3 * Math.sin(t * 24) * (1 - 0.7 * ramp(t, BOW + 2, BOW + 3))) } fish.scale.setScalar(1.25 * pop(part(t, BOW + 1.2, BOW + 1.35)) || 0.01)
      },
    }
  },
})
