import * as T from 'three'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { SUNRISE, defineFinale, type Cue } from '@/engine/party'
import { V, beat, chord, crowd, mould, pen } from '@/engine/stagecraft'
import { spell } from '@/engine/letters'
import { rowboat } from '../../shared'
import { DOTTED, NAME, along, floor, folk, from, plot, quiet } from '../stage'

export const title = 'One water lily too many'
const YAW = -76, WIDE = 6.9, LONG = 4.45, DEEP = 1.62

export default defineFinale({
  text: 'In 1856 a man who knew his plants found red water lilies in Fagertärn, a small lake in the forest of Tiveden. Word got round, and people came and helped themselves without mercy. In 1905 the governor in Örebro put a stop to it. Nobody may pick a single one.',
  source: 'https://www.lansstyrelsen.se/orebro/besoksmal/naturreservat/fagertarn.html',

  // Night on a forest lake. A constable rows his round with a lantern, and somebody with a big bag slips into the water. Then the sun comes up, and one lily after the other opens until the name is there. The constable counts them. There is one too many.
  show(stage) {
    const { kit, sound, sparks } = stage
    const DIVE = 2.5, DAWN = 5.2, OPEN = 6.0, FULL = 11.0, ODD = 12.0, LOOK = 13.4, TAP = 14.4, RISE = 15.1, END = 19.2
    quiet(stage, -14, -6, 0, 15)
    const Y = 0.44, lake = plot(stage, -10.25, Y, 8.15, YAW), name = spell(NAME, stage, DOTTED), S = WIDE / name.wide, MZ = -0.13, put = (x: number, y: number, z = 0, out = V()) => out.set(x * S, 0.02 + z * S, MZ - y * S)

    // ---------- the lake, in a bed of its own: moss and stones all the way round ----------
    const A = 96, edge = (a: number, k: number) => { const r = k * (1 + 0.035 * Math.sin(a * 5 + 1) + 0.025 * Math.sin(a * 9)), c = Math.cos(a), s = Math.sin(a), sq = (v: number) => Math.sign(v) * Math.abs(v) ** 0.72; return [sq(c) * LONG * r, sq(s) * DEEP * r] as const }
    kit.area(lake, kit.water('#17405a', '#3f7f96'), Array.from({ length: A }, (_, i) => { const [x, z] = edge((i / A) * TAU, 1); return [x, z] as [number, number] }), { y: -0.05, h: 0.05, soft: false })
    { const pos: number[] = [], col: number[] = [], c = new T.Color(), w = V(), ring = (i: number, n: number): [number, number, number] => { const [k, y] = [[0.985, 0.0], [1.02, 0.05], [1.07, 0.03], [1.15, -9]][n], [x, z] = edge((i / A) * TAU, k); w.set(...lake.aim(x, 0, z)); return [x, y < -1 ? floor(w.x, w.z) - Y - 0.03 : y, z] }
      for (let i = 0; i < A; i++) for (let n = 0; n < 3; n++) { const [a, b, d, e] = [ring(i, n), ring(i + 1, n), ring(i, n + 1), ring(i + 1, n + 1)]; c.set(['#4d6b3a', '#5f7f45', '#7d9258'][n]).multiplyScalar(0.9 + 0.2 * dice(i, n)); for (const v of [a, b, d, b, e, d]) { pos.push(...v); col.push(c.r, c.g, c.b) } }
      const m = kit.mesh(lake, kit.colored(pos, col), '#ffffff'); (m.material as T.MeshStandardMaterial).side = T.DoubleSide }
    for (let i = 0; i < 46; i++) { const a = dice(i, 1) * TAU, front = Math.sin(a) > 0.5, [x, z] = edge(a, 1.05 + 0.05 * dice(i, 2)); if (i % 3 === 0) kit.ball(lake, ['#8d9290', '#777f7a', '#9aa09a'][i % 3], 0.09 + 0.09 * dice(i, 3), x, 0.0, z, 0.07 + 0.05 * dice(i, 4)); else if (!front) for (let k = 0; k < 4; k++) { const u = x + 0.12 * (dice(i, k + 5) - 0.5), v = z + 0.1 * (dice(i, k + 9) - 0.5), h = 0.28 + 0.16 * dice(i, k + 13); kit.rod(lake, '#6f8f4a', [u, -0.02, v], [u + 0.03, h, v], 0.01); if (k % 2) kit.disk(lake, '#6b4630', 0.02, 0.09, u + 0.03, h - 0.04, v, 0.02, 7) } }
    for (let i = 0; i < 26; i++) { const x = lerp(-4.7, 4.7, i / 25), z = -DEEP * 1.2 - 0.16 - 0.4 * dice(i, 3), w = lake.aim(x, 0, z); kit.spruce(lake, x, z, 0.62 + 0.4 * dice(i, 4), floor(w[0], w[2]) - Y - 0.02, { color: ['#234c3c', '#2b5b45', '#1f4536'][i % 3] }) }

    // ---------- the lilies ----------
    const PINK = ['#e2265c', '#f2547f', '#c4164a'], petals = (g: T.Group, from: number, to: number, n: number, r: number, h: number, c: string) => { for (let i = 0; i < n; i++) { const a = ((i + (from ? 0.5 : 0)) / n) * TAU, p = kit.ball(g, c, 0.03, 0, 0, 0, 0.012, r * 0.62); p.position.set(Math.sin(a) * r * 0.55, h, Math.cos(a) * r * 0.55); p.rotation.set(-to, a, 0, 'YXZ') } }
    const bloom = mould((g) => { petals(g, 0, 0.32, 9, 0.17, 0.035, '#ffffff'); petals(g, 1, 0.75, 8, 0.125, 0.062, '#f4f4f4'); petals(g, 0, 1.15, 6, 0.075, 0.085, '#ececec') }), heart = mould((g) => { kit.ball(g, '#ffd034', 0.036, 0, 0.085, 0, 0.026) }), bud = mould((g) => { kit.ball(g, '#4f7a3c', 0.042, 0, 0.05, 0, 0.066); kit.cone(g, '#ffffff', 0.03, 0.06, 0, 0.075, 0, 7) }), pad = mould((g) => { const m = kit.mesh(g, new T.CircleGeometry(0.15, 18, 0.25, TAU - 0.5).rotateX(-Math.PI / 2), '#ffffff', 0, 0.008, 0); m.name = 'pad' })
    const line = pen(name.strokes, 0.02), spots = along(name.strokes, line.starts, 0.116).map((d, i) => ({ p: put(d.x, d.y), at: d.at, i, open: OPEN + (d.at / line.long) * (FULL - OPEN - 0.4) })), n = spots.length
    const matte = () => new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, side: T.DoubleSide }), blooms = crowd(lake, bloom, n + 1, matte()), hearts = crowd(lake, heart, n + 1, matte()), buds = crowd(lake, bud, n + 1, matte()), pads = crowd(lake, pad, n + 60, matte()); blooms.mesh.castShadow = true
    for (let i = 0; i <= n; i++) { blooms.tint(i, PINK[i % 3]); buds.tint(i, '#ffffff') } for (let i = 0; i < n + 60; i++) pads.tint(i, ['#3f7f4a', '#4f8f4c', '#5f9a52', '#357045'][i % 4])
    const loose = Array.from({ length: 60 }, (_, i) => { const a = dice(i, 31) * TAU, [x, z] = edge(a, 0.86 + 0.09 * dice(i, 32)); return V(x, 0.0, z) })
    /** In front of the last O, where there should not be one. */
    const EXTRA = V(name.wide * S * 0.5 - 0.36, 0, 1.2)

    // ---------- the constable ----------
    const boat = rowboat(kit, lake, '#3f5a4a', 1.15), law = folk(kit, boat, '#26345c', { trousers: '#26345c', hair: '#c98a3c' }, 0.92); law.position.set(-0.08, 0.07, 0); law.rotation.y = Math.PI / 2; kit.disk(law, '#26345c', 0.1, 0.07, 0, 0.47, -0.005, 0.115, 16); kit.disk(law, '#17171d', 0.105, 0.018, 0, 0.468, 0.02); kit.ball(law, '#f2c230', 0.018, 0, 0.51, 0.1); for (const y of [0.2, 0.25, 0.3]) kit.ball(law, '#f2c230', 0.011, 0, y, 0.095 - (y - 0.2) * 0.2); for (const s of [-1, 1]) kit.ball(law, '#c98a3c', 0.03, s * 0.026, 0.4, 0.088, 0.013, 0.014)
    const lamp = kit.live(boat, 0.47, 0.12, 0); kit.rod(lamp, '#3a3a44', [0, -0.06, 0], [0, 0.3, 0], 0.011); kit.disk(lamp, '#3a3a44', 0.04, 0.012, 0, 0.3, 0); kit.disk(lamp, kit.lit('#ffdf8a'), 0.03, 0.075, 0, 0.312, 0); kit.cone(lamp, '#3a3a44', 0.045, 0.04, 0, 0.387, 0); const glow = kit.halo(lamp, '#ffc25a', 1.7, 0, 0.35, 0, { always: true, strength: 0.7 });
    const oars = [-1, 1].map((s) => { const o = kit.live(boat, 0.02, 0.17, s * 0.17); kit.rod(o, '#c9a26a', [0, 0, -s * 0.12], [0, -0.05, s * 0.3], 0.012); kit.box(o, '#c9a26a', 0.055, 0.012, 0.13, 0, -0.055, s * 0.33); return o })

    // ---------- and the other one ----------
    const thief = folk(kit, lake, '#2f2b38', { trousers: '#2f2b38', hair: '#4a3526' }, 0.95); for (let i = 0; i < 4; i++) kit.disk(thief, '#efe9dc', 0.108 - i * 0.007, 0.022, 0, 0.165 + i * 0.045, 0, 0.105 - i * 0.007, 14); kit.ball(thief, '#1f1d26', 0.098, 0, 0.475, -0.01, 0.07); kit.box(thief, '#1f1d26', 0.15, 0.032, 0.02, 0, 0.437, 0.078); for (const s of [-1, 1]) { kit.ball(thief, '#ffffff', 0.017, s * 0.034, 0.437, 0.088); kit.ball(thief, '#1d1a22', 0.009, s * 0.034, 0.437, 0.103) }
    const sack = kit.live(lake); kit.ball(sack, '#b59a6a', 0.17, 0, 0.13, 0, 0.14, 0.15); kit.cone(sack, '#b59a6a', 0.06, 0.12, 0, 0.23, 0); const wet = kit.live(lake), rings = [0, 1, 2].map(() => { const m = new T.MeshBasicMaterial({ color: '#d5eef5', transparent: true, opacity: 0.6, depthWrite: false }), g = new T.Mesh(new T.RingGeometry(0.9, 1, 40).rotateX(-Math.PI / 2), m); g.userData.keep = true; wet.add(g); return { g, m } })
    const shore = V(EXTRA.x + 0.28, 0.05, DEEP * 1.06), moon = kit.live(lake, -2.6, 5.4, -7.5); kit.ball(moon, kit.lit('#fff6d8'), 0.42); kit.halo(moon, '#fff0c0', 2.6, 0, 0, 0, { always: true, strength: 0.5 })

    const p = V(), q = new T.Quaternion(), e = new T.Euler(), a = V(), w = V()
    /** His round: along the near shore first, away behind the letters, and back when the sun is up. */
    const round = new T.CatmullRomCurve3([V(3.3, 0, 1.0), V(1.6, 0, 1.03), V(-1.6, 0, 1.03), V(-3.55, 0, 0.9), V(-3.85, 0, 0)]), back = new T.CatmullRomCurve3([V(-3.85, 0, 0), V(-3.6, 0, 0.9), V(-1.5, 0, 1.03), V(0.9, 0, 1.03), V(EXTRA.x - 0.98, 0, 1.08)])
    return {
      seconds: END,
      cues: [
        ...beat(0.2, 0.75, 4, () => { sound.glide(170, 130, { dur: 0.16, type: 'triangle', vol: 0.05 }); sound.hiss({ from: 700, to: 350, dur: 0.4, vol: 0.07, delay: 0.15 }) }), [0.5, () => { sound.glide(520, 480, { dur: 0.3, vol: 0.05 }); sound.glide(480, 440, { dur: 0.7, vol: 0.05, delay: 0.42 }) }],
        ...[1.55, 1.8, 2.05, 2.3].map((c, i): Cue => [c, () => sound.note([50, 53, 50, 54][i], { voice: 'wood', dur: 0.08, vol: 0.12 })]), [DIVE + 0.3, () => { sound.hiss({ from: 1100, to: 300, dur: 0.4, vol: 0.14 }); sparks.burst(V(...lake.aim(EXTRA.x, 0.05, EXTRA.z)), { n: 16, colors: ['#bfe4ef', '#ffffff'], up: 1.1, speed: 0.6 }) }], ...[3.2, 3.5, 3.7].map((c, i): Cue => [c, () => sound.glide(260 + 60 * i, 420 + 90 * i, { dur: 0.07, vol: 0.06 })]),
        // The sun, and then a note for every few flowers.
        [DAWN, () => { for (const [i, k] of [50, 57, 62, 66].entries()) sound.note(k, { voice: 'organ', dur: 2.4, vol: 0.05, delay: i * 0.22 }) }], ...beat(OPEN, 0.16, 29, (i) => sound.note([62, 66, 69, 74, 78, 74, 69, 66, 64, 67, 71, 76, 79, 76, 71, 67][i % 16] + (i > 23 ? 5 : 0), { voice: 'glass', dur: 0.7, vol: 0.075 })), ...beat(OPEN + 0.4, 1.28, 4, (i) => { for (const k of [[50, 57], [52, 59], [50, 57], [45, 57]][i]) sound.note(k, { voice: 'organ', dur: 1.2, vol: 0.05 }) }), chord(sound, FULL - 0.1, [50, 57, 62, 66, 69, 74], { dur: 1.1 }),
        ...beat(FULL + 0.2, 0.6, 3, () => sound.hiss({ from: 700, to: 350, dur: 0.35, vol: 0.07 })), ...[0, 0.22, 0.44].map((c, i): Cue => [ODD + 0.75 + c, () => sound.note(74 + i, { voice: 'wood', dur: 0.06, vol: 0.1 })]), [LOOK, () => sound.tune('62:.5 61:.5 62:.5 66:1', { bpm: 260, voice: 'wood', vol: 0.12 })], ...[TAP, TAP + 0.18].map((c): Cue => [c, () => sound.note(57, { voice: 'wood', dur: 0.08, vol: 0.22 })]),
        [RISE, () => { sound.hiss({ from: 500, to: 1500, dur: 0.45, vol: 0.15 }); sparks.burst(V(...lake.aim(EXTRA.x, 0.1, EXTRA.z)), { n: 24, colors: ['#bfe4ef', '#ffffff'], up: 1.6, speed: 0.7 }) }], // What he has been keeping in his mouth.
        ...beat(RISE + 0.85, 0.07, 6, () => { const [x, y, z] = lake.aim(EXTRA.x, 0.27, EXTRA.z + 0.13); sparks.burst([x, y, z], { n: 5, colors: ['#bfe4ef', '#ffffff'], up: 1.1, speed: 0.25, size: 0.035, spread: 0.02 }); sound.hiss({ from: 2400, to: 1800, dur: 0.08, vol: 0.05 }) }), [RISE + 1.6, () => sound.tune('69:.5 74:.5 78:.5 81:2', { bpm: 230, voice: 'glass', vol: 0.09 })], chord(sound, RISE + 2, [38, 50, 57, 62, 66], { dur: 1.7 }),
      ],
      shots: [
        { at: 0, turn: from(YAW + 6), pitch: 17, near: 0.078, target: lake.aim(EXTRA.x - 0.55, 0.42, 1.1) }, { at: DIVE - 0.2, turn: from(YAW + 2), pitch: 18, near: 0.078, target: lake.aim(EXTRA.x - 0.35, 0.36, 1.15) }, { at: DIVE + 1, turn: from(YAW), pitch: 22, near: 0.085, target: lake.aim(EXTRA.x - 0.4, 0.3, 1.0) },
        { at: OPEN + 0.4, turn: from(YAW - 3), pitch: 34, near: 0.18, target: lake.aim(-1.6, 0.2, 0.1) }, { at: 8.6, turn: from(YAW), pitch: 50, near: 0.25, target: lake.aim(0, 0.1, 0.1) }, { at: FULL + 0.3, turn: from(YAW), pitch: 50, near: 0.25, target: lake.aim(0, 0.1, 0.1) },
        { at: ODD + 0.5, turn: from(YAW + 3), pitch: 24, near: 0.085, target: lake.aim(EXTRA.x - 0.4, 0.3, 1.0) }, { at: RISE + 1.5, turn: from(YAW - 2), pitch: 21, near: 0.082, target: lake.aim(EXTRA.x - 0.4, 0.36, 1.0) }, { at: END - 1.1, turn: from(YAW), pitch: 48, near: 0.25, target: lake.aim(0, 0.1, 0.15) }, { at: END, turn: from(YAW), pitch: 48, near: 0.25, target: lake.aim(0, 0.1, 0.15) },
      ],
      light: (t) => { const k = ramp(t, DAWN - 0.4, DAWN + 2.4); return t < DAWN + 0.9 ? { night: 0.55 * ramp(t, 0, 0.4) * (1 - k), sky: ['#23406e', '#6f93b0'], sun: '#c2d6f4', much: hold(t, 0, 0.4, DAWN - 0.4, DAWN + 0.9) } : { night: 0.55 * (1 - k), ...SUNRISE, much: 0.65 * hold(t, DAWN + 0.9, DAWN + 2.4, END - 1, END) } },
      play(t) {
        // ---------- buds all night, and then ----------
        const bob = (i: number, x: number) => 0.008 * Math.sin(t * 1.9 + i * 1.7 + x)
        for (const s of spots) { const k = part(t, s.open, s.open + 0.75), y = 0.012 + bob(s.i, s.p.x); pads.put(s.i, p.set(s.p.x + 0.03 * Math.sin(s.i * 4), y - 0.008, s.p.z + 0.03 * Math.cos(s.i * 7)), q.setFromEuler(e.set(0, s.i * 2.1, 0)), 0.3 + 0.65 * ramp(k, 0, 0.5)); q.setFromEuler(e.set(0, s.i * 1.3, 0)); p.set(s.p.x, y, s.p.z); buds.put(s.i, p, q, k < 0.35 ? 0.5 + 0.35 * part(t, s.open - 0.8, s.open) : 0); const o = pop(k), size = 0.98 + 0.12 * dice(s.i, 4); blooms.put(s.i, p, q, w.set(o * size, (1.9 - 0.9 * k) * Math.min(1, k * 3) * size, o * size)); hearts.put(s.i, p, q, k > 0.3 ? o : 0) }
        loose.forEach((o, i) => pads.put(n + i, p.set(o.x, 0.006 + bob(i, o.x), o.z), q.setFromEuler(e.set(0, i * 2, 0)), 0.7 + 0.5 * dice(i, 8)))
        // The odd one: a bud on top of a cap.
        const up = ramp(t, RISE, RISE + 0.35), under = ramp(t, DIVE + 0.25, DIVE + 0.55), snort = 0.02 * Math.sin(t * 5) * hold(t, DIVE + 1, DIVE + 1.4, RISE - 0.2, RISE), knock = 0.05 * (hop(t, TAP - 0.02, TAP + 0.16) + hop(t, TAP + 0.17, TAP + 0.36)), ok = part(t, FULL - 0.2, FULL + 0.5), crown = 0.03 + snort - knock
        // ---------- over the edge with a sack ----------
        const j = part(t, DIVE, DIVE + 0.4), creep = part(t, 0.9, DIVE - 0.15)
        if (t < DIVE) { p.set(shore.x + 0.5 * (1 - creep), shore.y + 0.05 * Math.abs(Math.sin(t * 12)) * (creep > 0 && creep < 1 ? 1 : 0), shore.z); thief.rotation.set(0.14, t < DIVE - 0.45 ? -Math.PI / 2 + 0.55 * Math.sin(t * 4) * (creep < 1 ? 1 : 0) + 0.9 : -2.3, 0) } else if (t < RISE - 0.05) { p.set(lerp(shore.x, EXTRA.x, j), lerp(shore.y, -0.62, j * j) + 0.3 * hop(j, 0, 1), lerp(shore.z, EXTRA.z, j)); thief.rotation.set(0.9 * j * (1 - under), -2.3 * (1 - under), 0) } else { p.set(EXTRA.x + 0.55 * ramp(t, RISE + 1.8, END - 0.7), lerp(-0.55, -0.17, up) + 0.02 * Math.sin(t * 3), EXTRA.z); thief.rotation.set(0, lerp(0.1, -0.75, ramp(t, RISE + 0.5, RISE + 0.75)) + 0.6 * ramp(t, RISE + 1.4, RISE + 1.7), 0) }
        thief.position.copy(p); thief.visible = t < DIVE + 0.6 || t > RISE - 0.05; thief.arms.forEach((o, i) => o.rotation.set(t < DIVE ? -0.9 - 0.4 * Math.sin(t * 12 + i * 3) : t < RISE ? -2.6 : -2.75 * hold(t, RISE + 0.6, RISE + 0.8, END, END + 1), 0, (i ? 1 : -1) * 0.25));
        const top = up > 0 ? p.y + 0.52 * 0.95 : crown, tx = up > 0 ? p.x : EXTRA.x; p.set(tx, top, EXTRA.z); q.setFromEuler(e.set(0.1 * knock * 20 * 0.2, 0.4, 0.12 * boing(t, RISE + 0.35, 16, 4) + 0.05 * Math.sin(t * 5))); buds.put(n, p, q, t > DIVE + 0.55 && ok < 0.4 ? 1.15 : 0); w.setScalar(1.35 * pop(ok)); blooms.put(n, p, q, w); hearts.put(n, p, q, ok > 0.3 ? 1.35 : 0); blooms.send(); hearts.send(); buds.send(); pads.send()
        sack.visible = true; sack.position.set(shore.x + (t < DIVE ? 0.5 * (1 - creep) + 0.24 : 0.24), shore.y - 0.02, shore.z + 0.02); sack.rotation.z = 0.1 * Math.sin(t * 12) * (creep > 0 && creep < 1 ? 1 : 0)
        const fuss = (at: number, i: number) => part(t, at + i * 0.22, at + i * 0.22 + 0.9); rings.forEach(({ g, m }, i) => { const k = t < TAP - 0.3 ? fuss(DIVE + 0.35, i) : t < RISE ? fuss(TAP, i) : fuss(RISE, i); g.scale.setScalar(0.08 + 0.5 * k); m.opacity = 0.55 * (1 - k); g.visible = k > 0 && k < 1 }); wet.position.set(EXTRA.x, 0.012, EXTRA.z)

        // ---------- the law on its round ----------
        const k1 = ramp(part(t, -0.4, 5.4), 0, 1), k2 = ramp(part(t, OPEN + 1.6, ODD + 0.6), 0, 1), way = t < OPEN + 1 ? round : back, k = t < OPEN + 1 ? k1 : k2; way.getPoint(k, a); way.getTangent(Math.min(0.999, Math.max(0.001, k)), w); boat.position.set(a.x, 0.02 + 0.01 * Math.sin(t * 2), a.z); boat.rotation.set(0.02 * Math.sin(t * 1.7), Math.atan2(-w.z, w.x), 0)
        const pull = (t < 5.2 && t > 0) || (t > OPEN + 1.6 && t < ODD + 0.5), beatAt = Math.sin(t * 8.4), row = pull ? 1 : 0; oars.forEach((o, i) => { o.rotation.y = (i ? 1 : -1) * 0.5 * beatAt * row; o.rotation.x = (i ? 1 : -1) * 0.12 * Math.cos(t * 8.4) * row })
        const bend = hold(t, LOOK - 0.2, LOOK + 0.2, RISE - 0.1, RISE + 0.1), count = hold(t, ODD + 0.6, ODD + 0.75, LOOK - 0.2, LOOK), proud = hold(t, RISE + 0.7, RISE + 0.95, END, END + 1), tap = hop(t, TAP - 0.12, TAP + 0.08) + hop(t, TAP + 0.08, TAP + 0.26); law.rotation.set(0.5 * bend + 0.05 * beatAt * row, Math.PI / 2 - 0.25 * count, 0, 'YXZ'); law.position.set(-0.08 + 0.2 * bend, 0.07 + 0.05 * hop(t, RISE, RISE + 0.3), 0)
        law.arms.forEach((o, i) => o.rotation.set(row ? -1.1 + 0.35 * beatAt : -0.25 - (i ? 1.15 * count + 0.25 * count * Math.sin((t - ODD) * 14) : 0) - (i ? 1.15 * bend + 0.35 * tap : 0) - (i ? 1.3 * proud : 0), 0, (i ? 1 : -1) * 0.1))
        const dark = 1 - ramp(t, DAWN + 0.6, DAWN + 2); glow.material.opacity = 0.7 * dark; glow.visible = dark > 0.02; moon.position.y = 5.4 - 3.5 * ramp(t, DAWN - 1, DAWN + 2); moon.visible = dark > 0.02
      },
    }
  },
})
