// What the county map of Buskerud is made of: the ground, with lakes laid into it, and helpers it shares with other counties.
import * as T from 'three'
import type { Kit, P2 } from '@/engine/kit'
import { within } from '@/engine/border'
import { lerp, ramp } from '@/engine/ease'
import { readRelief, type ReliefData } from '@/engine/relief'
import data from './relief.json'
import { LAKES } from './water'
import { draw, plan, settle } from './ways'

export { doll, face, limb, show, trail } from '../more-romsdal/parts'

/** The county is long and slanted, so the island is an oval, and the map is turned: north-north-east is away from us, the mountains are on the left and the sea is on the right. */
export const AWAY = 30, RIM = { r: 27, squeeze: 0.74, turn: 1.22 }
const look = { perKm: 0.235, rise: 1.25, rim: RIM.r - 0.05, squeeze: RIM.squeeze, turn: RIM.turn, center: [60.2, 8.985] as [number, number], away: AWAY, bank: 0.1, soft: 0 }
const pairs = (v: number[]) => Array.from({ length: v.length / 2 }, (_, i): [number, number] => [v[i * 2], v[i * 2 + 1]])

/** The real ground, with level sites, lakes, and beds for the rivers and rails. `pools` are round pieces of lake, wider than the real one: [lat, lon, r]. */
export function readLand(sites: [lat: number, lon: number, r: number][] = [], pools: [lat: number, lon: number, r: number][] = []) {
  const raw = readRelief(data as ReliefData, look), plots: { x: number; z: number; r: number; y: number }[] = []
  const lakes = Object.values(LAKES).map((l) => {
    const line = pairs(l).map(([a, b]) => raw.at(a, b)), n = line.length, hs = line.map(([x, z]) => raw.height(x, z)).sort((a, b) => a - b)
    // A little wider than life, or the narrow ones would fall between the triangles.
    const wide = line.map(([x, z], i): P2 => { const [a, b] = line[(i + n - 1) % n], [c, d] = line[(i + 1) % n], len = Math.hypot(c - a, d - b) || 1, nx = (d - b) / len, nz = (a - c) / len, s = within(line, x + nx * 0.03, z + nz * 0.03) ? -1 : 1; return [x + nx * 0.09 * s, z + nz * 0.09 * s] })
    return { shore: wide.filter(([x, z]) => raw.out(x, z) < RIM.r - 0.1), y: Math.max(0.12, hs[Math.floor(hs.length * 0.15)]) }
  })
  for (const [lat, lon, r] of pools) { const [x, z] = raw.at(lat, lon), home = lakes.reduce((a, b) => (off(b.shore, x, z) < off(a.shore, x, z) ? b : a)); lakes.push({ y: home.y, shore: Array.from({ length: 40 }, (_, i): P2 => { const a = (i / 40) * Math.PI * 2, q = r * (1 + 0.05 * Math.sin(a * 3)); return [x + Math.cos(a) * q, z + Math.sin(a) * q] }) }) }
  const waters = lakes.filter((l) => l.shore.length > 2).map((l) => { const xs = l.shore.map((p) => p[0]), zs = l.shore.map((p) => p[1]); return { ...l, box: [Math.min(...xs) - 0.5, Math.max(...xs) + 0.5, Math.min(...zs) - 0.5, Math.max(...zs) + 0.5] } })
  const lots = sites.map(([a, b, r]) => { const [x, z] = raw.at(a, b); return { x, z, r, y: raw.height(x, z) } })
  const near = (l: (typeof waters)[0], x: number, z: number) => x > l.box[0] && x < l.box[1] && z > l.box[2] && z < l.box[3], under = (x: number, z: number) => waters.find((l) => near(l, x, z) && within(l.shore, x, z))
  let ways: ReturnType<typeof plan> | undefined
  const land = readRelief(data as ReliefData, {
    ...look,
    shape(y, x, z) {
      const l = under(x, z); if (l) return l.y - 0.03 - Math.min(0.13, off(l.shore, x, z))
      if (y > 0) {
        for (const s of lots) { const d = Math.hypot(x - s.x, z - s.z); if (d < s.r + 0.8) y = lerp(s.y, y, ramp(d, s.r, s.r + 0.8)) }
        let most = 0, sum = 0, all = 0; for (const s of plots) { const d = Math.hypot(x - s.x, z - s.z), k = 1 - ramp(d, s.r, s.r + 0.4); if (k > 0) { const heavy = k ** 6; most = Math.max(most, k); sum += s.y * heavy; all += heavy } } if (all) y = lerp(y, sum / all, most)
      }
      for (const l of waters) if (near(l, x, z)) { const d = off(l.shore, x, z); if (d < 0.5) y = Math.max(l.y + 0.03 * ramp(d, 0, 0.2), lerp(l.y, y, ramp(d, 0.05, 0.5))) }
      return y > 0 && ways ? ways.bed(y, x, z) : y
    },
  })
  const lines = (ways = plan(land.height, (x, z) => under(x, z)?.y))
  return Object.assign(land, {
    lakes: waters, ways: lines,
    /** Levels the ground for a house. Before the ground is built. */
    plot(x: number, z: number, r: number) { plots.push({ x, z, r, y: land.height(x, z) }) },
    /** On a lake, or right beside one. */
    wet: (x: number, z: number, by = 0) => waters.some((l) => near(l, x, z) && (within(l.shore, x, z) || (by > 0 && off(l.shore, x, z) < by))),
    /** The water, the rivers and the rails, on the ground as it is drawn. Gives back how high that is. */
    dress(kit: Kit, p: T.Object3D, mesh: T.Mesh, blue: T.Material) {
      for (const { shore, y } of waters) kit.area(p, blue, shore, { y: y - 0.045, h: 0.06, soft: false })
      const skin = surface(mesh); for (const w of lines.all) { if (w.sort === 'river') for (const q of w.pts) q.wet = !!under(q.x, q.z) || land.out(q.x, q.z) > RIM.r - 0.1; settle(w, skin, w.sort === 'river' ? 0.02 : 0.045) }
      draw(kit, p, lines, blue); return skin
    },
  })
}
/** How far it is to the shore. */
function off(ring: P2[], x: number, z: number) { let d = 99; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [ax, az] = ring[j], dx = ring[i][0] - ax, dz = ring[i][1] - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); d = Math.min(d, Math.hypot(x - ax - t * dx, z - az - t * dz)) } return d }
/** The ground as it is drawn, in big triangles: a little above or below `height`. */
function surface(mesh: T.Mesh) {
  const a = mesh.geometry.attributes.position.array, C = 0.3, W = 200, bins: number[][] = Array.from({ length: W * W }), at = (v: number) => Math.floor(v / C) + W / 2
  for (let i = 0; i < a.length; i += 9) for (let u = at(Math.min(a[i], a[i + 3], a[i + 6])); u <= at(Math.max(a[i], a[i + 3], a[i + 6])); u++) for (let v = at(Math.min(a[i + 2], a[i + 5], a[i + 8])); v <= at(Math.max(a[i + 2], a[i + 5], a[i + 8])); v++) (bins[u * W + v] ??= []).push(i)
  return (x: number, z: number) => {
    for (const i of bins[at(x) * W + at(z)] ?? []) { const ax = a[i], az = a[i + 2], bx = a[i + 3], bz = a[i + 5], cx = a[i + 6], cz = a[i + 8], d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz), u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d, v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d; if (u > -1e-4 && v > -1e-4 && u + v < 1.0001) return u * a[i + 1] + v * a[i + 4] + (1 - u - v) * a[i + 7] }
    return 0
  }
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
