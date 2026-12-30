import * as T from 'three'
import { TAU, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { dots } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, beat, chord, crowd, mould, steer } from '@/engine/stagecraft'
import { nearest, run } from '../../land'
import { train } from '../../vehicles'
import { ground } from '../ground'
import { floor, folk, from, hush, nameOn, repaint, site } from '../stage'

export const title = 'Two slices are missing'
const SKIN = '#3f8438', R = 0.112, THICK = 0.04, FAT = 0.15

export default defineFinale({
  text: 'The first to grow the Västerås cucumber in the town was a German gardener called Bernhard Johan Bohnsack, in the 1700s. It was sold all over Sweden, and some of it went abroad. The one on the railway is a good deal longer than most.',
  source: 'https://sv.wikipedia.org/wiki/V%C3%A4ster%C3%A5s',

  // Between the railway and the lake a gardener waters a cucumber, and it grows along the real track as far as Köping. The train from there comes through it like a knife, and the slices skip out on to Lake Mälaren and float there as the name. Two of them land on the eyes of somebody who is asleep on the shore. He would rather keep them.
  show(stage) {
    const { kit, root, sound, sparks } = stage; hush(stage, 'otter')
    const GROW = 1.3, LONG = 4.4, CUT = 4.7, STOP = 9.7, MISS = 11.3, LIFT = 12.9, BACK = 13.8, TOSS = 14.9, END = 18.6
    const word = nameOn(stage, { at: [10.55, 6.02], wide: 11.5, deep: 0.98, bow: -0.12 }), way = ground().way('malarbanan'), line = { way, y: (d: number) => Math.max(way.at(d).y, floor(way.at(d).x, way.at(d).z)) + 0.05 }
    // The bed is on the field between the track and the lake, and the man sleeps where the field ends.
    const BED = V(4.55, 0, 4.25), HIS: [number, number] = [3.7, 5.2], D0 = nearest(way, { x: 4.4, z: 3.5 }), D1 = nearest(way, { x: -3.1, z: 4.7 }), track = (d: number, out = V()) => { const p = way.at(d); return out.set(p.x, line.y(d) + FAT, p.z) }
    const u = repaint(stage, 'cucumber', {}, {}, (x, z) => ((x > 2.6 && x < 5.4 && z > 3.6) || Math.hypot(x - HIS[0], z - HIS[1]) < 1.1 || (x > -4 && x < 5.6 && Math.abs(z - way.at(nearest(way, { x, z })).z) < 0.42) ? 0.2 : -1))

    // ---------- the gardener, his bed, and what comes out of it ----------
    const bed = kit.live(root, BED.x, floor(BED.x, BED.z), BED.z); kit.box(bed, '#6b4a35', 0.95, 0.035, 0.42, 0, -0.01, 0); for (const z of [-0.22, 0.22]) kit.box(bed, '#a67a4c', 1, 0.06, 0.03, 0, -0.01, z); for (const x of [-0.49, 0.49]) kit.box(bed, '#a67a4c', 0.03, 0.06, 0.45, x, -0.01, 0)
    for (let i = 0; i < 9; i++) { const x = -0.38 + i * 0.095, z = 0.1 * Math.sin(i * 2.3), b = kit.ball(bed, i % 2 ? '#5f9d3a' : '#4f8a35', 0.085, x, 0.05 + 0.03 * dice(i), z, 0.03, 0.075); b.rotation.set(0.4 * Math.sin(i), i, 0.3 * Math.cos(i)); if (i % 3 === 0) kit.ball(bed, '#f7d23a', 0.028, x + 0.03, 0.1, z + 0.05, 0.02) }
    const root0 = track(D0), stem = kit.live(root); kit.tube(stem, '#5f9d3a', [[BED.x, bed.position.y + 0.04, BED.z - 0.05], [BED.x + 0.05, bed.position.y + 0.22, BED.z - 0.35], [root0.x + 0.16, root0.y + 0.1, root0.z + 0.12], [root0.x + 0.02, root0.y, root0.z]], 0.025)
    for (const [k, x, z] of [[0, 0.02, -0.38], [1, 0.12, -0.2]]) { const l = kit.ball(stem, '#4f8a35', 0.12, BED.x + x, bed.position.y + 0.2, BED.z + z, 0.02, 0.1); l.rotation.z = k ? 0.5 : -0.4 }
    const gent = folk(kit, root, '#7a4a5e', { hair: '#f2efe6', trousers: '#efe6d2' }, 0.68); for (const s of [-1, 1]) for (const y of [0.4, 0.36]) kit.ball(gent.g, '#f2efe6', 0.03, s * 0.088, y, -0.01); kit.box(gent.g, '#ffffff', 0.05, 0.09, 0.02, 0, 0.27, 0.075); kit.box(gent.g, '#5f8f4a', 0.13, 0.2, 0.02, 0, 0.06, 0.1); kit.disk(gent.g, '#d9b264', 0.15, 0.015, 0, 0.485, 0, 0.15, 14); kit.disk(gent.g, '#d9b264', 0.08, 0.06, 0, 0.5, 0, 0.065, 12)
    const can = kit.live(gent.arms[1], 0.02, -0.2, 0.05); kit.disk(can, '#5a86a8', 0.06, 0.11, 0, -0.1, 0.02, 0.05, 12); kit.rod(can, '#5a86a8', [0, -0.07, 0.06], [0, 0.02, 0.19], 0.012); kit.ball(can, '#5a86a8', 0.026, 0, 0.025, 0.195); const drops = crowd(root, mould((g) => kit.ball(g, '#bfe3f2', 0.014)), 26)
    // The cucumber lies on the rails, bends where they bend, and has warts.
    const STEP = 0.1, many = Math.ceil((D1 - D0) / STEP), body = crowd(root, mould((g) => { kit.ball(g, SKIN, FAT * 2, 0, 0, 0, FAT, FAT); for (let i = 0; i < 3; i++) kit.ball(g, '#6db554', 0.022, 0.03 * (i - 1), Math.cos(i * 1.1 - 0.9) * FAT * 0.97, Math.sin(i * 1.1 - 0.9) * FAT * 0.97) }), many); body.mesh.castShadow = true
    const face = kit.live(root); { const a = kit.disk(face, '#cfe89c', FAT * 0.93, 0.03, 0, 0, 0, FAT * 0.93, 20); a.rotation.z = Math.PI / 2 }
    const cars = train(kit, root, 'sj', 4)

    // ---------- the slices ----------
    const all = word.strokes.flatMap((s, k) => (s.long < 0.1 ? [] : dots([s], 0.172).map((d) => ({ p: word.put(d.x, d.y, 0.012), letter: s.letter, k })))); all.sort((a, b) => a.letter - b.letter || a.p.x - b.p.x)
    const N = all.length + 2, meet = (t: number) => lerp(D1, D0 + 0.15, part(t, CUT, STOP - 0.3)), slices = [...all.map((a) => ({ ...a, lost: -1 })), ...[0, 1].map((i) => ({ p: V(), letter: 1, k: 0, lost: i }))].map((s, i) => { const k = s.lost < 0 ? i / N : 0.16 + 0.02 * s.lost, at = lerp(CUT, STOP - 0.35, k), o = track(meet(at)); return { ...s, at, o, fly: 0.75 + 0.085 * Math.hypot(s.p.x - o.x, s.p.z - o.z) * +(s.lost < 0) } })
    const disc = crowd(root, mould((o) => { kit.disk(o, SKIN, R, THICK, 0, -THICK / 2, 0, R, 18); kit.disk(o, '#a6d65f', R * 0.88, THICK + 0.006, 0, -THICK / 2 - 0.003, 0, R * 0.88, 18); kit.disk(o, '#d8f0a4', R * 0.62, THICK + 0.01, 0, -THICK / 2 - 0.005, 0, R * 0.62, 14); for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; kit.ball(o, '#f7fadb', 0.013, Math.cos(a) * R * 0.42, 0, Math.sin(a) * R * 0.42, THICK * 0.65, 0.008) } }), N); disc.mesh.castShadow = true
    const rings = crowd(root, new T.TorusGeometry(0.1, 0.012, 5, 18).rotateX(Math.PI / 2), 60, new T.MeshBasicMaterial({ color: '#dff1fb' }))

    // ---------- somebody who has a rest on the shore, and somebody who knows how many there should be ----------
    const at = site(stage, HIS, 14), { g } = at, Q = 0.46, spot = kit.live(g, 0, at.y(0, 0) + 0.01, 0); spot.scale.setScalar(Q)
    kit.box(spot, '#fbf6ea', 0.95, 0.02, 1.15, 0, -0.012, -0.02); const chair = kit.group(spot), TILT = -0.98; for (const s of [-1, 1]) { kit.rod(chair, '#a67a4c', [s * 0.21, 0.02, 0.42], [s * 0.21, 0.52, -0.42], 0.018); kit.rod(chair, '#a67a4c', [s * 0.21, 0.0, -0.3], [s * 0.21, 0.3, -0.05], 0.018); kit.rod(chair, '#a67a4c', [s * 0.21, 0.24, 0.06], [s * 0.21, 0, 0.12], 0.018) } for (let i = 0; i < 6; i++) { const b = kit.box(chair, i % 2 ? '#e2574a' : '#ffffff', 0.07, 0.012, 0.98, -0.175 + i * 0.07, 0.27, 0); b.rotation.x = 0.537 }
    const man = folk(kit, spot, '#7fb3a0', { hair: '#b9b2a8', trousers: '#d9b27c' }, 1.35); man.g.position.set(0, 0.06, 0.31); man.g.rotation.x = TILT; man.arms.forEach((a, i) => a.rotation.set(-0.35, 0, i ? -0.55 : 0.55)); kit.ball(man.g, '#f0c09a', 0.022, 0, 0.42, 0.094); kit.ball(man.g, '#b9b2a8', 0.03, 0, 0.395, 0.083, 0.012)
    const lids = [-1, 1].map((s) => { const l = kit.live(man.g, s * 0.034, 0.436, 0.083); kit.ball(l, '#f0c09a', 0.019); return l }), eye = (s: number, out: T.Vector3) => { man.g.updateMatrix(); out.set(s * 0.042, 0.437, 0.106).applyMatrix4(man.g.matrix).multiplyScalar(Q); return at.out(out.add(spot.position)) }
    const girl = folk(kit, g, '#f2c230', { hair: '#8a4a2a', skirt: '#3f7a78' }, 0.58); for (const s of [-1, 1]) kit.ball(girl.g, '#8a4a2a', 0.035, s * 0.1, 0.4, -0.02, 0.07)
    const reds = [0, 1].map(() => { const e = kit.live(root); kit.ball(e, '#e23b2a', 0.12, 0, 0.055, 0, 0.09, 0.12); for (let i = 0; i < 5; i++) { const w = i * 1.257; kit.rod(e, '#3f7a2f', [0, 0.143, 0], [Math.sin(w) * 0.065, 0.132, Math.cos(w) * 0.065], 0.011) } return e }), dotAt = word.strokes.filter((s) => s.long < 0.1).map((s) => word.put(s.at(0.5).x, s.at(0.5).y))

    const p = V(), a = V(), b = V(), e = new T.Euler(), q = new T.Quaternion(), flat = new T.Quaternion(), long = (t: number) => (D1 - D0) * (0.02 + 0.98 * ramp(t, GROW, LONG)) * +(t > GROW - 0.5)
    /** Up from the knife, twice off the ground or the water, and flat. */
    const roll = (i: number, t: number) => {
      const s = slices[i], k = part(t, s.at, s.at + s.fly), lost = s.lost >= 0; if (t < s.at) return 0
      if (lost) eye(s.lost ? 1 : -1, a); else a.copy(s.p)
      p.lerpVectors(s.o, a, k); const cuts = [0, 0.5, 0.82, 1], n = k < 0.5 ? 0 : k < 0.82 ? 1 : 2, up = [0.95, 0.4, 0.13][n] * hop(k, cuts[n], cuts[n + 1]) * (0.75 + 0.5 * dice(i)), low = k > 0 && k < 1 ? Math.max(0, floor(p.x, p.z) + 0.06 - p.y) * hold(k, 0, 0.1, 0.9, 1) : 0
      p.y += up + low; const turn = Math.atan2(a.x - s.o.x, a.z - s.o.z), over = ramp(k, 0.72, 1); e.set(lerp(-9 * k, 0, over), turn, (1 - over) * Math.PI / 2, 'YXZ'); q.setFromEuler(e)
      if (lost) { q.slerp(flat.setFromEuler(e.set(Math.PI / 2 + TILT, (14 * Math.PI) / 180, 0, 'YXZ')), ramp(k, 0.8, 1)); const snore = 0.008 * Math.max(0, Math.sin(t * 2.2)) * +(k >= 1); p.y += snore; if (s.lost === 1) { const lift = hold(t, LIFT, LIFT + 0.3, BACK, BACK + 0.25); p.y += 0.08 * lift; p.x += 0.07 * lift; q.multiply(flat.setFromAxisAngle(b.set(0, 0, 1), -0.7 * lift)) } return lerp(1, 0.265, k) }
      if (k >= 1) { p.y += 0.008 * Math.sin(t * 2.3 + p.x * 2); q.setFromEuler(e.set(0.05 * Math.sin(t * 2 + i), i, 0.05 * Math.cos(t * 1.7 + i))) } return 1
    }
    const TUNE = ['72:.5 76:.5 79:.5 76:.5 77:.5 76:.5 74:1', '74:.5 77:.5 81:.5 77:.5 79:.5 77:.5 76:1', '76:.5 79:.5 84:.5 79:.5 81:.5 79:.5 77:1', '79:.5 77:.5 74:.5 71:.5 72:1 72:1'], BAR = (4 * 60) / 214, PLOP = slices[N - 1].at + slices[N - 1].fly
    const BEDSIDE: [number, number, number] = [BED.x - 0.1, bed.position.y + 0.22, BED.z - 0.2], LAKE: [number, number, number] = [8.9, 0, 3.8], CLOSE = at.aim(0.12, 0.14, -0.05)
    return {
      seconds: END,
      cues: [
        ...beat(0.4, 0.1, 9, (i) => sound.hiss({ from: 2600 + 500 * dice(i), to: 1800, dur: 0.06, vol: 0.05 })), [GROW, () => { sound.glide(110, 620, { dur: LONG - GROW, vol: 0.06, type: 'triangle' }); sound.hiss({ from: 300, to: 900, dur: LONG - GROW, vol: 0.05 }) }], [LONG - 0.75, () => { sound.note(69, { voice: 'brass', dur: 0.5, vol: 0.06 }); sound.note(73, { voice: 'brass', dur: 0.5, vol: 0.05 }) }],
        ...beat(CUT, 0.1, Math.round((STOP - 0.3 - CUT) / 0.1), (i) => { sound.hiss({ from: 3800, to: 1800, dur: 0.05, vol: 0.09 }); sound.note(i % 2 ? 91 : 88, { voice: 'wood', dur: 0.02, vol: 0.04 }) }), ...beat(CUT + 1, 0.14, 38, (i) => sound.note(60 + Math.floor(dice(i) * 12), { voice: 'wood', dur: 0.05, vol: 0.05 })),
        ...[0, 1, 2, 3].map((k, i): Cue => [CUT + i * BAR, () => { sound.tune(TUNE[k], { bpm: 214, voice: 'glass', vol: 0.075 }); const n = [48, 55, 48, 43][k]; sound.tune(`${n}:1 ${n + 16}:1 ${n + 7}:1 ${n + 16}:1`, { bpm: 214, voice: 'wood', vol: 0.12 }) }]), [STOP - 0.4, () => sound.hiss({ from: 4000, to: 900, dur: 0.9, vol: 0.1 })], [PLOP, () => sound.note(66, { voice: 'wood', dur: 0.1, vol: 0.14 })],
        [STOP + 0.6, () => sound.tune('72:.5 76:.5 79:.5 84:1', { bpm: 280, voice: 'brass', vol: 0.06 })], [MISS - 0.1, () => sound.tune('68:.6 67:1', { bpm: 220, voice: 'brass', vol: 0.05 })], [LIFT - 0.75, () => sound.glide(95, 65, { dur: 0.8, vol: 0.12, type: 'sawtooth' })], [LIFT + 0.05, () => sound.glide(500, 900, { dur: 0.25, vol: 0.05 })], [LIFT + 0.4, () => sound.note(40, { voice: 'brass', dur: 0.4, vol: 0.09 })], [BACK, () => sound.glide(900, 500, { dur: 0.22, vol: 0.05 })],
        [TOSS, () => sound.glide(300, 800, { dur: 0.4, vol: 0.05 })], ...[0, 1].map((i): Cue => [TOSS + 0.85 + i * 0.18, () => { sound.note(76 + i * 8, { voice: 'glass', dur: 0.8, vol: 0.14 }); sound.hiss({ from: 1200, to: 400, dur: 0.2, vol: 0.12 }); sparks.burst(dotAt[i].clone().setY(dotAt[i].y + 0.05), { n: 9, colors: ['#ffffff', '#bfe3f2'], up: 1, speed: 0.6, size: 0.025 }) }]), [TOSS + 1.25, () => sound.tune('79:.5 77:.5 76:.5 74:.5 72:.5 79:.5 84:1.5', { bpm: 250, voice: 'brass', vol: 0.07 })], chord(sound, TOSS + 2, [48, 55, 60, 64, 67, 72], { dur: 1.4 }), [END - 1.1, () => sound.glide(95, 62, { dur: 0.9, vol: 0.1, type: 'sawtooth' })],
      ],
      shots: [
        { at: 0, turn: from(2), pitch: 30, near: 0.075, target: BEDSIDE }, { at: GROW, turn: from(2), pitch: 32, near: 0.085, target: BEDSIDE }, { at: LONG - 0.4, turn: from(6), pitch: 40, near: 0.25, target: [0.4, 0, 4.4] }, { at: CUT + 0.5, turn: from(8), pitch: 42, near: 0.24, target: [0.2, 0, 4.7] }, { at: 7.4, turn: from(8), pitch: 45, near: 0.38, target: [6.6, 0, 4.2] }, { at: STOP + 0.2, turn: from(8), pitch: 47, near: 0.42, target: LAKE }, { at: MISS - 0.1, turn: from(8), pitch: 47, near: 0.42, target: LAKE },
        { at: LIFT - 0.4, turn: from(10), pitch: 38, near: 0.05, target: CLOSE }, { at: BACK + 0.35, turn: from(10), pitch: 38, near: 0.05, target: CLOSE }, { at: TOSS + 0.2, turn: from(8), pitch: 40, near: 0.12, target: [4.6, 0.1, 5.2] }, { at: TOSS + 0.9, turn: from(8), pitch: 42, near: 0.16, target: [5.3, 0.1, 5.2] }, { at: TOSS + 2.3, turn: from(8), pitch: 46, near: 0.42, target: LAKE }, { at: END, turn: from(8), pitch: 44, near: 0.45, target: [9, 0, 3.4] },
      ],
      light: (t) => ({ night: 0, sky: ['#6fb4ea', '#e6f3ea'], sun: '#fffbe8', much: 0.9 * hold(t, 0, 0.8, END - 0.7, END) }),
      play(t) {
        u.clock.value = t
        // It grows as far as the rails go, and then the train comes.
        const end = Math.min(D0 + long(t), t > CUT ? meet(t) : 99), left = end - D0; for (let i = 0; i < many; i++) { const d = D0 + i * STEP, k = part(end - d, 0, 0.45), last = t < CUT ? Math.sqrt(k * (2 - k)) : +(d < end), first = 0.55 + 0.45 * Math.sqrt(part(d, D0, D0 + 0.3)), w = way.at(d), wide = Math.max(0.001, last * first); track(d, p); p.y += FAT * (wide - 1) + 0.012 * Math.sin(t * 9 - i * 0.4) * hold(t, GROW, GROW + 0.3, LONG - 0.2, LONG + 0.2); steer(q, a.set(w.dx, 0, w.dz)); body.put(i, p, q, d < end && t > GROW - 0.4 ? b.set(1, wide, wide) : 0) } body.send()
        face.visible = t > CUT && left > 0.05; track(end, face.position); { const w = way.at(end); face.rotation.y = Math.atan2(-w.dz, w.dx) } stem.visible = t > GROW - 0.5; stem.scale.setScalar(1)
        { const d = t < CUT ? lerp(D1 + 9, D1 + 0.26, part(t, CUT - 2.4, CUT)) : meet(t) + 0.26 - 0.06 * ramp(t, STOP - 0.35, STOP); run(cars, line, d, true); cars.forEach((c, i) => { c.visible = t > CUT - 2.3; c.position.y += 0.006 * Math.sin(t * 31 + i) * +(t < STOP) }) }
        let n = 0; slices.forEach((s, i) => { const k = roll(i, t); disc.put(i, p, q, k); const land = s.at + s.fly * 0.98; if (s.lost < 0 && t > land && t < land + 0.5 && n < rings.n) rings.put(n++, b.copy(s.p), q.identity(), a.set(1, 1, 1).multiplyScalar(0.8 + 2.4 * (t - land)).setY(1 - 1.8 * (t - land))) }); for (; n < rings.n; n++) rings.put(n, b, q, 0); disc.send(); rings.send()
        // He waters it, and has to jump.
        const joy = hold(t, TOSS + 1, TOSS + 1.2, END - 0.2, END), pour = hold(t, 0.1, 0.4, GROW + 0.4, GROW + 0.8), awe = hold(t, GROW + 0.5, GROW + 0.8, LONG + 0.6, LONG + 1.2) + hold(t, STOP - 1, STOP - 0.6, STOP + 0.8, STOP + 1.4); gent.g.position.set(BED.x - 0.42, 0, BED.z + 0.42); gent.g.position.y = floor(gent.g.position.x, gent.g.position.z) + 0.14 * hop(t, GROW + 0.05, GROW + 0.45) + 0.05 * joy * Math.abs(Math.sin(t * 8)); gent.g.rotation.y = lerp(2.5, 0.5, joy); gent.arms[1].rotation.set(-0.95 - 0.35 * pour - 1.6 * awe * 0.4, 0, 0); gent.arms[0].rotation.set(-0.2 - 2.5 * Math.max(joy, awe), 0, 0); can.rotation.x = 0.95 + 0.9 * pour
        gent.g.updateMatrixWorld(true); root.worldToLocal(can.localToWorld(b.set(0, 0.025, 0.2))); for (let i = 0; i < drops.n; i++) { const k = (t * 2.4 + dice(i)) % 1; p.set(b.x + 0.12 * k + 0.05 * (dice(i, 1) - 0.5), b.y - 0.28 * k * k, b.z - 0.16 * k + 0.05 * (dice(i, 2) - 0.5)); drops.put(i, p, q.identity(), pour > 0.6 && p.y > bed.position.y ? 1 : 0) } drops.send()
        // Somebody counts, looks for the two that are missing, and finds them. It is a pity to wake him.
        const come = ramp(t, MISS - 1.8, LIFT - 0.4), up = hold(t, LIFT - 0.15, LIFT + 0.25, BACK + 0.05, BACK + 0.35), fetch = hold(t, BACK + 0.3, BACK + 0.6, TOSS, TOSS + 0.2), aside = ramp(t, BACK + 0.25, TOSS - 0.1), startle = hold(t, LIFT + 0.35, LIFT + 0.45, BACK, BACK + 0.3), gu = lerp(lerp(0.7, 0.215, come), 0.5, aside), gv = lerp(lerp(-1.3, -0.06, come), 0.06, aside)
        at.on(gu, gv, 0.02 * Math.abs(Math.sin(t * 11)) * (hold(come, 0, 0.05, 0.95, 1) + hold(aside, 0, 0.05, 0.95, 1)) + 0.05 * joy * Math.abs(Math.sin(t * 8 + 2)), girl.g.position); girl.g.visible = t > MISS - 1.8; girl.g.rotation.y = lerp(lerp(lerp(0, -1.75, ramp(come, 0.7, 1)), 1.3, aside), 0.2, ramp(t, TOSS + 0.8, TOSS + 1.1))
        const throws = hold(t, TOSS - 0.05, TOSS + 0.1, TOSS + 0.3, TOSS + 0.6); girl.arms[0].rotation.set(-1.15 * up - 0.1 - 2.4 * joy - 1.3 * fetch - 1.2 * throws, 0, 0); girl.arms[1].rotation.set(-0.7 * up - 0.1 - 2.4 * joy - 1.3 * fetch - 1.2 * throws, 0, 0)
        lids.forEach((l, i) => l.scale.setScalar(i === 1 ? Math.max(0.01, 1 - hold(t, LIFT + 0.3, LIFT + 0.36, BACK + 0.1, BACK + 0.2)) : 1)); man.arms[0].rotation.x = -0.35 - 0.12 * startle
        reds.forEach((o, i) => { const go = TOSS + 0.05 + i * 0.18, k = part(t, go, go + 0.8), w = girl.g.rotation.y; o.visible = t > BACK + 0.4; a.set(gu + 0.12 * Math.sin(w) + (i ? 0.05 : -0.05) * Math.cos(w), girl.g.position.y + 0.17, gv + 0.12 * Math.cos(w) - (i ? 0.05 : -0.05) * Math.sin(w)); at.out(a); o.position.lerpVectors(a, dotAt[i], k); o.position.y += 0.6 * hop(k, 0, 1) + 0.008 * Math.sin(t * 2.3 + i) * +(k >= 1); o.rotation.x = -TAU * k; o.scale.setScalar(lerp(0.32, 0.92, k) * (k >= 1 ? 0.9 + 0.1 * pop(part(t, go + 0.8, go + 1.1)) : 1)) })
      },
    }
  },
})
