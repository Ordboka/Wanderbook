import * as T from 'three'
import { dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { defineFinale, type Cue } from '@/engine/party'
import { V, band, beat, chord, crowd, mould, onLand, pace, pen } from '@/engine/stagecraft'
import { ground } from '../ground'
import { NAME, field, filled, folk, from, hush, plot } from '../stage'

export const title = 'Do not tell anybody about this place'
const AT: [number, number] = [2.0, 11.6], LOOK = 3, WIDE = 12.2, HALF = 0.105

export default defineFinale({
  text: 'Around 1890 Kronoberg exported some 2,600 tonnes of lingonberries a year, enough to fill 438 railway wagons. In Germany they were used to give red wine a better colour. Where exactly they had been picked is another matter. Nobody ever tells you that.',
  source: 'https://www.visitsmaland.se/en/?p=77506',

  // She has a secret place for lingonberries, and shows it to four people and to you. They comb it with their scoops, and when they look up, it says in very large letters where it is. The whole county is standing behind them, with buckets.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage; hush(stage, -7, 11, 8.5, 15)
    const PEEP = 0.35, SHH = 1.15, CALL = 2.2, GO = 3.5, PICKED = 11.3, PROUD = 12.6, HUSH2 = 13.3, HEADS = 14.3, TURN = 15.3, ALL = 16.2, END = 19.2
    const floor = filled(), sheet = onLand(stage, NAME, floor, { at: AT, wide: WIDE, yaw: LOOK }), { put } = sheet, ry = (LOOK * Math.PI) / 180, BOX: [number, number, number, number] = [-4.42, 4.42, -0.88, 0.86]

    // ---------- moss, and more berries than anybody needs ----------
    field(root, put, new T.MeshStandardMaterial({ color: '#2f5d3a', roughness: 1 }), BOX, 0.035)
    const rows: { x: number; y: number; on: number }[] = [], STEP = 0.056, pairs = [[0, 1], [2, 3], [4, 5], [6, 8]] as const
    const team = pairs.map(([a, b], i) => { const strokes = sheet.strokes.filter((s) => s.letter >= a && s.letter <= b), line = pen(strokes, 0), dots = strokes.flatMap((s, k) => Array.from({ length: 61 }, (_, j) => { const u = j / 60, v = s.at(u); return { x: v.x, y: v.y, d: line.starts[k] + u * s.long } })); return { strokes, line, dots, from: GO + 0.5 + i * 0.12, to: PICKED - 0.6 * dice(i, 5) } })
    for (let y = BOX[2] + 0.06, j = 0; y < BOX[3] - 0.04; y += STEP * 0.87, j++) for (let x = BOX[0] + 0.05 + (j % 2) * STEP * 0.5; x < BOX[1] - 0.04; x += STEP) {
      const u = x + (dice(x, y) - 0.5) * 0.026, v = y + (dice(y, x) - 0.5) * 0.026; let on = Infinity
      // Nobody planted them, so the edge is not straight, and here and there one is missing.
      const edge = Math.min(BOX[1] - Math.abs(u), 0.87 - Math.abs(v)), wild = 0.09 + 0.09 * Math.sin(u * 3.1 + v * 2) + 0.06 * Math.sin(u * 8.3 + 1) + 0.12 * Math.max(0, Math.abs(u) + Math.abs(v) - 4.7); if (edge < wild + 0.05 * dice(v, u) || dice(u, v) > 0.93) continue
      // The scoop that comes by here, and when: seconds, since every one of them has a pace of their own.
      for (const [i, t] of team.entries()) for (const d of t.dots) if ((d.x - u) ** 2 + (d.y - v) ** 2 < HALF ** 2) on = Math.min(on, i * 1000 + d.d)
      rows.push({ x: u, y: v, on })
    }
    const berry = crowd(root, new T.IcosahedronGeometry(1, 1), rows.length, new T.MeshStandardMaterial({ roughness: 0.25 })), p = V(), w = V(), q = new T.Quaternion(), e = new T.Euler(), was = new Int8Array(rows.length).fill(-1)
    const homes = rows.map(({ x, y }, i) => { const v = put(x, y); v.y += 0.05 + 0.02 * dice(i, 3); return v }); rows.forEach((_, i) => berry.tint(i, ['#d8202c', '#c4121f', '#e8343a', '#b50f1e'][i % 4])); const lost = rows.map((r) => (r.on === Infinity ? -1 : Math.floor(r.on / 1000)))
    const mat = new T.MeshStandardMaterial({ color: '#d3ea7c', emissive: '#7fa53a', emissiveIntensity: 0.25, roughness: 1 }), trails = team.map((m) => band(root, m.strokes, m.line.starts, mat, { half: HALF * 0.94, step: 0.03, put: (x, y, z) => put(x, y, z + 0.062) }))
    // A few little leaves between the berries.
    const leaves = crowd(root, new T.SphereGeometry(1, 6, 4), 900, new T.MeshStandardMaterial({ roughness: 0.8 })), keep = rows.map((r, i) => ({ ...r, i })).filter((r) => r.on === Infinity); for (let i = 0; i < 900; i++) { const r = keep[Math.floor(dice(i, 7) * keep.length)]; p.copy(homes[r.i]); p.y += 0.022; leaves.put(i, p, q.setFromEuler(e.set(dice(i, 1), i, dice(i, 2) * 0.8)), V(0.05, 0.012, 0.026)); leaves.tint(i, ['#3f7d43', '#5a9a4c', '#2f6b3c'][i % 3]) } leaves.send()

    // ---------- the spruce she looks out from ----------
    const start = put(-3.95, -1.02), den = plot(stage, start.x, start.y, start.z, LOOK), tree = (g: T.Object3D, x: number, z: number, h: number, y = 0) => kit.spruce(g, x, z, h, y, { color: ['#2a6a4a', '#33764f', '#235c42'][Math.floor(dice(x, z) * 3)] })
    field(root, put, new T.MeshStandardMaterial({ color: '#5f8a4c', roughness: 1 }), [-4.75, -3.6, -1.5, -0.62], 0.09, 0.08)
    tree(den.g, -0.3, -0.02, 1.3); tree(den.g, -0.72, -0.35, 1.7)
    const gran = folk(kit, root, '#4f6a8a', { skirt: '#3a3f55', scarf: '#f4efe3' }, 1.12), kids = ['#e07a3a', '#3f9a9a', '#8a5fa8'].map((c, i) => folk(kit, root, c, { hair: ['#d9b25a', '#6d4630', '#a8562e'][i], trousers: '#4a4f5f', ...(i === 1 ? { skirt: '#6a4a78' } : {}) }, 0.92)), pickers = [gran, ...kids]
    const gear = pickers.map((f) => {
      const scoop = kit.live(f.arms[1], 0.02, -0.2, 0); kit.box(scoop, '#c8402f', 0.17, 0.09, 0.12, 0, -0.06, 0.06); kit.box(scoop, '#7a1f1a', 0.14, 0.005, 0.1, 0, 0.03, 0.06); for (let i = 0; i < 7; i++) kit.rod(scoop, '#e6ebef', [-0.075 + i * 0.025, -0.055, 0.12], [-0.075 + i * 0.025, -0.07, 0.2], 0.005); kit.rod(scoop, '#5a4030', [-0.05, 0.05, 0.05], [0.05, 0.05, 0.05], 0.012)
      const pack = kit.live(f.g, 0, 0.17, -0.15); kit.lathe(pack, '#c99a5c', [[0.075, 0], [0.12, 0.2], [0.125, 0.2]], 0, 0, 0, 14); for (const y of [0.05, 0.12, 0.19]) kit.ring(pack, '#a87a42', 0.088 + y * 0.18, 0.008, 0, y, 0).rotation.x = Math.PI / 2; const heap = kit.live(pack, 0, 0.17, 0); for (let i = 0; i < 40; i++) { const a = i * 2.4, r = 0.1 * Math.sqrt(i / 40); kit.ball(heap, ['#d8202c', '#c4121f', '#e8343a'][i % 3], 0.024, Math.cos(a) * r, 0.07 * (1 - (r / 0.11) ** 2) + 0.01, Math.sin(a) * r) } return { scoop, pack, heap }
    })

    // ---------- everybody else ----------
    const COATS = ['#c8402f', '#e0b84c', '#5f8a5a', '#3f78b5', '#d98a4a', '#b0506f', '#7a8a4a', '#f0ead8'], [people, hushed] = [0, 1].map((shh) => COATS.map((c, i) => crowd(root, mould((g) => { const d = folk(kit, g, c, { hair: ['#6d4630', '#e2c069', '#c9c5bd', '#23232b'][i % 4], ...(i % 2 ? { skirt: '#4a5a7a', scarf: ['#f4efe3', '#e06a5a', '#a8c8e0', '#f0c33a'][(i - 1) / 2] } : { hat: ['#4a4038', '#6f8a4a', '#2f3a5a', '#8a5a34'][i / 2] }) }, 1); d.arms[0].rotation.set(-0.3, 0, 0); if (shh) d.arms[1].rotation.set(-2.12, 0, -0.62); const b = kit.group(g, -0.2, 0.02, 0.06); kit.disk(b, ['#aab4bc', '#3f78b5', '#c8402f'][i % 3], 0.075, 0.13, 0, 0, 0, 0.095, 12); kit.ring(b, '#5a6068', 0.085, 0.006, 0, 0.13, 0) }), 5))), N = 40
    // They come from behind their trees, all round the field.
    const seats = Array.from({ length: N }, (_, i) => { const row = i % 2, x = lerp(-4.3, 4.45, i / (N - 1)) + 0.06 * (dice(i, 1) - 0.5), y = 1.04 + 0.2 * row + 0.05 * dice(i, 2), a = put(x, y), far = put(x + 0.2 * (dice(i, 3) - 0.5), y + 0.42); return { a, far, i } }), firs = seats.filter((s) => s.i % 3 === 0 && !ground().own(s.far.x, s.far.z)).map((s) => { const g = kit.live(root, s.far.x, s.far.y - 0.03, s.far.z); g.position.addScaledVector(V(Math.sin(ry), 0, Math.cos(ry)), 0.2); tree(g, 0, 0, 0.95 + 0.4 * dice(s.i, 8)); return g })
    const mid: [number, number, number] = [AT[0], 0.7, AT[1] - 0.05], psst = (at: number, vol = 0.12): Cue => [at, () => sound.hiss({ from: 5200, to: 3600, dur: 0.55, vol })], TIP = '57:.5 60:.5 64:.5 60:.5 62:.5 65:.5 69:1 57:.5 60:.5 64:.5 60:.5 59:.5 62:.5 68:1 57:.5 60:.5 64:.5 69:.5 72:.5 69:.5 65:1 64:.5 62:.5 60:.5 59:.5 57:2'
    const end0 = put(4.12, -1.0), stand = plot(stage, end0.x, end0.y, end0.z, LOOK)
    const speed = (m: (typeof team)[number], t: number) => pace(t, m.from, m.to, 0.06) * m.line.long
    return {
      seconds: END,
      cues: [
        [PEEP, () => sound.tune('57:.4 60:.4', { bpm: 170, voice: 'wood', vol: 0.12 })], psst(SHH + 0.15), [CALL, () => sound.tune('69:.3 72:.3 76:.4', { bpm: 230, voice: 'glass', vol: 0.07 })], ...[0, 1, 2].map((i): Cue => [CALL + 0.25 + i * 0.22, () => sound.hiss({ from: 900, to: 1700, dur: 0.14, vol: 0.09 })]),
        [GO + 0.2, () => sound.tune(TIP, { bpm: 200, voice: 'wood', vol: 0.12 })], ...beat(GO + 0.5, 0.19, 38, (i) => sound.hiss({ from: 2300 + (i % 3) * 300, to: 3300, dur: 0.09, vol: 0.045 })), ...beat(GO + 0.6, 0.3, 24, (i) => sound.note([84, 88, 86, 91][i % 4], { voice: 'wood', dur: 0.04, vol: 0.045 })), ...beat(GO + 0.8, 0.4, 17, (i) => { const m = team[i % 4], t = GO + 0.8 + i * 0.4, v = m.line.at(speed(m, t)); if (t < m.to) sparks.burst(put(v.x, v.y, 0.12), { n: 7, colors: ['#d8202c', '#e8343a'], up: 1.4, speed: 0.6, size: 0.03 }) }),
        [PROUD, () => sound.tune('69:.5 72:.5 76:1', { bpm: 190, voice: 'glass', vol: 0.09 })], psst(HUSH2 + 0.1), ...beat(HEADS, 0.07, 14, (i) => sound.note(60 + ((i * 5) % 17), { voice: 'wood', dur: 0.06, vol: 0.12 })), [TURN + 0.15, () => sound.tune('57:.4 56:.4 55:.9', { bpm: 190, voice: 'brass', vol: 0.06 })],
        psst(ALL + 0.12, 0.2), [ALL + 0.2, () => sound.hiss({ from: 4200, to: 2600, dur: 0.8, vol: 0.16 })], [ALL + 1.35, () => { sound.tune('69:.5 72:.5 76:.5 81:2', { bpm: 230, voice: 'glass', vol: 0.09 }); perform('cake') }], chord(sound, ALL + 1.35, [45, 52, 57, 60, 64], { dur: 1.5 }),
      ],
      shots: [
        { at: 0, turn: from(LOOK) + 6, pitch: 13, near: 0.055, target: den.aim(-0.05, 0.42, 0.1) }, { at: CALL, turn: from(LOOK) + 4, pitch: 14, near: 0.058, target: den.aim(0.05, 0.42, 0.1) }, { at: GO + 0.4, turn: from(LOOK), pitch: 28, near: 0.12, target: den.aim(1, 0.3, -0.6) }, { at: 6.4, turn: from(LOOK), pitch: 42, near: 0.22, target: put(-1.7, 0).toArray() as [number, number, number] }, { at: 9.2, turn: from(LOOK), pitch: 52, near: 0.35, target: mid }, { at: PICKED + 0.6, turn: from(LOOK), pitch: 52, near: 0.35, target: mid },
        { at: PROUD + 0.5, turn: from(LOOK) - 6, pitch: 16, near: 0.075, target: stand.aim(-0.15, 0.5, -0.1) }, { at: HEADS + 0.2, turn: from(LOOK) - 6, pitch: 17, near: 0.085, target: stand.aim(-0.3, 0.5, -0.3) }, { at: ALL + 0.4, turn: from(LOOK) - 6, pitch: 13, near: 0.068, target: stand.aim(-0.9, 0.3, -2.3) }, { at: ALL + 1.7, turn: from(LOOK), pitch: 48, near: 0.35, target: mid }, { at: END, turn: from(LOOK), pitch: 47, near: 0.355, target: mid },
      ],
      light: (t) => ({ night: 0.2 * hold(t, 0, 0.8, 9, 13), sky: ['#8f9fc4', '#ffd3b8'], sun: '#ffd9b0', much: 0.9 * hold(t, 0, 0.8, END - 0.8, END) }),
      play(t) {
        // ---------- the berries ----------
        const far = team.map((m) => (t < m.from ? -1 : t >= m.to ? 1e6 : speed(m, t)))
        let any = false; rows.forEach((r, i) => { const on = lost[i] < 0 || far[lost[i]] < r.on - lost[i] * 1000 + 0.02 ? 1 : 0; if (on !== was[i]) { was[i] = on; any = true; berry.put(i, homes[i], q.identity(), on ? 0.046 : 1e-4) } }); if (any) berry.send()
        trails.forEach((b, i) => b.shown(far[i] - 0.02))

        // ---------- four pickers ----------
        const peek = ramp(t, PEEP, PEEP + 0.35)
        pickers.forEach((f, i) => {
          const m = team[i], d = speed(m, t), { scoop, heap } = gear[i], me = i === 0; let y = 0, a = ry, lean = 0, busy = 0
          const a0 = m.line.at(0), first = put(a0.x, a0.y), hide = den.out(me ? lerp(-0.34, 0.04, peek) : -0.7 + i * 0.16, 0, me ? lerp(-0.3, 0.12, peek) : -0.42), out = den.out([0.04, 0.42, 0.75, 1.08][i], 0, [0.12, 0.16, 0.05, 0.16][i])
          const pop1 = me ? 1 : ramp(t, CALL + 0.2 + i * 0.12, CALL + 0.7 + i * 0.12), k = part(t, GO - 0.25, m.from)
          if (t < m.from) { p.copy(hide); if (!me) p.lerp(out, pop1); y = 0.12 * hop(pop1, 0, 1) * (me ? 0 : 1); a = me ? ry + 0.5 * Math.sin((t - PEEP) * 7) * hold(t, PEEP + 0.2, PEEP + 0.4, SHH - 0.25, SHH) + 1.1 * hold(t, CALL - 0.15, CALL + 0.1, CALL + 0.6, CALL + 0.9) : ry - 0.3; if (k > 0) { const s = p.clone(), u = k; w.set(lerp(s.x, first.x, 0.5), 0, lerp(s.z, first.z, 0.5)).addScaledVector(V(Math.sin(ry), 0, Math.cos(ry)), 0.35); p.set((1 - u) ** 2 * s.x + 2 * u * (1 - u) * w.x + u * u * first.x, 0, (1 - u) ** 2 * s.z + 2 * u * (1 - u) * w.z + u * u * first.z); a = lerp(a, ry + 1.6, Math.min(1, k * 4)); y = 0.05 * Math.abs(Math.sin(t * 15 + i)) } }
          else if (t < m.to) { const v = m.line.at(d); p.copy(put(v.x, v.y)); m.line.way(d, 0.1, w); const g = put(w.x, w.y).sub(put(0, 0)); a = Math.atan2(g.x, g.z); p.addScaledVector(g.setY(0).normalize(), -0.3); y = 0.03 * Math.abs(Math.sin(t * 15 + i)); lean = 0.55; busy = 1 }
          else {
            // Out of the field again, to stand in a row and be proud of it.
            const v = m.line.at(m.line.long), s = put(v.x, v.y), row = stand.out([-0.45, -0.95, -0.02, 0.42][i], 0, [0.12, 0.05, 0.02, 0.14][i]), u = part(t, m.to, me ? PROUD + 0.1 : PROUD + 0.05 * i), out1 = s.clone(); { const l = stand.into(s); out1.copy(stand.out(l.x, 0, 0.08)) } if (u < 0.25) p.lerpVectors(s, out1, u * 4); else p.lerpVectors(out1, row, (u - 0.25) / 0.75); y = u < 1 ? 0.045 * Math.abs(Math.sin(t * 17 + i)) : 0; a = u < 1 ? ry + (u < 0.25 ? 0 : Math.sign(row.x - out1.x) * 1.5) : ry; const turn = ramp(t, TURN + i * 0.05, TURN + 0.25 + i * 0.05) * (1 - ramp(t, ALL + 0.75, ALL + 1.05)); a += (Math.PI - 0.5) * turn; y += 0.22 * hop(t, TURN + 0.25, TURN + 0.6)
          }
          f.g.position.copy(p); f.g.position.y = floor(p.x, p.z) + 0.03 + y; f.g.rotation.set(lean, a, 0, 'YXZ')
          // One finger in front of the mouth.
          const shh = me ? hold(t, SHH, SHH + 0.2, CALL - 0.3, CALL - 0.1) + hold(t, HUSH2, HUSH2 + 0.2, TURN, TURN + 0.2) + hold(t, ALL + 0.9, ALL + 1.1, END, END + 1) : hold(t, ALL + 0.9 + i * 0.05, ALL + 1.1 + i * 0.05, END, END + 1), wave = me ? hold(t, CALL - 0.1, CALL + 0.1, CALL + 0.7, CALL + 0.9) : 0, jump = hold(t, TURN + 0.25, TURN + 0.4, TURN + 0.6, TURN + 0.8)
          f.arms[0].rotation.set(-2.12 * shh - 2.6 * jump - 2.7 * wave - 1.0 * busy, 0, 0.62 * shh - (0.5 + 0.35 * Math.sin(t * 16)) * wave); f.arms[1].rotation.set(busy ? -0.85 + 0.45 * Math.sin(t * 16.5 + i) : -0.35, 0, 0); scoop.rotation.x = busy ? 0.6 : 0.3; heap.scale.set(1, Math.max(0.05, 1.6 * part(d, 0, m.line.long)), 1); heap.visible = d > 0.1
        })

        // ---------- it was not that secret ----------
        const heads = seats.map((s) => ramp(t, HEADS + 0.03 * ((s.i * 7) % 19), HEADS + 0.45 + 0.03 * ((s.i * 7) % 19))), hush2 = hold(t, ALL, ALL + 0.2, END, END + 1)
        seats.forEach((s, i) => { const k = heads[i], lookAt = Math.atan2(-s.a.x + stand.g.position.x, -s.a.z + stand.g.position.z), nod = 0.09 * hush2 * Math.abs(Math.sin((t - ALL) * 5)) * (t < ALL + 1.25 ? 1 : 0); p.lerpVectors(s.far, s.a, k); p.y = floor(p.x, p.z) + 0.02 + 0.14 * hop(k, 0, 1) + nod + 0.07 * Math.abs(Math.sin(t * 8 + i)) * hold(t, ALL + 1.4, ALL + 1.7, END - 0.3, END); q.setFromEuler(e.set(0, lookAt, 0)); const tall = k < 0.02 ? 1e-4 : 1.02 * pop(Math.min(1, k * 2)), finger = t > ALL + 0.1 + 0.05 * dice(i, 6); people[i % 8].put(Math.floor(i / 8), p, q, finger ? 1e-4 : tall); hushed[i % 8].put(Math.floor(i / 8), p, q, finger ? tall : 1e-4) }); for (const c of [...people, ...hushed]) c.send()
        firs.forEach((g, i) => { g.scale.setScalar(1); g.rotation.z = 0.1 * Math.sin(t * 24) * hold(t, HEADS - 0.35 + i * 0.03, HEADS - 0.25 + i * 0.03, HEADS + 0.1, HEADS + 0.3) })
      },
    }
  },
})
