import * as T from 'three'
import { dice, hold, hop, part, pop, ramp } from '@/engine/ease'
import { defineFinale, type Cue } from '@/engine/party'
import { V, beat, blanket, chord, crowd, mould, onLand, pace, pen } from '@/engine/stagecraft'
import { doll, limb } from '../../shared'
import { ground } from '../ground'
import { figure } from '../models'
import { NAME, along, quiet, stray, turned } from '../stage'

export const title = 'Somebody lives in the last bonfire'
const YAW = 66, MID: [number, number] = [11, 7.5]

export default defineFinale({
  text: 'The last of April has been called the most dangerous day of the year for a hedgehog. It likes to spend a cold spring night in a heap of twigs, and when it is frightened it does not run, it rolls up. So the heap for the bonfire should be built as late as possible.',
  source: 'https://www.svt.se/nyheter/inrikes/sa-raddar-du-livet-pa-igelkottarna-under-valborg',

  // Seven scouts with torches light the name while a choir sings to the spring. In the last heap somebody is asleep. Everybody waits, also the choir, until the whole family has moved out. Then it burns, and they have the best seats.
  show(stage) {
    const { kit, root, sound, sparks } = stage, land = ground(), bare = (x: number, z: number) => Math.max(0.1, land.floor(x, z)), floor = (x: number, z: number) => bare(x, z) + 0.05, at = turned(MID, YAW), FACE = (YAW * Math.PI) / 180, on = (u: number, v: number, h = 0) => { const [x, z] = at(u, v); return V(x, floor(x, z) + h, z) }
    const GO = 1.3, LIGHT = 2.3, STOP = 8.9, NOSE = 9.7, WALK = 10.5, OUT = 13.1, BURN = 13.7, END = 18.8
    quiet(stage, MID[0], MID[1], 7)
    const field = blanket(root, new T.MeshStandardMaterial({ color: '#8f9a58', roughness: 0.95 }), bare, { at: [11.5, 7.1], wide: 8.4, deep: 13, over: 0.05, rim: 18.4 })

    // ---------- heaps of twigs along the strokes ----------
    const sheet = onLand(stage, NAME, floor, { at: MID, wide: 10, yaw: YAW }), parts = [...NAME].map((_, l) => { const strokes = sheet.strokes.filter((s) => s.letter === l), line = pen(strokes, 0.02); return { strokes, line, from: LIGHT + 0.12 * l, to: l === 6 ? STOP : STOP - 0.9 + 0.1 * l } })
    const when = (l: number, d: number) => { const { from, to, line } = parts[l]; let a = from, b = to; for (let k = 0; k < 18; k++) { const m = (a + b) / 2; if (pace(m, from, to, 0.06) * line.long < d) a = m; else b = m } return a + 0.12 }
    // The bar of the last A is one heap, and it is taken.
    const bar = parts[6].strokes[1], HOME = sheet.put(bar.at(0.5).x, bar.at(0.5).y), heaps = parts.flatMap(({ strokes, line }, l) => along(l === 6 ? strokes.slice(0, 1) : strokes, line.starts, 0.152).map((d) => ({ p: sheet.put(d.x, d.y), lit: when(l, d.at), size: 1 }))), reach = line6()
    function line6() { const { line, from, to } = parts[6], end = line.starts[1]; return { end, at: (t: number) => Math.min(end, pace(t, from, to, 0.06) * end) } }
    { const d6 = heaps.filter((h) => h.p.distanceTo(HOME) < 99).slice(-along(parts[6].strokes.slice(0, 1), [0], 0.152).length); d6.forEach((h, i) => { const d = ((i + 0.5) / d6.length) * parts[6].strokes[0].long; let a = LIGHT, b = STOP; for (let k = 0; k < 18; k++) { const m = (a + b) / 2; if (reach.at(m) < d) a = m; else b = m } h.lit = a + 0.12 }) }
    const twigs = [...[-0.62, 0, 0.62].map((k, i) => ({ p: sheet.put(bar.at(0.5 + k * 0.5).x, bar.at(0.5).y), lit: BURN + 0.1 * Math.abs(i - 1), size: i === 1 ? 1.45 : 1.05 }))], all = [...heaps, ...twigs]
    const wood = crowd(root, mould((g) => { for (let i = 0; i < 8; i++) { const a = i * 0.785; kit.rod(g, ['#6b4a35', '#54392a', '#7d5a40', '#8a7a55'][i % 4], [Math.cos(a) * 0.15, 0, Math.sin(a) * 0.15], [-Math.cos(a) * 0.03, 0.17 + 0.05 * dice(i), -Math.sin(a) * 0.03], 0.018) } }), all.length), hot = new T.MeshBasicMaterial({ vertexColors: true })
    const flames = crowd(root, mould((g) => { for (let i = 0; i < 4; i++) kit.cone(g, '#ff7a1e', 0.066, 0.26 + 0.07 * dice(i), Math.cos(i * 1.57) * 0.07, 0, Math.sin(i * 1.57) * 0.07, 5); kit.cone(g, '#ff8d28', 0.09, 0.42, 0, 0, 0, 6) }), all.length, hot), cores = crowd(root, mould((g) => { for (let i = 0; i < 3; i++) kit.cone(g, '#ffe27a', 0.05, 0.24, Math.cos(i * 2.1 + 0.4) * 0.05, 0.02, Math.sin(i * 2.1 + 0.4) * 0.05, 5) }), all.length, hot), embers = crowd(root, mould((g) => kit.box(g, '#ffb347', 0.028, 0.028, 0.028)), 170, hot)
    const glows = all.filter((_, i) => i % 4 === 1 || i >= heaps.length).map((h) => ({ h, s: kit.halo(kit.live(root), '#ff8a35', 1, h.p.x, h.p.y + 0.16, h.p.z, { always: true, strength: 0.42 }) }))

    // ---------- seven scouts, a choir and a conductor ----------
    const SHIRT = '#4f7fb8', scouts = parts.map((_, l) => { const g = doll(kit, root, SHIRT, { hair: ['#6d4630', '#e2c069', '#2a2428', '#b06a3a'][l % 4], trousers: '#33415e', skirt: l % 2 ? undefined : '#33415e' }), left = limb(kit, g, SHIRT, -1), arm = limb(kit, g, SHIRT, 1); kit.disk(g, '#f2c230', 0.085, 0.03, 0, 0.335, 0, 0.06, 10); kit.rod(arm, '#8a6a4c', [0.02, -0.17, -0.08], [0.02, -0.19, 0.16], 0.014); const f = kit.live(arm, 0.02, -0.19, 0.17); f.rotation.x = Math.PI / 2; kit.cone(f, kit.lit('#ff8a2a'), 0.045, 0.15, 0, -0.02, 0, 7); kit.cone(f, kit.lit('#ffe27a'), 0.025, 0.09, 0, -0.01, 0.02, 6); kit.halo(f, '#ff9a3c', 0.9, 0, 0.05, 0, { always: true, strength: 0.6 }); g.scale.setScalar(l === 6 ? 0.7 : 0.62); return { g, arm, left, f } })
    const singers = Array.from({ length: 19 }, (_, i) => { const row = i < 9 ? 0 : 1, g = kit.live(root); figure(kit, g, 0, 0, 0, i, { white: true, coat: ['#23262d', '#2f3748'][i % 2], size: 0.62 }); const mouth = kit.ball(kit.live(g), '#7a2f2a', 0.016, 0, 0.248, 0.053, 0.016, 0.01); g.position.copy(on((i - (row ? 13.5 : 4)) * 0.25, -1.75 - row * 0.22, row * 0.13)); g.rotation.y = FACE; return { g, mouth: mouth.parent!, y: g.position.y } })
    { const s = kit.box(root, '#7a5f45', 2.7, 0.14, 0.24, 0, 0, 0); s.position.copy(on(0, -1.97, -0.02)); s.rotation.y = FACE }
    const lead = doll(kit, root, '#23262d', { hair: '#c9c2b6' }), wave = [-1, 1].map((s) => limb(kit, lead, '#23262d', s)); lead.position.copy(on(0, -1.28)); lead.scale.setScalar(0.62)

    // ---------- the family ----------
    const pig = (k: number) => { const g = kit.live(root), n = 46; kit.ball(g, '#6b5238', 0.1, 0, 0.085, 0, 0.075, 0.13); kit.ball(g, '#d9b98c', 0.055, 0, 0.065, 0.105, 0.05, 0.07); kit.ball(g, '#1f1a1c', 0.016, 0, 0.07, 0.18); for (const s of [-1, 1]) { kit.ball(g, '#1f1a1c', 0.009, s * 0.032, 0.092, 0.145); kit.ball(g, '#b8946a', 0.018, s * 0.045, 0.115, 0.095) } for (let i = 0; i < n; i++) { const y = 0.05 + 0.95 * (i / n), r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.4, d = V(Math.cos(a) * r, y, Math.sin(a) * r); if (d.z > 0.72) continue; kit.rod(g, i % 3 ? '#4a3828' : '#cdb08a', [d.x * 0.09, 0.085 + d.y * 0.065, d.z * 0.115 - 0.01], [d.x * 0.125, 0.085 + d.y * 0.115, d.z * 0.15 - 0.035], 0.006) } const feet = [-1, 1].map((s) => { const f = kit.live(g, s * 0.05, 0.012, 0.03); kit.ball(f, '#b8946a', 0.02, 0, 0, 0, 0.013, 0.028); return f }); return { g, feet, size: k ? 0.72 : 1.25, k } }
    const family = [0, 1, 2, 3].map(pig), SEAT = sheet.put(bar.at(0.5).x, -0.5).add(V(Math.sin(FACE) * 0.75, 0, Math.cos(FACE) * 0.75)), side = V(Math.cos(FACE), 0, -Math.sin(FACE)), out = V(Math.sin(FACE), 0, Math.cos(FACE))
    const p = V(), w = V(), q = new T.Quaternion(), e = new T.Euler(), size = V(), ground0 = (v: T.Vector3) => v.setY(floor(v.x, v.z))
    const sing = (t: number) => hold(t, 0.2, 0.5, NOSE - 0.1, NOSE) + hold(t, BURN + 0.5, BURN + 0.7, END - 0.4, END)
    // A slow song in four parts, made up for this.
    const SONG: [number, number[]][] = [[0.3, [50, 57, 62, 66]], [1.5, [55, 59, 62, 67]], [2.7, [57, 61, 64, 69]], [3.9, [50, 57, 66, 74]], [5.1, [47, 54, 62, 71]], [6.3, [52, 55, 64, 71]], [7.5, [57, 61, 64, 73]], [8.7, [57, 62, 64, 74]]]
    return {
      seconds: END,
      cues: [
        ...SONG.map(([a, n], i) => chord(sound, a, n, { dur: i === 7 ? 0.95 : 1.35, vol: 0.05 })), ...beat(0, 0.19, 48, (i) => sound.hiss({ from: 1800 + 900 * dice(i), to: 700, dur: 0.05, vol: 0.035 * Math.min(1, 0.3 + i / 30) })),
        ...parts.map(({ from }, l): Cue => [from + 0.1, () => sound.hiss({ from: 300, to: 1300, dur: 0.6, vol: 0.07, delay: l * 0.01 })]),
        // Quiet, somebody is coming out.
        [NOSE, () => sound.tune('96:.3 98:.3', { bpm: 200, voice: 'glass', vol: 0.05 })], ...beat(WALK, 0.13, 19, (i) => sound.note(i % 2 ? 86 : 83, { voice: 'wood', dur: 0.03, vol: 0.045 })), [WALK + 1.6, () => sound.tune('100:.3 103:.3', { bpm: 220, voice: 'glass', vol: 0.05 })],
        [BURN, () => { sound.hiss({ from: 200, to: 1900, dur: 1.1, vol: 0.2 }); sparks.burst(HOME.clone().setY(HOME.y + 0.3), { n: 44, colors: ['#ffb347', '#ffe27a', '#ff7a1e'], up: 2.6, size: 0.045, gravity: 1.6 }) }], chord(sound, BURN + 0.55, [50, 57, 62, 66, 69], { dur: 1.5, vol: 0.05 }), chord(sound, BURN + 1.95, [55, 59, 62, 67, 71], { dur: 1.1, vol: 0.05 }), chord(sound, BURN + 3, [50, 57, 62, 66, 74, 78], { dur: 2.2, vol: 0.05 }),
        ...beat(BURN + 0.8, 0.17, 24, (i) => sound.hiss({ from: 1800 + 900 * dice(i), to: 700, dur: 0.05, vol: 0.04 })),
      ],
      shots: [
        { at: 0, turn: 52, pitch: 11, near: 0.062, target: on(3.5, 1.3, 0.24).toArray() }, { at: GO + 0.7, turn: 56, pitch: 13, near: 0.085, target: on(3.3, 1, 0.25).toArray() }, { at: 4.6, turn: 61, pitch: 27, near: 0.3, target: on(1, -0.2, 0.3).toArray() }, { at: 6.4, turn: 62, pitch: 50, near: 0.38, target: on(0, -0.2, 0.2).toArray() }, { at: 8.3, turn: 62, pitch: 52, near: 0.37, target: on(0, -0.2, 0.2).toArray() },
        { at: NOSE - 0.25, turn: 60, pitch: 20, near: 0.05, target: HOME.clone().addScaledVector(out, 0.25).add(V(0, 0.1, 0)).toArray() }, { at: WALK + 0.4, turn: 60, pitch: 20, near: 0.052, target: HOME.clone().addScaledVector(out, 0.35).add(V(0, 0.1, 0)).toArray() }, { at: OUT, turn: 58, pitch: 17, near: 0.065, target: HOME.clone().lerp(SEAT, 0.62).add(V(0, 0.15, 0)).toArray() }, { at: BURN + 1.1, turn: 60, pitch: 13, near: 0.068, target: HOME.clone().lerp(SEAT, 0.6).add(V(0, 0.2, 0)).toArray() },
        { at: BURN + 3, turn: 62, pitch: 52, near: 0.36, target: on(0, -0.1, 0.2).toArray() }, { at: END, turn: 62, pitch: 50, near: 0.38, target: on(0, -0.3, 0.2).toArray() },
      ],
      light: (t) => ({ night: 0.86 * hold(t, 0, 1.2, END - 0.9, END), sky: ['#2b2f63', '#f08a5a'], sun: '#ff9a6a', much: 0.9 * hold(t, 0, 0.8, END - 0.8, END) }),
      play(t) {
        field.spread(ramp(t, 0, 0.7)); const s = sing(t), live = (h: { lit: number }) => pop(part(t, h.lit, h.lit + 0.7))
        all.forEach((h, i) => {
          const k = live(h), f = 0.62 + 0.4 * dice(i, 9) + 0.2 * Math.sin(t * 11 + i * 2.1) + 0.12 * Math.sin(t * 17 + i), stir = i === all.length - 2 ? 0.08 * Math.sin(t * 30) * (hold(t, NOSE - 0.35, NOSE - 0.25, NOSE, NOSE + 0.1) + hold(t, WALK + 0.2, WALK + 0.3, WALK + 1.4, WALK + 1.5)) : 0
          wood.put(i, h.p, q.setFromEuler(e.set(stir, i * 1.9, stir)), h.size * Math.min(1, t * 3 - dice(i) + 0.4)); size.set(1, f, 1).multiplyScalar(Math.max(0.001, k * h.size * 0.96)); q.setFromEuler(e.set(0.08 * Math.sin(t * 5 + i), i * 1.3 + 0.4 * Math.sin(t * 3 + i), 0.08 * Math.cos(t * 4 + i))); p.copy(h.p).setY(h.p.y + 0.05); flames.put(i, p, q, size); size.y *= 1 + 0.2 * Math.sin(t * 13 + i); cores.put(i, p, q, size)
        }); wood.send(); flames.send(); cores.send()
        glows.forEach(({ h, s }, i) => { const k = live(h); s.visible = k > 0.01; s.scale.setScalar(Math.max(0.01, k * h.size * (1.25 + 0.12 * Math.sin(t * 9 + i * 2)))) })
        for (let i = 0; i < embers.n; i++) { const h = all[(i * 37) % all.length], k = (dice(i, 1) + t * (0.35 + 0.2 * dice(i, 2))) % 1; p.set(h.p.x + 0.12 * stray(i, 3) + 0.18 * Math.sin(k * 5 + i) * k, h.p.y + 0.3 + 1.1 * k, h.p.z + 0.12 * stray(i, 4)); embers.put(i, p, q.identity(), t > h.lit + 0.8 ? 1 - k : 0) } embers.send()
        scouts.forEach(({ g, arm, left, f }, l) => {
          const { line, from, to } = parts[l], first = parts[l].strokes[0].at(0), start = on(first.x * sheet.size * 0.97, 1.45), last = l === 6, d = last ? reach.at(t) : pace(t, from, to, 0.06) * line.long, ahead = V()
          line.at(d, w); const a = sheet.put(w.x, w.y).addScaledVector(out, 0.17), k = ramp(t, GO, from); line.at(d + 0.04, w); sheet.put(w.x, w.y, 0, ahead).addScaledVector(out, 0.17).sub(a)
          const walks = (t > GO && t < from) || (t > from && t < to), back = ramp(t, to + 0.1, to + 1.1); g.position.lerpVectors(start, a, k)
          let turn = t < GO ? FACE : t < from ? Math.atan2(a.x - start.x, a.z - start.z) : t < to ? Math.atan2(ahead.x, ahead.z) : FACE + Math.PI
          // When it is lit they step back. The last one goes to the bar, and stays where she is.
          if (last && t > to) { const by = HOME.clone().addScaledVector(side, 0.34).addScaledVector(out, 0.95); g.position.lerpVectors(a, by, ramp(t, to, NOSE - 0.1)); turn = Math.atan2(HOME.x - by.x, HOME.z - by.z) } else if (t > to) { g.position.addScaledVector(out, 0.75 * back); if (back > 0 && back < 1) turn = FACE }
          ground0(g.position); if (walks || (back > 0 && back < 1)) g.position.y += 0.035 * Math.abs(Math.sin(t * 12 + l)); g.rotation.y = turn
          const reachOut = last ? hold(t, BURN - 0.35, BURN - 0.05, BURN + 0.4, BURN + 0.8) : 0, stop = last ? hold(t, NOSE + 0.05, NOSE + 0.25, OUT, OUT + 0.3) : 0
          arm.rotation.x = -1.75 - 0.2 * Math.sin(t * 6 + l) * +walks + 0.65 * reachOut - 0.5 * stop; left.rotation.x = -2.9 * stop - (walks ? 0.5 * Math.sin(t * 12 + l) : 0); f.scale.setScalar(1 + 0.15 * Math.sin(t * 15 + l * 2)); if (last && reachOut) g.position.addScaledVector(V(HOME.x - g.position.x, 0, HOME.z - g.position.z), 0.3 * reachOut)
        })
        singers.forEach(({ g, mouth, y }, i) => { mouth.scale.set(1, s > 0.5 ? 1.3 + 0.8 * Math.sin(t * 5.2 + i * 0.2) : 0.35, 1); g.position.y = y + 0.012 * Math.sin(t * 2.6 + i * 0.1) * s; g.rotation.z = 0.05 * Math.sin(t * 2.6) * s }); lead.rotation.y = FACE + Math.PI - 2.4 * hold(t, NOSE + 0.1, NOSE + 0.4, BURN + 0.1, BURN + 0.4); wave.forEach((a, i) => (a.rotation.x = -1.7 + 0.5 * Math.sin(t * 5.2 + i) * s + 0.9 * (1 - s)))
        // One nose, then everybody, in order of size.
        family.forEach(({ g, feet, size: big, k }) => {
          const go = WALK + k * 0.42, m = part(t, go, go + 1.75), sit = SEAT.clone().addScaledVector(side, [-0.3, 0.02, 0.22, 0.42][k]), from = HOME.clone().addScaledVector(out, k ? 0 : 0.13 * ramp(t, NOSE - 0.05, NOSE + 0.15)), round = ramp(t, go + 1.8, go + 2.3)
          p.lerpVectors(from, sit, m); p.addScaledVector(side, 0.06 * Math.sin(m * 7 + k) * (1 - m)); ground0(p); g.position.copy(p); g.position.y -= 0.03; g.visible = t > NOSE - 0.1 && (k === 0 || t > go - 0.05); g.scale.setScalar(big); w.subVectors(sit, from)
          g.rotation.set(0, Math.atan2(w.x, w.z) + 0.25 * Math.sin(t * 9 + k) * (m > 0 && m < 1 ? 0.5 : 0) + (k ? 0 : 0.5 * Math.sin((t - NOSE) * 5) * hold(t, NOSE, NOSE + 0.1, WALK - 0.1, WALK)) + (Math.PI + 0.35 * (k - 1.4)) * round, 0.08 * Math.sin(t * 14 + k) * (m > 0 && m < 1 ? 1 : 0)); g.position.y += 0.05 * hop(t, BURN + 0.05, BURN + 0.3); feet.forEach((f, i) => (f.position.z = 0.03 + (m > 0 && m < 1 ? 0.03 * Math.sin(t * 22 + i * Math.PI) : 0)))
        })
      },
    }
  },
})
