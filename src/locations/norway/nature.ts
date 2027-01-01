// What lies on the map between the sights: lakes, rivers, glaciers, fields, forest, and small towns in the colours of their part of the country.
// Everything asks how far it is to the rails, the ship routes and the landmarks before it stands anywhere, so a new line needs no changes here.
import * as T from 'three'
import { first, known } from '@/engine/answers'
import { within } from '@/engine/border'
import { TAU, dice, lerp, ramp } from '@/engine/ease'
import { shine, type Kit, type P2 } from '@/engine/kit'
import { GOLD, dust } from '@/engine/lights'
// Natural Earth, like the ones of the other places, but thinned out by hand: `npm run water` leaves out the rivers of a country and takes many more lakes.
import water from './water.json'

type Spot = (lat: number, lon: number) => T.Vector3
type Height = (x: number, z: number) => number
type Coord = [lat: number, lon: number]
/** Units on the map for one kilometre. */
const KM = 0.01948157 * 1.4

/** How far a spot is from a way over the map, up to 0.35. */
export function distance(way: T.Curve<T.Vector3>): Height {
  const REACH = 0.35, near = new Map<string, T.Vector3[]>(), cell = (v: number) => Math.floor(v / REACH)
  for (const v of way.getSpacedPoints(Math.ceil(way.getLength() / 0.04))) { const key = `${cell(v.x)},${cell(v.z)}`; if (!near.has(key)) near.set(key, []); near.get(key)!.push(v) }
  return (x, z) => { let d = REACH; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const v of near.get(`${cell(x) + i},${cell(z) + j}`) ?? []) d = Math.min(d, Math.hypot(v.x - x, v.z - z)); return d }
}

// ---------- lakes and rivers ----------
export interface Lake { ring: P2[]; box: [left: number, right: number, top: number, bottom: number]; y: number }
/** Cuts the corners off a shore, which has only a few points. */
const round = (ring: P2[]) => ring.flatMap(([x, z], i): P2[] => { const [a, b] = ring[(i + 1) % ring.length]; return [[lerp(x, a, 0.25), lerp(z, b, 0.25)], [lerp(x, a, 0.75), lerp(z, b, 0.75)]] })
/** Shores that are only water on this map: `level` says how high each of them lies. */
export const lakes = (spot: Spot, level: (ring: P2[]) => number | undefined): Lake[] => water.lakes.flatMap(({ ring: flat }) => {
  const ring = round(round(Array.from({ length: flat.length / 2 }, (_, i): P2 => { const v = spot(flat[i * 2], flat[i * 2 + 1]); return [v.x, v.z] }))), y = level(ring), xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1])
  return y === undefined ? [] : [{ ring, y, box: [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)] }]
})
/** Below zero is in the water. Looks no further than `reach`. */
const shore = ({ ring, box: [l, r, t, b] }: Lake, x: number, z: number, reach: number) => {
  if (x < l - reach || x > r + reach || z < t - reach || z > b + reach) return reach
  let d = reach
  ring.forEach(([bx, bz], i) => { const [ax, az] = ring.at(i - 1)!, dx = bx - ax, dz = bz - az, k = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); d = Math.min(d, Math.hypot(x - ax - k * dx, z - az - k * dz)) })
  return within(ring, x, z) ? -d : d
}
/** The same shore a little further out, so that the ground itself draws the edge of the water. */
const wider = (ring: P2[], by: number) => {
  const way = Math.sign(ring.reduce((t, [x, z], i) => { const [a, b] = ring.at(i - 1)!; return t + a * z - x * b }, 0))
  return ring.map(([x, z], i): P2 => { const [ax, az] = ring.at(i - 1)!, [bx, bz] = ring[(i + 1) % ring.length], dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz) || 1; return [x + (way * dz * by) / l, z - (way * dx * by) / l] })
}
interface River { pts: T.Vector3[]; wide: number }
const WIDE: Record<string, number> = { glomma: 0.085, glommaSouth: 0.1, tana: 0.08 }

/** Level ground for the landmarks that stand among the mountains, a little lower than what was there, so that no slope hides them. */
export function plots(raw: Height, sites: P2[]) {
  const flat = sites.map(([x, z]) => { const hs = Array.from({ length: 24 }, (_, i) => raw(x + (0.3 + 0.3 * (i % 2)) * Math.cos(i * 0.26), z + (0.3 + 0.3 * (i % 2)) * Math.sin(i * 0.26))).sort((a, b) => a - b); return { x, z, y: Math.max(0.07, hs[8]) } })
  return (y: number, x: number, z: number) => flat.reduce((h, f) => { const d = Math.hypot(x - f.x, z - f.z); return d < 1.05 ? lerp(f.y, h, ramp(d, 0.68, 1.05)) : h }, y)
}

