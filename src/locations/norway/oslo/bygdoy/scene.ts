import * as T from 'three'
import { defineScene } from '@/core/types'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { map } from '@/engine/geo'
import { PALE, outskirts } from '@/engine/outskirts'
import type { P2 } from '@/engine/kit'
import { landmarks } from '../landmarks'
import place from './location'
import { hull, vikingShip } from './ship'

export default defineScene(place, {
  // Seen from the fjord in the south-east, where the museum fronts and the ferries are. North is -z.
  view: { yaw: 62, pitch: 40, distance: 50, target: [3.8, 0, 0.8], portrait: { yaw: 62, pitch: 52, distance: 56, target: [0.4, 0, -0.8] } },
  build({ kit, root, sound, sparks, secret, act, every, beyond }) {
    const R = 17, G = 0.25, OUT: P2 = [2.7, -0.3], WIDE = R + Math.hypot(...OUT)
    kit.island(root, { r: WIDE, x: OUT[0], z: OUT[1], top: kit.water('#2f80a8', '#86cfdb'), soil: '#8a6248' })
    // ---------- the map ----------
    const at = map({ center: [59.906, 10.6835], perKm: 10.6 })
    // Four museums share 100 metres of headland at Bygdøynes, and Huk is one beach wide. Both are drawn larger than life:
    // [real spot, where it goes, how much it grows, how far that reaches].
    const swell: [P2, P2, number, number][] = [[at(59.9033, 10.699), [10.3, 3.2], 1.35, 3], [at(59.8953, 10.6764), [-4.3, 12.4], 0.9, 2.2], [at(59.91, 10.693), [6.3, -4.6], 0.2, 2]]
    const on = (lat: number, lon: number): P2 => {
      const [x, z] = at(lat, lon); let X = x, Z = z
      for (const [[a, b], [u, v], k, r] of swell) { const w = Math.exp(-((x - a) ** 2 + (z - b) ** 2) / r ** 2); X += w * (u - a + (x - a) * k); Z += w * (v - b + (z - b) * k) }
      return [X, Z]
    }
    /** Outlines from the map, in ten-thousandths of a degree from 59.9 N, 10.68 E. */
    const outline = (pts: P2[]) => pts.map(([a, b]) => on(59.9 + a / 1e4, 10.68 + b / 1e4))
    // From the head of Bestumkilen, the bay in the north-west, down the west side to Huk, up past Bygdøynes and Frognerkilen, and out along Frogner.
    const shore: P2[] = [...outline([
      [199, -62], [187, -46], [171, -61], [152, -114], [145, -155], [137, -174], [116, -172], [109, -156], [108, -146], [98, -140], [92, -154], [81, -164], [60, -161], [36, -159], [22, -156], [14, -136], [2, -129], [-12, -111], [-22, -100], [-34, -93], [-37, -80], [-37, -64], [-42, -57], [-54, -57], [-56, -40], [-54, -22], [-46, -10], [-42, 8], [-33, 24], [-32, 41], [-38, 50], [-32, 72], [-34, 86], [-25, 83], [-19, 80], [-10, 98], [3, 130], [12, 165], [21, 190], [31, 208], [37, 208], [41, 198], [47, 196], [51, 194], [50, 183], [40, 150], [31, 122], [29, 108], [40, 114], [61, 169], [66, 172], [71, 160], [79, 154], [81, 137], [97, 132], [113, 143], [119, 126], [134, 124], [146, 113], [154, 104], [154, 86], [160, 74], [173, 82], [178, 99], [155, 131], [149, 172], [118, 221], [104, 246], [98, 273]]), [15.3, -4.35], [16.4, -4.2], [18, -7], [24, -16], [30, -30], [-5.5, -30]]
    /** The same outline, `d` further out: the sand along the water. */
    const wider = (pts: P2[], d: number) => pts.map(([x, z], i): P2 => { const [a, b] = pts[(i + pts.length - 1) % pts.length], [u, v] = pts[(i + 1) % pts.length], l = Math.hypot(u - a, v - b); return [x - (d * (v - b)) / l, z + (d * (u - a)) / l] })
    const islets = [outline([[-7, 163], [-1, 166], [-3, 158], [-7, 146], [-10, 130], [-16, 133], [-23, 142], [-20, 150], [-13, 143]]), outline([[-31, 100], [-34, 107], [-29, 126], [-24, 132], [-20, 126], [-26, 112]]), outline([[125, -202], [131, -210], [120, -212], [104, -220], [84, -229], [71, -217], [68, -212], [77, -197], [90, -190], [108, -202]])]
    for (const land of [shore, ...islets]) { kit.area(root, '#e3cf9c', wider(land, 0.24), { h: 0.1, rim: R - 0.01 }); kit.area(root, '#93c16b', land, { h: land === shore ? G : G - 0.05, rim: R - 0.02 }) }
    // ---------- the city around ----------
    // Frogner is the whole shore across Frognerkilen, with the centre further in, and out in the fjord is the first of the islands.
    const hovedoya = new T.CatmullRomCurve3(([[12.5, 13.6], [13.8, 12], [14.9, 10.5], [16.1, 8.9], [17.2, 8.1], [18.4, 8.6], [18.5, 9.9], [17.6, 11.3], [16.7, 12.1], [15.7, 12.7], [15.2, 13.9], [14.1, 14.9], [12.9, 15.1], [12.2, 14.5]] as P2[]).map(([x, z]) => new T.Vector3(x, 0, z)), true).getPoints(56).map((v): P2 => [v.x, v.z])
    beyond(outskirts(kit, root, {
      from: R, to: WIDE, shift: OUT, height: () => G, turn: -0.86, own: '#93c16b',
      shores: [[[-5.2, -15.4], [-6.3, -15.75], [-7.8, -16.3], [-10.5, -16.6], [-12, -30], [40, -30], [40, 1.4], [21.6, 0], [19.4, -2.4], [18, -3.7], [16.4, -4.2], [15.3, -4.35], [5, -11]], hovedoya],
      next: { frogner: [325, 68], sentrum: [68, 98], islands: [105, 160] },
      roads: [{ line: [[15.9, -5.05], [17.1, -4.8], [18.4, -4.4], [20.4, -3.2], [23.5, -2.6]], width: 0.56 }, { line: [[-4.95, -15.4], [-5.45, -15.75], [-6.3, -16.45], [-7.2, -17.5], [-8, -19]], width: 0.56 }, { line: [[13.7, -9.95], [16, -11.7], [19.5, -14]], width: 0.42 }, { line: [[4.8, -16], [5.8, -18], [7, -21]], width: 0.42 }],
      green: [[15.6, 12.4, 3.6]],
      keep: [[14.2, -13.4, 1.5], [20.7, -5.9, 2.1], [15.2, 12.6, 1]],
    }))
    { const { monolith, cityHall } = landmarks(kit, root); monolith(14.2, -13.4, 0, G); cityHall(20.6, -6, -1.2, G); for (const [x, z, turn] of [[15, 12.2, 0.4], [16.6, 11.2, 0.9], [14.2, 13.6, 0.1]]) kit.house(root, PALE.wall, x, z, { y: G, turn, w: 0.55, d: 0.65, h: 0.4, roof: PALE.dark, door: false }) }
    // Fields of the royal farm, west and north of the farmyard.
    for (const [c, pts] of [['#d9c26a', [[118, -65], [138, -40], [137, -85], [112, -115], [98, -98]]], ['#b8cc66', [[95, -92], [108, -100], [112, -70], [90, -55], [66, -62], [67, -88]]], ['#b8cc66', [[143, -30], [166, -8], [170, -45], [142, -62]]], ['#d9c26a', [[150, 5], [165, 40], [155, 62], [142, 35], [140, 14]]], ['#e0cd7c', [[60, -75], [59, -40], [44, -40], [42, -66]]]] as [string, P2[]][]) kit.area(root, c, outline(pts), { y: G, h: c === '#b8cc66' ? 0.028 : 0.025 })
    // Bygdøyveien from the mainland, Huk aveny to the beach, and the two roads down to the ferries.
    for (const line of [[[-0.8, -14.5], [-1.6, -12.7], [-5, -9.6], [-4.8, -6.4], [-2.4, -4.9], [0.8, -4.4], [2.7, -3.5], [3.9, -2.5], [5, -1.5], [5.25, -0.6], [4.75, 0.5], [3.8, 1.6], [3.66, 2.5], [3.68, 3.4], [3.8, 5.4], [2, 6.8], [-2, 7.3], [-3.7, 9.4], [-4.3, 11.2]], [[4.8, -1.75], [6, -1.75], [7.35, -1.85]], [[3.9, 5], [6.2, 5.3], [8, 4.7], [9.1, 4.2]]] as P2[][]) kit.path(root, '#e8d9b4', line, 0.36, { y: G + 0.012 })

    // The motorway from the west crosses the neck of land, and follows Frognerkilen into town.
    const e18: P2[] = [[16.2, -4.98], [15, -5.45], [13.7, -6.3], [11.9, -8.2], [9.2, -11.2], [7, -12.4], [5, -14.2], [2.5, -14.6], [-1, -14.4], [-3.7, -14.5], [-5.4, -15.7]]
    kit.path(root, '#b9b6b0', e18, 0.56, { y: G + 0.016 }); kit.path(root, '#f4f1e8', e18, 0.03, { y: G + 0.022 })
    for (const line of [[[11.7, -8.45], [12.75, -9.25], [13.8, -10.03]], [[4.5, -14.4], [4.65, -15.2], [4.85, -16.15]]] as P2[][]) kit.path(root, '#b9b6b0', line, 0.42, { y: G + 0.014 })
    const lane = (pts: P2[]) => pts.map(([x, z], i) => { const [a, b] = pts[Math.max(0, i - 1)], [u, v] = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(u - a, v - b); return new T.Vector3(x - (0.14 * (v - b)) / l, G + 0.02, z + (0.14 * (u - a)) / l) })
    const lap = new T.CatmullRomCurve3([...lane(e18), ...lane([...e18].reverse())], true), cars = ['#c5392c', '#f4f4f0', '#3b7ea1', '#e9b23b', '#5d646e', '#f4f4f0'].map((c) => { const v = kit.car(root, c); v.scale.setScalar(0.8); return v })
    const drive = (t: number) => cars.forEach((c, i) => { const k = (t / 48 + [0, 0.13, 0.31, 0.52, 0.68, 0.85][i]) % 1, d = lap.getTangentAt(k); lap.getPointAt(k, c.position); c.rotation.y = Math.atan2(-d.z, d.x) })
    drive(0); every(drive)

    /** A stage of its own: what stands at (ax, az) in the show's own numbers comes to (x, z) on the island. T0 faces the visitor. */
    const T0 = 0.75
    const stage = (ax: number, az: number, x: number, z: number, turn = T0) => { const g = kit.group(root, x, 0, z); g.rotation.y = turn; return kit.group(g, -ax, 0, -az) }
    const front = (o: T.Object3D, v: [number, number, number]) => o.localToWorld(new T.Vector3(...v))
    /** One-piece people for crowds: a single live group, or merged scenery. */
    const figure = (p: T.Object3D, x: number, y: number, z: number, coat: string, { turn = 0, size = 1.2, hair = '#6d4630', live = false, legs = '#3a4660' } = {}) => {
      const g = live ? kit.live(p, x, y, z) : kit.group(p, x, y, z)
      g.scale.setScalar(size); g.rotation.y = turn
      for (const s of [-1, 1]) { kit.box(g, legs, 0.065, 0.17, 0.08, s * 0.045); kit.rod(g, coat, [s * 0.085, 0.325, 0], [s * 0.12, 0.19, 0.02], 0.028) }
      kit.lathe(g, coat, [[0, 0], [0.105, 0], [0.1, 0.09], [0.075, 0.19], [0, 0.22]], 0, 0.14, 0, 10)
      kit.ball(g, '#f0c09a', 0.085, 0, 0.425, 0); kit.ball(g, hair, 0.09, 0, 0.45, -0.02, 0.075)
      for (const s of [-1, 1]) kit.ball(g, '#241d2b', 0.012, s * 0.032, 0.43, 0.08)
      return g
    }
    /** A cow of the Norwegian Red kind. Faces +x. */
    const cow = (p: T.Object3D, x: number, y: number, z: number, size = 1, coat = '#a4472b') => {
      const g = kit.live(p, x, y, z), white = '#fbf3e6'
      g.scale.setScalar(size)
      kit.ball(g, coat, 0.3, 0, 0.42, 0, 0.17, 0.155); kit.ball(g, white, 0.12, -0.06, 0.44, 0.075, 0.1, 0.09); kit.ball(g, white, 0.1, 0.12, 0.42, -0.08, 0.09, 0.08); kit.ball(g, '#eeb0a0', 0.07, -0.12, 0.27, 0, 0.05)
      const head = kit.live(g, 0.3, 0.52, 0)
      kit.ball(head, coat, 0.115, 0.06, 0.03, 0, 0.1, 0.09); kit.ball(head, white, 0.04, 0.12, 0.07, 0, 0.06, 0.04); kit.ball(head, '#eeb0a0', 0.065, 0.16, -0.01, 0, 0.055, 0.07)
      for (const s of [-1, 1]) { kit.ball(head, coat, 0.03, 0, 0.09, s * 0.12, 0.025, 0.055); kit.ball(head, '#1f1a22', 0.016, 0.12, 0.06, s * 0.07); kit.cone(head, '#efe3c8', 0.018, 0.07, 0.02, 0.11, s * 0.05, 6) }
      const legs = [-0.18, 0.18].map((u) => { const l = kit.live(g, u, 0.32, 0); for (const s of [-1, 1]) { kit.box(l, coat, 0.065, 0.24, 0.065, 0, -0.26, s * 0.08); kit.box(l, '#2e2226', 0.075, 0.07, 0.075, 0, -0.32, s * 0.08) } return l })
      kit.tube(g, coat, [[-0.28, 0.5, 0], [-0.36, 0.42, 0], [-0.36, 0.24, 0]], 0.014); kit.ball(g, white, 0.03, -0.36, 0.22, 0)
      return Object.assign(g, { head, legs, /** A gallop: k grows with the distance. */ run(k: number, a = 0.6) { legs[0].rotation.z = Math.sin(k) * a; legs[1].rotation.z = -Math.sin(k) * a } })
    }

    // ---------- woods and lawns ----------
    const taken: [number, number, number][] = [[-3.7, -8.7, 1.7], [-0.6, -8.2, 1.7], [1.2, -6.4, 2.9], [0.3, -2.7, 1.8], [1.3, -1.4, 2.2], [-3.8, -2.6, 2.2], [-2.8, 0.5, 1.8], [-3, 4.2, 2.4], [1.8, 2.6, 2.1], [0, 4.6, 1.8], [2.6, 5, 1.7], [-4.7, 2.5, 0.7], [-7.2, 0.6, 2.5], [-6.6, 6.4, 1.7], [5.4, -5.5, 1.7], [4.9, -3.6, 1.9], [7, -1.8, 1.8], [10, 3.4, 4.2], [-4.4, 12.4, 2.6], [4, -0.4, 1.75], [-5.05, 8.05, 1.75], [8.3, 5.6, 1.2], [8.7, -13.2, 1.1], [10.4, -11.8, 1.1], [12, -10.15, 1.1], [13.5, -8.3, 1.1], [14.95, -6.75, 1.1]]
    const roads: P2[] = [[3.9, -2.5], [5, -1.5], [5.25, -0.6], [4.75, 0.5], [3.8, 1.6], [-1, -14.5], [-2, -12.5], [-3.7, -11], [-5, -9.6], [-5, -8], [-4.8, -6.4], [-3.6, -5.5], [-2.4, -4.9], [0, 7.2], [2, 6.8], [-2, 7.3], [-3, 8.3], [-3.7, 9.4], [-4.1, 10.4], ...new T.CatmullRomCurve3(e18.map(([x, z]) => new T.Vector3(x, 0, z))).getSpacedPoints(70).map((v): P2 => [v.x, v.z]), [12.2, -8.85], [12.75, -9.25], [13.3, -9.65], [4.65, -15.2]]
    const homes: [string, number, number, number, number][] = [['#fbf4e2', 0.4, 8.1, 0.5, 1.15], ['#ffffff', 2.2, 8.2, -0.3, 1.05], ['#f3e0b8', -1.6, 8.7, 0.7, 1.1], ['#ffffff', 0.9, 9.8, 0.2, 1.05], ['#ffffff', 4.05, 6.75, 0.6, 1], ['#fbf4e2', 5.7, 6.2, 0.3, 1], ['#ffffff', -2.6, 10.4, 0.4, 1.05], ['#ffffff', 6.05, -0.75, 0.6, 0.95], ['#cfdbd8', -5.9, -1.6, 0.9, 1]]
    const inland = new T.Shape(shore.map(([x, z]) => new T.Vector2(x, z))).getPoints()
    const inside = (x: number, z: number) => { let hit = false; for (let i = 0, j = inland.length - 1; i < inland.length; j = i++) { const a = inland[i], b = inland[j]; if (a.y > z !== b.y > z && x < ((b.x - a.x) * (z - a.y)) / (b.y - a.y) + a.x) hit = !hit } return hit }
    const grown: P2[] = [], shut = (x: number, z: number) => grown.some(([a, b]) => Math.hypot(x - a, z - b) < 0.34) || Math.hypot(x, z) > R - 0.6 || [[0.35, 0], [-0.35, 0], [0, 0.35], [0, -0.35]].some(([a, b]) => !inside(x + a, z + b)) || taken.some(([a, b, r]) => Math.hypot(x - a, z - b) < r) || roads.some(([a, b]) => Math.hypot(x - a, z - b) < 0.6) || homes.some(([, a, b]) => Math.hypot(x - a, z - b) < 0.95)
    const greens = ['#5f9b4e', '#74ab55', '#4f8b4a', '#86b85c']
    const foliage = new T.SphereGeometry(1, 9, 6)
    const leafy = (p: T.Object3D, x: number, z: number, h: number, y: number, c: string) => { const g = kit.group(p, x, y, z); g.scale.setScalar(h); g.rotation.y = dice(x, z) * TAU; kit.box(g, '#7a5a42', 0.09, 0.45, 0.09); for (const [a, b, d, r] of [[0, 0.68, 0, 0.32], [0.18, 0.55, 0.07, 0.22]]) kit.mesh(g, foliage, c, a, b, d).scale.setScalar(r) }
    const plant = (p: T.Object3D, a: number, b: number, h: number, y: number) => (grown.push([a, b]), dice(a, b) > 0.55 ? kit.spruce(p, a, b, h * 1.15, y) : leafy(p, a, b, h, y, greens[Math.floor(dice(b, a) * 4)]))
    // Dronningberget and the woods along the west side, the grove round the Folk Museum, and the park at Oscarshall.
    for (const [x, z, r, n, size, seed] of [[-9, 5.6, 3.6, 62, 1.05, 2], [-10.3, 1, 2.6, 34, 1, 5], [-6.4, 9, 2.6, 26, 1, 3], [-5.2, -1.6, 2.4, 14, 0.95, 4], [-10.5, -7, 2.4, 16, 1, 8], [3.8, -8.8, 2.4, 26, 1, 6], [6, -6.4, 2, 12, 0.95, 9], [-0.5, 9.4, 3, 16, 0.85, 11], [4.5, 7, 2.4, 14, 0.85, 12], [9, -12, 4, 26, 0.95, 13], [-7, -11, 2.4, 14, 1, 14], [5, 1, 3, 12, 0.8, 15]]) kit.forest(root, x, z, r, n, { size, seed, skip: shut, height: () => G, kind: plant })
    for (const [a, b] of [[islets[0], 5], [islets[1], 6], [islets[2], 9]] as [P2[], number][]) for (let i = 0; i < b; i++) { const [x, z] = a[i % a.length], x0 = a.reduce((q, v) => q + v[0], 0) / a.length, z0 = a.reduce((q, v) => q + v[1], 0) / a.length, k = 0.35 + 0.25 * dice(i, b); plant(root, lerp(x0, x, k), lerp(z0, z, k), 0.75, G - 0.08) }
    for (const [x, z, h] of [[5.75, 4.4, 0.7], [7.3, 1.7, 0.75], [-1.3, -1.2, 0.8], [-1, 6.6, 0.75], [-5.3, 4.6, 0.85], [-7.8, 5.4, 1]]) leafy(root, x, z, h, G, greens[Math.floor(dice(x, z) * 4)])
    // White villas under the trees: most of the south side is homes, and expensive ones.
    homes.forEach(([c, x, z, turn, big], i) => {
      const roof = dice(x, z) > 0.5 ? '#8d5a47' : '#5a5560', g = kit.house(root, c, x, z, { y: G, turn, w: 0.62 * big, d: 0.78 * big, h: 0.62 * big, roof, floors: i % 3 ? 1 : 2 })
      if (i % 3 === 0) { kit.box(g, c, 0.27, 1.02, 0.27, 0.3, 0, -0.1); kit.cone(g, roof, 0.25, 0.28, 0.3, 1.02, -0.1, 4).rotation.y = Math.PI / 4; kit.box(g, kit.window, 0.13, 0.12, 0.29, 0.3, 0.8, -0.1) }
      else if (i % 3 === 1) { kit.box(g, '#b08a5c', 0.62, 0.05, 0.3, 0, 0, 0.53); kit.box(g, '#fff8ec', 0.62, 0.035, 0.34, 0, 0.36, 0.53); for (const u of [-0.28, 0, 0.28]) kit.box(g, '#fff8ec', 0.03, 0.36, 0.03, u, 0, 0.67) }
      else { kit.box(g, c, 0.42, 0.42, 0.5, 0.42, 0, -0.05); kit.box(g, '#fff8ec', 0.45, 0.07, 0.53, 0.42, 0.42, -0.05); kit.box(g, kit.window, 0.26, 0.2, 0.52, 0.44, 0.14, -0.05) }
    })
    // Old town houses that the Folk Museum has put up along its own little street.
    for (const [c, x, z, turn] of [['#a9c4cf', 1.95, 0.1, 0.9], ['#e0b04a', 4.1, -1.2, 0.9]] as [string, number, number, number][]) kit.house(root, c, x, z, { y: G, turn, w: 0.62, d: 0.72, h: 0.5, roof: '#a3553f' })
    // Frogner across the narrow bay, offices by the motorway in the north, and the marinas.
    for (const [c, w, h, x, z, turn] of [['#e9d3b0', 1.4, 1.2, 8.7, -13.2, -0.95], ['#d99a7a', 1.3, 1.4, 10.4, -11.8, -0.86], ['#f0e2c4', 1.4, 1.25, 12, -10.15, -0.86], ['#c9b8a8', 1.3, 1.35, 13.5, -8.3, -0.86], ['#e8b48c', 1.2, 1.2, 14.95, -6.75, -0.62]] as [string, number, number, number, number, number][]) { const g = kit.block(root, c, w, h, 0.75, x, z, { y: G, turn, roof: '#5d5f66' }); kit.box(g, '#5d5f66', w * 0.8, 0.14, 0.5, 0, h + 0.08); kit.cone(g, '#6fa08c', 0.2, 0.34, w / 2 - 0.15, h + 0.08, -0.22, 8) }
    for (const [w, h, x, c] of [[1.2, 1.1, -2.75, '#cfdde2'], [1.1, 1.6, -1.25, '#b9ccd6'], [1.3, 1.2, 0.3, '#dfe6e8'], [1.1, 1.45, 1.9, '#c6d3d6'], [1.2, 1.05, 3.5, '#d8c9b4']] as [number, number, number, string][]) kit.block(root, c, w, h, 0.7, x, -15.75 + 0.022 * x * x, { y: G, turn: -x * 0.05, roof: '#75808a', trim: '#f4f7f8', lit: 0.75 })
    const jetty = (x: number, z: number, turn: number, long = 1.6) => { const g = kit.group(root, x, 0, z), n = Math.round(long / 0.42); g.rotation.y = turn; kit.box(g, '#b08a5c', 0.12, 0.05, long, 0, 0.12, 0); for (let i = 0; i < n; i++) for (const e of [-1, 1]) { const b = kit.boat(g, e * 0.3, ((i + 0.5) / n - 0.5) * long, { len: 0.46, turn: e > 0 ? 0 : Math.PI, color: dice(i, x + e) > 0.75 ? '#3b6f96' : '#eef2f3' }); b.userData.live = false; if (dice(x, i + e) > 0.55) kit.rod(b, '#f2efe8', [0.06, 0.05, 0], [0.06, 0.85, 0], 0.01) } }
    for (const [x, z] of [[7.2, -10.2], [7.95, -9.38], [8.67, -8.5], [9.37, -7.65], [10.07, -6.8], [10.83, -5.82], [11.88, -4.72]]) jetty(x, z, -0.86, 1)
    for (const [x, z] of [[-6.4, -14.1], [-7.6, -12.9], [-8.9, -11.9]]) jetty(x, z, 0.62)
    // Dyna, the smallest lighthouse in the fjord, south of the peninsula.
    { const g = kit.group(root, 0.9, 0, 13.4); kit.ball(g, '#8f8a80', 0.55, 0, 0, 0, 0.16, 0.42); kit.box(g, '#ffffff', 0.42, 0.34, 0.36, 0, 0.12); kit.disk(g, '#ffffff', 0.13, 0.62, 0.1, 0.12, 0); kit.disk(g, kit.glow('#ffe08a', '#fff3d6'), 0.09, 0.14, 0.1, 0.74, 0); kit.cone(g, '#c5392c', 0.16, 0.16, 0.1, 0.88, 0); kit.box(g, '#c5392c', 0.46, 0.05, 0.4, 0, 0.46) }
    for (const [x, z] of [[2.5, -4.2], [5.1, 0.6], [4.2, 4.2], [0.8, 6.7], [-3.1, 7.7], [6.7, -1.2], [7.4, 5.3]]) kit.lamp(root, x, z, G)
    ;[[1.4, 6.6, '#d8573c', 1], [4.95, 0.95, '#3b7ea1', 2], [8.6, 4.5, '#e9b23b', 0.4], [8.9, 4.6, '#6f9e5b', -0.6], [5.6, -1.6, '#8a5a9e', 2.4]].forEach(([x, z, c, turn]) => figure(root, x as number, G, z as number, c as string, { turn: turn as number, size: 1.05 }))

    // ---------- the Oseberg ship and its two museums ----------
    const yard = stage(0, 0, -0.5, 3.6, 0) // the ship really went west, from the old house into the new one
    const old = kit.group(yard, 2.3, G, -1.05), chalk = '#f7f3e8', tile = '#8d5a47'
    for (const turn of [0, Math.PI / 2]) {
      const g = kit.group(old); g.rotation.y = turn
      kit.cut(g, chalk, [[-0.42, 0], [0.42, 0], [0.42, 0.75], [0, 1.25], [-0.42, 0.75]], turn ? 2.9 : 2)
      for (const s of [-1, 1]) { const roof = kit.box(g, tile, 0.74, 0.07, turn ? 3 : 2.1, s * 0.235, 0.98, 0); roof.rotation.z = -s * 0.87; for (const e of [-1, 1]) kit.box(g, kit.window, 0.16, 0.42, 0.03, 0, 0.42, e * (turn ? 1.45 : 1)) }
    }
    kit.box(old, '#6b4a35', 0.26, 0.4, 0.04, 0, 0, 1)
    old.rotation.y = 0.6 // the front door faces south-east
    // The new one: a round hall, still without a roof.
    const hall = kit.group(yard, -2.5, G, 0.6), beams = 30
    kit.disk(hall, '#d5d0c4', 2.02, 0.04, 0, 0, 0, 2.02, 40)
    for (let i = 0; i < beams; i++) {
      const a = (i / beams) * TAU, side = Math.abs(Math.atan2(Math.sin(a), Math.cos(a)))
      if (side < 0.62) continue // where the ship comes in
      const low = Math.cos(a - 0.7) > 0.2 // low towards the visitor, so that everybody can look in
      const w = kit.group(hall, Math.cos(a) * 1.9, 0, Math.sin(a) * 1.9); w.rotation.y = -a + Math.PI / 2
      kit.box(w, i % 2 ? '#c8a070' : '#b98f60', 0.42, low ? 0.34 : 0.85, 0.12)
      if (!low) { kit.box(w, kit.window, 0.24, 0.42, 0.15, 0, 0.24, 0); kit.box(w, '#5f6a70', 0.46, 0.07, 0.62, 0, 0.85, 0.1) }
    }
    // Tower crane.
    const crane = kit.group(yard, -4.7, G, 1.7), yellow = '#f0b429'
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) kit.rod(crane, yellow, [a * 0.09, 0, b * 0.09], [a * 0.09, 3.5, b * 0.09], 0.022)
    for (let i = 0; i < 9; i++) kit.rod(crane, yellow, [i % 2 ? 0.09 : -0.09, i * 0.38, 0.09], [i % 2 ? -0.09 : 0.09, i * 0.38 + 0.38, 0.09], 0.015)
    const jib = kit.live(crane, 0, 3.5, 0); jib.rotation.y = -2.7
    kit.box(jib, yellow, 3, 0.09, 0.11, -0.85); kit.box(jib, '#6b6f78', 0.36, 0.26, 0.22, 0.6, -0.2); kit.box(jib, '#e8f1f4', 0.24, 0.24, 0.24, 0, -0.26, 0.1); kit.rod(jib, yellow, [0, 0.45, 0], [-2.1, 0.08, 0], 0.013); kit.rod(jib, yellow, [0, 0, 0], [0, 0.46, 0], 0.03)
    kit.rod(jib, '#4b4f58', [-1.9, 0, 0], [-1.9, -0.85, 0], 0.01); kit.box(jib, '#c8a070', 0.5, 0.09, 0.2, -1.9, -0.94)
    for (const [x, z] of [[-3.6, -1.7], [-1.2, 2.9]]) figure(yard, x, G, z, '#f58a2e', { hair: '#ffe14a', turn: -0.6, size: 1.05 })
    // Rails, the ship on its cradle, and the competition.
    for (const z of [0.72, 1.08]) kit.box(yard, '#6f757e', 5.9, 0.05, 0.05, -0.15, G + 0.02, z)
    for (let i = 0; i < 15; i++) kit.box(yard, '#a08664', 0.09, 0.03, 0.62, -3.05 + i * 0.41, G, 0.9)
    const saga = kit.live(yard, 2.35, G + 0.07, 0.9), afloat = kit.live(saga, 0, 0.12, 0)
    for (const x of [-0.72, 0.72]) { kit.box(saga, '#3f6f96', 0.09, 0.12, 0.95, x, 0.04, 0); for (const s of [-1, 1]) { kit.rod(saga, '#3f6f96', [x, 0.08, s * 0.44], [x, 0.52, s * 0.44], 0.028); kit.ball(saga, '#2b2f38', 0.07, x, 0.05, s * 0.2) } }
    vikingShip(kit, afloat, 3.3)
    const snail = kit.live(yard, 4, G, 1.85), shell = kit.live(snail)
    kit.ball(snail, '#e3c48c', 0.26, 0.05, 0.06, 0, 0.065, 0.09); for (const s of [-1, 1]) { kit.rod(snail, '#e3c48c', [0.25, 0.08, s * 0.03], [0.34, 0.27, s * 0.06], 0.018); kit.ball(snail, '#2b2430', 0.03, 0.345, 0.285, s * 0.062) }
    { const s = kit.disk(shell, '#c5532f', 0.2, 0.16, -0.03, 0.25, -0.08); s.rotation.x = Math.PI / 2; for (const z of [-0.09, 0.09]) for (const [r, c] of [[0.14, '#f2c078'], [0.07, '#c5532f']] as [number, string][]) kit.ring(shell, c, r, 0.025, -0.03, 0.25, z) }
    snail.rotation.y = Math.PI
    const fans = [[-0.2, 2.1, '#3b7ea1'], [-0.6, 2.5, '#e9b23b'], [-1.9, 2.9, '#d8573c']].map(([x, z, c]) => figure(yard, x as number, G, z as number, c as string, { live: true, turn: -2.4, size: 1.25 }))
    act('viking', saga, {
      seconds: 10,
      cues: [[0.3, () => sound.glide(90, 130, { dur: 1.2, type: 'sawtooth', vol: 0.05 })], ...[1, 1.8, 2.6, 3.4, 4.2, 5, 5.8].map((s, i): [number, () => void] => [s, () => { sound.note(i % 2 ? 43 : 40, { voice: 'wood', vol: 0.16 }); sound.glide(200, 170, { dur: 0.3, vol: 0.03, type: 'triangle' }) }]), [4.4, () => sound.tune('79:.5 84', { bpm: 260, voice: 'glass' })], [7.2, () => { sound.tune('60:.5 60:.5 60:.5 67:2 64 67:3', { bpm: 260, voice: 'brass', vol: 0.08 }); sparks.burst(front(hall, [0, 1.6, 0]), { n: 50, spread: 0.9 }) }]],
      play(t) {
        const back = 1 - ramp(t, 9.2, 10)
        saga.position.x = 2.35 - 4.8 * ramp(t, 0.3, 7.2) * back
        afloat.rotation.x = 0.012 * Math.sin(t * 14) * hold(t, 0.3, 0.6, 6.9, 7.2); afloat.position.y = 0.12
        snail.visible = t > 0.1 && t < 9.4
        snail.position.x = lerp(4, -1.15, part(t, 0.4, 4.6)); snail.scale.set(1.7 * (1 + 0.1 * Math.sin(t * 9) * (1 - ramp(t, 4.3, 4.6))), 1.7, 1.7)
        snail.position.y = G + 0.25 * hop(t, 7.3, 7.7) + 0.25 * hop(t, 7.7, 8.1); shell.rotation.z = 0.12 * Math.sin(t * 5)
        fans.forEach((f, i) => { f.visible = t > 0.1; f.position.y = G + 0.25 * Math.abs(Math.sin(t * 6 + i)) * hold(t, 7.1, 7.3, 9, 9.3) })
      },
      focus: 0.35, look: saga,
    })

    // ---------- the mound ----------
    const field = stage(2.5, -4.75, -7.2, 0.4)
    const mound = kit.live(field, 2.5, G, -4.75), halves = [-1, 1].map((s) => {
      const h = kit.live(mound); h.name = 'turf'
      const dome = new T.SphereGeometry(1, 16, 8, s > 0 ? Math.PI / 2 : -Math.PI / 2, Math.PI, 0, Math.PI / 2)
      kit.mesh(h, dome, '#7fb457').scale.set(1.15, 0.72, 0.95)
      const cutFace = kit.cut(h, '#8a6248', [...Array(13)].map((_, i): [number, number] => [Math.cos((i / 12) * Math.PI) * 0.94, Math.sin((i / 12) * Math.PI) * 0.71]), 0.03); cutFace.rotation.y = Math.PI / 2
      for (let i = 0; i < 6; i++) kit.cone(h, '#94c566', 0.05, 0.12, s * (0.2 + 0.7 * dice(i, s)), 0.72 * Math.sqrt(Math.max(0, 1 - 0.5 * (0.2 + 0.7 * dice(i, s)) ** 2 - 0.3)) - 0.02, 0.5, 5)
      return h
    })
    const grave = kit.live(mound); vikingShip(kit, grave, 2, { thick: 1.1 })
    // A tent on deck, a bed, and the two of them side by side.
    const ladies = [['#7a3b52', '#e6e2dc'], ['#3f6f7a', '#b88a4a']].map(([coat, hair], i) => figure(grave, i ? 0.2 : -0.16, 0.2, 0.08, coat, { live: true, hair, legs: coat, size: 1.15 }))
    kit.box(grave, '#d9a75f', 0.8, 0.1, 0.34, 0.02, 0.14, 0.02); kit.box(grave, '#c5392c', 0.76, 0.05, 0.3, 0.02, 0.23, 0.02)
    kit.halo(grave, '#ff9a4a', 1.9, 0, 0.7, 0.1, { strength: 0.4, always: true })
    const finder = kit.person(field, 1.5, G, -3.6, { coat: '#6d8a9a', trousers: '#5a4636', hair: '#8a6a3a', size: 1.35, turn: 2.6 })
    kit.disk(finder.head, '#c9a45c', 0.15, 0.02, 0, 0.1, 0); kit.disk(finder.head, '#c9a45c', 0.08, 0.07, 0, 0.11, 0)
    const spade = kit.live(finder.armR, 0.02, -0.14, 0); kit.rod(spade, '#a8703f', [0, 0.18, 0], [0, -0.3, 0], 0.016); kit.box(spade, '#7c8794', 0.1, 0.13, 0.02, 0, -0.42, 0)
    secret('mound', mound, {
      seconds: 10.5,
      cues: [...[0.5, 1.1].map((s): [number, () => void] => [s, () => { sound.hiss({ from: 700, to: 300, dur: 0.2, vol: 0.14 }); sparks.burst(front(mound, [-0.6, 0.3, 0.75]), { n: 8, colors: ['#8a6248', '#7fb457'], up: 1.3 }) }]), [1.75, () => sound.tune('38 r:.3 38', { bpm: 220, voice: 'wood', vol: 0.4 })], [2.5, () => sound.hiss({ from: 160, to: 420, dur: 1.5, vol: 0.25 })], [3.6, () => sound.tune('57:2 60 64 62 60 57:3', { bpm: 130, voice: 'organ', vol: 0.09 })], [8.3, () => sound.hiss({ from: 420, to: 140, dur: 1, vol: 0.22 })]],
      play(t) {
        const open = hold(t, 2.4, 3.6, 8.2, 9.3), up = hold(t, 3, 4.5, 7.3, 8.6)
        halves.forEach((h, i) => { h.position.x = (i ? 1 : -1) * 0.85 * open; h.rotation.z = (i ? -1 : 1) * 0.35 * open })
        grave.visible = open > 0.02; grave.position.y = lerp(-1.6, 0.18, up); grave.rotation.y = 0.12 + 0.12 * Math.sin(t)
        ladies.forEach((l, i) => { l.rotation.y = (i ? -1 : 1) * 0.6 * hold(t, 4.7, 5.2, 6, 6.6) })
        finder.g.visible = t > 0
        const away = ramp(t, 2.2, 2.9)
        finder.g.position.set(1.55 - 0.45 * away, G + 0.2 * hop(t, 1.8, 2.15), -3.75 + 0.35 * away)
        finder.g.rotation.y = lerp(2.3, 1.9, away) - 1.3 * hold(t, 9.2, 9.5, 10.3, 10.5)
        finder.armR.rotation.x = -0.6 - 0.8 * Math.max(0, Math.sin((t - 0.2) * 10.4)) * (t < 1.7 ? 1 : 0); finder.armL.rotation.x = finder.armR.rotation.x
        finder.armL.rotation.z = -2.2 * hold(t, 4.6, 5, 7, 7.4)
        finder.head.rotation.x = 0.3 * hold(t, 4.6, 5, 7, 7.6)
      },
      focus: 0.22, look: [-0.2, 1.1, 0.3], photo: 5.6,
    })

    // ---------- the peacock ----------
    const grove = stage(5.6, -1.7, -6.6, 6.2)
    const strut = kit.live(grove, 5.2, G, -1.75), bird = kit.live(strut), blue = '#2456b8'
    kit.ball(bird, blue, 0.17, 0, 0.27, 0, 0.13, 0.11); kit.tube(bird, blue, [[0.1, 0.3, 0], [0.19, 0.42, 0], [0.18, 0.58, 0]], 0.045); kit.ball(bird, blue, 0.06, 0.2, 0.6, 0); kit.cone(bird, '#e2b04a', 0.022, 0.08, 0.25, 0.59, 0, 6).rotation.z = -Math.PI / 2
    for (const s of [-1, 1]) { kit.ball(bird, '#ffffff', 0.02, 0.225, 0.615, s * 0.042); kit.ball(bird, '#1f1a22', 0.011, 0.236, 0.618, s * 0.055); kit.rod(bird, '#a08664', [0.01, 0.18, s * 0.05], [0.02, 0, s * 0.05], 0.013) }
    for (const s of [-1, 0, 1]) { kit.rod(bird, '#2f8fae', [0.19, 0.64, 0], [0.17 + s * 0.05, 0.75, 0], 0.007); kit.ball(bird, '#35c0a8', 0.018, 0.17 + s * 0.05, 0.76, 0) }
    // Each feather lies flat behind the bird, and stands up into a wheel.
    const wheel = kit.live(bird, -0.1, 0.28, 0), feathers = [...Array(13)].map((_, i) => {
      const f = kit.live(wheel); kit.rod(f, '#2f8a5a', [0, 0, 0], [0, 0.62, 0], 0.018); kit.ball(f, '#37a06a', 0.05, 0, 0.42, 0, 0.17, 0.085)
      kit.ball(f, '#3fae74', 0.03, 0, 0.66, 0, 0.12, 0.1); kit.ball(f, '#e2a83c', 0.034, 0.005, 0.68, 0, 0.075, 0.068); kit.ball(f, blue, 0.038, 0.008, 0.68, 0, 0.045, 0.042); return f
    })
    const chief = kit.person(grove, 6.5, G, -1.45, { coat: '#7a4a2a', trousers: '#4b5a4a', hair: '#d99a3c', size: 1.45, turn: -1.1 })
    kit.ball(chief.head, '#d99a3c', 0.07, 0, 0.0, 0.055, 0.085, 0.045); kit.cone(chief.head, '#9aa4ae', 0.1, 0.13, 0, 0.1, 0); kit.box(chief.head, '#7c8794', 0.022, 0.08, 0.03, 0, 0.05, 0.09)
    secret('peacock', strut, {
      seconds: 8,
      cues: [...[0.4, 0.8, 1.2, 1.6].map((s, i): [number, () => void] => [s, () => sound.note(62 + (i % 2) * 3, { voice: 'wood', dur: 0.1, vol: 0.12 })]), [2.5, () => { sound.tune('60:.3 64:.3 67:.3 72:.3 76:.3 79:.3 84:2', { bpm: 240, voice: 'glass' }); sparks.burst(front(strut, [0, 0.8, 0]), { n: 34, colors: ['#35c0a8', '#2456b8', '#ffd76a'], up: 2 }) }], [3.7, () => { sound.glide(620, 1150, { dur: 0.35, type: 'sawtooth', vol: 0.07 }); sound.glide(1150, 560, { dur: 0.5, delay: 0.35, type: 'sawtooth', vol: 0.07 }) }], [4.5, () => { sound.note(38, { voice: 'wood', vol: 0.35 }); sound.hiss({ from: 400, to: 150, dur: 0.3 }) }]],
      play(t) {
        const go = ramp(t, 0.2, 1.9) - ramp(t, 6.8, 7.9), fan = pop(part(t, 2.4, 3.1)) * (1 - ramp(t, 6.2, 6.8)) * (t > 2.4 ? 1 : 0)
        strut.position.set(5.2 + 0.45 * go, G + 0.04 * Math.abs(Math.sin(t * 8)) * (go % 1 ? 1 : 0), -1.75 - 0.1 * go)
        strut.rotation.y = lerp(-0.6, -1.35, ramp(t, 0.2, 1)) + 0.3 * Math.sin((t - 3.1) * 2) * hold(t, 3.1, 3.5, 5.8, 6.2); if (t === 0 || t > 7.95) strut.rotation.y = -0.6
        strut.scale.setScalar(1.05 + 0.45 * go)
        bird.rotation.z = -0.2 * hold(t, 3.6, 3.8, 4.2, 4.5)
        feathers.forEach((f, i) => { const a = (i / 12 - 0.5) * 3; f.rotation.set(lerp(0.02 * (i - 6), a, fan), 0, lerp(1.75, 0.2, fan)); f.rotation.order = 'ZXY'; if (fan > 0.5) f.rotation.x += 0.02 * Math.sin(t * 40 + i) })
        chief.g.visible = t > 1.2 && t < 7.4
        const fall = ramp(t, 4.1, 4.55) * (1 - ramp(t, 5.6, 6.1)), clap = hold(t, 6.1, 6.3, 7, 7.3)
        chief.g.position.set(6.5, G + 0.1 * fall, lerp(-2.6, -1.45, ramp(t, 1.2, 2.2))); chief.g.rotation.set(-1.4 * fall, lerp(0, -1, ramp(t, 2, 2.4)), 0)
        chief.walk(t * 9, 0.6 * (1 - ramp(t, 2, 2.2)))
        chief.armL.rotation.z = -2.4 * hold(t, 3, 3.2, 5.2, 5.8) - 0.4 * clap; chief.armR.rotation.z = -chief.armL.rotation.z; chief.armL.rotation.x = chief.armR.rotation.x = -clap * (1.2 + 0.3 * Math.sin(t * 22)) + chief.legR.rotation.x * (1 - clap)
      },
      idle(t) { bird.rotation.z = -0.35 * Math.max(0, Math.sin(t * 0.8)) ** 6 },
      focus: 0.22, look: [0.2, 1, 0], photo: 3.4,
    })

    // ---------- Fram and Gjøa ----------
    const FACE = 1.95, slip = stage(5.4, 3.55, 10.9, 3.4, FACE), seen = 1.08 - FACE // Fram's glass front looks north-east over the fjord; `seen` turns people back to the visitor
    const tent = (p: T.Object3D, w: number, h: number, d: number, blue2: string) => {
      const slope = Math.atan2(h, w / 2), long = Math.hypot(h, w / 2)
      for (const s of [-1, 1]) { const r = kit.box(p, s > 0 ? blue2 : '#e9e4d6', long, 0.09, d, (s * w) / 4, h / 2, 0); r.rotation.z = -s * slope; for (let i = 0; i < 4; i++) { const seam = kit.box(p, s > 0 ? '#d8d2c1' : '#cfc8b6', long * 0.98, 0.02, 0.03, (s * w) / 4 + s * 0.04, h / 2 + 0.05, (i / 3 - 0.5) * d * 0.9); seam.rotation.z = -s * slope } }
      kit.cut(p, '#cdbf9f', [[-w / 2 + 0.1, 0], [w / 2 - 0.1, 0], [0, h - 0.12]], 0.06, 0, 0, -d / 2 + 0.1)
      kit.box(p, '#7b6d5a', 0.08, 0.12, d + 0.1, 0, h - 0.06, 0)
    }
    const dock = kit.live(slip, 5.4, G, 3.55); tent(dock, 2.25, 2.85, 2.5, '#f3efe3')
    const pane = kit.cut(dock, kit.glass('#bfe4f2', 0.3), [[-0.98, 0], [0.98, 0], [0, 2.6]], 0.02, 0, 0, 1.16); pane.userData.keep = true
    for (const y of [0.75, 1.45]) kit.box(dock, '#7b6d5a', 2.05 * (1 - y / 2.75), 0.04, 0.05, 0, y, 1.17)
    const small = kit.group(root, 10, G, 1.35); small.scale.setScalar(0.55); small.rotation.y = FACE; tent(small, 1.8, 2.4, 2.4, '#dfe8ea'); kit.cut(small, kit.window, [[-0.8, 0], [0.8, 0], [0, 2.1]], 0.02, 0, 0, 1.1)
    { const g = kit.group(root, 12.2, G, 4.5); g.rotation.y = 1.08; kit.sign(g, 'FRAM', 0.36, 0, 0.42, 0.03, { bg: '#22466b', ink: '#ffffff' }); kit.box(g, '#7b6d5a', 0.06, 0.3, 0.04) }
    kit.box(slip, '#a08664', 0.9, 0.05, 1, 5.4, 0.22, 5.35)
    const fram = kit.live(slip, 5.4, 0, 3.4), body = kit.live(fram)
    fram.rotation.y = -Math.PI / 2 // bow towards the sea
    hull(kit, body, { len: 2.3, beam: 0.92, h: 0.62, rise: 0.14, keel: 0.22, power: 3.4, planks: ['#7d3b2c', '#8c4433', '#2a3038', '#323944', '#2a3038', '#e9e0c8'], inside: '#a07a50' })
    kit.area(body, '#c79f6c', [[-1.05, 0], [-0.8, -0.34], [0.6, -0.36], [1.05, 0], [0.6, 0.36], [-0.8, 0.34]], { y: 0.52, h: 0.04 })
    kit.rod(body, '#a8703f', [1.05, 0.72, 0], [1.6, 0.95, 0], 0.03)
    for (const [x, h] of [[0.55, 1.75], [-0.1, 1.9], [-0.75, 1.5]]) { kit.rod(body, '#b98352', [x, 0.5, 0], [x, 0.4 + h, 0], 0.03); kit.rod(body, '#d8c39a', [x - 0.02, 0.4 + h * 0.8, -0.34], [x - 0.02, 0.4 + h * 0.8, 0.34], 0.02); kit.rod(body, '#8d8270', [x, 0.4 + h, 0], [x - 0.42, 0.62, 0], 0.007) }
    kit.box(body, '#e9e0c8', 0.34, 0.2, 0.36, -0.45, 0.55, 0); kit.box(body, kit.window, 0.35, 0.08, 0.2, -0.45, 0.62, 0); kit.disk(body, '#2a3038', 0.07, 0.4, -0.3, 0.6, 0)
    const mill = kit.live(body, 0.25, 1.35, 0.3); kit.rod(body, '#b98352', [0.25, 0.5, 0.3], [0.25, 1.35, 0.3], 0.03)
    // The mill looks forwards, which is where the visitor stands.
    for (let i = 0; i < 4; i++) { const b = kit.group(mill, 0.06); b.rotation.x = (i * TAU) / 4; kit.box(b, '#fff6e4', 0.02, 0.42, 0.13, 0, 0.03, 0.04) }
    kit.ball(mill, '#c5392c', 0.05, 0.07)
    const bulbs = kit.live(body); for (const x of [0.75, 0.15, -0.5]) kit.ball(bulbs, kit.lit('#fff0a8'), 0.06, x, 1.05, 0); kit.halo(bulbs, '#ffdf80', 2.1, 0.3, 1.1, 0.2, { strength: 0.55, always: true })
    const ice = kit.live(slip, 5.4, 0.01, 7.7), sheet = kit.live(ice), floes = [...Array(9)].map((_, i) => {
      const f = kit.live(ice), a = (i / 9) * TAU + 0.35, w = 0.5 + 0.2 * dice(i, 4)
      kit.area(f, i % 2 ? '#e4f3f8' : '#ffffff', [[-w, -0.35], [-0.1, -0.5], [w * 0.8, -0.3], [w, 0.3], [0, 0.45], [-w * 0.9, 0.3]], { h: 0.13, soft: false }); f.rotation.y = a * 2
      return Object.assign(f, { a })
    })
    kit.disk(sheet, '#dcEff6', 1.85, 0.05, 0, 0, 0, 1.8, 14)
    const years = ['1893', '1894', '1895', '1896'].map((y) => { const s = kit.live(root, 13.2, 0.62, 4.6); kit.sign(s, y, 0.42, 0, 0.2, 0.03, { bg: '#ffffff', ink: '#22466b' }); kit.box(s, '#22466b', 1.22, 0.5, 0.04, 0, -0.05, 0); kit.rod(s, '#7b6d5a', [0, 0, -0.02], [0, -0.6, -0.02], 0.03); s.rotation.y = 1.08; return s })
    const sailors = [['#7b5a3c', '#5b6670'], ['#5b6670', '#7b5a3c']].map(([coat, trousers], i) => { const p = kit.person(ice, i ? 1.25 : -1.25, 0.1, i ? 0.5 : 0.75, { coat, trousers, hat: i ? '#c5392c' : '#3b7ea1', size: 1.35 }); return p })
    act('fram', dock, {
      seconds: 12,
      cues: [[0.2, () => sound.note(41, { voice: 'brass', dur: 1.2, vol: 0.12 })], [1.7, () => { sound.hiss({ from: 1400, to: 300, dur: 0.7, vol: 0.2 }); sparks.burst(front(slip, [5.4, 0.2, 7.6]), { n: 30, colors: ['#fff', '#a9ddec'], up: 2 }) }], [2.7, () => sound.tune('84:.5 88:.5 91:.5 96', { bpm: 260, voice: 'glass', vol: 0.05 })], ...[3.6, 4, 4.3].map((s): [number, () => void] => [s, () => { sound.glide(120, 70, { dur: 0.35, type: 'sawtooth', vol: 0.1 }); sound.note(35, { voice: 'wood', vol: 0.25 }) }]), [4.75, () => { sound.glide(180, 720, { dur: 0.35, vol: 0.12 }); sparks.burst(front(slip, [5.4, 0.2, 7.7]), { n: 40, colors: ['#ffffff', '#cfeaf4'], up: 2.4, speed: 2 }) }], [5.4, () => sound.tune('62 65 69 65 62 65 69 74:2', { bpm: 200, voice: 'wood', vol: 0.09 })], [9.3, () => { sound.hiss({ from: 900, to: 200, dur: 0.7, vol: 0.2 }); sound.note(33, { voice: 'wood', vol: 0.3 }) }]],
      play(t) {
        const out = ramp(t, 0.2, 2.2) - ramp(t, 10, 11.8), cold = ramp(t, 2.3, 3.5) * (1 - ramp(t, 9.2, 9.9)), up = pop(part(t, 4.7, 5.2)) * (t > 4.7 ? 1 : 0) * (1 - ramp(t, 9.2, 9.6))
        // Three years of drifting, in four seconds.
        const drift = ramp(t, 5.2, 9.2) * (1 - ramp(t, 9.2, 10)), dx = 1.2 * drift, turn = 0.5 * Math.sin(drift * Math.PI)
        fram.position.set(5.4 + dx, lerp(G + 0.04, -0.12, ramp(out, 0.35, 0.65)), 3.4 + 4.25 * out)
        fram.rotation.y = -Math.PI / 2 + turn
        const squeeze = hold(t, 3.4, 3.6, 4.6, 4.7) * Math.sin(t * 46)
        body.position.y = 0.42 * up; body.rotation.set(0.13 * up + 0.03 * squeeze + 0.1 * boing(t, 4.8, 12, 3), 0, 0.05 * up); body.scale.set(1, 1, 1 - 0.05 * hold(t, 3.4, 3.6, 4.6, 4.7))
        ice.visible = cold > 0.01; ice.position.x = 5.4 + dx; ice.rotation.y = turn; sheet.scale.set(Math.max(0.01, cold), 1, Math.max(0.01, cold))
        floes.forEach((f, i) => { const r = lerp(2.3, 0.98 + 0.12 * (i % 2), ramp(t, 2.6, 4.6)) + 0.5 * ramp(t, 9.2, 9.8); f.position.set(Math.cos(f.a) * r * 0.85, 0.04, Math.sin(f.a) * r * 1.02); f.rotation.x = 0.22 * hold(t, 3.8, 4.7, 9, 9.4) * Math.sin(f.a); f.rotation.z = -0.22 * hold(t, 3.8, 4.7, 9, 9.4) * Math.cos(f.a); f.scale.setScalar(Math.max(0.01, cold)) })
        mill.rotation.x = 40 * ramp(t, 5, 9.4) ; if (t === 0) mill.rotation.x = 0
        bulbs.visible = t > 5.6 && t < 9.3
        const year = t < 3.4 || t > 9.6 ? -1 : Math.min(3, Math.floor((t - 3.4) / 1.5)); years.forEach((s, i) => { s.visible = i === year; s.scale.setScalar(Math.max(0.01, pop(part(t, 3.4 + i * 1.5, 3.65 + i * 1.5)))) })
        sailors.forEach((s, i) => { const on = ramp(t, 5.3 + i * 0.3, 5.7 + i * 0.3) * (1 - ramp(t, 8.9, 9.2)); s.g.visible = on > 0; s.g.scale.setScalar(1.35 * Math.max(0.01, on)); s.g.position.y = 0.17 + 0.16 * Math.abs(Math.sin(t * 6 + i * 1.6)); s.g.rotation.y = seen + 0.5 * Math.sin(t * 3 + i); s.armL.rotation.z = -2.3 - 0.4 * Math.sin(t * 9); s.armR.rotation.z = i ? 0.3 : 2.3; s.walk(t * 6, 0.5); s.armL.rotation.x = s.armR.rotation.x = 0 })
      },
      focus: 0.24, look: [0.5, 0.3, 3.4],
    })

    // ---------- Kon-Tiki ----------
    const quay = stage(1.3, 3.75, 7.4, 3.4)
    const museum = kit.live(quay, 1.3, G, 3.75)
    kit.box(museum, '#b98a5a', 2.1, 0.62, 1.1); for (let i = 0; i < 10; i++) kit.box(museum, '#a67848', 0.03, 0.6, 1.13, -0.95 + i * 0.21)
    kit.box(museum, '#efe8d8', 2.25, 0.09, 1.25, 0, 0.62); kit.box(museum, '#efe8d8', 1, 0.3, 0.8, -0.35, 0.7, -0.05); kit.box(museum, kit.window, 0.94, 0.16, 0.82, -0.35, 0.77, -0.05)
    kit.box(museum, kit.glow('#ffd07a', '#86a9b8'), 0.95, 0.4, 0.04, 0.1, 0.08, 0.56); kit.sign(museum, 'KON-TIKI', 0.24, 0.05, 0.86, 0.66, { bg: '#c5532f', ink: '#fff6df' })
    // The Maritime Museum stands south of them, low and made of brick, with its gables to the fjord.
    { const g = kit.group(root, 9.85, G, 5.65); g.rotation.y = 0.75; g.scale.setScalar(0.88); for (const x of [-0.62, 0, 0.62]) { kit.cut(g, x ? '#b5694a' : '#c07a58', [[-0.3, 0], [0.3, 0], [0.3, 0.34], [-0.3, 0.6]], 1, x); kit.box(g, kit.window, 0.36, 0.24, 0.03, x, 0.08, 0.5) } }
    // A stone friend from Easter Island.
    const moai = kit.group(quay, 2.85, G, 4.35); kit.box(moai, '#8b8f8c', 0.34, 0.08, 0.3); kit.box(moai, '#a3a69f', 0.24, 0.62, 0.22, 0, 0.08); kit.box(moai, '#a3a69f', 0.29, 0.08, 0.3, 0, 0.5, 0.02); kit.box(moai, '#a3a69f', 0.07, 0.22, 0.12, 0, 0.3, 0.12); kit.box(moai, '#7d817b', 0.16, 0.025, 0.03, 0, 0.24, 0.11); for (const s of [-1, 1]) { kit.box(moai, '#7d817b', 0.07, 0.05, 0.03, s * 0.07, 0.45, 0.105); kit.box(moai, '#a3a69f', 0.04, 0.24, 0.1, s * 0.14, 0.3) }
    moai.scale.setScalar(1.25)
    const sea1 = kit.group(quay, 0, 0, 2.2)
    const raft = kit.live(sea1, 1, 0, 6.95), deck = kit.live(raft), log = '#c9a26a'
    for (let i = 0; i < 9; i++) { const z = (i - 4) * 0.115, l = 1.25 - Math.abs(i - 4) * 0.07; kit.rod(deck, i % 2 ? log : '#b98f58', [-0.75, 0.05, z], [l - 0.55, 0.05, z], 0.06) }
    for (const x of [-0.5, 0, 0.45]) kit.rod(deck, '#8f6a3c', [x, 0.12, -0.5], [x, 0.12, 0.5], 0.03)
    kit.box(deck, '#d9bd7c', 0.55, 0.26, 0.5, -0.42, 0.13); kit.cut(deck, '#a88848', [[-0.34, 0], [0.34, 0], [0, 0.18]], 0.62, -0.42, 0.38).rotation.y = Math.PI / 2
    for (const s of [-1, 1]) kit.rod(deck, '#8f6a3c', [0.12, 0.1, s * 0.34], [0.12, 1.45, 0], 0.024)
    kit.rod(deck, '#8f6a3c', [-0.78, 0.2, 0.05], [-1.15, 0.02, 0.18], 0.025)
    // The sail with the sun god's face.
    const sail = kit.live(deck, 0.17, 0.42, 0.06)
    kit.box(sail, '#f3e4c2', 0.98, 0.86, 0.03, 0, 0.05); kit.rod(sail, '#8f6a3c', [-0.56, 0.92, 0], [0.56, 0.92, 0], 0.025)
    const red = '#b8402a'; kit.box(sail, red, 0.44, 0.5, 0.045, 0, 0.18); kit.box(sail, '#f3e4c2', 0.34, 0.08, 0.05, 0, 0.27)
    for (const s of [-1, 1]) { kit.box(sail, '#f3e4c2', 0.12, 0.1, 0.055, s * 0.11, 0.46); kit.box(sail, '#2b2430', 0.05, 0.06, 0.06, s * 0.11, 0.48) } kit.box(sail, '#f3e4c2', 0.06, 0.14, 0.055, 0, 0.36)
    for (let i = 0; i < 5; i++) kit.box(sail, red, 0.05, 0.12, 0.045, -0.2 + i * 0.1, 0.71)
    raft.rotation.y = Math.PI; sail.rotation.y = Math.PI // sails west, face to the visitor
    const crew = [['#d8573c', '#e0b04a'], ['#3b7ea1', '#6d4630'], ['#6f9e5b', '#d9c08a']].map(([coat, hair], i) => kit.person(deck, [0.55, -0.02, -0.62][i], 0.12, [-0.2, -0.38, -0.36][i], { coat, hair, size: 1.1, turn: Math.PI, trousers: '#c9b48a' }))
    const pan = kit.live(crew[1].armR, 0.03, -0.15, 0.02); kit.rod(pan, '#2b2f38', [0, 0, 0], [0, 0, 0.18], 0.014); kit.disk(pan, '#2b2f38', 0.11, 0.03, 0, -0.01, 0.27)
    const fish = [0, 1, 2, 3].map(() => { const f = kit.live(sea1); kit.ball(f, '#4f9fc4', 0.15, 0, 0, 0, 0.055, 0.045); kit.cone(f, '#4f9fc4', 0.06, 0.1, -0.2, 0, 0, 5).rotation.z = -Math.PI / 2; for (const s of [-1, 1]) kit.ball(f, '#e2f3f8', 0.05, 0.02, 0.03, s * 0.12, 0.012, 0.11); return f })
    const whale = kit.live(sea1); { const skin = '#40617a', spot = '#dcecf2'
      kit.ball(whale, skin, 1.15, 0, 0, 0, 0.2, 0.42); kit.ball(whale, skin, 0.5, 0.75, 0, 0, 0.17, 0.42); kit.cut(whale, skin, [[-0.25, 0], [0.15, 0], [-0.25, 0.34]], 0.05, -0.35, 0.16); kit.cut(whale, skin, [[-0.1, 0], [0.2, 0], [-0.28, 0.5]], 0.05, -1.2, 0.02)
      for (let i = 0; i < 30; i++) { const x = -0.8 + (i % 10) * 0.19, z = [-0.17, 0.02, 0.2][Math.floor(i / 10)] + 0.04 * dice(i, 1); kit.ball(whale, spot, 0.035, x, 0.2 * Math.sqrt(Math.max(0, 1 - (x / 1.15) ** 2 - (z / 0.42) ** 2)) - 0.003 + (x > 0.7 ? 0.05 : 0), z, 0.014, 0.035) }
      for (const s of [-1, 1]) kit.ball(whale, '#14181d', 0.035, 1.05, 0.1, s * 0.3) }
    const reef = kit.live(sea1, -3.1, 0, 9.35); kit.area(reef, '#f0dba4', [[-1.05, 0], [-0.4, -0.55], [0.7, -0.45], [1, 0.1], [0.3, 0.6], [-0.7, 0.5]], { h: 0.13 }); kit.tube(reef, '#8f6a3c', [[-0.45, 0.1, -0.1], [-0.35, 0.6, -0.1], [-0.12, 1.1, -0.1]], 0.055)
    for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; kit.tube(reef, i % 2 ? '#4f9b4a' : '#62ad55', [[-0.12, 1.1, -0.1], [-0.12 + Math.cos(a) * 0.32, 1.22, -0.1 + Math.sin(a) * 0.32], [-0.12 + Math.cos(a) * 0.62, 0.95, -0.1 + Math.sin(a) * 0.62]], 0.045) }
    const tally = kit.live(reef, 0.35, 0.13, 0.3); kit.rod(tally, '#8f6a3c', [0, 0, 0], [0, 0.4, 0], 0.03); kit.sign(tally, '101 DAYS', 0.32, 0, 0.52, 0.03, { bg: '#fff6df', ink: '#b8402a' }); kit.box(tally, '#8f6a3c', 1.5, 0.37, 0.03, 0, 0.335)
    act('kontiki', museum, {
      seconds: 12,
      cues: [[0.2, () => sound.tune('55:.5 60:.5 64:.5 67', { bpm: 220, voice: 'wood', vol: 0.12 })], ...[1.7, 2.2, 2.7].map((s): [number, () => void] => [s, () => { sound.glide(500, 1100, { dur: 0.18, vol: 0.05 }); sound.hiss({ from: 2000, to: 800, dur: 0.2, vol: 0.08 }) }]), [3.35, () => sound.note(76, { voice: 'bell', vol: 0.16 })], [4.4, () => sound.glide(90, 55, { dur: 2.2, vol: 0.2 })], [5.4, () => sound.hiss({ from: 700, to: 200, dur: 1.2, vol: 0.18 })], [8.6, () => { sound.note(34, { voice: 'wood', vol: 0.4 }); sound.hiss({ from: 1200, to: 200, dur: 0.6, vol: 0.25 }); sparks.burst(front(sea1, [-2, 0.2, 8.9]), { n: 40, colors: ['#ffffff', '#a9ddec'], up: 2.2 }) }], [9.2, () => sound.tune('67 72 76 79:2', { bpm: 230, voice: 'brass', vol: 0.09 })]],
      play(t) {
        const go = ramp(t, 0.3, 8.7), home = ramp(t, 11.2, 12), x = lerp(1, -1.75, go), z = lerp(6.95, 8.75, go), bump = hold(t, 8.6, 8.75, 11, 11.4), lift = hold(t, 5.1, 5.7, 6.5, 7.2)
        raft.visible = !(t > 11.4); raft.position.set(lerp(x, 1, home), 0.16 * lift + 0.05 * bump, lerp(z, 6.95, home)); raft.rotation.y = Math.PI + 0.25 * hold(t, 0.4, 1.2, 8, 9)
        deck.rotation.set(0.05 * Math.sin(t * 2.4) + 0.08 * Math.sin(t * 7) * lift, 0, 0.06 * Math.sin(t * 2) + 0.17 * bump); deck.position.y = 0.03 * Math.sin(t * 2.4)
        fish.forEach((f, i) => { const a = 1.6 + i * 0.5, k = part(t, a, a + 0.75); f.visible = k > 0 && (i < 3 ? t < 9 : k < 1) && t < 4.2; f.position.set(raft.position.x + lerp(1.7, [0.35, -0.3, 0, 0][i], k), 0.1 + 0.95 * 4 * k * (1 - k) * 0.8 + 0.18 * k + (i === 2 ? 0.34 * k : 0), raft.position.z + lerp(0.5, 0.42, k)); f.rotation.set(0, Math.PI, (0.5 - k) * -1.6); if (k === 1 && i < 3) f.rotation.z = 0.4 * Math.sin(t * 25 + i) })
        crew.forEach((c, i) => { const land = i < 2 ? 0 : hop(t, 9, 9.6); c.g.position.y = 0.12 + land * 0.2 + 0.18 * Math.abs(Math.sin(t * 7 + i)) * hold(t, 9, 9.2, 10.8, 11); c.armL.rotation.z = -2.4 * Math.max(hold(t, 9, 9.2, 10.8, 11), i ? 0 : hold(t, 0.3, 0.5, 1.2, 1.4)); if (i !== 1) c.armR.rotation.z = -c.armL.rotation.z; c.head.rotation.x = 0.5 * hold(t, 4.8, 5.1, 6.4, 7) })
        crew[1].armR.rotation.x = -1.5 * hold(t, 1.5, 1.7, 3.6, 3.9) - 0.5 * hop(t, 3.2, 3.5)
        whale.visible = t > 4 && t < 8.4; const w = part(t, 4, 8.4); whale.position.set(lerp(-3.4, 2.6, w), -0.3 + 0.3 * hold(w, 0.02, 0.2, 0.75, 0.98), lerp(9.1, 7.4, w)); whale.rotation.set(0, 0.28 + 0.1 * Math.sin(t * 3), 0)
        const land = pop(part(t, 7.3, 7.9)) * (1 - ramp(t, 11, 11.4)); reef.visible = t > 7.3 && land > 0.01; reef.scale.setScalar(Math.max(0.01, land)); tally.scale.setScalar(Math.max(0.01, pop(part(t, 9.1, 9.5)))); tally.visible = t > 9.1
      },
      focus: 0.23, look: [-1.7, 0.4, 5],
    })

    // ---------- Ra ----------
    const RX = 0, RZ = 0, west = stage(0, 0, 6.5, 11.7) // the real one sailed west too
    const ra = kit.live(west, RX, 0, RZ)
    const reeds = (tail: number) => {
      const g = kit.live(ra), gold = '#d8b45c'
      for (const [dy, dz, r] of [[0.03, 0, 0.16], [0.08, 0.17, 0.13], [0.08, -0.17, 0.13]]) kit.tube(g, dz ? gold : '#c79f48', [[-0.98, 0.32 + tail + dy, dz * 0.3], [-0.72, 0.1 + dy + tail * 0.4, dz * 0.8], [-0.2, dy, dz], [0.3, dy, dz], [0.75, 0.16 + dy, dz * 0.8], [1.08, 0.62 + dy, dz * 0.2]], r)
      for (const x of [-0.6, -0.25, 0.1, 0.45]) { const b = kit.ring(g, '#8f6a3c', 0.24, 0.018, x, 0.08, 0); b.rotation.y = Math.PI / 2; b.scale.y = 0.62 }
      kit.ball(g, '#8f6a3c', 0.09, 1.1, 0.7, 0, 0.12, 0.09); kit.box(g, '#b98f58', 0.42, 0.24, 0.32, -0.35, 0.2)
      for (const s of [-1, 1]) kit.rod(g, '#8f6a3c', [0.2, 0.2, s * 0.17], [0.2, 1.3, 0], 0.02)
      const cloth = kit.group(g, 0.24, 0.42, 0.05); kit.cut(cloth, '#f3dfae', [[-0.3, 0], [0.3, 0], [0.5, 0.78], [-0.5, 0.78]], 0.03); const sun = kit.disk(cloth, '#e8772e', 0.19, 0.05, 0, 0.42, -0.02); sun.rotation.x = Math.PI / 2
      return g
    }
    const ra1 = reeds(-0.12), ra2 = reeds(0.3)
    const pals = [['#d8573c', '#f0c09a', '#d9c08a'], ['#3b7ea1', '#8a5a3c', '#2b2028'], ['#e9b23b', '#e8b890', '#2b2028']].map(([coat, skin, hair], i) => kit.person(ra, [0.62, -0.02, -0.72][i], 0.2, 0.05, { coat, skin, hair, size: 1.15, turn: Math.PI + 0.2 }))
    const beach = kit.live(west, -4.5, 0, 0.35); kit.area(beach, '#f0dba4', [[-0.75, 0], [-0.1, -0.5], [0.75, -0.1], [0.5, 0.5], [-0.4, 0.5]], { h: 0.12 }); kit.tube(beach, '#8f6a3c', [[0.2, 0.1, -0.1], [0.28, 0.6, -0.1], [0.12, 1.05, -0.1]], 0.05); for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; kit.tube(beach, '#58a550', [[0.12, 1.05, -0.1], [0.12 + Math.cos(a) * 0.3, 1.16, -0.1 + Math.sin(a) * 0.3], [0.12 + Math.cos(a) * 0.55, 0.9, -0.1 + Math.sin(a) * 0.55]], 0.045) }
    const flagB = kit.live(beach, -0.3, 0.1, 0.15); kit.sign(flagB, 'BARBADOS', 0.27, 0, 0.55, 0.02, { bg: '#1f5fa8', ink: '#ffd34d' }); kit.rod(flagB, '#8f6a3c', [0, 0, 0], [0, 0.5, 0], 0.025)
    secret('ra', ra, {
      seconds: 11,
      cues: [[0.2, () => sound.tune('57:.5 58:.5 61:.5 62', { bpm: 200, voice: 'brass', vol: 0.07 })], [1.8, () => sound.glide(380, 140, { dur: 1.6, vol: 0.08 })], ...[2, 2.4, 2.8, 3.2].map((s): [number, () => void] => [s, () => { sound.glide(300, 600, { dur: 0.12, vol: 0.06 }); sparks.burst(front(ra, [-0.4, 0.05, 0.1]), { n: 8, colors: ['#ffffff', '#bfe6f0'], up: 1 }) }]), [4.9, () => { sound.tune('60:.5 64:.5 67:.5 72', { bpm: 280, voice: 'glass' }); sparks.burst(front(ra, [0, 0.2, 0]), { n: 40, colors: ['#ffffff', '#a9ddec', '#ffd76a'], up: 2.4 }) }], [5.6, () => sound.tune('57:.5 58:.5 61:.5 62 r:.3 62:.5 61:.5 62:.5 69:2', { bpm: 210, voice: 'brass', vol: 0.08 })], [9, () => { sound.hiss({ from: 700, to: 300, dur: 0.3 }); sparks.burst(front(west, [-4.5, 1.2, 0.35])) }]],
      play(t) {
        const first = 0.9 * ramp(t, 0.2, 2.4), second = ramp(t, 5.5, 8.9), home = ramp(t, 10.4, 11), sink = ramp(t, 1.7, 4), up = pop(part(t, 4.7, 5.3)) * (t > 4.7 ? 1 : 0)
        ra.position.set(lerp(RX - first * 0.5 - second * 2.45, RX, home), 0, RZ + 0.2 * second * (1 - home)); ra.rotation.y = Math.PI + 0.15; ra.scale.setScalar(1.1)
        ra1.visible = t < 4.4 || t > 10.9; ra2.visible = !ra1.visible
        ra1.position.y = -1.7 * ramp(t, 2.6, 4.3); ra1.rotation.z = 0.5 * sink; if (t > 10.9) { ra1.position.y = 0; ra1.rotation.z = 0 }
        ra2.position.y = lerp(-1.4, 0, up); ra2.rotation.z = 0.05 * Math.sin(t * 3)
        const swim = hold(t, 2.8, 3.5, 4.8, 5.1), joy = Math.max(hold(t, 0.1, 0.3, 1.3, 1.6), hold(t, 9, 9.2, 10.2, 10.4))
        pals.forEach((p, i) => { p.g.position.y = lerp(0.2 + 0.05 * (i === 0 ? 1 : 0) - (i - 0.6) * 0.25 * sink * (1 - swim) * (t < 4.8 ? 1 : 0), -0.3 + 0.04 * Math.sin(t * 6 + i), swim) + 0.15 * Math.abs(Math.sin(t * 7 + i)) * joy; p.g.position.z = 0.05 + 0.25 * swim * (i - 0.5); p.g.rotation.y = Math.PI + 0.2 + (i === 1 ? 1 : i ? 0.9 : -1.2) * hold(t, 3.7, 3.9, 4.4, 4.6); p.armL.rotation.z = -2.6 * Math.max(joy, swim * 0.95) - 0.3 * Math.sin(t * 10 + i) * joy; p.armR.rotation.z = 2.6 * Math.max(joy * (i % 2), swim * 0.95) })
        const land = pop(part(t, 7.4, 7.9)) * (1 - ramp(t, 10.3, 10.7)); beach.visible = t > 7.4 && land > 0.01; beach.scale.setScalar(Math.max(0.01, land))
      },
      idle(t) { ra1.position.y = 0.025 * Math.sin(t * 1.6); ra1.rotation.z = 0.03 * Math.sin(t * 1.2) },
      focus: 0.19, look: [0, 0.4, 0.3], photo: 3,
    })

    // ---------- the ferry ----------
    const pier = stage(7, -2.78, 7.5, -2, 0.5) // Dronningen, the first stop from the City Hall
    for (const x of [7.2, 7.75, 8.3]) for (const z of [-3.05, -2.5]) kit.rod(pier, '#6b5038', [x, -0.05, z], [x, 0.3, z], 0.05)
    kit.box(pier, '#b08a5c', 1.7, 0.07, 0.72, 7.6, 0.24, -2.78)
    const ferry = kit.live(pier, 9.15, 0, -2.8), boat = kit.live(ferry)
    { // White over varnished wood, like the old fjord boats.
      hull(kit, boat, { len: 2, beam: 0.72, h: 0.34, rise: 0.12, keel: 0.2, power: 3, planks: ['#7a3b2a', '#ffffff', '#ffffff', '#b8743c'], inside: '#c79f6c' }); kit.area(boat, '#d8b98a', [[-0.95, 0], [-0.8, -0.27], [0.5, -0.28], [0.92, 0], [0.5, 0.28], [-0.8, 0.27]], { y: 0.26, h: 0.03 })
      kit.box(boat, '#b8743c', 0.95, 0.27, 0.46, -0.28, 0.28); kit.box(boat, kit.window, 0.86, 0.13, 0.48, -0.28, 0.37); kit.box(boat, '#ffffff', 1.1, 0.05, 0.58, -0.28, 0.55); kit.box(boat, '#ffffff', 0.3, 0.24, 0.32, 0.02, 0.6); kit.box(boat, kit.window, 0.31, 0.11, 0.28, 0.02, 0.68); kit.flag(boat, -0.88, 0.3, 0, { h: 0.6 }); for (const s of [-1, 1]) kit.ring(boat, '#e4553d', 0.07, 0.025, 0.05, 0.46, s * 0.25)
    }
    const guests = ['#3b7ea1', '#e9b23b'].map((c, i) => figure(boat, 0.32 + i * 0.22, 0.28, i * 0.08, c, { live: true, turn: -1.2, size: 1.05 }))
    const late = kit.person(pier, 6, G, -2.75, { coat: '#e4553d', hair: '#2b2028', trousers: '#4b5a7a', size: 1.45 })
    const bag = kit.live(late.armR, 0.04, -0.2, 0); kit.box(bag, '#e9b23b', 0.14, 0.14, 0.07, 0, -0.1)
    const sea = new T.CatmullRomCurve3([[9.15, -2.8], [9.25, -3.2], [9.7, -4.4], [10.3, -4.9], [10.9, -3.8], [10.7, -2.3], [9.8, -1.7], [9.2, -2.2]].map(([x, z]) => new T.Vector3(x, 0, z)), true)
    secret('ferry', ferry, {
      seconds: 10,
      cues: [[0.2, () => sound.note(45, { voice: 'brass', dur: 0.8, vol: 0.14 })], ...[...Array(9)].map((_, i): [number, () => void] => [1 + i * 0.2, () => sound.note(i % 2 ? 60 : 57, { voice: 'wood', dur: 0.08, vol: 0.14 })]), [2.85, () => sound.glide(300, 900, { dur: 0.6, vol: 0.09 })], [3.65, () => { sound.note(40, { voice: 'wood', vol: 0.35 }); sound.hiss({ from: 1500, to: 300, dur: 0.6, vol: 0.2 }); sparks.burst(front(ferry, [0, 0.1, 0]), { n: 34, colors: ['#ffffff', '#a9ddec'], up: 1.8 }) }], [4.2, () => sound.tune('67:.5 72:.5 76', { bpm: 260 })], [6.5, () => sound.note(45, { voice: 'brass', dur: 0.5, vol: 0.12 })]],
      play(t) {
        const k = 0.075 * ramp(t, 1, 3.7) + 0.925 * ramp(t, 4, 9.6), at = sea.getPointAt(k % 1), way = sea.getTangentAt(k % 1), heading = Math.atan2(-way.z, way.x)
        ferry.position.copy(at); ferry.rotation.y = lerp(Math.PI / 2, heading, hold(t, 3.8, 4.6, 8.8, 9.6)); if (t > 8.8) ferry.rotation.y = lerp(heading, Math.PI / 2 + (heading < 0 ? 0 : 0), ramp(t, 8.8, 9.6))
        if (k === 0 || t > 9.6) ferry.rotation.y = Math.PI / 2
        boat.rotation.x = 0.28 * boing(t, 3.62, 9, 2.2); boat.position.y = 0.02 * Math.sin(t * 2) * hold(t, 0, 0.4, 9, 9.9)
        const run = part(t, 0.7, 2.85), fly = part(t, 2.85, 3.65); late.g.visible = t > 0.6 && t < 9.7
        if (fly < 1) { late.g.position.set(lerp(lerp(5.6, 8.3, run), at.x, fly), lerp(0.31, 0.32, fly) + 0.4 * 4 * fly * (1 - fly), lerp(-2.75, at.z + 0.1, fly)); late.g.rotation.y = 1.35 - 0.5 * fly }
        else { late.g.position.copy(at).add(new T.Vector3(0.75 * Math.cos(ferry.rotation.y) * 0.4, 0.3, -0.75 * Math.sin(ferry.rotation.y) * 0.4)); late.g.rotation.y = 0.5 }
        late.walk(t * 17, run < 1 && run > 0 ? 1 : 0); late.armL.rotation.z = -2.5 * hold(t, 2.8, 3, 5.6, 6); late.armR.rotation.z = 2.5 * hold(t, 2.8, 3, 5.6, 6)
        guests.forEach((g, i) => { g.position.y = 0.28 + 0.15 * Math.abs(Math.sin(t * 8 + i)) * hold(t, 3.7, 3.9, 5.4, 5.6) })
      },
      idle(t) { boat.position.y = 0.025 * Math.sin(t * 1.5); boat.rotation.x = 0.04 * Math.sin(t * 1.1) },
      focus: 0.24, look: [0, 0.4, 0.5], photo: 3.2,
    })

    // ---------- the farm under grass ----------
    const tun = stage(-6.3, 1.35, -3.8, -2.7)
    const farm = kit.live(tun, -6.3, G, 1.35), wood = '#7d5233'; farm.rotation.y = 0.12
    { const W = 1.9, D = 1.15, H = 0.62, U = 0.5
      for (let i = 0; i < 5; i++) { kit.box(farm, i % 2 ? wood : '#6b4529', W, H / 5, D, 0, (i * H) / 5); for (const [x, z] of [[-W / 2, D / 2], [W / 2, D / 2], [-W / 2, -D / 2], [W / 2, -D / 2]]) kit.box(farm, i % 2 ? '#8a5c3a' : wood, i % 2 ? 0.24 : 0.1, H / 5, i % 2 ? 0.1 : 0.24, x, (i * H) / 5, z) }
      const end = kit.cut(farm, wood, [[-D / 2, 0], [D / 2, 0], [0, U]], W, 0, H); end.rotation.y = Math.PI / 2
      const slope = Math.atan2(U, D / 2), long = Math.hypot(U, D / 2) + 0.14
      for (const s of [-1, 1]) { const bark = kit.box(farm, '#e9dcc4', W + 0.24, 0.05, long + 0.03, 0, H + U / 2 - 0.06, (s * D) / 4 + s * 0.04); bark.rotation.x = s * slope; const turf = kit.box(farm, '#7cb04f', W + 0.2, 0.13, long - 0.05, 0, H + U / 2 - 0.02, (s * D) / 4 + s * 0.03); turf.rotation.x = s * slope }
      kit.box(farm, '#4d3322', 0.3, 0.44, 0.05, -0.35, 0.02, D / 2); for (const x of [0.2, 0.62]) { kit.box(farm, '#fff6e4', 0.27, 0.27, 0.03, x, 0.22, D / 2); kit.box(farm, kit.window, 0.21, 0.21, 0.05, x, 0.25, D / 2) } kit.box(farm, '#9a9489', 0.2, 0.42, 0.2, 0.6, H + 0.3, -0.12) }
    const ridge = 1.17, tufts = [...Array(7)].map((_, i) => { const g = kit.live(farm, -0.84 + i * 0.28, 0, 0); for (let j = 0; j < 9; j++) { const z = (j / 8 - 0.5) * 1.1, c = kit.cone(g, ['#6da044', '#8cc257', '#a5cf63'][j % 3], 0.05, 0.3 + 0.12 * dice(i, j), 0.12 * (dice(j, i) - 0.5), 0, z, 5); c.position.y = ridge - 0.06 - Math.abs(z) * 0.86; c.rotation.x = z * 0.4 } if (i % 2) { kit.ball(g, '#fff', 0.035, 0.03, ridge - 0.02, 0.3); kit.ball(g, '#e9b23b', 0.035, -0.03, ridge + 0.06, 0.15) } return g })
    const goat = kit.live(farm, 0.2, 0, 1.15), gb = kit.live(goat); goat.scale.setScalar(1.35)
    kit.ball(gb, '#f4efe4', 0.17, 0, 0.27, 0, 0.1, 0.085); kit.ball(gb, '#a8794f', 0.09, -0.08, 0.3, 0, 0.09, 0.088); kit.cone(gb, '#f4efe4', 0.025, 0.09, -0.17, 0.32, 0, 6).rotation.z = 0.7
    const gh = kit.live(gb, 0.15, 0.36, 0); kit.rod(gh, '#f4efe4', [-0.05, -0.05, 0], [0.03, 0.05, 0], 0.045); kit.ball(gh, '#f4efe4', 0.08, 0.07, 0.07, 0, 0.055, 0.05); kit.cone(gh, '#a8794f', 0.03, 0.09, 0.09, -0.06, 0, 6)
    for (const s of [-1, 1]) { kit.tube(gh, '#6b5a48', [[0.03, 0.11, s * 0.03], [-0.03, 0.21, s * 0.05], [-0.12, 0.21, s * 0.07]], 0.016); kit.ball(gh, '#1f1a22', 0.012, 0.1, 0.09, s * 0.04); kit.ball(gh, '#a8794f', 0.03, 0.01, 0.07, s * 0.07, 0.014) }
    const gl = [-0.1, 0.1].map((x) => { const l = kit.live(gb, x, 0.21, 0); for (const s of [-1, 1]) { kit.box(l, '#e6dfd0', 0.035, 0.2, 0.035, 0, -0.2, s * 0.045); kit.box(l, '#2e2226', 0.04, 0.04, 0.04, 0, -0.21, s * 0.045) } return l })
    const farmer = kit.person(farm, 1.35, 0, 0.75, { coat: '#b8402a', trousers: '#33405a', hair: '#d9c08a', size: 1.4, turn: -0.5 }), straw = kit.live(farm); kit.disk(straw, '#e2c070', 0.2, 0.025); kit.disk(straw, '#e2c070', 0.11, 0.1); kit.disk(straw, '#b8402a', 0.115, 0.03, 0, 0.02)
    const scythe = kit.live(farmer.armR, 0.02, -0.14, 0); kit.rod(scythe, '#a8703f', [0, -0.25, 0], [0, 0.5, 0], 0.016); kit.tube(scythe, '#aab4bd', [[0, 0.48, 0], [0.14, 0.5, 0.02], [0.27, 0.42, 0.03]], 0.018)
    secret('goats', farm, {
      seconds: 10,
      cues: [[0.2, () => sound.glide(180, 520, { dur: 1.3, vol: 0.06 })], [1.9, () => sound.tune('70:.3 74:.3', { bpm: 160, voice: 'glass' })], [2.5, () => sound.glide(240, 760, { dur: 0.5, vol: 0.09 })], [3.05, () => sound.note(43, { voice: 'wood', vol: 0.3 })], ...[...Array(11)].map((_, i): [number, () => void] => [3.5 + i * 0.27, () => { sound.hiss({ from: 2600, to: 1500, dur: 0.1, vol: 0.12 }); if (i % 2 === 0) sparks.burst(front(farm, [-0.8 + i * 0.16, 1.35, 0.1]), { n: 6, colors: ['#8cc257', '#6da044'], up: 1.2, size: 0.04 }) }]), [7.5, () => { sound.glide(420, 330, { dur: 0.7, type: 'sawtooth', vol: 0.05 }) }], [8.1, () => sound.hiss({ from: 1800, to: 900, dur: 0.3, vol: 0.14 })], [8.7, () => sound.tune('60 59 58 57:2', { bpm: 280, voice: 'brass', vol: 0.06 })]],
      play(t) {
        const grown = ramp(t, 0.2, 1.6), eatX = lerp(-0.85, 0.95, part(t, 3.5, 6.4)), reset = ramp(t, 9.4, 10)
        tufts.forEach((g, i) => { const x = -0.84 + i * 0.28, gone = ramp(eatX, x - 0.12, x + 0.1) * (t > 3.4 ? 1 : 0), s = lerp(0.8 + 1.15 * grown * (1 - gone), 0.8, 0) * (1 - 0.72 * gone); const y = lerp(s, 0.8, reset); g.scale.set(1, 1, 1); g.children.forEach((c) => (c.scale.y = 1)); g.position.y = -0.36 * (1 - y); })
        farmer.g.visible = straw.visible = t > 0; const up = ramp(t, 2.4, 3.05)
        farmer.head.rotation.x = -0.35 * hold(t, 0.8, 1.1, 7, 7.4); farmer.head.rotation.y = 0.5 * Math.sin(t * 9) * hold(t, 1.2, 1.3, 1.9, 2); farmer.armL.rotation.z = -2.5 * hold(t, 1.7, 1.9, 2.4, 2.6) - 1.8 * hold(t, 8.3, 8.6, 9.4, 9.7)
        if (t < 2.4) { goat.position.set(0.2, 0, 1.15); goat.rotation.y = 0 } else {
          const leap = part(t, 2.4, 3.05), down = part(t, 6.9, 7.3), off = part(t, 9.3, 10)
          goat.position.set(lerp(lerp(lerp(0.2, -0.95, up), 0.85, part(t, 3.5, 6.4)), 0.2, off), lerp(ridge * up + 0.7 * 4 * leap * (1 - leap), 0, off) + 0.5 * hop(t, 9.3, 10), lerp(lerp(1.15, 0.05, up), 1.15, off)); goat.rotation.y = -0.5 * ramp(down, 0, 1) * (1 - off)
        }
        gh.rotation.z = -0.9 * hold(t, 3.3, 3.5, 6.4, 6.7) + 0.25 * Math.sin(t * 22) * hold(t, 3.4, 3.6, 6.4, 6.6) + 0.12 * Math.sin(t * 20) * hold(t, 8, 8.1, 9.2, 9.3) - 0.5 * hop(t, 7.6, 8)
        gl.forEach((l, i) => (l.rotation.z = (i ? 1 : -1) * 0.4 * Math.sin(t * 12) * hold(t, 3.4, 3.6, 6.3, 6.5)))
        // The hat goes from head to goat.
        const grab = ramp(t, 7.7, 8.1); straw.position.set(lerp(1.34, 1.3, grab), lerp(0.72, 1.62, grab), lerp(0.77, 0.24, grab)); straw.rotation.set(0, 0, -0.9 * grab + 0.2 * Math.sin(t * 20) * hold(t, 8.1, 8.2, 9.2, 9.3)); straw.scale.setScalar(Math.max(0.01, 1 - 0.75 * ramp(t, 8.3, 9.2)))
      },
      idle(t) { gh.rotation.z = -0.35 * Math.max(0, Math.sin(t * 0.9)) + 0.1 * Math.sin(t * 7) * Math.max(0, Math.sin(t * 0.9)) },
      focus: 0.23, look: [0.1, 0.8, 0], photo: 5,
    })

    // ---------- the storehouse and the nisse ----------
    const steps = stage(-4.15, 3.6, -2.7, 0.3)
    const store = kit.live(steps, -4.15, G, 3.6); store.rotation.y = 0.15
    for (const [x, z] of [[-0.3, -0.26], [0.3, -0.26], [-0.3, 0.26], [0.3, 0.26]]) { kit.box(store, '#8b857a', 0.14, 0.16, 0.14, x, 0, z); kit.box(store, '#a59d90', 0.22, 0.04, 0.22, x, 0.16, z) }
    kit.box(store, '#5e3b24', 0.8, 0.42, 0.68, 0, 0.2); kit.box(store, '#6f4a2e', 1, 0.42, 0.88, 0, 0.62); for (let i = 0; i < 6; i++) kit.box(store, '#573721', 0.03, 0.42, 0.9, -0.42 + i * 0.168, 0.62)
    { const g = kit.cut(store, '#6f4a2e', [[-0.5, 0], [0.5, 0], [0, 0.42]], 0.88, 0, 1.04); void g; for (const s of [-1, 1]) { const r = kit.box(store, '#7cb04f', 0.76, 0.1, 1.06, s * 0.28, 1.21, 0); r.rotation.z = -s * 0.7 } }
    kit.box(store, '#3f281a', 0.24, 0.34, 0.03, 0, 0.22, 0.345); kit.box(store, kit.window, 0.16, 0.14, 0.03, 0, 0.8, 0.445); kit.box(store, '#a59d90', 0.62, 0.1, 0.3, 0, 0, 0.62)
    const bowl = kit.live(store, 0, 0.1, 0.64); kit.lathe(bowl, '#c5532f', [[0.08, 0], [0.17, 0.12], [0.15, 0.12], [0, 0.03]], 0, 0, 0, 14); kit.disk(bowl, '#fff8e6', 0.15, 0.03, 0, 0.085, 0, 0.15, 14)
    const butter = kit.live(bowl, 0, 0.12, 0); kit.box(butter, '#ffd23f', 0.15, 0.07, 0.12)
    const nisse = kit.person(store, 0.75, 0, 0.75, { coat: '#8b8f98', trousers: '#5a4636', size: 1.3 }); kit.cone(nisse.head, '#d42f2a', 0.105, 0.3, 0, 0.09, -0.01); kit.ball(nisse.head, '#ffffff', 0.07, 0, 0.005, 0.055, 0.1, 0.045); kit.ball(nisse.head, '#e98f72', 0.024, 0, 0.055, 0.09)
    const spoon = kit.live(nisse.armR, 0.03, -0.15, 0); kit.rod(spoon, '#d9a75f', [0, 0, 0], [0, -0.02, 0.22], 0.014); kit.ball(spoon, '#d9a75f', 0.035, 0, -0.02, 0.24, 0.015)
    const daisy = cow(store, -1.05, 0, 0.75, 1.25), twin = cow(store, -1.05, 0, 0.75, 1.25), storm = kit.live(store, 0.4, 1.1, 0.8); for (const [x, y, r] of [[0, 0, 0.15], [0.15, -0.02, 0.11], [-0.15, -0.02, 0.11]]) kit.ball(storm, '#4a4452', r, x, y, 0, r * 0.75)
    const glowN = kit.live(store); kit.halo(glowN, '#ffc676', 3.6, 0, 0.9, 1.3, { strength: 0.6 })
    secret('nisse', store, {
      seconds: 13, when: 'night', otherwise: 'A bowl of porridge, and nobody in sight. Whoever it is for is shy, and only comes after dark.',
      cues: [[0.4, () => sound.tune('64:.5 67:.5 71:.5 67:.5', { bpm: 230, voice: 'wood', vol: 0.12 })], [1.9, () => sound.tune('74:.4 r:.2 74:.4', { bpm: 180, voice: 'glass' })], [2.8, () => { sound.glide(140, 420, { dur: 0.7, type: 'sawtooth', vol: 0.09 }); sparks.burst(front(store, [0.4, 1, 0.9]), { colors: ['#ff6b3d', '#ffd23f'], n: 26 }) }], [3.6, () => sound.note(33, { voice: 'wood', vol: 0.4 })], [3.95, () => sound.note(33, { voice: 'wood', vol: 0.4 })], [4.4, () => { sound.glide(260, 90, { dur: 0.7, type: 'sawtooth', vol: 0.09 }); sparks.burst(front(store, [-1, 0.5, 0.8]), { colors: ['#ffffff', '#cfc8d8'], n: 40 }) }], ...[5.4, 5.8, 6.2].map((s): [number, () => void] => [s, () => sound.note(57, { voice: 'wood', vol: 0.14 })]), [6.7, () => sound.tune('72 76 79:2', { bpm: 260, voice: 'glass' })], [7.6, () => sound.tune('60 59 57:2', { bpm: 170, voice: 'organ', vol: 0.09 })], [10.4, () => sound.glide(170, 120, { dur: 0.9, type: 'sawtooth', vol: 0.08 })], [11, () => sound.tune('67:.5 71:.5 74:.5 79', { bpm: 260, voice: 'wood' })]],
      play(t) {
        const come = ramp(t, 0.3, 1.5), rage = hold(t, 2.6, 2.9, 4.6, 5), leave = ramp(t, 8, 8.7), back = ramp(t, 9, 10.4), end = ramp(t, 12.3, 13)
        nisse.g.visible = t > 0.2 && t < 12.95
        const nx = lerp(lerp(lerp(1.35, 0.42, come), 1.9, leave), 0.35, back), jump = 0.3 * Math.abs(Math.sin((t - 2.9) * 9)) * rage
        nisse.g.position.set(lerp(nx, 1.35, end), jump, 0.95 + 0.25 * leave); nisse.g.rotation.y = lerp(lerp(-1.3, -0.5, come), 1.4, hold(t, 7.9, 8.1, 8.8, 9)) + (t > 9 && t < 10.5 ? -1 : 0) * (1 - ramp(t, 10.3, 10.5)); nisse.walk(t * 11, 0.7 * Math.max(1 - come, hold(t, 8, 8.1, 10.2, 10.4), end))
        nisse.head.rotation.x = 0.45 * hold(t, 1.6, 1.9, 2.5, 2.7) + 0.5 * hold(t, 7.3, 7.5, 8, 8.2) + 0.3 * hold(t, 5, 5.2, 6.4, 6.6); nisse.armL.rotation.z = -2.6 * rage - 0.6 * hold(t, 11, 11.2, 12, 12.2); if (rage > 0.1) nisse.armR.rotation.x = 0; nisse.armR.rotation.z = 2.6 * rage; if (t > 5 && t < 6.7) nisse.armR.rotation.x = -1 - 0.6 * Math.sin(t * 15)
        storm.visible = rage > 0.02; storm.scale.setScalar(Math.max(0.01, rage)); storm.position.set(0.42, 1.15 + 0.05 * Math.sin(t * 20), 0.95)
        // The butter: at the bottom, of course.
        const seen = pop(part(t, 6.6, 7)) * (t > 6.6 ? 1 : 0) * (1 - end); butter.visible = seen > 0.01; butter.position.y = 0.05 + 0.42 * Math.min(1.2, seen); butter.scale.setScalar(Math.max(0.01, 1.5 * seen)); butter.rotation.y = t * 1.5; bowl.scale.setScalar(1.25)
        daisy.visible = t < 4.45 || t > 12.98; daisy.head.rotation.z = -0.12 + 0.1 * Math.sin(t * 2.4); if (t === 0) daisy.head.rotation.z = -0.12; daisy.visible = daisy.visible && t > 0
        twin.visible = t > 9; twin.position.set(lerp(1.35, -1.05, back), 0.05 * Math.abs(Math.sin(t * 9)) * (1 - ramp(t, 10.2, 10.4)), lerp(1.25, 0.8, back)); twin.rotation.y = lerp(Math.PI, 0.3, ramp(t, 10.4, 11)); twin.run(t * 9, 0.5 * (1 - ramp(t, 10.2, 10.4))); twin.head.rotation.z = 0.15 * Math.sin(t * 5) * hold(t, 10.4, 10.6, 11.6, 12)
        twin.visible = twin.visible && t < 12.98
      },
      focus: 0.21, look: [-0.05, 1.1, 0.6], photo: 7,
    })

    // ---------- Gol stave church ----------
    const gol = stage(-5.7, -2.6, 0.3, -2.8), WEST = -1.45 - T0 // the door of a stave church is in the west
    const church = kit.live(gol, -5.7, G, -2.6), tar = '#5a3721', shingle = '#3d2718', trim = '#9a6238'
    kit.box(church, '#a59d90', 1.7, 0.08, 1.8, 0, 0, 0)
    /** One storey: walls, a steep roof, and heads on the gables. */
    const storey = (w: number, d: number, h: number, up: number, y: number, dragons: boolean) => {
      const g = kit.live(church, 0, y, 0), out = 0.1; g.rotation.y = WEST
      kit.box(g, tar, w, h, d); for (let i = 0; i <= Math.round(w / 0.15); i++) for (const s of [-1, 1]) kit.box(g, trim, 0.028, h, 0.03, -w / 2 + (i * w) / Math.round(w / 0.15), 0, (s * d) / 2)
      kit.cut(g, tar, [[-w / 2, 0], [w / 2, 0], [0, up]], d - 0.02, 0, h)
      const a = Math.atan2(up, w / 2), l = Math.hypot(up, w / 2) + out
      for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) { const r = kit.box(g, i % 2 ? shingle : '#4c3120', l / 4 + 0.03, 0.055, d + 0.2, s * (w / 2 + out * Math.cos(a)) * (1 - (i + 0.5) / 4), h - out * Math.sin(a) + (up + out * Math.sin(a)) * ((i + 0.5) / 4), 0); r.rotation.z = -s * a } }
      for (const s of [-1, 1]) { const z = (s * d) / 2 + s * 0.1; if (dragons) { kit.tube(g, trim, [[0, h + up, z - s * 0.08], [0, h + up + 0.12, z + s * 0.02], [0, h + up + 0.24, z + s * 0.12], [0, h + up + 0.24, z + s * 0.24]], 0.03); kit.ball(g, trim, 0.05, 0, h + up + 0.25, z + s * 0.25, 0.035, 0.07) } else { kit.box(g, trim, 0.03, 0.22, 0.03, 0, h + up, z - s * 0.06); kit.box(g, trim, 0.13, 0.03, 0.03, 0, h + up + 0.12, z - s * 0.06) } }
      return g
    }
    const tiers = [storey(1.5, 1.6, 0.42, 0.42, 0.08, false), storey(1.08, 1.2, 0.62, 0.62, 0.55, true), storey(0.6, 0.66, 0.42, 0.42, 1.5, true)]
    { const p = tiers[0]; kit.cut(p, trim, [[-0.24, 0], [0.24, 0], [0.24, 0.42], [0, 0.72], [-0.24, 0.42]], 0.1, 0, 0, 0.86); kit.box(p, '#2b1a10', 0.24, 0.4, 0.04, 0, 0, 0.92); for (const s of [-1, 1]) { const r = kit.box(p, shingle, 0.44, 0.05, 0.24, s * 0.15, 0.55, 0.88); r.rotation.z = -s * 0.9 } }
    const spire = kit.live(church, 0, 2.26, 0); kit.box(spire, tar, 0.26, 0.24, 0.26); kit.cone(spire, shingle, 0.24, 0.62, 0, 0.22, 0, 4).rotation.y = Math.PI / 4; kit.box(spire, '#e2b04a', 0.03, 0.2, 0.03, 0, 0.82); kit.box(spire, '#e2b04a', 0.12, 0.03, 0.03, 0, 0.91)
    const parts = [...tiers, spire], homeY = parts.map((p) => p.position.y)
    const snowy = kit.live(gol, -5.45, G + 0.02, -0.9); kit.disk(snowy, '#ffffff', 2.1, 0.035, 0, 0, 0, 2.05, 30); for (let i = 0; i < 7; i++) kit.ball(snowy, '#ffffff', 0.25, Math.cos(i * 0.9) * 1.75, 0.02, Math.sin(i * 0.9) * 1.6, 0.1)
    const flakes = kit.live(gol, -5.45, G, -0.9); for (let i = 0; i < 46; i++) kit.ball(flakes, '#ffffff', 0.04, (dice(i, 1) - 0.5) * 3.8, dice(i, 2) * 6, (dice(i, 3) - 0.5) * 3)
    const sled = kit.live(gol); for (const s of [-1, 1]) kit.tube(sled, '#c5532f', [[-0.6, 0.05, s * 0.2], [0.5, 0.05, s * 0.2], [0.72, 0.22, s * 0.2]], 0.03); kit.box(sled, '#a8703f', 1.1, 0.05, 0.48, 0, 0.14)
    const pile = kit.live(sled); for (let i = 0; i < 9; i++) { const row = i < 4 ? 0 : i < 7 ? 1 : 2, k = i - [0, 4, 7][row]; kit.rod(pile, i % 2 ? tar : trim, [-0.55, 0.27 + row * 0.13, (k - (3 - row) / 2) * 0.14], [0.55, 0.27 + row * 0.13, (k - (3 - row) / 2) * 0.14], 0.07) }
    const driver = kit.person(gol, 0, G, 0, { coat: '#6d8a4f', hat: '#c5392c', size: 1.4 })
    const king = kit.person(gol, -4.35, G, -1.55, { coat: '#22356b', trousers: '#f0ead8', hair: '#5a4030', size: 1.5, turn: -0.25 }); kit.disk(king.head, '#f2c33c', 0.08, 0.07, 0, 0.13, 0, 0.095, 12); for (let i = 0; i < 6; i++) kit.cone(king.head, '#f2c33c', 0.025, 0.07, Math.cos(i * 1.05) * 0.085, 0.19, Math.sin(i * 1.05) * 0.085, 5); kit.ball(king.head, '#5a4030', 0.06, 0, 0.015, 0.05, 0.06, 0.04); kit.box(king.g, '#f2c33c', 0.05, 0.22, 0.02, 0.02, 0.15, 0.09)
    act('gol', church, {
      seconds: 12,
      cues: [...[0.3, 0.5, 0.7, 0.9].map((s, i): [number, () => void] => [s, () => sound.note(64 - i * 4, { voice: 'wood', vol: 0.25 })]), [2, () => sound.glide(130, 100, { dur: 0.5, type: 'sawtooth', vol: 0.08 })], [2.7, () => sound.glide(130, 95, { dur: 0.5, type: 'sawtooth', vol: 0.08 })], [3.9, () => sound.tune('88 84 91 86 93:2', { bpm: 200, voice: 'glass', vol: 0.06 })], [5.3, () => sound.hiss({ from: 1800, to: 900, dur: 1, vol: 0.12 })], ...[6.6, 7.2, 7.8, 8.4].map((s, i): [number, () => void] => [s + 0.35, () => { sound.note([48, 52, 55, 60][i], { voice: 'wood', vol: 0.35 }); sparks.burst(front(church, [0, homeY[i] + 0.3, 0.8]), { n: 12, colors: ['#ffffff', '#c9a26a'] }) }]), [9.1, () => sound.tune('60 67 72:2 67 72:3', { bpm: 170, voice: 'bell', vol: 0.13 })]],
      play(t) {
        const cold = hold(t, 3.8, 5.2, 11, 11.9), slide = ramp(t, 5.2, 6.4), tug = (hop(t, 1.9, 2.5) + hop(t, 2.6, 3.2)) * 0.07, gone = ramp(t, 11.2, 11.8)
        const sx = lerp(-7.5 + tug, -5.75, slide), sz = lerp(-0.75, -0.75, slide)
        sled.visible = t > 0.2 && gone < 1; sled.position.set(sx, G + 0.03 * cold, sz); sled.scale.setScalar(Math.max(0.01, 1.15 * (1 - gone)))
        parts.forEach((p, i) => {
          const off = 3 - i, a = ramp(t, 0.2 + off * 0.2, 0.75 + off * 0.2), b = ramp(t, 6.55 + i * 0.6, 6.95 + i * 0.6), away = a * (1 - b)
          p.position.set(lerp(0, sx + 5.7, away), lerp(homeY[i], 0.4, away) + 1.1 * (hop(t, 0.2 + off * 0.2, 0.75 + off * 0.2) + hop(t, 6.55 + i * 0.6, 6.95 + i * 0.6)), lerp(0, sz + 2.6, away)); p.scale.setScalar(Math.max(0.01, 1 - away)); p.visible = away < 0.99
        })
        pile.visible = t > 0.9; pile.scale.y = Math.max(0.01, 1 - 0.95 * ramp(t, 6.6, 8.6)); if (t > 8.7) pile.visible = false
        driver.g.visible = king.g.visible = t > 0.1 && t < 11.7; driver.g.position.set(sx + 1.05, G + 0.03 * cold, sz + 0.12)
        driver.g.rotation.set(0, lerp(Math.PI / 2, 0.4, Math.max(hold(t, 3.2, 3.4, 4.9, 5.2), ramp(t, 6.4, 6.7))), 0); driver.walk(t * 10, 0.6 * Math.max(hold(t, 1.9, 2, 3.1, 3.2), hold(t, 5.2, 5.3, 6.2, 6.4)))
        const shrug = hold(t, 3.3, 3.5, 3.9, 4.1), glad = Math.max(hold(t, 4.3, 4.5, 5, 5.2), hold(t, 9, 9.2, 11, 11.3)); driver.armL.rotation.z = -1.2 * shrug - 2.6 * glad; driver.armR.rotation.z = 1.2 * shrug + 2.6 * glad
        king.head.rotation.x = -0.35 * hold(t, 3.9, 4.2, 5, 5.3) - 0.3 * hold(t, 6.6, 6.9, 9, 9.3); king.g.rotation.y = -0.9 + 0.7 * hold(t, 9, 9.3, 11, 11.4); king.armL.rotation.x = king.armR.rotation.x = -hold(t, 9, 9.2, 11, 11.3) * (1.2 + 0.35 * Math.sin(t * 20)); king.legR.rotation.x = -0.3 * Math.max(0, Math.sin(t * 9)) * hold(t, 1.8, 2, 3.8, 3.9)
        snowy.visible = flakes.visible = cold > 0.01; snowy.scale.set(Math.max(0.01, cold), 1, Math.max(0.01, cold)); flakes.position.y = G + 0.4 - Math.max(0, t - 3.8) * 0.62; flakes.visible = t > 3.7 && t < 10
      },
      focus: 0.25, look: [0, 0.9, 0.9],
    })

    // ---------- the royal farm ----------
    const farmyard = stage(-1.9, -6.55, -0.9, -8.4)
    const manor = kit.group(root, -3.7, G, -8.7); manor.rotation.y = -0.66; kit.block(manor, '#fbf4e2', 1.9, 0.85, 0.8, 0, 0, { floors: 2, roof: '#8d5a47', bays: 5 }); kit.cut(manor, '#8d5a47', [[-0.5, 0], [0.5, 0], [0, 0.4]], 2, 0, 0.9).rotation.y = Math.PI / 2; kit.box(manor, '#7c8a86', 0.3, 0.4, 0.05, 0, 0, 0.42); kit.flag(root, -2.6, G, -6.9, { h: 1.6 })
    const barn = kit.live(farmyard, -1.9, G, -6.55); kit.house(barn, '#b03a2e', 0, 0, { w: 1.5, d: 1.5, h: 0.85, roof: '#5f6a70', chimney: false, door: false, pitch: 0.5 }); kit.box(barn, '#2b1c18', 0.86, 0.75, 0.05, 0, 0, 0.75); for (const s of [-1, 1]) kit.box(barn, '#fff8ec', 0.06, 0.82, 0.07, s * 0.46, 0, 0.76); kit.box(barn, '#fff8ec', 0.98, 0.06, 0.07, 0, 0.78, 0.76)
    const doors = [-1, 1].map((s) => { const d = kit.live(barn, s * 0.43, 0, 0.79); kit.box(d, '#c4473a', 0.42, 0.5, 0.045, -s * 0.21); const x = kit.box(d, '#fff8ec', 0.55, 0.045, 0.055, -s * 0.21, 0.23); x.rotation.z = s * 0.75; return d })
    const herd = [0, 1, 2, 3].map((i) => cow(barn, 0, 0, 0, i === 3 ? 0.95 : 1.35, ['#a4472b', '#8f3b24', '#b5573a', '#a4472b'][i])), look = cow(barn, 0, 0, 0.35, 1.25); look.rotation.y = -Math.PI / 2
    const band = [['#22356b', -2.2], ['#22356b', -1.75], ['#22356b', -1.3]].map(([c, x], i) => { const f = figure(barn, x as number, 0, 1.2 + i * 0.12, c as string, { live: true, turn: 0.6, size: 1.35, hair: '#f2c33c' }); kit.rod(f, '#e8b838', [0, 0.38, 0.08], [0, 0.36, 0.3], 0.025); kit.cone(f, '#e8b838', 0.1, 0.12, 0, 0.36, 0.42, 10).rotation.x = -Math.PI / 2; return f })
    kit.area(farmyard, '#a9cf72', [[-3.4, -5.4], [1.2, -5.5], [1.5, -2.7], [-3.4, -2.7]], { y: G, h: 0.025 })
    const fence: P2[] = [[-3.6, -5.3], [-3.5, -2.65], [1.5, -2.6]]; for (let i = 0; i < 2; i++) for (let j = 0; j <= 6; j++) { const x = lerp(fence[i][0], fence[i + 1][0], j / 6), z = lerp(fence[i][1], fence[i + 1][1], j / 6); kit.box(farmyard, '#f5efe0', 0.05, 0.27, 0.05, x, G, z) } for (const y of [0.1, 0.2]) for (let i = 0; i < 2; i++) kit.rod(farmyard, '#f5efe0', [fence[i][0], G + y, fence[i][1]], [fence[i + 1][0], G + y, fence[i + 1][1]], 0.015)
    const lanes = [[[0, 0], [0.4, 1.4], [1.9, 2], [2.7, 1.7]], [[0, 0], [-0.4, 1.3], [-0.9, 2.3], [-1, 2.75]], [[0, 0], [0.1, 1.5], [1, 2.6], [1.7, 2.9]], [[0, 0], [0, 0.9], [0.1, 1.6], [0.45, 2.2]]].map((l) => new T.CatmullRomCurve3(l.map(([x, z]) => new T.Vector3(x, 0, z + 0.5))))
    secret('cows', barn, {
      seconds: 11,
      cues: [[0.2, () => sound.tune('60:.5 60:.5 65 65:.5 67:.5 69:2 65:.5 69:.5 72:2 69 65:2', { bpm: 210, voice: 'brass', vol: 0.09 })], [1.2, () => sound.note(40, { voice: 'wood', vol: 0.35 })], [1.5, () => sound.glide(150, 210, { dur: 0.7, type: 'sawtooth', vol: 0.09 })], ...[...Array(9)].map((_, i): [number, () => void] => [1.8 + i * 0.32, () => sound.note(38 + (i % 3) * 2, { voice: 'wood', vol: 0.22, dur: 0.12 })]), [5.9, () => sound.glide(320, 420, { dur: 0.4, type: 'sawtooth', vol: 0.05 })], [7.35, () => { sound.glide(300, 800, { dur: 0.5, vol: 0.08 }) }], [8, () => { sound.note(42, { voice: 'wood', vol: 0.3 }); sparks.burst(front(barn, [0.45, 0.3, 2.7]), { n: 26, colors: ['#ffffff', '#ffd23f', '#8cc257'] }) }], [8.8, () => sound.hiss({ from: 2200, to: 1500, dur: 0.15, vol: 0.12 })], [9.2, () => sound.hiss({ from: 2200, to: 1500, dur: 0.15, vol: 0.12 })]],
      play(t) {
        const open = hold(t, 1, 1.25, 10, 10.8), gone = ramp(t, 10.2, 11)
        doors.forEach((d, i) => (d.rotation.y = (i ? 1 : -1) * 2.1 * open)); look.visible = t < 1.2 || t > 10.95
        look.head.rotation.z = 0
        herd.forEach((c, i) => {
          const from = i === 3 ? 5.2 : 1.4 + i * 0.35, k = i === 3 ? 0.3 * ramp(t, 5.2, 5.9) + 0.7 * ramp(t, 7.3, 8.1) : ramp(t, from, from + 2.9), at = lanes[i].getPointAt(k), way = lanes[i].getTangentAt(Math.min(0.99, k)), run = k > 0 && k < 1 && !(i === 3 && t > 5.9 && t < 7.3)
          c.visible = t > from && gone < 1; const n = i === 3 ? hop(t, 7.35, 8.05) * 1.5 : run ? Math.abs(Math.sin((t - from) * 5.5 + i)) : 0
          c.position.copy(at); c.position.y = n * 0.5; c.scale.setScalar((i === 3 ? 0.95 : 1.35) * (1 - gone) + 0.001)
          c.rotation.set(0, Math.atan2(-way.z, way.x) + (i < 3 && k === 1 ? 0 : 0), run ? 0.5 * Math.cos((t - from) * 5.5 + i) : 0); c.run(t * 12, run ? 0.8 : 0)
          const graze = i === 3 ? hold(t, 8.6, 8.9, 10, 10.3) : ramp(t, from + 3, from + 3.3) - 0.9 * hold(t, 5.6, 5.9, 8.4, 8.7); c.head.rotation.z = -1.1 * graze + 0.12 * Math.sin(t * 14) * graze; c.head.position.y = 0.52 - 0.16 * graze; if (i === 3) c.head.rotation.y = 0.9 * Math.sin((t - 5.9) * 4.5) * hold(t, 5.9, 6, 7.1, 7.3)
        })
        band.forEach((b, i) => { b.visible = t > 0.1 && t < 10.8; b.position.y = 0.12 * Math.abs(Math.sin(t * 5.5 + i)) * (t < 5.3 || t > 8 ? 1 : 0) })
      },
      idle(t) { look.head.rotation.z = 0.12 * Math.sin(t * 1.6); look.head.rotation.y = 0.35 * Math.sin(t * 0.7) },
      focus: 0.29, look: [0.4, 1, 1.8], photo: 3,
    })

    // ---------- Wessels gate 15 ----------
    const flats = kit.live(root, 3.5, G, 0.22); flats.rotation.y = 0.95; flats.scale.setScalar(0.86)
    { const W = 1.62, H = 1.44, D = 0.72, plaster = '#d9a27c'
      kit.box(flats, plaster, W, H, 0.05, 0, 0, -D / 2); for (const e of [-1, 1]) { kit.box(flats, plaster, 0.05, H, D, e * W / 2); for (const f of [0, 1, 2]) kit.box(flats, kit.window, 0.07, 0.24, 0.14, e * W / 2, f * 0.48 + 0.13, 0.05) }
      for (const f of [0, 1, 2]) kit.box(flats, '#8a6a4a', W, 0.03, D, 0, f * 0.48); for (const x of [-0.27, 0.27]) kit.box(flats, '#efe6d4', 0.03, H, D - 0.06, x, 0, 0)
      const top = kit.cut(flats, plaster, [[-D / 2 - 0.05, 0], [D / 2 + 0.05, 0], [0, 0.32]], W, 0, H); top.rotation.y = Math.PI / 2; for (const e of [-1, 1]) { const r = kit.box(flats, '#6d4a3c', W + 0.12, 0.05, 0.56, 0, H + 0.13, e * 0.22); r.rotation.x = e * 0.65 } for (const x of [-0.45, 0.45]) kit.box(flats, '#9c5a48', 0.14, 0.3, 0.12, x, H + 0.18, -0.05) }
    { const g = kit.group(flats, 0, 0.03, -0.24); for (const y of [0.05, 0.19]) { kit.box(g, '#5b3a2a', 0.46, 0.02, 0.12, 0, y, 0); for (let i = 0; i < 7; i++) kit.disk(g, ['#2f5f4f', '#7a2f3a', '#c9b48a'][i % 3], 0.02, 0.1, -0.18 + i * 0.06, y + 0.02, 0, 0.012, 6) } } // the wine shop
    const facade = kit.live(flats, -0.81, 0, 0.36)
    { const g = kit.group(facade, 0.81, 0, 0); kit.box(g, '#d9a27c', 1.67, 1.44, 0.05); for (const y of [0.47, 0.95, 1.38]) kit.box(g, '#f3e6d2', 1.7, 0.04, 0.09, 0, y, 0)
      for (let f = 0; f < 3; f++) for (let i = 0; i < 5; i++) { if (f === 0 && i === 2) continue; const x = -0.64 + i * 0.32; kit.box(g, '#f3e6d2', 0.17, 0.3, 0.07, x, f * 0.48 + 0.1, 0); kit.box(g, kit.window, 0.12, 0.25, 0.09, x, f * 0.48 + 0.125, 0) }
      kit.box(g, '#f3e6d2', 0.25, 0.42, 0.07); kit.box(g, '#5b3a2a', 0.19, 0.38, 0.09); kit.box(g, '#2f5f4f', 0.5, 0.09, 0.12, 0.5, 0.4, 0.02) }
    // Eight homes, and one room on the ground floor for the wine shop.
    const eras: [year: string, wall: string, thing: string, coat: string][] = [['1879', '#7a3f4a', 'piano', '#4a2f45'], ['1905', '#5f7f5a', 'stove', '#e9e0c8'], ['1935', '#e8dcc4', 'lamp', '#3b7ea1'], ['1950', '#a9c0b4', 'bucket', '#8a9a5a'], ['1965', '#e2a24a', 'tv', '#c5532f'], ['1979', '#8a5a34', 'plant', '#d98a3a'], ['1982', '#4a5f8f', 'bed', '#c8372d'], ['2002', '#d98a9a', 'sofa', '#1f8f7f']]
    const rooms = eras.map(([, wall, thing, coat], i) => {
      const slot = i < 2 ? i * 2 : i + 1, g = kit.live(flats, -0.54 + (slot % 3) * 0.54, 0.03 + Math.floor(slot / 3) * 0.48, 0), a = { live: true, size: 0.62, turn: 0.2, legs: i === 0 ? coat : '#3a3440', hair: ['#4a3024', '#e0b04a', '#2b2028', '#8c8378', '#b8602c', '#6d4630', '#e0b04a', '#1f1a22'][i] }
      kit.box(g, kit.lit(wall), 0.51, 0.45, 0.02, 0, 0, -0.32); kit.box(g, kit.lit('#c79a68'), 0.51, 0.012, 0.6, 0, 0, -0.02); kit.box(g, kit.lit('#ffe3a0'), 0.09, 0.05, 0.09, 0, 0.36, -0.05)
      if (thing === 'piano') { kit.box(g, '#2b1c18', 0.24, 0.2, 0.12, -0.1, 0, -0.2); kit.box(g, '#fffaf0', 0.2, 0.02, 0.07, -0.1, 0.12, -0.12) } else if (thing === 'stove') { kit.box(g, '#2b2f38', 0.14, 0.2, 0.14, -0.13, 0, -0.2); kit.rod(g, '#2b2f38', [-0.13, 0.2, -0.2], [-0.13, 0.42, -0.2], 0.02) } else if (thing === 'lamp') { kit.rod(g, '#c9ced2', [-0.14, 0, -0.15], [-0.14, 0.28, -0.15], 0.012); kit.ball(g, kit.lit('#fff2c4'), 0.05, -0.14, 0.29, -0.15); kit.box(g, '#b8402a', 0.16, 0.12, 0.14, 0.14, 0, -0.2) } else if (thing === 'bucket') { kit.disk(g, '#8b98a8', 0.05, 0.09, -0.1, 0, 0.02, 0.06, 10); kit.rod(g, '#a8703f', [-0.17, 0, -0.1], [-0.13, 0.33, -0.15], 0.01) } else if (thing === 'tv') { kit.box(g, '#a8703f', 0.2, 0.18, 0.12, -0.12, 0.06, -0.2); kit.box(g, kit.lit('#bfe4f2'), 0.13, 0.1, 0.02, -0.12, 0.1, -0.135) } else if (thing === 'plant') { kit.disk(g, '#e8e0d0', 0.05, 0.08, -0.14, 0, -0.15); for (let j = 0; j < 5; j++) kit.rod(g, '#4f9b4a', [-0.14, 0.08, -0.15], [-0.14 + 0.1 * Math.cos(j * 1.3), 0.26, -0.15 + 0.08 * Math.sin(j * 1.3)], 0.016) } else if (thing === 'bed') { kit.box(g, '#e8e0d0', 0.2, 0.09, 0.3, -0.12, 0, -0.14); kit.box(g, '#c8372d', 0.2, 0.03, 0.2, -0.12, 0.09, -0.08) } else { kit.box(g, '#7a2f4a', 0.26, 0.1, 0.14, -0.09, 0, -0.2); kit.box(g, '#7a2f4a', 0.26, 0.2, 0.05, -0.09, 0, -0.27); for (const u of [-0.16, -0.02]) kit.box(g, '#e2b04a', 0.07, 0.07, 0.04, u, 0.1, -0.21) }
      return { g, who: figure(g, 0.09, 0, 0.06, coat, a) }
    })
    const plates = eras.map(([year]) => { const p = kit.live(flats, 0, 2.02, 0.1); kit.sign(p, year, 0.36, 0, 0, 0.02, { bg: '#22466b', ink: '#ffffff', font: '900 92px Arial, sans-serif' }); kit.box(p, '#ffffff', 1.05, 0.42, 0.02, 0, -0.21, 0); return p })
    const turnOf = (i: number) => 1.4 + i * 0.95
    act('wessels', flats, {
      seconds: 11.8,
      cues: [[0.3, () => { sound.note(43, { voice: 'wood', vol: 0.2 }); sound.glide(160, 260, { dur: 0.9, type: 'sawtooth', vol: 0.04 }) }], ...['60:.5 64:.5 67:.5 72', '67:.5 69:.5 71', '72:.4 75:.4 77:.4 79', '55:.7 60', '64:.3 64:.3 67:.3 71', '57:.5 60:.5 64:.5 67', '69:.25 69:.25 72:.25 76', '62:.4 63:.4 66:.4 67'].map((tune, i): [number, () => void] => [turnOf(i), () => sound.tune(tune, { bpm: 230, voice: i === 0 || i === 5 ? 'glass' : i > 3 && i < 7 ? 'brass' : 'wood', vol: 0.09 })]), [11, () => sound.note(40, { voice: 'wood', vol: 0.3 })]],
      play(t) {
        // The front swings open like that of a doll's house.
        facade.rotation.y = -2.25 * ramp(t, 0.3, 1.3) * (1 - ramp(t, 10, 11))
        const now = Math.floor((t - 1.4) / 0.95)
        rooms.forEach(({ g, who }, i) => { const k = pop(part(t, turnOf(i), turnOf(i) + 0.3)); g.visible = t > turnOf(i) && t < 11.1; g.scale.setScalar(Math.max(0.01, k)); who.position.y = 0.07 * Math.abs(Math.sin(t * 7 + i)) * (i === now || t > 9 ? 1 : 0); who.rotation.y = 0.2 + 0.4 * Math.sin(t * 2 + i) })
        plates.forEach((p, i) => { p.visible = i === now && t < 9.8; p.scale.setScalar(Math.max(0.01, pop(part(t, turnOf(i), turnOf(i) + 0.25)))); p.position.y = 2.02 })
      },
      focus: 0.21, look: [0, 0.95, 0.2], photo: 9.4,
    })

    // ---------- Villa Grande ----------
    const grande = kit.live(root, -5.05, G, 8.05), wallG = '#e6ded0', roofG = '#59626b'; grande.rotation.y = 0.95
    kit.disk(grande, '#86b85f', 1.6, 0.12, 0, 0, 0, 1.35, 24)
    { const hip = (w: number, h: number, d: number, x: number, y: number, z: number) => { const g = kit.group(grande, x, y, z); g.scale.set(w / Math.SQRT2 * 2, 1, d / Math.SQRT2 * 2); kit.cone(g, roofG, 0.5, h, 0, 0, 0, 4).rotation.y = Math.PI / 4 }
      kit.box(grande, '#9a958a', 1.62, 0.2, 0.98, 0, 0.1, 0); kit.box(grande, wallG, 1.55, 0.72, 0.9, 0, 0.3, 0); hip(1.9, 0.52, 1.2, 0, 1.02, 0)
      kit.box(grande, wallG, 0.6, 0.62, 0.55, -0.75, 0.3, 0.42); hip(0.8, 0.36, 0.75, -0.75, 0.92, 0.42)
      kit.box(grande, wallG, 0.46, 1.42, 0.46, 0.72, 0.1, -0.22); kit.box(grande, '#9a958a', 0.5, 0.05, 0.5, 0.72, 1.5, -0.22); hip(0.66, 0.42, 0.66, 0.72, 1.55, -0.22); kit.box(grande, kit.window, 0.2, 0.16, 0.48, 0.72, 1.26, -0.22)
      for (const x of [-0.2, 0.42]) kit.box(grande, '#9c5a48', 0.12, 0.3, 0.12, x, 1.32, -0.05); kit.box(grande, '#9a958a', 0.46, 0.08, 0.34, 0.12, 0.12, 0.6); kit.box(grande, '#9a958a', 0.46, 0.14, 0.2, 0.12, 0.1, 0.52); for (const e of [-1, 1]) kit.box(grande, wallG, 0.06, 0.36, 0.06, 0.12 + e * 0.18, 0.2, 0.68); kit.box(grande, roofG, 0.52, 0.06, 0.36, 0.12, 0.56, 0.6)
      kit.box(grande, '#6b4a35', 0.2, 0.32, 0.03, 0.12, 0.22, 0.46); for (const x of [-0.22, 0.45, 0.68]) for (const y of [0.42, 0.76]) kit.box(grande, kit.window, 0.13, 0.19, 0.03, x, y, 0.455); for (const x of [-0.9, -0.6]) for (const y of [0.4, 0.7]) kit.box(grande, kit.window, 0.12, 0.16, 0.03, x, y, 0.7); for (const x of [-0.5, 0, 0.4]) kit.box(grande, kit.window, 0.13, 0.2, 0.03, x, 0.5, -0.455) }
    const spots: [number, number, number][] = [[-0.22, 0.42, 0.475], [0.45, 0.42, 0.475], [0.68, 0.42, 0.475], [-0.22, 0.76, 0.475], [0.45, 0.76, 0.475], [0.68, 0.76, 0.475], [-0.9, 0.4, 0.72], [-0.6, 0.4, 0.72], [-0.9, 0.7, 0.72], [-0.6, 0.7, 0.72]]
    const shutters = spots.map(([x, y, z]) => { const s = kit.live(grande, x - 0.09, y - 0.02, z); kit.box(s, '#3a3f45', 0.18, 0.24, 0.025, 0.09); return s }), glowing = spots.map(([x, y, z]) => { const g = kit.live(grande, x, y, z - 0.005); kit.box(g, kit.lit('#ffdf96'), 0.13, 0.19, 0.03); return g })
    // What people were allowed to carry, and afterwards a light for each.
    const cases = Array.from({ length: 7 }, (_, i) => { const g = kit.live(grande, -0.72 + i * 0.27, 0.11, 1.05 + 0.1 * (i % 2)), small = i === 2 || i === 5 ? 0.65 : 1; kit.box(g, ['#6b4a35', '#4a3b30', '#8a3b35', '#5a5f50', '#7a5a42', '#3f5a6b', '#54382b'][i], 0.17 * small, 0.13 * small, 0.07); kit.box(g, '#d9c9a4', 0.05 * small, 0.02, 0.02, 0, 0.13 * small, 0); return g })
    const lights = cases.map((c) => { const g = kit.live(grande, c.position.x, 0.11, c.position.z + 0.02); kit.disk(g, '#fbf5e4', 0.03, 0.09); kit.ball(g, kit.lit('#ffcf6a'), 0.026, 0, 0.125, 0, 0.04); kit.halo(g, '#ffbf5a', 0.55, 0, 0.15, 0.04, { always: true, strength: 0.5 }); return g })
    const pupils = ['#d8573c', '#3b7ea1', '#e9b23b', '#5b9a63', '#8a5a9e'].map((c, i) => figure(grande, 0, 0.11, 0, c, { live: true, size: 0.85, hair: ['#6d4630', '#e0b04a', '#2b2028', '#b8602c', '#1f1a22'][i] }))
    act('grande', grande, {
      seconds: 11.5, solo: true, // not a story for a party
      cues: [...[0, 1, 2, 3, 4].map((i): [number, () => void] => [0.4 + i * 0.16, () => sound.note(40 - i, { voice: 'wood', vol: 0.16 })]), [1.6, () => sound.tune('57:2 60 59:2 55 57:4', { bpm: 90, voice: 'organ', vol: 0.06 })], [5.2, () => sound.tune('69:2 72 76:2 74 72:4', { bpm: 110, voice: 'glass', vol: 0.08 })], [6.8, () => sound.tune('64 67 72:2', { bpm: 120, voice: 'glass', vol: 0.06 })]],
      play(t) {
        const shut = hold(t, 0.3, 1.1, 5.6, 6.8), day = hold(t, 5.8, 6.6, 10.6, 11.3)
        shutters.forEach((s, i) => { s.visible = t > 0.2 && t < 7.4 && shut > 0.02; s.rotation.y = -2.3 * (1 - ramp(shut * 1.5 - i * 0.05, 0, 1)) }); glowing.forEach((g) => (g.visible = day > 0.5))
        cases.forEach((c, i) => { const k = pop(part(t, 1.6 + i * 0.22, 1.9 + i * 0.22)) * (1 - ramp(t, 4.8 + i * 0.12, 5.2 + i * 0.12)); c.visible = t > 1.6 && k > 0.01; c.scale.setScalar(Math.max(0.01, k)) })
        lights.forEach((l, i) => { const k = ramp(t, 5 + i * 0.12, 5.4 + i * 0.12) * (1 - ramp(t, 10.8, 11.3)); l.visible = k > 0.01; l.scale.setScalar(Math.max(0.01, k * (1 + 0.06 * Math.sin(t * 9 + i)))) })
        // A school class comes to visit.
        pupils.forEach((p, i) => { const k = part(t, 6.6 + i * 0.5, 8.6 + i * 0.5), pause = Math.min(1, k * 1.6); p.visible = k > 0 && k < 1; p.position.set(lerp(1.35, 0.12, pause), 0.11 + 0.035 * Math.abs(Math.sin(t * 9 + i)) + 0.1 * ramp(k, 0.75, 0.9), lerp(1.3, 0.55, ramp(k, 0.55, 1))); p.rotation.y = lerp(-1.4, Math.PI, ramp(k, 0.5, 0.65)) })
      },
      focus: 0.21, look: [0, 0.65, 0.5], photo: 8.6,
    })

    // ---------- the oldest boat ----------
    const bank = kit.live(root, 8.35, G, 5.55); bank.rotation.y = 0.85
    const hollow = kit.live(bank, 0, 0.13, 0), oakLog = '#6b4a30'
    { const N = 12, lie = kit.rod(hollow, oakLog, [-0.72, 0.09, 0], [0.72, 0.09, 0], 0.13); void lie; for (const e of [-1, 1]) kit.cone(hollow, '#5b3d28', 0.13, 0.2, e * 0.72, 0.09, 0, N).rotation.z = -e * Math.PI / 2; kit.box(hollow, '#2f2018', 1.22, 0.02, 0.17, 0, 0.205, 0); for (const e of [-1, 1]) kit.box(hollow, '#8a6442', 1.3, 0.05, 0.03, 0, 0.19, e * 0.095); for (const e of [-1, 1]) kit.box(hollow, '#8a6442', 0.05, 0.05, 0.2, e * 0.63, 0.19, 0) }
    for (const x of [-0.42, 0.42]) { kit.box(bank, '#4a4f58', 0.05, 0.14, 0.36, x); kit.box(bank, '#4a4f58', 0.16, 0.03, 0.4, x) }
    { const g = kit.group(bank, 0.88, 0, 0.32); kit.box(g, '#7b6d5a', 0.03, 0.26, 0.03); kit.box(g, '#f4f1e8', 0.24, 0.15, 0.03, 0, 0.25); for (const y of [0.29, 0.33]) kit.box(g, '#5b6670', 0.17, 0.012, 0.04, 0, y) }
    const oak = kit.live(bank, -0.62, 0, 0.12), leafage = kit.live(oak, 0, 0.95, 0); kit.disk(oak, oakLog, 0.13, 1.1, 0, 0, 0, 0.1, 10); for (const [x, y, z, r] of [[0, 0.28, 0, 0.42], [0.32, 0.12, 0.08, 0.29], [-0.32, 0.15, 0.02, 0.3], [0.05, 0.08, 0.3, 0.27]]) kit.ball(leafage, ['#5f8f3e', '#6fa04a', '#557f38', '#7aad52'][Math.round(r * 40) % 4], r, x, y, z)
    const embers = kit.live(bank, 0, 0.35, 0); for (let i = 0; i < 6; i++) kit.cone(embers, i % 2 ? kit.lit('#ff8a3a') : kit.lit('#ffd04a'), 0.055, 0.2, -0.5 + i * 0.2, 0, 0, 6); kit.halo(embers, '#ff9a4a', 1.3, 0, 0.2, 0.2, { always: true, strength: 0.45 })
    const fur = [['#7a5a3a', '#6d4630'], ['#9a8460', '#b8602c']].map(([coat, hair], i) => { const p = kit.person(bank, 0, 0, 0, { coat, hair, trousers: '#5a4a38', size: 1.25 }); kit.ball(p.head, hair, 0.065, 0, 0.005, 0.05, 0.07, 0.045); const tool = kit.live(p.armR, 0.03, -0.15, 0); if (i) { kit.rod(tool, '#a8703f', [0, 0.22, 0.05], [0, -0.34, 0.05], 0.013); kit.ball(tool, '#a8703f', 0.05, 0, -0.38, 0.05, 0.09, 0.015) } else { kit.rod(tool, '#a8703f', [0, 0, -0.05], [0, 0, 0.26], 0.014); kit.box(tool, '#8b98a8', 0.03, 0.12, 0.08, 0, -0.07, 0.24) } return { p, tool } })
    const chop = [1.5, 2, 2.5]
    secret('logboat', bank, {
      seconds: 11,
      cues: [[0.3, () => sound.glide(900, 200, { dur: 0.8, vol: 0.07 })], ...chop.map((s): [number, () => void] => [s, () => { sound.note(47, { voice: 'wood', vol: 0.35 }); sparks.burst(front(bank, [-0.5, 0.25, 0.2]), { n: 8, colors: ['#d9b98a', '#8a6442'], up: 0.9 }) }]), [2.8, () => sound.glide(200, 60, { dur: 0.7, type: 'sawtooth', vol: 0.06 })], [3.5, () => { sound.note(33, { voice: 'wood', vol: 0.45 }); sparks.burst(front(bank, [0.3, 0.2, 0.1]), { n: 26, colors: ['#6fa04a', '#557f38'], up: 1.4 }) }], [4.4, () => sound.hiss({ from: 700, to: 1500, dur: 1.6, vol: 0.1 })], [6.3, () => sound.hiss({ from: 2200, to: 500, dur: 0.5, vol: 0.14 })], [7, () => sound.tune('57 60 62 64:2 62 60 57:2', { bpm: 170, voice: 'wood', vol: 0.12 })], [10.1, () => sound.glide(300, 900, { dur: 0.6, vol: 0.05 })]],
      play(t) {
        // Back to the year 170 BC. The tree falls exactly where the boat is wanted.
        const past = hold(t, 0.3, 0.9, 3.6, 3.8), fallen = part(t, 2.8, 3.5) ** 2, made = t < 0.3 || t > 3.55, burn = hold(t, 4.2, 4.6, 6, 6.4), row = hold(t, 6.9, 7.3, 9.8, 10.2)
        hollow.visible = made || t < 0.6; hollow.scale.setScalar(t > 0 && t < 0.6 ? Math.max(0.01, 1 - part(t, 0.3, 0.6)) : 1); hollow.position.set(0, 0.13 + 0.05 * Math.sin(t * 3) * row + 0.04 * boing(t, 3.55, 16), 0); hollow.rotation.z = 0.05 * Math.sin(t * 3 + 1) * row
        oak.visible = t > 0.4 && t < 3.6; oak.scale.setScalar(Math.max(0.01, 1.15 * pop(part(t, 0.4, 0.9)))); oak.rotation.z = -Math.PI / 2 * fallen + 0.03 * chop.reduce((n, s) => n + boing(t, s, 30, 9), 0); oak.position.y = 0.2 * fallen; leafage.scale.setScalar(1 - 0.5 * fallen); void past
        embers.visible = burn > 0.01; embers.scale.set(1, Math.max(0.01, burn * (1 + 0.25 * Math.sin(t * 19))), 1)
        fur.forEach(({ p, tool }, i) => {
          const from = i ? 5.6 : 0.8, seat = ramp(t, 6.5 + i * 0.15, 6.95 + i * 0.15), out = ramp(t, 10, 10.4); p.g.visible = t > from && out < 1; p.g.scale.setScalar(Math.max(0.01, 1.25 * pop(part(t, from, from + 0.3)) * (1 - out)))
          p.g.position.set(lerp(i ? 0.5 : lerp(-0.42, -0.2, ramp(t, 2.6, 3)), i ? 0.32 : -0.32, seat), lerp(0, 0.2, seat) + hollow.position.y * seat - 0.13 * seat + 0.25 * hop(t, 6.5 + i * 0.15, 6.95 + i * 0.15), lerp(lerp(0.62, 0.55, ramp(t, 3.6, 4)), 0, seat)); p.g.rotation.y = lerp(i ? 3.4 : -2.4 - 0.7 * ramp(t, 3.6, 4), Math.PI / 2, seat)
          p.legL.rotation.x = p.legR.rotation.x = -1.45 * seat
          p.armR.rotation.x = i || t > 3 ? (seat > 0 ? -0.9 + 0.6 * Math.sin(t * 5) * row : -0.8 - 0.3 * Math.sin(t * 8)) : -1.1 - 0.9 * Math.cos((t - 1.5) * TAU * 2) * (t > 1.2 && t < 2.7 ? 1 : 0); p.armL.rotation.x = p.armR.rotation.x; tool.visible = i ? seat > 0.5 : t < 4
        })
      },
      focus: 0.2, look: [0, 0.6, 0.1], photo: 7.8,
    })

    // ---------- Oscarshall ----------
    const park = stage(5.05, -3.85, 4.9, -3.7)
    const knoll = kit.group(root, 5.4, G, -5.5); kit.disk(knoll, '#86b85f', 1.75, 0.16, 0, 0, 0, 1.4, 28); const castle = kit.live(knoll, 0, 0.16, -0.1), cream = '#f6e6c8', crown = '#fff7e4'
    castle.rotation.y = -0.85 // the gate to the south-west, the dining room to the south-east
    const crenel = (w: number, d: number, x: number, y: number, z: number) => { kit.box(castle, crown, w + 0.08, 0.05, d + 0.08, x, y, z); for (let i = 0; i < Math.round(w / 0.16) + 1; i++) for (const s of [-1, 1]) kit.box(castle, crown, 0.08, 0.1, 0.06, x - w / 2 + (i * w) / Math.round(w / 0.16), y + 0.05, z + (s * d) / 2); for (let i = 1; i < Math.round(d / 0.16); i++) for (const s of [-1, 1]) kit.box(castle, crown, 0.06, 0.1, 0.08, x + (s * w) / 2, y + 0.05, z - d / 2 + (i * d) / Math.round(d / 0.16)) }
    kit.box(castle, cream, 1.25, 0.95, 0.85, -0.2); crenel(1.25, 0.85, -0.2, 0.95, 0); kit.box(castle, cream, 0.62, 0.6, 0.62, 0.85, 0, 0.1); crenel(0.62, 0.62, 0.85, 0.6, 0.1)
    kit.disk(castle, cream, 0.27, 2.1, 0.32, 0, -0.2, 0.27, 14); kit.disk(castle, crown, 0.33, 0.07, 0.32, 2.08, -0.2, 0.33, 14); for (let i = 0; i < 9; i++) kit.box(castle, crown, 0.09, 0.12, 0.07, 0.32 + Math.cos((i * TAU) / 9) * 0.29, 2.14, -0.2 + Math.sin((i * TAU) / 9) * 0.29); kit.flag(castle, 0.32, 2.14, -0.2, { h: 0.75 })
    for (const [x, y] of [[-0.62, 0.2], [0.02, 0.2], [-0.62, 0.6], [-0.3, 0.6], [0.02, 0.6]]) kit.cut(castle, kit.window, [[-0.07, 0], [0.07, 0], [0.07, 0.16], [0, 0.26], [-0.07, 0.16]], 0.04, x, y - 0.03, 0.43); for (const x of [0.7, 1]) kit.cut(castle, kit.window, [[-0.07, 0], [0.07, 0], [0.07, 0.2], [0, 0.3], [-0.07, 0.2]], 0.04, x, 0.14, 0.42); for (const y of [1.2, 1.65]) kit.box(castle, kit.window, 0.09, 0.2, 0.04, 0.32, y, 0.06)
    // Windows towards the bay and the garden too.
    const arch: [number, number][] = [[-0.07, 0], [0.07, 0], [0.07, 0.18], [0, 0.28], [-0.07, 0.18]]
    for (const x of [-0.62, -0.3, 0.02]) for (const y of [0.17, 0.57]) kit.cut(castle, kit.window, arch, 0.04, x, y, -0.43)
    for (const z of [-0.08, 0.1, 0.28]) kit.cut(castle, kit.window, arch, 0.04, 1.165, 0.14, z).rotation.y = Math.PI / 2
    for (const y of [1.2, 1.65]) kit.box(castle, kit.window, 0.04, 0.2, 0.09, 0.58, y, -0.2)
    const gate = kit.live(castle, -0.42, 0, 0.43); kit.box(gate, '#7a4a2a', 0.24, 0.42, 0.04, 0.12)
    // Three of the ten paintings: cradle, wedding, old age.
    const lawn = kit.live(park, 5.05, G + 0.12, -3.85), art = [-1, 0, 1].map((k) => { const f = kit.live(lawn, k * 1.12, 0.06, 0.05 + 0.1 * Math.abs(k)); kit.box(f, '#d9a53c', 1.02, 0.94, 0.06); kit.box(f, ['#8c6a4c', '#7fa3b0', '#6f5a4c'][k + 1], 0.86, 0.78, 0.07, 0, 0.08); kit.box(f, '#a8794f', 0.86, 0.12, 0.08, 0, 0.08); for (const s of [-1, 1]) kit.rod(f, '#7a5a42', [s * 0.3, 0.1, -0.05], [s * 0.38, -0.14, -0.2], 0.025); f.rotation.y = -k * 0.2; return f })
    const cradle = kit.live(art[0], 0, 0.27, 0.12); kit.lathe(cradle, '#c5532f', [[0, -0.08], [0.18, -0.03], [0.22, 0.1], [0, 0.1]], 0, 0, 0, 12); kit.ball(cradle, '#f0c09a', 0.085, 0.05, 0.17, 0.02); kit.ball(cradle, '#fff8ec', 0.095, 0.04, 0.2, -0.02, 0.075); for (const s of [-1, 1]) kit.ball(cradle, '#241d2b', 0.012, 0.05 + s * 0.03, 0.17, 0.1)
    const pair = [-1, 1].map((s) => { const p = figure(art[1], s * 0.17, 0.12, 0.1, s < 0 ? '#22356b' : '#b8263a', { live: true, size: 1.2, hair: s < 0 ? '#8a6a3a' : '#e0b04a', legs: s < 0 ? '#f0ead8' : '#b8263a' }); if (s > 0) for (let i = 0; i < 6; i++) kit.cone(p, '#f2c33c', 0.025, 0.1, Math.cos(i * 1.05) * 0.075, 0.49, Math.sin(i * 1.05) * 0.075, 5); return p })
    const elder = figure(art[2], 0.02, 0.12, 0.1, '#5b6670', { live: true, size: 1.2, hair: '#f4f4f0' }); kit.ball(elder, '#f4f4f0', 0.06, 0, 0.37, 0.06, 0.09, 0.04); kit.rod(elder, '#a8703f', [0.17, 0, 0.1], [0.14, 0.3, 0.08], 0.018)
    const painter = kit.person(park, 5, G + 0.05, -3.2, { coat: '#5a6f9a', trousers: '#4b3a34', hair: '#4a3024', size: 1.3, turn: Math.PI }); kit.disk(painter.head, '#2b2430', 0.12, 0.045, 0.02, 0.13, 0); const brush = kit.live(painter.armR, 0.03, -0.15, 0); kit.rod(brush, '#c9a26a', [0, 0, 0], [0, 0.02, 0.2], 0.013); kit.ball(brush, '#e4553d', 0.035, 0, 0.02, 0.22); const palette = kit.live(painter.armL, -0.03, -0.15, 0.06); kit.ball(palette, '#c9a26a', 0.12, 0, 0, 0, 0.018, 0.09)
    const oscar = kit.person(park, 3.35, G + 0.05, -3.4, { coat: '#8a2338', trousers: '#f0ead8', hair: '#4a3024', size: 1.4, turn: 0.9 }); kit.disk(oscar.head, '#f2c33c', 0.08, 0.07, 0, 0.13, 0, 0.095, 12); for (let i = 0; i < 6; i++) kit.cone(oscar.head, '#f2c33c', 0.025, 0.07, Math.cos(i * 1.05) * 0.085, 0.19, Math.sin(i * 1.05) * 0.085, 5)
    act('oscarshall', castle, {
      seconds: 12,
      cues: [[0.3, () => sound.tune('67:.5 67:.5 67:.5 72:2', { bpm: 260, voice: 'brass', vol: 0.09 })], ...[1.7, 3, 4.3].map((s, i): [number, () => void] => [s + 0.6, () => { sound.tune(['72:.5 76', '67:.5 72:.5 76', '69:.5 64'][i], { bpm: 220, voice: 'glass' }); sparks.burst(front(lawn, [(i - 1) * 1.12, 0.6, 0.3]), { n: 22, colors: ['#e4553d', '#ffd23f', '#3b7ea1', '#6f9e5b'] }) }]), [6, () => sound.tune('76:.6 74:.6 72', { bpm: 150, voice: 'bell', vol: 0.07 })], [7.4, () => sound.tune('60:.5 64:.5 67:.5 72', { bpm: 190, voice: 'organ', vol: 0.07 })], [9, () => sound.glide(110, 70, { dur: 0.9, type: 'sawtooth', vol: 0.06 })], [10.1, () => sound.glide(110, 70, { dur: 0.7, type: 'sawtooth', vol: 0.06 })]],
      play(t) {
        gate.rotation.y = -1.6 * hold(t, 0.1, 0.4, 11, 11.6); const end = ramp(t, 11.2, 11.9)
        art.forEach((f, i) => { const k = pop(part(t, 2.2 + i * 1.3, 2.6 + i * 1.3)) * (1 - end); f.visible = t > 2.2 + i * 1.3 && k > 0.01; f.scale.setScalar(Math.max(0.01, k)) })
        const i = t < 3 ? 0 : t < 4.3 ? 1 : 2, x = lerp(lerp(lerp(4, 4, 0), 5.05, ramp(t, 2.8, 3.2)), 6.1, ramp(t, 4.1, 4.5)), aside = ramp(t, 5.3, 6); void i
        painter.g.visible = oscar.g.visible = t > 0.1 && t < 11.8
        painter.g.position.set(lerp(x, 6.55, aside), G + 0.05, lerp(-3.05, -3.3, aside)); painter.g.rotation.y = lerp(Math.PI, 5.6, aside); painter.walk(t * 10, hold(t, 5.3, 5.5, 5.8, 6) * 0.6); painter.armR.rotation.x = aside < 0.5 ? -1.5 + 0.5 * Math.sin(t * 13) : -0.2
        oscar.g.position.set(lerp(4.6, 3.12, ramp(t, 0.4, 1.6)), G + 0.05 + 0.1 * (1 - ramp(t, 0.4, 1.4)), lerp(-4.6, -3.35, ramp(t, 0.4, 1.6))); oscar.g.rotation.y = lerp(-0.8, 1.2, ramp(t, 1.4, 1.8)); oscar.walk(t * 10, 0.6 * hold(t, 0.3, 0.5, 1.4, 1.6)); const clap = Math.max(hold(t, 5.4, 5.6, 6.6, 6.8), hold(t, 10.2, 10.4, 11, 11.2)); if (t > 1.6) oscar.armL.rotation.x = oscar.armR.rotation.x = -clap * (1.2 + 0.35 * Math.sin(t * 20))
        // Then the paintings come to life, one after another.
        cradle.rotation.z = 0.3 * Math.sin(t * 6) * hold(t, 5.8, 6.1, 7.2, 7.6); cradle.scale.setScalar(1 + 0.2 * hold(t, 5.8, 6.1, 7.2, 7.6))
        const kiss = hold(t, 7.3, 7.8, 8.6, 9); pair.forEach((p, j) => { p.position.x = (j ? 1 : -1) * lerp(0.17, 0.135, kiss); p.rotation.set(0, (j ? -1 : 1) * 1.2 * kiss, 0) })
        elder.rotation.x = 0.28 * hold(t, 9, 9.8, 10, 10.1) + 0.24 * hold(t, 10.2, 10.8, 11.2, 11.5)
      },
      walk: [[0, -20, 34, 0.9]], focus: 0.23, look: [0, 0.6, 1.3], photo: 7,
    })

    // ---------- Huk ----------
    const huk = stage(-5.1, 6.9, -4.2, 12.8, 0.5)
    kit.area(huk, '#f3dfae', [[-6.6, 6], [-5.2, 5.4], [-3.7, 5.9], [-3.3, 7.1], [-4, 8.3], [-6, 8.5], [-6.9, 7.4]], { y: 0.03, h: G - 0.01 })
    kit.path(huk, '#ffffff', [[-7.1, 8.4], [-6, 8.95], [-4.2, 8.8], [-3, 8.1]], 0.1, { y: 0.02 })
    for (const [x, z, c, d] of [[-6.1, 6.7, '#e4553d', '#ffffff'], [-3.9, 6.45, '#3b7ea1', '#ffe08a']] as [number, number, string, string][]) { kit.rod(huk, '#efe8d8', [x, G, z], [x + 0.08, G + 0.95, z], 0.022); for (let i = 0; i < 8; i++) kit.mesh(huk, new T.ConeGeometry(0.55, 0.26, 3, 1, true, (i * TAU) / 8, TAU / 8), i % 2 ? c : d, x + 0.08, G + 0.95, z); kit.box(huk, c, 0.4, 0.02, 0.75, x + 0.45, G + 0.01, z) }
    kit.ball(huk, '#ffd23f', 0.12, -4.35, G + 0.13, 7.1); kit.ring(huk, '#e4553d', 0.2, 0.07, -6.35, G + 0.08, 7.3).rotation.x = Math.PI / 2
    // Paradisbukta on the west side, and the other beach at Huk.
    kit.area(root, '#f3dfae', [[-11.6, 3.7], [-10.3, 3.9], [-9.9, 5], [-10.4, 5.5], [-11.4, 5]], { y: 0.03, h: G - 0.01 }); kit.area(root, '#f3dfae', [[-8, 10.6], [-7, 10.4], [-6.3, 11.1], [-6.7, 11.9], [-7.8, 11.6]], { y: 0.03, h: G - 0.01 })
    const swimmer = kit.live(huk, -5.1, G + 0.02, 6.9), bather = kit.person(swimmer, 0, 0, 0, { coat: '#f0c09a', trousers: '#f0c09a', hair: '#b8602c', size: 1.55 })
    kit.lathe(bather.g, '#22356b', [[0, 0], [0.108, 0], [0.103, 0.09], [0.078, 0.19], [0, 0.19]], 0, 0.139, 0, 12); for (const y of [0.17, 0.23, 0.29]) { const s = kit.ring(bather.g, '#ffffff', 0.1 - (y - 0.17) * 0.17, 0.013, 0, y, 0); s.rotation.x = Math.PI / 2 }
    const towel = kit.live(swimmer); kit.lathe(towel, '#ffffff', [[0.23, 0], [0.225, 0.13]], 0, 0, 0, 16); kit.lathe(towel, '#e4553d', [[0.225, 0.13], [0.215, 0.26]], 0, 0, 0, 16); kit.lathe(towel, '#ffffff', [[0.215, 0.26], [0.205, 0.38]], 0, 0, 0, 16); kit.ring(towel, '#e4553d', 0.205, 0.03, 0, 0.38, 0).rotation.x = Math.PI / 2
    const shirt = kit.live(huk), shorts = kit.live(huk); kit.box(shirt, '#6f9e5b', 0.32, 0.3, 0.05); for (const s of [-1, 1]) { const a = kit.box(shirt, '#6f9e5b', 0.18, 0.12, 0.05, s * 0.2, 0.17); a.rotation.z = -s * 0.5 } kit.box(shorts, '#4b6a9a', 0.3, 0.1, 0.05, 0, 0.18); for (const s of [-1, 1]) kit.box(shorts, '#4b6a9a', 0.13, 0.22, 0.05, s * 0.085)
    const thief = kit.gull(huk, -5, 3, 6, 2.4)
    secret('towel', swimmer, {
      seconds: 11,
      cues: [...[...Array(10)].map((_, i): [number, () => void] => [0.4 + i * 0.36, () => sound.note([60, 64, 62, 65][i % 4], { voice: 'wood', dur: 0.12, vol: 0.14 })]), [1.2, () => sound.glide(300, 800, { dur: 0.3, vol: 0.08 })], [2.4, () => sound.glide(300, 800, { dur: 0.3, vol: 0.08 })], [4.3, () => { sound.glide(1100, 700, { dur: 0.25, type: 'sawtooth', vol: 0.05 }); sound.glide(1100, 700, { dur: 0.25, delay: 0.3, type: 'sawtooth', vol: 0.05 }) }], [5.1, () => sound.glide(500, 1500, { dur: 0.35, vol: 0.09 })], [5.9, () => { sound.tune('67:.5 72:.5 76:.5 79:2', { bpm: 260, voice: 'brass', vol: 0.08 }); sparks.burst(front(swimmer, [0, 0.8, 0.2])) }], [8.05, () => { sound.hiss({ from: 1500, to: 250, dur: 0.8, vol: 0.28 }); sparks.burst(front(huk, [-5.0, 0.2, 9.8]), { n: 60, colors: ['#ffffff', '#a9ddec'], up: 2.8, speed: 1.8 }) }], [8.8, () => sound.glide(700, 1300, { dur: 0.4, vol: 0.1 })]],
      play(t) {
        const hops = hold(t, 0.3, 0.5, 4, 4.2), steal = part(t, 4.9, 6.6), dash = part(t, 7, 7.6), dive = part(t, 7.6, 8.05), swim = hold(t, 8.05, 8.4, 10.4, 11)
        const lean = Math.sin(t * 8.7) * hops
        swimmer.position.set(-5.1 + 0.18 * lean, G + 0.02 + 0.16 * Math.abs(Math.sin(t * 8.7)) * hops, 6.9); swimmer.rotation.set(0, 0.25 * lean, 0.17 * lean)
        if (t > 7 && t < 10.9) { swimmer.position.set(-5.1, lerp(G, -0.5 + 0.06 * Math.sin(t * 5), Math.max(dive, 0)) + 0.7 * hop(t, 7.6, 8.05), lerp(6.9, 8.1, dash) + 1.6 * dive); swimmer.rotation.set(0, Math.PI * 0 + 0.3 * Math.sin(t * 3) * swim, 0) }
        swimmer.scale.setScalar(t > 10.4 ? Math.max(0.01, t < 10.9 ? 1 - ramp(t, 10.4, 10.85) : ramp(t, 10.9, 11)) : 1)
        bather.walk(t * 14, hold(t, 7, 7.1, 7.5, 7.7)); bather.legL.rotation.x = -0.9 * hops * (Math.sin(t * 2.1) > 0 ? 1 : 0); bather.legR.rotation.x = -0.9 * hops * (Math.sin(t * 2.1) > 0 ? 0 : 1)
        const cheer = Math.max(hold(t, 5.9, 6.1, 6.8, 7), hold(t, 7.5, 7.6, 10.2, 10.4)), oops = hold(t, 5.1, 5.2, 5.6, 5.9); bather.armL.rotation.z = -0.35 - 2.2 * cheer - 0.2 * Math.sin(t * 12) * swim; bather.armR.rotation.z = -bather.armL.rotation.z; bather.head.rotation.y = 0.5 * Math.sin(t * 5) * hops; bather.head.rotation.x = -0.35 * oops
        // Clothes come out of the top.
        ;[shirt, shorts].forEach((c, i) => { const a = 1.2 + i * 1.2, k = part(t, a, a + 0.8); c.visible = k > 0 && t < 10.8; c.position.set(-5.1 + (i ? 0.85 : -0.85) * k, lerp(0.75, G + 0.04, k) + 1.2 * 4 * k * (1 - k), 6.95 + 0.25 * k); c.rotation.set(-1.45 * k, 0, (i ? -7 : 7) * k * (1 - k) + 0.4 * k) })
        thief.visible = t > 4 && t < 6.7; thief.position.set(lerp(-8, -5, part(t, 4.1, 5)) + 5.2 * ramp(steal, 0, 1) ** 1.2, 0.95 + 2 * (1 - ramp(t, 4.1, 5)) + 2.6 * steal, 7 - 0.4 * steal); thief.flap(t * 16)
        const took = t > 5; towel.visible = t < 6.7 || t > 10.9; towel.position.set(0, 0.18, 0); towel.rotation.z = 0
        if (took && t < 6.7) { towel.position.set(thief.position.x + 5.1, thief.position.y - G - 0.42, 0.1 - 0.4 * steal); towel.rotation.z = 0.5 * Math.sin(t * 9) * steal }
      },
      idle(t) { const k = Math.max(0, Math.sin(t * 0.7)) ** 8; swimmer.rotation.z = 0.12 * Math.sin(t * 8) * k; swimmer.position.y = G + 0.02 + 0.06 * Math.abs(Math.sin(t * 8)) * k },
      focus: 0.21, look: [0, 0.4, 0.5], photo: 2.9,
    })

    // ---------- life on the water ----------
    const dinghy = kit.live(root, -13.4, 0, 6.2); hull(kit, dinghy, { len: 0.9, beam: 0.34, h: 0.16, rise: 0.06, keel: 0.1, planks: ['#ffffff', '#ffffff', '#3b7ea1'] }); kit.rod(dinghy, '#b98352', [0.05, 0.05, 0], [0.05, 1.15, 0], 0.016); kit.cut(dinghy, '#ffffff', [[0.02, 0.2], [-0.42, 0.22], [0.02, 1.1]], 0.012); kit.cut(dinghy, '#e4553d', [[0.09, 0.2], [0.42, 0.16], [0.09, 0.95]], 0.012)
    // The sailing school is out, and two kayaks go round Bygdøy, as somebody always does. The red one keeps
    // tipping over and has to roll back up, and the yellow one gets it all on film. Nobody counts it.
    const fleet = [0, 1, 2, 3].map((i) => { const g = kit.live(root); hull(kit, g, { len: 0.6, beam: 0.26, h: 0.12, rise: 0.03, keel: 0.06, planks: ['#ffffff', ['#e4553d', '#3b7ea1', '#e9b23b', '#5b9a63'][i]], inside: '#e8e0d0' }); kit.rod(g, '#b98352', [0.12, 0.05, 0], [0.12, 0.75, 0], 0.012); kit.cut(g, '#ffffff', [[0.1, 0.14], [-0.28, 0.16], [-0.2, 0.66], [0.1, 0.55]], 0.012); return g })
    const kayaks = ['#e4553d', '#f0b429'].map((c) => { const g = kit.live(root); kit.ball(g, c, 0.42, 0, 0.05, 0, 0.055, 0.085); const p = kit.live(g, 0, 0.32, 0); kit.rod(p, '#2b2f38', [0.05, 0, -0.32], [0.05, 0, 0.32], 0.01); for (const s of [-1, 1]) kit.ball(p, '#ffffff', 0.03, 0.05, 0, s * 0.34, 0.012, 0.06); kit.lathe(g, '#3b7ea1', [[0, 0], [0.09, 0], [0.07, 0.17], [0, 0.2]], 0, 0.06, 0, 10); kit.ball(g, '#f0c09a', 0.075, 0, 0.33, 0); kit.ball(g, '#6d4630', 0.078, -0.015, 0.355, 0, 0.065); return Object.assign(g, { p }) })
    const filming = kit.live(kayaks[1], 0.02, 0.22, 0.085); kit.rod(filming, '#3b7ea1', [0, 0, 0], [0.13, 0, 0], 0.022); kit.ball(filming, '#f0c09a', 0.024, 0.145, 0, 0); kit.rod(filming, '#2b2f38', [0.145, -0.01, 0], [0.2, 0.05, 0], 0.007)
    const gopro = kit.live(filming, 0.2, 0.05, 0); kit.box(gopro, '#23262d', 0.03, 0.045, 0.06); kit.rod(gopro, '#8fa3b5', [0.014, 0.027, 0.012], [0.024, 0.027, 0.012], 0.013); kit.ball(gopro, kit.lit('#ff3b30'), 0.007, -0.016, 0.036, -0.018)
    const foam = Array.from({ length: 7 }, (_, i) => { const g = kit.live(root); kit.ball(g, '#ffffff', 0.05, 0, 0, 0, 0.02); return Object.assign(g, { i }) })
    const gulls = [0, 1, 2].map((i) => kit.gull(root, 0, 3, 0, 1.3 + i * 0.1))
    every((t) => {
      jib.rotation.y = -2.7 + 0.15 * Math.sin(t * 0.15)
      dinghy.position.z = 6.2 + 0.7 * Math.sin(t * 0.18); dinghy.rotation.set(0.07 * Math.sin(t * 1.1), 0.5, 0)
      fleet.forEach((g, i) => { const a = t * 0.11 + i * 0.55; g.position.set(12.9 + 1.5 * Math.cos(a), 0, -1.7 + 1.35 * Math.sin(a)); g.rotation.set(0.1 * Math.sin(t * 1.3 + i), Math.atan2(-1.35 * Math.cos(a), -1.5 * Math.sin(a)), 0) })
      // Every 26 seconds they drift to a stop. Down he goes, the first try is not enough, the second one is.
      const u = t % 26, gone = Math.floor(t / 26) * 19 + u - 7 * ramp(u, 14, 26), film = hold(u, 15, 16, 24.2, 25.2), rest = hold(u, 16.6, 17, 23.4, 24.2)
      const roll = Math.PI * (ramp(u, 17, 17.6) + 0.62 * hold(u, 19.2, 19.8, 19.9, 20.5) + ramp(u, 21.8, 22.7)) + 0.12 * Math.sin(u * 7) * hold(u, 17.5, 17.8, 21.5, 22) + 0.22 * Math.sin((u - 22.7) * 6) * hold(u, 22.6, 22.8, 22.9, 24.4)
      kayaks.forEach((g, i) => {
        const a = -gone * 0.1 + i * 0.95, rx = 1.6, rz = 2, calm = i ? film : rest
        g.position.set(-14.35 + rx * Math.cos(a), 0.02 * Math.sin(t * 2 + i) + (i ? 0 : 0.05 * (1 - Math.cos(roll))), 2.35 + rz * Math.sin(a)); g.rotation.set(i ? 0 : roll, Math.atan2(rz * Math.cos(a), rx * Math.sin(a)), 0, 'YXZ')
        g.p.rotation.x = 0.55 * Math.sin(t * 3.4 + i) * (1 - calm); g.p.position.y = 0.32 - (i ? 0.13 * film : 0)
      })
      const [red, yellow] = kayaks.map((g) => g.position), aim = Math.atan2(yellow.z - red.z, red.x - yellow.x) - kayaks[1].rotation.y
      filming.rotation.set(0, (Math.atan2(Math.sin(aim), Math.cos(aim)) + 0.08 * Math.sin(t * 0.9)) * film, lerp(-0.75, 0.45, film))
      const wash = Math.max(hold(u, 17.2, 17.5, 17.8, 18.8), hold(u, 19.3, 19.7, 20.5, 21.2), hold(u, 21.9, 22.2, 22.8, 24)), tub = kayaks[0].position
      foam.forEach((g) => { const b = g.i * 2.4, r = 0.16 + 0.05 * Math.sin(t * 5 + g.i * 2); g.visible = wash > 0.02; g.position.set(tub.x + Math.cos(b) * r, 0.015, tub.z + Math.sin(b) * r * 1.7); g.scale.setScalar(Math.max(0.01, wash * (0.8 + 0.4 * Math.sin(t * 8 + g.i)))) })
      gulls.forEach((g, i) => { const a = t * 0.3 + i * 2.1, r = 2.2 + i * 0.7; g.position.set(6 + Math.cos(a) * r, 3.4 + i * 0.3, 10 + Math.sin(a) * r * 0.7); g.rotation.y = -a - Math.PI / 2; g.flap(t * 7 + i) })
    })
  },
})
