import * as T from 'three'
import { defineScene } from '@/core/types'
import type { P2, Paint } from '@/engine/kit'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { map } from '@/engine/geo'
import place from './location'

// True to the map: north is -z. Seen from the south-west, over the harbour. The town lies between the river Otra in the
// east and the western harbour, with the island Odderøya in the south. The zoo and the white towns are north-east, Lindesnes west-south-west, Setesdal north.
const real = map({ center: [58.146, 7.997], perKm: 14, near: 0.6, far: 0.3, shift: [2, -4] })
const R = 26
const arc = (from: number, to: number): P2[] => Array.from({ length: 13 }, (_, i) => { const a = ((from + ((to - from) * i) / 12) * Math.PI) / 180; return [Math.sin(a) * (R + 0.6), -Math.cos(a) * (R + 0.6)] })
const MAIN: P2[] = [[-20.6, -0.5], [-19.6, 2], [-18.9, 4.5], [-17.6, 6.6], [-16, 7.6], [-15.9, 9.6], [-16.4, 11.6], [-15.2, 12.6], [-13.3, 12], [-12.6, 10], [-12.6, 6.9], [-11, 6.4], [-10.1, 3.5], [-10.8, 0], [-9.6, -3.4], [-7, -4.9], [-4.9, -4.7], [-3.9, -3], [-3.1, 0], [-2.2, 2.1], [-0.8, 2.9], [1.6, 3.1], [4, 2.5], [6.6, 1.5], [7.7, -0.6], [6.7, -2.6], [5.3, -5.4], [3.5, -9], [1.3, -11.6], [-0.5, -14], [-1.1, -18], [-1.2, -22], ...arc(357, 268)]
const EAST: P2[] = [[0.9, -22], [1, -18], [1.5, -14.3], [3.1, -12.2], [5.2, -9.6], [7, -6], [8.4, -3.7], [10.2, -2.9], [12.2, -3.7], [14.4, -5], [15.9, -5.6], [17.4, -8], [18.6, -8.5], [20.4, -7.3], [22.6, -6], [24.2, -7], ...arc(72, 3)]
const ODDEROYA: P2[] = [[-1.1, 4.5], [1.8, 4.3], [4.6, 3.8], [6.8, 4.7], [7.7, 7], [8.4, 10], [7.6, 12.9], [5.4, 13.9], [3.6, 13.6], [2.3, 12.5], [2, 11.2], [0.9, 10.3], [-0.6, 8.8], [-1.3, 6.4]]
const inside = (land: P2[], x: number, z: number) => land.reduce((yes, [a, b], i) => { const [c, d] = land[(i || land.length) - 1]; return b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a ? !yes : yes }, false)

