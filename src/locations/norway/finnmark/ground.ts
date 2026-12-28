// The ground of the whole county: real relief and border, in the ten days of the year when the high plain burns red and gold.
import * as T from 'three'
import { readBorder } from '@/engine/border'
import { dice, lerp, ramp } from '@/engine/ease'
import type { Kit, P2, Paint } from '@/engine/kit'
import { readRelief, type ReliefData } from '@/engine/relief'
import border from './border.json'
import data from './relief.json'

/** A wide, low oval: 48 units from west to east, 41 from north to south. */
export const OVAL = { r: 24, squeeze: 0.86, turn: Math.PI / 2 }
const LOOK = { perKm: 0.115, rise: 1.55, rim: OVAL.r - 0.05, squeeze: OVAL.squeeze, turn: OVAL.turn, center: [70, 26.2] as [number, number], bank: 0.1, slope: 1.6 }
const raw = readRelief(data as ReliefData, LOOK)
export const at = raw.at
const line = (...pts: P2[]) => pts.map(([a, b]) => at(a, b))

export const RIVERS = {
  tana: line([69.0, 25.75], [69.2, 25.82], [69.39, 25.84], [69.56, 26.05], [69.72, 26.45], [69.86, 26.85], [69.91, 27.03], [70.02, 27.45], [70.08, 27.9], [70.2, 28.187], [70.33, 28.2], [70.46, 28.33], [70.54, 28.42]),
  karasjohka: line([69.36, 24.55], [69.42, 24.95], [69.47, 25.3], [69.47, 25.55], [69.39, 25.84]),
  alta: line([68.72, 23.25], [69.0, 23.04], [69.2, 23.25], [69.44, 23.66], [69.6, 23.8], [69.72, 23.78], [69.85, 23.45], [69.97, 23.4]),
  pasvik: line([69.05, 28.95], [69.25, 29.25], [69.45, 29.85], [69.62, 30.05], [69.71, 30.05]),
}
export const ROADS = {
  e6west: line([69.78, 21.75], [69.95, 22.05], [70.02, 22.3], [70.07, 22.75], [70.04, 22.98], [69.97, 23.05], [69.95, 23.3], [70.0, 23.52], [70.12, 23.62], [70.27, 24.0], [70.43, 24.5], [70.45, 24.8], [70.44, 25.03], [70.28, 25.02], [70.16, 24.9], [70.03, 24.95], [69.9, 25.05], [69.7, 25.15], [69.52, 25.45]),
  // The road stops on both sides of the river at Tana, where the bridge of the show takes over.
  e6tana: line([69.47, 25.6], [69.52, 26.1], [69.68, 26.5], [69.85, 26.95], [69.97, 27.4], [70.08, 27.75], [70.192, 27.97]),
  e6east: line([70.208, 28.41], [70.165, 28.5], [70.12, 28.55], [70.05, 28.75], [69.93, 28.95], [69.72, 29.3], [69.66, 29.6], [69.68, 29.95]),
  e75: line([70.165, 28.5], [70.19, 28.7], [70.17, 29.1], [70.11, 29.5], [70.1, 29.8], [70.16, 30.2], [70.24, 30.6], [70.36, 30.95]),
  e69: line([70.44, 25.03], [70.6, 25.3], [70.75, 25.55], [70.87, 25.78]),
  r93: line([69.95, 23.3], [69.8, 23.35], [69.6, 23.55], [69.44, 23.72], [69.2, 23.35], [69.0, 23.12], [68.78, 23.35]),
  r94: line([70.43, 24.5], [70.5, 24.15], [70.6, 23.8]),
  r98: line([70.03, 24.95], [70.1, 25.15], [70.3, 25.6], [70.38, 26.2], [70.43, 26.7], [70.44, 27.1], [70.33, 27.6], [70.192, 27.97]),
  r890: line([70.208, 28.41], [70.4, 28.5], [70.55, 28.75], [70.65, 29.1], [70.63, 29.5]),
}
const LAKES: number[][] = [[69.18, 24.35, 0.34, 0.16], [69.3, 24.1, 0.2, 0.12], [68.95, 24.2, 0.25, 0.2], [69.15, 22.5, 0.3, 0.16], [69.4, 22.7, 0.2, 0.2], [69.72, 24.75, 0.18, 0.1], [69.75, 25.85, 0.18, 0.12], [70.1, 26.6, 0.26, 0.13], [70.42, 28.95, 0.2, 0.12], [70.3, 29.4, 0.24, 0.12], [69.05, 23.7, 0.16, 0.12], [70.1, 27.0, 0.16, 0.1], [68.83, 24.75, 0.22, 0.12]]
export type RoadId = keyof typeof ROADS
export interface Site { x: number; z: number; r: number; y: number; soft?: number }

