// The small things in Molde: eight stories to find.
import * as T from 'three'
import { TAU, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { World3D } from '@/engine/world'
import { doll, face, limb, rowboat, show } from '../parts'
import { birch as birchAt, site } from './land'

type Cue = [number, () => void]
type Ids = 'jazz' | 'maiden' | 'plug' | 'merz' | 'birch' | 'whale' | 'ladysea' | 'warmwind'
const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z)
export const PEOPLE = 0.62
/** Turns an arm so that its hand points at a spot, in the coordinates of its owner. */
const down = new T.Vector3(0, -1, 0)
export const reach = (arm: T.Object3D, x: number, y: number, z: number) => arm.quaternion.setFromUnitVectors(down, V(x, y, z).sub(arm.position).normalize())
export const rosy = ['#e2304a', '#ff8fb0', '#ffd9e0', '#e2304a', '#ffb43a']

/** The ferry to Vestnes: the same at both ends, so it never has to turn. Points along +x. */
export function ferry({ kit }: Pick<World3D, 'kit'>, p: T.Object3D) {
  const g = kit.live(p), hull = '#f2f5f6'
  kit.area(g, '#26333f', [[-0.95, 0], [-0.72, -0.25], [0.72, -0.25], [0.95, 0], [0.72, 0.25], [-0.72, 0.25]], { y: -0.06, h: 0.13, soft: false })
  for (const s of [-1, 1]) { kit.box(g, hull, 1.36, 0.14, 0.05, 0, 0.07, s * 0.215); kit.box(g, kit.window, 0.8, 0.06, 0.012, 0, 0.12, s * 0.243) }
  kit.box(g, '#5d646c', 1.6, 0.012, 0.38, 0, 0.066, 0)
  kit.box(g, hull, 0.95, 0.12, 0.46, 0, 0.22, 0); kit.box(g, kit.window, 0.96, 0.05, 0.47, 0, 0.255, 0); kit.box(g, '#2f7fb8', 0.97, 0.018, 0.475, 0, 0.215, 0)
  kit.box(g, hull, 0.3, 0.12, 0.36, 0, 0.34, 0); kit.box(g, kit.window, 0.31, 0.055, 0.37, 0, 0.385, 0); kit.rod(g, '#dfe6ea', [0, 0.46, 0], [0, 0.66, 0], 0.012)
  return g
}

