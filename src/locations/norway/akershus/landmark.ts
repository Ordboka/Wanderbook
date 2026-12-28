import type { Landmark } from '@/engine/world'

/** Eidsvoll House with the flags of 17 May in front, among fields, and an airliner on its way in. */
const landmark: Landmark = (kit, g) => {
  kit.disk(g, '#8fbf5e', 0.68, 0.06, 0, 0, 0, 0.66, 24); kit.area(g, '#ddd066', [[-0.6, 0.1], [-0.3, 0.02], [-0.28, 0.42], [-0.45, 0.45]], { y: 0.055, h: 0.012, soft: false }); kit.area(g, '#b3906a', [[0.34, 0.08], [0.62, 0.02], [0.5, 0.42], [0.32, 0.5]], { y: 0.055, h: 0.012, soft: false })
  const h = kit.group(g, 0, 0.06, -0.12)
  kit.box(h, '#efe3c2', 0.82, 0.36, 0.4); kit.box(h, '#fffaf0', 0.88, 0.03, 0.46, 0, 0.35, 0)
  const roof = kit.disk(h, '#4b4f5c', 0.7071, 0.16, 0, 0.38, 0, 0.36, 4); roof.rotation.y = Math.PI / 4; const r = kit.group(h, 0, 0, 0); r.add(roof); r.scale.set(0.9, 1, 0.48)
  kit.box(h, '#fffaf0', 0.2, 0.1, 0.15, 0, 0.53, 0); kit.box(h, kit.window, 0.16, 0.05, 0.16, 0, 0.555, 0); kit.box(h, '#4b4f5c', 0.24, 0.025, 0.19, 0, 0.63, 0)
  for (const y of [0.07, 0.22]) for (const i of [-3, -2, -1, 1, 2, 3]) { kit.box(h, '#fffaf0', 0.08, 0.11, 0.02, i * 0.115, y - 0.01, 0.2); kit.box(h, kit.window, 0.055, 0.085, 0.03, i * 0.115, y, 0.2) }
  kit.box(h, '#5b4030', 0.08, 0.16, 0.02, 0, 0, 0.205); kit.box(h, '#fffaf0', 0.2, 0.03, 0.09, 0, 0.19, 0.24); for (const s of [-1, 1]) kit.disk(h, '#fffaf0', 0.014, 0.19, s * 0.08, 0, 0.27, 0.014, 8)
  kit.flag(g, 0.4, 0.06, 0.34, { h: 0.62 }).scale.setScalar(0.62); for (const s of [-1, 1]) kit.tree(g, s * 0.54, -0.2, 0.55, 0.05, '#8fc46a')
  const p = kit.group(g, 0.18, 0.98, 0.02); p.rotation.set(0.15, 0.5, -0.18); kit.ball(p, '#fbfbf8', 0.26, 0, 0, 0, 0.04, 0.04); for (const s of [-1, 1]) { kit.box(p, '#dfe4e8', 0.08, 0.01, 0.28, -0.02, 0, s * 0.14).rotation.y = s * 0.45; kit.box(p, '#dfe4e8', 0.04, 0.01, 0.1, -0.22, 0.01, s * 0.05).rotation.y = s * 0.45 } kit.cut(p, '#c8202f', [[-0.27, 0], [-0.17, 0], [-0.24, 0.12], [-0.29, 0.12]], 0.01, 0, 0.02, 0)
}
export default landmark
