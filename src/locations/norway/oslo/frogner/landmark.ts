import type { Landmark } from '@/engine/world'

const frogner: Landmark = (kit, g) => {
  g.scale.setScalar(1.15)
  kit.disk(g, '#8abb68', 0.95, 0.06)
  for (let i = 0; i < 3; i++) kit.disk(g, '#d6d0c4', 0.5 - i * 0.12, 0.07, 0, 0.05 + i * 0.07, 0)
  const stone = '#e6e0d4'
  // The axis: stairs and path come up from the bridge in the south-east.
  const axis = kit.group(g); axis.rotation.y = (56.5 * Math.PI) / 180
  kit.box(axis, '#e8dcc0', 0.26, 0.07, 1.86, 0, 0, 0)
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) kit.box(axis, stone, 0.24, 0.12 + i * 0.07, 0.07, 0, 0, s * (0.53 - i * 0.12))
  kit.box(axis, '#3d8aa6', 0.95, 0.068, 0.12, 0, 0, 0.72)
  for (const s of [-1, 1]) for (const z of [0.66, 0.78]) kit.ball(axis, '#6b7f6a', 0.03, s * 0.12, 0.12, z, 0.06)
  kit.disk(g, stone, 0.12, 1, 0, 0.26, 0, 0.08, 12)
  for (let i = 0; i < 26; i++) { const a = i * 2.4; kit.ball(g, stone, 0.055, Math.cos(a) * 0.1, 0.32 + i * 0.035, Math.sin(a) * 0.1, 0.075) }
  for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.3; if (Math.abs(Math.cos(a - 0.586)) > 0.93) continue; kit.tree(g, Math.cos(a) * 0.75, Math.sin(a) * 0.75, 0.42, 0.05) }
}
export default frogner
