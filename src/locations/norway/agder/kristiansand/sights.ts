// The stories that came with the city map: the canal, the park, the school at sea, the big gun and the zoo gate. Each is built in a frame of its own: ground or sea at y = 0, facing +z.
import * as T from 'three'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { Kit, P2 } from '@/engine/kit'
import type { World3D } from '@/engine/world'
import { V, WHITE, doll, size, spot, statue, type Cue } from '../parts'
import type place from './location'

export type W = World3D<keyof typeof place.secrets>

/** A slice of a `kit.boat` of the same length: a stripe round the hull when `k` is over 1, a deck when it is under. */
export const plan = (kit: Kit, b: T.Object3D, tone: string, len: number, k: number, y: number, h: number) => kit.area(b, tone, ([[-0.5, -0.17], [0.175, -0.17], [0.5, 0], [0.175, 0.17], [-0.5, 0.17]] as P2[]).map(([x, z]): P2 => [x * len * k, z * len * k]), { soft: false, y, h })

/** Fiskebrygga: a customer, a fishmonger, and a cod with other plans. */
export function fishquay({ kit, sound, sparks, act }: W, F: T.Object3D) {
  const g = kit.live(F)
  kit.box(g, '#b08a5c', 3.9, 0.1, 1.9, 0, -0.03, 0.25); for (let i = 0; i < 9; i++) kit.box(g, '#96724a', 0.02, 0.012, 1.9, -1.75 + i * 0.44, 0.07, 0.25); for (const x of [-1.8, -0.6, 0.6, 1.8]) kit.rod(g, '#7a5a3c', [x, -0.35, 1.1], [x, 0.22, 1.1], 0.05)
  kit.box(g, '#a99184', 4.1, 0.28, 1.5, 0, -0.275, -1.15)
  for (const [x, c] of [[-1.35, '#b8402f'], [0, '#e2a63c'], [1.35, WHITE]] as const) kit.house(g, c, x, -1.24, { w: 1.1, d: 1, h: 0.85, y: 0, roof: '#54525c', chimney: false })
  // The stall: ice, prawns, crabs, and a tank with something alive in it.
  kit.box(g, '#e9eef0', 1.7, 0.34, 0.46, -0.25, 0.07, -0.1); kit.box(g, '#3b7ea1', 1.74, 0.05, 0.5, -0.25, 0.4, -0.1); kit.box(g, '#f4fbff', 1.6, 0.05, 0.4, -0.25, 0.43, -0.1)
  for (let i = 0; i < 26; i++) kit.ball(g, i % 3 ? '#ff9a7a' : '#ffb59a', 0.035, -0.98 + 0.42 * dice(i, 2), 0.5 + 0.04 * dice(i, 5), -0.24 + 0.28 * dice(i, 3), 0.025); for (let i = 0; i < 4; i++) { kit.ball(g, '#c8502f', 0.075, -0.4 + i * 0.17, 0.5, -0.1 + 0.08 * (i % 2), 0.04, 0.06); for (const s of [-1, 1]) kit.ball(g, '#c8502f', 0.03, -0.4 + i * 0.17 + s * 0.08, 0.5, 0.0 + 0.08 * (i % 2)) }
  for (const x of [-1.1, 0.6]) kit.rod(g, '#ffffff', [x, 0.07, 0.22], [x, 1.15, 0.22], 0.02); for (let i = 0; i < 7; i++) { const b = kit.box(g, i % 2 ? '#ffffff' : '#3b7ea1', 0.26, 0.03, 0.75, -1.03 + i * 0.26, 1.16, 0.02); b.rotation.x = 0.16 }
  kit.sign(g, 'FISK', 0.26, -0.25, 1.24, 0.42, { bg: '#fffdf6', ink: '#23356b' })
  const water = new T.MeshStandardMaterial({ color: '#8fd4e6', transparent: true, opacity: 0.45, roughness: 0.2 }); kit.box(g, '#6b7078', 0.7, 0.16, 0.5, 1.15, 0.07, 0.05); kit.box(g, water, 0.64, 0.4, 0.44, 1.15, 0.23, 0.05)
  const fish = (tone: string, s: number) => { const f = kit.live(g), b = kit.group(f); b.scale.setScalar(s); kit.ball(b, tone, 0.17, 0, 0, 0, 0.07, 0.045); kit.ball(b, '#f2ead2', 0.13, 0.02, -0.03, 0, 0.045, 0.04); const tail = kit.live(b, -0.15, 0, 0); kit.cut(tail, tone, [[0.02, 0], [-0.1, 0.08], [-0.07, 0], [-0.1, -0.08]], 0.015); for (const z of [-1, 1]) kit.ball(b, '#1f181a', 0.012, 0.12, 0.02, z * 0.034); kit.cut(b, tone, [[-0.05, 0.05], [0.05, 0.05], [0, 0.11]], 0.012); return { f, tail } }
  const cod = fish('#9a8a5a', 1.5), others = ['#7f8f6a', '#a8925f'].map((c) => fish(c, 0.85))
  const seller = kit.person(g, -0.2, 0.07, -0.5, { coat: '#f4f7f8', trousers: '#3a4660', hair: '#b5642f', size: 1.5 }); kit.box(seller.g, '#e8842c', 0.17, 0.24, 0.02, 0, 0.1, 0.095)
  const guest = kit.person(g, 0.35, 0.07, 0.85, { coat: '#d8573c', trousers: '#4a4658', hair: '#d8d8d8', size: 1.45, turn: 2.7 }), hat = kit.live(guest.head, 0, 0.1, 0); kit.disk(hat, '#f0d9a0', 0.16, 0.02); kit.disk(hat, '#f0d9a0', 0.09, 0.08); kit.disk(hat, '#3b7ea1', 0.092, 0.025, 0, 0.02, 0)
  const child = kit.person(g, 0.9, 0.07, 0.72, { coat: '#ffd23f', trousers: '#3f9a94', hair: '#6d4630', size: 1.05, turn: 2.6 }), bag = kit.live(guest.armR, 0.03, -0.24, 0); kit.box(bag, '#ffffff', 0.12, 0.14, 0.06, 0, -0.08, 0); kit.ball(bag, '#ff9a7a', 0.05, 0, 0.07, 0, 0.03)
  const gull = kit.gull(g, 0, 0, 0, 1.15), prawn = kit.live(gull, 0.2, 0.02, 0); kit.ball(prawn, '#ff9a7a', 0.045, 0, 0, 0, 0.03)
  // Tank, hands, counter, hat, water.
  const TANK = V(1.15, 0.42, 0.05), HAND = V(-0.2, 0.7, -0.28), STEPS: [t: number, p: T.Vector3, high: number][] = [[4.5, HAND, 0], [5.05, V(-0.55, 0.55, -0.05), 0.2], [5.55, V(0.35, 0.98, 0.85), 0.1], [6.35, V(0.9, -0.12, 2.05), 0.75]]
  act('fishquay', g, {
    seconds: 10.5,
    cues: [[0.3, () => sound.tune('67:.5 69:.5 71', { voice: 'glass', bpm: 160, vol: 0.08 })], [1.4, () => sound.glide(420, 640, { dur: 0.25, type: 'triangle', vol: 0.08 })], [2.4, () => sound.hiss({ from: 900, to: 1500, dur: 0.4, vol: 0.12 })], ...[3.2, 3.45, 3.7, 3.95].map((s): Cue => [s, () => sound.note(50 + (s > 3.6 ? 2 : 0), { voice: 'wood', dur: 0.1, vol: 0.16 })]), [4.5, () => sound.glide(300, 800, { dur: 0.3, type: 'triangle', vol: 0.09 })], [5.05, () => { sound.note(47, { voice: 'wood', vol: 0.2 }); sparks.burst(spot(g, -0.55, 0.55, 0), { n: 14, colors: ['#ffffff', '#ff9a7a'], up: 1, size: 0.035 }) }], [5.55, () => sound.note(60, { voice: 'wood', vol: 0.2 })],
      [6.35, () => { sound.hiss({ from: 1600, to: 350, dur: 0.6, vol: 0.2 }); sparks.burst(spot(g, 0.9, 0, 2.05), { n: 34, colors: ['#ffffff', '#bfeaf5'], up: 2, speed: 0.7, gravity: 5, size: 0.05 }) }], [7.3, () => [0, 1].forEach((i) => sound.glide(1500, 1050, { dur: 0.22, delay: i * 0.28, type: 'triangle', vol: 0.05 }))], [8.6, () => sound.tune('72:.5 76:.5 79', { voice: 'glass', bpm: 190 })]],
    idle(t) { child.head.rotation.x = 0.2 + 0.1 * Math.sin(t) },
    play(t) {
      others.forEach(({ f, tail }, i) => { const k = t * (0.9 + 0.2 * i) + i * 3; f.position.set(1.15 + 0.16 * Math.cos(k), 0.34 + 0.12 * i + 0.02 * Math.sin(k * 2), 0.05 + 0.08 * Math.sin(k)); f.rotation.y = Math.atan2(-Math.cos(k), -Math.sin(k)); tail.rotation.y = 0.5 * Math.sin(t * 9 + i) })
      const lift = ramp(t, 2.4, 3.2), n = STEPS.findLastIndex(([s]) => t >= s), flop = hold(t, 3, 3.2, 6.2, 6.4), back = part(t, 9.7, 10.2), p = cod.f.position
      if (n < 0) p.lerpVectors(TANK, HAND, lift).setY(lerp(TANK.y, HAND.y, lift) + 0.36 * hop(lift, 0, 1))
      else { const [s, a] = STEPS[n], next = STEPS[n + 1]; if (next) { const k = part(t, s, next[0]); p.lerpVectors(a, next[1], k); p.y += next[2] * hop(k, 0, 1) } else p.copy(TANK) }
      size(cod.f, t >= 6.35 ? pop(back) * (back > 0 ? 1 : 0) : 1); cod.f.rotation.set(0, n > 1 ? -1.2 : 0.2 + 0.1 * Math.sin(t * 1.3), 0.6 * Math.sin(t * 24) * flop); cod.tail.rotation.y = 0.5 * Math.sin(t * (flop ? 30 : 7)) * (t >= 0 ? 1 : 0)
      const point = hold(t, 1.2, 1.5, 2.6, 3), hug = hold(t, 2.3, 2.6, 4.5, 4.8), oh = hold(t, 5, 5.2, 7.6, 8), give = hold(t, 8.2, 8.5, 9.6, 10)
      seller.armL.rotation.x = -1.9 * hug - 1.3 * give; seller.armR.rotation.x = -1.9 * hug; seller.armL.rotation.z = -2.3 * oh; seller.armR.rotation.z = 2.3 * oh; seller.head.rotation.y = 0.7 * hold(t, 1.8, 2, 2.5, 2.8) + 0.5 * oh; seller.g.rotation.z = 0.12 * Math.sin(t * 20) * hold(t, 3.1, 3.3, 4.4, 4.6)
      guest.armR.rotation.x = -1.6 * point; guest.g.rotation.y = lerp(2.7, 0.25, hold(t, 6, 6.3, 7.8, 8.2)); guest.g.position.y = 0.07 - 0.12 * boing(t, 5.55, 14, 6); hat.position.y = 0.1 + 0.35 * hop(t, 5.55, 6); hat.rotation.z = 1.2 * hop(t, 5.55, 6); guest.armL.rotation.z = -1.4 * hold(t, 5.6, 5.8, 6.6, 7); size(bag, hold(t, 8.5, 8.8, 9.9, 10.3))
      const joy = hold(t, 6.4, 6.6, 7.8, 8.1); child.armL.rotation.z = -2.6 * joy; child.armR.rotation.z = 2.6 * joy; child.g.position.y = 0.07 + 0.13 * joy * Math.abs(Math.sin(t * 9)); child.g.rotation.y = lerp(2.6, 0.2, hold(t, 5.9, 6.2, 8, 8.4))
      // Somebody up there has noticed that nobody is watching the prawns.
      const k = part(t, 6.6, 9), dive = hop(k, 0, 1) ** 1.3; size(gull, 1.15 * hold(t, 6.6, 6.8, 8.7, 9)); gull.position.set(lerp(2.6, -3.4, k), lerp(2.6, 0.64, dive), lerp(0.7, 0, dive)); gull.rotation.set(0, Math.PI, lerp(-0.4, 0.4, k)); gull.flap(t * (k > 0.5 ? 16 : 5)); prawn.visible = k > 0.5
    },
    focus: 0.17, look: [0, 0.9, 0.5], photo: 5.8, walk: [[0, -14, 30], [10, 6, 26]],
  })
}

