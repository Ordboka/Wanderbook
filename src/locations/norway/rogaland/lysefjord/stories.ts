// Four more stories by the water: a cave with no visible guests, a poet who has never been here, a farm that stood for two thousand years, and a road that cannot make up its mind.
import * as T from 'three'
import type P from './location'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { Kit, P2 } from '@/engine/kit'
import type { World3D } from '@/engine/world'
import { V, doll, inside, limb, sheep, show, trail, type Cue } from '../parts'

type World = World3D<keyof typeof P.secrets>
type Spot = [x: number, y: number, z: number]

/** An open boat, 1 long. Points along +x. */
export function rowboat(kit: Kit, p: T.Object3D, c: string, size = 1) {
  const g = kit.live(p); g.scale.setScalar(size)
  kit.area(g, c, [[-0.46, -0.16], [0.2, -0.19], [0.55, 0], [0.2, 0.19], [-0.46, 0.16]], { h: 0.17, soft: false }); kit.area(g, '#6b4a35', [[-0.4, -0.12], [0.18, -0.15], [0.44, 0], [0.18, 0.15], [-0.4, 0.12]], { y: 0.1, h: 0.08, soft: false }); for (const x of [-0.2, 0.12]) kit.box(g, '#a87a4c', 0.08, 0.02, 0.3, x, 0.18, 0)
  return g
}

/** The ferry and the boats for visitors. Points along +x. */
export function ferry(kit: Kit, p: T.Object3D, trim = '#23272e') {
  const g = kit.live(p); kit.area(g, trim, [[-0.7, -0.2], [0.45, -0.22], [0.85, 0], [0.45, 0.22], [-0.7, 0.2]], { h: 0.18, soft: false, y: -0.03 }); kit.box(g, '#ffffff', 1.05, 0.17, 0.36, -0.12, 0.15, 0); kit.box(g, kit.window, 0.96, 0.07, 0.37, -0.12, 0.2, 0); kit.box(g, '#ffffff', 0.4, 0.13, 0.28, 0.16, 0.32, 0); kit.box(g, kit.window, 0.41, 0.06, 0.24, 0.16, 0.36, 0); kit.rod(g, '#8b98a8', [-0.5, 0.32, 0], [-0.5, 0.6, 0], 0.012); kit.box(g, '#ba1f33', 0.16, 0.1, 0.01, -0.59, 0.49, 0)
  for (const [x, z, c] of [[-0.5, 0.1, '#e8402f'], [-0.35, -0.08, '#f2c23a'], [-0.2, 0.11, '#5b9a63']] as const) { const d = doll(kit, g, c); d.position.set(x, 0.32, z); d.scale.setScalar(0.42); d.rotation.y = 0.4; d.userData.live = false }
  return g
}

