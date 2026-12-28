// The real ground around Åndalsnes, with two things made clearer than a grid of heights can: the edge of the Troll Wall, and the slope that the hairpin road climbs.
import type { P2 } from '@/engine/kit'
import { lerp, part, ramp } from '@/engine/ease'
import { readRelief, type ReliefData, type ReliefLook } from '@/engine/relief'
import data from './relief.json'

export const R = 20.6
/** The camera looks this way at yaw 0: south-south-west, up both valleys from the fjord. */
export const AWAY = 195
const look: ReliefLook = { perKm: 2.7, rise: 4.1, rim: R - 0.05, slope: 1.5, center: [62.5115, 7.714], away: AWAY, soft: 0 }
const bare = readRelief(data as ReliefData, look)
export const at = bare.at
type Spot = [lat: number, lon: number]
/** Real spots as points on the island. What runs past its rim is cut off there. */
export const line = (spots: Spot[]): P2[] => {
  const all = spots.map(([a, b]) => at(a, b)), end = R - 0.25, out = ([x, z]: P2) => Math.hypot(x, z) > end
  return all.flatMap((p, i): P2[] => {
    if (!out(p)) return [p]
    const near = [all[i - 1], all[i + 1]].find((q) => q && !out(q))
    if (!near) return []
    let a = 0, b = 1 // from the one inside to the one outside
    for (let n = 0; n < 12; n++) { const m = (a + b) / 2; if (out([lerp(near[0], p[0], m), lerp(near[1], p[1], m)])) b = m; else a = m }
    return [[lerp(near[0], p[0], a), lerp(near[1], p[1], a)]]
  })
}

/** The edge of the wall, from north to south. */
export const crest = line([[62.4925, 7.7195], [62.4895, 7.7215], [62.4868, 7.723], [62.4838, 7.728], [62.481, 7.7345], [62.478, 7.739], [62.4755, 7.742]])
/** How far a spot is in front of the edge (below zero is behind it), and how far along (0–1). */
export function edge(x: number, z: number): [front: number, along: number] {
  let best = Infinity, side = 1, along = 0
  for (let i = 1; i < crest.length; i++) {
    const [ax, az] = crest[i - 1], dx = crest[i][0] - ax, dz = crest[i][1] - az, k = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))), px = x - ax - dx * k, pz = z - az - dz * k, d = Math.hypot(px, pz)
    if (d < best) { best = d; side = Math.sign(dz * px - dx * pz); along = (i - 1 + k) / (crest.length - 1) }
  }
  return [best * side, along]
}

/** The slope with the bends: `u` runs from the foot (0) to the top (1), `v` across it, in units. */
const foot = at(62.4688, 7.674), brow = at(62.4537, 7.6685), dx = brow[0] - foot[0], dz = brow[1] - foot[1]
export const climb = Math.hypot(dx, dz), LOW = 0.9, HIGH = 3.35
export const bend = (u: number, v: number): P2 => [foot[0] + dx * u - (dz / climb) * v, foot[1] + dz * u + (dx / climb) * v]
const inBends = (x: number, z: number): [number, number] => { const a = x - foot[0], b = z - foot[1]; return [(a * dx + b * dz) / climb ** 2, (b * dx - a * dz) / climb] }

/** The middle of the town, and the flat ground it stands on. */
export const town = at(62.5662, 7.6885), G = 0.2
/** Romsdalshorn station. */
export const halt: P2 = [-8.15, 1.25]
export const horn = at(62.4912, 7.7861)
const setnes = at(62.5515, 7.672)

