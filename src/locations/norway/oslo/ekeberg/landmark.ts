import * as T from 'three'
import type { Kit } from '@/engine/kit'
import type { Landmark } from '@/engine/world'

export const silver = () => new T.MeshStandardMaterial({ color: '#c3d0da', roughness: 0.12, metalness: 0.55, emissive: '#7d93a6', emissiveIntensity: 0.3 })

/** Louise Bourgeois’ couple: one long spiral, two heads, four feet. Hangs from its top at y = 0, about 1.25 long. */
export function couple(kit: Kit, g: T.Object3D, skin: T.Material) {
  kit.tube(g, skin, Array.from({ length: 23 }, (_, i): [number, number, number] => { const a = i * 1.15, r = 0.17 + 0.05 * Math.sin((i / 22) * Math.PI); return [Math.cos(a) * r, -0.32 - i * 0.026, Math.sin(a) * r] }), 0.062)
  kit.ball(g, skin, 0.16, 0, -0.6, 0, 0.32)
  for (const s of [-1, 1]) {
    kit.ball(g, skin, 0.115, s * 0.1, -0.17, 0, 0.14)
    kit.tube(g, skin, [[s * 0.09, -0.85, 0.02], [s * 0.13, -1.02, 0.04 * s], [s * 0.08, -1.18, 0], [s * 0.1, -1.27, 0.08]], 0.055)
    kit.tube(g, skin, [[s * 0.03, -0.85, -0.05], [-s * 0.02, -1, s * 0.12], [s * 0.05, -1.13, s * 0.1], [s * 0.05, -1.2, s * 0.17]], 0.048)
  }
}

/** A tall pine with a bare trunk, as on the edge of the ridge. */
export function pine(kit: Kit, p: T.Object3D, x: number, z: number, h: number, y = 0) {
  const g = kit.group(p, x, y, z)
  g.scale.setScalar(h)
  kit.disk(g, '#a8653f', 0.045, 0.85, 0, 0, 0, 0.025, 7)
  for (const [u, v, w, r] of [[0, 0.93, 0, 0.17], [0.14, 0.78, 0.04, 0.14], [-0.14, 0.72, -0.03, 0.13], [0.02, 0.76, -0.13, 0.13]]) kit.ball(g, '#3f7a52', r, u, v, w, r * 0.6)
  return g
}

const landmark: Landmark = (kit, g) => {
  pine(kit, g, -0.42, -0.05, 1.35)
  pine(kit, g, 0.42, -0.05, 1.25)
  kit.spruce(g, -0.18, -0.35, 0.7)
  kit.rod(g, '#5a6470', [-0.42, 1.06, -0.05], [0.42, 1.06, -0.05], 0.012)
  const pair = kit.group(g, 0, 1.06, 0.02)
  pair.scale.setScalar(0.72)
  couple(kit, pair, silver())
}
export default landmark