export function secrets({ kit, root, sound, sparks, secret }: World3D<Ids>) {
  const at = (x: number, y: number, z: number, size = 1) => { const g = kit.live(root, x, y, z); g.scale.setScalar(size); return g }
  const from = (g: T.Object3D, x: number, y: number, z: number) => g.localToWorld(V(x, y, z))

  // ---------- Moldejazz, on the quay below the market square ----------
  {
    const gig = at(site.torget.x + 0.32, 0.27, site.torget.z - 0.34, 0.82)
    kit.box(gig, '#6b4a35', 1.3, 0.12, 0.7); kit.cut(gig, '#2f4a6e', [[-0.68, 0], [0.68, 0], [0.62, 0.6], [0.3, 0.92], [-0.3, 0.92], [-0.62, 0.6]], 0.06, 0, 0.1, -0.36); for (let i = 0; i < 7; i++) kit.ball(gig, kit.lit('#ffe08a'), 0.03, -0.54 + i * 0.18, 0.72 + 0.16 * Math.sin((i / 6) * Math.PI), -0.29)
    kit.halo(gig, '#ffcf7a', 2.6, 0, 0.6, 0.3, { strength: 0.5 }); for (const s of [-1, 1]) { kit.box(gig, '#22242e', 0.14, 0.4, 0.14, s * 0.76, 0, 0.1); kit.ball(gig, '#59626b', 0.05, s * 0.76, 0.28, 0.17, 0.05, 0.02) }
    const trio = [['#1f2a44', '#1b1a22', -0.42], ['#8c3a34', '', 0.02], ['#f4f1ea', '#c8372d', 0.42]].map(([c, hat, x]) => kit.person(gig, x as number, 0.12, 0.02, { coat: c as string, hat: (hat as string) || undefined, size: 1.05 }))
    const horn = kit.live(trio[0].g, 0, 0.37, 0.09); kit.rod(horn, '#f2c14a', [0, 0, 0], [0, 0, 0.24], 0.016); kit.cone(horn, '#f2c14a', 0.06, 0.09, 0, 0, 0.31, 12).rotation.x = -Math.PI / 2; kit.ring(horn, '#f2c14a', 0.04, 0.01, 0, -0.035, 0.12).rotation.y = Math.PI / 2
    const bass = kit.live(gig, 0.03, 0.12, 0.17); bass.rotation.z = 0.17; kit.ball(bass, '#a4552e', 0.11, 0, 0.13, 0, 0.13, 0.05); kit.ball(bass, '#a4552e', 0.08, 0, 0.29, 0, 0.09, 0.045); kit.rod(bass, '#3b2a26', [0, 0.3, 0.03], [0, 0.62, 0], 0.016)
    kit.disk(gig, '#e2453a', 0.1, 0.13, 0.42, 0.12, 0.24); kit.disk(gig, '#f7f5ee', 0.095, 0.01, 0.42, 0.25, 0.24); const cymbal = kit.live(gig, 0.6, 0.45, 0.2); kit.disk(cymbal, '#f2c14a', 0.09, 0.01); kit.rod(gig, '#8d929c', [0.6, 0.12, 0.2], [0.6, 0.45, 0.2], 0.01)
    for (const a of [trio[2].armL, trio[2].armR]) kit.rod(a, '#e9cf8f', [0, -0.13, 0.01], [0, -0.28, -0.05], 0.008)
    const roses = Array.from({ length: 10 }, (_, i) => { const x = -1.02 + i * 0.226, g = kit.live(gig, x, 0, 0.6 - 0.25 * Math.abs(x) ** 3 + 0.05 * (i % 2)), c = rosy[i % 5]; kit.rod(g, '#4f8f4a', [0, 0, 0], [0, 0.34, 0], 0.016); kit.ball(g, '#4f8f4a', 0.05, 0.05, 0.16, 0, 0.02, 0.03); kit.ball(g, c, 0.09, 0, 0.38, 0, 0.075); kit.ball(g, '#ffffff', 0.03, 0, 0.445, 0.01, 0.015); for (let k = 0; k < 5; k++) kit.ball(g, c, 0.055, Math.cos(k * 1.257) * 0.07, 0.385, Math.sin(k * 1.257) * 0.07, 0.05); return g })
    // The audience, at the sides so that nobody blocks the view.
    const crowd = [[-1.15, 0.6, '#c9554a'], [-0.92, 0.8, '#3f6fb0'], [-0.62, 0.94, '#f0c64f'], [0.62, 0.95, '#5a9a6a'], [0.86, 0.84, '#a05aa8'], [1.02, 0.64, '#e8e2d2']].map(([x, z, c], i) => { const d = doll(kit, gig, c as string, { hair: ['#6d4630', '#e2bd6b', '#2a2320'][i % 3], skirt: i % 2 ? undefined : (c as string) }); d.scale.setScalar(0.66); d.position.set(x as number, 0, z as number); face(d, -(x as number), -(z as number)); return d })
    const beat = [0.6, 1.1, 1.35, 1.85, 2.35, 2.6, 3.1, 3.6, 3.85, 4.6], riff = [67, 70, 72, 73, 72, 70, 67, 65, 67, 72]
    secret('jazz', gig, {
      seconds: 9,
      cues: [...beat.map((s, i): Cue => [s, () => sound.note(riff[i], { voice: 'brass', dur: i === 9 ? 1.1 : 0.28, vol: 0.11 })]), ...Array.from({ length: 14 }, (_, i): Cue => [0.6 + i * 0.5, () => { sound.note([36, 39, 41, 43][i % 4], { voice: 'wood', dur: 0.25, vol: 0.2 }); sound.hiss({ from: 5000, to: 4000, dur: 0.06, vol: 0.04 }) }]), [5.9, () => sound.tune('72:.6 70:.4 67:.6 65:.4 67:2', { bpm: 170, voice: 'brass', vol: 0.1 })], [7.7, () => { sound.hiss({ from: 900, to: 2200, dur: 1, vol: 0.1 }); sparks.burst(from(gig, 0, 1.1, 0.4), { n: 50, colors: rosy, up: 1.6, speed: 1.1, gravity: -0.6, life: 1.6, size: 0.07 }) }]],
      play(t) {
        // A rose opens for every note.
        const on = hold(t, 0.4, 0.7, 7.6, 8)
        roses.forEach((r, i) => { const k = pop(part(t, beat[i], beat[i] + 0.4)) * (1 - ramp(t, 8.2, 8.8)); r.scale.setScalar(0.4 + 0.75 * k); r.rotation.z = 0.16 * Math.sin(t * 6.28 + i) * on })
        trio.forEach((p, i) => { p.g.position.y = 0.12 + 0.025 * Math.abs(Math.sin(t * 6.28 + i)) * on; p.g.rotation.z = 0.07 * Math.sin(t * 3.14 + i) * on })
        crowd.forEach((d, i) => { d.position.y = 0.07 * Math.abs(Math.sin(t * 6.28 + i * 0.7)) * on; d.rotation.z = 0.12 * Math.sin(t * 3.14 + i) * on })
        const wail = hold(t, 4.5, 4.8, 5.6, 5.9); trio[0].g.rotation.x = -0.35 * wail; trio[0].armL.rotation.set(-1.85, 0, 0.5); trio[0].armR.rotation.set(-1.85, 0, -0.5)
        trio[1].armL.rotation.set(-2, 0, 0.1); trio[1].armR.rotation.set(-1.05 + 0.12 * Math.sin(t * 12.56) * on, 0, -0.45 - 0.2 * Math.sin(t * 12.56) * on)
        // Left stick on the drum, right stick on the cymbal.
        trio[2].armL.rotation.set(-1.1 - 0.45 * Math.max(0, Math.sin(t * 12.56)) * on, 0, 0.3); trio[2].armR.rotation.set(-1.85 - 0.4 * Math.max(0, -Math.sin(t * 12.56)) * on, 0, 0.4); cymbal.rotation.z = 0.2 * Math.sin(t * 12.56) * on
      },
      idle(t) { trio.forEach((p, i) => (p.g.rotation.z = 0.05 * Math.sin(t * 2 + i))); crowd.forEach((d, i) => (d.rotation.z = 0.05 * Math.sin(t * 2 + i))) },
      focus: 0.088, look: [0, 0.75, 0], walk: [[0, 2, 48], [9, 14, 46]], photo: 5,
    })
  }

  // ---------- the Rose Maiden in her fountain ----------
  {
    const g = at(site.townhall.x + 1.13, site.townhall.y, site.townhall.z - 0.12, 0.8), bronze = '#7d6a45'
    kit.disk(g, '#cfc8ba', 0.52, 0.32, 0, -0.27, 0); kit.disk(g, '#b3aea2', 0.42, 0.09, 0, 0.03, 0); kit.disk(g, kit.water('#4b9cba', '#b9e6ee'), 0.37, 0.1, 0, 0.03, 0)
    kit.disk(g, '#8f8a80', 0.09, 0.18, 0, 0.1, 0, 0.075)
    const girl = kit.live(g, 0, 0.28, 0); kit.lathe(girl, bronze, [[0, 0], [0.085, 0], [0.06, 0.16], [0.05, 0.22], [0.065, 0.3], [0.03, 0.36], [0, 0.37]], 0, 0, 0, 12); kit.ball(girl, bronze, 0.055, 0, 0.42, 0); kit.ball(girl, '#6b5a3a', 0.058, 0, 0.435, -0.018)
    for (const s of [-1, 1]) kit.rod(girl, bronze, [s * 0.06, 0.31, 0], [s * 0.045, 0.21, 0.1], 0.018)
    for (let i = 0; i < 9; i++) kit.ball(girl, i % 3 ? '#e0b04a' : '#f0cb70', 0.034, (dice(i, 1) - 0.5) * 0.15, 0.24 + 0.06 * dice(i, 2), 0.1 + 0.05 * dice(i, 3))
    const jets = Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * TAU, j = kit.live(g, Math.cos(a) * 0.29, 0.12, Math.sin(a) * 0.29); kit.cone(j, '#e6f6fa', 0.03, 1, 0, 0, 0, 6); kit.ball(j, '#ffffff', 0.04, 0, 0.98, 0, 0.05); return j })
    const real = Array.from({ length: 6 }, (_, i) => { const r = kit.live(g); kit.ball(r, rosy[i % 5], 0.06, 0, 0, 0, 0.05); for (let k = 0; k < 4; k++) kit.ball(r, rosy[i % 5], 0.04, Math.cos(k * 1.57) * 0.045, 0, Math.sin(k * 1.57) * 0.045, 0.035); return r })
    secret('maiden', g, {
      seconds: 6.5,
      cues: [[0.2, () => sound.tune('72:1 76:1 79:1 84:2 83:1 79:1 76:3', { bpm: 170, voice: 'glass', vol: 0.09 })], [3.6, () => { sound.hiss({ from: 2500, to: 900, dur: 0.9, vol: 0.07 }); sparks.burst(from(g, 0, 0.9, 0), { n: 40, colors: rosy, up: 1.3, speed: 0.8, gravity: 1.2, life: 1.6, size: 0.04 }) }]],
      play(t) {
        const on = hold(t, 0.2, 0.7, 5.6, 6.3)
        jets.forEach((j, i) => { const wave = t < 3.4 ? Math.max(0, Math.sin(t * 3.4 - i * 0.63)) : 0.9 + 0.1 * Math.sin(t * 20 + i * 2); j.scale.y = 0.12 + 0.5 * wave * on })
        girl.rotation.y = TAU * ramp(t, 0.6, 5.4)
        real.forEach((r, i) => { const k = part(t, 3.2 + i * 0.12, 4.9 + i * 0.12), a = i * 1.05 + 0.4; r.position.set(Math.cos(a) * 0.5 * k, 0.52 + 1.3 * k * (1 - k) * 1.4 - 0.43 * k, Math.sin(a) * 0.5 * k); show(r, hold(t, 3.2 + i * 0.12, 3.5 + i * 0.12, 5.8, 6.3)) })
      },
      idle(t) { jets.forEach((j, i) => (j.scale.y = 0.16 + 0.08 * Math.sin(t * 3 - i * 0.63))) },
      focus: 0.06, look: [0, 0.45, 0], photo: 4.2,
    })
  }

  // ---------- the ferry gets its lunch ----------
  {
    const q = at(site.ferry.x - 0.55, 0.26, site.ferry.z - 0.42), boat = ferry({ kit }, q); boat.position.set(0, -0.2, -1.02); boat.rotation.y = Math.PI / 2
    kit.box(q, '#6b727a', 0.44, 0.04, 0.4, 0, -0.03, 0.05)
    const mast = kit.group(q, 0.48, 0, 0.02); kit.box(mast, '#eef2f4', 0.16, 0.72, 0.16); kit.box(mast, '#69b26b', 0.17, 0.05, 0.17, 0, 0.62, 0)
    const cells = Array.from({ length: 5 }, (_, i) => { const c = kit.live(mast, 0, 0.09 + i * 0.1, 0.085); kit.box(c, kit.lit('#66e08a'), 0.1, 0.07, 0.02); return c }); kit.box(mast, '#26323c', 0.13, 0.52, 0.012, 0, 0.07, 0.08)
    const arm = kit.live(mast, 0, 0.56, 0); kit.rod(arm, '#f0a63a', [0, 0, 0], [0, 0, -0.75], 0.03); kit.box(arm, '#26323c', 0.08, 0.16, 0.08, 0, -0.14, -0.75); kit.tube(arm, '#26323c', [[0, 0.02, -0.05], [0.05, -0.14, -0.35], [0, -0.02, -0.7]], 0.014)
    kit.box(boat, '#69b26b', 0.13, 0.03, 0.12, -0.4, 0.34, 0.17)
    const cars = ['#d8483a', '#f0c64f', '#4d86b8'].map((c) => { const car = kit.car(q, c); car.scale.setScalar(0.5); car.rotation.y = -Math.PI / 2; return car })
    secret('plug', q, {
      seconds: 10,
      cues: [[0.9, () => sound.hiss({ from: 300, to: 700, dur: 0.6, vol: 0.05 })], [1.9, () => { sound.note(52, { voice: 'wood', dur: 0.3, vol: 0.2 }); sparks.burst(from(q, 0.3, 0.3, -0.6), { n: 16, colors: ['#66e08a', '#fff6dd'], size: 0.03, speed: 0.8 }) }], ...Array.from({ length: 5 }, (_, i): Cue => [2.4 + i * 0.5, () => sound.note(60 + [0, 4, 7, 12, 16][i], { voice: 'glass', dur: 0.4, vol: 0.12 })]), [6.2, () => sound.tune('55:1 55:2', { bpm: 120, voice: 'organ', vol: 0.07 })], [6.6, () => sound.hiss({ from: 400, to: 250, dur: 2, vol: 0.05 })]],
      play(t) {
        const plugged = hold(t, 0.8, 1.9, 5, 5.7), away = ramp(t, 6.2, 8) * (1 - ramp(t, 8.3, 9.8))
        arm.rotation.y = lerp(-0.35, 0.42, ramp(plugged, 0, 0.7)); arm.rotation.x = lerp(0.28, -0.36, ramp(plugged, 0.5, 1))
        cells.forEach((c, i) => show(c, t === 0 ? (i < 2 ? 1 : 0) : i === 0 ? 1 : i === 1 ? 1 : pop(part(t, 2.4 + i * 0.5, 2.7 + i * 0.5)) * (1 - ramp(t, 9, 9.6)))); boat.position.set(0, -0.2 + 0.012 * Math.sin(t * 5) * hold(t, 0, 1, 9, 10), -1.02 - 1.5 * away)
        cars.forEach((c, i) => { const k = ramp(t, 2.3 + i * 0.7, 4 + i * 0.7) - (t > 8 ? 1 : 0), on = t > 2.2 + i * 0.7 && t < 4.1 + i * 0.7; c.position.set(0, lerp(-0.12, 0.02, ramp(k, 0.3, 0.5)), lerp(-1.1, 0.8, k)); show(c, on ? 1 - ramp(t, 3.75 + i * 0.7, 4.05 + i * 0.7) : 0, 0.5) })
      },
      idle(t) { boat.position.y = -0.2 + 0.012 * Math.sin(t * 1.3) },
      focus: 0.1, look: [0.1, 0.2, -0.3], walk: [[0, 10, 48], [10, 24, 44]], photo: 4.8,
    })
  }

  // ---------- Kurt Schwitters in the hut on Hjertøya ----------
  {
    const g = at(site.hut.x, site.hut.y, site.hut.z, 0.8), stone = '#9a958b'
    // The hut is open at the front, so that everybody can see the walls.
    kit.box(g, stone, 0.95, 0.5, 0.08, 0, -0.03, -0.32); for (const s of [-1, 1]) kit.box(g, stone, 0.08, 0.5, 0.66, s * 0.45, -0.03, 0); kit.box(g, '#cbb58f', 0.88, 0.02, 0.62)
    for (let i = 0; i < 14; i++) kit.ball(g, i % 2 ? '#86827a' : '#aaa59a', 0.07, (dice(i, 1) - 0.5) * 0.9, dice(i, 2) * 0.42, -0.35, 0.05, 0.03)
    for (const s of [-1, 1]) kit.box(g, '#7fa652', 0.58, 0.06, 0.78, s * 0.25, 0.53, 0).rotation.z = -s * 0.42
    kit.cut(g, stone, [[-0.48, 0], [0.48, 0], [0, 0.2]], 0.06, 0, 0.45, -0.32)
    const kurt = doll(kit, g, '#3a4660', { hat: '#5a4636', hair: '#8a7a66' }), arms = [-1, 1].map((s) => limb(kit, kurt, '#3a4660', s)); kurt.scale.setScalar(0.8); kurt.position.set(0.72, 0, 0.32); kurt.rotation.y = -0.7
    const shears = kit.live(arms[1], 0.02, -0.2, 0.02), blades = [-1, 1].map((s) => { const b = kit.live(shears); kit.box(b, '#dfe6ea', 0.022, 0.2, 0.014, 0, -0.2, 0); kit.ring(b, '#c8372d', 0.03, 0.01, s * 0.02, 0.03, 0); return b })
    const pile = kit.group(g, 0.36, 0, 0.5); for (let i = 0; i < 7; i++) kit.box(pile, ['#f4efe2', '#e9c48f', '#d8dfe2'][i % 3], 0.2, 0.012, 0.15, 0.02 * Math.sin(i * 4), i * 0.013, 0).rotation.y = i
    const tones = ['#d8483a', '#f0c64f', '#2f6fa8', '#f4efe2', '#1f2430', '#69a77a', '#e79a86', '#cfd8dc']
    const bits = Array.from({ length: 20 }, (_, i) => { const b = kit.live(g), w = 0.1 + 0.1 * dice(i, 5), h = 0.08 + 0.1 * dice(i, 6); if (i % 5 === 0) kit.disk(b, tones[i % 8], w * 0.6, 0.012, 0, 0, 0, w * 0.6, 14).rotation.x = Math.PI / 2; else if (i % 5 === 1) kit.cut(b, tones[i % 8], [[-w, -h], [w, -h * 0.6], [0, h]], 0.012); else { kit.box(b, tones[i % 8], w * 1.5, h * 1.4, 0.012, 0, -h * 0.7, 0); if (i % 3 === 0) kit.box(b, '#1f2430', w, 0.015, 0.016, 0, 0, 0) } return b })
    // "Kommerz" on a scrap of an advert. Cut off the first half and you have his word for everything he made.
    const word = kit.live(g, 0.68, 0.63, 0.45), kom = kit.live(word, -0.22, 0, 0), merz = kit.live(word, 0.27, 0, 0); kit.sign(kom, 'KOM', 0.2, 0, 0, 0, { bg: '#f4efe2', ink: '#c8372d' }); kit.sign(merz, 'MERZ', 0.2, 0, 0, 0, { bg: '#f4efe2', ink: '#c8372d' })
    secret('merz', g, {
      seconds: 10,
      cues: [[0.3, () => sound.hiss({ from: 3000, to: 4500, dur: 0.3, vol: 0.05 })], ...[1.5, 1.8, 2.1].map((s): Cue => [s, () => { sound.note(92, { voice: 'wood', dur: 0.06, vol: 0.12 }); sound.hiss({ from: 6000, to: 5000, dur: 0.08, vol: 0.06 }) }]), ...Array.from({ length: 10 }, (_, i): Cue => [3.6 + i * 0.36, () => sound.note([60, 67, 63, 72, 58, 70, 65, 75, 61, 79][i], { voice: i % 2 ? 'wood' : 'glass', dur: 0.18, vol: 0.12 })]), [7.8, () => sound.tune('60:.5 67:.5 66:1.5', { bpm: 150, voice: 'brass', vol: 0.07 })]],
      play(t) {
        const up = hold(t, 0.2, 0.8, 3, 3.5); show(word, up); const drop = part(t, 2.1, 2.9); kom.position.set(-0.22 - 0.42 * drop, -0.41 * drop * drop, 0.2 * drop); kom.rotation.z = 1.6 * drop
        const lift = hold(t, 0.7, 1.2, 2.6, 3.1), snip = hold(t, 1.3, 1.5, 2.2, 2.5) + hold(t, 3.2, 3.5, 7, 7.4), s = 0.12 + 0.3 * Math.abs(Math.sin(t * 9)) * snip; blades[0].rotation.z = s; blades[1].rotation.z = -s; arms[1].rotation.x = lerp(-0.4 - 1.3 * snip, -2.7, lift); arms[0].rotation.x = lerp(-0.3 - 0.9 * snip, -2.4, lift)
        kurt.position.y = 0.06 * hop(t, 7.8, 8.2)
        bits.forEach((b, i) => {
          // Out of the pile, once round the room, and on to a wall.
          const k = ramp(t, 3.3 + i * 0.16, 4.7 + i * 0.16), a = i * 2.4 + 5 * (1 - k), side = i % 4 === 3, wall = side ? V(-0.395 + i * 0.001, 0.14 + 0.2 * dice(i, 3), -0.12 + 0.25 * dice(i, 4)) : V(-0.24 + 0.48 * dice(i, 3), 0.13 + 0.22 * dice(i, 4), -0.27 + i * 0.0015), air = V(0.1 + Math.cos(a) * 0.4, 0.26 + 0.3 * hop(k, 0, 1), 0.72 + Math.sin(a) * 0.2) // in front of the eaves
          b.position.copy(V(0.36, 0.1, 0.5).lerp(air, Math.min(1, k * 2.2)).lerp(wall, ramp(k, 0.5, 1))); b.rotation.set(0, side ? (Math.PI / 2) * k + 6 * (1 - k) : 6 * (1 - k), (dice(i, 8) - 0.5) * 1.2 + 4 * (1 - k)); show(b, Math.min(1, k * 8) * (1 - ramp(t, 9.2, 9.8)))
        })
      },
      focus: 0.072, look: [0.25, 0.36, 0.1], photo: 7.6,
    })
  }

  // ---------- the King's Birch ----------
  {
    const [x, z] = birchAt, g = at(x, site.birch.y, z, 0.9)
    kit.disk(g, '#8bbb68', 0.6, 0.1, 0, -0.08, 0); const stone = kit.group(g, 0.36, 0, 0.36); kit.cut(stone, '#8d9290', [[-0.12, 0], [0.12, 0], [0.1, 0.22], [0, 0.27], [-0.1, 0.2]], 0.07); kit.box(stone, '#c9b070', 0.13, 0.09, 0.01, 0, 0.09, 0.038)
    const tree = (h: number) => { const b = kit.live(g, 0, 0, -0.05); kit.rod(b, '#f1efe8', [0, 0, 0], [0.04, 1.05 * h, 0], 0.045 * h ** 0.5); for (let i = 0; i < 6; i++) kit.box(b, '#3b3a3a', 0.06, 0.014, 0.05, 0.004 + i * 0.006, (0.12 + i * 0.13) * h, 0.022); for (const [u, v, w, r] of [[0, 1.2, 0, 0.3], [0.24, 1.0, 0.05, 0.21], [-0.22, 1.04, -0.05, 0.22], [0.05, 0.98, 0.18, 0.18], [0.02, 1.42, 0, 0.18]]) kit.mesh(b, new T.IcosahedronGeometry(r * h, 1), '#9ac46a', u * h, v * h, w * h); return b }
    const trees = [tree(1), tree(1), tree(1)]
    const man = (coat: string, x: number, tall = 1) => { const d = doll(kit, g, coat, { hat: '#3a3f4a', trousers: coat, hair: '#8d8a86' }); d.position.set(x, 0, 0.14); d.userData.size = 0.78 * tall; return d }
    const haakon = man('#5b5a4c', 0.17, 1.12), olav = man('#6a6a58', -0.15), later = man('#2c3444', -0.38), third = man('#4a4038', -0.38)
    const plane = kit.live(g); kit.ball(plane, '#3b4048', 0.3, 0, 0, 0, 0.045, 0.045); kit.box(plane, '#3b4048', 0.12, 0.012, 0.72); kit.box(plane, '#3b4048', 0.06, 0.012, 0.22, -0.26, 0, 0); kit.box(plane, '#3b4048', 0.07, 0.1, 0.012, -0.26, 0, 0)
    secret('birch', g, {
      // The bombing of 1940: not for a party.
      solo: true,
      seconds: 15,
      cues: [[0.6, () => sound.hiss({ from: 140, to: 200, dur: 3.4, vol: 0.14 })], [1, () => sound.tune('41:4 40:4', { bpm: 130, voice: 'organ', vol: 0.06 })], [6, () => sound.hiss({ from: 900, to: 200, dur: 0.7, vol: 0.12 })], [7, () => sound.tune('60:1 64:1 67:1', { bpm: 150, voice: 'glass', vol: 0.09 })], [9.4, () => sound.hiss({ from: 500, to: 1400, dur: 1.4, vol: 0.14 })], [11, () => sound.tune('60:1 64:1 67:1 72:3', { bpm: 150, voice: 'glass', vol: 0.09 })]],
      play(t) {
        // Tree one falls in 1981, tree two in the storm of 1992. The third is the one that stands there.
        const falls = [ramp(t, 5.6, 6.4), ramp(t, 9.8, 10.5)], grow = [t === 0 ? 0 : 1, pop(part(t, 7, 8.4)), t === 0 ? 1 : pop(part(t, 11.2, 12.8))]
        trees.forEach((b, i) => { const f = falls[i] ?? 0; b.rotation.z = -1.5 * f * f; show(b, grow[i] * (1 - (i === 0 ? ramp(t, 6.5, 6.9) : i === 1 ? ramp(t, 10.6, 11) : 0))); if (f === 0) b.rotation.z = 0.05 * Math.sin(t * 9) * hold(t, 9.2, 9.6, 9.8, 9.9) })
        for (const [d, a, b, c, e] of [[haakon, 0.1, 0.5, 4.8, 5.3], [olav, 0.1, 0.5, 4.8, 5.3], [later, 6.7, 7.1, 9, 9.4], [third, 10.9, 11.3, 14.2, 14.8]] as [T.Group, number, number, number, number][]) show(d, hold(t, a, b, c, e), d.userData.size)
        haakon.rotation.y = -0.5 + 0.2 * Math.sin(t); olav.rotation.y = 0.5 + 0.25 * Math.sin(t * 1.2); haakon.rotation.x = olav.rotation.x = -0.12 * hold(t, 1.2, 1.8, 3.6, 4.2); later.rotation.y = third.rotation.y = 1.2; later.rotation.x = 0.3 * hold(t, 7, 7.4, 8, 8.4); third.rotation.x = 0.3 * hold(t, 11.2, 11.6, 12.2, 12.6)
        const k = part(t, 0.6, 4.2); plane.position.set(lerp(-3.4, 3.4, k), 2.1, lerp(0.6, -1, k)); plane.rotation.y = 0.23; plane.visible = k > 0 && k < 1
      },
      focus: 0.1, look: [0.1, 0.75, 0], walk: [[0, 30, 44], [15, 40, 40]], photo: 2.6,
    })
  }

  // ---------- the whale from the coat of arms ----------
  {
    const sea = at(-1.5, 0, 2.3), whale = kit.live(sea), body = '#3f5f78'
    const cask = kit.live(sea, 1.05, 0.05, 0.1);
    kit.lathe(cask, '#b07c4a', [[0.01, 0.02], [0.14, 0], [0.18, 0.12], [0.18, 0.2], [0.14, 0.33], [0.12, 0.33], [0.12, 0.27], [0, 0.27]], 0, -0.1, 0, 16); for (const y of [0.0, 0.16]) kit.ring(cask, '#59626b', 0.172, 0.014, 0, y, 0).rotation.x = Math.PI / 2
    kit.ball(whale, body, 0.5, 0, 0, 0, 0.21, 0.22); kit.ball(whale, '#dfe8ea', 0.4, 0.08, -0.05, 0, 0.17, 0.19); for (const s of [-1, 1]) { kit.ball(whale, '#ffffff', 0.035, 0.34, 0.06, s * 0.155); kit.ball(whale, '#1b1a22', 0.02, 0.36, 0.065, s * 0.178); kit.ball(whale, body, 0.12, 0.05, -0.06, s * 0.24, 0.02, 0.07) }
    kit.tube(whale, '#24384a', [[0.36, -0.02, 0.15], [0.47, -0.05, 0], [0.36, -0.02, -0.15]], 0.012)
    const tail = kit.live(whale, -0.42, 0.02, 0); kit.rod(tail, body, [0.06, 0, 0], [-0.24, 0.12, 0], 0.07); for (const s of [-1, 1]) kit.ball(tail, body, 0.1, -0.29, 0.15, s * 0.11, 0.025, 0.14)
    const spout = kit.live(whale, 0.12, 0.19, 0); kit.rod(spout, '#e6f6fa', [0, 0, 0], [0, 0.3, 0], 0.022); for (const s of [-1, 1]) kit.tube(spout, '#e6f6fa', [[0, 0.28, 0], [s * 0.08, 0.38, 0], [s * 0.17, 0.27, 0]], 0.018)
    const herring = Array.from({ length: 9 }, () => { const f = kit.live(sea); kit.ball(f, '#c3d3dc', 0.09, 0, 0, 0, 0.032, 0.02); kit.cone(f, '#8fa9b5', 0.035, 0.06, -0.08, 0, 0, 5).rotation.z = -Math.PI / 2; return f })
    const glad = rowboat(kit, sea, '#c8553d', 0.62); glad.position.set(1.62, 0.02, 0.32); const fisher = doll(kit, glad, '#f0c64f', { hat: '#f0c64f' }), fa = [-1, 1].map((s) => limb(kit, fisher, '#f0c64f', s)); fisher.scale.setScalar(0.62); fisher.position.set(-0.02, 0.05, 0); fisher.rotation.y = -Math.PI / 2
    secret('whale', sea, {
      seconds: 8.5,
      cues: [[0.4, () => sound.glide(110, 180, { dur: 1.1, vol: 0.1 })], ...Array.from({ length: 9 }, (_, i): Cue => [2.6 + i * 0.36, () => sound.note(72 + [0, 2, 4, 5, 7, 9, 11, 12, 16][i], { voice: 'wood', dur: 0.15, vol: 0.14 })]), [6.2, () => { sound.hiss({ from: 700, to: 2600, dur: 0.9, vol: 0.12 }); sparks.burst(from(sea, 0.4, 0.7, 0), { n: 34, colors: ['#e6f6fa', '#bfe4f2'], size: 0.045, up: 1.5 }) }]],
      play(t) {
        const chase = ramp(t, 0.6, 5.2) * (1 - ramp(t, 7.2, 8.4)); whale.position.set(lerp(-1.25, 0.05, chase), 0.02 + 0.05 * Math.sin(t * 5) * hold(t, 0.3, 0.8, 7.8, 8.4), 0.1); whale.rotation.z = 0.1 * Math.sin(t * 5 + 1) * hold(t, 0.3, 0.8, 7.8, 8.4); tail.rotation.z = 0.35 * Math.sin(t * 9) * hold(t, 0.3, 0.8, 7.8, 8.4); show(spout, t === 0 ? 0.6 : 0.6 + 0.5 * hold(t, 6, 6.3, 7, 7.4) + 0.08 * Math.sin(t * 12) * hold(t, 0.3, 0.8, 7.8, 8.4))
        // One leap each, and into the barrel.
        herring.forEach((f, i) => { const s = 2.4 + i * 0.36, k = part(t, s, s + 0.8), x0 = -0.35 + 0.1 * dice(i, 3) + 0.95 * ramp(t, 0.6, 5.2) * Math.min(1, part(t, 0.6, s) + 0.5), z0 = 0.1 + 0.34 * (dice(i, 4) - 0.5); f.position.set(lerp(x0, 1.05, k), k > 0 ? 0.06 + 0.75 * 4 * k * (1 - k) * 0.8 + 0.12 * k : 0.05 + 0.03 * Math.sin(t * 11 + i), lerp(z0, 0.1, k)); f.rotation.z = k > 0 ? 1.1 - 2.4 * k : 0.2 * Math.sin(t * 11 + i); show(f, t > 0 && k < 1 ? Math.min(1, t * 2) : 0) })
        cask.position.y = 0.05 + 0.02 * Math.sin(t * 4) * hold(t, 0.3, 0.8, 7.8, 8.4) - 0.05 * ramp(t, 3, 5.6) * (1 - ramp(t, 7.4, 8.4)); fa.forEach((a, i) => (a.rotation.x = -2.6 * hold(t, 2.6 + i * 0.1, 3, 7, 7.5) + 0.4 * Math.sin(t * 9 + i) * hold(t, 3, 3.3, 6.8, 7.1)))
      },
      idle(t) { whale.position.y = 0.02 + 0.035 * Math.sin(t * 1.4); tail.rotation.z = 0.2 * Math.sin(t * 1.8); cask.position.y = 0.05 + 0.015 * Math.sin(t * 1.7); spout.scale.setScalar(0.6 + 0.12 * Math.sin(t * 1.4)) },
      focus: 0.1, look: [0.3, 0.3, 0.1], walk: [[0, -32, 42], [8.5, -22, 38]], photo: 4.4,
    })
  }

  // ---------- Ibsen by the water ----------
  {
    const g = at(site.beach.x, site.beach.y, site.beach.z, 0.85)
    kit.area(g, '#d9cba6', [[-0.8, -0.05], [-0.3, -0.42], [0.4, -0.42], [0.8, -0.02], [0.4, 0.3], [-0.4, 0.3]], { y: -0.02, h: 0.03 }); for (let i = 0; i < 7; i++) kit.ball(g, '#8f8b84', 0.08, -0.75 + i * 0.26, 0, -0.42 - 0.05 * dice(i, 2), 0.05)
    const bench = kit.group(g, 0.45, 0, 0.1); bench.rotation.y = -2.5; kit.box(bench, '#6b4a35', 0.42, 0.03, 0.14, 0, 0.12, 0); kit.box(bench, '#6b4a35', 0.42, 0.12, 0.03, 0, 0.17, -0.07); for (const s of [-1, 1]) kit.box(bench, '#33394a', 0.03, 0.12, 0.12, s * 0.17, 0, 0)
    const henrik = kit.person(g, 0.45, 0.018, 0.1, { coat: '#22242e', trousers: '#22242e', hair: '#e8e6e0', size: 0.8, turn: -2.5 }), pen = henrik.armR; henrik.legL.rotation.x = henrik.legR.rotation.x = -1.45; reach(henrik.armL, -0.05, 0.24, 0.13)
    for (const s of [-1, 1]) kit.ball(henrik.head, '#e8e6e0', 0.045, s * 0.07, 0.04, 0.03, 0.065); kit.disk(henrik.head, '#1b1a22', 0.085, 0.2, 0, 0.12, -0.005); kit.disk(henrik.head, '#1b1a22', 0.13, 0.02, 0, 0.12, 0.01); kit.box(henrik.g, '#f6f1e2', 0.13, 0.012, 0.1, 0, 0.23, 0.14); kit.rod(pen, '#f6f1e2', [0.02, -0.14, 0.02], [0, -0.19, -0.03], 0.006)
    const ellida = doll(kit, g, '#4f8f8c', { skirt: '#3f7a7c', hair: '#a4552e' }), arms = [-1, 1].map((s) => limb(kit, ellida, '#4f8f8c', s)), shawl = kit.live(ellida, 0, 0.32, -0.07); kit.cut(shawl, '#dfe8ea', [[-0.08, 0], [0.08, 0], [0.12, -0.26], [-0.04, -0.3]], 0.015)
    const stranger = kit.live(g), sailor = doll(kit, stranger, '#1f2a44', { hat: '#1f2a44', hair: '#c8553d', skin: '#cfe0dd' }), eyes = [-1, 1].map((s) => { const e = kit.live(sailor, s * 0.036, 0.436, 0.086); kit.ball(e, kit.lit('#9ff5e6'), 0.024); return e }), call = limb(kit, sailor, '#1f2a44', 1); sailor.scale.setScalar(0.95)
    const rings = [0, 1].map(() => { const r = kit.live(g); kit.ring(r, '#dff2f5', 0.3, 0.012).rotation.x = Math.PI / 2; return r })
    secret('ladysea', g, {
      seconds: 11,
      cues: [[0.4, () => sound.hiss({ from: 300, to: 700, dur: 1.8, vol: 0.07 })], [2, () => sound.tune('57:2 60:1 59:3', { bpm: 100, voice: 'organ', vol: 0.06 })], [4.4, () => sound.tune('69:1 72:1 71:2', { bpm: 100, voice: 'glass', vol: 0.09 })], [7, () => sound.tune('64:1 60:1 57:3', { bpm: 110, voice: 'organ', vol: 0.06 })], [8.6, () => sound.hiss({ from: 700, to: 250, dur: 1.4, vol: 0.07 })], ...[9.2, 9.4, 9.6].map((s): Cue => [s, () => sound.note(90, { voice: 'wood', dur: 0.05, vol: 0.08 })])],
      play(t) {
        // He comes up from the fjord, she goes to the edge, thinks, and turns back. Somebody on the bench takes notes.
        const up = hold(t, 1.4, 3, 8.2, 9.6); stranger.position.set(-0.35, lerp(-0.85, -0.3, up), -0.95); stranger.visible = up > 0.01; stranger.rotation.y = 0.12; call.rotation.x = -1.7 * hold(t, 3.2, 4, 7.4, 8); eyes.forEach((e) => e.scale.setScalar(1 + 0.6 * hold(t, 3, 3.6, 7.6, 8) * (1 + 0.3 * Math.sin(t * 8))))
        const go = ramp(t, 3.8, 6) * (1 - ramp(t, 7.4, 9.6)); ellida.position.set(-0.28 - 0.06 * go, 0.02 + 0.015 * Math.abs(Math.sin(t * 7)) * hold(t, 3.8, 4, 9.3, 9.6), lerp(0.12, -0.33, go)); ellida.rotation.y = Math.PI * (1 - hop(t, 7, 10.6) * 0.75); ellida.scale.setScalar(0.76); arms.forEach((a) => (a.rotation.x = -1.2 * hold(t, 5, 6, 6.8, 7.4))); shawl.rotation.x = 0.25 + 0.2 * Math.sin(t * 3) * hold(t, 0, 1, 10, 11)
        rings.forEach((r, i) => { const k = (((t - 1.6) / 1.8 + i / 2) % 1 + 1) % 1; r.position.set(-0.35, -0.21, -0.95); show(r, hold(t, 1.4, 2, 8.6, 9.8) * (0.5 + 1.2 * k)) })
        reach(pen, 0.03 + 0.025 * Math.sin(t * 22) * hold(t, 4.4, 4.7, 10, 10.6), 0.26, 0.14)
      },
      idle(t) { shawl.rotation.x = 0.25 + 0.12 * Math.sin(t * 1.6) },
      focus: 0.08, look: [-0.05, 0.3, -0.3], walk: [[0, 20, 30], [11, 32, 30]], photo: 5.8,
    })
  }

  // ---------- summer in January ----------
  {
    const s = site.garden, g = at(s.x, s.y, s.z, 0.85), snow = '#f4f9fc'
    kit.disk(g, '#8cbd68', 0.8, 0.1, 0, -0.085, 0); const hut = kit.group(g, -0.32, 0, -0.18); kit.cut(hut, '#c9554a', [[-0.24, 0], [0.24, 0], [0.24, 0.34], [0, 0.52], [-0.24, 0.34]], 0.5); for (const k of [-1, 1]) { kit.box(hut, '#565058', 0.34, 0.04, 0.6, k * 0.13, 0.43, 0).rotation.z = -k * 0.64; kit.box(hut, kit.window, 0.1, 0.12, 0.52, k * 0.11, 0.13, 0) }
    // Winter lies on this garden, and on no other. Everything white lets go when the wind comes.
    const caps = [-1, 1].map((k) => { const c = kit.live(hut, k * 0.13, 0.46, 0); kit.box(c, snow, 0.35, 0.07, 0.62).rotation.z = -k * 0.64; return c }), rug = kit.live(g, 0, 0, 0); kit.disk(rug, snow, 0.72, 0.045, 0, 0.0, 0); kit.ball(rug, snow, 0.2, 0.55, 0.02, -0.3, 0.09); kit.ball(rug, snow, 0.16, -0.6, 0.02, 0.35, 0.08)
    const frosty = kit.live(g, 0.5, 0, -0.12); kit.ball(frosty, snow, 0.13, 0, 0.12, 0); kit.ball(frosty, snow, 0.09, 0, 0.3, 0); kit.cone(frosty, '#f0803a', 0.02, 0.09, 0, 0.3, 0.08, 6).rotation.x = Math.PI / 2; for (const k of [-1, 1]) kit.ball(frosty, '#241d2b', 0.013, k * 0.03, 0.33, 0.08)
    const gauge = kit.group(g, 0.24, 0, -0.52); kit.box(gauge, '#fdfbf4', 0.12, 0.62, 0.05, 0, 0.05, 0); kit.ball(gauge, '#d8322b', 0.045, 0, 0.13, 0.035); const red = kit.live(gauge, 0, 0.14, 0.032); kit.box(red, '#d8322b', 0.03, 0.46, 0.012); for (let i = 0; i < 6; i++) kit.box(gauge, '#59626b', 0.035, 0.006, 0.055, 0.035, 0.2 + i * 0.08, 0)
    const winter = doll(kit, g, '#2f6fa8', { scarf: '#c8372d', hat: '#c8372d' }), summer = doll(kit, g, '#f0c64f', { trousers: '#f0c09a' }), wave = limb(kit, summer, '#f0c09a', 1); kit.box(summer, '#e2453a', 0.16, 0.08, 0.1, 0, 0.12, 0); for (const k of [-1, 1]) kit.ball(summer, '#1b1a22', 0.032, k * 0.036, 0.438, 0.078, 0.024, 0.014)
    reach(limb(kit, winter, '#2f6fa8', 1), 0.01, 0.31, 0.17); reach(limb(kit, winter, '#2f6fa8', -1), 0.01, 0.21, 0.2)
    const shovel = kit.live(winter, 0.01, 0.16, 0.21); kit.rod(shovel, '#8a6a4c', [0, 0.2, -0.06], [0, -0.12, 0.05], 0.014); kit.box(shovel, '#8d929c', 0.13, 0.12, 0.015, 0, -0.2, 0.06); const ice = kit.live(summer, 0.1, 0.35, 0.16); kit.cone(ice, '#d9a25f', 0.03, 0.09, 0, -0.08, 0, 8).rotation.x = Math.PI; kit.ball(ice, '#ff8fb0', 0.04, 0, 0.02, 0)
    const gusts = Array.from({ length: 5 }, (_, i) => { const w = kit.live(g); kit.tube(w, '#ffffff', [[-0.35, 0, 0], [0, 0.05, 0], [0.25, 0, 0], [0.35, 0.09, 0], [0.26, 0.13, 0]], 0.012); w.userData.y = 0.45 + 0.16 * i; return w })
    const flakes = Array.from({ length: 12 }, () => { const f = kit.live(g); kit.ball(f, snow, 0.022); return f })
    secret('warmwind', g, {
      seconds: 10.5,
      cues: [...[0.5, 1.2].map((s): Cue => [s, () => sound.hiss({ from: 1800, to: 900, dur: 0.25, vol: 0.07 })]), [1.9, () => sound.hiss({ from: 250, to: 1100, dur: 2.6, vol: 0.13 })], [3.2, () => sound.hiss({ from: 900, to: 200, dur: 0.6, vol: 0.1 })], ...Array.from({ length: 7 }, (_, i): Cue => [2.6 + i * 0.22, () => sound.note(60 + i * 2, { voice: 'glass', dur: 0.2, vol: 0.09 })]), [5, () => sound.tune('67:1 71:1 74:1 79:2 74:1 79:3', { bpm: 190, voice: 'brass', vol: 0.07 })], [9, () => sound.tune('79:1 72:1 67:2', { bpm: 170, voice: 'glass', vol: 0.08 })]],
      play(t) {
        const warm = ramp(t, 2.2, 4.4) * (1 - ramp(t, 9, 10.2)); red.scale.y = lerp(0.16, 1, warm)
        caps.forEach((c, i) => { const k = part(t, 2.8 + i * 0.3, 3.7 + i * 0.3), side = i ? 1 : -1, back = ramp(t, 9.4, 10.2); c.position.set(side * (0.13 + 0.3 * k * k * (1 - (t > 5 ? 1 : 0))), 0.46 - 0.5 * k * k * (t > 5 ? 0 : 1), 0); show(c, t > 5 ? back : 1 - ramp(k, 0.75, 1)) }); show(rug, 1 - warm); rug.position.y = -0.04 * warm
        frosty.scale.set(1 + 0.4 * warm, Math.max(0.02, 1 - 0.98 * warm), 1 + 0.4 * warm); frosty.visible = warm < 0.97
        const swap = hold(t, 4.3, 4.6, 9, 9.3); show(winter, 1 - swap, 0.78); show(summer, swap, 0.78); winter.position.set(0.02, 0.03, 0.36); winter.rotation.y = 0.3; winter.rotation.x = 0.35 * Math.max(0, Math.sin(t * 9)) * hold(t, 0.2, 0.4, 1.6, 1.9); shovel.rotation.x = -0.6 * Math.max(0, Math.sin(t * 9 - 0.8)) * hold(t, 0.2, 0.4, 1.6, 1.9)
        summer.position.set(0.02, 0.06 * Math.abs(Math.sin(t * 7)) * hold(t, 5, 5.2, 7.6, 8), 0.36); summer.rotation.y = 0.2 + 0.4 * Math.sin(t * 3.5) * hold(t, 5, 5.2, 8, 8.4); wave.rotation.x = -1.7
        gusts.forEach((w, i) => { const k = part(t, 1.8 + i * 0.35, 3.8 + i * 0.35); w.position.set(lerp(-1.5, 1.4, k), w.userData.y, 0.2 * Math.sin(i * 2)); show(w, hop(k, 0, 1)) })
        flakes.forEach((f, i) => { const k = (t * 0.6 + dice(i, 1)) % 1; f.position.set((dice(i, 2) - 0.5) * 1.3, 1.1 * (1 - k), (dice(i, 3) - 0.5)); show(f, hold(t, 9, 9.3, 10, 10.4)) })
      },
      focus: 0.078, look: [0, 0.35, 0], photo: 6,
    })
  }
}