/** Ravnedalen: a shooting range that was told to become a park. */
export function ravnedalen({ kit, sound, sparks, secret }: W, F: T.Object3D) {
  // A bowl with a cliff behind it.
  kit.area(F, '#a7cf83', Array.from({ length: 11 }, (_, i): P2 => [Math.cos((i / 11) * TAU) * 2.6 * (0.92 + 0.16 * dice(i, 3)), 0.1 + Math.sin((i / 11) * TAU) * 2.1 * (0.92 + 0.16 * dice(i, 6))]), { y: -0.05, h: 0.09 })
  {
    // One broken wall of rock, from the grass up to the ledge and down again behind.
    const N = 13, row = [[0, 0], [0.04, 0.24], [0.16, 0.5], [0.2, 0.76], [0.36, 1], [0.8, 0.96], [1.15, 0]], pos: number[] = [], col: number[] = [], c = new T.Color(), high = (i: number) => 1.95 * Math.sin((i / N) * Math.PI) ** 0.45 * (0.82 + 0.3 * dice(i, 4))
    const p = (i: number, j: number): [number, number, number] => { const bow = Math.sin((i / N) * Math.PI), edge = j && j < 6 && i && i < N ? 1 : 0; return [-2.55 + (i / N) * 5.1 + edge * 0.24 * (dice(i, j + 20) - 0.5), high(i) * row[j][1] * (1 + edge * 0.12 * (dice(i, j + 3) - 0.5)) - 0.03, -1.42 - 0.35 * bow - row[j][0] * (0.35 + 0.65 * bow) + edge * 0.2 * (dice(i, j + 40) - 0.5)] }
    for (let j = 0; j < 6; j++) for (let i = 0; i < N; i++) { const q = [p(i, j), p(i + 1, j), p(i, j + 1), p(i + 1, j + 1)]; for (const tri of [[0, 1, 2], [1, 3, 2]]) { c.set(j > 3 ? '#86ad68' : ['#8b8e8a', '#9a9c97', '#a5a69f'][Math.floor(dice(i * 2 + tri[0], j) * 3)]).multiplyScalar(0.92 + 0.12 * dice(i, j + tri[0])); for (const k of tri) { pos.push(...q[k]); col.push(c.r, c.g, c.b) } } }
    kit.mesh(F, kit.colored(pos, col), '#ffffff'); for (const i of [3, 5, 8, 10]) { const [x, y, z] = p(i, 4); kit.spruce(F, x, z - 0.18, 0.5, y - 0.06) }
  }
  const g = kit.live(F), pool = kit.live(g, 0.35, 0.03, 0.55); kit.area(pool, '#d9cbb0', Array.from({ length: 10 }, (_, i): P2 => [Math.cos((i / 10) * TAU) * 1.12 * (0.86 + 0.24 * dice(i, 1)), Math.sin((i / 10) * TAU) * 0.72 * (0.86 + 0.24 * dice(i, 1))]), { h: 0.02 }); kit.area(pool, kit.water('#3f93b5', '#b7e2ec'), Array.from({ length: 10 }, (_, i): P2 => [Math.cos((i / 10) * TAU) * (0.86 + 0.24 * dice(i, 1)), Math.sin((i / 10) * TAU) * 0.6 * (0.86 + 0.24 * dice(i, 1))]), { h: 0.035 })
  const swans = [0, 1].map(() => { const s = kit.live(g); kit.ball(s, '#ffffff', 0.13, 0, 0.05, 0, 0.08, 0.08); kit.ball(s, '#ffffff', 0.07, -0.1, 0.09, 0, 0.05); kit.tube(s, '#ffffff', [[0.09, 0.07, 0], [0.16, 0.17, 0], [0.11, 0.26, 0], [0.17, 0.29, 0]], 0.022); kit.cone(s, '#f08a3a', 0.016, 0.06, 0.18, 0.285, 0, 6).rotation.z = -Math.PI / 2; return s })
  const trees = ([[-1.75, -0.55, 0.95, '#6fae5c'], [-2.1, 0.5, 0.8, '#8fc36a'], [1.9, -0.6, 1.05, '#5f9a54'], [2.15, 0.45, 0.8, '#d8879a'], [-0.7, -0.85, 0.85, '#8fc36a'], [1, -0.85, 0.9, '#6fae5c'], [-1.5, 1.4, 0.65, '#d8879a']] as const).map(([x, z, h, c]) => { const t = kit.live(g, x, 0.03, z); kit.tree(t, 0, 0, h, 0, c); return t })
  const beds = kit.live(g); for (let i = 0; i < 22; i++) kit.ball(beds, ['#e8546a', '#ffd23f', '#ffffff', '#b06ac0'][i % 4], 0.045, -1.42 + 0.075 * (i % 11), 0.07, 0.95 + 0.12 * Math.floor(i / 11) + 0.05 * Math.sin(i), 0.05)
  const targets = [-1.1, -0.3, 0.5, 1.3].map((x) => { const t = kit.live(g, x, 0.03, -1.05); kit.rod(t, '#7a5a3c', [0, 0, 0], [0, 0.4, 0], 0.02); for (const [r, c, z] of [[0.24, '#ffffff', 0], [0.17, '#2b2d36', 0.012], [0.1, '#ffffff', 0.024], [0.045, '#d2322c', 0.036]] as const) kit.disk(t, c, r, 0.02, 0, 0.5, z, r, 18).rotation.x = Math.PI / 2; return t })
  const men = [-1.1, -0.3, 0.5, 1.3].map((x, i) => { const p = kit.person(g, x, 0.04, 1.25, { coat: '#23356b', trousers: '#5b6472', hair: ['#6d4630', '#e0b04a', '#2b2024', '#b5642f'][i], size: 1.2, turn: Math.PI }); kit.disk(p.head, '#23262e', 0.095, 0.07, 0, 0.08, 0); const gun = kit.live(p.armR, 0.03, -0.16, 0); kit.rod(gun, '#6b4630', [0, 0.02, -0.1], [0, 0, 0.12], 0.022); kit.rod(gun, '#3a3d46', [0, 0, 0.1], [0, 0, 0.4], 0.012); const spade = kit.live(p.armR, 0.03, -0.16, 0); kit.rod(spade, '#a87a4c', [0, 0, -0.18], [0, 0, 0.26], 0.014); kit.box(spade, '#8fa3ad', 0.1, 0.015, 0.14, 0, -0.007, 0.32); return { p, gun, spade, x } })
  const [PX, PZ] = [-1.25, 0], plinth = kit.group(g, PX, 0.03, PZ); kit.box(plinth, '#b9b4ab', 0.44, 0.34, 0.44); kit.box(plinth, '#cfcac0', 0.5, 0.05, 0.5, 0, 0.34, 0)
  const dress = (o: ReturnType<Kit['person']>, tone: string, gold: string) => { kit.disk(o.head, tone, 0.1, 0.08, 0, 0.07, 0); kit.disk(o.head, gold, 0.102, 0.02, 0, 0.08, 0); kit.ball(o.head, gold === tone ? tone : '#e4e4e4', 0.05, 0, -0.03, 0.065, 0.03, 0.03) }
  const bronze = '#6f9484', still = kit.live(g), cast = statue(kit, still, PX, 0.42, PZ, { coat: bronze, trousers: bronze, hair: bronze, skin: bronze, size: 1.3, turn: 0.3 }); dress(cast, bronze, bronze)
  const chief = kit.person(g, 0, 0, 0, { coat: '#23356b', trousers: '#f4efe2', hair: '#e4e4e4', size: 1.3 }); dress(chief, '#23356b', '#e2b04a')
  const pair = ['#8c4fa0', '#4a5a48'].map((c, i) => doll(kit, g, c, { hair: i ? '#6d4630' : '#e0b04a', skirt: i ? undefined : '#b06ac0', hat: i ? '#2b2024' : '#f4efe2' })), GO = [1.3, 1.45, 1.6, 1.75], DIG: P2[] = [[-0.4, -0.4], [-0.35, 1.45], [1.05, 1.45], [1.72, 0.15]], OFF: P2[] = [[0.15, -1.05], [-0.6, 2.05], [1.35, 2.05], [2.4, -0.1]]
  secret('ravnedalen', g, {
    seconds: 12.5,
    cues: [[0.3, () => sound.glide(600, 250, { dur: 0.5, type: 'triangle', vol: 0.08 })], ...GO.map((s): Cue => [s, () => { sound.hiss({ from: 1800, to: 250, dur: 0.18, vol: 0.13 }) }]), [2.5, () => { sound.glide(1900, 2100, { dur: 0.7, vol: 0.05 }); sound.glide(1960, 2160, { dur: 0.7, vol: 0.04 }) }], [3.3, () => sound.tune('60:.5 60:.5 67', { voice: 'brass', bpm: 170 })], ...Array.from({ length: 8 }, (_, i): Cue => [4.3 + i * 0.38, () => { sound.hiss({ from: 700, to: 300, dur: 0.12, vol: 0.08 }); sound.note(48 + (i % 2) * 7, { voice: 'wood', dur: 0.12, vol: 0.12 }) }]), ...trees.map((_, i): Cue => [5 + i * 0.36, () => sound.note([60, 64, 67, 69, 72, 76, 79][i], { voice: 'glass', vol: 0.1 })]), [8, () => sound.tune('76:.5 74:.5 72:.5 74:.5 76 79', { voice: 'glass', bpm: 130 })],
      [10.6, () => { sound.note(55, { voice: 'bell', vol: 0.16 }); sound.tune('60:.5 64:.5 67', { voice: 'brass', bpm: 160 }); sparks.burst(spot(g, PX, 0.9, PZ), { n: 18, colors: ['#ffffff', '#e2b04a'], up: 0.8, size: 0.04 }) }]],
    idle(t) { swans.forEach((s, i) => swim(s, t * 0.25 + i * 2.6)) },
    play(t) {
      swans.forEach((s, i) => { swim(s, t * 0.25 + i * 2.6); size(s, t > 0.4 ? pop(part(t, 7.6 + i * 0.25, 8.1 + i * 0.25)) * (t > 7.6 ? 1 : 0) : 1 - ramp(t, 0.05, 0.4)) })
      const wild = ramp(t, 0.2, 0.7), dug = ramp(t, 4.4, 7.3), w = Math.max(0.01, 1 - wild + (t > 1 ? dug : 0)); pool.visible = w > 0.02; pool.scale.set(w, 1, w)
      trees.forEach((o, i) => size(o, Math.max(1 - ramp(t, 0.1 + i * 0.05, 0.5 + i * 0.05), t > 5 + i * 0.36 ? pop(part(t, 5 + i * 0.36, 5.45 + i * 0.36)) : 0))); size(beds, Math.max(1 - wild, ramp(t, 7.4, 8)))
      targets.forEach((o, i) => { size(o, t > 0 ? pop(part(t, 0.5 + i * 0.05, 0.9 + i * 0.05)) * (t > 0.5 ? 1 : 0) * (1 - ramp(t, 3.7, 4)) : 0); o.rotation.x = -0.35 * boing(t, GO[i], 18, 5) })
      const stop = hold(t, 2.4, 2.6, 3.5, 3.8), busy = hold(t, 4.2, 4.5, 7.2, 7.5), rest = ramp(t, 7.4, 7.9), off = ramp(t, 9.4, 10.2)
      men.forEach(({ p, gun, spade, x }, i) => {
        size(p.g, t > 0 ? 1.2 * part(t, 0.5, 0.8) * (1 - ramp(t, 9.8, 10.2)) : 0); const a = ramp(t, 4, 4.5), [wx, wz] = DIG[i], [ox, oz] = OFF[i], f = 0.38, aim = hold(t, 0.8, 1.1, 2.4, 2.6), dig = 0.5 + 0.5 * Math.sin(((t - 4.3) / f) * TAU / 2 + i), face = Math.atan2(0.35 - wx, 0.55 - wz)
        p.g.position.set(lerp(lerp(x, wx, a), ox, off), 0.04 + 0.05 * Math.abs(Math.sin(t * 8.3 + i)) * busy, lerp(lerp(1.25, wz, a), oz, off)); p.g.rotation.y = lerp(lerp(Math.PI, 0, stop), face, a); if (t > 7.4) p.g.rotation.y = lerp(lerp(face, 0, rest), Math.atan2(ox - wx, oz - wz), hold(t, 9.3, 9.5, 11, 11.1))
        size(gun, t < 3.9 ? 1 : 0); size(spade, t < 3.9 ? 0 : pop(part(t, 3.9, 4.2))); p.armR.rotation.x = -1.5 * aim + 0.15 * boing(t, GO[i], 20, 8) - (0.7 + 0.5 * dig) * busy; p.armL.rotation.x = -1.4 * hold(t, 0.8, 1.1, 2.4, 2.6) - (0.7 + 0.5 * dig) * busy; p.armL.rotation.z = -2.2 * hold(t, 8, 8.2, 9.2, 9.5); const step = 0.6 * (hold(t, 4, 4.1, 4.4, 4.5) + hold(t, 9.4, 9.5, 10, 10.2)) * Math.sin(t * 9); p.legL.rotation.x = step; p.legR.rotation.x = -step
        // Level while they aim and upright beside them otherwise; the spade goes into the ground and up again.
        gun.rotation.x = -p.armR.rotation.x - 1.35 * (1 - aim); spade.rotation.x = -p.armR.rotation.x + lerp(1.45, 0.75 - 1.05 * dig, busy); spade.position.y = -0.16 + 0.17 * (1 - busy)
      })
      still.visible = t <= 0.3 || t > 10.6
      const come = ramp(t, 1.9, 2.8), up = part(t, 10, 10.6); size(chief.g, t > 1.8 && t <= 10.6 ? 1.3 * part(t, 1.8, 2) : 0)
      chief.g.position.set(lerp(lerp(-2.45, -1.65, come), PX, up), lerp(0.04, 0.42, up) + 0.45 * hop(up, 0, 1), lerp(lerp(1.05, 0.58, come), PZ, up)); chief.g.rotation.y = lerp(1.9, 0.3, ramp(t, 2.6, 3)) + 0.6 * hold(t, 4.6, 5, 7.4, 7.8); chief.walk(t * 11, 0.7 * hold(t, 1.9, 2.1, 2.7, 2.9))
      chief.armR.rotation.z = 2.7 * stop; chief.armL.rotation.x = -1.5 * (hold(t, 4.8, 5, 5.6, 5.9) + hold(t, 6.4, 6.6, 7.1, 7.4)); chief.armR.rotation.x = -0.2 * up
      pair.forEach((o, i) => { const k = part(t, 8.2, 11.6), a = Math.PI * (0.8 - 0.68 * k); size(o, t > 0 ? 1.15 * hold(t, 8.2, 8.5, 11.6, 12) : 0); o.position.set(0.35 + Math.cos(a) * 1.6 + i * 0.26, 0.04 + 0.025 * Math.abs(Math.sin(t * 7 + i)), 0.7 + Math.sin(a) * 1.25); o.rotation.y = lerp(0.9, 2.3, k) })
    },
    focus: 0.17, look: [0, 0.8, 0.2], photo: 8.8,
  })
  function swim(s: T.Object3D, k: number) { s.position.set(0.35 + 0.55 * Math.cos(k), 0.06, 0.55 + 0.3 * Math.sin(k)); s.rotation.y = Math.atan2(-0.3 * Math.cos(k), -0.55 * Math.sin(k)) }
}

