// Haugesund and Karmøy from the real coastline: the town at full size, everything further out squeezed towards it.
// The narrow strait by the quay and the one at Avaldsnes are a little wider than they should be, so that there is room for ships.
import * as T from 'three'
import type { Kit, P2, Paint } from '@/engine/kit'

export const R = 12.7, SQUEEZE = 0.76, G = 0.2
const inside = ([x, z]: P2, r = R - 0.04) => Math.hypot(x / SQUEEZE, z) <= r
/** The quay runs from north-west to south-east. `s` is how far along it, `d` how far into the town; negative is over the water. */
export const Q = (s: number, d = 0): P2 => [-1.06 + 0.552 * s + 0.834 * d, -8.8 + 0.834 * s - 0.552 * d]
/** Facing the water from the town. */
export const SEA = Math.atan2(-0.834, 0.552)

const q = (...pts: P2[]) => pts.map(([s, d]) => Q(s, d))
export const mainland: P2[] = [[0.6, -13], [-0.7, -12.1], [-0.95, -11.2], [-1.35, -10.6], [-1.2, -9.9], [-1.6, -9.5], ...q([-0.5, 0], [0.4, 0], [1.5, 0], [2.6, 0], [3.7, 0], [4.8, 0], [5.8, 0]), [2.75, -3.6], [3.35, -2.9], [3.5, -2.1], [4.1, -1.4], [4.0, -0.7], [4.5, 0.2], [5.4, 0.9], [6.1, 0.2], [6.35, -1.6], [6.9, -3.2], [7.15, -5.2], [7.5, -5.2], [7.35, -3], [7, -1.2], [7, 1.2], [7.6, 2.4], [8.6, 2.2], [13, 1.6], [13, -13]]
export const risoy: P2[] = q([1.7, -0.78], [2.8, -0.72], [4, -0.74], [5.2, -0.8], [5.9, -1.05], [5.6, -1.75], [4.7, -2.1], [3.6, -2.05], [2.7, -2.2], [1.9, -1.8], [1.5, -1.2])
export const hasseloy: P2[] = q([-0.7, -0.8], [0.3, -0.72], [1.15, -0.8], [1.2, -1.5], [0.4, -1.95], [-0.5, -1.7], [-0.95, -1.2])
export const karmoy: P2[] = [[-3.05, -6.6], [-2.75, -5.2], [-2.1, -4.1], [-1.1, -2.95], [0.3, -2.3], [1.9, -1.9], [2.65, -1.4], [2.75, -0.8], [2.65, -0.25], [2.2, 0.3], [2.1, 0.8], [2.8, 1.2], [3.3, 1.75], [2.9, 2.4], [2.75, 2.9], [3.35, 3.5], [3.15, 5], [2.9, 6.6], [2.6, 8.4], [2.35, 9.7], [1.9, 10.02], [1.55, 9.85], [1.43, 9.3], [1.38, 8.8], [1.1, 8.74], [0.8, 8.8], [0.75, 9.3], [0.62, 9.9], [0.25, 10.08], [-0.4, 9.75], [-1.1, 9.6], [-1.5, 8.3], [-1.95, 7], [-1.8, 5.9], [-1.35, 5.1], [-1.35, 4.3], [-1.85, 3.7], [-1.6, 2.8], [-2, 2], [-1.9, 1], [-2.5, 0.2], [-2.75, -0.5], [-1.9, -0.75], [-1.3, -0.5], [-1.2, -0.95], [-2.1, -1.4], [-2.5, -2.5], [-3, -3.6], [-3.35, -4.8], [-3.5, -6]]
export const bukkoy: P2[] = [[3.0, 0.15], [3.45, 0.2], [3.65, 0.65], [3.3, 0.95], [2.85, 0.75], [2.75, 0.4]]
const isles: P2[][] = [
  [[-6.9, -8.6], [-6.2, -9.1], [-5.7, -8.5], [-5.85, -7.9], [-6.5, -7.6], [-7, -8]], // Røvær
  [[-4.9, -4.4], [-4.5, -3.9], [-4.4, -3], [-4.8, -2.7], [-5.1, -3.4]], // Feøy
  [[-2.75, -8.6], [-2.35, -8.9], [-2.05, -8.3], [-2.35, -7.5], [-2.7, -7.7]], // Vibrandsøy
  [[4, 1.5], [5, 0.95], [5.5, 1.3], [5.3, 2.5], [4.7, 3.6], [4, 3], [3.85, 2.2]], // Fosen
  [[5.1, 4.9], [6.4, 4.7], [7.2, 5.4], [7.4, 6.8], [6.6, 7.7], [5.2, 6.9], [4.75, 5.8]], [[5.7, 2.8], [6.4, 2.6], [6.5, 3.3], [5.9, 3.7]], // Bokn
]

/** Lays land with a rocky edge. Whatever sticks out over the rim of the island is pulled back to it. */
export function lay(kit: Kit, p: T.Object3D, top: Paint, pts: P2[], { y = 0, h = G, rock = '#8d8a80' as Paint, round = 0.12 } = {}) {
  const curve = new T.CatmullRomCurve3(pts.map(([x, z]) => new T.Vector3(x, 0, z)), true, 'catmullrom', 0.35)
  const line = curve.getSpacedPoints(Math.ceil(curve.getLength() / 0.17)).slice(0, -1).map((v): P2 => { const k = inside([v.x, v.z]) ? 1 : (R - 0.05) / Math.hypot(v.x / SQUEEZE, v.z); return [v.x * k, v.z * k] })
  if (rock) kit.area(p, rock, line, { y, h: h - 0.045, soft: false })
  const n = line.length
  const inner = line.map(([x, z], i): P2 => { const [a, b] = line[(i + n - 1) % n], [c, d] = line[(i + 1) % n], l = Math.hypot(c - a, d - b) || 1, k = inside([x, z], R - 0.2) ? round * 0.45 : 0; return [x - ((d - b) / l) * k * wind(line), z + ((c - a) / l) * k * wind(line)] })
  return kit.area(p, top, inner, { y: y + h - 0.05, h: 0.05, soft: false })
}
const seen = new WeakMap<P2[], number>()
/** 1 or -1: which way round a line goes. */
function wind(l: P2[]) { let v = seen.get(l); if (v === undefined) { const a = l.reduce((s, [x, z], i) => { const [c, d] = l[(i + 1) % l.length]; return s + x * d - c * z }, 0); seen.set(l, (v = a > 0 ? 1 : -1)) } return v }
export const lands = [mainland, risoy, hasseloy, karmoy, bukkoy, ...isles]
/** True where there is dry land at least `r` from the shore. */
export function dry(x: number, z: number, r = 0.15) {
  const hit = (a: number, b: number) => inside([a, b]) && lands.some((l) => { let k = false; for (let i = 0, j = l.length - 1; i < l.length; j = i++) if (l[i][1] > b !== l[j][1] > b && a < ((l[j][0] - l[i][0]) * (b - l[i][1])) / (l[j][1] - l[i][1]) + l[i][0]) k = !k; return k })
  return hit(x, z) && hit(x + r, z) && hit(x - r, z) && hit(x, z + r) && hit(x, z - r)
}
