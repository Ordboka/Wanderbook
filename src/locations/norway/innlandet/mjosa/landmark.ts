import type { Landmark } from '@/engine/world'

/** A bowl of fire beside a ski jump, on a knoll of snow. */
const lillehammer: Landmark = (kit, g) => {
  const snow = '#f6fafc', blue = '#2b5f9e', steel = '#c3cfd8'
  kit.lathe(g, snow, [[0.43, -0.12], [0.42, 0.02], [0.3, 0.07], [0, 0.09]], 0, 0, 0, 20)
  // The jump, seen from the south: it stands in the east and points west, down at the town.
  const j = kit.group(g); j.rotation.y = Math.PI
  const curve: [number, number][] = [[-0.36, 0.98], [-0.26, 0.76], [-0.15, 0.58], [-0.04, 0.49], [0.04, 0.47]]
  curve.slice(1).forEach(([x, y], i) => { const [a, b] = curve[i], m = kit.box(j, snow, Math.hypot(x - a, y - b) + 0.03, 0.035, 0.17, (x + a) / 2, (y + b) / 2, 0.12); m.rotation.z = Math.atan2(y - b, x - a); for (const s of [-1, 1]) { const r = kit.box(j, blue, Math.hypot(x - a, y - b) + 0.03, 0.075, 0.025, (x + a) / 2, (y + b) / 2, 0.12 + s * 0.095); r.rotation.z = m.rotation.z } })
  kit.box(j, blue, 0.13, 0.13, 0.22, -0.38, 0.95, 0.12); kit.box(j, snow, 0.17, 0.035, 0.26, -0.38, 1.08, 0.12)
  for (const [x, y] of [[-0.34, 0.95], [-0.18, 0.6]]) kit.rod(j, steel, [x, 0, 0.12], [x, y, 0.12], 0.028)
  kit.cut(j, snow, [[-0.06, 0], [-0.06, 0.4], [0.06, 0.38], [0.18, 0.2], [0.34, 0.08], [0.42, 0]], 0.26, 0, 0, 0.12)
  // The flame.
  kit.lathe(g, steel, [[0, 0], [0.09, 0], [0.045, 0.12], [0.045, 0.26], [0.16, 0.36], [0.19, 0.43], [0, 0.41]], -0.16, 0.05, 0.2, 16)
  kit.lathe(g, kit.lit('#ff7a1c'), [[0, 0], [0.12, 0.02], [0.145, 0.1], [0.075, 0.25], [0, 0.4]], -0.16, 0.45, 0.2, 10); kit.lathe(g, kit.lit('#ffd23c'), [[0, 0], [0.08, 0.02], [0.095, 0.07], [0.045, 0.17], [0, 0.27]], -0.17, 0.45, 0.27, 10)
  kit.halo(g, '#ff9a3c', 1.1, -0.16, 0.6, 0.2, { strength: 0.6 })
}
export default lillehammer
