// Norsk Tindesenter, after photos: a leaning tower with a low wing, dressed in small metal diamonds, bronze below and silver towards the top, like snow. The front opens like a doll's house, and there is the climbing hall.
import * as T from 'three'
import type { Kit, P2 } from '@/engine/kit'
import { boing, dice, hold, hop, lerp, part, ramp, smooth } from '@/engine/ease'
import { doll, limb } from '../parts'

const BRONZE = '#bd9d66', DARK = '#9a835c', SILVER = '#eef0ee'
const FRONT: P2[] = [[-0.2, 0.16], [0.42, 0.16], [0.42, 1.24], [0.24, 1.5]], ROOM: P2[] = [[-0.155, 0.19], [0.395, 0.19], [0.395, 1.225], [0.243, 1.445]]
/** Is a point inside a shape without dents, drawn anticlockwise? */
const within = (shape: P2[], u: number, v: number) => shape.every(([a, b], i) => { const [c, d] = shape[(i + 1) % shape.length]; return (c - a) * (v - b) - (d - b) * (u - a) > 0 })
const outline = (points: P2[]) => new T.Shape(points.map(([a, b]) => new T.Vector2(a, b)))
/** Silver diamonds on a flat wall that faces +z. `share` says how many of them at a height from 0 to 1. */
function shingles(kit: Kit, p: T.Object3D, wall: P2[], share: (k: number) => number, z = 0, size = 0.038) {
  const us = wall.map((q) => q[0]), vs = wall.map((q) => q[1]), [left, low, high] = [Math.min(...us), Math.min(...vs), Math.max(...vs)], h = size / 2, tiles: T.Shape[] = []
  for (let j = 1; low + j * h < high; j++) for (let i = 0; left + i * size < Math.max(...us); i++) {
    const u = left + (i + (j % 2) / 2) * size, v = low + j * h, tile: P2[] = [[u - h, v], [u, v - h], [u + h, v], [u, v + h]]
    if (dice(i + left * 9, j + 3) < share((v - low) / (high - low)) && tile.every((q) => within(wall, ...q))) tiles.push(outline(tile))
  }
  kit.mesh(p, new T.ShapeGeometry(tiles), SILVER, 0, 0, z + 0.006)
}

