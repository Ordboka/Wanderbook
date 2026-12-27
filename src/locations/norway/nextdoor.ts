// Sweden, Finland and a corner of Russia: flat and pale, so that it is clear whose map this is.
import * as T from 'three'
import { TAU, dice } from '@/engine/ease'
import type { Kit } from '@/engine/kit'
import data from './terrain.json'

type P2 = [x: number, z: number]
/** How high the countries next door are. Norway starts a little higher along the border. */
export const PLAIN = 0.035

const LOOK: Record<string, string> = { Sweden: '#a9b68f', Finland: '#9dae8c', Russia: '#adae95' }
// The lakes you would miss: Vänern, Siljan, Storsjön, Torneträsk and Inari.
const LAKES: [lat: number, lon: number][][] = [
  [[59.35, 13.2], [59.32, 13.7], [59, 14.05], [58.65, 13.8], [58.5, 13.2], [58.75, 12.95], [59.05, 13]],
  [[61.02, 14.55], [60.95, 15.0], [60.75, 15.05], [60.78, 14.7]], [[63.3, 14.2], [63.3, 14.7], [63.05, 14.8], [62.98, 14.4], [63.15, 14.1]],
  [[68.48, 18.4], [68.4, 19.5], [68.22, 19.9], [68.28, 18.8]], [[69.25, 27.6], [69.2, 28.5], [68.85, 28.5], [68.85, 27.4]],
]
const WOODS: [lat: number, lon: number, r: number, n: number][] = [[61.3, 13.6, 1.5, 26], [60.1, 13.4, 1, 14], [62.3, 15.3, 1.6, 26], [64.1, 17.2, 1.8, 26], [66.1, 18.6, 1.7, 22], [67.4, 22.3, 1.3, 14], [67.5, 27, 1.8, 26], [65.9, 27.6, 1.6, 18], [68.6, 25.2, 1.1, 10]]

