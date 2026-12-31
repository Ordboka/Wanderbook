import * as T from 'three'
import { clock, type Kit } from '@/engine/kit'
import { map } from '@/engine/geo'
import { dice, lerp, part, ramp, smooth } from '@/engine/ease'

export const R = 18
export const G = 0.3
type P2 = [x: number, z: number]
/** Real places on the island: 10 kilometres are about 4 units, and north is up. */
export const at = map({ center: [61.1, 7.15], perKm: 0.42 })

// ---------- the fjords, from the map: x, z and half the width (much wider than in real life) ----------
type Arm = [x: number, z: number, half: number][]
const arms: Arm[] = [
  // The Sognefjord itself, from the sea in the west to Årdal in the east.
  [[-19, -2.4, 1.5], [-15, -3.1, 1.5], [-11, -4.5, 1.35], [-7.5, -3.6, 1.45], [-4, -1.6, 1.35], [-1, -0.5, 1.3], [2.5, -0.9, 1.25], [5.5, -0.9, 1.2], [8.5, -2.4, 1], [11.6, -6, 0.55]],
  // North: Fjærlandsfjorden, Sogndalsfjorden, Lustrafjorden.
  [[-9.4, -5, 0.85], [-9.1, -8, 0.72], [-8.4, -11.4, 0.68], [-8.2, -13.7, 0.55]],
  [[-2.8, -2, 0.7], [-2.2, -4.4, 0.55], [-1.3, -5.9, 0.4]],
  [[4.6, -1.8, 0.95], [3.4, -5, 0.8], [2.7, -8, 0.75], [4.2, -11.4, 0.65], [5.7, -13.9, 0.4]],
  // South: Aurlandsfjorden down to Flåm, and its own arm, the Nærøyfjord.
  [[-2, 0.3, 0.95], [-1.9, 3.5, 0.9], [-0.7, 7, 0.85], [0, 10.1, 0.75]],
  [[-2.3, 4, 0.62], [-4.6, 5.8, 0.56], [-6.2, 7.4, 0.36], [-7.4, 8.7, 0.46], [-8.6, 9.8, 0.5]],
]
const near = (line: Arm, x: number, z: number) => {
  let best = 99
  for (let i = 1; i < line.length; i++) {
    const [ax, az, aw] = line[i - 1], [bx, bz, bw] = line[i], ux = bx - ax, uz = bz - az, k = Math.min(1, Math.max(0, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz)))
    best = Math.min(best, Math.hypot(x - ax - ux * k, z - az - uz * k) - lerp(aw, bw, k))
  }
  return best
}

/** Lærdal keeps the shape of its river, turned to run west-north-west from the rim into the fjord. Its show stands in a group with this pose. */
export const river: P2[] = [[12.6, -0.5], [11.5, 0.8], [10.4, 1.9], [9.6, 2.9], [7.9, 3.5], [6.9, 4.7], [6.7, 6], [5.6, 7], [4.4, 7.3], [2.6, 7]]
export const laerdal = (() => {
  const turn = -0.96, size = 0.85, c = Math.cos(turn) * size, s = Math.sin(turn) * size, spin = (x: number, z: number): P2 => [x * c + z * s, -x * s + z * c], [ox, oz] = spin(2.6, 7), x = 8.3 - ox, z = -0.6 - oz
  return { turn, size, x, z, at: (a: number, b: number): P2 => { const [u, v] = spin(a, b); return [u + x, v + z] } }
})()

/** The Flåm line: up the valley, round inside the rock, back north, round again, and south to the mountain. */
export const track = new T.CatmullRomCurve3(([[0.2, 11, 0.38], [0.2, 12.2, 0.42], [-0.1, 13.6, 0.6], [-0.4, 15, 0.9], [-1, 16.2, 1.25], [-2, 16.4, 1.5], [-2.45, 15.4, 1.8], [-2.4, 14, 2.05], [-2.5, 12.9, 2.2], [-3, 11.9, 2.4], [-3.95, 11.7, 2.65], [-4.45, 12.6, 2.9], [-4.6, 14, 3.2], [-4.55, 15.4, 3.5], [-4.3, 16.7, 3.8]] as [number, number, number][]).map(([x, z, y]) => new T.Vector3(x, y, z)))
/** Where it runs in the open. The rest is inside. */
const open = (k: number) => k < 0.27 || (k > 0.4 && k < 0.58) || k > 0.735
const cuts = Array.from({ length: 220 }, (_, i) => i / 219).filter(open).map((k) => track.getPointAt(k))
/** Rock for the line to turn round in. */
const knobs: [number, number, number, number][] = [[-1.75, 16.75, 1.15, 2.7], [-3.35, 11.45, 1.4, 3.15]]

