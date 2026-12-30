import * as T from 'three'
import { TAU, boing, dice, hold, hop, lerp, part, ramp } from '@/engine/ease'
import { dots, spell } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, away, beat, chord, crowd, follow, mould } from '@/engine/stagecraft'
import { ground } from '../ground'
import { cap, castle, cathedral, figure, raft } from '../models'
import { NAME, people, quiet, stray } from '../stage'

export const title = 'The raft that did not break'
const COLORS = [['#ffc62e', '#ffd968'], ['#ff8d4f', '#ffb27e'], ['#ffffff', '#eceff2'], ['#ecc48c', '#f7dcae'], ['#ee5f49', '#f58a72'], ['#a6e069', '#c8f095'], ['#ffa9bb', '#ffc7d2']]
/** The name lies on Mälaren and follows its shore: how far out, the middle in degrees from the south, and how long it is. */
const OUT = 17.55, TURN = -17.5, WIDE = 8, WET = 0.13
/** From the bridge in the south of the town down the Fyris, through Ekoln, past Skokloster and, with a little jump, over the railway. */
const WAY = [[-0.46, 8.2], [-0.52, 8.45], [-0.8, 8.95], [-1.15, 9.35], [-1.7, 9.6], [-2.3, 9.75], [-2.65, 10.15], [-2.8, 10.8], [-3, 11.4], [-2.88, 12.1], [-2.8, 12.7], [-2.55, 13.4], [-2.4, 13.9], [-2.4, 14.32], [-2.5, 14.8], [-3, 15.3], [-3.6, 16.2]]

