import * as T from 'three'
import { dice, hold, hop, lerp, part, pop, ramp, smooth } from '@/engine/ease'
import { eyeOf, seen } from '@/engine/landscape'
import { defineFinale, type Cue } from '@/engine/party'
import { V, away, beat, chord, crowd, mould } from '@/engine/stagecraft'
import { cast, type Who } from '../cast'
import { anthem, bars, poles } from '../story'
import { BLUE, RED, WHITE, chase, clear, drums, flag, isTall, land, score, trek, views } from '../stage'

export const title = 'The whole country is in the parade'

/** The road from Kirkenes to Oslo, and who is waiting where. The west and the south come over the mountains. */
const ROAD: [number, number][] = [[69.65, 29.2], [69.9, 26.6], [69.5, 23.6], [69.1, 19.6], [68.2, 17], [67, 15.2], [65.6, 13.4], [64.4, 12], [63.3, 10.6], [62.3, 9.7], [61.6, 9.6], [61, 10.4], [60.3, 10.9], [59.9, 10.5]]
const LINE: [Who, number][] = [['finnmark', 0], ['akershus', 0.012], ['troms', 0.27], ['nordland', 0.42], ['trondelag', 0.6], ['more-romsdal', 0.7], ['innlandet', 0.77], ['vestland', 0.79], ['rogaland', 0.81], ['agder', 0.83], ['telemark', 0.85], ['buskerud', 0.88], ['vestfold', 0.91], ['ostfold', 0.93], ['oslo', 0.97]]
const NX = 44, NY = 32, N = NX * NY, COATS = ['#c23a2c', '#23365c', '#f2c531', '#3f8f6b', '#e8e2d2', '#8a4a7a', '#d9762e', '#5b9ac8']