/** Digs the lakes and the rivers of Norway into the land. `raw` is the ground before that, with the beds of the railways in it, and `rail` how far it is to the nearest one. `taken` is where the landmarks and the flagpole stand: the rivers go around them. */
export function waters(spot: Spot, raw: Height, rail: Height, taken: P2[]) {
  const free = (x: number, z: number) => Math.min(rail(x, z), ...taken.map(([a, b]) => Math.hypot(a - x, b - z) - 0.62))
  const level = known((_x: number, _z: number, ring: P2[]) => {
    const hs = ring.map(([x, z]) => raw(x, z)).sort((a, b) => a - b)
    // A lake by the railway lies below the rails.
    const line = Math.min(...ring.filter(([x, z]) => rail(x, z) < 0.3).map(([x, z]) => raw(x, z) - 0.05))
    return hs[Math.floor(hs.length / 2)] > 0.03 ? Math.max(0.02, Math.min(Math.max(0.05, hs[Math.floor(hs.length / 4)] - 0.02), line)) : NONE
  }), NONE = -9
  const inland = lakes(spot, (ring) => { const y = level(...ring[0], ring); return y === NONE ? undefined : y })
  const wet = (x: number, z: number) => inland.some((l) => shore(l, x, z, 0.01) < 0)
  const course = (at: number[]) => {
    const line = new T.CatmullRomCurve3(Array.from({ length: at.length / 2 }, (_, i) => spot(at[i * 2], at[i * 2 + 1]).setY(0)), false, 'centripetal'), pts = line.getSpacedPoints(Math.ceil(line.getLength() / 0.05))
    // A river and a railway like the same valley. It keeps to one side of the rails, and crosses under them at once.
    const BANK = 0.2, E = 0.03
    for (let n = 0; n < 12; n++) {
      for (const p of pts) { const d = free(p.x, p.z); if (d >= BANK) continue; const gx = free(p.x + E, p.z) - free(p.x - E, p.z), gz = free(p.x, p.z + E) - free(p.x, p.z - E), g = Math.hypot(gx, gz) || 1; p.x += (gx / g) * (BANK - d) * 0.5; p.z += (gz / g) * (BANK - d) * 0.5 }
      pts.forEach((p, i) => { if (i && i < pts.length - 1) { p.x = lerp(p.x, (pts[i - 1].x + pts[i + 1].x) / 2, 0.5); p.z = lerp(p.z, (pts[i - 1].z + pts[i + 1].z) / 2, 0.5) } })
    }
    // It never runs uphill, and where the coarse map puts a ridge in its way it cuts through.
    let y = 9
    for (const p of pts) { y = Math.min(y, Math.max(0.012, raw(p.x, p.z) - (rail(p.x, p.z) < 0.3 ? 0.07 : 0.015))); p.y = y }
    for (let n = 0; n < 6; n++) pts.forEach((p, i) => { if (i && i < pts.length - 1) p.y = Math.min(p.y, (pts[i - 1].y + p.y + pts[i + 1].y) / 3) })
    return pts
  }
  const ask = known((_i: number, _k: number, f: () => number) => f())
  const rivers = water.rivers.map(({ name, at }): River => {
    let own: T.Vector3[] | undefined
    const run = () => (own ??= course(at)), n = ask(0, 0, () => run().length)
    return { pts: Array.from({ length: n }, (_, i) => new T.Vector3(ask(i, 1, () => run()[i].x), ask(i, 2, () => run()[i].y), ask(i, 3, () => run()[i].z))), wide: WIDE[name] ?? 0.065 }
  })
  const near = new Map<string, [T.Vector3, number][]>(), REACH = 0.3, cell = (v: number) => Math.floor(v / REACH)
  for (const { pts, wide } of rivers) for (const p of pts) { const k = `${cell(p.x)},${cell(p.z)}`; if (!near.has(k)) near.set(k, []); near.get(k)!.push([p, wide]) }
  /** The nearest river: how far from its bank, and how high it runs there. */
  const river = (x: number, z: number) => {
    let d = REACH, y = 0
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const [p, w] of near.get(`${cell(x) + i},${cell(z) + j}`) ?? []) { const e = Math.hypot(p.x - x, p.z - z) - w / 2; if (e < d) { d = e; y = p.y } }
    return { d, y }
  }
  return {
    /** How far to the nearest water that is not the sea, up to 0.3. */
    far: (x: number, z: number) => Math.min(river(x, z).d, ...inland.map((l) => shore(l, x, z, REACH))),
    shape(y: number, x: number, z: number) {
      const r = river(x, z)
      if (r.d < REACH) y = lerp(Math.min(y, r.y - 0.04), y, ramp(r.d, 0.03, REACH - 0.05))
      const before = y, track = rail(x, z), bank = 0.2 - track // no train runs through a lake
      for (const l of inland) { const d = Math.max(bank, shore(l, x, z, 0.35)); if (d < 0.35) y = d < 0.05 ? l.y - 0.07 : lerp(l.y + 0.02, Math.max(y, l.y + 0.02), ramp(d, 0.1, 0.35)) }
      if (r.d < 0.05) y = Math.min(y, Math.max(before, r.y - 0.04)) // the bank of a lake does not close the mouth of a river
      return track < 0.3 ? Math.min(y, before) : y
    },
    draw(kit: Kit, root: T.Object3D) {
      const blue = kit.water('#2f7fae', '#8fd0e0')
      for (const { ring, y } of inland) kit.area(root, blue, wider(ring, 0.07), { y: y - 0.03, h: 0.03, soft: false })
      for (const { pts, wide } of rivers) {
        const pos: number[] = [], ix: number[] = [], n = pts.length - 1
        pts.forEach((p, i) => {
          const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z) || 1, w = (wide / 2 + 0.02) * Math.min(1, 0.45 + i / 25)
          for (const s of [-1, 1]) pos.push(p.x - (s * (b.z - a.z) * w) / l, p.y, p.z + (s * (b.x - a.x) * w) / l)
          if (i < n && !(wet(p.x, p.z) && wet(pts[i + 1].x, pts[i + 1].z))) { const k = i * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2) }
        })
        const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setIndex(ix); g.computeVertexNormals()
        kit.mesh(root, g, blue)
      }
    },
  }
}

