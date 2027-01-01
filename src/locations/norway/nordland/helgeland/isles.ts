import * as T from 'three'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { P3 } from '@/engine/kit'
import { SPOT, height } from './land'
import { ferryman, puffin } from './models'
import type { Tools } from './tools'

const bold = '800 84px system-ui, sans-serif', stony = ['#7f9c5b', '#80857f', '#8c9095', '#9da1a5']
type Cue = [number, () => void]

/** Lovund: a whole village waits for the birds, and the birds are on time. */
export function lovund({ kit, root, sound, sparks, secret, over, seen }: Tools) {
  const [x0, z0] = SPOT.lovund, isle = kit.live(root, x0, 0, z0), SHORE = 0.17
  kit.disk(isle, '#4fb0b4', 1.95, 0.02, 0, 0, 0); kit.disk(isle, '#d9d0b8', 1.72, 0.09, 0, 0, 0); kit.disk(isle, '#93b562', 1.6, SHORE, 0, 0, 0)
  const up = kit.hill(isle, 0.1, -0.35, 1.35, 2.9, { colors: [...stony, '#aeb2b6'], peak: 1.15, rough: 0.2, seed: 13 }), on = (x: number, z: number, lift = 0): P3 => [x, Math.max(SHORE, up(x, z)) + lift, z]
  // The scree where they live: boulders, and dark gaps between them.
  for (let i = 0; i < 46; i++) { const a = 0.15 + 2.5 * dice(i, 3), r = 0.45 + 0.72 * dice(i, 8), p = on(0.1 + Math.cos(a) * r, -0.35 + Math.sin(a) * r, -0.01); kit.ball(isle, ['#a9aaa8', '#8e9295', '#c0c1bd'][i % 3], 0.06 + 0.06 * dice(i, 5), ...p, 0.06) }
  const HOMES = Array.from({ length: 12 }, (_, i): P3 => { const a = 0.35 + 2.1 * ((i * 0.618) % 1), r = 0.52 + 0.055 * i; return on(0.1 + Math.cos(a) * r, -0.35 + Math.sin(a) * r, 0.04) })
  for (const [x, y, z] of HOMES) kit.ball(isle, '#26262b', 0.07, x, y - 0.02, z - 0.03, 0.05)
  for (const [x, z, c] of [[-1.25, 0.2, '#c8553d'], [-1.15, -0.45, '#f1ead8'], [1.32, 0.05, '#d9a441']] as const) kit.house(isle, c, x, z, { w: 0.34, d: 0.4, h: 0.28, y: SHORE - 0.02, turn: 0.3 * x, roof: '#565b63', chimney: false })
  kit.flag(isle, 1.2, SHORE, 0.62, { h: 0.85 })
  const folk = ['#e4573d', '#2f8fd0', '#f2c230', '#7a4a7d', '#5b9a63'].map((c, i) => kit.person(isle, -0.8 + i * 0.36, SHORE, 1.12 + 0.13 * (i % 2), { coat: c, hat: i % 2 ? ['#c8372d', '#24304a'][i >> 1] : undefined, hair: ['#5a4030', '', '#e2b45a', '', '#d9d2c4'][i] || undefined, size: i === 3 ? 0.85 : 1.15, turn: 0.1 }))
  const day = kit.live(isle, -0.1, 2, 1.1); day.rotation.y = 1.18; kit.sign(day, '14 APRIL', 0.42, 0, 0, 0, { font: bold })
  const birds = HOMES.map(() => puffin(kit, isle, 0.85)), last = puffin(kit, isle, 1), spot = new T.Vector3(), ahead = new T.Vector3(), house = new T.Vector3()
  const COME = (i: number) => 2.6 + i * 0.16, FLY = 3.6
  /** In from the open sea, once round the mountain, and home. */
  const route = (i: number, k: number, out: T.Vector3) => {
    const a = lerp(1.2 - TAU - 0.4 * dice(i, 1), 1.15, k), r = lerp(4.6, 1.55, ramp(k, 0, 0.6)), near = ramp(k, 0.78, 1)
    const [hx, hy, hz] = HOMES[i] ?? [-0.44, SHORE + 0.66, 1.25]; house.set(hx, hy, hz)
    return out.set(Math.cos(a) * r, 1 + 1.1 * Math.sin(k * 3) + 0.35 * dice(i, 6), Math.sin(a) * r).lerp(house, near)
  }
  const fly = (g: ReturnType<typeof puffin>, i: number, k: number, t: number) => { route(i, k, spot); route(i, Math.min(1, k + 0.01), ahead).sub(spot); g.position.copy(spot); if (ahead.lengthSq() > 1e-7) g.rotation.set(0.3, Math.atan2(-ahead.z, ahead.x), 0, 'YXZ'); g.flap(0.8 * Math.sin(t * 34 + i)) }
  secret('lovund', isle, {
    seconds: 11,
    cues: [[0.6, () => sound.tune('74 74', { bpm: 200, voice: 'wood', vol: 0.12 })], ...[1.2, 1.5, 1.8, 2.1].map((s, i): Cue => [s, () => sound.note(i % 2 ? 84 : 79, { voice: 'wood', dur: 0.05, vol: 0.1 })]), [2.5, () => sound.hiss({ from: 700, to: 2600, dur: 3.2, vol: 0.13 })], ...HOMES.map((_, i): Cue => [COME(i) + FLY, () => sound.note([55, 57, 60, 62, 64, 67][i % 6], { voice: 'brass', dur: 0.12, vol: 0.05 })]), [6.6, () => sound.tune('60 64 67 72:3', { bpm: 260, voice: 'brass', vol: 0.09 })], [8.7, () => { sound.glide(500, 260, { dur: 0.25, type: 'triangle', vol: 0.1 }); sparks.burst(over(folk[1].g, 0, 0.6, 0), { n: 9, colors: ['#ffffff', '#22242c'], up: 0.8, speed: 0.5, size: 0.05 }) }]],
    play(t) {
      const going = t > 0, gone = 1 - ramp(t, 10.1, 10.6), glad = hold(t, 6.5, 6.8, 8.3, 8.6)
      folk.forEach((p, i) => {
        const late = hold(t, 0.7, 1, 2.2, 2.5) * (i === 0 ? 1 : 0)
        p.g.rotation.y = lerp(0.1, Math.PI + 0.25 * (2 - i), going ? hold(t, 0.1, 0.5, 9.2, 9.6) * (1 - late) : 0); p.g.position.y = SHORE + 0.13 * Math.abs(Math.sin(t * 8 + i)) * glad
        p.head.rotation.x = -0.45 * hold(t, 2.6, 3, 7.4, 7.8); p.armL.rotation.x = -1.7 * late; p.armR.rotation.z = 2.6 * glad + 2.2 * hold(t, 2.7, 3, 4.6, 5) * (i === 2 ? 1 : 0); p.armL.rotation.z = -2.6 * glad
      })
      // The last one takes the nearest hill, which happens to be somebody's head.
      folk[1].armL.rotation.z -= 1.2 * hold(t, 8.7, 8.9, 9.8, 10.1); folk[1].armR.rotation.z += 1.2 * hold(t, 8.7, 8.9, 9.8, 10.1); folk[1].g.scale.y = 1.15 * (1 - 0.12 * boing(t, 8.7, 14, 4)); folk[3].g.position.y += 0.14 * Math.abs(Math.sin(t * 9)) * hold(t, 8.8, 9, 9.9, 10.1)
      seen(day, going ? pop(part(t, 0.5, 0.9)) * (1 - ramp(t, 2.6, 3)) : 0); day.rotation.z = 0.05 * Math.sin(t * 5)
      birds.forEach((g, i) => { const k = part(t, COME(i), COME(i) + FLY); g.visible = going && k > 0 && gone > 0.02; if (k < 1) fly(g, i, k, t); else { g.position.set(...HOMES[i]); g.position.y += 0.05 * Math.abs(Math.sin(t * 7 + i * 2)); g.rotation.set(0, -Math.PI / 2 + 0.7 * Math.sin(t * 2 + i), 0); g.fold() } g.scale.setScalar(0.85 * Math.max(0.01, gone)) })
      const k = part(t, 5.1, 8.7); last.visible = going && k > 0 && gone > 0.02; if (k < 1) fly(last, 12, k, t); else { last.position.set(folk[1].g.position.x, SHORE + 0.63 * folk[1].g.scale.y - 0.05, folk[1].g.position.z); last.rotation.set(0, -Math.PI / 2 + 0.4 * Math.sin(t * 3), 0); last.fold() } last.scale.setScalar(Math.max(0.01, gone))
    },
    idle(t) { birds.forEach((g, i) => { g.visible = i < 2; if (i > 1) return; const a = -t * 0.8 - i * 0.5, r = 1.75; g.scale.setScalar(0.85); g.position.set(Math.cos(a) * r, 1.5 + 0.2 * Math.sin(t + i), Math.sin(a) * r); g.rotation.set(0.25, -a + Math.PI / 2, 0, 'YXZ'); g.flap(0.8 * Math.sin(t * 30 + i)) }) },
    focus: 0.15, look: [0, 1.6, 0.4], photo: 6.9, walk: [[0, 64, 26]],
  })
}

