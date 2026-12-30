import * as T from 'three'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import { dots } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, beat, chord, crowd, mould, onLand } from '@/engine/stagecraft'
import { ground } from '../ground'
import { cap, castle, cathedral, figure, raft } from '../models'
import { NAME, people, quiet, stray } from '../stage'

export const title = 'The raft that did not break'
const POOL: [number, number] = [8, 11.3], WIDE = 12, DEEP = 5.8, LEVEL = 0.38, HIGH = 1.05, WX = 9.7, EDGE = 8.75, SOURCE = 5.5
const COLORS = [['#ffc62e', '#ffd968'], ['#ff8d4f', '#ffb27e'], ['#ffffff', '#eceff2'], ['#ecc48c', '#f7dcae'], ['#ee5f49', '#f58a72'], ['#a6e069', '#c8f095'], ['#ffa9bb', '#ffc7d2']]

export default defineFinale({
  text: 'Whatever is on a raft in the race down the river in Uppsala has to float. It is a rule, so that nothing is left lying on the bottom. What goes on without its raft is caught further down. While the rafts are built, there are fences, or the foam plastic would fly away.',
  source: 'https://forsranningen.utn.se/en/about-us/sustainability',

  // One home-made raft after the other goes over the weir and falls to pieces, and the pieces float into place. Only the last crew gets down with their raft in one piece. They are very proud. For about a second.
  show(stage) {
    const { kit, root, sound, sparks } = stage, land = ground(), floor = (x: number, z: number) => Math.max(0.1, land.floor(x, z)), flat = () => LEVEL + 0.02
    const DROPS = [1.7, 3.5, 4.8, 5.9, 6.9, 7.9, 10.1], PROUD = 12.7, CRASH = 14.1, DONE = 15.5, END = 18.4, RIDE = 1.5
    quiet(stage, POOL[0], POOL[1] - 1, 8)

    // ---------- the pool, and the river that comes in high ----------
    const round = (w: number, d: number, n = 40): P2[] => Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU, k = 1 + 0.02 * Math.sin(a * 5 + 1); return [POOL[0] + (Math.cos(a) * w * k) / 2, POOL[1] + (Math.sin(a) * d * k) / 2] })
    kit.area(root, '#8bb257', round(WIDE + 0.75, DEEP + 0.75), { y: -0.1, h: LEVEL + 0.09, rim: 18.6 }); kit.area(root, '#c9bda4', round(WIDE + 0.25, DEEP + 0.25), { y: -0.1, h: LEVEL + 0.105, rim: 18.6 })
    const water = kit.water('#1f6a94', '#5fa9c4'), pool = kit.live(root); kit.area(pool, water, round(WIDE, DEEP), { y: LEVEL - 0.1, h: 0.12, rim: 18.6 })
    const long = EDGE - SOURCE, mid = (EDGE + SOURCE) / 2, stone = '#b9ab92'; kit.box(root, stone, 1.5, HIGH, long, WX, -0.05, mid); kit.box(root, water, 1.1, 0.04, long + 0.02, WX, HIGH - 0.05, mid)
    for (const s of [-1, 1]) { kit.box(root, '#cabda3', 0.2, 0.16, long, WX + s * 0.65, HIGH - 0.05, mid); kit.box(root, '#a4967d', 0.24, HIGH + 0.2, 0.24, WX + s * 0.65, -0.05, EDGE - 0.08) }
    // A bridge over the far end, and under it the rafts come out.
    kit.box(root, '#a4967d', 2.1, 0.1, 0.5, WX, HIGH + 0.62, SOURCE); for (const s of [-1, 1]) { kit.box(root, '#a4967d', 0.42, HIGH + 0.66, 0.46, WX + s * 0.84, -0.05, SOURCE); kit.box(root, '#5b5f66', 2.1, 0.12, 0.02, WX, HIGH + 0.72, SOURCE + s * 0.23) } kit.box(root, '#2b2f38', 1.3, 0.6, 0.05, WX, HIGH, SOURCE - 0.2)
    const FALL = 0.62, fall = kit.box(root, water, 1.1, 0.05, 0.92, WX, 0, 0); fall.position.set(WX, (HIGH + LEVEL) / 2 - 0.03, EDGE + FALL / 2 - 0.02); fall.rotation.x = Math.atan2(HIGH - LEVEL, FALL)
    const foam = crowd(root, mould((g) => kit.ball(g, '#ffffff', 0.08)), 70)

    // ---------- the rafts, each in the colour of its letter ----------
    const crewOn = (g: T.Object3D, z: number, x: number, y: number, i: number) => { const o = kit.live(g, x, y, z); figure(kit, o, 0, 0, 0, i, { size: 0.46, turn: Math.PI / 2, arms: true }); return o }
    const own = (dress: (g: T.Group) => void, x = 0.15, wide = 1) => { const g = kit.live(root); kit.box(g, '#f2ead6', 0.46, 0.05, 0.27, 0, -0.01, 0); for (let i = 0; i < 5; i++) kit.box(g, '#c39a63', 0.06, 0.012, 0.29, -0.18 + i * 0.09, 0.038, 0); dress(g); return Object.assign(g, { crew: [-0.08, 0.08].map((z, i) => crewOn(g, z * wide, x, 0.05, i * 3 + 2)) }) }
    const fleet = [
      raft(kit, root, 'dinghy'), raft(kit, root, 'volcano'), own((g) => { const c = kit.group(g, -0.06, 0.045, 0); c.rotation.y = Math.PI / 2; cap(kit, c, 0.13) }, 0.17), raft(kit, root, 'sauna'),
      own((g) => { const c = kit.group(g, -0.06, 0.045, 0); c.scale.setScalar(0.27); c.rotation.y = Math.PI; cathedral(kit, c) }, 0.18),
      own((g) => { kit.box(g, '#6fb23c', 0.3, 0.09, 0.15, -0.06, 0.05, 0); kit.box(g, '#6fb23c', 0.14, 0.04, 0.12, 0.16, 0.05, 0); kit.box(g, '#6fb23c', 0.12, 0.035, 0.11, 0.15, 0.115, 0).rotation.z = 0.3; for (const s of [-1, 1]) { kit.ball(g, '#ffffff', 0.024, 0.07, 0.16, s * 0.045); kit.ball(g, '#23262d', 0.012, 0.085, 0.165, s * 0.05) } for (let i = 0; i < 4; i++) kit.cone(g, '#4f8a2c', 0.02, 0.04, -0.17 + i * 0.06, 0.14, 0, 5) }, -0.05),
      own((g) => { const c = kit.group(g, -0.07, 0.045, 0.01); c.scale.set(0.42, 0.62, 0.42); c.rotation.y = Math.PI / 2; castle(kit, c) }, 0.18, 0.75),
    ]
    fleet[5].crew.forEach((c, i) => c.position.set(-0.05 - i * 0.12, 0.13, 0)) // astride the crocodile, one behind the other
    const roof = kit.live(root); kit.lathe(roof, '#4d5257', [[0.15, 0], [0.145, 0.05], [0.09, 0.12], [0.04, 0.14], [0.035, 0.18], [0, 0.22]], 0, 0, 0, 16)
    const BIG = 1.75

    // ---------- the pieces ----------
    const sheet = onLand(stage, NAME, flat, { at: [7.75, 11.75], wide: 10.4 }), gap = 0.15, bits = dots(sheet.strokes, gap).map((d, i) => ({ ...d, i, home: sheet.put(d.x, d.y) })), slabs = crowd(root, mould((g) => { kit.box(g, '#ffffff', 1, 1, 1, 0, -0.5, 0) }), bits.length); slabs.mesh.castShadow = true
    bits.forEach(({ i, letter }) => slabs.tint(i, COLORS[letter][i % 3 ? 0 : 1]))
    const seats = COLORS.map((_, l) => { const s = sheet.strokes.filter((o) => o.letter === l); return [0, 1].map((k) => { const o = l === 6 ? s[1] : s[0], at = l === 6 ? 0.22 + 0.56 * k : [0.2, 0.8][k], v = o.at(at); return sheet.put(v.x, v.y).setY(LEVEL + 0.1) }) })
    const middle = COLORS.map((_, l) => { const s = bits.filter((b) => b.letter === l), v = V(); s.forEach((b) => v.add(b.home)); return v.divideScalar(s.length).setY(LEVEL) })

    // ---------- the audience: along the back, down the sides, and on the bridge ----------
    const fans: { p: T.Vector3; turn: number }[] = []
    for (let i = 0; i < 74; i++) { const a = -Math.PI * (0.03 + 0.94 * ((i + 0.5) / 74)), k = i % 2 ? 1.07 : 1.13, x = POOL[0] + (Math.cos(a) * (WIDE + 0.2) * k) / 2, z = POOL[1] + (Math.sin(a) * (DEEP + 0.4) * k) / 2; if (Math.abs(x - WX) < 1 || Math.hypot(x, z) > 18.2 || (x < 4 && k > 1.1)) continue; fans.push({ p: V(x, k > 1.1 ? Math.max(floor(x, z), 0.3) : LEVEL + 0.01, z), turn: Math.atan2(POOL[0] - x, POOL[1] - z) }) }
    for (let i = 0; i < 7; i++) fans.push({ p: V(WX - 0.85 + i * 0.28, HIGH + 0.72, SOURCE + 0.05), turn: 0 })
    const watch = people(kit, root, fans.length), p = V(), q = new T.Quaternion(), e = new T.Euler(), size = V()

    /** Where a raft is: down the river, over the edge, and then as far as it gets. */
    const course = (t: number, at: number) => { const k = part(t, at - RIDE, at), f = part(t, at, at + 0.42), z = lerp(SOURCE + 0.1, EDGE, k ** 1.25) + 0.95 * f; return { p: V(WX + 0.06 * Math.sin(t * 3), t < at ? HIGH + 0.01 : lerp(HIGH, LEVEL - 0.02, f * f), z), dip: 0.95 * hold(t, at - 0.1, at + 0.12, at + 0.36, at + 0.6) } }
    const splash = (at: number, n = 34) => sparks.burst([WX, LEVEL + 0.1, EDGE + 0.95], { n, colors: ['#ffffff', '#dff3fa', '#a6dcee'], up: 2.7, speed: 1.5, size: 0.06, gravity: 6 })
    const broken = (l: number) => (l < 6 ? DROPS[l] + 0.4 : CRASH), scene = (t: number) => (l: number) => part(t, broken(l), broken(l) + 1.5), happy = (t: number) => Math.max(...DROPS.map((d) => hold(t, d - 0.2, d, d + 0.6, d + 1)), hold(t, PROUD - 0.9, PROUD - 0.5, CRASH - 0.45, CRASH - 0.3), hold(t, DONE - 0.4, DONE, END - 0.3, END))
    const BARS = ['67:1 72:.5 74:.5 76:1 72:1', '74:.5 76:.5 77:1 74:1 71:1', '72:.5 74:.5 76:.5 77:.5 79:1 76:1', '77:.5 76:.5 74:1 79:1 71:1']
    return {
      seconds: END,
      cues: [
        ...beat(0, 1.5, 12, () => sound.hiss({ from: 520, to: 420, dur: 1.7, vol: 0.05 })), ...BARS.map((b, i): Cue => [1.9 + i * 1.72, () => sound.tune(b, { bpm: 140, voice: 'brass', vol: 0.05 })]), ...beat(1.9, 0.43, 17, (i) => sound.note([48, 55][i % 2] - (Math.floor(i / 4) % 2 ? 1 : 0), { voice: 'wood', dur: 0.15, vol: 0.12 })),
        ...DROPS.slice(0, 6).flatMap((d, i): Cue[] => [[d, () => sound.glide(700 + i * 40, 240, { dur: 0.4, vol: 0.05 })], [d + 0.4, () => { splash(i); sound.hiss({ from: 2600, to: 300, dur: 0.6, vol: 0.2 }); for (const k of [0, 1, 2]) sound.note(52 + k * 5 + i, { delay: k * 0.05, voice: 'wood', dur: 0.12, vol: 0.18 }) }], [d + 1.5, () => sound.note([60, 62, 64, 67, 69, 72][i], { voice: 'glass', dur: 0.7, vol: 0.1 })]]),
        // The last one.
        ...beat(DROPS[6] - 1.3, 0.1, 13, (i) => sound.note(45, { voice: 'wood', dur: 0.06, vol: 0.05 + i * 0.007 })), [DROPS[6] + 0.4, () => { splash(6, 20); sound.hiss({ from: 1600, to: 400, dur: 0.5, vol: 0.12 }) }], [DROPS[6] + 1, () => sound.tune('67:.5 67:.5 72:1 76:.5 79:1.6', { bpm: 215, voice: 'brass', vol: 0.09 })], ...beat(PROUD - 0.9, 0.08, 13, () => sound.hiss({ from: 2500, to: 1400, dur: 0.07, vol: 0.06 })),
        [CRASH - 0.42, () => sound.glide(190, 140, { dur: 0.35, vol: 0.08, type: 'sawtooth' })], [CRASH, () => { for (const k of [0, 1, 2, 3, 4]) sound.note(64 - k * 4, { delay: k * 0.045, voice: 'wood', dur: 0.14, vol: 0.2 }); sound.hiss({ from: 2400, to: 250, dur: 0.7, vol: 0.2 }); sparks.burst(middle[6].clone().setY(LEVEL + 0.2), { n: 46, colors: ['#ffffff', '#dff3fa', '#ffa9bb'], up: 2.6, size: 0.06, gravity: 6 }) }],
        [DONE, () => sound.tune('72:.5 74:.5 76:.5 79:.5 84:2.5', { bpm: 230, voice: 'brass', vol: 0.09 })], chord(sound, DONE + 0.5, [48, 55, 60, 64, 67], { dur: 2.2 }),
      ],
      shots: [
        { at: 0, turn: -14, pitch: 15, near: 0.13, target: [WX - 0.2, 0.95, 7.9] }, { at: 1.6, turn: -10, pitch: 13, near: 0.12, target: [WX - 0.2, 0.85, 8.8] }, { at: 2.8, turn: -10, pitch: 24, near: 0.24, target: [7.6, 0.6, 10.2] }, { at: 5, turn: -8, pitch: 34, near: 0.38, target: [7.8, 0.5, 10.4] }, { at: 8.6, turn: -7, pitch: 38, near: 0.38, target: [7.9, 0.5, 10.6] },
        { at: 9.7, turn: -6, pitch: 15, near: 0.12, target: [WX - 0.1, 0.85, 8.7] }, { at: 10.7, turn: -4, pitch: 17, near: 0.13, target: [WX + 0.3, 0.6, 9.9] }, { at: PROUD - 0.3, turn: -2, pitch: 17, near: 0.085, target: middle[6].clone().add(V(0, 0.36, 0)).toArray() }, { at: CRASH + 0.35, turn: 2, pitch: 18, near: 0.085, target: middle[6].clone().add(V(0, 0.3, 0)).toArray() },
        { at: DONE + 0.9, turn: -6, pitch: 47, near: 0.38, target: [7.75, 0.4, 11.3] }, { at: END, turn: -6, pitch: 45, near: 0.4, target: [7.75, 0.4, 11.1] },
      ],
      light: (t) => ({ night: 0, sky: ['#7fb2ea', '#e4f0f4'], sun: '#fff3d6', much: 0.85 * hold(t, 0, 0.8, END - 0.8, END) }),
      play(t) {
        const gone = scene(t), joy = happy(t); pool.position.y = -0.12 * (1 - ramp(t, 0, 0.7))
        for (let i = 0; i < foam.n; i++) { const k = (dice(i, 1) + t * (0.7 + 0.5 * dice(i, 2))) % 1, x = WX + 0.54 * stray(i, 3); if (i < 34) p.set(x, lerp(HIGH, LEVEL + 0.03, k), EDGE + FALL * k + 0.03); else p.set(x * 1, LEVEL + 0.02 + 0.07 * hop(k, 0, 1), EDGE + FALL + 0.35 * k * dice(i, 5)); foam.put(i, p, q.identity(), i < 34 ? 0.35 + 0.25 * k : 0.9 * (1 - k)) } foam.send()
        fleet.forEach((r, l) => {
          const d = DROPS[l], c = course(t, d), end = broken(l); r.visible = t > d - RIDE && t < end; r.scale.setScalar(BIG); let turn = -Math.PI / 2
          if (l === 6 && t > d + 0.42) { const k = ramp(t, d + 0.5, PROUD); c.p.lerpVectors(V(WX, LEVEL, EDGE + 0.95), middle[6], k); c.p.y = LEVEL + 0.02 * Math.sin(t * 3); turn = lerp(turn, 0.15 - Math.PI / 2, k) + 0.1 * Math.sin(t * 2) * (1 - k) }
          const creak = l === 6 ? boing(t, CRASH - 0.42, 38, 1) * 0.06 : 0
          r.position.copy(c.p); r.rotation.set(creak, turn, -c.dip + 0.05 * Math.sin(t * 5 + l) * (t < d ? 1 : 0.4), 'YXZ')
          if ('puff' in r && l !== 0) (r.puff as T.Object3D).scale.setScalar(0.8 + 0.3 * Math.sin(t * 6))
          // The crew goes up, and comes down on what is left.
          r.crew.forEach((m, k) => {
            const u = part(t, end, end + 0.95), seat = seats[l][k]; if (!m.userData.sits) m.userData.sits = m.position.clone()
            if (m.parent !== root && !m.userData.twin) { const o = kit.live(root); figure(kit, o, 0, 0, 0, l === 2 || l > 3 ? k * 3 + 2 : k * 2 + 2, { arms: true, size: 0.46 * BIG, ...([{ coat: '#8c98a8' }, { coat: '#2f8f8a' }, {}, { coat: '#f3c6ac' }][l] ?? {}) }); m.userData.twin = o }
            const o = m.userData.twin as T.Object3D; o.visible = t >= end
            if (!o.visible) return
            const wait = l === 6 ? 0.22 : 0, w = Math.max(0, (u - wait) / (1 - wait)) // the last two stay in the air for a moment, as one does
            p.copy(m.userData.sits).multiplyScalar(BIG).applyEuler(e.set(0, -Math.PI / 2, 0)).add(l === 6 ? middle[6] : V(WX, LEVEL, EDGE + 0.95)); o.position.lerpVectors(p, seat, w); o.position.y += (l === 6 ? 0.25 : 1.5) * hop(w, 0, 1) + (w >= 1 ? 0.02 * Math.sin(t * 2.5 + l) + 0.1 * Math.abs(Math.sin(t * 7 + k)) * hold(t, DONE, DONE + 0.3, END - 0.3, END) : 0)
            o.rotation.set((l === 6 ? 0 : TAU) * ramp(w, 0, 0.9) * (k ? 1 : -1), 0, 0)
          })
        })
        { const w = fleet[6].crew[1].userData.twin as T.Object3D | undefined, k = part(t, CRASH, CRASH + 1.1); roof.visible = t >= CRASH; roof.scale.setScalar(0.8); if (w) roof.position.set(lerp(middle[6].x, w.position.x, k), w.position.y + 0.35 + 1.4 * hop(k, 0, 1), lerp(middle[6].z, w.position.z, k)); roof.rotation.z = 0.12 + TAU * (1 - k) }
        for (const { i, letter, home, turn } of bits) {
          const go = part(gone(letter), 0.1 * dice(i, 1), 0.72 + 0.28 * dice(i, 2)), from = letter < 6 ? V(WX + 0.35 * stray(i, 3), LEVEL + 0.12, EDGE + 0.95 + 0.25 * stray(i, 4)) : middle[6].clone().add(V(0.3 * stray(i, 3), 0.3 * dice(i, 5), 0.4 * stray(i, 4))), s = 1 - (1 - go) ** 2.2, wild = 1 - ramp(go, 0.35, 1)
          p.lerpVectors(from, home, s); p.y += (0.5 + 0.7 * dice(i, 6)) * hop(go, 0, 0.42) + 0.014 * Math.sin(t * 2.3 + home.x * 1.7); e.set(3 * wild * stray(i, 7), turn + 5 * wild * stray(i, 8), 0.04 * Math.sin(t * 2 + i), 'YXZ'); size.set(gap * sheet.size * 0.93, 0.085, 0.27).multiplyScalar(t < broken(letter) ? 0.001 : 1); slabs.put(i, p.setY(p.y + 0.055), q.setFromEuler(e), size)
        } slabs.send()
        fans.forEach(({ p: at, turn }, i) => { p.copy(at); p.y += 0.1 * joy * Math.abs(Math.sin(t * 8 + i * 1.7)); watch.put(i, p, turn, 0.72 * Math.max(0.01, pop(part(t, 0.02 * dice(i, 1), 0.4))), joy > 0.4 && i % 4 > 0) }); watch.send()
      },
    }
  },
})
