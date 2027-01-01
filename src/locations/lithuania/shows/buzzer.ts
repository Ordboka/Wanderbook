import * as T from 'three'
import { dice, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { dots } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, beat, chord, crowd, mould } from '@/engine/stagecraft'
import { ground } from '../ground'
import { hush, name, repaint } from '../stage'

export const title = 'The last shot'
/** From Kaunas and round the country, a letter's worth of balls in each town: Marijampolė, Alytus, Vilnius, Utena, Panevėžys, Šiauliai, Klaipėda. */
const TOWNS: [number, number][] = [[54.56, 23.34], [54.4, 24.05], [54.6, 25.24], [55.5, 25.6], [55.735, 24.35], [55.93, 23.31], [55.7, 21.25]]

export default defineFinale({
  text: 'For the European championship of 1939 Kaunas built the first arena in Europe that was made for basketball, in about half a year. Lithuania beat Latvia there by 37 to 36. The last shot was in the air when time ran out.',
  source: 'https://en.wikipedia.org/wiki/Basketball_in_Lithuania',

  // One ball leaves the court in Kaunas, bounces from town to town and gets company everywhere. They roll out into the fields and make the name, except for one ball, and there are three seconds left. It is thrown from the coast, right across the country, at the basket where it came from.
  show(stage) {
    const { kit, root, sound, sparks } = stage, land = ground(), GO = 2.4, HOP = 0.92, GATHER = GO + HOP * 7 + 0.3, SET = GATHER + 5, SHOT = SET + 0.8, RIM = SHOT + 2.6, DROP = RIM + 1.9, IN = DROP + 0.55, HOME = IN + 1.7, END = HOME + 4.6
    const word = name(stage), GAP = 0.128, all = dots(word.strokes, GAP), top = all.reduce((a, d, i) => (d.letter === 1 && (a < 0 || d.y > all[a].y) ? i : a), -1), hole = all[top], rest = all.filter((_, i) => i !== top), R = GAP * 0.47 * word.size
    hush(stage)
    const ball = mould((g) => { kit.mesh(g, new T.IcosahedronGeometry(1, 3), '#e2762c'); for (const [a, b] of [[0, 0], [Math.PI / 2, 0], [0, Math.PI / 2]]) kit.ring(g, '#3a2219', 0.985, 0.045).rotation.set(a, b, 0) })
    const balls = crowd(root, ball, rest.length + 1), last = rest.length; balls.mesh.castShadow = true
    const court = land.spot('hoops'), towns = TOWNS.map(([a, b]) => { const [x, z] = land.at(a, b); return V(x, land.floor(x, z), z) }), start = V(court.x + 0.1, court.y + 0.04, court.z + 0.2), stops = [start, ...towns], gap = word.put(hole.x, hole.y)
    // The real basket, and lamps on the real board that count down.
    const HOOP = V(court.x + 0.88, court.y + 0.74, court.z), RING = 0.075, SMALL = 0.05, lamps = [0, 1, 2].map((i) => { const o = kit.live(root, HOOP.x + 0.13, HOOP.y + 0.31, HOOP.z - 0.12 + i * 0.12); kit.ball(o, kit.lit('#ffcf4a'), 0.03); return o }), red = kit.live(root, HOOP.x + 0.1, HOOP.y + 0.24, HOOP.z); kit.box(red, kit.lit('#ff3b2a'), 0.02, 0.025, 0.42)
    // Whatever stands where a ball will lie makes room when they start to roll.
    const u = repaint(stage, 'buzzer', {}, {}, (x, z) => (word.blocks(x, z, 0.42) ? GATHER - 0.4 + 0.8 * dice(x, z) : -1))
    const q = new T.Quaternion(), e = new T.Euler(), p = V(), to = V(), from = V()
    const thump = (at: number, v = 0.24): Cue => [at, () => { sound.note(36, { voice: 'wood', dur: 0.16, vol: v }); sound.hiss({ from: 260, to: 90, dur: 0.12, vol: v * 0.4 }) }]
    const mates = rest.map((d, i) => { const n = rest.filter((o) => o.letter === d.letter).indexOf(d), t = towns[d.letter], a = n * 2.4, r = 0.35 + 0.13 * Math.sqrt(n) * 1.6; return { d, i, x: t.x + Math.cos(a) * r, z: t.z + Math.sin(a) * r, y: t.y, out: GO + HOP * (d.letter + 1) + 0.02 * n, fly: GATHER + d.letter * 0.32 + 0.05 * n } })
    const close = { turn: -28, pitch: 20, near: 0.062, target: [HOOP.x - 0.05, HOOP.y - 0.12, HOOP.z] as [number, number, number] }, wide = { turn: 0, pitch: 46, near: 0.65, target: [-3.1, 0, -2] as [number, number, number] }
    return {
      seconds: END,
      cues: [
        thump(0.5), thump(1.1), thump(1.7), thump(2.2), ...towns.flatMap((v, i): Cue[] => { const at = GO + HOP * (i + 1); return [thump(at, 0.32), [at, () => { sound.tune(['60 64 67', '62 65 69', '64 67 71', '65 69 72', '67 71 74', '69 72 76', '71 74 79'][i].split(' ').map((n) => `${n}:.25`).join(' '), { bpm: 170, voice: 'brass', vol: 0.06 }); sparks.burst(v.clone().setY(v.y + 0.2), { n: 14, colors: ['#e9d7a0', '#ffffff'], up: 1.3, speed: 1.2, size: 0.08 }) }]] }),
        ...beat(GATHER, 0.21, 24, (i) => sound.note(i % 4 === 3 ? 48 : 40, { voice: 'wood', dur: 0.07, vol: 0.13 })), ...beat(GATHER + 0.4, 0.32, 14, (i) => sound.note([67, 69, 72, 74, 76][i % 5], { voice: 'wood', dur: 0.08, vol: 0.09 })),
        // Three seconds, two, one.
        ...beat(SHOT - 0.4, 1, 3, () => sound.note(81, { voice: 'glass', dur: 0.12, vol: 0.12 })), [SHOT, () => sound.glide(260, 620, { dur: 0.5, vol: 0.05 })], [RIM - 0.02, () => { sound.note(57, { voice: 'glass', dur: 0.3, vol: 0.14 }); sound.note(45, { voice: 'brass', dur: 1.1, vol: 0.09 }); sound.note(46, { voice: 'brass', dur: 1.1, vol: 0.07 }) }], [RIM + 0.1, () => sound.hiss({ from: 900, to: 1300, dur: 1.7, vol: 0.025 })],
        [DROP + 0.12, () => sound.hiss({ from: 2600, to: 1200, dur: 0.3, vol: 0.14 })], thump(IN, 0.3), [IN, () => { sound.tune('72:.5 72:.25 72:.25 76:.5 79:.5', { bpm: 190, voice: 'brass', vol: 0.09 }); sparks.burst(V(HOOP.x, HOOP.y - 0.3, HOOP.z), { n: 40, colors: ['#fdb913', '#2fae6f', '#e0403a'], up: 1.1, speed: 0.9, size: 0.04 }) }],
        thump(HOME, 0.34), [HOME, () => sound.tune('79:.5 84:1 79:.5 84:2', { bpm: 190, voice: 'brass', vol: 0.09 })], chord(sound, HOME, [48, 55, 60, 64, 67], { dur: 3 }), ...beat(HOME + 0.3, 0.17, 9, (i) => sound.note(43 + i, { voice: 'wood', dur: 0.07, vol: 0.14 })),
      ],
      shots: [
        { at: 0, turn: -10, pitch: 24, near: 0.075, target: [court.x, court.y + 0.4, court.z] }, { at: GO - 0.1, turn: -6, pitch: 26, near: 0.09, target: [court.x, court.y + 0.5, court.z] }, { at: GO + HOP * 2.6, turn: 8, pitch: 36, near: 0.44, target: [4, 0, 4] }, { at: GO + HOP * 4.6, turn: 4, pitch: 40, near: 0.5, target: [5, 0, -2] }, { at: GATHER, turn: -2, pitch: 42, near: 0.58, target: [-4, 0, -3.5] },
        { ...wide, near: 0.72, target: [-4.5, 0, -1.5], at: SET - 0.8 }, { ...wide, near: 0.72, target: [-4.5, 0, -1.5], at: SHOT + 1 }, { ...close, at: RIM - 0.3 }, { ...close, at: IN + 0.2 }, { ...wide, near: 0.52, target: [-2.6, 0, -2.6], at: HOME - 0.1 }, { ...wide, at: HOME + 1.4 }, { ...wide, at: END },
      ],
      light: () => ({ night: 0 }),
      play(t) {
        u.clock.value = t; lamps.forEach((l, i) => (l.visible = t > SHOT - 0.5 && t < SHOT - 0.4 + i + 1 && t < RIM)); red.visible = t > RIM - 0.05 && t < IN + 0.6
        const bye = 1 - ramp(t, END - 0.5, END - 0.05)
        for (const { d, i, x, y, z, out, fly } of mates) {
          const k = part(t, out, out + 0.4), f = ramp(t, fly, fly + 1.6), small = 0.15; from.set(x, y + small + 0.5 * Math.abs(Math.sin((t - out) * 5 + i * 0.7)) * ramp(t, out, out + 0.2), z)
          // They roll and bounce over the land, and do not fly. When the last one has come home they all have to jump.
          word.put(d.x, d.y, 0, to); to.y += R * 0.85 + 0.55 * hop(t, HOME + 0.05 + 0.11 * Math.abs(d.x - hole.x), HOME + 0.5 + 0.11 * Math.abs(d.x - hole.x)); p.lerpVectors(from, to, f); if (f > 0 && f < 1) p.y = lerp(p.y, Math.max(land.floor(p.x, p.z), 0) + lerp(small, R, f), hop(f, 0, 1)) + 0.7 * hop(f, 0, 1) * Math.abs(Math.sin(f * 11 + i))
          balls.put(i, p, q.setFromEuler(e.set(f * 9 + dice(i), dice(i, 2) * 6, -f * 7)), pop(k) * lerp(small, R, f) * bye)
        }
        // The one that started it.
        let r = SMALL, spin = t * 7; const edge = (a: number, o: T.Vector3) => o.set(HOOP.x + Math.cos(a) * RING, HOOP.y + SMALL * 0.9, HOOP.z + Math.sin(a) * RING)
        if (t < GO) { p.copy(start); p.y += r + 0.34 * Math.abs(Math.sin(((t + 0.1) / 0.6) * Math.PI)) }
        else if (t < SHOT) { const s = Math.min(6.999, (t - GO) / HOP), i = Math.floor(s), k = s - i; r = lerp(SMALL, 0.5, ramp(s, 0, 1.6)); p.lerpVectors(stops[i], stops[i + 1], k); p.y += r + (i ? 2.6 : 2) * 4 * k * (1 - k); if (s > 6.99) { p.copy(stops[7]); p.y += r + 0.9 * Math.abs(Math.sin((t - GO - HOP * 7) * 4)) } }
        else if (t < RIM) { const g = part(t, SHOT, RIM); r = lerp(0.5, SMALL, ramp(g, 0.45, 1)); p.copy(stops[7]); p.y += 0.7; p.lerp(edge(0.4, to), g); p.y += 5.5 * 4 * g * (1 - g) * 0.6 }
        else if (t < DROP) edge(0.4 + 9.5 * (1 - (1 - part(t, RIM, DROP)) ** 1.6), p)
        else if (t < IN) { const k = part(t, DROP, IN); edge(9.9, p).lerp(to.set(HOOP.x, HOOP.y, HOOP.z), ramp(k, 0, 0.25)); p.y -= (HOOP.y - court.y - 0.04 - SMALL) * part(k, 0.2, 1) ** 1.6 }
        else if (t < HOME) { const k = part(t, IN, HOME); r = lerp(SMALL, R, ramp(k, 0.2, 0.7)); p.set(HOOP.x, court.y + 0.04 + SMALL, HOOP.z).lerp(to.copy(gap).setY(gap.y + R * 0.85), k); p.y += 3 * 4 * k * (1 - k) }
        else { r = R; p.copy(gap); p.y += R * 0.85 + 0.3 * hop(t, HOME, HOME + 0.3); spin = HOME * 7 }
        balls.put(last, p, q.setFromEuler(e.set(spin, spin * 0.3, 0)), r * bye); balls.send()
      },
    }
  },
})
