// The real ground of Innlandet: valleys, lakes, rivers and railways. The map and its celebration both stand on it.
import * as T from 'three'
import { kept } from '@/engine/answers'
import { readBorder, rings, within } from '@/engine/border'
import { dice, lerp, part, ramp } from '@/engine/ease'
import type { Kit, P2, Paint } from '@/engine/kit'
import { readRelief, type ReliefData } from '@/engine/relief'
import border from './border.json'
import data from './relief.json'

export const RIM = 25
/** Lakes are left out of the height map, so here they are: how high they lie (km), and their shore as lat,lon pairs. From OpenStreetMap. */
const LAKES: Record<string, { level: number; shore: string }> = {
  mjosa: { level: 0.123, shore: '60.788,11.145 60.794,11.123 60.785,11.109 60.788,11.099 60.782,11.102 60.787,11.095 60.782,11.100 60.770,11.074 60.673,11.117 60.667,11.140 60.619,11.162 60.604,11.191 60.606,11.201 60.580,11.220 60.590,11.230 60.594,11.248 60.587,11.251 60.588,11.266 60.617,11.255 60.602,11.291 60.551,11.246 60.495,11.231 60.398,11.237 60.401,11.207 60.453,11.195 60.492,11.162 60.497,11.176 60.512,11.180 60.512,11.191 60.556,11.194 60.631,11.093 60.649,11.033 60.656,10.973 60.688,10.956 60.717,10.876 60.716,10.862 60.745,10.825 60.751,10.768 60.779,10.702 60.796,10.702 60.820,10.677 60.861,10.703 60.878,10.695 60.898,10.663 60.918,10.666 60.948,10.644 60.983,10.585 60.994,10.521 61.031,10.444 61.050,10.459 61.034,10.492 61.024,10.487 61.010,10.517 61.008,10.556 60.989,10.604 60.980,10.649 60.950,10.678 60.948,10.669 60.945,10.683 60.921,10.688 60.915,10.708 60.908,10.692 60.898,10.727 60.873,10.746 60.825,10.709 60.786,10.755 60.772,10.802 60.769,10.876 60.759,10.914 60.758,10.944 60.769,10.967 60.810,10.974 60.840,10.911 60.868,10.912 60.882,10.896 60.888,10.865 60.893,10.869 60.873,10.944 60.847,10.950 60.849,10.959 60.833,10.973 60.820,11.007 60.792,11.033 60.788,11.097 60.804,11.110 60.797,11.104 60.797,11.126' },
  femund: { level: 0.662, shore: '62.179,11.839 62.172,11.852 62.184,11.856 62.192,11.876 62.222,11.864 62.221,11.883 62.231,11.875 62.257,11.903 62.341,11.929 62.388,11.912 62.407,11.893 62.404,11.884 62.417,11.863 62.410,11.895 62.413,11.911 62.404,11.922 62.403,11.943 62.421,11.924 62.434,11.926 62.410,11.955 62.410,11.971 62.393,11.981 62.366,11.987 62.326,11.964 62.316,11.973 62.289,11.944 62.266,11.951 62.249,11.941 62.228,11.953 62.168,11.942 62.148,11.879 62.149,11.894 62.138,11.886 62.133,11.895 62.102,11.879 62.060,11.881 62.062,11.898 62.048,11.924 62.035,11.907 62.018,11.936 62.017,11.924 62.006,11.932 62.005,11.920 61.986,11.912 61.987,11.924 61.976,11.942 61.972,11.924 61.971,11.944 61.953,11.931 61.923,11.954 61.919,11.944 61.922,11.920 61.935,11.914 61.927,11.905 61.936,11.867 61.946,11.913 61.977,11.885 61.984,11.894 61.991,11.883 62.017,11.886 62.058,11.842 62.073,11.813 62.087,11.741 62.103,11.711 62.129,11.710 62.145,11.730 62.141,11.751 62.163,11.734 62.160,11.757 62.138,11.777 62.149,11.774 62.150,11.784 62.139,11.822 62.149,11.836 62.167,11.832 62.197,11.806 62.191,11.821 62.197,11.817 62.195,11.830' },
  randsfjord: { level: 0.134, shore: '60.526,10.294 60.570,10.290 60.596,10.303 60.599,10.321 60.622,10.347 60.660,10.334 60.691,10.307 60.724,10.250 60.752,10.239 60.756,10.234 60.748,10.239 60.746,10.226 60.777,10.236 60.775,10.219 60.790,10.193 60.791,10.145 60.797,10.127 60.812,10.119 60.802,10.134 60.806,10.133 60.797,10.181 60.803,10.196 60.799,10.224 60.779,10.244 60.761,10.234 60.721,10.283 60.708,10.328 60.694,10.346 60.620,10.367 60.591,10.337 60.525,10.320 60.525,10.366 60.516,10.402 60.492,10.434 60.482,10.430 60.491,10.437 60.468,10.458 60.469,10.467 60.452,10.444 60.433,10.441 60.426,10.480 60.421,10.453 60.408,10.432 60.353,10.415 60.313,10.376 60.288,10.395 60.283,10.413 60.272,10.403 60.269,10.415 60.249,10.422 60.235,10.367 60.248,10.390 60.263,10.387 60.281,10.362 60.332,10.344 60.341,10.360 60.374,10.354 60.431,10.391 60.491,10.393 60.510,10.364 60.520,10.287' },
  osen: { level: 0.437, shore: '61.233,11.828 61.242,11.814 61.246,11.743 61.254,11.748 61.245,11.776 61.247,11.801 61.253,11.806 61.264,11.791 61.267,11.766 61.311,11.729 61.299,11.754 61.298,11.796 61.275,11.811 61.266,11.836 61.230,11.883 61.196,11.884 61.133,11.973 61.108,11.990 61.107,11.972 61.133,11.956 61.181,11.873' },
  vaga: { level: 0.362, shore: '61.869,9.093 61.856,8.970 61.860,8.901 61.852,8.873 61.864,8.800 61.861,8.791 61.846,8.838 61.849,8.973 61.861,9.076 61.865,9.098' },
  tyin: { level: 1.083, shore: '61.277,8.150 61.278,8.133 61.305,8.175 61.304,8.209 61.308,8.222 61.318,8.218 61.314,8.231 61.321,8.244 61.335,8.247 61.351,8.218 61.356,8.254 61.331,8.277 61.304,8.270 61.275,8.225 61.235,8.252 61.231,8.235 61.239,8.216 61.280,8.198 61.283,8.175' },
  bygdin: { level: 1.057, shore: '61.379,8.350 61.354,8.441 61.357,8.589 61.341,8.727 61.322,8.764 61.328,8.797 61.319,8.764 61.317,8.795 61.310,8.765 61.318,8.743 61.329,8.746 61.329,8.627 61.342,8.603 61.339,8.468 61.345,8.456 61.349,8.406 61.372,8.340 61.372,8.301 61.380,8.303' },
  gjende: { level: 0.984, shore: '61.454,8.500 61.449,8.484 61.449,8.509 61.485,8.646 61.488,8.762 61.496,8.808 61.499,8.712 61.491,8.637' },
  storsjo: { level: 0.251, shore: '61.429,11.347 61.537,11.223 61.596,11.232 61.687,11.217 61.691,11.199 61.644,11.184 61.598,11.202 61.534,11.197 61.392,11.360' },
  odal: { level: 0.13, shore: '60.359,11.714 60.345,11.710 60.309,11.733 60.297,11.715 60.329,11.694 60.342,11.670 60.339,11.662 60.316,11.679 60.314,11.665 60.330,11.669 60.360,11.641 60.364,11.622 60.351,11.622 60.343,11.643 60.349,11.625 60.339,11.619 60.359,11.602 60.369,11.560 60.391,11.538 60.385,11.561 60.366,11.576 60.371,11.592 60.378,11.584 60.374,11.612 60.420,11.597 60.428,11.615 60.421,11.622 60.422,11.642 60.402,11.633 60.401,11.644 60.371,11.658 60.367,11.666 60.376,11.676 60.378,11.697' },
}
const pairs = (s: string) => s.split(' ').map((p) => p.split(',').map(Number) as [number, number])

