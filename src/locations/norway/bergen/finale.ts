import * as T from 'three'
import { TAU, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { spell } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'

// Where everybody jumps in: the open sea west of the city.
const SPOTS: [number, number][] = [[-11.5, -11], [-15, -13.5], [-12.5, -13.5], [-10, -13.5], [-7.5, -13.5], [-5, -13.5], [-16.5, -11], [-14, -11], [-7.5, -11.4], [-17, -8.5], [-9.9, -8.7], [-5.5, -17], [-13, -15.5], [-10, -15.5], [-7, -15.5], [-4, -15.5], [-18, -6], [-15.5, -6], [-13, -6], [-18, -3], [-15, -3], [-12, -3], [-12, 0]]
const COLORS = ['#e8394a', '#ffd23f', '#3f8fd8', '#4fae6a', '#f58a2e', '#c05fd4', '#ff7fb0']
const LAST = 22 // the one everybody is waiting for
const GAP = 0.175
// Two tunes by Grieg, from the scores. One beat is a quarter note.
/** Wedding Day at Troldhaugen: the three quick notes before the bar, the first two bars, how they go on, and how the second time ends. */
const RUN_UP = '69:.17 71:.17 69:.16', WEDDING = '66:.5 69:.5 74:.5 78:.5 76:.5 74:.5 66:.5 69:.5 71:1 71:.75 71:.25 71:1', ONWARDS = '66:.5 68:.5 69:.5 71:.5 66:.5 68:.5 69:.5 71:.5 66:.5 68:.5 69:1 69:.75 69:.25 69:1', HOME = '71:.5 73:.5 74:.5 76:.5 71:.5 73:.5 74:1 74:.75 74:.25 74:1'
/** Anitra’s Dance: the first bar, and the three after it. */
const TIPTOE = '64:1 69:.5 68:.5 69:.5 71:.5', ANITRA = '72:.5 74:.5 76:.5 81:.5 76:1 74:.25 76:.25 74:.25 76:.25 72:.5 81:.5 72:1 71:.25 72:.25 71:.25 72:.25 69:2'
/** Seconds to a beat. */
const MARCH = 60 / 172, DANCE = 60 / 190
const higher = (tune: string, n: number) => tune.replace(/(\d+)(?=:)/g, (k) => `${+k + n}`)
/** How far the umbrellas lean towards the audience, so that you see the tops. */
const LEAN = 0.42

// Where every umbrella hangs, letter by letter: the corners are filled, and every bar reaches its stem. 1 is as tall as a letter.
type Spot = [x: number, y: number]
const stem = (x: number): Spot[] => [0, 1, 2, 3, 4, 5, 6].map((i) => [x, i / 6])
const LETTERS: Record<string, Spot[]> = {
  B: [...stem(0), [0.18, 1], [0.36, 0.985], [0.5, 0.875], [0.5, 0.69], [0.37, 0.545], [0.185, 0.5], [0.52, 0.42], [0.6, 0.25], [0.53, 0.08], [0.37, 0], [0.185, 0]],
  E: [...stem(0), [0.18, 1], [0.36, 1], [0.54, 1], [0.18, 0.5], [0.36, 0.5], [0.18, 0], [0.36, 0], [0.54, 0]],
  R: [...stem(0), [0.18, 1], [0.36, 0.985], [0.51, 0.885], [0.53, 0.7], [0.39, 0.555], [0.195, 0.5], [0.33, 0.37], [0.45, 0.19], [0.57, 0]],
  G: [...Array.from({ length: 13 }, (_, i): Spot => { const a = ((44 + i * 23.6) * Math.PI) / 180; return [0.38 + 0.38 * Math.cos(a), 0.5 + 0.5 * Math.sin(a)] }), [0.74, 0.44], [0.56, 0.44]],
  N: [...stem(0), [0.14, 0.79], [0.27, 0.6], [0.4, 0.4], [0.53, 0.21], ...stem(0.67)], // the last one is the top of the last stem
}
function hang(word: string) {
  let x = 0
  const all = [...word].flatMap((c, letter) => { const spots = LETTERS[c], left = x; x += Math.max(...spots.map(([a]) => a)) + 0.29; return spots.map(([a, y]) => ({ x: left + a, y: y - 0.5, letter })) }), wide = x - 0.29
  return all.map((p) => ({ ...p, x: p.x - wide / 2 }))
}

export default defineFinale({
  text: 'When the sun comes out in Bergen, you drop everything and run. When it leaves again, the umbrella was in the bag all along. The tunes are Wedding Day at Troldhaugen and Anitra’s Dance, by [Edvard Grieg](grieg), who grew up in this weather.',
  source: 'https://en.wikipedia.org/wiki/Wedding_Day_at_Troldhaugen',

  // The funny one: five seconds of summer.
  show({ kit, root, sound, sparks, sky, facing, reach, perform }) {
    const SUN = 1.7, RAIN = 7.2, UP = 8.6, SET = 12.2, FULL = 13.4, AWAY = 16, END = 18.6
    // The march starts with the sun, and everybody lands in the water on the beat.
    const PLAY = SUN + 0.35, onBeat = (t: number) => PLAY + Math.round((t - PLAY) / (MARCH / 2)) * (MARCH / 2)
    // One umbrella for every dot in the name. The swimmers take some of the places, and people from the town the rest.
    const name = spell('BERGEN', { sky, facing, reach }), places = hang('BERGEN'), mine = (i: number) => (i === LAST ? places.length - 1 : Math.floor((i * (places.length - 1)) / LAST))
    const drops = [0, 1].map((k) => {
      const g = kit.live(root)
      for (let i = 0; i < 230; i++) { const a = dice(i, k) * TAU, r = Math.sqrt(dice(i, k + 5)) * reach * 1.15; kit.box(g, kit.lit('#a9c6dc'), 0.045, 0.8, 0.045, Math.cos(a) * r, dice(i, k + 9) * 16, Math.sin(a) * r) }
      return g
    })
    const lid = Array.from({ length: 9 }, (_, i) => kit.cloud(root, 0, 0, 0, 1, ['#7c8794', '#6b7683', '#8b95a1'][i % 3]))
    const sun = kit.live(root)
    kit.ball(sun, kit.lit('#ffe27a'), reach * 0.11); kit.halo(sun, '#ffc84a', reach * 0.8, 0, 0, 0, { always: true, strength: 0.7 })
    const rays = kit.live(sun)
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, ray = kit.box(rays, kit.lit('#ffd23f'), reach * 0.022, reach * 0.07, reach * 0.022, Math.sin(a) * reach * 0.165, Math.cos(a) * reach * 0.165, 0); ray.rotation.z = -a }

    /** Eight gores in two colours, 1 wide. */
    const canopy = (a: string, b: string) => {
      const pos: number[] = [], col: number[] = [], c = new T.Color(), at = (j: number, r: number, y: number) => [Math.cos((j / 8) * TAU) * r, y, Math.sin((j / 8) * TAU) * r]
      for (let j = 0; j < 8; j++) {
        c.set(j % 2 ? a : b)
        const top = [0, 0.5, 0], [p, q, r, s] = [at(j, 0.6, 0.36), at(j + 1, 0.6, 0.36), at(j, 1, 0), at(j + 1, 1, 0)]
        for (const tri of [[top, q, p], [p, q, r], [q, s, r]]) for (const v of [...tri, ...[...tri].reverse()]) { pos.push(...v); col.push(c.r, c.g, c.b) }
      }
      return kit.colored(pos, col)
    }
    const people = SPOTS.map(([x, z], i) => {
      const place = places[mine(i)], color = COLORS[place.letter], g = kit.live(root), who = kit.person(g, 0, 0, 0, { coat: color, trousers: '#39445c', hair: ['#6d4630', '#e0b04a', '#2b2430', '#a35a2a'][i % 4], skin: ['#f0c09a', '#d99a6c', '#8a5a3a', '#f3cbb0'][(i * 3) % 4], size: 3 })
      const toy = kit.live(root, x, 0.12, z)
      if (i % 5 === 3) { kit.box(toy, color, 1.1, 0.16, 2.2, 0, 0, 0); kit.box(toy, '#ffffff', 1.12, 0.17, 0.4, 0, 0, 0.35); kit.ball(toy, '#ffffff', 0.4, 0, 0.16, -0.85, 0.14, 0.2) }
      else {
        kit.ring(toy, i % 6 === 1 ? '#ffd23f' : color, 0.62, 0.21, 0, 0, 0).rotation.x = Math.PI / 2
        if (i % 6 === 1) { kit.ball(toy, '#ffd23f', 0.3, 0, 0.55, 0.72); kit.cone(toy, '#f58a2e', 0.11, 0.26, 0, 0.5, 0.96, 8).rotation.x = Math.PI / 2; for (const s of [-1, 1]) kit.ball(toy, '#241d2b', 0.05, s * 0.14, 0.64, 0.96) } // a duck
        else for (let k = 0; k < 4; k++) kit.ball(toy, '#ffffff', 0.23, 0.62 * Math.cos((k * TAU) / 4), 0, 0.62 * Math.sin((k * TAU) / 4), 0.2, 0.23)
      }
      const brolly = kit.live(g, 0, 2.15, 0)
      kit.mesh(brolly, canopy(color, '#ffffff'), '#ffffff')
      kit.rod(brolly, '#4a4048', [0, -0.85, 0], [0, 0.62, 0], 0.03)
      // One in the middle, seven around it, and fifteen around those.
      const ring = i === 0 ? 0 : i < 8 ? 1 : 2, a = ring === 1 ? ((i - 1) / 7) * TAU : ring === 2 ? ((i - 8) / 15) * TAU : 0
      return { g, who, toy, brolly, x, z, ring, a, i, place, jump: onBeat(SUN + 1.65 + 1.7 * dice(i, 2)) - 0.75, lift: i === LAST ? SET - 1.3 : UP + 0.6 * dice(i, 4), pops: RAIN + 0.5 + 0.6 * dice(i, 7) }
    })
    const taken = new Set(people.map((p) => mine(p.i))), crowd = places.flatMap((place, i) => {
      if (taken.has(i)) return []
      const g = kit.live(root), who = kit.person(g, 0, 0, 0, { coat: COLORS[place.letter], trousers: '#39445c', hair: ['#6d4630', '#e0b04a', '#2b2430', '#a35a2a'][i % 4], skin: ['#f0c09a', '#d99a6c', '#8a5a3a', '#f3cbb0'][(i * 3) % 4], size: 3 })
      who.armR.rotation.z = 2.9; who.armL.rotation.z = -0.9 - dice(i); who.legL.rotation.x = 0.4; who.legR.rotation.x = -0.5
      who.g.traverse((o) => { o.userData.live = false }) // nobody looks that closely: one piece each
      const top = kit.mesh(g, canopy(COLORS[place.letter], '#ffffff'), '#ffffff', 0, 2.15, 0); top.scale.set(1.42, 1.35, 1.42)
      kit.rod(g, '#4a4048', [0, 1, 0], [0, 2.98, 0], 0.04)
      return [{ g, i, place, x: -3 + 13 * (dice(i, 1) - 0.5), z: 1 + 13 * (dice(i, 2) - 0.5), lift: UP + 0.3 + 1.1 * dice(i, 4) }]
    })

    const from = new T.Vector3(), to = new T.Vector3(), spot = new T.Vector3(), up3 = new T.Vector3(0, 1, 0), pole = new T.Vector3(), tip = new T.Quaternion(), MID = new T.Vector3()
    const plop = (at: number, x: number, z: number, i: number): Cue => [at, () => { sound.hiss({ from: 1500, to: 350, dur: 0.3, vol: 0.09 }); sound.note([62, 66, 69, 74, 78][i % 5], { voice: 'wood', dur: 0.2, vol: 0.1 }); sparks.burst([x, 0.2, z], { n: 10, colors: ['#ffffff', '#bfe8f5'], up: 4, speed: 2, gravity: 10, size: 0.14, life: 0.8 }) }]
    const thunder = (at: number, vol: number): Cue => [at, () => { sound.hiss({ from: 220, to: 38, dur: 1.8, vol }); sound.hiss({ from: 90, to: 40, dur: 2.4, vol: vol * 0.8, delay: 0.25 }) }]
    const BAR = 6 * DANCE, lead = (at: number, tune: string, beat: number, vol: number, voice: 'wood' | 'glass' | 'brass' | 'bell' = 'wood'): Cue => [at, () => sound.tune(tune, { bpm: 60 / beat, voice, vol })]
    /** A low note and an answer above it, for as many beats as there are. */
    const oom = (at: number, beats: [low: number, ...high: number[]][], vol = 0.12): Cue[] => beats.map(([low, ...high], i) => [at + i * MARCH, () => { sound.note(low, { voice: 'wood', dur: 0.25, vol }); for (const n of high) sound.note(n, { voice: 'wood', dur: 0.14, vol: vol * 0.45, delay: MARCH / 2 }) }])
    const D: [number, ...number[]][] = [[38, 57, 62], [45, 57, 62]], G: typeof D = [[43, 59, 62], [38, 59, 62]], A: typeof D = [[45, 57, 61], [40, 57, 61]]
    /** The waltz: low on one, and lightly on two and three. */
    const pluck = (bar: number, one: number[], rest: number[]): Cue => [UP + bar * 3 * DANCE, () => { one.forEach((n) => sound.note(n, { voice: 'wood', dur: 0.3, vol: 0.13 })); sound.note(88, { voice: 'bell', dur: 0.35, vol: 0.025 }); for (const k of [1, 2]) rest.forEach((n) => sound.note(n, { voice: 'wood', dur: 0.12, vol: 0.055, delay: k * DANCE })) }]
    /** Everybody is there: the tune runs through the name, one umbrella after the other, and then they all hop to the last three beats. */
    const cheer = (t: number, x: number) => { const at = FULL + 3.5 * MARCH * (x / name.wide + 0.5); return Math.max(hop(t, at, at + 0.45), ...[4, 5, 6].map((n) => 0.5 * hop(t, FULL + n * MARCH, FULL + (n + 0.8) * MARCH))) }
    return {
      seconds: END,
      cues: [
        [0, () => sound.hiss({ from: 3000, to: 2600, dur: SUN + 0.3, vol: 0.09 })],
        [0.1, () => sound.tune('57:2 56:2 55:2 54:2', { bpm: 300, voice: 'wood', vol: 0.12 })], // sigh
        [SUN, () => { sound.tune('69:.25 73:.25 76:.25 81:.25 85:.25 88:2', { bpm: 230, voice: 'glass', vol: 0.08 }); [50, 57, 62, 66].forEach((n) => sound.note(n, { voice: 'organ', dur: 2.4, vol: 0.06 })) }],
        ...people.map((p) => plop(p.jump + 0.75, p.x, p.z, p.i)),
        // Five seconds of summer, and as much of the wedding march as there is time for.
        ...([['wood', 0, 0.17], ['glass', 12, 0.045]] as const).map(([voice, up, vol]) => lead(PLAY - MARCH / 2, higher(`${RUN_UP} ${WEDDING} ${ONWARDS}`, up), MARCH, vol, voice)),
        ...oom(PLAY, [...D, ...D, ...G, ...D, ...A, ...A, ...A]),
        thunder(RAIN - 0.7, 0.24), thunder(RAIN, 0.34),
        [RAIN, () => { sound.hiss({ from: 3200, to: 2700, dur: 4.5, vol: 0.09 }) }],
        ...people.map((p): Cue => [p.pops, () => { sound.hiss({ from: 700, to: 1500, dur: 0.09, vol: 0.12 }); sound.note([57, 60, 64, 69, 72][p.i % 5], { voice: 'wood', dur: 0.12, vol: 0.1 }) }]),
        // Everybody dances with Anitra.
        lead(UP, `${TIPTOE} ${ANITRA}`, DANCE, 0.19), lead(UP, higher(`${TIPTOE} ${ANITRA}`, 12), DANCE, 0.05, 'glass'),
        pluck(0, [45], [60, 64]), pluck(1, [45], [60, 64]), pluck(2, [52], [57, 60]), pluck(3, [40, 56, 62], [57, 60]),
        // There is a hole in the last letter. Everybody looks. And there he is, on tiptoe, with the tune all to himself.
        lead(SET + 0.28, TIPTOE, 0.3, 0.12), lead(SET + 0.28, higher(TIPTOE, 24), 0.3, 0.03, 'glass'),
        ...(['brass', 'bell'] as const).map((voice) => lead(FULL - MARCH / 2, higher(`${RUN_UP} ${WEDDING}`, voice === 'bell' ? 12 : 0), MARCH, voice === 'bell' ? 0.06 : 0.085, voice)), lead(FULL - MARCH / 2, `${RUN_UP} ${WEDDING}`, MARCH, 0.13),
        ...oom(FULL, [...D, ...D, ...G, [43, 59, 62], [45, 57, 61]], 0.17),
        [FULL, () => {
          perform()
          ;[50, 57, 62, 66].forEach((n) => sound.note(n, { voice: 'organ', dur: 4 * MARCH, vol: 0.05 })); [43, 50, 59, 62].forEach((n) => sound.note(n, { voice: 'organ', dur: 3 * MARCH, vol: 0.05, delay: 4 * MARCH }))
          for (const { place } of [...people, ...crowd]) sparks.burst(name.put(place), { n: 2, colors: ['#ffffff', COLORS[place.letter]], up: 3, speed: 2, size: 0.09, gravity: 6 })
        }],
        // And off they go, humming.
        lead(FULL + 7 * MARCH, HOME, MARCH, 0.12), lead(FULL + 7 * MARCH, higher(HOME, 12), MARCH, 0.05, 'glass'), ...oom(FULL + 7 * MARCH, [[45, 57, 61], ...A, ...D, [38, 57, 62]], 0.09),
        [AWAY + 0.7, () => sound.glide(900, 330, { dur: 1.5, vol: 0.05 })], [END - 0.7, () => sound.tune('62:.5 57:.5 50:1', { bpm: 200, voice: 'wood', vol: 0.18 })],
      ],
      shots: [
        { at: 0, turn: 4, pitch: 18 }, { at: SUN + 0.8, turn: 0, pitch: 16 }, { at: SUN + 1.8, turn: -4, pitch: 38, near: 0.52, target: [-11, 0, -8] }, { at: RAIN - 0.3, turn: 4, pitch: 33, near: 0.46, target: [-11, 0, -8] },
        { at: UP - 0.1, turn: 3, pitch: 34, near: 0.5, target: [-11, 1, -8] }, { at: UP + 2.4, turn: 8, pitch: 34, near: 0.98 }, { at: SET, turn: 0, pitch: 23, near: 1.06 }, { at: AWAY + 0.4, turn: 0, pitch: 21, near: 1.08 }, { at: END, turn: 0, pitch: 22 },
      ],
      light: (t) => { const wet = 1 - hold(t, SUN, SUN + 1, RAIN - 1, RAIN), dance = ramp(t, UP + 0.3, UP + 2); return { night: 0, sky: ['#6d7b8c', '#aeb9c2'], sun: '#c9d6e2', much: wet, dim: lerp(0.5, 0.8, dance) + 0.35 * hold(t, FULL - 0.1, FULL + 0.4, AWAY, END - 0.5) } },
      play(t) {
        const front = facing(), clear = hold(t, SUN, SUN + 1.2, RAIN - 1.1, RAIN - 0.2), wet = clear < 0.35, light = 1 - ramp(t, UP + 0.5, UP + 2)
        drops.forEach((g, k) => { g.visible = wet && (k === 0 || light > 0.2); g.position.y = 15 * (1 - ((t * 1.15 + k * 0.5) % 1)) - 8 })
        const right = sky(1, 0).sub(sky(-1, 0)).normalize(), back = new T.Vector3(0, 1, 0).cross(right)
        // Half lying down, so that you see the umbrellas from above and can still read them.
        name.lay(0.66, 0.42, 0.3)
        MID.copy(name.middle)
        const across = GAP * name.size * 0.68, fit = across / 1.42, down = -2.15 * fit
        // The poles lean, and the umbrellas are what has to be in the right place.
        pole.copy(up3).multiplyScalar(Math.cos(LEAN)).addScaledVector(name.front, Math.sin(LEAN)); const lean = (g: T.Object3D, k: number) => g.quaternion.premultiply(tip.setFromAxisAngle(right, LEAN * k))
        for (const { g, i, place, x, z, lift } of crowd) {
          const up = ramp(t, lift, SET - 0.5 * dice(i, 8)), gone = part(t, AWAY + 0.5 * dice(i, 9), END - 0.3), sway = ((t - UP) / BAR) * TAU
          g.visible = t > lift && gone < 1
          if (!g.visible) continue
          const joy = cheer(t, place.x)
          name.put(place, to).addScaledVector(up3, 0.22 * Math.sin(sway + place.letter * 0.9) + 0.07 * name.size * joy).addScaledVector(pole, down)
          g.position.set(x, 1, z).lerp(to, up).addScaledVector(right, 3 * Math.sin(up * Math.PI) * Math.sin(i + t))
          const a = dice(i, 5) * TAU
          g.position.add(to.set(Math.cos(a) * 12, 14, Math.sin(a) * 12).multiplyScalar(gone ** 1.6))
          g.rotation.set(0, front + t * (i % 2 ? 1.1 : -1.1), 0.07 * Math.sin(sway + i)); lean(g, up)
          g.scale.setScalar(Math.max(0.01, fit * (1 + 0.22 * joy) * pop(part(t, lift, lift + 0.3)) * (1 - gone ** 2)))
        }
        lid.forEach((c, i) => {
          const side = (i - 4) / 4 || 0.1, open = Math.max(clear, ramp(t, UP, UP + 1.6))
          c.position.copy(sky(side * (1 + open * 1.6), 0.5 + 0.14 * ((i * 4) % 3) - 0.1)).addScaledVector(back, reach * (0.25 + 0.2 * (i % 2)))
          c.position.y += 0.3 * Math.sin(t + i)
          c.rotation.y = front
          c.scale.setScalar(reach * (0.42 + 0.1 * dice(i)) * (1 - 0.6 * ramp(open, 0.7, 1)) * (1 - 0.98 * hold(t, UP + 1, SET - 0.4, AWAY, END)))
        })
        sun.visible = clear > 0.02
        sun.position.copy(sky(0.12, lerp(0.35, 0.62, clear))).addScaledVector(back, reach * 0.75)
        sun.rotation.y = front
        sun.scale.setScalar(Math.max(0.01, pop(clear)))
        rays.rotation.z = t * 0.5
        for (const { g, who, toy, brolly, x, z, ring, a, i, jump, lift, pops, place } of people) {
          const fly = part(t, jump, jump + 0.75), swim = t > jump + 0.75, up = ramp(t, lift, i === LAST ? FULL : lift + 1.9), gone = i === LAST ? part(t, AWAY + 0.5, END) : part(t, AWAY + 0.5 * dice(i, 9), END - 0.3), joy = cheer(t, place.x), sit = i === LAST ? up : ramp(t, UP + 1.5 + 0.5 * dice(i, 6), SET - 0.4 * dice(i, 8)), bob = 0.1 * Math.sin(t * 2.3 + i * 1.7), bed = i % 5 === 3
          g.visible = t > jump && gone < 1
          toy.visible = t > jump - 0.5 && up < 1
          toy.scale.setScalar(Math.max(0.01, pop(part(t, jump - 0.5, jump - 0.1)) * (1 - up)))
          toy.position.set(x, 0.14 + bob, z)
          toy.rotation.y = front + 0.5 * Math.sin(t * 0.5 + i)
          if (!g.visible) continue
          // In from the town with a big hop, up again under an umbrella, and round and round.
          from.set(x + 5 * (1 - fly), 3.4 * hop(t, jump, jump + 0.75) + (swim ? bob : 0) + (1 - fly) * 1.5 + (bed ? 0.2 : -0.35), z + 4.5 * (1 - fly))
          const beat = ((t - UP) / BAR) * TAU, spin = a + (ring === 1 ? 1 : -1) * (t - UP) * 1.1, r = [0, 3.4, 6.9][ring] * (1 + 0.13 * Math.sin(beat / 2 + ring))
          to.set(MID.x + Math.cos(spin) * r, MID.y - 1.6 + 0.5 * Math.sin(beat + ring * 2 + (ring === 2 ? (i % 2) * Math.PI : 0)), MID.z + Math.sin(spin) * r)
          to.lerp(name.put(place, spot).addScaledVector(up3, 0.22 * Math.sin(beat + place.letter * 0.9) + 0.07 * name.size * joy).addScaledVector(pole, down), sit)
          g.position.lerpVectors(from, to, up)
          if (i === LAST) { g.position.addScaledVector(right, 1.8 * Math.sin(t * 7) * hold(up, 0, 0.3, 0.7, 1)); g.position.addScaledVector(right, gone * 3); g.position.y += hop(gone, 0, 0.5) * 2 - 24 * Math.max(0, gone - 0.45) }
          else g.position.add(to.set(Math.cos(spin) * 12, 14, Math.sin(spin) * 12).multiplyScalar(gone ** 1.6))
          g.scale.setScalar(Math.max(0.01, lerp(1, fit, up) * (1 + 0.22 * joy) * (i === LAST ? 1 : 1 - gone ** 2) * ramp(fly, 0, 0.2)))
          g.rotation.set(0, lerp(front + (bed ? 0 : 0.4 * Math.sin(t + i)), front + t * (i % 2 ? 1.1 : -1.1), up), i === LAST ? 0.5 * Math.sin(t * 6) * up * (1 - 0.8 * ramp(t, FULL - 0.2, FULL + 0.2)) + gone * 9 : lerp(0.12, 0.07, sit) * Math.sin(beat + i) * up); lean(g, sit)
          const open = pop(part(t, pops, pops + 0.3)), happy = swim ? 1 - ramp(t, RAIN - 0.8, RAIN - 0.3) : 1, look = hold(t, RAIN - 0.9, RAIN - 0.4, pops, pops + 0.4)
          brolly.visible = open > 0.02
          const broken = i === LAST ? ramp(t, AWAY + 0.35, AWAY + 0.5) : 0
          brolly.scale.set(open * lerp(1.42, 0.95, broken), (0.3 + 0.7 * open) * lerp(1.35, -1.7, broken), open * lerp(1.42, 0.95, broken))
          who.head.rotation.x = -0.75 * look
          who.armL.rotation.set(0, 0, -(happy * (2.2 + 0.6 * Math.sin((t * Math.PI) / MARCH + i)) + up * 1.2 * Math.abs(Math.sin(beat / 2 + i))))
          who.armR.rotation.set(0, 0, open > 0.02 ? 2.9 : happy * (2.2 - 0.6 * Math.sin((t * Math.PI) / MARCH + i)))
          const kick = (up > 0.2 ? 0.7 : 0.35) * Math.sin(t * 6 + i)
          who.legL.rotation.x = kick; who.legR.rotation.x = -kick
        }
      },
    }
  },
})