/** A cave where nobody lives, if you ask the sheriff. */
export function cave({ kit, root, sound, sparks, secret }: World, [x, y, z]: Spot, size: number, turn: number, mid: (z: number) => number) {
  const g = kit.live(root, x, y, z); g.rotation.y = turn; g.scale.setScalar(size)
  // A wall of granite with a hole in it: a dark passage, the edge of the opening, and the rock around it, back to the hillside.
  const tones = ['#b7ada2', '#a1978d', '#c6bcaf', '#aca298'], rings = [[0, 0, -1.1], [0, 0, 0.1], [0.24, 0.2, 0.28], [0.62, 0.55, 0.12], [0.95, 0.85, -0.45], [1.15, 0.8, -1.5]], N = 20, pos: number[] = [], col: number[] = [], shade = new T.Color()
  const at = (i: number, j: number) => { const [u, v, w] = rings[i], a = (j / N) * Math.PI, wild = i > 1 ? 0.24 * (dice(i, j) - 0.5) : 0; return [Math.cos(a) * (0.72 + u + wild), Math.sin(a) * (0.95 + v + wild) - 0.06, w + wild] }
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < N; j++) for (const [n, tri] of [[[i, j], [i + 1, j], [i, j + 1]], [[i, j + 1], [i + 1, j], [i + 1, j + 1]]].entries()) { shade.set(i ? tones[Math.floor(dice(i * 2 + n, j) * 4)] : '#4a4242'); for (const [p, q] of tri) { pos.push(...at(p, q)); col.push(shade.r, shade.g, shade.b) } }
  kit.mesh(g, kit.colored(pos, col), '#ffffff'); kit.box(g, '#1d1922', 1.5, 1, 0.05, 0, 0, -1.08)
  kit.area(g, '#6b625c', [[-0.72, -1.08], [0.72, -1.08], [0.72, -0.2], [-0.72, -0.2]], { h: 0.13, soft: false }); kit.area(g, '#8d837a', [[-1.3, -0.3], [1.3, -0.3], [1.2, 0.5], [0.2, 0.68], [-1.15, 0.52]], { y: -0.2, h: 0.34, soft: false })
  for (const [a, b] of [[-0.62, 1.4], [0.5, 1.45], [0.05, 1.6]]) kit.tree(g, a, -0.75, 0.5, b, '#7fae55')
  const fire = kit.live(g, 0.02, 0.15, 0.36), flame = kit.live(fire); for (const a of [0, 1.1, 2.2]) kit.rod(fire, '#6b4a35', [-0.13 * Math.cos(a), 0.02, -0.13 * Math.sin(a)], [0.13 * Math.cos(a), 0.05, 0.13 * Math.sin(a)], 0.022); kit.cone(flame, kit.lit('#ff8a1f'), 0.08, 0.2, 0, 0.03, 0, 8); kit.cone(flame, kit.lit('#ffe07a'), 0.045, 0.12, 0, 0.04, 0.03, 8); kit.halo(flame, '#ffa648', 1.2, 0, 0.12, 0.05, { always: true, strength: 0.45 }); kit.disk(fire, '#33302f', 0.06, 0.09, 0.0, 0.2, 0, 0.05, 10); for (const a of [0.5, 2.6, 4.7]) kit.rod(fire, '#4b4038', [0.17 * Math.cos(a), 0, 0.17 * Math.sin(a)], [-0.02 * Math.cos(a), 0.46, -0.02 * Math.sin(a)], 0.01); kit.rod(fire, '#33302f', [0, 0.42, 0], [0, 0.28, 0], 0.006)
  const gang = [['#7a4a5e', '#8a3f2f', -0.42, 0.9], ['#4a6b52', '#33405a', 0.4, -0.7], ['#a8752f', '#5a4a3a', -0.14, 0.2]].map(([c, hat, a, r], i) => { const d = doll(kit, g, c as string, { hat: hat as string, hair: ['#2b2024', '#8a5a2c', '#b8b2a8'][i] }); const arm = limb(kit, d, c as string, 1); kit.disk(arm, '#e9e4d8', 0.026, 0.045, 0.02, -0.225, 0.02).rotation.x = 1.1; return { d, a: a as number, r: r as number, arm, i } })
  const goat = sheep(kit, g, '#e8e0d0'); for (const s of [-1, 1]) kit.rod(goat, '#8a7a5a', [0.17, 0.29, s * 0.02], [0.08, 0.42, s * 0.06], 0.012)
  const boat = rowboat(kit, g, '#5a4a4a', 1.05), law = doll(kit, boat, '#22304e', { hat: '#22304e', trousers: '#22304e' }), helper = doll(kit, boat, '#3d4a63', { hat: '#22304e', trousers: '#22304e' }); law.position.set(-0.32, 0.12, 0); helper.position.set(0.12, 0.05, 0); helper.rotation.y = -Math.PI / 2; for (const s of [-1, 1]) limb(kit, helper, '#3d4a63', s, 0.15).rotation.x = -1.15; const point = limb(kit, law, '#22304e', 1), glassy = kit.live(point, 0.02, -0.2, 0); kit.rod(glassy, '#d9a53c', [0, 0, 0], [0, -0.2, 0], 0.025); const oars = [-1, 1].map((s) => { const o = kit.live(boat, -0.06, 0.2, s * 0.17); kit.rod(o, '#a87a4c', [0, 0.05, -s * 0.09], [0, -0.17, s * 0.4], 0.014); kit.box(o, '#a87a4c', 0.05, 0.02, 0.13, 0, -0.18, s * 0.4); return o })
  // Down the middle of the fjord, in to the cave, and out again: x and z on the map.
  const course = new T.CatmullRomCurve3([[mid(z - 4.6) - 0.3, z - 4.6], [mid(z - 2) + 0.1, z - 2], [x + 1.12, z], [mid(z + 1.8) - 0.5, z + 1.8], [mid(z + 3.9) - 0.6, z + 3.9]].map(([u, v]) => { const a = u - x, b = v - z; return V((a * Math.cos(turn) - b * Math.sin(turn)) / size, -y / size, (a * Math.sin(turn) + b * Math.cos(turn)) / size) }))
  secret('cave', g, {
    seconds: 11.5,
    cues: [[0.1, () => sound.tune('64:.5 67:.5 69:1 67:.5 64:.5 62:1', { bpm: 190, voice: 'wood', vol: 0.12 })], [1.7, () => sound.glide(700, 1100, { dur: 0.15, vol: 0.08 })], ...[2, 2.8, 3.6].map((s): Cue => [s, () => { sound.note(41, { voice: 'wood', dur: 0.15, vol: 0.2 }); sound.hiss({ from: 700, to: 300, dur: 0.4, vol: 0.09 }) }]), [4.4, () => sound.tune('48:1 47:1 48:2', { bpm: 150, voice: 'brass', vol: 0.05 })], [6, () => sound.glide(420, 360, { dur: 0.6, type: 'sawtooth', vol: 0.05 })], [6.9, () => sound.tune('55:.5 51:1', { bpm: 160, voice: 'brass', vol: 0.06 })], [9.4, () => { sound.tune('64:.5 67:.5 69:.5 72:.5 74:1.5', { bpm: 230, voice: 'wood', vol: 0.13 }); sparks.burst(inside(g, 0, 0.4, 0.4), { n: 14, colors: ['#ffa648', '#ffe07a'], up: 1.4, speed: 0.5, size: 0.03 }) }]],
    play(t) {
      // The sheriff looks very carefully. There is only a goat.
      const hide = hold(t, 1.7, 2.05, 8.6, 9), party = t > 9.2 && t < 11 ? 1 : 0
      gang.forEach(({ d, a, r, arm, i }) => { const k = ramp(hide, i * 0.15, 0.7 + i * 0.15); d.position.set(lerp(a, a * 0.6, k), 0.14 + 0.09 * party * Math.abs(Math.sin(t * 9 + i)) + 0.1 * hop(t, 1.65, 1.9), lerp(i === 2 ? 0.05 : 0.3, -0.95, k)); d.rotation.y = t < 5 ? lerp(r, Math.PI, ramp(k, 0, 0.2)) : lerp(r, 0, ramp(k, 0, 0.2)); d.visible = k < 0.97; arm.rotation.x = party ? -2.7 : -1.1 - 0.3 * Math.sin(t * 3 + i) })
      show(flame, (1 - ramp(t, 1.7, 1.9) + ramp(t, 9, 9.3)) * (1 + 0.15 * Math.sin(t * 19))); const out = hold(t, 5.2, 5.8, 8.1, 8.6); show(goat, t > 0 ? out : 0, 0.95); goat.position.set(lerp(-0.1, -0.4, out), 0.14 + 0.06 * hop(t, 6, 6.3), lerp(-0.85, 0.02, out)); goat.rotation.y = -0.7 + 0.3 * Math.sin(t * 2); goat.rotation.z = 0.1 * Math.sin(t * 9) * hold(t, 6, 6.1, 6.6, 6.8)
      const k = 0.5 * ramp(t, 0.6, 4.2) + 0.5 * ramp(t, 7.3, 11.2), way = course.getTangent(k); boat.visible = t > 0.4 && t < 11.3; course.getPoint(k, boat.position); boat.position.y += 0.02 * Math.sin(t * 3); boat.rotation.y = Math.atan2(-way.z, way.x); boat.scale.setScalar(1.05 * Math.max(0.01, hold(t, 0.4, 0.9, 10.9, 11.3)))
      law.rotation.y = lerp(Math.PI / 2, Math.PI - boat.rotation.y, hold(t, 3.7, 4.1, 7.2, 7.6)); point.rotation.x = -1.75 * hold(t, 4.1, 4.4, 6.4, 6.8); glassy.visible = t < 7; law.position.y = 0.12 + 0.05 * boing(t, 6, 20, 4); oars.forEach((o, i) => (o.rotation.y = (i ? 1 : -1) * 0.6 * Math.sin(t * 7) * (t < 4.1 || t > 7.4 ? 1 : 0)))
    },
    idle(t) { flame.scale.setScalar(1 + 0.15 * Math.sin(t * 17)); gang.forEach(({ d, a, r, arm, i }) => { d.visible = true; d.position.set(a, 0.14, i === 2 ? 0.05 : 0.3); d.rotation.y = r + 0.2 * Math.sin(t * 0.8 + i * 2); arm.rotation.x = -1.1 - 0.3 * Math.sin(t * 1.4 + i) }) },
    focus: 0.115, look: [0, 0.45, 0.6], photo: 6, walk: [[0, 72, 38, 0.95], [2, 78, 36, 0.85], [11.5, 86, 33, 0.75]],
  })
}