/** From station to station, or down the river. In between they find the bottom of the valley by themselves. Outside the county they run on in grey. */
const ROUTES = {
  glomma: '62.72,11.75 62.66,11.55 62.57,11.36 62.41,11.0 62.275,10.78 62.107,10.63 61.9,10.68 61.73,10.83 61.57,11.05 61.35,11.23 61.135,11.365 60.88,11.555 60.675,11.83 60.61,12.01 60.46,12.05 60.33,12.03',
  lagen: '62.13,8.8 62.07,9.12 61.985,9.25 61.77,9.54 61.595,9.75 61.53,10.14 61.38,10.3 61.26,10.41 61.2,10.42',
  otta: '61.98,7.9 61.885,8.27 61.84,8.57 61.86,8.84',
  otta2: '61.865,9.05 61.83,9.3 61.77,9.54',
  trysil: '61.92,11.94 61.62,11.95 61.42,12.1 61.31,12.26 61.15,12.4 61.0,12.62 60.87,12.78 60.7,13.0 60.55,13.2',
  rena: '61.39,11.36 61.25,11.4 61.135,11.365',
  begna: '61.13,8.7 61.07,8.95 60.985,9.24 60.82,9.56 60.6,9.75 60.45,9.95 60.3,10.18 60.17,10.25 60.09,10.22',
  roros: '60.795,11.09 60.82,11.34 60.88,11.54 61.135,11.36 61.35,11.21 61.57,11.03 61.73,10.81 61.9,10.66 62.107,10.62 62.275,10.77 62.41,10.98 62.57,11.34 62.64,11.5',
  dovre: '59.95,10.95 60.15,11.17 60.33,11.27 60.5,11.31 60.62,11.33 60.72,11.24 60.795,11.09 60.83,11.0 60.9,10.85 61.0,10.66',
  rauma: '62.07,9.18 62.1,9.05 62.13,8.9 62.17,8.75',
  kongsvinger: '59.953,11.05 59.985,11.24',
  dovre2: '61.26,10.47 61.53,10.15 61.595,9.8 61.77,9.57 61.985,9.29 62.07,9.18 62.2,9.45 62.32,9.62 62.42,9.68 62.53,9.65',
} as const
/** How the Røros Line leaves Hamar. */
const TURN: P2[] = [[5.74, 7.27], [5.84, 7.38], [5.98, 7.47], [6.16, 7.48], [6.33, 7.39], [6.44, 7.22], [6.48, 7.0], [6.53, 6.76], [6.68, 6.46], [6.92, 6.23], [7.2, 6.05], [7.44, 5.84], [7.58, 5.6]]
/** The last stretch of some of them is squeezed in between the sights, so it is drawn by hand. */
const ENDS: Partial<Record<keyof typeof ROUTES, P2[]>> = {
  glomma: [[12.1, 13.9], [11.7, 14.45], [11.0, 14.68], [10.3, 14.72], [9.6, 14.7], [8.95, 14.98], [8.6, 15.6], [8.35, 16.4], [7.75, 17.4], [6.9, 18.6], [6.3, 20], [6.2, 21.6], [6.4, 23.2]],
  lagen: [[0.12, 0.9], [-0.02, 1.7], [0.12, 2.5], [0.6, 3.05], [0.95, 3.5]],
  dovre: [[2.15, 3.3], [1.85, 2.5], [1.72, 1.7], [1.35, 0.8]],
  kongsvinger: [[8.5, 18.9], [9.3, 17.9], [10.2, 17.3], [11.2, 17.1], [12.1, 17.1], [13.0, 17.12], [13.9, 17.2], [14.7, 17.45], [15.5, 17.95], [16.4, 18.7]],
}
/** Level ground for whatever stands on it: the middle, how wide, and how high if the hills around it should not decide. */
export const SPOT = {
  racer: [0.3, -13.15, 1.25, 1.02], birth: [7.85, 7.55, 1.05], farm: [10.35, 15.65, 1.0, 0.36], fun: [13.16, 18.88, 1.32], thing: [-3.95, -3.45, 1.1, 0.98], dry: [-16.9, -11.4, 1.0, 1.3], elk: [4.35, -7.85, 0.75, 0.72], mac: [6.1, -7.5, 0.72, 0.72],
  stop: [5.85, 0.75, 0.95, 0.56], sisters: [2.02, 12.05, 1.35, 0.74], fort: [13.25, 15.3, 1.1, 0.5], trysil: [12.79, -1.19, 1.75, 0.84], gran: [1.66, 13.55, 0.42, 0.66],
} satisfies Record<string, number[]>
/** The pages inside, on the same terms. */
const DOORS: [lat: number, lon: number, r: number, y?: number][] = [[61.12, 10.47, 0.62, 0.42], [61.5, 8.62, 1.0, 2.15], [60.95, 9.3, 0.62, 0.62], [62.23, 9.75, 0.6], [60.74, 12.2, 0.65]]
/** Where the torch goes in the celebration: from the forest in the south-east, up the long valley, over the mountains and across the frozen lake. No house or tree stands in its way. */
export const TRAIL: P2[] = [[14.4, 16.4], [14.35, 14.2], [13.3, 11.6], [12.3, 8.9], [11.8, 6.2], [11.6, 4.0], [11.9, 1.75], [10.2, 1.0], [8.35, -0.4], [7.2, -2.6], [6.6, -4.9], [5.75, -8.3], [4.2, -9.1], [2.0, -9.5], [0.2, -10.9], [-1.3, -12.6], [-2.7, -13.0], [-4.4, -12.5], [-6.1, -11.3], [-7.6, -10.2], [-9.1, -9.2], [-10.1, -7.4], [-10.6, -4.5], [-10.2, -1.9], [-9.4, 0.9], [-8.0, 2.7], [-6.1, 3.9], [-4.4, 5.0], [-2.4, 5.2], [-0.5, 6.4], [1.1, 7.6], [2.9, 8.2], [4.0, 7.5], [3.75, 6.2], [2.6, 5.05]]
/** The lawns around three of the sights. They lie on top of the ground, so the snow has to know about them. */
export const LAWNS: Record<'sisters' | 'fun' | 'thing', P2[]> = {
  sisters: [[-1.0, -0.95], [0.9, -1.0], [1.1, 0], [0.88, 1.0], [-0.92, 0.95]],
  fun: [[-0.95, -0.75], [0.95, -0.75], [1.05, 0.2], [0.8, 0.9], [-0.8, 0.9], [-1.05, 0.2]],
  thing: [[-0.95, -0.7], [0.95, -0.7], [1.05, 0.3], [0.7, 0.9], [-0.7, 0.9], [-1.05, 0.3]],
}
/** Three old mounds behind the idol: x, z and how big. */
export const MOUNDS = [[-0.75, -0.62, 0.3], [0.05, -0.85, 0.36], [0.85, -0.55, 0.26]] as const
/** Room for those who come to watch: the bowl for the flame, the judges, and an elk. */
export const STAGE = { bowl: [-1.35, 3.9], jury: [[-3.6, 6.9], [-5.4, 6.9], [-7.2, 6.8], [-9.0, 6.6]], elk: [-11.8, 6.2] } satisfies { bowl: P2; jury: P2[]; elk: P2 }

