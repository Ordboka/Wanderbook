// The real ground around Åndalsnes, with two things made clearer than a grid of heights can: the edge of the Troll Wall, and the slope that the hairpin road climbs.
import * as T from 'three'
import type { P2 } from '@/engine/kit'
import { lerp, part, ramp } from '@/engine/ease'
import { readRelief, type ReliefData, type ReliefLook } from '@/engine/relief'
import data from './relief.json'

export const R = 20.6
/** The camera looks this way at yaw 0: south-south-west, up both valleys from the fjord. */
export const AWAY = 195
const look: ReliefLook = { perKm: 2.7, rise: 4.1, rim: R - 0.05, slope: 0.55, center: [62.5115, 7.714], away: AWAY, soft: 0 }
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
export const halt: P2 = [-8.3, 1.3]
export const horn = at(62.4912, 7.7861)
/** Where people sit and wait for the Little Man. */
export const camp = at(62.4632, 7.7935)
export const setnes: P2 = [8.72, 10.1]

/** Mountains, and the places that are made flat. The valleys come after this, with their roads and rivers. */
function sites(y: number, x: number, z: number) {
  const [f, k] = edge(x, z), ends = ramp(k, 0, 0.12) * (1 - ramp(k, 0.93, 1))
  if (f > -1.1 && f < 2.6 && ends > 0) {
    // Level along the edge, where the trolls dance and the climbers arrive.
    const top = 6.9 + 0.3 * Math.sin(k * 21) * (1 - ramp(k, 0.4, 0.5)), wall = f < 0.12 ? lerp(y, top, ramp(f, -1.1, -0.5)) : lerp(top, Math.min(2.5, y + 0.3), ramp(f, 0.12, 0.62))
    y = lerp(y, wall, ends * (1 - ramp(f, 1.2, 2.6)))
  }
  const [u, v] = inBends(x, z)
  if (u > -0.25 && u < 1.6 && Math.abs(v) < 2.6) y = lerp(y, lerp(LOW, HIGH, part(u, 0, 1)), (1 - ramp(Math.abs(v), 1.75, 2.6)) * ramp(u, -0.25, 0) * (1 - ramp(u, 1.3, 1.6)))
  y = lerp(y, G, 1 - ramp(Math.hypot(x - town[0], z - town[1]), 1.95, 2.45))
  y = lerp(y, 0.24, 1 - ramp(Math.hypot(x - halt[0], z - halt[1]), 0.5, 1)) // room for the small station below it
  // Romsdalshorn, as steep as people remember it.
  y = Math.max(y, lerp(7, 4.4, ramp(Math.hypot(x - horn[0], z - horn[1]), 0.3, 1)) - (Math.hypot(x - horn[0], z - horn[1]) > 1 ? 9 : 0))
  // The far shore of the fjord would only be crumbs along the rim.
  if (z > 12 && Math.hypot(x, z) > 18.6 && x > -2) y = Math.min(y, -0.35)
  return lerp(y, G, 1 - ramp(Math.hypot(x - setnes[0], z - setnes[1]), 1.15, 1.6))
}
const raw = readRelief(data as ReliefData, { ...look, shape: sites }).height

