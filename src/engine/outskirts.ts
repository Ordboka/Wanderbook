// The city around a neighbourhood: a pale ring outside the scene, where its streets and its river run on into the places next door.
import * as T from 'three'
import { known } from './answers'
import { dashes, within } from './border'
import { PARENT, type Ground } from './beyond'
import { TAU, dice, lerp } from './ease'
import { colour, type Kit, type P2, type Paint } from './kit'

/** The pale tones of everything that belongs to somebody else. */
export const PALE = { ground: '#b7bca7', green: '#a9b795', tree: '#9cab8a', road: '#a3a69a', wall: '#e3e2d6', wall2: '#d6d5c8', roof: '#bdb9ad', dark: '#aaa89d' }
/** The same under snow. */
export const PALE_SNOW: typeof PALE = { ground: '#cfd6d5', green: '#c2ccca', tree: '#a5b3ad', road: '#b0b7b8', wall: '#dcdad0', wall2: '#cdccc3', roof: '#e4e8e8', dark: '#adb1af' }

export interface Outskirts {
  /** The rim of the scene itself, and the rim of the island, which has to be laid out that wide already. */
  from: number
  to: number
  /** An island that is a slanted oval: the same numbers as for `kit.island`. `from` and `to` are then half its length. */
  oval?: { x: number; z: number; squeeze: number; turn: number }
  /** How far the middle of the island is moved from the middle of the scene, so that the ring is wide on the land side and nothing at all out at sea. The same for `kit.island`. */
  shift?: P2
  /** The scene's own ground colour close to its rim. */
  own: string | ((x: number, z: number) => string)
  height?(x: number, z: number): number
  /** Where the ground begins that way, if it is not right at the rim. */
  start?(x: number, z: number): number
  /** How far out our own ground goes that way, if it is not just past the rim. */
  ends?(x: number, z: number): number
  /** Who lives where, by folder: from one compass point to another, in degrees clockwise from the top of the map. */
  next: Record<string, [from: number, to: number]>
  /** Streets that run on, from the rim and outwards. */
  roads?: { line: P2[]; width: number; color?: string }[]
  water?: { line: P2[]; width: number; paint: Paint }[]
  /** Leave room here: [x, z, radius]. */
  keep?: [number, number, number][]
  /** Parks and gardens: trees grow here instead of houses. */
  green?: [number, number, number][]
  /** Which way the houses are turned. */
  turn?: number
  /** For a place by the sea: outlines of the land out there, which may run in under the scene. The rest of the ring stays open water. */
  shores?: P2[][]
  tones?: typeof PALE
  /** Instead of `shores`: how far inland a spot is, and less than nothing out at sea. */
  inland?(x: number, z: number): number
  /** The share of the plots that have a house (1 is a city), and how many of the others have a tree, up to the `treeline`. */
  houses?: number
  woods?: number
  treeline?: number
}

/** The cut through the ground at a rim or a shore. */
const BANK = '#cfc8b2'

