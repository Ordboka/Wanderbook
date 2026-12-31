import * as T from 'three'
import { TAU, dice, lerp, part, ramp } from '@/engine/ease'
import type { Kit } from '@/engine/kit'

export type V2 = [number, number]
/** The island's edge, the level of a shore that people build on, and where in this coast the middle of the island lies. */
export const R = 12, G = 0.22, CX = 1, CZ = -5.6
const off = (x: number, z: number) => Math.hypot(x - CX, z - CZ)

// The coast of West Finnmark, squeezed: the empty stretches are shorter than in real life, the towns are bigger.
// Every place keeps its side of the water. North is -z.
const coast: Record<string, V2[]> = {
  mainland: [[-19, 5.4], [-13.4, 5.6], [-10.6, 6.6], [-8.7, 6.3], [-7.6, 7.3], [-7.5, 9.2], [-6.9, 10.4], [-6, 10.2], [-5.75, 9.4], [-5.1, 8.8], [-4.1, 8.75], [-3.5, 9.1], [-3.45, 9.55], [-3.15, 9.65], [-2.85, 9.2], [-2.85, 8.3], [-2.2, 7.8], [-1, 7.4], [0.4, 7], [1.8, 7], [3, 6.9], [3.6, 6.2], [3.2, 4.8], [2.4, 3.4], [1.4, 2.2], [0.8, 0.8], [0.6, -0.5], [1, -1.4], [2.2, -2.2], [3.2, -3], [3.6, -4.3], [4.6, -5.2], [6, -5.5], [7.3, -5.3], [8.1, -4.2], [8.4, -2.4], [8.4, -0.4], [9, 1.4], [9.8, 3.2], [10.7, 4], [11.5, 2.8], [11.8, 0.4], [12.1, -2.4], [13, -4.6], [19, -5.5], [20, 8], [10, 20], [-10, 20], [-20, 12]],
  mageroya: [[3.6, -9.2], [3.5, -10.7], [4.35, -11.9], [4.35, -13.6], [4.7, -14.15], [5.05, -13.6], [5.3, -12.6], [6, -13.4], [7.1, -13.5], [7.8, -13], [7.5, -12], [7.05, -11.3], [7.3, -10.7], [8.3, -10.35], [9.5, -10.7], [10.4, -10], [10.6, -8.8], [9.9, -7.7], [9.2, -7.2], [8.4, -7.5], [7.6, -7.1], [6.4, -7], [5, -7.2], [4.2, -8]],
  kvaloya: [[-0.1, -1.8], [0.4, -3], [-0.2, -4.8], [-1.6, -6], [-3.4, -6.8], [-4.8, -7], [-5.9, -6.6], [-5.6, -5.9], [-4.7, -5.6], [-4.4, -4.9], [-4.8, -4.2], [-5.7, -3.8], [-5.8, -2.9], [-4.6, -2.1], [-2.8, -1.5], [-1.2, -1.2]],
  melkoya: [[-8.3, -7], [-7.7, -7.7], [-6.9, -7.6], [-6.6, -6.9], [-7, -6.2], [-7.9, -6.2]],
  seiland: [[-6.6, 0.7], [-4.8, -0.2], [-2.8, 0.1], [-1.4, 1.2], [-1.1, 2.8], [-2.2, 4.4], [-4.4, 5], [-6.3, 4], [-7.2, 2.2]],
  soroya: [[-18, 0.6], [-13, 0.4], [-11.2, -1.2], [-10.7, -3.6], [-9.8, -5.4], [-9.4, -7.8], [-10.4, -8.6], [-11.6, -7.4], [-13.4, -5.8], [-18, -4.4]],
  rolvsoya: [[-1.8, -10.4], [-0.9, -11.4], [0.3, -11], [0.4, -9.8], [-0.6, -9.1], [-1.6, -9.5]],
  ingoya: [[-3.9, -12.5], [-3.1, -13.3], [-2.2, -12.9], [-2.4, -12], [-3.4, -11.8]],
  hjelmsoya: [[1.4, -10.3], [2, -11.3], [2.8, -10.6], [2.7, -9.3], [1.9, -8.9]],
}
const bend = (pts: V2[], closed: boolean, n: number) => new T.CatmullRomCurve3(pts.map(([x, z]) => new T.Vector3(x, 0, z)), closed).getPoints(n).map((v): V2 => [v.x, v.z])
/** Distance to a line, in the plane. */
const near = (line: V2[], x: number, z: number) => {
  let d = Infinity
  for (let i = 1; i < line.length; i++) {
    const [ax, az] = line[i - 1], ux = line[i][0] - ax, uz = line[i][1] - az, k = Math.min(1, Math.max(0, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz || 1)))
    d = Math.min(d, (x - ax - ux * k) ** 2 + (z - az - uz * k) ** 2)
  }
  return Math.sqrt(d)
}
const inside = (ring: V2[], x: number, z: number) => {
  let hit = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [a, b] = ring[i], [c, d] = ring[j]; if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) hit = !hit }
  return hit
}