// ---------- roads, rails and rivers ----------
const thick = (points: P2[], step = 0.3): P2[] => { const c = new T.CatmullRomCurve3(points.map(([x, z]) => new T.Vector3(x, 0, z))); return c.getSpacedPoints(Math.ceil(c.getLength() / step)).map(({ x, z }) => [x, z]) }
/** The valley is narrower than a toy road: whatever comes too close to a neighbour moves over. `side` 1 or -1 is where it belongs, seen along the neighbour; `from` and `to` say which part of the line it is about, and the first `still` points stay. */
function clear(points: P2[], rules: { of: P2[]; gap: number; side: 1 | -1; from?: number; to?: number }[], calm = 0.5, still = 1): P2[] {
  let line = thick(points)
  for (let n = 0; n < 60; n++) {
    line = line.map((p, i) => { if (i < still || i === line.length - 1) return p; const a = line[i - 1], b = line[i + 1]; return [lerp(p[0], (a[0] + b[0]) / 2, calm), lerp(p[1], (a[1] + b[1]) / 2, calm)] })
    line = line.map(([x, z], i) => {
      if (i >= still && i < line.length - 1) for (const { of, gap, side, from = 0, to = 1 } of rules) {
        const k = i / (line.length - 1); if (k < from || k > to) continue
        let best = Infinity, px = 0, pz = 0, tx = 0, tz = 0
        for (let j = 1; j < of.length; j++) { const [ax, az] = of[j - 1], a = of[j][0] - ax, b = of[j][1] - az, q = Math.min(1, Math.max(0, ((x - ax) * a + (z - az) * b) / (a * a + b * b || 1))), d = Math.hypot(x - ax - a * q, z - az - b * q); if (d < best) { best = d; px = ax + a * q; pz = az + b * q; tx = a; tz = b } }
        const l = Math.hypot(tx, tz), nx = (-tz / l) * side, nz = (tx / l) * side, d = (x - px) * nx + (z - pz) * nz
        if (d < gap && best < 2) { const go = (gap - d) * 0.6; x += nx * go; z += nz * go }
      }
      return [x, z]
    })
  }
  for (let n = 0; n < 12; n++) line = line.map((p, i) => { const a = line[i - 1], b = line[i + 1]; return i < Math.max(1, still - 4) || !b ? p : [(a[0] + p[0] + b[0]) / 3, (a[1] + p[1] + b[1]) / 3] }) // no kink where the free part begins
  return line
}
// Traced from OpenStreetMap, from the mountains to the sea.
export const river = thick(line([[62.446, 7.8325], [62.4535, 7.8255], [62.4577, 7.8143], [62.4609, 7.8113], [62.4666, 7.8064], [62.4672, 7.7975], [62.4722, 7.7894], [62.4743, 7.778], [62.4785, 7.7651], [62.4804, 7.7561], [62.483, 7.7569], [62.4895, 7.752], [62.4958, 7.7552], [62.4975, 7.765], [62.5009, 7.7679], [62.5041, 7.7621], [62.513, 7.7641], [62.5205, 7.7548], [62.5262, 7.7547], [62.5318, 7.7441], [62.5321, 7.7326], [62.5364, 7.7233], [62.5349, 7.7148], [62.5286, 7.7059], [62.5332, 7.7004], [62.5391, 7.7036], [62.5447, 7.7017], [62.551, 7.7045], [62.5541, 7.6945]]).concat([[7, 11.72], [7.6, 11.83]]))
/** Under the last bridge the river becomes sea. */
const inlet: P2[] = [[7.62, 11.83], [8.2, 11.9], [9.2, 11.95]]
export const istra: P2[] = thick([foot, ...line([[62.4757, 7.6665], [62.4845, 7.6634], [62.4918, 7.665], [62.4981, 7.665], [62.508, 7.668], [62.51, 7.676], [62.5137, 7.686], [62.5165, 7.6925], [62.5212, 7.6885], [62.5313, 7.688], [62.5356, 7.6898], [62.5447, 7.7017]])])
/** Out of the Innfjord tunnel, past the church, over the bridge and up the valley, on the inner side of the river. */
export const e136 = clear([[8.3, 8.5], [7.72, 9.2], [7.42, 10.2], [7.5, 11.2], [7.68, 11.85], [7.5, 12.42], [6.9, 12.62], ...line([[62.551, 7.7095], [62.549, 7.7135], [62.5447, 7.7162], [62.5409, 7.721], [62.5378, 7.7279], [62.5336, 7.7332], [62.5327, 7.7464], [62.529, 7.7555], [62.5213, 7.7566], [62.5148, 7.7637], [62.5077, 7.7649], [62.5028, 7.7693], [62.4982, 7.7674], [62.4944, 7.7605], [62.492, 7.7576], [62.4841, 7.7605], [62.4791, 7.768], [62.4758, 7.7748], [62.4727, 7.7871], [62.469, 7.7956]]), [-15.75, -8.9], [-17.05, -9.45], [-17.85, -9.75]], [{ of: river, gap: 0.37, side: 1, from: 0.17 }], 0.5, 17)
/** The railway keeps to the mountain side of the road, until it crosses both road and river on a viaduct. */
const CROSS = 0.8
export const rails = clear([[7.45, 15.22], [7.07, 14.52], [6.55, 13.55], ...line([[62.5595, 7.6955], [62.5571, 7.7027], [62.5521, 7.7099], [62.5501, 7.7161], [62.5455, 7.7186], [62.5414, 7.7226], [62.5381, 7.7301], [62.5342, 7.7354], [62.5319, 7.7492], [62.5263, 7.7585], [62.5212, 7.7583], [62.5148, 7.7664], [62.5076, 7.7686], [62.5026, 7.772], [62.4981, 7.77], [62.4938, 7.7631], [62.4907, 7.7606], [62.4819, 7.7643], [62.476, 7.7718]]), [-11.6, -8.6], [-13.2, -9.7], [-14.7, -10.6], [-15.9, -11.2], [-16.65, -11.7]], [{ of: e136, gap: 0.33, side: -1, to: CROSS - 0.02 }, { of: river, gap: 0.42, side: -1, from: CROSS + 0.05 }], 0.8, 7)
/** Up the other valley, to the foot of Trollstigen. */
export const fv63 = clear([e136.reduce((a, b) => (Math.hypot(a[0] + 0.86, a[1] - 7.06) < Math.hypot(b[0] + 0.86, b[1] - 7.06) ? a : b)), ...line([[62.5289, 7.7241], [62.5265, 7.7156], [62.5265, 7.7089], [62.5181, 7.6956], [62.5124, 7.6883], [62.5094, 7.6803], [62.5059, 7.6754], [62.499, 7.6717], [62.4925, 7.6714], [62.4835, 7.6685], [62.475, 7.6705]]), bend(-0.1, -0.32)], [{ of: istra, gap: 0.27, side: 1, from: 0.3 }])
export const quay: P2[] = ([e136.reduce((a, b) => (Math.hypot(a[0] - 7.5, a[1] - 12.42) < Math.hypot(b[0] - 7.5, b[1] - 12.42) ? a : b)), [7.95, 12.7], [8.48, 13.25], [8.62, 14.1], [8.7, 15], [8.62, 15.82], [8.1, 16.3], [7.3, 16.42], [6.3, 16.25], [5.5, 15.95], ...line([[62.5685, 7.7205], [62.568, 7.7456], [62.5702, 7.7778]])] as P2[]).map(([x, z]) => { while (z > 12 && Math.min(raw(x, z + 0.3), raw(x + 0.2, z + 0.2)) < 0.12 && x < 6) z -= 0.05; return [x, z] }) // not in the sea
/** Romsdalseggen, the ridge that people walk, from the high end to the town. */
export const ridge = line([[62.528, 7.785], [62.5345, 7.7755], [62.5417, 7.7641], [62.5475, 7.7495], [62.5522, 7.7387], [62.5575, 7.7305], [62.5606, 7.7179]])

