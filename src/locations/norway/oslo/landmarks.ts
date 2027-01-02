// The well-known things of Oslo as you can just make them out from the places next door: small and pale, one or two to a neighbour.
import type * as T from 'three'
import type { Kit } from '@/engine/kit'
import { PALE } from '@/engine/outskirts'

export function landmarks(kit: Kit, root: T.Object3D, tones = PALE) {
  const { wall, wall2, roof, dark, green, ground } = tones
  type Build = (g: T.Object3D) => void
  /** Puts one down at x, z, on ground that is `y` high. */
  const put = (build: Build) => (x: number, z: number, turn = 0, y = 0.02) => { const g = kit.group(root, x, y, z); g.rotation.y = turn; build(g); return g }
  const spire = (g: T.Object3D, x: number, z: number, w: number, h: number, top: number) => { kit.box(g, wall2, w, h, w, x, 0, z); kit.cone(g, dark, w * 0.8, top, x, h, z, 4).rotation.y = Math.PI / 4 }
  return {
    /** The hill in St. Hanshaugen with its tower. */
    tower: (x: number, z: number, y = 0) => { kit.hill(root, x, z, 1.9, 0.9, { colors: [green, ground], seed: 3 }); kit.disk(root, wall, 0.32, 1.1 + y, x, 0.8, z, 0.27, 10); kit.cone(root, dark, 0.38, 0.45, x, 1.9 + y, z, 10) },
    /** The old grain silo on Grünerløkka. */
    silo: put((g) => { for (let i = 0; i < 6; i++) kit.disk(g, i % 2 ? wall : wall2, 0.36, i % 2 ? 1.9 : 1.904, ((i % 3) - 1) * 0.62, 0, Math.floor(i / 3) * 0.62 - 0.31, 0.36, 12) }),
    /** The glass house in the garden on Tøyen. */
    glass: put((g) => { for (const [z, w, h] of [[-0.95, 0.8, 0.45], [0, 1, 0.75], [0.95, 0.8, 0.45]]) { kit.box(g, wall, w, h, 0.9, 0, 0, z); kit.ball(g, wall2, 0.45, 0, h, z, 0.3) } }),
    /** The tall hotel at the end of Grønland. */
    plaza: put((g) => { kit.box(g, wall2, 0.75, 3.1, 0.55); kit.cone(g, roof, 0.42, 0.45, 0, 3.1, 0, 4) }),
    /** The palace. */
    palace: put((g) => { kit.box(g, wall, 2.6, 0.75, 0.7); kit.box(g, roof, 2.7, 0.1, 0.8, 0, 0.75, 0); for (let i = 0; i < 6; i++) kit.disk(g, wall2, 0.05, 0.6, -0.5 + i * 0.2, 0, 0.5, 0.05, 8); kit.cut(g, wall2, [[-0.65, 0], [0.65, 0], [0, 0.28]], 0.35, 0, 0.62, 0.42) }),
    /** The city hall with its two towers. */
    cityHall: put((g) => { kit.box(g, wall, 2.1, 0.7, 0.9); for (const s of [-1, 1]) { kit.box(g, wall2, 0.72, 1.9, 0.8, s * 0.72, 0, -0.1); kit.box(g, dark, 0.76, 0.07, 0.84, s * 0.72, 1.9, -0.1) } }),
    /** The opera: a white slope up from the water, which is at +z. */
    opera: put((g) => { kit.cut(g, wall, [[-1.5, 0], [1.1, 0], [1.1, 0.85]], 2, 0, 0, 0).rotation.y = Math.PI / 2; kit.box(g, wall2, 1.1, 1.25, 0.9, 0, 0, -0.35) }),
    /** The row of tall houses behind it. */
    barcode: put((g) => { for (let i = 0; i < 6; i++) kit.box(g, i % 2 ? wall : wall2, 0.42, [1.7, 2.3, 1.5, 2.6, 1.9, 2.2][i], 0.8, (i - 2.5) * 0.56) }),
    /** Akershus, the fortress by the harbour. */
    fortress: put((g) => { kit.box(g, wall2, 2.6, 0.45, 1.5); kit.box(g, wall, 1.9, 0.6, 0.45, 0, 0.45, -0.3); kit.cut(g, dark, [[-0.28, 0], [0.28, 0], [0, 0.35]], 1.9, 0, 1.05, -0.3).rotation.y = Math.PI / 2; for (const s of [-1, 1]) spire(g, s * 0.8, 0.15, 0.42, 1.3, 0.7) }),
    /** The column of people in Frogner, on its steps. */
    monolith: put((g) => { kit.disk(g, wall2, 1, 0.14, 0, 0, 0, 0.95, 20); kit.disk(g, roof, 0.7, 0.14, 0, 0.14, 0, 0.65, 20); kit.disk(g, wall, 0.2, 1.7, 0, 0.28, 0, 0.15, 10); for (let i = 0; i < 8; i++) kit.box(g, wall, 0.12, 0.26, 0.12, Math.cos(i * 0.785) * 0.8, 0.14, Math.sin(i * 0.785) * 0.8) }),
    /** Sagene church, or any other with a spire. */
    church: put((g) => { kit.box(g, wall, 0.8, 0.7, 1.7); kit.cut(g, dark, [[-0.46, 0], [0.46, 0], [0, 0.45]], 1.7, 0, 0.7, 0); spire(g, 0, 1, 0.55, 1.6, 1.1) }),
    /** The pointed house of the ship Fram on Bygdøy. */
    fram: put((g) => { kit.cut(g, wall2, [[-0.7, 0], [0.7, 0], [0, 1.6]], 1.6, 0, 0, 0) }),
    /** The white restaurant on the ridge at Ekeberg. */
    terrace: put((g) => { kit.box(g, wall, 1.6, 0.4, 0.7); kit.box(g, wall2, 1.1, 0.4, 0.6, 0.1, 0.4, -0.05); kit.box(g, roof, 1.75, 0.06, 0.85, 0, 0.4, 0); kit.box(g, roof, 1.2, 0.06, 0.7, 0.1, 0.8, -0.05) }),
    /** The ski jump. It runs down towards -x. */
    jump: put((g) => { kit.cut(g, wall, [[0.5, -0.3], [0.85, -0.3], [0.8, 2.6], [0.35, 2.6], [0.05, 1.75], [-0.35, 1.05], [-0.85, 0.55], [-1.5, 0.3], [-1.5, -0.6], [-1.3, -0.6], [-1.3, 0.1], [-0.75, 0.32], [-0.2, 0.85], [0.2, 1.5], [0.5, 1.9]], 0.5); kit.box(g, dark, 0.56, 0.28, 0.56, 0.58, 2.6, 0) }),
  }
}
