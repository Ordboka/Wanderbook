import * as T from 'three'
import { boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { defineFinale, type Cue } from '@/engine/party'
import { V, chord, crowd, ground, mould } from '@/engine/stagecraft'
import { clear, face, hand, writer } from '../stage'

export const title = 'Please do not land there'

export default defineFinale({
  text: 'The roof of the Arctic Cathedral was meant to be copper. That turned out to be too expensive, so the architect, Jan Inge Hovig, took aluminium instead, at half the price. Now nobody can imagine it in any other colour.',
  source: 'https://no.wikipedia.org/wiki/Ishavskatedralen',

  // Months of work: the slabs for a church, all set up on the quay. Then a gull sits down on the first one. They fall as the name, coloured side up, and the last ones fall upwards.
  show(stage) {
    const { kit, root, sound, sparks } = stage, DECK = 0.3, SIT = 1.9, TIP = 3, WRITTEN = 11.4, STAND = 11.7, BUILT = 14, LAND = 15.6, END = 18.6
    clear(stage, [-4, 7.5, 14.6, 18]); const dry = kit.group(root)
    const name = ground(stage, 'TROMS', { at: [5.2, DECK, 13.35], wide: 12.6 }), size = name.size, line = writer(name.strokes, TIP + 0.15, WRITTEN, 0)

    // ---------- the quay ----------
    kit.box(dry, '#a9aeb2', 15, 0.16, 4.7, 5.2, DECK - 0.16, 13.3); kit.box(dry, '#8b9196', 15.1, 0.1, 4.8, 5.2, DECK - 0.24, 13.3); kit.box(dry, '#a9aeb2', 3.7, 0.158, 3.3, 12.05, DECK - 0.16, 9.65)
    for (let i = 0; i < 9; i++) for (const z of [11.2, 15.4]) kit.disk(dry, '#5c5348', 0.09, 0.6, -1.9 + i * 1.78, -0.42, z); for (let i = 1; i < 8; i++) kit.box(dry, '#999fa4', 0.03, 0.004, 4.7, -2.3 + i * 1.875, DECK, 13.3)

    // ---------- slabs, like the ones of the church: white, with glass on the back ----------
    const TALL = 0.6, THICK = 0.055, STEP = 0.205, outline: [number, number][] = [[-0.23, 0], [0.23, 0], [0.23, 0.2], [0, TALL], [-0.23, 0.2]], n = Math.round((line.long * size) / STEP)
    // Between two strokes they are low and grey as the quay, so that nobody reads them.
    const slab = mould((g) => void kit.cut(g, '#ffffff', outline, THICK, 0, 0, 0)), pane = mould((g) => void kit.cut(g, '#ffffff', outline.map(([x, y]) => [x * 0.8, 0.05 + y * 0.84]), 0.012, 0, 0, -THICK / 2 - 0.004)), stub = mould((g) => void kit.box(g, '#a3a8ac', 0.16, 0.24, 0.05))
    const slabs = crowd(root, slab, n), panes = crowd(root, pane, n, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, emissive: '#ffffff', emissiveIntensity: 0.04 })), stubs = crowd(root, stub, n)
    slabs.mesh.castShadow = true
    const GLASS = ['#1f56b8', '#2b7fd0', '#173a8c', '#c22f3a', '#1f56b8', '#e08a24', '#3a9ad8', '#7a2f8c'], w = V(), p = V(), UP = V(0, 1, 0), q = new T.Quaternion(), tip = new T.Quaternion(), X = V(1, 0, 0)
    const row = Array.from({ length: n }, (_, i) => { const d = ((i + 0.5) / n) * line.long, at = line.at(d); name.put(at.x, at.y, 0, w); const spot = w.clone(); line.way(d, 0.03, at); return { spot, turn: Math.atan2(at.x, -at.y), ink: line.down(d), when: line.when(d) } })
    row.forEach((r, i) => { slabs.tint(i, i % 2 ? '#f3f6f8' : '#e6ecf0'); panes.tint(i, GLASS[Math.floor(dice(i, 3) * GLASS.length)]) })

    // ---------- the church: eleven pairs that come up out of the quay's far corner ----------
    const church = kit.live(root, 11.9, DECK, 9.2); church.rotation.y = 0.12
    const ribs = Array.from({ length: 11 }, (_, i) => { const z = 1.35 - i * 0.27, h = i < 4 ? 2.5 - i * 0.32 : i < 6 ? 1.52 : 1.6 + (i - 6) * 0.09, wide = 0.42 * h + 0.18; return { z, h, pair: [-1, 1].map((s) => { const g = kit.live(church, s * wide, 0, z), long = Math.hypot(h, wide); kit.box(g, i % 2 ? '#f3f6f8' : '#dfe6ea', 0.07, long, 0.24, 0, 0, 0); return { g, s, lean: Math.atan2(wide, h) } }) } })
    const glass = kit.live(church, 0, 0, 1.36), G = 2.32; kit.cut(glass, kit.glow('#ffd58a', '#7fb4d6'), [[-1.05, 0], [1.05, 0], [0, G]], 0.03); kit.box(glass, '#ffffff', 0.05, G, 0.05, 0, 0, 0.02); kit.box(glass, '#ffffff', 0.9, 0.05, 0.05, 0, 1.1, 0.02); kit.box(glass, '#ffffff', 0.05, 1.1, 0.05, -0.4, 0, 0.02); kit.box(glass, '#ffffff', 0.05, 1.1, 0.05, 0.4, 0, 0.02)

    // ---------- the builder, his mates and the gull ----------
    const first = row[0].spot, SPOT = V(first.x - 0.62, DECK, first.z + 0.3), boss = hand(kit, root, '#e8a23a', { trousers: '#33405a', hat: '#f4f1ea' }, 1.15), mates = [['#c8372d', 4.2], ['#3f78b5', 6.4], ['#4f8a5a', 8.8]].map(([c, x]) => { const m = hand(kit, root, c as string, { hat: '#f2c230' }, 1.05); m.g.position.set(x as number, DECK, 15.35); return m })
    const gull = kit.gull(root, 0, 0, 0, 1.5, '#ffffff'), PERCH = V(first.x, DECK + TALL + 0.06, first.z), TOPS = church.localToWorld(V(0, 2.62, 1.35)), spare = kit.live(root); kit.cut(spare, '#f3f6f8', outline, THICK)
    const REST = V(10.75, DECK, 11.05), runX = (t: number) => { const i = Math.max(0, row.findLastIndex((r) => r.when <= t)); return row[i].spot.x }
    const tick = row.flatMap((r, i): Cue[] => (i % 2 ? [] : [[r.when + 0.09, () => { sound.note((r.ink ? [62, 64, 67, 69, 71, 74, 76, 79] : [50])[Math.floor((i / n) * 24) % 8] ?? 50, { voice: 'wood', dur: 0.07, vol: 0.1 }); if (r.ink && i % 6 === 0) sound.note(74 + Math.floor((i / n) * 12), { voice: 'glass', dur: 0.4, vol: 0.05 }) }]]))
    const mid: [number, number, number] = [5.4, 0.6, 12.6]
    return {
      seconds: END,
      cues: [
        [0.1, () => sound.hiss({ from: 400, to: 600, dur: 3, vol: 0.04 })], [0.5, () => sound.note(62, { voice: 'wood', dur: 0.1, vol: 0.12 })], [1.2, () => { sound.glide(1500, 1150, { dur: 0.25, type: 'triangle', vol: 0.07 }); sound.glide(1400, 1000, { dur: 0.3, type: 'triangle', vol: 0.07, delay: 0.3 }) }],
        [SIT, () => sound.note(76, { voice: 'glass', dur: 0.3, vol: 0.12 })], [SIT + 0.45, () => sound.glide(200, 240, { dur: 0.6, type: 'sawtooth', vol: 0.025 })], [TIP, () => { sound.glide(1300, 1700, { dur: 0.3, type: 'triangle', vol: 0.08 }); sound.note(45, { voice: 'wood', dur: 0.3, vol: 0.2 }) }],
        ...tick, chord(sound, TIP + 2, [43, 50, 59], { dur: 3, vol: 0.03 }), chord(sound, TIP + 5, [48, 55, 64], { dur: 3, vol: 0.035 }), chord(sound, WRITTEN - 0.2, [50, 57, 66], { dur: 1.2, vol: 0.045 }),
        ...ribs.map((_, i): Cue => [STAND + 0.35 + i * 0.17, () => { sound.note(43 + [0, 4, 7, 12, 16, 19, 24, 28, 31, 36, 40][i], { voice: 'organ', dur: 2.6 - i * 0.15, vol: 0.04 }); sound.note(34, { voice: 'wood', dur: 0.2, vol: 0.24 }) }]),
        [BUILT, () => { sound.tune('67:.5 71:.5 74:.5 79:2', { bpm: 220, voice: 'bell', vol: 0.1 }); sparks.burst(TOPS, { n: 24, colors: ['#ffffff', '#ffe6a8'], up: 1 }) }], [LAND - 0.7, () => sound.glide(1500, 1150, { dur: 0.25, type: 'triangle', vol: 0.07 })],
        [LAND + 0.1, () => sound.glide(130, 90, { dur: 1.1, type: 'sawtooth', vol: 0.05 })], [LAND + 1.25, () => sound.tune('79:.5 83:1', { bpm: 200, voice: 'bell', vol: 0.07 })], [17.45, () => sound.note(67, { voice: 'wood', dur: 0.12, vol: 0.22 })],
      ],
      shots: [{ at: 0, turn: 8, pitch: 20, near: 0.1, target: [first.x + 0.3, 0.8, first.z] }, { at: TIP + 0.1, turn: 6, pitch: 15, near: 0.075, target: [first.x + 0.2, 0.85, first.z] }, { at: TIP + 1.6, turn: -2, pitch: 32, near: 0.17, target: [first.x + 1.8, 0.4, first.z + 0.9] }, { at: 7.6, turn: -2, pitch: 46, near: 0.32, target: [4.8, 0.4, 13.2] }, { at: WRITTEN - 0.6, turn: 0, pitch: 50, near: 0.35, target: mid }, { at: STAND + 0.2, turn: 0, pitch: 46, near: 0.36, target: mid }, { at: BUILT, turn: -3, pitch: 38, near: 0.37, target: [5.7, 0.9, 12.1] }, { at: BUILT + 0.7, turn: -3, pitch: 38, near: 0.37, target: [5.7, 0.9, 12.1] }, { at: LAND + 0.1, turn: -6, pitch: 15, near: 0.135, target: [11.6, 1.6, 10.4] }, { at: 16.7, turn: -6, pitch: 15, near: 0.135, target: [11.6, 1.6, 10.4] }, { at: 17.3, turn: -6, pitch: 16, near: 0.11, target: [11.7, 1.15, 10.7] }, { at: END, turn: -6, pitch: 16, near: 0.105, target: [11.7, 1.1, 10.7] }],
      light: (t) => ({ night: 0, sky: ['#7db7e8', '#fff0cf'], sun: '#ffedc4', much: 0.7 * hold(t, 0, 1, END - 0.9, END) }),
      play(t) {
        // ---------- falling ----------
        for (let i = 0; i < n; i++) {
          const { spot, turn, ink, when } = row[i], shy = i ? 0 : 0.13 * hold(t, SIT, SIT + 0.15, TIP - 0.1, TIP) * (0.5 + 0.5 * Math.sin(t * 13)), k = part(t, i ? when : TIP - 0.12, i ? when + 0.3 : TIP + 0.2), a = (ink ? 1.31 : 1.2) * k * k + shy
          q.setFromAxisAngle(UP, turn).multiply(tip.setFromAxisAngle(X, a)); p.copy(spot).setY(DECK + 0.004 + 0.03 * Math.sin(a) + (i % 2) * 0.001)
          slabs.put(i, p, q, ink ? 1 : 0); panes.put(i, p, q, ink ? 1 : 0); stubs.put(i, p, q, ink ? 0 : 1)
        }
        slabs.send(); panes.send(); stubs.send()
        // ---------- falling upwards: the row knocks on the first pair, and up they come ----------
        ribs.forEach(({ pair }, i) => { const k = part(t, STAND + i * 0.17, STAND + 0.42 + i * 0.17), up = k * k, sway = 0.035 * (boing(t, LAND + 0.05, 7, 1.6) + 0.5 * boing(t, BUILT, 22, 6)); for (const { g, s, lean } of pair) { g.rotation.z = lerp(s * (Math.PI / 2 + 0.02), s * lean, up) + sway + s * 0.06 * boing(t, STAND + 0.42 + i * 0.17, 26, 9); g.position.y = 0.05 + (s > 0 ? 0.08 * (1 - up) : 0) } })
        const pane2 = part(t, BUILT - 0.45, BUILT); glass.visible = pane2 > 0; glass.scale.set(1, Math.max(0.01, pop(pane2)), 1); glass.rotation.z = 0.03 * boing(t, LAND + 0.05, 7, 1.6)

        // ---------- the gull ----------
        const away2 = part(t, TIP + 0.02, TIP + 1.2), again = part(t, LAND - 1.2, LAND), off = part(t, LAND + 1.3, LAND + 2.6)
        if (t < TIP + 0.02) { const k = part(t, 0.5, SIT); gull.position.lerpVectors(V(first.x + 2.2, 2.6, first.z + 0.4), PERCH, k * (2 - k)); gull.position.y += 0.02 * hold(t, SIT, SIT + 0.1, TIP, TIP) * Math.sin(t * 13); gull.flap(t < SIT ? t * 17 : -1.2); gull.rotation.set(0, t < SIT ? 2.9 : 2.9 - 2.2 * ramp(t, SIT + 0.3, SIT + 0.6), 0) }
        else if (t < LAND + 1.3) { if (away2 < 1) gull.position.copy(PERCH).add(V(2.5 * away2, 2.5 * away2, -4 * away2)); else gull.position.lerpVectors(V(TOPS.x + 2.6, 4.4, TOPS.z - 1.5), TOPS, again * (2 - again)); gull.flap(again < 1 ? t * 17 : -1.2); gull.rotation.set(0, again > 0 ? 3.4 - 0.9 * ramp(t, LAND, LAND + 0.4) : 0.9, 0) }
        else { gull.position.copy(TOPS).add(V(-1.5 * off, 1.6 * off, 3 * off)); gull.flap(t * 17); gull.rotation.set(0, -2, 0) }
        gull.visible = away2 < 1 || again > 0

        // ---------- the man who has worked on this since spring ----------
        const chase = part(t, TIP + 0.5, WRITTEN), bx = t < TIP + 0.5 ? SPOT.x : Math.min(REST.x, lerp(SPOT.x, runX(t) + 0.3, ramp(t, TIP + 0.5, TIP + 1.3))), stop = part(t, WRITTEN - 0.4, WRITTEN)
        boss.g.position.set(bx, DECK, t < TIP + 0.5 ? SPOT.z : lerp(lerp(SPOT.z, 15.35, ramp(t, TIP + 0.5, TIP + 1.1)), REST.z, ramp(t, WRITTEN - 0.6, STAND + 1.2))); if (t > WRITTEN - 0.6) boss.g.position.x = lerp(bx, REST.x, ramp(t, WRITTEN - 0.6, STAND + 1.2))
        const running = chase > 0 && t < STAND + 1.2; boss.g.position.y += running ? 0.09 * Math.abs(Math.sin(t * 13)) : 0
        if (t < TIP) face(boss.g, first.x + 0.2, first.z + 0.2); else if (running) boss.g.rotation.y = 1.4 + 0.8 * stop; else face(boss.g, 11.9, 9.6)
        // "No, no, no", with both hands, very quietly. Then with both hands and not quietly.
        const no = hold(t, SIT + 0.1, SIT + 0.3, TIP, TIP + 0.2), panic = hold(t, TIP, TIP + 0.15, WRITTEN - 0.3, WRITTEN + 0.2), awe = hold(t, BUILT - 0.6, BUILT, LAND - 0.6, LAND - 0.3), stiff = hold(t, LAND - 0.2, LAND, LAND + 1.4, LAND + 1.7)
        boss.arms.forEach((a, i) => { const s = i ? 1 : -1; a.rotation.set(-0.3 - 1.1 * no - 2.6 * panic - 2.4 * awe - 1.3 * stiff, 0, no * 0.45 * Math.sin(t * 16) + panic * 0.4 * Math.sin(t * 19 + i) + s * 0.4 * (awe + stiff)) }); boss.g.rotation.z = 0.07 * no * Math.sin(t * 16)
        if (t > 17.5) { boss.g.rotation.x = 0; boss.arms.forEach((a) => (a.rotation.x = lerp(-0.3, 0, 1))); face(boss.g, 12.05, lerp(9.6, 11.6, ramp(t, 17.5, 17.8))) }
        mates.forEach(({ g, arms }, i) => { face(g, runX(Math.max(TIP, t)), 13); const c = hold(t, BUILT, BUILT + 0.2, LAND - 0.5, LAND - 0.2) + hop(t, line.when(0) + 1 + i * 2, line.when(0) + 2 + i * 2); g.position.y = DECK + 0.13 * c * Math.abs(Math.sin(t * 9 + i)); arms.forEach((a, k) => (a.rotation.x = -0.2 - 2.4 * Math.min(1, c) + 0.3 * c * Math.sin(t * 12 + k))) })
        // One was left over. It waits until everybody has breathed out.
        spare.visible = t > BUILT; spare.position.set(12.05, DECK + 0.01, 11.3); spare.rotation.set((Math.PI / 2 - 0.03) * part(t, 17.15, 17.45) ** 2, 0.4, 0, 'YXZ')
      },
    }
  },
})