export const roads: Record<string, V2[]> = {
  e6west: [[5, 5.6], [4.4, 4], [3.8, 2.2], [3.4, 0.6]],
  e6east: [[3.4, 0.6], [4.8, 0.7], [6.4, 0.4], [7.6, 0], [8.1, 1.4], [8.75, 2.8]],
  e69south: [[7.6, 0], [7.8, -1.4], [7.8, -3], [7.3, -4.3], [6.9, -4.8]],
  e69north: [[6.7, -7.45], [6.9, -8], [7.1, -8.5], [6.7, -9.2], [6.2, -10], [6.5, -10.9], [6.4, -11.7]],
  honningsvag: [[7.1, -8.5], [7.9, -8.35], [8.8, -8.2], [9.6, -8.5]],
  rv94: [[3.4, 0.6], [2.2, -0.4], [1, -1], [0.3, -1.6], [-0.5, -2], [-1.6, -1.8], [-3, -2.1], [-4.6, -2.7], [-5.2, -3.3], [-4.6, -3.8], [-4, -4.4], [-3.8, -5.1], [-4.1, -5.8], [-5, -6.3]],
}
/** Level ground: [x, z, radius]. */
const flat: [number, number, number][] = [[-3.7, -4.9, 0.95], [-5, -6.3, 0.8], [8.6, -8.3, 1.25], [-7.4, -6.9, 1.2], [3.6, 0.4, 0.9], [6.8, -5, 0.4], [4, -10.2, 0.9], [8, -10, 0.6]]
/** Mountains: [x, z, radius, height, 1 round or 2 sharp]. */
const peaks: [number, number, number, number, number][] = [
  [6.2, 3.6, 3.2, 1.3, 1], [2.2, 1.2, 1, 0.5, 1], [5.7, -2, 2.2, 1, 1], [13.8, -1.6, 2.6, 1.5, 1],
  [-4.9, 2.6, 2.7, 2.5, 1.2], [-2.7, 2.9, 1.8, 1.2, 1], [-13.2, -2.4, 3, 1.9, 1.3], [-10.9, -6.2, 1.8, 1.4, 1.3],
  [-1.7, -3.7, 2.2, 1.5, 1], [-3.2, -3.2, 1.3, 1, 1], [-3, -6, 0.9, 0.5, 1], [-0.6, -10.2, 1.2, 0.8, 1], [-3, -12.5, 0.8, 0.3, 1], [2.1, -10, 1.1, 1, 1],
]

