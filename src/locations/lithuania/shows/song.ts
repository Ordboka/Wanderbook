import * as T from 'three'
import { dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { defineFinale, type Cue } from '@/engine/party'
import { V, chord, crowd, ground as sheet, mould } from '@/engine/stagecraft'
import { doll, limb } from '../../sweden/shared'
import { ground } from '../ground'

export const title = 'Everybody sings'
const TOWNS: [number, number][] = [[54.69, 25.28], [54.9, 23.93], [55.7, 21.2], [55.93, 23.31], [55.735, 24.35], [54.4, 24.05], [54.56, 23.34], [55.5, 25.6], [55.98, 22.25], [55.25, 22.29], [55.95, 25.6], [54.02, 23.98]]
const ACROSS = 58, ROWS = 14, WIDE = 33, LEAN = 0.6, GIRL = [3.4, 17.8]

export default defineFinale({
  text: 'At the first Song Celebration, in Kaunas in 1924, there were 77 choirs and 3,000 singers. They have met every few years since. Now they need a stage of their own, in a park in Vilnius, and UNESCO has the tradition on its list.',
  source: 'https://en.wikipedia.org/wiki/Lithuanian_Song_and_Dance_Festival',

  // A girl is singing to herself. Somebody answers from the next town, and then they all come. When it gets dark they light a candle each, but not all at once.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage, land = ground(), gy = Math.max(...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => land.floor(GIRL[0] + 1.6 * Math.cos(i * 0.785), GIRL[1] + 1.6 * Math.sin(i * 0.785)))) + 0.04, COME = 4.6, STOOD = 12.6, HUSH = 13.6, SING = 14.6, CANDLES = 19.4, NAME = 21, END = 30
    const girl = kit.live(root, GIRL[0], gy, GIRL[1]); girl.scale.setScalar(1.9); kit.disk(girl, '#8fbf5a', 0.8, 0.05, 0, -0.03, 0, 0.78, 28); for (let i = 0; i < 12; i++) { const a = i * 2.4, r = 0.35 + 0.035 * i; kit.rod(girl, '#5f8f42', [Math.cos(a) * r, 0, Math.sin(a) * r], [Math.cos(a) * r, 0.09, Math.sin(a) * r], 0.006); kit.ball(girl, ['#3f6fc0', '#ffffff', '#e0482c'][i % 3], 0.024, Math.cos(a) * r, 0.1, Math.sin(a) * r) }
    const she = doll(kit, girl, '#fbf6ea', { skirt: '#b3202c', hair: '#e0b45c' }), arms = [-1, 1].map((s) => limb(kit, she, '#fbf6ea', s as 1 | -1)); for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; kit.ball(she, ['#ffffff', '#fdb913', '#3f6fc0'][i % 3], 0.022, 0.095 * Math.cos(a), 0.5, 0.095 * Math.sin(a)) }
    // ---------- the stand, with the name on it that nobody can see yet ----------
    const name = sheet(stage, 'LIETUVA', { at: [0, 4.0, 0.6], wide: WIDE * 0.86, lean: LEAN }), L = WIDE / name.size, H = 1.5, stand = kit.live(root), pt = V(), up = V(0, Math.cos((LEAN * Math.PI) / 2), -Math.sin((LEAN * Math.PI) / 2))
    for (let j = 0; j < ROWS; j++) { const y = -H / 2 + ((j + 0.5) / ROWS) * H; name.put(0, y, 0, pt); kit.box(stand, j % 2 ? '#c7a676' : '#b89464', WIDE + 0.8, pt.y + 0.02, ((H * name.size) / ROWS) * -up.z + 0.02, 0, 0, pt.z) }
    name.put(0, -H / 2, 0, pt); for (const [y, c] of [[0.55, '#fdb913'], [0.35, '#0b7a4c'], [0.15, '#c1272d']] as const) kit.box(stand, c, WIDE + 0.84, 0.2, 0.05, 0, pt.y - y, pt.z + 0.05)
    // The shell over the choir, as on the great stage in Vingis Park.
    const shell = kit.live(root); name.put(0, H / 2, 0, pt); const back = pt.clone(); for (let i = 0; i < 18; i++) { const a = -1 + (2 * i) / 17; kit.rod(shell, '#efe9da', [a * WIDE * 0.51, 0, back.z - 0.7], [a * WIDE * 0.53, back.y + 1.2 + 2.2 * (1 - a * a), back.z + 0.2], 0.09) } for (let i = 0; i < 24; i++) { const f = (k: number) => { const a = -1 + k / 12; return [a * WIDE * 0.53, back.y + 1.2 + 2.2 * (1 - a * a), back.z + 0.2] as [number, number, number] }; kit.rod(shell, '#fbf6ea', f(i), f(i + 1), 0.16) }
    // ---------- the choir ----------
    const person = mould((g) => { kit.mesh(g, new T.ConeGeometry(0.21, 0.42, 7).translate(0, 0.21, 0), '#ffffff'); kit.mesh(g, new T.CylinderGeometry(0.085, 0.12, 0.24, 7).translate(0, 0.42, 0), '#fbf6ea'); kit.mesh(g, new T.IcosahedronGeometry(0.115, 1).translate(0, 0.64, 0), '#f0c9a4'); kit.mesh(g, new T.IcosahedronGeometry(0.12, 1).translate(0, 0.675, -0.03), '#a8763f') })
    const n = ACROSS * ROWS, choir = crowd(root, person, n), flames = crowd(root, new T.OctahedronGeometry(0.2), n, new T.MeshBasicMaterial({ color: '#ffd98a', toneMapped: false })), SKIRTS = ['#e2888d', '#7fb894', '#8fa9d6', '#d9b36a', '#c79ac0', '#f0e6d2'], towns = TOWNS.map(([a, b]) => { const [x, z] = land.at(a, b); return V(x, land.floor(x, z), z) })
    const line = name.strokes.flatMap((s) => Array.from({ length: Math.ceil(s.long / 0.03) + 1 }, (_, k, ) => s.at(Math.min(1, (k * 0.03) / s.long)))), singers = Array.from({ length: n }, (_, i) => {
      const c = i % ACROSS, r = Math.floor(i / ACROSS), x = ((c + 0.5 + (r % 2) * 0.25 - 0.12) / ACROSS - 0.5) * L, y = -H / 2 + ((r + 0.5) / ROWS) * H, lit = line.some((q) => Math.hypot(q.x - x, q.y - y) < 0.074), home = name.put(x, y, 0); home.y += 0.03
      const from = towns.reduce((a, b) => (Math.abs(b.x - home.x) + 6 * dice(i, Math.round(b.x * 7)) < Math.abs(a.x - home.x) + 6 * dice(i, Math.round(a.x * 7)) ? b : a)); return { i, x, lit, home, from, go: COME + (from.distanceTo(V(...(GIRL as [number, number]), 0)) % 3) * 0.3 + dice(i, 2) * 3.6, candle: CANDLES + 0.4 * dice(i, 3) + (x / L + 0.5) * 2.4 }
    })
    singers.forEach(({ i }) => choir.tint(i, SKIRTS[Math.floor(dice(i, 4) * SKIRTS.length)])); choir.mesh.castShadow = true
    const q = new T.Quaternion(), e = new T.Euler(), p = V()
    // One voice, two voices a step apart as in the old songs, and then all of them. Made up for this.
    const CALL = '69:1 71:.5 72:1.5 71:.5 69:.5 67:1', bar = 2.4, SONG = [[45, 57, 64, 69, 72], [41, 53, 60, 65, 72], [48, 55, 64, 67, 76], [43, 55, 62, 67, 74], [45, 57, 64, 72, 76], [41, 57, 65, 72, 77], [36, 55, 64, 72, 79]]
    const sing: Cue[] = SONG.map((c, i) => chord(sound, SING + i * bar * 0.72, c, { dur: i === 6 ? 4.2 : bar * 0.8, vol: 0.034 + 0.003 * i }))
    return {
      seconds: END,
      cues: [[0.5, () => sound.tune(CALL, { bpm: 128, voice: 'glass', vol: 0.12 })], [3, () => sound.tune(CALL, { bpm: 128, voice: 'bell', vol: 0.05 })], [3.1, () => sound.tune('71:1 72:.5 74:1.5 72:.5 71:.5 69:1', { bpm: 128, voice: 'bell', vol: 0.035 })], ...[0, 1, 2].flatMap((i): Cue[] => [[COME + 0.6 + i * 2.4, () => sound.tune(CALL, { bpm: 132, voice: (['glass', 'bell', 'brass'] as const)[i], vol: 0.05 + 0.01 * i })], [COME + 0.6 + i * 2.4, () => sound.tune('57:1 59:.5 60:1.5 59:.5 57:.5 55:1', { bpm: 132, voice: 'wood', vol: 0.05 + 0.03 * i })]]),
        [COME, () => sound.hiss({ from: 160, to: 260, dur: 7.6, vol: 0.05 })], ...[0, 0.3, 0.6].map((d): Cue => [HUSH - 0.4 + d * 0.8, () => sound.note(76, { voice: 'wood', dur: 0.04, vol: 0.12 })]), ...sing, ...['76:1 77:.5 76:.5 74:1 72:1', '72:1 74:.5 76:.5 77:1 76:1', '79:1 77:.5 76:.5 74:1 76:1', '84:4'].map((s, i): Cue => [SING + 0.1 + i * bar * 1.44, () => sound.tune(s, { bpm: 104, voice: i === 3 ? 'brass' : 'bell', vol: 0.075 })]), [NAME + 2.2, () => { perform(); sparks.burst(V(0, 7, -1), { n: 60, colors: ['#fdb913', '#2fae6f', '#e0403a'], up: 5, speed: 8, size: 0.13 }) }]],
      shots: [{ at: 0, turn: 10, pitch: 18, near: 0.09, target: [GIRL[0], gy + 0.7, GIRL[1]] }, { at: 3.2, turn: 0, pitch: 20, near: 0.12, target: [GIRL[0], gy + 0.8, GIRL[1]] }, { at: COME + 3, turn: -6, pitch: 40, near: 0.75, target: [0, 2, 2] }, { at: STOOD, turn: 4, pitch: 30, near: 0.62, target: [0, 3.4, 1] }, { at: SING + 3, turn: 14, pitch: 22, near: 0.34, target: [-4, 4, 1.4] }, { at: CANDLES, turn: 0, pitch: 34, near: 0.7, target: [0, 3.6, 0.4] }, { at: NAME + 1, turn: 0, pitch: 38, near: 0.74, target: [0, 3.4, 0.2] }, { at: END, turn: 0, pitch: 36, near: 0.8, target: [0, 3.4, 0.2] }],
      light: (t) => { const dusk = ramp(t, STOOD, CANDLES + 1) * (1 - ramp(t, END - 1.3, END)); return { night: 0.93 * dusk, sky: ['#23285a', '#e58a5a'], sun: '#ffb070', much: 0.8 * Math.sin(Math.PI * Math.min(1, dusk * 0.8)) } },
      play(t) {
        const bye = 1 - ramp(t, END - 0.7, END - 0.05), beat = Math.sin(((t - SING) / (bar * 0.72)) * Math.PI * 2) * hold(t, SING, SING + 0.5, END - 2, END - 1), built = ramp(t, COME - 0.4, COME + 1.4) * bye; stand.visible = shell.visible = built > 0.01; stand.scale.y = Math.max(0.01, built); shell.scale.y = Math.max(0.01, ramp(t, COME + 1, COME + 3) * bye)
        // She sings, then she conducts.
        const lead = ramp(t, HUSH - 0.7, HUSH); arms.forEach((a, k) => { const s = k ? 1 : -1; a.rotation.set(-0.25 - 1.5 * lead - 0.35 * beat, 0, s * (0.15 + 0.5 * lead + 0.4 * beat)) }); she.rotation.set(0, Math.PI * ramp(t, COME, COME + 1), 0.06 * Math.sin(t * 2.6) * (1 - lead)); girl.scale.setScalar(1.9 * Math.max(0.01, bye))
        for (const { i, x, lit, home, from, go, candle } of singers) {
          const k = part(t, go, go + 3.4), s = pop(part(t, go - 0.2, go + 0.15)), glow = lit ? pop(part(t, candle, candle + 0.4)) * bye : 0; p.lerpVectors(from, home, ramp(k, 0, 1)); if (k > 0 && k < 1) p.y += 0.16 * Math.abs(Math.sin(t * 9 + i)) + 1.6 * hop(k, 0, 1)
          const sway = 0.13 * beat * Math.min(1, k); p.y += 0.09 * hop(t, NAME + 2.2 + (x / 6 + 0.5) * 0.5, NAME + 2.7 + (x / 6 + 0.5) * 0.5) * (lit ? 2 : 1); choir.put(i, p, q.setFromEuler(e.set(0, k < 1 ? Math.sin(i) * (1 - k) : 0, sway)), s * bye * (lit ? lerp(1.02, 1.12, glow) : 1))
          p.y += 0.98 + 0.03 * Math.sin(t * 11 + i); p.x -= sway * 0.9; p.z += 0.12; flames.put(i, p, q.identity(), glow > 0.01 ? glow * (1.35 + 0.18 * Math.sin(t * 13 + i * 2)) : 0)
        }
        choir.send(); flames.send()
      },
    }
  },
})
