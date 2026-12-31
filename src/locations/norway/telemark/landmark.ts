import * as T from 'three'
import type { Landmark } from '@/engine/world'

// A white mountain, a track in long soft bends, and at the end of it somebody on one knee: the telemark turn.
const telemark: Landmark = (kit, g) => {
  kit.disk(g, '#7fa04e', 0.55, 0.05, 0, 0, 0, 0.52); kit.ball(g, '#b5673f', 0.3, -0.33, 0.02, -0.16, 0.16, 0.24)
  // One smooth face towards us. x and z on it follow from how far down we are.
  const TOP = 0.98, tall = (d: number) => TOP * Math.max(0, 1 - d / 0.52) ** 1.35
  const pts = Array.from({ length: 10 }, (_, i) => { const d = 0.52 * (1 - i / 9); return new T.Vector2(Math.max(0.001, d), 0.04 + tall(d)) })
  const cone = kit.mesh(g, new T.LatheGeometry(pts, 9), '#f7fbfd', 0.04, 0, -0.1); cone.rotation.y = 0.2; kit.mesh(g, new T.LatheGeometry(pts.slice(0, 5).map((p) => new T.Vector2(p.x + 0.012, p.y - 0.012)), 9), '#8d949f', 0.04, 0, -0.1).rotation.y = 0.55
  const line = Array.from({ length: 26 }, (_, i): [number, number, number] => { const k = i / 25, d = 0.03 + 0.5 * k, x = 0.15 * Math.sin(k * 13) * (0.35 + k), z = Math.sqrt(Math.max(0, d * d - x * x)); return [0.04 + x, 0.062 + tall(Math.max(0, d - 0.004)), -0.1 + z] })
  kit.tube(g, '#5f9fd0', line, 0.021)
  const s = kit.group(g, 0.12, 0.075, 0.47); s.rotation.y = 0.75; s.scale.setScalar(1.12)
  for (const [x, z] of [[-0.035, 0.05], [0.035, -0.05]]) { kit.box(s, '#c8372d', 0.035, 0.014, 0.4, x, 0, z); kit.cone(s, '#c8372d', 0.018, 0.05, x, 0.005, z + 0.2, 4).rotation.x = 0.9 }
  // Front knee bent, back heel up.
  kit.rod(s, '#24304a', [-0.035, 0.02, 0.09], [-0.035, 0.13, 0.12], 0.026); kit.rod(s, '#24304a', [-0.035, 0.13, 0.12], [0, 0.17, 0], 0.028); kit.rod(s, '#24304a', [0.035, 0.04, -0.12], [0.035, 0.07, -0.02], 0.026); kit.rod(s, '#24304a', [0.035, 0.07, -0.02], [0, 0.17, 0], 0.028)
  kit.lathe(s, '#e2453a', [[0, 0], [0.06, 0], [0.066, 0.1], [0.045, 0.17], [0, 0.18]], 0, 0.15, 0, 12); kit.ball(s, '#f0c09a', 0.058, 0, 0.385, 0.01); kit.disk(s, '#24304a', 0.06, 0.05, 0, 0.41, 0, 0.035, 12)
  for (const q of [-1, 1]) { kit.rod(s, '#e2453a', [q * 0.055, 0.3, 0], [q * 0.14, 0.22, 0.05], 0.021); kit.ball(s, '#f0c09a', 0.023, q * 0.145, 0.215, 0.055) } kit.rod(s, '#8a5a36', [-0.2, 0.05, -0.22], [0.17, 0.25, 0.1], 0.012)
}
export default telemark
