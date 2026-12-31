import type { Landmark } from '@/engine/world'

// A green hill with a gondola going up, and somebody coming down the quick way.
const landmark: Landmark = (kit, g) => {
  g.scale.setScalar(1.15)
  kit.hill(g, -0.02, -0.12, 0.52, 0.72, { colors: ['#7fb85c', '#6da552', '#6a9d55', '#8d9290', '#f5f9fb'], peak: 1.6, rough: 0.22, seed: 4 })
  kit.disk(g, '#3f9fc4', 0.3, 0.035, -0.2, 0, 0.34, 0.29, 18)
  for (const [x, z, c] of [[0.14, 0.4, '#f4efe2'], [0.34, 0.34, '#c8553d'], [0.3, 0.5, '#e6c36a']] as const) kit.house(g, c, x, z, { w: 0.13, d: 0.15, h: 0.11, chimney: false, door: false })
  kit.rod(g, '#4b525e', [0.42, 0, 0.3], [0.42, 0.32, 0.3], 0.018); kit.rod(g, '#4b525e', [0.02, 0.68, -0.12], [0.02, 0.86, -0.12], 0.018); kit.rod(g, '#4b525e', [0.42, 0.32, 0.3], [0.02, 0.86, -0.12], 0.009)
  const c = kit.group(g, 0.22, 0.59, 0.09); kit.rod(c, '#4b525e', [0, 0, 0], [0, -0.06, 0], 0.01); kit.box(c, '#d8372f', 0.15, 0.06, 0.12, 0, -0.18, 0); kit.box(c, '#2f3b4c', 0.14, 0.05, 0.11, 0, -0.12, 0); kit.box(c, '#d8372f', 0.15, 0.02, 0.12, 0, -0.075, 0)
  const p = kit.group(g, -0.34, 0.78, 0.16); p.rotation.set(0.1, 0.3, -0.12)
  for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.42, s = kit.box(p, ['#ff5a4e', '#ffc93c', '#37a7dd'][i % 3], 0.115, 0.035, 0.22, Math.sin(a) * 0.27, Math.cos(a) * 0.16, 0); s.rotation.z = -a * 0.7 }
  for (const s of [-1, 1]) kit.rod(p, '#f4f1ea', [s * 0.2, 0.09, 0], [s * 0.02, -0.16, 0], 0.006)
  kit.box(p, '#ffffff', 0.06, 0.09, 0.05, 0, -0.26, 0); kit.ball(p, '#f0c09a', 0.032, 0, -0.14, 0); kit.box(p, '#33405a', 0.055, 0.07, 0.045, 0, -0.33, 0)
}
export default landmark
