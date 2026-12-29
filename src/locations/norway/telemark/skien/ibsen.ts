// Ibsen in Skien: a duck in an attic, a boy with puppets, and a mother on a roof.
import * as T from 'three'
import { TAU, boing, dice, hold, hop, lerp, part, ramp } from '@/engine/ease'
import type { P2, P3 } from '@/engine/kit'
import type { World3D } from '@/engine/world'
import { doll, limb } from '../../more-romsdal/parts'

type Cue = [number, () => void]
const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z)

/** The farm at Venstøp. Half of its roof opens like a lid. */
export function duckAttic({ kit, root, sound, sparks, secret }: World3D, [x, z]: P2, turn: number) {
  const farm = kit.live(root, x, 0, z), W = 2.3, D = 1.1, H = 0.82, UP = 0.62, wall = '#f3ead6', roof = '#7a4a3e', wood = '#a9805a'; farm.rotation.y = turn
  kit.box(farm, '#8b8f9c', W + 0.08, 0.08, D + 0.08); kit.box(farm, wall, W, H, D, 0, 0.05, 0)
  for (const s of [-1, 1]) for (const [i, u] of [-0.86, -0.46, 0.46, 0.86].entries()) { kit.box(farm, '#6f8f9a', 0.27, 0.38, 0.03, u, 0.3, s * D / 2); kit.box(farm, (i + s) % 3 ? kit.window : kit.windowOff, 0.2, 0.31, 0.045, u, 0.335, s * D / 2) }
  kit.box(farm, '#6f8f9a', 0.32, 0.55, 0.04, 0, 0.06, D / 2); kit.box(farm, '#8a4638', 0.25, 0.5, 0.06, 0, 0.06, D / 2); kit.box(farm, '#8b8f9c', 0.44, 0.06, 0.2, 0, 0, D / 2 + 0.1)
  // The attic. Its floor, its gables and the back of the roof stay where they are.
  const y0 = H + 0.05, slope = Math.atan2(UP, D / 2), long = Math.hypot(UP, D / 2) + 0.12
  kit.box(farm, wood, W - 0.04, 0.03, D - 0.04, 0, y0, 0)
  for (const s of [-1, 1]) { const g = kit.cut(farm, wall, [[-D / 2, 0], [D / 2, 0], [0, UP]], 0.05, s * (W / 2 - 0.025), y0, 0); g.rotation.y = Math.PI / 2; kit.box(farm, s > 0 ? kit.window : kit.windowOff, 0.06, 0.18, 0.16, s * (W / 2 - 0.02), y0 + 0.14, 0) }
  const back = kit.group(farm, 0, y0 + UP, 0); back.rotation.x = -slope; kit.box(back, roof, W + 0.16, 0.05, long, 0, -0.01, -long / 2 + 0.02); kit.box(back, wood, W, 0.02, long - 0.1, 0, -0.03, -long / 2 + 0.02)
  const lid = kit.live(farm, 0, y0 + UP, 0); lid.rotation.x = slope; kit.box(lid, roof, W + 0.16, 0.05, long, 0, -0.01, long / 2 - 0.02); kit.box(lid, wood, W, 0.02, long - 0.1, 0, -0.03, long / 2 - 0.02)
  for (const u of [-0.6, 0.65]) kit.box(farm, '#9c5a48', 0.16, 0.42, 0.16, u, y0 + UP - 0.12, -0.12)
  // A forest, if you do not look too hard: last year's Christmas trees and the year's before that.
  const dry = ['#8a7a4a', '#7f7f4c', '#97804a']; for (const [i, [u, w, h]] of ([[-0.95, -0.2, 0.5], [-0.7, -0.05, 0.4], [-0.42, -0.24, 0.48], [0.5, -0.24, 0.46], [0.76, -0.1, 0.52], [0.98, 0.08, 0.36], [-0.98, 0.16, 0.3]] as P3[]).entries()) { const t = kit.spruce(farm, u, w, h, y0 + 0.03, { color: dry[i % 3] }); if (i % 2) kit.ball(farm, '#c8372d', 0.025, u + 0.06, y0 + h * 0.4, w + 0.1); t.rotation.z = 0.08 * (i % 3 - 1) }
  // The tub is low and stands under the ridge, or it would come through the roof when that is closed.
  const TZ = -0.02, tub = kit.group(farm, 0.05, y0 + 0.03, TZ); kit.disk(tub, '#8a5a36', 0.26, 0.17, 0, 0, 0, 0.3, 16); kit.ring(tub, '#5b5f6b', 0.285, 0.012, 0, 0.12, 0).rotation.x = Math.PI / 2; kit.disk(tub, '#5fb0cf', 0.27, 0.02, 0, 0.155, 0)
  // One wing in a bandage. The rest of it is in excellent health.
  const duck = kit.live(farm, 0.05, y0 + 0.2, TZ), body = kit.live(duck), head = kit.live(body, 0.12, 0.13, 0); kit.ball(body, '#9a7a56', 0.15, 0, 0.05, 0, 0.09, 0.1); kit.cone(body, '#7f6244', 0.05, 0.12, -0.12, 0.05, 0, 6).rotation.z = 1; kit.ball(body, '#c9b08a', 0.09, 0.07, 0.04, 0, 0.075, 0.08)
  kit.rod(body, '#9a7a56', [0.09, 0.07, 0], [0.12, 0.15, 0], 0.042); kit.ball(head, '#7f6244', 0.068, 0, 0.05, 0); kit.ball(head, '#f0a63a', 0.05, 0.08, 0.035, 0, 0.014, 0.034); for (const s of [-1, 1]) kit.ball(head, '#1f1a22', 0.012, 0.035, 0.07, s * 0.052)
  const wings = [-1, 1].map((s) => { const w = kit.live(body, 0, 0.09, s * 0.075); kit.ball(w, s > 0 ? '#fbf6ea' : '#7f6244', 0.1, -0.02, 0, s * 0.05, 0.02, 0.07); if (s > 0) kit.box(w, '#c8372d', 0.05, 0.012, 0.015, -0.02, 0.018, 0.06); return w })
  const old = doll(kit, farm, '#5a6a4c', { trousers: '#4a4038', hair: '#e6e6ea' }), aim = limb(kit, old, '#5a6a4c', 1, 0.13); kit.ball(old, '#e6e6ea', 0.06, 0, 0.375, 0.06, 0.05, 0.035); kit.disk(old, '#4c5a3c', 0.09, 0.05, 0, 0.5, -0.01); kit.rod(aim, '#4a3426', [-0.05, -0.08, 0.02], [-0.08, -0.42, 0], 0.018)
  const hare = kit.live(farm, 0.8, y0 + 0.03, 0.28); kit.ball(hare, '#c9b8a4', 0.075, 0, 0.06, 0, 0.06, 0.05); kit.ball(hare, '#c9b8a4', 0.045, 0.07, 0.11, 0); for (const s of [-1, 1]) kit.ball(hare, '#c9b8a4', 0.015, 0.05, 0.18, s * 0.02, 0.05); kit.ball(hare, '#ffffff', 0.025, -0.08, 0.07, 0)
  const lamp = kit.live(farm, 0, y0 + 0.5, 0.1), light = kit.halo(lamp, '#ffd08a', 2.6, 0, 0, 0.3, { always: true, strength: 0.4 })
  const at = (o: T.Object3D) => o.getWorldPosition(V(0, 0, 0))
  secret('duck', farm, {
    seconds: 10.5,
    cues: [[0.2, () => sound.glide(110, 210, { dur: 1.1, type: 'sawtooth', vol: 0.05 })], ...[1.8, 2.1, 5.2, 8.1].map((s, i): Cue => [s, () => { sound.glide(430 - 30 * (i % 2), 250, { dur: 0.14, type: 'sawtooth', vol: 0.08 }) }]), [2.6, () => { sound.hiss({ from: 700, to: 1700, dur: 0.4, vol: 0.16 }); sparks.burst(at(duck), { n: 22, colors: ['#9fdcf0', '#ffffff'], up: 1.1, speed: 0.6, size: 0.07 }) }], [3.2, () => sound.tune('62:1 65:.5 69:1 68:.5 65:1.5', { bpm: 170, voice: 'wood', vol: 0.12 })],
      [5.9, () => { sound.hiss({ from: 2600, to: 180, dur: 0.35, vol: 0.22 }); sound.note(33, { voice: 'wood', dur: 0.3, vol: 0.25 }); sparks.burst(farm.localToWorld(V(0.3, y0 + 0.4, 0.45)), { n: 16, colors: ['#ffffff', '#ffd24a', '#8a7a4a'], up: 0.5, speed: 1 }) }], [7, () => { sound.glide(300, 620, { dur: 0.5, type: 'triangle', vol: 0.06 }) }], [9.3, () => sound.glide(210, 100, { dur: 0.6, type: 'sawtooth', vol: 0.05 })], [10, () => sound.note(43, { voice: 'wood', dur: 0.3, vol: 0.2 })]],
    play(t) {
      const open = hold(t, 0.2, 1.5, 9.2, 10); lid.rotation.x = slope - 2.05 * open - 0.05 * boing(t, 1.5, 14, 4); light.material.opacity = 0.4 * open; duck.visible = old.visible = hare.visible = t > 0.3 && t < 9.9
      const swim = hold(t, 2.5, 3, 8.6, 9.1), a = t * 1.7, dive = hold(t, 4.2, 4.5, 5, 5.3), r = 0.11 * swim * (1 - dive)
      duck.position.set(0.05 + r * Math.cos(a), y0 + 0.2 + 0.22 * hop(t, 2.2, 2.6) + 0.012 * Math.sin(t * 5) * swim, TZ + r * Math.sin(a)); duck.rotation.y = lerp(-0.7 - 0.9 * Math.sin(t * 1.7) * swim, 0, dive)
      // A dive, tail in the air.
      body.rotation.z = -1.5 * hold(t, 4.3, 4.6, 5, 5.2) + 0.1 * Math.sin(t * 4) * swim; head.rotation.y = 0.8 * Math.sin(t * 2.2) * hold(t, 1.5, 1.8, 2.1, 2.3); wings.forEach((w, i) => (w.rotation.x = (i ? -1 : 1) * (0.9 * Math.abs(Math.sin(t * 15)) * (hold(t, 1.6, 1.8, 2.4, 2.8) + hold(t, 7.6, 7.8, 8.4, 8.6)))))
      // The old man comes up from the room below when there is headroom. The hunter gets the ceiling. The hare gets a new flat.
      const sneak = ramp(t, 3, 4.6), kick = hold(t, 5.9, 5.95, 6, 6.5); old.position.set(lerp(-0.78, -0.42, sneak) + lerp(0, -0.34, ramp(t, 8.2, 9)) - 0.08 * kick, y0 + 0.03 - 0.62 * (1 - hold(t, 0.75, 1.35, 9.1, 9.5)) + 0.02 * Math.abs(Math.sin(t * 9)) * hold(t, 3, 3.1, 4.5, 4.6), 0.36); if (t < 0.01 || t > 9.9) old.position.x = -0.78; old.rotation.y = Math.PI / 2 - 0.25; old.rotation.x = 0; old.scale.setScalar(0.92); aim.rotation.x = -1.5 * hold(t, 4.4, 4.9, 6.6, 7) - 0.45 * kick
      hare.position.set(lerp(0.8, 0.5, hold(t, 3.4, 4.2, 5.9, 6.3)), y0 + 0.03 + 0.12 * Math.abs(Math.sin(t * 7)) * (hold(t, 3.4, 3.5, 4.1, 4.2) + hold(t, 5.9, 6, 6.2, 6.3)) + 0.3 * hop(t, 5.9, 6.3), 0.28); hare.rotation.y = lerp(Math.PI, 0.3, ramp(t, 5.8, 6)) * (t < 9.9 ? 1 : 0) + (t < 9.9 ? 0 : Math.PI)
    },
    focus: 0.13, look: [0, 1.1, 0.25], photo: 5.1, walk: [[0, 0, 30], [1.8, -4, 36], [8.6, 5, 36], [10, 0, 30]],
  })
}

