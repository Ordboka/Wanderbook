import * as T from 'three'
import { hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { arc, bends } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, band, beat, blanket, chord, crowd, mould } from '@/engine/stagecraft'
import { nearest } from '../../land'
import { ground } from '../ground'
import { cruiser } from '../models'
import { UP, floor, folk, from, hush, nameOn, repaint, site } from '../stage'

export const title = 'One more for the priest'
const PAINT = ['#f07fa8', '#58b8b4', '#f2ead6', '#d8402f', '#7fb8e6', '#f2c230', '#8a6fb8', '#3f8f5f', '#f59a5a', '#4f78c4', '#f4b6c8', '#c8402f'], CAR = 0.72
/** Each letter in one go, from the side the cars come from, and without a corner that a long car cannot take. */
const DRIVEN: Parameters<typeof nameOn>[1]['own'] = {
  V: [0.7, () => [bends(0.09, [0, 1], [0.35, -0.14], [0.7, 1])]],
  A: [0.7, (p) => [bends(0.09, [0, 0], [0.35, 1.14], [0.7, 0]), p([0.2, 0.33], [0.5, 0.33])]],
  Ä: [0.7, (p) => [bends(0.09, [0, 0], [0.35, 1.14], [0.7, 0]), p([0.2, 0.33], [0.5, 0.33]), ...[0.07, 0.63].map((x) => p([x - 0.03, 1.13], [x + 0.03, 1.13]))]],
  T: [0.66, (p) => [p([0, 1], [0.66, 1]), p([0.33, 0], [0.33, 0.9])]],
  M: [0.84, () => [bends(0.075, [0, 0], [0.04, 1.2], [0.42, 0.12], [0.8, 1.2], [0.84, 0])]],
  N: [0.66, () => [bends(0.075, [0, 0], [0.02, 1.2], [0.64, -0.2], [0.66, 1])]],
  L: [0.52, () => [bends(0.1, [0.54, 0], [0, 0], [0, 1])]],
  D: [0.68, () => [arc(bends(0.1, [0, 0.04], [0, 1], [0.24, 1]), 0.24, 0.5, 0.44, 0.5, 90, -90).lineTo(0.09, 0) as T.Path]],
}

