// Where Oslo ends. The real border is much too far away for this map, so beyond the suburbs it is pulled in: same shape, same direction, less forest.
import type { P2 } from '@/engine/kit'
import lines from '../lines.json'

/** The rim of the island. The city itself reaches to about 25, and the counties around it get the rest. */
export const RIM = 31.5
const TURN = 2 * Math.PI, STEPS = 360

export function readEdge(at: (lat: number, lon: number) => P2) {
  const border = (lines as [string, string, number[]][]).filter(([a, b]) => a === 'oslo' || b === 'oslo').map(([, , p]) => Array.from({ length: p.length / 2 }, (_, i) => at(p[i * 2], p[i * 2 + 1])))
  /** How far away the border is, degree by degree. There is none across the fjord, so there it runs evenly from shore to shore. */
  const real = Array.from({ length: STEPS }, (_, i) => {
    const a = (i / STEPS) * TURN, u = Math.cos(a), v = Math.sin(a); let best = Infinity
    for (const line of border) for (let k = 1; k < line.length; k++) {
      const [ax, az] = line[k - 1], dx = line[k][0] - ax, dz = line[k][1] - az, d = u * dz - v * dx, r = (ax * dz - az * dx) / d, t = (ax * v - az * u) / d
      if (r > 0 && t >= 0 && t <= 1) best = Math.min(best, r)
    }
    return best
  }), land = real.map((r) => r < Infinity)
  for (let i = 0; i < STEPS; i++) if (!land[i]) {
    let a = 1, b = 1; while (!land[(i - a + STEPS) % STEPS]) a++; while (!land[(i + b) % STEPS]) b++
    real[i] = (real[(i - a + STEPS) % STEPS] * b + real[(i + b) % STEPS] * a) / (a + b)
  }
  const drawn = real.map((r) => (r < 24.5 ? r : 24.5 + (r - 24.5) * 0.13))
  const read = (from: number[], x: number, z: number) => { const a = ((Math.atan2(z, x) / TURN + 1) % 1) * STEPS, i = Math.floor(a) % STEPS; return from[i] + (from[(i + 1) % STEPS] - from[i]) * (a - Math.floor(a)) }
  const reach = (x: number, z: number) => read(drawn, x, z)
  /** Real coordinates on the outside: the border lands on the drawn one, and the country behind it follows. */
  const find = (lat: number, lon: number): P2 => {
    const [x, z] = at(lat, lon), r = Math.hypot(x, z) || 1, to = reach(x, z), from = read(real, x, z), calm = to * 0.8
    const k = (r < calm ? r : r < from ? calm + ((r - calm) / (from - calm)) * (to - calm) : to + (r - from) * 0.6) / r
    return [x * k, z * k]
  }
  return {
    find,
    own: (x: number, z: number) => Math.hypot(x, z) < reach(x, z),
    /** The border itself, in one piece from the fjord in the west to the fjord in the south. */
    line: (() => { const start = land.findIndex((l, i) => l && !land[(i - 1 + STEPS) % STEPS]), n = land.filter(Boolean).length; return Array.from({ length: n }, (_, i): P2 => { const k = (start + i) % STEPS, a = (k / STEPS) * TURN; return [Math.cos(a) * drawn[k], Math.sin(a) * drawn[k]] }) })(),
    /** Pulls the corners of an area back to our side. */
    trim: (outline: P2[]) => outline.flatMap(([x, z], i): P2[] => { const [u, v] = outline[(i + 1) % outline.length], n = Math.ceil(Math.hypot(u - x, v - z) / 0.5) || 1; return Array.from({ length: n }, (_, k): P2 => { const a = x + ((u - x) * k) / n, b = z + ((v - z) * k) / n, r = Math.hypot(a, b), to = reach(a, b) - 0.02; return r > to ? [(a / r) * to, (b / r) * to] : [a, b] }) }),
  }
}
