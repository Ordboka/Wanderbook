import * as T from 'three'
import { dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { arc, bends } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, band, beat, chord, crowd, mould, pace } from '@/engine/stagecraft'
import { cruiser } from '../models'
import { folk, hush, name, patch, site } from '../stage'

export const title = 'One more for the priest'
const PAINT = ['#f07fa8', '#58b8b4', '#f2ead6', '#d8402f', '#7fb8e6', '#f2c230', '#8a6fb8', '#3f8f5f', '#f59a5a', '#4f78c4', '#f4b6c8', '#c8402f'], CAR = 0.72
/** Each letter in one go, without a corner that a long car cannot take. */
const DRIVEN: Parameters<typeof name>[3] = {
  V: [0.7, () => [bends(0.09, [0, 1], [0.35, -0.14], [0.7, 1])]],
  A: [0.7, (p) => [bends(0.09, [0, 0], [0.35, 1.14], [0.7, 0]), p([0.2, 0.33], [0.5, 0.33])]],
  Ä: [0.7, (p) => [bends(0.09, [0, 0], [0.35, 1.14], [0.7, 0]), p([0.2, 0.33], [0.5, 0.33]), ...[0.13, 0.57].map((x) => p([x - 0.03, 1.2], [x + 0.03, 1.2]))]],
  M: [0.84, () => [bends(0.075, [0, 0], [0.04, 1.2], [0.42, 0.12], [0.8, 1.2], [0.84, 0])]],
  N: [0.66, () => [bends(0.075, [0, 0], [0.02, 1.2], [0.64, -0.2], [0.66, 1])]],
  L: [0.52, () => [bends(0.1, [0, 1], [0, 0], [0.54, 0])]],
  D: [0.68, () => [arc(bends(0.1, [0, 0.04], [0, 1], [0.24, 1]), 0.24, 0.5, 0.44, 0.5, 90, -90).lineTo(0.09, 0) as T.Path]],
}

