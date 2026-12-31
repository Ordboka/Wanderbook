import * as T from 'three'
import { dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { dots } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, away, beat, chord, crowd, mould, pace, pen } from '@/engine/stagecraft'
import { limb, maypole } from '../../shared'
import { ground } from '../ground'
import { parish } from '../models'
import { hush, nameOn, reach, repaint, shore } from '../stage'

export const title = 'The long dance leaves flowers'

export default defineFinale({
  text: 'At Midsummer, Swedes of all ages hop around the pole and sing that small frogs have no ears and no tails. The tune is a French army march about onions. The enemy changed the words to make fun of them: “In step, little frogs!”',
  source: 'https://en.wikipedia.org/wiki/Sm%C3%A5_grodorna',

  // The pole goes up in the real Leksand, and three fiddlers lead the way out of the ring, each with a row of dancers. The longest way is right round Siljan. Where they have danced there are flowers. Then comes the frog song, and somebody who is not amused.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage, land = ground(), floor = (x: number, z: number) => Math.max(0.06, land.floor(x, z))
    const RISEN = 2.6, START = 2.9, DONE = 12.4, FROGS = 13.1, END = 19.2, N = 7, GAP = 0.2, S = 0.6, POLE = 1.62, RING = 0.74
    hush(stage); const real = stage.target('midsummer'); away(root, real)
    const FOOT = real.position.clone(), lawn = kit.group(root, FOOT.x, FOOT.y, FOOT.z); kit.disk(lawn, '#86b84e', 1.02, 0.03, 0, -0.01, 0, 1.0, 30)
    const name = nameOn(stage, floor, { at: [-1.55, 6.65], wide: 8.3, deep: 1.42 })

    const w = V(), AWAY = V(0.95, 0, 0.3)

    // ---------- three ways to the meadows by the Västerdal river ----------
    const TEAMS: [letters: number[], go: number, way: T.Vector3[]][] = [
      [[0, 1], 2.9, [V(FOOT.x + 0.5, 0, FOOT.z - 0.85), ...[22, -5, -35, -70, -112, -150, 178, 150].map((d) => shore(d)), V(-1.3, 0, 3.7), V(-3.2, 0, 4.7), V(-4.05, 0, 6.2)]],
      [[2, 3, 4], 4.4, [V(FOOT.x - 0.55, 0, FOOT.z - 0.8), shore(100), shore(125, 0.45), V(-0.4, 0, 4.6), V(-1.9, 0, 5.2)]],
      [[5, 6], 6.2, [V(FOOT.x - 0.75, 0, FOOT.z + 0.6), V(2.75, 0, 6.5), V(2.5, 0, 7.7), V(1.4, 0, 8.05)]],
    ]
    const teams = TEAMS.map(([ls, go, pts]) => {
      const strokes = name.strokes.filter((s) => ls.includes(s.letter)), line = (ls.at(-1) !== 4 && strokes.push(...strokes.splice(-2, 1)), pen(strokes, 0.02)), a = strokes[0].at(0), way = new T.CatmullRomCurve3([...pts, name.put(a.x, a.y).setY(0)], false, 'centripetal'), LEAD = way.getLength() / name.size
      const spot = (d: number, out = V()) => { if (d < 0) way.getPointAt(Math.max(0, 1 + d / LEAD), out); else { line.at(Math.min(d, line.long), w); name.put(w.x, w.y, 0, out); if (d > line.long) out.addScaledVector(AWAY, (d - line.long) * name.size) } return out.setY(floor(out.x, out.z)) }
      return { strokes, line, way, LEAD, go, spot, far: (t: number) => pace(t, go, DONE, 0.05) * (LEAD + line.long + (N + 2) * GAP) - LEAD }
    })
    const track = reach(teams.flatMap((m) => m.way.getSpacedPoints(120).map((p) => [p.x, p.z] as [number, number])))
    const u = repaint(stage, 'longdance', {}, {}, (x, z) => (track(x, z) < 0.3 ? 1.4 + 1.4 * dice(x, z) : name.blocks(x, z, 0.32) ? 2 + 3 * dice(x, z) : Math.abs(x - FOOT.x) < 1 && z > FOOT.z && z < FOOT.z + 1.9 ? 0.01 : -1))

    // ---------- the pole and those who push it ----------
    const pole = maypole(kit, root, POLE); pole.position.copy(FOOT)
    const lads = Array.from({ length: 8 }, (_, i) => { const d = parish(kit, root, i), arms = [-1, 1].map((s) => limb(kit, d, i % 2 ? '#f4efe3' : '#f4efe3', s)); d.scale.setScalar(S * 1.06); return { d, arms, a: (i / 8) * Math.PI * 2 } })
    const forks = [0, 1, 2, 3].map(() => { const g = kit.live(root); kit.rod(g, '#b08a5c', [0, 0, 0], [0, 1, 0], 0.018); return g })

    // ---------- the chains: short enough that nobody meets the tail in a letter ----------
    const kinds = [0, 1, 2, 3, 4, 5].map((k) => crowd(root, mould((g) => { const d = parish(kit, g, k); for (const s of [-1, 1]) { const a = limb(kit, d, '#f4efe3', s); a.rotation.z = s * 1.25 } }), 4))
    const fiddlers = teams.map((_, i) => { const d = parish(kit, root, 3 + 2 * i), bow = limb(kit, d, '#f4efe3', 1), other = limb(kit, d, '#f4efe3', -1); bow.rotation.x = -1.5; other.rotation.set(-1.5, 0, -0.3); const violin = kit.live(d, -0.09, 0.36, 0.12); kit.ball(violin, '#a8562a', 0.05, 0, 0, 0, 0.018, 0.07); kit.ball(violin, '#a8562a', 0.038, 0, 0, 0.08, 0.018, 0.05); kit.box(violin, '#3a2a22', 0.014, 0.014, 0.16, 0, 0.012, 0.16); kit.rod(bow, '#e6d6b8', [-0.05, -0.18, 0], [-0.3, -0.12, 0.05], 0.008); return { d, bow } })
    // No ears, no tail, and not asked.
    const frog = kit.live(root), POND = V(FOOT.x + 0.33, 0, FOOT.z + 0.88); { const G = '#5f9f3a'; kit.ball(frog, G, 0.1, 0, 0.07, 0, 0.062, 0.12); kit.ball(frog, '#d9e3a0', 0.08, 0, 0.055, 0.045, 0.045, 0.085); for (const s of [-1, 1]) { kit.ball(frog, G, 0.036, s * 0.05, 0.135, 0.05); kit.ball(frog, '#ffffff', 0.024, s * 0.053, 0.146, 0.072); kit.ball(frog, '#1c1b26', 0.013, s * 0.054, 0.148, 0.092); kit.ball(frog, '#4c8530', 0.05, s * 0.105, 0.045, -0.045, 0.036, 0.07); kit.ball(frog, '#4c8530', 0.028, s * 0.075, 0.014, 0.1, 0.012, 0.04) } kit.box(frog, '#33521f', 0.09, 0.008, 0.01, 0, 0.075, 0.123) }
    kinds.forEach((c) => (c.mesh.castShadow = true))

    // ---------- the flowers ----------
    const petals = ['#ffffff', '#f2c230', '#6f86dc', '#e2689a', '#d8402f'], bloom = petals.map((c) => crowd(root, mould((g) => { kit.rod(g, '#4f8f3f', [0, 0, 0], [0, 0.16, 0], 0.012); for (let i = 0; i < 6; i++) kit.ball(g, c, 0.036, Math.cos(i * 1.047) * 0.042, 0.165, Math.sin(i * 1.047) * 0.042, 0.014, 0.036); kit.ball(g, c === '#f2c230' ? '#b8632a' : '#f7c93a', 0.026, 0, 0.175, 0); kit.ball(g, '#5fa04a', 0.05, 0.04, 0.02, 0.02, 0.012, 0.02) }), 760))
    const scatter = (p: T.Vector3, at: number, team: number, i: number, wide: number, size: number) => { const a = dice(i, 1) * 6.3, r = wide * Math.sqrt(dice(i, 4)); p.x += Math.cos(a) * r; p.z += Math.sin(a) * r; p.y = floor(p.x, p.z); return { p, at, team, turn: dice(i, 8) * 6, big: size * (0.8 + 0.6 * dice(i, 9)), kind: Math.floor(dice(i, 12) * 5) } }
    const spots = teams.flatMap((m, n) => [
      ...m.strokes.flatMap((s, i) => dots([s], 0.03).map((d, k, all) => ({ d, at: m.line.starts[i] + ((k + 0.5) / all.length) * s.long }))).flatMap(({ d, at }, i) => [0, 1, 2].map((k) => scatter(name.put(d.x, d.y), at, n, i * 3 + k + n * 5000, 0.075, 0.55))),
      ...Array.from({ length: Math.floor(m.LEAD * 9) }, (_, i) => { const d = -m.LEAD + (i + 6) / 9; return scatter(m.spot(Math.min(0, d)), d, n, i + 20000 + n * 3000, 0.11, 0.6) }).filter((o) => !land.near(o.p.x, o.p.z, 0.02)),
    ])
    const counts = [0, 0, 0, 0, 0], q = new T.Quaternion(), UP = V(0, 1, 0), p = V(), z = V(), mid: [number, number, number] = [-1.2, 0.5, 6.3], ring: [number, number, number] = [FOOT.x, FOOT.y + 0.62, FOOT.z - 0.1]
    const B = 60 / 150, POLSKA = ['69:1 74:.5 73:.5 74:1', '76:.5 77:.5 76:.5 74:.5 73:1', '74:1 69:.5 70:.5 69:1', '67:.5 65:.5 64:.5 65:.5 62:1'], FROG = '67:1 67:1 67:1 67:1 69:1 69:1 67:2 71:1 71:1 71:1 71:1 72:1 72:1 71:2'
    return {
      seconds: END,
      cues: [
        ...[0.35, 1.05, 1.75].map((at, i): Cue => [at, () => { sound.glide(150 + i * 20, 230 + i * 30, { dur: 0.45, type: 'sawtooth', vol: 0.05 }); sound.note(43 + i * 2, { voice: 'wood', dur: 0.3, vol: 0.2 }) }]), [RISEN, () => { sound.note(38, { voice: 'wood', dur: 0.4, vol: 0.3 }); sound.tune('74:.5 78:.5 81:1', { bpm: 260, voice: 'brass', vol: 0.06 }); sparks.burst(FOOT.clone().setY(FOOT.y + 1.4), { n: 30, colors: ['#4f8f3f', '#ffffff', '#f2c230'], up: 0.6, gravity: 1.6, life: 1.6 }) }],
        ...beat(START + 0.2, B * 3, 8, (i) => { sound.tune(POLSKA[i % 4], { bpm: 150, voice: 'brass', vol: 0.055 }); sound.note([38, 45, 43, 38][i % 4], { voice: 'organ', dur: B * 2.8, vol: 0.05 }); sound.note([50, 57, 55, 50][i % 4], { voice: 'organ', dur: B * 2.8, vol: 0.03 }) }), ...beat(START + 0.2, B, 24, (i) => i % 3 !== 1 && sound.note(i % 3 ? 48 : 41, { voice: 'wood', dur: 0.1, vol: 0.12 })),
        ...beat(START + 1.4, 0.21, 38, (i) => sound.note([86, 90, 93, 88, 95][i % 5], { voice: 'glass', dur: 0.3, vol: 0.022 })),
        [FROGS, () => sound.tune(FROG, { bpm: 230, voice: 'brass', vol: 0.075 })], ...beat(FROGS, 0.522, 8, (i) => { sound.glide(130, 90, { dur: 0.09, type: 'sawtooth', vol: 0.05 }); sound.note(i % 2 ? 43 : 48, { voice: 'wood', dur: 0.14, vol: 0.18 }) }),
        [FROGS + 4.2, () => { perform('horse', 'paint'); sound.tune('67:.5 71:.5 74:.5 79:2', { bpm: 230, voice: 'brass', vol: 0.08 }) }], chord(sound, FROGS + 4.2, [43, 55, 59, 62, 67], { dur: 1.7 }),
      ],
      shots: [
        { at: 0, turn: -6, pitch: 23, near: 0.125, target: ring }, { at: RISEN, turn: -2, pitch: 24, near: 0.13, target: ring }, { at: RISEN + 1.9, turn: -4, pitch: 40, near: 0.24, target: [2.3, 0.4, 2.8] }, { at: 6.6, turn: -5, pitch: 42, near: 0.32, target: [0.6, 0.4, 3.6] }, { at: 9, turn: -5, pitch: 47, near: 0.34, target: [-0.6, 0.4, 5.4] }, { at: DONE, turn: -5, pitch: 49, near: 0.32, target: mid },
        { at: FROGS - 0.3, turn: -5, pitch: 49, near: 0.32, target: mid }, { at: FROGS + 0.9, turn: -4, pitch: 22, near: 0.125, target: [FOOT.x, ring[1] - 0.1, FOOT.z + 0.1] }, { at: FROGS + 3.4, turn: -8, pitch: 22, near: 0.12, target: [FOOT.x, ring[1] - 0.1, FOOT.z + 0.1] }, { at: FROGS + 4.8, turn: -5, pitch: 48, near: 0.33, target: [-0.9, 0.5, 6] }, { at: END, turn: -4, pitch: 46, near: 0.38, target: [-0.4, 0.5, 5.2] },
      ],
      light: (t) => ({ night: 0.12 * hold(t, 0, 1, END - 1, END), sky: ['#6f8fd0', '#ffc58f'], sun: '#ffb765', much: 0.75 * hold(t, 0, 1, END - 1, END) }),
      play(t) {
        u.clock.value = t
        // Heave, heave, and up it is.
        const up = (ramp(t, 0.35, 0.85) + ramp(t, 1.05, 1.55) + ramp(t, 1.75, RISEN)) / 3; pole.rotation.z = -1.42 * (1 - up) + 0.03 * Math.sin((t - RISEN) * 9) * Math.exp(-Math.max(0, t - RISEN) * 3) * (t > RISEN ? 1 : 0); pole.rotation.y = lerp(0, 0.0, up)
        const heave = Math.sin(part(t, 0.3, RISEN) * Math.PI * 6) * 0.2, circle = ramp(t, RISEN, RISEN + 1), spin = t > RISEN ? (t - RISEN) * 0.9 : 0, hops = hold(t, FROGS, FROGS + 0.2, END - 0.6, END), jump = (i: number) => { const k = ((t - FROGS + (i % 3) * 0.03) / 0.522) % 1; return hops * Math.max(0, hop(k, 0, 0.7)) }
        const tip = V(Math.sin(1.42 * (1 - up)), Math.cos(1.42 * (1 - up)), 0)
        lads.forEach(({ d, arms, a }, i) => {
          const row = V(FOOT.x + 0.36 + Math.floor(i / 2) * 0.27 * (1 - 0.4 * up), 0, FOOT.z + (i % 2 ? 0.22 : -0.22)), b = a + spin, r = RING, round = V(FOOT.x + Math.cos(b) * r, 0, FOOT.z + Math.sin(b) * r); d.position.lerpVectors(row, round, circle); d.position.y = floor(d.position.x, d.position.z) + 0.05 * Math.abs(Math.sin(t * 7 + i)) * circle * (1 - hops) + 0.17 * jump(i); d.scale.set(S * 1.06, S * 1.06 * (1 - 0.3 * hops * (1 - jump(i))), S * 1.06)
          d.rotation.y = lerp(-Math.PI / 2 + (i % 2 ? 0.5 : -0.5), -b - (hops > 0.5 ? Math.PI / 2 : 0) - 0.2, circle); arms.forEach((m, k) => { m.rotation.x = lerp(-1.9 - heave, lerp(-0.4, -2.6 + 0.5 * Math.sin(t * 24), hops), circle); m.rotation.z = (k ? 1 : -1) * lerp(0, lerp(1.2, 0.9, hops), circle) })
        })
        forks.forEach((f, i) => { const hand = lads[i * 2 + (i % 2)].d.position, on = tip.clone().multiplyScalar(0.55 + i * 0.25).add(FOOT); f.visible = t < RISEN + 0.1; p.copy(hand).setY(hand.y + 0.29); w.subVectors(on, p); f.position.copy(p); f.scale.set(1, Math.max(0.05, w.length()), 1); f.quaternion.setFromUnitVectors(UP, w.normalize()) })
        // The chains, hand in hand and half sideways, as one does.
        teams.forEach(({ far, spot, go }, n) => {
          const d = far(t), put = (i: number) => { const x = d - (i + 1) * GAP; spot(x, p); spot(x + 0.09, z).sub(p); if (t < go || x < -teams[n].LEAD + 0.1) { const a = -1.9 - n * 1.6 + (i + 1) * 0.24; p.lerp(V(FOOT.x + Math.cos(a) * 1.0, 0, FOOT.z + Math.sin(a) * 1.0), Math.min(1, Math.max(0, (-teams[n].LEAD + 0.1 - x) * 1.4))); p.y = floor(p.x, p.z) } return Math.atan2(z.x, z.z) }
          const { d: man, bow } = fiddlers[n]; let turn = put(-1); man.position.copy(p); man.position.y += 0.05 * Math.abs(Math.sin(t * 8)) + 0.17 * jump(n); man.rotation.y = t >= DONE - 0.05 ? 0.2 : turn; man.scale.setScalar(S * 1.12); bow.rotation.y = 0.5 * Math.sin(t * 15.7)
          for (let i = 0; i < N; i++) { turn = put(i); p.y += 0.04 * Math.abs(Math.sin(t * 8 - i * 0.5)) + 0.17 * jump(i); const id = n * N + i; kinds[id % 6].put(Math.floor(id / 6), p, q.setFromAxisAngle(UP, turn - 1.1 + 0.25 * Math.sin(t * 8 - i * 0.5) * (1 - hops)), z.set(S, S * (1 - 0.3 * hops * (1 - jump(i))), S)) }
        })
        for (let i = 3 * N; i < 24; i++) kinds[i % 6].put(Math.floor(i / 6), p, q, 0)
        kinds.forEach((c) => c.send())
        // Flowers come up behind the last one's feet.
        const heads = teams.map((m) => m.far(t)); counts.fill(0); for (const { p: at, at: far2, team, turn, big, kind } of spots) { const n = counts[kind]++; if (n >= 760) continue; const k = part(heads[team] - far2, 0.12, 0.9); bloom[kind].put(n, at, q.setFromAxisAngle(UP, turn), k > 0 ? 1.25 * big * pop(k) * (1 + 0.12 * Math.sin(t * 5 + at.x * 2)) : 0) }
        // He comes up from the river to see who is singing about him, hops along once, and looks at you.
        const come = part(t, FROGS + 0.3, FROGS + 2.3), leap = come > 0 && come < 1 ? Math.abs(Math.sin(come * Math.PI * 4)) : 0; frog.visible = t > FROGS + 0.2; frog.position.set(POND.x - 1.5 * (1 - come), 0, POND.z + 0.12 * (1 - come)); frog.position.y = Math.max(floor(frog.position.x, frog.position.z), Math.hypot(frog.position.x - FOOT.x, frog.position.z - FOOT.z) < 1 ? FOOT.y + 0.02 : 0) + 0.2 * leap; frog.rotation.set(-0.35 * leap, lerp(Math.PI / 2, -0.05, ramp(t, FROGS + 2.3, FROGS + 2.6)), 0); frog.scale.setScalar(1.35)
        bloom.forEach((b, k) => { for (let n = counts[k]; n < b.n; n++) b.put(n, at0, q, 0); b.send() })
      },
    }
  },
})
const at0 = V()
