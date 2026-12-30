import * as T from 'three'
import { TAU, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { defineFinale, type Cue } from '@/engine/party'
import { V, band, beat, chord, crowd, mould, onLand, pen } from '@/engine/stagecraft'
import { doll, limb } from '../../shared'
import { NAME, hand, hush, step, yard } from '../stage'
import { SNOW } from '../ground'

export const title = 'One more dance'
// Hårgalåten, the way it is written down at https://sv.wikipedia.org/wiki/Hårgadansen: the first part, twice through.
const FIRST = '76:1 76:.75 77:.25 76:.75 74:.25 74:.75 72:.25 72:1 69:.75 72:.25 72:.75 71:.25 71:.75 64:.25 68:.75 71:.25', TUNE = `${FIRST} 69:.75 68:.25 69:.75 71:.25 72:.75 74:.25 ${FIRST} 69:1 69:2`, BPM = 158, BAR = 180 / BPM

export default defineFinale({
  text: 'In the village of Hårga, the story goes, a stranger played the fiddle so well that nobody could stop dancing. One girl had seen his hoof, but nobody listened. On the hill, some say, you can still see the ring they danced into the ground. The tune is still played.',
  source: 'https://sv.wikipedia.org/wiki/Hårgadansen',

  // Everybody has to dance as long as he plays, and nine couples wear the name through the snow. In the end he is the one who is tired. They are not.
  show(stage) {
    const { kit, root, sound, sparks } = stage, TOP = 1, AT: [number, number] = [-7.3, 8.7], WIDE = 10.9; hush(stage)
    yard(stage, { at: [-6.5, 8.9], wide: 15.8, deep: 8, top: TOP, color: '#c9d9f2' })
    const PLAY = 1.3, DANCE = 1.7, STOP = PLAY + BAR * 8, UP = STOP + 1.1, FALL = UP + 1.35, AGAIN = FALL + 1.15, END = AGAIN + BAR * 4 + 0.35
    const sheet = onLand(stage, NAME, () => TOP, { at: AT, wide: WIDE }), put = (x: number, y: number, z = 0, out = V()) => sheet.put(x, y, z, out)
    const TREE = V(AT[0] + WIDE / 2 + 1.15, TOP, AT[1] - 0.25), SEAT = 0.86

    // ---------- the ground, as far as it has been danced on ----------
    const pairs = [...NAME].map((_, i) => { const strokes = sheet.strokes.filter((s) => s.letter === i), way = pen(strokes, 0.3), trod = new T.MeshStandardMaterial({ color: '#8296b8', roughness: 1 }), earth = new T.MeshStandardMaterial({ color: '#33231c', roughness: 1 }), xs = strokes.flatMap((s) => [0, 0.25, 0.5, 0.75, 1].map((k) => s.at(k).x)); return { way, i, mid: (Math.min(...xs) + Math.max(...xs)) / 2, edge: band(root, strokes, way.starts, trod, { half: 0.125, z: 0.006, put }), deep: band(root, strokes, way.starts, earth, { half: 0.082, z: 0.012, put }), from: DANCE + 0.12 * i, to: STOP - 0.55 + 0.05 * i } })
    const LOOKS = [['#b8433a', '#f3efe6', '#2f4a7a'], ['#2f5f8f', '#e6b53c', '#8f2f2a'], ['#4c7d62', '#f3efe6', '#7a2f4a']], him = LOOKS.map(([c]) => crowd(root, mould((g) => { const d = doll(kit, g, c, { hat: '#2b2a35', trousers: '#d9b35a' }); for (const s of [-1, 1]) kit.rod(d, c, [s * 0.09, 0.32, 0], [s * 0.075, 0.27, 0.17], 0.028) }), 3)), her = LOOKS.map(([, c, k]) => crowd(root, mould((g) => { const d = doll(kit, g, c, { skirt: k, hair: '#c99a4a' }); kit.lathe(d, k, [[0.03, 0.2], [0.13, 0.12], [0.2, 0.03]], 0, 0.0, 0, 12); kit.box(d, '#f4efe3', 0.09, 0.13, 0.01, 0, 0.06, 0.15); for (const s of [-1, 1]) kit.rod(d, c, [s * 0.09, 0.32, 0], [s * 0.075, 0.29, 0.17], 0.028) }), 3)); for (const c of [...him, ...her]) c.mesh.castShadow = true

    // ---------- the pine, and who sits in it ----------
    const pine = kit.live(root, TREE.x, TREE.y, TREE.z); kit.tube(pine, '#8a5238', [[0, -0.1, 0], [0.03, 0.7, 0], [-0.02, 1.4, 0], [0.05, 2.2, 0]], 0.075); kit.tube(pine, '#7a4732', [[0, SEAT - 0.12, 0], [-0.24, SEAT - 0.04, 0.12], [-0.62, SEAT - 0.02, 0.2]], 0.04); kit.tube(pine, '#7a4732', [[0, 1.45, 0], [0.3, 1.6, 0.08], [0.5, 1.8, 0.1]], 0.03)
    const crown = kit.live(pine); for (const [x, y, z, r] of [[0.05, 2.35, 0, 0.42], [-0.3, 2.1, 0.05, 0.3], [0.42, 2.0, 0.08, 0.34], [0.12, 2.0, -0.28, 0.3], [0.55, 1.85, 0.05, 0.22]] as const) { kit.ball(crown, '#1f4a44', r, x, y, z, r * 0.52); kit.ball(crown, SNOW, r * 0.86, x, y + r * 0.2, z, r * 0.4) }
    const nick = kit.live(root), COAT = '#9a2634', body = doll(kit, nick, COAT, { trousers: '#1d1a24', hair: '#17131a', skin: '#e0a080' }), left = limb(kit, nick, COAT, -1, 0.16), right = limb(kit, nick, COAT, 1, 0.17); void body
    kit.disk(nick, '#1a1518', 0.045, 0.06, 0.045, -0.02, 0.01, 0.035, 10); kit.disk(nick, '#4a332a', 0.05, 0.1, 0.045, 0.04, 0, 0.045, 10); for (const s of [-1, 1]) { kit.ball(nick, kit.lit('#ff7a2a'), 0.018, s * 0.034, 0.437, 0.082); kit.cone(nick, '#e9dcc0', 0.022, 0.1, s * 0.055, 0.5, 0.01, 7).rotation.z = -s * 0.35 } kit.cone(nick, '#17131a', 0.03, 0.07, 0, 0.385, 0.085, 6).rotation.x = Math.PI - 0.3
    kit.tube(nick, '#3a1a20', [[0, 0.17, -0.08], [0.05, 0.05, -0.2], [0.16, 0.1, -0.24], [0.2, 0.2, -0.2]], 0.014); kit.cone(nick, '#3a1a20', 0.035, 0.07, 0.2, 0.19, -0.2, 6)
    const hat = kit.live(root); kit.disk(hat, '#17131a', 0.105, 0.17, 0, 0, 0, 0.09); kit.disk(hat, '#17131a', 0.19, 0.02); kit.disk(hat, '#b8372c', 0.108, 0.035, 0, 0.02, 0)
    const fiddle = kit.live(nick, -0.07, 0.33, 0.1); kit.ball(fiddle, '#b8682e', 0.075, 0, 0, 0, 0.026, 0.05); kit.ball(fiddle, '#b8682e', 0.06, -0.075, 0, 0.035, 0.024, 0.042); kit.rod(fiddle, '#3a2218', [-0.05, 0.015, 0.025], [-0.24, 0.02, 0.12], 0.012)
    const bow = kit.live(right, 0.02, -0.19, 0); kit.rod(bow, '#e9dcc0', [0.05, 0, 0], [-0.3, 0.05, 0.03], 0.008)
    const granny = hand(kit, root, 5, '#7d5a93'); kit.lathe(granny, '#33415e', [[0, 0], [0.17, 0], [0.11, 0.17], [0, 0.2]], 0, 0.01, 0, 12); granny.scale.setScalar(0.9)
    for (let i = 0; i < 11; i++) { const s = i < 6 ? -1 : 1, x = AT[0] - WIDE / 2 - 0.3 + (s < 0 ? i * 2.2 : (i - 6) * 2.35 + 0.6), z = AT[1] + s * (s < 0 ? 1.45 : 2.15), g = kit.group(root, x, TOP, z); kit.rod(g, '#5a4234', [0, 0, 0], [0, 0.42, 0], 0.018); kit.box(g, kit.lit('#ffb648'), 0.09, 0.11, 0.09, 0, 0.42, 0); kit.cone(g, '#2b2530', 0.08, 0.06, 0, 0.53, 0, 4).rotation.y = Math.PI / 4; kit.halo(g, '#ff9a3a', 1.7, 0, 0.47, 0, { strength: 0.42, always: true }) }
    const moon = kit.live(root, 5.5, 7.2, -17); kit.ball(moon, kit.lit('#fff4d0'), 1.25); kit.halo(moon, '#ffe9b0', 6.5, 0, 0, 0, { strength: 0.4, always: true })
    const drops = crowd(root, new T.IcosahedronGeometry(1, 1), 26, new T.MeshStandardMaterial({ color: '#f2f7ff' })), q = new T.Quaternion(), e = new T.Euler(), p = V(), w = V(), side = V(0.16, 0, 0)
    const REST = pairs.map(({ mid }) => put(mid, -0.98)), FLOOR = V(TREE.x - 0.3, TOP, TREE.z + 1.15)
    const three = (from: number, bars: number, vol: number): Cue[] => beat(from, BAR, bars, (i) => { const [a, b] = [[45, 57], [45, 60], [40, 56], [45, 57]][i % 4]; sound.note(a, { voice: 'organ', dur: BAR * 0.5, vol: 0.07 * vol }); for (const k of [1, 2]) sound.note(b, { voice: 'wood', dur: 0.12, vol: 0.09 * vol, delay: (BAR * k) / 3 }); sound.note(33, { voice: 'wood', dur: 0.12, vol: 0.2 * vol }) })
    return {
      seconds: END,
      cues: [
        [0.2, () => { sound.glide(438, 440, { dur: 0.45, vol: 0.05, type: 'sawtooth' }); sound.glide(655, 660, { dur: 0.5, vol: 0.035, delay: 0.35, type: 'sawtooth' }) }], [PLAY, () => sound.tune(TUNE, { bpm: BPM, voice: 'brass', vol: 0.085 })], ...three(PLAY, 8, 1),
        ...beat(DANCE + 0.5, 0.42, 19, (i) => { const { way, from, to } = pairs[(i * 4) % 9], d = way.long * part(DANCE + 0.5 + i * 0.42, from, to), a = way.at(d); if (way.down(d)) sparks.burst(put(a.x, a.y, 0.05), { n: 8, colors: ['#ffffff', '#c9d9f2', '#5a4234'], up: 0.9, speed: 0.7, size: 0.035 }) }),
        [STOP + 0.05, () => { sound.glide(620, 170, { dur: 0.55, vol: 0.07, type: 'sawtooth' }) }], ...REST.map((r, i): Cue => [STOP + 0.25 + i * 0.05, () => { sound.note(40 + (i % 3), { voice: 'wood', dur: 0.1, vol: 0.1 }); if (i % 3 === 0) sparks.burst(r.clone(), { n: 8, colors: ['#ffffff'], up: 0.6, speed: 0.6, size: 0.04 }) }]),
        ...beat(UP, 0.28, 5, (i) => { for (const d of [0, 0.03, 0.06]) sound.hiss({ from: 1900 + 300 * (i % 2), to: 1100, dur: 0.07, vol: 0.2, delay: d }) }), ...beat(UP + 0.35, 0.3, 3, () => sound.note(38, { voice: 'wood', dur: 0.12, vol: 0.25 })),
        [FALL - 0.4, () => sound.glide(900, 260, { dur: 0.45, vol: 0.08 })], [FALL, () => { sound.note(33, { voice: 'wood', dur: 0.4, vol: 0.32 }); sound.hiss({ from: 900, to: 250, dur: 0.6, vol: 0.3 }); sparks.burst(FLOOR.clone().setY(TOP + 0.1), { n: 45, colors: ['#ffffff', '#dbe6f6'], up: 1.6, speed: 1.3, size: 0.055 }) }],
        [AGAIN, () => sound.tune(`${FIRST} 69:1 69:2`, { bpm: BPM, voice: 'brass', vol: 0.085 })], ...three(AGAIN, 3, 1.1), chord(sound, AGAIN + BAR * 3, [45, 57, 60, 64, 69], { dur: 1.6 }),
      ],
      shots: [
        { at: 0, turn: -14, pitch: 10, near: 0.06, target: [TREE.x - 0.4, TOP + SEAT + 0.18, TREE.z + 0.2] }, { at: 1.9, turn: -8, pitch: 11, near: 0.07, target: [TREE.x - 0.45, TOP + SEAT + 0.12, TREE.z + 0.2] }, { at: 4, turn: -14, pitch: 26, near: 0.2, target: [TREE.x - 2.8, TOP + 0.2, AT[1]] }, { at: 7, turn: -9, pitch: 46, near: 0.36, target: [AT[0] + 0.4, TOP, AT[1]] }, { at: STOP, turn: -8, pitch: 50, near: 0.35, target: [AT[0] + 0.4, TOP, AT[1]] },
        { at: UP + 0.35, turn: -8, pitch: 20, near: 0.115, target: [TREE.x - 0.3, TOP + 0.6, TREE.z + 0.5] }, { at: FALL + 0.7, turn: -6, pitch: 20, near: 0.1, target: [TREE.x - 0.25, TOP + 0.35, TREE.z + 0.9] }, { at: AGAIN + 0.7, turn: -7, pitch: 24, near: 0.105, target: [TREE.x - 0.35, TOP + 0.3, TREE.z + 1] }, { at: AGAIN + 2.4, turn: -8, pitch: 47, near: 0.33, target: [AT[0] + 0.7, TOP, AT[1] + 0.3] }, { at: END, turn: -8, pitch: 46, near: 0.355, target: [AT[0] + 0.7, TOP, AT[1] + 0.3] },
      ],
      light: (t) => ({ night: 0.78 * hold(t, 0, 0.4, END - 0.6, END), sky: ['#0b0f30', '#6a2f52'], sun: '#a9bcff', much: hold(t, 0, 0.4, END - 0.6, END) }),
      play(t) {
        const on = Math.max(0, t - PLAY) / BAR, playing = t > PLAY && t < STOP, wobble = t > PLAY && t < STOP ? Math.abs(Math.sin(on * Math.PI * 3)) : 0
        // Nine couples who cannot do anything about it.
        pairs.forEach(({ way, i, edge, deep, from, to, mid }) => {
          const k = part(t, from, to), d = way.long * k; edge.shown(d); deep.shown(d)
          const swift = t < STOP ? Math.max(0, t - PLAY) * 6.6 + i : (STOP - PLAY) * 6.6 + i, away = ramp(t, to, STOP + 0.15), come = ramp(t, from - 0.6, from), a = way.at(d); p.copy(put(a.x, a.y, a.z)); w.copy(REST[i]); if (come < 1) p.lerp(put(mid, -1), 1 - come); p.lerp(w, away)
          const tired = hold(t, STOP + 0.2, STOP + 0.4, UP - 0.25, UP + 0.05), clap = hold(t, UP, UP + 0.15, FALL + 0.2, FALL + 0.5), more = t > AGAIN ? 1 : 0, spin = more ? (t - AGAIN) * 6.6 + i : t > STOP ? lerp(swift % TAU, i % 2 ? TAU : 0, ramp(t, STOP, STOP + 0.4)) : swift, bounce = (playing || more ? 0.055 * Math.abs(Math.sin((more ? (t - AGAIN) / BAR : on) * Math.PI * 3 + i)) : 0) + 0.12 * clap * Math.abs(Math.sin(t * 11 + i))
          // The last couple goes and shakes the tree.
          if (i === 8) { const go = ramp(t, UP - 0.1, UP + 0.4), back = ramp(t, FALL + 0.1, FALL + 0.9); p.lerp(V(TREE.x + 0.05, TOP, TREE.z + 0.5), go * (1 - back)) }
          const wide = lerp(0.105, 0.2, Math.max(tired, clap)); for (const s of [-1, 1]) { side.set(s * wide * Math.cos(spin), 0, -s * wide * Math.sin(spin)); const inward = Math.max(tired, clap) > 0.5 ? 0 : 1, turn = inward ? spin + (s < 0 ? Math.PI / 2 : -Math.PI / 2) : i === 8 && clap > 0.5 ? Math.PI : 0.5 * (i < 7 ? 1 : 0.4) * clap; (s < 0 ? him : her)[i % 3].put(Math.floor(i / 3), w.copy(p).add(side).setY(p.y + bounce + 0.06 * tired), q.setFromEuler(e.set(-1.35 * tired, turn, 0, 'YXZ')), 0.86 * pop(Math.min(1, 0.4 + part(t, 0, 0.3)))) }
        }); for (const c of [...him, ...her]) c.send()
        // He plays, he wipes his forehead, he sees them coming.
        const shake = hold(t, UP + 0.3, UP + 0.4, FALL - 0.2, FALL), drop = part(t, FALL - 0.42, FALL), down = drop * drop, sat = V(TREE.x - 0.44, TOP + SEAT - 0.13, TREE.z + 0.2), ache = hold(t, STOP + 0.2, STOP + 0.5, UP, UP + 0.2); pine.rotation.z = 0.05 * shake * Math.sin(t * 26)
        const dizzy = hold(t, FALL, FALL + 0.02, AGAIN - 0.55, AGAIN - 0.2), dance = ramp(t, AGAIN - 0.35, AGAIN), round = (t - AGAIN) * 5.4, centre = V(FLOOR.x + 0.05, TOP, FLOOR.z + 0.1)
        nick.position.lerpVectors(sat, FLOOR, down); nick.position.x += 0.05 * shake * Math.sin(t * 26); nick.rotation.set(0, -0.35, 0.05 * Math.sin(on * Math.PI) * (playing ? 1 : 0) + 0.12 * shake * Math.sin(t * 21)); nick.scale.setScalar(0.98)
        if (drop >= 1) { nick.position.y = TOP - 0.1 * dizzy; nick.rotation.x = -0.5 * dizzy; nick.rotation.y = -0.2 } if (dance > 0) { nick.position.lerp(V(centre.x - Math.cos(round) * 0.17, TOP + 0.05 * Math.abs(Math.sin(((t - AGAIN) / BAR) * Math.PI * 3)), centre.z + Math.sin(round) * 0.17), dance); nick.rotation.y = lerp(-0.2, round + Math.PI / 2, dance) }
        const saw = playing ? Math.sin(on * Math.PI * 6) : 0; right.rotation.set(t < STOP + 0.2 ? -1.5 : lerp(-2.7 * ache - 0.9 * (1 - ache), -1.4, dance), 0, t < STOP + 0.2 ? -0.45 + 0.38 * saw : -0.4 * ache); left.rotation.set(-1.45, 0, t < FALL ? 0.35 : 0.1); bow.visible = fiddle.visible = t < FALL - 0.3
        hat.position.copy(nick.position).add(V(0, 0.5, 0)); hat.rotation.set(0, 0, 0); hat.position.y += 0.012 * wobble; if (t > FALL - 0.3) { const k = part(t, FALL - 0.3, FALL + 0.55); hat.position.set(lerp(sat.x, FLOOR.x - 0.3, k), lerp(sat.y + 0.5, TOP + 0.02, k * k) + 0.5 * hop(k, 0, 1), lerp(sat.z, FLOOR.z + 0.85, k)); hat.rotation.z = -k * TAU }
        // And somebody who has been waiting for a partner all evening.
        const seen = ramp(t, FALL - 0.2, AGAIN - 0.4), home = V(FLOOR.x + 1.15, TOP, FLOOR.z + 0.45); granny.position.lerpVectors(home, V(FLOOR.x + 0.4, TOP, FLOOR.z + 0.12), seen); granny.position.y += step(t) * (seen > 0 && seen < 1 ? 1 : 0); granny.rotation.y = lerp(-0.7, -Math.PI / 2, seen); if (dance > 0) { granny.position.lerp(V(centre.x + Math.cos(round) * 0.17, TOP + 0.05 * Math.abs(Math.sin(((t - AGAIN) / BAR) * Math.PI * 3)), centre.z - Math.sin(round) * 0.17), dance); granny.rotation.y = lerp(-Math.PI / 2, round - Math.PI / 2, dance) }
        const claps = 1 - seen; granny.l.rotation.x = granny.r.rotation.x = lerp(-1.4, -1.3, seen); granny.l.rotation.z = 0.3 + 0.25 * Math.sin(t * 13) * claps; granny.r.rotation.z = -granny.l.rotation.z
        for (let i = 0; i < drops.n; i++) { const s = UP + 0.35 + 0.9 * dice(i, 1), k = part(t, s, s + 0.55); p.set(TREE.x + (dice(i, 2) - 0.45) * 1.1, lerp(TOP + 2.1, TOP, k * k), TREE.z + (dice(i, 3) - 0.4) * 0.7); drops.put(i, p, q.identity(), k > 0 ? (0.05 + 0.05 * dice(i, 4)) * (1 - ramp(t, s + 0.6, s + 1.1)) : 0) } drops.send()
      },
    }
  },
})