/** Draws the ring. Returns what `beyond` needs, so that the neighbours get their signs and can be tapped. */
export function outskirts(kit: Kit, root: T.Object3D, { from, to, oval = { x: 0, z: 0, squeeze: 1, turn: 0 }, shift: [sx, sz] = [0, 0], own, height: land = () => 0, start = () => from - 0.05, ends: past = () => from + 0.55, next, roads = [], water = [], keep = [], green = [], turn = 0, shores, tones = PALE, inland: deep, houses = 1, woods = 0, treeline = Infinity }: Outskirts): Ground {
  const { x: cx, z: cz } = oval, co = Math.cos(oval.turn), si = Math.sin(oval.turn)
  /** How far out a spot is, counted along the length of the oval. */
  const far = (x: number, z: number) => Math.hypot(((x - cx) * co - (z - cz) * si) / oval.squeeze, (x - cx) * si + (z - cz) * co)
  /** The same from the middle of the island: `to` at its rim. */
  const wide = (x: number, z: number) => far(x - sx, z - sz)
  /** The steps of the land inside turn into slopes out here, softer the further out. */
  const height = known((x: number, z: number) => { const soft = Math.min(1.1, (far(x, z) - from) * 0.9); if (soft < 0.05) return land(x, z); let sum = land(x, z); for (let i = 0; i < 12; i++) { const a = (i / 6) * TAU, r = i < 6 ? soft : soft / 2; sum += land(x + Math.cos(a) * r, z + Math.sin(a) * r) } return shores || deep ? Math.max(0, sum / 13) : sum / 13 })
  const degrees = (x: number, z: number) => ((Math.atan2(x - cx, cz - z) / TAU + 1) % 1) * 360, seed = from * 3.7
  /** Our own ground ends in a soft line, not in a perfect circle. */
  const edge = (a: number) => { const w = (a / 360) * TAU; return past(...spot(a, from)) + 0.32 * Math.sin(w * 3 + seed) + 0.2 * Math.sin(w * 7 + seed * 2) }
  const ours = (x: number, z: number) => far(x, z) < edge(degrees(x, z))
  const spot = (a: number, r: number): P2 => { const x = Math.sin((a / 360) * TAU), z = -Math.cos((a / 360) * TAU), k = r / far(cx + x, cz + z); return [cx + x * k, cz + z * k] }
  /** How far out the rim of the island is that way. */
  const rim = (a: number) => { if (!sx && !sz) return to; let lo = 0, hi = to * 2; for (let i = 0; i < 24; i++) { const k = (lo + hi) / 2; if (wide(...spot(a, k)) < to) lo = k; else hi = k } return lo }
  const inside = (a: number, [b, c]: [number, number]) => (b <= c ? a >= b && a < c : a >= b || a < c)
  /** How far inland a spot is. Less than nothing: out at sea. */
  const inland = (x: number, z: number) => {
    if (deep) return deep(x, z)
    if (!shores) return 9
    let near = 9; for (const s of shores) s.forEach(([bx, bz], i) => { const [ax, az] = s.at(i - 1)!, dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); near = Math.min(near, Math.hypot(x - ax - t * dx, z - az - t * dz)) })
    return shores.some((s) => within(s, x, z)) ? near : -near
  }
  const parks = (x: number, z: number) => green.some(([a, b, r]) => Math.hypot(a - x, b - z) < r)

  // The ground, laid in small tiles over the shape of the land, with a wall down to the island at its outer rim.
  const pos: number[] = [], col: number[] = [], tone = new T.Color(), turns = 300, rows = Math.ceil((to + Math.hypot(sx, sz) - from) / 0.25)
  const tri = (c: string, k: number, ...v: [number, number, number][]) => { tone.copy(colour(c)).multiplyScalar(k); for (const p of v) { pos.push(...p); col.push(tone.r, tone.g, tone.b) } }
  const rims = Array.from({ length: turns + 1 }, (_, i) => Math.max(from, rim((i / turns) * 360) + (shores || deep ? 0.02 : -0.01))) // out over the corners of the island, or they shine through as dashes
  const at = (i: number, j: number): [number, number, number] => { const a = (i / turns) * 360, first = start(...spot(a, from)), [x, z] = spot(a, first + ((rims[i] - first) * j) / rows); return [x, height(x, z) + Math.min(0.03, 0.01 + j * 0.005), z] }
  type Spot = [x: number, y: number, z: number, inland: number]
  /** One triangle, cut along the shore, with a low bank down to the water. */
  const piece = (paint: string, k: number, ...v: Spot[]) => {
    if (v.every((p) => p[3] >= 0)) return tri(paint, k, ...v.map(([x, y, z]): [number, number, number] => [x, y, z]))
    const kept: [number, number, number][] = []; let out = -1
    v.forEach((p, i) => { const q = v[(i + 1) % 3], t = p[3] / (p[3] - q[3]); if (p[3] >= 0) kept.push([p[0], p[1], p[2]]); if (p[3] >= 0 !== q[3] >= 0) { if (p[3] >= 0) out = kept.length; kept.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t]) } })
    if (out < 0) return
    for (let i = 1; i < kept.length - 1; i++) tri(paint, k, kept[0], kept[i], kept[i + 1])
    const p = kept[out], q = kept[(out + 1) % kept.length]; tri(BANK, 1, q, p, [q[0], 0, q[2]]); tri(BANK, 1, p, [p[0], 0, p[2]], [q[0], 0, q[2]])
  }
  const grid = Array.from({ length: turns + 1 }, (_, i) => Array.from({ length: rows + 1 }, (_, j): Spot => { const p = at(i, j); return [...p, inland(p[0], p[2])] })), foot = shores || deep ? -0.165 : 0
  for (let i = 0; i < turns; i++) {
    for (let j = 0; j < rows; j++) {
      const a = grid[i][j], b = grid[i + 1][j], c = grid[i][j + 1], d = grid[i + 1][j + 1], x = (a[0] + d[0]) / 2, z = (a[2] + d[2]) / 2, mine = ours(x, z)
      const paint = mine ? (typeof own === 'string' ? own : own(x, z)) : parks(x, z) ? tones.green : tones.ground, k = mine ? 1 : 0.985 + 0.03 * dice(i, j)
      piece(paint, k, a, b, c); piece(paint, k, b, d, c)
    }
    const [ax, ay, az, dry] = grid[i][rows], [bx, by, bz, dry2] = grid[i + 1][rows]
    if (dry >= 0 && dry2 >= 0 && (ay > 0.1 || by > 0.1)) { tri(BANK, 1, [ax, ay, az], [bx, by, bz], [ax, foot, az]); tri(BANK, 1, [bx, by, bz], [bx, foot, bz], [ax, foot, az]) }
  }
  kit.mesh(root, kit.colored(pos, col), '#ffffff')
  if (!shores && !deep) { const g = kit.group(root, cx + sx, 0, cz + sz); g.rotation.y = oval.turn; g.scale.x = oval.squeeze; kit.lathe(g, tones.ground, [[to + 0.02, -0.165], [to + 0.02, 0.03]], 0, 0, 0, 72) } // around the side of the island

  /** A ribbon over that ground, cut off at the rim of the island. */
  const ribbon = (paint: Paint, line: P2[], width: number, lift: number, abroad = false) => {
    const curve = new T.CatmullRomCurve3(line.map(([x, z]) => new T.Vector3(x, 0, z))), n = Math.ceil(curve.getLength() / 0.2 - 1e-9), p: number[] = [], nor: number[] = [], ix: number[] = []
    for (let i = 0; i <= n; i++) {
      const v = curve.getPointAt(i / n), d = curve.getTangentAt(i / n), y = height(v.x, v.z) + lift
      for (const s of [-1, 1]) { let x = v.x - (s * d.z * width) / 2, z = v.z + (s * d.x * width) / 2; const k = (to - 0.03) / wide(x, z); if (k < 1) { x = cx + sx + (x - cx - sx) * k; z = cz + sz + (z - cz - sz) * k } p.push(x, y, z); nor.push(0, 1, 0) }
      if (i < n && !(abroad && ours(v.x, v.z)) && inland(v.x, v.z) > -0.02) { const k = i * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2) }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(ix); kit.mesh(root, g, paint)
    return curve.getSpacedPoints(n)
  }
  const busy: [number, number, number][] = [...keep]
  for (const w of water) { ribbon(tones.green, w.line, w.width + 1.1, 0.045, true); for (const v of ribbon(w.paint, w.line, w.width, 0.075)) busy.push([v.x, v.z, w.width / 2 + 0.75]) }
  for (const [i, r] of roads.entries()) for (const v of ribbon(r.color ?? tones.road, r.line, r.width, 0.06 + 0.0012 * (i % 8))) busy.push([v.x, v.z, r.width / 2 + 0.6])

  // Houses and trees. They only have to look like more of the same city from far away.
  const free = (x: number, z: number, room: number) => !busy.some(([a, b, r]) => Math.hypot(a - x, b - z) < r + room)
  const flat = (x: number, z: number, r: number) => [[-r, 0], [r, 0], [0, -r], [0, r]].every(([a, b]) => Math.abs(height(x + a, z + b) - height(x, z)) < 0.05)
  // In rows with a street after every second one, turned like the city next to them.
  const c0 = Math.cos(turn), s0 = Math.sin(turn), many = Math.ceil((to * Math.max(1, oval.squeeze) + Math.hypot(cx + sx, cz + sz)) / 1.12)
  for (let i = -many; i <= many; i++) for (let j = -many; j <= many; j++) {
    const u = i * 1.34 + Math.floor(i / 3) * 0.75, v = j * 1.12 + Math.floor(j / 2) * 0.95, x = u * c0 + v * s0, z = -u * s0 + v * c0, r = far(x, z), y = height(x, z)
    if (wide(x, z) > to - 0.85 || r < edge(degrees(x, z)) + 0.85 || parks(x, z) || inland(x, z) < 1 || dice(i * 7 + 1, j * 3) >= houses) continue
    if (!flat(x, z, 0.6)) continue
    if (!free(x, z, 0.3) || dice(i * 3, j) < 0.1) { if (free(x, z, -0.1)) kit.tree(root, x, z, 0.5, y, tones.tree); continue }
    if (woods) busy.push([x, z, 0.85])
    const w = 1.3, h = 0.62 + 0.4 * dice(i, j), d = 0.9, g = kit.group(root, x, y - 0.02, z); g.rotation.y = turn
    kit.box(g, dice(j, i) > 0.5 ? tones.wall : tones.wall2, w, h, d); kit.cut(g, dice(i, j + 60) > 0.4 ? tones.roof : tones.dark, [[-d / 2 - 0.05, 0], [d / 2 + 0.05, 0], [0, 0.3]], w, 0, h, 0).rotation.y = Math.PI / 2
  }
  // Out in the country the trees stand in small groups.
  if (woods) for (let i = 0, n = Math.min(170, (to * to - from * from) * oval.squeeze * woods * 0.9); i < n; i++) {
    const a = dice(i, 41) * 360, r = lerp(from, to, dice(i, 42)), [x, z] = spot(a, r)
    for (let k = 0; k < 1 + Math.floor(dice(i, 43) * 3); k++) {
      const u = x + (dice(i, k + 44) - 0.5) * 1.3, v = z + (dice(i, k + 50) - 0.5) * 1.3, y = height(u, v)
      if (wide(u, v) < to - 0.3 && far(u, v) > edge(degrees(u, v)) + 0.3 && inland(u, v) > 0.35 && y < treeline && free(u, v, -0.2)) kit.tree(root, u, v, 0.42 + 0.33 * dice(i, k + 60), y, tones.tree)
    }
  }
  green.forEach(([a, b, r], k) => { for (let i = 0; i < r * r * 4; i++) { const w = dice(i, k + 20) * TAU, d = Math.sqrt(dice(i, k + 30)) * r, x = a + Math.cos(w) * d, z = b + Math.sin(w) * d; if (!ours(cx + (x - cx) * 0.985, cz + (z - cz) * 0.985) && wide(x, z) < to - 0.4 && inland(x, z) > 0.3 && free(x, z, -0.2)) kit.tree(root, x, z, 0.45 + 0.3 * dice(i, k), height(x, z), tones.tree) } })

  // Where we end, and faintly where one neighbour meets the next.
  const dry = (x: number, z: number, room = 0) => inland(x, z) > 0.08 && !water.some((w) => w.line.some(([a, b], i) => { const [c, d] = w.line[Math.min(i + 1, w.line.length - 1)]; for (let k = 0; k <= 1; k += 0.1) if (Math.hypot(a + (c - a) * k - x, b + (d - b) * k - z) < w.width / 2 + room) return true; return false }))
  dashes(kit, root, [Array.from({ length: 181 }, (_, i) => spot(i * 2, edge(i * 2)))], height, { wide: 0.07, lift: 0.09, inside: (x, z) => dry(x, z) })
  const ends = new Set(Object.values(next).flat())
  dashes(kit, root, [...ends].map((a) => [spot(a, edge(a)), spot(a, Math.max(edge(a), rim(a) - 0.2))]), height, { color: '#7d826f', wide: 0.075, lift: 0.09, inside: (x, z) => dry(x, z, 0.7) })
  return { own: (x, z) => ours(x, z), height: (x, z) => (inland(x, z) > 0 ? height(x, z) + 0.01 : -1), whose: (x, z) => { const a = degrees(x, z); return Object.keys(next).find((name) => inside(a, next[name])) ?? PARENT } }
}
