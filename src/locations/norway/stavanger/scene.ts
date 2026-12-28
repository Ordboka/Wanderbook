import * as T from 'three'
import { defineScene } from '@/core/types'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { map } from '@/engine/geo'
import type { P2 } from '@/engine/kit'
import place from './location'

// True to the map: north is -z. Seen from the south-south-west, over the beaches of Jæren. The Lysefjord opens in the east and bends north: Preikestolen stands on its near bank, Kjerag across the water and further in.
const real = map({ center: [58.9715, 5.73], perKm: 22, near: 0.47, far: 0.04, shift: [-4, 0.3] })
const HEAD: P2 = [-2.5, 3.3], VX = Math.sin(0.576), VZ = Math.cos(0.576) // the harbour Vågen runs north-west from its head
/** A point in the harbour: `s` out from the head, `n` to the east of the middle. */
const quay = (s: number, n: number): P2 => [HEAD[0] - VX * s + VZ * n, HEAD[1] - VZ * s - VX * n]
/** The Stavanger peninsula and Jæren: Byfjord in the north, Hafrsfjord in the west, the North Sea in the south-west, Gandsfjord in the east. */
const LAND: P2[] = [
  [-22, 0.4], [-21.6, -4], [-18, -6.6], [-15, -9.4], real(59.0, 5.69), [-10.5, -9.2], real(58.9777, 5.7195), quay(10.3, -1.15), quay(6, -1), quay(3, -0.95), quay(0.4, -0.9), quay(-0.25, 0), quay(0.4, 0.9), quay(3, 0.95), quay(6, 1), quay(9.4, 1.15),
  [-5, -6.4], [-2.6, -6.2], [-0.7, -5.9], [1.7, -5.3], [3.3, -4.6], [3.5, -3], [4.5, -2.9], [5.6, -4.6], [7, -4.1], [8.5, -2], [8.9, 1], [8.5, 5], [8.1, 8], [8.6, 11.6], [9.6, 14.4], [10.8, 14.2], [11.3, 12], [13.6, 11.6], [16.4, 13], [19, 13],
  [17, 20], [5, 25.5], [1.6, 24.8], [-3.3, 21], [-10.2, 16.8], [-16.6, 12.9], [-19.8, 9.8], [-17.6, 9.2], [-15.8, 9.6], [-15.1, 8.4], [-14.9, 6.4], [-15.6, 4.6], [-17.6, 3.3], [-20, 2.6],
]
const inside = (x: number, z: number) => LAND.reduce((yes, [a, b], i) => { const [c, d] = LAND[(i || LAND.length) - 1]; return b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a ? !yes : yes }, false)

