import type { Landmark } from '@/engine/world'
import { birch, humpback, peak } from './parts'

// The Lyngen Alps straight up from the fjord, golden birches at their feet, and a humpback on its way out of the water.
const landmark: Landmark = (kit, g) => {
  kit.disk(g, '#c99a42', 0.64, 0.12, 0, -0.05, 0, 0.6, 11)
  kit.area(g, '#2f86ad', [[-0.1, 0.24], [0.1, 0.12], [0.35, 0.02], [0.6, 0.06], [0.54, 0.32], [0.34, 0.52], [0.06, 0.58], [-0.14, 0.5]], { h: 0.02, y: 0.065 })
  kit.disk(g, '#c99a42', 0.44, 0.07, -0.04, 0, -0.2, 0.36, 9)
  const tones = ['#6d7580', '#7d8691', '#f7fafc']
  peak(kit, g, -0.06, -0.28, 0.3, 1.06, 2, { n: 6, tones, lean: [0.03, 0] }); peak(kit, g, -0.33, -0.18, 0.22, 0.72, 5, { n: 6, tones, lean: [-0.04, 0] }); peak(kit, g, 0.23, -0.2, 0.23, 0.82, 8, { n: 6, tones, lean: [0.05, 0] })
  for (const [x, z] of [[-0.42, 0.02], [-0.28, 0.08], [-0.13, 0.03], [0.02, 0.06], [-0.35, 0.13]]) birch(kit, g, x, z, 0.24, 0.05)
  const whale = humpback(kit, g); whale.g.scale.setScalar(0.8); whale.g.position.set(0.28, 0.26, 0.3); whale.g.rotation.set(0.5, 0.35, 1.05, 'YXZ'); whale.jaw(0.12); whale.wave(0.5)
  for (let i = 0; i < 9; i++) kit.ball(g, '#ffffff', 0.045, 0.16 + 0.1 * Math.cos(i * 0.7), 0.06, 0.32 + 0.09 * Math.sin(i * 0.7), 0.035)
}
export default landmark
