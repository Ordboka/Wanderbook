import * as T from 'three'
import { defineScene } from '@/core/types'
import { map } from '@/engine/geo'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import * as vehicles from '@/locations/norway/vehicles'
import { reindeer } from '../../shared'
import place from './location'
import { BLOSSOM, apple, beach, crown, doll, falls, fiddling, limb, massif, mountains, tongue, trunk } from './parts'
import { fallPaint } from '../sogn/land'

type P2 = [x: number, z: number]
type Cue = [at: number, run: () => void]

// Seen from the south. The main fjord comes in from the sea in the south-west, bends at Norheimsund and runs on
// north-east to Eidfjord. Sørfjorden goes straight south from Utne to Odda, with Folgefonna west of it and the
// high plateau Hardangervidda east of it. Distances shrink towards the rim, and the fjords are drawn wider than they are.
const at = map({ center: [60.3, 6.62], perKm: 0.5, near: 20, far: 0.5 })

export default defineScene(place, {
  view: { yaw: -16, pitch: 41, distance: 48, target: [0.2, 0.6, 1.3], portrait: { yaw: -16, pitch: 46, distance: 49, target: [0, 1, -1.4] } },
  outside: { roads: [{ line: [[0.32, 14.6], [0.48, 15.2], [0.64, 15.86]], width: 0.29 }] }, // south from the bridge at Låtefoss
  air: ['lapping', 'birds', 'wind'],
  nearby: { fiddle: 'fiddle', voringsfossen: 'waterfall', steinsdalsfossen: 'waterfall', latefoss: 'waterfall', orchards: 'bees', folgefonna: 'glacier', power: 'hum', bride: 'fiddle', trolltunga: 'troll', rosendal: 'horses' },
  build({ kit, root, sound, sparks, secret, act, every }) {
    const R = 16, G = 0.3, TOP = 3.2
    const sea = kit.water('#22708a', '#6fc4c9'), white = kit.water('#d3ecf4', '#ffffff'), falling = fallPaint(), river = kit.water('#4b9db0', '#d5f1f2')
    kit.island(root, { r: R, top: sea, soil: '#7d6249' })
    const outline: P2[] = [
      // Up the east shore of the main fjord: Mauranger, Jondal, and round the peninsula to Utne.
      [-9.2, 14.5], [-9.2, 11.5], [-8.9, 9], [-8.7, 6.5], [-8.9, 3.8], [-9.3, 1.2], [-8.6, -1.2], [-6.8, -3.1], [-4.2, -4.5], [-2, -5.5], [-1, -5.2], [-1, -3.6],
      // Down Sørfjorden to Odda, and back north on the other side, past Tyssedal and Lofthus to Kinsarvik.
      [-1.4, -1.5], [-1.6, 1], [-1.9, 4], [-2.4, 7], [-2.9, 9.6], [-2.5, 11.2], [-1.2, 11.6], [-0.4, 10.4], [0, 8], [0.4, 5], [0.9, 2], [1.3, -1], [2, -3], [3.2, -4.4],
      // Eidfjorden, and west again along the north side with the arms to Ulvik and Granvin, to Norheimsund.
      [4.4, -5.9], [5.6, -7], [6.8, -7.4], [8.2, -6.9], [9.1, -7], [9.4, -7.9], [9, -9.1], [8.4, -10.4], [8.3, -12.2], [7.2, -12.4], [6.6, -11.3], [5.2, -11.4], [3.6, -11.1], [2.6, -10.7], [2.1, -12.3], [1.1, -12.4], [0.8, -10.5], [-1.5, -9.5], [-4, -8.3], [-6.8, -7.2], [-9.4, -6], [-11.4, -4.2], [-12.6, -2], [-12.9, 1], [-13.2, 4], [-13.7, 7], [-14.4, 9],
      [-19, 6], [-18, -8], [-9, -18], [0, -20], [9, -18], [18, -9], [20, 0], [18, 9], [9, 18], [0, 20], [-7, 18]]
    kit.area(root, '#9cc873', outline, { h: G, rim: R - 0.02 })
    // The same line as points, land on the right. Roads, beaches and mountains keep their distance to it.
    const line = new T.SplineCurve([...outline, outline[0]].map(([x, z]) => new T.Vector2(x, z))).getPoints(outline.length * 9), coast = line.filter((v) => v.length() < R + 0.2)
    beach(kit, root, coast, G)
    const nearest = (x: number, z: number) => coast.reduce((best, v, i) => (Math.hypot(v.x - x, v.y - z) < Math.hypot(coast[best].x - x, coast[best].y - z) ? i : best), 0)
    /** A way along the shore between two spots, so far inland. */
    const inland = (from: P2, to: P2, off: number): P2[] => { const a = nearest(...from), b = nearest(...to), out: P2[] = []; for (let i = a; i <= b; i += 4) { const u = coast[Math.max(0, i - 2)], v = coast[Math.min(coast.length - 1, i + 2)], l = Math.hypot(v.x - u.x, v.y - u.y); out.push([coast[i].x - ((v.y - u.y) / l) * off, coast[i].y + ((v.x - u.x) / l) * off]) } return out }
    const ground = (x: number, z: number) => { let hit = false; for (let i = 0, j = line.length - 2; i < line.length - 1; j = i++) { const p = line[i], q = line[j]; if (p.y > z !== q.y > z && x < ((q.x - p.x) * (z - p.y)) / (q.y - p.y) + p.x) hit = !hit } return hit }
    const spot = (g: T.Object3D, x = 0, y = 0, z = 0) => g.localToWorld(new T.Vector3(x, y, z))
    const size = (g: T.Object3D, k: number) => { g.visible = k > 0.01; g.scale.setScalar(Math.max(0.01, k)) }

    /** A river that ends in the fjord: it stops at the shore and runs down over the stones. */
    const stream = (points: P2[], wide: number, y = G + 0.02) => {
      const pts = new T.CatmullRomCurve3(points.map(([x, z]) => new T.Vector3(x, 0, z))).getSpacedPoints(60), end = pts.findIndex((v) => !ground(v.x, v.z)), a = pts[end - 1], b = pts[end], l = Math.hypot(b.x - a.x, b.z - a.z), u = (b.x - a.x) / l, w = (b.z - a.z) / l, pos: number[] = []
      const m = kit.path(root, river, pts.slice(0, end).filter((_, i) => i % 4 === 0).concat(a).map((v): P2 => [v.x, v.z]), wide, { y })
      const row = (far: number, up: number, k: number) => [-1, 1].map((s) => [a.x + u * far - w * s * wide * k, up, a.z + w * far + u * s * wide * k])
      const rows = [row(0, y, 0.5), row(0.1, y - 0.03, 0.55), row(0.34, 0.012, 0.75)]
      for (let i = 0; i < 2; i++) for (const v of [rows[i][0], rows[i][1], rows[i + 1][0], rows[i][1], rows[i + 1][1], rows[i + 1][0]]) pos.push(...v)
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); kit.mesh(root, g, river)
      return m
    }

    /** Moves the point the camera looks at from stop to stop. The last stop is the first one again: after a show the camera stays, and nothing may jump. */
    const pan = (o: T.Object3D, t: number, stops: [at: number, x: number, y: number, z: number][]) => { const i = stops.findIndex(([at]) => at > t), [b, ...q] = stops[i < 0 ? stops.length - 1 : i], [a, ...p] = stops[i < 1 ? (i < 0 ? stops.length - 1 : 0) : i - 1], k = ramp(t, a, Math.max(b, a + 0.01)); o.position.set(lerp(p[0], q[0], k), lerp(p[1], q[1], k), lerp(p[2], q[2], k)) }

    // ---------- the high plateau ----------
    const rimAt = (a: number): P2 => [Math.cos(a) * (R - 0.12), Math.sin(a) * (R - 0.12)]
    // The gorge of Vøringsfossen is built looking south (+z) around (4.9, -5), then turned to where it really is, at the
    // head of the valley from Eidfjord, looking west.
    const CLEFT = at(60.4269, 7.2511), PHI = -0.9, hinge = kit.group(root, CLEFT[0] - 1.4, 0, CLEFT[1] + 1.4), gorge = kit.group(hinge, -4.9, 0, 5)
    hinge.rotation.y = PHI
    const cleft = ([x, z]: P2): P2 => { const u = x - 4.9, v = z + 5; return [hinge.position.x + u * Math.cos(PHI) + v * Math.sin(PHI), hinge.position.z - u * Math.sin(PHI) + v * Math.cos(PHI)] }
    const front: P2[] = [[9.8, -12.4], [11.2, -9], [10.6, -7.2], ...([[2, -4.6], [3.1, -4.5], [3.6, -5.4], [3.9, -6.5], [5.9, -6.5], [6.3, -5.3], [6.8, -4.3], [7.9, -3.8]] as P2[]).map(cleft),
      [11.4, -0.5], [10, -0.3], [8.6, 0], [7.4, 0.5], [6.7, 1.8], [6, 3.3], [4.7, 4.5], [3.6, 5.3], [2.9, 6], [2.7, 7], [3.2, 7.9], [4.6, 8.4], [6.5, 8.3], [8.5, 7.9], [10.6, 7.6], [12, 7.6], [13.7, 7.4]]
    massif(kit, root, [...front, ...[0.44, 0.25, 0.05, -0.15, -0.35, -0.55, -0.75, -0.88].map(rimAt)], TOP, G, R - 0.04, '#f1f6f9')
    // Bare heather where the wind has taken the snow, and a frozen lake.
    for (const [x, z, a, b, c] of [[8.6, 3.9, 0.85, 0.35, '#b59f74'], [12.8, 0.2, 1.1, 0.4, '#b59f74'], [4.9, 6, 0.6, 0.3, '#a99b78'], [7.7, 7.3, 0.8, 0.28, '#c3ae83'], [12.6, -9.2, 1.1, 0.4, '#b59f74'], [6.8, 4.5, 0.9, 0.35, '#a8d3e2'],
      [13.3, -7, 0.8, 0.35, '#a99b78'], [14.3, 1.7, 0.7, 0.4, '#a8d3e2'], [9.3, 6.2, 0.55, 0.25, '#a8d3e2'], [4.25, 6.8, 0.4, 0.22, '#a8d3e2'], [12.2, -10.4, 0.6, 0.3, '#a8d3e2'], [14.6, -1.2, 0.6, 0.35, '#b59f74']] as const)
      kit.area(root, c, [[x - a, z], [x - a * 0.3, z - b], [x + a * 0.8, z - b * 0.7], [x + a, z + b * 0.3], [x + a * 0.1, z + b]], c === '#a8d3e2' ? { y: TOP + 0.03, h: 0.045 } : { y: TOP, h: 0.015 }) // the streams start under the ice
    // The streams that feed the two waterfalls at the south edge.
    for (const p of [[[9.7, 6.25], [10.2, 6.55], [10.55, 6.95], [10.6, 7.5]], [[4.2, 6.85], [3.75, 7.05], [3.3, 7.28], [2.95, 7.45]]] as P2[][]) kit.path(root, river, p, 0.3, { y: TOP + 0.022 })
    // Hårteigen, the mountain that looks like a hat and shows walkers the way.
    kit.hill(root, 12.1, 5.2, 2.5, 0.8, { colors: ['#f1f6f9', '#e3ebf0', '#f6fafc'], rim: R - 0.1, seed: 3, peak: 1 })
    root.children[root.children.length - 1].position.y = TOP - 0.02
    const hat = kit.group(root, 12.1, TOP + 0.45, 5.2); hat.scale.set(1.3, 1, 0.85); hat.rotation.y = 0.3; kit.disk(hat, '#7f7d83', 1, 0.75, 0, 0, 0, 0.72, 8); kit.disk(hat, '#94918f', 0.76, 0.35, -0.08, 0.7, 0, 0.5, 7); kit.disk(hat, '#f8fbfd', 0.53, 0.14, -0.1, 1.02, 0, 0.3, 7)
    // A cabin for hikers.
    kit.house(root, '#8f3a2e', 12.5, -8.5, { w: 0.55, d: 0.7, h: 0.4, y: TOP - 0.01, turn: 0.8, roof: '#4f5a50' })
    for (const [x, z, r] of [[7.9, 5.6, 0.2], [10.6, 3.4, 0.24], [13.6, 3.1, 0.17], [12.2, -7.6, 0.25], [5.2, 5.2, 0.14], [14.2, -2.4, 0.2]]) kit.ball(root, '#8d8b8f', r, x, TOP + r * 0.2, z, r * 0.6)

    // ---------- Folgefonna ----------
    const FX = -5.4, FZ = 6.4
    const ice = kit.hill(root, FX, FZ, 7.3, 3.5, { stretch: 0.43, rim: R - 0.05, colors: ['#8fbf6c', '#86ad6a', '#8f9586', '#dfeaf0', '#f4f9fc', '#ffffff'], seed: 2, rough: 0.09 })
    const up = (x: number, z: number) => Math.max(G, ice(x, z))
    // Buerbreen, the arm that reaches down into the green, south-west of Odda.
    const arm = new T.CatmullRomCurve3([[-4.9, 8.2], [-4.75, 9.2], [-4.65, 10.2], [-4.6, 11.1]].map(([x, z]) => new T.Vector3(x, 0, z)))
    {
      // Draped over the hill: thick in the middle, thin at the edges, with a blue crack every so often.
      const rows = 26, cols = 6, pos: number[] = [], col: number[] = [], c = new T.Color()
      const at = (i: number, j: number) => {
        const k = i / rows, v = arm.getPoint(k), d = arm.getTangent(k), u = (j / cols) * 2 - 1, w = lerp(0.95, 0.5, k) * Math.sqrt(Math.max(0, 1 - Math.max(0, (k - 0.85) / 0.15) ** 2)) * (1 + 0.12 * Math.sin(i * 1.3))
        const x = v.x - d.z * u * w, z = v.z + d.x * u * w
        return [x, up(x, z) + 0.24 * (1 - u * u) * (1 - 0.35 * (i % 3 === 0 ? 1 : 0)) - 0.02 + (k < 0.1 ? -0.1 * (1 - k * 10) : 0), z]
      }
      for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
        const q = [at(i, j), at(i, j + 1), at(i + 1, j), at(i + 1, j + 1)]
        for (const tri of [[0, 1, 2], [1, 3, 2]]) {
          c.set(i % 3 === 0 ? '#8fcbe4' : i % 3 === 1 ? '#d9eff8' : '#eef8fc').multiplyScalar(0.95 + 0.08 * dice(i, j))
          for (const k of tri) { pos.push(...q[k]); col.push(c.r, c.g, c.b) }
        }
      }
      kit.mesh(root, kit.colored(pos, col), '#ffffff')
    }
    // Its water goes the long way: into Sandvinvatnet, the lake behind the town, and from there through Odda to the fjord.
    kit.path(root, river, [[-4.58, 11.8], [-4.5, 12.4], [-4.35, 13.4], [-3.75, 14.4], [-2.9, 14.66], [-2, 14.7]], 0.22, { y: G + 0.012 })
    kit.area(root, kit.water('#2d8098', '#86ccd2'), [[-2.25, 14.75], [-1.7, 14.3], [-0.95, 14.15], [-0.45, 14.5], [-0.6, 15.05], [-1.3, 15.35], [-2, 15.2]], { y: G, h: 0.03 })
    // Mountains straight up from the north and west shore, and south of the lake. Villages keep their flat patch.
    const lull = [[-12.3, -5.1, 1.8], [-11, -6.2, 1], [3.1, -12.9, 2.3], [6.6, -13.1, 1.7], [1.3, -13.3, 0.7], [-13.7, -1.6, 0.8], [-4.7, -9.6, 0.8], [0.5, 15.1, 0.5]], domes = [[-7.2, -11.8, 4, 1.3], [-1.2, -14, 3, 0.9], [-15, 1.5, 4, 0.2], [-10.8, -9.6, 3, 0.7], [5, 14, 3.4, 0.9]]
    const wild = (x: number, z: number) => {
      const north = (z < -7.8 && x < 9.3) || x < -11
      let up = 0
      if (north && ground(x, z)) up = ramp(Math.hypot(x - coast[nearest(x, z)].x, z - coast[nearest(x, z)].y), 0.75, 2.7) * 1.75 * (1 - ramp(x, 7.4, 8.5))
      else if (z > 10.7 && x > 0.4) up = ramp(Math.min(z - 10.7, (x - 0.4) * 1.3), 0, 2.2) * 1.5 * (1 - ramp(x, 7.6, 9.6))
      if (!up) return 0
      for (const [a, b, r, h] of domes) up += (up / 1.75) * h * ramp(1 - Math.hypot(x - a, z - b) / r, 0, 1)
      for (const [a, b, r] of lull) up *= ramp(Math.hypot(x - a, z - b), r, r + 1.1)
      return G + up * (1 + 0.16 * Math.sin(x * 1.7 + z) * Math.sin(z * 1.9 - x * 0.6) + 0.1 * Math.sin(x * 3.1 + z * 2.7))
    }
    mountains(kit, root, wild, G, R - 0.03)
    const land = (x: number, z: number) => Math.max(G, wild(x, z))
    // Roads along the water, on the shelf where everybody lives.
    // Where the shore is too steep they go inside: at both ends of the bridge there is a way in and a way out.
    const roads = ([
      [[-0.9, 12.05], [-0.5, 11.75], [-0.2, 11.1], ...inland([-0.35, 10.1], [2.6, -3.7], 0.42), [3.55, -3.55], [4.7, -3.74], [5.58, -4.28], [6, -4.75]], // Odda, Tyssedal, Lofthus, Kinsarvik, and the tunnel to the bridge
      [[1.75, -12.68], [1.1, -12.8], [0.55, -12.35], [0.5, -11.4], ...inland([0.75, -10.4], [-14.3, 8.7], 0.5)], // the tunnel, Granvin, Norheimsund, and on towards the sea
      [[-8.7, 11.8], [-8.45, 11.05], [-7.82, 10.45], [-7.75, 9.6], [-8.15, 8.7], ...inland([-8.8, 7.8], [-2.6, -5.2], 0.45), [-1.95, -5.05], [-1.55, -4.95], [-1.34, -4.6], [-1.33, -4.1], ...inland([-1.1, -3.4], [-2.6, 11], 0.3), [-2.45, 11.55]], // Rosendal, Jondal, Utne, Odda
      [[5.15, -12.5], [5.5, -12.02], [5.95, -11.8], [6.5, -11.82]], // out of the mountain again, to Ulvik
      [[8.05, -5.48], [8.6, -5.42], [9, -5.1], [9.1, -4.5], [9.6, -3.75], [10.2, -3], [10.6, -2.2], [10.7, -1.3]], // Eidfjord, and up the valley to the waterfall
    ] as P2[][]).map((p) => p.filter(([x, z]) => Math.hypot(x, z) < R - 0.15)).map((p) => kit.path(root, '#73757a', p, 0.29, { y: G + 0.02 }).curve)
    const tarmac = roads.flatMap((c) => c.getSpacedPoints(90)), south: P2[] = [[-2.45, 11.55], [-1.9, 12.05], [-0.9, 12.05], [-0.35, 12.45], [-0.08, 12.95]]
    const south_ = kit.path(root, '#73757a', south, 0.29, { y: G + 0.02 }).curve; tarmac.push(...south_.getSpacedPoints(40))
    tarmac.push(new T.Vector3(0.1, 0, 13.6), new T.Vector3(0.3, 0, 14.4), new T.Vector3(0.5, 0, 15.2)) // the bridge at Låtefoss
    kit.disk(root, '#73757a', 0.24, 0.02, 6.55, G, -11.82) // the village square of Ulvik, where the road ends
    // Tunnel mouths, each looking down its own road.
    for (const [x, z, turn] of [[6.3, -4.76, -2.05], [1.88, -12.68, -Math.PI / 2], [5, -12.62, 0.75], [7.92, -5.48, 1.45], [10.7, -1.1, Math.PI]] as const) {
      const g = kit.group(root, x, G, z); g.rotation.y = turn
      kit.disk(g, '#a8aaa6', 0.3, 0.3, 0, 0, -0.12, 0.3, 16).rotation.x = Math.PI / 2; kit.disk(g, '#23252c', 0.22, 0.31, 0, 0, -0.12, 0.22, 16).rotation.x = Math.PI / 2
    }
    const homes: [x: number, z: number, turn: number, color: string][] = [
      [3.35, -2.55, 0.5, '#c14a36'], [4.1, -4.27, 0.3, '#fbf6ea'], [5.12, -5, -0.4, '#e0b04c'], [9.8, -8.5, 0.2, '#fbf6ea'], [8.15, -3.7, -0.1, '#c14a36'], // Kinsarvik, Eidfjord
      [-3, 12.78, 0.05, '#fbf6ea'], [-1.92, 12.75, 0, '#e0b04c'], [0.36, 11.55, 0.35, '#c14a36'], [-2.45, 13.9, 0.1, '#7f97b0'], [-4.68, 14.7, 0.1, '#c14a36'], [-5.35, 13.35, 0.4, '#e0b04c'], // Odda, and a farm in the valley below the glacier
      [-11.7, -5.95, 0.6, '#fbf6ea'], [-10.7, -6.98, 0.4, '#c14a36'], [-13.95, -1.5, 1.2, '#e0b04c'], [-7.85, 0.5, 1.4, '#fbf6ea'], [-7.62, 1.9, 1.3, '#c14a36'], [5.75, -14, -0.2, '#c14a36'], [1.05, -13.72, 0.1, '#e0b04c'], [-4.05, -9.85, 0.3, '#fbf6ea'], [-5.25, -9.35, 0.3, '#c14a36']]
    const built = (x: number, z: number, near = 0.95) => homes.some(([a, b]) => Math.hypot(a - x, b - z) < near)
    const brooks: P2[] = [[10.6, -3.5], [9.7, -4.5], [9.5, -5.6], [8.9, -6.6], [-4.5, 12.4], [-4.35, 13.4], [-3.75, 14.4], [-1.4, 14.7]]
    const wet = (x: number, z: number) => Math.hypot(x, z) > R - 0.6 || built(x, z) || ice(x, z) > 1.2 || tarmac.some((v) => Math.hypot(v.x - x, v.z - z) < 0.4) || brooks.some(([a, b]) => Math.hypot(a - x, b - z) < 0.75) || Math.hypot(x + 4.7, z + 9.6) < 1.25 || Math.hypot(x + 7.65, z - 1.9) < 0.75 || Math.hypot(x + 7.75, z - 0.65) < 0.8 || Math.hypot(x + 5.2, z - 13.6) < 0.9 || (z > 8.7 && z < 10.6 && x > 0.8 && x < 8.2) || Math.hypot(x + 7.3, z - 12.7) < 1.9 || Math.hypot(x - 0.9, z - 14.1) < 1.5
    kit.forest(root, -6.6, 1, 2.2, 22, { height: up, size: 0.7, seed: 5, skip: (x, z) => wet(x, z) || x < -8.2 || x > -3.5 })
    kit.forest(root, -6.4, 13.4, 1.8, 14, { height: up, size: 0.75, seed: 6, skip: (x, z) => wet(x, z) || x < -8.4 })
    for (const [x, z, r, n, s] of [[-7, -10.2, 3.4, 46, 2], [-11.2, -7.9, 2, 20, 3], [-1.6, -12, 2.4, 26, 4], [-14.2, 2, 3, 26, 8], [-14.6, 5.4, 2, 12, 10], [5.4, 12.4, 3.2, 40, 7], [2.6, 13.1, 1.7, 14, 9], [9.4, -3.4, 1.2, 7, 11], [13.2, 9.6, 1.3, 7, 12], [6, -13.7, 1, 5, 13], [9, -11.9, 1, 9, 14], [-5, 14.1, 1.3, 9, 15]]) kit.forest(root, x, z, r, n, { height: land, size: 0.75, seed: s, skip: (x, z) => wet(x, z) || !ground(x, z) || land(x, z) > 1.75 || (x < -11 && Math.hypot(x + 12.5, z + 4.9) < 2.2) || Math.hypot(x - 6.9, z + 13.1) < 1.5 || Math.hypot(x - 3.1, z + 12.9) < 2.3 })
    // Ringedalsvatnet, the long lake under Trolltunga.
    kit.area(root, kit.water('#2d8098', '#86ccd2'), [[1.1, 9.3], [2.4, 8.9], [4.4, 9], [6.6, 9], [8, 9.5], [6.8, 10.2], [4.4, 10.4], [2.2, 10.5], [1.1, 10.1]], { y: G, h: 0.03 })
    kit.box(root, '#c9c6bd', 0.16, 0.16, 1, 0.98, G, 9.7).rotation.y = 0.1; stream([[0.9, 9.7], [0.3, 9.8], [-0.1, 9.72], [-0.5, 9.7]], 0.2, G + 0.012)

    // ---------- orchards ----------
    const LX = 4.3, LZ = -0.3 // Lofthus
    const east = kit.hill(root, LX + 0.3, LZ, 3.2, 0.6, { colors: ['#9cc873', '#92c069', '#a5cf7c'], seed: 3, rough: 0.03 })
    const lift = (x: number, z: number) => Math.max(G, east(x, z))
    const rows = (cx: number, cz: number, nx: number, nz: number, turn: number, skip: (x: number, z: number) => boolean) => {
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
        const u = (i - (nx - 1) / 2) * 0.82, v = (j - (nz - 1) / 2) * 1.05, x = cx + u * Math.cos(turn) + v * Math.sin(turn), z = cz - u * Math.sin(turn) + v * Math.cos(turn)
        if (Math.hypot(x, z) < R - 0.7 && ground(x, z) && Math.hypot(coast[nearest(x, z)].x - x, coast[nearest(x, z)].y - z) > 0.35 && !skip(x, z) && !tarmac.some((v) => Math.hypot(v.x - x, v.z - z) < 0.45) && !built(x, z)) apple(kit, root, x, z, 0.92 + 0.2 * dice(i, j), lift(x, z) - 0.02)
      }
    }
    rows(4.2, -0.4, 7, 7, 0.1, (x, z) => (Math.abs(x - LX) < 1.8 && z > LZ - 1.75 && z < LZ + 1.5) || Math.hypot(x - 2.3, z - 3.5) < 1.4 || x < 1.9 - 0.1 * z || x > 6.9 - 0.35 * Math.max(0, z) || z < -3.6 || Math.hypot(x - 3.35, z + 2.55) < 0.85)
    rows(-5.6, -1.9, 8, 3, 0.28, (x, z) => Math.hypot(x + 5.5, z + 2) < 1.35 || Math.hypot(x + 2.85, z + 3.3) < 1.7 || (x > -5.2 && z > -2.75) || z < -3.6 || x > -2.9 || ice(x, z) > 0.4)
    for (const [x, z, t, c] of homes) kit.house(root, c, x, z, { w: 0.75, d: 0.9, h: 0.6, y: Math.max(lift(x, z), land(x, z)) - 0.02, turn: t, roof: '#5b5557' })
    for (const [x, z] of [[1.45, 4.2], [1.4, 5.15], [2.15, 4.95]] as const) apple(kit, root, x, z, 0.95, lift(x, z) - 0.02)
    // A boathouse and a jetty for the wedding.
    kit.house(root, '#a5432f', -8.55, 9.9, { w: 0.62, d: 0.85, h: 0.42, y: G, turn: -1.5, chimney: false, roof: '#6a6460' })
    kit.box(root, '#a07c57', 1, 0.07, 0.3, -9.5, 0.16, 9.9)

    // ---------- the tongue ----------
    const out = kit.live(root, 4.9, TOP + 0.02, 8.1); out.scale.setScalar(1.3)
    out.rotation.y = -2.4 // south-west, over the lake
    tongue(kit, out, 1.25)
    // The queue. Local +x points out over the fjord, +z away from the visitor.
    const face = 2.4 - 0.25
    const hikers = (['#e0402f', '#2f7fc1', '#f0b429', '#7a4fa0'] as const).map((c, i) => { const g = doll(kit, out, c, { pack: i ? ['#3c7a5a', '#d8573c', '#2f4a78'][i - 1] : undefined, hat: ['', '#f0b429', '', '#e8eef2'][i] || undefined, hair: ['#6d4630', '#2b2024', '#e0b04a', '#6d4630'][i], skin: ['#f0c09a', '#b97a50', '#f0c09a', '#8a5a3c'][i] }); g.scale.setScalar(1.1); return { g, arms: [-1, 1].map((s) => limb(kit, g, c, s)) } })
    hikers[3].g.rotation.order = 'ZYX' // falls flat on the face, not on the side
    const slots: P2[] = [[-0.62, -0.42], [-0.85, 0.05], [-1.2, 0.42], [-1.62, 0.7]]
    const snapper = doll(kit, root, '#3f8f7a', { hair: '#2b2024' }); snapper.position.set(6.2, TOP, 7.9); snapper.rotation.y = -1.2; snapper.scale.setScalar(1.1)
    kit.box(snapper, '#23232b', 0.09, 0.06, 0.05, 0, 0.4, 0.14)
    const chart = kit.live(out); chart.scale.setScalar(1.7); kit.box(chart, '#fff6df', 0.2, 0.01, 0.15); kit.box(chart, '#d8573c', 0.12, 0.014, 0.02, 0, 0, 0.02); kit.box(chart, '#6fa3c4', 0.05, 0.014, 0.09, -0.04)
    const TIP = 2.45
    const snaps = [1, 3.4, 5.8, 8.2]
    act('trolltunga', out, {
      seconds: 11,
      cues: snaps.map((s): Cue => [s, () => { sound.note(96, { dur: 0.05, voice: 'wood', vol: 0.12 }); sound.hiss({ from: 5000, to: 3000, dur: 0.08, vol: 0.1 }); sparks.burst(spot(snapper, 0, 0.45, 0.2), { n: 12, colors: ['#ffffff'], speed: 0.8, up: 0.5, gravity: 0, life: 0.3, size: 0.07 }) }]).concat([[7.3, () => sound.glide(700, 420, { dur: 0.7, vol: 0.05 })], [8.5, () => sound.glide(900, 240, { dur: 1.7, vol: 0.04 })]]),
      play(t) {
        hikers.forEach(({ g, arms }, i) => {
          const at = snaps[i], [sx, sz] = slots[i]
          let k = ramp(t, at - 1.3, at - 0.35) * (1 - ramp(t, at + 0.5, at + 1.35)) // 0 in the queue, 1 on the tip
          if (i === 0) k = t < 1 ? 1 : 1 - ramp(t, 1.5, 2.35) + ramp(t, 9.8, 10.8)
          const pose = hold(t, at - 0.35, at - 0.1, at + 0.35, at + 0.5), walks = k > 0 && k < 1
          g.position.set(lerp(sx, TIP, k), 0.02 + (walks ? 0.04 * Math.abs(Math.sin(t * 14)) : 0), lerp(sz, 0, k) + (walks ? (t < at ? 0.2 : -0.25) * Math.sin(k * Math.PI) * (i ? 1 : t < 5 ? -1 : 1) : 0))
          g.rotation.set(0, walks ? (t < at ? Math.PI / 2 : -Math.PI / 2) : i && k === 0 ? Math.PI / 2 : face, 0)
          arms.forEach((a, s) => (a.rotation.z = (s ? 1 : -1) * 2.5 * (i === 2 ? 0 : i === 3 ? 0 : pose)))
          if (i === 0 && (t === 0 || k === 1)) arms.forEach((a, s) => (a.rotation.z = (s ? 1 : -1) * 2.5))
          if (i === 1) { g.rotation.z = Math.PI * pose; g.position.y += 0.5 * pose } // a handstand
          if (i === 2) { g.position.y += 0.55 * hop(t, at - 0.3, at + 0.35); arms.forEach((a, s) => (a.rotation.z = (s ? 1 : -1) * 1.7 * pose)) }
          if (i === 3) { // and one who has just looked down
            const flat = k > 0 ? ramp(t, 7.1, 7.5) : 0
            g.rotation.set(0, Math.PI / 2, 0)
            g.rotation.x = 0
            if (flat && t < 9.75) { g.rotation.z = -1.45 * flat * (1 - ramp(t, 9.4, 9.7)); g.position.y += 0.12 * flat; g.position.x = lerp(sx, TIP - 0.3, k) + 0.02 * Math.sin(t * 40) * flat }
          }
        })
        // There goes the map. It has 700 metres to fall.
        const fall = part(t, 8.3, 10.3); chart.visible = fall > 0 && fall < 1; chart.position.set(TIP + 0.12 + 0.16 * Math.sin(fall * 13), 0.05 - 2.2 * fall ** 1.4, 0.12 * Math.cos(fall * 9)); chart.rotation.set(0.7 * Math.sin(fall * 13), fall * 4, 0.6 * Math.cos(fall * 13))
      },
      // First the queue and the poses. Then from the side, where there is nothing under the stone.
      focus: 0.28, look: [1, 0.1, 0], walk: [[0, 34, 24, 0.8], [3, 34, 24, 0.8], [6.4, 64, 14, 0.64], [11, 70, 13, 0.62]], photo: 6,
    })

    // ---------- Vøringsfossen and the staircase bridge ----------
    const VX = 4.9, VZ = -6.42
    falls(kit, gorge, falling, [[VX, TOP + 0.03, VZ - 0.3], [VX, TOP + 0.03, VZ + 0.06], [VX, 2.6, VZ + 0.32], [VX, 1.2, VZ + 0.6], [VX + 0.05, G, VZ + 0.85]], 0.8)
    kit.path(gorge, river, [[VX - 0.1, -8.52], [VX, -7.7], [VX + 0.1, -7], [VX, -6.4]], 0.6, { y: TOP + 0.025 })
    kit.disk(gorge, white, 0.75, 0.03, VX, G, VZ + 1.1)
    stream([cleft([VX, VZ + 1]), cleft([VX, -4.2]), [10.6, -3.5], [9.75, -4.45], [9.5, -5.6], [8.95, -6.6], [8.6, -7.6]], 0.5, G + 0.025)
    const steps = 22, from = new T.Vector3(3.15, TOP + 0.06, -4.75), to = new T.Vector3(6.75, TOP + 0.95, -4.75)
    kit.box(gorge, '#8b898c', 0.75, 0.95, 0.75, 7.1, TOP - 0.02, -4.75); kit.box(gorge, '#f1f6f9', 0.8, 0.05, 0.8, 7.1, TOP + 0.92, -4.75)
    const stair = (k: number) => new T.Vector3().lerpVectors(from, to, k)
    for (let i = 0; i <= steps; i++) { const v = stair(i / steps); kit.box(gorge, '#c9ced3', 0.18, 0.05, 0.52, v.x, v.y - 0.05, v.z); if (i % 3 === 0) for (const s of [-1, 1]) kit.rod(gorge, '#4a5058', [v.x, v.y, v.z + s * 0.25], [v.x, v.y + 0.26, v.z + s * 0.25], 0.012) }
    for (const s of [-1, 1]) { kit.rod(gorge, '#4a5058', [from.x, from.y + 0.26, from.z + s * 0.25], [to.x, to.y + 0.26, to.z + s * 0.25], 0.015); kit.rod(gorge, '#5a6068', [from.x, from.y - 0.08, from.z + s * 0.2], [to.x, to.y - 0.08, to.z + s * 0.2], 0.035) }
    const walkers = kit.live(gorge), climbers = ['#e9b23b', '#d8573c', '#3b7ea1', '#6a4c93'].map((c, i) => { const g = doll(kit, walkers, c, { pack: i % 2 ? '#3c7a5a' : undefined, hair: ['#2b2024', '#e0b04a', '#6d4630', '#a5532f'][i] }); g.scale.setScalar(1.15); return { g, arms: i === 2 ? [-1, 1].map((s) => limb(kit, g, c, s)) : [] } })
    const ninetynine = kit.live(gorge, 7.42, TOP + 2.05, -5.02); ninetynine.rotation.y = -0.2; kit.sign(ninetynine, '99!', 0.42, 0, 0, 0.02); kit.rod(ninetynine, '#6d4c39', [0, -1.1, 0], [0, 0, 0], 0.02)
    const mist = (n = 6) => sparks.burst(spot(gorge, VX, G + 0.15, VZ + 1.15), { n, colors: ['#ffffff', '#e3f4fa'], speed: 0.7, up: 1.3, gravity: 1, life: 1.2, size: 0.09, spread: 0.25 })
    let spray = 0
    const down = kit.live(walkers)
    act('voringsfossen', walkers, {
      seconds: 10,
      cues: [...Array.from({ length: 16 }, (_, i): Cue => [0.4 + i * 0.27, () => sound.note(60 + i, { dur: 0.1, voice: 'wood', vol: 0.07 })]), [0.2, () => { sound.hiss({ from: 700, to: 300, dur: 6, vol: 0.1 }); mist(20) }], [3, () => { sound.glide(900, 500, { dur: 0.6, vol: 0.06 }); mist(20) }], [7.6, () => sound.tune('72:.5 76:.5 79', { bpm: 240, voice: 'glass' })]],
      play(t) {
        climbers.forEach(({ g, arms }, i) => {
          // Everybody climbs. Number three makes the mistake of looking down, half way.
          const start = 0.2 + i * 0.55 - (i === 3 ? 0.25 : 0), stuck = i === 2
          let k = stuck ? 0.5 * part(t, start, start + 1.9) : part(t, start, start + 4)
          if (stuck) k *= 1 - part(t, 6.6, 7.6)
          const v = stair(k), moving = stuck ? (k > 0 && k < 0.5) : k > 0 && k < 1
          g.position.copy(v)
          g.position.y += moving ? 0.07 * Math.abs(Math.sin(k * steps * Math.PI * 0.5)) : 0
          g.position.z += stuck ? 0.13 : -0.12
          if (!stuck && k === 1) g.position.x += 0.12 + (2 - (i > 2 ? 2 : i)) * 0.26
          g.rotation.set(0, stuck && t > 6.6 ? -Math.PI / 2 : stuck && k === 0.5 ? 0.2 : k === 1 ? 0.2 : Math.PI / 2, 0)
          const fear = stuck ? hold(t, 3, 3.3, 6.3, 6.6) : 0
          g.rotation.z = fear * 0.07 * Math.sin(t * 45)
          arms.forEach((a) => (a.rotation.x = -2.2 * fear))
          const come = start - 0.3 // one after the other, out of the crowd at the car park
          g.visible = t > come && t > 0 && t < 9.7
          g.scale.setScalar(Math.max(0.01, 1.15 * (1 - ramp(t, 9.2, 9.7)) * pop(part(t, come, come + 0.3))))
        })
        size(ninetynine, pop(part(t, 7.4, 7.8)) * (1 - ramp(t, 9.2, 9.6)))
        pan(down, t, [[0, VX, 2.6, -5], [2.5, VX, 2.6, -5], [4.2, VX, 3.8, -5.2], [6.6, VX, 3.8, -5.2], [8.4, VX, 2.6, -5]])
      },
      // The whole drop from the valley. Then what number three sees.
      focus: 0.31, look: down, walk: [[0, -52, 15, 0.9], [2.5, -52, 15, 0.9], [4.2, -50, 70, 0.55], [6.6, -50, 70, 0.55], [8.4, -52, 15, 0.88]], photo: 5,
    })
    ninetynine.visible = false

    // ---------- the professor ----------
    const prof = doll(kit, gorge, '#3a3346', { trousers: '#6b6157', hair: '#c9c2b8' }); prof.position.set(2.75, TOP, -4.95); prof.rotation.y = 1; prof.scale.setScalar(1.35)
    kit.disk(prof, '#2a2532', 0.075, 0.17, 0, 0.49, -0.01); kit.disk(prof, '#2a2532', 0.125, 0.02, 0, 0.49, -0.01)
    const throwing = limb(kit, prof, '#3a3346', 1), reading = limb(kit, prof, '#3a3346', -1); kit.disk(reading, '#e2b04a', 0.045, 0.02, 0, -0.2, 0).rotation.x = Math.PI / 2
    for (const [x, z, r] of [[2.4, -4.8, 0.09], [2.5, -4.68, 0.07], [2.33, -4.65, 0.08], [2.42, -4.7, 0.13]]) kit.ball(gorge, '#77757b', r, x, TOP + 0.04, z, r * 0.8)
    const show = kit.live(gorge, 4.4, G, -3.95)
    const stone = kit.live(show); kit.ball(stone, '#5e5b63', 0.15, 0, 0, 0, 0.12)
    const pole = kit.live(show); for (let i = 0; i < 10; i++) kit.box(pole, i % 2 ? '#ffffff' : '#d23b2f', 0.13, 0.29, 0.13, 0, i * 0.29, 0)
    const wrong = kit.live(show); kit.sign(wrong, '280 m?', 0.5, 0, 0.27, 0.05); const right = kit.live(show); kit.sign(right, '182 m', 0.5, 0, 0.27, 0.05, { bg: '#2f6f57', ink: '#fff6df' }); wrong.rotation.y = right.rotation.y = 0.6
    const watch = kit.live(prof, -0.35, 1.02, 0); const dial = kit.group(watch); dial.rotation.x = Math.PI / 2; kit.disk(dial, '#e2b04a', 0.27, 0.05, 0, 0, 0); kit.disk(dial, '#fffaf0', 0.225, 0.02, 0, 0.045, 0); kit.ring(watch, '#e2b04a', 0.06, 0.018, 0, 0.32, 0.02)
    const hand = kit.live(watch, 0, 0, 0.08); kit.rod(hand, '#b3202c', [0, -0.04, 0], [0, 0.2, 0], 0.014)
    watch.rotation.y = -0.4
    secret('hansteen', prof, {
      seconds: 10, solo: true, // stands where the tourists get on the bridge
      cues: [[0.9, () => sound.glide(1200, 200, { dur: 1.9, vol: 0.06 })], ...[1, 1.5, 2, 2.5].map((s): Cue => [s, () => sound.note(84, { dur: 0.08, voice: 'wood', vol: 0.12 })]), [2.9, () => { sound.hiss({ from: 1500, to: 300, dur: 0.6, vol: 0.2 }); sparks.burst(show.localToWorld(new T.Vector3(0.3, 0.1, 0)), { n: 34, colors: ['#ffffff', '#a9ddec'], up: 3, speed: 0.9 }) }], [3.5, () => sound.glide(200, 1100, { dur: 1, vol: 0.07 })], [4.5, () => sound.tune('72:.5 76:.5 79', { bpm: 240, voice: 'brass', vol: 0.07 })], [6.5, () => sound.glide(1000, 260, { dur: 0.6, vol: 0.08 })], [7.1, () => sound.tune('60 59 58:2', { bpm: 220, voice: 'brass', vol: 0.07 })]],
      play(t) {
        throwing.rotation.x = -2.8 * hold(t, 0.2, 0.7, 0.8, 1); reading.rotation.x = -1.7 * hold(t, 1, 1.3, 3.2, 3.6)
        prof.position.y = TOP + 0.12 * hop(t, 4.4, 4.7) + 0.12 * hop(t, 4.8, 5.1)
        prof.rotation.z = 0.16 * hold(t, 7, 7.4, 9.2, 9.6)
        const f = part(t, 0.85, 2.9)
        stone.visible = f > 0 && f < 1
        stone.position.set(lerp(-1.35, 0.3, Math.min(1, f * 1.6)), lerp(TOP + 0.55, 0, f * f) - G + 0.5 * hop(f, 0, 0.35), lerp(-0.7, 0, Math.min(1, f * 1.6))); stone.rotation.z = t * 5
        size(watch, pop(part(t, 0.8, 1.1)) * (1 - ramp(t, 3.3, 3.6))); hand.rotation.z = -part(t, 0.9, 2.9) * TAU * 0.75
        const tall = 1.75 * pop(part(t, 3.5, 4.5)), real = lerp(tall, 1.14, pop(part(t, 6.4, 7)))
        const gone = 1 - ramp(t, 9.1, 9.6)
        pole.visible = t > 3.5 && gone > 0; pole.scale.set(1, Math.max(0.01, real * gone), 1)
        wrong.position.y = right.position.y = 2.9 * real * gone
        size(wrong, pop(part(t, 4.2, 4.6)) * (1 - ramp(t, 6.4, 6.6)) * gone); size(right, pop(part(t, 6.7, 7.1)) * gone)
      },
      idle(t) { prof.position.y = TOP; throwing.rotation.x = -0.25 + 0.25 * Math.sin(t * 1.6); reading.rotation.x = -1.2 },
      focus: 0.34, look: [1.4, 0.2, 0.6], photo: 5.2,
    })

    // ---------- the wild herd ----------
    const spy = doll(kit, root, '#d8573c', { hat: '#f0b429', trousers: '#4a5a44' }); spy.position.set(8.9, TOP + 0.02, 2.7); spy.rotation.y = -0.15; spy.scale.setScalar(1.35)
    for (const s of [-1, 1]) limb(kit, spy, '#d8573c', s).rotation.x = -2.1
    for (const s of [-1, 1]) kit.rod(spy, '#23232b', [s * 0.035, 0.44, 0.08], [s * 0.035, 0.44, 0.2], 0.032)
    kit.box(root, '#3c7a5a', 0.24, 0.3, 0.17, 8.35, TOP, 2.65); kit.box(root, '#2f6248', 0.26, 0.07, 0.19, 8.35, TOP + 0.27, 2.65)
    const lunch = kit.live(root, 8.38, TOP + 0.36, 2.68); kit.box(lunch, '#d9a25f', 0.2, 0.05, 0.15); kit.box(lunch, '#a86a32', 0.2, 0.03, 0.15, 0, 0.05, 0)
    const herd = kit.live(root, 0, TOP, 0), deer = Array.from({ length: 7 }, (_, i) => reindeerLite(i))
    function reindeerLite(i: number) {
      const g = kit.live(herd), coat = ['#8a6549', '#75543c', '#9b7a5c'][i % 3], s = i === 6 ? 1.1 : 1.35 + 0.2 * dice(i, 1); g.scale.setScalar(s)
      kit.ball(g, coat, 0.17, 0, 0.3, 0, 0.1, 0.09); kit.ball(g, '#efe6d8', 0.06, -0.15, 0.33, 0); kit.rod(g, '#e6d9c6', [0.12, 0.33, 0], [0.2, 0.45, 0], 0.045); kit.ball(g, coat, 0.075, 0.24, 0.47, 0, 0.05, 0.045)
      for (const [u, v] of [[-0.1, -0.05], [-0.1, 0.05], [0.1, -0.05], [0.1, 0.05]]) kit.box(g, coat, 0.035, 0.26, 0.035, u, 0, v)
      if (i < 6) for (const v of [-1, 1]) kit.tube(g, '#c9a57c', [[0.2, 0.5, v * 0.02], [0.13, 0.62, v * 0.08], [0.19, 0.74, v * 0.11]], 0.012)
      return g
    }
    const full = deer.map((g) => g.scale.x) // small at both ends of the way: they come out of the distance
    const trek = new T.CatmullRomCurve3([[15.2, 2.3], [13.4, 1.5], [11.4, 1], [9.6, 0.9], [8.2, 1.1], [7.5, 2], [6.9, 3.3], [5.6, 5.3]].map(([x, z]) => new T.Vector3(x, 0, z)))
    const lone = reindeer(kit, root, 11.6, TOP, 2.6, { size: 1.25 }); lone.rotation.y = 2.6
    secret('reindeer', spy, {
      seconds: 10,
      cues: [...Array.from({ length: 18 }, (_, i): Cue => [0.5 + i * 0.27, () => sound.note(50 + (i % 3), { dur: 0.07, voice: 'wood', vol: 0.06 })]), [6.3, () => sound.tune('79:.4 81:.6', { bpm: 260, voice: 'wood' })], [7.4, () => { sound.note(74, { dur: 0.15, voice: 'wood' }); sparks.burst([8.38, TOP + 0.5, 2.68], { n: 10, colors: ['#d9a25f', '#fff3df'], speed: 0.6, up: 0.9, size: 0.03 }) }], [9, () => sound.tune('67 63', { bpm: 200, voice: 'brass', vol: 0.06 })]],
      play(t) {
        // The herd passes behind the one person who came to see it.
        deer.forEach((g, i) => {
          const last = i === 6, k = last ? part(t, 1.6, 5.4) * 0.66 + part(t, 7.8, 9.2) * 0.34 : part(t, 0.2 + i * 0.42, 5.4 + i * 0.42)
          g.visible = k > 0 && k < 1
          const v = trek.getPoint(k), d = trek.getTangent(k), side = last ? 0 : (i % 2 ? 0.24 : -0.24)
          g.scale.setScalar(Math.max(0.01, full[i] * Math.min(1, k * 14, (1 - k) * 14))); g.position.set(v.x, 0.09 * Math.abs(Math.sin(t * 9 + i)), v.z + side); g.rotation.set(0, Math.atan2(-d.z, d.x), 0.08 * Math.sin(t * 9 + i))
          if (last) { const steal = hold(t, 5.4, 6.2, 7.6, 8); g.position.x = lerp(g.position.x, 7.95, steal); g.position.z = lerp(g.position.z, 2.45, steal); g.rotation.y = lerp(g.rotation.y, 0, steal > 0.5 ? 1 : 0); if (t > 5.4 && t < 7.8) { g.position.y = 0; g.rotation.z = -0.35 * hold(t, 6.6, 7, 7.3, 7.6) } }
        })
        lunch.visible = t < 7.4 || t === 0
        spy.rotation.y = -0.15 + 0.7 * Math.sin(t * 1.1) * hold(t, 0.3, 1, 7.6, 8.2) + (Math.PI - 0.5) * hold(t, 8.3, 8.6, 9.5, 9.9)
        lone.trot(0, 0)
      },
      idle(t) { spy.rotation.y = -0.15 + 0.5 * Math.sin(t * 0.7); lone.head.rotation.z = -0.5 * Math.max(0, Math.sin(t * 0.5)) },
      focus: 0.27, look: [0.2, 0.2, -0.4], photo: 4,
    })

    // ---------- the power station ----------
    const works = kit.live(root, 1.35, G, 6.8)
    works.rotation.y = -1.15 // Tyssedal: the fjord in front, the pipes behind
    const pane = kit.glow('#ffd98a', '#7f98a6', 1.4)
    kit.box(works, '#f3efe4', 1.75, 0.62, 0.62); kit.box(works, '#cfc8b8', 1.82, 0.06, 0.68, 0, 0, 0); kit.box(works, '#fffaf0', 1.84, 0.06, 0.7, 0, 0.6, 0)
    kit.cut(works, '#8c8f92', [[-0.36, 0], [0.36, 0], [0, 0.2]], 1.8, 0, 0.65, 0).rotation.y = Math.PI / 2
    kit.box(works, '#f3efe4', 0.44, 0.88, 0.7, -0.66, 0, 0.02); kit.box(works, '#8c8f92', 0.5, 0.07, 0.76, -0.66, 0.88, 0.02)
    const tall = Array.from({ length: 5 }, (_, i) => -0.28 + i * 0.26)
    for (const x of tall) { kit.box(works, pane, 0.13, 0.36, 0.03, x, 0.12, 0.31); kit.disk(works, pane, 0.065, 0.03, x, 0.48, 0.295).rotation.x = Math.PI / 2 }
    kit.box(works, pane, 0.16, 0.5, 0.03, -0.66, 0.2, 0.37)
    const shining = kit.live(works); for (const x of tall) kit.box(shining, kit.lit('#ffdf8c'), 0.14, 0.42, 0.03, x, 0.12, 0.325); kit.box(shining, kit.lit('#ffdf8c'), 0.17, 0.52, 0.03, -0.66, 0.19, 0.385)
    const pipeAt = (k: number, x: number) => { const pts: [number, number][] = [[TOP - 0.08, -1.42], [2.3, -1.3], [1.2, -1], [0.45, -0.35]], u = Math.min(2.999, k * 3), i = Math.floor(u); return new T.Vector3(x, lerp(pts[i][0], pts[i + 1][0], u - i) - (i === 0 ? G * (1 - (u - i)) : 0), lerp(pts[i][1], pts[i + 1][1], u - i)) }
    for (const x of [-0.24, 0, 0.24]) for (let i = 0; i < 12; i++) { const a = pipeAt(i / 12, x), b = pipeAt((i + 1) / 12, x); kit.rod(works, i % 4 === 3 ? '#4c5157' : '#7a8087', [a.x, a.y, a.z], [b.x, b.y, b.z], i % 4 === 3 ? 0.085 : 0.07) }
    kit.box(works, '#f3efe4', 0.85, 0.3, 0.35, 0, TOP - G, -1.62); kit.box(works, '#8c8f92', 0.95, 0.05, 0.45, 0, TOP - G + 0.3, -1.62)
    const pulses = [0, 1, 2, 3, 4, 5].map((i) => { const g = kit.live(works); kit.ball(g, kit.lit('#7fe0ff'), 0.12, 0, 0, 0); g.userData.pipe = (i % 3) * 0.24 - 0.24; return g })
    const bulb = kit.live(works, 0.25, 0.8, 0); kit.disk(bulb, '#6b6e74', 0.11, 0.16); kit.lathe(bulb, kit.lit('#ffe99a'), [[0, 0.12], [0.1, 0.14], [0.14, 0.3], [0.27, 0.48], [0.29, 0.64], [0.2, 0.82], [0, 0.9]]); kit.halo(bulb, '#ffd980', 2.6, 0, 0.6, 0, { always: true, strength: 0.5 })
    // The waterfall that went into the pipes.
    const old = kit.live(works, 1.25, TOP - G + 0.03, -1.2)
    falls(kit, old, falling, [[0, 0, -0.2], [0, 0, 0.12], [0, -0.35, 0.22], [0, -1.05, 0.38], [0, -1.95, 0.58], [0.05, -2.9, 0.86]], 0.36)
    kit.disk(works, river, 0.36, 0.025, 1.28, 0, -0.2); { const v = works.localToWorld(new T.Vector3(1.28, 0, -0.1)); kit.path(root, river, [[v.x, v.z], [v.x + 0.05, 8.4], [2.45, 9.1]], 0.2, { y: G + 0.012 }) }
    const lineman = doll(kit, works, '#2f5d8a', { trousers: '#2f5d8a', hat: '#6b4a35' }); lineman.position.set(1.15, 0, 0.5); lineman.rotation.y = -0.4; lineman.scale.setScalar(1.15); const pull = limb(kit, lineman, '#2f5d8a', 1)
    kit.rod(works, '#c23b2f', [1.4, 0, 0.5], [1.4, 0.4, 0.5], 0.03); kit.ball(works, '#e2b04a', 0.05, 1.4, 0.42, 0.5)
    act('power', works, {
      seconds: 9,
      cues: [[0.4, () => sound.note(48, { dur: 0.2, voice: 'wood', vol: 0.2 })], [0.7, () => sound.hiss({ from: 400, to: 2200, dur: 2.4, vol: 0.14 })], [2.6, () => { sound.note(31, { dur: 4.6, voice: 'organ', vol: 0.16 }); sound.note(43, { dur: 4.6, voice: 'organ', vol: 0.06 }) }], [4.2, () => { sound.tune('67:.5 72:.5 76:.5 84', { bpm: 260, voice: 'glass' }); sparks.burst(spot(bulb, 0, 0.6, 0), { n: 26, colors: ['#ffe99a', '#ffffff'], gravity: 0.5, speed: 1.3 }) }], [7.6, () => sound.hiss({ from: 1800, to: 500, dur: 1.2, vol: 0.14 })]],
      play(t) {
        pull.rotation.z = 1.3 * hold(t, 0.1, 0.4, 0.6, 1) + 1.3 * hold(t, 7.1, 7.4, 7.6, 8)
        const shut = hold(t, 0.6, 1.9, 7.6, 8.8)
        old.scale.set(Math.max(0.01, 1 - shut), 1, 1); old.visible = shut < 0.98
        pulses.forEach((g, i) => { const k = ((t - 1.2) * 0.75 + i / 6) % 1; g.visible = t > 1.2 + (1 - i / 6) / 0.75 * 0.5 && t < 7.6; g.position.copy(pipeAt(g.visible ? Math.min(1, Math.max(0, k)) : 0, g.userData.pipe)).z += 0.04 })
        shining.visible = (t > 2.7 && t < 7.7) && !(t < 3.3 && Math.sin(t * 40) > 0)
        size(bulb, pop(part(t, 3.9, 4.4)) * (1 - ramp(t, 7.6, 8)))
        bulb.rotation.z = 0.25 * boing(t, 4.3, 12, 2)
      },
      focus: 0.28, look: [0.2, 1.4, 0], photo: 5,
    })

    // ---------- the Hardanger Bridge ----------
    // It crosses Eidfjorden from Bu in the south to Vallavik in the north, a little west of north: local +x is that way.
    const TURN = 2, [SX, SZ] = at(60.4785, 6.8303), span = kit.group(root, SX - 0.1, 0, SZ)
    span.rotation.y = TURN; span.scale.setScalar(0.85)
    const BZ = 0, DECK = 1.05, A = -2.75, B = 2.45
    kit.hill(span, -5.1, BZ, 1.7, 1.75, { colors: ['#8fbf6c', '#7fa765', '#8c8f86'], seed: 6, peak: 1, rough: 0.1 })
    kit.box(span, '#55585f', 9.2, 0.07, 0.42, -0.05, DECK - 0.07, BZ); kit.box(span, '#e8edf0', 9.2, 0.05, 0.03, -0.05, DECK, BZ + 0.21); kit.box(span, '#e8edf0', 9.2, 0.05, 0.03, -0.05, DECK, BZ - 0.21)
    kit.box(span, '#f0f2f0', 8, 0.012, 0.025, 0, DECK - 0.005, BZ)
    for (const x of [A, B]) { for (const s of [-1, 1]) kit.box(span, '#dfe3e4', 0.13, 2.85, 0.1, x, -0.05, BZ + s * 0.3); for (const y of [0.85, 1.9, 2.7]) kit.box(span, '#dfe3e4', 0.11, 0.1, 0.6, x, y, BZ) }
    const sag = (x: number) => { const m = (A + B) / 2, h = (B - A) / 2; return DECK + 0.22 + 1.5 * ((x - m) / h) ** 2 }
    for (const s of [-1, 1]) {
      kit.tube(span, '#e9edee', Array.from({ length: 11 }, (_, i): [number, number, number] => { const x = lerp(A, B, i / 10); return [x, sag(x), BZ + s * 0.27] }), 0.026)
      kit.rod(span, '#e9edee', [A, sag(A), BZ + s * 0.27], [-4.6, DECK + 0.2, BZ + s * 0.27], 0.024); kit.rod(span, '#e9edee', [B, sag(B), BZ + s * 0.27], [4.2, DECK + 0.25, BZ + s * 0.27], 0.024)
      for (let i = 1; i < 14; i++) { const x = lerp(A, B, i / 14); kit.rod(span, '#e9edee', [x, DECK, BZ + s * 0.27], [x, sag(x), BZ + s * 0.27], 0.009) }
    }
    kit.disk(span, '#a8aaa6', 0.42, 0.12, -4.22, DECK + 0.16, BZ).rotation.z = Math.PI / 2; kit.disk(span, '#23252c', 0.34, 0.14, -4.21, DECK + 0.14, BZ).rotation.z = Math.PI / 2
    // The mountain on the north side has a lid.
    const MX = 5.35, MR = 1.75
    kit.lathe(span, '#8f938c', [[MR + 0.42, 0], [MR + 0.2, 0.5], [MR + 0.02, DECK - G - 0.08], [0, DECK - G - 0.08]], MX, G, BZ, 26)
    kit.disk(span, '#3c4048', MR - 0.08, 0.05, MX, DECK - 0.08, BZ); kit.disk(span, '#5c5f66', 1.25, 0.03, MX, DECK - 0.04, BZ)
    const lid = kit.live(span, MX, DECK - 0.06, BZ), bore = 0.02
    kit.hill(lid, 0, 0, MR + 0.12, 2.15, { colors: ['#86ad6a', '#7d9a68', '#8f938c', '#a2a3a0', '#f1f6f9'], seed: 7, rough: 0.12 })
    for (const [x, z, h] of [[-0.6, -1.1, 0.5], [0.5, -1.25, 0.55], [1.2, -0.6, 0.5], [0.1, -1.35, 0.45]]) kit.spruce(lid, x, z, h, 0.45)
    kit.disk(lid, '#23252c', 0.36, 0.2, -MR + 0.32, 0.2 + bore, 0).rotation.z = Math.PI / 2
    const cave = kit.live(span, MX, DECK, BZ)
    kit.ring(cave, '#f0f2f0', 0.95, 0.014, 0, 0, 0).rotation.x = Math.PI / 2
    kit.disk(cave, '#7d8087', 0.42, 0.1); kit.lathe(cave, kit.lit('#49b8ff'), [[0.3, 0.1], [0.24, 0.35], [0.3, 0.6], [0, 0.6]]); kit.halo(cave, '#49a8ff', 2.4, 0, 0.4, 0, { always: true, strength: 0.6 })
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.4; if (Math.cos(a) > -0.9) kit.ball(cave, kit.lit('#ffc65c'), 0.06, Math.cos(a) * 1.5, 0.15, Math.sin(a) * 1.5) }
    const cars = ['#e5b92e', '#3b7ea1'].map((c) => { const g = kit.car(span, c); g.scale.setScalar(1.25); return g })
    kit.box(cars[0], '#d8573c', 0.26, 0.09, 0.17, -0.02, 0.27, 0) // too much luggage
    const maybe = kit.live(cars[0], 0, 0.62, 0); kit.sign(maybe, '?', 0.34, 0, 0, 0.05); kit.sign(maybe, '?', 0.34, 0, 0, -0.05).rotation.y = Math.PI
    const drive = (g: T.Object3D, t: number, start: number, laps: number) => {
      const IN = 1.5, lap = 1.15, home = -5.1, a0 = start + IN, a1 = a0 + laps * lap, x = t - start
      const place = (px: number, pz: number, turn: number) => { g.position.set(px, DECK - 0.01, pz); g.rotation.y = turn }
      g.visible = x > 0 && t < a1 + IN
      if (t < a0) place(lerp(home, MX - 0.95, part(t, start, a0)), BZ + 0.1, 0)
      else if (t < a1) { const a = Math.PI - ((t - a0) / lap) * TAU; place(MX + Math.cos(a) * 0.86, BZ + Math.sin(a) * 0.86, -a - Math.PI / 2 + Math.PI) }
      else place(lerp(MX - 0.95, home, part(t, a1, a1 + IN)), BZ - 0.1, Math.PI)
    }
    act('bridge', cave, {
      seconds: 11,
      cues: [[0.2, () => { sound.hiss({ from: 200, to: 90, dur: 1.4, vol: 0.2 }); sparks.burst(spot(span, MX, DECK, BZ - 1.4), { n: 20, colors: ['#8f938c', '#b7b4ac'], speed: 1.2, up: 0.8 }) }], [1.2, () => sound.tune('55 62 67:3', { bpm: 140, voice: 'organ', vol: 0.08 })], ...[4.1, 5.25, 6.4].map((s): Cue => [s, () => sound.tune('76:.3 72:.4', { bpm: 200, voice: 'glass' })]), [5.4, () => sound.note(65, { dur: 0.3, voice: 'brass', vol: 0.08 })], [9.6, () => sound.hiss({ from: 90, to: 160, dur: 0.9, vol: 0.18 })]],
      play(t) {
        const open = hold(t, 0.2, 1.4, 9.4, 10.5)
        lid.position.y = DECK - 0.06 + 2.3 * open; lid.position.z = BZ + 1.2 * open; lid.rotation.x = 0.35 * open
        cave.visible = open > 0.02
        drive(cars[0], t, 1.2, 4.0); drive(cars[1], t, 2.5, 1)
        size(maybe, hold(t, 3.8, 4, 7.3, 7.6)); maybe.rotation.y = -cars[0].rotation.y - TURN - 0.3
      },
      focus: 0.31, look: [-1.1, 0.6, 0],
    })

    // ---------- skiing down to the apple trees ----------
    const run = new T.CatmullRomCurve3([[-5.7, 6.4], [-6.6, 6.9], [-6.4, 5.7], [-7.3, 5.9], [-7.2, 4.7], [-8, 4.6], [-8.6, 3.9]].map(([x, z]) => new T.Vector3(x, up(x, z), z)))
    const parasol = (x: number, z: number, c: string) => { const y = up(x, z) - 0.03; kit.rod(root, '#f2efe8', [x, y, z], [x, y + 0.75, z], 0.02); kit.cone(root, c, 0.42, 0.2, x, y + 0.7, z, 8); const d = doll(kit, root, '#f3c39c', { trousers: c }); d.position.set(x + 0.12, y + 0.1, z + 0.28); d.rotation.set(-1.25, 0.2, 0); d.scale.setScalar(1.1); kit.box(root, c, 0.3, 0.03, 0.65, x + 0.12, y + 0.03, z + 0.05).rotation.x = 0.15 }
    parasol(-5.2, 7.3, '#e0506a'); parasol(-5.9, 7.9, '#f0b429')
    // The ski lift.
    const lifts: P2[] = [[-5.6, 10.4], [-5.4, 9], [-5.2, 7.9]]
    lifts.forEach(([x, z], i) => { const y = up(x, z) - 0.05; kit.rod(root, '#4a5058', [x - 0.5, y, z], [x - 0.5, y + 0.8, z], 0.025); if (i) { const [a, b] = lifts[i - 1]; kit.rod(root, '#4a5058', [a - 0.5, up(a, b) + 0.75, b], [x - 0.5, y + 0.8, z], 0.01) } })
    const holiday = kit.live(root), skier = kit.person(holiday, 0, 0, 0, { coat: '#f3f3ee', trousers: '#2f9fb0', hair: '#e0b04a', size: 1.45 })
    const skis = kit.live(skier.g); for (const s of [-1, 1]) kit.box(skis, '#e0402f', 0.05, 0.015, 0.75, s * 0.055, 0, 0.05)
    kit.box(skier.head, '#23232b', 0.13, 0.035, 0.03, 0, 0.055, 0.08)
    const duck = kit.live(skier.g, 0, 0.2, 0); kit.ring(duck, '#ffd23f', 0.15, 0.055).rotation.x = Math.PI / 2; kit.ball(duck, '#ffd23f', 0.06, 0, 0.12, 0.19); kit.cone(duck, '#f07f2e', 0.03, 0.06, 0, 0.11, 0.24, 6).rotation.x = Math.PI / 2
    const sea1 = new T.Vector3(-10.9, 0, 3.4)
    act('folgefonna', holiday, {
      seconds: 8.5,
      cues: [[0.4, () => sound.hiss({ from: 900, to: 2600, dur: 3.2, vol: 0.12 })], ...[1.2, 2, 2.7].map((s): Cue => [s, () => sparks.burst(spot(holiday, 0, 0.1, 0), { n: 14, colors: ['#ffffff', '#dff0f7'], speed: 1, up: 1.1, size: 0.06 })]), [3.7, () => sparks.burst(spot(holiday, 0, 0.1, 0), { n: 16, colors: ['#8fbf6c', '#fbd3de', '#ffffff'], speed: 1, up: 1.2 })], [3.9, () => sound.glide(400, 1000, { dur: 1 })], [5.1, () => { sound.hiss({ from: 1600, to: 300, dur: 0.6, vol: 0.22 }); sparks.burst(sea1, { n: 44, colors: ['#ffffff', '#a9ddec'], up: 3, speed: 1.2, size: 0.07 }) }], [5.9, () => sound.tune('79:.5 76:.5 79:.5 84', { bpm: 240, voice: 'glass' })]],
      play(t) {
        const k = part(t, 0.3, 3.9) ** 1.25, fly = part(t, 3.9, 5.1)
        holiday.visible = t > 0 && t < 8.2
        if (fly === 0) { run.getPoint(k, holiday.position); holiday.position.y = up(holiday.position.x, holiday.position.z) + 0.03 }
        else { holiday.position.lerpVectors(run.getPoint(1), sea1, fly); holiday.position.y = fly < 1 ? lerp(G, -0.2, fly) + 3.1 * 4 * fly * (1 - fly) : lerp(-0.7, -0.24, ramp(t, 5.4, 5.8)) + 0.03 * Math.sin(t * 4) }
        const d = run.getTangent(k)
        holiday.rotation.y = fly < 1 ? Math.atan2(d.x, d.z) : lerp(-1.2, -0.2, ramp(t, 5.3, 5.8))
        skier.g.rotation.x = fly > 0 && fly < 1 ? fly * TAU : 0.2 * (1 - part(t, 3.8, 3.9))
        skis.visible = t < 5.1; size(duck, pop(part(t, 5.5, 5.9)))
        const wave = hold(t, 5.6, 5.9, 7.8, 8.1)
        skier.armR.rotation.z = wave * (2.4 + 0.4 * Math.sin(t * 9)); skier.armL.rotation.z = -1.1 * hold(t, 0.3, 0.6, 3.9, 4.1) - 2.2 * hold(t, 3.9, 4.1, 5, 5.2)
        holiday.scale.setScalar(Math.max(0.01, 1 - ramp(t, 7.9, 8.2)))
        holiday.updateMatrixWorld()
      },
      focus: 0.31, look: holiday,
    })

    // ---------- a year in the orchard ----------
    const year = kit.live(root, LX, 0, LZ), plants = ([[-1.1, -0.45], [0, -0.55], [1.1, -0.65], [-0.75, 0.6], [0.95, 0.5]] as P2[]).map(([x, z]) => {
      const g = kit.live(year, x, lift(LX + x, LZ + z) - 0.03, z); g.scale.setScalar(1.35); trunk(kit, g)
      const bloom = kit.live(g, 0, 0.4, 0), leaf = kit.live(g, 0, 0.4, 0), fruit = kit.live(g)
      const inner = kit.group(bloom, 0, -0.4, 0); crown(kit, inner, BLOSSOM); const green = kit.group(leaf, 0, -0.4, 0); crown(kit, green, ['#6aa84f', '#7bb85c', '#5f9c48'])
      for (let i = 0; i < 11; i++) { const a = i * 2.4, r = 0.33 - 0.012 * i; kit.ball(fruit, i % 3 ? '#d8262c' : '#c81f3a', 0.075, Math.cos(a) * r, 0.44 + 0.03 * i, Math.sin(a) * r + 0.03) }
      return { g, bloom, leaf, fruit }
    })
    const bx = 0.1, bz = 0.75, by = lift(LX + 0.1, LZ + 0.75)
    kit.box(root, '#b98a56', 0.62, 0.05, 0.44, LX + bx, by, LZ + bz); for (const s of [-1, 1]) { kit.box(root, '#c9995f', 0.62, 0.26, 0.04, LX + bx, by, LZ + bz + s * 0.21); kit.box(root, '#c9995f', 0.04, 0.26, 0.44, LX + bx + s * 0.3, by, LZ + bz) }
    const heap = kit.live(year, bx, by, bz); for (let i = 0; i < 14; i++) kit.ball(heap, i % 4 ? '#d8262c' : '#e8a02c', 0.085, 0.2 * Math.sin(i * 2.2), 0.2 + 0.1 * (i > 8 ? 1 : 0), 0.13 * Math.cos(i * 1.7))
    const bottle = kit.live(year, bx, by + 0.2, bz); kit.lathe(bottle, '#d99a2e', [[0, 0], [0.13, 0], [0.13, 0.36], [0.05, 0.55], [0.05, 0.72], [0, 0.72]]); kit.disk(bottle, '#fff3df', 0.134, 0.16, 0, 0.12); kit.ball(bottle, '#d8262c', 0.05, 0, 0.2, 0.12)
    const cork = kit.live(year); kit.disk(cork, '#d9b382', 0.055, 0.12)
    const over = (dy: number) => year.localToWorld(new T.Vector3(0, dy + 1, 0))
    act('orchards', year, {
      seconds: 10,
      cues: [...[0.5, 1, 1.5].map((s): Cue => [s, () => sparks.burst(over(0.9), { n: 30, colors: BLOSSOM, speed: 1.6, up: 0.5, gravity: 0.9, life: 2.2, size: 0.05, spread: 1.2 })]), [0.3, () => sound.tune('76:.5 79:.5 83 81:.5 79:.5 76', { bpm: 150, voice: 'glass', vol: 0.08 })], ...[0, 1, 2, 3, 4].map((i): Cue => [2.9 + i * 0.22, () => sound.note(67 + i * 3, { dur: 0.2, voice: 'wood' })]), ...[0, 1, 2].map((i): Cue => [5.1 + i * 0.2, () => sound.note(48, { dur: 0.1, voice: 'wood', vol: 0.14 })]), [6.8, () => { sound.note(72, { dur: 0.08, voice: 'wood', vol: 0.3 }); sparks.burst(spot(bottle, 0, 0.8, 0), { n: 34, colors: ['#fff3c9', '#ffffff', '#ffe08a'], up: 2.6, speed: 0.6 }) }], [8.6, () => sound.tune('72:.5 76:.5 79:.5 84', { bpm: 240, voice: 'glass' })]],
      play(t) {
        plants.forEach(({ g, bloom, leaf, fruit }, i) => {
          const s = i * 0.18
          size(bloom, (1 - ramp(t, 1 + s, 1.9 + s)) || pop(part(t, 8.5 + s * 0.8, 9 + s * 0.8))); size(leaf, ramp(t, 0.9 + s, 1.8 + s) * (1 - ramp(t, 8.4 + s * 0.8, 8.8 + s * 0.8)))
          const pick = part(t, 4.7 + s, 5.3 + s)
          size(fruit, pop(part(t, 2.8 + s, 3.2 + s)) * (1 - 0.7 * pick) * (pick < 1 ? 1 : 0)); fruit.position.set(((bx - g.position.x) / 1.35) * pick, (0.9 * hop(pick, 0, 1)) + pick * 0.1, ((bz - g.position.z) / 1.35) * pick)
          g.rotation.z = 0.06 * Math.sin(t * 9 + i) * hold(t, 4.3, 4.6, 5.6, 6)
        })
        size(heap, pop(part(t, 5.2, 5.7)) * (1 - ramp(t, 6.1, 6.4)))
        size(bottle, 1.8 * pop(part(t, 6.2, 6.6)) * (1 - ramp(t, 8.6, 8.9)))
        const f = part(t, 6.8, 8.2); cork.visible = t > 6.3 && f < 1; cork.position.set(bx - f * 2.4, by + 1.5 + 2.4 * 4 * f * (1 - f) * 0.7, bz + f); cork.rotation.z = f * 14
      },
      focus: 0.33, look: [0, 1.4, 0],
    })

    // ---------- the monk ----------
    const abbot = kit.live(root, 2.4, G, 3.3), monk = doll(kit, abbot, '#efe9da', { skirt: '#efe9da', hair: '#6d4630' }); monk.scale.setScalar(1.5); monk.position.set(-0.6, 0, 0.1); monk.rotation.y = 0.75
    kit.box(monk, '#3a332f', 0.13, 0.3, 0.02, 0, 0.03, 0.12).rotation.x = -0.14; kit.ball(monk, '#f0c09a', 0.055, 0, 0.525, -0.02, 0.02); kit.ring(monk, '#efe9da', 0.08, 0.035, 0, 0.34, -0.03).rotation.x = Math.PI / 2
    const monkArm = limb(kit, monk, '#efe9da', 1), twig = kit.live(abbot, 0.65, 0, -0.1); kit.rod(twig, '#6d4c39', [0, 0, 0], [0.02, 0.42, 0], 0.025); kit.rod(twig, '#6d4c39', [0.01, 0.25, 0], [0.12, 0.4, 0], 0.018); kit.ball(twig, '#7bb85c', 0.045, 0.13, 0.42, 0)
    const young = kit.live(abbot, 0.65, 0, -0.1); trunk(kit, young); const may = kit.live(young), sept = kit.live(young); crown(kit, may, BLOSSOM, 1); crown(kit, sept, ['#6aa84f', '#7bb85c'], 1.02); for (let i = 0; i < 9; i++) kit.ball(sept, '#d8262c', 0.055, Math.cos(i * 2.4) * 0.3, 0.45 + 0.03 * i, Math.sin(i * 2.4) * 0.27 + 0.04)
    const newton = kit.live(abbot); kit.ball(newton, '#d8262c', 0.1); kit.rod(newton, '#6d4c39', [0, 0.08, 0], [0.02, 0.15, 0], 0.012)
    const cask = kit.live(abbot, -0.05, 0, 0.6); for (const [y, r] of [[0, 0.17], [0.13, 0.2], [0.26, 0.2]]) kit.disk(cask, '#a06a3b', r, 0.13, 0, y, 0, r === 0.17 ? 0.2 : y > 0.2 ? 0.17 : 0.2, 14); for (const y of [0.08, 0.29]) kit.ring(cask, '#55585f', 0.19, 0.014, 0, y, 0).rotation.x = Math.PI / 2
    const mug = kit.live(monkArm, 0.02, -0.2, 0.05); kit.disk(mug, '#c98f4e', 0.05, 0.09); kit.disk(mug, '#fff6df', 0.052, 0.03, 0, 0.09)
    secret('monk', abbot, {
      seconds: 10.5,
      cues: [[0.4, () => sound.tune('57 60 62 60 57:2', { bpm: 130, voice: 'organ', vol: 0.09 })], [2, () => { sound.glide(200, 900, { dur: 0.7 }); sparks.burst(spot(abbot, 0.65, 0.8, -0.1), { n: 24, colors: BLOSSOM, speed: 1, up: 1, gravity: 1 }) }], [3.7, () => sound.tune('76:.5 79:.5 83', { bpm: 240, voice: 'glass' })], [5.2, () => { sound.note(55, { dur: 0.15, voice: 'wood', vol: 0.25 }); sparks.burst(spot(monk, 0, 0.6, 0), { n: 8, colors: ['#ffe08a'], speed: 0.9, up: 0.9 }) }], ...[8.1, 9].map((s): Cue => [s, () => { sound.glide(500, 1300, { dur: 0.1, vol: 0.12 }); sparks.burst(spot(monk, 0, 0.6, 0.1), { n: 5, colors: ['#fff6df'], up: 0.9, speed: 0.3, gravity: -0.4 }) }])],
      play(t) {
        const grown = pop(part(t, 1.9, 2.7)) * (1 - ramp(t, 9.7, 10.3))
        monk.rotation.x = 0.35 * hold(t, 0.3, 0.7, 1.3, 1.6); monkArm.rotation.x = -1.3 * hold(t, 0.3, 0.7, 1.3, 1.6) - 2.3 * hold(t, 7, 7.4, 7.8, 8.1)
        twig.visible = t < 2 || t > 10.2; size(young, 1.75 * grown)
        size(may, t < 3.6 ? 1 : 1 - part(t, 3.6, 3.8)); size(sept, pop(part(t, 3.6, 4)))
        const fall = part(t, 4.7, 5.2), roll = part(t, 5.2, 5.8)
        newton.visible = t > 4.1 && t < 6.6
        newton.position.set(lerp(0.05, -0.6, fall) + 0.55 * roll, lerp(1.35, 0.92, fall * fall) + 0.35 * hop(roll, 0, 1) - 0.5 * roll, 0.15 + 0.35 * roll)
        newton.scale.setScalar(Math.max(0.01, pop(part(t, 4.1, 4.4)) * (1 - ramp(t, 6.2, 6.5))))
        monk.scale.set(1.5, 1.5 * (1 - 0.18 * hop(t, 5.2, 5.5)), 1.5)
        cask.rotation.z = 0.15 * Math.sin(t * 20) * hold(t, 6.1, 6.3, 6.8, 7)
        mug.visible = t > 6.6 && t < 9.9
        monk.position.y = 0.18 * hop(t, 8.1, 8.35) + 0.22 * hop(t, 9, 9.25); monk.rotation.z = 0.12 * Math.sin(t * 3) * hold(t, 7.8, 8.2, 9.6, 10)
      },
      focus: 0.19, look: [0.1, 0.7, 0], photo: 3.1,
    })

    // ---------- Agatunet, and the bread that would not stop ----------
    const brown = ['#6b4630', '#7a5238', '#5f3f2d', '#83593c']
    const yard: [number, number, number, number, number][] = [[-3.12, -1.5, 0.2, 0.9, 0.65], [-2.68, -0.12, -1.5, 0.7, 0.55], [-4.5, -0.75, 1.2, 0.75, 0.55], [-3.92, 0.5, 1.6, 0.7, 0.5], [-2.72, 1.15, 0.2, 0.65, 0.5]]
    yard.forEach(([x, z, turn, w, h], i) => {
      // Level, on a wall of stones that is higher on the side of the valley.
      const d = w + 0.3, y = Math.max(...[-1, 0, 1].flatMap((a) => [-1, 0, 1].map((b) => { const u = (a * w) / 2, v = (b * d) / 2; return up(x + u * Math.cos(turn) + v * Math.sin(turn), z - u * Math.sin(turn) + v * Math.cos(turn)) }))) + 0.05
      kit.box(root, '#8f8d8a', w + 0.05, y - G + 0.05, d + 0.05, x, G - 0.05, z).rotation.y = turn; kit.house(root, brown[i % 4], x, z, { w, d, h, turn, y: y - 0.005, roof: ['#7f9b58', '#6f7276'][i % 2], trim: '#d9c8a8', chimney: i === 0, pitch: 0.5 })
    })
    const bake = kit.live(root, -2.85, G, -3.95)
    const cook = doll(kit, bake, '#c7343c', { skirt: '#27304a', apron: '#ffffff', hair: '#e0b04a', hat: '#ffffff' }); cook.scale.setScalar(1.5)
    const arms = [-1, 1].map((s) => limb(kit, cook, '#ffffff', s, 0.26))
    kit.box(bake, '#a87b4f', 0.95, 0.06, 0.5, 0.05, 0.36, 0.52); for (const x of [-0.34, 0.44]) for (const z of [0.34, 0.7]) kit.rod(bake, '#8a6340', [x, 0, z], [x, 0.36, z], 0.03)
    const pin = kit.live(cook, 0, 0.34, 0.27); kit.rod(pin, '#d9a868', [-0.13, 0, 0], [0.13, 0, 0], 0.035); kit.rod(pin, '#8a6340', [-0.23, 0, 0], [0.23, 0, 0], 0.014)
    const dough = kit.live(bake, 0.05, 0.43, 0.52); kit.disk(dough, '#efd9ac', 0.5, 0.03); for (let i = -4; i <= 4; i++) { const w = 0.98 * Math.sqrt(1 - (i / 5.2) ** 2); kit.box(dough, '#c79b5f', w, 0.012, 0.022, 0, 0.026, i * 0.1); kit.box(dough, '#c79b5f', 0.022, 0.012, w, i * 0.1, 0.026, 0) }
    // The oven: an open fire under a slab.
    kit.box(bake, '#8f8d8a', 0.5, 0.22, 0.42, 0.95, 0, 0.25); kit.box(bake, '#6f6c6e', 0.56, 0.05, 0.48, 0.95, 0.22, 0.25); kit.box(bake, kit.glow('#ff8a2b', '#d8632a', 1.6), 0.3, 0.13, 0.02, 0.95, 0.03, 0.465)
    const butter = kit.live(bake); kit.box(butter, '#ffd84a', 0.2, 0.1, 0.14)
    const gaze = kit.live(bake)
    secret('krote', bake, {
      seconds: 9.5,
      cues: [...[0.3, 0.75, 1.2, 1.65, 2.1, 2.5].map((s, i): Cue => [s, () => sound.note(50 + i * 2, { dur: 0.12, voice: 'wood', vol: 0.12 })]), [3, () => sound.glide(250, 900, { dur: 0.7 })], [4.1, () => sound.glide(900, 300, { dur: 0.6 })], [4.7, () => { sound.hiss({ from: 700, to: 200, dur: 0.4, vol: 0.18 }); sparks.burst(spot(bake, 0, 0.6, 0.2), { n: 30, colors: ['#ffffff', '#f7ecd2'], speed: 1.4, up: 0.9, gravity: 1.5, size: 0.06 }) }], [5.9, () => { sound.note(64, { dur: 0.12, voice: 'wood', vol: 0.2 }); sparks.burst(spot(bake, 0, 1.1, 0), { n: 18, colors: ['#ffffff'], speed: 0.5, up: 0.7, size: 0.025 }) }], [6.6, () => sound.tune('72 76 79:2', { bpm: 240, voice: 'glass' })]],
      play(t) {
        pan(gaze, t, [[0, 0, 0.1, 0.35], [2.7, 0, 0.1, 0.35], [3.5, 0, 1.3, 0.2], [4.7, 0, 1, 0.1], [7.6, 0, 1, 0.1], [8.9, 0, 0.1, 0.35]])
        const roll = hold(t, 0.2, 0.4, 2.7, 2.9), grow = ramp(t, 0.3, 2.8), k = part(t, 3, 4.7), over = part(t, 7.9, 8.7)
        const wide = lerp(lerp(0.5, 1.8, grow), 0.5, over), flat = 0.21 + 0.5 * wide * lerp(1, 0.75, grow) // away from the baker, over the edge of the table
        dough.scale.set(wide, 1, wide * (k > 0 && over < 1 ? 1 : lerp(1, 0.75, grow)))
        // Up it goes, over, and down on the baker's head.
        dough.position.set(lerp(lerp(0.05, 0, k), 0.05, over), lerp(lerp(0.43, 0.76, k), 0.43, over) + 1.5 * 4 * k * (1 - k) + 0.5 * 4 * over * (1 - over), lerp(lerp(flat, 0.02, k), flat, over))
        dough.rotation.set(k * TAU + (k === 1 ? 0.12 * (1 - over) : 0), t > 4.7 && t < 7.9 ? 0.2 * Math.sin(t * 2) : 0, 0.12 * boing(t, 4.7, 16, 3))
        pin.position.z = 0.27 + 0.07 * Math.sin(t * 11) * roll; pin.visible = t < 2.9 || t > 8.2
        arms.forEach((a, s) => { const free = hold(t, 2.9, 3.1, 7.8, 8.2); a.rotation.x = -1.6 - 0.95 * free; a.rotation.z = (s ? 1 : -1) * 0.42; a.scale.y = lerp(pin.position.z / 0.262, 0.8, free) })
        cook.scale.y = 1.5 * (1 - 0.14 * hold(t, 4.65, 4.8, 7.7, 8)); cook.rotation.y = (0.95 + 0.25 * Math.sin(t * 5)) * hold(t, 4.8, 5.3, 7.4, 7.8)
        const b = part(t, 5.2, 5.9); butter.visible = t > 5.2 && t < 7.9; butter.position.set(0, lerp(2.4, 0.8, b * b), 0.05)
      },
      // The pattern from above, and then who is underneath.
      focus: 0.26, look: gaze, walk: [[0, 32, 44, 0.55], [2.7, 32, 44, 0.55], [4.6, 66, 19, 0.45]], photo: 3.75,
    })

    // ---------- the fiddle ----------
    const big = kit.live(root, -5.5, G, -1.95), body = kit.group(big)
    big.rotation.y = -0.15; big.scale.setScalar(1.15); body.rotation.x = -0.12
    const wood = '#c47a32', shape = (k: number) => { const half: P2[] = [[0, 0.02], [0.3, 0.05], [0.47, 0.2], [0.5, 0.38], [0.42, 0.55], [0.31, 0.68], [0.32, 0.8], [0.4, 0.95], [0.36, 1.12], [0.2, 1.22], [0, 1.23]]; const c = new T.CatmullRomCurve3([...half, ...half.slice(1, -1).reverse().map(([x, y]): P2 => [-x, y])].map(([x, y]) => new T.Vector3(x * k, 0.62 + (y - 0.62) * k, 0)), true); return c.getPoints(60).slice(0, -1).map((v): [number, number] => [v.x, v.y]) }
    kit.cut(body, '#5b2f18', shape(1.04), 0.24, 0, 0.08, 0); kit.cut(body, wood, shape(0.97), 0.27, 0, 0.08, 0)
    // Ink flowers.
    for (const s of [-1, 1]) for (const [x, y, r] of [[0.3, 0.32, 0.07], [0.24, 1.08, 0.055], [0.35, 0.5, 0.04]]) { kit.ring(body, '#2a1a14', r, 0.011, s * x, y + 0.08, 0.137); kit.ball(body, '#2a1a14', r * 0.35, s * x, y + 0.08, 0.135, r * 0.35, 0.01) }
    for (const s of [-1, 1]) kit.tube(body, '#2a1a14', [[s * 0.2, 0.86, 0.137], [s * 0.17, 0.74, 0.137], [s * 0.23, 0.6, 0.137]], 0.016)
    kit.box(body, '#231a1c', 0.2, 1.25, 0.07, 0, 0.86, 0.14); kit.cut(body, '#231a1c', [[-0.07, 0], [0.07, 0], [0.14, 0.42], [-0.14, 0.42]], 0.07, 0, 0.12, 0.17)
    for (let i = 0; i < 6; i++) { const m = kit.box(body, '#f4efe0', 0.08, 0.08, 0.02, 0, 0.98 + i * 0.17, 0.17); m.rotation.z = Math.PI / 4 }
    kit.box(body, '#5b2f18', 0.19, 0.62, 0.14, 0, 1.25, 0.03); kit.box(body, wood, 0.24, 0.4, 0.16, 0, 1.98, 0.02)
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { kit.rod(body, '#231a1c', [s * 0.1, 2.05 + i * 0.09, 0.02], [s * 0.26, 2.06 + i * 0.09, 0.02], 0.02); kit.ball(body, '#f4efe0', 0.03, s * 0.27, 2.06 + i * 0.09, 0.02) }
    kit.box(body, '#e8d3a5', 0.3, 0.09, 0.1, 0, 0.62, 0.17)
    for (let i = 0; i < 4; i++) kit.rod(body, '#f7f3ea', [(i - 1.5) * 0.055, 0.42, 0.24], [(i - 1.5) * 0.045, 2.1, 0.22], 0.008)
    const lion = kit.live(body, 0, 2.42, 0.04), gold = '#e0a93a'
    for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; kit.ball(lion, '#a8481f', 0.09, Math.cos(a) * 0.17, 0.12 + Math.sin(a) * 0.17, -0.04) }
    kit.ball(lion, gold, 0.17, 0, 0.12, 0.02); kit.ball(lion, gold, 0.1, 0, 0.09, 0.15, 0.07, 0.09); kit.ball(lion, '#3a1c14', 0.03, 0, 0.13, 0.24)
    for (const s of [-1, 1]) { kit.ball(lion, '#fffaf0', 0.035, s * 0.07, 0.19, 0.15); kit.ball(lion, '#1c1518', 0.018, s * 0.07, 0.19, 0.183) }
    const jaw = kit.live(lion, 0, 0.045, 0.1); kit.ball(jaw, '#d2392f', 0.06, 0, -0.01, 0.03, 0.03, 0.06); kit.ball(jaw, gold, 0.075, 0, -0.035, 0.02, 0.03, 0.07)
    const lids = kit.live(lion); for (const s of [-1, 1]) kit.ball(lids, gold, 0.04, s * 0.07, 0.195, 0.155)
    const under = ['#ff6fa8', '#ffb52e', '#58e0a0', '#5cc8ff'].map((c, i) => { const g = kit.live(body, (i - 1.5) * 0.14, 0, 0); kit.rod(g, kit.lit(c), [0, 0.32, 0.26], [0, 2.1, 0.24], 0.034); return g })
    const bow = kit.live(body, 0, 0.8, 0.32); kit.rod(bow, '#6d3b1e', [-0.95, 0.07, 0.04], [0.95, 0.05, 0.04], 0.024); kit.box(bow, '#fbf7ec', 1.8, 0.035, 0.012, 0, -0.01, 0); kit.box(bow, '#231a1c', 0.1, 0.09, 0.05, 0.85, -0.01, 0.02)
    const high = '69:.5 73:.5 76:.5 74:.25 73:.25 71:.5 73:.5 69 76:.5 78:.5 79:.5 78:.25 76:.25 74:.5 76:.5 73', low = [57, 62, 64, 66]
    secret('fiddle', big, {
      seconds: 9,
      cues: [[0.7, () => sound.tune(high, { bpm: 170, voice: 'brass', vol: 0.07 })], ...low.map((n, i): Cue => [2.6 + i * 0.6, () => { sound.note(n, { dur: 5.6 - i * 0.6, voice: 'organ', vol: 0.05 }); sparks.burst(spot(under[i], 0, 1.3, 0.3), { n: 10, colors: [['#ff6fa8', '#ffb52e', '#58e0a0', '#5cc8ff'][i], '#ffffff'], speed: 0.8, up: 0.8, gravity: 0.3 }) }]), [5.2, () => sound.tune('81:.5 78:.5 76:.5 78:.5 81 85:2', { bpm: 170, voice: 'brass', vol: 0.07 })]],
      play(t) {
        const on = hold(t, 0.4, 0.7, 7.6, 8)
        size(bow, pop(part(t, 0.2, 0.6)) * (1 - ramp(t, 7.8, 8.2))); bow.position.x = 0.55 * Math.sin(t * 5.4) * on; bow.rotation.z = 0.12 * Math.sin(t * 2.7) * on
        under.forEach((g, i) => { g.visible = t > 2.6 + i * 0.6 && t < 8.3; g.position.x = (i - 1.5) * 0.14 + 0.014 * Math.sin(t * 60 + i) * (1 - part(t, 7.8, 8.3)) })
        const sing = hold(t, 4.8, 5.1, 7.6, 8)
        jaw.position.y = 0.045 - 0.07 * sing * (0.6 + 0.4 * Math.sin(t * 8)); lids.visible = t < 1.4 || t > 8.6
        lion.rotation.z = 0.16 * Math.sin(t * 5.4) * on; big.rotation.z = 0.04 * Math.sin(t * 5.4) * sing
      },
      idle(t) { lion.rotation.z = 0.05 * Math.sin(t * 1.2); big.rotation.z = 0; lids.visible = Math.sin(t * 0.6) < 0.85 },
      focus: 0.27, look: [0, 1.6, 0], photo: 5.4,
    })

    // ---------- the wedding boat ----------
    const WX = -11.1, WZ = 7.1, wedding = kit.live(root, WX, 0, WZ), craft = kit.live(wedding)
    const rib = (y: number, w: number, l: number, c: string, h = 0.09) => kit.area(craft, c, [[-l, 0], [-l * 0.55, -w], [0, -w * 1.15], [l * 0.55, -w], [l, 0], [l * 0.55, w], [0, w * 1.15], [-l * 0.55, w]], { y, h })
    rib(-0.06, 0.26, 1.05, '#8a5a34'); rib(0.03, 0.33, 1.2, '#a56d3f'); rib(0.12, 0.38, 1.32, '#8a5a34', 0.08); rib(0.2, 0.31, 1.15, '#5e3d25', 0.012)
    for (const s of [-1, 1]) kit.tube(craft, '#a56d3f', [[s * 1.2, 0.08, 0], [s * 1.38, 0.24, 0], [s * 1.44, 0.48, 0]], 0.045)
    const party = kit.live(craft, 0, 0.17, 0), sit = (g: T.Object3D, x: number, z: number, turn: number, s = 1.3) => { g.position.set(x, 0, z); g.rotation.y = turn; g.scale.setScalar(s); return g }
    const bride = sit(doll(kit, party, '#b3202c', { skirt: '#1f2a44', apron: '#ffffff', hair: '#e0b04a' }), 0.12, -0.02, 0.3, 1.45); kit.disk(bride, '#f0c14b', 0.085, 0.07, 0, 0.5, -0.01, 0.12); for (let i = 0; i < 7; i++) kit.ball(bride, i % 2 ? '#d8262c' : '#fff0b8', 0.024, Math.cos((i / 7) * TAU) * 0.115, 0.585, Math.sin((i / 7) * TAU) * 0.115 - 0.01)
    const groom = sit(doll(kit, party, '#22315c', { trousers: '#e9dfc8', hair: '#6d4630', hat: '#b3202c' }), 0.44, 0, 0.3, 1.4), groomArm = limb(kit, groom, '#22315c', 1)
    const player = sit(doll(kit, party, '#3f6b4a', { hair: '#8a5a34', hat: '#26242c' }), 0.98, 0.02, 0.35, 1.3), tune = fiddling(kit, player, '#3f6b4a')
    // Each oar turns on the edge of the boat, and the hands have hold of its inner end.
    const rowers = [-0.32, -0.8].map((x, i) => {
      const coat = ['#c9b28a', '#8c3b34'][i], g = sit(doll(kit, party, coat, { hat: ['#26242c', '#b3202c'][i] }), x, 0, -Math.PI / 2, 1.2), arms = [-1, 1].map((s) => limb(kit, g, coat, s))
      const oars = [-1, 1].map((s) => { const o = kit.live(party, x - 0.15, 0.11, s * 0.34); kit.rod(o, '#d9b382', [0, 0.13, -s * 0.23], [0, -0.32, s * 0.62], 0.022); kit.ball(o, '#d9b382', 0.07, 0, -0.34, s * 0.66, 0.02, 0.13); return o })
      return (swing: number, lift: number) => { oars.forEach((o, k) => o.rotation.set((k ? -1 : 1) * lift, (k ? 1 : -1) * swing, 0)); arms.forEach((a) => (a.rotation.x = -0.85 - swing * 0.9 + lift * 0.4)) }
    })
    const stroke = (t: number, much: number, lift = 0) => rowers.forEach((row) => row(much * Math.sin(t), lift + 0.7 * much * Math.max(0, Math.cos(t))))
    const frame = kit.live(root, WX + 0.1, 0, WZ + 0.8), FW = 3.5, FH = 1.95; frame.rotation.y = -0.2
    for (const y of [0, FH]) { kit.box(frame, '#d9a531', FW + 0.36, 0.2, 0.14, 0, y - 0.1, 0); kit.box(frame, '#f4cf6a', FW + 0.1, 0.07, 0.17, 0, y - 0.035, 0) }
    for (const s of [-1, 1]) { kit.box(frame, '#d9a531', 0.2, FH + 0.2, 0.14, s * (FW / 2 + 0.08), -0.1, 0); kit.box(frame, '#f4cf6a', 0.07, FH, 0.17, s * (FW / 2 + 0.05), 0, 0); for (const y of [0, FH]) { kit.ball(frame, '#f4cf6a', 0.19, s * (FW / 2 + 0.08), y, 0.02, 0.19, 0.12); kit.ball(frame, '#d9a531', 0.08, s * (FW / 2 + 0.08), y, 0.13) } }
    const plate = kit.live(frame, 0, FH + 0.32, 0.1); kit.sign(plate, 'Düsseldorf, 1848', 0.36, 0, 0, 0, { bg: '#f4cf6a' })
    const march = '67:.5 71:.5 74 72:.5 71:.5 69 71:.5 72:.5 74 71 67:2'
    secret('bride', wedding, {
      seconds: 10.5, solo: true, // a picture frame has to be seen from the front, and a swimmer lands in it
      cues: [[0.1, () => sound.tune(march, { bpm: 200, voice: 'brass', vol: 0.05 })], [1.15, () => { sound.note(43, { dur: 0.3, voice: 'wood', vol: 0.25 }); sparks.burst([WX, 0.1, WZ + 0.8], { n: 40, colors: ['#ffffff', '#a9ddec'], up: 1.6, speed: 2, spread: 1.2 }) }], [2, () => sound.tune('79 84:2', { bpm: 240, voice: 'glass' })], [4.4, () => sound.tune(march, { bpm: 220, voice: 'brass', vol: 0.05 })], [7.2, () => sound.glide(300, 1200, { dur: 0.6 })]],
      play(t) {
        const down = pop(part(t, 0.5, 1.2)), away = ramp(t, 7.1, 8)
        frame.visible = t > 0.5 && away < 1; frame.position.y = lerp(6, 0.05, down) + 5 * away; frame.rotation.z = 0.05 * boing(t, 1.1, 14, 3)
        size(plate, pop(part(t, 1.9, 2.3)))
        // Everybody holds still for the painters, then rows out of the picture.
        const still = hold(t, 0.4, 0.8, 4, 4.3), u = TAU * ramp(t, 4.1, 10.3), x = 1.2 * Math.sin(u), z = 1.35 * (Math.cos(u) - 1) // a round on the fjord, bow first
        wedding.position.set(WX + x * Math.cos(0.2) - z * Math.sin(0.2), 0, WZ + x * Math.sin(0.2) + z * Math.cos(0.2))
        wedding.rotation.y = -0.2 + (u > 0 && u < TAU ? (Math.atan2(1.35 * Math.sin(u), 1.2 * Math.cos(u)) + TAU) % TAU : 0)
        craft.position.y = 0.025 * Math.sin(t * 3) * (1 - still); craft.rotation.x = 0.03 * Math.sin(t * 2.2) * (1 - still)
        stroke(t * 5, 0.4 * (1 - still) * ramp(t, 0, 0.3), 0.42 * still) // oars up for the painters
        tune.bow(Math.sin(t * 10) * (1 - still))
        groomArm.rotation.z = (2.4 + 0.4 * Math.sin(t * 9)) * hold(t, 4.8, 5.2, 6.9, 7.3)
      },
      idle(t) { craft.position.y = 0.025 * Math.sin(t * 1.5); craft.rotation.x = 0.03 * Math.sin(t * 1.1); stroke(t * 1.6, 0.25); tune.bow(Math.sin(t * 5)) },
      focus: 0.26, look: [0.5, 0.9, 0.3], photo: 3,
    })

    // ---------- the spirit in the small waterfall ----------
    const pool = kit.live(root, 10.6, G, 8.5)
    falls(kit, pool, falling, [[0, TOP - G + 0.03, -1.2], [0, TOP - G + 0.03, -0.75], [0, 2.1, -0.55], [0, 1, -0.3], [0, 0.02, 0.1]], 0.55)
    kit.disk(pool, river, 0.85, 0.03, 0, 0.005, 0.35); for (const [x, z, r] of [[-0.8, 0.1, 0.2], [0.85, 0.2, 0.24], [0.75, 0.75, 0.13], [-0.7, 0.75, 0.15]]) kit.ball(pool, '#77757b', r, x, 0.05, z, r * 0.7)
    kit.path(root, river, [[10.6, 9.1], [10.4, 9.9], [11, 10.8], [11.2, 11.3]], 0.28, { y: G + 0.02 })
    const mirage = kit.glow('#7fe3ff', '#a9dcea', 0.9), beard = kit.glow('#e8fbff', '#eefafd', 0.8)
    const grim = kit.live(pool, 0, 0.1, 0.15), gs = 1.9; grim.scale.setScalar(gs)
    kit.lathe(grim, mirage, [[0, 0], [0.16, 0], [0.13, 0.15], [0.09, 0.3], [0, 0.34]]); kit.ball(grim, mirage, 0.1, 0, 0.42, 0); kit.ball(grim, beard, 0.11, 0, 0.46, -0.04, 0.1); kit.cone(grim, beard, 0.075, 0.26, 0, 0.38, 0.07, 8).rotation.x = Math.PI - 0.15
    for (const s of [-1, 1]) { kit.ball(grim, '#10303c', 0.016, s * 0.04, 0.44, 0.092); kit.tube(grim, beard, [[s * 0.08, 0.46, -0.03], [s * 0.15, 0.3, -0.04], [s * 0.12, 0.12, -0.02]], 0.03) }
    const his = fiddling(kit, grim, mirage, { color: '#d98a3a', skin: mirage, out: 0.06 })
    kit.halo(grim, '#7fe3ff', 1.1, 0, 0.35, 0, { strength: 0.5 })
    const eyes = kit.live(pool, 0, 0.95, -0.12); for (const s of [-1, 1]) kit.ball(eyes, kit.glow('#c9f6ff', '#d3ecf4', 1.6), 0.05, s * 0.11, 0, 0)
    const red = kit.glow('#e8483a', '#c7343c', 0.7)
    // Somebody has left a lantern here. It is Thursday.
    kit.box(pool, '#3a3036', 0.14, 0.03, 0.14, -0.45, 0, 1.5); kit.box(pool, kit.glow('#ffc65c', '#c9b48a', 1.5), 0.1, 0.14, 0.1, -0.45, 0.03, 1.5); kit.cone(pool, '#3a3036', 0.1, 0.08, -0.45, 0.17, 1.5, 4); kit.halo(pool, '#ffb85c', 1.3, -0.45, 0.12, 1.5, { strength: 0.5 })
    const pupil = doll(kit, pool, red, { hat: kit.glow('#3f6cc0', '#2f4a78', 0.6), trousers: kit.glow('#6b5340', '#4a3b30', 0.5), skin: kit.glow('#f0c09a', '#f0c09a', 0.6) }); pupil.scale.setScalar(1.45); const pArm = limb(kit, pupil, red, 1), other = limb(kit, pupil, red, -1); const lesson = fiddling(kit, pupil, red)
    kit.halo(pupil, '#ffd9a0', 1.1, 0, 0.35, 0.1, { strength: 0.3 })
    const joint = (s: number, meat: boolean) => { const g = kit.live(pool); g.scale.setScalar(s); kit.rod(g, '#fff3df', [0, 0, 0], [0.34, 0, 0], 0.035); for (const y of [-0.03, 0.03]) kit.ball(g, '#fff3df', 0.04, 0.35, y, 0); kit.ball(g, '#b0493a', meat ? 0.2 : 0.06, -0.02, 0, 0, meat ? 0.15 : 0.05, meat ? 0.14 : 0.05); return g }
    const mean = joint(1, false), generous = joint(1.7, true)
    const reel = '69:.25 71:.25 73:.25 76:.25 74:.25 73:.25 71:.25 73:.25 76:.25 78:.25 81:.25 78:.25 76:.25 73:.25 71:.25 69:.25'
    const PX = -1, PZ = 1.35
    secret('fossegrim', pool, {
      when: 'night', otherwise: 'Just a small waterfall, humming to itself. He only teaches after dark.',
      seconds: 13,
      cues: [[0.2, () => sound.tune('57:.5 60:.5 64', { bpm: 130, voice: 'glass', vol: 0.06 })], [1.5, () => sound.glide(300, 700, { dur: 0.5 })], [2.1, () => { sound.hiss({ from: 1400, to: 400, dur: 0.3, vol: 0.14 }) }], [2.5, () => sound.glide(200, 600, { dur: 0.6, vol: 0.06 })], [3.5, () => sound.tune('55 54', { bpm: 200, voice: 'brass', vol: 0.07 })], ...[4.4, 4.9, 5.4].map((s, i): Cue => [s, () => sound.note([69, 68, 69.4][i], { dur: 0.4, voice: 'brass', vol: 0.06 })]), [7, () => sound.glide(200, 500, { dur: 0.7 })], [7.8, () => { sound.hiss({ from: 1000, to: 200, dur: 0.6, vol: 0.22 }); sparks.burst(pool.localToWorld(new T.Vector3(0.8, 0.4, 0.35)), { n: 40, colors: ['#ffffff', '#8fe6ff'], up: 2.6, speed: 1.2 }) }], [8.6, () => sound.tune(`${reel} ${reel}`, { bpm: 175, voice: 'brass', vol: 0.07 })], ...[8.8, 9.6, 10.4, 11.2].map((s): Cue => [s, () => sparks.burst(pool.localToWorld(new T.Vector3(PX + 0.2, 1.1, PZ)), { n: 14, colors: ['#ffd76a', '#8fe6ff', '#ff8fa8'], up: 1.4, speed: 1.1, gravity: 0.6, life: 1.4 })])],
      play(t) {
        const here = ramp(t, 0.1, 1), left = ramp(t, 5.8, 6.2), again = ramp(t, 6.3, 7), off = ramp(t, 12.2, 12.9), x = PX - 1.6 * (1 - here) - 1.6 * left + 1.6 * again
        pupil.visible = t > 0.05 && off < 1
        const jig = hold(t, 8.6, 8.9, 11.9, 12.2)
        pupil.position.set(x - 1.6 * off, 0.28 * Math.abs(Math.sin(t * 7)) * jig, PZ); pupil.rotation.y = t > 5.7 && t < 6.25 || off > 0 ? -1.6 : lerp(2.2, 0.4 + 0.9 * Math.sin(t * 3.5), jig) - 1.6 * hold(t, 4, 4.2, 5.5, 5.7)
        pupil.rotation.z = 0.14 * Math.sin(t * 7) * jig; const plays = t > 3.9 && t < 5.8 || t > 8.4; lesson.show(plays); pArm.visible = other.visible = !plays; other.rotation.x = -3 * hold(t, 6.2, 6.4, 7, 7.3)
        lesson.bow(Math.sin(t * 13) * hold(t, 4.3, 4.5, 5.4, 5.6) + Math.sin(t * 24) * jig); pArm.rotation.x = -1.2 - 1.6 * hold(t, 1.2, 1.4, 1.6, 1.8) - 1.8 * hold(t, 6.2, 6.4, 7, 7.3)
        for (const [g, a, b, end] of [[mean, 1.5, 2.1, 5.6], [generous, 7, 7.8, 12.4]] as const) {
          const f = part(t, a, b), carried = f === 0; g.visible = t > (a < 2 ? 0.05 : 6.2) && t < end
          const heavy = g === generous // over the head, it is too big to carry in one hand. Both end up on the stone next to him.
          g.position.set(lerp(x + (heavy ? 0.08 : 0.25), 0.82, f), lerp(heavy ? 1.03 : 0.75, heavy ? 0.44 : 0.29, f) + 1.1 * hop(f, 0, 1), lerp(PZ + (heavy ? 0 : 0.1), 0.3, f)); g.rotation.set(0, -0.9 * f, carried ? (heavy ? 0.15 : 0.5) : 0.1 + (1 - f) * TAU)
        }
        const rise = hold(t, 2.2, 2.9, 12, 12.7); grim.visible = rise > 0; grim.position.y = lerp(-1, 0.1, rise); grim.scale.setScalar(gs * Math.max(0.3, rise))
        grim.rotation.y = -0.35 + 0.45 * Math.sin(t * 9) * hold(t, 3.1, 3.3, 3.9, 4.1); grim.rotation.z = 0.1 * Math.sin(t * 7) * jig
        his.bow(Math.sin(t * 24) * jig + Math.sin(t * 13) * hold(t, 4.3, 4.5, 5.4, 5.6))
        eyes.visible = t < 2.2 || t > 12.7
      },
      idle(t) { eyes.scale.set(1, Math.sin(t * 0.9) > 0.94 ? 0.1 : 1, 1); eyes.position.x = 0.04 * Math.sin(t * 0.5) },
      focus: 0.22, look: [-0.4, 0.8, 0.4], photo: 9.6,
    })

    // ---------- Steinsdalsfossen: the waterfall you walk behind ----------
    const step = kit.live(root, -13.25, G, -4.9); step.rotation.y = 0.75
    kit.cut(step, '#7f827f', [[-1.25, 0], [1.25, 0], [1.05, 0.8], [0.8, 1.5], [0.45, 1.72], [-0.5, 1.78], [-0.95, 1.4], [-1.15, 0.7]], 1.1, 0, 0, -0.75)
    kit.cut(step, '#6c706f', [[-0.75, 0], [0.8, 0], [0.62, 0.4], [-0.6, 0.36]], 0.5, 0, 1.34, -0.05) // the overhang
    kit.area(step, '#86b566', [[-1, -1.25], [1, -1.25], [0.85, -0.2], [0.55, -0.05], [-0.6, -0.05], [-0.95, -0.25]], { y: 1.66, h: 0.12 })
    for (const [x, y, z, r] of [[-0.95, 0.1, 0.1, 0.3], [0.95, 0.1, 0.15, 0.34], [-0.6, 0, 0.42, 0.16], [0.62, 0, 0.42, 0.2]]) kit.ball(step, '#767a78', r, x, y, z, r * 0.8)
    kit.box(step, '#a99a80', 2.3, 0.05, 0.26, 0, 0.44, -0.08); for (const x of [-1, -0.6, -0.2, 0.2, 0.6, 1]) kit.rod(step, '#5a4a3c', [x, 0.46, 0.05], [x, 0.68, 0.05], 0.011); kit.rod(step, '#5a4a3c', [-1.1, 0.68, 0.05], [1.1, 0.68, 0.05], 0.013)
    falls(kit, step, falling, [[0, 1.8, -0.7], [0, 1.8, 0.16], [0, 1.45, 0.34], [0, 0.7, 0.44], [0, 0.03, 0.5]], 0.62)
    kit.disk(step, white, 0.5, 0.03, 0, 0, 0.72)
    const beck = step.localToWorld(new T.Vector3(0, 0, 0.9))
    stream([[beck.x, beck.z], [-12.15, -3.98], [-11.6, -3.78], [-11, -3.6]], 0.24, G + 0.012) // under the road, like all the others
    const dry = doll(kit, step, '#e9b23b', { hair: '#6d4630' }), damp = doll(kit, step, '#7a4fa0', { hair: '#2b2024' }), wave = [-1, 1].map((s) => limb(kit, dry, '#e9b23b', s))
    act('steinsdalsfossen', step, {
      seconds: 9.5,
      cues: [[0.1, () => sound.hiss({ from: 700, to: 500, dur: 6, vol: 0.08 })], ...[0.7, 1.2, 1.7, 2.2, 2.7, 3.2].map((s): Cue => [s, () => sound.note(64, { voice: 'wood', dur: 0.08, vol: 0.08 })]), ...[3.7, 4.1, 4.5].map((s): Cue => [s, () => { sound.hiss({ from: 1700, to: 400, dur: 0.4, vol: 0.14 }); sparks.burst(spot(step, 0, 0.7, 0.7), { n: 26, colors: ['#ffffff', '#cdeaf5'], up: 1.4, speed: 1.1 }) }]), [5.4, () => sound.tune('76:.5 79:.5 84', { bpm: 240, voice: 'glass' })], [6.4, () => { sound.glide(300, 500, { dur: 0.8, type: 'triangle', vol: 0.05 }); sparks.burst(spot(step, 0.85, 0.5, 0.95), { n: 30, colors: ['#ffffff', '#a9ddec'], up: 0.8, speed: 1.2 }) }]],
      play(t) {
        // One goes behind the water. One goes in front of it. The path behind is the clever choice.
        const a = part(t, 0.3, 5.2), b = part(t, 0.8, 5), end = 1 - ramp(t, 8.6, 9.2), size0 = (g: T.Object3D) => size(g, 0.95 * pop(part(t, 0, 0.35)) * end)
        size0(dry); size0(damp)
        dry.position.set(lerp(-1.05, 0.95, a), 0.49 + 0.03 * Math.abs(Math.sin(t * 9)) * (a < 1 ? 1 : 0), -0.09); dry.rotation.y = a < 1 ? Math.PI / 2 : 0.3
        damp.position.set(lerp(-0.95, 0.85, b), 0.03 * Math.abs(Math.sin(t * 9)) * (b < 1 ? 1 : 0), 0.82 + 0.1 * Math.sin(b * Math.PI)); damp.rotation.y = b < 1 ? Math.PI / 2 : 0.2 + 1.1 * Math.sin(t * 26) * hold(t, 6.2, 6.4, 7.2, 7.5)
        damp.rotation.z = 0.12 * hold(t, 5.2, 5.6, 6.1, 6.3)
        wave.forEach((w, i) => (w.rotation.z = (i ? 1 : -1) * 2.4 * hold(t, 5.3, 5.6, 8, 8.4)))
      },
      focus: 0.24, look: [0, 0.2, 0.2], walk: [[0, 50, 26, 0.68]], photo: 4.2,
    })

    // ---------- Låtefoss: two falls and a car wash ----------
    const wash = kit.live(root, 0.95, G, 14.15); wash.rotation.y = -1.35 // the water comes from the east, the road runs across its foot
    kit.cut(wash, '#7d817f', [[-1.15, 0], [1.15, 0], [1, 0.9], [0.75, 1.75], [0.3, 1.95], [0.05, 1.7], [-0.25, 2], [-0.75, 1.85], [-1, 1]], 0.75, 0, 0, -0.55)
    kit.cut(wash, '#717674', [[-0.95, 0], [0.95, 0], [0.7, 0.75], [0.15, 0.95], [-0.2, 0.8], [-0.7, 0.9]], 0.4, 0, 0, -0.1); kit.ball(wash, '#6d9a55', 0.22, 0.02, 1.62, -0.25, 0.28, 0.2)
    for (const s of [-1, 1]) falls(kit, wash, falling, [[s * 0.52, 1.88, -0.4], [s * 0.5, 1.86, -0.12], [s * 0.46, 0.98, -0.02], [s * 0.34, 0.8, 0.16], [s * 0.2, 0.03, 0.4]], 0.4)
    kit.path(wash, river, [[0, 0.3], [0, 0.7], [-0.1, 1.1]], 0.62, { y: 0.03 })
    // North through Odda and into the fjord, under the road.
    kit.path(root, river, [[0.05, 14.35], [-0.35, 14.45], [-0.75, 14.55]], 0.34, { y: G + 0.012 })
    stream([[-1.2, 14.4], [-1.05, 13.6], [-1.12, 12.9], [-1.1, 12.2], [-1.25, 11.5], [-1.4, 11]], 0.34, G + 0.012).userData.way = undefined // not out over the lake again
    kit.path(root, river, [[-1.25, 15.2], [-1.2, 15.6], [-1.3, 15.93]], 0.34, { y: G + 0.012 }) // and this one comes from the south
    for (const s of [-1, 1]) kit.cut(wash, '#73757a', [[s * 1.15, 0], [s * 1.15, 0.4], [s * 1.6, 0.02], [s * 1.6, 0]], 0.36, 0, 0, 0.68)
    kit.box(wash, '#9d9a92', 2.3, 0.1, 0.4, 0, 0.3, 0.68); for (const s of [-1, 1]) kit.box(wash, '#b3afa5', 2.3, 0.1, 0.05, 0, 0.4, 0.68 + s * 0.19)
    for (let i = 0; i < 7; i++) kit.box(wash, '#8d8a83', 0.09, 0.32, 0.38, -1.02 + i * 0.34, 0, 0.68); for (let i = 0; i < 6; i++) kit.ring(wash, '#8d8a83', 0.14, 0.03, -0.85 + i * 0.34, 0.16, 0.88)
    const muddy = kit.car(wash, '#ffd23f'), dirt = kit.live(muddy), mud = '#6b5236'; kit.box(dirt, mud, 0.47, 0.07, 0.23, 0, 0.05, 0); kit.box(dirt, mud, 0.24, 0.022, 0.205, -0.02, 0.243, 0); for (let i = 0; i < 12; i++) kit.ball(dirt, mud, 0.035 + 0.02 * dice(i), -0.2 + 0.4 * dice(i, 2), 0.13 + 0.05 * dice(i, 4), (i % 2 ? 1 : -1) * 0.105, 0.03, 0.015)
    act('latefoss', wash, {
      seconds: 9,
      cues: [[0.2, () => sound.glide(90, 140, { dur: 1.8, type: 'sawtooth', vol: 0.05 })], ...[2.4, 2.9, 3.4, 3.9, 4.4].map((s): Cue => [s, () => { sound.hiss({ from: 1500, to: 400, dur: 0.5, vol: 0.16 }); sparks.burst(spot(wash, 0, 0.8, 0.5), { n: 34, colors: ['#ffffff', '#d5eef7'], up: 1.3, speed: 1.3 }) }]), [5.6, () => { sound.tune('84:.5 88:.5 91', { bpm: 300, voice: 'glass' }); sparks.burst(spot(muddy, 0, 0.3, 0), { n: 18, colors: ['#ffffff', '#fff3a8'], up: 0.5, speed: 0.7, gravity: 0 }) }], [6.2, () => sound.tune('72:.4 72:.6', { bpm: 260, voice: 'brass', vol: 0.06 })]],
      play(t) {
        // In goes a brown car. Out comes a yellow one.
        const x = t < 2.3 ? lerp(-1.5, -0.3, ramp(t, 0.2, 2.3)) : t < 5 ? lerp(-0.3, 0.3, part(t, 2.3, 5)) : lerp(0.3, 1.5, ramp(t, 5.6, 7.8)), clean = ramp(t, 2.6, 4.8)
        size(muddy, 1.05 * pop(part(t, 0, 0.3)) * (1 - ramp(t, 7.9, 8.4))); const down = Math.max(0, Math.abs(x) - 1.15); muddy.position.set(x, 0.41 - 0.6 * down + 0.015 * Math.sin(t * 30) * hold(t, 2.3, 2.5, 4.8, 5), 0.68); muddy.rotation.z = -Math.sign(x) * Math.min(0.5, down * 3)
        dirt.visible = clean < 0.98; dirt.scale.set(1.01 - clean * 0.3, Math.max(0.02, 1 - clean), 1.01)
        muddy.rotation.x = 0.1 * Math.sin(t * 22) * hold(t, 5, 5.1, 5.4, 5.6) // shakes itself like a dog
      },
      focus: 0.25, look: [0, 0.9, 0.3], photo: 3.5,
    })

    // ---------- the barony of Rosendal ----------
    const manor = kit.live(root, -7.2, G, 12.4), house = kit.live(manor); manor.rotation.y = -0.35
    const lime = '#f6f3ea', slate = '#5b5f66'
    for (const [x, z, t, l] of [[0, -0.42, 0, 1.5], [-0.55, 0.12, 1, 1], [0.55, 0.12, 1, 1]] as const) kit.house(house, lime, x, z, { w: 0.46, d: l, h: 0.72, floors: 2, roof: slate, turn: t ? 0 : Math.PI / 2, trim: '#cfd3cf', door: false, pitch: 0.6 })
    kit.box(house, lime, 0.62, 0.42, 0.07, 0, 0, 0.52); kit.box(house, slate, 0.66, 0.04, 0.1, 0, 0.42, 0.52); kit.box(house, '#3a2f2c', 0.2, 0.3, 0.09, 0, 0, 0.52); kit.box(house, lime, 0.3, 1.05, 0.3, 0, 0, -0.32); kit.cone(house, slate, 0.26, 0.36, 0, 1.05, -0.32, 4).rotation.y = Math.PI / 4
    // The garden: clipped hedges in squares, a gravel cross, and roses.
    kit.area(manor, '#dccfae', [[-0.95, 0.72], [0.95, 0.72], [0.95, 2.05], [-0.95, 2.05]], { y: 0, h: 0.02, soft: false })
    for (const u of [-0.5, 0.5]) for (const w of [1.06, 1.7]) { kit.box(manor, '#8fc46c', 0.68, 0.04, 0.44, u, 0, w); for (const s of [-1, 1]) { kit.box(manor, '#3f7a45', 0.72, 0.09, 0.05, u, 0, w + s * 0.23); kit.box(manor, '#3f7a45', 0.05, 0.09, 0.5, u + s * 0.35, 0, w) } }
    const roses = Array.from({ length: 28 }, (_, i) => { const g = kit.group(manor, (i % 2 ? 0.5 : -0.5) + (dice(i, 1) - 0.5) * 0.5, 0.05, (i % 4 < 2 ? 1.06 : 1.7) + (dice(i, 2) - 0.5) * 0.28); kit.ball(g, '#4b8a4c', 0.055, 0, 0.03, 0); return g })
    const bloomed = [0, 1, 2, 3].map((k) => { const g = kit.live(manor); roses.forEach((r, i) => { if (i % 4 === k) for (let j = 0; j < 3; j++) kit.ball(g, ['#e0405f', '#fbd3de', '#fff6ee', '#f5a04e'][k], 0.035, r.position.x + 0.045 * Math.cos(j * 2.1), 0.115 + 0.02 * j, r.position.z + 0.045 * Math.sin(j * 2.1)) }); return g })
    for (const x of [-1.25, 1.25]) for (const z of [0.7, 1.3, 1.9]) kit.tree(manor, x, z, 0.62, 0, '#5f9a4e')
    const parcel = kit.live(manor); kit.box(parcel, '#7a9fd0', 1.7, 1.1, 1.5, 0, 0, -0.1); kit.box(parcel, '#f4cf6a', 0.2, 1.12, 1.52, 0, 0, -0.1); kit.box(parcel, '#f4cf6a', 1.72, 1.12, 0.2, 0, 0, -0.1)
    const cover = kit.live(manor); kit.box(cover, '#8fb0dc', 1.82, 0.16, 1.62, 0, 0, -0.1); kit.box(cover, '#f4cf6a', 0.21, 0.17, 1.64, 0, 0, -0.1); for (const s of [-1, 1]) { const b = kit.ring(cover, '#f4cf6a', 0.18, 0.05, s * 0.18, 0.26, -0.1); b.rotation.z = s * 0.6 }
    const karen = doll(kit, manor, '#7a3f5f', { skirt: '#7a3f5f', hair: '#6d4630' }), ludvig = doll(kit, manor, '#26304f', { hair: '#3a2a22' }); kit.disk(karen, '#ffffff', 0.12, 0.03, 0, 0.33, 0); kit.disk(ludvig, '#ffffff', 0.12, 0.03, 0, 0.33, 0); kit.disk(ludvig, '#1f1c26', 0.15, 0.02, 0, 0.5, 0); kit.disk(ludvig, '#1f1c26', 0.08, 0.13, 0, 0.5, 0)
    const cheer = [karen, ludvig].flatMap((g, i) => [-1, 1].map((s) => limb(kit, g, i ? '#26304f' : '#7a3f5f', s)))
    act('rosendal', manor, {
      seconds: 10.5,
      cues: [[0.2, () => sound.tune('67:.5 72 72:.25 72:.25 74:.5 71 74:2', { bpm: 170, voice: 'glass', vol: 0.08 })], [3, () => sound.glide(300, 900, { dur: 0.5, vol: 0.08 })], [3.6, () => { sound.tune('60:.5 64:.5 67:.5 72:2', { bpm: 260, voice: 'brass', vol: 0.07 }); sparks.burst(spot(manor, 0, 1.2, 0), { n: 50, colors: ['#f4cf6a', '#8fb0dc', '#ffffff'], up: 2.2, speed: 1.7 }) }], ...[5.4, 6, 6.6, 7.2].map((s, i): Cue => [s, () => { sound.note([72, 76, 79, 84][i], { voice: 'glass', vol: 0.12 }); sparks.burst(spot(manor, i % 2 ? 0.5 : -0.5, 0.3, i < 2 ? 1.1 : 1.7), { n: 16, colors: [['#e0405f', '#fbd3de', '#fff6ee', '#f5a04e'][i]], up: 0.9, speed: 0.6, gravity: 0.8 }) }])],
      play(t) {
        // A farm for a wedding present. They unwrap it, and put a castle on it.
        const shut = t > 0 && t < 3.7, off = part(t, 3, 4.4), here = pop(part(t, 0.5, 0.9)) * (1 - ramp(t, 9.4, 10))
        size(house, t <= 0 ? 1 : pop(part(t, 3.6, 4.5)))
        size(parcel, shut ? pop(part(t, 0, 0.5)) * (1 - ramp(t, 3.4, 3.7)) : 0)
        size(cover, t > 0 && off < 1 ? pop(part(t, 0, 0.5)) * (1 - ramp(off, 0.75, 1)) : 0); cover.position.set(1.8 * off, 1.05 + 2.2 * 4 * off * (1 - off) * 0.6, -0.8 * off); cover.rotation.z = -3 * off
        size(karen, 1.05 * here); size(ludvig, 1.1 * here); karen.position.set(-0.13, 0.14 * hop(t, 3.7, 4.1), 1.38); ludvig.position.set(0.14, 0.14 * hop(t, 3.9, 4.3), 1.38)
        const turn = ramp(t, 4.8, 5.3); karen.rotation.y = lerp(Math.PI - 0.2, 0.3, turn); ludvig.rotation.y = lerp(Math.PI + 0.2, -0.3, turn)
        cheer.forEach((a, i) => (a.rotation.z = (i % 2 ? 1 : -1) * 2.4 * hold(t, 3.6, 3.9, 4.7, 5)))
        bloomed.forEach((g, i) => { const k = t <= 0 ? 1 : pop(part(t, 5.3 + i * 0.6, 5.8 + i * 0.6)); g.visible = k > 0.01; g.scale.set(1, Math.max(0.01, k), 1) })
      },
      focus: 0.24, look: [0, 0.6, 0.7], photo: 7.6,
    })

    // ---------- the gardener in Ulvik ----------
    const garden = kit.live(root, 6.35, G, -12.75); garden.rotation.y = -0.1
    const old2 = kit.live(garden, 0.45, 0, -0.2); old2.scale.setScalar(1.5); trunk(kit, old2); crown(kit, old2, ['#6aa84f', '#7bb85c', '#5f9c48'])
    const words = [['eple', '#d8262c'], ['apple', '#e8a02c'], ['Apfel', '#c81f3a'], ['pomme', '#8fb83a']].map(([w, c], i) => { const g = kit.live(garden), fruit = kit.live(g), card = kit.live(g); kit.ball(fruit, c, 0.1); kit.rod(fruit, '#6d4c39', [0, 0.08, 0], [0.02, 0.15, 0], 0.012); kit.sign(card, w, 0.3, 0, 0, 0.02); return { g, fruit, card, home: new T.Vector3(0.45 + [-0.42, 0.4, -0.15, 0.2][i], [0.8, 0.85, 1.12, 0.66][i], [0.15, 0.15, 0.2, 0.3][i]) } })
    const poet = doll(kit, garden, '#4f6b8a', { trousers: '#5a5148', hair: '#d9d4c8' }); poet.scale.setScalar(1.35); poet.position.set(-0.35, 0, 0.35); poet.rotation.y = 0.35; kit.disk(poet, '#6b6157', 0.1, 0.03, 0, 0.5, 0.01, 0.09)
    const pen = limb(kit, poet, '#4f6b8a', 1), pad = limb(kit, poet, '#4f6b8a', -1); kit.box(pad, '#fff8e6', 0.13, 0.02, 0.17, 0.05, -0.19, 0.05); kit.rod(pen, '#e2b04a', [0.02, -0.17, 0], [0.02, -0.17, 0.12], 0.012)
    kit.box(garden, '#a87b4f', 0.4, 0.2, 0.3, -0.75, 0, -0.1)
    const kirk = kit.group(root, 7.8, G, -13.2); kirk.rotation.y = 0.4; kirk.scale.setScalar(0.85); kit.house(kirk, '#fbf8ef', 0, 0, { w: 0.6, d: 1, h: 0.5, pitch: 0.75, roof: '#4c5257', chimney: false }); kit.box(kirk, '#fbf8ef', 0.24, 0.5, 0.24, 0, 0.7, 0.35); kit.cone(kirk, '#4c5257', 0.2, 0.5, 0, 1.2, 0.35, 4).rotation.y = Math.PI / 4
    for (const [x, z] of [[0.2, -1.15], [2.15, -0.35]]) apple(kit, garden, x, z, 0.85)
    secret('hauge', garden, {
      seconds: 10,
      cues: [...[0.4, 0.7, 1, 1.3].map((s): Cue => [s, () => sound.hiss({ from: 3200, to: 2600, dur: 0.12, vol: 0.06 })]), ...[0, 1, 2, 3].map((i): Cue => [2.1 + i * 1.3, () => { sound.tune(['67', '71', '74', '79'][i], { voice: 'glass', vol: 0.12 }); sparks.burst(spot(words[i].g, 0, 0, 0.1), { n: 12, colors: ['#fff6df', '#d8262c'], up: 0.6, speed: 0.6 }) }]), [7.4, () => sound.tune('67:.5 71:.5 74:.5 79:2', { bpm: 170, voice: 'glass', vol: 0.08 })]],
      play(t) {
        // He looks at an apple until it turns into a word. Then he tries another language.
        pen.rotation.x = -1.3 + 0.18 * Math.sin(t * 22) * hold(t, 0.2, 0.4, 7.2, 7.6); pad.rotation.x = -1.3
        poet.rotation.x = 0.1 * hold(t, 0.2, 0.5, 1.5, 1.8); poet.rotation.y = 0.35 + 0.4 * hold(t, 1.6, 1.9, 6.6, 7)
        words.forEach(({ g, fruit, card, home }, i) => {
          const s = 1.8 + i * 1.3, k = ramp(t, s - 0.1, s + 0.55), back = ramp(t, 8.7, 9.6)
          g.position.lerpVectors(home, new T.Vector3(-0.95 + (i % 2) * 1.05, 1.95 + (i > 1 ? 0.42 : 0), 0.3), k * (1 - back)); g.position.y += 0.03 * Math.sin(t * 2 + i) * k * (1 - back)
          const open = pop(part(t, s + 0.3, s + 0.7)) * (1 - ramp(t, 8.5, 8.9)); size(card, open); size(fruit, 1 - 0.99 * Math.min(1, open))
        })
      },
      idle(t) { pen.rotation.x = -1.3 + 0.1 * Math.sin(t * 5) * Math.max(0, Math.sin(t * 0.6)) },
      focus: 0.22, look: [0, 1.1, 0], photo: 7.2,
    })

    // ---------- the old smelting works in Odda ----------
    kit.block(root, '#b9a58c', 1.05, 0.5, 0.6, -3.55, 11.85, { y: G - 0.02, turn: 0.15, floors: 1, roof: '#7b6a5c' }); kit.disk(root, '#a5604a', 0.1, 1.5, -4.17, G, 11.92, 0.065, 12)

    // ---------- traffic ----------
    // Two roads: all the way along the south shore, and the one on the north side. The cars on one road never catch up with each other.
    const via = (...p: T.Vector3[][]) => new T.CatmullRomCurve3(p.flatMap((l, i) => (i ? l.slice(1) : l))), dots = (c: T.CatmullRomCurve3) => c.getSpacedPoints(Math.round(c.getLength() * 3))
    const through = dots(south_).filter((v) => v.x < -0.95), ways = [via(dots(roads[2]), through, dots(roads[0]).slice(1)), roads[1]]
    const local = [['#d8573c', 0, 0.1], ['#ffffff', 0, 0.42], ['#8fb0c4', 0, 0.75], ['#3b7ea1', 1, 0.2], ['#e9b23b', 1, 0.7]].map(([c, r, o]) => ({ g: kit.car(root, c as string), road: ways[r as number], lap: ways[r as number].getLength() * 3.4, off: o as number }))
    const ferry = vehicles.carFerry(kit, kit.live(root), 'norled', 1.1)
    const lane = new T.CatmullRomCurve3([[1.42, -4], [0.3, -5.6], [-0.9, -6.7], [-1.9, -7.7], [-2.35, -8.3]].map(([x, z]) => new T.Vector3(x, 0, z))) // Kinsarvik, Utne, Kvanndal
    for (const [x, z, turn] of [[1.92, -3.24, 0.6], [-2.78, -8.9, 0.64]]) kit.box(root, '#8d8f92', 0.42, 0.2, 0.55, x, 0.06, z).rotation.y = turn
    every((t) => {
      // There and back again, on the right-hand side, fading in and out at the ends of the road.
      local.forEach(({ g, road, lap, off }) => { const c = ((t / lap + off) % 1) * 2, k = c < 1 ? c : 2 - c, dir = c < 1 ? 1 : -1, v = road.getPointAt(k), d = road.getTangentAt(k).multiplyScalar(dir); g.position.set(v.x - d.z * 0.075, G + 0.03, v.z + d.x * 0.075); g.rotation.y = Math.atan2(-d.z, d.x); size(g, 0.52 * Math.min(1, k * 60, (1 - k) * 60)) })
      // The ferry has a bow at both ends and never turns.
      const c = (t / 50) % 2, k = ramp(c < 1 ? c : 2 - c, 0.06, 0.94), d = lane.getTangentAt(k); lane.getPointAt(k, ferry.position); ferry.position.y = 0.015 * Math.sin(t * 2); ferry.rotation.y = Math.atan2(-d.z, d.x)
    })

    // ---------- air ----------
    const clouds = [[-10, 6.6, -11, 1.1], [7, 7.4, -14, 0.9]].map(([x, y, z, s]) => kit.cloud(root, x, y, z, s)), gulls = [0, 1].map((i) => kit.gull(root, 0, 3, 0, 1.2 + i * 0.1))
    for (const [x, z] of [[1.7, 2.4], [-4, -4.6], [0.75, 8.35], [-0.65, 12.65], [-11.45, -5.2], [-9, 11.45], [4.7, -13.6]]) kit.lamp(root, x, z, G)
    every((t, dt) => {
      clouds.forEach((c, i) => (c.position.x = [-9, 7][i] + 1.5 * Math.sin(t * 0.05 + i * 2)))
      gulls.forEach((g, i) => { const a = t * 0.3 + i * 2.6, r = 2.4 + i * 0.7; g.position.set(0.4 + Math.cos(a) * r, 2.6 + i * 0.5 + 0.2 * Math.sin(t), -7 + Math.sin(a) * r * 0.7); g.rotation.y = -a - Math.PI / 2; g.flap(t * 6 + i) })
      if ((spray += dt) > 0.35) { spray = 0; mist(2) }
    })
  },
})