/** Petter Dass, late for church. He is made of bronze, until somebody asks. */
export function dass({ kit, root, sound, sparks, secret, over, seen, splash }: Tools) {
  const [x0, z0] = SPOT.dass, rock = kit.live(root, x0, 0, z0), TOP = 0.42
  kit.disk(rock, '#4fb0b4', 1.15, 0.02, 0, 0, 0); kit.ball(rock, '#7d8084', 0.85, 0, 0.02, 0, 0.26, 0.6); kit.ball(rock, '#8f9296', 0.55, -0.12, 0.12, -0.05, 0.24, 0.42); kit.ball(rock, '#93a86a', 0.24, 0.45, 0.17, 0.15, 0.06, 0.16); kit.disk(rock, '#9a9da0', 0.34, 0.12, 0, 0.32, 0, 0.28, 8)
  const statue = ferryman(kit, rock, true), rider = ferryman(kit, rock)
  const call = kit.live(rock, 0, 0, 0); kit.sign(call, 'HIGHER, SATAN!', 0.3, 0, 0, 0, { bg: '#fff6df', ink: '#a8352b', font: bold })
  const drops = [0, 1, 2].map(() => { const g = kit.live(rock); kit.ball(g, '#bfe8f5', 0.045, 0, 0, 0, 0.065); return g })
  // Round the skerry, too low, and then much too high.
  const way = new T.CatmullRomCurve3(([[0, TOP, 0], [1.1, 1.1, 0.5], [1.8, 1.4, 0.1], [0.9, 1.6, -0.6], [-1.1, 1.3, -0.6], [-2.2, 0.75, 0.3], [-1.2, 0.14, 1.2], [0.5, 0.12, 1.3], [1.8, 1, 0.9], [1.7, 1.65, -0.1], [0, 1.9, -0.6], [-1.6, 1.65, -0.1], [-1.3, 1.1, 0.5], [0, TOP, 0]] as P3[]).map((v) => new T.Vector3(...v))), at = new T.Vector3(), to = new T.Vector3()
  secret('dass', rock, {
    seconds: 11.5,
    cues: [[0.3, () => { sound.tune('84 91', { bpm: 380, voice: 'glass', vol: 0.09 }); sparks.burst(over(rock, 0, 1.1, 0), { n: 22, colors: ['#f2c94e', '#ffffff'], up: 1.2, speed: 0.8, size: 0.05 }) }], ...Array.from({ length: 11 }, (_, i): Cue => [1.1 + i * 0.6, () => sound.hiss({ from: 260, to: 620, dur: 0.3, vol: 0.12 })]), [1.2, () => sound.tune('50 53 57 62:2', { bpm: 260, voice: 'organ', vol: 0.09 })], [4.3, () => splash(over(rock, -0.4, 0.1, 1.5), 26, 1.7)], [4.7, () => sound.tune('62 65 69 74:3', { bpm: 250, voice: 'brass', vol: 0.09 })], [8.2, () => { sound.note(38, { voice: 'wood', dur: 0.3, vol: 0.3 }); splash(over(rock, 0, 0.35, 0.4), 12, 0.8) }], [8.8, () => sound.tune('62:2 69:2 65:2 62:3', { bpm: 220, voice: 'organ', vol: 0.1 })], [11, () => sound.tune('91 84', { bpm: 380, voice: 'glass', vol: 0.08 })]],
    play(t) {
      const awake = t > 0.3 && t < 11, k = part(t, 0.9, 8.1), q = k * k * (3 - 2 * k) * 0.4 + k * 0.6, flying = t > 0.9 && k < 1
      statue.visible = !awake; statue.position.set(0, TOP, 0); statue.flap(0.5); rider.visible = awake
      way.getPointAt(q, at); way.getPointAt(Math.min(1, q + 0.015), to).sub(at); rider.position.copy(at)
      const settle = ramp(t, 7.4, 8.1), yaw = flying && k < 0.93 ? Math.atan2(-to.z, to.x) : 0
      rider.rotation.set(0, k > 0.8 && k < 1 ? lerp(Math.atan2(-to.z, to.x), 0, settle) : yaw, flying ? Math.max(-0.5, Math.min(0.5, to.y * 5)) * (1 - settle) : 0, 'YXZ')
      rider.flap(flying ? 0.65 * Math.sin(t * 10.5) - 0.1 : 0.5 + 0.12 * Math.sin(t * 13) * hold(t, 8.2, 8.5, 10.5, 10.9)); rider.tail.rotation.y = 0.35 * Math.sin(t * 6)
      // He preaches. The Devil catches his breath, and is not converted.
      const amen = hold(t, 8.6, 8.9, 10.4, 10.8); rider.arm.rotation.z = 0.35 * Math.sin(t * 9) * hold(t, 3.4, 3.8, 6.4, 6.8) + (0.35 * Math.sin(t * 5) - 0.2) * amen; rider.priest.position.y = 0.55 + 0.12 * amen; rider.priest.rotation.y = 0.7 * Math.sin(t * 2.2) * amen - 0.9 * amen; rider.position.y -= 0.14 * amen; rider.scale.y = 1 + 0.03 * Math.sin(t * 13) * amen
      seen(call, t > 0 ? pop(part(t, 4.5, 4.9)) * (1 - ramp(t, 6.7, 7)) : 0); call.position.set(at.x * 0.5, at.y + 1.55, at.z * 0.5 + 0.2); call.rotation.z = 0.05 * Math.sin(t * 14)
      drops.forEach((g, i) => { const v = (t * 1.3 + i / 3) % 1; g.visible = (t > 5 && t < 8) || (t > 8.4 && t < 10.4); g.position.set(at.x + (flying ? -0.1 : 0.7) + 0.2 * i, at.y + 0.75 - 0.6 * v, at.z + 0.3); g.scale.setScalar(1 - 0.6 * v) })
    },
    focus: 0.16, look: [0, 2.4, 0], photo: 5.4,
  })
}