/** The Snow Road: from Aurland over the mountain to Lærdal, right above the tunnel that took its traffic. */
export const pass = new T.CatmullRomCurve3(([[2.3, 9.05, 0.34], [2.75, 8.45, 0.72], [3.7, 8.3, 1.12], [5.1, 8.55, 1.32], [6.6, 8.95, 1.55], [8, 8.75, 1.85], [9, 7.8, 2.15], [9.2, 6.5, 1.85], [8.9, 5.3, 1.45], [9.1, 4.2, 1.45], [8.9, 3.2, 1], [8.45, 2.5, 0.52], [8.45, 1.85, 0.33]] as [number, number, number][]).map(([x, z, y]) => new T.Vector3(x, y, z)))
const tarmac = pass.getSpacedPoints(110)

/** Flat places: x, z, how far they reach that way and this way, height. */
const flats: [number, number, number, number, number][] = [
  [-14.1, 1.6, 3.6, 2.9, G], [-10.6, -2.1, 1, 0.9, G], [-13.7, -6.3, 3, 1.35, G], [-11.3, -10.9, 2.1, 2.1, G], // Vik, Vangsnes, Balestrand, Fjærland
  [5.6, -8, 2.1, 2.5, G], [-0.8, -7.3, 1.25, 1.05, G], [1.55, 8.95, 0.95, 1.05, G], [-9.4, 11, 1.3, 1.15, G], // Urnes, Sogndal, Aurland, Gudvangen
  [-3.1, 8.75, 2, 1.25, G], [-5.2, 8.1, 1.2, 0.9, G], [0.5, 12.2, 1.6, 1.6, G], [0.9, 15.2, 1.1, 3, 0.36], // Undredal, Flåm and its valley
  [13, -1.1, 2.4, 1.7, G], [7.6, 0.4, 1.25, 0.75, G], [10.6, -1.2, 1, 0.8, G], [4.9, 5.9, 2.6, 1.6, 0.5], // Borgund, and the tunnel between Aurland and Lærdal
  [1.5, -8.7, 0.7, 0.95, G], [1.5, -2.9, 0.7, 0.6, G], [1.9, 6.6, 0.42, 0.5, 2.15], // Solvorn, Kaupanger, and Stegastein high above Aurland
  [-4.9, 4.1, 0.7, 0.6, 1.75], [-7.1, 6.5, 0.32, 0.32, 0.95], // Stigen, and a ledge at the narrows
  [-3.45, 14.15, 0.42, 0.42, 2.7], [-3.4, 15.75, 0.36, 0.36, 2.95], // where the huldra dances
  [-4.95, 16.3, 0.35, 0.45, 3.74], // the last station
]
const valley = river.map(([a, b]) => [...laerdal.at(a, b), 1.25] as [number, number, number])
const peaks: [number, number, number, number][] = [[-11.6, -15, 3, 1.5], [-5.2, -14.6, 3.2, 1.7], [-5.6, -9.5, 3, 0.9], [0.8, -12, 3.2, 0.2], [8.8, -11.5, 4, 1.6], [13.6, -7, 3.6, 1.1], [-7.4, 2, 3, 0.9], [-10.6, 7, 3.4, 0.6], [-13.4, 4.8, 2.8, -0.8], [5.5, 3.2, 2.6, 0.9], [10.8, 8.8, 3.8, 2], [4.4, 12.6, 3, 1], [2.2, 6.4, 1.5, 0.75], [-15.6, 7, 2.4, 1.3], [14, 6.2, 3, 1.2], [8.2, 13.4, 2.8, 1.4]]

/** How far it is to the water: below 0 is in it. */
const shore = (x: number, z: number) => Math.min(...arms.map((a) => near(a, x, z)))

