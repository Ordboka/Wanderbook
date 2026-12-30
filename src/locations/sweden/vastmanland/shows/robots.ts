import * as T from 'three'
import { hold, hop, lerp, part, ramp } from '@/engine/ease'
import { dots } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, beat, chord, crowd, mould } from '@/engine/stagecraft'
import { robot } from '../models'
import { UP, folk, hush, letter, name, site } from '../stage'

export const title = 'They copy everything he does'
const SIZE = 2.5, BACK = -1.08, STEP = 0.4, BLOCK = 0.12

export default defineFinale({
  text: 'The first time people could come and look at the electric robot from Västerås was in October 1973. It picked up metal blocks and put them down in patterns. That was the whole show, and it got a lot of attention.',
  source: 'https://library.e.abb.com/public/d4dd49c5d5034cd68869d6bc5c9b1480/41-44%203m6049_EN_72dpi.pdf',

  // An engineer shows eleven robots how to put down a block. In between he scratches his head and has some coffee, so they do that too. When the name is finished he thinks that nobody is looking, and dances.
  show(stage) {
    const { kit, sound, sparks } = stage; hush(stage)
    const GO = 3.7, ITCH = 6.5, SIP = 9.1, DANCE = 13, SEEN = 15.1, JOIN = 16.5, END = 19.3, at = site(stage, [-6.4, 13.75], -25, 0.42), { g } = at, word = name(stage, 10.5, [0.5, 0.24])

    // ---------- the floor of the workshop, on a quay ----------
    kit.box(g, '#8b8f94', 12.7, 0.6, 3.5, 0, -0.66, -0.1); kit.box(g, '#4f5b68', 12.5, 0.06, 3.3, 0, -0.06, -0.1); for (const z of [-1.62, 1.42]) kit.box(g, '#f2c230', 12.1, 0.004, 0.05, 0, 0, z); for (const x of [-6.05, 6.05]) kit.box(g, '#f2c230', 0.05, 0.004, 3.04, x, 0, -0.1); for (let i = 1; i < 12; i++) kit.box(g, '#465260', 0.012, 0.003, 3, -6.25 + i * 1.04, 0, -0.1)

    // ---------- eleven robots, each with a heap of blocks and a cup of coffee ----------
    const crew = word.middle.map((x, l) => {
      const r = robot(kit, g), marks = letter(word.strokes, l).flatMap((s) => dots([s], 0.205)).map((d) => ({ p: word.lay(d.x, d.y), turn: d.turn })); r.g.position.set(x, 0, BACK); r.g.scale.setScalar(SIZE)
      return { ...r, x, l, marks, heap: V(x - 0.47, 0, -0.8), cup: V(x + 0.43, 0, -0.8) }
    }), total = crew.reduce((a, r) => a + r.marks.length, 0), long = 0.205 * word.size * 0.93
    const steel = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.35 }), blocks = crowd(g, mould((o) => { kit.box(o, '#f4f1e6', long, BLOCK, 0.19); kit.box(o, '#d5d9dc', long * 0.5, 0.012, 0.09, 0, BLOCK, 0) }), total + 2, steel), heaps = crowd(g, mould((o) => { kit.box(o, '#b98a58', 0.24, 0.03, 0.24); for (let i = 0; i < 3; i++) for (const z of [-0.055, 0.055]) kit.box(o, i % 2 ? '#e4e2d8' : '#f4f1e6', 0.2, 0.07, 0.095, 0, 0.03 + i * 0.072, z) }), 11), cups = crowd(g, mould((o) => { kit.disk(o, '#ffffff', 0.05, 0.09, 0, 0, 0, 0.058, 12); kit.disk(o, '#4a2c1c', 0.05, 0.006, 0, 0.088, 0, 0.05, 12); kit.ring(o, '#ffffff', 0.026, 0.009, 0.062, 0.045, 0) }), 13)
    blocks.mesh.castShadow = heaps.mesh.castShadow = true; for (const c of crew) heaps.put(c.l, c.heap, new T.Quaternion()); heaps.send()

    // ---------- the engineer with his table, and a colleague who comes in ----------
    const T0 = V(-5.55, 0, 0.42); kit.box(g, '#d9b27c', 0.72, 0.035, 0.36, T0.x, 0.27, T0.z); for (const x of [-0.31, 0.31]) for (const z of [-0.14, 0.14]) kit.box(g, '#59626c', 0.03, 0.27, 0.03, T0.x + x, 0, T0.z + z)
    const him = folk(kit, g, '#f7f7f2', { hair: '#6b4128', trousers: '#7a5a34' }, 1.15), she = folk(kit, g, '#3f7f78', { hair: '#e0bd62', skirt: '#c8642f' }, 1.1)
    for (const s of [-1, 1]) { kit.ring(him.g, '#23232b', 0.027, 0.006, s * 0.034, 0.437, 0.09); kit.ball(him.g, '#6b4128', 0.026, s * 0.02, 0.393, 0.08, 0.013) } kit.box(him.g, '#e2683a', 0.035, 0.12, 0.012, 0, 0.2, 0.098); kit.ball(she.g, '#e0bd62', 0.05, 0, 0.53, -0.04)
    const TOP = 0.305, hand = (o: typeof him, k: number, out: T.Vector3) => { const a = o.arms[k]; return out.set((k ? 1 : -1) * 0.02, -0.21, 0.01).applyEuler(a.rotation).add(a.position).multiplyScalar(o.g.scale.x).applyEuler(o.g.rotation).add(o.g.position) }

    /** How long they have been working: the clock stands still for an itch and for coffee. */
    const busy = (t: number) => Math.max(0, Math.min(t, ITCH) - GO) + Math.max(0, Math.min(t, SIP) - ITCH - 1.1) + Math.max(0, t - SIP - 1.5)
    const p = V(), q = new T.Quaternion(), to = V(), pick = V(), drop = V(), rest = V(), grip = V(), step = (t: number) => (t - DANCE) * 7.4, HOVER = 0.24
    const groove = (t: number) => hold(t, DANCE - 0.1, DANCE + 0.2, SEEN - 0.08, SEEN) + hold(t, JOIN, JOIN + 0.25, END, END + 1)
    const BASS = [40, 40, 47, 40, 43, 43, 50, 43, 45, 45, 52, 45, 47, 47, 50, 47], HOOK = [76, 79, 0, 76, 83, 0, 81, 79, 0, 76, 74, 76, 0, 71, 74, 0], BEAT = Math.PI / 7.4 / 2
    const disco = (from: number, n: number): Cue[] => beat(from, BEAT, n, (i) => { if (i % 2 === 0) sound.note(BASS[(i / 2) % 16], { voice: 'brass', dur: 0.2, vol: 0.07 }); if (i % 4 === 0) sound.note(33, { voice: 'wood', dur: 0.12, vol: 0.3 }); else if (i % 2 === 0) sound.hiss({ from: 5200, to: 3800, dur: 0.07, vol: 0.09 }); if (HOOK[i % 16]) sound.note(HOOK[i % 16], { voice: 'glass', dur: 0.16, vol: 0.07 }) })
    const works = Array.from({ length: 24 }, (_, i) => { let t = GO; while (busy(t) < i * STEP + STEP * 0.93 && t < 20) t += 0.01; return t }), most = Math.max(...crew.map((c) => c.marks.length))
    return {
      seconds: END,
      cues: [
        [0.75, () => sound.note(64, { voice: 'wood', dur: 0.15, vol: 0.2 })], ...beat(1.35, 0.13, 5, () => sound.hiss({ from: 3000, to: 1800, dur: 0.06, vol: 0.07 })), [2.55, () => sound.hiss({ from: 700, to: 1500, dur: 0.5, vol: 0.08 })], [3.2, () => sound.tune('76:.5 83:.5', { bpm: 300, voice: 'glass', vol: 0.09 })],
        [GO, () => sound.glide(90, 260, { dur: 0.4, vol: 0.05, type: 'sawtooth' })], ...works.slice(0, most).flatMap((t, i): Cue[] => [[t, () => { sound.note([64, 67, 71, 74, 72, 69, 71, 76][i % 8], { voice: 'wood', dur: 0.14, vol: 0.16 }); sound.note([40, 40, 45, 43][Math.floor(i / 4) % 4], { voice: 'wood', dur: 0.2, vol: 0.2 }) }], [t - 0.22, () => sound.glide(420, 300, { dur: 0.09, vol: 0.018, type: 'square' })]]),
        ...beat(ITCH + 0.3, 0.13, 5, () => { sound.hiss({ from: 2400, to: 1300, dur: 0.07, vol: 0.13 }); sound.note(88, { voice: 'wood', dur: 0.03, vol: 0.04 }) }), [SIP + 0.45, () => sound.hiss({ from: 500, to: 1700, dur: 0.6, vol: 0.18 })], [SIP + 1.15, () => sound.tune('60:.4 67:.4', { bpm: 260, voice: 'organ', vol: 0.05 })],
        [DANCE - 0.75, () => sound.tune('64:.5 67:.5 71:.5 76:1', { bpm: 300, voice: 'glass', vol: 0.09 })], ...disco(DANCE, 10), [SEEN - 0.02, () => { sound.glide(900, 120, { dur: 0.22, vol: 0.1, type: 'sawtooth' }); sound.hiss({ from: 3000, to: 500, dur: 0.2, vol: 0.12 }) }], [SEEN + 0.75, () => sound.hiss({ from: 700, to: 1500, dur: 0.4, vol: 0.08 })],
        ...disco(JOIN + 0.05, 11), chord(sound, END - 0.4, [52, 59, 64, 67, 71, 76], { dur: 0.9, vol: 0.05 }), [JOIN + 0.9, () => { for (const x of [-4, -1, 2, 5]) sparks.burst(at.out(x, 1.6, -0.6), { n: 12, colors: ['#f0701e', '#f2c230', '#ffffff'], up: 1.4, size: 0.045 }) }],
      ],
      shots: [
        { at: 0, turn: at.turn + 4, pitch: 15, near: 0.05, target: at.aim(-5.25, 0.5, 0.2) }, { at: 3.1, turn: at.turn + 9, pitch: 17, near: 0.055, target: at.aim(-5.15, 0.5, 0) }, { at: 5.2, turn: at.turn + 10, pitch: 30, near: 0.17, target: at.aim(-3.2, 0.4, 0) }, { at: ITCH + 0.6, turn: at.turn + 4, pitch: 32, near: 0.2, target: at.aim(-1.2, 0.4, 0) }, { at: SIP + 0.9, turn: at.turn - 4, pitch: 38, near: 0.3, target: at.aim(1, 0.3, 0) },
        { at: DANCE - 0.9, turn: at.turn, pitch: 50, near: 0.31, target: at.aim(0.2, 0.2, 0) }, { at: DANCE + 0.4, turn: at.turn, pitch: 40, near: 0.3, target: at.aim(-0.4, 0.3, 0) }, { at: SEEN - 0.2, turn: at.turn + 8, pitch: 20, near: 0.085, target: at.aim(-4.9, 0.5, 0) }, { at: JOIN + 0.1, turn: at.turn + 8, pitch: 20, near: 0.085, target: at.aim(-4.9, 0.5, 0) }, { at: JOIN + 1.4, turn: at.turn, pitch: 48, near: 0.315, target: at.aim(0.35, 0.2, 0) }, { at: END, turn: at.turn, pitch: 46, near: 0.32, target: at.aim(0.35, 0.2, 0) },
      ],
      light: (t) => ({ night: 0, sky: ['#7fa9d8', '#eef0ea'], sun: '#fff6e4', much: 0.9 * hold(t, 0, 0.8, END - 0.7, END) }),
      play(t) {
        const w = busy(t) / STEP, itch = hold(t, ITCH - 0.02, ITCH + 0.28, ITCH + 0.9, ITCH + 1.12), sip = hold(t, SIP, SIP + 0.4, SIP + 1.1, SIP + 1.5), dance = groove(t), ph = step(t); let b = 0
        for (const { g: foot, reach, x, l, marks, heap, cup } of crew) {
          const n = marks.length, j = Math.min(n - 1, Math.floor(w)), f = w >= n ? 1 : w - j, on = t >= GO
          pick.set(heap.x, 0.28, heap.z); rest.set(x + 0.25, 1.1, BACK + 0.75); drop.copy(marks[j].p).setY(BLOCK); p.copy(j ? marks[j - 1].p : rest).setY(j ? BLOCK : rest.y)
          // To the heap, down, up, and to its place.
          if (!on) { const nod = hop(t, 0.5, 1) + hop(t, 2.3, 2.8); to.copy(rest).setY(rest.y - 0.12 * nod) } else if (f < 0.45) { to.lerpVectors(p, pick, ramp(f, 0, 0.42)); to.y += 0.28 * hop(f, 0, 0.42) } else { to.lerpVectors(pick, drop, ramp(f, 0.5, 0.92)); to.y += 0.34 * hop(f, 0.5, 0.92) }
          if (w >= n) to.lerp(rest, ramp(w, n, n + 1))
          const held = on && f >= 0.45 && f < 0.93 && w < n; grip.copy(to)
          to.y += HOVER; if (itch > 0) to.lerp(p.set(x + 0.2, 1.62 + 0.07 * Math.sin(t * 24), BACK + 0.3), itch)
          if (sip > 0) { p.set(cup.x, 0.32, cup.z).lerp(V(x + 0.1, 1.55, BACK + 0.7), ramp(sip, 0.4, 1)); to.lerp(p, ramp(sip, 0, 0.4)) }
          if (dance > 0) to.lerp(p.set(x + 0.62 * Math.sin(ph), 1.15 + 0.32 * Math.cos(ph * 2), BACK + 0.85), dance)
          to.sub(foot.position).divideScalar(SIZE); reach(to.x, to.y, to.z, lerp(-Math.PI / 2 * (1 - 0.35 * dance), Math.PI * 0.9, itch) + 0.5 * dance * Math.sin(ph * 2) + (t > SIP + 0.5 ? 0.5 * hold(t, SIP + 0.5, SIP + 0.7, SIP + 0.9, SIP + 1.1) : 0))
          const lift = ramp(sip, 0.4, 1), over = to.multiplyScalar(SIZE).add(foot.position); cups.put(l, sip > 0.4 ? p.copy(over).setY(over.y - 0.3) : p.copy(cup), q.setFromAxisAngle(V(1, 0, 0), -0.7 * hold(t, SIP + 0.5, SIP + 0.7, SIP + 0.9, SIP + 1.1) * lift), 1)
          marks.forEach((m, k) => { const there = on && (k < j || (k === j && f >= 0.93)); if (there) p.copy(m.p); else if (k === j && held) p.copy(grip).setY(grip.y - BLOCK); q.setFromAxisAngle(UP, k === j && !there ? lerp(0, m.turn, ramp(f, 0.55, 0.9)) : m.turn); blocks.put(b++, p, q, there || (k === j && held) ? 1 : 0) })
        }
        // He puts one down, scratches his head, and drinks his coffee. That is the whole course.
        const down = ramp(t, 0.35, 0.75), nip = hold(t, 2.1, 2.5, 2.95, 3.3), rub = hold(t, 1.15, 1.35, 1.95, 2.1), fun = hold(t, DANCE - 0.1, DANCE + 0.1, SEEN - 0.06, SEEN), jive = Math.max(fun, hold(t, JOIN + 0.15, JOIN + 0.4, END, END + 1)), side = ramp(t, DANCE - 0.6, DANCE - 0.1), freeze = t >= SEEN && t < JOIN + 0.2 ? 1 : 0, turn = ramp(t, SEEN + 0.1, SEEN + 0.4)
        him.g.position.set(T0.x - 0.05 + 0.05 * jive * Math.sin(ph), 0.06 * jive * Math.abs(Math.sin(ph)), T0.z - 0.34 - 0.12 * side); him.g.rotation.set(0, 0.25 + 0.45 * jive * Math.sin(ph) - 0.9 * turn * (1 - ramp(t, JOIN, JOIN + 0.3)), 0.13 * jive * Math.sin(ph))
        him.arms[1].rotation.set(lerp(lerp(-1.15, -0.95, down), -2.75, rub) * (1 - ramp(t, 3.3, 3.6)) * (1 - jive) - 2.6 * jive * (0.55 + 0.45 * Math.sin(ph)) - 2.2 * freeze * (1 - jive), 0, rub * (-0.45 + 0.16 * Math.sin(t * 24)))
        him.arms[0].rotation.set(-0.15 * (1 - jive) - 2.05 * nip - 2.6 * jive * (0.55 - 0.45 * Math.sin(ph)) - 0.6 * freeze * (1 - jive), 0, 0.3 * nip)
        hand(him, 1, p); if (t > 0.75) p.set(T0.x + 0.17, TOP, T0.z - 0.02); else p.y = Math.max(TOP, p.y - 0.05); blocks.put(b++, p, q.identity(), 0.85); blocks.put(b++, p.set(T0.x + 0.17, TOP, T0.z + 0.13), q, t > 0 ? 0.85 : 0); blocks.send()
        hand(him, 0, p); if (nip < 0.15) p.set(T0.x - 0.22, TOP, T0.z); else { p.y -= 0.05; p.z += 0.03 } cups.put(11, p, q.setFromAxisAngle(V(1, 0, 0), -0.6 * hold(t, 2.5, 2.65, 2.85, 3)), 0.95)
        // She has seen it. She drinks up, and puts down her cup.
        const walk = part(t, DANCE + 0.9, SEEN - 0.1), gulp = hold(t, SEEN + 0.55, SEEN + 0.8, SEEN + 1.1, SEEN + 1.3), put = t > JOIN - 0.05
        she.g.visible = t > DANCE + 0.9; she.g.position.set(lerp(-6.1, -6.02, walk) + 0.05 * jive * Math.sin(ph + 1) * +put, 0.02 * Math.abs(Math.sin(walk * 14)) * +(walk < 1) + (put ? 0.06 * jive * Math.abs(Math.sin(ph)) : 0), lerp(-1.5, 0.75, walk)); she.g.rotation.set(0, lerp(0.1, 0.75, ramp(walk, 0.8, 1)) + (put ? 0.5 * jive * Math.sin(ph) : 0), put ? 0.13 * jive * Math.sin(ph) : 0)
        she.arms[1].rotation.set(put ? -2.6 * jive * (0.55 + 0.45 * Math.sin(ph)) : -0.95 - 1.1 * gulp, 0, 0); she.arms[0].rotation.set(put ? -2.6 * jive * (0.55 - 0.45 * Math.sin(ph)) : -0.1, 0, 0); hand(she, 1, p); if (put) p.set(T0.x - 0.22, TOP, T0.z + 0.11); else { p.y -= 0.05; p.z += 0.02 } cups.put(12, p, q.setFromAxisAngle(V(1, 0, 0), -0.6 * gulp), she.g.visible ? 0.95 : 0); cups.send()
      },
    }
  },
})
