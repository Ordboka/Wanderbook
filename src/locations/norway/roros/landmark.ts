import type { Landmark } from '@/engine/world'

const roros: Landmark = (kit, parent) => {
  const snow = '#f7fafc', white = '#fffdf6', slate = '#343943'
  parent.scale.setScalar(0.9)
  // A drift deep enough to stand clear of the bumpy ground around it.
  kit.disk(parent, '#dfe9f1', 0.52, 0.36, 0, -0.2, 0, 0.48)
  const g = kit.group(parent, 0, 0.15, 0)
  // The church: eight-sided nave behind, tall white tower in front.
  const nave = kit.disk(g, white, 0.25, 0.3, 0, 0, -0.2, 0.25, 8), roof = kit.disk(g, slate, 0.29, 0.16, 0, 0.3, -0.2, 0.07, 8)
  nave.rotation.y = roof.rotation.y = Math.PI / 8
  kit.box(g, white, 0.23, 0.68, 0.23, 0, 0, 0)
  kit.box(g, slate, 0.27, 0.035, 0.27, 0, 0.67, 0)
  kit.lathe(g, slate, [[0.17, 0], [0.13, 0.08], [0.07, 0.13], [0.07, 0.22], [0.09, 0.23], [0.05, 0.31], [0.012, 0.36], [0.008, 0.48], [0, 0.48]], 0, 0.7, 0, 8)
  kit.ball(g, '#e2b04a', 0.024, 0, 1.18, 0)
  kit.box(g, kit.window, 0.08, 0.13, 0.24, 0, 0.45, 0)
  kit.box(g, '#5c3a2c', 0.09, 0.15, 0.24, 0, 0, 0.005)
  // Three timber houses. Shallow, so that you see the walls and not only the snow on top.
  for (const [x, z, c, t] of [[-0.29, 0.13, '#a53a2a', 0.15], [0.29, 0.13, '#4a3024', -0.15], [0.02, 0.32, '#c9862f', 0]] as const) {
    const h = kit.group(g, x, 0, z), a = 0.115
    h.rotation.y = t
    kit.cut(h, c, [[-a, 0], [a, 0], [a, 0.15], [0, 0.25], [-a, 0.15]], 0.17)
    for (const s of [-1, 1]) {
      kit.box(h, snow, 0.17, 0.03, 0.2, s * 0.063, 0.198, 0).rotation.z = -s * 0.715
      kit.box(h, white, 0.056, 0.076, 0.18, s * 0.054, 0.045, 0); kit.box(h, kit.window, 0.036, 0.056, 0.19, s * 0.054, 0.055, 0)
    }
  }
}
export default roros
