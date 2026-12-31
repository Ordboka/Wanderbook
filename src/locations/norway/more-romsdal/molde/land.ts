// The ground of Molde, from real heights. The town itself is to scale at 9 units to the kilometre. Further out the map is
// squeezed, so that the islands, the fjord and the mountains on the other side fit on the table. No direction is mirrored.
import { dice, lerp, ramp } from '@/engine/ease'
import type { Kit, P2 } from '@/engine/kit'
import type * as T from 'three'
import { readRelief, type ReliefData } from '@/engine/relief'
import { ground } from '../parts'
import data from './relief.json'

export const R = 21, AWAY = 167, SHORE = 5.5
/** Real ground in kilometres from the middle of town, already turned. */
const raw = readRelief(data as ReliefData, { perKm: 1, rise: 8, rim: 99, bank: 0.2, soft: 1, center: [62.7368, 7.158], away: AWAY })
/** [kilometres, units]: to scale in town, squeezed after that. To the south the empty fjord shrinks, and the islands keep their size. */
const across: P2[] = [[-9, -40], [-1.05, -9.45], [1.05, 9.45], [9, 40]], deep: P2[] = [[-9, -36], [-2.6, -12], [-1.7, -5.8], [-0.3, -2.7], [0.6, 5.4], [9, 35.6]]
const bend = (knots: P2[], v: number, from: 0 | 1) => { const to = from ? 0 : 1; let i = 1; while (i < knots.length - 1 && v > knots[i][from]) i++; const p = knots[i - 1], q = knots[i]; return lerp(p[to], q[to], (v - p[from]) / (q[from] - p[from])) }
const km = (x: number, z: number): P2 => [bend(across, x, 1), bend(deep, z - SHORE, 1)]
/** A real place, on the island. */
export const at = (lat: number, lon: number): P2 => { const [a, b] = raw.at(lat, lon); return [bend(across, a, 0), SHORE + bend(deep, b, 0)] }

// ---------- the other side of the fjord ----------
// The Romsdal Alps are 15 to 40 kilometres away. Here they stand in an arc at the edge of the table.
export interface Peak { x: number; z: number; y: number; w: number; seed: number }
const polar = (deg: number, d: number): P2 => [Math.sin((deg * Math.PI) / 180) * d, -Math.cos((deg * Math.PI) / 180) * d]
export const peaks: Peak[] = Array.from({ length: 25 }, (_, i) => {
  const deg = -60 + i * 5 + 2 * (dice(i, 4) - 0.5), row = i % 2, [x, z] = polar(deg, row ? 17.1 : 18.9), side = 1 - 0.45 * Math.abs(deg / 60) ** 3
  return { x, z, y: (row ? 2.1 : 3.3) * side * (0.8 + 0.5 * dice(i, 9)), w: row ? 2 : 2.6, seed: i }
})
/** Height of the far side, or less than nothing where the fjord is. */
function alps(x: number, z: number) {
  const d = Math.hypot(x, z), a = Math.atan2(x, -z), end = 1.13 - Math.abs(a)
  if (end < -0.1 || d < 13) return -1
  const s = Math.min(d - 14.3 - 0.5 * Math.sin(a * 7 + 1) - 0.35 * Math.sin(a * 17), end * 12)
  if (s < 0) return -1
  let y = 0.2 + 0.5 * ramp(s, 0, 2)
  for (const p of peaks) {
    const dx = x - p.x, dz = z - p.z, q = Math.hypot(dx, dz), t = Math.atan2(dz, dx), w = p.w * (1 + 0.2 * Math.sin(3 * t + p.seed * 2.3) + 0.12 * Math.sin(7 * t + p.seed))
    if (q < w) y = Math.max(y, 0.3 + p.y * (1 - q / w) ** 1.15)
  }
  return lerp(0.2, y, ramp(s, 0, 1.6))
}

