// What the county map of Buskerud is made of: the ground, with lakes laid into it, and helpers it shares with other counties.
import * as T from 'three'
import type { Kit, P2 } from '@/engine/kit'
import { within } from '@/engine/border'
import { ramp } from '@/engine/ease'
import { readRelief, type ReliefData } from '@/engine/relief'
import data from './relief.json'
import { LAKES } from './water'

export { doll, face, limb, show, trail } from '../more-romsdal/parts'

/** The county is long and slanted, so the island is an oval, and the map is turned: north-north-east is away from us, the mountains are on the left and the sea is on the right. */
export const AWAY = 30, RIM = { r: 27, squeeze: 0.74, turn: 1.22 }
const look = { perKm: 0.235, rise: 1.25, rim: RIM.r - 0.05, squeeze: RIM.squeeze, turn: RIM.turn, center: [60.2, 8.985] as [number, number], away: AWAY, bank: 0.1, soft: 0 }
const pairs = (v: number[]) => Array.from({ length: v.length / 2 }, (_, i): [number, number] => [v[i * 2], v[i * 2 + 1]])

/** The real ground. `flat` are building sites: x, z, half the width, and how high (left out: as high as it is in the middle). */
export function readLand(sites: [lat: number, lon: number, r: number, y?: number][] = []) {
  const raw = readRelief(data as ReliefData, look)
  const lakes = Object.values(LAKES).map((l) => {
    const shore = pairs(l).map(([a, b]) => raw.at(a, b)), xs = shore.map((p) => p[0]), zs = shore.map((p) => p[1]), hs = shore.map(([x, z]) => raw.height(x, z)).sort((a, b) => a - b)
    return { shore, y: Math.max(0.12, hs[Math.floor(hs.length * 0.15)]), box: [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)] }
  })
  const lots = sites.map(([a, b, r, y]) => { const [x, z] = raw.at(a, b); return { x, z, r, y: y ?? raw.height(x, z) } })
  const inside = (l: (typeof lakes)[0], x: number, z: number) => x > l.box[0] && x < l.box[1] && z > l.box[2] && z < l.box[3] && within(l.shore, x, z)
  const land = readRelief(data as ReliefData, {
    ...look,
    shape(y, x, z) {
      for (const l of lots) { const d = Math.hypot(x - l.x, z - l.z); if (d < l.r + 0.6) y = y + (l.y - y) * (1 - ramp(d, l.r, l.r + 0.6)) }
      for (const l of lakes) if (inside(l, x, z)) return l.y - 0.16
      return y
    },
  })
  return Object.assign(land, {
    lakes,
    /** On a lake, or right beside one. */
    wet: (x: number, z: number, near = 0) => lakes.some((l) => inside(l, x, z) || (near > 0 && l.shore.some(([a, b]) => Math.hypot(x - a, z - b) < near))),
    /** The water of all the lakes. The shore covers its edge. */
    fill(kit: Kit, p: T.Object3D, paint: T.Material) {
      for (const { shore, y } of lakes) {
        const n = shore.length, wide = shore.map(([x, z], i): P2 => { const [a, b] = shore[(i + n - 1) % n], [c, d] = shore[(i + 1) % n], len = Math.hypot(c - a, d - b) || 1, nx = (d - b) / len, nz = (a - c) / len, s = within(shore, x + nx * 0.03, z + nz * 0.03) ? -1 : 1; return [x + nx * 0.1 * s, z + nz * 0.1 * s] })
        kit.area(p, paint, wide.filter(([x, z]) => land.out(x, z) < RIM.r - 0.1), { y: y - 0.06, h: 0.03, soft: false })
      }
    },
  })
}
/** Autumn: birches have turned in the valleys, the heather is rust on the plateau, and the first snow lies on the tops. The spruce forest takes no notice. Colours come in patches, not in dots. */
export const autumn = (m: number, steep: number, wobble: number, x: number, z: number) => {
  const patch = 0.5 + 0.28 * Math.sin(x * 1.7 + 2 * Math.sin(z * 0.9)) + 0.22 * Math.sin(z * 2.3 + 1.5 * Math.sin(x * 1.3)) + (wobble - 0.5) * 0.3
  if (m > 1420 + wobble * 180) return '#f3f7fa'
  if (steep > 2.4 && m > 150) return wobble > 0.5 ? '#7c7f80' : '#8d8f8c'
  if (m > 1130) return patch > 0.75 ? '#a39a83' : patch > 0.35 ? '#ab7a52' : '#b0855a'
  if (m > 830) return patch > 0.7 ? '#c08f4e' : patch > 0.3 ? '#a98250' : '#97824e'
  if (m > 600) return patch > 0.72 ? '#cda24a' : patch > 0.4 ? '#8f8f4e' : '#7b8748'
  if (m > 230) return patch > 0.86 ? '#b99a48' : patch > 0.45 ? '#587d48' : '#4f7344'
  return patch > 0.66 ? '#a9b75c' : patch > 0.3 ? '#93b05a' : '#c6b964'
}
/** One pull of a round brush: a flat shape in x/y that swells in the middle and ends in a point. What rosemaling is made of. */
export function pull(points: P2[], wide: number, fat = 0.55) {
  const c = new T.SplineCurve(points.map(([x, y]) => new T.Vector2(x, y))), n = points.length * 7, pos: number[] = [], nor: number[] = [], ix: number[] = []
  for (let i = 0; i <= n; i++) {
    const k = i / n, v = c.getPoint(k), d = c.getTangent(Math.min(0.999, Math.max(0.001, k))), w = (wide / 2) * Math.sin(Math.PI * k ** fat) ** 0.8
    for (const s of [-1, 1]) { pos.push(v.x - d.y * w * s, v.y + d.x * w * s, 0); nor.push(0, 0, 1) }
    if (i < n) { const q = i * 2; ix.push(q, q + 2, q + 1, q + 1, q + 2, q + 3) }
  }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('normal', new T.Float32BufferAttribute(nor, 3)).setIndex(ix)
}
