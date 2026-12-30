import * as T from 'three'
import { dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { Kit } from '@/engine/kit'
import { dots } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { beat, blanket, chord, crowd, mould, onLand } from '@/engine/stagecraft'
import { home } from '../../shared'
import { NAME, V, WIDER, filled, folk, from, hush, plot, turnY } from '../stage'

export const title = 'Do not touch the floor'
const YAW = -90, MID: [number, number] = [-10.75, 4.6], WIDE = 13

/** What a house in Småland has to stand on: how high the seat is, and the thing itself, facing +z. */
const FURNITURE: [seat: number, build: (kit: Kit, g: T.Object3D) => void][] = [
  [0.17, (kit, g) => { kit.box(g, '#ffffff', 0.25, 0.035, 0.25, 0, 0.135, 0); for (const x of [-1, 1]) for (const z of [-1, 1]) kit.box(g, '#e6e0d4', 0.03, 0.14, 0.03, x * 0.1, 0, z * 0.1); for (const x of [-0.1, 0, 0.1]) kit.box(g, '#ffffff', 0.026, 0.24, 0.024, x, 0.16, -0.11); kit.box(g, '#ffffff', 0.25, 0.05, 0.03, 0, 0.37, -0.11) }],
  [0.15, (kit, g) => { kit.disk(g, '#ffffff', 0.15, 0.035, 0, 0.115, 0, 0.15, 18); for (let i = 0; i < 3; i++) kit.rod(g, '#e6e0d4', [Math.sin(i * 2.1) * 0.13, 0, Math.cos(i * 2.1) * 0.13], [Math.sin(i * 2.1) * 0.06, 0.12, Math.cos(i * 2.1) * 0.06], 0.016) }],
  [0.21, (kit, g) => { kit.box(g, '#ffffff', 0.4, 0.035, 0.3, 0, 0.175, 0); for (const x of [-1, 1]) for (const z of [-1, 1]) kit.box(g, '#e6e0d4', 0.032, 0.18, 0.032, x * 0.17, 0, z * 0.12); kit.box(g, '#f4efe4', 0.14, 0.006, 0.3, 0, 0.21, 0) }],
  [0.2, (kit, g) => { kit.box(g, '#ffffff', 0.38, 0.17, 0.25, 0, 0, 0); kit.box(g, '#f2ece0', 0.4, 0.03, 0.27, 0, 0.17, 0); for (const y of [0.03, 0.1]) { kit.box(g, '#f2ece0', 0.32, 0.055, 0.01, 0, y, 0.127); for (const x of [-0.08, 0.08]) kit.ball(g, '#8a6a4c', 0.012, x, y + 0.028, 0.137) } }],
  [0.17, (kit, g) => { kit.box(g, '#ffffff', 0.44, 0.09, 0.27, 0, 0.04, 0); kit.box(g, '#f7f3ea', 0.42, 0.05, 0.25, 0, 0.12, 0); kit.box(g, '#ffffff', 0.44, 0.2, 0.05, 0, 0.13, -0.13); for (const s of [-1, 1]) kit.box(g, '#ffffff', 0.05, 0.13, 0.27, s * 0.22, 0.1, 0) }],
]
/** Every child has a colour, and takes only that. Mostly. */
const COLORS = [['#e0483a', '#ec6a55'], ['#3f86c9', '#5b9edb'], ['#f5c83a', '#f8d768'], ['#fbf8f0', '#efe6d4'], ['#e27fa8', '#efa0c0'], ['#f08a3c', '#f5a560']]

export default defineFinale({
  text: 'The writer Astrid Lindgren grew up on a farm outside Vimmerby. She and her brother and sisters played all day long, and one of their pranks was to hop around the living room from one piece of furniture to the next. The children in her books do it too.',
  source: 'https://www.bolius.dk/astrid-lindgren-fik-inspiration-fra-barndomshjemmet-100234',

  // The floor is the sea, and that goes for the lawn as well. So the furniture has to come out of the house, piece by piece, just ahead of the children. Then grandfather comes to look for his chair.
  show(stage) {
    const { kit, root, sound, perform } = stage, y = filled(), SEA = 1.35, OUT = 2.7, FULL = 10.6, DOOR = 11.9, SAT = 15.9, SEEN = 17.3, END = 19.3, KID = 0.78
    hush(stage)
    const grass = blanket(root, new T.MeshStandardMaterial({ color: '#7fae52', roughness: 0.95 }), y, { at: [MID[0] + 0.2, MID[1]], wide: 6.2, deep: 16.2, over: 0.06, rim: 20.2 }), floor = (x: number, z: number) => y(x, z) + 0.06
    const name = onLand(stage, NAME, floor, { at: MID, wide: WIDE, yaw: YAW, own: WIDER }), S = name.size, FACE = (YAW * Math.PI) / 180

    // ---------- the house, and everything that was in it ----------
    const HX = -7.95, HZ = MID[1] + 1.35, { g: yard, out } = plot(stage, HX, floor(HX, HZ) - 0.02, HZ, YAW), door = kit.live(yard, -0.4, 0, 0.47); home(kit, yard, 'falu', 0, 0, { w: 1.15, d: 0.9, h: 0.72, i: 0, chimney: true })
    kit.box(yard, '#2a2320', 0.27, 0.45, 0.02, -0.275, 0, 0.46); kit.box(door, '#3f6a52', 0.25, 0.44, 0.03, 0.125, 0, 0.02); kit.box(yard, '#b7b1a1', 0.42, 0.05, 0.2, -0.275, 0, 0.56); for (const x of [-0.62, 0.66]) kit.ball(yard, '#5f8f42', 0.15, x, 0.08, 0.56, 0.13)
    const MOUTH = out(-0.275, 0.3, 0.72)
    const kids = [0, 1, 2, 3, 4, 5].map((l) => {
      const spots = dots(name.strokes.filter((s) => s.letter === l), 0.18).map((d, k) => { const p = name.put(d.x, d.y); return { p, kind: [0, 2, 1, 3, 4, 1, 0, 2, 4, 3][(k * 3 + l * 7) % 10], turn: FACE + (dice(k, l) - 0.5) * 0.7, color: COLORS[l][k % 2], tone: d.y } })
      if (l === 5) Object.assign(spots[spots.length - 1], { kind: 5, turn: FACE + 0.25 })
      const [coat, hair, trousers, skirt] = [['#d8453a', '#e2b04a', '#3f5f8f', ''], ['#3f86c9', '#7a4a30', '#5a4a3a', ''], ['#f0b93a', '#c9763a', '', '#3f6f5a'], ['#f4f1e8', '#8a5a34', '#3a4660', ''], ['#c86a9a', '#6d4630', '', '#4a5a9a'], ['#ef8a3c', '#a8623a', '#4a4f6a', '']][l], who = folk(kit, root, coat, { hair, ...(trousers ? { trousers } : { skirt }) }, KID), pace = Math.min(0.5, (FULL - OUT - 0.3) / spots.length), start = FULL - pace * spots.length
      if (!trousers) for (const s of [-1, 1]) kit.ball(who.g, hair, 0.035, s * 0.1, 0.44, -0.03)
      return { ...who, l, spots, pace, start, lawn: spots[0].p.clone().add(V(-0.42, 0, 0.1 * (l - 2.5))) }
    })
    /** When piece k of a letter lands. The first one was outside already. */
    const lands = (c: (typeof kids)[number], k: number) => (k ? c.start + k * c.pace : -1)
    const flat = kids.flatMap((c) => c.spots.map((s, k) => ({ ...s, at: lands(c, k), l: c.l, k }))), sets = FURNITURE.map(([, build], kind) => { const of = flat.filter((f) => f.kind === kind), m = crowd(root, mould((g) => build(kit, g)), of.length); m.mesh.castShadow = true; of.forEach((f, i) => m.tint(i, f.color)); return { of, m } })
    const seat = (s: { kind: number }) => (s.kind === 5 ? 0.17 : FURNITURE[s.kind][0]) * 1.12, last = kids[5].spots[kids[5].spots.length - 1]
    // Grandfather's own chair, with the dent in it.
    const chair = kit.live(root); kit.box(chair, '#3f6f5f', 0.36, 0.12, 0.32, 0, 0.03, 0); kit.box(chair, '#4c8270', 0.27, 0.05, 0.27, 0, 0.14, 0.02); kit.box(chair, '#3f6f5f', 0.36, 0.42, 0.08, 0, 0.05, -0.15); for (const s of [-1, 1]) { kit.box(chair, '#4c8270', 0.075, 0.23, 0.34, s * 0.17, 0.04, 0.01); kit.ball(chair, '#4c8270', 0.06, s * 0.13, 0.42, -0.15, 0.07) }
    const old = kit.person(root, 0, 0, 0, { coat: '#6b5f7f', trousers: '#4a4650', hair: '#eceae4', size: 0.95 }); for (const s of [-1, 1]) { kit.ring(old.head, '#3a3a40', 0.024, 0.005, s * 0.034, 0.072, 0.082); kit.ball(old.head, '#eceae4', 0.03, s * 0.022, 0.035, 0.078, 0.013) } for (const l of [old.legL, old.legR]) kit.box(l, '#c8453a', 0.085, 0.045, 0.14, 0, -0.17, 0.02)
    const paper = kit.live(root), leaves = [-1, 1].map((s) => { const o = kit.live(paper); kit.box(o, '#f4f1e8', 0.17, 0.23, 0.005, s * 0.085, -0.115, 0); for (let i = 0; i < 5; i++) kit.box(o, '#8a8780', 0.12, i ? 0.008 : 0.025, 0.008, s * 0.085, 0.07 - i * 0.035, 0); return o })
    // Down the steps, between two letters, and to the one place where a chair of his could be.
    const gapX = kids[5].spots[0].p.z - 0.32, low = MID[0] - S * 0.72, way = new T.CatmullRomCurve3([out(-0.275, 0, 0.42), out(-0.275, 0, 0.95), V(MID[0] + S * 0.69, 0, lerp(HZ, gapX, 0.45)), V(MID[0] + S * 0.6, 0, gapX - 0.05), V(MID[0], 0, gapX), V(low + 0.05, 0, gapX + 0.1), V(low - 0.05, 0, last.p.z - 0.4), V(last.p.x - 0.36, 0, last.p.z - 0.04)], false, 'centripetal'), walk = (t: number) => part(t, DOOR + 0.2, SAT - 0.45)

    const q = new T.Quaternion(), r = new T.Quaternion(), p = V(), w = V(), AXIS = V(0.6, 0.3, 0.74).normalize(), SCALE = [67, 69, 71, 74, 76, 79, 81, 83]
    return {
      seconds: END,
      cues: [
        ...[0.2, 0.5, 0.8].map((at, i): Cue => [at, () => sound.note([76, 79, 76][i], { voice: 'glass', dur: 0.2, vol: 0.08 })]), [SEA, () => { sound.glide(500, 980, { dur: 0.3, vol: 0.13, type: 'triangle' }) }], ...[0.22, 0.3, 0.37, 0.42, 0.5, 0.56].map((d, i): Cue => [SEA + d, () => sound.note(55 + i * 2, { voice: 'wood', dur: 0.08, vol: 0.16 })]),
        // Every piece that lands is a note, and the height of the letter is the height of the note.
        ...flat.filter((f) => f.k).map((f): Cue => [f.at, () => sound.note(SCALE[Math.min(7, Math.max(0, Math.round((f.tone + 0.5) * 7)))] - (f.l % 2 ? 12 : 0), { voice: 'wood', dur: 0.16, vol: 0.085 })]), ...beat(OUT, 0.5, 15, (i) => sound.note([43, 50, 48, 50][i % 4], { voice: 'wood', dur: 0.16, vol: 0.12 })),
        [FULL + 0.15, () => { perform('mills', 'castle'); sound.tune('74:.5 79:.5 83:.5 86:1.5', { bpm: 210, voice: 'glass', vol: 0.11 }) }], chord(sound, FULL + 0.15, [55, 59, 62, 67], { dur: 1.2 }), [DOOR, () => { sound.glide(240, 420, { dur: 0.45, vol: 0.06, type: 'sawtooth' }) }],
        ...Array.from({ length: 11 }, (_, i): Cue => [DOOR + 0.35 + i * 0.3, () => sound.hiss({ from: 600, to: 350, dur: 0.12, vol: 0.12 })]), [DOOR + 0.75, () => sound.hiss({ from: 700, to: 2400, dur: 0.45, vol: 0.14 })],
        [SAT, () => { sound.note(40, { voice: 'wood', dur: 0.2, vol: 0.25 }); sound.hiss({ from: 500, to: 250, dur: 0.35, vol: 0.12 }) }], [SAT + 0.35, () => sound.hiss({ from: 2500, to: 3800, dur: 0.25, vol: 0.09 })], [SEEN + 0.3, () => sound.glide(300, 760, { dur: 0.16, vol: 0.13, type: 'triangle' })], [SEEN + 0.75, () => sound.tune('67:.5 71:.5 74:.5 79:1.5', { bpm: 230, voice: 'glass', vol: 0.13 })],
      ],
      shots: [{ at: 0, turn: from(YAW + 22), pitch: 17, near: 0.115, target: [kids[1].lawn.x + 0.4, 0.95, kids[1].lawn.z - 0.2] }, { at: 2.2, turn: from(YAW + 16), pitch: 19, near: 0.125, target: [kids[1].lawn.x + 0.5, 0.95, kids[1].lawn.z] }, { at: 4.4, turn: from(YAW + 6), pitch: 28, near: 0.2, target: [MID[0] + 0.7, 0.7, MID[1] - 1.2] }, { at: 8.2, turn: from(YAW), pitch: 47, near: 0.355, target: [MID[0] + 0.3, 0.5, MID[1]] }, { at: DOOR - 0.1, turn: from(YAW), pitch: 48, near: 0.35, target: [MID[0] + 0.3, 0.5, MID[1]] },
        { at: DOOR + 1.3, turn: from(YAW - 6), pitch: 26, near: 0.15, target: [MID[0] + 0.7, 0.85, gapX - 0.3] }, { at: SAT - 0.8, turn: from(YAW - 16), pitch: 22, near: 0.1, target: [last.p.x + 0.35, 0.85, last.p.z - 0.4] }, { at: SAT + 0.5, turn: from(YAW - 20), pitch: 17, near: 0.068, target: [last.p.x + 0.05, 0.93, last.p.z - 0.2] }, { at: END, turn: from(YAW - 22), pitch: 16, near: 0.062, target: [last.p.x + 0.05, 0.93, last.p.z - 0.2] }],
      light: (t) => ({ night: 0, sky: ['#6fb2e6', '#fdf0d2'], sun: '#ffe9bd', much: 0.75 * hold(t, 0, 1, END - 0.9, END) }),
      play(t) {
        grass.spread(ramp(t, 0, 0.5)); const swing = (k: number) => 1.9 * k
        door.rotation.y = -swing(ramp(t, OUT - 0.6, OUT - 0.2) * (1 - ramp(t, FULL, FULL + 0.4)) + ramp(t, DOOR, DOOR + 0.35))
        // ---------- out it all flies ----------
        const place = (f: { p: T.Vector3; turn: number; at: number; k: number; l: number }) => {
          const FLY = 0.95, k = part(t, f.at - FLY, f.at), tumble = f.at < 0 ? 0 : (1 - k) * (f.k % 2 ? 5 : -5); p.lerpVectors(MOUTH, f.p, k); p.y += (1.3 + 0.7 * dice(f.k, f.l)) * hop(k, 0, 1) + 0.05 * hop(t, f.at, f.at + 0.16)
          turnY(q, f.turn); if (tumble) q.multiply(r.setFromAxisAngle(AXIS, tumble)); return k <= 0 ? 0 : 1.12 * Math.min(1, 0.4 + k * 2.4) * (f.at < 0 ? pop(part(t, 0, 0.3)) : 1)
        }
        sets.forEach(({ of, m }) => { of.forEach((f, i) => { const size = place(f); m.put(i, p, q, size) }); m.send() })
        { const f = flat.find((o) => o.kind === 5)!, size = place(f); chair.visible = size > 0; chair.position.copy(p); chair.quaternion.copy(q); chair.scale.setScalar(Math.max(0.01, size)); chair.scale.y *= 1 - 0.1 * hold(t, SAT, SAT + 0.1, SAT + 0.15, SAT + 0.5) }
        // ---------- six children who will drown if they put a foot wrong ----------
        const me = walk(t), him = way.getPointAt(me)
        kids.forEach((c) => {
          const { g, arms, spots, lawn, l } = c, first = SEA + 0.15 + l * 0.05; let yaw = FACE, up = 0, fly = 0
          if (t < first + 0.3) { const k = part(t, first, first + 0.3); p.copy(lawn).lerp(w.copy(spots[0].p).setY(spots[0].p.y + seat(spots[0])), k); up = 0.3 * hop(k, 0, 1) + (t < SEA ? 0.05 * Math.abs(Math.sin(t * 7 + l * 1.7)) : 0); yaw = t < SEA ? FACE + 0.6 * Math.sin(t * 2 + l * 2) : FACE; fly = k > 0 && k < 1 ? 1 : 0; if (l === 0 && t > 0.75 && t < first) { arms[1].rotation.x = -0.9; g.rotation.x = 0.25 } else g.rotation.x = 0 }
          else {
            const HOP = Math.min(0.34, c.pace * 0.8); let i = 0; while (i < spots.length - 1 && t >= lands(c, i + 1) + 0.06) i++
            // The big chair is for somebody else.
            if (l === 5 && i === spots.length - 1) i--
            const b = spots[i], a = spots[Math.max(0, i - 1)], k = i ? part(t, lands(c, i) + 0.06, lands(c, i) + 0.06 + HOP) : 1; p.lerpVectors(a.p, b.p, k); p.y = lerp(a.p.y + seat(a), b.p.y + seat(b), k); up = (0.16 + 0.25 * Math.min(1, a.p.distanceTo(b.p))) * hop(k, 0, 1); fly = k > 0 && k < 1 ? 1 : 0
            const next = spots[Math.min(spots.length - 1, i + 1)].p; if (t < FULL) { w.subVectors(k < 1 ? b.p : next, k < 1 ? a.p : b.p); yaw = Math.atan2(w.x, w.z) } else yaw = FACE; g.rotation.x = 0
            // Then they all see him. He is walking on it.
            if (t > DOOR + 0.6) yaw = Math.atan2(him.x - p.x, him.z - p.z); if (t > FULL && t < DOOR) up = 0.14 * Math.abs(Math.sin(t * 8 + l))
          }
          g.position.copy(p); g.position.y += up; g.rotation.y = yaw
          const joy = hold(t, FULL + 0.1, FULL + 0.3, DOOR - 0.1, DOOR + 0.3), shock = hold(t, DOOR + 0.75 + l * 0.05, DOOR + 0.95 + l * 0.05, SAT + 0.2, SAT + 0.8); arms.forEach((o, s) => { const wave = -0.35 - 2.3 * fly; if (!(l === 0 && !s && t < first)) o.rotation.x = l === 0 && s && t > 0.75 && t < first ? -1.1 : t < SEA ? -0.3 : wave * (1 - Math.max(joy, shock)) - 2.8 * joy - 2.5 * shock; o.rotation.z = (s ? 1 : -1) * (0.9 * fly - 0.75 * shock) })
        })
        // ---------- and one who has not been told ----------
        { const sit = ramp(t, SAT - 0.45, SAT), scared = ramp(t, SEEN + 0.3, SEEN + 0.5), step = me > 0 && me < 1; way.getPointAt(Math.min(1, me + 0.01), w); old.g.visible = t > DOOR; const yaw = step ? Math.atan2(w.x - him.x, w.z - him.z) : last.turn, chairTop = V(last.p.x, last.p.y + 0.215 - 0.17 * 0.95 + 0.02, last.p.z)
          if (me <= 0) p.copy(MOUTH).setY(floor(him.x, him.z)); else p.copy(him).setY(floor(him.x, him.z)); if (sit > 0) p.lerp(chairTop, sit); old.g.position.copy(p); old.g.position.y += 0.012 * Math.abs(Math.sin(t * 10)) * (step ? 1 : 0) + 0.12 * hop(t, SEEN + 0.3, SEEN + 0.6) + 0.06 * hop(sit, 0, 1); old.g.rotation.y = me <= 0 ? FACE : yaw
          old.walk(t * 10.5, step ? 0.5 : 0); if (sit > 0) for (const o of [old.legL, old.legR]) o.rotation.x = -1.45 * sit - 0.35 * scared + 0.12 * Math.sin(t * 16) * hold(t, SEEN + 0.4, SEEN + 0.6, SEEN + 1, SEEN + 1.4)
          const read = 1 - 0.75 * hold(t, SEEN - 0.3, SEEN, END, END + 1); for (const o of [old.armL, old.armR]) o.rotation.x = -1.35 * read - 0.2; old.head.rotation.set(0.25 * (step ? 1 : 0) + 0.35 * hold(t, SEEN + 0.05, SEEN + 0.2, SEEN + 0.5, SEEN + 0.7), 0.7 * Math.sin((t - SEEN + 1) * 5) * hold(t, SEEN - 0.6, SEEN - 0.3, SEEN, SEEN + 0.1), 0)
          paper.visible = old.g.visible; old.g.updateMatrix(); paper.position.copy(V(0.3 * (1 - read), lerp(0.26, 0.33, read), lerp(0.1, 0.24, read)).applyMatrix4(old.g.matrix)); paper.quaternion.copy(old.g.quaternion).multiply(r.setFromAxisAngle(V(1, 0, 0), lerp(-1.3, -0.35, read))); leaves.forEach((o, s) => (o.rotation.y = (s ? 1 : -1) * 0.35)) }
      },
    }
  },
})