// ---------- building sites ----------
/** A level site: [middle, half width, half depth, turn, height, how far the edge slopes]. */
export interface Pad { x: number; z: number; w: number; d: number; turn?: number; y: number; soft?: number }
export const pads: Pad[] = []
const pad = (p: Pad) => { pads.push(p); return p }
const [churchX, churchZ] = at(62.73828, 7.16053), [stadiumX, stadiumZ] = at(62.73335, 7.14809), [hotelX, hotelZ] = at(62.73323, 7.14398), [torgetX, torgetZ] = at(62.7372, 7.1592), [museumX, museumZ] = at(62.7396, 7.1495), [ferryX, ferryZ] = at(62.7371, 7.1692)
const rough = (x: number, z: number) => raw.height(...km(x, z))
export const birch = at(62.7401, 7.1277), varden = at(62.7483, 7.1262)
// Houses are bigger than life on a map like this, so a few neighbours have moved apart by the width of a garden.
export const site = {
  church: pad({ x: churchX - 0.55, z: churchZ - 0.02, w: 1.15, d: 0.42, y: 0.72, soft: 0.3 }),
  townhall: pad({ x: churchX + 1.35, z: churchZ - 0.1, w: 0.7, d: 0.49, y: 0.6, soft: 0.13 }),
  torget: pad({ x: torgetX, z: torgetZ - 0.55, w: 1.55, d: 0.68, y: 0.26, soft: 0.12 }),
  stadium: pad({ x: stadiumX, z: stadiumZ - 0.65, w: 1.4, d: 0.98, y: 0.26, soft: 0.15 }),
  hotel: pad({ x: hotelX + 0.45, z: hotelZ + 0.15, w: 0.85, d: 0.55, y: 0.26, soft: 0.15 }),
  museum: pad({ x: museumX, z: museumZ - 0.65, w: 1.45, d: 0.85, y: 0.92, soft: 0.4 }),
  ferry: pad({ x: ferryX, z: ferryZ - 0.45, w: 1.35, d: 0.42, y: 0.26, soft: 0.12 }),
  birch: pad({ x: birch[0], z: birch[1], w: 0.5, d: 0.5, y: 1.35, soft: 0.8 }),
  varden: pad({ x: varden[0], z: varden[1], w: 0.75, d: 0.4, y: 3.5, soft: 1 }),
  hut: pad({ x: 4.9, z: -3.6, w: 0.75, d: 0.45, y: 0.34, soft: 0.5 }), // on Hjertøya
  beach: pad({ x: 9.6, z: 4.95, w: 0.7, d: 0.32, y: 0.24, soft: 0.2 }),
  vestnes: pad({ x: 4.3, z: -13.65, w: 0.6, d: 0.4, y: 0.26, soft: 0.2 }), // the quay on the other side
  garden: pad({ x: -4.6, z: 12.4, w: 0.6, d: 0.5, y: rough(-4.6, 12.4), soft: 0.7 }),
}

function shape(_: number, x: number, z: number) {
  const [a, b] = km(x, z)
  let y = Math.max(raw.height(a, b), alps(x, z))
  for (const p of pads) {
    const c = Math.cos(p.turn ?? 0), s = Math.sin(p.turn ?? 0), u = Math.abs((x - p.x) * c - (z - p.z) * s) - p.w, v = Math.abs((x - p.x) * s + (z - p.z) * c) - p.d, e = u > 0 && v > 0 ? Math.hypot(u, v) : Math.max(u, v)
    y = lerp(p.y, y, ramp(e, 0, p.soft ?? 0.3))
  }
  return y
}
const land = readRelief(data as ReliefData, { perKm: 1, rise: 8, rim: R - 0.05, bank: 0.2, slope: 2.6, shape })
export const height = land.height, level = land.level

const near = ground({ fields: 130, trees: 330, rock: 480, snow: 2000, cliff: 1.6 })
export function build(kit: Kit, root: T.Object3D) {
  land.build(kit, root, (_, steep, wobble, x, z) => {
    if (alps(x, z) <= 0) { const [a, b] = km(x, z); return near(raw.metres(a, b), steep, wobble) }
    const y = height(x, z) + (wobble - 0.5) * 0.35
    if (y > 2.1 && steep < 3.2) return wobble > 0.5 ? '#f7fafc' : '#e9f0f5'
    if (y > 1.45) return wobble > 0.5 ? '#77808c' : '#8b929b'
    if (y > 1) return wobble > 0.5 ? '#7b8f70' : '#86937c'
    return y > 0.5 ? (wobble > 0.5 ? '#5f9657' : '#578c52') : '#8cbd68'
  }, 0.21)
}