/** Henrik, about ten, presents: A Doll's House. Somewhat early. */
export function puppets({ kit, root, sound, sparks, act }: World3D, [x, z]: P2, turn: number) {
  const yard = kit.live(root, x, 0, z); yard.rotation.y = turn
  const red = '#b8332f', gold = '#e2b04a', wood = '#8a5a36'
  const booth = kit.live(yard); for (const s of [-1, 1]) { kit.box(booth, wood, 0.07, 1.3, 0.07, s * 0.55, 0, 0.12); kit.box(booth, wood, 0.05, 1.25, 0.05, s * 0.55, 0, -0.28) } kit.box(booth, '#2f5a8a', 1.12, 0.52, 0.06, 0, 0, 0.12); for (let i = -2; i < 3; i++) kit.ball(booth, gold, 0.04, i * 0.2, 0.26, 0.15, 0.04, 0.02); kit.box(booth, wood, 1.2, 0.05, 0.18, 0, 0.52, 0.12)
  kit.box(booth, '#e8d9b4', 1.06, 0.62, 0.03, 0, 0.56, -0.24); kit.box(booth, '#7f9d8a', 1.06, 0.12, 0.035, 0, 0.56, -0.235); kit.cut(booth, red, [[-0.62, 0], [0.62, 0], [0.5, 0.18], [0, 0.34], [-0.5, 0.18]], 0.07, 0, 1.22, 0.13); kit.ball(booth, gold, 0.07, 0, 1.37, 0.17, 0.07, 0.02); for (let i = -3; i < 4; i++) kit.cone(booth, gold, 0.05, 0.1, i * 0.17, 1.13, 0.17, 5).rotation.x = Math.PI
  const drapes = [-1, 1].map((s) => { const d = kit.live(booth, s * 0.52, 0.57, 0.1); for (let i = 0; i < 4; i++) kit.disk(d, i % 2 ? '#c8443c' : red, 0.075, 0.64, -s * (0.05 + i * 0.13), 0, 0, 0.065, 8); return d })
  // Nora, her husband, and a door that everybody will talk about.
  const frame = kit.group(booth, 0.3, 0.57, -0.12); for (const s of [-1, 1]) kit.box(frame, '#5b3a2a', 0.03, 0.44, 0.04, s * 0.13, 0, 0); kit.box(frame, '#5b3a2a', 0.29, 0.03, 0.04, 0, 0.43, 0); const door = kit.live(frame, 0.115, 0, 0); kit.box(door, '#e9e2d2', 0.23, 0.42, 0.022, -0.115, 0, 0); kit.ball(door, gold, 0.018, -0.19, 0.2, 0.018)
  const nora = doll(kit, booth, '#3f7fae', { skirt: '#3f7fae', hair: '#c98a3a' }), torvald = doll(kit, booth, '#2b2d38', { hair: '#4a3426' }); kit.ball(torvald, '#4a3426', 0.05, 0, 0.39, 0.075, 0.018, 0.02); const beg = [-1, 1].map((s) => limb(kit, torvald, '#2b2d38', s)), wave = limb(kit, nora, '#3f7fae', 1); kit.box(wave, '#7a4e2f', 0.1, 0.08, 0.05, 0.02, -0.25, 0)
  // He stands on a high stool behind it, leans over the top and holds the strings.
  const HIGH = 1.24, boy = doll(kit, booth, '#4a6a8a', { hair: '#3a2a22', trousers: '#5a4a3a' }); kit.box(booth, wood, 0.44, 0.05, 0.28, 0, HIGH - 0.05, -0.44); for (const s of [-1, 1]) { for (const q of [-1, 1]) kit.rod(booth, wood, [s * 0.24, 0, -0.44 + q * 0.16], [s * 0.18, HIGH - 0.04, -0.44 + q * 0.1], 0.02); kit.rod(booth, wood, [s * 0.21, 0.6, -0.57], [s * 0.21, 0.6, -0.31], 0.014) }
  const strings = [torvald, nora].map((p, i) => ({ p, s: i ? 1 : -1, arm: limb(kit, boy, '#4a6a8a', i ? 1 : -1, 0.26), lines: [-1, 1].map((q) => { const g = kit.live(booth); kit.rod(g, '#6b5a4a', [0, 0, 0], [0, 1, 0], 0.005); return { g, q } }) })), from = V(0, 0, 0), to = V(0, 0, 0), hand = V(0, 0, 0), DOWN = V(0, -1, 0), UP = V(0, 1, 0)
  const folk = ([[-0.62, 1.12, '#a8503c', '#a8503c', '#d9b06a'], [-0.18, 1.28, '#5f7a4a', '', '#e6e6ea'], [0.3, 1.24, '#8a5a8a', '#6a4a7a', '#7a4a2a'], [0.72, 1.06, '#d9a441', '', '#8a5a36']] as [number, number, string, string, string][]).map(([u, w, coat, skirt, hair], i) => { const o = kit.live(yard, u, 0, w - 0.1), p = doll(kit, o, coat, { skirt: skirt || undefined, hair, hat: i === 1 ? '#3a3440' : undefined }), arms = [-1, 1].map((s) => limb(kit, p, coat, s)); o.rotation.y = Math.PI - u * 0.6; p.scale.setScalar(i === 3 ? 0.8 : 1.05); return { o, p, arms } })
  const tears = Array.from({ length: 4 }, () => { const g = kit.live(booth); kit.ball(g, '#7fd0f0', 0.022); return g })
  act('venstop', yard, {
    seconds: 10,
    cues: [[0.3, () => sound.tune('67:.5 67:.5 72:1.5', { bpm: 230, voice: 'wood', vol: 0.14 })], [1.1, () => sound.hiss({ from: 900, to: 1500, dur: 0.6, vol: 0.09 })], [2, () => sound.tune('76:.5 79:.5 77:.5 74:.5 76:1', { bpm: 190, voice: 'glass', vol: 0.08 })], [3.6, () => sound.tune('55:.5 54:.5 53:.5 52:1', { bpm: 190, voice: 'brass', vol: 0.06 })], [5, () => sound.glide(320, 430, { dur: 0.5, type: 'sawtooth', vol: 0.035 })], [6.1, () => { sound.note(31, { voice: 'wood', dur: 0.5, vol: 0.4 }); sound.hiss({ from: 500, to: 90, dur: 0.35, vol: 0.3 }); sparks.burst(booth.localToWorld(V(0.3, 0.8, 0.1)), { n: 14, colors: ['#e8d9b4', '#ffffff'], up: 0.6, speed: 0.8, size: 0.06 }) }], ...Array.from({ length: 9 }, (_, i): Cue => [7.4 + i * 0.16, () => sound.hiss({ from: 2200, to: 900, dur: 0.06, vol: 0.09 })]), [8, () => sound.tune('72:.5 76:.5 79:1.5', { bpm: 220, voice: 'brass', vol: 0.07 })]],
    play(t) {
      const open = hold(t, 1, 1.7, 8.8, 9.5), bang = boing(t, 6.1, 26, 3.5); drapes.forEach((d) => { d.scale.x = lerp(1, 0.26, open) }); booth.rotation.z = 0.05 * bang; booth.rotation.x = 0.04 * bang
      const on = t > 0.9 && t < 9.5, go = ramp(t, 3.4, 5.3), out = part(t, 5.3, 5.8)
      nora.visible = on && t < 6.05; nora.position.set(lerp(0, 0.3, go), 0.57 + 0.03 * Math.abs(Math.sin(t * 8)) * (hold(t, 1.8, 2, 3, 3.2) + hold(t, 3.4, 3.6, 5.2, 5.6)), lerp(-0.07, -0.2, out)); nora.rotation.y = lerp(lerp(-0.6, 1, ramp(t, 3.2, 3.6)), Math.PI, ramp(t, 4.9, 5.3)); nora.scale.set(0.82, 0.82, 0.82); wave.rotation.z = 0.3 + 1.6 * hold(t, 2, 2.3, 2.9, 3.2)
      torvald.visible = on; torvald.position.set(-0.27, 0.57 - 0.1 * ramp(t, 6.3, 6.8), -0.07); torvald.rotation.y = 0.9 - 0.7 * ramp(t, 6.5, 6.9); torvald.scale.setScalar(0.82); beg.forEach((a, i) => a.rotation.set(-1.5 * hold(t, 3.8, 4.1, 6.4, 6.8), 0, (i ? 1 : -1) * 2.7 * hold(t, 6.9, 7.2, 8.7, 9)))
      tears.forEach((g, i) => { const k = ((t * 1.3 + i / 4) % 1), s = hold(t, 6.8, 7, 8.6, 8.9); g.visible = s > 0.1; const q = i % 2 ? 1 : -1; g.position.set(-0.25 + q * (0.05 + 0.13 * k), 0.83 + 0.35 * k * (1 - k) - 0.25 * k * k, 0.09 + 0.05 * k) })
      door.rotation.y = -1.7 * ramp(t, 4.7, 5.2) * (1 - part(t, 5.98, 6.1)) + 0.12 * Math.abs(bang)
      boy.position.set(0, HIGH + 0.09 * Math.abs(Math.sin(t * 7)) * hold(t, 7.4, 7.6, 8.9, 9.2), -0.42)
      strings.forEach(({ p, s, arm, lines }, i) => { from.set(s * 0.085, 0.325, 0).add(boy.position); to.set(p.position.x, from.y - 0.02 + 0.04 * Math.sin(t * 6 + i * 2) * open, -0.12).sub(from).normalize(); arm.quaternion.setFromUnitVectors(DOWN, to); hand.set(s * 0.02, -0.28, 0).applyQuaternion(arm.quaternion).add(from); lines.forEach(({ g, q }) => { g.visible = p.visible; g.position.set(q * 0.04, 0.43, 0).applyQuaternion(p.quaternion).add(p.position); to.copy(hand).sub(g.position); g.scale.y = to.length(); g.quaternion.setFromUnitVectors(UP, to.normalize()) }) })
      folk.forEach(({ o, p, arms }, i) => { o.position.y = 0.17 * hop(t, 6.12, 6.5) + 0.05 * Math.abs(Math.sin(t * 9 + i)) * hold(t, 7.5, 7.7, 8.8, 9.1); p.rotation.z = (i % 2 ? 1 : -1) * 0.09 * hold(t, 2, 2.4, 5, 5.4); const clap = hold(t, 7.3, 7.5, 8.9, 9.2), fright = hold(t, 6.1, 6.2, 6.8, 7.1); arms.forEach((a, n) => a.rotation.set(-1.4 * clap, 0, (n ? 1 : -1) * (2.6 * fright - 0.45 * clap * (0.5 + 0.5 * Math.sin(t * 20))))) })
    },
    focus: 0.14, look: [0.02, 1, 0.1], photo: 5.2, walk: [[0, 0, 24], [2, 6, 20], [8, -6, 20], [10, 0, 24]],
  })
}

