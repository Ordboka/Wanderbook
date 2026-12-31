// The Gråkallen line: one half of the tram, white and green, with the bow on top of the first.
import type * as T from 'three'
import type { Kit } from '@/engine/kit'

export function graakallen(kit: Kit, g: T.Object3D, i: number) {
  const shine = kit.glow('#ffd58a', '#7d99a8')
  kit.box(g, '#f7f5ee', 0.5, 0.22, 0.2, 0, 0.06, 0)
  kit.box(g, '#2f7a5f', 0.505, 0.05, 0.205, 0, 0.06, 0)
  kit.box(g, shine, 0.46, 0.085, 0.207, 0, 0.15, 0)
  kit.box(g, shine, 0.51, 0.085, 0.16, 0, 0.15, 0)
  kit.box(g, '#c9ccd2', 0.46, 0.03, 0.17, 0, 0.28, 0)
  kit.box(g, '#2b2a33', 0.4, 0.05, 0.13)
  if (!i) for (const [a, b] of [[[0, 0.3, 0], [0.12, 0.4, 0]], [[0.12, 0.4, 0], [0, 0.5, 0]]] as [number, number, number][][]) kit.rod(g, '#33394a', a, b, 0.01)
}
