import type { Landmark } from '@/engine/world'

// A coffee cup with the blue straw pattern, wearing Ibsen's hat and whiskers: the two things Skien and Porsgrunn have sent out into the world.
const skien: Landmark = (kit, g) => {
  const white = '#fbfcff', blue = '#2f57b0', dark = '#3b4258'
  kit.disk(g, white, 0.46, 0.045, 0, 0, 0, 0.54, 32); kit.ring(g, blue, 0.5, 0.013, 0, 0.05, 0).rotation.x = Math.PI / 2; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; kit.ball(g, blue, 0.032, Math.cos(a) * 0.42, 0.048, Math.sin(a) * 0.42, 0.012) }
  kit.lathe(g, white, [[0, 0.045], [0.2, 0.045], [0.21, 0.09], [0.31, 0.2], [0.36, 0.42], [0.37, 0.56], [0.345, 0.56], [0, 0.5]], 0, 0, 0, 32); kit.ring(g, blue, 0.362, 0.014, 0, 0.545, 0).rotation.x = Math.PI / 2; const h = kit.ring(g, white, 0.125, 0.034, 0.42, 0.33, 0); h.scale.y = 1.1
  // A face, from the right side: spectacles, whiskers and a stern mouth in blue.
  for (const s of [-1, 1]) { kit.ring(g, blue, 0.062, 0.011, s * 0.09, 0.41, 0.35); kit.ball(g, dark, 0.02, s * 0.09, 0.41, 0.352); kit.ball(g, '#eef1f6', 0.085, s * 0.25, 0.32, 0.27, 0.16, 0.07); kit.tube(g, blue, [[s * 0.2, 0.42, 0.31], [s * 0.27, 0.33, 0.33], [s * 0.24, 0.2, 0.29]], 0.01) } kit.rod(g, blue, [-0.03, 0.42, 0.36], [0.03, 0.42, 0.36], 0.01); kit.tube(g, blue, [[-0.06, 0.245, 0.33], [0, 0.262, 0.342], [0.06, 0.245, 0.33]], 0.013)
  const hat = kit.group(g, 0, 0.56, 0); hat.rotation.z = -0.1; kit.disk(hat, dark, 0.42, 0.03, 0, 0, 0, 0.42, 32); kit.disk(hat, dark, 0.26, 0.42, 0, 0.02, 0, 0.29, 28); kit.disk(hat, '#c8443c', 0.267, 0.07, 0, 0.03, 0, 0.27, 28)
}
export default skien
