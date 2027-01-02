import { onRails } from '@/engine/lane'
import * as T from 'three'
import { defineScene } from '@/core/types'
import { TAU, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { map } from '@/engine/geo'
import { PALE, outskirts } from '@/engine/outskirts'
import * as vehicles from '@/locations/norway/vehicles'
import { home as flats } from '../../home'
import place from './location'

export default defineScene(place, {
  view: { yaw: 22, pitch: 36, distance: 50, target: [0.3, 0.4, 0.6], portrait: { yaw: 22, pitch: 44, distance: 56, target: [0, 0, 0] } },
  build({ kit, root, sound, sparks, secret, sight, act, every, beyond, waters }) {
    // North is -z. Everything is placed by its coordinates; the parks and the brewery are bigger than life and
    // nudged off the streets they stand by.
    const R = 15.5, water = kit.water('#3d8aa6', '#a8dbe2'), at = map({ center: [59.9226, 10.7592], perKm: 20, near: 0.42, far: 0.5 })
    kit.island(root, { r: 20.5, top: '#cfc6b3' })
    // Roads and water run on past the edge and are trimmed to it.
    const road: (...a: Parameters<typeof kit.path> extends [unknown, ...infer Rest] ? Rest : never) => ReturnType<typeof kit.path> = (...a) => {
      const m = kit.path(root, ...a), p = m.geometry.attributes.position
      for (let i = 0; i < p.count; i++) { const k = (R - 0.03) / Math.hypot(p.getX(i), p.getZ(i)); if (k < 1) p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k) }
      return m
    }
    // The Botanical Garden to the south-east, and the green slope up from Vulkan to the west.
    kit.area(root, '#9cc777', [[9, 8.2], [10.6, 5], [12.4, 1.6], [15.6, -1.5], [18, 6], [12, 14], [7.6, 13.6]], { h: 0.03, rim: R - 0.03 })
    kit.area(root, '#9cc777', [[-12.9, -8], [-12.9, -3], [-13.1, 2], [-12.4, 6], [-11, 11], [-18, 8], [-20, 0], [-17, -9]], { h: 0.03, rim: R - 0.03 })
    // The Akerselva comes from the north, bends west past Vulkan and leaves to the south, under Nybrua.
    const flow = [...([[59.9308, 10.7543], [59.9285, 10.753], [59.9264, 10.7522], [59.9243, 10.7524], [59.9228, 10.7531], [59.9213, 10.7535], [59.9204, 10.7536]] as const).map(([a, b]) => at(a, b)), [-6.3, 7.1], [-5.4, 8.65], [-3.86, 10], [-1.6, 12.1]] as [number, number][]
    flow.unshift([0.4, -21], [-1.3, -19.3], [-2.7, -17.6]); flow.push([-0.2, 13.8], [0.1, 15.4], [-0.4, 17.4], [-1.2, 19.2], [-1.9, 21])
    const river = new T.CatmullRomCurve3(flow.map(([x, z]) => new T.Vector3(x, 0, z))).getSpacedPoints(170), ours = river.filter((v) => Math.hypot(v.x, v.z) < R + 1).map((v): [number, number] => [v.x, v.z])
    road( '#93c06c', ours, 2.7, { y: 0.045 }); road( water, ours, 0.98, { y: 0.075 })
    const shore = (x: number, z: number) => Math.min(...river.map((v) => Math.hypot(v.x - x, v.z - z)))
    /** A road that runs on into the pale ring, from where it passes the rim and in the same direction. `back` is for its first end. */
    type P2 = [number, number]
    const out = (c: T.Curve<T.Vector3>, back: boolean, ...rest: P2[]): P2[] => { const v = c.getSpacedPoints(200); if (!back) v.reverse(); const i = Math.max(1, v.findIndex((p) => Math.hypot(p.x, p.z) < R)), p = v[i], d = v[i - 1].clone().sub(p).setLength(0.8); return [[p.x, p.z], [p.x + d.x, p.z + d.z], ...rest] }
    // Thorvald Meyers gate with the tram line, over Nybrua towards the city.
    const TMG = 0.85, meyer: [number, number][] = [[1.05, -16.4], [TMG, -13], [TMG, -9], [TMG, -2], [TMG, 5], [TMG, 8], [0.4, 10], [-1.2, 12.4], [-2.8, 15.25]]
    const tmg = road( '#a8a095', meyer, 0.85, { y: 0.02 }).curve
    // Trondheimsveien runs off to the north-east; Markveien, Toftes gate and the cross streets make the grid.
    const sinsen = road( '#a8a095', [[-0.9, 12], [2.6, 12], [5.8, 9.4], [7.9, 5.2], [11, -1.2], [14.28, -6.4]], 0.75, { y: 0.017 }).curve
    road( '#b3aa9d', [[-3.25, 8.4], [-3.25, 2], [-3.25, -4], [-2.95, -8.6], [-2.6, -9.9], [-1.6, -10.25], [0.8, -10.25]], 0.5, { y: 0.016 })
    const toftes = road( '#b3aa9d', [[5.4, -2.9], [5.4, -7], [5.4, -13.6], [5.5, -15]], 0.45, { y: 0.015 }).curve
    for (const [z, a, b] of [[8.4, -2.9, 1], [2, -3.4, 9.4], [-2.95, 0.8, 11.8], [-6.75, -3.2, 9.6]]) road( '#b3aa9d', [[a, z], [(a + b) / 2, z], [b, z]], 0.5, { y: 0.014 })
    road( '#b3aa9d', [[9.5, -6.75], [11.4, -6.55], [12.9, -6.5], [14.2, -6.3]], 0.4, { y: 0.027 }) // through Rodeløkka
    // Two streets over the hill to St. Hanshaugen: one to the footbridge at Vulkan, one to the alley at Blå.
    const hill = road( '#b3aa9d', [[-16.2, -3.6], [-12.6, -3.5], [-9.8, -3.6]], 0.5, { y: 0.04 }).curve, hill2 = road( '#b3aa9d', [[-16, 4.6], [-12.4, 4.25], [-9.6, 4.2]], 0.5, { y: 0.04 }).curve
    kit.path(root, '#a39b8e', [[-10.3, 4.2], [-9.6, 4.26], [-9, 4.75], [-8.75, 5.8], [-8.4, 6.75], [-7.4, 6.5]], 0.42, { y: 0.05 }); kit.path(root, '#cfc6b3', [[-5.05, 5.76], [-4.3, 5.62], [-3.4, 5.6]], 0.34, { y: 0.068 })
    const deck = kit.path(root, '#b9b2a6', [[-0.45, 11.35], [-1.2, 12.4], [-1.75, 13.35]], 1.05, { y: 0.1 }).curve // Nybrua
    for (const s of [-1, 1]) kit.tube(root, '#8f8a80', deck.getPoints(6).map((v) => [v.x + s * 0.45, 0.13, v.z + s * 0.27]), 0.06)
    const lift = (z: number) => 0.05 + 0.08 * ramp(z, 10.9, 11.5) * (1 - ramp(z, 13.2, 13.8)), tram12 = new T.CatmullRomCurve3(meyer.map(([x, z]) => new T.Vector3(x, 0, z)).reverse())
    for (const o of [-0.15, 0.15]) kit.path(root, '#71706f', deck.getSpacedPoints(8).map((v, i) => { const d = deck.getTangentAt(i / 8); return [v.x - d.z * o, v.z + d.x * o] as P2 }), 0.04, { y: 0.11 })
    waters('tram-oslo', { lane: onRails([[{ long: tram12.getLength(), at: (d) => { const v = tram12.getPointAt(Math.min(1, d / tram12.getLength())); return { x: v.x, y: lift(v.z), z: v.z } } }]], [[TMG, -1.2, 'Olaf Ryes plass']]), size: 1.6, far: 2, across: true })
    for (const o of [-0.15, 0.15]) road('#71706f', meyer.map(([x, z]) => [x + o, z] as [number, number]), 0.04, { y: 0.03 })

    const torggata = road( '#a8a095', [[-4.7, 10.9], [-5.8, 12], [-7.2, 13], [-9, 14.4]], 0.6, { y: 0.03 }).curve

    // ---------- the city around ----------
    // Up the river is Sagene, down the river is Grønland. St. Hanshaugen lies on the west bank, and Tøyen past the Botanical Garden.
    beyond(outskirts(kit, root, {
      from: R, to: 20.5, turn: 0.1,
      own: (x, z) => (shore(x, z) < 1.35 ? '#93c06c' : (x > 11 && z > -1.5 && z < 9) || (x < -12 && z > -9 && z < 8) ? '#9cc777' : '#cfc6b3'),
      next: { sagene: [322, 28], toyen: [82, 145], gronland: [145, 212], 'st-hanshaugen': [212, 322] },
      water: [river, [...river].reverse()].map((v) => ({ line: v.slice(0, v.findIndex((p) => Math.hypot(p.x, p.z) < R) + 4).map((p): P2 => [p.x, p.z]), width: 0.98, paint: water })),
      roads: [{ line: out(tmg, true, [2, -18.2], [3.4, -21]), width: 0.85 }, { line: out(tmg, false, [-5.4, 17.8], [-9.4, 19]), width: 0.85 }, { line: out(sinsen, false, [16, -9.6], [16.9, -13.4]), width: 0.75 }, { line: out(toftes, false, [6.2, -17.6], [7.8, -20.4]), width: 0.45 }, { line: out(hill, true, [-18, -3.9], [-21, -4.8]), width: 0.5 }, { line: out(hill2, true, [-18, 4.9], [-21, 5.7]), width: 0.5 }, { line: out(torggata, false, [-10.4, 15.2], [-14, 16.4]), width: 0.6 }],
      green: [[17.4, 3.2, 3.6], [-17.6, -1, 2.2]],
      keep: [[18.2, 3.4, 1.7], [-3.6, 18.6, 1.1], [-17.8, -0.6, 1.4], [-3.8, -18.9, 1.2]],
    }))
    // What you can just make out over there: the glass house, the tall hotel, the tower on the hill and the church with the thick tower.
    { const glass = kit.group(root, 18, 0, 3.4); glass.rotation.y = 0.2; for (const [z, w, h] of [[-0.95, 0.8, 0.45], [0, 1, 0.75], [0.95, 0.8, 0.45]]) { kit.box(glass, PALE.wall, w, h, 0.9, 0, 0, z); kit.ball(glass, PALE.wall2, 0.45, 0, h, z, 0.3) }
      kit.box(root, PALE.wall2, 0.75, 3.1, 0.55, -3.6, 0, 18.6); kit.cone(root, PALE.roof, 0.42, 0.45, -3.6, 3.1, 18.6, 4)
      kit.hill(root, -17.8, -0.6, 1.9, 0.9, { colors: [PALE.green, PALE.ground], seed: 3 }); kit.disk(root, PALE.wall, 0.3, 1, -17.8, 0.8, -0.6, 0.26, 10); kit.cone(root, PALE.dark, 0.36, 0.4, -17.8, 1.8, -0.6, 10)
      const church = kit.group(root, -3.8, 0, -18.9); kit.box(church, PALE.wall2, 0.7, 0.8, 1.5); kit.box(church, PALE.wall2, 0.55, 1.6, 0.55); kit.cone(church, PALE.dark, 0.45, 1, 0, 1.6, 0, 4).rotation.y = Math.PI / 4 }

    // ---------- the colourful blocks ----------
    const tone = ['#e2a63c', '#d98d6a', '#e9c2a8', '#8fb0a4', '#c8553d', '#f0d6a2', '#8aa6c0', '#d9a0a0']
    const homes: [number, number, number?][] = [
      [-0.5, 3.6, 1.1], [-2.1, 3.6, 1.2], [-0.5, 5.2], [-2.1, 5.2], [-0.5, 7, 1.2], [-2.1, 7, 1.2], [-4.15, 6.6, 1.05], // between the park and Søndre gate
      [2.7, -0.5, 1], [2.7, -2, 1.1], [5.5, 3.3, 1.3], [7, 3.2, 1.2], // towards Sofienberg
      [-0.5, -4.8], [-2.05, -4.8, 1.2], [-4.4, -5.2, 1.1], [2.3, -4.1, 1.2], [2.3, -5.65, 1.1], [3.9, -4.1, 1.15], [3.9, -5.65, 1.2], [-0.58, -11.4], [-0.62, -13.3, 1.1], [-2.3, -13.7, 1], [7, -4.3, 1.3], [8.5, -4.6, 1.2], // up to Birkelunden
      [7.1, 10.4, 1.1], [8.7, 7.2, 1.2], [5.4, 13.2, 1.1], [7.3, 12, 1], [3.7, 13.6, 1.05], [-8.6, 11.3, 1.2], [-10.2, 8.6, 1.4], [-11.6, 6.4, 1.2], // over the road, and the west bank
    ]
    homes.forEach(([x, z, high], i) => { const h = high ?? 1.25 + 0.5 * dice(i, 7), g = kit.block(root, tone[(i * 5) % 8], 1.25, h, 1.1, x, z, { floors: h < 1.35 ? 3 : 4 }); kit.cut(g, tone[(i * 5) % 8], [[-0.25, 0], [0.25, 0], [0, 0.32]], 0.9, 0, h, 0.1); kit.box(g, ['#c8372d', '#2f6b5a', '#24304a'][i % 3], 1.1, 0.05, 0.16, 0, 0.36, 0.6); kit.box(g, kit.glow('#ffd58a', '#9fb0b4'), 0.95, 0.2, 0.05, 0, 0.08, 0.555) })
    // Fossveien 7, where the Munch family lived, faces east.
    kit.block(root, '#d9a0a0', 1.25, 1.65, 1.1, -4.12, 0.55, { floors: 4 })
    // Rodeløkka, the small wooden houses beside the chocolate factory.
    kit.area(root, '#a5c97c', [[9.9, -4.7], [10.2, -9.7], [11.6, -9.8], [13.2, -7], [12.4, -4.6]], { h: 0.025 })
    ;([[10.7, -5.7, '#e9d9a8', 0.2], [12.1, -5.8, '#c8553d', 1.5], [10.8, -7.4, '#8fb0a4', 0.1], [12.4, -7.3, '#e2a63c', 1.7], [11, -9.1, '#d98d6a', 1.4]] as const).forEach(([x, z, c, turn]) => { kit.house(root, c, x, z, { w: 0.8, d: 1, h: 0.55, turn }); kit.ball(root, '#6fa653', 0.16, x - 0.65, 0.12, z + (z < -7 && z > -8 ? 0.2 : 0.45), 0.14); kit.tree(root, x + (x === 12.1 ? 0.5 : 0.72), z + (z < -7 && z > -8 ? -0.1 : 0.7), 0.62, 0.02, x > 11 ? '#f3c6d0' : '#8fbf6a') })
    // Telthusbakken, the lane of little wooden houses up the west bank.
    ;[['#e2c25a', -10.1, -9.7], ['#c8553d', -10.6, -8.4], ['#f1ece0', -10.8, -7.1], ['#8fb0a4', -10.95, -5.8], ['#d98d6a', -11, -4.5]].forEach(([c, x, z], i) => { kit.house(root, c as string, x as number, z as number, { w: 0.85, d: 0.8, h: 0.5, turn: 1.35 - i * 0.04 }); kit.ball(root, i % 2 ? '#e88fa8' : '#6fa653', 0.13, (x as number) + 0.62, 0.1, (z as number) + 0.6, 0.12) })
    // The sailcloth mill, now the art school, and the brick halls and new blocks of Vulkan across the river.
    kit.block(root, '#b8604a', 1.3, 1.05, 2.9, -4.95, -7.4, { floors: 3, roof: '#5b5560', turn: -0.25 })
    kit.block(root, '#4b5563', 1.2, 1.7, 1.2, -11.9, 0.2, { turn: 0.1 }); kit.block(root, '#e9e2d3', 1.2, 1.35, 1.2, -11.7, 2.3, { turn: 0.1 })
    // The hall behind Mathallen stands in the slope: only the river side of its basement has windows, and there the Tigers
    // are at practice, in burgundy. Nobody counts them.
    { const g = kit.group(root, -9.9, 0, -2), H = 0.58, W = 1.7, D = 1.8, stone = '#8d8580', trim = '#fff4e2'; g.rotation.y = 0.1
      kit.block(g, '#a5523c', W, 0.72, D, 0, 0, { y: H, floors: 2, roof: '#5b5560' })
      // Grass up to the ground floor on three sides, falling away towards the river.
      for (const s of [-1, 1]) kit.cut(g, '#9cc777', [[-1.38, 0], [0.8, 0], [-0.3, H - 0.04], [-1.05, H - 0.04]], 0.26, 0, 0, s * (D / 2 + 0.12))
      kit.cut(g, '#9cc777', [[-1.38, 0], [-0.8, 0], [-0.8, H - 0.04], [-1.05, H - 0.04]], D, 0, 0, 0)
      // Inside, +z is the river and the court lies along x.
      const court = kit.group(g, W / 2, 0, 0); court.rotation.y = Math.PI / 2
      const deep = 1.2, half = D / 2
      kit.box(court, stone, D, H, W - deep, 0, 0, -(W + deep) / 2); for (const s of [-1, 1]) kit.box(court, stone, 0.05, H, deep, s * (half - 0.025), 0, -deep / 2)
      kit.box(court, kit.glow('#ffe2b0', '#efe6d2'), D - 0.1, H, 0.01, 0, 0, -deep + 0.005); kit.box(court, kit.glow('#d99a55', '#d29a5c'), D - 0.1, 0.03, deep - 0.06, 0, 0, -deep / 2 - 0.03)
      kit.box(court, stone, D, 0.07, 0.05, 0, 0, -0.025); kit.box(court, stone, D, 0.05, 0.05, 0, H - 0.05, -0.025)
      for (const x of [-0.87, -0.29, 0.29, 0.87]) kit.box(court, trim, 0.035, H - 0.1, 0.04, x, 0.06, -0.015)
      kit.box(court, trim, D - 0.06, 0.025, 0.05, 0, 0.06, -0.01)
      kit.box(court, trim, 0.012, 0.004, deep - 0.1, 0, 0.03, -deep / 2); kit.ring(court, trim, 0.13, 0.006, 0, 0.032, -0.55).rotation.x = Math.PI / 2
      for (const s of [-1, 1]) { kit.box(court, '#ffffff', 0.012, 0.13, 0.2, s * 0.8, 0.36, -0.55); kit.box(court, '#7a1f35', 0.014, 0.05, 0.07, s * 0.798, 0.385, -0.55); kit.ring(court, '#e8622c', 0.042, 0.006, s * 0.745, 0.385, -0.55).rotation.x = Math.PI / 2; kit.disk(court, kit.glass('#ffffff', 0.55), 0.024, 0.055, s * 0.745, 0.327, -0.55, 0.04, 10) }
      type Leg = [at: number, x: number, z: number]
      // Every third time round the one with the red hair gets the ball instead, and dunks it. These are the ways they run then.
      const DUNK: Leg[][] = [
        [[0, -0.5, -0.4], [2.4, -0.02, -0.35], [4.6, 0.12, -0.25], [7.8, -0.5, -0.4]],
        [[0, 0.1, -0.7], [2.2, 0.36, -0.22], [6.6, 0.4, -0.22], [9.4, 0.1, -0.7]],
        [[0, 0.2, -0.95], [3.6, 0.42, -0.95], [6.6, 0.42, -0.95], [9.2, 0.2, -0.95]],
        [[0, -0.2, -0.75], [4.6, 0.02, -0.92], [5.6, 0.05, -0.9], [6.4, 0.38, -0.58], [7.8, 0.12, -0.6], [9.6, -0.2, -0.75]],
        [[0, 0.3, -0.5], [2.6, -0.1, -0.6], [4.5, 0, -0.58], [5.4, 0.42, -0.55], [5.9, 0.645, -0.55], [6.9, 0.645, -0.55], [7.6, 0.5, -0.4], [9.4, 0.3, -0.5]],
      ]
      const LOOP = 10, team = ([
        ['#f0c09a', '#2b2024', '7', [[0, -0.5, -0.4], [2.4, -0.02, -0.35], [4.6, 0.12, -0.3], [7.8, -0.5, -0.4]]],
        ['#8a5a3c', '#1d1718', '11', [[0, 0.1, -0.7], [2.2, 0.36, -0.22], [4, 0.45, -0.3], [6.4, 0.45, -0.3], [9.4, 0.1, -0.7]]],
        ['#e8b48c', '#d9a441', '23', [[0, 0.2, -0.95], [3.6, 0.42, -0.8], [6, 0.42, -0.8], [9.2, 0.2, -0.95]]],
        ['#6d4630', '#1d1718', '4', [[0, -0.2, -0.75], [4.6, 0.22, -0.55], [6.2, 0.5, -0.55], [7.8, 0.12, -0.6], [9.6, -0.2, -0.75]]],
        ['#f3c9a8', '#d9481c', '15', [[0, 0.3, -0.5], [3.8, 0.27, -0.92], [6.2, 0.27, -0.92], [9.4, 0.3, -0.5]]],
      ] as [string, string, string, Leg[]][]).map(([skin, hair, no, usual], n) => {
        const p = kit.person(court, 0, 0.03, 0, { coat: '#7a1f35', trousers: '#7a1f35', skin, hair, size: 0.54 })
        for (const [a, s] of [[p.armL, -1], [p.armR, 1]] as const) kit.rod(a, skin, [s * 0.006, -0.03, 0], [s * 0.025, -0.135, 0], 0.031) // sleeveless
        for (const l of [p.legL, p.legR]) kit.box(l, skin, 0.069, 0.075, 0.079, 0, -0.135, 0)
        for (const s of [-1, 1]) kit.sign(p.g, no, 0.075, 0, 0.23, s * 0.098, { bg: '#7a1f35', ink: '#ffffff' }).rotation.y = s < 0 ? Math.PI : 0
        const where = (t: number, dunk: boolean): [number, number] => { const legs = dunk ? DUNK[n] : usual; let i = 0; while (i < legs.length - 1 && t >= legs[i + 1][0]) i++; const a = legs[i], b = legs[i + 1] ?? [LOOP, legs[0][1], legs[0][2]], k = ramp(t, a[0], b[0]); return [lerp(a[1], b[1], k), lerp(a[2], b[2], k)] }
        return { ...p, where }
      })
      const ball = kit.live(court); kit.ball(ball, '#e8772e', 0.026)
      // Who has the ball, and when it is in the air: 7 brings it up, over to 11, over to 23, who shoots; 4 takes it and gives it back.
      const HOOP: [number, number, number] = [0.745, 0.4, -0.55]
      every((time) => {
        const t = time % LOOP, dunk = Math.floor(time / LOOP) % 3 === 2, at = team.map((p) => p.where(t, dunk)), jump = dunk ? 0 : hop(t, 5, 5.6), star = dunk ? 4 : 2
        // Up, a moment on the rim, and down again.
        const fly15 = dunk ? 0.135 * hold(t, 5.4, 5.8, 6.45, 6.75) + 0.035 * hop(t, 5.5, 6) : 0, hang = dunk ? hold(t, 5.35, 5.6, 6.45, 6.75) : 0
        const hand = (i: number, dribble = true): [number, number, number] => { const g = team[i].g.rotation.y, [x, z] = at[i]; return [x + 0.07 * Math.sin(g), dribble ? 0.056 + 0.1 * Math.abs(Math.cos(t * 7)) : 0.18, z + 0.07 * Math.cos(g)] }
        const fly = (a: [number, number, number], b: [number, number, number], from: number, to: number, up: number): [number, number, number] => { const k = part(t, from, to); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k) + up * 4 * k * (1 - k), lerp(a[2], b[2], k)] }
        const has = t < 2.4 ? 0 : t < 4.2 ? 1 : t < 5.2 ? star : t < 8.2 ? 3 : 0
        const face = [[0.745, -0.55], [0.745, -0.55], [0.745, -0.55], [t < 6.8 ? 0.745 : -0.5, t < 6.8 ? -0.55 : -0.4], dunk && t > 4.2 && t < 7.2 ? [0.8, -0.55] : dunk ? [0.36, -0.22] : at[2]]
        team.forEach((p, i) => {
          const [x, z] = at[i], [px, pz] = p.where(Math.max(0, t - 0.05), dunk), run = Math.min(1, Math.hypot(x - px, z - pz) * 60), [fx, fz] = i === 0 && t > 4.6 && t < 7.8 ? [-0.9, -0.4] : face[i]
          p.g.position.set(x, 0.03 + (i === 2 ? 0.07 * jump : i === 4 ? (dunk ? fly15 : 0.05 * hop(t, 5.1, 5.7)) : 0), z); p.g.rotation.y = Math.atan2(fx - x, fz - z)
          p.walk(t * 11 + i, i === 4 && hang > 0.1 ? 0.3 : 0.75 * run); p.armL.rotation.z = p.armR.rotation.z = 0
          if (i === has) p.armR.rotation.x = -0.75 - 0.35 * Math.cos(t * 14)
        })
        const shoot = dunk ? 0 : hold(t, 4.6, 4.95, 5.4, 5.9), guard = dunk ? 0 : hold(t, 4.4, 4.8, 5.7, 6.1), cheer = hold(t, 6, 6.2, 6.8, 7.1)
        for (const [i, k] of [[2, Math.max(shoot, cheer)], [4, guard], [1, cheer]] as const) { team[i].armL.rotation.x = lerp(team[i].armL.rotation.x, -2.7, k); team[i].armR.rotation.x = lerp(team[i].armR.rotation.x, -2.7, k) }
        for (const a of [team[4].armL, team[4].armR]) a.rotation.x = lerp(a.rotation.x, -2.2, hang)
        const high: [number, number, number] = [at[2][0] + 0.05, 0.3 + 0.07 * jump, at[2][1] + 0.03]
        ball.position.set(...(t < 2.4 ? hand(0) : t < 2.8 ? fly(hand(0, false), hand(1, false), 2.4, 2.8, 0.03) : t < 4.2 ? hand(1) : t < 4.6 ? fly(hand(1, false), hand(star, false), 4.2, 4.6, 0.03) : dunk && t < 5.35 ? hand(4) : dunk && t < 5.95 ? fly(hand(4, false), [at[4][0] + 0.09, 0.28 + fly15, -0.55], 5.35, 5.6, 0) : t < 5.25 ? fly(hand(2, false), high, 4.6, 5, 0) : t < 5.95 ? fly(high, HOOP, 5.25, 5.95, 0.09) : t < 6.2 ? fly(HOOP, [0.72, 0.056, -0.55], 5.95, 6.2, 0) : t < 6.5 ? fly([0.72, 0.056, -0.55], hand(3, false), 6.2, 6.5, 0.05) : t < 8.2 ? hand(3) : t < 8.7 ? fly(hand(3, false), hand(0, false), 8.2, 8.7, 0.04) : hand(0)))
      }) }
    // Churches: Paulus looks over Birkelunden, Sofienberg stands in its own park.
    const church = (x: number, z: number, turn: number, wall: string) => { const g = kit.group(root, x, 0, z); g.rotation.y = turn; kit.cut(g, wall, [[-0.45, 0], [0.45, 0], [0.45, 0.8], [0, 1.35], [-0.45, 0.8]], 1.5, 0, 0, -0.45); kit.box(g, wall, 0.5, 1.6, 0.5, 0, 0, 0.5); kit.cone(g, '#5f7f76', 0.36, 1.1, 0, 1.6, 0.5, 4).rotation.y = Math.PI / 4; kit.box(g, '#5a3a30', 0.2, 0.36, 0.04, 0, 0, 0.76); kit.box(g, kit.window, 0.14, 0.3, 0.04, 0, 0.75, 0.76); for (const s of [-1, 1]) for (const v of [-0.9, -0.5, -0.1]) kit.box(g, kit.window, 0.04, 0.4, 0.13, s * 0.45, 0.25, v) }
    church(-1.2, -8.9, Math.PI / 2, '#a5523c')
    church(-7.2, 9.7, -0.7, '#b0664a') // Jakob, on the west bank by the fairy-tale bridge
    { const g = kit.block(root, '#d9b06a', 3, 1.25, 1, 3.2, -12.35, { floors: 3, roof: '#6a5a58' }); kit.box(g, '#d9b06a', 0.9, 1.55, 1.1); kit.cut(g, '#6a5a58', [[-0.52, 0], [0.52, 0], [0, 0.3]], 1.15, 0, 1.55, 0); kit.disk(g, '#fff8e6', 0.14, 0.03, 0, 1.3, 0.55).rotation.x = Math.PI / 2; for (const x of [-0.25, 0, 0.25]) for (const y of [0.2, 0.6, 0.95]) kit.box(g, kit.window, 0.15, 0.22, 0.05, x, y, 0.55) } // Grünerløkka school
    // The library on Schous plass, small and proud, with its columns towards the square.
    { const g = kit.group(root, 5.45, 0, 6.95); g.rotation.y = -Math.PI / 2; kit.box(g, '#e6d3a6', 1.35, 0.8, 0.9, 0, 0.08, 0); kit.box(g, '#b9b2a6', 1.5, 0.1, 1.1); kit.box(g, '#6a5a58', 1.45, 0.06, 1, 0, 0.88, 0); kit.cut(g, '#fff4e2', [[-0.42, 0], [0.42, 0], [0, 0.24]], 0.2, 0, 0.86, 0.48); for (const x of [-0.33, -0.12, 0.12, 0.33]) kit.disk(g, '#fff4e2', 0.04, 0.76, x, 0.1, 0.52, 0.035, 10); kit.box(g, '#7a3f35', 0.17, 0.4, 0.04, 0, 0.1, 0.45); for (const x of [-0.52, 0.52]) kit.box(g, kit.window, 0.18, 0.42, 0.04, x, 0.28, 0.45); kit.sign(g, 'BIBLIOTEK', 0.11, 0, 0.8, 0.59, { bg: '#fff4e2' }) }
    // Green places by the river: Nedre Foss north of the silo, Grünerhagen south of it.
    kit.area(root, '#93c06c', [[-6.5, -3.5], [-5.2, -4], [-3.7, -4.1], [-3.8, -6.3], [-5, -6.1], [-7, -5]], { h: 0.035 })
    kit.area(root, '#93c06c', [[-5.7, 2.4], [-3.75, 2.4], [-3.75, 5.7], [-5.2, 5.6], [-5.6, 4]], { h: 0.052 })
    { const a = kit.path(root, '#cfc6b3', [[-8.5, -4.5], [-7.6, -4.2], [-6.6, -4]], 0.34, { y: 0.17 }).curve.getPoints(4); for (const s of [-1, 1]) kit.tube(root, '#5a626b', a.map((v): [number, number, number] => [v.x, 0.34, v.z + s * 0.16]), 0.02) } // the footbridge to Kuba park
    // Nedre Foss, the lowest waterfall in the river.
    { const g = kit.group(root, -6.95, 0.08, -1.6); g.rotation.y = -0.27; for (let i = 0; i < 3; i++) kit.box(g, i % 2 ? '#e6f5fa' : '#ffffff', 0.98, 0.05 + 0.03 * (2 - i), 0.12, 0, 0, -0.14 + i * 0.13); for (let i = 0; i < 9; i++) kit.ball(g, '#ffffff', 0.05 + 0.02 * (i % 3), -0.42 + i * 0.105, 0.03, 0.27 + 0.05 * (i % 2)) }
    kit.area(root, '#93c06c', [[3.6, -2.4], [8.9, -2.4], [8.6, 0.2], [7.7, 1.5], [3.6, 1.5]], { h: 0.04, soft: false }); kit.path(root, '#e4d6b6', [[3.7, -2.2], [5.6, -0.6], [7.4, 1.4]], 0.3, { y: 0.05 })
    church(7.5, -0.7, 0, '#c08a5a')
    for (const [x, z] of [[4.2, -0.2], [4.5, 1], [5.5, 0.6], [6.1, -1.9], [4.9, -1.6], [8.5, -1.9]]) kit.tree(root, x, z, 1.1)
    kit.area(root, '#93c06c', [[1.6, 6.3], [4.4, 6.3], [4.4, 7.6], [1.6, 7.6]], { h: 0.04, soft: false }); for (const [x, z] of [[1.9, 6.6], [1.9, 7.3], [4.1, 6.6]]) kit.tree(root, x, z, 0.95); kit.path(root, '#e4d6b6', [[1.7, 6.95], [3, 6.95], [4.6, 6.95]], 0.24, { y: 0.05 }) // Schous plass
    for (const [x, z] of [[0.06, 4.4], [1.64, 5.6], [0.06, 1.62], [1.64, -1.3], [0.06, -3.7], [1.64, -7.4]]) kit.lamp(root, x, z)
    // Trees along the river, clear of the bridges, the alley and the silo, and a few at the edges.
    const clear: [number, number, number][] = [[-3.9, 10, 3.1], [-8.8, 5.9, 2.1], [-6.2, 6.1, 1.2], [-5.5, -1.6, 2.1], [-9, 1.6, 2], [-1.2, 12.4, 1.6], [-5, -7.4, 1.6], [-5.15, -10.7, 1.7], [-3.2, 12.2, 1.2], [-7.6, -4.2, 0.9], [-4.9, -5.2, 0.9], [-7.2, 9.7, 1.2], [-7.3, 2.7, 0.8], [-8.4, 6.6, 0.8]]
    kit.forest(root, -5, 0, 14, 230, { kind: kit.tree, size: 0.95, seed: 2, skip: (x, z) => { const d = shore(x, z); return Math.hypot(x, z) > R - 0.6 || d < 0.75 || d > 1.35 || clear.some(([a, b, r]) => Math.hypot(x - a, z - b) < r) } })
    for (const [x, z] of [[-13.2, 1], [-12.6, -2.4], [-9.6, -6.4], [-12.2, 5], [-12.9, 3.6], [9.4, 9.8], [-9.8, -11], [-8.4, -7.4], [-8.5, -5.8], [-12.3, -5.5], [-12, -8.4], [11.6, 7.4], [10.8, 5.6], [12.6, 4.4], [13.6, 1.8], [10, 11.4], [10.7, -4], [-4.05, 2.7], [-4, 4.95], [4.2, -14.2], [1.7, -14.1], [6.3, -13.6], [7.8, -12.4], [7, -11.6], [9.1, -11.3], [-6.3, 13.8], [-5.1, 13.3]]) kit.tree(root, x, z, 1.05)
    // The tram has its own zero: the stop at Olaf Ryes plass.
    const rails = kit.group(root, TMG, 0, -1.2)
    const tram = kit.live(rails, 0, 0.03, 0); const along = kit.group(tram); along.rotation.y = -Math.PI / 2; for (const s of [-1, 1] as const) vehicles.railcar(kit, along, 'oslotram', { len: 0.98, h: 0.36, w: 0.36, y: 0.07, x: s * 0.52, nose: s, to: ['12 Majorstuen', '12 Kjelsås'] })
    kit.rod(tram, '#33394a', [0, 0.48, 0.3], [0, 0.72, 0.1], 0.012)
    sight('tram', tram, 0.75)

    // ---------- Olaf Ryes plass ----------
    const plass = kit.group(root, -1.15, 0, -1.2)
    kit.area(plass, '#93c06c', [[-1.8, -2], [1.5, -2], [1.5, 2.5], [-1.8, 2.5]], { h: 0.06, soft: false }); kit.path(plass, '#e4d6b6', [[-1.7, -1.9], [-0.15, 0.2], [1.4, 2.4]], 0.3, { y: 0.07 }); kit.path(plass, '#e4d6b6', [[1.4, -1.9], [-0.15, 0.2], [-1.7, 2.4]], 0.3, { y: 0.072 })
    kit.disk(plass, '#b9b2a6', 0.55, 0.15, -0.15, 0.04, 0.2); kit.disk(plass, water, 0.47, 0.17, -0.15, 0.04, 0.2); kit.disk(plass, '#b9b2a6', 0.07, 0.45, -0.15, 0.1, 0.2)
    for (const [x, z] of [[-1.4, -0.9], [-1.4, 0.6], [0.86, -0.8], [0.9, 0.75], [-1, -1.7], [0.5, -1.65]]) kit.tree(plass, x, z, 1.05, 0.04)
    const picnic = ['#d8573c', '#3b7ea1', '#e9b23b', '#8a5a9e', '#5b9a63', '#d98d6a'].map((c, i) => { const p = kit.person(plass, -1.1 + (i % 3) * 0.95, 0.06, -0.5 + Math.floor(i / 3) * 1.55, { coat: c, turn: i * 1.7, size: 0.9 }); if (i % 2) p.legL.rotation.x = p.legR.rotation.x = -1.4, p.g.position.y = -0.08; return p })

    // ---------- coffee ----------
    const cafe = kit.live(root, -4.05, 0, -2.75), cup = kit.live(cafe, 0, 1.12, 0.1)
    kit.box(cafe, '#3b4a48', 1.3, 0.9, 1.1); kit.box(cafe, '#24302e', 1.4, 0.08, 1.2, 0, 0.9, 0); kit.box(cafe, kit.window, 0.8, 0.45, 0.05, -0.15, 0.22, 0.54); kit.box(cafe, '#8a5a3a', 0.24, 0.6, 0.05, 0.45, 0, 0.54); kit.sign(cafe, 'KAFFE', 0.17, 0, 0.78, 0.56, { bg: '#24302e', ink: '#ffe9c8' })
    for (const x of [-0.45, 0.25]) { kit.disk(cafe, '#e9dcc0', 0.15, 0.03, x, 0.3, 1.05); kit.rod(cafe, '#4a3a34', [x, 0, 1.05], [x, 0.3, 1.05], 0.02); kit.person(cafe, x - 0.25, 0, 1.05, { coat: x < 0 ? '#c8553d' : '#4f7f9f', turn: Math.PI / 2, size: 0.95 }) }
    kit.lathe(cup, '#ffffff', [[0, 0], [0.2, 0.01], [0.32, 0.17], [0.35, 0.36], [0.32, 0.36], [0.29, 0.18], [0, 0.06]]); kit.ring(cup, '#ffffff', 0.12, 0.035, 0.38, 0.2, 0); kit.disk(cup, '#ffffff', 0.5, 0.04, 0, -0.04, 0)
    const crema = kit.live(cup, 0, 0.3, 0); kit.disk(crema, '#7a4526', 0.31, 0.03); const heart = kit.live(crema, 0, 0.035, 0); for (const s of [-1, 1]) kit.ball(heart, '#fff3dc', 0.075, s * 0.055, 0, -0.03, 0.012); const tip = kit.cone(heart, '#fff3dc', 0.115, 0.17, 0, 0, 0.0, 3); tip.rotation.x = Math.PI / 2; tip.scale.z = 0.09
    let steam = 0
    const mouth = () => cup.localToWorld(new T.Vector3(0, 0.4, 0))
    secret('coffee', cafe, {
      seconds: 6,
      cues: [[0.1, () => sound.hiss({ from: 2600, to: 4200, dur: 1.3, vol: 0.14 })], [1.5, () => sound.tune('72 76 79 83:2 81 79:2', { bpm: 280, voice: 'glass' })], ...[1.6, 2, 2.4, 2.8, 3.2].map((s): [number, () => void] => [s, () => sparks.burst(mouth(), { n: 12, colors: ['#7a4526', '#4a2c1e', '#fff3dc'], up: 2.2, speed: 0.9 })])],
      play(t) { const k = hold(t, 0.2, 1.3, 4.7, 5.7); cup.position.y = 1.02 + 0.5 * k; cup.scale.setScalar(1 + 0.75 * k); cup.rotation.y = k * 0.6 * Math.sin(t * 2); cup.rotation.z = 0.12 * k * Math.sin(t * 5); heart.scale.setScalar(1 + 0.5 * k * (1 + Math.sin(t * 6)) * 0.5) },
      idle(_, dt) { if ((steam += dt) > 0.55) { steam = 0; sparks.burst(mouth(), { n: 1, colors: ['#ffffff'], up: 0.55, speed: 0.06, gravity: -0.2, life: 1.4, size: 0.06 }) } },
      focus: 0.29, look: [0, 1.3, 0], photo: 2.8,
    })

    // ---------- the silo ----------
    const silo = kit.live(root, -5.5, 0, -1.55), party = ['#ff8fb4', '#ffd24a', '#7fd6c4', '#b98ae0', '#ff9a4a']
    silo.rotation.y = 1.85 // along the river, across from Vulkan
    const lids = Array.from({ length: 10 }, (_, i) => { const x = -1.2 + (i % 5) * 0.6, z = Math.floor(i / 5) * 0.6 - 0.3, h = 3.1; kit.disk(silo, i % 2 ? '#d3cec1' : '#dcd7ca', 0.31, h, x, 0, z, 0.31, 16); const lid = kit.live(silo, x, h, z); kit.disk(lid, '#b9b2a6', 0.33, 0.07); const p = kit.person(lid, 0, -0.35, 0, { coat: party[i % 5], hair: ['#6d4630', '#e0b04a', '#2b2024'][i % 3], size: 1 }); return { lid, p, x, z, h } })
    for (let i = 0; i < 5; i++) for (let f = 0; f < 6; f++) for (const z of [0.6, -0.6]) kit.box(silo, (i * 3 + f) % 4 ? kit.window : kit.windowOff, 0.16, 0.2, 0.05, -1.2 + i * 0.6, 0.35 + f * 0.45, z)
    kit.box(silo, '#c9c4b8', 0.9, 0.75, 0.8, -0.9, 3.1, 0)
    act('silo', silo, {
      seconds: 6.5,
      cues: [...Array.from({ length: 22 }, (_, i): [number, () => void] => [0.5 + i * 0.23, () => { sound.note(i % 2 ? 60 : 36, { voice: 'wood', dur: 0.09, vol: i % 2 ? 0.08 : 0.28 }); if (i % 4 === 0) sound.note([57, 60, 55, 62, 57, 64][(i / 4) % 6] + 12, { voice: 'brass', dur: 0.3, vol: 0.06 }) }]), ...[0.6, 2, 3.4].map((s, i): [number, () => void] => [s, () => sparks.burst(silo.localToWorld(new T.Vector3(-0.8 + i * 0.8, 3.6, 0)), { n: 34, colors: party, up: 2.6 })])],
      play(t) {
        lids.forEach(({ lid, p, h, x, z }, i) => {
          if (i % 5 < 2) { lid.position.y = h - 0.1; p.g.visible = false; return }
          const k = pop(part(t, 0.4 + (i % 4) * 0.12, 0.8 + (i % 4) * 0.12)) * (1 - ramp(t, 5.6, 6.2)), beat = Math.abs(Math.sin((t - 0.5) * (Math.PI / 0.46) + i))
          lid.position.set(x, h + k * 0.1 * beat, z)
          p.g.visible = k > 0.02; p.g.position.y = lerp(-0.4, 0.07, k)
          p.armL.rotation.z = -2.6 * k + 0.4 * Math.sin(t * 13 + i); p.armR.rotation.z = -p.armL.rotation.z; p.g.rotation.y = k * Math.sin(t * 3 + i)
        })
      },
      focus: 0.34, look: [0, 2.6, 0], photo: 2.6,
    })

    // ---------- the flea market ----------
    const lund = kit.group(root, -3.2, 0, -4.3) // Birkelunden, east of the tram line
    kit.area(lund, '#93c06c', [[4.8, -6], [8, -5.6], [7.6, -3.3], [4.9, -3.3]], { h: 0.05 }); kit.disk(lund, '#e9e2d3', 0.62, 0.14, 6.9, 0.04, -4.9, 0.62, 8); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; kit.rod(lund, '#ffffff', [6.9 + Math.cos(a) * 0.55, 0.15, -4.9 + Math.sin(a) * 0.55], [6.9 + Math.cos(a) * 0.55, 0.85, -4.9 + Math.sin(a) * 0.55], 0.025) } kit.cone(lund, '#5f7f76', 0.75, 0.45, 6.9, 0.85, -4.9, 8)
    const stall = kit.live(lund, 5.75, 0.05, -4.15); kit.area(stall, '#c8553d', [[-0.8, -0.4], [0.8, -0.4], [0.8, 0.45], [-0.8, 0.45]], { h: 0.015, soft: false })
    const junk = [0, 1, 2, 3, 4].map((i) => kit.live(stall, -0.62 + i * 0.31, 0.015, i % 2 ? 0.22 : -0.12))
    kit.box(junk[0], '#8a5a3a', 0.2, 0.03, 0.2, 0, 0.18, 0); kit.box(junk[0], '#8a5a3a', 0.2, 0.24, 0.03, 0, 0.2, -0.09); for (const [u, v] of [[-0.08, -0.08], [0.08, -0.08], [-0.08, 0.08], [0.08, 0.08]]) kit.rod(junk[0], '#8a5a3a', [u, 0, v], [u, 0.18, v], 0.014)
    kit.rod(junk[1], '#d9a53c', [0, 0, 0], [0, 0.25, 0], 0.015); kit.cone(junk[1], kit.glow('#ffd58a', '#f2c9a0'), 0.1, 0.13, 0, 0.23, 0)
    const gram = junk[2]; kit.box(gram, '#7a4f35', 0.24, 0.12, 0.24); const disc = kit.live(gram, 0, 0.12, 0); kit.disk(disc, '#1b1922', 0.1, 0.015); kit.box(disc, '#c8372d', 0.06, 0.02, 0.03); const hornG = kit.live(gram, 0.03, 0.16, -0.08); const bell = kit.lathe(hornG, '#e2b04a', [[0.015, 0], [0.03, 0.12], [0.07, 0.2], [0.15, 0.25]], 0, 0, 0); bell.rotation.x = 0.7; const inner = kit.lathe(hornG, '#a8762a', [[0.145, 0.249], [0.065, 0.2], [0, 0.18]], 0, 0, 0); inner.rotation.x = 0.7
    for (const u of [-0.03, 0.03]) { kit.box(junk[3], '#3f78b5', 0.035, 0.6, 0.012, u, 0, 0); junk[3].rotation.x = -0.2 }
    kit.ball(junk[4], '#4f8f8b', 0.08, 0, 0.08, 0, 0.09); kit.cone(junk[4], '#4f8f8b', 0.045, 0.1, 0, 0.14, 0)
    kit.person(lund, 5.2, 0.05, -4.75, { coat: '#6d4a7e', hat: '#e9b23b', turn: 0.4 }); kit.person(lund, 6.3, 0.05, -3.4, { coat: '#3b7ea1', turn: 2.7 })
    secret('market', stall, {
      seconds: 7, solo: true, // needs the same green as the band
      cues: [[0.2, () => sound.hiss({ from: 3000, to: 2500, dur: 0.6, vol: 0.07 })], [0.8, () => sound.tune('67:.67 69:.33 71:.67 74:.33 76:.67 74:.33 71 67:.67 69:.33 71:.67 69:.33 67:.67 64:.33 62 67:.67 71:.33 74:.67 79:2', { bpm: 165, voice: 'brass', vol: 0.07 })], ...[1.2, 2, 2.8, 3.6, 4.4, 5.2].map((s): [number, () => void] => [s, () => sparks.burst(gram.localToWorld(new T.Vector3(0.05, 0.4, 0.15)), { n: 5, colors: ['#ffd76a', '#ff8fa8', '#7fd6c4'], up: 1, speed: 0.6, gravity: 0.2, life: 1.6 })])],
      play(t) {
        const k = hold(t, 0.6, 1.1, 5.8, 6.6), beat = (t - 0.8) * 8.6
        disc.rotation.y = t * 9 * hold(t, 0.2, 0.8, 6, 6.8); hornG.scale.setScalar(1 + 0.25 * k * Math.abs(Math.sin(beat / 2)))
        junk.forEach((j, i) => { j.position.y = 0.015 + (i === 2 ? 0 : k * 0.24 * Math.abs(Math.sin(beat / 2 + i * 0.8))); j.rotation.y = i === 2 ? 0 : k * 0.9 * Math.sin(beat / 2 + i); j.rotation.z = i === 2 ? 0 : k * 0.3 * Math.sin(beat + i) })
      },
      idle(t) { disc.rotation.y = t * 0.4 },
      focus: 0.20, photo: 3,
    })

    // ---------- the bees ----------
    const hall = kit.live(root, -9, 0, 0.9)
    hall.rotation.y = 0.25
    kit.block(hall, '#a5523c', 2.1, 0.95, 1.5, 0, 0, { roof: '#5b5560', floors: 2 }); kit.sign(hall, 'MATHALLEN', 0.2, 0, 0.84, 0.79, { bg: '#24304a', ink: '#ffe9c8' })
    const hives = [-0.35, 0.35].map((x, i) => { const g = kit.live(hall, x, 1.04, -0.1); for (let k = 0; k < 3; k++) kit.disk(g, k % 2 ? '#e2a63c' : '#d3933a', 0.2 - k * 0.03, 0.26, 0, k * 0.24, 0, 0.23 - k * 0.04, 6).rotation.y = k * 0.3 + i; kit.disk(g, '#3b2a20', 0.045, 0.03, 0, 0.3, 0.17, 0.045, 6).rotation.x = Math.PI / 2; return g })
    const bees = Array.from({ length: 34 }, () => { const b = kit.live(hall); kit.ball(b, '#ffc928', 0.055, 0, 0, 0, 0.042, 0.042); kit.ring(b, '#2b2024', 0.038, 0.012).rotation.y = Math.PI / 2; for (const s of [-1, 1]) kit.ball(b, '#ffffff', 0.032, 0, 0.045, s * 0.03, 0.006, 0.022); return b })
    const hexagon = (i: number): [number, number] => { const row = [4, 5, 6, 7, 6, 5, 1]; let r = 0, k = i; while (k >= row[r]) k -= row[r++]; return [(k - (row[r] - 1) / 2) * 0.24, (3 - r) * 0.21] }
    const hum = (t: number, k: number) => bees.forEach((b, i) => {
      const a = t * (1.6 + dice(i) * 1.4) + i * 2.4, r = 0.35 + 0.35 * dice(i, 2), [hx, hy] = hexagon(i)
      b.visible = k > 0.03 || i < 7
      b.position.set(lerp(Math.cos(a) * r, hx, k), lerp(1.5 + 0.3 * Math.sin(a * 1.7 + i), 2.45 + hy + 0.03 * Math.sin(t * 9 + i), k), lerp(Math.sin(a) * r, 0.2, k))
      b.rotation.y = lerp(-a - Math.PI / 2, 0, k)
    })
    secret('bees', hall, {
      seconds: 7,
      cues: [[0.1, () => { sound.glide(170, 230, { dur: 2, type: 'sawtooth', vol: 0.05 }); sound.glide(173, 236, { dur: 2, type: 'sawtooth', vol: 0.05 }) }], [2, () => { sound.tune('76 79 83 88:2', { bpm: 300, voice: 'glass' }); sound.glide(230, 220, { dur: 3, type: 'sawtooth', vol: 0.04 }) }], [5, () => sound.glide(220, 120, { dur: 1.3, type: 'sawtooth', vol: 0.05 })]],
      play(t) { hum(t, hold(t, 0.3, 2, 5, 6.4)); hives.forEach((h, i) => (h.rotation.z = 0.08 * Math.sin(t * 18 + i) * hold(t, 0.05, 0.2, 1, 1.5))) },
      idle: (t) => hum(t, 0),
      focus: 0.29, look: [0, 1.6, 0], photo: 3.4,
    })

    // ---------- the chandelier ----------
    // The jazz club Blå and its alley are on the west bank, and the alley goes on over the river as a footbridge.
    const alley = kit.group(root, -8.75, 0, 5.8); alley.rotation.y = 0.12
    { const a = kit.path(root, '#a39b8e', [[-7.45, 6.5], [-6.2, 6.1], [-5, 5.75]], 0.42, { y: 0.17 }).curve.getPoints(5); for (const s of [-1, 1]) kit.tube(root, '#c8553d', a.map((v): [number, number, number] => [v.x, 0.36, v.z + s * 0.2]), 0.022); for (const v of a) for (const s of [-1, 1]) kit.rod(root, '#c8553d', [v.x, 0.05, v.z + s * 0.2], [v.x, 0.36, v.z + s * 0.2], 0.014) }
    for (const [x, c] of [[-1.2, '#7a6a78'], [0.8, '#5f7a80']] as const) { kit.box(alley, c, 0.7, 1.7, 1.3, x + 0.2, 0, 0); kit.box(alley, '#4a444c', 0.76, 0.08, 1.36, x + 0.2, 1.7, 0); ['#ff5f7f', '#ffd24a', '#4bc3b0', '#6f7fe0'].forEach((q, i) => kit.ball(alley, q, 0.2, x + 0.2 + (x < 0 ? 0.27 : -0.27), 0.35 + 0.25 * (i % 2), -0.45 + i * 0.3, 0.16, 0.17)) }
    kit.sign(alley, 'BLÅ', 0.26, 1, 1.2, 0.66, { bg: '#1f3f8f', ink: '#ffffff' })
    kit.rod(alley, '#33394a', [-0.7, 1.65, 0], [0.7, 1.65, 0], 0.012)
    const lamp = kit.live(alley, 0, 1.65, 0), bulb = kit.glow('#ffdf9a', '#f4ead2', 1.8)
    kit.rod(lamp, '#d9a53c', [0, 0, 0], [0, -0.5, 0], 0.018)
    for (const [r, y, n] of [[0.36, -0.42, 10], [0.22, -0.24, 6]]) { kit.ring(lamp, '#d9a53c', r, 0.016, 0, y, 0).rotation.x = Math.PI / 2; for (let i = 0; i < n; i++) { const a = (i / n) * TAU, x = Math.cos(a) * r, z = Math.sin(a) * r; kit.rod(lamp, '#fffaf0', [x, y, z], [x, y + 0.08, z], 0.014); kit.ball(lamp, bulb, 0.026, x, y + 0.1, z, 0.036); kit.ball(lamp, '#d8eef5', 0.02, x, y - 0.05, z, 0.035) } }
    kit.halo(lamp, '#ffc766', 2.8, 0, -0.3, 0, { strength: 0.6 })
    const pair = [['#c8372d', 0], ['#24304a', Math.PI]].map(([c, a], i) => { const p = kit.person(alley, 0, 0, 0, { coat: c as string, hair: i ? '#2b2024' : '#e0b04a', size: 1.05 }); if (!i) kit.cone(p.g, '#c8372d', 0.16, 0.27); return { p, a: a as number } })
    secret('chandelier', lamp, {
      seconds: 8, when: 'night', otherwise: 'Very elegant, very out of place, and switched off. Come back tonight.',
      cues: [[0.2, () => sound.tune('60 67 67 60 67 67 59 67 67 59 67 67 57 64 64 57 64 64 55 62 62 60:3', { bpm: 210, voice: 'wood', vol: 0.12 })], [0.2, () => sound.tune('76:3 74:2 72 71:3 67:3 72:3 71:2 69 67:3 72:3', { bpm: 210, voice: 'glass', vol: 0.1 })]],
      play(t) {
        const k = hold(t, 0.3, 1, 6.8, 0)
        lamp.rotation.set(0, t * 0.6 * k, 0.16 * k * Math.sin(t * 2.2))
        pair.forEach(({ p, a }) => { const s = a + t * 2.2; p.g.visible = k > 0.02; p.g.scale.setScalar(Math.max(0.01, 1.05 * k)); p.g.position.set(Math.cos(t * 0.8) * 0.12 + Math.cos(s) * 0.14, 0.03 * Math.abs(Math.sin(t * 6.6)), 0.05 + Math.sin(t * 0.8) * 0.28 + Math.sin(s) * 0.14); p.g.rotation.y = -s - Math.PI / 2; p.armL.rotation.set(-1.3, 0, 0); p.armR.rotation.set(-1.3, 0, 0) })
      },
      idle(t) { lamp.rotation.z = 0.05 * Math.sin(t * 1.1) },
      focus: 0.24, photo: 3.2,
    })

    // ---------- Edvard ----------
    const flat = kit.live(root, -3.47, 0.93, 0.55), sill = kit.live(flat)
    flat.rotation.y = Math.PI / 2
    kit.box(sill, '#fff8ec', 0.34, 0.38, 0.05, 0, -0.03, 0); kit.box(sill, '#3a2f3c', 0.27, 0.31, 0.06, 0, 0, 0.005)
    for (const s of [-1, 1]) kit.box(sill, '#f0742c', 0.07, 0.31, 0.03, s * 0.11, 0, 0.035)
    const boy = kit.live(sill, 0, -0.1, 0.05); kit.ball(boy, '#f0c09a', 0.05, 0, 0.17, 0); kit.ball(boy, '#a8562e', 0.053, 0, 0.19, -0.012, 0.045); kit.ball(boy, '#4f6f8f', 0.055, 0, 0.09, 0, 0.06); for (const s of [-1, 1]) kit.ball(boy, '#241d2b', 0.007, s * 0.018, 0.172, 0.047)
    const easel = kit.live(flat, 0, 0, 0.12), frame = kit.live(easel)
    kit.box(frame, '#d9a53c', 0.94, 0.74, 0.05); kit.box(frame, '#7a96b8', 0.84, 0.64, 0.06, 0, 0.05, 0)
    ;['#e8472e', '#f58a2e', '#ffc046'].forEach((c, i) => kit.tube(frame, c, [-0.38, -0.19, 0, 0.19, 0.38].map((x, k): [number, number, number] => [x, 0.58 - i * 0.08 + 0.03 * Math.sin(k * 2 + i), 0.035]), 0.035)); kit.rod(frame, '#6d4a35', [-0.4, 0.1, 0.04], [0.4, 0.34, 0.04], 0.03); kit.ball(frame, '#26283a', 0.08, 0.05, 0.14, 0.05, 0.12, 0.02); kit.ball(frame, '#ecdca8', 0.05, 0.05, 0.3, 0.06, 0.07, 0.02); for (const s of [-1, 1]) kit.ball(frame, '#26283a', 0.009, 0.05 + s * 0.017, 0.315, 0.08); kit.ball(frame, '#3b2430', 0.011, 0.05, 0.27, 0.08, 0.02, 0.005)
    secret('edvard', flat, {
      seconds: 6.5,
      cues: [[0.1, () => sound.tune('64 67', { bpm: 280, voice: 'wood' })], ...[0.7, 1, 1.3, 1.6, 1.9].map((s): [number, () => void] => [s, () => { sound.hiss({ from: 1800, to: 2600, dur: 0.16, vol: 0.08 }); sparks.burst(flat.localToWorld(new T.Vector3(0, 0.25, 0.3)), { n: 8, colors: ['#e8472e', '#f58a2e', '#ffc046', '#7a96b8'], up: 1.3 }) }]), [2.3, () => sound.tune('60 63 67 72:3', { bpm: 230, voice: 'organ', vol: 0.12 })]],
      play(t) { const k = hold(t, 2, 2.5, 5.4, 6.2); easel.visible = k > 0.01; easel.rotation.y = -1.15 * k; easel.position.set(-0.2 * k, 0.3, 0.18 + 0.75 * k); easel.scale.setScalar(Math.max(0.01, pop(Math.min(1, k)) * 1.25)); easel.rotation.z = 0.05 * Math.sin(t * 3); boy.position.y = -0.1 + 0.05 * Math.abs(Math.sin(t * 8)) * hold(t, 0.1, 0.4, 5.6, 6.2); boy.rotation.z = 0.2 * Math.sin(t * 8) * hold(t, 0.5, 0.7, 1.9, 2.1) },
      idle(t) { boy.position.y = -0.1 - 0.1 * Math.max(0, Math.sin(t * 0.6)) },
      focus: 0.20, look: [0, 0.6, 0.6], photo: 3.4,
    })

    // ---------- the chocolate factory ----------
    const yard = kit.group(root, 0.6, 0, -8.35), freia = kit.live(yard, 6.9, 0, -1.1)
    kit.block(freia, '#b8604a', 2.5, 1.3, 1.2, 0, 0, { roof: '#5b5560', floors: 3 }); kit.sign(freia, 'FREIA', 0.3, -0.35, 1.13, 0.63, { bg: '#7a1f2b', ink: '#ffe2a0' })
    kit.disk(freia, '#9c4f3c', 0.2, 1.5, 0.92, 1.3, -0.2, 0.14); kit.disk(freia, '#f3e6cc', 0.165, 0.14, 0.92, 2.6, -0.2, 0.16)
    kit.area(yard, '#d9cfb8', [[4.9, -0.45], [8.6, -0.45], [8.6, 1], [4.9, 1]], { h: 0.02, soft: false })
    for (const [x, z] of [[8.75, 0.3], [5.35, 2.1], [9.05, 2.75]]) kit.tree(yard, x, z, 0.95)
    // A chocolate bar the size of a garage door, one live group per bite.
    const slab = kit.live(freia, -0.35, 1.38, -0.25), squares = Array.from({ length: 12 }, (_, i) => { const q = kit.live(slab, -0.6 + (i % 4) * 0.4, 0.2 + Math.floor(i / 4) * 0.36, 0); kit.box(q, '#5a2f1c', 0.39, 0.35, 0.14, 0, -0.175, 0); kit.box(q, '#7a4526', 0.28, 0.24, 0.17, 0, -0.12, 0); return q })
    const smell = Array.from({ length: 16 }, (_, i) => { const g = kit.live(freia); kit.ball(g, i % 2 ? '#a5683f' : '#8a5230', 0.13, 0, 0, 0, 0.085, 0.1); return g })
    const scent = new T.CatmullRomCurve3([[0.92, 2.8, -0.2], [1.5, 3, 0.4], [1.2, 2.1, 1], [0.3, 1.5, 1.4], [-0.4, 1.1, 1.7], [-1.2, 0.8, 1.6]].map((v) => new T.Vector3(...v as [number, number, number])))
    const noses = [['#3b7ea1', '#6d4630', -0.95, 1.45, 1.15], ['#e9b23b', '#2b2024', -0.15, 1.65, 1.05], ['#5b9a63', '#e0b04a', 0.65, 1.45, 1.2]].map(([coat, hair, x, z, size]) => ({ p: kit.person(freia, x as number, 0.02, z as number, { coat: coat as string, hair: hair as string, size: size as number }), x: x as number, z: z as number, size: size as number }))
    let puff = 0
    const stack = () => freia.localToWorld(new T.Vector3(0.92, 2.8, -0.2))
    act('freia', freia, {
      seconds: 10,
      cues: [[0.1, () => sound.hiss({ from: 500, to: 1400, dur: 1.2, vol: 0.1 })], [1.9, () => sound.glide(300, 900, { dur: 1.6, vol: 0.06 })], [4.2, () => sound.tune('60 64 67 72:2', { bpm: 320, voice: 'brass', vol: 0.08 })], ...[4.9, 5.2, 5.5, 5.8, 6.1, 6.4, 6.7, 7].map((s, i): [number, () => void] => [s, () => { sound.hiss({ from: 2400, to: 900, dur: 0.1, vol: 0.16 }); sparks.burst(squares[11 - i].getWorldPosition(new T.Vector3()), { n: 9, colors: ['#5a2f1c', '#7a4526'], up: 1.2 }) }]), [9, () => sound.tune('48:1 45:2', { bpm: 260, voice: 'brass', vol: 0.09 })]],
      play(t) {
        smell.forEach((g, i) => {
          const k = hold(t, 0.1 + i * 0.1, 0.5 + i * 0.1, 3.4 + i * 0.03, 4.2 + i * 0.03), v = scent.getPoint(Math.min(1, ((i + 0.5) / 16) * (0.4 + 0.6 * ramp(t, 0.1, 2))))
          g.visible = k > 0.01; g.position.set(v.x, v.y + 0.07 * Math.sin(t * 4 + i * 0.8), v.z); g.scale.setScalar(Math.max(0.01, k * 1.25))
        })
        const up = pop(part(t, 4, 4.6)) * (1 - ramp(t, 7.5, 8))
        slab.visible = t > 4 && t < 8; slab.position.y = 1.38 - 1.3 * (1 - up)
        squares.forEach((q, i) => (q.visible = i < 4 || t < 4.9 + (11 - i) * 0.3))
        noses.forEach(({ p, x, z, size }, i) => {
          const go = ramp(t, 2 + i * 0.25, 3.9 + i * 0.25), back = ramp(t, 7.4, 8.4), away = go * (1 - back), air = hop(t, 2 + i * 0.25, 3.9 + i * 0.25), full = ramp(t, 5, 7) * (1 - ramp(t, 9.4, 9.9))
          p.g.position.set(lerp(x, -1 + i * 0.65, away), lerp(0.02, 1.4, away) + air * 0.9 + hop(t, 7.4, 8.4) * 0.5, lerp(z, 0.32, away))
          p.g.rotation.set(air * 0.95, lerp(0.35, Math.PI * 0.86, away), 0, 'YXZ')
          p.g.scale.set(size * (1 + 0.55 * full), size, size * (1 + 0.55 * full))
          p.head.rotation.x = -0.5 * hold(t, 0.8, 1.4, 2, 2.6) - 0.4 * air
          const munch = away > 0.95 && t > 4.6 ? 1 : 0
          p.armL.rotation.x = p.armR.rotation.x = air * 0.9 - munch * (2 + 0.5 * Math.sin(t * 16 + i)) - 0.9 * hold(t, 8.4, 8.7, 9.4, 9.8)
          p.legL.rotation.x = air * 0.4 * Math.sin(t * 9); p.legR.rotation.x = -p.legL.rotation.x
        })
      },
      idle(_, dt) { if ((puff += dt) > 0.4) { puff = 0; sparks.burst(stack(), { n: 2, colors: ['#8a5230', '#a5683f'], up: 0.7, speed: 0.12, gravity: -0.2, life: 1.8, size: 0.13 }) } },
      focus: 0.29, look: [-0.1, 1.2, 0.5], photo: 5.6,
    })

    // ---------- the fairy-tale bridge ----------
    // It crosses at a right angle to the river, Søndre gate to the north-east and Torggata to the south-west.
    const over = 0.81, bridge = kit.live(root, -3.86, 0, 10), bronze = '#8f6a3a'
    bridge.rotation.y = over
    kit.path(root, '#a8a095', [[-3, 9.1], [-2.4, 8.6], [-1.6, 8.4]], 0.6, { y: 0.06 })
    kit.box(bridge, '#b9b2a6', 2, 0.1, 1.15, 0, 0.17, 0); for (const s of [-1, 1]) { const slope = kit.box(bridge, '#b9b2a6', 0.5, 0.06, 1.15, s * 1.2, 0.12, 0); slope.rotation.z = -s * 0.42; kit.box(bridge, '#8f8a80', 2, 0.14, 0.07, 0, 0.27, s * 0.56) }
    const plinths: [number, number][] = [[0.95, 0.62], [-0.95, 0.62], [-0.95, -0.62], [0.95, -0.62]]
    for (const [x, z] of plinths) { kit.box(bridge, '#a39b8e', 0.42, 0.5, 0.36, x, 0, z); kit.box(bridge, '#c9c1b3', 0.5, 0.06, 0.44, x, 0.5, z) }
    const cast = (x: number, z: number, size: number) => kit.person(bridge, x, 0.56, z, { coat: bronze, trousers: bronze, skin: '#a57c48', hair: '#75552c', size })
    const freddy = cast(...plinths[0], 1.25), kari = cast(...plinths[1], 1.2), bow = kit.live(freddy.armR, 0.03, -0.15, 0.02)
    kit.ball(freddy.g, '#c98a3c', 0.07, -0.12, 0.33, 0.12, 0.03, 0.09); kit.rod(freddy.g, '#c98a3c', [-0.14, 0.33, 0.18], [-0.2, 0.33, 0.33], 0.013); kit.rod(bow, '#ffe9b0', [0, 0, -0.05], [-0.28, 0.06, 0.1], 0.01)
    kit.cone(kari.g, bronze, 0.17, 0.28, 0, 0.02, 0)
    const beast = (i: number) => kit.live(bridge, plinths[i][0], 0.56, plinths[i][1])
    const bear = beast(2), buck = beast(3)
    kit.ball(bear, '#a8895a', 0.25, 0, 0.27, 0, 0.17, 0.15); kit.ball(bear, '#a8895a', 0.115, 0.27, 0.38, 0); kit.ball(bear, '#a8895a', 0.06, 0.37, 0.35, 0); for (const s of [-1, 1]) { kit.ball(bear, '#a8895a', 0.035, 0.24, 0.49, s * 0.07); for (const x of [-0.15, 0.15]) kit.disk(bear, '#a8895a', 0.06, 0.2, x, 0, s * 0.08) } kit.disk(bear, '#ffd24a', 0.08, 0.07, 0.25, 0.48, 0, 0.1, 6)
    kit.ball(buck, bronze, 0.22, 0, 0.32, 0, 0.11, 0.1); kit.rod(buck, bronze, [0.17, 0.35, 0], [0.28, 0.52, 0], 0.045); kit.ball(buck, bronze, 0.07, 0.33, 0.55, 0, 0.05, 0.05); for (const s of [-1, 1]) { kit.tube(buck, '#b98f52', [[0.28, 0.58, s * 0.03], [0.2, 0.75, s * 0.12], [0.3, 0.9, s * 0.13]], 0.016); kit.rod(buck, '#b98f52', [0.21, 0.73, s * 0.11], [0.32, 0.76, s * 0.13], 0.013); for (const x of [-0.14, 0.14]) kit.rod(buck, bronze, [x, 0, s * 0.06], [x, 0.28, s * 0.05], 0.025) } kit.cone(buck, '#a57c48', 0.09, 0.24, -0.04, 0.4, 0); kit.ball(buck, '#a57c48', 0.075, -0.04, 0.68, 0); for (const s of [-1, 1]) kit.rod(buck, '#a57c48', [-0.04, 0.56, s * 0.05], [0.12, 0.66, s * 0.1], 0.022)
    const passers = [['#d8573c', '#2b2024'], ['#5fa8c9', '#e0b04a']].map(([coat, hair]) => kit.person(bridge, 0, 0.27, 0, { coat, hair, size: 1.15 }))
    // Kari and the bear jump down, dance on the bridge, and climb back up on each other's plinths by mistake.
    const troupe = [{ g: kari.g, home: 1, wrong: 2 }, { g: bear, home: 2, wrong: 1 }]
    secret('fiddle', bridge, {
      seconds: 9.5, solo: true, // needs the same bridge as the river
      cues: [[0.3, () => sound.tune('69 74 78 81:2 78 81 79 76 73 76:2 73 76 74 78 81 86:2 81 78 79 76 73 74:2 69:1 74 78 81:2 78 81 79 76 73 76:2 73 76 74 78 81 86:2', { bpm: 420, voice: 'brass', vol: 0.055 })], [6.1, () => sound.glide(1200, 300, { dur: 0.35, vol: 0.08, type: 'sawtooth' })], [6.8, () => { sound.note(38, { voice: 'wood', vol: 0.25 }); sound.note(43, { voice: 'wood', vol: 0.25, delay: 0.1 }) }], [7.7, () => sound.tune('72 71', { bpm: 200, voice: 'wood' })], [8.7, () => sound.note(43, { voice: 'wood', vol: 0.25 })], ...[1.6, 2.6, 3.6, 4.6, 5.6].map((s): [number, () => void] => [s, () => sparks.burst(freddy.g.getWorldPosition(new T.Vector3()).setY(1.4), { n: 6, colors: ['#ffd76a', '#ffe9b0'], up: 1.2, speed: 0.7, gravity: 0.2 })])],
      play(t) {
        const fid = hold(t, 0.1, 0.5, 5.9, 6.2), beat = t * 11
        freddy.armL.rotation.set(-1.45 * fid, 0, 0); freddy.armR.rotation.set(-1.3 * fid + 0.35 * fid * Math.sin(t * 19), 0, -0.5 * fid); freddy.head.rotation.z = 0.25 * fid; freddy.g.rotation.set(0, 0.35 * fid, 0.09 * fid * Math.sin(beat / 2)); freddy.g.position.y = 0.56 + 0.05 * fid * Math.abs(Math.sin(beat / 2))
        troupe.forEach(({ g, home, wrong }, i) => {
          const s = 1.2 + i * 0.25, a = ramp(t, s, s + 0.6), b = ramp(t, 6.2, 6.8), c = ramp(t, 8, 8.7), w = t * 1.7 + i * Math.PI
          const ring = [Math.cos(w) * 0.33 - 0.12, Math.sin(w) * 0.22 - 0.08], H = plinths[home], W = plinths[wrong], on = a * (1 - b)
          const mix = (k: 0 | 1) => lerp(lerp(lerp(H[k], ring[k], a), W[k], b), H[k], c)
          g.position.set(mix(0), lerp(0.56, 0.27, on) + 0.4 * (hop(t, s, s + 0.6) + hop(t, 6.2, 6.8)) + 0.6 * hop(t, 8, 8.7) + 0.14 * on * Math.abs(Math.sin(beat / 2 + i)), mix(1))
          g.rotation.set(0, on * Math.sin(t * 2.7 + i) * 1.6 + 0.7 * Math.sin((t - 7) * 9) * hold(t, 7, 7.1, 7.7, 7.9), 0.28 * on * Math.sin(beat / 2 + i))
          if (i) g.rotation.z += 0.5 * on * Math.max(0, Math.sin(beat / 4 + i))
        })
        const rear = hold(t, 1.4, 1.8, 6, 6.4); buck.position.y = 0.56 + 0.16 * rear * Math.abs(Math.sin(beat / 2)); buck.rotation.set(0, rear * 0.7 * Math.sin(t * 3), 0.45 * rear * Math.max(0, Math.sin(beat / 2)))
        kari.armL.rotation.z = -2.4 * hold(t, 1.4, 1.8, 6, 6.4); kari.armR.rotation.z = -kari.armL.rotation.z
        passers.forEach((p, i) => {
          const s = i ? -1 : 1, come = ramp(t, 0.4, 2), go = ramp(t, 7, 9.2), fun = hold(t, 2.2, 2.6, 6, 6.4), x = s * lerp(lerp(2.1, i ? 0.88 : 0.5, come), 2.1, go)
          p.g.visible = t > 0.4 && t < 9.2
          p.g.position.set(x, (Math.abs(x) > 1.35 ? 0.06 : 0.27) + 0.2 * fun * Math.abs(Math.sin(beat / 2 + i * 1.5)), i ? -0.12 : 0.34)
          p.g.rotation.y = t < 2.1 ? -s * Math.PI / 2 : fun > 0.02 ? 0.35 + s * 0.8 * Math.sin(beat / 3) : t > 7 ? s * Math.PI / 2 : 0
          p.walk(t * 10, 0.7 * Math.max(hold(t, 0.4, 0.5, 1.9, 2.1), ramp(t, 7, 7.2), fun))
          p.armL.rotation.z = -2.6 * fun; p.armR.rotation.z = 2.6 * fun
        })
      },
      focus: 0.20, look: [0, 0.9, 0], photo: 4.2,
    })

    // ---------- the brewery ----------
    const schous = kit.live(root, 2.75, 0, 8.7)
    kit.block(schous, '#c08a4a', 1.5, 1.25, 1.1, 0, 0, { roof: '#5b5560', floors: 3 }); kit.block(schous, '#b07a3e', 0.5, 2, 0.5, 0.52, 0.35, { roof: '#5b5560', floors: 4, bays: 1 }); kit.cone(schous, '#5f7f76', 0.4, 0.55, 0.52, 2.08, 0.35, 4).rotation.y = Math.PI / 4
    const face = kit.disk(schous, '#fff8e6', 0.18, 0.04, 0.5, 1.72, 0.6); face.rotation.x = Math.PI / 2; kit.rod(schous, '#2b2430', [0.5, 1.72, 0.66], [0.5, 1.84, 0.66], 0.014); kit.rod(schous, '#2b2430', [0.5, 1.72, 0.66], [0.58, 1.76, 0.66], 0.014)
    for (const x of [-0.7, 0.05]) kit.rod(schous, '#4a4450', [x, 1.25, 0.3], [x, 1.7, 0.3], 0.025)
    kit.sign(schous, 'SCHOUS', 0.3, -0.32, 1.62, 0.34, { bg: '#24304a', ink: '#ffd98a' })
    kit.box(schous, '#6f675c', 0.86, 0.1, 0.5, -0.2, 0, 0.8); kit.box(schous, '#17131a', 0.74, 0.02, 0.4, -0.2, 0.1, 0.8)
    const flaps = [-1, 1].map((s) => { const f = kit.live(schous, -0.2 + s * 0.38, 0.12, 0.8); kit.box(f, '#8a5a3a', 0.37, 0.04, 0.42, -s * 0.185, 0, 0); kit.box(f, '#33394a', 0.05, 0.05, 0.42, -s * 0.3, 0, 0); return f })
    const kegs = [0, 1, 2].map((i) => { const g = kit.live(schous), b = kit.live(g); kit.lathe(b, '#a8713c', [[0, -0.21], [0.15, -0.21], [0.2, 0], [0.15, 0.21], [0, 0.21]], 0, 0, 0, 14); for (const y of [-0.12, 0.12]) kit.disk(b, '#4a4450', 0.187, 0.035, 0, y - 0.017, 0, 0.187, 14); kit.disk(b, '#f3e2bd', 0.13, 0.015, 0, 0.205, 0); return { g, b, from: [[-0.35, 0.2, 1.35], [0.07, 0.2, 1.35], [-0.14, 0.54, 1.35]][i], to: [[-0.52, 0.26, 1.42], [0.36, 0.26, 1.42], [-0.08, 0.27, 1.7]][i], size: [1.2, 1.2, 1.35][i] } })
    const band = [['#c8372d', '#2b2024'], ['#2b2430', '#e0b04a'], ['#7fd6c4', '#a8562e']].map(([coat, hair]) => kit.person(schous, 0, 0, 0, { coat, hair, size: 1.2 }))
    const marks = [[-0.08, 1.28], [-0.62, 2.02], [0.5, 1.95]], [, guitar, singer] = band
    kit.ball(guitar.g, '#ffd24a', 0.09, 0.03, 0.24, 0.12, 0.07, 0.025); kit.rod(guitar.g, '#6d4a35', [-0.02, 0.26, 0.13], [-0.27, 0.38, 0.13], 0.016); kit.rod(singer.g, '#33394a', [0, 0, 0.17], [0, 0.38, 0.17], 0.01); kit.ball(singer.g, '#33394a', 0.028, 0, 0.4, 0.16)
    const riff = Array.from({ length: 14 }, (_, i): [number, () => void] => [3 + i * 0.3, () => { sound.note(i % 2 ? 62 : 36, { voice: 'wood', dur: 0.1, vol: i % 2 ? 0.12 : 0.32 }); if (i % 2) sound.hiss({ from: 3000, to: 2000, dur: 0.1, vol: 0.09 }); for (const n of [0, 7]) sound.note([45, 45, 48, 50, 45, 45, 52, 50, 45, 45, 48, 50, 52, 57][i] + n, { voice: 'brass', dur: 0.26, vol: 0.07 }) }])
    secret('barrels', schous, {
      seconds: 9.5,
      cues: [[0.4, () => sound.note(40, { voice: 'wood', vol: 0.35 })], ...[1.9, 2.2, 2.5].map((s): [number, () => void] => [s, () => sound.note(84, { voice: 'wood', dur: 0.08, vol: 0.12 })]), ...riff, ...[5.4, 6.6, 7.2].map((s): [number, () => void] => [s, () => { sound.hiss({ from: 900, to: 4000, dur: 0.7, vol: 0.14 }); kegs.forEach(({ g }) => sparks.burst(g.getWorldPosition(new T.Vector3()).add(new T.Vector3(0, 0.3, 0)), { n: 26, colors: ['#fffaf0', '#fff0cc', '#f0b84a'], up: 3.4, speed: 0.8, size: 0.09 })) }])],
      play(t) {
        const open = hold(t, 0.3, 0.6, 8.8, 9.3), set = ramp(t, 0.9, 1.9) * (1 - ramp(t, 8.1, 9.1)), rock = hold(t, 2.9, 3.1, 7.2, 7.5), beat = (t - 3) * (Math.PI / 0.3)
        flaps.forEach((f, i) => (f.rotation.z = (i ? -1 : 1) * 2 * open))
        kegs.forEach(({ g, b, from, to, size }, i) => {
          g.position.set(lerp(from[0], to[0], set), lerp(from[1], to[1], set) + 0.35 * (hop(t, 0.9, 1.9) + hop(t, 8.1, 9.1)), lerp(from[2], to[2], set)); g.scale.setScalar(lerp(1, size, set) * (1 + 0.07 * rock * Math.max(0, Math.sin(beat + i))))
          b.rotation.set(i === 2 ? Math.PI / 2 : (Math.PI / 2) * (1 - set), set * TAU, 0)
        })
        band.forEach((p, i) => {
          const s = 0.7 + i * 0.3, k = ramp(t, s, s + 0.9) * (1 - ramp(t, 7.7 + i * 0.2, 8.6 + i * 0.1)), [x, z] = marks[i]
          p.g.visible = k > 0.02; p.g.position.set(lerp(-0.2, x, ramp(k, 0.4, 1)), lerp(-0.6, i ? 0 : 0.12, ramp(k, 0, 0.6)) + 0.12 * rock * Math.abs(Math.sin(beat / 2 + i)), lerp(0.8, z, ramp(k, 0.4, 1)))
          p.g.rotation.y = 0.3; p.head.rotation.x = 0.4 * rock * Math.sin(beat)
        })
        const [drums] = band, tap = 0.9 * rock
        drums.armL.rotation.set(-1.5 * rock + tap * Math.sin(beat), 0, -0.5 * rock); drums.armR.rotation.set(-1.5 * rock - tap * Math.sin(beat), 0, 0.5 * rock)
        guitar.armL.rotation.set(-1.1 * rock, 0, -0.6 * rock); guitar.armR.rotation.set(-0.7 * rock + 0.5 * rock * Math.sin(beat), 0, -0.4 * rock); guitar.legR.rotation.x = -0.5 * rock
        singer.armR.rotation.z = 2.7 * rock; singer.armL.rotation.x = -1.5 * rock; singer.g.rotation.z = 0.16 * rock * Math.sin(beat / 2)
      },
      idle(t) { kegs[2].g.position.y = 0.54 + 0.05 * Math.max(0, Math.sin(t * 5)) * Math.max(0, Math.sin(t * 1.25)) },
      focus: 0.24, look: [-0.1, 0.7, 1.3], photo: 5.6,
    })

    // ---------- the tram, and the one who was nearly late ----------
    kit.rod(rails, '#33394a', [-0.76, 0, 0.1], [-0.76, 0.75, 0.1], 0.02); kit.sign(rails, 'TRIKK', 0.2, -0.76, 0.72, 0.13, { bg: '#24507a', ink: '#ffffff' })
    const doorway = kit.live(tram, -0.185, 0.1, 0.52); kit.box(doorway, '#1f2433', 0.02, 0.32, 0.3); kit.box(doorway, '#ffe9a8', 0.025, 0.03, 0.3, 0, 0.32, 0)
    const riders = [['#d8573c', '#2b2024'], ['#5b9a63', '#e0b04a'], ['#8a5a9e', '#6d4630']].map(([coat, hair]) => kit.person(tram, 0, 0, 0, { coat, hair, size: 1.25 }))
    const late = kit.person(tram, 0, 0, 0, { coat: '#ffc928', trousers: '#7a2f4a', hair: '#a8562e', size: 1.3 }), latte = kit.live(late.armR, 0.03, -0.16, 0.05)
    kit.disk(latte, '#ffffff', 0.04, 0.1, 0, -0.03, 0, 0.052, 10); kit.disk(latte, '#7a4526', 0.055, 0.025, 0, 0.07, 0, 0.05, 10)
    const north = -1 // the way it leaves, with the park beside it
    let phase = 0, from = 0, before = 0
    const ding = () => { sound.note(88, { voice: 'bell', vol: 0.12 }); sound.note(88, { voice: 'bell', vol: 0.12, delay: 0.16 }) }
    act('tram', tram, {
      seconds: 12.5,
      cues: [[0.1, ding], [2.4, () => sound.hiss({ from: 1800, to: 700, dur: 0.5, vol: 0.09 })], [2.6, ding], [6.2, ding], [6.5, () => sound.glide(90, 260, { dur: 3, vol: 0.05, type: 'sawtooth' })], ...[7, 7.6, 8.2, 8.8].map((s): [number, () => void] => [s, () => sparks.burst(latte.getWorldPosition(new T.Vector3()), { n: 6, colors: ['#7a4526', '#fff3dc'], up: 1.6, speed: 0.5 })]), [9.1, () => sound.glide(300, 900, { dur: 0.4 })], [9.9, () => sound.tune('67 72 76:2', { bpm: 300, voice: 'glass' })]],
      play(now) {
        if (now > 0 && before === 0) from = tram.position.z
        before = now
        if (now > 0) { tram.position.z = lerp(from, 0, ramp(now, 0, 2.6)) + north * 4.4 * ramp(now, 6.4, 13); phase = Math.PI - Math.asin(tram.position.z / 6.6) }
        const t = now - 2 // the rest starts when it has stopped
        doorway.visible = t > 1.2 && t < 4.3
        riders.forEach((p, i) => {
          const s = 1.5 + i * 0.7, k = part(t, s, s + 0.8)
          p.g.visible = now > 0 && t > -1.6 && k < 1; p.g.position.set(lerp(-0.62, -0.2, k), 0.1 * ramp(k, 0.6, 0.9), 0.52 + (i - 1) * 0.36 * (1 - ramp(k, 0, 0.7))); p.g.rotation.y = Math.PI / 2; p.walk(t * 11, k > 0 ? 0.6 : 0)
          p.g.scale.setScalar(1.25 * pop(part(t, -1.6, -1.2)) || 0.01)
        })
        // Runs beside the tram, takes off, and drinks the coffee on the roof after all.
        const near = ramp(t, 4.6, 7), leap = ramp(t, 7, 7.7), down = ramp(t, 9.8, 10.4), run = hold(t, 4.5, 4.7, 6.9, 7.1)
        late.g.visible = t > 4.4 && t < 10.4
        late.g.position.set(lerp(-0.5, 0, leap), leap * 0.49 + 0.6 * hop(t, 7, 7.7) - down * 0.75 + 0.05 * run * Math.abs(Math.sin(t * 13)), -north * lerp(lerp(2.4, 0.9, near), 0.35, leap)); late.g.rotation.y = lerp(Math.PI, 0.4, leap)
        late.walk(t * 13, 0.95 * run); late.g.rotation.x = 0
        const sip = hold(t, 8.2, 8.6, 9.5, 9.8); late.armR.rotation.x = run ? -1.5 : -2.1 * sip; late.armR.rotation.z = -0.35 * sip; late.armL.rotation.z = -2.5 * hold(t, 4.6, 4.8, 6.8, 7) * 0.7
        if (leap > 0.5) late.legL.rotation.x = late.legR.rotation.x = -1.35 * ramp(t, 7.7, 8); late.g.position.y -= 0.16 * hold(t, 7.7, 8, 9.8, 10.2)
      },
      idle(_, dt) { phase += dt * 0.17; tram.position.z = 6.6 * Math.sin(phase) },
      focus: 0.22, look: [0, 0.4, 0],
    })

    // ---------- Olaf Rye, and the one who flew further ----------
    const winter = kit.live(plass, -0.15, 0.06, 1.75), snow = kit.live(winter), track = [[-1.6, 1.05], [-1.35, 0.95], [-1, 0.55], [-0.75, 0.42], [-0.55, 0.46]]
    kit.area(snow, '#f3f8fb', [[-1.6, -0.75], [1.6, -0.75], [1.6, 0.7], [-1.6, 0.7]], { h: 0.05, soft: false }); kit.cut(snow, '#e4eef5', [[-1.62, 0], [-0.55, 0], [-0.55, 0.44], [-0.75, 0.4], [-1, 0.53], [-1.35, 0.93], [-1.62, 1.03]], 0.6)
    const troops = [0, 1, 2, 3, 4].map((i) => { const g = kit.live(winter, -0.25 + i * 0.36, 0.05, -0.45); kit.cone(g, '#2c5a8a', 0.13, 0.36, 0, 0.03, 0); kit.ball(g, '#f0c09a', 0.085, 0, 0.44, 0); for (const s of [-1, 1]) { kit.ball(g, '#241d2b', 0.012, s * 0.03, 0.45, 0.08); kit.rod(g, '#f4f1ea', [s * 0.03, 0.14, 0.12], [-s * 0.06, 0.34, 0.07], 0.014) } kit.disk(g, '#1f2433', 0.085, 0.17, 0, 0.49, 0, 0.08, 12); return g })
    const skier = (coat: string, hat: string | undefined, size: number) => { const g = kit.live(winter), p = kit.person(g, 0, 0.02, 0, { coat, trousers: hat ? coat : '#f4f1ea', hair: '#2b2024', hat, size, turn: Math.PI / 2 }), skis = [-1, 1].map((s) => { const k = kit.live(g, 0, 0, s * 0.05 * size); kit.box(k, hat ? '#ffe14a' : '#8a5a3a', 0.8 * size, 0.022, 0.05 * size, 0.06, 0, 0); return k }); return { g, p, skis } }
    const rye = skier('#c8372d', undefined, 1.35), ace = skier('#ff7a1f', '#3b7ea1', 1.9)
    kit.disk(rye.p.head, '#1f2433', 0.09, 0.18, 0, 0.12, -0.01, 0.085, 12)
    const boards = [['9.5 m', 0.75, 0.3], ['254.5 m', 0.3, 0.42]].map(([text, x, h]) => { const g = kit.live(winter, x as number, 0.05, 0.6); kit.rod(g, '#6d4a35', [0, 0, 0], [0, 0.5, 0], 0.022); kit.sign(g, text as string, h as number, 0, 0.58, 0.03); kit.box(g, '#6d4a35', (h as number) * 0.8, 0.02, 0.02, 0, 0.42, 0); return g })
    act('ryes', winter, {
      seconds: 10.5,
      cues: [[0.1, () => sound.hiss({ from: 700, to: 1500, dur: 1.2, vol: 0.09 })], [1.4, () => sound.tune('60:.5 60:.5 60 60:.5 60:.5 60', { bpm: 260, voice: 'wood', vol: 0.12 })], [2.3, () => sound.hiss({ from: 900, to: 2600, dur: 0.8, vol: 0.12 })], [4.1, () => { sound.note(40, { voice: 'wood', vol: 0.3 }); sparks.burst(winter.localToWorld(new T.Vector3(0.75, 0.1, 0)), { n: 24, colors: ['#ffffff', '#dbeaf2'], up: 1.6 }) }], [4.6, () => sound.tune('67 72 76 79:2', { bpm: 300, voice: 'brass', vol: 0.08 })], [6, () => sound.glide(1500, 400, { dur: 2.4, vol: 0.07 })], [8.2, () => sound.tune('76 72', { bpm: 180, voice: 'wood' })]],
      play(t) {
        const on = hold(t, 0.1, 1, 9.6, 10.3); winter.visible = t > 0; picnic.forEach((p, i) => { if (i > 2) p.g.visible = t === 0 })
        snow.position.y = -1.15 * (1 - on); snow.scale.y = 1
        const go = part(t, 2.3, 3.1) ** 1.5, fly = part(t, 3.1, 4.1), slide = ramp(t, 4.1, 4.7), run = go * (track.length - 1), i = Math.min(3, Math.floor(run)), [a, b] = [track[i], track[i + 1]]
        rye.g.visible = t > 0.9 && t < 9.9; rye.g.position.set(fly > 0 ? lerp(-0.55, 0.75, fly) + slide * 0.35 : lerp(a[0], b[0], run - i), fly > 0 ? lerp(0.46, 0.06, fly * fly) + 0.42 * 4 * fly * (1 - fly) * 0.6 : lerp(a[1], b[1], run - i) + 0.03 - 1.1 * (1 - ramp(t, 0.9, 1.3)), 0)
        rye.g.rotation.z = fly > 0 && fly < 1 ? 0.25 - 0.4 * fly : fly === 0 && go > 0 ? -0.55 * (1 - go) : 0; rye.p.legL.rotation.x = rye.p.legR.rotation.x = 0
        const cheer = hold(t, 4.5, 4.8, 5.7, 6); rye.p.armL.rotation.z = -2.6 * cheer - 1.3 * hop(t, 3, 4.2); rye.p.armR.rotation.z = -rye.p.armL.rotation.z
        const x = lerp(-9, 12, part(t, 6, 8.6)), seen = T.MathUtils.clamp((x - 0.6) * 0.8, -1.3, 1.3)
        ace.g.visible = t > 6 && t < 8.6; ace.g.position.set(x, 1.75 - 0.012 * x * x * 0.4, 0.1); ace.g.rotation.z = 0.12; ace.p.g.rotation.set(0.95, Math.PI / 2, 0, 'YXZ'); ace.skis.forEach((k, j) => (k.rotation.y = (j ? -1 : 1) * 0.2))
        ace.p.armL.rotation.x = ace.p.armR.rotation.x = 0.35
        const gaze = hold(t, 6, 6.3, 9.2, 9.6); rye.p.g.rotation.y = lerp(lerp(Math.PI / 2, 0.2, ramp(t, 4.3, 4.6)), Math.PI / 2 * Math.sign(seen || 1) * 0.9, gaze * (Math.abs(seen) / 1.3)); rye.p.head.rotation.x = -0.45 * gaze
        troops.forEach((g, j) => { g.visible = on > 0.4; g.scale.setScalar(Math.max(0.01, pop(part(on, 0.4, 1)))); g.position.y = 0.05 + 0.14 * cheer * Math.abs(Math.sin(t * 9 + j)); g.rotation.set(-0.3 * gaze, seen * gaze, 0) })
        boards.forEach((g, j) => { const k = j ? hold(t, 7.9, 8.3, 9.7, 10.1) : hold(t, 4.3, 4.7, 7.6, 7.9); g.visible = k > 0.01; g.scale.setScalar(Math.max(0.01, pop(k))); g.rotation.y = 0.35 })
      },
      focus: 0.25, look: [0, 0.8, 0],
    })

    // ---------- one room, then and now ----------
    const home = kit.live(root, 3.5, 0, 4.2), wall = '#e2a63c', paper = '#d9c3a0'
    // Upstairs, with the window at the back, somebody is making pancakes. Nobody counts it.
    { const { room } = flats(kit, home, wall, 0, 0, { w: 1.4, h: 0.95, d: 1.1, floors: 2, bays: 4, y: 1.05, turn: Math.PI, roof: '#6a5a58', floor: 1, view: 0.62, paper: kit.glow('#ffd9a0', '#f1e6c4') })
      kit.box(room, '#f4f1ea', 0.17, 0.13, 0.24, 0.17, 0, -0.14); kit.box(room, '#33394a', 0.14, 0.008, 0.2, 0.17, 0.13, -0.14); kit.box(room, '#2b2f36', 0.008, 0.07, 0.12, 0.083, 0.025, -0.14) // the stove
      kit.disk(room, '#c8372d', 0.035, 0.045, 0.19, 0.138, -0.2, 0.035, 12); kit.box(room, '#8a5f3e', 0.09, 0.1, 0.2, -0.24, 0, -0.14); kit.disk(room, '#ffffff', 0.04, 0.006, -0.24, 0.1, -0.12, 0.045, 14); for (let i = 0; i < 4; i++) kit.disk(room, '#e2a84f', 0.032, 0.007, -0.24, 0.107 + i * 0.008, -0.12, 0.032, 12)
      kit.halo(room, '#ffb85c', 0.7, 0, 0.26, -0.02, { strength: 0.35 })
      const cook = kit.person(room, 0, 0, -0.11, { coat: '#3f8f9a', trousers: '#3a4660', hair: '#4a3428', size: 0.52, turn: Math.PI / 2 }); kit.box(cook.g, '#fff8ec', 0.13, 0.18, 0.02, 0, 0.12, 0.092)
      const pan = kit.live(room), cake = kit.live(room); kit.disk(pan, '#2b2f36', 0.034, 0.012, 0, 0, 0, 0.042, 14); kit.rod(pan, '#2b2f36', [-0.035, 0.008, 0], [-0.095, 0.014, 0], 0.007); kit.disk(cake, '#e9b45c', 0.03, 0.007, 0, -0.003, 0, 0.03, 12)
      const steam = [0, 1, 2].map(() => { const s = kit.live(room); kit.ball(s, '#ffffff', 0.014); return s })
      every((t) => { const u = t % 5, toss = part(u, 2.6, 3.5), jerk = hold(u, 2.4, 2.6, 2.65, 2.9), catchIt = hold(u, 3.4, 3.5, 3.5, 3.75), py = 0.142 + 0.035 * jerk - 0.01 * catchIt
        pan.position.set(0.15, py, -0.09); pan.rotation.z = 0.25 * jerk; cake.position.set(0.15, py + 0.014 + 0.13 * hop(toss, 0, 1), -0.09); cake.rotation.z = toss * TAU * 0.5 * 3
        cook.armL.rotation.set(-1.15 - 0.3 * jerk, 0, 0.1); cook.armR.rotation.set(-1.15 - 0.3 * jerk, 0, -0.1); cook.head.rotation.x = 0.25 - 0.55 * hop(toss, 0, 1); cook.g.rotation.z = 0.03 * Math.sin(t * 2)
        steam.forEach((s, i) => { const k = (t * 0.35 + i / 3) % 1; s.position.set(0.19 + 0.012 * Math.sin(t * 2 + i * 2), 0.19 + 0.13 * k, -0.2); s.scale.setScalar(Math.max(0.01, Math.sin(k * Math.PI))) }) }) }
    kit.cut(home, wall, [[-0.25, 0], [0.25, 0], [0, 0.32]], 0.9, 0, 2, 0.1)
    for (const s of [-1, 1]) kit.box(home, wall, 0.06, 1.05, 1.1, s * 0.67, 0, 0)
    kit.box(home, paper, 1.3, 1.05, 0.06, 0, 0, -0.52); kit.box(home, '#a8764a', 1.3, 0.04, 1.06, 0, 0, 0)
    const front = kit.live(home, -0.7, 0, 0.55); kit.box(front, wall, 1.4, 1.05, 0.06, 0.7, 0, 0); kit.box(front, '#2f6b5a', 1.2, 0.05, 0.16, 0.7, 0.42, 0.06)
    for (const [x, y, w, h] of [[0.28, 0.58, 0.2, 0.27], [0.7, 0.58, 0.2, 0.27], [1.12, 0.58, 0.2, 0.27], [0.32, 0.12, 0.3, 0.24], [1.08, 0.12, 0.3, 0.24]]) { kit.box(front, '#fff4e2', w + 0.05, h + 0.05, 0.03, x, y - 0.025, 0.03); kit.box(front, kit.window, w, h, 0.05, x, y, 0.03) } kit.box(front, '#7a3f35', 0.2, 0.38, 0.05, 0.7, 0, 0.03)
    const old = kit.live(home), now = kit.live(home), line = kit.live(home)
    kit.box(old, '#8a5a3a', 0.42, 0.16, 0.7, 0.42, 0.04, -0.1); kit.box(old, '#e9dcc0', 0.38, 0.06, 0.66, 0.42, 0.2, -0.1); kit.box(old, '#33303a', 0.3, 0.42, 0.28, -0.46, 0.04, -0.32); kit.disk(old, '#33303a', 0.045, 0.6, -0.46, 0.45, -0.36); kit.ball(old, kit.lit('#ff9a3a'), 0.05, -0.46, 0.2, -0.17)
    kit.box(now, '#5fa8a0', 0.6, 0.2, 0.36, 0, 0.04, 0.05); kit.box(now, '#5fa8a0', 0.6, 0.42, 0.1, 0, 0.04, -0.1); kit.disk(now, '#f4f1ea', 0.09, 0.14, -0.5, 0.04, -0.2); for (let i = 0; i < 6; i++) kit.tube(now, '#4f9a55', [[-0.5, 0.16, -0.2], [-0.5 + 0.1 * Math.cos(i), 0.5, -0.2 + 0.1 * Math.sin(i)], [-0.5 + 0.22 * Math.cos(i), 0.45, -0.2 + 0.2 * Math.sin(i)]], 0.022); kit.box(now, '#ff8fb4', 0.36, 0.28, 0.03, 0.42, 0.6, -0.48)
    const owner = kit.person(now, 0, 0.1, 0.16, { coat: '#4a4f6a', hair: '#c98a3c', size: 1.35 }); kit.box(owner.g, '#d5dade', 0.17, 0.012, 0.12, 0, 0.2, 0.22); kit.box(owner.g, '#d5dade', 0.17, 0.12, 0.012, 0, 0.2, 0.28); const flatwhite = kit.live(now, 0.46, 0.04, 0.22); kit.disk(flatwhite, '#ffffff', 0.11, 0.17, 0, 0, 0, 0.14); kit.disk(flatwhite, '#8a5230', 0.12, 0.01, 0, 0.165, 0)
    const kin = [['#6d4a35', '#3a2a20', 1.3], ['#7a3f55', '#a8562e', 1.2], ['#4f6f8f', '#c9c4b8', 1.15], ['#5b7a4a', '#6d4630', 0.95], ['#b5713a', '#e0b04a', 0.88], ['#8a5a9e', '#6d4630', 0.78], ['#c8553d', '#e0b04a', 0.66]].map(([coat, hair, size], i) => ({ p: kit.person(home, 0, 0, 0, { coat: coat as string, hair: hair as string, size: size as number }), x: [-0.4, -0.12, 0.42, 0.18, -0.42, 0.45, 0.02][i], z: [-0.02, -0.25, -0.3, 0.12, 0.3, 0.1, 0.35][i], out: 0.52 - i * 0.29 }))
    kit.rod(line, '#8a6a4a', [0.66, 0, 0.72], [0.66, 1.12, 0.72], 0.022); kit.rod(line, '#8a6a4a', [-1.6, 0, 0.72], [-1.6, 1.12, 0.72], 0.022); kit.rod(line, '#f4f1ea', [-1.6, 1.08, 0.72], [0.66, 1.08, 0.72], 0.01)
    const wash = [['#f4f1ea', 0.3, 0.32], ['#8aa6c0', 0.2, 0.24], ['#d9a0a0', 0.24, 0.3], ['#f4f1ea', 0.16, 0.2], ['#c8553d', 0.22, 0.26], ['#f0d6a2', 0.3, 0.3]].map(([c, w, h], i) => { const g = kit.live(line, -1.35 + i * 0.36, 1.08, 0.72); kit.box(g, c as string, w as number, h as number, 0.015, 0, -(h as number), 0); return g })
    act('blocks', home, {
      seconds: 12,
      cues: [[0.3, () => sound.glide(220, 340, { dur: 0.6, type: 'sawtooth', vol: 0.03 })], ...kin.map((_, i): [number, () => void] => [1.7 + i * 0.4, () => sound.note(60 + [0, 2, 4, 5, 7, 9, 12][i], { voice: 'wood', dur: 0.2, vol: 0.14 })]), [7.4, () => sound.note(43, { voice: 'wood', vol: 0.3 })], [8.5, () => sound.tune('72 76 79:2', { bpm: 240, voice: 'glass', vol: 0.08 })], [11.4, () => sound.note(43, { voice: 'wood', vol: 0.25 })]],
      play(t) {
        const then = t < 7.9, open = then ? hold(t, 0.2, 1.1, 6.8, 7.4) : hold(t, 8.2, 8.8, 11, 11.5)
        front.rotation.y = -2.1 * open; old.visible = t > 0 && then; now.visible = !then; line.visible = t > 1.4 && t < 7
        line.scale.y = Math.max(0.01, pop(part(t, 1.4, 1.9)) * (1 - ramp(t, 6.5, 6.9))); wash.forEach((g, i) => (g.rotation.x = 0.2 * Math.sin(t * 3 + i)))
        kin.forEach(({ p, x, z, out }, i) => {
          const s = 1.5 + i * 0.4, k = ramp(t, s, s + 0.8) * (1 - ramp(t, 5.7 + (6 - i) * 0.08, 6.4 + (6 - i) * 0.08)), moving = k > 0.01 && k < 0.99, there = hold(t, 4.8, 5, 5.5, 5.7)
          p.g.visible = t > 0 && t < 7.6; p.g.position.set(lerp(x, out, ramp(k, 0.35, 1)), 0.04 * (1 - k) + 0.09 * there * Math.abs(Math.sin(t * 8 + i)), lerp(z, 0.98, ramp(k, 0, 0.6))); p.g.rotation.y = moving && t < 5 ? -0.9 : 0.35
          p.walk(t * 12, moving ? 0.7 : 0); p.armR.rotation.z = 2.6 * there; if (there) p.armR.rotation.x = 0
        })
        owner.legL.rotation.x = owner.legR.rotation.x = -1.4; owner.armL.rotation.x = -1 + 0.15 * Math.sin(t * 17); owner.armR.rotation.x = -1 - 0.15 * Math.sin(t * 17); owner.head.rotation.x = 0.25 - 0.4 * hold(t, 9.8, 10, 10.6, 10.9); flatwhite.scale.setScalar(1)
      },
      focus: 0.20, look: [-0.3, 0.95, 0.4],
    })

    // ---------- the river between west and east ----------
    // Two banks, two words for everything, one bridge. West is on the left.
    const banks = kit.live(root, -3.86 - Math.sin(over), 0, 10 - Math.cos(over)), DECK = 1
    banks.rotation.y = over
    const sun = kit.live(banks, 0.1, 0, -2.2); kit.ball(sun, kit.lit('#ffc933'), 0.36); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; kit.rod(sun, kit.lit('#ffc933'), [Math.cos(a) * 0.45, Math.sin(a) * 0.45, 0], [Math.cos(a) * 0.62, Math.sin(a) * 0.62, 0], 0.035) }
    const gent = kit.person(banks, 0, 0, 0, { coat: '#24242e', trousers: '#5b5966', hair: '#5a4030', size: 1.6 }), maid = kit.person(banks, 0, 0, 0, { coat: '#b8492f', trousers: '#4a3a34', hair: '#e0b04a', size: 1.5 })
    kit.box(gent.g, '#ffffff', 0.07, 0.12, 0.02, 0, 0.22, 0.085); kit.rod(gent.head, '#5a4030', [-0.045, 0.045, 0.085], [0.045, 0.045, 0.085], 0.014); kit.rod(gent.armL, '#8a5a3a', [-0.03, -0.14, 0.03], [-0.05, -0.31, 0.05], 0.013)
    kit.cone(maid.g, '#4f7f9f', 0.17, 0.28, 0, 0.03, 0); kit.box(maid.g, '#fffaf0', 0.13, 0.19, 0.02, 0, 0.08, 0.125).rotation.x = -0.45
    const topper = kit.live(banks); topper.scale.setScalar(1.6); kit.disk(topper, '#1b1922', 0.135, 0.018); kit.disk(topper, '#1b1922', 0.085, 0.17); kit.disk(topper, '#c8372d', 0.088, 0.035, 0, 0.018, 0)
    const board = (text: string, h: number, bg: string, ink: string) => { const g = kit.live(banks), w = h * (0.7 + text.length * 0.5); g.rotation.set(-0.45, 0.38, 0, 'YXZ'); kit.box(g, ink, w + 0.07, h + 0.07, 0.03, 0, -h / 2 - 0.035, -0.02); kit.sign(g, text, h, 0, 0, 0, { bg, ink }); return g }
    const says = { solen: board('SOLEN', 0.44, '#fff6df', '#24304a'), sola: board('SOLA', 0.44, '#ffe3d6', '#9a2f1c'), broen: board('BROEN', 0.44, '#fff6df', '#24304a'), brua: board('BRUA', 0.44, '#ffe3d6', '#9a2f1c'), hei: board('HEI!', 0.66, '#ffd24a', '#33251d') }
    const west = new T.CatmullRomCurve3([[-1.05, -1.6], [-1.45, -0.2], [-1.5, 0.85], [-0.85, DECK], [-0.27, DECK]].map(([x, z]) => new T.Vector3(x, 0, z))), east = new T.CatmullRomCurve3([[1, -1.6], [1.4, -0.2], [1.42, 0.85], [0.85, DECK], [0.27, DECK]].map(([x, z]) => new T.Vector3(x, 0, z)))
    const speak = (n: number, high: boolean) => { sound.note(n, { voice: high ? 'glass' : 'brass', dur: 0.16, vol: 0.09 }); sound.note(n + (high ? 5 : -3), { voice: high ? 'glass' : 'brass', dur: 0.28, vol: 0.09, delay: 0.17 }) }
    act('river', banks, {
      seconds: 11.5,
      cues: [
        [0.4, () => sound.glide(260, 780, { dur: 0.9, vol: 0.06 })], [1.5, () => speak(76, true)], [2.3, () => speak(52, false)], [3.1, () => speak(78, true)], [3.6, () => speak(54, false)],
        ...Array.from({ length: 9 }, (_, i): [number, () => void] => [4.5 + i * 0.25, () => sound.note(i % 2 ? 48 : 52, { voice: 'wood', dur: 0.08, vol: 0.12 })]),
        [7, () => speak(76, true)], [7.5, () => speak(52, false)],
        [8.7, () => { sound.tune('67:.5 72:.5 76:.5 79:1.5', { bpm: 230, voice: 'glass', vol: 0.1 }); sparks.burst(banks.localToWorld(new T.Vector3(0, 1.4, DECK)), { n: 26, colors: ['#ffd24a', '#b8492f', '#24304a'], up: 2 }) }],
        [9.3, () => sound.glide(500, 1100, { dur: 0.35, vol: 0.07 })],
      ],
      play(t) {
        banks.visible = t > 0
        const here = pop(part(t, 0, 0.4)) * (1 - ramp(t, 11, 11.4)), up = hold(t, 0.4, 1.4, 10.4, 11.3), go = ramp(t, 4.4, 6.8), walking = hold(t, 4.4, 4.6, 6.6, 6.8), met = hold(t, 8.5, 8.8, 10.8, 11.2)
        sun.visible = up > 0.01; sun.position.y = lerp(-0.5, 1.35, up); sun.rotation.z = t * 0.5
        const cast = [{ p: gent, road: west, side: -1, size: 1.6, talk: [[2.3, 3], [3.6, 4.2], [7.5, 8.3]] }, { p: maid, road: east, side: 1, size: 1.5, talk: [[1.5, 2.2], [3.1, 3.6], [7, 7.5]] }]
        for (const { p, road, side, size, talk } of cast) {
          const v = road.getPointAt(go), ahead = road.getTangentAt(go), say = Math.max(...talk.map(([a, b]) => hold(t, a, a + 0.12, b - 0.1, b + 0.1))), stare = -side * 1.05
          // The road, the slope and the deck of the bridge are at three heights.
          p.g.position.set(v.x, lerp(0.06, 0.27, ramp(-Math.abs(v.x), -1.4, -0.95) * ramp(v.z, 0.4, 0.9)) + 0.07 * Math.max(...talk.map(([a]) => hop(t, a, a + 0.3))) + 0.08 * met * Math.abs(Math.sin(t * 9)), v.z)
          p.g.scale.setScalar(Math.max(0.001, size * here))
          p.g.rotation.y = walking > 0.02 ? lerp(stare, Math.atan2(ahead.x, ahead.z), walking) : lerp(0.35, stare, ramp(t, 2.6, 3))
          p.walk(go * 24, 0.7 * walking)
          const wave = p === gent ? p.armR : p.armL
          if (!walking) { wave.rotation.x = -1.9 * say * (1 - met); wave.rotation.z = 0; const shake = p === gent ? p.armL : p.armR; shake.rotation.x = (-1.35 + 0.3 * Math.sin(t * 14)) * met }
          p.head.rotation.x = -0.2 * say
        }
        // His hat stays on for the arguing, and then changes sides.
        const crown = (p: typeof gent, size: number) => p.g.position.clone().add(new T.Vector3(0, (0.36 + 0.145) * size * here, 0)), swap = ramp(t, 9.3, 9.9)
        topper.position.lerpVectors(crown(gent, 1.6), crown(maid, 1.5), swap); topper.position.y += 0.5 * hop(t, 9.3, 9.9); topper.rotation.z = -TAU * swap; topper.scale.setScalar(Math.max(0.001, 1.6 * here))
        const show = (g: T.Object3D, on: number, x: number, y: number, z: number) => { g.visible = on > 0.02; g.scale.setScalar(Math.max(0.001, on)); g.position.set(x, y, z) }
        const bump = (a: number) => 1 + 0.25 * hop(t, a, a + 0.35), said = (a: number, b: number, c: number) => pop(part(t, a, a + 0.3)) * (1 - ramp(t, b, c))
        show(says.sola, said(1.5, 4.2, 4.5) * bump(3.1), 1.2, 1.3, -1.6); show(says.solen, said(2.3, 4.2, 4.5) * bump(3.6), -1.25, 1.45, -1.6)
        const clash = 0.1 * hold(t, 7.9, 8, 8.3, 8.5) * Math.sin(t * 40)
        show(says.brua, said(7, 8.4, 8.7), 0.72 + clash, 1.5, DECK); show(says.broen, said(7.5, 8.4, 8.7), -0.74 + clash, 1.5, DECK)
        show(says.hei, said(8.7, 10.8, 11.2), 0, 2.05 + 0.04 * Math.sin(t * 6), DECK)
      },
      focus: 0.22, look: [0, 0.95, -0.7],
    })

    // ---------- Mathallen: from iron to lunch ----------
    const floor = kit.live(root, -9.1, 0, 2.25)
    floor.rotation.y = 0.25
    const ladle = kit.live(floor, -0.75, 1.35, 0.1), brew = kit.lit('#ff8a2a'), pour = kit.live(floor, -0.4, 0.3, 0.1)
    kit.disk(ladle, '#4a4450', 0.2, 0.34, 0, 0, 0, 0.26, 14); kit.disk(ladle, brew, 0.23, 0.02, 0, 0.33, 0); kit.rod(ladle, '#33303a', [-0.26, 0.24, 0], [0, 0.72, 0], 0.02); kit.rod(ladle, '#33303a', [0.26, 0.24, 0], [0, 0.72, 0], 0.02); kit.halo(ladle, '#ff8a2a', 1.3, 0, 0.35, 0.1, { always: true, strength: 0.4 })
    kit.disk(pour, brew, 0.05, 1.2, 0, 0, 0, 0.035, 8)
    const span: [number, number][] = [...Array.from({ length: 11 }, (_, i): [number, number] => { const a = Math.PI - (i / 10) * Math.PI; return [Math.cos(a) * 0.85, Math.sin(a) * 0.4] }), ...Array.from({ length: 11 }, (_, i): [number, number] => { const a = (i / 10) * Math.PI; return [Math.cos(a) * 0.72, Math.sin(a) * 0.3] })]
    const hot = kit.live(floor, 0, 0.05, 0.15), cold = kit.live(floor, 0, 0.05, 0.15)
    for (const [g, c] of [[hot, brew], [cold, '#4b5260']] as const) for (const z of [-0.2, 0.2]) { kit.cut(g, c, span, 0.07, 0, 0, z); kit.box(g, c, 1.8, 0.05, 0.07, 0, 0.4, z); for (const x of [-0.6, -0.3, 0.3, 0.6]) kit.box(g, c, 0.035, 0.4 - Math.sqrt(1 - (x / 0.85) ** 2) * 0.4 + 0.04, 0.05, x, Math.sqrt(1 - (x / 0.85) ** 2) * 0.4 - 0.02, z) }
    const smith = kit.person(floor, -1.25, 0, 0.35, { coat: '#6d4a35', trousers: '#33303a', hair: '#2b2024', size: 1.25, turn: 0.9 }); kit.box(smith.g, '#a8764a', 0.15, 0.24, 0.02, 0, 0.1, 0.1)
    const spread = kit.live(floor, 0, 0.47, 0.15); kit.box(spread, '#c99a6a', 1.9, 0.05, 0.58)
    kit.disk(spread, '#ffd447', 0.15, 0.13, -0.72, 0.05, 0); kit.cut(spread, '#ffe9a0', [[0, 0], [0.16, 0.05], [0.13, 0.12]], 0.14, -0.7, 0.05, 0.08); kit.ball(spread, '#f58a6a', 0.2, -0.28, 0.11, 0, 0.07, 0.09); kit.cone(spread, '#f58a6a', 0.09, 0.12, -0.06, 0.1, 0, 4).rotation.z = Math.PI / 2; for (let i = 0; i < 3; i++) kit.ball(spread, '#b5713a', 0.13, 0.2 + i * 0.1, 0.1 + 0.05 * (i % 2), -0.1 + i * 0.09, 0.07, 0.07); kit.disk(spread, '#e9dcc0', 0.13, 0.04, 0.66, 0.05, 0.02, 0.16); for (let i = 0; i < 7; i++) kit.ball(spread, ['#e8402f', '#6fae4a', '#7a3f8f'][i % 3], 0.05, 0.66 + 0.09 * Math.cos(i), 0.12, 0.02 + 0.09 * Math.sin(i)); for (const x of [-0.5, 0.42]) { kit.disk(spread, '#f0b84a', 0.035, 0.12, x, 0.05, 0.2); kit.disk(spread, '#ffffff', 0.038, 0.03, x, 0.16, 0.2) }
    const eaters = [[-0.7, '#3b7ea1', '#e0b04a'], [-0.05, '#d9608a', '#2b2024'], [0.6, '#5b9a63', '#a8562e']].map(([x, coat, hair]) => ({ p: kit.person(floor, 0, 0, 0, { coat: coat as string, hair: hair as string, size: 1.2 }), x: x as number }))
    const era = kit.live(floor, 0.95, 0, 0.75); kit.rod(era, '#6d4a35', [0, 0, 0], [0, 0.5, 0], 0.022); const first = kit.live(era), later = kit.live(era); kit.sign(first, '1908', 0.28, 0, 0.62, 0.03, { bg: '#33303a', ink: '#ffb347' }); kit.sign(later, '2012', 0.28, 0, 0.62, 0.03)
    act('mathallen', floor, {
      seconds: 11,
      cues: [[0.3, () => sound.glide(90, 140, { dur: 1, type: 'sawtooth', vol: 0.05 })], [1.3, () => sound.hiss({ from: 700, to: 1800, dur: 1.8, vol: 0.16 })], ...[1.5, 1.9, 2.3, 2.7].map((s): [number, () => void] => [s, () => sparks.burst(floor.localToWorld(new T.Vector3(-0.4, 0.35, 0.2)), { n: 16, colors: ['#ffd24a', '#ff8a2a', '#fff3c4'], up: 2, speed: 1.1 })]), [4, () => { sound.hiss({ from: 4000, to: 800, dur: 1.2, vol: 0.16 }); sparks.burst(floor.localToWorld(new T.Vector3(0, 0.5, 0.2)), { n: 30, colors: ['#ffffff', '#dfe9ee'], up: 1.6, gravity: -0.3 }) }], ...[4.7, 5.1].map((s): [number, () => void] => [s, () => sound.note(84, { voice: 'bell', vol: 0.14 })]), [6, () => { sound.tune('60 64 67 72:2', { bpm: 320, voice: 'wood' }) }], [8.2, () => sound.tune('72 76 79 76 81 79:2', { bpm: 300, voice: 'glass', vol: 0.1 })]],
      play(t) {
        const old = 1 - ramp(t, 5.3, 5.8), bye = 1 - ramp(t, 10.2, 10.8), tip = hold(t, 1.2, 1.6, 2.9, 3.3), glow = ramp(t, 1.5, 2.9) * (1 - ramp(t, 3.9, 4.6)), here = part(t, 0.1, 0.5)
        ladle.visible = t > 0.1 && t < 4.6; ladle.position.y = 1.35 + 1.4 * (1 - ramp(t, 0.1, 1)) + 1.6 * ramp(t, 3.4, 4.5); ladle.rotation.z = -1.05 * tip; ladle.scale.setScalar(Math.max(0.01, Math.min(1, here * 2) * (1 - part(t, 4.2, 4.6))))
        pour.visible = tip > 0.6; pour.scale.set(1, 1, 1)
        hot.visible = glow > 0.02; hot.scale.set(Math.max(0.02, t < 3 ? ramp(t, 1.5, 2.9) : 1), 1, 1); cold.visible = t > 3.9 && bye > 0.02; cold.scale.set(0.995, Math.max(0.01, 0.99 * bye), 0.98)
        smith.g.visible = t > 0.1 && old > 0.02; smith.g.scale.setScalar(1.25 * Math.max(0.01, Math.min(pop(here), old))); smith.armR.rotation.x = -1.6 * tip - 1.5 * (hop(t, 4.55, 4.85) + hop(t, 4.95, 5.25)); smith.armL.rotation.x = -1.6 * tip
        const laid = pop(part(t, 5.8, 6.3)) * bye; spread.visible = t > 5.8 && laid > 0.02; spread.scale.setScalar(Math.max(0.01, laid)); spread.position.y = 0.47 + 0.6 * (1 - ramp(t, 5.8, 6.3))
        eaters.forEach(({ p, x }, i) => { const k = part(t, 6.2 + i * 0.25, 7.2 + i * 0.25), chew = hold(t, 7.8, 8, 9.8, 10.1); p.g.visible = t > 6.2 + i * 0.25 && bye > 0.02; p.g.scale.setScalar(1.2 * Math.max(0.01, bye)); p.g.position.set(lerp(x + 1.2, x, k), 0.03 * Math.abs(Math.sin(t * 7 + i)) * chew, -0.29); p.g.rotation.y = k < 1 ? -Math.PI / 2 : 0.15; p.walk(t * 11, k < 1 ? 0.6 : 0); if (k >= 1) { p.armR.rotation.x = -(1.6 + 0.8 * Math.sin(t * 7 + i * 2)) * chew; p.armL.rotation.x = -1.1 * chew } })
        era.visible = t > 0.1 && bye > 0.02; era.scale.setScalar(Math.max(0.01, pop(here) * bye)); first.visible = t < 5.6; later.visible = !first.visible
      },
      focus: 0.27, look: [0, 0.75, 0.2],
    })

    // ---------- Birkelunden: the band and the banners ----------
    const stand = kit.live(root, 3.7, 0.14, -9.2), tunics = ['#24304a', '#2f4a6a', '#24304a', '#2f4a6a']
    const band2 = tunics.map((coat, i) => { const p = kit.person(stand, 0, 0, 0, { coat, trousers: coat, hair: ['#6d4630', '#2b2024', '#e0b04a', '#a8562e'][i], size: 0.95 }); kit.disk(p.head, '#24304a', 0.095, 0.05, 0, 0.125, 0); kit.box(p.head, '#17131a', 0.12, 0.012, 0.07, 0, 0.125, 0.085); const horn = kit.live(p.g, 0, 0.3, 0.12); if (i === 3) { kit.disk(horn, '#f4e6c8', 0.17, 0.12, 0, -0.1, 0.06).rotation.x = Math.PI / 2; kit.ring(horn, '#c8372d', 0.17, 0.018, 0, -0.1, 0.18) } else { kit.rod(horn, '#e2b04a', [0, 0.06, -0.03], [0, 0.02, 0.2], 0.018); const flare = kit.cone(horn, '#e2b04a', 0.085, 0.13, 0, 0.02, 0.3, 12); flare.rotation.x = -Math.PI / 2; kit.ring(horn, '#e2b04a', 0.05, 0.013, 0, 0, 0.08).rotation.y = Math.PI / 2 } return { p, horn } })
    const march = Array.from({ length: 8 }, (_, i) => { const p = kit.person(stand, 0, 0, 0, { coat: ['#6d4a35', '#4f6f8f', '#7a3f55', '#5b7a4a'][i % 4], trousers: '#3a3436', hair: ['#6d4630', '#2b2024', '#e0b04a'][i % 3], size: 1 }); if (i % 2) kit.disk(p.head, '#5a4a3a', 0.1, 0.04, 0, 0.12, 0.01); if (i % 4 === 0) { const f = kit.live(p.g, 0.12, 0.3, 0.05); kit.rod(f, '#8a5a3a', [0, -0.05, 0], [0, 0.72, 0], 0.014); kit.box(f, '#c8202f', 0.42, 0.3, 0.015, 0.22, 0.4, 0); kit.box(f, '#ffd24a', 0.3, 0.02, 0.02, 0.22, 0.6, 0); kit.ball(f, '#ffd24a', 0.05, 0.22, 0.52, 0.01, 0.05, 0.012) } return p })
    act('birkelunden', stand, {
      seconds: 10,
      cues: [[0.4, () => sound.tune('67:.5 67:.5 72:1.5 71:.5 72:.5 74:.5 76:2 72:1 74:1.5 74:.5 76:.5 74:.5 72:2 67:1 72:1.5 74:.5 76:.5 77:.5 79:2 76:1 77:1 74:1 72:3', { bpm: 170, voice: 'brass', vol: 0.09 })], ...Array.from({ length: 20 }, (_, i): [number, () => void] => [0.5 + i * 0.42, () => { sound.note(i % 2 ? 43 : 36, { voice: 'wood', dur: 0.12, vol: 0.22 }) }]), [8.8, () => sparks.burst(stand.localToWorld(new T.Vector3(0, 1.3, 0)), { n: 30, colors: ['#e2b04a', '#c8202f', '#ffffff'], up: 2 })]],
      play(t) {
        const k = hold(t, 0.1, 0.6, 9.2, 9.8), beat = t * (Math.PI / 0.42)
        band2.forEach(({ p, horn }, i) => { const a = -0.35 + (i - 1.5) * 0.8; p.g.visible = k > 0.02; p.g.scale.setScalar(0.95 * Math.max(0.01, pop(k))); p.g.position.set(Math.sin(a) * 0.33, 0.03 * Math.abs(Math.sin(beat)), Math.cos(a) * 0.3 - 0.05); p.g.rotation.y = a; p.armL.rotation.x = p.armR.rotation.x = -1.35 + (i === 3 ? 0.4 * Math.sin(beat) : 0); horn.rotation.x = -0.15 * Math.sin(beat / 2 + i) })
        // Twice round the bandstand, banners first.
        march.forEach((p, i) => { const a = -t * 0.75 + i * 0.42 + 2.2, on = k * part(t, 0.3 + i * 0.1, 0.7 + i * 0.1); p.g.visible = on > 0.02; p.g.scale.setScalar(Math.max(0.01, on)); p.g.position.set(Math.cos(a) * 0.95, -0.09 + 0.03 * Math.abs(Math.sin(beat / 2)), Math.sin(a) * 0.95); p.g.rotation.y = -a + Math.PI; p.walk(beat / 2 + i * Math.PI, 0.6) })
      },
      focus: 0.23, look: [0, 0.6, 0],
    })

    // ---------- the bridge that asks you not to march ----------
    kit.path(root, '#d8cbb0', [[-3.8, -10], [-3.3, -9.8], [-2.9, -9.8]], 0.3, { y: 0.05 }); kit.path(root, '#d8cbb0', [[-6.5, -11.4], [-7.6, -11.3], [-8.6, -10.4], [-9.4, -8.6], [-9.85, -5], [-9.85, -3.6]], 0.28, { y: 0.05 }); kit.path(root, '#d8cbb0', [[-9.9, -3.7], [-9.2, -4.1], [-8.4, -4.5]], 0.28, { y: 0.052 })
    const chainway = kit.live(root, -5.15, 0, -10.7), sway = kit.live(chainway, 0, 0.24, 0), iron = '#3f4a52'
    chainway.rotation.y = -0.48
    kit.box(sway, '#a8835a', 2, 0.05, 0.5); for (let i = 0; i < 10; i++) kit.box(sway, '#8f6c48', 0.03, 0.055, 0.5, -0.9 + i * 0.2, 0, 0)
    for (const s of [-1, 1]) { const u = s * 1.02; for (const z of [-0.3, 0.3]) { kit.box(chainway, '#d9d2c2', 0.15, 0.95, 0.13, u, 0, z); kit.cone(chainway, '#d9d2c2', 0.12, 0.14, u, 0.95, z, 4) } kit.box(chainway, '#d9d2c2', 0.13, 0.12, 0.7, u, 0.76, 0); const slope = kit.box(chainway, '#b9b2a6', 0.5, 0.05, 0.5, s * 1.28, 0.12, 0); slope.rotation.z = -s * 0.42; for (const z of [-0.3, 0.3]) kit.rod(chainway, iron, [u, 0.88, z], [s * 1.55, 0.05, z], 0.018) }
    for (const z of [-0.28, 0.28]) { const line = Array.from({ length: 9 }, (_, i): [number, number, number] => { const u = -1 + i * 0.25; return [u, 0.12 + 0.5 * u * u, z] }); kit.tube(sway, iron, line, 0.02); for (const [u, y] of line.slice(1, -1)) kit.rod(sway, iron, [u, 0.03, z], [u, y, z], 0.01) }
    const troop = Array.from({ length: 5 }, (_, i) => { const p = kit.person(chainway, 0, 0, 0, { coat: '#2c5a8a', trousers: '#e9e4d8', hair: '#6d4630', size: 1.05 }); kit.disk(p.head, '#1f2433', 0.085, 0.15, 0, 0.11, 0, 0.075, 12); kit.box(p.g, '#ffffff', 0.03, 0.23, 0.02, 0, 0.12, 0.1).rotation.z = 0.6; if (!i) kit.ball(p.head, '#e8402f', 0.035, 0, 0.29, 0); return p })
    const plate = kit.live(chainway, 0, 1.15, 0); plate.rotation.y = 0.48 - 0.9; kit.box(plate, iron, 1.5, 0.52, 0.04, 0, 0, -0.03); kit.sign(plate, '100 MEN: YES', 0.2, 0, 0.37, 0, { bg: '#3f4a52', ink: '#fff3c8' }); kit.sign(plate, 'MARCHING: NO', 0.2, 0, 0.14, 0, { bg: '#3f4a52', ink: '#ffb0a0' })
    const step = (t: number) => sound.note(t % 2 ? 45 : 41, { voice: 'wood', dur: 0.1, vol: 0.2 })
    secret('march', chainway, {
      seconds: 10.5,
      cues: [...Array.from({ length: 8 }, (_, i): [number, () => void] => [0.6 + i * 0.35, () => step(i)]), [2.2, () => sound.glide(200, 120, { dur: 0.5, type: 'sawtooth', vol: 0.05 })], [3, () => sound.glide(230, 90, { dur: 0.8, type: 'sawtooth', vol: 0.07 })], [3.5, () => { sound.tune('79 72', { bpm: 260, voice: 'brass', vol: 0.1 }); sparks.burst(chainway.localToWorld(new T.Vector3(0, 0.1, 0.2)), { n: 24, colors: ['#a8dbe2', '#ffffff'], up: 1.4 }) }], [4.4, () => sound.note(84, { voice: 'glass' })], ...[6, 6.17, 6.5, 6.57, 6.9, 7.15, 7.2, 7.6, 7.75, 8.1].map((s, i): [number, () => void] => [s, () => step(i)]), [8.6, () => sound.tune('72 76 74 79:2', { bpm: 280, voice: 'wood', vol: 0.12 })]],
      play(t) {
        const drill = hold(t, 0.5, 0.8, 3.3, 3.6), swing = ramp(t, 1.4, 3.3) * (1 - ramp(t, 3.5, 5)), go = 0.55 * ramp(t, 0.3, 3.4) + 0.45 * ramp(t, 5.7, 8.7), calm = hold(t, 5.7, 5.9, 9, 9.4), w = t * (TAU / 0.7)
        sway.position.y = 0.24 + 0.09 * swing * Math.sin(w); sway.rotation.x = 0.16 * swing * Math.sin(w / 2 + 1); sway.rotation.z = 0.05 * swing * Math.sin(w / 2)
        troop.forEach((p, i) => {
          const x = -1.7 - i * 0.3 + go * 4.75, off = Math.max(0, Math.abs(x) - 1.05), edge = Math.min(1, (1.75 - Math.abs(x)) * 5)
          p.g.visible = t > 0.2 && t < 9.9 && edge > 0.02; p.g.scale.setScalar(1.05 * Math.max(0.01, edge)); p.g.position.set(x, Math.max(0.06, 0.3 - off * 0.45) + (off ? 0 : 0.09 * swing * Math.sin(w)) + 0.1 * calm * (i % 2) * Math.abs(Math.sin(t * 5 + i * 2)), 0.12 * calm * Math.sin(i * 2.4))
          p.g.rotation.y = Math.PI / 2 + (calm ? 0.8 * calm * Math.sin(t * 2.2 + i * 2.1) : 0)
          if (calm) p.walk(t * (6 + 1.7 * i) + i * 2, 0.8 * calm); else { p.walk(w / 2, 1.05 * drill); const scared = hold(t, 3.4, 3.6, 5, 5.4); p.armL.rotation.z = -2 * scared; p.armR.rotation.z = 2 * scared } if (calm) p.armL.rotation.z = p.armR.rotation.z = 0
        })
        const k = pop(part(t, 4.2, 4.7)) * (1 - ramp(t, 9.5, 10.1)); plate.visible = t > 4.2 && k > 0.02; plate.scale.setScalar(Math.max(0.01, k))
      },
      walk: [[0, -75, 30, 0.75]], focus: 0.23, look: [0, 0.75, 0], photo: 4.9,
    })

    // ---------- an ordinary Saturday ----------
    /** Somebody who stays put, as one piece. Faces +z; `sit` puts them on the grass. */
    const coats = ['#d8573c', '#3b7ea1', '#e9b23b', '#8a5a9e', '#5b9a63', '#f1ece0', '#d9608a', '#24304a'], locks = ['#6d4630', '#e0b04a', '#2b2024', '#a8562e']
    const folk = (i: number, x: number, z: number, turn: number, sit = false) => {
      const g = kit.group(root, x, sit ? -0.08 : 0.03, z); g.rotation.y = turn; g.scale.setScalar(1.05)
      for (const s of [-1, 1]) { sit ? kit.box(g, '#3a4660', 0.065, 0.075, 0.22, s * 0.05, 0.13, 0.1) : kit.box(g, '#3a4660', 0.065, 0.18, 0.08, s * 0.045, 0, 0); kit.rod(g, coats[i % 8], [s * 0.085, 0.32, 0], [s * 0.12, 0.19, 0.05], 0.028); kit.ball(g, '#241d2b', 0.011, s * 0.032, 0.435, 0.084) }
      kit.lathe(g, coats[i % 8], [[0, 0], [0.105, 0], [0.1, 0.09], [0.075, 0.19], [0, 0.22]], 0, 0.14, 0, 10); kit.ball(g, ['#f0c09a', '#e8b48c', '#8a5a3c'][i % 3], 0.085, 0, 0.43, 0); kit.ball(g, locks[i % 4], 0.09, 0, 0.455, -0.02, 0.075)
    }
    for (const [i, [x, z, a]] of ([[-5.15, 3, 0.6], [-4.75, 3.2, -0.9], [-4.6, 4.2, 1.5], [-5.2, 4.7, -0.6], [-4.35, 4.7, 2.6], [-5.6, -4.6, 0.4], [-5.2, -4.45, -1.2]] as const).entries()) { folk(i, x, z, a, true); if (i % 2) kit.box(root, ['#e8402f', '#ffd447', '#5fa8c9'][i % 3], 0.5, 0.012, 0.4, x, 0.06, z).rotation.y = a }
    for (const [i, [x, z, a]] of ([[-3.3, -11.2, 1.2], [1.75, 1.2, -1.3], [1.7, -3, 0.3], [-10.6, 2.6, 0.2], [-8, 3, -1], [-3.55, 7.9, 2], [3.3, 7.2, 0.6], [2.8, 6.65, 1.8], [6.2, 4.4, -0.4], [6.7, 4.5, -1.2], [-6.9, 6.35, -1.6], [4.6, -8.2, -1.4], [4.75, -10, -2.2], [2.1, -10.1, 0.8], [9.4, -6.2, 1.4], [-3.65, -1.35, -0.4]] as const).entries()) folk(i, x, z, a)
    // Tables on the pavements of Thorvald Meyers gate and the square.
    for (const [x, z, c] of [[1.75, 3.1, '#c8372d'], [2.75, 1.05, '#2f6b5a'], [-1.7, 2.45, '#e2a63c'], [-0.5, 2.5, '#c8372d'], [-7.35, 2.7, '#2f6b5a'], [-2.75, 4.3, '#5fa8c9'], [6.3, -3.3, '#e2a63c']] as const) { kit.disk(root, '#e9dcc0', 0.15, 0.025, x, 0.28, z); kit.rod(root, '#4a3a34', [x, 0, z], [x, 0.85, z], 0.014); kit.cone(root, c, 0.36, 0.16, x, 0.78, z, 8); for (const s of [-1, 1]) kit.box(root, '#8a5a3a', 0.12, 0.16, 0.12, x + s * 0.25, 0, z + 0.04) }
    for (const [x, z, a, c] of [[-3.68, 4.9, Math.PI / 2, '#3b7ea1'], [5.6, -5.2, Math.PI / 2, '#a85a44'], [5.55, -9.2, Math.PI / 2, '#d9d5cb'], [5.6, 1.85, 0, '#4a5262']] as const) { const g = kit.car(root, c, x, 0.03, z); g.rotation.y = a; g.userData.live = false }
    // Trondheimsveien, Markveien and the pavements never stop.
    const trond = kit.path(root, '#a8a095', [[2.6, 12], [5.8, 9.4], [7.9, 5.2], [11, -1.2], [14.3, -6.5]], 0.2, { y: 0.018 }).curve, mark = kit.path(root, '#b3aa9d', [[-3.25, 7.9], [-3.25, 2], [-3.25, -4], [-2.95, -8.6], [-2.6, -9.9]], 0.2, { y: 0.017 }).curve
    const cars = ['#e8402f', '#f4f1ea', '#3b7ea1'].map((c) => kit.car(root, c)), bus = kit.live(root); vehicles.bus(kit, bus, 'oslo', { len: 0.8, h: 0.38, w: 0.28, x: 0.42, joint: -1, to: '31 Fornebu' }); vehicles.bus(kit, bus, 'oslo', { len: 0.8, h: 0.38, w: 0.28, x: -0.42, joint: 1, to: '31 Fornebu' }); kit.box(bus, '#4a4450', 0.08, 0.32, 0.25, 0, 0.09, 0)
    const riders2 = ['#ffc12e', '#d9608a'].map((coat, i) => { const g = kit.live(root); for (const u of [-0.15, 0.15]) { kit.ring(g, '#2b2430', 0.1, 0.013, u, 0.1, 0) } for (const [a, b] of [[[-0.15, 0.1], [-0.05, 0.26]], [[-0.05, 0.26], [0.12, 0.28]], [[0.15, 0.1], [0.12, 0.34]]] as const) kit.rod(g, i ? '#5fc0b4' : '#c8372d', [a[0], a[1], 0], [b[0], b[1], 0], 0.014); const p = kit.person(g, -0.06, 0.13, 0, { coat, hair: locks[i], turn: Math.PI / 2, size: 0.95 }); p.armL.rotation.x = p.armR.rotation.x = -1.1; kit.ball(p.head, i ? '#ffffff' : '#3b7ea1', 0.097, 0, 0.1, -0.01, 0.07); return { g, p } })
    const strollers = Array.from({ length: 8 }, (_, i) => kit.person(root, 0, 0.03, 0, { coat: coats[(i * 3) % 8], hair: locks[i % 4], skin: ['#f0c09a', '#8a5a3c', '#e8b48c'][i % 3], size: 0.95 }))
    const fade = (g: T.Object3D, k: number, size = 1) => g.scale.setScalar(size * Math.max(0.01, Math.min(1, k * 25, (1 - k) * 25)))
    every((t) => {
      ;[...cars, bus].forEach((g, i) => { const back = i % 2, k = (t * 0.035 + i * 0.27) % 1, u = back ? 1 - k : k, p = trond.getPointAt(u), d = trond.getTangentAt(u), o = back ? -0.18 : 0.18; g.position.set(p.x - d.z * o, 0.03, p.z + d.x * o); g.rotation.y = -Math.atan2(d.z, d.x) + (back ? Math.PI : 0); fade(g, k) })
      riders2.forEach(({ g, p }, i) => { const k = (t * 0.05 + i * 0.5) % 1, u = i ? 1 - k : k, q = mark.getPointAt(u), d = mark.getTangentAt(u), o = i ? 0.05 : 0.2; g.position.set(q.x - d.z * o, 0.03, q.z + d.x * o); g.rotation.y = -Math.atan2(d.z, d.x) + (i ? Math.PI : 0); p.legL.rotation.x = -0.7 + 0.5 * Math.sin(t * 9); p.legR.rotation.x = -0.7 - 0.5 * Math.sin(t * 9); fade(g, k) })
      strollers.forEach((p, i) => { const back = i % 4 < 2, k = (t * 0.015 + i * 0.29) % 1, z = 7.8 - 21 * (back ? 1 - k : k); p.g.position.set(TMG + (back ? -0.52 : 0.52), 0.03, z); p.g.rotation.y = back ? 0 : Math.PI; p.walk(t * 6 + i, 0.6); fade(p.g, k, 0.95) })
    })
  },
})