/** The hairpins of Trollstigen: five on one side of the waterfall, then over the bridge, and six on the other. */
export const turns = [...[-1.3, -0.36, -1.3, -0.36, -1.3].map((v, i): P2 => [0.07 + i * 0.083, v]), ...[1.3, 0.36, 1.3, 0.36, 1.3, 0.36].map((v, i): P2 => [0.53 + i * 0.083, v])]
const BOW = 0.135 // half the width of a bend
export const ladder: P2[] = [bend(-0.1, -0.32), ...turns.flatMap(([u, v], i) => { const out = i ? Math.sign(v - turns[i - 1][1]) : -1; return [-90, -50, 0, 50, 90].map((a) => { const r = (a * Math.PI) / 180; return bend(u + (BOW * Math.sin(r)) / climb, v - out * BOW * (1 - Math.cos(r))) }) }), bend(1.03, 0.75), bend(1.1, 1.0), bend(1.17, 0.95)]
/** Where the cars turn, on the top. */
export const park = bend(1.15, 0.72)

interface Bed { w: number; soft: number; pts: P2[]; ys: number[] }
/** The ground is level across a road, and a river only runs down. */
function bed(points: P2[], w: number, { falls = false, calm = 6, soft = 0.38 } = {}): Bed {
  const pts = thick(points, 0.15), n = pts.length
  let ys = pts.map(([x, z]) => Math.max(0.12, raw(x, z)))
  for (let k = 0; k < 2; k++) ys = ys.map((_, i) => { let sum = 0, m = 0; for (let j = Math.max(0, i - calm); j <= Math.min(n - 1, i + calm); j++) { sum += ys[j]; m++ } return sum / m })
  if (falls) ys.forEach((y, i) => { if (i) ys[i] = Math.min(y, ys[i - 1]) })
  return { w, soft, pts, ys }
}
const beds = [bed(river, 0.2, { falls: true }), bed(istra, 0.12, { falls: true, soft: 0.3 }), bed(rails, 0.19), bed(e136, 0.19), bed(fv63, 0.16), bed(quay, 0.14)]
// Which bits of road or river are near a spot: looked up in squares, or it takes too long.
const CELL = 0.6, near = new Map<number, number[]>(), key = (a: number, b: number) => (a + 99) * 200 + b + 99
beds.forEach(({ pts }, b) => pts.forEach(([x, z], i) => { const c = Math.floor(x / CELL), d = Math.floor(z / CELL); for (let u = c - 1; u <= c + 1; u++) for (let v = d - 1; v <= d + 1; v++) { const k = key(u, v); (near.get(k) ?? near.set(k, []).get(k)!).push(b * 1000 + i) } }))