/** The full-rigger Sørlandet: school has started, and the floor will not keep still. */
export function tallship({ kit, sound, sparks, secret }: W, F: T.Object3D) {
  const g = kit.live(F), hull = kit.live(g), L = 3.1, b = kit.boat(hull, 0, 0, { color: '#fffdf6', len: L, cabin: '' }); b.userData.live = false
  plan(kit, b, '#1d3a72', L, 1.012, L * 0.045, 0.05); plan(kit, b, '#c9985f', L, 0.94, L * 0.11 - 0.004, 0.01); const DECK = L * 0.11 + 0.006
  for (const x of [-0.95, 0.35]) { kit.box(b, WHITE, 0.4, 0.16, 0.34, x, DECK - 0.03, 0); kit.box(b, '#8a5a34', 0.44, 0.03, 0.38, x, DECK + 0.13, 0) }
  const MASTS = [[-0.98, 1.95], [0, 2.4], [0.92, 2.15]] as const, sails: { s: T.Group; at: number }[] = [], yards: [number, number][] = []
  MASTS.forEach(([x, h], m) => {
    kit.rod(b, '#c98f4e', [x, 0.1, 0], [x, h, 0], 0.03); for (const s of [-1, 1]) for (const z of [0.36, 0.44]) kit.rod(b, '#5b4334', [x - 0.12 * (z > 0.4 ? 1 : -1), DECK, s * z], [x, h * 0.86, 0], 0.006)
    for (let k = 0; k < 4; k++) { const y = 0.42 + ((h - 0.5) * (k + 1)) / 4, w = 1.35 - k * 0.24, tall = (h - 0.5) / 4 - 0.05, p = kit.group(b, x + 0.05, y, 0); p.rotation.y = 0.95; kit.rod(p, '#8a5a34', [0, 0, -w / 2], [0, 0, w / 2], 0.02); kit.box(p, '#f0e8d4', 0.05, 0.045, w * 0.92, 0.01, -0.02, 0); const s = kit.live(p, 0.02, 0, 0), curveOf = (v: number) => 0.12 * Math.sin(v * Math.PI), pos: number[] = [], col: number[] = [], c = new T.Color('#fffaf0'); for (let i = 0; i < 5; i++) { const v0 = i / 5, v1 = (i + 1) / 5, q = (v: number, z: number) => [curveOf(v), -v * tall, (z * w * (0.92 + 0.12 * v)) / 2]; for (const o of [q(v0, -1), q(v1, -1), q(v0, 1), q(v1, -1), q(v1, 1), q(v0, 1), q(v0, 1), q(v1, -1), q(v0, -1), q(v0, 1), q(v1, 1), q(v1, -1)]) { pos.push(...o); col.push(c.r, c.g, c.b) } } kit.mesh(s, kit.colored(pos, col), '#ffffff'); if (m || k) sails.push({ s, at: 2.2 + k * 0.75 + m * 0.18 }); else s.visible = false /* the lowest one aft stays furled, over the teacher's head */; if (m === 1) yards.push([x, y]) }
  })
  kit.rod(b, '#c98f4e', [L * 0.44, 0.34, 0], [L * 0.68, 0.62, 0], 0.024); for (const [x, y] of [[L * 0.66, 0.6], [L * 0.57, 0.5]]) { const j = kit.live(b, x, y, 0); kit.cut(j, '#fffaf0', [[0, 0], [-0.62, 1.1], [-0.5, 0.05]], 0.012); sails.push({ s: j, at: 5 }) }
  kit.flag(b, -L * 0.5, DECK, 0, { h: 0.6 })
  // A lesson: a blackboard, a teacher, a class in orange jackets.
  const board = kit.live(b, -0.42, DECK, -0.14); for (const s of [-0.17, 0.17]) kit.rod(board, '#8a5a34', [s, 0, 0], [s, 0.6, 0], 0.012); kit.box(board, '#2f4a40', 0.46, 0.3, 0.02, 0, 0.27, 0); kit.sign(board, 'a² + b²', 0.17, 0, 0.42, 0.013, { bg: '#2f4a40', ink: '#ffffff', font: '700 80px sans-serif' })
  const teacher = kit.person(b, -0.62, DECK, 0.1, { coat: '#3f6f4f', trousers: '#3a3530', hair: '#d8d8d8', size: 0.95, turn: 0.6 }), sheets = Array.from({ length: 7 }, () => { const s = kit.live(g); kit.box(s, '#ffffff', 0.09, 0.005, 0.12); return s })
  const HATS = ['#ff8a2a', '#ffb02a', '#ff6f3a'], pupils = Array.from({ length: 7 }, (_, i) => doll(kit, b, HATS[i % 3], { hair: ['#6d4630', '#e0b04a', '#2b2024', '#b5642f'][i % 4], skin: i === 3 ? '#8d5a3b' : undefined, trousers: '#23356b' })), PLACE: [number, number][] = [[-0.17, 0.12], [-0.05, 0.32], [0.18, 0.3], [0.4, 0.3], [0.68, 0.1], [0.66, 0.32], [-0.3, 0.32]]
  const wave = kit.live(g); kit.ball(wave, kit.water('#1f86c2', '#8fdcec'), 2.1, 0, -0.1, 0, 0.36, 0.55); kit.ball(wave, '#eaf7fb', 1.5, 0, 0.17, -0.12, 0.08, 0.16)
  secret('tallship', g, {
    seconds: 12,
    cues: [[0.3, () => [0, 0.45].forEach((d) => sound.note(79, { voice: 'bell', vol: 0.13, delay: d }))], ...[0, 1, 2, 3].map((k): Cue => [2.2 + k * 0.75, () => { sound.hiss({ from: 500, to: 1100, dur: 0.5, vol: 0.1 }); sound.tune(['60:.5 64:.5 67', '62:.5 67:.5 71', '64:.5 67:.5 72', '67:.5 72:.5 76'][k], { voice: 'glass', bpm: 170 }) }]), [6.5, () => sound.glide(130, 330, { dur: 0.7, type: 'triangle', vol: 0.12 })], [7, () => { sound.hiss({ from: 1500, to: 300, dur: 0.9, vol: 0.2 }); sparks.burst(spot(g, 0.4, 0.4, 0.7), { n: 34, colors: ['#ffffff', '#bfeaf5'], up: 1.9, speed: 0.9, gravity: 5, size: 0.05 }) }], [7.3, () => [0, 1, 2, 3].forEach((i) => sound.glide(500 + i * 90, 800 + i * 90, { dur: 0.3, delay: i * 0.06, type: 'triangle', vol: 0.05 }))], [9, () => sound.tune('67:.5 72:.5 76:.5 79', { voice: 'brass', bpm: 170 })]],
    idle(t) { hull.rotation.x = 0.025 * Math.sin(t * 0.9); hull.position.y = 0.02 * Math.sin(t * 1.1) },
    play(t) {
      const under = hold(t, 2.4, 4, 10.2, 11.4), roll = 0.36 * boing(t, 6.9, 5.2, 1.1) * (1 - ramp(t, 9.8, 10.6)) + 0.03 * Math.sin(t * 1.6) * under
      hull.rotation.set(roll, 0, 0.03 * Math.sin(t * 2.1) * under); const w = part(t, 6, 8.2), sea = lerp(2.6, -2.4, w); hull.position.set(0.5 * under - 0.25 * hold(t, 0.8, 2.2, 2.4, 4), 0.03 * Math.sin(t * 1.8) * (t > 0 ? 1 : 0) + 0.2 * Math.exp(-((sea / 0.6) ** 2)), 0) // the swell goes under her, and lifts her
      sails.forEach(({ s, at }, i) => { const k = ramp(t, at, at + 0.7) * (1 - ramp(t, 9.8 + (i % 4) * 0.12, 10.6 + (i % 4) * 0.12)); s.visible = k > 0.01; s.scale.set(0.3 + 0.7 * k + 0.12 * Math.sin(t * 5 + i) * k, Math.max(0.01, k), 1) })
      pupils.forEach((o, i) => {
        // They climb the middle mast, let go of the sails, and come down again for mathematics.
        const [x, z] = PLACE[i], n = i % 4, aloft = i < 4 ? hold(t, 0.9 + n * 0.12, 1.9 + n * 0.12, 4.9 + n * 0.12, 5.7 + n * 0.12) : 0, [mx, my] = yards[n], out = (0.4 - 0.05 * n) * (n % 2 ? -1 : 1), cheer = hold(t, 9, 9.2, 10.2, 10.5), slide = Math.max(-1, Math.min(1, hull.rotation.x * 4)) * (1 - aloft)
        size(o, t > 0 ? 0.95 * part(t, 0.3 + i * 0.07, 0.6 + i * 0.07) * (1 - ramp(t, 11.2, 11.7)) : 0); o.position.set(lerp(x, mx + 0.05 + 0.81 * out, aloft), lerp(DECK, my + 0.02, aloft) + 0.1 * cheer * Math.abs(Math.sin(t * 9 + i)), lerp(z + 0.1 * slide, 0.58 * out, aloft)); o.rotation.set(-0.5 * slide, lerp(-1.1, 0.4, aloft) + 0.9 * cheer, 0)
      })
      size(board, t > 0 ? pop(part(t, 5.4, 5.8)) * (t > 5.4 ? 1 : 0) * (1 - ramp(t, 10.8, 11.2)) : 0); board.rotation.x = -hull.rotation.x * 0.6
      teacher.g.visible = true; teacher.armL.rotation.z = -1.6 * hold(t, 6, 6.2, 6.8, 7) - 2.4 * hold(t, 7.1, 7.3, 8.6, 9); teacher.armR.rotation.z = 2.4 * hold(t, 7.1, 7.3, 8.6, 9); teacher.g.rotation.x = -0.5 * hull.rotation.x; teacher.head.rotation.x = -0.4 * hold(t, 7.4, 7.7, 8.6, 9)
      sheets.forEach((s, i) => { const k = part(t, 7.1 + i * 0.05, 9 + i * 0.12), a = i * 0.9; size(s, k > 0 && k < 1 ? 1 : 0); s.position.set(-0.4 - 0.5 * k + 1.1 * k * Math.cos(a), 0.7 + 1.9 * k - 2.1 * k * k, 0.2 + 1.2 * k * Math.abs(Math.sin(a)) + 0.2); s.rotation.set(t * 5 + i, t * 3, t * 4) })
      size(wave, w > 0 && w < 1 ? Math.min(1, 6 * w * (1 - w)) : 0); wave.position.set(0.3, 0, sea)
    },
    focus: 0.18, look: [0, 1.25, 0.1], photo: 8,
  })
}