/** `rim` is the ellipse of the island. `on` tells whether there is land next door at a spot. */
export function nextDoor(kit: Kit, root: T.Object3D, { size, rim: { r, squeeze, turn, x, z }, spot, height }: { size: number; height: (x: number, z: number) => number; rim: { r: number; squeeze: number; turn: number; x: number; z: number }; spot: (lat: number, lon: number) => T.Vector3 }) {
  // The edge of the island, corner by corner, a hair wider so that you see the land in the cut.
  const edge = Array.from({ length: 72 }, (_, i): P2 => { const a = (i / 72) * TAU, u = Math.cos(a) * r * squeeze * 1.004, v = Math.sin(a) * r * 1.004; return [x + u * Math.cos(turn) + v * Math.sin(turn), z - u * Math.sin(turn) + v * Math.cos(turn)] })
  const cut = (ring: P2[]) => edge.reduce((out, a, i) => {
    const b = edge[(i + 1) % edge.length], side = (p: P2) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])
    return out.flatMap((q, k): P2[] => {
      const p = out.at(k - 1)!, s = side(p), t = side(q), hit: P2 = [p[0] + (s / (s - t)) * (q[0] - p[0]), p[1] + (s / (s - t)) * (q[1] - p[1])]
      return t >= 0 ? (s >= 0 ? [q] : [hit, q]) : s >= 0 ? [hit] : []
    })
  }, ring)
  // A bay beyond the edge leaves a line that runs along it and back again: those corners have to go.
  const clip = (ring: P2[]) => {
    const out = cut(ring)
    for (let i = 0, calm = 0; out.length > 2 && calm < out.length; ) {
      i %= out.length
      const a = out.at(i - 1)!, b = out[i], c = out[(i + 1) % out.length], u = [b[0] - a[0], b[1] - a[1]], v = [c[0] - b[0], c[1] - b[1]]
      if (Math.hypot(...u) < 1e-5 || (Math.abs(u[0] * v[1] - u[1] * v[0]) < 0.01 * Math.hypot(...u) * Math.hypot(...v) && u[0] * v[0] + u[1] * v[1] < 0)) { out.splice(i, 1); i = Math.max(0, i - 1); calm = 0 } else { i++; calm++ }
    }
    // Where the shore touches itself at the edge, the smaller loop is a crumb.
    for (let i = 0; i < out.length; i++) for (let j = out.length - 1; j > i; j--) if (Math.hypot(out[i][0] - out[j][0], out[i][1] - out[j][1]) < 1e-3) { const loop = out.splice(i, j - i); if (loop.length > out.length) out.splice(0, out.length, ...loop); j = Math.min(j, out.length) }
    return out
  }
  const within = (ring: P2[], px: number, pz: number) => ring.reduce((odd, b, i) => { const a = ring.at(i - 1)!; return a[1] > pz !== b[1] > pz && px < a[0] + ((pz - a[1]) / (b[1] - a[1])) * (b[0] - a[0]) ? !odd : odd }, false)
  const flat = { soft: false }, lands: P2[][] = []
  for (const [i, { name, rings }] of data.neighbours.entries()) for (const ring of rings) {
    const land = clip(ring.map(([a, b]): P2 => [a * data.unit * size, b * data.unit * size]))
    if (land.length < 3) continue
    lands.push(land)
    kit.area(root, LOOK[name], land, { ...flat, y: -0.1, h: 0.1 + PLAIN - i * 0.003 }) ; kit.area(root, '#8a7560', land, { ...flat, y: -0.75, h: 0.65 })
  }
  const lakes = LAKES.map((shore) => clip(new T.SplineCurve([...shore, shore[0]].map(([a, b]) => { const v = spot(a, b); return new T.Vector2(v.x, v.z) })).getPoints(shore.length * 6).slice(0, -1).map((v): P2 => [v.x, v.y]))).filter((l) => l.length > 2)
  for (const shore of lakes) kit.area(root, '#5fa3bf', shore, { ...flat, y: PLAIN - 0.02, h: 0.026 })
  const on = (px: number, pz: number) => lands.some((l) => within(l, px, pz))
  WOODS.forEach(([lat, lon, wide, n], k) => {
    const c = spot(lat, lon)
    kit.forest(root, c.x, c.z, wide, n * 2, { size: 0.33, seed: lat, height: () => PLAIN + 0.02, skip: (px, pz) => !on(px, pz) || height(px, pz) > 0 || lakes.some((l) => within(l, px, pz)), kind: (p, px, pz, h, y) => kit.spruce(p, px, pz, h, y, { color: dice(px, k) > 0.5 ? '#7d9a7c' : '#8aa585' }) })
  })
  // Names lie on the ground, along the country.
  for (const [name, text, lat, lon, h, lean] of [['Sweden', 'SWEDEN', 63.3, 16.6, 1.15, 0.85], ['Finland', 'FINLAND', 66.6, 26.4, 0.9, 0.85]] as const) {
    const c = spot(lat, lon), board = kit.group(root, c.x, PLAIN + 0.006, c.z)
    board.rotation.y = lean
    kit.sign(board, text, h, 0, 0, 0, { bg: LOOK[name], ink: '#76875f', font: '700 92px Georgia, serif' }).rotation.x = -Math.PI / 2
  }
  // The ferry between Umeå and Vaasa.
  const ferry = kit.boat(kit.live(root), 0, 0, { len: 0.6, color: '#f4f8fa' }), quays = [[63.55, 20.6], [63.15, 21.2]].map(([a, b]) => spot(a, b).setY(0)), [umea, vaasa] = quays, heading = Math.atan2(umea.z - vaasa.z, vaasa.x - umea.x)
  return { on, sail(t: number) { const k = 0.5 - 0.5 * Math.cos(t * 0.12); ferry.position.lerpVectors(umea, vaasa, k); ferry.rotation.y = heading + (Math.sin(t * 0.12) < 0 ? Math.PI : 0) } }
}
