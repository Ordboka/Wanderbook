// The ground of the whole county: real relief and border, in the ten days of the year when the high plain burns red and gold.
import type * as T from 'three'
import { readBorder } from '@/engine/border'
import { dice, inReach, lerp, ramp } from '@/engine/ease'
import type { Kit, P2, Paint } from '@/engine/kit'
import { strait } from '@/engine/lane'
import { readRelief, type ReliefData } from '@/engine/relief'
import border from './border.json'
import data from './relief.json'
import { draw as pave, plan, settle } from './ways'

/** A wide, low oval: 48 units from west to east, 41 from north to south. */
export const OVAL = { r: 24, squeeze: 0.86, turn: Math.PI / 2 }
const LOOK = { perKm: 0.115, rise: 1.55, rim: OVAL.r - 0.05, squeeze: OVAL.squeeze, turn: OVAL.turn, center: [70, 26.2] as [number, number], bank: 0.1, slope: 1.6 }
const raw = readRelief(data as ReliefData, LOOK)
export const at = raw.at

const LAKES: number[][] = [[69.18, 24.35, 0.34, 0.16], [69.3, 24.1, 0.2, 0.12], [68.95, 24.2, 0.25, 0.2], [69.15, 22.5, 0.3, 0.16], [69.4, 22.7, 0.2, 0.2], [69.72, 24.75, 0.18, 0.1], [69.75, 25.85, 0.18, 0.12], [70.1, 26.6, 0.26, 0.13], [70.305, 28.74, 0.2, 0.12], [70.3, 29.4, 0.24, 0.12], [69.05, 23.7, 0.16, 0.12], [70.1, 27.0, 0.16, 0.1], [68.83, 24.75, 0.22, 0.12]]
/** The fjord Porsanger where it is narrow. */
const SOUND: P2[] = [[-4.2, -5], [-3.85, -4.3], [-3.7, -3.7], [-3.85, -3.0], [-4.3, -2.6]]
/** Magerøysundet, which makes an island of the North Cape. The coastal ship goes through (https://thehiddennorth.com/?p=24552), and the road goes under it. */
const STRAIT = strait([[-4.6, -12.2], [-4.1, -11.75], [-3.4, -11.55], [-2.6, -11.5], [-1.9, -11.65], [-1.3, -11.75]], 0.25, 0.25)
export interface Site { x: number; z: number; r: number; y: number; soft?: number }

/** [latitude, longitude, how many houses] */
export type Village = readonly [lat: number, lon: number, n: number]
export interface Home { x: number; z: number; y: number; turn: number; i: number; seed: number }
type Spot = [x: number, z: number, r: number]

