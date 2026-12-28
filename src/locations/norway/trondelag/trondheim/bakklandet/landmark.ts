import type { Landmark } from '@/engine/world'

/** A yellow house that has stopped worrying about right angles, with a bicycle outside. */
const landmark: Landmark = (kit, root) => {
  const group = kit.group(root); group.rotation.y = -1.4 // houses on this street look west, towards the river
  kit.disk(group, '#b9ad9d', 0.56, 0.05, 0, 0, 0.05, 0.53)
  const lean = kit.group(group, 0, 0.03, -0.08)
  lean.rotation.z = -0.15
  kit.house(lean, '#eeb52f', 0, 0, { w: 0.62, d: 0.56, h: 0.52, pitch: 0.62, roof: '#b2492f' })
  // The prop that holds it up.
  kit.rod(group, '#7a5a42', [0.6, 0.04, 0.1], [0.36, 0.42, 0.1], 0.03)
  const red = '#d23b2f', dark = '#26222c', bike = kit.group(group, 0.06, 0.05, 0.42)
  bike.scale.setScalar(1.25)
  for (const x of [-0.16, 0.16]) kit.ring(bike, dark, 0.1, 0.017, x, 0.115, 0)
  for (const [a, b] of [[[-0.16, 0.115], [-0.07, 0.25]], [[-0.07, 0.25], [0.1, 0.25]], [[-0.07, 0.25], [0, 0.1]], [[0, 0.1], [0.1, 0.25]], [[0.16, 0.115], [0.09, 0.32]], [[-0.16, 0.115], [0, 0.1]]]) kit.rod(bike, red, [a[0], a[1], 0], [b[0], b[1], 0], 0.016)
  kit.box(bike, dark, 0.09, 0.025, 0.04, -0.08, 0.27, 0)
  kit.rod(bike, dark, [0.08, 0.32, -0.05], [0.08, 0.32, 0.05], 0.012)
  kit.box(bike, '#c89a5e', 0.09, 0.08, 0.1, 0.17, 0.26, 0)
}
export default landmark