export default defineFinale({
  text: 'When Sweden’s big meeting for old American cars was held for the first time, in 1978, there were 80 of them. In 1984 it came to Västerås, where it was held nearly every summer until 2016, and it grew to some 20,000 vehicles. Not all of them were getting married.',
  source: 'https://sv.wikipedia.org/wiki/Power_Big_Meet',

  // Twelve couples come along the real E18 from the drive-in, say yes to the priest at the roadside, and turn off into the forest north of Västerås, where their veils stay behind as the name. The priest has just sat down when somebody hoots: the queue goes all the way across the county, past Köping and Arboga, to the edge of the map. Seen from the east, so that the whole road is in the picture.
  show(stage) {
    const { kit, root, sound } = stage; hush(stage)
    const YES = 1.5, GO = 2.3, DONE = 9.7, SAT = 11.5, HOOT = 12.9, UPS = 13.5, END = 18.4, MID: [number, number] = [2.95, -6.8], LANE = 1.16, at = site(stage, MID, 90), { g } = at, word = nameOn(stage, { at: MID, wide: 11.3, deep: 1.2, yaw: 90, own: DRIVEN }), M = word.size, put = (x: number, y: number, z: number) => word.put(x, y, z)
    const way = ground().way('e18'), road = (d: number, out = V()) => { const p = way.at(d); return out.set(p.x - p.dz * -0.03, Math.max(p.y, floor(p.x, p.z)) + 0.045, p.z + p.dx * -0.03) }, FRONT = nearest(way, { x: 3.95, z: -0.72 }), GAP = 0.56
    const cakes = word.strokes.filter((s) => s.long <= 0.2).map((s) => put(s.at(0.5).x, s.at(0.5).y, 0))
    const HERE = V(-5.42, 0, 1.75); at.on(HERE.x, HERE.z, 0, HERE)
    const u = repaint(stage, 'veil', {}, {}, (x, z) => { const a = MID[1] - z, v = x - MID[0]; return word.blocks(x, z, 0.36) || cakes.some((c) => Math.hypot(c.x - x, c.z - z) < 0.85) || (a > -6.1 && a < 6 && Math.abs(v - LANE) < 0.36) || (a > -6 && a < -4 && v > 0.4 && v < 3.6) || (x > 1.5 && x < 3 && z > -1.3 && z < -0.3) || (Math.abs(x - 1) < 6 && Math.abs(z - way.at(nearest(way, { x, z })).z) < 0.2) ? 0.1 : -1 })
    const lines = word.strokes.filter((s) => s.long > 0.5), bars = word.strokes.filter((s) => s.long > 0.2 && s.long <= 0.5), dots = word.strokes.filter((s) => s.long <= 0.2)

    // ---------- twelve couples, the first one has the longest way ----------
    const lace = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.8, side: T.DoubleSide, emissive: '#ffffff', emissiveIntensity: 0.16 }), tulle = new T.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.4, side: T.DoubleSide, depthWrite: false })
    const veil = (() => { const pos: number[] = [], ix: number[] = [], n = 12; for (let i = 0; i <= n; i++) { const k = i / n, x = lerp(-0.055, -0.62, k), h = lerp(0.365, 0.045, k ** 0.55 * 0.55 + k * 0.45) + 0.015 * Math.sin(k * 9), w = lerp(0.04, 0.095, k); for (const s of [-1, 1]) pos.push(x, h, 0.045 * (1 - k) + s * w); if (i < n) { const q = i * 2; ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2) } } const geo = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setIndex(ix); geo.computeVertexNormals(); return geo })()
    const bust = (p: T.Object3D, coat: string, hair: string, s: number, skin: string) => { const o = kit.live(p, 0.03, 0.125, s * 0.05); kit.ball(o, coat, 0.045, 0, 0.055, 0, 0.065, 0.045); const h = kit.live(o, 0, 0.15, 0); kit.ball(h, skin, 0.043); kit.ball(h, hair, 0.046, -0.012, 0.012, 0, 0.038); for (const e of [-1, 1]) kit.ball(h, '#241d2b', 0.006, 0.039, 0.006, e * 0.016); return { o, h } }
    const cars = lines.map((s, l) => {
      const i = lines.length - 1 - l, o = kit.live(root), skin = i % 4 === 2 ? '#a8703f' : '#f0c09a', groom = bust(o, '#2b2d3a', ['#23232b', '#6d4630', '#c9983f'][i % 3], -1, skin), bride = bust(o, '#ffffff', ['#c9983f', '#23232b', '#8a4a2a', '#e2c069'][i % 4], 1, i % 5 === 1 ? '#a8703f' : '#f0c09a'); cruiser(kit, o, PAINT[i], { open: true, seats: i % 3 ? '#fbf6ea' : '#c8402f' }); kit.box(groom.o, '#ffffff', 0.01, 0.035, 0.02, 0.042, 0.062, 0); kit.ball(groom.h, ['#23232b', '#6d4630', '#c9983f'][i % 3], 0.026, 0.03, 0.035, 0, 0.018) // the hair has to be right
      kit.ball(bride.h, '#ffffff', 0.05, -0.024, 0.01, 0, 0.043); for (let k = 0; k < 3; k++) kit.ball(bride.h, '#f4a6bc', 0.012, 0.012, 0.045, -0.02 + k * 0.02); kit.ball(o, '#f4a6bc', 0.026, 0.27, 0.145, 0.0); kit.ball(o, '#ffffff', 0.02, 0.24, 0.147, 0.03); kit.ball(o, '#ffffff', 0.02, 0.24, 0.147, -0.03)
      const w = kit.live(o), m = new T.Mesh(veil, lace); m.castShadow = true; w.add(m); o.scale.setScalar(CAR)
      // Along the road, left into the forest, and to where the letter begins. The first letter begins at the back, and so does the top of the T.
      const pts: T.Vector3[] = [], a = put(s.at(0).x, s.at(0).y, 0), b = put(s.at(0.06).x, s.at(0.06).y, 0), into = a.clone().sub(b).setY(0).normalize(), turnAt = l ? 3.75 : 1.75; for (let d = FRONT + i * GAP; way.at(d).x < turnAt; d -= 0.5) pts.push(road(d).setY(0))
      if (!l) pts.push(V(2.05, 0, -0.55)); else { const x = MID[0] + LANE; pts.push(V(x - 0.12, 0, -1.02), V(x, 0, -1.6)); const top = a.x < MID[0] - 0.3, near = a.z + (top ? 0.18 : 0.42); for (let z = -2.2; z > near + 0.3; z -= 0.6) pts.push(V(x, 0, z)); pts.push(V(x - 0.1, 0, near)); if (top) pts.push(V(MID[0] + 0.3, 0, a.z + 0.16), V(MID[0] - 0.3, 0, a.z + 0.14)); else if (pts[pts.length - 1].z < a.z + 0.2) pts.pop() }
      pts.push(a.clone().addScaledVector(into, l ? 0.16 : 0.3).setY(0), a.clone().setY(0)); const lead = new T.CatmullRomCurve3(pts, false, 'centripetal'); lead.arcLengthDivisions = 500
      return { s, i, o, groom, bride, w, lead, far: lead.getLength(), long: s.long * M * 1.1, go: GO + 0.2 * i, laid: band(root, [s], [0], lace, { half: 0.074, z: 0.03, put }), air: band(root, [s], [0], tulle, { half: 0.112, z: 0.025, put }) }
    }), tins = crowd(root, mould((o) => { const c = kit.disk(o, '#cfd6da', 0.02, 0.05, -0.025, 0, 0, 0.02, 9); c.rotation.z = -Math.PI / 2; const l = kit.disk(o, '#d8402f', 0.0208, 0.024, -0.012, 0, 0, 0.0208, 9); l.rotation.z = -Math.PI / 2 }), 12 * 4)

    // From far away a cake is only a cake, so each one gets a round piece of the same veil under it.
    const rounds = cakes.map((c) => blanket(root, lace, floor, { at: [c.x, c.z], wide: 0.46, deep: 0.5, over: 0.045 }))

    // ---------- the priest ----------
    kit.box(g, '#a67a4c', 0.34, 0.17, 0.26, HERE.x, HERE.y, HERE.z); kit.box(g, '#8a6a4c', 0.345, 0.02, 0.265, HERE.x, HERE.y + 0.07, HERE.z)
    const priest = folk(kit, g, '#26262e', { hair: '#a9a29a', trousers: '#26262e' }, 0.8); kit.box(priest.g, '#ffffff', 0.05, 0.03, 0.02, 0, 0.332, 0.062); kit.box(priest.g, '#ffffff', 0.022, 0.09, 0.012, -0.018, 0.25, 0.08); kit.box(priest.g, '#ffffff', 0.022, 0.09, 0.012, 0.018, 0.25, 0.08); const book = kit.live(priest.arms[0], 0, -0.2, 0.02); kit.box(book, '#a4523c', 0.09, 0.025, 0.12, 0, 0, 0); kit.box(book, '#fffbea', 0.082, 0.02, 0.112, 0.005, 0.006, 0); const cloth = kit.live(priest.arms[1], 0, -0.2, 0.02); kit.ball(cloth, '#ffffff', 0.035, 0, 0, 0.02, 0.045, 0.02)

    // ---------- the tables ----------
    const COATS = ['#f4f1e6', '#7fb3a0', '#e8a0b0'], here = (x: number, y: number) => at.into(put(x, y, 0)), party = [
      ...bars.map((b, i) => { const o = kit.live(g), c = b.at(0.5), to = here(c.x, c.y); kit.box(o, '#ffffff', 0.4 * M, 0.17, 0.13, 0, 0, 0); kit.box(o, '#f6e6ea', 0.4 * M + 0.01, 0.03, 0.14, 0, 0.13, 0); for (let k = 0; k < 4; k++) { kit.ball(o, ['#f4a6bc', '#f2c230', '#d8402f', '#8fc05a'][k], 0.022, -0.15 + k * 0.1, 0.19, 0.02) } return { o, to, from: V(to.x, 0, 1.3), go: 7.3 + i * 0.35, who: [-1, 1].map((s) => ({ ...folk(kit, g, COATS[(i + (s > 0 ? 1 : 0)) % 3], { hair: ['#6d4630', '#e2c069', '#23232b'][i % 3], skirt: s > 0 ? '#5a6f9a' : undefined }, 0.6), s })) } }),
      ...dots.map((b, i) => { const o = kit.live(g), c = b.at(0.5), to = here(c.x, c.y); kit.lathe(o, '#ffffff', [[0.115, 0], [0.095, 0.16], [0, 0.165]], 0, 0, 0, 14); for (const [k, r] of [0.075, 0.052, 0.03].entries()) { kit.disk(o, '#ffffff', r, 0.055, 0, 0.165 + k * 0.055, 0); kit.disk(o, '#f4a6bc', r + 0.004, 0.012, 0, 0.165 + k * 0.055, 0) } kit.ball(o, '#d8402f', 0.018, 0, 0.345, 0); return { o, to, from: V(to.x + (i ? 0.5 : -0.5), 0, -1.7), go: 8.3 + i * 0.3, who: [{ ...folk(kit, g, '#f4f1e6', { hair: i ? '#6d4630' : '#23232b' }, 0.6), s: -1 }] } }),
    ]

    // ---------- and all the others who want to get married today ----------
    const QUEUE = Math.floor((way.long - FRONT - 0.3) / 0.6), looks = [0, 1, 2, 3, 4].map((k) => crowd(root, mould((o) => { cruiser(kit, o, PAINT[k * 2], { open: k % 2 === 0, roof: '#fbf6ea' }); if (k % 2 === 0) for (const s of [-1, 1]) { kit.ball(o, s > 0 ? '#ffffff' : '#2b2d3a', 0.045, 0.03, 0.18, s * 0.05, 0.065); kit.ball(o, '#f0c09a', 0.043, 0.03, 0.275, s * 0.05); kit.ball(o, s > 0 ? '#ffffff' : '#6d4630', 0.047, 0.012, 0.288, s * 0.05, 0.038) } kit.ball(o, '#f4a6bc', 0.026, 0.27, 0.145, 0) }), Math.ceil(QUEUE / 5)))
    looks.forEach((l) => (l.mesh.castShadow = true)); const p = V(), a = V(), b = V(), q = new T.Quaternion(), e = new T.Euler(), HORN = [57, 60, 64, 65, 67, 69]
    const horn = (t: number, n: number, dur = 0.3, vol = 0.06): Cue => [t, () => { sound.note(n, { voice: 'brass', dur, vol }); sound.note(n + 4, { voice: 'brass', dur, vol: vol * 0.8 }) }], BASS = [45, 49, 52, 54, 55, 54, 52, 49], ROOT = [0, 0, 5, 0, 7, 0]
    const ROADSIDE = at.aim(-5.75, 0.24, 1.25), WHOLE: [number, number, number] = [2.4, 0, -6.4]
    return {
      seconds: END,
      cues: [
        // Richard Wagner's Bridal Chorus, 1850.
        [0.2, () => sound.tune('60:1 65:.75 65:.25 65:2', { bpm: 152, voice: 'organ', vol: 0.09 })], [YES, () => sound.tune('79:.5 84:.5', { bpm: 300, voice: 'glass', vol: 0.08 })], horn(GO - 0.2, 64, 0.35, 0.07), [GO, () => sound.glide(60, 130, { dur: 1.4, vol: 0.07, type: 'sawtooth' })],
        ...beat(GO + 0.4, 0.145, 48, (i) => { sound.note(BASS[i % 8] + ROOT[Math.floor(i / 8)], { voice: 'wood', dur: 0.16, vol: 0.2 }); if (i % 2) sound.hiss({ from: 6000, to: 4200, dur: 0.05, vol: 0.045 }) }), ...beat(GO + 0.6, 0.11, 60, (i) => { if (i % 4) sound.note(94 + ((i * 5) % 8), { voice: 'bell', dur: 0.03, vol: 0.016 }) }), ...beat(GO + 1.56, 1.16, 5, (i) => sound.tune('69:.5 72:.5 73:.5 76:1', { bpm: 400, voice: 'glass', vol: i % 2 ? 0.05 : 0.07 })),
        ...HORN.slice(1, 5).map((n, i): Cue => horn(DONE + i * 0.13, n, 0.3, 0.05)), chord(sound, DONE + 0.7, [53, 60, 65, 69, 72], { dur: 1.3 }), [SAT, () => { sound.hiss({ from: 900, to: 400, dur: 0.6, vol: 0.12 }); sound.glide(330, 220, { dur: 0.6, vol: 0.05 }) }], horn(HOOT, 62, 0.18, 0.1), horn(HOOT + 0.26, 62, 0.4, 0.1), [UPS, () => sound.glide(400, 900, { dur: 0.2, vol: 0.05 })],
        // One after the other, further and further away.
        ...Array.from({ length: 9 }, (_, i) => horn(UPS + 0.7 + i * 0.13, HORN[(i * 4) % 6], 0.16, 0.06 - i * 0.005)), [UPS + 1.9, () => { for (const o of [0, 12]) sound.tune(`${53 + o}:1 ${58 + o}:.75 ${58 + o}:.25 ${58 + o}:2 ${53 + o}:1 ${60 + o}:.75 ${57 + o}:.25 ${58 + o}:2.4`, { bpm: 220, voice: 'brass', vol: 0.065 }) }], chord(sound, UPS + 3.4, [46, 58, 62, 65, 70], { dur: 1.4, voice: 'brass', vol: 0.035 }),
      ],
      shots: [
        { at: 0, turn: from(104), pitch: 24, near: 0.055, target: ROADSIDE }, { at: GO, turn: from(102), pitch: 26, near: 0.06, target: ROADSIDE }, { at: 4.2, turn: from(96), pitch: 38, near: 0.18, target: at.aim(-3.4, 0, 0.6) }, { at: 6.8, turn: from(90), pitch: 45, near: 0.32, target: at.aim(0.2, 0, 0.1) }, { at: DONE - 0.6, turn: from(90), pitch: 46, near: 0.36, target: WHOLE }, { at: DONE + 0.8, turn: from(90), pitch: 46, near: 0.36, target: WHOLE },
        { at: SAT + 0.1, turn: from(106), pitch: 24, near: 0.055, target: at.aim(-5.55, 0.22, 1.5) }, { at: UPS + 0.4, turn: from(106), pitch: 24, near: 0.058, target: at.aim(-5.6, 0.22, 1.5) }, { at: UPS + 2.4, turn: from(80), pitch: 38, near: 0.43, target: [2, 0, -5.2] }, { at: END, turn: from(76), pitch: 36, near: 0.47, target: [1.6, 0, -5] },
      ],
      light: (t) => ({ night: 0.05, sky: ['#7f8fd8', '#ffc58a'], sun: '#ffc48a', much: 0.85 * hold(t, 0, 0.8, END - 0.7, END) }),
      play(t) {
        u.clock.value = t
        let n = 0; cars.forEach(({ s, i, o, groom, bride, w, lead, far, long, go, laid, air }) => {
          const x = Math.max(0, t - go), soft = x < 0.5 ? x * x : x - 0.25, d = Math.min(far, soft * 3.4), late = far / 3.4 + 0.25, k = part(x, late, late + long / 1.42), run = k > 0.85 ? 1 - (1 - k) ** 2 / 0.3 - 0.075 + 0.075 * part(k, 0.85, 1) : k, c = Math.min(1, run), moving = +(x > 0) * (1 - ramp(k, 0.9, 1))
          if (k <= 0) { lead.getPointAt(d / far, p); lead.getTangentAt(Math.min(1, d / far), a) } else { const v = s.at(c), y = s.way(c); put(v.x, v.y, 0).toArray().forEach((q, j) => p.setComponent(j, q)); a.copy(put(v.x + y.x * 0.05, v.y + y.y * 0.05, 0)).sub(b.copy(put(v.x - y.x * 0.05, v.y - y.y * 0.05, 0))).setY(0).normalize() }
          const h = (m: number) => { const x = p.x + a.x * m, z = p.z + a.z * m, r = way.at(nearest(way, { x, z })); return Math.max(floor(x, z) + 0.012, Math.hypot(r.x - x, r.z - z) < 0.12 ? r.y + 0.045 : 0) }, f = h(0.16), r = h(-0.16), turn = Math.atan2(-a.z, a.x)
          o.position.set(p.x, (f + r) / 2 + 0.004, p.z); o.rotation.set(0, turn, Math.atan2(f - r, 0.32) + 0.012 * moving * Math.sin(t * 17 + i), 'YXZ'); w.rotation.x = 0.05 * Math.sin(t * 5 + i); w.scale.set(lerp(0.35, 1, ramp(d, 0, 0.6)), 1, 1)
          const lie = run >= 1 ? 99 : run * s.long - 0.22; laid.shown(lie > 0 ? lie : -1); air.shown(lie > 0 ? lie : -1)
          const kiss = i ? hold(t, DONE + 0.2 + i * 0.05, DONE + 0.5 + i * 0.05, DONE + 1.4, DONE + 1.8) : hold(t, YES, YES + 0.25, YES + 0.65, YES + 0.9) + hold(t, DONE + 0.2, DONE + 0.5, DONE + 1.4, DONE + 1.8); groom.o.rotation.set(0.24 * kiss, 0, 0); bride.o.rotation.set(-0.24 * kiss, 0, 0); groom.h.rotation.y = -1.3 * kiss; bride.h.rotation.y = 1.3 * kiss
          for (let m = 0; m < 4; m++) { const j = Math.abs(Math.sin(t * (13 + m) + m * 1.7 + i)) * moving; p.set(-0.42 - 0.1 * (m >> 1), 0.02 + 0.06 * j, (m % 2 ? 1 : -1) * (0.09 + 0.03 * (m >> 1) + 0.02 * Math.sin(t * 9 + m))).multiplyScalar(CAR).applyAxisAngle(UP, turn).add(o.position); tins.put(n++, p, q.setFromEuler(e.set(0, turn + 0.6 * j, 0.7 * j)), CAR) }
        }); tins.send()
        // What makes an A an A is dinner.
        party.forEach(({ o, to, from, go, who }, i) => {
          const k = part(t, go, go + 1.7), w = ramp(k, 0, 1), carry = 0.13 * hold(k, 0, 0.08, 0.9, 1), back = i < 3; o.visible = t > go - 0.4; at.on(back ? to.x : lerp(from.x, to.x, ramp(w, 0, 0.6)), lerp(from.z, to.z, w), 0.01 + carry, o.position); o.scale.setScalar((back ? 1 : 1.2) * Math.max(0.01, pop(part(t, go - 0.4, go - 0.1)))); if (!back) rounds[i - 3].spread(ramp(t, go + 1.6, go + 2.1))
          who.forEach(({ g: m, arms, s }) => { const out = s > 0 || !back ? ramp(t, go + 1.8, go + 2.7) : 0, bob = 0.02 * Math.abs(Math.sin(t * 12 + s)) * (hold(k, 0, 0.05, 0.95, 1) + hold(out, 0, 0.05, 0.95, 1)); m.visible = o.visible; at.on(o.position.x, o.position.z + s * (back ? 0.15 : 0.2) + (back ? 0.75 : -0.4) * out, 0.01 + bob, m.position); m.rotation.y = s > 0 ? lerp(Math.PI, 0, ramp(out, 0, 0.2)) : 0; const cheer = hold(t, UPS + 2, UPS + 2.4, END, END + 1); arms.forEach((x, j) => (x.rotation.x = -1.1 * (1 - ramp(t, go + 1.7, go + 2)) - 2.5 * cheer * (0.7 + 0.3 * Math.sin(t * 9 + i + j)))); m.scale.setScalar(0.6 * Math.max(0.01, pop(part(t, go - 0.4, go - 0.1)))) })
        })
        // Up on his box, and down again. His feet hurt.
        const sit = hold(t, SAT - 0.45, SAT, UPS - 0.12, UPS + 0.05), look = ramp(t, HOOT + 0.3, HOOT + 0.5), bless = hold(t, 0.7, 1, YES + 0.6, YES + 1), wave = hold(t, GO + 0.1, GO + 0.4, GO + 2.4, GO + 2.8), wipe = hold(t, SAT + 0.15, SAT + 0.45, HOOT, HOOT + 0.15), jump = hop(t, UPS - 0.1, UPS + 0.28), again = ramp(t, UPS + 0.2, UPS + 0.6)
        priest.g.position.set(HERE.x, HERE.y + 0.18 - 0.1 * sit + 0.22 * jump, HERE.z + 0.1 * sit); priest.g.rotation.set(-0.08 * sit, lerp(lerp(-1.6, 0.1, ramp(t, SAT - 1, SAT - 0.4)), -1.7, look), 0)
        priest.arms[0].rotation.set(lerp(-1.15, -0.25, sit), 0, -0.1); priest.arms[1].rotation.set(-0.2 - 1.9 * bless - 2.5 * wave - 2.45 * wipe - 2.3 * again * (0.8 + 0.2 * Math.sin(t * 7)), 0, 0.35 * Math.sin(t * 9) * wave - (0.35 + 0.12 * Math.sin(t * 15)) * wipe); cloth.visible = t > SAT - 0.1 && t < UPS
        // From as far as you can see.
        const roll = 1 - (1 - part(t, SAT - 1.3, HOOT - 0.1)) ** 2, honk = hold(t, UPS + 0.6, UPS + 0.8, END, END + 1); for (let i = 0; i < looks.length * looks[0].n; i++) { const d = FRONT + i * 0.6 + 7 * (1 - roll), on = i < QUEUE && d < way.long - 0.2 && t > SAT - 1.4, c = way.at(Math.min(d, way.long - 0.2)); road(Math.min(d, way.long - 0.2), p); p.y += 0.03 * honk * Math.abs(Math.sin(t * 9 - i * 0.7)); looks[i % 5].put(Math.floor(i / 5), p, q.setFromEuler(e.set(0, Math.atan2(c.dz, -c.dx), 0)), on ? CAR : 0) } looks.forEach((l) => l.send())
      },
    }
  },
})