// ---------- what colours the ground ----------
/** Glaciers: the middle, how long and how wide in km, and which way they lie, in degrees from north. */
const ICE: [...Coord, long: number, wide: number, turn: number][] = [[61.68, 7.0, 62, 17, 45], [60.05, 6.35, 34, 12, 5], [66.68, 13.95, 34, 24, 10], [60.55, 7.43, 11, 10, 0], [69.66, 20.1, 30, 9, 5], [70.15, 22.05, 13, 11, 0], [65.1, 13.85, 17, 9, 20], [67.12, 16.05, 16, 11, 30]]
/** Where the land is ploughed: the middle, and how far around in km. */
const FARMS: [...Coord, km: number][] = [[58.72, 5.68, 30], [60.86, 11.15, 30], [60.68, 10.68, 20], [60.13, 11.15, 24], [59.42, 11.2, 26], [59.27, 10.28, 22], [59.62, 9.95, 12], [60.2, 10.4, 16], [63.72, 11.3, 30], [63.3, 10.25, 17], [64.0, 11.5, 16], [61.6, 9.75, 11], [65.45, 12.3, 13]]
const FIELDS = ['#e8cf57', '#a9cc5c', '#8abb4e', '#dcc067', '#9cc655', '#c9b07a', '#7fb24a', '#f0d868']
/** The colour of a glacier or of a field, or nothing. */
export function ground(spot: Spot) {
  const ice = ICE.map(([lat, lon, long, wide, turn]) => ({ v: spot(lat, lon), a: (long * KM) / 2, b: (wide * KM) / 2, turn: (turn * Math.PI) / 180 })), farms = FARMS.map(([lat, lon, km]) => ({ v: spot(lat, lon), r: km * KM }))
  const farmed = (x: number, z: number, m: number) => m < 420 && farms.some(({ v, r }) => Math.hypot(x - v.x, z - v.z) < r * (0.8 + 0.25 * Math.sin(x * 5 + z * 3.1))) && Math.sin(x * 3.1 + 1.6 * Math.sin(z * 2.3)) + Math.sin(z * 3.7 - x * 1.3) > -0.7
  return {
    farmed,
    paint(m: number, z: number, wobble: number, x: number) {
      for (const { v, a, b, turn } of ice) { const dx = x - v.x, dz = z - v.z, along = dx * Math.sin(turn) - dz * Math.cos(turn), over = dx * Math.cos(turn) + dz * Math.sin(turn); if (Math.hypot(along / a, over / b) < 0.88 + 0.24 * wobble) return wobble > 0.75 ? '#c4e6f5' : '#e3f3fb' }
      if (farmed(x, z, m)) { const row = Math.floor((z + x * 0.35) / 0.2), k = Math.floor((x - z * 0.35 + dice(row, 1)) / (0.2 + 0.25 * dice(row, 4))); return FIELDS[Math.floor(dice(k, row) * FIELDS.length)] }
    },
  }
}

