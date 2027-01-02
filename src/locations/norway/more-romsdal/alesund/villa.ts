// The Art Nouveau townhouse, for the town and for the landmark on the map of Norway.
import type * as T from 'three'
import type { Kit, Paint } from '@/engine/kit'

export interface VillaLook { w?: number; d?: number; h?: number; roof?: string; turret?: -1 | 0 | 1; dome?: string; turn?: number; y?: number; trim?: string; gable?: boolean; floors?: number; plain?: boolean; back?: boolean }

/** Faces +z. `turret` puts a round tower on the left (-1) or right (1) front corner. */
export function villa(kit: Kit, p: T.Object3D, color: string, x: number, z: number, { w = 0.86, d = 0.8, h = 1, roof = '#59606e', turret = 0, dome = '#5fa08c', turn = 0, y = 0, trim = '#fff6e4', gable = true, floors = 3, plain = false, back = false }: VillaLook = {}) {
  const g = kit.live(p, x, y, z), a = w / 2, b = d / 2
  g.rotation.y = turn
  kit.box(g, '#a9a294', w + 0.05, 0.12, d + 0.05)
  kit.box(g, color, w, h, d)
  kit.box(g, trim, w + 0.07, 0.05, d + 0.07, 0, h - 0.04, 0)
  const top = kit.cone(g, roof, 1, 0.46, 0, h, 0, 4); top.geometry.rotateY(Math.PI / 4); top.scale.set((w + 0.1) * 0.7071, 1, (d + 0.1) * 0.7071)
  const glass: Paint = kit.window, each = h / floors
  for (let f = 0; f < floors; f++) {
    const at = f * each + each * 0.34, tall = each * 0.44
    for (const k of floors > 2 ? [-0.3, 0, 0.3] : [-0.24, 0.24]) {
      if (f === 0 && k === 0) continue
      kit.box(g, trim, w * 0.18, tall + 0.05, 0.03, k * w, at - 0.025, b); kit.box(g, (f + Math.round(k * 10)) % 3 || plain ? glass : kit.windowOff, w * 0.13, tall, 0.045, k * w, at, b)
      if (back) { kit.box(g, trim, w * 0.18, tall + 0.05, 0.03, k * w, at - 0.025, -b); kit.box(g, glass, w * 0.13, tall, 0.045, k * w, at, -b) }
    }
    if (!plain) for (const s of [-1, 1]) for (const k of [-0.24, 0.24]) { kit.box(g, trim, 0.03, tall + 0.05, d * 0.2, s * a, at - 0.025, k * d); kit.box(g, glass, 0.045, tall, d * 0.14, s * a, at, k * d) }
  }
  // A round-topped door.
  kit.box(g, trim, w * 0.24, each * 0.62, 0.056, 0, 0, b); kit.ball(g, trim, w * 0.12, 0, each * 0.62, b, w * 0.12, 0.03); kit.box(g, '#7a4636', w * 0.16, each * 0.66, 0.07, 0, 0, b)
  // The curved gable: up in a wave, and round at the top.
  if (gable) {
    const s = w * 0.36, line: [number, number][] = []
    for (let i = 0; i <= 16; i++) { const k = i / 8 - 1; line.push([k * s, 0.44 * Math.cos((k * Math.PI) / 2) ** 0.8 + (Math.abs(k) > 0.99 ? 0.02 : 0.06)]) }
    kit.cut(g, trim, [[-s - 0.03, 0], ...line.map(([u, v]): [number, number] => [u * 1.08, v + 0.04]), [s + 0.03, 0]], 0.09, 0, h - 0.01, b - 0.03)
    kit.cut(g, color, [[-s, 0], ...line, [s, 0]], 0.12, 0, h - 0.01, b - 0.03)
    kit.ball(g, trim, 0.1, 0, h + 0.22, b + 0.02, 0.12, 0.03); kit.ball(g, glass, 0.07, 0, h + 0.22, b + 0.035, 0.09, 0.03)
  }
  if (turret) {
    const u = turret * a, r = w * 0.23, t = h + 0.3
    kit.disk(g, color, r, t, u, 0, b, r, 16); kit.disk(g, trim, r + 0.03, 0.05, u, t - 0.03, b, r + 0.03, 16)
    for (let f = 0; f < 3; f++) for (const v of [-0.7, 0.35, 1.4]) { const q = v - (turret < 0 ? 0.7 : 0); const m = kit.box(g, glass, 0.09, t * 0.15, 0.05, u + Math.sin(q) * r * 0.93, 0.14 + f * t * 0.3, b + Math.cos(q) * r * 0.93); m.rotation.y = q }
    kit.lathe(g, dome, [[r + 0.05, 0], [r + 0.05, 0.06], [r * 0.95, 0.2], [r * 0.5, 0.34], [r * 0.2, 0.46], [0.02, 0.7], [0, 0.72]], u, t, b, 16)
    kit.ball(g, '#e2b04a', 0.035, u, t + 0.73, b)
  }
  return g
}
