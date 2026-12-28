import * as T from 'three'
import { defineScene } from '@/core/types'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { map } from '@/engine/geo'
import type { P2, P3 } from '@/engine/kit'
import { current, eagle, horseman, maiden, pierced, swell, u2 } from './parts'
import { reindeer } from '../shared'
import place from './location'

// Seen from the north-west, out at sea: the harbour in front, the mountains across the fjord behind.
const YAW = -150, FACE = ((YAW - 3) * Math.PI) / 180
// Bodø itself is stretched, and the way to Saltstraumen squeezed. The coast of Helgeland, 100 to 270 km to the
// south, stands along the south-west rim in the right order, with Svartisen, Saltfjellet and Mo i Rana inland of it.
const at = map({ center: [67.28, 14.388], perKm: 5, near: 1.5, far: 0.23, shift: [-6.5, -9.5] })

export default defineScene(place, {
  view: { yaw: YAW, pitch: 40, distance: 65, target: [-0.4, 0, 0.6], portrait: { yaw: YAW, pitch: 50, distance: 52, target: [1, 0, 7] } },
  sky: { day: ['#4b9dd3', '#f3f0e2'], night: ['#0a1130', '#3a4c7c'] },
  build({ kit, root, sound, sparks, secret, act, every, night }) {
    const R = 28, G = 0.5
    const grass = '#93b562', rock = '#8a8c90', foam = ['#ffffff', '#d4f5f2', '#8fdbe0']
    const seaPaint = kit.water('#1a6f99', '#58b5c8')
    kit.island(root, { r: R, top: new T.MeshBasicMaterial({ visible: false }), soil: '#7f8488', rock: '#676c78' })
    /** A piece of the scene drawn around [ox, oz], moved to [x, z] and turned. */
    const yard = (ox: number, oz: number, x: number, z: number, turn: number, size = 1) => { const g = kit.group(root, x, 0, z); g.rotation.y = turn; g.scale.setScalar(size); return kit.group(g, -ox, 0, -oz) }

    // ---------- the current: sea with holes, a stream, and a fjord that cannot keep up ----------
    // The strait runs from south-east (the fjord inside) to north-west (the sea). Local +z is north-west.
    const [bx, bz] = at(67.2305, 14.6165), OUT = [-0.77, -0.64], TURN = Math.atan2(OUT[0], OUT[1])
    const sx = bx + 1.35 * OUT[0], sz = bz + 1.35 * OUT[1], salt = kit.group(root, sx, 0, sz); salt.rotation.y = TURN
    /** From the strait's own directions to the map. */
    const W = (x: number, z: number): P2 => [sx + x * Math.cos(TURN) + z * Math.sin(TURN), sz - x * Math.sin(TURN) + z * Math.cos(TURN)]
    const tide = kit.live(salt, 0, 0, 2.5)
    const pools: { x: number; z: number; r: number; deep: number }[] = [{ x: -0.1, z: -4.75, r: 1.2, deep: 1.1 }, { x: -2.45, z: -6.45, r: 0.62, deep: 0.6 }, { x: 1.95, z: -6.5, r: 0.7, deep: 0.65 }]
    const water = current(kit, root, tide, R, [{ x: 0.05, z: 2.45, r: 1.4, deep: 1.25 }, { x: -2, z: 4.55, r: 0.68, deep: 0.65 }, { x: 1.95, z: 4.5, r: 0.8, deep: 0.75 }], pools, seaPaint, W)
    const inside: P2[] = [[1.15, -2.2], [2.7, -3], [3.6, -4.6], [3.4, -6.6], [1.8, -8.2], [-0.6, -8.8], [-3, -8], [-4.3, -6.2], [-3.9, -4.3], [-2.6, -3], [-1.15, -2.2]]
    const fjord = kit.live(tide, 0, 0, -6.4)
    // Twice: whole, and with holes for the whirlpools of the flood.
    const basin = swell(inside, 0.45).map(([x, z]): P2 => [x, z + 3.9]), fjordPaint = kit.water('#2389a5', '#7fd0d6'), whole = kit.live(fjord), holed = kit.live(fjord)
    kit.area(whole, fjordPaint, basin, { h: 0.02, soft: false })
    { const s = new T.Shape(basin.map(([x, z]) => new T.Vector2(x, -z))); for (const w of pools) s.holes.push(new T.Path().absarc(w.x, -w.z - 3.9, w.r, 0, TAU)); kit.mesh(holed, new T.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: false, curveSegments: 48 }).rotateX(-Math.PI / 2), fjordPaint) }
    water.set(1, 0.34); fjord.position.y = 0.34; holed.visible = false

    // ---------- land: Bodø's peninsula, the fjord behind the strait, and the coast going south ----------
    const main: P2[] = [
      // the south side of Saltfjorden, from the strait westwards, then down the coast to the glacier
      W(1, -0.7), W(1.55, 0.7), W(2.3, 2.05), W(3.6, 2.3), [2.4, 2.3], [0, 2.9], [-2.4, 4.4], [-4.2, 6.6], [-4.4, 9], [-3.6, 11], [-2.7, 12.4], [-3, 13.8], [-3.9, 15.4], [-3, 19], [-3.2, 21.6],
      // Ranfjorden, all the way in to Mo i Rana
      [-1.6, 22.7], [1.4, 22.7], [4.4, 22.3], [5.7, 22.9], [4.4, 23.8], [1.4, 24.1], [-1.8, 24.3], [-3.4, 25.6], [-3.6, 31],
      // round the back
      [8, 31], [21, 25], [30, 13], [32, 0], [30, -13], [21, -25], [10, -30], [0.5, -31],
      // Kjerringøy, and the fjord between it and the town
      [-1.4, -24.4], [-2, -21.8], [-1.2, -19.8], [1.6, -18.9], [5, -18.5], [6.6, -17.5], [3.6, -16.9], [0, -17.6], [-2.2, -18.2],
      // Rønvik, the harbour, the town and the airport at the tip
      at(67.303, 14.408), at(67.2925, 14.402), at(67.288, 14.394), at(67.2862, 14.382), at(67.2856, 14.366), at(67.281, 14.353), at(67.274, 14.337), at(67.264, 14.316), at(67.257, 14.338), at(67.256, 14.372), at(67.262, 14.4), at(67.266, 14.425),
      // the north side of Saltfjorden, back to the strait
      [1.6, -6.7], [4.2, -8.2], W(-4.6, 4.2), W(-3.9, 2.4), W(-1.9, 0.7), W(-1.05, -0.7), ...[...inside].reverse().map(([x, z]) => W(x, z)),
    ]
    kit.area(root, '#4fb0b4', swell(main, 0.42), { h: 0.02, soft: false, rim: R - 0.02 })
    kit.area(root, '#d9d0b8', swell(main, 0.19), { h: 0.12, soft: false, rim: R - 0.01 })
    kit.area(root, rock, swell(main, 0.05), { h: G - 0.12, soft: false, rim: R - 0.005 }); kit.area(root, grass, swell(main, -0.02), { y: 0.1, h: G - 0.1, soft: false, rim: R })
    const isle0 = (x: number, z: number, pts: P2[], h: number) => { const p = pts.map(([a, b]): P2 => [x + a, z + b]); kit.area(root, '#4fb0b4', swell(p, 0.35), { h: 0.02, soft: false }); kit.area(root, '#d9d0b8', swell(p, 0.14), { h: 0.1, soft: false }); kit.area(root, grass, swell(p, 0), { h, soft: false }) }

    const alps = ['#7f9c5b', '#828d74', '#858b94', '#989fa8', '#eaf1f6'], bare = ['#7f9c5b', '#828d74', '#858b94', '#8e949e'], snowy = ['#8b9779', '#8a9099', '#d3ebf4', '#f1f9fc', '#ffffff', '#ffffff']
    const mount = (x: number, z: number, r: number, h: number, seed: number, colors = alps, peak = 1.25, rough = 0.3, stretch = 1) => kit.hill(root, x, z, r, h, { rim: R - 0.05, colors, peak, rough, seed, stretch })
    const tops = [
      // Børvasstindene, the row of peaks people in Bodø look at across the fjord
      ...([[0.6, 6.5, 2, 2.6], [2.5, 7, 2.1, 3.5], [4.5, 6.4, 2.1, 4.1], [6.6, 7.1, 2.2, 3.7], [8.4, 8.8, 2.3, 3.3]] as const).map(([x, z, r, h], i) => mount(x, z, r, h, i * 3 + 2, alps, 1.15, 0.36)),
      // Svartisen
      mount(1.2, 14.8, 4.6, 2.7, 3, snowy, 1, 0.16), mount(4.2, 15.6, 3.3, 2.3, 8, snowy, 1, 0.2), mount(1.6, 18.6, 3.4, 2.2, 5, snowy, 1, 0.2),
      // towards Sweden, and the hills behind the town
      mount(21.6, 2.6, 3, 3.2, 11, alps), mount(23, -1.2, 2.6, 2.8, 14, alps), mount(22.8, -9.6, 2.8, 3, 17, alps), mount(18.6, 8.6, 3.6, 3, 20, alps), mount(14.6, 12.8, 3.2, 2.8, 23, alps), mount(16.4, 18.6, 3.4, 2.6, 26, alps), mount(20.4, 14.4, 3, 2.4, 28, alps),
      // the ridges between them, so that it is a mountain country and not a lawn with cones
      ...([[22.6, -5.4, 2.4, 2.5], [20.2, -12.8, 2.7, 2.4], [14.3, -18.3, 2.7, 2.1], [20.8, 0.9, 2.3, 2.7], [21, 5.8, 2.6, 2.7], [21.6, 10.6, 2.8, 2.6], [18, 12, 2.5, 2.4], [18.8, 17.4, 2.5, 2.1], [15, 15.6, 2.3, 2], [20.6, -9, 2.2, 2]] as const).map(([x, z, r, h], i) => mount(x, z, r, h, 50 + i * 3, i % 3 ? alps : bare, 1.25, 0.34)),
      ...([[8.7, -15.4, 2.4, 1.3], [14.2, -14, 2.4, 1.6], [8.6, -24.4, 2.3, 1.6], [3.2, -14.9, 1.7, 0.8], [6, 12, 1.5, 1.1], [15.4, 10, 1.7, 1.5], [18, -8.4, 1.7, 1.2]] as const).map(([x, z, r, h], i) => mount(x, z, r, h, 90 + i * 3, ['#7a9a55', '#839463', '#8b9075'], 1, 0.3)),
      mount(17, -15.6, 3.6, 2.6, 31, alps), mount(11, -13.4, 3, 1.8, 34, bare), mount(5.6, -12.8, 2.6, 1.2, 37, bare, 1), mount(12, -20.6, 3.4, 2.6, 40, alps), mount(1, -14.4, 2.2, 1.1, 43, bare, 1),
      // Strandåtinden behind Kjerringøy
      mount(5.8, -21.6, 2.4, 2.9, 46, bare, 1.3, 0.24),
    ]
    const up = (x: number, z: number) => G + Math.max(0, ...tops.map((f) => f(x, z)))
    { // Engabreen: one blue arm of the glacier, all the way down to the water
      const pos: number[] = [], col: number[] = [], c = new T.Color(), n = 16
      const on = (i: number, k: number): P3 => { const x = lerp(0.2, -3, i / n), z = 14.3 - 1.4 * (i / n) + 0.3 * Math.sin(i * 0.4) + k * lerp(1, 0.5, i / n); return [x, Math.max(up(x, z), G) + 0.13 * (1 - k * k) + 0.05 * dice(i, k * 3), z] }
      for (let i = 0; i < n; i++) for (let k = -1; k < 1; k += 0.5) { const q = [on(i, k), on(i + 1, k), on(i, k + 0.5), on(i + 1, k + 0.5)]; for (const t of [[0, 1, 2], [2, 1, 3]]) { c.set(i % 4 === 3 ? '#7fc4e2' : i % 2 ? '#c6e8f4' : '#e6f5fa').multiplyScalar(0.96 + 0.06 * dice(i, k * 2 + t[0])); for (const j of t) { pos.push(...q[j]); col.push(c.r, c.g, c.b) } } }
      kit.mesh(root, kit.colored(pos, col), '#ffffff')
    }
    // Landegode, the mountain in the sea north of the town
    isle0(-12, -18.6, [[-1.5, 0.9], [-1.9, -0.3], [-0.9, -1.5], [0.6, -1.8], [1.7, -0.9], [1.5, 0.5], [0.4, 1.3]], 0.2)
    for (const [x, z, r, h, k] of [[-0.6, -0.1, 1.2, 1.5, 3], [0.6, -0.6, 1.1, 1.2, 7]]) kit.hill(root, x - 12, z - 18.6, r, h, { colors: bare, peak: 1.2, rough: 0.3, seed: k })
    // The Seven Sisters, in a row on their own island
    isle0(-8.2, 10.2, [[-1.9, 1.7], [-1.6, 0.2], [-0.2, -1.7], [1.2, -2.6], [1.9, -1.9], [0.9, 0], [-0.5, 1.8], [-1.4, 2.4]], 0.2)
    const sisters = Array.from({ length: 7 }, (_, i) => kit.hill(root, -9.35 + i * 0.4, 11.7 - i * 0.56, 0.72, [1, 1.25, 1.1, 1.35, 1.15, 1.3, 1.45][i], { colors: ['#87a55c', '#80857f', '#8c9095', '#9da1a5'], peak: 1.2, rough: 0.26, seed: i * 5 + 1 }))
    // Bog, heather and small lakes, and the river Saltdalselva, which runs from the mountain down to Rognan.
    for (const [x, z, a, b, c, seed] of [[16.2, -11.6, 1.7, 0.9, '#a8a864', 1], [10.4, -11.2, 1.3, 0.6, '#a8b05c', 2], [6.2, -14.8, 1.2, 0.7, '#9da65c', 3], [17.6, -1.3, 0.8, 1.2, '#a8a864', 4], [13.6, 13, 1, 0.9, '#a8a472', 5], [12.6, 18, 0.9, 0.7, '#a8a472', 6], [4.6, 4.5, 1.2, 0.35, '#a8b05c', 7], [2.2, -26, 1.3, 0.6, '#9da65c', 8], [16.8, 22, 1, 0.7, '#a8a864', 9], [4.4, 26, 1.4, 0.7, '#9da65c', 10], [18.4, -18, 1.6, 0.9, '#a8a864', 11]] as [number, number, number, number, string, number][]) kit.area(root, c, Array.from({ length: 8 }, (_, i): P2 => { const k = (i / 8) * TAU, q = 0.75 + 0.5 * dice(i, seed); return [x + Math.cos(k) * a * q, z + Math.sin(k) * b * q] }), { y: G - 0.04, h: 0.048 })
    const tarn = kit.water('#2f86a8', '#8fd3dc')
    for (const [x, z, a, b] of [[16.4, -11.5, 0.8, 0.4], [6.3, -14.7, 0.5, 0.3], [13.7, 13.1, 0.45, 0.35], [17.6, -1.2, 0.3, 0.6], [16.8, 22, 0.5, 0.3], [18.4, -18, 0.7, 0.4]]) kit.area(root, tarn, Array.from({ length: 7 }, (_, i): P2 => { const k = (i / 7) * TAU, q = 0.8 + 0.4 * dice(i, x); return [x + Math.cos(k) * a * q, z + Math.sin(k) * b * q] }), { y: G - 0.04, h: 0.055 })
    kit.path(root, tarn, [[11.6, 12.8], [12.1, 11.2], [12, 9.9], [12.5, 8.6], [12.5, 7], [12.8, 5.4]], 0.2, { y: G + 0.013 })
    const leaf = new T.IcosahedronGeometry(1, 0)
    // Everything with wheels. Trees and houses keep clear of it.
    const NORTHSIDE: P2[] = [W(-3.05, -1.35), [11.4, -5.6], [8.4, -8.6], [4, -9.4], [1.2, -8.6], [-1.2, -9.4], [-3.2, -10]], SOUTHSIDE: P2[] = [W(3.05, -1.35), [6.2, 3.7], [3, 4.4], [0, 4.6], [-2.4, 6.4], [-3, 9], [-2.5, 10.75]]
    const INLAND: P2[] = [[6.2, 3.7], [8.2, 5.1], [10.6, 6.6], [11.2, 8.6], [10, 11], [9.3, 13], [9.2, 16], [8.9, 18.4], [8.6, 20], [8.8, 21.3]], RAIL: P2[] = [[15.7, 23.4], [14.1, 22.2], [12.7, 20.4], [11.1, 18.5], [10.3, 16], [10.3, 13], [11.2, 10.8], [13, 8.6], [15.6, 6.8], [17.7, 4.4], [17.6, 1.4], [16.3, -1.6], [15.9, -4.4], [15.5, -6.4], [14, -7.4], [11, -8], [7.6, -9.8], [3, -10.9], [0, -11.9], [-2.4, -13.4]]
    const COAST: P2[] = [[-3.1, 16.4], [-3.15, 17.2], [-3.3, 17.75]], TORANA: P2[] = [[-3.25, 21.1], [-2.4, 21.9], [-0.5, 22.25], [2.4, 22.15], [5.6, 21.6], [8.7, 21]]
    const STREETS: P2[][] = [[[-7.6, -9.4], [-9.2, -9], [-11, -8.6], [-12.7, -7.8]], [[-8.6, -12.2], [-9.4, -10.4], [-9.4, -9], [-9.5, -7.3], [-10.3, -5.6]], [[-2.7, -9.85], [-2.15, -11.4], [-2, -13], [-1.6, -14.6], [-1.6, -16.6]], [[-7.6, -9.4], [-5.6, -8.8], [-3.6, -9.2]]]
    const busy = [NORTHSIDE, SOUTHSIDE, INLAND, RAIL, COAST, TORANA, ...STREETS].flatMap((pts) => new T.CatmullRomCurve3(pts.map(([x, z]) => new T.Vector3(x, 0, z))).getSpacedPoints(pts.length * 9))
    const near = (x: number, z: number, d: number) => busy.some((v) => Math.hypot(v.x - x, v.z - z) < d)
    const birch = (p: T.Object3D, x: number, z: number, h: number, y: number) => {
      const c = dice(x, z) > 0.5 ? '#7fae55' : '#a3c25f', s = h * 1.1
      kit.rod(p, '#e6e0d4', [x, y, z], [x, y + 0.4 * s, z], 0.03 * s)
      for (const [a, b, d, e] of [[0, 0.66, 0, 0.3], [0.17, 0.5, 0.08, 0.2], [-0.15, 0.55, -0.06, 0.2]]) kit.mesh(p, leaf, c, x + a * s, y + b * s, z + d * s).scale.setScalar(e * s)
    }
    for (const [x, z, r, n] of [[3.4, -10.6, 1.4, 11], [8, -10.6, 1.3, 9], [12.6, -8.6, 1.5, 10], [7.5, -14.8, 1.8, 9], [1.4, -12, 0.9, 5], [15, -11.4, 1.4, 8], [2.6, 4, 0.9, 6], [-2.4, 7.6, 1, 6], [7.4, 11.2, 0.7, 5], [16.6, 11, 1, 6], [13, 16, 0.8, 5], [12.6, 17.4, 0.9, 5], [18, 15.6, 1.2, 7], [5.2, 19.6, 0.9, 6], [2.4, 25.6, 1, 6], [12.4, 23.2, 1, 6], [4, -24, 0.9, 5], [9.5, -23, 1, 5], [5.8, -11.7, 1, 6], [13.4, -10, 1.2, 9], [17, -5.9, 0.9, 6], [13.6, 10.8, 0.9, 7], [7, 9.9, 0.8, 6], [6.6, 4.8, 0.8, 5], [-3.3, 6.2, 0.7, 5], [16.8, -20.8, 1.3, 7], [1.2, -23.6, 0.8, 5], [7.8, -19.4, 1, 7], [15.6, 20.6, 1.1, 8], [6, 25.2, 1.2, 8], [-1.6, 26.4, 1, 6], [3.8, 21, 0.8, 5], [10.6, 10, 0.5, 3]]) kit.forest(root, x, z, r, n, { height: up, kind: birch, size: 0.68, seed: n + Math.round(x), skip: (a, b) => up(a, b) > 1.2 || near(a, b, 0.42) })
    for (const [x, z, r] of [[-17, -10, 0.45], [-18.4, -7.6, 0.36], [-15.6, -15, 0.4], [-15.4, -1, 0.34], [-9.4, 4.4, 0.4], [-12.6, 7.4, 0.36], [-20.6, 0, 0.5], [-13.2, 11.4, 0.3], [-22, -4.4, 0.36], [-5.6, -21.8, 0.3], [-7.4, -23.4, 0.4]]) { kit.disk(root, '#4fb0b4', r * 1.7, 0.02, x, 0, z); kit.ball(root, rock, r, x, 0.04, z, 0.2, r * 0.7); kit.ball(root, grass, r * 0.6, x, 0.17, z, 0.09, r * 0.45) }

    // Helgeland is mostly islands: several thousand, most of them knee-high. Some have a cabin, none has a traffic jam.
    const big: [number, number, number][] = [[-12, -18.6, 3], [-8.2, 10.2, 3.1], [-9, 8.4, 2.4], [-7.4, 12, 2.6], [-8, 16.2, 3.4], [-17, 13, 3.8], [-20, 5.6, 3.7], [-13.2, 20.8, 3.4], [-4.8, 19, 2.6], [-8, -15, 4.2], [-5.6, -18.6, 2.6], [-12, 2.6, 2.4], [-18.3, -3.2, 2.2], [-15.2, 7.7, 1.9], [-21.6, 9.8, 1.9], [-17, 18.2, 1.9]]
    for (let i = 0, n = 0; i < 260 && n < 42; i++) {
      const x = -25 + 21 * dice(i, 31), z = -9 + 34 * dice(i, 47), r = Math.max(n % 5 === 4 ? 0.36 : 0, 0.16 + 0.3 * dice(i, 5) ** 2)
      if (Math.hypot(x, z) > R - 1.2 || big.some(([a, b, d]) => Math.hypot(x - a, z - b) < d) || main.some(([a, b]) => Math.hypot(x - a, z - b) < 1.6) || (x > -14.5 && z < -1.5) || (x > -5 && z < 3.2)) continue
      n++; big.push([x, z, 0.9]); kit.disk(root, '#4fb0b4', r * 1.9, 0.017, x, 0, z, r * 1.9, 14); kit.ball(root, rock, r, x, 0.02, z, 0.13, r * 0.75); kit.ball(root, grass, r * 0.75, x, 0.07, z, 0.11, r * 0.55)
      if (n % 5 === 0) kit.house(root, n % 2 ? '#f1ead8' : '#b8432f', x, z, { w: 0.24, d: 0.3, h: 0.2, y: 0.16, turn: FACE + dice(i, 2), roof: '#4c5058', chimney: false })
    }
    // Salmon live here too, by the hundred thousand, in rings.
    for (const [x, z] of [[-12.6, 2.4], [-17.6, 17.8]]) { for (let i = 0; i < 6; i++) { const a = x + (i % 3) * 0.78, b = z + Math.floor(i / 3) * 0.78; kit.disk(root, '#2f86a3', 0.3, 0.012, a, 0.008, b); const o = kit.ring(root, '#dfe6e8', 0.31, 0.024, a, 0.05, b); o.rotation.x = Math.PI / 2 } kit.box(root, '#d9dfe3', 0.5, 0.14, 0.3, x - 0.75, 0, z + 0.4); kit.box(root, '#e4573d', 0.24, 0.2, 0.22, x - 0.8, 0.14, z + 0.4) }

    // The road from Saltstraumen past Rognan, over Saltfjellet and down to Mo i Rana
    for (const pts of [INLAND, COAST, TORANA]) kit.path(root, '#6a6f78', pts, 0.24, { y: G + 0.02 })
    for (const pts of STREETS) kit.path(root, '#7b7f86', pts, 0.2, { y: G + 0.018 })
    // The coast road goes under the glacier's arm, in a tunnel.
    for (const [x, z, t] of [[-2.5, 10.95, Math.PI], [-3.1, 16.2, 0]]) { const g = kit.group(root, x, G, z); g.rotation.y = t; kit.ball(g, '#7f8c66', 0.42, 0, 0, -0.2, 0.5, 0.34); kit.box(g, '#b9b4a8', 0.5, 0.42, 0.14, 0, 0, 0.04); kit.box(g, '#17191f', 0.32, 0.29, 0.02, 0, 0.01, 0.115) }

    // ---------- shared little things ----------
    const over = (p: T.Object3D, x: number, y = 0, z = 0) => p.localToWorld(new T.Vector3(x, y, z))
    const splash = (at: P3 | T.Vector3, n = 24, up = 2) => { sound.hiss({ from: 1600, to: 300, dur: 0.5, vol: 0.16 }); sparks.burst(at, { n, colors: foam, up, speed: 1.1, spread: 0.2, size: 0.06 }) }
    const seen = (g: T.Object3D, k: number, size = 1) => { g.visible = k > 0.02; g.scale.setScalar(Math.max(0.01, k * size)) }
    const bold = '800 84px system-ui, sans-serif'
    /** A body without moving limbs, for crowds. */
    const mini = (p: T.Object3D, coat: string, { hat = '#6d4630', size = 1 } = {}) => { const g = kit.live(p); g.scale.setScalar(size); kit.lathe(g, coat, [[0, 0], [0.12, 0], [0.12, 0.14], [0.08, 0.34], [0, 0.37]], 0, 0, 0, 10); kit.ball(g, '#f0c09a', 0.085, 0, 0.43, 0.01); kit.ball(g, hat, 0.09, 0, 0.465, -0.015, 0.07); return g }

    // ---------- the bridge ----------
    const deck = (x: number) => G + 0.02 + 1.35 * Math.cos((x / 3.1) * (Math.PI / 2)) ** 1.15
    const rise = (x: number) => (Math.abs(x) >= 3.09 ? G + 0.02 : deck(x))
    for (let i = 0; i < 24; i++) { const a = -3.1 + (i * 6.2) / 24, b = a + 6.2 / 24, mid = (a + b) / 2, thick = 0.09 + 0.26 * Math.max(0, 1 - Math.abs(Math.abs(mid) - 1.5) / 1.1), s = kit.box(salt, '#eef0ec', Math.hypot(b - a, rise(b) - rise(a)) + 0.02, thick, 0.36, mid, (rise(a) + rise(b)) / 2 - thick, -1.35); s.rotation.z = Math.atan2(rise(b) - rise(a), b - a); const road = kit.box(salt, '#6a6f78', Math.hypot(b - a, rise(b) - rise(a)) + 0.02, 0.02, 0.24, mid, (rise(a) + rise(b)) / 2, -1.35); road.rotation.z = s.rotation.z }
    for (const x of [-1.5, 1.5]) kit.box(salt, '#dfe2de', 0.2, rise(x) - 0.25, 0.32, x, 0.1, -1.35)
    kit.path(root, '#6a6f78', SOUTHSIDE, 0.24, { y: G + 0.02 })
    kit.path(root, '#6a6f78', NORTHSIDE, 0.24, { y: G + 0.02 })
    const cars = ['#e4573d', '#f2c230'].map((c) => kit.car(salt, c))

    // ---------- act: the tide turns ----------
    const buoy = kit.live(tide); kit.ball(buoy, '#ff5a3c', 0.2, 0, 0.08, 0); kit.ring(buoy, '#ffffff', 0.2, 0.035, 0, 0.08, 0).rotation.x = Math.PI / 2; kit.rod(buoy, '#22202b', [0, 0.25, 0], [0, 0.42, 0], 0.02)
    const skiff = kit.boat(tide, 0, 0, { color: '#e4573d', len: 1.15 }), captain = kit.person(skiff, 0.18, 0.1, 0, { coat: '#f2c230', hat: '#24304a', size: 1.25, turn: Math.PI / 2 })
    for (let i = 0; i < 6; i++) kit.box(salt, i % 2 ? '#ffffff' : '#e0442f', 0.1, 0.16, 0.1, 1.15, 0.02 + i * 0.16, -3.2)
    const well = (r: number, wide = 1.4, deep = 1.25) => -deep * (1 - Math.min(1, r / wide)) ** 2.1, eye = kit.live(tide)
    // Under the bridge, and to a quiet corner by the shore.
    const passage = new T.CatmullRomCurve3(([[0.9, 4.7], [0.1, 2.6], [0, -1.6], [-0.1, -3.6], [-1.3, -5.6], [-2.75, -6.7]] as P2[]).map(([x, z]) => new T.Vector3(x, 0, z)))
    const setTide = (power: number, level: number, rush = 0) => { water.set(power, level, rush); fjord.position.y = level; holed.visible = rush > 0.005; whole.visible = !holed.visible }
    act('current', tide, {
      seconds: 15,
      cues: [[0.1, () => sound.hiss({ from: 300, to: 700, dur: 3, vol: 0.2 })], [0.4, () => sound.glide(180, 420, { dur: 2.4, vol: 0.05, type: 'triangle' })], [2.95, () => { sound.glide(300, 900, { dur: 0.3 }); splash(over(tide, 0.05, 0.1, 0), 30, 2.6) }], [3.9, () => sound.tune('72:2 67:2 64:4', { bpm: 200, voice: 'glass', vol: 0.06 })], [4.9, () => sound.tune('60 60 64:2', { bpm: 300, voice: 'wood' })], [8.4, () => sound.hiss({ from: 250, to: 800, dur: 4, vol: 0.2 })], [8.8, () => sound.tune('48 47 46 45:3', { bpm: 220, voice: 'brass', vol: 0.07 })], [9.6, () => sound.glide(180, 420, { dur: 2.2, vol: 0.05, type: 'triangle' })], [12, () => { sound.glide(300, 900, { dur: 0.3 }); splash(over(tide, pools[0].x, 0.2, pools[0].z - 2.5), 30, 2.6) }], [12.5, () => sound.tune('64 67 72:2', { bpm: 260, voice: 'wood' })]],
      play(t) {
        // Out, nothing, and in. At the very end the hours fly, and it runs out again.
        const calm = hold(t, 3.2, 4.4, 13.8, 14.8), rush = hold(t, 8, 9.3, 12.9, 13.8), level = t < 8 ? lerp(0.34, 0.03, ramp(t, 3.2, 4.8)) : lerp(lerp(0.03, 0.16, ramp(t, 8.6, 12.8)), 0.34, ramp(t, 13.4, 14.8))
        setTide(lerp(1 + 0.15 * hold(t, 0, 0.6, 2.6, 3.2), 0.001, calm), level, rush)
        // The buoy goes down the plughole, and is spat out again. Then the tide turns, and it all starts from the other end.
        const again = t > 7, s = again ? t - 9.4 : t, k = part(s, 0, again ? 2.6 : 2.9), out = part(s, again ? 2.6 : 2.9, again ? 3.5 : 3.9), wide = again ? 1.2 : 1.4, w = again ? pools[0] : { x: 0.05, z: 2.45 }, r = lerp(wide - 0.15, 0.18, k ** 1.4), a = (again ? -1.9 : 1.2) + 15 * k ** 1.5, y = again ? level : 0
        const drift = again ? 1 - part(t, 8.3, 9.4) : 0, cx = w.x, cz = w.z - 2.5
        if (out > 0) buoy.position.set(lerp(cx, again ? 2.35 : -3.3, out), y + 1.5 * hop(out, 0, 1) - 0.7 * (1 - out) ** 3 + 0.02, lerp(cz, again ? -6.7 : 0.55, out)); else buoy.position.set(cx + Math.cos(a) * r, y + well(r, wide, again ? 1.1 : 1.25) * 1.1, cz + Math.sin(a) * r)
        if (drift > 0) buoy.position.x = lerp(buoy.position.x, 0.2, drift), (buoy.position.z = lerp(buoy.position.z, -0.4, drift))
        buoy.rotation.set(0.5 * Math.sin(t * 9) * (1 - out), 0, 0.4 * Math.cos(t * 9) * (1 - out))
        seen(buoy, again ? ramp(t, 8.2, 8.5) * (1 - ramp(t, 13.4, 13.9)) + ramp(t, 14.5, 14.9) : 1 - ramp(t, 5, 5.5))
        if (t > 14.2) buoy.position.set(0.05 + Math.cos(1.2) * 1.25, well(1.25), -0.05 + Math.sin(1.2) * 1.25)
        // The boat waits for its few minutes, goes through, and looks back at what it missed.
        const go = ramp(t, 4.6, 8.2), v = passage.getPoint(go), d = passage.getTangent(go), way = Math.atan2(-d.z, d.x), back = t > 14.3
        skiff.position.set(v.x, 0.06 + 0.02 * Math.sin(t * 3) + level * part(v.z, -3.4, -4.6), v.z); skiff.rotation.y = go < 0.001 ? Math.PI / 2 - 0.25 : lerp(Math.PI / 2 - 0.25, way < 0 ? way + TAU : way, ramp(t, 4.6, 5.2)) + 1.6 * ramp(t, 8.1, 9); seen(skiff, t > 0 ? 1 - hold(t, 13.8, 14.2, 14.4, 14.9) : 1)
        if (back) skiff.position.set(0.9, 0.06, 4.7), (skiff.rotation.y = Math.PI / 2 - 0.25)
        captain.armR.rotation.z = 2.6 * hold(t, 5.4, 5.7, 7.4, 7.8) + 2.6 * hold(t, 9.8, 10.1, 13, 13.4) + 0.35 * Math.sin(t * 9) * (hold(t, 5.6, 5.9, 7.2, 7.6) + hold(t, 10, 10.3, 12.8, 13.2))
        const round = ramp(t, 4.4, 8.2); eye.position.set(0, lerp(1.1, 0.5, round), lerp(-1.6, -6.4, round))
      },
      idle(t) { setTide(0.92 + 0.08 * Math.sin(t * 0.8), 0.34); skiff.position.y = 0.06 + 0.03 * Math.sin(t * 2); skiff.rotation.z = 0.04 * Math.sin(t * 1.7); const a = t * 0.9; buoy.position.set(0.05 + Math.cos(a) * 1.25, well(1.25), -0.05 + Math.sin(a) * 1.25) },
      // From the sea while it runs out. With the boat to the inside, and there it comes back in.
      walk: [[0, 0, 38], [4.4, 0, 38], [8.2, -180, 42, 0.68]],
      focus: 0.28, look: eye, photo: 11,
    })

    // ---------- the angler ----------
    const pitch = kit.live(salt, 2.45, G, 1.62)
    const team = ['#ef7d2e', '#2f8fd0', '#5b9a63'].map((c, i) => { const p = kit.person(pitch, 0, 0, 0, { coat: c, hat: ['#c8372d', '#f2c230', '#24304a'][i], size: 1.4 }); p.g.rotation.order = 'YXZ'; return p })
    const pole = kit.live(team[0].g, 0, 0.3, 0.12), tip = kit.live(pole, 0, 0.42, 0.42)
    kit.rod(pole, '#5b3b28', [0, -0.08, -0.08], [0, 0.42, 0.42], 0.018); kit.rod(tip, '#5b3b28', [0, 0, 0], [0, 0.34, 0.3], 0.012)
    const cord = kit.live(pitch); kit.rod(cord, '#ffffff', [0, 0, 0], [0, 1, 0], 0.011)
    const sei = kit.live(pitch)
    kit.ball(sei, '#4a5f66', 0.52, 0, 0.03, 0, 0.17, 0.15); kit.ball(sei, '#e4ecec', 0.47, 0.02, -0.05, 0, 0.13, 0.135); kit.cut(sei, '#3d5158', [[-0.42, 0], [-0.74, 0.24], [-0.66, 0], [-0.74, -0.22]], 0.04); kit.cut(sei, '#3d5158', [[-0.2, 0.14], [0.2, 0.17], [-0.12, 0.32]], 0.03); for (const s of [-1, 1]) { kit.ball(sei, '#ffffff', 0.045, 0.36, 0.06, s * 0.1); kit.ball(sei, '#22202b', 0.024, 0.375, 0.065, s * 0.135) }
    const weight = kit.live(pitch, -0.1, 1.75, 0); kit.sign(weight, '22.7 KG', 0.42, 0, 0, 0, { bg: '#fff6df', font: bold })
    const hookAt = new T.Vector3(), tipAt = new T.Vector3(), upright = new T.Vector3(0, 1, 0)
    const line = (x: number, y: number, z: number) => { pitch.updateMatrixWorld(true); tip.localToWorld(tipAt.set(0, 0.34, 0.3)); pitch.worldToLocal(tipAt); hookAt.set(x, y, z).sub(tipAt); cord.position.copy(tipAt); cord.scale.set(1, Math.max(0.01, hookAt.length()), 1); cord.quaternion.setFromUnitVectors(upright, hookAt.normalize()) }
    secret('bigfish', pitch, {
      seconds: 9,
      cues: [[0.9, () => sound.glide(900, 300, { dur: 0.25, type: 'triangle' })], ...[1.2, 1.5, 1.8, 2.1, 2.4].map((s): [number, () => void] => [s, () => sound.note(88, { voice: 'wood', dur: 0.05, vol: 0.12 })]), [2.2, () => sound.tune('55 57', { bpm: 300, voice: 'wood' })], [3.2, () => sound.tune('57 59', { bpm: 300, voice: 'wood' })], [3.8, () => sound.glide(200, 500, { dur: 1.2, type: 'sawtooth', vol: 0.05 })], [5, () => { sound.glide(400, 1200, { dur: 0.3 }); splash(over(pitch, -1.45, -0.4, 0.7), 46, 3.4) }], [5.95, () => { sound.note(38, { voice: 'wood', dur: 0.3, vol: 0.3 }); sound.hiss({ from: 700, to: 200, dur: 0.3, vol: 0.2 }) }], [6.5, () => sound.tune('60 64 67 72:3', { bpm: 280, voice: 'brass', vol: 0.09 })]],
      play(t) {
        const bite = ramp(t, 0.9, 1.3) * (1 - ramp(t, 5, 5.2)), drag = ramp(t, 1.1, 2.3) * 0.42 * (1 - ramp(t, 4.4, 5)), fall = ramp(t, 5.75, 6) * (1 - ramp(t, 8.3, 8.8)), tug = Math.sin(t * 13) * 0.035 * bite
        team.forEach((p, i) => {
          const on = i === 0 ? 1 : t > 0 ? hold(t, 1.7 + i * 0.75, 1.9 + i * 0.75, 8.5, 8.9) : 0, run = ramp(t, 1.8 + i * 0.75, 2.5 + i * 0.75)
          seen(p.g, on, 1.4); p.g.position.set((i === 0 ? 0 : lerp(2.1, i * 0.34, run)) - drag - tug + 0.3 * fall + 0.12 * i * fall, 0.07 * fall, 0.03 * i)
          p.g.rotation.set(-0.22 * bite - 1.35 * fall, -Math.PI / 2, 0); p.walk(t * 16, i && run > 0 && run < 1 ? 0.8 : 0)
          p.armL.rotation.x = p.armR.rotation.x = i && run < 0.8 ? 0 : -1.35 - 1.2 * fall; p.legL.rotation.x = -0.3 * bite - 0.5 * fall; p.legR.rotation.x = 0.35 * bite - 0.9 * fall
        })
        tip.rotation.x = 1.15 * bite + 0.1 * Math.sin(t * 25) * bite; pole.rotation.x = 0.25 * bite + (t > 0 ? 0 : 0)
        const fly = part(t, 5, 5.9), hx = -1.45 + 0.12 * Math.sin(t * 5) * bite, hz = 0.7 + 0.2 * Math.cos(t * 4) * bite
        sei.visible = t > 5 && t < 8.85; sei.position.set(lerp(-1.45, 0.42, fly), lerp(-0.45, 0.42, fly) + 1.5 * hop(fly, 0, 1), lerp(0.7, 0.12, fly)); sei.rotation.set(0, Math.PI * 0.05, (1 - fly) * 1.2 - 0.6 * hop(fly, 0.3, 1) + 0.16 * Math.sin(t * 24) * hold(t, 5.9, 6, 7.2, 7.8)); sei.scale.setScalar(1.15 * (1 - ramp(t, 8.5, 8.8)) + 0.01)
        cord.visible = t < 5.1 || t > 8.7
        line(hx, -0.45, hz)
        seen(weight, t > 0 ? pop(part(t, 6.4, 6.8)) * (1 - ramp(t, 8.4, 8.7)) : 0)
      },
      idle(t) { tip.rotation.x = 0.25 * Math.max(0, Math.sin(t * 1.4)) + 0.12 * Math.max(0, Math.sin(t * 9)) * Math.max(0, Math.sin(t * 0.7)); line(-1.45, -0.45, 0.7) },
      focus: 0.162, look: [-0.35, 2.6, 0.2], photo: 6.9,
    })
    kit.box(salt, '#4d8f8b', 0.26, 0.2, 0.2, 2.9, G, 2.0)

    // ---------- the town ----------
    const centre = yard(-5.1, -3.8, -5.3, -11.4, FACE, 1.2)
    const town = kit.live(centre, -5.1, G, -3.8)
    kit.area(centre, '#c9c4b8', [[-7.1, -5.1], [-3.3, -5.1], [-3.2, -2.6], [-7, -2.55]], { y: G - 0.04, h: 0.06, soft: false })
    const blocks = ([[-1.45, 0.75, 0.75, 0.75, 0.6, '#e9d9a8'], [-0.5, 0.8, 0.8, 0.6, 0.55, '#d98f6c'], [0.5, 0.8, 0.8, 0.85, 0.55, '#a9c3c9'], [1.45, 0.7, 0.6, 0.65, 0.6, '#f1ead8'], [-1.5, -0.35, 0.7, 1.05, 0.6, '#c7d3b4'], [1.45, -0.35, 0.7, 1.15, 0.6, '#e3b9a0'], [-0.5, -0.95, 0.9, 1.2, 0.55, '#dfe3e0'], [0.55, -0.95, 0.75, 1.55, 0.55, '#b9c7d6']] as const).map(([x, z, w, h, d, c]) => { const g = kit.live(town, x, 0, z); kit.block(g, c, w, h, d, 0, 0, { roof: '#7b7f86', lit: 0.6 }); return g })
    // The cathedral of 1956, with its tower standing by itself, and the town hall clock.
    const church = kit.live(town, -0.35, 0, -0.1); kit.house(church, '#efe6d2', 0, 0, { w: 0.62, d: 0.95, h: 0.5, roof: '#6d7a6e', chimney: false, pitch: 0.7 }); kit.box(church, '#e4dac4', 0.24, 1.35, 0.24, 0.62, 0, 0.2); for (let i = 0; i < 4; i++) kit.box(church, '#7c6a58', 0.26, 0.05, 0.14, 0.62, 0.7 + i * 0.13, 0.2); kit.cone(church, '#5f8f7c', 0.2, 0.25, 0.62, 1.35, 0.2, 4).rotation.y = Math.PI / 4
    const built = [...blocks, church]
    const ruins = kit.live(town); for (let i = 0; i < 9; i++) { const x = -1.5 + (i % 3) * 1.4 + 0.3 * dice(i, 1), z = -0.9 + Math.floor(i / 3) * 0.8 + 0.2 * dice(i, 2); kit.box(ruins, '#8d5f4e', 0.16, 0.55 + 0.3 * dice(i, 3), 0.16, x, 0, z); kit.box(ruins, '#5c5450', 0.6, 0.07, 0.5, x, 0, z) }
    const swedish = [[-1.4, 0.75], [-0.35, 0.8], [0.7, 0.8], [1.6, 0.7]].map(([x, z], i) => { const g = kit.live(town, x, 0, z); kit.house(g, ['#b8432f', '#d9a441', '#b8432f', '#7d9b6a'][i], 0, 0, { w: 0.62, d: 0.7, h: 0.5, roof: '#4c5058' }); return g })
    const banner = kit.live(town, 0, 0, 1.45); kit.flag(banner, 0, 0, 0, { h: 1.15, field: '#2a6bb0', edge: '#f7c93e', cross: '#f7c93e' })
    const builders = [0, 1, 2, 3].map((i) => { const p = kit.person(town, 0, 0, 0, { coat: ['#3f6d8f', '#8a5a4a', '#5f7d4f', '#a0793b'][i], hair: i % 2 ? '#c9a05a' : '#5a4030', size: 1.45 }); return p }), planks = builders.map((p, i) => { const g = kit.live(p.g, 0, 0.42, 0.09); if (i < 3) kit.box(g, '#d9b27a', 0.75, 0.045, 0.1).rotation.y = 0.25; return g })
    const pillars = [0, 1, 2, 3, 4].map((i) => { const g = kit.live(town, -1.8 + i * 0.9, 0, -0.2); kit.mesh(g, new T.CylinderGeometry(0.3, 0.07, 4, 12, 1, true).translate(0, 2, 0), new T.MeshBasicMaterial({ color: ['#ff5fa2', '#5fe0c0', '#ffd24a', '#6fa8ff', '#c77dff'][i], transparent: true, opacity: 0.4, depthWrite: false, side: T.DoubleSide })); return g })
    const year = kit.live(town, 0, 2.7, 0.6); kit.sign(year, '2024', 0.6, 0, 0, 0, { bg: '#241d45', ink: '#ffd24a', font: bold })
    act('town', town, {
      seconds: 12, solo: true, // the town is gone for most of it
      cues: [[0.3, () => sound.glide(420, 300, { dur: 1.2, vol: 0.05, type: 'triangle' })], [1, () => sound.note(36, { voice: 'organ', dur: 2.6, vol: 0.12 })], ...[1.4, 2, 2.6].map((s, i): [number, () => void] => [s, () => sparks.burst(over(town, -1.2 + i * 1.2, 0.5, 0), { n: 16, colors: ['#5c5450', '#8a827c', '#b3aca5'], up: 1.5, gravity: -0.3, speed: 0.4, life: 1.8, size: 0.12, spread: 0.4 })]), ...[4.3, 4.6, 4.9, 5.2].map((s, i): [number, () => void] => [s, () => sound.note(60 + i * 2, { voice: 'wood', dur: 0.2, vol: 0.16 })]), ...built.map((_, i): [number, () => void] => [6.5 + i * 0.28, () => sound.note([55, 57, 60, 62, 64, 67, 69, 72, 79][i], { voice: i === 8 ? 'bell' : 'wood', dur: i === 8 ? 1.6 : 0.2, vol: 0.14 })]), [9.6, () => sound.tune('67 72 76 79:3', { bpm: 260, voice: 'brass', vol: 0.09 })]],
      play(t) {
        built.forEach((g, i) => { const k = t > 0 ? 1 - ramp(t, 0.9 + (i % 5) * 0.32, 1.7 + (i % 5) * 0.32) + pop(part(t, 6.5 + i * 0.28, 6.95 + i * 0.28)) * (t > 6.4 ? 1 : 0) : 1; g.visible = k > 0.02; g.scale.y = Math.max(0.01, k) })
        ruins.visible = t > 1 && t < 7.4; ruins.scale.y = Math.max(0.01, hold(t, 1, 2, 5.2, 7))
        swedish.forEach((g, i) => seen(g, t > 0 ? pop(part(t, 4.3 + i * 0.3, 4.75 + i * 0.3)) * (1 - ramp(t, 6.4 + i * 0.28, 6.75 + i * 0.28)) : 0))
        seen(banner, t > 0 ? pop(part(t, 3.9, 4.3)) * (1 - ramp(t, 7, 7.4)) : 0)
        builders.forEach((p, i) => { const a = 3 + i * 0.25, s = i % 2 ? 1 : -1, walk = ramp(t, a, a + 1.3), x = lerp(s * 2.7, s * (0.35 + 0.35 * i), walk); seen(p.g, t > 0 ? hold(t, a, a + 0.3, 11, 11.5) : 0, 1.45); p.g.position.set(x, 0.09 * Math.abs(Math.sin(t * 7 + i)) * hold(t, 9.6, 9.8, 10.8, 11), 1.5 + 0.12 * (i % 2)); p.g.rotation.y = lerp(-s * Math.PI / 2, 0, ramp(t, a + 1.2, a + 1.6)); p.walk(t * 11, walk > 0 && walk < 1 ? 0.7 : 0); planks[i].visible = t < 6.6; p.armL.rotation.x = p.armR.rotation.x = i < 3 && t < 6.6 ? -1.7 : 0; p.armR.rotation.z = 2.5 * hold(t, 9.5, 9.8, 10.9, 11.2) + (i === 3 ? 2.5 * hold(t, 4.8, 5.1, 6.2, 6.5) : 0) })
        pillars.forEach((g, i) => { g.visible = t > 9.4 && t < 11.7; g.scale.setScalar(Math.max(0.01, hold(t, 9.4, 9.9, 11.2, 11.7))); g.rotation.z = 0.4 * Math.sin(t * 2.4 + i) })
        seen(year, t > 0 ? pop(part(t, 9.5, 9.9)) * (1 - ramp(t, 11.2, 11.6)) : 0)
      },
      focus: 0.215, look: [0, 2.67, 0.5],
    })
    const paint = ['#c8553d', '#f1ead8', '#d9a441', '#7d9b9a', '#e8e1cf', '#b8432f']
    const home = (x: number, z: number, turn: number, i: number, k = 1) => kit.house(root, paint[i % 6], x, z, { w: 0.58 * k, d: 0.7 * k, h: 0.48 * k, y: G, turn, roof: ['#565b63', '#6b4f48', '#4c5058'][i % 3] })
    for (const [i, [x, z, turn]] of ([[2.5, -9.95, 0], [10.6, -9.3, 0.3], W(-3.75, 0.15), [1.2, 3.8], [-2, 7.7]] as [number, number, number][]).entries()) home(x, z, turn ?? 0.4, i)
    // The rest of the town: streets of wooden houses on the whole headland, and blocks of flats among them.
    {
      const shore = swell(main, -0.42), dry = (x: number, z: number) => { let c = false; for (let i = 0, j = shore.length - 1; i < shore.length; j = i++) { const [a, b] = shore[i], [d, e] = shore[j]; if (b > z !== e > z && x < ((d - a) * (z - b)) / (e - b) + a) c = !c } return c }
      const taken: [number, number, number][] = [[...at(67.2767, 14.3844), 1.95] as [number, number, number], [...at(67.2764, 14.4128), 2.35] as [number, number, number], [-9.75, -11.4, 1.45], [-11.3, -12.05, 0.85], [-3, -14.3, 1], [-5.3, -11.4, 2.75], [-6.2, -13.4, 1.5]]
      const ux = Math.cos(FACE), uz = -Math.sin(FACE), vx = Math.sin(FACE), vz = Math.cos(FACE)
      for (let i = -9; i <= 6; i++) for (let j = -7; j <= 7; j++) {
        const x = -7.5 + ux * i * 0.82 + vx * j * 0.95 + 0.12 * (dice(i, j) - 0.5), z = -9.6 + uz * i * 0.82 + vz * j * 0.95 + 0.12 * (dice(j, i) - 0.5)
        if (z > -5.6 || x > 0.3 || !dry(x, z) || up(x, z) > G + 0.05 || near(x, z, 0.5) || taken.some(([a, b, r]) => Math.hypot(x - a, z - b) < r)) continue
        const n = Math.floor(dice(i, j) * 12)
        if (n === 11) birch(root, x, z, 0.75, G); else if (n > 8) kit.block(root, ['#e9d9a8', '#d9dfe0', '#d9a98a'][n % 3], 0.62, 0.62 + 0.3 * dice(j, 3), 0.42, x, z, { y: G, turn: FACE, roof: '#7b7f86' }); else home(x, z, FACE + (n % 2 ? Math.PI / 2 : 0), n, 0.84)
      }
    }
    // The quay along the harbour, paved all the way.
    kit.path(root, '#bdb8ac', [[-11.3, -12.05], [-10, -12.4], [-8.4, -12.45], [-7.5, -12.85], [-6.6, -13.9], [-6, -14.6]], 0.5, { y: G + 0.012 })
    for (const [x, z] of [[-10.9, -12.25], [-8, -12.6], [-6.9, -13.45], [-6.2, -14.2], [-9.5, -8.75], [-11.6, -8.2], [-5.4, -8.6], [-2.2, -12.3]]) kit.lamp(root, x, z, G, 0.5)
    // The terminal, on the town's side of the runway.
    { const g = kit.group(root, -10.6, G, -5.15); g.rotation.y = 0.31; kit.box(g, '#dfe4e6', 1.3, 0.26, 0.4); kit.box(g, kit.window, 1.22, 0.11, 0.41, 0, 0.08, 0); kit.box(g, '#5f6b76', 1.36, 0.05, 0.48, 0, 0.26, 0); kit.box(g, '#eef1f1', 0.15, 0.7, 0.15, 0.85, 0, 0); kit.box(g, kit.window, 0.24, 0.13, 0.24, 0.85, 0.7, 0) }
    // Villages and farms: Fauske, Rognan, Løding, Ørnes and the rest. Each has a barn, a field and an opinion about the weather.
    for (const [i, [x, z, t]] of ([[14.2, -5.8, 0.4], [14.7, -5.1, 0.2], [13.6, -6.5, 0.1], [11.7, 7.3, 0.4], [13.4, 6.9, -0.3], [12, 6.2, 0.2], [13.4, 7.7, 1.2], [7, -10.5, 0.4], [-3.9, 8.8, 0.3], [-1.7, 21.4, 0.1], [3.6, 21.4, 0.1]] as [number, number, number][]).entries()) home(x, z, t, i + 2, 0.72)
    for (const [x, z, t, c] of [[3.7, 3.5, 0.2, '#c6cf74'], [12.6, -9.1, 0.3, '#b9c766'], [6.4, 19.4, 0.2, '#c6cf74'], [-1.4, 25.6, 0.1, '#b9c766'], [3.2, -19.8, 0.1, '#c6cf74']] as [number, number, number, string][]) {
      const g = kit.group(root, x, G, z); g.rotation.y = t; kit.box(g, c, 1.15, 0.02, 0.75, 0, 0, 0.1)
      kit.house(g, '#b8432f', -0.35, -0.5, { w: 0.42, d: 0.66, h: 0.36, turn: Math.PI / 2, roof: '#565b63', chimney: false }); kit.house(g, '#f1ead8', 0.42, -0.5, { w: 0.36, d: 0.42, h: 0.34, roof: '#6b4f48' })
      for (let k = 0; k < 4; k++) kit.ball(g, '#f4f4ee', 0.07, -0.4 + k * 0.26, 0.07, 0.1 + 0.16 * (k % 2))
    }
    // The harbour lies on the north side, behind a breakwater.
    { const [x0, z0] = at(67.2856, 14.362), tip: P2 = [-12.3, -13.5]; for (let i = 0; i <= 12; i++) { const k = i / 12, x = lerp(x0 + 0.1, tip[0], k), z = lerp(z0 + 0.2, tip[1], k); kit.ball(root, i % 2 ? '#8a8c90' : '#9b9da1', 0.24 + 0.06 * dice(i, 3), x + 0.08 * dice(i, 1), 0.08, z, 0.2) } kit.disk(root, '#e4573d', 0.1, 0.42, tip[0], 0.24, tip[1], 0.08); kit.ball(root, kit.glow('#7dffb0', '#e8fff2'), 0.08, tip[0], 0.72, tip[1]) }
    for (const [x, z, c, turn] of [[-10.2, -13.1, '#e4573d', 0.2], [-7.4, -13.4, '#f2c230', 2.9], [-8.6, -13.8, '#ffffff', 0.4]] as const) kit.boat(root, x, z, { color: c, len: 0.72, turn })

    // ---------- the Nordland railway ----------
    const track = kit.path(root, '#7d6a58', RAIL, 0.2, { y: G + 0.025 }).curve
    const CAR = 0.7 / track.getLength() // from one carriage to the next
    const train = [0, 1, 2].map((i) => { const g = kit.live(root); kit.box(g, i ? '#c9ced2' : '#b5342a', 0.62, 0.26, 0.24, 0, 0.05, 0); kit.box(g, kit.window, 0.5, 0.09, 0.25, 0, 0.17, 0); kit.box(g, '#4a4f58', 0.6, 0.03, 0.2, 0, 0.31, 0); return g })

    kit.house(root, '#e3b9a0', -2.72, -14.38, { w: 0.5, d: 1, h: 0.42, y: G, turn: 1.3, roof: '#565b63', chimney: false }) // the station, the end of the line

    // ---------- the football ground ----------
    const park = yard(-3.52, 0.14, ...at(67.2767, 14.3844), FACE, 1.15)
    const ground = kit.live(park, -3.52, G, 0.14)
    kit.box(ground, '#4fa548', 1.9, 0.05, 1); for (let i = 0; i < 4; i++) kit.box(ground, '#5cb553', 0.24, 0.055, 1, -0.72 + i * 0.48); kit.box(ground, '#ffffff', 0.025, 0.06, 1); kit.ring(ground, '#ffffff', 0.17, 0.012, 0, 0.055, 0).rotation.x = Math.PI / 2
    for (const s of [-1, 1]) { kit.rod(ground, '#ffffff', [s * 0.9, 0, -0.17], [s * 0.9, 0.24, -0.17], 0.016); kit.rod(ground, '#ffffff', [s * 0.9, 0, 0.17], [s * 0.9, 0.24, 0.17], 0.016); kit.rod(ground, '#ffffff', [s * 0.9, 0.24, -0.17], [s * 0.9, 0.24, 0.17], 0.016) }
    for (let i = 0; i < 3; i++) kit.box(ground, i % 2 ? '#e8c62e' : '#d9dcdc', 1.95, 0.16 + i * 0.16, 0.2, 0, 0, -0.62 - i * 0.2)
    for (const s of [-1, 1]) for (const z of [-1.2, 0.55]) { kit.rod(ground, '#8b93a0', [s * 1.08, 0, z], [s * 1.08, 1.25, z], 0.022); kit.box(ground, kit.glow('#fffbe0', '#f4f4ea', 1.6), 0.24, 0.13, 0.05, s * 1.08, 1.22, z) }
    const fans = [0, 1, 2, 3].map((k) => { const g = kit.live(ground); for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) { if ((i + r) % 2 !== k % 2) continue; const x = (k < 2 ? -1 : 1) * (0.14 + i * 0.22), y = 0.16 + r * 0.16, z = -0.62 - r * 0.2; kit.lathe(g, '#f7d117', [[0, 0], [0.085, 0], [0.06, 0.2], [0, 0.22]], x, y, z, 8); kit.ball(g, '#f0c09a', 0.055, x, y + 0.25, z); kit.ball(g, i % 2 ? '#22202b' : '#f7d117', 0.057, x, y + 0.275, z - 0.01, 0.045) } return g })
    const board = kit.live(ground, 0, 0.75, -1.22); for (const s of [-0.7, 0.7]) kit.rod(board, '#8b93a0', [s, -0.7, -0.04], [s, 0.1, -0.04], 0.03); kit.box(board, '#22262f', 1.9, 0.56, 0.06, 0, -0.02, -0.04); kit.sign(board, 'GLIMT 6–1 ROMA', 0.24, 0, 0.26, 0.005, { bg: '#22262f', ink: '#ffe14a', font: '800 80px system-ui, sans-serif' })
    const plaque = Array.from({ length: 10 }, (_, i) => { const g = kit.live(board, -0.8 + (i % 5) * 0.4, 0.13 + Math.floor(i / 5) * 0.26, 0.03); kit.ball(g, ['#b9b48f', '#a8a37c', '#c7c29c'][i % 3], 0.25, 0, 0, 0, 0.17, 0.035); return g })
    const giant = kit.live(ground), leader = kit.person(ground, 0, 0.05, 0.1, { coat: '#f7d117', trousers: '#22202b', hat: '#f7d117', size: 1.25, turn: Math.PI })
    kit.box(giant, '#f7d117', 0.13, 1.5, 0.09); kit.box(giant, '#f7d117', 0.19, 0.5, 0.1, 0, 1.42, 0); for (let i = 0; i < 6; i++) kit.box(giant, i % 2 ? '#ffffff' : '#bfe8f5', 0.17, 0.065, 0.17, 0, 1.46 + i * 0.075, -0.13)
    const twig = kit.live(leader.armR, 0.03, -0.15, 0); kit.box(twig, '#f7d117', 0.03, 0.26, 0.03, 0, -0.24, 0); kit.box(twig, '#ffffff', 0.03, 0.08, 0.06, 0, -0.24, 0.03)
    const scrub = (t: number) => part(t, 4, 6.2)
    secret('toothbrush', ground, {
      seconds: 9.5,
      cues: [[0.5, () => sound.note(84, { voice: 'wood', dur: 0.1, vol: 0.15 })], [0.75, () => sound.note(84, { voice: 'wood', dur: 0.1, vol: 0.15 })], ...[1.9, 2.4, 2.9, 3.4].map((s, i): [number, () => void] => [s, () => sound.tune(i % 2 ? '64 60' : '60 64', { bpm: 300, voice: 'brass', vol: 0.08 })]), ...Array.from({ length: 8 }, (_, i): [number, () => void] => [4 + i * 0.27, () => { sound.hiss({ from: i % 2 ? 3000 : 1800, to: i % 2 ? 1800 : 3000, dur: 0.22, vol: 0.12 }); sparks.burst(over(board, -0.75 + i * 0.21, 0.35, 0.15), { n: 9, colors: ['#ffffff', '#e4fbff'], up: 0.8, speed: 0.6, size: 0.06, gravity: 2 }) }]), [6.5, () => { sound.tune('60 64 67 72:3', { bpm: 280, voice: 'brass' }); sparks.burst(over(ground, 0, 1.3, -0.7), { n: 50, colors: ['#ffe14a', '#22202b', '#ffffff'], up: 2.4, speed: 1.6 }) }]],
      play(t) {
        const on = t > 0
        seen(leader.g, on ? hold(t, 0.15, 0.45, 8.9, 9.3) : 0, 1.25); const beat = Math.sin((t - 1.9) * TAU) * hold(t, 1.8, 2, 3.7, 3.9)
        leader.armR.rotation.z = 2.5 * hold(t, 0.4, 0.6, 8.6, 8.9) + 0.5 * beat; leader.armL.rotation.z = -2.5 * hold(t, 6.4, 6.6, 8.6, 8.9); leader.g.position.y = 0.05 + 0.16 * Math.abs(Math.sin(t * 8)) * hold(t, 6.4, 6.6, 8.4, 8.7)
        // The big brush: leaning, conducting, scrubbing, leaning.
        const lift = hold(t, 1.1, 1.8, 8.3, 9), work = hold(t, 3.7, 4, 6.2, 6.6), s = scrub(t)
        giant.position.set(lerp(lerp(1.22, 1.22 * ramp(t, 6.2, 6.7), lift), lerp(-0.72, 0.72, s), work) + (0.12 * Math.sin(t * 24)) * work, lerp(lerp(0, 0.75, lift), 0.0 - 0.55 * 0, work) + 0.05 * Math.sin(t * 5) * lift, lerp(lerp(0.0, -0.1, lift), -0.86, work)); giant.rotation.z = lerp(0.16, 0, lift) - 0.55 * beat * (1 - work) - 0.1 * Math.sin(t * 24) * work
        giant.position.y = lerp(giant.position.y, -0.55, work)
        fans.forEach((g, i) => { const mine = i < 2 ? Math.max(0, beat) : Math.max(0, -beat); g.position.y = 0.2 * mine + 0.24 * Math.abs(Math.sin(t * 8 + (i % 2) * 1.5)) * hold(t, 6.4, 6.6, 8.6, 9) })
        plaque.forEach((g, i) => seen(g, on ? 1 - ramp(t, 4.05 + (i % 5) * 0.44, 4.3 + (i % 5) * 0.44) * (1 - ramp(t, 9, 9.4)) : 1))
      },
      idle: (t) => { giant.rotation.z = 0.16 + 0.05 * Math.sin(t * 1.6); fans.forEach((g, i) => (g.position.y = 0.05 * Math.max(0, Math.sin(t * 2.2 + i * 1.6)))) },
      focus: 0.159, look: [0, 2.39, -0.5], photo: 7.4,
    })

    // ---------- the runway: 07/25, and the new one to the south of it ----------
    const field = yard(-7.1, 1, ...at(67.2692, 14.3653), 0.31, 1.2)
    const strip = kit.live(field, -7.1, G, 1)
    const old = kit.live(strip, -2.45, 0, 0); kit.box(old, '#5b6069', 4.9, 0.03, 0.56, 2.45); for (let i = 0; i < 9; i++) kit.box(old, '#ffffff', 0.26, 0.035, 0.05, 0.45 + i * 0.5)
    const fresh = kit.live(strip, -1.9, 0, 1.5); kit.box(fresh, '#3f444e', 4, 0.03, 0.42, 2); for (let i = 0; i < 8; i++) kit.box(fresh, '#ffd24a', 0.24, 0.035, 0.05, 0.3 + i * 0.48)
    const roll = kit.live(strip); { const c = kit.disk(roll, '#5b6069', 0.2, 0.56, 0, 0, -0.28, 0.2, 18); c.rotation.x = Math.PI / 2; for (const z of [-0.285, 0.285]) kit.ring(roll, '#d9dcdc', 0.11, 0.02, 0, 0, z); kit.box(roll, '#ffffff', 0.05, 0.02, 0.05, 0, 0.19, 0) }
    const movers = [0, 1].map((i) => kit.person(strip, 0, 0, 0, { coat: '#ff8a2b', trousers: '#33405a', hat: '#f2c230', size: 1.3, turn: -Math.PI / 2 }))
    const homes = Array.from({ length: 7 }, (_, i) => { const g = kit.live(strip, 1.95 - i * 0.66, 0, 0.02 + 0.1 * (i % 2)), c = ['#e4735a', '#f2c65a', '#7fb7c4', '#f4eddc', '#9dbb6e', '#d98fb0', '#c98a5a'][i]; if (i % 3 === 2) { birch(g, -0.12, 0, 0.95, 0); birch(g, 0.15, 0.1, 0.75, 0) } else kit.house(g, c, 0, 0, { w: 0.46, d: 0.5, h: 0.42 + 0.3 * (i % 2), floors: 1 + (i % 2), roof: '#565b63' }); return g })
    const jet = kit.live(strip); { kit.ball(jet, '#ffffff', 0.4, 0, 0.17, 0, 0.1, 0.1); kit.box(jet, '#d9dfe3', 0.16, 0.025, 0.95, 0, 0.14, 0); kit.cut(jet, '#2f6fb0', [[-0.24, 0.2], [-0.4, 0.2], [-0.44, 0.46], [-0.34, 0.46]], 0.03); kit.box(jet, '#d9dfe3', 0.1, 0.02, 0.36, -0.34, 0.2, 0); kit.box(jet, '#33405a', 0.08, 0.05, 0.12, 0.28, 0.2, 0); for (const s of [-1, 1]) kit.ball(jet, '#8b93a0', 0.08, 0.04, 0.09, s * 0.24, 0.04, 0.04) }
    secret('carpet', strip, {
      seconds: 10,
      cues: [[0.2, () => sound.glide(110, 330, { dur: 1.6, type: 'sawtooth', vol: 0.05 })], [2, () => sound.tune('67 67', { bpm: 300, voice: 'wood' })], ...homes.map((_, i): [number, () => void] => [2.75 + i * 0.4, () => sound.note(60 + [0, 2, 4, 7, 9, 12, 14][i], { voice: 'wood', dur: 0.2, vol: 0.15 })]), [2.3, () => sound.hiss({ from: 300, to: 500, dur: 3, vol: 0.12 })], [5.9, () => sound.note(40, { voice: 'wood', dur: 0.3, vol: 0.25 })], [6.1, () => sound.hiss({ from: 500, to: 1200, dur: 1.1, vol: 0.12 })], [7.6, () => { sound.hiss({ from: 3000, to: 900, dur: 0.3, vol: 0.12 }); sound.tune('72 76 79:2', { bpm: 300, voice: 'glass' }) }]],
      play(t) {
        const back = ramp(t, 9.3, 9.9), r = part(t, 2.2, 5.5), edge = lerp(2.45, -2.45, r)
        // Away goes the plane, up come the rolls, and the plane needs somewhere to land.
        const k = part(t, 0.2, 1.4) ** 2, circle = part(t, 1.4, 7.6), land = part(t, 7.6, 8.8)
        if (t <= 0 || t > 9.6) jet.position.set(-1.9, 0.03, 0), (jet.rotation.y = 0), (jet.rotation.z = 0)
        else if (t < 1.4) jet.position.set(lerp(-1.9, 1.5, k), 0.03 + 0.5 * k * k, 0), (jet.rotation.y = 0), (jet.rotation.z = 0.25 * k)
        else if (t < 7.6) { const a = circle * (Math.PI * 1.0) * 3 - Math.PI / 2, w = 1 - circle * 0; jet.position.set(1.5 + Math.cos(a) * 1.7 * w, lerp(0.53, 1.9, hold(circle, 0, 0.3, 0.72, 1)) - 0.45 * ramp(circle, 0.85, 1), lerp(1.6, 0.0, 0) + Math.sin(a) * 1.6 - 0.0 - 1.7 * ramp(circle, 0.6, 1) * 1 - (1 - circle) * 0); jet.rotation.y = -(a + Math.PI / 2); jet.rotation.z = 0.12 * (1 - circle) }
        else jet.position.set(lerp(1.5, -1.3, 1 - (1 - land) ** 2), 0.05 + 0.02 * (1 - land), 1.5), (jet.rotation.y = Math.PI), (jet.rotation.z = 0)
        jet.visible = !(t > 9.1 && t < 9.6)
        old.scale.x = Math.max(0.001, t > 0 ? Math.max(1 - r, back) : 1); old.visible = r < 1 || back > 0
        const fall = part(t, 5.5, 6), lay = part(t, 6.1, 7.4), size = 0.5 + 0.75 * (t < 6 ? r : 1 - lay * 0.8)
        roll.visible = t > 2.2 && t < 7.4; roll.scale.set(size, size, 1); roll.position.set(t < 5.5 ? edge : lerp(lerp(-2.45, -1.9, fall), 2.1, lay), 0.2 * size + 0.7 * hop(fall, 0, 1), 1.5 * fall); roll.rotation.z = t < 6 ? 14 * r : 14 - 14 * lay
        fresh.visible = lay > 0 && back < 1; fresh.scale.x = Math.max(0.001, lay * (1 - back))
        movers.forEach((p, i) => { seen(p.g, t > 0 ? hold(t, 1.6, 1.9, 8.9, 9.3) : 0, 1.3); p.g.position.set(t < 5.5 ? edge + 0.36 : lerp(-2.0, -2.35, fall), 0, (i ? 0.17 : -0.17) + 0.45 * fall); p.g.rotation.y = lerp(-Math.PI / 2, Math.PI / 2, ramp(t, 5.7, 6)); p.walk(t * 10, t > 2.2 && t < 5.5 ? 0.6 : 0); p.armL.rotation.x = p.armR.rotation.x = -1.4 * hold(t, 2, 2.2, 5.6, 5.9); p.armR.rotation.z = 2.5 * hold(t, 6.4, 6.7, 8.6, 9) })
        homes.forEach((g, i) => seen(g, t > 0 ? pop(part(t, 2.75 + i * 0.4, 3.15 + i * 0.4)) * (1 - ramp(t, 9, 9.4)) : 0))
      },
      focus: 0.266, look: [0.6, 1.9, 0.45], photo: 6.9,
    })

    // ---------- the Aviation Museum ----------
    const hangar = yard(-8.7, -1.15, ...at(67.2764, 14.4128), FACE, 1.15)
    const hall = kit.live(hangar, -8.7, G, -1.15)
    kit.area(hangar, '#bdbab0', [[-10.3, -0.6], [-8.7, -0.75], [-7.1, -0.5], [-7.2, 0.25], [-10.1, 0.25]], { y: G - 0.04, h: 0.055, soft: false })
    for (const s of [1, -1]) { const blade: P2[] = [[0.2, -0.17], [0.7, -0.36], [1.35, -0.42], [1.68, -0.2], [1.62, 0.1], [1.1, 0.2], [0.2, 0.17]], out = blade.map(([a, b]): P2 => [a * s, b * s]), w = kit.group(hall); w.rotation.y = 0.1; kit.area(w, '#dfe4e6', out, { h: 0.5 }); kit.area(w, kit.window, out.map(([a, b]): P2 => [a * 1.006, b * 1.03]), { y: 0.2, h: 0.1 }); kit.area(w, '#8fa3b0', out.map(([a, b]): P2 => [a * 1.02, b * 1.06]), { y: 0.5, h: 0.07 }); kit.area(w, '#e4573d', out.map(([a, b]): P2 => [s * (1.22 + (Math.abs(a) - 1.22) * (Math.abs(a) > 1.3 ? 1 : 0.02)), b * 1.0]), { y: 0.57, h: 0.012, soft: false }) }
    kit.disk(hall, '#eef1f1', 0.44, 0.75, 0, 0, 0, 0.4); kit.disk(hall, kit.window, 0.46, 0.16, 0, 0.75, 0, 0.48); kit.disk(hall, '#e4573d', 0.5, 0.07, 0, 0.91, 0, 0.46); kit.cone(hall, '#e4573d', 0.34, 0.3, 0, 0.98, 0, 16)
    const spy = u2(kit, hall), crew = [0, 1].map((i) => { const p = kit.person(hall, 0, 0, 0, { coat: i ? '#51607a' : '#6f7a5b', trousers: i ? '#33405a' : '#4d553f', hat: i ? '#33405a' : '#4d553f', size: 1.35 }); return p })
    const wand = kit.live(crew[0].armR, 0.03, -0.17, 0); kit.box(wand, '#ff8a2b', 0.16, 0.02, 0.24, 0.05, -0.02, 0.05)
    const dial = kit.live(hall, 0.25, 2.05, 0.2); { const f = kit.disk(dial, '#e2b04a', 0.36, 0.05, 0, 0, 0, 0.36); f.rotation.x = Math.PI / 2; const w = kit.disk(dial, '#ffffff', 0.31, 0.06, 0, 0, 0, 0.31); w.rotation.x = Math.PI / 2 }
    const hands = [0.24, 0.17].map((l) => { const h = kit.live(dial, 0, 0, 0.075); kit.box(h, '#22202b', 0.035, l, 0.015); return h })
    const guest = kit.gull(hall, 0, 0, 0, 1.9)
    act('museum', hall, {
      seconds: 11,
      cues: [[0.4, () => sound.tune('67 72', { bpm: 260, voice: 'wood' })], ...Array.from({ length: 7 }, (_, i): [number, () => void] => [1.6 + i * 0.32, () => sound.note(i % 2 ? 84 : 79, { voice: 'wood', dur: 0.05, vol: 0.1 })]), [4.1, () => sound.tune('60:2 59:3', { bpm: 180, voice: 'brass', vol: 0.05 })], [4.9, () => { sound.glide(900, 600, { dur: 0.25, type: 'sawtooth', vol: 0.05 }); sound.glide(900, 600, { dur: 0.25, delay: 0.35, type: 'sawtooth', vol: 0.05 }) }], [7.4, () => sound.glide(500, 160, { dur: 1.6, type: 'triangle', vol: 0.07 })], [9.1, () => sound.tune('60 64 67 72:3', { bpm: 280, voice: 'brass', vol: 0.09 })]],
      play(t) {
        const on = t > 0, come = part(t, 7.3, 9)
        spy.visible = !on || t < 0.3 || t > 7.3
        spy.position.set(on && t > 0.4 ? lerp(4.6, 0.55, 1 - (1 - come) ** 2) : 0.55, 0.02 + 1.5 * (1 - ramp(come, 0, 0.62)) * (on && t > 0.4 ? 1 : 0), 0.95); spy.rotation.y = Math.PI; spy.rotation.z = on && t > 0.4 ? -0.12 * (1 - come) : 0
        seen(dial, on ? hold(t, 1.2, 1.5, 4, 4.3) : 0); hands[0].rotation.z = -t * 9; hands[1].rotation.z = -t * 0.9
        crew.forEach((p, i) => { seen(p.g, on ? hold(t, 0.2 + i * 0.15, 0.5 + i * 0.15, 10.3, 10.7) : 0, 1.35); p.g.position.set(-1.35 + i * 0.5, 0.12 * Math.abs(Math.sin(t * 8 + i)) * hold(t, 9.1, 9.3, 10.1, 10.3), 0.85 + 0.12 * i); p.g.rotation.y = lerp(1.1, 0.15, hold(t, 4, 4.3, 5.2, 5.5)); p.head.rotation.x = -0.35 * hold(t, 0.8, 1.1, 3.8, 4.1); p.head.rotation.y = 0.5 * Math.sin(t * 2.4 + i) * hold(t, 1, 1.3, 3.8, 4.1) })
        const shrug = hold(t, 4.1, 4.4, 5.2, 5.5), cheer = hold(t, 9.1, 9.3, 10, 10.3)
        crew[0].armR.rotation.z = 2.4 * hold(t, 0.6, 0.9, 3.4, 3.8) + 0.4 * Math.sin(t * 8) * hold(t, 0.8, 1, 3.2, 3.5) + 1.2 * shrug + 2.5 * cheer; crew[0].armL.rotation.z = -1.2 * shrug - 2.5 * cheer; crew[1].armR.rotation.x = -1.6 * hold(t, 1.4, 1.7, 3.8, 4); crew[1].armL.rotation.z = -1.2 * shrug - 2.5 * cheer; crew[1].armR.rotation.z = 1.2 * shrug + 2.5 * cheer
        // What came instead.
        const g = part(t, 4.3, 5.6), off = part(t, 6.9, 7.8)
        guest.visible = on && g > 0 && off < 1; guest.position.set(lerp(3.4, 0.15, 1 - (1 - g) ** 2) - 1.6 * off, 0.14 + 1.5 * (1 - g) ** 1.6 + 2.2 * off * off, 0.95 + 0.6 * off); guest.rotation.y = Math.PI; guest.flap(g < 0.85 || off > 0 ? t * 16 : 0.2); guest.position.x += -0.25 * hold(t, 5.8, 6.4, 7, 7.01)
      },
      focus: 0.187, look: [0.1, 2.59, 0.4],
    })

    // ---------- Kjerringøy ----------
    const north = yard(-8.45, -6.1, 1, -21.6, FACE, 1.2)
    const post = kit.live(north, -8.45, G, -6.1)
    kit.house(post, '#f4efe2', 0.05, -0.55, { w: 1.5, d: 0.8, h: 0.62, roof: '#6b5a50', pitch: 0.32, turn: 0, floors: 1 }); kit.house(post, '#b5432f', -1.2, 0.1, { w: 0.6, d: 0.9, h: 0.48, turn: 0.3, roof: '#5a4a44' }); kit.house(post, '#d9a441', 1.28, -0.2, { w: 0.6, d: 0.75, h: 0.5, turn: -0.25, roof: '#5a4a44' })
    const zahl = kit.person(post, 0, 0, 0, { coat: '#3a4a3c', trousers: '#2e2a30', hair: '#d9d2c4', size: 1.5 }), knut = kit.person(post, 0, 0, 0, { coat: '#8a7a5c', trousers: '#5b4a3c', hair: '#a9743a', size: 1.4 })
    kit.disk(zahl.head, '#22202b', 0.08, 0.13, 0, 0.13, 0); kit.disk(zahl.head, '#22202b', 0.13, 0.02, 0, 0.13, 0); kit.ball(zahl.g, '#d9d2c4', 0.06, 0, 0.36, 0.08, 0.07, 0.03); kit.box(knut.head, '#8a5c2e', 0.09, 0.022, 0.03, 0, 0.035, 0.085)
    const purse = kit.live(post); kit.ball(purse, '#9a6a3c', 0.1, 0, 0, 0, 0.09); kit.disk(purse, '#f5cf5a', 0.06, 0.02, 0, 0.09, 0)
    const books = Array.from({ length: 9 }, (_, i) => { const g = kit.live(post, 0.2 + 0.04 * Math.sin(i * 2.3), 0.13 * i, 0.72); kit.box(g, ['#b5342a', '#2f6f8f', '#d9a441', '#4f7d4a', '#7a4a7d'][i % 5], 0.52, 0.11, 0.36); kit.box(g, '#f7efdc', 0.5, 0.08, 0.37, 0.02, 0.015, 0); g.rotation.y = 0.3 * Math.sin(i * 1.7); return g })
    const medal = kit.live(post); { const d = kit.disk(medal, '#f5c93e', 0.2, 0.05, 0, 0, 0, 0.2); d.rotation.x = Math.PI / 2; const e = kit.disk(medal, '#e2a92f', 0.13, 0.06, 0, 0, 0, 0.13); e.rotation.x = Math.PI / 2; kit.box(medal, '#2f6f8f', 0.09, 0.22, 0.02, 0, 0.18, 0) }
    const cloud = kit.cloud(post, 0.2, 2, 0.7, 0.55, '#6a6f7c'), readers = [0, 1].map((i) => kit.person(post, 0, 0, 0, { coat: i ? '#3f8f86' : '#c86a4a', hair: i ? '#5a4030' : '#e2b45a', size: 1.35 }))
    const openBook = kit.live(readers[1].g, 0, 0.27, 0.17); for (const s of [-1, 1]) kit.box(openBook, '#f7efdc', 0.12, 0.02, 0.16, s * 0.06, 0, 0).rotation.z = s * 0.25
    act('kjerringoy', post, {
      seconds: 12,
      cues: [[1.6, () => sound.tune('88 93 88', { bpm: 480, voice: 'glass', vol: 0.09 })], ...books.map((_, i): [number, () => void] => [3 + i * 0.22, () => sound.note(48 + i * 2, { voice: 'wood', dur: 0.12, vol: 0.16 })]), [5.2, () => sound.tune('67 72 76:3', { bpm: 260, voice: 'brass', vol: 0.09 })], [6.9, () => sound.tune('60:2 56:2 51:4', { bpm: 170, voice: 'organ', vol: 0.12 })], [9.3, () => sound.tune('64:2 67:2 65:4', { bpm: 160, voice: 'wood', vol: 0.1 })]],
      play(t) {
        const on = t > 0
        seen(zahl.g, on ? hold(t, 0.1, 0.4, 3.2, 3.6) : 0, 1.5); zahl.g.position.set(-1, 0, 0.75); zahl.g.rotation.y = 0.9; zahl.armR.rotation.x = -1.3 * hold(t, 1, 1.3, 2, 2.3)
        seen(knut.g, on ? hold(t, 0.1, 0.4, 8, 8.4) : 0, 1.4); const walk = ramp(t, 0.3, 1.1), off = ramp(t, 2.2, 2.9); knut.g.position.set(lerp(lerp(0.7, -0.4, walk), -0.42, off), 0, lerp(0.95, 1.0, walk)); knut.g.rotation.y = lerp(lerp(-1.3, -1, walk), 0.9, off) - 0.9 * hold(t, 5.6, 6, 8, 8.4); knut.walk(t * 11, (walk > 0 && walk < 1) || (off > 0 && off < 1) ? 0.6 : 0)
        knut.armR.rotation.x = -1.2 * hold(t, 1.2, 1.4, 2, 2.3) - (0.9 + 0.35 * Math.sin(t * 20)) * hold(t, 2.9, 3.1, 4.9, 5.1); knut.armL.rotation.z = -2.5 * hold(t, 5.2, 5.5, 6.2, 6.5); knut.armR.rotation.z = 2.5 * hold(t, 5.2, 5.5, 6.2, 6.5)
        purse.visible = t > 1.2 && t < 2.6; purse.position.set(lerp(-0.76, -0.55, part(t, 1.4, 1.9)), 0.44 + 0.3 * hop(t, 1.4, 1.9), 1.02)
        books.forEach((g, i) => { const k = part(t, 3 + i * 0.22, 3.2 + i * 0.22); g.visible = on && k > 0 && t < 11.6; g.position.y = 0.13 * i + 0.8 * (1 - k); g.scale.setScalar(Math.max(0.01, 1 - ramp(t, 11.2, 11.6))) })
        // The medal arrives, and is given away to the wrong man.
        const go = ramp(t, 6.8, 7.9); medal.visible = t > 5.1 && t < 7.9; medal.position.set(lerp(0.2, 2.6, go), 1.45 + 0.5 * (1 - pop(part(t, 5.1, 5.5))) + 1.3 * go, 0.72); medal.rotation.y = 0.5 * Math.sin(t * 4); medal.scale.setScalar(1.25)
        seen(cloud, on ? hold(t, 7, 7.7, 11.2, 11.6) : 0, 0.55); cloud.position.x = 0.2 + 0.06 * Math.sin(t * 1.4)
        readers.forEach((p, i) => { seen(p.g, on ? hold(t, 8.2 + i * 0.3, 8.6 + i * 0.3, 11.2, 11.6) : 0, 1.35); p.g.position.set(i ? 0.72 : -0.45, 0, i ? 0.95 : 1.05); p.g.rotation.y = lerp(i ? -0.9 : 0.9, 0.05, ramp(t, 9.3, 9.8)) - (i ? 0 : 0.9 * ramp(t, 9.5, 10)); p.head.rotation.y = i ? 0 : 0.5 * Math.sin(t * 7) * hold(t, 9, 9.3, 10.6, 11) })
        openBook.visible = t > 9.2; readers[1].armL.rotation.x = readers[1].armR.rotation.x = -1.1 * hold(t, 9, 9.3, 11.2, 11.5); readers[1].head.rotation.x = 0.3 * hold(t, 9.3, 9.6, 11, 11.4)
      },
      focus: 0.168, look: [0, 2.62, 0.4],
    })

    // ---------- Torghatten: a love story, with sunrise ----------
    const south = yard(-6.9, 5.4, -8, 16.2, FACE, 1.2)
    const saga = kit.live(south, -6.9, 0, 5.4)
    kit.area(south, '#4fb0b4', [[-9, 5.4], [-8.2, 4.3], [-6.9, 4], [-5.4, 4.5], [-4.9, 5.4], [-5.4, 6.2], [-6.9, 6.5], [-8.4, 6.3]], { h: 0.02 }); kit.area(south, '#d9d0b8', [[-8.6, 5.4], [-8, 4.5], [-6.9, 4.3], [-5.7, 4.7], [-5.3, 5.4], [-5.7, 6], [-6.9, 6.2], [-8.1, 6]], { h: 0.1 }); kit.area(south, grass, [[-8.4, 5.4], [-7.9, 4.7], [-6.9, 4.5], [-5.9, 4.8], [-5.5, 5.4], [-5.9, 5.85], [-6.9, 6], [-8, 5.85]], { h: 0.2 })
    for (const [x, z] of [[-1.75, 1.5], [2.75, 1.35]]) { kit.disk(south, '#4fb0b4', 0.75, 0.02, x - 6.9, 0, z + 5.4); kit.ball(south, rock, 0.55, x - 6.9, 0.02, z + 5.4, 0.13, 0.4) }
    const hat = kit.live(saga), plug = kit.live(hat, 0, 1.02, 0)
    pierced(kit, hat, { w: 1.05, h: 2, d: 0.27, hole: [0, 1.0, 0.3, 0.42], seed: 5, colors: ['#8aa35f', '#8c908d', '#9b9d9d', '#a9aaa8', '#93a86a'] }); { const b = kit.disk(plug, '#8b8f8d', 0.42, 0.7, 0, 0, -0.35, 0.42, 14); b.rotation.x = Math.PI / 2; b.scale.x = 0.74 }
    kit.lathe(hat, '#8fa865', [[1.75, 0.02], [1.68, 0.12], [1.4, 0.2], [1.05, 0.3], [0.7, 0.42], [0.5, 0.44]], 0, 0, 0, 22).scale.z = 0.52
    const king = kit.live(saga, 0, 0.1, 0); kit.ball(king, '#6f7d56', 0.4, 0, 0.42, 0, 0.45, 0.32); kit.ball(king, '#c49a72', 0.27, 0, 0.98, 0.06, 0.25); kit.ball(king, '#b8805c', 0.1, 0, 0.95, 0.34, 0.09, 0.12); kit.ball(king, '#d9d2c4', 0.26, 0, 0.78, 0.13, 0.22, 0.2); for (const s of [-1, 1]) { kit.ball(king, '#ffffff', 0.05, s * 0.1, 1.05, 0.28); kit.ball(king, '#22202b', 0.028, s * 0.1, 1.05, 0.32) }
    const fists = [-1, 1].map((s) => { const a = kit.live(king, s * 0.33, 0.62, 0.05); kit.rod(a, '#6f7d56', [0, 0, 0], [s * 0.14, -0.34, 0.08], 0.09); kit.ball(a, '#c49a72', 0.11, s * 0.15, -0.38, 0.1); return a })
    const rider = [horseman(kit, saga), horseman(kit, saga, true)], girl = [maiden(kit, saga), maiden(kit, saga, true)]
    const arrow = kit.live(saga); kit.rod(arrow, '#8a5a30', [-0.4, 0, 0], [0.4, 0, 0], 0.024); kit.cone(arrow, '#d9dfe3', 0.06, 0.16, 0.4, 0, 0, 6).rotation.z = -Math.PI / 2; for (const s of [-1, 1]) kit.box(arrow, '#ffffff', 0.16, 0.01, 0.08, -0.34, 0, s * 0.04)
    const sun = kit.live(saga, -0.4, 0, -2.4); kit.ball(sun, kit.lit('#ffcf4a'), 0.62); kit.halo(sun, '#ffb43a', 4, 0, 0, 0, { strength: 0.7, always: true }); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; kit.rod(sun, kit.lit('#ffcf4a'), [Math.cos(a) * 0.76, Math.sin(a) * 0.76, 0], [Math.cos(a) * 1.02, Math.sin(a) * 1.02, 0], 0.045) }
    act('torghatten', saga, {
      seconds: 11,
      cues: [[0.1, () => sound.glide(300, 900, { dur: 0.6 })], ...Array.from({ length: 9 }, (_, i): [number, () => void] => [1 + i * 0.28, () => { sound.note(i % 2 ? 50 : 47, { voice: 'wood', dur: 0.07, vol: 0.18 }); sparks.burst(over(rider[0], -0.3, 0.05, 0), { n: 6, colors: foam, up: 1, speed: 0.6, size: 0.05 }) }]), [3.7, () => sound.glide(200, 340, { dur: 0.6, type: 'sawtooth', vol: 0.05 })], [4.5, () => sound.hiss({ from: 3500, to: 1200, dur: 0.3, vol: 0.16 })], [4.95, () => { sound.note(72, { voice: 'wood', dur: 0.2, vol: 0.25 }); sparks.burst(over(saga, 0.4, 1.45, 1.4), { n: 20, colors: ['#8b8f8d', '#c3b8a6'], up: 1, speed: 1 }) }], [5.8, () => sound.tune('60:1 64:1 67:1 72:3', { bpm: 170, voice: 'organ', vol: 0.12 })], [6.8, () => sound.tune('36:1 31:3', { bpm: 170, voice: 'wood', vol: 0.3 })], [8.05, () => { sound.note(28, { voice: 'organ', dur: 1, vol: 0.25 }); sound.hiss({ from: 400, to: 100, dur: 0.8, vol: 0.25 }); splash(over(saga, 0, 0.1, 0.9), 50, 2.2) }]],
      play(t) {
        const on = t > 0, stone = !on || t > 6.8
        // Running, running, running.
        const g = part(t, 0.7, 3.6), h = part(t, 1, 3.5), gx = lerp(5.4, -1.75, g), hx = lerp(6.9, 2.75, h)
        for (const [i, m] of girl.entries()) { m.visible = i ? stone : !stone && t > 0.5; m.position.set(on && !i ? gx : -1.75, 0.1 + (g < 1 && on ? 0.1 * Math.abs(Math.sin(t * 11)) : 0), 1.5); m.rotation.y = Math.PI; m.rotation.z = on && g < 1 ? -0.14 : 0 }
        for (const [i, m] of rider.entries()) { m.visible = i ? stone : !stone && t > 0.8; m.position.set(on && !i ? hx : 2.75, 0.1 + (h < 1 && on ? 0.16 * Math.abs(Math.sin(t * 9)) : 0), 1.35); m.rotation.y = Math.PI; m.rotation.z = on && h < 1 ? 0.1 * Math.sin(t * 9) : 0.28 * hold(t, 3.5, 3.8, 4.9, 5.2) }
        rider[0].gallop(h > 0 && h < 1 ? t * 13 : 0); rider[0].bow.rotation.z = 0
        const shot = part(t, 4.5, 5.3); arrow.visible = t > 3.8 && t < 5.7; arrow.rotation.set(0, Math.PI, 0); arrow.position.set(lerp(2.35, -1.0, shot) + 0.1 * hold(t, 3.8, 4.4, 4.45, 4.5), 1.42 - 1.2 * part(t, 5.3, 5.7), 1.38)
        // The hat comes off its king, stops the arrow, and lands as a mountain.
        const shrink = ramp(t, 0.1, 0.7), throwUp = ramp(t, 4.1, 4.75), grow = ramp(t, 7.3, 8.05), s = on ? lerp(lerp(1, 0.3, shrink) + 0.24 * throwUp, 1, grow) : 1
        hat.scale.setScalar(s); hat.position.set(lerp(0, 0.75, throwUp) * (1 - grow), (1.16 * shrink + (-0.29) * throwUp) * (1 - grow) + 0.5 * hop(t, 4.1, 4.75) + 0.6 * hop(t, 7.2, 8.05) + 0.06 * Math.sin(t * 4) * hold(t, 5, 5.2, 7, 7.2), lerp(0.02 * shrink, 1.38, throwUp) * (1 - grow)); hat.rotation.set(-0.55 * hold(t, 4.2, 4.7, 7.2, 8), -0.5 * hold(t, 4.2, 4.7, 7.2, 8), 0, 'YXZ')
        plug.visible = t > 0.4 && t < 4.95
        king.visible = t > 0.25 && t < 7.8; king.scale.setScalar(Math.max(0.01, hold(t, 0.25, 0.7, 7.3, 7.8))); fists.forEach((a, i) => { a.rotation.x = -2.4 * hold(t, 3.8, 4.2, 5.4, 5.8); a.rotation.z = (i ? 1 : -1) * 0.5 * hold(t, 5.6, 5.9, 7, 7.3) }); king.rotation.y = 0.7 * hold(t, 0.9, 1.3, 2.6, 3.4) - 0.4 * hold(t, 4.6, 4.9, 5.4, 5.7)
        sun.visible = t > 5.3 && t < 9.9; sun.position.y = lerp(-0.9, 2.95, ramp(t, 5.4, 6.8)) - 4 * ramp(t, 9, 9.9); sun.rotation.z = t * 0.4
      },
      focus: 0.228, look: [0.5, 2.77, 0.8],
    })

    // ---------- Vega: houses for wild ducks ----------
    const skerry = yard(-1.4, 8.6, -17, 13, FACE, 1.25)
    const vega = kit.live(skerry, -1.4, 0, 8.6)
    kit.area(skerry, '#4fb0b4', [[-3.5, 8.8], [-2.6, 7.6], [-1, 7.4], [0.6, 7.8], [0.9, 8.9], [0, 9.9], [-1.6, 10.2], [-3, 9.9]], { h: 0.02 }); kit.area(skerry, '#e3d9bf', [[-3.2, 8.8], [-2.5, 7.9], [-1, 7.7], [0.3, 8], [0.6, 8.9], [-0.2, 9.6], [-1.6, 9.9], [-2.8, 9.6]], { h: 0.09 }); kit.area(skerry, '#a9c06a', [[-2.9, 8.7], [-2.4, 8.1], [-1, 7.95], [0.1, 8.2], [0.3, 8.8], [-0.4, 9.2], [-1.6, 9.35], [-2.6, 9.2]], { h: 0.17 })
    const eHouses = [-0.95, -0.1, 0.8].map((x, i) => { const g = kit.live(vega, x, 0.17, -0.12); kit.cut(g, ['#b9ab93', '#c8553d', '#9fb3ab'][i], [[-0.3, 0], [-0.3, 0.24], [0, 0.45], [0.3, 0.24], [0.3, 0], [0.15, 0], [0.15, 0.2], [-0.15, 0.2], [-0.15, 0]], 0.42); kit.box(g, '#3b332e', 0.32, 0.22, 0.02, 0, 0, -0.17); for (const s of [-1, 1]) { const r = kit.box(g, ['#6f7f4a', '#565b63', '#8a6a4c'][i], 0.42, 0.045, 0.5, s * 0.165, 0.325, 0); r.rotation.z = -s * 0.61 } kit.ball(g, '#c9a95a', 0.14, 0, 0.02, 0.1, 0.05, 0.12); return g })
    const eider = (p: T.Object3D, drake = false, size = 1) => { const g = kit.live(p), body = drake ? '#ffffff' : '#94694a'; g.scale.setScalar(size); kit.ball(g, body, 0.17, 0, 0.1, 0, 0.1, 0.11); kit.ball(g, drake ? '#22202b' : '#7a5238', 0.13, -0.05, 0.08, 0, 0.08, 0.115); kit.ball(g, body, 0.075, 0.15, 0.23, 0); if (drake) kit.ball(g, '#22202b', 0.07, 0.14, 0.27, 0, 0.045); kit.cone(g, drake ? '#e8b53c' : '#5b4a3c', 0.035, 0.1, 0.2, 0.22, 0, 6).rotation.z = -Math.PI / 2; for (const s of [-1, 1]) kit.ball(g, '#1a1820', 0.013, 0.19, 0.25, s * 0.055); return g }
    const duck = eider(vega, false, 1.35), drake = eider(vega, true, 1.35), chicks = [0, 1, 2, 3, 4].map(() => { const g = kit.live(vega); kit.ball(g, '#7a5c42', 0.075, 0, 0.06, 0, 0.055, 0.06); kit.ball(g, '#8f6d4e', 0.05, 0.07, 0.13, 0); kit.cone(g, '#4b3a30', 0.02, 0.05, 0.11, 0.125, 0, 5).rotation.z = -Math.PI / 2; return g })
    const keeper = kit.person(vega, 0, 0, 0, { coat: '#5f86a8', trousers: '#4a4038', hat: '#c8372d', size: 1.45 }), broom = kit.live(keeper.g, 0.02, 0.24, 0.16); kit.rod(broom, '#a98a63', [0, 0.18, 0], [0, -0.18, 0.12], 0.015); kit.cone(broom, '#d9b45a', 0.08, 0.13, 0, -0.27, 0.14, 7)
    const duvet = kit.live(vega, 0.1, 0.25, 0.45); kit.ball(duvet, '#ffffff', 0.95, 0, 0, 0, 0.24, 0.5); for (const [x, z] of [[-0.5, -0.2], [0, -0.22], [0.5, -0.2], [-0.5, 0.2], [0, 0.24], [0.5, 0.2]]) kit.ball(duvet, '#f4f8fb', 0.3, x, 0.12, z, 0.17, 0.24); kit.ball(duvet, '#dfe9f4', 0.32, -1.0, 0.03, 0, 0.17, 0.26)
    const zz = kit.live(vega, -0.7, 1.15, 0.45); kit.sign(zz, 'z z z', 0.26, 0, 0, 0, { bg: '#ffffff', ink: '#51607a', font: bold })
    secret('ducks', vega, {
      seconds: 11,
      cues: [...[0.5, 0.8, 1.1].map((s): [number, () => void] => [s, () => sound.hiss({ from: 2500, to: 1500, dur: 0.18, vol: 0.1 })]), [2.2, () => sound.tune('70 68', { bpm: 280, voice: 'wood' })], [3, () => sound.glide(320, 250, { dur: 0.25, type: 'sawtooth', vol: 0.05 })], [4.3, () => sound.glide(300, 420, { dur: 0.3, type: 'triangle', vol: 0.08 })], ...[5.3, 5.55, 5.8, 6.05, 6.3].map((s, i): [number, () => void] => [s, () => sound.note(84 + i * 2, { voice: 'wood', dur: 0.08, vol: 0.12 })]), [8, () => { sound.glide(200, 620, { dur: 0.4, type: 'sine' }); sparks.burst(over(vega, 0.1, 0.6, 0.45), { n: 34, colors: ['#ffffff', '#e8e0d4'], up: 1.2, gravity: 0.7, speed: 1.1, life: 1.8, size: 0.06 }) }], [8.8, () => sound.tune('67:2 64:2 60:4', { bpm: 170, voice: 'glass', vol: 0.07 })]],
      play(t) {
        const on = t > 0, inn = 0.8
        // One: tidy up. Two: the guest inspects. Three: she moves in, and out again with a family.
        seen(keeper.g, on ? hold(t, 0.1, 0.4, 10.4, 10.8) : 0, 1.45); const hide = ramp(t, 1.6, 2.2), take = ramp(t, 6.9, 7.6), bed = ramp(t, 8, 8.5) * (1 - ramp(t, 10.2, 10.4))
        keeper.g.rotation.order = 'YXZ'; keeper.g.position.set(lerp(lerp(0.3, -1.42, hide), 0.35, take) - 0.95 * bed, 0.17 + 0.12 * bed, 0.42); keeper.g.rotation.set(-1.5 * bed, lerp(lerp(0.9, 0.7, hide), 0.9, take) + (Math.PI / 2 - 0.9) * bed, 0); keeper.walk(t * 11, (hide > 0 && hide < 1) || (take > 0 && take < 1) ? 0.6 : 0); keeper.armR.rotation.x = -1.1 * hold(t, 0.3, 0.5, 1.5, 1.7) - 1.3 * hold(t, 7.4, 7.6, 7.9, 8.1); keeper.armL.rotation.x = keeper.armR.rotation.x; keeper.head.rotation.z = 0
        broom.visible = t > 0 && t < 1.7; broom.rotation.z = 0.5 * Math.sin(t * 17)
        const stops: [number, number, number][] = [[0, 2.6, 1.15], [2.2, -0.85, 0.75], [3, -0.85, 0.4], [3.25, -0.6, 0.65], [3.8, 0.0, 0.55], [4, 0.05, 0.42], [4.2, 0.3, 0.65], [4.7, inn, 0.55], [5, inn, 0.0], [5.3, inn, 0.0], [6, inn - 0.1, 0.75], [7.4, 2.5, 1.1], [11, 2.5, 1.1]]
        let i = 0; while (i < stops.length - 2 && t > stops[i + 1][0]) i++
        const [a, ax, az] = stops[i], [b, bx, bz] = stops[i + 1], k = part(t, a, b); duck.position.set(lerp(ax, bx, k), 0.17 * (1 - part(lerp(ax, bx, k), 1.6, 2.1)) + 0.03 * Math.abs(Math.sin(t * 12)), lerp(az, bz, k)); duck.rotation.set(0.12 * Math.sin(t * 12), Math.atan2(-(bz - az), bx - ax || 0.001), 0); duck.visible = on ? t > 1.5 && t < 7.5 : false
        if (t > 5 && t < 5.35) duck.rotation.y = -Math.PI / 2
        drake.visible = !on || t < 7.6 || t > 10.6; drake.position.set(1.95, 0.02 + 0.02 * Math.sin(t * 3), 0.55); drake.rotation.y = Math.PI * 0.85
        chicks.forEach((g, j) => { const q = part(t, 5.35 + j * 0.22, 7.5 + j * 0.22), x = q < 0.3 ? inn : lerp(inn, 2.6, (q - 0.3) / 0.7), z = q < 0.3 ? lerp(0, 0.75, q / 0.3) : lerp(0.75, 1.1, (q - 0.3) / 0.7); g.visible = q > 0 && q < 1; g.scale.setScalar(1.35); g.position.set(x, 0.17 * (1 - part(x, 1.6, 2.1)) + 0.05 * Math.abs(Math.sin(t * 16 + j)), z); g.rotation.y = q < 0.3 ? -Math.PI / 2 : -0.18 })
        seen(duvet, on ? pop(part(t, 7.9, 8.4)) * (1 - ramp(t, 10.2, 10.6)) : 0); duvet.scale.y *= 1 + 0.12 * Math.sin(t * 3); seen(zz, on ? pop(part(t, 8.9, 9.3)) * (1 - ramp(t, 10, 10.3)) : 0); zz.position.y = 1.15 + 0.06 * Math.sin(t * 3)
        eHouses.forEach((g, j) => (g.rotation.z = 0.06 * boing(t, [2.9, 3.95, 4.95][j], 18, 5)))
      },
      idle: (t) => { drake.position.y = 0.02 + 0.03 * Math.sin(t * 2); drake.rotation.y = Math.PI * 0.85 + 0.3 * Math.sin(t * 0.7) },
      focus: 0.154, look: [0.2, 2.0, 0.3], photo: 9.2,
    })

    // ---------- Træna: a concert in the cave ----------
    const outer = yard(4.1, 8.1, -20, 5.6, FACE, 1.25)
    const isle = kit.live(outer, 4.1, 0, 8.1)
    kit.disk(outer, '#4fb0b4', 2, 0.02, 4.1, 0, 8.3); kit.disk(outer, '#d9d0b8', 1.75, 0.09, 4.1, 0, 8.3); kit.disk(outer, '#8fae5e', 1.6, 0.17, 4.1, 0, 8.3)
    pierced(kit, isle, { w: 1.3, h: 1.95, d: 0.45, hole: [0, 0.78, 0.68, 0.68], back: true, colors: ['#87a55c', '#80857f', '#8c9095', '#9da1a5'], seed: 9 })
    kit.hill(outer, 5.25, 7.7, 0.95, 2.7, { colors: ['#87a55c', '#80857f', '#8c9095', '#9da1a5', '#aeb2b6'], peak: 1.5, rough: 0.25, seed: 7 }); kit.hill(outer, 3, 7.7, 0.8, 1.4, { colors: ['#87a55c', '#80857f', '#8c9095'], peak: 1.4, rough: 0.25, seed: 5 })
    const stage = kit.live(isle, 0, 0.17, 0.5); kit.box(stage, '#6d563f', 1.15, 0.2, 0.55); kit.disk(isle, kit.glow('#ff8a3c', '#4a3f38', 0.7), 0.6, 0.03, 0, 0.75, -0.33, 0.6).rotation.x = Math.PI / 2
    const band = [0, 1].map((i) => kit.person(stage, i ? 0.25 : -0.2, 0.2, 0.02, { coat: i ? '#c77dff' : '#e4573d', trousers: '#22202b', hair: i ? '#e2b45a' : '#22202b', size: 1.35 }))
    kit.ball(band[0].armR, '#22202b', 0.035, 0.03, -0.18, 0.02); { const b = kit.live(band[1].g, 0, 0.24, 0.1); kit.ball(b, '#d98a2b', 0.09, -0.04, 0, 0, 0.075, 0.025); kit.rod(b, '#5b3b28', [0, 0, 0], [0.24, 0.1, 0], 0.014) }
    const crowd = Array.from({ length: 9 }, (_, i) => { const g = mini(isle, ['#e4573d', '#2f8fd0', '#f2c230', '#5b9a63', '#d98fb0'][i % 5], { hat: ['#6d4630', '#e2b45a', '#22202b'][i % 3], size: 1.05 }); for (const s of [-1, 1]) kit.rod(g, '#f0c09a', [s * 0.08, 0.3, 0], [s * 0.14, 0.56, 0], 0.022); return g })
    const cavers = [0, 1].map((i) => { const p = kit.person(isle, 0, 0, 0, { coat: i ? '#a5794c' : '#7a5636', trousers: '#7a5636', skin: '#e0a878', hair: '#3b2a22', size: 1.25 }); kit.ball(p.head, '#3b2a22', 0.07, 0, 0.0, 0.05, 0.06, 0.05); kit.ball(p.g, '#c9a97c', 0.12, 0, 0.32, 0, 0.05, 0.1); return p })
    const beams = ['#ff4fa0', '#4fd0ff', '#ffd24a'].map((c, i) => { const h = kit.halo(isle, c, 2.3, (i - 1) * 0.5, 1, 0.1, { strength: 0.9, always: true }), g = kit.live(isle); g.add(h); return { g, h } })
    kit.halo(isle, '#ff9a4a', 1.2, 0, 0.45, 0.5, { strength: 0.55 })
    secret('cave', isle, {
      seconds: 10, when: 'night', otherwise: 'Only the sea is singing. The concert starts after dark.',
      cues: [...Array.from({ length: 14 }, (_, i): [number, () => void] => [1 + i * 0.5, () => { sound.note([40, 40, 43, 45][i % 4], { voice: 'brass', dur: 0.35, vol: 0.09 }); sound.hiss({ from: 5000, to: 3000, dur: 0.08, vol: 0.08 }) }]), [2, () => sound.tune('64 67 69 71:2 69 67 64:2', { bpm: 240, voice: 'organ', vol: 0.1 })], [4.9, () => sound.note(50, { voice: 'wood', dur: 0.2, vol: 0.25 })], [6, () => sound.tune('76 79 81 83:2 81 79 76:3', { bpm: 240, voice: 'glass', vol: 0.1 })]],
      play(t) {
        const on = t > 0, live = on ? hold(t, 0.4, 0.8, 9.2, 9.7) : 0, beat = Math.abs(Math.sin(t * TAU))
        band.forEach((p, i) => { seen(p.g, on ? hold(t, 0.1, 0.4, 9.4, 9.8) : 0, 1.35); p.g.position.set((i ? 0.25 : -0.2) + (i ? 0.17 : -0.19) * ramp(t, 5.4, 6), 0.2 + 0.05 * beat * live, 0.02); p.g.rotation.y = 0.3 * Math.sin(t * 3 + i * 2); p.head.rotation.x = 0.35 * Math.sin(t * TAU) * live * i })
        band[0].armR.rotation.x = -2.1; band[0].armL.rotation.z = -2.4 * hold(t, 2, 2.3, 8.8, 9.2); band[1].armR.rotation.x = -0.9 + 0.5 * Math.sin(t * 19) * live; band[1].armL.rotation.x = -1
        crowd.forEach((g, i) => { seen(g, on ? hold(t, 0.1 + i * 0.06, 0.5 + i * 0.06, 9.2, 9.7) : 0, 0.95); const side = i % 2 ? 1 : -1; g.position.set(i === 8 ? 0.02 : side * (0.62 + (i >> 1) * 0.02 + 0.36 * ((i >> 1) % 2)), 0.17 + 0.12 * Math.abs(Math.sin(t * TAU / 2 + (i % 3) * 0.5)) * live, i === 8 ? 1.62 : 1.02 + 0.36 * (i >> 2)); g.rotation.y = Math.PI + (i === 8 ? 0 : side * 0.35) + 0.2 * Math.sin(t * 3 + i); g.rotation.z = 0.12 * Math.sin(t * 3 + i * 0.5) })
        // Two of the first tenants look in, and find that they like it.
        cavers.forEach((p, i) => { const s = i ? 1 : -1, peek = ramp(t, 3.6, 4.2), join = ramp(t, 4.8, 5.4); seen(p.g, on ? hold(t, 3.5, 3.8, 9.3, 9.7) : 0, 1.25); p.g.position.set(s * lerp(lerp(1.15, 0.86, peek), 0.12, join), lerp(0.17, 0.37, join) + 0.35 * hop(t, 4.8, 5.4) + 0.16 * Math.abs(Math.sin(t * TAU / 2 + i * 1.5)) * ramp(t, 5.4, 5.6), lerp(0.6, 0.72, join)); p.g.rotation.y = lerp(-s * 1.4, 0, join) + (t > 5.4 ? 0.7 * Math.sin(t * 4 + i * 3) : 0) * hold(t, 5.4, 5.8, 9, 9.3); p.armL.rotation.z = -2.6 * join * (0.75 + 0.25 * Math.sin(t * 12)); p.armR.rotation.z = 2.6 * join * (0.75 + 0.25 * Math.cos(t * 12)) })
        beams.forEach(({ g, h }, i) => { g.visible = live > 0.02; h.material.opacity = 0.85 * live * (0.35 + 0.65 * Math.max(0, Math.sin(t * TAU / 2 + i * 2.1))) })
      },
      focus: 0.154, look: [0, 2.35, 0.5], photo: 7.2,
    })

    // ---------- the coastal express, which calls twice a day ----------
    const ship = kit.live(root, -5.6, 0.05, -18.6); ship.rotation.y = 1.25; { const hull: [number, number][] = [[-1.15, 0.42], [-1.08, 0], [1, 0], [1.45, 0.5], [1.05, 0.46]]; kit.cut(ship, '#22262f', hull, 0.66); kit.box(ship, '#c8372d', 2.1, 0.07, 0.68, -0.05, 0, 0); kit.box(ship, '#ffffff', 2.15, 0.06, 0.7, -0.05, 0.4, 0); kit.box(ship, '#ffffff', 1.15, 0.26, 0.56, -0.5, 0.46, 0); kit.box(ship, kit.window, 1.05, 0.08, 0.57, -0.5, 0.56, 0); kit.box(ship, '#ffffff', 0.85, 0.22, 0.46, -0.5, 0.72, 0); kit.box(ship, kit.window, 0.86, 0.08, 0.4, -0.48, 0.8, 0); kit.disk(ship, '#c8372d', 0.15, 0.34, -0.68, 0.94, 0, 0.13); kit.disk(ship, '#22262f', 0.14, 0.07, -0.68, 1.26, 0, 0.13); kit.box(ship, '#c9a878', 1.15, 0.03, 0.62, 0.62, 0.45, 0) }

    // ---------- the Bodø affair, on Nyholmen across the harbour ----------
    const NY = at(67.29, 14.381), H0 = 0.3
    isle0(NY[0], NY[1], [[-1.5, -0.2], [-0.9, -1.1], [0.4, -1.3], [1.8, -1], [2.5, 0], [1.6, 0.8], [0, 1], [-1.1, 0.7]], H0)
    const quay = kit.group(root, NY[0], 0, NY[1]); quay.rotation.y = FACE
    const swindle = kit.live(quay)
    kit.box(swindle, '#a98a63', 1.7, 0.1, 0.55, 0.35, H0 - 0.06, 0.5)
    kit.house(swindle, '#b5432f', -0.85, -0.2, { w: 0.8, d: 0.9, h: 0.55, y: H0, roof: '#5a4a44', chimney: false })
    kit.lathe(swindle, '#8f9296', [[0.62, 0], [0.6, 0.3], [0.45, 0.32], [0.44, 0.12], [0, 0.12]], 0.35, H0, -0.62, 14); kit.flag(swindle, 0.35, H0 + 0.1, -0.62, { h: 1.2, cross: '#ba1f33' })
    const brig = kit.live(swindle), sails = kit.live(brig)
    kit.cut(brig, '#4a3428', [[-1, 0.42], [-0.9, 0], [0.8, 0], [1.12, 0.46], [0.7, 0.36], [-0.6, 0.36]], 0.6); kit.box(brig, '#e2b04a', 1.75, 0.05, 0.62, -0.05, 0.22, 0); kit.box(brig, '#b98d5c', 1.45, 0.03, 0.52, 0, 0.36, 0); kit.rod(brig, '#6d4a34', [1, 0.42, 0], [1.5, 0.68, 0], 0.025); kit.box(brig, '#22202b', 0.36, 0.035, 0.36, -0.28, 0.365, 0)
    for (const [x, h] of [[-0.72, 1.55], [0.5, 1.8]]) { kit.rod(sails, '#6d4a34', [x, 0.36, -0.12], [x, 0.36 + h, -0.12], 0.03); for (const [y, w] of [[0.62, 0.86], [1.12, 0.64]]) kit.cut(sails, '#f7efdc', [[-w / 2, 0], [w / 2, 0], [w * 0.4, 0.42], [-w * 0.4, 0.42]], 0.03, x + 0.04, 0.36 + y, -0.1).rotation.y = 0.5 }
    const lid = kit.live(brig, -0.46, 0.4, 0); kit.box(lid, '#8a5a34', 0.4, 0.045, 0.42, 0.18, 0, 0)
    const rascal = kit.person(brig, 0.2, 0.39, 0.08, { coat: '#2f6b4a', trousers: '#d9cdb0', hair: '#c9773a', size: 1.4 }), topper = kit.live(rascal.head, 0, 0.12, 0)
    kit.disk(topper, '#22202b', 0.08, 0.16); kit.disk(topper, '#22202b', 0.135, 0.02); kit.box(topper, '#c8372d', 0.165, 0.03, 0.165, 0, 0.025, 0)
    const customs = kit.person(swindle, 0, H0, 0, { coat: '#2f5fa8', trousers: '#f1ead8', hair: '#d9d2c4', size: 1.45 }); kit.ball(customs.head, '#22202b', 0.15, 0, 0.13, 0, 0.055, 0.075); kit.ball(customs.head, '#f5c93e', 0.025, 0, 0.14, 0.075); kit.box(customs.g, '#f5c93e', 0.02, 0.16, 0.02, 0, 0.17, 0.095)
    const dinghy = kit.live(swindle); kit.ball(dinghy, '#8a5a34', 0.42, 0, 0.06, 0, 0.14, 0.2); kit.ball(dinghy, '#5b3b28', 0.34, 0, 0.13, 0, 0.09, 0.15)
    const kegs = Array.from({ length: 6 }, () => { const g = kit.live(swindle); kit.lathe(g, '#b5793f', [[0, 0], [0.1, 0], [0.135, 0.13], [0.1, 0.26], [0, 0.26]], 0, 0, 0, 10); kit.disk(g, '#4a4f58', 0.123, 0.025, 0, 0.06, 0); kit.disk(g, '#4a4f58', 0.123, 0.025, 0, 0.18, 0); return g })
    const kegHome = (i: number): P3 => (i < 3 ? [-0.02 + i * 0.29, H0 + 0.04, 0.42] : i < 5 ? [0.125 + (i - 3) * 0.29, H0 + 0.3, 0.42] : [0.27, H0 + 0.56, 0.42])
    const seized = kit.live(swindle, 0.27, H0 + 0.36, 0.62); kit.sign(seized, 'SEIZED', 0.2, 0, 0, 0, { bg: '#c23b2e', ink: '#ffffff', font: bold })
    const bill = kit.live(swindle); kit.box(bill, '#fff6df', 1.5, 0.5, 0.02, 0, 0, -0.02); kit.sign(bill, 'YOU OWE ME', 0.2, 0, 0.36, 0, { font: bold }); kit.sign(bill, '£18,000', 0.27, 0, 0.13, 0, { ink: '#c23b2e', font: bold })
    const sack = kit.live(swindle); kit.ball(sack, '#c9a878', 0.17, 0, 0.15, 0, 0.16); kit.cone(sack, '#c9a878', 0.09, 0.14, 0, 0.26, 0, 8); kit.sign(sack, '£', 0.13, 0, 0.16, 0.175, { bg: '#c9a878', font: bold })
    secret('swindle', swindle, {
      seconds: 12,
      cues: [[0.5, () => { sound.note(43, { voice: 'wood', dur: 0.2, vol: 0.28 }); sparks.burst(over(seized, 0), { n: 10, colors: ['#c23b2e', '#ffffff'], speed: 0.7, up: 0.7 }) }], [1.2, () => sound.tune('72 76', { bpm: 280, voice: 'wood' })], [2.75, () => sound.glide(600, 180, { dur: 0.35, type: 'triangle', vol: 0.09 })], [3.05, () => sound.note(38, { voice: 'wood', dur: 0.3, vol: 0.3 })], ...[3.4, 3.65, 3.9, 4.15].map((s, i): [number, () => void] => [s, () => sound.note(60 + i * 3, { voice: 'wood', dur: 0.1, vol: 0.18 })]), [4.9, () => sound.hiss({ from: 300, to: 900, dur: 1.3, vol: 0.13 })], [6, () => { sound.glide(300, 700, { dur: 0.25 }); splash(over(dinghy, 0), 20, 1.4) }], [7.9, () => sound.tune('55 55 55 51:3', { bpm: 230, voice: 'brass', vol: 0.09 })], [9.6, () => { sound.tune('91 96 93 98 100', { bpm: 700, voice: 'glass', vol: 0.1 }); sparks.burst(over(rascal.g, 0, 0.45, 0.1), { n: 34, colors: ['#ffd24a', '#e2a92f', '#fff0b0'], up: 1.9, speed: 0.9 }) }], [10.1, () => sound.tune('67 71 74 79:2', { bpm: 300, voice: 'brass', vol: 0.07 })]],
      play(t) {
        const on = t > 0, away = ramp(t, 4.7, 6.3) * (1 - ramp(t, 6.8, 7.8)), ex = 1.95 + 1.6 * away, ez = 0.45 + 1.6 * away
        brig.position.set(ex, 0.03 + 0.02 * Math.sin(t * 2.4), ez); brig.rotation.z = 0.03 * Math.sin(t * 2)
        // Come aboard, officer. Mind the hatch.
        const go = ramp(t, 1.4, 2.2), jump = part(t, 2.2, 2.65), drop = part(t, 2.7, 2.95), back = ramp(t, 6, 7.5), ashore = part(t, 7.5, 7.85), hatch = ex - 0.28
        lid.rotation.z = 1.9 * hold(t, 0.9, 1.2, 2.95, 3.06)
        const stand: P3 = [0.92, H0 + 0.04, 0.72], row: P3 = [lerp(hatch - 0.6, 1.45, back), 0.1, lerp(ez + 0.45, 0.98, back)]
        dinghy.visible = t > 5.95 && t < 10.9; dinghy.position.set(row[0], 0.03 + 0.03 * Math.sin(t * 5), row[2]); dinghy.rotation.set(0, 0.2, 0.08 * Math.sin(t * 5)); dinghy.scale.setScalar(Math.max(0.01, 1 - ramp(t, 10.5, 10.9)))
        const c = customs.g.position
        if (!on || t < 2.2 || t > 11.3) c.set(on && t < 2.2 ? lerp(-0.3, 1.02, go) : -0.3, H0 + 0.04, 0.72)
        else if (t < 5.6) c.set(lerp(1.02, hatch, jump), lerp(H0 + 0.04, 0.4, jump) + 0.45 * hop(jump, 0, 1) - 0.75 * drop, lerp(0.72, ez, jump))
        else if (t < 7.5) { const k = part(t, 5.6, 6); c.set(lerp(hatch, row[0], k), lerp(0.3, row[1], k) + 0.8 * hop(k, 0, 1), lerp(ez, row[2], k)) }
        else c.set(lerp(row[0], stand[0], ashore), lerp(row[1], stand[1], ashore) + 0.35 * hop(ashore, 0, 1), lerp(row[2], stand[2], ashore))
        customs.g.visible = !(t > 2.95 && t < 5.6); customs.g.scale.setScalar(1.45 * Math.max(0.01, on ? 1 - hold(t, 10.9, 11.3, 11.3, 11.7) : 1))
        customs.g.rotation.y = lerp(lerp(0.25, 1.4, hold(t, 1.2, 1.5, 7.6, 8)), 0.95, hold(t, 7.8, 8.1, 10.8, 11.2)); customs.walk(t * 12, go > 0 && go < 1 ? 0.7 : 0)
        const cross = hold(t, 6.1, 6.3, 7.3, 7.5), pay = hold(t, 8.7, 8.95, 9.5, 9.8), shock = hold(t, 7.95, 8.15, 8.55, 8.8)
        customs.armR.rotation.x += -2 * hold(t, 0.1, 0.35, 0.45, 0.8) - 1.5 * pay; customs.armL.rotation.x += -1.5 * pay
        customs.armR.rotation.z = 2.5 * cross + 0.35 * Math.sin(t * 22) * cross + 2.4 * shock; customs.armL.rotation.z = -2.4 * shock; customs.head.rotation.x = 0.35 * hold(t, 9.8, 10.1, 10.8, 11.1)
        seized.scale.setScalar(on ? 1 + 0.35 * hop(t, 0.3, 0.75) : 1); seized.rotation.z = 0.08; seized.visible = !on || t < 3.4 || t > 11.3
        // Everything he can carry, but not quite everything.
        kegs.forEach((g, n) => {
          const i = 5 - n, k = part(t, 3.3 + n * 0.25, 3.8 + n * 0.25), [x, y, z] = kegHome(i), gone = n < 4 && on
          g.visible = true; g.scale.setScalar(gone && t > 10.9 ? Math.max(0.01, 1 - hold(t, 10.9, 11.25, 11.25, 11.6)) : 1)
          if (!gone || t > 11.25) g.position.set(x, y, z), (g.rotation.z = 0)
          else { const slot: P3 = [ex - 0.72 + (n % 2) * 0.27, 0.4 + (n > 1 ? 0.26 : 0) + brig.position.y, ez + 0.14]; g.position.set(lerp(x, slot[0], k), lerp(y, slot[1], k) + 0.7 * hop(k, 0, 1), lerp(z, slot[2], k)); g.rotation.z = -TAU * k }
        })
        // And then he sends a bill.
        rascal.g.rotation.y = -1.1 * hold(t, 0.8, 1.1, 4.4, 4.8) - 0.9 * hold(t, 7.4, 7.8, 10.8, 11.2); rascal.g.position.y = 0.39 + 0.14 * Math.abs(Math.sin(t * 9)) * hold(t, 3.1, 3.2, 4.3, 4.6) + 0.1 * Math.abs(Math.sin(t * 9)) * hold(t, 9.7, 9.9, 10.7, 10.9)
        rascal.armR.rotation.z = 2.6 * hold(t, 0.9, 1.1, 2.1, 2.4) + 0.4 * Math.sin(t * 10) * hold(t, 1, 1.2, 2, 2.3) + 2.6 * hold(t, 4.9, 5.2, 6, 6.4) + 2.7 * hold(t, 9.9, 10.15, 10.8, 11.1); rascal.armL.rotation.z = -2.5 * hold(t, 7.7, 8, 9.2, 9.5)
        topper.position.set(0.16 * hold(t, 9.9, 10.15, 10.8, 11.1), 0.12 + 0.2 * hold(t, 9.9, 10.15, 10.8, 11.1), 0)
        const show = on ? pop(part(t, 7.8, 8.15)) * (1 - ramp(t, 10.6, 10.9)) : 0; bill.visible = show > 0.02; bill.scale.set(1.15, Math.max(0.01, show) * 1.15, 1.15); bill.position.set(ex - 0.2, 1.42, ez + 0.3); bill.rotation.z = -0.04
        const toss = part(t, 9, 9.6); sack.visible = t > 8.75 && t < 10.9; sack.position.set(lerp(stand[0] + 0.15, ex + 0.12, toss), lerp(H0 + 0.45, 0.42, toss) + 0.75 * hop(toss, 0, 1), lerp(0.95, ez + 0.36, toss)); sack.scale.setScalar(1.15 * Math.max(0.01, part(t, 8.75, 8.95)) * (1 - ramp(t, 10.5, 10.85)) + 0.01)
      },
      idle(t) { brig.position.y = 0.03 + 0.025 * Math.sin(t * 1.5); brig.rotation.z = 0.025 * Math.sin(t * 1.2); rascal.armR.rotation.z = 2.6 * Math.max(0, Math.sin(t * 0.9)) ** 3; customs.head.rotation.y = 0.5 * Math.sin(t * 0.8) },
      focus: 0.15, look: [1.35, 2.5, 0.4], photo: 8.5,
    })

    // ---------- Leka: the girl on the ledge ----------
    const rocky = yard(8.6, 1.75, -13.2, 20.8, FACE, 1.2)
    const leka = kit.live(rocky, 8.6, 0, 1.75)
    kit.disk(rocky, '#4fb0b4', 1.85, 0.02, 8.6, 0, 1.85); kit.disk(rocky, '#d9d0b8', 1.62, 0.09, 8.6, 0, 1.85); kit.disk(rocky, '#9ab765', 1.48, 0.2, 8.6, 0, 1.85)
    { // red serpentine rock in three steps; the girl's ledge is the top of the second, at 1.22
      const crag = (x: number, z: number, r: number, top: number, y: number, h: number, c: string, sides = 7) => { kit.disk(leka, c, r, h, x, y, z, top, sides).rotation.y = x * 5 + z; }
      crag(0.6, -0.35, 0.85, 0.66, 0.15, 0.62, '#b9835f', 9); crag(0.62, -0.32, 0.62, 0.52, 0.76, 0.46, '#c4916b', 8); crag(0.62, -0.62, 0.42, 0.26, 1.2, 0.68, '#aa7654'); crag(0.66, -0.64, 0.27, 0.17, 1.86, 0.3, '#c4916b', 6)
      crag(1.2, -0.05, 0.3, 0.12, 0.15, 0.62, '#aa7654', 6); crag(0.05, -0.6, 0.34, 0.14, 0.15, 0.85, '#c4916b', 6); crag(1.15, -0.65, 0.34, 0.16, 0.15, 1, '#b9835f', 6); crag(0.95, 0.28, 0.2, 0.08, 0.15, 0.3, '#c4916b', 5)
      kit.disk(leka, '#9ab765', 0.5, 0.025, 0.62, 1.21, -0.32, 0.5, 8); kit.ball(leka, '#9ab765', 0.2, 0.15, 0.78, 0.05, 0.05, 0.14); kit.ball(leka, '#9ab765', 0.2, 1.08, 0.78, -0.1, 0.05, 0.16)
    }
    kit.house(leka, '#f1ead8', -0.85, -0.45, { w: 0.6, d: 0.65, h: 0.45, y: 0.2, turn: 0.25, roof: '#565b63' })
    const svan = kit.live(leka); svan.scale.setScalar(1.35); kit.lathe(svan, '#ffffff', [[0, 0], [0.13, 0], [0.09, 0.1], [0.055, 0.2], [0, 0.22]], 0, 0.06, 0, 12); kit.box(svan, '#e4573d', 0.13, 0.03, 0.12, 0, 0.17, 0); kit.ball(svan, '#f0c09a', 0.08, 0, 0.32, 0); kit.ball(svan, '#f0cf7a', 0.085, 0, 0.345, -0.015, 0.07); for (const s of [-1, 1]) { kit.ball(svan, '#22202b', 0.012, s * 0.03, 0.325, 0.075); kit.ball(svan, '#f0cf7a', 0.035, s * 0.085, 0.3, -0.01); kit.rod(svan, '#f0c09a', [s * 0.055, 0.23, 0], [s * 0.12, 0.13, 0.03], 0.02); kit.box(svan, '#8a5a34', 0.04, 0.06, 0.06, s * 0.04, 0, 0.01) }
    const hunter = eagle(kit, leka, 1.15), nest = new T.Vector3(0.62, 2.42, -0.6), meadow: P3 = [-0.55, 0.2, 0.75], ledge: P3 = [0.62, 1.22, 0.02]
    const searchers = [0, 1].map((i) => kit.person(leka, 0, 0, 0, { coat: i ? '#51607a' : '#8a4a3a', hair: i ? '#5a4030' : '#d9b36a', size: 1.35 })), doctor = kit.person(leka, 0, 0, 0, { coat: '#f4f4f0', trousers: '#51607a', hair: '#b9b9b9', size: 1.35 }), pad = kit.live(doctor.g, 0, 0.3, 0.16); kit.box(pad, '#c9a878', 0.15, 0.02, 0.19)
    const doubt = kit.live(leka, -0.55, 1.35, 0.95); kit.sign(doubt, ' ? ', 0.44, 0, 0, 0, { bg: '#fff6df', font: bold })
    const swoop = new T.CatmullRomCurve3([nest, new T.Vector3(1.4, 2.9, 0.9), new T.Vector3(0.6, 1.6, 1.7), new T.Vector3(-0.5, 0.92, 0.8), new T.Vector3(-1.5, 1.9, 0.5), new T.Vector3(-0.9, 2.7, 0.9), new T.Vector3(0.3, 2.35, 0.6), new T.Vector3(0.62, 1.95, 0.05)]), ahead = new T.Vector3()
    const perch = () => { hunter.position.copy(nest); hunter.rotation.set(0, -2.3, 0.3, 'YXZ'); hunter.fold(1); hunter.flap(0) }
    const GRAB = 0.43
    secret('eaglechild', leka, {
      seconds: 11,
      cues: [[0.2, () => sound.tune('76 79 76 72', { bpm: 320, voice: 'glass', vol: 0.07 })], [1.9, () => sound.tune('91 88 91 88', { bpm: 480, voice: 'wood', vol: 0.09 })], [2.3, () => sound.hiss({ from: 500, to: 1500, dur: 0.6, vol: 0.14 })], [4.6, () => sound.tune('72:2 67:2 64:3', { bpm: 200, voice: 'glass', vol: 0.06 })], [5.3, () => sound.tune('65 65 69', { bpm: 300, voice: 'wood' })], [7.5, () => sound.tune('60 64 67 72:2', { bpm: 280, voice: 'brass', vol: 0.08 })], [8.6, () => sound.tune('60 63 61:3', { bpm: 220, voice: 'wood', vol: 0.12 })]],
      play(t) {
        const on = t > 0, k = part(t, 0.7, 4.3), home = part(t, 4.4, 5.3)
        if (!on || t > 5.3) perch()
        else if (k <= 0) perch()
        else {
          if (home > 0) { hunter.position.set(lerp(0.62, nest.x, home), lerp(1.95, nest.y, home) + 0.35 * hop(home, 0, 1), lerp(0.05, nest.z, home)); hunter.rotation.set(0, lerp(-0.3, -2.3, home), 0.3 * home, 'YXZ'); hunter.fold(ramp(home, 0.8, 1)); hunter.flap(Math.sin(t * 13) * 0.6 * (1 - ramp(home, 0.8, 1))) }
          else { swoop.getPoint(k, hunter.position); swoop.getPoint(Math.min(1, k + 0.02), ahead).sub(hunter.position); hunter.rotation.set(0, k > 0.95 ? hunter.rotation.y : Math.atan2(-ahead.z, ahead.x), T.MathUtils.clamp(ahead.y * 1.2, -0.45, 0.45), 'YXZ'); hunter.fold(1 - ramp(k, 0, 0.06)); hunter.flap(k > 0.12 && k < 0.36 ? -0.45 : Math.sin(t * 12) * 0.6) }
        }
        // Carried by the dress, set down, and straight to sleep.
        const held = on && k > GRAB && k < 1, asleep = hold(t, 4.6, 5.1, 7, 7.4)
        if (held) svan.position.copy(hunter.position).add(ahead.set(0, -0.78, 0)); else if (!on || k <= GRAB || t > 10.6) svan.position.set(...meadow); else svan.position.set(...ledge)
        svan.position.y += 0.1 * Math.abs(Math.sin(t * 6)) * (on && k <= GRAB ? 1 - ramp(t, 1.7, 1.9) : 0) + 0.12 * Math.abs(Math.sin(t * 8)) * hold(t, 7.5, 7.7, 10, 10.3)
        svan.rotation.set(0, 0.3 * Math.sin(t * 3) * hold(t, 0, 0.3, 1.6, 1.9), held ? 0.3 * Math.sin(t * 7) : 1.45 * asleep); svan.position.y += 0.09 * asleep
        seen(svan, t > 10.3 ? Math.abs(1 - 2 * part(t, 10.35, 10.9)) : 1, 1.35)
        searchers.forEach((p, i) => { const run = ramp(t, 4.7 + i * 0.3, 5.9 + i * 0.3), look = hold(t, 6, 6.4, 10, 10.3); seen(p.g, on ? hold(t, 4.6 + i * 0.3, 4.9 + i * 0.3, 10.2, 10.6) : 0, 1.35); p.g.position.set(lerp(-0.7, 0.32 + i * 0.5, run), 0.2 + 0.12 * Math.abs(Math.sin(t * 8 + i)) * hold(t, 7.4, 7.6, 8.5, 8.8), lerp(0.15, 0.62 + i * 0.1, run)); p.g.rotation.y = lerp(1.4, Math.PI + 0.3 - i * 0.6, ramp(t, 5.8 + i * 0.3, 6.3 + i * 0.3)); p.walk(t * 13, run > 0 && run < 1 ? 0.8 : 0); p.head.rotation.x = -0.5 * look; p.armR.rotation.z = 2.7 * look; p.armL.rotation.z = -2.7 * hold(t, 7.4, 7.6, 8.8, 9.1) })
        seen(doctor.g, on ? hold(t, 7.9, 8.3, 10.2, 10.6) : 0, 1.35); doctor.g.position.set(-0.55, 0.2, 0.95); doctor.g.rotation.y = 0.35; doctor.armL.rotation.x = -1.2; doctor.armR.rotation.x = -1 - 0.2 * Math.sin(t * 18) * hold(t, 8.3, 8.5, 9.2, 9.4); doctor.head.rotation.z = 0.3 * Math.sin(t * 3)
        seen(doubt, on ? pop(part(t, 8.6, 9)) * (1 - ramp(t, 10.1, 10.4)) : 0); doubt.rotation.z = 0.12 * Math.sin(t * 5)
      },
      idle: (t) => { perch(); hunter.flap(Math.max(0, Math.sin(t * 0.9) - 0.88) * 3); svan.position.set(meadow[0], meadow[1] + 0.06 * Math.abs(Math.sin(t * 3)), meadow[2]); svan.rotation.y = 0.8 * Math.sin(t * 0.9) },
      focus: 0.181, look: [0.1, 2.82, 0.2], photo: 3.1,
    })

    // ---------- Sulitjelma: the only ground they did not own ----------
    const high = yard(6.3, -5, 18.6, -4.2, FACE, 1.25)
    const lake = kit.live(high, 6.3, G, -5)
    kit.area(high, '#eef4f7', [[4.9, -5], [5.2, -6.2], [6.3, -6.5], [7.5, -6.1], [7.8, -5], [7.4, -4], [6.3, -3.55], [5.3, -3.9]], { y: G - 0.04, h: 0.1 }); kit.area(high, '#a9d9ea', [[5.2, -5], [5.45, -5.8], [6.3, -6.1], [7.2, -5.7], [7.45, -5], [7.1, -4.3], [6.3, -4], [5.5, -4.3]], { y: G, h: 0.075 })
    kit.house(high, '#8a5a40', 7.55, -6.5, { w: 0.6, d: 0.6, h: 0.75, y: G, roof: '#eef4f7' }); { const x = 6.6, z = -6.75; for (const [a, b] of [[-0.25, -0.2], [0.25, -0.2], [-0.25, 0.2], [0.25, 0.2]]) kit.rod(high, '#5b4636', [x + a, G, z + b], [x + a * 0.3, G + 1.3, z + b * 0.3], 0.035); kit.ring(high, '#33394a', 0.2, 0.03, x, G + 1.4, z) }
    const fence = kit.group(lake, -0.85, 0, 1.5); kit.rod(fence, '#6d563f', [0, 0, 0], [0, 0.6, 0], 0.03); kit.sign(fence, 'COMPANY LAND', 0.2, 0, 0.5, 0.04, { bg: '#f1ead8', font: bold })
    const miners = Array.from({ length: 10 }, (_, i) => { const g = mini(lake, ['#4a4f58', '#5f5346', '#3f4d5c'][i % 3], { hat: '#2e2a30', size: 1.2 }); kit.ball(g, kit.glow('#ffd58a', '#ffe9b0'), 0.03, 0, 0.47, 0.08); return g })
    const speaker = kit.person(lake, 0, 0, 0, { coat: '#6a4a3a', trousers: '#33302f', hat: '#8d2f28', size: 1.4 }), crate = kit.live(lake, 0, 0.075, -0.15); kit.box(crate, '#b08a5c', 0.34, 0.22, 0.3)
    const boss = kit.person(lake, 0, 0, 0, { coat: '#22202b', trousers: '#51504f', hair: '#8a8078', size: 1.45 }); kit.disk(boss.head, '#22202b', 0.075, 0.16, 0, 0.12, 0); kit.disk(boss.head, '#22202b', 0.13, 0.02, 0, 0.12, 0)
    const tags = Array.from({ length: 10 }, () => { const g = kit.live(lake); kit.disk(g, '#6f7782', 0.075, 0.025); return g })
    const red = kit.live(lake, 0, 0.3, -0.45); kit.rod(red, '#8a6a4c', [-0.75, -0.3, 0], [-0.75, 1.6, 0], 0.025); kit.rod(red, '#8a6a4c', [0.75, -0.3, 0], [0.75, 1.6, 0], 0.025); kit.box(red, '#c23b2e', 1.5, 0.48, 0.03, 0, 1.08, 0); kit.sign(red, 'UNION 1907', 0.3, 0, 1.32, 0.025, { bg: '#c23b2e', ink: '#ffe9b0', font: bold })
    secret('strike', lake, {
      seconds: 10.5,
      cues: [...Array.from({ length: 6 }, (_, i): [number, () => void] => [0.4 + i * 0.3, () => sound.hiss({ from: 2200, to: 1200, dur: 0.12, vol: 0.07 })]), [2.7, () => sound.tune('55 60 64:2', { bpm: 240, voice: 'brass', vol: 0.08 })], [4, () => sound.tune('52 51 50', { bpm: 260, voice: 'brass', vol: 0.06 })], ...tags.map((_, i): [number, () => void] => [5 + i * 0.1, () => sound.note(82 + (i % 4), { voice: 'wood', dur: 0.06, vol: 0.12 })]), [6.6, () => sound.tune('60 65 69 72:2 69 72:3', { bpm: 210, voice: 'brass', vol: 0.09 })], [7.9, () => sound.glide(600, 200, { dur: 0.4, type: 'triangle', vol: 0.1 })]],
      play(t) {
        const on = t > 0, vote = hold(t, 6.6, 6.9, 9.2, 9.5)
        miners.forEach((g, i) => { const a = (i / 10) * TAU + 0.3, k = ramp(t, 0.2 + i * 0.09, 2 + i * 0.09), r = lerp(1.75, i % 2 ? 0.86 : 0.7, k); seen(g, on ? hold(t, 0.1 + i * 0.09, 0.4 + i * 0.09, 9.6, 10.1) : 0, 1.2); g.position.set(Math.cos(a) * r * 1.05, 0.075 + 0.05 * Math.abs(Math.sin(t * 9 + i)) * (k < 1 ? 1 : 0) + 0.13 * Math.abs(Math.sin(t * 7 + i)) * vote, 0.05 + Math.sin(a) * r * 0.95); g.rotation.y = Math.atan2(-g.position.x, -0.15 - g.position.z) })
        seen(crate, on ? hold(t, 0.8, 1.1, 9.6, 10) : 0); seen(speaker.g, on ? hold(t, 1.2, 1.6, 9.5, 10) : 0, 1.4); speaker.g.position.set(0, 0.29 + 0.1 * hop(t, 2.2, 2.5), -0.15); speaker.armR.rotation.z = 2.5 * hold(t, 2.5, 2.8, 9, 9.3) + 0.3 * Math.sin(t * 9) * hold(t, 2.6, 2.9, 4.4, 4.8); speaker.armL.rotation.z = -2.5 * vote; speaker.g.rotation.y = 0.4 * Math.sin(t * 1.4)
        // The boss may shout as much as he likes, from the shore.
        const step = part(t, 7.7, 8.3); seen(boss.g, on ? hold(t, 3.4, 3.8, 9.6, 10) : 0, 1.45); boss.g.rotation.order = 'YXZ'; boss.g.position.set(1.15 - 0.25 * ramp(step, 0, 0.6), 0.06 + 0.07 * Math.abs(Math.sin(t * 12)) * hold(t, 3.9, 4.1, 6, 6.3), 1.35 - 0.2 * step); boss.g.rotation.set(-1.3 * ramp(step, 0.4, 1), lerp(-2.3, -0.9, ramp(t, 6.8, 7.5)), 0); boss.armR.rotation.x = -1.6 * hold(t, 3.8, 4, 6, 6.4) + 0.3 * Math.sin(t * 14) * hold(t, 3.9, 4.1, 6, 6.3); boss.armL.rotation.z = -2.3 * ramp(step, 0.3, 0.7); boss.armR.rotation.z = 2.3 * ramp(step, 0.3, 0.7); boss.legL.rotation.x = -1.2 * ramp(step, 0.3, 0.8)
        tags.forEach((g, i) => { const a = (i / 10) * TAU + 0.3, k = part(t, 4.5 + i * 0.1, 5 + i * 0.1); g.visible = k > 0 && t < 9.8; g.position.set(lerp(Math.cos(a) * 0.75, 0.1 * Math.cos(i * 2.4), k), 0.08 + (0.35) * (1 - k) + 0.5 * hop(k, 0, 1) + 0.012 * i * k, lerp(Math.sin(a) * 0.7, 0.42 + 0.08 * Math.sin(i * 2.4), k)); g.rotation.x = 9 * (1 - k) })
        red.visible = t > 6.3 && t < 10; red.scale.set(1, Math.max(0.01, pop(part(t, 6.3, 6.8)) * (1 - ramp(t, 9.5, 9.95))), 1)
      },
      focus: 0.196, look: [0.05, 2.65, 0.2], photo: 7.3,
    })

    // ---------- Svartisen: the laboratory under the ice ----------
    const ice = kit.live(root, -0.6, 0, 10.7); ice.rotation.y = FACE; ice.position.y = up(-0.6, 10.7) - 0.05; ice.scale.setScalar(1.15)
    pierced(kit, ice, { w: 1.15, h: 1.55, d: 0.5, hole: [0, 0.55, 0.56, 0.56], back: true, inside: ['#7cc3df', '#4f9fc4'], seed: 12, colors: ['#8fcfe8', '#a9dcef', '#c6e8f4', '#e6f5fa', '#ffffff'] })
    kit.box(ice, '#d3ebf4', 0.8, 0.09, 1.2, 0, 0, 0.05)
    const squeeze = kit.live(ice, 0, 0.55, -0.4); { const d = kit.disk(squeeze, '#a9dcef', 0.6, 1, 0, 0, 0, 0.6, 16); d.rotation.x = Math.PI / 2; for (let i = 0; i < 5; i++) kit.ball(squeeze, i % 2 ? '#e6f5fa' : '#8fcfe8', 0.17, 0.33 * Math.cos(i * 1.26), 0.33 * Math.sin(i * 1.26), 0.98, 0.15, 0.07) }
    const melters = [0, 1].map((i) => { const p = kit.person(ice, 0, 0, 0, { coat: i ? '#ff8a2b' : '#e4573d', trousers: '#33405a', hat: '#f2c230', size: 1.35 }); kit.ball(p.head, kit.glow('#fff3c0', '#fff8e0'), 0.026, 0, 0.1, 0.085); return p })
    const nozzle = kit.live(melters[0].g, 0.04, 0.27, 0.14); kit.rod(nozzle, '#4a4f58', [0, 0, -0.06], [0, 0, 0.12], 0.026)
    const spout = kit.live(ice); kit.rod(spout, '#ffffff', [0, 0, 0], [0, 0, 1], 0.035)
    const probe = kit.live(melters[1].g, 0, 0.27, 0.17); kit.box(probe, '#f1ead8', 0.17, 0.13, 0.03); kit.box(probe, '#2f8fd0', 0.12, 0.03, 0.035, 0, 0.05, 0)
    const deep = kit.live(ice, 0, 2, 0.3); kit.sign(deep, '200 m OF ICE', 0.27, 0, 0, 0, { bg: '#ffffff', ink: '#1f5f86', font: bold })
    act('svartisen', ice, {
      seconds: 11,
      cues: [...[0.4, 0.7, 1].map((s): [number, () => void] => [s, () => sound.hiss({ from: 2200, to: 1300, dur: 0.12, vol: 0.07 })]), [1.5, () => sound.hiss({ from: 900, to: 2600, dur: 2.4, vol: 0.16 })], ...[1.8, 2.4, 3, 3.6].map((s): [number, () => void] => [s, () => sparks.burst(over(ice, 0, 0.55, 0.5), { n: 14, colors: ['#ffffff', '#d3ebf4', '#a9dcef'], up: 1.2, speed: 0.7, gravity: 0.2, life: 1.1, size: 0.08, spread: 0.3 })]), [5.3, () => sound.tune('84 88', { bpm: 300, voice: 'glass', vol: 0.08 })], [6, () => sound.glide(120, 60, { dur: 1.6, type: 'sawtooth', vol: 0.07 })], [6.7, () => sound.tune('76 79', { bpm: 420, voice: 'wood', vol: 0.12 })], [8.35, () => { sound.note(33, { voice: 'wood', dur: 0.3, vol: 0.3 }); sparks.burst(over(ice, 0, 0.5, 0.75), { n: 22, colors: ['#ffffff', '#c6e8f4'], up: 1.4, speed: 0.9, size: 0.07 }) }], [8.9, () => sound.tune('60 64 67:2', { bpm: 260, voice: 'brass', vol: 0.07 })]],
      play(t) {
        const on = t > 0, melt = ramp(t, 1.6, 4), shut = ramp(t, 5.8, 8.4), full = on ? 1 - melt * (1 - shut) : 1
        // The ice fills the hole, melts back, and then grows out again faster than anybody likes.
        squeeze.scale.set(1, 1, lerp(0.12, 1.02, full)); squeeze.visible = true
        melters.forEach((p, i) => {
          const s = i ? 1 : -1, come = ramp(t, 0.2, 1.3), go = ramp(t, 4.2 + i * 0.2, 5 + i * 0.2), run = ramp(t, 6.8 + i * 0.25, 7.9 + i * 0.2), inn = go * (1 - run)
          seen(p.g, on ? hold(t, 0.1, 0.4, 10.2, 10.7) : 0, 1.35)
          p.g.position.set(lerp(lerp(s * 1.5, s * 0.34, come), s * 0.2, inn) + s * 0.12 * run, 0.05 + 0.03 * inn + 0.14 * Math.abs(Math.sin(t * 8 + i)) * hold(t, 8.8, 9, 9.9, 10.2), lerp(1.35, 0.32, inn) + 0.1 * run)
          p.g.rotation.y = lerp(lerp(-s * 1.4, Math.PI - s * -0.18, ramp(t, 1, 1.4)), i ? -0.7 : 0.5, ramp(t, 5, 5.4)) * (1 - ramp(t, 8, 8.4)); p.walk(t * (run > 0 ? 20 : 11), (come > 0 && come < 1) || (go > 0 && go < 1) || (run > 0 && run < 1) ? 0.8 : 0)
          p.head.rotation.x = -0.4 * hold(t, 5.9, 6.2, 6.7, 6.9); p.armR.rotation.z = 2.6 * hold(t, 8.7, 9, 9.9, 10.2) + 2.2 * hold(t, 6.7, 6.9, 7.8, 8.1); p.armL.rotation.z = -2.2 * hold(t, 6.7, 6.9, 7.8, 8.1)
        })
        const spray = hold(t, 1.5, 1.7, 3.8, 4.1); melters[0].armR.rotation.x = melters[0].armL.rotation.x = -1.35 * hold(t, 1.2, 1.4, 4, 4.3)
        nozzle.visible = t > 0.3 && t < 5; spout.visible = spray > 0.02; spout.position.set(-0.3, 0.42, 1.1); spout.rotation.set(0.12 * Math.sin(t * 9), Math.PI - 0.3 + 0.16 * Math.sin(t * 6), 0); spout.scale.set(Math.max(0.01, spray), Math.max(0.01, spray), Math.max(0.01, spray * lerp(0.7, 1.3, melt)))
        probe.visible = t > 5 && t < 6.9; melters[1].armL.rotation.x = melters[1].armR.rotation.x = -1.2 * hold(t, 4.9, 5.2, 6.5, 6.8)
        seen(deep, on ? pop(part(t, 5.1, 5.5)) * (1 - ramp(t, 7, 7.4)) : 0)
      },
      focus: 0.17, look: [0, 2.2, 0.3], photo: 5.7,
    })

    // ---------- the Seven Sisters: all of them in one day ----------
    const range = kit.live(root)
    const summit = Array.from({ length: 7 }, (_, i) => new T.Vector3(-9.35 + i * 0.4, sisters[i](-9.35 + i * 0.4, 11.7 - i * 0.56), 11.7 - i * 0.56))
    const walker = kit.person(range, 0, 0, 0, { coat: '#e4573d', trousers: '#33405a', hat: '#2f8fd0', size: 1.25 }); kit.ball(walker.g, '#f2c230', 0.08, 0, 0.27, -0.1, 0.1, 0.06)
    const flags = summit.map((v, i) => { const g = kit.live(range, v.x, v.y - 0.03, v.z); g.rotation.y = FACE; kit.rod(g, '#5b3b28', [0, 0, 0], [0, 0.42, 0], 0.014); kit.sign(g, ` ${i + 1} `, 0.2, 0.12, 0.3, 0, { bg: '#f2c230', font: bold }); return g })
    const diploma = kit.live(range, summit[6].x, summit[6].y + 1.15, summit[6].z - 0.1); diploma.rotation.y = FACE; kit.box(diploma, '#e2a92f', 1.12, 0.62, 0.02, 0, -0.31, -0.02); kit.sign(diploma, 'DIPLOMA', 0.22, 0, 0.13, 0, { font: bold }); kit.sign(diploma, '7 / 7', 0.24, 0, -0.13, 0, { ink: '#c23b2e', font: bold })
    const lamp = kit.live(range); kit.ball(lamp, kit.lit('#ffcf4a'), 0.3); kit.halo(lamp, '#ffb43a', 2, 0, 0, 0, { strength: 0.6, always: true })
    const leg = (i: number) => 0.9 + i * 1.05
    act('sisters', range, {
      seconds: 12,
      cues: [...summit.map((v, i): [number, () => void] => [leg(i), () => { sound.note([55, 57, 60, 62, 64, 67, 72][i], { voice: 'wood', dur: 0.2, vol: 0.18 }); sparks.burst(v.clone().setY(v.y + 0.1), { n: 6, colors: ['#9da1a5', '#ffffff'], up: 0.6, speed: 0.5, size: 0.05 }) }]), [7.9, () => sound.tune('67 72 76 79:3', { bpm: 260, voice: 'brass', vol: 0.09 })], [9.6, () => sound.glide(500, 180, { dur: 0.5, type: 'triangle', vol: 0.08 })]],
      play(t) {
        const on = t > 0; let i = 0; while (i < 6 && t > leg(i + 1)) i++
        const a = summit[i], b = summit[Math.min(6, i + 1)], k = ramp(t, leg(i) + 0.4, leg(i) + 1.05), down = ramp(t, 9.5, 9.9)
        seen(walker.g, on ? hold(t, 0.2, 0.7, 11, 11.5) : 0, 1.25); walker.g.position.lerpVectors(a, b, i < 6 ? k : 0); walker.g.position.y += (i < 6 ? 0.45 * hop(k, 0, 1) : 0) - 0.04 + 0.16 * Math.abs(Math.sin(t * 7)) * hold(t, 7.9, 8, 9.2, 9.5) - 0.14 * down
        walker.g.rotation.y = i < 6 ? lerp(2.53, FACE + TAU, 1 - Math.min(1, 4 * k * (1 - k) * 2)) : FACE + TAU; walker.walk(t * 14, i < 6 && k > 0 && k < 1 ? 0.8 : 0)
        // Seven tops are nice. So is sitting down.
        if (down > 0) walker.legL.rotation.x = walker.legR.rotation.x = -1.45 * down
        walker.armL.rotation.z = -2.6 * hold(t, 7.9, 8.1, 9.2, 9.5); walker.armR.rotation.z = 2.6 * hold(t, 7.9, 8.1, 9.2, 9.5)
        flags.forEach((g, j) => seen(g, on ? pop(part(t, leg(j), leg(j) + 0.35)) * (1 - ramp(t, 11.1, 11.5)) : 0))
        seen(diploma, on ? pop(part(t, 7.9, 8.4)) * (1 - ramp(t, 11, 11.4)) : 0)
        const day = part(t, 0.3, 9.4), h = Math.sin(day * Math.PI); lamp.visible = on && day < 1; lamp.position.set(-8.2 + 4.2 * Math.cos(day * Math.PI) * 0.9, 0.1 + 3.1 * h, 12.6 - 2.1 * Math.cos(day * Math.PI) * -0.9)
      },
      focus: 0.2, look: [-8, 2.5, 9.6], photo: 8.8,
    })

    // ---------- Saltfjellet: a circle that will not stand still ----------
    const pass = kit.live(root, 9.2, G, 14.6); pass.rotation.y = Math.PI // so +z is north, and +x is west
    kit.area(root, '#a9ad86', [[6.9, 14.8], [7.6, 13], [9.6, 12.4], [11.4, 13.2], [11.9, 15], [11, 16.8], [9, 17.2], [7.5, 16.4]], { y: G - 0.045, h: 0.055 })
    for (const [x, z, a] of [[7.8, 16.3, 0.13], [11.3, 13.3, 0.16], [8.1, 13, 0.11], [11.2, 16.2, 0.14], [8.8, 17, 0.1]]) kit.ball(root, '#a9aaa8', a, x, G + 0.03, z, a * 0.7)
    { // the visitor centre: people say it looks like a flying saucer
      const g = kit.group(root, 7.7, G, 15.5); kit.disk(g, '#8a6a4c', 0.5, 0.16, 0, 0, 0, 0.62); kit.disk(g, kit.window, 0.6, 0.12, 0, 0.16, 0, 0.6); kit.disk(g, '#5c6a60', 0.76, 0.16, 0, 0.28, 0, 0.34); kit.disk(g, '#5c6a60', 0.34, 0.12, 0, 0.44, 0, 0.1)
    }
    const polar = kit.live(pass); for (let i = 0; i < 13; i++) kit.box(polar, i % 2 ? '#ffffff' : '#e0442f', 0.36, 0.05, 0.13, -2.4 + i * 0.38, 0.01, 0)
    const stone = kit.live(pass, 0.85, 0, 0); kit.cone(stone, '#c9c4b8', 0.36, 0.85, 0, 0, 0, 4).rotation.y = Math.PI / 4; kit.ring(stone, '#e2b04a', 0.14, 0.025, 0, 0.95, 0); kit.rod(stone, '#e2b04a', [0, 0.8, 0], [0, 0.84, 0], 0.03)
    const warden = kit.person(pass, 0, 0, 0, { coat: '#2f6b4a', trousers: '#4a4038', hat: '#c8372d', size: 1.45 })
    const herd = [0, 1].map((i) => reindeer(kit, pass, 0, 0, 0, { size: i ? 0.62 : 0.8 }))
    const midnight = kit.live(pass); kit.ball(midnight, kit.lit('#ffb84a'), 0.42); kit.halo(midnight, '#ff9a3a', 3, 0, 0, 0, { strength: 0.7, always: true })
    const drift = kit.live(pass, 0.1, 2.15, 0.3); drift.rotation.y = FACE - Math.PI; kit.sign(drift, '14.5 m A YEAR', 0.28, 0, 0, 0, { font: bold })
    const jumps = [2.4, 4.4, 6.4], north0 = (t: number, late: number) => jumps.reduce((v, j) => v + 0.42 * ramp(t, j + late, j + late + (late ? 0.8 : 0.3)), 0)
    act('circle', pass, {
      seconds: 12,
      cues: [[0.2, () => sound.tune('79:2 76:2 72:3', { bpm: 170, voice: 'glass', vol: 0.06 })], ...jumps.flatMap((j, i): [number, () => void][] => [[j, () => sound.glide(300 + i * 60, 620 + i * 60, { dur: 0.25, type: 'triangle', vol: 0.09 })], [j + 0.55, () => sound.hiss({ from: 500, to: 260, dur: 0.6, vol: 0.13 })]]), [7.6, () => sound.tune('60 59 58 57:3', { bpm: 230, voice: 'brass', vol: 0.07 })], [9, () => sound.tune('72 76 79:3', { bpm: 230, voice: 'glass', vol: 0.07 })]],
      play(t) {
        const on = t > 0, gone = ramp(t, 10.4, 10.9), back = ramp(t, 11, 11.6), size = t > 0 ? 1 - gone + back : 1, home = t > 10.95
        // The line hops north. The pyramid has to be pushed after it.
        const z = home ? 0 : north0(t, 0), pz = home ? 0 : north0(t, 0.5), push = jumps.some((j) => t > j + 0.5 && t < j + 1.3)
        polar.position.set(0, 0.12 * jumps.reduce((v, j) => v + hop(t, j, j + 0.3), 0), z); polar.scale.set(Math.max(0.01, size), 1, 1)
        stone.position.z = pz; stone.scale.setScalar(Math.max(0.01, size)); stone.rotation.z = push ? 0.05 * Math.sin(t * 22) : 0
        const tired = hold(t, 7.7, 8, 10, 10.3); seen(warden.g, on ? hold(t, 0.4, 0.8, 10.3, 10.8) : 0, 1.45); warden.g.position.set(0.85 - 0.75 * tired, 0, pz - 0.5 + 0.9 * tired); warden.g.rotation.y = 0.6 * hold(t, 0.6, 0.9, 1.9, 2.3) - 0.1 * tired
        warden.walk(t * 12, push ? 0.7 : 0); warden.armL.rotation.x = warden.armR.rotation.x = -1.4 * hold(t, 2.5, 2.8, 7.4, 7.7); warden.g.rotation.x = push ? 0.22 : 0; warden.armR.rotation.z = 2.4 * tired * (0.85 + 0.15 * Math.sin(t * 9)); warden.head.rotation.z = 0.25 * Math.sin(t * 3) * tired
        herd.forEach((g, i) => { const w = ramp(t, 5.6 + i * 0.5, 9.6 + i * 0.4); seen(g, on ? hold(t, 5.4 + i * 0.5, 5.8 + i * 0.5, 9.5 + i * 0.4, 9.9 + i * 0.4) : 0, i ? 0.62 : 0.8); g.position.set(lerp(-2.4, 0.35, w), 0.04 * Math.abs(Math.sin(t * 7 + i)), -0.75 - i * 0.4) })
        // Midnight: the sun comes down, thinks better of it, and goes up again.
        const d = part(t, 0.2, 10.2); midnight.visible = on && d < 1; midnight.position.set(lerp(2.9, -2.9, d), 0.55 + 2.7 * (2 * d - 1) ** 2, -1.7); midnight.scale.setScalar(Math.max(0.01, hold(t, 0.2, 0.6, 9.8, 10.2)))
        seen(drift, on ? pop(part(t, 7.7, 8.1)) * (1 - ramp(t, 10, 10.3)) : 0)
      },
      focus: 0.23, look: [0, 1.7, 0.9], photo: 8.8,
    })

    // ---------- Mo i Rana: the mountain that remembers ----------
    const mo = kit.group(root, 9.6, G, 23.2); mo.rotation.y = FACE; mo.scale.setScalar(1.25)
    for (const [i, [x, z, w, h]] of ([[1.75, 1.35, 0.6, 0.7], [2.58, 1.0, 0.6, 0.95], [2.0, 0.55, 0.6, 0.6]] as const).entries()) kit.block(mo, ['#e9d9a8', '#a9c3c9', '#d98f6c'][i], w, h, 0.5, x, z, { roof: '#7b7f86' })
    for (const [i, [x, z]] of [[-1.7, 1.6], [-2.35, 1.1], [2.95, 0.1]].entries()) kit.house(mo, paint[i + 1], x, z, { w: 0.5, d: 0.6, h: 0.42, roof: '#565b63', turn: 0.2 - i * 0.2 })
    { // the steelworks
      const g = kit.group(mo, -2.4, 0, 0); g.rotation.y = 0.25; for (let i = 0; i < 3; i++) kit.cut(g, i % 2 ? '#7f8a92' : '#8d979e', [[-0.24, 0], [0.24, 0], [0.24, 0.42], [-0.24, 0.66]], 0.8, -0.48 + i * 0.48, 0, 0)
      for (const [x, h] of [[-0.35, 1.5], [0.1, 1.25]]) { kit.disk(g, '#b86b52', 0.09, h, x, 0, -0.55, 0.07, 12); kit.disk(g, '#f1ead8', 0.083, 0.12, x, h - 0.22, -0.55, 0.08, 12) }
      kit.box(g, kit.glow('#ff8a3c', '#5a4a44', 0.9), 0.3, 0.24, 0.02, 0, 0, 0.41)
    }
    // Havmannen, up to his knees in the fjord with his back to the town
    { const g = kit.group(root, 4.3, 0, 23.1), c = '#a7a5a0'; g.rotation.y = -Math.PI / 2; for (const s of [-1, 1]) { kit.box(g, c, 0.1, 0.36, 0.13, s * 0.075, 0, 0); kit.box(g, c, 0.07, 0.36, 0.1, s * 0.185, 0.36, 0) } kit.box(g, c, 0.29, 0.42, 0.17, 0, 0.34, 0); kit.ball(g, c, 0.095, 0, 0.86, 0, 0.11); kit.disk(g, '#8fdbe0', 0.24, 0.02, 0, 0, 0) }
    const vault = kit.live(mo)
    kit.hill(mo, -1.05, -0.75, 1.15, 1.7, { colors: bare, peak: 1.1, rough: 0.28, seed: 4 }); kit.hill(mo, 1.1, -0.8, 1.2, 1.35, { colors: bare, peak: 1.1, rough: 0.28, seed: 9 })
    pierced(kit, vault, { w: 1.7, h: 2.6, d: 0.6, hole: [0, 0.98, 1, 0.98], back: true, inside: ['#8d857c', '#6b645e'], seed: 21, colors: ['#87a55c', '#80857f', '#8c9095', '#9da1a5', '#aeb2b6'] })
    const cell = (c: number, l: number): P3 => [-0.62 + c * 0.31, 0.24 + l * 0.3, 0.32], tray = (p: T.Object3D, c: string) => { kit.box(p, c, 0.26, 0.19, 0.3); kit.box(p, '#ffffff', 0.1, 0.06, 0.01, 0, 0.07, 0.152); return p }
    const wanted: [number, number][] = [[4, 2], [1, 3], [3, 0], [0, 1]]
    for (let l = 0; l < 5; l++) kit.box(vault, '#ef9a3a', 1.62, 0.025, 0.3, 0, 0.21 + l * 0.3, 0.32)
    for (let c = 0; c < 6; c++) kit.box(vault, '#ef9a3a', 0.025, 1.25, 0.3, -0.775 + c * 0.31, 0.2, 0.32)
    const rest = Array.from({ length: 20 }, (_, i): [number, number] => [i % 5, Math.floor(i / 5)]).filter(([c, l]) => !wanted.some(([a, b]) => a === c && b === l)).map(([c, l]) => { const g = kit.live(vault, ...cell(c, l)); tray(g, ['#9fb0ba', '#b4c2ca', '#8b9ca8'][(c * 2 + l) % 3]); return { g, c, l } })
    const incoming = wanted.map((_, i) => tray(kit.live(vault), ['#4f9fc4', '#e4735a', '#6fae6a', '#c78bd0'][i]))
    kit.halo(vault, '#ffd79a', 1.8, 0, 0.9, 0.35, { strength: 0.35 })
    const mast = kit.live(vault, 0, 0, 0.62); kit.box(mast, '#f2c230', 0.05, 1.4, 0.05, 0, 0.12, 0); const fork = kit.live(mast); kit.box(fork, '#33394a', 0.3, 0.04, 0.3, 0, -0.03, 0.02); kit.ball(fork, kit.lit('#7dffb0'), 0.03, 0, -0.06, 0.18)
    const shutter = kit.live(vault, 0, 1.97, 0.97); { const d = kit.disk(shutter, '#6d757d', 1.03, 0.06, 0, -0.99, 0, 1.03, 28); d.rotation.x = Math.PI / 2; d.scale.z = 0.98; for (let i = 0; i < 7; i++) { const y = -0.24 - i * 0.25, w = 2 * Math.sqrt(Math.max(0, 1 - ((y + 0.99) / 1) ** 2)); kit.box(shutter, '#565d65', w, 0.03, 0.02, 0, y, 0.065) } }
    const archivist = kit.person(vault, 0, 0, 0, { coat: '#7a4a7d', trousers: '#33405a', hair: '#d9d2c4', size: 1.4 }); for (const s of [-1, 1]) kit.ring(archivist.head, '#22202b', 0.026, 0.006, s * 0.033, 0.07, 0.085)
    // Something to keep: a book, a newspaper, a radio and a record. The law does not care which.
    const finds = [0, 1, 2, 3].map(() => kit.live(vault))
    kit.box(finds[0], '#b5342a', 0.26, 0.34, 0.08); kit.box(finds[0], '#f7efdc', 0.24, 0.31, 0.085, 0.015, 0.015, 0)
    kit.box(finds[1], '#f4f1e8', 0.3, 0.36, 0.03); for (let i = 0; i < 4; i++) kit.box(finds[1], '#4a4f58', i ? 0.22 : 0.25, i ? 0.018 : 0.05, 0.035, 0, 0.27 - i * 0.07, 0)
    kit.box(finds[2], '#8a5a34', 0.36, 0.24, 0.14); kit.disk(finds[2], '#e8d5a8', 0.08, 0.02, -0.08, 0.12, 0.07, 0.08).rotation.x = Math.PI / 2; kit.ball(finds[2], '#f5cf5a', 0.03, 0.1, 0.12, 0.08); kit.rod(finds[2], '#b9bec4', [0.14, 0.24, 0], [0.24, 0.46, 0], 0.01)
    { const d = kit.disk(finds[3], '#22202b', 0.19, 0.03, 0, 0.19, 0, 0.19); d.rotation.x = Math.PI / 2; const e = kit.disk(finds[3], '#e4573d', 0.07, 0.036, 0, 0.19, 0, 0.07); e.rotation.x = Math.PI / 2 }
    const START = 1.3, EACH = 1.75
    secret('vault', vault, {
      seconds: 12.5,
      cues: [[0.2, () => sound.glide(90, 160, { dur: 0.9, type: 'sawtooth', vol: 0.05 })], ...wanted.flatMap((_, i): [number, () => void][] => [[START + i * EACH + 0.4, () => sound.note(60 + i * 4, { voice: 'wood', dur: 0.12, vol: 0.18 })], [START + i * EACH + 0.6, () => sound.glide(240, 520, { dur: 0.7, type: 'triangle', vol: 0.05 })], [START + i * EACH + 1.6, () => sound.note(48, { voice: 'wood', dur: 0.08, vol: 0.2 })]]), [8.6, () => sound.tune('72 67 74 69 76 71', { bpm: 420, voice: 'wood', vol: 0.11 })], [10, () => sound.tune('67 72 76:2', { bpm: 240, voice: 'glass', vol: 0.09 })], [11, () => sound.glide(160, 80, { dur: 0.9, type: 'sawtooth', vol: 0.05 })]],
      play(t) {
        const on = t > 0, open = on ? hold(t, 0.2, 1.1, 11, 12) : 0
        shutter.scale.set(lerp(1, 0.55, open), lerp(1, 0.04, open), 1); shutter.visible = open < 0.95
        const n = Math.min(3, Math.max(0, Math.floor((t - START) / EACH))), u = t - START - n * EACH, busy = t > START && t < START + 4 * EACH
        const door: P3 = [0, 0.24, 0.68]
        let fx = 0, fy = 0.24
        incoming.forEach((g, i) => {
          const v = t - START - i * EACH, [cx, cy, cz] = cell(...wanted[i]), go = ramp(v, 0.6, 1.35), slot = ramp(v, 1.35, 1.6)
          g.visible = v > 0 && open > 0.02; g.position.set(lerp(door[0], cx, go), lerp(door[1], cy, go), lerp(door[2], cz, slot))
          if (busy && i === n) { const away = ramp(v, 1.6, EACH); fx = lerp(lerp(0, cx, go), 0, away); fy = lerp(lerp(0.24, cy, go), 0.24, away) }
          // Whatever it is, into the box with it.
          const k = part(v, -0.25, 0.4), f = finds[i]; f.visible = on && k > 0 && k < 1; f.position.set(lerp(0.75, 0, k), lerp(0.35, 0.36, k) + 0.75 * hop(k, 0, 1), lerp(1.35, 0.72, k)); f.rotation.set(0, 0, -TAU * k); f.scale.setScalar(1.25 * (1 - 0.55 * ramp(k, 0.6, 1)))
        })
        // No box has a place of its own. Only the machine knows, and it is happy to show off.
        const mix = hold(t, 8.5, 9, 9.6, 10.1), turn = part(t, 8.5, 10.1)
        rest.forEach(({ g, c, l }, i) => { const [x, y, z] = cell(c, l), out = i % 3 === 0 ? mix : 0; g.position.set(x, y, z + 0.2 * out + (out ? 0.05 * Math.sin(turn * 30 + i) : 0)) })
        if (mix > 0) { fx = 0.6 * Math.sin(turn * 14) * mix; fy = lerp(0.24, 0.7 + 0.45 * Math.sin(turn * 21), mix) }
        mast.position.x = fx; fork.position.y = fy
        seen(archivist.g, on ? hold(t, 0.4, 0.8, 11.6, 12.1) : 1, 1.4); archivist.g.position.set(1, 0.02 + 0.1 * Math.abs(Math.sin(t * 8)) * hold(t, 10, 10.1, 10.8, 10.9), 1.3); archivist.g.rotation.y = -0.5 - 0.5 * hold(t, 1, 1.3, 8, 8.4) + 0.45 * hold(t, 9.8, 10.1, 11, 11.3)
        if (t > 12.1) archivist.g.scale.setScalar(1.4 * Math.max(0.01, ramp(t, 12.1, 12.45))), (archivist.g.visible = true)
        archivist.armR.rotation.x = busy ? -1.5 * hop(u, -0.1, 0.5) - (u > EACH - 0.3 ? 1.5 * hop(u - EACH, -0.35, 0.3) : 0) : 0; archivist.armR.rotation.z = 2.5 * hold(t, 9.9, 10.1, 10.8, 11.1); archivist.armL.rotation.z = -1.1 * hold(t, 8.6, 8.9, 9.6, 9.9); archivist.head.rotation.z = 0.25 * hold(t, 8.6, 8.9, 9.6, 9.9)
      },
      idle: (t) => { shutter.visible = true; archivist.head.rotation.y = 0.5 * Math.sin(t * 0.8); shutter.scale.y = 1 - 0.07 * Math.max(0, Math.sin(t * 0.7)) ** 6 },
      focus: 0.2, look: [0.1, 2.2, 0.4], photo: 7.6,
    })

    // ---------- Stormen: a storm with books in it ----------
    {
      const quay = kit.live(root, -9.75, G, -11.5), pale = '#efece2', edge = '#d9d5c8'; quay.rotation.y = FACE; quay.scale.setScalar(1.05)
      kit.box(quay, '#c9c4b8', 2.6, 0.03, 1.7, 0, -0.01, 0.1)
      const slab = (p: T.Object3D, x: number, z: number, w: number, h: number, d: number, n: number) => { kit.box(p, pale, w, h, d, x, 0, z); kit.box(p, edge, w + 0.04, 0.05, d + 0.04, x, h, z); for (let i = 0; i < n; i++) kit.box(p, kit.window, (w / n) * 0.5, h * 0.72, 0.03, x + ((i + 0.5) / n - 0.5) * w, h * 0.12, z + d / 2) }
      // The concert hall to the east, the library to the west, with its big windows on the harbour.
      const music = kit.live(quay); slab(music, -0.85, -0.05, 0.55, 0.75, 0.75, 3); slab(music, -0.45, -0.3, 0.5, 1.4, 0.6, 2); slab(music, -0.12, 0.05, 0.36, 0.95, 0.6, 2)
      const library = kit.live(quay); slab(library, 0.62, 0, 0.85, 0.72, 0.8, 5); slab(library, 0.95, -0.25, 0.4, 0.95, 0.4, 2)
      const folk = ['#e4573d', '#2f8fd0', '#f2c230', '#5b9a63'].map((c, i) => kit.person(quay, 0, 0, 0, { coat: c, hat: i % 2 ? '#24304a' : undefined, hair: '#c9a05a', size: 1.1 }))
      const brolly = folk.slice(0, 3).map((p, i) => { const g = kit.live(p.g, 0.12, 0.3, 0.1); kit.rod(g, '#22202b', [0, 0, 0], [0, 0.34, 0], 0.01); const top = kit.live(g, 0, 0.34, 0); kit.lathe(top, ['#8f1f3a', '#f2c230', '#2f6f8f'][i], [[0.2, -0.09], [0.13, -0.02], [0, 0.02]], 0, 0, 0, 8); return { g, top } })
      const mine = folk.map((p, i) => { const g = kit.live(p.g, 0, 0.27, 0.15); kit.box(g, ['#b5342a', '#2f6f8f', '#d9a441', '#4f7d4a'][i], 0.15, 0.02, 0.11); kit.box(g, '#f7efdc', 0.13, 0.025, 0.1, 0, 0.004, 0); return g })
      const pages = Array.from({ length: 18 }, (_, i) => { const g = kit.live(quay), wings = [-1, 1].map((s) => { const w = kit.live(g); kit.box(w, ['#b5342a', '#2f6f8f', '#d9a441', '#4f7d4a', '#7a4a7d'][i % 5], 0.15, 0.014, 0.19, s * 0.075, 0.012, 0); kit.box(w, '#fffaf0', 0.13, 0.014, 0.17, s * 0.07, 0, 0); return w }); return { g, wings } })
      const streaks = [0, 1, 2, 3, 4].map((i) => { const g = kit.live(quay); kit.box(g, '#ffffff', 0.6 + 0.2 * (i % 2), 0.018, 0.018); return g })
      act('stormen', quay, {
        seconds: 11,
        cues: [[0.1, () => sound.hiss({ from: 300, to: 1500, dur: 2.6, vol: 0.2 })], ...[1.4, 1.8, 2.2].map((s): [number, () => void] => [s, () => sound.glide(500, 900, { dur: 0.15, vol: 0.08 })]), [3.9, () => sound.note(48, { voice: 'wood', vol: 0.2 })], [4.4, () => sound.tune('62:.5 65:.5 69:.5 74 72:.5 69:.5 65 69:.5 72:.5 74:2', { bpm: 170, voice: 'organ', vol: 0.09 })], [5, () => sound.hiss({ from: 900, to: 2400, dur: 2.8, vol: 0.08 })], [9, () => sound.tune('74:.5 77:.5 81', { bpm: 240, voice: 'glass', vol: 0.1 })]],
        play(t) {
          const gale = hold(t, 0.1, 0.8, 3.4, 4.2), read = ramp(t, 8.6, 8.9)
          streaks.forEach((g, i) => { const k = (t * 1.1 + i * 0.23) % 1; g.visible = gale > 0.1; g.position.set(1.9 - 3.8 * k, 0.45 + i * 0.27, 0.9 + 0.12 * (i % 3)); g.scale.x = Math.max(0.01, Math.sin(k * Math.PI) * gale) })
          folk.forEach((p, i) => {
            const s = i % 2 ? 1 : -1, come = ramp(t, 0.3 + i * 0.25, 3 + i * 0.3), enter = part(t, 3.3 + i * 0.3, 3.9 + i * 0.3), out = ramp(t, 8 + i * 0.12, 8.7 + i * 0.12), indoors = enter * (1 - out)
            p.g.visible = t > 0.2 && indoors < 0.98 && t < 10.7
            // Against the wind on the way there, and in no hurry on the way out.
            p.g.position.set(lerp(lerp(-1.7 - i * 0.2, 0.25 + i * 0.12, come), -0.55 + i * 0.42, out), 0.02, lerp(lerp(0.95, 0.3, enter), 0.95, out)); p.g.rotation.set(0.45 * gale, t < 3.4 ? Math.PI / 2 : lerp(Math.PI, 0.15 * s, ramp(t, 7.8, 8)), 0)
            p.walk(t * 10, (come > 0 && come < 1) || (enter > 0 && enter < 1) || (out > 0 && out < 1) ? 0.6 : 0)
            mine[i].visible = read > 0.5; if (read > 0.5) p.armL.rotation.x = p.armR.rotation.x = -1.2
            p.head.rotation.x = 0.35 * read
          })
          brolly.forEach(({ g, top }, i) => { g.visible = t < 3.5; const flip = part(t, 1.4 + i * 0.4, 1.5 + i * 0.4); top.scale.y = lerp(1, -1.6, flip); g.rotation.z = 0.5 * gale + 0.12 * Math.sin(t * 23 + i) * gale })
          // The storm moves indoors: everything on the shelves takes off.
          pages.forEach(({ g, wings }, i) => {
            const a0 = 4.5 + i * 0.1, k = part(t, a0, a0 + 3.4), up = Math.sin(k * Math.PI), a = i * 0.9 + t * 3.2, w = 0.25 + 0.75 * up
            g.visible = k > 0 && k < 1; g.position.set(0.55 + Math.cos(a) * w, 0.6 + 1.7 * up * (0.6 + 0.4 * dice(i, 4)), 0.1 + Math.sin(a) * w * 0.8); g.rotation.y = -a; g.scale.setScalar(1.5)
            wings.forEach((v, j) => (v.rotation.z = (j ? 1 : -1) * 0.7 * Math.sin(t * 17 + i)))
          })
          library.scale.y = 1 + 0.05 * Math.sin(t * 8) * hold(t, 4.4, 4.7, 7.8, 8.2); music.scale.y = 1 + 0.04 * Math.sin(t * 8 + 2) * hold(t, 4.4, 4.7, 7.8, 8.2)
        },
        focus: 0.17, look: [0, 2.3, 0.4], photo: 6.6,
      })
    }

    // ---------- the coast road: the road that is partly a boat ----------
    {
      const lane = kit.live(root, -4.7, 0, 19.4)
      for (const z of [17.75, 21.1]) { kit.box(root, '#8f959b', 0.75, 0.3, 0.42, -3.75, 0.02, z); kit.box(root, '#e2b04a', 0.05, 0.5, 0.05, -4.05, 0.3, z - 0.24) }
      const ferry = kit.live(lane), deck = 0.36
      kit.area(ferry, '#ffffff', [[-0.3, -0.75], [0, -0.95], [0.3, -0.75], [0.3, 0.75], [0, 0.95], [-0.3, 0.75]], { h: 0.3, soft: false }); kit.box(ferry, '#1f6f5b', 0.62, 0.08, 1.45, 0, 0.02, 0); kit.box(ferry, '#5b6069', 0.5, 0.02, 1.5, 0, 0.3, 0)
      for (const s of [-1, 1]) kit.box(ferry, '#ffffff', 0.05, 0.3, 0.95, s * 0.28, 0.3, 0)
      kit.box(ferry, '#ffffff', 0.62, 0.16, 0.6, 0, 0.6, 0); kit.box(ferry, kit.window, 0.63, 0.07, 0.5, 0, 0.65, 0); kit.box(ferry, '#e4573d', 0.14, 0.2, 0.16, 0, 0.76, 0)
      const red = kit.car(lane, '#e4573d'), van = kit.car(lane, '#f1ead8'); kit.box(van, '#f1ead8', 0.42, 0.18, 0.22, -0.03, 0.15, 0); kit.box(van, kit.window, 0.22, 0.07, 0.23, -0.06, 0.21, 0)
      const bike = kit.live(lane); for (const x of [-0.13, 0.13]) kit.ring(bike, '#22202b', 0.09, 0.013, x, 0.09, 0); kit.rod(bike, '#2f8fd0', [-0.13, 0.09, 0], [0.08, 0.22, 0], 0.013); kit.rod(bike, '#2f8fd0', [0.13, 0.09, 0], [0.09, 0.28, 0], 0.013)
      const rider = kit.person(bike, -0.05, 0.1, 0, { coat: '#f2c230', trousers: '#24304a', hat: '#e4573d', size: 0.9, turn: Math.PI / 2 }); rider.armL.rotation.x = rider.armR.rotation.x = -1.1
      // The Arctic Circle, if somebody had gone to the trouble of painting it on the sea.
      const line = kit.live(lane, -0.2, 0, 0); for (let i = 0; i < 11; i++) kit.box(line, i % 2 ? '#ffffff' : '#e0442f', 0.24, 0.035, 0.09, -1.2 + i * 0.24, 0.01, 0)
      const label = kit.live(lane, -0.2, 1.75, 0); label.rotation.y = FACE; kit.sign(label, 'ARCTIC CIRCLE', 0.28, 0, 0, 0, { font: bold })
      const A = -1.5, B = 1.5, wheels = [red, bike, van]
      act('coastroad', lane, {
        seconds: 12,
        cues: [...[0.5, 1, 1.5].map((s): [number, () => void] => [s, () => sound.note(43, { voice: 'wood', dur: 0.12, vol: 0.15 })]), [2.6, () => sound.note(41, { voice: 'brass', dur: 1.2, vol: 0.12 })], [3, () => sound.hiss({ from: 300, to: 600, dur: 4.6, vol: 0.09 })], [5.5, () => { sound.tune('60:.5 64:.5 67:.5 72:2', { bpm: 230, voice: 'brass', vol: 0.09 }); splash(over(lane, 0, 0.1, 0), 26, 1.8) }], [8.4, () => sound.note(41, { voice: 'brass', dur: 0.6, vol: 0.1 })]],
        idle(t) { ferry.position.y = 0.012 * Math.sin(t * 1.6) },
        play(t) {
          const sail = ramp(t, 2.7, 8.2), z = lerp(A, B, t > 11.4 ? 0 : sail), jolt = 0.14 * hop(t, 5.4, 5.9)
          ferry.position.set(0, 0.012 * Math.sin(t * 1.6) * (t > 0 ? 1 : 0) + jolt, z); ferry.visible = t < 11 || t > 11.4
          wheels.forEach((g, i) => {
            const on = ramp(t, 0.2 + i * 0.5, 1.4 + i * 0.5), off = ramp(t, 8.4 + i * 0.5, 9.6 + i * 0.5), slot = 0.45 - i * 0.45
            g.visible = t > 0.15 + i * 0.5 && off < 1; g.scale.setScalar(i === 1 ? 0.95 : 0.8)
            // Down the road, round the corner, aboard; and the same the other way at the far end.
            g.position.set(lerp(1.55 * (1 - on), 1.55, off), lerp(G + 0.03, deck, on) + jolt * 1.4 + (G - deck) * off, z + slot * on * (1 - off)); g.rotation.y = lerp(lerp(Math.PI, 1.5 * Math.PI, ramp(on, 0.7, 1)), TAU, ramp(off, 0, 0.3))
          })
          rider.armL.rotation.z = -2.2 * hold(t, 5.3, 5.6, 6.6, 6.9); rider.armR.rotation.z = -rider.armL.rotation.z
          seen(line, t > 0 ? hold(t, 2.8, 3.4, 9.6, 10.2) : 0); seen(label, t > 0 ? pop(part(t, 5.4, 5.8)) * (1 - ramp(t, 7.9, 8.3)) : 0)
        },
        focus: 0.2, look: [0.3, 1.7, 0], photo: 6,
      })
    }

    // ---------- Fauske: a floor before it was a floor ----------
    {
      const pit = kit.live(root, 13.2, G, -4.35), pinks = ['#f0c4bd', '#fbeee8', '#e8aca6', '#f7dcd4']; pit.rotation.y = FACE; pit.scale.setScalar(1.1)
      kit.area(pit, '#d9cfc6', [[-1.1, -0.75], [0.9, -0.8], [1.15, 0.1], [0.8, 0.75], [-0.9, 0.7], [-1.25, 0]], { y: -0.02, h: 0.035 })
      for (const [i, [x, y, z, w, h, d]] of [[-0.55, 0, -0.55, 0.9, 0.75, 0.4], [0.3, 0, -0.6, 0.75, 1.05, 0.38], [-0.75, 0, -0.15, 0.45, 0.38, 0.4], [0.72, 0, -0.2, 0.35, 0.5, 0.35]].entries()) { kit.box(pit, pinks[i], w, h, d, x, y, z); for (let k = 0; k < 3; k++) kit.box(pit, pinks[(i + k + 1) % 4], w + 0.012, 0.045, d + 0.012, x, y + h * (0.2 + k * 0.27), z).rotation.z = 0.05 }
      const block = kit.live(pit, 0, 0, 0.2); kit.box(block, '#f0c4bd', 0.5, 0.42, 0.36); for (const y of [0.09, 0.22, 0.33]) kit.box(block, y === 0.22 ? '#d98f8c' : '#fff6f1', 0.505, 0.03, 0.365, 0, y, 0)
      const saw = kit.live(pit, 0, 0.42, 0.2); kit.tube(saw, '#4a4f58', [[-0.42, 0, 0], [0, -0.02, 0], [0.42, 0, 0], [0.5, 0.35, 0], [-0.5, 0.35, 0]], 0.014, true)
      const mason = kit.person(pit, 0.62, 0, 0.45, { coat: '#ff8a2b', trousers: '#33405a', hat: '#f2c230', size: 1.15, turn: -0.9 })
      const tiles = Array.from({ length: 15 }, (_, i) => { const g = kit.live(pit); kit.box(g, pinks[(i * 3 + Math.floor(i / 5)) % 4], 0.36, 0.035, 0.36, 0, 0, 0); kit.box(g, pinks[(i + 2) % 4], 0.05, 0.037, 0.34, 0.06, 0, 0).rotation.y = 0.7 * dice(i, 2); return g })
      const flyer = kit.person(pit, 0, 0, 0, { coat: '#2f6f8f', trousers: '#33405a', hair: '#5a4030', size: 1.25 }), bag = kit.live(flyer.g, 0.13, 0, -0.2); kit.box(bag, '#e4573d', 0.13, 0.24, 0.09, 0, 0.03, 0); kit.rod(bag, '#22202b', [0, 0.27, 0], [0, 0.36, 0.07], 0.01)
      const jetty = kit.live(pit); kit.ball(jetty, '#ffffff', 0.34, 0, 0, 0, 0.08, 0.08); kit.box(jetty, '#d9dfe3', 0.13, 0.02, 0.8, 0, -0.02, 0); kit.cut(jetty, '#e4573d', [[-0.2, 0.03], [-0.34, 0.03], [-0.37, 0.24], [-0.29, 0.24]], 0.025)
      const gate = kit.live(pit, 0, 1.45, 0.4); kit.sign(gate, 'OSLO AIRPORT', 0.27, 0, 0, 0, { bg: '#ffd21f', ink: '#22202b', font: bold })
      secret('marble', pit, {
        seconds: 10,
        cues: [[0.3, () => sound.hiss({ from: 2600, to: 3400, dur: 2, vol: 0.1 })], [2.5, () => sound.note(43, { voice: 'wood', vol: 0.22 })], ...tiles.map((_, i): [number, () => void] => [2.8 + i * 0.11, () => sound.note(60 + (i % 5) * 2 + Math.floor(i / 5) * 5, { voice: 'glass', dur: 0.1, vol: 0.08 })]), [4.8, () => sound.tune('76 72:2', { bpm: 150, voice: 'bell', vol: 0.08 })], ...[5.6, 6, 6.4, 6.8].map((s): [number, () => void] => [s, () => sound.note(79, { voice: 'wood', dur: 0.05, vol: 0.1 })]), [6.6, () => sound.glide(160, 420, { dur: 2, type: 'triangle', vol: 0.07 })]],
        idle(t) { saw.position.x = 0.05 * Math.sin(t * 5); mason.head.rotation.x = 0.2 },
        play(t) {
          const cut = ramp(t, 0.2, 2.4), back = ramp(t, 9.3, 9.8), gone = ramp(t, 2.5, 2.9) * (1 - back)
          saw.position.set(0.06 * Math.sin(t * 30) * (t > 0 && t < 2.4 ? 1 : 0), lerp(0.42, 0.1, cut * (1 - back)), 0.2); saw.visible = gone < 0.5
          block.scale.setScalar(Math.max(0.01, 1 - gone)); mason.armR.rotation.z = 2.4 * hold(t, 2.4, 2.7, 3.6, 4); mason.head.rotation.x = t > 0 && t < 9.9 ? 0 : 0.2; mason.head.rotation.y = 0.8 * Math.sin(t * 1.3) * hold(t, 5, 5.4, 8, 8.4)
          // One slab becomes a floor, and the floor becomes an airport.
          tiles.forEach((g, i) => { const k = part(t, 2.7 + i * 0.11, 3.2 + i * 0.11), v = 1 - ramp(t, 8.9, 9.3); g.visible = k > 0 && v > 0.02; g.scale.setScalar(Math.max(0.01, v)); g.position.set(lerp(0, ((i % 5) - 2) * 0.38, k), 0.03 + 0.7 * hop(k, 0, 1), lerp(0.2, 0.2 + Math.floor(i / 5) * 0.38, k)); g.rotation.y = 3 * (1 - k) })
          const walk = part(t, 5, 8.6); flyer.g.visible = walk > 0 && walk < 1; flyer.g.position.set(lerp(-0.95, 0.95, walk), 0.07, 0.62); flyer.g.rotation.y = Math.PI / 2 - 1.2 * hold(t, 6.3, 6.6, 7.3, 7.6); flyer.walk(t * 10, 0.6); flyer.head.rotation.x = 0.5 * hold(t, 6.3, 6.6, 7.3, 7.6)
          const fly = part(t, 5.6, 8.8); jetty.visible = fly > 0 && fly < 1; jetty.position.set(lerp(-1.8, 1.8, fly), 0.95 + 1.5 * fly * fly, -0.25); jetty.rotation.z = 0.3 * fly
          seen(gate, t > 0 ? pop(part(t, 4.6, 5)) * (1 - ramp(t, 8.6, 9)) : 0)
        },
        focus: 0.165, look: [0, 2.2, 0.3], photo: 6.9,
      })
    }

    // ---------- life in general ----------
    const working = ['#e4573d', '#ffffff', '#2f7a6a', '#f2c230'].map((c) => kit.boat(root, 0, 0, { color: c, len: 0.72 }))
    const lorry = kit.car(root, '#2f6fb0'), local = kit.car(root, '#e4573d'); kit.box(lorry, '#f1ead8', 0.34, 0.22, 0.22, -0.1, 0.12, 0)
    const valley = new T.CatmullRomCurve3(INLAND.map(([x, z]) => new T.Vector3(x, 0, z))), toTown = new T.CatmullRomCurve3(NORTHSIDE.map(([x, z]) => new T.Vector3(x, 0, z)))
    const soar = eagle(kit, root, 1.25), soar2 = eagle(kit, root, 0.85), gulls = [0, 1, 2].map((i) => kit.gull(root, 0, 0, 0, 1.05 - i * 0.1)), spot = new T.Vector3(), dir = new T.Vector3()
    const mist = kit.cloud(root, 3, 4.4, 16, 1.1), mist2 = kit.cloud(root, 21, 5, 0, 1.2)
    every((t) => {
      for (const [i, b] of [soar, soar2].entries()) { const a = t * (i ? -0.3 : 0.36) + i * 2, r = i ? 2.6 : 1.7; b.position.set((i ? -6 : sx - 6.5) + Math.cos(a) * r, (i ? 3.6 : 2.35) + 0.2 * Math.sin(t * 0.7 + i), (i ? -12 : sz - 2.6) + Math.sin(a) * r * 0.8); b.rotation.set(i ? 0.22 : -0.22, i ? -a + Math.PI / 2 : -a - Math.PI / 2, 0, 'YXZ'); b.flap(-0.12 + 0.4 * Math.sin(t * 6 + i) * Math.max(0, Math.sin(t * 0.6 + i * 2))) }
      gulls.forEach((g, i) => { const a = t * 0.4 + i * 2.1; g.visible = night() < 0.5; g.position.set(-17 + Math.cos(a) * 1.5, 1.6 + 0.3 * i + 0.15 * Math.sin(t + i), -11.5 + Math.sin(a) * 1.2); g.rotation.y = -a - Math.PI / 2; g.flap(t * 8 + i) })
      train.forEach((g, i) => { const k = ((t * 0.0075) % 1.25) - i * CAR; g.visible = k > 0.03 && k < 0.985; if (!g.visible) return; track.getPointAt(k, spot); track.getTangentAt(k, dir); g.position.set(spot.x, G + 0.02, spot.z); g.rotation.y = Math.atan2(-dir.z, dir.x) })
      cars.forEach((g, i) => { const k = (t * 0.07 + i * 0.55) % 1, x = (i ? -1 : 1) * lerp(-3.05, 3.05, k); g.position.set(x, rise(x) + 0.02, -1.35 + (i ? -0.06 : 0.06)); g.rotation.set(0, i ? Math.PI : 0, (i ? -1 : 1) * Math.atan2(rise(x + 0.08) - rise(x - 0.08), 0.16)); g.scale.setScalar(0.6 * Math.min(1, k * 12, (1 - k) * 12) + 0.01) })
      working.forEach((g, i) => { const a = t * 0.08 + i * 1.9, [u, v, p, q] = [[-18.3, -3.2, 1.5, 1.4], [-15.2, 7.7, 1.1, 0.7], [-21.6, 9.8, 0.9, 1.2], [-3.6, -0.6, 2.1, 1]][i]; g.position.set(u + Math.cos(a) * p, 0.05 + 0.015 * Math.sin(t * 2 + i), v + Math.sin(a) * q); g.rotation.y = -Math.atan2(Math.cos(a) * q, -Math.sin(a) * p) })
      for (const [g, c, v] of [[lorry, valley, 0.016], [local, toTown, 0.022]] as const) { const k = (t * v) % 2, u = k < 1 ? k : 2 - k; c.getPointAt(u, spot); c.getTangentAt(u, dir); if (k > 1) dir.negate(); g.position.set(spot.x - dir.z * 0.055, G + 0.03, spot.z + dir.x * 0.055); g.rotation.y = -Math.atan2(dir.z, dir.x); g.scale.setScalar(0.62 * Math.min(1, u * 25, (1 - u) * 25) + 0.01) }
      mist.position.x = 3 + Math.sin(t * 0.07); mist2.position.x = 21 + Math.sin(t * 0.06 + 2); ship.position.y = 0.05 + 0.02 * Math.sin(t * 1.6)
    })
  },
})