/** The land with the roads and rivers in it, level spots for the sights, and a small plot for every house. `keep` is where nothing else may stand. */
export function makeGround(kit: Kit, root: T.Object3D, places: Site[], villages: readonly Village[], keep: Spot[]) {
  const pools = LAKES.map(([a, b, w, d]) => { const [x, z] = at(a, b); return { x, z, w, d, y: Math.max(0.12, raw.height(x, z)) } }), sites = [...pools.map(({ x, z, w, d, y }): Site => ({ x, z, y, r: Math.max(w, d) * 1.3, soft: 0.45 })), ...places]
  const level = (spots: Site[]) => (y: number, x: number, z: number) => { for (const s of spots) { if (!inReach(x - s.x, z - s.z, s.r + (s.soft ?? 0.7))) continue; const d = Math.hypot(x - s.x, z - s.z), m = 1 - ramp(d, s.r, s.r + (s.soft ?? 0.7)); if (m > 0) y = lerp(y, s.y, m) } return y }
  // The long fjord stays open past the trolls, who never got over it.
  const sound = (y: number, x: number, z: number) => { let d = 9; for (let i = 1; i < SOUND.length; i++) { const [a, b] = SOUND[i - 1], [c, e] = SOUND[i], k = Math.min(1, Math.max(0, ((x - a) * (c - a) + (z - b) * (e - b)) / ((c - a) ** 2 + (e - b) ** 2))); const ex = x - a - k * (c - a), ez = z - b - k * (e - b); if (inReach(ex, ez, d)) d = Math.min(d, Math.hypot(ex, ez)) } return d < 0.6 ? Math.min(y, lerp(-0.25, Math.max(y, 0.1), ramp(d, 0.17, 0.42))) : y }
  const flats = level(sites), flat = (y: number, x: number, z: number) => sound(flats(y, x, z), x, z), read = (shape: (y: number, x: number, z: number) => number) => readRelief(data as ReliefData, { ...LOOK, shape })
  const ways = plan(read(flat).height), first = read((y, x, z) => STRAIT(ways.bed(flat(y, x, z), x, z), x, z)), { draw, own } = readBorder(border, first)
  const full: Spot[] = [...keep, ...pools.map(({ x, z, w, d }): Spot => [x, z, Math.max(w, d) * 1.3])]
  const clear = (x: number, z: number, r: number) => first.out(x, z) < OVAL.r - 0.7 && full.every(([a, b, c]) => Math.hypot(x - a, z - b) > c + r) && ways.free(x, z) > r
  const homes: Home[] = []
  villages.forEach(([lat, lon, n], seed) => {
    const [x, z] = at(lat, lon)
    for (let i = 0, built = 0; i < 190 && built < n; i++) {
      const a = i * 2.4 + seed, d = 0.17 * Math.sqrt(i * 1.5), u = x + Math.cos(a) * d, v = z + Math.sin(a) * d
      if (!own(u, v) || first.height(u, v) < 0.12 || !first.level(u, v, 0.24, 0.17) || !clear(u, v, 0.27) || ways.free(u, v) < 0.38) continue
      homes.push({ x: u, z: v, y: Math.max(0.12, first.height(u, v)), turn: 0.6 * (dice(i, seed) - 0.5) + (dice(i, seed + 3) > 0.6 ? Math.PI / 2 : 0), i, seed }); full.push([u, v, 0.36]); built++
    }
  })
  const plots = level(homes.map((h) => ({ x: h.x, z: h.z, y: h.y, r: 0.25, soft: 0.28 }))), land = read((y, x, z) => STRAIT(ways.bed(plots(flat(y, x, z), x, z), x, z), x, z))
  // Patches of colour that are larger than a triangle: a bog here, a slope of dwarf birch there.
  const drift = (x: number, z: number) => Math.sin(x * 0.9 + Math.sin(z * 0.7) * 1.7) * Math.sin(z * 1.1 - Math.sin(x * 0.6) * 1.3) + 0.45 * Math.sin(x * 2.7 + z * 1.9) * Math.sin(z * 3.1 - x)
  const mesh = land.build(kit, root, (m, steep, wobble, x, z) => {
    const y = land.height(x, z)
    if (!own(x, z)) return m > 900 ? '#d9dcd6' : steep > 1.3 ? '#a9aca2' : wobble > 0.5 ? '#bcbda9' : '#b5b7a3'
    if (y < 0.075) return '#b3ab93'
    if (m > 760 + 160 * wobble && x < -11) return '#f3f6f7'
    if (steep > 0.6 && ways.free(x, z) < 0.3) return '#8f8a76' // one bank, not a zigzag
    if (steep > 0.95) return wobble > 0.5 ? '#84807a' : '#77736e'
    // The further north, the barer. Inland it burns.
    const north = ramp(z, -4, -12), d = drift(x, z) + 0.7 * (wobble - 0.5) - 1.5 * north
    if (m > 520) return wobble > 0.6 ? '#a39a86' : wobble > 0.3 ? '#8f8b74' : '#a98f63'
    if (d > 0.62) return wobble > 0.5 ? '#b5523a' : '#a84a36'
    if (d > 0.22) return wobble > 0.5 ? '#c97f45' : '#bd7240'
    if (d > -0.25) return wobble > 0.5 ? '#d0a850' : '#c49a4c'
    if (d > -0.75) return wobble > 0.5 ? '#b3a146' : '#a3994a'
    return wobble > 0.6 ? '#9aa06a' : wobble > 0.25 ? '#8a9a5f' : '#9b9478'
  }, 0.2)
  // Only the border on land: not the narrow necks between two bays.
  const inland = (x: number, z: number) => Array.from({ length: 12 }, (_, i) => land.height(x + 0.6 * Math.cos(i * 0.524), z + 0.6 * Math.sin(i * 0.524))).every((h) => h > 0)
  // Nor where both sides are ours, and not on top of a road. Where a river is the border, the river says so.
  const divides = (x: number, z: number) => ways.free(x, z) > 0.14 && Array.from({ length: 12 }, (_, i): P2 => [x + Math.cos(i * 0.524), z + Math.sin(i * 0.524)]).filter(([u, v]) => !own(u, v) && land.height(u, v) > 0.05).length > 3
  const drawn = surface(mesh); settle(ways, drawn)
  draw(kit, root, { inside: (x, z) => land.out(x, z) < OVAL.r - 0.25 && inland(x, z) && divides(x, z) })

  const water = kit.water('#2b7ea6', '#86cfdb')
  pave(kit, root, ways, water, (x, z) => land.out(x, z) < OVAL.r - 0.1)
  // Lakes, large and small. There are tens of thousands of them, so nobody will miss a few.
  const lake = (lat: number, lon: number, w: number, d: number, seed: number, paint: Paint = water) => {
    const [x, z] = at(lat, lon), rim = Array.from({ length: 11 }, (_, i): P2 => { const a = (i / 11) * Math.PI * 2, r = 0.75 + 0.5 * dice(i, seed); return [x + Math.cos(a) * w * r, z + Math.sin(a) * d * r] }), y = Math.max(...rim.map(([a, b]) => drawn(a, b)), drawn(x, z))
    kit.area(root, paint, rim, { y: y - 0.05, h: 0.062 })
  }
  for (const [i, [a, b, w, d]] of LAKES.entries()) lake(a, b, w, d, i)
  const far = kit.water('#8fb4bf', '#b4ccd0') // Inari, over the border
  for (const [i, [a, b, w, d]] of ([[69.0, 27.75, 1.7, 1.1], [68.86, 28.25, 1.0, 0.8], [68.6, 27.2, 0.35, 0.2]] as number[][]).entries()) lake(a, b, w, d, i + 20, far)
  return { ...land, own, ways, homes, full, clear, drawn, water }
}
export type Ground = ReturnType<typeof makeGround>
/** The ground as it is drawn, in big triangles: a little above or below `height`. */
export function surface(mesh: T.Mesh) {
  const a = mesh.geometry.attributes.position.array, C = 0.3, W = 170, bins: number[][] = [], at = (v: number) => Math.floor(v / C) + W / 2
  for (let i = 0; i < a.length; i += 9) for (let u = at(Math.min(a[i], a[i + 3], a[i + 6])); u <= at(Math.max(a[i], a[i + 3], a[i + 6])); u++) for (let v = at(Math.min(a[i + 2], a[i + 5], a[i + 8])); v <= at(Math.max(a[i + 2], a[i + 5], a[i + 8])); v++) (bins[u * W + v] ??= []).push(i)
  return (x: number, z: number) => {
    for (const i of bins[at(x) * W + at(z)] ?? []) { const ax = a[i], az = a[i + 2], bx = a[i + 3], bz = a[i + 5], cx = a[i + 6], cz = a[i + 8], d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz), u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d, v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d; if (u > -1e-4 && v > -1e-4 && u + v < 1.0001) return u * a[i + 1] + v * a[i + 4] + (1 - u - v) * a[i + 7] }
    return 0
  }
}
