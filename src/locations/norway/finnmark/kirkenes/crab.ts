import type * as T from 'three'
import type { Kit } from '@/engine/kit'

/** A red king crab, about 2.3 wide. It looks towards +z and walks sideways, as crabs do. `still` has no moving parts. */
export function crab(kit: Kit, p: T.Object3D, still = false) {
  const red = '#cf3527', dark = '#9c241d', pale = '#f4a27c'
  const joint = (o: T.Object3D, x: number, y: number, z: number) => (still ? kit.group(o, x, y, z) : kit.live(o, x, y, z))
  const g = joint(p, 0, 0, 0)
  kit.ball(g, red, 0.46, 0, 0.44, -0.04, 0.25, 0.42)
  kit.ball(g, pale, 0.4, 0, 0.36, 0, 0.2, 0.38)
  for (const [x, z, h] of [[0, 0, 0.16], [-0.2, 0.06, 0.14], [0.2, 0.06, 0.14], [-0.12, -0.2, 0.14], [0.12, -0.2, 0.14], [-0.33, -0.1, 0.12], [0.33, -0.1, 0.12], [0, 0.2, 0.12]]) {
    const s = kit.cone(g, dark, 0.055, h, x, 0.66 - (x * x + z * z) * 0.9, z, 6)
    s.rotation.set(z * 1.6, 0, -x * 1.8)
  }
  for (const s of [-1, 1]) { kit.rod(g, red, [s * 0.1, 0.5, 0.3], [s * 0.13, 0.68, 0.42], 0.028); kit.ball(g, '#ffffff', 0.068, s * 0.13, 0.71, 0.43); kit.ball(g, '#1d1a24', 0.036, s * 0.13, 0.715, 0.485) }
  // Three pairs of long legs with high knees.
  const legs = [-1, 1].flatMap((s) => [0.42, 0, -0.45].map((a) => {
    const l = joint(g, s * 0.36, 0.42, a * 0.45)
    l.rotation.y = -s * a * 1.5
    kit.rod(l, red, [0, 0, 0], [s * 0.4, 0.27, 0], 0.075)
    kit.ball(l, dark, 0.085, s * 0.4, 0.27, 0)
    kit.rod(l, red, [s * 0.4, 0.27, 0], [s * 0.68, -0.06, 0], 0.06)
    kit.rod(l, pale, [s * 0.68, -0.06, 0], [s * 0.78, -0.42, 0], 0.036)
    kit.cone(l, dark, 0.03, 0.12, s * 0.22, 0.2, 0, 5)
    return l
  }))
  // One claw is much bigger than the other.
  const claws = [-1, 1].map((s) => {
    const c = joint(g, s * 0.24, 0.42, 0.32), k = s < 0 ? 1.3 : 0.9
    kit.rod(c, red, [0, 0, 0], [s * 0.2, 0.05, 0.22], 0.065)
    const hand = kit.group(c, s * 0.2, 0.06, 0.24)
    hand.scale.setScalar(k)
    kit.ball(hand, red, 0.11, 0, 0.05, 0.03, 0.12, 0.09)
    for (const u of [-1, 1]) { const f = kit.cone(hand, u < 0 ? pale : red, 0.055, 0.24, u * 0.055, 0.12, 0.05, 7); f.rotation.z = u * 0.16 }
    return c
  })
  return { g, legs, claws, /** Feed it something that grows as it walks. */ walk(k: number, lift = 0.3) { legs.forEach((l, i) => (l.rotation.z = (i < 3 ? -1 : 1) * lift * Math.max(0, Math.sin(k + i * 2.1)))) } }
}
