// The city around Frogner, and the hill that the metro climbs to Holmenkollen.
import * as T from 'three'
import { ramp } from '@/engine/ease'
import { PALE, outskirts } from '@/engine/outskirts'
import type { World3D } from '@/engine/world'
import type place from './location'
import { OVAL, edge, out, rim } from './oval'

type P2 = [number, number]
const WIDER = 1.24
/** The rim of the island, where the grey land ends. */
export const RIM = OVAL.long * WIDER

/** The line from the station square, round the back of the island and up the hill. */
const line = new T.CatmullRomCurve3(([[20.33, 2.89], [21.61, 2.12], [22.9, 1.35], [24.3, 0.2], [24.9, -1.6], [24.1, -4], [22.3, -6.5], [20.1, -8.7], [17.7, -10.5]] as P2[]).map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal')
export const CLIMB = line.getLength(), TOP = 2.1
const rise = (u: number) => 0.08 * ramp(u, 0.3, 0.45) + TOP * (0.35 * ramp(u, 0.2, 1) + 0.65 * Math.max(0, (u - 0.22) / 0.78))
/** A spot on the line, `s` from where it starts: how high the ground is, and which way it runs there. */
export const track = (s: number) => {
  const u = Math.min(1, Math.max(0, s / CLIMB)), v = line.getPointAt(u), d = line.getTangentAt(u), e = 0.01
  return { x: v.x, y: rise(u), z: v.z, yaw: Math.atan2(-d.z, d.x), tilt: Math.atan2(rise(Math.min(1, u + e)) - rise(Math.max(0, u - e)), (Math.min(1, u + e) - Math.max(0, u - e)) * CLIMB) }
}

const bed = Array.from({ length: 121 }, (_, i) => track((i / 120) * CLIMB))
/** Holmenkollen: a long hill, with a shelf for the line. */
const CREST: P2 = [19.6, -11]
export function hill(x: number, z: number) {
  if (x < 6 || z > 3 || rim(x, z) < 0.98) return 0
  const a = x - CREST[0], b = z - CREST[1], along = a * 0.743 + b * 0.669, over = a * 0.669 - b * 0.743
  const h = 3.7 * (1 - ramp(Math.hypot(along / (along > 0 ? 11 : 6.2), over / 5.2), 0.05, 1)) * ramp(rim(x, z), 1.0, 1.09)
  let near = 9, y = 0
  for (const p of bed) { const d = Math.hypot(p.x - x, p.z - z); if (d < near) { near = d; y = p.y } }
  const k = 1 - ramp(near, 0.4, 1.5)
  return h * (1 - k) + y * k
}

/** Down the middle of Frognerkilen, and half its width. */
const BAY: [x: number, z: number, w: number][] = [[-18.25, -2.6, 0.4], [-18, -1.4, 0.65], [-17.6, 1, 0.75], [-17.2, 3.5, 0.8], [-16.6, 6.4, 0.95], [-15.5, 9.6, 1.25], [-14, 12.6, 1.8], [-12.6, 15.4, 2.6], [-11.9, 17, 3], [-11.2, 19.5, 3.6]]

export function around({ kit, root, beyond }: World3D<keyof typeof place.secrets>, streets: P2[][], kyrre: P2, brooks: P2[][]) {
  const wet = kit.water('#3d8aa6', '#a8dbe2')
  const on = (l: P2[]): P2[] => { const o = out(l), [a, b] = o[o.length - 2], [c, d] = o[o.length - 1], n = Math.hypot(c - a, d - b), u = (c - a) / n, v = (d - b) / n, r = Math.hypot(c - OVAL.x, d - OVAL.z); return [0, 2, 4, 7].map((k): P2 => { const m = k / 9; return [c + (u * (1 - m) + ((c - OVAL.x) / r) * m) * k, d + (v * (1 - m) + ((d - OVAL.z) / r) * m) * k] }) }
  const tram = on([[13.2, 19.25], [12.6, 21.2]]), beside = (s: number): P2[] => tram.map(([x, z]) => [x + s * 0.12, z])
  beyond(outskirts(kit, root, {
    from: OVAL.long, to: RIM, oval: { x: OVAL.x, z: OVAL.z, squeeze: OVAL.wide / OVAL.long, turn: OVAL.turn }, height: hill, turn: 0.45,
    own: (x, z) => { const a = Math.atan2(x - OVAL.x, OVAL.z - z) * 180 / Math.PI; return a > 99 || a < -134 ? '#d9d3c6' : '#93c06c' },
    // North points up and to the right here, so the centre of the city is in front, and the fjord to the left.
    next: { holmenkollen: [350, 82], 'st-hanshaugen': [100, 150], sentrum: [150, 221], bygdoy: [221, 296] },
    roads: [{ line: [kyrre, [-16.6, -3.4], [-17.2, -5.6], [-17.8, -7.8], [-19, -10.6]], width: 0.6 }, ...streets.map((l) => ({ line: on(l), width: 0.55 })), { line: tram, width: 0.76 }, ...[-1, 1].map((s) => ({ line: beside(s), width: 0.035, color: '#7f837c' })), { line: on([[19.5, 7.1], [22.75, 6.1]]), width: 0.8 }],
    water: [{ line: [brooks[0][brooks[0].length - 1], [-17, -4.2], [-18, -3.9], [BAY[0][0], BAY[0][1]]], width: 0.4, paint: wet }, { line: [brooks[1][brooks[1].length - 1], [15.5, -11.5], [15.9, -13], [16.5, -15]], width: 0.4, paint: wet }, { line: BAY.slice(2).map(([x, z]): P2 => [x, z]), width: 1.4, paint: wet }],
    green: [[19.6, -11, 4.6], [23.5, -5, 3], [11, -14.5, 2.6], [26.2, 13.6, 2.2]],
    keep: [...bed.filter((_, i) => i % 4 === 0).map((p): [number, number, number] => [p.x, p.z, 0.75]), [CREST[0], CREST[1], 0.9], [17.2, -11, 1], [-19.2, 3.4, 1.2], ...BAY.map(([x, z, w]): [number, number, number] => [x, z, w + 0.5]), [26.2, 13.6, 1.9], [3.4, 23.6, 1.6]],
  }))

  // Frognerkilen: the brook runs out at its head, and it widens towards the fjord, with Bygdøy on the other side.
  const bank = (s: number) => BAY.map(([x, z, w], i): P2 => { const [a, b] = BAY[Math.max(0, i - 1)], [c, d] = BAY[Math.min(BAY.length - 1, i + 1)], n = Math.hypot(c - a, d - b), p: P2 = [x - (s * w * (d - b)) / n, z + (s * w * (c - a)) / n]; return rim(...p) > WIDER * 0.997 ? edge(...p, WIDER * 0.997) : p })
  kit.area(root, wet, [...bank(1), ...bank(-1).reverse()], { y: 0.03, h: 0.056 })
  { const g = kit.group(root, -16.83, 0, -4.17); g.rotation.y = 0.3; kit.box(g, PALE.road, 0.62, 0.11, 0.66); for (const s of [-1, 1]) kit.box(g, PALE.wall, 0.07, 0.2, 0.7, s * 0.33) } // the street over the brook

  // The line itself: gravel, sleepers and rails.
  const n = Math.round(CLIMB / 0.2)
  for (let i = 0; i <= n; i++) {
    const { x, y, z, yaw, tilt } = track((i / n) * CLIMB), g = kit.group(root, x, y + 0.03, z), far = rim(x, z) > 1.03; g.rotation.y = yaw; g.rotation.z = tilt
    kit.box(g, far ? '#b1ada1' : '#9a948c', 0.24, 0.13, 0.56, 0, -0.1, 0); kit.box(g, far ? '#8f8779' : '#6d5a4c', 0.07, 0.02, 0.36, 0, 0.03, 0); for (const s of [-1, 1]) kit.box(g, far ? '#7f837c' : '#4a5560', 0.24, 0.025, 0.022, 0, 0.05, s * 0.1)
  }
  // It ends in a shed near the top, below the ski jump.
  { const { x, y, z, yaw } = track(CLIMB), g = kit.group(root, x, y - 0.02, z); g.rotation.y = yaw; for (const s of [-1, 1]) kit.box(g, PALE.wall, 1.5, 0.72, 0.08, 0.6, 0, s * 0.36); kit.box(g, PALE.wall2, 0.08, 0.72, 0.72, 1.35, 0, 0); kit.box(g, PALE.dark, 0.04, 0.68, 0.66, 0.12, 0, 0); kit.cut(g, PALE.roof, [[-0.5, 0], [0.5, 0], [0, 0.3]], 1.65, 0.6, 0.72, 0).rotation.y = Math.PI / 2 }
  { const g = kit.group(root, CREST[0], hill(...CREST) - 0.1, CREST[1]); g.rotation.y = 0.35 // the jump, with the run down to the left
    kit.cut(g, PALE.wall, [[0.5, -0.3], [0.85, -0.3], [0.8, 2.6], [0.35, 2.6], [0.05, 1.75], [-0.35, 1.05], [-0.85, 0.55], [-1.5, 0.3], [-1.5, -0.6], [-1.3, -0.6], [-1.3, 0.1], [-0.75, 0.32], [-0.2, 0.85], [0.2, 1.5], [0.5, 1.9]], 0.5, 0, 0, 0); kit.box(g, PALE.dark, 0.56, 0.28, 0.56, 0.58, 2.6, 0) }
  // The palace, the tower on St. Hanshaugen, and the pointed house of the ship Fram.
  { const g = kit.group(root, 3.4, 0.02, 23.7); g.rotation.y = 0.05; kit.box(g, PALE.wall, 2.6, 0.75, 0.7); kit.box(g, PALE.roof, 2.7, 0.1, 0.8, 0, 0.75, 0); for (let i = 0; i < 6; i++) kit.disk(g, PALE.wall2, 0.05, 0.6, -0.5 + i * 0.2, 0, 0.5, 0.05, 8); kit.cut(g, PALE.wall2, [[-0.65, 0], [0.65, 0], [0, 0.28]], 0.35, 0, 0.62, 0.42) }
  kit.hill(root, 26.2, 13.6, 1.8, 0.9, { colors: [PALE.green, PALE.ground], seed: 3 }); kit.disk(root, PALE.wall, 0.3, 1, 26.2, 0.8, 13.6, 0.26, 10); kit.cone(root, PALE.dark, 0.36, 0.4, 26.2, 1.8, 13.6, 10)
  { const g = kit.group(root, -19.2, 0.02, 3.4); g.rotation.y = 0.5; kit.cut(g, PALE.wall2, [[-0.7, 0], [0.7, 0], [0, 1.6]], 1.6, 0, 0, 0) }
}