// ---------- what stands on it ----------
interface Style { walls: string[]; roofs: string[]; /** On poles over the water. */ quay?: boolean; /** Tall and narrow, side by side. */ tall?: boolean }
const WHITE = ['#f6f3ea', '#f6f3ea', '#fbf8f0', '#efe6cf'], TILES = ['#b5553c', '#a34a36', '#4a4a50']
const STYLES = {
  south: { walls: WHITE, roofs: TILES }, // the white wooden towns
  west: { walls: ['#f6f3ea', '#c8463a', '#e0a63f', '#f6f3ea', '#b98a4a'], roofs: ['#a3503c', '#5a4a4a'], tall: true },
  stone: { walls: ['#e8d9b8', '#d9c0a0', '#cfd6cf', '#e6c98f'], roofs: ['#5d6b6e', '#4c5a5c'], tall: true }, // Ålesund, built in stone after the fire
  east: { walls: ['#f0c65a', '#f6f3ea', '#c8463a', '#e9dcc0'], roofs: ['#7a3f35', '#4a4a50'] },
  mines: { walls: ['#5a4030', '#7a4f35', '#a9562f', '#6b4a35'], roofs: ['#7f8a55', '#6d7a4c'] }, // Røros: tarred logs and grass roofs
  fish: { walls: ['#c23b30', '#b8352b', '#c23b30', '#e0a63f'], roofs: ['#4a4a50', '#5b5f66'], quay: true },
  north: { walls: ['#f6f3ea', '#d9a441', '#c8463a', '#6fa3bd'], roofs: ['#4a4a50', '#6b4a42'] },
  rebuilt: { walls: ['#e8b64a', '#7fb09a', '#d9705a', '#8fb3cf', '#f2ead6'], roofs: ['#4a4a50', '#5b5f66'] }, // Finnmark, all built after 1945
} satisfies Record<string, Style>
const TOWNS: [...Coord, n: number, style: keyof typeof STYLES, church?: string][] = [
  [58.15, 8.0, 7, 'south', '#cfc8ba'], [58.46, 8.77, 6, 'south'], [58.03, 7.45, 4, 'south'], [58.29, 6.66, 4, 'south'], [58.87, 9.41, 4, 'south'],
  [58.97, 5.73, 8, 'south', '#cfc8ba'], [58.45, 6.0, 3, 'south'], [59.41, 5.27, 5, 'west'],
  [60.39, 5.32, 10, 'west', '#cfc8ba'], [61.6, 5.03, 4, 'west'], [60.63, 6.42, 4, 'west', '#cfc8ba'], [61.23, 7.1, 3, 'west'], [61.9, 6.0, 3, 'west'], [60.07, 6.55, 3, 'west'],
  [62.47, 6.15, 8, 'stone'], [62.74, 7.16, 5, 'west'], [63.11, 7.73, 6, 'west'], [62.57, 7.69, 3, 'west'],
  [59.74, 10.2, 5, 'east'], [59.27, 10.41, 4, 'east'], [59.2, 9.61, 5, 'east'], [59.67, 9.65, 4, 'east', '#a9563f'], [59.21, 10.95, 6, 'east'], [60.19, 12.0, 4, 'east'],
  [60.8, 11.07, 6, 'east'], [61.11, 10.47, 5, 'east', '#f6f3ea'], [60.8, 10.69, 4, 'east'], [60.88, 11.56, 4, 'east'], [60.17, 10.25, 4, 'east'], [60.98, 9.25, 3, 'mines'], [61.77, 9.54, 3, 'mines'], [62.59, 9.69, 3, 'east'],
  [62.575, 11.38, 7, 'mines', '#f6f3ea'], [61.88, 12.05, 2, 'mines'],
  [63.43, 10.4, 10, 'west', '#a7b0ac'], [63.75, 11.3, 4, 'east'], [64.01, 11.5, 4, 'east'], [64.47, 11.5, 4, 'east'], [63.7, 9.6, 3, 'east'], [63.72, 8.75, 3, 'fish'], [64.86, 11.23, 3, 'fish'],
  [65.47, 12.2, 3, 'north'], [65.84, 13.19, 4, 'north'], [66.31, 14.14, 5, 'north'], [66.02, 12.63, 3, 'fish'], [67.28, 14.4, 7, 'north', '#e6e0d2'], [67.26, 15.39, 3, 'north'], [68.44, 17.42, 6, 'north'],
  [67.93, 13.09, 5, 'fish'], [68.08, 13.55, 4, 'fish'], [68.23, 14.56, 7, 'fish', '#f0c65a'], [68.15, 14.2, 4, 'fish'], [68.57, 14.91, 4, 'north'], [68.69, 15.41, 3, 'north'],
  [68.8, 16.54, 5, 'north'], [69.65, 18.96, 9, 'north', '#f6f3ea'], [69.23, 17.98, 3, 'north'], [69.05, 18.5, 3, 'north'],
  [69.97, 23.27, 6, 'rebuilt'], [70.66, 23.68, 6, 'rebuilt', '#f6f3ea'], [70.98, 25.97, 4, 'rebuilt'], [70.05, 24.97, 3, 'rebuilt'], [71.04, 27.85, 3, 'rebuilt'], [70.37, 31.1, 4, 'rebuilt'], [70.07, 29.75, 4, 'rebuilt'], [69.73, 30.04, 5, 'rebuilt'], [69.47, 25.51, 3, 'rebuilt'], [69.01, 23.04, 3, 'rebuilt', '#f6f3ea'],
]
/** Lone farms: a red barn, a white house. */
const BARNS = 46
/** Lighthouses, with their colours as they are. */
const LIGHTS: [...Coord, high: number, tower: string, band: string, lamp: string][] = [[57.985, 7.05, 0.26, '#f6f3ea', '#f6f3ea', '#c8372d'], [59.03, 10.53, 0.42, '#a5302a', '#f6f3ea', '#a5302a'], [69.32, 16.12, 0.42, '#b8322a', '#b8322a', '#b8322a'], [71.09, 28.22, 0.4, '#b8322a', '#f6f3ea', '#b8322a']]

