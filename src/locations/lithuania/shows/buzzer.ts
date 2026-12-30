import * as T from 'three'
import { TAU, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { dots } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, air, beat, chord, crowd, mould } from '@/engine/stagecraft'
import { ground } from '../ground'

export const title = 'The last shot'
/** From Kaunas and round the country, a letter's worth of balls in each town: Marijampolė, Alytus, Vilnius, Utena, Panevėžys, Šiauliai, Klaipėda. */
const TOWNS: [number, number][] = [[54.56, 23.34], [54.4, 24.05], [54.72, 25.24], [55.5, 25.6], [55.735, 24.35], [55.93, 23.31], [55.7, 21.25]]

export default defineFinale({
  text: 'For the European championship of 1939 Kaunas built the first arena in Europe that was made for basketball, in about half a year. Lithuania beat Latvia there by 37 to 36. The last shot was in the air when time ran out.',
  source: 'https://en.wikipedia.org/wiki/Basketball_in_Lithuania',

  // One ball bounces from town to town and gets company everywhere. They make the name, except for one ball, and there are three seconds left.
  show(stage) {
    const { kit, root, sound, sparks, works, perform } = stage, land = ground(), GO = 2.4, HOP = 0.92, GATHER = GO + HOP * 7 + 0.3, SET = GATHER + 5, SHOT = SET + 0.8, RIM = SHOT + 2.6, DROP = RIM + 1.9, IN = DROP + 0.55, END = IN + 4.4
    const name = air(stage, 'LIETUVA'), GAP = 0.128, all = dots(name.strokes, GAP), top = all.reduce((a, d, i) => (d.letter === 1 && (a < 0 || d.y > all[a].y) ? i : a), -1), hole = all[top], rest = all.filter((_, i) => i !== top)
    const ball = mould((g) => { kit.mesh(g, new T.IcosahedronGeometry(1, 3), '#e2762c'); for (const [a, b] of [[0, 0], [Math.PI / 2, 0], [0, Math.PI / 2]]) kit.ring(g, '#3a2219', 0.985, 0.045).rotation.set(a, b, 0) })
    const balls = crowd(root, ball, rest.length + 1), last = rest.length; balls.mesh.castShadow = true
    const court = land.spot('hoops'), towns = TOWNS.map(([a, b]) => { const [x, z] = land.at(a, b); return V(x, land.floor(x, z), z) }), stops = [V(court.x, court.y + 0.03, court.z + 0.1), ...towns]
    // ---------- the hoop, above the I ----------
    const hoop = kit.live(root); kit.box(hoop, '#ffffff', 0.62, 0.44, 0.03, 0, 0.0, -0.2); for (const [w, h, x, y] of [[0.24, 0.02, 0, 0.06], [0.24, 0.02, 0, 0.22], [0.02, 0.17, -0.11, 0.06], [0.02, 0.17, 0.11, 0.06]]) kit.box(hoop, '#c1272d', w, h, 0.012, x, y, -0.18)
    const RING = 0.115; kit.ring(hoop, '#e0482c', RING, 0.011).rotation.x = Math.PI / 2; kit.box(hoop, '#e0482c', 0.05, 0.02, 0.09, 0, -0.01, -0.15); const net = kit.live(hoop); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, b = ((i + 1) / 12) * TAU; for (const s of [a, b]) { const e = s === a ? b : a; kit.rod(net, '#fbf8ef', [Math.cos(s) * RING, 0, Math.sin(s) * RING], [Math.cos(e) * RING * 0.66, -0.15, Math.sin(e) * RING * 0.66], 0.0035) } }
    const lamps = [0, 1, 2].map((i) => { const o = kit.live(hoop, -0.12 + i * 0.12, 0.5, -0.19); kit.ball(o, kit.lit('#ffcf4a'), 0.035); return o }), red = kit.live(hoop, 0, 0.5, -0.17); kit.box(red, kit.lit('#ff3b2a'), 0.4, 0.075, 0.03, 0, -0.0375, 0); kit.box(hoop, '#20242c', 0.46, 0.11, 0.03, 0, 0.445, -0.22)
    const q = new T.Quaternion(), e = new T.Euler(), p = V(), to = V(), from = V(), ringAt = (x = 0, y = 0, z = 0) => hoop.localToWorld(V(x, y, z))
    const thump = (at: number, v = 0.24): Cue => [at, () => { sound.note(36, { voice: 'wood', dur: 0.16, vol: v }); sound.hiss({ from: 260, to: 90, dur: 0.12, vol: v * 0.4 }) }]
    const mates = rest.map((d, i) => { const n = rest.filter((o) => o.letter === d.letter).indexOf(d), t = towns[d.letter], a = n * 2.4, r = 0.35 + 0.13 * Math.sqrt(n) * 1.6; return { d, i, x: t.x + Math.cos(a) * r, z: t.z + Math.sin(a) * r, y: t.y, out: GO + HOP * (d.letter + 1) + 0.02 * n, fly: GATHER + d.letter * 0.32 + 0.05 * n } })
    // The camera goes in to the hoop for the last shot, wherever that turned out to hang.
    const close = [{ at: RIM - 0.9, turn: 0, pitch: 10, near: 0.36, target: [0, 0, 0] as [number, number, number] }, { at: IN + 0.35, turn: 0, pitch: 10, near: 0.32, target: [0, 0, 0] as [number, number, number] }]
    return {
      seconds: END,
      cues: [
        thump(0.5), thump(1.1), thump(1.7), thump(2.2), ...towns.flatMap((v, i): Cue[] => { const at = GO + HOP * (i + 1); return [thump(at, 0.32), [at, () => { sound.tune(['60 64 67', '62 65 69', '64 67 71', '65 69 72', '67 71 74', '69 72 76', '71 74 79'][i].split(' ').map((n) => `${n}:.25`).join(' '), { bpm: 170, voice: 'brass', vol: 0.06 }); sparks.burst(v.clone().setY(v.y + 0.2), { n: 14, colors: ['#e9d7a0', '#ffffff'], up: 1.3, speed: 1.2, size: 0.08 }) }]] }),
        ...beat(GATHER, 0.21, 24, (i) => sound.note(i % 4 === 3 ? 48 : 40, { voice: 'wood', dur: 0.07, vol: 0.13 })), ...beat(GATHER + 0.4, 0.32, 14, (i) => sound.note([67, 69, 72, 74, 76][i % 5], { voice: 'wood', dur: 0.08, vol: 0.09 })),
        // Three seconds, two, one.
        ...beat(SHOT - 0.4, 1, 3, () => sound.note(81, { voice: 'glass', dur: 0.12, vol: 0.12 })), [SHOT, () => sound.glide(260, 620, { dur: 0.5, vol: 0.05 })], [RIM - 0.02, () => { sound.note(57, { voice: 'glass', dur: 0.3, vol: 0.14 }); sound.note(45, { voice: 'brass', dur: 1.1, vol: 0.09 }); sound.note(46, { voice: 'brass', dur: 1.1, vol: 0.07 }) }], [RIM + 0.1, () => sound.hiss({ from: 900, to: 1300, dur: 1.7, vol: 0.025 })],
        [DROP + 0.12, () => sound.hiss({ from: 2600, to: 1200, dur: 0.3, vol: 0.14 })], thump(IN, 0.3), [IN, () => { perform(); sound.tune('72:.5 72:.25 72:.25 76:.5 79:.5 84:1 79:.5 84:2', { bpm: 190, voice: 'brass', vol: 0.09 }); for (let i = 0; i < 5; i++) works.burst(stage.sky(-0.8 + i * 0.4, 0.95 - 0.2 * (i % 2)), { n: 60, r: 3.2, colors: [['#fdb913'], ['#2fae6f'], ['#e0403a']][i % 3], size: 0.22, life: 1.6 }) }], chord(sound, IN, [48, 55, 60, 64, 67], { dur: 2.6 }), [IN + 1.2, () => { for (let i = 0; i < 4; i++) works.burst(stage.sky(-0.6 + i * 0.4, 0.9), { n: 50, r: 2.8, colors: ['#ffffff', '#fdb913'], size: 0.2, life: 1.5 }) }],
      ],
      shots: [
        { at: 0, pitch: 24, near: 0.11, target: [court.x, court.y + 0.5, court.z] }, { at: GO - 0.1, turn: 5, pitch: 26, near: 0.13, target: [court.x, court.y + 0.5, court.z] }, { at: GO + HOP * 2.6, turn: 10, pitch: 34, near: 0.5, target: [6, 1, 3] }, { at: GO + HOP * 4.6, turn: 4, pitch: 38, near: 0.6, target: [4, 1, -2] }, { at: GATHER, turn: -4, pitch: 30, near: 0.8, target: [-2, 1, -1] },
        { at: SET - 0.6, turn: 0, pitch: 15, near: 1 }, { at: SHOT + 0.3, turn: 0, pitch: 14, near: 1 }, ...close, { at: IN + 1.5, turn: 0, pitch: 14, near: 1 }, { at: END, turn: 0, pitch: 14, near: 1 },
      ],
      light: (t) => ({ night: 0.45 * hold(t, GATHER, SET, END - 1.2, END) }),
      play(t) {
        if (t < SHOT || t > IN + 1.6) name.lay(0.3, 0.27); hoop.visible = t > GATHER + 3.6; const R = GAP * 0.49 * name.size
        name.group.updateMatrix(); hoop.position.copy(name.put(hole.x, hole.y + 0.3)); hoop.quaternion.copy(name.group.quaternion); hoop.scale.setScalar(name.size * Math.max(0.01, pop(part(t, GATHER + 3.6, GATHER + 4.3)) * (1 - ramp(t, END - 0.5, END)))); hoop.updateMatrixWorld(true); for (const s of close) ringAt(0.25, -0.1, 0).toArray(s.target)
        lamps.forEach((l, i) => (l.visible = t < SHOT - 0.4 + i + 1 && t < RIM)); red.visible = t > RIM - 0.05 && (t < DROP || Math.sin(t * 16) > 0); const swish = hold(t, DROP + 0.05, DROP + 0.2, DROP + 0.35, DROP + 0.8); net.scale.set(1 - 0.12 * swish, 1 + 0.35 * swish, 1 - 0.12 * swish)
        const bye = 1 - ramp(t, END - 0.6, END - 0.1)
        for (const { d, i, x, y, z, out, fly } of mates) {
          const k = part(t, out, out + 0.4), f = ramp(t, fly, fly + 1.5), small = 0.15; from.set(x, y + small + 0.55 * Math.abs(Math.sin((t - out) * 5 + i * 0.7)) * ramp(t, out, out + 0.2), z)
          name.put(d.x, d.y + 0.05 * hop(t, IN + 0.1 + 0.02 * (d.x + 3), IN + 0.45 + 0.02 * (d.x + 3)), 0, to); p.lerpVectors(from, to, f); p.y += 2.5 * hop(f, 0, 1)
          balls.put(i, p, q.setFromEuler(e.set(f * 7 + dice(i), dice(i, 2) * 6 + f * 5, 0)), pop(k) * lerp(small, R, f) * bye)
        }
        // The one that started it.
        let r = 0.2, spin = t * 7
        if (t < GO) { p.copy(stops[0]); p.y += r + 0.42 * Math.abs(Math.sin(((t + 0.1) / 0.6) * Math.PI)) } else if (t < SHOT) { const s = Math.min(6.999, (t - GO) / HOP), i = Math.floor(s), k = s - i; r = lerp(0.2, 0.75, ramp(s, 0, 2)); p.lerpVectors(stops[i], stops[i + 1], k); p.y += r + (i ? 3 : 2.2) * 4 * k * (1 - k); if (s > 6.99) { p.copy(stops[7]); p.y += r + 0.9 * Math.abs(Math.sin((t - GO - HOP * 7) * 4)) } r = lerp(r, 0.55, ramp(t, SET, SHOT)) } else {
          r = lerp(0.55, R, ramp(t, SHOT, RIM - 0.3)); const g = part(t, SHOT, RIM), a = 0.4 + 9.5 * (1 - (1 - part(t, RIM, DROP)) ** 1.6), edge = ringAt(Math.cos(a) * RING, R / name.size, Math.sin(a) * RING)
          if (g < 1) { p.copy(stops[7]); p.y += 0.6; p.lerp(ringAt(Math.cos(0.4) * RING, R / name.size, Math.sin(0.4) * RING), g); p.y += 9 * 4 * g * (1 - g) * 0.45 } else if (t < DROP) p.copy(edge); else { const k = part(t, DROP, IN); p.lerpVectors(edge, ringAt(0, 0, 0), ramp(k, 0, 0.25)); if (k > 0.25) p.lerpVectors(ringAt(0, 0, 0), name.put(hole.x, hole.y), part(k, 0.25, 1) ** 1.4); if (t >= IN) name.put(hole.x, hole.y + 0.06 * hop(t, IN, IN + 0.25), 0, p) } if (t >= IN) spin = IN * 7
        }
        balls.put(last, p, q.setFromEuler(e.set(spin, spin * 0.3, 0)), r * bye); balls.send()
      },
    }
  },
})
