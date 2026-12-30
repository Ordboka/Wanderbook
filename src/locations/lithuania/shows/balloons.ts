import type * as T from 'three'
import { hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { spell } from '@/engine/letters'
import { SUNRISE, defineFinale, type Cue } from '@/engine/party'
import { V, beat, chord } from '@/engine/stagecraft'
import { ground } from '../ground'
import { balloon } from '../models'
import { hush, repaint } from '../stage'

export const title = 'Balloons that cannot spell'
/** Where each letter ends up at first. It says EULVAIT. */
const WRONG = [2, 5, 0, 6, 1, 3, 4], N = 7, SIZE = 3.7

export default defineFinale({
  text: 'Hot-air balloons may fly right over the old town of Vilnius, and most cities would never allow that. A balloon has no wheel. The pilot can go up or down, and look for a layer of air where the wind is blowing the right way.',
  source: 'https://www.govilnius.lt/hotair-ballooning-over-vilnius-old-town',

  // Seven balloons take off from Vilnius with a letter each and drift low over the fields, in the wrong order. They cannot turn round. So some go up to the wind that blows one way, and the others down to the one that blows back and bends the trees. Then they land. Six of them find a field, and the A comes down in a bowl of cold pink soup.
  show(stage) {
    const { kit, root, sound, sparks, facing } = stage, land = ground(), v = land.spot('vilnius'), soup = land.spot('soup'), FILL = 2.6, UP = 2.8, WRONGED = 10.6, SORT = 12.2, DONE = 18, LAND = 18.6, SPLASH = 21.6, END = 28
    const BOWL = V(soup.x - 0.08, soup.y + 0.3, soup.z - 0.05), GAP = 4.15, slot = (k: number) => { const x = BOWL.x - (N - 1 - k) * GAP, z = BOWL.z - 0.5 * Math.sin((k / (N - 1)) * Math.PI); return V(x, Math.max(0.03, land.floor(x, z)), k === N - 1 ? BOWL.z : z) }, places = [0, 1, 2, 3, 4, 5, 6].map(slot)
    hush(stage)
    const u = repaint(stage, 'balloons', {}, {}, (x, z) => (places.slice(0, 6).some((p) => Math.hypot(x - p.x, z - p.z) < 0.65 || (Math.abs(x - p.x) < 0.5 && z > p.z && z < p.z + 1)) ? LAND - 0.5 + 0.2 * Math.abs(Math.sin(x)) : -1))
    const COLORS = [['#fdb913', '#f7d36a'], ['#0b7a4c', '#3f9f6f'], ['#c1272d', '#d9534a']], fleet = [...'LIETUVA'].map((c, i) => {
      const g = balloon(kit, root, COLORS[i % 3], SIZE), ink = i % 3 ? '#fff8e6' : '#7a1f24', { strokes } = spell(c, stage), H = SIZE * 0.38, sign = kit.live(g, 0, SIZE * 0.64, 0), at = (x: number, y: number) => { const a = x * H, b = y * H, R = SIZE * 0.345; return [a, b, Math.sqrt(Math.max(0.01, R * R - a * a - (b < 0 ? b * b * 0.62 : b * b))) + 0.03] as [number, number, number] }
      // Painted on the cloth, so the strokes follow its curve.
      for (const s of strokes) { const n = Math.max(1, Math.round(s.long / 0.09)); for (let k = 0; k < n; k++) { const a = s.at(k / n), b = s.at((k + 1) / n); kit.rod(sign, ink, at(a.x, a.y), at(b.x, b.y), H * 0.07); if (!k || k === n - 1) { const e = k ? b : a; kit.ball(sign, ink, H * 0.07, ...at(e.x, e.y)) } } }
      // The basket of the last one, afterwards.
      const dip = kit.live(g, 0, -0.004, 0); if (i === N - 1) kit.box(dip, '#f0559c', 0.118 * SIZE, 0.045 * SIZE, 0.118 * SIZE)
      const glow = kit.halo(g, '#ffb45e', SIZE * 1.1, 0, SIZE * 0.62, 0.1, { always: true, strength: 0.45 }), roar = [0, 1, 2, 3].map((k) => 3.6 + i * 0.35 + k * 1.6), down = i === N - 1 ? SPLASH : LAND + 1.6 + i * 0.16; return { g, glow, dip, i, wrong: WRONG[i], right: i, roar, down }
    })
    const field = fleet.map(({ i }) => { const a = (i / N) * Math.PI * 2, x = v.x - 0.2 + Math.cos(a) * 1.9, z = v.z + 0.2 + Math.sin(a) * 1.7; return V(x, land.floor(x, z), z) }), p = V(), to = V(), HOVER = 1.1
    const burn = (at: number, vol = 0.09): Cue => [at, () => sound.hiss({ from: 320, to: 180, dur: 0.7, vol })]
    return {
      seconds: END,
      cues: [
        burn(0.4), burn(1.2), burn(2.1), ...fleet.map(({ i }): Cue => [UP + i * 0.4, () => sound.note([57, 60, 62, 64, 67, 69, 72][i], { voice: 'bell', dur: 1.2, vol: 0.12 })]), ...beat(3.6, 1.1, 6, () => sound.hiss({ from: 300, to: 170, dur: 0.6, vol: 0.05 })), ...[[UP, 45], [UP + 2.5, 48], [UP + 5, 43]].map(([at, n]) => chord(sound, at, [n, n + 7, n + 12, n + 16 - (n === 45 ? 1 : 0)], { dur: 2.6, vol: 0.028 })),
        // That is not a word.
        [WRONGED, () => sound.tune('64:.5 63:.5 62:.5 61:1.5', { bpm: 170, voice: 'brass', vol: 0.07 })], [SORT, () => { burn(0)[1](); sound.tune('60:.5 64:.5 67:.5 65:.5 64:.5 67:.5 71:.5 69:.5 67:.5 71:.5 74:.5 72:.5 71:.5 74:.5 77:.5 76:.5', { bpm: 124, voice: 'wood', vol: 0.12 }); sound.hiss({ from: 400, to: 900, dur: 4, vol: 0.035 }) }],
        [DONE, () => { sound.tune('72:.5 76:.5 79:.5 84:1.5', { bpm: 170, voice: 'brass', vol: 0.08 }) }], ...fleet.slice(0, 6).map(({ i, down }): Cue => [down, () => { sound.note(38 + i * 2, { voice: 'wood', dur: 0.15, vol: 0.2 }); sparks.burst(places[i].clone(), { n: 12, colors: ['#e9d7a0', '#8fbd52'], up: 0.7, speed: 0.8, size: 0.06 }) }]),
        [SPLASH - 1.3, () => sound.glide(700, 240, { dur: 1.25, vol: 0.05 })], [SPLASH, () => { sound.hiss({ from: 1500, to: 300, dur: 0.6, vol: 0.2 }); sound.note(33, { voice: 'wood', dur: 0.3, vol: 0.28 }); sparks.burst(BOWL.clone().setY(BOWL.y + 0.1), { n: 60, colors: ['#f0559c', '#f7a3cb', '#ffffff'], up: 2, speed: 1.3, size: 0.07 }) }], [SPLASH + 0.8, () => sound.tune('72:.33 71:.33 72:.33 67:1', { bpm: 150, voice: 'wood', vol: 0.14 })],
        chord(sound, SPLASH + 2.2, [48, 55, 60, 64, 67, 72], { dur: 3 }), ...fleet.map(({ i }): Cue => [SPLASH + 2.4 + i * 0.2, () => { sound.note([72, 74, 76, 79, 81, 84, 88][i], { voice: 'bell', dur: 0.9, vol: 0.1 }); sound.hiss({ from: 300, to: 200, dur: 0.3, vol: 0.05 }) }]),
      ],
      shots: [{ at: 0, turn: 8, pitch: 26, near: 0.13, target: [v.x, v.y + 0.6, v.z] }, { at: UP, turn: 4, pitch: 26, near: 0.15, target: [v.x, v.y + 0.9, v.z] }, { at: UP + 3.6, turn: 2, pitch: 36, near: 0.55, target: [5, 1, 0] }, { at: WRONGED - 1.2, turn: 0, pitch: 38, near: 0.7, target: [0, 0.5, -1] }, { at: LAND + 1, turn: 0, pitch: 38, near: 0.68, target: [0, 0.4, -1] }, { at: SPLASH - 0.9, turn: 6, pitch: 24, near: 0.15, target: [BOWL.x, BOWL.y + 1.3, BOWL.z] }, { at: SPLASH + 1.3, turn: 6, pitch: 24, near: 0.13, target: [BOWL.x, BOWL.y + 1, BOWL.z] }, { at: SPLASH + 2.6, turn: 0, pitch: 40, near: 0.7, target: [-0.4, 0, -1] }, { at: END, turn: 0, pitch: 40, near: 0.7, target: [-0.4, 0, -1] }],
      light: (t) => ({ night: 0.12 * hold(t, 0, 1, END - 1.2, END), ...SUNRISE, much: 0.7 * hold(t, 0, 1, END - 1.2, END) }),
      play(t) {
        const yaw = facing(), low = hold(t, SORT + 0.8, SORT + 1.8, DONE - 1.6, DONE - 0.4); u.clock.value = t; u.sway.value = -0.28 * low * (1 + 0.35 * Math.sin(t * 7))
        for (const { g, glow, dip, i, wrong, right, roar, down } of fleet) {
          const full = pop(part(t, 0.2 + i * 0.25, FILL * 0.6 + i * 0.25)), rise = ramp(t, UP + i * 0.4, UP + 5 + i * 0.4), go = right > wrong ? 1 : -1, wind = hold(t, SORT, SORT + 1.5, DONE - 1.8, DONE), across = ramp(t, SORT + 1.1, DONE - 1.3), bob = 0.1 * Math.sin(t * 1.1 + i * 1.7) * (1 - ramp(t, down - 1, down)), k = lerp(wrong, right, across), s = Math.min(N - 2, Math.floor(k))
          // The high wind blows to the east and the low one to the west.
          to.lerpVectors(places[s], places[s + 1], k - s); to.y = Math.max(0.3, land.floor(to.x, to.z)) + HOVER + bob + (go > 0 ? 2.7 : -0.65) * wind; to.z += (go > 0 ? -0.8 : 1.3) * wind
          if (rise < 1) { p.lerpVectors(field[i], to, rise); p.y = lerp(field[i].y, to.y, ramp(t, UP + i * 0.4, UP + 2.4 + i * 0.4)) + 1.2 * hop(rise, 0, 1); to.copy(p) }
          const d = part(t, down - (i === N - 1 ? 2 : 1.5), down), floor = i === N - 1 ? BOWL.y - 0.1 : places[i].y; to.y = lerp(to.y, floor, d * d); if (i === N - 1 && t > SPLASH) to.y += 0.3 * hop(t, SPLASH + 0.05, SPLASH + 0.6) + 0.03 * Math.sin(t * 3) * part(t, SPLASH + 0.6, SPLASH + 1.4); if (i < N - 1) to.y += 0.18 * hop(t, down, down + 0.35)
          to.y += 11 * ramp(t, END - 1, END) ** 2; dip.visible = i === N - 1 && t > SPLASH
          g.position.copy(to); g.rotation.set(0, yaw, 0.03 * Math.sin(t * 0.9 + i) + 0.1 * go * hold(t, SORT + 1.2, SORT + 2, DONE - 2, DONE - 1) + 0.16 * hop(t, down, down + 0.8) * (i % 2 ? 1 : -1)); g.scale.setScalar(Math.max(0.01, full * lerp(0.26, 1, ramp(rise, 0, 0.7))))
          const flame = Math.max(hold(t, 0.3, 0.5, 2.2, 2.8), ...roar.map((q) => hold(t, q, q + 0.1, q + 0.5, q + 0.8)), go > 0 ? hold(t, SORT, SORT + 0.1, SORT + 1.2, SORT + 1.6) : hold(t, DONE - 1.9, DONE - 1.7, DONE - 0.6, DONE - 0.2), hold(t, SPLASH + 2.4 + i * 0.2, SPLASH + 2.5 + i * 0.2, SPLASH + 4, SPLASH + 4.6)); (g.fire as T.Object3D).scale.setScalar(0.01 + 1.3 * flame); glow.scale.setScalar(Math.max(0.01, SIZE * 1.1 * flame))
        }
      },
    }
  },
})