export function height(x: number, z: number): number {
  const sea = shore(x, z)
  if (sea < 0) return -0.3
  let land = sea - 0.12, y0 = G, close = 9
  for (const [a, b, u, v, y] of flats) {
    const k = Math.hypot((x - a) / u, (z - b) / v), d = (k - 1) * Math.min(u, v)
    if (y < 0.6) land = Math.min(land, d)
    if (d < close) { close = d; y0 = y }
  }
  land = Math.min(land, near(valley, x, z))
  let h = G * ramp(sea, 0, 0.3)
  if (land > 0) {
    let up = 1.55 + 1.75 * ramp(-z, 2.5, 10) + 0.45 * ramp(-x, 3, 9) * ramp(z, 0, 4) - 0.35 * ramp(x, 3, 8) * ramp(z, 3, 7)
    for (const [a, b, r, m] of peaks) up += m * smooth(Math.max(0, 1 - Math.hypot(x - a, z - b) / r))
    const jag = 0.4 * Math.sin(x * 1.3 + z * 0.7) * Math.sin(z * 1.1 - x * 0.4 + 1) + 0.2 * Math.sin(x * 2.9 + z * 2.3) + 0.12 * Math.sin(x * 3.7 - z * 4.1)
    h += up * (0.75 * smooth(Math.min(1, land / 1.05)) + 0.25 * part(land, 1, 3.5)) + ramp(land, 0.4, 1.8) * jag
  }
  // The slope the railway climbs, on the west side of the valley.
  const slope = ramp(z, 10.6, 12) * (1 - ramp(-x, 5.6, 7.4))
  if (x < 0.2 && slope > 0) h = lerp(h, Math.max(G, 0.3 + 0.83 * Math.max(0, -x - 0.35) + 0.12 * Math.sin(z * 2.3 + x * 3)), slope)
  for (const [a, b, r, y] of knobs) h = Math.max(h, y * smooth(Math.min(1, 1.9 * Math.max(0, 1 - Math.hypot(x - a, z - b) / r))))
  if (close < 0.3) h = lerp(h, y0, 1 - ramp(close, 0, 0.3)) * ramp(sea, 0, 0.3)
  if (x < 1.2 && x > -5.6 && z > 10) {
    let d0 = 9, y = 0
    for (const v of cuts) { const d = Math.hypot(v.x - x, v.z - z); if (d < d0) { d0 = d; y = v.y } }
    if (d0 < 0.7) h = lerp(h, y - 0.09, 1 - ramp(d0, 0.34, 0.75))
  }
  if (x > 1.9 && x < 10.2 && z > 1.4 && z < 10) {
    let d0 = 9, y = 0
    for (const v of tarmac) { const d = Math.hypot(v.x - x, v.z - z); if (d < d0) { d0 = d; y = v.y } }
    if (d0 < 0.9) h = lerp(h, y - 0.05, 1 - ramp(d0, 0.38, 0.9))
  }
  return h
}