/** The bronze Ibsen in his park, and the one who really wrote the lines. */
export function peersMother({ kit, root, sound, sparks, secret }: World3D, [x, z]: P2) {
  const park = kit.live(root, x, 0, z), bronze = '#6f7f63', dark = '#5c6b54', coat = '#7a3f4a'
  kit.box(park, '#a9a5a0', 0.62, 0.16, 0.62, 0, 0, 0.1); kit.box(park, '#b9b4ad', 0.46, 0.5, 0.46, 0, 0.16, 0.1); { const s = kit.sign(park, 'IBSEN', 0.12, 0, 0.44, 0.335, { bg: '#b9b4ad', ink: '#3a3a3a' }); s.scale.set(0.95, 1, 1) }
  const man = kit.live(park, 0, 0.66, 0.1); for (const s of [-1, 1]) kit.box(man, dark, 0.11, 0.26, 0.13, s * 0.065, 0, 0); kit.lathe(man, bronze, [[0, 0], [0.18, 0], [0.16, 0.14], [0.15, 0.3], [0.11, 0.4], [0, 0.43]], 0, 0.17, 0, 14); kit.box(man, dark, 0.012, 0.3, 0.02, 0, 0.2, 0.158)
  const head = kit.live(man, 0, 0.6, 0); kit.ball(head, bronze, 0.13, 0, 0.1, 0); for (const s of [-1, 1]) { kit.ball(head, '#93a184', 0.07, s * 0.12, 0.08, 0.01, 0.11, 0.07); kit.ball(head, '#2f3a30', 0.016, s * 0.045, 0.12, 0.12) } kit.ball(head, '#93a184', 0.055, 0, 0.0, 0.07, 0.05, 0.045); for (const s of [-1, 1]) kit.ring(head, '#3f4a3c', 0.034, 0.006, s * 0.045, 0.12, 0.127)
  const hat = kit.live(head, 0, 0.2, 0); kit.disk(hat, dark, 0.19, 0.022); kit.disk(hat, dark, 0.125, 0.2, 0, 0.02, 0, 0.135)
  const book = [-1, 1].map((s) => { const a = kit.live(man, s * 0.15, 0.5, 0); kit.rod(a, bronze, [0, 0, 0], [s * 0.03, -0.25, 0.03], 0.045); kit.ball(a, bronze, 0.045, s * 0.03, -0.28, 0.03); return a }), pad = kit.live(book[0], 0.04, -0.3, 0.05), pen = kit.live(book[1], -0.03, -0.31, 0.03); kit.box(pad, '#fbf6ea', 0.17, 0.02, 0.13); kit.box(pad, '#8a4638', 0.18, 0.012, 0.14, 0, -0.012, 0); kit.rod(pen, '#ffffff', [0, 0, 0], [0.05, 0.13, 0], 0.012)
  // A mill house with grass on the roof. Not everybody up there is there by choice.
  const hut = kit.group(park, 1.12, 0, -0.55); hut.rotation.y = -0.25; for (let i = 0; i < 4; i++) kit.box(hut, i % 2 ? '#8a5a3a' : '#7a4e32', 0.98 - 0.02 * i, 0.16, 0.86 - 0.02 * i, 0, i * 0.16, 0); kit.cut(hut, '#7a4e32', [[-0.49, 0], [0.49, 0], [0, 0.32]], 0.84, 0, 0.64, 0); for (const s of [-1, 1]) { const r = kit.box(hut, '#7fae4f', 0.68, 0.1, 1.02, s * 0.27, 0.76, 0); r.rotation.z = -s * 0.578 } for (let i = 0; i < 9; i++) kit.ball(hut, i % 3 ? '#ffffff' : '#ffd24a', 0.025, -0.42 + 0.1 * i, 1.09 - Math.abs(-0.42 + 0.1 * i) * 0.62, 0.35 - 0.7 * dice(i, 4)); kit.box(hut, '#3b2a20', 0.24, 0.42, 0.04, 0, 0.02, 0.43); kit.box(hut, kit.window, 0.14, 0.14, 0.03, 0.3, 0.3, 0.43)
  const seat = kit.live(park, 1.1, 0.98, -0.35), mum = doll(kit, seat, coat, { skirt: '#4a4a66', hair: '#e6e6ea', scarf: '#3f5f8a' }), fists = [-1, 1].map((s) => limb(kit, mum, coat, s)); mum.scale.setScalar(1.1); kit.rod(fists[1], '#8a5a36', [0.02, -0.17, 0], [0.02, -0.42, 0.04], 0.013); kit.box(mum, '#ffffff', 0.13, 0.12, 0.02, 0, 0.06, 0.12)
  const peer = doll(kit, park, '#3f7a4a', { trousers: '#e0c98a', hair: '#e0a94a' }), swing = [-1, 1].map((s) => limb(kit, peer, '#3f7a4a', s)); kit.box(peer, '#c8372d', 0.05, 0.12, 0.02, 0, 0.18, 0.1); peer.scale.setScalar(1.1)
  const shoe = kit.live(park); kit.box(shoe, '#4a3426', 0.13, 0.05, 0.06); kit.box(shoe, '#4a3426', 0.05, 0.08, 0.06, -0.04, 0.03, 0); const lines = Array.from({ length: 5 }, () => { const g = kit.live(park); kit.box(g, '#fbf6ea', 0.17, 0.22, 0.008, 0, -0.11, 0); for (let j = 0; j < 4; j++) kit.box(g, '#5b5f6b', 0.11 - 0.03 * (j % 2), 0.012, 0.012, 0, 0.06 - j * 0.045, 0); return g })
  kit.box(park, '#8a5a36', 0.6, 0.04, 0.18, 0.85, 0.18, 0.88); for (const s of [-0.22, 0.22]) kit.box(park, '#4a4e5a', 0.03, 0.18, 0.16, 0.85 + s, 0, 0.88); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; kit.ball(park, ['#e2554a', '#ffd24a', '#ffffff'][i % 3], 0.05, Math.cos(a) * 0.48, 0.05, 0.1 + Math.sin(a) * 0.48) }
  secret('mother', park, {
    seconds: 10.5,
    cues: [...[0.4, 0.8, 1.1].map((s, i): Cue => [s, () => sound.glide(480 + i * 60, 700, { dur: 0.16, type: 'sawtooth', vol: 0.045 })]), [1.2, () => sound.tune('76:.5 78:.5 80:.5 83:.5 81:.5 80:.5 78:.5 76:.5', { bpm: 280, voice: 'wood', vol: 0.12 })], [3.4, () => sound.glide(90, 130, { dur: 1.1, type: 'sawtooth', vol: 0.07 })], [4.7, () => sound.note(84, { voice: 'glass', dur: 0.8, vol: 0.09 })], ...Array.from({ length: 10 }, (_, i): Cue => [5.2 + i * 0.17, () => sound.hiss({ from: 3000, to: 2300, dur: 0.07, vol: 0.06 })]), [6.7, () => sound.glide(300, 820, { dur: 0.5, vol: 0.06 })],
      [7.3, () => { sound.note(47, { voice: 'bell', dur: 1.6, vol: 0.24 }); sound.note(54, { voice: 'bell', dur: 1.2, vol: 0.12 }); sparks.burst(head.getWorldPosition(V(0, 0, 0)).add(V(0, 0.25, 0)), { n: 14, colors: ['#ffd24a', '#ffffff'], up: 0.8, speed: 0.8 }) }], [9.2, () => sound.glide(130, 90, { dur: 0.6, type: 'sawtooth', vol: 0.06 })]],
    play(t) {
      const angry = hold(t, 0.2, 0.5, 9.3, 9.9), turn = hold(t, 3.4, 4.6, 9.2, 9.9), write = hold(t, 5, 5.2, 6.8, 7)
      seat.position.y = 0.98 + 0.06 * Math.abs(Math.sin(t * 10)) * angry * (t < 6.6 ? 1 : 0.4); mum.rotation.y = lerp(-0.35, -0.75, angry); fists[1].rotation.set((-2.3 + 0.55 * Math.sin(t * 14)) * angry * (1 - hold(t, 6.5, 6.7, 7.1, 7.4)) - 2.8 * hold(t, 6.4, 6.6, 6.7, 7), 0, 0.2); fists[0].rotation.set(-1.9 * angry, 0, -0.3 - 0.4 * Math.sin(t * 12) * angry)
      // Off to the party, round the poet and away.
      const k = part(t, 1.1, 4.4), a = lerp(-0.5, Math.PI * 1.2, k), away = part(t, 4.2, 5); peer.visible = t > 1 && t < 5; peer.position.set(Math.cos(a) * 0.85 * (1 + away), 0.09 * Math.abs(Math.sin(t * 9)), 0.25 + Math.sin(a) * 0.7 * (1 + away)); peer.rotation.y = -a; peer.rotation.z = 0.15 * Math.sin(t * 9); peer.scale.setScalar(Math.max(0.01, 1.1 * hold(t, 1, 1.25, 4.6, 5))); swing.forEach((s, i) => s.rotation.set(0, 0, (i ? 1 : -1) * (2 + 0.6 * Math.sin(t * 9 + i * 2))))
      head.rotation.y = 1.75 * turn * (1 - write) + 0.3 * write; head.rotation.x = 0.35 * write; hat.position.y = 0.2 + 0.34 * hop(t, 7.3, 7.9); hat.rotation.z = 0.5 * hop(t, 7.3, 7.9) - 0.16 * hold(t, 7.8, 7.95, 9.2, 9.6)
      const up = hold(t, 4.6, 5, 8.7, 9.2); book[0].rotation.set(-1.25 * up, 0, 0.35 * up); book[1].rotation.set(-1.25 * up + 0.08 * Math.sin(t * 26) * write, 0, -0.35 * up + 0.1 * Math.sin(t * 19) * write); pad.visible = pen.visible = up > 0.2; pad.rotation.x = 1.1 * up
      lines.forEach((g, i) => { const s = part(t, 5.5 + i * 0.27, 7 + i * 0.27); g.visible = s > 0 && s < 1; g.position.set(-0.2 - 0.75 * s - 0.1 * i * s, 1 + 0.45 * Math.sin(s * 3) * (0.7 + 0.3 * dice(i)) - 1.02 * s * s, 0.42 + 0.3 * s * (dice(i, 2) - 0.3)); g.rotation.set(0.4 * Math.sin(t * 5 + i), 0.5 * Math.sin(t * 4 + i * 2), 0.8 * Math.sin(t * 3 + i)) })
      const f = part(t, 6.7, 7.3), d = part(t, 7.3, 7.9); shoe.visible = t > 6.7 && t < 9.4; shoe.position.set(lerp(1.15, 0.05, f) - 0.35 * d, lerp(1.45, 1.58, f) + 0.35 * f * (1 - f) + 0.5 * d * (1 - d) - 1.54 * d * d, lerp(-0.3, 0.1, f) + 0.5 * d); shoe.rotation.z = 9 * (f + d); shoe.scale.setScalar(Math.max(0.01, 1.2 * (1 - ramp(t, 9, 9.35))))
    },
    focus: 0.13, look: [0.45, 1, 0], photo: 6.2, walk: [[0, -6, 18], [4, 4, 18], [7, 10, 20], [10.4, -6, 18]],
  })
}
