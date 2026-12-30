import * as T from 'three'
import { dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { defineFinale, type Cue } from '@/engine/party'
import { V, chord, crowd, mould } from '@/engine/stagecraft'
import { doll, limb } from '../../sweden/shared'
import { ground } from '../ground'
import { hush, name, repaint } from '../stage'

export const title = 'Everybody sings'
const TOWNS: [number, number][] = [[54.9, 23.93], [55.5, 25.6], [55.735, 24.35], [55.93, 23.31], [55.7, 21.25], [54.56, 23.34], [54.4, 24.05], [55.98, 22.25], [55.25, 22.29], [55.95, 25.6], [54.02, 23.98], [56.31, 22.34]]

export default defineFinale({
  text: 'At the first Song Celebration, in Kaunas in 1924, there were 77 choirs and 3,000 singers. They have met every few years since. Now they need a stage of their own, in a park in Vilnius, and UNESCO has the tradition on its list.',
  source: 'https://en.wikipedia.org/wiki/Lithuanian_Song_and_Dance_Festival',

  // A girl on the castle hill in Vilnius sings to herself, and in one town after the other a light goes on and somebody answers. They walk out into the fields with a candle each, and from the hill you can see what they are standing as. Then everybody sings, and the forests cannot keep still either. The girl blows out her candle, and so do they, from her and all the way to the sea.
  show(stage) {
    const { kit, root, sound } = stage, land = ground(), CALL = 0.6, ANSWER = 3.4, WALK = 6, STOOD = 14, HUSH = 14.6, SING = 15.6, OUT = 24.6, DAWN = 26.4, END = 29.5
    hush(stage); const word = name(stage), v = land.spot('vilnius'), HILL = V(v.x + 0.18, v.y + 0.635, v.z - 0.42 + 0.27)
    const u = repaint(stage, 'song', { hum: { value: 0 } }, { map: `if(kind==1.)glow+=c*hum*.5*(.6+.4*sin(home.x*.35+home.y*.2+clock*3.));` }, (x, z) => (word.blocks(x, z, 0.4) ? WALK + 1 + 2 * dice(x, z) : -1))
    // ---------- she who starts ----------
    const girl = kit.live(root, HILL.x, HILL.y, HILL.z); girl.scale.setScalar(0.42); const she = doll(kit, girl, '#fbf6ea', { skirt: '#b3202c', hair: '#e0b45c' }), arms = [-1, 1].map((s) => limb(kit, she, '#fbf6ea', s as 1 | -1)); for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; kit.ball(she, ['#ffffff', '#fdb913', '#3f6fc0'][i % 3], 0.022, 0.095 * Math.cos(a), 0.5, 0.095 * Math.sin(a)) }
    const candle = kit.live(arms[0], -0.02, -0.21, 0.02); kit.disk(candle, '#fbf1d8', 0.018, 0.12, 0, 0, 0); const flame = kit.live(candle, 0, 0.16, 0); kit.ball(flame, kit.lit('#ffd98a'), 0.03, 0, 0, 0, 0.05); const shine = kit.halo(girl, '#ffc56b', 2.2, 0, 0.45, 0.15, { always: true, strength: 0.7 })
    // ---------- the towns that answer ----------
    const towns = TOWNS.map(([a, b]) => { const [x, z] = land.at(a, b); return V(x, Math.max(0.03, land.floor(x, z)), z) }), lights = towns.map((p) => { const o = kit.live(root, p.x, p.y + 0.35, p.z); kit.halo(o, '#ffb95e', 4.4, 0, 0, 0, { always: true, strength: 0.75 }); return o }), when = (i: number) => ANSWER + i * 0.27
    // ---------- the singers ----------
    const person = mould((g) => { kit.mesh(g, new T.ConeGeometry(0.21, 0.42, 7).translate(0, 0.21, 0), '#ffffff'); kit.mesh(g, new T.CylinderGeometry(0.085, 0.12, 0.24, 7).translate(0, 0.42, 0), '#fbf6ea'); kit.mesh(g, new T.IcosahedronGeometry(0.115, 1).translate(0, 0.64, 0), '#f0c9a4'); kit.mesh(g, new T.IcosahedronGeometry(0.12, 1).translate(0, 0.675, -0.03), '#a8763f') }), SKIRTS = ['#e0303c', '#d9434d', '#c92a50', '#f5efe0', '#3f6fc0', '#e0303c']
    const singers = word.strokes.flatMap((s) => { const n = Math.max(1, Math.round(s.long / 0.062)); return Array.from({ length: (n + 1) * 2 }, (_, j) => { const i = Math.floor(j / 2), k = i / n, a = s.at(k), w = s.way(k), o = (j % 2 ? 1 : -1) * 0.034; return { x: a.x, home: word.put(a.x - w.y * o + w.x * (j % 2) * 0.03, a.y + w.x * o + w.y * (j % 2) * 0.03) } }) }).map((s, i) => {
      const from = towns.reduce((a, b) => (b.distanceTo(s.home) + 7 * dice(i, Math.round(b.x * 7)) < a.distanceTo(s.home) + 7 * dice(i, Math.round(a.x * 7)) ? b : a)), long = Math.min(5.4, 2 + from.distanceTo(s.home) * 0.35), go = Math.min(STOOD - long, WALK + 2.4 * dice(i, 2)); return { ...s, i, from, long, go, side: dice(i, 5) - 0.5, out: OUT + 0.5 + HILL.distanceTo(s.home) * 0.055 }
    }), n = singers.length, choir = crowd(root, person, n), flames = crowd(root, new T.OctahedronGeometry(0.12, 1), n, new T.MeshBasicMaterial({ color: '#ffd98a', toneMapped: false })); singers.forEach(({ i }) => choir.tint(i, SKIRTS[Math.floor(dice(i, 4) * SKIRTS.length)])); choir.mesh.castShadow = true
    const q = new T.Quaternion(), e = new T.Euler(), p = V(), near = { turn: -6, pitch: 15, near: 0.05, target: [HILL.x, HILL.y + 0.2, HILL.z] as [number, number, number] }
    // One voice, two voices a step apart as in the old songs, and then all of them. Made up for this.
    const TUNE = '69:1 71:.5 72:1.5 71:.5 69:.5 67:1', bar = 1.3, SONG = [[45, 57, 64, 69, 72], [41, 53, 60, 65, 72], [48, 55, 64, 67, 76], [43, 55, 62, 67, 74], [45, 57, 64, 72, 76], [41, 57, 65, 72, 77], [36, 55, 64, 72, 79]]
    const sing: Cue[] = SONG.map((c, i) => chord(sound, SING + i * bar, c, { dur: i === 6 ? 2 : bar * 1.05, vol: 0.034 + 0.003 * i }))
    return {
      seconds: END,
      cues: [[CALL, () => sound.tune(TUNE, { bpm: 128, voice: 'glass', vol: 0.12 })], ...towns.map((_, i): Cue => [when(i), () => sound.tune(i % 3 ? `${[57, 60, 64, 67, 69, 72][i % 6]}:.5 ${[59, 62, 65, 69, 71, 74][i % 6]}:1` : '69:.5 71:.5 72:1', { bpm: 128, voice: (['bell', 'glass', 'wood'] as const)[i % 3], vol: 0.055 })]),
        ...[0, 1, 2].flatMap((i): Cue[] => [[WALK + 0.8 + i * 2.4, () => sound.tune(TUNE, { bpm: 132, voice: (['glass', 'bell', 'brass'] as const)[i], vol: 0.05 + 0.01 * i })], [WALK + 0.8 + i * 2.4, () => sound.tune('57:1 59:.5 60:1.5 59:.5 57:.5 55:1', { bpm: 132, voice: 'wood', vol: 0.05 + 0.03 * i })]]), [WALK, () => sound.hiss({ from: 160, to: 260, dur: 8, vol: 0.04 })],
        ...[0, 0.25, 0.5].map((d): Cue => [HUSH + d, () => sound.note(76, { voice: 'wood', dur: 0.04, vol: 0.12 })]), ...sing, ...['76:1 77:.5 76:.5 74:1', '72:1 74:.5 76:.5 77:1', '79:1 77:.5 76:.5 74:1', '84:3'].map((s, i): Cue => [SING + 0.05 + i * bar * 2, () => sound.tune(s, { bpm: 104, voice: i === 3 ? 'brass' : 'bell', vol: 0.075 })]),
        [OUT, () => sound.hiss({ from: 900, to: 400, dur: 0.5, vol: 0.1 })], [OUT + 0.5, () => sound.hiss({ from: 700, to: 250, dur: 1.6, vol: 0.07 })], [DAWN, () => sound.tune(TUNE, { bpm: 128, voice: 'glass', vol: 0.09 })]],
      shots: [{ ...near, near: 0.075, at: 0 }, { ...near, at: 2 }, { ...near, at: ANSWER - 0.2 }, { at: ANSWER + 1.6, turn: 2, pitch: 34, near: 0.66, target: [0, 0, -1] }, { at: WALK + 2, turn: 0, pitch: 44, near: 0.6, target: [-1.5, 0, -2] }, { at: HUSH - 1, turn: 0, pitch: 46, near: 0.65, target: [-3.1, 0, -2.4] }, { at: HUSH + 0.4, ...near, near: 0.065 }, { at: SING + 0.4, ...near, near: 0.075 }, { at: SING + 2.2, turn: 8, pitch: 30, near: 0.24, target: [5, 0.2, -3.6] }, { at: SING + 5, turn: -2, pitch: 30, near: 0.26, target: [-8, 0.2, -4.4] }, { at: SING + 7, turn: 0, pitch: 46, near: 0.65, target: [-3.1, 0, -2.4] }, { at: OUT - 0.9, turn: 0, pitch: 46, near: 0.65, target: [-3.1, 0, -2.4] }, { at: OUT, turn: 0, pitch: 44, near: 0.65, target: [-3.1, 0, -2] }, { at: END, turn: 0, pitch: 42, near: 0.66, target: [-3.1, 0, -2] }],
      light: (t) => ({ night: 0.86 * hold(t, 0, 0.8, DAWN - 0.6, END - 0.6), sky: ['#23285a', '#e58a5a'], sun: '#ffb070', much: 0.55 * hold(t, 0, 0.8, END - 1, END) }),
      play(t) {
        const close = 1 - 0.62 * hold(t, HUSH - 0.6, HUSH + 0.3, SING + 5.2, SING + 6.8), loud = hold(t, SING, SING + 0.8, OUT - 1.4, OUT - 0.3), beat = Math.sin(((t - SING) / bar) * Math.PI) * loud, bye = 1 - ramp(t, END - 0.6, END - 0.05); u.clock.value = t; u.sway.value = 0.4 * beat; u.hum.value = loud * (0.5 + 0.5 * Math.abs(beat))
        // She sings, then she conducts, with the candle.
        const lead = hold(t, HUSH - 0.2, HUSH + 0.4, OUT - 0.8, OUT - 0.2); arms.forEach((a, k) => { const s = k ? 1 : -1; a.rotation.set((k ? -0.25 : -1.15) - 0.9 * lead - 0.35 * beat, 0, s * (0.1 + 0.4 * lead + 0.4 * beat)) }); she.rotation.set(0, -0.35, 0.06 * Math.sin(t * 2.6) * (1 - lead))
        const lit = 1 - part(t, OUT, OUT + 0.12); flame.scale.setScalar(Math.max(0.01, lit * (1 + 0.15 * Math.sin(t * 13)))); shine.scale.setScalar(Math.max(0.01, 2.2 * lit))
        lights.forEach((o, i) => { const k = pop(part(t, when(i), when(i) + 0.45)) * lerp(1, 0.4, part(t, when(i) + 0.5, when(i) + 1.6)) * (1 - ramp(t, WALK + 2, WALK + 5)); o.visible = k > 0.02; o.scale.setScalar(Math.max(0.01, k)) })
        for (const { i, x, home, from, long, go, side, out } of singers) {
          const k = part(t, go, go + long), s = pop(part(t, go - 0.2, go + 0.15)) * bye, glow = s * (1 - part(t, out, out + 0.15)); p.lerpVectors(from, home, k); p.x += side * 2.4 * hop(k, 0, 1); if (k < 1) p.y = Math.max(0.03, land.floor(p.x, p.z)) + 0.05 * Math.abs(Math.sin(t * 9 + i))
          const lean = 0.16 * beat * k; p.y += 0.07 * Math.abs(beat) * k * (0.5 + 0.5 * Math.sin(x * 2 - t * 3)); choir.put(i, p, q.setFromEuler(e.set(0, 0.5 * side, lean)), s * 0.5)
          p.y += 0.43 + 0.012 * Math.sin(t * 11 + i); p.x -= lean * 0.35; p.z += 0.06; flames.put(i, p, q.identity(), glow > 0.01 ? glow * close * (0.92 + 0.14 * Math.sin(t * 13 + i * 2) + 0.35 * loud * Math.abs(beat)) : 0)
        }
        choir.send(); flames.send()
      },
    }
  },
})
