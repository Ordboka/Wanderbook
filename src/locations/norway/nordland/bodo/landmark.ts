import type { Landmark } from '@/engine/world'
import type { P3 } from '@/engine/kit'
import { eagle } from './parts'

const bodo: Landmark = (kit, g) => {
  // A whirlpool you can look down into, and a sea eagle lifting its dinner out of it.
  const at = (k: number, a: number, up = 0): P3 => { const r = 0.05 + 0.33 * k; return [Math.cos(a) * r, 0.05 + 0.2 * k ** 0.7 + up, Math.sin(a) * r] }
  kit.lathe(g, '#1b6f97', [[0.36, 0], [0.45, 0.05], [0.45, 0.2], [0.41, 0.26], [0.38, 0.25]], 0, 0, 0, 28)
  kit.lathe(g, '#2f9cba', [[0.02, 0.05], ...[0.15, 0.3, 0.5, 0.75, 1].map((k): [number, number] => [0.05 + 0.33 * k, 0.05 + 0.2 * k ** 0.7])].reverse() as [number, number][], 0, 0, 0, 28)
  kit.disk(g, '#0b3350', 0.1, 0.012, 0, 0.075, 0)
  for (let i = 0; i < 3; i++) kit.tube(g, i ? '#d9f6f4' : '#ffffff', Array.from({ length: 9 }, (_, j) => at(1 - j / 9, (i / 3 + (j / 9) * 0.62) * Math.PI * 2, 0.012)), 0.02)
  kit.tube(g, '#ffffff', Array.from({ length: 16 }, (_, i): P3 => { const a = (i / 16) * Math.PI * 2; return [Math.cos(a) * 0.42, 0.255 + 0.012 * Math.sin(a * 5), Math.sin(a) * 0.42] }), 0.024, true)
  const bird = eagle(kit, g, 0.62, false)
  bird.position.set(0, 0.68, 0); bird.rotation.set(0, -0.6, 0.18, 'YXZ'); bird.flap(-0.32)
  const fish = kit.group(bird, 0.06, -0.33, 0)
  kit.ball(fish, '#c9d8dc', 0.19, 0, 0, 0, 0.065, 0.045); kit.cone(fish, '#8fa9b3', 0.08, 0.12, -0.27, 0, 0, 5).rotation.z = -Math.PI / 2
}
export default bodo