/** Victor Hugo, who described the fjord without the inconvenience of going there. */
export function hugo({ kit, root, sound, sparks, secret }: World, [x, z]: P2, size: number, lane: P2[]) {
  const g = kit.live(root, x, 0, z), course = new T.CatmullRomCurve3(lane.map(([a, b]) => V((a - x) / size, 0, (b - z) / size))); g.scale.setScalar(size)
  kit.area(g, '#8f8881', [[-0.7, -0.3], [-0.1, -0.5], [0.65, -0.35], [0.75, 0.2], [0.1, 0.45], [-0.6, 0.3]], { y: -0.1, h: 0.3 }); kit.ball(g, '#a39b93', 0.3, -0.5, 0.12, -0.15, 0.17)
  for (const [a, b] of [[-0.02, -0.12], [0.38, -0.12], [-0.02, 0.12], [0.38, 0.12]]) kit.rod(g, '#6b4a35', [a, 0.2, b], [a, 0.42, b], 0.016); kit.box(g, '#8a5a34', 0.52, 0.03, 0.34, 0.18, 0.42, 0); for (let i = 0; i < 4; i++) kit.box(g, '#fff8e6', 0.17, 0.012, 0.22, 0.3, 0.452 + i * 0.013, 0).rotation.y = i * 0.2; kit.disk(g, '#22202b', 0.025, 0.05, 0.02, 0.45, -0.1)
  const he = doll(kit, g, '#22202b', { hair: '#f2f0ea', trousers: '#33303a' }), pen = limb(kit, he, '#22202b', 1); kit.ball(he, '#f2f0ea', 0.075, 0, 0.37, 0.055, 0.075, 0.045); he.rotation.y = Math.PI / 2; he.position.set(-0.17, 0.19, 0); kit.cone(pen, '#ffffff', 0.02, 0.22, 0.03, -0.2, 0.03, 6).rotation.x = 0.4
  const mane = kit.live(he); for (let i = 0; i < 9; i++) { const a = i * 0.7 - 2.8; kit.rod(mane, '#f2f0ea', [0.05 * Math.sin(a), 0.48, -0.02 + 0.05 * Math.cos(a) * 0.5], [0.17 * Math.sin(a), 0.68, -0.02 + 0.1 * Math.cos(a)], 0.012) }
  const words = ['No ship ever', 'ventures in.'].map((s, i) => { const b = kit.live(g, 0.15, 1.5 - i * 0.32, 0); kit.sign(b, s, 0.3); return b }), stroke = kit.live(g, 0.15, 1.5, 0.06); kit.box(stroke, kit.lit('#e8402f'), 1.75, 0.05, 0.02, 0, 0, 0).rotation.z = 0.12
  const bolts = [0, 1, 2].map((n) => { const b = kit.live(g), y0 = 1.5 + n * 0.3; let a: Spot = [-3, y0 + 0.3, -0.7]; for (let i = 1; i <= 9; i++) { const c: Spot = [-3 + i * 0.56, y0 + 0.65 * (dice(i, n) - 0.5) - (i === 9 ? 0.2 : 0), -0.7 + 0.4 * (dice(n, i) - 0.5)]; kit.rod(b, kit.lit('#fffbe0'), a, c, 0.028); if (i === 3 || i === 6) kit.rod(b, kit.lit('#d9ecff'), c, [c[0] + 0.3, c[1] - 0.5, c[2]], 0.014); a = c } kit.halo(b, '#cfe4ff', 3, -0.5, y0, -0.7, { always: true, strength: 0.5 }); return b })
  const ship = ferry(kit, g), flash = [1.4, 1.75, 2.9, 3.2, 4.4]
  secret('hugo', g, {
    seconds: 11.5,
    cues: [[0.2, () => sound.tune('45:1 44:1 45:2', { bpm: 130, voice: 'organ', vol: 0.09 })], ...flash.map((s): Cue => [s, () => { sound.hiss({ from: 4000, to: 300, dur: 0.6, vol: 0.18 }); sound.note(31, { voice: 'wood', dur: 1, vol: 0.28, delay: 0.1 }) }]), ...[0.6, 1, 2.2, 2.5, 3.7, 4].map((s): Cue => [s, () => sound.hiss({ from: 3800, to: 3000, dur: 0.08, vol: 0.05 })]), [6.1, () => { sound.note(50, { voice: 'brass', dur: 0.9, vol: 0.13 }); sound.note(57, { voice: 'brass', dur: 0.9, vol: 0.1 }) }], [8.3, () => sound.hiss({ from: 3000, to: 1400, dur: 0.25, vol: 0.12 })], [8.6, () => sound.tune('60:.5 64:.5 62:.5 60', { bpm: 210, voice: 'wood', vol: 0.12 })]],
    play(t) {
      // Lightning from cliff to cliff, out of a blue sky, exactly as he wrote it. And then the ferry.
      bolts.forEach((b, i) => { b.visible = flash.some((s, n) => n % 3 === i && t > s && t < s + 0.26 && Math.sin((t - s) * 60) > -0.5) }); const shock = hold(t, 1.4, 1.5, 5.4, 6); show(mane, shock); he.position.y = 0.19 + 0.12 * (hop(t, 1.4, 1.7) + hop(t, 6.1, 6.5)); he.rotation.y = lerp(Math.PI / 2, 0.1, hold(t, 6.1, 6.4, 8, 8.3)); pen.rotation.x = -1.25 + (t < 6 || t > 8.2 ? 0.25 * Math.sin(t * 15) : 0) * (t ? 1 : 0)
      words.forEach((w, i) => show(w, t > 4.7 + i * 0.35 && t < 11 ? pop(part(t, 4.7 + i * 0.35, 5 + i * 0.35)) * (1 - ramp(t, 10.6, 11)) : 0)); const k = part(t, 8.3, 8.6); stroke.visible = k > 0.02 && t < 10.9; stroke.scale.x = Math.max(0.01, k * (1 - ramp(t, 10.5, 10.85)))
      // In from the mouth of the fjord, past his elbow, and on.
      const go = part(t, 4.6, 11.4), way = course.getTangentAt(go); ship.visible = t > 4.6 && t < 11.4; course.getPointAt(go, ship.position); ship.position.y = 0.03 * Math.sin(t * 2.4); ship.rotation.set(0, Math.atan2(-way.z, way.x), 0); ship.scale.setScalar(1.15 * Math.max(0.01, hold(t, 4.6, 4.9, 10.8, 11.4)))
      if (t > 4.4 && t < 4.45) sparks.burst(inside(g, 0.2, 0.5, 0), { n: 8, colors: ['#fffbe0', '#d9ecff'], up: 1.2, speed: 0.7, size: 0.03 })
    },
    idle(t) { pen.rotation.x = -1.25 + 0.2 * Math.sin(t * 9) * Math.max(0, Math.sin(t * 0.6)); he.rotation.y = Math.PI / 2 - 0.35 * Math.max(0, Math.sin(t * 0.35)) },
    focus: 0.16, look: [0, 1.15, 0.2], photo: 7.6, walk: [[0, 10, 30], [11.5, 15, 25]],
  })
}

