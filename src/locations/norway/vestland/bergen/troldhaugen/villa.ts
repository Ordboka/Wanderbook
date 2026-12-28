// The Griegs' villa, used both on the hill and as the landmark on the map of Bergen.
import type * as T from 'three'
import type { Kit } from '@/engine/kit'

/** About 1.9 wide and 2.5 tall, front towards +z. */
export function villa(kit: Kit, g: T.Object3D) {
  const wall = '#f6e9c6', trim = '#ffffff', roof = '#6b5a5c', green = '#5f7f6a'
  kit.box(g, '#a39c90', 1.95, 0.1, 1.2, 0.08, -0.02, 0)
  kit.house(g, wall, 0.15, -0.1, { w: 0.95, d: 1.6, h: 1, turn: Math.PI / 2, floors: 2, roof, y: 0.08, trim, door: false })
  kit.house(g, wall, 0.12, 0.2, { w: 0.72, d: 0.75, h: 1, floors: 2, roof, y: 0.08, trim, chimney: false, pitch: 0.65 })
  // The tower, with its flagpole.
  kit.box(g, wall, 0.5, 1.78, 0.5, -0.62, 0.08, 0.2)
  for (const y of [0.66, 1.22, 1.8]) kit.box(g, trim, 0.56, 0.05, 0.56, -0.62, y, 0.2)
  for (const y of [0.3, 0.82, 1.4]) { kit.box(g, trim, 0.24, 0.32, 0.53, -0.62, y - 0.02, 0.2); kit.box(g, kit.window, 0.17, 0.27, 0.56, -0.62, y, 0.2); kit.box(g, trim, 0.53, 0.32, 0.24, -0.62, y - 0.02, 0.2); kit.box(g, kit.window, 0.56, 0.27, 0.17, -0.62, y, 0.2) }
  kit.box(g, roof, 0.66, 0.06, 0.66, -0.62, 1.85, 0.2)
  const cap = kit.cone(g, roof, 0.42, 0.2, -0.62, 1.91, 0.2, 4); cap.rotation.y = Math.PI / 4
  kit.flag(g, -0.62, 2.02, 0.2, { h: 0.72 })
  // The glass veranda on the sunny side.
  kit.box(g, trim, 0.52, 0.06, 0.62, 0.78, 0.62, 0.3)
  kit.box(g, kit.window, 0.44, 0.44, 0.54, 0.78, 0.16, 0.3)
  kit.box(g, green, 0.5, 0.12, 0.6, 0.78, 0.06, 0.3)
  for (const x of [0.55, 0.78, 1.01]) kit.box(g, trim, 0.035, 0.56, 0.035, x, 0.08, 0.59)
  kit.box(g, '#b9b0a0', 0.36, 0.06, 0.2, -0.05, 0, 0.66)
}