export default defineFinale({
  text: 'When Sweden’s big meeting for old American cars was held for the first time, in 1978, there were 80 of them. In 1984 it came to Västerås, where it was held nearly every summer until 2016, and it grew to some 20,000 vehicles. Not all of them were getting married.',
  source: 'https://sv.wikipedia.org/wiki/Power_Big_Meet',

  // Twelve couples say yes from the front seat, and their veils stay behind in the wheat as the name. The priest has just sat down when somebody hoots.
  show(stage) {
    const { kit, sound } = stage; hush(stage)
    const YES = 1.5, GO = 2.5, DONE = 9.9, SAT = 11.7, HOOT = 13.2, UP = 13.8, END = 18.4, at = site(stage, [6.1, 11.7], 27), { g, y } = at, word = name(stage, 11.4, [0.2, 0.25], DRIVEN), M = word.size
    patch(at, new T.MeshStandardMaterial({ color: '#e3b85e', roughness: 1 }), 14, 5.6, 0.03, [0, 0.05]); const put = (u: number, v: number, h: number) => { const p = word.lay(u, v); return p.setY(y(p.x, p.z) + h) }
    const ROAD = -1.95, road: number[] = [], ix: number[] = []; for (let i = 0; i <= 200; i++) { const x = -6.9 + i * 0.11; for (const s of [-1, 1]) road.push(x, y(x, ROAD) + 0.05, ROAD + s * 0.2); if (i < 200) { const q = i * 2; ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2) } } { const geo = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(road.map((v, i) => { const k = Math.floor(i / 6) * 6; return at.far(road[k], ROAD) > 18.6 && i % 3 === 0 ? 11.8 : v }), 3)).setIndex(ix); geo.computeVertexNormals(); const m = new T.Mesh(geo, new T.MeshStandardMaterial({ color: '#b99a6c', roughness: 1, side: T.DoubleSide })); m.receiveShadow = true; m.userData.keep = true; g.add(m) }
    const lines = word.strokes.filter((s) => s.long > 0.5), bars = word.strokes.filter((s) => s.long > 0.2 && s.long <= 0.5), dots = word.strokes.filter((s) => s.long <= 0.2)
    // Wheat, but not where somebody has to drive.
    { const wheat = crowd(g, mould((o) => { for (let i = 0; i < 4; i++) { const a = i * 1.6, x = Math.cos(a) * 0.03, z = Math.sin(a) * 0.03; kit.rod(o, '#d29a2e', [x * 0.4, 0, z * 0.4], [x, 0.1, z], 0.005); kit.ball(o, '#f3cd62', 0.013, x * 1.15, 0.12, z * 1.15, 0.032) } }), 1500), q = new T.Quaternion(), p = V(), near = lines.flatMap((s) => Array.from({ length: 24 }, (_, i) => word.lay(s.at(i / 23).x, s.at(i / 23).y))); let n = 0; for (let i = 0; i < 6000 && n < 1500; i++) { const x = (dice(i, 1) - 0.5) * 13.4, z = (dice(i, 2) - 0.5) * 5 + 0.05; if (Math.abs(z - ROAD) < 0.32 || (x / 6.8) ** 4 + (z / 2.65) ** 4 > 1 || (x < -4.9 && z < 0 && z > -1.9) || near.some((v) => Math.hypot(v.x - x, v.z - z) < 0.27) || (Math.abs(x) < 5.6 && z > -0.65 && z < 0.85 && dice(i, 4) < 0.5)) continue; wheat.put(n++, p.set(x, y(x, z) + 0.02, z), q.setFromAxisAngle(V(0, 1, 0), i), 0.8 + 0.5 * dice(i, 3)) } for (; n < 1500; n++) wheat.put(n, p, q, 0); wheat.send() }

    // ---------- twelve couples ----------
    const lace = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.8, side: T.DoubleSide, emissive: '#ffffff', emissiveIntensity: 0.12 }), tulle = new T.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.4, side: T.DoubleSide, depthWrite: false })
    const veil = (() => { const pos: number[] = [], ix: number[] = [], n = 12; for (let i = 0; i <= n; i++) { const k = i / n, x = lerp(-0.055, -0.62, k), h = lerp(0.365, 0.045, k ** 0.55 * 0.55 + k * 0.45) + 0.015 * Math.sin(k * 9), w = lerp(0.04, 0.095, k); for (const s of [-1, 1]) pos.push(x, h, 0.045 * (1 - k) + s * w); if (i < n) { const q = i * 2; ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2) } } const geo = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setIndex(ix); geo.computeVertexNormals(); return geo })()
    const bust = (p: T.Object3D, coat: string, hair: string, s: number, skin: string) => { const o = kit.live(p, 0.03, 0.125, s * 0.05); kit.ball(o, coat, 0.045, 0, 0.055, 0, 0.065, 0.045); const h = kit.live(o, 0, 0.15, 0); kit.ball(h, skin, 0.043); kit.ball(h, hair, 0.046, -0.012, 0.012, 0, 0.038); for (const e of [-1, 1]) kit.ball(h, '#241d2b', 0.006, 0.039, 0.006, e * 0.016); return { o, h } }
    const cars = lines.map((s, i) => {
      const o = kit.live(g), skin = i % 4 === 2 ? '#a8703f' : '#f0c09a', groom = bust(o, '#2b2d3a', ['#23232b', '#6d4630', '#c9983f'][i % 3], -1, skin), bride = bust(o, '#ffffff', ['#c9983f', '#23232b', '#8a4a2a', '#e2c069'][i % 4], 1, i % 5 === 1 ? '#a8703f' : '#f0c09a'); cruiser(kit, o, PAINT[i], { open: true, seats: i % 3 ? '#fbf6ea' : '#c8402f' }); kit.box(groom.o, '#ffffff', 0.01, 0.035, 0.02, 0.042, 0.062, 0); kit.ball(groom.h, ['#23232b', '#6d4630', '#c9983f'][i % 3], 0.026, 0.03, 0.035, 0, 0.018) // the hair has to be right
      kit.ball(bride.h, '#ffffff', 0.05, -0.024, 0.01, 0, 0.043); for (let k = 0; k < 3; k++) kit.ball(bride.h, '#f4a6bc', 0.012, 0.012, 0.045, -0.02 + k * 0.02); kit.ball(o, '#f4a6bc', 0.026, 0.27, 0.145, 0.0); kit.ball(o, '#ffffff', 0.02, 0.24, 0.147, 0.03); kit.ball(o, '#ffffff', 0.02, 0.24, 0.147, -0.03)
      const w = kit.live(o); const m = new T.Mesh(veil, lace); m.castShadow = true; w.add(m); o.scale.setScalar(CAR)
      return { s, o, groom, bride, w, from: GO + 0.14 * i, laid: band(g, [s], [0], lace, { half: 0.072, z: 0.062, put }), air: band(g, [s], [0], tulle, { half: 0.108, z: 0.057, put }) }
    }), tins = crowd(g, mould((o) => { const c = kit.disk(o, '#cfd6da', 0.02, 0.05, -0.025, 0, 0, 0.02, 9); c.rotation.z = -Math.PI / 2; const l = kit.disk(o, '#d8402f', 0.0208, 0.024, -0.012, 0, 0, 0.0208, 9); l.rotation.z = -Math.PI / 2 }), 12 * 4)

    // ---------- the priest ----------
    const HERE = V(-6.05, 0, -0.62); HERE.y = y(HERE.x, HERE.z) + 0.03; kit.box(g, '#a67a4c', 0.34, 0.17, 0.26, HERE.x, HERE.y, HERE.z); kit.box(g, '#8a6a4c', 0.345, 0.02, 0.265, HERE.x, HERE.y + 0.07, HERE.z)
    const priest = folk(kit, g, '#26262e', { hair: '#a9a29a', trousers: '#26262e' }, 0.86); kit.box(priest.g, '#ffffff', 0.05, 0.03, 0.02, 0, 0.332, 0.062); kit.box(priest.g, '#ffffff', 0.022, 0.09, 0.012, -0.018, 0.25, 0.08); kit.box(priest.g, '#ffffff', 0.022, 0.09, 0.012, 0.018, 0.25, 0.08); const book = kit.live(priest.arms[0], 0, -0.2, 0.02); kit.box(book, '#a4523c', 0.09, 0.025, 0.12, 0, 0, 0); kit.box(book, '#fffbea', 0.082, 0.02, 0.112, 0.005, 0.006, 0); const cloth = kit.live(priest.arms[1], 0, -0.2, 0.02); kit.ball(cloth, '#ffffff', 0.035, 0, 0, 0.02, 0.045, 0.02)

    // ---------- the tables ----------
    const COATS = ['#f4f1e6', '#7fb3a0', '#e8a0b0'], party = [
      ...bars.map((b, i) => { const o = kit.live(g), c = b.at(0.5), to = put(c.x, c.y, 0.03); kit.box(o, '#ffffff', 0.4 * M, 0.17, 0.13, 0, 0, 0); kit.box(o, '#f6e6ea', 0.4 * M + 0.01, 0.03, 0.14, 0, 0.13, 0); for (let k = 0; k < 4; k++) { kit.ball(o, ['#f4a6bc', '#f2c230', '#d8402f', '#8fc05a'][k], 0.022, -0.15 + k * 0.1, 0.19, 0.02) } return { o, to, from: V(to.x, y(to.x, 2.45) + 0.03, 2.45), go: 7.4 + i * 0.35, who: [-1, 1].map((s) => ({ ...folk(kit, g, COATS[(i + (s > 0 ? 1 : 0)) % 3], { hair: ['#6d4630', '#e2c069', '#23232b'][i % 3], skirt: s > 0 ? '#5a6f9a' : undefined }, 0.62), s })) } }),
      ...dots.map((b, i) => { const o = kit.live(g), c = b.at(0.5), to = put(c.x, c.y, 0.03); kit.lathe(o, '#ffffff', [[0.115, 0], [0.095, 0.16], [0, 0.165]], 0, 0, 0, 14); for (const [k, r] of [0.075, 0.052, 0.03].entries()) { kit.disk(o, k % 2 ? '#ffffff' : '#f4a6bc', r, 0.055, 0, 0.165 + k * 0.055, 0) } kit.ball(o, '#d8402f', 0.018, 0, 0.345, 0); return { o, to, from: V(to.x + (i ? 0.5 : -0.5), y(to.x, -1.6) + 0.03, -1.6), go: 8.6 + i * 0.3, who: [{ ...folk(kit, g, '#f4f1e6', { hair: i ? '#6d4630' : '#23232b' }, 0.62), s: -1 }] } }),
    ]

    // ---------- and all the others who want to get married today ----------
    const looks = [0, 1, 2, 3, 4].map((k) => crowd(g, mould((o) => { cruiser(kit, o, PAINT[k * 2], { open: k % 2 === 0, roof: '#fbf6ea' }); if (k % 2 === 0) for (const s of [-1, 1]) { kit.ball(o, s > 0 ? '#ffffff' : '#2b2d3a', 0.045, 0.03, 0.18, s * 0.05, 0.065); kit.ball(o, '#f0c09a', 0.043, 0.03, 0.275, s * 0.05); kit.ball(o, s > 0 ? '#ffffff' : '#6d4630', 0.047, 0.012, 0.288, s * 0.05, 0.038) } kit.ball(o, '#f4a6bc', 0.026, 0.27, 0.145, 0) }), 5)), QUEUE = 24, GAP = 0.6
    looks.forEach((l) => (l.mesh.castShadow = true)); const p = V(), a = V(), b = V(), q = new T.Quaternion(), e = new T.Euler(), HORN = [57, 60, 64, 65, 67, 69]
    const horn = (at: number, n: number, dur = 0.3, vol = 0.06): Cue => [at, () => { sound.note(n, { voice: 'brass', dur, vol }); sound.note(n + 4, { voice: 'brass', dur, vol: vol * 0.8 }) }], BASS = [45, 49, 52, 54, 55, 54, 52, 49], ROOT = [0, 0, 5, 0, 7, 0]
    return {
      seconds: END,
      cues: [
        // Richard Wagner's Bridal Chorus, 1850.
        [0.2, () => sound.tune('60:1 65:.75 65:.25 65:2', { bpm: 152, voice: 'organ', vol: 0.09 })], [YES, () => sound.tune('79:.5 84:.5', { bpm: 300, voice: 'glass', vol: 0.08 })], horn(GO - 0.2, 64, 0.35, 0.07), [GO, () => sound.glide(60, 130, { dur: 1.4, vol: 0.07, type: 'sawtooth' })],
        ...beat(GO + 0.4, 0.145, 48, (i) => { sound.note(BASS[i % 8] + ROOT[Math.floor(i / 8)], { voice: 'wood', dur: 0.16, vol: 0.2 }); if (i % 2) sound.hiss({ from: 6000, to: 4200, dur: 0.05, vol: 0.045 }) }), ...beat(GO + 0.6, 0.11, 60, (i) => { if (dice(i) < 0.75) sound.note(94 + Math.floor(dice(i, 2) * 8), { voice: 'bell', dur: 0.03, vol: 0.016 }) }), ...beat(GO + 1.56, 1.16, 5, (i) => sound.tune('69:.5 72:.5 73:.5 76:1', { bpm: 400, voice: 'glass', vol: i % 2 ? 0.05 : 0.07 })),
        ...HORN.slice(1, 5).map((n, i): Cue => horn(DONE + i * 0.13, n, 0.3, 0.05)), chord(sound, DONE + 0.7, [53, 60, 65, 69, 72], { dur: 1.3 }), [SAT, () => { sound.hiss({ from: 900, to: 400, dur: 0.6, vol: 0.12 }); sound.glide(330, 220, { dur: 0.6, vol: 0.05 }) }], horn(HOOT, 62, 0.18, 0.1), horn(HOOT + 0.26, 62, 0.4, 0.1), [UP, () => sound.glide(400, 900, { dur: 0.2, vol: 0.05 })],
        [UP + 1.1, () => { for (const o of [0, 12]) sound.tune(`${53 + o}:1 ${58 + o}:.75 ${58 + o}:.25 ${58 + o}:2 ${53 + o}:1 ${60 + o}:.75 ${57 + o}:.25 ${58 + o}:2.4`, { bpm: 196, voice: 'brass', vol: 0.065 }) }], chord(sound, UP + 3, [46, 58, 62, 65, 70], { dur: 1.4, voice: 'brass', vol: 0.035 }),
      ],
      shots: [
        { at: 0, turn: at.turn + 14, pitch: 17, near: 0.037, target: at.aim(-5.65, HERE.y + 0.3, -0.45) }, { at: GO, turn: at.turn + 10, pitch: 19, near: 0.04, target: at.aim(-5.6, HERE.y + 0.28, -0.4) }, { at: 4, turn: at.turn + 4, pitch: 30, near: 0.12, target: at.aim(-3.9, 0.4, 0.2) }, { at: 6.6, turn: at.turn + 1, pitch: 38, near: 0.21, target: at.aim(-0.8, 0.3, 0.2) }, { at: DONE - 0.6, turn: at.turn, pitch: 50, near: 0.32, target: at.aim(0.1, 0.3, 0.2) }, { at: DONE + 0.8, turn: at.turn, pitch: 50, near: 0.32, target: at.aim(0.1, 0.3, 0.2) },
        { at: SAT + 0.1, turn: at.turn + 8, pitch: 20, near: 0.05, target: at.aim(-5.75, HERE.y + 0.28, -0.75) }, { at: UP + 0.5, turn: at.turn + 6, pitch: 21, near: 0.055, target: at.aim(-5.7, HERE.y + 0.28, -0.85) }, { at: UP + 2.1, turn: at.turn, pitch: 47, near: 0.31, target: at.aim(0.1, 0.3, -0.35) }, { at: END, turn: at.turn, pitch: 46, near: 0.33, target: at.aim(0.2, 0.3, -0.35) },
      ],
      light: (t) => ({ night: 0.05, sky: ['#7f8fd8', '#ffc58a'], sun: '#ffbf7a', much: 0.85 * hold(t, 0, 0.8, END - 0.7, END) }),
      play(t) {
        // Away they go, all at once and very slowly.
        let n = 0; cars.forEach(({ s, o, groom, bride, w, from, laid, air }, i) => {
          const far = s.long, run = pace(t, from, from + 1.2 + far * 1.62, 0.1), d = run * far, k = Math.min(1, d / far), c = s.at(k), dir = s.way(k), h = 0.035
          o.position.copy(put(c.x, c.y, h)); a.copy(put(c.x + dir.x * 0.1, c.y + dir.y * 0.1, h)); b.copy(put(c.x - dir.x * 0.1, c.y - dir.y * 0.1, h)); a.sub(b); const turn = Math.atan2(-a.z, a.x), moving = hold(run, 0, 0.03, 0.96, 1)
          o.rotation.set(0, turn, Math.atan2(a.y, Math.hypot(a.x, a.z)) + 0.012 * moving * Math.sin(t * 17 + i), 'YXZ'); w.rotation.x = 0.05 * Math.sin(t * 5 + i); w.scale.set(lerp(0.35, 1, ramp(d, 0, 0.4)), 1, 1)
          const lie = d - 0.24; laid.shown(run >= 1 ? 99 : lie > 0 ? lie : -1); air.shown(run >= 1 ? 99 : lie > 0 ? lie : -1); w.visible = d > 0.03
          const kiss = i ? hold(t, DONE + 0.2 + i * 0.05, DONE + 0.5 + i * 0.05, DONE + 1.4, DONE + 1.8) : hold(t, YES, YES + 0.25, YES + 0.65, YES + 0.9) + hold(t, DONE + 0.2, DONE + 0.5, DONE + 1.4, DONE + 1.8); groom.o.rotation.set(0.24 * kiss, 0, 0); bride.o.rotation.set(-0.24 * kiss, 0, 0); groom.h.rotation.y = -1.3 * kiss; bride.h.rotation.y = 1.3 * kiss
          const shy = i ? 0 : hold(t, 0.35, 0.6, YES - 0.2, YES); bride.h.rotation.y += 0.9 * shy; groom.h.rotation.y += -0.2 * shy
          for (let m = 0; m < 4; m++) { const j = Math.abs(Math.sin(t * (13 + m) + m * 1.7 + i)) * moving; p.set((-0.42 - 0.1 * (m >> 1)) , 0.02 + 0.06 * j, (m % 2 ? 1 : -1) * (0.09 + 0.03 * (m >> 1) + 0.02 * Math.sin(t * 9 + m))).multiplyScalar(CAR).applyAxisAngle(V(0, 1, 0), turn).add(o.position); tins.put(n++, p, q.setFromEuler(e.set(0, turn + 0.6 * j, 0.7 * j)), CAR) }
        }); tins.send()
        // What makes an A an A is dinner.
        party.forEach(({ o, to, from, go, who }, i) => {
          const k = part(t, go, go + 2), w = pace(t, go, go + 2, 0.15), carry = 0.13 * hold(k, 0, 0.08, 0.9, 1), back = i < 3; o.visible = t > go - 0.4; o.position.lerpVectors(from, to, w); if (!back) o.position.x = lerp(from.x, to.x, ramp(w, 0, 0.6)); o.position.y = y(o.position.x, o.position.z) + 0.03 + carry; o.scale.setScalar(pop(part(t, go - 0.4, go - 0.1)))
          who.forEach(({ g: m, arms, s }) => { const out = s > 0 ? ramp(t, go + 2.1, go + 3) : 0, bob = 0.02 * Math.abs(Math.sin(t * 12 + s)) * (hold(k, 0, 0.05, 0.95, 1) + hold(out, 0, 0.05, 0.95, 1)); m.visible = o.visible; m.position.set(o.position.x, 0, o.position.z + s * (back ? 0.15 : 0.17) + 1.05 * out); m.position.y = y(m.position.x, m.position.z) + 0.03 + bob; m.rotation.y = s > 0 ? lerp(Math.PI, 0, ramp(out, 0, 0.2)) : 0; const cheer = hold(t, UP + 1.6, UP + 2, END, END + 1); arms.forEach((x, j) => (x.rotation.x = -1.1 * (1 - ramp(t, go + 2, go + 2.3)) - 2.5 * cheer * (0.7 + 0.3 * Math.sin(t * 9 + i + j)))); m.scale.setScalar(0.62 * Math.max(0.01, pop(part(t, go - 0.4, go - 0.1)))) })
        })
        // Up on his box, and down again. His feet hurt.
        const sit = hold(t, SAT - 0.45, SAT, UP - 0.12, UP + 0.05), look = ramp(t, HOOT + 0.3, HOOT + 0.5), bless = hold(t, 0.7, 1, YES + 0.6, YES + 1), wave = hold(t, GO + 0.1, GO + 0.4, GO + 2.4, GO + 2.8), wipe = hold(t, SAT + 0.15, SAT + 0.45, HOOT, HOOT + 0.15), jump = hop(t, UP - 0.1, UP + 0.28), again = ramp(t, UP + 0.2, UP + 0.6)
        priest.g.position.set(HERE.x, HERE.y + 0.18 - 0.1 * sit + 0.22 * jump, HERE.z + 0.1 * sit); priest.g.rotation.set(-0.08 * sit, lerp(lerp(1.15, 0, ramp(t, SAT - 1, SAT - 0.4)), lerp(0, 0.7 * look, 1 - again) + 2.6 * again, ramp(t, HOOT, HOOT + 0.1)), 0)
        priest.arms[0].rotation.set(lerp(-1.15, -0.25, sit), 0, -0.1); priest.arms[1].rotation.set(-0.2 - 1.9 * bless - 2.5 * wave - 2.45 * wipe - 2.3 * again * (0.8 + 0.2 * Math.sin(t * 7)), 0, 0.35 * Math.sin(t * 9) * wave - (0.35 + 0.12 * Math.sin(t * 15)) * wipe); cloth.visible = t > SAT - 0.1 && t < UP
        // From as far as you can see.
        const roll = pace(t, SAT - 1.6, HOOT - 0.1, 0.12), honk = hold(t, UP + 0.9, UP + 1.1, END, END + 1); for (let i = 0; i < QUEUE; i++) { const x = lerp(8.5, -5.62, roll) + i * GAP, far = at.far(x, ROAD), k = far > 18.3 ? 0 : 1; p.set(x, y(x, ROAD) + 0.055 + 0.03 * honk * Math.abs(Math.sin(t * 9 + i * 0.7)), ROAD); looks[i % 5].put(Math.floor(i / 5), p, q.setFromEuler(e.set(0, Math.PI, 0)), t > SAT - 1.7 && i < 25 ? CAR * k : 0) } looks[4].put(4, p, q, 0); looks.forEach((l) => l.send())
      },
    }
  },
})
