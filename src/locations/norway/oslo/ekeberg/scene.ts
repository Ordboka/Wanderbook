import * as T from 'three'
import { defineScene } from '@/core/types'
import { carries } from '@/core/voyage'
import { known } from '@/engine/answers'
import { map } from '@/engine/geo'
import { PALE, outskirts } from '@/engine/outskirts'
import type { P2, P3 } from '@/engine/kit'
import { TAU, dice, hold, hop, inReach, lerp, part, pop, ramp } from '@/engine/ease'
import * as vehicles from '@/locations/norway/vehicles'
import { landmarks } from '../landmarks'
import place from './location'
import { couple, pine, silver } from './landmark'
import { BLOOD, screaming, strokes, sway } from '../scream'

type Person = ReturnType<import('@/engine/kit').Kit['person']>

export default defineScene(place, {
  // Built as seen from the fjord: the camera looks east, so the west is in front (+z) and north is on the left (-x).
  north: -90,
  view: { yaw: -6, pitch: 36, distance: 56, target: [-0.9, 1.2, 1.6], portrait: { yaw: -12, pitch: 44, distance: 60, target: [-1, 2.6, -0.6] } },
  sky: { day: ['#6fb0dc', '#f6e6cf'], night: ['#0b1030', '#4a3560'] },
  build({ kit, root, sound, sparks, secret, sight, act, every, beyond }) {
    const R = 17.5, WIDE = 22.5, H = 2.4 // H is where the ground lies inside a `site`
    const v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
    const at = (g: T.Object3D, x = 0, y = 0, z = 0) => g.localToWorld(v3(x, y, z))
    const size = (g: T.Object3D, k: number, s = 1) => { g.visible = k > 0.01; g.scale.setScalar(Math.max(0.01, k * s)) }

    // ---------- the map: real coordinates, turned so that west is towards the camera ----------
    const geo = map({ center: [59.8968, 10.765], perKm: 24, near: 0.5, far: 0.3 })
    const P = (lat: number, lon: number): P2 => { const [x, z] = geo(lat, lon); return [z, -x] }
    const SPOT = { couple: [59.8988, 10.7659], venus: [59.8984, 10.7602], frame: [59.9, 10.7664], munch: [59.9011, 10.7679], dilemma: [59.8964, 10.7634], farm: [59.8922, 10.7745], skyspace: [59.8982, 10.763], restaurant: [59.8994, 10.7618], cup: [59.8948, 10.779], second: [59.8973, 10.7785], carvings: [59.89677, 10.7589], school: [59.8971, 10.7576], stop: [59.8893, 10.7692], mounds: [59.8956, 10.7689], camping: [59.898, 10.7725] } satisfies Record<string, [number, number]>
    type Mark = { pts: [number, number, number][]; slack: number } // a line [x, z, height] the ground has to follow
    const trace = (pts: [lat: number, lon: number, y: number][], slack = 0): Mark => ({ pts: pts.map(([a, b, y]) => [...P(a, b), y]), slack })
    const pad = ([a, b]: [number, number], y: number, slack: number, dx = 0, dz = 0): Mark => { const [x, z] = P(a, b); return { pts: [[x + dx, z + dz, y]], slack } }

    const coast = trace([[59.915, 10.7575, 0], [59.9062, 10.7596, 0], [59.9051, 10.7582, 0], [59.9026, 10.7577, 0], [59.9012, 10.7551, 0], [59.8992, 10.7539, 0], [59.8972, 10.7527, 0], [59.8958, 10.7527, 0], [59.8955, 10.7545, 0], [59.8925, 10.7562, 0], [59.8915, 10.7586, 0], [59.8898, 10.7575, 0], [59.8886, 10.752, 0], [59.8862, 10.752, 0], [59.8874, 10.7606, 0], [59.8863, 10.7651, 0], [59.88, 10.766, 0], [59.865, 10.765, 0]]).pts
    for (const [i, x, z] of [[12, 13.1, 10], [13, 14.8, 8.5], [15, 17.3, 1.3], [16, 21.8, 0.6]]) coast[i] = [x, z, 0] // room for the railway, and no beach outside the container port
    const line = new T.CatmullRomCurve3(([[59.9088, 10.7668, 0.2], [59.9042, 10.7668, 0.2], [59.9032, 10.7675, 0.25], [59.9021, 10.7673, 0.4], [59.9013, 10.7651, 0.65], [59.9005, 10.7617, 0.95], [59.8998, 10.7592, 1.15], [59.8991, 10.7588, 1.27], [59.8982, 10.7587, 1.4], [59.8977, 10.7598, 1.5], [59.8971, 10.7606, 1.62], [59.8955, 10.7615, 1.95], [59.8939, 10.762, 2.35], [59.8921, 10.7646, 2.95], [59.8909, 10.767, 3.5], [59.8896, 10.7688, 4], [59.8883, 10.7707, 4.05], [59.886, 10.7745, 4.05], [59.8831, 10.7821, 4.05]] as [number, number, number][]).map(([a, b, y]) => { const [x, z] = P(a, b); return v3(x, y, z) }).filter((v) => Math.hypot(v.x, v.z) < R + 2.5))
    line.arcLengthDivisions = 800
    const N = 170, spot = (k: number, off = 0, dy = 0) => { const v = line.getPointAt(Math.min(1, Math.max(0, k))), d = line.getTangentAt(Math.min(1, Math.max(0, k))), l = Math.hypot(d.x, d.z); return v3(v.x - (d.z / l) * off, v.y + dy, v.z + (d.x / l) * off) }
    /** Where on the line somebody standing at x, z would board. */
    const near = ([x, z]: P2) => { let best = 0, d = Infinity; for (let i = 0; i <= 800; i++) { const v = line.getPointAt(i / 800), e = Math.hypot(v.x - x, v.z - z); if (e < d) { d = e; best = i / 800 } } return best }
    const track: Mark = { pts: Array.from({ length: N + 1 }, (_, i) => { const v = spot(i / N, 0.2); return [v.x, v.z, v.y] }), slack: 1 }
    // Kongsveien keeps to the downhill side of the tram, but cuts the corner where the rails swing round it.
    const beside = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, i): [number, number, number] => { const v = spot(lerp(a, b, i / n), 0.76); return [v.x, v.z, v.y] }), kong: Mark = { pts: [...beside(0, 0.05, 2), [-14.5, -0.8, 0.2], [-13.65, -0.55, 0.28], [-13.05, 0.05, 0.42], ...beside(0.2, 1, 44)], slack: 0.3 }, KONG = kong.pts.map(([x, z]): P2 => [x, z])
    // Along the shore, both measured from the map: Mosseveien, the main road south, and the railway outside it.
    const SHORE = 0.28, ROAD: P2[] = [[-17.9, 1.5], [-17, 1.9], [-14.2, 3.9], [-11.7, 5.5], [-10.3, 7.3], [-9, 9.1], [-6.6, 10.45], [-3.5, 11], [-0.8, 11.1], [2.4, 10.4], [5.8, 9.2], [8.8, 7.6], [10.9, 5.7], [12.7, 3.6], [14.4, 1.2], [17, -1.3], [17.75, -2]]
    const RAIL: P2[] = [[-17.9, 2.6], [-17, 3], [-14.2, 4.95], [-11.7, 6.4], [-10.3, 8.4], [-8.8, 10], [-6.3, 11.25], [-3.4, 11.8], [-0.7, 11.95], [2.7, 11.2], [6.2, 10], [9.3, 8.3], [11.4, 6.35], [13.3, 4.3], [15.1, 1.9], [17.1, 0], [17.8, -0.65]]
    const flatMark = (pts: P2[]): Mark => ({ pts: pts.map(([x, z]) => [x, z, SHORE]), slack: 0.35 }), shoreRoad = flatMark(ROAD), shoreRail = flatMark(RAIL)
    const marks: Mark[] = [
      { pts: coast, slack: 0.1 }, track, kong,
      shoreRoad, shoreRail,
      trace([[59.905, 10.785, 0.5], [59.904, 10.776, 0.45], [59.903, 10.7705, 0.35]], 0.2), // the valley in the north
      trace([[59.9005, 10.782, 4], [59.9004, 10.774, 3.9], [59.8997, 10.7695, 4], [59.8982, 10.766, 4], [59.896, 10.7652, 4], [59.8936, 10.7662, 4], [59.8918, 10.7695, 4.1], [59.89, 10.7735, 4.1], [59.886, 10.779, 4.1]], 0.2), // the edge
      trace([[59.898, 10.783, 4.1], [59.893, 10.784, 4.1]], 1.5),
      pad(SPOT.couple, 3.7, 1.7), pad(SPOT.venus, 1.95, 0.75), pad(SPOT.frame, 3.55, 1.8, 0.7), pad(SPOT.munch, 2.4, 1.15), pad(SPOT.dilemma, 3.4, 1.1, -0.4, -0.6), pad(SPOT.farm, 4.15, 1.9), pad(SPOT.skyspace, 3.2, 1.3), pad(SPOT.restaurant, 2.85, 1.9, 0, 0.1), pad(SPOT.cup, 4.2, 3.7), pad(SPOT.second, 4.15, 1.7), pad(SPOT.carvings, 1.3, 1), pad(SPOT.school, 0.75, 0.9), pad(SPOT.mounds, 4.1, 1.5), pad([59.8967, 10.7652], 3.75, 1, 0.2, 0.2),
    ]
    const quick = new Map<Mark, Float64Array>()
    const reach = (m: Mark, x: number, z: number): [number, number] => { // distance to a line, and its height there
      let d = Infinity, y = m.pts[0][2]
      const l = quick.get(m) ?? quick.set(m, Float64Array.from(m.pts.flat())).get(m)!
      if (m.pts.length === 1) return [Math.hypot(x - m.pts[0][0], z - m.pts[0][1]), y]
      for (let i = 3; i < l.length; i += 3) { const a = l[i - 3], b = l[i - 2], p = l[i - 1], c = l[i], e = l[i + 1], q = l[i + 2], u = c - a, v = e - b, k = Math.min(1, Math.max(0, ((x - a) * u + (z - b) * v) / (u * u + v * v))), ex = a + u * k - x, ez = b + v * k - z; if (!inReach(ex, ez, d)) continue; const f = Math.hypot(ex, ez); if (f < d) { d = f; y = p + (q - p) * k } }
      return [d, y]
    }
    const landward: P2[] = [...coast.map(([x, z]): P2 => [x, z]), [60, -10], [60, -60], [-60, -60], [-60, 0]]
    const dry = (x: number, z: number) => { let yes = false; for (let i = 0, j = landward.length - 1; i < landward.length; j = i++) { const [a, b] = landward[i], [c, d] = landward[j]; if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) yes = !yes } return yes }
    /** The height of the ground: a blend of every line and level spot around it. */
    const g = known((x: number, z: number) => {
      if (!dry(x, z)) return -Math.min(0.5, 0.08 + reach(marks[0], x, z)[0] * 0.5)
      let sum = 0, all = 0
      for (const m of marks) { const [d, y] = reach(m, x, z), w = 1 / (Math.max(0, d - m.slack) + 0.05) ** 3; sum += w * y; all += w }
      // Whatever the hill wants, the tram, the road and the railway lie level.
      let h = sum / all
      for (const [m, w] of [[kong, 0.36], [track, 0.88], [shoreRoad, 0.4], [shoreRail, 0.3]] as const) { const [d, y] = reach(m, x, z); h = lerp(h, y, 1 - ramp(d, w, w + 0.4)) }
      return h
    })
    const on = ([a, b]: [number, number]): P3 => { const [x, z] = P(a, b); return [x, g(x, z), z] }
    /** A group in which old local coordinates around (x, H, z) end up at a real place. */
    const site = (x: number, z: number, where: [number, number], turn = 0) => { const o = kit.group(root, ...on(where)); o.rotation.y = turn; return kit.group(o, -x, -H, -z) }

    const water = kit.water('#2f7fa6', '#86cdd9')
    kit.island(root, { r: WIDE, top: water })
    {
      const pos: number[] = [], col: number[] = [], c = new T.Color(), grey = new T.Color(), rings = 62, seg = 210, far = R - 0.03, a = v3(), b = v3(), n = v3()
      const grid = Array.from({ length: rings + 1 }, (_, i) => Array.from({ length: seg }, (_, j) => { const r = (i / rings) ** 0.85 * far, w = (j / seg) * TAU, x = Math.cos(w) * r, z = Math.sin(w) * r; return v3(x, g(x, z), z) }))
      const tri = (p: T.Vector3, q: T.Vector3, r: T.Vector3, seed: number) => {
        if (p.y < -0.05 && q.y < -0.05 && r.y < -0.05) return
        n.crossVectors(a.subVectors(q, p), b.subVectors(r, p)).normalize()
        const y = (p.y + q.y + r.y) / 3, steep = ramp(1 - Math.abs(n.y), 0.2, 0.36), speck = dice(seed, 3)
        c.set(y < 0.12 ? '#c9bb98' : y < 0.5 ? '#a9b98a' : y > 3.6 ? '#8fbb68' : '#83b160').lerp(grey.set(speck > 0.5 ? '#918b87' : '#7f7975'), steep).multiplyScalar(0.95 + 0.1 * speck)
        for (const v of [p, q, r]) { pos.push(v.x, v.y, v.z); col.push(c.r, c.g, c.b) }
      }
      for (let i = 0; i < rings; i++) for (let j = 0; j < seg; j++) { const k = (j + 1) % seg, p = grid[i][j], q = grid[i][k], u = grid[i + 1][j], w = grid[i + 1][k]; if (i) tri(p, q, u, i * seg + j); tri(q, w, u, i * seg + j + 0.5) }
      for (let j = 0; j < seg; j++) { // the cut through the hill at the rim of the island
        const p = grid[rings][j], q = grid[rings][(j + 1) % seg]
        if (p.y < 0 && q.y < 0) continue
        const levels = [1, 0.93, 0.5, 0].map((k) => [v3(p.x, Math.max(-0.16, p.y * k - (k ? 0 : 0.16)), p.z), v3(q.x, Math.max(-0.16, q.y * k - (k ? 0 : 0.16)), q.z)])
        for (let i = 0; i < 3; i++) for (const t of [[levels[i][0], levels[i][1], levels[i + 1][0]], [levels[i][1], levels[i + 1][1], levels[i + 1][0]]]) { c.set(['#7da55c', '#8a7a68', '#8a6248'][i]).multiplyScalar(0.88 + 0.24 * dice(j, i)); for (const v of t) { pos.push(v.x, v.y, v.z); col.push(c.r, c.g, c.b) } }
      }
      kit.mesh(root, kit.colored(pos, col), '#ffffff')
    }

    // The tram line, and Kongsveien on its downhill side.
    const strip = (paint: string, a: number, b: number, dy: number) => {
      const pos: number[] = [], col: number[] = [], c = new T.Color(paint), inside = (v: T.Vector3) => Math.hypot(v.x, v.z) < R - 0.05
      for (let i = 0; i < N * 2; i++) { const k = i / N / 2, m = (i + 1) / N / 2, q = [spot(k, a, dy), spot(k, b, dy), spot(m, a, dy), spot(m, b, dy)]; if (q.every(inside)) for (const t of [0, 1, 2, 1, 3, 2]) { pos.push(q[t].x, q[t].y, q[t].z); col.push(c.r, c.g, c.b) } }
      return kit.mesh(root, kit.colored(pos, col), '#ffffff')
    }
    strip('#b3a895', -0.42, 0.4, 0.05)
    for (const s of [-0.17, 0.17]) strip('#5d5a60', s - 0.022, s + 0.022, 0.075)
    // Paths that follow the ground.
    const trail = (pts: P2[], w: number, c = '#e2d3b0', dy = 0.045) => {
      const curve = new T.CatmullRomCurve3(pts.map(([x, z]) => v3(x, 0, z))), n = Math.ceil(curve.getLength() * 5), pos: number[] = [], col: number[] = [], k = new T.Color(c)
      const edge = (i: number, s: number) => { const v = curve.getPointAt(i / n), d = curve.getTangentAt(i / n), x = v.x - d.z * s, z = v.z + d.x * s; return v3(x, Math.max(g(x, z), g(v.x, v.z) - 0.05) + dy, z) }
      for (let i = 0; i < n; i++) { const q = [edge(i, -w / 2), edge(i, w / 2), edge(i + 1, -w / 2), edge(i + 1, w / 2)]; for (const t of [0, 1, 2, 1, 3, 2]) { pos.push(q[t].x, q[t].y, q[t].z); col.push(k.r, k.g, k.b) } }
      kit.mesh(root, kit.colored(pos, col), '#ffffff')
    }
    const way = (...pts: [number, number][]) => pts.map(([a, b]) => P(a, b))
    trail(KONG, 0.52, '#8d8a8c')
    const onwards = (pts: P2[], end: 0 | 1, ...u: number[]): P2[] => { const [a, b] = end ? [pts.at(-1)!, pts.at(-2)!] : [pts[0], pts[1]], l = Math.hypot(a[0] - b[0], a[1] - b[1]); return u.map((k) => [a[0] + ((a[0] - b[0]) / l) * k, a[1] + ((a[1] - b[1]) / l) * k]) }
    trail([[-11.4, -3.5], ...way([59.9008, 10.7672], [59.9, 10.7658], [59.8997, 10.7635], [59.8999, 10.7622])], 0.36)
    const walks: P2[][] = [[...way([59.8997, 10.7635], [59.8987, 10.7634], [59.8976, 10.764], [59.8966, 10.7637], [59.8955, 10.7648], [59.895, 10.768]), [5.4, -6.4], [5.2, -9], [4.9, -11.2]], [...way([59.8976, 10.764], [59.8983, 10.7652], [59.8986, 10.767], [59.898, 10.77]), [-2, -8.1], [-1.35, -9.6], [-1.3, -11.3]]]
    for (const w of walks) trail(w, 0.36)
    trail(way([59.8989, 10.7634], [59.8988, 10.761], [59.8984, 10.7603]), 0.3)
    trail([[-7.05, -16.7], [-6.9, -13.7], [-6, -11.9], [-3.8, -11.25], [-1, -11.3], [4, -11.15], [7.2, -11.6], [9.8, -12.4], [12.4, -12], [12.95, -11.95]], 0.55, '#a9a4a0', 0.05) // Ekebergveien

    trail(ROAD, 0.62, '#8d8a8c', 0.06); trail(ROAD, 0.04, '#f4efe0', 0.075); trail(RAIL, 0.5, '#b3a895', 0.05)
    { const c = new T.CatmullRomCurve3(RAIL.map(([x, z]) => v3(x, 0, z))); for (const s of [-0.09, 0.09]) trail(Array.from({ length: 60 }, (_, i): P2 => { const v = c.getPointAt(i / 59), d = c.getTangentAt(i / 59); return [v.x - d.z * s, v.z + d.x * s] }), 0.03, '#5d5a60', 0.075) }
    // ---------- the city around ----------
    // North is to the left: down there are Bjørvika and Grønland, and in front, out in the fjord, the first of the islands.
    beyond(outskirts(kit, root, {
      from: R, to: WIDE, height: g, turn: 0.1, own: (x, z) => (g(x, z) > 3.6 ? '#8fbb68' : g(x, z) < 0.5 ? '#a9b98a' : '#83b160'),
      shores: [landward, [[-9.8, 17.2], [-7.4, 18.2], [-4, 18.9], [-1.4, 18.9], [0.4, 19.6], [0.5, 20.4], [-0.5, 21.3], [-0.9, 24], [-13, 22], [-12.4, 18.2]]],
      next: { bjorvika: [246, 291], gronland: [291, 326], islands: [170, 215] },
      roads: [
        { line: [ROAD[0], [-19.3, 0.95], [-23.5, 0.9]], width: 0.62 }, { line: [ROAD.at(-1)!, ...onwards(ROAD, 1, 1.5), [22.8, -6]], width: 0.62 },
        ...[[RAIL[0], [-19.3, 2.05], [-23.5, 2]], [RAIL.at(-1)!, ...onwards(RAIL, 1, 1.5), [23, -4.6]]].flatMap((line) => [[0, 0.5, '#b0aca0'], [-0.09, 0.035, '#8d9088'], [0.09, 0.035, '#8d9088']].map(([off, width, color]) => ({ line: line.map(([x, z], i): P2 => { const [a, b] = line[Math.max(0, i - 1)], [c, d] = line[Math.min(2, i + 1)], l = Math.hypot(c - a, d - b); return [x - ((d - b) / l) * +off, z + ((c - a) / l) * +off] }), width: +width, color: color as string }))),
        { line: [KONG[0], ...onwards(KONG, 0, 2.5, 6)], width: 0.52 }, { line: [KONG.at(-1)!, ...onwards(KONG, 1, 2, 6)], width: 0.52 },
        // The tram beside Kongsveien, out of both ends of the hill.
        ...[0, 1].flatMap((end) => { const a = N * 2 - 1, inner = Array.from({ length: a }, (_, i) => (end ? i : a - i) / N / 2).filter((k) => { const v = spot(k); return Math.hypot(v.x, v.z) < R - 0.1 }).pop()!, d = line.getTangentAt(inner), s = end ? 1 : -1
          return [[0, 0.82, '#b0aca0'], [-0.17, 0.05, '#8d9088'], [0.17, 0.05, '#8d9088']].map(([off, width, color]) => { const v = spot(inner, off as number); return { line: [0, 2.5, 6.5].map((u): P2 => [v.x + d.x * u * s, v.z + d.z * u * s]), width: width as number, color: color as string } }) }),
        { line: [[-7.05, -16.7], [-7.15, -18.4], [-6.2, -23]], width: 0.55 }, { line: [[12.95, -11.95], [14.6, -12.1], [18.6, -14.8]], width: 0.55 },
      ],
      green: [[2, -19.6, 3], [8, -18.6, 2.4], [-6, 19.8, 3]],
      keep: [[-19.8, 3.6, 1.2], [-17.4, -10.2, 1.4], [-6.4, 19.6, 0.8]],
    }))
    { const { opera, plaza } = landmarks(kit, root); opera(-20.2, 3.7, 0, 0.3); plaza(-17.4, -10.4, 0.2, g(-17.4, -10.4)); for (const [x, z, turn] of [[-7, 19.2, 0.4], [-5.2, 19.8, 0.9], [-3, 19.6, 0.1]]) kit.house(root, PALE.wall, x, z, { y: 0.12, turn, w: 0.55, d: 0.65, h: 0.4, roof: PALE.dark, door: false }) }
    // Villas with gardens fill the ridge at both ends of the plain.
    const villas: P2[] = []
    for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) villas.push([-8.3 + i * 1.2 + 0.4 * dice(i, j), -12.75 - j * 1.35 - 0.3 * dice(j, i)])
    for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) villas.push([10.7 + i * 1.25 + 0.35 * dice(i, j + 5), -4.6 - j * 1.4 - 0.3 * dice(j, i + 5)])
    const built = villas.filter(([x, z]) => Math.hypot(x, z) < R - 1 && g(x, z) > 3.4 && reach(track, x, z)[0] > 1.6 && Math.hypot(x - 9.5, z + 9.9) > 2.1 && Math.hypot(x - 11.8, z + 10.4) > 1.5 && Math.abs(z + 12.1) > 0.6 && (x > 0 || Math.abs(x + 6.95) > 0.75))
    /** A stone wall under a house where the ground falls away. */
    const footing = (x: number, z: number, w: number, d: number, turn: number) => { const o = kit.group(root, x, g(x, z), z), low = Math.min(...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => g(x + (a * w * Math.cos(turn) + b * d * Math.sin(turn)) / 2, z + (b * d * Math.cos(turn) - a * w * Math.sin(turn)) / 2))) - g(x, z); o.rotation.y = turn; if (low < -0.06) kit.box(o, '#9a948c', w, 0.08 - low, d, 0, low - 0.06, 0) }
    built.forEach(([x, z], i) => footing(x, z, 0.6, 0.7, 0.2 + 1.5 * dice(i, 2)))
    built.forEach(([x, z], i) => kit.house(root, ['#f2ead6', '#e6c987', '#c96a4a', '#8fb0a0', '#ffffff', '#b5532f'][i % 6], x, z, { w: 0.6, d: 0.7, h: 0.42, y: g(x, z), turn: 0.2 + 1.5 * dice(i, 2), roof: ['#5a4a4a', '#8a5648', '#4d5560'][i % 3], chimney: i % 2 === 0 }))

    // Woods, but not on top of anything that wants to be seen.
    const keep = ([['couple', 1.9, 0.9], ['venus', 1.2, 0.7], ['frame', 1.9, 0.7], ['munch', 2.3, 0.4], ['dilemma', 1.9, 0.4], ['farm', 3, 0.3], ['skyspace', 1.8, 0.7], ['restaurant', 2.6, 0.8], ['cup', 4.3, 0], ['second', 2.4, 0], ['carvings', 2.4, 1], ['school', 1.6, 0.6], ['stop', 2.8, 0], ['mounds', 1.7, 0.2], ['camping', 1.7, 0]] as const).map(([id, r, front]) => { const [x, z] = P(...SPOT[id]); return [x, z + front, r] }).concat(built.map(([x, z]) => [x, z, 0.62]), [[0.9, 0.1, 1.5], [0, -15.6, 1.6], [-13.75, 0.35, 0.8], [-12.9, 2, 0.8], [-12.15, 3.6, 0.8]], walks.flatMap((w) => new T.CatmullRomCurve3(w.map(([x, z]) => v3(x, 0, z))).getSpacedPoints(40).map((v) => [v.x, v.z, 0.55])))
    const crowded = (x: number, z: number) => (x > 0.5 && z < -8.2) || (x < -11.3 && z < -3.5) || Math.hypot(x, z) > R - 0.5 || g(x, z) < 0.35 || reach(shoreRoad, x, z)[0] < 0.75 || reach(shoreRail, x, z)[0] < 0.6 || reach(track, x, z)[0] < 1.35 || (x > 2 && x < 7.5 && z > 2 && z < 8.5) || keep.some(([a, b, r]) => Math.hypot(x - a, z - b) < r) || (x > -9.5 && x < 0 && z > 4.4) || (x > -1 && x < 4.6 && z > 0.6 && z < 7)
    kit.forest(root, -3, -2, 8.5, 110, { height: g, skip: crowded, size: 1, seed: 3 })
    kit.forest(root, 6, 0, 7, 90, { height: g, skip: crowded, size: 1, seed: 11 })
    kit.forest(root, 0, -2, 12, 30, { height: g, skip: crowded, size: 1.1, seed: 8, kind: kit.tree })
    kit.forest(root, 5, 6, 9, 60, { height: g, skip: crowded, size: 0.85, seed: 5 })
    kit.forest(root, 0, 0, R, 120, { height: g, skip: (x, z) => crowded(x, z) || Math.hypot(x, z) < 12.5, size: 0.85, seed: 6 })
    for (const [x, z, h] of [[-3, 0.4, 1.7], [-0.6, 0.2, 2], [2.9, 1.2, 1.8]]) pine(kit, root, x, z, h, g(x, z))
    // Burial mounds from the Iron Age.
    { const [mx, my, mz] = on(SPOT.mounds); for (const [x, z, r] of [[mx, mz, 0.62], [mx - 1.25, mz + 0.4, 0.5], [mx + 0.9, mz + 0.9, 0.42]]) { kit.ball(root, '#9cc474', r, x, my - 0.05, z, r * 0.42); for (let i = 0; i < 11; i++) { const a = (i / 11) * TAU; kit.ball(root, '#a8a39c', 0.06, x + Math.cos(a) * r * 1.04, my + 0.02, z + Math.sin(a) * r * 1.04) } } }
    // Ekeberg camping, behind the sculpture park.
    { const [cx, cy, cz] = on(SPOT.camping); for (const [x, z, c] of [[-0.9, 0.3, '#e9b23b'], [0, 0.5, '#d8573c'], [0.9, 0.2, '#3b7ea1'], [-0.4, -0.7, '#fffaf0'], [0.6, -0.8, '#5fa08a']] as const) { kit.cone(root, c, 0.4, 0.48, cx + x, cy, cz + z, 4); kit.box(root, '#4a3a34', 0.13, 0.22, 0.02, cx + x + 0.05, cy, cz + z + 0.27) } }
    // Gamlebyen, the old town, below the ridge in the north.
    ;([[-13.75, 0.4, 0.8, 0.6, 0.1], [-12.9, 2, 0.85, 0.7, 0.35], [-12.15, 3.6, 0.7, 0.6, 0.45], [-14.4, -3.9, 0.7, 0.9, 0.1], [-13.8, -6, 0.9, 1.0, 0.15], [-12.5, -6, 0.75, 0.8, 0.15], [-13.5, -7.4, 0.8, 0.9, 0.2], [-12.2, -7.5, 0.7, 0.75, 0.2], [-13, -8.9, 0.85, 1.0, 0.25], [-11.8, -9, 0.7, 0.7, 0.25], [-12.2, -10.4, 0.8, 0.8, 0.3], [-15, -5.2, 0.7, 0.75, 0.1], [-14.9, -6.8, 0.7, 0.85, 0.15], [-11.2, -11.9, 0.8, 0.7, 0.35]] as const).forEach(([x, z, w, h, t], i) => kit.block(root, ['#d9a27a', '#e8d9b8', '#c98a72', '#f0e6d2', '#d8c08c', '#b9694c'][i % 6], w, h + 0.12, 0.62, x, z, { y: g(x, z) - 0.12, turn: t }))
    for (const [x, z] of [[-14.6, 0.9], [-14.1, 2.2], [-15.6, 0], [-15.4, 1.6], [-13.2, 3.4]] as P2[]) kit.tree(root, x, z, 0.8, g(x, z)) // the Medieval Park
    // The old sailors' school: long, pale, with a tower, looking out over the harbour.
    const [scx, scy, scz] = on(SPOT.school), school = kit.live(root, scx, scy, scz); school.rotation.y = -0.1; kit.box(school, '#a8a39c', 1.94, 0.36, 0.64, 0, -0.35, 0)
    kit.block(school, '#e9dcc0', 1.9, 0.62, 0.6, 0, 0, { roof: '#8a5648' }); kit.block(school, '#e9dcc0', 0.46, 1.05, 0.5, 0, 0.08, { roof: '#5f7f74' }); kit.cone(school, '#5f7f74', 0.36, 0.3, 0, 1.1, 0.08, 4).rotation.y = Math.PI / 4
    // Today’s shore: homes on Sørenga, and the working harbour under the hill. All of it leaves when the Stone Age sea comes in.
    const today = kit.live(root), Q = 0.24, wharf = '#cfcabd'
    const plate = (pts: P2[], y = Q) => { kit.area(today, wharf, pts, { y: -0.05, h: y + 0.05, soft: false }); pts.forEach(([x, z], i) => { const [u, v] = pts[(i + 1) % pts.length]; kit.rod(today, '#f1eee5', [x, y, z], [u, y, v], 0.035) }) }
    plate([[-12.9, 9.5], [-12.2, 8.7], [-8.5, 11.8], [-7.5, 13.1], [-8.8, 13.5]])
    for (const [i, c] of ['#b9694c', '#f2ead6', '#8c999f', '#d9a77f', '#efe9dc'].entries()) kit.block(today, c, 0.72, 0.8 + 0.15 * (i % 2), 0.52, -11.95 + i * 0.77, 9.55 + i * 0.7, { y: Q, turn: -0.74 })
    kit.area(today, '#b98f62', [[-8.77, 13.49], [-7.5, 13.1], [-7.27, 13.85], [-8.54, 14.24]], { y: 0, h: 0.1, soft: false }); kit.area(today, kit.water('#4fb4cc', '#b8ecf0'), [[-8.56, 13.59], [-7.62, 13.3], [-7.47, 13.76], [-8.42, 14.05]], { y: 0, h: 0.12, soft: false }) // the sea bath
    { const o = kit.group(today, -12.55, 0, 7.95); o.rotation.y = -1.8; kit.box(o, '#c9c1b3', 2.2, 0.06, 0.34, 0, Q, 0); for (const s of [-1, 1]) kit.rod(o, '#8a9aa3', [-1.1, Q + 0.2, s * 0.16], [1.1, Q + 0.2, s * 0.16], 0.014) } // and the bridge to it all
    plate([[-5.2, 11.95], [-0.8, 13.45], [2.2, 13.45], [9.6, 9.75], [10.3, 8.55], [9.3, 8.7], [6.3, 10.4], [2.8, 11.6], [-0.7, 12.35], [-3.4, 12.2]])
    plate([[13, 6.6], [13, 10.5], [15, 8.8], [16.1, 6.5], [16.5, 4.2], [15.6, 2.6], [14.2, 4.6]])
    const boxes20 = (x: number, z: number, turn: number, cols: number, rows: number, seed: number) => { const o = kit.group(today, x, Q, z); o.rotation.y = turn; for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) for (let k = 0; k < 1 + Math.floor(dice(i + seed, j) * 3); k++) kit.box(o, ['#c8432f', '#3b7ea1', '#e9b23b', '#5b9a63', '#e8e4da', '#d9773c'][Math.floor(dice(i * 3 + k + seed, j * 5 + k) * 6)], 0.5, 0.19, 0.2, i * 0.56, k * 0.195, j * 0.27) }
    boxes20(13.45, 7.3, 0.1, 4, 4, 1); boxes20(14.5, 4.9, 0.3, 3, 3, 5); boxes20(4.4, 11.2, 0.47, 5, 2, 9)
    const crane = (x: number, z: number, turn: number, c: string) => { const o = kit.group(today, x, Q, z); o.rotation.y = turn; for (const u of [-0.32, 0.32]) for (const v of [-0.28, 0.28]) kit.rod(o, c, [u, 0, v], [u * 0.8, 1.25, v], 0.035); kit.box(o, c, 0.75, 0.08, 0.66, 0, 1.2, 0); kit.box(o, c, 0.12, 0.1, 2.3, 0, 1.3, 0.55); kit.rod(o, c, [0, 1.3, 0], [0, 1.95, 0], 0.035); kit.rod(o, c, [0, 1.95, 0], [0, 1.4, 1.6], 0.018); kit.rod(o, c, [0, 1.95, 0], [0, 1.4, -0.55], 0.018); kit.box(o, '#f4f1ea', 0.2, 0.17, 0.2, 0, 1.12, 0.5); kit.rod(o, '#33394a', [0, 1.3, 1.25], [0, 0.75, 1.25], 0.01); kit.box(o, '#3b7ea1', 0.5, 0.19, 0.2, 0, 0.56, 1.25) }
    crane(6.6, 11.05, 0.47, '#d9562f'); crane(13.35, 9.3, -0.9, '#3b6fa1')
    for (const [x, z] of [[-1.9, 12.75], [-1.35, 12.85], [-0.8, 12.95]]) { kit.disk(today, '#e9e4d8', 0.24, 0.8, x, Q, z); kit.cone(today, '#b9b2a6', 0.25, 0.12, x, Q + 0.8, z, 20) }
    kit.house(today, '#b9b2a6', 1, 12.55, { w: 0.75, d: 1.7, h: 0.4, pitch: 0.2, y: Q, turn: 1.57, chimney: false, door: false }); kit.house(today, '#8fa3ad', 8.7, 9.6, { w: 0.6, d: 1.1, h: 0.38, pitch: 0.2, y: Q, turn: 2.05, chimney: false, door: false })
    { const o = kit.group(today, 6.9, 0, 12.2); o.rotation.y = 0.47; const hull = kit.boat(o, 0, 0, { color: '#2f4a6b', len: 3.6, cabin: '' }); kit.box(hull, '#b5402f', 3.1, 0.06, 1.16, -0.25, -0.06, 0); kit.box(hull, '#f7f4ec', 0.4, 0.7, 0.85, -1.4, 0.4, 0); kit.box(hull, kit.window, 0.42, 0.12, 0.8, -1.4, 0.88, 0); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 1 + Math.floor(dice(i, j + 3) * 2.4); k++) kit.box(hull, ['#c8432f', '#e9b23b', '#5b9a63', '#e8e4da', '#3b7ea1'][Math.floor(dice(i + k * 3, j) * 5)], 0.5, 0.19, 0.2, -0.8 + i * 0.54, 0.4 + k * 0.195, -0.36 + j * 0.24) } // a container ship alongside
    // Traffic along the shore.
    const shoreline = { road: new T.CatmullRomCurve3(ROAD.map(([x, z]) => v3(x, 0, z))), rail: new T.CatmullRomCurve3(RAIL.map(([x, z]) => v3(x, 0, z))) }
    const along = (o: T.Object3D, c: T.Curve<T.Vector3>, k: number, off: number, back: boolean, y: number) => { const u = Math.min(0.999, Math.max(0.001, back ? 1 - k : k)), v = c.getPointAt(u), d = c.getTangentAt(u), s = back ? -1 : 1; o.position.set(v.x - d.z * off * s, y, v.z + d.x * off * s); o.rotation.y = Math.atan2(-d.z * s, d.x * s) }
    const cars = ['#e4553d', '#f7f6f2', '#36506e', '#e9b23b', '#5b9a63', '#8a5a9e'].map((c, i) => ({ o: kit.car(today, c), i }))
    const train = [0, 1, 2].map((i) => { return carries(vehicles.railcar(kit, kit.live(today), 'vy', { len: 1.07, h: 0.33, w: 0.3, nose: (i - 1) as -1 | 0 | 1, to: 'RE20 Malmö C' }), 'gothenburg') })
    every((t) => {
      cars.forEach(({ o, i }) => { const k = (t * 0.026 + i * 0.31) % 1; along(o, shoreline.road, k, 0.15, i % 2 === 1, SHORE + 0.07); o.scale.setScalar(0.72 * Math.max(0.01, Math.min(1, k * 30, (1 - k) * 30))) })
      const run = (t / 26) % 1.5; train.forEach((o, i) => { const k = run + (i - 1) * 0.0265; o.visible = k > 0.012 && k < 0.985; along(o, shoreline.rail, k, 0, false, SHORE + 0.06) })
    })
    // Out on the fjord: Hovedøya and Bleikøya, at the edge of the map.
    const SEA = 14.4
    for (const [x, z, r] of [[0.8, 16, 1.1], [7.3, 14, 1]]) { kit.ball(root, '#8f8a84', r, x, -0.05, z, 0.22, r * 0.7); kit.ball(root, '#8fbb68', r * 0.8, x, 0.02, z, 0.24, r * 0.52); kit.spruce(root, x - 0.4, z, 0.75, 0.2); kit.spruce(root, x + 0.35, z + 0.1, 0.55, 0.2) }
    kit.house(root, '#c8432f', 7.35, 14.1, { w: 0.32, d: 0.36, h: 0.26, y: 0.2, chimney: false })
    const dinghy = kit.boat(root, -3.6, 15, { color: '#ffffff', len: 0.9, cabin: '', turn: 0.4 }); kit.rod(dinghy, '#8a6a4a', [0, 0, 0], [0, 1.1, 0], 0.018); kit.cut(dinghy, '#fffaf0', [[0.03, 0.16], [0.42, 0.16], [0.03, 1.05]], 0.012); kit.cut(dinghy, '#d8573c', [[-0.03, 0.16], [-0.3, 0.16], [-0.03, 0.85]], 0.012)

    // ---------- The Couple ----------
    const grove = site(-6.2, -3.2, SPOT.couple)
    pine(kit, grove, -7.55, -3.9, 3.4, H); pine(kit, grove, -4.85, -3.8, 3.2, H)
    kit.rod(grove, '#4c5560', [-7.5, H + 2.75, -3.85], [-4.9, H + 2.75, -3.75], 0.016)
    const hang = kit.live(grove, -6.2, H + 2.75, -3.78), pair = kit.live(hang), shine = silver()
    kit.rod(pair, '#4c5560', [0, 0, 0], [0, -0.2, 0], 0.014)
    const bodies = kit.group(pair, 0, -0.12, 0); bodies.scale.setScalar(1.35); couple(kit, bodies, shine)
    const fans = [0, 1].map((i) => { const p = kit.person(grove, 0, H, 0, { coat: i ? '#e9b23b' : '#c8432f', trousers: i ? '#5a3f6e' : '#3a4660', hair: i ? '#2b2024' : '#e0b04a', size: 1.35 }), hat = [kit.live(p.head), kit.live(p.head)]; kit.disk(hat[0], '#24304a', 0.13, 0.02, 0, 0.13, 0); kit.disk(hat[0], '#24304a', 0.075, 0.12, 0, 0.13, 0); kit.ball(hat[1], '#e2589a', 0.095, 0, 0.1, -0.01, 0.08); kit.ball(hat[1], '#ffffff', 0.035, 0, 0.2, 0); return { p, hat, s: i ? 1 : -1 } })
    secret('couple', hang, {
      seconds: 8.5,
      cues: [[1.7, () => sound.tune('64 67', { bpm: 260, voice: 'wood' })], [2.5, () => sound.tune('60:1.5 64:1.5 67:1.5 72:1.5 71:1.5 67:1.5 64:1.5 67:1.5 72:3', { bpm: 250, voice: 'glass' })], [4, () => sparks.burst(at(hang, 0, -0.9, 0.3), { n: 22, colors: ['#ffffff', '#dbe8f2', '#ffd1e0'], up: 0.8, gravity: 0.5 })], [6.3, () => { sound.note(43, { voice: 'wood', vol: 0.2 }); sound.note(47, { voice: 'wood', vol: 0.2, delay: 0.08 }) }], [7, () => sound.glide(500, 760, { dur: 0.25 })]],
      play(t) {
        pair.rotation.y = TAU * 3 * ramp(t, 2.2, 6.4)
        const up = hold(t, 2.4, 3.6, 5.3, 6.3), spin = TAU * 3 * ramp(t, 2.2, 6.4)
        fans.forEach(({ p, hat, s }) => {
          const come = ramp(t, 0, 1.6), hug = ramp(t, 2, 2.4) * (1 - ramp(t, 6.4, 6.8)), go = ramp(t, 7, 8.4), d = lerp(lerp(2, 0.42, come), 0.13, hug) + go * 1.7, a = spin * (up > 0 || t > 2.2 ? 1 : 0)
          p.g.visible = t > 0.02 && t < 8.45
          p.g.position.set(-6.2 + Math.cos(a) * s * d, H + up * 0.62, -2.35 - Math.sin(a) * s * d)
          p.g.rotation.y = a - s * (Math.PI / 2) * (1 - go) * lerp(1, 0.15, hold(t, 1.4, 1.6, 1.9, 2.1)) + s * (Math.PI / 2) * go
          p.g.rotation.z = 0.2 * Math.sin(t * 9) * hold(t, 6.3, 6.5, 7, 7.3)
          p.head.rotation.x = -0.6 * hold(t, 1.3, 1.6, 2, 2.3)
          p.walk(t * 11, 0.7 * (hold(t, 0, 0.1, 1.5, 1.7) + hold(t, 7, 7.1, 8.3, 8.5)))
          if (hug > 0) { p.armL.rotation.x = p.armR.rotation.x = -1.4 * hug; p.legL.rotation.x = 0.25 * up * Math.sin(t * 5); p.legR.rotation.x = -p.legL.rotation.x }
          const swap = t > 4.4 // they come down wearing each other's hats
          hat[0].visible = (s < 0) !== swap; hat[1].visible = (s > 0) !== swap
        })
      },
      idle(t) { pair.rotation.y = 0.5 * Math.sin(t * 0.5) },
      focus: 0.25, look: [0, -0.6, 0.8], photo: 4.3,
    })

    // ---------- Venus with drawers ----------
    const venus = kit.live(root, ...on(SPOT.venus)), bronze = '#7d9c8a', dark = '#557266', knob = '#e8c56a'
    venus.rotation.y = 0.1
    kit.box(venus, '#b9b2a6', 0.9, 0.22, 0.7); kit.box(venus, '#cfc8ba', 0.78, 0.06, 0.58, 0, 0.22, 0)
    const V = kit.group(venus, 0, 0.28, 0)
    kit.lathe(V, bronze, [[0, 0], [0.3, 0], [0.27, 0.2], [0.24, 0.5], [0.27, 0.74], [0.25, 0.86], [0.18, 1], [0.17, 1.1], [0.21, 1.26], [0.24, 1.38], [0.2, 1.48], [0.08, 1.55], [0.07, 1.62], [0, 1.64]])
    for (let i = 0; i < 6; i++) kit.tube(V, dark, [[-0.24 + i * 0.09, 0.02, 0.22], [-0.2 + i * 0.075, 0.35, 0.235], [-0.2 + i * 0.08, 0.72, 0.2]], 0.018)
    for (const s of [-1, 1]) { kit.ball(V, bronze, 0.085, s * 0.23, 1.4, 0); kit.rod(V, bronze, [s * 0.23, 1.4, 0], [s * 0.28, 1.24, 0.02], 0.055) }
    kit.ball(V, bronze, 0.15, 0, 1.76, 0, 0.18, 0.16); kit.ball(V, dark, 0.16, 0, 1.83, -0.04, 0.14, 0.15); kit.ball(V, dark, 0.075, 0, 1.84, -0.2); for (const s of [-1, 1]) kit.ball(V, '#2f4640', 0.014, s * 0.05, 1.75, 0.145)
    const things: ((g: T.Object3D) => void)[] = [
      (g) => { kit.disk(g, '#f3efe2', 0.14, 0.03).rotation.x = Math.PI / 2; kit.ring(g, '#e2b04a', 0.14, 0.022, 0, 0, 0.02); kit.rod(g, '#2b2430', [0, 0, 0.04], [0, 0.09, 0.04], 0.01); kit.rod(g, '#2b2430', [0, 0, 0.04], [0.06, -0.03, 0.04], 0.01); kit.ball(g, '#f3efe2', 0.08, 0.05, -0.17, 0, 0.11, 0.02) },
      (g) => { kit.ball(g, '#e4442e', 0.1, 0, 0, 0, 0.06, 0.07); for (const s of [-1, 1]) { kit.ball(g, '#e4442e', 0.06, s * 0.14, 0.12, 0.03, 0.045, 0.03); kit.rod(g, '#e4442e', [s * 0.07, 0.02, 0], [s * 0.14, 0.12, 0.03], 0.018); kit.rod(g, '#e4442e', [0, 0.03, 0.02], [s * 0.07, 0.2, 0.05], 0.007) } kit.ball(g, '#c8372d', 0.07, 0, -0.1, 0, 0.09, 0.045) },
      (g) => { for (const s of [-1, 1]) { const w = kit.ball(g, s < 0 ? '#5fb7e8' : '#7fd0f2', 0.13, s * 0.11, 0.05, 0, 0.09, 0.012); w.rotation.z = s * 0.5; kit.ball(g, '#f6b73c', 0.06, s * 0.08, -0.06, 0, 0.05, 0.012) } kit.ball(g, '#2b2430', 0.022, 0, 0, 0.01, 0.1) },
      (g) => { kit.ball(g, '#fffaf0', 0.1, 0, 0, 0, 0.13) },
    ]
    const boxes = [[0, 0.98, 0.2, 0.25, 0.12], [-0.095, 1.29, 0.2, 0.16, 0.12], [0.095, 1.29, 0.2, 0.16, 0.12], [-0.06, 0.52, 0.22, 0.22, 0.13], [0, 1.86, 0.13, 0.15, 0.075]].map(([x, y, z, w, h], i) => {
      const g = kit.live(V, x, y, z), d = 0.2
      kit.box(g, '#a9c4ae', w, h, 0.03); kit.box(g, dark, w - 0.03, 0.02, d, 0, 0.01, -d / 2); for (const s of [-1, 1]) kit.box(g, dark, 0.015, h - 0.03, d, s * (w / 2 - 0.02), 0.01, -d / 2)
      kit.ball(g, knob, 0.024, 0, h / 2, 0.03)
      const inside = kit.live(V, x, y, z); things[i]?.(inside)
      return { g, inside, x, y, z, h }
    })
    const squirrel = kit.live(V), fur = '#b5562a'; kit.ball(squirrel, fur, 0.075, 0, 0.08, 0, 0.09); kit.ball(squirrel, fur, 0.06, 0, 0.2, 0.03); for (const s of [-1, 1]) { kit.cone(squirrel, fur, 0.018, 0.06, s * 0.035, 0.24, 0.02, 6); kit.ball(squirrel, '#1f1a20', 0.011, s * 0.026, 0.21, 0.083) } kit.tube(squirrel, '#c96a35', [[0, 0.04, -0.06], [0.05, 0.14, -0.15], [0.05, 0.28, -0.14], [0.12, 0.34, -0.17]], 0.05); kit.ball(squirrel, '#8a5a30', 0.03, 0, 0.12, 0.09)
    const openAt = [0.4, 1.3, 2.2, 3.1, 4.3], shutAt = (i: number) => 6.3 + (4 - i) * 0.22
    secret('drawers', venus, {
      seconds: 8.6,
      cues: [...openAt.map((s, i): [number, () => void] => [s, () => { sound.hiss({ from: 500, to: 1300, dur: 0.25, vol: 0.12 }); sound.note(60 + i * 3, { delay: 0.2, voice: i === 4 ? 'glass' : 'wood', vol: 0.12 }) }]), [1.5, () => sound.tune('84 80 84 80', { bpm: 420, voice: 'wood', vol: 0.05 })], [3.9, () => { sound.glide(900, 300, { dur: 0.2 }); sparks.burst(at(venus, 0.1, 0.25, 0.8), { n: 14, colors: ['#ffd24a', '#fffaf0'], up: 0.8 }) }], [5.2, () => sound.tune('88 91 88', { bpm: 520, voice: 'wood', vol: 0.07 })], ...[4, 3, 2, 1, 0].map((i): [number, () => void] => [shutAt(i), () => sound.note(48 - i * 2, { voice: 'wood', vol: 0.2, dur: 0.12 })])],
      play(t) {
        boxes.forEach(({ g, inside, x, y, z, h }, i) => {
          const o = pop(part(t, openAt[i], openAt[i] + 0.35)) * (t > openAt[i] ? 1 : 0) * (1 - part(t, shutAt(i), shutAt(i) + 0.12)), k = ramp(t, openAt[i] + 0.25, openAt[i] + 0.9)
          g.position.z = z + 0.18 * o
          if (i > 3) return
          const u = t - openAt[i] - 0.3, out = 1 - ramp(t, 5.9, 6.3)
          size(inside, k * (i === 3 ? 1 - ramp(t, 3.85, 3.95) : out), 1.15)
          // The watch melts over the edge, the lobster waves, the butterfly leaves, the egg rolls out.
          if (i === 0) { inside.position.set(x, y + h * 0.4 - 0.06 * k, z + 0.24); inside.scale.y *= 1 + 0.45 * ramp(u, 0.4, 3) }
          if (i === 1) { inside.position.set(x - 0.32 * k, y + 0.22 * k, z + 0.22); inside.rotation.z = 0.35 * Math.sin(t * 9) }
          if (i === 2) { inside.position.set(x + (0.42 + 0.14 * Math.sin(t * 2.3)) * k, y + 0.2 + 0.35 * k + 0.1 * Math.sin(t * 5), z + 0.3); inside.scale.x *= 0.35 + 0.65 * Math.abs(Math.sin(t * 14)) }
          if (i === 3) { const f = part(t, 3.55, 3.9); inside.position.set(x, y + 0.2 - 0.85 * f * f, z + 0.18 + 0.25 * k + 0.12 * f) }
        })
        const s = hold(t, 4.5, 4.9, 8, 8.4); size(squirrel, s, 1.5)
        const jump = ramp(t, 5.8, 6.2)
        squirrel.position.set(0, lerp(1.88, 1.96, jump) + 0.22 * hop(t, 5.8, 6.2) + 0.03 * Math.abs(Math.sin(t * 9)) * jump, lerp(0.22, 0.02, jump)); squirrel.rotation.y = 0.8 * Math.sin(t * 5) * hold(t, 4.9, 5, 5.6, 5.8)
      },
      focus: 0.18, look: [0, 2.55, 0], photo: 5.2,
    })

    // ---------- Abramović's frame ----------
    const frame = kit.live(root, ...on(SPOT.frame)), steel = '#59616b', square = kit.live(frame)
    frame.rotation.y = -0.45 // north-west, to the bay in the painting
    for (const s of [-1, 1]) kit.box(square, steel, 0.09, 1.55, 0.12, s * 0.62, 0, 0)
    for (const y of [0.42, 1.5]) kit.box(square, steel, 1.33, 0.09, 0.12, 0, y, 0)
    const crowd = ([['#c8432f', '#3a4660', '#e0b04a', 1.6], ['#3b7ea1', '#2b2430', '#2b2024', 1.75], ['#8a5a9e', '#5a5a60', '#d9d5cf', 1.55], ['#f2c230', '#3b7ea1', '#8a4a2a', 1.05]] as const).map(([coat, trousers, hair, s], i) => { const p = kit.person(frame, 0, 0, 0, { coat, trousers, hair, size: s }), mouth = kit.live(p.head, 0, 0.035, 0.078); kit.ball(mouth, '#4a1420', 0.026, 0, 0, 0, 0.034, 0.012); return { p, mouth, home: 1.1 + i * 0.42, s } })
    const roar = [1.1, 2.8, 4.5, 6.4], waves = Array.from({ length: 9 }, () => { const g = kit.live(frame, 0, 1.05, 0); kit.ring(g, kit.lit('#ffe9b8'), 0.4, 0.022); return g })
    const birds = [0, 1, 2].map((i) => ({ g: kit.gull(root, 0, 0, 0, 1.5), i }))
    secret('frame', frame, {
      seconds: 10,
      cues: [...roar.slice(0, 3).map((s, i): [number, () => void] => [s, () => { sound.glide([620, 330, 780][i], [980, 420, 1300][i], { dur: 0.7, vol: 0.09, type: 'triangle' }); sound.glide([615, 326, 772][i], [900, 400, 1200][i], { dur: 0.75, vol: 0.05, type: 'sawtooth' }) }]), [5.7, () => sound.hiss({ from: 700, to: 2000, dur: 0.6, vol: 0.08 })], [6.4, () => { sound.glide(500, 1900, { dur: 1.7, vol: 0.13, type: 'sawtooth' }); sound.glide(300, 1100, { dur: 1.7, vol: 0.1, type: 'triangle' }); sound.hiss({ from: 900, to: 3800, dur: 1.7, vol: 0.18 }) }], ...[6.5, 6.9, 7.3].map((s): [number, () => void] => [s, () => sparks.burst(at(frame, 0, 1.2, 0.2), { n: 22, colors: ['#8fbb68', '#e2a63c', '#d8573c'], speed: 3, up: 1.6 })]), [8.9, () => sound.tune('72 76', { bpm: 300, voice: 'wood' })]],
      play(t) {
        const big = hold(t, 6.4, 6.6, 7.9, 8.2)
        crowd.forEach(({ p, mouth, home, s }, i) => {
          const a = roar[i] - 0.75, on = hold(t, a, a + 0.55, roar[i] + (i === 3 ? 1.8 : 0.8), roar[i] + (i === 3 ? 2.5 : 1.3)), yell = hold(t, roar[i], roar[i] + 0.12, roar[i] + (i === 3 ? 1.6 : 0.65), roar[i] + (i === 3 ? 1.8 : 0.85))
          const blown = i < 3 ? big : 0
          p.g.position.set(lerp(home, 0, on) + blown * 0.25, (i === 3 ? 0.42 * on : 0) + 0.05 * Math.abs(Math.sin(t * 12)) * (on > 0.02 && on < 0.98 ? 1 : 0), lerp(-0.42, -0.2, on) - 0.2 * blown)
          p.g.rotation.set(-0.12 * yell - 0.75 * blown, lerp(-0.5, 0, on), -0.2 * blown)
          p.g.scale.setScalar(s * (1 + 0.1 * yell))
          p.head.rotation.x = -0.35 * yell; mouth.scale.setScalar(0.25 + 1.5 * yell)
          p.armL.rotation.set(0, 0, -2.5 * yell - blown * 2); p.armR.rotation.set(0, 0, 2.5 * yell + blown * 2)
          if (blown > 0.1) p.legL.rotation.x = p.legR.rotation.x = -0.5 * blown; else p.legL.rotation.x = p.legR.rotation.x = 0
        })
        square.rotation.z = 0.05 * Math.sin(t * 45) * big
        waves.forEach((w, i) => { const from = i < 6 ? roar[Math.floor(i / 2)] + (i % 2) * 0.3 : 6.4 + (i - 6) * 0.45, k = part(t, from, from + 1.1), far = i < 6 ? 1.6 : 3; w.visible = k > 0 && k < 1; w.position.z = 0.1 + k * far; w.scale.setScalar(0.4 + k * far * (i < 6 ? 0.6 : 0.9)) })
        birds.forEach(({ g, i }) => { const k = part(t, 5 + i * 0.12, 9.4), knock = ramp(t, 6.5, 7.6); g.visible = k > 0 && k < 1; g.position.copy(at(frame, lerp(-3.4, 1.2, k) - i * 0.6, 1.9 + i * 0.32 + knock * 1.4, 1.4 + knock * 2 + i * 0.2)); g.rotation.set(knock * TAU * 2 * (t < 7.7 ? 1 : 0), 0, 0); g.flap(t * 14) })
      },
      focus: 0.21, look: [0.35, 1.6, 0.4], photo: 6.9,
    })

    // ---------- Dilemma ----------
    const [DX, DY, DZ] = on(SPOT.dilemma), board = kit.live(root, DX, DY, DZ), plank = kit.live(board, 0, 0.95, -0.55)
    board.rotation.y = -0.1
    for (const s of [-1, 1]) { kit.rod(board, '#c9d2d8', [s * 0.17, 0, -0.75], [s * 0.17, 1.5, -0.5], 0.022); kit.rod(board, '#c9d2d8', [s * 0.17, 0, 0.05], [s * 0.17, 0.95, -0.1], 0.03); kit.tube(board, '#c9d2d8', [[s * 0.17, 1.5, -0.5], [s * 0.17, 1.48, -0.2], [s * 0.17, 1.3, 0.05], [s * 0.17, 0.98, 0.08]], 0.02) }
    for (let i = 0; i < 4; i++) kit.rod(board, '#c9d2d8', [-0.17, 0.2 + i * 0.22, -0.72 + i * 0.037], [0.17, 0.2 + i * 0.22, -0.72 + i * 0.037], 0.018)
    kit.box(plank, '#e9eef0', 0.36, 0.05, 2.1, 0, 0, 1.05); kit.box(plank, '#4aa3cf', 0.37, 0.052, 0.4, 0, 0.002, 1.9)
    const metal = '#96682f', boy = kit.person(plank, 0, 0.05, 1.8, { coat: metal, trousers: '#6f4a20', skin: '#b07c3c', hair: '#6f4a20', size: 1.35 })
    const diver = kit.gull(root, 0, 0, 0, 2.1), lookers = ['#c8432f', '#3b7ea1', '#5b9a63'].map((coat, i) => kit.person(root, DX - 1.7 + i * 0.42, DY, DZ - 1.1 + i * 0.12, { coat, hair: ['#e0b04a', '#2b2024', '#8a4a2a'][i], size: 1.2, turn: 0.75 }))
    const gaze = kit.live(board), end = () => { plank.updateMatrixWorld(); return at(plank, 0, 0.1, 2) }
    secret('dilemma', board, {
      seconds: 13.4, solo: true, // needs the same path as the walking statue
      cues: [[0.3, () => sound.glide(500, 620, { dur: 0.2 })], ...[1.6, 2.4, 3.2].map((s, i): [number, () => void] => [s, () => sound.note(60 + i * 4, { voice: 'brass', dur: 0.3, vol: 0.08 })]), [3.9, () => sound.glide(700, 220, { dur: 0.7, vol: 0.07 })], ...[4.4, 4.7, 5, 5.3].map((s): [number, () => void] => [s, () => sound.note(52, { voice: 'wood', dur: 0.08, vol: 0.12 })]), [8.7, () => sound.tune('84 81', { bpm: 420, voice: 'wood', vol: 0.07 })], [9.8, () => sound.glide(400, 1100, { dur: 0.35 })], [11, () => { sound.hiss({ from: 2600, to: 500, dur: 0.5, vol: 0.2 }); sparks.burst([DX - 1, 0.2, SEA], { n: 34, colors: ['#ffffff', '#9ad6e2'], up: 3, speed: 1 }) }], [11.4, () => sound.tune('67 72 76', { bpm: 320, voice: 'brass', vol: 0.07 })]],
      play(t) {
        // Stands up, counts to three with his arms, thinks again, walks back and sits down in the middle. Then somebody else jumps.
        const stand = ramp(t, 0.2, 0.8) * (1 - ramp(t, 5.4, 5.9)), back = ramp(t, 4.3, 5.4), late = t - 2.1, home = ramp(late, 9.5, 10.3), z = 1.8 - 0.9 * back * (1 - home), count = Math.max(...[1.6, 2.4, 3.2].map((s) => hop(t, s - 0.25, s + 0.45)))
        const sit = 1 - stand
        boy.g.position.set(0, 0.05 - 0.19 * sit + 0.1 * hop(late, 9.5, 10.3), z)
        boy.g.rotation.y = Math.PI * hold(t, 4, 4.3, 5.6, 6); boy.g.rotation.x = 0.32 * count + 0.12 * sit
        boy.legL.rotation.x = -1.4 * sit; boy.legR.rotation.x = -1.4 * sit; if (back > 0 && back < 1) boy.walk(t * 12, 0.6)
        boy.armL.rotation.set(lerp(-1.6 * count, -1.1, sit), 0, 0); boy.armR.rotation.copy(boy.armL.rotation); boy.head.rotation.x = 0.35 * sit
        plank.rotation.x = 0.045 * count + 0.09 * Math.sin((late - 7.7) * 22) * Math.max(0, 1 - (late - 7.7) * 0.8) * (late > 7.7 ? 1 : 0)
        const wide = ramp(t, 5.7, 9.2), down = hold(t, 9.8, 11, 12, 13.2); gaze.position.set(-0.4 * wide - 0.6 * down, lerp(lerp(1.45, 0.3, wide), 0.8 - DY, down), lerp(lerp(0.9, 3.9, wide), SEA - DZ - 0.6, down))
        const e = end(), land = ramp(late, 5.7, 6.5), air = part(late, 7.7, 8.9), walk = hold(late, 6.7, 7.2, 7.4, 7.5)
        diver.visible = late > 5.6 && late < 8.9
        diver.position.set(lerp(lerp(e.x - 3, e.x, land), DX - 1, air), lerp(e.y + 2 * (1 - land), 0, air * air) + 4 * air * (1 - air), lerp(lerp(e.z - 1, e.z - 0.25 + 0.2 * walk, land), SEA, air))
        diver.rotation.set(0, -Math.PI / 2 * land, -air * (TAU + 1.3), 'YXZ'); diver.flap(t * 15 * (land < 1 ? 1 : 0))
        lookers.forEach((p, i) => { const lean = hold(t, 0.8, 1.5, 3.6, 4); p.g.visible = t > 0.02 && t < 12.5; p.g.rotation.x = 0.22 * lean - 0.1 * hold(t, 3.9, 4.2, 5, 5.4); p.g.position.y = g(p.g.position.x, p.g.position.z) + 0.02 + 0.2 * Math.abs(Math.sin(t * 8 + i)) * hold(late, 8.9, 9.1, 10, 10.3); const cheer = hold(late, 8.9, 9.2, 9.9, 10.3); p.armL.rotation.z = -2.6 * cheer; p.armR.rotation.z = 2.6 * cheer; p.head.rotation.x = 0.4 * hold(t, 3.9, 4.2, 5.2, 5.6) })
      },
      idle(t) { boy.head.rotation.x = 0.35 + 0.15 * Math.sin(t * 0.9) },
      // Behind him first: this is what he sees. Then all the way out and down with the gull, because it is a long way.
      walk: [[0, 180, 27, 0.29], [5.6, 180, 27, 0.29], [9.2, 335, 32, 0.9], [13.4, 335, 32, 0.9]],
      focus: 0.37, look: gaze, photo: 3.4,
    })

    // ---------- Walking Woman ----------
    // Painted bronze, far too good at looking like a visitor. Nobody would notice if she went for a stroll.
    const [WX, WY, WZ] = on([59.8967, 10.7652]), glade = kit.live(root, WX + 0.4, WY, WZ + 0.3); glade.rotation.y = -0.1
    kit.box(glade, '#b9b2a6', 0.7, 0.1, 0.6)
    const lady = kit.person(glade, 0, 0.1, 0, { coat: '#5f6f86', trousers: '#2f3440', skin: '#d9ad8c', hair: '#5a3a26', size: 2 }); kit.ball(lady.head, '#5a3a26', 0.06, 0, 0.08, -0.1)
    const wide = (x: number, z: number) => { const v = at(glade, x, 0, z); return g(v.x, v.z) - WY }
    const runner = kit.person(glade, 0, 0, 0, { coat: '#e4553d', trousers: '#22202b', hair: '#e0b04a', size: 1.35 }), dog = kit.live(glade); kit.ball(dog, '#8a5a30', 0.17, 0, 0.2, 0, 0.09, 0.08); kit.ball(dog, '#8a5a30', 0.085, 0.19, 0.3, 0); kit.ball(dog, '#2b1f18', 0.03, 0.275, 0.29, 0); for (const s of [-1, 1]) { kit.ball(dog, '#5f3d20', 0.035, 0.17, 0.35, s * 0.07, 0.05, 0.02); for (const x of [-0.11, 0.11]) kit.rod(dog, '#8a5a30', [x, 0.17, s * 0.05], [x, 0, s * 0.05], 0.022) } const wag = kit.live(dog, -0.16, 0.24, 0); kit.rod(wag, '#8a5a30', [0, 0, 0], [-0.09, 0.13, 0], 0.018)
    const stroll = new T.CatmullRomCurve3([[0, 0], [0.35, 0.75], [-0.6, 1.15], [-1.5, 0.7], [-1.35, -0.2], [-0.6, -0.4], [0, 0]].map(([x, z]) => v3(x, 0, z)))
    act('park', glade, {
      seconds: 12,
      cues: [[0.3, () => sound.tune('84 88', { bpm: 320, voice: 'glass', vol: 0.08 })], ...Array.from({ length: 16 }, (_, i): [number, () => void] => [1.2 + i * 0.38, () => sound.note(i % 2 ? 52 : 48, { voice: 'wood', dur: 0.06, vol: 0.12 })]), [4.6, () => sound.tune('74 r 74', { bpm: 420, voice: 'brass', vol: 0.06 })], [7.7, () => sound.note(43, { voice: 'wood', vol: 0.25 })], [9.1, () => sound.glide(400, 760, { dur: 0.3, vol: 0.08 })], [10.2, () => sound.tune('74 r 74 r 74', { bpm: 460, voice: 'brass', vol: 0.06 })]],
      play(t) {
        const k = ramp(t, 1, 7.6), v = stroll.getPointAt(k % 1), d = stroll.getTangentAt(k % 1), away = hold(t, 1, 1.4, 7.1, 7.6)
        lady.g.position.set(v.x, lerp(0.1, wide(v.x, v.z) + 0.02, away), v.z); lady.g.rotation.y = away > 0.02 ? Math.atan2(d.x, d.z) * away + 0.2 * (1 - away) : 0.2
        const pace = away > 0.05 ? Math.sin(t * 8.3) * 0.55 : 0.55; lady.legL.rotation.x = pace; lady.legR.rotation.x = -pace; lady.armL.rotation.x = -pace; lady.armR.rotation.x = pace // stands mid-step, so she only has to go on
        lady.head.rotation.y = 0.6 * hold(t, 4.2, 4.6, 5.4, 5.8)
        // The jogger and the dog come back for a second look. The dog is not fooled.
        const x = lerp(-2.6, -1.15, ramp(t, 7.4, 8.6)) - 2 * ramp(t, 10.8, 11.8), z = 0.75
        runner.g.visible = dog.visible = t > 7.4 && t < 11.85; runner.g.position.set(x, wide(x, z) + 0.02, z); runner.g.rotation.y = t < 8.6 ? Math.PI / 2 : lerp(2, -Math.PI / 2, ramp(t, 10.6, 10.9)); runner.walk(t * 13, 0.8 * (hold(t, 7.4, 7.5, 8.5, 8.7) + hold(t, 10.8, 10.9, 11.7, 11.8))); runner.armR.rotation.z = 2.3 * hold(t, 9, 9.3, 10.4, 10.7); runner.head.rotation.x = -0.35 * hold(t, 8.8, 9.1, 10.4, 10.7)
        const near2 = ramp(t, 8, 8.8) * (1 - ramp(t, 10.8, 11.2)), dx = lerp(x + 0.4, -0.62, near2), dz = lerp(1, 0.35, near2); dog.position.set(dx, wide(dx, dz) + 0.02 + 0.09 * Math.abs(Math.sin(t * 11)) * hold(t, 10, 10.2, 10.7, 10.8), dz); dog.rotation.y = t > 10.9 ? Math.PI : 0.5 * near2; wag.rotation.x = 0.7 * Math.sin(t * 20)
      },
      focus: 0.24, look: [-0.1, 0.9, 0.3], photo: 9.6,
    })

    // ---------- the airship mast ----------
    const AX = -0.1, AZ = -15.75, moor = kit.live(root, AX, g(AX, AZ), AZ); moor.rotation.y = 0.1
    for (let i = 0; i < 3; i++) { const a = 0.5 + (i / 3) * TAU; kit.box(moor, '#a7a29a', 0.24, 0.14, 0.24, Math.cos(a) * 0.42, 0, Math.sin(a) * 0.42) }
    kit.rod(moor, '#8d8a86', [0, 0, 0.5], [0, 0.3, 0.42], 0.1); kit.box(moor, '#c9a24a', 0.2, 0.13, 0.03, 0, 0.17, 0.545)
    const mast = kit.live(moor); for (let i = 0; i < 3; i++) { const a = 0.5 + (i / 3) * TAU, b = 0.5 + ((i + 1) / 3) * TAU; kit.rod(mast, '#6f7a80', [Math.cos(a) * 0.4, 0, Math.sin(a) * 0.4], [0, 2.9, 0], 0.028); for (const y of [0.6, 1.3, 2]) { const r = 0.4 * (1 - y / 2.9); kit.rod(mast, '#6f7a80', [Math.cos(a) * r, y, Math.sin(a) * r], [Math.cos(b) * r, y, Math.sin(b) * r], 0.018) } } kit.disk(mast, '#c8432f', 0.1, 0.12, 0, 2.85, 0)
    const ship = kit.live(moor), hullOf = kit.lathe(ship, '#d9dcd6', [[0, 0], [0.24, 0.12], [0.48, 0.55], [0.58, 1.3], [0.56, 2.3], [0.42, 3.4], [0.2, 4.4], [0, 4.9]], 0, 0, 0, 22); hullOf.rotation.z = -Math.PI / 2
    for (const [y, z] of [[0.62, 0], [-0.62, 0], [0, 0.62], [0, -0.62]]) { const f = kit.box(ship, '#b9bfba', 0.75, z ? 0.03 : 0.5, z ? 0.5 : 0.03, 4.25, y * 0.62 - (z ? 0 : 0.25), z * 0.62); f.name = 'fin' }
    kit.box(ship, '#6b5340', 0.7, 0.2, 0.26, 1.15, -0.76, 0); kit.box(ship, kit.window, 0.6, 0.09, 0.27, 1.12, -0.67, 0); for (const [x, z] of [[2.4, 0.42], [2.4, -0.42], [3.1, 0]] as P2[]) kit.ball(ship, '#6b5340', 0.13, x, -0.6, z, 0.08, 0.08)
    { const l = kit.sign(ship, 'NORGE', 0.34, 2.05, -0.13, 0.575, { bg: '#d9dcd6', ink: '#24304a', font: '700 92px Arial, sans-serif' }); l.name = 'name'; const f = kit.flag(ship, 4.55, 0.1, 0, { h: 0.8 }); f.scale.setScalar(0.9) }
    const lines3 = [0, 1, 2].map((i) => { const o = kit.live(ship, 0.9 + i * 1.3, -0.5, 0.25); kit.rod(o, '#efe6cc', [0, 0, 0], [0.1 * (i - 1), -1.75, 0.3], 0.01); return o })
    const hands = ['#6b5a4a', '#3a4660', '#7d5a3c', '#4a5a3c', '#8a4a4a'].map((coat, i) => { const p = kit.person(moor, 0, 0, 0, { coat, hair: ['#6d4630', '#2b2024', '#e0b04a'][i % 3], size: 1.3 }); kit.disk(p.head, '#3a332c', 0.11, 0.05, 0, 0.12, 0); return p })
    secret('norge', moor, {
      seconds: 12,
      cues: [[0.3, () => sound.glide(200, 420, { dur: 0.6, vol: 0.06 })], [1, () => sound.glide(58, 74, { dur: 3.4, type: 'sawtooth', vol: 0.06 })], [4.4, () => { sound.note(40, { voice: 'wood', vol: 0.3 }); sound.tune('88 91', { bpm: 300, voice: 'glass' }) }], [5, () => sound.tune('60 60 64 67 64 67 72:2', { bpm: 260, voice: 'brass', vol: 0.09 })], [8.2, () => sound.glide(74, 58, { dur: 3, type: 'sawtooth', vol: 0.06 })], [8.4, () => sound.tune('67 64 60:2', { bpm: 200, voice: 'wood' })]],
      play(t) {
        const k = hold(t, 0.1, 1, 10.7, 11.6); mast.visible = k > 0.01; mast.scale.setScalar(Math.max(0.01, k))
        // In from the south, nose to the mast, a short night, and off to the north.
        const come = ramp(t, 0.8, 4.4), go = ramp(t, 8.2, 11.4); ship.visible = t > 0.8 && t < 11.4
        ship.position.set(lerp(9, 0.12, come) - 9.5 * go, 2.95 + 1.6 * (1 - come) + 2.2 * go + 0.05 * Math.sin(t * 1.7), 1.2 * go); ship.rotation.set(0.03 * Math.sin(t * 1.3), 0.12 * Math.sin(t * 0.8) * come * (1 - go), 0.05 * (1 - come) - 0.12 * go); ship.scale.setScalar(Math.max(0.01, Math.min(1, part(t, 0.8, 1.8) * 1.05, (1 - part(t, 10.4, 11.4)) * 1.05)))
        lines3.forEach((o, i) => (o.visible = t > 3.4 && t < 8.3 + 0.1 * i))
        hands.forEach((p, i) => { const x = 0.75 + i * 0.66, up = hold(t, 0.8 + i * 0.12, 1.4 + i * 0.12, 10.4, 11.2), pull = hold(t, 3.4, 3.8, 7.6, 8), wave = hold(t, 8.3, 8.7, 10.2, 10.5) + hold(t, 1.8, 2.1, 3, 3.3); size(p.g, up, 1.3); p.g.position.set(x, 0.02 + 0.1 * Math.abs(Math.sin(t * 7 + i)) * wave, 0.75 + 0.18 * (i % 2)); p.g.rotation.y = lerp(0.4, Math.PI, pull) ; p.armL.rotation.set(-2.6 * pull, 0, -2.6 * wave); p.armR.rotation.set(-2.6 * pull, 0, 2.6 * wave); p.head.rotation.x = -0.5 * up })
      },
      focus: 0.33, look: [1.8, 2.7, 0.4], photo: 6.2,
    })

    // ---------- the farm ----------
    const farm = kit.live(root, ...on(SPOT.farm))
    kit.area(farm, '#d9c493', [[-1.3, -0.9], [0, -1.2], [1.25, -0.9], [1.35, 0.4], [0.8, 1.25], [-0.6, 1.25], [-1.35, 0.4]], { h: 0.03 })
    for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, b = ((i + 1) / 16) * TAU, r = 1.42, p: P3 = [Math.cos(a) * r, 0, Math.sin(a) * r * 0.93], q: P3 = [Math.cos(b) * r, 0, Math.sin(b) * r * 0.93]; kit.rod(farm, '#fffaf0', p, [p[0], 0.34, p[2]], 0.025); if (i !== 4) for (const y of [0.17, 0.3]) kit.rod(farm, '#fffaf0', [p[0], y, p[2]], [q[0], y, q[2]], 0.016) }
    kit.house(root, '#b5402f', farm.position.x + 2.3, farm.position.z - 0.5, { w: 1.1, d: 1.6, h: 0.6, y: farm.position.y, turn: 0.5, roof: '#5b5560', chimney: false })
    const beast = (c: string, l: number, h: number) => { const g = kit.live(farm); kit.ball(g, c, l * 0.5, 0, h, 0, l * 0.24, l * 0.22); for (const x of [-0.3, 0.3]) for (const z of [-0.1, 0.1]) kit.rod(g, c, [x * l, 0, z * l], [x * l, h, z * l], l * 0.055); return g }
    const pony = beast('#a5683f', 0.85, 0.46); kit.rod(pony, '#a5683f', [0.28, 0.52, 0], [0.5, 0.82, 0], 0.085); kit.ball(pony, '#a5683f', 0.14, 0.58, 0.83, 0, 0.075, 0.075); kit.tube(pony, '#f3e2c0', [[0.2, 0.68, 0], [0.33, 0.82, 0], [0.46, 0.96, 0], [0.58, 0.92, 0]], 0.045); kit.tube(pony, '#f3e2c0', [[-0.4, 0.52, 0], [-0.52, 0.42, 0], [-0.52, 0.15, 0]], 0.05); for (const s of [-1, 1]) { kit.cone(pony, '#a5683f', 0.028, 0.08, 0.5, 0.87, s * 0.045, 6); kit.ball(pony, '#1f1a20', 0.014, 0.6, 0.86, s * 0.07) } kit.box(pony, '#7a2f2f', 0.26, 0.05, 0.36, 0, 0.62, 0)
    const goat = beast('#f6f2ea', 0.55, 0.34); kit.rod(goat, '#f6f2ea', [0.2, 0.38, 0], [0.3, 0.52, 0], 0.055); kit.ball(goat, '#f6f2ea', 0.085, 0.35, 0.55, 0, 0.065, 0.06); kit.cone(goat, '#e6ddcc', 0.025, 0.1, 0.38, 0.41, 0, 6); for (const s of [-1, 1]) { kit.tube(goat, '#8a7a66', [[0.31, 0.6, s * 0.03], [0.26, 0.7, s * 0.045], [0.16, 0.73, s * 0.06]], 0.016); kit.ball(goat, '#1f1a20', 0.012, 0.38, 0.57, s * 0.05) }
    const pig = beast('#f0a5a8', 0.55, 0.26); kit.ball(pig, '#f0a5a8', 0.11, 0.27, 0.3, 0); kit.disk(pig, '#d9838a', 0.045, 0.04, 0.36, 0.3, 0).rotation.z = -Math.PI / 2; for (const s of [-1, 1]) { kit.cone(pig, '#d9838a', 0.035, 0.07, 0.24, 0.38, s * 0.06, 6); kit.ball(pig, '#1f1a20', 0.012, 0.34, 0.35, s * 0.055) }
    const goose = kit.live(farm); kit.ball(goose, '#ffffff', 0.15, 0, 0.17, 0, 0.1, 0.095); kit.rod(goose, '#ffffff', [0.1, 0.2, 0], [0.16, 0.42, 0], 0.032); kit.ball(goose, '#ffffff', 0.05, 0.17, 0.44, 0); kit.cone(goose, '#f0a63a', 0.025, 0.08, 0.2, 0.43, 0, 6).rotation.z = -Math.PI / 2; for (const s of [-1, 1]) kit.rod(goose, '#f0a63a', [0, 0, s * 0.04], [0, 0.1, s * 0.04], 0.015)
    const kid = kit.person(farm, 0, 0, 0, { coat: '#3f78b5', hair: '#e0b04a', size: 1.05 }); kit.ball(kid.head, '#2b2430', 0.1, 0, 0.1, -0.005, 0.075)
    const circle = (g: T.Object3D, a: number, r = 0.85, y = 0.03) => { g.position.set(Math.cos(a) * r, y, Math.sin(a) * r * 0.9); g.rotation.set(0, -a - Math.PI / 2, 0) } // walks the ring, nose first
    const queue: [T.Object3D, number][] = [[goat, 1.95], [pig, 2.55], [goose, 3.05]]
    const yard = (t: number) => {
      const lap = 1.1 + 0.95 * Math.PI * (ramp(t, 0.3, 3.3) + ramp(t, 4.8, 8.6)) * (TAU / (1.9 * Math.PI)), swap = ramp(t, 3.4, 4.4), undo = ramp(t, 8.7, 9.6), rides = swap * (1 - undo), trot = Math.abs(Math.sin(t * 9)) * 0.05 * (hold(t, 0.3, 0.5, 3.1, 3.3) + hold(t, 4.8, 5, 8.4, 8.6))
      circle(pony, lap, 0.85, 0.03 + trot); const seat = pony.position.clone()
      // The child: first in the saddle, then in front with the reins.
      const ahead = lap + 0.72, foot = v3(Math.cos(ahead) * 0.92, 0.03, Math.sin(ahead) * 0.83), up = v3(seat.x, seat.y + 0.5, seat.z)
      kid.g.position.lerpVectors(up, foot, rides); kid.g.position.y += 0.35 * (hop(t, 3.4, 4.4) + hop(t, 8.7, 9.6)); kid.g.rotation.y = -lap - rides * 0.72
      kid.legL.rotation.set(-0.7 * (1 - rides), 0, -0.6 * (1 - rides)); kid.legR.rotation.set(-0.7 * (1 - rides), 0, 0.6 * (1 - rides)); if (rides > 0.98) { kid.legL.rotation.x = 0.7 * Math.sin(t * 9); kid.legR.rotation.x = -kid.legL.rotation.x } kid.armL.rotation.x = kid.armR.rotation.x = -0.9 + 0.3 * Math.sin(t * 9) * rides
      queue.forEach(([g, a], i) => { circle(g, a + 1.4, 0.72 - 0.05 * i); g.rotation.y += 0.9; g.position.y += 0.06 * Math.abs(Math.sin(t * 7 + i * 1.3)) * hold(t, 0.2, 0.5, 3.2, 3.6); g.position.x -= 0; g.scale.setScalar(1) })
      // The goat takes its turn.
      const g0 = goat.position.clone(); goat.position.lerpVectors(g0, v3(seat.x, seat.y + 0.62, seat.z), rides); goat.position.y += 0.5 * (hop(t, 3.5, 4.3) + hop(t, 8.7, 9.5)); goat.rotation.y = lerp(goat.rotation.y, -lap - Math.PI / 2, rides); goat.rotation.x = 0.08 * Math.sin(t * 9) * rides
    }
    secret('farm', farm, {
      seconds: 10,
      cues: [...Array.from({ length: 9 }, (_, i): [number, () => void] => [0.4 + i * 0.33, () => sound.note(i % 2 ? 62 : 67, { voice: 'wood', dur: 0.08, vol: 0.13 })]), [3.5, () => { sound.glide(520, 380, { dur: 0.5, vol: 0.06, type: 'sawtooth' }); sound.glide(420, 330, { dur: 0.4, delay: 0.55, vol: 0.05, type: 'sawtooth' }) }], [4.8, () => sound.tune('67 71 74 71 67 71 74:2 72 69 66 69 67:2', { bpm: 330, voice: 'brass', vol: 0.06 })], ...Array.from({ length: 11 }, (_, i): [number, () => void] => [4.9 + i * 0.33, () => sound.note(i % 2 ? 62 : 67, { voice: 'wood', dur: 0.08, vol: 0.13 })]), [8.8, () => sound.glide(480, 360, { dur: 0.4, vol: 0.06, type: 'sawtooth' })]],
      play: yard,
      idle(t) { yard(0); pony.rotation.z = 0.02 * Math.sin(t * 2); goat.position.y = 0.03 + 0.12 * Math.max(0, Math.sin(t * 3)) },
      focus: 0.19, look: [0, 1.1, 0], photo: 6.3,
    })

    // ---------- Turrell's room under the grass ----------
    const dome = kit.live(root, ...on(SPOT.skyspace)), lid = kit.live(dome)
    kit.ring(dome, '#cfc8ba', 1.12, 0.07, 0, 0.03, 0).rotation.x = Math.PI / 2
    kit.lathe(lid, '#97c270', [[1.12, 0], [1.05, 0.22], [0.85, 0.43], [0.6, 0.56], [0.42, 0.6]], 0, 0.02, 0, 32); kit.lathe(lid, '#f6f3ec', [[0.44, 0.61], [0.42, 0.66], [0.34, 0.66], [0.33, 0.58]], 0, 0, 0, 32)
    kit.box(lid, '#d8d2c6', 0.46, 0.5, 0.3, 0, 0, 0.98); kit.box(lid, kit.glow('#ff9ec4', '#4a4450'), 0.26, 0.36, 0.32, 0, 0, 0.99)
    const wash = new T.MeshBasicMaterial({ color: '#3a3f55' }), ray = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide }), sky = new T.MeshBasicMaterial({ color: '#1d2748' })
    const pool = kit.live(dome); kit.disk(pool, wash, 0.36, 0.02, 0, 0.55, 0)
    const room = kit.live(dome); kit.disk(room, wash, 1.02, 0.03, 0, 0.02, 0); kit.lathe(room, wash, [[1.02, 0], [1.04, 0.62], [1.02, 0.62], [0.99, 0]], 0, 0.02, 0, 32)
    const sitters = Array.from({ length: 7 }, (_, i) => { const a = Math.PI * 1.04 + (i / 6) * Math.PI * 0.92, p = kit.person(room, Math.cos(a) * 0.74, 0.0, Math.sin(a) * 0.74, { coat: ['#e9b23b', '#c8432f', '#ffffff', '#3b7ea1', '#8a5a9e', '#5b9a63', '#d98d6a'][i], hair: ['#6d4630', '#e0b04a', '#2b2024'][i % 3], size: 1.2, turn: Math.PI / 2 - a + Math.PI }); p.legL.rotation.x = p.legR.rotation.x = -1.4; p.head.rotation.x = -0.6; return p })
    const heaven = kit.live(dome, 0, 2.15, 0); kit.disk(heaven, sky, 0.62, 0.03, 0, 0, 0, 0.62, 40); const halo = kit.ring(heaven, wash, 0.72, 0.1, 0, 0.01, 0); halo.rotation.x = Math.PI / 2
    const beam = kit.live(dome); kit.mesh(beam, new T.CylinderGeometry(0.62, 0.95, 2.1, 40, 1, true).translate(0, 1.1, 0), ray)
    // Wall colour, and the colour the evening sky seems to take next to it.
    const wall = ['#ff7a2f', '#ff3f8e', '#7a4dff', '#25b7ff', '#3fe08a', '#ffd23f'], seen = ['#1b46c8', '#0f6a4c', '#a8b91f', '#c2461c', '#b0248a', '#2a1f8c'], tint = new T.Color()
    const blend = (list: string[], k: number, into: T.Color) => { const n = Math.max(0, Math.min(5.999, k)), i = Math.floor(n); into.set(list[i]).lerp(tint.set(list[Math.min(5, i + 1)]), ramp(n - i, 0.25, 0.9)) }
    secret('skyspace', dome, {
      seconds: 11, when: 'night', otherwise: 'A white room with a hole in the roof. Lovely, but the colours come at dusk.',
      cues: [[0.2, () => sound.glide(90, 140, { dur: 1.4, vol: 0.1 })], ...[48, 55, 52, 59, 57, 60].map((n, i): [number, () => void] => [1.4 + i * 1.35, () => { sound.note(n, { voice: 'organ', dur: 1.8, vol: 0.08 }); sound.note(n + 7, { voice: 'organ', dur: 1.8, vol: 0.05 }); sound.note(n + 24, { voice: 'glass', dur: 1.4, vol: 0.05 }) }]), [9.9, () => sound.glide(140, 80, { dur: 0.8, vol: 0.1 })]],
      play(t) {
        const open = hold(t, 0.2, 1.3, 9.7, 10.8), k = (t - 1.4) / 1.35
        blend(wall, k, wash.color); blend(seen, k, sky.color); ray.color.copy(wash.color); ray.opacity = 0.2 * open
        lid.position.set(-1.7 * open, 0.75 * Math.sin(Math.PI * Math.min(1, open)) + 0.05 * open, -1.3 * open); lid.rotation.set(-0.15 * open, 0, 0.35 * open)
        room.visible = open > 0.01; pool.visible = !room.visible; heaven.visible = beam.visible = room.visible
        heaven.scale.setScalar(Math.max(0.01, pop(open))); beam.scale.set(1, Math.max(0.01, open), 1)
        sitters.forEach((p, i) => { p.head.rotation.z = 0.2 * Math.sin(t * 0.9 + i); p.armR.rotation.x = i === 4 ? -2.6 * hold(t, 3, 3.4, 5, 5.5) : -0.6 })
      },
      idle(t) { blend(wall, 2.5 + 2.5 * Math.sin(t * 0.35), wash.color) },
      focus: 0.26, look: [0, 1.7, 0], photo: 5.2,
    })

    // ---------- the Ekeberg King, at home in the cliff ----------
    const KING = near(P(59.8993, 10.7589)), below = spot(KING, -1), hole = kit.live(root, below.x, below.y, below.z); hole.rotation.y = -0.1
    for (const [x, y, z, r] of [[-0.52, 0.2, 0, 0.27], [0.52, 0.22, 0, 0.26], [-0.45, 0.65, -0.05, 0.25], [0.45, 0.68, -0.05, 0.26], [0, 0.98, -0.1, 0.36], [-0.62, -0.05, 0.05, 0.25], [0.64, -0.08, 0.05, 0.26]]) kit.mesh(hole, new T.DodecahedronGeometry(r), '#8d8783', x, y, z)
    kit.box(hole, '#1f1a22', 0.72, 0.86, 0.1, 0, 0, -0.02)
    const hinge = kit.live(hole, -0.34, 0, 0.08); kit.box(hinge, '#6b4a33', 0.68, 0.82, 0.06, 0.34, 0, 0); kit.ball(hinge, '#e2b04a', 0.035, 0.58, 0.4, 0.05); for (const y of [0.16, 0.6]) kit.box(hinge, '#3d3a42', 0.5, 0.06, 0.08, 0.27, y, 0)
    const note = kit.live(hinge, 0.34, 0.42, 0.06); kit.sign(note, 'MOVED', 0.22, 0, 0, 0, { bg: '#fff3cf', ink: '#8a2320' })
    const king = kit.person(root, 0, 0, 0, { coat: '#7a2f5e', trousers: '#4a3a30', skin: '#c9a27c', hair: '#d9d5cf', size: 1.5 }); kit.disk(king.head, '#ffd24a', 0.095, 0.05, 0, 0.12, 0); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; kit.cone(king.head, '#ffd24a', 0.026, 0.07, Math.cos(a) * 0.08, 0.16, Math.sin(a) * 0.08, 5) } kit.cone(king.head, '#e9e5de', 0.07, 0.17, 0, -0.13, 0.05, 8); kit.ball(king.head, '#c98a6a', 0.028, 0, 0.045, 0.09); for (const s of [-1, 1]) kit.ball(king.head, '#e4302a', 0.02, s * 0.034, 0.075, 0.078)
    const cart = kit.live(root); kit.box(cart, '#8a5a3a', 0.62, 0.2, 0.42, 0, 0.14, 0); for (const x of [-0.18, 0.18]) for (const z of [-0.23, 0.23]) kit.disk(cart, '#4a3426', 0.12, 0.04, x, 0.12, z - 0.02).rotation.x = Math.PI / 2; kit.rod(cart, '#8a5a3a', [0.3, 0.24, 0], [0.62, 0.36, 0], 0.02); kit.box(cart, '#b5402f', 0.3, 0.26, 0.3, -0.12, 0.34, 0); kit.box(cart, '#e2b04a', 0.32, 0.04, 0.32, -0.12, 0.44, 0); kit.rod(cart, '#6b4a33', [0.17, 0.34, 0], [0.17, 0.85, 0], 0.02); kit.cone(cart, '#f2c9a0', 0.13, 0.16, 0.17, 0.74, 0); kit.ball(cart, '#ffd24a', 0.09, 0.12, 0.37, 0.1, 0.05)
    const cow = beast('#6d4630', 0.6, 0.34); root.add(cow); kit.ball(cow, '#fff6e6', 0.14, -0.08, 0.38, 0.05, 0.1, 0.12); kit.ball(cow, '#6d4630', 0.1, 0.34, 0.48, 0, 0.085, 0.08); kit.ball(cow, '#f0b5a5', 0.06, 0.42, 0.45, 0); for (const s of [-1, 1]) kit.cone(cow, '#fff6e6', 0.02, 0.09, 0.32, 0.54, s * 0.06, 6)
    // The noise: soldiers of 1814 with a drum and a small cannon, up on the edge.
    const drummer = kit.person(root, -7.9, g(-7.9, 5.95), 5.95, { coat: '#24408a', trousers: '#ffffff', hair: '#1f1a20', size: 1.35, turn: 0.1 }); kit.disk(drummer.head, '#1f1a20', 0.08, 0.16, 0, 0.12, 0); kit.disk(drummer.g, '#c8372d', 0.09, 0.12, 0, 0.16, 0.16); kit.disk(drummer.g, '#fffaf0', 0.092, 0.015, 0, 0.28, 0.16)
    const GUN: P3 = [-6.2, g(-6.2, 6.2), 6.2], gun = kit.live(root, ...GUN); gun.rotation.y = -1.9; kit.rod(gun, '#3d4048', [-0.25, 0.26, 0], [0.38, 0.36, 0], 0.085); for (const z of [-0.14, 0.14]) kit.disk(gun, '#8a5a3a', 0.17, 0.04, 0, 0.17, z - 0.02).rotation.x = Math.PI / 2
    const boom = [0.8, 2, 3.2]
    secret('king', hole, {
      seconds: 11.5,
      cues: [...Array.from({ length: 16 }, (_, i): [number, () => void] => [0.2 + i * 0.24, () => sound.note(i % 4 ? 45 : 40, { voice: 'wood', dur: 0.07, vol: 0.16 })]), ...boom.map((s): [number, () => void] => [s, () => { sound.hiss({ from: 300, to: 60, dur: 0.7, vol: 0.4 }); sparks.burst(at(gun, 0.45, 0.38, 0), { n: 18, colors: ['#ffffff', '#c9c4bc', '#ffb43c'], up: 0.9, speed: 0.9, gravity: -0.2, size: 0.12 }) }]), [2.4, () => sound.hiss({ from: 300, to: 700, dur: 0.4, vol: 0.12 })], [3.5, () => sound.tune('50 47 43', { bpm: 230, voice: 'brass', vol: 0.12 })], [5, () => sound.tune('55 r 55 r 52 r 55 r 59 r 55 r 52 r 50 r', { bpm: 330, voice: 'wood', vol: 0.14 })], [6, () => sound.glide(190, 130, { dur: 0.9, vol: 0.09, type: 'sawtooth' })], [9.6, () => { sound.note(38, { voice: 'wood', vol: 0.3 }); sound.tune('67 64', { bpm: 200, delay: 0.3 }) }]],
      play(t) {
        const noisy = t > 0.02 && t < 4.6
        drummer.g.visible = gun.visible = noisy; drummer.armL.rotation.x = -0.9 + 0.5 * Math.sin(t * 26); drummer.armR.rotation.x = -0.9 - 0.5 * Math.sin(t * 26)
        const kick = Math.max(...boom.map((s) => hop(t, s, s + 0.3))); gun.position.set(GUN[0] - 0.1 * kick, GUN[1] + 0.1 * kick, GUN[2])
        hinge.rotation.y = -1.9 * hold(t, 2.3, 2.7, 9.3, 9.6) * -1; note.visible = t > 9.7 && t < 11.45; note.scale.setScalar(note.visible ? pop(part(t, 9.7, 10)) + 0.01 : 1)
        // Out of the door, a shake of the fist, then away down the hill with everything he owns.
        const out = ramp(t, 2.6, 3.2), k0 = KING, ride = part(t, 4.8, 9), door = at(hole, 0, 0.02, 0), step = at(hole, 0.05, 0.02, 0.55)
        const follow = (g: T.Object3D, lag: number, off: number) => { const k = Math.max(0.02, k0 - ride * 0.15 + lag), p = spot(k, off, 0.02), d = line.getTangentAt(k); g.position.copy(p); g.rotation.y = Math.atan2(d.z, -d.x); return k }
        king.g.visible = t > 2.5 && t < 9.05
        if (ride <= 0) { king.g.position.lerpVectors(door, step, out); king.g.rotation.y = -0.1 } else { follow(king.g, 0, -0.05); const p = king.g.position.clone(); king.g.position.lerpVectors(step, p, ramp(t, 4.8, 5.3)); king.g.rotation.y -= Math.PI / 2 }
        king.g.rotation.x = 0; king.g.position.y += 0.14 * Math.abs(Math.sin(t * 11)) * hold(t, 3.5, 3.6, 4.5, 4.7)
        const ears = hold(t, 2.7, 2.9, 3.4, 3.6), fist = hold(t, 3.5, 3.7, 4.5, 4.7)
        king.armL.rotation.set(-0.5 * ears, 0, -2.6 * ears); king.armR.rotation.set(-0.5 * ears - fist * 0.6 * (1 + Math.sin(t * 20)), 0, 2.6 * Math.max(ears, fist)); king.head.rotation.x = -0.45 * fist
        king.legL.rotation.x = king.legR.rotation.x = 0; if (ride > 0) king.walk(t * 10, 0.6)
        const emerge = ramp(t, 4.4, 5)
        size(cart, emerge * (1 - ramp(t, 9, 9.2)), 1.35); size(cow, ramp(t, 5.2, 5.8) * (1 - ramp(t, 9.1, 9.3)), 1.5)
        follow(cart, 0.03, -0.05); follow(cow, 0.063, -0.05); cart.position.y += 0.02 * Math.abs(Math.sin(t * 13)); cow.position.y += 0.04 * Math.abs(Math.sin(t * 9))
      },
      focus: 0.28, look: [-0.8, 1.5, 0.9], photo: 6.6,
    })

    // ---------- the restaurant ----------
    const eke = kit.live(root, ...on(SPOT.restaurant)), white = '#fbf8f0', glass = kit.window
    eke.rotation.y = -0.3 // the long front looks west-north-west, over the harbour
    const shell = kit.group(eke)
    kit.box(shell, '#cfc6b4', 3.7, 0.1, 2, 0, 0, 0.25)
    kit.box(shell, white, 3, 0.62, 1.2, 0, 0.1, -0.1); kit.disk(shell, white, 0.6, 0.62, 1.5, 0.1, -0.1, 0.6, 28)
    kit.box(shell, glass, 2.7, 0.34, 0.04, -0.05, 0.22, 0.51); kit.disk(shell, glass, 0.615, 0.32, 1.5, 0.24, -0.1, 0.615, 28)
    for (let i = 0; i < 10; i++) kit.box(shell, white, 0.035, 0.36, 0.06, -1.4 + i * 0.3, 0.21, 0.51)
    kit.box(shell, white, 3.15, 0.07, 1.4, 0, 0.72, -0.05); kit.disk(shell, white, 0.72, 0.07, 1.5, 0.72, -0.1, 0.72, 28)
    kit.box(shell, white, 1.7, 0.6, 0.85, -0.55, 0.79, -0.28); kit.box(shell, glass, 1.5, 0.3, 0.04, -0.55, 0.92, 0.155); for (let i = 0; i < 6; i++) kit.box(shell, white, 0.03, 0.32, 0.05, -1.3 + i * 0.3, 0.91, 0.16)
    kit.box(shell, white, 1.9, 0.06, 1, -0.55, 1.39, -0.26); kit.box(shell, white, 0.4, 0.75, 0.4, -1.2, 1.4, -0.45); kit.sign(shell, 'EKEBERG', 0.22, -0.4, 1.58, 0.1, { bg: '#fbf8f0', ink: '#c8432f', font: '700 84px Arial, sans-serif' })
    for (let i = 0; i < 14; i++) kit.rod(shell, '#8fa0ab', [-1.7 + i * 0.262, 0.1, 1.2], [-1.7 + i * 0.262, 0.32, 1.2], 0.012); kit.rod(shell, '#8fa0ab', [-1.75, 0.32, 1.2], [1.75, 0.32, 1.2], 0.016)
    const ruin = kit.live(eke), grey = '#8d897f'; for (let i = 0; i < 4; i++) { const b = kit.box(ruin, '#9a7a58', 0.75, 0.1, 0.05, -1.05 + i * 0.7, 0.32, 0.56); b.rotation.z = i % 2 ? 0.35 : -0.3 } for (let i = 0; i < 26; i++) kit.ball(ruin, i % 3 ? '#4f7a48' : '#658f55', 0.11 + 0.08 * dice(i, 4), -1.5 + 3.2 * dice(i, 1), 0.15 + 1.2 * dice(i, 2) ** 1.6, 0.5 - (i % 5 === 0 ? 0.3 : 0), 0.12, 0.07); for (let i = 0; i < 9; i++) kit.box(ruin, grey, 0.35, 0.16, 0.02, -1.25 + dice(i, 8) * 2.5, 0.58 + (i % 3) * 0.02, 0.53); for (let i = 0; i < 5; i++) kit.box(ruin, grey, 0.3, 0.2, 0.02, -1.2 + i * 0.32, 1.2, 0.17)
    const dancers: [Person, Person][] = ([['#1f2230', '#e2589a'], ['#1f2230', '#f2c230'], ['#1f2230', '#5fb7e8'], ['#1f2230', '#d8573c']] as const).map(([a, b]) => { const p = kit.person(eke, 0, 0, 0, { coat: a, trousers: '#1f2230', size: 1.25 }), q = kit.person(eke, 0, 0, 0, { coat: b, trousers: '#f0c09a', hair: '#e0b04a', size: 1.2 }); kit.cone(q.g, b, 0.17, 0.24, 0, 0.1, 0); return [p, q] })
    const painters = [0, 1, 2].map((i) => { const p = kit.person(eke, 0, 0.1, 0, { coat: '#ffffff', trousers: '#ffffff', hat: '#ffffff', size: 1.3, turn: Math.PI }); kit.rod(p.armR, '#8a5a3a', [0.03, -0.15, 0], [0.03, -0.15, 0.28], 0.012); kit.box(p.armR, '#f7f3e8', 0.16, 0.05, 0.05, 0.03, -0.17, 0.28); return { p, i } })
    const waltz = '64:1 67:.5 72:1.5 71:.5 72:.5 71:.5 67:1 64:1 62:1 65:.5 71:1.5 69:.5 67:2'
    act('restaurant', eke, {
      seconds: 13,
      cues: [[0.1, () => sound.tune(waltz, { bpm: 200, voice: 'brass', vol: 0.07 })], [3.8, () => sound.tune('64 62 60 57:2', { bpm: 120, voice: 'brass', vol: 0.05 })], [5, () => sound.hiss({ from: 300, to: 900, dur: 1.6, vol: 0.09 })], ...[7, 7.4, 7.8, 8.2].map((s): [number, () => void] => [s, () => { sound.hiss({ from: 1600, to: 2600, dur: 0.2, vol: 0.1 }); sparks.burst(at(eke, (s - 7.6) * 2.4, 0.7, 0.8), { n: 16, colors: ['#ffffff', '#4f7a48', '#9a7a58'], up: 1.8 }) }]), [9, () => sound.tune(waltz, { bpm: 220, voice: 'brass', vol: 0.08 })], [12, () => sparks.burst(at(eke, 0, 1.6, 0.6), { n: 30 })]],
      play(t) {
        const sad = hold(t, 4.6, 5.6, 8.3, 8.4)
        size(ruin, t > 4.6 && t < 8.4 ? 1 : 0); ruin.scale.y = Math.max(0.01, sad)
        dancers.forEach(([p, q], i) => {
          const k = t < 5 ? hold(t, 0.05, 0.5, 3.9 + i * 0.12, 4.4 + i * 0.12) : hold(t, 8.7 + i * 0.1, 9.1 + i * 0.1, 12.4, 12.9), a = t * 2.6 + i * 1.4, x = -1.35 + i * 0.9 + 0.12 * Math.sin(t * 1.3 + i)
          for (const [w, s] of [[p, 1], [q, -1]] as const) { size(w.g, k, 1.25); w.g.position.set(x + Math.cos(a) * 0.15 * s, 0.1 + 0.05 * Math.abs(Math.sin(t * 5.2 + i)), 0.86 + Math.sin(a) * 0.12 * s); w.g.rotation.set(0, Math.atan2(-Math.cos(a) * s, -Math.sin(a) * s), 0); w.armL.rotation.x = w.armR.rotation.x = -1.35 }
        })
        painters.forEach(({ p, i }) => { const k = hold(t, 6.3 + i * 0.15, 6.7 + i * 0.15, 8.4, 8.8); size(p.g, k, 1.3); p.g.position.x = -1 + i * 1 + 0.3 * Math.sin(t * 3 + i); p.g.position.z = 0.88; p.armR.rotation.x = -2 + 0.7 * Math.sin(t * 11 + i) })
      },
      focus: 0.28, look: [0, 1.5, 0.4],
    })

    // ---------- Norway Cup ----------
    const plain = site(3, -4.6, SPOT.cup)
    const pitch = kit.live(plain, 3, H, -4.6)
    const lines = (g: T.Object3D, w: number, d: number, y: number) => { for (const s of [-1, 1]) { kit.box(g, '#ffffff', w, 0.012, 0.05, 0, y, (s * d) / 2); kit.box(g, '#ffffff', 0.05, 0.012, d, (s * w) / 2, y, 0) } kit.box(g, '#ffffff', 0.05, 0.012, d, 0, y, 0); kit.ring(g, '#ffffff', d * 0.17, 0.022, 0, y, 0).rotation.x = Math.PI / 2 }
    const goals = (g: T.Object3D, x: number, w: number, h: number) => { for (const s of [-1, 1]) { for (const z of [-w / 2, w / 2]) kit.rod(g, '#ffffff', [s * x, 0, z], [s * x, h, z], 0.03); kit.rod(g, '#ffffff', [s * x, h, -w / 2], [s * x, h, w / 2], 0.03); for (let i = 0; i < 5; i++) kit.rod(g, '#e4eaee', [s * x, h, -w / 2 + (i * w) / 4], [s * (x + 0.3), 0, -w / 2 + (i * w) / 4], 0.008) } }
    for (let i = 0; i < 8; i++) kit.box(pitch, i % 2 ? '#79b454' : '#86c160', 0.75, 0.03, 3.6, -2.625 + i * 0.75, 0.005, 0)
    lines(pitch, 5.8, 3.4, 0.035); goals(pitch, 2.9, 1.15, 0.62)
    const [sx, sy, sz] = on(SPOT.second), second = kit.group(root, sx, sy, sz); second.scale.setScalar(0.75);  for (let i = 0; i < 6; i++) kit.box(second, i % 2 ? '#79b454' : '#86c160', 0.75, 0.025, 2, -1.875 + i * 0.75, 0.005, 0); lines(second, 4.3, 1.85, 0.03); goals(second, 2.15, 0.8, 0.5)
    const flags: [string, string, string][] = [['#ba1f33', '#ffffff', '#1d3a72'], ['#1a9a4a', '#ffdf3a', '#24408a'], ['#ffffff', '#ffffff', '#d2203a'], ['#f2c230', '#1f1a20', '#c8372d'], ['#2f7fd0', '#ffffff', '#ffffff'], ['#f08a2e', '#ffffff', '#1a9a4a'], ['#c8372d', '#c8372d', '#ffd24a']]
    const pennant = (g: T.Object3D, i: number, h: number) => { const [a, b, c] = flags[i % 7]; kit.rod(g, '#f2efe8', [0, 0, 0], [0, h, 0], 0.016); if (i % 7 === 0) { kit.box(g, a, 0.42, 0.28, 0.012, 0.22, h - 0.28, 0); kit.box(g, b, 0.42, 0.08, 0.016, 0.22, h - 0.18, 0); kit.box(g, b, 0.08, 0.28, 0.016, 0.16, h - 0.28, 0); kit.box(g, c, 0.42, 0.04, 0.02, 0.22, h - 0.16, 0); kit.box(g, c, 0.04, 0.28, 0.02, 0.16, h - 0.28, 0) } else { [a, b, c].forEach((q, j) => kit.box(g, q, 0.42, 0.094, 0.014, 0.22, h - 0.094 * (j + 1), 0)) } }
    for (let i = 0; i < 7; i++) pennant(kit.group(plain, 0.1 + i * 0.97, H, -6.65), i, 1.15)
    for (const [x, z, c] of [[6.7, -5.9, '#e9b23b'], [7.6, -5.4, '#d8573c'], [6.8, -4.6, '#fffaf0']] as const) { kit.cone(plain, c, 0.42, 0.5, x, H, z, 4); kit.box(plain, '#4a3a34', 0.14, 0.24, 0.02, x + 0.05, H, z + 0.29) }
    // Seen from a parent: children are a shirt, a head and a great deal of running.
    const player = (shirt: string, hair: string) => { const g = kit.live(pitch); kit.lathe(g, shirt, [[0, 0.2], [0.13, 0.2], [0.11, 0.33], [0.08, 0.42], [0, 0.45]], 0, 0, 0, 10); kit.disk(g, '#ffffff', 0.12, 0.09, 0, 0.13, 0, 0.12, 10); for (const s of [-1, 1]) { kit.rod(g, '#f0c09a', [s * 0.05, 0, 0], [s * 0.05, 0.15, 0], 0.026); kit.rod(g, shirt, [s * 0.09, 0.38, 0], [s * 0.19, 0.26, 0.04], 0.03) } kit.ball(g, ['#f0c09a', '#8a5a3a', '#d9a273'][Math.floor(dice(hair.length + shirt.charCodeAt(2), hair.charCodeAt(1)) * 3)], 0.1, 0, 0.54, 0); kit.ball(g, hair, 0.105, 0, 0.57, -0.02, 0.085); g.scale.setScalar(1.15); return g }
    const reds = Array.from({ length: 5 }, (_, i) => player('#d8302a', ['#e0b04a', '#2b2024', '#6d4630', '#1f1a20', '#c96a35'][i])), blues = Array.from({ length: 5 }, (_, i) => player('#2f62c8', ['#2b2024', '#e0b04a', '#1f1a20', '#6d4630', '#e6d8b0'][i]))
    const keeper = player('#f2c230', '#8a4a2a'), daisy = kit.live(keeper, 0.2, 0.28, 0.08); for (let i = 0; i < 5; i++) kit.ball(daisy, '#ffffff', 0.035, Math.cos((i / 5) * TAU) * 0.045, 0.14 + Math.sin((i / 5) * TAU) * 0.045, 0); kit.ball(daisy, '#ffd24a', 0.028, 0, 0.14, 0.02); kit.rod(daisy, '#4f8f48', [0, 0, 0], [0, 0.13, 0], 0.01)
    const ball = kit.live(pitch); kit.ball(ball, '#ffffff', 0.11); for (const [x, y, z] of [[0, 1, 0], [0.8, 0.2, 0.5], [-0.7, 0.3, 0.6], [0, -0.4, 0.9], [0.3, 0.2, -0.9], [-0.6, -0.4, -0.6]]) kit.ball(ball, '#1f1a20', 0.035, x * 0.085, y * 0.085, z * 0.085)
    const homes: P2[] = [[-0.5, 0.2], [-1.1, -0.9], [-1.2, 0.9], [-2, 0], [-0.4, -0.5]]
    const run = new T.CatmullRomCurve3([[0, 0], [-1.2, 0.9], [-1.9, -0.6], [-0.4, -1], [0.6, 0.6], [1.5, 0.9], [1.9, 0]].map(([x, z]) => v3(x, 0.14, z)))
    const game = (t: number) => {
      const k = ramp(t, 0.6, 5.2), roll = part(t, 5.2, 7.2), b = run.getPoint(k), done = ramp(t, 10.2, 11.4)
      if (roll > 0) b.set(lerp(1.9, 3.12, roll), 0.14, 0.32 * roll)
      const lead = run.getPoint(Math.max(0, k - 0.05)), pile = ramp(t, 7.5, 8.3) * (1 - done)
      b.lerp(v3(0, 0.14, 0), done); ball.position.copy(b); ball.position.y += 0.35 * Math.abs(Math.sin(t * 3.3)) * hold(t, 0.8, 1, 4.8, 5.2); ball.rotation.set(t * 4 * hold(t, 0.6, 0.8, 7, 7.2), 0, -t * 5 * hold(t, 0.6, 0.8, 7, 7.2))
      ;[...reds, ...blues].forEach((g, i) => {
        const blue = i > 4, [hx, hz] = homes[i % 5], home = v3(blue ? -hx : hx, 0.035, blue ? -hz : hz)
        const a = i * 0.63 + t * 0.9, r = 0.42 + 0.14 * (i % 3), swarm = v3(lead.x + Math.cos(a) * r * 1.15, 0.035, lead.z + Math.sin(a) * r), join = ramp(t, 0.3 + (i % 5) * 0.07, 1.1 + (i % 5) * 0.07) * (1 - done)
        const heap = v3(1.7 + Math.cos(i * 2.1) * (i < 5 ? 0.34 : 0.75), 0.035 + (i < 5 ? 0.1 * i : 0), Math.sin(i * 2.1) * (i < 5 ? 0.34 : 0.75))
        const p = home.lerp(swarm, join).lerp(heap, pile); g.position.copy(p)
        const busy = hold(t, 0.4, 0.7, 5.3, 5.6)
        g.position.y += 0.14 * Math.abs(Math.sin(t * 12 + i * 1.7)) * busy + 0.35 * Math.abs(Math.sin(t * 8 + i)) * hold(t, 7.3, 7.7, 9.7, 10.2) * (i % 5 > 1 ? 1 : 0.3)
        g.rotation.set(0.25 * busy, join > 0.05 ? Math.atan2(b.x - g.position.x, b.z - g.position.z) : (blue ? -1 : 1) * Math.PI / 2, 0.18 * Math.sin(t * 12 + i * 1.7) * busy)
      })
      // The goalkeeper has found something better to do.
      const pick = 0.5 + 0.5 * Math.sin(t * 2.2); keeper.position.set(2.62, 0.035, -0.28); keeper.rotation.set(0.35 * pick * (1 - ramp(t, 7.2, 7.5)), lerp(0.25, 1.3, ramp(t, 7.2, 7.6) * (1 - done)), 0); daisy.position.y = 0.28 + 0.12 * (1 - pick)
      keeper.position.y += 0.3 * Math.abs(Math.sin(t * 7)) * hold(t, 8, 8.3, 9.7, 10.1)
    }
    act('norwaycup', pitch, {
      seconds: 11.5,
      cues: [[0.3, () => sound.tune('91:.3 r:.2 91:1', { bpm: 200, voice: 'glass', vol: 0.12 })], ...Array.from({ length: 9 }, (_, i): [number, () => void] => [0.9 + i * 0.5, () => { sound.note(41, { voice: 'wood', dur: 0.09, vol: 0.2 }); sparks.burst(at(ball), { n: 5, colors: ['#79b454', '#a98a5a'], up: 1, size: 0.04 }) }]), [5.4, () => sound.glide(420, 760, { dur: 1.7, vol: 0.05 })], [7.2, () => { sound.tune('67 67 67 72:2 67 72:3', { bpm: 330, voice: 'brass', vol: 0.09 }); sound.hiss({ from: 700, to: 1500, dur: 2.4, vol: 0.18 }); sparks.burst(at(pitch, 2.7, 0.6, 0), { n: 50, up: 2.8, speed: 2, colors: ['#d8302a', '#2f62c8', '#ffd24a', '#ffffff'] }) }], [9, () => sound.tune('91:.3 91:.3 91:1.2', { bpm: 200, voice: 'glass', vol: 0.12 })]],
      play: game, focus: 0.24, look: [0.5, 1.0, 0.2],
    })

    // ---------- the tram ----------
    const wagon = (body: string, band: string) => {
      const g = kit.live(root), n = kit.live(g)
      kit.box(n, '#3d3a42', 1.5, 0.1, 0.34, 0, 0.04, 0); kit.box(n, band, 1.72, 0.2, 0.46, 0, 0.12, 0); kit.box(n, body, 1.72, 0.27, 0.45, 0, 0.32, 0); kit.box(n, '#6a6a70', 1.66, 0.07, 0.42, 0, 0.59, 0)
      for (const s of [-1, 1]) kit.disk(n, band, 0.23, 0.2, s * 0.82, 0.12, 0, 0.23, 14)
      const panes = kit.live(n); return { g, n, panes }
    }
    const tram = wagon('#d9d6cf', '#c0322b')
    for (let i = 0; i < 6; i++) kit.box(tram.panes, kit.window, 0.2, 0.17, 0.47, -0.66 + i * 0.265, 0.37, 0); for (const s of [-1, 1]) { kit.box(tram.panes, kit.window, 0.03, 0.18, 0.32, s * 0.86, 0.36, 0); kit.ball(tram.panes, kit.glow('#fff2b8', '#fff7dd'), 0.045, s * 1.04, 0.2, 0) } kit.tube(tram.n, '#33394a', [[0, 0.65, 0], [-0.16, 0.8, 0], [0.12, 0.98, 0]], 0.012)
    const ride = (g: T.Object3D, k: number) => { const p = spot(k, 0, 0.05), d = line.getTangentAt(k); g.position.copy(p); g.rotation.set(0, Math.atan2(-d.z, d.x), Math.asin(d.y), 'YZX') }
    const stop = near(P(...SPOT.stop)); ride(tram.g, stop)
    sight('tram', tram.g, 0.95)
    const curb = (o: number, off: number) => spot(stop + o, off, 0)
    const halt = (k: number, len = 1.9) => { const v = curb(k - stop, -0.72), d = line.getTangentAt(k), p = kit.group(root, v.x, v.y, v.z); p.rotation.y = Math.atan2(-d.x, -d.z); kit.box(p, '#c9c1b3', 0.5, 0.07, len); return p }
    halt(stop); { const p = halt(near(P(59.8979, 10.7592)), 1.1); kit.rod(p, '#5b6670', [-0.15, 0, -0.4], [-0.15, 0.7, -0.4], 0.02); kit.box(p, '#3b7ea1', 0.05, 0.2, 0.3, -0.15, 0.55, -0.4) }
    // The rails in front of the tram, as a little stage: x points downhill across the track, z back along it.
    const FRONT = stop - 0.036, queueing = kit.group(root), front = v3(0, 0.03, 0)
    { const v = spot(FRONT), d = line.getTangentAt(FRONT); queueing.position.copy(v); queueing.rotation.y = Math.atan2(-d.x, -d.z) }
    const foot = (x: number, z: number) => { const v = at(queueing, x, 0, z); return Math.max(0, g(v.x, v.z) - queueing.position.y) + 0.03 }
    const boss = kit.person(queueing, 0, 0, 0, { coat: '#4a4a55', trousers: '#33333c', hair: '#8a8580', size: 1.5 }), stopSign = kit.live(boss.g, 0.2, 0.2, 0.12); kit.rod(stopSign, '#8a5a3a', [0, 0, 0], [0, 0.42, 0], 0.014); kit.disk(stopSign, '#d2203a', 0.15, 0.03, 0, 0.5, 0).rotation.x = Math.PI / 2; kit.box(stopSign, '#ffffff', 0.2, 0.05, 0.05, 0, 0.485, 0.01); kit.disk(boss.head, '#2b2430', 0.12, 0.02, 0, 0.12, 0); kit.disk(boss.head, '#2b2430', 0.08, 0.1, 0, 0.12, 0)
    const papers = Array.from({ length: 14 }, (_, i) => { const g = kit.live(queueing); kit.box(g, i % 2 ? '#fffaf0' : '#f2ead6', 0.4, 0.085, 0.3); kit.box(g, '#5a6f9a', 0.24, 0.005, 0.02, 0, 0.085, 0.03); kit.box(g, '#5a6f9a', 0.24, 0.005, 0.02, 0, 0.085, -0.05); return g })
    const folk = ['#e9b23b', '#3b7ea1', '#5b9a63', '#d8573c', '#8a5a9e'].map((coat, i) => kit.person(queueing, 0, 0, 0, { coat, hair: ['#e0b04a', '#2b2024', '#d9d5cf', '#6d4630', '#8a4a2a'][i], size: 1.35 }))
    act('tram', tram.g, {
      seconds: 14,
      cues: [[0.4, () => sound.tune('48 45', { bpm: 200, voice: 'brass', vol: 0.12 })], ...papers.map((_, i): [number, () => void] => [1.7 + i * 0.2, () => sound.note(55 + i, { voice: 'wood', dur: 0.08, vol: 0.13 })]), [5, () => sound.glide(420, 200, { dur: 0.7, vol: 0.08 })], [6.2, () => sound.tune('86 86 86', { bpm: 380, voice: 'bell', vol: 0.12 })], [6.6, () => sound.hiss({ from: 260, to: 700, dur: 3, vol: 0.08 })], [6.7, () => sparks.burst(at(tram.g, 0, 1, 0), { n: 40, up: 2.4 })], [12.4, () => sound.tune('86 86', { bpm: 380, voice: 'bell', vol: 0.12 })]],
      play(t) {
        const go = ramp(t, 6.4, 9.8) - ramp(t, 9.9, 13.6); ride(tram.g, stop - 0.45 * go); tram.n.position.y = 0.012 * Math.sin(t * 30) * hold(t, 6.4, 6.7, 13, 13.6)
        const here = t > 0.02 && t < 13.9, off = ramp(t, 5.3, 6.3)
        boss.g.visible = here && t < 6.4; boss.g.position.set(front.x - 1.6 * off - 0.9 * (1 - ramp(t, 0, 0.5)), front.y, front.z + 0.5 * off); boss.g.rotation.y = lerp(0.1 * Math.sin(t * 2), -1.4, ramp(t, 5.1, 5.4)); boss.armR.rotation.x = -0.6; boss.walk(t * 11, 0.5 * hold(t, 5.2, 5.4, 6.2, 6.4)); boss.head.rotation.y = 0.5 * Math.sin(t * 7) * hold(t, 2, 2.2, 4.8, 5)
        papers.forEach((g, i) => { const a = 1.4 + i * 0.2, k = part(t, a, a + 0.32), from = folk[i % 5].g.position; g.visible = k > 0 && t < 6.5; const x = front.x - 0.42 - 0.32 * (i % 2), y = 0.03 + Math.floor(i / 2) * 0.09; g.position.set(lerp(from.x, x, k), lerp(0.6, y, k) + 0.8 * hop(t, a, a + 0.32), lerp(from.z, front.z + 0.34, k)); g.rotation.y = k * 0.25 * (dice(i) - 0.5) + (1 - k) * 3; g.scale.setScalar(1 - ramp(t, 6, 6.4) * 0.99) })
        folk.forEach((p, i) => { const come = ramp(t, 0.6 + i * 0.12, 1.4 + i * 0.12), leave = ramp(t, 13, 13.8), cheer = hold(t, 5.4, 5.8, 8.6, 9.4) + hold(t, 11.8, 12.2, 13, 13.4); p.g.visible = here; p.g.scale.setScalar(1.35 * Math.max(0.01, come * (1 - leave))); p.g.position.set(front.x - 1.15 - (i % 2) * 0.42, foot(front.x - 1.15 - (i % 2) * 0.42, front.z - 0.95 + i * 0.42) + 0.16 * Math.abs(Math.sin(t * 8 + i)) * cheer, front.z - 0.95 + i * 0.42); p.g.rotation.y = 1.25; p.armL.rotation.z = -2.6 * cheer; p.armR.rotation.z = 2.6 * cheer; p.armR.rotation.x = -1.2 * Math.max(0, Math.sin(t * 9 + i)) * hold(t, 1.3, 1.5, 4.4, 4.7) })
      },
      focus: 0.28, look: kit.live(tram.n, 0, 0.8, 0),
    })

    // ---------- the secret night run ----------
    const NIGHT = near(P(59.8952, 10.7615)), stand = spot(NIGHT, -1.05), snap = kit.live(root, stand.x, stand.y, stand.z), man = kit.person(snap, 0, 0, 0, { coat: '#8a6a48', trousers: '#33333c', hair: '#4a3426', size: 1.45, turn: 0.35 })
    kit.disk(man.head, '#5a4432', 0.13, 0.02, 0, 0.12, 0); kit.disk(man.head, '#5a4432', 0.08, 0.09, 0, 0.12, 0); const cam = kit.live(man.g, 0, 0.3, 0.13); kit.box(cam, '#22202b', 0.13, 0.085, 0.06); kit.disk(cam, '#8b98a8', 0.03, 0.05, 0, 0.042, 0.03).rotation.x = Math.PI / 2; kit.box(cam, '#dfe6ea', 0.05, 0.05, 0.03, 0.04, 0.085, 0)
    man.armL.rotation.set(-1.1, 0, 0.2); man.armR.rotation.set(-1.1, 0, -0.2)
    { const v = spot(NIGHT - 0.028, -1.1); kit.lamp(root, v.x, v.z, v.y, 1.05) } for (const [x, z] of [[-4.6, 4.6], [-9.7, 3.4], [-6.6, 0.9], [-0.4, 1.5]] as P2[]) kit.lamp(root, x, z, g(x, z), 0.9)
    const ghost = wagon('#8fb0c8', '#33567a'), lights = kit.live(ghost.n), shut = kit.live(ghost.n)
    for (let i = 0; i < 6; i++) { kit.box(lights, kit.lit('#ffe2a0'), 0.2, 0.17, 0.47, -0.66 + i * 0.265, 0.37, 0); kit.box(shut, '#24304a', 0.2, 0.17, 0.465, -0.66 + i * 0.265, 0.37, 0) }
    const guilty = [-0.5, 0, 0.5].map((x) => { const p = kit.person(ghost.n, x, 0.6, 0, { coat: '#a3acc8', trousers: '#5a607a', size: 1.25, hair: '#8a8580' }); kit.disk(p.head, '#1f2230', 0.12, 0.02, 0, 0.12, 0); kit.disk(p.head, '#1f2230', 0.08, 0.1, 0, 0.12, 0); return p })
    const flash = kit.halo(snap, '#ffffff', 7, 0.1, 0.55, 0.5, { always: true, strength: 1 }), photo = kit.live(snap); kit.box(photo, kit.lit('#fff6e4'), 1.5, 1.2, 0.04); kit.box(photo, '#2a2f45', 1.3, 0.85, 0.05, 0, 0.27, 0); kit.box(photo, kit.lit('#aeb9c9'), 0.95, 0.3, 0.06, 0, 0.42, 0.005); kit.box(photo, '#7f8794', 0.95, 0.12, 0.065, 0, 0.42, 0.005); for (let i = 0; i < 5; i++) kit.box(photo, kit.lit('#fff0b0'), 0.12, 0.1, 0.07, -0.36 + i * 0.18, 0.58, 0.005); for (let i = 0; i < 3; i++) { kit.ball(photo, kit.lit('#f0dcc0'), 0.055, -0.28 + i * 0.28, 0.82, 0.03, 0.06, 0.02); kit.box(photo, '#11131c', 0.13, 0.05, 0.05, -0.28 + i * 0.28, 0.87, 0.012) }
    secret('nightrun', snap, {
      seconds: 11, when: 'night', otherwise: 'A man with a camera, out for a walk. He says the interesting trams only run after dark.',
      cues: [...[0.6, 1.5, 2.4, 3.3, 4.2].map((s): [number, () => void] => [s, () => { sound.tune('50 r 53 r', { bpm: 480, voice: 'wood', vol: 0.1 }); sound.hiss({ from: 200, to: 320, dur: 0.5, vol: 0.05 }) }]), [5.6, () => { sound.hiss({ from: 5000, to: 1500, dur: 0.35, vol: 0.3 }); sound.note(96, { voice: 'glass', dur: 0.4 }) }], [5.9, () => sound.tune('57 56 55:3', { bpm: 260, voice: 'brass', vol: 0.12 })], [7.4, () => sound.hiss({ from: 300, to: 1200, dur: 1.2, vol: 0.14 })], [8.5, () => sound.found()]],
      play(t) {
        // Tiptoes down the hill, a few metres at a time.
        const steps = [0.6, 1.5, 2.4, 3.3, 4.2], crept = steps.reduce((s, a) => s + ramp(t, a, a + 0.6), 0) / 5, flee = ramp(t, 7.3, 8.6), k = NIGHT + 0.012 + 0.17 * (1 - crept) + 0.17 * flee
        ride(ghost.g, k); size(ghost.g, hold(t, 0.05, 0.5, 8.3, 8.7), 1.12)
        ghost.n.position.y = 0.1 * steps.reduce((s, a) => s + hop(t, a, a + 0.6), 0); ghost.n.rotation.x = 0.09 * Math.sin(t * 10.5) * (t < 5.2 ? 1 : 0)
        const caught = t > 5.6; lights.visible = caught && t < 10; shut.visible = !lights.visible
        guilty.forEach((p, i) => { const h = hold(t, 5.65, 5.85, 7.2, 7.5); p.g.rotation.y = lerp(Math.PI / 2 * Math.sin(t * 2.4 + i), 0, h); p.armL.rotation.z = -2.8 * h; p.armR.rotation.z = 2.8 * h; p.g.position.y = 0.62 + 0.18 * hop(t, 5.6, 5.95) })
        flash.scale.setScalar(Math.max(0.001, 9 * hold(t, 5.55, 5.62, 5.7, 6.2))); flash.visible = t > 5.5 && t < 6.25
        man.g.rotation.y = 0.35 + 0.35 * ramp(t, 3, 5) * (1 - ramp(t, 9.8, 10.6)); cam.position.y = 0.3 + 0.13 * hold(t, 4.6, 5.2, 6.4, 7); const lift = hold(t, 4.6, 5.2, 6.4, 7); man.armL.rotation.x = man.armR.rotation.x = -1.1 - 0.6 * lift
        const show = pop(part(t, 7.9, 8.4)) * (1 - ramp(t, 10.3, 10.8)) * (t > 7.9 ? 1 : 0); size(photo, show, 1); photo.position.set(0.1, 1.05, 0.35); photo.rotation.set(-0.25, -0.25, 0.06 * Math.sin(t * 2))
      },
      idle(t) { man.head.rotation.y = 0.7 * Math.sin(t * 0.8) },
      focus: 0.28, look: [0.7, 1.35, 0.6], photo: 6.3,
    })

    // ---------- the evening of The Scream ----------
    const bend = site(-2.6, 0.5, SPOT.munch, -0.45)
    const evening = kit.live(bend, -2.5, H, 0.5), party = kit.live(root), who = (c: string, hair: string, s: number) => kit.person(party, 0, 0, 0, { coat: c, trousers: '#1f2230', skin: '#ecd3a8', hair, size: s })
    const munch = who('#26283a', '#8a5a34', 1.8), howl = screaming(kit, party), friends = ['#1f2230', '#2d2733'].map((c) => { const p = who(c, '#3b2a20', 1.7); kit.disk(p.head, '#15161f', 0.09, 0.17, 0, 0.12, 0); kit.disk(p.head, '#15161f', 0.13, 0.02, 0, 0.12, 0); return p })
    const fence = kit.group(evening, 2.5, -H, -0.5)
    for (let i = 0; i < 11; i++) { const x = -4.7 + i * 0.36, z = 0.72 + i * 0.105 + (i > 5 ? (i - 5) * 0.03 : 0); kit.rod(fence, '#9a7a58', [x, H - 0.45, z + 0.16], [x, H + 0.34, z + 0.16], 0.022); if (i < 10) for (const y of [0.18, 0.31]) kit.rod(fence, '#9a7a58', [x, H + y, z + 0.16], [x + 0.36, H + y, z + 0.265 + (i > 4 ? 0.03 : 0)], 0.017) }
    evening.updateWorldMatrix(true, false)
    const uphill = new T.CatmullRomCurve3([...[-1.9, -1, -0.1].map((x): P2 => { const v = at(evening, x, 0, 0.36 + 0.3 * x); return [v.x, v.z] }), ...way([59.9008, 10.7672], [59.9, 10.7658], [59.8997, 10.7635])].map(([x, z]) => v3(x, 0, z))), long = uphill.getLength()
    /** Somebody on the way along the fence and up the path, `far` along it and `off` to the side. `back` is how much they look back. */
    const pass = (o: T.Object3D, far: number, off: number, back = 0) => { const v = uphill.getPointAt(Math.min(1, far / long)), d = uphill.getTangentAt(Math.min(1, far / long)), x = v.x - d.z * off, z = v.z + d.x * off; o.position.set(x, Math.max(g(x, z), g(v.x, v.z) - 0.05) + 0.05, z); o.rotation.y = Math.atan2(d.x, d.z) + back }
    const STOP = 1.7, HILL = 2.96, perch = v3(); { const o = kit.group(root); pass(o, STOP, 0); perch.copy(o.position) }
    const lens = kit.live(root), glowSea = new T.MeshBasicMaterial({ color: '#ff6a24', transparent: true, opacity: 0, depthWrite: false }), tide = kit.live(root, 0, 0.012, 0); kit.disk(tide, glowSea, R - 0.05, 0.004, 0, 0, 0, R - 0.05, 60)
    // The sky stands around the edge of the fjord, and can only be seen from the hill: from outside it would hide everything.
    const blood = strokes(kit.live(root), BLOOD), rim = (a: number) => { const x = Math.sin(a), z = Math.cos(a), b = perch.x * x + perch.z * z; return -b + Math.sqrt(b * b - perch.x ** 2 - perch.z ** 2 + (R + 0.6) ** 2) }
    act('viewpoint', evening, {
      seconds: 14, solo: true, // the whole fjord turns red
      cues: [...Array.from({ length: 7 }, (_, i): [number, () => void] => [0.4 + i * 0.4, () => sound.note(i % 2 ? 50 : 53, { voice: 'wood', dur: 0.07, vol: 0.1 })]), [3, () => { sound.glide(110, 165, { dur: 4, vol: 0.12 }); sound.glide(116, 175, { dur: 4, vol: 0.1 }) }], [5.7, () => { sound.glide(300, 620, { dur: 3.4, vol: 0.09, type: 'triangle' }); sound.glide(311, 655, { dur: 3.4, vol: 0.08, type: 'triangle' }); sound.hiss({ from: 400, to: 1600, dur: 3.4, vol: 0.1 }) }], [11, () => sound.glide(420, 200, { dur: 0.8, vol: 0.06 })], [11.9, () => sound.tune('64 67', { bpm: 300, voice: 'wood' })]],
      play(t) {
        const here = t > 0.02 && t < 13.9, red = hold(t, 2.8, 5.2, 11.8, 13.6), fear = hold(t, 5.3, 5.9, 10.8, 11.4), out = 1 - part(t, 13.4, 13.8), turn = ramp(t, 3, 3.6), gone = ramp(t, 11.7, 13.8)
        // Munch stops and looks at the fjord. For as long as the sky screams he is the one in the painting.
        const far = lerp(0.45, STOP, part(t, 0, 3)) + 2 * gone, odd = part(t, 5, 5.3) * (1 - part(t, 11.2, 11.5)), walks = hold(t, 0, 0.1, 2.8, 3) + hold(t, 11.7, 11.9, 13.6, 13.8)
        size(munch.g, here ? (1 - odd) * out : 0, 1.8); pass(munch.g, far, -0.05, -1.5 * turn * (1 - ramp(t, 11.4, 11.8))); munch.walk(t * (t > 9 ? 13 : 8), 0.6 * walks)
        size(howl.g, odd, 1.45); pass(howl.g, STOP, -0.05); howl.g.rotation.y = HILL + 0.05 * Math.sin(t * 2.4); howl.g.position.x += 0.012 * Math.sin(t * 40) * fear; howl.g.rotation.z = 0.06 * Math.sin(t * 2.4) * fear; howl.cry(fear)
        // The friends have not heard a thing. In the end they turn round: is he coming?
        friends.forEach((p, i) => { const f = 0.8 + i * 0.5 + 0.46 * Math.min(t, 7), look = hold(t, 10.9, 11.4, 12.8, 13.2); size(p.g, here ? out : 0, 1.7); pass(p.g, f, i ? 0.14 : -0.16, 2.9 * look); p.walk(t * 8 + i, t < 7 ? 0.6 : 0); p.armR.rotation.z = (2.4 + 0.3 * Math.sin(t * 12)) * hold(t, 11.2, 11.5, 12.6, 12.9) * (i ? 0 : 1) })
        glowSea.opacity = 0.6 * red; tide.visible = red > 0.01; blood.mesh.visible = red > 0.01
        if (red > 0.01) blood.lay((u, v, to) => { const a = -0.05 + (0.5 - u) * 2.7, d = rim(a), up = Math.max(0, (t < 8 ? ramp(red * 1.5 - 0.5 * Math.abs(u - 0.5), 0, 1) : red) * 0.72 * v + 0.05 * sway(u, v, t) * Math.min(1, v * 5) * (0.4 + 0.6 * red) * red); to.set(perch.x + Math.sin(a) * d, -0.7 + (d * up) * 1.25, perch.z + Math.cos(a) * d) })
        lens.position.copy(perch).add({ x: 0, y: lerp(0.7, 0.8, ramp(t, 3, 6)), z: 0 })
      },
      // First from the town, like everybody else. Then from the hill, as in the painting: the path, the fence, the bay.
      walk: [[0, -30, 24, 0.62], [2.6, -30, 24, 0.62], [5.7, -172, 18, 0.4], [14, -172, 18, 0.4]],
      focus: 0.29, look: lens, photo: 8,
    })

    // ---------- the carvings, and the sea that used to reach them ----------
    const slab = kit.live(root, ...on(SPOT.carvings)), SY = slab.position.y, chalk = '#efe2cf'
    slab.rotation.y = -0.08
    const rock = kit.group(slab, 0, 0.02, 0.35); rock.rotation.x = -0.62
    kit.cut(rock, '#86807d', [[-1.5, 0], [1.45, -0.05], [1.35, 0.75], [0.9, 1.12], [-0.2, 1.2], [-1.05, 1.05], [-1.45, 0.6]], 0.3, 0, 0, -0.15)
    for (const [x, z, r] of [[-1.5, 0.25, 0.28], [1.5, 0.1, 0.3], [0.9, -0.42, 0.3], [-0.9, -0.4, 0.27], [0, -0.42, 0.3]]) kit.mesh(slab, new T.DodecahedronGeometry(r), '#7a7471', x, 0.08, z)
    const elk = (g: T.Object3D, s: number, horns: boolean) => { const q = (pts: [number, number][], r = 0.02, closed = false) => kit.tube(g, chalk, pts.map(([x, y]): P3 => [x * s, y * s, 0]), r, closed); q([[-0.3, 0.3], [-0.05, 0.36], [0.2, 0.4], [0.36, 0.55], [0.5, 0.5], [0.36, 0.42], [0.24, 0.24], [-0.05, 0.2], [-0.28, 0.2]], 0.02, true); for (const x of [-0.26, -0.18, 0.14, 0.22]) q([[x, 0.22], [x + 0.02, 0.1], [x, 0]], 0.018); q([[-0.12, 0.34], [-0.1, 0.22]], 0.014); q([[0.05, 0.37], [0.06, 0.22]], 0.014); if (horns) q([[0.36, 0.55], [0.3, 0.68], [0.42, 0.74]], 0.016) }
    const drawn = ([[-1.02, 0.12, (g) => elk(g, 1, false)], [0.1, 0.1, (g) => elk(g, 1.15, true)], [-0.42, 0.62, (g) => elk(g, 0.8, false)], [0.62, 0.62, (g) => { kit.tube(g, chalk, [[-0.16, 0.14, 0], [0, 0.08, 0], [0.16, 0.16, 0], [0.22, 0.28, 0], [0.12, 0.22, 0], [0, 0.24, 0]], 0.018, true); kit.tube(g, chalk, [[0.02, 0.09, 0], [0.02, 0.02, 0], [0.06, 0, 0]], 0.014) }], [0.98, 0.16, (g) => { kit.tube(g, chalk, [[0, 0, 0], [0.1, 0.18, 0], [0, 0.42, 0], [-0.1, 0.18, 0]], 0.018, true); for (let i = 0; i < 4; i++) kit.tube(g, chalk, [[-0.07, 0.1 + i * 0.07, 0], [0.07, 0.1 + i * 0.07, 0]], 0.013) }]] as [number, number, (g: T.Object3D) => void][]).map(([x, y, make], i) => { const g = kit.live(slab); make(g); return { g, x, y, i } })
    const flat = (x: number, y: number) => v3(x, 0.02 + y * Math.cos(0.62) + 0.03, 0.35 - y * Math.sin(0.62) + 0.03) // a point on the slab
    const flood = kit.live(root); kit.disk(flood, water, WIDE - 0.03, 1, 0, 0, 0, WIDE - 0.03, 72)
    const canoe = kit.boat(root, 0, 0, { color: '#8a5a3a', len: 1.7, cabin: '' }), hunters = ['#a5764a', '#7d5a3c'].map((coat, i) => kit.person(canoe, i ? 0.35 : -0.35, 0.1, 0, { coat, trousers: coat, hair: '#2b2024', size: 1.25, turn: Math.PI / 2 }))
    for (const p of hunters) kit.rod(p.armR, '#c9a87a', [0.03, -0.5, 0.05], [0.03, 0.3, 0.05], 0.016)
    const fish = kit.live(root); kit.ball(fish, '#e8894a', 0.2, 0, 0.09, 0, 0.09, 0.07); kit.cone(fish, '#d9703a', 0.09, 0.14, -0.17, 0.09, 0, 4).rotation.z = -Math.PI / 2; for (const s of [-1, 1]) kit.ball(fish, '#1f1a20', 0.018, 0.12, 0.12, s * 0.055)
    const stranded = v3(slab.position.x + 2, 0, slab.position.z + 1.5); stranded.y = g(stranded.x, stranded.z) + 0.03
    act('carvings', slab, {
      seconds: 13, solo: true, // the sea covers half of the others
      cues: [[0.3, () => sound.hiss({ from: 300, to: 900, dur: 2.2, vol: 0.18 })], ...[2, 2.3, 2.6, 2.9, 3.2].map((s, i): [number, () => void] => [s, () => { sound.note([57, 60, 64, 72, 67][i], { voice: 'glass', dur: 0.7 }); sparks.burst(drawn[i].g.getWorldPosition(v3()), { n: 8, colors: ['#fff3d6', '#ffd98a'], up: 1 }) }]), [4.2, () => sound.tune('57 60 62 57 60 64 62 60 57 60 62 57', { bpm: 250, voice: 'wood', vol: 0.13 })], [8.6, () => sound.hiss({ from: 900, to: 200, dur: 1.8, vol: 0.18 })], [10.6, () => { sound.tune('76 r 74 r 76', { bpm: 380, voice: 'wood', vol: 0.09 }) }], [12.1, () => { sound.hiss({ from: 2400, to: 700, dur: 0.3, vol: 0.14 }); sparks.burst([stranded.x - 0.2, 0.15, SEA], { n: 14, colors: ['#ffffff', '#9ad6e2'], up: 1.8 }) }]],
      play(t) {
        const high = hold(t, 0.3, 2.2, 8.6, 10.2), level = (SY + 0.45) * high // where the surface is
        flood.scale.y = Math.max(0.01, level); flood.visible = high > 0; school.visible = high < 0.02
        dinghy.visible = today.visible = high < 0.02; // nobody sailed for fun in the Stone Age
        drawn.forEach(({ g, x, y, i }) => {
          const s = 2 + i * 0.3, out = ramp(t, s, s + 0.7), back = ramp(t, 8.5 + i * 0.1, 9.4 + i * 0.1), k = out * (1 - back), swim = (t - s) * 0.55, rest = flat(x, y), a = swim + i * 1.25
          const free = v3(Math.cos(a) * 1.7, level - SY + (i === 3 ? 0.95 + 0.12 * Math.sin(t * 6) : i === 4 ? 0.02 : -0.06) + 0.05 * Math.sin(t * 5 + i), 1.35 + Math.sin(a) * 0.55 + i * 0.05)
          g.position.lerpVectors(rest, free, k); g.position.y += 0.5 * (hop(t, s, s + 0.7) + hop(t, 8.5 + i * 0.1, 9.4 + i * 0.1)); g.rotation.set(-0.62 * (1 - k), k > 0.5 && Math.sin(a) > 0 ? Math.PI : 0, 0.12 * Math.sin(t * 5 + i) * k); g.scale.setScalar(1 + 0.55 * k)
        })
        const sail = part(t, 3.2, 9); canoe.visible = sail > 0 && sail < 1; canoe.position.set(lerp(-7.5, 5, sail), level + 0.03, lerp(12.2, 11, sail) + 0.3 * Math.sin(sail * 6)); canoe.rotation.set(0.05 * Math.sin(t * 3), 0.1, 0.04 * Math.sin(t * 4)); canoe.scale.setScalar(Math.min(1, 8 * Math.min(sail, 1 - sail)) + 0.01)
        hunters.forEach((p, i) => { p.armR.rotation.x = -0.9 + 0.7 * Math.sin(t * 5 + i); p.armL.rotation.x = -0.8 + 0.4 * Math.sin(t * 5 + i) })
        // The land rises. Somebody was not paying attention.
        const flop = Math.abs(Math.sin(t * 7)) * hold(t, 10, 10.3, 11.4, 11.6), away = part(t, 11.5, 12.1); fish.visible = t > 9 && t < 12.15; fish.position.set(stranded.x - 0.2 * away, lerp(Math.max(stranded.y, level + 0.03), 0.1, away) + 0.35 * flop + 1.6 * hop(t, 11.4, 12.1), lerp(stranded.z, SEA, away)); fish.rotation.set(0, away ? -1.4 : 0.4, 0.6 * Math.sin(t * 14) * flop + away * -2); fish.scale.setScalar(1.6)
      },
      focus: 0.26, look: [0, 1.5, 0.6],
    })
  },
})
