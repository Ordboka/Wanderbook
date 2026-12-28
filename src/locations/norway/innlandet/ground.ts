// The real ground of Innlandet: valleys, lakes, rivers and railways. The map and its celebration both stand on it.
import type * as T from 'three'
import { readBorder, rings, within } from '@/engine/border'
import { lerp, part, ramp } from '@/engine/ease'
import type { Kit, P2, Paint } from '@/engine/kit'
import { readRelief, type ReliefData } from '@/engine/relief'
import border from './border.json'
import data from './relief.json'

export const RIM = 25
/** Lakes are left out of the height map, so here they are: how high they lie (km), and their shore as lat,lon pairs. From OpenStreetMap. */
const LAKES: Record<string, { level: number; shore: string }> = {
  mjosa: { level: 0.123, shore: '60.788,11.145 60.794,11.123 60.785,11.109 60.788,11.099 60.782,11.102 60.787,11.095 60.782,11.100 60.770,11.074 60.673,11.117 60.667,11.140 60.619,11.162 60.604,11.191 60.606,11.201 60.580,11.220 60.590,11.230 60.594,11.248 60.587,11.251 60.588,11.266 60.617,11.255 60.602,11.291 60.551,11.246 60.495,11.231 60.398,11.237 60.401,11.207 60.453,11.195 60.492,11.162 60.497,11.176 60.512,11.180 60.512,11.191 60.556,11.194 60.631,11.093 60.649,11.033 60.656,10.973 60.688,10.956 60.717,10.876 60.716,10.862 60.745,10.825 60.751,10.768 60.779,10.702 60.796,10.702 60.820,10.677 60.861,10.703 60.878,10.695 60.898,10.663 60.918,10.666 60.948,10.644 60.983,10.585 60.994,10.521 61.031,10.444 61.079,10.430 61.114,10.445 61.098,10.465 61.050,10.459 61.034,10.492 61.024,10.487 61.010,10.517 61.008,10.556 60.989,10.604 60.980,10.649 60.950,10.678 60.948,10.669 60.945,10.683 60.921,10.688 60.915,10.708 60.908,10.692 60.898,10.727 60.873,10.746 60.825,10.709 60.786,10.755 60.772,10.802 60.769,10.876 60.759,10.914 60.758,10.944 60.769,10.967 60.810,10.974 60.840,10.911 60.868,10.912 60.882,10.896 60.888,10.865 60.893,10.869 60.873,10.944 60.847,10.950 60.849,10.959 60.833,10.973 60.820,11.007 60.792,11.033 60.788,11.097 60.804,11.110 60.797,11.104 60.797,11.126' },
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

/** From station to station, or down the river. In between they find the bottom of the valley by themselves. */
export const ROUTES = {
  glomma: '62.57,11.36 62.41,11.0 62.275,10.78 62.107,10.63 61.9,10.68 61.73,10.83 61.57,11.05 61.35,11.23 61.135,11.365 60.88,11.555 60.675,11.83 60.61,12.01 60.46,12.05 60.3,12.03 60.19,11.99 60.23,11.8 60.25,11.68 60.12,11.47',
  lagen: '62.13,8.8 62.07,9.12 61.985,9.25 61.77,9.54 61.595,9.75 61.53,10.14 61.38,10.3 61.26,10.41 61.11,10.45',
  otta: '61.98,7.9 61.885,8.27 61.84,8.57 61.86,8.84',
  otta2: '61.865,9.05 61.83,9.3 61.77,9.54',
  trysil: '61.92,11.94 61.62,11.95 61.42,12.1 61.31,12.26 61.15,12.4 61.0,12.62',
  rena: '61.39,11.36 61.25,11.4 61.135,11.365',
  begna: '61.13,8.7 61.07,8.95 60.985,9.24 60.82,9.56 60.6,9.75',
} as const
export const RAILS = {
  roros: '60.795,11.07 60.82,11.34 60.88,11.54 61.135,11.36 61.35,11.21 61.57,11.03 61.73,10.81 61.9,10.66 62.107,10.62 62.275,10.77 62.41,10.98 62.57,11.34',
  dovre: '60.82,11.05 60.9,10.85 61.0,10.6 61.11,10.47 61.26,10.42 61.53,10.13 61.595,9.77 61.77,9.55 61.985,9.27 62.07,9.13 62.23,9.55',
} as const

type Land = ReturnType<typeof make>
let made: Land | undefined
export const ground = () => (made ??= make())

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
  const flats: { x: number; z: number; r: number; y: number }[] = []
  const land = readRelief(data as ReliefData, { ...look, shape(y, x, z) {
    // A place to stand for the things that need level ground.
    for (const f of flats) y = lerp(f.y, y, ramp(Math.hypot(x - f.x, z - f.z), f.r, f.r + 0.6))
    // Jutulhogget is narrower than one square of the height map, so somebody has to cut it by hand. Again.
    const u = (x - GORGE[0]) / 1.5, v = z - GORGE[1] - 0.16 * Math.sin(x * 2.4); if (Math.abs(u) < 1.3) y = lerp(Math.min(y, 0.3), y + 0.16 * (1 - ramp(Math.abs(v), 0.3, 0.9)) * (1 - ramp(Math.abs(u), 0.9, 1.3)), Math.max(ramp(Math.abs(v), 0.2, 0.42), ramp(Math.abs(u), 1.05, 1.3)))
    const n = near(x, z)
    if (n) y = n.d < 0.03 ? n.l.y - 0.14 : lerp(Math.max(n.l.y + 0.05, Math.min(y, n.l.y + 0.12)), Math.max(y, n.l.y + 0.05), ramp(n.d, 0.1, 0.6))
    return y
  } })
  const { own: exact, draw } = readBorder(border, land), { height } = land
  // The border is long, and every triangle asks which side it is on. Squares without a border nearby need to ask only once.
  const CELL = 0.5, cell = (x: number, z: number) => `${Math.floor(x / CELL)},${Math.floor(z / CELL)}`, edge = new Set<string>(), sides = new Map<string, boolean>()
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
  /** The ground, or a low bridge where a railway has to cross the end of a lake. */
  const deck = (x: number, z: number) => { const n = near(x, z, 0.1); return Math.max(height(x, z), n ? n.l.y + 0.03 : -9) }
  /** A line through real places that keeps to the lowest ground on the way, `aside` of it. */
  const valley = (route: string, aside = 0): P2[] => {
    const p = pairs(route).map(([a, b]) => land.at(a, b)), out: P2[] = []
    for (let i = 1; i < p.length; i++) {
      const [a, b] = [p[i - 1], p[i]], dx = b[0] - a[0], dz = b[1] - a[1], long = Math.hypot(dx, dz), n = Math.max(1, Math.round(long / 0.7)), nx = -dz / long, nz = dx / long
      for (let k = i > 1 ? 1 : 0; k <= n; k++) {
        const x = a[0] + (dx * k) / n, z = a[1] + (dz * k) / n; let best = 0, low = 99
        for (let s = -0.55; s <= 0.55; s += 0.11) { const h = height(x + nx * s, z + nz * s) + Math.abs(s) * 0.12; if (h < low) { low = h; best = s } }
        out.push([x + nx * (best + aside), z + nz * (best + aside)])
      }
    }
    const calm = out.map((v, i) => (i && i < out.length - 1 ? [(out[i - 1][0] + 2 * v[0] + out[i + 1][0]) / 4, (out[i - 1][1] + 2 * v[1] + out[i + 1][1]) / 4] as P2 : v))
    // A railway keeps its feet dry: points in a lake, or right on the edge of it, walk ashore.
    const ashore = ([x, z]: P2): P2 => {
      for (let i = 0; i < 30; i++) {
        const n = near(x, z); if (!n || n.d > 0.2) break
        const dx = off(n.l, x + 0.02, z) - off(n.l, x - 0.02, z), dz = off(n.l, x, z + 0.02) - off(n.l, x, z - 0.02), q = Math.hypot(dx, dz) || 1
        x += (dx / q) * 0.04; z += (dz / q) * 0.04
      }
      return [x, z]
    }
    return (aside ? calm.map(ashore) : calm).filter(([x, z]) => inside(x, z))
  }
  return { ...land, /** The triangles of the ground, once they are there: the snow of the celebration lies on them. */ skin: undefined as T.BufferGeometry | undefined, own, draw, inside, dry, near, deck, valley, lakes, gorge: GORGE, /** True on the walls and the floor of the gorge. */ rock: (x: number, z: number) => Math.abs(x - GORGE[0]) < 1.75 && Math.abs(z - GORGE[1] - 0.16 * Math.sin(x * 2.4)) < 0.4, /** Level ground at a real spot: `r` wide. */ flatten(lat: number, lon: number, r: number, lift = 0) { const [x, z] = land.at(lat, lon), y = height(x, z) + lift; flats.push({ x, z, r, y }); return { x, y, z } } }
}

/** A ribbon that follows the ground, through [x, z] points. */
export function trail(kit: Kit, p: T.Object3D, color: Paint, points: P2[], width: number, over = 0.04, bridge = false) {
  const land = ground(), height = bridge ? land.deck : land.height, m = kit.path(p, color, points, width, { y: 0 }), at = m.geometry.attributes.position
  for (let i = 0; i < at.count; i += 2) {
    const [a, b, c, d] = [at.getX(i), at.getZ(i), at.getX(i + 1), at.getZ(i + 1)], y = over + Math.max(height(a, b), height(c, d), height((a + c) / 2, (b + d) / 2))
    at.setY(i, y); at.setY(i + 1, y)
  }
  m.geometry.computeVertexNormals()
  return m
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