/** Landa: the same field, for two thousand years. */
export function landa({ kit, root, sound, sparks, act }: World, [x, y, z]: Spot, size: number) {
  const g = kit.live(root, x, y, z); g.scale.setScalar(size)
  kit.area(g, '#a9c46c', [[-2.1, -1.05], [1.9, -1.15], [2.2, 0.5], [1.4, 1.15], [-1.7, 1.1], [-2.3, 0.2]], { y: -0.4, h: 0.43 })
  const long = (p: T.Object3D, w: number, i: number) => { const h = kit.live(p); kit.box(h, '#8d837a', w, 0.13, 0.5); kit.box(h, '#7a5a42', w * 0.94, 0.17, 0.44, 0, 0.06, 0); const r = kit.cut(h, ['#b89a62', '#a98b56', '#c4a66e'][i % 3], [[-0.36, 0], [0.36, 0], [0.05, 0.36], [-0.05, 0.36]], w * 1.04, 0, 0.18, 0); r.rotation.y = Math.PI / 2; kit.box(h, '#3b2f28', 0.14, 0.19, 0.02, w * 0.12, 0.02, 0.255); kit.rod(h, '#7a5a42', [-w * 0.52, 0.55, 0], [w * 0.52, 0.55, 0], 0.025); return h }
  const plots: [number, number, number][] = [[-1.2, -0.55, 1.3], [0.55, -0.6, 1.4], [-1.2, 0.47, 1.2]], today = plots.map(([a, b, w], i) => { const h = long(g, w, i); h.position.set(a, 0.03, b); return h })
  const past = [[-1.2, 0.47, 1.1], [0.5, -0.62, 1.35], [-1.2, -0.55, 1.3], [1.5, 0.26, 0.9], [-1.25, 0.45, 1.2], [0.6, -0.6, 1.2], [-1.15, -0.57, 1.15], [1.5, 0.28, 0.85]].map(([a, b, w], i) => { const h = long(g, w, i); h.position.set(a, 0.03, b); h.rotation.y = 0.16 * (dice(i, 2) - 0.5); return { h, s: 0.9 + i * 0.85 } })
  const gran = doll(kit, g, '#8a6a4a', { skirt: '#6d5238', scarf: '#c9b78f' }), stir = limb(kit, gran, '#8a6a4a', 1), pot = kit.live(g, 0.32, 0.03, 0.56); gran.position.set(0.1, 0.03, 0.46); gran.rotation.y = 1.1; kit.lathe(pot, '#33302f', [[0, 0.06], [0.09, 0.06], [0.12, 0.14], [0.1, 0.2]], 0, 0, 0, 12); kit.ball(pot, kit.lit('#ff9a3a'), 0.07, 0, 0.04, 0, 0.03); kit.rod(stir, '#a87a4c', [0.02, -0.12, 0.02], [0.04, -0.28, 0.04], 0.012)
  const kids = ['#c8553d', '#5b7a4a'].map((c, i) => { const d = doll(kit, g, c, { hair: i ? '#e0b04a' : '#8a5a2c' }); return d }), signs = ['1500 BC', '800 BC', 'AD 1', 'AD 300', 'AD 600', 'today'].map((s) => { const b = kit.live(g, 0.1, 1.15, 0.1); kit.sign(b, s, 0.28); return b }), at = [0.9, 2.3, 3.8, 5.2, 6.7, 8.6]
  const guest = doll(kit, g, '#3f8fbf', { hat: '#ffffff' }); guest.position.set(1.15, 0.03, 0.62); guest.rotation.y = -2.1; const snap = limb(kit, guest, '#3f8fbf', 1); kit.box(snap, '#22202b', 0.08, 0.05, 0.05, 0, -0.2, 0.02)
  act('landa', g, {
    seconds: 11,
    cues: [[0.3, () => sound.glide(300, 120, { dur: 0.6, vol: 0.08 })], ...past.flatMap(({ s }, i): Cue[] => [[s, () => { sound.note(48 + (i % 4) * 2, { voice: 'wood', dur: 0.12, vol: 0.22 }); sound.note(55 + (i % 4) * 2, { voice: 'wood', dur: 0.1, vol: 0.15, delay: 0.14 }) }]]), ...at.map((s, i): Cue => [s, () => sound.note(67 + i * 2, { voice: 'glass', dur: 0.4, vol: 0.09 })]), [8.6, () => sound.tune('60:.5 64:.5 67:.5 72:1.5', { bpm: 210, voice: 'bell', vol: 0.1 })]],
    play(t, dt) {
      // Houses come and go. Grandmother is still stirring.
      const now = 1 - ramp(t, 0.2, 0.7) + pop(part(t, 8.6, 9)); today.forEach((h, i) => { const k = t < 1 ? now : pop(part(t, 8.6 + i * 0.16, 9 + i * 0.16)); h.visible = k > 0.02; h.scale.set(1, Math.max(0.01, k), 1) })
      past.forEach(({ h, s }, i) => { const k = pop(part(t, s, s + 0.35)) * (1 - ramp(t, s + 1.75, s + 2.15)) * (1 - ramp(t, 8.2, 8.5)); h.visible = t > s && k > 0.02; h.scale.set(1, Math.max(0.01, k), 1); h.rotation.z = 0.12 * ramp(t, s + 1.7, s + 2.15) * (i % 2 ? 1 : -1); if (dt && t > s + 1.85 && t - dt <= s + 1.85) sparks.burst(inside(g, h.position.x, 0.15, h.position.z + 0.2), { n: 10, colors: ['#c4a66e', '#a98b56'], up: 0.9, speed: 0.7, size: 0.035 }) })
      stir.rotation.x = -1.1 + 0.25 * Math.sin(t * 7); stir.rotation.z = 0.3 * Math.cos(t * 7); const old = t > 0.5 && t < 8.7; gran.visible = pot.visible = true; kids.forEach((d, i) => { d.visible = old; const a = -t * 2.3 + i * 0.7; d.position.set(0.24 + Math.cos(a) * 0.5, 0.03 + 0.05 * Math.abs(Math.sin(t * 13 + i)), 0.53 + Math.sin(a) * 0.36); d.rotation.y = Math.atan2(0.5 * Math.sin(a), -0.36 * Math.cos(a)); show(d, hold(t, 0.5, 0.8, 8.4, 8.7), 0.62) }); show(guest, 1 - ramp(t, 0.3, 0.5) + ramp(t, 8.7, 9)); snap.rotation.x = -1.7 * hold(t, 9.2, 9.5, 10.4, 10.8)
      signs.forEach((s, i) => { const end = at[i + 1] ?? 10.6; show(s, t > at[i] && t < end - 0.05 ? pop(part(t, at[i], at[i] + 0.25)) : 0) })
    },
    idle(t) { stir.rotation.x = -1.1 + 0.2 * Math.sin(t * 3); stir.rotation.z = 0.25 * Math.cos(t * 3); kids.forEach((d) => (d.visible = false)) },
    focus: 0.11, look: [0, 0.4, 0.1], photo: 5, walk: [[0, -22, 36], [11, -4, 33]],
  })
}