/** Møvik: how far a gun can reach, and what it is good for now. */
export function cannon({ kit, sound, act }: W, F: T.Object3D) {
  const g = kit.live(F)
  kit.disk(g, '#a9a59c', 1.35, 0.14, 0, -0.05, 0, 1.3, 28); kit.disk(g, '#8d8a83', 1.02, 0.02, 0, 0.09, 0, 1.02, 28); kit.box(g, '#9c988f', 1.1, 0.5, 0.7, -1.35, -0.05, -1.05); kit.box(g, '#7f9d62', 1.2, 0.08, 0.8, -1.35, 0.45, -1.05); kit.box(g, '#4b4a48', 0.28, 0.32, 0.04, -1.2, 0, -0.69)
  // The gun turns on its ring, and the barrel tips.
  const turret = kit.live(g, 0, 0.11, 0), grey = '#7d8a86', dark = '#5f6b68'; kit.disk(turret, dark, 0.62, 0.12, 0, 0, 0, 0.6, 24); kit.box(turret, grey, 0.95, 0.52, 0.84, -0.12, 0.12, 0); kit.box(turret, grey, 0.35, 0.36, 0.76, 0.46, 0.12, 0); kit.box(turret, dark, 0.97, 0.04, 0.86, -0.12, 0.64, 0); for (const s of [-1, 1]) kit.box(turret, dark, 0.24, 0.3, 0.02, -0.2, 0.18, s * 0.43)
  const LONG = 2.5, barrel = kit.live(turret, 0.35, 0.42, 0); { const m = kit.disk(barrel, grey, 0.085, LONG, 0, 0, 0, 0.125, 16); m.rotation.z = -Math.PI / 2; m.position.set(0, 0, 0) } { const m = kit.disk(barrel, '#23262e', 0.055, 0.012, 0, 0, 0, 0.055, 14); m.rotation.z = -Math.PI / 2; m.position.set(LONG, 0, 0) } { const m = kit.disk(barrel, dark, 0.15, 0.55, 0, 0, 0, 0.16, 16); m.rotation.z = -Math.PI / 2; m.position.set(0, 0, 0) }
  const crew = [0, 1, 2, 3].map((i) => { const p = doll(kit, g, '#7f8478', { trousers: '#6b7066', hair: '#5d6258' }); kit.ball(p, '#5d6258', 0.11, 0, 0.47, 0, 0.07); void i; return p })
  const ball = new T.MeshBasicMaterial({ color: '#ffdf8a' }), dots = Array.from({ length: 34 }, () => { const d = kit.live(g); kit.ball(d, ball, 0.045); return d }), N = 11
  const people = Array.from({ length: N }, (_, i) => { const p = kit.live(g), d = doll(kit, p, ['#e8402f', '#ffd23f', '#3fa9d8', '#8c4fa0', '#3f9a6a', '#ff8a2a'][i % 6], { hair: ['#6d4630', '#e0b04a', '#2b2024', '#d8d8d8'][i % 4], trousers: i % 2 ? '#3a4660' : '#7a5a48', skin: i % 5 === 3 ? '#8d5a3b' : undefined }); return { p, d } })
  const counter = kit.person(g, 0, 0, 0, { coat: '#ffd23f', trousers: '#3b7ea1', hair: '#b5642f', size: 0.8 }), AIM = -0.5, floor = (x: number, z: number) => 0.1 * (1 - part(Math.hypot(x, z), 1.28, 1.42)) // off the concrete ring and onto the grass
  act('cannon', g, {
    seconds: 12, solo: true,
    cues: [[0.3, () => sound.note(38, { voice: 'organ', dur: 3.5, vol: 0.1 })], [1, () => sound.glide(70, 95, { dur: 2, type: 'sawtooth', vol: 0.025 })], ...Array.from({ length: 8 }, (_, i): Cue => [3.3 + i * 0.27, () => sound.note(57 + i, { voice: 'glass', dur: 0.2, vol: 0.06 })]), [5.6, () => sound.note(33, { voice: 'organ', dur: 1.4, vol: 0.1 })], ...Array.from({ length: N }, (_, i): Cue => [8 + i * 0.13, () => sound.note(60 + [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17][i], { voice: 'wood', dur: 0.14, vol: 0.13 })]), [9.7, () => sound.tune('72:.5 76:.5 79', { voice: 'glass', bpm: 180 })]],
    play(t) {
      const war = hold(t, 0.8, 2.6, 6, 7.4); turret.rotation.y = lerp(0, AIM, war); barrel.rotation.z = 0.04 + 0.55 * hold(t, 1.6, 3.2, 6, 7.2)
      crew.forEach((p, i) => { size(p, t > 0 ? hold(t, 0.3 + i * 0.12, 0.7 + i * 0.12, 5.9, 6.4) : 0); p.position.set([-0.95, -0.55, -0.9, -0.35][i], 0.1, [0.55, 0.85, -0.2, 1.05][i]); p.rotation.y = 1.4 })
      // How far it reached, and how far the other one did, from the Danish side.
      const a = -AIM, ux = Math.cos(a), uz = Math.sin(a), show = hold(t, 3.2, 3.3, 5.8, 6.4)
      dots.forEach((d, i) => { const mine = i < 17, k = ((i % 17) + 1) / 17, on = part(t, mine ? 3.3 + k * 1.2 : 4.1 + k * 1.2, mine ? 3.4 + k * 1.2 : 4.2 + k * 1.2) * show, s = mine ? 2.45 + k * 2.9 : 9.2 - k * 3.2; size(d, on); d.position.set(ux * s, 1.95 + 1.95 * k - 1.25 * k * k, uz * s) })
      // Today people measure it. Eleven, lying down, and not very straight.
      people.forEach(({ p, d }, i) => { const x0 = 0.6 + ((i + 0.5) / N) * (LONG - 0.15), come = ramp(t, 6.8 + i * 0.05, 7.8 + i * 0.05), lie = ramp(t, 7.9 + i * 0.13, 8.1 + i * 0.13) * (1 - ramp(t, 10.6, 10.9)), go = ramp(t, 10.8, 11.7); size(p, t > 0 ? 0.47 * hold(t, 6.8, 7.1, 11.3, 11.7) : 0); const z = lerp(2.2, 0.5, come) + 1.5 * go; p.position.set(x0, floor(x0, z), z); p.rotation.y = lerp(Math.PI, 0, ramp(t, 7.6, 7.9)); d.rotation.z = -Math.PI / 2 * lie; d.position.set(-0.26 * lie, 0.1 * lie + 0.06 * Math.abs(Math.sin(t * 10 + i)) * (1 - lie) * part(t, 6.8, 7), 0.03 * Math.sin(i * 5)) })
      size(counter.g, t > 0 ? 0.8 * hold(t, 7.4, 7.7, 11.2, 11.6) : 0); const cx = 0.7 + 2.15 * ramp(t, 8, 9.5); counter.g.position.set(cx, floor(cx, 0.95), 0.95); counter.walk(t * 12, 0.6 * hold(t, 8, 8.1, 9.4, 9.5)); counter.armL.rotation.z = -2.6 * hold(t, 9.6, 9.8, 10.8, 11); counter.armR.rotation.z = 2.6 * hold(t, 9.6, 9.8, 10.8, 11); counter.armR.rotation.x = -1.2 * hold(t, 7.9, 8.1, 9.4, 9.6)
    },
    focus: 0.18, look: [1.5, 1, 0.4], photo: 9.8,
  })
}

