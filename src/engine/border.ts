import * as T from 'three'
import { dice } from './ease'
import type { Kit, P2 } from './kit'

/** The output of scripts/bake-borders.mjs: [lat, lon, lat, lon, …] for the mainland and every island of any size. */
export type BorderData = number[][]

/** Is this spot inside the ring? */
export function within(ring: P2[], x: number, z: number) {
  let odd = false
  if (ring.length < LONG) {
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const a = ring[j], b = ring[i]; if (a[1] > z !== b[1] > z && x < a[0] + ((z - a[1]) / (b[1] - a[1])) * (b[0] - a[0])) odd = !odd }
    return odd
  }
  let file = filed.get(ring)
  if (file?.n !== ring.length) filed.set(ring, (file = byRow(ring)))
  const { low, high, per, start, list, at } = file
  if (!(z >= low && z <= high)) return false
  const r = Math.floor((z - low) * per)
  for (let k = start[r]; k < start[r + 1]; k++) { const i = list[k] * 2, j = i ? i - 2 : at.length - 2, az = at[j + 1], bz = at[i + 1]; if (az > z !== bz > z && x < at[j] + ((z - az) / (bz - az)) * (at[i] - at[j])) odd = !odd }
  return odd
}
/** A coast has thousands of pieces and is asked about for every tree and triangle. From this many on they are filed by row, once, so do not move the points of a ring after asking. */
const LONG = 24
interface Filed { n: number; low: number; high: number; /** Rows in one unit. */ per: number; start: Uint32Array; list: Uint32Array; at: Float64Array }
const filed = new WeakMap<P2[], Filed>()
function byRow(ring: P2[]): Filed {
  const n = ring.length, at = new Float64Array(n * 2)
  let low = Infinity, high = -Infinity
  ring.forEach(([x, z], i) => { at[i * 2] = x; at[i * 2 + 1] = z; low = Math.min(low, z); high = Math.max(high, z) })
  const per = (n - 1) / (high - low || 1), start = new Uint32Array(n + 1), row = (z: number) => Math.floor((z - low) * per)
  const each = (f: (r: number, i: number) => void) => { for (let i = 0; i < n; i++) { const a = at[(i ? i : n) * 2 - 1], b = at[i * 2 + 1]; for (let r = row(Math.min(a, b)); r <= row(Math.max(a, b)); r++) f(r, i) } }
  each((r) => start[r + 1]++)
  for (let r = 0; r < n; r++) start[r + 1] += start[r]
  const next = start.slice(), list = new Uint32Array(start[n])
  each((r, i) => { list[next[r]++] = i })
  return { n, low, high, per, start, list, at }
}
export const rings = (data: BorderData, at: (lat: number, lon: number) => P2) => data.map((r) => Array.from({ length: r.length / 2 }, (_, i) => at(r[i * 2], r[i * 2 + 1])))

/** Every border over land, once: whose it is on either side, and [lat, lon, lat, lon, …]. */
export type LineData = [string, string, number[]][]

/** Do two places share a border, or only a narrow fjord? `most` is in kilometres. */
export function touch(a: BorderData, b: BorderData, most = 2.5) {
  if (apart(a, b, most)) return false
  const wide = 111.32 * Math.cos((a[0][0] * Math.PI) / 180), km = (data: BorderData) => rings(data, (lat, lon) => [lon * wide, -lat * 110.57])
  const edges = km(b).flatMap((ring) => ring.map((q, i) => [ring.at(i - 1)!, q]))
  return km(a).some((ring) => ring.some(([x, z]) => edges.some(([[ax, az], [bx, bz]]) => {
    const dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)))
    return Math.hypot(x - ax - t * dx, z - az - t * dz) < most
  })))
}

/** Are these so far from each other that nobody has to measure? In kilometres, like `touch`. */
function apart(a: BorderData, b: BorderData, most: number) {
  const box = (data: BorderData) => { const l = [Infinity, -Infinity, Infinity, -Infinity]; for (const r of data) for (let i = 0; i < r.length; i += 2) { l[0] = Math.min(l[0], r[i]); l[1] = Math.max(l[1], r[i]); l[2] = Math.min(l[2], r[i + 1]); l[3] = Math.max(l[3], r[i + 1]) } return l }
  const [s, n, w, e] = box(a), [s2, n2, w2, e2] = box(b), lat = most / 110.57, lon = most / (111.32 * Math.cos((a[0][0] * Math.PI) / 180))
  return s - n2 > lat || s2 - n > lat || w - e2 > lon || w2 - e > lon
}

/**
 * Where a county ends, on its own map. `own(x, z)` says whether the ground there belongs to it, `lines` are the parts of the
 * border that run over land, and `draw` lays them on the ground as a dashed line. `near` is how far (in units) the shore of
 * the ground may be off from the shore of the border: about a kilometre.
 */
