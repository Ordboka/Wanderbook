import * as T from 'three'
import { TAU, dice, lerp } from '@/engine/ease'
import { map } from '@/engine/geo'
import type place from './location'
import type { World3D } from '@/engine/world'

export function terrain({ kit, root, sparks, every }: World3D<keyof typeof place.secrets>) {
  // The real river: over the Bjølsen falls in the north-east, a bend around Lilleborg, west along Myraløkka, then
  // south past Hjula, under Beierbrua and over the last big fall. Around that bridge everything is drawn larger.
  const R = 17.5, H = 1.7, H2 = H + 1.1, water = kit.water('#3d8aa6', '#b7e4ea'), bridge: [number, number] = [59.93097, 10.75723]
  const at = map({ center: bridge, perKm: 44, near: 0.1, far: 0.33, shift: [-3.3, 5.3] })
  // `gorge` has the big fall in the middle and the river running towards its +z, which is south-south-west.
  const flow = -0.3, [bx0, bz0] = at(...bridge), gx = bx0 + 1.75 * Math.sin(flow), gz = bz0 + 1.75 * Math.cos(flow)
  const gorge = kit.group(root, gx, 0, gz); gorge.rotation.y = flow
  const W = (x: number, z: number): [number, number] => [gx + x * Math.cos(flow) + z * Math.sin(flow), gz - x * Math.sin(flow) + z * Math.cos(flow)]
  kit.island(root, { r: 22.5, top: '#93bf6e' })
  // Terraces like steps: an edge from west to east, and everything north of it.
  const terrace = (c: string, edge: [number, number][], y: number, h: number) => {
    const reach = (p: [number, number], q: [number, number]): number => { let k = 0; while (Math.hypot(p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k) < R && k < 60) k += 0.02; return Math.atan2(p[1] + (q[1] - p[1]) * k, p[0] + (q[0] - p[0]) * k) }
    const n = edge.length, west = reach(edge[1], edge[0]), east = reach(edge[n - 2], edge[n - 1]), a = east, b = west > east ? west - TAU : west
    kit.area(root, c, [...edge.slice(1, -1), ...Array.from({ length: 49 }, (_, i): [number, number] => { const v = lerp(a, b, i / 48); return [Math.cos(v) * R, Math.sin(v) * R] })], { y, h, soft: false })
  }
  const lowerEdge = [W(-16, -2.4), W(-7, -1.3), W(-1.05, -1), W(1.05, -1), W(6, -1.4), W(12, -2.4)]
  terrace('#9cc777', lowerEdge, 0, H)
  const [fx, fz] = at(59.94078, 10.7692), drop = -0.55, F = (x: number, z: number): [number, number] => [fx + x * Math.cos(drop) + z * Math.sin(drop), fz - x * Math.sin(drop) + z * Math.cos(drop)]
  const upperEdge: [number, number][] = [[-20, -7.8], [-10, -10.4], [-3, -11], [2.6, -13], [5.6, -13.35], F(-0.55, 0), F(0.55, 0), F(3, -0.3), F(9, -1)]
  terrace('#a9cf80', upperEdge, H, H2 - H)
  const run = (pts: [number, number][], width: number, y: number) => { kit.path(root, '#c9bd94', pts, width + 0.34, { y: y + 0.02 }); return kit.path(root, water, pts, width, { y: y + 0.045 }).curve }
  const upper = run([[4.6, -17.4], [4.8, -16.6], at(59.9422, 10.7663), at(59.9417, 10.7675), at(59.94155, 10.7690), F(0, -0.6), F(0, 0)], 0.8, H2)
  const middle = run([F(0, 0), at(59.9402, 10.7682), at(59.9391, 10.7655), at(59.9383, 10.7631), at(59.93748, 10.7634), at(59.9370, 10.7637), at(59.93664, 10.7616), at(59.9365, 10.7603), at(59.9358, 10.7584), at(59.9355, 10.7571), at(59.9343, 10.7568), at(59.9336, 10.75705), at(59.9325, 10.7578), at(59.9320, 10.7575), W(0.25, -3.8), W(0, -2), W(0, -1)], 1.7, H)
  const bed: [number, number][] = [[0, -0.9], [0.1, 1], [-0.2, 2.8], [0, 4.6], [-1, 6.6], [-2.6, 8.6]]
  const low = kit.path(gorge, water, bed, 2, { y: 0.035 }).curve
  const bank = (u: number, off: number): [number, number] => { const v = low.getPointAt(u), d = low.getTangentAt(u); return [v.x + d.z * off, v.z - d.x * off] }
  for (const v of [0.28, 0.42, 0.93]) { const q = middle.getPointAt(v), d = middle.getTangentAt(v), g = kit.group(root, q.x, H + 0.03, q.z); g.rotation.y = Math.atan2(d.x, d.z); kit.box(g, '#8f8b84', 1.72, 0.05, 0.08); for (let i = 0; i < 12; i++) kit.box(g, i % 2 ? '#ffffff' : '#dff3f6', 0.11, 0.035, 0.16 + 0.22 * dice(i, v), -0.77 + i * 0.14, 0, 0.16) }
  for (let i = 0; i < 26; i++) { const x = (i % 2 ? 1 : -1) * (0.85 + 0.4 * dice(i, 5)); kit.ball(gorge, i % 3 ? '#8f8f8c' : '#a5a39c', 0.16 + 0.1 * dice(i), x * 1.05, 0.05 + 1.35 * dice(i, 2) * dice(i, 6), -0.98 + 0.1 * dice(i, 3), 0.15) }
  const fall = kit.live(gorge, 0, 0, -0.78), streaks = Array.from({ length: 26 }, (_, i) => { const s = kit.live(fall, -0.95 + (i / 25) * 1.9, 0, 0.05 * dice(i)); kit.box(s, i % 2 ? '#ffffff' : '#c5eaf1', 0.055, 0.42, 0.05); return s })
  kit.box(fall, '#8fcbd8', 2, H + 0.03, 0.22, 0, 0, -0.09)
  // Bjølsenfossen, up where the river comes into the city.
  const fossen = kit.group(root, fx, H, fz), white = kit.live(fossen); fossen.rotation.y = drop
  kit.box(fossen, '#8fcbd8', 0.9, H2 - H + 0.03, 0.2, 0, 0, 0.06); for (let i = 0; i < 18; i++) kit.box(white, i % 2 ? '#ffffff' : '#c5eaf1', 0.06, 0.2, 0.05, -0.38 + 0.095 * (i % 9), (i > 8 ? 0.45 : 0) + 0.3 * dice(i % 9), 0.17)
  for (let i = 0; i < 10; i++) kit.ball(fossen, i % 3 ? '#8f8f8c' : '#a5a39c', 0.17 + 0.1 * dice(i), (i % 2 ? 1 : -1) * (0.55 + 0.2 * dice(i, 3)), 0.9 * dice(i, 2), 0.1, 0.16)
  let foam = 0
  every((t, dt) => { white.position.y = 0.2 - ((t * 0.9) % 0.45); streaks.forEach((s, i) => (s.position.y = H - 0.45 - ((t * 1.5 + dice(i, 4) * 1.4) % 1.4))); if ((foam += dt) > 0.12) { foam = 0; sparks.burst(gorge.localToWorld(new T.Vector3(-0.9 + 1.8 * Math.random(), 0.08, -0.6)), { n: 2, colors: ['#ffffff'], up: 0.7, speed: 0.3, life: 0.6, size: 0.07 }) } })

  const show = (o: T.Object3D, k: number, size = 1) => { o.visible = k > 0.01; o.scale.setScalar(Math.max(0.01, k * size)) }
  return { gorge, H, at, upperEdge, H2, lowerEdge, R, W, bank, water, flow, middle, upper, low, show }
}
