// Grey land around a place that says no more than `outside: {}`: the ground, the shores, the roads and the rivers at its rim are read off the
// finished scene, and run on into the rest of the county, or whatever it is a part of.
import * as T from 'three'
import type { Ground } from './beyond'
import { TAU, lerp, ramp } from './ease'
import type { Kit, P2, Paint } from './kit'
import { PALE, PALE_SNOW, outskirts } from './outskirts'

export interface Outside {
  /** How many times as wide the island gets. */
  wide?: number
  /** The share of the ground out there that has houses, and that has trees. */
  houses?: number
  woods?: number
  /** No trees above this height. */
  treeline?: number
  snow?: boolean
  /** Neighbours that are pages of their own: from and to in degrees clockwise from north. All the rest is the place that this one is a part of. */
  next?: Record<string, [from: number, to: number]>
  /** A far shore where the scene has open water at its rim: from and to in degrees clockwise from north, and how deep the land is (1 is the whole ring). */
  coast?: [from: number, to: number, deep?: number][]
  /** Open water where the rim has land that should not go on. */
  sea?: [from: number, to: number][]
  /** Roads the scene draws in its own way: they are carried on from where they meet the rim. */
  roads?: { line: P2[]; width: number; color?: string }[]
  /** The same for rivers, painted like the sea unless they say otherwise. */
  water?: { line: P2[]; width: number; paint?: Paint }[]
  /** Paths that end at the rim run on by themselves, unless this is false. */
  paths?: boolean
  /** How far inside the rim the land of the scene may end and still be taken to reach it. */
  gap?: number
  green?: [number, number, number][]
  keep?: [number, number, number][]
  own?: string
  turn?: number
}

/** So many looks at the ground on the way round. */
const LOOKS = 720
const inArc = (a: number, [b, c]: [number, number, ...unknown[]]) => (b <= c ? a >= b && a < c : a >= b || a < c)

type Rim = { high: Float32Array; wet: Uint8Array; tone: T.Color[]; paint: (T.Material | undefined)[] }
/** What lies on these circles: how high, what colour, and whether it is water. */
function readRims(root: T.Object3D, back: (x: number, z: number) => P2, radii: number[]): Rim[] {
  const rims = radii.map((): Rim => ({ high: new Float32Array(LOOKS).fill(-9), wet: new Uint8Array(LOOKS), tone: Array.from({ length: LOOKS }, () => new T.Color('#93c06c')), paint: [] })), low = Math.min(...radii)
  const home = root.matrixWorld.clone().invert(), m = new T.Matrix4(), v = new T.Vector3(), ball = new T.Sphere()
  const look = (o: T.Mesh) => {
    const g = o.geometry as T.BufferGeometry, p = g.attributes.position, c = g.attributes.color, paint = o.material as T.MeshStandardMaterial
    m.multiplyMatrices(home, o.matrixWorld)
    if (!g.boundingSphere) g.computeBoundingSphere()
    ball.copy(g.boundingSphere!).applyMatrix4(m)
    // Houses, trees and people are small. The ground is not.
    if (ball.radius < 1.6 || Math.hypot(...back(ball.center.x, ball.center.z)) + ball.radius * 2 < low) return
    // Most of a scene is not at its rim: find out for each corner first.
    const flat: P2[] = new Array(p.count), ys = new Float32Array(p.count), far = new Float32Array(p.count)
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); const q = back(v.x, v.z); flat[i] = q; ys[i] = v.y; far[i] = Math.sqrt(q[0] * q[0] + q[1] * q[1]) }
    for (let i = 0, n = g.index?.count ?? p.count; i < n; i += 3) {
      const i0 = g.index ? g.index.getX(i) : i, i1 = g.index ? g.index.getX(i + 1) : i + 1, i2 = g.index ? g.index.getX(i + 2) : i + 2, most = Math.max(far[i0], far[i1], far[i2])
      if (most < low) continue
      const ix = [i0, i1, i2], q = [flat[i0], flat[i1], flat[i2]], [[ax, az], [bx, bz], [cx, cz]] = q, det = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz)
      if (Math.abs(det) < 1e-9) continue
      const w = q.map(([x, z]) => (Math.atan2(z, x) / TAU) * LOOKS), a = w[0], spread = w.map((k) => k - a - Math.round((k - a) / LOOKS) * LOOKS)
      let from = Math.floor(a + Math.min(0, ...spread)), to = Math.ceil(a + Math.max(0, ...spread))
      if (to - from > LOOKS / 3) { from = 0; to = LOOKS - 1 }
      radii.forEach((r, at) => {
        if (most < r) return
        const rim = rims[at]
        for (let k = from; k <= to; k++) {
          const s = ((k % LOOKS) + LOOKS) % LOOKS, x = Math.cos((s / LOOKS) * TAU) * r, z = Math.sin((s / LOOKS) * TAU) * r
          const e = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / det, f = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / det
          if (e < -1e-6 || f < -1e-6 || e + f > 1 + 1e-6) continue
          const y = e * ys[i0] + f * ys[i1] + (1 - e - f) * ys[i2]
          if (y <= rim.high[s]) continue
          rim.high[s] = y; rim.wet[s] = paint.userData.water ? 1 : 0; rim.paint[s] = paint
          if (c) rim.tone[s].setRGB((c.getX(ix[0]) + c.getX(ix[1]) + c.getX(ix[2])) / 3, (c.getY(ix[0]) + c.getY(ix[1]) + c.getY(ix[2])) / 3, (c.getZ(ix[0]) + c.getZ(ix[1]) + c.getZ(ix[2])) / 3)
          else if (paint.color) rim.tone[s].copy(paint.color)
        }
      })
    }
  }
  const visit = (o: T.Object3D) => {
    if (o.userData.live && o.userData.folded !== false) return
    if (o instanceof T.Mesh && (o.material as T.Material).visible && !(o.material as T.Material).transparent) look(o)
    o.children.forEach(visit)
  }
  visit(root)
  return rims
}

