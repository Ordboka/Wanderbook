import * as T from 'three'
import { boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import { defineFinale, type Cue } from '@/engine/party'
import { V, away, chord, crowd, follow, mould, onLand } from '@/engine/stagecraft'
import { bedding, clear, county, face, hand, reachOf, repaint, writer } from '../stage'

export const title = 'Please do not land there'

export default defineFinale({
  text: 'The roof of the Arctic Cathedral was meant to be copper. That turned out to be too expensive, so the architect, Jan Inge Hovig, took aluminium instead, at half the price. Now nobody can imagine it in any other colour.',
  source: 'https://no.wikipedia.org/wiki/Ishavskatedralen',

  // Months of work: the slabs for a church, set up over the hills and across the sounds, from the islands to Tromsø. Then a gull sits down on the first one. They fall as the name, coloured side up, and the last ones fall upwards.
  show(stage) {
    const { kit, root, sound, sparks, doors } = stage, SIT = 1.9, TIP = 3, WRITE = 4.6, WRITTEN = 10.6, STAND = 12.1, BUILT = 14.3, LAND = 15.8, END = 18.8, WET = 0.13
    clear(stage, [-9, 2.3, 7.4, 6.9]); for (const d of doors) if (d.path.endsWith('tromso')) away(root, d.group)
    const land = county(stage), name = onLand(stage, 'TROMS', land.ground, { at: [-1.1, 4.35], wide: 11.8 }), size = name.size, line = writer(name.strokes, WRITE, WRITTEN, 0), a0 = line.at(0), a1 = line.at(line.long), first3 = name.put(a0.x, a0.y), last3 = name.put(a1.x, a1.y)

    // ---------- the way: from Hansnes to the T, the name, and along the coast to the church ----------
    const CHURCH = V(-3.56, 0.13, 7.44), bend = (...pts: P2[]) => new T.CatmullRomCurve3(pts.map(([x, z]) => V(x, 0, z)), false, 'centripetal'), before = bend([-8.75, 10.15], [-8.3, 8.9], [-8.1, 7.2], [-8.5, 5.4], [-8.3, 3.7], [first3.x - 0.2, first3.z]), after = bend([last3.x + 0.15, last3.z - 0.05], [6, 3.7], [6.4, 5.4], [5.6, 7.2], [3.4, 8.1], [0.6, 8.15], [-1.6, 8.05], [-2.75, 7.6])
    type Spot = { x: number; z: number; turn: number; when: number; ink: boolean }
    const walk = (c: T.CatmullRomCurve3, from: number, to: number, gap: number): Spot[] => { const n = Math.round(c.getLength() / gap); return Array.from({ length: n }, (_, i) => { const k = i / n, p = c.getPointAt(k), d = c.getTangentAt(k); return { x: p.x, z: p.z, turn: Math.atan2(d.x, d.z), when: lerp(from, to, k), ink: false } }) }
    const STEP = 0.165, GAP = 0.2, m = Math.round((line.long * size) / STEP), way = V(), lead = walk(before, TIP + 0.05, WRITE, GAP), tail = walk(after, WRITTEN, STAND, GAP)
    const spots: Spot[] = [...lead, ...Array.from({ length: m }, (_, i): Spot => { const d = ((i + 0.5) / m) * line.long, p = line.at(d), q = name.put(p.x, p.y); line.way(d, 0.03, way); return { x: q.x, z: q.z, turn: Math.atan2(way.x, -way.y), when: line.when(d), ink: line.down(d) } }), ...tail], n = spots.length, KM = 0.42
    const near = reachOf(spots.map((s): P2 => [s.x, s.z])), start = spots[0], soft = bedding(land.ground, near, 0.9, 0.32, 0.78, [[start.x - 0.15, start.z + 0.1, 0.5, 0.3], [CHURCH.x + 0.5, CHURCH.z + 0.3, 0.75, 0.12]]), u = repaint(stage, land, 'troms domino', { bed: soft.bed }); land.aside((x, z) => near(x, z) < 0.42 || Math.hypot(x - CHURCH.x, z - CHURCH.z) < 1 || Math.hypot(x - CHURCH.x - 1.2, z - CHURCH.z - 1.1) < 0.95)

    // ---------- slabs, like the ones of the church: white, with glass on the back ----------
    const TALL = 0.42, THICK = 0.04, HALF = 0.17, outline: P2[] = [[-HALF, 0], [HALF, 0], [HALF, 0.15], [0, TALL], [-HALF, 0.15]]
    const slab = mould((g) => void kit.cut(g, '#ffffff', outline, THICK, 0, 0, 0)), pane = mould((g) => void kit.cut(g, '#ffffff', outline.map(([x, y]): P2 => [x * 0.94, 0.012 + y * 0.95]), 0.01, 0, 0, -THICK / 2 - 0.004))
    const slabs = crowd(root, slab, n), panes = crowd(root, pane, n, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, emissive: '#ffffff', emissiveIntensity: 0.05 })), GLASS = ['#1f56b8', '#2b6fd0', '#173a8c', '#1f56b8', '#2463c4', '#c22f3a', '#1c4aa4', '#2f7fd8', '#1f56b8', '#173a8c'], w = V(), p = V(), UP = V(0, 1, 0), q = new T.Quaternion(), tip = new T.Quaternion(), X = V(1, 0, 0)
    slabs.mesh.castShadow = panes.mesh.receiveShadow = true
    const row = spots.map((s) => { const y = soft.floor(s.x, s.z), wet = y < 0.05, e = 0.14, h = (x: number, z: number) => Math.max(0.05, soft.floor(s.x + x, s.z + z)), up = wet ? V(0, 1, 0) : V(h(-e, 0) - h(e, 0), 2 * e, h(0, -e) - h(0, e)).normalize(); return { ...s, wet, spot: V(s.x, wet ? WET : y + 0.015, s.z), q: new T.Quaternion().setFromUnitVectors(UP, up).multiply(new T.Quaternion().setFromAxisAngle(UP, s.turn)) } })
    row.forEach((r, i) => { slabs.tint(i, r.ink ? (i % 2 ? '#ffffff' : '#eef3f6') : '#b9b1a0'); panes.tint(i, r.ink ? GLASS[Math.floor(dice(i, 3) * GLASS.length)] : '#8f8672') })
    // Where the way is wet somebody has built a jetty first.
    const jetty = kit.group(root); row.forEach((r, i) => { if (!r.wet) return; const g = kit.group(jetty, r.x, WET, r.z); g.rotation.y = r.turn; kit.box(g, i % 2 ? '#a58460' : '#98795a', 0.36, 0.03, 0.2, 0, -0.03, 0); if (i % 3 === 0) for (const k of [-0.14, 0.14]) kit.rod(g, '#6b5138', [k, -0.03, 0], [k, -0.3, 0], 0.018) })

    // ---------- the church: eleven pairs that stand up in Tromsø ----------
    const church = kit.live(root, CHURCH.x, CHURCH.y, CHURCH.z); church.rotation.y = 0.5; church.scale.setScalar(KM)
    const ribs = Array.from({ length: 11 }, (_, i) => { const z = 1.35 - i * 0.27, h = i < 4 ? 2.5 - i * 0.32 : i < 6 ? 1.52 : 1.6 + (i - 6) * 0.09, wide = 0.42 * h + 0.18; return { z, h, pair: [-1, 1].map((s) => { const g = kit.live(church, s * wide, 0, z), long = Math.hypot(h, wide); kit.box(g, i % 2 ? '#f3f6f8' : '#dfe6ea', 0.07, long, 0.24, 0, 0, 0); return { g, s, lean: Math.atan2(wide, h) } }) } })
    const glass = kit.live(church, 0, 0, 1.36), G = 2.32; kit.cut(glass, kit.glow('#ffd58a', '#7fb4d6'), [[-1.05, 0], [1.05, 0], [0, G]], 0.03); kit.box(glass, '#ffffff', 0.05, G, 0.05, 0, 0, 0.02); kit.box(glass, '#ffffff', 0.9, 0.05, 0.05, 0, 1.1, 0.02); kit.box(glass, '#ffffff', 0.05, 1.1, 0.05, -0.4, 0, 0.02); kit.box(glass, '#ffffff', 0.05, 1.1, 0.05, 0.4, 0, 0.02)

    // ---------- the builder, his mates and the gull ----------
    const on = (x: number, z: number, out: T.Vector3) => out.set(x, Math.max(0.04, soft.floor(x, z)), z), first = row[0].spot, SPOT = V(first.x - 0.4, 0, first.z + 0.12), boss = hand(kit, root, '#e8a23a', { trousers: '#33405a', hat: '#f4f1ea' }, 0.72)
    const mates = ([['#c8372d', -7.3, 5.95], ['#3f78b5', -0.9, 6.3], ['#4f8a5a', 4.4, 6.25]] as const).map(([c, x, z]) => { const h = hand(kit, root, c, { hat: '#f2c230' }, 0.68); on(x, z, h.g.position); return { ...h, y: h.g.position.y } })
    const gull = kit.gull(root, 0, 0, 0, 1.05, '#ffffff'), PERCH = V(first.x, first.y + TALL + 0.04, first.z), TOPS = V(0, 2.62, 1.35).multiplyScalar(KM).applyAxisAngle(UP, 0.5).add(CHURCH), spare = kit.live(root); kit.cut(spare, '#f3f6f8', outline, THICK)
    const REST = on(CHURCH.x + 0.95, CHURCH.z + 0.85, V()), LEFT = on(CHURCH.x + 1.4, CHURCH.z + 0.62, V()), at = (t: number) => row[Math.max(0, row.findLastIndex((r) => r.when <= t))].spot
    /** Where he runs: beside the row, a little behind it. */
    const beside = (t: number, out: T.Vector3) => { out.set(0, 0, 0); for (let i = 0; i < 5; i++) out.add(at(t - 0.1 - i * 0.1)); out.multiplyScalar(0.2); return on(out.x + 0.1, out.z + 0.42, out) }
    const tick = row.flatMap((r, i): Cue[] => (i % 2 ? [] : [[r.when + 0.09, () => { sound.note((r.ink ? [62, 64, 67, 69, 71, 74, 76, 79] : [50, 52, 55, 57])[Math.floor((i / n) * 60) % (r.ink ? 8 : 4)], { voice: 'wood', dur: 0.07, vol: 0.09 }); if (r.ink && i % 6 === 0) sound.note(74 + Math.floor((i / n) * 12), { voice: 'glass', dur: 0.4, vol: 0.05 }) }]]))
    const mid: [number, number, number] = [-1.1, 0.4, 4.5], home3: [number, number, number] = [CHURCH.x + 0.35, 0.6, CHURCH.z + 0.3]
    return {
      seconds: END,
      cues: [
        [0.1, () => sound.hiss({ from: 400, to: 600, dur: 3, vol: 0.04 })], [0.5, () => sound.note(62, { voice: 'wood', dur: 0.1, vol: 0.12 })], [1.2, () => { sound.glide(1500, 1150, { dur: 0.25, type: 'triangle', vol: 0.07 }); sound.glide(1400, 1000, { dur: 0.3, type: 'triangle', vol: 0.07, delay: 0.3 }) }],
        [SIT, () => sound.note(76, { voice: 'glass', dur: 0.3, vol: 0.12 })], [SIT + 0.45, () => sound.glide(200, 240, { dur: 0.6, type: 'sawtooth', vol: 0.025 })], [TIP, () => { sound.glide(1300, 1700, { dur: 0.3, type: 'triangle', vol: 0.08 }); sound.note(45, { voice: 'wood', dur: 0.3, vol: 0.2 }) }],
        ...tick, chord(sound, TIP + 2, [43, 50, 59], { dur: 3, vol: 0.03 }), chord(sound, TIP + 5, [48, 55, 64], { dur: 3, vol: 0.035 }), chord(sound, WRITTEN - 0.2, [50, 57, 66], { dur: 1.2, vol: 0.045 }),
        ...ribs.map((_, i): Cue => [STAND + 0.35 + i * 0.17, () => { sound.note(43 + [0, 4, 7, 12, 16, 19, 24, 28, 31, 36, 40][i], { voice: 'organ', dur: 2.6 - i * 0.15, vol: 0.04 }); sound.note(34, { voice: 'wood', dur: 0.2, vol: 0.24 }) }]),
        [BUILT, () => { sound.tune('67:.5 71:.5 74:.5 79:2', { bpm: 220, voice: 'bell', vol: 0.1 }); sparks.burst(TOPS, { n: 24, colors: ['#ffffff', '#ffe6a8'], up: 1 }) }], [LAND - 0.7, () => sound.glide(1500, 1150, { dur: 0.25, type: 'triangle', vol: 0.07 })],
        [LAND + 0.1, () => sound.glide(130, 90, { dur: 1.1, type: 'sawtooth', vol: 0.05 })], [LAND + 1.25, () => sound.tune('79:.5 83:1', { bpm: 200, voice: 'bell', vol: 0.07 })], [17.75, () => sound.note(67, { voice: 'wood', dur: 0.12, vol: 0.22 })],
      ],
      shots: [{ at: 0, turn: 10, pitch: 23, near: 0.09, target: [first.x + 0.35, 0.65, first.z - 0.2] }, { at: TIP + 0.1, turn: 8, pitch: 21, near: 0.08, target: [first.x + 0.3, 0.7, first.z - 0.1] }, ...follow((t) => at(t).clone(), TIP + 0.8, WRITE + 0.6, (t) => ({ turn: 4, pitch: lerp(26, 36, part(t, TIP, WRITE + 0.6)), near: lerp(0.12, 0.24, part(t, TIP + 0.4, WRITE + 0.6)), off: [0.9, 0, -0.2] })), { at: 8, turn: 0, pitch: 49, near: 0.4, target: mid }, { at: WRITTEN + 0.2, turn: 0, pitch: 49, near: 0.41, target: mid }, { at: STAND + 0.3, turn: 0, pitch: 45, near: 0.36, target: [-1.1, 0.4, 5.4] }, { at: BUILT + 0.4, turn: 0, pitch: 46, near: 0.38, target: [-1.1, 0.4, 5.1] }, { at: LAND - 0.1, turn: 10, pitch: 22, near: 0.105, target: home3 }, { at: 16.8, turn: 10, pitch: 22, near: 0.1, target: home3 }, { at: 17.4, turn: 8, pitch: 24, near: 0.085, target: [REST.x - 0.05, 0.4, REST.z - 0.3] }, { at: END, turn: 8, pitch: 25, near: 0.09, target: [REST.x - 0.05, 0.4, REST.z - 0.3] }],
      light: (t) => ({ night: 0, sky: ['#7db7e8', '#fff0cf'], sun: '#ffedc4', much: 0.7 * hold(t, 0, 1, END - 0.9, END) }),
      play(t) {
        u.there.value = u.apart.value = hold(t, 0, 0.3, END - 0.3, END)
        // ---------- falling ----------
        for (let i = 0; i < n; i++) {
          const { spot, q: lie, when } = row[i], shy = i ? 0 : 0.13 * hold(t, SIT, SIT + 0.15, TIP - 0.1, TIP) * (0.5 + 0.5 * Math.sin(t * 13)), k = part(t, i ? when : TIP - 0.12, i ? when + 0.26 : TIP + 0.2), a = 1.36 * k * k + shy
          q.copy(lie).multiply(tip.setFromAxisAngle(X, a)); p.copy(spot); p.y += 0.02 * Math.sin(a) + (i % 2) * 0.001; const grow = row[i].ink ? 1 : 0.72; slabs.put(i, p, q, grow); panes.put(i, p, q, grow)
        }
        slabs.send(); panes.send()
        // ---------- falling upwards: the row knocks on the first pair, and up they come ----------
        ribs.forEach(({ pair }, i) => { const k = part(t, STAND + i * 0.17, STAND + 0.42 + i * 0.17), up = k * k, sway = 0.035 * (boing(t, LAND + 0.05, 7, 1.6) + 0.5 * boing(t, BUILT, 22, 6)); for (const { g, s, lean } of pair) { g.rotation.z = lerp(s * (Math.PI / 2 + 0.02), s * lean, up) + sway + s * 0.06 * boing(t, STAND + 0.42 + i * 0.17, 26, 9); g.position.y = 0.05 + (s > 0 ? 0.08 * (1 - up) : 0) } })
        const pane2 = part(t, BUILT - 0.45, BUILT); glass.visible = pane2 > 0; glass.scale.set(1, Math.max(0.01, pop(pane2)), 1); glass.rotation.z = 0.03 * boing(t, LAND + 0.05, 7, 1.6)

        // ---------- the gull ----------
        const away2 = part(t, TIP + 0.02, TIP + 1.2), again = part(t, LAND - 1.2, LAND), off = part(t, LAND + 1.3, LAND + 2.6)
        if (t < TIP + 0.02) { const k = part(t, 0.5, SIT); gull.position.lerpVectors(V(first.x + 1.6, 2.1, first.z + 0.2), PERCH, k * (2 - k)); gull.position.y += 0.015 * hold(t, SIT, SIT + 0.1, TIP, TIP) * Math.sin(t * 13); gull.flap(t < SIT ? t * 17 : -1.2); gull.rotation.set(0, t < SIT ? 2.9 : 2.9 - 2.2 * ramp(t, SIT + 0.3, SIT + 0.6), 0) }
        else if (t < LAND + 1.3) { if (away2 < 1) gull.position.copy(PERCH).add(V(1.8 * away2, 2 * away2, -3 * away2)); else gull.position.lerpVectors(V(TOPS.x + 1.8, 2.8, TOPS.z - 1), TOPS, again * (2 - again)); gull.flap(again < 1 ? t * 17 : -1.2); gull.rotation.set(0, again > 0 ? 3.4 - 0.9 * ramp(t, LAND, LAND + 0.4) : 0.9, 0) }
        else { gull.position.copy(TOPS).add(V(-1.2 * off, 1.2 * off, 2 * off)); gull.flap(t * 17); gull.rotation.set(0, -2, 0) }
        gull.visible = away2 < 1 || again > 0

        // ---------- the man who has worked on this since spring ----------
        const go = ramp(t, TIP + 0.4, TIP + 0.9), rest = ramp(t, STAND - 0.5, STAND + 0.5), running = go > 0 && rest < 1; on(SPOT.x, SPOT.z, p); if (go > 0) p.lerp(beside(t, w), go); p.lerp(REST, rest); boss.g.position.copy(p); boss.g.position.y += running ? 0.06 * Math.abs(Math.sin(t * 13)) : 0
        if (t < TIP) face(boss.g, first.x + 0.2, first.z + 0.2); else if (running) { const b = beside(t + 0.12, w), dx = b.x - p.x, dz = b.z - p.z; if (Math.hypot(dx, dz) > 0.02) boss.g.rotation.y = Math.atan2(dx, dz) } else face(boss.g, CHURCH.x, CHURCH.z + 0.3)
        // "No, no, no", with both hands, very quietly. Then with both hands and not quietly.
        const no = hold(t, SIT + 0.1, SIT + 0.3, TIP, TIP + 0.2), panic = hold(t, TIP, TIP + 0.15, STAND - 0.3, STAND + 0.2), awe = hold(t, BUILT - 0.6, BUILT, LAND - 0.6, LAND - 0.3), stiff = hold(t, LAND - 0.2, LAND, LAND + 1.4, LAND + 1.7)
        boss.arms.forEach((a, i) => { const s = i ? 1 : -1; a.rotation.set(-0.3 - 1.1 * no - 2.6 * panic - 2.4 * awe - 1.3 * stiff, 0, no * 0.45 * Math.sin(t * 16) + panic * 0.4 * Math.sin(t * 19 + i) + s * 0.4 * (awe + stiff)) }); boss.g.rotation.z = 0.07 * no * Math.sin(t * 16)
        if (t > 17.8) { boss.g.rotation.x = 0; boss.arms.forEach((a) => (a.rotation.x = lerp(-0.3, 0, 1))); face(boss.g, lerp(CHURCH.x, LEFT.x, ramp(t, 17.8, 18.1)), lerp(CHURCH.z, LEFT.z, ramp(t, 17.8, 18.1))) }
        mates.forEach(({ g, arms, y }, i) => { const o = at(Math.max(TIP, t)); face(g, o.x, o.z); const c = hold(t, BUILT, BUILT + 0.2, LAND - 0.5, LAND - 0.2) + hop(t, WRITE + i * 2.4, WRITE + 1 + i * 2.4); g.position.y = y + 0.09 * c * Math.abs(Math.sin(t * 9 + i)); arms.forEach((a, k) => (a.rotation.x = -0.2 - 2.4 * Math.min(1, c) + 0.3 * c * Math.sin(t * 12 + k))) })
        // One was left over. It waits until everybody has breathed out.
        spare.visible = t > BUILT; spare.position.copy(LEFT); spare.rotation.set((Math.PI / 2 - 0.03) * part(t, 17.45, 17.75) ** 2, 0.5, 0, 'YXZ')
      },
    }
  },
})