/** Builds the land. `height` is the ground anywhere, as it is drawn. */
export function makeLand(kit: Kit, root: T.Object3D) {
  const shores = Object.entries(coast).map(([id, pts]) => {
    const ring = bend(pts, true, pts.length * 6), xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1])
    return { id, ring, box: [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)] }
  })
  const low = Object.entries(roads).filter(([id]) => id !== 'e69north').map(([, p]) => bend(p, false, p.length * 5))
  const wave = (x: number, z: number) => 0.5 * Math.sin(x * 1.7 + Math.sin(z * 1.3) * 1.4) * Math.sin(z * 1.9 + Math.sin(x * 1.1)) + 0.3 * Math.sin(x * 3.9 + z * 2.3) * Math.sin(z * 4.3 - x * 1.6)

  function ground(x: number, z: number) {
    let d = -Infinity, id = ''
    for (const s of shores) {
      if (x < s.box[0] - 0.8 || x > s.box[1] + 0.8 || z < s.box[2] - 0.8 || z > s.box[3] + 0.8) continue
      const e = near(s.ring, x, z) * (inside(s.ring, x, z) ? 1 : -1)
      if (e > d) { d = e; id = s.id }
    }
    if (d <= 0) return Math.max(-0.4, d * 0.7)
    const shore = Math.min(G, d * 1.1)
    if (id === 'melkoya') return shore
    let h = 0
    if (id === 'mageroya') {
      // A bare plateau that climbs from the south coast to the great cliff in the north.
      h = (0.35 + 0.95 * part(z, -8.3, -11.2)) * ramp(d, 0.02, 0.42) + 0.22 * wave(x, z) * ramp(d, 0.4, 1.2) * part(z, -11.9, -10.6)
      if (z < -11) h *= x < 5.25 ? 0.42 : 1
      h *= 1 - 0.7 * ramp(x, 7.1, 8) * part(z, -9.2, -10.2) // low land by the bay Hornvika, so that the cape stands alone
    } else {
      for (const [px, pz, r, top, sharp] of peaks) { const k = Math.hypot(x - px, z - pz) / r; if (k < 1) h = Math.max(h, top * (sharp === 1 ? 1 - ramp(k, 0, 1) : (1 - k) ** sharp)) }
      h *= 1 + 0.42 * wave(x * 1.3, z * 1.3)
      if (id === 'mainland') h = Math.max(h, 0.14 + 0.12 * wave(x, z))
      h *= ramp(d, 0.1, 0.9)
    }
    // Towards the edge of the island the land comes down, so that it ends like a meadow and not like a slice of cake.
    h *= 1 - 0.8 * ramp(off(x, z), R - 2.4, R - 0.1)
    for (const [px, pz, r] of flat) h *= ramp(Math.hypot(x - px, z - pz), r * 0.8, r * 0.8 + 0.7)
    for (const p of low) h *= ramp(near(p, x, z), 0.2, 0.95)
    return shore + h
  }

  const cell = 0.2, n = Math.ceil(R / cell) + 1, side = 2 * n + 1, level = new Float32Array(side * side)
  const spot = (i: number, j: number): V2 => { const x = (i - n) * cell, z = (j - n) * cell, k = Math.min(1, R / (Math.hypot(x, z) || 1)); return [CX + x * k, CZ + z * k] }
  for (let j = 0; j < side; j++) for (let i = 0; i < side; i++) if (Math.hypot(i - n, j - n) * cell < R + 0.6) level[j * side + i] = ground(...spot(i, j))
  function height(x: number, z: number) {
    const u = Math.min(side - 1.01, Math.max(0, (x - CX) / cell + n)), v = Math.min(side - 1.01, Math.max(0, (z - CZ) / cell + n)), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * side + i
    return a + b < 1 ? level[k] + a * (level[k + 1] - level[k]) + b * (level[k + side] - level[k]) : level[k + side + 1] + (1 - a) * (level[k + side] - level[k + side + 1]) + (1 - b) * (level[k + 1] - level[k + side + 1])
  }

  const pos: number[] = [], col: number[] = [], c = new T.Color(), a = new T.Vector3(), b = new T.Vector3(), up = new T.Vector3()
  for (let j = 0; j < side - 1; j++) for (let i = 0; i < side - 1; i++) {
    const at = [[i, j], [i + 1, j], [i, j + 1], [i + 1, j + 1]]
    if (at.every(([p, q]) => Math.hypot(p - n, q - n) * cell >= R)) continue
    const q = at.map(([p, r]) => { const [x, z] = spot(p, r); return new T.Vector3(x, level[r * side + p], z) })
    for (const tri of [[0, 2, 1], [1, 2, 3]]) {
      const [u, v, w] = tri.map((k) => q[k]), y = (u.y + v.y + w.y) / 3, x = (u.x + v.x + w.x) / 3, z = (u.z + v.z + w.z) / 3
      if (Math.max(u.y, v.y, w.y) < 0) continue
      up.crossVectors(a.subVectors(v, u), b.subVectors(w, u)).normalize()
      const d = dice(i * 2 + tri[0], j), snow = x < 3 && y > 1.8 + 0.3 * d
      // Heath, moss and bare stone.
      c.set(y < 0.1 ? '#a9a590' : snow ? '#f2f6f8' : up.y < 0.62 ? (d > 0.5 ? '#77716c' : '#68635f') : y > 1.3 && z > -7 ? (d > 0.66 ? '#8f8a63' : d > 0.3 ? '#99925f' : '#857f5e') : d > 0.72 ? '#a3935f' : d > 0.35 ? '#8f9e5e' : '#83945a').multiplyScalar(0.93 + 0.12 * dice(j, i))
      for (const p of [u, v, w]) { pos.push(p.x, p.y, p.z); col.push(c.r, c.g, c.b) }
    }
  }
  // Where the land is cut off by the edge of the island, it shows its layers.
  for (let i = 0; i < 360; i++) {
    const p = [i, i + 1].map((k) => { const x = CX + Math.cos((k / 360) * TAU) * R, z = CZ + Math.sin((k / 360) * TAU) * R; return [x, ground(x, z), z] })
    if (p[0][1] < 0 && p[1][1] < 0) continue
    c.set('#7d6552').multiplyScalar(0.92 + 0.14 * dice(i))
    const [f, g] = p, quad = [[f[0], -0.1, f[2]], [f[0], Math.max(-0.1, f[1]), f[2]], [g[0], Math.max(-0.1, g[1]), g[2]], [g[0], -0.1, g[2]]]
    for (const k of [0, 1, 2, 0, 2, 3]) { pos.push(...quad[k]); col.push(c.r, c.g, c.b) }
    // A narrow strip of turf closes the gap between the squares and the round edge.
    const [m, o] = p.map(([x, h, z]) => { const u = lerp(CX, x, 0.98), w = lerp(CZ, z, 0.98); return [u, Math.max(-0.1, Math.min(h, ground(u, w)) - 0.015), w] })
    c.set('#87955a')
    for (const v of [quad[1], m, o, quad[1], o, quad[2]]) { pos.push(...v); col.push(c.r, c.g, c.b) }
  }
  kit.mesh(root, kit.colored(pos, col), '#ffffff')

  /** How high a car drives: on the ground, or on a bridge. */
  const deck = (x: number, z: number) => Math.max(height(x, z), G) + 0.045
  /** A road that follows the ground, and turns into a bridge over water. */
  function road(paint: string, pts: V2[], width = 0.2) {
    const curve = new T.CatmullRomCurve3(pts.map(([x, z]) => new T.Vector3(x, 0, z))), steps = Math.ceil(curve.getLength() / 0.08), P: number[] = [], N: number[] = [], I: number[] = []
    for (let i = 0; i <= steps; i++) {
      const v = curve.getPointAt(i / steps), t = curve.getTangentAt(i / steps), mid = deck(v.x, v.z)
      for (const s of [-1, 1]) { const x = v.x - (s * t.z * width) / 2, z = v.z + (s * t.x * width) / 2; P.push(x, Math.max(mid, deck(x, z)), z); N.push(0, 1, 0) }
      if (i < steps) { const k = i * 2; I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2) }
      if (i % 5 === 0 && height(v.x, v.z) < 0.02) { const m = kit.box(root, '#d8d4c9', width + 0.08, 0.05, 0.42, v.x, G - 0.02, v.z); m.rotation.y = Math.atan2(t.x, t.z); if (i % 10 === 0) kit.disk(root, '#bdb8ab', 0.05, G + 0.1, v.x, -0.1, v.z, 0.05, 8) }
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setIndex(I)
    kit.mesh(root, g, paint)
    return curve
  }
  return { height, deck, road }
}
