import type { Landmark } from '@/engine/world'

/** A timber hotel in the dragon style, up to its knees in snow, with somebody's skis outside. */
const holmenkollen: Landmark = (kit, g) => {
  const wood = '#7a4229', dark = '#4a281d', snow = '#f7fbfd', trim = '#e0a94e'
  g.scale.setScalar(1.12)
  g.rotation.y = -0.45 // the real hotel looks south-south-west
  // The ground slopes, so it stands on a small snowy knoll of its own.
  kit.lathe(g, '#7aa862', [[0, -0.75], [0.98, -0.75], [0.72, -0.3], [0.45, -0.05], [0, -0.05]], 0, 0, 0, 16)
  kit.lathe(g, snow, [[0.74, -0.24], [0.66, -0.04], [0.56, 0.05], [0, 0.07]], 0, 0, 0, 16)
  const gable = (x: number, z: number, w: number, h: number, d: number, turn = 0, up = w * 0.75) => {
    const b = kit.group(g, x, 0.05, z), a = w / 2, slope = Math.atan2(up, a), len = Math.hypot(a, up) + 0.09
    b.rotation.y = turn
    kit.cut(b, wood, [[-a, 0], [a, 0], [a, h], [0, h + up], [-a, h]], d)
    for (const s of [-1, 1]) {
      const under = kit.box(b, dark, len, 0.03, d + 0.13, (s * a) / 2 + s * 0.03, h + up / 2 - 0.035, 0); under.rotation.z = -s * slope
      const top = kit.box(b, snow, len - 0.02, 0.055, d + 0.1, (s * a) / 2 + s * 0.03, h + up / 2 - 0.005, 0); top.rotation.z = -s * slope
      // The dragons.
      kit.tube(b, trim, [[0, h + up, s * (d / 2 + 0.03)], [0, h + up + 0.09, s * (d / 2 + 0.07)], [0, h + up + 0.17, s * (d / 2 + 0.06)], [0, h + up + 0.19, s * (d / 2 + 0.15)]], 0.022)
    }
    return b
  }
  const main = gable(0, -0.1, 0.42, 0.42, 0.95, Math.PI / 2), front = gable(-0.12, 0.12, 0.36, 0.5, 0.42)
  for (const x of [-0.08, 0.08]) for (const y of [0.1, 0.32]) kit.box(front, kit.window, 0.08, 0.11, 0.02, x, y, 0.215)
  for (const z of [0.12, 0.34]) for (const y of [0.09, 0.27]) kit.box(main, kit.window, 0.02, 0.1, 0.08, -0.215, y, z)
  kit.box(front, trim, 0.4, 0.025, 0.05, 0, 0.26, 0.22)
  // A little tower with a cap of snow.
  kit.box(g, wood, 0.2, 0.86, 0.2, 0.33, 0.05, -0.08); kit.box(g, dark, 0.27, 0.03, 0.27, 0.33, 0.9, -0.08); kit.cone(g, snow, 0.2, 0.36, 0.33, 0.92, -0.08, 4).rotation.y = Math.PI / 4
  kit.box(g, kit.window, 0.09, 0.11, 0.22, 0.33, 0.72, -0.08); kit.ball(g, trim, 0.03, 0.33, 1.3, -0.08)
  // Skis, planted in the snow.
  for (const [x, c, lean] of [[0.26, '#e0342f', 0.1], [0.36, '#e0342f', -0.08], [0.5, '#2f78b7', 0.07]] as const) { const s = kit.box(g, c, 0.05, 0.56, 0.02, x, 0.05, 0.36); s.rotation.z = lean; kit.ball(g, c, 0.026, x - Math.sin(lean) * 0.56, 0.05 + 0.56, 0.37, 0.035) }
}
export default holmenkollen
