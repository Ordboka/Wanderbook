import type { Landmark } from '@/engine/world'

// The Palm House: a white iron skeleton, green inside, and a dome with a little lantern on top.
const toyen: Landmark = (kit, g) => {
  const white = '#fbf8ee', glass = kit.glow('#ffdf94', '#a5ddd4', 1.7)
  glass.transparent = true; glass.opacity = 0.45; glass.depthWrite = false
  g.scale.setScalar(1.15)
  g.rotation.y = 0.21 // the front looks a little east of south, as the real one does
  kit.box(g, '#cfc6b3', 1.34, 0.07, 0.72)
  // A strip of flowers in front, so that it reads as a garden from far away.
  for (let i = 0; i < 12; i++) if (i < 5 || i > 6) { kit.ball(g, '#4a8a4e', 0.07, -0.6 + i * 0.109, 0.08, 0.33, 0.06); kit.ball(g, ['#f2577d', '#ffc93c', '#8f5fd0', '#ff8a3d'][i % 4], 0.05, -0.6 + i * 0.109, 0.14, 0.34) }
  kit.halo(g, '#ffce73', 1.9, 0, 0.45, 0.3, { strength: 0.55 })
  for (const s of [-1, 1]) {
    const x = s * 0.42
    kit.box(g, glass, 0.4, 0.3, 0.42, x, 0.07, 0)
    kit.cut(g, glass, [[-0.22, 0], [0.22, 0], [0, 0.16]], 0.4, x, 0.37, 0).rotation.y = Math.PI / 2
    for (const u of [-0.2, 0, 0.2]) for (const z of [-0.21, 0.21]) { kit.box(g, white, 0.03, 0.3, 0.03, x + u, 0.07, z); kit.rod(g, white, [x + u, 0.37, z], [x + u, 0.53, 0], 0.014) }
    for (const z of [-0.21, 0.21]) kit.box(g, white, 0.44, 0.035, 0.035, x, 0.36, z)
    kit.box(g, white, 0.44, 0.035, 0.035, x, 0.52, 0)
    kit.ball(g, '#4f9a4a', 0.12, x - 0.06, 0.2, 0.02); kit.ball(g, '#7fbf5a', 0.1, x + 0.09, 0.24, 0.05); kit.ball(g, '#f07a9a', 0.045, x + 0.02, 0.28, 0.13)
  }
  kit.box(g, glass, 0.5, 0.52, 0.5, 0, 0.07, 0)
  for (const x of [-0.25, 0, 0.25]) for (const z of [-0.25, 0.25]) kit.box(g, white, 0.035, 0.52, 0.035, x, 0.07, z)
  for (const z of [-0.25, 0.25]) kit.box(g, white, 0.56, 0.045, 0.045, 0, 0.58, z)
  for (const x of [-0.25, 0.25]) kit.box(g, white, 0.045, 0.045, 0.56, x, 0.58, 0)
  const dome: [number, number][] = [[0.33, 0], [0.32, 0.12], [0.25, 0.27], [0.13, 0.37], [0.07, 0.4]]
  kit.lathe(g, glass, dome, 0, 0.62, 0, 8)
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; kit.tube(g, white, dome.map(([r, y]): [number, number, number] => [Math.sin(a) * r, 0.62 + y, Math.cos(a) * r]), 0.015) }
  kit.disk(g, white, 0.08, 0.1, 0, 1.02, 0); kit.cone(g, white, 0.1, 0.1, 0, 1.12, 0); kit.ball(g, '#e2b04a', 0.03, 0, 1.24, 0)
  kit.rod(g, '#8a6a4a', [0, 0.05, 0], [0, 0.72, 0], 0.035)
  for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2, d = kit.group(g, 0, 0.7, 0); d.rotation.y = a; kit.ball(d, i % 2 ? '#4f9a4a' : '#6fb552', 0.12, 0.1, 0.03, 0, 0.02, 0.035).rotation.z = -0.35 }
}
export default toyen
