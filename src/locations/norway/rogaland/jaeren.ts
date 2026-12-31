// Jæren, the flat part: fields and the stones that came out of them, football between tractors, and the beach. Drawn at full size, and set down on the map a good deal smaller.
import * as T from 'three'
import type P from './location'
import { dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import type { World3D } from '@/engine/world'
import { cow, inside as at, show, tractor as drive } from './parts'

const G = 0.3

/** `size` is how much smaller they stand on the map, `F` turns the camera distances of the drawings into those of this map. */
export function jaeren({ kit, root, sound, sparks, secret, act }: World3D<keyof typeof P.secrets>, { size, F, fields: [fx, fy, fz], pitch: [px, py, pz], beach: [bx, bz] }: { size: number; F: number; fields: [number, number, number]; pitch: [number, number, number]; beach: P2 }) {
  /** A piece of the scene with its own drawing: `from` on the drawing lands on `to` on the map. `y` is the ground there. */
  const frame = (from: P2, to: P2, y: number, turn: number) => { const g = kit.group(root, to[0], y, to[1]); g.rotation.y = turn; g.scale.setScalar(size); return kit.group(g, -from[0], -G, -from[1]) }
  const JAEREN = frame([-6.2, 4.6], [fx, fz], fy, -0.12), tractor = (p: T.Object3D, c: string) => drive(kit, p, c)
  const plots: [P2[], string][] = [[[[-7.5, 3.5], [-5, 3.7], [-4.9, 5.7], [-7.4, 5.4]], '#8a6a4a'], [[[-4.7, 3.75], [-1.9, 3.9], [-1.8, 5.7], [-4.6, 5.7]], '#c9d678']]
  for (const [o, c] of plots) {
    kit.area(JAEREN, c, o, { y: G - 0.03, h: 0.05, soft: false })
    o.forEach(([x, z], i) => { const [u, v] = o[(i + 1) % 4], n = Math.round(Math.hypot(u - x, v - z) / 0.17); for (let k = 0; k < n; k++) kit.ball(JAEREN, ['#b5b0a8', '#98938d', '#c9c3b8'][Math.floor(dice(k, i + x) * 3)], 0.1, lerp(x, u, k / n), G + 0.06, lerp(z, v, k / n), 0.08 + 0.04 * dice(k, x)) })
  }
  for (let i = 3; i < 6; i++) for (let k = 0; k < 7; k++) kit.ball(JAEREN, '#5f9a48', 0.09, -7.15 + k * 0.33, G + 0.08, 3.95 + i * 0.27 + k * 0.01, 0.08)
  cow(kit, JAEREN, -3.9, G, 4.4, 0.4); cow(kit, JAEREN, -3.1, G, 5.1, 2.6)
  kit.house(JAEREN, '#c0452f', -3.3, 2.85, { w: 0.9, d: 1.1, h: 0.6, turn: 0.5, y: G, roof: '#6d6a6a' })
  for (const [x, z] of [[-2.3, 4.2], [-2.15, 4.5], [-2.35, 4.8], [-4.5, 3.4]]) kit.ball(JAEREN, '#f4f6f4', 0.17, x, G + 0.14, z, 0.16) // hay in white plastic

  // ---------- Jæren: the crop nobody planted ----------
  const plot = kit.live(JAEREN, -6.2, G + 0.02, 4.55)
  const digger = kit.person(plot, -1, 0, -0.55, { coat: '#3f6f9a', trousers: '#4a4438', hair: '#c9a05a', size: 1.35 }); kit.ball(digger.head, '#6b5a45', 0.1, 0, 0.12, 0, 0.05); kit.box(digger.head, '#6b5a45', 0.12, 0.015, 0.07, 0, 0.1, 0.09)
  const crowbar = kit.live(digger.armR, 0.03, -0.15, 0); kit.rod(crowbar, '#3b3f4c', [0, 0.1, -0.05], [0, -0.22, 0.34], 0.016)
  const greys = ['#b5b0a8', '#98938d', '#c9c3b8'], stones = Array.from({ length: 8 }, (_, i) => { const g = kit.live(plot); kit.ball(g, greys[i % 3], 0.13, 0, 0, 0, 0.1, 0.11); return { g, s: 0.7 + i * 0.68, x: -0.68 + i * 0.235 } })
  const bully = kit.live(plot); kit.ball(bully, '#8f8a84', 0.32, 0, 0, 0, 0.26, 0.28); kit.ball(bully, '#a8a29a', 0.16, 0.16, 0.12, 0.08)
  act('jaeren', plot, {
    seconds: 10,
    cues: [...stones.map(({ s }, i): [number, () => void] => [s, () => { sound.note(40 + i, { voice: 'wood', dur: 0.2, vol: 0.22 }); sound.note(58 + i * 2, { voice: 'wood', dur: 0.1, delay: 0.5, vol: 0.12 }) }]), [6.6, () => sound.tune('67:.5 71:.5 74', { bpm: 190, voice: 'wood' })], [7.6, () => { sound.note(33, { voice: 'wood', dur: 0.8, vol: 0.35 }); sparks.burst(at(plot, 0.85, 0.1, 0.4), { n: 24, colors: ['#8a6a4a', '#6d5238'], up: 1.8, speed: 1 }) }], [8.2, () => sound.tune('58 53:2', { bpm: 150, voice: 'brass', vol: 0.06 })]],
    idle(t) { digger.head.rotation.y = 0.6 * Math.sin(t * 0.6) },
    play(t) {
      const gone = 1 - ramp(t, 9.4, 9.9)
      stones.forEach(({ g, s, x }) => { const k = part(t, s, s + 0.5); g.position.set(x, lerp(-0.1, 0.24, k) + 0.5 * hop(k, 0, 1), lerp(-0.3, -1.06, k)); show(g, t > s ? gone : 0) })
      const walk = part(t, 0.7, 5.9), busyNow = t > 0.7 && t < 5.9, home = ramp(t, 9.3, 9.9)
      digger.g.position.set(lerp(-1 + 1.8 * walk, -1, home), 0.4 * hop(t, 7.6, 8), lerp(-0.55 + 0.6 * ramp(t, 6, 6.5), -0.55, home)); digger.walk(t * 9, busyNow || (t > 9.3 && t < 9.9) ? 0.35 : 0)
      digger.g.rotation.y = 0.9 * hold(t, 0.4, 0.7, 5.9, 6.2); digger.armR.rotation.x = busyNow ? 0.05 - 0.55 * Math.abs(Math.sin(((t - 0.7) / 0.68) * Math.PI)) : 0; digger.head.rotation.set(0.5 * hold(t, 8, 8.3, 9, 9.3), 0, 0.3 * Math.sin(t * 5) * hold(t, 8.2, 8.4, 9, 9.3))
      digger.armL.rotation.z = -2.6 * hold(t, 6.4, 6.7, 7.3, 7.6); crowbar.visible = t < 6.2 || t > 9.5
      bully.position.set(0.82, lerp(-0.3, 0.02, pop(part(t, 7.6, 7.9))), 0.42); show(bully, t > 7.55 ? gone : 0)
    },
    focus: 0.23 * F, look: [0, 1, 0], walk: [[0, -20, 34], [10, 12, 30]],
  })

  // ---------- Bryne: best player gets the eggs ----------
  const ground = frame([0, 0], [px, pz], py, 0.12)
  kit.area(ground, '#cfc8b8', [[-2.1, -1.75], [2.1, -1.75], [2.1, 1.3], [-2.1, 1.3]], { y: G - 0.03, h: 0.05, soft: false })
  for (let i = 0; i < 7; i++) kit.box(ground, i % 2 ? '#5fa646' : '#6fb653', 0.48, 0.02, 1.9, -1.44 + i * 0.48, G + 0.02, 0)
  for (const [x, z, w, d] of [[0, -0.88, 3.2, 0.03], [0, 0.88, 3.2, 0.03], [-1.6, 0, 0.03, 1.79], [1.6, 0, 0.03, 1.79], [0, 0, 0.03, 1.76], [1.2, -0.45, 0.03, 0.03]]) kit.box(ground, '#ffffff', w, 0.012, d, x, G + 0.035, z)
  kit.ring(ground, '#ffffff', 0.3, 0.012, 0, G + 0.045, 0).rotation.x = Math.PI / 2
  for (const s of [-1, 1]) { const x = s * 1.62; for (const z of [-0.42, 0.42]) kit.rod(ground, '#ffffff', [x, G, z], [x, G + 0.62, z], 0.022); kit.rod(ground, '#ffffff', [x, G + 0.62, -0.42], [x, G + 0.62, 0.42], 0.022); kit.box(ground, kit.glass('#ffffff', 0.3), 0.02, 0.6, 0.84, x + s * 0.2, G, 0) }
  for (const x of [-2, 2]) { kit.rod(ground, '#8b98a8', [x, G, -1.65], [x, G + 1.7, -1.65], 0.03); kit.box(ground, kit.glow('#fff6d8', '#e6ebee', 1.8), 0.4, 0.2, 0.06, x, G + 1.65, -1.62) }
  const club = kit.live(ground, 0, G + 0.03, 0)
  ;[['#3f7f3f', -1.15], ['#2f6fa8', 0]].forEach(([c, x]) => { const g = tractor(club, c as string); g.position.set(x as number, 0, -1.35); g.rotation.y = -Math.PI / 2; g.userData.live = false })
  const crowd = [-1.35, -0.95, -0.2, 0.2].map((x, i) => kit.person(club, x, 0.5, -1.38, { coat: i % 2 ? '#ffffff' : '#d2322c', size: 0.95, hat: '#d2322c' }))
  const keeper = kit.person(club, 1.4, 0, 0, { coat: '#f2c23a', trousers: '#22202b', hair: '#e0b04a', size: 1.2, turn: -Math.PI / 2 }), striker = kit.person(club, -0.5, 0, 0.1, { coat: '#3b6ea1', trousers: '#ffffff', hair: '#4a2f22', size: 1.2, turn: Math.PI / 2 }), ball = kit.live(club); kit.ball(ball, '#ffffff', 0.07); kit.ball(ball, '#22202b', 0.03, 0.045, 0.03, 0.02)
  const giver = kit.person(club, 0.6, 0, -1.2, { coat: '#6f8f5a', trousers: '#3a4660', hair: '#b8b2a8', size: 1.2 }), trays = kit.live(club)
  for (let i = 0; i < 4; i++) { kit.box(trays, '#a89a86', 0.34, 0.025, 0.26, 0, i * 0.085, 0); for (let k = 0; k < 12; k++) kit.ball(trays, k % 3 ? '#f3e2c8' : '#e3b98f', 0.034, -0.12 + (k % 4) * 0.08, 0.05 + i * 0.085, -0.08 + Math.floor(k / 4) * 0.08, 0.042) }
  const loose = kit.live(club); kit.ball(loose, '#f3e2c8', 0.05, 0, 0, 0, 0.062)
  const chick = kit.live(club); kit.ball(chick, '#ffd23f', 0.1, 0, 0.1, 0, 0.09); kit.ball(chick, '#ffd23f', 0.065, 0, 0.21, 0.03); kit.cone(chick, '#f08a2a', 0.02, 0.05, 0, 0.2, 0.09, 6).rotation.x = Math.PI / 2; for (const s of [-1, 1]) kit.ball(chick, '#22202b', 0.01, s * 0.03, 0.23, 0.085)
  secret('eggs', club, {
    seconds: 10.5,
    cues: [[0.3, () => sound.glide(2100, 2200, { dur: 0.4, vol: 0.07 })], [1.5, () => sound.note(45, { voice: 'wood', vol: 0.3 })], [1.95, () => { sound.note(52, { voice: 'wood', vol: 0.25 }); sound.hiss({ from: 700, to: 1300, dur: 1.8, vol: 0.14 }) }], [4.9, () => sound.tune('60:.5 64:.5 67:.5 72:2', { bpm: 190, voice: 'brass' })], [7.35, () => { sound.hiss({ from: 2500, to: 900, dur: 0.15, vol: 0.12 }); sparks.burst(at(club, 0.85, 0.1, 0.35), { n: 10, colors: ['#f3e2c8', '#ffd23f'], up: 1, speed: 0.6, size: 0.05 }) }], [7.7, () => sound.tune('91:.5 91:.5 93', { bpm: 260, voice: 'glass' })]],
    idle(t) { keeper.g.position.z = 0.22 * Math.sin(t * 1.6); keeper.g.position.y = 0.04 * Math.abs(Math.sin(t * 4)); striker.head.rotation.y = 0.4 * Math.sin(t); crowd.forEach((p, i) => (p.armR.rotation.z = 1.2 + 1.2 * Math.sin(t * 2 + i))) },
    play(t) {
      const run = ramp(t, 0.6, 1.5), fly = part(t, 1.5, 1.95), off = part(t, 1.95, 3), dive = hold(t, 1.55, 1.95, 2.7, 3.2), cheer = hold(t, 2, 2.2, 3.6, 4) + hold(t, 5, 5.2, 6.6, 7)
      striker.g.position.x = lerp(-0.5, 0.05, run); striker.walk(t * 13, 0.7 * hold(t, 0.6, 0.7, 1.5, 1.7)); striker.head.rotation.x = 0.5 * hold(t, 2.2, 2.6, 9.5, 10); striker.head.rotation.y = 0
      if (t > 10) striker.g.position.x = lerp(0.05, -0.5, part(t, 10, 10.4))
      ball.visible = t < 2.95 || t > 10; ball.position.set(t > 10 ? 0.15 : lerp(lerp(0.15, 1.4, fly), 0.3, off), t > 10 ? 0.07 : 0.07 + 0.42 * fly * (1 - off) + 0.7 * hop(off, 0, 1), t > 10 ? 0.1 : lerp(lerp(0.1, 0.36, fly), 1.5, off)); ball.rotation.z = -t * 9 * (t < 3 ? 1 : 0)
      const up = ramp(t, 3.2, 4), give = part(t, 4.6, 4.9), end = ramp(t, 9.9, 10.4)
      keeper.g.position.set(lerp(1.4, 1, up * (1 - end)), 0.3 * dive, 0.2 * dive); keeper.g.rotation.set(0, -Math.PI / 2 * (1 - up * (1 - end)), 0); keeper.g.rotateX(-1.2 * dive)
      keeper.armL.rotation.z = -2.7 * Math.max(dive, hold(t, 4.8, 5.1, 9.8, 10.2)); keeper.armR.rotation.z = -keeper.armL.rotation.z; keeper.head.rotation.x = 0.7 * hold(t, 7.4, 7.7, 9.6, 9.9)
      crowd.forEach((p, i) => { p.armL.rotation.z = -2.6 * cheer; p.armR.rotation.z = t ? 2.6 * cheer : 1.2; p.g.position.y = 0.5 + 0.12 * cheer * Math.abs(Math.sin(t * 9 + i)) })
      const come = ramp(t, 3.4, 4.6), away = ramp(t, 5.2, 6.4); giver.g.position.set(lerp(lerp(0.6, 0.72, come), 0.6, away), 0, lerp(lerp(-1.2, -0.25, come), -1.2, away)); giver.g.rotation.y = lerp(0.3 * come, Math.PI, hold(t, 5, 5.25, 6.4, 6.7)); giver.walk(t * 11, 0.5 * (hold(t, 3.4, 3.5, 4.5, 4.6) + hold(t, 5.2, 5.4, 6.2, 6.4))); if (t < 4.9 || t > 10.1) giver.armL.rotation.x = giver.armR.rotation.x = -1.4
      const hands = giver.g.position, late = t > 10.1; show(trays, 1 - hold(t, 9.8, 10.05, 10.15, 10.4)); trays.position.set(lerp(hands.x + 0.05, 1, give), lerp(0.42, 0.74, give), lerp(hands.z + 0.25, 0.02, give)); if (give === 1) trays.position.set(late ? 0.65 : 1, late ? 0.42 : 0.74, late ? -0.95 : 0.02); trays.rotation.z = 0.16 * Math.sin(t * 5) * hold(t, 5.6, 6.2, 7.2, 7.8)
      const drop = part(t, 6.8, 7.35); loose.visible = drop > 0 && drop < 1; loose.position.set(1 - 0.15 * drop, lerp(1.06, 0.06, drop * drop), 0.1 + 0.25 * drop); loose.rotation.z = drop * 5
      show(chick, t > 7.4 ? pop(part(t, 7.4, 7.7)) * (1 - ramp(t, 9.9, 10.3)) * 1.3 : 0); chick.position.set(0.85 - 0.25 * ramp(t, 8, 9), 0.1 * Math.abs(Math.sin(t * 9)) * hold(t, 7.7, 7.9, 9.4, 9.8), 0.35 + 0.15 * ramp(t, 8, 9))
    },
    focus: 0.22 * F, look: [0.4, 1, 0], photo: 7.9,
  })

  // ---------- surf ----------
  const surf = kit.live(frame([0, 0], [bx, bz], G * size, 0.18), 0, 0, 0)
  const rider = kit.person(surf, 1.9, 0.12, -0.75, { coat: '#e98a2c', trousers: '#e98a2c', hair: '#e0b04a', size: 1.5 }); kit.ball(rider.head, '#f2c23a', 0.1, 0, 0.095, 0, 0.08); kit.disk(rider.head, '#f2c23a', 0.12, 0.015, 0, 0.085, 0.015)
  const plank = (c: string, trim: string, door = false) => { const g = kit.live(surf); if (door) { kit.box(g, c, 1.15, 0.06, 0.5, 0, 0, 0); const a = kit.box(g, trim, 1.2, 0.07, 0.06, 0, 0, 0); a.rotation.y = 0.4; const b = kit.box(g, trim, 1.2, 0.07, 0.06, 0, 0, 0); b.rotation.y = -0.4 } else { kit.ball(g, c, 0.62, 0, 0.03, 0, 0.04, 0.17); kit.box(g, trim, 1.05, 0.012, 0.03, 0, 0.065, 0) } return g }
  const board = plank('#ffffff', '#e8402f'), door = plank('#a5432e', '#fff4e6', true)
  const farmer = kit.person(surf, -1.2, 0.12, -0.95, { coat: '#3f6f9a', trousers: '#3a4660', hair: '#b8b2a8', size: 1.45 }); kit.ball(farmer.head, '#6b5a45', 0.1, 0, 0.12, 0, 0.055); kit.box(farmer.head, '#6b5a45', 0.12, 0.015, 0.07, 0, 0.1, 0.09)
  const rosa = cow(kit, surf, -2.1, 0.14, -0.95, 0.5)
  const breaker = () => { const g = kit.live(surf); kit.cut(g, '#3f9fb5', [[-1.5, -0.02], [1.6, -0.02], [1.5, 0.2], [0.9, 0.55], [0.1, 0.72], [-0.7, 0.5], [-1.2, 0.2]], 0.34); for (let i = 0; i < 11; i++) kit.ball(g, i % 3 ? '#ffffff' : '#d9f1f5', 0.15 - 0.03 * dice(i, 1), -1.05 + i * 0.25, [0.27, 0.42, 0.56, 0.66, 0.73, 0.74, 0.7, 0.62, 0.5, 0.35, 0.2][i], 0.06 + 0.08 * dice(i, 2)); return g }
  const wave = breaker()
  const ride = (t: number, a: number) => part(t, a, a + 2.9), GO = 6.6
  /** Where somebody is who walks from place to place: [second, x, z]. Sand is a little higher than water. */
  const way = (t: number, stops: [at: number, x: number, z: number][]) => {
    const i = Math.max(0, stops.findIndex(([s]) => t < s) < 0 ? stops.length - 2 : stops.findIndex(([s]) => t < s) - 1), [a, x, z] = stops[i], [b, u, v] = stops[i + 1], k = part(t, a, b), go = k > 0 && k < 1 && (u !== x || v !== z), nz = lerp(z, v, k)
    return { x: lerp(x, u, k), z: nz, y: lerp(0.12, 0.02, ramp(nz, -0.35, 0.05)), go, turn: go ? Math.atan2(u - x, v - z) : 0 }
  }
  secret('surf', surf, {
    seconds: 11.4,
    cues: [[1.4, () => sound.hiss({ from: 300, to: 900, dur: 3.2, vol: 0.18 })], [1.7, () => sound.tune('64:.5 67:.5 69:.5 71:.5 69:.5 67:.5 64', { bpm: 200, voice: 'brass', vol: 0.05 })], [4.8, () => sound.glide(200, 130, { dur: 0.7, type: 'sawtooth', vol: 0.07 })], [GO - 0.1, () => sound.hiss({ from: 300, to: 900, dur: 3.2, vol: 0.18 })], [GO + 0.3, () => sound.tune('64:.5 67:.5 69:.5 71:.5 69:.5 67:.5 64', { bpm: 230, voice: 'wood', vol: 0.1 })], [GO + 1.7, () => sound.glide(210, 140, { dur: 0.8, type: 'sawtooth', vol: 0.09 })]],
    idle(t) { wave.visible = false; rider.armR.rotation.z = 1.2 + 0.4 * Math.sin(t * 4); rosa.head.rotation.z = 0.15 * Math.sin(t * 1.3) },
    play(t) {
      const one = ride(t, 1.6), two = ride(t, GO), x = (k: number) => lerp(2.5, -2.4, k), high = (k: number) => 0.28 * Math.sin(k * Math.PI)
      const first = t > 1.3 && t < 4.7, second = t > GO - 0.3 && t < GO + 3, k = second ? two : one
      wave.visible = first || second; const size = k < 1 ? ramp(k, 0, 0.15) * (1 - ramp(k, 0.88, 1)) : 0; wave.scale.set(1, Math.max(0.01, size), 1); wave.position.set(x(k) + 0.35, 0, 0.5); wave.rotation.y = 0.04 * Math.sin(t * 3)
      // First the oilman. He wades ashore at the far end, and carries his board back along the sand.
      const up = one > 0 && one < 1, w = t < 1.6 ? way(t, [[0.4, 1.9, -0.75], [1.5, 2.5, 0.95]]) : way(t, [[4.5, -2.4, 0.95], [5.2, -2, -0.2], [7.6, 1.55, -0.2], [8, 1.9, -0.75]]), carry = !up && t > 0.3 && t < 8.1
      rider.g.position.set(up ? x(one) : w.x, up ? 0.14 + high(one) : w.y, up ? 0.95 : w.z)
      rider.g.rotation.y = up ? -0.9 : w.turn; rider.g.rotation.z = up ? 0.12 * Math.sin(t * 5) : 0; rider.walk(t * 12, w.go && !up ? 0.6 : 0); if (up) { rider.legL.rotation.x = 0.35; rider.legR.rotation.x = -0.35 } rider.armL.rotation.z = up ? -1.5 + 0.3 * Math.sin(t * 6) : 0; rider.armR.rotation.z = up ? 1.5 + 0.3 * Math.sin(t * 6) : carry ? 0.5 : 1.2
      if (up) { board.position.set(x(one), 0.05 + high(one), 0.95); board.rotation.set(0, 0, 0.12 * Math.sin(t * 5) - 0.1) }
      else if (carry) { board.position.set(w.x + 0.24 * Math.cos(rider.g.rotation.y), w.y + 0.36, w.z - 0.24 * Math.sin(rider.g.rotation.y)); board.rotation.set(0, rider.g.rotation.y - Math.PI / 2, 0); board.rotateX(Math.PI / 2) }
      else { board.position.set(2.45, 0.72, -0.75); board.rotation.set(0, Math.PI / 2, Math.PI / 2) }
      // The farmer has watched carefully. So has the cow. They have no board, but they do have a barn door.
      const off = t > GO && t < GO + 2.9, y2 = 0.12 + high(two), lift = hold(t, 4.8, 5.1, 10.9, 11.2)
      const f = t < GO + 1 ? way(t, [[5.1, -1.2, -0.95], [6.1, 1.6, -0.95], [GO, 2.83, 0.95]]) : way(t, [[GO + 2.9, -2.07, 0.95], [GO + 4.1, -1.2, -0.95]]), c = t < GO + 1 ? way(t, [[5.1, -2.1, -0.95], [6.1, 0.8, -0.95], [GO, 2.22, 0.95]]) : way(t, [[GO + 2.9, -2.68, 0.95], [GO + 4.1, -2.1, -0.95]])
      farmer.head.rotation.y = t > 0 && t < 5 ? lerp(1.1, -1.1, one) : 0; farmer.walk(t * 13, f.go && !off ? 0.6 : 0)
      farmer.g.position.set(off ? x(two) + 0.33 : f.x, off ? y2 + 0.05 : f.y, off ? 0.95 : f.z); farmer.g.rotation.y = off ? -0.9 : f.turn; farmer.armL.rotation.z = off ? -1.5 + 0.3 * Math.sin(t * 7) : -2.8 * lift; farmer.armR.rotation.z = off ? 1.5 + 0.3 * Math.sin(t * 7) : 2.8 * lift; if (lift && !off) farmer.armL.rotation.x = farmer.armR.rotation.x = 0
      if (off) { door.position.set(x(two) - 0.05, y2 - 0.04, 0.95); door.rotation.set(0, 0, 0.08 * Math.sin(t * 5)) } else { door.position.set(f.x + 0.75 * (1 - lift), f.y + lerp(0.13, 0.76, lift), f.z - 0.28 * (1 - lift)); door.rotation.set(0, 0.25 * (1 - lift) + (f.go ? f.turn - Math.PI / 2 : 0) * lift, 0) }
      rosa.g.position.set(off ? x(two) - 0.28 : c.x, off ? y2 + 0.03 : c.y + 0.02 + (c.go ? 0.05 * Math.abs(Math.sin(t * 13)) : 0), off ? 0.98 : c.z); rosa.g.rotation.y = off ? Math.PI + 0.25 : c.go ? c.turn - Math.PI / 2 : 0.5; rosa.head.rotation.set(0, t > 0 && t < 5 ? 0.6 - 1.2 * one : 0, off ? 0.3 : 0)
    },
    focus: 0.26 * F, look: [0, 1.2, 0.2], photo: 8.2,
  })
}
