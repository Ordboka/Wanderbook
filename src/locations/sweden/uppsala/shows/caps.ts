import * as T from 'three'
import { TAU, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { dots } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, beat, blanket, chord, crowd, mould, onLand } from '@/engine/stagecraft'
import { doll, limb } from '../../shared'
import { ground } from '../ground'
import { cap } from '../models'
import { NAME, UP, people, quiet, stray, turned } from '../stage'

export const title = 'Whose cap is this?'
const YAW = 45, MID: [number, number] = [9.9, 9.9], R = 0.1

export default defineFinale({
  text: 'In 1845 the singing students of Uppsala were off to Copenhagen and needed something to know each other by. One of them had a cap made, threw it on the table and said: “That is what it must look like!” It had black stripes, until it rained.',
  source: 'https://sv.wikipedia.org/wiki/Studentm%C3%B6ssa',

  // On the last of April, at three, a white cap is raised on a balcony. Everybody throws theirs and runs down the hill, and the caps come down on their heads. The caps are in the right place. The sizes are not.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage, land = ground(), bare = (x: number, z: number) => Math.max(0.12, land.floor(x, z)), floor = (x: number, z: number) => bare(x, z) + 0.06, at = turned(MID, YAW), on = (u: number, v: number, h = 0) => { const [x, z] = at(u, v); return V(x, floor(x, z) + h, z) }
    const RAISE = 1.9, WEAR = 2.5, THROW = 3.3, RUN = 4.3, DROP = 8.2, DOWN = 10.7, SMALL = 11.9, HEAD = 14.1, WAVE = 15.7, END = 18.6, FACE = (YAW * Math.PI) / 180
    quiet(stage, MID[0], MID[1], 7.5)
    const lawn = blanket(root, new T.MeshStandardMaterial({ color: '#6fa848', roughness: 0.95 }), bare, { at: [9.5, 9.5], wide: 12.6, deep: 12.6, over: 0.06, rim: 18.6 })

    // ---------- the library on the hill, with its balcony ----------
    const lib = kit.live(root); lib.position.copy(on(0, -3.7, -0.04)); lib.rotation.y = FACE
    { const wall = '#ffeec4', stone = '#fbf4e2', W = 2.9, H = 0.98, D = 0.7; kit.box(lib, '#b9b0a0', W + 0.1, 0.1, D + 0.1, 0, -0.04, 0); kit.box(lib, wall, W, H, D, 0, 0.04, 0); kit.box(lib, wall, 0.96, H, 0.14, 0, 0.04, D / 2 + 0.05); kit.box(lib, stone, W + 0.12, 0.07, D + 0.12, 0, H + 0.02, 0); kit.box(lib, stone, 1.06, 0.07, 0.2, 0, H + 0.02, D / 2 + 0.06); kit.box(lib, '#6d7a78', W - 0.1, 0.09, D - 0.1, 0, H + 0.09, 0); kit.cut(lib, stone, [[-0.53, 0], [0.53, 0], [0, 0.2]], 0.16, 0, H + 0.09, D / 2 + 0.05)
      for (let i = 0; i < 12; i++) { const x = (i - 5.5) * 0.24, z = D / 2 + (Math.abs(x) < 0.45 ? 0.12 : 0); kit.box(lib, stone, 0.03, H, 0.02, x + 0.12, 0.04, z); for (const y of [0.14, 0.44, 0.74]) if (y !== 0.44 || Math.abs(x) > 0.2) kit.box(lib, kit.window, 0.11, 0.18, 0.02, x, y, z) }
      kit.box(lib, '#7a5230', 0.2, 0.26, 0.02, 0, 0.42, D / 2 + 0.125); kit.box(lib, '#7a5230', 0.2, 0.3, 0.02, 0, 0.04, D / 2 + 0.125); const face = kit.disk(lib, '#ffffff', 0.085, 0.012, 0, H + 0.165, D / 2 + 0.212, 0.085, 20); face.rotation.x = Math.PI / 2; kit.box(lib, '#23262d', 0.012, 0.065, 0.006, 0, H + 0.165, D / 2 + 0.228); kit.box(lib, '#23262d', 0.045, 0.012, 0.006, 0.02, H + 0.165, D / 2 + 0.228)
      kit.box(lib, stone, 0.8, 0.045, 0.3, 0, 0.37, D / 2 + 0.24); for (const s of [-1, 1]) kit.box(lib, stone, 0.05, 0.12, 0.2, s * 0.3, 0.27, D / 2 + 0.2); for (let i = 0; i < 11; i++) kit.box(lib, '#3b4048', 0.012, 0.12, 0.012, (i - 5) * 0.077, 0.41, D / 2 + 0.38); kit.box(lib, '#3b4048', 0.8, 0.014, 0.02, 0, 0.53, D / 2 + 0.38) }
    const rector = doll(kit, lib, '#23262d', { hair: '#d8d4cc' }), arms = [-1, 1].map((s) => limb(kit, rector, '#23262d', s)); rector.position.set(0, 0.415, 0.58); rector.scale.setScalar(0.78); { const c = kit.ring(rector, '#e2b04a', 0.075, 0.009, 0, 0.29, 0.055); c.rotation.x = -0.35; c.scale.z = 0.6 }

    // ---------- the students, and where they end up ----------
    const sheet = onLand(stage, NAME, floor, { at: MID, wide: 10.4, yaw: YAW }), spots = dots(sheet.strokes, 0.142).map((d) => sheet.put(d.x, d.y)), depth = (p: T.Vector3) => p.x + p.z, last = spots.length - 1
    // The smallest one stands at the front foot of the last A, where nobody can miss it.
    { const k = spots.reduce((a, p, i) => (i > spots.length - 24 && depth(p) + (p.x - p.z) * 0.3 > depth(spots[a]) + (spots[a].x - spots[a].z) * 0.3 ? i : a), last); spots.push(...spots.splice(k, 1)) }
    const crew = people(kit, root, last), caps = crowd(root, mould((g) => cap(kit, g, R)), spots.length + 1); caps.mesh.castShadow = true
    const kids = spots.slice(0, last).map((home, i) => { const row = i % 6, n = Math.ceil(last / 6), u = (Math.floor(i / 6) - (n - 1) / 2) * 0.235 + 0.06 * stray(i, 1), start = on(u, -2.62 + row * 0.27 + 0.05 * stray(i, 2)); return { home, start, size: 0.72 + 0.12 * dice(i, 3), go: RUN + 0.5 * dice(i, 4) + (5 - row) * 0.1, long: 2.7 + 0.7 * dice(i, 5), land: DROP + (i / last) * (DOWN - DROP) } })
    // People who cross each other's way go round, so everybody keeps to the same order from left to right as they stand.
    { const c = Math.cos(FACE), n = Math.sin(FACE), side = (p: T.Vector3) => p.x * c - p.z * n, a = kids.map((k) => k.start).sort((p, q) => side(p) - side(q)), h = kids.map((_, i) => i).sort((i, j) => side(kids[i].home) - side(kids[j].home)); h.forEach((i, k) => (kids[i].start = a[k])) }
    const tot = doll(kit, root, '#e2a93a', { hair: '#e2c069', trousers: '#3f78b5' }), hands = [-1, 1].map((s) => limb(kit, tot, '#e2a93a', s)), TOT = spots[last]; tot.rotation.y = FACE; tot.scale.setScalar(0.62)
    const p = V(), q = new T.Quaternion(), e = new T.Euler(), way = V(), top = (size: number) => 0.485 * size

    const cheer = (t: number, i: number) => 0.09 * Math.abs(Math.sin(t * 8 + i * 1.3)) * (hold(t, THROW - 0.1, THROW, RUN, RUN + 0.3) + hold(t, WAVE + 0.2, WAVE + 0.5, END - 0.3, END))
    const flight = (t: number, i: number, from: T.Vector3, to: T.Vector3, land: number, big = 1) => {
      // Up, once around over the lawn like a flock, and down.
      const up = part(t, THROW + 0.16 * dice(i, 6), THROW + 1.1), down = part(t, land - 0.85, land), a = dice(i, 7) * TAU + (t - THROW) * 0.75, r = 1.1 + 1.5 * Math.sqrt(dice(i, 8)), [cx, cz] = at(Math.cos(a) * r * 1.9, -0.9 + Math.sin(a) * r * 0.8), cloud = V(cx, 2.5 + 1.5 * dice(i, 9) + 0.14 * Math.sin(t * 2.4 + i), cz)
      p.copy(from).lerp(cloud, 1 - (1 - up) ** 2).lerp(to, down * down); const spin = up * (1 - ramp(down, 0.55, 1)); e.set(0.5 * spin * Math.sin(t * 5 + i), FACE + spin * (t * 5 + i) * (1 - down), 0.45 * spin * Math.cos(t * 4 + i), 'YXZ'); caps.put(i, p, q.setFromEuler(e), big)
    }
    const lib1 = (y: number, z: number) => V(0, y, z).applyEuler(lib.rotation).add(lib.position), RECTOR = lib1(0.415, 0.58)
    return {
      seconds: END,
      cues: [
        ...beat(0.25, 0.5, 3, () => { sound.note(55, { dur: 1.6, vol: 0.16 }); sound.note(62, { dur: 1.1, vol: 0.05 }) }), [RAISE, () => sound.tune('67:.5 72:.5 76:.5 79:1', { bpm: 330, voice: 'brass', vol: 0.08 })],
        [THROW, () => { sound.hiss({ from: 500, to: 2400, dur: 0.9, vol: 0.16 }); sound.glide(300, 900, { dur: 0.7, vol: 0.05 }) }], chord(sound, THROW, [48, 60, 64, 67], { dur: 1.4, voice: 'brass', vol: 0.03 }),
        ...beat(RUN, 0.11, 34, (i) => sound.hiss({ from: 500 + 90 * (i % 3), to: 260, dur: 0.05, vol: 0.05 })), ...[['72:1 76:.5 79:1 77:.5 76:1 74:1', RUN], ['71:1 74:.5 77:1 76:.5 74:1 72:1', RUN + 1.75]].map(([s, a]): Cue => [a as number, () => sound.tune(s as string, { bpm: 172, voice: 'glass', vol: 0.07 })]),
        // One note for every few caps that land, up the scale.
        ...beat(DROP, (DOWN - DROP) / 27, 28, (i) => { sound.note([60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84, 86, 88, 91][Math.floor(i / 2)], { voice: 'wood', dur: 0.12, vol: 0.11 }) }), chord(sound, DOWN + 0.05, [48, 55, 60, 64, 67], { dur: 1.3 }),
        [SMALL - 0.35, () => sound.glide(900, 260, { dur: 0.34, vol: 0.05 })], [SMALL, () => sound.note(43, { voice: 'wood', dur: 0.3, vol: 0.2 })], [SMALL + 0.95, () => sound.tune('76:.5 79:.7', { bpm: 260, voice: 'glass', vol: 0.09 })],
        [HEAD - 0.35, () => sound.glide(1500, 700, { dur: 0.34, vol: 0.05 })], [HEAD, () => sound.note(91, { voice: 'wood', dur: 0.12, vol: 0.16 })],
        [WAVE, () => { perform('rafts'); sound.tune('67:.5 72:.5 76:.5 79:1 81:.5 79:2.5', { bpm: 200, voice: 'brass', vol: 0.08 }) }], chord(sound, WAVE + 0.1, [48, 55, 60, 64, 67, 72], { dur: 2.7 }), [WAVE + 0.3, () => { for (const u of [-3.5, 0, 3.5]) sparks.burst(on(u, 0, 0.7), { n: 26, colors: ['#ffffff', '#fbcb16', '#1267a8'], up: 2, size: 0.045 }) }],
      ],
      shots: [
        { at: 0, turn: 33, pitch: 13, near: 0.055, target: RECTOR.clone().add(V(0, 0.32, 0)).toArray() }, { at: RAISE + 0.3, turn: 36, pitch: 11, near: 0.05, target: RECTOR.clone().add(V(0, 0.32, 0)).toArray() }, { at: THROW + 0.5, turn: 38, pitch: 15, near: 0.2, target: on(0, -2, 1).toArray() }, { at: RUN + 1.2, turn: 40, pitch: 25, near: 0.36, target: on(0, -0.9, 1.4).toArray() },
        { at: DROP - 0.3, turn: 39, pitch: 46, near: 0.43, target: on(0, -0.2, 0.3).toArray() }, { at: DOWN + 0.2, turn: 39, pitch: 52, near: 0.4, target: on(0, 0, 0).toArray() }, { at: SMALL - 0.3, turn: 34, pitch: 17, near: 0.038, target: TOT.clone().add(V(0, 0.2, 0)).toArray() }, { at: SMALL + 1.4, turn: 32, pitch: 16, near: 0.038, target: TOT.clone().add(V(0, 0.2, 0)).toArray() },
        { at: HEAD - 0.5, turn: 36, pitch: 12, near: 0.04, target: RECTOR.clone().add(V(0, 0.3, 0)).toArray() }, { at: HEAD + 0.7, turn: 36, pitch: 12, near: 0.04, target: RECTOR.clone().add(V(0, 0.3, 0)).toArray() }, { at: WAVE + 0.8, turn: 39, pitch: 47, near: 0.4, target: on(0, -0.2, 0.1).toArray() }, { at: END, turn: 39, pitch: 46, near: 0.41, target: on(0, -0.6, 0.1).toArray() },
      ],
      light: (t) => ({ night: 0, sky: ['#6fa9e6', '#dcecf6'], sun: '#fff6e0', much: 0.9 * hold(t, 0, 0.8, END - 0.8, END) }),
      play(t) {
        lawn.spread(ramp(t, 0, 0.9)); lib.visible = t < END; lib.scale.setScalar(Math.max(0.01, 1 - ramp(t, END - 0.01, END)))
        kids.forEach(({ home, start, size, go, long, land }, i) => {
          const k = part(t, go, go + long), s = ramp(k, 0, 1), put = V().lerpVectors(start, home, s); put.y = floor(put.x, put.z) + (k > 0 && k < 1 ? 0.045 * Math.abs(Math.sin(t * 13 + i)) : cheer(t, i))
          way.subVectors(home, start); const turn = k > 0 && k < 1 ? Math.atan2(way.x, way.z) : lerp(FACE + Math.PI, FACE, k), up = (t > THROW - 0.15 && t < go) || t > WAVE + 0.2; crew.put(i, put, turn, size, up)
          // In the hand, on the head, in the air, and on somebody else's head.
          const worn = part(t, WEAR + 0.12 * dice(i, 1), WEAR + 0.3 + 0.12 * dice(i, 1)), f = turn, held = V(put.x + Math.sin(f) * 0.12, put.y + 0.2, put.z + Math.cos(f) * 0.12), head = V(put.x, put.y + top(size), put.z)
          if (t < THROW + 0.16 * dice(i, 6)) caps.put(i, held.lerp(head, worn).setY(held.y + 0.12 * hop(worn, 0, 1)), q.setFromAxisAngle(UP, f), 1)
          else if (t < land) flight(t, i, head, V(home.x, floor(home.x, home.z) + top(size), home.z), land)
          else { const off = hold(t, WAVE + 0.2 + 0.5 * (i / last), WAVE + 0.5 + 0.5 * (i / last), END - 0.7, END - 0.4); head.y += 0.07 * off; caps.put(i, head, q.setFromEuler(e.set(-0.08, FACE, 0.3 * off * Math.sin(t * 7 + i * 0.4), 'YXZ')), 1 + 0.35 * hop(t, land, land + 0.25)) }
        }); crew.send()
        // The rector's own cap comes down on the smallest, and the other way round.
        const peek = ramp(t, SMALL + 0.8, SMALL + 1.05), small = V(TOT.x, TOT.y + lerp(0.215, 0.275, peek), TOT.z), hat = lib1(0.43 + top(0.78), 0.58), BIG = 1.75, TINY = 0.52
        tot.visible = t > RUN; tot.scale.setScalar(0.62 * Math.max(0.01, pop(part(t, RUN, RUN + 0.3)))); { const k = ramp(t, RUN, DROP - 0.4), a = on(3.9, 2.7); tot.position.set(lerp(a.x, TOT.x, k), 0, lerp(a.z, TOT.z, k)); tot.position.y = floor(tot.position.x, tot.position.z) + (k > 0 && k < 1 ? 0.05 * Math.abs(Math.sin(t * 15)) : 0.12 * Math.abs(Math.sin(t * 8)) * hold(t, WAVE + 0.3, WAVE + 0.5, END - 0.3, END)); tot.rotation.y = k < 1 ? Math.atan2(TOT.x - a.x, TOT.z - a.z) : FACE; small.y += tot.position.y - TOT.y }
        hands.forEach((h, s) => (h.rotation.x = -2.5 * hold(t, SMALL + 0.55, SMALL + 0.8, END - 0.3, END), h.rotation.z = (s ? 1 : -1) * 0.25))
        const raise = hold(t, RAISE, RAISE + 0.25, WEAR + 0.2, WEAR + 0.45), throwing = hold(t, THROW - 0.15, THROW, RUN, RUN + 0.4), feel = hold(t, HEAD + 0.15, HEAD + 0.35, END - 0.2, END)
        arms[0].rotation.x = -2.7 * throwing - 0.5 * (1 - Math.max(raise, throwing, feel)) - 2.4 * feel; arms[1].rotation.x = -3 * Math.max(raise, throwing) - 0.5 * (1 - Math.max(raise, throwing, feel)) - 2.4 * feel
        if (t < THROW) { const k = part(t, WEAR + 0.2, WEAR + 0.45), chest = lib1(0.6, 0.74), high = lib1(0.92, 0.6).add(V(0.09 * Math.cos(FACE), 0, -0.09 * Math.sin(FACE))); caps.put(last, chest.lerp(high, raise).lerp(hat, k), q.setFromEuler(e.set(0, FACE, 0.25 * raise * Math.sin(t * 16), 'YXZ')), 0.9) }
        else if (t < SMALL) flight(t, last, hat, small, SMALL, lerp(0.9, BIG, ramp(t, DOWN - 1, DOWN))); else caps.put(last, small, q.setFromEuler(e.set(-0.55 * peek, FACE + 0.12 * Math.sin(t * 9) * (1 - peek), 0, 'YXZ')), BIG)
        if (t < THROW) caps.put(last + 1, hat, q, 0); else if (t < HEAD) flight(t, last + 1, on(0.3, -2), hat, HEAD, TINY); else caps.put(last + 1, hat, q.setFromEuler(e.set(0, FACE, 0.12 * Math.sin(t * 6), 'YXZ')), TINY)
        caps.send()
      },
    }
  },
})
