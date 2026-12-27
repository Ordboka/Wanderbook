import * as T from 'three'
import { TAU, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { dots, spell } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'

// Where everybody jumps in: the open sea west of the city.
const SPOTS: [number, number][] = [[-11.5, -11], [-15, -13.5], [-12.5, -13.5], [-10, -13.5], [-7.5, -13.5], [-5, -13.5], [-16.5, -11], [-14, -11], [-7.5, -11.4], [-17, -8.5], [-9.9, -8.7], [-5.5, -17], [-13, -15.5], [-10, -15.5], [-7, -15.5], [-4, -15.5], [-18, -6], [-15.5, -6], [-13, -6], [-18, -3], [-15, -3], [-12, -3], [-12, 0]]
const COLORS = ['#e8394a', '#ffd23f', '#3f8fd8', '#4fae6a', '#f58a2e', '#c05fd4', '#ff7fb0']
const LAST = 22 // the one everybody is waiting for
const GAP = 0.175

export default defineFinale({
  text: 'When the sun comes out in Bergen you drop everything and run, because nobody knows how long it will stay. When the rain comes back, you were never really surprised. The umbrella was in the bag all along.',

  // The funny one: five seconds of summer.
  show({ kit, root, sound, sparks, sky, facing, reach, perform }) {
    const SUN = 1.7, RAIN = 7.2, UP = 8.6, SET = 12.2, FULL = 13.4, AWAY = 16, END = 18.6
    // One umbrella for every dot in the name. The swimmers take some of the places, and people from the town the rest.
    const name = spell('BERGEN', { sky, facing, reach }), places = dots(name.strokes, GAP), mine = (i: number) => (i === LAST ? places.length - 1 : Math.floor((i * (places.length - 1)) / LAST))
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
      const place = places[mine(i)], color = COLORS[place.letter], g = kit.live(root), who = kit.person(g, 0, 0, 0, { coat: color, trousers: COLORS[(i + 3) % 7], hair: ['#6d4630', '#e0b04a', '#2b2430', '#a35a2a'][i % 4], skin: ['#f0c09a', '#d99a6c', '#8a5a3a', '#f3cbb0'][(i * 3) % 4], size: 3 })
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
      return { g, who, toy, brolly, x, z, ring, a, i, place, jump: SUN + 0.9 + 1.5 * dice(i, 2), lift: i === LAST ? SET - 1.3 : UP + 0.6 * dice(i, 4), pops: RAIN + 0.5 + 0.6 * dice(i, 7) }
    })
    const taken = new Set(people.map((p) => mine(p.i))), crowd = places.flatMap((place, i) => {
      if (taken.has(i)) return []
      const g = kit.live(root), who = kit.person(g, 0, 0, 0, { coat: COLORS[(i * 3) % 7], hair: ['#6d4630', '#e0b04a', '#2b2430', '#a35a2a'][i % 4], skin: ['#f0c09a', '#d99a6c', '#8a5a3a', '#f3cbb0'][(i * 3) % 4], size: 3 })
      who.armR.rotation.z = 2.9; who.armL.rotation.z = -0.9 - dice(i); who.legL.rotation.x = 0.4; who.legR.rotation.x = -0.5
      who.g.traverse((o) => { o.userData.live = false }) // nobody looks that closely: one piece each
      const top = kit.mesh(g, canopy(COLORS[place.letter], '#ffffff'), '#ffffff', 0, 2.15, 0); top.scale.set(1.42, 1.35, 1.42)
      kit.rod(g, '#4a4048', [0, 1, 0], [0, 2.98, 0], 0.04)
      return [{ g, i, place, x: -3 + 13 * (dice(i, 1) - 0.5), z: 1 + 13 * (dice(i, 2) - 0.5), lift: UP + 0.3 + 1.1 * dice(i, 4) }]
    })

    const from = new T.Vector3(), to = new T.Vector3(), spot = new T.Vector3(), up3 = new T.Vector3(0, 1, 0), MID = new T.Vector3()
    const plop = (at: number, x: number, z: number, i: number): Cue => [at, () => { sound.hiss({ from: 1500, to: 350, dur: 0.3, vol: 0.09 }); sound.note(60 + ((i * 5) % 13), { voice: 'wood', dur: 0.2, vol: 0.1 }); sparks.burst([x, 0.2, z], { n: 10, colors: ['#ffffff', '#bfe8f5'], up: 4, speed: 2, gravity: 10, size: 0.14, life: 0.8 }) }]
    const thunder = (at: number, vol: number): Cue => [at, () => { sound.hiss({ from: 220, to: 38, dur: 1.8, vol }); sound.hiss({ from: 90, to: 40, dur: 2.4, vol: vol * 0.8, delay: 0.25 }) }]
    // A waltz for the dance in the air.
    const waltz = ['72:2 76:1 79:3', '81:2 79:1 76:3', '77:2 74:1 71:3', '72:1 76:1 79:1 84:3'], low = [48, 45, 43, 48], BAR = 1.7
    return {
      seconds: END,
      cues: [
        [0, () => sound.hiss({ from: 3000, to: 2600, dur: SUN + 0.3, vol: 0.09 })],
        [0.1, () => sound.tune('57:2 56:2 55:2 54:2', { bpm: 300, voice: 'wood', vol: 0.12 })], // sigh
        [SUN, () => { sound.tune('67:.25 71:.25 74:.25 79:.25 83:.25 86:.25 91:2', { bpm: 170, voice: 'glass', vol: 0.09 }); [55, 62, 67, 71].forEach((n) => sound.note(n, { voice: 'organ', dur: 2.4, vol: 0.06 })) }],
        ...people.map((p) => plop(p.jump + 0.75, p.x, p.z, p.i)),
        ...[0, 2].map((k, n): Cue => [SUN + 1.2 + n * 1.8, () => { sound.tune(['79:.5 79:.5 81:.5 79:.5 r:.5 76:.5 79:1', '77:.5 77:.5 79:.5 77:.5 r:.5 74:.5 77:1', '76:.5 79:.5 84:.5 83:.5 81:.5 79:.5 84:1'][k], { bpm: 135, voice: 'wood', vol: 0.15 }); sound.tune(['48:1 55:1 52:1 55:1', '50:1 57:1 53:1 55:1', '48:1 55:1 48:2'][k], { bpm: 135, voice: 'wood', vol: 0.14 }) }]),
        thunder(RAIN - 0.7, 0.24), thunder(RAIN, 0.34),
        [RAIN, () => { sound.hiss({ from: 3200, to: 2700, dur: 4.5, vol: 0.09 }) }],
        ...people.map((p): Cue => [p.pops, () => { sound.hiss({ from: 700, to: 1500, dur: 0.09, vol: 0.12 }); sound.note(55 + ((p.i * 2) % 12), { voice: 'wood', dur: 0.12, vol: 0.1 }) }]),
        ...Array.from({ length: 3 }, (_, i): Cue => [UP - 0.1 + i * BAR, () => {
          const b = i % 4
          sound.tune(waltz[b], { bpm: 211, voice: 'glass', vol: 0.09 }); sound.tune(`${low[b]}:1 ${low[b] + 7}:1 ${low[b] + 7}:1 ${low[b]}:1 ${low[b] + 7}:1 ${low[b] + 7}:1`, { bpm: 211, voice: 'wood', vol: 0.13 }); sound.note(low[b] + 12, { voice: 'organ', dur: BAR, vol: 0.06 })
        }]),
        // There is a hole in the last letter. Everybody looks. And there he is.
        [SET - 0.1, () => sound.tune('67:.25 67:.25 67:.25 67:.25 67:.25 67:.25', { bpm: 130, voice: 'wood', vol: 0.12 })],
        [FULL, () => {
          perform()
          sound.tune('67:.5 72:.5 76:.5 79:1 76:.5 79:3', { bpm: 230, voice: 'brass', vol: 0.1 }); [48, 55, 64, 72].forEach((n) => sound.note(n, { voice: 'organ', dur: 2.4, vol: 0.06 }))
          for (const { place } of [...people, ...crowd]) sparks.burst(name.put(place), { n: 2, colors: ['#ffffff', COLORS[place.letter]], up: 3, speed: 2, size: 0.09, gravity: 6 })
        }],
        [AWAY, () => sound.tune('84:1 79:1 76:1 72:3', { bpm: 211, voice: 'glass', vol: 0.09 })],
        [AWAY + 0.7, () => sound.glide(900, 330, { dur: 1.5, vol: 0.05 })], [END - 0.7, () => sound.tune('60:.5 55:.5 48:1', { bpm: 200, voice: 'wood', vol: 0.18 })],
      ],
      shots: [
        { at: 0, turn: 4, pitch: 18 }, { at: SUN + 0.8, turn: 0, pitch: 16 }, { at: SUN + 1.8, turn: -4, pitch: 38, near: 0.52, target: [-11, 0, -8] }, { at: RAIN - 0.3, turn: 4, pitch: 33, near: 0.46, target: [-11, 0, -8] },
        { at: UP - 0.1, turn: 3, pitch: 34, near: 0.5, target: [-11, 1, -8] }, { at: UP + 2.4, turn: 8, pitch: 34, near: 0.98 }, { at: SET, turn: 0, pitch: 23, near: 1.06 }, { at: AWAY + 0.4, turn: 0, pitch: 21, near: 1.08 }, { at: END, turn: 0, pitch: 22 },
      ],
      light: (t) => { const wet = 1 - hold(t, SUN, SUN + 1, RAIN - 1, RAIN), dance = ramp(t, UP + 0.3, UP + 2); return { night: 0, sky: ['#6d7b8c', '#aeb9c2'], sun: '#c9d6e2', much: wet, dim: lerp(0.5, 0.8, dance) } },
      play(t) {
        const front = facing(), clear = hold(t, SUN, SUN + 1.2, RAIN - 1.1, RAIN - 0.2), wet = clear < 0.35, light = 1 - ramp(t, UP + 0.5, UP + 2)
        drops.forEach((g, k) => { g.visible = wet && (k === 0 || light > 0.2); g.position.y = 15 * (1 - ((t * 1.15 + k * 0.5) % 1)) - 8 })
        const right = sky(1, 0).sub(sky(-1, 0)).normalize(), back = new T.Vector3(0, 1, 0).cross(right)
        // Half lying down, so that you see the umbrellas from above and can still read them.
        name.lay(0.66, 0.42, 0.3)
        MID.copy(name.middle)
        const across = GAP * name.size * 0.68, fit = across / 1.42, hang = 2.15 * fit
        for (const { g, i, place, x, z, lift } of crowd) {
          const up = ramp(t, lift, SET - 0.5 * dice(i, 8)), gone = part(t, AWAY + 0.5 * dice(i, 9), END - 0.3), sway = ((t - UP) / BAR) * TAU
          g.visible = t > lift && gone < 1
          if (!g.visible) continue
          name.put(place, to).addScaledVector(up3, 0.25 * Math.sin(sway + place.x * 3) - hang)
          g.position.set(x, 1, z).lerp(to, up).addScaledVector(right, 3 * Math.sin(up * Math.PI) * Math.sin(i + t))
          const a = dice(i, 5) * TAU
          g.position.add(to.set(Math.cos(a) * 12, 14, Math.sin(a) * 12).multiplyScalar(gone ** 1.6))
          g.rotation.set(0, front + t * (i % 2 ? 1.1 : -1.1), 0.12 * Math.sin(sway + i))
          g.scale.setScalar(Math.max(0.01, fit * pop(part(t, lift, lift + 0.3)) * (1 - gone ** 2)))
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
          const fly = part(t, jump, jump + 0.75), swim = t > jump + 0.75, up = ramp(t, lift, i === LAST ? FULL : lift + 1.9), gone = i === LAST ? part(t, AWAY + 0.5, END) : part(t, AWAY + 0.5 * dice(i, 9), END - 0.3), sit = i === LAST ? up : ramp(t, UP + 1.5 + 0.5 * dice(i, 6), SET - 0.4 * dice(i, 8)), bob = 0.1 * Math.sin(t * 2.3 + i * 1.7), bed = i % 5 === 3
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
          to.lerp(name.put(place, spot).addScaledVector(up3, 0.25 * Math.sin(beat + place.x * 3) - hang), sit)
          g.position.lerpVectors(from, to, up)
          if (i === LAST) { g.position.addScaledVector(right, 1.8 * Math.sin(t * 7) * hold(up, 0, 0.3, 0.7, 1)); g.position.addScaledVector(right, gone * 3); g.position.y += hop(gone, 0, 0.5) * 2 - 24 * Math.max(0, gone - 0.45) }
          else g.position.add(to.set(Math.cos(spin) * 12, 14, Math.sin(spin) * 12).multiplyScalar(gone ** 1.6))
          g.scale.setScalar(Math.max(0.01, lerp(1, fit, up) * (i === LAST ? 1 : 1 - gone ** 2) * ramp(fly, 0, 0.2)))
          g.rotation.set(0, lerp(front + (bed ? 0 : 0.4 * Math.sin(t + i)), front + t * (i % 2 ? 1.1 : -1.1), up), i === LAST ? 0.5 * Math.sin(t * 6) * up * (1 - 0.8 * ramp(t, FULL - 0.2, FULL + 0.2)) + gone * 9 : 0.12 * Math.sin(beat + i) * up)
          const open = pop(part(t, pops, pops + 0.3)), happy = swim ? 1 - ramp(t, RAIN - 0.8, RAIN - 0.3) : 1, look = hold(t, RAIN - 0.9, RAIN - 0.4, pops, pops + 0.4)
          brolly.visible = open > 0.02
          const broken = i === LAST ? ramp(t, AWAY + 0.35, AWAY + 0.5) : 0
          brolly.scale.set(open * lerp(1.42, 0.95, broken), (0.3 + 0.7 * open) * lerp(1.35, -1.7, broken), open * lerp(1.42, 0.95, broken))
          who.head.rotation.x = -0.75 * look
          who.armL.rotation.set(0, 0, -(happy * (2.2 + 0.6 * Math.sin(t * 9 + i)) + up * 1.2 * Math.abs(Math.sin(beat / 2 + i))))
          who.armR.rotation.set(0, 0, open > 0.02 ? 2.9 : happy * (2.2 - 0.6 * Math.sin(t * 9 + i)))
          const kick = (up > 0.2 ? 0.7 : 0.35) * Math.sin(t * 6 + i)
          who.legL.rotation.x = kick; who.legR.rotation.x = -kick
        }
      },
    }
  },
})
