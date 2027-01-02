import * as T from 'three'
import { hold, hop, lerp, part, ramp } from '@/engine/ease'
import { dots, spell } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, beat, chord, crowd, follow, mould } from '@/engine/stagecraft'
import { nearest } from '../../land'
import { ground } from '../ground'
import { robot } from '../models'
import { NAME, UP, floor, folk, from, hush, repaint } from '../stage'

export const title = 'They copy everything he does'
const SIZE = 1.72, K = 0.7, STEP = 0.36, BLOCK = 0.075, WORD = 0.8, TOP = 0.13

export default defineFinale({
  text: 'The first time people could come and look at the electric robot from Västerås was in October 1973. It picked up metal blocks and put them down in patterns. That was the whole show, and it got a lot of attention.',
  source: 'https://library.e.abb.com/public/d4dd49c5d5034cd68869d6bc5c9b1480/41-44%203m6049_EN_72dpi.pdf',

  // Eleven robots come out of Västerås on the real railway, each on a wagon of its own, and stop between the fields and the lake. An engineer on the first wagon shows how to put down a block. In between he scratches his head and has some coffee, so they do that too. When the name lies along the line he thinks that nobody is looking, and dances.
  show(stage) {
    const { kit, root, sound } = stage; hush(stage, 'preface')
    const THERE = 2.5, GO = 4.5, ITCH = 7, SIP = 9.4, DANCE = 13.7, SEEN = 15.5, JOIN = 16.8, END = 19.5
    // ---------- letters that follow the track: every robot has the ground beside its wagon ----------
    const way = ground().way('malarbanan'), MID = (nearest(way, { x: -2.45, z: 4.6 }) + nearest(way, { x: 5.45, z: 3.45 })) / 2, name = spell(NAME, stage), put = (x: number, y: number, h = 0) => { const w = way.at(MID - x * WORD), o = 0.37 + (0.5 - y) * WORD * 1.02, a = w.x + w.dz * o, b = w.z - w.dx * o; return V(a, floor(a, b) + h, b) }
    const marks = [...NAME].map((_, l) => name.strokes.filter((s) => s.letter === l).flatMap((s) => dots([s], 0.2)).map((d) => { const a = put(d.x, d.y), b = put(d.x + 0.05 * Math.cos(d.turn), d.y + 0.05 * Math.sin(d.turn)); return { p: a, turn: Math.atan2(a.z - b.z, b.x - a.x) } })), centre = [...NAME].map((_, l) => { const xs = name.strokes.filter((s) => s.letter === l).flatMap((s) => Array.from({ length: 21 }, (_, k) => s.at(k / 20).x)), a = Math.min(...xs), b = Math.max(...xs); return { x: (a + b) / 2, wide: b - a } }), spots = marks.flat().map((m) => m.p)
    const u = repaint(stage, 'robots', {}, {}, (x, z) => (spots.some((p) => Math.abs(p.x - x) < 0.32 && Math.hypot(p.x - x, p.z - z) < 0.32) || spots.some((p) => Math.abs(p.x - x) < 0.25 && z > p.z && z < p.z + 0.5) || Math.hypot(x + 0.67, z - 5.14) < 0.62 || Math.hypot(x + 3.03, z - 5.51) < 0.62 || (Math.hypot(x + 3.4, z - 5.1) < 1.25) || (Math.abs(x - 6) < 10 && Math.abs(z - way.at(nearest(way, { x, z })).z) < 0.3) ? 0.05 : -1))

    // ---------- the train ----------
    const rail = (d: number) => { const p = way.at(d); return Math.max(p.y, floor(p.x, p.z)) + 0.05 }, back = (t: number) => { const k = part(t, 0, THERE); return 7.5 * (1 - k) ** 1.7 }
    const wagon = (long: number, paint = '#59626c') => { const g = kit.live(root); kit.box(g, paint, long, 0.05, 0.3, 0, TOP - 0.05, 0); kit.box(g, '#2f343c', long * 0.9, 0.03, 0.12, 0, TOP - 0.075, 0); for (const x of [-1, 1]) for (const s of [-1, 1]) for (const e of [-0.05, 0.05]) { const w = kit.disk(g, '#26262c', 0.032, 0.02, x * long * 0.32 + e, 0.032, s * 0.07 - 0.01, 0.032, 10); w.rotation.x = Math.PI / 2 } kit.rod(g, '#2f343c', [long / 2, 0.075, 0], [long / 2 + 0.06, 0.075, 0], 0.012); return { g, long } }
    const place = ({ g, long }: { g: T.Object3D; long: number }, d: number) => { const a = way.at(d + long * 0.4), b = way.at(d - long * 0.4), ya = rail(d + long * 0.4), yb = rail(d - long * 0.4); g.position.set((a.x + b.x) / 2, (ya + yb) / 2, (a.z + b.z) / 2); g.rotation.set(0, Math.atan2(-(a.z - b.z), a.x - b.x), Math.atan2(ya - yb, long * 0.8), 'YXZ') }
    const loco = wagon(0.62, '#c8402f'), HEAD = 5.58, DECK = 4.67; { const g = loco.g; kit.box(g, '#e2653a', 0.56, 0.12, 0.2, 0.02, TOP, 0); kit.box(g, '#f4efe2', 0.2, 0.22, 0.22, -0.1, TOP, 0); kit.box(g, '#8fb7c4', 0.204, 0.07, 0.18, -0.1, TOP + 0.11, 0); kit.box(g, '#8fb7c4', 0.14, 0.07, 0.224, -0.1, TOP + 0.11, 0); kit.box(g, '#59626c', 0.24, 0.02, 0.25, -0.1, TOP + 0.22, 0); kit.ball(g, kit.lit('#fff3cf'), 0.025, 0.31, TOP + 0.07, 0) }

    // ---------- eleven robots, each with a heap of blocks and a cup of coffee ----------
    const crew = centre.map(({ x, wide }, l) => { const car = wagon((wide + 0.26) * WORD - 0.07), foot = kit.live(root), arm = robot(kit, foot); foot.scale.setScalar(SIZE); return { car, foot, reach: arm.reach, marks: marks[l], d: MID - x * WORD, off: Math.min(0.32, car.long / 2 - 0.09), l } }), total = marks.reduce((a, m) => a + m.length, 0), long = 0.2 * WORD * 0.94
    const steel = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.35 }), blocks = crowd(root, mould((o) => { kit.box(o, '#2c4f86', long, BLOCK, 0.135); kit.box(o, '#7fa8dc', long * 0.62, 0.008, 0.07, 0, BLOCK, 0) }), total, steel), heaps = crowd(root, mould((o) => { kit.box(o, '#b98a58', 0.17, 0.02, 0.17); for (let i = 0; i < 3; i++) for (const z of [-0.04, 0.04]) kit.box(o, i % 2 ? '#3a62a0' : '#2c4f86', 0.14, 0.05, 0.068, 0, 0.02 + i * 0.052, z) }), 11), cup = (o: T.Object3D) => { kit.disk(o, '#ffffff', 0.05, 0.09, 0, 0, 0, 0.058, 12); kit.disk(o, '#4a2c1c', 0.05, 0.006, 0, 0.088, 0, 0.05, 12); kit.ring(o, '#ffffff', 0.026, 0.009, 0.062, 0.045, 0) }, cups = crowd(root, mould(cup), 11)
    blocks.mesh.castShadow = heaps.mesh.castShadow = true

    // ---------- the engineer with his table on the first wagon, and a colleague who comes past ----------
    const front = wagon(1), deck = kit.live(front.g, 0, TOP, 0), Q = 0.74, TABLE = 0.27; deck.rotation.y = Math.PI; deck.scale.setScalar(Q); kit.box(deck, '#d9b27c', 0.72, 0.035, 0.26, 0.05, TABLE, 0.08); for (const x of [-0.26, 0.36]) for (const z of [-0.02, 0.18]) kit.box(deck, '#59626c', 0.03, TABLE, 0.03, x, 0, z)
    const him = folk(kit, deck, '#f7f7f2', { hair: '#6b4128', trousers: '#7a5a34' }, 1.15), she = folk(kit, root, '#3f7f78', { hair: '#e0bd62', skirt: '#c8642f' }, 0.78)
    for (const s of [-1, 1]) { kit.ring(him.g, '#23232b', 0.027, 0.006, s * 0.034, 0.437, 0.09); kit.ball(him.g, '#6b4128', 0.026, s * 0.02, 0.393, 0.08, 0.013) } kit.box(him.g, '#e2683a', 0.035, 0.12, 0.012, 0, 0.2, 0.098); kit.ball(she.g, '#e0bd62', 0.05, 0, 0.53, -0.04)
    const his = [0, 1].map(() => { const o = kit.live(deck); kit.box(o, '#2c4f86', 0.18, 0.1, 0.13); kit.box(o, '#7fa8dc', 0.11, 0.01, 0.07, 0, 0.1, 0); return o }), mug = kit.live(deck), hers = kit.live(she.arms[1], 0.02, -0.25, 0.05); cup(mug); cup(hers); hers.scale.setScalar(0.8)
    const LID = TABLE + 0.035, hand = (o: typeof him, k: number, out: T.Vector3) => { const a = o.arms[k]; return out.set((k ? 1 : -1) * 0.02, -0.21, 0.01).applyEuler(a.rotation).add(a.position).multiplyScalar(o.g.scale.x).applyEuler(o.g.rotation).add(o.g.position) }

    /** How long they have been working: the clock stands still for an itch and for coffee. */
    const busy = (t: number) => Math.max(0, Math.min(t, ITCH) - GO) + Math.max(0, Math.min(t, SIP) - ITCH - 1.1) + Math.max(0, t - SIP - 1.5)
    const p = V(), q = new T.Quaternion(), to = V(), heap = V(), cuppa = V(), drop = V(), rest = V(), grip = V(), a = V(), step = (t: number) => (t - DANCE) * 7.4, HOVER = 0.24 * K
    const groove = (t: number) => hold(t, DANCE - 0.1, DANCE + 0.2, SEEN - 0.08, SEEN) + hold(t, JOIN, JOIN + 0.25, END, END + 1)
    const BASS = [40, 40, 47, 40, 43, 43, 50, 43, 45, 45, 52, 45, 47, 47, 50, 47], HOOK = [76, 79, 0, 76, 83, 0, 81, 79, 0, 76, 74, 76, 0, 71, 74, 0], BEAT = Math.PI / 7.4 / 2
    const disco = (at: number, n: number): Cue[] => beat(at, BEAT, n, (i) => { if (i % 2 === 0) sound.note(BASS[(i / 2) % 16], { voice: 'brass', dur: 0.2, vol: 0.07 }); if (i % 4 === 0) sound.note(33, { voice: 'wood', dur: 0.12, vol: 0.3 }); else if (i % 2 === 0) sound.hiss({ from: 5200, to: 3800, dur: 0.07, vol: 0.09 }); if (HOOK[i % 16]) sound.note(HOOK[i % 16], { voice: 'glass', dur: 0.16, vol: 0.07 }) })
    const most = Math.max(...crew.map((c) => c.marks.length)), works = Array.from({ length: most }, (_, i) => { let t = GO; while (busy(t) < i * STEP + STEP * 0.93 && t < 20) t += 0.01; return t })
    const first = (t: number) => { const w = way.at(MID + DECK - back(t)); return V(w.x + 0.12, rail(MID + DECK - back(t)) + 0.33, w.z + 0.05) }, HIM = first(9).toArray(), ALL: [number, number, number] = [1.2, 0, 4.4]
    const down0 = 2.75, rub0 = 3.1, nip0 = 3.75
    return {
      seconds: END,
      cues: [
        [0.1, () => sound.tune('69:.6 73:.8', { bpm: 220, voice: 'brass', vol: 0.05 })], ...Array.from({ length: 12 }, (_, i): Cue => [2.3 * (1 - (1 - i / 12) ** 0.6) + 0.05, () => { sound.note(45, { voice: 'wood', dur: 0.05, vol: 0.12 }); sound.note(43, { voice: 'wood', dur: 0.05, vol: 0.1, delay: 0.06 }) }]), [THERE - 0.7, () => sound.hiss({ from: 3800, to: 1500, dur: 0.7, vol: 0.06 })],
        [down0 + 0.1, () => sound.note(64, { voice: 'wood', dur: 0.15, vol: 0.2 })], ...beat(rub0 + 0.1, 0.13, 4, () => sound.hiss({ from: 3000, to: 1800, dur: 0.06, vol: 0.07 })), [nip0 + 0.3, () => sound.hiss({ from: 700, to: 1500, dur: 0.4, vol: 0.08 })],
        [GO, () => sound.glide(90, 260, { dur: 0.4, vol: 0.05, type: 'sawtooth' })], ...works.flatMap((t, i): Cue[] => [[t, () => { sound.note([64, 67, 71, 74, 72, 69, 71, 76][i % 8], { voice: 'wood', dur: 0.14, vol: 0.16 }); sound.note([40, 40, 45, 43][Math.floor(i / 4) % 4], { voice: 'wood', dur: 0.2, vol: 0.2 }) }], [t - 0.2, () => sound.glide(420, 300, { dur: 0.09, vol: 0.018, type: 'square' })]]),
        ...beat(ITCH + 0.3, 0.13, 5, () => { sound.hiss({ from: 2400, to: 1300, dur: 0.07, vol: 0.13 }); sound.note(88, { voice: 'wood', dur: 0.03, vol: 0.04 }) }), [SIP + 0.45, () => sound.hiss({ from: 500, to: 1700, dur: 0.6, vol: 0.18 })], [SIP + 1.15, () => sound.tune('60:.4 67:.4', { bpm: 260, voice: 'organ', vol: 0.05 })],
        [DANCE - 0.55, () => sound.tune('64:.5 67:.5 71:.5 76:1', { bpm: 330, voice: 'glass', vol: 0.09 })], ...disco(DANCE, 8), [SEEN - 0.02, () => { sound.glide(900, 120, { dur: 0.22, vol: 0.1, type: 'sawtooth' }); sound.hiss({ from: 3000, to: 500, dur: 0.2, vol: 0.12 }) }], [SEEN + 0.65, () => sound.hiss({ from: 700, to: 1500, dur: 0.4, vol: 0.08 })],
        ...disco(JOIN + 0.05, 11), chord(sound, END - 0.4, [52, 59, 64, 67, 71, 76], { dur: 0.9, vol: 0.05 }),
      ],
      shots: [
        ...follow(first, 0, THERE, (t) => ({ turn: from(lerp(-2, 14, t / THERE)), pitch: lerp(30, 24, t / THERE), near: lerp(0.11, 0.05, ramp(t, 0.6, THERE)) }), 0.25), { at: GO - 0.3, turn: from(16), pitch: 24, near: 0.05, target: HIM },
        { at: GO + 1.2, turn: from(12), pitch: 36, near: 0.17, target: [-0.9, 0.2, 4.7] }, { at: ITCH + 0.7, turn: from(9), pitch: 37, near: 0.19, target: [0.2, 0.2, 4.6] }, { at: SIP + 0.9, turn: from(6), pitch: 40, near: 0.24, target: [1, 0.1, 4.5] }, { at: DANCE - 0.6, turn: from(8), pitch: 45, near: 0.28, target: ALL }, { at: DANCE + 0.3, turn: from(8), pitch: 43, near: 0.27, target: ALL },
        { at: SEEN - 0.2, turn: from(16), pitch: 24, near: 0.055, target: HIM }, { at: JOIN + 0.1, turn: from(16), pitch: 24, near: 0.055, target: HIM }, { at: JOIN + 1.4, turn: from(8), pitch: 42, near: 0.28, target: ALL }, { at: END, turn: from(8), pitch: 40, near: 0.32, target: [1.4, 0, 3.9] },
      ],
      light: (t) => ({ night: 0, sky: ['#7fa9d8', '#ffeccb'], sun: '#fff0d0', much: 0.9 * hold(t, 0, 0.8, END - 0.7, END) }),
      play(t) {
        u.clock.value = t; const w = busy(t) / STEP, itch = hold(t, ITCH - 0.02, ITCH + 0.28, ITCH + 0.9, ITCH + 1.12), sip = hold(t, SIP, SIP + 0.4, SIP + 1.1, SIP + 1.5), dance = groove(t), ph = step(t), gone = back(t); let b = 0
        place(loco, MID + HEAD - gone); place(front, MID + DECK - gone)
        for (const { car, foot, reach, marks, d, off, l } of crew) {
          place(car, d - gone); const at = way.at(d - gone), n = marks.length, j = Math.min(n - 1, Math.floor(w)), f = w >= n ? 1 : w - j, on = t >= GO
          foot.position.copy(car.g.position); foot.position.y += TOP; const F = foot.position, spot = (o: T.Vector3, e: number, h: number, s: number) => o.set(F.x - at.dx * e + at.dz * s, F.y + h, F.z - at.dz * e - at.dx * s)
          spot(heap, -off, 0, 0.03); spot(cuppa, off, 0, 0.05); heaps.put(l, heap, q.setFromAxisAngle(UP, car.g.rotation.y))
          spot(rest, 0.17, 0.75, 0.5); drop.copy(marks[j].p); drop.y += BLOCK; if (j) { p.copy(marks[j - 1].p); p.y += BLOCK } else p.copy(rest); heap.y += 0.2
          // To the heap, down, up, and to its place.
          if (!on) { const nod = hop(t, down0, down0 + 0.4) + hop(t, nip0 + 0.1, nip0 + 0.5); to.copy(rest).setY(rest.y - 0.09 * nod) } else if (f < 0.45) { to.lerpVectors(p, heap, ramp(f, 0, 0.42)); to.y += 0.2 * hop(f, 0, 0.42) } else { to.lerpVectors(heap, drop, ramp(f, 0.5, 0.92)); to.y += 0.26 * hop(f, 0.5, 0.92) }
          if (w >= n) to.lerp(rest, ramp(w, n, n + 1))
          const held = on && f >= 0.45 && f < 0.93 && w < n; grip.copy(to)
          to.y += HOVER; if (itch > 0) to.lerp(spot(p, 0.14, 1.12 + 0.05 * Math.sin(t * 24), 0.2), itch)
          if (sip > 0) { p.copy(cuppa); p.y += 0.22; p.lerp(spot(a, 0.07, 1.05, 0.48), ramp(sip, 0.4, 1)); to.lerp(p, ramp(sip, 0, 0.4)) }
          if (dance > 0) to.lerp(spot(p, 0.43 * Math.sin(ph), 0.8 + 0.22 * Math.cos(ph * 2), 0.58), dance)
          const over = a.copy(to); to.sub(F).divideScalar(SIZE); reach(to.x, to.y, to.z, lerp((-Math.PI / 2) * (1 - 0.35 * dance), Math.PI * 0.9, itch) + 0.5 * dance * Math.sin(ph * 2) + 0.5 * hold(t, SIP + 0.5, SIP + 0.7, SIP + 0.9, SIP + 1.1))
          if (sip > 0.4) { over.y -= 0.2; p.copy(over) } else p.copy(cuppa); cups.put(l, p, q.setFromAxisAngle(V(1, 0, 0), -0.7 * hold(t, SIP + 0.5, SIP + 0.7, SIP + 0.9, SIP + 1.1)), K)
          marks.forEach((m, k) => { const there = on && (k < j || (k === j && f >= 0.93)); if (there) p.copy(m.p); else if (k === j && held) { p.copy(grip); p.y -= BLOCK } q.setFromAxisAngle(UP, k === j && !there ? lerp(car.g.rotation.y, m.turn, ramp(f, 0.55, 0.9)) : m.turn); blocks.put(b++, p, q, there || (k === j && held) ? 1 : 0) })
        } blocks.send(); heaps.send(); cups.send()
        // He puts one down, scratches his head, and drinks his coffee. That is the whole course.
        const down = ramp(t, down0 - 0.3, down0 + 0.1), nip = hold(t, nip0, nip0 + 0.3, nip0 + 0.6, nip0 + 0.85), rub = hold(t, rub0, rub0 + 0.15, rub0 + 0.5, rub0 + 0.65), jive = Math.max(hold(t, DANCE - 0.1, DANCE + 0.1, SEEN - 0.06, SEEN), hold(t, JOIN + 0.15, JOIN + 0.4, END, END + 1)), side = ramp(t, DANCE - 0.6, DANCE - 0.1), freeze = t >= SEEN && t < JOIN + 0.2 ? 1 : 0, turn = ramp(t, SEEN + 0.1, SEEN + 0.4)
        him.g.position.set(0.05 * jive * Math.sin(ph), 0.06 * jive * Math.abs(Math.sin(ph)), -0.18 - 0.02 * side); him.g.rotation.set(0, 0.2 + 0.45 * jive * Math.sin(ph) - 0.8 * turn * (1 - ramp(t, JOIN, JOIN + 0.3)), 0.13 * jive * Math.sin(ph))
        him.arms[1].rotation.set(lerp(lerp(-1.4, -1.1, down), -2.75, rub) * (1 - ramp(t, nip0 + 0.9, nip0 + 1.2)) * (1 - jive) - 2.6 * jive * (0.55 + 0.45 * Math.sin(ph)) - 2.2 * freeze * (1 - jive), 0, rub * (-0.45 + 0.16 * Math.sin(t * 24)))
        him.arms[0].rotation.set(-0.15 * (1 - jive) - 2.05 * nip - 2.6 * jive * (0.55 - 0.45 * Math.sin(ph)) - 0.6 * freeze * (1 - jive), 0, 0.3 * nip)
        hand(him, 1, p); if (t > down0 + 0.1) p.set(0.2, LID, 0.02); else p.y = Math.max(LID, p.y - 0.05); his[0].position.copy(p); his[1].position.set(0.2, LID, 0.15)
        hand(him, 0, p); if (nip < 0.15) p.set(-0.2, LID, 0.1); else { p.y -= 0.05; p.z += 0.03 } mug.position.copy(p); mug.rotation.x = -0.6 * hold(t, nip0 + 0.3, nip0 + 0.4, nip0 + 0.5, nip0 + 0.6)
        // She has seen it. She drinks up, puts down her cup, and shows how it is done.
        const walk = part(t, DANCE + 0.5, SEEN - 0.1), gulp = hold(t, SEEN + 0.45, SEEN + 0.7, SEEN + 0.9, SEEN + 1.1), free = t > JOIN - 0.05, x = lerp(HIM[0] - 1, HIM[0] - 0.36, walk) + 0.03 * jive * Math.sin(ph + 1) * +free, z = HIM[2] + 0.42
        she.g.visible = t > DANCE + 0.5; she.g.position.set(x, floor(x, z) + 0.015 * Math.abs(Math.sin(walk * 14)) * +(walk < 1) + (free ? 0.04 * jive * Math.abs(Math.sin(ph)) : 0), z); she.g.rotation.set(0, lerp(1.5, 0.9, ramp(walk, 0.8, 1)) + (free ? 0.5 * jive * Math.sin(ph) - 0.5 * ramp(t, JOIN, JOIN + 0.3) : 0), free ? 0.13 * jive * Math.sin(ph) : 0)
        she.arms[1].rotation.set(free ? -2.6 * jive * (0.55 + 0.45 * Math.sin(ph)) : -0.95 - 1.1 * gulp, 0, 0); she.arms[0].rotation.set(free ? -2.6 * jive * (0.55 - 0.45 * Math.sin(ph)) : -0.1, 0, 0); hers.visible = !free; hers.rotation.x = 0.95 + 0.5 * gulp
      },
    }
  },
})