// ---------- the streets, from the map ----------
/** Ten-thousandths of a degree north of 62.7 and east of 7. */
const street = (s: string) => s.split(' ').map((p) => { const [a, b] = p.split(',').map(Number); return at(62.7 + a / 1e4, 7 + b / 1e4) }).filter(([x, z]) => Math.hypot(x, z) < R - 0.4)
/** A few streets bend a little: round the squares and quays that are bigger than life here. */
const detour = (line: P2[], from: number, count: number, ...by: P2[]) => { line.splice(from, count, ...by); return line }
export const main = {
  storgata: detour(street('347,1120 347,1209 350,1265 350,1330 344,1390 342,1430 341,1480 342,1522 346,1541 359,1566 371,1580 374,1605 375,1627 375,1645 373,1664 372,1690 370,1739 371,1778 384,1815 390,1829 397,1890 398,1980 401,2050 405,2145 410,2250'), 7, 10, [3.95, 4.05], [3.2, 4.9], [2.77, 5.67], [1.7, 5.82], [0.4, 5.85], [-1.25, 5.86], [-2.3, 5.72], [-3.1, 5.55], [-3.95, 5.2], [-5.1, 4.92], [-6.3, 4.72], [-7.3, 4.2]),
  upper: street('350,1237 361,1236 372,1248 390,1288 393,1351 399,1399 399,1476 406,1532 417,1580 418,1624 430,1687 437,1780 442,1863 435,1956 451,2032 476,2212'),
  church: detour(street('350,1330 372,1320 388,1305 382,1353 382,1407 374,1433 365,1475 374,1525 384,1568 390,1593 390,1636 390,1661 383,1687 395,1715 388,1764 385,1799 384,1815'), 7, 4, [2.7, 6.55], [1.8, 6.98], [1.15, 7.4], [0.1, 7.47], [-1.5, 7.45], [-3.3, 7.3]),
}
const lane = [
  '439,1662 431,1607 431,1574 430,1522 419,1470', '375,1500 389,1545 406,1583 413,1600', '397,1923 383,1918 376,1862 372,1819',
  '391,1568 393,1586 398,1621 398,1669 404,1729 407,1817 418,1917 435,1956', '390,1286 393,1235 386,1181 362,1172 347,1165', '414,1779 415,1850 425,1869', '391,1331 375,1324 363,1269 350,1262',
  '366,1421 353,1388 352,1342', '435,1663 424,1598 417,1580', '448,1782 445,1787 440,1750 430,1692', '451,1738 471,1708 489,1700 512,1698', '448,1782 455,1832 461,1870 482,1894 541,2190', '441,2073 415,2015 398,1980', '396,1371 413,1384 411,1353 393,1351',
  '485,1883 481,1823 478,1804 448,1782', '458,2085 445,2054 417,2009', '492,2255 472,2148 457,2023 445,1994',
].map(street)
// Lanes that would end in a lawn go on to the next street.
lane[1].splice(0, 1, [3.55, 6.42], [3.35, 6.92], [2.6, 6.98], [1.7, 7.05], [1.2, 7.45]); lane[3].unshift([1.1, 7.9]); lane[2].push([-9.45, 3.95]); lane[7].push([10.4, 6.5])
export const lanes = lane
/** Up through the forest to the viewpoint. */
export const vardevegen = detour(street('418,1595 431,1574 446,1540 475,1500 500,1480 528,1590 519,1541 509,1387 499,1335 488,1300'), 4, 3, [0.4, 13.95], [-1.5, 14.2], [-2.5, 14.5], [-1.6, 14.85], [1, 14.98])
