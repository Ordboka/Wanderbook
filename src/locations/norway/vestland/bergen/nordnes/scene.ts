import * as T from 'three'
import { defineScene } from '@/core/types'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { P2, P3, Paint } from '@/engine/kit'
import { map } from '@/engine/geo'
import place from './location'

export default defineScene(place, {
  view: { yaw: 8, pitch: 34, distance: 37, target: [0.3, 0.9, -0.2], portrait: { yaw: -58, pitch: 42, distance: 36, target: [-0.4, 1.8, 0.4] } },
  outside: {},
  // Built along the peninsula: +x runs in towards the town (south-east), +z out over Puddefjorden (south-west), -z over Vågen (north-east).
  north: -35,
  sky: { day: ['#5fa6cf', '#e3f0ee'] },
  air: ['waves', 'gulls', 'masts', 'rain'],
  nearby: { aquarium: 'penguins', seabath: 'splash', nykirken: 'organ', verftet: 'trumpet', nattjazz: 'trumpet', beffen: 'snekke', fort: 'cannon', lanes: 'children', america: 'horn' },
  build({ kit, root, sound, sparks, secret, act, every }) {
    const G = 0.3, FACE = 0.14 // FACE: turned towards the opening camera
    const A = 16.6, B = 11, LONG = A / B // half the length and half the width of the island
    const water = kit.water('#2c7793', '#86c8d2')
    kit.island(root, { r: B, squeeze: LONG, top: water }); kit.land.reach = A
    // Things in `oval` are stretched with the island, so that `rim` follows its edge. Divide x by LONG.
    const oval = kit.group(root); oval.scale.x = LONG
    // ---------- the map: 27 units to the kilometre, turned 35 degrees ----------
    const true0 = map({ center: [60.39733, 5.30837], perKm: 27 }), TURN = (35 * Math.PI) / 180
    const at = (lat: number, lon: number): P2 => { const [e, s] = true0(lat, lon); return [e * Math.cos(TURN) + s * Math.sin(TURN), s * Math.cos(TURN) - e * Math.sin(TURN)] }
    // From the point down the Puddefjorden side, round by the town, and back along the quays of Vågen.
    const shore: P2[] = [
      [-13.9, 0.45], [-13.2, 1.55], [-11.5, 2.75], [-9.76, 3.75], [-8.2, 3.6], at(60.39755, 5.30326), at(60.39703, 5.3035), at(60.39689, 5.30454), at(60.3966, 5.30558), at(60.39628, 5.30626), at(60.39629, 5.30664), at(60.39568, 5.30742), [3.46, 5.5], [6.9, 5.95], [8.6, 6.6], at(60.39298, 5.31208), at(60.39239, 5.31432), [20, 8.5],
      [22, -5], at(60.39486, 5.32125), at(60.39533, 5.32007), at(60.3958, 5.31924), at(60.39609, 5.31794), at(60.39627, 5.31723), at(60.39656, 5.31629), at(60.39674, 5.31558), at(60.39727, 5.31451), at(60.39762, 5.31321), at(60.39794, 5.31196), [1, -5.3], at(60.39933, 5.30983), at(60.39956, 5.3082), at(60.39986, 5.30633), at(60.40036, 5.30633), at(60.40029, 5.30399), at(60.40033, 5.30163), [-13.7, -0.5],
    ]
    const flat = (k: number): P2[] => shore.map(([x, z]) => [(0.5 + (x - 0.5) * k) / LONG, 0.2 + (z - 0.2) * (k - (1 - k) * 0.8)])
    kit.area(oval, '#a39d92', flat(1), { h: G - 0.06, rim: B - 0.08 })
    kit.area(oval, '#8fbb6a', flat(0.975), { h: G, rim: B - 0.02 })
    // One long back, highest at the fort, and once more above the lanes.
    const green = ['#8fbb6a', '#85b161', '#7aa65a']
    const hump = (x: number, z: number, r: number, h: number, stretch: number, seed: number) => { const f = kit.hill(oval, x / LONG, z, r, h, { stretch: stretch / LONG, rough: 0.05, seed, rim: B - 0.05, colors: green }); return (a: number, b: number) => f(a / LONG, b) }
    const slopes = [hump(2.8, 0.65, 2.9, 1.75, 1.5, 4), hump(13.05, 0.4, 3.3, 1.55, 1.15, 2), hump(1.5, -0.2, 2.7, 0.95, 3.6, 7)]
    const ground = (x: number, z: number) => Math.max(G, ...slopes.map((f) => f(x, z)))
    /** A road that follows the ground. */
    const road = (points: P2[], width: number, c = '#dccfb2') => {
      const curve = new T.CatmullRomCurve3(points.map(([x, z]) => new T.Vector3(x, 0, z))), n = points.length * 9, pos: number[] = [], ix: number[] = []
      for (let i = 0; i <= n; i++) {
        const v = curve.getPointAt(i / n), d = curve.getTangentAt(i / n)
        for (const s of [-1, -0.33, 0.33, 1]) { const x = v.x - (s * d.z * width) / 2, z = v.z + (s * d.x * width) / 2; pos.push(x, ground(x, z) + 0.045, z) }
        if (i < n) for (const j of [0, 1, 2]) { const k = i * 4 + j; ix.push(k, k + 1, k + 4, k + 1, k + 5, k + 4) }
      }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); kit.mesh(root, g, c)
    }
    road([[-12.4, 0.5], [-11.2, 1.35], [-9.4, 1.5], [-7.6, 1.35], [-5.9, 1.25], [-4.2, 1.7], [-2.4, 1.5]], 0.4) // the park
    road([[-7.3, -2.2], at(60.39966, 5.30577), at(60.39933, 5.30695), at(60.39833, 5.30943), at(60.39745, 5.31132), at(60.39692, 5.31262), at(60.39668, 5.31302), at(60.39583, 5.31629), [15.4, -3]], 0.42) // Strandgaten
    kit.area(root, '#b9b4a8', [[-0.95, -3.35], [2, -3.4], [8, -3.5], [14.1, -3.5], [14.4, -4.4], [13.9, -5.05], [9, -5.05], [6, -4.95], [2, -5.15], [-0.7, -5.3]], { y: G, h: 0.025, soft: false }) // the streets by the harbour are paved from wall to wall
    road([[1.75, -4.9], [4, -4.9], [6.5, -4.88], [9, -4.88], [12, -4.9], [14.2, -4.75]], 0.34, '#c9c2b4') // C. Sundts gate, along the harbour
    road([[-6.7, -0.4], at(60.3978, 5.30754), [0.2, -0.75], [3, -0.95], [5.2, -0.2], [7.6, 0.75], [9.6, 1.3], [11.4, 1.1]], 0.42) // Haugeveien, along the ridge to Klosteret
    road([[5.9, 5.0], [7.2, 4.6], [9, 4.9], [11.1, 5.6], [13.9, 5.6]], 0.42) // by the old yard and on to Nøstet

    // ---------- small helpers ----------
    /** Scales a group in and out, and hides it when it is gone. */
    const grow = (g: T.Object3D, k: number, size = 1) => { g.visible = k > 0.02; g.scale.setScalar(Math.max(0.01, k * size)) }
    const world = (g: T.Object3D, x = 0, y = 0, z = 0) => { g.updateWorldMatrix(true, false); return g.localToWorld(new T.Vector3(x, y, z)) }
    /** A line that can be stretched between two moving points. */
    const rope = (p: T.Object3D, c: Paint, r = 0.014) => {
      const g = kit.live(p); kit.disk(g, c, r, 1, 0, 0, 0, r, 5)
      const up = new T.Vector3(0, 1, 0), a = new T.Vector3(), d = new T.Vector3()
      return { g, to(from: P3, end: P3) { a.set(...from); d.set(...end).sub(a); g.position.copy(a); g.scale.set(1, Math.max(0.01, d.length()), 1); g.quaternion.setFromUnitVectors(up, d.normalize()) } }
    }
    /** A silver fish, nose along +x. */
    const fish = (p: T.Object3D, len: number, x = 0, y = 0, z = 0, color = '#a9c3d0') => {
      const g = kit.live(p, x, y, z)
      kit.ball(g, color, len * 0.4, 0, 0, 0, len * 0.14, len * 0.08); kit.ball(g, '#eef4f5', len * 0.33, 0.02 * len, -len * 0.04, 0, len * 0.105, len * 0.075)
      const tail = kit.cone(g, color, len * 0.15, len * 0.24, -len * 0.52, 0, 0, 4); tail.rotation.z = -Math.PI / 2; tail.scale.z = 0.3
      for (const s of [-1, 1]) kit.ball(g, '#1d1a24', len * 0.025, len * 0.28, len * 0.03, s * len * 0.055)
      return g
    }

    // ---------- white wooden houses ----------
    const white = ['#fdf8ec', '#f8f1df', '#fdf8ec', '#f3e3bd', '#dfe8e4', '#fdf8ec', '#e9cdb4'], tiles = ['#b05a40', '#a5523c', '#5b5560']
    const home = (x: number, z: number, turn = 0, w = 0.8, h = 0.62) => {
      const i = Math.round(dice(x, z) * 97), y = Math.min(...[[-0.4, 0.4], [0.4, 0.4], [-0.4, -0.4], [0.4, -0.4]].map(([a, b]) => ground(x + a, z + b)))
      kit.house(root, white[i % 7], x, z, { w, d: 0.82, h: h + 0.18 * dice(z, x) + 0.4 * (ground(x, z) - y), y: y - 0.04, turn, roof: tiles[i % 3] })
    }
    for (const [x, z, t] of [
      [3.6, -1.85, 0], [4.7, -1.55, 0], [5.8, -1.35, 0], [6.9, -1.15, 0], [8, -1.2, 0], [9.1, -1.6, 0], [10.2, -1.75, 0], [11.3, -1.7, 0], [12.6, -1.6, 0], [13.9, -1.5, 0], // the slope above Strandgaten
      [5.3, 1.05, -0.2], [6.5, 1.65, -0.2], [7.8, 2, -0.2], [6, 2.9, -0.1], [7.3, 3.3, -0.1], [8.6, 3.4, 0], [9.9, 3.9, 0], [9.3, 2.3, -0.1], [14.6, 2.1, 0], [14.6, 3.4, 0], [10.3, 6.45, 0],
    ]) home(x, z, t)
    // The Vågen side burned in 1940 and again in 1944, and was built up with blocks of flats. The old wooden town is on the other side of the ridge.
    /** Flats with a pitched roof, the long side along the street. */
    const flats = (x: number, z: number, w: number, h: number, color: string, roof: string, { d = 0.86, floors = Math.round(h / 0.36), turn = 0 } = {}) => {
      const y = Math.min(...[-1, 1].flatMap((a) => [-1, 1].map((b) => ground(x + (a * w) / 2, z + (b * d) / 2)))) - 0.04, g = kit.group(root, x, y, z); g.rotation.y = turn
      kit.block(g, color, w, h, d, 0, 0, { floors, roof, trim: '#f7f1e4' })
      kit.cut(g, roof, [[-d / 2 - 0.06, 0], [d / 2 + 0.06, 0], [0, 0.34]], w + 0.12, 0, h, 0).rotation.y = Math.PI / 2
      for (const s of [-0.28, 0.3]) kit.box(g, '#9c5a48', 0.13, 0.28, 0.13, s * w, h + 0.2, -0.08)
      return g
    }
    for (const [x, z, w, h, c, r] of [
      [-4.95, -4.42, 1.6, 1.1, '#e6cf9c', '#a5523c'], [-3.05, -4.42, 1.8, 1.4, '#d9dcd2', '#5b5560'], [2.55, -4, 1.6, 1.4, '#e3b58c', '#a5523c'], [4.5, -4, 1.5, 1.8, '#efe3c4', '#5b5560'], [10.35, -4.05, 1.5, 1.45, '#c98f72', '#5b5560'], [12.1, -4.05, 1.6, 1.75, '#ece2cb', '#a5523c'], [13.8, -4, 1.35, 1.35, '#b9c7c4', '#5b5560'], // between Strandgaten and the quays
      [-5.6, -1.85, 1.6, 0.95, '#efe3c4', '#5b5560'], [-3.6, -2.05, 1.7, 1.05, '#d8b48e', '#a5523c'], [-1.5, -1.95, 1.7, 1.05, '#dfe3da', '#5b5560'], [0.5, -1.95, 1.6, 0.95, '#e6cf9c', '#a5523c'], [2.3, -2.1, 1.3, 0.9, '#efe3c4', '#5b5560'],
    ] as const) flats(x, z, w, h, c, r, { d: x < -2 && z < -4 ? 0.74 : 0.86 })
    // Two big schools on the ridge: the seamen's old school, now a technical college, and Nordnes school with its playground.
    flats(-4.1, 0.45, 2.1, 1.05, '#c9775a', '#5b5560', { d: 0.95, floors: 3 }); flats(-1.55, 0.35, 1.7, 0.95, '#efe0b4', '#a5523c', { d: 0.95, floors: 3 })
    // Quays and the old boathouses along Vågen, and a warehouse where the ships unload.
    for (const [x, w, z] of [[5.7, 0.85, -5.75], [6.65, 0.85, -5.75], [8.3, 0.9, -5.85], [11.3, 3.1, -5.65]]) kit.box(root, '#b9ad98', w, 0.34, 1.9, x, 0, z)
    for (const [x, c, i] of [[5.7, '#b5452f', 0], [6.65, '#e9e0c8', 1], [12.35, '#c98f2f', 2]] as const) kit.house(root, c, x, -5.75, { w: 0.72, d: 1.3, h: 0.72, y: 0.32, roof: tiles[i], turn: Math.PI, chimney: false })
    { const g = kit.group(root, 10.75, 0.32, -5.75); kit.box(g, '#e3dccb', 1.75, 0.55, 0.85); kit.box(g, '#5b5560', 1.9, 0.07, 1, 0, 0.55, 0); for (const x of [-0.55, 0, 0.55]) for (const z of [-0.42, 0.42]) kit.box(g, '#2f6f8f', 0.36, 0.4, 0.05, x, 0, z) }
    // The park on the point: trees with room between them.
    for (const [x, z, h] of [[-12.5, -0.95, 1], [-11.4, -0.4, 1.15], [-11.7, -1.5, 1.05], [-10.9, 0.55, 0.9], [-3.2, 3.8, 0.95], [-3.3, 2.6, 1.1], [-2.7, 2.5, 0.9], [-1.5, 3.3, 1], [-0.6, 2.2, 0.95], [-4.4, 4, 0.85], [0.4, 3.5, 0.8], [-4.2, 2.6, 0.95], [-1.35, -3.95, 0.8], [-1.75, -4.7, 0.8], [-2.75, 0.95, 0.7], [12, -0.55, 0.9], [10.9, 2.7, 0.8], [5, 3.2, 0.75], [-0.75, -3.9, 0.8]] as [number, number, number][]) kit.tree(root, x, z, h, ground(x, z) - 0.03, x < -6 ? '#5f9a56' : '#6fa653')
    for (const [x, z] of [[-11.95, 1.65], [-8.4, 1.75], [-3.2, 2], [6.6, 4.5], [10, 5.6], [-1.3, -4.6], [3.55, -4.7], [8.75, -4.55], [12.9, -4.7]]) kit.lamp(root, x, z, ground(x, z))

    const boats = [[0.6, 8.6, '#f6e7c4', 1.2, 0.3], [-5.4, 7, '#c8372d', 1.3, 2.9], [4.6, 8.9, '#e8f0f2', 1.1, 0.2], [-7.2, -5.6, '#e8f0f2', 1.2, 3], [-11.4, -4.6, '#f6e7c4', 1.1, 0.8]].map(([x, z, color, len, turn]) => kit.boat(root, x as number, z as number, { color: color as string, len: len as number, turn: turn as number }))
    const gulls = [0, 1].map(() => kit.gull(root, 0, 3, 0, 1.3))
    // Cars on Strandgaten, and people out for a walk along the ridge and in the park. They turn round at the ends.
    const lineOf = (pts: P2[]) => new T.CatmullRomCurve3(pts.map(([x, z]) => new T.Vector3(x, 0, z)))
    const strand = lineOf([at(60.39966, 5.30577), at(60.39933, 5.30695), at(60.39833, 5.30943), at(60.39745, 5.31132), at(60.39692, 5.31262), at(60.39668, 5.31302), at(60.39583, 5.31629), [14.6, -3.05]]), ridge = lineOf([[-6.4, -0.45], at(60.3978, 5.30754), [0.2, -0.75], [3, -0.95], [5.2, -0.2], [7.6, 0.75]]), park = lineOf([[-12.2, 0.65], [-11.2, 1.35], [-9.4, 1.5], [-7.6, 1.35], [-6.2, 1.25]])
    const along = (g: T.Object3D, c: T.CatmullRomCurve3, k: number, side: number, car: boolean) => {
      const u = (k % 2 + 2) % 2, back = u > 1, q = back ? 2 - u : u, v = c.getPointAt(q), d = c.getTangentAt(q), s = back ? -1 : 1, x = v.x - d.z * side * s, z = v.z + d.x * side * s
      g.position.set(x, ground(x, z) + 0.05, z); g.rotation.y = car ? Math.atan2(-d.z * s, d.x * s) : Math.atan2(d.x * s, d.z * s)
    }
    const cars = ['#c8372d', '#e8f0f2', '#2f6fb0'].map((c) => { const g = kit.car(root, c); g.scale.setScalar(0.8); return g })
    const strollers = ([['#e9b23b', ridge], ['#8a5a9e', ridge], ['#3b7ea1', park], ['#d8573c', park]] as const).map(([coat, line], i) => ({ p: kit.person(root, 0, 0, 0, { coat, hair: ['#3a2c2a', '#e0b04a'][i % 2], size: 1.05 }), line, i }))
    every((t) => {
      cars.forEach((g, i) => along(g, strand, t * 0.035 + i * 0.67, 0.1, true))
      strollers.forEach(({ p, line, i }) => { along(p.g, line, t * (line === park ? 0.045 : 0.022) + i * 0.7, 0.11, false); p.walk(t * 5 + i, 0.5) })
      boats.forEach((b, i) => { b.position.y = 0.03 * Math.sin(t * 1.3 + i); b.rotation.x = 0.04 * Math.sin(t * 1.1 + i * 2) })
      gulls.forEach((g, i) => { const a = t * 0.35 + i * 2.6; g.position.set(-7 + i * 13 + Math.cos(a) * 2.6, 3.6 + i * 0.5, 1 + Math.sin(a) * 2); g.rotation.y = -a - Math.PI / 2; g.flap(t * 7 + i) })
    })

    // ---------- the aquarium ----------
    // On the inner edge of the park. The shows below are laid out round the old middle of the place, and moved as one.
    const px0 = -4.8, pz0 = -1.15, zoo = kit.group(root, px0, 0, pz0)
    const aqua = kit.live(zoo, -4.5, G, -0.35), hall = kit.group(aqua)
    kit.box(hall, '#f7f3e8', 2.7, 0.85, 1.25); kit.box(hall, '#2f86b5', 2.85, 0.13, 1.4, 0, 0.85, 0)
    for (let i = 0; i < 5; i++) { kit.box(hall, '#2f86b5', 0.4, 0.44, 0.04, -1.04 + i * 0.52, 0.17, 0.62); kit.box(hall, kit.glow('#6fd8ff', '#3d9cc4', 1), 0.33, 0.37, 0.07, -1.04 + i * 0.52, 0.205, 0.62) }
    kit.sign(hall, 'AKVARIET', 0.24, 0, 0.74, 0.66, { bg: '#1f5f86', ink: '#ffffff' })
    { const f = kit.group(hall, 0.75, 1.33, 0); f.scale.setScalar(1.25); kit.ball(f, '#ff9a3c', 0.32, 0, 0, 0, 0.21, 0.11); for (const x of [-0.05, 0.13]) kit.box(f, '#ffffff', 0.05, 0.34, 0.2, x, -0.17, 0); const t = kit.cone(f, '#ff9a3c', 0.17, 0.24, -0.5, 0, 0, 4); t.rotation.z = -Math.PI / 2; t.scale.z = 0.35; kit.ball(f, '#ffffff', 0.05, 0.21, 0.06, 0.08); kit.ball(f, '#1d1a24', 0.026, 0.225, 0.06, 0.12) }
    // The way in, a long low roof at the end where the road from town arrives.
    { const g = kit.group(aqua, 1.95, 0, 0.1); g.rotation.y = Math.PI / 2; kit.house(g, '#f7f3e8', 0, 0, { w: 0.9, d: 0.9, h: 0.42, roof: '#5b5560', pitch: 0.35, chimney: false }) }
    // The sea lions' basin, just in front.
    const bx = -5, bz = 1.35
    kit.area(zoo, '#c9c2b2', [[bx - 0.95, bz - 0.6], [bx + 0.95, bz - 0.6], [bx + 0.95, bz + 0.6], [bx - 0.95, bz + 0.6]], { y: G, h: 0.08, soft: true }); kit.area(zoo, water, [[bx - 0.8, bz - 0.45], [bx + 0.8, bz - 0.45], [bx + 0.8, bz + 0.45], [bx - 0.8, bz + 0.45]], { y: G, h: 0.1 })
    const lion = kit.live(aqua, bx + 4.5, 0.1, bz + 0.35), brown = '#6a4a3d', chest = kit.live(lion)
    kit.ball(chest, brown, 0.3, -0.06, 0.13, 0, 0.14, 0.15); kit.rod(chest, brown, [0.12, 0.13, 0], [0.24, 0.42, 0], 0.115)
    const snout = kit.live(chest, 0.25, 0.47, 0); kit.ball(snout, brown, 0.115, 0, 0.02, 0); kit.ball(snout, '#8a6654', 0.062, 0.1, 0.03, 0); kit.ball(snout, '#1c1518', 0.026, 0.155, 0.055, 0)
    for (const s of [-1, 1]) { kit.ball(snout, '#1c1518', 0.02, 0.06, 0.07, s * 0.075); kit.ball(snout, brown, 0.024, -0.05, 0.03, s * 0.115); kit.ball(lion, brown, 0.08, 0.12, 0.03, s * 0.17, 0.025, 0.09); kit.ball(lion, brown, 0.1, -0.36, 0.04, s * 0.07, 0.025, 0.05) }
    const keeper = kit.person(aqua, bx + 4.5 + 1.12, 0, bz + 0.45, { coat: '#1f7fb0', trousers: '#2b3550', hair: '#e0b04a', size: 1.6, turn: -1.1 }), bucket = kit.live(aqua)
    kit.disk(bucket, '#d9412f', 0.09, 0.18, 0, 0, 0, 0.13, 14); kit.disk(bucket, '#a9c3d0', 0.115, 0.02, 0, 0.16, 0); for (let i = 0; i < 3; i++) kit.ball(bucket, '#a9c3d0', 0.03, -0.05 + i * 0.05, 0.2, 0, 0.07, 0.02)
    const snacks = [0, 1].map(() => fish(aqua, 0.34))
    const lx = bx + 4.5, lz = bz + 0.35, kx = lx + 1.12, kz = lz + 0.1
    const splash = (x: number, y: number, z: number, n = 26) => () => { sound.hiss({ from: 1700, to: 500, dur: 0.4, vol: 0.16 }); sparks.burst([x, y, z], { n, colors: ['#ffffff', '#bfe6ee', '#8fd0e0'], up: 2, speed: 1.1 }) }
    const bark = (n = 1) => () => { for (let i = 0; i < n; i++) sound.glide(330, 240, { dur: 0.16, delay: i * 0.22, type: 'sawtooth', vol: 0.06 }) }
    act('aquarium', aqua, {
      seconds: 10,
      cues: [[0.2, bark(2)], [1.4, splash(px0 + bx, G + 0.1, pz0 + bz + 0.3)], [2.35, splash(px0 + bx, G + 0.1, pz0 + bz + 0.3)], [3.3, splash(px0 + bx, G + 0.1, pz0 + bz + 0.3)], [4.2, splash(px0 + bx, G + 0.1, pz0 + bz + 0.3)], [4.8, bark(2)], ...[5.4, 5.7, 6, 6.3].map((s): [number, () => void] => [s, () => sound.note(40, { voice: 'wood', dur: 0.08, vol: 0.18 })]), [7.1, () => { sound.tune('60 64 67 72:2', { bpm: 330, voice: 'brass', vol: 0.07 }); sparks.burst([px0 + kx - 4.6, 1.3, pz0 + kz - 0.1], { n: 26, colors: ['#a9c3d0', '#eef4f5'], up: 2 }) }], [8, bark(3)]],
      play(t) {
        // Two leaps for two fish. Then it walks round and takes the whole bucket.
        const leap = hop(t, 1.4, 2.35) + hop(t, 3.3, 4.2), walk = ramp(t, 5.1, 6.6), home = ramp(t, 9.2, 9.8), away = walk * (1 - home), loot = t > 6.8 && t < 9.4
        lion.position.set(lx + 0.8 * away, 0.12 + 1.15 * leap + 0.06 * Math.abs(Math.sin(t * 11)) * hop(walk, 0, 1), lz + 0.5 * away)
        lion.rotation.set(0, lerp(-0.25, 0.1, away), leap * 0.5 * Math.cos(((t < 3 ? part(t, 1.4, 2.35) : part(t, 3.3, 4.2))) * Math.PI), 'YXZ')
        lion.scale.setScalar(1.35)
        chest.rotation.x = 0.12 * Math.sin(t * 11) * hop(walk, 0, 1); snout.rotation.z = 0.3 * hold(t, 0.2, 0.4, 0.9, 1.1) * Math.sin(t * 24) + 0.4 * hold(t, 6.9, 7.2, 9, 9.3)
        snacks.forEach((f, i) => { const s = 1 + i * 1.9, k = part(t, s, s + 0.85); f.visible = k > 0 && k < 1; f.position.set(lerp(kx - 0.2, lx + 0.4, k), lerp(0.6, 1.75, k) + 0.45 * hop(k, 0, 1), lerp(kz, lz, k)); f.rotation.z = Math.PI + k * 5 })
        const throwing = hop(t, 0.8, 1.4) + hop(t, 2.7, 3.3), dodge = ramp(t, 6.7, 7) * (1 - home)
        keeper.armR.rotation.x = -2.5 * throwing; keeper.g.position.set(kx + 0.35 * dodge, 0.16 * hop(t, 6.8, 7.2), kz - 0.15 * dodge)
        keeper.armL.rotation.set(0, 0, -2.4 * hold(t, 6.9, 7.2, 8.9, 9.2)); if (loot) keeper.armR.rotation.x = -0.3 + 0.4 * Math.sin(t * 14); keeper.head.rotation.y = -0.6 * hold(t, 4.4, 4.7, 6.6, 6.8)
        const grab = ramp(t, 6.6, 7) * (1 - home)
        bucket.position.set(lerp(kx - 0.28, lx + 0.8 + 0.36, grab), lerp(0, 0.95, grab), lerp(kz + 0.32, lz + 0.5, grab)); bucket.rotation.z = 0.35 * grab * Math.sin(t * 6); bucket.scale.setScalar(1.35)
      },
      idle(t) { snout.rotation.z = 0.15 * Math.sin(t * 1.1); snout.rotation.y = 0.35 * Math.sin(t * 0.6) },
      focus: 0.29, look: [0.1, 0.55, 1.5],
    })

    // ---------- the penguins ----------
    const rock = kit.live(root, -7.15, G, 0.1)
    kit.area(rock, '#a9adb0', [[-0.85, -0.55], [0.85, -0.6], [0.95, 0.5], [-0.8, 0.6]], { h: 0.09 }); for (const [x, z, r] of [[-0.7, -0.5, 0.2], [0.75, -0.55, 0.24], [0.1, -0.65, 0.17]]) kit.ball(rock, '#8f9498', r, x, 0.08, z, r * 0.8)
    const nests: [number, number][] = [[-0.6, 0.22], [0.05, -0.25], [0.65, 0.22]]
    nests.forEach(([x, z]) => { for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; kit.ball(rock, i % 2 ? '#7d8388' : '#c3c6c6', 0.055, x + Math.cos(a) * 0.2, 0.11, z + Math.sin(a) * 0.17, 0.04) } })
    const birds = nests.map(([x, z]) => {
      const g = kit.live(rock, x, 0.1, z)
      kit.ball(g, '#24262e', 0.125, 0, 0.2, 0, 0.19, 0.115); kit.ball(g, '#fbfaf4', 0.1, 0, 0.18, 0.035, 0.165, 0.095)
      for (const s of [-1, 1]) kit.ball(g, '#f08a2c', 0.045, s * 0.05, 0.015, 0.06, 0.018, 0.065)
      const head = kit.live(g, 0, 0.42, 0); kit.ball(head, '#24262e', 0.09); kit.ball(head, '#fbfaf4', 0.05, 0.035, 0.05, 0.02, 0.03, 0.05); kit.ball(head, '#fbfaf4', 0.05, -0.035, 0.05, 0.02, 0.03, 0.05); const beak = kit.cone(head, '#f0742c', 0.026, 0.11, 0, -0.005, 0.075, 6); beak.rotation.x = Math.PI / 2
      for (const s of [-1, 1]) kit.ball(head, '#0d0c12', 0.013, s * 0.04, 0.018, 0.08)
      const wings = [-1, 1].map((s) => { const w = kit.live(g, s * 0.115, 0.3, 0); kit.ball(w, '#24262e', 0.022, s * 0.01, -0.09, 0, 0.1, 0.05); return w })
      return { g, head, wings }
    })
    const jewel = kit.live(rock); kit.ball(jewel, '#4fc3d9', 0.075, 0, 0, 0, 0.06, 0.065); kit.ball(jewel, '#e9fbff', 0.022, 0.025, 0.04, 0.035)
    const thefts: [thief: number, victim: number, at: number][] = [[1, 0, 0.6], [2, 1, 3], [0, 2, 5.4]]
    secret('pebble', rock, {
      seconds: 8.6,
      cues: [...thefts.flatMap(([, , s], i): [number, () => void][] => [[s, () => { for (let k = 0; k < 6; k++) sound.note(52 + i * 2 + (k % 2) * 3, { voice: 'wood', dur: 0.07, vol: 0.13, delay: k * 0.13 }) }], [s + 0.9, () => sound.glide(700, 1300, { dur: 0.12, vol: 0.07 })], [s + 1.95, () => sound.glide(520, 300, { dur: 0.35, type: 'sawtooth', vol: 0.05 })]]), [7.5, () => { sound.tune('72 76 79 84:2', { bpm: 320, voice: 'glass' }); sparks.burst(world(birds[0].g, 0, 0.8, 0), { n: 20, colors: ['#ff8fa8', '#4fc3d9', '#ffffff'], up: 1.3, speed: 0.7 }) }]],
      play(t) {
        let owner = 0
        birds.forEach(({ g, head, wings }, i) => {
          const [hx, hz] = nests[i], [thief, victim, s] = thefts.find(([a]) => a === i)!, robbed = thefts.find(([, v]) => v === i)!
          void thief
          const [vx, vz] = nests[victim], side = Math.sign(hx - vx), go = ramp(t, s, s + 0.9), back = ramp(t, s + 1.1, s + 1.9), k = go * (1 - back), moving = hop(go, 0, 1) + hop(back, 0, 1)
          g.position.set(lerp(hx, vx + side * 0.3, k), 0.1 + 0.05 * Math.abs(Math.sin(t * 13)) * moving, lerp(hz, vz + 0.2, k) + 0.12 * moving)
          const dir = back > 0 && back < 1 ? side : -side, look = robbed[2], bored = hold(t, look - 0.3, look, look + 1.6, look + 1.9)
          g.rotation.set(0, 0.17 + dir * 1.2 * Math.min(1, Math.max(moving, k)) + (i === 0 ? -2 : 1.9) * bored, 0.2 * Math.sin(t * 13) * moving)
          g.position.y += 0.2 * hop(t, look + 1.95, look + 2.35)
          head.rotation.x = 0.7 * hop(t, s + 0.85, s + 1.15) + 0.5 * hold(t, look + 1.9, look + 2.1, look + 2.35, look + 2.6)
          wings.forEach((w, j) => (w.rotation.z = (j ? 1 : -1) * (0.15 + 0.5 * moving + 1.3 * hop(t, look + 1.9, look + 2.6) + (i === 0 ? 1.1 * hold(t, 7.4, 7.7, 8.2, 8.5) * (1 + 0.4 * Math.sin(t * 20)) : 0))))
          if (t >= s + 1) owner = i
        })
        const [, , s] = thefts.find(([a]) => a === owner)!, carried = owner === 0 && t < 5 ? 0 : 1 - ramp(t, s + 1.9, s + 2.15), g = birds[owner].g, a = g.rotation.y, [nx, nz] = nests[owner]
        jewel.position.set(lerp(nx, g.position.x + Math.sin(a) * 0.17, carried), lerp(0.17, g.position.y + 0.4, carried), lerp(nz + 0.2, g.position.z + Math.cos(a) * 0.17, carried))
      },
      idle(t) { birds.forEach(({ head, wings }, i) => { head.rotation.y = 0.6 * Math.sin(t * 0.8 + i * 2); wings.forEach((w, j) => (w.rotation.z = (j ? 1 : -1) * (0.15 + 0.4 * Math.max(0, Math.sin(t * 1.3 + i * 2))))) }) },
      focus: 0.19, look: [0, 0.3, 0], photo: 1.9,
    })
    rock.scale.setScalar(1.25)

    // ---------- how old is a cod ----------
    const lab = kit.live(root, -8.75, G, -3.25)
    kit.block(lab, '#8fb3c4', 2.2, 1.55, 0.95, 0, 0, { roof: '#e4e6e2', floors: 4, trim: '#f7f3e8' })
    const doctor = kit.person(lab, 0.75, 1.65, 0.1, { coat: '#ffffff', trousers: '#4a5a72', hair: '#3a2c2a', size: 1.45, turn: -0.5 }); kit.rod(doctor.armR, '#7a4a2c', [0.03, -0.14, 0], [0.03, -0.42, 0.06], 0.012)
    kit.box(lab, '#dfe5e6', 0.78, 0.14, 0.42, -0.55, 1.65, 0.12); const glass = kit.box(lab, kit.glass('#8fd4e6', 0.42), 0.72, 0.42, 0.36, -0.55, 1.79, 0.12); glass.castShadow = false
    const cod = fish(lab, 0.62, -0.55, 2, 0.12, '#a8935e')
    const party = kit.live(cod, 0.12, 0.08, 0); kit.cone(party, '#e8402f', 0.075, 0.19); kit.ball(party, '#ffd24a', 0.03, 0, 0.2, 0)
    const stone = kit.live(lab, 0, 1.75, 0.2), rings = Array.from({ length: 8 }, (_, i) => { const g = kit.live(stone); const m = kit.ring(g, i % 2 ? '#c98a4a' : '#8a5a34', 0.13 + i * 0.105, 0.03, 0, 0, 0.07); m.scale.z = 0.7; return g })
    { const d = kit.disk(stone, '#f6ead0', 0.95, 0.12, 0, 0, 0, 0.95, 36); d.rotation.x = Math.PI / 2; d.position.z = -0.06; kit.ball(stone, '#8a5a34', 0.07, 0, 0, 0.06) }
    const candles = Array.from({ length: 8 }, (_, i) => { const a = Math.PI * (0.2 + 0.6 * (i / 7)), g = kit.live(stone, Math.cos(a) * 0.95, Math.sin(a) * 0.95, 0); g.rotation.z = (a - Math.PI / 2) * 0.35; kit.rod(g, ['#ff8fb4', '#7fd6c4', '#ffd24a'][i % 3], [0, -0.03, 0], [0, 0.22, 0], 0.028); kit.ball(g, kit.lit('#ffc24a'), 0.045, 0, 0.29, 0, 0.07); return g })
    const eight = kit.live(lab, 1.75, 3.5, 0.3); kit.sign(eight, '8 YEARS', 0.36, 0, 0, 0, { bg: '#fff6df', ink: '#1f5f86' }); eight.rotation.y = FACE
    secret('earstone', lab, {
      seconds: 9,
      cues: [[0.1, () => sound.glide(300, 800, { dur: 0.7, vol: 0.07 })], ...rings.map((_, i): [number, () => void] => [1.4 + i * 0.4, () => sound.note([60, 62, 64, 65, 67, 69, 71, 72][i], { voice: 'glass', dur: 0.4, vol: 0.12 })]), [5, () => { sound.tune('67:.75 67:.25 69 67 72 71:2', { bpm: 210, vol: 0.13 }); sparks.burst(world(lab, 0, 4, 0.3), { n: 50, colors: ['#ff8fb4', '#7fd6c4', '#ffd24a', '#ffffff'], up: 2 }) }], [7.4, () => sound.hiss({ from: 900, to: 2400, dur: 0.5, vol: 0.14 })]],
      play(t) {
        // The stone comes out of the fish's ear, and turns out to be a birthday cake.
        const k = pop(part(t, 0.2, 1.1)) * (1 - ramp(t, 8.2, 8.8)), up = ramp(t, 0.2, 1.1) * (1 - ramp(t, 8.2, 8.8))
        stone.scale.setScalar(Math.max(0.055, k * 1.05)); stone.position.set(lerp(0.15, 0, up), lerp(1.72, 3.15, up), lerp(0.3, 0.1, up)); stone.rotation.y = FACE
        rings.forEach((g, i) => { const s = 1.4 + i * 0.4; g.visible = t > s; g.scale.setScalar(1 + 0.12 * hop(t, s, s + 0.3)) })
        doctor.armR.rotation.x = -2.2 * hold(t, 1.1, 1.4, 4.7, 5) - 0.5 * Math.abs(Math.sin((t - 1.4) * 7.8)) * hold(t, 1.3, 1.4, 4.6, 4.7); doctor.g.rotation.y = -0.5 - 0.5 * hold(t, 1, 1.4, 4.8, 5.1) + 0.5 * hold(t, 5, 5.3, 8, 8.4); doctor.armL.rotation.z = -2.5 * hold(t, 5, 5.2, 7.2, 7.5)
        candles.forEach((g, i) => { const s = pop(part(t, 4.9 + i * 0.06, 5.2 + i * 0.06)); g.visible = t > 4.9 && t < 8.3; g.scale.setScalar(Math.max(0.01, s)); g.children[g.children.length - 1].visible = t < 7.5 })
        grow(eight, pop(part(t, 4.9, 5.2)) * (1 - ramp(t, 8, 8.4))); grow(party, pop(part(t, 5, 5.3)) * (1 - ramp(t, 8.3, 8.6)))
        const jump = ramp(t, 5, 5.4) * (1 - ramp(t, 8.1, 8.6)); cod.position.set(-0.55 - 0.25 * jump, 2 + 0.6 * jump + 0.03 * Math.sin(t * 5), 0.12 + 0.3 * jump); cod.rotation.z = 0.25 * jump + 0.12 * Math.sin(t * 9) * jump; cod.scale.setScalar(1 + 0.45 * jump)
      },
      idle(t) { cod.position.x = -0.55 + 0.08 * Math.sin(t * 0.9); cod.rotation.y = 0.15 * Math.sin(t * 1.7) },
      focus: 0.31, look: [0, 2.35, 0.2], photo: 5.6,
    })

    // ---------- the sea pool ----------
    const px = -9.3, pz = 2.7, bath = kit.live(root, px, G, pz)
    kit.box(bath, '#e9e4d6', 2.9, 0.12, 1.45, 0, 0, 0); kit.box(bath, '#58c3d3', 2.35, 0.03, 0.85, 0, 0.115, 0); const warm = kit.water('#3fb3c8', '#b6eef0'); kit.box(bath, warm, 2.3, 0.02, 0.8, 0, 0.13, 0)
    for (const z of [-0.14, 0.14]) for (let i = 0; i < 9; i++) kit.ball(bath, i % 2 ? '#ffffff' : '#e8503f', 0.026, -1.05 + i * 0.26, 0.155, z)
    kit.box(bath, '#f7f3e8', 1.1, 0.5, 0.3, -0.75, 0.12, -0.58); kit.box(bath, '#2f86b5', 1.2, 0.06, 0.4, -0.75, 0.62, -0.58); for (let i = 0; i < 4; i++) kit.box(bath, ['#e8503f', '#ffc928', '#2f9a86', '#2f6fb0'][i], 0.2, 0.38, 0.04, -1.14 + i * 0.26, 0.12, -0.42)
    kit.box(bath, '#c9a679', 0.8, 0.07, 0.5, 0.95, 0.03, 0.85); for (const x of [0.75, 1.15]) kit.rod(bath, '#e9eef0', [x, 0.4, 1.05], [x, -0.35, 1.12], 0.02)
    const snowDeck = kit.live(bath); kit.box(snowDeck, '#ffffff', 2.92, 0.02, 0.2, 0, 0.12, 0.6); kit.box(snowDeck, '#ffffff', 0.26, 0.02, 1.4, 1.32, 0.12, 0); kit.box(snowDeck, '#ffffff', 1.22, 0.05, 0.42, -0.75, 0.68, -0.58)
    const swimmers = [['#e8503f', -0.8, 0.22], ['#ffc928', -0.4, -0.24], ['#2f6fb0', 0.85, 0.2]].map(([hat, x, z]) => ({ p: kit.person(bath, x as number, -0.42, z as number, { coat: '#f0c09a', hat: hat as string, size: 1.5, turn: 1.4 }), x: x as number, z: z as number }))
    const steam = Array.from({ length: 6 }, () => { const g = kit.live(bath); const m = kit.ball(g, kit.glass('#ffffff', 0.3), 0.22); m.castShadow = false; return g })
    const flakes = Array.from({ length: 16 }, () => { const g = kit.live(bath); kit.ball(g, '#ffffff', 0.035); return g })
    const snowman = kit.live(bath, 1.28, 0.12, -0.2), melt = kit.live(snowman), kept = kit.live(bath)
    kit.ball(melt, '#ffffff', 0.21, 0, 0.18, 0); kit.ball(melt, '#ffffff', 0.155, 0, 0.45, 0); kit.ball(melt, '#ffffff', 0.12, 0, 0.67, 0); for (const s of [-1, 1]) { kit.ball(melt, '#1d1a24', 0.017, s * 0.045, 0.7, 0.11); kit.rod(melt, '#6e523b', [s * 0.13, 0.48, 0], [s * 0.34, 0.62, 0.03], 0.014) } for (const y of [0.38, 0.47]) kit.ball(melt, '#1d1a24', 0.018, 0, y, 0.15)
    kit.disk(kept, '#2b2b36', 0.16, 0.025, 0, 0.09, 0); kit.disk(kept, '#2b2b36', 0.1, 0.17, 0, 0.1, 0); kit.disk(kept, '#e8503f', 0.104, 0.04, 0, 0.11, 0); const nose = kit.cone(kept, '#f0742c', 0.03, 0.2, 0, 0, 0.1, 7); nose.rotation.x = Math.PI / 2
    act('seabath', bath, {
      seconds: 11.5,
      cues: [[0.1, () => sound.tune('84:.5 88:.5 91:.5 88:.5 84', { bpm: 160, voice: 'glass', vol: 0.07 })], [2.6, splash(px + 0.95, 0.05, pz + 1.5, 34)], [3, () => sound.glide(500, 1500, { dur: 0.45, type: 'triangle', vol: 0.12 })], [3.9, splash(px + 0.85, G + 0.2, pz + 0.2, 30)], [5.2, () => sound.tune('60 64', { bpm: 260, voice: 'wood' })], [6.5, splash(px + 0.25, G + 0.2, pz, 34)], [6.9, () => sound.glide(700, 220, { dur: 2, vol: 0.08 })], [9.2, () => sound.tune('72 67 60:2', { bpm: 230, voice: 'wood', vol: 0.12 })]],
      play(t) {
        const cold = hold(t, 0.1, 1.2, 10.4, 11.3)
        snowDeck.visible = cold > 0.02; snowDeck.scale.y = Math.max(0.01, cold)
        flakes.forEach((g, i) => { const f = (dice(i, 1) + t * 0.32) % 1; g.visible = t > 0 && t < 11 && cold > 0.3; g.position.set((dice(i, 2) - 0.5) * 3 + 0.15 * Math.sin(t * 2 + i), 2.3 - 2.1 * f, (dice(i, 3) - 0.5) * 1.6) })
        steam.forEach((g, i) => { const f = (i / 6 + t * 0.3) % 1; g.visible = t > 0; g.position.set(-0.95 + i * 0.37, 0.2 + f * 0.75, (i % 3 - 1) * 0.24); g.scale.setScalar(Math.max(0.01, cold * (0.35 + f) * (1 - f ** 3))) })
        swimmers.forEach(({ p, x, z }, i) => {
          const stroke = t * 2.4 + i
          p.g.position.set(x + (i < 2 ? 0.3 * Math.sin(t * 0.7 + i * 2) - 0.3 * Math.sin(i * 2) : 0), -0.42 + 0.03 * Math.sin(stroke * 2) * Math.min(1, t), z); p.g.rotation.set(0, FACE + (i === 1 ? -0.4 : 0.4), 0)
          p.armL.rotation.set(-1.5, 0, 0); p.armR.rotation.set(-1.5, 0, 0)
          if (i === 2) {
            // One of them tries the real sea, for about a second.
            const out = ramp(t, 1.2, 1.8), dive = part(t, 2, 2.6), fly = part(t, 3, 3.9), wet = 1 - ramp(t, 3.9, 4.1)
            if (t > 1.2 && t < 3.9) {
              p.g.position.set(lerp(x, 0.95, out), dive ? lerp(0.12, -0.75, dive) + 0.6 * hop(dive, 0, 1) : lerp(-0.42, 0.12, out) + 0.2 * hop(out, 0, 1), lerp(z, 0.85, out) + 0.65 * dive)
              if (fly > 0) { p.g.position.set(lerp(0.95, x, fly), lerp(-0.75, -0.42, fly) + 1.7 * hop(fly, 0, 1), lerp(1.5, z, fly)); p.g.rotation.x = 0 }
              p.armL.rotation.set(0, 0, -2.7 * Math.max(dive, wet && fly ? 1 : 0)); p.armR.rotation.set(0, 0, 2.7 * Math.max(dive, wet && fly ? 1 : 0)); p.walk(t * 16, fly > 0 ? 0.9 : 0); if (fly > 0 || dive > 0) { p.armL.rotation.set(0, 0, -2.6); p.armR.rotation.set(0, 0, 2.6) }
            }
          }
        })
        // And the snowman could not resist.
        const born = pop(part(t, 4.2, 4.7)), inn = part(t, 5.9, 6.5), gone = ramp(t, 6.8, 9), show = t > 4.2 && t < 10.9
        snowman.visible = show && gone < 0.98; snowman.scale.setScalar(Math.max(0.01, born * 1.25))
        snowman.position.set(lerp(1.28, 0.25, inn), lerp(0.14, 0.02, inn) + 0.75 * hop(inn, 0, 1) - 0.35 * gone, lerp(-0.2, 0, inn)); snowman.rotation.set(0, FACE - 1 * hold(t, 4.9, 5.2, 6, 6.4), 0.15 * Math.sin(t * 10) * hold(t, 4.9, 5.1, 5.7, 5.9))
        melt.scale.set(1 + 0.35 * gone, Math.max(0.05, 1 - gone), 1 + 0.35 * gone)
        kept.visible = show; const top = snowman.position.y + 0.69 * 1.25 * born * (1 - gone); kept.position.set(snowman.position.x + 0.2 * ramp(t, 8.8, 10.4), Math.max(0.14, top) + 0.015 * Math.sin(t * 4), snowman.position.z); kept.rotation.set(0, snowman.rotation.y + 0.7 * ramp(t, 8.8, 10.8), 0.14 * Math.sin(t * 3) * gone); kept.scale.setScalar(Math.max(0.01, 1.25 * born * (1 - ramp(t, 10.5, 10.9))))
      },
      idle(t) { swimmers.forEach(({ p, x }, i) => (p.g.position.x = x + 0.12 * Math.sin(t * 0.7 + i * 2))) },
      focus: 0.29, look: [0.1, 0.35, 0.2],
    })

    // ---------- the totem pole ----------
    const point = kit.group(root, -5.3, 0, -0.65), pole = kit.live(point, -7.6, G, 0.55), cedar = '#a8683c', red = '#b23a2c', ink = '#26222b', teal = '#3f8f88', bone = '#f0e2c0'
    kit.disk(pole, cedar, 0.19, 2.35, 0, 0, 0, 0.16, 16)
    ;[0.1, 0.72, 1.34].forEach((y, i) => {
      kit.ball(pole, [cedar, '#96562f', cedar][i], 0.22, 0, y + 0.27, 0.02, 0.28, 0.2); kit.box(pole, [red, teal, red][i], 0.42, 0.06, 0.4, 0, y - 0.02, 0)
      for (const s of [-1, 1]) { kit.ball(pole, bone, 0.075, s * 0.095, y + 0.37, 0.17, 0.06, 0.04); kit.ball(pole, ink, 0.038, s * 0.095, y + 0.37, 0.205, 0.038, 0.025); kit.ball(pole, ink, 0.085, s * 0.095, y + 0.45, 0.15, 0.018, 0.05); kit.ball(pole, [red, teal, red][i], 0.05, s * 0.2, y + 0.5, 0.02, 0.07) }
      if (i === 1) { const b = kit.cone(pole, '#d9a53c', 0.085, 0.27, 0, y + 0.24, 0.16, 8); b.rotation.x = Math.PI / 2 } else { kit.box(pole, red, 0.22, 0.08, 0.06, 0, y + 0.1, 0.19); kit.box(pole, bone, 0.19, 0.025, 0.07, 0, y + 0.13, 0.19) }
    })
    kit.ball(pole, ink, 0.19, 0, 2.2, 0.02, 0.24, 0.17); const hook = kit.cone(pole, '#d9a53c', 0.085, 0.3, 0, 2.2, 0.15, 8); hook.rotation.x = Math.PI / 2 + 0.25; for (const s of [-1, 1]) { kit.ball(pole, bone, 0.045, s * 0.085, 2.29, 0.155); kit.ball(pole, ink, 0.022, s * 0.085, 2.295, 0.195); const w = kit.box(pole, ink, 0.62, 0.24, 0.07, s * 0.42, 1.98, -0.02); w.rotation.z = s * 0.2; for (let f = 0; f < 3; f++) kit.box(pole, [red, bone, teal][f], 0.09, 0.2, 0.09, s * (0.28 + f * 0.16), 1.99 + (f + 1) * 0.03, -0.02) }
    pole.scale.setScalar(1.12)
    const cargo = kit.boat(point, -9.4, 5, { color: '#2f5f7c', len: 2.4, turn: Math.PI / 2 }); kit.box(cargo, '#c9a679', 1.1, 0.05, 0.5, 0.35, 0.33, 0); kit.disk(cargo, '#e8402f', 0.11, 0.35, -0.55, 0.7, 0)
    const crew = [['#c8553d', -7.95, 1.7], ['#ffc928', -7.5, 1.9], ['#3b7ea1', -7.05, 1.7]].map(([coat, x, z], i) => ({ p: kit.person(point, x as number, G, z as number, { coat: coat as string, size: 1.45, turn: Math.PI }), line: rope(point, '#e9dcc0'), x: x as number, z: z as number, i }))
    const greet = kit.live(point, -5.9, G + 1.5, 0.9); kit.sign(greet, '900', 0.5, 0, 0, 0, { bg: '#fff6df', ink: '#b23a2c' }); greet.rotation.y = FACE
    const tip = new T.Vector3(), mid = new T.Vector3(), boom = rope(point, '#e9b23b', 0.045), sling = rope(point, '#4a3a34')
    secret('totem', pole, {
      seconds: 10,
      cues: [[0.1, () => sound.glide(700, 300, { dur: 0.4, vol: 0.07 })], [1, () => sound.note(41, { voice: 'brass', dur: 1, vol: 0.1 })], ...[4.9, 5.7, 6.5].map((s): [number, () => void] => [s, () => { sound.note(43, { voice: 'wood', dur: 0.12, vol: 0.25 }); sound.glide(240, 170, { dur: 0.25, type: 'triangle', vol: 0.08 }) }]), [7.3, () => { sound.note(36, { voice: 'wood', dur: 0.3, vol: 0.35 }); sound.tune('60 64 67 72:3', { bpm: 280, voice: 'brass', vol: 0.09 }); sparks.burst([-12.9, 3.2, 0.05], { n: 50 }) }]],
      play(t) {
        // 1970 again: the pole comes in over the water, is carried ashore and pulled upright.
        const past = t > 0.35 && t < 9.7, inn = ramp(t, 0.5, 3), out = ramp(t, 5.2, 8.8), boatZ = lerp(4.6, 0.9, inn) - 5 * out
        cargo.visible = past && t < 8.8; cargo.position.set(lerp(-8.6, -9.2, inn) + 1.6 * out, 0.02 * Math.sin(t * 3), boatZ); cargo.rotation.y = Math.PI / 2 - 0.35 * out; cargo.scale.setScalar(Math.max(0.01, Math.min(ramp(t, 0.35, 0.6), 1 - ramp(t, 8.2, 8.8))))
        const carry = ramp(t, 3.2, 4.5), pull = [4.9, 5.7, 6.5].reduce((s, a) => s + ramp(t, a, a + 0.65), 0) / 3, lying = past ? 1 - pull : 0
        if (t > 0 && t <= 0.35) pole.position.set(-7.6, G - 3 * ramp(t, 0.05, 0.35), 0.55)
        else if (past) pole.position.set(lerp(cargo.position.x, -7.6, carry), lerp(0.62, G + 0.2 * lying, carry) + 0.9 * hop(carry, 0, 1), lerp(boatZ + 1.05, 0.55, carry))
        else pole.position.set(-7.6, G, 0.55)
        pole.rotation.x = -Math.PI / 2 * lying + 0.12 * boing(t, 7.15, 12, 3); pole.scale.setScalar(1.12)
        const team = pop(part(t, 3.4, 3.8)) * (1 - ramp(t, 9.2, 9.6)), hauling = t > 4.4 && t < 7.2
        tip.set(0, 2.05, 0).applyEuler(pole.rotation).multiplyScalar(1.12).add(pole.position)
        // The ship's own crane swings it ashore.
        mid.set(0, 1.1, 0).applyEuler(pole.rotation).multiplyScalar(1.12).add(pole.position)
        boom.g.visible = sling.g.visible = t > 2.7 && t < 4.8
        const reach = ramp(t, 2.7, 3.1) * (1 - ramp(t, 4.5, 4.8)), bow: P3 = [cargo.position.x, 0.6, cargo.position.z], arm: P3 = [lerp(bow[0], mid.x, reach), lerp(0.7, mid.y + 1.3, reach), lerp(bow[2], mid.z, reach)]
        boom.to(bow, arm); sling.to(arm, [mid.x, mid.y, mid.z])
        crew.forEach(({ p, line, x, z, i }) => {
          grow(p.g, team, 1.45); const heave = hop(t, 4.9, 5.6) + hop(t, 5.7, 6.4) + hop(t, 6.5, 7.2), joy = hold(t, 7.3, 7.5, 8.9, 9.2)
          p.g.position.set(x, G + 0.2 * joy * Math.abs(Math.sin(t * 8 + i)), z + 0.12 * heave); p.g.rotation.set(-0.35 * heave, Math.PI * (1 - joy) + FACE * joy, 0, 'YXZ')
          p.armL.rotation.set(-1.4 * (1 - joy), 0, -2.5 * joy); p.armR.rotation.set(-1.4 * (1 - joy), 0, 2.5 * joy)
          line.g.visible = hauling; line.to([tip.x, tip.y, tip.z], [x, G + 0.5, z - 0.2 + 0.12 * heave])
        })
        grow(greet, pop(part(t, 7.3, 7.7)) * (1 - ramp(t, 9.2, 9.6)))
      },
      focus: 0.34, look: [0.1, 0.9, 0.9], photo: 6.2,
    })

    // ---------- the witch stone ----------
    const memory = kit.live(root, -5.75, G, 2.15)
    { const s = kit.cut(memory, '#7f8488', [[-0.27, 0], [0.27, 0], [0.24, 0.75], [0.1, 1.3], [-0.12, 1.22], [-0.25, 0.7]], 0.22); s.rotation.y = FACE; kit.disk(memory, '#6c7175', 0.45, 0.05, 0, 0, 0, 0.42, 9) }
    for (const [x, c] of [[-0.12, '#ffffff'], [0, '#e9a6b8'], [0.13, '#ffffff']] as const) { kit.rod(memory, '#4f7f4a', [x, 0.05, 0.3], [x * 1.3, 0.13, 0.38], 0.01); kit.ball(memory, c, 0.045, x * 1.3, 0.14, 0.38) }
    const flames = Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (0.08 + 0.84 * (i / 8)), g = kit.live(memory, Math.cos(a) * 0.72, 0.02, Math.sin(a) * 0.5 + 0.05); kit.disk(g, '#f7f0dc', 0.045, 0.13, 0, 0, 0, 0.045, 10); const f = kit.live(g, 0, 0.19, 0); kit.ball(f, kit.lit('#ffcf6b'), 0.036, 0, 0, 0, 0.06); kit.halo(f, '#ffb85c', 0.75, 0, 0, 0, { strength: 0.55, always: true }); return { g, f } })
    const mourners = [['#4a5668', '#e0b04a', -0.72, 0.85], ['#6a5560', '#8a8a90', -0.42, 1.2], ['#4f6458', '#3a2c2a', 0.5, 0.95]].map(([coat, hair, x, z]) => ({ p: kit.person(memory, x as number, 0, z as number, { coat: coat as string, hair: hair as string, size: 1.35, turn: Math.PI }), x: x as number, z: z as number }))
    secret('witchstone', memory, {
      seconds: 10, solo: true, // a memorial
      cues: [[0.2, () => sound.tune('50:4 57:4 53:4 50:6', { bpm: 110, voice: 'organ', vol: 0.1 })], [0.4, () => sound.tune('74:2 72:2 69:4 70:2 69:2 65:4 62:4', { bpm: 130, voice: 'glass', vol: 0.05 })]],
      play(t) {
        // Three people come and stand still. The candles are lit, and rise like stars.
        const here = ramp(t, 0.3, 2), leave = ramp(t, 8.9, 9.7)
        mourners.forEach(({ p, x, z }, i) => { p.g.visible = t > 0.3 && leave < 1; p.g.position.set(x * (1 + 0.3 * (1 - here)), 0, z + 1.1 * (1 - here)); p.g.scale.setScalar(Math.max(0.01, 1.35 * ramp(t, 0.3, 0.7) * (1 - leave))); p.walk(t * 7 + i, 0.5 * hop(here, 0, 1)); p.g.rotation.y = Math.PI + x * 0.8; p.head.rotation.x = 0.55 * hold(t, 2, 2.6, 6, 6.8) - 0.5 * hold(t, 6.4, 7.2, 8.6, 9); if (here === 1) p.armL.rotation.x = p.armR.rotation.x = -0.6 })
        flames.forEach(({ g, f }, i) => {
          const lit = ramp(t, 2 + i * 0.35, 2.3 + i * 0.35), rise = ramp(t, 6 + (i % 3) * 0.3, 9.6)
          g.visible = t > 0.8 && t < 9.7; g.scale.setScalar(Math.max(0.01, ramp(t, 0.8, 1.5)))
          f.visible = lit > 0.02; f.scale.setScalar(Math.max(0.01, lit * (1 + 0.1 * Math.sin(t * 9 + i * 2)) * (1 - ramp(t, 8.8, 9.6)))); f.position.set(0.12 * Math.sin(t * 1.2 + i) * rise, 0.19 + 2.3 * rise, 0)
        })
      },
      focus: 0.24, look: [0, 0.75, 0.2], photo: 5.6,
    })

    // ---------- the fort ----------
    const fx = 2.3, fz = 0.6, top = 1.72, fort = kit.live(root, fx, top, fz), stoneGrey = '#9d998f'
    const walls: [number, number][] = [[-1.55, 0.55], [-1.2, 0.85], [1.2, 0.85], [1.55, 0.55], [1.55, -0.85], [-1.55, -0.85]]
    kit.area(fort, '#8d897f', walls.map(([x, z]) => [x * 1.04, z * 1.06] as [number, number]), { y: -1, h: 1, soft: false }); kit.area(fort, '#a9c27c', walls.map(([x, z]) => [x * 0.9, z * 0.88] as [number, number]), { y: 0, h: 0.03, soft: false })
    walls.forEach(([x, z], i) => { const [u, v] = walls[(i + 1) % 6], len = Math.hypot(u - x, v - z), a = Math.atan2(v - z, u - x), g = kit.group(fort, (x + u) / 2, 0, (z + v) / 2); g.rotation.y = -a; const low = i === 1; kit.box(g, stoneGrey, len + 0.12, low ? 0.16 : 0.26, 0.16); for (let k = 0; k < Math.floor(len / 0.4); k++) if (!low || k !== 2) kit.box(g, stoneGrey, 0.2, 0.12, 0.17, -len / 2 + 0.2 + k * 0.4, low ? 0.16 : 0.26, 0) })
    kit.house(fort, '#fdf8ec', 0.75, -0.35, { w: 0.65, d: 0.95, h: 0.45, roof: '#b05a40', turn: Math.PI / 2 }); kit.box(fort, '#fdf8ec', 0.42, 1.05, 0.42, -0.9, 0, -0.5); kit.box(fort, kit.window, 0.44, 0.17, 0.3, -0.9, 0.76, -0.5); kit.box(fort, kit.window, 0.3, 0.17, 0.44, -0.9, 0.76, -0.5); kit.cone(fort, '#5b5560', 0.38, 0.28, -0.9, 1.05, -0.5, 4).rotation.y = Math.PI / 4
    { const f = kit.flag(fort, -0.1, 0, -0.55, { h: 2 }); f.scale.setScalar(1.05); kit.rod(fort, '#f2efe8', [-0.4, 1.35, -0.55], [0.22, 1.35, -0.55], 0.014) }
    const cannon = kit.live(fort, -0.35, 0.2, 0.62); kit.rod(cannon, '#33363f', [-0.12, 0.12, -0.12], [0.02, 0.2, 0.42], 0.085); kit.ball(cannon, '#33363f', 0.1, -0.13, 0.115, -0.14); for (const s of [-1, 1]) { const w = kit.disk(cannon, '#7a4f2c', 0.12, 0.05, s * 0.14 - 0.02, 0.07, 0.03, 0.12, 12); w.rotation.z = Math.PI / 2 }
    cannon.scale.setScalar(1.25)
    const gunner = kit.person(fort, 0.3, 0.03, 0.45, { coat: '#c8372d', trousers: '#f3ead6', size: 1.55, turn: 0.1 }), tricorn = kit.live(gunner.head, 0, 0.12, 0); kit.disk(tricorn, '#26283a', 0.15, 0.03, 0, 0, 0, 0.15, 3); kit.ball(tricorn, '#26283a', 0.085, 0, 0.03, 0, 0.06)
    const beard = kit.live(gunner.head, 0, 0.035, 0.07); kit.cone(beard, '#e9e6df', 0.1, 0.42, 0, 0, 0, 8).rotation.x = Math.PI
    const torch = kit.live(gunner.armR, 0.03, -0.15, 0); kit.rod(torch, '#7a4f2c', [0, 0, -0.03], [0, 0, 0.24], 0.013); kit.ball(torch, kit.lit('#ff9a3c'), 0.035, 0, 0, 0.26)
    const years = ['1706', '1789', '1872', '1903'].map((y, i) => { const g = kit.live(fort, i === 3 ? -1.05 : 0.05, i === 3 ? 2 : 1.75, 0.35); kit.sign(g, y, 0.46, 0, 0, 0, { bg: i === 3 ? '#cfe6ef' : '#fff6df', ink: '#33251d' }); g.rotation.y = FACE; return g })
    const nest = kit.live(cannon, 0.02, 0.28, 0.42); kit.ring(nest, '#a8834f', 0.11, 0.045).rotation.x = Math.PI / 2; const chicks = [-0.05, 0.05].map((x) => { const g = kit.live(nest, x, 0.06, 0); kit.ball(g, '#d9d5cb', 0.05); kit.ball(g, '#d9d5cb', 0.036, 0, 0.06, 0.01); const b = kit.cone(g, '#f0a63a', 0.013, 0.04, 0, 0.055, 0.04, 5); b.rotation.x = Math.PI / 2; return g })
    const mother = kit.gull(fort, 0, 1, 0, 1.5), rainy = kit.cloud(fort, 0.6, 2.25, 0.4, 0.95, '#8a98a8'), drops = Array.from({ length: 16 }, () => { const g = kit.live(fort); kit.box(g, '#a9d8ee', 0.02, 0.17, 0.02); return g })
    const gauge = kit.live(fort, 0.78, 0.03, 0.55); { const m = kit.disk(gauge, kit.glass('#dff3f8', 0.45), 0.13, 0.62, 0, 0, 0, 0.13, 16); m.castShadow = false; for (let i = 1; i < 6; i++) kit.box(gauge, '#26283a', 0.07, 0.012, 0.01, 0, i * 0.1, 0.13) }
    const level = kit.live(gauge); kit.disk(level, '#3a9ad0', 0.115, 0.6)
    const brolly = kit.live(gunner.armL, 0, -0.14, 0); kit.rod(brolly, '#4a3a34', [0, 0.05, 0], [0, -0.55, 0], 0.013); { const b = kit.lathe(brolly, '#ffc928', [[0.34, 0], [0.26, 0.1], [0.12, 0.16], [0, 0.18]], 0, 0, 0, 8); b.position.y = -0.5; b.rotation.x = Math.PI }
    act('fort', fort, {
      seconds: 12,
      cues: [[0.2, () => { for (let i = 0; i < 7; i++) sound.hiss({ from: 420, to: 180, dur: 0.08, vol: 0.16, delay: i * 0.11 }) }], ...[0.4, 2, 3.6].map((s): [number, () => void] => [s, () => sound.note(57, { voice: 'wood', dur: 0.15, vol: 0.2 })]), [2.3, () => sound.glide(900, 600, { dur: 0.3, type: 'sawtooth', vol: 0.04 })], [3.9, () => sound.tune('91:.5 93:.5 91:.5', { bpm: 300, voice: 'glass', vol: 0.06 })], [5.6, () => sound.tune('64 60 55:2', { bpm: 200, voice: 'brass', vol: 0.07 })], [6.8, () => { sound.glide(130, 70, { dur: 0.8, type: 'triangle', vol: 0.16 }); sound.hiss({ from: 3600, to: 2600, dur: 4, vol: 0.13 }) }], [9.4, () => { sound.tune('72 76 79 84:2', { bpm: 280 }); sparks.burst(world(gauge, 0, 0.65, 0), { n: 40, colors: ['#3a9ad0', '#bfe6ee', '#ffffff'], up: 1.8, speed: 0.8 }) }]],
      play(t) {
        // Two hundred years of waiting: a beard grows, a gull moves in. Then the weather office opens, and gets work at once.
        const end = 1 - ramp(t, 11.2, 11.8), met = t > 6.4 && t < 11.8, old = ramp(t, 0.8, 5.4) * (t < 6.4 ? 1 : 0)
        years.forEach((g, i) => { const a = [0.3, 2, 3.6, 6.4][i], b = [1.9, 3.5, 6.3, 11.6][i]; grow(g, pop(part(t, a, a + 0.25)) * (1 - ramp(t, b - 0.15, b))) })
        beard.visible = old > 0.02; beard.scale.set(1, Math.max(0.01, old * 0.9), 1)
        tricorn.visible = !met; torch.visible = !met; brolly.visible = met && end > 0.05
        const doze = hold(t, 4, 4.6, 5.4, 5.7), alert = hold(t, 0.3, 0.6, 1.8, 2.2)
        gunner.g.position.y = 0.03 + 0.15 * hop(t, 6.4, 6.8) + 0.12 * Math.abs(Math.sin(t * 7)) * hold(t, 9.4, 9.6, 11, 11.3); gunner.g.rotation.set(0.1 * doze, 0.1 + 0.5 * Math.sin(t * 2) * alert, 0.05 * doze * Math.sin(t * 3)); gunner.head.rotation.x = 0.5 * doze
        gunner.armR.rotation.set(met ? -1.2 * hold(t, 8.3, 8.6, 11, 11.4) : -1.1 - 0.5 * alert + 0.7 * doze, 0, 0); if (t === 0) gunner.armR.rotation.x = -1.1
        gunner.armL.rotation.set(met ? -Math.PI * 0.95 * end : 0, 0, 0)
        const live = ramp(t, 2, 2.4) * (1 - ramp(t, 6, 6.4)), fly = ramp(t, 5.9, 6.7); grow(nest, live); chicks.forEach((c, i) => { grow(c, pop(part(t, 3.8 + i * 0.15, 4.1 + i * 0.15))); c.position.y = 0.06 + 0.03 * Math.abs(Math.sin(t * 9 + i)) })
        const come = ramp(t, 1.5, 2.3); mother.visible = t > 1.5 && t < 6.7; mother.position.set(lerp(-1.6, -0.3, come) - 1.8 * fly, lerp(1.6, 0.68, come) + 1.6 * fly, 1.17); mother.rotation.y = lerp(0, -0.4, come); mother.flap(come < 1 || fly > 0 ? t * 16 : 0)
        const rain = ramp(t, 6.7, 7.1) * end; grow(rainy, rain, 0.95); rainy.position.x = lerp(2.5, 0.55, ramp(t, 6.6, 7.3))
        drops.forEach((d, i) => { const f = (dice(i, 2) + t * 1.5) % 1; d.visible = t > 7.1 && t < 11.2; d.position.set(0.55 + (dice(i, 4) - 0.5) * 1.5, 2.1 - 2 * f, 0.4 + (dice(i, 5) - 0.5) * 0.8) })
        grow(gauge, pop(part(t, 6.6, 6.9)) * end, 1.25); level.scale.y = Math.max(0.02, ramp(t, 7.2, 9.4))
      },
      focus: 0.27, look: [0, 0.95, 0.4],
    })

    // ---------- Klosteret: the two kings ----------
    const qx = 10.35, qz = 0, qy = 1.15, square = kit.live(root, qx, qy, qz)
    kit.box(square, '#a39d92', 2.3, 1, 1.45, 0, -1, 0); kit.box(square, '#d3c7ae', 2.2, 0.03, 1.35, 0, 0, 0); for (let i = 0; i < 5; i++) kit.box(square, '#bfb299', 0.03, 0.035, 1.35, -0.9 + i * 0.45, 0, 0)
    // Steps up from the street, bushes along the wall, and a lamp in two of the corners.
    { const foot = ground(qx - 1.75, 0.1), n = 5; for (let i = 0; i < n; i++) kit.box(root, i % 2 ? '#c9bda5' : '#bfb299', 0.17, Math.max(0.05, ((qy - foot) * (i + 1)) / (n + 1) + 0.1), 0.7, qx - 1.15 - (n - i - 0.5) * 0.16, foot - 0.1, 0.1) }
    for (const [x, z, r] of [[-0.95, 0.86, 0.2], [-0.6, 0.88, 0.16], [0, 0.88, 0.19], [0.35, 0.87, 0.15], [0.9, 0.86, 0.21], [1.28, 0.4, 0.2], [1.27, -0.2, 0.17]]) kit.ball(root, '#5f9a4e', r, qx + x, ground(qx + x, qz + z) + r * 0.6, qz + z)
    for (const [x, z] of [[-1.04, -0.6], [1.04, 0.6]]) kit.lamp(root, qx + x, qz + z, qy + 0.02)
    const marble = '#f3efe6', eystein = kit.person(square, -0.1, 0, 0.35, { coat: marble, trousers: marble, skin: marble, hair: marble, size: 1.7, turn: FACE }), sigurd = kit.person(square, -0.8, 0, 0.35, { coat: '#b03a30', trousers: '#4a3a3a', hair: '#d9a04a', size: 1.7, turn: 0.4 })
    for (const [p, c] of [[eystein, '#e6dfcf'], [sigurd, '#e2b04a']] as const) { kit.disk(p.head, c, 0.085, 0.05, 0, 0.12, -0.01, 0.095, 12); for (let i = 0; i < 5; i++) kit.cone(p.head, c, 0.024, 0.06, Math.cos((i / 5) * TAU + 0.3) * 0.08, 0.165, Math.sin((i / 5) * TAU + 0.3) * 0.08 - 0.01, 4); kit.cone(p.g, c === '#e2b04a' ? '#b03a30' : marble, 0.14, 0.3, 0, 0.02, 0) }
    const sword = kit.live(sigurd.armR, 0.03, -0.15, 0); kit.box(sword, '#dfe6ea', 0.035, 0.42, 0.012, 0, -0.42, 0); kit.box(sword, '#e2b04a', 0.15, 0.03, 0.03, 0, -0.03, 0)
    const skis = kit.live(eystein.g); for (const s of [-1, 1]) { kit.box(skis, '#a8683c', 0.05, 0.02, 0.62, s * 0.055, 0, 0.05); kit.rod(skis, '#a8683c', [s * 0.055, 0.01, 0.35], [s * 0.055, 0.08, 0.43], 0.018) }
    const abbey = kit.live(square, 0.6, 0, -0.4); kit.box(abbey, '#d8d0bf', 1.15, 0.5, 0.42); { const r = kit.cut(abbey, '#7a5a4c', [[-0.28, 0], [0.28, 0], [0, 0.26]], 1.2, 0, 0.5, 0); r.rotation.y = Math.PI / 2 } kit.box(abbey, '#d8d0bf', 0.36, 1.05, 0.36, -0.62, 0, 0); kit.cone(abbey, '#7a5a4c', 0.3, 0.4, -0.62, 1.05, 0, 4).rotation.y = Math.PI / 4
    for (let i = 0; i < 4; i++) { kit.box(abbey, '#4f4a55', 0.12, 0.2, 0.03, -0.25 + i * 0.23, 0.13, 0.21); kit.ball(abbey, '#4f4a55', 0.06, -0.25 + i * 0.23, 0.33, 0.215, 0.06, 0.012) } kit.box(abbey, '#4f4a55', 0.14, 0.2, 0.38, -0.62, 0.72, 0)
    secret('brothers', square, {
      seconds: 11,
      cues: [[0.1, () => sound.glide(200, 500, { dur: 0.7, type: 'triangle', vol: 0.09 })], [1.6, () => sound.tune('55 55 60:2', { bpm: 280, voice: 'brass', vol: 0.09 })], ...[2.3, 2.7].map((s): [number, () => void] => [s, () => sound.note(93, { vol: 0.1, dur: 0.2 })]), [3.8, () => sound.glide(70, 120, { dur: 1, type: 'triangle', vol: 0.18 })], ...[5, 5.6, 6.2].map((s): [number, () => void] => [s, () => sound.note(67, { vol: 0.16, dur: 1 })]), [7, () => sound.hiss({ from: 1200, to: 3000, dur: 2, vol: 0.12 })], [9.2, () => { sound.tune('64 63 62 61:3', { bpm: 260, voice: 'brass', vol: 0.07 }) }]],
      play(t) {
        // The head in the paving stones grows a king. His brother shows off, he answers with a monastery, then with skis.
        const up = ramp(t, 0.1, 1) * (1 - ramp(t, 10.1, 10.8)), bro = pop(part(t, 1.4, 1.8)) * (1 - ramp(t, 10, 10.4)), run = ramp(t, 6.9, 9.1), a = run * TAU * 2
        const ex = -0.1, ez = 0.35, cx = 0.05, rx = 0.95, rz = 0.52
        const skiing = run > 0 && run < 1, ox = Math.min(1, hop(run, 0, 1) * 2.4)
        // Round and round, on a track that starts and ends where he stands.
        eystein.g.position.set(lerp(ex, cx + Math.sin(a) * rx, ox), 0.03 - 0.58 * (1 - up) + (skiing ? 0.03 : 0), lerp(ez, -0.05 + Math.cos(a) * rz * 1.15, ox))
        eystein.g.rotation.set(0, skiing ? Math.atan2(Math.cos(a) * rx, -Math.sin(a) * rz * 1.15) : FACE - 0.6 * hold(t, 1.8, 2.1, 3.4, 3.7), skiing ? -0.25 : 0, 'YXZ')
        const point = hold(t, 3.7, 4, 5.6, 6), pride = hold(t, 9.1, 9.3, 9.9, 10.1); eystein.armL.rotation.set(skiing ? 0.7 * Math.sin(t * 14) : 0, 0, -0.9 * pride); eystein.armR.rotation.set(skiing ? 0.7 * Math.sin(t * 14) : 0, 0, 2.4 * point + 0.9 * pride)
        skis.visible = t > 6.6 && t < 9.9
        grow(sigurd.g, bro, 1.7); const boast = hold(t, 1.9, 2.2, 3.5, 3.8), sulk = hold(t, 9.1, 9.5, 10, 10.3); sigurd.armR.rotation.set(0, 0, 2.7 * boast + 0.5 * boast * Math.sin(t * 13)); sigurd.armL.rotation.z = -0.9 * boast; sigurd.head.rotation.set(0.5 * sulk, run * TAU * 0 + 0.6 * Math.sin(a) * ox + 0.7 * hold(t, 4, 4.3, 6.4, 6.8), 0); sigurd.g.position.set(-0.9, 0.16 * hop(t, 4, 4.4), 0.35); sword.visible = t < 9.1
        const rise = ramp(t, 3.8, 5) * (1 - ramp(t, 9.8, 10.7)); abbey.visible = rise > 0.01; abbey.scale.setScalar(1.3); abbey.position.set(0.6, -1.9 * (1 - rise), -0.4); abbey.position.x += 0.015 * Math.sin(t * 40) * hop(rise, 0, 1)
      },
      focus: 0.22, look: [0, 0.55, 0], photo: 5.4,
    })

    // ---------- USF Verftet ----------
    const yard = kit.group(root, 0.9, 0, 0.55), plant = kit.live(yard, 2.3, G, 4), brick = '#c96f4a'
    kit.block(plant, brick, 3.6, 1.05, 1, 0, 0, { roof: '#6d6a72', floors: 2, trim: '#f3dfc0' }); for (let i = 0; i < 4; i++) { const s = kit.cut(plant, '#e9dcc4', [[-0.42, 0], [0.42, 0], [-0.42, 0.42]], 0.9, -1.33 + i * 0.89, 1.12, 0); void s }
    kit.disk(plant, '#b05a3c', 0.17, 1.5, -1.55, 1.1, -0.25, 0.12); kit.disk(plant, '#f3dfc0', 0.14, 0.1, -1.55, 2.55, -0.25, 0.14); kit.sign(plant, 'U S F', 0.36, -0.55, 0.92, 0.55, { bg: '#1f4f6b', ink: '#ffffff' })
    kit.box(yard, '#b98f63', 6.1, 0.12, 1.55, 3.55 + 0.3, G - 0.06, 5.25); for (let i = 0; i < 11; i++) { kit.box(yard, '#a37b52', 0.03, 0.125, 1.55, 0.75 + i * 0.56 + 0.3, G - 0.06, 5.25); kit.rod(yard, '#6e523b', [0.7 + i * 0.57, -0.1, 5.95], [0.7 + i * 0.57, G, 5.95], 0.05) }
    // The café in the sun.
    for (const [x, z, c] of [[4.75, 5.45, '#ffd24a'], [3.95, 5.7, '#e8503f']] as const) { kit.disk(yard, '#fff6df', 0.17, 0.03, x, G + 0.3, z); kit.rod(yard, '#e9e4d6', [x, G, z], [x, G + 0.95, z], 0.018); kit.cone(yard, c, 0.42, 0.2, x, G + 0.85, z, 8) }
    ;[['#3b7ea1', 4.42, 5.42, 1.4], ['#f3ead6', 4.22, 5.72, -1.3]].forEach(([c, x, z, turn]) => { const p = kit.person(yard, x as number, G - 0.07, z as number, { coat: c as string, size: 1.2, turn: turn as number }); p.legL.rotation.x = p.legR.rotation.x = -1.4 })
    const beltZ = 0.95, belt = kit.live(plant, 0, 0.04, beltZ); kit.box(belt, '#4a5560', 2.75, 0.07, 0.34, 0.1, 0.22, 0); for (const x of [-1.1, 0.1, 1.3]) kit.box(belt, '#33394a', 0.07, 0.22, 0.28, x, 0, 0); kit.box(belt, '#e2b04a', 0.5, 0.62, 0.55, -1.5, 0, -0.02); kit.cone(belt, '#c9ced4', 0.26, 0.26, -1.5, 0.62, 0, 12).rotation.x = Math.PI; { const f = belt.children[belt.children.length - 1]; f.position.y = 0.88 }
    const tin = (p: T.Object3D) => { const g = kit.live(p); kit.box(g, '#e2b04a', 0.42, 0.1, 0.26); kit.box(g, '#c98f2f', 0.36, 0.012, 0.2, 0, 0.1, 0); for (let i = 0; i < 4; i++) kit.ball(g, i % 2 ? '#a9c3d0' : '#8fb0c0', 0.028, -0.12 + i * 0.08, 0.12, 0, 0.02, 0.085); return g }
    const tins = Array.from({ length: 5 }, () => tin(belt)), catchy = Array.from({ length: 6 }, () => fish(belt, 0.3))
    const artists = [['#26283a', '#6d4630'], ['#ff8fb4', '#2b2024'], ['#5b9a63', '#e0b04a']].map(([coat, hair]) => kit.person(belt, 0, 0.29, 0, { coat, hair, size: 1.4 }))
    { const [painter, dancer, fiddler] = artists; kit.disk(painter.head, '#c8372d', 0.11, 0.035, 0.02, 0.14, -0.01); kit.box(painter.g, '#fffaf0', 0.3, 0.26, 0.03, 0.24, 0.22, 0.16); kit.ball(painter.g, '#e8503f', 0.06, 0.2, 0.36, 0.18, 0.06, 0.012); kit.ball(painter.g, '#2f86b5', 0.05, 0.3, 0.3, 0.18, 0.05, 0.012); kit.disk(dancer.g, '#ffb8cf', 0.22, 0.03, 0, 0.18, 0, 0.12); kit.ball(fiddler.g, '#a8562e', 0.1, 0.02, 0.2, 0.17, 0.14, 0.045); kit.rod(fiddler.g, '#4a2c1e', [0.02, 0.3, 0.17], [0.02, 0.55, 0.14], 0.016) }
    act('verftet', plant, {
      seconds: 12,
      cues: [...Array.from({ length: 6 }, (_, i): [number, () => void] => [0.3 + i * 0.42, () => sound.glide(500, 900, { dur: 0.1, vol: 0.06 })]), ...Array.from({ length: 10 }, (_, i): [number, () => void] => [0.8 + i * 0.4, () => { sound.note(i % 2 ? 43 : 48, { voice: 'wood', dur: 0.08, vol: 0.18 }); if (i % 2) sound.hiss({ from: 2600, to: 1800, dur: 0.1, vol: 0.07 }) }]), [5, () => sound.glide(300, 70, { dur: 0.9, type: 'sawtooth', vol: 0.06 })], [6.4, () => sound.tune('67 71 74 79:2 74 76 79 83:3', { bpm: 230, voice: 'glass', vol: 0.1 })], ...[6.5, 7.3, 8.1].map((s): [number, () => void] => [s, () => sparks.burst(world(belt, -1.05, 0.8, 0.1), { n: 22, colors: ['#ff8fb4', '#ffd24a', '#7fd6c4', '#5fa8c9'], up: 1.6 })])],
      play(t) {
        // Fish in, tins out. Then the machine stops, coughs, and delivers artists.
        const on = t > 0 && t < 11.6, end = 1 - ramp(t, 11, 11.5)
        catchy.forEach((f, i) => { const k = part(t, 0.1 + i * 0.42, 0.8 + i * 0.42); f.visible = k > 0 && k < 1; f.position.set(lerp(-2.2, -1.5, k), lerp(-0.3, 0.9, k) + 0.8 * hop(k, 0, 1), lerp(1.6, 0, k)); f.rotation.z = lerp(1.2, -1.4, k) })
        tins.forEach((g, i) => { const k = part(t, 0.9 + i * 0.75, 3.6 + i * 0.75), off = part(k, 0.88, 1); g.visible = k > 0 && k < 1; g.position.set(lerp(-1.3, 1.85, k), 0.29 - 0.28 * off * off, 0); g.rotation.z = -0.7 * off })
        const cough = hold(t, 0.4, 0.6, 4.6, 4.9) * 0.5 + hold(t, 5.6, 5.7, 6.3, 6.5) * 1.6; belt.position.x = 0.01 * Math.sin(t * 45) * cough; belt.scale.y = 1 + 0.03 * Math.sin(t * 30) * cough
        artists.forEach((p, i) => {
          const s = 6.4 + i * 0.8, k = part(t, s, s + 1.6 - i * 0.05), stop = 1.05 - i * 0.95
          p.g.visible = on && k > 0; p.g.position.set(lerp(-1.25, stop, k), 0.29 + 0.1 * Math.abs(Math.sin(t * 6 + i)) * (k === 1 ? 1 : 0), 0.02); p.g.scale.setScalar(Math.max(0.01, 1.4 * Math.min(1, k * 5) * end)); p.g.rotation.y = i === 1 ? t * 5 : FACE
          p.armL.rotation.set(i === 2 ? -1.1 : 0, 0, i === 1 ? -2.7 : i === 0 ? -0.9 : 0); p.armR.rotation.set(i === 0 ? -1.5 + 0.4 * Math.sin(t * 9) : i === 2 ? -1 + 0.25 * Math.sin(t * 12) : 0, 0, i === 1 ? 2.7 : 0)
          if (i === 1) p.legR.rotation.x = -1.1
        })
      },
      focus: 0.31, look: [-0.1, 0.65, 0.95],
    })

    // ---------- night jazz ----------
    const can = kit.live(root, 6.75, G + 0.06, 5.75); can.rotation.y = FACE
    kit.box(can, '#e2b04a', 1.35, 0.3, 0.8); kit.box(can, '#c8372d', 1.36, 0.16, 0.81, 0, 0.07, 0); kit.sign(can, 'SARDINER', 0.14, 0, 0.15, 0.412, { bg: '#c8372d', ink: '#ffe9b0' }); kit.box(can, '#8a6a2c', 1.25, 0.02, 0.7, 0, 0.29, 0)
    const lid = kit.live(can, -0.675, 0.31, 0); kit.box(lid, '#f0c869', 1.35, 0.03, 0.8, 0.675, 0, 0); kit.box(lid, '#c98f2f', 1.1, 0.012, 0.56, 0.675, 0.03, 0)
    const scroll = kit.live(can, 0.62, 0.36, 0); { const r = kit.disk(scroll, '#f0c869', 0.09, 0.84, 0, 0, 0, 0.09, 14); r.rotation.x = Math.PI / 2; r.position.z = -0.42; kit.rod(scroll, '#c9ced4', [0, 0, 0.4], [0, 0, 0.55], 0.022); kit.ring(scroll, '#c9ced4', 0.075, 0.018, 0.02, 0.05, 0.55) }
    kit.halo(can, '#ffb04a', 1.7, 0, 0.35, 0.1, { strength: 0.45 })
    const spot = kit.live(can, 0, 1, -0.35); kit.halo(spot, '#ffb04a', 3.6, 0, 0, 0, { strength: 0.75 }); kit.halo(spot, '#ff6fa0', 2.4, 0.5, 0.5, 0, { strength: 0.5 })
    const band = [-0.42, 0, 0.42].map((x, i) => {
      const g = kit.live(can, x, 0.2, 0.02), body = kit.live(g)
      kit.ball(body, kit.glow(['#a9d8f0', '#8fc4e6', '#c4e4f2'][i], ['#a9c3d0', '#93b4c4', '#b9ced6'][i], 0.45), 0.15, 0, 0.42, 0, 0.45, 0.13); kit.ball(body, kit.glow('#ffe9c4', '#f3f7f7', 0.6), 0.115, 0, 0.4, 0.04, 0.38, 0.11)
      kit.box(body, '#15141c', 0.27, 0.065, 0.05, 0, 0.62, 0.115); kit.ball(body, '#e8907a', 0.05, 0, 0.51, 0.13, 0.018, 0.02); if (i === 1) kit.disk(body, '#26283a', 0.13, 0.025, 0, 0.83, 0), kit.disk(body, '#26283a', 0.09, 0.09, 0, 0.84, 0)
      const fin = kit.live(body, 0.13, 0.42, 0.05); kit.ball(fin, '#7f9fb0', 0.09, 0.05, 0, 0.03, 0.025, 0.04)
      return { g, body, fin }
    })
    { const [sax, bass, drum] = band; kit.tube(sax.body, '#ffd24a', [[0, 0.5, 0.15], [0.03, 0.44, 0.24], [0.02, 0.26, 0.24], [0.06, 0.16, 0.29], [0.14, 0.22, 0.33], [0.16, 0.32, 0.35]], 0.032); const b = kit.cone(sax.body, '#ffd24a', 0.085, 0.13, 0.165, 0.28, 0.36, 12); b.rotation.x = Math.PI; b.position.y = 0.42
      kit.ball(bass.body, '#8a4a2a', 0.13, 0.02, 0.2, 0.22, 0.16, 0.06); kit.ball(bass.body, '#8a4a2a', 0.09, 0.02, 0.36, 0.22, 0.1, 0.055); kit.rod(bass.body, '#4a2c1e', [0.02, 0.4, 0.25], [0.02, 0.85, 0.2], 0.018)
      const d = kit.disk(drum.g, '#c8372d', 0.13, 0.12, 0, 0.18, 0.27, 0.13, 16); void d; kit.disk(drum.g, '#fff6df', 0.12, 0.015, 0, 0.3, 0.27); kit.disk(drum.g, '#e2b04a', 0.11, 0.012, 0.2, 0.42, 0.2); kit.rod(drum.fin, '#f3dfc0', [0.08, 0, 0.05], [0, -0.03, 0.22], 0.012) }
    secret('nattjazz', can, {
      seconds: 11, when: 'night', otherwise: 'Packed tight and fast asleep. These sardines only wake up when it gets dark.',
      cues: [[0.2, () => sound.glide(200, 420, { dur: 0.8, type: 'sawtooth', vol: 0.05 })], [1.5, () => { sound.tune('43 47 50 52 53 52 50 47 48 52 55 57 58 57 55 52 43 47 50 52 53 50 47 43', { bpm: 200, voice: 'wood', vol: 0.22 }); sound.tune('r:2 67:.67 70:.33 71 74:1.5 r:.5 76:.67 74:.33 71 67:1.5 r 72:.67 75:.33 76 79:2 77:.67 76:.33 74 71 70:.67 67:2', { bpm: 200, voice: 'brass', vol: 0.09 }); for (let i = 0; i < 24; i++) sound.hiss({ from: 6000, to: 5000, dur: i % 2 ? 0.05 : 0.12, vol: i % 2 ? 0.05 : 0.09, delay: i * 0.3 }) }], [8.9, () => sound.note(38, { voice: 'wood', vol: 0.3 })], [9.6, () => sound.tune('74:.5 77:.5 79:1.5', { bpm: 260, voice: 'brass', vol: 0.09 })], ...[2.5, 4, 5.5, 7].map((s): [number, () => void] => [s, () => sparks.burst(world(can, 0, 1.2, 0.2), { n: 14, colors: ['#ffd24a', '#ff8fb4', '#7fd6ff'], up: 1.3, gravity: 0.6, life: 1.6 })])],
      play(t) {
        // The lid rolls back, the trio swings, the lid comes down, and the saxophone wants one more.
        const open = ramp(t, 0.2, 1.3) * (1 - ramp(t, 8.5, 8.95)), again = hold(t, 9.3, 9.5, 10.4, 10.8), roll = Math.max(open, 0.42 * again), beat = (t - 1.5) * TAU / 0.6
        lid.scale.x = Math.max(0.02, 1 - roll); scroll.position.x = lerp(0.62, -0.62, roll); scroll.rotation.z = roll * 9; scroll.scale.setScalar(1 + 0.7 * roll)
        spot.visible = roll > 0.02; spot.scale.setScalar(Math.max(0.01, roll * (1 + 0.08 * Math.sin(beat))))
        // It rolls from the right, so the encore comes from the fish on that side.
        band.forEach(({ g, body, fin }, i) => {
          const wake = pop(part(t, 1 + i * 0.12, 1.4 + i * 0.12)) * (1 - ramp(t, 8.3, 8.6)), k = i === 2 ? Math.max(wake, again) : wake
          g.visible = k > 0.03; g.scale.setScalar(Math.max(0.01, 1.45 * Math.min(1.1, k))); g.position.y = lerp(-0.1, 0.22, Math.min(1, k)) + 0.05 * Math.abs(Math.sin(beat / 2 + i * 0.4))
          body.rotation.z = 0.16 * Math.sin(beat / 2 + i); body.rotation.x = i === 0 ? -0.22 * Math.max(0, Math.sin(t * 1.9)) : 0; body.rotation.y = i === 1 ? 0.3 * Math.sin(t * 2) : 0; fin.rotation.z = (i === 2 ? 0.8 : 0.4) * Math.sin(beat + i)
        })
      },
      idle(t) { lid.position.y = 0.31 + 0.012 * Math.max(0, Math.sin(t * 5)); lid.rotation.z = 0.02 * Math.max(0, Math.sin(t * 5)) },
      focus: 0.22, look: [0, 0.75, 0], photo: 4.2,
    })

    // ---------- the house that was a ship ----------
    const sx = 8.75, sz = 6.0, ship = kit.live(root, sx, G, sz)
    kit.house(ship, '#fdf8ec', 0, 0, { w: 0.95, d: 0.85, h: 0.6, roof: '#a5523c', chimney: false }); { const r = kit.ring(ship, '#d9a53c', 0.1, 0.03, 0, 0.76, 0.44); void r; const p = kit.disk(ship, kit.window, 0.09, 0.03, 0, 0.76, 0.42); p.rotation.x = Math.PI / 2 }
    kit.tube(ship, '#4a5560', [[0.3, 0.42, 0.46], [0.3, 0.14, 0.46]], 0.018); kit.tube(ship, '#4a5560', [[0.19, 0.2, 0.46], [0.24, 0.12, 0.46], [0.3, 0.1, 0.46], [0.36, 0.12, 0.46], [0.41, 0.2, 0.46]], 0.02); kit.ring(ship, '#4a5560', 0.035, 0.012, 0.3, 0.45, 0.46)
    const hull = kit.live(ship, 0, -0.05, 0), rig = kit.live(ship, 0, 0.8, -0.08), granny = kit.person(ship, -0.62, 0.12, 0.5, { coat: '#7a4a86', hair: '#d9d5cb', size: 1.25, turn: 0.2 }); { const h = kit.cut(hull, '#8a5a3a', [[-0.95, 0.25], [-0.62, -0.28], [0.62, -0.28], [1.2, 0.36], [0.55, 0.16], [-0.6, 0.16]], 0.98); void h; kit.rod(hull, '#c9a064', [1, 0.25, 0], [1.7, 0.55, 0], 0.03) }
    kit.ball(granny.head, '#d9d5cb', 0.05, 0, 0.17, -0.05); kit.box(granny.g, '#f7f3e8', 0.13, 0.15, 0.02, 0, 0.17, 0.1)
    const helm = kit.live(ship, -0.62, 0.42, 0.78); kit.ring(helm, '#8a5a3a', 0.13, 0.02); for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI; kit.rod(helm, '#8a5a3a', [Math.cos(a) * -0.18, Math.sin(a) * -0.18, 0], [Math.cos(a) * 0.18, Math.sin(a) * 0.18, 0], 0.012) }
    kit.rod(rig, '#8a5a3a', [0, 0, 0], [0, 1.75, 0], 0.035); const sails = [[0.35, 1.25, 0.62], [1.02, 0.85, 0.46]].map(([y, w, h]) => { const g = kit.live(rig, 0, y + h, 0.05); kit.rod(g, '#8a5a3a', [-w / 2, 0, 0], [w / 2, 0, 0], 0.024); const s = kit.ball(g, '#fff6df', w / 2, 0, -h / 2, 0.02, h / 2, 0.11); void s; for (const k of [-0.25, 0.25]) kit.ball(g, '#c8372d', 0.05, k * w, -h / 2, 0.095, h * 0.42, 0.06); return g })
    { const p = kit.box(rig, '#c8372d', 0.34, 0.14, 0.015, 0.18, 1.62, 0); void p }
    secret('shiphouse', ship, {
      seconds: 11,
      cues: [[0.1, () => { sound.note(40, { voice: 'wood', vol: 0.25 }); sound.glide(160, 110, { dur: 0.6, type: 'sawtooth', vol: 0.05 }) }], [0.9, () => sound.glide(300, 800, { dur: 0.6, vol: 0.07 })], [1.7, () => sound.hiss({ from: 700, to: 1800, dur: 0.4, vol: 0.14 })], [3.1, splash(sx, 0.1, sz + 1.55, 44)], [3.4, () => sound.tune('62:.5 62:.5 67 67:.5 66:.5 67:.5 69:.5 71 71:.5 69:.5 71:.5 72:.5 74 67 74:.5 72:.5 71:.5 69:.5 67:2', { bpm: 200, voice: 'brass', vol: 0.07 })], [9.2, splash(sx, 0.1, sz + 1.45, 24)], [9.9, () => sound.note(36, { voice: 'wood', vol: 0.3 })], [10.3, () => sound.tune('79 72', { bpm: 240, voice: 'wood' })]],
      play(t) {
        const rigged = pop(part(t, 0.8, 1.4)) * (1 - ramp(t, 10, 10.5)), launch = ramp(t, 2.3, 3.4), loop = ramp(t, 3.4, 8.6), back = ramp(t, 8.8, 9.9), sea = launch * (1 - back), a = loop * TAU
        ship.position.set(sx - 1.05 * sea - 0.9 * Math.sin(a), lerp(G, 0.2, sea) + 0.05 * Math.sin(t * 3.2) * sea + 0.14 * hop(t, 2.3, 3.2), lerp(sz, sz + 2.2, sea) + 0.75 * (1 - Math.cos(a)) * 0.6)
        ship.rotation.set(0.05 * Math.sin(t * 2.3) * sea, FACE * sea + 0.35 * Math.sin(a) * sea, 0.09 * Math.sin(t * 2.7) * sea + 0.06 * Math.sin(t * 22) * hold(t, 0.1, 0.3, 0.7, 0.9))
        rig.visible = rigged > 0.02; rig.scale.set(Math.max(0.01, rigged), Math.max(0.01, rigged), 1); sails.forEach((g, i) => { g.scale.y = Math.max(0.03, ramp(t, 1.6 + i * 0.2, 2 + i * 0.2) * (1 - ramp(t, 9.5, 9.9))); g.scale.z = 1 + 0.3 * Math.sin(t * 2.4) })
        hull.visible = t > 1.6 && t < 10; hull.scale.setScalar(Math.max(0.01, ramp(t, 1.6, 2.2) * (1 - ramp(t, 9.6, 10))))
        grow(granny.g, pop(part(t, 1.9, 2.3)) * (1 - ramp(t, 10.4, 10.8)), 1.25); grow(helm, pop(part(t, 1.9, 2.3)) * (1 - ramp(t, 10, 10.4))); helm.rotation.z = -1.5 * Math.sin(a) + 0.3 * Math.sin(t * 5) * sea
        granny.armL.rotation.x = -1.4; granny.armR.rotation.set(-1.4 - 1.3 * hold(t, 5, 5.4, 7, 7.4), 0, 0.3 * Math.sin(t * 11) * hold(t, 5, 5.4, 7, 7.4))
      },
      focus: 0.34, look: [0, 0.75, 0], photo: 5.4,
    })

    // ---------- the boat to America ----------
    const port = kit.group(root, -1, 0, -1.5)
    kit.box(port, '#b9ad98', 5.2, 0.34, 0.9, 3.6, 0, -4.35); kit.box(port, '#b9ad98', 4.1, 0.332, 0.65, 4.15, 0, -3.62) // the second one closes the gap to the street
    // Tollboden, the customs house, with its big gable towards the harbour.
    { const g = kit.group(root, 0.2, G, -4.75); kit.block(g, '#f3dfa8', 1.9, 0.85, 0.85, 0, 0, { roof: '#5b5560', floors: 2, trim: '#ffffff' }); kit.cut(g, '#5b5560', [[-0.45, 0], [0.45, 0], [0.25, 0.35], [-0.25, 0.35]], 1.95, 0, 0.9, 0).rotation.y = Math.PI / 2; kit.cut(g, '#f3dfa8', [[-0.36, 0], [0.36, 0], [0.36, 0.9], [0, 1.3], [-0.36, 0.9]], 0.3, 0, 0, -0.35) }
    const liner = kit.live(port, 2.6, 0, -5.75)
    { const h = new T.Shape([[-1.9, -0.3], [1.3, -0.3], [2, 0], [1.3, 0.3], [-1.9, 0.3], [-2.05, 0]].map(([a, b]) => new T.Vector2(-a, b))); kit.mesh(liner, new T.ExtrudeGeometry(h, { depth: 0.55, bevelEnabled: false }).rotateX(-Math.PI / 2), '#2b2f3c', 0, -0.05, 0); kit.box(liner, '#c8372d', 3.2, 0.06, 0.62, 0.25, 0, 0); kit.box(liner, '#fbf6ea', 2.5, 0.26, 0.5, 0.2, 0.5, 0); kit.box(liner, '#fbf6ea', 1.9, 0.2, 0.42, 0.15, 0.76, 0); for (const y of [0.57, 0.82]) kit.box(liner, kit.window, y < 0.7 ? 2.3 : 1.7, 0.08, y < 0.7 ? 0.52 : 0.44, 0.18, y, 0)
      for (const x of [-0.25, 0.55]) { kit.disk(liner, '#e9b23b', 0.15, 0.62, x, 0.96, 0, 0.14, 14); kit.disk(liner, '#c8372d', 0.153, 0.09, x, 1.3, 0); kit.disk(liner, '#1d3a72', 0.156, 0.035, x, 1.325, 0) } for (const x of [-1.35, 1.55]) kit.rod(liner, '#d9a53c', [x, 0.5, 0], [x, 1.7, 0], 0.02) }
    const puffs = Array.from({ length: 6 }, () => { const g = kit.live(liner); kit.ball(g, '#dfe3e6', 0.17); return g })
    const wavers = [1.9, 2.7, 3.5].map((x, i) => { const p = kit.person(port, x, 0.34, -4.25, { coat: ['#8a5a9e', '#3b7ea1', '#c8553d'][i], size: 1.35, turn: Math.PI }); kit.box(p.armR, '#ffffff', 0.13, 0.12, 0.012, 0.05, -0.28, 0); return p })
    const late = kit.person(liner, 0, 0, 0, { coat: '#5b7a4a', hair: '#e0b04a', size: 1.6 }); kit.box(late.armL, '#8a5a3a', 0.05, 0.17, 0.24, -0.02, -0.33, 0); kit.disk(late.head, '#4a3a34', 0.1, 0.04, 0, 0.13, 0)
    const liberty = kit.live(port, -6.1, 0, -7.6), jade = '#6fb39c'; kit.box(liberty, '#c9bfa6', 0.9, 0.55, 0.9); kit.box(liberty, '#b8ad92', 0.6, 0.45, 0.6, 0, 0.55, 0); kit.lathe(liberty, jade, [[0.3, 0], [0.24, 0.5], [0.17, 0.9], [0.09, 1.02]], 0, 1, 0, 9); kit.ball(liberty, jade, 0.14, 0, 2.14, 0); for (let i = 0; i < 7; i++) { const a = Math.PI * (i / 6); kit.rod(liberty, jade, [Math.cos(a) * 0.11, 2.2 + Math.sin(a) * 0.05, 0], [Math.cos(a) * 0.32, 2.24 + Math.sin(a) * 0.28, 0], 0.018) } kit.rod(liberty, jade, [-0.14, 1.75, 0], [-0.26, 1.5, 0.2], 0.05); kit.box(liberty, jade, 0.17, 0.26, 0.05, -0.27, 1.48, 0.2)
    const salute = kit.live(liberty, 0.15, 1.85, 0); kit.rod(salute, jade, [0, 0, 0], [0.13, 0.55, 0], 0.05); kit.cone(salute, '#d9a53c', 0.09, 0.14, 0.14, 0.7, 0, 10).rotation.x = Math.PI; kit.ball(salute, kit.lit('#ffcf4a'), 0.085, 0.14, 0.77, 0, 0.13)
    { const c = salute.children[1]; c.position.y = 0.7 }
    const gate = kit.live(port, 1.6, 0.5, -5.75) // the camera waits halfway across the "Atlantic"
    liner.scale.setScalar(1.1)
    const LAST = 2.4 // the last call, while the camera walks round to the harbour
    secret('america', liner, {
      seconds: LAST + 12,
      cues: [[0.1, () => { sound.note(41, { voice: 'brass', dur: 1.1, vol: 0.12 }); sound.note(46, { voice: 'brass', dur: 1.1, vol: 0.1 }) }], [LAST + 1.2, () => sound.tune('60:.5 64:.5 67 67 69:.5 67:.5 64 60 62:.5 64:.5 65 62 60:2', { bpm: 170, voice: 'organ', vol: 0.08 })], ...Array.from({ length: 10 }, (_, i): [number, () => void] => [LAST + 2.1 + i * 0.18, () => sound.note(55 + (i % 2) * 4, { voice: 'wood', dur: 0.05, vol: 0.15 })]), [LAST + 3.9, () => sound.glide(400, 900, { dur: 0.6, vol: 0.09 })], [LAST + 4.6, () => sound.note(45, { voice: 'wood', vol: 0.25 })], [LAST + 7.3, () => { sound.tune('67 72 76 79:3', { bpm: 230, voice: 'brass', vol: 0.09 }); sparks.burst([-6.9, 3.2, -9], { n: 36, colors: ['#ffcf4a', '#ffffff', '#c8372d', '#3b6fc0'], up: 2 }) }], [LAST + 8.8, () => sound.note(41, { voice: 'brass', dur: 0.7, vol: 0.11 })]],
      play(now) {
        const t = Math.max(0, now - LAST)
        const go = ramp(t, 1.2, 7.4), end = ramp(t, 10.7, 11.2), arrive = pop(part(t, 6.6, 7.4)) * (1 - ramp(t, 10.8, 11.4))
        // Out past the point, over the edge of the map, and home again for the next visitor.
        liner.position.set(t > 11.2 ? 2.6 : lerp(2.6, -2.4, go), 0.02 * Math.sin(t * 2.4), lerp(-5.75, -6.5, t > 11.2 ? 0 : go)); liner.scale.setScalar(1.1 * Math.max(0.01, t > 11.2 ? pop(part(t, 11.3, 11.8)) : 1 - end)); liner.rotation.set(0.02 * Math.sin(t * 2), 0, 0.015 * Math.sin(t * 1.7) * Math.min(1, t))
        puffs.forEach((g, i) => { const f = (now * 0.45 + i / 6) % 1; g.visible = now > 0 && t < 11; g.position.set((i % 2 ? 0.55 : -0.25) + 1.1 * f * (0.3 + go), 1.65 + f * 0.9, 0); g.scale.setScalar(Math.max(0.01, (0.4 + 1.2 * f) * (1 - f ** 4))) })
        wavers.forEach((p, i) => { p.armR.rotation.z = 2.3 * hold(t, 0.3, 0.6, 10.4, 10.8) + 0.4 * Math.sin(t * 9 + i) * hold(t, 0.3, 0.6, 10.4, 10.8) })
        // The ship has let go when he comes running, so he has to jump for the stern. He is in liner coordinates: first the quay slides past, then the deck holds still.
        const run = part(t, 2, 3.9), leap = part(t, 3.9, 4.6), scale = 1.1, qx0 = (lerp(6.1, 2.9, run) - liner.position.x) / scale, qz0 = (-4.45 - liner.position.z) / scale
        late.g.visible = t > 2 && t < 11; late.g.position.set(lerp(qx0, 1.68, leap), lerp(0.34 / scale, 0.5, leap) + 0.9 * hop(leap, 0, 1) + 0.06 * Math.abs(Math.sin(t * 16)) * (leap === 0 ? 1 : 0), lerp(qz0, 0, leap)); late.g.rotation.set(leap > 0 && leap < 1 ? 0.35 : 0, leap === 1 ? lerp(1.2, -2.2, ramp(t, 6.8, 7.3)) : -Math.PI / 2, 0, 'YXZ'); late.walk(t * 16, leap === 1 ? 0 : 1); late.armR.rotation.z = leap === 1 ? 2.4 + 0.4 * Math.sin(t * 10) : 0
        liberty.visible = arrive > 0.02; liberty.position.y = lerp(-0.4, 0, Math.min(1, arrive)); liberty.scale.setScalar(Math.max(0.01, 1.2 * arrive)); salute.rotation.z = 0.28 * Math.sin(t * 7) * hold(t, 7.6, 7.9, 10.3, 10.7)
        gate.position.set(lerp(1.6, -3.6, go), lerp(0.5, 0.8, go), -5.75)
      },
      idle(t) { puffs.forEach((g, i) => { const f = (t * 0.3 + i / 6) % 1; g.visible = i < 4; g.position.set((i % 2 ? 0.55 : -0.25) + 0.4 * f, 1.65 + f * 0.8, 0); g.scale.setScalar(Math.max(0.01, (0.35 + 0.8 * f) * (1 - f ** 4))) }) },
      // Round the end of the quay to the harbour: from the land side the houses are in the way.
      walk: [[0, 0, 34, 0.9], [0.5, 0, 34, 0.9], [4.5, 150, 38, 0.65], [7.5, 150, 38, 0.65], [10, 165, 34, 0.9]],
      focus: 0.45, look: gate, photo: LAST + 4.2,
    })

    // ---------- Nykirken: a spire that waited ----------
    // A white cross-shaped church between Strandgaten and the harbour. Its tower stands at the town end.
    const kirk = kit.live(root, 6.35, G, -3.98), copper = '#5f9484', plaster = '#fbf6ea', slates = '#4a4650'
    kit.box(kirk, plaster, 1.86, 1.05, 0.86, -0.12); kit.box(kirk, plaster, 0.9, 1.05, 1.36, -0.15, 0, 0)
    { const mansard = (w: number, len: number, x: number, turn: number) => { const r = kit.cut(kirk, slates, [[-w / 2 - 0.06, 0], [w / 2 + 0.06, 0], [w * 0.36, 0.36], [0, 0.56], [-w * 0.36, 0.36]], len, x, 1.05, 0); r.rotation.y = turn }; mansard(0.86, 1.86, -0.15, Math.PI / 2); mansard(0.9, 1.44, -0.15, 0) }
    for (const s of [-1, 1]) { for (const x of [-0.8, 0.5]) { kit.box(kirk, kit.window, 0.17, 0.5, 0.05, x, 0.36, s * 0.42); kit.ball(kirk, kit.window, 0.085, x, 0.86, s * 0.42, 0.085, 0.025) } kit.box(kirk, kit.window, 0.22, 0.56, 0.05, -0.15, 0.4, s * 0.67); kit.ball(kirk, kit.window, 0.11, -0.15, 0.96, s * 0.67, 0.11, 0.025) }
    kit.box(kirk, '#7a3f35', 0.24, 0.36, 0.06, -0.15, 0, 0.67)
    const TX = 1.12, tower = kit.group(kirk, TX, 0, 0); kit.box(tower, plaster, 0.62, 1.95, 0.62); for (const y of [1.05, 1.93]) kit.box(tower, '#e6dcc6', 0.7, 0.06, 0.7, 0, y, 0)
    for (const s of [-1, 1]) { kit.box(tower, '#4f4a55', 0.18, 0.34, 0.03, 0, 1.36, s * 0.31); kit.disk(tower, '#26283a', 0.12, 0.03, 0, 0, 0, 0.12, 16).rotation.x = Math.PI / 2; tower.children[tower.children.length - 1].position.set(0, 1.22, s * 0.3 - 0.015) }
    const lowCap = kit.live(kirk, TX, 1.99, 0); kit.cone(lowCap, copper, 0.5, 0.24, 0, 0, 0, 4).rotation.y = Math.PI / 4
    const SPIRE: [number, number][] = [[0.44, 0], [0.4, 0.12], [0.24, 0.24], [0.2, 0.3], [0.2, 0.62], [0.27, 0.66], [0.22, 0.8], [0.1, 0.92], [0.075, 1.02], [0.05, 1.3], [0, 1.72]]
    const spire = kit.live(kirk, TX, 1.99, 0); kit.lathe(spire, copper, SPIRE, 0, 0, 0, 8); for (let i = 0; i < 4; i++) kit.box(spire, '#33413f', 0.11, 0.22, 0.03, 0.19 * Math.sin((i * Math.PI) / 2), 0.35, 0.19 * Math.cos((i * Math.PI) / 2)).rotation.y = (i * Math.PI) / 2; kit.ball(spire, '#e2b04a', 0.055, 0, 1.74, 0); kit.rod(spire, '#e2b04a', [0, 1.74, 0], [0, 1.98, 0], 0.014)
    // The drawing: a sheet as tall as the spire, with the outline in ink.
    const sheet = kit.live(kirk, TX, 1.92, 0.5), roll = kit.live(sheet); sheet.rotation.y = FACE
    { const paper = kit.live(sheet); kit.box(paper, kit.lit('#f6e7c0'), 1.3, 2.1, 0.02, 0, 0, 0); for (const s of [-1, 1]) for (let i = 1; i < SPIRE.length; i++) kit.rod(paper, '#6b4630', [s * SPIRE[i - 1][0], SPIRE[i - 1][1] + 0.12, 0.02], [s * SPIRE[i][0], SPIRE[i][1] + 0.12, 0.02], 0.014); kit.rod(paper, '#6b4630', [-0.44, 0.12, 0.02], [0.44, 0.12, 0.02], 0.014); kit.rod(roll, '#a8683c', [-0.72, 0, 0.02], [0.72, 0, 0.02], 0.05); kit.rod(paper, '#a8683c', [-0.72, 2.1, 0.02], [0.72, 2.1, 0.02], 0.04)
      const waits = ['1763', '1800', '1900', '1956'].map((y, i) => { const g = kit.live(kirk, -0.35, 2.55, 0.55); kit.sign(g, y, 0.46, 0, 0, 0, { bg: i === 3 ? '#cfe8dd' : '#fff6df', ink: '#33251d' }); g.rotation.y = FACE; return g })
      const crows = [-0.2, 0.18].map((x) => { const g = kit.live(sheet, x, 2.15, 0.02); kit.ball(g, '#3a3f4a', 0.1, 0, 0.09, 0, 0.09, 0.075); kit.ball(g, '#3a3f4a', 0.06, 0.08, 0.2, 0); kit.cone(g, '#e2b04a', 0.02, 0.07, 0.13, 0.2, 0, 5).rotation.z = -Math.PI / 2; return g })
      act('nykirken', kirk, {
        seconds: 11,
        cues: [[0.2, () => sound.hiss({ from: 900, to: 2200, dur: 0.6, vol: 0.1 })], ...[1.2, 2.7, 4.2].map((s, i): [number, () => void] => [s, () => sound.note(62 - i * 2, { voice: 'bell', dur: 1.2, vol: 0.12 })]), ...[6, 6.3, 6.6].map((s): [number, () => void] => [s, () => sound.note(76, { voice: 'wood', dur: 0.08, vol: 0.15 })]), [7.3, () => { sound.note(41, { voice: 'wood', vol: 0.3 }); sparks.burst(world(kirk, TX, 2.3, 0.3), { n: 40, colors: ['#7fc0ab', '#e2b04a', '#ffffff'], up: 2 }) }], [7.8, () => sound.tune('60:2 67:2 64:2 72:4', { bpm: 170, voice: 'bell', vol: 0.15 })]],
        play(t) {
          // The spire turns back into a drawing, and the drawing hangs there for nearly two hundred years.
          const gone = t > 0.5 && t < 6.6, land = part(t, 6.6, 7.3), open = ramp(t, 0.2, 0.9) * (1 - ramp(t, 7.2, 8))
          spire.visible = !gone; spire.position.y = 1.99 + (t > 6.6 ? 1.9 * (1 - land) ** 2 : 0) + 0.05 * Math.abs(boing(t, 7.3, 14, 5)); lowCap.visible = t > 0.5 && t < 7.2
          sheet.visible = open > 0.02; paper.scale.y = Math.max(0.01, open); sheet.position.z = 0.5 + 0.5 * ramp(t, 6.2, 6.7); sheet.rotation.z = 0.02 * Math.sin(t * 2.3)
          waits.forEach((g, i) => { const a = [1, 2.6, 4.1, 5.8][i], b = [2.5, 4, 5.7, 10.6][i]; grow(g, pop(part(t, a, a + 0.25)) * (1 - ramp(t, b - 0.15, b))) })
          crows.forEach((g, i) => { const here = pop(part(t, 3 + i * 0.7, 3.3 + i * 0.7)), off = ramp(t, 6.1, 6.8); grow(g, here * (1 - off)); g.position.set((i ? 0.18 : -0.2) + (i ? 1 : -1) * off, 2.15 + off, 0.02); g.rotation.z = 0.15 * Math.sin(t * 4 + i * 2) })
        },
        focus: 0.29, look: [0.5, 2.5, 0.3], photo: 5.2,
      })
    }

    // ---------- Beffen, the smallest ferry ----------
    const FX = 8.3, HERE = -7.35, OVER = -9, ferry = kit.live(root, FX, 0.02, HERE), craft = kit.live(ferry); craft.rotation.y = Math.PI / 2
    kit.area(craft, '#2c6b4d', [[-0.55, -0.24], [0.4, -0.24], [0.66, 0], [0.4, 0.24], [-0.55, 0.24]], { h: 0.16, soft: false }); kit.area(craft, '#fbf6ea', [[-0.57, -0.26], [0.41, -0.26], [0.69, 0], [0.41, 0.26], [-0.57, 0.26]], { y: 0.15, h: 0.05, soft: false })
    for (const x of [-0.45, 0.32]) for (const z of [-0.2, 0.2]) kit.rod(craft, '#fbf6ea', [x, 0.18, z], [x, 0.58, z], 0.018); kit.box(craft, '#fbf6ea', 0.95, 0.05, 0.52, -0.07, 0.57, 0); kit.box(craft, kit.window, 0.05, 0.17, 0.36, 0.33, 0.33, 0); kit.sign(craft, 'B.E.F.', 0.11, -0.05, 0.1, 0.247, { bg: '#2c6b4d', ink: '#ffffff' })
    const fares = [['#ffc928', -0.3, 0.08], ['#3b7ea1', -0.08, -0.08], ['#5b9a63', 0.14, 0.08]].map(([coat, x, z]) => kit.person(craft, x as number, 0.13, z as number, { coat: coat as string, size: 0.8, turn: Math.PI / 2 }))
    const bolt = kit.live(ferry, 0, 1.15, 0); kit.cut(bolt, kit.lit('#ffd24a'), [[0.08, 0.42], [-0.17, 0.02], [-0.02, 0.02], [-0.1, -0.34], [0.18, 0.12], [0.03, 0.12]], 0.06)
    const pipe = kit.live(craft, -0.35, 0.6, 0); kit.disk(pipe, '#3a3f4a', 0.06, 0.34); const soot = Array.from({ length: 7 }, () => { const g = kit.live(ferry); kit.ball(g, '#5a5c66', 0.13); return g })
    const plug = kit.live(ferry), lead = rope(ferry, '#2b2b36', 0.02); kit.box(plug, '#2fae74', 0.16, 0.12, 0.2, 0, -0.06, 0); for (const x of [-0.04, 0.04]) kit.box(plug, '#e9eef0', 0.02, 0.03, 0.1, x, -0.01, -0.14)
    const dates = ['1894', '1926', '2015'].map((y, i) => { const g = kit.live(ferry, 0.95, 1.05, 0); kit.sign(g, y, 0.4, 0, 0, 0, { bg: ['#fff1b8', '#d5d2cc', '#cfeedd'][i], ink: '#33251d' }); g.rotation.y = FACE; return g })
    secret('beffen', ferry, {
      seconds: 10.5,
      cues: [[0.2, () => sound.tune('79 84', { bpm: 280, voice: 'bell', vol: 0.12 })], [0.5, () => sound.glide(420, 560, { dur: 2, vol: 0.05 })], ...Array.from({ length: 11 }, (_, i): [number, () => void] => [3.2 + i * 0.27, () => sound.note(33 + (i % 2) * 2, { voice: 'wood', dur: 0.09, vol: 0.22 })]), [6.2, () => sound.glide(240, 70, { dur: 0.6, type: 'sawtooth', vol: 0.05 })], [7.1, () => { sound.note(88, { voice: 'glass', vol: 0.12 }); sparks.burst(world(ferry, 0, 0.5, 0.4), { n: 24, colors: ['#ffd24a', '#ffffff', '#7fe0b0'], up: 1.6 }) }], [7.5, () => { sound.glide(420, 640, { dur: 2, vol: 0.05 }); sound.tune('72 76 79:2', { bpm: 260, voice: 'glass', vol: 0.1 }) }]],
      play(t) {
        // Silent in 1894, smoky from 1926, and then somebody plugs it in again.
        const smoky = t > 3 && t < 6.6, x = 1.1 * Math.sin(ramp(t, 0.4, 2.8) * Math.PI) - 1.1 * Math.sin(ramp(t, 3.2, 6.1) * Math.PI) + 1.1 * Math.sin(ramp(t, 7.4, 9.9) * Math.PI)
        ferry.position.set(FX + 0.3 * x, 0.02 + 0.02 * Math.sin(t * 3), HERE - 0.45 * Math.abs(x)); craft.rotation.set(0, Math.PI / 2, smoky ? 0.03 * Math.sin(t * 34) : 0)
        grow(bolt, pop(part(t, 0.3, 0.6)) * (1 - ramp(t, 2.7, 3)) + pop(part(t, 7.1, 7.4)) * (1 - ramp(t, 9.8, 10.2))); bolt.rotation.y = FACE + 0.4 * Math.sin(t * 5)
        grow(pipe, pop(part(t, 3, 3.3)) * (1 - ramp(t, 6.4, 6.7)))
        soot.forEach((g, i) => { const f = (t * 0.9 + i / 7) % 1; g.visible = t > 3.3 && t < 6.9; g.position.set(0.5 * f * Math.sin(i * 2), 0.95 + 1.1 * f, 0.35 - 0.3 * f); g.scale.setScalar(0.4 + 1.4 * f * (1 - f)) })
        fares.forEach((p, i) => { p.head.rotation.y = 0.5 * Math.sin(t * 2 + i); p.armR.rotation.x = smoky ? -2.4 : 0; p.armL.rotation.z = -2.5 * hold(t, 7.6, 7.9, 9.4, 9.8); p.g.position.y = 0.13 + 0.06 * Math.abs(Math.sin(t * 9 + i)) * hold(t, 7.5, 7.7, 9.4, 9.8) })
        const near = ramp(t, 6.4, 7.1) * (1 - ramp(t, 7.5, 7.9)); plug.visible = lead.g.visible = near > 0.02; plug.position.set(0, 0.3 + 0.5 * hop(near, 0, 1), lerp(1.5, 0.66, near)); lead.to([0, 0.35, 1.7], [plug.position.x, plug.position.y, plug.position.z + 0.08])
        dates.forEach((g, i) => { const a = [0.4, 3.1, 7.1][i], b = [2.9, 6.5, 10.1][i]; grow(g, pop(part(t, a, a + 0.25)) * (1 - ramp(t, b - 0.15, b))) })
      },
      // Over to Bryggen and back, all day long.
      idle(t) { const k = 0.5 - 0.5 * Math.cos(t * 0.35); ferry.position.set(FX, 0.02 + 0.02 * Math.sin(t * 2), lerp(HERE, OVER, k * k * (3 - 2 * k))); craft.rotation.y = Math.PI / 2 },
      focus: 0.24, look: [0, 0.6, 0], photo: 5,
    })

    // The ballast quay on the point, where sailing ships took on or got rid of stones. Today people fish from it.
    { const g = kit.group(root, -12.75, 0, -2.15); g.rotation.y = 0.75; kit.box(g, '#8f8a80', 1.7, 0.36, 0.8, 0, -0.04, 0); for (let i = 0; i < 14; i++) kit.box(g, ['#a39d92', '#7d7a75', '#b3aa9b'][i % 3], 0.24, 0.13, 0.05, -0.72 + (i % 7) * 0.24, i < 7 ? 0.02 : 0.17, -0.41); for (let i = 0; i < 3; i++) kit.box(g, '#a39d92', 0.22, 0.24 - i * 0.09, 0.5, -0.95 - i * 0.2, -0.02, 0); kit.box(g, '#a8683c', 0.5, 0.05, 0.16, 0.45, 0.42, 0.22); for (const x of [0.27, 0.63]) kit.box(g, '#4f4a55', 0.04, 0.1, 0.14, x, 0.32, 0.22)
      const p = kit.person(g, -0.25, 0.32, -0.2, { coat: '#ffc928', hat: '#2f6f8f', size: 1.25, turn: Math.PI }); p.armR.rotation.x = -1.2; kit.rod(p.armR, '#7a4a2c', [0.03, -0.15, 0], [0.03, -0.55, 0.45], 0.012) }

    // ---------- the narrow lane, and a sofa ----------
    const ox = 6.45, oz = 1, lane = kit.live(root, ox, 0, oz), LX = 6.15, laneY = (z: number) => ground(LX + ox, z + oz) + 0.03
    const rows: [number, number, string, number][] = [[-0.83, 0.55, '#fdf8ec', 0.75], [-0.83, 1.6, '#f3e3bd', 0.72], [-0.83, 2.65, '#fdf8ec', 0.7], [0.83, 0.5, '#dfe8e4', 0.75], [0.83, 1.55, '#fdf8ec', 0.72], [0.83, 2.6, '#e9cdb4', 0.7]]
    rows.forEach(([dx, z, c, h], i) => kit.house(lane, c, LX + dx, z, { w: 0.95, d: 0.92, h, y: ground(LX + dx + ox, z + 0.45 + oz) - 0.12, roof: tiles[i % 3], turn: 0 }))
    for (let i = 0; i < 15; i++) { const z = 0.1 + i * 0.22; kit.box(lane, i % 2 ? '#cfc3a9' : '#bfb299', 0.7, 0.16, 0.23, LX, laneY(z) - 0.15, z) }
    for (let i = 0; i < 5; i++) { const s = i % 2 ? 1 : -1, z = 0.6 + i * 0.62; kit.disk(lane, '#b5603c', 0.05, 0.08, LX + s * 0.3, laneY(z), z, 0.065, 8); kit.ball(lane, ['#ff6f7f', '#ffd24a', '#ff9ac0'][i % 3], 0.07, LX + s * 0.3, laneY(z) + 0.13, z) }
    const sofa = kit.live(lane); kit.box(sofa, '#ee7b2f', 0.74, 0.16, 0.34, 0, 0.1, 0); kit.box(sofa, '#d8651f', 0.74, 0.4, 0.12, 0, 0.1, -0.16); for (const s of [-1, 1]) { kit.box(sofa, '#d8651f', 0.12, 0.29, 0.36, s * 0.36, 0.1, 0.01); kit.box(sofa, '#f8944c', 0.27, 0.07, 0.27, s * 0.145, 0.26, 0.03); for (const z of [-0.12, 0.12]) kit.disk(sofa, '#5a3a22', 0.02, 0.1, s * 0.34, 0, z) }
    const movers = [['#2f6fb0', '#e0b04a'], ['#c8372d', '#3a2c2a'], ['#5b9a63', '#8a5a34']].map(([coat, hair]) => kit.person(lane, LX, 0, 0, { coat, hair, size: 1.45 }))
    const heads = [[-0.42, 1.25, 1.5], [0.42, 1.95, -1.5]].map(([dx, z, turn], i) => ({ p: kit.person(lane, LX + dx, 0, z, { coat: ['#8a5a9e', '#ffc928'][i], hair: ['#d9d5cb', '#6d4630'][i], size: 1.35, turn }), dx, z, turn }))
    act('lanes', lane, {
      seconds: 11,
      cues: [...[0.4, 0.8, 1.2, 1.6, 2, 2.4].map((s, i): [number, () => void] => [s, () => sound.note(43 + (i % 2) * 3, { voice: 'wood', dur: 0.1, vol: 0.18 })]), [2.7, () => { sound.note(33, { voice: 'wood', vol: 0.4 }); sound.glide(500, 260, { dur: 0.35, type: 'sawtooth', vol: 0.05 }) }], [3.5, () => sound.tune('72 76', { bpm: 300, voice: 'wood' })], ...[4.4, 5.1, 5.8].map((s, i): [number, () => void] => [s, () => sound.glide(200 + i * 40, 280 + i * 50, { dur: 0.35, type: 'sawtooth', vol: 0.05 })]), [6.4, () => { sound.glide(300, 1400, { dur: 0.25, vol: 0.16 }); sparks.burst([LX + ox, laneY(2) + 0.6, 2.1 + oz], { n: 40, colors: ['#ffffff', '#ee7b2f', '#fff3dc'], up: 1.8 }) }], [7.3, () => sound.note(36, { voice: 'wood', vol: 0.35 })], [7.9, () => sound.tune('60 64 67 72:2', { bpm: 280, voice: 'brass', vol: 0.08 })]],
      play(t) {
        // Down it comes, stuck it is. The neighbours lean out and shove, and out it pops like a cork.
        const on = t > 0, down = ramp(t, 0.2, 2.7), free2 = part(t, 6.4, 7.3), end = 1 - ramp(t, 10.3, 10.8), shove = hop(t, 4.4, 4.95) + hop(t, 5.1, 5.65) + hop(t, 5.8, 6.35), stuck = t > 2.7 && t < 6.4
        const z = free2 > 0 ? lerp(1.62, 4.05, free2) : lerp(-0.1, 1.55, down) + 0.05 * shove, y = free2 > 0 ? lerp(laneY(1.62) + 0.1, G + 0.03, free2) + 0.9 * hop(free2, 0, 1) : laneY(z) + 0.14 * (1 - (stuck ? 1 : 0)) + 0.08
        sofa.visible = on && end > 0.02; sofa.position.set(LX, y, z); sofa.scale.set(Math.max(0.01, end * (1.2 - 0.1 * shove)), Math.max(0.01, end * (1.2 + 0.15 * shove)), Math.max(0.01, end * 1.2)); sofa.rotation.set(free2 > 0 && free2 < 1 ? free2 * TAU : 0, 0, 0.1 * Math.sin(t * 5) * (down < 1 ? 1 : 0) + 0.12 * (stuck ? 1 : 0) * (1 - 0.7 * shove))
        // Two behind, one in front who is squeezed out with it. Then all three sit down.
        const sit = ramp(t, 7.5, 8)
        movers.forEach((p, i) => {
          const s = [-0.16, 0.16, 0][i], bz = i < 2 ? z - 0.42 : z + 0.45, run = free2 > 0 ? lerp(1.2, 4.0, ramp(t, 6.7, 7.6)) : bz, lead = i === 2 && free2 > 0 ? 4.55 : run
          p.g.visible = sofa.visible; p.g.scale.setScalar(Math.max(0.01, 1.45 * end)); const pz2 = i === 2 && free2 > 0 ? lerp(2.05, lead, ramp(t, 6.4, 7.1)) : run
          p.g.position.set(LX + lerp(s, [-0.24, 0.24, 0.62][i], sit), lerp(laneY(pz2), i < 2 ? G + 0.17 : G + 0.03, sit) + 0.3 * hop(sit, 0, 1), lerp(pz2, i < 2 ? 4.1 : 4.35, sit)); p.g.rotation.y = i === 2 ? (free2 > 0 ? -0.5 * sit + FACE : Math.PI) : FACE * sit
          const step = down < 1 || (free2 > 0 && sit === 0) ? 0.6 : 0; p.walk(t * 9 + i, step); p.armL.rotation.set(-1.3 * (1 - sit), 0, 0); p.armR.rotation.set(-1.3 * (1 - sit), 0, 0); if (i < 2) p.legL.rotation.x = p.legR.rotation.x = lerp(p.legL.rotation.x, -1.5, sit); else p.armR.rotation.set(0, 0, 2.6 * sit + 0.3 * Math.sin(t * 9) * sit)
        })
        heads.forEach(({ p, dx, z: hz, turn }, i) => { const k = pop(part(t, 3.4 + i * 0.3, 3.8 + i * 0.3)) * (1 - ramp(t, 9.6, 10)); grow(p.g, k, 1.35); p.g.position.set(LX + dx, laneY(hz) + 0.42 + 0.1 * Math.abs(Math.sin(t * 8 + i)) * hold(t, 7.2, 7.5, 9.3, 9.6), hz); p.g.rotation.set(0.35 * shove, free2 > 0 ? FACE : turn, 0, 'YXZ'); const wave = hold(t, 7.2, 7.5, 9.3, 9.6); p.armL.rotation.set(-1.5 * (stuck ? 1 : 0), 0, -2.5 * wave); p.armR.rotation.set(-1.5 * (stuck ? 1 : 0), 0, 2.5 * wave) })
      },
      focus: 0.27, look: [LX, 1, 2.5],
    })
  },
})
