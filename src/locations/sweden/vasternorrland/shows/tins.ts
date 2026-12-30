import * as T from 'three'
import { boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { defineFinale, type Cue } from '@/engine/party'
import { V, beat, chord, crowd, ground as sheet, mould, pace, pen, steer } from '@/engine/stagecraft'
import { flag } from '../../shared'
import { NAME, UP, YAW, along, folk, hush, plot } from '../stage'

export const title = 'The tin gets away'

export default defineFinale({
  text: 'Skeppsmalen is a small fishing village on the High Coast, and it has the first museum in the world about surströmming. The restaurant next to it serves, among other things, surströmming. It would be a strange place to leave it out.',
  source: 'https://www.fiskevistet.se',

  // Pegs on noses, and then the opener. The tin goes off like a rocket and writes the name in what comes out of it. It lands in the bucket where it should have been opened in the first place.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage; hush(stage, 2, 19, 3, 19)
    const PEGS = 0.55, OPEN = 2.35, SECOND = 4.5, GULL = 7, DOTS = [9.5, 9.95], PLOP = 11.5, LAND = 12.4, OFF = 13.9, BITE = 15.2, END = 19.3
    const name = sheet(stage, NAME, { at: [9.05, 0.8, 9.9], wide: 9.9, lean: 0.8, yaw: YAW }), rows = [[0, 5], [7, 14]].map(([a, b]) => name.strokes.filter((s) => s.letter >= a && s.letter <= b && s.long > 0.1)), dip = name.strokes.filter((s) => s.long < 0.1).map((s) => s.at(0.5))
    const camp = plot(stage, V(6.7, 0, 13.85)), { g, aim, out } = camp, Y = 0.13, TY = Y + 0.24

    // ---------- lunch on a rock, outdoors, for a reason ----------
    const edge = (a: number, b: number, seed: number) => Array.from({ length: 16 }, (_, i): [number, number] => { const u = (i / 16) * Math.PI * 2, k = 0.93 + 0.14 * dice(i, seed); return [Math.sign(Math.cos(u)) * Math.abs(Math.cos(u)) ** 0.7 * a * k, Math.sign(Math.sin(u)) * Math.abs(Math.sin(u)) ** 0.7 * b * k] })
    kit.area(g, '#cfe6df', edge(1.72, 0.92, 4), { y: 0, h: 0.012 }); kit.area(g, '#a5695a', edge(1.6, 0.82, 5), { y: -0.05, h: 0.12 }); kit.area(g, '#86ab55', edge(1.46, 0.7, 6), { y: 0, h: Y })
    kit.box(g, '#fbf7ea', 1.62, 0.025, 0.4, 0, TY - 0.025, 0); kit.box(g, '#5b8fc0', 1.63, 0.012, 0.07, 0, TY - 0.012, 0); kit.box(g, '#fbf7ea', 1.62, 0.09, 0.008, 0, TY - 0.09, 0.2); for (const x of [-0.7, 0.7]) kit.box(g, '#8a6a4c', 0.05, 0.22, 0.32, x, Y, 0); kit.box(g, '#a9835a', 1.6, 0.025, 0.12, 0, Y + 0.1, -0.3); for (const x of [-0.65, 0.65]) kit.box(g, '#8a6a4c', 0.04, 0.1, 0.1, x, Y, -0.3)
    flag(kit, g, -1.12, Y, -0.32, 0.95); kit.lathe(g, '#5b8fc0', [[0.05, 0], [0.085, 0.045]], 0.46, TY, -0.1, 14); for (let i = 0; i < 6; i++) kit.ball(g, '#f0d68a', 0.032, 0.46 + 0.038 * Math.cos(i * 1.26), TY + 0.055, -0.1 + 0.038 * Math.sin(i * 1.26))
    kit.lathe(g, '#ffffff', [[0.035, 0], [0.06, 0.03]], -0.4, TY, 0.03, 12); for (let i = 0; i < 9; i++) kit.box(g, '#d78fb5', 0.014, 0.014, 0.014, -0.4 + (dice(i) - 0.5) * 0.07, TY + 0.028, 0.03 + (dice(i, 2) - 0.5) * 0.07)
    const LOOKS = [['#c96a52', '#b9b2a8', '#c96a52'], ['#e0a93a', '#e2c069', ''], ['#3f78b5', '#8a8279', ''], ['#5f8f58', '#4a3526', '']] as const, SX = [-0.6, -0.22, 0.2, 0.62]
    const table = LOOKS.map(([c, hair, skirt], i) => {
      const f = folk(kit, g, c, { hair, trousers: '#4a5058', ...(skirt ? { skirt } : {}), ...(i === 2 ? { hat: '#2f4a6f' } : {}) }, i === 1 ? 0.72 : 0.92), peg = kit.live(f.g, 0, 0.42, 0.1); for (const s of [-1, 1]) { const w = kit.box(peg, '#f3cf8a', 0.014, 0.075, 0.034, s * 0.012, -0.03, 0.004); w.rotation.z = s * 0.14 } kit.box(peg, '#8b9096', 0.03, 0.012, 0.038, 0, 0.0, 0.004)
      const bread = kit.live(g), slice = kit.live(bread); kit.disk(slice, '#e9d3a0', 0.1, 0.012, 0, 0, 0, 0.1, 16); for (let k = 0; k < 8; k++) kit.disk(slice, '#b98a4c', 0.012, 0.003, 0.065 * Math.cos(k * 2.4) * (0.4 + dice(k, i)), 0.011, 0.065 * Math.sin(k * 2.4) * (0.4 + dice(k, i)), 0.012, 6)
      const fish = kit.live(root); kit.ball(fish, '#aebfca', 0.075, 0, 0, 0, 0.022, 0.028); kit.ball(fish, '#e6edf0', 0.062, 0.004, -0.007, 0, 0.017, 0.024); kit.cone(fish, '#8fa3b0', 0.03, 0.045, -0.105, 0, 0, 4).rotation.z = -Math.PI / 2; for (const s of [-1, 1]) kit.ball(fish, '#23262f', 0.006, 0.052, 0.006, s * 0.02)
      return { ...f, peg, bread, fish, x: SX[i], i }
    })
    const opener = kit.live(table[2].arms[1], 0.02, -0.19, 0); kit.rod(opener, '#8b9096', [0, 0.02, 0], [0, -0.1, 0.03], 0.009); kit.rod(opener, '#c8402f', [-0.045, 0.025, 0], [0.045, 0.025, 0], 0.014)
    // She has the bucket. She is only a little late.
    const aunt = folk(kit, g, '#f2c230', { trousers: '#f2c230', hat: '#f2c230', hair: '#8a5a34' }, 0.95), pail = kit.live(g); kit.disk(pail, '#9aa3ab', 0.13, 0.2, 0, 0, 0, 0.17, 18); kit.disk(pail, kit.water('#4f9ab8', '#c5e8ee'), 0.16, 0.01, 0, 0.185, 0, 0.16, 18); kit.ring(pail, '#7d868e', 0.17, 0.011, 0, 0.2, 0).rotation.x = Math.PI / 2

    // ---------- two tins, and what is in them ----------
    const tinny = () => { const o = kit.live(root), lie = kit.live(o), can = kit.live(lie, 0, -0.045, 0); kit.disk(can, '#d8b23c', 0.115, 0.075, 0, 0.01, 0, 0.115, 22); kit.disk(can, '#c8402f', 0.117, 0.035, 0, 0.03, 0, 0.117, 22); for (const y of [0.01, 0.086]) { const r = kit.ring(can, '#e6ebee', 0.115, 0.008, 0, y, 0); r.rotation.x = Math.PI / 2 } kit.ball(can, '#f4efe3', 0.028, 0, 0.047, 0.108, 0.018, 0.014); const lids = [0.012, 0.086].map((y) => { const l = kit.live(can, 0, y, 0); kit.ball(l, '#cfd6da', 0.112, 0, 0, 0, 0.018); return l }), hole = kit.live(can, 0.05, 0.1, 0); kit.disk(hole, '#2b2f30', 0.026, 0.01, 0, -0.004, 0); return { o, lie, hole, swell(k: number) { lids.forEach((l) => l.scale.set(1, 1 + 3.2 * k, 1)) } } }
    const FOG = ['#dfe07a', '#cbd35f', '#eaE69a', '#c2cb58'], fluff = mould((q) => { const m = new T.Mesh(new T.IcosahedronGeometry(1, 1), new T.MeshStandardMaterial({ color: '#ffffff' })); q.add(m) })
    const goes = [[OPEN + 0.95, 9.15], [SECOND + 0.75, 10]], tins = rows.map((strokes, i) => { const line = pen(strokes, 0.25), specks = along(strokes, line.starts, 0.062); return { ...tinny(), line, strokes, specks, i, fire: i ? SECOND : OPEN, from: goes[i][0], to: goes[i][1] } })
    const haze = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, emissive: '#8a8f2e', emissiveIntensity: 0.35 }), clouds = tins.map((n) => { const c = crowd(root, fluff, n.specks.length + 2, haze); for (let i = 0; i < c.n; i++) c.tint(i, FOG[Math.floor(dice(i, n.i) * 4)]); return c }), jets = tins.map(() => crowd(root, fluff, 26, haze)); jets.forEach((c) => { for (let i = 0; i < 26; i++) c.tint(i, FOG[i % 4]) })
    const gull = kit.gull(root, 0, 0, 0, 0.95), beak = kit.live(gull, 0.18, 0.05, 0); kit.box(beak, '#d9b07a', 0.03, 0.09, 0.02, 0, -0.03, 0.012); kit.box(beak, '#d9b07a', 0.03, 0.09, 0.02, 0, -0.03, -0.012)

    const seat = [V(0.12, TY + 0.045, 0.04), V(-0.16, TY + 0.045, 0.04)], p = V(), w = V(), q = new T.Quaternion(), BUCKET = V(1.2, Y, 0.18), mid: [number, number, number] = [8.8, 0.5, 10.8]
    const world = (n: (typeof tins)[number], d: number, o = V()) => { n.line.at(d, o); return name.put(o.x, o.y, o.z + 0.1, o) }
    /** From the table, once around for the fright of it, and then to the first letter. */
    const starts = tins.map((n, i) => new T.CatmullRomCurve3([out(seat[i].x, seat[i].y, seat[i].z), out(seat[i].x + (i ? -0.3 : 0.3), 0.95, 0.3), out(i ? -1.2 : 1.1, 1.2, -0.5), world(n, 0).add(V(i ? 0.2 : -0.4, 0.35, 0.2)), world(n, 0)])), dropped = world(tins[0], tins[0].line.long), D = dip.map((d) => name.put(d.x + Math.sign(d.x + 1.2) * 0.03, d.y + 0.07, 0.05))
    const ends = [new T.CatmullRomCurve3([dropped, D[1].clone().add(V(0.4, 0.4, 0)), D[1], D[0], D[0].clone().add(V(0.8, 1.2, 0.8)), out(BUCKET.x - 0.1, 1.9, 0), out(BUCKET.x, Y + 0.24, BUCKET.z)], false, 'centripetal'), new T.CatmullRomCurve3([world(tins[1], tins[1].line.long), world(tins[1], tins[1].line.long).add(V(0.2, 1.1, 0.8)), out(1.2, 1.7, -0.3), out(seat[1].x + 0.12, TY + 0.045, 0.02)], false, 'centripetal')]
    const fall = (i: number, t: number) => (i ? part(t, 10, LAND) ** 1.15 : t < DOTS[1] ? lerp(0, 0.42, ramp(t, 9.15, DOTS[1])) : lerp(0.42, 1, part(t, DOTS[1], PLOP) ** 1.4))
    const where = (n: (typeof tins)[number], t: number, o = V()) => { const { i } = n; if (t < n.fire) return o.copy(starts[i].getPoint(0)); if (t < n.from) return starts[i].getPointAt(part(t, n.fire, n.from) ** 0.8, o); if (t < n.to) return world(n, pace(t, n.from, n.to, 0.05) * n.line.long, o); return ends[i].getPoint(fall(i, t), o) }
    const hiss = (at: number, dur: number, v: number): Cue => [at, () => { sound.hiss({ from: 5200, to: 2600, dur, vol: v }); sound.glide(900, 1500, { dur: Math.min(1, dur), type: 'sawtooth', vol: v * 0.22 }) }], POLKA = '67:.5 71:.5 74:.5 71:.5 72:.5 76:.5 74:1 69:.5 72:.5 76:.5 72:.5 71:.5 74:.5 71:1 67:.5 71:.5 74:.5 79:.5 78:.5 76:.5 74:1 72:.5 69:.5 66:.5 69:.5 67:1'
    return {
      seconds: END,
      cues: [
        ...beat(0.15, 0.5, 4, (i) => { sound.note(38 + i, { voice: 'wood', dur: 0.1, vol: 0.1 }); sound.glide(120, 170 + 20 * i, { dur: 0.3, vol: 0.05 }) }), ...table.map((_, i): Cue => [PEGS + i * 0.3, () => { sound.note(84 + i * 2, { voice: 'wood', dur: 0.05, vol: 0.18 }); sound.note(72 + i * 2, { voice: 'wood', dur: 0.05, vol: 0.14, delay: 0.05 }) }]),
        [OPEN - 0.06, () => { sound.note(33, { voice: 'wood', dur: 0.4, vol: 0.35 }); sparks.burst(out(0.02, TY + 0.1, 0.05), { n: 40, colors: FOG, up: 2, speed: 1, size: 0.045 }) }], hiss(OPEN, 1.6, 0.2), [OPEN + 0.12, () => sound.glide(700, 180, { dur: 0.5, vol: 0.06 })],
        ...beat(SECOND - 1, 0.14, 7, () => sound.note(76, { voice: 'wood', dur: 0.04, vol: 0.09 })), [SECOND, () => { sound.note(36, { voice: 'wood', dur: 0.4, vol: 0.3 }); sparks.burst(out(-0.12, TY + 0.1, 0.05), { n: 34, colors: FOG, up: 2, speed: 1, size: 0.045 }) }], hiss(SECOND, 1.4, 0.16),
        [OPEN + 1, () => sound.tune(POLKA, { bpm: 212, voice: 'brass', vol: 0.05 })], ...beat(OPEN + 1, 0.283, 24, (i) => { if (i % 2) for (const n of [59, 62]) sound.note(n, { voice: 'organ', dur: 0.1, vol: 0.035 }); else sound.note([43, 50, 48, 43][(i / 2) % 4], { voice: 'wood', dur: 0.12, vol: 0.13 }); sound.hiss({ from: 3600, to: 2400, dur: 0.2, vol: 0.03 }) }),
        [GULL + 0.55, () => sound.glide(1500, 420, { dur: 0.8, vol: 0.05 })], [GULL + 1.55, () => { sound.hiss({ from: 1200, to: 300, dur: 0.3, vol: 0.12 }); sparks.burst(name.put(1.5, -1.55).setY(0.05), { n: 22, colors: ['#ffffff', '#dff4f7'], up: 1.2, speed: 0.6, size: 0.03 }) }],
        ...DOTS.map((at, i): Cue => [at, () => { sound.hiss({ from: 2400, to: 900, dur: 0.16, vol: 0.2 }); sound.glide(190 - i * 40, 90, { dur: 0.18, type: 'square', vol: 0.05 }) }]), chord(sound, 10.15, [43, 55, 59, 62, 67], { dur: 1 }),
        [PLOP, () => { sound.glide(300, 90, { dur: 0.25, vol: 0.15 }); sound.hiss({ from: 1500, to: 300, dur: 0.5, vol: 0.2 }); sparks.burst(out(BUCKET.x, Y + 0.25, BUCKET.z), { n: 46, colors: ['#ffffff', '#c5e8ee', '#7fc0d6'], up: 2, speed: 0.6, size: 0.03, gravity: 5 }) }], [LAND, () => { sound.note(64, { voice: 'wood', dur: 0.1, vol: 0.22 }); sound.note(52, { voice: 'bell', dur: 0.3, vol: 0.08 }) }], ...table.map((_, i): Cue => [LAND + 0.62 + i * 0.16, () => sound.glide(500 + i * 90, 260 + i * 60, { dur: 0.1, vol: 0.09 })]),
        ...table.map((_, i): Cue => [OFF + i * 0.12, () => sound.note(90 - i * 2, { voice: 'wood', dur: 0.05, vol: 0.13 })]), ...beat(BITE, 0.3, 4, () => { sound.hiss({ from: 2600, to: 900, dur: 0.09, vol: 0.13 }); sound.note(79, { voice: 'wood', dur: 0.03, vol: 0.07 }) }),
        [BITE + 1.1, () => { perform('bridge'); sound.tune('74:.5 79:.5 83:.5 86:2', { bpm: 210, voice: 'brass', vol: 0.07 }) }], chord(sound, BITE + 1.1, [43, 55, 59, 62, 67, 71], { dur: 2.4 }),
      ],
      shots: [
        { at: 0, turn: 4, pitch: 15, near: 0.064, target: aim(0.2, 0.4, 0) }, { at: OPEN - 0.1, turn: 2, pitch: 15, near: 0.06, target: aim(0.2, 0.42, 0) }, { at: OPEN + 1, turn: 2, pitch: 19, near: 0.085, target: aim(0.1, 0.6, -0.2) }, { at: SECOND + 0.1, turn: 0, pitch: 21, near: 0.1, target: aim(0.2, 0.7, -0.4) }, { at: 6.3, turn: 0, pitch: 42, near: 0.32, target: mid }, { at: 10.3, turn: 0, pitch: 42, near: 0.32, target: mid },
        { at: PLOP - 0.1, turn: 4, pitch: 18, near: 0.075, target: aim(0.35, 0.42, 0) }, { at: BITE + 0.9, turn: 3, pitch: 16, near: 0.066, target: aim(0.15, 0.36, 0) }, { at: BITE + 2.4, turn: 0, pitch: 41, near: 0.32, target: mid }, { at: END, turn: 0, pitch: 41, near: 0.33, target: mid },
      ],
      light: (t) => ({ night: 0.16 * hold(t, 0, 1, END - 1, END), sky: ['#5f7fb8', '#ffc58a'], sun: '#ffb765', much: 0.85 * hold(t, 0, 0.8, END - 1, END) }),
      play(t) {
        for (const n of tins) {
          const { i, o, lie, hole } = n, flying = t > n.fire && t < (i ? LAND : PLOP), d = t < n.from ? -1 : pace(t, n.from, n.to, 0.05) * n.line.long
          where(n, t, p); o.position.copy(p); where(n, t + 0.03, w); w.sub(p); hole.visible = t > n.fire - 0.05; n.swell(t < n.fire ? 0.45 + 0.55 * ramp(t, 0, n.fire) : 0.1); o.visible = i === 1 || t < PLOP + 0.05
          const tremble = (i ? hold(t, SECOND - 1.1, SECOND - 0.9, SECOND, SECOND + 0.01) : hold(t, 0, 0.4, OPEN, OPEN + 0.01)) * 0.05
          if (flying && w.lengthSq() > 1e-8) { steer(q, w, Math.abs(w.y) > 0.95 * w.length() ? V(0, 0, 1) : UP); o.quaternion.copy(q); lie.rotation.set(0, 0, Math.PI / 2 * (i ? 1 - ramp(t, LAND - 0.5, LAND) : 1), 'XYZ'); if (i && t > LAND - 0.5) o.quaternion.slerp(new T.Quaternion(), ramp(t, LAND - 0.5, LAND)) } else { o.quaternion.setFromAxisAngle(UP, 0.4); lie.rotation.set(tremble * Math.sin(t * 61), 0, tremble * Math.sin(t * 53) + 0.25 * boing(t, LAND, 22, 6) * i) }
          // What it leaves behind, and what is still coming out.
          n.specks.forEach((s, k) => { const age = d - s.at, big = pop(part(age, 0, 1.1)) * (0.064 + 0.026 * dice(k, 5)) * name.size, off = 0.035; name.put(s.x + off * (dice(k, 1) - 0.5) * 2, s.y + off * (dice(k, 2) - 0.5) * 2, 0.05 * (dice(k, 3) - 0.5), p); p.y += 0.012 * Math.sin(t * 1.6 + s.x * 2 + k); clouds[i].put(k, p, q.setFromAxisAngle(UP, k * 1.7), age > 0 ? big : 0) })
          D.forEach((c, k) => { const s = i ? 0 : pop(part(t, DOTS[1 - k], DOTS[1 - k] + 0.35)) * 0.125 * name.size; clouds[i].put(n.specks.length + k, c, q.identity(), s) }); clouds[i].send()
          for (let k = 0; k < 26; k++) { const age = (t * 2.2 + k / 26) % 1, back = t - age * 0.32; if (back < n.fire || back > n.to || !flying) { jets[i].put(k, p, q, 0); continue } where(n, back, p); p.x += 0.16 * age * (dice(k, 1) - 0.5) * 2; p.y += 0.16 * age * (dice(k, 2) - 0.5) * 2; p.z += 0.12 * age * (dice(k, 3) - 0.5); jets[i].put(k, p, q.identity(), (0.03 + 0.085 * age) * (1 - part(age, 0.7, 1))) } jets[i].send()
        }

        // ---------- the gull that flew through it ----------
        const at0 = name.put(3.6, 0.35, 0.5), hit = name.put(1.4, -0.1, 0.4), sea = name.put(1.5, -1.55).setY(0.03), side = out(-0.5, Y + 0.08, 0.5), k1 = part(t, GULL - 1.3, GULL + 0.45), k2 = part(t, GULL + 0.45, GULL + 1.55), sits = t > LAND
        gull.visible = t > GULL - 1.3; if (sits) { gull.position.lerpVectors(out(-2.1, 0.05, 0.9), side, ramp(t, OFF + 0.3, OFF + 1.1)); gull.position.y += 0.35 * hop(t, OFF + 0.3, OFF + 1.1) - 0.02; gull.rotation.set(0, -0.75, 0.12 * hold(t, BITE + 0.5, BITE + 0.6, BITE + 0.7, BITE + 0.9)) } else if (k2 <= 0) { gull.position.lerpVectors(at0, hit, k1); gull.rotation.set(0, Math.PI + 0.24, 0) } else { gull.position.lerpVectors(hit, sea, k2 * k2); gull.rotation.set(Math.PI * ramp(k2, 0, 0.3), Math.PI + 0.24, 0.1); if (k2 >= 1) gull.position.y += 0.01 * Math.sin(t * 3) }
        gull.flap(sits ? (t < OFF + 1.1 ? t * 16 : 0) : k2 > 0 ? 1.2 : t * 9); beak.visible = sits

        // ---------- everybody at the table ----------
        const duck = hold(t, OPEN - 0.02, OPEN + 0.08, OPEN + 0.9, OPEN + 1.3) + hold(t, SECOND - 0.02, SECOND + 0.08, SECOND + 0.7, SECOND + 1.1)
        table.forEach(({ g: f, arms, peg, bread, fish, x, i }) => {
          const on = PEGS + i * 0.3, off = OFF + i * 0.12, pull = hold(t, on - 0.25, on - 0.05, on + 0.1, on + 0.35) + hold(t, off - 0.2, off, off + 0.12, off + 0.35), work = i === 2 ? hold(t, 1.7, 1.95, OPEN + 0.05, OPEN + 0.25) : 0, poke = i === 1 ? hold(t, SECOND - 0.35, SECOND - 0.1, SECOND + 0.03, SECOND + 0.2) : 0, eat = hold(t, BITE - 0.5, BITE - 0.1, BITE + 3, END), chew = Math.abs(Math.sin((t - BITE) * 10.4)) * hold(t, BITE, BITE + 0.05, BITE + 1.2, BITE + 1.3), awe = hold(t, OPEN + 1.2, OPEN + 1.6, 11, 12)
          f.position.set(x, Y + 0.125 - 0.13 * duck + 0.02 * chew + 0.05 * Math.abs(Math.sin(t * 9 + i)) * hold(t, BITE + 1.4, BITE + 1.6, END - 0.6, END - 0.3), -0.3 - 0.03 * duck); f.rotation.set(0.12 * work - 0.35 * duck - 0.12 * awe, (i === 1 ? 0.5 * hold(t, SECOND - 1, SECOND - 0.7, SECOND, SECOND + 0.3) : 0) + 0.4 * Math.sin(t * 1.1 + i) * awe, 0)
          peg.visible = t > on && t < off; peg.scale.setScalar(Math.max(0.01, 1.2 * pop(part(t, on, on + 0.15)))); peg.position.z = 0.1
          arms.forEach((a, k) => { a.rotation.set(lerp(lerp(-0.75 - 1.2 * (k ? work : 0) * 0.35 - 0.5 * poke * k - 0.9 * duck, -2.05, k ? pull * (i === 2 && t < OPEN ? 0 : 1) : i === 2 && t < OPEN ? pull : 0), -1.75, eat), 0, (k ? -1 : 1) * 0.42 * Math.max(eat, k ? pull : 0)) })
          f.updateMatrix(); const up = V(0, 0.385, 0.18).applyMatrix4(f.matrix), low = V(x, TY + 0.003, 0.06); if (i === 1) low.x -= 0.18;
          bread.position.lerpVectors(i === 2 ? V(0.32, TY + 0.003, 0.09) : low, up, eat); bread.rotation.x = 0.35 * eat; bread.visible = true; bread.scale.setScalar(0.9 - 0.25 * part(t, BITE, BITE + 1.2))
          const go = part(t, LAND + 0.2 + i * 0.16, LAND + 0.62 + i * 0.16), tin = out(seat[1].x + 0.12, TY + 0.1, 0.02), rest = bread.position.clone().add(V(0, 0.032, 0)); fish.visible = go > 0 && t < BITE + 1.25; camp.g.updateMatrix(); fish.position.lerpVectors(tin, out(rest.x, rest.y, rest.z), go); fish.position.y += 0.4 * hop(go, 0, 1); fish.rotation.set(0, (YAW * Math.PI) / 180 + 0.2, go < 1 ? go * Math.PI * 2 : 0.05 * Math.sin(t * 30) * (1 - part(t, LAND + 1.2, LAND + 1.6)) + 0.35 * eat * 0, 'YXZ'); fish.scale.setScalar(1 - 0.35 * part(t, BITE, BITE + 1.2))
        }); opener.visible = t < 11
        const run = ramp(t, 1.5, 2.5), late = t < 2.6; aunt.g.position.set(lerp(1.42, 1.22, run) + (late ? 0.0 : 0), Y + 0.04 * Math.abs(Math.sin(t * 13)) * hold(t, 1.4, 1.5, 2.4, 2.5) - 0.08 * duck, lerp(-0.12, -0.08, run)); aunt.g.rotation.y = lerp(-0.7, 0, ramp(t, 9.8, 10.4)); const show = hold(t, 1.6, 2, 3, 3.6)
        aunt.arms.forEach((a, k) => (a.rotation.x = -0.9 - (k ? 0 : 1.6 * show) - 0.9 * hold(t, PLOP + 0.1, PLOP + 0.3, PLOP + 1, PLOP + 1.4))); pail.position.copy(BUCKET); pail.position.y += 0.05 * hop(t, PLOP, PLOP + 0.25); pail.rotation.z = 0.1 * boing(t, PLOP, 24, 5)
      },
    }
  },
})
