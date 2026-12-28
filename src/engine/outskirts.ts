// The city around a neighbourhood: a pale ring outside the scene, where its streets and its river run on into the places next door.
import * as T from 'three'
import { dashes } from './border'
import type { Ground } from './beyond'
import { TAU, dice } from './ease'
import type { Kit, P2, Paint } from './kit'

/** The pale tones of everything that belongs to somebody else. */
export const PALE = { ground: '#b7bca7', green: '#a9b795', tree: '#9cab8a', road: '#a3a69a', wall: '#e3e2d6', wall2: '#d6d5c8', roof: '#bdb9ad', dark: '#aaa89d' }

export interface Outskirts {
  /** The rim of the scene itself, and the rim of the island, which has to be laid out that wide already. */
  from: number
  to: number
  /** An island that is a slanted oval: the same numbers as for `kit.island`. `from` and `to` are then half its length. */
  oval?: { x: number; z: number; squeeze: number; turn: number }
  /** The scene's own ground colour close to its rim. */
  own: string | ((x: number, z: number) => string)
  height?(x: number, z: number): number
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
}

/** Draws the ring. Returns what `beyond` needs, so that the neighbours get their signs and can be tapped. */
export function outskirts(kit: Kit, root: T.Object3D, { from, to, oval = { x: 0, z: 0, squeeze: 1, turn: 0 }, own, height: land = () => 0, next, roads = [], water = [], keep = [], green = [], turn = 0 }: Outskirts): Ground {
  const { x: cx, z: cz } = oval, co = Math.cos(oval.turn), si = Math.sin(oval.turn)
  /** How far out a spot is, counted along the length of the oval. */
  const far = (x: number, z: number) => Math.hypot(((x - cx) * co - (z - cz) * si) / oval.squeeze, (x - cx) * si + (z - cz) * co)
  /** The steps of the land inside turn into slopes out here, softer the further out. */
  const height = (x: number, z: number) => { const soft = Math.min(1.1, (far(x, z) - from) * 0.9); if (soft < 0.05) return land(x, z); let sum = land(x, z); for (let i = 0; i < 12; i++) { const a = (i / 6) * TAU, r = i < 6 ? soft : soft / 2; sum += land(x + Math.cos(a) * r, z + Math.sin(a) * r) } return sum / 13 }
  const degrees = (x: number, z: number) => ((Math.atan2(x - cx, cz - z) / TAU + 1) % 1) * 360, seed = from * 3.7
  /** Our own ground ends in a soft line, not in a perfect circle. */
  const edge = (a: number) => { const w = (a / 360) * TAU; return from + 0.55 + 0.32 * Math.sin(w * 3 + seed) + 0.2 * Math.sin(w * 7 + seed * 2) }
  const ours = (x: number, z: number) => far(x, z) < edge(degrees(x, z))
  const spot = (a: number, r: number): P2 => { const x = Math.sin((a / 360) * TAU), z = -Math.cos((a / 360) * TAU), k = r / far(cx + x, cz + z); return [cx + x * k, cz + z * k] }
  const inside = (a: number, [b, c]: [number, number]) => (b <= c ? a >= b && a < c : a >= b || a < c)
  const parks = (x: number, z: number) => green.some(([a, b, r]) => Math.hypot(a - x, b - z) < r)

  // The ground, laid in small tiles over the shape of the land, with a wall down to the island at its outer rim.
  const pos: number[] = [], col: number[] = [], tone = new T.Color(), turns = 300, rows = Math.ceil((to - from) / 0.25)
  const tri = (c: string, k: number, ...v: [number, number, number][]) => { tone.set(c).multiplyScalar(k); for (const p of v) { pos.push(...p); col.push(tone.r, tone.g, tone.b) } }
  const at = (i: number, j: number): [number, number, number] => { const [x, z] = spot((i / turns) * 360, from - 0.05 + ((to - 0.01 - from + 0.05) * j) / rows); return [x, height(x, z) + 0.03, z] }
  for (let i = 0; i < turns; i++) {
    for (let j = 0; j < rows; j++) {
      const a = at(i, j), b = at(i + 1, j), c = at(i, j + 1), d = at(i + 1, j + 1), x = (a[0] + d[0]) / 2, z = (a[2] + d[2]) / 2, mine = ours(x, z)
      const paint = mine ? (typeof own === 'string' ? own : own(x, z)) : parks(x, z) ? PALE.green : PALE.ground, k = mine ? 1 : 0.985 + 0.03 * dice(i, j)
      tri(paint, k, a, b, c); tri(paint, k, b, d, c)
    }
    const a = at(i, rows), b = at(i + 1, rows)
    if (a[1] > 0.1 || b[1] > 0.1) { tri('#cfc8b2', 1, a, b, [a[0], 0, a[2]]); tri('#cfc8b2', 1, b, [b[0], 0, b[2]], [a[0], 0, a[2]]) }
  }
  kit.mesh(root, kit.colored(pos, col), '#ffffff')
  { const g = kit.group(root, cx, 0, cz); g.rotation.y = oval.turn; g.scale.x = oval.squeeze; kit.lathe(g, PALE.ground, [[to + 0.01, -0.165], [to + 0.01, 0.03]], 0, 0, 0, 72) } // around the side of the island

  /** A ribbon over that ground, cut off at the rim of the island. */
  const ribbon = (paint: Paint, line: P2[], width: number, lift: number, abroad = false) => {
    const curve = new T.CatmullRomCurve3(line.map(([x, z]) => new T.Vector3(x, 0, z))), n = Math.ceil(curve.getLength() / 0.2), p: number[] = [], nor: number[] = [], ix: number[] = []
    for (let i = 0; i <= n; i++) {
      const v = curve.getPointAt(i / n), d = curve.getTangentAt(i / n), y = height(v.x, v.z) + lift
      for (const s of [-1, 1]) { let x = v.x - (s * d.z * width) / 2, z = v.z + (s * d.x * width) / 2; const k = (to - 0.03) / far(x, z); if (k < 1) { x = cx + (x - cx) * k; z = cz + (z - cz) * k } p.push(x, y, z); nor.push(0, 1, 0) }
      if (i < n && !(abroad && ours(v.x, v.z))) { const k = i * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2) }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(ix); kit.mesh(root, g, paint)
    return curve.getSpacedPoints(n)
  }
  const busy: [number, number, number][] = [...keep]
  for (const w of water) { ribbon(PALE.green, w.line, w.width + 1.1, 0.045, true); for (const v of ribbon(w.paint, w.line, w.width, 0.075)) busy.push([v.x, v.z, w.width / 2 + 0.75]) }
  for (const r of roads) for (const v of ribbon(r.color ?? PALE.road, r.line, r.width, 0.06)) busy.push([v.x, v.z, r.width / 2 + 0.6])

  // Houses and trees. They only have to look like more of the same city from far away.
  const free = (x: number, z: number, room: number) => !busy.some(([a, b, r]) => Math.hypot(a - x, b - z) < r + room)
  const flat = (x: number, z: number, r: number) => [[-r, 0], [r, 0], [0, -r], [0, r]].every(([a, b]) => Math.abs(height(x + a, z + b) - height(x, z)) < 0.05)
  // In rows with a street after every second one, turned like the city next to them.
  const c0 = Math.cos(turn), s0 = Math.sin(turn), many = Math.ceil((to + Math.hypot(cx, cz)) / 1.3)
  for (let i = -many; i <= many; i++) for (let j = -many; j <= many; j++) {
    const u = i * 1.34 + Math.floor(i / 3) * 0.75, v = j * 1.12 + Math.floor(j / 2) * 0.95, x = u * c0 + v * s0, z = -u * s0 + v * c0, r = far(x, z), y = height(x, z)
    if (r > to - 0.85 || r < edge(degrees(x, z)) + 0.85 || parks(x, z) || !flat(x, z, 0.6)) continue
    if (!free(x, z, 0.3) || dice(i * 3, j) < 0.1) { if (free(x, z, -0.1)) kit.tree(root, x, z, 0.5, y, PALE.tree); continue }
    const w = 1.3, h = 0.62 + 0.4 * dice(i, j), d = 0.9, g = kit.group(root, x, y - 0.02, z); g.rotation.y = turn
    kit.box(g, dice(j, i) > 0.5 ? PALE.wall : PALE.wall2, w, h, d); kit.cut(g, dice(i, j + 60) > 0.4 ? PALE.roof : PALE.dark, [[-d / 2 - 0.05, 0], [d / 2 + 0.05, 0], [0, 0.3]], w, 0, h, 0).rotation.y = Math.PI / 2
  }
  green.forEach(([a, b, r], k) => { for (let i = 0; i < r * r * 4; i++) { const w = dice(i, k + 20) * TAU, d = Math.sqrt(dice(i, k + 30)) * r, x = a + Math.cos(w) * d, z = b + Math.sin(w) * d; if (!ours(cx + (x - cx) * 0.985, cz + (z - cz) * 0.985) && far(x, z) < to - 0.4 && free(x, z, -0.2)) kit.tree(root, x, z, 0.45 + 0.3 * dice(i, k), height(x, z), PALE.tree) } })

  // Where we end, and faintly where one neighbour meets the next.
  const dry = (x: number, z: number, room = 0) => !water.some((w) => w.line.some(([a, b], i) => { const [c, d] = w.line[Math.min(i + 1, w.line.length - 1)]; for (let k = 0; k <= 1; k += 0.1) if (Math.hypot(a + (c - a) * k - x, b + (d - b) * k - z) < w.width / 2 + room) return true; return false }))
  dashes(kit, root, [Array.from({ length: 181 }, (_, i) => spot(i * 2, edge(i * 2)))], height, { wide: 0.07, lift: 0.09, inside: (x, z) => dry(x, z) })
  const ends = new Set(Object.values(next).flat())
  dashes(kit, root, [...ends].map((a) => [spot(a, edge(a)), spot(a, to - 0.2)]), height, { color: '#7d826f', wide: 0.075, lift: 0.09, inside: (x, z) => dry(x, z, 0.7) })
  return { own: (x, z) => ours(x, z), height: (x, z) => height(x, z) + 0.01, whose: (x, z) => { const a = degrees(x, z); return Object.keys(next).find((name) => inside(a, next[name])) } }
}
