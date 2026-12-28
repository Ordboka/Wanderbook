// The hills and beaches north of Bodø: an emperor who may not have been there, and sand of the wrong colour.
import * as T from 'three'
import { TAU, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { P2, P3 } from '@/engine/kit'
import type { World3D } from '@/engine/world'

interface Tools extends Pick<World3D, 'kit' | 'sound' | 'sparks'> {
  root: T.Object3D
  seen(g: T.Object3D, k: number, size?: number): void
  over(p: T.Object3D, x: number, y?: number, z?: number): T.Vector3
  bold: string
  /** How high the lowland lies. */
  G: number
}
type Cue = [number, () => void]

/** Keiservarden: was he here, or not? */
export function keiser({ kit, root, sound, sparks, act, seen, over, bold, G }: Tools & Pick<World3D, 'act'>) {
  const hill = kit.live(root, 3.7, G - 0.05, -14.9), TOP = 1.75; hill.rotation.y = (-150 * Math.PI) / 180
  // A hill with a flat top, broad enough for an orchestra.
  kit.lathe(hill, '#8a9a5e', [[2.35, 0], [2.0, 0.35], [1.7, 0.75]], 0, 0, 0, 11); kit.lathe(hill, '#8d918b', [[1.72, 0.72], [1.5, 1.15], [1.38, 1.45]], 0, 0, 0, 11); kit.lathe(hill, '#9a9d92', [[1.4, 1.43], [1.25, TOP], [0, TOP]], 0, 0, 0, 11); kit.disk(hill, '#a3ab7c', 1.12, 0.02, 0, TOP, 0, 1.12, 11)
  // The staircase of 2016.
  const step = (k: number): P3 => [lerp(-1.9, -0.75, k), lerp(0.38, TOP + 0.02, k), lerp(1.35, 0.62, k)]
  for (let i = 0; i < 15; i++) { const [x, y, z] = step(i / 14); kit.box(hill, i % 2 ? '#c9c6bb' : '#b9b6ab', 0.34, 0.16, 0.16, x, y - 0.13, z).rotation.y = 0.55 }
  const cairn = kit.group(hill, 0.55, TOP, -0.35); for (const [i, [r, y]] of [[0.3, 0], [0.26, 0.14], [0.21, 0.28], [0.16, 0.41], [0.1, 0.53]].entries()) kit.disk(cairn, i % 2 ? '#8b8f92' : '#a5a8a8', r, 0.15, 0.02 * Math.sin(i * 4), y, 0, r * 0.88, 7)
  // The emperor: white uniform, eagle helmet, and the moustache.
  const kaiser = kit.person(hill, 0, 0, 0, { coat: '#f4f1e8', trousers: '#2b3350', hair: '#4a3626', size: 1.4 }); kit.ball(kaiser.head, '#33302f', 0.1, 0, 0.12, 0, 0.075); kit.cone(kaiser.head, '#f5c93e', 0.02, 0.12, 0, 0.18, 0, 6); kit.box(kaiser.g, '#f5c93e', 0.12, 0.03, 0.03, 0, 0.27, 0.085)
  for (const s of [-1, 1]) kit.tube(kaiser.head, '#4a3626', [[0, 0.035, 0.09], [s * 0.05, 0.03, 0.085], [s * 0.085, 0.085, 0.07]], 0.013)
  const snapper = kit.person(hill, 0, 0, 0, { coat: '#6a5a48', trousers: '#33302f', hat: '#8a6a4c', size: 1.3 }), camera = kit.live(hill, -0.45, TOP, 0.62); kit.box(camera, '#5b3b28', 0.17, 0.15, 0.15, 0, 0.42, 0); kit.rod(camera, '#8a6a4c', [0, 0.44, -0.07], [0.02, 0.44, -0.13], 0.04); for (const [x, z] of [[-0.12, 0.08], [0.12, 0.08], [0, -0.12]]) kit.rod(camera, '#8a6a4c', [0, 0.42, 0], [x, 0, z], 0.013)
  // The picture shows the cairn very well.
  const photo = kit.live(hill, 0, TOP + 1.35, 0.4); kit.box(photo, '#fffaf0', 0.95, 0.72, 0.02, 0, -0.36, -0.02); kit.box(photo, '#c9b48f', 0.83, 0.54, 0.02, 0, -0.22, -0.01); kit.cut(photo, '#7a6a52', [[-0.4, 0], [0.4, 0], [0.4, 0.13], [-0.4, 0.17]], 0.02, 0, -0.215, 0.005); kit.cut(photo, '#4f4334', [[-0.13, 0], [0.13, 0], [0.05, 0.27], [-0.05, 0.27]], 0.02, 0.1, -0.08, 0.012); kit.sign(photo, '18??', 0.13, 0, -0.29, 0.0, { bg: '#fffaf0', font: bold })
  const band = ['#22202b', '#7a2f3a', '#22202b', '#2f5f58'].map((c, i) => kit.person(hill, 0, 0, 0, { coat: c, trousers: '#22202b', hat: ['#c8372d', '#f2c230', '#2f8fd0', '#ffffff'][i], size: 1.25 }))
  const bows = band.map((p, i) => {
    const cello = i > 1, f = kit.live(p.g, cello ? 0 : -0.07, cello ? 0.12 : 0.33, cello ? 0.17 : 0.1); f.rotation.z = cello ? 0 : 1.2; kit.ball(f, '#b0662b', cello ? 0.1 : 0.05, 0, 0, 0, cello ? 0.14 : 0.075, 0.03); kit.rod(f, '#4a3020', [0, 0.05, 0], [0, cello ? 0.34 : 0.2, 0], 0.012)
    const b = kit.live(f, 0, cello ? 0.02 : 0, 0.05); kit.rod(b, '#f1ead8', [-0.17, 0, 0], [0.17, 0, 0], 0.009); return b
  })
  const sun = kit.live(hill); kit.ball(sun, kit.lit('#ffb84a'), 0.4); kit.halo(sun, '#ff9a3a', 2.8, 0, 0, 0, { strength: 0.6, always: true })
  act('keiser', hill, {
    seconds: 12,
    cues: [...Array.from({ length: 7 }, (_, i): Cue => [0.4 + i * 0.33, () => sound.note(i % 2 ? 45 : 43, { voice: 'wood', dur: 0.08, vol: 0.16 })]), [2.7, () => sound.tune('67:.5 67:.5 72:2', { bpm: 220, voice: 'brass', vol: 0.09 })], [4.2, () => { sound.hiss({ from: 5000, to: 1200, dur: 0.3, vol: 0.2 }); sparks.burst(over(hill, -0.45, TOP + 0.6, 0.5), { n: 24, colors: ['#ffffff', '#fff3c0'], up: 0.8, speed: 1.2, size: 0.07 }) }], [5, () => sound.tune('60 63', { bpm: 220, voice: 'wood', vol: 0.14 })], [7.1, () => sound.tune('67:1 71:.5 74:.5 79:1.5 78:.5 76:1 74:1 71:.5 74:.5 67:2', { bpm: 200, voice: 'organ', vol: 0.08 })], [7.2, () => sound.tune('43:2 50:2 48:2 50:2 43:3', { bpm: 200, voice: 'brass', vol: 0.04 })]],
    play(t) {
      const on = t > 0, climb = part(t, 0.3, 2.6), pose = ramp(t, 2.6, 3), fade = ramp(t, 4.25, 4.6)
      const [sx, sy, sz] = step(Math.min(1, climb)); seen(kaiser.g, on ? ramp(t, 0.1, 0.35) * (1 - fade) : 0, 1.4)
      kaiser.g.position.set(lerp(sx, 0.05, pose), sy + 0.03 * Math.abs(Math.sin(t * 9)) * (climb < 1 ? 1 : 0), lerp(sz, -0.15, pose)); kaiser.g.rotation.y = lerp(2.1, -0.35, ramp(t, 2.8, 3.2)); kaiser.walk(t * 10, climb < 1 || (pose > 0 && pose < 1) ? 0.7 : 0); kaiser.armR.rotation.x = -1.3 * hold(t, 3.1, 3.4, 4.2, 4.3); kaiser.armL.rotation.z = -0.9 * hold(t, 3.1, 3.4, 4.2, 4.3); kaiser.head.rotation.x = -0.25 * pose
      seen(snapper.g, on ? hold(t, 1.4, 1.8, 6.3, 6.7) : 0, 1.3); snapper.g.position.set(-0.55, TOP, 0.88); snapper.g.rotation.y = lerp(Math.PI - 0.6, 0.2, ramp(t, 4.6, 5)); snapper.armR.rotation.x = -1.2 * hold(t, 3.4, 3.7, 4.4, 4.7); snapper.armL.rotation.z = -1.3 * hold(t, 5.1, 5.4, 6, 6.3); snapper.armR.rotation.z = 1.3 * hold(t, 5.1, 5.4, 6, 6.3); snapper.head.rotation.z = 0.3 * hold(t, 5.1, 5.4, 6, 6.3)
      seen(camera, on ? hold(t, 1.5, 1.8, 6.3, 6.7) : 0)
      seen(photo, on ? pop(part(t, 4.6, 5)) * (1 - ramp(t, 6.4, 6.8)) : 0); photo.rotation.z = -0.05 + 0.03 * Math.sin(t * 4)
      // Whoever was here or not: at midnight there is a concert.
      const play = hold(t, 7, 7.3, 10.6, 11); band.forEach((p, i) => { seen(p.g, on ? hold(t, 6.4 + i * 0.12, 6.8 + i * 0.12, 11.1, 11.6) : 0, 1.25); p.g.position.set(-0.75 + i * 0.42, TOP, 0.35 + 0.18 * (i % 2 ? 0 : 1)); p.g.rotation.y = 0.35 - i * 0.22; p.g.rotation.z = 0.07 * Math.sin(t * 3.1 + i) * play; p.head.rotation.z = 0.2 * Math.sin(t * 3.1 + i) * play; p.armR.rotation.x = -1.2; p.armL.rotation.x = -1.3; bows[i].position.x = 0.09 * Math.sin(t * (i > 1 ? 5 : 9) + i) * play })
      const d = part(t, 6.6, 11.4); sun.visible = d > 0 && d < 1; sun.position.set(lerp(-3.1, 3.1, d), TOP + 0.55 + 1.7 * (2 * d - 1) ** 2, -1.9); sun.scale.setScalar(Math.max(0.01, hold(t, 6.6, 7.1, 10.9, 11.4)))
    },
    focus: 0.122, look: [0, TOP + 0.75, 0], photo: 5.4,
  })
}

/** Mjelle: the sea paints a beach, and a seal gets dressed up. */
export function mjelle({ kit, root, sound, sparks, secret, seen, over, G, FACE }: Tools & Pick<World3D, 'secret'> & { FACE: number }) {
  const beach = kit.live(root, -4.15, 0, -17.05); beach.rotation.y = FACE + 0.5; beach.scale.setScalar(1.3)
  const bay = (k: number): P2[] => [[-1.5, -0.55], [-0.6, -0.35], [0.5, -0.4], [1.5, -0.6], [1.45, 0.05 + 0.35 * k], [0.6, 0.35 + 0.45 * k], [-0.5, 0.4 + 0.4 * k], [-1.4, 0.1 + 0.35 * k]]
  kit.area(beach, '#f0e3cc', bay(1), { y: 0, h: 0.17 })
  // Dunes behind, up to the grass.
  kit.area(beach, '#e8d9b8', [[-1.35, -1.25], [1.45, -1.2], [1.3, -0.42], [0.4, -0.28], [-0.6, -0.26], [-1.4, -0.45]], { h: 0.27 }); kit.area(beach, '#dccd9f', [[-1.3, -1.5], [1.4, -1.5], [1.25, -0.72], [0.2, -0.58], [-0.7, -0.62], [-1.3, -0.8]], { h: 0.39 })
  for (let i = 0; i < 16; i++) kit.cone(beach, i % 2 ? '#9fb35c' : '#b9bf72', 0.035, 0.17, -1.15 + i * 0.155, 0.36, -0.95 + 0.25 * dice(i, 5), 4)
  // Red sand in stripes. They come with the waves.
  const stripe = (z: number, w: number, c: string, h: number) => { const g = kit.live(beach), n = 9; kit.area(g, c, [...Array.from({ length: n }, (_, i): P2 => { const x = lerp(-w, w, i / (n - 1)); return [x, z + 0.09 * Math.sin(x * 3 + z) - 0.07 - 0.12 * x * x * 0.4] }), ...Array.from({ length: n }, (_, i): P2 => { const x = lerp(w, -w, i / (n - 1)); return [x, z + 0.09 * Math.sin(x * 3 + z + 0.3) + 0.07 + 0.03 * dice(i, z) - 0.12 * x * x * 0.4] })], { y: 0.16, h, soft: true }); return g }
  const red = [stripe(0.56, 1.05, '#8f3a63', 0.018), stripe(0.34, 1.15, '#b0506f', 0.02), stripe(0.12, 1.1, '#7d3560', 0.022), stripe(-0.1, 1.0, '#c0708a', 0.019)]
  for (const [x, z, a] of [[-1.55, 0.15, 0.24], [1.6, 0.05, 0.28], [1.35, 0.5, 0.15], [-1.35, 0.55, 0.13]]) kit.ball(beach, '#7f868a', a, x, 0.12, z, a * 0.8)
  const wave = kit.live(beach); { const sea = new T.MeshStandardMaterial({ color: '#6fcbd6', transparent: true, opacity: 0.62, roughness: 0.3, depthWrite: false }); kit.area(wave, sea, [[-1.45, 0], [-0.7, -0.12], [0, 0.02], [0.8, -0.1], [1.45, 0], [1.4, 0.9], [-1.4, 0.9]], { h: 0.03 }); for (let i = 0; i < 13; i++) kit.ball(wave, '#ffffff', 0.05 + 0.03 * dice(i, 2), -1.35 + i * 0.225, 0.03, 0.02 - 0.09 * Math.sin(i * 1.7) ** 2, 0.03) }
  const kid = kit.person(beach, 0.62, 0.17, 0.02, { coat: '#f2c230', trousers: '#2f6fb0', hat: '#e4573d', size: 0.95, turn: -0.7 }), singer = kit.person(beach, -0.4, 0.17, -0.05, { coat: '#4a6f9a', trousers: '#33405a', hair: '#5a4030', size: 1.2, turn: 0.35 })
  const guitar = kit.live(singer.g, 0, 0.24, 0.12); guitar.rotation.z = -1.2; kit.ball(guitar, '#d98a2b', 0.085, 0, 0, 0, 0.11, 0.03); kit.ball(guitar, '#d98a2b', 0.065, 0, 0.09, 0, 0.07, 0.028); kit.ball(guitar, '#3a2318', 0.025, 0, 0.02, 0.022, 0.025, 0.012); kit.rod(guitar, '#5b3b28', [0, 0.1, 0], [0, 0.36, 0], 0.014)
  const castle = kit.live(beach, 0.25, 0.17, 0.12); for (const [x, z, h] of [[-0.12, 0, 0.2], [0.12, 0, 0.2], [0, 0.09, 0.14], [0, -0.06, 0.3]]) { kit.disk(castle, '#a8466b', 0.075, h, x, 0, z, 0.065, 9); kit.cone(castle, '#7d3560', 0.075, 0.1, x, h, z, 9) }
  const seal = kit.live(beach); kit.ball(seal, '#7f8b92', 0.32, -0.05, 0.13, 0, 0.13, 0.14); kit.ball(seal, '#8b979e', 0.15, 0.22, 0.24, 0, 0.17, 0.12); kit.ball(seal, '#94a0a6', 0.1, 0.32, 0.42, 0, 0.095, 0.095); kit.ball(seal, '#22202b', 0.024, 0.415, 0.42, 0); for (const s of [-1, 1]) { kit.ball(seal, '#1a1820', 0.02, 0.38, 0.455, s * 0.055); kit.ball(seal, '#6d7880', 0.09, 0.12, 0.06, s * 0.14, 0.025, 0.06); kit.ball(seal, '#6d7880', 0.09, -0.36, 0.12, s * 0.06, 0.03, 0.04) }
  const gems = Array.from({ length: 9 }, () => { const g = kit.live(beach); kit.mesh(g, new T.OctahedronGeometry(0.05), kit.lit('#d42a55')); return g }), v = new T.Vector3()
  const WASH = [0.9, 2.5, 4.1]
  secret('mjelle', beach, {
    seconds: 11,
    cues: [[0.2, () => sound.tune('60:1 64:.5 67:.5 65:1 64:1 62:2', { bpm: 150, voice: 'wood', vol: 0.11 })], ...WASH.map((s): Cue => [s, () => sound.hiss({ from: 400, to: 1400, dur: 1.2, vol: 0.16 })]), [4.2, () => sound.tune('60:1 64:.5 67:.5 72:1 71:1 67:2', { bpm: 150, voice: 'wood', vol: 0.11 })], [6, () => sound.tune('84 88 91', { bpm: 300, voice: 'glass', vol: 0.09 })], ...gems.map((_, i): Cue => [6.3 + i * 0.12 + 0.6, () => sound.note(79 + [0, 2, 4, 7, 9, 12, 14, 16, 19][i], { voice: 'glass', dur: 0.12, vol: 0.06 })]), [8.4, () => { sound.glide(300, 480, { dur: 0.2, type: 'sawtooth', vol: 0.05 }); sound.glide(280, 460, { dur: 0.2, type: 'sawtooth', vol: 0.05, delay: 0.3 }); sparks.burst(over(seal, 0.3, 0.5, 0), { n: 14, colors: ['#ff6a8f', '#ffffff'], up: 1, speed: 0.6, size: 0.05 }) }]],
    play(t) {
      const on = t > 0
      // Three waves. Each takes the white sand along, and leaves the red.
      let w = 0; WASH.forEach((s) => (w = Math.max(w, Math.sin(Math.PI * part(t, s, s + 1.5)))))
      wave.visible = w > 0.01; wave.position.set(0, 0.15 + 0.035 * w, lerp(1.15, 0.02, w))
      red.forEach((g, i) => { const s = WASH[Math.min(2, i)] + 0.8; const k = on ? ramp(t, s, s + 0.6) * (1 - ramp(t, 10, 10.6)) + ramp(t, 10.5, 10.95) * (i < 2 ? 1 : 0) : i < 2 ? 1 : 0; g.visible = k > 0.01 && (on || i < 2); g.scale.set(lerp(0.2, 1, k), Math.max(0.05, k), 1); if (on && t < s && i < 2) { g.visible = true; g.scale.set(1 - ramp(t, 0.2, 0.8) * 0.98, Math.max(0.05, 1 - ramp(t, 0.2, 0.8)), 1) } })
      kid.armL.rotation.x = kid.armR.rotation.x = -1.1 - 0.4 * Math.sin(t * 13) * hold(t, 5.2, 5.5, 6, 6.2); kid.g.position.y = 0.17 + 0.14 * Math.abs(Math.sin(t * 8)) * hold(t, 8.4, 8.6, 9.7, 10); kid.g.rotation.y = lerp(-0.7, -1.4, hold(t, 5, 5.3, 9.6, 10)); if (!on) kid.armL.rotation.x = kid.armR.rotation.x = 0
      singer.g.rotation.z = 0.06 * Math.sin(t * 3) * hold(t, 0.1, 0.4, 9.4, 9.9); singer.armR.rotation.x = -1 + 0.3 * Math.sin(t * 12) * hold(t, 0.1, 0.4, 9.4, 9.9); singer.armL.rotation.x = -1.2; singer.head.rotation.x = -0.2 * hold(t, 0.2, 0.6, 9.4, 9.9)
      seen(castle, on ? pop(part(t, 5.2, 6)) * (1 - ramp(t, 9.9, 10.4)) : 0)
      // Somebody has been watching from the water, and likes jewellery.
      const come = ramp(t, 4.4, 6.4) * (1 - ramp(t, 9.6, 10.6)); seal.visible = on && t > 4.4 && t < 10.6; seal.position.set(lerp(0.9, -0.2, come), lerp(-0.4, 0.17, ramp(come, 0.1, 0.6)) + 0.03 * Math.abs(Math.sin(t * 9)) * (come > 0.4 && come < 0.98 ? 1 : 0), lerp(1.75, 0.62, come)); seal.rotation.set(0, lerp(1.7, -0.5, come), 0.1 * Math.sin(t * 5) * hold(t, 8.3, 8.6, 9.4, 9.7))
      seal.updateMatrix()
      gems.forEach((g, i) => { const k = part(t, 6.3 + i * 0.12, 6.9 + i * 0.12), a = (i / 9) * TAU; g.visible = k > 0 && seal.visible && t < 10.4; v.set(0.25 + 0.115 * Math.cos(a) * 1.05, 0.31 - 0.05 * Math.cos(a), 0.14 * Math.sin(a)).applyMatrix4(seal.matrix); g.position.set(lerp(0.25, v.x, k), lerp(0.45, v.y, k) + 0.6 * hop(k, 0, 1), lerp(0.12, v.z, k)); g.rotation.set(t * 3 + i, t * 2, 0) })
    },
    focus: 0.113, look: [0, 1.0, 0.2], photo: 8.7,
  })
  void G
}
