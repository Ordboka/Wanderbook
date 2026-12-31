import type { Landmark } from '@/engine/world'

// Three small cabins in the three colours they may have, on their rock, with a light at the end.
const islands: Landmark = (kit, g) => {
  g = kit.group(g)
  g.rotation.y = 0.47 // towards the visitor: Oslo opens from the south-south-east
  g.scale.setScalar(1.15)
  kit.area(g, '#d5c8a6', [[-0.86, 0.05], [-0.5, -0.42], [0.25, -0.46], [0.82, -0.2], [0.88, 0.22], [0.3, 0.46], [-0.5, 0.42]], { h: 0.09 })
  kit.area(g, '#8fb56c', [[-0.72, 0.02], [-0.42, -0.32], [0.22, -0.36], [0.48, -0.1], [0.44, 0.2], [0.1, 0.3], [-0.45, 0.28]], { h: 0.16 })
  const cabin = (c: string, x: number, z: number, turn: number) => {
    const h = kit.group(g, x, 0.16, z)
    h.rotation.y = turn
    kit.cut(h, c, [[-0.17, 0], [0.17, 0], [0.17, 0.2], [0, 0.34], [-0.17, 0.2]], 0.34)
    for (const s of [-1, 1]) { kit.box(h, '#4d4648', 0.25, 0.035, 0.4, s * 0.095, 0.265, 0).rotation.z = -s * 0.69; kit.box(h, '#fff8ec', 0.1, 0.11, 0.02, s * 0.08, 0.07, 0.17); kit.box(h, kit.window, 0.07, 0.08, 0.03, s * 0.08, 0.085, 0.17) }
  }
  cabin('#c43b2f', -0.46, 0.04, 0.25); cabin('#e9b23b', -0.05, 0.1, -0.05); cabin('#3f7f56', 0.32, 0, -0.3)
  for (const [x, z, h] of [[-0.3, -0.24, 0.5], [0.12, -0.25, 0.6]]) kit.spruce(g, x, z, h, 0.14)
  // The light.
  kit.disk(g, '#ffffff', 0.09, 0.42, 0.68, 0.08, 0.04, 0.075, 14); kit.disk(g, '#c5392c', 0.093, 0.09, 0.68, 0.24, 0.04, 0.09, 14)
  kit.disk(g, kit.glow('#ffe08a', '#fff3d6'), 0.06, 0.1, 0.68, 0.5, 0.04); kit.cone(g, '#c5392c', 0.1, 0.11, 0.68, 0.6, 0.04)
  kit.halo(g, '#ffd98a', 0.9, 0.68, 0.55, 0.04, { strength: 0.5 })
}
export default islands