export function tindesenter(kit: Kit, p: T.Object3D) {
  const snow = (k: number) => 0.08 + 0.8 * k ** 1.3
  // The wing, highest at the far end.
  const wing: P2[] = [[-0.78, 0], [-0.16, 0], [-0.16, 0.24], [-0.78, 0.52]]
  kit.cut(p, DARK, wing, 0.4, 0, 0, -0.04); shingles(kit, p, wing, () => 0.26, 0.16); kit.cut(p, '#8b9096', [[-0.79, 0.52], [-0.16, 0.235], [-0.16, 0.25], [-0.79, 0.535]], 0.41, 0, 0, -0.04)
  const end = kit.group(p, -0.78, 0, -0.04), rear = kit.group(p, 0, 0, -0.24); end.rotation.y = -Math.PI / 2; rear.rotation.y = Math.PI
  shingles(kit, end, [[-0.2, 0], [0.2, 0], [0.2, 0.52], [-0.2, 0.52]], () => 0.26); shingles(kit, rear, [[0.16, 0], [0.78, 0], [0.78, 0.52], [0.16, 0.24]], () => 0.26)
  kit.box(p, '#33373d', 0.17, 0.13, 0.01, -0.29, 0, 0.165)
  // The café under the tower, and its parasols.
  for (const [x, c] of [[-0.06, '#3d4148'], [0.12, '#2f7a5c'], [0.3, '#3d4148']] as [number, string][]) { kit.rod(p, '#8d929c', [x, 0, 0.32], [x, 0.12, 0.32], 0.005); kit.cone(p, c, 0.07, 0.03, x, 0.115, 0.32, 8); kit.disk(p, '#c98f4e', 0.03, 0.008, x, 0.045, 0.32, 0.03, 8) }

  const tower = kit.live(p), shell = outline(FRONT); shell.holes.push(new T.Path(ROOM.map(([a, b]) => new T.Vector2(a, b))))
  kit.box(tower, '#4a4038', 0.58, 0.16, 0.44, 0.12, 0, -0.04); kit.box(tower, kit.window, 0.54, 0.11, 0.45, 0.12, 0.02, -0.04); for (const x of [-0.06, 0.06, 0.18, 0.3]) kit.box(tower, '#4a4038', 0.01, 0.12, 0.46, x, 0.02, -0.04)
  kit.mesh(tower, new T.ExtrudeGeometry(shell, { depth: 0.36, bevelEnabled: false }), DARK, 0, 0, -0.16); kit.cut(tower, DARK, FRONT, 0.11, 0, 0, -0.215)
  kit.cut(tower, SILVER, [[0.24, 1.5], [0.42, 1.24], [0.426, 1.246], [0.244, 1.51]], 0.5, 0, 0, -0.023)
  const right = kit.group(tower, 0.42), lean = kit.group(tower, -0.2, 0.16), left = kit.group(lean), back = kit.group(tower, 0, 0, -0.27)
  right.rotation.y = Math.PI / 2; lean.rotation.z = -Math.atan2(0.44, 1.34); left.rotation.y = -Math.PI / 2; back.rotation.y = Math.PI
  shingles(kit, right, [[-0.2, 0.16], [0.27, 0.16], [0.27, 1.24], [-0.2, 1.24]], snow); shingles(kit, left, [[-0.27, 0], [0.2, 0], [0.2, 1.41], [-0.27, 1.41]], snow); shingles(kit, back, [[-0.42, 0.16], [0.2, 0.16], [-0.24, 1.5], [-0.42, 1.24]], snow)
  const door = kit.live(tower, 0.42, 0, 0.2125), plate = kit.group(door, -0.42)
  kit.cut(plate, BRONZE, FRONT, 0.025); shingles(kit, plate, FRONT, snow, 0.0125); kit.cut(plate, '#f1efe9', ROOM, 0.006, 0, 0, -0.014)
  for (const [x, y] of [[-0.1, 0.27], [0.0, 0.4]]) kit.cut(plate, '#2c3a34', [[-0.022, 0], [0, -0.026], [0.022, 0], [0, 0.026]], 0.006, x, y, 0.017) // two windows

  // The climbing hall: white and blue walls, full of holds. Lit in the evening.
  const hall = kit.group(tower, 0, 0, -0.345), LEDGE = 0.19, TOP = 0.93, anchor = [0.255, 1.3, 0.225], size = 0.42
  kit.cut(hall, kit.glow('#fff0d8', '#f4f3ee', 0.7), ROOM, 0.01, 0, 0, 0.195); kit.box(hall, '#3a5f7d', 0.55, 0.008, 0.34, 0.12, 0.19, 0.375)
  for (const [c, shape] of [['#1f4391', [[0.03, 0.19], [0.1, 0.19], [0.215, 1.22], [0.18, 1.22]]], ['#5fa3d6', [[0.27, 1.02], [0.395, 0.86], [0.395, 1.22], [0.29, 1.37]]], ['#1f4391', [[0.32, 0.6], [0.395, 0.46], [0.395, 0.86], [0.27, 1.02]]], ['#1d7f8a', [[-0.08, 0.42], [-0.01, 0.38], [0.0, 0.54]]]] as [string, P2[]][]) kit.cut(hall, kit.glow(c, c, 0.6), shape, 0.004, 0, 0, 0.201)
  for (let i = 0; i < 170; i++) { const x = lerp(-0.15, 0.39, dice(i, 1)), y = lerp(0.24, 1.4, dice(i, 2)), r = 0.007 + 0.007 * dice(i, 3); if (within(ROOM, x - 0.02, y) && within(ROOM, x + 0.02, y + 0.02)) kit.ball(hall, ['#e2453a', '#ffc93a', '#2fa39a', '#7a4fa3', '#f08a3c', '#ff7fa5', '#3f9a4d'][i % 7], r, x, y, 0.205, r * (0.7 + 0.6 * dice(i, 4)), 0.008) }
  const one = doll(kit, hall, '#ff8f3a', { hair: '#6d4630', trousers: '#23314f' }), arms = [-1, 1].map((s) => limb(kit, one, '#ff8f3a', s)), two = doll(kit, hall, '#d23b4f', { hair: '#e0b04a' }), hands = [-1, 1].map((s) => limb(kit, two, '#d23b4f', s))
  one.scale.setScalar(size); two.scale.setScalar(size); two.rotation.set(0.12, Math.PI + 0.5, 0)
  kit.ball(hall, '#8d929c', 0.014, anchor[0], anchor[1], 0.212)
  const ropes = [0, 1].map(() => { const r = kit.live(hall); kit.rod(r, '#b3322c', [0, 0, 0], [0, 1, 0], 0.005); return r })
  const pull = (r: T.Object3D, [a, b, c]: number[], [x, y, z]: number[]) => { const len = Math.hypot(x - a, y - b, z - c); r.position.set(a, b, c); r.scale.y = len; r.rotation.set(Math.atan2(z - c, y - b), 0, -Math.asin((x - a) / len)) }
  /** From 0 to 1 in `n` moves, with a moment to think after each. */
  const moves = (k: number, n: number) => (Math.floor(k * n) + smooth(Math.min(1, ((k * n) % 1) * 1.7))) / n
  /** Up, a slip at 5, up again to the top at 9, and down on the rope. */
  const climb = (t: number) => {
    const first = part(t, 1, 4.6), second = part(t, 6.8, 9), low = hold(t, 10.6, 10.9, 13, 13.3), hang = hold(t, 5, 5.15, 6.4, 6.8), wave = hold(t, 9.1, 9.5, 10.3, 10.6), busy = Math.max(hold(t, 0.7, 1, 4.9, 5), hold(t, 6.6, 6.8, 9, 9.2))
    const up = (0.72 * moves(first, 6) - 0.24 * ramp(t, 5, 5.2) + 0.52 * moves(second, 4)) * (1 - ramp(t, 10.6, 13.2)), step = busy * Math.sin((first < 1 ? first * 6 : second * 4) * Math.PI)
    const x = lerp(0.03, 0.225, up) + 0.015 * step + 0.025 * Math.sin((t - 5) * 3.4) * hang, z = 0.25 + 0.035 * Math.max(hang, wave, low)
    one.position.set(x, lerp(LEDGE + 0.008, TOP, up) + 0.035 * boing(t, 5.15, 13, 2.6) * hang, z); one.rotation.set(0, Math.PI * (1 - wave) + 0.6 * Math.sin((t - 5) * 2.4) * hang, 0.12 * step)
    arms.forEach((a, i) => (a.rotation.x = -2.5 * busy + 0.45 * (i ? 1 : -1) * step - (i ? 2.7 + 0.35 * Math.sin(t * 11) : 0.3) * wave - (2.4 + 0.5 * Math.sin(t * 15 + i * 2)) * hang - 1.8 * low))
    two.position.set(0.31, LEDGE + 0.008 + 0.03 * hop(t, 5.05, 5.35), 0.275); hands.forEach((a, i) => (a.rotation.x = -1.5 + 0.35 * Math.sin(t * 9 + i * Math.PI) * Math.max(busy, low)))
    pull(ropes[0], [x, one.position.y + 0.075, z + 0.04 * Math.cos(one.rotation.y)], anchor); pull(ropes[1], [0.28, two.position.y + 0.13, 0.215], anchor)
  }
  /** `ajar` from 0 to 1 is how far the front stands open. */
  return { tower, pose(t: number, ajar: number) { climb(t); door.rotation.y = 2.05 * ajar } }
}
