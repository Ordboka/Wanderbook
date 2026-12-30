import * as T from 'three'
import { boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { dots } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, crowd, mould, onLand } from '@/engine/stagecraft'
import { doll, limb } from '../../more-romsdal/parts'
import { NAME, clear, shelf } from '../stage'

export const title = 'Somebody is behind you, Peer'
/** Seen from the east, on the empty side of the county. Along the name is north to south. */
const YAW = 90, STAGE: [number, number] = [19.1, 0.4], LEVEL = 1.32

/** In the Hall of the Mountain King, Edvard Grieg, 1875: first in B minor, then a fifth higher. */
const THEME = [[47, 49, 50, 52, 54, 50, 54], [53, 49, 53], [52, 48, 52], [47, 49, 50, 52, 54, 50, 54, 59], [57, 54, 50, 54, 57]], BEATS = [[0, 0.5, 1, 1.5, 2, 2.5, 3], [4, 4.5, 5], [6, 6.5, 7], [8, 8.5, 9, 9.5, 10, 10.5, 11, 11.5], [12, 12.5, 13, 13.5, 14]]
const NOTES = THEME.flatMap((b, i) => b.map((n, k) => ({ n, at: BEATS[i][k] })))

export default defineFinale({
  text: 'Every August people sit down by the lake Gålåvatnet and watch Ibsen’s play Peer Gynt in the open air. It has been played there since 1989, and in 2014 the professional actors had 80 volunteers with them. Peer’s mother dies just as the sun goes down.',
  source: 'https://no.wikipedia.org/wiki/Peer_Gynt-stemnet',

  // Peer tiptoes through the hall of the mountain king. Behind him the eyes open, one pair for every step, and they are the name. Then the lights go on, and the trolls take their heads off. All but one.
  show(stage) {
    const { kit, root, sound, perform } = stage; clear(stage)
    // Three times round, faster and faster. In between he looks behind him.
    const ONE = 1.3, B1 = 60 / 190, TWO = ONE + 16 * B1 + 0.75, B2 = 60 / 250, THREE = TWO + 16 * B2 + 0.02, B3 = 60 / 350, CRASH = THREE + 16 * B3, LIGHT = CRASH + 0.85, OFF = LIGHT + 0.35, PULL = LIGHT + 1.15, REAL = PULL + 1.3, END = 19.5
    const turf = shelf(root, ['#4a5a3c', '#43523a', '#526243'], () => LEVEL, { at: STAGE, wide: 15.6, deep: 6, bank: 1.2, yaw: YAW }), y = () => LEVEL, name = onLand(stage, NAME, y, { at: [STAGE[0] - 0.75, STAGE[1]], wide: 13.4, yaw: YAW })
    const spots = dots(name.strokes, 0.165).map((d) => ({ p: name.put(d.x, d.y), x: d.x })), n = spots.length

    // ---------- the trolls, and who is inside them ----------
    const FUR = ['#5a4632', '#4c5236', '#5e5548', '#3f4b3c'], q = new T.Quaternion(), e = new T.Euler(), FACE = Math.PI / 2, p = V()
    const pelt = (g: T.Object3D, c: string) => { kit.lathe(g, c, [[0, 0], [0.19, 0], [0.17, 0.12], [0.12, 0.3], [0, 0.34]], 0, 0.03, 0, 9); for (let i = 0; i < 9; i++) kit.cone(g, i % 2 ? c : '#6d5a40', 0.05, 0.13, Math.cos(i * 0.7) * 0.15, 0.13, Math.sin(i * 0.7) * 0.15, 4).rotation.x = Math.PI; for (const s of [-1, 1]) kit.ball(g, '#8a6f54', 0.05, s * 0.07, 0.03, 0.05, 0.035, 0.09) }
    const head = (g: T.Object3D, c: string, i: number) => { kit.ball(g, '#93806a', 0.17, 0, 0, 0, 0.15, 0.14); kit.ball(g, '#a58d74', 0.05, 0, -0.03, 0.17, 0.05, 0.1); for (const s of [-1, 1]) { const o = kit.cone(g, '#93806a', 0.05, 0.17, s * 0.13, 0.02, 0, 5); o.rotation.z = -s * 1.25 } for (let k = 0; k < 7; k++) kit.cone(g, k % 2 ? c : '#2f2a22', 0.06, 0.15 + 0.08 * dice(k, i), Math.sin(k * 0.9) * 0.09, 0.07, -0.02 - 0.08 * Math.abs(Math.cos(k * 0.9)), 4).rotation.z = -Math.sin(k * 0.9) * 0.6; kit.box(g, '#3b2a22', 0.13, 0.018, 0.02, 0, -0.085, 0.125); kit.box(g, '#f1e8cf', 0.022, 0.045, 0.02, 0.04, -0.08, 0.135) }
    const pairs = mould((g) => { for (const s of [-1, 1]) kit.ball(g, '#ffffff', 0.068, s * 0.078, 0.05, 0.125, 0.076, 0.035) }), pupils = mould((g) => { for (const s of [-1, 1]) kit.ball(g, '#1d1710', 0.02, s * 0.067, 0.045, 0.155, 0.028, 0.014) })
    const folk = (g: T.Object3D, i: number) => { kit.ball(g, '#f0c09a', 0.09, 0, 0, 0); kit.ball(g, ['#d9b36a', '#6d4630', '#e6e2dc', '#a5623a'][i], 0.096, 0, 0.026, -0.022, 0.08); for (const s of [-1, 1]) kit.ball(g, '#241d2b', 0.012, s * 0.034, 0.005, 0.084); kit.ball(g, '#f3a58a', 0.016, 0, -0.02, 0.092) }
    const G = FUR.length, each = Math.ceil(n / G), bodies = FUR.map((c) => crowd(root, mould((g) => pelt(g, c)), each)), masks = FUR.map((c, i) => crowd(root, mould((g) => head(g, c, i)), each)), faces = FUR.map((_, i) => crowd(root, mould((g) => folk(g, i)), each)), eyes = crowd(root, pairs, n, new T.MeshBasicMaterial({ color: '#ffd84a' })), looks = crowd(root, pupils, n, new T.MeshBasicMaterial({ color: '#2a1c08' })); for (const c of [...bodies, ...masks]) c.mesh.castShadow = true

    // ---------- Peer, and the last troll ----------
    const peer = kit.live(root), him = doll(kit, peer, '#b8352c', { trousers: '#c9a45c', hair: '#c08a45' }), arms = [-1, 1].map((s) => limb(kit, him, '#efe8d8', s)); kit.box(him, '#efe8d8', 0.09, 0.15, 0.02, 0, 0.17, 0.085); kit.disk(him, '#2f3f36', 0.1, 0.05, 0, 0.5, -0.01); const lamp = kit.live(arms[1], 0.02, -0.24, 0); kit.box(lamp, '#4a3a2a', 0.075, 0.015, 0.075, 0, 0.05, 0); kit.box(lamp, kit.lit('#ffd890'), 0.055, 0.075, 0.055, 0, -0.03, 0); kit.box(lamp, '#4a3a2a', 0.075, 0.015, 0.075, 0, -0.045, 0); kit.halo(lamp, '#ffb45a', 1.7, 0, 0, 0, { always: true, strength: 0.65 }); peer.scale.setScalar(1.25)
    const TROLL = V(21.0, LEVEL, -1.5), troll = kit.live(root), inner = kit.live(troll); troll.scale.setScalar(1.6); pelt(inner, FUR[0]); const nut = kit.live(inner, 0, 0.42, 0); head(nut, FUR[1], 2); const glare = kit.live(nut); for (const s of [-1, 1]) { kit.ball(glare, kit.lit('#ffd84a'), 0.056, s * 0.072, 0.045, 0.13, 0.062, 0.03); kit.ball(glare, '#2a1c08', 0.02, s * 0.067, 0.045, 0.158, 0.028, 0.014) } const paws = [-1, 1].map((s) => { const a = kit.live(inner, s * 0.13, 0.29, 0.02); kit.rod(a, '#6d5a40', [0, 0, 0], [s * 0.07, -0.21, 0.02], 0.042); kit.ball(a, '#a58d74', 0.055, s * 0.065, -0.24, 0.02); return a }), tail = kit.live(inner, 0, 0.12, -0.15); kit.tube(tail, '#8a6f54', [[0, 0, 0], [0.02, -0.03, -0.12], [0.02, 0.06, -0.24], [0, 0.16, -0.28]], 0.02); kit.ball(tail, '#2f2a22', 0.045, 0, 0.19, -0.28, 0.06)
    // Two floodlights on masts, one at each end.
    const lights = [-1, 1].map((s) => { const g = kit.live(root, 21.4, LEVEL, STAGE[1] + s * 6.9); kit.rod(g, '#5b6068', [0, 0, 0], [0, 2.3, 0], 0.035); for (const a of [-0.2, 0.2]) { const l = kit.live(g, 0, 2.3, a); kit.disk(l, '#2f343c', 0.13, 0.16, 0, -0.08, 0, 0.17, 12).rotation.z = 1.9 } const beam = kit.live(g, -0.1, 2.3, 0); for (const a of [-0.2, 0.2]) kit.ball(beam, kit.lit('#fff6d8'), 0.12, 0, 0, a); kit.halo(beam, '#fff0c0', 2.6, 0, 0, 0, { always: true, strength: 0.8 }); return { g, beam } })

    // Which note opens whose eyes. While he looks, everybody is a boulder.
    const TURN = ONE + 16 * B1 + 0.05, first = NOTES.map((o) => ONE + o.at * B1), second = NOTES.map((o) => TWO + o.at * B2), ways = [...first, ...second], order = spots.map((s, i) => ({ i, x: s.x })).sort((a, b) => a.x - b.x), opens: number[] = []; order.forEach(({ i }, k) => (opens[i] = ways[Math.min(ways.length - 1, Math.floor((k / n) * (ways.length - 5)))]))
    const reel = (from: number, beat: number, up: number, loud: number): Cue[] => [...NOTES.flatMap(({ n: note, at }): Cue[] => [[from + at * beat, () => { sound.note(note + up, { voice: 'wood', dur: beat * 0.55, vol: 0.14 + loud * 0.12 }); if (loud > 0.3) sound.note(note + up + 12, { voice: loud > 0.6 ? 'brass' : 'wood', dur: beat * 0.5, vol: 0.07 * loud + 0.02 }); if (loud > 0.6) sound.note(note + up + 24, { voice: 'glass', dur: beat * 0.5, vol: 0.05 }) }]]), ...Array.from({ length: 16 }, (_, i): Cue => [from + i * beat, () => { sound.note(up + (i % 2 ? 42 : 35), { voice: 'organ', dur: beat * 0.6, vol: 0.06 + 0.06 * loud }); if (loud > 0.5 && i % 2) sound.hiss({ from: 5000, to: 2500, dur: 0.12, vol: 0.09 * loud }) }])]
    const crash = (at: number, big = 1): Cue => [at, () => { for (const k of [35, 47, 54, 59, 62, 66]) sound.note(k, { voice: 'brass', dur: 0.22 * big, vol: 0.06 }); sound.note(30, { voice: 'wood', dur: 0.3, vol: 0.35 }); sound.hiss({ from: 5000, to: 900, dur: 0.35 * big, vol: 0.18 }) }]
    const mid: [number, number, number] = [18.9, 1.4, 0.4]
    return {
      seconds: END,
      cues: [
        ...reel(ONE, B1, 0, 0.1), [TURN, () => sound.glide(700, 340, { dur: 0.22, vol: 0.05 })], ...reel(TWO, B2, 7, 0.45), ...reel(THREE, B3, 12, 1), crash(CRASH), crash(CRASH + 0.4), crash(LIGHT, 2.4),
        [LIGHT, () => { sound.note(88, { voice: 'wood', dur: 0.06, vol: 0.2 }); perform('idol') }], ...Array.from({ length: 26 }, (_, i): Cue => [OFF + 0.25 + i * 0.055, () => sound.hiss({ from: 2600, to: 1500, dur: 0.06, vol: 0.05 + 0.03 * dice(i) })]),
        ...[0, 0.42, 0.84].map((d): Cue => [PULL + d, () => sound.glide(180 + 60 * d, 320 + 120 * d, { dur: 0.3, vol: 0.09, type: 'triangle' })]), [REAL, () => { sound.note(50, { voice: 'brass', dur: 0.14, vol: 0.16 }); sound.note(46, { voice: 'brass', dur: 0.35, vol: 0.16, delay: 0.16 }) }], [REAL + 0.75, () => sound.glide(420, 1500, { dur: 0.35, vol: 0.09 })], [END - 0.75, () => sound.tune('47:.5 49:.5 50:.5 52:.5 54:1', { bpm: 420, voice: 'wood', vol: 0.18 })],
      ],
      shots: [
        { at: 0, turn: 92, pitch: 20, near: 0.075, target: [20.3, 1.8, 5.7] }, { at: ONE + 1, turn: 94, pitch: 21, near: 0.09, target: [20.1, 1.8, 5] }, { at: TURN - 0.4, turn: 96, pitch: 27, near: 0.2, target: [19.6, 1.6, 2.6] }, { at: TWO, turn: 97, pitch: 29, near: 0.21, target: [19.6, 1.6, 2.2] }, { at: THREE - 0.6, turn: 98, pitch: 45, near: 0.36, target: mid }, { at: CRASH, turn: 98, pitch: 46, near: 0.35, target: mid }, { at: LIGHT + 0.15, turn: 98, pitch: 42, near: 0.34, target: mid },
        { at: PULL + 0.1, turn: 90, pitch: 17, near: 0.07, target: [20.8, 1.85, -1.2] }, { at: REAL + 0.75, turn: 86, pitch: 16, near: 0.06, target: [20.9, 1.85, -1.2] }, { at: END - 0.5, turn: 97, pitch: 38, near: 0.34, target: mid }, { at: END, turn: 97, pitch: 38, near: 0.34, target: mid },
      ],
      light: (t) => { const on = part(t, LIGHT, LIGHT + 0.08); return { night: lerp(1, 0.28, on) * (1 - ramp(t, END - 0.3, END)), sky: t < LIGHT ? ['#070b1c', '#141c36'] : ['#1a2550', '#4a5686'], sun: t < LIGHT ? '#6a7cc0' : '#ffe9bd', much: hold(t, 0, 0.9, END - 0.3, END), dim: t < LIGHT ? 0.55 : 1 } },
      play(t) {
        turf.rise(ramp(t, 0, 0.4)); const here = t > 0.38
        const step = t < ONE ? 0 : t < TWO ? Math.min(16, (t - ONE) / B1) : t < THREE ? 16 + Math.min(16, (t - TWO) / B2) : 32 + Math.min(16, (t - THREE) / B3), beatUp = Math.abs(Math.sin(step * Math.PI)), wild = hold(t, THREE - 0.3, THREE + 0.3, CRASH, CRASH + 0.1), bang = Math.max(hop(t, CRASH, CRASH + 0.28), hop(t, CRASH + 0.4, CRASH + 0.68)), shy = hold(t, TURN, TURN + 0.06, TWO - 0.05, TWO)
        spots.forEach(({ p: at }, i) => {
          const g = i % G, k = Math.floor(i / G), open = pop(part(t, opens[i], opens[i] + 0.16)) * (1 - shy), blink = (t * 0.45 + dice(i, 4)) % 1 > 0.965 ? 0.1 : 1, jump = (0.17 * beatUp * wild + 0.2 * bang) * (0.7 + 0.6 * dice(i, 2)), off = ramp(t, OFF + 0.35 * dice(i, 6), OFF + 0.3 + 0.35 * dice(i, 6)), sway = 0.16 * Math.sin(step * Math.PI + (i % 2) * Math.PI) * (wild + 0.35 * (t > opens[i] ? 1 : 0)) * (t < LIGHT ? 1 : 0), cheer = hold(t, OFF + 0.6, OFF + 0.8, PULL + 0.2, PULL + 0.5), y1 = at.y + jump + 0.05 * cheer * Math.abs(Math.sin(t * 9 + i)), show = here ? 1 : 0, size = 0.98
          bodies[g].put(k, p.set(at.x, y1, at.z), q.setFromEuler(e.set(sway, FACE, 0, 'YXZ')), show * size)
          faces[g].put(k, p.set(at.x + 0.02, y1 + 0.43, at.z), q.setFromEuler(e.set(-0.25, FACE, 0, 'YXZ')), off > 0.1 ? 1.12 : 0)
          // The head comes off, and is held in front like a hat.
          p.set(at.x + 0.05 + 0.13 * off, y1 + 0.42 + 0.26 * hop(off, 0, 1) - 0.25 * off, at.z + sway * 0.35); q.setFromEuler(e.set(-0.5 + 0.35 * off, FACE, sway, 'YXZ')); const s = show * size * (1 - 0.18 * off); masks[g].put(k, p, q, s); eyes.put(i, p, q, V(s, s * Math.max(0.02, open * blink * (1 - 0.35 * off)), s * (open > 0.02 ? 1 : 0.01)).multiplyScalar(open > 0.02 ? 1 : 0.001)); looks.put(i, p, q, V(s, s * blink, s).multiplyScalar(open > 0.5 && blink > 0.5 ? 1 : 0.001))
        }); for (const c of [...bodies, ...masks, ...faces, eyes, looks]) c.send()
        // Peer, on the tips of his toes. North is to the right.
        const walk = step < 16 ? 5.9 - 3.4 * (step / 16) : step < 32 ? 2.5 - 3.6 * ((step - 16) / 16) : -1.1, scared = wild + hold(t, CRASH - 0.1, CRASH, LIGHT, LIGHT + 0.2), z = walk + 1.0 * Math.sin((t - THREE) * 6) * wild + 0.35 * ramp(t, LIGHT, LIGHT + 0.6), flee = ramp(t, REAL + 0.8, END - 0.5), x = 20.75 + 0.35 * Math.sin((t - THREE) * 11) * wild + 0.15 * ramp(t, LIGHT, LIGHT + 0.6), look = hold(t, TURN - 0.05, TURN + 0.12, TWO - 0.2, TWO)
        peer.visible = here; const near = hold(t, PULL - 0.1, PULL + 0.15, REAL + 0.7, REAL + 0.85), tug = Math.max(hop(t, PULL, PULL + 0.36), hop(t, PULL + 0.42, PULL + 0.78), hop(t, PULL + 0.84, REAL)), leap = hop(t, REAL + 0.75, REAL + 1)
        peer.position.set(lerp(x, 21.22, near) + 0.7 * flee, LEVEL + 0.05 * beatUp * (t < CRASH ? 1 : 0) + 0.3 * beatUp * wild + 0.25 * bang + 0.4 * leap + 0.07 * Math.abs(Math.sin(t * 17)) * (flee > 0 && flee < 1 ? 1 : 0), lerp(z, -0.8, near) + 5.8 * flee * flee)
        const ahead = Math.PI - 0.15, back = -Math.PI / 2 - 0.2; peer.rotation.y = t < LIGHT ? lerp(ahead, back, look) + wild * Math.sin(t * 9) * 1.6 : flee > 0 ? 0.3 : lerp(FACE, Math.PI - 0.1, ramp(t, PULL - 0.35, PULL)); him.rotation.x = 0.13 * (t < THREE ? 1 - look : 0) - 0.3 * tug; him.scale.y = 1 + 0.06 * beatUp
        arms[1].rotation.x = -1.3 - 0.8 * look - 1 * scared - 0.3 * tug; arms[0].rotation.x = -0.6 - 2 * scared - 1.55 * near * (1 - leap) - 2.3 * leap - 2.2 * (flee > 0 ? 1 : 0) - 1.9 * hold(t, OFF, OFF + 0.2, PULL - 0.4, PULL - 0.2); lamp.rotation.x = -arms[1].rotation.x
        // The last one pulls as well.
        const bodyUp = here ? 1 : 0, awake = part(t, THREE - 0.4, THREE - 0.2); troll.visible = bodyUp > 0 && t > THREE - 1.2; troll.position.copy(TROLL).add(V(-0.05, -1.4 * (1 - ramp(t, THREE - 1.1, THREE - 0.3)) + 0.2 * beatUp * wild + 0.2 * bang, 0)); troll.rotation.y = lerp(FACE, 0.55, hold(t, PULL - 0.3, PULL, REAL + 1, REAL + 1.3)); inner.rotation.x = 0.22 * tug; inner.scale.set(1 - 0.06 * tug, 1 + 0.12 * tug, 1 - 0.06 * tug)
        nut.position.y = 0.42 + 0.09 * tug; nut.rotation.set(-0.12 + 0.12 * boing(t, REAL, 22, 5), 0, 0.12 * boing(t, REAL, 17, 3) + 0.2 * hold(t, REAL + 0.2, REAL + 0.4, END - 0.6, END - 0.4)); glare.scale.set(1, Math.max(0.05, awake * (1 - hold(t, REAL + 0.02, REAL + 0.06, REAL + 0.12, REAL + 0.18) - hold(t, REAL + 0.3, REAL + 0.34, REAL + 0.4, REAL + 0.46))), 1)
        paws.forEach((o, i) => (o.rotation.x = t < LIGHT ? -0.5 - 1.8 * wild : -2.75 * hold(t, OFF, OFF + 0.2, REAL, REAL + 0.25) - 2.6 * (i ? 1 : 0) * hold(t, REAL + 0.9, REAL + 1.1, END, END + 1) + 0.35 * (i ? Math.sin(t * 13) : 0) * hold(t, REAL + 0.9, REAL + 1.1, END, END + 1))); tail.rotation.y = 0.7 * Math.sin(t * 8) * ramp(t, REAL - 0.1, REAL + 0.2); tail.scale.setScalar(1 + 0.4 * ramp(t, REAL - 0.1, REAL + 0.2))
        for (const { g, beam } of lights) { g.visible = here; beam.visible = t >= LIGHT && t < END - 0.1 }
      },
    }
  },
})
