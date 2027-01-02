import * as T from 'three'
import { defineScene } from '@/core/types'
import type { P2 } from '@/engine/kit'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { map } from '@/engine/geo'
import { onRails } from '@/engine/lane'
import * as vehicles from '@/locations/norway/vehicles'
import { TILE as tile, TURF as turf, WASHED as granite2, WHITE as white, curve, doll, sail, ship, size, skerry, spot, statue } from '../parts'
import place from './location'
import { cannon, fishquay, ravnedalen, tallship, zoo } from './sights'
import { LAKE_AT, zooStories } from './zoo'
import * as ships from '../../ships'

// True to the map: north is -z. Seen from the south-west, over the harbour. The town lies between the river Otra in the
// east and the western harbour, with the island Odderøya in the south. The zoo is north-east, and the big gun of Møvik out in the south-west.
const real = map({ center: [58.146, 7.997], perKm: 14, near: 0.6, far: 0.3, shift: [2, -4] })
/** Positions below are counted from the town square. The middle of the island is a little further north-east. */
const R = 20, MID: P2 = [4.3, -2.3], moved = ([x, z]: P2): P2 => [x - MID[0], z - MID[1]]
const ZOO: P2 = [19.4, -10.2], QUAY: P2 = [-1.55, 5.85], PARK: P2 = [-4.3, -14.6], GUN: P2 = [-12.6, 3]
const arc = (from: number, to: number): P2[] => Array.from({ length: 13 }, (_, i) => { const a = ((from + ((to - from) * i) / 12) * Math.PI) / 180; return [MID[0] + Math.sin(a) * (R + 0.6), MID[1] - Math.cos(a) * (R + 0.6)] })
const MAIN: P2[] = [[-12.4, 7.5], [-11, 6.4], [-9.7, 4], [-10.6, 0], [-9.6, -3.4], [-7, -4.9], [-4.9, -4.7], [-3.9, -3], [-3.1, 0], [-2.2, 2.1], [-0.8, 2.9], [1.6, 3.1], [4, 2.5], [6.6, 1.5], [7.7, -0.6], [6.7, -2.6], [5.3, -5.4], [3.5, -9], [1.3, -11.6], [-0.5, -14], [-1.1, -18], [-1.2, -22.2], ...arc(342, 240)]
const EAST: P2[] = [[0.9, -22.6], [1, -18], [1.5, -14.3], [3.1, -12.2], [5.2, -9.6], [7, -6], [8.4, -3.7], [10.2, -2.9], [12.2, -3.7], [14.4, -5], [15.9, -5.6], [17.4, -6.8], [19.2, -7.6], [21.4, -6.8], [23.4, -6], [25, -6.2], ...arc(76, -8)]
const ODDEROYA: P2[] = [[-1.3, 4.6], [1.8, 4.3], [4.6, 3.8], [6.8, 4.7], [7.7, 7], [8.4, 10], [7.6, 12.9], [5.4, 13.9], [3.6, 13.6], [2.3, 12.5], [2, 11.2], [0.9, 10.3], [-0.6, 8.8], [-1.3, 6.4]]
const inside = (land: P2[], x: number, z: number) => land.reduce((yes, [a, b], i) => { const [c, d] = land[(i || land.length) - 1]; return b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a ? !yes : yes }, false)