export default defineFinale({
  text: 'Whatever is on a raft in the race down the river in Uppsala has to float. It is a rule, so that nothing is left lying on the bottom. What goes on without its raft is caught further down. While the rafts are built, there are fences, or the foam plastic would fly away.',
  source: 'https://forsranningen.utn.se/en/about-us/sustainability',

  // One home-made raft after the other goes over the weir in the middle of town and falls to pieces, and the pieces float down the Fyris and out into Mälaren, where they are letters. The last crew has built a castle, and it holds. They sail past the real castle at Skokloster, very proud. Then a duck sits down on it.
  show(stage) {
    const { kit, root, sound, sparks } = stage, land = ground(), town = land.spot('rafts')
    const DROPS = [1.5, 2.4, 3.2, 4, 4.7, 5.4, 9.4], TRIP = 4.4, HOME = 14.1, DUCK = 14.7, CRASH = 15.5, DONE = 16.5, END = 19.3
    quiet(stage, (x, z) => z > 12.4 || Math.hypot(x + 1, z - 7) < 2.2)
    for (const o of stage.target('rafts').children) if (o.userData.live) away(root, o)

    // ---------- the real river through town, and on from there ----------
    const bed = new T.CatmullRomCurve3([V(0.19, 0, -1.36), V(0.12, 0, -0.85), V(0.1, 0, -0.3), V(0.26, 0, 0.2), V(0.44, 0, 0.7), V(0.56, 0, 1.26)]), WEIR = 0.47, high = (u: number) => 0.035 + 0.15 * (1 - ramp(u, WEIR - 0.035, WEIR + 0.035)) * ramp(u, 0, 0.12)
    const bank = (u: number, off = 0, up = 0) => { const p = bed.getPointAt(u), d = bed.getTangentAt(u); return V(town.x + p.x - d.z * off, town.y + high(u) + up, town.z + p.z + d.x * off) }
    const course = new T.CatmullRomCurve3([...[0.02, 0.15, 0.3, 0.4, 0.44, 0.47, 0.5, 0.56, 0.7, 0.85, 0.97].map((u) => bank(u)), ...WAY.slice(1).map(([x, z], i) => V(x, i < 2 ? 0.2 : i === 2 ? 0.16 : z === 14.32 ? 0.29 : WET, z))], false, 'centripetal'); course.arcLengthDivisions = 600; course.updateArcLengths()
    const N = 600, trail = course.getSpacedPoints(N), on = (k: number, out = V()) => { const v = Math.min(N - 0.001, Math.max(0, k * N)), i = Math.floor(v); return out.lerpVectors(trail[i], trail[i + 1], v - i) }, FALL = trail.reduce((b, p, i) => (p.distanceTo(bank(WEIR)) < trail[b].distanceTo(bank(WEIR)) ? i : b), 0) / N
    // So much is coming down that the river is fuller than usual, all the way to the lake.
    const flood = trail.filter((p) => p.z > 8.05 && p.z < 9.5).map((p) => p.clone().setY(Math.max(p.y, land.floor(p.x, p.z), land.floor(p.x + 0.16, p.z), land.floor(p.x - 0.16, p.z)) + 0.02)), side = (i: number, o: number) => { const a = flood[Math.max(0, i - 1)], b = flood[Math.min(flood.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z); return [flood[i].x - ((b.z - a.z) / l) * o, flood[i].y, flood[i].z + ((b.x - a.x) / l) * o] }, wide = (i: number) => 0.2 + (0.1 * i) / flood.length
    { const pos = flood.slice(1).flatMap((_, i) => { const [a, b, c, d] = [side(i, -wide(i)), side(i, wide(i)), side(i + 1, -wide(i + 1)), side(i + 1, wide(i + 1))]; return [...a, ...b, ...c, ...b, ...d, ...c] }), g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); kit.mesh(root, g, kit.water('#2f7fae', '#8fd0de')) }

    // ---------- the rafts, each in the colour of its letter ----------
    const own = (dress: (g: T.Group) => void, x = 0.15, wide = 1) => { const g = kit.live(root); kit.box(g, '#f2ead6', 0.46, 0.05, 0.27, 0, -0.01, 0); for (let i = 0; i < 5; i++) kit.box(g, '#c39a63', 0.06, 0.012, 0.29, -0.18 + i * 0.09, 0.038, 0); dress(g); return Object.assign(g, { crew: [-0.08, 0.08].map((z, i) => { const o = kit.live(g, x, 0.05, z * wide); figure(kit, o, 0, 0, 0, i * 3 + 2, { size: 0.46, turn: Math.PI / 2, arms: true }); return o }) }) }
    const fleet = [
      raft(kit, root, 'dinghy'), raft(kit, root, 'volcano'), own((g) => { const c = kit.group(g, -0.06, 0.045, 0); c.rotation.y = Math.PI / 2; cap(kit, c, 0.13) }, 0.17), raft(kit, root, 'sauna'),
      own((g) => { const c = kit.group(g, -0.06, 0.045, 0); c.scale.setScalar(0.27); c.rotation.y = Math.PI; cathedral(kit, c) }, 0.18),
      own((g) => { kit.box(g, '#6fb23c', 0.3, 0.09, 0.15, -0.06, 0.05, 0); kit.box(g, '#6fb23c', 0.14, 0.04, 0.12, 0.16, 0.05, 0); kit.box(g, '#6fb23c', 0.12, 0.035, 0.11, 0.15, 0.115, 0).rotation.z = 0.3; for (const s of [-1, 1]) { kit.ball(g, '#ffffff', 0.024, 0.07, 0.16, s * 0.045); kit.ball(g, '#23262d', 0.012, 0.085, 0.165, s * 0.05) } for (let i = 0; i < 4; i++) kit.cone(g, '#4f8a2c', 0.02, 0.04, -0.17 + i * 0.06, 0.14, 0, 5) }, -0.05),
      own((g) => { const c = kit.group(g, -0.07, 0.045, 0.01); c.scale.set(0.42, 0.62, 0.42); c.rotation.y = Math.PI / 2; castle(kit, c) }, 0.18, 0.75),
    ]
    fleet[5].crew.forEach((c, i) => c.position.set(-0.05 - i * 0.12, 0.13, 0)) // astride the crocodile, one behind the other
    const swim = fleet.map((_, l) => [0, 1].map((k) => { const o = kit.live(root); figure(kit, o, 0, 0, 0, l === 2 || l > 3 ? k * 3 + 2 : k * 2 + 2, { arms: true, size: 0.46, ...([{ coat: '#8c98a8' }, { coat: '#2f8f8a' }, {}, { coat: '#f3c6ac' }][l] ?? {}) }); return o }))
    const duck = kit.live(root), wings = [-1, 1].map((s) => { const w = kit.live(duck, 0, 0.06, s * 0.045); kit.ball(w, '#7a624c', 0.06, -0.01, 0, s * 0.03, 0.012, 0.05); return w }); kit.ball(duck, '#a48c70', 0.085, 0, 0.045, 0, 0.05, 0.055); kit.ball(duck, '#5d3f2e', 0.05, 0.05, 0.05, 0, 0.045, 0.045); kit.ball(duck, '#2f7a4a', 0.04, 0.085, 0.12, 0); kit.disk(duck, '#ffffff', 0.027, 0.01, 0.07, 0.083, 0, 0.027, 10); kit.box(duck, '#efb52e', 0.045, 0.012, 0.03, 0.13, 0.108, 0); for (const s of [-1, 1]) kit.ball(duck, '#16141c', 0.007, 0.112, 0.132, s * 0.026); kit.cone(duck, '#f4efe3', 0.025, 0.05, -0.09, 0.05, 0, 5).rotation.z = 1

    // ---------- the pieces, and where they end up ----------
    const name = spell(NAME, stage), S = WIDE / name.wide, put = (x: number, y: number, out = V()) => { const a = (TURN * Math.PI) / 180 + (x * S) / OUT, r = OUT - y * S; return out.set(Math.sin(a) * r, WET, Math.cos(a) * r) }
    const GAP = 0.12, bits = dots(name.strokes, GAP).map((d, i) => ({ ...d, i, home: put(d.x, d.y), face: d.turn + (TURN * Math.PI) / 180 + (d.x * S) / OUT })), slabs = crowd(root, mould((g) => { kit.box(g, '#ffffff', 1, 1, 1, 0, -0.5, 0) }), bits.length); slabs.mesh.castShadow = true
    bits.forEach(({ i, letter }) => slabs.tint(i, COLORS[letter][i % 3 ? 0 : 1]))
    const middle = COLORS.map((_, l) => { const s = bits.filter((b) => b.letter === l), v = V(); s.forEach((b) => v.add(b.home)); return v.divideScalar(s.length).setY(WET) }), seats = COLORS.map((_, l) => { const s = name.strokes.filter((o) => o.letter === l); return [0, 1].map((k) => { const o = l === 6 ? s[1] : s[0], v = o.at(l === 6 ? 0.22 + 0.56 * k : [0.2, 0.8][k]); return put(v.x, v.y).setY(WET + 0.06) }) }), LAST = middle[6]

    // ---------- the audience: on both banks and on the bridges ----------
    const fans = [...Array.from({ length: 46 }, (_, i) => { const u = 0.13 + 0.72 * ((i >> 2) / 11), s = i % 2 ? 1 : -1, p = bank(u, s * (i % 4 > 1 ? 0.34 : 0.43), 0.035), c = bank(u); return { p, turn: Math.atan2(c.x - p.x, c.z - p.z) } }), ...Array.from({ length: 14 }, (_, i) => { const u = i < 7 ? 0.945 : 0.05, p = bank(u, ((i % 7) - 3) * 0.13, 0.41); return { p, turn: i < 7 ? Math.PI : 0 } })], watch = people(kit, root, fans.length)

    const p = V(), v = V(), w = V(), q = new T.Quaternion(), e = new T.Euler(), size = V()
    // The castle takes its time, and slows down where people can see it.
    const sail = (t: number) => { const d = DROPS[6]; return t < d ? FALL * part(t, d - 1.5, d) ** 1.2 : lerp(FALL, 1, 0.35 * ramp(t, d, HOME) + 0.65 * part(t, d, HOME)) }, raftAt = (l: number, t: number) => (l < 6 ? FALL * part(t, DROPS[l] - 1.3, DROPS[l]) ** 1.2 + 0.05 * part(t, DROPS[l], DROPS[l] + 0.3) : sail(t))
    const float = (t: number) => { const k = sail(t), m = ramp(k, 0.9, 1); return on(k, V()).lerp(LAST, m) }
    const broken = (l: number) => (l < 6 ? DROPS[l] + 0.25 : CRASH), splash = (at: T.Vector3, n: number, wild = 1.4) => sparks.burst(at.clone().setY(at.y + 0.06), { n, colors: ['#ffffff', '#dff3fa', '#a6dcee'], up: wild, speed: 0.8, size: 0.035, gravity: 5 }), foot = on(FALL + 0.05)
    const BARS = ['67:1 72:.5 74:.5 76:1 72:1', '74:.5 76:.5 77:1 74:1 71:1', '72:.5 74:.5 76:.5 77:.5 79:1 76:1', '77:.5 76:.5 74:1 79:1 71:1']
    const crash = (n: number) => { for (const k of [0, 1, 2, 3]) sound.note(n - k * 4, { delay: k * 0.045, voice: 'wood', dur: 0.14, vol: 0.17 }); sound.hiss({ from: 2500, to: 280, dur: 0.6, vol: 0.17 }) }
    return {
      seconds: END,
      cues: [
        ...beat(0, 1.5, 12, () => sound.hiss({ from: 520, to: 420, dur: 1.7, vol: 0.05 })), ...BARS.map((b, i): Cue => [1.5 + i * 1.72, () => sound.tune(b, { bpm: 140, voice: 'brass', vol: 0.05 })]), ...beat(1.5, 0.43, 17, (i) => sound.note([48, 55][i % 2] - (Math.floor(i / 4) % 2 ? 1 : 0), { voice: 'wood', dur: 0.15, vol: 0.12 })),
        ...DROPS.slice(0, 6).flatMap((d, i): Cue[] => [[d + 0.22, () => { splash(foot, 24); crash(64 + i) }], [d + TRIP + 0.6, () => sound.note([60, 62, 64, 67, 69, 72][i], { voice: 'glass', dur: 0.7, vol: 0.11 })]]),
        // The last one.
        ...beat(DROPS[6] - 0.9, 0.1, 9, (i) => sound.note(45, { voice: 'wood', dur: 0.06, vol: 0.05 + i * 0.01 })), [DROPS[6] + 0.25, () => { splash(foot, 14); sound.hiss({ from: 1600, to: 400, dur: 0.5, vol: 0.12 }) }], [DROPS[6] + 0.7, () => sound.tune('67:.5 67:.5 72:1 72:.5 74:.5 76:1 74:.5 76:.5 79:1.5 77:.5 76:1 74:1 72:2', { bpm: 190, voice: 'brass', vol: 0.08 })], ...beat(DROPS[6] + 0.5, 0.08, 14, () => sound.hiss({ from: 2500, to: 1400, dur: 0.07, vol: 0.05 })),
        ...beat(DUCK - 0.75, 0.13, 5, () => sound.hiss({ from: 900, to: 1500, dur: 0.07, vol: 0.05 })), [DUCK + 0.05, () => { for (const d of [0, 0.17]) sound.glide(330, 250, { dur: 0.11, delay: d, vol: 0.07, type: 'sawtooth' }) }], [CRASH - 0.4, () => sound.glide(190, 130, { dur: 0.36, vol: 0.08, type: 'sawtooth' })], [CRASH, () => { splash(LAST, 40, 2); crash(64) }],
        [DONE, () => sound.tune('72:.5 74:.5 76:.5 79:.5 84:2.5', { bpm: 230, voice: 'brass', vol: 0.09 })], chord(sound, DONE + 0.5, [48, 55, 60, 64, 67], { dur: 2.2 }), [DONE + 1.7, () => { for (const d of [0, 0.17, 0.34]) sound.glide(330, 250, { dur: 0.11, delay: d, vol: 0.07, type: 'sawtooth' }) }],
      ],
      shots: [
        { at: 0, turn: -8, pitch: 34, near: 0.1, target: [foot.x - 0.1, 0.45, foot.z] }, { at: 2.7, turn: -10, pitch: 35, near: 0.105, target: [foot.x - 0.1, 0.4, foot.z + 0.2] }, { at: 4.4, turn: -14, pitch: 37, near: 0.2, target: [-1.4, 0.2, 8.9] }, { at: 7, turn: -20, pitch: 41, near: 0.34, target: [-3.8, 0, 13.4] }, { at: 8.7, turn: -20, pitch: 41, near: 0.34, target: [-4.1, 0, 14] },
        ...follow(float, DROPS[6] - 0.1, HOME - 0.5, (t) => ({ turn: lerp(lerp(-10, -50, ramp(t, DROPS[6] + 0.3, 11.2)), -26, ramp(t, 12, HOME)), pitch: 32, near: lerp(0.12, 0.145, part(t, DROPS[6], 12)), off: [0, 0.15, -0.5] })), { at: HOME + 0.3, turn: -24, pitch: 27, near: 0.1, target: [LAST.x - 0.05, 0.35, LAST.z - 0.35] }, { at: CRASH + 0.4, turn: -24, pitch: 27, near: 0.1, target: [LAST.x - 0.05, 0.3, LAST.z - 0.35] },
        { at: DONE + 0.7, turn: -20, pitch: 41, near: 0.34, target: [-4.1, 0, 14] }, { at: END, turn: -19, pitch: 40, near: 0.36, target: [-4, 0, 13.8] },
      ],
      light: (t) => ({ night: 0, sky: ['#7fb2ea', '#e4f0f4'], sun: '#fff3d6', much: 0.85 * hold(t, 0, 0.8, END - 0.8, END) }),
      play(t) {
        fleet.forEach((r, l) => {
          const k = raftAt(l, t), end = broken(l), sea = l === 6 ? ramp(k, 0.9, 1) : 0; r.visible = k > 0.005 && t < end; r.scale.setScalar(lerp(0.95, 1.25, l === 6 ? ramp(k, 0.4, 0.6) : 0)); if (l === 6) p.copy(float(t)); else on(k, p)
          const a = on(k - 0.008, v), b = on(k + 0.008, w).sub(a), turn = Math.atan2(-b.z, b.x), creak = l === 6 ? boing(t, CRASH - 0.45, 38, 1) * 0.09 + 0.1 * ramp(t, DUCK, DUCK + 0.2) : 0
          r.position.copy(p).setY(p.y + 0.01 + 0.01 * Math.sin(t * 5 + l)); r.rotation.set(creak, lerp(turn, -Math.PI / 2 + (TURN * Math.PI) / 180 + 0.9, sea), Math.atan2(b.y, Math.hypot(b.x, b.z)) + 0.05 * Math.sin(t * 5 + l), 'YXZ'); if ('puff' in r && r.puff) (r.puff as T.Object3D).scale.setScalar(0.8 + 0.3 * Math.sin(t * 6))
          r.crew.forEach((m, i) => { m.rotation.z = 0.12 * Math.sin(t * 9 + i * 2) })
          swim[l].forEach((o, i) => {
            // They ride on what is left of it.
            const wait = l === 6 ? 0.25 : 0, u = l === 6 ? part(t, end + wait, end + 1) : part(t, end + 0.1 * i, end + TRIP + 0.2 * i); o.visible = t >= end; if (!o.visible) return
            if (l === 6) { o.position.copy(LAST).setY(WET + 0.16).lerp(seats[l][i], u); o.position.x += (i ? 0.1 : -0.1) * (1 - u) + 0; o.position.y += 0.35 * hop(u, 0, 1); o.scale.setScalar(1.25) } else { on(lerp(FALL + 0.05, 0.97, u), o.position).lerp(seats[l][i], ramp(u, 0.72, 1)); o.position.y += 0.45 * hop(t, end, end + 0.6) + 0.01 * Math.sin(t * 4 + i); o.scale.setScalar(lerp(0.95, 1.25, u)) }
            o.position.y += 0.08 * Math.abs(Math.sin(t * 7 + i + l)) * hold(t, DONE, DONE + 0.3, END, END + 1); o.rotation.set(l < 6 ? TAU * part(t, end, end + 0.55) * (i ? 1 : -1) : 0, -0.3 + 0.3 * Math.sin(t + l), 0)
          })
        })
        for (const { i, letter, home, face } of bits) {
          const end = broken(letter), late = 0.9 * dice(i, 1), go = letter < 6 ? part(t, end + late * 0.5, end + TRIP + late) : part(t, end + 0.1 * dice(i, 1), end + 0.7 + 0.3 * dice(i, 2)), wild = 1 - ramp(go, 0.6, 1)
          if (letter < 6) { on(lerp(FALL + 0.04, 0.96, go), p); const wide = 0.09 + 0.12 * ramp(go, 0.25, 0.6); p.x += wide * stray(i, 3); p.z += wide * stray(i, 4); p.lerp(home, ramp(go, 0.7, 1)); p.y += (0.3 + 0.35 * dice(i, 6)) * hop(t, end, end + 0.5 + 0.2 * dice(i, 5)) } else { p.copy(LAST).add(v.set(0.2 * stray(i, 3), 0.25 * dice(i, 5), 0.2 * stray(i, 4))).lerp(home, 1 - (1 - go) ** 2.2); p.y += (0.4 + 0.5 * dice(i, 6)) * hop(go, 0, 0.5) }
          p.y = Math.max(p.y, WET) + 0.04 + 0.01 * Math.sin(t * 2.3 + home.x * 1.7); e.set((t < end + 0.7 || letter === 6 ? 3 : 0.1) * wild * stray(i, 7), face + 5 * wild * stray(i, 8), 0.04 * Math.sin(t * 2 + i), 'YXZ'); const s = lerp(0.62, 1, ramp(go, 0.3, 0.9)); size.set(GAP * S * 0.94, 0.06, 0.2).multiplyScalar(t < end ? 0.001 : s * Math.min(1, 0.4 + (t - end) * 3)); slabs.put(i, p, q.setFromEuler(e), size)
        } slabs.send()
        // Something has to be the last straw.
        const land2 = part(t, DUCK - 0.9, DUCK), off = part(t, CRASH, CRASH + 0.5), back = part(t, CRASH + 0.7, CRASH + 1.5), top = v.copy(LAST).add(w.set(0, 0.43, 0)), rest = seats[6][0].clone().lerp(seats[6][1], 0.5); duck.visible = t > DUCK - 0.9; duck.position.copy(top).add(w.set(-1.6 * (1 - land2), 1.3 * (1 - land2) ** 1.5, -0.7 * (1 - land2))); if (t > CRASH) { duck.position.copy(top).setY(top.y + 0.45 * ramp(off, 0, 1)).lerp(rest, ramp(back, 0, 1)) }
        const flaps = t < DUCK || (t > CRASH && back < 1); duck.rotation.set(0, lerp(-0.4, -0.9, back), flaps ? 0.25 : 0.05 * Math.sin(t * 5)); duck.scale.setScalar(1.35); wings.forEach((o, s) => (o.rotation.x = flaps ? (s ? -1 : 1) * (0.5 + 0.8 * Math.sin(t * 34)) : (s ? 1 : -1) * 0.9))
        const joy = Math.max(...DROPS.map((d) => hold(t, d - 0.3, d, d + 0.5, d + 0.9)), hold(t, DROPS[6], DROPS[6] + 0.2, 11.5, 12)); fans.forEach(({ p: at, turn }, i) => { p.copy(at); p.y += 0.05 * joy * Math.abs(Math.sin(t * 8 + i * 1.7)); watch.put(i, p, turn, 0.4, joy > 0.4 && i % 4 > 0) }); watch.send()
      },
    }
  },
})