export const BENDS = 27
/** The road up from Lysebotn. The wall it climbs goes from `[x, z]` straight back: `wide` to each side, `deep`, and `high`. */
export function hairpins({ kit, root, sound, act }: World, [x, z]: P2, wide: number, deep: number, high: number, height: (x: number, z: number) => number) {
  // Every bend has its own place, the odd ones to the left, and is rounded off over `D` of a leg. The first leg comes up from the quay.
  const N = BENDS + 1, D = 0.13, bend = (j: number) => (j % 2 ? -1 : 1) * wide * (0.82 + 0.18 * Math.sin(j * 1.7) * Math.cos(j * 0.45)), QUAY: P2 = [x + 0.15, z + 0.5]
  const leg = (r: number): P2 => { const i = Math.min(BENDS, Math.floor(r)), j = Math.min(BENDS, Math.max(1, Math.round(r))), d = r - j, e = Math.max(0, D - Math.abs(d)), done = (j - 1 + ramp(d, -D, D)) / BENDS; return [x + lerp(bend(i), bend(i + 1), r - i) - (Math.sign(bend(j)) * wide * e * e) / D, z - deep * (0.2 * (r / N) + 0.8 * done)] }
  const row = (k: number): P2 => { const r = k * N; if (r > 0.75) return leg(r); const q = r / 0.75, [c, d] = leg(0.75), u = (1 - q) ** 2, v = 2 * q * (1 - q), w = q * q; return [u * QUAY[0] + v * QUAY[0] + w * c, u * QUAY[1] + v * d + w * d] }
  const stops = [0, 0.15, 0.3, 0.45, 0.6, 0.75, ...Array.from({ length: BENDS }, (_, j) => [-0.35, -D, -D / 2, 0, D / 2, D, 0.35].map((o) => j + 1 + o)).flat(), N], points = stops.map((r) => row(r / N))
  trail(kit, root, '#6a6e78', points, 0.085, height, 0.08)
  // On the top it goes past the car park and over the mountains.
  const [ex, ez] = points[points.length - 1]; trail(kit, root, '#6a6e78', [[ex, ez], [ex + 0.32, ez - 0.25], [ex + 0.1, ez - 0.75], [x + 0.75, z - deep - 1], [x + 0.1, z - deep - 1.6], [x - 0.1, z - deep - 2.6], [x - 0.15, -22.44]], 0.085, height, 0.08); trail(kit, root, '#6a6e78', [[ex, ez], [x + 0.9, z - deep - 0.13], [x + 0.49, z - deep - 0.16]], 0.085, height, 0.08)
  { const y = Math.max(0.1, height(...QUAY)); kit.box(root, '#a59d93', 0.7, y + 0.12, 0.42, QUAY[0], -0.05, QUAY[1] + 0.25) }
  // One of the bends is inside the mountain: two dark mouths, one above the other, and a lump of rock around the corner.
  const [hx, hz] = leg(5), hy = height(hx, hz), hole = kit.group(root); kit.hill(kit.group(hole, hx + 0.08, hy - 0.08, hz - 0.03), 0, 0, 0.29, 0.42, { stretch: 1.5, colors: ['#a1978d', '#b7ada2'], seed: 3, rough: 0.2 })
  for (const r of [4.79, 5.21]) { const [a, b] = leg(r), y = height(a, b) + 0.06; const arch = (w: number, h: number): P2[] => [[-w, -0.02], [w, -0.02], [w, h * 0.6], [w * 0.6, h], [-w * 0.6, h], [-w, h * 0.6]]; for (const [c, w, h, o] of [['#d3d1c9', 0.062, 0.14, 0], ['#1d1922', 0.046, 0.115, 0.004]] as const) kit.cut(hole, c, arch(w, h), 0.12, a - 0.05 + o, y, b).rotation.y = Math.PI / 2 }
  const g = kit.live(root, x, 0, z), top = V(0, high, -deep), car = kit.live(g), body = kit.car(car, '#f2c23a', 0, 0, 0, 'plain'); body.scale.setScalar(0.3); const load = kit.live(car); kit.box(load, '#8a5a3a', 0.07, 0.022, 0.05, -0.006, 0.077, 0)
  kit.box(g, '#8f9498', 0.95, 0.07, 0.46, 0, high - 0.04, -deep - 0.2); kit.box(g, '#f4f1ea', 0.36, 0.16, 0.2, 0.52, high, -deep - 0.38); kit.box(g, '#c8553d', 0.42, 0.03, 0.26, 0.52, high + 0.16, -deep - 0.38)
  const pair = ['#e8402f', '#3f8fbf'].map((c, i) => { const d = doll(kit, g, c, { hair: i ? '#e0b04a' : '#4a2f22', skin: '#dfe0a0' }); return { d, arms: [-1, 1].map((s) => limb(kit, d, c, s)), i } }), stars = [0, 1, 2, 3, 4, 5].map(() => { const s = kit.live(g); kit.ball(s, kit.lit('#ffd23f'), 0.028); return s }), ewe = sheep(kit, g); ewe.scale.setScalar(0.45); ewe.position.set(-0.5, high + 0.02, -deep - 0.1)
  const count = [1, 9, 18, 27].map((n) => { const b = kit.live(g); kit.sign(b, `${n}`, 0.3); return { b, n } }), UP = 7.2, far = (t: number) => part(t, 0.3, UP) ** 0.9
  const put = (k: number, turn = 0) => { const up = (a: number, b: number) => Math.max(0, height(a, b), height(a, b - 0.05), height(a, b + 0.05)), [a, b] = row(k), [c, d] = row(Math.min(1, k + 0.0012)), y = up(a, b), y2 = up(c, d), l = Math.hypot(c - a, d - b) || 1; car.position.set(a - x, y + 0.09, b - z); car.rotation.set(0, Math.atan2(-(d - b), c - a) + turn, Math.atan2(y2 - y, l) * Math.cos(turn), 'YXZ'); body.visible = load.visible = Math.abs(k * N - 5) > 0.17 /* out of sight in the tunnel */ }
  const eye = kit.live(g)
  act('road', g, {
    seconds: 12,
    cues: [[0.3, () => sound.glide(90, 210, { dur: 6.8, type: 'sawtooth', vol: 0.045 })], ...Array.from({ length: BENDS }, (_, i): Cue => { const k = (i + 1) / (BENDS + 1); return [0.3 + (UP - 0.3) * k ** (1 / 0.9), () => { sound.note(60 + ((i * 7) % 24), { voice: 'wood', dur: 0.06, vol: 0.12 }); if (i % 3 === 0) sound.glide(1300, 1700, { dur: 0.09, vol: 0.03 }) }] }), [7.4, () => sound.tune('60:.5 64:.5 67:1', { bpm: 210, voice: 'brass', vol: 0.08 })], [8.3, () => sound.glide(600, 250, { dur: 1.6, vol: 0.06, type: 'triangle' })], [10.6, () => sound.glide(320, 270, { dur: 0.4, type: 'sawtooth', vol: 0.05 })]],
    play(t) {
      const back = ramp(t, 11.2, 11.5), k = far(t) * (t > 11.3 ? 0 : 1); put(k * 0.998); car.scale.setScalar(Math.max(0.01, 1 - hold(t, 11.1, 11.3, 11.4, 11.8))); if (t > UP && t < 11.3) { car.position.set(lerp(car.position.x, 0.1, ramp(t, UP, UP + 0.4)), high + 0.035, -deep - 0.33 * ramp(t, UP, UP + 0.4)); car.rotation.set(0, 0.2, 0) }
      const at = k * (BENDS + 1); count.forEach(({ b, n }, i) => { const next = count[i + 1]?.n ?? 99, on = t > 0.4 && t < 10.8 && at >= (i ? n : 0.6) && at < next; show(b, on ? 1 + 0.2 * boing(t, 0.3 + (UP - 0.3) * (n / (BENDS + 1)) ** (1 / 0.9), 14, 5) : 0, 0.9); b.position.set(car.position.x, car.position.y + 0.5, car.position.z + 0.05) })
      eye.position.set(car.position.x * 0.35, car.position.y + 0.25, car.position.z); if (t > UP) eye.position.y = high + 0.3
      // Their heads are still going round the corners.
      pair.forEach(({ d, arms, i }) => { const s = 7.6 + i * 0.25, a = t * 4.2 + i * 2.5, r = 0.12 * ramp(t, s, s + 0.6); show(d, hold(t, s, s + 0.25, 10.9, 11.2), 0.62); d.position.set(-0.18 + i * 0.48 + Math.cos(a) * r, high + 0.03, -deep - 0.1 + Math.sin(a) * r * 0.35); d.rotation.set(0, Math.sin(a * 0.7), 0.22 * Math.sin(t * 5 + i)); arms.forEach((m, n) => (m.rotation.z = (n ? 1 : -1) * (1.4 + 0.3 * Math.sin(t * 6 + n)))) })
      stars.forEach((s, i) => { const p = pair[i % 2].d.position, a = t * 6 + i * 2.1; show(s, hold(t, 8, 8.3, 10.8, 11.1)); s.position.set(p.x + 0.14 * Math.cos(a), p.y + 0.38, p.z + 0.14 * Math.sin(a)) }); ewe.rotation.y = -0.9 + 0.5 * hold(t, 8, 8.5, 10.6, 11); ewe.position.y = high + 0.02 + 0.06 * hop(t, 10.6, 10.9); void back; void top
    },
    idle(t) { put(0.499 - 0.499 * Math.cos(t * 0.05), Math.PI * ramp(-Math.sin(t * 0.05), -0.05, 0.05)) },
    focus: 0.1, look: eye, photo: 9.2, walk: [[0, 8, 26], [12, 16, 24]],
  })
  void TAU
}