const tones = { grass: ['#8fc068', '#86b861', '#97c56f'], wall: ['#5d9a52', '#548f4d', '#6aa65a'], rock: ['#7d8a80', '#74807a', '#88948a'], high: ['#8d9a7c', '#98a386'], snow: ['#f4f9fc', '#e9f2f8'], sand: ['#cfc49a'] }
export function buildLand(kit: Kit, root: T.Object3D) {
  const step = 0.25, n = Math.ceil(R / step) + 1, pos: number[] = [], col: number[] = [], c = new T.Color()
  const seen = new Map<number, [number, number, number]>()
  const at = (i: number, j: number): [number, number, number] => {
    const key = i * 1000 + j, old = seen.get(key)
    if (old) return old
    let x = i * step, z = j * step
    const r = Math.hypot(x, z)
    if (r > R) { x *= R / r; z *= R / r }
    // Corners close to the shore move onto it, so that the waterline is a line and not a staircase.
    const d = shore(x, z), beach = Math.abs(d) < step * 0.56 && r < R
    if (beach) { const e = 0.02, u = (shore(x + e, z) - d) / e, w = (shore(x, z + e) - d) / e; x -= d * u; z -= d * w }
    const v: [number, number, number] = [x, beach ? 0.02 : height(x, z), z]
    seen.set(key, v)
    return v
  }
  const a = new T.Vector3(), b = new T.Vector3(), o = new T.Vector3()
  for (let i = -n; i < n; i++) for (let j = -n; j < n; j++) {
    if (Math.hypot(i + 0.5, j + 0.5) * step > R + step) continue
    const q = [at(i, j), at(i, j + 1), at(i + 1, j), at(i + 1, j + 1)]
    if (q.every((v) => v[1] < -0.2)) continue
    // Fold every square along its flatter diagonal: ridges run through instead of zigzagging.
    for (const tri of Math.abs(q[1][1] - q[2][1]) < Math.abs(q[0][1] - q[3][1]) ? [[0, 1, 2], [1, 3, 2]] : [[0, 1, 3], [0, 3, 2]]) {
      const [p, s, t] = tri.map((k) => q[k]), y = (p[1] + s[1] + t[1]) / 3
      const flat = Math.abs(o.set(...p).sub(a.set(...s)).cross(b.set(...t).sub(a)).normalize().y) || 0
      const k = dice(i, j), pick = (l: string[]) => l[Math.floor(k * l.length)]
      const streak = Math.sin(p[0] * 5.1) + Math.sin(p[2] * 4.3 + p[0]) + k
      // By the Snow Road it lies until June.
      const snow = y > (p[2] < -5 ? 3.5 : 3.3) - 1.55 * ramp(2.6 - Math.hypot(p[0] - 9.2, p[2] - 7.9), 0, 1.6) + 0.5 * dice(j, i) && flat > 0.5
      c.set(snow ? pick(tones.snow) : y < 0.2 ? pick(tones.sand) : y < 0.5 ? pick(tones.grass) : flat < 0.5 && streak > 0.3 ? pick(tones.rock) : y > 2.9 ? pick(tones.high) : flat > 0.85 ? pick(tones.grass) : pick(tones.wall))
      c.multiplyScalar(0.96 + 0.08 * dice(i + tri[1], j))
      for (const v of [p, s, t]) { pos.push(...v); col.push(c.r, c.g, c.b) }
    }
  }
  // The cut edge of the island.
  const seg = 200, rim = (k: number) => { const u = (k / seg) * Math.PI * 2, x = Math.cos(u) * R, z = Math.sin(u) * R; return [x * 1.004, height(x, z), z * 1.004] }
  for (let k = 0; k < seg; k++) {
    const p = rim(k), q = rim(k + 1)
    if (p[1] < 0 && q[1] < 0) continue
    // A lip that closes the seam between the ground and the cut.
    const lip = (v: number[]) => { const x = v[0] * 0.975, z = v[2] * 0.975; return [x, height(x, z) - 0.04, z] }, u = lip(p), w = lip(q)
    c.set(p[1] > 3.3 ? tones.snow[1] : p[1] > 2.9 ? tones.high[0] : tones.grass[1])
    if (p[1] > 0 && q[1] > 0) for (const v of [u, w, p, w, q, p]) { pos.push(...v); col.push(c.r, c.g, c.b) }
    const layers = 4
    for (let l = 0; l < layers; l++) {
      const y = (v: number[], m: number) => lerp(v[1], -0.16, m / layers)
      c.set(l ? ['#7b7f7c', '#6f7475', '#85877f'][l % 3] : '#6f9c5a').multiplyScalar(0.92 + 0.16 * dice(k, l))
      for (const v of [[p[0], y(p, l), p[2]], [q[0], y(q, l), q[2]], [p[0], y(p, l + 1), p[2]], [q[0], y(q, l), q[2]], [q[0], y(q, l + 1), q[2]], [p[0], y(p, l + 1), p[2]]]) { pos.push(...v); col.push(c.r, c.g, c.b) }
    }
  }
  kit.mesh(root, kit.colored(pos, col), '#ffffff')
}

