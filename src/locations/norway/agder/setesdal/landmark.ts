import type { Landmark } from '@/engine/world'
import { TAU } from '@/engine/ease'
import { loft, silver } from './models'

/** A storehouse with grass on its roof, and a silver brooch as big as the door. */
const setesdal: Landmark = (kit, g) => {
  g.rotation.y = 0.2
  kit.disk(g, '#8cbd68', 0.6, 0.05, 0, -0.01, 0)
  const l = kit.group(g, -0.12, 0.03, -0.1); l.scale.setScalar(0.62); loft(kit, l)
  kit.spruce(g, 0.4, -0.22, 0.72, 0.03); kit.spruce(g, -0.5, 0.12, 0.42, 0.03)
  const b = kit.group(g, 0.27, 0.3, 0.3); b.rotation.y = -0.1
  kit.disk(b, silver, 0.14, 0.03, 0, 0, 0).rotation.x = Math.PI / 2; kit.ball(b, '#ffd98a', 0.055, 0, 0, 0.03, 0.055, 0.04)
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; kit.ball(b, i % 2 ? silver : '#b9c6d2', 0.047, Math.cos(a) * 0.17, Math.sin(a) * 0.17, 0.015, 0.047, 0.03) }
  for (let i = -2; i <= 2; i++) kit.ball(b, silver, 0.032, i * 0.075, -0.25 + 0.02 * Math.abs(i), 0.01, 0.042, 0.012)
}
export default setesdal
