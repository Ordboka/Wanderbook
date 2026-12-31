import * as T from 'three'
import { defineScene } from '@/core/types'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { dashes } from '@/engine/border'
import { map } from '@/engine/geo'
import type { P2 } from '@/engine/kit'
import { fade } from '@/engine/border'
import { curved, onRails, type Rail } from '@/engine/lane'
import { home as seeThrough } from '@/locations/norway/home'
import * as vehicles from '@/locations/norway/vehicles'
import { RIM, readEdge } from './edge'
import place from './location'
import { BLOOD, screaming, strokes, sway } from './scream'

// The town between the palace and the fjord is drawn to scale. Everything past it is squeezed, so the ski jump still fits.
const flat = map({ center: [59.9125, 10.741], perKm: 10, near: 1.25, far: 0.17, shift: [1, 1] })
// North of St. Hanshaugen that would be too tight for Sagene, the stadium and both ring roads. So the map is stretched there, and the forest behind gives way a little.
const NORTH: P2[] = [[-10, -10], [-12.16, -12.7], [-14.75, -18.05], [-19.5, -22.8], [-27.7, -29.2], [-31.5, -32.5]]
const pull = (z: number, a: 0 | 1, b: 0 | 1) => { if (z >= -10) return z; const i = Math.max(1, NORTH.findIndex((q) => q[a] <= z)), n = NORTH.at(-1)!; return z < n[a] ? z + n[b] - n[a] : lerp(NORTH[i - 1][b], NORTH[i][b], (z - NORTH[i - 1][a]) / (NORTH[i][a] - NORTH[i - 1][a])) }
const grow = ([x, z]: P2): P2 => [x, pull(z, 0, 1)], shrink = (z: number) => pull(z, 1, 0)
// Sagene lies straight north of Grünerløkka, on the west bank, with the tram on the other side of the river.
const SAGENE: P2 = [9.25, -14.2]
const at = (lat: number, lon: number): P2 => (lat === 59.9376 && lon === 10.7545 ? SAGENE : grow(flat(lat, lon)))
const along = (...points: [number, number][]): P2[] => points.map(([a, b]) => at(a, b))
/** Which way a front faces, by compass: 180 is south. */
const face = (bearing: number) => Math.PI - (bearing * Math.PI) / 180
const inside = (poly: P2[], x: number, z: number) => {
  let odd = false
  poly.forEach(([a, b], i) => { const [c, d] = poly[(i + 1) % poly.length]; if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) odd = !odd })
  return odd
}
/** How far from a line through these points? */
const away = (line: P2[], x: number, z: number) => Math.min(...line.slice(1).map(([c, d], i) => { const [a, b] = line[i], k = part((x - a) * (c - a) + (z - b) * (d - b), 0, (c - a) ** 2 + (d - b) ** 2); return Math.hypot(x - lerp(a, c, k), z - lerp(b, d, k)) }))

/** How far to the nearest of these lines, as they are drawn: in curves, not straight from point to point. Looks no further than 1.5. */
const beside = (lines: P2[][]) => {
  const cells = new Map<string, P2[]>(), key = (a: number, b: number) => `${a},${b}`, near = [-1, 0, 1]
  for (const line of lines) { const c = new T.CatmullRomCurve3(line.map(([x, z]) => new T.Vector3(x, 0, z))); for (const { x, z } of c.getSpacedPoints(Math.ceil(c.getLength() / 0.12))) { const k = key(Math.floor(x / 1.5), Math.floor(z / 1.5)); (cells.get(k) ?? cells.set(k, []).get(k)!).push([x, z]) } }
  return (x: number, z: number) => { const a = Math.floor(x / 1.5), b = Math.floor(z / 1.5); let best = 1.5; for (const i of near) for (const j of near) for (const [u, v] of cells.get(key(a + i, b + j)) ?? []) best = Math.min(best, Math.hypot(x - u, z - v)); return best }
}