export default defineScene(place, {
  view: { yaw: -20, pitch: 38, distance: 66, target: [0.6, 0.4, 0.8], portrait: { yaw: -20, pitch: 46, distance: 73, target: [0, 7, 0.6] } },
  sky: { day: ['#6fa8cf', '#f4e9d2'], night: ['#0a1030', '#2b3f66'] },
  build({ kit, root, sound, sparks, secret, act, every }) {
    const R = 25, G = 0.3, F = 38 / 66
    const at = (o: T.Object3D, x: number, y: number, z: number) => { o.updateWorldMatrix(true, false); return o.localToWorld(new T.Vector3(x, y, z)) }
    const show = (o: T.Object3D, k: number) => { o.visible = k > 0.01; o.scale.setScalar(Math.max(0.01, k)) }
    /** A piece of the scene with its own drawing: `from` on the drawing lands on `to` on the map, turned and scaled about the ground. */
    const frame = (from: P2, to: P2, turn: number, size = 1) => { const g = kit.group(root, to[0], G, to[1]); g.rotation.y = turn; g.scale.setScalar(size); return kit.group(g, -from[0], -G, -from[1]) }
    /** A person who only has to stand there: all in one piece, so a whole queue costs a single draw. */
    const statue = (...a: Parameters<typeof kit.person>) => { const p = kit.person(...a); for (const o of [p.g, p.head, p.armL, p.armR, p.legL, p.legR]) o.userData.live = false; return p }
    /** Moves the point the camera looks at from stop to stop. The last stop is the first one again: after a show the camera stays, and nothing may jump. */
    const pan = (o: T.Object3D, t: number, stops: [at: number, x: number, y: number, z: number][]) => { const i = stops.findIndex(([at]) => at > t), [b, ...q] = stops[i < 0 ? stops.length - 1 : i], [a, ...p] = stops[i < 1 ? (i < 0 ? stops.length - 1 : 0) : i - 1], k = ramp(t, a, Math.max(b, a + 0.01)); o.position.set(lerp(p[0], q[0], k), lerp(p[1], q[1], k), lerp(p[2], q[2], k)) }
    const PULPIT = frame([5.65, -4], [13.9, 1.5], -0.2), KJERAG = frame([-0.2, -5.3], [19.5, 1], -1.15)
    const HARBOUR = frame([-3.1, 1.5], HEAD, 0.576, 1.2), OLD = frame([-3.18, 1.5], quay(5.5, 0), 0.576, 1.2), JAEREN = frame([-6.2, 4.6], [-2.4, 14.7], -0.35, 1.05)
    kit.island(root, { r: R, top: kit.water('#2b6f8f', '#7fc3cf'), soil: '#7d6a5c', rock: '#77716f' })

    // ---------- cliffs ----------
    /** A block of granite with steep, streaky sides. The outline runs clockwise seen from above, or the other way: both work. */
    const crag = (p: T.Object3D, outline: P2[], h: number, { y = -0.1, rough = 0.3, tones = ['#a39b93', '#8b8480', '#b9b0a5', '#97908c'], top = '#c4bba9', lid = 0.05 } = {}) => {
      const pts: P2[] = [], area = outline.reduce((s, [x, z], i) => { const [u, v] = outline[(i + 1) % outline.length]; return s + x * v - u * z }, 0)
      const line = area > 0 ? outline : [...outline].reverse()
      line.forEach(([x, z], i) => {
        const [u, v] = line[(i + 1) % line.length], n = Math.max(1, Math.round(Math.hypot(u - x, v - z) / 0.42))
        for (let k = 0; k < n; k++) { const a = lerp(x, u, k / n), b = lerp(z, v, k / n), d = Math.hypot(a, b), s = d > R - 0.12 ? (R - 0.12) / d : 1; pts.push([a * s, b * s]) }
      })
      const N = pts.length, levels = 7, pos: number[] = [], col: number[] = [], c = new T.Color()
      const cx = pts.reduce((s, q) => s + q[0], 0) / N, cz = pts.reduce((s, q) => s + q[1], 0) / N
      const v = (i: number, j: number): number[] => {
        j = (j + N) % N
        const [x, z] = pts[j], d = Math.hypot(x - cx, z - cz) || 1, push = i === levels ? 0 : (dice(j, 5) - 0.6) * rough + (dice(i, j) - 0.5) * rough * 0.5 + 0.12 * rough * (levels - i)
        const safe = Math.hypot(x, z) > R - 0.5 ? Math.min(0, push) : push
        return [x + ((x - cx) / d) * safe, y + ((h - y) * i) / levels, z + ((z - cz) / d) * safe]
      }
      for (let i = 0; i < levels; i++)
        for (let j = 0; j < N; j++) {
          const A = v(i, j), B = v(i, j + 1), C = v(i + 1, j), D = v(i + 1, j + 1)
          for (const [k, tri] of [[A, C, B], [B, C, D]].entries()) {
            c.set(tones[Math.floor(dice(j, 11) * tones.length)]).multiplyScalar(0.86 + 0.2 * dice(j * 2 + k, i) + 0.05 * (i / levels))
            for (const q of tri) { pos.push(...q); col.push(c.r, c.g, c.b) }
          }
        }
      kit.mesh(p, kit.colored(pos, col), '#ffffff')
      kit.area(p, top, pts, { y: h - 0.01, h: lid, soft: false })
    }
    const KH = 4.3, PH = 4.8
    const NORTH: P2[] = [[12, -7.5], [12, -3.5], [12.2, -0.1], [15.3, -0.4], [15.5, -3], [16.2, -6], [17.5, -9.5], [19, -15.8], [15, -19], [12.6, -13]]
    crag(root, NORTH, KH, { top: '#a9b08a' })
    // Kjerag, on the other side of the fjord, and the crack that runs through it.
    const INNER: P2[] = [[19.3, 0.57], [17.9, -2.5], [18.4, -5.4], [19.7, -8.6], [21.2, -12.2], [23.6, -8], [24.8, -1.88]], OUTER: P2[] = [[19.7, 1.43], [18.8, 3.6], [19.4, 6.2], [21.4, 8.6], [23.4, 8], [24.8, 3], [24.8, -0.83]]
    crag(root, INNER, KH, { top: '#a9b08a' }); crag(root, OUTER, KH, { top: '#a9b08a' })
    const pulpit = kit.live(PULPIT)
    crag(pulpit, [[4.45, -5.5], [4.45, -2.5], [6.85, -2.5], [6.85, -5.5]], PH, { rough: 0.12, top: '#eae2d0', lid: 0.07, tones: ['#c9beb0', '#b3a99d', '#d8cdbd', '#bfb4a6'] })
    kit.path(pulpit, '#7b746d', [[4.5, -4.95], [5.3, -5.05], [6.1, -4.9], [6.8, -5]], 0.05, { y: PH + 0.075 }) // the crack across the top
    const heights = kit.group(root, 0, KH, 0), bare = ['#a9b08a', '#a09a92', '#8f8986', '#b7b0a6']
    for (const [x, z, r, h, seed] of [[14.3, -7.2, 2.1, 1.7, 2], [16.2, -12.6, 2.7, 2.1, 5], [22.3, 4.6, 2.2, 1.4, 8], [21.9, -6.2, 2, 1.7, 3]]) kit.hill(heights, x, z, r, h, { colors: bare, seed, rim: R - 0.4 })
    for (const [x, z, h] of [[12.8, -3.6, 0.6], [12.7, -5, 0.75], [14.8, -4.3, 0.55], [12.9, -9.6, 0.6], [15.6, -9.6, 0.7], [13.6, -13, 0.6], [17.6, -14.5, 0.6], [15.4, -16.6, 0.7], [20.6, -3.4, 0.6], [23.2, -3.6, 0.5], [21.3, 7.3, 0.6], [22.8, 7.2, 0.7], [23.8, 1.6, 0.6], [20.4, -9.4, 0.5], [21.6, -10, 0.6]]) kit.spruce(heights, x, z, h, 0)
    // Meltwater drops off the edge into the fjord, and the sightseeing boat keeps a respectful distance.
    kit.tube(root, '#eef8fb', [[17.7, KH + 0.06, -4.2], [17.95, KH + 0.02, -4.1], [17.55, KH - 0.5, -4], [17.4, 1.6, -3.95], [17.35, 0, -3.95]], 0.09); kit.ball(root, '#ffffff', 0.3, 17.35, 0.02, -3.95, 0.08)

    // ---------- the land ----------
    const sand: P2[] = [[-20, 11.2], [-16.6, 13.5], [-10.2, 17.4], [-3.4, 21.5], [0.4, 25.2], [3, 24.9], [-0.7, 20.1], [-9.2, 14.6], [-15.4, 11.7]]
    kit.area(root, '#6fb9bd', sand.map(([x, z], i): P2 => (i < 5 ? [x - 0.3, z + 0.5] : [x, z])), { h: 0.02, rim: R - 0.02 })
    kit.area(root, '#efdfb8', sand, { h: 0.14, rim: R - 0.01 })
    kit.area(root, '#9cc070', LAND.map(([x, z]): P2 => (z > 12 && x < 0 ? [x + 1.1, z - 1.8] : [x, z])), { h: G, rim: R })
    // The old centre around the harbour, the square and the shopping streets.
    kit.area(root, '#d8d0bf', [quay(-0.5, -1.4), quay(2.5, -1.1), quay(2.5, -1.8), quay(-1.2, -2.6), [-3.4, 6], [0.8, 6], [2.2, 4.4], [3.1, 1], [3.1, -2.6], [1.4, -5], [-3, -5.8], quay(9, 1.25), quay(5, 1.1), quay(2.5, 1.05), quay(0.2, 1.1), quay(-0.6, 0)], { y: G - 0.03, h: 0.05, soft: false })
    // Lakes: Breiavatnet behind the cathedral, Mosvatnet and Stokkavatnet further out.
    const lake = kit.water('#3f8fae', '#a5dbe2'), pond = (x: number, z: number, w: number, d: number, turn = 0) => kit.area(root, lake, Array.from({ length: 9 }, (_, i): P2 => { const a = (i / 9) * TAU, k = 0.9 + 0.2 * dice(i, x), u = Math.cos(a) * w * k, v = Math.sin(a) * d * k; return [x + u * Math.cos(turn) + v * Math.sin(turn), z - u * Math.sin(turn) + v * Math.cos(turn)] }), { y: G - 0.03, h: 0.05 })
    const BREIA = real(58.96806, 5.733)
    pond(BREIA[0], BREIA[1] + 0.2, 1.5, 1.7); pond(-7.9, 9, 1.5, 1.2, 0.4); pond(-16.6, 0.9, 1.7, 0.8, 0.5)
    // The islands in the north, and the City Bridge.
    kit.area(root, '#9cc070', [[-1.8, -10.4], [-0.6, -8.8], [1.4, -8.6], [3.2, -9.2], [3.6, -11], [2.8, -13], [0.6, -14], [-1.4, -12.8]], { h: G }); kit.area(root, '#9cc070', [[4.1, -7.6], [5, -8.3], [5.7, -7.5], [5, -6.8]], { h: 0.24 })
    /** A stretch of road in the air, from one point to the next. */
    const span = (a: [number, number, number], b: [number, number, number]) => { const n = Math.hypot(b[0] - a[0], b[2] - a[2]), g = kit.group(root, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); g.rotation.set(-Math.atan2(b[1] - a[1], n), Math.atan2(b[0] - a[0], b[2] - a[2]), 0, 'YXZ'); kit.box(g, '#d9dcdc', 0.5, 0.08, n + 0.12, 0, -0.08, 0); kit.box(g, '#6f747b', 0.4, 0.012, n + 0.12) }
    const BRIDGE: [number, number, number][] = [[5.35, G + 0.03, -3.2], [5.4, 0.63, -4.7], [4.95, 0.63, -7.5], [3.3, 0.63, -9.7], [2.6, G + 0.03, -10.6]]
    BRIDGE.slice(1).forEach((b, i) => span(BRIDGE[i], b))
    kit.box(root, '#eceeed', 0.12, 1.9, 0.12, 5.2, 0, -6); for (const k of [-1.25, -0.7, 0.7, 1.25]) kit.rod(root, '#c5cccd', [5.2, 1.85, -6], [5.2 - k * 0.155, 0.62, -6 + k], 0.014)
    const ridge = kit.hill(root, 15.8, 16.2, 3.6, 1.5, { rim: R - 0.05, colors: ['#8fb86d', '#7aa85d', '#a09a92'], seed: 4 })
    // Jæren: fields, and the stones that came out of them.
    const fields: [P2[], string][] = [[[[-10.6, 3], [-7.8, 3.3], [-7.7, 5.2], [-10.4, 5.1]], '#b8cf6a'], [[[-7.5, 3.5], [-5, 3.7], [-4.9, 5.7], [-7.4, 5.4]], '#8a6a4a'], [[[-4.7, 4.4], [-1.9, 4.5], [-1.8, 6.1], [-4.6, 5.9]], '#c9d678']]
    for (const [o, c] of fields) {
      kit.area(JAEREN, c, o, { y: G - 0.03, h: 0.05, soft: false })
      o.forEach(([x, z], i) => { const [u, v] = o[(i + 1) % 4], n = Math.round(Math.hypot(u - x, v - z) / 0.17); for (let k = 0; k < n; k++) kit.ball(JAEREN, ['#b5b0a8', '#98938d', '#c9c3b8'][Math.floor(dice(k, i + x) * 3)], 0.1, lerp(x, u, k / n), G + 0.06, lerp(z, v, k / n), 0.08 + 0.04 * dice(k, x)) })
    }
    for (let i = 3; i < 6; i++) for (let k = 0; k < 7; k++) kit.ball(JAEREN, '#5f9a48', 0.09, -7.15 + k * 0.33, G + 0.08, 3.95 + i * 0.27 + k * 0.01, 0.08)
    const cow = (p: T.Object3D, x: number, y: number, z: number, turn = 0) => {
      const g = kit.live(p, x, y, z)
      g.rotation.y = turn
      kit.ball(g, '#a5432e', 0.24, 0, 0.3, 0, 0.14, 0.13); kit.ball(g, '#fff4e6', 0.1, -0.02, 0.33, 0.07, 0.08, 0.07)
      for (const [u, v] of [[-0.15, -0.07], [-0.15, 0.07], [0.14, -0.07], [0.14, 0.07]]) kit.disk(g, '#8a3525', 0.032, 0.22, u, 0, v, 0.032, 8)
      const head = kit.live(g, 0.24, 0.4, 0)
      kit.ball(head, '#a5432e', 0.095, 0.03, 0, 0); kit.ball(head, '#f3c9b4', 0.055, 0.11, -0.03, 0, 0.045, 0.06)
      for (const s of [-1, 1]) { kit.cone(head, '#f2ead8', 0.018, 0.09, 0, 0.08, s * 0.05, 6); kit.ball(head, '#241d2b', 0.014, 0.09, 0.035, s * 0.05) }
      return { g, head }
    }
    const herd = [cow(JAEREN, -9.6, G, 3.8, 0.4), cow(JAEREN, -8.5, G, 4.4, 2.6)]
    const farm = kit.house(JAEREN, '#c0452f', -10.6, 1.9, { w: 0.9, d: 1.1, h: 0.6, turn: 0.5, y: G, roof: '#6d6a6a' }); farm.name = 'farm'

    // ---------- the white town ----------
    kit.area(OLD, '#a3bd84', [[-5.36, -3.7], [-5.36, 1.85], [-7.7, 2.2], [-7.9, -3.6]], { y: G, h: 0.28, soft: false }); kit.area(OLD, '#abc48d', [[-6.36, -3.65], [-6.36, 1.8], [-7.6, 2.05], [-7.8, -3.5]], { y: G + 0.2, h: 0.36, soft: false })
    const white = ['#ffffff', '#fbf7ee', '#fffdf8', '#f6f3ea']
    for (let i = 0; i < 3; i++)
      for (let j = -1; j < 4; j++) {
        if ((i === 0 && j === 2) || (i > 0 && j === 3) || (i === 1 && j === 2)) continue // the house that comes by sea, and gardens
        kit.house(OLD, white[(i + j + 4) % 4], -4.82 - i * 1.02, -1.95 + j * 1.1, { w: 0.66, d: 0.7, h: 0.54 + 0.1 * dice(i, j), pitch: 0.62, roof: ['#c0593b', '#b04c33', '#cc6a45'][(i * 2 + j + 3) % 3], y: G + i * 0.28, turn: (j & 1 ? 0 : 0.06) + (i === 1 && j & 1 ? Math.PI / 2 : 0) })
      }
    for (const [x, z, y] of [[-5.32, -1.6, 0], [-5.32, 0.9, 0], [-6.27, -0.8, 0.28], [-6.27, 1.5, 0.28]]) kit.lamp(OLD, x, z, G + y, 0.7)
    for (let i = 0; i < 9; i++) kit.ball(OLD, ['#e4537a', '#f2c23a', '#e8402f'][i % 3], 0.05, -4.42 - (i % 3) * 1.02, G + 0.05 + (i % 3) * 0.28, -1.9 + i * 0.42)

    // The cathedral at the head of the harbour.
    const dom = kit.group(HARBOUR, -1.9, G, 3), stone = '#b3aca0', slate = '#5f8074'; dom.rotation.y = -0.576 // the altar and the two towers in the east
    const nave = kit.group(dom, 0.05, 0, 0); nave.rotation.y = Math.PI / 2
    kit.cut(nave, stone, [[-0.4, 0], [0.4, 0], [0.4, 0.75], [0, 1.25], [-0.4, 0.75]], 1.75)
    for (const s of [-1, 1]) { const r = kit.box(nave, slate, 0.72, 0.05, 1.8, s * 0.2, 0.985, 0); r.rotation.z = -s * 0.896; kit.box(nave, stone, 0.18, 0.42, 1.5, s * 0.46, 0, 0) }
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) kit.box(dom, kit.window, 0.12, 0.3, 0.04, -0.62 + i * 0.32, 0.4, s * 0.4)
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) kit.box(dom, kit.window, 0.1, 0.17, 0.02, -0.62 + i * 0.32, 0.14, s * 0.555)
    kit.box(dom, '#6b4a35', 0.04, 0.4, 0.24, -0.84, 0, 0); kit.box(dom, kit.window, 0.04, 0.24, 0.16, -0.84, 0.62, 0)
    for (const s of [-1, 1]) { kit.box(dom, '#a8a195', 0.28, 1.25, 0.28, 0.92, 0, s * 0.3); kit.cone(dom, slate, 0.23, 0.62, 0.92, 1.25, s * 0.3, 8) }
    kit.box(dom, kit.window, 0.04, 0.5, 0.2, 1.0, 0.35, 0)
    for (const [x, z, h] of [[-2.2, 6.7, 0.8], [1.6, 6.6, 0.8], [-2.4, 8.6, 0.75], [1.8, 9.2, 0.7]]) kit.tree(root, x, z, h, G)

    // Festival tents along the quay.
    for (const [z, c] of [[-0.05, '#e4573d'], [-0.7, '#f2c23a'], [-1.35, '#3f8fae']] as const) { const x = -1.72; kit.box(HARBOUR, '#fffaf0', 0.42, 0.24, 0.42, x, G, z); kit.cone(HARBOUR, c, 0.4, 0.26, x, G + 0.38, z, 4).rotation.y = Math.PI / 4; for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) kit.rod(HARBOUR, '#d9d2c4', [x + u * 0.2, G, z + v * 0.2], [x + u * 0.2, G + 0.4, z + v * 0.2], 0.014) }
    // Boats, gulls.
    const ferry = kit.boat(root, 9, -1.6, { len: 1.3, color: '#ffffff' }), sloop = kit.boat(HARBOUR, -3.65, -0.4, { len: 0.7, color: '#d8573c', turn: 1.5 }), gulls = [0, 1].map((i) => kit.gull(root, 0, 3, 0, 1.1 + i * 0.1))
    kit.box(ferry, '#1d3a72', 1.0, 0.05, 0.24, -0.1, 0.02, 0)
    every((t) => {
      const k = t * 0.09
      ferry.position.set(8.7 + 2.6 * Math.cos(k), 0.02, -8.6 + 0.8 * Math.sin(k)); ferry.rotation.y = -Math.atan2(0.8 * Math.cos(k), -2.6 * Math.sin(k))
      sloop.rotation.x = 0.05 * Math.sin(t * 1.3)
      gulls.forEach((g, i) => { const a = t * 0.3 + i * 2.1, r = 2.2 + i; g.position.set(-5.5 + Math.cos(a) * r, 3.4 + i * 0.4, -3 + Math.sin(a) * r * 0.7); g.rotation.y = -a - Math.PI / 2; g.flap(t * 7 + i) })
      herd.forEach((c, i) => (c.head.rotation.z = -0.5 * Math.max(0, Math.sin(t * 0.5 + i * 2))))
    })

    // ---------- the Pulpit Rock: what the ice did ----------
    const ice = kit.live(pulpit)
    crag(ice, [[4.1, -5.2], [4.0, -2], [5.2, -0.6], [7.4, -0.5], [9.6, -2], [10.4, -4.6], [8.8, -5.6]], 4.9, { rough: 0.7, tones: ['#dff1f7', '#bfe0ec', '#eef8fb', '#a9d3e4'], top: '#f4fafc', lid: 0.1 })
    const chunks = [[3.75, -3.8, 1.25, 2.4], [4.95, -1.85, 1.15, 1.2], [6.27, -1.85, 1.35, 1.2], [7.5, -3.8, 1.2, 2.4]].flatMap(([x, z, w, d], i) => [0, 1, 2].map((k) => { const g = kit.live(pulpit, x, 0.8 + k * 1.6, z); kit.box(g, ['#bcb1a4', '#cabfb0', '#a89e93'][(i + k) % 3], w, 1.59, d, 0, -0.8, 0); return { g, x, y: 0.8 + k * 1.6, z, i, k, start: 4.6 + [0, 0.75, 1.05, 1.8][i] + k * 0.13 } }))
    const hiker = kit.person(pulpit, 5.65, PH + 0.06, -4.6, { coat: '#e8402f', size: 1.35, hat: '#f2c23a' })
    const sitter = statue(pulpit, 5.2, PH - 0.14, -2.48, { coat: '#e8402f', size: 1.35, hat: '#f2c23a' }); sitter.legL.rotation.x = sitter.legR.rotation.x = -1.1; sitter.g.userData.live = true
    const brink = kit.live(pulpit)
    act('pulpit', pulpit, {
      seconds: 12.6,
      cues: [[0.2, () => sound.hiss({ from: 300, to: 1500, dur: 1.2, vol: 0.12 })], [2.3, () => sound.glide(240, 90, { dur: 1.2, type: 'triangle', vol: 0.06 })], ...[4.6, 5.35, 5.65, 6.4].flatMap((s, i): [number, () => void][] => [[s, () => { sound.note(35, { voice: 'wood', vol: 0.3, dur: 0.6 }); sound.hiss({ from: 500, to: 120, dur: 0.9, vol: 0.22 }) }], [s + 1, () => { sound.hiss({ from: 1600, to: 400, dur: 0.7, vol: 0.18 }); sparks.burst(at(PULPIT, [3.75, 4.9, 6.25, 7.5][i], 0.3, [-3, -1.3, -1.3, -3][i]), { n: 26, colors: ['#ffffff', '#bfe6ee'], up: 3, speed: 1.6, size: 0.09, spread: 0.5 }) }]]), [10.4, () => sound.tune('67 72 76:2', { bpm: 200, voice: 'glass' })]],
      play(t) {
        const up = ramp(t, 0, 1.2) * (1 - ramp(t, 2.4, 4.4))
        ice.visible = up > 0.01; ice.scale.y = Math.max(0.01, up)
        for (const { g, x, y, z, i, start } of chunks) {
          const f = Math.max(0, t - start), low = Math.max(-0.5, y - 5.5 * f * f), out = Math.min(1, f) * 0.7
          g.visible = t > 1.1 && low > -0.5
          g.position.set(x + (i === 0 ? -out : i === 3 ? out : 0), low, z + (i === 1 || i === 2 ? out : 0.2 * out))
          g.scale.setScalar(low < 0.7 ? Math.max(0.05, (low + 0.5) / 1.2) : 1)
          g.rotation.set(f * 0.7, 0, (i === 0 ? 1 : -1) * f * 0.5)
        }
        // Somebody small walks out to try the new balcony.
        hiker.g.visible = t > 8.1; sitter.g.visible = t === 0
        const go = t === 0 ? 1 : ramp(t, 8.2, 10), sit = t === 0 ? 1 : ramp(t, 10.1, 10.5)
        hiker.g.position.set(5.2, PH + 0.06 - 0.2 * sit, lerp(-5.6, -2.58, go) + 0.1 * sit)
        hiker.walk(go < 1 ? t * 11 : 0, go < 1 && t > 0 ? 0.7 : 0)
        if (sit > 0) { const w = t ? 0.25 * Math.sin(t * 5) : 0; hiker.legL.rotation.x = -1.1 * sit + w; hiker.legR.rotation.x = -1.1 * sit - w }
        hiker.armL.rotation.z = -2.4 * hold(t, 10.7, 11, 12, 12.4); hiker.armR.rotation.z = -hiker.armL.rotation.z
        pan(brink, t, [[0, 5.5, 4.9, -2.7], [0.4, 5.5, 4.9, -2.7], [1.5, 5.7, 2.2, -2.7], [7.3, 5.7, 2.2, -2.7], [9.8, 5.5, 4.9, -2.7]])
      },
      // Low on the water while the cliff comes down, then up and over the edge: the other way round from Kjerag next door.
      focus: 0.5 * F, look: brink, walk: [[0, 8, 24, 0.8], [0.4, 8, 24, 0.8], [1.9, 12, 12, 0.76], [7.3, 12, 12, 0.76], [9.8, 14, 60, 0.42]], photo: 6,
    })

    // ---------- Kjerag ----------
    const stuck = kit.live(KJERAG, -0.2, KH, -5.75)
    kit.ball(stuck, '#c9c0b2', 0.56, 0, -0.42, 0, 0.5, 0.5); kit.ball(stuck, '#b5ac9f', 0.42, 0.12, -0.55, 0.14, 0.44, 0.44)
    kit.box(stuck, '#d0c7b8', 0.5, 0.05, 0.46, 0, 0.02, 0)
    const line = ['#e8402f', '#f2c23a', '#3f8fae', '#7a5aa0', '#5b9a63'].map((coat, i) => kit.person(stuck, -0.95 - i * 0.48, 0.05, 0, { coat, size: 1.2, turn: Math.PI / 2, hat: i % 2 ? '#ffffff' : undefined, hair: ['#e0b04a', '#4a2f22', '#8a5a2c'][i % 3] }))
    const snapper = kit.person(stuck, 1.5, 0.05, 0.05, { coat: '#33405a', size: 1.2, turn: -Math.PI / 2 }); kit.box(snapper.head, '#1f1f26', 0.13, 0.09, 0.09, 0, 0.03, 0.12); snapper.armL.rotation.x = snapper.armR.rotation.x = -1.9
    const waiting = kit.live(stuck); for (const [i, coat] of [[2, '#3f8fae'], [3, '#7a5aa0'], [4, '#5b9a63']] as const) statue(waiting, -0.95 - i * 0.48, 0.05, 0, { coat, size: 1.2, turn: Math.PI / 2, hat: i % 2 ? '#ffffff' : undefined, hair: ['#e0b04a', '#4a2f22', '#8a5a2c'][i % 3] })
    { const s = statue(waiting, 1.5, 0.05, 0.05, { coat: '#33405a', size: 1.2, turn: -Math.PI / 2 }); kit.box(s.head, '#1f1f26', 0.13, 0.09, 0.09, 0, 0.03, 0.12); s.armL.rotation.x = s.armR.rotation.x = -1.9 }
    const flash = kit.halo(stuck, '#ffffff', 2.2, 1.25, 0.55, 0.05, { always: true, strength: 1 })
    const lunch = kit.live(line[2].g, 0.1, 0.2, 0.17); kit.box(lunch, '#c98d4e', 0.13, 0.06, 0.1); kit.box(lunch, '#e2b04a', 0.12, 0.025, 0.09, 0, 0.06, 0)
    const turns = [0.5, 3], bird = kit.gull(stuck, 0, 0, 0, 0.9)
    const snaps = [1.75, 4.2, 6.7]
    act('boulder', stuck, {
      seconds: 10,
      cues: [...snaps.map((s): [number, () => void] => [s, () => { sound.note(96, { voice: 'wood', dur: 0.05, vol: 0.12 }); sound.hiss({ from: 5000, to: 3000, dur: 0.12, vol: 0.08 }) }]), [7.6, () => sound.tune('55:.5 55:.5 55', { bpm: 200, voice: 'wood' })], [8.6, () => sound.tune('60:.5 58:.5 55', { bpm: 170, voice: 'brass', vol: 0.05 })]],
      idle(t) { line[0].g.rotation.x = 0; line[0].head.rotation.x = 0.35 + 0.25 * Math.sin(t * 2); line[1].head.rotation.y = 0.5 * Math.sin(t); stuck.position.y = KH },
      play(t) {
        waiting.visible = t === 0; snapper.g.visible = t > 0; line.forEach((p, i) => (p.g.visible = t > 0 || i < 2)); lunch.visible = false
        flash.visible = snaps.some((s) => t > s && t < s + 0.14)
        line.forEach((p, i) => {
          const place = (n: number) => -0.95 - n * 0.48
          // Everybody moves up one when somebody steps out.
          let x = place(i), moving = false
          for (const [k, s] of [...turns, 5.5].entries()) if (k < i) { x += 0.48 * ramp(t, s + 0.1, s + 0.7); moving ||= t > s + 0.1 && t < s + 0.7 }
          let turn = Math.PI / 2
          p.head.rotation.set(0, 0, 0); p.g.rotation.z = 0; p.armL.rotation.z = p.armR.rotation.z = 0
          if (i < 3) {
            const s = [...turns, 5.5][i], posed = hold(t, s + 0.8, s + 1, s + 1.6, s + 1.8)
            x = lerp(x, 0, ramp(t, s, s + 0.8)); moving ||= t > s && t < s + 0.8
            if (i < 2) { x += (1 + i * 0.05 + (i ? 1.2 : 1.7)) * ramp(t, s + 1.8, s + 2.7); moving ||= t > s + 1.8 && t < s + 2.7 }
            turn -= (Math.PI / 2) * (i < 2 ? posed : ramp(t, s + 0.8, s + 1))
            p.walk(moving ? t * 13 : 0, moving ? 0.6 : 0)
            if (i === 0) { p.armL.rotation.z = -2.5 * posed; p.armR.rotation.z = 2.5 * posed }
            if (i === 1) { p.armL.rotation.z = -1.5 * posed; p.armR.rotation.z = 1.5 * posed; p.legR.rotation.z = 1.35 * posed; p.g.rotation.z = 0.1 * Math.sin(t * 9) * posed }
            if (i === 2) { const sit = ramp(t, 7, 7.3); p.legL.rotation.x = p.legR.rotation.x = -1.5 * sit; p.armR.rotation.x = -1.7 * sit * (0.75 + 0.25 * Math.sin(t * 5)); p.g.position.y = 0.05 - 0.17 * sit; lunch.visible = sit > 0.5 }
          } else {
            p.walk(moving ? t * 13 : 0, moving ? 0.6 : 0)
            const cross = hold(t, 7.7, 8, 9.6, 9.9); p.armL.rotation.z = -2.3 * cross * Math.abs(Math.sin(t * 6 + i)); p.armR.rotation.z = 2.3 * cross * Math.abs(Math.sin(t * 6 + i)); p.g.position.y = 0.05 + 0.08 * cross * Math.abs(Math.sin(t * 9 + i * 2))
          }
          p.g.position.x = x; p.g.rotation.y = turn
        })
        // A gull takes the way underneath. There is room.
        const fly = part(t, 5, 7.4); bird.visible = fly > 0 && fly < 1; bird.position.set(-0.9 * fly ** 3, -1.5 - 0.3 * Math.sin(fly * 3), lerp(-3.2, 3.6, fly)); bird.rotation.set(0, -Math.PI / 2, 0); bird.flap(t * 11)
      },
      // The queue from above. Then down into the crack: this is what they stand on.
      focus: 0.33 * F, look: [0, -0.5, 0.2], walk: [[0, 0, 34], [1.9, 0, 34], [2.9, -18, 24, 0.55], [3.9, -42, 18, 0.48], [10, -44, 17, 0.46]], photo: 4.3,
    })

    // ---------- the cinema on the cliff ----------
    const cinema = kit.live(PULPIT, 5.65, KH, -6.1), SW = 2.2, SH = 1.45
    const sheet = kit.live(cinema, 0, 0.5, 0.8); kit.box(sheet, '#e9ecef', SW, SH, 0.04, 0, 0.5, 0); for (const s of [-1, 1]) kit.rod(sheet, '#3b3f4c', [s * 1.17, 0, 0], [s * 1.17, 2.05, 0], 0.04)
    const roll = kit.live(cinema, 0, 0, 0.8); kit.rod(roll, '#f4f5f6', [-1.1, 0, 0], [1.1, 0, 0], 0.1); kit.rod(roll, '#3b3f4c', [-1.2, 0, 0], [1.2, 0, 0], 0.05)
    kit.box(cinema, '#4b4f5a', 0.34, 0.2, 0.26, 0.75, 0.56, 1.35); kit.ball(cinema, kit.glow('#dff0ff', '#9fb0c0'), 0.08, 0.75, 0.67, 1.22); for (const s of [-1, 1]) kit.ring(cinema, '#2b2e38', 0.11, 0.03, 0.75 + s * 0.12, 0.87, 1.35)
    kit.halo(cinema, '#bcd8ff', 2.2, 0.75, 0.75, 1.3, { strength: 0.6 })
    const film = kit.live(cinema, 0, 1, 0.83)
    kit.box(film, kit.lit('#9fd0f0'), SW - 0.1, SH - 0.1, 0.01, 0, 0.05, 0); kit.box(film, kit.lit('#d9ecf5'), 0.8, 0.12, 0.012, -0.6, 1, 0); kit.cut(film, kit.lit('#6b5a55'), [[0.05, 0.05], [1.04, 0.05], [1.04, 1.18], [-0.02, 1.18], [0.12, 0.7]], 0.014)
    kit.halo(film, '#bfe0ff', 4.6, 0, 0.7, 0.4, { strength: 0.4, always: true })
    const hero = (p: T.Object3D, c: string) => { const g = kit.live(p); kit.ball(g, c, 0.06, 0, 0, 0, 0.11); kit.ball(g, c, 0.05, 0, 0.15, 0); for (const [x, y, u, v] of [[-0.03, 0.07, -0.13, 0.2], [0.03, 0.07, 0.12, 0.16], [-0.03, -0.07, -0.1, -0.2], [0.03, -0.07, 0.09, -0.19]]) kit.rod(g, c, [x, y, 0], [u, v, 0], 0.022); return g }
    const star = hero(film, '#22202b')
    const fans = Array.from({ length: 9 }, (_, i) => { const g = kit.live(cinema); kit.lathe(g, ['#d8573c', '#3b7ea1', '#e9b23b', '#6f9e5b', '#8a5a9e'][i % 5], [[0, 0], [0.17, 0], [0.13, 0.25], [0, 0.32]], 0, 0, 0, 10); kit.ball(g, ['#f2c23a', '#e8402f', '#ffffff'][i % 3], 0.11, 0, 0.42, 0); kit.ball(g, kit.lit('#fff4c8'), 0.028, 0, 0.45, 0.1); return g })
    const actor = kit.person(cinema, 0.55, 0, 3.55, { coat: '#22202b', trousers: '#22202b', hair: '#3a2a20', size: 1.6, turn: Math.PI })
    const seats = fans.map((_, i): P2 => [-0.85 + (i % 5) * 0.42 + (i > 4 ? 0.21 : 0), i > 4 ? 2.6 : 2.0])
    secret('cinema', cinema, {
      seconds: 11, solo: true, when: 'night', otherwise: 'A film screen, up here? The show starts after dark.', // sits on Preikestolen while the ice carves it
      cues: [[0.4, () => sound.hiss({ from: 700, to: 500, dur: 2, vol: 0.05 })], [3, () => sound.tune('43:.75 43:.75 46:.5 48:.5 43:.75 43:.75 41:.5 42:.5', { bpm: 190, voice: 'brass', vol: 0.07 })], [5.6, () => sound.tune('55:.75 55:.75 58:.5 60:.5', { bpm: 190, voice: 'brass', vol: 0.07 })], [6.6, () => sound.glide(900, 160, { dur: 0.8 })], [8.6, () => sound.tune('60 64 67 72:2', { bpm: 260, voice: 'brass', vol: 0.08 })], [8.7, () => sparks.burst(at(cinema, 0, 1, 2.1), { n: 50, colors: ['#fff3c4', '#ffffff', '#ffdf8a'], up: 2.6, speed: 1.3, size: 0.07, spread: 0.9 })]],
      play(t) {
        const rise = ramp(t, 1.2, 2.2) * (1 - ramp(t, 10.6, 11)); sheet.visible = rise > 0.02; sheet.scale.y = Math.max(0.01, rise); roll.position.y = 0.66 + 1.84 * rise
        film.visible = t > 2.8 && t < 10.5
        fans.forEach((g, i) => {
          const s = 0.2 + i * 0.2, k = ramp(t, s, s + 1.3), cheer = hold(t, 8.5, 8.7, 10, 10.4), [x, z] = seats[i]
          g.visible = t > s && t < 10.8
          g.position.set(lerp(3.2, x, k), lerp(0.05, 0.56, ramp(k, 0.45, 0.65)) + 0.05 * Math.abs(Math.sin(t * 12)) * (k < 1 ? 1 : 0) + 0.2 * cheer * Math.abs(Math.sin(t * 8 + i)), lerp(0.7, z, k))
          g.rotation.y = lerp(-Math.PI / 2, Math.PI, k) + Math.PI * hold(t, 8.2 + i * 0.03, 8.5, 20, 21)
        })
        // On the screen he climbs, slips, and drops out of the picture …
        star.position.set(0.02 + 0.02 * Math.sin(t * 8), 0.3 + 0.6 * ramp(t, 3, 6.3) + 0.04 * Math.abs(Math.sin(t * 5)) - 2 * part(t, 6.5, 7.2) ** 2, 0.03); star.rotation.z = 0.2 * Math.sin(t * 6) + 5 * part(t, 6.5, 7.2)
        star.visible = t < 6.95
        // … and comes up over the real edge.
        actor.g.visible = t > 7 && t < 10.7
        const up = ramp(t, 7.1, 8.3)
        actor.g.position.set(0.55, lerp(-0.85, 0.57, up) + 0.3 * hop(t, 8.3, 8.8), lerp(3.95, 3.3, ramp(t, 8, 8.5)))
        actor.armL.rotation.x = actor.armR.rotation.x = -2.7 * (1 - ramp(t, 8.3, 8.6)) + 0.3 * Math.sin(t * 9) * (1 - up)
        actor.armR.rotation.z = 2.6 * hold(t, 8.6, 8.9, 10.3, 10.6); actor.g.rotation.y = Math.PI * (1 - ramp(t, 8.8, 9.2))
      },
      focus: 0.34 * F, look: [0, 2.4, 1.9], photo: 5.5,
    })

    // ---------- Gamle Stavanger: moving house ----------
    const SLOT: [number, number, number] = [-4.82, G, 0.25]
    const mover = kit.live(OLD), home = kit.live(mover, ...SLOT)
    kit.house(home, '#ffffff', 0, 0, { w: 0.66, d: 0.7, h: 0.58, pitch: 0.62, roof: '#c0593b' })
    const lady = kit.person(home, 0.02, 0.9, 0.05, { coat: '#3b7ea1', hair: '#e0b04a', size: 1.15 }); kit.cone(lady.g, '#3b7ea1', 0.14, 0.24, 0, 0.02, 0)
    const raft = kit.live(mover); for (let i = 0; i < 6; i++) { const l = kit.rod(raft, '#8a6242', [-0.44 + i * 0.175, 0.05, -0.5], [-0.44 + i * 0.175, 0.05, 0.5], 0.085); l.name = 'log' }
    const tug = kit.live(mover); kit.ball(tug, '#8a5a3a', 0.24, 0, 0.08, 0, 0.14, 0.42); const rower = kit.person(tug, 0, 0.1, 0, { coat: '#e9b23b', size: 1.2, turn: Math.PI }); for (const s of [-1, 1]) kit.rod(tug, '#e2c79a', [s * 0.12, 0.3, 0], [s * 0.55, 0.02, 0.15], 0.02); kit.rod(tug, '#d9c7a0', [0, 0.18, -0.35], [0, 0.1, -0.9], 0.012)
    const hosts = [[-4.25, 0.95, '#d8573c'], [-4.2, -0.6, '#6f9e5b']].map(([x, z, coat], i) => kit.person(mover, x as number, G + 0.06, z as number, { coat: coat as string, size: 1.15, turn: i ? 0.9 : 2.2 }))
    act('oldtown', mover, {
      seconds: 9.5,
      cues: [[0.1, () => sound.glide(500, 250)], [1.2, () => sound.tune('55 62 59 62 55 62 59 62', { bpm: 150, voice: 'wood' })], [5.1, () => sound.glide(250, 800, { dur: 0.6 })], [6.05, () => { sound.note(40, { voice: 'wood', vol: 0.3 }); sparks.burst(at(OLD, -4.82, G + 0.1, 0.8), { colors: ['#e9dcc0', '#cdbf9f'], n: 20 }) }], [7, () => sound.tune('67 71 74:2', { bpm: 220 })], ...[7, 7.6, 8.2].map((s): [number, () => void] => [s, () => sparks.burst(at(OLD, -4.65, G + 1.1, 0.4), { n: 7, colors: ['#ffffff', '#e6e6e6'], up: 0.9, speed: 0.15, gravity: -0.3, life: 1.4, size: 0.09 })])],
      play(t) {
        const away = t > 0.35 && t < 0.95, sail = ramp(t, 0.9, 4.9), z = lerp(-4.4, 0.25, sail), jump = ramp(t, 5.1, 6.05), bob = 0.03 * Math.sin(t * 4)
        const moving = t > 0.35
        raft.visible = tug.visible = moving && t < 9.2
        raft.position.set(-3.18, 0.05 + bob, z); tug.position.set(-3.18, bob, z + 1.35 - 0.05 * Math.sin(t * 4))
        const out = 1 - ramp(t, 7.4, 9.1); raft.position.z = z - 4.4 * (1 - out); tug.position.z += -4.4 * (1 - out) - 2.7 * ramp(t, 6.8, 7.4)
        rower.g.rotation.x = 0.3 * Math.sin(t * 4); rower.armL.rotation.x = rower.armR.rotation.x = -1.2 + 0.4 * Math.sin(t * 4)
        home.visible = !away; lady.g.visible = moving && t < 9.2
        const k = t < 0.36 ? 1 - ramp(t, 0.1, 0.35) : 1
        if (moving) home.position.set(lerp(-3.18, SLOT[0], jump), lerp(0.16 + bob, G, jump) + 1.3 * hop(t, 5.1, 6.05), z); else home.position.set(...SLOT)
        const squash = boing(t, 6.05, 18, 5) * 0.25
        home.scale.set(k * (1 + squash), Math.max(0.01, k * (1 - squash)), k * (1 + squash)); home.rotation.z = 0.05 * Math.sin(t * 3) * (moving ? 1 - jump : 0)
        lady.armR.rotation.z = moving ? 2.3 + 0.4 * Math.sin(t * 9) : 0; lady.g.position.y = 0.9
        for (const [i, p] of hosts.entries()) { p.armL.rotation.z = -hold(t, 1.5, 2, 9, 9.4) * (2.2 + 0.4 * Math.sin(t * 8 + i)); p.g.visible = t > 0; p.g.position.y = G + 0.06 + 0.12 * Math.abs(Math.sin(t * 7 + i)) * hold(t, 6.1, 6.3, 8, 8.4) }
      },
      focus: 0.3 * F * 1.2, look: [-4, 1.4, -0.1],
    })

    // ---------- labels on the wind ----------
    const WORKS = frame([0, 0], [-12.4, -0.9], -0.1, 1.2)
    kit.area(WORKS, '#a3bd84', [[-1.7, -1.5], [1.5, -1.5], [1.9, 3], [-2, 3]], { y: G, h: 0.24, soft: false })
    const cannery = kit.live(WORKS, 0, G + 0.24, 0)
    kit.house(cannery, '#fbf6ea', 0, 0, { w: 1.5, d: 1.7, h: 1.05, floors: 2, pitch: 0.34, roof: '#7d8790', chimney: false }); kit.disk(cannery, '#a8553f', 0.14, 2.1, -0.95, 0, -0.5, 0.1, 12)
    kit.sign(cannery, 'IDDIS', 0.24, 0.25, 0.42, 0.89, { bg: '#b8263a', ink: '#ffe9b0' })
    const thrower = kit.person(cannery, 0.05, 1.5, 0.5, { coat: '#3f6f9a', size: 1.3 }), pile = kit.live(thrower.g, 0, 0.25, 0.15)
    ;['#e8402f', '#f2c23a', '#3fa7a0'].forEach((c, i) => kit.box(pile, c, 0.2, 0.035, 0.14, 0, i * 0.04, 0))
    const labels = Array.from({ length: 16 }, (_, i) => { const g = kit.live(cannery), c = ['#e8402f', '#f2c23a', '#2f8f8a', '#3b5fa8', '#e98a2c'][i % 5]; kit.box(g, '#fff3d0', 0.32, 0.22, 0.012, 0, -0.11, 0); kit.box(g, c, 0.27, 0.17, 0.02, 0, -0.085, 0); kit.ball(g, '#fff3d0', 0.055, 0.01, 0, 0, 0.03, 0.018); return g })
    const kids = ([[-0.95, 2.5, '#d8573c'], [-0.3, 2.75, '#f2c23a'], [0.5, 2.55, '#5b9a63']] as const).map(([x, z, coat], i) => kit.person(cannery, x, 0.06, z - 0.55, { coat, size: 1.05, turn: Math.PI, hair: ['#e0b04a', '#6d4630', '#c9803a', '#2f2420'][i] }))
    const playing = kit.live(cannery); ([[-0.95, 2.5, '#d8573c'], [-0.3, 2.75, '#f2c23a'], [0.5, 2.55, '#5b9a63']] as const).forEach(([x, z, coat], i) => { const k = statue(playing, x, 0.06, z - 0.55, { coat, size: 1.05, turn: Math.PI, hair: ['#e0b04a', '#6d4630', '#c9803a'][i] }); k.head.rotation.x = -0.6 }) // the same three, at rest
    const thief = kit.gull(cannery, 0, 0, 0, 1.8)
    secret('iddis', cannery, {
      seconds: 9,
      cues: [[0.5, () => sound.glide(300, 900, { dur: 0.3 })], [0.9, () => sound.hiss({ from: 500, to: 1400, dur: 2.2, vol: 0.09 })], ...[2.6, 3, 3.5, 4, 4.4].map((s, i): [number, () => void] => [s, () => sound.note(72 + i * 2, { voice: 'glass', dur: 0.2 })]), [5.9, () => { sound.glide(1100, 700, { dur: 0.2, type: 'sawtooth', vol: 0.05 }); sound.glide(1100, 700, { dur: 0.2, delay: 0.25, type: 'sawtooth', vol: 0.05 }) }], [7.1, () => sound.tune('67 64 60:2', { bpm: 220, voice: 'wood' })]],
      idle(t) { playing.position.y = 0.06 * Math.max(0, Math.sin(t * 3)); thrower.head.rotation.y = 0.5 * Math.sin(t) },
      play(t) {
        pile.visible = t < 0.8; playing.visible = t === 0; kids.forEach((k) => (k.g.visible = t > 0))
        thrower.armL.rotation.x = thrower.armR.rotation.x = t < 0.8 ? -1.3 - 1.4 * ramp(t, 0.3, 0.8) : -2.7 * (1 - ramp(t, 6, 7)) - 1.3 * ramp(t, 8.6, 9)
        labels.forEach((g, i) => {
          const s = 0.8 + 0.06 * (i % 6), f = Math.max(0, t - s), fall = 1.9 + 1.7 * dice(i, 4), k = Math.min(1, f / fall), prize = i === 7
          const tx = -1.5 + 2.4 * dice(i, 1), tz = 1.5 + 1.4 * dice(i, 2)
          g.visible = t > s && t < 8.7 && !(prize && t > 7.6)
          g.position.set(lerp(0.05, tx, ramp(k, 0, 1)) + 0.3 * Math.sin(t * 2.6 + i) * (1 - k), lerp(1.95, 0.09, k) + 1.15 * hop(f, 0, fall * 0.75) + (prize ? 0 : 0), lerp(0.7, tz, k))
          const spin = k < 1 ? t * (3 + 3 * dice(i, 6)) : i
          g.rotation.set(k < 1 ? 0.6 * Math.sin(spin) : -Math.PI / 2, k < 1 ? 0.7 * Math.sin(spin * 0.7) : 0, k < 1 ? Math.sin(t * 3 + i) * 0.7 : i)
          g.scale.setScalar(prize ? 1.7 : 1)
          if (prize) { const w = ramp(t, 3.4, 4.2); if (t > 1) g.position.lerp(new T.Vector3(0.1, 0.95 + 0.06 * Math.sin(t * 5), 2.35), w); if (w > 0) g.rotation.set(0, 0, 0.15 * Math.sin(t * 5)) }
        })
        // The best one of all is held up for everyone to see. Everyone includes the gull.
        thief.visible = t > 4.8 && t < 8.2
        const g = part(t, 4.8, 6), a = part(t, 6, 8.2)
        thief.position.set(lerp(-3, 0.1, g) + 4 * a, 1.2 + 1.6 * (1 - g) ** 2 + 2.6 * a, 2.35 + 2.4 * a); thief.flap(t * 16)
        if (t > 5.95) { const l = labels[7]; l.position.copy(thief.position).add(new T.Vector3(0.1, -0.22, 0)) }
        kids.forEach((k, i) => {
          const run = hold(t, 1.6, 2, 4.2, 4.6), [hx, hz] = [[-0.95, 1.95], [-0.3, 2.2], [0.4, 1.95], [1.05, 2.15]][i], me = i === 1
          const close = me ? ramp(t, 3.2, 3.7) : 0
          k.g.position.set(hx + run * 0.45 * Math.sin(t * 3.1 + i * 1.9) + (me ? 0.4 * close - 0.4 * ramp(t, 8.4, 9) : 0), 0.06 + 0.38 * run * Math.abs(Math.sin(t * 5 + i)) + 0.45 * (me ? hop(t, 6.2, 6.7) + hop(t, 6.8, 7.3) : 0), hz + run * 0.3 * Math.cos(t * 2.6 + i))
          k.g.rotation.y = t === 0 ? Math.PI : lerp(Math.PI, i === 0 ? 0.6 : i === 1 ? 0 : -0.6, hold(t, 3.6, 4.2, 8.3, 8.9)) + run * Math.sin(t * 3 + i)
          const reach = Math.max(run * (0.7 + 0.3 * Math.sin(t * 9 + i)), me ? hold(t, 3.6, 4, 7.3, 7.7) : hold(t, 6, 6.2, 7.2, 7.6) * 0.8)
          k.armL.rotation.z = -2.6 * reach; k.armR.rotation.z = 2.6 * reach; k.head.rotation.x = t === 0 ? -0.6 : -0.5 * run - 0.4 * hold(t, 6, 6.2, 7.6, 8)
          k.walk(t * 14, 0.6 * run)
        })
      },
      focus: 0.27 * F * 1.2, look: [0.15, 1.7, 1.3], photo: 2.3,
    })

    // ---------- the colour street ----------
    const street = kit.live(frame([1.6, 0], [real(58.9727, 5.7331)[0] + 0.4, -2.9], -0.12), 0, G, 0), paints = ['#f07fae', '#f4c02c', '#35a79c', '#e4553d', '#6b5bc4']
    const row = paints.map((c, i) => {
      const look = { w: 0.7, d: 0.75, h: 0.66 + 0.14 * dice(i, 8), floors: 2, pitch: 0.5, chimney: i % 2 === 0 }, both = [c, '#d3d0c8'].map((col, k) => { const g = kit.live(street, i * 0.8, 0, 0); kit.house(g, col, 0, 0, { ...look, roof: k ? '#8c8a88' : ['#3d4a63', '#7c3f55', '#e8a23a', '#2f5f6a', '#c94f7a'][i], trim: k ? '#bdbab2' : '#ffffff' }); return g })
      return { fresh: both[0], dull: both[1] }
    })
    for (let i = 0; i < 2; i++) { const x = 0.35 + i * 1.15; kit.disk(street, '#ffffff', 0.13, 0.03, x, 0.24, 1.35); kit.rod(street, '#8a93a0', [x, 0, 1.35], [x, 0.25, 1.35], 0.02); for (const s of [-1, 1]) kit.disk(street, paints[(i * 2 + (s > 0 ? 1 : 0)) % 5], 0.07, 0.14, x + s * 0.22, 0, 1.35) }
    const barber = kit.person(street, -0.35, 0, 0.75, { coat: '#22202b', trousers: '#e4537a', hair: '#e4537a', size: 1.45 })
    const bottle = kit.live(barber.armR, 0.03, -0.17, 0.03); kit.disk(bottle, '#f4c02c', 0.035, 0.13, 0, -0.02, 0, 0.03, 10); kit.cone(bottle, '#ffffff', 0.02, 0.07, 0, 0.1, 0, 8)
    const doubter = kit.person(street, 2.5, 0, 1.35, { coat: '#6f7480', trousers: '#4b4f5a', hair: '#e8e6e0', size: 1.4, turn: -1.1 }), bun = kit.live(doubter.head), cane = kit.live(doubter.armR, 0.03, -0.15, 0)
    kit.ball(bun, '#ff5fa2', 0.105, 0, 0.1, -0.02, 0.085); for (let i = 0; i < 5; i++) kit.cone(bun, ['#ff5fa2', '#f4c02c', '#35a79c'][i % 3], 0.03, 0.12, -0.06 + i * 0.03, 0.15, -0.01, 6)
    kit.rod(cane, '#7a5a42', [0, 0, 0], [0, -0.18, 0.05], 0.013)
    const dab = (i: number) => 1.1 + i * 0.85
    act('dye', street, {
      seconds: 9.5,
      cues: [[0.2, () => sound.glide(600, 200, { dur: 0.5 })], ...paints.map((c, i): [number, () => void] => [dab(i) + 0.35, () => { sound.hiss({ from: 3000, to: 1800, dur: 0.25, vol: 0.08 }); sound.note([60, 64, 67, 72, 76][i], { voice: 'glass' }); sparks.burst(at(street, i * 0.8, 0.6, 0.6), { n: 16, colors: [c, '#ffffff'], up: 1.6, speed: 0.9 }) }]), [6.3, () => { sound.hiss({ from: 3000, to: 1800, dur: 0.4, vol: 0.1 }); sparks.burst(at(street, 2.5, 0.95, 1.35), { n: 26, colors: ['#ff5fa2', '#f4c02c', '#35a79c'], up: 1.8 }) }], [7, () => sound.tune('72:.5 76:.5 79:.5 76:.5 84', { bpm: 210 })]],
      idle(t) { barber.armR.rotation.z = 0.9 + 0.4 * Math.sin(t * 3); barber.head.rotation.y = 0.4 * Math.sin(t) },
      play(t) {
        row.forEach(({ fresh, dull }, i) => {
          const done = t < 0.3 || t > dab(i) + 0.35
          fresh.visible = done; dull.visible = !done
          const b = t > 1 ? boing(t, dab(i) + 0.35, 16, 5) * 0.2 : 0; fresh.scale.set(1 - b, 1 + b, 1 - b)
        })
        const steps = ramp(t, 1, 6), x = lerp(-0.35, 3.1, part(t, 0.9, 5.6)), back = ramp(t, 8.4, 9.4)
        barber.g.position.set(lerp(x, -0.35, back), 0, 0.75 + 0.05 * hold(t, 0.5, 1, 8, 9)); barber.walk(t * 9, 0.5 * (hold(t, 0.8, 1, 5.5, 5.7) + hold(t, 8.3, 8.5, 9.2, 9.4)))
        barber.g.rotation.y = (steps > 0 ? 1 : 0) * (2.3 * hold(t, 0.7, 1, 5.5, 5.8) - 0.9 * hold(t, 5.7, 5.9, 7.8, 8.2) - 1.57 * hold(t, 8.3, 8.4, 9.2, 9.4))
        const spray = paints.reduce((s, _, i) => s + hold(t, dab(i), dab(i) + 0.2, dab(i) + 0.4, dab(i) + 0.6), 0) + hold(t, 5.9, 6.1, 6.6, 6.9); barber.armR.rotation.z = 0.9; barber.armR.rotation.x = -1.7 * spray
        // The sceptic shakes his head. Then it is his turn.
        const pink = t > 6.35 && t < 9.2; bun.visible = pink; cane.visible = !(t > 7 && t < 9)
        doubter.g.visible = t > 0; doubter.head.rotation.y = 0.6 * Math.sin(t * 7) * hold(t, 1, 1.4, 5.6, 6); doubter.g.rotation.y = -1.1 * (1 - hold(t, 6.4, 6.8, 9, 9.4))
        const joy = hold(t, 6.8, 7.1, 8.8, 9.2); doubter.g.position.y = 0.25 * joy * Math.abs(Math.sin(t * 7)); doubter.armL.rotation.z = -2.5 * joy; doubter.armR.rotation.z = 2.5 * joy; doubter.g.rotation.z = 0.15 * joy * Math.sin(t * 7)
      },
      focus: 0.27 * F, look: [1.6, 1.5, 0.6], photo: 6.8,
    })

    // ---------- the cathedral: a saint and his weather ----------
    const saint = kit.live(HARBOUR)
    const cog = kit.live(saint); kit.ball(cog, '#7a4f33', 0.32, 0, 0.12, 0, 0.18, 0.66); kit.rod(cog, '#7a5a42', [0, 0.1, -0.1], [0, 1.25, -0.1], 0.03); kit.box(cog, '#f4ead2', 0.7, 0.55, 0.03, 0, 0.6, -0.14); kit.box(cog, '#b8263a', 0.1, 0.55, 0.035, 0, 0.6, -0.14); kit.box(cog, '#b8263a', 0.7, 0.1, 0.035, 0, 0.82, -0.14)
    const bishop = kit.person(saint, 0, 0, 0, { coat: '#f4efe2', trousers: '#c9a03c', hair: '#9b948c', size: 1.45 })
    kit.cone(bishop.head, '#f4efe2', 0.085, 0.2, 0, 0.12, 0, 4); kit.box(bishop.head, '#d9a53c', 0.13, 0.03, 0.13, 0, 0.11, 0); kit.box(bishop.g, '#d9a53c', 0.05, 0.2, 0.02, 0, 0.14, 0.1)
    const relic = kit.live(bishop.g, 0.13, 0.42, 0.08); kit.disk(relic, '#cfd6dd', 0.04, 0.22, 0, 0, 0, 0.032, 10); kit.disk(relic, '#e2b04a', 0.055, 0.04); kit.ball(relic, '#dfe5ea', 0.04, 0, 0.25, 0); for (let i = 0; i < 3; i++) kit.rod(relic, '#dfe5ea', [-0.022 + i * 0.022, 0.26, 0], [-0.03 + i * 0.03, 0.36, 0], 0.011)
    const storm = kit.live(saint), rain = kit.live(storm); for (const [u, v, r] of [[0, 0, 0.55], [0.55, -0.06, 0.4], [-0.55, -0.05, 0.42], [0.2, 0.2, 0.4]]) kit.ball(storm, '#7f8b9c', r, u, v, 0, r * 0.65, r * 0.8)
    for (let i = 0; i < 34; i++) { const x = -0.8 + 1.6 * dice(i, 1), y = -0.3 - 1.5 * dice(i, 2), z = -0.4 + 0.8 * dice(i, 3); kit.rod(rain, '#a9d8f0', [x, y, z], [x, y - 0.17, z], 0.014) }
    const flock = ([[-4.0, 2.3, '#3b7ea1', '#e8402f'], [-3.95, 3.35, '#6f9e5b', '#f2c23a'], [-0.35, 3.7, '#d8573c', '#3fa7a0']] as const).map(([x, z, coat, c], i) => { const p = kit.person(saint, x, G, z, { coat, size: 1.25, turn: [1.1, 1.7, -1.9][i] }), u = kit.live(p.g, 0.02, 0.62, 0); kit.lathe(u, c, [[0.3, 0], [0.24, 0.09], [0.1, 0.15], [0, 0.16]], 0, 0, 0, 10); kit.rod(u, '#5a4a40', [0, -0.3, 0.06], [0, 0.15, 0], 0.012); return { p, u } })
    const brolly = kit.live(saint, -1.9, G + 1.45, 3); kit.lathe(brolly, '#b8263a', [[1.5, 0], [1.25, 0.32], [0.7, 0.6], [0, 0.72]], 0, 0.35, 0, 10); kit.rod(brolly, '#4a3a34', [0, 0, 0], [0, 1.2, 0], 0.04)
    act('cathedral', saint, {
      seconds: 11,
      cues: [[0.2, () => sound.tune('60:2 64:2 62:2 67:3', { bpm: 130, voice: 'organ', vol: 0.09 })], [1, () => sound.hiss({ from: 2600, to: 2200, dur: 4.5, vol: 0.05 })], [5.5, () => sound.hiss({ from: 3200, to: 2400, dur: 4.5, vol: 0.09 })], ...[4.8, 5.1, 5.4].map((s): [number, () => void] => [s, () => sound.glide(200, 500, { dur: 0.12 })]), [7.6, () => { sound.glide(120, 500, { dur: 0.4, vol: 0.12 }); sound.tune('60 67 72 76:3', { bpm: 170, voice: 'organ', vol: 0.12, delay: 0.3 }) }]],
      play(t) {
        const on = t > 0.05 && t < 10.7, sail = ramp(t, 0.1, 3.4), walk = ramp(t, 3.8, 6.2)
        cog.visible = on; bishop.g.visible = on; storm.visible = on; storm.scale.setScalar(on ? 1 + 0.35 * ramp(t, 6.6, 7.4) : 1)
        cog.position.set(-3.15, 0.02 * Math.sin(t * 3), lerp(-4.6, 0.75, sail)); cog.rotation.z = 0.05 * Math.sin(t * 2.4)
        const ashore = ramp(t, 3.4, 3.9)
        bishop.g.position.set(lerp(-3.15, -3.0, walk), lerp(0.2, G, ashore) + 0.35 * hop(t, 3.4, 3.9), lerp(cog.position.z + 0.35, 1.95, ashore) + 1.05 * walk)
        bishop.g.rotation.y = 0.15 * hold(t, 3.8, 4.1, 6, 6.4); bishop.walk(t * 9, 0.6 * hold(t, 3.8, 4, 6, 6.2)); bishop.armR.rotation.x = -2.2; bishop.armR.rotation.z = 0.2
        relic.position.y = 0.42 + 0.12 * hold(t, 6.4, 6.8, 10, 10.5)
        const over = ramp(t, 6.3, 7.2)
        storm.position.set(lerp(bishop.g.position.x, -1.9, over), 2.5 + 1.1 * over, lerp(bishop.g.position.z, 3, over)); rain.position.y = -((t * 2.4) % 0.35)
        flock.forEach(({ p, u }, i) => { p.g.visible = on; const o = pop(part(t, 4.8 + i * 0.3, 5.1 + i * 0.3)) * (1 - ramp(t, 10.3, 10.6)); show(u, t > 4.8 ? o : 0); p.armR.rotation.x = t > 4.7 ? -2 : 0; p.armL.rotation.z = -2.4 * hold(t, 1.5, 1.8, 4.2, 4.6) * (0.9 + 0.1 * Math.sin(t * 9)) })
        const big = t > 7.6 ? pop(part(t, 7.6, 8.1)) * (1 - ramp(t, 10.2, 10.6)) : 0; show(brolly, big * 0.82)
      },
      focus: 0.33 * F * 1.2, look: [-2.5, 2.4, 2.2],
    })

    // ---------- the tower ----------
    const VALBERG = real(58.97197, 5.73126), knoll = kit.hill(root, VALBERG[0], VALBERG[1], 1.35, 0.7, { colors: ['#9cc070', '#a9a496', '#b7b0a4'], seed: 3 }), TY = Math.max(G, knoll(...VALBERG) - 0.05)
    const watch = kit.live(root, VALBERG[0], TY, VALBERG[1]); watch.rotation.y = -0.35; watch.scale.setScalar(1.15)
    kit.disk(watch, '#c9beac', 0.46, 1.35, 0, 0, 0, 0.42, 8); kit.disk(watch, '#aea391', 0.54, 0.1, 0, 1.33, 0, 0.54, 8); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; kit.box(watch, '#c9beac', 0.16, 0.16, 0.16, Math.cos(a) * 0.46, 1.43, Math.sin(a) * 0.46) }
    for (const y of [0.4, 0.88]) kit.box(watch, kit.window, 0.13, 0.22, 0.06, 0, y, 0.42)
    kit.disk(watch, '#b3a895', 0.2, 0.32, -0.16, 1.43, -0.16, 0.2, 10); kit.cone(watch, '#5f8074', 0.26, 0.24, -0.16, 1.75, -0.16, 10)
    const old = kit.person(watch, 0.1, 1.43, 0.2, { coat: '#3f5f8a', hair: '#e8e6e0', size: 1.3 }); kit.ball(old.head, '#f2f0ea', 0.075, 0, -0.03, 0.06, 0.13, 0.05); kit.ball(old.head, '#26324a', 0.1, 0, 0.13, -0.01, 0.05)
    const glassy = kit.live(old.head, 0.02, 0.07, 0.09); kit.rod(glassy, '#d9a53c', [0, 0, 0], [0, 0, 0.26], 0.028); kit.rod(glassy, '#8a5a2c', [0, 0, 0.14], [0, 0, 0.34], 0.036)
    const smokery = kit.live(watch, 1.9, G - TY, 1.2); kit.house(smokery, '#a5432e', 0, 0, { w: 0.62, d: 0.66, h: 0.44, roof: '#4b4a50', door: true }); const smoke = [0, 1, 2, 3].map((i) => { const g = kit.live(smokery); kit.ball(g, '#6d6a70', 0.17); g.name = 's' + i; return g })
    const crew = ['#e8402f', '#e8402f', '#e8402f'].map((coat, i) => { const p = kit.person(watch, 0, 0, 0, { coat, size: 1.15, hair: '#d9a53c' }); const b = kit.live(p.g, 0, 0.2, 0.17); kit.disk(b, '#8b98a8', 0.06, 0.11, 0, 0, 0, 0.075, 10); return { p, b, i } })
    const cook = kit.person(watch, 1.85, 0, 1.6, { coat: '#f4efe2', size: 1.25, hair: '#8a5a2c' }), kipper = kit.live(cook.armR, 0.04, -0.16, 0.05); kit.rod(kipper, '#8a6242', [0, 0, 0], [0, 0, 0.3], 0.013); for (let i = 0; i < 3; i++) { kit.ball(kipper, '#d99a3a', 0.035, 0, -0.1, 0.08 + i * 0.1, 0.1, 0.03); kit.cone(kipper, '#d99a3a', 0.04, 0.05, 0, -0.22, 0.08 + i * 0.1, 6) }
    const hut = (x: number, y: number, z: number) => at(watch, x, y, z)
    secret('tobias', watch, {
      seconds: 10,
      cues: [[2, () => sound.tune('50:.6 57:.6 50:.6 57:.6 50:.6 57:.6', { bpm: 230, voice: 'brass', vol: 0.12 })], ...[4.5, 4.85, 5.2].map((s): [number, () => void] => [s, () => { sound.hiss({ from: 1800, to: 500, dur: 0.5, vol: 0.18 }); sparks.burst(hut(1.85, 0.3, 1.75), { n: 24, colors: ['#8fd3ee', '#ffffff', '#5ab0d8'], up: 1.8, speed: 1.3, size: 0.06 }) }]), [6.2, () => sound.note(80, { voice: 'wood' })], [7.2, () => sound.tune('60 57 53:2', { bpm: 170, voice: 'wood', vol: 0.14 })]],
      idle(t) { old.g.rotation.y = 0.9 * Math.sin(t * 0.6) },
      play(t) {
        const see = ramp(t, 0.9, 1.4) * (1 - ramp(t, 9.4, 9.9))
        old.g.rotation.y = 0.9 * Math.sin(t * 2.4) * (1 - ramp(t, 0.7, 1.2)) * (t > 0 ? 1 : 0) + 1 * see; old.g.position.y = 1.43 + 0.12 * Math.abs(Math.sin(t * 9)) * hold(t, 1.8, 2, 3.6, 3.9)
        old.armL.rotation.z = -2.5 * hold(t, 1.8, 2, 3.7, 4); old.armR.rotation.x = -2 + 1.2 * hold(t, 6.8, 7, 9.2, 9.6); glassy.visible = t < 6.8 || t > 9.6; old.head.rotation.x = 0.5 * hold(t, 7, 7.3, 9, 9.4); old.head.rotation.z = 0.25 * Math.sin(t * 5) * hold(t, 7, 7.3, 9, 9.4)
        smoke.forEach((g, i) => { const f = (t * 0.6 + i / 4) % 1, big = hold(t, 0.5, 1.2, 5, 5.8); g.position.set(0.12 + 0.35 * f, 0.75 + 1.3 * f, -0.1); show(g, big * (0.5 + 1.3 * f) * (1 - f * 0.5)) })
        crew.forEach(({ p, b, i }) => {
          const k = ramp(t, 2.6 + i * 0.35, 4.2 + i * 0.35), throwing = hold(t, 4.3 + i * 0.35, 4.5 + i * 0.35, 4.8 + i * 0.35, 5.1 + i * 0.35)
          p.g.visible = t > 2.6 + i * 0.35 && t < 9.7
          p.g.position.set(lerp(-0.2, 1.42 - i * 0.32, k), G - TY, lerp(0.75, 1.95, k) + (i % 2) * 0.12); p.g.rotation.y = Math.PI / 2 - 0.3 * ramp(t, 5.4, 5.8); p.walk(t * 14 + i, 0.8 * (k > 0 && k < 1 ? 1 : 0))
          p.armL.rotation.x = p.armR.rotation.x = -0.9 - 1.1 * throwing; b.rotation.x = 1.6 * throwing; b.position.y = 0.2 + 0.15 * throwing
        })
        // Not a fire. Supper.
        cook.g.visible = t > 5.7 && t < 9.7
        cook.g.position.set(1.95, G - TY + 0.02, lerp(1.4, 1.95, ramp(t, 5.7, 6.2))); cook.g.rotation.y = -0.6; cook.armR.rotation.x = -1.6 * ramp(t, 6, 6.4); cook.head.rotation.y = 0.35 * Math.sin(t * 9) * hold(t, 6.2, 6.4, 7.2, 7.5)
      },
      focus: 0.29 * F * 1.15, look: [0.7, 2.1, 1.2], photo: 6.9,
    })

    // ---------- the oil ----------
    const steel = '#c9d0d4', museum = kit.group(root, real(58.97361, 5.73472)[0], 0.35, real(58.97361, 5.73472)[1]); museum.rotation.y = 0.9; museum.scale.setScalar(1.15)
    kit.box(museum, '#8f8a84', 1.5, 0.5, 0.75, -0.1, 0, 0.35); kit.box(museum, '#dfe3e2', 1.35, 0.6, 0.55, -0.1, 0.5, 0.35); kit.box(museum, kit.window, 1.2, 0.2, 0.57, -0.1, 0.72, 0.35)
    for (const [x, z, h] of [[0.75, -0.25, 1], [0.75, 0.45, 1.15], [0.3, -0.6, 0.85]]) { kit.disk(museum, steel, 0.27, h, x, 0.1, z, 0.27, 18); kit.disk(museum, '#7d878e', 0.3, 0.06, x, 0.1 + h, z, 0.3, 18); kit.rod(museum, '#6d6a66', [x, -0.4, z], [x, 0.1, z], 0.06) }
    const rig = kit.live(root, 10.5, 0, 9), yellow = '#f2b92e'; rig.rotation.y = -0.3; rig.scale.setScalar(1.15)
    for (const [x, z] of [[-0.6, -0.42], [0.6, -0.42], [-0.6, 0.42], [0.6, 0.42]]) kit.disk(rig, yellow, 0.1, 0.8, x, -0.05, z, 0.1, 12)
    const deck = kit.live(rig, 0, 0.72, 0)
    kit.box(deck, '#d8573c', 1.6, 0.16, 1.15); kit.box(deck, '#f4f1ea', 0.5, 0.34, 0.5, -0.5, 0.16, -0.25); kit.box(deck, kit.window, 0.4, 0.1, 0.52, -0.5, 0.3, -0.25); kit.disk(deck, '#4b7a5a', 0.3, 0.04, -0.5, 0.54, -0.25)
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) kit.rod(deck, yellow, [0.2 + a * 0.22, 0.16, -0.12 + b * 0.22], [0.2 + a * 0.06, 1.55, -0.12 + b * 0.06], 0.022)
    for (let i = 0; i < 4; i++) { const w = 0.22 - i * 0.04, y = 0.3 + i * 0.34; for (const s of [-1, 1]) { kit.rod(deck, yellow, [0.2 - w * s, y, -0.12 + w], [0.2 + w * s, y + 0.3, -0.12 + w], 0.014); kit.rod(deck, yellow, [0.2 + w, y, -0.12 - w * s], [0.2 + w, y + 0.3, -0.12 + w * s], 0.014) } }
    kit.rod(deck, steel, [0.75, 0.16, -0.4], [1.35, 0.75, -0.55], 0.025)
    const flame = kit.live(deck, 1.38, 0.76, -0.55); kit.ball(flame, kit.lit('#ff8a1f'), 0.16, 0, 0.16, 0, 0.25); kit.ball(flame, kit.lit('#ffe07a'), 0.09, 0, 0.12, 0.08, 0.15); kit.halo(flame, '#ff9a3a', 1.6, 0, 0.2, 0, { always: true, strength: 0.5 })
    const drill = kit.live(deck, 0.2, 0.16, -0.12); kit.box(drill, '#6d7680', 0.05, 1.3, 0.05); kit.box(drill, '#e8402f', 0.24, 0.05, 0.05, 0, 0.3, 0)
    const gush = kit.live(deck, 0.2, 1.6, -0.12); kit.lathe(gush, '#2a1c17', [[0, 0], [0.07, 0], [0.09, 0.7], [0.26, 1.0], [0.2, 1.12], [0, 1.15]], 0, 0, 0, 12); for (let i = 0; i < 6; i++) kit.ball(gush, '#2a1c17', 0.1, Math.cos(i * 1.05) * 0.32, 0.86 - (i % 2) * 0.12, Math.sin(i * 1.05) * 0.32)
    const boss = kit.person(deck, -0.35, 0.16, 0.35, { coat: '#8b98a8', trousers: '#5a6472', hair: '#c9803a', size: 1.3 }), bag = kit.live(deck); kit.box(bag, '#7a4a2c', 0.24, 0.17, 0.08); kit.box(bag, '#4a2c1a', 0.08, 0.04, 0.03, 0, 0.17, 0); kit.cone(boss.head, '#f3e3bd', 0.13, 0.05, 0, 0.13, 0)
    const hands = [0.45, 0.68].map((x, i) => { const p = kit.person(deck, x, 0.16, 0.42, { coat: '#e98a2c', trousers: '#e98a2c', size: 1.15, turn: i ? -0.5 : 0.4 }); kit.ball(p.head, '#f2c23a', 0.098, 0, 0.1, 0, 0.075); return p })
    const oily = kit.group(hands[0].g, 0, 0, 0); oily.name = 'oily'
    act('oil', rig, {
      seconds: 10,
      cues: [[0.4, () => sound.glide(70, 95, { dur: 4, type: 'sawtooth', vol: 0.05 })], [1.4, () => sound.tune('60 58 55:2', { bpm: 150, voice: 'wood' })], [4.3, () => { sound.note(33, { voice: 'wood', vol: 0.35, dur: 1 }); sound.hiss({ from: 200, to: 700, dur: 1.2, vol: 0.25 }) }], [5, () => { sound.hiss({ from: 500, to: 1200, dur: 3, vol: 0.15 }); sparks.burst(at(rig, 0.2, 3.2, -0.12), { n: 50, colors: ['#2a1c17', '#4a3024'], up: 2.4, speed: 1.8, size: 0.09, life: 1.6 }) }], [5.8, () => { sound.tune('60:.5 64:.5 67:.5 72', { bpm: 190, voice: 'brass' }); sparks.burst(at(rig, 0.2, 3.2, -0.12), { n: 40, colors: ['#2a1c17'], up: 2, speed: 1.6, size: 0.08, life: 1.5 }) }], [7, () => { sound.tune('84:.5 88:.5 91:.5 96', { bpm: 240, voice: 'glass' }); sparks.burst(at(rig, 0.2, 3.2, -0.12), { n: 60, colors: ['#ffd23f', '#f2b92e', '#fff0a8'], up: 2.6, speed: 2, size: 0.1, life: 1.8 }) }], [8, () => sparks.burst(at(rig, 0.2, 3.2, -0.12), { n: 50, colors: ['#ffd23f', '#f2b92e', '#fff0a8'], up: 2.4, speed: 2.2, size: 0.1, life: 1.6 })]],
      idle(t) { drill.rotation.y = t * 0.8 },
      play(t) {
        const work = t > 0 && t < 4.2, struck = ramp(t, 4.9, 5.3) * (1 - ramp(t, 9, 9.7)), shake = hold(t, 4.2, 4.4, 5.2, 5.6)
        drill.rotation.y = t * 9; drill.position.y = 0.16 - 0.12 * (work ? Math.abs(Math.sin(t * 1.5)) : 0)
        deck.rotation.set(0.02 * Math.sin(t * 50) * shake, 0, 0.025 * Math.sin(t * 43) * shake)
        gush.visible = struck > 0.01; gush.scale.set(1 + 0.1 * Math.sin(t * 17), Math.max(0.01, struck * (0.9 + 0.12 * Math.sin(t * 13))), 1 + 0.1 * Math.sin(t * 19)); gush.rotation.y = t * 3
        show(flame, struck * (1 + 0.15 * Math.sin(t * 21))); if (!struck) flame.visible = false
        // The boss has packed. He looks at his watch, leaves … and comes back rather fast.
        const leave = ramp(t, 2.2, 4) * (1 - ramp(t, 4.6, 5)), joy = hold(t, 5.1, 5.4, 9, 9.5)
        boss.g.visible = t > 0; boss.g.position.set(-0.35 - 0.3 * leave, 0.16 + 0.3 * joy * Math.abs(Math.sin(t * 8)), 0.35); boss.g.rotation.y = -1.4 * hold(t, 2.1, 2.3, 4.3, 4.6); boss.walk(t * 9, 0.6 * hold(t, 2.2, 2.4, 3.8, 4))
        boss.armL.rotation.x = -1.6 * hold(t, 0.8, 1, 1.9, 2.1); boss.head.rotation.x = 0.4 * hold(t, 0.8, 1, 1.9, 2.1); boss.head.rotation.y = 0.5 * Math.sin(t * 6) * hold(t, 1.2, 1.3, 1.8, 2)
        boss.armL.rotation.z = -2.6 * joy; boss.armR.rotation.z = 2.6 * joy
        const fly = part(t, 5.2, 7); bag.visible = t > 0 && (t < 6.95 || t > 9.6); bag.position.set(t < 5.2 || t > 9.6 ? boss.g.position.x + 0.2 * Math.cos(boss.g.rotation.y) : -0.15 - 1.8 * fly, t < 5.2 || t > 9.6 ? 0.17 + 0.05 : 0.3 + 4.4 * fly * (1 - fly) - 1.1 * fly * fly, 0.42 + 0.7 * (t < 9.6 ? fly : 0)); bag.rotation.z = t < 9.6 ? fly * 9 : 0
        hands.forEach((p, i) => { p.g.visible = t > 0; p.armL.rotation.z = -2.6 * joy; p.armR.rotation.z = 2.6 * joy; p.g.position.y = 0.16 + 0.28 * joy * Math.abs(Math.sin(t * 8 + 1 + i)); p.head.rotation.z = 0.35 * hold(t, 0.4, 1, 4, 4.2); p.armR.rotation.x = 0 })
      },
      focus: 0.31 * F * 1.15, look: [0, 2.8, 0],
    })

    // ---------- the swords ----------
    const field = kit.live(frame([0, 0], [-13, 8.3], -0.35, 1.25), 0, G, 0)
    kit.ball(field, '#a29a90', 1.5, 0, -0.05, 0, 0.42, 0.8); kit.ball(field, '#b5ada1', 0.8, 0.7, 0, 0.15, 0.4, 0.6); kit.ball(field, '#8f8881', 0.7, -0.85, 0, 0.1, 0.36, 0.6)
    const bronze = '#7f7a52', gilt = '#b0913f', blades = ([[-0.85, 0.2, 2.5], [0.05, 0.28, 2], [0.8, 0.3, 1.9]] as const).map(([x, y, h], i) => {
      const g = kit.live(field, x, y, 0), k = h / 2.5
      kit.cut(g, i ? '#8d8a68' : '#a08c4c', [[-0.045, -0.7], [0.045, -0.7], [0.14 * k, 0], [0.15 * k, h * 0.7], [-0.15 * k, h * 0.7], [-0.14 * k, 0]], 0.07); kit.box(g, bronze, 0.035, h * 0.62, 0.085, 0, 0.05, 0)
      kit.box(g, i ? bronze : gilt, 0.62 * k, 0.12, 0.16, 0, h * 0.7, 0); kit.disk(g, '#5d4636', 0.06, h * 0.2, 0, h * 0.7 + 0.1, 0, 0.055, 10); kit.ball(g, i ? bronze : gilt, 0.17 * k, 0, h * 0.94, 0, 0.13 * k, 0.09)
      return { g, y, h }
    })
    const vikings = [['#b8263a', '#e2b04a'], ['#3b6ea1', '#8a5a2c'], ['#4f8a54', '#c9803a']].map(([coat, hair], i) => { const p = kit.person(field, -1.4 + i * 0.5, 0.1, 1.1, { coat, hair, size: 1.35 }); kit.ball(p.head, hair, 0.07, 0, 0, 0.055, 0.09, 0.05); kit.cone(p.head, '#8b98a8', 0.095, 0.13, 0, 0.11, -0.01, 10); return p })
    const clang = [1.3, 1.95, 2.6], drop = [3.3, 3.75, 4.2]
    act('swords', field, {
      seconds: 10.5,
      cues: [[0.3, () => sound.glide(120, 500, { dur: 0.7, type: 'triangle' })], ...clang.map((s): [number, () => void] => [s, () => { sound.note(84, { vol: 0.16, dur: 0.6 }); sound.note(79, { voice: 'glass', dur: 0.5 }); sparks.burst(at(field, -0.1, 2.5, 0.1), { n: 18, colors: ['#fff3b0', '#ffd23f'], speed: 2, up: 1.2, life: 0.6 }) }]), ...drop.map((s, i): [number, () => void] => [s + 0.25, () => { sound.note(38 + i * 2, { voice: 'wood', vol: 0.35, dur: 0.8 }); sparks.burst(at(field, blades[i].g.position.x, 0.4, 0.3), { n: 20, colors: ['#b5ada1', '#8f8881'], up: 1.8 }) }]), ...[5.6, 6.2, 6.8].map((s): [number, () => void] => [s, () => sound.glide(140, 190, { dur: 0.3, type: 'sawtooth', vol: 0.05 })]), [7.3, () => sound.glide(500, 150, { dur: 0.3 })], [8.7, () => sound.tune('60 64 67:2', { bpm: 180, voice: 'brass', vol: 0.08 })]],
      play(t) {
        blades.forEach(({ g, y, h }, i) => {
          const up = t < drop[i] ? ramp(t, 0.3, 1) : 1 - part(t, drop[i], drop[i] + 0.25) ** 2, hit = clang.reduce((s, c) => s + Math.max(0, 1 - Math.abs(t - c) / 0.3), 0)
          g.position.y = y + 1.25 * up; g.rotation.z = up * (i === 0 ? -0.5 * hit + 0.25 : i === 1 ? 0.5 * hit - 0.25 : 0.65 * hit - 0.35) * (t < 3 ? 1 : 1 - ramp(t, 2.9, 3.2)) + boing(t, drop[i] + 0.25, 40, 6) * 0.06
          g.name = 'sword' + h
        })
        const on = t > 0.2 && t < 10.2, tug = hold(t, 5.3, 5.5, 7.2, 7.3), fallen = hold(t, 7.25, 7.5, 8.2, 8.6), peace = hold(t, 8.6, 8.9, 10, 10.3)
        vikings.forEach((p, i) => {
          const s = ramp(t, 4.6, 5.3), back = ramp(t, 8.2, 8.7)
          p.g.visible = on
          const [x0, x1, x2] = [-1.4 + i * 1.3, -0.95 + i * 0.42 - (i === 0 ? 0.42 : 0.1), -0.7 + i * 0.62]
          p.g.position.set(lerp(lerp(x0, x1, s), x2, back), lerp(0.12, 0.3, s) - 0.18 * back + 0.05 * fallen, lerp(1.25, 0.72, s) + 0.55 * fallen + 0.55 * back)
          p.g.rotation.y = lerp(0, Math.PI, hold(t, 0.3, 0.6, 8.2, 8.7)) + peace * (i === 0 ? 1.3 : i === 2 ? -1.3 : 0)
          p.g.rotation.x = -0.45 * tug * (0.7 + 0.3 * Math.sin(t * 10)) - 1.45 * fallen
          p.armL.rotation.x = p.armR.rotation.x = -1.5 * tug - 1.4 * peace * (1 + 0.15 * Math.sin(t * 14)); p.armL.rotation.z = -2.4 * (fallen + hold(t, 1.2, 1.3, 3, 3.2) * 0.8); p.armR.rotation.z = -p.armL.rotation.z
          p.walk(t * 10, 0.6 * hold(t, 4.6, 4.8, 5.2, 5.3)); if (tug || fallen || peace) p.armL.rotation.x = p.armR.rotation.x = -1.5 * tug - 1.4 * peace * (1 + 0.15 * Math.sin(t * 14))
        })
      },
      focus: 0.31 * F * 1.25, look: [-0.1, 2.4, 0.3],
    })

    // ---------- Shaggy Harald ----------
    const shore = kit.live(frame([0, 0], [-11, 11.9], -0.3, 1.1), 0, G, 0), HAIR = '#a8662c'
    kit.ball(shore, '#8f8881', 0.34, 0, 0.05, 0, 0.24, 0.3)
    const harald = kit.person(shore, 0, 0.12, 0.12, { coat: '#b8263a', trousers: '#4a3a34', hair: HAIR, size: 1.75 }); kit.box(harald.g, '#e2b04a', 0.2, 0.025, 0.16, 0, 0.2, 0)
    harald.legL.rotation.x = harald.legR.rotation.x = -1.2
    const mop = kit.live(harald.head, 0, 0.09, -0.03), train = kit.live(shore, 0.18, 0, -0.08), tidy = kit.live(harald.head), crown = kit.live(harald.head)
    for (let i = 0; i < 26; i++) { const a = dice(i, 1) * TAU, e = dice(i, 2) * 1.7 - 0.55, r = 0.1, x = Math.cos(a) * Math.cos(e) * r, y = Math.sin(e) * r, z = Math.sin(a) * Math.cos(e) * r; if (z > 0.035 && y < 0.05) continue; kit.ball(mop, ['#a8662c', '#8f5423', '#bb7a38'][i % 3], 0.045 + 0.02 * dice(i, 3), x, y, z) }
    for (let i = 0; i < 9; i++) { const a = -0.5 + i * 0.5; const c = kit.cone(mop, '#bb7a38', 0.025, 0.11, Math.cos(a) * 0.1, 0.06, -0.05, 6); c.rotation.z = -1.4 + a * 0.75 - 0.3 }
    for (let i = 0; i < 24; i++) { const k = i / 23; kit.ball(train, ['#a8662c', '#8f5423', '#bb7a38'][i % 3], 0.2 - 0.06 * k, 0.1 + 2.5 * k, 0.13 + 0.05 * dice(i, 1) + (k < 0.12 ? 0.2 : 0), 0.32 * Math.sin(k * 7) + 0.12 * (dice(i, 2) - 0.5), 0.13 - 0.04 * k, 0.15) }
    kit.ball(tidy, '#f3cf5a', 0.105, 0, 0.09, -0.02, 0.09); for (const s of [-1, 1]) kit.ball(tidy, '#f3cf5a', 0.045, s * 0.085, 0.01, -0.03, 0.1, 0.05); kit.ball(tidy, '#f3cf5a', 0.085, 0, 0, -0.07, 0.12, 0.045); kit.ball(tidy, '#f3cf5a', 0.05, 0.03, 0.155, 0.045, 0.03)
    kit.disk(crown, '#e2b04a', 0.085, 0.045, 0, 0.165, -0.01, 0.095, 12); for (let i = 0; i < 6; i++) kit.cone(crown, '#e2b04a', 0.025, 0.07, Math.cos(i * 1.047) * 0.08, 0.2, -0.01 + Math.sin(i * 1.047) * 0.08, 6)
    const years = ['Year 1', 'Year 5', 'Year 10'].map((s) => { const g = kit.live(shore, 0, 1.75, 0); kit.sign(g, s, 0.36); return g })
    const earl = kit.person(shore, -1.4, 0, 0.2, { coat: '#3b6ea1', hair: '#6d4630', size: 1.55, turn: Math.PI / 2 }), shears = kit.live(earl.g, 0.06, 0.34, 0.24)
    const jaws = [-1, 1].map((s) => { const j = kit.live(shears, 0, 0, 0); kit.box(j, '#cfd6dd', 0.03, 0.04, 0.38, 0, s * 0.012, 0.18); kit.ring(j, '#e8402f', 0.05, 0.014, 0, s * -0.03, -0.06).rotation.y = Math.PI / 2; return j })
    const nester = kit.gull(shore, 0, 0, 0, 1.3)
    secret('hair', shore, {
      seconds: 10,
      cues: [[0.5, () => sound.glide(200, 500, { dur: 3, type: 'triangle', vol: 0.05 })], ...[0.4, 1.6, 2.8].map((s, i): [number, () => void] => [s, () => sound.note(55 + i * 5, { voice: 'wood' })]), [3.7, () => sound.glide(900, 600, { dur: 0.2, type: 'sawtooth', vol: 0.04 })], ...[5.5, 5.8, 6.1].map((s): [number, () => void] => [s, () => { sound.note(90, { voice: 'wood', dur: 0.06, vol: 0.16 }); sparks.burst(at(shore, 0, 1.2, 0), { n: 14, colors: ['#a8662c', '#bb7a38'], up: 1.6 }) }]), [6.6, () => { sound.tune('67:.5 72:.5 76:.5 79:.5 84:2', { bpm: 220, voice: 'glass', vol: 0.13 }); sparks.burst(at(shore, 0, 1.35, 0.1), { n: 30, colors: ['#fff3b0', '#f3cf5a', '#ffffff'], up: 1.5, speed: 1.4 }) }]],
      idle(t) { mop.rotation.z = 0.1 * Math.sin(t * 2.2); harald.head.rotation.z = 0.08 * Math.sin(t * 1.1) },
      play(t) {
        const grow = ramp(t, 0.4, 4), cut = t > 6.25 && t < 9.8, off = part(t, 6.25, 7)
        mop.scale.setScalar(1.35 + 2.1 * grow * (t > 9.8 ? 0 : 1)); mop.position.set(cut ? 2.4 * off * 0.5 : 0, 0.09 + 0.1 * grow * (t < 9.8 ? 1 : 0) + (cut ? 0.7 * hop(off, 0, 1) - 0.5 * off : 0), -0.03 - 0.16 * grow * (t < 9.8 ? 1 : 0)); mop.visible = !(cut && off >= 1)
        mop.rotation.z = cut ? -2 * off : 0; harald.head.rotation.set(0, 0, 0)
        train.visible = t > 0.8 && t < 9.7; train.scale.set(Math.max(0.01, ramp(t, 0.8, 4.2)), 1, 1); train.position.x = 0.18 + 0.35 * ramp(t, 6.3, 6.8)
        tidy.visible = cut; crown.visible = cut
        years.forEach((g, i) => { const s = 0.4 + i * 1.2; show(g, t > s && t < (i < 2 ? s + 1.2 : 5) ? pop(part(t, s, s + 0.3)) * 1 : 0) })
        years.forEach((g) => (g.position.y = 1.55 + 0.75 * grow))
        nester.visible = t > 2.6 && t < 8; const land = ramp(t, 2.6, 3.7), flee = ramp(t, 6.2, 8)
        nester.position.set(lerp(3, 0.05, land) - 3 * flee, lerp(2.6, 1.78, land) + 1.6 * flee, -0.1); nester.flap(t * 14 * (land < 1 || flee > 0 ? 1 : 0)); nester.rotation.y = flee > 0 || land < 1 ? Math.PI : 2.4
        earl.g.visible = t > 4 && t < 9.7
        const come = ramp(t, 4, 5.2); earl.g.position.set(lerp(-2.6, -0.85, come) - 0.25 * ramp(t, 6.4, 6.8), 0, 0.15); earl.walk(t * 10, 0.6 * (come > 0 && come < 1 ? 1 : 0)); earl.armL.rotation.x = earl.armR.rotation.x = -1.6; const snip = hold(t, 5.2, 5.4, 6.2, 6.3); shears.position.y = 0.34 + 0.14 * snip; jaws.forEach((j, i) => (j.rotation.x = (i ? 1 : -1) * (0.12 + 0.3 * snip * Math.abs(Math.sin(t * 10)))))
        harald.g.position.y = 0.12 + 0.12 * Math.abs(Math.sin(t * 7)) * hold(t, 7, 7.2, 9, 9.4); harald.head.rotation.y = 0.55 * Math.sin(t * 3.5) * hold(t, 6.7, 7, 9, 9.5); harald.armR.rotation.z = 2.7 * hold(t, 7, 7.3, 9, 9.5); harald.armL.rotation.z = -2.7 * hold(t, 7, 7.3, 9, 9.5)
      },
      focus: 0.27 * F * 1.1, look: [0.6, 2.4, 0], photo: 4.6,
    })
    // His ship waits below.
    const ship = kit.live(root, -17.7, 0, 6.2); ship.rotation.y = 0.2; ship.scale.setScalar(1.2)
    kit.ball(ship, '#7a4f33', 0.95, 0, 0.1, 0, 0.17, 0.27); for (const s of [-1, 1]) { kit.tube(ship, '#7a4f33', [[s * 0.8, 0.15, 0], [s * 1.02, 0.35, 0], [s * 1.02, 0.62, 0], [s * 0.9, 0.7, 0]], 0.045); for (let i = 0; i < 6; i++) kit.ball(ship, ['#e2b04a', '#b8263a'][i % 2], 0.09, -0.52 + i * 0.21, 0.2, s * 0.25, 0.09, 0.03) }
    kit.rod(ship, '#7a5a42', [0, 0.1, 0], [0, 1.3, 0], 0.03); for (let i = 0; i < 5; i++) kit.box(ship, i % 2 ? '#b8263a' : '#fff3e0', 0.19, 0.66, 0.03, -0.38 + i * 0.19, 0.55, 0.04)
    every((t) => { ship.position.y = 0.03 * Math.sin(t * 1.4); ship.rotation.z = 0.03 * Math.sin(t * 1.1) })

    // ---------- roads ----------
    // The motorway to Sandnes, the road on to Bryne, one out to the swords, and one to the bridge.
    const ROADS: P2[][] = [[[3, 2.2], [3.7, 5], [3.6, 8.6], [3.7, 11.6], [4.9, 14], [7.4, 16.3], [9.6, 16.8]], [[5.9, 15.5], [5, 17.4], [4.7, 20], [5.2, 24.4]], [[-3.3, 5.8], [-5.4, 6.9], [-8.2, 6.7], [-10.4, 7.2]], [[3, -0.4], [4.5, -1.4], [5.35, -3.3]]]
    const tar = ROADS.map((r) => kit.path(root, '#7f8489', r, 0.5, { y: G + 0.022 }).curve.getSpacedPoints(40)), onRoad = (x: number, z: number, d: number) => tar.some((c) => c.some((p) => Math.hypot(p.x - x, p.z - z) < d))
    ROADS.slice(0, 2).forEach((r) => kit.path(root, '#e9e4d6', r, 0.03, { y: G + 0.028 }))
    kit.disk(root, '#7f8489', 0.6, 0.02, -10.7, G, 7.2)
    // Jærbanen: from the station behind Breiavatnet along the Gandsfjord to Sandnes, and south over the flat fields to Bryne.
    const RAILS: P2[] = [[5.2, 7.5], [6.4, 8.6], [7.1, 10.4], [6.9, 12.4], [6.1, 14], [6.4, 15.6], [6.9, 17.6], [6.5, 20], [6.8, 23.6]]
    const railway = kit.path(root, '#a39a90', RAILS, 0.4, { y: G + 0.034 }).curve; tar.push(railway.getSpacedPoints(50))
    for (let i = 0; i < 70; i++) { const p = railway.getPointAt((i + 0.5) / 70), d = railway.getTangentAt((i + 0.5) / 70); kit.box(root, '#6b5344', 0.07, 0.012, 0.34, p.x, G + 0.036, p.z).rotation.y = Math.atan2(-d.z, d.x) }
    for (const s of [-0.1, 0.1]) kit.path(root, '#5d6068', railway.getSpacedPoints(24).map((p, i): P2 => { const d = railway.getTangentAt(i / 24); return [p.x - d.z * s, p.z + d.x * s] }), 0.028, { y: G + 0.054 })
    kit.house(root, '#e8dcc4', 4.55, 8.25, { w: 0.6, d: 1.1, h: 0.45, y: G, turn: 0.6, roof: '#6d6a6a' }) // Stavanger station
    const turbines: P2[] = [[10.4, 21.8], [12.9, 20.4], [15.2, 19]]
    /** Drives along +x. */
    const tractor = (p: T.Object3D, c: string) => { const g = kit.live(p); kit.box(g, c, 0.42, 0.16, 0.2, 0.12, 0.16, 0); kit.box(g, c, 0.26, 0.2, 0.3, -0.14, 0.16, 0); kit.box(g, kit.glass('#cfe8f0', 0.6), 0.24, 0.2, 0.28, -0.14, 0.36, 0); kit.box(g, c, 0.3, 0.035, 0.34, -0.14, 0.56, 0); kit.rod(g, '#3b3f4c', [0.2, 0.3, 0.06], [0.2, 0.52, 0.06], 0.018); for (const s of [-1, 1]) { for (const [x, r] of [[-0.16, 0.18], [0.26, 0.11]]) { const w = kit.disk(g, '#22202b', r, 0.08, x, r, s * 0.19 - 0.04, r, 16); w.rotation.x = Math.PI / 2; const h = kit.disk(g, '#f2c23a', r * 0.45, 0.09, x, r, s * 0.19 - 0.045, r * 0.45, 10); h.rotation.x = Math.PI / 2 } } return g }

    // ---------- homes around the centre ----------
    const busy: [number, number, number][] = [[-0.3, 4, 2.3], [-3.2, 4.9, 1.6], [...quay(5.6, 1.85), 1.1], [...quay(7.4, 1.85), 1.5], [VALBERG[0], VALBERG[1], 1.9], [-0.7, 0.8, 1.9], [-1.2, -2.6, 1.4], [0.4, -2.4, 1.7], [2, -2.4, 1.3], [1.95, -4.8, 1.5], [BREIA[0], BREIA[1] + 0.2, 2.5], [-7.9, 9, 2.2], [-16.6, 0.9, 2.5], [-12.2, 0.6, 3.6], [-13, 8.3, 3], [-10.5, 12, 3.8], [-5.8, 10.4, 1.8], [-3, 14.4, 4.6], [-6, 13.6, 3], [-14.6, 11.3, 2.4], [-17, 11.8, 1.6], [-9.8, -1.8, 3.5], [-7, 2, 1.6], [4.55, 8.25, 1.15]]
    const homes: P2[] = [], plain = ['#ffffff', '#fbf7ee', '#f0d9a8', '#fffdf8', '#e3b98f', '#c9d3cf', '#ffffff']
    for (let i = -11; i < 6; i++) for (let j = -6; j < 8; j++) {
      const x = i * 1.75 + (j % 2) * 0.7 + 0.5 * dice(i + 20, j + 9), z = j * 1.65 + 0.5 * dice(j + 20, i + 9)
      if (busy.some(([a, b, d]) => Math.hypot(a - x, b - z) < d) || onRoad(x, z, 0.85) || [[-0.8, 0], [0.8, 0], [0, -0.8], [0, 0.8]].some(([a, b]) => !inside(x + a, z + b)) || dice(i + 30, j + 40) < (i < -8 ? 0.55 : 0.24)) continue
      if (dice(i + 11, j + 3) < 0.12) kit.tree(root, x, z, 0.75, G)
      else homes.push([x, z]), kit.house(root, plain[Math.floor(dice(i + 5, j + 60) * 7)], x, z, { w: 0.72, d: 0.86, h: 0.5 + 0.15 * dice(i + 9, j + 9), pitch: 0.6, y: G, turn: 0.576 - Math.PI / 2 * Math.round(dice(i + 7, j + 13)), roof: ['#c0593b', '#6d6a6a', '#b04c33', '#5a5f66'][Math.floor(dice(i + 2, j + 77) * 4)] })
    }
    // Skagen: warehouses with their gables to the harbour.
    ;[['#e3b98f', 5.6], ['#ffffff', 6.65], ['#c9d3cf', 7.7]].forEach(([c, d]) => { const [x, z] = quay(d as number, 1.85); kit.house(root, c as string, x, z, { w: 0.8, d: 0.95, h: 0.75, floors: 2, y: G, turn: 0.576 - Math.PI / 2, roof: '#6d6a6a' }) })
    const far: [number, number, string][] = [[-0.3, -10.4, '#ffffff'], [1.1, -10.1, '#c0452f'], [1.2, -12.7, '#ffffff'], [0.2, -11.7, '#f0d9a8'], [-0.9, -11.5, '#fbf7ee'], [12.8, 12.9, '#c0452f'], [13.2, 15, '#ffffff'], [2.2, 14.4, '#ffffff'], [8, 19.3, '#fbf7ee'], [8.7, 21.2, '#ffffff'], [11.2, 17.6, '#c0452f']]
    for (const [x, z, c] of far) kit.house(root, c, x, z, { w: 0.72, d: 0.86, h: 0.5, y: G, turn: dice(x, z) * 3, roof: '#6d6a6a' })
    // Sandnes, at the inner end of the Gandsfjord.
    ;([['#c98a62', 7.3, 14.7, 0.9, 0.9], ['#e8dcc4', 8.7, 15.6, 1, 0.75], ['#a9b7bd', 10, 15.7, 0.85, 1.1], ['#f0d9a8', 7.35, 13.3, 0.9, 0.7]] as const).forEach(([c, x, z, w, h]) => kit.block(root, c, w, h, 0.8, x, z, { y: G, turn: -0.2 }))
    const wild = (x: number, z: number) => !inside(x, z) || Math.hypot(x, z) > R - 0.6 || onRoad(x, z, 0.5) || far.some(([a, b]) => Math.hypot(a - x, b - z) < 0.95)
    kit.forest(root, 9.4, 18.6, 3.6, 26, { size: 0.7, height: () => G, seed: 4, skip: (x, z) => wild(x, z) || z < 17 || turbines.some(([a, b]) => Math.hypot(a - x, b - z) < 0.6) })
    kit.forest(root, -17.4, -4, 4.4, 40, { size: 0.8, height: () => G, seed: 9, skip: (x, z) => wild(x, z) || x > -15.4 || Math.hypot(x + 16.6, z - 0.9) < 2.5 || homes.some(([a, b]) => Math.hypot(a - x, b - z) < 0.95) })
    kit.forest(root, 15.8, 16.2, 3.4, 30, { size: 0.75, height: (x, z) => Math.max(G, ridge(x, z)), seed: 12, skip: wild })

    // ---------- traffic, wind and other everyday things ----------
    const line3 = (pts: [number, number, number][]) => new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p)))
    const lanes = [line3(ROADS[0].map(([x, z]) => [x, G + 0.03, z])), line3([[3.1, G + 0.03, -0.4], [4.5, G + 0.03, -1.4], ...BRIDGE])]
    const cars = ([['#e8402f', 0, 0.03, 0], ['#f4f1ea', 0, 0.026, 0.7], ['#2f6f8f', 0, 0.028, 1.4], ['#f2c23a', 1, 0.04, 0.3]] as const).map(([c, on, v, at0]) => ({ g: kit.car(root, c), on, v, at0 }))
    const heli = kit.live(root), rotor = kit.live(heli, 0, 0.42, 0)
    kit.ball(heli, '#e8402f', 0.34, 0.05, 0.2, 0, 0.17, 0.17); kit.ball(heli, '#2f3b4a', 0.15, 0.24, 0.23, 0, 0.11, 0.14); kit.rod(heli, '#ffffff', [-0.2, 0.24, 0], [-0.78, 0.3, 0], 0.035); kit.box(heli, '#e8402f', 0.1, 0.2, 0.03, -0.78, 0.26, 0); for (const s of [-1, 1]) kit.rod(heli, '#3b3f4c', [-0.15, 0.02, s * 0.13], [0.22, 0.02, s * 0.13], 0.018); for (const a of [0, 1]) kit.box(rotor, '#3b3f4c', a ? 0.05 : 1.2, 0.012, a ? 1.2 : 0.05)
    // Sola: the helicopters that carry workers out to the platforms.
    kit.disk(root, '#8b8f94', 0.62, 0.03, -14.4, G, 11.1); kit.ring(root, '#f2c23a', 0.45, 0.025, -14.4, G + 0.04, 11.1).rotation.x = Math.PI / 2
    const shuttle = line3([[-14.4, G + 0.05, 11.1], [-14.6, 2.2, 11.1], [-18.5, 4, 12], [-23, 4.6, 10], [-24.5, 4.8, 5], [-21, 4.4, 4.6], [-16.5, 3.6, 9.6], [-14.4, 2, 11], [-14.4, G + 0.05, 11.1]])
    const cruise = kit.boat(root, 0, 0, { len: 1.2, color: '#ffffff' }), fjord = line3([[13.6, 0, 7.4], [15.4, 0, 6], [16.6, 0, 3.4], [16.9, 0, 0.2], [16.7, 0, -3], [17.3, 0, -6.4], [18.7, 0, -10.2]])
    kit.box(cruise, '#3f8fae', 1, 0.05, 0.2, -0.1, 0.02, 0)
    for (const [x, z] of [[3, 3.6], [4.2, 6.8], [3.1, 10], [4.3, 12.4], [5.2, 15.6], [8.8, 16.3], [4.2, 18.8], [-6.9, 7.3], [4.1, -1.7], [-2.4, -5.3], [1.9, 1.9]]) kit.lamp(root, x, z, G)
    const spin = turbines.map(([x, z], i) => { kit.disk(root, '#f2f4f4', 0.075, 2.7, x, G, z, 0.045, 10); kit.box(root, '#f2f4f4', 0.12, 0.12, 0.3, x, G + 2.66, z + 0.04); const g = kit.live(root, x, G + 2.72, z + 0.22); for (let k = 0; k < 3; k++) { const b = kit.box(g, '#ffffff', 0.07, 1.05, 0.02); b.rotation.z = (k * TAU) / 3 } g.rotation.z = i; return g })
    const mower = tractor(JAEREN, '#c8322b'); mower.position.set(-3.3, G + 0.02, 5.2)
    // The local train to Bryne and back. The cars wait at the level crossing in Sandnes while it passes.
    const wagons = [0, 1].map((i) => { const g = kit.live(root), s = i ? -1 : 1; kit.box(g, '#f4f1ea', 0.8, 0.2, 0.22, 0, 0.06, 0); kit.box(g, '#d8402f', 0.82, 0.05, 0.225, 0, 0.06, 0); kit.box(g, '#6d7075', 0.74, 0.03, 0.18, 0, 0.26, 0); kit.box(g, kit.window, 0.62, 0.07, 0.23, -0.04 * s, 0.16, 0); kit.box(g, '#2f3b4a', 0.02, 0.09, 0.17, 0.405 * s, 0.15, 0); return g })
    const nearest = (c: T.Curve<T.Vector3>, x: number, z: number) => Array.from({ length: 401 }, (_, i) => i / 400).reduce((a, b) => { const p = c.getPointAt(a), q = c.getPointAt(b); return Math.hypot(q.x - x, q.z - z) < Math.hypot(p.x - x, p.z - z) ? b : a })
    const railLength = railway.getLength(), CROSS = Array.from({ length: 401 }, (_, i) => railway.getPointAt(i / 400)).map((p) => { const q = lanes[0].getPointAt(nearest(lanes[0], p.x, p.z)); return { x: q.x, z: q.z, d: Math.hypot(q.x - p.x, q.z - p.z) } }).reduce((a, b) => (b.d < a.d ? b : a))
    const crossRail = nearest(railway, CROSS.x, CROSS.z), crossRoad = nearest(lanes[0], CROSS.x, CROSS.z), roadLength = lanes[0].getLength(), waited = cars.map(() => 0)
    let before = 0
    every((t) => {
      const dt = Math.max(0, Math.min(0.1, t - before)), h0 = (t % 64) / 32, leg = Math.min(1, Math.max(0, ((h0 % 1) - 0.12) / 0.88)), ease = leg * leg * (3 - 2 * leg), at = 0.06 + 0.88 * (h0 < 1 ? ease : 1 - ease); before = t
      wagons.forEach((g, i) => { const k = at + (i ? -0.43 : 0.43) / railLength, p = railway.getPointAt(k), d = railway.getTangentAt(k); g.position.set(p.x, G + 0.05, p.z); g.rotation.y = Math.atan2(-d.z, d.x) })
      const closed = Math.abs(at - crossRail) * railLength < 2.8
      cars.forEach(({ on, v, at0 }, i) => {
        const u = ((t - waited[i]) * v + at0) % 2, gap = (u > 1 ? crossRoad - (2 - u) : u - crossRoad) * roadLength
        if (on === 0 && closed && gap < -0.55 && gap > -0.95) waited[i] += dt
      })
      cars.forEach(({ g, on, v, at0 }, i) => {
        const u = ((t - waited[i]) * v + at0) % 2, back = u > 1, k = back ? 2 - u : u, c = lanes[on], p = c.getPointAt(k), d = c.getTangentAt(k), s = back ? -1 : 1
        g.position.set(p.x - s * d.z * 0.1, p.y, p.z + s * d.x * 0.1); g.rotation.set(0, Math.atan2(-d.z * s, d.x * s), Math.asin(d.y * s), 'YZX')
        g.scale.setScalar(Math.max(0.01, 0.8 * Math.min(1, k * 16, (1 - k) * 16)))
      })
      const h = (t / 30) % 1, f = h < 0.25 ? 0 : (h - 0.25) / 0.75, e = f * f * (3 - 2 * f), p = shuttle.getPointAt(e), d = shuttle.getTangentAt(e)
      heli.position.copy(p); rotor.rotation.y = t * (f > 0 ? 22 : 3); if (Math.hypot(d.x, d.z) > 0.5) heli.rotation.y = Math.atan2(-d.z, d.x)
      const w = 0.5 - 0.5 * Math.cos(t * 0.09), q = fjord.getPointAt(w), n = fjord.getTangentAt(w), way = Math.sin(t * 0.09) >= 0 ? 1 : -1
      cruise.position.copy(q); cruise.position.y = 0.02; cruise.rotation.y = Math.atan2(-n.z * way, n.x * way)
      spin.forEach((g, i) => (g.rotation.z = -t * 1.1 + i))
      const m = Math.sin(t * 0.25); mower.position.x = -3.3 + 0.75 * m; mower.rotation.y = Math.cos(t * 0.25) >= 0 ? 0 : Math.PI
    })
    // A cruise ship, bigger than the street it came to see. It keeps outside the harbour here.
    const liner = kit.group(root, -6.4, 0, -11.4); liner.rotation.y = 0.5
    kit.cut(liner, '#ffffff', [[-2.3, 0], [2, 0], [2.7, 0.55], [-2.4, 0.55]], 0.85); kit.box(liner, '#1d3a72', 4.2, 0.07, 0.87, -0.1, 0.1, 0)
    for (let i = 0; i < 4; i++) { kit.box(liner, '#ffffff', 3.9 - i * 0.35, 0.2, 0.76, -0.2 - i * 0.1, 0.55 + i * 0.22, 0); kit.box(liner, kit.window, 3.7 - i * 0.35, 0.08, 0.78, -0.2 - i * 0.1, 0.61 + i * 0.22, 0) }
    kit.disk(liner, '#e8402f', 0.2, 0.42, -1.3, 1.4, 0, 0.15); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) kit.ball(liner, '#f2a23a', 0.12, -1.5 + i * 0.55, 0.62, s * 0.42, 0.05, 0.05)
    // Obrestad lighthouse, hay in white plastic, and sheep.
    kit.box(root, '#b5aea4', 0.4, 0.85, 0.4, -1.6, G, 18.4); kit.disk(root, '#d8402f', 0.17, 0.2, -1.6, G + 0.85, 18.4, 0.17, 10); kit.cone(root, '#d8402f', 0.2, 0.14, -1.6, G + 1.05, 18.4, 10); kit.ball(root, kit.glow('#ffe39a', '#fff1c9', 1.6), 0.1, -1.6, G + 0.96, 18.53); kit.house(root, '#ffffff', -0.9, 17.8, { w: 0.6, d: 0.75, h: 0.4, y: G, turn: 1.2, roof: '#6d6a6a' })
    for (const [x, z] of [[-1.3, 5.4], [-1.15, 5], [-1.35, 4.65], [-1.2, 5.15]]) kit.ball(JAEREN, '#f4f6f4', 0.17, x, G + 0.14, z, 0.16)
    for (const [x, z, a] of [[-9.2, 14.6, 0.4], [-8.3, 14.9, 2], [-7.4, 15.4, 1.1], [5.2, 21.6, 0.3], [6, 22.3, 2.4], [7.2, 22.9, 1]]) { const g = kit.group(root, x, G, z); g.rotation.y = a; kit.ball(g, '#f6f3ea', 0.17, 0, 0.2, 0, 0.13, 0.12); kit.ball(g, '#33302f', 0.06, 0.18, 0.24, 0); for (const [u, v] of [[-0.08, -0.05], [-0.08, 0.05], [0.09, -0.05], [0.09, 0.05]]) kit.rod(g, '#33302f', [u, 0, v], [u, 0.12, v], 0.016) }

    // ---------- Jæren: the crop nobody planted ----------
    const plot = kit.live(JAEREN, -6.2, G + 0.02, 4.55)
    const digger = kit.person(plot, -1, 0, -0.55, { coat: '#3f6f9a', trousers: '#4a4438', hair: '#c9a05a', size: 1.35 }); kit.ball(digger.head, '#6b5a45', 0.1, 0, 0.12, 0, 0.05); kit.box(digger.head, '#6b5a45', 0.12, 0.015, 0.07, 0, 0.1, 0.09)
    const crowbar = kit.live(digger.armR, 0.03, -0.15, 0); kit.rod(crowbar, '#3b3f4c', [0, 0.1, -0.05], [0, -0.22, 0.34], 0.016)
    const greys = ['#b5b0a8', '#98938d', '#c9c3b8'], stones = Array.from({ length: 8 }, (_, i) => { const g = kit.live(plot); kit.ball(g, greys[i % 3], 0.13, 0, 0, 0, 0.1, 0.11); return { g, s: 0.7 + i * 0.68, x: -0.98 + i * 0.27 } })
    const bully = kit.live(plot); kit.ball(bully, '#8f8a84', 0.32, 0, 0, 0, 0.26, 0.28); kit.ball(bully, '#a8a29a', 0.16, 0.16, 0.12, 0.08)
    act('jaeren', plot, {
      seconds: 10,
      cues: [...stones.map(({ s }, i): [number, () => void] => [s, () => { sound.note(40 + i, { voice: 'wood', dur: 0.2, vol: 0.22 }); sound.note(58 + i * 2, { voice: 'wood', dur: 0.1, delay: 0.5, vol: 0.12 }) }]), [6.6, () => sound.tune('67:.5 71:.5 74', { bpm: 190, voice: 'wood' })], [7.6, () => { sound.note(33, { voice: 'wood', dur: 0.8, vol: 0.35 }); sparks.burst(at(plot, 1.05, 0.1, 0.05), { n: 24, colors: ['#8a6a4a', '#6d5238'], up: 1.8, speed: 1 }) }], [8.2, () => sound.tune('58 53:2', { bpm: 150, voice: 'brass', vol: 0.06 })]],
      idle(t) { digger.head.rotation.y = 0.6 * Math.sin(t * 0.6) },
      play(t) {
        const gone = 1 - ramp(t, 9.4, 9.9)
        stones.forEach(({ g, s, x }) => { const k = part(t, s, s + 0.5); g.position.set(x, lerp(-0.1, 0.24, k) + 0.5 * hop(k, 0, 1), lerp(-0.3, -1.06, k)); show(g, t > s ? gone : 0) })
        const walk = part(t, 0.7, 5.9), busyNow = t > 0.7 && t < 5.9, home = ramp(t, 9.3, 9.9)
        digger.g.position.set(lerp(-1 + 2.05 * walk, -1, home), 0.4 * hop(t, 7.6, 8), lerp(-0.55 + 0.6 * ramp(t, 6, 6.5), -0.55, home)); digger.walk(t * 9, busyNow ? 0.35 : 0)
        digger.g.rotation.y = 0.9 * hold(t, 0.4, 0.7, 5.9, 6.2); digger.armR.rotation.x = busyNow ? -0.7 - 0.6 * Math.abs(Math.sin(((t - 0.7) / 0.68) * Math.PI)) : 0; digger.head.rotation.set(0.5 * hold(t, 8, 8.3, 9, 9.3), 0, 0.3 * Math.sin(t * 5) * hold(t, 8.2, 8.4, 9, 9.3))
        digger.armL.rotation.z = -2.6 * hold(t, 6.4, 6.7, 7.3, 7.6); crowbar.visible = t < 6.2 || t > 9.5
        bully.position.set(1.05, lerp(-0.3, 0.02, pop(part(t, 7.6, 7.9))), 0.42); show(bully, t > 7.55 ? gone : 0)
      },
      focus: 0.27 * F, look: [0, 1.1, 0],
    })

    // ---------- Bryne: best player gets the eggs ----------
    const ground = frame([0, 0], [1.9, 20.6], -0.15, 1.05)
    kit.area(ground, '#cfc8b8', [[-2.1, -1.75], [2.1, -1.75], [2.1, 1.3], [-2.1, 1.3]], { y: G - 0.03, h: 0.05, soft: false })
    for (let i = 0; i < 7; i++) kit.box(ground, i % 2 ? '#5fa646' : '#6fb653', 0.48, 0.02, 1.9, -1.44 + i * 0.48, G + 0.02, 0)
    for (const [x, z, w, d] of [[0, -0.88, 3.2, 0.03], [0, 0.88, 3.2, 0.03], [-1.6, 0, 0.03, 1.79], [1.6, 0, 0.03, 1.79], [0, 0, 0.03, 1.76], [1.2, -0.45, 0.03, 0.03]]) kit.box(ground, '#ffffff', w, 0.012, d, x, G + 0.035, z)
    kit.ring(ground, '#ffffff', 0.3, 0.012, 0, G + 0.045, 0).rotation.x = Math.PI / 2
    for (const s of [-1, 1]) { const x = s * 1.62; for (const z of [-0.42, 0.42]) kit.rod(ground, '#ffffff', [x, G, z], [x, G + 0.62, z], 0.022); kit.rod(ground, '#ffffff', [x, G + 0.62, -0.42], [x, G + 0.62, 0.42], 0.022); kit.box(ground, kit.glass('#ffffff', 0.3), 0.02, 0.6, 0.84, x + s * 0.2, G, 0) }
    for (const x of [-2, 2]) { kit.rod(ground, '#8b98a8', [x, G, -1.65], [x, G + 1.7, -1.65], 0.03); kit.box(ground, kit.glow('#fff6d8', '#e6ebee', 1.8), 0.4, 0.2, 0.06, x, G + 1.65, -1.62) }
    const club = kit.live(ground, 0, G + 0.03, 0)
    ;[['#3f7f3f', -1.15], ['#2f6fa8', 0]].forEach(([c, x]) => { const g = tractor(club, c as string); g.position.set(x as number, 0, -1.35); g.rotation.y = -Math.PI / 2; g.userData.live = false })
    const crowd = [-1.35, -0.95, -0.2, 0.2].map((x, i) => kit.person(club, x, 0.5, -1.38, { coat: i % 2 ? '#ffffff' : '#d2322c', size: 0.95, hat: '#d2322c' }))
    const keeper = kit.person(club, 1.4, 0, 0, { coat: '#f2c23a', trousers: '#22202b', hair: '#e0b04a', size: 1.2, turn: -Math.PI / 2 }), striker = kit.person(club, -0.5, 0, 0.1, { coat: '#3b6ea1', trousers: '#ffffff', hair: '#4a2f22', size: 1.2, turn: Math.PI / 2 }), ball = kit.live(club); kit.ball(ball, '#ffffff', 0.07); kit.ball(ball, '#22202b', 0.03, 0.045, 0.03, 0.02)
    const giver = kit.person(club, 0.6, 0, -1.2, { coat: '#6f8f5a', trousers: '#3a4660', hair: '#b8b2a8', size: 1.2 }), trays = kit.live(club)
    for (let i = 0; i < 4; i++) { kit.box(trays, '#a89a86', 0.34, 0.025, 0.26, 0, i * 0.085, 0); for (let k = 0; k < 12; k++) kit.ball(trays, k % 3 ? '#f3e2c8' : '#e3b98f', 0.034, -0.12 + (k % 4) * 0.08, 0.05 + i * 0.085, -0.08 + Math.floor(k / 4) * 0.08, 0.042) }
    const loose = kit.live(club); kit.ball(loose, '#f3e2c8', 0.05, 0, 0, 0, 0.062)
    const chick = kit.live(club); kit.ball(chick, '#ffd23f', 0.1, 0, 0.1, 0, 0.09); kit.ball(chick, '#ffd23f', 0.065, 0, 0.21, 0.03); kit.cone(chick, '#f08a2a', 0.02, 0.05, 0, 0.2, 0.09, 6).rotation.x = Math.PI / 2; for (const s of [-1, 1]) kit.ball(chick, '#22202b', 0.01, s * 0.03, 0.23, 0.085)
    secret('eggs', club, {
      seconds: 10.5,
      cues: [[0.3, () => sound.glide(2100, 2200, { dur: 0.4, vol: 0.07 })], [1.5, () => sound.note(45, { voice: 'wood', vol: 0.3 })], [1.95, () => { sound.note(52, { voice: 'wood', vol: 0.25 }); sound.hiss({ from: 700, to: 1300, dur: 1.8, vol: 0.14 }) }], [4.9, () => sound.tune('60:.5 64:.5 67:.5 72:2', { bpm: 190, voice: 'brass' })], [7.35, () => { sound.hiss({ from: 2500, to: 900, dur: 0.15, vol: 0.12 }); sparks.burst(at(club, 0.85, 0.1, 0.35), { n: 10, colors: ['#f3e2c8', '#ffd23f'], up: 1, speed: 0.6, size: 0.05 }) }], [7.7, () => sound.tune('91:.5 91:.5 93', { bpm: 260, voice: 'glass' })]],
      idle(t) { keeper.g.position.z = 0.22 * Math.sin(t * 1.6); keeper.g.position.y = 0.04 * Math.abs(Math.sin(t * 4)); striker.head.rotation.y = 0.4 * Math.sin(t); crowd.forEach((p, i) => (p.armR.rotation.z = 1.2 + 1.2 * Math.sin(t * 2 + i))) },
      play(t) {
        const run = ramp(t, 0.6, 1.5), fly = part(t, 1.5, 1.95), off = part(t, 1.95, 3), dive = hold(t, 1.55, 1.95, 2.7, 3.2), cheer = hold(t, 2, 2.2, 3.6, 4) + hold(t, 5, 5.2, 6.6, 7)
        striker.g.position.x = lerp(-0.5, 0.05, run); striker.walk(t * 13, 0.7 * hold(t, 0.6, 0.7, 1.5, 1.7)); striker.head.rotation.x = 0.5 * hold(t, 2.2, 2.6, 9.5, 10); striker.head.rotation.y = 0
        if (t > 10) striker.g.position.x = lerp(0.05, -0.5, part(t, 10, 10.4))
        ball.visible = t < 2.95 || t > 10; ball.position.set(t > 10 ? 0.15 : lerp(lerp(0.15, 1.4, fly), 0.3, off), t > 10 ? 0.07 : 0.07 + 0.42 * fly * (1 - off) + 0.7 * hop(off, 0, 1), t > 10 ? 0.1 : lerp(lerp(0.1, 0.36, fly), 1.5, off)); ball.rotation.z = -t * 9 * (t < 3 ? 1 : 0)
        const up = ramp(t, 3.2, 4), give = part(t, 4.6, 4.9), end = ramp(t, 9.9, 10.4)
        keeper.g.position.set(lerp(1.4, 1, up * (1 - end)), 0.3 * dive, 0.2 * dive); keeper.g.rotation.set(0, -Math.PI / 2 * (1 - up * (1 - end)), 0); keeper.g.rotateX(-1.2 * dive)
        keeper.armL.rotation.z = -2.7 * Math.max(dive, hold(t, 4.8, 5.1, 9.8, 10.2)); keeper.armR.rotation.z = -keeper.armL.rotation.z; keeper.head.rotation.x = 0.7 * hold(t, 7.4, 7.7, 9.6, 9.9)
        crowd.forEach((p, i) => { p.armL.rotation.z = -2.6 * cheer; p.armR.rotation.z = t ? 2.6 * cheer : 1.2; p.g.position.y = 0.5 + 0.12 * cheer * Math.abs(Math.sin(t * 9 + i)) })
        const come = ramp(t, 3.4, 4.6), away = ramp(t, 5.2, 6.4); giver.g.visible = t > 3.3 && t < 6.5; giver.g.position.set(lerp(0.6, 0.72, come), 0, lerp(lerp(-1.2, -0.25, come), -1.2, away)); giver.g.rotation.y = away > 0 ? Math.PI : 0.3; giver.walk(t * 11, 0.5 * (hold(t, 3.4, 3.5, 4.5, 4.6) + hold(t, 5.2, 5.4, 6.2, 6.4))); if (t < 4.9) giver.armL.rotation.x = giver.armR.rotation.x = -1.4
        const hands = giver.g.position; trays.visible = t > 3.3 && t < 10; trays.position.set(lerp(hands.x + 0.05, 1, give), lerp(0.42, 0.74, give), lerp(hands.z + 0.25, 0.02, give)); if (give === 1) { trays.position.set(1, 0.74, 0.02) } trays.rotation.z = 0.16 * Math.sin(t * 5) * hold(t, 5.6, 6.2, 7.2, 7.8)
        const drop = part(t, 6.8, 7.35); loose.visible = drop > 0 && drop < 1; loose.position.set(1 - 0.15 * drop, lerp(1.06, 0.06, drop * drop), 0.1 + 0.25 * drop); loose.rotation.z = drop * 5
        show(chick, t > 7.4 ? pop(part(t, 7.4, 7.7)) * (1 - ramp(t, 9.9, 10.3)) * 1.3 : 0); chick.position.set(0.85 - 0.25 * ramp(t, 8, 9), 0.1 * Math.abs(Math.sin(t * 9)) * hold(t, 7.7, 7.9, 9.4, 9.8), 0.35 + 0.15 * ramp(t, 8, 9))
      },
      focus: 0.27 * F, look: [0.4, 1.2, 0], photo: 7.9,
    })

    // ---------- Flørli: 4,444 steps ----------
    const cliff = kit.live(frame([0, 0], [20.45, 7.5], -0.85), 0, 0, 0), TOP = KH + 0.05, LONG = 2.8
    { const w = kit.cut(cliff, '#948d85', [[-0.6, -0.05], [LONG + 0.25, -0.05], [LONG + 0.1, 0.14], [0.05, TOP - 0.02], [-0.6, TOP - 0.02]], 1.5); w.rotation.y = -Math.PI / 2 }
    const STEPS = 30, step = (k: number): [number, number] => [lerp(0.16, TOP + 0.02, k), lerp(LONG, 0, k)]
    for (let i = 0; i < STEPS; i++) { const [y, z] = step(i / (STEPS - 1)); kit.box(cliff, i % 2 ? '#d9b27a' : '#c99b5f', 0.42, 0.05, 0.13, 0, y - 0.03, z) }
    { const [y0, z0] = step(0), [y1, z1] = step(1); kit.rod(cliff, '#5b6e5a', [-0.42, y0 + 0.08, z0], [-0.42, y1 + 0.04, z1], 0.075); for (const s of [0.24]) kit.rod(cliff, '#a87a4c', [s, y0 + 0.28, z0], [s, y1 + 0.28, z1], 0.014) }
    for (const [k, x, h] of [[0.12, 0.5, 0.5], [0.3, -0.6, 0.4], [0.45, 0.55, 0.45], [0.66, 0.5, 0.4], [0.8, -0.6, 0.4]]) { const [y, z] = step(k); kit.tree(cliff, x, z, h, y - 0.12, '#7fae55') }
    kit.area(cliff, '#a59d93', [[-1.2, 2.5], [1.6, 2.5], [1.7, 4.5], [-1.1, 4.5]], { h: 0.16 }); kit.house(cliff, '#f4efe2', 0.72, 3.5, { w: 0.75, d: 1, h: 0.6, floors: 2, pitch: 0.4, y: 0.16, roof: '#6d6a6a', chimney: false })
    const climber = kit.person(cliff, 0, 0, 0, { coat: '#e8402f', hat: '#f2c23a', size: 1.2 }), local = kit.person(cliff, 0, 0, 0, { coat: '#c04f8a', trousers: '#2b2f3a', hair: '#e4e2dc', size: 1.15, turn: Math.PI })
    const marks = ['1', '1000', '2500', '4443', '4444'].map((s) => { const g = kit.live(cliff); kit.sign(g, s, 0.4); g.rotation.y = 0.5; return g }), when = [0.5, 1.9, 3.9, 6.9, 8.2]
    const upTo = (t: number) => 0.06 + 0.3 * part(t, 0.5, 2) + 0.27 * part(t, 2.5, 4.2) + 0.33 * part(t, 5, 7) + 0.04 * part(t, 7.9, 8.2)
    secret('stairs', cliff, {
      seconds: 11,
      cues: [...Array.from({ length: 9 }, (_, i): [number, () => void] => [0.5 + i * 0.18, () => sound.note(55 + i, { voice: 'wood', dur: 0.1, vol: 0.14 })]), ...Array.from({ length: 6 }, (_, i): [number, () => void] => [2.6 + i * 0.3, () => sound.note(64 + i, { voice: 'wood', dur: 0.1, vol: 0.12 })]), ...Array.from({ length: 5 }, (_, i): [number, () => void] => [5.1 + i * 0.42, () => sound.note(70 + i, { voice: 'wood', dur: 0.12, vol: 0.1 })]), [4.3, () => sound.hiss({ from: 900, to: 400, dur: 0.5, vol: 0.1 })], [4.7, () => sound.tune('79:.5 81:.5 83', { bpm: 280, voice: 'glass' })], [8.3, () => { sound.tune('60:.5 64:.5 67:.5 72:2', { bpm: 190, voice: 'brass' }); sparks.burst(at(cliff, 0, TOP + 0.6, 0), { n: 30, colors: ['#ffd23f', '#ffffff', '#e8402f'] }) }]],
      idle(t) { climber.head.rotation.x = -0.35 + 0.15 * Math.sin(t * 0.8) },
      play(t) {
        const on = t > 0 && t < 10.6, k = on ? upTo(t) : 0.06, [y, z] = step(k), moving = (t > 0.5 && t < 2) || (t > 2.5 && t < 4.2) || (t > 5 && t < 7) || (t > 7.9 && t < 8.2), puffed = hold(t, 4.2, 4.4, 4.8, 5) + hold(t, 7, 7.2, 7.7, 7.9), top = ramp(t, 8.2, 8.6)
        climber.g.position.set(0, y + (moving ? 0.05 * Math.abs(Math.sin(t * 12)) : 0), z - 0.35 * top); climber.g.rotation.y = on ? Math.PI * hold(t, 0.2, 0.5, 8.6, 8.9) : 0; climber.g.rotation.x = 0.55 * puffed; climber.walk(t * 12, moving ? 0.8 : 0)
        const joy = hold(t, 8.8, 9, 10.1, 10.4); climber.armL.rotation.z = -2.6 * joy; climber.armR.rotation.z = 2.6 * joy; climber.head.rotation.x = on ? 0 : -0.35
        // Somebody who does this before breakfast.
        const quick = part(t, 3.2, 6), [ly, lz] = step(quick); local.g.visible = t > 3.1 && t < 10.6; local.g.position.set(lerp(0.13, 0.55, ramp(t, 6, 6.5)), ly + 0.05 * Math.abs(Math.sin(t * 16)) * (quick < 1 ? 1 : 0), lz - 0.4 * ramp(t, 6, 6.5)); local.walk(t * 16, quick > 0 && quick < 1 ? 0.8 : 0); local.g.rotation.y = Math.PI * (1 - ramp(t, 6.4, 6.8)); local.armR.rotation.z = 2.4 * hold(t, 7, 7.2, 10, 10.3) * (0.9 + 0.1 * Math.sin(t * 10))
        marks.forEach((g, i) => { const s = when[i], e = i < 4 ? when[i + 1] - 0.1 : 10.3; show(g, t > s && t < e ? pop(part(t, s, s + 0.3)) : 0); g.position.set(-0.75, y + 0.85, z + 0.1) })
        climber.g.scale.setScalar(1.2 * (t > 10.6 ? 1 - hold(t, 10.6, 10.7, 10.8, 11) : 1) + 0.001)
      },
      focus: 0.38 * F, look: [0, 4.2, 1.2], photo: 8.9,
    })

    // ---------- surf ----------
    const surf = kit.live(frame([0, 0], [-10.2, 16.9], -0.55), 0, 0, 0)
    const rider = kit.person(surf, 1.9, 0.12, -0.75, { coat: '#e98a2c', trousers: '#e98a2c', hair: '#e0b04a', size: 1.5 }); kit.ball(rider.head, '#f2c23a', 0.1, 0, 0.095, 0, 0.08); kit.disk(rider.head, '#f2c23a', 0.12, 0.015, 0, 0.085, 0.015)
    const plank = (c: string, trim: string, door = false) => { const g = kit.live(surf); if (door) { kit.box(g, c, 1.15, 0.06, 0.5, 0, 0, 0); const a = kit.box(g, trim, 1.2, 0.07, 0.06, 0, 0, 0); a.rotation.y = 0.4; const b = kit.box(g, trim, 1.2, 0.07, 0.06, 0, 0, 0); b.rotation.y = -0.4 } else { kit.ball(g, c, 0.62, 0, 0.03, 0, 0.04, 0.17); kit.box(g, trim, 1.05, 0.012, 0.03, 0, 0.065, 0) } return g }
    const board = plank('#ffffff', '#e8402f'), door = plank('#a5432e', '#fff4e6', true)
    const farmer = kit.person(surf, -1.2, 0.12, -0.95, { coat: '#3f6f9a', trousers: '#3a4660', hair: '#b8b2a8', size: 1.45 }); kit.ball(farmer.head, '#6b5a45', 0.1, 0, 0.12, 0, 0.055); kit.box(farmer.head, '#6b5a45', 0.12, 0.015, 0.07, 0, 0.1, 0.09)
    const rosa = cow(surf, -2.1, 0.14, -0.95, 0.5)
    const breaker = () => { const g = kit.live(surf); kit.cut(g, '#3f9fb5', [[-1.5, -0.02], [1.6, -0.02], [1.5, 0.2], [0.9, 0.55], [0.1, 0.72], [-0.7, 0.5], [-1.2, 0.2]], 0.34); for (let i = 0; i < 11; i++) kit.ball(g, i % 3 ? '#ffffff' : '#d9f1f5', 0.15 - 0.03 * dice(i, 1), -1.05 + i * 0.25, [0.27, 0.42, 0.56, 0.66, 0.73, 0.74, 0.7, 0.62, 0.5, 0.35, 0.2][i], 0.06 + 0.08 * dice(i, 2)); return g }
    const wave = breaker()
    const ride = (t: number, a: number) => part(t, a, a + 2.9)
    secret('surf', surf, {
      seconds: 9.6,
      cues: [[1.4, () => sound.hiss({ from: 300, to: 900, dur: 3.2, vol: 0.18 })], [1.7, () => sound.tune('64:.5 67:.5 69:.5 71:.5 69:.5 67:.5 64', { bpm: 200, voice: 'brass', vol: 0.05 })], [4.9, () => sound.glide(200, 130, { dur: 0.7, type: 'sawtooth', vol: 0.07 })], [5.6, () => sound.hiss({ from: 300, to: 900, dur: 3.2, vol: 0.18 })], [6, () => sound.tune('64:.5 67:.5 69:.5 71:.5 69:.5 67:.5 64', { bpm: 230, voice: 'wood', vol: 0.1 })], [7.4, () => sound.glide(210, 140, { dur: 0.8, type: 'sawtooth', vol: 0.09 })]],
      idle(t) { wave.visible = false; rider.armR.rotation.z = 1.2 + 0.4 * Math.sin(t * 4); rosa.head.rotation.z = 0.15 * Math.sin(t * 1.3) },
      play(t) {
        const one = ride(t, 1.6), two = ride(t, 5.7), x = (k: number) => lerp(2.5, -3.1, k), high = (k: number) => 0.28 * Math.sin(k * Math.PI)
        const first = t > 1.3 && t < 4.7, second = t > 5.4 && t < 8.8, k = second ? two : one
        wave.visible = first || second; const size = k < 1 ? ramp(k, 0, 0.15) * (1 - ramp(k, 0.88, 1)) : 0; wave.scale.set(1, Math.max(0.01, size), 1); wave.position.set(x(k) + 0.35, 0, 0.55); wave.rotation.y = 0.04 * Math.sin(t * 3)
        // First the oilman.
        const run = ramp(t, 0.5, 1.4), up = one > 0 && one < 1
        rider.g.position.set(one > 0 ? x(one) : lerp(1.9, 2.5, run), one > 0 ? 0.14 + high(one) : 0.12 + 0.2 * hop(t, 1.1, 1.6), one > 0 ? 0.95 - 1.7 * ramp(t, 4.4, 4.7) : lerp(-0.75, 0.95, run))
        rider.g.rotation.y = up ? -0.9 : 0; rider.g.rotation.z = up ? 0.12 * Math.sin(t * 5) : 0; rider.walk(t * 12, 0.7 * (run > 0 && run < 1 ? 1 : 0)); if (up) { rider.legL.rotation.x = 0.35; rider.legR.rotation.x = -0.35 } rider.armL.rotation.z = up ? -1.5 + 0.3 * Math.sin(t * 6) : 0; rider.armR.rotation.z = up ? 1.5 + 0.3 * Math.sin(t * 6) : 1.2
        if (t > 8.9) rider.g.position.set(1.9, 0.12, -0.75)
        const rest = t < 0.5 || t > 8.9; board.position.set(rest ? 2.45 : one > 0 ? x(one) : lerp(2.2, 2.5, run), rest ? 0.72 : one > 0 ? 0.05 + high(one) : 0.35 - 0.25 * run, rest ? -0.75 : one > 0 ? 0.95 - 1.5 * ramp(t, 4.4, 4.7) : lerp(-0.6, 0.95, run)); board.rotation.set(0, rest ? Math.PI / 2 : 0, rest ? Math.PI / 2 : up ? 0.12 * Math.sin(t * 5) - 0.1 : 0)
        // The farmer has watched carefully. So has the cow.
        const off = t > 5.3 && t < 9, y2 = 0.12 + high(two)
        farmer.head.rotation.y = t > 0 && t < 5 ? lerp(1.1, -1.1, one) : 0; farmer.armR.rotation.x = -2.4 * hold(t, 4.8, 5, 5.2, 5.4)
        door.visible = t > 5 && t < 9.1; door.position.set(off ? x(two) - 0.05 : -0.7, off ? y2 - 0.04 : 0.5, off ? 0.95 : -0.6); door.rotation.z = off ? 0.08 * Math.sin(t * 5) : 1.2
        farmer.g.position.set(off ? x(two) + 0.33 : -1.2, off ? y2 + 0.05 : 0.12 + 0.2 * hop(t, 4.8, 5.3), off ? 0.95 : -0.95); farmer.g.rotation.y = off ? -0.9 : 0; farmer.armL.rotation.z = off ? -1.5 + 0.3 * Math.sin(t * 7) : 0; farmer.armR.rotation.z = off ? 1.5 + 0.3 * Math.sin(t * 7) : 0
        rosa.g.position.set(off ? x(two) - 0.28 : -2.1, off ? y2 + 0.03 : 0.14, off ? 0.98 : -0.95); rosa.g.rotation.y = off ? Math.PI + 0.25 : 0.5; rosa.head.rotation.set(0, t > 0 && !off ? 0.6 - 1.2 * one : 0, off ? 0.3 : 0)
      },
      focus: 0.3 * F, look: [-0.4, 1.3, 0.2], photo: 7.3,
    })

    // ---------- the island of palms ----------
    const isle: P2 = [0, 0], FLOR = frame(isle, [8.2, -12.6], -0.3, 1.2)
    kit.area(FLOR, '#e9dcb4', [[-1.5, 0], [-0.8, -1.2], [0.7, -1.25], [1.6, -0.2], [1.1, 1.1], [-0.5, 1.35]].map(([x, z]): P2 => [isle[0] + x, isle[1] + z]), { h: 0.12, rim: R - 0.05 })
    kit.area(FLOR, '#92bd66', [[-1.25, 0], [-0.65, -1], [0.6, -1.05], [1.35, -0.15], [0.9, 0.9], [-0.4, 1.1]].map(([x, z]): P2 => [isle[0] + x, isle[1] + z]), { h: 0.22, rim: R - 0.15 })
    const eden = kit.live(FLOR, isle[0], 0.22, isle[1])
    kit.house(FLOR, '#ffffff', isle[0] + 0.35, isle[1] - 0.55, { w: 0.5, d: 0.5, h: 0.32, y: 0.22, roof: '#c0593b' })
    const pines = [[[-1.0, 0.1], [-0.82, -0.45]], [[-0.45, -0.85], [0.05, -0.95]], [[1.05, 0], [0.95, -0.55]]].map((pair, i) => { const g = kit.live(eden); for (const [x, z] of pair) kit.spruce(g, x, z, 1.0 + 0.2 * dice(i, x), 0, { color: '#2c6347' }); return g })
    const palmAt = ([[-0.42, 0.12, 1.15], [0.12, 0.3, 0.95], [-0.05, -0.28, 1.3]] as const).map(([x, z, h]) => { const g = kit.live(eden, x, 0, z); kit.tube(g, '#a5794e', [[0, 0, 0], [0.05, h * 0.5, 0], [0.02, h, 0]], 0.045); for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; kit.tube(g, i % 2 ? '#4fa550' : '#63b85a', [[0.02, h, 0], [0.02 + Math.cos(a) * 0.24, h + 0.12, Math.sin(a) * 0.24], [0.02 + Math.cos(a) * 0.46, h - 0.1, Math.sin(a) * 0.46]], 0.04) } kit.ball(g, '#8a5a2c', 0.05, 0.07, h - 0.05, 0.04); return { g, x, z } })
    const blooms = kit.live(eden); for (let i = 0; i < 16; i++) kit.ball(blooms, ['#ff5fa2', '#f4c02c', '#ffffff', '#e8402f'][i % 4], 0.055, -0.6 + 1.3 * dice(i, 1), 0.06, 0.4 + 0.4 * dice(i, 2))
    const green = kit.live(eden, 0.75, 0, 0.42); kit.box(green, kit.glass('#d6f1f0', 0.4), 0.55, 0.62, 0.6); for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) kit.rod(green, '#ffffff', [u * 0.27, 0, v * 0.3], [u * 0.27, 0.62, v * 0.3], 0.018); for (const v of [-1, 1]) { kit.rod(green, '#ffffff', [-0.27, 0.62, v * 0.3], [0, 0.85, v * 0.3], 0.018); kit.rod(green, '#ffffff', [0.27, 0.62, v * 0.3], [0, 0.85, v * 0.3], 0.018) } kit.rod(green, '#ffffff', [0, 0.85, -0.3], [0, 0.85, 0.3], 0.018)
    const owner = kit.person(eden, -0.15, 0, 0.75, { coat: '#ff8f3a', trousers: '#f3ead6', hair: '#d8d4cc', size: 1.3 }), hat = kit.live(eden); kit.disk(hat, '#f0d58a', 0.16, 0.02); kit.disk(hat, '#f0d58a', 0.085, 0.07, 0, 0.01, 0, 0.07, 12)
    const gale = [0, 1, 2, 3].map((i) => { const g = kit.live(eden); kit.tube(g, '#ffffff', [[-0.5, 0, 0], [-0.1, 0.06, 0], [0.25, 0, 0], [0.42, 0.1, 0], [0.32, 0.18, 0]], 0.022); g.name = 'wind' + i; return g })
    const lounger = kit.live(eden, -0.15, 0, 0.62); kit.box(lounger, '#e8402f', 0.24, 0.05, 0.34, 0, 0.1, 0.16); const lean = kit.box(lounger, '#ffffff', 0.24, 0.38, 0.05, 0, 0.1, -0.02); lean.rotation.x = -0.45
    const snow = kit.live(eden, 0, 2, 0); for (const [u, v, r] of [[0, 0, 0.5], [0.5, -0.05, 0.36], [-0.5, -0.05, 0.38], [0.15, 0.18, 0.36]]) kit.ball(snow, '#e3e9f0', r, u, v, 0, r * 0.6, r * 0.8)
    const flakes = kit.live(snow); for (let i = 0; i < 30; i++) kit.ball(flakes, '#ffffff', 0.035, -0.9 + 1.8 * dice(i, 1), -0.35 - 1.4 * dice(i, 2), -0.6 + 1.3 * dice(i, 3))
    secret('palms', eden, {
      seconds: 11.5,
      cues: [[0.3, () => sound.hiss({ from: 500, to: 900, dur: 2, vol: 0.18 })], [1.2, () => sound.glide(700, 250, { dur: 0.6 })], ...pines.map((_, i): [number, () => void] => [2.5 + i * 0.4, () => sound.note(48 + i * 2, { voice: 'wood', dur: 0.2 })]), ...[4.4, 4.7, 5].map((s, i): [number, () => void] => [s, () => { sound.glide(300 + i * 100, 800 + i * 100, { dur: 0.25 }); sparks.burst(at(eden, palmAt[i].x, 0.8, palmAt[i].z), { n: 12, colors: ['#63b85a', '#ff5fa2', '#f4c02c'] }) }]), [5.4, () => sound.tune('67:.5 71:.5 74 71:.5 74:.5 79:2', { bpm: 170, voice: 'wood' })], [8, () => sound.hiss({ from: 1200, to: 700, dur: 1, vol: 0.06 })], ...[8.7, 9, 9.3].map((s): [number, () => void] => [s, () => sound.glide(300, 500, { dur: 0.12 })])],
      idle(t) { palmAt.forEach(({ g }, i) => (g.rotation.z = 0.05 * Math.sin(t * 1.2 + i))) },
      play(t) {
        const bare = t > 0.25
        pines.forEach((g, i) => show(g, !bare ? 1 : pop(part(t, 2.5 + i * 0.4, 2.8 + i * 0.4)) * (t > 2.5 + i * 0.4 ? 1 : 0)))
        palmAt.forEach(({ g, x, z }, i) => { const s = 4.4 + i * 0.3, in_ = part(t, 8.6 + i * 0.3, 9.4 + i * 0.3), out = t > 11 ? 1 - ramp(t, 11, 11.4) : 1; show(g, !bare ? 1 : t > s ? pop(part(t, s, s + 0.35)) * lerp(1, 0.55, in_ * out) : 0); g.position.set(lerp(x, 0.62 + i * 0.13, in_ * out), 0.35 * hop(in_, 0, 1) * out, lerp(z, 0.32 + (i % 2) * 0.2, in_ * out)); g.rotation.z = 0 })
        show(blooms, !bare ? 1 : t > 4.6 ? pop(part(t, 4.6, 5)) : 0)
        const blow = hold(t, 0.3, 0.6, 3.6, 4)
        gale.forEach((g, i) => { const k = (t * 0.7 + i * 0.27) % 1, wall = ramp(t, 3.1, 3.7); g.visible = blow > 0.05; g.position.set(lerp(-2.6, lerp(2.2, -1.2, wall), k), 0.3 + i * 0.28 + wall * k * 1, 0.5 - i * 0.25); g.scale.setScalar(Math.max(0.01, blow * Math.sin(Math.PI * k) * 1.2)) })
        const sit = ramp(t, 5.4, 5.8) * (1 - ramp(t, 11, 11.4)), lost = part(t, 1, 2.2), cold = ramp(t, 7.8, 8.4)
        owner.g.position.set(lerp(-0.15 + 0.12 * Math.sin(t * 3) * hold(t, 2.4, 2.6, 4.2, 4.4), -0.15, sit), 0.02 * sit, 0.75 - 0.02 * sit); owner.g.rotation.x = -0.3 * sit; owner.g.rotation.z = -0.28 * blow * (1 - ramp(t, 3, 3.6)) * (0.8 + 0.2 * Math.sin(t * 14)); owner.legL.rotation.x = owner.legR.rotation.x = -1.3 * sit
        owner.armR.rotation.z = 2.4 * hold(t, 1.1, 1.3, 2, 2.3) + 1.8 * hold(t, 5.9, 6.2, 7.5, 7.8); owner.armL.rotation.z = -1.8 * hold(t, 5.9, 6.2, 7.5, 7.8); owner.armL.rotation.x = owner.armR.rotation.x = -1.4 * cold * (1 - ramp(t, 11, 11.4))
        hat.visible = t < 2.2 || t > 5.6; const on = t < 1 || t > 5.6
        if (on) hat.position.set(owner.g.position.x - Math.sin(owner.g.rotation.z) * 0.66, 0.665 - 0.05 * sit, 0.72 - 0.2 * sit); else hat.position.set(-0.15 + 3 * lost, 0.665 + 1.2 * Math.sin(lost * 3), 0.75); hat.rotation.z = on ? 0 : -9 * lost
        lounger.visible = t > 5.2 && t < 11.3
        snow.visible = t > 7.4 && t < 11.3; snow.scale.setScalar(Math.max(0.01, ramp(t, 7.4, 8) * (1 - ramp(t, 10.8, 11.3)))); flakes.position.y = -((t * 0.5) % 0.4)
      },
      focus: 0.26 * F * 1.2, look: [0, 1.7, 0.2], photo: 6.6,
    })
  },
})