export interface Way { name: string; wide: number; rail: boolean; pts: { x: number; z: number; y: number; dx: number; dz: number }[]; long: number; /** Where it is after `d` units, and where it is going. */ at(d: number): { x: number; y: number; z: number; dx: number; dz: number } }
export interface Home { x: number; z: number; y: number; turn: number; i: number }
/** Red barns and white houses: the village, and how many. */
const VILLAGES: [lat: number, lon: number, n: number][] = [[60.8, 11.2, 9], [60.79, 10.66, 7], [60.67, 10.75, 5], [60.89, 11.5, 6], [60.2, 11.93, 4], [60.4, 11.75, 3], [60.46, 12.13, 4], [60.62, 11.98, 4], [60.7, 11.72, 3], [61.14, 11.42, 3], [61.57, 11.1, 3], [61.31, 12.36, 5], [62.28, 10.86, 5], [62.41, 11.06, 3], [62.1, 10.76, 3], [61.88, 9.15, 3], [61.74, 9.72, 4], [61.62, 9.68, 3], [61.53, 10.3, 3], [62.12, 9.05, 4], [61.84, 8.62, 3], [60.98, 9.12, 4], [60.8, 9.45, 3], [60.72, 11.05, 4], [60.6, 11.45, 4], [60.7, 10.6, 4], [60.42, 10.55, 3], [60.84, 10.08, 3], [61.42, 11.0, 2], [60.95, 11.2, 3]]