export default defineScene(place, {
  view: { yaw: -40, pitch: 38, distance: 68, target: [-0.4, 0, 0.4], portrait: { yaw: -40, pitch: 47, distance: 74, target: [0, 6.5, 1] } },
  sky: { day: ['#4fa9e2', '#dff3fb'] },
  build({ kit, root, sound, sparks, secret, act, every, night }) {
    const G = 0.3, F = 37 / 68
    const granite = '#dcc4b2', granite2 = '#c9ae9c', turf = '#9cc777', white = '#fffdf6', tile = '#c4573d'
    kit.island(root, { r: R, top: kit.water('#1f86c2', '#8fdcec'), soil: '#8a6248' })

    /** A piece of the scene with its own drawing: `from` on the drawing lands on `to` on the map, turned and scaled about the ground. */
    const frame = (from: P2, to: P2, turn: number, size = 1) => { const g = kit.group(root, to[0], G, to[1]); g.rotation.y = turn; g.scale.setScalar(size); return kit.group(g, -from[0], -G, -from[1]) }
    const DOM = real(58.1461, 7.9947)
    const GRID = frame([-1.3, -3.6], DOM, -1.18, 1.1) // its own +x runs south-south-east, along Markens gate
    const HARBOUR = frame([-3.85, -1.2], [2.3, 7.7], -1.35, 1.1), SILO = frame([0, 0], [3.7, 10.9], -1.35), FORT = frame([5.5, 0.1], [9, 0.7], 0.1, 1.15), SHOP = frame([3.6, -1.4], [-1.75, 0.3], -0.6, 1.15)
    const JULIUS = frame([7.8, -4.7], [12.4, -8.3], -0.7, 1.25), CARDAMOM = frame([9.1, -2], [15.6, -12.3], -0.6, 1.25), LAKE = frame([9.4, 2.6], [12.9, -18.3], -0.7, 1.2)
    const WHITE = frame([0, 0], [21, -9.2], -0.55, 1.1), TERJE = frame([-6.8, 2.1], [20, -3], -1.013), SUNNY = frame([1.2, 3.5], [10, 15], -0.7, 1.25)
    const CAPE = frame([-7, 5.8], [-14.6, 10.8], -0.7, 1.1), UNDER = frame([-1.5, 12], [-8.2, 5.2], 1), POST = frame([-1.7, 2.4], [-7.6, 14.2], -0.4, 1.1), VALLEY = frame([-6.9, -4.6], [-4.4, -16.6], -0.6, 1.25)

    // ---------- small helpers ----------
    const size = (g: T.Object3D, k: number) => { g.visible = k > 0.01; g.scale.setScalar(Math.max(0.01, k)) }
    const spot = (g: T.Object3D, x = 0, y = 0, z = 0) => g.localToWorld(new T.Vector3(x, y, z))
    /** A person who only has to stand there: all in one piece, so a whole crowd costs a single draw. */
    const statue = (...a: Parameters<typeof kit.person>) => { const p = kit.person(...a); for (const o of [p.g, p.head, p.armL, p.armR, p.legL, p.legR]) o.userData.live = false; return p }
    type Dress = { trousers?: string; hair?: string; skin?: string; skirt?: string }
    /** One still body, for the crowds. */
    const doll = (p: T.Object3D, coat: Paint, { trousers = '#3a4660', hair = '#6d4630', skin = '#f0c09a', skirt }: Dress = {}) => {
      const g = kit.live(p)
      if (skirt) kit.lathe(g, skirt, [[0, 0], [0.13, 0], [0.09, 0.17], [0, 0.2]], 0, 0.02, 0, 10)
      else for (const s of [-1, 1]) kit.box(g, trousers, 0.065, 0.18, 0.08, s * 0.045, 0, 0)
      kit.lathe(g, coat, [[0, 0], [0.105, 0], [0.1, 0.09], [0.075, 0.19], [0, 0.22]], 0, 0.14, 0, 10)
      kit.ball(g, skin, 0.09, 0, 0.43, 0); kit.ball(g, hair, 0.093, 0, 0.455, -0.022, 0.078)
      for (const s of [-1, 1]) { kit.ball(g, '#241d2b', 0.012, s * 0.034, 0.435, 0.084); kit.rod(g, coat, [s * 0.08, 0.32, 0], [s * 0.115, 0.19, 0.03], 0.026) }
      return g
    }
    const curve = (pts: P2[], y = 0) => new T.CatmullRomCurve3(pts.map(([x, z]) => new T.Vector3(x, y, z)))
    /** Puts something that faces +x on a curve, nose first. */
    const sail = (g: T.Object3D, c: T.CatmullRomCurve3, k: number, back = false) => {
      const u = Math.min(1, Math.max(0, k)), d = c.getTangentAt(u)
      g.position.copy(c.getPointAt(u))
      g.rotation.y = Math.atan2(-d.z, d.x) + (back ? Math.PI : 0)
    }
    const splash = (at: T.Vector3, n = 26) => { sound.hiss({ from: 1500, to: 400, dur: 0.5, vol: 0.16 }); sparks.burst(at, { n, colors: ['#ffffff', '#bfeaf5'], up: 2.4, speed: 0.8, gravity: 5, size: 0.08 }) }
    /** A low, ice-polished rock with some heather on top. */
    const skerry = (x: number, z: number, r: number, h = 0.25, green = 0.55, seed = 1, p: T.Object3D = root) => {
      const ringOf = (k: number, s: number): P2[] => Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * TAU, q = r * k * (0.86 + 0.26 * dice(i, seed + s)); return [x + Math.cos(a) * q, z + Math.sin(a) * q * 0.86] })
      kit.area(p, '#a99184', ringOf(1.08, 0), { y: -0.02, h: 0.07 })
      kit.area(p, granite2, ringOf(1, 0), { h: h * 0.55 })
      kit.area(p, granite, ringOf(0.86, 0), { h })
      if (green) kit.area(p, turf, ringOf(green, 3), { h: h + 0.03 })
    }

    // ---------- the mainland ----------
    /** The same outline, a little wider: the bare rock that the sea has washed clean. */
    const washed = (o: P2[], d: number) => o.map(([x, z], i): P2 => { const [a, b] = o[(i + o.length - 1) % o.length], [e, f] = o[(i + 1) % o.length], n = Math.hypot(e - a, f - b) || 1, u = (f - b) / n, v = -(e - a) / n, s = inside(o, x + u * 0.2, z + v * 0.2) ? -d : d; return [x + u * s, z + v * s] })
    for (const land of [MAIN, EAST, ODDEROYA]) { kit.area(root, granite2, washed(land, 0.3), { h: 0.14, rim: R - 0.01 }); kit.area(root, turf, land, { h: G, rim: R }) }
    kit.area(GRID, '#ead9b4', [[-6, -8.1], [4.8, -8.1], [4.8, -1.1], [2, -0.5], [-6, -0.9]], { y: G - 0.03, h: 0.06, soft: false })
    const green = ['#8fbd6c', '#76a65c', '#a9a496'], hills = [
      kit.hill(root, -7.4, -10.6, 4.4, 1.7, { rim: R - 0.05, colors: green, seed: 5 }), // Baneheia, the forest behind the town
      kit.hill(root, -14, -14, 5.6, 3, { rim: R - 0.05, colors: [...green, '#c6bfb2'], seed: 2, peak: 1.5, rough: 0.2 }),
      kit.hill(root, -16.2, -4.4, 5, 2.1, { rim: R - 0.05, colors: green, seed: 9 }),
      kit.hill(root, 5.6, -17.2, 4, 1.7, { rim: R - 0.05, colors: green, seed: 7 }),
      kit.hill(root, 5.4, 9.2, 2.6, 0.95, { rim: R - 0.05, colors: ['#8fbd6c', '#7fae62', '#a9a496'], seed: 3 }), // Odderøya
      kit.hill(root, -9.6, -19.4, 4.6, 2.3, { rim: R - 0.05, colors: [...green, '#c6bfb2'], seed: 12, peak: 1.4 }), kit.hill(root, -20.6, -9.6, 4.6, 2.2, { rim: R - 0.05, colors: green, seed: 14 }), kit.hill(root, 18.6, -16.4, 3.2, 1.3, { rim: R - 0.05, colors: green, seed: 16 }),
    ], up = (x: number, z: number) => G + Math.max(0, Math.max(...hills.map((h) => h(x, z))) - 0.27)
    const land = (x: number, z: number, d = 0.5) => [[-d, 0], [d, 0], [0, -d], [0, d]].every(([a, b]) => Math.hypot(x + a, z + b) < R - 0.3 && [MAIN, EAST, ODDEROYA].some((o) => inside(o, x + a, z + b)))
    // The E18 and E39 along the coast, across the river and past the zoo; the road out to the lighthouse; and the lane to Under, at Båly.
    const ROADS: P2[][] = [[[7.4, -6.3], [8.6, -6.2], [10.2, -5.6], [13.2, -5.9], [15.8, -7.4], [18, -9.6]], [[-3.9, -6.4], [-6.4, -6.5], [-10.6, -6.8], [-12.6, -3], [-12.4, 1.5], [-13.9, 4.6], [-15, 6.8], [-15.2, 8]]]
    const tar = ROADS.map((r) => kit.path(root, '#7f8489', r, 0.46, { y: G + 0.022 }).curve.getSpacedPoints(60))
    ROADS.forEach((r) => kit.path(root, '#e9e4d6', r, 0.03, { y: G + 0.028 }))
    tar.push(kit.path(root, '#7f8489', [[-12.9, 2.6], [-12.4, 2.5], [-11.9, 2.6], [-11.4, 2.85]], 0.3, { y: G + 0.02 }).curve.getSpacedPoints(20))
    const RAIL: P2[] = [[-2.6, -9.9], [-2.6, -11.6], [-2.3, -14], [-2.2, -17], [-2.6, -19.6], [-3.4, -22.6]]
    tar.push(kit.path(root, '#a39a90', RAIL, 0.56, { y: G + 0.02 }).curve.getSpacedPoints(60))
    const toGrid = (x: number, z: number) => GRID.worldToLocal(new T.Vector3(x, 0, z)); GRID.updateWorldMatrix(true, false)
    const busy: [number, number, number][] = [[12.4, -8.3, 3], [15.6, -12.3, 3.1], [12.7, -18.3, 4], [21, -9.2, 3.6], [-4.4, -16.6, 2.6], [-3.9, -11, 1.5], [-4, -13.2, 1.5], [-1.5, -12.2, 0.9], [2.3, 7.7, 2.9], [3.7, 10.9, 1.7], [0.6, 5.3, 1.8], [6.2, 12, 0.9], [-1.75, 0.3, 2.2], [-11.1, 3.4, 1.4], [-14.6, 10.8, 3.4]]
    const taken = (x: number, z: number, d = 0) => { const q = toGrid(x, z); return (q.x > -6.6 - d && q.x < 5.4 + d && q.z > -8.7 - d && q.z < -0.2 + d) || busy.some(([a, b, c]) => Math.hypot(a - x, b - z) < c + d) || tar.some((c) => c.some((v) => Math.hypot(v.x - x, v.z - z) < 0.55 + d)) }
    // Homes: Lund across the river, Grim and Vågsbygd on the west side of the harbour.
    const homes: P2[] = []
    for (let i = -13; i < 13; i++) for (let j = -13; j < 7; j++) {
      const x = i * 1.8 + 0.7 * dice(i + 20, j + 30), z = j * 1.8 + 0.7 * dice(j + 40, i + 20)
      if (!land(x, z, 0.75) || taken(x, z, 0.3) || up(x, z) > 0.9 || dice(i + 50, j + 11) < (Math.hypot(x, z) > 17 ? 0.72 : 0.42)) continue
      homes.push([x, z]); kit.house(root, [white, white, '#f3dfa6', '#fdf6e6', '#d8937a'][Math.floor(dice(i + 3, j + 91) * 5)], x, z, { w: 0.75, d: 0.88, h: 0.5, y: up(x, z) - 0.03, turn: dice(i + 8, j + 17) * 3, pitch: 0.58, roof: dice(i + 6, j + 5) > 0.35 ? tile : '#54525c' })
    }
    const clear = (x: number, z: number) => !land(x, z, 0.4) || taken(x, z) || homes.some(([a, b]) => Math.hypot(a - x, b - z) < 0.95)
    kit.forest(root, -7.4, -10.6, 4.6, 60, { height: up, size: 0.85, skip: clear, seed: 1 })
    kit.forest(root, -13.6, -13, 7, 110, { height: up, size: 0.9, skip: (x, z) => clear(x, z) || up(x, z) > 2.2, seed: 2 })
    kit.forest(root, -16, -4, 5, 50, { height: up, size: 0.85, skip: clear, seed: 3 })
    kit.forest(root, -9.6, -19, 5.4, 80, { height: up, size: 0.9, skip: clear, seed: 8 }); kit.forest(root, -20.4, -9, 5, 60, { height: up, size: 0.85, skip: clear, seed: 9 })
    kit.forest(root, 6.6, -17.6, 5.6, 70, { height: up, size: 0.85, skip: clear, seed: 4 })
    kit.forest(root, 18.6, -15.4, 4.4, 44, { height: up, size: 0.8, skip: clear, seed: 6 })
    kit.forest(root, 5.6, 9.4, 3, 22, { height: up, size: 0.7, skip: clear, seed: 5 })
    for (const [x, z] of [[-3, -5.6], [6.7, 0.5], [5.1, 1.7], [9.6, -4.2], [10.6, -5.6], [4.6, 5]]) kit.tree(root, x, z, 0.8, G)
    // The fish market at the canal between the town and Odderøya, with its bridge, and Odderøya lighthouse.
    ;[['#b8402f', -0.3], ['#e2a63c', 0.7], ['#fffdf6', 1.7]].forEach(([c, x]) => kit.house(root, c as string, x as number, 5.35, { w: 0.85, d: 1, h: 0.6, y: G, turn: Math.PI, roof: '#54525c', chimney: false }))
    kit.box(root, '#c9a87a', 3.4, 0.07, 0.5, 0.7, G - 0.02, 4.55)
    const bridge = kit.box(root, '#d9d2c4', 0.5, 0.09, 2.1, 3.5, G + 0.1, 3.4); bridge.rotation.y = 0.1
    kit.boat(root, -0.5, 3.75, { len: 0.8, color: '#3b7ea1', turn: 0.1 }).userData.live = false; kit.boat(root, 1.4, 3.8, { len: 0.7, color: '#d8573c', turn: 3 }).userData.live = false
    kit.lathe(root, white, [[0.24, 0], [0.18, 0.7], [0, 0.7]], 6.2, G, 12, 12); kit.disk(root, '#d2322c', 0.22, 0.12, 6.2, G + 0.7, 12, 0.12, 12)
    // The ferry to Denmark at its quay in the western harbour.
    const ferry = kit.boat(root, -5.4, -2.2, { len: 2.3, color: '#fffdf6', cabin: '', turn: -1.15 }); ferry.userData.live = false; kit.box(ferry, '#fffdf6', 1.4, 0.4, 0.55, -0.25, 0.3, 0); kit.box(ferry, kit.window, 1.3, 0.09, 0.57, -0.25, 0.46, 0); kit.box(ferry, '#1d3a72', 1.9, 0.06, 0.74, -0.2, 0.1, 0); kit.disk(ferry, '#d2322c', 0.12, 0.25, -0.5, 0.7, 0)

    // ---------- Kvadraturen ----------
    const tones = [white, '#f7f1df', white, '#fdf6e6', '#f3dfa6', white]
    const at = (c: number) => -1.3 + c * 1.3, row = (r: number) => -7.3 + r * 1.24
    const plot = (p: T.Object3D, c: number, r: number, x: number, z: number) => kit.house(p, tones[(c * 2 + r * 3) % 6], x, z, { w: 0.78, d: 0.86, h: 0.56, y: 0, roof: (c + r) % 3 ? '#b9533b' : '#54525c', pitch: 0.5, chimney: (c + r) % 2 === 0 })
    const still = kit.group(GRID, 0, G + 0.03, 0), brick = ['#e8c79a', '#f3dfa6', '#d8937a', '#efe6d2', '#c9d1c8']
    // Posebyen, the corner by the river that the fire of 1892 spared: long rows of low white houses.
    for (let c = -3; c < 1; c++) for (let q = 0; q < 2; q++) for (const u of [-0.32, 0.32]) kit.house(still, white, at(c) + u, row(q), { w: 0.6, d: 0.95, h: 0.42, y: 0, roof: q || c % 2 ? '#b9533b' : '#c4573d', pitch: 0.55, chimney: u > 0 })
    for (let c = -3; c < 5; c++) for (let q = 0; q < 5; q++) {
      if ((c < 1 && q < 2) || (c > 0 && c < 4 && q > 1) || (c === 0 && q > 1)) continue // the cathedral and its square, and the blocks the king draws himself
      kit.block(still, brick[(c * 2 + q * 3 + 30) % 5], 0.9, 0.55 + 0.35 * dice(c + 9, q + 3), 0.86, at(c), row(q), { roof: ['#b9533b', '#54525c', '#8a5648'][(c + q + 9) % 3] })
    }
    // The cathedral, in yellow brick.
    const nave = kit.group(GRID, -1.3, G + 0.03, -3.6); nave.rotation.y = Math.PI; nave.scale.setScalar(1.15) // altar in the west, tower in the east
    kit.house(nave, '#e6cf98', 0, -0.5, { w: 0.95, d: 1.7, h: 1, roof: '#6f7d78', pitch: 0.7, chimney: false, door: false })
    kit.box(nave, '#e6cf98', 0.55, 1.7, 0.55, 0, 0, 0.5); kit.cone(nave, '#6f9a86', 0.42, 1.25, 0, 1.7, 0.5, 4).rotation.y = Math.PI / 4
    kit.box(nave, kit.window, 0.16, 0.4, 0.57, 0, 0.95, 0.5); kit.box(nave, '#7a3f35', 0.2, 0.34, 0.58, 0, 0, 0.5)

    const quarter = kit.live(GRID, 0, G + 0.03, 0), quiet = kit.live(quarter); for (const q of [2, 3, 4]) for (const c of [1, 2, 3]) plot(quiet, c, q, at(c), row(q)) // the same nine houses in one piece, while nobody is building
    const plots = [2, 3, 4].flatMap((r) => [1, 2, 3].map((c) => { const g = kit.live(quarter, at(c), 0, row(r)); plot(g, c, r, 0, 0); return { g, c, r: r - 2 } }))
    const king = kit.person(quarter, 0, 0, -1.55, { coat: '#8c1f3c', trousers: '#2b2024', hair: '#7a4a2c', size: 1.75 })
    kit.disk(king.head, '#ffffff', 0.12, 0.03, 0, -0.03, 0); kit.disk(king.head, '#2b2024', 0.15, 0.02, 0, 0.13, 0); kit.disk(king.head, '#2b2024', 0.085, 0.09, 0, 0.14, 0); kit.ball(king.head, '#f4efe2', 0.05, -0.1, 0.2, 0, 0.09)
    kit.cone(king.head, '#7a4a2c', 0.03, 0.07, 0, -0.03, 0.08).rotation.x = Math.PI
    const cane = kit.live(king.armR, 0.03, -0.14, 0); kit.rod(cane, '#e2b04a', [0, 0, 0], [0, 0, 0.34], 0.016)
    const strings = [0, 1, 2, 3].map((i) => { const across = i < 2, g = kit.live(quarter, across ? -0.65 : i === 2 ? 0.65 : 1.95, 0.05, across ? row(i + 2) + 0.62 : -5.4); kit.box(g, '#d2322c', across ? 3.9 : 0.06, 0.04, across ? 0.06 : 3.9, across ? 1.95 : 0, 0, across ? 0 : 1.95); return { g, across } })
    const rogue = plots.find((p) => p.c === 2 && p.r === 2)!
    act('grid', quarter, {
      seconds: 10,
      cues: [
        [0.2, () => sound.hiss({ from: 500, to: 200, dur: 0.6, vol: 0.12 })],
        ...[0, 1, 2, 3].map((i): [number, () => void] => [1.2 + i * 0.45, () => sound.glide(300 + i * 80, 700 + i * 80, { dur: 0.3, type: 'triangle' })]),
        ...plots.map(({ c, r }): [number, () => void] => [3.3 + (r * 3 + c - 1) * 0.25, () => sound.note(55 + r * 3 + c * 2, { voice: 'wood', dur: 0.2 })]),
        [6.3, () => sound.glide(420, 240, { dur: 0.5, type: 'triangle' })],
        [7.7, () => { sound.note(48, { voice: 'wood', vol: 0.2 }); sparks.burst(spot(rogue.g, 0, 0.2, 0.5), { n: 12, colors: ['#ead9b4'], up: 1 }) }],
        [8.2, () => sound.tune('67:.5 72', { voice: 'brass', bpm: 160 })],
      ],
      play(t) {
        quiet.visible = t <= 0
        plots.forEach(({ g, c, r }) => {
          const s = 3.3 + (r * 3 + c - 1) * 0.25, k = t <= 0 ? 1 : 1 - ramp(t, 0, 0.6) + (t > s ? pop(part(t, s, s + 0.45)) : 0)
          g.scale.set(1, Math.max(0.01, k), 1); g.visible = t > 0 && k > 0.02
        })
        rogue.g.rotation.y = 0.62 * (t > 5 ? 1 - ramp(t, 7.55, 7.8) : 0) + (t > 7.7 ? 0.05 * boing(t, 7.8) : 0)
        strings.forEach(({ g, across }, i) => { const k = ramp(t, 1.1 + i * 0.45, 1.6 + i * 0.45) * (1 - ramp(t, 8.6, 9.2)); g.visible = k > 0.01; g.scale.set(across ? Math.max(0.01, k) : 1, 1, across ? 1 : Math.max(0.01, k)) })
        const x = lerp(lerp(-0.7, 3, ramp(t, 1.1, 3)), lerp(0, 0.62, ramp(t, 6.8, 7.4)), ramp(t, 3.4, 5.6))
        king.g.visible = t > 0.3 && t < 9.8
        king.g.scale.setScalar(1.75 * Math.max(0.01, pop(part(t, 0.3, 0.7)) * (1 - ramp(t, 9.4, 9.8))))
        king.g.position.x = x
        const strides = hold(t, 1.1, 1.3, 2.8, 3) + hold(t, 3.4, 3.6, 5.4, 5.6) + hold(t, 6.8, 6.9, 7.2, 7.4)
        king.walk(t * 11, 0.6 * strides)
        king.g.rotation.y = 1.3 * hold(t, 1, 1.2, 3, 3.3) - 1.3 * hold(t, 3.4, 3.6, 5.4, 5.7) + 2.9 * ramp(t, 5.8, 6.2) * (1 - ramp(t, 8, 8.4))
        king.head.rotation.z = 0.35 * hold(t, 6.1, 6.4, 6.9, 7.2)
        king.armR.rotation.x = king.legL.rotation.x * 0.5 - 1.5 * hold(t, 7.2, 7.4, 7.9, 8.2) - 2.6 * hold(t, 8.2, 8.5, 9.1, 9.4)
      },
      focus: 0.42 * F * 1.1, look: [1.3, 1.3, -3],
    })

    // ---------- Kilden ----------
    kit.area(HARBOUR, '#d8d2c6', [[-6, -2.6], [-1.7, -2.6], [-1.7, 0.55], [-6, 0.55]], { soft: false, h: G + 0.03 })
    const hall = kit.live(HARBOUR, -3.85, G + 0.03, -1.2)
    const W = 3.9, tall = 1.75, lip = (u: number, v: number) => (0.34 * Math.sin(u * TAU * 1.25 + 0.5) + 0.1 * Math.sin(u * TAU * 3)) * (0.35 + 0.65 * v) + 0.42 * v * v
    {
      const pos: number[] = [], col: number[] = [], oak = ['#c98f4e', '#dba764', '#b87d40', '#e3b678'].map((c) => new T.Color(c)), nu = 60, nv = 14
      const p = (i: number, j: number) => { const u = i / nu, v = j / nv; return [(u - 0.5) * W, 0.32 + v * (tall - 0.32) + 0.12 * v * Math.sin(u * TAU * 1.25 + 0.5), lip(u, v)] }
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
        const c = oak[(j * 3 + Math.floor((i + j * 7) / 20)) % 4], q = [p(i, j), p(i + 1, j), p(i, j + 1), p(i + 1, j + 1)]
        for (const k of [0, 1, 2, 1, 3, 2]) { pos.push(...q[k]); col.push(c.r, c.g, c.b) }
      }
      kit.mesh(hall, kit.colored(pos, col), '#ffffff')
      const edge: P2[] = Array.from({ length: 31 }, (_, i) => [(i / 30 - 0.5) * W, lip(i / 30, 1) + 0.02])
      kit.area(hall, '#2f343d', [...edge, [W / 2, -1.5], [-W / 2, -1.5]], { soft: false, y: tall + 0.12, h: 0.09 })
      kit.box(hall, '#3b414c', W, tall + 0.1, 1.15, 0, 0, -0.9)
      kit.box(hall, kit.glow('#ffd792', '#8fb4c4'), W - 0.1, 0.42, 0.06, 0, 0, -0.38)
      for (let i = 0; i < 9; i++) kit.box(hall, '#3b414c', 0.04, 0.42, 0.09, -1.8 + i * 0.45, 0, -0.37)
      kit.box(hall, '#4a515d', 1.2, 0.45, 0.7, 0.7, tall + 0.18, -0.95); kit.box(hall, '#4a515d', 0.8, 0.25, 0.6, -0.9, tall + 0.18, -0.95)
      const board = kit.sign(hall, 'KILDEN', 0.24, -1.35, 0.06, 1.5, { bg: '#2f343d', ink: '#ffffff' }); board.rotation.x = -0.25
    }
    // Four halls, four performers, all at once.
    const stars = [['#c8202f', '#2b2024', '#c8202f'], ['#1f2430', '#d8d8d8', ''], ['#2f7f5f', '#e0b04a', '#2f7f5f'], ['#23356b', '#6d4630', '']].map(([coat, hair, skirt], i) => {
      const g = kit.person(hall, -1.45 + i * 0.97, 0, 1.05, { coat, hair, size: 1.35 })
      if (skirt) kit.lathe(g.g, skirt, [[0, 0], [0.15, 0], [0.09, 0.2], [0, 0.22]], 0, 0.01, 0, 10)
      return g
    })
    { // skull, baton, violin
      kit.ball(stars[0].armR, '#f4efe2', 0.065, 0.03, -0.21, 0); for (const s of [-1, 1]) kit.ball(stars[0].armR, '#2b2024', 0.017, 0.03 + s * 0.025, -0.22, 0.055)
      kit.rod(stars[1].armR, '#ffffff', [0.03, -0.15, 0], [0.03, -0.38, 0.06], 0.012)
      kit.ball(stars[3].g, '#a5562c', 0.06, -0.06, 0.36, 0.14, 0.03, 0.09); kit.rod(stars[3].g, '#3a2418', [-0.06, 0.37, 0.2], [-0.08, 0.38, 0.36], 0.013)
      kit.rod(stars[3].armR, '#5d3a22', [-0.12, -0.16, 0.02], [0.12, -0.16, 0.02], 0.01)
    }
    const colours = ['#c8202f', '#ffd76a', '#7ed0a4', '#8fb4ff']
    const guests = ['#e9b23b', '#3b7ea1', '#d8573c', '#7a4d8c'].map((c, i) => doll(hall, c, { hair: ['#2b2024', '#e0b04a', '#6d4630', '#d8d8d8'][i], skin: i === 2 ? '#8d5a3b' : undefined }))
    const note = (i: number, n: number) => sparks.burst(spot(stars[i].g, 0, 0.7, 0.05), { n, colors: [colours[i], '#ffffff'], up: 1.6, speed: 0.4, gravity: 0.6, size: 0.06, life: 1.3 })
    act('kilden', hall, {
      seconds: 10,
      cues: [
        [2.6, () => { note(0, 10); sound.glide(180, 120, { dur: 0.6, type: 'triangle', vol: 0.12 }) }],
        [3.5, () => { note(1, 10); sound.tune('48:.5 55:.5 60', { voice: 'brass', bpm: 150 }) }],
        [4.4, () => { note(2, 10); sound.tune('76:.5 79:.5 84:1.5', { voice: 'organ', bpm: 140 }) }],
        [5.3, () => { note(3, 10); sound.tune('74:.25 76:.25 78:.25 79:.25 81', { voice: 'glass', bpm: 130 }) }],
        ...[6.2, 6.8, 7.4, 8].map((s): [number, () => void] => [s, () => stars.forEach((_, i) => note(i, 6))]),
        [6.2, () => { sound.tune('60 64 67 72', { voice: 'brass', bpm: 150 }); sound.tune('76:.5 79:.5 84:3', { voice: 'organ', bpm: 150 }); sound.tune('72:.5 74:.5 76:.5 79:.5 76:.5 74:.5 72', { voice: 'glass', bpm: 150 }) }],
      ],
      play(t) {
        guests.forEach((g, i) => {
          const k = ramp(t, 0.1 + i * 0.25, 1.9 + i * 0.25)
          size(g, t > 0 ? 1.2 * Math.min(1, part(t, 0, 0.3)) * (1 - ramp(k, 0.86, 1)) : 0)
          g.position.set(lerp(-1.2 + i * 0.8, -0.75 + i * 0.5, k), 0.03 * Math.abs(Math.sin(t * 10 + i)), lerp(1.6, -0.2, k)); g.rotation.y = Math.PI
        })
        stars.forEach((s, i) => {
          const a = 2.4 + i * 0.9, on = part(t, a, a + 0.35) * (1 - ramp(t, 9, 9.5)), sing = hold(t, a + 0.2, a + 0.4, a + 0.9, a + 1.1) + hold(t, 6.1, 6.3, 8.5, 8.9)
          size(s.g, on > 0 ? 1.35 * pop(part(t, a, a + 0.35)) * (1 - ramp(t, 9, 9.5)) : 0)
          s.g.position.z = lerp(0.6, 1.05, ramp(t, a, a + 0.5))
          s.head.rotation.x = -0.25 * sing
          const w = Math.sin(t * 9 + i)
          if (i === 0) { s.armR.rotation.x = -1.6 * sing; s.head.rotation.y = 0.4 * sing }
          if (i === 1) { s.armR.rotation.x = -1.9 * sing + 0.6 * w * sing; s.armL.rotation.x = -1.9 * sing - 0.6 * w * sing }
          if (i === 2) { s.armR.rotation.z = 1.7 * sing; s.armL.rotation.z = -1.7 * sing; s.g.rotation.z = 0.08 * w * sing }
          if (i === 3) { s.armR.rotation.x = -1.3 * sing; s.armR.rotation.y = 0.5 * w * sing; s.armL.rotation.x = -1.5 * sing }
        })
      },
      focus: 0.38 * F * 1.1, look: [0, 1.6, 0.4],
    })

    // ---------- Kunstsilo ----------
    kit.area(SILO, '#d8d2c6', [[-1.3, -0.9], [1.3, -0.9], [1.3, 1.2], [-1.3, 1.2]], { soft: false, y: G - 0.03, h: 0.06 })
    const silo = kit.live(SILO, 0, G + 0.03, 0), pale = '#f1efe8'
    kit.box(silo, pale, 1.95, 1.95, 0.55, 0, 0, -0.3); kit.box(silo, pale, 0.5, 2.5, 0.6, -0.85, 0, -0.3)
    for (let i = 0; i < 6; i++) kit.disk(silo, i % 2 ? '#f7f5ef' : pale, 0.165, 1.95, -0.8 + i * 0.32, 0, 0, 0.165, 18)
    kit.box(silo, kit.glow('#ffe7b8', '#a9cbd6', 1.4), 1.4, 0.3, 0.75, 0.25, 1.95, -0.2); kit.box(silo, pale, 1.46, 0.05, 0.8, 0.25, 2.25, -0.2)
    kit.box(silo, '#2f343d', 0.44, 0.34, 0.06, 0, 0, 0.17); { const n = kit.sign(silo, 'KUNSTSILO', 0.2, 0, 0.5, 0.185, { bg: '#f1efe8', ink: '#22242c', font: '700 80px sans-serif' }); n.scale.x = 0.8 }
    const barge = kit.boat(silo, 0, 0, { color: '#7a4a35', len: 1.1, cabin: '' }); kit.ball(barge, '#e9b84a', 0.36, -0.08, 0.1, 0, 0.17, 0.14)
    const grains = Array.from({ length: 26 }, (_, i) => { const g = kit.live(silo); kit.ball(g, i % 3 ? '#f0c04a' : '#d9992f', 0.055, 0, 0, 0, 0.04, 0.04); return g })
    const fills = Array.from({ length: 6 }, (_, i) => { const g = kit.live(silo, -0.8 + i * 0.32, 0, 0); kit.disk(g, '#efbd48', 0.17, 1.95, 0, 0, 0, 0.17, 18); return g })
    // What the tubes hold now: one big modern picture each.
    const hung = [['#d8402f', '#23356b', '#f4c02c'], ['#2f7f8f', '#f4efe2', '#e98a2c'], ['#22242c', '#f4c02c', '#d8402f'], ['#7fa88a', '#23356b', '#f4efe2'], ['#e98a2c', '#2f7f8f', '#22242c'], ['#f4efe2', '#d8402f', '#3b5fa8']].map((c, i) => { const g = kit.live(silo, -0.8 + i * 0.32, 0.72, 0.17); kit.box(g, c[0], 0.27, 0.95, 0.03); kit.disk(g, c[1], 0.09, 0.02, 0, 0.3 + (i % 3) * 0.15, 0.02).rotation.x = Math.PI / 2; const b = kit.box(g, c[2], 0.06, 0.55, 0.02, 0.04, 0.16, 0.022); b.rotation.z = 0.5 - i * 0.2; return g })
    const visitors = ['#d8573c', '#2f7f9f'].map((c, i) => doll(silo, c, { hair: i ? '#e0b04a' : '#2b2024' }))
    act('kunstsilo', silo, {
      seconds: 10,
      cues: [[0.2, () => sound.note(41, { voice: 'brass', dur: 0.9, vol: 0.1 })], [1.6, () => sound.hiss({ from: 2200, to: 3400, dur: 2.6, vol: 0.12 })], [4.7, () => sound.hiss({ from: 3200, to: 900, dur: 0.9, vol: 0.1 })], ...hung.map((_, i): [number, () => void] => [5.5 + i * 0.3, () => { sound.note([60, 64, 67, 71, 74, 79][i], { voice: 'glass' }); sparks.burst(spot(silo, -0.8 + i * 0.32, 1.3, 0.3), { n: 7, colors: ['#ffffff', '#f4c02c', '#d8402f'], speed: 0.5 }) }]), [7.6, () => sound.tune('67:.5 72:.5 76', { voice: 'organ', bpm: 150 })]],
      play(t) {
        const here = ramp(t, 0.1, 1.4), gone = ramp(t, 4.6, 6); size(barge, t > 0 ? part(t, 0, 0.3) * (1 - ramp(t, 5.4, 6)) : 0); barge.position.set(lerp(2.6, 0, here) + 2.6 * gone, -0.33, 2.4); barge.rotation.y = t < 4.6 ? Math.PI : 0
        grains.forEach((g, i) => { const k = (t * 0.9 + i / 26) % 1, on = t > 1.6 && t < 4.3; g.visible = on; g.position.set(lerp(0, -0.8 + (i % 6) * 0.32, k), lerp(0, 2, k) + 0.9 * hop(k, 0, 1), lerp(2.35, 0, k)) })
        fills.forEach((g, i) => { const k = ramp(t, 1.9 + i * 0.12, 4.3) * (1 - ramp(t, 4.7, 5.5)); g.visible = k > 0.01; g.scale.set(1.03, Math.max(0.01, k), 1.03) })
        hung.forEach((g, i) => size(g, t > 5.5 + i * 0.3 ? pop(part(t, 5.5 + i * 0.3, 5.9 + i * 0.3)) * (1 - ramp(t, 9.4, 9.9)) : 0))
        visitors.forEach((g, i) => { size(g, t > 0 ? 1.15 * part(t, 6.4, 6.7) * (1 - ramp(t, 9.5, 9.9)) : 0); g.position.set(-0.35 + i * 0.6, 0.05 * Math.abs(Math.sin(t * 6 + i)) * (1 - part(t, 7.6, 7.8)), lerp(1.1, 0.75, ramp(t, 6.4, 7.6))); g.rotation.y = Math.PI + 0.3 * Math.sin(t + i) })
      },
      focus: 0.32 * F, look: [0, 1.7, 0.5],
    })

    // ---------- the railway up the valley ----------
    const line3 = (pts: [number, number, number][]) => new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p)))
    const track = curve(RAIL, G + 0.03), length = track.getLength()
    for (let i = 0; i < 44; i++) { const u = (i + 0.5) / 44, p = track.getPointAt(u), d = track.getTangentAt(u), b = kit.box(root, '#6b5344', 0.09, 0.015, 0.5, p.x, G + 0.022, p.z); b.rotation.y = Math.atan2(-d.z, d.x) }
    for (const s of [-0.15, 0.15]) kit.path(root, '#5d6068', RAIL.map(([x, z], i): P2 => { const d = track.getTangent(i / (RAIL.length - 1)); return [x - d.z * s, z + d.x * s] }), 0.035, { y: G + 0.045 })
    // Grovane station, where the old line begins today.
    kit.house(root, '#e2b45c', -1.45, -12.2, { w: 0.7, d: 1, h: 0.5, y: G, turn: Math.PI / 2, roof: '#54525c' }); kit.box(root, '#b9b0a4', 0.3, 0.08, 1.8, -2, G, -12.2)
    const train = kit.live(root), engine = kit.live(train), coaches = [0, 1].map(() => kit.live(train)), wheels = (g: T.Object3D, xs: number[], r: number) => { for (const x of xs) for (const s of [-1, 1]) kit.disk(g, '#8c2f2a', r, 0.03, x, r, s * 0.1 - 0.015, r, 12).rotation.x = Math.PI / 2 }
    const barrel = kit.disk(engine, '#23262e', 0.1, 0.42, -0.02, 0.2, 0, 0.1, 14); barrel.rotation.z = -Math.PI / 2; kit.box(engine, '#23262e', 0.6, 0.06, 0.24, 0.05, 0.07, 0); kit.box(engine, '#3f7a58', 0.2, 0.26, 0.26, -0.16, 0.12, 0); kit.box(engine, '#23262e', 0.26, 0.03, 0.31, -0.16, 0.38, 0); kit.disk(engine, '#23262e', 0.035, 0.16, 0.3, 0.28, 0, 0.055, 10); kit.ball(engine, '#e2b04a', 0.05, 0.12, 0.31, 0); kit.ball(engine, kit.glow('#ffe39a', '#fff1c9', 1.8), 0.035, 0.42, 0.22, 0); wheels(engine, [-0.1, 0.1, 0.28], 0.065)
    coaches.forEach((g, i) => { kit.box(g, i ? '#a8502c' : '#c07a38', 0.6, 0.2, 0.25, 0, 0.09, 0); kit.box(g, kit.window, 0.52, 0.08, 0.26, 0, 0.18, 0); kit.box(g, '#e6dfcc', 0.66, 0.04, 0.3, 0, 0.29, 0); wheels(g, [-0.2, 0.2], 0.05) })
    const puffs = Array.from({ length: 7 }, () => { const g = kit.live(train); kit.ball(g, '#ffffff', 0.18); return g }), crew = kit.person(train, -2, G + 0.08, -12.7, { coat: '#23356b', trousers: '#23262e', hair: '#d8d8d8', size: 1.15, turn: -0.9 }); kit.disk(crew.head, '#23262e', 0.09, 0.05, 0, 0.11, 0)
    const fans = ['#e9b23b', '#d8573c', '#5b9a78'].map((c, i) => doll(train, c, { hair: ['#d8d8d8', '#6d4630', '#e0b04a'][i] }))
    for (const g of [engine, ...coaches]) g.scale.setScalar(1.5)
    let where = 0.2
    /** The engine at `u` of the line, the coaches behind it. */
    const roll = (u: number) => { where = u; [engine, ...coaches].forEach((g, i) => sail(g, track, u - (i ? 0.18 + i * 1.02 : 0) / length)) }
    const steam = (t: number, much: number) => puffs.forEach((g, i) => { const f = (t * 0.7 + i / 7) % 1, p = track.getPointAt(Math.max(0, where - f * 0.05)); size(g, much * (0.6 + 1.7 * f) * (1 - f * f)); g.position.set(p.x + 0.1 * f, G + 0.75 + 1.2 * f, p.z) })
    secret('steam', train, {
      seconds: 12,
      cues: [[0.4, () => { sound.glide(880, 940, { dur: 0.5, vol: 0.08 }); sound.glide(1100, 1170, { dur: 0.5, vol: 0.07 }) }], ...Array.from({ length: 12 }, (_, i): [number, () => void] => [1.2 + i * 0.3 - i * i * 0.006, () => sound.hiss({ from: 700, to: 300, dur: 0.16, vol: 0.12 })]), [5, () => sound.tune('60 57 53:2', { bpm: 120, voice: 'wood' })], ...[6.2, 6.6, 7].map((s): [number, () => void] => [s, () => sound.note(76, { voice: 'bell', vol: 0.09 })]), ...Array.from({ length: 10 }, (_, i): [number, () => void] => [7.8 + i * 0.28, () => sound.hiss({ from: 700, to: 300, dur: 0.16, vol: 0.12 })]), [10.6, () => { sound.glide(880, 940, { dur: 0.7, vol: 0.08 }); sound.glide(1100, 1170, { dur: 0.7, vol: 0.07 }) }]],
      idle(t) { roll(0.2); steam(t, 0.35); fans.forEach((g) => (g.visible = false)) },
      play(t) {
        // Up the line; then it goes quiet, and rusty. Then some people with oil cans arrive.
        const u = t < 5 ? lerp(0.2, 0.44, ramp(t, 0.8, 4.6)) : lerp(0.44, 0.2, ramp(t, 7.6, 11.4)); roll(u)
        const quiet = hold(t, 4.6, 5, 7, 7.5); steam(t, (1 - quiet) * (t > 0 ? 1 : 0.35))
        const p = track.getPointAt(0.42)
        fans.forEach((g, i) => { size(g, t > 0 ? 1.05 * part(t, 5.2 + i * 0.2, 5.5 + i * 0.2) * (1 - ramp(t, 11.3, 11.8)) : 0); const k = ramp(t, 5.3 + i * 0.2, 6.2 + i * 0.2), back = ramp(t, 7.2, 7.6); g.position.set(p.x + lerp(1.3, 0.45 + 0.3 * back, k), G + 0.12 * Math.abs(Math.sin(t * 8 + i)) * hold(t, 7.6, 7.9, 11, 11.3), p.z + 0.1 + i * 0.5); g.rotation.y = -Math.PI / 2; g.rotation.x = 0.25 * Math.sin(t * 12 + i) * hold(t, 6, 6.2, 7, 7.3) })
        engine.rotation.z = 0.03 * Math.sin(t * 30) * hold(t, 7, 7.2, 7.8, 8); crew.armR.rotation.z = 2.5 * hold(t, 0.3, 0.6, 1.8, 2.2) + 2.5 * hold(t, 10.4, 10.7, 11.5, 11.9)
      },
      focus: 0.38 * F, look: engine, photo: 6.8,
    })

    // ---------- traffic ----------
    const LUND: [number, number, number][] = [[5.05, G + 0.03, -5.42], [5.6, G + 0.4, -5.65], [6.8, G + 0.4, -6.12], [7.6, G + 0.03, -6.32]]
    LUND.slice(1).forEach((b, i) => { const a = LUND[i], n = Math.hypot(b[0] - a[0], b[2] - a[2]), g = kit.group(root, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); g.rotation.set(-Math.atan2(b[1] - a[1], n), Math.atan2(b[0] - a[0], b[2] - a[2]), 0, 'YXZ'); kit.box(g, '#d9dcdc', 0.56, 0.08, n + 0.1, 0, -0.08, 0); kit.box(g, '#7f8489', 0.44, 0.012, n + 0.1) })
    const lanes = [line3([...LUND, ...ROADS[0].slice(1).map(([x, z]): [number, number, number] => [x, G + 0.03, z])]), line3(ROADS[1].map(([x, z]) => [x, G + 0.03, z]))]
    const cars = ([['#e8402f', 0, 0.035, 0], ['#fffdf6', 0, 0.03, 0.9], ['#2f6f8f', 1, 0.022, 0.4], ['#e9b23b', 1, 0.026, 1.3]] as const).map(([c, on, v, start]) => ({ g: kit.car(root, c), on, v, start }))
    every((t) => cars.forEach(({ g, on, v, start }) => {
      const u = (t * v + start) % 2, back = u > 1, k = back ? 2 - u : u, p = lanes[on].getPointAt(k), d = lanes[on].getTangentAt(k), s = back ? -1 : 1
      g.position.set(p.x - s * d.z * 0.1, p.y, p.z + s * d.x * 0.1); g.rotation.set(0, Math.atan2(-d.z * s, d.x * s), Math.asin(d.y * s), 'YZX'); g.scale.setScalar(Math.max(0.01, 0.75 * Math.min(1, k * 18, (1 - k) * 18)))
    }))

    // ---------- Christiansholm ----------
    skerry(5.5, 0.1, 1.45, 0.2, 0.9, 6, FORT)
    kit.box(FORT, '#a8a39b', 0.5, 0.22, 1.5, 4.6, 0, -0.75).rotation.y = 0.85
    const fort = kit.live(FORT, 5.5, 0.2, 0.1)
    kit.lathe(fort, '#cfc8bc', [[0.98, 0], [0.92, 0.62], [0.74, 0.62], [0.74, 0.5], [0, 0.5]], 0, 0, 0, 24)
    kit.lathe(fort, '#8f897f', [[1, 0], [0.99, 0.1], [0, 0.1]], 0, 0, 0, 24)
    kit.disk(fort, '#ded7ca', 0.46, 0.5, 0, 0.48, 0, 0.44); kit.cone(fort, '#a94c38', 0.6, 0.42, 0, 0.96, 0, 20)
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; kit.box(fort, '#6b655e', 0.09, 0.09, 0.09, Math.cos(a) * 0.44, 0.7, Math.sin(a) * 0.44) }
    kit.box(fort, '#5b4334', 0.26, 0.34, 0.1, 0, 0, -0.95)
    kit.flag(fort, -0.25, 1.05, 0, { h: 1.1 })
    const guns = [-0.6, 0.05, 0.7].map((a) => { const g = kit.live(fort, Math.sin(a) * 0.86, 0.66, Math.cos(a) * 0.86); g.rotation.y = a; const m = kit.disk(g, '#2b2d36', 0.075, 0.42, 0, 0.02, -0.12, 0.06, 12); m.rotation.x = Math.PI / 2; kit.box(g, '#7a5238', 0.16, 0.06, 0.2, 0, -0.04, -0.05); return { g, a } })
    const ship = (p: T.Object3D, hull: string, canvas: string, len = 1.7, yard = 0.55) => {
      const g = kit.boat(p, 0, 0, { color: hull, len, cabin: '' })
      kit.box(g, '#e9d9a8', len * 0.7, 0.05, len * 0.345, -len * 0.14, len * 0.075, 0)
      kit.box(g, hull, len * 0.2, len * 0.1, len * 0.3, -len * 0.4, len * 0.1, 0)
      for (const [i, x] of [[0, -0.3], [1, 0], [2, 0.26]]) {
        const h = len * (i === 1 ? 0.95 : 0.8)
        kit.rod(g, '#7a5238', [x * len, 0.05, 0], [x * len, h, 0], 0.024)
        for (const k of [0.32, 0.58, 0.82]) { const s = kit.box(g, canvas, 0.035, h * 0.2, len * (0.42 - k * 0.24), x * len + 0.03, h * k - 0.04, 0); s.rotation.y = yard }
      }
      kit.rod(g, '#7a5238', [len * 0.45, 0.1, 0], [len * 0.7, len * 0.24, 0], 0.02)
      return g
    }
    const fleet = [0, 1].map((i) => { const g = ship(fort, '#3a2f35', '#fff8e6', 1.9 - i * 0.3, -0.7); kit.box(g, '#e2b04a', 1.2 - i * 0.2, 0.05, 0.66 - i * 0.1, -0.12, 0.05, 0); g.visible = false; return g })
    const raid = curve([[3.5, 7.1], [1.5, 6.2], [-0.3, 4.9], [-0.6, 3.3], [0.7, 2.9], [1.3, 4.1], [1.9, 5.7], [3.7, 6.9]], -0.17)
    const shots = [0, 1, 2, 3].map(() => { const g = kit.live(fort); kit.ball(g, '#2b2d36', 0.085); return g })
    const fired = [3.1, 3.7, 4.3, 4.9]
    const target = (i: number) => new T.Vector3([-1.5, 0.5, 1.5, -1.3][i], -0.15, [3.3, 2.1, 2.7, 2.4][i])
    const gunner = kit.person(fort, 0.55, 0.5, 0.42, { coat: '#c8202f', trousers: '#f4efe2', hat: '#2b2024', size: 1.15 })
    act('fort', fort, {
      seconds: 10,
      cues: [
        [0.3, () => sound.tune('55 55:.5 55:.5 60:2', { voice: 'brass', bpm: 150 })],
        ...fired.flatMap((s, i): [number, () => void][] => [[s, () => { sound.hiss({ from: 500, to: 70, dur: 0.6, vol: 0.3 }); sparks.burst(spot(guns[i % 3].g, 0, 0.05, 0.4), { n: 16, colors: ['#ffffff', '#d8d4cc', '#ffd76a'], up: 0.8, speed: 0.8, gravity: -0.4, size: 0.1 }) }], [s + 0.7, () => splash(spot(fort, target(i).x, 0, target(i).z), 20)]]),
        [8.6, () => sound.tune('60:.5 64:.5 67', { voice: 'brass', bpm: 160 })],
      ],
      play(t) {
        fleet.forEach((g, i) => { const k = 0.52 * ramp(t, 0.2 + i * 0.4, 4.6 + i * 0.3) + 0.48 * ramp(t, 4.9 + i * 0.3, 8.8); sail(g, raid, k); size(g, t > 0 ? part(t, 0.1, 0.8) * (1 - ramp(t, 8.3, 8.9)) : 0); g.rotation.x = 0.06 * Math.sin(t * 4 + i) })
        guns.forEach(({ g, a }, i) => { const kick = fired.reduce((v, s, j) => v + (j % 3 === i ? hop(t, s, s + 0.35) : 0), 0) * 0.13; g.position.set(Math.sin(a) * (0.86 - kick), 0.66, Math.cos(a) * (0.86 - kick)) })
        shots.forEach((g, i) => { const k = part(t, fired[i], fired[i] + 0.7), from = guns[i % 3], to = target(i); g.visible = k > 0 && k < 1; g.position.set(lerp(Math.sin(from.a) * 1.1, to.x, k), lerp(0.7, to.y, k) + 1.3 * hop(k, 0, 1), lerp(Math.cos(from.a) * 1.1, to.z, k)) })
        size(gunner.g, t > 0 ? 1.15 * part(t, 0, 0.3) * (1 - ramp(t, 9.5, 9.9)) : 0)
        const joy = hold(t, 6.6, 6.9, 9, 9.4)
        gunner.armL.rotation.z = -2.6 * joy; gunner.armR.rotation.z = 2.6 * joy
        gunner.armR.rotation.x = -1.6 * hold(t, 1, 1.4, 5.2, 5.6)
        gunner.g.position.y = 0.5 + 0.22 * joy * Math.abs(Math.sin(t * 8))
      },
      focus: 0.42 * F * 1.15, look: [0.4, 1.1, 2],
    })

    // ---------- ice cream ----------
    const shop = kit.live(SHOP, 3.6, G + 0.03, -1.4)
    kit.box(shop, '#fff8ec', 0.75, 0.5, 0.5); for (let i = 0; i < 5; i++) kit.box(shop, i % 2 ? '#ffffff' : '#e8546a', 0.17, 0.05, 0.75, -0.34 + i * 0.17, 0.5, 0.08)
    kit.box(shop, kit.window, 0.5, 0.2, 0.03, 0, 0.24, 0.25); kit.box(shop, '#e8546a', 0.78, 0.05, 0.14, 0, 0.18, 0.28)
    const cornet = kit.live(shop, 0, 0.56, 0); kit.cone(cornet, '#d99a52', 0.17, 0.42).rotation.x = Math.PI; cornet.children[0].position.y = 0.42
    const scoops = ['#fff3dc', '#ff9fb4', '#8a5638', '#b7e0a8', '#ffd76a'].map((c, i) => { const g = kit.live(cornet, 0, 0.47 + i * 0.25, 0); kit.ball(g, c, 0.21, 0, 0, 0, 0.18); return g })
    const liner = kit.live(shop); { const b = kit.boat(liner, 0, 0, { color: '#23283a', len: 2.1, cabin: '' }); kit.box(b, '#fffdf6', 1.3, 0.2, 0.4, -0.15, 0.23, 0); kit.box(b, kit.window, 1.2, 0.05, 0.42, -0.15, 0.31, 0); for (const x of [-0.45, 0.1]) { kit.disk(b, '#d2322c', 0.1, 0.42, x, 0.42, 0); kit.disk(b, '#23283a', 0.102, 0.1, x, 0.76, 0) } }
    const sven = kit.person(shop, 0, 0, 0.6, { coat: '#6b7a55', trousers: '#4b4438', hair: '#d9b26a', size: 1.45 }); kit.disk(sven.head, '#4b4438', 0.12, 0.02, 0, 0.12, 0); kit.disk(sven.head, '#4b4438', 0.08, 0.06, 0, 0.13, 0)
    const bag = kit.live(sven.armR, 0.03, -0.2, 0); kit.box(bag, '#9b5a34', 0.09, 0.17, 0.26, 0, -0.17, 0); kit.box(bag, '#e2b04a', 0.095, 0.03, 0.05, 0, -0.06, 0)
    const girl = kit.person(shop, 0.75, 0, 0.55, { coat: '#ffd23f', trousers: '#3b7ea1', hair: '#e0b04a', size: 1.35 }), small = kit.live(girl.armR, 0.03, -0.17, 0); { const c = kit.cone(small, '#d99a52', 0.06, 0.17); c.position.y = -0.14; }
    const crossing = curve([[-3.9, 5.2], [-3.1, 4], [-2.5, 2.9], [-1.9, 2.2]], -0.27)
    secret('icecream', shop, {
      seconds: 9.5,
      cues: [
        [0.2, () => { sound.note(41, { voice: 'brass', dur: 1, vol: 0.14 }); sound.note(48, { voice: 'brass', dur: 1, vol: 0.1 }) }],
        [4, () => sound.note(60, { voice: 'wood' })],
        ...scoops.slice(1).map((_, i): [number, () => void] => [4.4 + i * 0.45, () => { sound.note(67 + i * 3, { voice: 'glass', dur: 0.4 }); sparks.burst(spot(cornet, 0, 0.7 + i * 0.25, 0), { n: 8, colors: ['#ffffff', '#ff9fb4', '#ffd76a'] }) }]),
        [6.9, () => sound.glide(900, 300, { dur: 0.6 })],
        [7.6, () => { sound.note(72, { voice: 'wood', vol: 0.18 }); sound.tune('72:.5 76:.5 79', { bpm: 200, voice: 'glass', delay: 0.15 }) }],
      ],
      play(t) {
        sail(liner, crossing, ramp(t, 0, 2.2)); size(liner, t > 0 ? part(t, 0, 0.3) * (1 - ramp(t, 8.8, 9.3)) : 0)
        const go = ramp(t, 2.1, 3.7)
        size(sven.g, t > 2 ? 1.45 * part(t, 2, 2.3) * (1 - ramp(t, 9, 9.4)) : 0)
        sven.g.position.set(lerp(-1.1, -0.55, go), 0.35 * hop(t, 2.1, 2.7), lerp(1.2, 0.45, go)); sven.walk(t * 11, 0.6 * hold(t, 2.1, 2.3, 3.5, 3.8))
        sven.g.rotation.y = 1.2 * hold(t, 2, 2.2, 3.6, 4); size(bag, 1 - ramp(t, 3.7, 4))
        const cheer = hold(t, 4.1, 4.4, 8.6, 8.9)
        sven.armL.rotation.z = -2.5 * cheer; if (cheer) sven.armR.rotation.z = 2.5 * cheer; else sven.armR.rotation.z = 0
        cornet.scale.setScalar(1 + 0.35 * hold(t, 4, 4.4, 8.6, 9.1)); cornet.rotation.z = -0.1 * hold(t, 5.6, 6.6, 6.9, 7.3) + 0.05 * boing(t, 7, 14, 3)
        scoops.forEach((g, i) => {
          const last = i === 4, k = i ? pop(part(t, 4.4 + (i - 1) * 0.45, 4.7 + (i - 1) * 0.45)) * (t > 4.3 ? 1 : 0) * (1 - ramp(t, 8.6, 9)) : 1, f = part(t, 6.9, 7.6)
          size(g, k * (last ? 1 - 0.58 * f : 1))
          g.position.set(last ? lerp(0, 0.62, f) : 0, last ? lerp(0.47 + 4 * 0.25, 0.22, f) + 0.45 * hop(f, 0, 1) : 0.47 + i * 0.25, last ? lerp(0, 0.5, f) : 0)
        })
        size(girl.g, t > 0 ? 1.35 * part(t, 4.6, 4.9) * (1 - ramp(t, 9, 9.4)) : 0)
        girl.armR.rotation.x = -2.75 * hold(t, 5, 5.3, 8.7, 9); small.rotation.x = Math.PI * -0.9 * 0 + 2.75 * hold(t, 5, 5.3, 8.7, 9); small.position.set(0.03, -0.17, 0)
        girl.g.position.y = 0.16 * (hop(t, 7.8, 8.1) + hop(t, 8.15, 8.45)); girl.g.rotation.y = -0.25
      },
      focus: 0.28 * F * 1.15, look: [0, 2.2, 0.2], photo: 6.5,
    })

    // ---------- the zoo: Julius ----------
    kit.area(JULIUS, kit.water('#4fa9c0', '#b7e8ea'), [[6.3, -5.9], [8.4, -6.2], [9.5, -5], [8.8, -3.4], [6.9, -3.3], [6, -4.4]], { y: G - 0.02, h: 0.04 })
    kit.area(JULIUS, '#8fc36a', [[6.8, -5.6], [8.3, -5.8], [9.1, -5], [8.5, -3.9], [7.1, -3.8], [6.5, -4.5]], { y: G, h: 0.08 })
    const zoo = kit.live(JULIUS, 7.8, G + 0.08, -4.7)
    const logs = '#a97b4f'
    for (const [x, z] of [[0, -0.75], [1, -0.75], [0, 0], [1, 0]]) kit.rod(zoo, logs, [x, 0, z], [x, 1.35, z], 0.055)
    kit.box(zoo, '#c49a66', 1.2, 0.07, 0.95, 0.5, 0.75, -0.38); kit.box(zoo, '#c49a66', 0.7, 0.07, 0.5, 0.5, 1.35, -0.55)
    kit.rod(zoo, logs, [-0.75, 0.02, 0.2], [0, 0.78, -0.1], 0.05); kit.rod(zoo, logs, [0, 1.3, 0], [1, 1.3, 0], 0.035); kit.tube(zoo, '#d9c08c', [[0.05, 1.28, 0], [0.4, 0.95, 0.06], [0.75, 1.02, 0.06], [1, 1.28, 0]], 0.02)
    const chimp = (p: T.Object3D, tone = '#33272a') => {
      const g = kit.live(p), body = kit.live(g)
      for (const s of [-1, 1]) { kit.rod(body, tone, [s * 0.07, 0.17, 0], [s * 0.12, 0.04, 0.05], 0.045); kit.ball(body, '#8a6a58', 0.045, s * 0.13, 0.03, 0.08, 0.025, 0.06) }
      kit.ball(body, tone, 0.14, 0, 0.27, 0, 0.17, 0.12); kit.ball(body, '#7a5f55', 0.08, 0, 0.27, 0.075, 0.1, 0.05)
      const head = kit.live(body, 0, 0.47, 0.03)
      kit.ball(head, tone, 0.12); kit.ball(head, '#d3a98a', 0.085, 0, 0, 0.06, 0.08, 0.05); kit.ball(head, '#d3a98a', 0.07, 0, -0.045, 0.085, 0.045, 0.05)
      for (const s of [-1, 1]) { kit.ball(head, '#d3a98a', 0.045, s * 0.125, 0.015, 0, 0.05, 0.02); kit.ball(head, '#1f181a', 0.016, s * 0.034, 0.025, 0.108) }
      kit.rod(head, '#6b463c', [-0.035, -0.055, 0.128], [0.035, -0.055, 0.128], 0.009)
      const arms = [-1, 1].map((s) => { const a = kit.live(body, s * 0.12, 0.37, 0); kit.rod(a, tone, [0, 0, 0], [s * 0.05, -0.27, 0.03], 0.038); kit.ball(a, '#8a6a58', 0.042, s * 0.05, -0.29, 0.03); return a })
      return { g, body, head, arms }
    }
    const table = kit.live(zoo, -0.55, 0, 0.75)
    kit.box(table, '#d2322c', 0.62, 0.03, 0.42, 0, 0.27, 0); for (const x of [-0.25, 0.25]) for (const z of [-0.15, 0.15]) kit.rod(table, '#8a5a3a', [x, 0, z], [x, 0.27, z], 0.022)
    for (const x of [-0.16, 0.18]) kit.disk(table, '#ffffff', 0.045, 0.06, x, 0.3, 0.05)
    kit.ball(table, '#ffd23f', 0.05, 0.02, 0.33, -0.05, 0.03, 0.09)
    const julius = chimp(zoo), mug = kit.live(julius.arms[1], 0.05, -0.31, 0.06); kit.disk(mug, '#3b7ea1', 0.045, 0.08)
    const family = [doll(zoo, '#3b7ea1', { hair: '#7a4a2c' }), doll(zoo, '#e9a23b', { hair: '#e0b04a', skirt: '#a8433a' })]
    const troop = [[0.05, 0.82, -0.15], [0.95, 0.82, -0.15], [0.5, 0.82, -0.05]].map(([x, y, z], i) => ({ c: chimp(zoo, ['#2b2124', '#40302e', '#33272a'][i]), x, y, z }))
    const home: [number, number, number] = [-0.55, 0.05, 0.42]
    secret('julius', zoo, {
      seconds: 10.5,
      cues: [
        [0.4, () => sound.note(84, { voice: 'glass' })], [0.9, () => sound.note(88, { voice: 'glass' })],
        [3.4, () => { sound.glide(500, 300, { dur: 0.3, type: 'triangle' }); sound.glide(560, 320, { dur: 0.3, delay: 0.25, type: 'triangle' }) }],
        [4.6, () => sound.tune('60 58 55:2', { voice: 'glass', bpm: 110 })],
        [7, () => [0, 1, 2].forEach((i) => sound.glide(300, 620, { dur: 0.25, delay: i * 0.25, type: 'triangle' }))],
        [8.3, () => { [0, 1, 2, 3, 4].forEach((i) => sound.glide(420 + i * 60, 820 + i * 80, { dur: 0.22, delay: i * 0.18, type: 'triangle', vol: 0.1 })); sparks.burst(spot(zoo, 0.5, 1.8, -0.5), { n: 30, colors: ['#8fc36a', '#c5e59a', '#ffd76a'] }) }],
      ],
      play(t) {
        const grow = lerp(0.95, 1.35, ramp(t, 2.2, 3.4)), end = t > 10 ? 1 : 0, a = ramp(t, 2.3, 3.5), b = ramp(t, 6.6, 7.4), c = ramp(t, 7.5, 8.1)
        // From the coffee table to the grass, all alone, then up the log and to the very top.
        const p = new T.Vector3(...home).lerp(new T.Vector3(0.45, 0, 0.75), a).lerp(new T.Vector3(0.1, 0.82, 0), b).lerp(new T.Vector3(0.5, 1.42, -0.5), c)
        p.y += 0.12 * Math.abs(Math.sin(t * 9)) * hold(t, 2.3, 2.5, 3.3, 3.5) + 0.35 * hop(t, 6.6, 7.4) + 0.4 * hop(t, 7.5, 8.1)
        julius.g.position.copy(end ? new T.Vector3(...home) : p)
        julius.g.scale.setScalar(end ? 0.95 * pop(part(t, 10, 10.4)) + 0.01 : grow * (1 - ramp(t, 9.8, 10)) + 0.01)
        julius.g.rotation.y = 0.9 * hold(t, 2.2, 2.4, 3.3, 3.6)
        const sad = hold(t, 3.9, 4.4, 6, 6.5), proud = hold(t, 8.1, 8.3, 9.5, 9.8)
        julius.body.rotation.x = 0.28 * sad; julius.head.rotation.x = 0.4 * sad
        julius.arms[1].rotation.x = -1.7 * (t <= 0 || end ? 0.45 : hold(t, 0, 0.3, 1.9, 2.2)) - 1.3 * hold(t, 0.4, 0.6, 1, 1.3) + (proud ? -1.2 * proud + 0.6 * Math.sin(t * 24) * proud : 0)
        julius.arms[0].rotation.x = proud ? -1.2 * proud - 0.6 * Math.sin(t * 24) * proud : 0
        mug.visible = t < 2.2 || t > 10
        family.forEach((g, i) => { const s = i ? 1 : -1, away = ramp(t, 2.5, 3.9); size(g, 1.35 * (1 - ramp(t, 3.4, 3.9)) + 1.35 * part(t, 10, 10.4)); g.position.set(-0.55 + s * 0.46 - (t > 9 ? 0 : away * 0.6), 0, 0.72 - (t > 9 ? 0 : 0) + 0.02 * Math.sin(t * 5 + i)); g.rotation.y = -s * 0.9; g.rotation.z = 0.12 * Math.sin(t * 9) * hold(t, 2.3, 2.5, 3.2, 3.4) })
        troop.forEach(({ c: m, x, y, z }, i) => {
          const shy = hold(t, 3.3, 3.7, 6.2, 6.6), party = hold(t, 8.2, 8.4, 9.6, 9.9)
          m.g.position.set(x, y + 0.14 * party * Math.abs(Math.sin(t * 9 + i)), z); m.g.rotation.y = Math.PI * shy + (i - 1) * -0.25
          m.arms.forEach((q, j) => { q.rotation.z = (j ? 2.6 : -2.6) * party; q.rotation.x = 0 })
        })
      },
      idle(t) {
        julius.arms[1].rotation.x = -0.77 - 0.75 * Math.max(0, Math.sin(t * 1.3)) ; julius.head.rotation.y = 0.5 * Math.sin(t * 0.7)
        troop.forEach(({ c: m }, i) => { m.head.rotation.y = 0.5 * Math.sin(t * 0.9 + i * 2) })
      },
      focus: 0.27 * F * 1.25, look: [0.1, 1.7, 0.1], photo: 8.8,
    })

    // ---------- Cardamom Town ----------
    const town = kit.live(CARDAMOM, 9.1, G, -2)
    kit.area(town, '#f0dcae', [[-1.5, -0.5], [1.4, -0.6], [1.8, 0.7], [0.6, 1.4], [-1.3, 1.2]], { h: 0.04 })
    const hut = (x: number, z: number, c: string, roof: string, h: number, turn: number) => { kit.disk(town, c, 0.33, h, x, 0.04, z, 0.31, 14); kit.lathe(town, roof, [[0.42, 0], [0.3, 0.16], [0.09, 0.42], [0, 0.55]], x, h + 0.02, z, 14); const d = kit.group(town, x, 0.04, z); d.rotation.y = turn; kit.box(d, '#6b4a8c', 0.17, 0.3, 0.06, 0, 0, 0.31); kit.box(d, kit.window, 0.11, 0.12, 0.05, 0.02, h * 0.62, 0.31) }
    hut(-0.95, 0.1, '#f2b04a', '#d8573c', 0.7, 0.1); hut(-0.15, -0.45, '#f7e3a0', '#3f9a94', 0.62, 0); hut(1.45, -0.75, '#e98a6a', '#4a6fa5', 0.6, 0)
    // The tower, which will be needed.
    kit.lathe(town, '#fbeecb', [[0.34, 0], [0.27, 1.45], [0, 1.45]], 0.75, 0.04, -0.4, 16); kit.disk(town, '#d8573c', 0.38, 0.08, 0.75, 1.45, -0.4)
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; kit.rod(town, '#fbeecb', [0.75 + Math.cos(a) * 0.25, 1.5, -0.4 + Math.sin(a) * 0.25], [0.75 + Math.cos(a) * 0.25, 1.85, -0.4 + Math.sin(a) * 0.25], 0.03) }
    kit.lathe(town, '#3f9a94', [[0.4, 0], [0.33, 0.2], [0.1, 0.42], [0, 0.62]], 0.75, 1.83, -0.4, 16); kit.box(town, '#6b4a8c', 0.2, 0.36, 0.08, 0.75, 0.04, -0.09); for (const y of [0.65, 1.05]) kit.box(town, kit.window, 0.11, 0.16, 0.05, 0.75, y, -0.09)
    const bell = kit.live(town, 0.75, 1.78, -0.4); kit.cone(bell, '#e2b04a', 0.12, 0.17, 0, -0.18, 0)
    const flames = [0, 1, 2, 3].map((i) => { const g = kit.live(town, 0.75 + 0.2 * Math.cos(i * 1.6 + 0.8), 1.5, -0.4 + 0.24 * Math.sin(i * 1.6 + 0.8)); kit.cone(g, kit.lit('#ff7a2a'), 0.14, 0.5, 0, 0, 0, 7); kit.cone(g, kit.lit('#ffe27a'), 0.08, 0.3, 0, 0, 0.05, 7); return g })
    const gang = [['#5b6e3f', '#2b2024'], ['#8a4a35', '#b5642f'], ['#4c5b7c', '#4b3a2c']].map(([coat, hair], i) => {
      const p = kit.person(town, 0, 0, 0, { coat, hair, trousers: '#5d4a3a', size: 1.3 })
      kit.ball(p.head, hair, 0.075, 0, 0.0, 0.035, 0.045, 0.06) // three beards that have never met a barber
      const pail = kit.live(p.armR, 0.03, -0.2, 0); kit.disk(pail, '#8fa3ad', 0.045, 0.1, 0, -0.08, 0, 0.065, 12)
      const loot = kit.live(p.armL, -0.03, -0.18, 0.04)
      if (i === 0) kit.ball(loot, '#c98a4a', 0.07, 0, 0, 0.05, 0.05, 0.15); else if (i === 1) for (let j = 0; j < 4; j++) kit.ball(loot, '#c0503c', 0.035, 0, -0.03 - j * 0.09, 0, 0.055); else kit.ball(loot, '#8a6a4a', 0.12, 0, -0.02, 0, 0.13)
      const hat = kit.live(p.head, 0, 0.14, -0.01)
      if (i === 0) { kit.ball(hat, '#e8402f', 0.1, 0, 0, 0, 0.09); kit.ring(hat, '#e2b04a', 0.095, 0.022, 0, -0.01, 0).rotation.x = Math.PI / 2; kit.box(hat, '#e2b04a', 0.05, 0.08, 0.03, 0, 0.0, 0.09) }
      else if (i === 1) { kit.disk(hat, '#2b2024', 0.15, 0.02); kit.disk(hat, '#2b2024', 0.09, 0.2); kit.disk(hat, '#e8402f', 0.093, 0.04, 0, 0.02, 0) }
      else { kit.disk(hat, '#ffffff', 0.08, 0.09); kit.ball(hat, '#ffffff', 0.13, 0, 0.13, 0, 0.08) }
      return { ...p, pail, loot, hat }
    })
    const sneak = curve([[-1.7, 1.75], [-0.9, 1.15], [0, 1.02], [0.9, 1.0], [1.75, 0.8]])
    const buckets = [5, 5.35, 5.7]
    secret('robbers', town, {
      seconds: 10,
      cues: [
        ...[0, 1, 2, 3, 4, 5].map((i): [number, () => void] => [0.3 + i * 0.42, () => sound.note(43 + (i % 2) * 6, { voice: 'wood', dur: 0.18, vol: 0.16 })]),
        ...[3.1, 3.5, 3.9, 4.3].map((s): [number, () => void] => [s, () => sound.note(79, { voice: 'bell', vol: 0.12 })]),
        [3, () => sound.hiss({ from: 700, to: 1100, dur: 2.4, vol: 0.09 })],
        ...buckets.map((s): [number, () => void] => [s + 0.35, () => { sound.hiss({ from: 2400, to: 500, dur: 0.5, vol: 0.2 }); sparks.burst(spot(town, 0.75, 1.8, -0.2), { n: 24, colors: ['#8fd4ee', '#ffffff'], up: 1.2, size: 0.07 }) }]),
        [6.9, () => { sound.tune('67:.5 67:.5 72 76', { voice: 'brass', bpm: 170 }); sparks.burst(spot(town, 0, 1, 1), { n: 40, colors: ['#ffd76a', '#ff8f6b', '#ffffff', '#3f9a94'] }) }],
      ],
      play(t) {
        const alarm = ramp(t, 3.2, 3.5), jobs = ramp(t, 6.4, 7)
        flames.forEach((f, i) => size(f, hold(t, 2.9 + i * 0.08, 3.4, buckets[Math.min(2, i)] + 0.3, buckets[Math.min(2, i)] + 0.8) * (1.7 + 0.35 * Math.sin(t * 17 + i * 2))))
        bell.rotation.z = 0.6 * Math.sin(t * 15) * hold(t, 3, 3.1, 4.6, 5)
        gang.forEach((g, i) => {
          const u = Math.min(1, Math.max(0, 0.12 + 0.72 * part(t, 0.1, 3) - i * 0.17)), q = sneak.getPointAt(u), d = sneak.getTangentAt(u)
          const run = ramp(t, 3.7 + i * 0.1, 4.7 + i * 0.1), tx = 0 + i * 0.6
          g.g.position.set(lerp(q.x, tx, run), 0.04 + (t < 3 ? 0.1 * Math.abs(Math.sin(t * 7.5 + i)) : 0) + 0.25 * hop(t, 3.2 + i * 0.05, 3.55 + i * 0.05) + 0.3 * hop(t, buckets[i], buckets[i] + 0.4), lerp(q.z, 0.5 + 0.15 * (i % 2), run) + 0.35 * jobs)
          size(g.g, t > 0 ? 1.3 * part(t, 0, 0.35) * (1 - ramp(t, 9.5, 9.9)) : 0)
          g.g.rotation.y = lerp(lerp(Math.atan2(d.x, d.z), 3, alarm), 0, jobs)
          g.walk(t < 3.2 ? t * 7.5 : t * 16, t < 3.1 ? 0.75 : 0.7 * hold(t, 3.7, 3.8, 4.7, 4.9))
          g.g.rotation.x = 0.16 * (1 - alarm)
          size(g.loot, 1 - ramp(t, 3.3, 3.6)); size(g.pail, ramp(t, 3.6, 3.9) * (1 - ramp(t, 6.3, 6.6)))
          if (t > 3.2) { g.armR.rotation.x += -2.6 * hop(t, buckets[i], buckets[i] + 0.6); const wave = hold(t, 7, 7.3, 9.1, 9.4); g.armL.rotation.z = -2.5 * wave; g.armL.rotation.x = 0 } else g.armL.rotation.z = -0.4
          size(g.hat, t > 6.4 + i * 0.25 ? pop(part(t, 6.4 + i * 0.25, 6.75 + i * 0.25)) : 0)
          if (t <= 0) { g.armL.rotation.z = 0; g.g.rotation.set(0, 0, 0) }
        })
      },
      focus: 0.29 * F * 1.25, look: [0.2, 1.8, 0.2], photo: 7.8,
    })

    // ---------- the black ship ----------
    // In the zoo they sail on a lake, so here too.
    kit.area(root, kit.water('#2f86ac', '#9fdce8'), Array.from({ length: 11 }, (_, i): P2 => { const a = (i / 11) * TAU, q = 3.5 * (0.92 + 0.16 * dice(i, 4)); return [12.7 + Math.cos(a) * q, -18.3 + Math.sin(a) * q * 0.95] }), { y: G - 0.02, h: 0.05, rim: R - 0.2 })
    const pirates = kit.live(LAKE, 9.7, G / 1.2, 2.2)
    const black = kit.live(pirates); black.rotation.y = 2.8
    ship(black, '#2a2230', '#5d4f68', 2.3, -1); kit.box(black, '#8c2f3c', 2, 0.05, 0.82, -0.2, 0.17, 0)
    { const f = kit.box(black, '#17131c', 0.4, 0.26, 0.02, 0.2, 2.2, 0); f.position.x = 0.22; kit.ball(black, '#ffffff', 0.07, 0.22, 2.35, 0); }
    const lamps = [-0.9, 0.95].map((x) => { kit.rod(black, '#7a5238', [x, 0.2, 0], [x, 0.62, 0], 0.02); kit.ball(black, kit.glow('#7dffb0', '#cfe6d6', 1.7), 0.08, x, 0.66, 0); return kit.halo(black, '#5dffa0', 1.5, x, 0.66, 0, { strength: 0.6 }) })
    void lamps
    const captain = kit.person(black, -0.75, 0.42, 0.1, { trousers: '#2b2430', hair: '#17131c', size: 2.1, turn: 2.6 })
    const red = kit.glow('#ff4a3c', '#a3182e', 0.28); kit.lathe(captain.g, red, [[0, 0], [0.14, 0], [0.12, 0.1], [0.09, 0.22], [0, 0.24]], 0, 0.12, 0, 12); for (const a of [captain.armL, captain.armR]) kit.rod(a, red, [0, 0.01, 0], [a === captain.armL ? -0.022 : 0.022, -0.12, 0], 0.036); kit.halo(captain.g, '#ffb45c', 1.6, 0, 0.4, -0.2, { strength: 0.35 })
    kit.ball(captain.head, '#17131c', 0.17, 0, 0.13, 0, 0.05, 0.11); kit.ball(captain.head, '#e2b04a', 0.03, 0, 0.17, 0.09); kit.ball(captain.head, '#17131c', 0.07, 0, -0.005, 0.045, 0.05, 0.05); kit.rod(captain.armR, '#dfe6ea', [0.03, -0.15, 0], [0.03, -0.24, 0.32], 0.018)
    const chest = kit.live(black, -0.1, 0.22, 0.12); kit.box(chest, '#8a5a34', 0.5, 0.24, 0.34); const lid = kit.live(chest, 0, 0.24, -0.17); kit.box(lid, '#a36c3e', 0.52, 0.09, 0.36, 0, 0, 0.17); kit.box(lid, '#e2b04a', 0.09, 0.1, 0.38, 0, 0, 0.17)
    const kids = ['#ffd23f', '#e8546a', '#3f9a94', '#8fb4ff', '#ff9a3d', '#b7e0a8'].map((c, i) => { const g = doll(pirates, kit.glow(c, c, 0.3), { hair: ['#e0b04a', '#2b2024', '#6d4630', '#b5642f', '#2b2024', '#e0b04a'][i], skin: ['#f0c09a', '#8d5a3b', '#f3cfae', '#f0c09a', '#c98f63', '#f0c09a'][i] }), a = kit.live(g, 0.1, 0.32, 0); kit.rod(a, c, [0, 0, 0], [0.04, 0.12, 0.05], 0.027); kit.rod(a, '#d9a868', [0.04, 0.13, 0.05], [0.05, 0.42, 0.09], 0.02); kit.rod(a, '#d9a868', [-0.02, 0.19, 0.06], [0.11, 0.19, 0.06], 0.017); return { g, a } })
    kit.area(pirates, granite, Array.from({ length: 9 }, (_, i): P2 => { const a = (i / 9) * TAU, q = 0.85 * (0.86 + 0.26 * dice(i, 9)); return [-1.55 + Math.cos(a) * q, 1.35 + Math.sin(a) * q * 0.8] }), { h: 0.24 })
    secret('pirate', pirates, {
      seconds: 10, when: 'night', otherwise: 'All hands are asleep. Pirates keep pirate hours, so come back after dark.',
      cues: [
        [0.2, () => sound.tune('45:1.5 45:.5 48 44 45:2', { voice: 'brass', bpm: 130, vol: 0.12 })],
        [3.1, () => { sound.hiss({ from: 700, to: 60, dur: 0.9, vol: 0.34 }); const at = spot(black, 0.2, 0.7, -0.6); sparks.burst(at, { n: 46, colors: ['#ffb84a', '#ff6a3a', '#fff0b0'], speed: 2, up: 2.2 }) }],
        [3.9, () => { sound.glide(300, 180, { dur: 0.5, type: 'sawtooth', vol: 0.06 }) }],
        [5.3, () => { [0, 1, 2, 3, 4, 5].forEach((i) => sound.glide(520 + i * 70, 900 + i * 60, { dur: 0.5, delay: i * 0.05, type: 'triangle', vol: 0.07 })) }],
        [6.5, () => sound.glide(900, 300, { dur: 0.5, type: 'triangle' })],
        [7.2, () => sound.note(43, { voice: 'wood', vol: 0.25 })],
        [7.7, () => { sound.tune('72:.5 76:.5 79:.5 84', { voice: 'glass', bpm: 220 }); sparks.burst(spot(pirates, -1.1, 1, 1.1), { n: 40, colors: ['#ffd23f', '#ff9fb4', '#8fb4ff'] }) }],
      ],
      play(t) {
        const near = hold(t, 0, 2.4, 9, 10)
        black.position.set(-0.55 * near, 0.03 * Math.sin(t * 3) * near, 0.05 * near); black.rotation.y = 2.8 + 0.12 * near; black.rotation.x = 0.1 * boing(t, 3.1, 12, 3)
        const roar = hold(t, 3.5, 3.8, 5.2, 5.5), fear = hold(t, 5.6, 5.9, 6.4, 6.6), leap = part(t, 6.5, 7.1), hidden = t >= 7.1 && t < 9
        captain.g.position.set(lerp(-0.75, -0.1, leap), 0.42 + 1 * hop(leap, 0, 1) - 0.15 * leap, 0.1)
        captain.g.visible = !hidden; captain.g.scale.setScalar(2.1 * (1 - 0.5 * leap)); if (t >= 9) { captain.g.position.set(-0.75, 0.42, 0.1); captain.g.scale.setScalar(2.1 * part(t, 9, 9.4) + 0.01) }
        captain.g.rotation.y = 2.6 + 0.12 * Math.sin(t * 30) * fear
        captain.armR.rotation.x = -2.3 * roar; captain.armL.rotation.z = -2 * roar - 2.4 * fear; captain.armR.rotation.z = 2.4 * fear
        lid.rotation.x = -1.7 * (hold(t, 5.8, 6.2, 7.05, 7.2) + hold(t, 8.8, 9, 9.3, 9.6)) - 0.28 * hold(t, 7.9, 8.1, 8.4, 8.5)
        kids.forEach(({ g, a }, i) => {
          size(g, t > 0 ? 1.45 * part(t, 0.4 + i * 0.1, 0.8 + i * 0.1) * (1 - ramp(t, 9.4, 9.9)) : 0)
          const rush = ramp(t, 5, 5.5), party = hold(t, 7.3, 7.6, 9, 9.4), quake = hold(t, 3.1, 3.2, 3.6, 3.9)
          // They stand on the skerry in front, and come one step closer when it is their turn to roar.
          g.position.set(-2.05 + (i % 3) * 0.42 + 0.02 * Math.sin(t * 40 + i) * quake, 0.24 + 0.22 * Math.abs(Math.sin(t * 9 + i)) * (hold(t, 5.1, 5.3, 6.4, 6.6) + party), 1.5 - Math.floor(i / 3) * 0.42 - 0.1 * rush)
          g.rotation.y = lerp(2.3, 0.4, party)
          a.rotation.x = 1.9 * (1 - rush); a.rotation.z = 0.3 * Math.sin(t * 12 + i) * rush
        })
      },
      idle(t) { black.position.y = 0.03 * Math.sin(t * 1.1); black.rotation.x = 0.02 * Math.sin(t * 0.9) },
      focus: 0.27 * F * 1.2, look: [-0.8, 1.7, 0.5], photo: 6,
    })

    // ---------- the white village, and Terje's boat ----------
    kit.area(WHITE, '#d9cbb0', [[-2.5, -1.2], [2.4, -1.9], [2.9, 1.1], [1, 1.9], [-1.6, 1.8]], { y: G - 0.03, h: 0.06, soft: false })
    kit.box(WHITE, '#a88560', 4.2, 0.1, 0.4, 0.2, G - 0.12, 2); for (let i = 0; i < 8; i++) kit.rod(WHITE, '#7d5f44', [-1.8 + i * 0.57, -0.1, 2.15], [-1.8 + i * 0.57, G + 0.06, 2.15], 0.035)
    const towns = kit.live(WHITE, 0, G + 0.03, 0), backs = ['#a8402f', '#b8502f', '#9c3a2c', '#a8402f', '#b04a34', '#98402e', '#b8502f', '#a3392b']
    // Red houses with a white front. What the neighbours at the back get to see is another matter.
    const BOARDS = 6, fronts = ([[-1.95, 0.75, 0.76, 0.6, 0.12], [-1.05, 0.95, 0.8, 0.72, 0.03], [-0.1, 0.9, 0.84, 0.62, 0], [0.85, 0.85, 0.78, 0.76, -0.05], [1.8, 0.7, 0.8, 0.6, -0.12], [-1.45, -0.45, 0.78, 0.58, 0.1], [-0.45, -0.5, 0.8, 0.66, 0], [1.6, -0.75, 0.76, 0.58, -0.1]] as const).map(([x, z, w, h, turn], i) => {
      const g = kit.group(towns, x, 0, z), a = w / 2, up = w * 0.55, top = (u: number) => h + up * (1 - Math.abs(u) / a), paint = i === 4 ? '#fbf1da' : white; g.rotation.y = turn
      kit.house(g, backs[i], 0, 0, { w, d: 0.72, h, floors: h > 0.65 ? 2 : 1, roof: i % 3 ? tile : '#54525c', pitch: 0.55, chimney: i % 2 === 0 })
      const coat = kit.live(g, 0, 0, 0.365); kit.cut(coat, paint, [[-a, 0], [a, 0], [a, h], [0, h + up], [-a, h]], 0.012)
      // The same front board by board, only there while the brush is at work.
      const boards = i < 5 ? Array.from({ length: BOARDS }, (_, k) => { const u = -a + (k / BOARDS) * w, v = u + w / BOARDS, b = kit.live(g, 0, 0, 0.365); kit.cut(b, paint, [[u, 0], [v, 0], [v, top(v)], [u, top(u)]], 0.012); b.visible = false; return { b, u: (u + v) / 2, h: top((u + v) / 2) } }) : []
      return { coat, boards, x, z, turn, s: i < 5 ? 1.3 + i * 0.78 : 1.3 + ((x + 2.3) / 4.5) * 3.8 }
    })
    { const c = kit.group(WHITE, 0.6, G + 0.03, -0.75); kit.box(c, white, 0.4, 1.15, 0.4, 0, 0, 0.3); kit.cone(c, '#54525c', 0.31, 0.85, 0, 1.15, 0.3, 4).rotation.y = Math.PI / 4; kit.house(c, backs[1], 0, -0.35, { w: 0.62, d: 1, h: 0.62, roof: '#54525c', pitch: 0.6, chimney: false, door: false }) }
    kit.flag(WHITE, 2.45, G, 1.35, { h: 1.35 }); kit.tree(WHITE, -2.3, -0.5, 0.65, G); kit.tree(WHITE, 2.95, 0.2, 0.6, G); for (const x of [-1.5, 0.4, 2]) kit.lamp(WHITE, x, 1.5, G + 0.03, 0.6)
    for (const [x, z, c, turn] of [[-1.3, 2.55, '#c98a4a', 0.1], [-0.2, 2.6, '#fffdf6', -0.1], [1, 2.55, '#b5703a', 0.15], [2, 2.6, '#3b7ea1', 0]] as const) kit.boat(WHITE, x, z, { color: c, len: 0.75, cabin: '', turn: turn + 1.5 }).userData.live = false
    const painter = kit.person(towns, -2.4, 0, 1.5, { coat: '#fffdf6', trousers: '#3b7ea1', hair: '#6d4630', size: 1.15, turn: 0.5 }), brush = kit.live(painter.armR, 0.03, -0.16, 0); kit.rod(brush, '#a87a4c', [0, 0, 0], [0, 0, 0.18], 0.014); kit.box(brush, '#ffffff', 0.07, 0.05, 0.08, 0, -0.02, 0.2)
    const pot = kit.live(painter.armL, -0.03, -0.17, 0); kit.disk(pot, '#8b98a8', 0.05, 0.1, 0, -0.1, 0, 0.055, 10); kit.disk(pot, '#ffffff', 0.048, 0.01, 0, -0.005, 0)
    const pole = kit.live(towns), tip = kit.live(towns); kit.disk(pole, '#a87a4c', 0.017, 1); kit.box(tip, '#ffffff', 0.15, 0.09, 0.07, 0, -0.04, 0); pole.visible = tip.visible = false
    const aunt = kit.person(towns, 1.3, -0.03, 1.95, { coat: '#7a4d8c', trousers: '#3b3530', hair: '#e8e6e0', size: 1.1, turn: -2.4 })
    // The back lane: washing on the line, and somebody who has to look at it all.
    const neighbour = kit.person(towns, 0.35, 0, -1.62, { coat: '#3f8f8a', trousers: '#4a3b34', hair: '#e0b04a', size: 1.15, turn: 2.6 })
    for (const x of [-1.75, -0.35]) kit.rod(WHITE, '#8a6a4a', [x, G, -1.5], [x, G + 0.62, -1.5], 0.022); kit.rod(WHITE, '#f4efe2', [-1.75, G + 0.58, -1.5], [-0.35, G + 0.58, -1.5], 0.008)
    for (const [x, w, h, c] of [[-1.5, 0.24, 0.3, '#fffdf6'], [-1.18, 0.2, 0.2, '#e9b23b'], [-0.9, 0.22, 0.26, '#8fb4d8'], [-0.6, 0.2, 0.32, '#fffdf6']] as const) kit.box(WHITE, c, w, h, 0.015, x, G + 0.58 - h, -1.5)
    for (let i = 0; i < 9; i++) kit.disk(WHITE, i % 2 ? '#b98a58' : '#a3743f', 0.05, 0.3, 1.05 + (i % 3) * 0.1 + (i > 5 ? 0.03 : 0), G + 0.08 + Math.floor(i / 3) * 0.09, -1.45, 0.05, 8).rotation.x = Math.PI / 2
    const gaze = kit.live(towns, 0, -0.1, 0.4), reach = new T.Vector3(), UP = new T.Vector3(0, 1, 0), round = curve([[2.15, 1.65], [2.55, 1.2], [2.55, 0.3], [2.42, -0.62]])
    act('whitetowns', towns, {
      seconds: 14,
      cues: [[0.3, () => sound.glide(620, 240, { dur: 0.7, type: 'triangle', vol: 0.08 })], ...fronts.slice(0, 5).flatMap(({ s }, i): [number, () => void][] => [0, 0.22, 0.44].map((d, k): [number, () => void] => [s + d, () => { sound.hiss({ from: 900 + k * 300, to: 1900, dur: 0.16, vol: 0.07 }); if (!k) sound.note([72, 74, 76, 79, 81][i], { voice: 'glass', vol: 0.1 }) }])),
        [5.2, () => { sound.tune('72:.5 76:.5 79:.5 84', { voice: 'glass', bpm: 200 }); sparks.burst(spot(towns, 0, 1, 1.5), { n: 24, colors: ['#ffffff', '#fff4e2'] }) }], [10.1, () => sound.tune('60 58:.5 57', { voice: 'brass', bpm: 170, vol: 0.09 })], [11.7, () => sound.tune('67:.5 64', { voice: 'wood', bpm: 170, vol: 0.14 })]],
      idle(t) { painter.armR.rotation.x = -1.4 + 0.5 * Math.sin(t * 2.4) },
      play(t) {
        const over = ramp(t, 5.2, 9.7); gaze.position.set(0.3 * over, lerp(-0.1, -0.15, over), lerp(0.4, -1.1, over)) // first the fronts, then the back lane
        // Once they were all red. Then the paint came, from the sea side.
        fronts.forEach(({ coat, boards, x, s }) => {
          const wash = 1 - ramp(t, 0.25 + (x + 2) * 0.08, 0.7 + (x + 2) * 0.08), k = boards.length ? (t < s + 0.72 ? 0 : 1) : ramp(t, s, s + 0.6)
          coat.scale.y = Math.max(0.01, wash, k); coat.visible = Math.max(wash, k) > 0.01
          boards.forEach(({ b }, i) => { const q = part(t, s + i * 0.12, s + (i + 1) * 0.12); b.visible = q > 0 && k === 0; b.scale.y = Math.max(0.01, q) })
        })
        const work = part(t, 1.3, 5.14), busy = t > 1.25 && t < 5.15, go = ramp(t, 9.3, 11.1) * (1 - ramp(t, 12.6, 13.7)), moving = (t > 9.3 && t < 11.1) || (t > 12.6 && t < 13.7), late = t > 5.15 && t < 13.75
        if (busy) painter.g.position.set(lerp(-2.4, 2.15, work), 0.02 * Math.abs(Math.sin(t * 11)), lerp(1.5, 1.65, part(work, 0, 0.1)))
        else if (late) { painter.g.position.copy(round.getPointAt(go)) } else painter.g.position.set(-2.4, 0, 1.5)
        painter.walk(t * 11, busy ? 0.35 : moving ? 0.8 : 0)
        const shrug = hold(t, 11.5, 11.8, 12.3, 12.6), proud = hold(t, 5.2, 5.5, 8.6, 9.2)
        painter.g.rotation.y = busy ? Math.PI : !late ? 0.5 : t < 9.3 ? lerp(Math.PI, 0.6, ramp(t, 5.2, 5.6)) : t < 11.1 ? 2.9 : t < 12.6 ? lerp(2.9, 3.5, ramp(t, 11.1, 11.4)) : 0
        brush.visible = !busy; pole.visible = tip.visible = busy
        if (busy) {
          const now = fronts[Math.min(4, Math.max(0, Math.floor((t - 1.3) / 0.78)))], n = Math.min(BOARDS - 0.001, Math.max(0, (t - now.s) / 0.12)), { u, h } = now.boards[Math.floor(n)], from = painter.g.position
          tip.position.set(now.x + Math.cos(now.turn) * u, Math.max(0.12, (n % 1) * h), now.z - Math.sin(now.turn) * u + 0.42)
          pole.position.set(from.x - 0.12, 0.47, from.z - 0.13); reach.copy(tip.position).sub(pole.position); pole.scale.y = reach.length(); pole.quaternion.setFromUnitVectors(UP, reach.normalize())
          painter.armR.rotation.x = -2.2
        } else painter.armR.rotation.x = moving ? painter.armR.rotation.x : -1.4 * (late ? 0 : 1) + (late ? 0 : 0.5 * Math.sin(t * 9))
        painter.armR.rotation.z = 2 * shrug; painter.armL.rotation.z = -2 * shrug - 0.9 * proud; if (!busy && !moving) painter.armL.rotation.x = 0
        painter.head.rotation.z = 0.35 * shrug; painter.head.rotation.x = -0.25 * proud
        const clap = hold(t, 5.1, 5.4, 8, 8.5), gasp = hold(t, 9.9, 10.2, 11.3, 11.6), sigh = hold(t, 11.9, 12.2, 13.2, 13.7)
        aunt.armL.rotation.set(-1.4 * clap, 0, 0.35 * clap * Math.sin(t * 16)); aunt.armR.rotation.set(-1.4 * clap, 0, -0.35 * clap * Math.sin(t * 16)); aunt.g.position.y = -0.03 + 0.06 * clap * Math.abs(Math.sin(t * 8))
        neighbour.armL.rotation.z = -2.5 * gasp; neighbour.armR.rotation.z = 2.5 * gasp; neighbour.g.position.y = 0.2 * hop(t, 9.9, 10.3); neighbour.g.rotation.y = 2.6 - 2.2 * hold(t, 9.3, 9.8, 13.2, 13.8); neighbour.head.rotation.y = 0.55 * sigh * Math.sin(t * 9); neighbour.head.rotation.x = 0.25 * sigh
      },
      // Over the sea to the other side, where the paint ran out.
      walk: [[0, 0, 27, 0.78], [5.2, 0, 27, 0.78], [9.7, 160, 30, 0.74], [14, 168, 30, 0.74]],
      focus: 0.32 * F * 1.1, look: gaze, photo: 10.8,
    })
    skerry(5.4, 9.7, 1.25, 0.14, 0, 13, TERJE); kit.area(TERJE, '#f2e2b2', [[4.4, 9.5], [5.2, 8.9], [6.2, 9.3], [6.3, 10.2], [5.4, 10.6], [4.6, 10.3]], { h: 0.2 })
    const danish = kit.sign(TERJE, 'DENMARK', 0.32, 5.3, 0.62, 9.75, { bg: '#fffdf6', ink: '#a8182c' }); danish.rotation.x = -0.15; kit.rod(TERJE, '#8a6a4a', [4.75, 0.15, 9.7], [4.75, 0.7, 9.7], 0.03); kit.rod(TERJE, '#8a6a4a', [5.85, 0.15, 9.7], [5.85, 0.7, 9.7], 0.03)
    kit.flag(TERJE, 6.35, 0.15, 9.5, { h: 1.2, field: '#c8102e', cross: '#ffffff' })
    kit.box(TERJE, '#c9a27a', 0.02, 0.02, 0.02, 5, 0.1, 9.4)
    const story = kit.live(TERJE)
    const dinghy = kit.boat(story, -6.8, 2.1, { color: '#9a6b42', len: 1.45, cabin: '' }); kit.box(dinghy, '#7d5534', 0.12, 0.05, 0.42, 0.05, 0.16, 0); kit.box(dinghy, '#7d5534', 0.12, 0.05, 0.4, -0.45, 0.16, 0)
    const terje = kit.person(dinghy, 0.05, 0.07, 0, { coat: '#4f6f8f', trousers: '#3b3530', hair: '#5a3d28', size: 1.35, turn: -Math.PI / 2 }), grey = kit.live(terje.head); kit.ball(grey, '#e8e6e0', 0.095, 0, 0.092, -0.02, 0.08); kit.ball(grey, '#e8e6e0', 0.07, 0, -0.01, 0.04, 0.045, 0.055)
    const oars = [-1, 1].map((s) => { const g = kit.live(dinghy, -0.12, 0.22, s * 0.2); kit.rod(g, '#e0c08a', [0, 0.06, -s * 0.14], [0, -0.14, s * 0.62], 0.022); kit.box(g, '#e0c08a', 0.1, 0.02, 0.2, 0, -0.15, s * 0.6); return { g, s } })
    const casks = [0, 1, 2].map(() => { const g = kit.live(story); kit.lathe(g, '#c08a4a', [[0, 0], [0.11, 0], [0.145, 0.13], [0.11, 0.26], [0, 0.26]], 0, 0, 0, 12); for (const y of [0.05, 0.18]) kit.disk(g, '#5b4334', 0.142, 0.025, 0, y, 0, 0.142, 14); return g })
    const warship = ship(story, '#2f2a35', '#fff8e6', 2.4, 1); kit.box(warship, '#e2b04a', 1.55, 0.06, 0.84, -0.15, 0.06, 0); kit.box(warship, '#c8202f', 0.3, 0.18, 0.02, -1.05, 0.75, 0)
    const yacht = kit.live(story); { const b = kit.boat(yacht, 0, 0, { color: '#ffffff', len: 1.4, cabin: '' }); kit.rod(b, '#8a6a4a', [0.1, 0, 0], [0.1, 1.4, 0], 0.025); kit.cut(b, '#fff8e6', [[0.06, 0.25], [-0.6, 0.3], [0.06, 1.35]], 0.02) }
    const rescued = [doll(story, '#23356b', { hair: '#8a8a8a', trousers: '#f4efe2' }), doll(story, '#7fb0a0', { hair: '#b5642f', skirt: '#7fb0a0' }), doll(story, '#ffd23f', { hair: '#e0b04a', skirt: '#ffd23f' })]
    const over = curve([[-6.8, 2.1], [-4.6, 3], [-2.6, 4.6], [-0.6, 6.4], [1.6, 7.9], [4, 8.9]]), pier = new T.Vector3(5, 0.2, 9.35), eye = kit.live(story)
    const hunt = curve([[6, 6.6], [4.4, 6.2], [2.6, 6.5], [1.2, 6.5]], 0), away = curve([[1.2, 6.5], [-0.2, 7.2], [0.5, 9.4], [2.4, 11.2]], 0)
    /** From the rowing boat to the coordinates of the story. */
    const inStory = (v: T.Vector3) => story.worldToLocal(dinghy.localToWorld(v))
    secret('terje', story, {
      seconds: 13,
      cues: [
        ...[0, 1, 2, 3].map((i): [number, () => void] => [0.3 + i * 0.65, () => sound.hiss({ from: 700, to: 300, dur: 0.4, vol: 0.08 })]),
        ...[3, 3.3, 3.6].map((s): [number, () => void] => [s + 0.3, () => sound.note(48, { voice: 'wood', vol: 0.2 })]),
        [5.4, () => { sound.hiss({ from: 500, to: 70, dur: 0.7, vol: 0.3 }); sparks.burst(spot(warship, 0.2, 0.4, 0.5), { n: 18, colors: ['#ffffff', '#d8d4cc'], gravity: -0.3, up: 0.7, size: 0.1 }) }],
        [5.8, () => splash(spot(dinghy, 0.3, 0.1, 0.4), 34)],
        [6.3, () => sound.tune('57 53 50:2', { voice: 'glass', bpm: 100 })],
        [8.6, () => { sound.hiss({ from: 400, to: 900, dur: 1.6, vol: 0.14 }); splash(spot(yacht, 0.4, 0, 0.2), 20) }],
        [11, () => sound.tune('60:.5 64:.5 67:.5 72:2', { voice: 'glass', bpm: 130 })],
      ],
      play(t) {
        const later = t >= 8.2 && t < 12.7, meet = 0.62; story.updateWorldMatrix(true, false)
        // Out, the barrels, half the way home. Then years pass.
        const k = t < 3 ? ramp(t, 0, 2.9) : t < 8.2 ? lerp(1, meet, ramp(t, 4.1, 5.5)) : later ? lerp(0.2, 0.55, ramp(t, 8.3, 9.9)) - 0.18 * ramp(t, 11, 12.7) : 0
        sail(dinghy, over, k, (t > 3.8 && t < 8.2) || t > 11 && t < 12.7)
        if (t < 8 && t > 4.2 && t < 4.6) dinghy.rotation.y -= 0.6 * hop(t, 4.2, 4.6)
        dinghy.position.y = 0.03 * Math.sin(t * 4) + (t > 6.6 && t < 8.2 ? 0 : 0)
        dinghy.rotation.x = 0.16 * boing(t, 5.8, 11, 2)
        const taken = ramp(t, 7.1, 7.5) * (t < 8.2 ? 1 : 0)
        size(dinghy, 1 - taken); if (t >= 8.2 && t < 8.5) size(dinghy, part(t, 8.2, 8.5)); if (t > 12.5) size(dinghy, t < 12.7 ? 1 - part(t, 12.5, 12.7) : part(t, 12.7, 12.95))
        size(grey, later ? 1 : 0)
        const row = hold(t, 0.1, 0.3, 2.7, 2.9) + hold(t, 4.1, 4.3, 5.4, 5.6) + hold(t, 8.3, 8.5, 9.7, 9.9) + hold(t, 11.1, 11.3, 12.4, 12.6)
        oars.forEach(({ g, s }) => { g.rotation.y = 0.55 * Math.sin(t * 9.6) * row; g.rotation.x = s * -0.22 * Math.cos(t * 9.6) * row })
        terje.g.rotation.x = 0; terje.armL.rotation.x = terje.armR.rotation.x = -1.25 - 0.35 * Math.sin(t * 9.6) * row; terje.head.rotation.x = 0.35 * hold(t, 6, 6.4, 7.4, 7.6)
        const up = hold(t, 5.9, 6.2, 7.3, 7.6); terje.armL.rotation.z = -1 * up; terje.armR.rotation.z = up; if (up) terje.armL.rotation.x = terje.armR.rotation.x = lerp(-1.25, -2.4, up)
        dinghy.updateMatrixWorld()
        casks.forEach((g, i) => {
          const j = part(t, 3 + i * 0.3, 3.35 + i * 0.3), seat = inStory(new T.Vector3(0.42 - (i === 1 ? 0.02 : 0) - (i === 2 ? 0.22 : 0), 0.13, (i - 1) * 0.0 + (i === 0 ? -0.11 : i === 1 ? 0.13 : 0)))
          const quay = pier.clone().add(new T.Vector3(i * 0.32 - 0.1, 0, (i % 2) * 0.25)), drop = part(t, 5.8 + i * 0.12, 6.4 + i * 0.12), sink = ramp(t, 6.7 + i * 0.2, 7.5 + i * 0.2)
          g.position.lerpVectors(quay, seat, j); g.position.y += 0.7 * hop(j, 0, 1); g.rotation.set(0, 0, 0)
          if (drop > 0) { const fall = new T.Vector3(1.5 + i * 0.5, 0, 6.9 + 0.75 * ((i + 1) % 2) + i * 0.2); g.position.lerp(fall, drop); g.position.y = lerp(0.13, -0.02, drop) + 0.6 * hop(drop, 0, 1) - 0.4 * sink; g.rotation.z = drop * 1.3 }
          size(g, t >= 8.2 ? (t > 12.7 ? part(t, 12.7, 12.95) : 0) : 1 - (drop > 0 ? sink : 0)); if (t >= 8.2) { g.position.copy(quay); g.rotation.set(0, 0, 0) }
        })
        const come = ramp(t, 4.2, 5.8), leave = ramp(t, 7.3, 8.4)
        sail(warship, leave > 0 ? away : hunt, leave > 0 ? leave : come); size(warship, t > 0 ? part(t, 4.1, 4.5) * (1 - ramp(t, 8, 8.5)) : 0)
        yacht.position.set(0.9, -0.05 - 0.25 * ramp(t, 10.8, 12), 7.2); yacht.rotation.set(-0.5 - 0.15 * Math.sin(t * 5), 0.5, 0.18 * Math.sin(t * 4)); size(yacht, t > 0 ? 1.15 * part(t, 8.2, 8.6) * (1 - ramp(t, 11.6, 12.4)) : 0)
        rescued.forEach((g, i) => {
          const j = part(t, 9.9 + i * 0.3, 10.35 + i * 0.3), from = yacht.position.clone().add(new T.Vector3(-0.22 + i * 0.24, 0.16, 0.22 - i * 0.12)), to = inStory(new T.Vector3([0.38, -0.4, -0.58][i], 0.12, [0, 0.07, -0.1][i]))
          g.position.lerpVectors(from, to, j); g.position.y += 0.45 * hop(j, 0, 1); g.rotation.y = 0.3
          size(g, t > 0 ? [1.2, 1.15, 0.8][i] * part(t, 8.3, 8.6) * (1 - ramp(t, 12.4, 12.7)) : 0)
        })
        eye.position.copy(dinghy.position); eye.position.y = 0.4; if (t > 8.2 && t < 12.7) eye.position.lerp(yacht.position, 0.6); eye.updateMatrixWorld()
      },
      idle(t) { dinghy.position.y = 0.03 * Math.sin(t * 1.5) },
      focus: 0.4 * F, look: eye, photo: 5.6,
    })

    // ---------- a warm rock ----------
    skerry(1.2, 3.5, 1.35, 0.3, 0.3, 8, SUNNY); for (const [x, z, q, h, g, n] of [[14.2, 10.6, 0.9, 0.2, 0.5, 5], [-16.8, 15.6, 0.6, 0.15, 0, 17], [12.6, 6.6, 0.7, 0.18, 0.4, 22], [15, 3.6, 0.45, 0.12, 0, 9], [15.8, 6.4, 1, 0.22, 0.5, 11], [-21.4, 5.2, 1.1, 0.26, 0.5, 51], [-19.4, 8.4, 0.55, 0.15, 0, 52], [-22.4, 9.2, 0.7, 0.17, 0, 53], [17.2, 0.6, 1.5, 0.3, 0.6, 31], [22.4, 1.2, 0.8, 0.2, 0.4, 33], [23.6, -3.6, 0.7, 0.18, 0, 35],[17.2, 15.6, 0.7, 0.16, 0, 39], [5.4, 22.8, 0.8, 0.18, 0, 41], [-8.6, 20.2, 0.5, 0.14, 0, 43], [12, 20.4, 0.7, 0.16, 0.4, 45], [20.6, -0.6, 0.6, 0.15, 0, 4], [-11, 15.4, 0.6, 0.15, 0, 12], [5, 16.2, 0.5, 0.14, 0, 15], [17.4, 11.4, 0.55, 0.15, 0, 19]]) skerry(x, z, q, h, g, n)
    const rock = kit.live(SUNNY, 1.2, 0, 3.5)
    const berth: P2[][] = [[[-1.9, 1], [-1.75, 0.75], [-1.5, 0.45]], [[0.3, 2.05], [0.2, 1.8], [0, 1.55]], [[2.35, 0.8], [2, 0.5], [1.65, 0.15]]]
    const boats = berth.map((b, i) => { const g = kit.boat(rock, b[0][0], b[0][1], { color: ['#c98a4a', '#fffdf6', '#b5703a'][i], len: 1.15, cabin: '' }); kit.box(g, '#8a5a34', 0.3, 0.12, 0.2, -0.05, 0.1, 0); kit.rod(g, '#f2efe8', [-0.52, 0.1, 0], [-0.6, 0.42, 0], 0.012); kit.box(g, '#c8102e', 0.17, 0.11, 0.012, -0.69, 0.3, 0); return { g, c: curve(b) } })
    const place3: P2[] = [[-0.72, 0.2], [0.02, 0.42], [0.76, 0.12]], towels = place3.map(([x, z], i) => { const g = kit.live(rock, x, 0.31, z); kit.box(g, ['#ff7a5c', '#3fa9d8', '#ffd23f'][i], 0.4, 0.025, 0.8); for (const k of [-0.2, 0.05, 0.3]) kit.box(g, '#ffffff', 0.41, 0.028, 0.06, 0, 0, k); return g })
    const sunny = ['#e8402f', '#2f7f9f', '#8c4fa0'].map((c, i) => {
      const p = kit.person(rock, 0, 0, 0, { coat: i === 1 ? c : '#f3c39c', trousers: c, hair: ['#6d4630', '#e0b04a', '#2b2024'][i], size: 1.6 }), wool = kit.live(p.g)
      kit.lathe(wool, ['#e9e2d0', '#2d4a7a', '#a8433a'][i], [[0, 0], [0.13, 0], [0.13, 0.1], [0.1, 0.22], [0, 0.24]], 0, 0.13, 0, 12); kit.disk(wool, '#ffffff', 0.128, 0.03, 0, 0.24, 0, 0.12, 12)
      return { ...p, wool }
    })
    const waiting = kit.live(rock); ['#e8402f', '#2f7f9f', '#8c4fa0'].forEach((c, i) => statue(waiting, berth[i][0][0], 0.1, berth[i][0][1], { coat: i === 1 ? c : '#f3c39c', trousers: c, hair: ['#6d4630', '#e0b04a', '#2b2024'][i], size: 1.6, turn: [0.35, 0, -0.35][i] }))
    const puff = kit.cloud(rock, 0, 2.05, 0.7, 1.1, '#c3cfda'), shade = kit.live(rock, 0, 0.36, 0.2)
    void shade
    secret('skerry', rock, {
      seconds: 11,
      cues: [
        ...Array.from({ length: 7 }, (_, i): [number, () => void] => [0.1 + i * 0.24, () => sound.note(38, { voice: 'wood', dur: 0.12, vol: 0.18 })]), // the slow engine of a wooden boat
        [2.9, () => sound.tune('72:.5 76:.5 79', { voice: 'glass', bpm: 160 })],
        [5, () => sound.hiss({ from: 300, to: 700, dur: 1, vol: 0.12 })],
        [5.7, () => sound.glide(700, 350, { dur: 0.4, type: 'triangle' })],
        [8.6, () => sound.tune('72:.5 76:.5 79 84', { voice: 'glass', bpm: 180 })],
      ],
      play(t) {
        waiting.visible = t <= 0;         const gone = ramp(t, 9.9, 10.8), cold = hold(t, 5.5, 5.8, 8.4, 8.7)
        boats.forEach(({ g, c }, i) => { sail(g, c, ramp(t, 0, 1.7) * (1 - gone), false); g.position.y = 0.025 * Math.sin(t * 4 + i) * (t > 0 ? 1 : 0) })
        towels.forEach((g, i) => { const k = pop(part(t, 2.3 + i * 0.1, 2.7 + i * 0.1)) * (t > 2.2 ? 1 : 0) * (1 - ramp(t, 9.6, 10)); size(g, k); g.rotation.y = [0.35, 0, -0.35][i] })
        sunny.forEach((p, i) => {
          const s = 1.6 + i * 0.15, j = part(t, s, s + 0.55), off = part(t, 9.9 + i * 0.1, 10.4 + i * 0.1), lie = ramp(t, 2.9 + i * 0.12, 3.3 + i * 0.12) * (1 - cold) * (1 - ramp(t, 9.5, 9.8))
          const b = boats[i].g.position, seat = new T.Vector3(b.x, b.y + 0.1, b.z), land = new T.Vector3(place3[i][0], 0.33, place3[i][1])
          const q = off > 0 ? land.clone().lerp(seat, off) : seat.clone().lerp(land, j); q.y += 0.5 * (hop(j, 0, 1) + hop(off, 0, 1))
          q.y += 0.08 * lie; q.z += 0.3 * lie
          p.g.position.copy(q); p.g.rotation.set(-1.45 * lie, [0.35, 0, -0.35][i] + (cold ? 0.03 * Math.sin(t * 45 + i) * cold : 0), 0)
          p.armL.rotation.z = -2.6 * lie; p.armR.rotation.z = 2.6 * lie; if (cold) { p.armL.rotation.x = p.armR.rotation.x = -1 * cold; p.head.rotation.x = -0.45 * cold } else { p.armL.rotation.x = p.armR.rotation.x = 0; p.head.rotation.x = 0 }
          size(p.wool, cold); p.g.visible = t > 0
        })
        puff.position.x = t < 7 ? lerp(-4.5, 0.1, ramp(t, 4.2, 5.6)) : lerp(0.1, 4.5, ramp(t, 7.6, 9)); size(puff, t > 0 ? 1.15 * hold(t, 4.1, 4.6, 8.6, 9) : 0)
      },
      idle(t) { boats.forEach(({ g }, i) => { g.position.y = 0.03 * Math.sin(t * 1.6 + i * 2); g.rotation.x = 0.06 * Math.sin(t * 1.3 + i) }) },
      focus: 0.27 * F * 1.25, look: [0, 1.65, 0.2], photo: 6.8,
    })

    // ---------- Lindesnes ----------
    skerry(-6.9, 6.1, 2.25, 0.31, 0, 23, CAPE)
    const knoll = kit.hill(CAPE, -7, 5.8, 1.75, 0.95, { colors: ['#dcc4b2', '#cfb5a3', '#e4d2c2'], rough: 0.1, seed: 3 }), top = knoll(-7, 5.8)
    const cape = kit.live(CAPE, -7, top - 0.04, 5.8)
    const tower = kit.group(cape); tower.scale.setScalar(1.35)
    kit.disk(tower, '#b9b2a8', 0.62, 0.1, 0, -0.06, 0, 0.58)
    kit.lathe(tower, white, [[0.42, 0], [0.4, 0.12], [0.33, 0.2], [0.24, 1.85], [0, 1.85]], 0, 0, 0, 20)
    kit.disk(tower, '#d2322c', 0.305, 0.36, 0, 0.72, 0, 0.283, 20)
    kit.disk(tower, '#d2322c', 0.36, 0.08, 0, 1.83, 0, 0.36, 20); kit.ring(tower, '#d2322c', 0.35, 0.016, 0, 2.06, 0).rotation.x = Math.PI / 2; for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; kit.rod(tower, '#d2322c', [Math.cos(a) * 0.35, 1.9, Math.sin(a) * 0.35], [Math.cos(a) * 0.35, 2.06, Math.sin(a) * 0.35], 0.012) }
    kit.disk(tower, kit.glow('#ffe39a', '#fff1c9', 2), 0.19, 0.36, 0, 1.91, 0, 0.19, 12); kit.disk(tower, '#d2322c', 0.25, 0.05, 0, 2.26, 0); kit.lathe(tower, '#d2322c', [[0.25, 0], [0.18, 0.14], [0, 0.22]], 0, 2.3, 0, 16); kit.ball(tower, '#d2322c', 0.05, 0, 2.56, 0)
    kit.box(tower, '#7a3f35', 0.17, 0.32, 0.06, 0, 0.04, 0.38); for (const y of [0.52, 1.3]) kit.box(tower, kit.window, 0.09, 0.14, 0.05, 0, y, 0.33 - y * 0.05)
    kit.halo(tower, '#ffe39a', 3, 0, 2.08, 0, { strength: 0.75 })
    kit.house(CAPE, white, -8.2, 6.6, { w: 0.72, d: 0.85, h: 0.45, y: 0.24, roof: tile, turn: 0.5 }); kit.house(CAPE, white, -8.3, 5, { w: 0.6, d: 0.75, h: 0.42, y: 0.26, roof: tile, turn: -0.3, chimney: false })
    const beams = kit.live(CAPE, -7, top + 2.77, 5.8), light = new T.MeshBasicMaterial({ color: '#ffeeb0', transparent: true, opacity: 0.2, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide })
    for (const s of [-1, 1]) { const c = kit.mesh(beams, new T.ConeGeometry(0.62, 6, 18, 1, true).translate(0, -3, 0), light); c.rotation.z = s * Math.PI / 2 }
    let sweep = 0
    every((t) => { beams.visible = night() > 0.3 || sweep > 0; light.opacity = Math.max(0.2 * night(), 0.3 * sweep); beams.rotation.y = -t * 0.55 })
    // 1656, and the fire that came after.
    const old = kit.live(cape, 1.35, -0.62, 0.9), cabin = kit.live(old)
    for (const [x, z] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) kit.rod(cabin, '#7d5534', [x * 1.3, 0, z * 1.3], [x, 0.95, z], 0.035)
    for (const y of [0.05, 0.42]) kit.box(cabin, '#a87a4c', 0.5, 0.32, 0.5, 0, y, 0); kit.box(cabin, '#8a5f3a', 0.58, 0.05, 0.58, 0, 0.93, 0); kit.cone(cabin, '#6b4a35', 0.48, 0.32, 0, 1.36, 0, 4).rotation.y = Math.PI / 4; for (const [x, z] of [[-0.23, -0.23], [0.23, -0.23], [-0.23, 0.23], [0.23, 0.23]]) kit.rod(cabin, '#7d5534', [x, 0.95, z], [x, 1.38, z], 0.022)
    const candles = kit.live(cabin, 0, 0.98, 0); for (let i = 0; i < 9; i++) { const x = ((i % 3) - 1) * 0.14, z = (Math.floor(i / 3) - 1) * 0.14; kit.rod(candles, '#fff6dc', [x, 0, z], [x, 0.12, z], 0.018); kit.ball(candles, kit.lit('#ffc24a'), 0.024, x, 0.16, z, 0.04) }
    const grate = kit.live(old); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; kit.rod(grate, '#33323c', [Math.cos(a) * 0.17, 0, Math.sin(a) * 0.17], [Math.cos(a) * 0.3, 0.5, Math.sin(a) * 0.3], 0.025) } kit.ring(grate, '#33323c', 0.3, 0.025, 0, 0.48, 0).rotation.x = Math.PI / 2; for (let i = 0; i < 7; i++) kit.ball(grate, i % 2 ? '#26242c' : '#3a353f', 0.1, 0.16 * Math.cos(i * 2.1), 0.32 + 0.03 * (i % 3), 0.16 * Math.sin(i * 2.1))
    const blaze = [0, 1, 2, 3, 4].map((i) => { const g = kit.live(grate, 0.13 * Math.cos(i * 1.26), 0.36, 0.13 * Math.sin(i * 1.26)); kit.cone(g, kit.lit(i % 2 ? '#ff8a2a' : '#ff5a24'), 0.15, 0.85, 0, 0, 0, 7); kit.cone(g, kit.lit('#ffe27a'), 0.09, 0.5, 0, 0, 0.06, 7); return g }), blush = kit.halo(grate, '#ff9a3a', 2.6, 0, 0.8, 0, { always: true, strength: 0.55 })
    const keeper = kit.person(old, 0.6, 0.02, 0.1, { coat: '#2f4468', trousers: '#3b3530', hair: '#d8d8d8', size: 1.35, turn: -1.4 }), spade = kit.live(keeper.armR, 0.03, -0.14, 0); kit.rod(spade, '#a87a4c', [0, 0, -0.1], [0, 0, 0.3], 0.016); kit.box(spade, '#4a4852', 0.13, 0.02, 0.15, 0, -0.01, 0.36)
    const trader = ship(cape, '#7a4a35', '#fff3d6', 1.7, 1.15), wrong = curve([[6.8, 0.4], [5.2, 1.2], [3.3, 2]], -top + 0.05), right = curve([[3.3, 2], [3.7, 2.9], [2.4, 3.6], [0.6, 3.6], [-1, 3]], -top + 0.05)
    const reef = kit.live(CAPE, -4.3, 0, 8.05); kit.ball(reef, '#a99184', 0.35, 0, 0.02, 0, 0.17, 0.26); kit.ball(reef, '#dcc4b2', 0.22, 0.12, 0.1, 0.03, 0.13)
    act('lindesnes', cape, {
      seconds: 11,
      cues: [
        [0.4, () => sound.tune('79:.25 81:.25 83:.25 86:.5', { voice: 'glass', bpm: 160 })],
        [3, () => { sound.note(36, { voice: 'wood', vol: 0.3 }); sound.hiss({ from: 400, to: 120, dur: 0.6, vol: 0.22 }); splash(spot(cape, 3.5, 0.2 - top, 2.1), 18) }],
        [3.5, () => sound.tune('62:.5 60:.5 57', { voice: 'brass', bpm: 170 })],
        [4.2, () => sound.hiss({ from: 2600, to: 1200, dur: 0.3, vol: 0.12 })],
        [5.6, () => { sound.hiss({ from: 300, to: 900, dur: 1.4, vol: 0.24 }); sparks.burst(spot(old, 0, 0.7, 0), { n: 34, colors: ['#ffb03a', '#ff6a2a', '#ffe27a'], up: 2.4, speed: 0.6, gravity: 1 }) }],
        ...[6.3, 7.1, 7.9].map((s): [number, () => void] => [s, () => { sound.note(50, { voice: 'wood', dur: 0.2 }); sparks.burst(spot(old, 0, 0.8, 0), { n: 10, colors: ['#ffb03a', '#ffe27a'], up: 1.8, speed: 0.4, gravity: 1 }) }]),
        [8.4, () => sound.note(48, { voice: 'brass', dur: 1.2, vol: 0.14 })],
      ],
      play(t) {
        size(cabin, t > 0 ? pop(part(t, 0.1, 0.5)) * (1 - ramp(t, 4.6, 5)) : 0); size(candles, 1 - ramp(t, 4.1, 4.3))
        size(grate, t > 5 ? pop(part(t, 5, 5.35)) * (1 - ramp(t, 10.3, 10.8)) : 0)
        const fire = hold(t, 5.5, 5.9, 9.9, 10.3); blaze.forEach((f, i) => size(f, fire * (0.95 + 0.22 * Math.sin(t * 15 + i * 2) + 0.35 * [6.3, 7.1, 7.9].reduce((v, s) => v + hop(t, s, s + 0.6), 0)))); blush.visible = fire > 0.05
        sweep = hold(t, 9, 9.4, 10.2, 10.7)
        if (t < 3.8) sail(trader, wrong, ramp(t, 0.1, 3.4)); else sail(trader, right, ramp(t, 6.4, 10.2))
        size(trader, t > 0 ? part(t, 0, 0.4) * (1 - ramp(t, 9.9, 10.5)) : 0); trader.rotation.z = 0.2 * hold(t, 3, 3.1, 5.8, 6.4); trader.rotation.x = 0.14 * boing(t, 3, 14, 2.5)
        size(keeper.g, t > 0 ? 1.35 * part(t, 0.3, 0.6) * (1 - ramp(t, 10.3, 10.8)) : 0)
        keeper.g.rotation.y = lerp(0.9, -1.4, ramp(t, 4.3, 4.7)); const dig = [6.1, 6.9, 7.7].reduce((v, s) => v + hop(t, s, s + 0.5), 0)
        keeper.armR.rotation.x = -0.5 - 1.3 * dig; keeper.armL.rotation.x = -0.4 - 1.2 * dig; keeper.armL.rotation.z = -2.2 * hold(t, 3.2, 3.4, 4.2, 4.5); keeper.g.rotation.x = 0.2 * dig; spade.visible = t > 5
        if (t <= 0) { keeper.armR.rotation.x = keeper.armL.rotation.x = 0 }
      },
      focus: 0.42 * F * 1.1, look: [1.4, 1.3, 0.8],
    })

    // ---------- Under ----------
    // It slips into the water at Båly, north-east of the lighthouse. The dining room is under the sea, until the show lifts a slice of it out.
    const REST = 0.34, under = kit.live(UNDER, -1.5, REST, 12), slice = kit.live(under), glimmer = kit.halo(UNDER, '#ff9438', 2.6, -1.5, 0.75, 12.6, { strength: 0.4 })
    const concrete = '#8d8a88', dark = '#6e6b6a'
    {
      const tubeOf = (z0: number, y0: number, z1: number, y1: number, w: number, h: number) => { const len = Math.hypot(z1 - z0, y1 - y0), b = kit.box(under, concrete, w, h, len, 0, 0, 0); b.position.set(0, (y0 + y1) / 2 - h / 2, (z0 + z1) / 2); b.rotation.x = -Math.atan2(y1 - y0, z1 - z0) }
      tubeOf(-3.3, 0.72, 0.5, -1.15, 1.25, 0.95)
      const lean = kit.group(under, 0, 1.27, -3.3); lean.rotation.x = Math.atan2(1.87, 3.8)
      for (let i = 0; i < 5; i++) kit.box(lean, dark, 1.27, 0.02, 0.05, 0, 0.0, 0.3 + i * 0.62)
      const name = kit.sign(lean, 'UNDER', 0.32, 0, 0.045, 1.25, { bg: '#8d8a88', ink: '#ffffff', font: '700 88px sans-serif' }); name.rotation.x = -Math.PI / 2
      for (let i = 0; i < 16; i++) kit.ball(lean, i % 3 ? '#2f4a6b' : '#5f8f4a', 0.07, (dice(i, 3) < 0.5 ? -1 : 1) * (0.5 + 0.14 * dice(i, 4)), 0.01, 1.7 + 0.9 * dice(i, 5), 0.04)
      kit.box(under, dark, 0.44, 0.5, 0.06, 0, 0.52, -3.75).rotation.x = 0.46
      kit.box(under, '#caa574', 0.6, 0.05, 0.7, 0, 0.32, -4)
      kit.box(under, concrete, 3.3, 0.22, 1.35, 0, -0.62, 0.85); kit.box(under, concrete, 3.3, 0.2, 1.35, 0, -1.92, 0.85); for (const s of [-1, 1]) kit.box(under, concrete, 0.22, 1.4, 1.35, s * 1.54, -1.8, 0.85)
      kit.box(under, kit.lit('#d98f4e'), 2.9, 1.1, 0.05, 0, -1.74, 0.42); kit.box(under, '#a87a4c', 2.9, 0.04, 1, 0, -1.72, 0.9)
      for (const x of [-0.75, 0.75]) { kit.box(under, '#ffffff', 0.62, 0.05, 0.34, x, -1.45, 1.05); kit.disk(under, '#7d5534', 0.05, 0.27, x, -1.72, 1.05) }
      kit.disk(slice, '#d9c9a0', 2.75, 0.16, 0, -2.3, 1); for (const [x, z, h] of [[-2.2, 1.9, 0.8], [2.25, 1.8, 0.65], [-1.9, 2.5, 0.5], [1.7, 2.8, 0.55], [2.4, 1.2, 0.9]]) { kit.ball(slice, '#7d6f66', 0.22, x, -2.1, z, 0.15); for (const s of [-0.09, 0.05, 0.13]) kit.rod(slice, s > 0 ? '#5f8f4a' : '#9a7a35', [x + s, -2.1, z], [x + s * 2.4, -2.1 + h, z + s], 0.035) }
      kit.disk(slice, kit.glass('#59b8dc', 0.27), 2.75, 2.12, 0, -2.16, 1, 2.75, 48)
    }
    const eaters = [[-1.05, '#c43b5c'], [-0.45, '#3b7ea1'], [0.45, '#e9b23b'], [1.05, '#5b9a78']].map(([x, c], i) => { const g = kit.person(under, x as number, -1.7, 0.95, { coat: c as string, hair: ['#6d4630', '#2b2024', '#d8d8d8', '#e0b04a'][i], skin: i === 1 ? '#8d5a3b' : undefined, size: 1.35 }); g.g.rotation.y = 0.1; return g })
    const dining = kit.live(under); ([[-1.05, '#c43b5c'], [-0.45, '#3b7ea1'], [0.45, '#e9b23b'], [1.05, '#5b9a78']] as const).forEach(([x, coat], i) => statue(dining, x, -1.7, 0.95, { coat, hair: ['#6d4630', '#2b2024', '#d8d8d8', '#e0b04a'][i], skin: i === 1 ? '#8d5a3b' : undefined, size: 1.35, turn: 0.1 }))
    const waiter = kit.person(under, 0, -1.7, 0.75, { coat: '#ffffff', trousers: '#2b2430', hair: '#2b2024', size: 1.5 }), dish = kit.live(waiter.g, 0, 0.29, 0.22); kit.disk(dish, '#e8edf0', 0.15, 0.02)
    const dome = kit.live(dish, 0, 0.02, 0); kit.lathe(dome, '#c5d0d6', [[0.13, 0], [0.12, 0.06], [0.06, 0.12], [0, 0.135]], 0, 0, 0, 14); kit.ball(dome, '#e2b04a', 0.02, 0, 0.145, 0)
    const meal = kit.live(dish, 0, 0.055, 0); kit.ball(meal, '#ff8f6b', 0.12, 0, 0, 0, 0.035, 0.04); kit.cone(meal, '#ff8f6b', 0.055, 0.08, -0.17, 0, 0, 4).rotation.z = -Math.PI / 2
    const fish = (['#8fa36a', '#d98a4a', '#6f93b8', '#e6c25a', '#b9c7cf'] as const).map((c) => { const g = kit.live(under); kit.ball(g, c, 0.3, 0, 0, 0, 0.14, 0.09); kit.ball(g, '#f7f1df', 0.24, 0.02, -0.045, 0, 0.09, 0.085); const tail = kit.live(g, -0.27, 0, 0); kit.cut(tail, c, [[0, 0], [-0.17, 0.13], [-0.12, 0], [-0.17, -0.13]], 0.03); kit.cut(g, c, [[-0.1, 0.1], [0.08, 0.12], [-0.08, 0.22]], 0.02); for (const s of [-1, 1]) { kit.ball(g, '#ffffff', 0.04, 0.2, 0.035, s * 0.065); kit.ball(g, '#1f181a', 0.022, 0.215, 0.037, s * 0.092) } return { g, tail } })
    const swim = (i: number, t: number) => { const a = t * 0.45 + i * 1.26; return new T.Vector3(Math.cos(a) * (1.5 + 0.15 * (i % 3)), -1.45 + 0.22 * i + 0.06 * Math.sin(t + i), 2.55 + Math.sin(a) * 0.5) }
    const drip = (n: number) => { for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; sparks.burst(spot(under, Math.cos(a) * 2.6, -1.9, 1 + Math.sin(a) * 2.6), { n, colors: ['#ffffff', '#bfeaf5'], up: 0.7, speed: 0.6, gravity: 5, size: 0.08 }) } }
    const seat: [number, number][] = [[-1.05, -1.2], [-0.5, -0.88], [0, -1.32], [0.52, -0.88], [1.05, -1.2]]
    act('under', under, {
      seconds: 11.4,
      cues: [
        [0.1, () => { sound.glide(110, 260, { dur: 1.3, type: 'triangle', vol: 0.12 }); sound.hiss({ from: 400, to: 1500, dur: 1.4, vol: 0.18 }) }], [0.9, () => drip(8)], [1.4, () => drip(6)], [11, () => splash(spot(under, 0, -0.2, 3.4), 30)],
        [0.4, () => sound.tune('72 69 65 60', { voice: 'glass', bpm: 150 })],
        ...seat.map((_, i): [number, () => void] => [1.6 + i * 0.35, () => sound.glide(300 + i * 40, 500 + i * 50, { dur: 0.15, vol: 0.09 })]),
        [6.2, () => { sound.note(84, { voice: 'bell' }); sound.note(88, { voice: 'bell', delay: 0.1 }) }],
        [6.8, () => { sound.glide(900, 200, { dur: 0.5 }); sound.hiss({ from: 900, to: 300, dur: 0.6, vol: 0.15 }); sparks.burst(spot(under, 0, -1.1, 2), { n: 34, colors: ['#ffffff', '#cdeefa'], up: 1.2, speed: 1.4, gravity: -1.6, size: 0.05 }) }],
      ],
      play(t) {
        const lift = ramp(t, 0.1, 1.5) * (1 - ramp(t, 9.9, 11.1)); under.position.set(-1.5, REST + 2.05 * lift, 12 + 3 * lift); under.rotation.y = -1.6 * lift; slice.visible = t > 0; glimmer.visible = t <= 0 // out to open water, and round to face us
        dining.visible = t <= 0; eaters.forEach((e) => (e.g.visible = t > 0)); const flee = part(t, 6.8, 7.6), home = ramp(t, 8.6, 10)
        fish.forEach(({ g, tail }, i) => {
          g.visible = t > 0
          const base = swim(i, t), a = t * 0.45 + i * 1.26, here = new T.Vector3(seat[i][0], seat[i][1] + 0.03 * Math.sin(t * 3 + i), 1.95), k = ramp(t, 0.9 + i * 0.35, 2 + i * 0.35)
          const free = Math.atan2(-Math.cos(a) * 0.5, -Math.sin(a) * 1.5)
          const run = new T.Vector3(here.x + [-1.5, -1.1, 0.5, 1.1, 1.5][i], here.y + [0, 0.5, 0.55, 0.5, 0][i], 2.4)
          g.position.copy(base).lerp(here, t > 0 ? k * (1 - home) : 0); if (flee > 0) g.position.copy(here).lerp(run, ramp(flee, 0, 1)).lerp(base, home)
          const face = Math.PI / 2 + (i - 2) * 0.12
          g.rotation.y = flee > 0 ? lerp(i < 2 ? Math.PI : 0, free, home) : lerp(free, face, k); tail.rotation.y = 0.5 * Math.sin((flee > 0 && flee < 1 ? 5 : 1) * t * 7 + i)
        })
        const show = ramp(t, 3.6, 4.6) * (1 - ramp(t, 8.8, 9.3))
        waiter.g.visible = t > 3.5 && t < 9.3; waiter.g.position.set(0, -1.7, lerp(0.55, 0.98, show)); waiter.g.scale.setScalar(1.5 * Math.max(0.01, show)); waiter.armL.rotation.x = waiter.armR.rotation.x = -1.2
        const open = hold(t, 6.1, 6.4, 8.4, 8.7); dome.position.set(0.12 * open, 0.02 + 0.22 * open, 0); dome.rotation.z = -0.5 * open
        eaters.forEach((e, i) => { const wave = hold(t, 2.8 + i * 0.15, 3.1, 5.2, 5.6); e.armR.rotation.z = (2.3 + 0.3 * Math.sin(t * 12)) * wave; e.head.rotation.y = 0.35 * Math.sin(t * 1.5 + i) * part(t, 0, 0.5) * (1 - part(t, 9.4, 9.9)); const shock = hold(t, 7, 7.2, 8.4, 8.8); e.armL.rotation.z = -2.2 * shock; if (shock) e.armR.rotation.z = 2.2 * shock })
      },
      focus: 0.34 * F, look: [0, -0.4, 1],
    })

    // ---------- the cabin with the aerial ----------
    skerry(-1.7, 2.5, 0.95, 0.3, 0.7, 27, POST)
    const post = kit.live(POST, -1.7, 0.32, 2.4)
    kit.house(post, '#8f3a30', -0.2, -0.15, { w: 0.62, d: 0.66, h: 0.42, roof: '#4e5a52', pitch: 0.55 })
    const mast = kit.live(post, -0.36, 0.55, -0.1); kit.rod(mast, '#50545e', [0, -0.15, 0], [0, 1, 0], 0.018); for (const [y, w] of [[0.95, 0.22], [0.78, 0.34], [0.61, 0.46]]) kit.rod(mast, '#50545e', [-w / 2, y, 0], [w / 2, y, 0], 0.014)
    const lamp = kit.live(mast, 0, 1.03, 0); kit.ball(lamp, kit.lit('#ff5a4a'), 0.045)
    const watch = kit.person(post, 0.42, 0, 0.2, { coat: '#5d6250', trousers: '#4b4438', hair: '#4a3626', size: 1.35, turn: 1 }); kit.disk(watch.head, '#4b4438', 0.1, 0.035, 0, 0.12, 0.01)
    const glasses = kit.live(watch.head, 0, 0.07, 0.1); for (const s of [-1, 1]) { const g = kit.disk(glasses, '#26262e', 0.026, 0.1, s * 0.034, 0, 0, 0.032, 10); g.rotation.x = Math.PI / 2 }
    const greys = [2.9, 2.2].map((len) => {
      const g = kit.boat(post, 0, 0, { color: '#7c8791', len, cabin: '' }), u = len / 2.9
      kit.box(g, '#929ca5', 1.1 * u, 0.2 * u, 0.42 * u, -0.1 * u, 0.3 * u, 0); kit.box(g, '#929ca5', 0.34 * u, 0.62 * u, 0.3 * u, 0.25 * u, 0.45 * u, 0); kit.disk(g, '#6b757e', 0.14 * u, 0.42 * u, -0.22 * u, 0.48 * u, 0); kit.rod(g, '#6b757e', [0.25 * u, 1 * u, 0], [0.25 * u, 1.45 * u, 0], 0.02)
      for (const [x, y, s] of [[0.72, 0.32, 1], [0.5, 0.42, 1], [-0.72, 0.32, -1], [-0.95, 0.3, -1]]) { kit.box(g, '#a1aab2', 0.22 * u, 0.12 * u, 0.26 * u, x * u, y * u, 0); for (const z of [-0.06, 0.06]) kit.rod(g, '#6b757e', [x * u, (y + 0.07) * u, z * u], [(x + s * 0.32) * u, (y + 0.09) * u, z * u], 0.02) }
      return g
    })
    const lane = curve([[6.6, 4.7], [4.6, 4.5], [2.4, 4.3], [-0.6, 4.2], [-2.6, 4.7]], -0.3)
    const waves = [0, 1, 2].map(() => { const g = kit.live(mast, 0, 1.03, 0); kit.ring(g, kit.lit('#ffe9a8'), 0.4, 0.018); return g })
    secret('lookout', post, {
      seconds: 11.5,
      cues: [
        [0.3, () => { sound.note(33, { voice: 'organ', dur: 5, vol: 0.12 }) }],
        [6.2, () => sound.note(45, { voice: 'wood' })],
        ...[0, 0.12, 0.24, 0.5, 0.62, 0.88, 1, 1.12, 1.4, 1.52, 1.8, 1.92, 2.04].map((s): [number, () => void] => [7.1 + s, () => sound.note(86, { voice: 'glass', dur: 0.08, vol: 0.07 })]),
        [10, () => sound.note(57, { voice: 'organ', dur: 1.2, vol: 0.08 })],
      ],
      play(t) {
        greys.forEach((g, i) => { sail(g, lane, part(t, 0.1 + i * 1.1, 7.2 + i * 1.1)); size(g, t > 0 ? part(t, 0.1 + i * 1.1, 0.7 + i * 1.1) * (1 - ramp(t, 6.4 + i * 1.1, 7.2 + i * 1.1)) : 0) })
        const spy = hold(t, 0.8, 1.1, 4.8, 5.1), duck = hold(t, 3.4, 3.7, 4.4, 4.7), walk = ramp(t, 5.2, 6.1), inside = t > 6.1 && t < 10.4
        watch.g.visible = !inside; watch.g.scale.setScalar(1.35 * (t > 10.4 ? part(t, 10.4, 10.8) + 0.01 : 1 - 0.5 * ramp(t, 5.9, 6.1)))
        watch.g.position.set(t > 10.4 ? 0.42 : lerp(0.42, -0.32, walk), -0.12 * duck, t > 10.4 ? 0.2 : lerp(0.2, 0.3, Math.min(1, walk * 2)))
        watch.g.rotation.y = t > 10.4 ? 1 : lerp(lerp(1.25, -0.4, part(t, 0.8, 5)), -1.6, ramp(t, 5, 5.3)) ; if (t <= 0) watch.g.rotation.y = 1
        watch.armL.rotation.x = watch.armR.rotation.x = -2.35 * spy; glasses.visible = spy > 0.5; watch.legL.rotation.x = 0.6 * Math.sin(t * 13) * hold(t, 5.2, 5.4, 5.9, 6.1); watch.legR.rotation.x = -watch.legL.rotation.x
        const send = hold(t, 6.3, 6.8, 9.7, 10.2); mast.position.y = 0.55 + 0.45 * send; lamp.visible = send > 0.9 && Math.sin(t * 21) > -0.2
        waves.forEach((g, i) => { const k = send > 0.9 ? ((t - 7) * 0.7 + i / 3) % 1 : 0; g.visible = k > 0.02; g.scale.setScalar(0.3 + 3 * k); g.rotation.y = 0.1; g.position.y = 1.03 })
      },
      focus: 0.42 * F * 1.1, look: [1, 1.3, 1.2], photo: 3.6,
    })

    // ---------- Setesdal ----------
    const farm = kit.live(VALLEY, -6.9, G, -4.6)
    { const l = kit.group(farm, 0.15, 0, -0.75); for (const [x, z] of [[-0.4, -0.3], [0.4, -0.3], [-0.4, 0.3], [0.4, 0.3]]) kit.box(l, '#8f8a84', 0.13, 0.18, 0.13, x, 0, z); for (let i = 0; i < 4; i++) kit.box(l, i % 2 ? '#7d5534' : '#8f633d', 1 , 0.13, 0.85, 0, 0.18 + i * 0.13, 0); for (let i = 0; i < 3; i++) kit.box(l, i % 2 ? '#7d5534' : '#8f633d', 1.25, 0.13, 1.05, 0, 0.7 + i * 0.13, 0); kit.house(l, '#8f633d', 0, 0, { w: 1.25, d: 1.05, h: 0.02, y: 1.08, roof: '#7fae5f', pitch: 0.42, chimney: false, door: false }); kit.box(l, '#2f2320', 0.24, 0.36, 0.05, 0, 0.2, 0.42) }
    kit.box(farm, '#a87a4c', 1.5, 0.05, 0.28, 0, 0.22, 0.12); for (const x of [-0.6, 0.6]) kit.box(farm, '#7d5534', 0.08, 0.22, 0.24, x, 0, 0.12)
    const silver = '#dfe7ee', gem = kit.paint('#c5d0da')
    const pair = [-1, 1].map((s) => {
      const p = kit.person(farm, s * 0.62, 0, 0.42, { coat: s < 0 ? '#23232b' : '#2f3440', trousers: '#23232b', hair: s < 0 ? '#d9a95a' : '#5a3d28', size: 1.55, turn: -s * 0.45 })
      if (s < 0) { kit.lathe(p.g, '#23232b', [[0, 0], [0.17, 0], [0.15, 0.03], [0.09, 0.2], [0, 0.22]], 0, 0.02, 0, 12); kit.disk(p.g, '#c8202f', 0.172, 0.022, 0, 0.03, 0, 0.165, 16); kit.disk(p.g, '#3f8f5b', 0.158, 0.02, 0, 0.065, 0, 0.152, 16); kit.ball(p.head, '#c8202f', 0.094, 0, 0.1, -0.025, 0.078) }
      else { kit.disk(p.head, '#17171c', 0.13, 0.018, 0, 0.12, 0); kit.disk(p.head, '#17171c', 0.085, 0.07, 0, 0.13, 0); kit.box(p.g, '#ffffff', 0.1, 0.12, 0.02, 0, 0.23, 0.09) }
      kit.ball(p.g, silver, 0.028, 0, 0.3, 0.085, 0.028, 0.014); kit.ball(p.g, silver, 0.02, 0, 0.245, 0.1, 0.02, 0.012)
      return p
    })
    const brooch = kit.live(farm, 0, 1.75, 0.45), face = kit.live(brooch)
    const pieces: { g: T.Group; verse: number; x: number; y: number }[] = []
    const piece = (verse: number, x: number, y: number, make: (g: T.Group) => void) => { const g = kit.live(face, x, y, 0); make(g); pieces.push({ g, verse, x, y }) }
    piece(0, 0, 0, (g) => { kit.disk(g, silver, 0.3, 0.05).rotation.x = Math.PI / 2; kit.ball(g, gem, 0.13, 0, 0, 0.05, 0.13, 0.08); kit.ring(g, gem, 0.24, 0.022, 0, 0, 0.05) })
    piece(1, 0, 0, (g) => { for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; kit.ball(g, i % 2 ? silver : gem, 0.085, Math.cos(a) * 0.38, Math.sin(a) * 0.38, 0.02, 0.085, 0.045) } })
    piece(2, 0, 0, (g) => { kit.ring(g, silver, 0.49, 0.028, 0, 0, 0); for (let i = 0; i < 10; i++) { const a = ((i + 0.5) / 10) * TAU; kit.ball(g, '#ffd98a', 0.035, Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0.03) } })
    piece(3, 0, 0, (g) => { for (let i = 0; i < 7; i++) { const a = Math.PI + ((i + 0.5) / 7) * Math.PI, x = Math.cos(a) * 0.52, y = Math.sin(a) * 0.52; kit.rod(g, gem, [x, y, 0], [x, y - 0.12, 0], 0.012); kit.ball(g, silver, 0.075, x, y - 0.19, 0.01, 0.095, 0.025) } })
    const imp = kit.live(farm, 1.02, 0, -0.55); kit.ball(imp, '#7d8a72', 0.17, 0, 0.17, 0, 0.18, 0.14); for (const s of [-1, 1]) { kit.ball(imp, '#fff2b8', 0.045, s * 0.065, 0.2, 0.12); kit.ball(imp, '#1f181a', 0.02, s * 0.065, 0.2, 0.158); kit.cone(imp, '#7d8a72', 0.05, 0.16, s * 0.15, 0.22, 0, 6).rotation.z = -s * 1 } kit.ball(imp, '#94a086', 0.045, 0, 0.14, 0.14)
    const lines = [0.4, 2, 3.6, 5.2]
    secret('stev', farm, {
      seconds: 10,
      cues: [
        ...lines.map((s, i): [number, () => void] => [s, () => sound.tune(['62:.5 65:.5 69 67:.5 65', '69:.5 67:.5 65 64:.5 62', '62:.5 65:.5 69 72:.5 69', '70:.5 69:.5 67 64:.5 62'][i], { voice: i % 2 ? 'organ' : 'glass', bpm: 170, vol: i % 2 ? 0.12 : 0.13 })]),
        ...lines.map((s): [number, () => void] => [s + 1.35, () => { sound.note(91, { voice: 'bell', vol: 0.07 }); sparks.burst(spot(brooch), { n: 12, colors: ['#ffffff', '#dfe7ee'], size: 0.04 }) }]),
        [8, () => { sound.tune('84:.25 88:.25 91:.25 96', { voice: 'bell', bpm: 200, vol: 0.08 }); sparks.burst(spot(brooch), { n: 40, colors: ['#ffffff', '#dfe7ee', '#ffd98a'], speed: 2 }) }],
        [8.15, () => sound.glide(700, 1300, { dur: 0.2, type: 'triangle' })],
      ],
      play(t) {
        const end = 1 - ramp(t, 9.4, 9.9)
        pieces.forEach(({ g, verse }) => {
          const s = lines[verse] + 0.7, k = ramp(t, s, s + 0.7), who = verse % 2 ? 0.62 : -0.62
          g.position.set(lerp(who, 0, k), lerp(-0.95, 0, k) + 0.25 * hop(k, 0, 1), lerp(0.1, 0, k)); size(g, t > 0 ? lerp(0.12, 1.15, k) * part(t, s, s + 0.1) * end : 0); g.rotation.z = (1 - k) * 4
        })
        face.rotation.y = TAU * ramp(t, 7.2, 8.2) + 0.12 * Math.sin(t * 2) * end * part(t, 0, 1)
        pair.forEach((p, i) => { const sing = [0, 1, 2, 3].reduce((v, j) => v + (j % 2 === i ? hold(t, lines[j], lines[j] + 0.2, lines[j] + 1.2, lines[j] + 1.4) : 0), 0), s = i ? 1 : -1; p.head.rotation.x = -0.25 * sing; p.head.rotation.z = s * 0.25 * hold(t, 0, 0.3, 7, 7.3) * (1 - sing); (i ? p.armL : p.armR).rotation.z = -s * 1.5 * sing * (0.8 + 0.2 * Math.sin(t * 7)); p.g.position.y = 0.04 * sing * Math.abs(Math.sin(t * 7)) })
        const peek = hold(t, 5.4, 6.2, 8.1, 8.25); size(imp, peek * 1.7); imp.position.x = 1.02 + 0.05 * Math.sin(t * 20) * hold(t, 7.9, 8, 8.1, 8.2)
      },
      focus: 0.26 * F * 1.25, look: [0, 1.85, 0.3], photo: 7.4,
    })

    // ---------- the rest of the summer ----------
    // Cabins on the islands, each with its jetty.
    for (const [x, z, c, a, y] of [[16.7, 0.35, '#b8402f', 0.4, 0.32], [17.75, 0.85, '#fffdf6', -0.6, 0.32], [15.8, 6.4, '#fffdf6', 0.2, 0.22], [14.2, 10.6, '#b8402f', 1, 0.2], [-21.4, 5.2, '#b8402f', -0.8, 0.26]] as const) kit.house(root, c, x, z, { w: 0.55, d: 0.65, h: 0.34, y, turn: a, roof: '#54525c' })
    kit.box(root, '#a88560', 0.25, 0.06, 1, 16.4, 0.14, 2); kit.boat(root, 15.9, 2.3, { len: 0.7, color: '#c98a4a', cabin: '', turn: 1.4 }).userData.live = false
    // Flekkerøya, the island south of the town where people live all year, and Oksøy lighthouse just east of it.
    skerry(1.6, 19.2, 2.3, 0.26, 0.88, 61)
    for (const [x, z, a, c] of [[0.5, 18.7, 0.4, white], [1.5, 18.3, -0.3, '#f3dfa6'], [2.6, 18.7, 0.2, white], [1.1, 19.9, -0.5, '#b8402f'], [2.3, 19.8, 0.5, white]] as const) kit.house(root, c, x, z, { w: 0.6, d: 0.7, h: 0.4, y: 0.27, turn: a, roof: tile })
    for (const [x, z] of [[0, 19.4], [1.75, 19.1], [3.1, 19.4], [1.7, 20.4]]) kit.tree(root, x, z, 0.6, 0.27)
    kit.box(root, '#a88560', 0.25, 0.06, 0.9, -0.55, 0.14, 20.1); kit.boat(root, -0.95, 20.3, { len: 0.7, color: '#d8573c', turn: 1.5 }).userData.live = false
    skerry(5.6, 19.6, 0.95, 0.28, 0, 62); kit.lathe(root, white, [[0.2, 0], [0.15, 1.35], [0, 1.35]], 5.6, 0.28, 19.5, 14); for (const y of [0.4, 0.9]) kit.disk(root, '#d2322c', 0.202 - y * 0.036, 0.2, 5.6, 0.28 + y, 19.5, 0.196 - y * 0.036 - 0.004, 14)
    kit.disk(root, '#d2322c', 0.2, 0.04, 5.6, 1.62, 19.5); kit.disk(root, kit.glow('#ffe39a', '#fff1c9', 2), 0.11, 0.18, 5.6, 1.66, 19.5); kit.cone(root, '#d2322c', 0.16, 0.14, 5.6, 1.84, 19.5); kit.house(root, white, 5.16, 19.72, { w: 0.36, d: 0.44, h: 0.3, y: 0.26, turn: 0.6, roof: tile })
    // Bystranda, the town beach beside the fortress.
    kit.area(root, '#f2e2b2', [[6.1, -4.3], [6.9, -3.2], [7.9, -1.2], [7.5, -0.6], [6.4, -2.2], [5.7, -3.9]], { y: G - 0.16, h: 0.19 })
    for (const [x, z, c] of [[6.5, -3.1, '#e8402f'], [7, -2.1, '#3fa9d8'], [7.35, -1.3, '#ffd23f']] as const) { kit.rod(root, '#ffffff', [x, G, z], [x, G + 0.5, z], 0.015); kit.cone(root, c, 0.27, 0.13, x, G + 0.45, z, 8); kit.box(root, '#ffffff', 0.14, 0.02, 0.3, x + 0.12, G + 0.03, z + 0.2) }
    // Small boats out for no particular reason.
    const outing = [[10.7, 7.4, 1.1, 2.6, 0.16, '#c98a4a'], [17.5, 13.6, 1.2, 1.2, -0.13, '#fffdf6'], [-3.6, 13.4, 1.5, 1.6, 0.14, '#3b7ea1']].map(([x, z, a, b, v, c]) => ({ g: kit.boat(root, 0, 0, { len: 0.75, color: c as string }), x: x as number, z: z as number, a: a as number, b: b as number, v: v as number }))
    every((t) => outing.forEach(({ g, x, z, a, b, v }) => { const k = t * v; g.position.set(x + Math.cos(k) * a, 0.02, z + Math.sin(k) * b); g.rotation.y = Math.atan2(-Math.cos(k) * b * Math.sign(v), -Math.sin(k) * a * Math.sign(v)) }))
    const tallship = ship(root, '#fffdf6', '#fffdf6', 2.1); tallship.position.set(12.6, 0, 3.2); tallship.rotation.y = 0.55
    const gulls = [0, 1].map((i) => kit.gull(root, 0, 0, 0, 1.3 + 0.2 * (i % 2)))
    every((t) => { tallship.rotation.x = 0.03 * Math.sin(t); gulls.forEach((g, i) => { const a = t * (0.2 + i * 0.04) + i * 2.1, c: P2 = ([[-9, 11], [3, 14]] as P2[])[i]; g.position.set(c[0] + Math.cos(a) * 2, 3 + i * 0.4 + 0.15 * Math.sin(t + i), c[1] + Math.sin(a) * 1.6); g.rotation.y = -a - Math.PI / 2; g.flap(t * 5 + i) }) })
    for (const [x, z] of [[-3.1, -2], [-0.3, 9]]) kit.lamp(root, x, z, G)
    kit.cloud(root, -16, 6.6, -12, 1.3); kit.cloud(root, 9, 6.4, -19, 1.1)
  },
})