export function readBorder(data: BorderData, land: { at: (lat: number, lon: number) => P2; height: (x: number, z: number) => number }, near = 0.25) {
  const all = rings(data, (a, b) => land.at(a, b))
  // A piece of the border is a shore if there is water on the far side of it.
  const dry = all.map((ring) => ring.map((b, i) => { const a = ring.at(i - 1)!, dx = b[0] - a[0], dz = b[1] - a[1], d = Math.hypot(dx, dz) || 1, mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2; return [-1, 1].every((s) => land.height(mx - (s * dz * near) / d, mz + (s * dx * near) / d) > 0) }))
  // A coast has thousands of pieces and the ground asks for every triangle, so the pieces are filed by row and by square.
  interface Piece { ax: number; az: number; bx: number; bz: number; shore: boolean; ring: number }
  const rows = new Map<number, Piece[]>(), cells = new Map<number, Piece[]>(), row = (z: number) => Math.floor(z * 4), cell = (i: number, j: number) => i * 4096 + j
  const put = (m: Map<number, Piece[]>, k: number, p: Piece) => { const l = m.get(k); if (l) l.push(p); else m.set(k, [p]) }
  all.forEach((points, ring) => points.forEach(([bx, bz], i) => {
    const [ax, az] = points.at(i - 1)!, p = { ax, az, bx, bz, shore: !dry[ring][i], ring }
    for (let r = row(Math.min(az, bz)); r <= row(Math.max(az, bz)); r++) put(rows, r, p)
    for (let i = Math.floor(Math.min(ax, bx) - near); i <= Math.floor(Math.max(ax, bx) + near); i++) for (let j = Math.floor(Math.min(az, bz) - near); j <= Math.floor(Math.max(az, bz) + near); j++) put(cells, cell(i, j), p)
  }))
  const odd = new Uint8Array(all.length)
  function own(x: number, z: number) {
    odd.fill(0)
    for (const { ax, az, bx, bz, ring } of rows.get(row(z)) ?? []) if (az > z !== bz > z && x < ax + ((z - az) / (bz - az)) * (bx - ax)) odd[ring] ^= 1
    if (odd.includes(1)) return true
    let best = near, mine = false
    for (const { ax, az, bx, bz, shore } of cells.get(cell(Math.floor(x), Math.floor(z))) ?? []) {
      const dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))), d = Math.hypot(x - ax - t * dx, z - az - t * dz)
      if (d < best) { best = d; mine = shore }
    }
    return mine
  }
  const lines: P2[][] = []
  all.forEach((ring, k) => { let line: P2[] = []; const end = () => { if (line.length > 1) lines.push(line); line = [] }; ring.forEach((b, i) => { if (!dry[k][i]) return end(); if (!line.length) line.push(ring.at(i - 1)!); line.push(b) }); end() })
  return { own, lines, draw: (kit: Kit, parent: T.Object3D, look?: Dashes) => dashes(kit, parent, lines, land.height, look) }
}

export interface Dashes { color?: string; dash?: number; gap?: number; wide?: number; lift?: number; inside?(x: number, z: number): boolean }
/** Little posts of light paint, laid on the ground. `inside` leaves out what is beyond the rim of the island. */
export function dashes(kit: Kit, parent: T.Object3D, lines: P2[][], height: (x: number, z: number) => number, { color = '#fff3d6', dash = 0.32, gap = 0.26, wide = 0.055, lift = 0.05, inside = () => true }: Dashes = {}) {
  let left = 0
  for (const line of lines) for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]], long = Math.hypot(b[0] - a[0], b[1] - a[1])
    for (; left < long; left += dash + gap) {
      const p = (t: number): P2 => { const k = Math.min(1, t / long); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k] }, [x, z] = p(left), [u, v] = p(left + dash)
      if (inside(x, z) && inside(u, v) && Math.hypot(u - x, v - z) > 0.05) kit.rod(parent, color, [x, Math.max(0, height(x, z)) + lift, z], [u, Math.max(0, height(u, v)) + lift, v], wide / 2)
    }
    left -= long
  }
}
/** Turns whatever is not ours pale, on a mesh with coloured triangles. */
export function fade(mesh: T.Mesh, own: (x: number, z: number) => boolean, tone = '#b7bca7') {
  const p = mesh.geometry.attributes.position, c = mesh.geometry.attributes.color, pale = new T.Color()
  for (let i = 0; i < p.count; i += 3) {
    if (own((p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3)) continue
    pale.set(tone).multiplyScalar(0.96 + 0.06 * dice(i, 3)); for (let k = i; k < i + 3; k++) c.setXYZ(k, pale.r, pale.g, pale.b)
  }
}