export const ground = kept(make)
const spotOf = (s: readonly number[]) => ({ x: s[0], z: s[1], r: s[2], y: s[3] })

function make() {
  const look = { perKm: 0.135, rise: 1.2, rim: RIM - 0.05, bank: 0.1, soft: 0 }, raw = readRelief(data as ReliefData, look)
  const lakes = Object.values(LAKES).map(({ level, shore }) => {
    const ring = pairs(shore).map(([a, b]): P2 => raw.at(a, b)), xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1])
    return { ring, y: look.bank + level * look.rise - 0.05, x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs) }
  })
  /** How far from the shore; below zero is in the water. */
  const off = (l: (typeof lakes)[number], x: number, z: number) => {
    let d = 9
    for (let i = 0, j = l.ring.length - 1; i < l.ring.length; j = i++) { const [ax, az] = l.ring[j], dx = l.ring[i][0] - ax, dz = l.ring[i][1] - az, t = part((x - ax) * dx + (z - az) * dz, 0, dx * dx + dz * dz || 1); d = Math.min(d, Math.hypot(x - ax - t * dx, z - az - t * dz)) }
    return within(l.ring, x, z) ? -d : d
  }
  const near = (x: number, z: number, r = 0.6) => { for (const l of lakes) if (x > l.x0 - r && x < l.x1 + r && z > l.z0 - r && z < l.z1 + r) { const d = off(l, x, z); if (d < r) return { l, d } } }
  const GORGE = raw.at(61.96, 11.03)

  // ---------- the ground, one layer at a time: level spots, the gorge, what is laid through it, the houses, and the lakes ----------
  const flats: { x: number; z: number; r: number; y: number }[] = [], ways: Way[] = [], homes: Home[] = [], CELL = 0.5, key = (x: number, z: number) => Math.floor(x / CELL) * 4096 + Math.floor(z / CELL)
  const beds = new Map<number, [way: Way, i: number][]>(), plots = new Map<number, Home[]>(), file = <V>(m: Map<number, V[]>, x: number, z: number, r: number, v: V) => { const n = Math.ceil(r / CELL); for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const k = key(x + i * CELL, z + j * CELL), l = m.get(k); if (l) l.push(v); else m.set(k, [v]) } }
  const SOFT = 0.42, half = (w: Way) => w.wide / 2 + (w.rail ? 0.13 : 0.15)
  const land = readRelief(data as ReliefData, { ...look, shape(y, x, z) {
    // A place to stand for the things that need level ground.
    for (const f of flats) { const d = Math.hypot(x - f.x, z - f.z); if (d < f.r + 0.7) y = lerp(f.y, y, ramp(d, f.r, f.r + 0.7)) }
    // Jutulhogget is narrower than one square of the height map, so somebody has to cut it by hand. Again.
    const u = (x - GORGE[0]) / 1.5, v = z - GORGE[1] - 0.16 * Math.sin(x * 2.4); if (Math.abs(u) < 1.3) y = lerp(Math.min(y, 0.3), y + 0.16 * (1 - ramp(Math.abs(v), 0.3, 0.9)) * (1 - ramp(Math.abs(u), 0.9, 1.3)), Math.max(ramp(Math.abs(v), 0.2, 0.42), ramp(Math.abs(u), 1.05, 1.3)))
    const bed = beds.get(key(x, z))
    if (bed) {
      const close = new Map<Way, [d: number, y: number]>()
      for (const [w, i] of bed) { const p = w.pts[i], d = Math.hypot(x - p.x, z - p.z); if (d < (close.get(w)?.[0] ?? 9)) close.set(w, [d, p.y]) }
      for (const [w, [d, h]] of [...close].sort((a, b) => b[1][0] - a[1][0])) { const r = half(w); if (d < r + SOFT) y = lerp(h, y, ramp(d, r, r + SOFT)) }
    }
    for (const h of plots.get(key(x, z)) ?? []) { const d = Math.hypot(x - h.x, z - h.z); if (d < 0.5) y = lerp(h.y, y, ramp(d, 0.23, 0.5)) }
    const n = near(x, z)
    if (n) y = n.d < 0.03 ? n.l.y - 0.14 : lerp(Math.max(n.l.y + 0.05, Math.min(y, n.l.y + 0.12)), Math.max(y, n.l.y + 0.05), ramp(n.d, 0.1, 0.6))
    return y
  } })
  const { own: exact, draw } = readBorder(border, land), { height } = land
  // The border is long, and every triangle asks which side it is on. Squares without a border nearby need to ask only once.
  const cell = (x: number, z: number) => `${Math.floor(x / CELL)},${Math.floor(z / CELL)}`, edge = new Set<string>(), sides = new Map<string, boolean>()
  for (const ring of rings(border, land.at)) ring.forEach(([bx, bz], i) => {
    const [ax, az] = ring.at(i - 1)!, n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.2) || 1
    for (let k = 0; k <= n; k++) for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) edge.add(cell(ax + ((bx - ax) * k) / n + u * CELL, az + ((bz - az) * k) / n + v * CELL))
  })
  const own = (x: number, z: number) => {
    const id = cell(x, z); if (edge.has(id)) return exact(x, z)
    let mine = sides.get(id); if (mine === undefined) sides.set(id, (mine = exact(x, z))); return mine
  }
  const inside = (x: number, z: number) => Math.hypot(x, z) < RIM - 0.25
  /** Ground that is not lake. */
  const dry = (x: number, z: number, r = 0.15) => !near(x, z, r)

  // ---------- rivers and railways ----------
  /** A line through real places that keeps to the lowest ground on the way. */
  const valley = (name: keyof typeof ROUTES): P2[] => {
    const p = pairs(ROUTES[name]).map(([a, b]) => land.at(a, b)), out: P2[] = []
    for (let i = 1; i < p.length; i++) {
      const [a, b] = [p[i - 1], p[i]], dx = b[0] - a[0], dz = b[1] - a[1], long = Math.hypot(dx, dz), n = Math.max(1, Math.round(long / 0.7)), nx = -dz / long, nz = dx / long
      for (let k = i > 1 ? 1 : 0; k <= n; k++) {
        const x = a[0] + (dx * k) / n, z = a[1] + (dz * k) / n; let best = 0, low = 99
        for (let s = -0.55; s <= 0.55; s += 0.11) { const h = height(x + nx * s, z + nz * s) + Math.abs(s) * 0.12; if (h < low) { low = h; best = s } }
        out.push([x + nx * best, z + nz * best])
      }
    }
    const all = name === 'dovre' ? [...out, ...ENDS.dovre!, ...valley('dovre2')] : [...out, ...(ENDS[name] ?? [])]
    return all.map((v, i) => (i && i < all.length - 1 ? [(all[i - 1][0] + 2 * v[0] + all[i + 1][0]) / 4, (all[i - 1][1] + 2 * v[1] + all[i + 1][1]) / 4] as P2 : v))
  }
  const STEP = 0.1, even = (line: P2[], step: number): P2[] => { const c = new T.CatmullRomCurve3(line.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal'); c.arcLengthDivisions = 800; return c.getSpacedPoints(Math.round(c.getLength() / step)).map((p): P2 => [p.x, p.z]) }
  /** What a line has to go around. The gorge is dry, so it is not one of them. */
  const around = [...Object.entries(SPOT).filter(([k]) => k !== 'gran' && k !== 'mac').map(([k, s]) => ({ ...spotOf(s), r: s[2] + (k === 'trysil' ? 0.2 : k === 'stop' ? -0.1 : 0.12) })), ...DOORS.map(([a, b, r], i) => { const [x, z] = land.at(a, b); return { x, z, r: r + (i ? 0.12 : 0.36) } })] // the ski jump at Lillehammer leans out over its plot
  /** Where the railways cross the river they follow, going upstream. */
  const CROSSINGS = { glomma: [[61.26, 11.319]], lagen: [[61.214, 10.438], [61.519, 10.142], [61.695, 9.5485], [61.958, 9.2655]] }
  /** Bends a line out of the way of sights, lakes, and the river next to it, which is on one side until the first bridge. */
  const bend = (line: P2[], wide: number, rail: boolean, beside?: { way: Way; side: 1 | -1 }) => {
    let p = even(line, 0.25)
    const nearest = (pts: { x: number; z: number }[], x: number, z: number) => pts.reduce((m, o, i) => (Math.hypot(x - o.x, z - o.z) < Math.hypot(x - pts[m].x, z - pts[m].z) ? i : m), 0), bridges = beside ? CROSSINGS[beside.way.name as keyof typeof CROSSINGS].map(([a, b]) => nearest(beside.way.pts, ...land.at(a, b))) : []
    for (let n = 0; n < 60; n++) {
      p = p.map(([x, z], i): P2 => {
        if (!i || i === p.length - 1) return [x, z]
        for (const c of around) { const dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz), r = c.r + wide / 2; if (d < r && d > 0.001) { x += (dx / d) * (r - d); z += (dz / d) * (r - d) } }
        if (beside) {
          const k = nearest(beside.way.pts, x, z), q = beside.way.pts[k], best = Math.hypot(x - q.x, z - q.z), side = beside.side * (bridges.filter((b) => b > k).length % 2 ? -1 : 1)
          const s = ((x - q.x) * -q.dz + (z - q.z) * q.dx) * side; if (best < 1 && s < 0.36 && !bridges.some((b) => Math.abs(b - k) < 4)) { x += -q.dz * side * (0.36 - s); z += q.dx * side * (0.36 - s) }
        }
        if (rail) { const l = near(x, z, 0.26); if (l) { const dx = off(l.l, x + 0.02, z) - off(l.l, x - 0.02, z), dz = off(l.l, x, z + 0.02) - off(l.l, x, z - 0.02), q = Math.hypot(dx, dz) || 1; x += (dx / q) * (0.26 - l.d); z += (dz / q) * (0.26 - l.d) } }
        return [x, z]
      })
      p = p.map((v, i): P2 => (i && i < p.length - 1 ? [v[0] / 2 + (p[i - 1][0] + p[i + 1][0]) / 4, v[1] / 2 + (p[i - 1][1] + p[i + 1][1]) / 4] : v))
    }
    return even(p, STEP).filter(([x, z]) => Math.hypot(x, z) < RIM - 1.2)
  }
  const lay = (name: string, line: P2[], wide: number, rail: boolean) => {
    const n = line.length - 1, dirs = line.map((_, i): P2 => { const a = line[Math.max(0, i - 1)], b = line[Math.min(n, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d] })
    let hs = line.map(([x, z]) => { const l = near(x, z, 0.05); return l && l.d < 0.02 ? l.l.y : height(x, z) })
    // The rivers are a little lower than the lakes and the land around them, and water never runs uphill.
    if (!rail) for (let i = 1; i <= n; i++) hs[i] = Math.min(hs[i], hs[i - 1])
    const reach = rail ? 9 : 6, soft = (a: number[]) => a.map((_, i) => { let s = 0, w = 0; for (let k = -reach; k <= reach; k++) { const g = reach + 1 - Math.abs(k); s += a[Math.min(n, Math.max(0, i + k))] * g; w += g } return s / w })
    hs = soft(rail ? soft(hs) : hs)
    if (rail) hs = soft(hs.map((h, i) => { let y = h; for (const w of ways) for (const q of w.pts) { const d = Math.hypot(q.x - line[i][0], q.z - line[i][1]); if (d < 0.7) y = w.rail ? (d < 0.3 ? q.y : y) : Math.max(q.y + 0.03, Math.min(y, q.y + 0.12)) } return y }))
    if (name === 'rauma') { const [x, z] = line[0], from = ways.find((w) => w.name === 'dovre')!.pts.reduce((m, p) => (Math.hypot(p.x - x, p.z - z) < Math.hypot(m.x - x, m.z - z) ? p : m)); hs = hs.map((h, i) => lerp(from.y, h, Math.min(1, Math.max(0, i - 3) / 12))) }
    const pts = line.map(([x, z], i) => { const l = rail ? undefined : near(x, z, 0.08); return { x, z, y: l ? l.l.y - 0.05 : Math.max(0.1, hs[i]), dx: dirs[i][0], dz: dirs[i][1] } }), long = n * STEP
    const way: Way = { name, wide, rail, pts, long, at(d) { const k = Math.min(n - 0.001, Math.max(0, (d / long) * n)), i = Math.floor(k), f = k - i, a = pts[i], b = pts[i + 1]; return { x: lerp(a.x, b.x, f), y: lerp(a.y, b.y, f), z: lerp(a.z, b.z, f), dx: lerp(a.dx, b.dx, f), dz: lerp(a.dz, b.dz, f) } } }
    return way
  }
  const lines = (Object.keys(ROUTES) as (keyof typeof ROUTES)[]).filter((k) => k !== 'dovre2').sort((a, b) => +(a === 'roros') - +(b === 'roros')).map((k) => [k, valley(k)] as const) // the Røros Line begins on the rails of the Dovre Line
  for (const s of Object.values(SPOT)) flats.push({ x: s[0], z: s[1], r: s[2], y: (s as number[])[3] ?? height(s[0], s[1]) })
  for (const [a, b, r, y] of DOORS) { const [x, z] = land.at(a, b); flats.push({ x, z, r, y: y ?? height(x, z) }) }
  for (const [k, line] of lines) {
    const rail = k === 'roros' || k === 'dovre' || k === 'rauma' || k === 'kongsvinger', wide = rail ? 0.14 : k === 'glomma' ? 0.2 : 0.14, by = (n: string) => ways.find((w) => w.name === n)!
    if (k === 'rauma' || k === 'kongsvinger') { const [x, z] = line[0], { pts } = by('dovre'), q = pts.reduce((m, p) => (Math.hypot(p.x - x, p.z - z) < Math.hypot(m.x - x, m.z - z) ? p : m)); line[0] = [q.x, q.z] } // they leave from the Dovre Line
    let way = bend(line, wide, rail, k === 'roros' ? { way: by('glomma'), side: 1 } : k === 'dovre' || k === 'rauma' ? { way: by('lagen'), side: -1 } : undefined)
    // From Hamar it sets out on the rails of the Dovre Line, back the way the trains from Oslo come, and then turns off.
    if (k === 'roros') { const { pts } = by('dovre'), [x, z] = TURN[0], q = pts.reduce((m, p) => (Math.hypot(p.x - x, p.z - z) < Math.hypot(m.x - x, m.z - z) ? p : m)), [u, v] = TURN.at(-1)!; way = even([[q.x, q.z], ...TURN.slice(1), ...way.slice(way.findIndex((p) => Math.hypot(p[0] - u, p[1] - v) < 0.4) + 6)], STEP) }
    ways.push(lay(k, way, wide, rail))
  }
  for (const w of ways) w.pts.forEach((p, i) => file(beds, p.x, p.z, half(w) + SOFT, [w, i]))
  /** How far to the nearest track or river. */
  const clear = (x: number, z: number) => { let best = 9; for (const w of ways) for (let i = 0; i < w.pts.length; i += 2) best = Math.min(best, Math.hypot(x - w.pts[i].x, z - w.pts[i].z) - w.wide / 2); return best }
  const trail = even(TRAIL, 0.15), relay = [0, 3, 8, 20, 24, 28, 34].map((i) => TRAIL[i]), stage: P2[] = [STAGE.bowl, ...STAGE.jury, STAGE.elk]
  /** Taken by a sight and the houses that belong to it, a page, or the people of the celebration. */
  const reserved = (x: number, z: number, r: number) => flats.some((f) => Math.hypot(x - f.x, z - f.z) < f.r + r) || (Math.abs(x - GORGE[0]) < 1.9 + r && Math.abs(z - GORGE[1]) < 0.7 + r) || trail.some(([a, b]) => Math.hypot(x - a, z - b) < 0.5 + r) || relay.some(([a, b]) => Math.hypot(x - a, z - b) < 0.85 + r) || (x > 4.2 - r && x < 6.7 + r && z > -8 && z < -6.3 + r) || Math.hypot(x - 12.85, z - 16.85) < 0.6 + r || [[12.95, 0.85, 0.5], [13.95, 0.45, 0.35], [11.2, -0.2, 0.26], [11.6, 0.2, 0.26], [14.2, 0.1, 0.26], [6.2, 1.5, 0.42], [7.55, 6.3, 0.34]].some(([a, b, d]) => Math.hypot(x - a, z - b) < d + r) || stage.some(([a, b]) => Math.hypot(x - a, z - b) < 0.62 + r)

  // ---------- the houses find a place each ----------
  const round = (x: number, z: number, r: number) => [0, 1, 2, 3, 4, 5, 6, 7].map((k) => height(x + r * Math.cos(k * 0.785), z + r * Math.sin(k * 0.785)))
  for (const [lat, lon, n] of VILLAGES) { const [vx, vz] = land.at(lat, lon); for (let i = 0, built = 0; i < 150 && built < n; i++) {
    const a = i * 2.4 + lat, d = 0.27 * Math.sqrt(i * 1.3), x = vx + Math.cos(a) * d, z = vz + Math.sin(a) * d
    if (reserved(x, z, 0.24) || !own(x, z) || clear(x, z) < 0.34 || !dry(x, z, 0.28) || !inside(x, z) || homes.some((h) => Math.hypot(h.x - x, h.z - z) < 0.68)) continue
    const hs = round(x, z, 0.24); if (Math.max(...hs) - Math.min(...hs) > 0.3) continue
    homes.push({ x, z, y: hs.reduce((s, v) => s + v, 0) / 8, turn: dice(i, lat) * 3, i: i + built }); built++
  } }
  for (const h of homes) file(plots, h.x, h.z, 0.5, h)
  // Houses that stand close share the slope between them, so ask the finished ground. One that cannot stand level is not built.
  for (let i = homes.length - 1; i >= 0; i--) { const h = homes[i]; h.y = height(h.x, h.z); if (round(h.x, h.z, 0.2).some((y) => Math.abs(y - h.y) > 0.08)) homes.splice(i, 1) }

  // ---------- the ground as it is drawn: flat triangles between the points that were measured ----------
  let skin: T.BufferGeometry | undefined, drawn = height
  const cover = (g: T.BufferGeometry) => { skin = g; drawn = surface(g, height) }, floor = (x: number, z: number) => drawn(x, z)
  return { ...land, /** Tell it what the ground looks like once it is built. */ cover, floor, get skin() { return skin }, /** Is it winter? The celebration says so. */ winter: () => false as boolean, own, draw, inside, dry, near, lakes, ways: Object.fromEntries(ways.map((w) => [w.name, w])) as Record<Exclude<keyof typeof ROUTES, 'dovre2'>, Way>, clear, reserved, homes, gorge: GORGE, /** True on the walls and the floor of the gorge. */ rock: (x: number, z: number) => Math.abs(x - GORGE[0]) < 1.75 && Math.abs(z - GORGE[1] - 0.16 * Math.sin(x * 2.4)) < 0.4, /** Where a sight stands. */ spot(k: keyof typeof SPOT) { const [x, z] = SPOT[k]; return { x, y: height(x, z), z } } }
}

/** How high a mesh of loose triangles is at a spot, for whoever stands on it. */
export function surface(g: T.BufferGeometry, beside: (x: number, z: number) => number) {
  const S = 0.25, tiles = new Map<number, number[]>(), p = g.getAttribute('position').array
  for (let i = 0; i < p.length; i += 9) { const xs = [p[i], p[i + 3], p[i + 6]], zs = [p[i + 2], p[i + 5], p[i + 8]]; for (let a = Math.floor(Math.min(...xs) / S); a <= Math.floor(Math.max(...xs) / S); a++) for (let b = Math.floor(Math.min(...zs) / S); b <= Math.floor(Math.max(...zs) / S); b++) { const k = a * 4096 + b, l = tiles.get(k); if (l) l.push(i); else tiles.set(k, [i]) } }
  return (x: number, z: number) => {
    for (const i of tiles.get(Math.floor(x / S) * 4096 + Math.floor(z / S)) ?? []) {
      const ax = p[i], az = p[i + 2], bx = p[i + 3] - ax, bz = p[i + 5] - az, cx = p[i + 6] - ax, cz = p[i + 8] - az, d = bx * cz - cx * bz, u = ((x - ax) * cz - cx * (z - az)) / d, v = (bx * (z - az) - (x - ax) * bz) / d
      if (u >= -0.001 && v >= -0.001 && u + v <= 1.002) return p[i + 1] + u * (p[i + 4] - p[i + 1]) + v * (p[i + 7] - p[i + 1])
    }
    return beside(x, z)
  }
}

/** The surface of a river or a track: level from side to side, and never under the ground. In grey where it is not ours. */
export function ribbon(kit: Kit, p: T.Object3D, colors: [ours: Paint, theirs: Paint], way: Way, { wide = way.wide, over = 0.02 } = {}) {
  const { floor, own, near } = ground(), pts = way.pts, n = pts.length - 1, side = (i: number, o: number): P2 => [pts[i].x - pts[i].dz * o, pts[i].z + pts[i].dx * o]
  const low = pts.map((q, i) => { const l = way.rail ? undefined : near(q.x, q.z, 0.08); return l ? q.y : Math.max(q.y, ...[-1, 0, 1].map((k) => floor(...side(i, (k * way.wide) / 2)) + 0.008)) })
  const top = low.map((_, i) => Math.max(...low.slice(Math.max(0, i - 2), i + 3))), ys = low.map((y, i) => { const s = top.slice(Math.max(0, i - 3), i + 4); return Math.max(y, s.reduce((a, b) => a + b, 0) / s.length) + over }), ours = pts.map((q) => own(q.x, q.z)), out: T.Mesh[] = []
  for (const mine of [true, false]) {
    const pos: number[] = [], ix: number[] = []; pts.forEach((_, i) => { for (const s of [-1, 1]) { const [x, z] = side(i, (s * wide) / 2); pos.push(x, ys[i], z) } if (i < n && ours[i] === mine) { const k = i * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2) } })
    if (!ix.length) continue
    const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setIndex(ix); g.computeVertexNormals(); out.push(kit.mesh(p, g, colors[mine ? 0 : 1]))
  }
  return { meshes: out, ys }
}

