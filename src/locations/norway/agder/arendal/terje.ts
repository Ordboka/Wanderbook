import * as T from 'three'
import { boing, hold, hop, lerp, part, ramp } from '@/engine/ease'
import { doll } from '../../more-romsdal/parts'
import { curve, sail, ship, size, skerry, splasher, spot, type World } from './models'


/** Terje Vigen rows to Denmark, after Ibsen. */
export function terjeVigen({ kit, sound, sparks, secret }: World, TERJE: T.Object3D, far: number) {
  skerry(kit, TERJE, 5.4, 9.7, 1.25, 0.14, 0, 13); kit.area(TERJE, '#f2e2b2', [[4.4, 9.5], [5.2, 8.9], [6.2, 9.3], [6.3, 10.2], [5.4, 10.6], [4.6, 10.3]], { h: 0.2 })
  const danish = kit.sign(TERJE, 'DENMARK', 0.32, 5.3, 0.62, 9.75, { bg: '#fffdf6', ink: '#a8182c' }); danish.rotation.x = -0.15; kit.rod(TERJE, '#8a6a4a', [4.75, 0.15, 9.7], [4.75, 0.7, 9.7], 0.03); kit.rod(TERJE, '#8a6a4a', [5.85, 0.15, 9.7], [5.85, 0.7, 9.7], 0.03)
  kit.flag(TERJE, 6.35, 0.15, 9.5, { h: 1.2, field: '#c8102e', cross: '#ffffff' })
  const story = kit.live(TERJE), splash = splasher({ sound, sparks })
  const dinghy = kit.boat(story, -6.8, 2.1, { color: '#9a6b42', len: 1.45, cabin: '' }); kit.box(dinghy, '#7d5534', 0.12, 0.05, 0.42, 0.05, 0.16, 0); kit.box(dinghy, '#7d5534', 0.12, 0.05, 0.4, -0.45, 0.16, 0)
  const terje = kit.person(dinghy, 0.05, 0.07, 0, { coat: '#4f6f8f', trousers: '#3b3530', hair: '#5a3d28', size: 1.35, turn: -Math.PI / 2 }), grey = kit.live(terje.head); kit.ball(grey, '#e8e6e0', 0.095, 0, 0.092, -0.02, 0.08); kit.ball(grey, '#e8e6e0', 0.07, 0, -0.01, 0.04, 0.045, 0.055)
  const oars = [-1, 1].map((s) => { const g = kit.live(dinghy, -0.12, 0.22, s * 0.2); kit.rod(g, '#e0c08a', [0, 0.06, -s * 0.14], [0, -0.14, s * 0.62], 0.022); kit.box(g, '#e0c08a', 0.1, 0.02, 0.2, 0, -0.15, s * 0.6); return { g, s } })
  const casks = [0, 1, 2].map(() => { const g = kit.live(story); kit.lathe(g, '#c08a4a', [[0, 0], [0.11, 0], [0.145, 0.13], [0.11, 0.26], [0, 0.26]], 0, 0, 0, 12); for (const y of [0.05, 0.18]) kit.disk(g, '#5b4334', 0.142, 0.025, 0, y, 0, 0.142, 14); return g })
  const warship = ship(kit, story, '#2f2a35', '#fff8e6', 2.4, 1); kit.box(warship, '#e2b04a', 1.55, 0.06, 0.84, -0.15, 0.06, 0); kit.box(warship, '#c8202f', 0.3, 0.18, 0.02, -1.05, 0.75, 0)
  const yacht = kit.live(story); { const b = kit.boat(yacht, 0, 0, { color: '#ffffff', len: 1.4, cabin: '' }); kit.rod(b, '#8a6a4a', [0.1, 0, 0], [0.1, 1.4, 0], 0.025); kit.cut(b, '#fff8e6', [[0.06, 0.25], [-0.6, 0.3], [0.06, 1.35]], 0.02) }
  const rescued = [doll(kit, story, '#23356b', { hair: '#8a8a8a', trousers: '#f4efe2' }), doll(kit, story, '#7fb0a0', { hair: '#b5642f', skirt: '#7fb0a0' }), doll(kit, story, '#ffd23f', { hair: '#e0b04a', skirt: '#ffd23f' })]
  const over = curve([[-6.8, 2.1], [-4.6, 3], [-2.6, 4.6], [-0.6, 6.4], [1.6, 7.9], [4, 8.9]]), pier = new T.Vector3(5, 0.2, 9.35), eye = kit.live(story)
  const hunt = curve([[6, 6.6], [4.4, 6.2], [3.4, 6.4], [2.3, 6.5]], 0), away = curve([[2.3, 6.5], [1.75, 6.7], [1.6, 7.5], [1.8, 9.2], [2.8, 11.2]], 0)
  /** farrom the rowing boat to the coordinates of the story. */
  const inStory = (v: T.Vector3) => story.worldToLocal(dinghy.localToWorld(v))
  secret('terje', story, {
    seconds: 13,
    cues: [
      ...[0, 1, 2, 3].map((i): [number, () => void] => [0.3 + i * 0.65, () => sound.hiss({ from: 700, to: 300, dur: 0.4, vol: 0.08 })]),
      ...[3, 3.3, 3.6].map((s): [number, () => void] => [s + 0.3, () => sound.note(48, { voice: 'wood', vol: 0.2 })]),
      [5.4, () => { sound.hiss({ from: 500, to: 70, dur: 0.7, vol: 0.3 }); sparks.burst(spot(warship, 0.2, 0.4, 0.5), { n: 18, colors: ['#ffffff', '#d8d4cc'], gravity: -0.3, up: 0.7, size: 0.1 }) }],
      [5.8, () => splash(spot(dinghy, 0.3, 0.1, 0.4), 34)],
      [6.3, () => sound.tune('57 53 50:2', { voice: 'glass', bpm: 100 })],
      [8.6, () => { sound.hiss({ from: 400, to: 900, dur: 1.6, vol: 0.14 }); splash(spot(yacht, 0.4, 0, 0.2), 20) }],
      [11, () => sound.tune('60:.5 64:.5 67:.5 72:2', { voice: 'glass', bpm: 130 })],
    ],
    play(t) {
      const later = t >= 8.2 && t < 12.7, meet = 0.62; story.updateWorldMatrix(true, false)
      // Out, the barrels, half the way home. Then years pass.
      const k = t < 3 ? ramp(t, 0, 2.9) : t < 8.2 ? lerp(1, meet, ramp(t, 4.1, 5.5)) : later ? lerp(0.2, 0.55, ramp(t, 8.3, 9.9)) - 0.18 * ramp(t, 11, 12.7) : 0
      sail(dinghy, over, k, (t > 3.8 && t < 8.2) || t > 11 && t < 12.7)
      if (t < 8 && t > 4.2 && t < 4.6) dinghy.rotation.y -= 0.6 * hop(t, 4.2, 4.6)
      dinghy.position.y = 0.03 * Math.sin(t * 4) 
      dinghy.rotation.x = 0.16 * boing(t, 5.8, 11, 2)
      // Taken: he has to follow in the wake of the warship.
      const wake = away.getPointAt(Math.max(0, ramp(t, 7.3, 8.4) - 0.4)), tow = t < 8.2 ? ramp(t, 7.55, 8.1) : 0, taken = t < 8.2 ? ramp(t, 8, 8.2) : 0
      if (tow) { dinghy.position.x = lerp(dinghy.position.x, wake.x, tow); dinghy.position.z = lerp(dinghy.position.z, wake.z, tow) }
      size(dinghy, 1 - taken); if (t >= 8.2 && t < 8.5) size(dinghy, part(t, 8.2, 8.5)); if (t > 12.5) size(dinghy, t < 12.7 ? 1 - part(t, 12.5, 12.7) : part(t, 12.7, 12.95))
      size(grey, later ? 1 : 0)
      const row = hold(t, 0.1, 0.3, 2.7, 2.9) + hold(t, 4.1, 4.3, 5.4, 5.6) + hold(t, 8.3, 8.5, 9.7, 9.9) + hold(t, 11.1, 11.3, 12.4, 12.6)
      oars.forEach(({ g, s }) => { g.rotation.y = 0.55 * Math.sin(t * 9.6) * row; g.rotation.x = s * -0.22 * Math.cos(t * 9.6) * row })
      terje.g.rotation.x = 0; terje.armL.rotation.x = terje.armR.rotation.x = -1.25 - 0.35 * Math.sin(t * 9.6) * row; terje.head.rotation.x = 0.35 * hold(t, 6, 6.4, 7.4, 7.6)
      const up = hold(t, 5.9, 6.2, 7.3, 7.6); terje.armL.rotation.z = -1 * up; terje.armR.rotation.z = up; if (up) terje.armL.rotation.x = terje.armR.rotation.x = lerp(-1.25, -2.4, up)
      dinghy.updateMatrixWorld()
      casks.forEach((g, i) => {
        const j = part(t, 3 + i * 0.3, 3.35 + i * 0.3), seat = inStory(new T.Vector3(0.42 - (i === 1 ? 0.02 : 0) - (i === 2 ? 0.22 : 0), 0.13, (i - 1) * 0.0 + (i === 0 ? -0.11 : i === 1 ? 0.13 : 0)))
        const quay = pier.clone().add(new T.Vector3(i * 0.32 - 0.1, 0, (i % 2) * 0.25)), drop = part(t, 5.8 + i * 0.12, 6.4 + i * 0.12), sink = ramp(t, 6.4 + i * 0.12, 7 + i * 0.1)
        g.position.lerpVectors(quay, seat, j); g.position.y += 0.7 * hop(j, 0, 1); g.rotation.set(0, 0, 0)
        if (drop > 0) { const fall = inStory(new T.Vector3(0.62 - i * 0.12, 0, [-0.62, 0.62, 0.95][i])); g.position.lerp(fall, drop); g.position.y = lerp(0.13, -0.02, drop) + 0.6 * hop(drop, 0, 1) - 0.4 * sink; g.rotation.z = drop * 1.3 }
        size(g, t >= 8.2 ? (t > 12.7 ? part(t, 12.7, 12.95) : 0) : 1 - (drop > 0 ? sink : 0)); if (t >= 8.2) { g.position.copy(quay); g.rotation.set(0, 0, 0) }
      })
      const come = ramp(t, 4.2, 5.8), leave = ramp(t, 7.3, 8.4)
      sail(warship, leave > 0 ? away : hunt, leave > 0 ? leave : come); size(warship, t > 0 ? part(t, 4.1, 4.5) * (1 - ramp(t, 8, 8.5)) : 0)
      yacht.position.set(0.9, -0.05 - 0.25 * ramp(t, 10.8, 12), 7.2); yacht.rotation.set(-0.5 - 0.15 * Math.sin(t * 5), 0.5, 0.18 * Math.sin(t * 4)); size(yacht, t > 0 ? 1.15 * part(t, 8.2, 8.6) * (1 - ramp(t, 11.6, 12.4)) : 0)
      rescued.forEach((g, i) => {
        const j = part(t, 9.9 + i * 0.3, 10.35 + i * 0.3), from = yacht.position.clone().add(new T.Vector3(-0.22 + i * 0.24, 0.16, 0.22 - i * 0.12)), to = inStory(new T.Vector3([0.38, -0.4, -0.58][i], 0.12, [0, 0.07, -0.1][i]))
        g.position.lerpVectors(from, to, j); g.position.y += 0.45 * hop(j, 0, 1); g.rotation.y = 0.3
        size(g, t > 0 ? [1.2, 1.15, 0.8][i] * part(t, 8.3, 8.6) * (1 - ramp(t, 12.4, 12.7)) : 0)
      })
      eye.position.copy(dinghy.position); eye.position.y = 0.4; if (t > 8.2 && t < 12.7) eye.position.lerp(yacht.position, 0.6); eye.updateMatrixWorld()
    },
    idle(t) { dinghy.position.y = 0.03 * Math.sin(t * 1.5) },
    focus: 0.35 * far, look: eye, photo: 5.6,
  })
}