export default defineScene(place, {
  view: { yaw: 27, pitch: 46, distance: 75, target: [-0.8, 0, -2.6], portrait: { yaw: 27, pitch: 52, distance: 70, target: [-4.3, 0, -9] } },
  build({ kit, root, sound, sparks, secret, act, every, locate, beyond, waters }) {
    // The city reaches to R. The land around it, up to the rim, is pale: that is Akershus, and a bit of Buskerud.
    const R = 25, G = 0.3 // street level
    const real = readEdge(flat), edge = { own: (x: number, z: number) => real.own(x, shrink(z)), line: real.line.map(grow), find: (a: number, b: number) => grow(real.find(a, b)) }, PALE_LAND = '#b7bca7'
    kit.island(root, { r: RIM, top: kit.water('#2f7fa6', '#83cbd8'), soil: '#8a6248' })
    // The shore, from Fornebu in the west, round Bygdøy and the harbour, to Bekkelaget in the south-east.
    const shore = along([59.8945, 10.603], [59.8875, 10.612], [59.884, 10.627], [59.8925, 10.636], [59.9016, 10.634], [59.9065, 10.64], [59.9125, 10.648], [59.9167, 10.6605], [59.92, 10.673], [59.9169, 10.6735], [59.9137, 10.664], [59.9095, 10.665], [59.9024, 10.6638], [59.8963, 10.6704], [59.8945, 10.677], [59.8965, 10.6888], [59.9025, 10.7], [59.9045, 10.6985], [59.904, 10.6925], [59.9081, 10.6935], [59.9153, 10.69], [59.9178, 10.6895], [59.91, 10.707], [59.9065, 10.7088], [59.9061, 10.7117], [59.9083, 10.7187], [59.9073, 10.7215], [59.9078, 10.7238], [59.9092, 10.725], [59.9108, 10.7301], [59.9109, 10.734], [59.9083, 10.7345], [59.9067, 10.735], [59.9052, 10.7358], [59.9025, 10.7398], [59.9016, 10.742], [59.9035, 10.7445], [59.9066, 10.746], [59.9088, 10.7492], [59.9085, 10.7535], [59.907, 10.7552], [59.9052, 10.7546], [59.9046, 10.7558], [59.9036, 10.756], [59.902, 10.758], [59.899, 10.7555], [59.8961, 10.754], [59.8925, 10.7585], [59.8895, 10.756], [59.8872, 10.7475], [59.886, 10.748], [59.8868, 10.76], [59.885, 10.7655], [59.881, 10.764], [59.8775, 10.774], [59.8685, 10.7823], [59.8506, 10.785])
    const rim = Array.from({ length: 36 }, (_, i): P2 => { const a = lerp(1.45, -3.5, i / 35); return [Math.cos(a) * (RIM + 3), Math.sin(a) * (RIM + 3)] })
    const coast = [...shore, ...along([59.838, 10.779], [59.8281, 10.768], [59.81, 10.764], [59.79, 10.748]), ...rim, ...along([59.875, 10.51], [59.888, 10.55], [59.893, 10.585])]
    kit.area(root, PALE_LAND, coast, { h: G - 0.02, rim: RIM - 0.02 })
    const border = edge.line.filter(([x, z]) => inside(coast, x, z))
    kit.area(root, '#98bd77', [...shore.slice(6), ...border.toReversed()], { h: G, soft: false }) // from the Lysaker river, along the fjord, and back through the forest
    // Everything inside the edge of the forest is built on. From Lysaker over Røa and Kjelsås to the Grorud valley, and down to Nordstrand.
    const built = real.trim(([[59.9125, 10.637], [59.92, 10.6], [59.947, 10.62], [59.957, 10.66], [59.96, 10.69], [59.966, 10.725], [59.966, 10.762], [59.957, 10.79], [59.953, 10.83], [59.968, 10.885], [59.966, 10.95], [59.93, 10.95], [59.922, 10.87], [59.908, 10.85], [59.888, 10.85], [59.86, 10.835], [59.845, 10.8], [59.8506, 10.787], [59.8685, 10.785], [59.8775, 10.7765], [59.89, 10.7705], [59.901, 10.763], [59.906, 10.76], [59.915, 10.73], [59.912, 10.705], [59.9185, 10.69], [59.9205, 10.676], [59.917, 10.662]] as [number, number][]).map(([a, b]) => flat(a, b))).map(grow)
    kit.area(root, '#b9ca97', built, { y: G - 0.045, h: 0.055, soft: false })
    const town = along([59.9088, 10.7215], [59.9106, 10.729], [59.9112, 10.7345], [59.9085, 10.7358], [59.906, 10.7385], [59.9055, 10.7435], [59.9068, 10.7465], [59.909, 10.7495], [59.9088, 10.7545], [59.907, 10.759], [59.904, 10.764], [59.906, 10.772], [59.914, 10.779], [59.923, 10.772]).concat([[12.8, -8.6], [13.7, -10.8], [13.7, -13], [12, -15.4], [9.5, -16.6], [6, -16.8], [2, -16.6], [0, -16.4], [-0.6, -14.8], [-3, -13.6]], along([59.931, 10.72], [59.929, 10.71], [59.92, 10.7], [59.915, 10.7035], [59.9115, 10.713]))
    kit.area(root, '#d9d2c1', town, { y: G - 0.04, h: 0.06 })
    // The Akerselva, from the lake in the forest to the fjord beside the opera.
    const river: P2[] = [[9.2, -22.5], [7.9, -20.9], [7.4, -19.2], [8.4, -17.6], [10, -16.4], [10.4, -14.9], [10.3, -13.7], [9.4, -12.6], [8.2, -11.9], [7.2, -10.6], ...along([59.9201, 10.7533], [59.9184, 10.7562], [59.9173, 10.7614], [59.9146, 10.7591], [59.9109, 10.7572], [59.9085, 10.7561], [59.907, 10.755])]
    const wet = kit.water('#3f8fae', '#a4dbe2')
    kit.path(root, wet, river, 0.5, { y: G + 0.05 })
    const lake = grow([9.4, -21.2])
    kit.area(root, wet, [[-2, -0.4], [-1.3, -1.7], [0.3, -1.6], [1.5, -0.7], [1.7, 0.8], [0.7, 1.7], [-0.4, 1.9], [-0.9, 0.7]].map(([a, b]): P2 => [lake[0] + a, lake[1] + b]), { y: G - 0.01, h: 0.05 })
    // Østensjøvannet, the lake with all the birds.
    kit.area(root, wet, [[18.1, 8.9], [18.7, 9], [18.9, 10.4], [18.7, 12], [18.1, 12.1], [17.9, 10.4]], { y: G - 0.01, h: 0.05 })
    const from0 = (x: number, z: number) => Math.hypot(x, shrink(z)), within = (line: P2[]) => line.map(([x, z]): P2 => { const k = Math.min(1, (R - 0.25) / from0(x, z)); return grow([x * k, shrink(z) * k]) })
    const tracks = within([...along([59.9106, 10.7545], [59.9102, 10.7605]), [13.65, 4], [15.4, 4], [17.5, 3.3], [19.6, 2.3], [21, 0.3], [21.9, -2.6], [22.9, -4.9], [23.9, -6.5]]) // from Oslo S, under the ring roads, and up the Grorud valley beside the E6
    const ring2: P2[] = [...along([59.9205, 10.689]), [-10.75, -5.6], [-7.8, -10.2], [-5, -12.6], [-2.2, -13.95], [1.2, -14.65], [4.8, -13.5], [8.3, -11.9], [10.6, -10.95], [12.6, -9.1], [14.2, -6], ...along([59.918, 10.783], [59.9105, 10.781], [59.9055, 10.772])]
    // The way of tram 12: from Majorstuen down Kirkeveien, beside ring 2, through Frogner to Aker Brygge, past the City Hall and the station, and up through Grünerløkka to Torshov.
    const kirkeveien = (() => { const c = new T.CatmullRomCurve3(ring2.map(([x, z]) => new T.Vector3(x, 0, z))), long = c.getLength(), us = c.getSpacedPoints(400), near = (x: number, z: number) => us.reduce((b, p, i) => (Math.hypot(p.x - x, p.z - z) < Math.hypot(us[b].x - x, us[b].z - z) ? i : b), 0) / 400, from = near(-7.8, -10.2) + 0.9 / long, to = near(-10.3, -6.25), n = 9; return Array.from({ length: n + 1 }, (_, i): P2 => { const k = lerp(from, to, i / n), v = c.getPointAt(k), w = c.getTangentAt(k); return [v.x - w.z * 0.37, v.z + w.x * 0.37] }) })()
    const tramway: P2[] = [...kirkeveien, [-11.2, -4.75], ...along([59.9185, 10.708], [59.913, 10.721]), [-7.6, 2.62], [-6.2, 2.86], [-5.2, 2.62], [-4.3, 2.44], [-3.4, 2.5], [-2.55, 2.66], [-1.8, 2.45], [-0.9, 2.12], [0.4, 2.2], [1.6, 2.75], [2.7, 3.22], [3.7, 3.42], [4.5, 3.1], [4.88, 2.4], [4.72, 1.5], [4.85, 0.7], ...along([59.9175, 10.754]), [9.75, -7.2], [10.35, -9.1], [10.75, -11.2], [11.25, -13.3], [11.5, -15.5]]
    // Karl Johans gate, straight from the station up to the palace, and some of the roads that leave the town.
    const kj = along([59.9111, 10.7497], [59.9131, 10.7418], [59.9161, 10.7309], [59.9168, 10.7288])
    const roads = [[[-9.75, -2.95], ...along([59.9175, 10.715], [59.9245, 10.7065])] as P2[], tramway, along([59.9155, 10.735], [59.921, 10.737], [59.926, 10.7355]).concat([[-1.15, -14.2], [-0.7, -17.2]]), along([59.9145, 10.744], [59.921, 10.7475], [59.932, 10.75]).concat([[4.5, -13.4], [4.8, -17.4]]), along([59.9118, 10.755], [59.913, 10.7665], [59.9135, 10.785])]
    for (const r of roads) kit.path(root, '#ebe4d4', r, 0.34, { y: G + 0.055 })
    // The big roads: ring 2 and ring 3, the E18 along the fjord, the E6 and Trondheimsveien up the Grorud valley.
    // Ring 3 keeps to the foot of the hills, and passes north of the stadium.
    const ring3: P2[] = [...along([59.9175, 10.652], [59.9285, 10.6595]), [-12.9, -10.2], [-9.8, -13.4], [-7.2, -15.6], [-4.8, -16.9], [-2, -17.3], [1.3, -17.2], [4.5, -17.45], [7.5, -17.6], [10.2, -17], [12.7, -15.3], [14.6, -12.7], [15.8, -9.5], [16.9, -6], ...along([59.92, 10.8155], [59.9085, 10.8175], [59.8955, 10.805], [59.884, 10.7995], [59.866, 10.801], [59.853, 10.797])]
    const e18west = along([59.91, 10.585], [59.913, 10.628], [59.9175, 10.6595], [59.9215, 10.6755], [59.9195, 10.6895], [59.9145, 10.7], [59.9107, 10.7115], [59.9106, 10.7215]), e18south = along([59.8995, 10.7578], [59.8965, 10.7572], [59.8925, 10.7616], [59.8835, 10.7685], [59.8775, 10.7775], [59.866, 10.788], [59.853, 10.79])
    const e6: P2[] = [[15.25, 0.7], [17, -0.95], [19.5, -3.2], ...along([59.935, 10.863], [59.9405, 10.88])], rv4: P2[] = [[12.05, -9.75], [13.4, -10.8], [15.3, -11.6], [17.7, -13], [20.8, -15.6]]
    const mains = [ring2, ring3, e18west, e18south, e6, rv4].map(within)
    const tar = '#96989c', WIDE = 0.4, bend = (r: P2[]) => new T.CatmullRomCurve3(r.map(([x, z]) => new T.Vector3(x, 0, z))), drawn = mains.map(bend), rails = bend(tracks)
    // Big roads never meet the railway or each other at street level: there the ring goes over a bridge. How far along are they?
    const HIGH = 0.44, OPEN = 0.52, RAMP = 1.65, meet = (a: T.Curve<T.Vector3>, b: T.Curve<T.Vector3>) => { const long = a.getLength(), us = a.getSpacedPoints(Math.ceil(long / 0.1)), them = b.getSpacedPoints(Math.ceil(b.getLength() / 0.1)); let best = Infinity, at = 0; us.forEach((p, i) => { for (const q of them) { const d = p.distanceToSquared(q); if (d < best) { best = d; at = i } } }); return (at / (us.length - 1)) * long }
    const bridges = [[meet(drawn[0], rails)], [meet(drawn[1], drawn[5]), meet(drawn[1], drawn[4]), meet(drawn[1], rails)], [], [], [], []]
    const climb = (spots: number[], s: number) => HIGH * Math.max(0, ...spots.map((m) => 1 - ramp(Math.abs(s - m), OPEN, OPEN + RAMP)))
    drawn.forEach((c, i) => {
      if (!bridges[i].length) { kit.path(root, tar, mains[i], WIDE, { y: G + 0.06 }); return }
      const long = c.getLength(), ends = [0, ...bridges[i].flatMap((m) => [m - OPEN, m + OPEN]), long]
      for (let k = 0; k < ends.length; k += 2) { const n = Math.ceil((ends[k + 1] - ends[k]) / 0.8); kit.path(root, tar, Array.from({ length: n + 1 }, (_, j): P2 => { const v = c.getPointAt(lerp(ends[k], ends[k + 1], j / n) / long); return [v.x, v.z] }), WIDE, { y: G + 0.06 }) }
      for (const m of bridges[i]) {
        const end = OPEN + RAMP, top = (from: number, to: number, y: number) => Array.from({ length: 41 }, (_, j): P2 => { const x = lerp(from, to, j / 40); return [x, climb([0], x) + y] })
        // Drawn from the side as a straight bridge, and then bent along the road.
        const lay = (color: string, outline: P2[], depth: number, side = 0) => {
          const g = kit.cut(root, color, outline, depth, 0, G + 0.06, 0).geometry, p = g.attributes.position, v = new T.Vector3(), w = new T.Vector3()
          for (let j = 0; j < p.count; j++) { const u = part(m + p.getX(j), 0, long), z = p.getZ(j) + side; c.getPointAt(u, v); c.getTangentAt(u, w); p.setXYZ(j, v.x - w.z * z, p.getY(j), v.z + w.x * z) }
          g.computeVertexNormals()
        }
        lay('#c3bcae', [...top(-end, end, -0.004), [end, -0.05], [OPEN, -0.05], [OPEN, HIGH - 0.07], [0, HIGH - 0.07], [-OPEN, HIGH - 0.07], [-OPEN, -0.05], [-end, -0.05]], WIDE + 0.08)
        lay(tar, [...top(-end, end, 0.004), ...top(end, -end, -0.002)], WIDE)
        for (const s of [-1, 1]) lay('#e4ddd0', [...top(-end + 0.3, end - 0.3, 0.07), ...top(end - 0.3, -end + 0.3, -0.01)], 0.03, s * (WIDE / 2 + 0.025))
      }
    })
    // Out of town they go on, but that is no longer our business.
    for (const [r, w] of [...mains.map((r) => [r, 0.3] as const), [tracks, 0.4] as const]) for (const [x, z] of [r[0], r[r.length - 1]]) { const d = Math.hypot(x, z); if (from0(x, z) > R - 0.4) kit.path(root, '#a3a798', [[x, z], [(x / d) * (RIM - 0.15), (z / d) * (RIM - 0.15)]], w, { y: G + 0.02 }) }
    // Under the centre the big road is a tunnel, and these are its mouths.
    for (const [[x, z], [a, b]] of [[mains[2].at(-1)!, mains[2].at(-2)!], [mains[3][0], mains[3][1]], [mains[0].at(-1)!, mains[0].at(-2)!]]) {
      const g = kit.group(root, x, G, z); g.rotation.y = Math.atan2(a - x, b - z)
      kit.box(g, '#b9b2a6', 0.62, 0.36, 0.3); kit.box(g, '#8fb56c', 0.66, 0.05, 0.36, 0, 0.36, 0); kit.box(g, '#23252b', 0.42, 0.26, 0.32, 0, 0, 0)
    }
    kit.path(root, '#f6efdf', kj, 0.62, { y: G + 0.047 })

    const PX = -6.62, PZ = -4.2 // the palace
    // ---------- the woods ----------
    // Hundreds of trees, so these are lighter than the ones in the kit.
    const needles = [0, 1, 2].map((i) => new T.ConeGeometry(0.31 - i * 0.07, 0.44, 7, 1, true).translate(0, 0.36 + i * 0.24, 0))
    const fir = (p: T.Object3D, x: number, z: number, h: number, y: number) => { const g = kit.group(p, x, y, z); g.scale.setScalar(h); g.rotation.y = dice(x, z) * TAU; for (const n of needles) kit.mesh(g, n, '#2f6b4a'); kit.box(g, '#6b4a35', 0.08, 0.16, 0.08) }
    const crown = new T.SphereGeometry(1, 6, 4), bush = (p: T.Object3D, x: number, z: number, h: number, y: number) => {
      const g = kit.group(p, x, y, z); g.scale.setScalar(h); g.rotation.y = dice(x, z) * TAU
      kit.box(g, '#7a5a42', 0.08, 0.45, 0.08)
      for (const [r, u, v, w] of [[0.35, -0.03, 0.68, 0], [0.24, 0.2, 0.54, 0.06]]) kit.mesh(g, crown, '#6fa653', u, v, w).scale.setScalar(r)
    }
    const JX = -12.5, JZ = -20.7, JUMP = face(120), jx = Math.sin(JUMP), jz = Math.cos(JUMP) // the ski jump runs down towards the city
    const by = (a: number, b: number): P2 => [JX + a * jz + b * jx, JZ - a * jx + b * jz]
    const OX = -6.4, OZ = -12.6, green = ['#8fb56c', '#6f9e5b', '#5c8d52'], brow = RIM - 0.05, slopes = root.children.length
    const ridge = kit.hill(root, ...by(-1.2, 1.2), 5.4, 2.6, { rim: brow, colors: green, seed: 2 })
    const north = kit.hill(root, 3.4 + OX, -10.2 + OZ, 5.2, 1.7, { rim: brow, colors: green, seed: 4 })
    const east = kit.hill(root, 14.9, -20.9, 5, 1.9, { rim: brow, colors: green, seed: 6 }) // Grefsenkollen, beside the lake
    const far = kit.hill(root, 24, 6.4, 4.4, 1.3, { rim: brow, colors: green, seed: 9 }) // and the forest in the east
    const west = kit.hill(root, -20.4, -8.4, 4.6, 1.5, { rim: brow, colors: green, seed: 8 })
    // Ekeberg, the wooded ridge on the south-east shore.
    const [EX, EZ] = at(59.8965, 10.7685), eke = kit.hill(root, EX, EZ, 3.5, 1.1, { colors: ['#9dbf77', '#7fa95f', '#8fb56c'], seed: 3, rough: 0.05, rim: brow })
    for (const hill of root.children.slice(slopes)) if (hill instanceof T.Mesh) fade(hill, edge.own)
    // Low hills all the way round, because hardly anything out there is flat. The highest are in the north-west, towards Buskerud.
    const beyondUs = ([[205, 30, 3.6, 0.9], [226, 31.5, 4, 1.5], [246, 32, 4, 1.3], [283, 32.5, 4.2, 1], [306, 31, 4, 0.9], [349, 30.5, 3.8, 0.7], [27, 30.5, 3.8, 0.8], [47, 30, 3.6, 0.6], [68, 30.5, 3.6, 0.5]] as const).map(([a, d, r, h], i) => { const t = (a / 360) * TAU; return kit.hill(root, Math.cos(t) * (d + 1), Math.sin(t) * (d + 1), r, h, { rim: brow, colors: ['#b7bca7', '#afb5a0'], seed: i + 11 }) })
    const up = (x: number, z: number) => G + Math.max(0, ...beyondUs.map((h) => h(x, z) - 0.27), ridge(x, z) - 0.27, north(x, z) - 0.27, east(x, z) - 0.2, west(x, z) - 0.2, far(x, z) - 0.2, eke(x, z) - 0.05)
    locate((lat, lon) => { const [x, z] = at(lat, lon); return new T.Vector3(x, Math.hypot(x + 3.5, z - 18.8) < 1 ? 0.19 : up(x, z), z) }) // Langøyene is lower than the mainland
    const tip = along([59.871, 10.6565], [59.86, 10.6766], [59.85, 10.685], [59.83, 10.69], [59.8, 10.703], [59.77, 10.7], [59.77, 10.62], [59.8, 10.612], [59.83, 10.625], [59.855, 10.651]) // Nesodden, across the fjord
    const own = (x: number, z: number) => edge.own(x, z) && !inside(tip, x, z)
    beyond({ own, height: (x, z) => (inside(coast, x, z) || inside(tip, x, z) ? up(x, z) : -1), find: edge.find })
    dashes(kit, root, [border], up, { lift: 0.07 })
    const trail = new T.CatmullRomCurve3([[3, -6], [2.5, -7], [3.4, -7.9], [2.6, -8.9], [3.5, -9.8]].map(([x, z]) => new T.Vector3(x, up(x + OX, z + OZ), z)))
    const course = trail.getPoints(40), skiing = (k: number) => { const v = trail.getPoint(k); v.y = up(v.x + OX, v.z + OZ) + 0.05; return v }
    kit.tube(root, '#f7fafb', course.filter((_, i) => i % 2 === 0).map((v) => [v.x + OX, up(v.x + OX, v.z + OZ), v.z + OZ]), 0.1)
    const doors: P2[] = along([59.9127, 10.7402], [59.9088, 10.7524], [59.904, 10.684], [59.8985, 10.765], [59.927, 10.7005], [59.9126, 10.7619], [59.9229, 10.7583], [59.955, 10.6625], [59.9376, 10.7545], [59.9273, 10.7414], [59.9184, 10.7698])
    // Lit ski tracks, a tenth of the real spider's web.
    const loipes = ([[[-2.9, -19.1], [-0.6, -20.6], [2, -20.2], [3.6, -21.3], [5.6, -20.4], [6.4, -18.6]], [[-2.9, -19.1], [-5, -20.4], [-7.6, -20.2], [-9.3, -21], [-12, -20.6]], [[-14.9, -15.9], [-17, -13.6], [-18.6, -10.4]], [[12.2, -20.2], [13.4, -17.6], [15.6, -16.6], [17.6, -17.3]], [[22.6, 9.6], [22.2, 7], [23.4, 4.6]]] as P2[][]).map((l) => l.map(grow))
    for (const l of loipes) {
      const curve = new T.CatmullRomCurve3(l.map(([x, z]) => new T.Vector3(x, 0, z))), n = l.length * 5
      kit.tube(root, '#f7fafb', Array.from({ length: n + 1 }, (_, i): [number, number, number] => { const v = curve.getPoint(i / n); return [v.x, up(v.x, v.z) + 0.01, v.z] }), 0.075)
      for (let i = 1; i < n; i += 3) { const v = curve.getPoint(i / n), y = up(v.x, v.z); kit.rod(root, '#5a4a40', [v.x + 0.2, y, v.z], [v.x + 0.2, y + 0.5, v.z], 0.015); kit.ball(root, kit.glow('#ffe2a0', '#fff3d6'), 0.045, v.x + 0.2, y + 0.52, v.z) }
    }
    /** How far to the edge of the nearest road or railway. Houses and trees ask this before they settle. */
    const street = beside(roads), motor = beside(mains), railway = beside([tracks]), bank = beside([river]), snowy = beside(loipes), kerb = (x: number, z: number) => Math.min(street(x, z) - 0.17, motor(x, z) - WIDE / 2, railway(x, z) - 0.275)
    const dry = (x: number, z: number, m = 0.45) => own(x, z) && [[m, 0], [-m, 0], [0, m], [0, -m]].every(([a, b]) => inside(coast, x + a, z + b) || Math.hypot(x + a, z + b) > R - 1 && z < 6)
    const wild = (x: number, z: number) => !inside(town, x, z) && dry(x, z, 0.3) && !doors.some(([a, b]) => Math.hypot(x - a, z - b) < 1.25) && bank(x, z) > 0.5 && kerb(x, z) > 0.42 && snowy(x, z) > 0.45
    const clear = (x: number, z: number) => {
      if (Math.hypot(x - 9.4, z - 9) < 1.5) return true
      const lx = x - OX, lz = z - OZ, dx = x - JX, dz = z - JZ, a = dx * jz - dz * jx, b = dx * jx + dz * jz
      return course.some((v) => Math.hypot(v.x - lx, v.z - lz) < 0.55) || (lx > 2 && lx < 8.4 && lz > -6.3 && lz < -4.3) || (Math.abs(a) < 0.95 && b > -2 && b < 6.4) || Math.hypot(x - lake[0], z - lake[1]) < 2.2 || Math.hypot(x - 0.4, z + 22.5) < 0.6 || Math.hypot(x - lake[0] + 1.8, z - lake[1] - 1.7) < 1.2
    }
    /** What has been built so far, so that nothing lands on top of it. */
    const taken: [x: number, z: number, r: number][] = [], room = (x: number, z: number, r: number) => taken.every(([a, b, c]) => Math.hypot(x - a, z - b) > r + c), take = (x: number, z: number, r: number) => { taken.push([x, z, r]); return true }
    const plant = () => {
      for (const [x, z, r] of [[1.6, 11, 2.6], [-9.8, 6.2, 2.4], [6.2, 14.6, 1.9], [18.3, -10.4, 1.9], [-2.6, -16.15, 0.95], [-2.8, -15, 0.6], [-1.8, -15, 0.6]]) take(x, z, r) // the harbour is no place for trees, nor is the farmer's field or the football pitch
      for (let i = 0; i < 1900; i++) {
        const a = dice(i, 1) * TAU, d = Math.sqrt(dice(i, 8)) * (R + 3), [x, z] = grow([Math.cos(a) * d, Math.sin(a) * d]), h = up(x, z), deep = !inside(built, x, z) || h > G + 0.7
        if (!wild(x, z) || clear(x, z) || !room(x, z, 0.2) || (!deep && dice(i, 5) > 0.5)) continue
        deep && Math.hypot(x - EX, z - EZ) > 3.6 ? fir(root, x, z, 0.75 + 0.5 * dice(i, 3), h - 0.03) : bush(root, x, z, 0.5 + 0.35 * dice(i, 3), h - 0.03)
      }
    }
    // Bygdøy and Vigeland's park are green too.
    for (let i = 0; i < 60; i++) { const [x, z] = i < 34 ? at(59.897 + 0.019 * dice(i, 2), 10.667 + 0.026 * dice(i, 4)) : [doors[4][0] + 3.4 * (dice(i, 6) - 0.5), doors[4][1] + 3.2 * (dice(i, 7) - 0.5)]; if (dry(x, z, 0.35) && Math.hypot(x - doors[2][0], z - doors[2][1]) > 1.1 && Math.hypot(x - doors[4][0], z - doors[4][1]) > 1.25 && kerb(x, z) > 0.36) bush(root, x, z, 0.65 + 0.3 * dice(i, 9), G) }
    kit.area(root, '#93bb6e', [[-2, -1.4], [0.2, -2], [2, -1.2], [1.9, 1.3], [0, 1.9], [-1.9, 1.2]].map(([a, b]): P2 => [doors[4][0] + a, doors[4][1] + b]), { y: G - 0.03, h: 0.06 })

    // ---------- streets ----------
    const tops = ['#6a5a58', '#8a5648', '#75808a', '#a3654c']
    // Every part of town has its own colours: pale plaster in the west and by the fortress, ochre in the north, brick and strong colours east of the river.
    const PALE = ['#f3ead6', '#e6d9bd', '#dde0d8', '#efd6b0', '#d8cbb6', '#cfd8d8'], WARM = ['#e6b987', '#edcf94', '#d99f6c', '#e8c9b8', '#c9d1b8'], EAST = ['#c4604a', '#d98d4a', '#dfae4c', '#b5533c', '#dba58c', '#8fa9a0', '#a94a3c'], BRICK = ['#b5533c', '#a4523c', '#c98a68', '#8f4433']
    const paints = (x: number, z: number) => { const s = river.reduce((a, b) => (Math.abs(b[1] - z) < Math.abs(a[1] - z) ? b : a)); return x > s[0] ? EAST : x < -5.6 && z > 1.6 ? BRICK : x < -5 || z > 3.2 ? PALE : WARM }
    /** A plain house for the back rows: far fewer windows than kit.block. */
    const quiet = (p: T.Object3D, x: number, y: number, z: number, w: number, h: number, d: number, turn: number, i: number, colors: string[]) => {
      const g = kit.group(p, x, y, z), floors = Math.max(1, Math.round(h / 0.27)), bays = w > 0.6 ? [-0.32, 0, 0.32] : [-0.24, 0.24], lit = (f: number, k: number) => (dice(i + f, k * 9) < 0.6 ? kit.window : kit.windowOff)
      g.rotation.y = turn
      kit.box(g, colors[Math.floor(dice(i, 1) * colors.length)], w, h, d); kit.box(g, '#fff4e2', w + 0.04, 0.035, d + 0.04, 0, h - 0.02, 0)
      const top = tops[Math.floor(dice(i, 2) * 4)]; kit.box(g, top, w - 0.02, 0.08, d - 0.02, 0, h + 0.015, 0); kit.box(g, top, w - 0.12, 0.07, d - 0.14, 0, h + 0.09, 0)
      for (let f = 0; f < floors; f++) { const y = (h / floors) * (f + 0.26); for (const k of bays) kit.box(g, lit(f, k), 0.11, 0.13, d + 0.025, k * w, y, 0); kit.box(g, lit(f, 7), w + 0.025, 0.13, 0.15, 0, y, 0) }
    }
    /** A whole city block, as nearly all of old Oslo is built: houses wall to wall around a back yard with a tree. */
    const yardBlock = (x: number, z: number, w: number, d: number, h: number, turn: number, n: number, colors: string[]) => {
      const g = kit.group(root, x, G, z), deep = 0.46, tall = (k: number) => h * (0.86 + 0.3 * dice(n, k))
      g.rotation.y = turn
      kit.box(g, '#a9bd86', w - 0.1, 0.035, d - 0.1)
      for (const s of [-1, 1]) {
        for (const k of [-1, 1]) quiet(g, k * w * 0.25, 0, s * (d - deep) * 0.5, w * 0.5, tall(k + s * 3), deep, 0, n * 7 + k + s * 3, colors)
        quiet(g, s * (w - deep) * 0.5, 0, 0, d - deep * 2, tall(9 + s), deep, Math.PI / 2, n * 7 + 5 + s, colors)
      }
      bush(g, 0.05, 0, 0.75, 0.02)
    }
    /** The block across the path from Ullevål stadion. It has a flat in the basement, with a window in a pit in the lawn, and somebody down there is hoovering. Nobody counts him. */
    const basementBlock = (x: number, z: number, w: number, d: number, h: number, turn: number, n: number, colors: string[]) => {
      const g = kit.group(root, x, G, z), deep = 0.46, W = 0.7, rest = w - W, lawn = '#a9bd86', stone = '#b9b2a6'
      g.rotation.y = turn; take(x - w / 2 - 0.35, z, 0.75)
      kit.box(g, lawn, rest - 0.1, 0.035, d - 0.1, W / 2); bush(g, 0.15, 0, 0.6, 0.02)
      for (const s of [-1, 1]) for (const k of [0, 1]) quiet(g, -w / 2 + W + rest * (0.25 + 0.5 * k), 0, s * (d - deep) * 0.5, rest / 2, h * (0.86 + 0.3 * dice(n, k + s * 3)), deep, 0, n * 7 + k + s * 3, colors)
      quiet(g, (w - deep) / 2, 0, 0, d - deep * 2, h, deep, Math.PI / 2, n * 7 + 6, colors)
      const { g: house, room } = seeThrough(kit, g, '#edcf94', -(w - W) / 2, 0, { w: d, h: 0.9, d: W, floors: 3, bays: 4, ends: 2, turn: -Math.PI / 2, floor: 0, view: 0.8, roof: '#8a5648', paper: kit.glow('#e8bf86', '#eadcc0') })
      // The lawn is higher than his floor, and the pit in front of the window has walls of stone.
      const bank = kit.group(house, 0, 0, W / 2), TOP = 0.15, PIT = 0.27; bank.rotation.y = -Math.PI / 2
      for (const s of [-1, 1]) { kit.cut(bank, lawn, [[0, 0], [0.44, 0], [0.35, TOP], [0, TOP]], d / 2 - 0.44, 0, 0, s * (d / 4 + 0.22)); kit.box(bank, stone, PIT + 0.03, TOP + 0.015, 0.03, PIT / 2, 0, s * 0.435); kit.cut(bank, stone, [[0, 0], [0.45, 0], [0.36, TOP + 0.012], [0, TOP + 0.012]], 0.03, 0, 0, s * (d / 2 - 0.01)) }
      kit.cut(bank, lawn, [[PIT, 0], [0.44, 0], [0.35, TOP], [PIT, TOP]], 0.88); kit.box(bank, stone, 0.03, TOP + 0.015, 0.9, PIT + 0.005, 0, 0); kit.box(bank, '#cfc8bb', PIT, 0.03, 0.86, PIT / 2, 0, 0)
      // An armchair, a lamp, a picture and a rug, on a floor that lies clear of the ground of the town.
      room.position.y += 0.022; kit.box(room, '#b98a5a', 0.79, 0.02, 0.35, 0, -0.02, -0.178)
      const chair = kit.group(room, 0.32, 0, -0.28); chair.rotation.y = -0.5; kit.box(chair, '#2f6b6f', 0.11, 0.045, 0.1); kit.box(chair, '#285c60', 0.12, 0.11, 0.03, 0, 0, -0.05); for (const s of [-1, 1]) kit.box(chair, '#285c60', 0.022, 0.07, 0.1, s * 0.055, 0, 0)
      kit.rod(room, '#33394a', [-0.36, 0, -0.32], [-0.36, 0.17, -0.32], 0.005); kit.cone(room, kit.glow('#ffd58a', '#fff3d6'), 0.035, 0.045, -0.36, 0.16, -0.32, 12); kit.halo(room, '#ffd9a0', 0.8, -0.2, 0.15, -0.1, { strength: 0.3 })
      kit.box(room, '#7a5038', 0.15, 0.1, 0.008, -0.08, 0.115, -0.35); kit.box(room, '#8fc0d8', 0.13, 0.08, 0.01, -0.08, 0.125, -0.349); kit.cut(room, '#4f7f5a', [[-0.06, 0], [0.06, 0], [0.02, 0.05], [-0.01, 0.025], [-0.03, 0.04]], 0.012, -0.08, 0.125, -0.348)
      kit.box(room, '#b5483c', 0.6, 0.006, 0.17, -0.04, 0.008, -0.11); kit.box(room, '#ecd9b0', 0.55, 0.008, 0.125, -0.04, 0.008, -0.11); kit.box(room, '#b5483c', 0.52, 0.01, 0.1, -0.04, 0.008, -0.11)
      // He and the vacuum cleaner turn round together: the red one rolls behind him, and the nozzle goes first.
      const crew = kit.live(room, 0, 0.018, 0), man = kit.person(crew, 0, 0, 0, { coat: '#4f7fb0', trousers: '#3a3f4c', hair: '#5a3a26', size: 0.35 }), tool = kit.live(crew), pot = kit.live(crew, 0.02, 0, -0.125), black = '#23262f', steel = '#c3cfd7'
      kit.ball(pot, '#d8322c', 0.04, 0, 0.038, 0, 0.034, 0.05); kit.disk(pot, black, 0.03, 0.01, 0, 0.066, 0, 0.026, 14); for (const s of [-1, 1]) kit.disk(pot, black, 0.021, 0.012, s * 0.038 + 0.006, 0.021, -0.012, 0.021, 12).rotation.z = Math.PI / 2
      kit.rod(tool, steel, [0.03, 0.095, 0.035], [0.012, 0.014, 0.135], 0.0055); kit.box(tool, black, 0.085, 0.013, 0.028, 0.012, 0, 0.14)
      kit.tube(tool, black, [[0.03, 0.095, 0.035], [0.055, 0.125, 0], [0.07, 0.08, -0.05], [0.045, 0.055, -0.09], [0.02, 0.05, -0.115]], 0.0075)
      every((t) => {
        // Across the rug in short strokes, round, and back again.
        const u = t % 16, back = u >= 8, v = u % 8, go = ramp(v, 0, 6.4), turning = ramp(v, 6.6, 7.8), spin = hold(v, 6.5, 6.8, 7.6, 7.9), stroke = Math.sin(t * 4.2) * (1 - spin)
        crew.position.x = lerp(-0.2, 0.08, back ? 1 - go : go); crew.position.z = -0.06 - 0.11 * hold(v, 6, 6.7, 7.4, 7.95); crew.rotation.y = Math.PI / 2 + Math.PI * (turning + (back ? 1 : 0)) // by way of the back wall, never out of the window
        tool.position.z = 0.018 * stroke - 0.02 * spin; man.walk(t * 5, 0.22 + 0.15 * spin); man.armR.rotation.set(-0.95 - 0.16 * stroke, 0, 0.2); man.armL.rotation.set(-0.85 - 0.16 * stroke, 0, 0.45); man.head.rotation.set(0.28, 0.15 * Math.sin(t * 0.9), 0); man.g.rotation.x = 0.05 + 0.04 * stroke
      })
    }
    /** A rectangle as a row of circles, for keeping things apart. */
    const spots = (x: number, z: number, w: number, d: number, turn: number) => { const n = Math.ceil(w / d), r = d / 2; return Array.from({ length: n }, (_, i): [number, number, number] => { const a = n > 1 ? lerp(-w / 2 + r, w / 2 - r, i / (n - 1)) : 0; return [x + a * Math.cos(turn), z - a * Math.sin(turn), r] }) }
    /** Is there room for a rectangle here, clear of roads, water, sights and what is there already? */
    const fits = (x: number, z: number, w: number, d: number, turn: number, zone: P2[]) => {
      const steps = (l: number) => { const n = Math.max(2, Math.ceil(l / 0.4)); return Array.from({ length: n + 1 }, (_, i) => i / n - 0.5) }
      for (const a of steps(w)) for (const b of steps(d)) {
        const px = x + a * w * Math.cos(turn) + b * d * Math.sin(turn), pz = z - a * w * Math.sin(turn) + b * d * Math.cos(turn)
        if (!inside(zone, px, pz) || !dry(px, pz, 0.22) || from0(px, pz) > R - 0.5 || keep.some(([u, v, r]) => Math.hypot(px - u, pz - v) < r - 0.42) || away(kj, px, pz) < 1 || bank(px, pz) < 0.36 || kerb(px, pz) < 0.1 || away(row, px, pz) < 0.6 || snowy(px, pz) < 0.2 || Math.hypot(px - lake[0], pz - lake[1]) < 2.4) return false
      }
      return spots(x, z, w, d, turn).every(([a, b, c]) => room(a, b, c))
    }
    /** Fills a part of town with rows of something. `step` smaller than 1 tries harder to use every corner. */
    const fill = (zone: P2[], [w, d]: P2, gap: number, turn: number, put: (x: number, z: number, n: number) => void, step = 1) => {
      const xs = zone.map((v) => v[0]), zs = zone.map((v) => v[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cz = (Math.min(...zs) + Math.max(...zs)) / 2, a = (w + gap) * step, b = (d + gap) * step, reach = Math.ceil(Math.hypot(Math.max(...xs) - cx, Math.max(...zs) - cz) / Math.min(a, b)) + 1
      for (let i = -reach; i <= reach; i++) for (let j = -reach; j <= reach; j++) {
        const x = cx + i * a * Math.cos(turn) + j * b * Math.sin(turn), z = cz - i * a * Math.sin(turn) + j * b * Math.cos(turn)
        if (fits(x, z, w, d, turn, zone)) { for (const [u, v, r] of spots(x, z, w, d, turn)) take(u, v, r + gap / 2 - 0.02); put(x, z, Math.round(Math.abs(x * 31 + z * 57))) }
      }
    }
    const [HX, HZ] = at(59.9119, 10.7336), [TX0, TZ0] = at(59.9111, 10.7499)
    const keep: [number, number, number][] = [[PX, PZ, 3.3], [-3.2, -3.9, 1.65], [-3.3, -5.1, 1.4], [-5.8, -0.1, 1.5], [11, 7.3, 1.2], [-2.4, -18.6, 1.7], [0, -18.3, 1.4], [-4.7, -2.4, 1.6], [-7.6, -0.9, 2.1], [-3.3, -0.9, 1.6], [HX, HZ + 0.6, 2], [0.4, 1.2, 1.5], [0.3, 3.7, 1.5], [0.9, 4.8, 1], [-1.6, 7, 2.4], [TX0 + 0.2, TZ0 + 0.5, 1.7], [8.5, 2.5, 1.9], [7, 4.9, 1.6], [3.9, 0, 1.1], [9.1, 1.2, 0.9], [-9.6, 5.9, 1.4], [18.3, -10.4, 2.2], [-2.5, -15.8, 1.7], ...doors.map(([x, z]): [number, number, number] => [x + 0.1, z + 0.25, 1.35])]
    const row = along([59.9088, 10.756], [59.9076, 10.7625]), tilt = -0.475
    // A house at Tåsen with a hoop by the drive. The son, in the blue of Kjelsås, shoots over his dad, and the daughter keeps a football in the air. She never drops it. Nobody counts them.
    { const X = 3.8, Z = -19.8, g = kit.group(root, X, G, Z), wall = '#e9c46a', trim = '#fff6e4'; g.rotation.y = 0.35; take(X, Z, 0.8)
      const house = kit.group(g, -0.05, 0, -0.42), w = 0.5, d = 0.5, h = 0.38, rise = 0.25; house.rotation.y = Math.PI / 2
      kit.cut(house, wall, [[-w / 2, 0], [w / 2, 0], [w / 2, h], [0, h + rise], [-w / 2, h]], d + 0.1)
      for (const s of [-1, 1]) { kit.box(house, '#4f4c50', Math.hypot(w / 2, rise) + 0.07, 0.045, d + 0.2, s * (w / 4 + 0.02), h + rise / 2 - 0.01, 0).rotation.z = -s * Math.atan2(rise, w / 2); for (const k of [-0.12, 0.12]) kit.box(house, kit.window, 0.09, 0.11, d + 0.12, k, 0.18, 0) }
      const front = kit.group(g, -0.05, 0, -0.42 + w / 2); for (const x of [-0.17, 0.19]) { kit.box(front, trim, 0.13, 0.14, 0.02, x, 0.165, 0); kit.box(front, kit.window, 0.1, 0.11, 0.03, x, 0.18, 0) } kit.box(front, trim, 0.12, 0.23, 0.02); kit.box(front, '#2f6b5a', 0.09, 0.21, 0.03); kit.box(front, '#cfc8bb', 0.16, 0.02, 0.09, 0, 0, 0.04)
      kit.box(g, '#a9abad', 0.82, 0.012, 0.6, 0.29, 0, 0.3); kit.box(g, trim, 0.008, 0.015, 0.34, 0.33, 0, 0.3); kit.box(g, trim, 0.32, 0.015, 0.008, 0.49, 0, 0.13); kit.box(g, trim, 0.32, 0.015, 0.008, 0.49, 0, 0.47)
      const RIM_AT = new T.Vector3(0.545, 0.4, 0.3); kit.rod(g, '#4a5058', [0.69, 0, 0.3], [0.69, 0.45, 0.3], 0.013); kit.rod(g, '#4a5058', [0.69, 0.43, 0.3], [0.61, 0.43, 0.3], 0.01); kit.box(g, '#ffffff', 0.012, 0.15, 0.22, 0.605, 0.37, 0.3); kit.box(g, '#d8402f', 0.014, 0.055, 0.08, 0.603, 0.395, 0.3); kit.ring(g, '#e8622c', 0.046, 0.007, ...RIM_AT.toArray()).rotation.x = Math.PI / 2; kit.disk(g, kit.glass('#ffffff', 0.55), 0.026, 0.06, 0.545, 0.337, 0.3, 0.044, 10)
      const BLUE = '#1f63c6', skin = '#f0c09a'
      const dad = kit.person(g, 0, 0.012, 0, { coat: '#8f9aa3', trousers: '#33405a', hair: '#4a3428', size: 0.5 }), son = kit.person(g, 0, 0.012, 0, { coat: BLUE, trousers: skin, hair: '#b98a4a', size: 0.37 }), girl = kit.person(g, -0.43, 0, 0.32, { coat: '#d8405a', trousers: skin, hair: '#c9954a', size: 0.38, turn: -0.1 })
      // A vest and wide shorts, white edges, and a number 7 front and back.
      for (const m of [son.armL, son.armR]) { const s = m === son.armL ? -1 : 1; kit.rod(m, skin, [s * 0.006, -0.03, 0], [s * 0.025, -0.13, 0], 0.031) }
      for (const l of [son.legL, son.legR]) { kit.box(l, BLUE, 0.08, 0.1, 0.09, 0, -0.1, 0); kit.box(l, '#ffffff', 0.082, 0.014, 0.092, 0, -0.1, 0) } kit.disk(son.g, '#ffffff', 0.05, 0.016, 0, 0.342, 0, 0.044, 12)
      for (const s of [-1, 1]) { kit.rod(son.g, '#ffffff', [-s * 0.03, 0.29, s * 0.085], [s * 0.03, 0.29, s * 0.085], 0.008); kit.rod(son.g, '#ffffff', [s * 0.03, 0.29, s * 0.085], [-s * 0.008, 0.2, s * 0.103], 0.008) }
      for (const l of [girl.legL, girl.legR]) { kit.box(l, '#23283a', 0.076, 0.08, 0.086, 0, -0.08, 0); kit.box(l, '#ffffff', 0.07, 0.06, 0.08, 0, -0.14, 0) } kit.ball(girl.head, '#c9954a', 0.035, 0, 0.12, -0.1); kit.rod(girl.head, '#c9954a', [0, 0.11, -0.11], [0, -0.03, -0.15], 0.026)
      const ball = kit.live(g); kit.ball(ball, '#e07a2c', 0.029); kit.ring(ball, '#5a3020', 0.0285, 0.002); kit.ring(ball, '#5a3020', 0.0285, 0.002).rotation.y = Math.PI / 2
      const foot = kit.live(girl.g); kit.ball(foot, '#ffffff', 0.05); for (const [x, y, z] of [[0, 0, 1], [0, 0, -1], [0.9, 0.3, 0.3], [-0.9, 0.3, 0.3], [0, 0.95, 0.3], [0, -0.95, 0.3], [0.6, -0.5, -0.6], [-0.6, 0.5, -0.6]]) kit.ball(foot, '#23262f', 0.017, x * 0.037, y * 0.037, z * 0.037)
      // Right foot, left foot, a knee, the head: where the football is met, and how long it flies afterwards.
      const FOOT = (s: number): [number, number, number] => [s * 0.045, 0.135, 0.17], KNEE = (s: number): [number, number, number] => [s * 0.045, 0.235, 0.17], HEAD: [number, number, number] = [0, 0.56, 0.03]
      const touches: { p: [number, number, number]; long: number; leg: number; bend: number; from: number }[] = []; let round = 0
      for (const [kind, s, long] of [[0, 1, 0.5], [0, -1, 0.5], [0, 1, 0.5], [0, -1, 0.55], [1, 1, 0.5], [1, -1, 0.5], [0, 1, 0.8], [2, 0, 0.5], [2, 0, 0.5], [2, 0, 0.75], [0, -1, 0.5], [0, 1, 0.5], [1, -1, 0.55]] as const) { touches.push({ p: kind === 0 ? FOOT(s) : kind === 1 ? KNEE(s) : HEAD, long, leg: s, bend: kind === 0 ? 0.9 : kind === 1 ? 1.45 : 0, from: round }); round += long }
      const hands = (p: typeof dad, k: number, o: T.Vector3) => { const r = p.g.rotation.y; return o.set(p.g.position.x + Math.sin(r) * 0.2 * k, 0.29 * k + p.g.position.y, p.g.position.z + Math.cos(r) * 0.2 * k) }, A = new T.Vector3(), B = new T.Vector3(), fly = (a: T.Vector3, b: T.Vector3, k: number, high: number) => { ball.position.lerpVectors(a, b, k); ball.position.y += 4 * high * k * (1 - k) }
      every((time) => {
        // The game goes round every nine seconds: dribble, shoot over dad, cheer, and dad sends it back.
        const t = time % 9, sway = 0.06 * Math.sin(t * TAU / 1.5) * hold(t, 0, 0.3, 1.9, 2.3), shot = hop(t, 2.25, 3), cheer = hold(t, 3.3, 3.5, 4.5, 4.8), guard = hold(t, 0.2, 0.7, 2.9, 3.2), fetch = ramp(t, 3.2, 3.9) * (1 - ramp(t, 6, 6.9))
        son.g.position.set(0.02, 0.012 + 0.07 * shot + 0.05 * cheer * Math.abs(Math.sin(t * 9)), 0.32 + sway); son.g.rotation.y = Math.PI / 2; son.walk(t * 10, 0.35 * hold(t, 0, 0.3, 1.9, 2.3))
        dad.g.position.set(lerp(0.27, 0.42, fetch), 0.012 + 0.03 * hop(t, 2.45, 3), 0.31 + sway * 0.8); dad.g.rotation.y = -Math.PI / 2 + Math.PI * ramp(t, 3, 3.5) * (1 - ramp(t, 4.4, 5)); dad.walk(t * 9, 0.4 * Math.max(hold(t, 3.2, 3.4, 3.7, 3.9), hold(t, 6, 6.2, 6.7, 6.9)))
        const held = hold(t, 2, 2.2, 2.55, 2.8) // the ball goes up over the head, and off
        son.armL.rotation.x = -2.6 * Math.max(held, cheer) - 1.2 * hold(t, 5, 5.3, 5.9, 6.1); son.armR.rotation.x = t < 2 || t > 6 ? -0.6 - 0.5 * Math.abs(Math.cos(t * Math.PI)) : son.armL.rotation.x; const reach = -2.5 * guard - 1.2 * hold(t, 3.8, 4, 5.3, 5.6); dad.armL.rotation.x = dad.armR.rotation.x = reach; dad.armL.rotation.z = -0.3 * guard; dad.armR.rotation.z = 0.3 * guard
        const mine = hands(son, 0.37, A), his = hands(dad, 0.5, B), aside = t < 2 ? 1 - ramp(t, 1.6, 2) : ramp(t, 6, 6.4)
        if (t < 2 || t > 6) ball.position.set(mine.x + 0.01 * aside, 0.042 + 0.077 * Math.abs(Math.cos(t * Math.PI)), mine.z + 0.02 * aside)
        else if (t < 2.55) { ball.position.copy(mine); ball.position.y += 0.085 * held }
        else if (t < 3.35) { mine.set(0.09, 0.26, 0.32); fly(mine, RIM_AT, part(t, 2.55, 3.35), 0.2) }
        else if (t < 3.7) { const k = part(t, 3.35, 3.7); ball.position.set(RIM_AT.x, lerp(RIM_AT.y, 0.042, k * k), RIM_AT.z) }
        else if (t < 4) fly(mine.set(RIM_AT.x, 0.042, RIM_AT.z), his, part(t, 3.7, 4), 0.05)
        else if (t < 5.3) ball.position.copy(his)
        else fly(his, mine, part(t, 5.3, 5.9), 0.08)
        ball.rotation.z = -time * 5
        const u = time % round, i = touches.findLastIndex((q) => q.from <= u), now = touches[i], next = touches[(i + 1) % touches.length], k = (u - now.from) / now.long
        foot.position.set(lerp(now.p[0], next.p[0], k), lerp(now.p[1], next.p[1], k) + 0.72 * now.long ** 2 * 4 * k * (1 - k), lerp(now.p[2], next.p[2], k)); foot.rotation.x = time * 6
        // The leg is up exactly when the ball is there.
        const near = (q: typeof now, off: number) => q.bend * Math.max(0, 1 - Math.abs(off) / 0.2), lift = (s: number) => -(now.leg === s ? near(now, k * now.long) : 0) - (next.leg === s ? near(next, (1 - k) * now.long) : 0)
        girl.legL.rotation.x = lift(-1); girl.legR.rotation.x = lift(1); const nod = Math.max(now.leg ? 0 : 1 - k * now.long / 0.2, next.leg ? 0 : 1 - (1 - k) * now.long / 0.2, 0)
        girl.g.position.y = 0.012 * nod; girl.head.rotation.x = foot.position.y > 0.45 ? -0.2 : 0.25; girl.armL.rotation.z = -0.8 - 0.2 * Math.sin(time * 5); girl.armR.rotation.z = 0.8 + 0.2 * Math.sin(time * 5 + 1)
      })
    }
    // The old town: whole blocks where there is room, single houses in the corners that are left.
    // Sagene and Torshov: brick blocks around green yards, on both sides of the river and the tram.
    for (const [zone, turn] of [[[[10.9, -10.6], [13.9, -10.6], [13.9, -13.4], [12, -15.8], [11.2, -15.8]], -0.3], [[[4.6, -12.8], [9.6, -11.6], [9.8, -16.7], [4.6, -17]], -0.15], [[[-0.7, -14.2], [4.7, -13], [4.7, -17], [-0.7, -16.9]], 0.05]] as [P2[], number][]) {
      fill(zone, [1.75, 1.6], 0.26, turn, (x, z, n) => (Math.hypot(x - 0.8, z + 16) < 0.5 ? basementBlock : yardBlock)(x, z, 1.75, 1.6, 0.6, turn, n, x > 5 ? BRICK : WARM), 0.2)
      fill(zone, [0.8, 0.66], 0.24, turn, (x, z, n) => quiet(root, x, G, z, 0.8, 0.5 + 0.2 * dice(n, 9), 0.66, turn, n, paints(x, z)), 0.3)
    }
    fill(town, [1.95, 1.75], 0.42, tilt, (x, z, n) => yardBlock(x, z, 1.95, 1.75, 0.62, tilt, n, paints(x, z)))
    fill(town, [0.8, 0.66], 0.36, tilt, (x, z, n) => quiet(root, x, G, z, 0.8, 0.44 + 0.3 * dice(n, 9), 0.66, tilt, n, paints(x, z)))
    fill(town, [0.8, 0.66], 0.36, tilt, (x, z, n) => quiet(root, x, G, z, 0.8, 0.44 + 0.3 * dice(n, 9), 0.66, tilt, n, paints(x, z)), 0.4) // and whatever still fits in between
    // Glass and steel where the factories were: Nydalen, Økern, Helsfyr and Bryn, and Skøyen in the west.
    const office = (x: number, z: number, n: number) => {
      const h = 0.7 + 0.9 * dice(n, 3) ** 2, g = kit.group(root, x, G, z), c = ['#7f9fb2', '#5d7488', '#a9b9bf', '#b9a48c'][n % 4]
      g.rotation.y = 0.25
      kit.box(g, c, 0.78, h, 0.62); kit.box(g, '#dfe5e6', 0.82, 0.05, 0.66, 0, h, 0)
      for (let y = 0.12; y < h - 0.1; y += 0.2) for (const k of [-0.2, 0.2]) kit.box(g, dice(n, y * 9 + k) < 0.6 ? kit.window : kit.windowOff, 0.36, 0.09, 0.65, k, y, 0)
    }
    for (const zone of [[[4.2, -20.8], [7, -20.8], [7, -18.1], [4.2, -18]], [[8.9, -20.6], [11.8, -19.8], [12, -17], [9.2, -18]], [[15, -0.4], [18.2, -1], [18, 2.4], [15, 2.4]], [[15, -8], [18, -7.6], [18, -5.2], [15.4, -5]], [[-17, -2.6], [-13.4, -2.6], [-13, -5.4], [-16.6, -5.4]]] as P2[][]) fill(zone, [0.8, 0.66], 0.4, 0.25, office, 0.4)
    // The Grorud valley, Manglerud and Lambertseter: long white blocks of flats on green lawns, and a tower here and there.
    const flats = (x: number, z: number, n: number, turn: number) => {
      const g = kit.group(root, x, up(x, z) - 0.03, z), tower = n % 5 === 0, w = tower ? 0.62 : 1.5, h = tower ? 1.75 : 0.95, c = ['#f1ede2', '#e4dccb', '#dfe3e0', '#ecd9b6'][n % 4], rail = ['#c8553d', '#4f87a0', '#e0a63c', '#7f9a62'][(n >> 2) % 4]
      g.rotation.y = turn
      kit.box(g, c, w, h, 0.42); kit.box(g, '#8b9096', w - 0.06, 0.06, 0.36, 0, h, 0); kit.box(g, '#8b9096', 0.16, 0.12, 0.2, 0, h + 0.05, 0)
      for (let y = 0.1; y < h - 0.1; y += 0.2) { for (let i = 0; i < w / 0.3; i++) kit.box(g, dice(n + i, y * 11) < 0.6 ? kit.window : kit.windowOff, 0.17, 0.1, 0.45, (i + 0.5) * 0.3 - w / 2 + (w % 0.3) * 0.1, y, 0); kit.box(g, rail, w * 0.92, 0.05, 0.05, 0, y - 0.045, 0.235) }
    }
    for (const [zone, turn] of [[[[12.6, -10.6], [16, -12.2], [21, -13.4], [24.4, -9.6], [24.4, -6], [18, -7.6], [14.5, -8.2]], 0.35], [[[13.4, -17.4], [16, -18.8], [19.6, -20], [22.8, -14], [18.4, -13], [16, -12.2]], 0.35], [[[19.2, -1.4], [23.4, -5.4], [24.8, -1], [24.6, 3], [19.2, 3]], 0.9], [[[14.2, 6], [18, 6], [17.8, 12.6], [19, 16], [12.4, 21], [12.6, 13]], 0.2]] as [P2[], number][]) fill(zone, [1.55, 0.46], 0.55, turn, (x, z, n) => flats(x, z, n, turn), 0.3)
    // Alnabru, where nearly everything Norway buys changes from train to lorry.
    fill([[16.8, -7], [23.6, -9], [23.8, -5], [19.6, -1], [17, -1]], [1.05, 0.62], 0.3, 0.5, (x, z, n) => {
      const g = kit.group(root, x, G, z); g.rotation.y = 0.5
      if (dice(n, 2) < 0.62) { kit.box(g, ['#cfd4d6', '#8fa3ad', '#d9d2c1', '#5f86a5'][Math.floor(dice(n, 1) * 4)], 1.05, 0.34, 0.62); kit.box(g, '#6f7a84', 1.08, 0.05, 0.65, 0, 0.34, 0); for (const k of [-0.3, 0, 0.3]) kit.box(g, '#4a5058', 0.2, 0.2, 0.02, k, 0, 0.31) }
      else for (let i = 0; i < 9; i++) kit.box(g, ['#c8553d', '#2f6fa0', '#e0a63c', '#5b8f6a', '#dfe3e0'][Math.floor(dice(n, i) * 5)], 0.32, 0.13, 0.15, -0.35 + (i % 3) * 0.35, i > 5 ? 0.135 : 0, -0.2 + (Math.floor(i / 3) % 2) * 0.22)
    }, 0.4)
    // Fornebu, the airport that became homes and offices.
    fill([[-21.6, 2.6], [-17.6, 2.4], [-17.3, 6], [-18, 9], [-21, 6.4]], [0.8, 0.66], 0.55, 0.25, (x, z, n) => (dice(n, 5) < 0.4 ? office(x, z, n) : quiet(root, x, G, z, 0.8, 0.72, 0.6, 0.25, n, ['#e9e2d3', '#dfe3e0', '#c9b08c', '#d9d2c1'])), 0.5)
    // Between the rings in the east, and at Majorstuen: more city, a little lower.
    for (const zone of [[[13.4, -10], [16, -8], [15.4, 0], [15, 6], [13, 5.6], [13.6, 0]], [[-10.4, -9.6], [-5, -12.4], [-3.4, -14], [-3.4, -17], [-8, -16], [-12, -11.8]]] as P2[][]) fill(zone, [0.8, 0.66], 0.36, 0.1, (x, z, n) => quiet(root, x, G, z, 0.8, 0.46 + 0.2 * dice(n, 9), 0.66, 0.1, n, PALE), 0.4)
    // Villas with gardens on the sunny slopes in the west and north, and along the fjord at Nordstrand.
    /** The white house right below Grefsenkollen. Somebody in there is drawing a user interface on paper, with a pencil, in front of a full bookcase. Nobody counts him, and the window is at the back, towards the forest. */
    const designer = (x: number, z: number) => {
      // Clear of the hillside, so that no grass comes up through the floor.
      const X = x - 0.17, Z = z + 0.32, high = Math.max(...[-0.27, 0, 0.27].flatMap((a) => [-0.27, 0, 0.27].map((b) => up(X + a, Z + b)))), base = (high - G) / 0.7 + 0.03, plot = kit.group(root, X, high, Z); plot.rotation.y = -2.8; plot.scale.setScalar(0.7)
      const { g, room } = seeThrough(kit, plot, '#fbf6ea', 0, 0, { w: 0.72, h: 0.5, d: 0.68, floors: 1, bays: 2, y: 0.02, floor: 0, view: 0.58, roof: '#4f4c50', gable: 0.32, paper: kit.glow('#e8bf86', '#e6dcc6') }); kit.box(g, '#b9b2a6', 0.74, base, 0.7, 0, -base, 0); for (const i of [0, 1, 2]) kit.box(g, '#cfc8bb', 0.17, base * (1 - i / 3), 0.05, 0, -base, -0.375 - i * 0.05) // steps up to the door
      const wood = '#8a5c3a', pale = '#c99a68', lead = '#3c3f48', TOP = 0.135
      // The bookcase covers the whole back wall.
      const shelf = kit.group(room, 0, 0, -0.312), covers = ['#b8402a', '#2f5f8f', '#e2a83c', '#3f6b57', '#f1ede2', '#8a5a9e', '#d977a0', '#33405a', '#5fa8a0']; kit.box(shelf, '#6b4332', 0.54, 0.43, 0.01, 0, 0, -0.022); for (const s of [-1, 0, 1]) kit.box(shelf, wood, 0.012, 0.43, 0.05, s * 0.264, 0, 0)
      for (let r = 0; r < 5; r++) { kit.box(shelf, wood, 0.54, 0.01, 0.05, 0, r * 0.105, 0); if (r < 4) for (const s of [-1, 1]) for (let u = 0.012, i = 0; u < 0.236; i++) { const w = 0.011 + 0.012 * dice(i, r * 3 + s), h = 0.058 + 0.028 * dice(i + 4, r + s * 5); if (dice(i, r * 7 + s) < 0.9) kit.box(shelf, covers[Math.floor(dice(i * 3 + r, s + 2) * 9)], w - 0.0015, h, 0.034, s * 0.132 - 0.126 + u + w / 2, r * 0.105 + 0.01, 0.002); u += w } }
      kit.box(room, pale, 0.4, 0.014, 0.11, 0, TOP - 0.014, -0.075); for (const s of [-1, 1]) for (const v of [-0.12, -0.03]) kit.rod(room, wood, [s * 0.185, 0, v], [s * 0.185, TOP - 0.01, v], 0.008)
      kit.rod(room, '#2f6b6f', [0.165, TOP, -0.1], [0.15, TOP + 0.09, -0.11], 0.004); kit.cone(room, '#2f6b6f', 0.026, 0.03, 0.137, TOP + 0.07, -0.1, 12); kit.ball(room, kit.glow('#ffe2a0', '#fff3d6'), 0.014, 0.137, TOP + 0.072, -0.1); kit.halo(room, '#ffd9a0', 0.7, 0.03, 0.22, -0.08, { strength: 0.3 })
      kit.disk(room, '#d8573c', 0.012, 0.024, -0.16, TOP, -0.1, 0.012, 10); for (const [u, c] of [[-0.004, '#e9b23b'], [0.004, '#3b7ea1']] as const) kit.rod(room, c, [-0.16 + u, TOP + 0.01, -0.1], [-0.16 + u * 3, TOP + 0.045, -0.1 + u], 0.003) // more pencils
      // A screen of an earlier idea hangs on the side wall.
      { const w = kit.group(room, -0.282, 0.2, -0.15); w.rotation.y = Math.PI / 2; kit.box(w, '#ffffff', 0.085, 0.12, 0.004); for (const [u, v, a, b] of [[0, 0.1, 0.066, 0.005], [0, 0.06, 0.066, 0.03], [-0.012, 0.045, 0.042, 0.004], [-0.018, 0.034, 0.03, 0.004], [0, 0.012, 0.05, 0.013]]) kit.box(w, lead, a, b, 0.006, u, v, 0) }
      kit.box(room, wood, 0.09, 0.012, 0.08, 0, 0.078, -0.205); for (const s of [-1, 1]) kit.box(room, wood, 0.01, 0.078, 0.07, s * 0.036, 0, -0.205)
      const man = kit.person(room, 0, 0.004, -0.205, { coat: '#4f87a0', trousers: '#33405a', hair: '#5a3a28', size: 0.5 }); man.g.rotation.x = 0.3; man.legL.rotation.x = man.legR.rotation.x = -1.75
      // The sheet, the right way up for him: x runs to his right, z towards him. A browser window, a menu, a picture, some text and a button.
      const sheet = kit.live(room, 0, TOP, -0.072); sheet.rotation.y = Math.PI; kit.box(sheet, '#ffffff', 0.13, 0.002, 0.086)
      const box = (a: number, b: number, c: number, d: number): number[][] => [[a, b, c, b], [c, b, c, d], [c, d, a, d], [a, d, a, b]]
      const strokes = [...box(-0.057, -0.036, 0.057, 0.036), [-0.057, -0.024, 0.057, -0.024], [-0.05, -0.03, -0.034, -0.03], [0.02, -0.03, 0.05, -0.03], ...box(-0.048, -0.016, -0.004, 0.012), [-0.048, -0.016, -0.004, 0.012], [-0.004, -0.016, -0.048, 0.012], [0.008, -0.013, 0.048, -0.013], [0.008, -0.005, 0.044, -0.005], [0.008, 0.003, 0.034, 0.003], ...box(0.008, 0.014, 0.04, 0.026), [0.015, 0.02, 0.033, 0.02], [-0.048, 0.022, -0.01, 0.022]].map(([a, b, c, d]) => { const m = kit.live(sheet, a, 0.002, b), long = Math.hypot(c - a, d - b); m.rotation.y = -Math.atan2(d - b, c - a); kit.box(m, lead, long, 0.0012, 0.0024, long / 2, 0, 0); return { m, a, b, c, d, long } })
      const all = strokes.reduce((n, q) => n + q.long + 0.03, 0), pencil = kit.live(room); kit.rod(pencil, '#f2b632', [0, 0.01, 0], [0, 0.055, 0], 0.0036); kit.cone(pencil, '#e8c9a0', 0.0036, 0.01, 0, 0, 0, 8).rotation.x = Math.PI; pencil.children[1].position.y = 0.01; kit.ball(pencil, '#d977a0', 0.004, 0, 0.056, 0); pencil.rotation.set(-0.45, 0, 0.5)
      const inv = new T.Matrix4(), v = new T.Vector3(), rest = [-1, 1].map((s) => new T.Vector3(s * 0.025, -0.145, 0).normalize()), tip = new T.Vector3()
      /** Puts a hand somewhere in the room. */
      const reach = (arm: T.Object3D, i: number, x: number, y: number, z: number) => { v.set(x, y, z).applyMatrix4(inv).sub(arm.position); const long = v.length(); arm.quaternion.setFromUnitVectors(rest[i], v.normalize()); arm.scale.setScalar(Math.min(1.35, Math.max(0.75, long / 0.147))) }
      every((time) => {
        // Sixteen seconds of drawing. Then he sits back, has a look at it, and starts on a new sheet.
        const t = time % 22, far = part(t, 0.8, 16.8) * all, look = hold(t, 17, 17.6, 19.4, 20), swap = ramp(t, 20, 20.6), fresh = ramp(t, 20.9, 21.6); let from = 0, x = -0.057, z = -0.036, lift = 0
        for (const q of strokes) { const k = part(far - from, 0, q.long), hop = part(far - from, q.long, q.long + 0.03); q.m.visible = k > 0 && fresh === 0; q.m.scale.x = Math.max(0.001, k); if (far >= from) { const n = strokes[strokes.indexOf(q) + 1] ?? q; x = lerp(lerp(q.a, q.c, k), n.a, hop); z = lerp(lerp(q.b, q.d, k), n.b, hop); lift = 0.008 * Math.sin(Math.PI * hop) } from += q.long + 0.03 }
        // The finished sheet slides off to the side, and a new one comes in from there.
        sheet.position.x = 0.09 * (swap - fresh); sheet.position.y = TOP + 0.004 * (swap - fresh); sheet.scale.setScalar(Math.max(0.01, 1 - swap + fresh))
        const away = Math.max(look, hold(t, 19.4, 20, 21.4, 22)); tip.set(lerp(-x, -0.09, away), TOP + 0.003 + lift + 0.05 * away, lerp(-0.072 - z, -0.09, away)); pencil.position.copy(tip)
        man.g.rotation.x = 0.3 - 0.22 * look; man.g.updateMatrix(); inv.copy(man.g.matrix).invert(); reach(man.armL, 0, tip.x - 0.012, tip.y + 0.022, tip.z - 0.012); reach(man.armR, 1, lerp(0.06, 0.03, look), TOP + 0.012 + 0.07 * look, lerp(-0.1, -0.12, look))
        man.head.rotation.set(0.28 - 0.1 * look, lerp(-(tip.x) * -2.2, 0, away), 0.16 * look * Math.sin((t - 17) * 2.4))
      })
    }
    const villa = (x: number, z: number, n: number) => {
      if (Math.hypot(x - 12.35, z + 18.6) < 0.4) { designer(x, z); take(x - 0.17, z + 0.32, 0.5); bush(root, x + 0.46, z + 0.1, 0.5, up(x + 0.46, z + 0.1) - 0.02); return }
      const g = kit.group(root, x, up(x, z) - 0.05, z), w = 0.38 + 0.1 * dice(n, 1), d = 0.46 + 0.12 * dice(n, 2), h = 0.36, rise = w * 0.5, tilt = Math.atan2(rise, w / 2)
      g.rotation.y = Math.floor(dice(n, 3) * 4) * (Math.PI / 2) + 0.4 * dice(n, 4)
      kit.cut(g, ['#fbf6ea', '#e9c46a', '#b8493a', '#f4f1ea', '#a9bfae', '#6f5a48', '#dfe6e8', '#fbf6ea'][n % 8], [[-w / 2, -0.15], [w / 2, -0.15], [w / 2, h], [0, h + rise], [-w / 2, h]], d)
      for (const s of [-1, 1]) kit.box(g, n % 3 ? '#4f4c50' : '#a3543c', Math.hypot(w / 2, rise) + 0.07, 0.045, d + 0.1, (s * w) / 4 + s * 0.02, h + rise / 2 - 0.01, 0).rotation.z = -s * tilt
      for (const k of [-0.24, 0.24]) { kit.box(g, dice(n, k) < 0.6 ? kit.window : kit.windowOff, 0.09, 0.11, d + 0.02, k * w, 0.17, 0); kit.box(g, dice(n, k + 3) < 0.6 ? kit.window : kit.windowOff, w + 0.02, 0.11, 0.09, 0, 0.17, k * d) }
      if (n % 3 && kerb(x + 0.42, z + 0.3 * dice(n, 6)) > 0.3) bush(root, x + 0.42, z + 0.3 * dice(n, 6), 0.42 + 0.2 * dice(n, 7), up(x + 0.42, z) - 0.02)
    }
    for (const [zone, steep] of [[[[-23.6, 0], [-20, -5.4], [-22, -7], [-16.6, -17.6], [-12.4, -15], [-9.6, -13], [-12.6, -5.6], [-13.6, -2.6], [-19, -0.8]], 0.55], [[[-9.4, -20.5], [-4, -20.9], [2, -21.3], [8, -21.7], [12.6, -19.9], [12.6, -15.6], [3, -17.6], [-4, -17.2], [-8, -16]], 0.4], [[[9.6, 14.6], [13.4, 14], [12.6, 19.6], [9.6, 22.6], [7, 22.6], [8.4, 18.4]], 0.4], [[[18.8, 3], [21.4, 3], [21, 8], [22, 14], [18.6, 15.4]], 0.45]] as [P2[], number][]) fill(zone, [0.52, 0.58], 0.52, 0.2, (x, z, n) => { if (dice(n, 8) < 0.86 && !clear(x, z) && up(x, z) < G + steep && wild(x, z) && kerb(x, z) > 0.48) villa(x, z, n) }, 0.5)
    // A lane between the villas at Røa, where a father is out cycling with his two young daughters. The smallest sits behind him and waves, the other has a bicycle of her own, with a flag on it. Nobody counts them.
    { const LANE: P2[] = [[-16.785, -10.94], [-16.955, -10.76], [-16.95, -10.4], [-16.78, -10.0], [-16.3, -9.95], [-15.8, -10.2], [-15.25, -10.36], [-15.05, -10.85], [-15.15, -11.4], [-15.35, -11.72], [-15.58, -11.45], [-15.72, -11.12], [-16.25, -11.04]]
      const lane = kit.path(root, '#ddd3b8', LANE, 0.2, { y: G + 0.03, closed: true }).curve, exit = kit.path(root, '#ddd3b8', [[-15.2, -10.4], [-14.75, -10.42], [-14.3, -10.3], [-13.95, -9.95], [-13.62, -9.6]], 0.2, { y: G + 0.028 }).curve
      for (const v of [...lane.getSpacedPoints(30), ...exit.getSpacedPoints(8)]) take(v.x, v.z, 0.14)
      const family = kit.live(root), ink = '#26282e', skin = '#f0c09a', long = lane.getLength(); family.name = 'roa-bikes'
      const helmet = (head: T.Object3D, color: string) => { kit.ball(head, color, 0.097, 0, 0.098, -0.012, 0.08, 0.105); for (const x of [-0.035, 0.035]) kit.rod(head, '#ffffff', [x, 0.165, 0.05], [x, 0.165, -0.07], 0.008) }
      /** A bicycle that points along +z, and whoever rides it. */
      const cycle = (size: number, frame: string, look: Parameters<typeof kit.person>[4], lid: string) => {
        const g = kit.live(family); g.scale.setScalar(size); g.rotation.order = 'YXZ'
        const wheels = [-0.17, 0.17].map((z) => { kit.ring(g, ink, 0.1, 0.013, 0, 0.112, z).rotation.y = Math.PI / 2; const w = kit.live(g, 0, 0.112, z); for (const a of [0, 1, 2]) kit.rod(w, '#c9ccd2', [0, 0.095 * Math.cos(a * 1.047), 0.095 * Math.sin(a * 1.047)], [0, -0.095 * Math.cos(a * 1.047), -0.095 * Math.sin(a * 1.047)], 0.004); return w })
        for (const [a, b] of [[[0.112, -0.17], [0.27, -0.06]], [[0.27, -0.06], [0.27, 0.12]], [[0.34, 0.11], [0.112, 0.17]], [[0.112, -0.17], [0.11, 0]], [[0.11, 0], [0.27, -0.06]], [[0.11, 0], [0.27, 0.12]]]) kit.rod(g, frame, [0, a[0], a[1]], [0, b[0], b[1]], 0.014)
        kit.rod(g, ink, [-0.085, 0.345, 0.1], [0.085, 0.345, 0.1], 0.012); kit.box(g, ink, 0.055, 0.025, 0.09, 0, 0.275, -0.07); kit.ball(g, kit.glow('#fff2b8', '#fff7dd'), 0.018, 0, 0.31, 0.14); kit.ball(g, kit.glow('#c8303c', '#ff5a4a'), 0.015, 0, 0.23, -0.14)
        const crank = kit.live(g, 0, 0.11, 0); for (const s of [-1, 1]) { kit.rod(crank, ink, [s * 0.02, 0, 0], [s * 0.02, s * 0.05, 0], 0.007); kit.box(crank, ink, 0.05, 0.012, 0.035, s * 0.045, s * 0.05 - 0.006, 0) }
        const who = kit.person(g, 0, 0.14, -0.07, { size: 0.85, ...look }); who.g.rotation.x = 0.22; helmet(who.head, lid); who.armL.rotation.x = who.armR.rotation.x = -1.05
        return { g, who, roll(far: number) { const k = far / size; for (const w of wheels) w.rotation.x = k / 0.112; crank.rotation.x = k * 3.4; who.legL.rotation.x = -0.75 - 0.42 * Math.cos(k * 3.4); who.legR.rotation.x = -0.75 + 0.42 * Math.cos(k * 3.4) } }
      }
      const dad = cycle(0.62, '#2f6fa0', { coat: '#3f7a5a', trousers: '#3a4660', hair: '#231a17' }, '#e8e6e0'), girl = cycle(0.42, '#e0559a', { coat: '#f2b632', trousers: '#6a4a9e', hair: '#d9a95a' }, '#e0559a')
      kit.ball(dad.who.head, '#231a17', 0.088, 0, 0.05, -0.022, 0.055, 0.075) // dark hair below the helmet
      // The small one has a seat with a high back, on the luggage rack.
      kit.rod(dad.g, ink, [0, 0.24, -0.09], [0, 0.24, -0.27], 0.014); kit.box(dad.g, '#4a5058', 0.13, 0.03, 0.12, 0, 0.25, -0.215); kit.box(dad.g, '#4a5058', 0.13, 0.2, 0.025, 0, 0.26, -0.282); for (const s of [-1, 1]) kit.box(dad.g, '#4a5058', 0.02, 0.09, 0.1, s * 0.068, 0.26, -0.225)
      const tot = kit.person(dad.g, 0, 0.19, -0.215, { coat: '#e2574c', trousers: '#4f87a0', hair: '#d9a95a', size: 0.52 }); tot.legL.rotation.x = tot.legR.rotation.x = -1.2; helmet(tot.head, '#5fb8c9')
      for (const [m, bow] of [[girl.who, '#ffffff'], [tot, '#f2b632']] as const) { m.head.scale.setScalar(1.18); for (const s of [-1, 1]) { kit.rod(m.head, '#d9a95a', [s * 0.075, 0.045, -0.03], [s * 0.115, -0.055, -0.045], 0.022); kit.ball(m.head, bow, 0.022, s * 0.086, 0.02, -0.033) } kit.ball(m.head, skin, 0.014, 0, 0.05, 0.085) }
      kit.rod(girl.g, '#f4f4ee', [0.02, 0.112, -0.18], [0.02, 0.72, -0.22], 0.006); const pennant = kit.live(girl.g, 0.02, 0.7, -0.22); kit.cut(pennant, '#ff7a2c', [[0, -0.055], [0, 0.055], [0.15, 0]], 0.008).rotation.y = Math.PI / 2
      const ride = (b: typeof dad, far: number, wobble: number) => {
        const u = (((far / long) % 1) + 1) % 1, v = lane.getPointAt(u), a = lane.getTangentAt(u), c = lane.getTangentAt((u + 0.02) % 1), turn = a.z * c.x - a.x * c.z
        b.g.position.set(v.x, up(v.x, v.z) + 0.03, v.z); b.g.rotation.set(0, Math.atan2(a.x, a.z) + wobble * 0.4, -0.5 * turn + wobble * 0.5); b.roll(far)
      }
      every((t) => {
        // She falls behind, and then pedals hard to catch up. Dad looks back to see that she is there.
        const far = t * 0.27, late = 0.5 + 0.5 * Math.sin(t * 0.45), look = hold(t % 11, 6, 6.5, 7.8, 8.3), wave = hold(t % 9, 2, 2.4, 5, 5.4)
        ride(dad, far, 0); ride(girl, far - 0.36 - 0.2 * late, 0.12 * Math.sin(t * 5))
        dad.who.head.rotation.y = -1.25 * look; dad.who.g.rotation.y = -0.2 * look
        tot.armR.rotation.set(-0.5, 0, lerp(0.2, 2.5 + 0.35 * Math.sin(t * 11), wave)); tot.armL.rotation.x = -0.6; tot.head.rotation.y = 0.5 * Math.sin(t * 0.7) * (1 - wave) + 0.7 * wave
        pennant.rotation.y = 0.35 * Math.sin(t * 9)
      })
    }
    plant()
    // Church towers over the roofs: the cathedral at the market square, Kampen in the east, Torshov, and Ullern.
    const church = (x: number, z: number, s: number, wall: string, turn: number) => {
      const g = kit.group(root, x, up(x, z), z); g.scale.setScalar(s); g.rotation.y = turn; take(x, z, 0.5)
      kit.box(g, wall, 0.85, 0.42, 0.42, 0.2, 0, 0); kit.cut(g, '#5c5a5e', [[-0.24, 0], [0.24, 0], [0, 0.22]], 0.85, 0.2, 0.42, 0).rotation.y = Math.PI / 2
      kit.box(g, wall, 0.32, 0.95, 0.32, -0.32, 0, 0); kit.cone(g, '#7fae98', 0.22, 0.55, -0.32, 0.95, 0, 4).rotation.y = Math.PI / 4; kit.ball(g, '#e2b04a', 0.03, -0.32, 1.52, 0)
      kit.disk(g, '#fff6df', 0.08, 0.34, -0.32, 0.78, -0.17).rotation.x = Math.PI / 2; for (const k of [0, 0.2, 0.4]) kit.box(g, kit.window, 0.07, 0.22, 0.44, k + 0.02, 0.12, 0)
    }
    church(3.9, 0, 0.85, '#a9573f', -0.42)
    // Oslo S, and the tracks that leave it eastwards.
    const depot = kit.group(root, 8.75, G, 2.75); depot.rotation.y = -0.3
    kit.block(depot, '#d8d2c6', 1.5, 0.55, 0.95, 0, 0, { roof: '#707a86' }); kit.box(depot, '#8fa3ad', 1.2, 0.1, 0.7, 0, 0.64, 0); kit.box(depot, kit.window, 0.03, 0.3, 0.6, -0.76, 0.08, 0)
    const main = kit.path(root, '#8f887e', tracks, 0.55, { y: G + 0.066 }).curve
    // Those to the west dive under the town at once, those to the east leave past the depot.
    { const long = main.getLength(), { at } = curved(main, G + 0.08), away: Rail = { long, at: (d) => ({ ...at(d), deep: 1.8 - d }) }, stop: [number, number, string][] = [[11.2, 3.6, 'Oslo']]; for (const id of ['bergen', 'sorland']) waters(id, { lane: onRails([[away, [12.6, 4], tracks[0]]], stop), size: 1.9, far: 2, across: true }); for (const id of ['dovre', 'roros', 'gothenburg', 'stockholm']) waters(id, { lane: onRails([[away, [10, 3.3]]], stop), size: 1.9, far: 2 }) }
    for (const s of [-0.18, -0.08, 0.08, 0.18]) kit.path(root, '#4f4c4a', tracks.map(([a, b], i): P2 => { const [c, d] = tracks[Math.min(i + 1, tracks.length - 1)], [e, f] = tracks[Math.max(i - 1, 0)], n = Math.hypot(c - e, d - f); return [a - ((d - f) / n) * s, b + ((c - e) / n) * s] }), 0.025, { y: G + 0.072 })
    // The Plaza, a slice of blue glass that you see from everywhere.
    const plaza = kit.group(root, 9.08, G, 1.12); plaza.rotation.y = 0.2
    kit.box(plaza, '#5f8fb4', 0.62, 2.5, 0.36); kit.cut(plaza, '#4f7fa6', [[-0.31, 0], [0.31, 0], [0.31, 0.5]], 0.36, 0, 2.5, 0); kit.box(plaza, '#dfe5e6', 0.9, 0.22, 0.6)
    for (let i = 0; i < 10; i++) for (const k of [-0.15, 0.15]) kit.box(plaza, dice(i, k * 7) < 0.6 ? kit.window : kit.windowOff, 0.24, 0.09, 0.38, k, 0.34 + i * 0.21, 0)
    // The national football stadium, in ring 3.
    const pitch = kit.group(root, -2.6, G, -16.15); pitch.rotation.y = 0.35; pitch.scale.setScalar(0.72)
    kit.box(pitch, '#5fae57', 1.2, 0.05, 0.8); for (const k of [-0.36, 0, 0.36]) kit.box(pitch, '#74bf67', 0.18, 0.052, 0.8, k, 0, 0)
    for (const s of [-1, 1]) { kit.box(pitch, '#c8343c', 1.7, 0.3, 0.2, 0, 0, s * 0.55); kit.box(pitch, '#f2f3f0', 1.75, 0.05, 0.4, 0, 0.42, s * 0.6); kit.box(pitch, '#2f5f9a', 0.2, 0.3, 0.9, s * 0.78, 0, 0); kit.box(pitch, '#f2f3f0', 0.4, 0.05, 1.3, s * 0.82, 0.42, 0); for (const z of [-0.7, 0.7]) kit.box(pitch, '#8b9096', 0.12, 0.44, 0.12, s * 0.9, 0, z) }
    // In front of it a car park with one free space. The silver car would love to have it, but it is too wide. It does not count as anything.
    const lot = kit.group(root, -2.3, G + 0.012, -14.98), BAY = 0.17, bay = (i: number) => -0.68 + i * BAY, FREE = 5
    kit.box(lot, '#85878c', 1.78, 0.012, 0.6); for (let i = 0; i <= 9; i++) kit.box(lot, '#f4f1ea', 0.01, 0.016, 0.28, bay(i) - BAY / 2, 0, 0.15)
    ;['#b8323a', '#2f3f57', '#f4f4ef', '#e0a63c', '#4f7a5a', '', '#2b2f3a', '#7a4a6a', '#3b7ea1'].forEach((c, i) => { if (i === FREE) return; const g = kit.group(lot, bay(i), 0.014, 0.15); g.rotation.y = i % 3 ? Math.PI / 2 : -Math.PI / 2; kit.box(g, c, 0.26, 0.07, 0.13, 0, 0.02, 0); kit.box(g, '#33405a', 0.15, 0.06, 0.115, -0.015, 0.085, 0); kit.box(g, c, 0.13, 0.012, 0.11, -0.015, 0.145, 0) })
    { const g = kit.group(lot, -0.86, 0, -0.24); kit.rod(g, '#8b9096', [0, 0, 0], [0, 0.3, 0], 0.01); kit.box(g, '#1f5fae', 0.11, 0.11, 0.012, 0, 0.27, 0); kit.box(g, '#ffffff', 0.016, 0.075, 0.016, -0.018, 0.288, 0); kit.ring(g, '#ffffff', 0.018, 0.007, 0, 0.342, 0.007) }
    const silver = kit.live(lot), brake = kit.live(silver); kit.box(silver, '#c3c9ce', 0.27, 0.07, 0.235, 0, 0.02, 0); kit.box(silver, '#33405a', 0.155, 0.06, 0.21, -0.015, 0.085, 0); kit.box(silver, '#d5dade', 0.135, 0.012, 0.2, -0.015, 0.145, 0); for (const x of [-0.08, 0.08]) kit.box(silver, '#22202b', 0.05, 0.03, 0.242, x, 0, 0)
    for (const z of [-0.08, 0.08]) { kit.box(silver, kit.glow('#fff2b8', '#fff7dd'), 0.012, 0.024, 0.045, 0.132, 0.05, z); kit.box(brake, kit.lit('#ff4a3a'), 0.012, 0.022, 0.045, -0.134, 0.055, z) }
    const mirrors = [-1, 1].map((s) => { const m = kit.live(silver, 0.055, 0.088, s * 0.112); kit.box(m, '#c3c9ce', 0.018, 0.022, 0.036, 0, 0, s * 0.018); return m })
    // Second, place along the row, how far it has turned towards the space, how far forward. In it goes: no. A little to the left: no. With the mirrors folded in: no.
    const GAP = bay(FREE), HUNT: [number, number, number, number][] = [[0, -0.66, 0, -0.17], [1.2, -0.66, 0, -0.17], [4, GAP - 0.16, 0, -0.17], [4.8, GAP - 0.16, 0, -0.17], [6.6, GAP, 1, -0.158], [7.2, GAP, 1, -0.158], [7.7, GAP, 1, -0.121], [8.5, GAP, 1, -0.121], [9, GAP, 1, -0.158], [9.6, GAP - 0.025, 1.05, -0.158], [10.2, GAP - 0.02, 1.02, -0.121], [11, GAP - 0.02, 1.02, -0.121], [11.6, GAP, 1, -0.158], [13, GAP, 1, -0.158], [14, GAP, 1, -0.121], [15.6, GAP, 1, -0.121], [16.2, GAP, 1, -0.158], [17.8, GAP - 0.16, 0, -0.17], [18.5, GAP - 0.16, 0, -0.17], [21.5, -0.66, 0, -0.17], [23, -0.66, 0, -0.17]]
    every((t) => {
      const u = t % 23, i = Math.max(1, HUNT.findIndex((h) => h[0] > u)), [a, b] = [HUNT[i - 1], HUNT[i]], k = ramp(u, a[0], b[0]), fold = hold(u, 12, 12.6, 16.6, 17.2)
      silver.position.set(lerp(a[1], b[1], k), 0.014, lerp(a[3], b[3], k)); silver.rotation.y = (-Math.PI / 2) * lerp(a[2], b[2], k)
      brake.visible = (a[1] === b[1] && a[3] === b[3]) || b[1] < a[1] || b[3] < a[3]
      mirrors.forEach((m, s) => (m.rotation.y = (s ? 1 : -1) * -1.45 * fold))
    })
    // The television tower at Tryvann, the highest point on the skyline.
    const mast = kit.group(root, -9.8, up(-9.8, -24.4) - 0.05, -24.4)
    kit.disk(mast, '#e8e6e0', 0.14, 2.3, 0, 0, 0, 0.09, 12); kit.lathe(mast, '#c9d3d8', [[0.09, 0], [0.26, 0.16], [0.26, 0.34], [0.09, 0.44]], 0, 1.7, 0, 14); kit.disk(mast, kit.window, 0.265, 0.08, 0, 1.91, 0); kit.rod(mast, '#c8343c', [0, 2.3, 0], [0, 3.2, 0], 0.03); kit.ball(mast, kit.lit('#ff5a4a'), 0.04, 0, 3.22, 0)

    // ---------- the harbour ----------
    const quayside = '#cdc7ba'
    kit.area(root, quayside, along([59.9068, 10.746], [59.9035, 10.7443], [59.9018, 10.742], [59.9027, 10.7401], [59.9052, 10.7383]), { y: G - 0.03, h: 0.055 }) // Vippetangen
    kit.area(root, quayside, along([59.9077, 10.7088], [59.9068, 10.7098], [59.9068, 10.7118], [59.9084, 10.7178], [59.9075, 10.7215], [59.9079, 10.7236], [59.9094, 10.7248], [59.9106, 10.72], [59.9098, 10.713]), { y: G - 0.03, h: 0.055 }) // Filipstad and Tjuvholmen
    kit.area(root, '#b9b6ae', along([59.8985, 10.7562], [59.8962, 10.7548], [59.8925, 10.7592], [59.8894, 10.757], [59.8874, 10.749], [59.8866, 10.7492], [59.8872, 10.7595], [59.8885, 10.7618], [59.893, 10.7614], [59.8985, 10.7583]), { y: G - 0.03, h: 0.055 }) // Sjursøya, the container port
    const crates = ['#c8553d', '#2f6fa0', '#e0a63c', '#5b8f6a', '#dfe3e0', '#8c4a7a']
    for (let i = 0; i < 60; i++) { const x = 3.4 + (i % 12) * 0.36, z = 14.1 + Math.floor(i / 12) * 0.4; if (dry(x, z, 0.24) && motor(x, z) > 0.45 && Math.hypot(x - 5, z - 15.6) > 0.4) for (let k = 0; k < 1 + Math.floor(dice(i, 2) * 3); k++) kit.box(root, crates[Math.floor(dice(i, k) * 6)], 0.32, 0.13, 0.14, x, G + 0.02 + k * 0.132, z) }
    for (const [x, z] of [[4.4, 15.75], [6, 15.25]]) {
      const c = kit.group(root, x, G, z); c.rotation.y = 0.15
      for (const u of [-0.17, 0.17]) for (const v of [-0.17, 0.17]) kit.rod(c, '#2f6fb0', [u, 0, v], [u, 1, v], 0.03)
      kit.box(c, '#2f6fb0', 0.42, 0.08, 0.42, 0, 0.55, 0); kit.box(c, '#2f6fb0', 0.12, 0.09, 2, 0, 1, 0.45); kit.rod(c, '#2f6fb0', [0, 1, 0], [0, 1.5, 0.05], 0.03); kit.rod(c, '#dfe5e6', [0, 1.5, 0.05], [0, 1.08, 1.35], 0.012); kit.rod(c, '#dfe5e6', [0, 1.5, 0.05], [0, 1.08, -0.5], 0.012); kit.box(c, '#f2f3f0', 0.16, 0.14, 0.18, 0, 0.88, 0.75)
    }
    /** A big ship. The bow points along +x. */
    const ship = (x: number, z: number, turn: number, len: number, hull: string) => { const g = kit.group(root, x, 0, z), a = len / 2, b = len * 0.12; g.rotation.y = turn; kit.area(g, hull, [[-a, -b], [a * 0.55, -b], [a, 0], [a * 0.55, b], [-a, b]], { y: -0.04, h: 0.34, soft: false }); return g }
    const cargo = ship(4.9, 17, 0.12, 2.7, '#26405f')
    kit.box(cargo, '#f2f3f0', 0.3, 0.6, 0.46, -1.05, 0.3, 0); kit.box(cargo, kit.window, 0.31, 0.08, 0.47, -1.05, 0.72, 0); kit.box(cargo, '#c8553d', 0.12, 0.2, 0.16, -1.1, 0.9, 0)
    for (let i = 0; i < 15; i++) for (let k = 0; k < 1 + Math.floor(dice(i, 4) * 2.6); k++) kit.box(cargo, crates[Math.floor(dice(i, k + 5) * 6)], 0.32, 0.13, 0.14, -0.68 + (i % 5) * 0.34, 0.3 + k * 0.132, (Math.floor(i / 5) - 1) * 0.16)
    // The night ferry to Germany, with streets, shops and a pool inside, at its own quay.
    const kiel = kit.group(root, -10.45, 0, 8); kiel.rotation.y = -1.32; vehicles.colorLine(kit, kiel, 3.1, { decks: 5 })
    // The museum of modern art on Tjuvholmen, two glass sails and a canal, and the quay at Aker Brygge.
    const sails = kit.group(root, -9.75, G, 6); sails.rotation.y = -0.7
    for (const [x, z, w, a] of [[-0.42, 0.05, 0.6, 0.62], [0.36, -0.1, 0.68, 0.5]]) {
      // Both roofs start at the ground by the water and sweep up over the galleries.
      const arc = (y: number) => Array.from({ length: 9 }, (_, i): P2 => { const k = i / 8; return [-0.75 + k * 1.5, y + a * Math.sin(k * 2.3) * (1 - 0.15 * k)] })
      kit.cut(sails, '#b08a62', [[-0.5, 0], [0.62, 0], [0.62, a * 0.7], [0.1, a * 0.85], [-0.4, a * 0.4]], w * 0.86, x, 0, z).rotation.y = Math.PI / 2
      kit.cut(sails, '#cfe3ea', [...arc(0.05), ...arc(0).reverse()], w, x, 0.03, z).rotation.y = Math.PI / 2
    }
    // Beside it new homes, and the terminal with the queue for the ferry.
    for (const [x, z, h, c] of [[-8.75, 5.35, 0.8, '#7a5648'], [-8.05, 4.95, 0.7, '#dfe3e0'], [-10.6, 4.55, 0.6, '#c9b08c']] as const) quiet(root, x, G + 0.02, z, 0.62, h, 0.5, 0.5, Math.round(h * 100), [c])
    const terminal = kit.group(root, -11.55, G + 0.02, 4.9); terminal.rotation.y = 1.1
    kit.box(terminal, '#dfe5e6', 1.2, 0.3, 0.4); kit.box(terminal, '#23407a', 1.25, 0.06, 0.45, 0, 0.3, 0); kit.box(terminal, kit.window, 1.05, 0.12, 0.42, 0, 0.1, 0)
    // Vippetangen: the old grain silo, warehouses along the quay, and the food hall between them.
    const vippe = kit.group(root, 1.7, G + 0.02, 10.9); vippe.rotation.y = 0.12
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) kit.disk(vippe, i % 2 ? '#e3dccb' : '#d6cebb', 0.17, 1.15, -0.75 + s * 0.16, 0, -0.45 + i * 0.32, 0.17, 12)
    kit.box(vippe, '#c4bba7', 0.66, 0.14, 1.3, -0.75, 1.15, 0.03); kit.box(vippe, '#c4bba7', 0.4, 1.55, 0.32, -0.75, 0, -0.75)
    for (const [x, z, c] of [[0.35, -0.75, '#d9a05a'], [0.25, 0.35, '#b5533c']] as const) { kit.box(vippe, c, 0.55, 0.32, 0.95, x, 0, z); kit.cut(vippe, '#75808a', [[-0.32, 0], [0.32, 0], [0, 0.16]], 1, x, 0.32, z); for (const k of [-0.28, 0, 0.28]) kit.box(vippe, kit.window, 0.57, 0.12, 0.13, x, 0.1, z + k) }
    // Sørenga: homes on an old container pier, and a sea bath at the end.
    kit.area(root, '#c9b28c', [[9.3, 10], [9.4, 11.2], [7.7, 12.6], [6.8, 11.9], [7.7, 11]], { h: G + 0.02, soft: false })
    for (const [x, z, h, c] of [[8.75, 10.7, 0.75, '#e9e2d3'], [8.1, 11.25, 0.62, '#a7553f'], [7.5, 11.8, 0.5, '#d9c7a4']] as const) quiet(root, x, G + 0.02, z, 0.62, h, 0.42, 0.75, Math.round(h * 100), [c])

    // ---------- traffic: cars on the big roads, the green train, the blue tram ----------
    const moving: ((t: number) => void)[] = []
    const drive = (road: T.CatmullRomCurve3, y: number, pieces: T.Object3D[], gap: number, side: number, trip: (t: number) => { k: number; back: boolean }, spots: number[] = []) => {
      const long = road.getLength(), v = new T.Vector3(), w = new T.Vector3()
      moving.push((t) => {
        const { k, back } = trip(t), sign = back ? -1 : 1
        pieces.forEach((g, i) => {
          const s = part(k * long - (i * gap * sign), 0, long)
          road.getPointAt(s, v); road.getTangentAt(s, w).multiplyScalar(sign)
          const h = climb(spots, s * long)
          g.position.set(v.x - w.z * side, y + h, v.z + w.x * side); g.rotation.set(0, -Math.atan2(w.z, w.x), spots.length ? Math.atan((climb(spots, s * long + 0.1 * sign) - climb(spots, s * long - 0.1 * sign)) / 0.2) : 0, 'YXZ') // nose up on the bridges
          g.scale.setScalar(Math.max(0.01, Math.min(1, s * long * 2, (1 - s) * long * 2))) // they come and go at the edge of the map
        })
      })
    }
    /** There and back again, with a rest at both ends. */
    const shuttle = (seconds: number, from: number, to: number) => (t: number) => { const k = ((t / seconds) % 1) * 2, back = k > 1; return { k: lerp(from, to, back ? 1 - ramp(k - 1, 0.06, 0.94) : ramp(k, 0.06, 0.94)), back } }
    // The tram goes all the way from Majorstuen to Torshov. Where it meets the ring there are traffic lights, and the tram always gets its way.
    const tramline = bend(roads[1]), TRAM = tramline.getLength(), tramTrip = shuttle(150, 0.018, 0.985), onRing = meet(drawn[0], tramline), onLine = meet(tramline, drawn[0])
    for (const s of [-0.05, 0.05]) kit.path(root, '#77736c', Array.from({ length: 141 }, (_, i): P2 => { const k = i / 140, v = tramline.getPointAt(k), w = tramline.getTangentAt(k); return [v.x - w.z * s, v.z + w.x * s] }), 0.022, { y: G + 0.066 })
    /** Is the tram on the crossing, or will it be within three seconds? */
    let rider: { d: number; comes: boolean } | null = null // the one that somebody is on
    waters('tram-oslo', {
      lane: onRails([[curved(tramline, G + 0.06)]], [[-7.7, -10.26, 'Majorstuen'], [-3, 2.6, 'Kontraskjæret'], [4.8, 0.9, 'Jernbanetorget'], [9.75, -7.2, 'Olaf Ryes plass'], [11.25, -13.3, 'Torshov']]),
      far: 1.5, across: true, hills: up,
      watch(at) { const d = at && Math.hypot(at.x - crossing.x, at.z - crossing.z); rider = d === undefined ? null : { d, comes: d < 1.1 || (d < 3.4 && (rider ? d < rider.d || (d === rider.d && rider.comes) : false)) } },
    })
    const crossing = tramline.getPointAt(onLine / TRAM)
    const tramComes = (t: number) => rider ? rider.comes : [0, 0.5, 1, 1.5, 2, 2.5, 3].some((d) => { const { k, back } = tramTrip(t + d), head = k * TRAM, tail = head + (back ? 0.66 : -0.66); return Math.max(head, tail) > onLine - 0.56 && Math.min(head, tail) < onLine + 0.56 })
    /** A car that stops for red. */
    const patient = (start: number, long: number, back: boolean) => {
      let gone = start, speed = 0.9, last = 0
      return (t: number) => {
        const step = part(t - last, 0, 1) && Math.min(0.1, t - last), left = (back ? onRing - (long - gone) : onRing - gone) * (back ? -1 : 1) - 0.54, goal = left > -0.05 && left < 1.4 && tramComes(t) ? Math.min(0.9, Math.max(0, left) * 1.7) : 0.9
        last = t; speed = goal < speed ? goal : lerp(speed, goal, Math.min(1, step * 3)); gone = (gone + speed * step) % long
        return { k: (back ? long - gone : gone) / long, back }
      }
    }
    const lights = ([[drawn[0], onRing, 0.3, 0.34, false], [tramline, onLine, 0.24, 0.45, true]] as const).flatMap(([road, mid, side, off, white]) => [1, -1].map((way) => {
      const s = (mid - way * off) / road.getLength(), v = road.getPointAt(s), w = road.getTangentAt(s).multiplyScalar(way), g = kit.group(root, v.x - w.z * side, G, v.z + w.x * side)
      g.rotation.y = Math.atan2(-w.x, -w.z) // it looks at whoever is coming
      kit.rod(g, '#4a5058', [0, 0, 0], [0, 0.34, 0], 0.014); kit.box(g, '#1d2027', 0.11, white ? 0.13 : 0.2, 0.05, 0, 0.32, 0)
      const stop = kit.live(g), go = kit.live(g)
      if (white) { kit.tube(stop, kit.lit('#ffffff'), [[0.026, 0.418, 0.03], [0, 0.43, 0.03], [-0.026, 0.41, 0.03], [0, 0.385, 0.03], [0.026, 0.36, 0.03], [0, 0.34, 0.03], [-0.026, 0.352, 0.03]], 0.007); kit.box(go, kit.lit('#ffffff'), 0.016, 0.09, 0.012, 0, 0.34, 0.028) }
      else { kit.ball(stop, kit.lit('#ff3b2e'), 0.034, 0, 0.47, 0.024); kit.ball(go, kit.lit('#3ddc6b'), 0.034, 0, 0.375, 0.024); const line = kit.group(root, v.x - w.z * 0.1, G + 0.062, v.z + w.x * 0.1); line.rotation.y = Math.atan2(w.x, w.z); kit.box(line, '#f4f1ea', 0.18, 0.006, 0.03) }
      return { stop, go, white }
    }))
    moving.push((t) => { const tram = tramComes(t); for (const { stop, go, white } of lights) { go.visible = tram === white; stop.visible = !go.visible } })
    const order = [1, 0, 4, 3, 5, 2], curves = order.map((i) => (i === 4 ? bend([[15.6, 0.37], ...mains[i].slice(1)]) : i === 5 ? bend([[12.5, -10.1], ...mains[i].slice(1)]) : drawn[i])) // on the E6 and Trondheimsveien they start clear of ring 2
    ;[[0, 0], [0, 0.22], [0, 0.45], [0, 0.72], [1, 0.1], [1, 0.6], [2, 0.3], [2, 0.8], [3, 0.2], [3, 0.7], [4, 0.5], [5, 0.4]].forEach(([r, at], i) => {
      const g = kit.live(root), bus = i % 5 === 2, long = curves[r].getLength(), back = i % 2 === 1
      if (bus) vehicles.bus(kit, g, 'oslo', { len: 0.56, h: 0.2, w: 0.17, y: 0.03 })
      else { kit.box(g, ['#f4f4ef', '#2f3f57', '#b8323a', '#8fa3ad', '#e0a63c'][i % 5], 0.3, 0.08, 0.15, 0, 0.03, 0); kit.box(g, '#33405a', 0.17, 0.07, 0.13, -0.02, 0.1, 0); kit.box(g, kit.glow('#fff2b8', '#fff7dd'), 0.015, 0.03, 0.12, 0.15, 0.06, 0) }
      drive(curves[r], G + 0.06, [g], 0, 0.097, r === 1 ? patient(at * long, long, back) : (t) => { const k = (at + (t * 0.9) / long) % 1; return { k: back ? 1 - k : k, back } }, bridges[order[r]])
    })
    const wagon = (name: vehicles.Rail, nose: -1 | 0 | 1, len: number, w: number, h: number) => vehicles.railcar(kit, kit.live(root), name, { len, h, w, y: 0.03, nose })
    drive(main, G + 0.075, [0, 1, 2].map((i) => (i % 2 ? vehicles.railcar : vehicles.engine)(kit, kit.live(root), 'bergen', { len: 0.8, h: 0.24, w: 0.22, y: 0.03 })), 0.88, 0.13, shuttle(70, 0.16, 0.9))
    drive(tramline, G + 0.06, ([1, -1] as const).map((n) => wagon('oslotram', n, 0.62, 0.19, 0.24)), 0.66, 0, tramTrip)
    every((t) => moving.forEach((f) => f(t)))
    // Barcode: a row of slim towers that refuse to match.
    const [BX, BZ] = at(59.908, 10.7596), bars = kit.group(root, BX, G, BZ); bars.rotation.y = -0.27; bars.scale.setScalar(1.1)
    ;['#2f3a4c', '#f4f1ea', '#a7553f', '#cfd6da', '#3d4b5c', '#e9e2d3'].forEach((c, i) => kit.block(bars, c, 0.4, 1.5 + 0.8 * dice(i, 3), 0.62, -1.3 + i * 0.52, -0.15, { roof: '#4b5260', bays: 1, lit: 0.75 }))

    const GRAND = 1.3 // the palace is the star of the show
    // The palace, on its hill at the end of the street.
    const palace = kit.group(root, PX, G, PZ)
    palace.rotation.y = face(118); palace.scale.setScalar(1.5 * GRAND)
    // The park around it, and the big square in front.
    kit.area(root, '#93bb6e', [[-2.9, -2.6], [0.6, -3.2], [3, -2.3], [3.3, 1.2], [2.6, 3.2], [-2.6, 3.2], [-3.2, 0.8]].map(([a, b]): P2 => [PX + a * Math.cos(face(118)) + b * Math.sin(face(118)), PZ - a * Math.sin(face(118)) + b * Math.cos(face(118))]), { y: G - 0.03, h: 0.062 })
    for (const [a, b, h] of [[-2.5, -1.2, 0.8], [-2.4, 0.2, 0.7], [2.6, -1, 0.8], [2.9, 0.3, 0.7], [-1.2, -2.5, 0.85], [0.3, -2.7, 0.9], [1.7, -2.2, 0.8]]) bush(root, PX + a * Math.cos(face(118)) + b * Math.sin(face(118)), PZ - a * Math.sin(face(118)) + b * Math.cos(face(118)), h, G)
    kit.area(palace, '#86b767', [[-1.3, -1], [1.3, -1], [1.3, 1.05], [-1.3, 1.05]], { h: 0.14 }); kit.box(palace, '#e9dcbd', 2, 0.012, 0.72, 0, 0.14, 0.62)
    kit.box(palace, '#f3dfa8', 1.7, 0.6, 0.5, 0, 0.12, -0.3); kit.box(palace, '#fff8e6', 0.8, 0.66, 0.16, 0, 0.12, -0.06)
    for (let i = 0; i < 5; i++) kit.disk(palace, '#ffffff', 0.03, 0.24, -0.36 + i * 0.18, 0.14, 0.24, 0.026, 10)
    kit.box(palace, '#ffffff', 0.86, 0.035, 0.3, 0, 0.37, 0.15); kit.box(palace, '#b8263a', 0.8, 0.09, 0.012, 0, 0.4, 0.29); kit.box(palace, '#d9a53c', 0.86, 0.015, 0.025, 0, 0.485, 0.29)
    kit.box(palace, kit.window, 0.16, 0.24, 0.02, 0, 0.4, 0.02); for (const x of [-0.27, 0.27]) kit.box(palace, kit.window, 0.09, 0.16, 0.02, x, 0.46, 0.02)
    kit.cut(palace, '#fff8e6', [[-0.45, 0], [0.45, 0], [0, 0.2]], 0.3, 0, 0.78, -0.05); kit.box(palace, '#7c8a86', 1.74, 0.05, 0.54, 0, 0.72, -0.3)
    for (let i = 0; i < 8; i++) for (const y of [0.24, 0.48]) if (i < 2 || i > 5) kit.box(palace, kit.window, 0.1, 0.15, 0.04, -0.74 + i * 0.21, y, -0.05)
    kit.flag(palace, 0, 0.9, -0.2, { h: 0.55, field: '#c8102e', edge: '#c8102e', cross: '#c8102e' }); kit.ball(palace, '#e9b93c', 0.07, 0.24, 1.26, -0.2, 0.09, 0.02)
    for (const [x, z, h] of [[-1.1, -0.7, 0.6], [1.1, -0.75, 0.6], [-1.15, -0.2, 0.45], [1.15, -0.2, 0.45], [0.5, -0.85, 0.65], [-0.5, -0.85, 0.6]]) bush(palace, x, z, h, 0.14)
    const [FX, FZ] = at(59.9067, 10.7361), FORT = [FX, G, FZ] as const
    // Akershus fortress guards the harbour.
    const fort = kit.group(root, ...FORT), FY = 0.2; fort.scale.setScalar(1.15)
    kit.area(fort, '#93b873', [[-1, -0.6], [0.8, -0.6], [0.9, 0.7], [0.5, 1.5], [-0.8, 1.6]], { h: FY })
    kit.box(fort, '#b7afa1', 1.15, 0.5, 0.7, 0.05, FY, -0.1); kit.box(fort, '#8a4a3c', 1.2, 0.09, 0.75, 0.05, FY + 0.5, -0.1); kit.box(fort, '#5a463c', 0.2, 0.3, 0.02, 0.1, FY, 0.25)
    for (const x of [-0.25, 0.42]) kit.box(fort, kit.window, 0.09, 0.12, 0.02, x, FY + 0.24, 0.25)
    for (const [x, z, h] of [[-0.5, -0.35, 1.05], [0.55, 0.2, 0.85]]) { kit.disk(fort, '#c4bcae', 0.21, h, x, FY, z); kit.cone(fort, '#5f7f76', 0.27, 0.45, x, FY + h, z) }
    // Islands and boats.
    const isle0 = (lat: number, lon: number, k: number, shape: [number, number][]) => { const [x, z] = at(lat, lon); return kit.area(root, '#8fb56c', shape.map(([a, b]): P2 => [x + (b - lon) * 55.8 * k, z + (lat - a) * 110.6 * k]), { h: 0.2 }) }
    const grove = (lat: number, lon: number, r: number, n: number, skip: (x: number, z: number) => boolean = () => false) => { const [x, z] = at(lat, lon); kit.forest(root, x, z, r, n, { kind: fir, height: () => 0.2, size: 0.6, seed: Math.round(lon * 1e4) % 97, skip }) }
    // Hovedøya and what is left of its monastery, Bleikøya, Nakholmen, Gressholmen, Langøyene and Malmøya.
    isle0(59.895, 10.7325, 2.7, [[59.8988, 10.7307], [59.8977, 10.7248], [59.8955, 10.7235], [59.8931, 10.7262], [59.891, 10.7268], [59.8921, 10.7348], [59.8948, 10.742], [59.8971, 10.7412], [59.8975, 10.736], [59.8991, 10.735]])
    const [VX, VZ] = at(59.895, 10.7325), ruin = kit.group(root, VX + 0.35, 0.2, VZ + 0.15); ruin.rotation.y = 0.3
    for (const [x, z, w, d, h] of [[0, -0.3, 0.8, 0.08, 0.26], [-0.4, 0, 0.08, 0.6, 0.34], [0.4, -0.1, 0.08, 0.4, 0.18], [-0.15, 0.3, 0.5, 0.08, 0.14]]) kit.box(ruin, '#b3aca0', w, h, d, x, 0, z)
    grove(59.895, 10.7325, 1.15, 16, (x, z) => Math.hypot(x - VX - 0.35, z - VZ - 0.15) < 0.75)
    isle0(59.8895, 10.7408, 2.6, [[59.8878, 10.733], [59.8877, 10.7387], [59.8894, 10.7441], [59.8914, 10.7485], [59.8912, 10.7429], [59.8902, 10.7392], [59.8889, 10.7336]]); grove(59.8895, 10.7408, 0.4, 5)
    isle0(59.8894, 10.6943, 2.9, [[59.8913, 10.6915], [59.8884, 10.6909], [59.8892, 10.6926], [59.8872, 10.6948], [59.8867, 10.6977], [59.8925, 10.6974], [59.8913, 10.694]]); grove(59.8894, 10.6943, 0.5, 5)
    isle0(59.8825, 10.7187, 2.5, [[59.8864, 10.7253], [59.884, 10.7165], [59.8854, 10.7137], [59.8823, 10.7108], [59.8792, 10.7136], [59.8785, 10.7165], [59.8806, 10.7255], [59.884, 10.7248]]); grove(59.882, 10.716, 0.7, 9)
    // Langøyene is where the door to the islands stands, so it is a little larger than life.
    const long0: [number, number][] = [[59.8735, 10.723], [59.8749, 10.7245], [59.8745, 10.719], [59.873, 10.7143], [59.8713, 10.7122], [59.8692, 10.7175], [59.868, 10.7192], [59.8703, 10.7285], [59.8722, 10.7285]], langoyene = long0.map(([a, b]): P2 => [at(59.8714, 10.7205)[0] + (b - 10.7205) * 170, at(59.8714, 10.7205)[1] + (59.8714 - a) * 340])
    isle0(59.8714, 10.7205, 3.3, long0); grove(59.8714, 10.7205, 1.5, 22, (x, z) => Math.hypot(x + 3.5, z - 18.8) < 1.15 || !inside(langoyene, x, z))
    isle0(59.868, 10.756, 2.2, [[59.8648, 10.7491], [59.8612, 10.7512], [59.8643, 10.7612], [59.8657, 10.7641], [59.8687, 10.7626], [59.8734, 10.7583], [59.8748, 10.7544], [59.8703, 10.7515]]); grove(59.868, 10.756, 0.8, 11)
    for (const [a, b, c] of [[59.889, 10.6955, '#3f7f56'], [59.8825, 10.7215, '#c8553d'], [59.8682, 10.7582, '#fff3dc']] as const) { const [x, z] = at(a, b); kit.house(root, c, x, z, { w: 0.3, d: 0.34, h: 0.28, y: 0.2 }) }
    kit.area(root, PALE_LAND, tip, { h: G, rim: RIM - 0.02 })
    const [IX, IZ] = at(59.8901, 10.7115)
    isle0(59.8901, 10.7115, 3.1, [[59.8922, 10.7208], [59.8939, 10.716], [59.8922, 10.7099], [59.8905, 10.7065], [59.8895, 10.7035], [59.8872, 10.7045], [59.8868, 10.709], [59.8866, 10.7158], [59.8885, 10.7212]])
    for (const [x, z, h] of [[-0.75, -0.45, 0.6], [-0.2, -0.75, 0.7], [0.35, -0.7, 0.55], [0.85, -0.6, 0.5], [1.15, -0.35, 0.55]]) kit.spruce(root, IX + x, IZ + z, h, 0.18)
    const ferry = vehicles.fjordBoat(kit, kit.live(root, 0, 0, 6), 1.35), sail = kit.boat(root, -8.6, 9.2, { len: 0.8, color: '#ffffff', cabin: '' })
    // The ferry's round trip between the City Hall pier and Lindøya. The islands' act borrows it.
    const lane = new T.CatmullRomCurve3([[IX + 0.1, IZ + 1.65], [IX + 2, IZ + 0.9], [IX + 2.5, IZ - 1.6], [-5.2, 9], [-5.5, 6], [-6.6, 6], [-7.3, 9], [-9.2, 11.4], [IX - 2, IZ + 0.4]].map(([x, z]) => new T.Vector3(x, 0, z)), true), stop = 0
    let trip = 0.5, moored = false
    kit.rod(sail, '#7a5a42', [0, 0, 0], [0, 0.95, 0], 0.015); kit.cut(sail, '#fff6e6', [[0.02, 0.12], [0.36, 0.12], [0.02, 0.9]], 0.01)
    const gulls = [0, 1, 2, 3].map((i) => kit.gull(root, 0, 3, 0, 1.2 + i * 0.1))
    every((t, dt) => {
      if (!moored) trip = (trip + dt / 80) % 1
      const at = lane.getPoint(trip), way = lane.getTangent(trip)
      ferry.position.set(at.x, 0, at.z)
      ferry.rotation.y = -Math.atan2(way.z, way.x)
      sail.rotation.set(0.05 * Math.sin(t), 0.4, 0)
      gulls.forEach((g, i) => { const a = t * 0.35 + i * 1.7, r = 2 + i * 0.6; g.position.set(-5 + Math.cos(a) * r, 2.4 + i * 0.3 + 0.2 * Math.sin(t + i), 6 + Math.sin(a) * r); g.rotation.y = -a - Math.PI / 2; g.flap(t * 7 + i) })
    })
    // Lamps down both sides of Karl Johan, and somebody out for a walk.
    const kerbside = (k: number, side: number): P2 => { const [a, b] = kj[0], [c, d] = kj[2], n = Math.hypot(c - a, d - b); return [lerp(a, c, k) - ((d - b) / n) * side, lerp(b, d, k) + ((c - a) / n) * side] }
    for (let i = 0; i < 6; i++) kit.lamp(root, ...kerbside(i ? 0.08 + i * 0.17 : 0.17, i % 2 ? 0.45 : -0.45), G)
    for (const [x, z] of [[-1.6, 3.2], [4.2, 6], [-4.9, 2.15]]) kit.lamp(root, x, z, G)
    const strollers = kit.live(root) // they step aside for the parade
    ;['#d8573c', '#3b7ea1', '#e9b23b', '#6f9e5b', '#8a5a9e'].forEach((c, i) => { const [x, z] = kerbside([0.17, 0.27, 0.42, 0.62, 0.7][i], [0.1, -0.15, 0.15, -0.1, 0.2][i]); kit.person(strollers, x, G + 0.04, z, { coat: c, turn: i % 2 ? 1.1 : -2, size: 0.8 }).g.traverse((o) => { o.userData.live = false }) })

    // ---------- the tiger ----------
    const den = kit.group(root, TX0, G, TZ0 + 0.1)
    kit.disk(den, '#b9b2a6', 0.55, 0.1)
    const cat = kit.live(den, 0, 0.1, 0)
    const tiger = (coat: string, stripe: string) => {
      const g = kit.live(cat), legs = [[-0.18, -1], [-0.18, 1], [0.18, -1], [0.18, 1]].map(([x, s]) => { const l = kit.live(g, x, 0.24, s * 0.08); kit.rod(l, coat, [0, 0, 0], [0, -0.2, 0], 0.042); kit.ball(l, coat, 0.05, 0.02, -0.21, 0, 0.03); return l })
      kit.ball(g, coat, 0.29, 0, 0.32, 0, 0.13, 0.125)
      for (let i = 0; i < 5; i++) { const s = kit.ring(g, stripe, 0.113 - Math.abs(i - 2) * 0.008, 0.014, -0.18 + i * 0.085, 0.325, 0); s.rotation.y = Math.PI / 2; s.scale.y = 1.06 }
      const head = kit.live(g, 0.3, 0.42, 0)
      kit.ball(head, coat, 0.115); kit.ball(head, '#fff2dc', 0.05, 0.09, -0.035, 0, 0.04, 0.06); kit.ball(head, '#5a2c2c', 0.017, 0.14, -0.015, 0)
      for (const s of [-1, 1]) { kit.ball(head, coat, 0.04, -0.01, 0.1, s * 0.075); kit.ball(head, '#1f1a22', 0.014, 0.095, 0.03, s * 0.045); kit.box(head, stripe, 0.1, 0.015, 0.018, 0, 0.105, s * 0.025) }
      const tail = kit.live(g, -0.27, 0.36, 0); kit.tube(tail, coat, [[0, 0, 0], [-0.14, 0.06, 0], [-0.17, 0.22, 0], [-0.1, 0.3, 0]], 0.024); kit.ball(tail, stripe, 0.03, -0.1, 0.3, 0)
      return { g, legs, head, tail }
    }
    const statue = tiger('#8f7449', '#5f4a30'), alive = tiger('#f08a2c', '#2b2028')
    const roar = () => { sound.glide(170, 70, { dur: 0.8, type: 'sawtooth', vol: 0.12 }); sound.hiss({ from: 500, to: 200, dur: 0.8, vol: 0.12 }) }
    secret('tiger', cat, {
      seconds: 6.5,
      cues: [[0.3, roar], [0.35, () => sparks.burst(den.localToWorld(new T.Vector3(0, 0.5, 0)), { colors: ['#f08a2c', '#ffd98a'] })], [5.4, () => sound.tune('60 55', { bpm: 220, voice: 'wood' })]],
      play(t) {
        const awake = t > 0.3 && t < 6.2, go = hold(t, 1, 1.4, 5.2, 5.6), k = ramp(t, 1, 5.6), a = k * TAU
        statue.g.visible = !awake; alive.g.visible = awake
        cat.position.set(Math.sin(a) * 1.25, 0.1 - 0.07 * go + 0.3 * hop(t, 0.3, 0.8), 0.5 * (1 - Math.cos(a)) * 0.5)
        cat.rotation.y = -Math.atan2(0.25 * Math.sin(a), 1.25 * Math.cos(a)) * (k > 0 && k < 1 ? 1 : 0)
        alive.legs.forEach((l, i) => (l.rotation.z = go * 0.6 * Math.sin(t * 11 + (i % 3 ? Math.PI : 0))))
        alive.head.rotation.z = 0.5 * hold(t, 0.3, 0.45, 0.8, 1); alive.tail.rotation.x = 0.5 * Math.sin(t * 6)
      },
      focus: 0.2, look: [0, 1.7, 0], photo: 1.2,
    })

    // ---------- the opera ----------
    const opera = kit.live(root, 7.2, 0, 6.95), white = '#fbfbf8'
    opera.rotation.y = face(268); opera.scale.setScalar(1.1) // the marble slides into the water on the west side
    kit.box(opera, white, 2.5, 0.34, 1.5, 0, 0, -0.5)
    const ramp1 = kit.cut(opera, white, [[-1.7, -0.05], [0.95, 0.85], [0.95, -0.05]], 2.2, 0.05, 0, 0.15); ramp1.rotation.y = Math.PI / 2
    const ramp2 = kit.cut(opera, '#eef0ee', [[-1.15, 0], [0.8, 1.12], [0.8, 0]], 0.62, 0.92, 0, -0.35); ramp2.rotation.y = Math.PI / 2
    kit.box(opera, '#dfe5e6', 1, 0.62, 0.72, 0.05, 0.75, -0.55); kit.box(opera, kit.glow('#ffd07a', '#86a9b8'), 1.04, 0.42, 0.6, 0.05, 0.4, -0.02)
    kit.box(opera, white, 1.15, 0.05, 0.85, 0.05, 1.36, -0.55)
    ;['#d8573c', '#3b7ea1', '#e9b23b', '#7a5aa0', '#5b9a63'].forEach((c, i) => { const z = 1.5 - i * 0.33; kit.person(opera, -0.8 + 0.35 * dice(i, 2) + (i % 2) * 0.2, 0.52 - z * 0.34 + 0.02, z - 0.1, { coat: c, turn: i * 1.7, size: 0.62 }) })
    const diva = kit.person(opera, 0.05, 1.4, -0.35, { coat: '#b3203a', hair: '#e0b04a', size: 1.5 })
    kit.cone(diva.g, '#b3203a', 0.19, 0.3, 0, 0, 0)
    act('opera', opera, {
      seconds: 6.5,
      cues: [[0.2, () => sound.glide(200, 700, { dur: 0.3 })], [0.8, () => sound.tune('67:.5 72:.5 76 79 77:.5 76:.5 74 72 76 84:3', { bpm: 190, voice: 'organ', vol: 0.12 })], ...[0.9, 1.7, 2.5, 3.3, 4.1].map((s): [number, () => void] => [s, () => sparks.burst(diva.g.getWorldPosition(new T.Vector3()).add(new T.Vector3(0, 0.8, 0)), { n: 8, colors: ['#ffd76a', '#ff8fa8', '#ffffff'], up: 1.4, speed: 0.7, gravity: 0.6, life: 1.6 })])],
      play(t) {
        diva.g.visible = t > 0.2
        diva.g.scale.setScalar(Math.max(0.01, 1.5 * pop(part(t, 0.2, 0.6)) * (1 - ramp(t, 5.9, 6.3))))
        const arms = hold(t, 0.8, 1.2, 5.3, 5.8)
        diva.armL.rotation.z = -arms * (1.5 + 0.2 * Math.sin(t * 5)); diva.armR.rotation.z = arms * (1.5 + 0.2 * Math.sin(t * 5))
        diva.head.rotation.x = -0.35 * hold(t, 3, 3.5, 5, 5.5)
      },
      focus: 0.25, look: [0, 2.2, 0], photo: 3.6,
    })

    // ---------- Holmenkollen ----------
    const foot = up(...by(0, 2.4)), tower = kit.live(root, JX, foot, JZ), steel = '#d6dde2'
    tower.rotation.y = JUMP
    const slide = new T.CatmullRomCurve3([[0, 3.6, -1.2], [0, 2.5, -0.35], [0, 1.65, 0.5], [0, 1.42, 1.05]].map((v) => new T.Vector3(...(v as [number, number, number]))))
    for (let i = 0; i < 16; i++) { const a = slide.getPoint(i / 16), b = slide.getPoint((i + 1) / 16), d = b.clone().sub(a), m = kit.box(tower, i % 2 ? '#f5f8fa' : '#eaf0f4', 0.42, 0.06, d.length() + 0.03, a.x, a.y, a.z + d.z / 2); m.position.y = (a.y + b.y) / 2 - 0.05; m.rotation.x = Math.atan2(-d.y, d.z); for (const s of [-1, 1]) { const e = kit.box(tower, steel, 0.04, 0.2, d.length() + 0.03, s * 0.23, 0, 0); e.position.copy(m.position); e.rotation.x = m.rotation.x } }
    kit.box(tower, steel, 0.56, 0.4, 0.4, 0, 3.55, -1.35); kit.box(tower, kit.window, 0.58, 0.14, 0.42, 0, 3.68, -1.35)
    kit.rod(tower, steel, [0, -1, -0.2], [0, 3.5, -1.3], 0.1); kit.rod(tower, steel, [0, -1, -0.2], [0, 1.9, 0.1], 0.07)
    const slope = kit.cut(root, '#f7fafb', [[-1.9, -0.6], [-1.9, 1.25], [-0.7, 0.75], [0.6, 0.12], [2.1, 0.02], [2.1, -0.6]], 0.9, by(0, 2.9)[0], foot, by(0, 2.9)[1]); slope.rotation.y = JUMP - Math.PI / 2
    const jumper = (coat: string, hat: string, plank: string, trousers?: string) => { const g = kit.live(tower), p = kit.person(g, 0, 0.03, 0, { coat, hat, trousers, size: 1.3 }), skis = [-1, 1].map((s) => { const k = kit.live(p.g, s * 0.05, 0, -0.1); kit.box(k, plank, 0.045, 0.012, 0.6, 0, 0, 0.15); return k }); return { g, p, skis } }
    // 1892: a jacket, and a bump of snow. Today: a suit you can see all the way from the fjord.
    const pioneer = jumper('#2f5fa8', '#d8402f', '#a87b4f', '#4a3a30'), modern = jumper('#ffd21f', '#e0342f', '#e0342f', '#ffd21f')
    const lip = slide.getPoint(1), landing = new T.Vector3(0, 0.12, 4.3), BUMP = 2.45, FIRST = 2.95, snow = (z: number) => (z < 2.2 ? lerp(1.25, 0.75, (z - 1) / 1.2) : z < 3.5 ? lerp(0.75, 0.12, (z - 2.2) / 1.3) : 0.12 - 0.1 * part(z, 3.5, 5))
    const bump = kit.live(tower, 0, snow(BUMP), BUMP); { const w = kit.cut(bump, '#ffffff', [[-0.5, 0.18], [0, 0.12], [0, -0.1], [-0.5, 0.1]], 0.5); w.rotation.y = -Math.PI / 2; for (let i = 0; i < 5; i++) kit.rod(bump, i % 2 ? '#2f6b4a' : '#6b4a35', [-0.22 + i * 0.11, 0.1, 0.01], [-0.2 + i * 0.1, -0.1, 0.03], 0.018) }
    // Where they landed. From behind you see how far apart the flags are.
    const flags = ([[FIRST, '#2f5fa8'], [landing.z, '#e0342f']] as const).map(([z, c]) => [-1, 1].map((s) => { const g = kit.live(tower, s * 0.4, snow(z), z); kit.rod(g, '#f5f8fa', [0, 0, 0], [0, 0.55, 0], 0.018); kit.box(g, c, 0.24, 0.16, 0.02, s * 0.13, 0.38, 0); return g })), lens = kit.live(tower), pop0 = (g: T.Object3D, k: number) => { g.visible = k > 0.01; g.scale.setScalar(Math.max(0.01, k)) }
    const GO = 6.1, OFF = 7.4, DOWN = 9.9, puff = (z: number, n: number) => sparks.burst(tower.localToWorld(new T.Vector3(0, snow(z) + 0.05, z)), { n, colors: ['#ffffff', '#e6f0f5'], up: 1.6 })
    act('jumper', tower, {
      seconds: 12.5,
      cues: [[0.5, () => sound.hiss({ from: 500, to: 1100, dur: 0.8, vol: 0.09 })], [1.45, () => sound.glide(420, 620, { dur: 0.3, vol: 0.05 })], [1.95, () => { puff(FIRST, 16); sound.hiss({ from: 800, to: 300, dur: 0.3, vol: 0.14 }); sound.tune('67 72', { bpm: 260, voice: 'wood', vol: 0.12, delay: 0.3 }) }],
        [GO, () => sound.hiss({ from: 500, to: 2400, dur: 1.3, vol: 0.14 })], [OFF, () => sound.glide(320, 1100, { dur: 2.2, vol: 0.05 })], [DOWN, () => { puff(landing.z, 40); sound.hiss({ from: 900, to: 250, dur: 0.5, vol: 0.2 }); sound.tune('67:.5 67:.5 72:.5 76:2', { bpm: 260, voice: 'brass', vol: 0.08, delay: 0.5 }) }]],
      play(t) {
        { // 21.5 metres, and everybody clapped.
          const run = part(t, 0.5, 1.45) ** 1.6, fly = part(t, 1.45, 1.95), z = fly ? lerp(BUMP, FIRST, fly) : lerp(1.25, BUMP, run), stop = ramp(t, 1.95, 2.8), { g, p } = pioneer, joy = hold(t, 2.5, 2.7, 3.5, 3.8), at = z + 1.1 * stop
          pop0(g, t > 0 ? pop(part(t, 0.05, 0.35)) * (1 - part(t, 4, 4.4)) : 0); g.position.set(0, snow(at) + 0.16 * (1 - part(z, BUMP, FIRST)) * part(z, BUMP - 0.5, BUMP) + 0.22 * hop(fly, 0, 1), at)
          g.rotation.x = 0.4 * (1 - stop); p.armL.rotation.z = -2.6 * joy - (fly > 0 && fly < 1 ? 1.5 + 0.8 * Math.sin(t * 30) : 0); p.armR.rotation.z = -p.armL.rotation.z
          pop0(bump, t > 0 ? pop(part(t, 0, 0.3)) * (1 - part(t, 4.2, 4.6)) : 0)
        }
        const { g, p, skis } = modern, run = part(t, GO, OFF) ** 1.7, fly = part(t, OFF, DOWN), stop = ramp(t, DOWN, DOWN + 0.8), air = hold(fly, 0, 0.12, 0.86, 1), joy = hold(t, 10.5, 10.7, 11.7, 12)
        if (fly === 0) slide.getPoint(run, g.position)
        else { g.position.lerpVectors(lip, landing, fly); g.position.y += 2.3 * 4 * fly * (1 - fly); g.position.z += stop * 0.7 }
        g.rotation.x = fly === 0 ? 0.75 : fly < 1 ? lerp(-0.15, 0.55, fly) : 0
        p.g.rotation.x = 0.5 * air; skis.forEach((k, i) => (k.rotation.y = (i ? 1 : -1) * 0.3 * air)); p.armL.rotation.z = -2.6 * joy; p.armR.rotation.z = 2.6 * joy
        pop0(g, t > 0 && t < GO - 1.6 ? 1 - part(t, 0, 0.2) : t > 12.2 ? pop(part(t, 12.2, 12.5)) : t > 11.9 ? 1 - part(t, 11.9, 12.15) : pop(t > 0 ? part(t, GO - 1.6, GO - 1.2) : 1)); if (t > 12.2) { slide.getPoint(0, g.position); g.rotation.x = 0.75 }
        flags.forEach((pair, i) => pair.forEach((f) => pop0(f, t > 0 ? pop(part(t, i ? DOWN + 0.2 : 2.1, i ? DOWN + 0.6 : 2.5)) * (1 - part(t, 12, 12.3)) * (t > (i ? DOWN + 0.2 : 2.1) ? 1 : 0) : 0)))
        lens.position.set(0, lerp(1.1, 2.4, ramp(t, 3.4, 6)), 2.4 + 1.2 * ramp(t, OFF, DOWN))
      },
      // From below while the hill is small. Then from behind, for what the jumpers see: the town, and the fjord.
      walk: [[0, 10, 26, 0.36], [3.3, 10, 26, 0.36], [6.7, 146, 15, 0.5], [12.5, 150, 15, 0.5]],
      focus: 0.29, look: lens, photo: 8.6,
    })

    // ---------- the bells ----------
    const hall = kit.live(root, HX, G, HZ), brick = '#a4523c'
    hall.rotation.y = face(197); hall.scale.setScalar(0.88)
    kit.box(hall, '#cfc7b8', 2.4, 0.08, 0.98, 0, 0, 0.09); kit.box(hall, brick, 1.35, 0.85, 0.8, 0, 0.06, 0)
    const bells = [-0.6, 0.6].map((x) => {
      kit.box(hall, brick, 0.62, 1.95, 0.72, x, 0.06, -0.12); kit.box(hall, '#8f4433', 0.66, 0.08, 0.76, x, 1.95, -0.12)
      for (let f = 0; f < 6; f++) for (const k of [-0.16, 0, 0.16]) kit.box(hall, (f + k * 10) % 3 ? kit.window : kit.windowOff, 0.08, 0.13, 0.74, x + k, 0.32 + f * 0.25, -0.12)
      const b = kit.live(hall, x, 2.62, -0.12)
      kit.rod(hall, '#6e7f78', [x - 0.24, 2, -0.12], [x - 0.24, 2.66, -0.12], 0.02); kit.rod(hall, '#6e7f78', [x + 0.24, 2, -0.12], [x + 0.24, 2.66, -0.12], 0.02); kit.rod(hall, '#6e7f78', [x - 0.24, 2.66, -0.12], [x + 0.24, 2.66, -0.12], 0.02)
      kit.lathe(b, '#d9a53c', [[0, 0], [0.09, -0.04], [0.12, -0.25], [0.2, -0.42], [0.18, -0.42], [0, -0.3]]); kit.ball(b, '#8a6420', 0.045, 0, -0.43, 0)
      return b
    })
    kit.disk(hall, '#fff6df', 0.17, 0.03, 0.6, 1.62, 0.24).rotation.x = Math.PI / 2; kit.rod(hall, '#d9a53c', [0.6, 1.62, 0.28], [0.6, 1.74, 0.28], 0.012); kit.rod(hall, '#d9a53c', [0.6, 1.62, 0.28], [0.68, 1.58, 0.28], 0.012)
    act('bells', hall, {
      seconds: 7,
      // Morning Mood, by Grieg. The real bells play it at seven every morning.
      cues: [[0.3, () => sound.tune('79 76 74 72 74 76 79 76 74 72 74:.5 76:.5 74:.5 76:.5 79 76 79 81 76 81 79 76 74 72:3', { bpm: 215, vol: 0.13 })], ...[0.5, 1.5, 2.5, 3.5, 4.5, 5.5].map((s, i): [number, () => void] => [s, () => sparks.burst(bells[i % 2].getWorldPosition(new T.Vector3()), { n: 9, colors: ['#ffe08a', '#ffffff'], up: 1.3, speed: 0.8, gravity: 0.8 })])],
      play(t) { bells.forEach((b, i) => { b.rotation.z = 0.75 * hold(t, 0.2, 0.7, 6, 6.8) * Math.sin(t * 6 + i * 1.6); b.scale.setScalar(1 + 0.25 * hold(t, 0.2, 0.6, 6.2, 6.8)) }) },
      focus: 0.24, look: [0, 2.6, 0], photo: 3,
    })

    // ---------- The Scream ----------
    const munch = kit.live(root, 9.75, G, 8.7), grey = '#a5b0b5', slab = kit.group(munch)
    munch.rotation.y = 0.45; slab.rotation.y = face(280) - 0.45; slab.scale.set(1.35, 1, 0.9) // broad, thin, and bowing towards the harbour
    kit.box(slab, '#8d999f', 1.1, 0.35, 0.7)
    kit.box(slab, grey, 0.56, 1.7, 0.56, 0, 0.3, 0)
    const lean = kit.group(slab, 0, 1.95, 0); lean.rotation.x = 0.3; kit.box(lean, grey, 0.56, 0.75, 0.56)
    for (let i = 0; i < 8; i++) kit.box(slab, i % 3 ? kit.window : kit.windowOff, 0.5, 0.05, 0.58, 0, 0.45 + i * 0.19, 0)
    kit.box(lean, kit.window, 0.5, 0.3, 0.58, 0, 0.3, 0)
    // The painting itself, standing on the roof. Whoever is in it steps out.
    const art = kit.live(munch, 0, 2.62, -0.15), W = 1.36, TALL = 3.4, gold = '#d9a53c'
    for (const s of [-1, 1]) { kit.box(art, gold, 0.2, TALL + 0.4, 0.2, s * (W + 0.1), 0, 0); kit.box(art, gold, 2 * W + 0.4, 0.2, 0.2, 0, s > 0 ? TALL + 0.2 : 0, 0); kit.box(art, '#f3cf72', 0.05, TALL, 0.24, s * (W + 0.02), 0.2, 0) }
    kit.box(art, '#b39a72', 2 * W, TALL, 0.04, 0, 0.2, -0.07); kit.box(art, '#8a6a45', 0.12, TALL, 0.05, 0, 0.2, -0.09); kit.box(art, '#8a6a45', 2 * W, 0.12, 0.05, 0, TALL / 2, -0.09)
    const oil = strokes(kit.live(art, 0, 0.2, -0.03), ['#1c2f55', '#2b4f7f', '#22406b', '#3f7f8f', '#2b4a78', '#d9a53c', ...BLOOD.slice(0, 9)], true, 40)
    kit.cut(art, '#8a5332', [[-W, 0.2], [W, 0.2], [W, 0.3], [-W, 1.6]], 0.03, 0, 0, 0.02); for (let i = 0; i < 4; i++) kit.rod(art, '#5e3524', [-W, 0.45 + i * 0.27, 0.035], [W - 0.7 * (3 - i) * 0.6, 0.21, 0.035], 0.012)
    for (const [a, b] of [[1.62, 0.32], [1.76, 0.68], [1.9, 1.04]]) kit.rod(art, '#a5663a', [-W, a, 0.05], [W, b, 0.08], 0.035)
    for (const [i, x] of [-1.12, -0.82].entries()) { const p = kit.person(art, x, 1.25 - i * 0.12, 0.08, { coat: '#1d2136', trousers: '#1d2136', skin: '#3a2f3a', hair: '#1d2136', size: 1.35 }); p.g.scale.z = 0.4; kit.disk(p.head, '#1d2136', 0.075, 0.12, 0, 0.13, 0) }
    const soul = screaming(kit, munch, 0.06, 2.75, 0.32)
    act('scream', munch, {
      seconds: 8,
      cues: [[0.3, () => sound.glide(160, 420, { dur: 0.6, vol: 0.07 })], [1.5, () => sound.note(50, { voice: 'wood', vol: 0.15 })], [2, () => { sound.glide(700, 1500, { dur: 3.6, vol: 0.09, type: 'triangle' }); sound.glide(710, 1470, { dur: 3.6, vol: 0.07 }) }]],
      play(t) {
        const howl = hold(t, 1.9, 2.4, 5.6, 6.2), up = t > 0 ? pop(part(t, 0.3, 0.9)) * (1 - ramp(t, 7, 7.6)) : 0, out = t > 0 ? pop(part(t, 1.3, 1.8)) * (1 - ramp(t, 6.5, 7)) : 0
        art.visible = up > 0.01; art.scale.setScalar(Math.max(0.01, up)); soul.g.visible = out > 0.01; soul.g.scale.setScalar(Math.max(0.01, 2.15 * out))
        if (art.visible) oil.lay((u, v, to) => to.set((u - 0.5) * 2 * W, TALL * Math.min(1, Math.max(0, v + (0.045 + 0.02 * howl) * sway(u * 0.7, v, t * (1 + howl)) * Math.min(1, 6 * v, 6 * (1 - v)))), 0))
        soul.cry(howl); soul.g.rotation.z = 0.035 * howl * Math.sin(t * 40); soul.g.position.y = 2.75 + 0.02 * howl * Math.sin(t * 27)
      },
      walk: [[0, 0, 22, 0.8], [1.8, 0, 15, 0.64]],
      focus: 0.26, look: [0, 4.1, 0], photo: 3.6,
    })

    // ---------- the sauna ----------
    const raft = kit.live(root, 5.3, 0, 10.4)
    kit.box(raft, '#9b7a58', 1.35, 0.1, 0.95, 0, -0.02, 0); kit.house(raft, '#c08a55', -0.22, 0, { w: 0.68, d: 0.66, h: 0.42, y: 0.08, roof: '#4e5a52', pitch: 0.35, chimney: false })
    kit.rod(raft, '#50545e', [-0.4, 0.5, -0.1], [-0.4, 0.98, -0.1], 0.035)
    const bathers = ['#e0442f', '#3b7ea1', '#e9b23b'].map((c, i) => kit.person(raft, 0.05, 0.08, 0.36, { coat: '#f3c39c', trousers: c, hair: ['#6d4630', '#e0b04a', '#2b2024'][i], size: 0.8 }))
    let steam = 0
    const chimney = () => raft.localToWorld(new T.Vector3(-0.4, 1, -0.1))
    const land = [[1.15, 0.15], [1.05, 0.75], [0.35, 1.05]]
    secret('sauna', raft, {
      seconds: 6.5,
      cues: [[0.1, () => { sound.hiss({ from: 2600, to: 900, dur: 0.9, vol: 0.16 }); sparks.burst(chimney(), { n: 30, colors: ['#ffffff'], up: 1.6, speed: 0.6, gravity: -0.6, size: 0.1, life: 1.5 }) }], ...[0, 1, 2].flatMap((i): [number, () => void][] => [[0.7 + i * 0.6, () => sound.glide(500, 1100, { dur: 0.4 })], [1.4 + i * 0.6, () => { sound.hiss({ from: 1600, to: 300, dur: 0.5, vol: 0.2 }); sparks.burst(raft.localToWorld(new T.Vector3(land[i][0], 0.05, land[i][1])), { n: 26, colors: ['#ffffff', '#a9ddec'], up: 2.2, speed: 0.9 }) }]]), [4.2, () => sound.tune('88:.4 88:.4 86:.4 88:.4', { bpm: 420, voice: 'wood' })]],
      play(t) {
        bathers.forEach((b, i) => {
          const s = 0.7 + i * 0.6, k = part(t, s, s + 0.7), home = ramp(t, 4.9 + i * 0.2, 5.6 + i * 0.2), [x, z] = land[i]
          b.g.visible = t > s - 0.2 && home < 1
          b.g.position.set(lerp(lerp(0.05, x, k), 0.05, home), k < 1 ? 0.08 + 0.75 * 4 * k * (1 - k) - 0.25 * k : lerp(-0.2 + 0.04 * Math.sin(t * 5 + i), 0.08, home), lerp(lerp(0.36, z, k), 0.36, home))
          b.g.rotation.x = k > 0 && k < 1 ? k * TAU : 0
          b.armL.rotation.z = k === 1 ? -2 - 0.5 * Math.sin(t * 9 + i) : -2.6 * hop(k, 0, 1); b.armR.rotation.z = -b.armL.rotation.z
        })
      },
      idle(t, dt) { raft.position.y = 0.02 * Math.sin(t * 1.4); if ((steam += dt) > 0.7) { steam = 0; sparks.burst(chimney(), { n: 1, colors: ['#ffffff'], up: 0.7, speed: 0.1, gravity: -0.3, size: 0.08, life: 1.6 }) } },
      focus: 0.2, look: [0.3, 1.7, 0.3], photo: 2.2,
    })

    // ---------- a tree for London ----------
    const stand = new T.Vector3(0.4, up(0.4, -22.5) - 0.03, -22.5), gift = kit.live(root, stand.x, stand.y, stand.z)
    kit.spruce(gift, 0, 0, 1.15)
    for (let i = 0; i < 16; i++) { const y = 0.3 + (i / 16) * 0.75, r = 0.33 * (1 - i / 17) + 0.03, a = i * 2.4; kit.ball(gift, kit.glow('#ffe6a0', '#e8d9a8', 1.6), 0.028, Math.cos(a) * r, y, Math.sin(a) * r) }
    kit.halo(gift, '#ffd98a', 1.3, 0, 0.7, 0, { strength: 0.35 })
    const bow = kit.live(gift, 0, 0.32, 0.36); for (const s of [-1, 1]) kit.ball(bow, '#c8102e', 0.07, s * 0.07, 0, 0, 0.045, 0.03); kit.ball(bow, '#ffffff', 0.03); kit.ball(bow, '#1d3a72', 0.02, 0, 0, 0.02)
    const star = kit.live(gift, 0, 1.25, 0); kit.ball(star, kit.lit('#ffe27a'), 0.07); kit.halo(star, '#ffe27a', 0.8, 0, 0, 0, { always: true })
    const dock = new T.Vector3(-4.7, 0.35, 8.4), eye = kit.live(root), barge = kit.boat(root, dock.x, dock.z, { len: 1.5, color: '#b3203a', cabin: '' })
    kit.flag(barge, -0.6, 0.15, 0, { h: 0.6, field: '#1d3a72', edge: '#ffffff', cross: '#c8102e' })
    secret('spruce', gift, {
      seconds: 10,
      cues: [[0.4, () => sound.tune('60:1 65:.75 65:.25 65 67 69:.75 69:.25 69:2', { bpm: 150, voice: 'glass' })], [5.4, () => { sound.hiss({ from: 900, to: 200, dur: 0.5, vol: 0.16 }); sparks.burst(dock, { n: 40, colors: ['#ffe27a', '#ffffff', '#c8102e'] }) }], [6, () => sound.note(46, { dur: 1.4, voice: 'brass', vol: 0.15 })]],
      play(t) {
        const k = ramp(t, 1.4, 5.4), sail = ramp(t, 6, 8.8), gone = part(t, 9, 9.6), back = t > 9.3
        // The camera is always a moment late, so it looks a little ahead of the tree.
        const soon = back ? 1 : ramp(t + 0.2, 1.4, 5.4)
        eye.position.lerpVectors(stand, dock, soon); eye.position.y += 2.4 + 4.6 * 4 * soon * (1 - soon); eye.position.x -= ramp(t + 0.2, 6, 8.8) * 1.6; eye.position.z += ramp(t + 0.2, 6, 8.8) * 2.2; eye.updateMatrixWorld()
        gift.position.lerpVectors(stand, dock, back ? 0 : k)
        if (!back) gift.position.y += 4.6 * 4 * k * (1 - k)
        if (!back) { gift.position.x -= sail * 1.6; gift.position.z += sail * 2.2 }
        gift.rotation.y = k * TAU * 2
        gift.scale.setScalar(back ? Math.max(0.01, part(t, 9.3, 10)) : (1 + 0.45 * ramp(t, 1.2, 2.4)) * (1 - gone * 0.99))
        barge.visible = t > 2 && t < 9.4
        barge.position.set(dock.x - sail * 1.6, 0.05 * boing(t, 5.4, 10, 3), dock.z + sail * 2.2)
        barge.rotation.y = -1.2 - Math.min(1, sail * 3) // off down the fjord, south-west and then south
        star.visible = t > 0.4
        star.scale.setScalar(Math.max(0.01, pop(part(t, 0.4, 0.8)) * (1 - gone)))
      },
      focus: 0.27, look: eye, photo: 6.2,
    })

    // ---------- small people for the acts: one still body each, so a crowd stays cheap ----------
    type Dress = { trousers?: string; hair?: string; hat?: string; skin?: string; skirt?: string }
    const doll = (p: T.Object3D, coat: string, { trousers = '#3a4660', hair = '#6d4630', hat, skin = '#f0c09a', skirt }: Dress = {}) => {
      const g = kit.live(p)
      if (skirt) kit.lathe(g, skirt, [[0, 0], [0.13, 0], [0.09, 0.17], [0, 0.2]], 0, 0.02, 0, 10)
      else for (const s of [-1, 1]) kit.box(g, trousers, 0.065, 0.18, 0.08, s * 0.045, 0, 0)
      kit.lathe(g, coat, [[0, 0], [0.105, 0], [0.1, 0.09], [0.075, 0.19], [0, 0.22]], 0, 0.14, 0, 10)
      kit.ball(g, skin, 0.09, 0, 0.43, 0); kit.ball(g, hair, 0.093, 0, 0.455, -0.022, 0.078)
      for (const s of [-1, 1]) kit.ball(g, '#241d2b', 0.012, s * 0.034, 0.435, 0.084)
      if (hat) { kit.disk(g, hat, 0.095, 0.1, 0, 0.47, -0.005); kit.disk(g, hat, 0.12, 0.018, 0, 0.47, 0.01) }
      return g
    }
    const limb = (g: T.Object3D, coat: string, s: number, long = 0.17) => { const a = kit.live(g, s * 0.085, 0.325, 0); kit.rod(a, coat, [0, 0, 0], [s * 0.02, -long, 0], 0.03); kit.ball(a, '#f0c09a', 0.032, s * 0.02, -long - 0.015, 0); return a }
    const toy = (g: T.Object3D, x: number, y: number, z: number, size = 0.45) => { const f = kit.group(g, x, y, z); f.scale.setScalar(size); kit.flag(f, 0, 0, 0, { h: 0.95 }); return f }
    /** Seen from `g`, where is this? */
    const spot = (g: T.Object3D, x = 0, y = 0, z = 0) => g.localToWorld(new T.Vector3(x, y, z))
    const size = (g: T.Object3D, k: number) => { g.visible = k > 0.01; g.scale.setScalar(Math.max(0.01, k)) }

    // ---------- the Grorud valley: from farm to flats ----------
    const valley = kit.live(root, 18.3, up(18.3, -10.4), -10.4); valley.rotation.y = 0.35
    const field = kit.live(valley); kit.area(field, '#d9bd62', [[-1.7, -1.2], [1.6, -1.3], [1.8, 1.2], [-1.6, 1.3]], { h: 0.05 }); for (let i = 0; i < 6; i++) kit.box(field, '#c4a548', 3, 0.015, 0.09, 0, 0.05, -0.95 + i * 0.38)
    const barn = kit.live(valley, 0.95, 0.04, -0.55); kit.house(barn, '#b03a2e', 0, 0, { w: 0.7, d: 0.95, h: 0.42, chimney: false, roof: '#5a4a4a' })
    const towers = ([[-0.95, -0.6, 5, '#f1ede2', '#c8553d'], [0.75, -0.75, 8, '#dfe3e0', '#4f87a0'], [0.1, 0.62, 4, '#ecd9b6', '#e0a63c']] as const).map(([x, z, floors, wall, rail]) => {
      const g = kit.live(valley, x, 0, z), h = floors * 0.2 + 0.08
      kit.box(g, wall, 1.35, h, 0.42); kit.box(g, '#8b9096', 1.29, 0.05, 0.36, 0, h, 0)
      for (let f = 0; f < floors; f++) { for (let i = 0; i < 4; i++) kit.box(g, dice(i + f, floors) < 0.7 ? kit.window : kit.windowOff, 0.2, 0.11, 0.45, -0.48 + i * 0.32, 0.1 + f * 0.2, 0); kit.box(g, rail, 1.25, 0.06, 0.07, 0, 0.05 + f * 0.2, 0.24) }
      return { g, h }
    })
    const cow = kit.live(valley); kit.box(cow, '#f6f1e6', 0.42, 0.19, 0.2, 0, 0.16, 0); kit.box(cow, '#a4523c', 0.16, 0.12, 0.21, -0.05, 0.24, 0); for (const u of [-0.15, 0.15]) for (const v of [-0.06, 0.06]) kit.box(cow, '#f6f1e6', 0.05, 0.17, 0.05, u, 0, v)
    const muzzle = kit.live(cow, 0.22, 0.34, 0); kit.box(muzzle, '#a4523c', 0.16, 0.14, 0.14, 0.05, -0.07, 0); kit.box(muzzle, '#f2b8a8', 0.05, 0.08, 0.13, 0.14, -0.07, 0); for (const v of [-0.08, 0.08]) kit.box(muzzle, '#7a3f35', 0.04, 0.03, 0.07, 0, 0.04, v)
    const farmer = doll(valley, '#4f6f9a', { hat: '#d9b25a', trousers: '#33405a' }), fork = limb(farmer, '#4f6f9a', 1); kit.rod(fork, '#8a6a4a', [0.02, -0.5, 0], [0.02, 0.18, 0], 0.014)
    const neighbours = [[0, 1], [0, 3], [1, 2], [1, 4], [1, 6], [2, 1], [2, 2]].map(([b, f], i) => { const c = ['#c43b5c', '#2f7f5f', '#e9b23b', '#3b7ea1', '#7a4d8c', '#d8573c', '#f2efe6'][i], g = doll(towers[b].g, c, { skin: ['#8d5a3b', '#f0c09a', '#c98f63', '#5f3d2a', '#f3cfae', '#b57a50', '#f0c09a'][i], hair: ['#2b2024', '#e0b04a', '#2b2024', '#2b2024', '#b5642f', '#2b2024', '#6d4630'][i] }), arm = limb(g, c, i % 2 ? 1 : -1); return { g, arm, x: [-0.4, 0.3, 0.45, -0.1, -0.45, 0.35, -0.3][i], y: 0.02 + f * 0.2, s: i % 2 ? 1 : -1 } })
    const years = kit.live(valley, 0, 2.75, 0), dates = ['1950', '1975'].map((w) => { const g = kit.live(years); kit.sign(g, w, 0.42, 0, 0, 0.03); return g }); kit.box(years, '#6b4a35', 1.2, 0.48, 0.04, 0, -0.24, 0)
    const RISE = [3.2, 4, 4.8]
    act('grorud', valley, {
      seconds: 10,
      cues: [[0.2, () => sound.tune('55:1 60 62 64:2', { bpm: 170, voice: 'wood' })], [1.6, () => sound.glide(190, 130, { dur: 0.9, type: 'sawtooth', vol: 0.07 })], ...RISE.map((s, i): [number, () => void] => [s, () => { sound.glide(140, 420 + i * 90, { dur: 0.7, type: 'triangle', vol: 0.12 }); sound.hiss({ from: 300, to: 120, dur: 0.6, vol: 0.14 }); sparks.burst(towers[i].g.getWorldPosition(new T.Vector3()), { n: 22, colors: ['#d9bd62', '#8a6a4a'], up: 1.6, speed: 1.2 }) }]), [6, () => sound.tune('60:.5 64:.5 67:.5 72', { bpm: 230, voice: 'glass' })], [6.8, () => sound.glide(200, 135, { dur: 0.9, type: 'sawtooth', vol: 0.07 })]],
      play(t) {
        const farm = hold(t, 0.1, 0.6, 9.3, 9.9), on = t > 0.02
        size(field, on ? farm * (1 - 0.999 * ramp(t, 4.6, 5.6)) : 0); size(barn, on ? farm * (1 - ramp(t, 3.6, 4.1)) : 0)
        towers.forEach(({ g }, i) => { const k = t < 0.6 ? 1 - ramp(t, 0, 0.5) : pop(part(t, RISE[i], RISE[i] + 0.8)); g.visible = k > 0.01; g.scale.y = Math.max(0.01, k) })
        // The cow has always stood exactly here, and sees no reason to move.
        size(cow, on ? 1.15 * hold(t, 0.4, 0.8, 9.2, 9.7) : 0); cow.position.set(lerp(-0.5, 0.75, ramp(t, 2.6, 3.8)), 0.05 + (towers[1].h + 0.02) * (t > RISE[1] ? towers[1].g.scale.y : 0) + 0.25 * hop(t, 4.5, 5), lerp(0.4, -0.75, ramp(t, 2.6, 3.8)))
        cow.rotation.y = lerp(-0.5, 0.75, ramp(t, 2.6, 2.9)) - 0.95 * ramp(t, 5, 5.5); muzzle.rotation.z = -0.35 * (0.5 + 0.5 * Math.sin(t * 5)) * hold(t, 0.8, 1, 9, 9.2)
        size(farmer, on ? 1.1 * hold(t, 0.4, 0.8, 9.2, 9.7) : 0); farmer.position.set(lerp(0.4, 1.35, ramp(t, 3, 3.6)), 0.05 + 0.2 * hop(t, 3.2, 3.6), lerp(0.7, 0.85, ramp(t, 3, 3.6))); farmer.rotation.y = lerp(-0.6, -2.4, ramp(t, 3.7, 4.2)) + 1.9 * ramp(t, 6.2, 6.8); fork.rotation.x = -0.5 * hold(t, 0.8, 1, 2.8, 3) * (1 + Math.sin(t * 6))
        neighbours.forEach(({ g, arm, x, y, s }, i) => { const k = hold(t, 5.6 + i * 0.12, 5.9 + i * 0.12, 9, 9.4); size(g, 0.62 * k); g.position.set(x, y, 0.33); arm.rotation.z = s * k * (2.4 + 0.45 * Math.sin(t * 9 + i)) })
        size(years, hold(t, 0.6, 1, 9, 9.4)); dates[0].visible = t < 5; dates[1].visible = !dates[0].visible; years.rotation.y = 0.12 + TAU * ramp(t, 4.7, 5.3)
      },
      focus: 0.16, look: [0, 2.2, 0.2], photo: 7.2,
    })

    // ---------- the lake that comes out of the tap ----------
    const shoreside = kit.live(root, lake[0], G, lake[1])
    const duck = (c: string) => { const g = kit.live(shoreside); kit.ball(g, c, 0.15, 0, 0.07, 0, 0.085, 0.1); kit.ball(g, c === '#8a6a4c' ? c : '#2f7f5a', 0.075, 0.13, 0.21, 0); kit.cone(g, '#f0a63a', 0.03, 0.08, 0.19, 0.2, 0, 6).rotation.z = -Math.PI / 2; kit.cone(g, c, 0.05, 0.1, -0.13, 0.08, 0, 6).rotation.z = 0.9; return g }
    const ducks = [duck('#b9b3a8'), duck('#8a6a4c'), duck('#8a6a4c')]
    const bather = doll(shoreside, '#f0c09a', { trousers: '#d8343c', hair: '#6d4630' }), pleading = [-1, 1].map((s) => limb(bather, '#f0c09a', s)), belt = kit.ring(bather, '#ffcf3f', 0.15, 0.05, 0, 0.2, 0); belt.rotation.x = Math.PI / 2
    const tap = kit.live(shoreside), steelish = '#c3ccd3'; kit.tube(tap, steelish, [[0.75, -0.1, 0], [0.75, 0.35, 0], [0.55, 0.62, 0], [0.2, 0.62, 0], [0, 0.42, 0], [0, 0.2, 0]], 0.09); kit.disk(tap, steelish, 0.13, 0.08, 0, 0.13, 0); kit.rod(tap, steelish, [0.38, 0.6, 0], [0.38, 0.88, 0], 0.045); kit.box(tap, '#3b7ea1', 0.42, 0.07, 0.09, 0.38, 0.86, 0)
    const jet = kit.live(shoreside); kit.disk(jet, '#9fdcf0', 0.055, 1)
    const beaker = kit.live(shoreside, -1.95, 0.02, 1.9), glassy = kit.glass('#dff3f8', 0.35), fill1 = kit.live(beaker, 0, 0.05, 0); kit.disk(beaker, glassy, 0.3, 0.8, 0, 0, 0, 0.38, 20); kit.disk(beaker, '#e6f5f8', 0.3, 0.04); kit.disk(fill1, '#6fc3e0', 0.28, 0.6, 0, 0, 0, 0.33, 20)
    act('maridal', shoreside, {
      seconds: 9.5,
      cues: [[0.3, () => sound.tune('67:.5 69:.5 71:.5 72', { bpm: 300, voice: 'wood' })], [1.9, () => { for (const k of [0, 0.22, 0.44]) sound.glide(420, 300, { dur: 0.14, type: 'sawtooth', vol: 0.08, delay: k }) }], [2.8, () => sound.tune('64:.75 63:.75 62:2', { bpm: 230, voice: 'brass', vol: 0.07 })], [4.4, () => sound.glide(700, 1000, { dur: 0.25 })], [4.7, () => sound.hiss({ from: 900, to: 2200, dur: 1.8, vol: 0.14 })], [6.6, () => sound.tune('72:.5 76:.5 79:.5 84', { bpm: 260, voice: 'glass' })], [7.5, () => { sound.glide(400, 300, { dur: 0.14, type: 'sawtooth', vol: 0.08 }); sparks.burst(spot(beaker, 0, 0.75, 0), { n: 26, colors: ['#ffffff', '#9fdcf0'], up: 1.9, speed: 0.8 }) }]],
      play(t) {
        const run = ramp(t, 0.3, 1.7), sad = hold(t, 2.8, 3.1, 4.4, 4.7), back = ramp(t, 3.7, 4.4), out = ramp(t, 8.6, 9.1)
        size(bather, t > 0.05 ? 1.15 * part(t, 0.05, 0.3) * (1 - out) : 0)
        bather.position.set(lerp(lerp(-2.6, -1.45, run), -1.4, back), 0.02 + 0.09 * Math.abs(Math.sin(t * 11)) * hold(t, 0.3, 0.4, 1.6, 1.7) + 0.22 * hop(t, 6.7, 7.1), lerp(lerp(2.2, 0.85, run), 1.75, back))
        bather.rotation.y = lerp(lerp(2.4, 2.1, run), -0.6, back); bather.rotation.x = 0.22 * sad
        pleading.forEach((a, i) => (a.rotation.z = (i ? 1 : -1) * (2.5 * hold(t, 0.3, 0.6, 1.7, 1.9) + 0.9 * sad + 2.5 * hold(t, 6.6, 6.9, 8.2, 8.5))))
        // The ducks line up at the edge. This far and no further.
        ducks.forEach((d, i) => {
          const guard = hold(t, 0.7, 1.6, 3.6, 4.8), a = i * 2.1 + 0.4, dive = i === 0 ? hold(t, 7, 7.5, 8.7, 9.2) : 0
          d.position.set(lerp(lerp(0.3 + 0.85 * Math.cos(a), -0.98 + i * 0.24, guard), -1.95, dive), 0.03 + 0.02 * Math.sin(t * 3 + i) + 0.62 * dive + 0.9 * hop(t, 7, 7.5) * (i ? 0 : 1) + 0.9 * hop(t, 8.7, 9.2) * (i ? 0 : 1) + 0.12 * Math.abs(Math.sin(t * 14)) * hold(t, 1.9, 2, 2.5, 2.6), lerp(lerp(-0.1 + 0.75 * Math.sin(a), 0.42 + i * 0.26, guard), 1.9, dive))
          d.rotation.y = lerp(i * 1.9, Math.PI + 0.5, guard) - (i ? 0 : 1.6 * dive)
        })
        const on = hold(t, 3.9, 4.4, 6.8, 7), pour = hold(t, 4.7, 4.8, 6.4, 6.5)
        size(tap, on * 1.2); tap.position.set(-1.95, 1.35 + 0.5 * (1 - on), 1.9)
        jet.visible = pour > 0.02; jet.position.set(-1.95, 0.1, 1.9); jet.scale.set(pour, 1.42, pour)
        size(beaker, hold(t, 3.9, 4.3, 8.9, 9.3)); fill1.scale.y = Math.max(0.01, part(t, 4.8, 6.4))
      },
      idle(t) { ducks.forEach((d, i) => { const a = t * 0.12 + i * 2.1 + 0.4; d.position.set(0.3 + 0.85 * Math.cos(a), 0.03 + 0.015 * Math.sin(t * 2 + i), -0.1 + 0.75 * Math.sin(a)); d.rotation.y = -a - Math.PI / 2 }) },
      focus: 0.13, look: [-1.5, 1.7, 1.2], photo: 7.9,
    })

    // ---------- 17 May at the palace ----------
    const square = kit.live(root, PX, G, PZ); square.rotation.y = face(118); square.scale.setScalar(GRAND)
    const route = new T.CatmullRomCurve3([[0, 7], [0, 4.6], [0.35, 3.1], [1.25, 2.1], [1.45, 1.3], [0.6, 0.95], [-0.6, 0.98], [-1.7, 1.4], [-2.5, 2.2]].map(([x, z]) => new T.Vector3(x, 0, z))), long = route.getLength()
    const rise = (x: number, z: number) => 0.04 + 0.19 * part(z, 1.95, 1.6) * part(Math.abs(x), 2.25, 1.95)
    const parade: { g: T.Group; back: number; side: number; beat: number }[] = [], join = (g: T.Group, back: number, side = 0) => { parade.push({ g, back, side, beat: parade.length }); return g }
    const navy = '#23356b'
    const major = join(doll(square, '#c8202f', { hat: navy, trousers: '#ffffff' }), 0), baton = kit.live(major, 0.13, 0.36, 0.08); kit.rod(major, '#c8202f', [0.08, 0.32, 0], [0.13, 0.36, 0.08], 0.028); kit.rod(baton, '#e2b04a', [0, -0.12, 0], [0, 0.4, 0], 0.016); kit.ball(baton, '#e2b04a', 0.05, 0, 0.42, 0)
    for (const row of [0, 1]) for (const c of [-1, 0, 1]) {
      const g = join(doll(square, navy, { hat: '#c8202f', trousers: '#ffffff', hair: ['#e0b04a', '#6d4630', '#2b2024'][c + 1] }), 0.5 + row * 0.44, c * 0.29)
      if (row && c === 0) { const d = kit.disk(g, '#fff8ec', 0.15, 0.14, 0, 0.27, 0.1); d.rotation.x = Math.PI / 2; const e = kit.disk(g, '#c8202f', 0.16, 0.025, 0, 0.27, 0.24); e.rotation.x = Math.PI / 2 }
      else if (row) { kit.lathe(g, '#e2b04a', [[0, 0], [0.035, 0.02], [0.05, 0.2], [0.14, 0.3], [0.12, 0.3], [0, 0.2]], c * 0.05, 0.3, 0.1) }
      else { kit.rod(g, '#e2b04a', [0, 0.4, 0.09], [0, 0.42, 0.3], 0.018); const b = kit.cone(g, '#e2b04a', 0.065, 0.1, 0, 0.42, 0.37); b.rotation.x = -Math.PI / 2 }
    }
    const coats = ['#c8202f', '#23356b', '#f2efe6', '#2f7f5f', '#d98a2b', '#7a4d8c', '#c8202f', '#3b7ea1', '#e9b23b', '#23356b', '#d8573c', '#4f8f5b']
    for (let i = 0; i < 12; i++) {
      const c = (i % 3) - 1, girl = i % 2 === 0, g = join(doll(square, coats[i], { skirt: girl ? ['#8c2230', '#23356b', '#1f2a3a'][i % 3] : undefined, hair: ['#e0b04a', '#6d4630', '#2b2024', '#b5642f'][i % 4], skin: ['#f0c09a', '#8d5a3b', '#f3cfae', '#c98f63'][(i * 3) % 4] }), 1.5 + Math.floor(i / 3) * 0.42, c * 0.31)
      kit.rod(g, coats[i], [0.08, 0.32, 0], [0.16, 0.4, 0.06], 0.028); toy(g, 0.16, 0.36, 0.06, 0.52)
    }
    // Always one who stopped for an ice cream.
    const late = join(doll(square, '#e9b23b', { hair: '#e0b04a' }), 4.6); toy(late, -0.14, 0.34, 0.05, 0.6); kit.cone(late, '#d9a05a', 0.04, 0.11, 0.13, 0.42, 0.1).rotation.x = Math.PI; kit.ball(late, '#ff9fb4', 0.055, 0.13, 0.45, 0.1)
    const royals = [['#1f2430', '#141821'], ['#7fb0d8', ''], ['#1f2430', ''], ['#c43b5c', ''], ['#5b9a78', '']].map(([c, hat], i) => {
      const g = doll(square, c, { hair: ['#d8d8d8', '#c9b28a', '#6d4630', '#e0b04a', '#b5814a'][i], skirt: i % 2 || i === 4 ? c : undefined }), x = [-0.12, 0.12, -0.36, 0.36, 0.56][i], arm = limb(g, c, i % 2 ? 1 : -1, 0.18)
      const top = kit.live(g, 0, 0.5, 0)
      if (hat) { kit.disk(top, hat, 0.075, 0.13); kit.disk(top, hat, 0.12, 0.02) } else kit.ball(top, ['', '#7fb0d8', '#6d4630', '#c43b5c', '#e9d9a6'][i], 0.05, 0, 0.02, 0, 0.03)
      return { g, x, arm, top, s: i % 2 ? 1 : -1 }
    })
    // Everybody else lines the street.
    const crowd = [0, 1, 2, 3].map((k) => {
      const g = kit.live(square)
      for (let i = 0; i < 6; i++) {
        const c = ['#c8202f', '#23356b', '#f2efe6', '#2f7f5f', '#d98a2b', '#7a4d8c'][(i + k) % 6], s = k < 3 ? 1 : -1, z = (k < 3 ? 2.75 + k * 2.15 : 5.1) + i * (k < 3 ? 0.36 : 0.17), d = doll(g, c, { hair: ['#e0b04a', '#6d4630', '#2b2024', '#b5642f'][(i * 3 + k) % 4] })
        d.userData.live = false; d.position.set(s * 0.51 + (s > 0 ? 0.75 * part(z, 3.9, 2.7) : 0) + 0.03 * dice(i, k), 0.04, z); d.rotation.y = -s * Math.PI / 2; toy(d, s * 0.12, 0.3, 0.05, 0.5)
      }
      return g
    })
    const drum = (at: number): [number, () => void] => [at, () => sound.hiss({ from: 260, to: 90, dur: 0.16, vol: 0.2 })]
    const HALT = 8.1 // here the drum major stops, just past the balcony
    act('palace', square, {
      seconds: 14,
      cues: [
        [0.2, () => sound.tune('67:1.5 67:.5 72 72 74:.5 72:.5 74:.5 76:.5 72:2 76:1.5 76:.5 77 77 79:.5 77:.5 76:.5 74:.5 72:2', { bpm: 210, voice: 'brass', vol: 0.09 })],
        ...Array.from({ length: 13 }, (_, i) => drum(0.3 + i * 0.5)),
        ...[7, 7.6, 8.2].map((s, i): [number, () => void] => [s, () => { sound.glide(300 + i * 60, 620 + i * 90, { dur: 0.4, type: 'triangle', vol: 0.12 }); sound.hiss({ from: 900, to: 1700, dur: 0.45, vol: 0.12 }); if (i === 2) for (const x of [-1.6, 1.6]) sparks.burst(spot(square, x, 0.4, 1.3), { n: 36, colors: ['#ba1f33', '#ffffff', '#1d3a72'], up: 3, speed: 1.6, gravity: 2.4, life: 2 }) }]),
        [9, () => sound.tune('72 72:.5 74:.5 76 72 79 76 72:2', { bpm: 210, voice: 'brass', vol: 0.09 })], ...Array.from({ length: 8 }, (_, i) => drum(9.1 + i * 0.5)),
      ],
      play(t) {
        const on = t > 0, gone = HALT * part(t, 0.1, 6.5) + (long + 5.3 - HALT) * part(t, 8.9, 13.6), halt = hold(t, 6.5, 6.8, 8.6, 9), cheer = [7, 7.6, 8.2].reduce((a, s) => a + hop(t, s, s + 0.45), 0)
        strollers.visible = !on
        for (const { g, back, side, beat } of parade) {
          const run = g === late ? 1.5 * ramp(t, 4, 6.7) : 0, d = gone - back + run, k = Math.min(1, Math.max(0, d / long))
          size(g, on ? 1.05 * Math.min(part(d, 0, 0.35), part(d, long, long - 0.35)) : 0)
          const at = route.getPointAt(k), way = route.getTangentAt(k), x = at.x - way.z * side, z = at.z + way.x * side, march = 1 - halt
          g.position.set(x, rise(x, z) + 0.05 * march * Math.abs(Math.sin(t * 6.3)) + 0.2 * cheer * (0.7 + 0.5 * dice(beat, 4)), z)
          g.rotation.set(0, lerp(Math.atan2(way.x, way.z), way.x < 0 && at.z < 1.6 || at.z < 2.3 ? Math.PI : Math.atan2(way.x, way.z), halt), march * 0.09 * Math.sin(t * 6.3 + (g === late ? t * 3 : 0)))
        }
        crowd.forEach((g, i) => { g.visible = t > 0.05 && t < 13.7; g.position.y = 0.09 * Math.abs(Math.sin(t * 5 + i * 1.3)) + 0.14 * cheer; g.scale.y = Math.max(0.01, hold(t, 0.05, 0.5, 13.2, 13.7)) })
        baton.position.y = 0.36 + 0.09 * Math.sin(t * 6.3)
        royals.forEach(({ g, x, arm, top, s }, i) => {
          const out = ramp(t, 0.5 + i * 0.12, 1.3 + i * 0.12) * (1 - ramp(t, 13, 13.7))
          size(g, 0.84 * out)
          g.position.set(x, 0.605, lerp(0.04, 0.27, out)); g.rotation.y = 0.12 * Math.sin(t * 1.3 + i)
          arm.rotation.z = s * out * (2.5 + 0.35 * Math.sin(t * 7 + i * 1.4))
          top.position.y = 0.5 + (i === 0 ? 0.22 * hold(t, 6.9, 7.2, 8.4, 8.8) : 0)
        })
      },
      focus: 0.225, look: [-0.2, 1.8, 2.1],
    })

    // ---------- Karl Johan: the two writers in front of the theatre ----------
    const stage = kit.live(root, ...at(59.9145, 10.7330).toSpliced(1, 0, G) as [number, number, number]), theatre = kit.group(root, ...at(59.914, 10.7345).toSpliced(1, 0, G) as [number, number, number])
    // The theatre looks up towards the palace, and so do the bronze writers in front of it, until they wake up.
    stage.rotation.y = 0.35; theatre.rotation.y = face(298); theatre.scale.setScalar(1.35)
    kit.box(theatre, '#e8cf9c', 1, 0.5, 0.42, 0, 0, 0); kit.box(theatre, '#c9ab74', 1.06, 0.06, 0.48, 0, 0.5, 0); kit.cut(theatre, '#f3e2b8', [[-0.3, 0], [0.3, 0], [0, 0.16]], 0.4, 0, 0.55, 0.02); kit.lathe(theatre, '#6f9a86', [[0.2, 0], [0.19, 0.1], [0.12, 0.2], [0, 0.25]], 0, 0.56, -0.1)
    for (let i = 0; i < 4; i++) kit.disk(theatre, '#fff6df', 0.026, 0.44, -0.24 + i * 0.16, 0, 0.24, 0.022, 8)
    for (const x of [-0.4, 0, 0.4]) kit.box(theatre, kit.window, 0.09, 0.24, 0.02, x, 0.12, 0.215)
    const home = face(298) - 0.35, bronze = '#6e6243', writer = (s: number) => {
      kit.disk(stage, '#c9c2b4', 0.17, 0.2, s * 0.4 * Math.cos(home), 0, -s * 0.4 * Math.sin(home), 0.15, 12)
      const b = kit.person(stage, 0, 0.2, 0, { coat: bronze, trousers: '#5d5238', skin: '#8f805a', hair: s < 0 ? '#a59a78' : '#7d7050', size: 1.15 })
      if (s < 0) { for (const k of [-1, 1]) kit.ball(b.head, '#b8ad8a', 0.05, k * 0.08, 0.035, 0.02, 0.06); kit.disk(b.head, '#4f4630', 0.08, 0.14, 0, 0.13, 0); kit.disk(b.head, '#4f4630', 0.12, 0.018, 0, 0.13, 0) }
      else kit.ball(b.head, '#7d7050', 0.1, 0, 0.14, -0.02, 0.06)
      return b
    }
    const henrik = writer(-1), bjorn = writer(1), pair = kit.live(stage), bride = doll(pair, '#ffffff', { skirt: '#ffffff', hair: '#b5814a' }), groom = doll(pair, '#1f2430', { hair: '#2b2024' })
    bride.position.x = 0.12; groom.position.x = -0.12; kit.cone(bride, '#ffffff', 0.13, 0.3, 0, 0.24, -0.08); kit.ball(bride, '#ff8fa8', 0.05, 0, 0.27, 0.12)
    act('karljohan', stage, {
      seconds: 9,
      cues: [[0.3, () => { sound.note(50, { voice: 'wood' }); sound.note(55, { voice: 'wood', delay: 0.15 }) }], [1.5, () => { sound.tune('67 72', { bpm: 260 }); sparks.burst(spot(stage, -0.7, 0.8, 0.5), { n: 12, colors: ['#ff6f8a'], up: 1.4, gravity: 0.8, speed: 0.6 }) }], [2.5, () => { sound.glide(210, 120, { dur: 0.35, type: 'sawtooth', vol: 0.08 }); sound.glide(160, 90, { dur: 0.4, type: 'sawtooth', vol: 0.08, delay: 0.4 }) }], [2.9, () => sparks.burst(spot(stage, -0.7, 0.9, 0.5), { n: 14, colors: ['#4a4a55', '#7b7b88'], up: 1.2, speed: 0.8, gravity: 0.6 })], [4.4, () => sound.tune('60 65:.75 65:.25 65:2 60 67:.75 64:.25 65:2', { bpm: 230, voice: 'organ' })], [6.5, () => { sound.tune('72:.5 76:.5 79', { bpm: 240, voice: 'brass' }); sparks.burst(spot(stage, -0.7, 0.9, 0.5), { n: 50, colors: ['#ffffff', '#ffd76a', '#ff8fa8'], up: 2.6 }) }]],
      play(t) {
        const down = ramp(t, 0.3, 0.9) * (1 - ramp(t, 8.2, 8.9)), near = hold(t, 0.9, 1.4, 2.5, 2.6), huff = hold(t, 3, 4, 5.4, 6.3), wed = hold(t, 4.3, 5.5, 8.3, 8.6), hug = hold(t, 5.9, 6.5, 7.9, 8.3), rage = hold(t, 2.4, 2.6, 3.1, 3.3)
        ;[henrik, bjorn].forEach((b, i) => {
          const s = i ? 1 : -1, jump = hop(t, 0.3, 0.9) + hop(t, 8.2, 8.9)
          b.g.position.set(lerp(s * 0.4 * Math.cos(home), s * (0.2 + 0.42 * huff + 0.12 * wed * (1 - huff)) - 0.7, down), 0.2 * (1 - down) + 0.045 * down + 0.3 * jump + 0.08 * Math.abs(Math.sin(t * 14)) * rage + 0.12 * hop(t, 5.3, 5.7), lerp(-s * 0.4 * Math.sin(home), 0.1, down))
          // Face each other, then turn their backs, then see who is getting married.
          b.g.rotation.y = home * (1 - down) - s * (Math.PI / 2) * (near + rage + hug) / Math.max(1, near + rage + hug) * (1 - huff) + s * 1.35 * hold(t, 3.1, 3.4, 5.2, 5.5) - s * 1.2 * hold(t, 5.3, 5.6, 5.9, 6.2)
          b.walk(t * 12, 0.6 * hold(t, 3.2, 3.5, 3.9, 4.1) + 0.6 * hold(t, 5.6, 5.8, 6.1, 6.3))
          const shake = Math.max(hold(t, 1.4, 1.6, 2.2, 2.4), hug)
          b.armR.rotation.x += -1.4 * shake + 0.25 * shake * Math.sin(t * 16); b.armL.rotation.x += -1.4 * shake * (i ? 1 : 0)
          b.armL.rotation.z = -2.6 * rage; b.armR.rotation.z = 2.6 * rage * (0.8 + 0.2 * Math.sin(t * 20))
        })
        size(pair, wed); pair.position.set(-0.7, 0.04 + 0.05 * Math.abs(Math.sin(t * 7)) * (1 - hug), lerp(-0.8, 0.12, ramp(t, 4.3, 5.5)))
      },
      focus: 0.115, look: [-0.5, 2.3, 0],
    })

    // ---------- Akershus: Ole Høiland leaves ----------
    const yard = kit.live(fort, 0, FY, 0)
    const guard = doll(yard, '#26375f', { hat: '#1b1d26', trousers: '#26375f' }); kit.rod(guard, '#6b4a35', [0.12, 0.05, 0.02], [0.12, 0.62, 0.02], 0.016); kit.box(guard, '#ffffff', 0.03, 0.2, 0.01, 0, 0.17, 0.105); kit.ball(guard, '#c8202f', 0.04, 0, 0.6, 0.02)
    const ole = doll(yard, '#9a8f7a', { hair: '#5a3a22', trousers: '#7d7463' }), oleArm = limb(ole, '#9a8f7a', -1, 0.18); kit.rod(ole, '#7a5a42', [0.14, 0.1, 0.04], [0.14, 0.5, 0.04], 0.014); kit.box(ole, '#8b98a8', 0.1, 0.13, 0.02, 0.14, 0.46, 0.04)
    const mole = [[-0.3, 0.34], [-0.42, 0.55], [-0.36, 0.77], [-0.5, 0.98], [-0.42, 1.2]].map(([x, z], i) => { const m = kit.live(yard, x, 0, z); kit.cone(m, i % 2 ? '#7a5638' : '#8a6242', 0.15, 0.13 + (i === 4 ? -0.05 : 0), 0, 0, 0, 9); if (i === 4) { kit.disk(m, '#2a1c14', 0.13, 0.03, 0, 0.065, 0); kit.disk(m, '#8a6242', 0.21, 0.065, 0, 0, 0, 0.16, 12) } return m })
    const skiff = kit.boat(yard, -1.65, 1.35, { len: 0.8, color: '#8a5a3a', cabin: '' }), oars = kit.live(skiff, 0, 0.1, 0); for (const s of [-1, 1]) kit.rod(oars, '#c9a06a', [0, 0, 0], [-0.1, -0.06, s * 0.36], 0.016)
    act('akershus', yard, {
      seconds: 10,
      cues: [...[1, 1.4, 1.8, 2.2, 2.7].map((s, i): [number, () => void] => [s, () => { sound.note(38 + i * 2, { voice: 'wood', dur: 0.2 }); sparks.burst(mole[i].getWorldPosition(new T.Vector3()), { n: 8, colors: ['#7a5638', '#a07a54'], up: 1, speed: 0.5, size: 0.035 }) }]), [3.1, () => sound.glide(300, 640, { dur: 0.15 })], [4, () => sound.glide(640, 250, { dur: 0.15 })], [4.9, () => sound.tune('60:.5 63:.5 60:.5 63:.5 67:.5 63:.5 67', { bpm: 300, voice: 'wood' })], [6.5, () => sound.hiss({ from: 1200, to: 400, dur: 0.4 })], [7.7, () => { sound.glide(500, 110, { dur: 0.5 }); sound.hiss({ from: 400, to: 100, dur: 0.3, delay: 0.4 }) }], [8.5, () => sound.glide(1900, 2100, { dur: 0.7, type: 'triangle' })]],
      play(t) {
        mole.forEach((m, i) => size(m, pop(part(t, [1, 1.4, 1.8, 2.2, 2.7][i], [1, 1.4, 1.8, 2.2, 2.7][i] + 0.25)) * (1 - ramp(t, 9.3, 9.9)) * (t > 0.9 ? 1 : 0)))
        // The guard paces up and down in front of the hole, and looks everywhere but there.
        const pace: [number, number][] = [[0, 0.35], [1.9, 0.75], [3.9, 0.1], [4.6, 0.75], [6.2, 0.75], [7.7, -0.42], [9.3, -0.42], [10, 0.35]]
        let i = 0; while (i < pace.length - 2 && t > pace[i + 1][0]) i++
        const [a, x0] = pace[i], [b, x1] = pace[i + 1], k = part(t, a, b), fall = hold(t, 7.7, 7.95, 9, 9.3), walk = t > 0 && x0 !== x1 ? 1 : 0
        guard.position.set(lerp(x0, x1, k), 0.04 * walk * Math.abs(Math.sin(t * 7)) - 0.4 * fall, lerp(0.85, 1.2, ramp(t, 6.2, 7.6) * (1 - ramp(t, 9.3, 10))))
        guard.rotation.y = walk ? (x1 > x0 ? 1 : -1) * 1.2 : t > 0 && i === 3 ? 0.9 : 0
        const peek = hold(t, 3, 3.2, 3.9, 4.05), out = ramp(t, 4.7, 5), dash = ramp(t, 5, 6.1), aboard = part(t, 6.1, 6.5), row = ramp(t, 6.7, 9.2)
        ole.visible = t > 2.9 && t < 9.4
        ole.position.set(lerp(lerp(-0.42, -1.05, dash), -1.65, aboard) - row * 1.5, lerp(-0.42, 0, Math.max(peek * 0.55, out)) + 0.07 * hold(t, 5, 5.1, 6, 6.1) * Math.abs(Math.sin(t * 11)) + 0.35 * hop(t, 6.1, 6.5) - 0.36 * aboard, lerp(1.2, 1.35, dash) + row * 0.7)
        ole.rotation.y = peek * 1.1 * Math.sin((t - 3) * 7) - 1.4 * hold(t, 4.9, 5.1, 6.4, 6.8) + 0.4 * row
        oleArm.rotation.z = -2.7 * hold(t, 7.2, 7.5, 9.1, 9.3) + 0.4 * Math.sin(t * 9) * hold(t, 7.2, 7.5, 9.1, 9.3)
        size(skiff, hold(t, 4.2, 4.7, 9, 9.4)); skiff.position.set(-1.65 - row * 1.5, -0.47 + 0.02 * Math.sin(t * 4), 1.35 + row * 0.7); skiff.rotation.y = Math.PI + 0.45; oars.rotation.y = 0.5 * Math.sin(t * 6) * (row > 0 ? 1 : 0)
      },
      focus: 0.15, look: [-0.6, 1.9, 0.7],
    })

    // ---------- the islands: the ferry, the painter and the gull ----------
    const isle = kit.live(root, IX, 0.2, IZ), tones = ['#c43b2f', '#e9b23b', '#3f7f56']
    const cabins = tones.map((c, i) => {
      const g = kit.live(isle, [-0.72, 0.02, 0.72][i], 0, [0.02, -0.12, 0.08][i]), w = 0.42
      const plain = kit.live(g), done = kit.live(g)
      kit.house(plain, '#a39a8c', 0, 0, { w, d: 0.4, h: 0.3, chimney: false, trim: '#b5ad9f' }); kit.house(done, c, 0, 0, { w, d: 0.4, h: 0.3, chimney: false })
      return { g, plain, done }
    })
    const painter = doll(isle, '#f4f1e8', { hat: '#ffffff', trousers: '#f4f1e8' }), brush = limb(painter, '#f4f1e8', 1, 0.16); kit.rod(brush, '#7a5a42', [0.02, -0.15, 0], [0.02, -0.34, 0.02], 0.014)
    const tips = tones.map((c) => { const b = kit.live(brush, 0.02, -0.38, 0.02); kit.box(b, c, 0.12, 0.09, 0.05, 0, -0.04, 0); return b })
    const guests = ['#e0442f', '#3b7ea1'].map((c, i) => doll(isle, '#f3c39c', { trousers: c, hair: ['#e0b04a', '#2b2024'][i] }))
    const thief = kit.gull(isle, 0, 3, 0, 1.5), dyed = kit.gull(isle, 0, 3, 0, 1.5, tones[2])
    let sailed = 0
    act('islands', isle, {
      seconds: 10,
      cues: [[1.9, () => { sound.note(50, { dur: 0.8, voice: 'brass', vol: 0.14 }); sound.note(57, { dur: 0.8, voice: 'brass', vol: 0.1 }) }], ...[3.5, 4.5, 5.5].map((s, i): [number, () => void] => [s, () => { sound.hiss({ from: 1500, to: 600, dur: 0.4 }); sound.note(72 + i * 4); sparks.burst(cabins[i].g.getWorldPosition(new T.Vector3()).add(new T.Vector3(0, 0.3, 0.2)), { n: 22, colors: [tones[i]], up: 1.3, speed: 0.9 }) }]), ...[3.6, 4].map((s, i): [number, () => void] => [s, () => { sound.hiss({ from: 1600, to: 300, dur: 0.4, vol: 0.18 }); sparks.burst(spot(isle, -1.55 + i * 0.2, -0.15, 0.6 + i * 0.35), { n: 22, colors: ['#ffffff', '#a9ddec'], up: 2 }) }]), [6.9, () => { sound.hiss({ from: 1500, to: 600, dur: 0.3 }); sound.glide(900, 1700, { dur: 0.25, vol: 0.1 }); sound.glide(1000, 1800, { dur: 0.3, vol: 0.1, delay: 0.3 }) }]],
      play(t) {
        if (t <= 0) moored = false
        else if (!moored) { moored = true; sailed = trip }
        if (moored) trip = (sailed + ((((stop - sailed) % 1) + 1.5) % 1 - 0.5) * ramp(t, 0, 1.9) + 1) % 1
        cabins.forEach(({ g, plain, done }, i) => { const s = 3.5 + i; done.visible = t < 0.3 || t > s; plain.visible = !done.visible; g.scale.y = 1 + 0.18 * boing(t, s, 18, 5) })
        const hops: [number, number, number][] = [[2.2, 0, 1.15], [2.7, -0.4, 0.5], [3.8, 0.34, 0.45], [4.8, 0.42, 0.55], [6.2, 0.42, 0.55], [7.6, 0.42, 0.55], [8.5, 0, 1.15]]
        let i = 0; while (i < hops.length - 2 && t > hops[i + 1][0]) i++
        const [s0, x0, z0] = hops[i], [, x1, z1] = hops[i + 1], go = i > 2 && i < 5 ? 1 : ramp(t, s0, s0 + 0.55)
        size(painter, hold(t, 2.1, 2.3, 8.2, 8.5)); painter.position.set(lerp(x0, x1, go), 0.25 * hop(t, s0, s0 + 0.55) * (x0 === x1 ? 0 : 1), lerp(z0, z1, go))
        const busy = [3.2, 4.2, 5.2, 6.6].reduce((a, s) => a + hold(t, s, s + 0.1, s + 0.45, s + 0.6), 0)
        painter.rotation.y = busy ? 2.5 : 0.3; brush.rotation.z = busy * (2.1 + 0.6 * Math.sin(t * 22)); brush.rotation.x = -0.5 * busy
        tips.forEach((b, k) => (b.visible = k === (t < 4 ? 0 : t < 5 ? 1 : 2)))
        guests.forEach((g, k) => {
          const a = 2.1 + k * 0.4, run = ramp(t, a, a + 1), dive = part(t, a + 1, a + 1.5), end = ramp(t, 8, 8.5)
          size(g, t > a ? 1 - end : 0); g.position.set(lerp(lerp(0.1, -0.95, run), -1.55 + k * 0.2, dive), 0.06 * Math.abs(Math.sin(t * 11)) * (run < 1 ? 1 : 0) + 0.45 * hop(t, a + 1, a + 1.5) - 0.5 * dive + 0.03 * Math.sin(t * 5 + k) * dive, lerp(lerp(1.1, 0.4 + k * 0.3, run), 0.6 + k * 0.35, dive))
          g.rotation.set(0, run < 1 ? -1.4 : 0.3, 0.12 * Math.sin(t * 6 + k) * dive)
        })
        // A gull lands on the fresh green roof, where the brush is still going.
        const fly = ramp(t, 5.6, 6.5), off = part(t, 7.2, 9), wet = t > 6.9
        for (const [g, on] of [[thief, t > 5.5 && !wet], [dyed, wet && t < 9]] as const) {
          g.visible = on; g.position.set(lerp(2.6, 0.72, fly) + off * 2.6, lerp(2.6, 0.72, fly) + off * 2.6, lerp(-1.6, 0.1, fly) + off * 0.8)
          g.rotation.y = off > 0 ? -0.3 : Math.PI + 0.4; g.flap(fly < 1 || t > 7 ? t * 16 : 0)
        }
      },
      focus: 0.13, look: [0, 2.2, 0.3],
    })

    // ---------- the forest: the king takes the metro ----------
    const line = kit.live(root, OX, 0, OZ), RZ = -5.45, rail = (x: number) => Math.max(G, up(x + OX, RZ + OZ)) + 0.02
    kit.box(line, '#8b8178', 4.9, 0.03, 0.34, 4.85, G, RZ); for (const z of [-0.09, 0.09]) kit.box(line, '#5a5f68', 4.9, 0.025, 0.025, 4.85, G + 0.03, RZ + z)
    kit.box(line, '#d8d0c0', 1.7, 0.1, 0.4, 3.4, G, RZ - 0.42); kit.house(line, '#8a4a34', 4.75, RZ - 0.62, { w: 0.5, d: 0.4, h: 0.32, y: G, roof: '#4e5a52', chimney: false })
    // The mouth of the tunnel, under its own little mound.
    kit.lathe(line, '#8fb56c', [[0.62, 0], [0.58, 0.3], [0.4, 0.55], [0, 0.66]], 7.65, G - 0.02, RZ, 14).scale.z = 0.72; kit.box(line, '#b9b2a6', 0.12, 0.5, 0.56, 7.08, G, RZ); kit.box(line, '#1f2026', 0.13, 0.4, 0.42, 7.07, G + 0.02, RZ)
    const metro = kit.live(line, 0, rail(4), RZ), cars = [0, 1].map((i) => { const c = kit.live(metro); kit.box(c, '#9a5a34', 1.05, 0.27, 0.28, 0, 0.07, 0); kit.box(c, '#e8d6ac', 1.05, 0.05, 0.285, 0, 0.32, 0); kit.box(c, '#5a5148', 1, 0.05, 0.24, 0, 0.36, 0); for (let k = 0; k < 4; k++) kit.box(c, kit.window, 0.16, 0.12, 0.3, -0.38 + k * 0.25, 0.18, 0); kit.box(c, '#33302e', 0.8, 0.07, 0.2, 0, 0.01, 0); if (!i) kit.ball(c, kit.lit('#fff2b8'), 0.035, -0.53, 0.14, 0); return c })
    const skis = (g: T.Object3D, c: string) => { const up = kit.live(g, 0.1, 0.36, 0), feet = kit.live(g); for (const s of [-1, 1]) { const a = kit.box(up, c, 0.035, 0.72, 0.014, s * 0.03, -0.18, 0); a.rotation.x = -0.5; kit.box(feet, c, 0.045, 0.014, 0.6, s * 0.05, 0, 0.05) } return { up, feet } }
    const crew = [doll(line, '#2f4f8f', { hair: '#d8d8d8', trousers: '#2b2f3f' }), doll(line, '#d8573c', { hair: '#e0b04a' }), doll(line, '#e9b23b', { hair: '#6d4630' }), doll(line, '#26304a', { hat: '#1b2236', trousers: '#26304a' })]
    kit.ball(crew[0], '#b8263a', 0.095, 0, 0.49, -0.01, 0.06); kit.ball(crew[0], '#ffffff', 0.03, 0, 0.56, 0)
    const gear = crew.map((g, i) => skis(g, ['#c99a5a', '#f4f1ea', '#5b9a63', '#d8573c'][i])), king = crew[0], ticket = limb(king, '#2f4f8f', -1, 0.18); kit.box(ticket, '#ffffff', 0.17, 0.12, 0.015, -0.02, -0.28, 0.02); kit.box(ticket, '#d8573c', 0.17, 0.03, 0.017, -0.02, -0.21, 0.02)
    const dog = kit.live(line); kit.ball(dog, '#6b6660', 0.14, 0, 0.17, 0, 0.075, 0.07); kit.ball(dog, '#6b6660', 0.075, 0.15, 0.27, 0); kit.ball(dog, '#3a3632', 0.035, 0.22, 0.25, 0); for (const s of [-1, 1]) { kit.cone(dog, '#4a4540', 0.028, 0.07, 0.13, 0.32, s * 0.04, 6); for (const u of [-0.09, 0.09]) kit.rod(dog, '#5a554f', [u, 0.12, s * 0.04], [u, 0, s * 0.04], 0.02) } kit.tube(dog, '#8a847a', [[-0.12, 0.2, 0], [-0.2, 0.3, 0], [-0.13, 0.35, 0]], 0.03)
    act('marka', line, {
      seconds: 11,
      cues: [[0.1, () => sound.hiss({ from: 300, to: 900, dur: 1.8, vol: 0.12 })], [1.8, () => sound.hiss({ from: 2600, to: 1400, dur: 0.5, vol: 0.07 })], [2.1, () => sound.tune('76 72', { bpm: 200 })], [3.1, () => sound.hiss({ from: 500, to: 250, dur: 1.4, vol: 0.09 })], [4.1, () => sound.tune('84:.5 88:.5', { bpm: 260, voice: 'glass' })], [4.7, () => sound.tune('55:.5 60:.5 64', { bpm: 230, voice: 'brass', vol: 0.07 })], ...[5.8, 6.6, 7.4, 8.2].map((s): [number, () => void] => [s, () => { sound.hiss({ from: 1800, to: 900, dur: 0.35, vol: 0.07 }); sparks.burst(king.getWorldPosition(new T.Vector3()), { n: 8, colors: ['#ffffff'], up: 0.9, speed: 0.6, size: 0.035 }) }]), [6.2, () => { sound.glide(500, 300, { dur: 0.1, type: 'square', vol: 0.05 }); sound.glide(520, 300, { dur: 0.1, type: 'square', vol: 0.05, delay: 0.2 }) }]],
      play(t) {
        const come = 1 - (1 - part(t, 0, 2.1)) ** 2, leave = part(t, 3.1, 4.9) ** 2
        cars.forEach((c, i) => { const x = lerp(7.6, 3, come) + i * 1.1 + leave * 5.4; c.position.x = x; c.visible = t > 0 && x < 7.05; c.scale.x = Math.min(1, Math.max(0.05, (7.05 - x + 0.5) / 1)) })
        crew.forEach((g, i) => {
          const staff = i === 3, a = 2.3 + i * 0.3, off = ramp(t, a, a + 0.5), start = [5.5, 5.9, 6.4, 7][i], k = part(t, start, start + 3.2), on = t > start - 0.3
          size(g, (staff ? ramp(t, 0.3, 0.8) : t > a ? 1 : 0) * (1 - ramp(t, start + 2.8, start + 3.2)))
          const foot = staff ? new T.Vector3(2.75, G + 0.1, RZ - 0.42) : new T.Vector3(3.15 + (i ? 0.25 + i * 0.32 : 0), G + 0.1, lerp(RZ - 0.1, RZ - 0.42, off)), top = skiing(k), go = ramp(t, start - 0.35, start)
          g.position.lerpVectors(foot, top, go); g.position.y += 0.2 * hop(t, start - 0.35, start) + (k > 0 && k < 1 ? 0.03 * Math.abs(Math.sin(t * 7 + i)) : 0)
          const ahead = skiing(Math.min(1, k + 0.02))
          g.rotation.set(staff ? 0.5 * hold(t, 4.4, 4.7, 5.1, 5.4) : 0, k > 0 ? Math.atan2(ahead.x - top.x, ahead.z - top.z) : staff ? 1.3 : i ? 0.2 : -0.9, 0)
          gear[i].up.visible = !on && !staff; gear[i].feet.visible = on
        })
        ticket.rotation.x = -2.2 * hold(t, 3.4, 3.8, 5, 5.3)
        const s = 5.2, k = part(t, s, s + 2.6), at = skiing(k), next = skiing(Math.min(1, k + 0.02)), go = ramp(t, s - 0.3, s)
        size(dog, (t > 2.6 ? 1 : 0) * (1 - ramp(t, s + 2.2, s + 2.6))); dog.position.lerpVectors(new T.Vector3(3.3, G + 0.1, RZ - 0.24), at, go); dog.position.y += 0.1 * Math.abs(Math.sin(t * 11)) * go
        dog.rotation.y = k > 0 ? -Math.atan2(next.z - at.z, next.x - at.x) : Math.PI + 0.3
      },
      focus: 0.17, look: [3.4, 2.7, -6.2],
    })

    // ---------- Barcode: beep ----------
    const shop = kit.live(root, BX, G, BZ); shop.rotation.y = -0.27; shop.scale.setScalar(1.1)
    const beam = kit.live(shop), red = new T.MeshBasicMaterial({ color: '#ff2a2a', transparent: true, opacity: 0.4, depthWrite: false })
    kit.box(beam, kit.lit('#ff2a2a'), 0.05, 2.7, 0.02, 0, 0, 0.42); kit.box(beam, red, 0.035, 2.7, 0.9, 0, 0, 0)
    const gun = kit.live(shop); kit.box(gun, '#56627a', 0.62, 0.34, 0.5, 0, 0, 0); kit.box(gun, '#ff5a4a', 0.5, 0.2, 0.03, 0, 0.07, -0.25); { const h = kit.box(gun, '#465068', 0.24, 0.7, 0.22, 0, 0.2, 0.25); h.rotation.x = 0.5 }
    const till = kit.live(shop, 0, 2.55, 0.1); kit.box(till, '#33405a', 2.7, 0.62, 0.08, 0, 0, -0.06)
    const lines = ['1 FJORD CITY', '1 SURPRISE'].map((w) => { const g = kit.live(till); kit.sign(g, w, 0.4, 0, 0.31, 0.01, { bg: '#d9f2d0', ink: '#1d3a2a', font: '700 84px monospace' }); return g })
    const wreck = kit.live(shop, 0.4, 0, 0.8), hull = kit.group(wreck, 0, 0, 0)
    hull.scale.setScalar(1.15); kit.cut(hull, '#a8794c', [[-0.62, 0.42], [-0.45, 0.06], [0.35, 0.02], [0.7, 0.48], [0.45, 0.3], [-0.4, 0.28]], 0.34); kit.rod(hull, '#7d5a3c', [0.02, 0.2, 0], [0.02, 1.02, 0], 0.028); kit.cut(hull, '#fff4d8', [[-0.32, 0.45], [0.36, 0.45], [0.28, 0.95], [-0.24, 0.95]], 0.02, 0.02, 0, 0.04)
    for (let i = 0; i < 4; i++) kit.rod(hull, '#6b4a30', [-0.35 + i * 0.22, 0.08, 0.17], [-0.38 + i * 0.24, 0.32, 0.19], 0.018)
    const digger = doll(shop, '#ff8a1f', { hat: '#ffd23a' }), pile = kit.live(shop, 0.4, 0, 0.8); kit.lathe(pile, '#7a5638', [[0.75, 0], [0.55, 0.12], [0.2, 0.17], [0, 0.17]], 0, 0, 0, 12)
    const xs = [-1.3, -0.78, -0.26, 0.26, 0.78, 1.3]
    act('barcode', shop, {
      seconds: 9.5,
      cues: [...xs.map((x, i): [number, () => void] => [1 + ((x + 1.65) / 3.3) * 2.4, () => { sound.glide(1500 + i * 60, 1500 + i * 60, { dur: 0.12, type: 'square', vol: 0.045 }); sparks.burst(spot(shop, x, 2.2, 0.2), { n: 7, colors: ['#ff5a4a', '#ffffff'], up: 1.2, speed: 0.6 }) }]), [3.6, () => sound.tune('79:.5 84', { bpm: 260 })], [5.2, () => { sound.hiss({ from: 200, to: 90, dur: 0.9, vol: 0.24 }); sparks.burst(spot(shop, 0.4, 0.3, 0.9), { n: 40, colors: ['#7a5638', '#a07a54', '#4f3826'], up: 2.4, speed: 1.4 }) }], [5.6, () => { for (const k of [0, 0.22, 0.44]) sound.glide(420, 400, { dur: 0.14, type: 'square', vol: 0.06, delay: k }) }]],
      play(t) {
        const sweep = part(t, 1, 3.4), x = lerp(-1.65, 1.65, sweep), scan = hold(t, 0.8, 0.95, 3.4, 3.6)
        beam.visible = scan > 0.02; beam.scale.set(1, Math.max(0.01, scan), 1); beam.position.x = x
        size(gun, 1.25 * pop(part(t, 0.1, 0.6)) * (t > 0.1 ? 1 : 0) * (1 - ramp(t, 3.6, 4))); gun.position.set(x, 2.95 + 0.05 * Math.sin(t * 5), 0.5); gun.rotation.x = 0.25
        size(till, 0.95 * pop(part(t, 3.5, 3.9)) * (t > 3.5 ? 1 : 0) * (1 - ramp(t, 8.8, 9.3))); lines[0].visible = t < 5.5; lines[1].visible = !lines[0].visible; till.rotation.z = 0.08 * boing(t, 5.5, 24, 4)
        size(pile, ramp(t, 4.2, 5) * (1 - ramp(t, 8.8, 9.3)))
        const rise = ramp(t, 5.1, 6), bye = ramp(t, 8.7, 9.3)
        size(wreck, (t > 5 ? 1 : 0) * (1 - bye)); wreck.position.y = lerp(-0.9, 0.24, rise) + 0.25 * hop(t, 5.9, 6.3); wreck.rotation.z = 0.07 * Math.sin(t * 3) * rise; wreck.rotation.x = -0.05
        size(digger, hold(t, 3.8, 4.1, 8.8, 9.2)); digger.position.set(lerp(0, -0.5, ramp(t, 5, 5.4)), 0.06 * Math.abs(Math.sin(t * 9)) * hold(t, 4.1, 4.2, 5, 5.1) + 0.45 * hop(t, 5.05, 5.5) + 0.12 * hold(t, 4.1, 4.4, 5, 5.2), 0.95); digger.rotation.y = 0.3 + 0.9 * ramp(t, 5.4, 5.8)
      },
      focus: 0.18, look: [0.1, 3.1, 0.4],
    })

    // ---------- the king's glove ----------
    const plot = kit.live(root, ...at(59.9102, 10.7396).toSpliced(1, 0, G) as [number, number, number]), leather = '#8c7a55'
    kit.disk(plot, '#cfc7b8', 0.3, 0.1); kit.disk(plot, kit.water(), 0.25, 0.02, 0, 0.09, 0)
    const glove = kit.live(plot, 0, 0.12, 0), hand = kit.live(glove)
    hand.position.x = 0.04
    kit.rod(hand, leather, [-0.06, 0.06, 0], [-0.06, 0.45, 0], 0.052); kit.ball(hand, leather, 0.052, -0.06, 0.06, 0); kit.box(hand, leather, 0.32, 0.27, 0.16, 0.05, 0.42, 0)
    for (let i = 0; i < 3; i++) { const x = 0.045 + i * 0.085; kit.ball(hand, '#7a6946', 0.05, x, 0.4, 0.08, 0.09, 0.05); kit.ball(hand, '#7a6946', 0.047, x, 0.34, 0.03, 0.06, 0.06) }
    kit.rod(hand, leather, [-0.1, 0.55, 0.04], [-0.24, 0.36, 0.08], 0.048); kit.ball(hand, leather, 0.048, -0.24, 0.36, 0.08)
    kit.lathe(hand, '#a08d63', [[0.12, 0], [0.14, 0.08], [0.2, 0.22], [0, 0.22]], 0.05, 0.69, 0); kit.ring(hand, '#c9b178', 0.13, 0.022, 0.05, 0.72, 0).rotation.x = Math.PI / 2
    const ground = [[-0.66, -0.12], [-0.42, 0.5], [0.3, 0.52], [0.5, -0.4]], homes = ground.map((_, i) => { const g = kit.live(plot), wood = kit.live(g), stone = kit.live(g); kit.house(wood, ['#a57b4f', '#8f6a45', '#b08a5c', '#9c7148'][i], 0, 0, { w: 0.34, d: 0.36, h: 0.27, chimney: false, roof: '#6d7a4a', trim: '#c9a878' }); kit.house(stone, '#b5533c', 0, 0, { w: 0.34, d: 0.36, h: 0.3, roof: '#8a3f30' }); return { g, wood, stone } })
    const board = kit.live(plot, 0.05, 1.95, 0.1), names = ['CHRISTIANIA', 'OSLO'].map((w) => { const g = kit.live(board); kit.sign(g, w, 0.3); return g }); kit.box(board, '#6b4a35', 1.95, 0.34, 0.04, 0, -0.17, -0.03)
    const old = new T.Vector3(11, 0.1, 5) // the first Oslo lay east of the river
    secret('glove', glove, {
      seconds: 9,
      cues: [[0.2, () => { sound.hiss({ from: 700, to: 300, dur: 1, vol: 0.12 }); sound.glide(200, 420, { dur: 0.5 }) }], ...[0, 1, 2, 3].flatMap((i): [number, () => void][] => [[1 + i * 0.8, () => sound.glide(400 + i * 60, 900 + i * 60, { dur: 0.5 })], [2 + i * 0.8, () => { sound.note(48 + i * 4, { voice: 'wood', vol: 0.2 }); sparks.burst(spot(plot, ground[i][0], 0.1, ground[i][1]), { n: 14, colors: ['#d8c7a4', '#b5533c'], up: 1.1 }) }]]), [5, () => sound.tune('60:.5 64:.5 67', { bpm: 240, voice: 'brass' })], [6.7, () => { sound.tune('67:.5 72:.5 76', { bpm: 240, voice: 'brass' }); sparks.burst(spot(plot, 0, 1.4, 0.2), { n: 30 }) }]],
      play(t) {
        const lift = hold(t, 0.2, 0.7, 7.9, 8.5), i = Math.min(3, Math.max(0, Math.floor((t - 1.1) / 0.8))), aim = ground[i], tap = hop(t, 1.75 + i * 0.8, 2.2 + i * 0.8), near = hold(t, 1.1, 1.4, 4.4, 4.8) * 0.45
        glove.position.x += (aim[0] * near - glove.position.x) * (t > 0 ? 0.3 : 1); glove.position.z += (aim[1] * near - glove.position.z) * (t > 0 ? 0.3 : 1)
        glove.position.y = 0.12 + 0.55 * lift - 0.22 * tap * lift; hand.scale.setScalar(1.1 + 0.15 * lift); hand.rotation.z = 0.08 * Math.sin(t * 4) * lift
        homes.forEach(({ g, wood, stone }, n) => {
          const s = 1 + n * 0.8, k = part(t, s, s + 1), [x, z] = ground[n]
          size(g, 0.95 * part(t, s - 0.3, s) * (1 - ramp(t, 8.1, 8.7))); g.position.set(lerp(old.x, x, k), 3 * 4 * k * (1 - k), lerp(old.z, z, k)); g.rotation.z = -TAU * k * (k < 1 ? 1 : 0)
          wood.visible = k < 1; stone.visible = k === 1; g.scale.y *= 1 + 0.3 * boing(t, s + 1, 18, 6)
        })
        size(board, hold(t, 4.9, 5.3, 8, 8.5)); board.rotation.y = -0.1 + TAU * ramp(t, 6.4, 7); names[0].visible = t < 6.7; names[1].visible = !names[0].visible
      },
      focus: 0.14, look: [0.1, 2.4, 0], photo: 5.8,
    })

    // ---------- the general ----------
    const camp = kit.live(root, -8.1, G, -0.9); camp.rotation.y = 0.35; camp.scale.setScalar(1.1)
    kit.box(camp, '#26375f', 0.4, 0.75, 0.36, -0.75, 0, -0.35); kit.box(camp, '#14182a', 0.24, 0.55, 0.02, -0.75, 0.04, -0.17); kit.cone(camp, '#b8263a', 0.34, 0.24, -0.75, 0.75, -0.35, 4).rotation.y = Math.PI / 4; kit.box(camp, '#cbbfa8', 1.9, 0.02, 0.75, 0.15, 0.02, 0.1)
    const bird = kit.live(camp, -0.42, 0.03, 0.1), body = kit.live(bird)
    kit.ball(body, '#2c3442', 0.14, 0, 0.24, 0, 0.22, 0.13); kit.ball(body, '#f7f4ea', 0.11, 0, 0.22, 0.05, 0.18, 0.1); kit.ball(body, '#1d222c', 0.09, 0, 0.49, 0); kit.ball(body, '#f5a623', 0.045, 0, 0.4, 0.085, 0.04, 0.03); for (const s of [-1, 1]) { kit.ball(body, '#f5a623', 0.03, s * 0.075, 0.47, 0.02, 0.045); kit.ball(body, '#ffffff', 0.016, s * 0.037, 0.51, 0.078); kit.ball(bird, '#3a3a40', 0.05, s * 0.06, 0.02, 0.05, 0.022, 0.08) }
    const beak = kit.cone(body, '#2b2b30', 0.022, 0.12, 0, 0.485, 0.08, 6); beak.rotation.x = Math.PI / 2
    const wings = [-1, 1].map((s) => { const w = kit.live(body, s * 0.13, 0.36, 0); kit.ball(w, '#2c3442', 0.025, s * 0.012, -0.11, 0, 0.13, 0.05); return w })
    const medal = kit.live(body, 0.06, 0.31, 0.145); kit.box(medal, '#b8263a', 0.035, 0.06, 0.01, 0, 0, 0); kit.ball(medal, '#ffcf3f', 0.042, 0, -0.02, 0.005, 0.042, 0.012)
    const file = [0, 1, 2].map((i) => { const g = kit.person(camp, 0.05 + i * 0.36, 0.03, -0.2, { coat: '#26375f', trousers: '#26375f', size: 1.05, hair: '#2b2024' }); kit.disk(g.head, '#1b1d26', 0.09, 0.07, 0, 0.125, -0.01); kit.disk(g.head, '#1b1d26', 0.115, 0.015, 0, 0.125, -0.02); kit.ball(g.head, '#1b1d26', 0.035, -0.09, 0.17, 0, 0.09); kit.box(g.g, '#ffffff', 0.2, 0.03, 0.012, 0, 0.17, 0.1); return g })
    secret('general', bird, {
      seconds: 9,
      cues: [[0.2, () => { sound.glide(1500, 1500, { dur: 0.35, type: 'triangle' }) }], ...[0.5, 0.75, 1].map((s): [number, () => void] => [s, () => sound.note(40, { voice: 'wood', dur: 0.15, vol: 0.2 })]), [1.4, () => sound.tune('60:.5 60:.5 65:.5 60:.5 60:.5 60:.5 65:.5 60:.5 65 69 65 60', { bpm: 230, voice: 'wood' })], [3.9, () => sound.glide(500, 900, { dur: 0.2 })], [4.6, () => sound.note(43, { voice: 'wood', vol: 0.2 })], [6.3, () => { sound.tune('67:.5 67:.5 72:.5 76:.5 79:2', { bpm: 250, voice: 'brass' }); sparks.burst(bird.localToWorld(new T.Vector3(0, 0.6, 0.1)), { n: 34, colors: ['#ffcf3f', '#ffffff', '#b8263a'], up: 2 }) }]],
      play(t) {
        file.forEach((g, i) => {
          const s = 0.3 + i * 0.25, bent = i === 1 ? hold(t, 3.8, 4.1, 4.4, 4.6) : 0, salute = hold(t, 5.4 + i * 0.05, 5.6 + i * 0.05, 7.8, 8)
          g.g.visible = t > s; g.g.scale.setScalar(1.05 * Math.max(0.01, pop(part(t, s, s + 0.3)) * (1 - ramp(t, 8.2, 8.7)))); g.head.rotation.x = 0.5 * bent; g.g.position.y = 0.03 + 0.12 * hop(t, 4.5, 4.7) * (i === 1 ? 1 : 0)
          g.armR.rotation.set(-0.5 * salute, 0, 2.55 * salute)
        })
        // Along the line, a hard look at number two, and back to the middle.
        const x = lerp(lerp(lerp(-0.42, 0.41, ramp(t, 1.4, 3.2)), 0.85, ramp(t, 4.7, 5.3)), 0.23, ramp(t, 5.5, 6.1)), home = ramp(t, 7.9, 8.8), walk = hold(t, 1.4, 1.5, 3.1, 3.2) + hold(t, 4.7, 4.8, 5.2, 5.3) + hold(t, 5.5, 5.6, 6, 6.1) + hold(t, 7.9, 8, 8.7, 8.8), look = hold(t, 3.2, 3.5, 4.5, 4.8), way = t < 5.4 ? 1 : -1
        bird.position.set(lerp(x, -0.42, home), 0.03 + 0.03 * walk * Math.abs(Math.sin(t * 10)), 0.1 + 0.22 * hold(t, 1.4, 1.8, 7.9, 8.5))
        bird.rotation.y = way * 1.35 * walk + 2.9 * look; bird.scale.setScalar(1 + 0.25 * hold(t, 0.8, 1.3, 7.9, 8.6))
        body.rotation.z = 0.16 * walk * Math.sin(t * 10); body.rotation.x = -0.12 * look
        medal.visible = t > 6.2 && t < 8.6; medal.scale.setScalar(Math.max(0.01, 1.4 * pop(part(t, 6.2, 6.6))))
        wings[1].rotation.z = 0.15 + 2.6 * hold(t, 6.7, 6.9, 7.7, 7.9); wings[0].rotation.z = -0.15 - 0.4 * walk
      },
      idle(t) { body.rotation.z = 0.06 * Math.sin(t * 1.6); medal.visible = false },
      focus: 0.12, look: [0.7, 2.1, 0.1], photo: 7.2,
    })

    // ---------- prawns from the boat ----------
    const quay = kit.live(root, -4.4, 0, 3.75), trawler = kit.boat(quay, 0, 0, { len: 1.3, color: '#2f6f8f', cabin: '#fff8ec' }), pink = '#ff8f78'
    kit.rod(trawler, '#7a5a42', [0.12, 0.1, 0], [0.12, 0.85, 0], 0.02); kit.rod(trawler, '#7a5a42', [0.12, 0.75, 0], [0.5, 0.95, 0], 0.014); kit.box(trawler, '#c9a06a', 0.24, 0.12, 0.22, 0.32, 0.14, 0); for (let i = 0; i < 7; i++) kit.ball(trawler, pink, 0.045, 0.24 + (i % 3) * 0.075, 0.28 + (i % 2) * 0.02, -0.06 + (i % 4) * 0.04, 0.03, 0.03)
    const skipper = doll(trawler, '#e9b23b', { hat: '#e9b23b', trousers: '#e9b23b' }); skipper.position.set(0.05, 0.13, 0.12); const throwing = limb(skipper, '#e9b23b', 1)
    const eater = doll(quay, '#c43b5c', { hair: '#e0b04a' }), lap = limb(eater, '#c43b5c', -1)
    const prawn = (p: T.Object3D, s = 1) => { const g = kit.live(p); kit.tube(g, pink, [[-0.07 * s, 0, 0], [-0.03 * s, 0.07 * s, 0], [0.05 * s, 0.06 * s, 0], [0.08 * s, -0.01 * s, 0]], 0.028 * s); return g }
    const bag = kit.live(quay); kit.lathe(bag, '#f7f1e2', [[0, 0], [0.09, 0], [0.12, 0.2], [0, 0.17]]); for (let i = 0; i < 4; i++) kit.ball(bag, pink, 0.045, -0.05 + (i % 2) * 0.09, 0.2, -0.04 + (i > 1 ? 0.07 : 0))
    const snack = prawn(quay, 1.6), robbers = [0, 1, 2].map((i) => kit.gull(quay, 0, 3, 0, i ? 1.2 : 1.6))
    const TX = 1.0, TY = G, TZ = -0.75
    secret('prawns', quay, {
      seconds: 9.5,
      cues: [[0.5, () => sound.glide(350, 800, { dur: 0.4 })], [1.4, () => sound.note(60, { voice: 'wood' })], [2.3, () => sound.note(76, { voice: 'glass' })], [3.3, () => { sound.glide(1300, 700, { dur: 0.35, vol: 0.12, type: 'triangle' }); sound.glide(1300, 700, { dur: 0.35, vol: 0.1, type: 'triangle', delay: 0.4 }) }], [5.2, () => { for (const k of [0, 0.25, 0.5]) sound.glide(1500, 800, { dur: 0.3, vol: 0.1, type: 'triangle', delay: k }) }], [5.3, () => sparks.burst(spot(quay, TX, 0.8, TZ), { n: 26, colors: [pink, '#ffffff'], up: 1.8 })], [7, () => sound.tune('60 59 58 57:3', { bpm: 230, voice: 'brass', vol: 0.07 })]],
      play(t) {
        throwing.rotation.z = 2.6 * hold(t, 0.2, 0.5, 0.7, 1)
        size(eater, 1.15 * hold(t, 0, 0.3, 9, 9.4)); eater.position.set(TX, TY + 0.2 * hop(t, 5.3, 5.6) + 0.12 * hop(t, 5.7, 6), TZ); eater.rotation.y = lerp(-0.9, 0.1, ramp(t, 1.4, 1.9))
        const upset = hold(t, 5.4, 5.6, 8.5, 9); lap.rotation.z = -1.1 * hold(t, 1, 1.4, 5.2, 5.4) - upset * (2.4 + 0.4 * Math.sin(t * 13))
        // First the bag flies to the customer, later it flies again.
        const toss = part(t, 0.6, 1.4), lost = part(t, 5.2, 7.6), away: [number, number, number] = [TX - lost * 2.6, TY + 0.45 + lost * 1.7, TZ + lost * 2.2]
        bag.visible = t > 0.5 && t < 7.6; bag.position.set(...(lost ? [away[0], away[1] - 0.3, away[2]] as const : [lerp(0.15, TX + 0.2, toss), lerp(0.5, TY + 0.18, toss) + 0.7 * hop(t, 0.6, 1.4), lerp(0.1, TZ + 0.14, toss)] as const)); bag.rotation.z = toss < 1 ? toss * TAU : 0; bag.scale.setScalar(1.25)
        const grab = part(t, 3.2, 4.6); snack.visible = t > 2 && grab < 1; snack.position.set(TX - 0.26 + grab * 2, TY + 0.5 + 0.2 * hop(t, 2, 2.4) + grab * 1.6, TZ + 0.18 + grab * 0.6)
        const first = ramp(t, 2.4, 3.2)
        robbers.forEach((g, i) => {
          if (i === 0 && t < 4.7) { g.visible = t > 2.3; g.position.set(lerp(-1.8, TX - 0.3, first) + grab * 2, lerp(2.4, TY + 0.62, first) + grab * 1.6, lerp(1.4, TZ + 0.18, first) + grab * 0.6); g.rotation.y = -0.2 }
          else { const come = ramp(t, 4.5 + i * 0.12, 5.2 + i * 0.06), dx = [0, -0.35, 0.3][i], dy = [0, 0.3, 0.42][i]; g.visible = t > 4.6 && lost < 1; g.position.set(lerp(3, TX, come) + dx - lost * 2.6, lerp(2.4, TY + 0.55, come) + dy + lost * 1.7, lerp(0.8, TZ, come) + lost * 2.2); g.rotation.y = lost ? Math.PI + 0.7 : Math.PI }
          g.flap(t * 17 + i)
        })
      },
      idle(t) { trawler.rotation.x = 0.03 * Math.sin(t * 1.5); skipper.rotation.y = 0.4 * Math.sin(t * 0.8) },
      focus: 0.135, look: [0.5, 2.4, -0.3], photo: 5.7,
    })
  },
})