export default defineFinale({
  text: 'On 17 May, the day of the constitution, Norway sends children through the capital instead of soldiers: around 100 schools walk past the palace in Oslo, with bands and lots of flags. Nearly every other town has a parade as well. Polar bears are asked to stay on Svalbard.',
  source: 'https://www.visitnorway.com/events/norways-constitution-day-childrens-parade/517108/',

  // The reindeer from Finnmark has the longest way, so it leaves first. One from every county joins in, and all the children along the road, until they stand on the mountains in the south and hold up one card each. There is a hole in the white, but somebody white is on his way. And when the flag is whole they sing, and nobody jokes any more.
  show(stage) {
    const { kit, root, sound, sparks } = stage, tall = isTall(), { floor } = land(), GO = 2.4, OSLO = 18, FORM = 18.2, UP = 21.2, BEAR = 22.4, SIT = 24.8, SONG = 27.6, BPM = 92, END = SONG + bars(BPM, 8) + 1.4, road = trek(ROAD)
    const state = { full: false }; away(root, stage.target('slowtv'), () => state.full); clear(stage, (x, z) => x > -18.6 && x < -7.8 && z > 6 && z < 14.9, () => state.full)
    const lead = (t: number) => lerp(0.02, 1, smooth(part(t, GO, OSLO)) * 0.55 + part(t, GO, OSLO) * 0.45), MID: [number, number, number] = [-13.1, 0.4, 10.5], S = 0.2225
    const on = seen(floor, eyeOf(MID, 58, tall ? 0.374 : 0.37, 0, 48)), at = (x: number, y: number, out = V()) => on(MID[0] + (x - NX / 2) * S, MID[2] - (y - NY / 2) * S, out)

    // ---------- the children: a coat, a head, and a card to hold up ----------
    const kids = Array.from({ length: N }, (_, i) => { const x = i % NX, y = Math.floor(i / NX), a = dice(i, 1), k0 = i % 5 ? 0.5 + 0.5 * a : 0.04 + 0.46 * a, c = flag((x + 0.5) / 2, (y + 0.5) / 2), bear = c === 1 && x < 5 && y > 12, side = (dice(i, 2) - 0.5) * 0.5; return { x, y, k0, c, bear, side: side + Math.sign(side) * 0.12, seed: a, spot: at(x + 0.5, y + 0.5), late: 0.9 * dice(i, 3) + (y / NY) * 0.4 } })
    const coat = mould((g) => { kit.cone(g, '#ffffff', 0.13, 0.36, 0, 0, 0, 7) }), head = mould((g) => { kit.mesh(g, new T.IcosahedronGeometry(0.085, 1), '#f0c09a', 0, 0.38, 0); kit.mesh(g, new T.IcosahedronGeometry(0.088, 1), '#c08a4a', -0.02, 0.4, 0) }), card = mould((g) => { kit.box(g, '#ffffff', 0.5, 0.015, 0.5) })
    const coats = crowd(root, coat, N), heads = crowd(root, head, N), cards = crowd(root, card, N); kids.forEach((k, i) => { coats.tint(i, COATS[Math.floor(dice(i, 5) * COATS.length)]); cards.tint(i, [RED, WHITE, BLUE][k.c]) })
    const line = cast(kit, root, ...LINE.map(([w]) => w)), [bear] = cast(kit, root, 'svalbard'), cone = kit.live(root); kit.cone(cone, '#d9a05a', 0.05, 0.16, 0, 0, 0, 8).rotation.x = Math.PI; kit.ball(cone, '#fff6e6', 0.06, 0, 0.01, 0); kit.ball(cone, '#f2a0b8', 0.045, 0, 0.06, 0)
    const p = V(), q = new T.Quaternion(), e = new T.Euler(), lie = V(), HOLE = at(2.45, 19, V()).add(V(0, 0.32, 0)), SEA = V(-20.4, 0, 9.2), step = 4 / road.long * 0.075, hoist = poles(kit, root, 60), mast = Array.from({ length: 60 }, (_, i) => { const k = 0.02 + (i / 59) * 0.95, v = road.at(k).clone(), w = road.way(k), s = (i % 2 ? 1 : -1) * 0.5; v.x += Math.sin(w) * s; v.z += Math.cos(w) * s; return { k, v: v.setY(Math.max(0.02, floor(v.x, v.z))) } })
    const cameras = views(tall, [
      { at: 0, yaw: 30, pitch: 22, near: 0.085, high: 0.094, target: road.at(0.035).clone().setY(0.35) }, { at: GO, yaw: 34, pitch: 24, near: 0.09, high: 0.101, target: road.at(0.035).clone().setY(0.35) },
      ...chase((t) => road.at(lead(t) - 0.02), GO + 0.6, OSLO - 0.6, (t) => ({ yaw: lerp(34, 14, ramp(t, GO, OSLO)), pitch: lerp(30, 42, ramp(t, GO, OSLO)), near: lerp(0.115, 0.2, ramp(t, GO + 4, OSLO)), high: lerp(0.13, 0.24, ramp(t, GO + 4, OSLO)) })),
      { at: FORM + 1.8, pitch: 58, near: 0.37, high: 0.374, target: MID }, { at: UP + 0.8, pitch: 58, near: 0.37, high: 0.374, target: MID },
      { at: BEAR + 0.9, yaw: -4, pitch: 38, near: 0.14, high: 0.156, target: HOLE.clone().add(V(0.5, 0.2, 0)) }, { at: SIT + 1.1, yaw: -2, pitch: 38, near: 0.12, high: 0.14, target: HOLE.clone().add(V(0.5, 0.2, 0)) }, { at: SONG, pitch: 57, near: 0.36, high: 0.374, target: MID }, { at: SONG + bars(BPM, 1.4), yaw: 20, pitch: 20, near: 0.105, high: 0.13, target: [MID[0] + 1.2, 0.5, MID[2] + 3.4] }, { at: SONG + bars(BPM, 3.8), yaw: -14, pitch: 20, near: 0.105, high: 0.13, target: [MID[0] - 2.8, 0.5, MID[2] + 3.6] }, { at: SONG + bars(BPM, 5.4), pitch: 57, near: 0.36, high: 0.374, target: MID }, { at: SONG + bars(BPM, 6.4), pitch: 57, near: 0.37, high: 0.38, target: MID }, { at: END, yaw: 6, pitch: 46, near: 0.8, high: 0.98, target: [-6.4, 0.3, 1.8] },
    ])
    const TUNE = ['67:1 67:.5 69:.5 71:1 74:1', '76:1.5 74:.5 71:2', '72:1 72:.5 71:.5 69:1 74:1', '71:1.5 69:.5 67:2', '67:1 67:.5 69:.5 71:1 74:1', '79:1.5 76:.5 74:2']
    return {
      seconds: END,
      cues: [
        ...drums(stage, 0.1, 0.25, 'x-ooxooo '.repeat(9), 0.13),
        ...score(stage, GO + 0.1, 118, 4, [{ voice: 'brass', vol: 0.07, bars: ['', '', ...TUNE, '79:1 78:1 79:2'].slice(0, 8) }, { voice: 'brass', vol: 0.045, up: -5, bars: ['', '', '', '', TUNE[2], TUNE[3], TUNE[4]] }, { voice: 'wood', vol: 0.15, bars: ['43 50 43 50', '43 50 47 50', '43 50 43 50', '48 55 43 50', '45 52 50 54', '43 50 43 50', '43 50 47 50'] }, { voice: 'wood', vol: 0.13, up: 12, bars: [TUNE[0], TUNE[1]] }, { voice: 'bell', vol: 0.05, up: 12, bars: ['', '', '', '', TUNE[2], TUNE[3], TUNE[4]] }]),
        ...beat(FORM + 0.4, 0.07, 40, (i) => sound.hiss({ from: 2600, to: 1700, dur: 0.05, vol: 0.03 + i * 0.0022 })),
        [UP, () => { sound.hiss({ from: 700, to: 2600, dur: 0.35, vol: 0.2 }); [43, 55, 62, 67, 71, 74, 79].forEach((n) => sound.note(n, { voice: 'brass', dur: 1.5, vol: 0.06 })); sound.note(31, { voice: 'wood', dur: 0.5, vol: 0.3 }) }],
        [UP + 1.05, () => sound.tune('74:.5 71:.5 67:.5 r:.5 61:2', { bpm: 170, voice: 'wood', vol: 0.12 })], ...beat(BEAR + 0.5, 0.27, 7, (i) => sound.note(i % 2 ? 43 : 40, { voice: 'wood', dur: 0.2, vol: 0.2 })), [SIT, () => { sound.note(36, { voice: 'wood', dur: 0.4, vol: 0.3 }); sparks.burst(HOLE.clone().setY(HOLE.y + 0.1), { n: 16, colors: ['#ffffff', '#dfeef4'], up: 0.8, speed: 0.8, size: 0.03 }) }], [SIT + 0.5, () => sound.tune('84:.5 88:.5 91:1', { bpm: 260, voice: 'bell', vol: 0.08 })],
        chord(sound, SONG - 1.1, [44, 52, 56, 59], { dur: 0.9, vol: 0.04 }), ...anthem(stage, SONG, BPM, [13, 20], (b) => (b < 15 ? 0.62 : b < 17 ? 0.85 : 1)),
      ] as Cue[],
      shots: cameras,
      light: () => ({ night: 0, sky: ['#5fa8e6', '#e6f2ee'], sun: '#fff4dc', much: 0.6 }),
      play(t) {
        const f = lead(t), K = t * 9; state.full = t > FORM + 0.7 && t < END - 0.1
        line.forEach((c, j) => {
          const own = LINE[j][1], k = Math.max(own ? Math.min(own, 0.99) : 0.02, f - j * (0.72 / road.long)), moving = f - j * (0.72 / road.long) > own && t < OSLO + 0.6 && t > GO, e1 = ramp(t, FORM + 0.2, FORM + 2.2)
          road.at(k, p); const x = MID[0] - 4.7 + (j / (LINE.length - 1)) * 9.4; lie.set(x, 0, MID[2] + 4.2); lie.y = floor(lie.x, lie.z) + 0.03
          c.g.position.lerpVectors(p, lie, e1); if (e1 > 0 && e1 < 1) c.g.position.y = Math.max(floor(c.g.position.x, c.g.position.z), c.g.position.y) + 0.03
          // The ones who wait stand at the roadside, facing the music.
          const way = road.way(k); c.g.rotation.y = lerp(moving || e1 > 0 ? way : way + 2.4, -Math.PI / 2 + (tall ? 0.3 : 0), e1); c.g.scale.setScalar(0.95); const cheer = Math.max(hop(t, UP, UP + 0.4), hop(t, SIT + 1, SIT + 1.4), hop(t, END - 1.3, END - 0.9))
          c.g.position.y += cheer * 0.2 + (moving ? 0 : 0.05 * Math.abs(Math.sin(K * 0.5 + j)) * (own > f - 0.05 && own < f + 0.2 ? 1 : 0)); c.go(K + j, moving || (e1 > 0 && e1 < 1) ? 1 : 0.25)
        })
        mast.forEach(({ k, v }, i) => { const near = MID[0] - 5.2 < v.x && v.x < MID[0] + 5.2 && v.z > MID[2] - 4, late = GO - 1.2 + (k - 0.02) * (OSLO - GO); hoist.put(i, v, t > END - 0.05 || (near && t > FORM + 0.6) ? 0 : 1.5, t < late ? 0 : 0.02 + 0.98 * smooth(part(t, late, late + 1.2)), t) }); hoist.send()
        const flip = t - UP, gone = t > END - 0.05
        kids.forEach((k, i) => {
          const met = GO + (k.k0 - 0.0) * (OSLO - GO), walk = Math.max(0, t - met) * step * 2.2 * (0.7 + 0.6 * k.seed), rush = part(t, FORM + k.late * 0.75, FORM + 1.5 + k.late), w = smooth(rush), r = Math.min(0.985, k.k0 + walk + rush * (k.k0 < 0.5 ? 0.4 : 0))
          road.at(r, p); const a = road.way(r), join = ramp(t, met - 0.25, met + 0.2); p.x += Math.sin(a) * k.side * lerp(1.7, 0.7, join); p.z += Math.cos(a) * k.side * lerp(1.7, 0.7, join); if (k.k0 < 0.08) p.addScaledVector(lie.set(Math.sin(a), 0, Math.cos(a)), 0.15 * Math.sign(k.side))
          if (rush > 0) p.lerp(k.spot, w)
          const ground = rush >= 1 ? k.spot.y : Math.max(0.02, floor(p.x, p.z)), run = rush > 0 && rush < 1, wave = Math.max(0, Math.sin((k.x / NX) * 9 - t * 2.05)) * hold(t, SONG + 0.4, SONG + 2, END - 1.4, END - 0.4)
          p.y = ground + 0.05 * Math.abs(Math.sin(K + i)) * (run || (t > met && t < FORM) ? 1 : 0) + 0.1 * wave + 0.14 * hop(t, UP - 0.12, UP + 0.18)
          q.setFromEuler(e.set(0, rush >= 1 ? -Math.PI / 2 : a, 0.12 * Math.sin(K + i) * (run ? 1 : 0.4))); const size = gone || k.bear ? 0 : 0.44 * (rush >= 1 ? 1 : 0.95); coats.put(i, p, q, size); heads.put(i, p, q, size)
          const o = flip < 0 || k.bear || gone ? 0 : pop(Math.min(1, (flip + 0.02) / (0.16 + 0.1 * k.seed))); p.y += 0.36; q.setFromEuler(e.set(0.62 + 0.25 * wave, 0, 0.05 * Math.sin(t * 7 + i))); cards.put(i, p, q, o * S * 1.96)
        }); coats.send(); heads.send(); cards.send(); cards.mesh.visible = flip >= 0
        // Late, out of breath, and exactly the right colour.
        const b = part(t, BEAR - 0.2, SIT - 0.35), sit = ramp(t, SIT - 0.35, SIT); bear.g.visible = t > BEAR - 0.2 && !gone; p.lerpVectors(SEA, HOLE, smooth(b)); p.y = Math.max(-0.08, lerp(floor(p.x, p.z), HOLE.y, ramp(b, 0.75, 1))); bear.g.position.copy(p); bear.g.position.y -= 0.2 * sit; bear.g.scale.set(1.32, 1.32 * (1 - 0.1 * sit), 1.25); bear.g.rotation.set(0, lerp(Math.atan2(-(HOLE.z - SEA.z), HOLE.x - SEA.x), Math.PI, sit) * (1 - sit) + sit * 0.05, 0); bear.go(t * 11, 1 - sit); if (sit > 0) bear.head!.rotation.set(0.9 * hold(t, SIT + 0.2, SIT + 0.5, SIT + 1.4, SIT + 1.8), 0, 0)
        cone.visible = t > SIT + 0.35 && !gone; cone.position.set(HOLE.x + 0.62, HOLE.y + 0.35 + 0.3 * (1 - pop(part(t, SIT + 0.35, SIT + 0.6))), HOLE.z + 0.28); cone.scale.setScalar(1.5)
      },
    }
  },
})