/** Sticks for arms and legs: the first drawing of a skier, and the signs that came five thousand years later. */
function stickman(kit: Tools['kit'], p: T.Object3D, c: string, lines: P3[][], [hx, hy]: [number, number], r = 0.035) {
  const g = kit.group(p); for (const l of lines) kit.tube(g, c, l, r); const h = kit.disk(g, c, r * 2.6, r * 1.6, hx, hy, -r * 0.8); h.rotation.x = Math.PI / 2; return g
}
const SKIER: P3[][] = [[[-0.85, 0.02, 0], [-0.3, -0.02, 0], [0.55, 0, 0], [0.8, 0.09, 0], [0.88, 0.24, 0]], [[-0.18, 0, 0], [-0.02, 0.2, 0], [-0.2, 0.4, 0]], [[0.16, 0, 0], [0.24, 0.24, 0], [-0.18, 0.42, 0]], [[-0.2, 0.4, 0], [-0.05, 0.66, 0], [0.06, 0.8, 0]], [[0, 0.72, 0], [0.22, 0.62, 0], [0.42, 0.68, 0]], [[0.34, 0.98, 0], [0.42, 0.68, 0], [0.55, 0.2, 0]], [[0.08, 1, 0], [0.02, 1.12, 0], [-0.04, 1.2, 0]], [[0.16, 1, 0], [0.22, 1.12, 0], [0.24, 1.22, 0]]]