interface World {
  spot: Spot
  height: Height
  county(x: number, z: number): string | undefined
  /** How far it is to every railway and every ship route, up to about 0.3. */
  ways: ((x: number, z: number) => number)[]
  /** Landmarks and sights: where, and how much room they need. */
  taken: [x: number, z: number, r: number][]
  lake(x: number, z: number): number
  farmed(x: number, z: number, m: number): boolean
}
/** How thick the forest is in each county, and how much of it is spruce and pine. The rest is birch. */
const WOODS: Record<string, [thick: number, dark: number]> = {
  innlandet: [0.95, 0.95], akershus: [0.8, 0.92], oslo: [0.6, 0.9], ostfold: [0.6, 0.85], buskerud: [0.85, 0.92], telemark: [0.8, 0.9], vestfold: [0.45, 0.6], agder: [0.7, 0.75], rogaland: [0.2, 0.4], vestland: [0.32, 0.45], 'more-romsdal': [0.35, 0.5],
  trondelag: [0.75, 0.92], nordland: [0.5, 0.6], troms: [0.4, 0.08], finnmark: [0.2, 0.05],
}

export function dress(kit: Kit, map: T.Object3D, { spot, height, county, ways, taken, lake, farmed }: World) {
  // All of it stands apart from the ground, so that a celebration that paints or covers the map can put it away.
  const root = kit.live(map); root.name = 'countryside'
  const rail = (x: number, z: number) => Math.min(...ways.map((f) => f(x, z))), room = (x: number, z: number, r: number) => taken.every(([a, b, c]) => Math.hypot(x - a, z - b) > c + r)
  /** The border between two counties is a line on the ground, and nothing stands on it. */
  const inland = (x: number, z: number, r = 0.12) => { const c = county(x, z); return [[r, 0], [-r, 0], [0, r], [0, -r]].every(([a, b]) => county(x + a, z + b) === c) }
  const built: P2[] = [], homes: { at: T.Vector3; who: string }[] = [], panes = new Map<string, T.MeshStandardMaterial>(), apart = (x: number, z: number, d: number) => built.every(([a, b]) => Math.hypot(x - a, z - b) > d)

  /** The windows of a county are its own: they stay dark until everything in it is found. */
  const window = (who: string) => { let m = panes.get(who); if (!m) { m = kit.window.clone(); m.userData = kit.window.userData; panes.set(who, m) } return m }

  /** A house as small as a town is here: 0.2 long, with lights in the windows. */
  const house = (x: number, z: number, turn: number, wall: string, roof: string, { w = 0.13, d = 0.17, h = 0.09, up = 0.07, y = height(x, z) } = {}) => {
    const c = Math.cos(turn), s = Math.sin(turn), low = Math.min(...[-1, 1].flatMap((i) => [-1, 1].map((j) => height(x + (c * i * w + s * j * d) / 2, z + (c * j * d - s * i * w) / 2)))), g = kit.group(root, x, y, z), who = county(x, z) ?? '', lit = window(who)
    g.rotation.y = turn
    if (y - low > 0.005) kit.box(g, '#8d8a82', w * 0.96, y - Math.max(-0.05, low) + 0.02, d * 0.96, 0, Math.max(-0.05, low) - y - 0.02, 0)
    kit.cut(g, wall, [[-w / 2, 0], [w / 2, 0], [w / 2, h], [0, h + up], [-w / 2, h]], d)
    const slope = Math.atan2(up, w / 2), long = Math.hypot(up, w / 2) + 0.02
    for (const k of [-1, 1]) {
      kit.box(g, roof, long, 0.016, d + 0.03, (k * w) / 4 + k * 0.005, h + up / 2 - 0.004, 0).rotation.z = -k * slope
      for (const u of [-0.25, 0.25]) kit.box(g, dice(x + u, z + k) > 0.3 ? lit : kit.windowOff, 0.006, 0.032, 0.034, (k * w) / 2, h * 0.42, u * d)
      kit.box(g, dice(x, z + k) > 0.3 ? lit : kit.windowOff, 0.034, 0.034, 0.006, 0, h * 0.62, (k * d) / 2)
    }
    built.push([x, z]); homes.push({ at: new T.Vector3(x, y + 0.2, z), who })
    return g
  }
  const church = (x: number, z: number, turn: number, wall: string) => {
    const g = house(x, z, turn, wall, '#4a4f55', { w: 0.14, d: 0.25, h: 0.13, up: 0.1 })
    kit.box(g, wall, 0.085, 0.24, 0.085, 0, 0, 0.15); kit.cone(g, '#4a4f55', 0.068, 0.19, 0, 0.24, 0.15, 4).rotation.y = TAU / 8
  }
  /** The nearest free and fairly level spots around a place. */
  const plots = (lat: number, lon: number, n: number, gap: number, wet = false, wide = 0.09) => {
    const c = spot(lat, lon), found: P2[] = []
    const at = (i: number): P2 => { const a = i * 2.4 + lat * 9, r = 0.055 * Math.sqrt(i); return [c.x + Math.cos(a) * r, c.z + Math.sin(a) * r] }
    const fits = (i: number) => {
      const [x, z] = at(i), hs = [0, 1, 2, 3].map((k) => height(x + Math.cos((k * TAU) / 4) * wide, z + Math.sin((k * TAU) / 4) * wide)), low = Math.min(...hs), high = Math.max(...hs)
      if (wet ? height(x, z) < -0.02 || height(x, z) > 0.09 || low > 0.03 : low < 0.012 || high - low > 0.13) return false
      return !(rail(x, z) < 0.14 + wide || lake(x, z) < 0.14 || !room(x, z, 0.12) || !apart(x, z, gap) || !inland(x, z))
    }
    for (let i = 0; found.length < n && (i = first(i, 260, fits)) < 260; i++) { found.push(at(i)); built.push(at(i)) }
    return found
  }

  // Towns. Their streets run along the slope, so the houses of one town stand more or less the same way.
  for (const [i, [lat, lon, n, name, spire]] of TOWNS.entries()) {
    const { walls, roofs, quay, tall }: Style = STYLES[name]
    if (spire) for (const [x, z] of plots(lat, lon, 1, 0.3, false, 0.15)) church(x, z, dice(i, 3) * TAU, spire)
    for (const [k, [x, z]] of plots(lat, lon, n, 0.2, quay).entries()) {
      const e = 0.12, turn = Math.atan2(height(x + e, z) - height(x - e, z), height(x, z + e) - height(x, z - e)) + (dice(k, i) - 0.5) * 0.3, big = 0.9 + 0.3 * dice(k, i + 5), look = { w: 0.13 * big, d: 0.17 * big, h: (tall ? 0.17 : 0.12) * big, up: (tall ? 0.09 : 0.065) * big }
      if (!quay) { house(x, z, turn, walls[k % walls.length], roofs[k % roofs.length], look); continue }
      const y = Math.max(0.06, height(x, z) + 0.03), g = house(x, z, turn, walls[k % walls.length], roofs[k % roofs.length], { ...look, y })
      for (const child of [...g.children]) if ((child as T.Mesh).geometry && child.position.y < -0.01) child.removeFromParent()
      kit.box(g, '#9b7a58', 0.18, 0.012, 0.23, 0, -0.012, 0)
      for (const a of [-0.07, 0.07]) for (const b of [-0.095, 0.095]) kit.box(g, '#6b4a35', 0.014, y + 0.06, 0.014, a, -y - 0.06, b)
    }
  }
  // Farms among the fields.
  const yard = (i: number): P2 => { const [lat, lon, km] = FARMS[i % FARMS.length], c = spot(lat, lon), a = dice(i, 21) * TAU, r = Math.sqrt(dice(i, 22)) * km * KM; return [c.x + Math.cos(a) * r, c.z + Math.sin(a) * r] }
  const ploughed = (i: number) => {
    const [x, z] = yard(i), h = height(x, z)
    return !(h < 0.04 || !farmed(x, z, 100) || rail(x, z) < 0.3 || lake(x, z) < 0.25 || !room(x, z, 0.25) || !apart(x, z, 0.5) || !inland(x, z, 0.3) || Math.abs(height(x + 0.2, z) - h) > 0.08 || Math.abs(height(x, z + 0.2) - h) > 0.08)
  }
  for (let i = 0, n = 0; n < BARNS && (i = first(i, 2600, ploughed)) < 2600; i++, n++) {
    const [x, z] = yard(i), turn = dice(i, 23) * TAU
    house(x, z, turn, '#b23a2e', '#5b5f66', { w: 0.14, d: 0.25, h: 0.1, up: 0.08 }); house(x + Math.cos(turn) * 0.23, z - Math.sin(turn) * 0.23, turn + TAU / 4, '#f6f3ea', '#7a3f35', { w: 0.11, d: 0.15 })
  }
  // Lighthouses, each on its rock.
  for (const [lat, lon, high, tower, band, lamp] of LIGHTS) {
    const c = spot(lat, lon); let at: P2 = [c.x, c.z]
    for (let i = 0; i < 90 && (rail(...at) < 0.28 || !room(...at, 0.15) || !apart(...at, 0.22)); i++) at = [c.x + Math.cos(i * 2.4) * 0.06 * Math.sqrt(i), c.z + Math.sin(i * 2.4) * 0.06 * Math.sqrt(i)]
    const y = Math.max(0.03, height(...at)), g = kit.group(root, at[0], y, at[1])
    kit.disk(g, '#8d9088', 0.12, y + 0.08, 0, -y - 0.07, 0, 0.09, 7)
    for (const [k, colour] of [tower, band, tower].entries()) kit.disk(g, colour, 0.044 - k * 0.006, high / 3, 0, (k * high) / 3, 0, 0.038 - k * 0.006, 10)
    kit.disk(g, lamp, 0.042, 0.012, 0, high, 0, 0.042, 10); kit.disk(g, kit.glow('#fff0b0', '#dfeef2', 1.6), 0.022, 0.05, 0, high + 0.012, 0, 0.022, 8); kit.cone(g, lamp, 0.034, 0.035, 0, high + 0.062, 0, 8)
    built.push(at)
  }

  details({ kit, root, spot, height, plots })

  // Forest: dark spruce in the east and in Trøndelag, birch up north and near the tree line, which comes down from 1,100 metres to almost nothing.
  const cone = new T.ConeGeometry(1, 1, 6, 1, true).translate(0, 0.5, 0), crown = new T.IcosahedronGeometry(1, 0), DARK = ['#2f6148', '#2a5641', '#38694c', '#33664a'], PALE = ['#8dbb52', '#7fb04c', '#9cc65c']
  const tree = (i: number) => { const x = -21 + 36 * dice(i, 1), z = -23 + 42 * dice(i, 2); return { x, z, h: height(x, z), line: lerp(0.72, 0.3, ramp(-z, -4, 18)) } }
  const grows = (i: number) => {
    const { x, z, h, line } = tree(i); if (h < 0.05) return false
    const [thick] = WOODS[county(x, z) ?? ''] ?? [0]
    return !(h > line || dice(i, 3) > thick * (0.85 + 0.5 * Math.sin(x * 2.3) * Math.sin(z * 1.9)) * (h > line * 0.75 ? 0.5 : 1) || (farmed(x, z, 100) && dice(i, 4) > 0.12)
      || rail(x, z) < 0.19 || lake(x, z) < 0.09 || !room(x, z, 0.08) || !apart(x, z, 0.17) || !inland(x, z))
  }
  for (let i = 0, n = 0; n < 2800 && (i = first(i, 40000, grows)) < 40000; i++, n++) {
    const { x, z, h, line } = tree(i), who = county(x, z), [, dark] = WOODS[who ?? ''] ?? [0, 0]
    const size = (0.21 + 0.13 * dice(i, 5)) * (who === 'finnmark' ? 0.75 : 1), spruce = dice(i, 6) < dark * (h > line * 0.8 ? 0.6 : 1)
    if (spruce) for (const [r, high, y] of [[0.33, 0.62, 0.02], [0.23, 0.56, 0.44]]) kit.mesh(root, cone, DARK[i % 4], x, h - 0.02 + y * size, z).scale.set(r * size, high * size, r * size)
    else { kit.box(root, '#ece7dc', 0.05 * size, 0.5 * size, 0.05 * size, x, h - 0.02, z); const c = kit.mesh(root, crown, PALE[i % 3], x, h - 0.02 + 0.66 * size, z); c.scale.set(0.27 * size, 0.36 * size, 0.27 * size); c.rotation.y = i }
  }
  // The warm glow over every house after dark. It is one cloud of points, so a whole country of lights costs as much as one lamp.
  const lamps = dust(root, homes.length), last = new Map<string, number>()
  return (night: number, awake: (county: string) => number) => {
    lamps.power.value = 0.7 * night
    let news = false
    for (const [who, m] of panes) { const k = awake(who); shine(m, night * k); if (last.get(who) !== k) { last.set(who, k); news = true } }
    if (!news) return
    homes.forEach(({ at, who }, i) => lamps.put(i, at, 0.6, GOLD, last.get(who)))
    lamps.send()
  }
}