export const land = readRelief(data as ReliefData, {
  ...look,
  shape(y, x, z) {
    const [f, k] = edge(x, z), ends = ramp(k, 0, 0.12) * (1 - ramp(k, 0.9, 1))
    if (f > -0.7 && f < 2.6 && ends > 0) {
      const top = 6.9 + 0.35 * Math.sin(k * 21), wall = f < 0.12 ? lerp(y, top, ramp(f, -0.7, 0)) : lerp(top, Math.min(2.5, y + 0.3), ramp(f, 0.12, 0.62))
      y = lerp(y, wall, ends * (1 - ramp(f, 1.2, 2.6)))
    }
    const [u, v] = inBends(x, z)
    if (u > -0.25 && u < 1.35 && Math.abs(v) < 2.6) y = lerp(y, lerp(LOW, HIGH, part(u, 0, 1)), (1 - ramp(Math.abs(v), 1.45, 2.5)) * ramp(u, -0.25, 0) * (1 - ramp(u, 1.1, 1.35)))
    y = lerp(y, G, 1 - ramp(Math.hypot(x - town[0], z - town[1]), 1.75, 2.35))
    y = lerp(y, 0.24, 1 - ramp(Math.hypot(x - halt[0], z - halt[1]), 0.5, 1)) // room for the small station below it
    // Romsdalshorn, as steep as people remember it.
    y = Math.max(y, lerp(7, 4.4, ramp(Math.hypot(x - horn[0], z - horn[1]), 0.22, 0.95)) - (Math.hypot(x - horn[0], z - horn[1]) > 0.95 ? 9 : 0))
    // The far shore of the fjord would only be crumbs along the rim.
    if (z > 12 && Math.hypot(x, z) > 18.6 && x > -2) y = Math.min(y, -0.35)
    return lerp(y, G, 1 - ramp(Math.hypot(x - setnes[0], z - setnes[1]), 0.9, 1.5))
  },
})
export const height = land.height

// Traced from OpenStreetMap.
export const river = line([[62.446, 7.8325], [62.4535, 7.8255], [62.4577, 7.8143], [62.4609, 7.8113], [62.4666, 7.8064], [62.4672, 7.7975], [62.4722, 7.7894], [62.4743, 7.778], [62.4785, 7.7651], [62.4804, 7.7561], [62.483, 7.7569], [62.4895, 7.752], [62.4958, 7.7552], [62.4975, 7.765], [62.5009, 7.7679], [62.5041, 7.7621], [62.513, 7.7641], [62.5205, 7.7548], [62.5262, 7.7547], [62.5318, 7.7441], [62.5321, 7.7326], [62.5364, 7.7233], [62.5349, 7.7148], [62.5286, 7.7059], [62.5332, 7.7004], [62.5391, 7.7036], [62.5447, 7.7017], [62.551, 7.7045], [62.5541, 7.6945], [62.5562, 7.683], [62.558, 7.675]])
export const istra = line([[62.4688, 7.672], [62.4757, 7.6665], [62.4845, 7.6634], [62.4918, 7.665], [62.4981, 7.665], [62.508, 7.668], [62.51, 7.676], [62.5137, 7.686], [62.5165, 7.6925], [62.5212, 7.6885], [62.5313, 7.688], [62.5356, 7.6898], [62.5447, 7.7017]])
export const rails = line([[62.5678, 7.6902], [62.565, 7.6916], [62.5625, 7.6925], [62.5595, 7.6955], [62.5571, 7.7027], [62.5521, 7.7099], [62.5501, 7.7161], [62.5455, 7.7186], [62.5414, 7.7226], [62.5381, 7.7301], [62.5342, 7.7354], [62.5319, 7.7492], [62.5263, 7.7585], [62.5212, 7.7583], [62.5148, 7.7664], [62.5076, 7.7686], [62.5026, 7.772], [62.4981, 7.77], [62.4938, 7.7631], [62.4907, 7.7606], [62.4819, 7.7643], [62.476, 7.7718], [62.4716, 7.7905], [62.4651, 7.8004], [62.4618, 7.8086], [62.4594, 7.8213], [62.456, 7.8267], [62.446, 7.837]])
/** Out of the Innfjord tunnel, past the church, and over the bridge. */
export const e136: P2[] = [[8.25, 8.55], [7.72, 9.3], [7.5, 10.3], [7.55, 11.3], [7.79, 12.47], ...line([[62.5568, 7.6975], [62.551, 7.7095], [62.549, 7.7135], [62.5447, 7.7162], [62.5409, 7.721], [62.5378, 7.7279], [62.5336, 7.7332], [62.5327, 7.7464], [62.529, 7.7555], [62.5213, 7.7566], [62.5148, 7.7637], [62.5077, 7.7649], [62.5028, 7.7693], [62.4982, 7.7674], [62.4944, 7.7605], [62.492, 7.7576], [62.4841, 7.7605], [62.4791, 7.768], [62.4758, 7.7748], [62.4727, 7.7871], [62.469, 7.7956], [62.4686, 7.8056], [62.4603, 7.8181], [62.4535, 7.8292], [62.446, 7.8345]])]
export const fv63 = line([[62.5336, 7.7332], [62.5299, 7.7304], [62.5289, 7.7241], [62.5265, 7.7156], [62.5265, 7.7089], [62.5181, 7.6956], [62.5124, 7.6883], [62.5094, 7.6803], [62.5059, 7.6754], [62.499, 7.6717], [62.4925, 7.6714], [62.4835, 7.6685], [62.475, 7.6705], [62.4702, 7.676]])
export const quay: P2[] = [[7.79, 12.47], [8.45, 13.1], [8.65, 14.1], [8.62, 15.2], [8.15, 15.9], [7.2, 16.02], [6.3, 15.92], [5.5, 15.8], ...line([[62.5685, 7.7205], [62.568, 7.7456], [62.5702, 7.7778]])]
/** Romsdalseggen, the ridge that people walk, from the high end to the town. */
export const ridge = line([[62.528, 7.785], [62.5345, 7.7755], [62.5417, 7.7641], [62.5475, 7.7495], [62.5522, 7.7387], [62.5575, 7.7305], [62.5606, 7.7179]])