/** Draws the grey land. Returns what `beyond` needs. */
export function surroundings(kit: Kit, root: T.Object3D, { wide = 1.27, houses = 0.2, woods = 0.7, treeline = Infinity, snow = false, next = {}, coast = [], sea = [], roads = [], water = [], paths = true, gap = 1.15, green, keep, own, turn }: Outside, north = 0): Ground {
  const isle = kit.land.isle
  if (!isle) throw new Error('`outside` needs an island to go around')
  root.updateWorldMatrix(true, true)
  const move = root.matrixWorld.clone().invert().multiply(isle.parent.matrixWorld), O = new T.Vector3(isle.x, 0, isle.z).applyMatrix4(move)
  const { r: from, squeeze, turn: lean } = isle, to = from * wide, co = Math.cos(lean), si = Math.sin(lean), tones = snow ? PALE_SNOW : PALE
  /** From the map to a circle around the middle, and from there to the map. */
  const back = (x: number, z: number): P2 => [((x - O.x) * co - (z - O.z) * si) / squeeze, (x - O.x) * si + (z - O.z) * co]
  const at = (u: number, v: number): P2 => [O.x + u * squeeze * co + v * si, O.z - u * squeeze * si + v * co]
  // The scene may end a little before its rim, in a straight line or in a steep edge. So look further in too, and begin where the land is itself.
  const steps = [0.12]; while (steps.at(-1)! < gap) steps.push(steps.at(-1)! + 0.35)
  const rims = readRims(root, back, steps.map((g) => from - g)), wrap = (i: number) => ((i % LOOKS) + LOOKS) % LOOKS
  const land = (g: number, i: number) => !rims[g].wet[i] && (rims[g].high[i] > 0.02 || !isle.sea)
  const pick = Array.from({ length: LOOKS }, (_, i) => {
    const all = steps.map((_, g) => g).filter((g) => land(g, i)); if (!all.length) return 0
    const firm = all.filter((g) => steps[g] - steps[all[0]] < 1.2) // a wall is thin; what lies further in is another part of the scene
    const low = rims[firm[0]].high[i], top = Math.max(...firm.map((g) => rims[g].high[i]))
    return top - low > 0.8 ? firm.find((g) => rims[g].high[i] > low + 0.7 * (top - low))! : firm[0]
  })
  const high = pick.map((g, i) => rims[g].high[i]), wet = pick.map((g, i) => rims[g].wet[i]), tone = pick.map((g, i) => rims[g].tone[i])
  /** Degrees clockwise from the real north. */
  const compass = (x: number, z: number) => ((Math.atan2(x - O.x, O.z - z) / TAU + 2 - north / 360) % 1) * 360
  const bearing = (i: number) => { const [x, z] = at(Math.cos((i / LOOKS) * TAU), Math.sin((i / LOOKS) * TAU)); return compass(x, z) }

  // Rivers are water too, but narrow. They count as land here, and are carried on below.
  const dry = pick.map((g, i) => land(g, i))
  const runs = (what: boolean) => { const list: [number, number][] = []; const start = dry.findIndex((d, i) => d !== dry[wrap(i - 1)]); if (start < 0) return list; for (let k = 0; k < LOOKS;) { const i = wrap(start + k), d = dry[i]; let n = 1; while (n < LOOKS && dry[wrap(i + n)] === d) n++; if (d === what) list.push([i, n]); k += n } return list }
  const unit = (from * TAU) / LOOKS, narrow: { i: number; width: number; paint: T.Material }[] = []
  // A sound between two islands stays open: the sea all the way in.
  const open = new Uint8Array(LOOKS)
  for (const [i, n] of runs(false)) { const k = wrap(i + (n >> 1)), paint = rims[0].paint[k]; if (isle.sea && n * unit > 0.45 && paint === isle.top) { for (let j = 0; j < n; j++) open[wrap(i + j)] = 1; continue } if (isle.sea && paint?.userData.water && paint !== isle.top && n * unit < 4 && rims[0].high[k] > 0.3) { narrow.push({ i: i + (n - 1) / 2, width: Math.min(n * unit, 0.9), paint }); for (let j = 0; j < n; j++) dry[wrap(i + j)] = true; continue } // a river up on the land
    if (n * unit > 0.25 && n * unit < 1.7 && paint?.userData.water) narrow.push({ i: i + (n - 1) / 2, width: n * unit, paint }) }
  for (const what of [false, true]) for (const [i, n] of runs(what)) if (n * unit < (what ? 0.5 : 1.7) && !open[i]) for (let k = 0; k < n; k++) dry[wrap(i + k)] = !what
  const shore = dry.slice(), beside = (i: number, by: number) => { for (let k = -by; k <= by; k++) if (!dry[wrap(i + k)]) return true; return false }
  for (let i = 0; i < LOOKS; i++) if (sea.some((s) => inArc(bearing(i), s))) shore[i] = false

  // The lie of the land at the rim, without the odd wall or roof, and smoother the further out.
  const near = Math.round(0.9 / unit), level = Array.from({ length: LOOKS }, (_, i) => { const l: number[] = []; for (let k = -near; k <= near; k++) if (dry[wrap(i + k)] && !wet[wrap(i + k)]) l.push(high[wrap(i + k)]); return l.length ? l.sort((a, b) => a - b)[l.length >> 1] : NaN })
  { const known = level.map((l, i) => (isNaN(l) ? -1 : i)).filter((i) => i >= 0); if (known.length) level.forEach((l, i) => { if (isNaN(l)) level[i] = level[known.reduce((a, b) => (Math.min(wrap(i - b), wrap(b - i)) < Math.min(wrap(i - a), wrap(a - i)) ? b : a))] }); else level.fill(0.25) }
  const sum = new Float64Array(LOOKS * 3 + 1); for (let i = 0; i < LOOKS * 3; i++) sum[i + 1] = sum[i] + level[i % LOOKS]
  const mean = (k: number, w: number) => { const a = LOOKS + ((k % LOOKS) + LOOKS) % LOOKS, i = Math.floor(a), s = Math.max(0, Math.min(LOOKS / 2 - 1, Math.round(w))), one = (j: number) => (sum[j + s + 1] - sum[j - s]) / (2 * s + 1); return lerp(one(i), one(i + 1), a - i) }
  // Lakes at the rim of an island that is all land. The ground around them is higher.
  const lakes = isle.sea ? [] : runs(false).flatMap(([i, n]) => { const paint = rims[0].paint[wrap(i + (n >> 1))] ?? rims[1].paint[wrap(i + (n >> 1))]; return paint ? [{ i, n, paint, y: Math.max(0.02, ...[0.3, 0.5, 0.7].map((t) => rims[0].high[wrap(i + Math.round(n * t))])) }] : [] }), floor = isle.sea ? -9 : Math.max(-9, ...lakes.map((l) => l.y + 0.05), ...narrow.map((n) => rims[0].high[wrap(Math.round(n.i))]).filter((y) => y < 0.15).map((y) => y + 0.03))
  const spot = (x: number, z: number) => { const [u, v] = back(x, z); return { r: Math.hypot(u, v), k: (Math.atan2(v, u) / TAU) * LOOKS } }
  const height = (x: number, z: number) => { const { r, k } = spot(x, z), out = Math.max(0, r - from), h = Math.min(mean(k, (out * 0.55) / unit), water_ ? 0.3 + Math.max(0, inland(x, z)) * 1.1 + 99 * (1 - ramp(out, 0, 1.2)) : 99); return Math.max(floor, h) + Math.min(0.5, h * 0.18) * Math.sin(x * 1.1 + z * 0.4) * Math.sin(z * 0.9 - x * 0.3) * ramp(out, 0.5, 2.5) }

  // How far in the grey land has to begin, to cover the steep edge.
  const begin = pick.map((_, i) => { let most = 0; for (let k = -near; k <= near; k++) if (dry[wrap(i + k)]) most = Math.max(most, steps[pick[wrap(i + k)]]); return most }), start = (x: number, z: number) => from - Math.max(0.05, begin[wrap(Math.round(spot(x, z).k))])

  // Where the scene ends in a steep edge the grey starts right at the top of it.
  const steep = pick.map((g, i) => (dry[i] && rims[g].high[i] - rims[0].high[i] > 0.6 ? 1 : 0)), past = steep.map((_, i) => { let n = 0; for (let j = -near * 2; j <= near * 2; j++) n += steep[wrap(i + j)]; return from + 0.55 - Math.min(1, (n / (near * 4 + 1)) * 1.6) * Math.min(1.35, gap + 0.2) }), ends_ = (x: number, z: number) => past[wrap(Math.round(spot(x, z).k))]

  // How far it is to the nearest shore, going round.
  const reach = new Float32Array(LOOKS).fill(99); { let d = 99; for (let k = 0; k < LOOKS * 2; k++) { const i = wrap(k); d = shore[i] !== shore[wrap(i - 1)] ? 0.5 : d + 1; reach[i] = Math.min(reach[i], d) } d = 99; for (let k = LOOKS * 2; k > 0; k--) { const i = wrap(k); d = shore[i] !== shore[wrap(i + 1)] ? 0.5 : d + 1; reach[i] = Math.min(reach[i], d) } }
  const water_ = shore.some((s) => !s), room = to - from
  const inland = (x: number, z: number) => {
    if (!water_) return 9
    const { r, k: k0 } = spot(x, z), out = Math.max(0, r - from), k = k0 + ((0.55 * Math.sin(r * 1.3 + from) + 0.3 * Math.sin(r * 2.9)) * ramp(out, 0, 2)) / unit, i = wrap(Math.floor(k)), t = k - Math.floor(k), j = wrap(i + 1)
    const s = (n: number) => (shore[n] ? 1 : -1) * Math.min(reach[n] * unit, 9)
    let d = lerp(s(i), s(j), t)
    if (d < 0 && coast.length) {
      const a = compass(x, z)
      for (const c of coast) {
        const wide_ = (c[1] - c[0] + 360) % 360, into = (a - c[0] + 360) % 360, side = into <= wide_ ? Math.min(into, wide_ - into) : -Math.min(into - wide_, 360 - into), edge = (side / 360) * TAU * r
        const deep = r - (to - room * (c[2] ?? 0.72) * ramp(edge, -0.5, 4)) + 0.3 * Math.sin(a * 0.21 + from) + 0.2 * Math.sin(a * 0.47)
        d = Math.max(d, Math.min(deep, edge))
      }
    }
    return d
  }

  // Paths that end at the rim, and rivers.
  const line: { roads: { line: P2[]; width: number; color?: string }[]; water: { line: P2[]; width: number; paint: Paint }[] } = { roads: [], water: [] }, ends: { p: P2; width: number }[] = []
  const carry = (points: P2[]) => {
    // The last point inside, and which way it was going there.
    const inside = points.filter(([x, z]) => spot(x, z).r < start(x, z) + 0.03), n = inside.length; if (n < 2) return
    const p = inside[n - 1]; let q = inside[n - 2]; for (let i = n - 2; i >= 0 && Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.7; i--) q = inside[i]
    const l = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1, d: P2 = [(p[0] - q[0]) / l, (p[1] - q[1]) / l], ol = Math.hypot(p[0] - O.x, p[1] - O.z), o: P2 = [(p[0] - O.x) / ol, (p[1] - O.z) / ol]
    if (spot(...p).r < from - 1.5 - gap / 2 || d[0] * o[0] + d[1] * o[1] < 0.3) return
    const step = (a: P2, e: P2, s: number): P2 => [a[0] + e[0] * s, a[1] + e[1] * s], blend: P2 = [(d[0] + o[0]) / 2, (d[1] + o[1]) / 2], first = Math.max(0.8, room * 0.3)
    const b = step(p, d, first), c = step(b, blend, first * 1.3), sway = (Math.round(p[0] * 7 + p[1] * 3) % 2 ? 1 : -1) * 0.25
    return [step(p, d, -0.12), b, c, step(c, [o[0] - o[1] * sway, o[1] + o[0] * sway], room * 1.3)] as P2[]
  }
  /** Frozen rivers and roads under snow keep something of their own colour. */
  const icy = (paint?: T.Material) => { const c = (paint as T.MeshStandardMaterial | undefined)?.color; return snow && c ? `#${c.clone().lerp(new T.Color(tones.ground), 0.35).getHexString()}` : undefined }
  if (paths) {
    const found: { points: P2[]; width: number; paint?: T.Material }[] = [], v = new T.Vector3(), home = root.matrixWorld.clone().invert()
    root.traverse((o) => { const way = o.userData.way as { curve: T.CatmullRomCurve3; width: number } | undefined; if (!way) return; for (let q: T.Object3D | null = o; q; q = q.parent) if (q.userData.live && q.userData.folded !== false) return; const points = way.curve.getSpacedPoints(Math.max(8, Math.ceil(way.curve.getLength() * 3))).map((p): P2 => { v.copy(p).applyMatrix4(o.matrixWorld).applyMatrix4(home); return [v.x, v.z] }); found.push({ points, width: way.width, paint: o instanceof T.Mesh ? (o.material as T.Material) : undefined }) })
    // The carriageway, not the pavement under it.
    found.sort((a, b) => a.width - b.width)
    for (const { points, width, paint } of found) if (width > 0.18 && width < (paint?.userData.water ? 1.7 : 3)) for (const way of [points, [...points].reverse()]) {
      const on = carry(way); if (!on || ends.some((e) => Math.hypot(e.p[0] - on[0][0], e.p[1] - on[0][1]) < 0.55)) continue
      if (inland(...on[1]) < 0.2 || inland(...on[2]) < 0.2) continue
      ends.push({ p: on[0], width })
      if (paint?.userData.water) line.water.push({ line: on, width, paint }); else line.roads.push({ line: on, width, color: icy(paint) })
    }
  }
  // Water that crosses the rim without being a path runs straight on.
  if (paths) for (const { i, width, paint } of narrow) {
    const G = steps.length - 1, j = wrap(Math.round(i)), on = (g: number, k: number) => { const a = (k / LOOKS) * TAU, r = from - steps[g]; return at(Math.cos(a) * r, Math.sin(a) * r) }
    // Where the same water is a little further in tells which way it runs.
    const wide_ = Math.round(1.8 / unit), wets: number[] = []; for (let k = -wide_; k <= wide_; k++) if (rims[G].paint[wrap(j + k)] === paint) wets.push(k)
    const p = on(0, i); if (ends.some((e) => Math.hypot(e.p[0] - p[0], e.p[1] - p[1]) < width / 2 + e.width / 2 + 1.5) || beside(j, Math.round(2.6 / unit))) continue
    const q = on(G, i + (wets.length ? wets.reduce((a, b) => a + b, 0) / wets.length : 0)), line_ = carry(Array.from({ length: 12 }, (_, k): P2 => { const t = -0.5 + (k / 11) * 1.5; return [lerp(q[0], p[0], t), lerp(q[1], p[1], t)] })); if (!line_) continue
    ends.push({ p, width }); line.water.push({ line: line_, width: width + 0.05, paint })
  }
  for (const r of roads) { const on = [r.line, [...r.line].reverse()].map(carry).filter((l) => !!l); for (const l of on.length ? on : [r.line]) line.roads.push({ ...r, line: l }) }
  for (const r of water) { const on = [r.line, [...r.line].reverse()].map(carry).filter((l) => !!l); for (const l of on.length ? on : [r.line]) line.water.push({ ...r, line: l, paint: r.paint ?? (isle.top as Paint) }) }

  // A lake that the rim cuts through, on an island that is all land: it goes on as well.
  for (const { i, n, paint, y } of lakes) {
    const p: number[] = [], nor: number[] = [], ix: number[] = [], more = Math.ceil(1.2 / unit), last = n + more * 2
    for (let k = 0; k <= last; k++) { const a = ((i - more + k) / LOOKS) * TAU; [from - 0.12, to - 0.01, to - 0.01].forEach((r, j) => { const [x, z] = at(Math.cos(a) * r, Math.sin(a) * r); p.push(x, j < 2 ? y : -0.165, z); nor.push(0, 1, 0) }); if (k < last) for (const o of [0, 1]) { const q = k * 3 + o; ix.push(q, q + 3, q + 1, q + 1, q + 3, q + 4) } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(ix); kit.mesh(root, g, paint)
  }

  // The colour of our own ground, seen past roads and shadows: what most of the neighbourhood has.
  const mine = (x: number, z: number) => {
    if (own) return own
    const k = Math.round(spot(x, z).k), l: T.Color[] = []; for (let i = -near * 2; i <= near * 2; i += 2) if (dry[wrap(k + i)] && !wet[wrap(k + i)]) l.push(tone[wrap(k + i)])
    if (!l.length) return '#c9bf9f'
    const best = l.map((c) => ({ c, n: l.filter((d) => Math.abs(c.r - d.r) + Math.abs(c.g - d.g) + Math.abs(c.b - d.b) < 0.06).length })).reduce((a, b) => (b.n > a.n ? b : a)).c
    return `#${best.getHexString()}`
  }
  kit.land.reach = Math.max(kit.land.reach, to * Math.max(1, squeeze) + Math.hypot(O.x, O.z))
  return outskirts(kit, root, { from, to, oval: { x: O.x, z: O.z, squeeze, turn: lean }, own: mine, height, start, ends: ends_, inland: water_ ? inland : undefined, next: Object.fromEntries(Object.entries(next).map(([name, [a, b]]) => [name, [(a + north + 360) % 360, (b + north + 360) % 360]])), roads: line.roads, water: line.water, green, keep, turn, tones, houses, woods, treeline })
}
