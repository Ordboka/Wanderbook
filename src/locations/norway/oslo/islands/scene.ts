import * as T from 'three'
import { defineScene } from '@/core/types'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { map } from '@/engine/geo'
import { outskirts } from '@/engine/outskirts'
import type { P2, P3 } from '@/engine/kit'
import { landmarks } from '../landmarks'
import place from './location'

type Cue = [at: number, run: () => void]

export default defineScene(place, {
  // Seen from the outer fjord in the south-south-west, so that the city stands behind the islands. North is -z.
  view: { yaw: -8, pitch: 43, distance: 60, target: [-0.8, 0, -1.8], portrait: { yaw: -22, pitch: 52, distance: 68, target: [0, 0, -3] } },
  build({ kit, root, sound, sparks, secret, act, every, beyond }) {
    const R = 22, G = 0.3, OUT: P2 = [1.5, -2.7], WIDE = R + Math.hypot(...OUT)
    kit.island(root, { r: WIDE, x: OUT[0], z: OUT[1], top: kit.water('#2c7ba4', '#86cfdb'), soil: '#8a6248' })
    // ---------- the map ----------
    // The islands are true to scale. The city, further north, is pulled in to the edge.
    const at = map({ center: [59.8842, 10.7185], perKm: 9.2, near: 2, far: 0.12 }), RIM = R - 0.05
    // Each island is drawn a little larger than life around its own middle, where the water gives it room:
    // [middle, how much it grows, how far it moves]. Malmøya, off to the south-east, is brought closer.
    const grown: [number, number, number, number, number][] = [[100, 125, 1.15, 0, 0], [50, -70, 1.1, 0, -0.1], [40, -250, 1.4, 0, 0], [46, 205, 1.3, -0.2, -0.6], [-20, -10, 1.2, 0, 1], [-136, 5, 1.25, 0, 0.7], [-170, 340, 1, -3.4, -3.6]]
    const plain = map({ center: [59.8842, 10.7185], perKm: 9.2 })
    /** Ten-thousandths of a degree from 59.885 N, 10.72 E: that is how everything below is placed. */
    const on = (a: number, b: number): P2 => {
      const real = (u: number, v: number) => (b > 190 && a < -90 ? plain : at)(59.885 + u / 1e4, 10.72 + v / 1e4), [x, z] = real(a, b)
      const near = grown.map((g) => ({ g, d: Math.hypot((a - g[0]) * 2, b - g[1]) })).sort((p, q) => p.d - q.d)[0]
      if (near.d > 160 || Math.hypot(a - 140, b + 250) < 45 || Math.hypot(a - 98, b + 314) < 12 || Math.hypot(a - 92, b + 144) < 12 || Math.hypot(a - 157, b - 20) < 12) return [x, z] // skerries and lighthouses keep to the map
      const [, , k, dx, dz] = near.g, [u, v] = real(near.g[0], near.g[1])
      return [u + (x - u) * k + dx, v + (z - v) * k + dz]
    }
    /** Malmøya is larger than there is room for: it goes on to the rim, and follows it. */
    const fit = (pts: P2[]) => { const out = ([x, z]: P2) => Math.hypot(x - OUT[0], z - OUT[1]) / (WIDE - 0.3); return pts.flatMap((p, i): P2[] => { const q = pts[(i + 1) % pts.length], n = Math.max(out(p), out(q)) > 1 ? 8 : 1; return Array.from({ length: n }, (_, k): P2 => { const v: P2 = [lerp(p[0], q[0], k / n), lerp(p[1], q[1], k / n)], f = Math.max(1, out(v)); return [OUT[0] + (v[0] - OUT[0]) / f, OUT[1] + (v[1] - OUT[1]) / f] }) }) }
    const shores: Record<string, P2[]> = Object.fromEntries(Object.entries({
      hovedoya: [[138, 107], [127, 48], [113, 27], [101, 35], [104, 41], [100, 52], [89, 49], [85, 57], [88, 67], [81, 80], [66, 62], [60, 64], [73, 148], [101, 222], [114, 223], [121, 208], [121, 194], [118, 182], [108, 174], [109, 158], [103, 149], [99, 124], [104, 111], [109, 111], [118, 131], [125, 129], [135, 152], [141, 148], [131, 129], [141, 113]],
      lindoya: [[56, -4], [60, -14], [64, -2], [69, 11], [73, 7], [68, -12], [76, 0], [82, -5], [84, -12], [80, -28], [87, -23], [88, -36], [72, -101], [62, -112], [58, -125], [49, -129], [45, -143], [45, -161], [40, -166], [31, -161], [28, -177], [23, -179], [28, -164], [28, -148], [14, -168], [12, -160], [25, -115], [33, -107], [37, -101], [38, -92], [33, -84], [31, -71], [34, -56], [27, -62], [34, -42], [20, -39], [43, 11], [47, 8], [42, -14], [47, -8]],
      nakholmen: [[63, -285], [50, -297], [31, -289], [30, -281], [46, -273], [46, -262], [19, -248], [14, -238], [16, -222], [28, -224], [44, -228], [48, -216], [63, -240], [75, -227], [62, -254], [66, -262]],
      bleikoya: [[28, 130], [24, 136], [29, 171], [26, 187], [33, 196], [36, 214], [44, 230], [45, 247], [56, 249], [53, 262], [58, 277], [65, 285], [65, 270], [58, 255], [62, 246], [64, 232], [54, 213], [52, 192], [40, 157], [41, 149], [37, 136]],
      gressholmen: [[14, 52], [2, -2], [-12, -30], [-12, -42], [-9, -51], [-1, -48], [0, -56], [4, -63], [-8, -68], [-16, -76], [-29, -92], [-32, -74], [-24, -62], [-19, -52], [-29, -53], [-33, -46], [-43, -61], [-56, -63], [-58, -50], [-65, -42], [-57, -20], [-57, 9], [-42, 54], [-34, 47], [-29, 36], [-45, -30], [-43, -41], [-35, -44], [-20, -6], [-23, 12], [-19, 38], [-9, 48], [4, 47], [11, 63]],
      langoyene: [[-115, 30], [-106, 49], [-101, 49], [-103, 1], [-120, -57], [-136, -70], [-151, -62], [-139, -38], [-145, -17], [-153, -10], [-162, -30], [-168, -26], [-168, 2], [-144, 80], [-139, 77], [-138, 57], [-131, 46], [-128, 30]],
      malmoya: [[-202, 291], [-238, 312], [-207, 412], [-193, 441], [-183, 399], [-163, 426], [-147, 410], [-139, 387], [-116, 383], [-105, 358], [-110, 345], [-120, 344], [-147, 315], [-162, 356], [-186, 364], [-191, 338], [-180, 321]],
      kalven: [[-182, 290], [-194, 232], [-201, 234], [-204, 265], [-203, 282]],
      herbern: [[141, -250], [150, -229], [141, -269], [125, -259], [129, -248]],
      skjaer: [[95, -135], [94, -143], [92, -152], [89, -151], [92, -140]],
    } as Record<string, P2[]>).map(([k, pts]) => [k, fit(pts.map(([a, b]) => on(a, b)))]))
    // Ormøya, the stepping stone between Malmøya and the mainland: a little smaller, and moved in under the container port.
    shores.ormoya = [[16.9, 5.4], [17.08, 5.71], [18.04, 6.34], [18.33, 6.47], [18.84, 6.16], [19.6, 5.24], [20.06, 4.67], [20.52, 4.2], [20.31, 3.41], [20.44, 2.6], [19.82, 2.26], [19.2, 2.23], [18.22, 3.03], [17.67, 3.4], [17.4, 4.14], [17.04, 4.68]]
    /** The same outline, `d` further out. */
    const wider = (pts: P2[], d: number): P2[] => {
      const s = Math.sign(pts.reduce((n, [x, z], i) => { const [u, v] = pts[(i + 1) % pts.length]; return n + x * v - u * z }, 0))
      return pts.map(([x, z], i): P2 => { const [a, b] = pts[(i + pts.length - 1) % pts.length], [u, v] = pts[(i + 1) % pts.length], l = Math.hypot(u - a, v - b) || 1; return [x + (s * d * (v - b)) / l, z - (s * d * (u - a)) / l] })
    }
    const inPoly = (poly: P2[], x: number, z: number) => { let odd = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [a, b] = poly[i], [c, d] = poly[j]; if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) odd = !odd } return odd }
    /** On this island, and at least `d` from the water? */
    const dry = (id: string, x: number, z: number, d = 0.3) => [[0, 0], [d, 0], [-d, 0], [0, d], [0, -d]].every(([a, b]) => inPoly(shores[id], x + a, z + b)) && Math.hypot(x - OUT[0], z - OUT[1]) < WIDE - 0.8
    // Pale limestone along the water, green on top.
    for (const land of Object.values(shores)) { kit.area(root, '#cfc4a8', wider(land, 0.2), { h: 0.13, rim: 99 }); kit.area(root, '#8fbf69', land, { h: G, rim: 99 }) }
    // Low wooded hills. [where, radius, height, stretch]
    const soft = kit.group(root, 0, G - 0.03, 0), greens = ['#86b763', '#78a95a', '#6d9e55']
    const hills = ([[88, 185, 1.05, 0.8, 1.6], [80, 124, 0.85, 0.5, 1.5], [40, -125, 0.95, 0.5, 1.4], [68, -42, 0.8, 0.45, 1.6], [33, -236, 0.75, 0.25, 1], [-6, 8, 0.65, 0.35, 1.4], [-51, 14, 0.52, 0.4, 2], [-112, 14, 0.75, 0.55, 1.7], [-157, 14, 0.85, 0.75, 1.7], [46, 214, 0.52, 0.28, 1.6], [-220, 330, 1.6, 0.7, 1.4], [-130, 375, 1.1, 0.5, 1]] as const)
      .map(([a, b, r0, h, stretch], i) => {
        // As wide as the island allows: the foot of a hill must not hang over the water.
        const [x, z] = on(a, b), home = Object.values(shores).find((p) => inPoly(p, x, z)); let r: number = r0 * 1.25
        while (home && r > 0.3 && [...Array(24)].some((_, j) => { const u = x + Math.cos((j / 24) * TAU) * r * stretch * 1.06, v = z + Math.sin((j / 24) * TAU) * r * 1.06; return Math.hypot(u, v) < RIM && !inPoly(home, u, v) })) r *= 0.94
        return kit.hill(soft, x, z, r, h * Math.min(1, 0.35 + (0.6 * r) / r0), { colors: greens, seed: i + 2, rough: 0.08, stretch, rim: RIM })
      })
    const up = (x: number, z: number) => G + Math.max(0, ...hills.map((h) => h(x, z) - 0.03))

    /** A stage that faces the visitor, on real ground. */
    const F = -0.38
    const stage = (a: number, b: number, turn = F) => { const [x, z] = on(a, b), g = kit.group(root, x, up(x, z), z); g.rotation.y = turn; return g }
    const spot = (o: T.Object3D, x = 0, y = 0, z = 0) => o.localToWorld(new T.Vector3(x, y, z))
    /** One-piece people, for crowds. */
    const doll = (p: T.Object3D, x: number, y: number, z: number, coat: string, { turn = 0, size = 0.9, hair = '#6d4630', legs = '#3a4660', skin = '#f0c09a', live = true, dress = false } = {}) => {
      const g = live ? kit.live(p, x, y, z) : kit.group(p, x, y, z)
      g.scale.setScalar(size); g.rotation.y = turn
      for (const s of [-1, 1]) { if (!dress) kit.box(g, legs, 0.065, 0.17, 0.08, s * 0.045); kit.rod(g, coat, [s * 0.085, 0.325, 0], [s * 0.12, 0.19, 0.02], 0.028); kit.ball(g, '#241d2b', 0.012, s * 0.032, 0.43, 0.08) }
      if (dress) kit.lathe(g, coat, [[0, 0], [0.13, 0], [0.09, 0.2], [0.075, 0.33], [0, 0.36]], 0, 0, 0, 10)
      else kit.lathe(g, coat, [[0, 0], [0.105, 0], [0.1, 0.09], [0.075, 0.19], [0, 0.22]], 0, 0.14, 0, 10)
      kit.ball(g, skin, 0.085, 0, 0.425, 0); kit.ball(g, hair, 0.09, 0, 0.45, -0.02, 0.075)
      return g
    }
    const show = (o: T.Object3D, k: number, size = 1) => { o.visible = k > 0.01; o.scale.setScalar(Math.max(0.01, k) * size) }

    // ---------- cabins, woods and jetties ----------
    const RED = '#c43b2f', YELLOW = '#e9b23b', GREEN = '#3f7f56'
    /** Lighter than kit.house: there are more than a hundred. The gable faces +z. */
    const cabin = (p: T.Object3D, c: string, x: number, y: number, z: number, turn: number, k = 1) => {
      const g = kit.group(p, x, y, z); g.rotation.y = turn; g.scale.setScalar(k)
      kit.cut(g, c, [[-0.2, -0.1], [0.2, -0.1], [0.2, 0.22], [0, 0.35], [-0.2, 0.22]], 0.44)
      for (const s of [-1, 1]) { kit.box(g, dice(x, z) > 0.5 ? '#5a4a4a' : '#73574a', 0.27, 0.035, 0.52, s * 0.105, 0.265, 0).rotation.z = -s * 0.576; kit.box(g, '#fff8ec', 0.03, 0.13, 0.17, s * 0.195, 0.07, 0.02); kit.box(g, dice(z + s, x) > 0.4 ? kit.window : kit.windowOff, 0.045, 0.1, 0.13, s * 0.195, 0.085, 0.02) }
      kit.box(g, '#fff8ec', 0.12, 0.13, 0.02, 0.085, 0.07, 0.22); kit.box(g, kit.window, 0.09, 0.1, 0.035, 0.085, 0.085, 0.22); kit.box(g, '#fff8ec', 0.11, 0.2, 0.03, -0.09, 0, 0.22)
      return g
    }
    /** Kept free for paths, shows and sights: [x, z, radius]. */
    const keep: [number, number, number][] = ([[113, 84, 1.75], [97, 104, 1.15], [86, 158, 0.55], [127, 78, 0.5], [128, 119, 0.55], [-147, -5, 0.35], [74, 84, 0.85], [110, 38, 0.7], [131, 112, 0.6], [47, -95, 1.2], [51, -20, 1.05], [80, -20, 0.6], [50, -55, 0.95], [52, -252, 1.05], [36, 172, 1.25], [-16, -27, 1.15], [-8, 24, 0.6], [0, -59, 0.75], [-52, -44, 0.95], [-135, 14, 1.9], [-118, -26, 1.1]] as const).map(([a, b, r]) => [...on(a, b), r])
    const lanes: P2[][] = [[[141, 106], [128, 105], [120, 104], [113, 104], [107, 97], [100, 82], [92, 70], [94, 62]], [[92, 150], [104, 186], [116, 215]], [[57, -5], [57, -30], [59, -56], [57, -82], [51, -104], [51, -129]], [[59, -56], [72, -56], [82, -34]], [[62, -240], [52, -238], [40, -240], [28, -238], [19, -236]], [[39, 147], [36, 154], [37, 172], [43, 202], [53, 234], [58, 262], [61, 273]], [[13, 53], [2, 34], [-9, 14], [-15, -10]], [[-135, 60], [-132, 32], [-135, 8], [-133, -30], [-124, -40]], [[-135, 8], [-150, 10], [-158, -8]]].map((l) => l.map(([a, b]) => on(a, b)))
    lanes[1].unshift(on(100, 82), [4.95, -9.95], [6.1, -9.35], [7.3, -9.5]) // round the outside of the old camp
    lanes.push([[20.3, 3.2], [19.3, 3.9], [18.2, 4.6], [17.2, 5.2]], [[16.1, 6.6], [16.1, 8], [15.7, 9.4], [16.9, 11.4], [17, 13.4], [16, 15.4]]) // Ormsundveien, and on across Malmøya
    const trodden = lanes.map((l) => { const lift: P3[] = new T.CatmullRomCurve3(l.map(([x, z]) => new T.Vector3(x, 0, z))).getPoints(l.length * 6).map((v) => [v.x, up(v.x, v.z), v.z]); return lift })
    // Paths follow the ground: short flat pieces, each a little into the next.
    for (const line of trodden) line.slice(1).forEach(([x, y, z], i) => { const [a, b, c] = line[i], p = kit.box(root, '#dccfa6', 0.2, 0.03, Math.hypot(x - a, y - b, z - c) + 0.06, (x + a) / 2, (y + b) / 2 - 0.005, (z + c) / 2); p.rotation.set(-Math.atan2(y - b, Math.hypot(x - a, z - c)), Math.atan2(x - a, z - c), 0, 'YXZ') })
    const steps = trodden.flat()
    const free = (x: number, z: number, d: number) => keep.every(([a, b, r]) => Math.hypot(x - a, z - b) > r + d * 0.4) && steps.every(([a, , b]) => Math.hypot(x - a, z - b) > d)
    const huts: P2[] = []
    /** Rows of cabins wherever there is room, as on the real islands. */
    const settle = (id: string, tones: string[], gap: number, only: (a: number, b: number) => boolean = () => true) => {
      const xs = shores[id].map((v) => v[0]), zs = shores[id].map((v) => v[1]), x0 = Math.min(...xs), z0 = Math.min(...zs)
      for (let i = 0; x0 + i * gap < Math.max(...xs); i++) for (let j = 0; z0 + j * gap < Math.max(...zs); j++) {
        const x = x0 + (i + 0.5 + 0.35 * (dice(i, j) - 0.5)) * gap, z = z0 + (j + 0.5 + 0.35 * (dice(j, i) - 0.5)) * gap
        if (!dry(id, x, z, 0.26) || !free(x, z, 0.36) || !only(x, z)) continue
        cabin(root, tones[Math.floor(dice(x, z) * tones.length)], x, up(x, z), z, F + (dice(z, x) - 0.5) * 1.5 + (dice(i, z) > 0.75 ? 1.5 : 0), 0.88); huts.push([x, z])
        if (huts.length % 3 === 0) kit.halo(root, '#ffb85c', 1.15, x, up(x, z) + 0.2, z + 0.3, { strength: 0.5 }) // the kitchen light, and coffee on the porch
      }
    }
    const reserve = on(72, -30), quiet = on(55, 268)
    settle('lindoya', [RED, YELLOW, GREEN, RED], 0.62, (x, z) => Math.hypot(x - reserve[0], z - reserve[1]) > 1.2)
    settle('nakholmen', [RED, YELLOW, '#4f7fa3', RED], 0.64)
    settle('bleikoya', [RED, GREEN, YELLOW, '#f3ead6'], 0.68, (x, z) => Math.hypot(x - quiet[0], z - quiet[1]) > 1)
    settle('malmoya', ['#f6f0e2', '#e9d3a8', '#d99a7a', '#f6f0e2'], 1.15)
    settle('ormoya', ['#f6f0e2', '#e9d3a8', '#d99a7a', '#f6f0e2'], 0.85)
    settle('herbern', ['#f6f0e2', RED], 0.8)
    // Light trees: there are hundreds.
    const needles = [0, 1, 2].map((i) => new T.ConeGeometry(0.3 - i * 0.07, 0.44, 7, 1, true).translate(0, 0.34 + i * 0.24, 0)), crown = new T.SphereGeometry(1, 7, 5)
    const plant = (p: T.Object3D, x: number, z: number, h: number, y: number) => {
      const g = kit.group(p, x, y, z), k = dice(x, z); g.scale.setScalar(h); g.rotation.y = k * TAU
      if (k > 0.52) { for (const n of needles) kit.mesh(g, n, k > 0.8 ? '#2f6b4a' : '#3b7a50'); kit.box(g, '#6b4a35', 0.08, 0.18, 0.08) }
      else if (k > 0.4) { kit.box(g, '#a8653f', 0.06, 0.75, 0.06); for (const [u, v, w, r] of [[0, 0.88, 0, 0.24], [0.17, 0.72, 0.05, 0.17], [-0.15, 0.7, -0.05, 0.16]]) kit.mesh(g, crown, '#4f8457', u, v, w).scale.set(r, r * 0.55, r) } // pines on the rocks
      else { kit.box(g, '#7a5a42', 0.08, 0.45, 0.08); for (const [u, v, w, r] of [[-0.03, 0.68, 0, 0.33], [0.2, 0.55, 0.06, 0.22]]) kit.mesh(g, crown, ['#6fa653', '#7fb05a', '#5f9b4e'][Math.floor(k * 7)] ?? '#6fa653', u, v, w).scale.setScalar(r) }
    }
    const stood: P2[] = [], twin = (x: number, z: number) => stood.some(([a, b]) => Math.hypot(x - a, z - b) < 0.2) || !stood.push([x, z]) // never two trees in one spot
    const grove = (id: string, [a, b]: P2, r: number, n: number, size: number, seed: number) => kit.forest(root, a, b, r, n, { size, seed, kind: plant, height: up, skip: (x, z) => !dry(id, x, z, 0.16) || !free(x, z, 0.26) || huts.some(([u, v]) => Math.hypot(x - u, z - v) < 0.42) || twin(x, z) })
    for (const [id, a, b, r, n, size, seed] of [
      ['hovedoya', 82, 175, 2.4, 60, 0.75, 1], ['hovedoya', 82, 124, 1.7, 30, 0.72, 2], ['hovedoya', 108, 48, 1.6, 26, 0.68, 3], ['hovedoya', 125, 90, 1.8, 24, 0.66, 4], ['hovedoya', 112, 205, 1.1, 12, 0.6, 5], ['hovedoya', 80, 100, 1.7, 14, 0.6, 22], ['hovedoya', 72, 80, 1.3, 9, 0.55, 23],
      ['lindoya', 70, -40, 1.7, 44, 0.72, 6], ['lindoya', 45, -110, 3, 54, 0.62, 7], ['lindoya', 48, -25, 2.2, 24, 0.6, 8], ['nakholmen', 45, -255, 2.4, 44, 0.6, 9], ['bleikoya', 42, 190, 2.6, 42, 0.6, 10], ['bleikoya', 57, 265, 1.2, 18, 0.62, 11],
      ['gressholmen', -6, 8, 1.8, 34, 0.64, 12], ['gressholmen', -50, 8, 2, 40, 0.62, 13], ['gressholmen', -20, -72, 1, 14, 0.55, 14], ['langoyene', -114, 12, 2, 46, 0.7, 15], ['langoyene', -156, 20, 2.3, 58, 0.72, 16], ['langoyene', -134, -52, 0.9, 12, 0.6, 17],
      ['malmoya', -215, 340, 3, 44, 0.8, 18], ['malmoya', -140, 370, 2.4, 40, 0.75, 19], ['kalven', -203, 250, 2.2, 34, 0.7, 20], ['herbern', 140, -248, 1, 8, 0.5, 21],
    ] as const) grove(id, on(a, b), r, n, size, seed)
    grove('ormoya', [18.8, 4.4], 2.2, 26, 0.65, 24)
    // The two bridges that make Malmøya a part of the mainland.
    for (const [x, z, u, v] of [[17.35, 5.1, 16.05, 6.75], [20.2, 3.25, 22.2, 2.75]]) { const l = Math.hypot(u - x, v - z), o = kit.group(root, (x + u) / 2, 0, (z + v) / 2); o.rotation.y = Math.atan2(z - v, u - x); kit.box(o, '#c9c5bb', l, 0.07, 0.26, 0, G - 0.02, 0); for (const s of [-1, 1]) { kit.rod(o, '#f1eee5', [-l / 2, G + 0.17, s * 0.12], [l / 2, G + 0.17, s * 0.12], 0.014); for (const k of [-0.5, -0.17, 0.17, 0.5]) kit.rod(o, '#f1eee5', [l * k, G, s * 0.12], [l * k, G + 0.17, s * 0.12], 0.012) } for (const k of [-0.17, 0.17]) kit.box(o, '#a8a39c', 0.12, G, 0.24, l * k, 0, 0) }
    // Smooth grey rocks along the shores, and meadows that nobody mows.
    for (const [i, id] of ['hovedoya', 'hovedoya', 'lindoya', 'nakholmen', 'bleikoya', 'gressholmen', 'gressholmen', 'langoyene', 'langoyene', 'kalven', 'malmoya'].entries()) {
      const p = shores[id], [mx, mz] = p.reduce(([a, b], [x, z]) => [a + x / p.length, b + z / p.length], [0, 0])
      for (let j = 0; j < 7; j++) {
        const [u, v] = p[Math.floor(dice(i + 3, j) * p.length)], k = 0.12 + 0.1 * dice(j, i), x = lerp(u, mx, k), z = lerp(v, mz, k)
        if (dry(id, x, z, 0.12) && free(x, z, 0.22) && !huts.some(([a, b]) => Math.hypot(x - a, z - b) < 0.42)) { kit.ball(root, '#b9b2a6', 0.16, x, up(x, z), z, 0.08, 0.12); kit.ball(root, '#a8a195', 0.1, x + 0.14, up(x, z), z + 0.05, 0.06, 0.08) }
        const a = lerp(u, mx, 0.35 + 0.5 * dice(j, i + 9)), b = lerp(v, mz, 0.35 + 0.5 * dice(j, i + 9)); if (dry(id, a, b, 0.4) && free(a, b, 0.4) && up(a, b) < G + 0.01) { kit.disk(root, j % 2 ? '#a6d36f' : '#86bf5c', 0.34, 0.012, a, G, b); for (let q = 0; q < 4; q++) kit.ball(root, ['#ffffff', '#f3d35a', '#e58ab0'][(q + j) % 3], 0.025, a + 0.24 * Math.cos(q * 1.9), G + 0.03, b + 0.24 * Math.sin(q * 1.9)) }
      }
    }
    /** A jetty from the shore, with small boats. */
    const jetty = (a: number, b: number, turn: number, long: number, boats = 0) => {
      const [x, z] = on(a, b), g = kit.group(root, x, 0, z); g.rotation.y = turn
      kit.box(g, '#b08a5c', 0.26, 0.05, long, 0, 0.22, long / 2)
      for (let i = 0; i <= Math.round(long / 0.5); i++) for (const s of [-1, 1]) kit.box(g, '#6b5038', 0.05, 0.3, 0.05, s * 0.11, -0.06, 0.05 + (i * (long - 0.1)) / Math.round(long / 0.5))
      for (let i = 0; i < boats; i++) { const s = i % 2 ? 1 : -1; kit.boat(g, s * 0.36, 0.42 + Math.floor(i / 2) * 0.36, { len: 0.5, turn: s > 0 ? 0 : Math.PI, color: ['#ffffff', '#d9e6ea', '#8a5236', '#3f6f96'][(i * 3 + Math.round(long * 10)) % 4], cabin: i % 3 ? '#ffffff' : '' }).userData.live = false }
      return g
    }
    // The ferry stops, then the marinas.
    jetty(141, 106, 2.9, 0.8); jetty(57, -5, 1.7, 0.7); jetty(51, -129, -1.75, 0.7); jetty(62, -240, 2.4, 0.7); jetty(39, 147, -2.6, 0.7); jetty(13, 53, 2, 0.75); jetty(-135, 60, 1.4, 0.8)
    for (const [a, b, turn, long, n] of [[101, 122, 2.9, 1, 4], [105, 134, 2.9, 1.1, 6], [105, 146, 2.9, 1, 4], [8.5, 28, 3.5, 0.8, 4], [28, -148, -0.9, 0.8, 4], [83, -60, 3.5, 0.6, 3], [48, 183, 3.7, 0.7, 4], [29, -55, 0.3, 0.6, 2], [30, -286, -1.1, 0.6, 3]]) jetty(a, b, turn, long, n)
    // Beaches: Hovedøya’s bay in the west, Langøyene on both sides.
    for (const pts of [[[91, 47], [101, 42], [102, 52], [94, 60], [90, 55]], [[-138, -30], [-147, -12], [-153, -8], [-148, 0], [-140, -4], [-135, -22]], [[-128, 34], [-131, 48], [-138, 58], [-140, 48], [-134, 34]]] as P2[][]) kit.area(root, '#f0dda6', pts.map(([a, b]) => on(a, b)), { y: 0.02, h: G + 0.02 })
    for (const [a, b, c, k] of [[97, 50, '#e4553d', 0], [94, 54, '#3b7ea1', 1], [-143, -14, '#e9b23b', 2], [-147, -5, '#e4553d', 3], [-139, -18, '#ffffff', 4], [-135, 45, '#3b7ea1', 5]] as const) {
      const g = kit.group(root, on(a, b)[0], G + 0.04, on(a, b)[1]); g.rotation.y = k; kit.box(g, c, 0.24, 0.015, 0.46)
      if (k % 2) { kit.rod(g, '#8a6a4a', [0.22, 0, 0], [0.26, 0.5, 0], 0.014); kit.cone(g, c, 0.3, 0.14, 0.26, 0.42, 0, 10) }
      else { kit.box(g, '#f0c09a', 0.1, 0.05, 0.22, 0, 0.015, 0); kit.ball(g, '#f0c09a', 0.05, 0, 0.045, 0.16); kit.box(g, '#2b2f55', 0.11, 0.055, 0.08, 0, 0.015, -0.08) }
    }
    // The football pitch on Lindøya, and flags: a cabin owner at home hoists one.
    { const [x, z] = on(50, -55), g = kit.group(root, x, up(x, z), z); g.rotation.y = 0.2; kit.box(g, '#a4d077', 1.3, 0.02, 0.8); for (const s of [-1, 1]) { for (const e of [-1, 1]) kit.rod(g, '#ffffff', [s * 0.62, 0, e * 0.14], [s * 0.62, 0.2, e * 0.14], 0.012); kit.rod(g, '#ffffff', [s * 0.62, 0.2, -0.14], [s * 0.62, 0.2, 0.14], 0.012) } kit.box(g, '#ffffff', 0.015, 0.025, 0.8); kit.ball(g, '#ffffff', 0.045, 0.2, 0.06, 0.12) }
    for (const [a, b] of [[26, -132], [66, -96], [40, -8], [30, -232], [48, 232], [-4, 30], [118, 118]]) { const [u, v] = on(a, b), spots = [...Array(40)].map((_, i): P2 => [u + 0.05 * i * Math.cos(i * 2.4), v + 0.05 * i * Math.sin(i * 2.4)]), [x, z] = spots.find(([x, z]) => Object.keys(shores).some((id) => dry(id, x, z, 0.12)) && !huts.some(([p, q]) => Math.hypot(p - x, q - z) < 0.48)) ?? spots[0]; kit.flag(root, x, up(x, z), z, { h: 0.85 }) }
    for (const [a, b] of [[133, 104], [103, 92], [55, -12], [57, -70], [52, -122], [58, -236], [36, 160], [8, 46], [-12, -8], [-134, 46], [-132, -22]]) { const [x, z] = on(a, b); kit.lamp(root, x, z, up(x, z), 0.5) }

    // ---------- the city, the container harbour and the ridge ----------
    const arc = (from: number, to: number, r: number): P2[] => { const n = Math.ceil(Math.abs(to - from) / 4); return [...Array(n + 1)].map((_, i): P2 => { const a = (lerp(from, to, i / n) * Math.PI) / 180; return [Math.sin(a) * r, -Math.cos(a) * r] }) }
    const edge = (deg: number, r: number): P2 => [Math.sin((deg * Math.PI) / 180) * r, -Math.cos((deg * Math.PI) / 180) * r]
    kit.area(root, '#d9d2c1', [edge(6, R - 0.03), edge(7, 20.2), edge(14, 20), edge(19, 20.3), edge(21, 19.3), edge(26, 19.4), edge(29, 20.4), edge(34, 19.8), edge(40, 20.1), edge(47, 20), ...arc(49, 7, R - 0.03)], { h: G, soft: false, rim: R - 0.02 })
    kit.area(root, '#8fbf69', [edge(46, 20.3), edge(52, 20.4), edge(60, 20.2), edge(70, 20.3), edge(76, 20.6), ...arc(80, 46, R - 0.03)], { h: G + 0.03, soft: false, rim: R - 0.02 })
    // ---------- the city around ----------
    // The mainland goes on behind the quays, with Ekeberg as a ridge in the east. Bygdøy reaches in from the north-west.
    const ridge = (x: number, z: number) => { const deg = (Math.atan2(x, -z) * 180) / Math.PI; return G + 1.9 * ramp(Math.hypot(x, z), 22.5, 24.2) * ramp(deg, 48, 62) * (1 - ramp(deg, 74, 86)) }
    beyond(outskirts(kit, root, {
      from: R, to: WIDE, shift: OUT, height: ridge, turn: 0.1, own: (x, z) => (Math.atan2(x, -z) < 0.82 ? '#d9d2c1' : Math.atan2(x, -z) < 1.38 ? '#8fbf69' : '#b3b2ad'),
      shores: [[edge(6, 21.9), edge(4.5, 23), edge(-2, 24), edge(-9, 25.6), edge(-12, 40), [40, -40], [40, 12], [25.6, 9], [24.1, 6.5], [22.9, 4.6], [22.1, 3.2], [22, 1.5], [21.9, 0], [18, -2], [16, -13]], [edge(-17.5, 28), edge(-19.5, 25.9), edge(-21.5, 24.9), edge(-24.5, 24.4), edge(-26.5, 23.4), edge(-29, 22.9), edge(-34, 22.7), edge(-39, 22.8), edge(-44, 23.4), edge(-47, 25.4), edge(-40, 34), edge(-26, 34)]],
      next: { sentrum: [348, 29], bjorvika: [29, 47], ekeberg: [47, 118], bygdoy: [305, 340] },
      // The road along the water, from Bygdøy to the ridge, and two streets up into the city.
      roads: [{ line: arc(6, 90, 22.12), width: 0.36, color: '#a9abad' }, { line: [edge(6, 22.12), edge(4, 23.2), edge(-2, 24.5), edge(-9, 26.6)], width: 0.36 }, { line: [edge(90, 22.12), [22.5, 1.6], [22.75, 3.2], [23.9, 5.2], [26.5, 8.6]], width: 0.36 }, { line: [[22.1, 2.77], [22.4, 2.7], [22.8, 2.6]], width: 0.26 }, { line: [edge(20, 21.9), edge(20, 23.6), edge(18, 28)], width: 0.5 }, { line: [edge(41, 21.9), edge(41, 23.6), edge(40, 28)], width: 0.5 }],
      green: [[21.6, -9.4, 3.4], [...edge(-42, 25), 1.6], [...edge(-26, 25), 1.4]],
      keep: [[...edge(8.5, 25), 1.9], [...edge(33.5, 24.2), 1.9], [...edge(66, 25), 1.4], [...edge(-34, 24.3), 1.4]],
    }))
    { const { palace, barcode, terrace, fram } = landmarks(kit, root); palace(...edge(8.5, 25), -0.1, G); barcode(...edge(33.5, 24.4), -0.5, G); terrace(...edge(66, 25), -1.1, ridge(...edge(66, 25))); fram(...edge(-34, 24.3), 0.4, G) }
    const town = (deg: number, r: number) => { const [x, z] = edge(deg, r), g = kit.group(root, x, G, z); g.rotation.y = -(deg * Math.PI) / 180; return g }
    { // The City Hall, Akershus fortress, the Opera, the Munch museum.
      const hall = town(15.4, 20.9), fort = town(23, 20.4), opera = town(34.5, 20.6), munch = town(40, 20.9)
      kit.box(hall, '#a8543a', 0.95, 0.5, 0.42); for (const s of [-1, 1]) { kit.box(hall, '#9a4a33', 0.32, 1.25 + s * 0.06, 0.36, s * 0.32); for (let i = 0; i < 4; i++) kit.box(hall, kit.window, 0.2, 0.1, 0.02, s * 0.32, 0.45 + i * 0.18, 0.18) } kit.box(hall, kit.window, 0.24, 0.3, 0.02, 0, 0.08, 0.21)
      kit.box(fort, '#a39b8c', 1.5, 0.26, 0.8); kit.box(fort, '#b9a48a', 0.8, 0.4, 0.4, 0, 0.26); kit.cut(fort, '#5f4a48', [[-0.24, 0], [0.24, 0], [0, 0.24]], 0.84, 0, 0.66).rotation.y = Math.PI / 2; for (const x of [-0.42, 0.42]) { kit.disk(fort, '#b9a48a', 0.13, 0.72, x, 0.26); kit.cone(fort, '#5f7f76', 0.17, 0.34, x, 0.98) } for (const x of [-0.2, 0, 0.2]) kit.box(fort, kit.window, 0.08, 0.1, 0.02, x, 0.42, 0.2)
      kit.cut(opera, '#f6f7f7', [[-0.75, 0], [0.75, 0], [0.35, 0.36], [-0.05, 0.42]], 0.7); kit.box(opera, kit.window, 0.55, 0.22, 0.02, 0.12, 0.08, 0.36); kit.box(opera, '#e3e8ea', 0.36, 0.2, 0.36, 0.12, 0.36, -0.05)
      kit.box(munch, '#aeb9bf', 0.4, 0.8, 0.34); kit.box(munch, '#aeb9bf', 0.4, 0.45, 0.34, 0, 0.78, 0.07).rotation.x = 0.35; for (let i = 0; i < 4; i++) kit.box(munch, kit.window, 0.34, 0.05, 0.02, 0, 0.14 + i * 0.17, 0.175)
      for (const [deg, r, w, h, c] of [[9, 21.2, 0.7, 0.6, '#c98a6a'], [11.6, 21.3, 0.6, 0.75, '#e9d3b0'], [18.8, 21.3, 0.7, 0.6, '#e9d3b0'], [27.5, 21.3, 0.7, 0.7, '#d99a7a'], [30.4, 21.3, 0.7, 0.55, '#f0e2c4'], [37.2, 21.4, 0.32, 1, '#3f4650'], [38.2, 21.4, 0.28, 1.2, '#f0efe9'], [42.6, 21.3, 0.3, 0.95, '#8a5648'], [44, 21.3, 0.55, 0.6, '#e9d3b0']] as const) { const g = town(deg, r); kit.block(g, c, w, h, 0.5, 0, 0, { bays: 3 }) }
      for (let i = 0; i < 26; i++) { const [x, z] = edge(48 + 30 * dice(i, 3), 20.8 + 0.8 * dice(i, 4)); if (!twin(x, z)) plant(root, x, z, 0.75 + 0.3 * dice(i, 5), G) }
    }
    { // Sjursøya: where nearly everything in Oslo’s shops comes ashore.
      kit.area(root, '#b3b2ad', [[14.6, -2.4], [16.8, -3.6], [20, -4.6], ...arc(79.5, 90, R - 0.02), [20.6, 1.3], [17, 1.4], [14.8, 0.4]], { h: G, soft: false, rim: R - 0.02 })
      const tones = ['#c5532f', '#2f6f9f', '#e0a83a', '#5b8f5a', '#8f9aa3', '#b8323a']
      for (let i = 0; i < 26; i++) { const x = 17.2 + (i % 7) * 0.62, z = -2.5 + Math.floor(i / 7) * 0.72; if (Math.hypot(x, z) < R - 0.7) for (let k = 0; k <= Math.floor(dice(i, 2) * 3); k++) kit.box(root, tones[Math.floor(dice(i, k + 5) * 6)], 0.54, 0.19, 0.22, x, G + k * 0.195, z) }
      for (const z of [-2.9, -1.4]) { const g = kit.group(root, 15.7, G, z + 1.2), c = '#2f6fa8'; for (const x of [-0.35, 0.35]) for (const e of [-0.32, 0.32]) kit.rod(g, c, [x, 0, e], [x, 1.2, e], 0.035); kit.box(g, c, 0.8, 0.08, 0.74, 0, 1.2); kit.box(g, c, 2.4, 0.09, 0.12, -0.5, 1.4); kit.rod(g, c, [0.2, 1.4, 0], [0.2, 2, 0], 0.03); kit.rod(g, c, [0.2, 2, 0], [-1.6, 1.48, 0], 0.014); kit.ball(g, kit.glow('#ff6a5a', '#c5392c'), 0.04, 0.2, 2.03, 0) }
      const ship = kit.group(root, 13.9, 0, -0.9); kit.area(ship, '#24476b', [[-0.36, 1.9], [0.36, 1.9], [0.36, -1.3], [0, -1.9], [-0.36, -1.3]], { h: 0.3, soft: false }); kit.box(ship, '#f4f2ea', 0.56, 0.6, 0.34, 0, 0.3, 1.5); kit.box(ship, kit.window, 0.57, 0.08, 0.35, 0, 0.72, 1.5); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) kit.box(ship, tones[(i * 2 + s + 1) % 6], 0.3, 0.2 + 0.18 * ((i + s + 1) % 2), 0.54, s * 0.16, 0.3, 0.9 - i * 0.6)
    }

    // ---------- the monastery ----------
    const abbey = kit.live(root, on(113, 84)[0], up(...on(113, 84)), on(113, 84)[1]), stone = ['#b5ada0', '#a39b8f', '#c2bbae']
    kit.area(abbey, '#a4d077', [[-1.35, -1], [1.35, -1.05], [1.4, 0.95], [-1.35, 0.95]], { h: 0.02 })
    /** A wall that has seen better days: short pieces of different heights. */
    const wall = (x0: number, z0: number, x1: number, z1: number, h: number) => { const n = Math.max(2, Math.round(Math.hypot(x1 - x0, z1 - z0) / 0.17)), turn = Math.atan2(x1 - x0, z1 - z0); for (let i = 0; i < n; i++) { const k = (i + 0.5) / n, d = dice(x0 * 5 + i, z0 * 7 + x1); if (d < 0.1) continue; kit.box(abbey, stone[i % 3], 0.09, h * (0.45 + 0.75 * d), Math.hypot(x1 - x0, z1 - z0) / n + 0.01, lerp(x0, x1, k), 0, lerp(z0, z1, k)).rotation.y = turn } }
    // The church lies along the north side, with the choir to the east. The square garden is south of it.
    wall(-1.1, -0.85, 0.95, -0.85, 0.34); wall(-1.1, -0.32, 0.95, -0.32, 0.2); wall(0.95, -0.85, 0.95, -0.32, 0.62); wall(-1.1, -0.85, -1.1, -0.32, 0.5)
    wall(0.75, -0.3, 0.75, 0.8, 0.22); wall(0.4, -0.3, 0.4, 0.45, 0.14); wall(-0.55, 0.8, 0.75, 0.8, 0.2); wall(-0.55, 0.45, 0.4, 0.45, 0.13); wall(-0.55, -0.3, -0.55, 0.8, 0.24)
    // The one arch that everybody photographs.
    for (const s of [-1, 1]) kit.box(abbey, stone[1], 0.1, 0.4, 0.1, -0.1 + s * 0.17, 0, -0.32); kit.ring(abbey, stone[2], 0.17, 0.05, -0.1, 0.4, -0.32).scale.z = 1.2
    const raised = kit.live(abbey), pale = '#d6cdbb', slate = '#7a6a62'
    { const nave = kit.cut(raised, pale, [[-0.33, 0], [0.33, 0], [0.33, 0.62], [0, 0.98], [-0.33, 0.62]], 2.14, -0.07, 0, -0.585); nave.rotation.y = Math.PI / 2
      for (const s of [-1, 1]) { kit.box(raised, slate, 2.2, 0.05, 0.54, -0.07, 0.79, -0.585 + s * 0.18).rotation.x = s * 0.83; for (let i = 0; i < 6; i++) { kit.box(raised, kit.lit('#ffdf9a'), 0.1, 0.26, 0.02, -0.95 + i * 0.32, 0.24, -0.585 + s * 0.335) } }
      kit.box(raised, pale, 0.4, 1.35, 0.4, 0.3, 0, -0.585); kit.cone(raised, slate, 0.36, 0.55, 0.3, 1.35, -0.585, 4).rotation.y = Math.PI / 4
      for (const [x, z, w, d] of [[0.575, 0.27, 0.42, 1.12], [-0.5, 0.27, 0.3, 1.12], [0.02, 0.63, 0.7, 0.42]]) { kit.box(raised, pale, w, 0.42, d, x, 0, z); kit.box(raised, slate, w + 0.06, 0.06, d + 0.06, x, 0.42, z); kit.box(raised, slate, w * 0.5, 0.12, d * 0.96, x, 0.46, z) } for (let i = 0; i < 3; i++) kit.box(raised, kit.lit('#ffdf9a'), 0.1, 0.14, 0.02, -0.2 + i * 0.22, 0.14, 0.845) }
    const monks = [...Array(6)].map((_, i) => { const m = doll(abbey, 0, 0, 0, '#f2ecdc', { dress: true, size: 0.8, hair: i % 2 ? '#6d4630' : '#8a8580' }); kit.box(m, '#4a4038', 0.06, 0.28, 0.02, 0, 0.05, 0.12); return m })
    const troop = [0, 1, 2].map((i) => { const m = doll(abbey, 0, 0, 0, '#7c2f33', { size: 0.85, hair: '#9aa4ae', legs: '#4a4038' }); kit.rod(m, '#6b4a35', [0.13, 0.12, 0.05], [0.15, 0.62, 0.05], 0.014); kit.ball(m, kit.lit('#ffb23f'), 0.05, 0.15, 0.66, 0.05, 0.08); void i; return m })
    const fire = kit.live(abbey), tongues = [...Array(8)].map((_, i) => { const f = kit.live(fire, -1 + i * 0.27, 0.45, i % 2 ? -0.35 : -0.75); kit.cone(f, kit.lit(i % 2 ? '#ff7a2a' : '#ffc23f'), 0.15, 0.5, 0, 0, 0, 7); return f }); kit.halo(fire, '#ff7a2a', 4, 0, 0.8, -0.4, { strength: 0.6, always: true })
    const loot = [0, 1, 2].map((i) => { const b = kit.live(abbey); kit.box(b, stone[i], 0.2, 0.16, 0.16, 0, 0, 0); for (const s of [-1, 1]) kit.rod(b, '#5a4a40', [s * 0.05, 0, 0], [s * 0.05, -0.09, 0.02], 0.015); return b })
    act('monastery', abbey, {
      seconds: 13,
      cues: [[0.3, () => sound.hiss({ from: 180, to: 420, dur: 1.8, vol: 0.2 })], ...[2.4, 3.3, 4.2].map((s): Cue => [s, () => sound.note(55, { voice: 'bell', dur: 1.6, vol: 0.13 })]), [3, () => sound.tune('57:2 59 60 59 57 55 57:3', { bpm: 130, voice: 'organ', vol: 0.09 })], [6.6, () => sound.tune('45:.5 45:.5 45:1', { bpm: 150, voice: 'brass', vol: 0.12 })],
        ...[7.6, 8, 8.4, 8.8, 9.2].map((s, i): Cue => [s, () => { sound.hiss({ from: 900, to: 300, dur: 0.6, vol: 0.18 }); sparks.burst(spot(abbey, -0.8 + i * 0.4, 0.9, -0.5), { n: 22, colors: ['#ff7a2a', '#ffc23f', '#5a5250'], up: 2.4, speed: 0.8, gravity: 0.5, life: 1.6 }) }]), ...[10.6, 11, 11.4, 11.8].map((s, i): Cue => [s, () => sound.note(60 - i * 2, { voice: 'wood', dur: 0.1, vol: 0.16 })])],
      play(t) {
        const k = ramp(t, 0.3, 2.3) * (1 - ramp(t, 8.8, 10.2)); raised.visible = k > 0.01; raised.scale.y = Math.max(0.01, k)
        // Once round the garden, in single file. Then they leave rather faster.
        monks.forEach((m, i) => {
          const run = ramp(t, 7.2, 8.6), a = -0.9 + (t - 2.6) * 0.95 - i * 0.34, in_ = hold(t, 2.4 + i * 0.12, 2.7 + i * 0.12, 8.3, 8.7); show(m, in_, 0.8)
          m.position.set(lerp(-0.08 + Math.cos(a) * 0.95, -1.7 - i * 0.1, run) , 0.02 + 0.03 * Math.abs(Math.sin(t * (6 + 8 * run) + i)), lerp(1.2 + Math.sin(a) * 0.28, 1.4 + i * 0.1, run)); m.rotation.y = run > 0 ? -1.4 : Math.atan2(-Math.sin(a), Math.cos(a) * 0.3)
        })
        troop.forEach((m, i) => { show(m, hold(t, 6.4, 6.7, 10, 10.4), 0.85); m.position.set(lerp(1.9, 0.85 - i * 0.55, ramp(t, 6.5, 7.5)), 0.03 * Math.abs(Math.sin(t * 9 + i)), 1.15); m.rotation.y = lerp(-1.5, Math.PI, ramp(t, 7.3, 7.6)) + (t > 9 ? 0.2 * Math.sin(t * 8 + i) : 0) })
        const burn = hold(t, 7.5, 8.1, 9.4, 10.2); fire.visible = burn > 0.01; tongues.forEach((f, i) => f.scale.set(Math.max(0.01, burn), Math.max(0.01, burn * (1 + 0.35 * Math.sin(t * 17 + i * 2.3))), Math.max(0.01, burn)))
        // The stones walk off to the fortress.
        loot.forEach((b, i) => { const s = part(t, 10.3 + i * 0.35, 12.3 + i * 0.3); show(b, hold(t, 10.2 + i * 0.35, 10.5 + i * 0.35, 12.3, 12.8)); b.position.set(lerp(0.6, 1.9, s), 0.1 + 0.22 * Math.abs(Math.sin(s * 14)), lerp(-1, -1.7, s)); b.rotation.set(0, 0.5, 0.2 * Math.sin(s * 28)) })
      },
      focus: 0.25, look: [0, 0.6, 0.1],
    })
    // The café by the ruins, the powder houses, and the guns from the war with Sweden and Britain.
    for (const [a, b, c, w, d] of [[128, 119, '#e9c98a', 0.5, 0.7], [86, 158, '#d8c9a8', 0.45, 0.6], [127, 78, '#d8c9a8', 0.4, 0.55]] as const) { const [x, z] = on(a, b); kit.house(root, c, x, z, { y: up(x, z), w, d, h: 0.34, turn: F, roof: '#8d5a47', chimney: false }) }
    { const g = kit.group(root, on(110, 38)[0], up(...on(110, 38)), on(110, 38)[1]); g.rotation.y = -1.3; for (let i = 0; i < 4; i++) { const z = -0.5 + i * 0.32; kit.box(g, '#b5ada0', 0.1, 0.12, 0.2, 0.32, 0, z + 0.16); kit.box(g, '#6b4a35', 0.24, 0.07, 0.1, 0, 0, z); kit.rod(g, '#2b2f38', [-0.12, 0.1, z], [0.26, 0.15, z], 0.035) } }

    // ---------- the camp ----------
    const yard = stage(97, 104), hut = kit.live(yard, 0, 0, -0.35)
    kit.box(hut, '#a07a52', 1.3, 0.34, 0.42); for (let i = 0; i < 9; i++) kit.box(hut, '#8a6644', 0.02, 0.34, 0.44, -0.6 + i * 0.15)
    for (const s of [-1, 1]) kit.box(hut, '#5f5a58', 1.4, 0.04, 0.3, 0, 0.36, s * 0.12).rotation.x = s * 0.35
    for (const x of [-0.45, -0.18, 0.4]) { kit.box(hut, '#fff8ec', 0.15, 0.15, 0.02, x, 0.12, 0.215); kit.box(hut, kit.window, 0.11, 0.11, 0.035, x, 0.14, 0.215) } kit.box(hut, '#4a3a30', 0.14, 0.26, 0.02, 0.12, 0, 0.215)
    const fence = kit.live(yard), gate = kit.live(fence, 0.18, 0, 0.62)
    for (const [x0, z0, x1, z1] of [[-0.95, -0.7, -0.95, 0.62], [0.95, -0.7, 0.95, 0.62], [-0.95, 0.62, -0.18, 0.62], [0.18, 0.62, 0.95, 0.62], [-0.95, -0.7, 0.95, -0.7]]) { const n = Math.max(2, Math.round(Math.hypot(x1 - x0, z1 - z0) / 0.4)); for (let i = 0; i <= n; i++) kit.box(fence, '#6b6258', 0.035, 0.5, 0.035, lerp(x0, x1, i / n), 0, lerp(z0, z1, i / n)); for (const y of [0.14, 0.26, 0.38, 0.48]) kit.rod(fence, '#8b8f94', [x0, y, z0], [x1, y, z1], 0.007) }
    for (const y of [0.05, 0.25, 0.44]) kit.rod(gate, '#6b6258', [0, y, 0], [-0.36, y, 0], 0.012); kit.box(gate, '#6b6258', 0.03, 0.46, 0.03, -0.36)
    const lightpost = kit.live(fence, -0.95, 0, 0.62); kit.box(lightpost, '#6b6258', 0.05, 0.85, 0.05); const lens = kit.live(lightpost, 0, 0.88, 0); kit.box(lens, '#3a3f48', 0.12, 0.12, 0.14); kit.ball(lens, kit.lit('#fff3c4'), 0.05, 0, 0.06, 0.08)
    const beam = kit.live(lens, 0, 0.05, 0.08), ray = kit.mesh(beam, new T.ConeGeometry(0.28, 1.3, 16, 1, true).translate(0, -0.65, 0), new T.MeshBasicMaterial({ color: '#fff0b8', transparent: true, opacity: 0.22, depthWrite: false, side: T.DoubleSide })); ray.rotation.x = -1.05
    const women = [['#7a4a5a', '#d9b56a'], ['#4f6f7a', '#6d4630'], ['#8a7a4a', '#a8653f'], ['#5a6a4a', '#2b2028']].map(([c, hair]) => doll(yard, 0, 0, 0, c, { dress: true, hair, size: 0.88 })), child = doll(yard, 0, 0, 0, '#c9a24a', { size: 0.55, hair: '#e0c07a' })
    const bloom = [...Array(9)].map((_, i) => { const f = kit.live(yard, -0.85 + i * 0.21, 0, 0.62 + 0.1 * Math.sin(i * 2.2)); kit.rod(f, '#5f9b4e', [0, 0, 0], [0, 0.16, 0], 0.012); kit.ball(f, i % 2 ? '#d8486a' : '#f3a8b8', 0.05, 0, 0.19, 0, 0.04); return f })
    secret('camp', hut, {
      seconds: 11.5, solo: true, // not a story for a party
      cues: [[0.2, () => sound.tune('57:2 60 59:2 55 57:4', { bpm: 92, voice: 'organ', vol: 0.09 })], [4.8, () => sound.glide(300, 520, { dur: 0.5, vol: 0.05 })], [5.2, () => sound.tune('60 64 62 65 64:2 67:3', { bpm: 108, voice: 'glass', vol: 0.09 })], [7.6, () => sound.hiss({ from: 400, to: 160, dur: 0.9, vol: 0.14 })]],
      play(t) {
        fence.visible = t > 0.05 && t < 9; fence.position.y = -0.95 * Math.max(1 - ramp(t, 0.05, 0.9), ramp(t, 7.4, 8.8))
        beam.visible = t > 0.9 && t < 4.6; lens.rotation.y = 1 + 0.55 * Math.sin(t * 1.5); gate.rotation.y = 1.7 * ramp(t, 4.7, 5.4)
        women.forEach((w, i) => {
          const out = part(t, 5.2 + i * 0.5, 6.9 + i * 0.5), a = -0.6 + i * 0.38; show(w, hold(t, 0.6 + i * 0.15, 0.9 + i * 0.15, 10.6, 11.1), 0.88)
          // They stand and wait; then through the gate, one by one.
          const mid = Math.min(1, out * 2), far = Math.max(0, out * 2 - 1); w.position.set(lerp(lerp(a, 0, mid), -0.95 + i * 0.52, far), 0.025 * Math.abs(Math.sin(t * 8 + i)) * (out > 0 && out < 1 ? 1 : 0), lerp(lerp(0.2, 0.62, mid), 1.05, far)); w.rotation.y = 0.35 * Math.sin(t * 0.8 + i * 2) * (1 - mid)
        })
        show(child, hold(t, 0.9, 1.2, 10.6, 11.1), 0.55); child.position.copy(women[2].position).add(new T.Vector3(0.17, 0, 0.05)); child.rotation.y = women[2].rotation.y
        bloom.forEach((f, i) => show(f, pop(part(t, 8.3 + i * 0.1, 8.8 + i * 0.1)) * (t > 8.3 ? 1 : 0) * (1 - ramp(t, 10.8, 11.3))))
      },
      focus: 0.2, look: [0, 0.4, 0.7], photo: 4,
    })

    // ---------- the little flower ----------
    const ledge = stage(74, 84), rock = kit.live(ledge, 0, 0, 0)
    kit.ball(rock, '#cfc7b4', 0.5, 0, 0, 0, 0.17, 0.36); kit.ball(rock, '#bdb4a0', 0.3, 0.42, 0, 0.12, 0.11, 0.24); for (const y of [0.05, 0.1]) kit.ball(rock, '#a89f8c', 0.505 - y * 0.6, 0, y - 0.02, 0.005, 0.02, 0.37 - y * 0.6)
    const saxi = (p: T.Object3D, x: number, y: number, leaf: string, petal: string, k: number) => { const g = kit.live(p, x, y, 0.04); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; kit.ball(g, leaf, 0.05, Math.cos(a) * 0.06, 0.015, Math.sin(a) * 0.06, 0.014, 0.03) } kit.rod(g, '#a4584a', [0, 0, 0], [0, 0.2, 0], 0.011); for (const [u, v] of [[0, 0.23], [0.06, 0.17], [-0.055, 0.19]]) { kit.rod(g, '#a4584a', [0, 0.12, 0], [u, v, 0.01], 0.008); for (let i = 0; i < 5; i++) kit.ball(g, petal, 0.021, u + Math.cos((i / 5) * TAU) * 0.024, v + Math.sin((i / 5) * TAU) * 0.024, 0.015, 0.019, 0.009); kit.ball(g, '#f3d34a', 0.012, u, v, 0.026) } g.scale.setScalar(k); return g }
    const baby = saxi(rock, 0, 0.16, '#7fae5f', '#ffffff', 1), north = saxi(ledge, 0, 0, '#5f8f7a', '#eef4ff', 2), south = saxi(ledge, 0, 0, '#c0653f', '#fff3dc', 2)
    const ice = kit.live(ledge, 0, 0, 0); for (const [x, z, w, h] of [[-0.5, -0.35, 0.8, 0.75], [0.25, -0.4, 0.75, 0.95], [-0.1, 0.05, 0.9, 0.5], [0.65, -0.1, 0.6, 0.6]]) { kit.box(ice, '#e8f5fb', w, h, 0.5, x, -0.05, z).rotation.y = x; kit.box(ice, '#c4e2f0', w * 0.9, h * 0.5, 0.53, x, -0.05, z).rotation.y = x }
    const tag = (text: string, bg: string) => { const g = kit.live(ledge); kit.sign(g, text, 0.24, 0, 0, 0, { bg, ink: '#33453a' }); return g }, sums = [tag('22', '#dfeaf6'), tag('22', '#ffe6c9'), tag('44', '#ffffff')]
    secret('flower', rock, {
      seconds: 9.5,
      cues: [[0.3, () => sound.hiss({ from: 3000, to: 900, dur: 1.5, vol: 0.08 })], [1.9, () => sound.hiss({ from: 900, to: 200, dur: 1.2, vol: 0.12 })], [3, () => sound.tune('79 83', { bpm: 220, voice: 'glass' })], [3.5, () => sound.tune('60 64', { bpm: 220, voice: 'wood' })], [4.9, () => sound.glide(900, 1500, { dur: 0.2, vol: 0.06 })], [5.5, () => { sound.tune('67:.5 71:.5 74:.5 79:.5 83:2', { bpm: 230, voice: 'glass', vol: 0.11 }); sparks.burst(spot(rock, 0, 0.7, 0.1), { n: 36, colors: ['#ffffff', '#fff3a0', '#bfe2a0'], up: 1.6, speed: 1 }) }]],
      play(t) {
        const cold = hold(t, 0.1, 0.8, 1.9, 3.1); ice.visible = cold > 0.01; ice.scale.set(1, Math.max(0.01, cold), 1); ice.position.z = -0.7 * ramp(t, 1.9, 3.1)
        const n = pop(part(t, 2.8, 3.2)) * (t > 2.8 ? 1 : 0) * (1 - ramp(t, 7.4, 7.9)), s = pop(part(t, 3.3, 3.7)) * (t > 3.3 ? 1 : 0) * (1 - ramp(t, 7.4, 7.9)), meet = ramp(t, 4, 4.9), lean = hold(t, 4.6, 4.9, 5.1, 5.5)
        show(north, n, 2.1); north.position.set(lerp(-0.85, -0.42, meet), 0.03, 0.12); north.rotation.z = -0.45 * lean + 0.05 * Math.sin(t * 5)
        show(south, s, 2.1); south.position.set(lerp(0.9, 0.42, meet), 0.03, 0.12); south.rotation.z = 0.45 * lean + 0.05 * Math.sin(t * 5 + 1)
        const big = t < 0.1 ? 1 : t < 5.4 ? Math.max(0.01, 1 - ramp(t, 0.1, 0.4)) : lerp(0.01, 3.1, pop(part(t, 5.4, 6))) * (1 - ramp(t, 8.8, 9.5)) + ramp(t, 8.8, 9.5); baby.scale.setScalar(Math.max(0.01, big)); baby.rotation.y = 0.5 * Math.sin((t - 5.4) * 2) * hold(t, 5.6, 6, 8.4, 8.8)
        sums.forEach((g, i) => { const a = i < 2 ? 3.1 + i * 0.5 : 5.9; show(g, pop(part(t, a, a + 0.3)) * (t > a ? 1 : 0) * (1 - ramp(t, i < 2 ? 7.4 : 8.5, i < 2 ? 7.8 : 8.9))); g.position.set(i < 2 ? (i ? south : north).position.x : 0, i < 2 ? 0.78 : 1.15, 0.15) })
      },
      idle(t) { baby.rotation.z = 0.12 * Math.sin(t * 2.4) },
      focus: 0.16, look: [0, 0.45, 0.1], photo: 6.6,
    })

    // ---------- from tent to cabin ----------
    const camp = stage(47, -95), first = kit.live(camp, 0, 0, 0)
    kit.box(first, '#b58d5e', 0.95, 0.05, 0.8, 0, 0, 0)
    // The cabin comes in flat pieces: floor, two gables, two sides, two halves of a roof.
    const parts = ([[(g) => kit.cut(g, RED, [[-0.34, 0], [0.34, 0], [0.34, 0.36], [0, 0.6], [-0.34, 0.36]], 0.04), 0, 0.28], [(g) => { kit.cut(g, RED, [[-0.34, 0], [0.34, 0], [0.34, 0.36], [0, 0.6], [-0.34, 0.36]], 0.04); kit.box(g, '#fff8ec', 0.18, 0.32, 0.03, -0.14, 0, 0.02); kit.box(g, GREEN, 0.14, 0.29, 0.05, -0.14, 0, 0.02); kit.box(g, '#fff8ec', 0.2, 0.2, 0.03, 0.14, 0.12, 0.02); kit.box(g, kit.window, 0.15, 0.15, 0.05, 0.14, 0.145, 0.02) }, 0, -0.28]] as [(g: T.Group) => void, number, number][]).map(([make, x, z]) => { const g = kit.live(first, x, 0.05, -z); make(g); return { g, home: new T.Vector3(x, 0.05, -z), roll: 0 } })
    for (const s of [-1, 1]) { const g = kit.live(first); kit.box(g, RED, 0.04, 0.36, 0.56); kit.box(g, '#fff8ec', 0.05, 0.18, 0.24, 0, 0.12); kit.box(g, kit.window, 0.06, 0.14, 0.19, 0, 0.14); parts.push({ g, home: new T.Vector3(s * 0.33, 0.05, 0), roll: 0 }) }
    for (const s of [-1, 1]) { const g = kit.live(first), r = kit.box(g, '#5a4a4a', 0.5, 0.045, 0.74); r.position.x = 0; parts.push({ g, home: new T.Vector3(s * 0.2, 0.52, 0), roll: -s * 0.615 }) }
    const canvas = kit.live(first); for (const s of [-1, 1]) kit.box(canvas, '#f1e6c8', 0.6, 0.025, 0.7, s * 0.19, 0.25, 0).rotation.z = -s * 0.93; kit.cut(canvas, '#e0d2ab', [[-0.36, 0], [0.36, 0], [0, 0.48]], 0.02, 0, 0, -0.3); kit.cut(canvas, '#6b5a40', [[-0.12, 0], [0.12, 0], [0, 0.34]], 0.02, 0, 0, -0.27)
    const pals = [['#3b7ea1', '#6d4630'], ['#e9b23b', '#d9b56a']].map(([c, hair]) => doll(camp, 0, 0, 0, c, { hair, size: 0.95 })), snow = kit.live(camp); kit.disk(snow, '#f6fbff', 1.05, 0.04, 0, 0, 0, 1, 20)
    const cap = kit.live(first, 0, 0.58, 0); for (const s of [-1, 1]) kit.box(cap, '#f6fbff', 0.5, 0.06, 0.74, s * 0.2, -0.03, 0).rotation.z = -s * 0.615
    const years = ['1905', '1910', 'AUTUMN', 'SUMMER', '1920'].map((y) => { const g = kit.live(camp, 0.95, 0, 0.55); kit.rod(g, '#8a6a4a', [0, 0, -0.02], [0, 0.3, -0.02], 0.02); kit.sign(g, y, 0.24, 0, 0.42, 0.02, { bg: '#fff6df', ink: '#7a3f35' }); return g })
    act('cabins', first, {
      seconds: 12.5,
      cues: [[0.3, () => sound.hiss({ from: 700, to: 1600, dur: 0.4, vol: 0.12 })], [0.9, () => sound.tune('67 71 74', { bpm: 220, voice: 'wood', vol: 0.12 })], ...[2.7, 3, 3.3, 3.6, 3.9, 4.2, 7.5, 7.7, 7.9, 8.1, 8.3, 8.5].map((s, i): Cue => [s, () => sound.note(52 + (i % 6) * 2, { voice: 'wood', dur: 0.12, vol: 0.2 })]), [5.2, () => sound.glide(700, 300, { dur: 0.9, vol: 0.06 })], [6.1, () => sound.hiss({ from: 3200, to: 1800, dur: 0.9, vol: 0.06 })], [9.7, () => sound.hiss({ from: 3200, to: 1800, dur: 1, vol: 0.06 })], [10.7, () => { sound.tune('60:.5 64:.5 67:.5 72:2', { bpm: 230, voice: 'brass', vol: 0.09 }); sparks.burst(spot(first, 0, 0.8, 0), { n: 26, colors: ['#ffffff', '#ffd76a', RED] }) }]],
      play(t) {
        // A tent; a cabin, taken down in autumn; the cabin again; and then it snows and nobody takes it down.
        const now = t === 0; canvas.visible = !now && t < 2.6; canvas.scale.set(1, Math.max(0.02, pop(part(t, 0.3, 0.8)) * (1 - ramp(t, 2.2, 2.6))), 1)
        parts.forEach(({ g, home, roll }, i) => {
          const a = 2.6 + i * 0.3, b = 5.1 + (5 - i) * 0.13, c = 7.4 + i * 0.2, k = now ? 1 : t < 5 ? part(t, a, a + 0.35) : t < 7.3 ? 1 - part(t, b, b + 0.3) : part(t, c, c + 0.3), flat = 1 - pop(k)
          g.visible = k > 0.001; g.position.set(lerp(home.x, -1, flat), home.y + 0.9 * 4 * k * (1 - k) * 0.5, lerp(home.z, 0.1 + i * 0.05, flat)); g.rotation.set(-1.4 * flat, 0, roll * Math.min(1, k))
        })
        const winter = Math.max(hold(t, 6.1, 6.7, 6.9, 7.4), hold(t, 9.6, 10.2, 11.4, 12.2)); snow.visible = winter > 0.01; snow.scale.set(Math.max(0.01, winter), 1, Math.max(0.01, winter)); cap.visible = t > 9.6 && t < 12.2; cap.scale.y = Math.max(0.01, winter)
        years.forEach((y, i) => { const a = [0.5, 2.7, 5, 7.3, 9.6][i], b = [2.5, 4.9, 7.2, 9.5, 11.9][i]; show(y, pop(part(t, a, a + 0.25)) * (t > a ? 1 : 0) * (1 - ramp(t, b - 0.15, b))) })
        pals.forEach((p, i) => { const s = i ? 1 : -1, busy = Math.max(hold(t, 2.6, 2.7, 4.3, 4.4), hold(t, 5, 5.1, 6, 6.1), hold(t, 7.4, 7.5, 8.7, 8.8)), away = hold(t, 6, 6.4, 7, 7.3); show(p, hold(t, 0.1, 0.4, 11.8, 12.3) * (1 - away), 0.95); p.position.set(s * (0.72 - (i ? 0.1 : 0)) - 0.1, 0.12 * Math.abs(Math.sin(t * 9 + i)) * Math.max(busy, hold(t, 10.7, 10.8, 11.7, 11.8)), 0.62 + 0.1 * i); p.rotation.y = lerp(s * -0.4, Math.PI + s * 0.6, busy) + 0.5 * s * hold(t, 9.7, 10, 10.5, 10.7) })
      },
      focus: 0.22, look: [0, 0.45, 0.2],
    })

    // ---------- the blue cabin ----------
    const corner = stage(51, -20), rebel = kit.live(corner, 0, 0, -0.1), coats = ['#3f8fd0', YELLOW, GREEN, RED].map((c) => { const g = kit.live(rebel); cabin(g, c, 0, 0.05, 0, 0, 1.45); return g })
    kit.box(rebel, '#b58d5e', 0.75, 0.05, 0.95, 0, 0, 0.12)
    const painter = kit.person(corner, 0.62, 0, 0.35, { coat: '#f4f1e8', trousers: '#f4f1e8', hair: '#d9b56a', size: 1.05, turn: -2 }), brush = kit.live(painter.armR, 0.025, -0.15, 0); kit.rod(brush, '#7a5a42', [0, 0.03, 0], [0, -0.14, 0.03], 0.013); const tips = ['#3f8fd0', YELLOW, GREEN, RED].map((c) => { const g = kit.live(brush, 0, -0.18, 0.04); kit.box(g, c, 0.09, 0.07, 0.04); return g })
    kit.disk(painter.head, '#e4553d', 0.13, 0.02, 0, 0.12, 0); kit.disk(painter.head, '#e4553d', 0.08, 0.06, 0, 0.13, 0)
    const pot = kit.group(corner, 0.85, 0, 0.62); kit.disk(pot, '#9aa4ae', 0.08, 0.13); kit.disk(pot, '#3f8fd0', 0.07, 0.01, 0, 0.13, 0)
    const boss = kit.person(corner, -0.9, 0, 0.75, { coat: '#2f3a50', trousers: '#2f3a50', hair: '#8a8580', size: 1.1, turn: 1 }), chart = kit.live(boss.armR, 0.03, -0.16, 0.03); kit.box(chart, '#ffffff', 0.2, 0.26, 0.015, 0, -0.1, 0); [RED, YELLOW, GREEN].forEach((c, i) => kit.box(chart, c, 0.15, 0.06, 0.02, 0, 0.07 - i * 0.08, 0.003))
    const crowd = [['#d8573c', -0.55, 1.2], ['#6f9e5b', -0.15, 1.35], ['#8a5a9e', 0.3, 1.3]].map(([c, x, z], i) => doll(corner, x as number, 0, z as number, c as string, { size: 0.85, hair: ['#e0b04a', '#8a8580', '#2b2028'][i] })), gasp = kit.live(corner, -0.15, 0.75, 1.3); kit.box(gasp, '#e4553d', 0.07, 0.22, 0.05, 0, 0.1); kit.ball(gasp, '#e4553d', 0.045, 0, 0.02, 0)
    const stamp = kit.live(corner, 0, 1, 0.25); kit.disk(stamp, '#3f9a5b', 0.24, 0.05, 0, 0, 0).rotation.x = Math.PI / 2; kit.rod(stamp, '#ffffff', [-0.11, 0.01, 0.06], [-0.03, -0.09, 0.06], 0.025); kit.rod(stamp, '#ffffff', [-0.03, -0.09, 0.06], [0.13, 0.11, 0.06], 0.025)
    secret('blue', rebel, {
      seconds: 10,
      cues: [...[0.4, 0.8].map((s): Cue => [s, () => sound.hiss({ from: 1500, to: 700, dur: 0.3, vol: 0.12 })]), [1.6, () => sound.tune('72:.5 71:.5 70:.5 69:1.5', { bpm: 260, voice: 'brass', vol: 0.08 })], [3.2, () => sound.tune('48:.5 52:.5 48:.5 52:.5', { bpm: 240, voice: 'wood', vol: 0.16 })], ...[5, 5.9, 6.8].map((s, i): Cue => [s, () => { sound.note(64 + i * 4, { voice: 'wood', vol: 0.18 }); sound.hiss({ from: 1600, to: 600, dur: 0.35, vol: 0.14 }); sparks.burst(spot(rebel, 0, 0.6, 0.4), { n: 24, colors: [[YELLOW, GREEN, RED][i], '#ffffff'], up: 1.4 }) }]), [7.7, () => { sound.note(43, { voice: 'wood', vol: 0.4 }); sound.tune('72:.5 76:.5 79', { bpm: 260, delay: 0.1 }) }]],
      play(t) {
        const c = t < 5 ? 0 : t < 5.9 ? 1 : t < 6.8 ? 2 : t < 9.8 ? 3 : 0; coats.forEach((g, i) => (g.visible = i === c)); tips.forEach((g, i) => (g.visible = i === c)); rebel.scale.y = 1 + 0.12 * (boing(t, 5, 18, 6) + boing(t, 5.9, 18, 6) + boing(t, 6.8, 18, 6))
        const paint = Math.max(hold(t, 0.1, 0.3, 1.4, 1.6), hold(t, 4.8, 5, 7.1, 7.3)); painter.armR.rotation.x = -1.7 * paint; painter.armR.rotation.z = 0.5 * Math.sin(t * 15) * paint; painter.g.rotation.y = lerp(-2, 0.1, hold(t, 1.7, 2, 4.4, 4.8) + hold(t, 7.4, 7.6, 9.4, 9.9)); painter.head.rotation.x = 0.4 * hold(t, 3.4, 3.7, 4.4, 4.7); painter.armL.rotation.z = painter.armL.rotation.x = 0; painter.g.position.y = 0.15 * Math.abs(Math.sin(t * 8)) * hold(t, 7.9, 8, 9, 9.1)
        crowd.forEach((g, i) => { show(g, hold(t, 1.2 + i * 0.15, 1.5 + i * 0.15, 9, 9.4), 0.85); g.rotation.y = lerp(0.2 * i, Math.PI + 0.3 - 0.2 * i, ramp(t, 1.7, 1.9)); g.position.y = 0.16 * hop(t, 1.7, 2) + 0.14 * Math.abs(Math.sin(t * 8 + i)) * hold(t, 7.8, 7.9, 8.9, 9) })
        show(gasp, pop(part(t, 1.7, 1.9)) * (t > 1.7 ? 1 : 0) * (1 - ramp(t, 2.8, 3)))
        show(boss.g, hold(t, 2.6, 2.9, 9, 9.4), 1.1); boss.g.position.set(lerp(-1.6, -0.55, ramp(t, 2.8, 4)), 0, 0.75); boss.walk(t * 10, t < 4 ? 0.6 : 0); boss.g.rotation.y = lerp(1.4, 0.6, ramp(t, 3.8, 4.1)); boss.armR.rotation.x = -1.5 * hold(t, 3.9, 4.2, 8, 8.4) + (t < 3.9 ? boss.armR.rotation.x : 0); boss.head.rotation.x = 0.3 * hop(t, 7.6, 8)
        show(stamp, pop(part(t, 7.6, 7.85)) * (t > 7.6 ? 1 : 0) * (1 - ramp(t, 9.1, 9.4)))
      },
      idle(t) { painter.armR.rotation.x = -1.7; painter.armR.rotation.z = 0.35 * Math.sin(t * 3.2) },
      focus: 0.2, look: [0, 0.45, 0.5], photo: 4.4,
    })

    // ---------- the line through the map ----------
    const mark = stage(80, -20), pillar = kit.live(mark, 0, 0, 0)
    kit.box(pillar, '#8f8c86', 0.26, 0.08, 0.26); kit.box(pillar, '#a9a59d', 0.15, 0.55, 0.15, 0, 0.08); kit.cone(pillar, '#a9a59d', 0.12, 0.14, 0, 0.63, 0, 4).rotation.y = Math.PI / 4; kit.box(pillar, '#6f6b65', 0.02, 0.34, 0.01, 0, 0.18, 0.078)
    const [PX, PZ] = on(80, -20), gold = kit.lit('#ffd23f'), line = kit.live(root, PX, 0, PZ), up1 = kit.live(line), down1 = kit.live(line), half = Math.sqrt(WIDE ** 2 - (PX - OUT[0]) ** 2), rimN = half + PZ - OUT[1], rimS = half + OUT[1] - PZ
    kit.box(up1, gold, 0.07, 0.03, 1, 0, 0, -0.5); kit.box(down1, gold, 0.07, 0.03, 1, 0, 0, 0.5)
    const zero = kit.live(mark, 0, 1.15, 0); kit.sign(zero, '0°', 0.5, 0, 0, 0.02, { bg: '#ffe9a8', ink: '#6b3f12' })
    const prof = kit.person(mark, 0.5, 0, 0.12, { coat: '#3a3f55', trousers: '#6b6f78', hair: '#a8a29a', size: 1.05, turn: -1.4 }); kit.disk(prof.head, '#22252f', 0.12, 0.02, 0, 0.12, 0); kit.disk(prof.head, '#22252f', 0.085, 0.16, 0, 0.13, 0)
    const scope = kit.live(mark, 0.24, 0.32, 0.3); kit.rod(scope, '#e2b04a', [-0.16, 0.07, 0], [0.12, -0.01, 0], 0.03); kit.rod(scope, '#6b4a35', [0, 0, 0], [0.08, -0.32, 0.06], 0.012); kit.rod(scope, '#6b4a35', [0, 0, 0], [-0.08, -0.32, 0.06], 0.012); kit.rod(scope, '#6b4a35', [0, 0, 0], [0, -0.32, -0.1], 0.012)
    secret('meridian', pillar, {
      seconds: 9,
      cues: [[0.4, () => sound.tune('60 r 60 r 60', { bpm: 170, voice: 'wood', vol: 0.12 })], [2, () => sound.note(84, { voice: 'bell', dur: 1.6, vol: 0.14 })], [2.2, () => { sound.glide(400, 1800, { dur: 1.7, vol: 0.06 }); sound.glide(400, 130, { dur: 1.7, vol: 0.08 }) }], [4.2, () => { sound.tune('67 72 76 79:2', { bpm: 220, voice: 'brass', vol: 0.09 }); sparks.burst(spot(pillar, 0, 1, 0), { n: 30, colors: ['#ffd23f', '#fff3c4'] }) }]],
      play(t) {
        const go = Math.max(0.001, ramp(t, 2.1, 4)), y = 1.15, off = 1 - ramp(t, 7.4, 8.4); line.visible = t > 2.05 && t < 8.4; line.position.y = y; up1.scale.set(off || 0.01, 1, go * (rimN - 0.1)); down1.scale.set(off || 0.01, 1, go * (rimS - 0.1))
        show(zero, pop(part(t, 4.1, 4.5)) * (t > 4.1 ? 1 : 0) * (1 - ramp(t, 7.6, 8)), 1); zero.position.y = 1.55
        show(prof.g, hold(t, 0.1, 0.4, 8.2, 8.7), 1.05); show(scope, hold(t, 0.1, 0.4, 8.2, 8.7)); prof.g.rotation.y = lerp(-1.4, 0.2, ramp(t, 4.1, 4.5)); prof.head.rotation.x = 0.25 * (1 - ramp(t, 2, 2.3)); prof.armR.rotation.x = -1.3 * (1 - ramp(t, 4, 4.3)); prof.armL.rotation.z = -2.5 * hold(t, 4.2, 4.5, 6.6, 7); prof.armR.rotation.z = 2.5 * hold(t, 4.2, 4.5, 6.6, 7); prof.g.position.y = 0.12 * Math.abs(Math.sin(t * 7)) * hold(t, 4.3, 4.4, 5.8, 5.9)
      },
      focus: 0.34, look: [0, 0.6, 0.4], photo: 5,
    })

    // ---------- the airport ----------
    const [HX, HZ] = on(-17, -26), apron = kit.group(root, HX, up(HX, HZ), HZ); apron.rotation.y = -2.75 // the doors face north, to the water
    const shed = kit.group(apron); kit.cut(shed, '#9fb0a8', [[-0.72, 0], [0.72, 0], [0.72, 0.5], [0.4, 0.74], [-0.4, 0.74], [-0.72, 0.5]], 1.1); kit.box(shed, '#6f7f7a', 0.86, 0.05, 1.18, 0, 0.73); for (const s of [-1, 1]) { kit.box(shed, '#6f7f7a', 0.46, 0.05, 1.18, s * 0.56, 0.6).rotation.z = -s * 0.64; for (let i = 0; i < 3; i++) kit.box(shed, kit.window, 0.03, 0.16, 0.2, s * 0.72, 0.22, -0.34 + i * 0.34) }
    kit.box(shed, '#43504e', 1.1, 0.48, 0.03, 0, 0, 0.55); for (let i = 0; i < 4; i++) kit.box(shed, '#c9d3cc', 0.02, 0.48, 0.04, -0.42 + i * 0.28, 0, 0.555)
    const back = kit.group(shed, 0, 0, -0.56); back.rotation.y = Math.PI; kit.sign(back, 'OSLO', 0.3, 0, 0.42, 0.01, { bg: '#f7f3e8', ink: '#22466b' })
    kit.box(apron, '#b9b5aa', 0.9, 0.04, 0.5, 0, -0.02, 0.75); { const s = kit.box(apron, '#b9b5aa', 0.8, 0.05, 1, 0, -0.2, 1.4); s.rotation.x = 0.28 } for (const x of [-0.16, 0.16]) kit.box(apron, '#6f757e', 0.03, 0.03, 0.5, x, 0.02, 0.76)
    const plane = kit.live(root), silver = '#d3dbe0'
    { // A Dornier Wal, more or less: a boat with a wing on top, and one engine behind the other.
      kit.cut(plane, silver, [[-0.95, 0.2], [-0.5, 0.02], [0.15, -0.05], [0.7, 0], [0.88, 0.14], [0.75, 0.24], [-0.4, 0.24], [-0.95, 0.3]], 0.26); kit.box(plane, '#8a969e', 0.5, 0.06, 0.6, 0.05, 0, 0); kit.box(plane, kit.window, 0.5, 0.06, 0.27, 0.2, 0.13, 0); kit.box(plane, '#2b3440', 0.13, 0.05, 0.16, 0.62, 0.23, 0)
      kit.box(plane, silver, 0.42, 0.045, 2.1, 0.05, 0.5, 0); kit.box(plane, '#c5392c', 0.42, 0.047, 0.16, 0.05, 0.5, 0.93); kit.box(plane, '#c5392c', 0.42, 0.047, 0.16, 0.05, 0.5, -0.93); for (const s of [-1, 1]) for (const x of [-0.08, 0.18]) kit.rod(plane, '#8a969e', [x, 0.03, s * 0.28], [x, 0.5, s * 0.42], 0.014)
      kit.box(plane, '#5a656d', 0.46, 0.14, 0.14, 0.05, 0.52, 0); kit.cut(plane, silver, [[-1, 0.25], [-0.72, 0.25], [-0.82, 0.62], [-1.02, 0.62]], 0.03); kit.box(plane, silver, 0.22, 0.03, 0.62, -0.88, 0.4, 0) }
    const props = [0.31, -0.21].map((x) => { const p = kit.live(plane, x, 0.6, 0); kit.box(p, '#4a3a30', 0.02, 0.46, 0.04, 0, -0.23, 0); return p })
    const sky = new T.CatmullRomCurve3(([[-0.5, 0.03, -0.75], [-1.3, 0.03, -1.45], [-2.8, 0.06, -2.15], [-5, 0.9, -2.3], [-8, 2.6, -3.2], [-9.5, 3.7, -6.2], [-7, 4.1, -9.4], [-2, 4.1, -10.8], [3, 3.6, -9.6], [7, 2.6, -7], [7.6, 1.7, -4.7], [5.6, 0.8, -3.7], [3, 0.1, -2.9], [1.2, 0.03, -2], [0.3, 0.03, -1.25]] as P3[]).map((v) => new T.Vector3(...v)), true, 'centripetal')
    const aim = kit.live(root), shuttle = kit.boat(root, 0, 0, { len: 0.75, color: '#7a3b2a', cabin: '' }), fares = [['#d8573c', '#2b2028'], ['#e9d3a0', '#6d4630'], ['#3b5f8a', '#d9b56a']].map(([c, hair], i) => { const g = doll(shuttle, -0.2 + i * 0.17, 0.06, i % 2 ? 0.04 : -0.04, c, { hair, size: 0.7 }); kit.disk(g, '#3a3040', 0.13, 0.02, 0, 0.5, 0); kit.disk(g, '#3a3040', 0.08, 0.07, 0, 0.51, 0); return g })
    act('airport', plane, {
      seconds: 14,
      cues: [[0.2, () => sound.glide(50, 95, { dur: 1.2, type: 'sawtooth', vol: 0.08 })], [1.4, () => sound.glide(95, 170, { dur: 2, type: 'sawtooth', vol: 0.09 })], [1.6, () => sound.hiss({ from: 700, to: 2200, dur: 1.6, vol: 0.16 })], [3.4, () => sound.glide(165, 150, { dur: 5, type: 'sawtooth', vol: 0.05 })], [4, () => sound.tune('60:.5 64:.5 67 72 71:.5 67:.5 69:2', { bpm: 170, voice: 'brass', vol: 0.08 })], [9.4, () => { sound.hiss({ from: 2200, to: 400, dur: 1, vol: 0.2 }); sparks.burst([2.4, 0.15, -2.7], { n: 40, colors: ['#ffffff', '#bfe8f5'], up: 2, speed: 1.6 }) }], [10.6, () => sound.glide(130, 50, { dur: 1, type: 'sawtooth', vol: 0.07 })], [11.3, () => sound.tune('79 76', { bpm: 200 })], [12, () => sound.hiss({ from: 300, to: 500, dur: 1.4, vol: 0.1 })],
        ...[1.7, 2, 2.3, 2.6].map((s): Cue => [s, () => { const p = plane.position; sparks.burst([p.x + 0.6, 0.12, p.z], { n: 12, colors: ['#ffffff', '#bfe8f5'], up: 1.2, speed: 1.1 }) }])],
      play(t) {
        const run = part(t, 0.8, 10.8), k = run < 0.18 ? 2.6 * run * run : run > 0.86 ? 1 - 3.2 * (1 - run) ** 2 : lerp(2.6 * 0.18 ** 2, 1 - 3.2 * 0.14 ** 2, (run - 0.18) / 0.68), p = sky.getPointAt(k % 1), v = sky.getTangentAt(k % 1), w = sky.getTangentAt((k + 0.02) % 1), bank = T.MathUtils.clamp((v.x * w.z - v.z * w.x) * 3, -0.6, 0.6) * Math.min(1, p.y)
        plane.position.copy(p); plane.position.y += 0.02 * Math.sin(t * 2) * hold(t, 0, 0.3, 13.6, 14); plane.rotation.set(bank, Math.atan2(-v.z, v.x), Math.asin(T.MathUtils.clamp(v.y, -1, 1)) * 0.8, 'YZX')
        const home = ramp(t, 8.8, 10.8); aim.position.set(lerp(p.x, 1.1, home), lerp(p.y + 0.5, 0.7, home), lerp(p.z, -1.7, home))
        props.forEach((o, i) => (o.rotation.x = (i ? -1 : 1) * 60 * hold(t, 0.2, 14, 14, 14.1) * part(t, 0.2, 12)))
        const s = hold(t, 10.4, 10.8, 13.3, 13.8), sail = ramp(t, 11.7, 13.7); shuttle.visible = s > 0.01; shuttle.scale.setScalar(Math.max(0.01, 1.35 * s)); shuttle.position.set(lerp(0.5, 3.6, sail), 0.02 + 0.02 * Math.sin(t * 6), lerp(-1.5, -3.5, sail)); shuttle.rotation.y = 0.72
        fares.forEach((f, i) => { const a = 10.8 + i * 0.25, j = part(t, a, a + 0.4); show(f, j > 0 ? 1 : 0, 0.7); f.position.y = 0.06 + 0.5 * (1 - j) + 0.4 * hop(t, a, a + 0.4); f.rotation.y = -0.9 + 0.3 * Math.sin(t * 5 + i) })
      },
      idle(t) { plane.position.y = 0.03 + 0.018 * Math.sin(t * 1.3); plane.rotation.x = 0.02 * Math.sin(t * 1.1) },
      // The camera flies along, and is on the north side in time for the landing: open hangar, and everybody into the boat.
      walk: [[0, 0, 44, 0.5], [1.8, 0, 44, 0.5], [4.2, 0, 38, 0.8], [9.6, 166, 28, 0.42]],
      focus: 0.5, look: aim, photo: 12.2,
    })
    // Gressholmen Kro, the inn, with tables outside.
    { const [x, z] = on(-8, 24), g = kit.group(root, x, up(x, z), z); g.rotation.y = F; kit.house(g, '#f3e3b8', 0, 0, { w: 0.6, d: 0.75, h: 0.4, roof: '#a3553f' }); for (const s of [-1, 1]) { kit.box(g, '#a8764a', 0.24, 0.03, 0.14, s * 0.25, 0.12, 0.65); kit.box(g, '#a8764a', 0.05, 0.12, 0.05, s * 0.25, 0, 0.65); doll(g, s * 0.25, 0, 0.5, s > 0 ? '#d8573c' : '#3b7ea1', { live: false, size: 0.7 }) } }

    // ---------- the lamp in the wall ----------
    const [CX, CZ] = on(-1, -59), cape = stage(-1, -59, -0.75), light = kit.live(cape), white = '#fbf8ef'
    { kit.box(light, '#a39b8f', 0.8, 0.09, 0.62); kit.cut(light, white, [[-0.27, 0], [0.27, 0], [0.27, 0.4], [0, 0.62], [-0.27, 0.4]], 0.66, 0, 0.09).rotation.y = Math.PI / 2
      for (const s of [-1, 1]) { kit.box(light, '#a8432f', 0.76, 0.045, 0.4, 0, 0.6, s * 0.15).rotation.x = s * 0.68; kit.box(light, '#4d7f63', 0.02, 0.05, 0.6, s * 0.34, 0.47, 0) }
      for (const x of [-0.18, 0.05]) { kit.box(light, '#4d7f63', 0.14, 0.18, 0.02, x, 0.19, 0.275); kit.box(light, kit.window, 0.1, 0.14, 0.035, x, 0.21, 0.275) }
      kit.box(light, white, 0.2, 0.34, 0.2, -0.05, 0.66); kit.cone(light, '#a8432f', 0.18, 0.18, -0.05, 1, 0, 4).rotation.y = Math.PI / 4 // the tower with the fog bell
      kit.disk(light, white, 0.13, 0.36, 0.36, 0.09, 0.27); kit.disk(light, kit.glow('#ff5a4a', '#ffd9cf'), 0.11, 0.13, 0.36, 0.45, 0.27); kit.cone(light, '#c5392c', 0.16, 0.13, 0.36, 0.58, 0.27) }
    kit.halo(light, '#ff6a50', 1.5, 0.36, 0.5, 0.35, { strength: 0.55 })
    const ember = kit.live(light, 0.36, 0.52, 0.27); kit.ball(ember, kit.lit('#ff4a3a'), 0.125); kit.halo(ember, '#ff5a40', 2.6, 0, 0, 0.1, { always: true, strength: 0.7 })
    const keeper = doll(cape, 0.02, 0, 0.52, '#5a4a7a', { dress: true, hair: '#b8b0a4', size: 0.9 }), coins = [0, 1, 2, 3].map((i) => { const c = kit.live(cape, -0.3 + i * 0.2, 1, 0.5); kit.disk(c, '#dfe6ea', 0.08, 0.025, 0, 0, 0, 0.08, 16).rotation.x = Math.PI / 2; return c })
    const mist = [...Array(7)].map((_, i) => kit.cloud(root, 0, 0, 0, 0.9 + 0.3 * dice(i, 3), '#eef3f5')), brig = kit.live(root); { kit.cut(brig, '#4a3426', [[-0.62, 0.22], [-0.5, -0.08], [0.45, -0.08], [0.72, 0.26], [0.4, 0.16], [-0.35, 0.16]], 0.3); for (const [x, h] of [[0.28, 1], [-0.2, 1.1]]) { kit.rod(brig, '#8a6a4a', [x, 0.1, 0], [x, h, 0], 0.018); for (const [y, w] of [[0.3, 0.52], [0.66, 0.4]]) { const s = kit.box(brig, '#f1e6cc', 0.03, 0.3, w, x + 0.03, y, 0); s.rotation.z = 0.05 } } kit.rod(brig, '#8a6a4a', [0.65, 0.22, 0], [1, 0.36, 0], 0.014) }
    act('lamp', light, {
      seconds: 11,
      cues: [[0.2, () => sound.hiss({ from: 300, to: 220, dur: 2.6, vol: 0.12 })], ...[1.2, 2.2].map((s): Cue => [s, () => sound.note(76, { voice: 'bell', dur: 0.9, vol: 0.1 })]), [2.4, () => sound.note(41, { voice: 'brass', dur: 0.8, vol: 0.1 })], [3.4, () => { sound.hiss({ from: 1800, to: 3000, dur: 0.25, vol: 0.12 }); sound.tune('64:.5 67:.5 72', { bpm: 230, voice: 'glass' }) }], [5.4, () => sound.tune('55 60 64 67:2', { bpm: 160, voice: 'organ', vol: 0.08 })], ...[8, 8.25, 8.5, 8.75].map((s, i): Cue => [s, () => sound.note(84 + i * 2, { voice: 'bell', dur: 0.35, vol: 0.12 })])],
      play(t) {
        const fog = hold(t, 0.1, 1, 5.6, 7.2), lit = hold(t, 3.4, 3.7, 10, 10.6)
        mist.forEach((c, i) => { c.visible = fog > 0.01; c.scale.setScalar(Math.max(0.01, fog) * (0.9 + 0.3 * dice(i, 3))); c.position.set(CX - 4.2 + (i % 4) * 1.25 + 0.3 * Math.sin(t * 0.6 + i), 0.45 + 0.25 * dice(i, 1), CZ + 3.9 - Math.floor(i / 4) * 1.7 - (i % 4) * 0.45) })
        ember.visible = lit > 0.01; ember.scale.setScalar(Math.max(0.01, lit * (1 + 0.06 * Math.sin(t * 20))))
        // Lost, lost, lost: and then straight home.
        const go = ramp(t, 0.6, 7.4), lost = hold(t, 0.8, 1.2, 3.4, 4.2); show(brig, hold(t, 0.3, 0.7, 10, 10.6)); const x = CX + lerp(-4.9, -1.95, go) + 0.4 * Math.sin(t * 2.2) * lost, z = CZ + lerp(5.3, 1, go); brig.position.set(x, 0.05 + 0.03 * Math.sin(t * 2), z); brig.rotation.set(0.05 * Math.sin(t * 1.8), 1 + 0.75 * Math.sin(t * 2.2 + 1) * lost, 0.03 * Math.sin(t * 2.3))
        show(keeper, hold(t, 2.8, 3.1, 10, 10.5), 0.9); keeper.position.y = 0.1 * Math.abs(Math.sin(t * 7)) * hold(t, 7.7, 7.9, 9.2, 9.3); keeper.rotation.y = 0.3 * Math.sin(t * 2)
        coins.forEach((c, i) => { const a = 7.9 + i * 0.25, k = part(t, a, a + 0.45); show(c, k > 0 ? 1 - ramp(t, 9.8, 10.2) : 0); c.position.y = lerp(1.5, 0.72, k * k) + 0.12 * hop(t, a + 0.45, a + 0.7); c.rotation.y = t * 5 + i })
      },
      focus: 0.3, look: [-0.9, 0.5, 1],
    })

    // ---------- the rabbits ----------
    const heath = stage(-52, -44), patch = kit.live(heath), bald = kit.live(patch), lush = kit.live(patch)
    kit.disk(bald, '#c2a673', 0.85, 0.03, 0, 0, 0, 0.8, 20); kit.disk(lush, '#7fb457', 0.86, 0.035, 0, 0, 0, 0.82, 20)
    const tufts = [...Array(16)].map((_, i) => { const a = i * 2.4, r = 0.2 + 0.55 * Math.sqrt(i / 16), g = kit.live(patch, Math.cos(a) * r, 0.02, Math.sin(a) * r * 0.9); for (const s of [-1, 0, 1]) kit.cone(g, s ? '#8cc257' : '#6da044', 0.03, 0.17, s * 0.035, 0, 0, 5).rotation.z = -s * 0.3; if (i % 2 === 0) kit.ball(g, ['#d8486a', '#f3d34a', '#8f6ac0', '#ffffff'][(i / 2) % 4], 0.035, 0, 0.19, 0); return { g, r, a } })
    const bunny = (c: string) => { const g = kit.live(heath); kit.ball(g, c, 0.11, 0, 0.1, 0, 0.09, 0.08); const h = kit.live(g, 0.1, 0.15, 0); kit.ball(h, c, 0.06, 0.02, 0.02, 0, 0.055, 0.05); for (const s of [-1, 1]) { kit.ball(h, c, 0.02, -0.01, 0.11, s * 0.028, 0.065, 0.015); kit.ball(h, '#1f1a22', 0.01, 0.06, 0.035, s * 0.035) } kit.ball(g, '#ffffff', 0.04, -0.12, 0.11, 0); return Object.assign(g, { h }) }
    const pack = [...Array(14)].map((_, i) => bunny(['#a98a66', '#8f8378', '#d9c7a8', '#5f544c'][i % 4])), den = pack.map((_, i): P2 => (i === 0 ? [-0.25, 0.42] : [0.72 * Math.cos(i * 2.05) * (0.5 + 0.5 * dice(i, 2)), 0.6 * Math.sin(i * 2.05) * (0.5 + 0.5 * dice(i, 2)) + 0.1]))
    const born = pack.map((_, i) => (i === 0 ? 0 : i < 2 ? 0.7 : i < 4 ? 1.6 : i < 8 ? 2.5 : 3.4) + (i % 4) * 0.08)
    const ranger = kit.person(heath, 0, 0, 0, { coat: '#4f7a4a', trousers: '#6b5a44', size: 1.05 }), crate = kit.live(heath); for (const y of [0, 0.13, 0.26]) kit.box(crate, '#b58d5e', 0.4, 0.05, 0.3, 0, y); for (const x of [-0.18, 0.18]) for (const z of [-0.13, 0.13]) kit.box(crate, '#8a6644', 0.04, 0.31, 0.04, x, 0, z)
    secret('rabbits', patch, {
      seconds: 11,
      cues: [[0.2, () => sound.tune('72:.25 74:.25 72:.25', { bpm: 200, voice: 'wood', vol: 0.12 })], ...[0.7, 1.6, 2.5, 3.4].map((s, i): Cue => [s, () => sound.tune(['76', '76:.5 79:.5', '76:.25 79:.25 83:.25 84:.25', '76:.2 79:.2 83:.2 84:.2 88:.2 91:.2'][i], { bpm: 200, voice: 'glass', vol: 0.1 })]), ...[1.2, 2, 2.9, 3.7, 4.1, 4.5].map((s): Cue => [s, () => sound.hiss({ from: 2600, to: 1500, dur: 0.12, vol: 0.12 })]), [5.4, () => sound.tune('55:.5 53:.5 52', { bpm: 170, voice: 'brass', vol: 0.08 })], ...[6.6, 7, 7.4, 7.8].map((s): Cue => [s, () => sound.glide(500, 1000, { dur: 0.14, vol: 0.06 })]), [8.7, () => { sound.tune('67:.5 71:.5 74:.5 79:2', { bpm: 210, voice: 'glass' }); sparks.burst(spot(heath, 0, 0.2, 0), { n: 26, colors: ['#8cc257', '#f3d34a', '#d8486a'], up: 1.4 }) }]],
      play(t) {
        const eaten = ramp(t, 1.4, 5) * (1 - ramp(t, 8.5, 9.4)); lush.scale.set(Math.max(0.01, 1 - eaten), 1, Math.max(0.01, 1 - eaten)); lush.visible = eaten < 0.99; bald.visible = eaten > 0.01
        tufts.forEach(({ g, r }) => g.scale.setScalar(Math.max(0.01, 1 - ramp(eaten, 1 - r * 1.2 - 0.15, 1.08 - r * 1.2))))
        pack.forEach((b, i) => {
          const out = 6.4 + i * 0.12, k = i ? pop(part(t, born[i], born[i] + 0.3)) * (t > born[i] ? 1 : 0) : 1, leave = part(t, out, out + 0.45), home = i ? 1 : ramp(t, 10.3, 10.8), gone = leave < 1 ? 1 : i ? 0 : home; show(b, Math.min(k * gone, 1.2), (i === 0 ? 1.35 : 1.05) * (t > 10.2 || !i ? 1 : 1))
          const [x, z] = den[i], j = i || t < 10 ? leave : 0; b.position.set(lerp(x, 1.15, j), 0.03 + 0.09 * Math.abs(Math.sin(t * 5 + i * 1.7)) * (t > 0 && t < 6.4 ? 1 : 0) + 0.7 * hop(j, 0, 1) + 0.12 * j, lerp(z, 0.45, j)); b.rotation.y = i * 2.4 + (t > 0 ? 0.6 * Math.sin(t * 1.3 + i) : 0); b.h.rotation.z = t > 0 ? -0.5 * Math.abs(Math.sin(t * 9 + i)) : -0.5
        })
        const in_ = hold(t, 5, 5.3, 9.8, 10.3); show(ranger.g, in_, 1.05); ranger.g.position.set(lerp(1.9, 0.85, ramp(t, 5, 6)), 0, 0.75); ranger.g.rotation.y = lerp(-1.5, -0.4, ramp(t, 6, 6.3)); ranger.walk(t * 10, t < 6 ? 0.6 : 0); ranger.armR.rotation.z = 2.3 * hold(t, 6.2, 6.4, 8, 8.3); ranger.armL.rotation.z = -0.4
        show(crate, in_); crate.position.set(1.15, 0, 0.45)
      },
      idle(t) { const b = pack[0]; b.h.rotation.z = -0.45 - 0.25 * Math.sin(t * 8) * (Math.sin(t * 0.7) > 0 ? 1 : 0); b.position.y = 0.03 + 0.16 * Math.max(0, Math.sin(t * 1.4)) ** 12 },
      focus: 0.17, look: [0.1, 0.35, 0.1], photo: 4.4,
    })

    // ---------- the signal mast ----------
    const knoll = stage(52, -252), mast = kit.live(knoll), wood = '#7a5a42'
    kit.rod(mast, wood, [0, 0, 0], [0, 2, 0], 0.035); for (const s of [-1, 1]) kit.rod(mast, '#8d8270', [0, 1.5, 0], [s * 0.55, 0, -0.2], 0.008); for (const x of [-0.4, 0.4]) kit.rod(mast, wood, [x, 0.7, 0], [x, 1.85, 0], 0.022); for (const y of [0.72, 1.28, 1.84]) kit.rod(mast, wood, [-0.42, y, 0], [0.42, y, 0], 0.022)
    const flaps = [0, 1, 2, 3].map((i) => { const f = kit.live(mast, i % 2 ? 0.21 : -0.21, i < 2 ? 1.56 : 1, 0); kit.box(f, '#22252f', 0.3, 0.42, 0.03, 0, -0.21, 0); kit.box(f, '#f4ead0', 0.12, 0.12, 0.035, 0, -0.06, 0); return f })
    kit.box(knoll, '#a07a52', 0.42, 0.34, 0.34, 0.75, 0, -0.35); kit.cut(knoll, '#5a4a4a', [[-0.26, 0], [0.26, 0], [0, 0.2]], 0.42, 0.75, 0.34, -0.35)
    const guard = kit.person(knoll, 0.42, 0, 0.35, { coat: '#b8323a', trousers: '#f1ead9', hair: '#6d4630', size: 1.1, turn: -0.4 }); kit.disk(guard.head, '#22252f', 0.09, 0.17, 0, 0.11, 0); kit.box(guard.head, '#e2b04a', 0.05, 0.06, 0.02, 0, 0.16, 0.09); const tube = kit.live(guard.armR, 0.03, -0.16, 0); kit.rod(tube, '#e2b04a', [0, 0.02, 0], [0, -0.24, 0], 0.022)
    const four = kit.live(knoll, -0.75, 0.75, 0.35); kit.sign(four, '4', 0.55, 0, 0, 0.02, { bg: '#fff6df', ink: '#b8323a' }); kit.box(four, '#7a5a42', 0.72, 0.6, 0.02, 0, -0.3, 0)
    const [NX, NZ] = on(52, -252), fleet = [0, 1, 2].map((i) => { const g = kit.live(root); kit.cut(g, '#33292a', [[-0.5, 0.2], [-0.42, -0.06], [0.4, -0.06], [0.6, 0.22], [0.3, 0.14], [-0.3, 0.14]], 0.24); kit.box(g, '#e8d9b0', 0.8, 0.04, 0.25, 0, 0.05, 0); for (const [x, h] of [[0.3, 0.8], [0, 0.95], [-0.28, 0.75]]) { kit.rod(g, '#6b4a35', [x, 0.1, 0], [x, h, 0], 0.014); for (const [y, w] of [[0.24, 0.42], [0.52, 0.32]]) kit.box(g, '#f4efe2', 0.025, 0.24, w, x + 0.02, y * (h / 0.85), 0) } g.scale.setScalar(1 - i * 0.1); return g })
    secret('telegraph', mast, {
      seconds: 10,
      cues: [[0.5, () => sound.tune('60:.5 r:.5 60:.5', { bpm: 200, voice: 'wood', vol: 0.12 })], [1.6, () => sound.tune('43 42 41:2', { bpm: 150, voice: 'brass', vol: 0.1 })], ...[3, 3.35, 3.7, 4.05, 4.6, 4.95].map((s, i): Cue => [s, () => { sound.note(i % 2 ? 55 : 50, { voice: 'wood', dur: 0.12, vol: 0.26 }); sound.hiss({ from: 1800, to: 900, dur: 0.08, vol: 0.14 }) }]), [5.3, () => sound.tune('67:.5 67:.5 67:.5 64:2', { bpm: 210, voice: 'brass', vol: 0.11 })], [7.2, () => sound.tune('60:.3 60:.3 60:.3 60:.3 60:.3 60:.3', { bpm: 160, voice: 'wood', vol: 0.16 })]],
      play(t) {
        // The shutters clap up and down, and end in the pattern for 4.
        flaps.forEach((f, i) => { const a = 3 + i * 0.35; f.rotation.x = -1.5 * (i === 2 ? hold(t, a, a + 0.2, a + 0.9, a + 1.1) + hold(t, 4.95, 5.15, 8.6, 9) : hold(t, a, a + 0.2, i === 1 ? 8.6 : a + 1.2, i === 1 ? 9 : a + 1.4)) })
        const sail = ramp(t, 0.8, 7), away = ramp(t, 8.2, 9.6); fleet.forEach((g, i) => { show(g, hold(t, 0.6 + i * 0.3, 1.1 + i * 0.3, 8.8, 9.5), 1 - i * 0.1); g.position.set(NX - 4.6 + i * 0.35 + 1.4 * sail - 1.6 * away, 0.04 + 0.03 * Math.sin(t * 2 + i), NZ + 4.6 + i * 1.05 - 0.5 * sail); g.rotation.set(0.04 * Math.sin(t * 1.7 + i), 0.35, 0) })
        const look = hold(t, 0.4, 0.7, 2.4, 2.7); guard.armR.rotation.x = -1.6 * look; guard.g.rotation.y = lerp(-0.4, -1.1, look) + 2.4 * hold(t, 2.7, 3, 4.9, 5.2); guard.armL.rotation.z = -2.6 * hold(t, 5.3, 5.5, 8, 8.3); guard.g.position.y = 0.14 * Math.abs(Math.sin(t * 9)) * hold(t, 5.4, 5.5, 7.9, 8); guard.head.rotation.x = -0.3 * hold(t, 2.8, 3, 4.9, 5.1); guard.armR.rotation.z = 0
        show(four, pop(part(t, 5.2, 5.5)) * (t > 5.2 ? 1 : 0) * (1 - ramp(t, 8.4, 8.8)))
      },
      idle(t) { flaps[3].rotation.x = -0.35 * Math.max(0, Math.sin(t * 0.9)) ** 4 },
      focus: 0.28, look: [-0.7, 0.9, 1], photo: 6,
    })

    // ---------- beds in the sun ----------
    const lawn = stage(35, 172), villa = kit.group(lawn, 0.1, 0, -0.55)
    kit.house(villa, '#f6efdc', 0, 0, { w: 0.85, d: 0.7, h: 0.62, floors: 2, roof: '#7a4a3a' }); kit.box(villa, '#ffffff', 0.9, 0.04, 0.24, 0, 0.3, 0.46); for (const x of [-0.42, 0, 0.42]) kit.box(villa, '#ffffff', 0.03, 0.3, 0.03, x, 0, 0.56)
    const ward = kit.live(lawn), cots = [0, 1, 2, 3].map((i) => {
      const g = kit.live(ward), b = kit.live(g), steel = '#e9eef0'; for (const x of [-0.12, 0.12]) for (const z of [-0.24, 0.24]) { kit.box(g, steel, 0.02, z < 0 ? 0.32 : 0.24, 0.02, x, 0, z); kit.ball(g, '#4a4f58', 0.025, x, 0.02, z) } for (const z of [-0.24, 0.24]) kit.box(g, steel, 0.26, 0.02, 0.02, 0, z < 0 ? 0.3 : 0.22, z); kit.box(g, '#ffffff', 0.25, 0.06, 0.48, 0, 0.13, 0)
      const kid = kit.live(b, 0, 0.19, -0.08); kit.ball(kid, '#f3cdb0', 0.07, 0, 0.05, -0.08); kit.ball(kid, ['#d9b56a', '#6d4630', '#2b2028', '#b8743c'][i], 0.074, 0, 0.065, -0.095, 0.06); kit.box(kid, '#ffffff', 0.13, 0.05, 0.14, 0, 0, 0.04); for (const s of [-1, 1]) kit.ball(kid, '#241d2b', 0.01, s * 0.027, 0.085, -0.02); kit.box(b, ['#c96a5a', '#6a9ac0', '#d9b04a', '#7fae6a'][i], 0.26, 0.05, 0.3, 0, 0.185, 0.09)
      return { g, kid }
    })
    const nurse = kit.person(lawn, 0, 0, 0, { coat: '#6a8ab0', trousers: '#ffffff', hair: '#ffffff', size: 1.05 }); kit.box(nurse.g, '#ffffff', 0.13, 0.2, 0.02, 0, 0.12, 0.1)
    const sun = kit.live(lawn, 0.2, 1.75, -0.4); kit.ball(sun, kit.lit('#ffd84a'), 0.2); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; kit.rod(sun, kit.lit('#ffd84a'), [Math.cos(a) * 0.27, Math.sin(a) * 0.27, 0], [Math.cos(a) * 0.37, Math.sin(a) * 0.37, 0], 0.018) } kit.halo(sun, '#ffd76a', 2.2, 0, 0, 0, { always: true, strength: 0.5 })
    const pages = [...Array(6)].map(() => { const p = kit.live(lawn); kit.box(p, '#fffdf4', 0.13, 0.17, 0.01); for (let i = 0; i < 4; i++) kit.box(p, '#6b7a90', 0.09, 0.01, 0.012, 0, 0.03 + i * 0.032, 0); return p })
    secret('beds', ward, {
      seconds: 11,
      cues: [[0.2, () => sound.tune('67 71 74 79', { bpm: 170, voice: 'glass', vol: 0.09 })], ...[0.8, 1.3, 1.8, 2.3].map((s): Cue => [s, () => sound.hiss({ from: 900, to: 1200, dur: 0.4, vol: 0.05 })]), [3, () => sound.tune('60:.5 64:.5 67:.5 72:2', { bpm: 180, voice: 'organ', vol: 0.08 })], [4.6, () => sound.tune('76:.5 79:.5 76:.5 79:.5', { bpm: 260 })], [6.4, () => sound.hiss({ from: 2600, to: 1700, dur: 1.4, vol: 0.06 })], [6.6, () => sound.tune('72 74 76 79 84:2', { bpm: 210, voice: 'wood', vol: 0.12 })]],
      play(t) {
        const back = ramp(t, 9.9, 10.8)
        cots.forEach(({ g, kid }, i) => { const go = ramp(t, 0.4 + i * 0.45, 1.7 + i * 0.45) * (1 - back); g.position.set(-0.78 + i * 0.5, 0, 0.12 + 0.62 * go); g.rotation.y = 0.08 * Math.sin(i * 3); const up = hold(t, 3.4 + i * 0.15, 3.8 + i * 0.15, 9.4, 9.9); kid.rotation.x = -0.75 * (1 - up); kid.position.y = 0.17 + 0.05 * up + 0.06 * Math.abs(Math.sin(t * 7 + i)) * hold(t, 4.6, 4.7, 6, 6.1) })
        const rise = hold(t, 2.4, 3.4, 9.3, 10); show(sun, rise); sun.position.y = lerp(0.9, 1.75, rise); sun.rotation.z = t * 0.5
        show(nurse.g, hold(t, 0.1, 0.4, 10.2, 10.7), 1.05); nurse.g.position.set(lerp(-1.15, 1.2, ramp(t, 0.6, 3)), 0, 0.5); nurse.g.rotation.y = lerp(1.4, -0.5, ramp(t, 2.9, 3.2)); nurse.walk(t * 9, t > 0.6 && t < 3 ? 0.5 : 0); nurse.armR.rotation.z = 2.4 * hold(t, 4.5, 4.7, 6, 6.2)
        // The third child writes it all down.
        pages.forEach((p, i) => { const a = 6.2 + i * 0.3, k = part(t, a, a + 2.3); show(p, k > 0 && k < 1 ? hold(k, 0, 0.12, 0.8, 1) : 0, 1.2); p.position.set(0.22 + 0.55 * Math.sin(k * 5 + i), 0.4 + 1.5 * k, 0.75 - 0.3 * k); p.rotation.set(0.4 * Math.sin(t * 5 + i), 0.7 * Math.sin(t * 3 + i), 0.5 * Math.sin(t * 4 + i)) })
      },
      idle(t) { cots[1].kid.rotation.y = 0.5 * Math.sin(t * 0.9) },
      focus: 0.2, look: [0, 0.55, 0.4], photo: 7.4,
    })

    // ---------- Kavringen, with post for the year 3000 ----------
    const reef = (a: number, b: number, k: number) => { const [x, z] = on(a, b), g = kit.group(root, x, 0, z); for (const [u, v, r, h] of [[0, 0, 0.75, 0.16], [0.45, 0.2, 0.42, 0.12], [-0.45, -0.12, 0.46, 0.13]]) kit.ball(g, '#a9a296', r * k, u * k, 0, v * k, h, r * 0.7 * k); g.rotation.y = F; return g }
    const kav = reef(157, 20, 1), beacon = kit.live(kav, 0, 0.12, 0)
    kit.disk(beacon, '#a39b8f', 0.34, 0.16, 0, 0, 0, 0.32, 8); kit.disk(beacon, '#ffffff', 0.23, 0.72, 0, 0.16, 0, 0.17, 8); kit.disk(beacon, '#c5392c', 0.211, 0.2, 0, 0.42, 0, 0.196, 8); kit.disk(beacon, '#3a3f48', 0.26, 0.04, 0, 0.88, 0, 0.26, 12); for (let i = 0; i < 8; i++) kit.rod(beacon, '#e9eef0', [Math.cos((i / 8) * TAU) * 0.24, 0.92, Math.sin((i / 8) * TAU) * 0.24], [Math.cos((i / 8) * TAU) * 0.24, 1.04, Math.sin((i / 8) * TAU) * 0.24], 0.01)
    kit.disk(beacon, kit.glow('#fff0b0', '#e8f2f4'), 0.13, 0.2, 0, 0.92, 0, 0.13, 10); const lid = kit.live(beacon, 0, 1.12, 0); kit.cone(lid, '#4d7f63', 0.19, 0.2, 0, 0, 0, 10); kit.ball(lid, '#e2b04a', 0.03, 0, 0.21, 0); kit.halo(beacon, '#fff0b0', 1.6, 0, 1.02, 0, { strength: 0.5 }); kit.box(beacon, '#5a3a30', 0.13, 0.24, 0.03, 0, 0.16, 0.215)
    const pod = kit.live(beacon), metal = new T.MeshStandardMaterial({ color: '#b9c6d2', roughness: 0.25, metalness: 0.5, emissive: '#5a6a7a', emissiveIntensity: 0.35 }); kit.disk(pod, metal, 0.2, 0.3, 0, 0, 0, 0.2, 10); kit.cone(pod, metal, 0.24, 0.17, 0, 0.3, 0, 10); for (const y of [0.03, 0.25]) kit.disk(pod, '#6b7a8a', 0.212, 0.025, 0, y, 0, 0.212, 10)
    const post = [...Array(9)].map((_, i) => { const e = kit.live(kav); kit.box(e, ['#fffdf4', '#ffe9c9', '#dfeaf6'][i % 3], 0.2, 0.13, 0.015); kit.box(e, '#c5392c', 0.035, 0.035, 0.02, 0.07, 0.08); return e }), dates = ['2000', '2250', '2500', '2750', '3000'].map((y) => { const g = kit.live(kav); kit.sign(g, y, 0.34, 0, 0, 0.02, { bg: '#22304a', ink: '#ffe08a' }); return g }), rocket = kit.live(root); kit.ball(rocket, '#dfe8ee', 0.34, 0, 0, 0, 0.09, 0.2); kit.ball(rocket, kit.lit('#8ff0ff'), 0.13, 0.05, 0.07, 0, 0.1, 0.12); kit.halo(rocket, '#8ff0ff', 1.2, 0, -0.1, 0, { always: true, strength: 0.5 })
    secret('capsule', beacon, {
      seconds: 11,
      cues: [...[0.6, 0.8, 1, 1.2, 1.4, 1.6].map((s, i): Cue => [s, () => sound.note(72 + i * 2, { voice: 'wood', dur: 0.1, vol: 0.12 })]), [2.7, () => { sound.note(40, { voice: 'wood', vol: 0.35 }); sound.note(47, { voice: 'bell', dur: 1.2 }) }], ...[3.9, 4.6, 5.3, 6].map((s, i): Cue => [s, () => sound.note(60 + i * 5, { voice: 'glass', dur: 0.6 })]), [6.9, () => { sound.tune('72:.5 76:.5 79:.5 84:.5 88:2', { bpm: 240, voice: 'glass', vol: 0.11 }); sparks.burst(spot(beacon, 0, 1.4, 0), { n: 44, colors: ['#ffe08a', '#8ff0ff', '#ffffff'], up: 2.4 }) }], [7.2, () => sound.glide(300, 1200, { dur: 1, vol: 0.05 })]],
      play(t) {
        const open = Math.max(hold(t, 0.2, 0.5, 2.3, 2.7), hold(t, 6.5, 6.8, 9.6, 10)); lid.position.y = 1.12 + 0.65 * open + 0.1 * open * Math.sin(t * 3)
        const lift = Math.max(hold(t, 0.4, 0.8, 1.9, 2.5), hold(t, 6.6, 7, 9.2, 9.7)); show(pod, lift > 0.02 ? 1 : 0); pod.position.y = lerp(0.6, 1.14, lift)
        post.forEach((e, i) => { const a = 0.5 + i * 0.12, k = part(t, a, a + 0.6), b = 6.9 + i * 0.1, m = part(t, b, b + 1.9), w = (i - 4) * 0.3; show(e, t < 3 ? (k > 0 && k < 1 ? 1 : 0) : m > 0 && m < 1 ? 1 - ramp(m, 0.8, 1) : 0); if (t < 3) e.position.set(w * (1 - k), 1.5 + 0.5 * Math.sin(k * Math.PI) - 0.1 * k, 0.8 * (1 - k)); else e.position.set(w * m * 1.4, 1.5 + 1.1 * hop(m, 0, 1.4), 0.6 * m); e.rotation.set(0, 0.5 * Math.sin(t * 6 + i), 0.5 * Math.sin(t * 5 + i)) })
        dates.forEach((g, i) => { const a = 2.8 + i * 0.75, on = i < 4 ? t >= a && t < a + 0.75 : t >= a; show(g, on ? pop(part(t, a, a + 0.25)) * (1 - ramp(t, 9.8, 10.2)) : 0); g.position.set(0.95, 0.75, 0.2) })
        // Whoever comes to collect.
        const fly = ramp(t, 5.6, 6.9), off = ramp(t, 9, 10.4), [x, z] = on(157, 20); show(rocket, hold(t, 5.6, 5.9, 10, 10.4), 1.3); rocket.position.set(x - 1.15 - 4 * (1 - fly) - 3 * off, 1.75 + 1.5 * (1 - fly) + 3 * off + 0.06 * Math.sin(t * 4), z + 0.35); rocket.rotation.z = -0.15 * (1 - fly) + 0.2 * off
      },
      focus: 0.22, look: [0, 0.8, 0], photo: 7.6,
    })
    const birds = [[-0.55, 0.13, 0.12], [0.55, 0.11, 0.25], [-0.35, 0.14, -0.25]].map(([x, y, z], i) => { const g = kit.gull(kav, x, y + 0.05, z, 0.8); g.rotation.y = i * 2; g.userData.live = false; return g }); void birds

    // ---------- Dyna ----------
    const dyn = reef(98, -314, 1.15), house = kit.live(dyn, 0, 0.12, 0)
    kit.box(house, '#a39b8f', 1.05, 0.16, 0.72); kit.cut(house, white, [[-0.27, 0], [0.27, 0], [0.27, 0.42], [0, 0.64], [-0.27, 0.42]], 0.72, -0.08, 0.16).rotation.y = Math.PI / 2; for (const s of [-1, 1]) kit.box(house, '#a8432f', 0.8, 0.045, 0.4, -0.08, 0.69, s * 0.15).rotation.x = s * 0.68
    for (const x of [-0.32, -0.08]) { kit.box(house, '#c5392c', 0.13, 0.18, 0.02, x, 0.28, 0.275); kit.box(house, kit.window, 0.09, 0.14, 0.035, x, 0.3, 0.275) } kit.box(house, '#c5392c', 0.13, 0.27, 0.02, 0.13, 0.16, 0.275)
    kit.disk(house, white, 0.16, 0.6, 0.36, 0.16, 0.14, 0.15); kit.disk(house, kit.glow('#fff0b0', '#fff3d6'), 0.12, 0.15, 0.36, 0.76, 0.14); kit.cone(house, '#c5392c', 0.18, 0.16, 0.36, 0.91, 0.14); kit.halo(house, '#ffe6a0', 1.6, 0.36, 0.84, 0.16, { strength: 0.55 })
    kit.box(dyn, '#b08a5c', 0.24, 0.05, 0.6, 0.55, 0.2, 0.75); kit.flag(dyn, -0.68, 0.12, 0.1, { h: 0.9 })
    const oars = kit.boat(dyn, 1.12, 1, { len: 0.7, color: '#8a5236', cabin: '' }), rower = doll(oars, 0, 0.05, 0, '#26324a', { size: 0.8, turn: -Math.PI / 2, hair: '#26324a' }), blades = [-1, 1].map((s) => { const o = kit.live(oars, 0.02, 0.14, s * 0.12); kit.rod(o, '#d8b98a', [0, 0, 0], [0, -0.12, s * 0.36], 0.014); return o })
    const divers = [0, 1, 2].map(() => { const g = kit.live(dyn); kit.ball(g, '#22252f', 0.1, 0, 0.1, 0, 0.17, 0.09); kit.ball(g, '#22252f', 0.09, 0, 0.32, 0); kit.box(g, kit.lit('#8fd8ec'), 0.13, 0.07, 0.03, 0, 0.29, 0.075); kit.disk(g, '#e9b23b', 0.045, 0.24, 0, 0.02, -0.12); kit.tube(g, '#e9b23b', [[0.05, 0.26, 0.09], [0.13, 0.3, 0.03], [0.1, 0.42, -0.02]], 0.013); for (const s of [-1, 1]) kit.box(g, '#e9b23b', 0.08, 0.03, 0.22, s * 0.07, -0.1, 0.08); return g })
    const table = kit.live(dyn, -0.15, 0.13, 0.62); kit.box(table, '#ffffff', 0.85, 0.03, 0.28, 0, 0.2); kit.box(table, '#ffffff', 0.83, 0.12, 0.26, 0, 0.09); for (const x of [-0.32, 0.32]) { kit.rod(table, '#e2b04a', [x, 0.23, 0], [x, 0.33, 0], 0.01); kit.ball(table, kit.lit('#ffcf5a'), 0.022, x, 0.35, 0, 0.035) }
    const crab = kit.live(table, 0, 0.27, 0.02); kit.ball(crab, '#e4452f', 0.1, 0, 0.02, 0, 0.05, 0.06); kit.ball(crab, '#e4452f', 0.05, 0.13, 0.02, 0, 0.035, 0.05); const claws = [-1, 1].map((s) => { const c = kit.live(crab, -0.08, 0.03, s * 0.05); kit.rod(c, '#e4452f', [0, 0, 0], [-0.1, 0.03, s * 0.04], 0.014); kit.ball(c, '#e4452f', 0.045, -0.14, 0.04, s * 0.04, 0.03, 0.03); return c }), diners = [['#8a2f4a', '#2b2028'], ['#26324a', '#d9b56a'], ['#4f7a4a', '#8a8580']].map(([c, hair], i) => doll(dyn, -0.42 + i * 0.28, 0.13, 0.42, c, { hair, size: 0.82 }))
    act('dyna', house, {
      seconds: 13,
      cues: [[0.3, () => sound.tune('55 60 64', { bpm: 180, voice: 'wood', vol: 0.12 })], ...[0.8, 1.6, 2.4, 3.2].map((s): Cue => [s, () => sound.hiss({ from: 500, to: 900, dur: 0.35, vol: 0.12 })]), ...[4.6, 5.1, 5.6].map((s, i): Cue => [s, () => { sound.glide(200, 500, { dur: 0.2, vol: 0.09 }); sound.hiss({ from: 1600, to: 400, dur: 0.5, vol: 0.2 }); sparks.burst(spot(dyn, -0.7 + i * 0.6, 0.1, 1.45), { n: 24, colors: ['#ffffff', '#a9ddec'], up: 1.8 }) }]), [6.2, () => sound.tune('48:.5 48:.5 48:.5', { bpm: 200, voice: 'brass', vol: 0.08 })], [8.4, () => sound.tune('72:.5 76:.5 79 77:.5 76:.5 74:2', { bpm: 190, voice: 'glass', vol: 0.1 })], ...[10, 10.4, 10.8].map((s): Cue => [s, () => { sound.note(88, { voice: 'wood', dur: 0.06, vol: 0.2 }); sound.note(91, { voice: 'wood', dur: 0.06, vol: 0.2, delay: 0.09 }) }]), [11, () => sound.glide(700, 1300, { dur: 0.3, vol: 0.07 })]],
      play(t) {
        // One: the keeper rows out to the other light and home again. He looks where he came from, as rowers do.
        const row = ramp(t, 0.4, 2) - ramp(t, 2.2, 3.9), turn = ramp(t, 1.9, 2.4), end = ramp(t, 12.4, 13); oars.position.set(1.12 + 1.3 * row, 0.02, 1 - 0.7 * row); oars.rotation.y = 0.45 + Math.PI * (turn - ramp(t, 3.8, 4.3)); void end; blades.forEach((b, i) => { b.rotation.y = 0.6 * Math.sin(t * 7.8) * (i ? -1 : 1) * hold(t, 0.3, 0.5, 3.7, 3.9) }); rower.position.y = 0.05
        // Two: the frogmen.
        divers.forEach((d, i) => { const a = 4.5 + i * 0.5, u = ramp(t, a, a + 0.3), dn = ramp(t, 7.4 + i * 0.12, 7.9 + i * 0.12); d.visible = t > a - 0.05 && t < 8.3; d.position.set(-0.7 + i * 0.6, lerp(-0.6, 0.02, u) + 0.35 * hop(t, a, a + 0.6) - 0.7 * dn + 0.03 * Math.sin(t * 4 + i), 1.45); d.rotation.set(0, 0.5 * Math.sin(t * 2.5 + i) * hold(t, 6, 6.3, 7, 7.3), 0.25 * Math.sin(t * 6 + i) * hold(t, 6.1, 6.3, 7.1, 7.3)); d.scale.setScalar(1.15) })
        // Three: dinner. One of the courses is not ready yet.
        const din = pop(part(t, 8.2, 8.7)) * (t > 8.2 ? 1 : 0) * (1 - ramp(t, 12.3, 12.8)), scare = hold(t, 10.9, 11.05, 11.9, 12.2); show(table, din); diners.forEach((d, i) => { show(d, din, 0.82); d.position.y = 0.13 + 0.12 * hop(t, 10.9, 11.2); d.position.z = 0.42 - 0.1 * scare; d.rotation.y = (1 - i) * 0.5 * hold(t, 9, 9.3, 9.9, 10.1) }); crab.position.y = 0.23 + 0.22 * hop(t, 10.9, 11.3); crab.rotation.y = 0.6 + 0.5 * Math.sin(t * 8) * scare; claws.forEach((c, i) => (c.rotation.y = (i ? 1 : -1) * 0.5 * Math.abs(Math.sin(t * 8)) * hold(t, 9.8, 10, 12, 12.2)))
      },
      idle(t) { oars.position.y = 0.02 + 0.015 * Math.sin(t * 1.6) },
      focus: 0.24, look: [0.2, 0.5, 0.7],
    })

    // ---------- Langøyene, and what is under it ----------
    const field = stage(-135, 14), pitch = kit.live(field)
    kit.box(pitch, '#a4d077', 1.9, 0.02, 1.2); for (const s of [-1, 1]) { for (const e of [-1, 1]) kit.rod(pitch, '#ffffff', [s * 0.9, 0, e * 0.2], [s * 0.9, 0.28, e * 0.2], 0.014); kit.rod(pitch, '#ffffff', [s * 0.9, 0.28, -0.2], [s * 0.9, 0.28, 0.2], 0.014); kit.box(pitch, '#ffffff', 0.015, 0.024, 1.16, s * 0.93) } kit.box(pitch, '#ffffff', 0.015, 0.024, 1.16); for (const s of [-1, 1]) kit.box(pitch, '#ffffff', 1.87, 0.024, 0.015, 0, 0, s * 0.58)
    const ball = kit.live(field, 0, 0.07, 0.1); kit.ball(ball, '#ffffff', 0.065); kit.ball(ball, '#22252f', 0.03, 0, 0.045, 0.025); kit.ball(ball, '#22252f', 0.025, 0.04, -0.01, 0.04)
    const team = [['#d8573c', -0.45, 0.2], ['#3b7ea1', 0.4, -0.05], ['#d8573c', -0.1, -0.3], ['#3b7ea1', 0.15, 0.38]].map(([c, x, z], i) => ({ g: doll(field, x as number, 0.02, z as number, c as string, { size: 0.85, hair: ['#e0b04a', '#2b2028', '#6d4630', '#b8743c'][i], legs: '#f4f1e8' }), x: x as number, z: z as number }))
    const strait = kit.live(field), sea = kit.water('#2c7ba4', '#86cfdb'); kit.area(strait, sea, [[-1.5, -0.55], [-0.5, -0.75], [0.6, -0.7], [1.5, -0.5], [1.5, 0.6], [0.4, 0.75], [-0.7, 0.7], [-1.5, 0.5]], { h: 0.035 })
    const junk = [...Array(46)].map((_, i) => { const a = i * 2.4, r = Math.sqrt(i / 46), g = kit.live(field), c = ['#8a6a4a', '#7c8794', '#b8a06a', '#a8432f', '#5b6f5a', '#d9cdb0'][i % 6]; if (i % 5 === 0) { const w = kit.ring(g, '#33292a', 0.13, 0.045, 0, 0.1, 0); w.rotation.y = a } else if (i % 5 === 1) kit.disk(g, c, 0.09, 0.22, 0, 0, 0, 0.09, 9); else if (i % 5 === 2) { kit.box(g, c, 0.22, 0.05, 0.22, 0, 0.14); kit.box(g, c, 0.22, 0.24, 0.04, 0, 0.16, -0.09); for (const s of [-1, 1]) kit.box(g, c, 0.03, 0.15, 0.2, s * 0.09) } else kit.box(g, c, 0.24 + 0.12 * dice(i, 1), 0.17, 0.2); g.rotation.y = a; return { g, x: Math.cos(a) * r * 1.15, z: Math.sin(a) * r * 0.5, y: 0.42 * (1 - r) } })
    const turf = kit.live(field); kit.mesh(turf, new T.SphereGeometry(1, 20, 8, 0, TAU, 0, Math.PI / 2), '#8fbf69').scale.set(1.45, 0.3, 0.8)
    const scow = kit.live(field), load = kit.live(scow, -0.05, 0.12, 0); kit.box(scow, '#5a4636', 1, 0.16, 0.42, 0, -0.03); kit.box(scow, '#7a614a', 1.04, 0.04, 0.46, 0, 0.11); for (let i = 0; i < 8; i++) kit.box(load, ['#8a6a4a', '#7c8794', '#a8432f', '#d9cdb0'][i % 4], 0.18, 0.14 + 0.1 * dice(i, 1), 0.16, -0.32 + (i % 4) * 0.2, 0.02, i < 4 ? -0.1 : 0.1).rotation.y = i
    const crew = [0, 1].map((i) => { const g = doll(field, 0, 0, 0, i ? '#5b6670' : '#7b5a3c', { size: 0.9, hair: '#4a4038' }); kit.box(g, '#7c8794', 0.18, 0.1, 0.2, 0, 0.16, 0.22); kit.disk(g, '#33292a', 0.05, 0.03, 0, 0.05, 0.3).rotation.z = Math.PI / 2; for (const s of [-1, 1]) kit.rod(g, '#8a6a4a', [s * 0.1, 0.2, 0.02], [s * 0.08, 0.17, 0.2], 0.012); return g }), scouts = [0, 1, 2, 3].map(() => kit.gull(field, 0, 0, 0, 0.9)), swarm = [...Array(12)].map(() => { const f = kit.live(field); kit.ball(f, '#22252f', 0.022); return f })
    act('dump', field, {
      seconds: 14,
      cues: [[0.3, () => sound.hiss({ from: 500, to: 250, dur: 0.8, vol: 0.14 })], [1.4, () => sound.note(43, { voice: 'brass', dur: 0.7, vol: 0.12 })], ...[...Array(10)].map((_, i): Cue => [2.6 + i * 0.36, () => { sound.note(38 + ((i * 5) % 9), { voice: 'wood', dur: 0.15, vol: 0.22 }); sound.hiss({ from: 1200, to: 400, dur: 0.15, vol: 0.12 }) }]), ...[4, 5, 6].map((s): Cue => [s, () => sound.glide(1300, 900, { dur: 0.25, vol: 0.05 })]), [6.5, () => sound.glide(210, 230, { dur: 1.2, type: 'sawtooth', vol: 0.04 })], [7.8, () => { sound.hiss({ from: 300, to: 120, dur: 0.9, vol: 0.26 }); sound.note(36, { voice: 'wood', vol: 0.35 }) }], [9.4, () => { sound.tune('67:.5 72:.5 76:.5 79:1.5', { bpm: 220, voice: 'brass', vol: 0.09 }); sparks.burst(spot(field, 0, 0.4, 0), { n: 34, colors: ['#8cc257', '#f3d34a', '#ffffff'], up: 1.8, speed: 1.4 }) }], ...[10.4, 11.2, 12].map((s): Cue => [s, () => sound.note(50, { voice: 'wood', dur: 0.1, vol: 0.24 })]), [12.3, () => sound.glide(2100, 2200, { dur: 0.6, type: 'triangle', vol: 0.05 })]],
      play(t) {
        const past = t > 0 && t < 9.3, wet = hold(t, 0.05, 1, 9, 9.2); pitch.visible = !past; ball.visible = !past
        strait.visible = past; strait.scale.set(Math.max(0.01, wet), 1, Math.max(0.01, wet))
        const come = ramp(t, 0.8, 2.3), go = ramp(t, 6.2, 7.6); show(scow, hold(t, 0.5, 0.9, 7.2, 7.7)); scow.position.set(lerp(2.6, 1.05, come) + 1.5 * go, 0.05 + 0.02 * Math.sin(t * 3), 0.12); show(load, 1 - part(t, 2.4, 5.8))
        const squash = ramp(t, 7.7, 8.3)
        junk.forEach(({ g, x, z, y }, i) => { const a = 2.4 + i * 0.078, k = part(t, a, a + 0.45); show(g, k > 0 && t < 9 ? Math.min(1, k * 4) : 0, 1.15); g.position.set(lerp(1, x, k), lerp(0.2, y + 0.02, k) * (1 - 0.7 * squash) + 0.7 * hop(k, 0, 1), lerp(0.1, z, k)); g.rotation.z = k < 1 ? k * 6 : 0 })
        const lid = pop(part(t, 7.7, 8.4)) * (t > 7.7 ? 1 : 0); turf.visible = lid > 0.01 && t < 9.9; turf.scale.set(Math.max(0.01, lid), Math.max(0.01, lid * (1 - ramp(t, 9.1, 9.8))), Math.max(0.01, lid))
        crew.forEach((c, i) => { const m = Math.sin(t * 2.2 + i * Math.PI); show(c, hold(t, 2, 2.3, 7.2, 7.6), 0.9); c.position.set(0.1 + 0.75 * m, 0.04 + 0.03 * Math.abs(Math.sin(t * 9)), i ? 0.85 : -0.85); c.rotation.y = Math.cos(t * 2.2 + i * Math.PI) > 0 ? 1.57 : -1.57 })
        scouts.forEach((g, i) => { const a = t * 1.7 + i * 1.57; show(g, hold(t, 3.2 + i * 0.3, 3.6 + i * 0.3, 7.6, 8.2), 0.9); g.position.set(Math.cos(a) * 1.1, 1.05 + 0.2 * Math.sin(t * 3 + i), Math.sin(a) * 0.7); g.rotation.y = -a - Math.PI / 2; g.flap(t * 14 + i) })
        swarm.forEach((f, i) => { show(f, hold(t, 4.8 + i * 0.05, 5.1 + i * 0.05, 7.6, 7.9)); f.position.set(0.9 * Math.sin(t * 5.3 + i * 1.9), 0.75 + 0.22 * Math.sin(t * 7.1 + i), 0.45 * Math.cos(t * 6.2 + i * 2.7)) })
        // The lid is on. Kick-off.
        const kick = hold(t, 9.8, 10, 13, 13.6), bx = kick * (0.6 * Math.sin((t - 10) * 2.6)); team.forEach(({ g, x, z }, i) => { show(g, past ? 0 : t === 0 ? 1 : pop(part(t, 9.35 + i * 0.1, 9.75 + i * 0.1)), 0.85); g.position.set(x + kick * 0.45 * Math.sin((t - 10) * 2.6 + i * 0.4 - 0.4), 0.02 + 0.07 * Math.abs(Math.sin(t * 9 + i)) * kick, z); g.rotation.y = kick ? Math.atan2(bx - g.position.x, 0.1 - z) : i * 1.6 }); ball.position.set(bx, 0.085 + 0.3 * kick * Math.abs(Math.sin((t - 10) * 3.9)), 0.1)
      },
      focus: 0.25, look: [0, 0.35, 0.1],
    })
    // Tents on the northern half, lit from inside after dark.
    for (const [a, b, c, turn] of [[-113, -32, '#e4703d', 0.4], [-119, -40, '#3f9a8a', -0.5], [-123, -26, '#e9b23b', 0.9], [-116, -18, '#d8486a', -0.2], [-126, -46, '#5b8fc0', 1.2]] as const) { const [x, z] = on(a, b), g = kit.group(root, x, up(x, z), z); g.rotation.y = F + turn; kit.cut(g, kit.glow(c, c, 0.55), [[-0.24, 0], [0.24, 0], [0.06, 0.29], [-0.06, 0.29]], 0.46); kit.cut(g, '#3a3f48', [[-0.09, 0], [0.09, 0], [0, 0.19]], 0.02, 0, 0, 0.235); kit.halo(g, c, 1, 0, 0.2, 0.1, { strength: 0.35 }) }
    const [BX, BZ] = on(-120, -30), grill = kit.group(root, BX, up(BX, BZ), BZ); for (let i = 0; i < 7; i++) kit.ball(grill, '#8f8a80', 0.045, Math.cos((i / 7) * TAU) * 0.13, 0.02, Math.sin((i / 7) * TAU) * 0.13); kit.ball(grill, kit.glow('#ff7a2a', '#5a4038'), 0.09, 0, 0.03, 0, 0.05); kit.halo(grill, '#ff8a3a', 1.4, 0, 0.2, 0, { strength: 0.6 }); for (const [a, c] of [[0.6, '#3b7ea1'], [2.4, '#d8573c'], [4, '#6f9e5b']] as const) doll(grill, Math.cos(a) * 0.36, 0, Math.sin(a) * 0.36, c, { live: false, size: 0.72, turn: -a - Math.PI / 2 })

    // ---------- every day ----------
    // The ferry: from the city to Hovedøya, Bleikøya, Gressholmen, Lindøya and Nakholmen, and home.
    const lane = new T.CatmullRomCurve3(([[5.6, -18.4], [4.66, -16.68], [2.9, -15.49], [1.34, -14.06], [0.6, -11.91], [1.75, -9.88], [2.55, -7.53], [3.23, -5.38], [4.52, -3.44], [5.66, -1.31], [5.48, 0.68], [5.3, 2.66], [5.13, 4.65], [3.78, 6.38], [2.04, 7.5], [-0.05, 8.1], [-2.53, 8.15], [-4, 6.5], [-5.18, 4.47], [-6.15, 2.42], [-6.91, 0.33], [-7.67, -1.76], [-8.07, -4.07], [-8.01, -6.37], [-7.96, -8.67], [-7.33, -11.07], [-5.62, -12.44], [-3.92, -13.82], [-2.21, -15.19], [-0.5, -16.56], [1.13, -18.11], [3.34, -18.76]] as P2[]).map(([x, z]) => new T.Vector3(x, 0, z)), true, 'centripetal'), LAP = 125
    const ferry = kit.live(root), waveK = kit.live(ferry, -0.95, 0.02, 0)
    kit.area(ferry, '#f4f6f5', [[-0.85, -0.3], [0.5, -0.3], [0.95, 0], [0.5, 0.3], [-0.85, 0.3]], { h: 0.2, soft: false }); kit.box(ferry, '#f4f6f5', 1.25, 0.26, 0.52, -0.15, 0.2); kit.box(ferry, '#1f252e', 1.22, 0.16, 0.535, -0.15, 0.27); kit.box(ferry, kit.window, 1.12, 0.1, 0.54, -0.15, 0.3); kit.box(ferry, '#dfe5e8', 1.3, 0.035, 0.56, -0.15, 0.46); kit.box(ferry, '#f4f6f5', 0.32, 0.2, 0.36, 0.25, 0.49); kit.box(ferry, kit.window, 0.33, 0.1, 0.34, 0.25, 0.55); kit.flag(ferry, -0.78, 0.2, 0, { h: 0.55 }); for (const [x, c] of [[-0.5, '#e9b23b'], [-0.25, '#d8573c'], [-0.02, '#3b7ea1']] as const) doll(ferry, x, 0.49, 0.12, c, { live: false, size: 0.55 })
    for (const s of [-1, 1]) kit.box(waveK, '#e8f6fa', 0.8, 0.012, 0.05, -0.3, 0, s * 0.2).rotation.y = s * 0.18
    // The big ship to Kiel in Germany leaves every afternoon, and is the tallest thing in sight.
    const kiel = kit.live(root); kit.area(kiel, '#17294f', [[-1.9, -0.42], [1.1, -0.42], [2, 0], [1.1, 0.42], [-1.9, 0.42]], { h: 0.3, soft: false }); kit.area(kiel, '#17294f', [[-1.85, -0.4], [1, -0.4], [1.75, 0], [1, 0.4], [-1.85, 0.4]], { y: 0.3, h: 0.34, soft: false }); kit.box(kiel, '#ffffff', 2.7, 0.3, 0.7, -0.35, 0.64); kit.box(kiel, '#ffffff', 1.9, 0.14, 0.6, -0.4, 0.94)
    for (const [y, w, d, x] of [[0.42, 2.7, 0.82, -0.45], [0.72, 2.5, 0.72, -0.35], [0.98, 1.7, 0.62, -0.4]]) kit.box(kiel, kit.window, w, 0.07, d, x, y); kit.box(kiel, '#17294f', 0.42, 0.34, 0.3, -1, 1.08); kit.box(kiel, '#e4553d', 0.43, 0.08, 0.31, -1, 1.22); kit.box(kiel, kit.window, 0.05, 0.1, 0.6, 1.01, 0.8)
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) kit.box(kiel, '#e9803a', 0.26, 0.08, 0.06, -0.9 + i * 0.5, 0.62, s * 0.4); for (const s of [-1, 1]) kit.box(kiel, '#e8f6fa', 1.5, 0.012, 0.07, -2.5, 0.02, s * 0.3).rotation.y = s * 0.16
    kit.halo(kiel, '#ffd9a0', 3.6, 0, 0.8, 0, { strength: 0.4 }); for (const [x, z] of [[17.5, -2.2], [19.4, -1.4], [18.4, -0.4]]) kit.halo(root, '#ffe3b0', 2.6, x, 1.5, z, { strength: 0.4 })
    const yachts = [[-9.3, 6, 0], [10.5, 6.5, 2], [-6.4, 11, 4], [9.3, 12.3, 1], [-17.5, 8.5, 3]].map(([x, z, a], i) => { const g = kit.boat(root, x, z, { len: 0.95, color: i % 3 === 1 ? '#22466b' : '#ffffff', cabin: '' }); kit.rod(g, '#e9e4d6', [0.05, 0, 0], [0.05, 1.35, 0], 0.014); kit.cut(g, '#fffdf4', [[0.02, 0.2], [-0.42, 0.2], [0.02, 1.3]], 0.012); kit.cut(g, ['#fffdf4', '#fffdf4', '#e4553d', '#3f8fd0', '#e9b23b'][i], [[0.08, 0.16], [0.44, 0.12], [0.08, 1.15]], 0.012); return { g, x, z, a } })
    // A wooden motorboat of the kind every cabin owner has, or wants.
    const snekke = kit.boat(root, 0, 0, { len: 0.7, color: '#a8653f', cabin: '#d8b98a' })
    const swimmers = ([[92, 40, '#f0c09a'], [96, 33, '#e8b890'], [-141, -34, '#f0c09a'], [-147, -28, '#f0c09a'], [58, 58, '#e8b890']] as const).map(([a, b, c], i) => { const [x, z] = on(a, b), g = kit.live(root, x, 0, z); kit.ball(g, c, 0.075, 0, 0.05, 0); kit.ball(g, ['#e4553d', '#6d4630', '#e9b23b', '#2b2028', '#ffffff'][i], 0.078, 0, 0.075, -0.01, 0.06); for (const s of [-1, 1]) kit.ball(g, c, 0.05, s * 0.13, 0.01, 0.03, 0.022, 0.03); return { g, x, z } })
    const gulls = [0, 1, 2, 3, 4].map((i) => kit.gull(root, 0, 3, 0, 0.95 + i * 0.05)), smoke = [0, 1, 2].map(() => { const s = kit.live(root); kit.ball(s, '#eef0ee', 0.09); return s })
    every((t) => {
      const k = (t / LAP) % 1, p = lane.getPointAt(k), v = lane.getTangentAt(k); ferry.position.set(p.x, 0.02 + 0.012 * Math.sin(t * 1.6), p.z); ferry.rotation.y = Math.atan2(-v.z, v.x); waveK.scale.x = 0.9 + 0.2 * Math.sin(t * 5)
      yachts.forEach(({ g, x, z, a }, i) => { const w = t * 0.05 + a; g.position.set(x + 1.6 * Math.cos(w), 0.02, z + 1.2 * Math.sin(w)); g.rotation.set(0.1 + 0.03 * Math.sin(t + i), Math.atan2(-1.2 * Math.cos(w), -1.6 * Math.sin(w)), 0) })
      const s = (t / 80 + 0.3) % 1; kiel.position.set(lerp(-18.6, -6.8, s), 0, lerp(-3.5, 19.2, s)); kiel.rotation.y = -Math.atan2(22.7, 11.8); kiel.scale.setScalar(Math.max(0.01, hold(s, 0, 0.05, 0.94, 1)))
      const m = t * 0.13; snekke.position.set(10.5 + 1.8 * Math.cos(m), 0.02 + 0.02 * Math.sin(t * 7), 1.2 + 1.7 * Math.sin(m)); snekke.rotation.y = Math.atan2(-1.7 * Math.cos(m), -1.8 * Math.sin(m))
      swimmers.forEach(({ g, x, z }, i) => { g.position.set(x + 0.18 * Math.sin(t * 0.5 + i), 0.015 * Math.sin(t * 2.4 + i), z + 0.14 * Math.cos(t * 0.6 + i)); g.rotation.y = 0.6 * Math.sin(t * 0.4 + i) })
      gulls.forEach((g, i) => { const a = t * (0.24 + i * 0.02) + i * 1.4, r = 1.8 + i * 0.6, c = [[1.8, -16.6], [-11, -9], [8, -7], [2, 8], [-3, -1]][i]; g.position.set(c[0] + Math.cos(a) * r, 3 + i * 0.25 + 0.2 * Math.sin(t + i), c[1] + Math.sin(a) * r * 0.8); g.rotation.y = -a - Math.PI / 2; g.flap(t * 7 + i * 2) })
      smoke.forEach((s, i) => { const u = (t * 0.22 + i / 3) % 1; s.position.set(BX + 0.25 * u, up(BX, BZ) + 0.15 + 1.1 * u, BZ - 0.1 * u); s.scale.setScalar(Math.max(0.01, (0.5 + 1.1 * u) * (1 - u) * 1.6)) })
    })
  },
})