/** Something on four legs, facing +x. `h` is how high its back is. */
function beast(kit: Kit, p: T.Object3D, tone: string, { len = 0.5, h = 0.34, fat = 0.12, neck = 0.08, head = 0.09, snout = 0.05, belly = tone, ears = 0.03, tail = 0.16 } = {}) {
  const g = kit.live(p), legs = [-1, 1].flatMap((s) => [-1, 1].map((f) => { const l = kit.live(g, f * len * 0.36, h - fat * 0.6, s * fat * 0.55); kit.rod(l, tone, [0, 0, 0], [0, -(h - fat * 0.6), 0], 0.028); return { l, k: s * f } }))
  kit.ball(g, tone, len * 0.55, 0, h, 0, fat, fat * 0.85); kit.ball(g, belly, len * 0.42, 0.02, h - fat * 0.45, 0, fat * 0.65, fat * 0.7)
  const nape = kit.live(g, len * 0.36, h, 0), top = kit.live(nape, len * 0.14, neck, 0); kit.rod(nape, tone, [0, 0, 0], [len * 0.14, neck, 0], fat * 0.5); kit.ball(top, tone, head, 0.02, 0.02, 0, head * 0.85, head * 0.8); kit.ball(top, belly, snout, head + snout * 0.3, -0.005, 0, snout * 0.75, snout * 0.8); kit.ball(top, '#2b2024', 0.018, head + snout * 1.2, 0.01, 0)
  for (const s of [-1, 1]) { kit.cone(top, tone, ears, ears * 2, -0.01, head * 0.6, s * head * 0.5, 6); kit.ball(top, '#1f181a', 0.013, head * 0.75, 0.05, s * head * 0.55) }
  const end = kit.live(g, -len * 0.5, h + 0.02, 0); kit.rod(end, tone, [0, 0, 0], [-tail, tail * 0.5, 0], 0.02)
  return { g, nape, top, end, walk(t: number, k: number) { for (const { l, k: s } of legs) l.rotation.z = 0.6 * k * Math.sin(t) * s } }
}
/** Dyreparken: opening day. Everybody has arrived except number thirty. */
export function zoo({ kit, sound, sparks, act }: W, F: T.Object3D) {
  kit.area(F, '#e6d3a4', [[-3.1, 0.35], [-0.5, 0.3], [0.4, -0.6], [1.6, -0.4], [2.6, 0.4], [1.4, 1.4], [-1.2, 1.5], [-3, 1.3]], { y: -0.02, h: 0.05 }); kit.area(F, '#8fc36a', [[-2.5, -2], [2.6, -2.1], [3, -0.5], [1, -0.2], [-0.8, -0.3], [-2.7, -0.4]], { y: -0.02, h: 0.045 })
  const g = kit.live(F)
  for (const x of [-0.75, 0.75]) { kit.box(g, '#a97b4f', 0.2, 1.25, 0.2, x, 0, 0); kit.cone(g, '#3f7a4f', 0.24, 0.3, x, 1.25, 0, 8) } kit.box(g, '#c49a66', 1.9, 0.36, 0.12, 0, 1.02, 0); kit.sign(g, 'DYREPARKEN', 0.21, 0, 1.2, 0.066, { bg: '#c49a66', ink: '#3a2418', font: '700 84px sans-serif' })
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const x = s * (0.95 + i * 0.38); kit.rod(g, '#a97b4f', [x, 0, 0], [x, 0.42, 0], 0.03); if (i < 4) for (const y of [0.16, 0.34]) kit.rod(g, '#c49a66', [x, y, 0], [x + s * 0.38, y, 0], 0.018) }
  for (const [x, z, h] of [[-2.4, -1.5, 0.9], [2.6, -1.4, 1], [0.9, -1.9, 0.85], [-1.2, -1.95, 0.8]] as const) kit.tree(F, x, z, h, 0)
  const booth = kit.live(g, 1.5, 0, 0.45); kit.box(booth, '#d8573c', 0.5, 0.56, 0.42); kit.cone(booth, '#fffdf6', 0.45, 0.24, 0, 0.56, 0, 4).rotation.y = Math.PI / 4; const plates = [25, 26, 27, 28, 29, 30].map((n) => { const s = kit.live(booth); kit.sign(s, String(n), 0.3, 0, 0.36, 0.225, { bg: '#fffdf6', ink: '#23262e' }); return s })
  const moose = beast(kit, g, '#5d4636', { len: 0.62, h: 0.62, fat: 0.17, neck: 0.12, head: 0.09, snout: 0.085, tail: 0.05 }); for (const s of [-1, 1]) { const a = kit.group(moose.top, -0.02, 0.1, s * 0.05); a.rotation.y = s * -1.2; kit.cut(a, '#c9b08a', [[0, 0], [0.1, 0.02], [0.24, 0.1], [0.22, 0.2], [0.17, 0.13], [0.14, 0.22], [0.1, 0.12], [0.05, 0.18]], 0.025) }
  const wolf = beast(kit, g, '#8d9298', { len: 0.44, h: 0.3, belly: '#e4e2dc', fat: 0.1, head: 0.08, snout: 0.06 }), lynx = beast(kit, g, '#c99a5e', { len: 0.42, h: 0.3, belly: '#f2e6cf', fat: 0.1, neck: 0.1, head: 0.09, snout: 0.035, ears: 0.035, tail: 0.05 }), tiger = beast(kit, g, '#f08a2c', { len: 0.6, h: 0.32, belly: '#fff3dc', fat: 0.13, head: 0.115, snout: 0.05, tail: 0.24 })
  for (let i = 0; i < 6; i++) kit.ring(tiger.g, '#2b2024', 0.118, 0.012, -0.22 + i * 0.075, 0.325, 0).rotation.y = Math.PI / 2; for (const s of [-1, 1]) { kit.rod(lynx.top, '#2b2024', [-0.01, 0.12, s * 0.05], [-0.02, 0.18, s * 0.055], 0.008); for (let i = 0; i < 5; i++) kit.ball(lynx.g, '#8a6238', 0.018, -0.14 + i * 0.07, 0.34 - 0.03 * (i % 2), s * 0.088, 0.018, 0.01) }
  const giraffe = beast(kit, g, '#e9b84a', { len: 0.5, h: 0.72, belly: '#f6e3b0', fat: 0.13, neck: 0.72, head: 0.07, snout: 0.055, tail: 0.18 }); for (let i = 0; i < 18; i++) { const s = i % 2 ? 1 : -1; if (i < 10) kit.ball(giraffe.g, '#a8662c', 0.042, -0.2 + 0.05 * i, 0.72 + 0.05 * Math.sin(i * 2), s * 0.104, 0.036, 0.012); else kit.ball(giraffe.nape, '#a8662c', 0.03, 0.0085 * (i - 10), 0.12 + (i - 10) * 0.065, s * 0.058, 0.03, 0.014) } for (const s of [-1, 1]) kit.rod(giraffe.top, '#a8662c', [-0.01, 0.05, s * 0.025], [-0.02, 0.13, s * 0.03], 0.009)
  const slow = kit.live(g); kit.ball(slow, '#6b7a45', 0.17, 0, 0.09, 0, 0.12, 0.14); for (let i = 0; i < 6; i++) kit.ball(slow, '#8c9a58', 0.05, Math.cos(i * 1.05) * 0.09, 0.175, Math.sin(i * 1.05) * 0.075, 0.025, 0.045); kit.ball(slow, '#a8a06a', 0.055, 0.2, 0.11, 0); for (const s of [-1, 1]) { kit.ball(slow, '#1f181a', 0.01, 0.235, 0.13, s * 0.03); for (const x of [-0.1, 0.11]) kit.ball(slow, '#a8a06a', 0.045, x, 0.03, s * 0.11, 0.03) }
  const herd = [moose, wolf, lynx, giraffe, tiger].map((a, i) => ({ ...a, home: ([[-2, -0.95], [-0.95, -0.85], [0.15, -1.05], [2, -1.15], [1.05, -0.85]] as P2[])[i], turn: [-0.5, -1.2, -1.6, -2.6, -2][i], size: [1.15, 1.2, 1.15, 1.2, 1.15][i] })), REST: P2 = [0.1, -0.45]
  const boss = kit.person(g, 0.95, 0.03, 0.85, { coat: '#3f7a4f', trousers: '#c9b58a', hair: '#6d4630', size: 1.35, turn: 0 }); kit.disk(boss.head, '#c9b58a', 0.15, 0.02, 0, 0.09, 0); kit.disk(boss.head, '#c9b58a', 0.085, 0.07, 0, 0.1, 0)
  const crowd = ['#e8402f', '#3fa9d8', '#ffd23f', '#8c4fa0', '#ff8a2a', '#3f9a94'].map((c, i) => doll(kit, g, c, { hair: ['#6d4630', '#e0b04a', '#2b2024', '#b5642f'][i % 4], skin: i === 2 ? '#8d5a3b' : undefined })), T0 = (i: number) => 0.7 + i * 0.95, LATE = 5.3, IN = 9
  /** Up the road from the left, through the gate, and to its place. */
  const way = (home: P2, k: number, out: { x: number; z: number; a: number }) => { const c: P2[] = [[-3, 0.85], [-0.9, 0.95], [0, 0.5], [0, -0.3], home], n = c.length - 1, u = Math.min(n - 1e-4, Math.max(0, k * n)), i = Math.floor(u), f = u - i, at = (m: number) => c[Math.min(n, Math.max(0, m))], cr = (a: number, b: number, d: number, e: number) => 0.5 * (2 * b + (d - a) * f + (2 * a - 5 * b + 4 * d - e) * f * f + (3 * b - a - 3 * d + e) * f ** 3), sl = (a: number, b: number, d: number, e: number) => 0.5 * (d - a + 2 * (2 * a - 5 * b + 4 * d - e) * f + 3 * (3 * b - a - 3 * d + e) * f * f); const [p, q, r, s] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; out.x = cr(p[0], q[0], r[0], s[0]); out.z = cr(p[1], q[1], r[1], s[1]); out.a = Math.atan2(-sl(p[1], q[1], r[1], s[1]), sl(p[0], q[0], r[0], s[0])); return out }, o = { x: 0, z: 0, a: 0 }
  act('zoo', g, {
    seconds: 12,
    cues: [[0.2, () => sound.tune('60:.5 64:.5 67', { voice: 'brass', bpm: 170 })], ...herd.map((_, i): Cue => [T0(i) + 1.45, () => { sound.note(64 + i * 2, { voice: 'bell', vol: 0.12 }); sound.note([40, 47, 52, 57, 43][i], { voice: 'wood', dur: 0.15, vol: 0.15 }) }]), ...Array.from({ length: 7 }, (_, i): Cue => [LATE + 0.4 + i * 0.5, () => sound.note(43 + (i % 2) * 2, { voice: 'wood', dur: 0.09, vol: 0.12 })]), [IN, () => { sound.tune('67:.5 72:.5 76:.5 79:2', { voice: 'brass', bpm: 180 }); sparks.burst(spot(g, 0, 1.5, 0.2), { n: 44, colors: ['#ffd23f', '#e8402f', '#3fa9d8', '#ffffff', '#8fc36a'], up: 1.6, size: 0.05 }) }], [9.6, () => [0, 1, 2, 3, 4].forEach((i) => sound.glide(480 + i * 60, 800 + i * 80, { dur: 0.25, delay: i * 0.08, type: 'triangle', vol: 0.06 }))]],
    idle(t) { herd.forEach((a, i) => { a.top.rotation.y = 0.4 * Math.sin(t * 0.7 + i * 2); a.end.rotation.y = 0.5 * Math.sin(t * 2 + i) }); slow.position.x = REST[0] + 0.05 * Math.sin(t * 0.1) },
    play(t) {
      const wait = hold(t, 5.8, 6.3, 8.8, 9.1), cheer = hold(t, IN, IN + 0.2, 10.4, 10.8)
      herd.forEach((a, i) => { const s = T0(i), k = ramp(t, s, s + 2.3), here = t <= 0 || t > s; size(a.g, a.size * (t < s ? 1 - ramp(t, 0.02, 0.35) : part(t, s, s + 0.25))); way(a.home, t > 0.4 ? k : 1, o); const run = here && k > 0.001 && k < 0.999 && t > 0.4; a.g.position.set(o.x, 0.02 + 0.1 * cheer * Math.abs(Math.sin(t * 8 + i)), o.z); const look = Math.atan2(-(0.9 - a.home[1]), -1.2 - a.home[0]); a.g.rotation.y = run ? o.a + (a.turn - o.a) * ramp(k, 0.85, 1) : lerp(a.turn, look, wait * 0.7); a.walk(t * 9 + i, run ? 1 : 0); const duck = i === 3 && run ? hold(k, 0.24, 0.42, 0.74, 0.88) : 0; a.nape.rotation.z = -1.75 * duck; a.top.rotation.set(0, 0, 1.4 * duck) /* the tallest one has to bow to get in */; a.end.rotation.y = 0.4 * Math.sin(t * 5 + i) })
      // Number thirty is coming. It is just not hurrying.
      const k = t > LATE ? 0.74 * part(t, LATE, IN) + 0.26 * ramp(t, IN, 10.6) : t > 0.4 ? 0 : 1; size(slow, 1.15 * (t < LATE ? 1 - ramp(t, 0.02, 0.35) : part(t, LATE, LATE + 0.3))); way(REST, k, o); slow.position.set(o.x, 0.02 + 0.012 * Math.abs(Math.sin(t * 6)) * (k > 0 && k < 1 ? 1 : 0), o.z); slow.rotation.y = t > LATE && t < 10.6 ? lerp(o.a, 0.5, ramp(t, 10, 10.6)) : 0.5; slow.rotation.x = 0.05 * Math.sin(t * 6) * (k > 0 && k < 1 ? 1 : 0)
      const count = t <= 0 ? 30 : t > IN ? 30 : t < 0.4 ? 30 : 24 + herd.filter((_, i) => t > T0(i) + 1.45).length; plates.forEach((p, i) => { const n = i + 25; p.visible = n === Math.max(25, count); p.scale.setScalar(1 + (n === 30 ? 0.35 * hop(t, IN, IN + 0.4) : 0)) })
      boss.armR.rotation.z = 2.4 * hold(t, 0.2, 0.4, 1, 1.4) + 2.5 * cheer; boss.armL.rotation.z = -2.5 * cheer; boss.armL.rotation.x = -1.7 * wait; boss.head.rotation.x = 0.35 * wait; boss.g.rotation.y = -1.2 * hold(t, 1, 1.4, 8.9, 9.1); boss.legR.rotation.x = -0.35 * wait * Math.max(0, Math.sin(t * 11)); boss.g.position.y = 0.03 + 0.14 * cheer * Math.abs(Math.sin(t * 8))
      crowd.forEach((d, i) => { const s = 9.3 + i * 0.13, u = ramp(t, s, s + 1.3); size(d, t > 0 ? 1.1 * part(t, s - 0.2, s + 0.1) * (1 - ramp(t, 11.2, 11.7)) : 0); d.position.set(lerp(-1.9 + i * 0.4, -1.35 + i * 0.37, u), 0.02 + 0.1 * Math.abs(Math.sin(t * 9 + i)), lerp(1.9, 0.35, u)); d.rotation.y = Math.PI })
    },
    focus: 0.19, look: [0, 0.85, 0], photo: 8.4, walk: [[0, 0, 30]],
  })
}