/** Small things that belong to one corner of the country. None of them counts as a find: they are there for whoever comes close. */
function details({ kit, root, spot, height, plots }: { kit: Kit; root: T.Object3D; spot: Spot; height: Height; plots(lat: number, lon: number, n: number, gap: number, wet?: boolean): P2[] }) {
  const stand = ([x, z]: P2, turn = 0) => { const g = kit.group(root, x, height(x, z), z); g.rotation.y = turn; return g }
  // Stave churches, tarred black, one roof on top of the other: Borgund, Lom, Ringebu, Hopperstad and Røldal.
  for (const [i, [lat, lon]] of ([[61.05, 7.81], [61.84, 8.57], [61.51, 10.17], [61.08, 6.57], [59.83, 6.83]] as Coord[]).entries()) for (const at of plots(lat, lon, 1, 0.3)) {
    const g = stand(at, 0.5 + i), tar = '#4a3226', roof = '#33241d'
    kit.box(g, '#8d8a82', 0.2, 0.08, 0.26, 0, -0.07, 0)
    for (const [w, d, y, h, up] of [[0.19, 0.25, 0, 0.055, 0.07], [0.12, 0.17, 0.09, 0.08, 0.09], [0.06, 0.07, 0.23, 0.05, 0.05]]) {
      kit.cut(g, tar, [[-w / 2, 0], [w / 2, 0], [w / 2, h], [0, h + up], [-w / 2, h]], d, 0, y, 0)
      const a = Math.atan2(up, w / 2), l = Math.hypot(up, w / 2) + 0.018; for (const s of [-1, 1]) kit.box(g, roof, l, 0.013, d + 0.025, (s * w) / 4, y + h + up / 2 - 0.004, 0).rotation.z = -s * a
    }
    kit.cone(g, roof, 0.028, 0.15, 0, 0.32, 0, 4); for (const s of [-1, 1]) kit.rod(g, roof, [0, 0.25, s * 0.09], [0, 0.29, s * 0.13], 0.006)
  }
  // Musk oxen on Dovrefjell.
  for (const [i, at] of plots(62.27, 9.35, 4, 0.16).entries()) {
    const g = stand(at, i * 1.9); g.scale.setScalar(i === 3 ? 0.6 : 1)
    kit.ball(g, '#4a3425', 0.075, 0, 0.075, 0, 0.055, 0.042); kit.ball(g, '#5e4530', 0.045, 0.035, 0.105, 0, 0.035, 0.035); kit.ball(g, '#38281d', 0.028, 0.088, 0.07, 0, 0.034, 0.024); kit.box(g, '#38281d', 0.11, 0.045, 0.06, 0, 0, 0)
    for (const s of [-1, 1]) kit.rod(g, '#d9ccb0', [0.09, 0.095, s * 0.012], [0.1, 0.068, s * 0.035], 0.006)
  }
  // Fruit trees in flower along the Hardangerfjord.
  for (const [i, at] of [...plots(60.33, 6.66, 9, 0.12), ...plots(60.2, 6.4, 5, 0.12)].entries()) { const g = stand(at); kit.box(g, '#7a5a42', 0.014, 0.06, 0.014); kit.ball(g, i % 3 ? '#fbe3ea' : '#f6c6d6', 0.048, 0, 0.088, 0, 0.042) }
  // Sheep in the south-west.
  for (const [i, at] of [...plots(58.6, 5.95, 6, 0.14), ...plots(59.3, 6.35, 7, 0.14), ...plots(61.35, 5.6, 5, 0.14)].entries()) { const g = stand(at, i * 2.3); kit.ball(g, '#f8f5ec', 0.036, 0, 0.042, 0, 0.029, 0.026); kit.ball(g, i % 4 ? '#f2ecdf' : '#3a3230', 0.015, 0.038, 0.052, 0); kit.box(g, '#4a403c', 0.036, 0.022, 0.024) }
}