/** Falling water: white, with darker threads that run downwards. */
export function fallPaint() {
  const m = new T.MeshStandardMaterial({ color: '#f4fbff', roughness: 0.5, side: T.DoubleSide, emissive: '#9cc4d8', emissiveIntensity: 0.18 })
  m.onBeforeCompile = (s) => {
    s.uniforms.time = clock.time
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vFall;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFall=(modelMatrix*vec4(position,1.)).xyz;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vFall;uniform float time;').replace('#include <color_fragment>', `#include <color_fragment>
      float f=sin(vFall.y*7.+time*7.+sin(vFall.x*31.)*2.2)*sin(vFall.x*43.+sin(vFall.y*3.+time*3.));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.5,.74,.86),.55*smoothstep(.05,.8,f));`)
  }
  return m
}
/** A ribbon that follows the ground from high to low, always a little in front of it. */
export function waterfall(kit: Kit, p: T.Object3D, paint: T.Material, line: [x: number, z: number][], width: number) {
  const curve = new T.CatmullRomCurve3(line.map(([x, z]) => new T.Vector3(x, 0, z))), n = Math.min(60, Math.ceil(curve.getLength() * 14)), pos: number[] = [], ix: number[] = []
  let last = 99
  for (let i = 0; i <= n; i++) {
    const v = curve.getPointAt(i / n), d = curve.getTangentAt(i / n), w = width * (0.75 + 0.5 * (i / n)) + 0.03 * Math.sin(i), a = (d.z * w) / 2, b = (-d.x * w) / 2
    const y = Math.min(last, Math.max(height(v.x, v.z), height(v.x - a, v.z - b), height(v.x + a, v.z + b), 0.02) + 0.07)
    last = y
    pos.push(v.x - a + d.x * 0.05, y, v.z - b + d.z * 0.05, v.x + a + d.x * 0.05, y, v.z + b + d.z * 0.05)
    if (i < n) { const k = i * 2; ix.push(k, k + 2, k + 1, k + 1, k + 2, k + 3) }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals()
  return kit.mesh(p, g, paint)
}

/** Where a river leaves its bed and runs down over the beach into the fjord. */
export function mouth(kit: Kit, p: T.Object3D, paint: T.Material, line: P2[], width: number, from: number) {
  const curve = new T.CatmullRomCurve3(line.map(([x, z]) => new T.Vector3(x, 0, z))), n = 24, pos: number[] = [], nor: number[] = [], ix: number[] = []
  let last = 99
  for (let i = 0; i <= n; i++) {
    const v = curve.getPointAt(i / n), d = curve.getTangentAt(i / n), w = width * (1 + 0.35 * (i / n)), a = (d.z * w) / 2, b = (-d.x * w) / 2
    last = i ? Math.min(last, Math.max(-0.06, height(v.x, v.z) + 0.045)) : from // and on under the surface
    pos.push(v.x - a, last, v.z - b, v.x + a, last, v.z + b); nor.push(0, 1, 0, 0, 1, 0)
    if (i < n) { const k = i * 2; ix.push(k, k + 2, k + 1, k + 1, k + 2, k + 3) }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(ix)
  return kit.mesh(p, g, paint)
}

/** A road that climbs: a flat ribbon along a line in the air. */
export function ribbon(kit: Kit, p: T.Object3D, color: string, line: T.CatmullRomCurve3, width: number, lift = 0.03) {
  const n = 130, pos: number[] = [], nor: number[] = [], ix: number[] = []
  for (let i = 0; i <= n; i++) {
    const v = line.getPointAt(i / n), d = line.getTangentAt(i / n), l = Math.hypot(d.x, d.z), a = ((d.z / l) * width) / 2, b = ((-d.x / l) * width) / 2
    pos.push(v.x + a, v.y + lift, v.z + b, v.x - a, v.y + lift, v.z - b); nor.push(0, 1, 0, 0, 1, 0)
    if (i < n) { const k = i * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2) }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(ix)
  return kit.mesh(p, g, color)
}

/** The arm of the ice cap: it spills over the edge between the mountains and creeps down to the fjord, cracked all over. */
export function glacier(kit: Kit, p: T.Object3D) {
  const rows = 46, cols = 14, pos: number[] = [], col: number[] = [], c = new T.Color(), a = new T.Vector3(), b = new T.Vector3()
  const at = (i: number, j: number) => {
    const k = i / rows, u = j / cols - 0.5, z0 = lerp(-15.9, -13.2, k), w = lerp(3.4, 1.6, ramp(k, 0, 0.5))
    const fall = 3.1 * (1 - ramp(k, 0.15, 1)) + 0.6 * (1 - k)
    const crack = i % 3 ? 0 : -0.3, lump = 0.32 * dice(i, j) + 0.12 * Math.sin(j * 1.7 + i)
    const y = (fall + 0.12 + (lump + crack) * ramp(k, 0, 0.3)) * (i === rows ? 0 : 1) - 0.5 * (2 * u) ** 4 - (i === rows ? 0.2 : 0)
    let x = -8.2 + u * w, z = z0 + 0.45 * (1 - (2 * u) ** 2) * k + 0.1 * dice(j, i)
    const r = Math.hypot(x, z); if (r > R) { x *= R / r; z *= R / r }
    return [x, y, z]
  }
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
    const q = [at(i, j), at(i + 1, j), at(i, j + 1), at(i + 1, j + 1)]
    for (const t of [[0, 1, 2], [1, 3, 2]]) {
      const [e, f, g] = t.map((k) => new T.Vector3(...(q[k] as [number, number, number]))), n = a.copy(f).sub(e).cross(b.copy(g).sub(e)).normalize()
      const front = i > rows - 4
      c.set(front ? '#8cc9e2' : n.z > 0.75 ? '#a5d6ea' : n.y > 0.8 ? '#fbfeff' : '#dbeff7').multiplyScalar(0.96 + 0.06 * dice(i, j))
      for (const v of [e, f, g]) { pos.push(v.x, v.y, v.z); col.push(c.r, c.g, c.b) }
    }
  }
  kit.mesh(p, kit.colored(pos, col), '#ffffff')
}