export function makeGround(kit: Kit, root: T.Object3D, places: Site[]) {
  const sites = [...LAKES.map(([a, b, w, d]): Site => { const [x, z] = at(a, b); return { x, z, r: Math.max(w, d) * 1.2, y: Math.max(0.12, raw.height(x, z)), soft: 0.4 } }), ...places]
  const shape = (y: number, x: number, z: number) => { for (const s of sites) { const d = Math.hypot(x - s.x, z - s.z), m = 1 - ramp(d, s.r, s.r + (s.soft ?? 0.7)); if (m > 0) y = lerp(y, s.y, m) } return y }
  const land = readRelief(data as ReliefData, { ...LOOK, shape }), { draw, own } = readBorder(border, land)
  // Patches of colour that are larger than a triangle: a bog here, a slope of dwarf birch there.
  const drift = (x: number, z: number) => Math.sin(x * 0.9 + Math.sin(z * 0.7) * 1.7) * Math.sin(z * 1.1 - Math.sin(x * 0.6) * 1.3) + 0.45 * Math.sin(x * 2.7 + z * 1.9) * Math.sin(z * 3.1 - x)
  const wide = { tana: 0.21, karasjohka: 0.1, alta: 0.13, pasvik: 0.12 }
  land.build(kit, root, (m, steep, wobble, x, z) => {
    const y = land.height(x, z)
    if (!own(x, z)) return m > 900 ? '#d9dcd6' : steep > 1.3 ? '#a9aca2' : wobble > 0.5 ? '#bcbda9' : '#b5b7a3'
    if (y < 0.075) return '#b3ab93'
    if (m > 760 + 160 * wobble) return '#f3f6f7'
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
  draw(kit, root, { inside: (x, z) => land.out(x, z) < OVAL.r - 0.25 && inland(x, z) })

  const deck = (x: number, z: number) => Math.max(land.height(x, z), 0.1) + 0.035
  /** Something that lies on the ground: a road, or a river. It is cut at the edge of the island. */
  function ribbon(paint: Paint, pts: P2[], width: number, lift = 0) {
    const whole = new T.CatmullRomCurve3(pts.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal').getSpacedPoints(pts.length * 8), curve = new T.CatmullRomCurve3(whole.filter((v) => land.out(v.x, v.z) < OVAL.r - 0.15)), n = Math.ceil(curve.getLength() / 0.1), P: number[] = [], N: number[] = [], I: number[] = []
    for (let i = 0; i <= n; i++) {
      const v = curve.getPointAt(i / n), t = curve.getTangentAt(i / n), w = width * (lift < 0 ? 0.55 + 0.45 * (i / n) + 0.1 * Math.sin(i * 0.7) : 1), mid = deck(v.x, v.z)
      const edges = [-1, 1].map((s): P2 => [v.x - (s * t.z * w) / 2, v.z + (s * t.x * w) / 2]), high = Math.max(mid, ...edges.map(([x, z]) => deck(x, z)))
      for (const [x, z] of edges) { P.push(x, high + lift, z); N.push(0, 1, 0) }
      if (i < n) { const k = i * 2; I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2) }
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setIndex(I)
    kit.mesh(root, g, paint)
    return curve
  }
  const water = kit.water('#2b7ea6', '#86cfdb')
  const rivers = Object.entries(RIVERS).map(([id, p]) => ribbon(water, p, wide[id as keyof typeof wide], -0.012))
  // Lakes, large and small. There are tens of thousands of them, so nobody will miss a few.
  const lake = (lat: number, lon: number, w: number, d: number, seed: number, paint: Paint = water) => {
    const [x, z] = at(lat, lon), rim = Array.from({ length: 11 }, (_, i): P2 => { const a = (i / 11) * Math.PI * 2, r = 0.75 + 0.5 * dice(i, seed); return [x + Math.cos(a) * w * r, z + Math.sin(a) * d * r] }), y = Math.max(...rim.map(([a, b]) => land.height(a, b)), land.height(x, z))
    kit.area(root, paint, rim, { y: y - 0.05, h: 0.062 })
  }
  for (const [i, [a, b, w, d]] of LAKES.entries()) lake(a, b, w, d, i)
  const far = kit.water('#8fb4bf', '#b4ccd0') // Inari, over the border
  for (const [i, [a, b, w, d]] of ([[69.0, 27.75, 1.7, 1.1], [68.86, 28.25, 1.0, 0.8], [68.6, 27.2, 0.35, 0.2]] as number[][]).entries()) lake(a, b, w, d, i + 20, far)
  const lanes = Object.fromEntries(Object.entries(ROADS).map(([id, p]) => [id, ribbon('#6b6970', p, 0.13)])) as Record<RoadId, T.CatmullRomCurve3>
  return { ...land, own, deck, ribbon, lanes, rivers, water }
}
export type Ground = ReturnType<typeof makeGround>