export const land = readRelief(data as ReliefData, {
  ...look,
  shape(y, x, z) {
    y = sites(y, x, z)
    const here = near.get(key(Math.floor(x / CELL), Math.floor(z / CELL)))
    if (y <= 0) return y
    if (x > 7.3 && x < 9.6 && z > 11.2 && z < 12.7) y = lerp(-0.35, y, ramp(away(x, z, inlet), 0.17, 0.5))
    if (y <= 0 || !here) return y
    let sum = 0, all = 0, most = 0
    for (let b = 0; b < beds.length; b++) {
      const { w, soft, pts, ys } = beds[b]; let best = Infinity, level = 0
      for (const id of here) if (Math.floor(id / 1000) === b) { const i = id % 1000, j = Math.min(pts.length - 1, i + 1), [ax, az] = pts[i], a = pts[j][0] - ax, c = pts[j][1] - az, k = Math.min(1, Math.max(0, ((x - ax) * a + (z - az) * c) / (a * a + c * c || 1))), d = Math.hypot(x - ax - a * k, z - az - c * k); if (d < best) { best = d; level = lerp(ys[i], ys[j], k) } }
      const k = 1 - ramp(best, w, w + soft); if (k <= 0) continue
      const weight = k / (0.02 + Math.max(0, best - w)); sum += level * weight; all += weight; most = Math.max(most, k)
    }
    return all ? lerp(y, sum / all, most) : y
  },
})
export const height = land.height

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
/** The ground as it is drawn, in triangles: things that lie close to it need this one instead of `height`. */
export function skin(ground: T.Mesh) {
  const p = ground.geometry.attributes.position.array, CELL = 0.3, n = Math.ceil((R * 2) / CELL) + 2, head = new Int32Array(n * n).fill(-1), next = new Int32Array(p.length / 9), cell = (v: number) => Math.floor((v + R) / CELL) + 1
  for (let t = 0; t < next.length; t++) { const i = t * 9, k = cell((p[i] + p[i + 3] + p[i + 6]) / 3) * n + cell((p[i + 2] + p[i + 5] + p[i + 8]) / 3); next[t] = head[k]; head[k] = t }
  return (x: number, z: number) => {
    const a = cell(x), b = cell(z); let best = -0.35
    for (let u = a - 1; u <= a + 1; u++) for (let v = b - 1; v <= b + 1; v++) for (let t = head[u * n + v] ?? -1; t >= 0; t = next[t]) {
      const i = t * 9, ax = p[i], az = p[i + 2], bx = p[i + 3], bz = p[i + 5], cx = p[i + 6], cz = p[i + 8], d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz), e = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d, f = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d
      if (e > -1e-4 && f > -1e-4 && e + f < 1.0001) best = Math.max(best, e * p[i + 1] + f * p[i + 4] + (1 - e - f) * p[i + 7])
    }
    return best
  }
}
