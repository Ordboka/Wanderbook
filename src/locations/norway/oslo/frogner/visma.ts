// Sørkedalsveien 6, between the Colosseum and the station: the tower is stripped to the concrete and gets a new front, and Visma moves in at the end of 2027.
// The builders are not alone up there. Nobody counts it, and no text mentions it.
import * as T from 'three'
import { TAU, dice, hold, lerp, part, ramp } from '@/engine/ease'
import type { World3D } from '@/engine/world'
import type place from './location'

const RED = '#e3173e'

export function visma({ kit, root, every }: World3D<keyof typeof place.secrets>) {
  const site = kit.group(root, 15.74, 0.02, 2.47); site.rotation.y = 0.54 // in line with the station; the front is towards +z
  const W = 1.5, D = 0.95, EACH = 0.2, FLOORS = 18, DONE = 12, TOP = FLOORS * EACH + 0.03
  const concrete = '#c9c5bc', dark = '#26324a', stone = '#e6d8bf', steel = '#aeb6bd', yellow = '#f0b429', orange = '#ef7d2d'
  const glass = kit.glow('#6d86a8', '#6f9cc0', 0.2), lamp = kit.glow('#ffd58a', '#fff3d6')

  // ---------- the tower ----------
  kit.area(site, '#cdbf9f', [[-1.5, -1.2], [1.4, -1.2], [1.4, 1.2], [-1.5, 1.2]], { h: 0.02, soft: false })
  // Two floors in travertine at street level, a little wider than the rest.
  kit.box(site, glass, W + 0.2, EACH * 2, D + 0.2); kit.box(site, stone, W + 0.28, 0.05, D + 0.28, 0, EACH * 2 - 0.02, 0); kit.box(site, stone, W + 0.24, 0.035, D + 0.24, 0, EACH - 0.02, 0)
  for (let i = 0; i < 8; i++) for (const s of [-1, 1]) kit.box(site, stone, 0.045, EACH * 2, 0.045, ((i / 7) - 0.5) * (W + 0.2), 0, s * (D + 0.2) / 2)
  for (let i = 1; i < 5; i++) for (const s of [-1, 1]) kit.box(site, stone, 0.045, EACH * 2, 0.045, s * (W + 0.2) / 2, 0, ((i / 5) - 0.5) * (D + 0.2))
  // The new front has come this far: blue glass, with a dark line at every floor.
  const low = EACH * 2 + 0.03, high = DONE * EACH
  kit.box(site, glass, W, high - low, D, 0, low, 0)
  for (let f = 3; f <= DONE; f++) kit.box(site, dark, W + 0.035, 0.05, D + 0.035, 0, f * EACH - 0.025, 0)
  for (let i = 0; i <= 10; i++) for (const s of [-1, 1]) kit.box(site, dark, 0.014, high - low, 0.02, ((i / 10) - 0.5) * W, low, s * D / 2)
  for (let i = 1; i < 6; i++) for (const s of [-1, 1]) kit.box(site, dark, 0.02, high - low, 0.014, s * W / 2, low, ((i / 6) - 0.5) * D)
  // Above that there are only floors, columns and the lift shaft.
  kit.box(site, '#b3aea4', 0.42, TOP - high - 0.03, 0.34, 0.1, high, 0)
  for (let f = DONE + 1; f <= FLOORS; f++) kit.box(site, concrete, W, 0.04, D, 0, f * EACH - 0.01, 0)
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) kit.box(site, concrete, 0.045, TOP - high - 0.03, 0.045, ((i / 5) - 0.5) * (W - 0.12), high, s * (D / 2 - 0.07))
  for (const s of [-1, 1]) kit.box(site, concrete, 0.045, TOP - high - 0.03, 0.045, s * (W / 2 - 0.06), high, 0)
  for (let f = DONE; f < FLOORS; f++) {
    const y = f * EACH + 0.03
    for (const s of [-1, 1]) { kit.box(site, orange, W, 0.012, 0.01, 0, y + 0.055, s * (D / 2 - 0.01)); kit.box(site, orange, 0.01, 0.012, D, s * (W / 2 - 0.01), y + 0.055, 0) }
    for (let i = 0; i < 3; i++) kit.ball(site, lamp, 0.018, -0.5 + 0.45 * i + 0.2 * dice(f, i), y + 0.13, D / 2 - 0.2)
  }
  // The next panes are going in at one corner.
  for (let i = 0; i < 4; i++) for (let f = 0; f < (i < 2 ? 2 : 1); f++) kit.box(site, glass, 0.135, EACH - 0.05, 0.02, W / 2 - 0.075 - i * 0.15, high + f * EACH + 0.03, D / 2)
  // A low edge round the roof, and a plant room.
  for (const s of [-1, 1]) { kit.box(site, concrete, W, 0.06, 0.05, 0, TOP, s * (D / 2 - 0.025)); kit.box(site, concrete, 0.05, 0.06, D - 0.1, s * (W / 2 - 0.025), TOP, 0) }
  kit.box(site, '#b3aea4', 0.46, 0.15, 0.3, 0.12, TOP, -0.12)

  // ---------- scaffolding at the end, and a lift for the builders ----------
  const E0 = -W / 2 - 0.13, E1 = -W / 2 - 0.29, up = high + EACH * 3
  for (const x of [E0, E1]) for (let i = 0; i < 4; i++) kit.rod(site, steel, [x, 0, -0.42 + i * 0.28], [x, up + 0.12, -0.42 + i * 0.28], 0.009)
  for (let f = 1; f * EACH * 1.5 <= up; f++) { const y = f * EACH * 1.5; kit.box(site, '#b98a5a', 0.17, 0.015, 0.88, (E0 + E1) / 2, y, 0); kit.rod(site, steel, [E1, y + 0.1, -0.42], [E1, y + 0.1, 0.42], 0.006); const s = f % 2 ? 1 : -1; kit.rod(site, steel, [E1, y - EACH * 1.5, -0.42 * s], [E1, y, 0.42 * s], 0.006) }
  const LX = 0.42, LZ = D / 2 + 0.15; for (const u of [-0.05, 0.05]) kit.rod(site, yellow, [LX + u, 0, LZ], [LX + u, TOP - 0.1, LZ], 0.01)
  for (let i = 0; i < 17; i++) kit.box(site, yellow, 0.1, 0.01, 0.01, LX, 0.1 + i * 0.205, LZ)
  for (const f of [6, 10, 14, 17]) kit.box(site, yellow, 0.02, 0.015, 0.15, LX, f * EACH - 0.005, D / 2 + 0.075)
  const lift = kit.live(site, LX, 0, LZ + 0.1); kit.box(lift, orange, 0.2, 0.02, 0.15); kit.box(lift, orange, 0.2, 0.02, 0.15, 0, 0.2, 0); for (const x of [-0.09, 0.09]) for (const z of [-0.065, 0.065]) kit.box(lift, orange, 0.014, 0.2, 0.014, x, 0, z); kit.box(lift, orange, 0.2, 0.08, 0.01, 0, 0, 0.07)

  // ---------- the crane ----------
  const CX = -1.02, CZ = -0.85, H = TOP + 1.35, crane = kit.group(site, CX, 0, CZ)
  kit.box(crane, concrete, 0.34, 0.08, 0.34); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) kit.rod(crane, yellow, [a * 0.07, 0.05, b * 0.07], [a * 0.07, H, b * 0.07], 0.015)
  for (let i = 0; i < 16; i++) { const y = 0.08 + i * (H - 0.1) / 16, z = y + (H - 0.1) / 16, s = i % 2 ? 1 : -1; for (const k of [-1, 1]) { kit.rod(crane, yellow, [s * 0.07, y, k * 0.07], [-s * 0.07, z, k * 0.07], 0.009); kit.rod(crane, yellow, [k * 0.07, y, s * 0.07], [k * 0.07, z, -s * 0.07], 0.009) } }
  const jib = kit.live(crane, 0, H, 0) // the long arm is towards +x
  kit.box(jib, yellow, 2.5, 0.05, 0.08, 0.85, 0.02, 0); kit.box(jib, '#6b6f78', 0.22, 0.2, 0.16, -0.36, -0.14, 0); kit.box(jib, '#e8f1f4', 0.15, 0.16, 0.14, 0.04, -0.15, 0.13)
  kit.rod(jib, yellow, [0, 0, 0], [0, 0.4, 0], 0.022); kit.rod(jib, yellow, [0, 0.39, 0], [1.7, 0.06, 0], 0.008); kit.rod(jib, yellow, [0, 0.39, 0], [-0.38, 0.06, 0], 0.008); kit.ball(jib, kit.glow('#ff5a4a', '#c8372d'), 0.025, 0, 0.41, 0)
  const rope = kit.live(jib, 1.6, 0, 0), load = kit.live(jib, 1.6, 0, 0); kit.rod(rope, '#4b4f58', [0, 0, 0], [0, -1, 0], 0.006)
  kit.box(load, dark, 0.34, 0.02, 0.06, 0, -0.01, 0); kit.box(load, glass, 0.3, 0.17, 0.03, 0, -0.18, 0) // a new pane

  // ---------- on the ground ----------
  // A fence, open towards the back. There is no name on it: that would give it away.
  const fence = (x: number, z: number, n: number, dx: number, dz: number) => { for (let i = 0; i < n; i++) { const g = kit.group(site, x + dx * (i + 0.5) * 0.29, 0.02, z + dz * (i + 0.5) * 0.29); if (dz) g.rotation.y = Math.PI / 2; kit.box(g, i % 2 ? '#f4f1ea' : RED, 0.28, 0.22, 0.02) } }
  fence(-1.48, 1.18, 10, 1, 0); fence(-1.48, -0.56, 6, 0, 1); fence(1.42, -1.14, 8, 0, 1)
  for (let i = 0; i < 3; i++) kit.box(site, '#b98a5a', 0.3, 0.035, 0.14, 1.12, 0.02 + i * 0.04, 0.2) // planks
  kit.box(site, '#3b7ea1', 0.26, 0.2, 0.5, 1.15, 0.02, -0.5); kit.box(site, kit.window, 0.02, 0.09, 0.14, 1.01, 0.1, -0.4) // the site hut
  const builder = (x: number, z: number, turn: number, hair: string) => { const p = kit.person(site, x, 0.02, z, { coat: orange, trousers: '#33405a', hair, size: 0.85, turn }); kit.box(p.g, '#f2ee5a', 0.17, 0.025, 0.17, 0, 0.2, 0); kit.ball(p.head, '#ffffff', 0.092, 0, 0.115, 0, 0.06); kit.disk(p.head, '#ffffff', 0.105, 0.012, 0, 0.1, 0.012); return p }
  const boss = builder(-1.3, 0.72, 2.2, '#6d4630'), mate = builder(-0.72, 0.92, -2.6, '#2b2028')

  // ---------- the red birds ----------
  const wall = TOP + 0.06, front = D / 2 - 0.025, end = W / 2 - 0.025
  const seats: [x: number, y: number, z: number, turn: number][] = [
    ...[-0.66, -0.5, -0.35, -0.2, -0.02, 0.17, 0.33, 0.5, 0.67].map((x, i): [number, number, number, number] => [x, wall, front, -Math.PI / 2 + 1.1 * (dice(i, 3) - 0.5)]),
    ...[0.24, 0.08, -0.16, -0.32].map((z, i): [number, number, number, number] => [-end, wall, z, Math.PI + 1.1 * (dice(i, 5) - 0.5)]),
    [-0.03, TOP + 0.15, -0.1, -1.9], [0.25, TOP + 0.15, -0.06, -1.2], [-0.36, TOP, 0.12, -2.4], [0.46, TOP, 0.2, -0.7],
  ]
  const birds = seats.map(([x, y, z, turn], i) => {
    const g = kit.live(site, x, y, z), c = i % 4 === 1 ? '#c91236' : RED; g.scale.setScalar(0.9 + 0.25 * dice(i, 9))
    kit.ball(g, c, 0.058, 0, 0.066, 0, 0.05, 0.046); kit.ball(g, c, 0.037, 0.047, 0.118, 0); kit.cone(g, '#f0a63a', 0.013, 0.035, 0.08, 0.114, 0, 6).rotation.z = -Math.PI / 2
    kit.box(g, '#9c0f2c', 0.075, 0.012, 0.036, -0.075, 0.07, 0).rotation.z = -0.3
    for (const s of [-1, 1]) { kit.ball(g, '#1d1a22', 0.007, 0.071, 0.128, s * 0.021); kit.rod(g, '#5a3a2e', [0.005, 0, s * 0.016], [0, 0.03, s * 0.016], 0.005) }
    const wings = [-1, 1].map((s) => { const w = kit.live(g, 0, 0.085, s * 0.034); kit.ball(w, '#b10f31', 0.042, -0.008, 0, s * 0.062, 0.009, 0.07); return { w, s } })
    return { g, wings, i, home: new T.Vector3(x, y, z), turn }
  })
  // Every now and then they all go for a round over the roof, clear of the crane.
  const ROUND = 38, OX = 0.3, OZ = 0.25, spot = new T.Vector3(), next = new T.Vector3()
  const fly = (b: (typeof birds)[number], t: number, to: T.Vector3) => {
    const s = 20 + b.i * 0.13, k = part(t, s, s + 10), out = hold(k, 0, 0.16, 0.84, 1), a = TAU * (3 * k - 0.15 * (b.i / birds.length)), r = 0.94 + 0.14 * dice(b.i, 2)
    return to.set(lerp(b.home.x, OX + 0.95 * r * Math.cos(a), out), lerp(b.home.y, TOP + 0.52 + 0.25 * dice(b.i, 4) + 0.07 * Math.sin(k * 21 + b.i), out), lerp(b.home.z, OZ + 0.7 * r * Math.sin(a), out)), out
  }
  every((time) => {
    const t = time % ROUND
    for (const b of birds) {
      const out = fly(b, t, spot); b.g.position.copy(spot)
      const n = time * 0.45 + b.i * 0.37, beat = n % 1, mood = dice(Math.floor(n), b.i), still = out < 0.001
      if (still) {
        // Looking about, a peck, a little hop.
        b.g.rotation.set(0, b.turn + 0.7 * (dice(Math.floor(n), b.i + 40) - 0.5) * hold(beat, 0.1, 0.2, 0.8, 0.9), mood < 0.3 ? -0.75 * hold(beat, 0.35, 0.42, 0.46, 0.55) : 0)
        if (mood > 0.75) b.g.position.y += 0.035 * Math.sin(Math.PI * part(beat, 0.4, 0.52))
      } else {
        fly(b, t + 0.04, next); const way = Math.atan2(-(next.z - spot.z), next.x - spot.x), k = ramp(out, 0, 0.25), d = Math.atan2(Math.sin(way - b.turn), Math.cos(way - b.turn))
        b.g.rotation.set(0, b.turn + d * k, 0.15 * k)
      }
      for (const { w, s } of b.wings) { if (still) w.rotation.set(0, -s * 1.42, s * 1.25); else w.rotation.set(-s * (0.1 + 0.75 * Math.sin(time * 17 + b.i * 2)), 0, 0) }
    }
    // The crane lifts panes behind the building, and the lift goes up and down.
    jib.rotation.y = 0.95 + 0.4 * Math.sin(time * 0.13); const drop = 1.35 + 0.7 * Math.sin(time * 0.21); rope.scale.y = drop; load.position.y = -drop; load.rotation.y = 0.3 * Math.sin(time * 0.5)
    const c = time % 30; lift.position.y = 0.04 + (TOP - 0.5) * (ramp(c, 3, 12) - ramp(c, 17, 26))
    // The boss has given up on scaring them away. Not quite, though.
    const cross = hold(t, 14, 14.4, 19.6, 20.6), glad = hold(t, 21.5, 22, 27, 28)
    boss.head.rotation.x = -0.55; boss.armL.rotation.z = -2.5 * cross + 0.4 * cross * Math.sin(time * 11); boss.armR.rotation.z = 2.5 * cross - 0.4 * cross * Math.sin(time * 11 + 1); boss.armL.rotation.x = boss.armR.rotation.x = -0.5 * glad
    mate.head.rotation.set(-0.5 * hold(t, 13, 14, 32, 34), 0.3 * Math.sin(time * 0.7), 0)
  })
}
