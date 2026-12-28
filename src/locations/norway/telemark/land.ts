// The ground of Telemark: the real relief, with the big lakes cut into it at their real height.
import type { Kit, P2 } from '@/engine/kit'
import { within } from '@/engine/border'
import { lerp, ramp } from '@/engine/ease'
import { readRelief, type ReliefData } from '@/engine/relief'
import * as T from 'three'
import lakesData from './lakes.json'
import data from './relief.json'

export const R = 24, AWAY = -35, RISE = 1.3, BANK = 0.1
const LOOK = { perKm: 0.25, rise: RISE, rim: R - 0.05, center: [59.405, 8.64] as [number, number], away: AWAY, soft: 0, bank: BANK }

/** Places that need a level spot: [lat, lon, radius, height?]. Without a height it is the real one. */
export type Lawn = readonly [lat: number, lon: number, r: number, y?: number]

/** Where the stories stand. A few are moved a kilometre or two, to give each other room. */
export const SPOT = {
  heddal: [59.595, 9.09, 1.15], notodden: [59.545, 9.315, 0.75], morgedal: [59.497, 8.36, 0.6], tower: [59.445, 8.66, 0.3], dream: [59.375, 8.47, 0.75], eidsborg: [59.492, 8.03, 0.7], mill: [59.80, 7.86, 0.75],
  rose: [59.70, 8.13, 0.85], fen: [59.262, 9.225, 0.6], dalen: [59.438, 7.985, 1.15], fyresdal: [59.19, 8.14, 0.95], rjukan: [59.878, 8.59, 0.9], skien: [59.18, 9.62, 0.95], locks: [59.302, 9.17, 0.95],
} as const satisfies Record<string, Lawn>

export function telemark(lawns: Lawn[], rise = RISE) {
  const raw = readRelief(data as ReliefData, { ...LOOK, rise }), flats = lawns.map(([a, b, r, y]) => { const [x, z] = raw.at(a, b); return { x, z, r, y: y ?? Math.max(0.17, raw.height(x, z)) } })
  const lakes = Object.entries(lakesData as Record<string, number[]>).map(([name, [ele, ...p]]) => {
    const ring: P2[] = Array.from({ length: p.length / 2 }, (_, i) => raw.at(p[i * 2], p[i * 2 + 1])), xs = ring.map((q) => q[0]), zs = ring.map((q) => q[1])
    return { name, ring, y: BANK + 0.02 + (ele / 1000) * rise, fat: name === 'seljord' ? 0.27 : 0.09, box: [Math.min(...xs) - 0.6, Math.max(...xs) + 0.6, Math.min(...zs) - 0.6, Math.max(...zs) + 0.6] }
  })
  /** How far from the shore, below zero on the water. */
  const off = (ring: P2[], x: number, z: number) => {
    let best = 9
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [ax, az] = ring[j], dx = ring[i][0] - ax, dz = ring[i][1] - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); best = Math.min(best, Math.hypot(x - ax - t * dx, z - az - t * dz)) }
    return within(ring, x, z) ? -best : best
  }
  const near = (l: (typeof lakes)[number], x: number, z: number) => x > l.box[0] && x < l.box[1] && z > l.box[2] && z < l.box[3]
  const wet = (x: number, z: number, room = 0) => lakes.some((l) => near(l, x, z) && off(l.ring, x, z) < l.fat + room)
  const land = readRelief(data as ReliefData, { ...LOOK, rise, shape(y, x, z) {
    for (const f of flats) { const d = Math.hypot(x - f.x, z - f.z); if (d < f.r + 0.5) y = lerp(y, f.y, 1 - ramp(d, f.r, f.r + 0.5)) }
    for (const l of lakes) if (near(l, x, z)) {
      const d = off(l.ring, x, z) - l.fat
      if (d < 0) y = Math.max(0.01, l.y - 0.02 - 0.22 * ramp(-d, 0, 0.12)); else if (d < 0.45) y = lerp(Math.max(l.y + 0.03, Math.min(y, l.y + 0.12)), Math.max(y, l.y + 0.03), ramp(d, 0, 0.45))
    }
    return y
  } })
  /** The water in the lakes, one sheet each. It ends under the shore. */
  function fill(kit: Kit, p: T.Object3D) {
    const pos: number[] = [], paint = kit.water('#2d7196', '#8ccbd8'), S = 0.13
    for (const l of lakes) for (let x = l.box[0]; x < l.box[1]; x += S) for (let z = l.box[2]; z < l.box[3]; z += S) if (off(l.ring, x + S / 2, z + S / 2) < l.fat + 0.13 && land.out(x, z) < R - 0.2) pos.push(x, l.y, z, x, l.y, z + S, x + S, l.y, z, x + S, l.y, z, x, l.y, z + S, x + S, l.y, z + S)
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2))
    return kit.mesh(p, g, paint)
  }
  return { ...land, lakes: Object.fromEntries(lakes.map((l) => [l.name, l])), wet, fill }
}
export type Land = ReturnType<typeof telemark>