/** Tro: the oldest sports sign in the world goes for a run. */
export function skier({ kit, root, sound, sparks, secret, over, seen }: Tools) {
  const [x0, z0] = SPOT.skier, isle = kit.live(root, x0, 0, z0), Y = 0.17
  kit.disk(isle, '#4fb0b4', 1.85, 0.02, 0, 0, 0); kit.disk(isle, '#d9d0b8', 1.62, 0.09, 0, 0, 0); kit.disk(isle, '#93b562', 1.5, Y, 0, 0, 0); kit.ball(isle, '#93b562', 0.9, -0.2, Y - 0.05, -0.75, 0.3, 0.5)
  // The rock leans back a little, as if it wanted to be looked at.
  const slab = kit.group(isle, -0.1, Y, -0.35); slab.rotation.x = -0.42
  kit.cut(slab, '#a2a5a6', [[-1.15, -0.1], [1.05, -0.1], [1.15, 0.5], [0.95, 1.2], [0.3, 1.5], [-0.6, 1.45], [-1.1, 1.05], [-1.25, 0.4]], 0.34, 0, 0, -0.17); kit.cut(slab, '#b3b5b5', [[-1.0, 0], [0.92, 0], [1.0, 0.5], [0.82, 1.1], [0.25, 1.38], [-0.55, 1.33], [-0.95, 1], [-1.1, 0.4]], 0.05, 0, 0, 0)
  const groove = stickman(kit, slab, '#7a7d80', SKIER, [0.12, 0.92], 0.028); groove.position.set(-0.05, 0.12, 0.02)
  const man = kit.live(isle), figure = kit.live(man); stickman(kit, figure, '#ffd24a', SKIER, [0.12, 0.92], 0.034)
  const REST: P3 = [-0.15, Y + 0.13, -0.33]
  const icons: { lines: P3[][]; head: [number, number]; c: string }[] = [
    { c: '#2f8fd0', head: [0.2, 0.4], lines: [[[-0.24, 0.1, 0], [0.26, 0.24, 0]], [[-0.05, 0.16, 0], [-0.12, 0.3, 0], [0.14, 0.36, 0]]] },
    { c: '#e4573d', head: [0.16, 0.44], lines: [[[-0.28, 0.1, 0], [-0.1, 0.18, 0], [-0.08, 0.32, 0]], [[0.22, 0.06, 0], [0.12, 0.2, 0], [-0.08, 0.32, 0]], [[-0.08, 0.32, 0], [0.1, 0.38, 0]], [[0.04, 0.36, 0], [-0.2, 0.42, 0]]] },
    { c: '#2f7a6a', head: [0.02, 0.46], lines: [[[-0.16, 0.06, 0], [-0.04, 0.22, 0], [0, 0.38, 0]], [[0.12, 0.06, 0], [0.04, 0.22, 0], [0, 0.38, 0]], [[0, 0.35, 0], [0.14, 0.24, 0], [0.24, 0.05, 0], [0.32, 0.05, 0]]] },
  ]
  const boards = icons.map(({ lines, head, c }, i) => { const g = kit.live(isle, -0.85 + i * 0.85, Y, 0.22); kit.rod(g, '#8b93a0', [0, 0, -0.03], [0, 0.4, -0.03], 0.025); kit.box(g, c, 0.68, 0.58, 0.04, 0, 0.36, 0); const s = stickman(kit, g, '#ffffff', lines, head, 0.026); s.position.set(-0.02, 0.38, 0.035); return g })
  const year = kit.live(isle, 0, 2.15, 0.6); kit.sign(year, '1994', 0.36, 0, 0, 0, { bg: '#24407a', ink: '#ffffff', font: bold })
  secret('skier', isle, {
    seconds: 10.5,
    cues: [[0.4, () => sound.hiss({ from: 900, to: 500, dur: 0.5, vol: 0.14 })], [1.3, () => { sound.note(50, { voice: 'wood', dur: 0.2, vol: 0.24 }); sparks.burst(over(isle, 0, 0.9, -0.1), { n: 18, colors: ['#b3b5b5', '#ffffff'], up: 0.9, speed: 0.7, size: 0.05 }) }], ...[1.9, 2.5, 3.1, 6.9, 7.5, 8.1].map((s): Cue => [s, () => sound.hiss({ from: 2400, to: 1300, dur: 0.35, vol: 0.09 })]), ...[4, 4.7, 5.4].map((s, i): Cue => [s, () => { sound.tune(['60 67', '64 71', '67 74'][i], { bpm: 380, voice: 'brass', vol: 0.08 }); sparks.burst(over(isle, -0.85 + i * 0.85, 0.9, 0.5), { n: 10, colors: ['#ffffff', icons[i].c], up: 1, speed: 0.6, size: 0.05 }) }]), [6, () => sound.tune('60 64 67 72:3', { bpm: 280, voice: 'brass', vol: 0.09 })], [9.3, () => sound.note(48, { voice: 'wood', dur: 0.2, vol: 0.2 })]],
    play(t) {
      // Off the rock, over the hill, past the great-grandchildren, and back before anybody misses him.
      const off = ramp(t, 0.9, 1.6), back = ramp(t, 8.4, 9.3), free = off * (1 - back), a = part(t, 1.7, 3.6), b = part(t, 3.6, 6), c = part(t, 6.6, 8.4)
      // The signs stand behind him all the way, and duck as he comes home.
      const [HOP, FRONT] = [0.42, 1] as const, line = new T.Vector3(...REST).lerp(new T.Vector3(-0.68, Y + 0.05, FRONT), off)
      if (off > 0 && off < 1) line.y += 0.5 * Math.sin(off * Math.PI)
      if (t > 1.6 && t < 8.4) line.set(c > 0 ? lerp(0.68, -0.68, c) : b > 0 ? lerp(-0.68, 0.68, b) : lerp(-0.68, -0.3, Math.sin(a * Math.PI)), Y + 0.05 + (b > 0 && b < 1 ? HOP * Math.abs(Math.sin(b * Math.PI * 3)) : 0) + 0.08 * Math.abs(Math.sin(c * 9)) * (c < 1 ? 1 : 0), FRONT)
      if (back > 0) { line.lerp(new T.Vector3(...REST), back); line.y += 0.5 * Math.sin(back * Math.PI) }
      man.position.copy(line); man.rotation.set(-0.42 * (1 - free), c > 0 && t < 8.4 ? Math.PI * ramp(c, 0, 0.12) * (1 - ramp(c, 0.9, 1)) : 0, 0.05 * Math.sin(t * 30) * hold(t, 0.3, 0.5, 0.9, 1.1) + 0.35 * (0.5 - b) * hold(b, 0, 0.1, 0.9, 1)); man.scale.setScalar(lerp(1, 0.58, free)); figure.rotation.x = 0
      figure.position.y = 0.05 * Math.abs(Math.sin(t * 8)) * (a > 0 && a < 1 ? 1 : 0) + 0.18 * Math.abs(Math.sin(t * 8)) * hold(t, 6, 6.1, 6.5, 6.6)
      boards.forEach((g, i) => { seen(g, t > 0 ? pop(part(t, 2.6 + i * 0.2, 3 + i * 0.2)) * (1 - ramp(t, 7.3 + (2 - i) * 0.4, 7.65 + (2 - i) * 0.4)) : 0); g.rotation.z = 0.12 * boing(t, 4 + i * 0.7, 18, 4) })
      seen(year, t > 0 ? pop(part(t, 6, 6.4)) * (1 - ramp(t, 8.5, 8.9)) : 0)
    },
    idle(t) { figure.position.z = 0.03 * Math.max(0, Math.sin(t * 1.1)) ** 8; figure.rotation.z = 0.05 * Math.sin(t * 22) * Math.max(0, Math.sin(t * 1.1)) ** 12 },
    focus: 0.12, look: [0, 1.5, 0.3], photo: 4.9,
  })
}

