import type * as T from 'three'
import { hold, lerp, part, pop, ramp } from '@/engine/ease'
import { spell } from '@/engine/letters'
import { SUNRISE, defineFinale, type Cue } from '@/engine/party'
import { V, beat, chord } from '@/engine/stagecraft'
import { ground } from '../ground'
import { balloon } from '../models'

export const title = 'Balloons that cannot spell'
/** Where each letter ends up at first. It says EULVAIT. */
const WRONG = [2, 5, 0, 6, 1, 3, 4], N = 7, SIZE = 5.6, slot = (i: number) => -0.87 + (i * 1.74) / (N - 1)

export default defineFinale({
  text: 'Hot-air balloons may fly right over the old town of Vilnius, and most cities would never allow that. A balloon has no wheel. The pilot can go up or down, and look for a layer of air where the wind is blowing the right way.',
  source: 'https://www.govilnius.lt/hotair-ballooning-over-vilnius-old-town',

  // Seven balloons take off from Vilnius with a letter each, and arrive in the wrong order. They cannot turn round. So some go up to the wind that blows one way, and the others down to the one that blows back.
  show(stage) {
    const { kit, root, sound, sky, facing, perform } = stage, v = ground().spot('vilnius'), FILL = 2.6, UP = 3.2, WRONGED = 11.4, SORT = 13.2, DONE = 19.6, END = 26
    const COLORS = [['#fdb913', '#f7d36a'], ['#0b7a4c', '#3f9f6f'], ['#c1272d', '#d9534a']], fleet = [...'LIETUVA'].map((c, i) => {
      const g = balloon(kit, root, COLORS[i % 3], SIZE), ink = i % 3 ? '#fff8e6' : '#7a1f24', { strokes } = spell(c, stage), H = SIZE * 0.36, sign = kit.live(g, 0, SIZE * 0.64, 0), at = (x: number, y: number) => { const a = x * H, b = y * H, R = SIZE * 0.345; return [a, b, Math.sqrt(Math.max(0.01, R * R - a * a - (b < 0 ? b * b * 0.62 : b * b))) + 0.03] as [number, number, number] }
      // Painted on the cloth, so the strokes follow its curve.
      for (const s of strokes) { const n = Math.max(1, Math.round(s.long / 0.09)); for (let k = 0; k < n; k++) { const a = s.at(k / n), b = s.at((k + 1) / n); kit.rod(sign, ink, at(a.x, a.y), at(b.x, b.y), H * 0.062); if (!k || k === n - 1) { const e = k ? b : a; kit.ball(sign, ink, H * 0.062, ...at(e.x, e.y)) } } }
      const glow = kit.halo(g, '#ffb45e', SIZE * 1.25, 0, SIZE * 0.62, 0.1, { always: true, strength: 0.6 }), roar = [0, 1, 2, 3].map((k) => 4 + i * 0.35 + k * 1.7); return { g, glow, i, wrong: WRONG[i], right: i, roar }
    })
    const field = fleet.map(({ i }) => { const a = (i / N) * Math.PI * 2; return V(v.x - 0.4 + Math.cos(a) * 2.5, v.y + 0.1, v.z + 0.5 + Math.sin(a) * 1.9) }), p = V(), front = V()
    const burn = (at: number, vol = 0.09): Cue => [at, () => sound.hiss({ from: 320, to: 180, dur: 0.7, vol })]
    return {
      seconds: END,
      cues: [
        burn(0.4), burn(1.2), burn(2.1), ...fleet.map(({ i }): Cue => [UP + i * 0.5, () => sound.note([57, 60, 62, 64, 67, 69, 72][i], { voice: 'bell', dur: 1.2, vol: 0.12 })]), ...beat(4, 1.1, 6, () => sound.hiss({ from: 300, to: 170, dur: 0.6, vol: 0.05 })), ...[[UP, 45], [UP + 2.6, 48], [UP + 5.2, 43]].map(([at, n]) => chord(sound, at, [n, n + 7, n + 12, n + 16 - (n === 45 ? 1 : 0)], { dur: 2.7, vol: 0.028 })),
        // That is not a word.
        [WRONGED, () => sound.tune('64:.5 63:.5 62:.5 61:1.5', { bpm: 170, voice: 'brass', vol: 0.07 })], [SORT, () => { burn(0)[1](); sound.tune('60:.5 64:.5 67:.5 65:.5 64:.5 67:.5 71:.5 69:.5 67:.5 71:.5 74:.5 72:.5 71:.5 74:.5 77:.5 76:.5', { bpm: 118, voice: 'wood', vol: 0.12 }); sound.hiss({ from: 400, to: 900, dur: 4, vol: 0.035 }) }],
        [DONE, () => { perform(); sound.tune('72:.5 76:.5 79:.5 84:1 79:.5 84:2', { bpm: 170, voice: 'brass', vol: 0.08 }); burn(0, 0.12)[1]() }], chord(sound, DONE, [48, 55, 60, 64, 67, 72], { dur: 3.4 }), ...fleet.map(({ i }): Cue => [DONE + 1.8 + i * 0.22, () => { sound.note([72, 74, 76, 79, 81, 84, 88][i], { voice: 'bell', dur: 0.9, vol: 0.1 }); sound.hiss({ from: 300, to: 200, dur: 0.3, vol: 0.05 }) }]),
      ],
      shots: [{ at: 0, turn: 14, pitch: 26, near: 0.2, target: [v.x, v.y + 1.2, v.z] }, { at: UP, turn: 4, pitch: 20, near: 0.26, target: [v.x, v.y + 1.8, v.z] }, { at: UP + 4, turn: 0, pitch: 18, near: 0.8, target: [4, 4, 1] }, { at: WRONGED - 1, turn: 0, pitch: 13, near: 1 }, { at: END, turn: 0, pitch: 13, near: 1 }],
      light: (t) => ({ night: 0.5 * ramp(t, DONE - 1.5, DONE + 1.5) * (1 - ramp(t, END - 1.2, END)), ...SUNRISE, much: 0.85 * hold(t, 0, 1, END - 1.2, END) }),
      play(t) {
        const yaw = facing(); front.set(Math.sin(yaw), 0, Math.cos(yaw))
        for (const { g, glow, i, wrong, right, roar } of fleet) {
          const full = pop(part(t, 0.2 + i * 0.25, FILL * 0.6 + i * 0.25)), rise = ramp(t, UP + i * 0.5, UP + 5 + i * 0.5), go = right > wrong ? 1 : -1, wind = hold(t, SORT, SORT + 1.6, DONE - 1.9, DONE - 0.1), across = ramp(t, SORT + 1.2, DONE - 1.4), bob = 0.012 * Math.sin(t * 1.1 + i * 1.7)
          // The high wind blows to the right and the low one to the left.
          p.copy(sky(slot(0) + (slot(1) - slot(0)) * lerp(wrong, right, across), 0.3 + bob + (go > 0 ? 0.2 : -0.34) * wind)).addScaledVector(front, -go * 1.6 * wind); if (rise < 1) p.lerpVectors(field[i], p, rise)
          p.y += 14 * ramp(t, END - 1.1, END) ** 2; g.position.copy(p); g.rotation.set(0, yaw, 0.05 * Math.sin(t * 0.9 + i) + 0.09 * go * hold(t, SORT + 1.2, SORT + 2, DONE - 2, DONE - 1)); g.scale.setScalar(Math.max(0.01, full * lerp(0.3, 1, rise)))
          const flame = Math.max(hold(t, 0.3, 0.5, 2.2, 2.8), ...roar.map((q) => hold(t, q, q + 0.1, q + 0.5, q + 0.8)), go > 0 ? hold(t, SORT, SORT + 0.1, SORT + 1.2, SORT + 1.6) : hold(t, DONE - 1.9, DONE - 1.7, DONE - 0.6, DONE - 0.2), hold(t, DONE, DONE + 0.2, DONE + 1, DONE + 1.4), hold(t, DONE + 1.8 + i * 0.22, DONE + 1.9 + i * 0.22, DONE + 4.4, DONE + 5.2)); (g.fire as T.Object3D).scale.setScalar(0.01 + SIZE * 0 + 1.3 * flame); glow.scale.setScalar(Math.max(0.01, SIZE * 1.25 * flame))
        }
      },
    }
  },
})