/** Early autumn inland: yellow stubble in the valleys, dark forest, rust-red heath above the trees, and the first snow. */
export const autumn = (m: number, steep: number, wobble: number, mine: boolean, x: number, z: number) => {
  // Patches, not confetti: the colour follows slow waves over the land, and the dice only stir it a little.
  const k = 0.5 + 0.22 * Math.sin(x * 1.7 + 2 * Math.sin(z * 0.9)) + 0.2 * Math.sin(z * 2.3 + x * 0.8) + 0.3 * (wobble - 0.5), pick = (...c: string[]) => c[Math.min(c.length - 1, Math.max(0, Math.floor(k * c.length)))]
  if (!mine) return m > 1400 ? '#d3d9d6' : pick('#adb3a4', '#b2b8a8', '#b7bdac')
  if (m > 1560 + k * 260) return '#f7fafb'
  if (steep > 2 && m > 500) return pick('#7d7d7d', '#8a8883')
  if (m > 1250 + k * 160) return pick('#958c82', '#a08a72', '#a78a68')
  if (m > 880 + k * 90) return pick('#a8693f', '#b27646', '#b8834b', '#b98f52')
  if (m > 660) return pick('#7c9150', '#94964e', '#a99a4c')
  if (m > 250) return pick('#5f874a', '#678e4c', '#71964f', '#86a04f')
  return pick('#8fb158', '#a3b95c', '#c9bd62', '#dcc56b')
}