/** The road up Trollstigen: five bends on one side of the waterfall, over the bridge, and six on the other. */
export const bends: P2[] = [bend(-0.04, -0.3), ...[-1.3, -0.3, -1.3, -0.3, -1.3].map((v, i) => bend(0.07 + i * 0.083, v)), ...[1.3, 0.3, 1.3, 0.3, 1.3, 0.3].map((v, i) => bend(0.53 + i * 0.083, v)), bend(1.05, 0.75)]

/** How far a spot is from a road or a river. */
export function away(x: number, z: number, ...paths: P2[][]) {
  let best = Infinity
  for (const p of paths) for (let i = 1; i < p.length; i++) {
    const [ax, az] = p[i - 1], a = p[i][0] - ax, b = p[i][1] - az, k = Math.min(1, Math.max(0, ((x - ax) * a + (z - az) * b) / (a * a + b * b || 1)))
    best = Math.min(best, Math.hypot(x - ax - a * k, z - az - b * k))
  }
  return best
}
/** Walks from one spot towards another until the ground is at height `y`. */
export function until(from: P2, to: P2, y: number, up = false): P2 {
  for (let k = 0; k <= 1; k += 0.004) { const x = lerp(from[0], to[0], k), z = lerp(from[1], to[1], k); if (up ? height(x, z) >= y : height(x, z) <= y) return [x, z] }
  return to
}
/** A spot on the edge of the wall, `k` from north to south, and the way it faces. */
export function brink(k: number): { x: number; z: number; nx: number; nz: number } {
  const n = crest.length - 1, i = Math.min(n - 1, Math.floor(k * n)), u = k * n - i, [ax, az] = crest[i], a = crest[i + 1][0] - ax, b = crest[i + 1][1] - az, l = Math.hypot(a, b), x = ax + a * u, z = az + b * u
  const s = edge(x + (b / l) * 0.2, z - (a / l) * 0.2)[0] > 0 ? 1 : -1
  return { x, z, nx: (s * b) / l, nz: (-s * a) / l }
}
/** A spot on the face of the wall, at height `y`. */
export function face(k: number, y: number): [x: number, y: number, z: number] {
  const p = brink(k)
  let f = 0.05
  while (f < 1.6 && height(p.x + p.nx * f, p.z + p.nz * f) > y) f += 0.02
  return [p.x + p.nx * (f + 0.09), y, p.z + p.nz * (f + 0.09)]
}
