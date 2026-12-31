import type * as T from 'three'
import type { Kit } from '@/engine/kit'
import type { Landmark } from '@/engine/world'

/** A humpback's tail, about 1.1 tall, standing on y = 0. The broad side faces +z. */
export function fluke(kit: Kit, g: T.Object3D, skin = '#2b3a4d', pale = '#dfe8ec') {
  kit.lathe(g, skin, [[0.2, -0.25], [0.17, 0.1], [0.11, 0.4], [0.07, 0.66], [0, 0.74]], 0, 0, 0, 12)
  const half: [number, number][] = [[-0.07, 0.52], [-0.24, 0.66], [-0.52, 0.8], [-0.86, 0.8], [-0.66, 1], [-0.42, 1.08], [-0.2, 1.08], [0, 0.96]]
  const whole = (k: number, y: number): [number, number][] => [...half, ...half.slice(0, -1).reverse().map(([a, b]): [number, number] => [-a, b])].map(([a, b]) => [a * k, y + (b - y) * k])
  kit.cut(g, skin, whole(1, 0.8), 0.09)
  for (const s of [-1, 1]) kit.cut(g, pale, ([[0.14, 0.76], [0.5, 0.88], [0.7, 0.86], [0.52, 0.97], [0.26, 1]] as [number, number][]).map(([a, b]) => [a * s, b]), 0.02, 0, 0, 0.045)
}

const kvaloya: Landmark = (kit, g) => {
  // A whale's tail in turquoise water, a white beach and a peak that is far too sharp.
  kit.disk(g, '#f6ead0', 0.62, 0.05)
  kit.disk(g, '#3fb4bf', 0.52, 0.03, 0.06, 0.035, 0.08)
  kit.cone(g, '#7d858f', 0.36, 0.95, -0.27, 0.03, -0.24, 6); kit.cone(g, '#ffffff', 0.17, 0.46, -0.27, 0.54, -0.24, 6)
  kit.cone(g, '#8d959e', 0.24, 0.5, -0.02, 0.03, -0.38, 5)
  const tail = kit.group(g, 0.17, 0.03, 0.2)
  tail.scale.setScalar(0.66); tail.rotation.y = -1.2 // broadside to the city's camera in the west
  fluke(kit, tail, '#3d5873', '#f2f7f8')
  kit.ring(g, '#d8f4f2', 0.19, 0.018, 0.17, 0.07, 0.2).rotation.x = Math.PI / 2
}
export default kvaloya
