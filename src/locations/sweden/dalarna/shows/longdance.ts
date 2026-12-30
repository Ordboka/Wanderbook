import * as T from 'three'
import { dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { dots } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, beat, chord, crowd, follow, mould, onLand, pace, pen } from '@/engine/stagecraft'
import { limb, maypole } from '../../shared'
import { ground } from '../ground'
import { parish } from '../models'
import { ROUND_D } from '../stage'

export const title = 'The long dance leaves flowers'

export default defineFinale({
  text: 'At Midsummer, Swedes of all ages hop around the pole and sing that small frogs have no ears and no tails. The tune is a French army march about onions. The enemy changed the words to make fun of them: “In step, little frogs!”',
  source: 'https://en.wikipedia.org/wiki/Sm%C3%A5_grodorna',

  // The pole goes up, a fiddler leads the way, and everybody follows hand in hand. Where they have danced there are flowers. Then comes the frog song.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage, land = ground(), floor = (x: number, z: number) => Math.max(0.06, land.floor(x, z))
    const RISEN = 2.6, GO = 2.9, DONE = 12.4, FROGS = 13.1, END = 19.2, name = onLand(stage, 'DALARNA', floor, { at: [-8.4, 10.8], wide: 12.2, own: ROUND_D }), line = pen(name.strokes, 0.02), N = 9, GAP = 0.15, S = 0.86
    const FOOT = V(-9.4, 0, 15).setY(floor(-9.4, 15)), far = (t: number) => pace(t, GO + 0.7, DONE, 0.06) * (line.long + (N + 2) * GAP) - 0.9 * (1 - ramp(t, GO, GO + 1.3))

    // ---------- the pole and those who push it ----------
    const pole = maypole(kit, root, 2.7); pole.position.copy(FOOT)
    const lads = Array.from({ length: 8 }, (_, i) => { const d = parish(kit, root, i), arms = [-1, 1].map((s) => limb(kit, d, i % 2 ? '#f4efe3' : '#f4efe3', s)); d.scale.setScalar(S * 1.15); return { d, arms, a: (i / 8) * Math.PI * 2 } })
    const forks = [0, 1, 2, 3].map(() => { const g = kit.live(root); kit.rod(g, '#b08a5c', [0, 0, 0], [0, 1, 0], 0.018); return g })

    // ---------- the chain: short enough that nobody meets the tail in a letter ----------
    const kinds = [0, 1, 2, 3, 4, 5].map((k) => crowd(root, mould((g) => { const d = parish(kit, g, k); for (const s of [-1, 1]) { const a = limb(kit, d, '#f4efe3', s); a.rotation.z = s * 1.25 } }), 4)), fiddler = parish(kit, root, 3), bow = limb(kit, fiddler, '#f4efe3', 1), hold2 = limb(kit, fiddler, '#f4efe3', -1); fiddler.scale.setScalar(S * 1.1)
    bow.rotation.x = -1.5; hold2.rotation.set(-1.5, 0, -0.3); const violin = kit.live(fiddler, -0.09, 0.36, 0.12); kit.ball(violin, '#a8562a', 0.05, 0, 0, 0, 0.018, 0.07); kit.ball(violin, '#a8562a', 0.038, 0, 0, 0.08, 0.018, 0.05); kit.box(violin, '#3a2a22', 0.014, 0.014, 0.16, 0, 0.012, 0.16); kit.rod(bow, '#e6d6b8', [-0.05, -0.18, 0], [-0.3, -0.12, 0.05], 0.008)
    kinds.forEach((c) => (c.mesh.castShadow = true))

    // ---------- the flowers ----------
    const petals = ['#ffffff', '#f2c230', '#6f86dc', '#e2689a', '#d8402f'], bloom = petals.map((c) => crowd(root, mould((g) => { kit.rod(g, '#4f8f3f', [0, 0, 0], [0, 0.16, 0], 0.012); for (let i = 0; i < 6; i++) kit.ball(g, c, 0.036, Math.cos(i * 1.047) * 0.042, 0.165, Math.sin(i * 1.047) * 0.042, 0.014, 0.036); kit.ball(g, c === '#f2c230' ? '#b8632a' : '#f7c93a', 0.026, 0, 0.175, 0); kit.ball(g, '#5fa04a', 0.05, 0.04, 0.02, 0.02, 0.012, 0.02) }), 620))
    const spots = name.strokes.flatMap((s, i) => dots([s], 0.034).map((d, k, all) => ({ d, at: line.starts[i] + ((k + 0.5) / all.length) * s.long }))).flatMap(({ d, at }, i) => [0, 1].map((k) => { const a = dice(i, k) * 6.3, r = 0.075 * Math.sqrt(dice(i, k + 4)); return { p: name.put(d.x + Math.cos(a) * r, d.y + Math.sin(a) * r), at, turn: dice(i, k + 8) * 6, big: 0.8 + 0.6 * dice(i, k + 9), kind: Math.floor(dice(i, k + 12) * 5) } }))
    const counts = [0, 0, 0, 0, 0], q = new T.Quaternion(), UP = V(0, 1, 0), p = V(), w = V(), z = V()
    const QUEUE = V(0.96, 0, 0.28), AWAY = V(0.3, 0, 0.95)
    const spot = (d: number, out = V()) => { if (d < 0) { const a = name.strokes[0].at(0); name.put(a.x, a.y, 0, z); out.copy(z).addScaledVector(QUEUE, -d * name.size) } else if (d > line.long) { line.at(line.long, w); name.put(w.x, w.y, 0, out).addScaledVector(AWAY, (d - line.long) * name.size) } else { line.at(d, w); name.put(w.x, w.y, 0, out) } return out.setY(floor(out.x, out.z)) }
    const head = (t: number) => spot(far(t)), mid: [number, number, number] = [-8.4, 0.5, 11.6]
    const B = 60 / 150, POLSKA = ['69:1 74:.5 73:.5 74:1', '76:.5 77:.5 76:.5 74:.5 73:1', '74:1 69:.5 70:.5 69:1', '67:.5 65:.5 64:.5 65:.5 62:1'], FROG = '67:1 67:1 67:1 67:1 69:1 69:1 67:2 71:1 71:1 71:1 71:1 72:1 72:1 71:2'
    return {
      seconds: END,
      cues: [
        ...[0.35, 1.05, 1.75].map((at, i): Cue => [at, () => { sound.glide(150 + i * 20, 230 + i * 30, { dur: 0.45, type: 'sawtooth', vol: 0.05 }); sound.note(43 + i * 2, { voice: 'wood', dur: 0.3, vol: 0.2 }) }]), [RISEN, () => { sound.note(38, { voice: 'wood', dur: 0.4, vol: 0.3 }); sound.tune('74:.5 78:.5 81:1', { bpm: 260, voice: 'brass', vol: 0.06 }); sparks.burst(FOOT.clone().setY(FOOT.y + 2.3), { n: 30, colors: ['#4f8f3f', '#ffffff', '#f2c230'], up: 0.6, gravity: 1.6, life: 1.6 }) }],
        ...beat(GO + 0.2, B * 3, 8, (i) => { sound.tune(POLSKA[i % 4], { bpm: 150, voice: 'brass', vol: 0.055 }); sound.note([38, 45, 43, 38][i % 4], { voice: 'organ', dur: B * 2.8, vol: 0.05 }); sound.note([50, 57, 55, 50][i % 4], { voice: 'organ', dur: B * 2.8, vol: 0.03 }) }), ...beat(GO + 0.2, B, 24, (i) => i % 3 !== 1 && sound.note(i % 3 ? 48 : 41, { voice: 'wood', dur: 0.1, vol: 0.12 })),
        ...beat(GO + 1.4, 0.21, 38, (i) => sound.note([86, 90, 93, 88, 95][i % 5], { voice: 'glass', dur: 0.3, vol: 0.022 })),
        [FROGS, () => sound.tune(FROG, { bpm: 230, voice: 'brass', vol: 0.075 })], ...beat(FROGS, 0.522, 8, (i) => { sound.glide(130, 90, { dur: 0.09, type: 'sawtooth', vol: 0.05 }); sound.note(i % 2 ? 43 : 48, { voice: 'wood', dur: 0.14, vol: 0.18 }) }),
        [FROGS + 4.2, () => { perform(); sound.tune('67:.5 71:.5 74:.5 79:2', { bpm: 230, voice: 'brass', vol: 0.08 }) }], chord(sound, FROGS + 4.2, [43, 55, 59, 62, 67], { dur: 1.7 }),
      ],
      shots: [{ at: 0, turn: -4, pitch: 14, near: 0.15, target: [FOOT.x, FOOT.y + 0.9, FOOT.z - 0.2] }, { at: RISEN, turn: 2, pitch: 12, near: 0.18, target: [FOOT.x, FOOT.y + 1.2, FOOT.z] }, ...follow(head, GO + 1.6, 6, (t) => ({ turn: -4, pitch: lerp(24, 34, part(t, 4, 6)), near: lerp(0.16, 0.24, part(t, 4, 6)), off: [0.8, 0.2, 0.5] })), { at: 9, turn: -6, pitch: 46, near: 0.42, target: mid }, { at: FROGS - 0.4, turn: -7, pitch: 50, near: 0.43, target: mid }, { at: FROGS + 0.9, turn: -5, pitch: 22, near: 0.17, target: [FOOT.x + 0.3, 0.8, FOOT.z - 0.5] }, { at: FROGS + 2.8, turn: -6, pitch: 24, near: 0.18, target: [FOOT.x + 0.3, 0.8, FOOT.z - 0.7] }, { at: FROGS + 4.4, turn: -7, pitch: 50, near: 0.43, target: mid }, { at: END, turn: -7, pitch: 49, near: 0.47, target: mid }],
      light: (t) => ({ night: 0, sky: ['#6fa8dc', '#ffe0a8'], sun: '#ffd79a', much: 0.6 * hold(t, 0, 1, END - 1, END) }),
      play(t) {
        // Heave, heave, and up it is.
        const up = (ramp(t, 0.35, 0.85) + ramp(t, 1.05, 1.55) + ramp(t, 1.75, RISEN)) / 3; pole.rotation.z = -1.42 * (1 - up) + 0.03 * Math.sin((t - RISEN) * 9) * Math.exp(-Math.max(0, t - RISEN) * 3) * (t > RISEN ? 1 : 0); pole.rotation.y = lerp(0, 0.0, up)
        const heave = Math.sin(part(t, 0.3, RISEN) * Math.PI * 6) * 0.2, circle = ramp(t, RISEN, RISEN + 1), spin = t > RISEN ? (t - RISEN) * 0.9 : 0, frog = hold(t, FROGS, FROGS + 0.2, END - 0.6, END), jump = (i: number) => { const k = ((t - FROGS + (i % 3) * 0.03) / 0.522) % 1; return frog * Math.max(0, hop(k, 0, 0.7)) }
        const tip = V(Math.sin(1.42 * (1 - up)), Math.cos(1.42 * (1 - up)), 0)
        lads.forEach(({ d, arms, a }, i) => {
          const row = V(FOOT.x + 0.55 + Math.floor(i / 2) * 0.42 * (1 - 0.4 * up), 0, FOOT.z + (i % 2 ? 0.34 : -0.34)), b = a + spin, r = 1.05, ring = V(FOOT.x + Math.cos(b) * r, 0, FOOT.z + Math.sin(b) * r); d.position.lerpVectors(row, ring, circle); d.position.y = floor(d.position.x, d.position.z) + 0.05 * Math.abs(Math.sin(t * 7 + i)) * circle * (1 - frog) + 0.26 * jump(i); d.scale.set(S * 1.15, S * 1.15 * (1 - 0.3 * frog * (1 - jump(i))), S * 1.15)
          d.rotation.y = lerp(-Math.PI / 2 + (i % 2 ? 0.5 : -0.5), -b - (frog > 0.5 ? Math.PI / 2 : 0) - 0.2, circle); arms.forEach((m, k) => { m.rotation.x = lerp(-1.9 - heave, lerp(-0.4, -2.6 + 0.5 * Math.sin(t * 24), frog), circle); m.rotation.z = (k ? 1 : -1) * lerp(0, lerp(1.2, 0.9, frog), circle) })
        })
        forks.forEach((f, i) => { const hand = lads[i * 2 + (i % 2)].d.position, on = tip.clone().multiplyScalar(0.9 + i * 0.42).add(FOOT); f.visible = t < RISEN + 0.1; p.copy(hand).setY(hand.y + 0.42); w.subVectors(on, p); f.position.copy(p); f.scale.set(1, Math.max(0.05, w.length()), 1); f.quaternion.setFromUnitVectors(UP, w.normalize()) })
        // The chain. The camera is on the fiddler, and so is everybody else.
        const d = far(t), put = (i: number) => { const x = d - (i + 1) * GAP; spot(x, p); spot(x + 0.07, w).sub(p); return Math.atan2(w.x, w.z) }, show = 1, flat = t >= DONE - 0.05
        let turn = put(-1); fiddler.position.copy(p); fiddler.position.y += 0.07 * Math.abs(Math.sin(t * 8)) + 0.26 * jump(0); fiddler.rotation.y = flat ? 0.2 : turn; fiddler.scale.setScalar(S * 1.1 * Math.max(0.01, show)); bow.rotation.y = 0.5 * Math.sin(t * 15.7)
        for (let i = 0; i < N; i++) { turn = put(i); p.y += 0.06 * Math.abs(Math.sin(t * 8 - i * 0.5)) + 0.26 * jump(i); const s = S * show; kinds[i % 6].put(Math.floor(i / 6), p, q.setFromAxisAngle(UP, turn - 1.1 + 0.25 * Math.sin(t * 8 - i * 0.5) * (1 - frog)), z.set(s, s * (1 - 0.3 * frog * (1 - jump(i))), s)) }
        for (let i = N; i < 24; i++) kinds[i % 6].put(Math.floor(i / 6), p, q, 0)
        kinds.forEach((c) => c.send())
        // Flowers come up behind the last one's feet.
        counts.fill(0); for (const { p: at, at: far2, turn, big, kind } of spots) { const n = counts[kind]++; if (n >= 620) continue; const k = part(d - far2, 0.12, 0.7); bloom[kind].put(n, at, q.setFromAxisAngle(UP, turn), k > 0 ? 1.25 * big * pop(k) * (1 + 0.12 * Math.sin(t * 5 + at.x * 2)) : 0) }
        bloom.forEach((b, k) => { for (let n = counts[k]; n < b.n; n++) b.put(n, at0, q, 0); b.send() })
      },
    }
  },
})
const at0 = V()
