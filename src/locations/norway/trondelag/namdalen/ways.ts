// The roads of Namsos and Spillum as lines, the bridge between them, and the round that the cars drive.
import * as T from 'three'
import { TAU, ramp } from '@/engine/ease'
import type { Kit, P2 } from '@/engine/kit'

/** The top of the roads, and of the bridge over the water at x = BRIDGE. */
export const ROAD = 0.17, BRIDGE = 1.5, WIDE = 0.38
const LANE = 0.095, flat = (x: number, z: number) => new T.Vector3(x, 0, z)
export const deck = (z: number) => ROAD + 0.18 * ramp(z, -0.95, -0.05) * (1 - ramp(z, 1.75, 2.65))
/** From the corner by the stage along the quay, over the bridge, and to the roundabout by the last farm. */
export const MAIN: P2[] = [[-4.95, -0.61], [-4, -0.61], [-1.9, -0.72], [0.2, -1.0], [0.9, -1.2], [1.28, -1.2], [1.5, -0.92], [1.5, -0.4], [1.5, 0.85], [1.5, 2.1], [1.5, 2.7], [1.75, 3.25], [2.6, 3.58], [4.8, 3.3], [6.3, 2.6], [7.27, 2.1]]
export const RING = { x: 7.55, z: 1.98, r: 0.3 }
/** Two narrow streets, one way: up the west one, past the church and down the east one. */
export const WEST = -4.95, EAST = -1.85, CROSS = -3.08

/** Once around, on the right side of the road. */
export function rounds() {
  const main = new T.CatmullRomCurve3(MAIN.map(([x, z]) => flat(x, z))), n = 140, there: T.Vector3[] = [], back: T.Vector3[] = []
  for (let i = 0; i <= n; i++) { const p = main.getPointAt(i / n), d = main.getTangentAt(i / n); if (p.x > EAST + 0.3) there.push(flat(p.x - d.z * LANE, p.z + d.x * LANE)); if (p.x > WEST + 0.22) back.unshift(flat(p.x + d.z * LANE, p.z - d.x * LANE)) }
  const w = Math.atan2(MAIN.at(-1)![1] - RING.z, MAIN.at(-1)![0] - RING.x), ring = Array.from({ length: 15 }, (_, i) => { const a = w - 0.5 - (i / 14) * (TAU - 1); return flat(RING.x + RING.r * Math.cos(a), RING.z + RING.r * Math.sin(a)) })
  const town: T.Vector3[] = []; for (let z = -1.1; z > CROSS; z -= 0.12) town.push(flat(WEST, z)); for (let x = WEST; x < EAST; x += 0.12) town.push(flat(x, CROSS)); for (let z = CROSS; z < -0.85; z += 0.12) town.push(flat(EAST, z))
  let all = [...there, ...ring, ...back, ...town]
  // Nobody turns on the spot.
  for (let k = 0; k < 4; k++) all = all.map((p, i) => p.clone().multiplyScalar(2).add(all.at(i - 1)!).add(all[(i + 1) % all.length]).divideScalar(4))
  const curve = new T.CatmullRomCurve3(all, true); curve.arcLengthDivisions = 1200
  return curve
}
/** Puts a car on that round: k from 0 to 1. */
export function drive(car: T.Object3D, curve: T.CatmullRomCurve3, k: number) {
  const p = curve.getPointAt(k), d = curve.getTangentAt(k), high = (x: number, z: number) => (Math.abs(x - BRIDGE) < 0.35 ? deck(z) : ROAD)
  car.position.set(p.x, high(p.x, p.z) + 0.012, p.z)
  car.rotation.set(0, Math.atan2(-d.z, d.x), Math.atan2(high(p.x + d.x * 0.08, p.z + d.z * 0.08) - high(p.x - d.x * 0.08, p.z - d.z * 0.08), 0.16), 'YXZ')
}
/** One slab that rises off the quay, crosses the river and comes down again. */
export function bridge(kit: Kit, p: T.Object3D) {
  const side = (from: number, to: number, up: number, down: (z: number) => number) => { const zs = Array.from({ length: 37 }, (_, i) => from + ((to - from) * i) / 36); return [...zs.map((z): P2 => [-z, deck(z) + up]), ...zs.reverse().map((z): P2 => [-z, down(z)])] }
  const slab = kit.group(p, BRIDGE, 0, 0); slab.rotation.y = Math.PI / 2 // x of the outline runs to -z
  kit.cut(slab, '#b9b4aa', side(-0.98, 2.68, 0, (z) => (z < -0.45 || z > 2.05 ? 0.1 : deck(z) - 0.08)), 0.46)
  for (const s of [-1, 1]) kit.cut(slab, '#f1ede2', side(-0.62, 2.32, 0.085, (z) => deck(z) - 0.03), 0.025, 0, 0, s * 0.22)
  for (const z of [0.05, 0.83, 1.6]) kit.box(p, '#a9a499', 0.36, deck(z) - 0.03, 0.14, BRIDGE, -0.1, z)
}
