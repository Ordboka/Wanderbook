import type { Landmark } from '@/engine/world'

// The North Cape: a dark cliff that drops straight into the sea, and the globe on top of it.
const landmark: Landmark = (kit, g) => {
  const rock = '#6d6864', pale = '#7d7770'
  kit.disk(g, '#dff0f4', 0.56, 0.025, 0, 0, 0, 0.56, 30)
  kit.area(g, rock, [[-0.5, 0.36], [-0.42, -0.3], [0.05, -0.42], [0.46, -0.24], [0.5, 0.1], [0.3, 0.3], [0, 0.4]], { h: 0.62, soft: false })
  // Clefts in the front, as if somebody had stood the rock on end.
  for (const [x, z, h] of [[-0.42, 0.36, 0.5], [-0.24, 0.41, 0.58], [-0.06, 0.42, 0.52], [0.12, 0.39, 0.6], [0.29, 0.32, 0.5], [0.43, 0.2, 0.56], [0.51, 0.04, 0.46]]) kit.disk(g, x * 9 % 2 > 0.5 ? pale : '#5d5956', 0.12, h, x, 0, z, 0.075, 5).rotation.y = x * 7
  kit.area(g, '#97a05e', [[-0.51, 0.37], [-0.43, -0.31], [0.05, -0.43], [0.47, -0.25], [0.51, 0.1], [0.31, 0.31], [0, 0.41]], { y: 0.61, h: 0.035, soft: false })
  const iron = '#36404b', y = 1.02
  kit.disk(g, '#b9b2a6', 0.17, 0.05, 0.02, 0.64, 0.06); kit.disk(g, '#a59d90', 0.1, 0.05, 0.02, 0.69, 0.06); kit.rod(g, iron, [0.02, 0.72, 0.06], [0.02, 0.8, 0.06], 0.025)
  for (let i = 0; i < 4; i++) kit.ring(g, iron, 0.23, 0.016, 0.02, y, 0.06).rotation.y = (i / 4) * Math.PI
  for (const [u, r] of [[0, 0.23], [0.12, 0.196], [-0.12, 0.196]]) kit.ring(g, iron, r, 0.013, 0.02, y + u, 0.06).rotation.x = Math.PI / 2
}
export default landmark