/** Brønnøysund: the town that knows about your car. */
export function registers({ kit, root, sound, sparks, secret, over, seen }: Tools) {
  const [x0, z0] = SPOT.bronnoysund, town = kit.live(root, x0, height(x0, z0), z0); town.scale.setScalar(0.85)
  const foot = (x: number, z: number) => Math.max(0, (height(x0 + x * 0.85, z0 + z * 0.85) - height(x0, z0)) / 0.85 - 0.15)
  for (const [x, z, c, turn] of [[-1.72, -0.5, '#f1ead8', 0.2], [-1.7, 0.4, '#c8553d', 1.4], [1.75, -0.3, '#d9a441', -0.2]] as const) kit.house(town, c, x, z, { w: 0.42, d: 0.5, h: 0.36, turn, y: foot(x, z), roof: '#565b63', chimney: false })
  for (const [x, z] of [[-1.72, -0.5], [-1.7, 0.4], [1.75, -0.3]]) kit.box(town, '#8b8f92', 0.4, 0.6, 0.42, x, foot(x, z) - 0.59, z)
  // The office is one very large filing cabinet.
  kit.box(town, '#dfe4e6', 1.5, 1.3, 0.6, 0, 0, -0.5); kit.box(town, '#7f8a92', 1.6, 0.07, 0.7, 0, 1.3, -0.5)
  const slot = (i: number): P3 => [-0.54 + (i % 4) * 0.36, 0.14 + Math.floor(i / 4) * 0.38, -0.2], PICK = 6
  const drawers = Array.from({ length: 12 }, (_, i) => { const g = kit.live(town, ...slot(i)); kit.box(g, i === PICK ? '#e2b04a' : ['#9fb4bf', '#b4c4cc', '#8ba3b0'][i % 3], 0.31, 0.31, 0.36, 0, 0, -0.16); kit.box(g, '#ffffff', 0.15, 0.07, 0.012, 0, 0.18, 0.022); kit.box(g, '#33394a', 0.1, 0.025, 0.03, 0, 0.09, 0.03); return g })
  const car = kit.car(town, '#5f9a8a', 0, 0, 0, 'plain'); car.scale.setScalar(1.45); const price = kit.live(car, 0, 0.29, 0); kit.sign(price, 'FOR SALE', 0.13, 0, 0.02, 0.0, { bg: '#ffd21f', font: bold })
  // Once round the office with it.
  const drive = new T.CatmullRomCurve3(([[-0.55, 0.75], [0.3, 0.75], [1.05, 0.62], [1.2, -0.1], [1.12, -1.05], [0.3, -1.22], [-0.6, -1.2], [-1.02, -0.98], [-1.06, -0.1], [-0.98, 0.72]] as const).map(([x, z]) => new T.Vector3(x, 0, z)), true), on = new T.Vector3()
  drive.arcLengthDivisions = 300
  const buyer = kit.person(town, 0, 0, 0, { coat: '#e4573d', trousers: '#33405a', hair: '#e2b45a', size: 1.25 }), seller = kit.person(town, 0, 0, 0, { coat: '#6f7a5b', trousers: '#4a4038', hat: '#8a6a4c', size: 1.25 }), clerk = kit.person(town, 0, 0, 0, { coat: '#4a6f9a', trousers: '#33405a', hair: '#d9d2c4', size: 1.1 })
  for (const s of [-1, 1]) kit.ring(clerk.head, '#22202b', 0.026, 0.006, s * 0.033, 0.07, 0.085)
  const loan = kit.live(town, 0.35, 1.75, 0.1), free = kit.live(town, 0.35, 1.75, 0.1); kit.sign(loan, 'ONE LOAN LEFT', 0.25, 0, 0, 0, { bg: '#c23b2e', ink: '#ffffff', font: bold }); kit.sign(free, 'ALL PAID', 0.3, 0, 0, 0, { bg: '#2f7a4a', ink: '#ffffff', font: bold })
  const coins = [0, 1, 2, 3].map(() => { const g = kit.live(town); kit.disk(g, '#f5c93e', 0.055, 0.02, 0, 0, 0).rotation.x = Math.PI / 2; return g })
  secret('registers', town, {
    seconds: 12.5,
    cues: [[0.5, () => sound.note(50, { voice: 'wood', dur: 0.12, vol: 0.2 })], [0.9, () => sound.note(48, { voice: 'wood', dur: 0.12, vol: 0.2 })], [1.6, () => sound.tune('76 79', { bpm: 300, voice: 'wood', vol: 0.12 })], ...Array.from({ length: 10 }, (_, i): Cue => [2 + i * 0.1, () => sound.note(60 + ((i * 5) % 12), { voice: 'wood', dur: 0.05, vol: 0.1 })]), [3.2, () => sound.glide(200, 520, { dur: 0.35, type: 'triangle', vol: 0.1 })], [4, () => sound.tune('57 56 55:2', { bpm: 240, voice: 'brass', vol: 0.07 })], ...[5.6, 5.8, 6, 6.2].map((s, i): Cue => [s, () => sound.note(88 + i * 2, { voice: 'glass', dur: 0.12, vol: 0.09 })]), [6.8, () => { sound.note(40, { voice: 'wood', dur: 0.25, vol: 0.3 }); sound.tune('67 72 76:2', { bpm: 280, voice: 'brass', vol: 0.08 }); sparks.burst(over(free, 0), { n: 18, colors: ['#ffd24a', '#ffffff', '#2f7a4a'], up: 1, speed: 0.8, size: 0.05 }) }], [8.3, () => sound.glide(90, 260, { dur: 3, type: 'sawtooth', vol: 0.05 })]],
    play(t) {
      const shown = t > 0, off = part(t, 8.4, 11.6), far = off < 0.15 ? off * off / 0.3 : off > 0.85 ? 0.85 - (1 - off) ** 2 / 0.3 : off - 0.075, k = far / 0.85 % 1
      drive.getPointAt(k, on); car.position.set(on.x, 0.02, on.z); drive.getTangentAt(k, on); car.rotation.y = off > 0 && off < 1 ? Math.atan2(-on.z, on.x) : 0; car.rotation.z = 0.05 * boing(t, 0.5, 20, 5) + 0.05 * boing(t, 0.9, 20, 5); price.visible = !shown || t < 7.3 || t > 11.8
      const inn = ramp(t, 7.8, 8.3)
      seen(buyer.g, shown ? ramp(t, 0.05, 0.35) * (1 - inn) : 0, 1.25); buyer.g.position.set(lerp(-1.25, -0.6, inn), 0, lerp(0.95, 0.8, inn)); buyer.g.rotation.y = lerp(1.7, 0.6, hold(t, 1.4, 1.7, 7.5, 7.9)); buyer.legR.rotation.x = -0.9 * (hop(t, 0.35, 0.65) + hop(t, 0.75, 1.05)); buyer.armR.rotation.x = -2.5 * hold(t, 1.4, 1.7, 3.8, 4.1); buyer.head.rotation.y = -0.8 * hold(t, 4.1, 4.4, 5.2, 5.5); buyer.armR.rotation.z = 2.4 * hold(t, 6.9, 7.1, 7.6, 7.9)
      seen(seller.g, shown ? hold(t, 0.05, 0.35, 11.7, 12.1) : 0, 1.25); seller.g.position.set(0.25 + 0.02 * Math.sin(t * 30) * hold(t, 2, 2.4, 5, 5.3), 0, 1.14); seller.g.rotation.y = lerp(-1.2, Math.PI - 0.2, hold(t, 5, 5.4, 6.5, 6.9)); seller.armL.rotation.x = -2.2 * hold(t, 2.2, 2.5, 3.6, 4); seller.armR.rotation.x = -1.6 * hold(t, 5.4, 5.6, 6.4, 6.7); seller.armR.rotation.z = 2.4 * hold(t, 8, 8.3, 10.8, 11.2) + 0.4 * Math.sin(t * 9) * hold(t, 8.2, 8.4, 10.7, 11)
      // The cabinet thinks. Then it remembers.
      drawers.forEach((g, i) => { const [x, y, z] = slot(i), wave = i === PICK ? 0.42 * hold(t, 3.2, 3.6, 6.9, 7.3) : 0.13 * Math.max(0, Math.sin((t - 2) * 13 - i * 1.7)) * hold(t, 1.9, 2.1, 3, 3.2); g.position.set(x, y, z + wave) })
      const [px, py, pz] = slot(PICK), peek = hold(t, 3.5, 3.9, 6.8, 7.2); seen(clerk.g, shown ? peek : 0, 1.1); clerk.g.position.set(px, py + 0.02 + 0.16 * peek - 0.12, pz + 0.24); clerk.head.rotation.x = 0.25; clerk.armR.rotation.z = 2.3 * hold(t, 3.9, 4.1, 4.9, 5.2) + 2.4 * hold(t, 6.5, 6.6, 6.7, 6.9)
      seen(loan, shown ? pop(part(t, 3.9, 4.3)) * (1 - ramp(t, 5.4, 5.7)) : 0); seen(free, shown ? pop(part(t, 6.75, 7.05)) * (1 - ramp(t, 8.6, 9)) : 0); free.rotation.z = 0.08
      coins.forEach((g, i) => { const k = part(t, 5.55 + i * 0.2, 6.05 + i * 0.2); g.visible = k > 0 && k < 1; g.position.set(lerp(0.35, px, k), lerp(0.5, py + 0.35, k) + 0.5 * hop(k, 0, 1), lerp(0.85, pz + 0.3, k)); g.rotation.y = t * 12 })
    },
    idle(t) { drawers.forEach((g, i) => { g.position.z = slot(i)[2] + 0.12 * Math.max(0, Math.sin(t * 0.8 + i * 2.6)) ** 10 }) },
    focus: 0.11, look: [0, 1.2, 0.3], photo: 4.4, walk: [[0, -22, 36]],
  })
}