export default defineScene(place, {
  view: { yaw: -40, pitch: 38, distance: 52, target: [0.2, 0, 0.6], portrait: { yaw: -40, pitch: 47, distance: 60, target: [0, 3, 1] } },
  outside: { roads: [{ line: [[-17.6, -3.11], [-18.6, -2.89], [-19.3, -2.74], [-19.78, -2.64]], width: 0.46 }] },
  sky: { day: ['#4fa9e2', '#dff3fb'] },
  build(world) {
    const { kit, root: stage, sound, sparks, secret, act, every } = world, root = kit.group(stage, -MID[0], 0, -MID[1])
    const G = 0.3, F = 32 / 52
    kit.island(stage, { r: R, top: kit.water('#1f86c2', '#8fdcec'), soil: '#8a6248' })

    /** A piece of the scene with its own drawing: `from` on the drawing lands on `to` on the map, turned and scaled about the ground. */
    const frame = (from: P2, to: P2, turn: number, size = 1) => { const g = kit.group(root, to[0], G, to[1]); g.rotation.y = turn; g.scale.setScalar(size); return kit.group(g, -from[0], -G, -from[1]) }
    /** The same for what is drawn around its own middle. */
    const here = ([x, z]: P2, turn: number, size = 1, y = G) => { const g = kit.group(root, x, y, z); g.rotation.y = turn; g.scale.setScalar(size); return g }
    const DOM = real(58.1461, 7.9947)
    const GRID = frame([-1.3, -3.6], DOM, -1.18, 1.1) // its own +x runs south-south-east, along Markens gate
    const HARBOUR = frame([-3.85, -1.2], [2.3, 7.7], -1.35, 1.1), SILO = frame([0, 0], [3.7, 10.9], -1.35), FORT = frame([5.5, 0.1], [9, 0.7], 0.1, 1.15), SHOP = frame([3.6, -1.4], [-1.75, 0.3], -0.6, 1.15)
    const JULIUS = frame([7.8, -4.7], [12.4, -8.3], -0.7, 1.25), CARDAMOM = frame([9.1, -2], [14.2, -13.2], -0.6, 1.25), LAKE = frame([9.4, 2.6], [LAKE_AT[0] + 0.2, LAKE_AT[1]], -0.7, 1.2), SUNNY = frame([1.2, 3.5], [15, 10.4], -0.7, 1.05)
    const splash = (at: T.Vector3, n = 26) => { sound.hiss({ from: 1500, to: 400, dur: 0.5, vol: 0.16 }); sparks.burst(at, { n, colors: ['#ffffff', '#bfeaf5'], up: 2.4, speed: 0.8, gravity: 5, size: 0.08 }) }

    // ---------- the mainland ----------
    /** The same outline, a little wider: the bare rock that the sea has washed clean. */
    const washed = (o: P2[], d: number) => o.map(([x, z], i): P2 => { const [a, b] = o[(i + o.length - 1) % o.length], [e, f] = o[(i + 1) % o.length], n = Math.hypot(e - a, f - b) || 1, u = (f - b) / n, v = -(e - a) / n, s = inside(o, x + u * 0.2, z + v * 0.2) ? -d : d; return [x + u * s, z + v * s] })
    for (const land of [MAIN, EAST, ODDEROYA]) { kit.area(stage, granite2, washed(land, 0.3).map(moved), { h: 0.14, rim: R - 0.01 }); kit.area(stage, turf, land.map(moved), { h: G, rim: R }) }
    kit.area(GRID, '#ead9b4', [[-6, -8.1], [4.8, -8.1], [4.8, -1.1], [2, -0.5], [-6, -0.9]], { y: G - 0.03, h: 0.06, soft: false })
    const green = ['#8fbd6c', '#76a65c', '#a9a496'], hill = (x: number, z: number, r: number, h: number, more: Parameters<typeof kit.hill>[5] = {}) => kit.hill(stage, x - MID[0], z - MID[1], r, h, { rim: R - 0.05, colors: green, ...more }), hills = [
      hill(-7.4, -9.8, 4, 1.7, { seed: 5 }), // Baneheia, the forest behind the town
      hill(-11.8, -11.4, 4.6, 2.6, { colors: [...green, '#c6bfb2'], seed: 2, peak: 1.5, rough: 0.2 }), hill(-14, -1.2, 3.3, 1.7, { seed: 9 }), hill(-8.6, -17.4, 3.4, 1.8, { seed: 12 }),
      hill(3.6, -17.4, 2.4, 1.2, { seed: 7 }), hill(16.6, -16.6, 2.6, 1.1, { seed: 16 }),
      hill(5.4, 9.2, 2.6, 0.95, { colors: ['#8fbd6c', '#7fae62', '#a9a496'], seed: 3 }), // Odderøya
    ], up = (x: number, z: number) => G + Math.max(0, Math.max(...hills.map((h) => h(x - MID[0], z - MID[1]))) - 0.27)
    const land = (x: number, z: number, d = 0.5) => [[-d, 0], [d, 0], [0, -d], [0, d]].every(([a, b]) => Math.hypot(x + a - MID[0], z + b - MID[1]) < R - 0.3 && [MAIN, EAST, ODDEROYA].some((o) => inside(o, x + a, z + b)))
    // The main road along the coast: across the river to the zoo, and west towards Lindesnes.
    const ROADS: P2[][] = [[[7.4, -6.3], [8.6, -6.2], [10.2, -5.6], [13.2, -5.9], [15.8, -7.4], [17, -8.4], [18.1, -9.05]], [[-3.9, -6.4], [-6.4, -6.5], [-9.6, -6.3], [-12.4, -5.6], [-15.48, -4.94]]]
    const tar = ROADS.map((r) => kit.path(root, '#7f8489', r, 0.46, { y: G + 0.022 }).curve.getSpacedPoints(60))
    ROADS.forEach((r) => kit.path(root, '#e9e4d6', r, 0.03, { y: G + 0.028 }))
    // The railway comes in between the road and the harbour, and ends here: every train goes out again the way it came (https://en.wikipedia.org/wiki/Kristiansand_station).
    const rails = new T.CatmullRomCurve3(([[-15.5, -4.42], [-14.2, -4.72], [-12.4, -5.08], [-11, -5.5], [-9.6, -5.78], [-8, -5.86], [-6.4, -5.85], [-5.2, -5.5], [-4.35, -4.7], [-3.85, -3.55]] as P2[]).map(([x, z]) => new T.Vector3(x, G + 0.02, z)), false, 'centripetal'), LONG = rails.getLength(), PORT = LONG - 1.35
    { const edge = (o: number, y: number, n = 90) => Array.from({ length: n + 1 }, (_, i) => { const v = rails.getPointAt(i / n), d = rails.getTangentAt(i / n); return new T.Vector3(v.x - d.z * o, y, v.z + d.x * o) })
      kit.path(root, '#9c9285', rails.getSpacedPoints(40).map((v): P2 => [v.x, v.z]), 0.3, { y: G + 0.016 }); for (let i = 0; i < LONG / 0.14; i++) { const k = (i + 0.5) / (LONG / 0.14), v = rails.getPointAt(k), d = rails.getTangentAt(k); kit.box(root, '#5d4a3c', 0.05, 0.014, 0.21, v.x, G + 0.02, v.z).rotation.y = Math.atan2(-d.z, d.x) }
      for (const o of [-0.06, 0.06]) kit.mesh(root, new T.TubeGeometry(new T.CatmullRomCurve3(edge(o, G + 0.042)), 180, 0.009, 4), '#c9ccd2')
      const end = rails.getPointAt(1), d = rails.getTangentAt(1), stop = kit.group(root, end.x, G, end.z); stop.rotation.y = Math.atan2(-d.z, d.x); kit.box(stop, '#c8372d', 0.03, 0.05, 0.24, 0, 0.09, 0); for (const o of [-0.07, 0.07]) kit.rod(stop, '#5d626b', [0, 0, o], [0, 0.1, o], 0.01) }
    const laid = rails.getSpacedPoints(80), iron = { long: LONG, at: (d: number) => { const v = rails.getPointAt(Math.min(1, Math.max(0, d / LONG))); return { x: v.x - MID[0], y: v.y + 0.03, z: v.z - MID[1] } } }, tip = iron.at(LONG), rim = iron.at(0), port = iron.at(PORT), stopping: [number, number, string] = [port.x, port.z, 'Kristiansand']
    world.waters('sorland', { lane: onRails([[iron], [iron, [tip.x, tip.z], [rim.x, rim.z]]], [stopping, stopping]), size: 2.2, far: 2 })
    const toGrid = (x: number, z: number) => GRID.worldToLocal(root.localToWorld(new T.Vector3(x, 0, z))); GRID.updateWorldMatrix(true, false)
    const busy: [number, number, number][] = [[12.4, -8.3, 2.9], [10.4, -6.6, 1.9], [14.2, -13.2, 2.9], [LAKE_AT[0], LAKE_AT[1], 3.9], [ZOO[0], ZOO[1], 4], [PARK[0], PARK[1], 3.1], [2.3, 7.7, 2.9], [3.7, 10.9, 1.7], [0.6, 5.3, 1.8], [QUAY[0], QUAY[1], 2.4], [6.2, 12, 0.9], [-1.75, 0.3, 2.2], [GUN[0], GUN[1], 2.3], [-10.6, 5.6, 1.7], [9.9, -9.7, 0.9]]
    const taken = (x: number, z: number, d = 0) => { const q = toGrid(x, z); return (q.x > -6.6 - d && q.x < 5.4 + d && q.z > -8.7 - d && q.z < -0.2 + d) || busy.some(([a, b, c]) => Math.hypot(a - x, b - z) < c + d) || tar.some((c) => c.some((v) => Math.hypot(v.x - x, v.z - z) < 0.55 + d)) || laid.some((v) => Math.hypot(v.x - x, v.z - z) < 0.75 + d) }
    // Homes: Lund across the river, Grim and Vågsbygd on the west side of the harbour.
    const homes: P2[] = []
    for (let i = -13; i < 13; i++) for (let j = -13; j < 7; j++) {
      const x = i * 1.8 + 0.7 * dice(i + 20, j + 30), z = j * 1.8 + 0.7 * dice(j + 40, i + 20)
      if (!land(x, z, 0.75) || taken(x, z, 0.3) || up(x, z) > 0.9 || Math.max(...[[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]].map(([a, b]) => Math.abs(up(x + a, z + b) - up(x, z)))) > 0.17 || dice(i + 50, j + 11) < 0.34) continue
      homes.push([x, z]); kit.house(root, [white, white, '#f3dfa6', '#fdf6e6', '#d8937a'][Math.floor(dice(i + 3, j + 91) * 5)], x, z, { w: 0.75, d: 0.88, h: 0.5, y: up(x, z) - 0.03, turn: dice(i + 8, j + 17) * 3, pitch: 0.58, roof: dice(i + 6, j + 5) > 0.35 ? tile : '#54525c' })
    }
    const clear = (x: number, z: number) => !land(x, z, 0.4) || taken(x, z) || homes.some(([a, b]) => Math.hypot(a - x, b - z) < 0.95)
    for (const [x, z, r, n, size] of [[-7.4, -10, 4.4, 60, 0.85], [-11.8, -11.4, 5.4, 90, 0.9], [-14, -1.6, 4, 44, 0.85], [-8, -17, 4.6, 60, 0.85], [4.6, -17.4, 4, 40, 0.8], [16.4, -16.4, 4, 50, 0.8], [6, -11.4, 3, 34, 0.75], [10.6, -11.4, 2, 16, 0.7], [20, -8, 4, 24, 0.7], [5.6, 9.4, 3, 22, 0.7]] as const) kit.forest(root, x, z, r, n, { height: up, size, skip: (a, b) => clear(a, b) || up(a, b) > 2.2, seed: Math.round(x * 7) })
    for (const [x, z] of [[-3, -5.6], [6.7, 0.5], [5.1, 1.7], [9.6, -4.2], [11.6, -4.7], [4.6, 5]]) kit.tree(root, x, z, 0.8, G)
    // The fish market at the canal between the town and Odderøya, with its bridge, and Odderøya lighthouse.
    kit.box(root, '#c9a87a', 2.4, 0.07, 0.5, 1.7, G - 0.02, 4.55)
    /** A bridge with ramps, so that both ends lie on the ground. */
    const span = (pts: [number, number, number][], side: string, deck: string, w: number) => pts.slice(1).forEach((b, i) => { const a = pts[i], n = Math.hypot(b[0] - a[0], b[2] - a[2]), g = kit.group(root, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); g.rotation.set(-Math.atan2(b[1] - a[1], n), Math.atan2(b[0] - a[0], b[2] - a[2]), 0, 'YXZ'); kit.box(g, side, w, 0.08, n + 0.1, 0, -0.08, 0); kit.box(g, deck, w - 0.12, 0.012, n + 0.1) })
    span([[3.42, G + 0.02, 2.1], [3.47, G + 0.24, 2.7], [3.54, G + 0.24, 3.95], [3.6, G + 0.02, 4.55]], '#d9d2c4', '#b3aea4', 0.5)
    kit.boat(root, 0.5, 3.72, { len: 0.7, color: '#3b7ea1', turn: 0.1 }).userData.live = false; kit.boat(root, 1.9, 3.8, { len: 0.7, color: '#d8573c', turn: 3 }).userData.live = false
    { const l = kit.group(root, 6.2, G, 12); kit.lathe(l, white, [[0.2, 0], [0.13, 0.75], [0, 0.75]], 0, 0, 0, 16); kit.box(l, '#7a3f35', 0.1, 0.2, 0.05, 0, 0, 0.18); kit.disk(l, '#d2322c', 0.19, 0.035, 0, 0.75); kit.disk(l, kit.glow('#ffe39a', '#fff1c9', 2), 0.095, 0.15, 0, 0.785); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; kit.rod(l, '#d2322c', [Math.cos(a) * 0.1, 0.785, Math.sin(a) * 0.1], [Math.cos(a) * 0.1, 0.935, Math.sin(a) * 0.1], 0.01) } kit.cone(l, '#d2322c', 0.15, 0.14, 0, 0.93); kit.ball(l, '#d2322c', 0.022, 0, 1.08) }
    // The station lies between the ferry quay and the town. The train from Stavanger to Oslo waits here a while, and leaves with its other end in front.
    { const v = rails.getPointAt(PORT / LONG), d = rails.getTangentAt(PORT / LONG), turn = Math.atan2(-d.z, d.x); vehicles.station(kit, root, 'sorland', 'KRISTIANSAND', [v.x + d.z * 0.36, G, v.z - d.x * 0.36], turn, 1.1) }
    { const N = 4, GAP = 0.68, cars = Array.from({ length: N }, (_, i) => vehicles.railcar(kit, kit.live(root), 'sorlandet', { len: 0.64, h: 0.21, w: 0.18, y: 0.03, nose: i ? (i === N - 1 ? -1 : 0) : 1 })), half = ((N - 1) * GAP) / 2, a = half + 0.35, b = LONG - half - 0.42
      every((t) => { const k = t % 64, d = k < 14 ? lerp(a, b, 1 - (1 - k / 14) ** 1.6) : k < 30 ? b : lerp(b, a, Math.min(1, (k - 30) / 14) ** 1.6); cars.forEach((c, i) => { const s = (d + half - i * GAP) / LONG, v = rails.getPointAt(Math.min(1, Math.max(0, s))), q = rails.getTangentAt(Math.min(1, Math.max(0, s))); c.visible = k < 44; c.position.set(v.x, v.y, v.z); c.rotation.y = Math.atan2(-q.z, q.x) }) }) }
    // The ferry to Denmark at its quay in the western harbour.
    { const ferry = kit.group(root, -4.4, 0, -1.8); ferry.rotation.y = -1.31; kit.box(ferry, '#b9b3a8', 2.1, G + 0.03, 0.75, -0.1, 0, -0.62); for (const x of [-0.9, -0.1, 0.7]) kit.disk(ferry, '#3b414c', 0.035, 0.09, x, G + 0.03, -0.32); ships.liner(kit, ferry, 'superspeed', 2.4) }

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
    kit.area(HARBOUR, '#d8d2c6', [[-5.5, -2.6], [-1.7, -2.6], [-1.7, 0.55], [-5.5, 0.55]], { soft: false, h: G + 0.03 })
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
      const board = kit.sign(hall, 'KILDEN', 0.24, 1.6, 0.06, 1.5, { bg: '#2f343d', ink: '#ffffff' }); board.rotation.x = -0.25
    }
    // Four halls, four performers, all at once.
    const stars = [['#c8202f', '#2b2024', '#c8202f'], ['#1f2430', '#d8d8d8', ''], ['#2f7f5f', '#e0b04a', '#2f7f5f'], ['#23356b', '#6d4630', '']].map(([coat, hair, skirt], i) => {
      const g = kit.person(hall, -1.05 + i * 0.7, 0, 1.05, { coat, hair, size: 1.35 })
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
    const guests = ['#e9b23b', '#3b7ea1', '#d8573c', '#7a4d8c'].map((c, i) => doll(kit, hall, c, { hair: ['#2b2024', '#e0b04a', '#6d4630', '#d8d8d8'][i], skin: i === 2 ? '#8d5a3b' : undefined }))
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
          g.position.set(lerp(-1.35 + i * 0.7, -0.75 + i * 0.5, k), 0.03 * Math.abs(Math.sin(t * 10 + i)), lerp(1.6, -0.2, k)); g.rotation.y = Math.PI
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
    const barge = kit.boat(silo, 0, 0, { color: '#7a4a35', len: 1.1, cabin: '' }); const load = kit.live(barge, -0.08, 0.1, 0); kit.ball(load, '#e9b84a', 0.36, 0, 0, 0, 0.17, 0.14)
    const grains = Array.from({ length: 26 }, (_, i) => { const g = kit.live(silo); kit.ball(g, i % 3 ? '#f0c04a' : '#d9992f', 0.055, 0, 0, 0, 0.04, 0.04); return g })
    const fills = Array.from({ length: 6 }, (_, i) => { const g = kit.live(silo, -0.8 + i * 0.32, 0, 0); kit.disk(g, '#efbd48', 0.17, 1.95, 0, 0, 0, 0.17, 18); return g })
    // What the tubes hold now: one big modern picture each.
    const hung = [['#d8402f', '#23356b', '#f4c02c'], ['#2f7f8f', '#f4efe2', '#e98a2c'], ['#22242c', '#f4c02c', '#d8402f'], ['#7fa88a', '#23356b', '#f4efe2'], ['#e98a2c', '#2f7f8f', '#22242c'], ['#f4efe2', '#d8402f', '#3b5fa8']].map((c, i) => { const g = kit.live(silo, -0.8 + i * 0.32, 0.72, 0.17); kit.box(g, c[0], 0.27, 0.95, 0.03); kit.disk(g, c[1], 0.09, 0.02, 0, 0.3 + (i % 3) * 0.15, 0.02).rotation.x = Math.PI / 2; const lean = 0.5 - i * 0.2, b = kit.box(g, c[2], 0.05, 0.36, 0.02, 0.18 * Math.sin(lean), 0.16, 0.022); b.rotation.z = lean; return g })
    const visitors = ['#d8573c', '#2f7f9f'].map((c, i) => doll(kit, silo, c, { hair: i ? '#e0b04a' : '#2b2024' }))
    act('kunstsilo', silo, {
      seconds: 10,
      cues: [[0.2, () => sound.note(41, { voice: 'brass', dur: 0.9, vol: 0.1 })], [1.6, () => sound.hiss({ from: 2200, to: 3400, dur: 2.6, vol: 0.12 })], [4.7, () => sound.hiss({ from: 3200, to: 900, dur: 0.9, vol: 0.1 })], ...hung.map((_, i): [number, () => void] => [5.5 + i * 0.3, () => { sound.note([60, 64, 67, 71, 74, 79][i], { voice: 'glass' }); sparks.burst(spot(silo, -0.8 + i * 0.32, 1.3, 0.3), { n: 7, colors: ['#ffffff', '#f4c02c', '#d8402f'], speed: 0.5 }) }]), [7.6, () => sound.tune('67:.5 72:.5 76', { voice: 'organ', bpm: 150 })]],
      play(t) {
        const here = ramp(t, 0.1, 1.4), gone = ramp(t, 4.7, 6.6), about = ramp(t, 4.4, 5.6); size(barge, t > 0 ? part(t, 0, 0.3) * (1 - ramp(t, 6.1, 6.6)) : 0); barge.position.set(lerp(2.6, 0, here) + 2.8 * gone, -0.33, 2.8 + 0.4 * about); barge.rotation.y = Math.PI * (1 + about); load.scale.setScalar(1 - 0.45 * ramp(t, 1.7, 4.3))
        grains.forEach((g, i) => { const k = (t * 0.9 + i / 26) % 1, on = t > 1.6 && t < 4.3; g.visible = on; g.position.set(lerp(0, -0.8 + (i % 6) * 0.32, k), lerp(0, 2, k) + 0.9 * hop(k, 0, 1), lerp(2.75, 0.1, k)) })
        fills.forEach((g, i) => { const k = ramp(t, 1.9 + i * 0.12, 4.3) * (1 - ramp(t, 4.7, 5.5)); g.visible = k > 0.01; g.scale.set(1.03, Math.max(0.01, k), 1.03) })
        hung.forEach((g, i) => size(g, t > 5.5 + i * 0.3 ? pop(part(t, 5.5 + i * 0.3, 5.9 + i * 0.3)) * (1 - ramp(t, 9.4, 9.9)) : 0))
        visitors.forEach((g, i) => { size(g, t > 0 ? 1.15 * part(t, 6.4, 6.7) * (1 - ramp(t, 9.5, 9.9)) : 0); g.position.set(-0.35 + i * 0.6, 0.05 * Math.abs(Math.sin(t * 6 + i)) * (1 - part(t, 7.6, 7.8)), lerp(1.55, 0.75, ramp(t, 6.4, 7.6))); g.rotation.y = Math.PI + 0.3 * Math.sin(t + i) })
      },
      focus: 0.32 * F, look: [0, 1.7, 0.5],
    })

    // ---------- traffic ----------
    const line3 = (pts: [number, number, number][]) => new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p)))
    const LUND: [number, number, number][] = [[5.05, G + 0.03, -5.42], [5.6, G + 0.4, -5.65], [6.8, G + 0.4, -6.12], [7.6, G + 0.03, -6.32]]
    span(LUND, '#d9dcdc', '#7f8489', 0.56)
    const lanes = [line3([...LUND, ...ROADS[0].slice(1).map(([x, z]): [number, number, number] => [x, G + 0.03, z])]), line3(ROADS[1].map(([x, z]) => [x, G + 0.03, z]))]
    const cars = ([['#e8402f', 0, 0.035, 0], ['#fffdf6', 0, 0.03, 0.9], ['#2f6f8f', 1, 0.022, 0.4], ['#e9b23b', 1, 0.026, 1.3]] as const).map(([c, on, v, start]) => ({ g: kit.car(root, c), on, v, start }))
    every((t) => cars.forEach(({ g, on, v, start }) => {
      const u = (t * v + start) % 2, back = u > 1, k = back ? 2 - u : u, p = lanes[on].getPointAt(k), d = lanes[on].getTangentAt(k), s = back ? -1 : 1
      g.position.set(p.x - s * d.z * 0.1, p.y, p.z + s * d.x * 0.1); g.rotation.set(0, Math.atan2(-d.z * s, d.x * s), Math.asin(d.y * s), 'YZX'); g.scale.setScalar(Math.max(0.01, 0.75 * Math.min(1, k * 18, (1 - k) * 18)))
    }))

    // ---------- Christiansholm ----------
    skerry(kit, FORT, 5.5, 0.1, 1.45, 0.2, 0.9, 6)
    kit.box(FORT, '#a8a39b', 0.5, 0.22, 1.5, 4.6, 0, -0.75).rotation.y = 0.85
    const fort = kit.live(FORT, 5.5, 0.2, 0.1)
    kit.lathe(fort, '#cfc8bc', [[0.98, 0], [0.92, 0.62], [0.74, 0.62], [0.74, 0.5], [0, 0.5]], 0, 0, 0, 24)
    kit.lathe(fort, '#8f897f', [[1, 0], [0.99, 0.1], [0, 0.1]], 0, 0, 0, 24)
    kit.disk(fort, '#ded7ca', 0.46, 0.5, 0, 0.48, 0, 0.44); kit.cone(fort, '#a94c38', 0.6, 0.42, 0, 0.96, 0, 20)
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; kit.box(fort, '#6b655e', 0.09, 0.09, 0.09, Math.cos(a) * 0.44, 0.7, Math.sin(a) * 0.44) }
    kit.box(fort, '#5b4334', 0.26, 0.34, 0.1, 0, 0, -0.95)
    kit.flag(fort, -0.25, 1.05, 0, { h: 1.1 })
    const guns = [-0.6, 0.05, 0.7].map((a) => { const g = kit.live(fort, Math.sin(a) * 0.86, 0.66, Math.cos(a) * 0.86); g.rotation.y = a; const m = kit.disk(g, '#2b2d36', 0.075, 0.42, 0, 0.02, -0.12, 0.06, 12); m.rotation.x = Math.PI / 2; kit.box(g, '#7a5238', 0.16, 0.06, 0.2, 0, -0.04, -0.05); return { g, a } })
    const fleet = [0, 1].map((i) => { const g = ship(kit, fort, '#3a2f35', '#fff8e6', 1.9 - i * 0.3, -0.7); kit.box(g, '#e2b04a', 1.2 - i * 0.2, 0.05, 0.66 - i * 0.1, -0.12, 0.05, 0); g.visible = false; return g })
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
        fleet.forEach((g, i) => { const k = 0.54 * ramp(t, 0.1, 4.6) + 0.73 * ramp(t, 4.8, 9.6) - 0.27 * i; sail(g, raid, k); size(g, t > 0 ? part(k, 0, 0.05) * (1 - part(k, 0.93, 1)) : 0); g.rotation.x = 0.06 * Math.sin(t * 4 + i) })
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
    const girl = kit.person(shop, 0.75, 0, 0.55, { coat: '#ffd23f', trousers: '#3b7ea1', hair: '#e0b04a', size: 1.35 }), small = kit.live(girl.armR, 0.03, -0.17, 0); { const c = kit.cone(small, '#d99a52', 0.06, 0.17); c.rotation.x = Math.PI; c.position.y = 0.12 }
    const crossing = curve([[-3.9, 5.2], [-3.1, 4], [-2.4, 2.75], [-1.7, 1.93]], -0.27)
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
        sail(liner, crossing, ramp(t, 0, 2.1) - ramp(t, 4.8, 8.9)); size(liner, t > 0 ? part(t, 0, 0.3) * (1 - ramp(t, 8.6, 9.1)) : 0) // in with him, and astern out of the harbour again
        const jump = ramp(t, 2.25, 2.8), go = ramp(t, 2.75, 3.7)
        size(sven.g, t > 1.8 ? 1.45 * part(t, 1.8, 2.1) * (1 - ramp(t, 9, 9.4)) : 0)
        sven.g.position.set(lerp(lerp(-1.22, -0.68, jump), -0.55, go), lerp(-0.03, 0, jump) + 0.4 * hop(jump, 0, 1), lerp(lerp(1.37, 0.68, jump), 0.45, go)); sven.walk(t * 11, 0.6 * hold(t, 2.3, 2.5, 3.5, 3.8))
        sven.g.rotation.y = 2.4 * hold(t, 1.7, 1.8, 3.6, 4); size(bag, 1 - ramp(t, 3.7, 4))
        const cheer = hold(t, 4.1, 4.4, 8.6, 8.9)
        sven.armL.rotation.z = -2.5 * cheer; if (cheer) sven.armR.rotation.z = 2.5 * cheer; else sven.armR.rotation.z = 0
        cornet.scale.setScalar(1 + 0.35 * hold(t, 4, 4.4, 8.6, 9.1)); cornet.rotation.z = -0.1 * hold(t, 5.6, 6.6, 6.9, 7.3) + 0.05 * boing(t, 7, 14, 3)
        const wait = hold(t, 5, 5.3, 8.7, 9), come = ramp(t, 4.3, 5.1)
        size(girl.g, t > 4.2 ? 1.35 * part(t, 4.2, 4.5) * (1 - ramp(t, 9, 9.4)) : 0)
        girl.g.position.set(lerp(1.5, 0.75, come), 0.16 * (hop(t, 7.8, 8.1) + hop(t, 8.15, 8.45)), lerp(0.75, 0.55, come)); girl.g.rotation.y = lerp(-1.4, -0.25, ramp(t, 4.9, 5.2)); girl.walk(t * 11, 0.6 * hold(t, 4.2, 4.3, 4.9, 5.1))
        girl.armR.rotation.z = 2.2 * wait; small.rotation.z = -2.2 * wait
        // The top scoop lands in her cone, and stays in it while she jumps.
        small.updateWorldMatrix(true, false); cornet.updateWorldMatrix(true, false); const cone = cornet.worldToLocal(spot(small, 0, 0.17, 0))
        scoops.forEach((g, i) => {
          const last = i === 4, k = i ? pop(part(t, 4.4 + (i - 1) * 0.45, 4.7 + (i - 1) * 0.45)) * (t > 4.3 ? 1 : 0) * (1 - ramp(t, 8.6, 9)) : 1, f = part(t, 6.9, 7.6)
          size(g, k * (last ? 1 - 0.65 * f : 1))
          g.position.set(last ? lerp(0, cone.x, f) : 0, last ? lerp(0.47 + 4 * 0.25, cone.y, f) + 0.45 * hop(f, 0, 1) : 0.47 + i * 0.25, last ? lerp(0, cone.z, f) : 0)
        })
      },
      focus: 0.28 * F * 1.15, look: [0, 2.2, 0.2], photo: 6.5,
    })

    // ---------- a warm rock ----------
    skerry(kit, SUNNY, 1.2, 3.5, 1.35, 0.3, 0.3, 8); for (const [x, z, q, h, g, n] of [[17.8, 6.6, 0.9, 0.2, 0.5, 5], [18.9, 2.2, 0.8, 0.2, 0.4, 33], [20.6, -2.4, 0.7, 0.18, 0, 35], [17.9, 10.6, 0.6, 0.16, 0, 39], [13.2, 13.6, 0.5, 0.14, 0, 15], [-3.8, 14.4, 0.8, 0.18, 0.4, 45], [-6.8, 11.4, 0.5, 0.14, 0, 43], [0.6, 16.2, 0.7, 0.16, 0, 41], [16.4, -0.8, 1.35, 0.3, 0.6, 31], [14.4, 0.8, 0.4, 0.12, 0, 9], [-4.6, 5.4, 0.35, 0.12, 0, 12]]) skerry(kit, root, x, z, q, h, g, n)
    const rock = kit.live(SUNNY, 1.2, 0, 3.5)
    const berth: P2[][] = [[[-1.9, 1], [-1.75, 0.75], [-1.5, 0.45]], [[0.3, 2.05], [0.2, 1.8], [0, 1.55]], [[2.35, 0.8], [2, 0.5], [1.65, 0.15]]]
    const boats = berth.map((b, i) => { const g = kit.boat(rock, b[0][0], b[0][1], { color: ['#c98a4a', '#fffdf6', '#b5703a'][i], len: 1.15, cabin: '' }); kit.box(g, '#8a5a34', 0.24, 0.12, 0.2, -0.3, 0.1, 0); kit.rod(g, '#f2efe8', [-0.52, 0.1, 0], [-0.6, 0.42, 0], 0.012); kit.box(g, '#c8102e', 0.17, 0.11, 0.012, -0.69, 0.3, 0); return { g, c: curve(b) } })
    const place3: P2[] = [[-0.72, 0.2], [0.02, 0.42], [0.76, 0.12]], towels = place3.map(([x, z], i) => { const g = kit.live(rock, x, 0.31, z); kit.box(g, ['#ff7a5c', '#3fa9d8', '#ffd23f'][i], 0.4, 0.025, 0.8); for (const k of [-0.2, 0.05, 0.3]) kit.box(g, '#ffffff', 0.41, 0.028, 0.06, 0, 0, k); return g })
    const sunny = ['#e8402f', '#2f7f9f', '#8c4fa0'].map((c, i) => {
      const p = kit.person(rock, 0, 0, 0, { coat: i === 1 ? c : '#f3c39c', trousers: c, hair: ['#6d4630', '#e0b04a', '#2b2024'][i], size: 1.6 }), wool = kit.live(p.g)
      kit.lathe(wool, ['#e9e2d0', '#2d4a7a', '#a8433a'][i], [[0, 0], [0.13, 0], [0.13, 0.1], [0.1, 0.22], [0, 0.24]], 0, 0.13, 0, 12); kit.disk(wool, '#ffffff', 0.128, 0.03, 0, 0.24, 0, 0.12, 12)
      return { ...p, wool }
    })
    const waiting = kit.live(rock); ['#e8402f', '#2f7f9f', '#8c4fa0'].forEach((c, i) => statue(kit, waiting, berth[i][0][0], 0.13, berth[i][0][1], { coat: i === 1 ? c : '#f3c39c', trousers: c, hair: ['#6d4630', '#e0b04a', '#2b2024'][i], size: 1.6, turn: [0.35, 0, -0.35][i] }))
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
          const b = boats[i].g.position, seat = new T.Vector3(b.x, b.y + 0.13, b.z), land = new T.Vector3(place3[i][0], 0.33, place3[i][1])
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

    // ---------- the zoo, and the newer stories ----------
    zooStories({ ...world, root }, { JULIUS, CARDAMOM, LAKE }, G, F)
    zoo(world, here(ZOO, -0.75, 1.1)); fishquay(world, here(QUAY, -0.72, 0.88)); ravnedalen(world, here(PARK, -0.7, 1)); tallship(world, here([13.8, 4.3], -0.62, 1, 0)); cannon(world, here(GUN, -0.62, 1))

    // ---------- the rest of the summer ----------
    // Cabins on the islands, each with its jetty.
    for (const [x, z, c, a, y] of [[15.87, -0.95, '#b8402f', 0.4, 0.32], [16.88, -0.72, '#fffdf6', -0.6, 0.32], [17.8, 6.6, '#fffdf6', 0.2, 0.22], [-3.8, 14.4, '#b8402f', 1, 0.2]] as const) kit.house(root, c, x, z, { w: 0.55, d: 0.65, h: 0.34, y, turn: a, roof: '#54525c' })
    kit.box(root, '#a88560', 0.25, 0.06, 1, 15.9, 0.14, 0.6); kit.boat(root, 15.4, 0.9, { len: 0.7, color: '#c98a4a', cabin: '', turn: 1.4 }).userData.live = false
    // Oksøy lighthouse, which every ferry passes. Further out in real life.
    skerry(kit, root, 8.8, 15.4, 0.95, 0.28, 0, 62); kit.lathe(root, white, [[0.2, 0], [0.15, 1.35], [0, 1.35]], 8.8, 0.28, 15.3, 14); for (const y of [0.4, 0.9]) kit.disk(root, '#d2322c', 0.202 - y * 0.036, 0.2, 8.8, 0.28 + y, 15.3, 0.196 - y * 0.036 - 0.004, 14)
    kit.disk(root, '#d2322c', 0.2, 0.04, 8.8, 1.62, 15.3); kit.disk(root, kit.glow('#ffe39a', '#fff1c9', 2), 0.11, 0.18, 8.8, 1.66, 15.3); kit.cone(root, '#d2322c', 0.16, 0.14, 8.8, 1.84, 15.3); kit.house(root, white, 8.36, 15.52, { w: 0.36, d: 0.44, h: 0.3, y: 0.26, turn: 0.6, roof: tile })
    // Bystranda, the town beach beside the fortress.
    kit.area(root, '#f2e2b2', [[6.1, -4.3], [6.9, -3.2], [7.9, -1.2], [7.5, -0.6], [6.4, -2.2], [5.7, -3.9]], { y: G - 0.16, h: 0.19 })
    for (const [x, z, c] of [[6.5, -3.1, '#e8402f'], [7, -2.1, '#3fa9d8'], [7.35, -1.3, '#ffd23f']] as const) { kit.rod(root, '#ffffff', [x, G, z], [x, G + 0.5, z], 0.015); kit.cone(root, c, 0.27, 0.13, x, G + 0.45, z, 8); kit.box(root, '#ffffff', 0.14, 0.02, 0.3, x + 0.12, G + 0.03, z + 0.2) }
    // Small boats out for no particular reason.
    const outing = [[19.7, 5, 0.6, 1.5, 0.16, '#c98a4a'], [10.7, 12.4, 1, 0.7, -0.13, '#fffdf6'], [-4, 9.6, 1.3, 2.4, 0.14, '#3b7ea1']].map(([x, z, a, b, v, c]) => ({ g: kit.boat(root, 0, 0, { len: 0.75, color: c as string }), x: x as number, z: z as number, a: a as number, b: b as number, v: v as number }))
    every((t) => outing.forEach(({ g, x, z, a, b, v }) => { const k = t * v; g.position.set(x + Math.cos(k) * a, 0.02, z + Math.sin(k) * b); g.rotation.y = Math.atan2(-Math.cos(k) * b * Math.sign(v), -Math.sin(k) * a * Math.sign(v)) }))
    const gulls = [0, 1].map((i) => kit.gull(root, 0, 0, 0, 1.3 + 0.2 * (i % 2)))
    every((t) => { gulls.forEach((g, i) => { const a = t * (0.2 + i * 0.04) + i * 2.1, c: P2 = ([[-5, 9], [11, 13]] as P2[])[i]; g.position.set(c[0] + Math.cos(a) * 2, 3 + i * 0.4 + 0.15 * Math.sin(t + i), c[1] + Math.sin(a) * 1.6); g.rotation.y = -a - Math.PI / 2; g.flap(t * 5 + i) }) })
    for (const [x, z] of [[-3.1, -2], [0.2, 8.9]]) kit.lamp(root, x, z, G)
    kit.cloud(root, -11, 6, -14, 1.2); kit.cloud(root, 13, 6.2, -20, 1)
  },
})
