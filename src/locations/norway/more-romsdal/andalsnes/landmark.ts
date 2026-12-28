import type { Landmark } from '@/engine/world'

/** The Troll Wall with snow on its spires, the hairpin road beside it, and the Rauma train below. Darker than life, or it drowns among the real mountains. */
const andalsnes: Landmark = (kit, g) => {
  const m = kit.group(g); m.scale.setScalar(1.4)
  kit.box(m, '#a5d470', 1.1, 0.05, 0.56, 0, 0, 0.12)
  kit.cut(m, '#39435a', [[-0.52, 0], [-0.44, 0.5], [-0.32, 0.62], [-0.22, 0.88], [-0.13, 0.76], [-0.04, 1.02], [0.05, 0.8], [0.12, 0.9], [0.22, 0.5], [0.3, 0]], 0.3, 0, 0, -0.06)
  kit.cut(m, '#4d5974', [[-0.42, 0], [-0.32, 0.42], [-0.2, 0.58], [-0.08, 0.68], [0.02, 0.54], [0.1, 0.58], [0.16, 0.25], [0.18, 0]], 0.14, -0.02, 0, 0.13)
  for (const [x, y, s] of [[-0.22, 0.88, 0.1], [-0.04, 1.02, 0.12], [0.12, 0.9, 0.09]]) kit.cut(m, '#ffffff', [[x - s * 0.62, y - s * 1.35], [x, y + 0.03], [x + s * 0.62, y - s * 1.35], [x + s * 0.2, y - s * 0.95], [x - s * 0.15, y - s * 1.6]], 0.33, 0, 0, -0.06)
  kit.cut(m, '#8cc75c', [[0.16, 0], [0.2, 0.52], [0.38, 0.6], [0.53, 0.46], [0.56, 0]], 0.26, 0, 0, 0.02)
  kit.tube(m, '#fff1cf', Array.from({ length: 7 }, (_, i): [number, number, number] => [i % 2 ? 0.24 : 0.49, 0.06 + i * 0.075, 0.17]), 0.028)
  for (const x of [-0.36, -0.1]) { kit.box(m, '#eef1f3', 0.24, 0.11, 0.1, x, 0.07, 0.32); kit.box(m, '#1f3468', 0.07, 0.112, 0.103, x < -0.2 ? x - 0.087 : x + 0.087, 0.07, 0.32); kit.box(m, kit.window, 0.18, 0.04, 0.105, x, 0.11, 0.32); kit.box(m, '#d9dde2', 0.24, 0.02, 0.09, x, 0.18, 0.32) }
}
export default andalsnes
