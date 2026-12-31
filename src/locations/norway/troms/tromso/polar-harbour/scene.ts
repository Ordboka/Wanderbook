import * as T from 'three'
import { defineScene } from '@/core/types'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { map } from '@/engine/geo'
import place from './location'
import { bear, dog, floe, seal, ship } from './parts'

type V3 = [x: number, y: number, z: number]
type Step = [t: number, x: number, z: number, y?: number]

export default defineScene(place, {
  // Seen from the south-east, out on the sound: the quays look this way, and the mountains of Kvaløya stand behind the town.
  view: { yaw: 38, pitch: 31, distance: 43, target: [0.4, 0.3, 0.9], portrait: { yaw: 38, pitch: 42, distance: 45, target: [0.7, 3.4, 1] } },
  outside: { snow: true },
  sky: { day: ['#5f83b8', '#f6cdb8'], night: ['#060a22', '#233f66'] },
  air: ['lapping', 'gulls', 'masts', 'wind'],
  nearby: { latham: 'plane', cinema: 'piano', polaria: 'walrus', mack: 'glass', museum: 'huskies', taxi: 'plane', king: 'bear', polstjerna: 'masts' },
  build({ kit, root, sound, sparks, secret, act, every, night }) {
    const R = 16, G = 0.3, snow = '#f1f5fa', YAW = (38 * Math.PI) / 180 // YAW: turned towards the opening camera
    // The Polar Museum is the middle of the map; the kilometre down to Polaria is squeezed.
    const at = map({ center: [69.6521, 18.9638], perKm: 26, near: 0.25, far: 0.42, shift: [4.6, -4.2] })
    kit.island(root, { r: R, top: kit.water('#1f506f', '#5f9db5'), soil: '#747987', rock: '#5f6573' })

    // ---------- helpers ----------
    const spark = (v: V3 | T.Vector3, n: number, colors: string[], up = 1.8, more = {}) => sparks.burst(v, { n, colors, up, ...more })
    /** Pops up at a, is gone at b. */
    const show = (g: T.Object3D, t: number, a: number, b: number, size = 1) => { const k = t > a && t < b ? pop(part(t, a, a + 0.35)) * (1 - ramp(t, b - 0.3, b)) : 0; g.visible = k > 0.01; g.scale.setScalar(Math.max(0.01, k * size)) }
    /** A piece of the map with its own directions: +z is where its front looks. */
    const facing = (x: number, z: number, turn: number) => { const g = kit.group(root, x, 0, z); g.rotation.y = turn; return g }
    /** Where a spot inside something is in the world, for sparks. */
    const by = (g: T.Object3D, x: number, y: number, z: number) => { g.updateWorldMatrix(true, false); return g.localToWorld(new T.Vector3(x, y, z)) }
    const turned = (o: T.Object3D | null): number => (o ? o.rotation.y + turned(o.parent) : 0)
    const card = (p: T.Object3D, text: string, h: number, [x, y, z]: V3, look = {}) => { const g = kit.live(p, x, y, z); g.rotation.set(-0.2, YAW - turned(p), 0, 'YXZ'); kit.sign(g, text, h, 0, 0, 0, look); g.visible = false; return g }
    type Person = ReturnType<typeof kit.person>
    /** Walks a person through [second, x, z, y] steps, and hops when the height changes. */
    const go = (p: Person, t: number, steps: Step[], rest = 0, y0 = G) => {
      let i = 0
      while (i < steps.length - 2 && t >= steps[i + 1][0]) i++
      const [t0, x0, z0, a = y0] = steps[i], [t1, x1, z1, b = y0] = steps[i + 1], k = part(t, t0, t1), moving = k > 0 && k < 1 && Math.hypot(x1 - x0, z1 - z0) > 0.01
      p.g.position.set(lerp(x0, x1, k), lerp(a, b, k) + (a !== b ? 0.35 * hop(k, 0, 1) : 0), lerp(z0, z1, k))
      p.g.rotation.y = moving ? Math.atan2(x1 - x0, z1 - z0) : rest
      p.walk(t * 11, moving ? 0.75 : 0)
      return moving
    }
    const cheer = (p: Person, k: number) => { p.armL.rotation.z = -2.6 * k; p.armR.rotation.z = 2.6 * k }

    // ---------- land and mountains ----------
    // Coastline after OpenStreetMap, from the shore north of the bridge, round the old shipyard, the harbour basin and Prostneset, to Polaria.
    const shore: [number, number][] = [[9.6, -13.6], at(69.6555, 18.9696), at(69.6544, 18.967), at(69.6538, 18.9663), at(69.6531, 18.969), at(69.6526, 18.9707), at(69.6519, 18.9718), [10.4, -2.95], [6.6, -3.25], [2.3, -3.25], at(69.6513, 18.9608), at(69.6513, 18.9597), at(69.6503, 18.9603), at(69.64965, 18.9615), [4.45, 2], [4.72, 2.4], [3.86, 6.1], [3.4, 7.2], [2.1, 9.3], [0.9, 10.3], [-1.6, 11], [-3.6, 13], [-5.6, 14.1]]
    // The island ends in the west too: beyond the last houses is Sandnessundet, and the mountains stand on Kvaløya.
    const town: [number, number][] = [...shore, [-8, 20], [-20, 20], [-20, 1.2], [-15.6, 0.4], [-12.4, -1.4], [-9.2, -3.9], [-5.3, -7], [-1.6, -10], [0.1, -12], [1.4, -14], [2.4, -17]]
    kit.area(root, snow, town, { h: G, rim: R })
    kit.area(root, snow, [[-20, -1.6], [-15.4, -2.3], [-13, -3.4], [-10.4, -5.6], [-6.7, -8.6], [-2.9, -11.6], [-1.6, -13.4], [-0.9, -15], [-0.6, -18], [-14, -18]], { h: G, rim: R })
    const quay = ([ax, az]: [number, number], [bx, bz]: [number, number]) => {
      const len = Math.hypot(bx - ax, bz - az), g = facing(ax, az, Math.atan2(az - bz, bx - ax)), n = Math.round(len / 0.4)
      kit.box(g, '#7d6650', len, G + 0.06, 0.95, len / 2, 0, -0.475)
      for (let i = 0; i < n; i++) kit.box(g, i % 2 ? '#8f765c' : '#a08768', len / n - 0.02, 0.02, 0.93, ((i + 0.5) * len) / n, G + 0.06, -0.475)
      for (let i = 0; i <= n; i += 2) kit.disk(g, '#5f4a3a', 0.07, 0.5, (i * len) / n, -0.08, 0.03, 0.07, 8)
      for (let i = 1; i < n; i += 5) kit.disk(g, '#33394a', 0.08, 0.14, (i * len) / n, G + 0.07, -0.12, 0.1, 10)
    }
    quay([2.3, -3.25], [6.6, -3.25]); quay([6.6, -3.25], [10.4, -2.95]); quay([3.86, 6.1], [4.72, 2.4]); quay([2.1, 9.3], [3.4, 7.2]); quay(at(69.6503, 18.9603), at(69.6513, 18.9597))
    // The mole that shelters the harbour, with its light.
    kit.area(root, '#8b929c', [[9.9, -3.2], [9.7, -1.5], [9, 0], [7.7, 1.3], [8, 1.8], [9.5, 0.5], [10.3, -1.3], [10.5, -3.2]], { h: 0.2 }); kit.disk(root, '#ffffff', 0.13, 0.5, 8, 0.2, 1.5, 0.1, 12); kit.disk(root, '#c8372d', 0.12, 0.16, 8, 0.42, 1.5, 0.12, 12); kit.ball(root, kit.glow('#9dffb0', '#e8fff0'), 0.09, 8, 0.75, 1.5)
    // The peaks of Kvaløya, in the north-west.
    const alps = ['#dfe8f1', '#b6c0cc', '#cfd8e1', '#eef4f8', '#ffffff'], ridge = facing(0, 0, YAW)
    const hills = [[4.7, -13.7, 2.9, 3.2, 4], [-5.2, -13.8, 2.9, 3, 9], [-9.9, -12, 2, 2, 2]].map(([x, z, r, h, seed]) => kit.hill(ridge, x, z, r, h, { colors: alps, peak: 1.15, rough: 0.16, rim: R - 0.05, seed, stretch: 1.15 }))
    const high = (x: number, z: number) => Math.max(G, ...hills.map((f) => f(x, z))) // in the directions of the ridge
    const up = (x: number, z: number) => high(x, z - 6) // for the two camera teams
    const ground = (x: number, z: number) => high(x * Math.cos(YAW) - z * Math.sin(YAW), x * Math.sin(YAW) + z * Math.cos(YAW))

    // ---------- the Tromsø Bridge, and the mainland with the Arctic Cathedral ----------
    kit.area(root, snow, [[13.4, -8.8], [13.9, -4], [13.9, 0], [14, 3.4], [13.4, 8.8], [20, 9], [20, -9]], { h: G, rim: R })
    const span = new T.CatmullRomCurve3(Array.from({ length: 11 }, (_, i) => new T.Vector3(lerp(5.2, 14.5, i / 10), G + 0.08 + 1.45 * Math.sin((i / 10) * Math.PI), lerp(-11, -3.9, i / 10))))
    for (let i = 0; i < 36; i++) { const a = span.getPointAt(i / 36), b = span.getPointAt((i + 1) / 36), m = kit.box(root, '#d5dbe0', 0.5, 0.09, a.distanceTo(b) + 0.03); m.position.copy(a).lerp(b, 0.5); m.position.y -= 0.09; m.lookAt(b.clone().setY(b.y - 0.09)); if (i % 3 === 1) kit.disk(root, '#b5bdc6', 0.07, a.y, a.x, 0, a.z) }
    for (const [x, z] of [[14.7, 4], [14.5, 5.3], [15.2, -1.6]]) kit.house(root, x > 15 ? '#e2b04a' : z > 5 ? '#6f97a8' : '#c8553d', x, z, { w: 0.7, d: 0.8, h: 0.5, y: G, roof: '#ffffff', turn: 0.4 })
    for (const [x, z] of [[15.2, 2.6], [14.9, -5.4], [14.6, -6.2], [14.1, 6.4], [15.2, -0.6]]) kit.spruce(root, x, z, 0.9, G, { snow: true, color: '#2c5a4b' })
    const church = kit.group(root, 14.7, G, 0.7); church.rotation.y = at.turn([69.648, 18.9875], [69.6515, 18.965]) // its glass front looks back at the city
    for (let i = 0; i < 7; i++) { const s = 0.95 - Math.abs(i - 1.5) * 0.08; kit.cut(church, i % 2 ? '#dfe9f1' : '#ffffff', [[-0.62 * s, 0], [0.62 * s, 0], [0.05, 1.45 * s], [-0.05, 1.45 * s]], 0.2, 0, 0, 0.6 - i * 0.2) }
    for (const z of [0.72, -0.72]) kit.cut(church, kit.glow('#ffd58a', '#7fb0c6', 1.4), z > 0 ? [[-0.42, 0], [0.42, 0], [0, 1.02]] : [[-0.24, 0], [0.24, 0], [0, 0.6]], 0.03, 0, 0.03, z)

    // ---------- the old town ----------
    const tone = ['#e2b04a', '#f3ead6', '#c8553d', '#6f97a8', '#e6c9a0', '#8aa58a', '#d98d6a']
    const street: [number, number][] = [[1.5, -11.2], [-1.9, -5.8], [-3.9, -1.4], [-6, 1], [-8, 4.6], [-9, 9]] // Storgata
    kit.path(root, '#cfd9e2', street, 0.8, { y: G + 0.02 })
    const side: [number, number][] = [[-8.4, 6.4], [-6.6, 6.7], [-4.9, 6.9], [-3.4, 6.2], [-1.4, 4.9], [-0.1, 3.9]]
    kit.path(root, '#dbe3ea', side, 0.5, { y: G + 0.015 }) // from the main street down to Amundsen
    const inside = (x: number, z: number) => { let k = false; town.forEach(([a, b], i) => { const [c, d] = town[(i + 1) % town.length]; if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) k = !k }); return k }
    const lane = (x: number, z: number, way = street) => Math.min(...way.slice(1).map(([bx, bz], i) => { const [ax, az] = way[i], k = Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2))); return Math.hypot(x - ax - k * (bx - ax), z - az - k * (bz - az)) }))
    const clear = [[0.4, -4.2, 2.1], [4.6, -4.2, 2.6], [5.3, -8.1, 2.8], [8.9, -5.4, 2.4], [-4.4, 4.4, 2.9], [-2.8, 6.6, 1.6], [1.1, 4.6, 1.5], [3.4, 4.6, 1.8], [-1.7, 2.1, 1.4], [-5.4, 11.3, 2.9], [-0.7, 9.3, 2.7], [2.4, 8.2, 1.6], [5.2, -11, 1.3], [0.4, -6.5, 1.85], [-6.2, -2.5, 2.1], [2.5, 3, 1.7]], lots: [number, number][] = []
    for (let i = 0; i < 19; i++) for (let j = 0; j < 8; j++) {
      const u = 12 - i * 1.35, v = -8 + j * 1.45, x = -1.5 - 0.4 * u + 0.92 * v + 1.2, z = 0.92 * u + 0.4 * v - 0.5
      if (Math.hypot(x, z) > R - 1 || ground(x, z) > 0.75 || lane(x, z) < 0.95 || lane(x, z, side) < 0.85 || dice(i, j + 40) < 0.16 || !clear.every(([a, b, r]) => Math.hypot(x - a, z - b) > r) || ![[0.6, 0], [-0.6, 0], [0, 0.6], [0, -0.6]].every(([a, b]) => inside(x + a, z + b))) continue
      lots.push([x, z])
      // Old wooden houses, with newer blocks in between along the main street.
      if (lane(x, z) < 2.3 && dice(i, j + 60) > 0.68) { kit.block(root, ['#e9e2d3', '#b9674a', '#9fb0bd', '#d9b98a'][Math.floor(dice(j, i) * 4)], 0.98, 1.05 + 0.45 * dice(i, j + 3), 0.92, x, z, { y: G, roof: '#ffffff', turn: 0.41 }); continue }
      kit.house(root, tone[Math.floor(dice(i, j + 9) * 7)], x, z, { w: 0.85, d: 0.9, h: 0.6 + 0.35 * dice(i, j + 3), y: ground(x, z) - 0.05, roof: '#ffffff', turn: 0.41 + (dice(i, j + 5) > 0.5 ? Math.PI / 2 : 0), floors: dice(i, j + 3) > 0.5 ? 2 : 1 })
    }
    const far = (x: number, z: number): [number, number] => [x * Math.cos(YAW) + z * Math.sin(YAW), z * Math.cos(YAW) - x * Math.sin(YAW)] // from the directions of the ridge to the map
    for (const [x, z, n, r] of [[-9.4, -5.4, 14, 2.3], [-0.3, -13, 14, 1.5], [-13, -3.4, 10, 2], [8.3, -12.6, 5, 0.8]]) kit.forest(ridge, x, z, r, n, { height: high, kind: (p, a, b, s, y) => kit.spruce(p, a, b, s, y, { snow: true, color: '#2c5a4b' }), size: 0.9, seed: n + x, skip: (a, b) => { const [u, v] = far(a, b); return Math.hypot(a, b) > R - 0.5 || (b > -10.4 && !inside(u, v)) || lots.some(([c, d]) => Math.hypot(u - c, v - d) < 0.85) || (b > -10.4 && lane(u, v) < 0.7) } })
    { // Tromsø's yellow wooden cathedral
      const c = kit.group(root, -1.7, G, 2.1); c.rotation.y = -1.17
      kit.house(c, '#e8cf7a', 0, 0, { w: 0.85, d: 1.3, h: 0.7, roof: '#ffffff', chimney: false, pitch: 0.7 }); kit.box(c, '#e8cf7a', 0.42, 1.25, 0.42, 0, 0, 0.72); kit.box(c, kit.window, 0.15, 0.26, 0.02, 0, 0.82, 0.93); kit.cone(c, '#6d7f78', 0.3, 0.95, 0, 1.25, 0.72, 4).rotation.y = Math.PI / 4
    }
    for (const [x, z] of [[2.6, -4.4], [7, -4.4], [10.2, -4.2], [3.2, 2.9], [2.6, 5.9], [0.2, 3.2], [0.4, 0.4], [-3.3, 7.6]]) kit.lamp(root, x, z, G)
    // Roald Amundsen in bronze, looking out over the quay and the sound.
    const bronze = '#5d6f66', [hx, hz] = at(69.64769, 18.95878), out = 1.2
    kit.disk(root, '#dbe3ea', 1.15, 0.03, hx, G, hz, 1.15, 32); kit.disk(root, '#a9a59e', 0.34, 0.6, hx, G, hz, 0.26, 8); const hero = kit.person(root, hx, G + 0.6, hz, { coat: bronze, trousers: bronze, skin: bronze, hair: bronze, size: 1.6, turn: out }); hero.g.userData.live = false; kit.cone(hero.g, bronze, 0.16, 0.34); kit.disk(hero.g, '#ffffff', 0.07, 0.02, 0, 0.53, 0, 0.04, 10)

    // ---------- ships at rest ----------
    for (const [x, z, turn, color] of [[1.2, -1.2, -0.5, '#ffffff'], [9.2, 0.7, 2.2, '#c8372d'], [12.1, 0.6, 1.4, '#3f7f9a'], [6.2, 10.6, 0.7, '#ffffff']] as const) kit.boat(root, x, z, { len: 0.95, color, turn })
    const berth = (x: number, z: number, turn: number, look: Parameters<typeof ship>[2]) => { const g = kit.group(root, x, 0, z); g.rotation.y = turn; ship(kit, g, look) }
    berth(1.9, 0.2, 1.9, { len: 1.7, masts: 1, tall: 1.5, hull: '#3c4a63' })
    berth(3.6, 1.2, 0.35, { len: 1.6, masts: 1, tall: 1.4, hull: '#8f3327', nest: false })
    berth(8.2, -1.5, 0.1, { len: 2, masts: 2, tall: 1.7, hull: '#2f5d6b', nest: false })
    berth(10.6, 11, 0.9, { len: 2.6, masts: 2, tall: 2.1, hull: '#2f5d6b' })
    for (const [x, z, r] of [[1.9, 14.9, 0.4], [1.6, 12, 0.3], [-1.9, 14.9, 0.3]]) floe(kit, root, r, x, z, x, 0.09)

    // ---------- the Polar Museum ----------
    const wharf = kit.live(root, 4.6, 0, -4.2), red = '#b0322a'
    for (const x of [-1, -0.35, 0.35, 1]) for (const z of [1.1, 1.6]) kit.disk(wharf, '#5f4a3a', 0.07, 0.5, x, -0.08, z, 0.07, 8)
    kit.box(wharf, '#7d6650', 2.5, 0.1, 3.1, 0, G + 0.02, 0.2)
    const barn = kit.group(wharf, 0, G + 0.1, 0.15), wall = 1.65, half = 1.15
    kit.cut(barn, red, [[-half, 0], [half, 0], [half, wall], [0, wall + 1.15], [-half, wall]], 2.8)
    for (const s of [-1, 1]) { const r = kit.box(barn, '#f4f8fb', 1.75, 0.1, 3.05, s * 0.6, wall + 0.53, 0); r.rotation.z = -s * Math.PI / 4 }
    for (const y of [0.5, 1, 1.5]) kit.box(barn, '#97281f', 2.32, 0.03, 2.82, 0, y, 0)
    for (const [w, h, y] of [[0.6, 0.72, 0], [0.5, 0.52, 0.98], [0.42, 0.42, 1.72]]) { kit.box(barn, '#f6efe0', w + 0.1, h + 0.06, 0.05, 0, y, 1.4); kit.box(barn, '#5a2a22', w, h, 0.08, 0, y, 1.4) }
    for (const s of [-1, 1]) { for (const y of [0.32, 1.12]) { kit.box(barn, '#f6efe0', 0.38, 0.4, 0.05, s * 0.76, y - 0.03, 1.4); kit.box(barn, kit.window, 0.3, 0.34, 0.09, s * 0.76, y, 1.4) } for (const z of [-0.8, 0, 0.8]) for (const y of [0.32, 1.12]) { kit.box(barn, '#f6efe0', 0.05, 0.4, 0.38, s * 1.15, y - 0.03, z); kit.box(barn, kit.window, 0.09, 0.34, 0.3, s * 1.15, y, z) } }
    kit.box(barn, '#5f4a3a', 0.09, 0.1, 0.95, 0, wall + 0.72, 1.6)
    const rope = kit.live(wharf, 0, G + wall + 0.8, 2), cord = kit.live(rope), hook = kit.live(rope)
    kit.rod(cord, '#40343a', [0, 0, 0], [0, -1, 0], 0.014); kit.ball(hook, '#33394a', 0.05)
    const crate = kit.live(hook, 0, -0.42, 0), keg = kit.live(hook, 0, -0.45, 0), tusker = kit.live(hook, 0, -0.5, 0)
    kit.box(crate, '#c79a63', 0.42, 0.36, 0.42); kit.box(crate, '#8a5c38', 0.45, 0.05, 0.45, 0, 0.15, 0)
    kit.lathe(keg, '#a5713f', [[0, 0], [0.16, 0], [0.21, 0.2], [0.16, 0.4], [0, 0.4]]); for (const y of [0.09, 0.28]) kit.disk(keg, '#40343a', 0.2, 0.035, 0, y, 0)
    // A walrus for the exhibition. Papier mache, going by the grin.
    kit.lathe(tusker, '#9a6b52', [[0, 0], [0.3, 0.02], [0.32, 0.2], [0.2, 0.46], [0, 0.55]]); kit.ball(tusker, '#a87a60', 0.17, 0, 0.5, 0.08); kit.ball(tusker, '#c9a088', 0.1, -0.06, 0.45, 0.2, 0.075); kit.ball(tusker, '#c9a088', 0.1, 0.06, 0.45, 0.2, 0.075)
    for (const s of [-1, 1]) { kit.rod(tusker, '#fffbe9', [s * 0.07, 0.42, 0.26], [s * 0.08, 0.18, 0.29], 0.022); kit.ball(tusker, '#1f1a22', 0.024, s * 0.07, 0.58, 0.215); kit.ball(tusker, '#9a6b52', 0.13, s * 0.27, 0.1, 0.12, 0.05, 0.12) }
    const customs = kit.person(wharf, 0.72, G + 0.12, 1.95, { coat: '#24375e', trousers: '#24375e', size: 1.3 }); kit.disk(customs.head, '#24375e', 0.1, 0.05, 0, 0.11, 0); kit.box(customs.head, '#e2b04a', 0.17, 0.02, 0.05, 0, 0.11, 0.08); kit.box(customs.armR, '#fff6df', 0.12, 0.16, 0.02, 0.05, -0.22, 0.05)
    kit.box(wharf, '#8f765c', 2.7, 0.1, 0.7, 0, G + 0.02, 2.08); for (const x of [-1.2, -0.4, 0.4, 1.2]) kit.disk(wharf, '#5f4a3a', 0.07, 0.5, x, -0.08, 2.3, 0.07, 8)
    const guests = ['#ffc928', '#2f8fd0', '#e0442f', '#5b9a63'].map((c, i) => kit.person(wharf, 0, 0, 0, { coat: c, hat: ['#c8372d', '#ffffff', '#24304a', '#e2b04a'][i], size: 1.2 }))
    const plaque = card(wharf, 'POLARMUSEET 1978', 0.3, [0, 3.5, 1.7]), paid = card(wharf, 'DUTY: 1833', 0.26, [0, 3.45, 1.7])
    const loads: [T.Object3D, number][] = [[crate, 0.3], [keg, 2.9], [tusker, 5.5]]
    act('museum', wharf, {
      seconds: 11,
      cues: [...loads.map(([, s]): [number, () => void] => [s + 0.1, () => { for (let i = 0; i < 7; i++) sound.note(48 + i * 2, { voice: 'wood', dur: 0.1, vol: 0.1, delay: i * 0.17 }) }]), ...[1.9, 4.5].map((s): [number, () => void] => [s, () => sound.note(38, { voice: 'wood', dur: 0.4, vol: 0.3 })]), [7.3, () => { sound.tune('67 71 74 79:3', { bpm: 280, voice: 'brass' }); spark(by(wharf, 0, 2.9, 2.1), 40, ['#ffd76a', '#ffffff', '#e0442f']) }]],
      play(t) {
        let drop = 0.35, swing = 0
        loads.forEach(([g, s], i) => {
          const last = i === 2, k = ramp(t, s, s + 1.4), out = ramp(t, s + 1.6, s + 2)
          g.visible = t > s && t < (last ? 10.3 : s + 2); g.position.z = last ? 0 : -0.7 * out
          g.scale.setScalar(last ? 1.25 * pop(part(t, s, s + 0.3)) * (1 - ramp(t, 10, 10.3)) + 0.01 : Math.max(0.01, pop(part(t, s, s + 0.3)) * (1 - 0.6 * out)))
          if (g.visible) { drop = lerp(1.5, last ? 0.75 : 0.45, k); swing = 0.12 * Math.sin(t * 5) * (1 - out) }
        })
        cord.scale.y = drop; hook.position.y = -drop; rope.rotation.z = swing
        customs.g.visible = t < 6.4; customs.armR.rotation.x = -1.5 * hold(t, 0.3, 0.6, 6, 6.3) + 0.25 * boing(t, 1.9, 24) + 0.25 * boing(t, 4.5, 24); customs.head.rotation.x = -0.45 * hold(t, 0.7, 1.2, 5.9, 6.2); customs.g.rotation.y = -0.6 * hold(t, 0.2, 0.5, 6, 6.3)
        show(paid, t, 0.4, 5.6); show(plaque, t, 7.3, 10.7)
        guests.forEach((p, i) => { p.g.visible = t > 6.6 + i * 0.2 && t < 10.6; go(p, t, [[6.6 + i * 0.2, 1.75, 1], [7 + i * 0.2, 1.4, 2.15], [7.9 + i * 0.2, [-1.12, -0.68, 0.66, 1.1][i], 2.15], [10.6, [-1.12, -0.68, 0.66, 1.1][i], 2.15]], i > 1 ? -0.7 : 0.7, G + 0.12); p.head.rotation.x = -0.4 * ramp(t, 8, 8.4); cheer(p, hold(t, 8.2 + i * 0.1, 8.5 + i * 0.1, 10, 10.4) * (0.8 + 0.2 * Math.sin(t * 13 + i))) })
      },
      focus: 0.33, look: [0, 1.5, 1],
    })

    // ---------- Skansen ----------
    const fort = kit.live(root, 5.3, G, -8.1); fort.rotation.y = 0.9
    kit.disk(fort, '#e4ebf2', 2.15, 0.42, 0, 0, 0, 1.8, 36); kit.ring(fort, '#ffffff', 1.72, 0.12, 0, 0.42, 0).rotation.x = Math.PI / 2; kit.disk(fort, '#d7e0e9', 1.65, 0.03, 0, 0.41, 0)
    kit.house(fort, '#f0d9a0', -0.35, -0.65, { w: 1, d: 1.7, h: 0.6, y: 0.42, roof: '#ffffff', turn: Math.PI / 2 }); kit.house(fort, '#b0322a', 0.95, 0.15, { w: 0.65, d: 0.7, h: 0.5, y: 0.42, roof: '#ffffff', turn: -0.4 }); kit.house(fort, '#8a6a4c', -1.05, 0.35, { w: 0.55, d: 0.6, h: 0.42, y: 0.42, roof: '#ffffff', turn: 0.5, chimney: false })
    const pales = Array.from({ length: 26 }, (_, i) => { const a = (i / 26) * TAU, g = kit.live(fort, Math.cos(a) * 1.74, 0.42, Math.sin(a) * 1.74); g.rotation.y = -a; for (const z of [-0.14, 0, 0.14]) { kit.disk(g, '#8a5c38', 0.075, 0.62, 0, 0, z, 0.075, 7); kit.cone(g, '#a5713f', 0.075, 0.16, 0, 0.62, z, 7) } return g })
    const guards = [-0.1, 0.65].map((a) => { const p = kit.person(fort, Math.cos(a) * 1.4, 0.42, Math.sin(a) * 1.4, { coat: '#6b5a48', size: 1.35, hair: '#8b98a8' }); kit.cone(p.head, '#9aa6b4', 0.1, 0.16, 0, 0.09, 0); kit.rod(p.armR, '#6b4a35', [0.03, -0.45, 0.02], [0.03, 0.5, 0.02], 0.014); kit.cone(p.armR, '#c9d1d9', 0.035, 0.12, 0.03, 0.5, 0.02, 6); return p })
    const clerk = kit.person(fort, 0.25, 0.42, 1.05, { coat: '#24375e', trousers: '#f3ead6', size: 1.45 }); kit.cut(clerk.head, '#1f1a2a', [[-0.17, 0], [0.17, 0], [0, 0.12]], 0.1, 0, 0.12, 0); const desk = kit.live(fort, 0.25, 0.42, 1.38), pile = kit.live(desk, 0.1, 0.3, 0)
    kit.box(desk, '#8a5c38', 0.62, 0.3, 0.3); for (let i = 0; i < 9; i++) kit.box(pile, i % 2 ? '#fff6df' : '#e9dcbc', 0.22, 0.05, 0.18, 0.02 * Math.sin(i * 3), i * 0.05, 0)
    const long = kit.live(root, 11, 0, -12), oldFort = card(fort, 'AROUND 1250', 0.36, [0, 2.4, 0]), newFort = card(fort, '1789: CUSTOMS', 0.36, [0, 2.4, 0])
    kit.cut(long, '#6e4a36', [[-1, 0.62], [-0.72, 0.06], [0.72, 0.06], [1, 0.62], [0.72, 0.3], [-0.72, 0.3]], 0.36); kit.rod(long, '#8a5c38', [0, 0.1, 0], [0, 1.3, 0], 0.03); kit.box(long, '#f3ead6', 0.04, 0.6, 0.9, 0.03, 0.6, 0); for (const z of [-0.3, 0, 0.3]) kit.box(long, '#b0322a', 0.05, 0.6, 0.14, 0.03, 0.6, z)
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const d = kit.disk(long, i % 2 ? '#e2b04a' : '#b0322a', 0.1, 0.03, -0.5 + i * 0.25, 0.3, s * 0.2 - 0.015, 0.1, 10); d.rotation.x = Math.PI / 2 }
    act('skansen', fort, {
      seconds: 10,
      cues: [...Array.from({ length: 9 }, (_, i): [number, () => void] => [0.3 + i * 0.12, () => sound.note(40 + (i % 3) * 2, { voice: 'wood', dur: 0.15, vol: 0.2 })]), [1.9, () => sound.tune('50:2 57:3', { bpm: 150, voice: 'brass', vol: 0.12 })], [4.9, () => { sound.hiss({ from: 700, to: 200, dur: 0.6, vol: 0.2 }); spark(by(fort, 0, 0.7, 0), 40, ['#ffffff', '#dfe8f1'], 1.6, { spread: 1.5 }) }], ...[6.3, 6.8, 7.3, 7.8, 8.3].map((s): [number, () => void] => [s, () => sound.note(45, { voice: 'wood', dur: 0.12, vol: 0.28 })])],
      play(t) {
        pales.forEach((g, i) => { const k = pop(part(t, 0.2 + i * 0.045, 0.6 + i * 0.045)) * (1 - ramp(t, 4.7 + i * 0.02, 5.1 + i * 0.02)); g.visible = t > 0.2 && k > 0.01; g.scale.y = Math.max(0.01, k) })
        guards.forEach((p, i) => { show(p.g, t, 1.3 + i * 0.15, 5, 1.35); p.g.rotation.y = 1.1 + 0.3 * i + 0.25 * Math.sin(t * 2 + i); p.armR.rotation.x = -0.5 - 0.35 * hold(t, 2.2, 2.5, 4.2, 4.6) * Math.abs(Math.sin(t * 7)) })
        // The longship has a look, thinks better of it, and turns round.
        long.visible = t > 1.4 && t < 5.4; const a = ramp(t, 1.4, 2.9), b = ramp(t, 3.5, 5.3)
        long.position.set(lerp(11.2, 8.9, a) + 2.2 * b, 0.03 * Math.sin(t * 4), lerp(-11.2, -10.7, a) - 0.5 * b); long.rotation.set(0.05 * Math.sin(t * 3), 3.35 - Math.PI * ramp(t, 3.1, 3.9), 0); long.scale.setScalar(Math.max(0.01, part(t, 1.4, 1.8) * (1 - part(t, 5, 5.4))))
        show(oldFort, t, 0.8, 4.9); show(newFort, t, 5.5, 9.7); show(clerk.g, t, 5.4, 9.8, 1.45); show(desk, t, 5.6, 9.8)
        const stamps = part(t, 6.2, 8.6) * 5; clerk.armR.rotation.x = -1.1 - 0.9 * (t > 6 && t < 8.7 ? Math.abs(Math.cos(stamps * Math.PI)) : 0); clerk.armL.rotation.x = -1
        pile.scale.y = Math.max(0.05, 0.2 + 0.8 * ramp(t, 6.2, 8.5)); pile.rotation.z = -0.13 * Math.sin(t * 7) * ramp(t, 7.5, 8.5)
      },
      focus: 0.35, look: [0.6, 0.7, 0.2],
    })

    // ---------- Polaria ----------
    const polaria = kit.live(root, -5.6, G, 10.9); polaria.rotation.y = 0.55; const slabs = Array.from({ length: 6 }, (_, i) => { const g = kit.live(polaria, -1.55 + i * 0.52, 0, 0); kit.box(g, i % 2 ? '#e8eef4' : '#ffffff', 0.17, 2.25, 1.9, -0.085, 0, 0); kit.box(g, kit.window, 0.05, 1.6, 1.5, -0.2, 0.15, 0); return g })
    kit.box(polaria, '#7f9ab0', 3.1, 0.5, 1.5, 0.15, 0, -0.1); kit.box(polaria, kit.window, 2.9, 0.24, 1.54, 0.15, 0.12, -0.1)
    const pool = kit.live(polaria, -0.35, 0, 1.75), wet = kit.live(pool, 0.1, 0.05, 0)
    kit.disk(pool, '#c9d3dc', 0.72, 0.12, 0, 0, 0, 0.72, 28); kit.disk(pool, '#3f9fc0', 0.62, 0.02, 0, 0.115, 0, 0.62, 28)
    const pet = seal(kit, wet), giant = kit.person(polaria, -2.2, 0, 0.75, { coat: '#ffc928', hat: '#2f8fd0', size: 1.3 }), keeper = kit.person(polaria, 0.85, 0, 1.75, { coat: '#2f8fd0', hair: '#8a4a2a', size: 1.3 }), herring = kit.live(polaria)
    kit.ball(herring, '#b9c9d6', 0.13, 0, 0, 0, 0.045, 0.03); kit.cone(herring, '#8fa3b3', 0.06, 0.09, -0.12, -0.045, 0, 4).scale.z = 0.3; kit.rod(keeper.armL, '#8a5c38', [-0.03, -0.14, 0], [-0.03, -0.14, 0.45], 0.012); kit.ball(keeper.armL, '#e0442f', 0.06, -0.03, -0.14, 0.48)
    const lean = -0.52
    act('polaria', polaria, {
      seconds: 9.5,
      cues: [[0.2, () => sound.glide(120, 260, { dur: 0.9, type: 'triangle', vol: 0.12 })], ...slabs.map((_, i): [number, () => void] => [2.25 + i * 0.2, () => sound.note(52 - i * 2, { voice: 'wood', dur: 0.3, vol: 0.28 })]), [3.5, () => { sound.hiss({ from: 900, to: 200, dur: 0.6, vol: 0.2 }); spark(by(polaria, 1.4, 0.2, 0.7), 40, ['#ffffff', '#dfe8f1'], 1.6, { spread: 0.5 }) }], [4.3, () => { sound.hiss({ from: 1800, to: 400, dur: 0.5, vol: 0.18 }); spark(by(polaria, -0.35, 0.2, 1.8), 26, ['#ffffff', '#a9ddec'], 2.2) }], [5.2, () => sound.glide(1500, 420, { dur: 1.4, vol: 0.09 })], [7.2, () => { sound.tune('76 79 84:2', { bpm: 330, voice: 'glass' }) }]],
      play(t) {
        slabs.forEach((g, i) => { const rise = ramp(t, 0.2, 1.1), fall = part(t, 2.1 + i * 0.2, 2.5 + i * 0.2) ** 2; g.rotation.z = lean * (1 - rise + rise * fall) + 0.05 * boing(t, 2.5 + i * 0.2, 22, 7) })
        // One finger is enough.
        show(giant.g, t, 0.5, 4.2, 1.3); giant.g.position.x = lerp(-2.6, -2.05, ramp(t, 0.9, 1.7)); giant.g.rotation.y = t < 2.3 ? Math.PI / 2 : lerp(Math.PI / 2, 0.2, ramp(t, 2.6, 2.9)); giant.walk(t * 11, hold(t, 0.8, 0.9, 1.6, 1.7) * 0.7); giant.armR.rotation.x = -1.6 * hold(t, 1.8, 2.05, 2.4, 2.7); giant.armL.rotation.z = -2.6 * hold(t, 2.8, 3, 3.9, 4.1); giant.armR.rotation.z = 2.6 * hold(t, 2.8, 3, 3.9, 4.1)
        const s = hold(t, 4.2, 4.6, 8.9, 9.3); wet.position.y = lerp(-0.62, 0.32, s) + 0.28 * hop(t, 7.1, 7.6); pet.g.rotation.y = 0.5 * hold(t, 4.8, 5.1, 7.3, 7.6); pet.head.rotation.x = -0.45 * hold(t, 5.1, 5.4, 6.4, 6.6) - 0.5 * hold(t, 6.9, 7.1, 7.4, 7.6)
        pet.flips.forEach((f, i) => (f.rotation.z = (i ? 1 : -1) * hold(t, 7.7, 7.9, 8.8, 9) * (0.8 + 0.5 * Math.sin(t * 18)))); pet.g.visible = t > 4.1 && t < 9.4
        show(keeper.g, t, 3.7, 9.4, 1.3); keeper.g.rotation.y = -1.2; keeper.armL.rotation.x = -1.5 * hold(t, 4.7, 5, 6.5, 6.8); keeper.armR.rotation.x = -2.2 * hold(t, 6.6, 6.9, 7.2, 7.5)
        const f = part(t, 6.9, 7.3); herring.visible = t > 6.9 && t < 7.32; herring.position.set(lerp(0.7, -0.2, f), 0.75 + 0.75 * hop(f, 0, 1) + 0.35 * f, 1.85); herring.rotation.z = t * 14
      },
      focus: 0.3, look: [-0.1, 0.9, 0.8],
    })

    // ---------- the ship in the glass house ----------
    const dock = kit.live(root, -0.9, G, 9); dock.rotation.y = 0.45; const lid = kit.live(dock), old = kit.live(dock, 0, 0.12, 0), pane = kit.glass('#cfeaf5', 0.24), frame = '#e9f0f5'
    kit.box(dock, '#b9c2cc', 3.7, 0.06, 1.7)
    ship(kit, old, { len: 2.7, masts: 2, tall: 1.95, hull: '#a5713f', sails: false })
    kit.box(lid, pane, 3.5, 2.05, 0.02, 0, 0, 0.78); kit.box(lid, pane, 3.5, 0.02, 1.56, 0, 2.05, 0)
    for (const x of [-1.75, -0.58, 0.58, 1.75]) for (const z of [-0.78, 0.78]) kit.rod(lid, frame, [x, 0, z], [x, 2.05, z], 0.03)
    for (const z of [-0.78, 0.78]) kit.rod(lid, frame, [-1.75, 2.05, z], [1.75, 2.05, z], 0.035); for (const x of [-1.75, 1.75]) kit.rod(lid, frame, [x, 2.05, -0.78], [x, 2.05, 0.78], 0.035)
    const sea = Array.from({ length: 4 }, (_, i) => { const g = kit.live(dock, 0, 0, -0.75 + i * 0.5); for (let k = 0; k < 9; k++) kit.ball(g, i % 2 ? '#3d86a6' : '#2f6f92', 0.27, -1.8 + k * 0.45 + (i % 2) * 0.2, 0, 0, 0.17, 0.3); return g })
    const look = kit.person(old, 0.6, 1.72, 0, { coat: '#ffc928', hat: '#24304a', size: 1.15 }); kit.rod(look.armR, '#e2b04a', [0.03, -0.15, 0.02], [0.03, -0.38, 0.02], 0.025)
    const berg = kit.live(dock, 0, 0.1, 0.95); floe(kit, berg, 0.62, 0, 0, 2)
    const family = [-0.2, 0.22].map((x, i) => { const s = seal(kit, berg); s.g.position.set(x, 0.12, 0); s.g.scale.setScalar(i ? 0.5 : 0.85); return s }), seasons = card(dock, '33 SEASONS', 0.32, [0, 3, 0.5]), rest = card(dock, 'LAST TRIP: 1981', 0.32, [0, 3, 0.5])
    act('polstjerna', dock, {
      seconds: 10.5,
      cues: [[0.2, () => sound.glide(300, 620, { dur: 0.7, vol: 0.07 })], ...[1.1, 2.5, 3.9].map((s): [number, () => void] => [s, () => sound.hiss({ from: 600, to: 220, dur: 1.2, vol: 0.16 })]), [2.2, () => { sound.note(36, { voice: 'wood', dur: 0.6, vol: 0.35 }); spark(by(dock, 1.3, 0.3, 0.6), 30, ['#ffffff', '#cfeaff']) }], [4.6, () => sound.glide(380, 560, { dur: 0.3, type: 'triangle', vol: 0.1 })], [6.6, () => sound.tune('43:2 43:3', { bpm: 130, voice: 'brass', vol: 0.12 })], [8.8, () => sound.tune('72 67 64:3', { bpm: 200, voice: 'glass' })]],
      play(t) {
        const s = hold(t, 0.7, 1.4, 8, 8.8)
        lid.position.y = 3.4 * hold(t, 0.1, 0.9, 8.3, 9.2); lid.visible = !(t > 0.95 && t < 8.35)
        sea.forEach((g, i) => { g.visible = s > 0.01; g.position.set(0.22 * Math.sin(t * 2.4 + i * 1.7), lerp(-0.25, 0.1, s) + 0.07 * Math.sin(t * 3 + i * 1.4) * s, -0.75 + i * 0.5) })
        // Towards the seals, then slowly backwards: the age of hunting is over.
        old.position.set(s * (0.35 * hold(t, 1.4, 3.2, 6.6, 8)), 0.12 + s * (0.16 + 0.06 * Math.sin(t * 2.6)), 0); old.rotation.set(s * 0.08 * Math.sin(t * 2), 0, s * 0.09 * Math.sin(t * 2.6 + 1) + 0.1 * boing(t, 2.2, 9, 2))
        show(look.g, t, 1.2, 8.4, 1.15); look.g.rotation.y = 0.7 + 0.5 * Math.sin(t * 1.4) * (1 - ramp(t, 4, 4.5)); look.armR.rotation.x = -1.9 * hold(t, 1.6, 1.9, 5.2, 5.6); look.armL.rotation.z = -(2.2 + 0.5 * Math.sin(t * 13)) * hold(t, 6, 6.3, 7.8, 8.1)
        show(berg, t, 2.7, 8.6); berg.position.set(0.55 + 0.5 * ramp(t, 6.4, 8.4), 0.1 + 0.04 * Math.sin(t * 2.2), 1.15)
        family.forEach((f, i) => { f.g.rotation.y = -0.3 + 0.3 * Math.sin(t * 2 + i); f.flips[i ? 1 : 0].rotation.z = (i ? 1 : -1) * hold(t, 6.1, 6.4, 8, 8.2) * (1 + 0.5 * Math.sin(t * 14)) })
        show(seasons, t, 1.4, 5.8); show(rest, t, 5.9, 10.2)
      },
      focus: 0.32, look: [0, 1.2, 0.4],
    })

    // ---------- the last flight ----------
    const flight = kit.live(root), plane = kit.live(flight), hullC = '#c3ccd4', wingC = '#e3e7ea', lost = kit.live(flight), mist = [0, 1, 2].map((i) => kit.cloud(flight, 0, 0, 0, 1.2 + 0.3 * i, '#e4eaf2'))
    kit.ball(plane, hullC, 0.95, -0.1, 0.16, 0, 0.2, 0.2); kit.cone(plane, hullC, 0.17, 0.7, -0.75, 0.2, 0, 8).rotation.z = Math.PI / 2 - 0.2; kit.box(plane, '#40343a', 0.24, 0.05, 0.2, 0.4, 0.32, 0)
    kit.box(plane, wingC, 0.6, 0.05, 3, 0.1, 0.78, 0); kit.box(plane, wingC, 0.5, 0.04, 1.9, 0.1, 0.32, 0)
    for (const z of [-1.2, -0.7, 0.7, 1.2]) for (const x of [-0.12, 0.3]) kit.rod(plane, '#6b5a48', [x, 0.33, z * 0.75], [x, 0.8, z], 0.016)
    kit.cut(plane, wingC, [[-0.2, 0], [0.16, 0], [0.02, 0.5], [-0.2, 0.5]], 0.05, -1.2, 0.34, 0); kit.box(plane, wingC, 0.3, 0.04, 1, -1.2, 0.5, 0)
    const pod = (p: T.Object3D, x: number, y: number, z: number) => { kit.ball(p, '#8fa3b3', 0.3, x, y, z, 0.09, 0.09); kit.ball(p, '#e0442f', 0.1, x + 0.2, y, z, 0.07, 0.07) }
    for (const z of [-0.95, 0.95]) { kit.rod(plane, '#6b5a48', [0.1, 0.32, z * 0.9], [0.1, 0.1, z], 0.02); pod(plane, 0.1, 0.07, z) }
    kit.ball(plane, '#7d8791', 0.3, 0.1, 0.6, 0, 0.12, 0.13); const prop = kit.live(plane, 0.44, 0.6, 0); kit.box(prop, '#6b4a35', 0.03, 0.62, 0.07, 0, -0.31, 0); kit.box(prop, '#6b4a35', 0.03, 0.07, 0.62, 0, -0.035, 0)
    const pilot = kit.live(plane, 0.32, 0.34, 0); kit.ball(pilot, '#f0c09a', 0.085, 0, 0.05, 0); kit.ball(pilot, '#6b4a35', 0.092, -0.015, 0.075, 0, 0.075); const scarf = kit.live(pilot, -0.05, -0.02, 0); kit.box(scarf, '#e0442f', 0.3, 0.05, 0.03, -0.17, 0, 0)
    pod(lost, 0, 0, 0); kit.rod(lost, '#6b5a48', [-0.05, 0.05, 0], [-0.12, 0.3, 0.05], 0.02)
    const route = new T.CatmullRomCurve3([[9.4, 0.05, 7.8], [8.7, 0.05, 9.8], [7.2, 0.6, 12], [4.4, 2.4, 13.6], [0.4, 3.6, 12.6], [-4, 4.5, 7], [-6, 5.1, 0], [-7, 5.4, -7.5]].map((v) => new T.Vector3(...v))), off = new T.Vector3(), ahead = new T.Vector3()
    const moor = (t: number) => { plane.position.set(9.4, 0.05 + 0.03 * Math.sin(t * 1.7), 7.8); plane.rotation.set(0.03 * Math.sin(t * 1.2), -1.9, 0); prop.rotation.x = t * 5; scarf.rotation.y = 0.3 * Math.sin(t * 4) }
    // The camera flies along, stays with the mist for a while, and then has nothing to go back to but the sea.
    const gaze = kit.live(flight, 9.4, 0.8, 7.8), drift = new T.Vector3(8.7, -0.5, 7), beyond = new T.Vector3(-7, 4.4, -7)
    const path = (t: number) => { const k = part(t, 0.3, 6); return k < 0.35 ? (k * k) / 0.35 * 0.72 : 0.252 + (k - 0.35) / 0.65 * 0.748 } // how beyond along the route
    secret('latham', flight, {
      seconds: 13,
      cues: [[0.1, () => { for (let i = 0; i < 26; i++) sound.note(33 + i * 0.25, { voice: 'brass', dur: 0.16, vol: 0.07, delay: i * 0.16 }) }], ...[0.6, 1.1, 1.6].map((s): [number, () => void] => [s, () => { sound.hiss({ from: 1500, to: 500, dur: 0.5, vol: 0.12 }); spark(plane.getWorldPosition(new T.Vector3()), 14, ['#ffffff', '#cfeaff'], 1.1) }]), [4.4, () => sound.glide(130, 70, { dur: 1.8, type: 'sawtooth', vol: 0.03 })], [9, () => sound.tune('64:2 62:2 59:4', { bpm: 110, voice: 'glass', vol: 0.07 })]],
      play(t) {
        const u = path(t), gone = t >= 6 && t < 12.4
        if (t === 0 || t >= 12.4) { moor(0); plane.scale.setScalar(t === 0 ? 1 : Math.max(0.01, part(t, 12.4, 12.95))) }
        else {
          route.getPointAt(Math.min(1, u), off); route.getPointAt(Math.min(1, u + 0.02), ahead); if (u > 0.97) ahead.copy(off).add(route.getTangentAt(1))
          plane.position.copy(off); const d = ahead.sub(off).normalize(), roll = 0.3 * hold(t, 3, 3.8, 5.2, 5.8)
          plane.rotation.set(-roll, Math.atan2(-d.z, d.x) - 0.0, Math.asin(d.y) * 0.8, 'YXZ'); plane.scale.setScalar(Math.max(0.01, 1 - ramp(t, 5.4, 6))); prop.rotation.x = t * 40; scarf.rotation.y = 0.5 * Math.sin(t * 24)
        }
        if (t === 0 || t >= 12.4) plane.rotation.order = 'XYZ'
        plane.visible = !gone
        mist.forEach((c, i) => { show(c, t, 3.6 + i * 0.15, 9, 1.5); c.position.set(-7.6 + i * 1.1, 5.2 + 0.3 * (i % 2), -6.6 - 0.9 * i) })
        { const flying = Math.min(5.7, t); route.getPointAt(Math.min(1, path(flying)), gaze.position); gaze.position.y += 0.6; gaze.position.lerp(beyond, ramp(t, 4.6, 6)).lerp(drift, ramp(t, 6.8, 9)) }
        lost.visible = t > 7.6 && t < 12.5; lost.scale.setScalar(Math.max(0.01, 2.4 * ramp(t, 7.6, 8) * (1 - ramp(t, 12, 12.45)))); lost.position.set(lerp(7.3, 9.5, ramp(t, 7.8, 12.2)), 0.04 + 0.04 * Math.sin(t * 2.2), lerp(7.4, 6.9, ramp(t, 7.8, 12.2))); lost.rotation.set(0.15 * Math.sin(t * 1.8), 0.25 * Math.sin(t * 0.8), 0.12 * Math.sin(t * 2.4))
      },
      idle: moor, focus: 0.45, look: gaze, walk: [[0, 0, 34, 0.75], [1, 0, 34, 0.75], [5, -62, 20, 0.62], [6.8, -62, 20, 0.85], [9.4, 4, 36, 0.65], [13, 4, 36, 0.65]], photo: 4.8,
    })

    // ---------- just popping aboard ----------
    const south = facing(3.18, 5.6, 1.03), voyage = kit.live(south), fram = kit.live(voyage, -4.4, 0, 3.75), { deckY } = ship(kit, fram, { len: 3.4, masts: 3, tall: 2.5, hull: '#2c2a33', band: '#e9b23b', keel: '#5b2f28' })
    const captain = kit.person(fram, 0.55, deckY, 0.1, { coat: '#3f5a4a', hair: '#e0c27a', size: 1.45, turn: Math.PI }); kit.tube(captain.head, '#d9b45c', [[-0.09, 0.02, 0.08], [0, 0.045, 0.095], [0.09, 0.02, 0.08]], 0.02)
    const bernt = kit.person(voyage, 0, 0, 0, { coat: '#d8573c', trousers: '#33405a', hat: '#24375e', size: 1.5 }), beard = kit.live(bernt.head, 0, 0.03, 0.05); kit.cone(beard, '#b5713a', 0.085, 0.34, 0, -0.3, 0.02, 8).rotation.x = Math.PI; kit.ball(beard, '#b5713a', 0.08, 0, 0, 0.02, 0.05, 0.05); beard.children[0].position.y = 0.02
    const kitbag = kit.live(voyage, -2.02, G + 0.08, 3.1); kit.ball(kitbag, '#6f9e8b', 0.15, 0, 0.13, 0, 0.17)
    const pack = kit.live(voyage, 0, 0, 0); for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; floe(kit, pack, 0.62, Math.cos(a) * 1.75, Math.sin(a) * 0.95, i, 0.13) }
    const dates = [['8.30 PM', 0.3, 1.6], ['10 PM', 1.7, 3], ['1893', 4, 5], ['1894', 5, 6], ['1895', 6, 7], ['1896', 7.2, 10.6]].map(([s, a, b]) => ({ g: card(voyage, s as string, 0.42, [0, 0, 0], { bg: '#24375e', ink: '#fff6df' }), a: a as number, b: b as number }))
    const roof = deckY + 0.47, deckhand: V3 = [-0.6, deckY, 0]
    kit.box(south, '#7d6650', 0.75, 0.1, 3.2, -2.2, G - 0.04, 2.5); for (let i = 0; i < 8; i++) kit.box(south, i % 2 ? '#8f765c' : '#a08768', 0.75, 0.02, 0.37, -2.2, G + 0.06, 1.13 + i * 0.39); for (const x of [-2.5, -1.9]) for (const z of [1.7, 2.8, 3.95]) kit.disk(south, '#5f4a3a', 0.06, 0.5, x, -0.08, z, 0.06, 8)
    secret('bentsen', voyage, {
      seconds: 10.8,
      cues: [[0.3, () => sound.tune('72 69', { bpm: 200, voice: 'wood', vol: 0.14 })], [1.8, () => sound.tune('41:3', { bpm: 110, voice: 'brass', vol: 0.16 })], ...[4, 5, 6].map((s): [number, () => void] => [s, () => { sound.hiss({ from: 2200, to: 900, dur: 0.8, vol: 0.1 }); sound.note(36, { voice: 'wood', dur: 0.3, vol: 0.25 }); spark(by(voyage, -5.4, 2.2, 4.2), 34, ['#ffffff', '#e8f3fa'], 0.8, { spread: 1.6, gravity: 1.4, life: 1.6 }) }]), [7.1, () => { sound.hiss({ from: 500, to: 1500, dur: 0.5, vol: 0.2 }); spark(by(voyage, -5.4, 0.3, 4.5), 40, ['#ffffff', '#a9ddec'], 2, { spread: 1.4 }) }], [9.3, () => sound.tune('67 72 76 79:2', { bpm: 300, voice: 'glass' })]],
      play(t) {
        const out = ramp(t, 2, 3.9) - ramp(t, 7.1, 9), ice = hold(t, 3.8, 4.4, 6.9, 7.3), stuck = ice * 0.13
        fram.position.set(lerp(-4.4, -5.4, out), 0.1 * ice, lerp(3.75, 4.3, out)); fram.rotation.set(-stuck, Math.PI + 0.35 * hold(t, 2, 3, 3.4, 4) - 0.35 * hold(t, 7.1, 8, 8.2, 9), 0.07 * ice); fram.updateMatrixWorld(true)
        captain.armR.rotation.x = -1.4 * hold(t, 1.2, 1.4, 1.9, 2.1); captain.head.rotation.y = 0.4 * Math.sin(t * 2) * ice
        const aboard = t > 1.3 && t < 9.2
        if (aboard) { off.set(...deckhand).applyMatrix4(fram.matrixWorld); bernt.g.position.copy(voyage.worldToLocal(off)); bernt.g.rotation.y = t < 2 ? 2.6 : t < 3.9 ? lerp(2.6, Math.PI, ramp(t, 2, 2.3)) : 0; bernt.walk(0, 0) }
        else if (t <= 1.3) go(bernt, t, [[0, -2.1, 3.7, G + 0.08], [0.5, -2.45, 3.75, G + 0.08], [0.95, -3.18, 3.75, roof], [1.3, -3.8, 3.75, deckY]], 0.5)
        else go(bernt, t, [[9.2, -3.8, 3.75, deckY], [9.45, -3.18, 3.75, roof], [9.75, -2.1, 3.7, G + 0.08], [10.8, -2.1, 3.7, G + 0.08]], 0.2)
        const panic = hold(t, 2.3, 2.5, 3.6, 3.9), glad = hold(t, 9.6, 9.8, 10.3, 10.6)
        bernt.armL.rotation.z = -(2.3 + 0.6 * Math.sin(t * 16)) * Math.max(panic, glad); bernt.armR.rotation.z = (2.3 - 0.6 * Math.sin(t * 16)) * Math.max(panic, glad)
        const hair = ramp(t, 4, 6.8); beard.visible = hair > 0 && t < 10.7; beard.scale.set(Math.max(0.01, hair), Math.max(0.01, hair * 1.35), Math.max(0.01, hair))
        pack.position.set(-5.4, lerp(-0.25, 0.02, ice), 4.3); pack.scale.set(lerp(1.7, 1, ice), 1, lerp(1.7, 1, ice)); pack.visible = ice > 0.02
        dates.forEach(({ g, a, b }) => { show(g, t, a, b); g.position.set(fram.position.x, 3.15, fram.position.z) })
      },
      idle(t) { bernt.armR.rotation.x = -2.2 * Math.max(0, Math.sin(t * 0.9)) ** 4; fram.position.y = 0.02 * Math.sin(t * 1.3); captain.armR.rotation.x = -2.4 * Math.max(0, Math.sin(t * 0.9 - 0.8)) ** 4 },
      focus: 0.34, look: [-4.2, 1.2, 3.6], photo: 6.6,
    })

    // ---------- taxi to Svalbard ----------
    const islet: V3 = [4.5, 0, 6.2], tip = facing(2.98, 6.08, 1.342), trip = kit.live(tip)
    floe(kit, tip, 1.35, islet[0], islet[2], 5, 0.16); kit.ball(tip, '#9aa2ab', 0.4, islet[0] + 0.85, 0.1, islet[2] - 0.7, 0.3, 0.35); kit.ball(tip, '#ffffff', 0.3, islet[0] + 0.85, 0.32, islet[2] - 0.7, 0.13, 0.27)
    const hut = kit.live(trip, islet[0] + 0.2, 0.16, islet[2] - 0.35); kit.house(hut, '#7a5a42', 0, 0, { w: 0.85, d: 0.8, h: 0.5, roof: '#ffffff', turn: -0.15 }); for (let i = 0; i < 3; i++) kit.rod(hut, '#6b4a35', [-0.62 - i * 0.03, 0, 0.1 + i * 0.09], [-0.62, 0.55, 0.2], 0.022)
    const cab = kit.car(trip, '#23262f', 2.35, G + 0.08, 0.5); cab.scale.setScalar(1.75); kit.box(cab, kit.lit('#ffd23c'), 0.17, 0.06, 0.08, -0.02, 0.26, 0); kit.box(cab, '#e2b04a', 0.462, 0.03, 0.225, 0, 0.09, 0)
    const wanny = kit.person(trip, 0, 0, 0, { coat: '#7a3f5e', trousers: '#33405a', hair: '#7a4a2a', size: 1.5 }), cap = kit.live(wanny.head, 0, 0.12, 0), fur = kit.live(wanny.head, 0, 0.1, 0); kit.disk(cap, '#23262f', 0.095, 0.055); kit.box(cap, '#23262f', 0.13, 0.015, 0.07, 0, 0, 0.1); kit.ball(fur, '#d9cdb8', 0.115, 0, 0.01, -0.01, 0.085); for (const s of [-1, 1]) kit.ball(fur, '#d9cdb8', 0.035, s * 0.095, -0.07, 0, 0.065)
    const anders = kit.person(trip, 0, 0, 0, { coat: '#6b5a48', hat: '#8a6a4c', size: 1.5 }); kit.ball(anders.g, '#c9a26d', 0.11, 0, 0.27, -0.14, 0.15)
    const skiff = kit.boat(trip, 3.75, 2.75, { len: 1.5, color: '#e9b23b', cabin: '', turn: -Math.PI / 2 }), idea = card(trip, 'SVALBARD?', 0.32, [2.2, 1.95, 0.6]), sure = card(trip, 'TAXI', 0.26, [islet[0] + 0.1, 1.75, islet[2]], { bg: '#ffd23c', ink: '#23262f' })
    secret('taxi', trip, {
      seconds: 10,
      cues: [[0.2, () => sound.tune('60:.5 64:.5', { bpm: 200, voice: 'brass', vol: 0.1 })], [1.4, () => sound.tune('72 79', { bpm: 300, voice: 'glass' })], [2.2, () => sound.glide(90, 210, { dur: 0.9, type: 'sawtooth', vol: 0.06 })], [3.3, () => { sound.note(76, { voice: 'glass' }); spark(by(trip, 4.1, 1.2, 0.7), 16, ['#d9cdb8', '#ffffff']) }], [4.3, () => sound.hiss({ from: 900, to: 400, dur: 2, vol: 0.1 })], [7.7, () => { sound.tune('67 71 74 79:2', { bpm: 280, voice: 'glass' }); spark(by(trip, islet[0] + 0.3, 1.1, islet[2] - 0.4), 24, ['#ffffff', '#ffd23c']) }]],
      play(t) {
        const drive = ramp(t, 2.1, 3), riding = t > 2.05 && t < 3, sail = ramp(t, 4.2, 6.7), s = t > 9.5
        cab.position.x = s ? 2.35 : lerp(2.35, 3.35, drive); cab.scale.setScalar(s ? Math.max(0.01, 1.75 * part(t, 9.5, 9.95)) : 1.75); cab.position.y = G + 0.08 + (riding ? 0.03 * Math.abs(Math.sin(t * 20)) : 0)
        const from: V3 = [3.75, 0.02, 2.6], bx = lerp(from[0], islet[0] - 1, sail), bz = lerp(from[2], islet[2] + 0.35, sail)
        // The skiff waits at the end of the quay.
        skiff.position.set(bx + 0.35 * Math.sin(sail * Math.PI), 0.03 * Math.sin(t * 5) * (sail > 0 && sail < 1 ? 1 : 0), bz); skiff.rotation.set(0, -Math.PI / 2 + 0.2 * Math.sin(sail * Math.PI * 2), 0); skiff.scale.setScalar(s ? Math.max(0.01, part(t, 9.5, 9.95)) : 1)
        for (const [p, side] of [[wanny, -1], [anders, 1]] as const) {
          const first = side < 0
          if (t < 3) go(p, t, first ? [[0, 2.75, 0.92], [2, 2.75, 0.92]] : [[0.1, 1.2, 0.8], [1, 1.95, 0.9], [2, 1.95, 0.9]], first ? -0.3 : 1.1, G + 0.08)
          else if (t < 4.2) go(p, t, [[3, 4.15 + side * 0.25, 0.72, G + 0.08], [3.7, 4.15 + side * 0.25, 0.72, G + 0.08], [4.2, 3.75, 2.6 + side * 0.3, 0.18]], 0)
          else if (t < 6.8) { p.g.position.set(skiff.position.x, 0.18 + skiff.position.y, skiff.position.z - side * 0.3); p.g.rotation.y = 0.3; p.walk(0, 0) }
          else go(p, t, [[6.8, islet[0] - 1, islet[2] + 0.35, 0.18], [7.4, islet[0] - 0.3 - side * 0.22, islet[2] + 0.55, 0.16], [10, islet[0] - 0.3 - side * 0.22, islet[2] + 0.55, 0.16]], 0.1)
          p.g.visible = !riding && (first ? true : t > 0.1 && t < 9.6)
        }
        if (s) { go(wanny, 0, [[0, 2.75, 0.92], [2, 2.75, 0.92]], -0.3, G + 0.08) }
        wanny.g.scale.setScalar(1.5 * (t > 9.2 ? (s ? Math.max(0.01, part(t, 9.5, 9.95)) : Math.max(0.01, 1 - part(t, 9.2, 9.5))) : 1)); anders.g.scale.setScalar(Math.max(0.01, 1.5 * pop(part(t, 0.1, 0.4)) * (1 - part(t, 9.2, 9.55)) + 0.01))
        const hat = t > 3.3 && !s, toss = part(t, 3.2, 3.8); cap.visible = !hat || toss < 1; cap.position.set(0, 0.12 + (hat ? 0.75 * hop(toss, 0, 1) + 0.1 : 0), hat ? -0.8 * toss : 0); cap.rotation.x = hat ? toss * 9 : 0; fur.visible = hat
        anders.armR.rotation.x = -2.2 * hold(t, 1, 1.2, 1.9, 2.05); wanny.armR.rotation.z = (2.3 + 0.4 * Math.sin(t * 12)) * hold(t, 7.5, 7.8, 9, 9.2); anders.armL.rotation.z = -2.3 * hold(t, 7.7, 7.9, 9, 9.2); wanny.head.rotation.y = -0.7 * hold(t, 1, 1.2, 1.9, 2.05)
        show(idea, t, 1.1, 2.3); show(sure, t, 7.7, 9.6)
      },
      idle(t) { wanny.armR.rotation.z = Math.max(0, Math.sin(t * 1.1)) ** 2 * (2.3 + 0.4 * Math.sin(t * 9)) },
      focus: 0.4, look: [3.6, 0.7, 3.2], photo: 8.5,
    })

    // ---------- the polar bear king ----------
    const camp = kit.live(root, -0.4, 0, 13.6); camp.rotation.y = 0.9; floe(kit, camp, 1.75, 0, 0, 3, 0.16)
    const bears = [1.25, 0.72, 0.66].map((s) => ({ ...bear(kit, camp, s), s })), spots: V3[] = [[0.15, 0.16, -0.35], [-0.72, 0.16, 0.25], [0.9, 0.16, 0.5]], drifts = spots.map(([x, , z], i) => { const g = kit.live(camp, x, 0.16, z); kit.ball(g, '#ffffff', [0.62, 0.37, 0.35][i], -0.08, 0, 0, [0.44, 0.27, 0.25][i], [0.5, 0.31, 0.3][i]); return g })
    const rudi = kit.person(camp, 0, 0, 0, { coat: '#7d5a3c', trousers: '#4b3a30', hat: '#5b4030', size: 1.55 }); kit.ring(rudi.g, '#d9b98c', 0.09, 0.028, 0, 0.35, 0).rotation.x = Math.PI / 2; for (const s of [-1, 1]) kit.box(rudi.g, '#a5713f', 0.045, 0.02, 0.62, s * 0.05, -0.01, 0.05); kit.rod(rudi.armL, '#a5713f', [-0.05, 0.1, 0.02], [-0.05, -0.32, 0.05], 0.012); kit.box(rudi.head, '#8a8480', 0.1, 0.05, 0.04, 0, 0.015, 0.07)
    const past = card(camp, '713 BEARS', 0.4, [0, 2, 0]), law = card(camp, '1973: PROTECTED', 0.4, [0, 2, 0], { bg: '#2f6f5a', ink: '#ffffff' })
    const nap = (t: number) => bears.forEach((b, i) => { b.g.position.set(...spots[i]); b.g.position.y = 0.16 - 0.3 * b.s; b.g.rotation.y = [-0.5, -0.9, -2][i]; b.g.scale.setScalar(b.s); b.walk(0, 0); b.head.rotation.z = -0.25; drifts[i].scale.setScalar(1 + 0.03 * Math.sin(t * 1.4 + i)); drifts[i].visible = true })
    secret('king', camp, {
      seconds: 10.5,
      cues: [...[0.4, 0.8, 1.2, 1.6].map((s): [number, () => void] => [s, () => sound.hiss({ from: 2600, to: 1800, dur: 0.25, vol: 0.07 })]), [2, () => sound.tune('50:2 50:2', { bpm: 150, voice: 'brass', vol: 0.09 })], [5, () => sound.tune('60 64 67 72:3', { bpm: 240, voice: 'organ', vol: 0.1 })], [5.6, () => { sound.hiss({ from: 1600, to: 500, dur: 0.6, vol: 0.2 }); spots.forEach(([x, , z]) => spark(by(camp, x, 0.5, z), 18, ['#ffffff', '#e8f3fa'], 1.9, { spread: 0.3 })) }], [8, () => sound.glide(160, 90, { dur: 0.7, type: 'sawtooth', vol: 0.05 })]],
      play(t) {
        if (t < 5.6) nap(t)
        rudi.g.visible = t > 0.1 && t < 4.8; go(rudi, t, [[0.1, -1.5, -0.5], [1.7, -0.35, 0.75], [3.6, -0.35, 0.75], [4.8, 1.55, 0.15]], 0.15, 0.17); rudi.g.scale.setScalar(Math.max(0.01, 1.55 * part(t, 0.1, 0.5) * (1 - part(t, 4.4, 4.8)))); rudi.armR.rotation.z = 2.5 * hold(t, 2, 2.3, 3, 3.3)
        show(past, t, 1.8, 4.6); show(law, t, 4.9, 10.1)
        // The hunter is gone, and the snow gets up and shakes itself.
        if (t >= 5.6) bears.forEach((b, i) => {
          const w = ramp(t, 5.6 + i * 0.25, 6.2 + i * 0.25), back = part(t, 9.9, 10.4), a = 0.6 + ramp(t, 6.6, 9.6) * 4.6 - i * (i > 1 ? 0.92 : 1.1), r = 1.12, stroll = ramp(t, 6.5, 7), [x, , z] = spots[i], on = t > 6.5 && t < 9.7
          b.g.position.set(lerp(x, Math.cos(a) * r, stroll) * (1 - back) + x * back, lerp(0.16 - 0.3 * b.s, 0.15, w * (1 - back)) + 0.25 * hop(t, 5.65 + i * 0.25, 6.2 + i * 0.25), lerp(z, Math.sin(a) * r * 0.75, stroll) * (1 - back) + z * back)
          b.g.rotation.y = lerp([-0.5, -0.9, -2][i], -a - Math.PI / 2, stroll) + (t < 6.7 ? 0.25 * Math.sin(t * 40) * hold(t, 6, 6.1, 6.4, 6.6) : 0); b.walk(t * 9 + i, on ? 0.5 : 0); b.head.rotation.z = 0.15 * Math.sin(t * 3 + i)
          drifts[i].visible = t > 9.95; drifts[i].scale.setScalar(Math.max(0.01, back))
        })
      },
      idle: nap, focus: 0.3, look: [0, 0.75, 0], photo: 8.2,
    })

    // ---------- out of office ----------
    const desk2 = kit.live(root, 8.9, G, -5.4); desk2.rotation.y = 0.9; const run = kit.live(desk2), booth = kit.group(desk2, -1.3, 0, 0.35)
    kit.disk(desk2, '#dbe5ee', 1.45, 0.02, 0.15, 0, 0, 1.45, 36)
    kit.box(booth, '#e9eef2', 0.5, 0.95, 0.5); kit.box(booth, '#c8372d', 0.52, 0.12, 0.52, 0, 0.2, 0); kit.box(booth, '#c8372d', 0.52, 0.12, 0.52, 0, 0.5, 0); kit.box(booth, kit.window, 0.3, 0.2, 0.54, 0, 0.66, 0); kit.box(booth, '#ffffff', 0.66, 0.1, 0.66, 0, 0.95, 0); kit.sign(booth, 'TOLL', 0.17, 0, 1.16, 0.3, { bg: '#24375e', ink: '#fff6df' })
    const sled = kit.live(run); for (const s of [-1, 1]) kit.rod(sled, '#a5713f', [-0.35, 0.04, s * 0.11], [0.35, 0.06, s * 0.11], 0.022); kit.box(sled, '#c79a63', 0.62, 0.05, 0.27, 0, 0.1, 0); kit.box(sled, '#6f7f8f', 0.3, 0.17, 0.22, 0.1, 0.15, 0); kit.ball(sled, '#e2b04a', 0.06, 0.1, 0.35, 0)
    const helmer = kit.person(desk2, 0, 0, 0, { coat: '#24375e', trousers: '#24375e', hair: '#8a6a4c', size: 1.5 }), lidcap = kit.live(helmer.head, 0, 0.12, 0), hood = kit.live(helmer.head); kit.disk(lidcap, '#24375e', 0.1, 0.05); kit.box(lidcap, '#e2b04a', 0.15, 0.02, 0.05, 0, 0, 0.09); const parka = kit.ring(hood, '#d9b98c', 0.085, 0.035, 0, 0.07, 0.02); parka.scale.y = 1.1; kit.ball(hood, '#9a6b42', 0.1, 0, 0.09, -0.035, 0.095)
    const box = kit.live(desk2, -0.55, 0, 0.75), lid2 = kit.live(box, 0, 0.4, -0.2), wag = kit.live(box, 0.14, 0.4, 0.1); kit.box(box, '#c79a63', 0.55, 0.4, 0.42); kit.box(box, '#8a5c38', 0.58, 0.06, 0.45, 0, 0.17, 0); kit.box(lid2, '#b5884f', 0.58, 0.05, 0.45, 0, 0, 0.2); kit.tube(wag, '#f4efe6', [[0, 0, 0], [0.05, 0.12, 0], [0, 0.24, 0], [-0.08, 0.2, 0]], 0.04)
    const team = ['#6d6a72', '#3a3440', '#b58a5a', '#8b98a8'].map((c) => dog(kit, run, c)), pole = kit.live(desk2, 0.35, 0, 0.05); kit.rod(pole, '#ffffff', [0, 0, 0], [0, 1.05, 0], 0.045); for (const y of [0.15, 0.5, 0.85]) kit.disk(pole, '#c8372d', 0.05, 0.16, 0, y, 0, 0.05, 10); kit.ball(pole, '#e2b04a', 0.11, 0, 1.12, 0)
    const leave = card(desk2, 'ON LEAVE', 0.3, [-1.1, 1.75, 0.5]), miss = card(desk2, '180 METRES!', 0.34, [0.35, 1.8, 0])
    const wagon = (g: T.Object3D, a: number, r: number) => { g.position.set(0.35 + Math.cos(a) * r, 0.02, 0.05 + Math.sin(a) * r * 0.85); g.rotation.y = Math.atan2(-Math.cos(a) * 0.85, -Math.sin(a)) }
    secret('hanssen', desk2, {
      seconds: 10,
      cues: [...[0.4, 0.8].map((s): [number, () => void] => [s, () => sound.note(43, { voice: 'wood', dur: 0.15, vol: 0.3 })]), [1.2, () => { spark(by(desk2, -0.55, 0.6, 0.75), 24, ['#c79a63', '#ffffff']); for (let i = 0; i < 6; i++) sound.glide(420 + 70 * (i % 3), 260, { dur: 0.1, type: 'square', vol: 0.04, delay: i * 0.17 }) }], ...[2.6, 3.7, 4.8].map((s): [number, () => void] => [s, () => { sound.hiss({ from: 2200, to: 1400, dur: 0.7, vol: 0.08 }); sound.glide(430, 280, { dur: 0.1, type: 'square', vol: 0.03, delay: 0.3 }) }]), [4.7, () => sound.tune('76 72 69:2', { bpm: 280, voice: 'wood', vol: 0.12 })], [9, () => sound.note(43, { voice: 'wood', dur: 0.15, vol: 0.3 })]],
      play(t) {
        const away = t > 1.7 && t < 8.3, a = 2.2 + part(t, 1.8, 8.2) * TAU * 2, near = hold(t, 3.8, 4.5, 5, 5.7), r = 1.15 - 0.62 * near
        const pack2 = t > 1.25 && t < 8.6, grow = Math.max(0.01, pop(part(t, 1.25, 1.6)) * (1 - ramp(t, 8.3, 8.6)))
        sled.visible = pack2; sled.scale.setScalar(grow * 1.15); wagon(sled, a, r)
        team.forEach((d, i) => { d.g.visible = pack2; d.g.scale.setScalar(grow * 1.15); wagon(d.g, a + (0.55 + Math.floor(i / 2) * 0.38) / r, r + (i % 2 ? 0.1 : -0.1)); d.run(away ? t * 20 + i : 0); d.tail.rotation.z = 0.4 * Math.sin(t * 16 + i) })
        if (away) { helmer.g.position.set(sled.position.x, 0.14, sled.position.z); helmer.g.rotation.y = sled.rotation.y + Math.PI / 2; off.set(-0.2, 0, 0).applyAxisAngle(new T.Vector3(0, 1, 0), sled.rotation.y); helmer.g.position.add(off) } else { helmer.g.position.set(-0.95, 0, 0.75); helmer.g.rotation.y = 0.9 }
        helmer.armR.rotation.x = away ? -1.4 : -1 * hold(t, 0.1, 0.3, 1, 1.2) - 0.8 * (Math.abs(boing(t, 0.4, 16, 6)) + Math.abs(boing(t, 0.8, 16, 6))) - hold(t, 8.7, 8.9, 9.2, 9.5); helmer.armL.rotation.x = away ? -1.4 : 0; helmer.head.rotation.y = away ? 0.9 * near : 0
        lidcap.visible = !away; hood.visible = away
        lid2.rotation.x = -2 * hold(t, 1.1, 1.3, 8.6, 8.9); wag.visible = !(t > 1.2 && t < 8.8); wag.rotation.z = 0
        show(pole, t, 2, 8.6); show(leave, t, 1.5, 8.3); show(miss, t, 4.5, 7.4); box.scale.setScalar(Math.max(0.01, 1 - hold(t, 1.8, 2.1, 8.2, 8.5)))
      },
      idle(t) { wag.rotation.z = 0.45 * Math.sin(t * 9) * (Math.sin(t * 0.8) > -0.3 ? 1 : 0) },
      focus: 0.29, look: [0, 0.95, 0.2], photo: 4.7,
    })

    // ---------- the town in its best hat ----------
    const salon = kit.live(root, 0.1, G, -4.7); salon.rotation.y = 0.75; const white = '#fff8ec'
    kit.house(salon, '#f2d48a', 0, 0, { w: 1.5, d: 1.2, h: 1.15, roof: '#ffffff', floors: 2, pitch: 0.42 }); kit.box(salon, white, 1.62, 0.07, 1.3, 0, 1.12, 0); for (const s of [-1, 1]) kit.box(salon, white, 0.08, 1.15, 0.05, s * 0.71, 0, 0.6)
    const hats = kit.live(salon, 0.85, 0, 0.75); [['#e58fa5', 0.2], ['#7fb7a8', 0.17], ['#8d7fc0', 0.14]].reduce((y, [c, r]) => { kit.disk(hats, c as string, r as number, 0.15, 0, y, 0, r as number, 16); kit.disk(hats, white, (r as number) + 0.015, 0.05, 0, y + 0.13, 0, (r as number) + 0.015, 16); return y + 0.18 }, 0)
    const ladies = ['#d9577a', '#3f8f86', '#6f5bb0'].map((c, i) => {
      const p = kit.person(salon, 0, 0, 0, { coat: c, trousers: c, hair: ['#7a4a2a', '#e0c27a', '#3b2a26'][i], size: 1.45 }), hat = kit.live(p.head, 0, 0.14, 0), sun = kit.live(p.armR, 0.03, -0.14, 0)
      kit.lathe(p.g, c, [[0, 0.02], [0.23, 0.02], [0.2, 0.09], [0.1, 0.2], [0.06, 0.24]], 0, 0, 0, 16); kit.ring(p.g, white, 0.21, 0.02, 0, 0.05, 0).rotation.x = Math.PI / 2
      kit.disk(hat, white, 0.17, 0.02); kit.disk(hat, c, 0.09, 0.09)
      if (i === 0) for (const s of [-1, 0, 1]) kit.ball(hat, '#ffd1dc', 0.05, s * 0.08, 0.17, 0, 0.12, 0.03)
      if (i === 1) for (let k = 0; k < 6; k++) kit.ball(hat, k % 2 ? '#ffc928' : '#e0442f', 0.045, Math.cos(k) * 0.1, 0.07, Math.sin(k) * 0.1)
      if (i === 2) { kit.cut(hat, '#6b4a35', [[-0.17, 0.12], [-0.11, 0], [0.11, 0], [0.19, 0.13]], 0.09, 0, 0.08, 0); kit.rod(hat, '#6b4a35', [0, 0.1, 0], [0, 0.42, 0], 0.012); kit.cut(hat, white, [[0.01, 0.14], [0.15, 0.17], [0.01, 0.38]], 0.015, 0, 0.02, 0) }
      kit.rod(sun, white, [0, 0, 0], [0, 0, 0.42], 0.01); const top = kit.cone(sun, i === 1 ? '#ffc928' : '#ffffff', 0.22, 0.1, 0, 0, 0.36, 10); top.rotation.x = Math.PI / 2; return { p, hat }
    })
    const tourist = kit.person(salon, 0, 0, 0, { coat: '#a08768', trousers: '#6b5a48', size: 1.5 }), topper = kit.live(tourist.head, 0, 0.12, 0); kit.disk(topper, '#2b2430', 0.13, 0.02); kit.disk(topper, '#2b2430', 0.08, 0.16); kit.box(tourist.armL, '#8a5c38', 0.2, 0.15, 0.08, -0.03, -0.32, 0)
    const bonjour = card(salon, 'GOD DAG!', 0.34, [0, 2.1, 0.9], { bg: '#fff6df', ink: '#b03050' }), dread = card(salon, 'BRRR?', 0.26, [1.2, 1.45, 1.1])
    secret('paris', salon, {
      seconds: 9.5,
      cues: [[0.3, () => sound.hiss({ from: 700, to: 300, dur: 0.9, vol: 0.08 })], [1.7, () => sound.tune('67 72 76 74 72 76 79:2 77 74 71 74 72:3', { bpm: 250, voice: 'glass', vol: 0.08 })], [4, () => { spark(by(salon, 0, 1.3, 1.2), 34, ['#ffb3c7', '#ffffff', '#ffd76a']) }], [5.4, () => sound.glide(400, 1100, { dur: 0.35, vol: 0.08 })]],
      play(t) {
        tourist.g.visible = t > 0.1 && t < 9.2; go(tourist, t, [[0.1, 2.1, 1.35], [1.5, 1.15, 1.35], [9.5, 1.15, 1.35]], -1.1, 0.08); tourist.g.scale.setScalar(Math.max(0.01, 1.5 * part(t, 0.1, 0.4) * (1 - part(t, 8.8, 9.2)))); tourist.g.position.x += 0.02 * Math.sin(t * 45) * hold(t, 1.2, 1.4, 2.2, 2.4)
        ladies.forEach(({ p, hat }, i) => {
          const s = 1.7 + i * 0.5, end = [0.45, -0.25, -0.95][i]; p.g.visible = t > s && t < 9.2
          const on = go(p, t, [[s, -0.36, 0.55], [s + 0.5, -0.36, 1], [s + 1.1, end, 1.42 - 0.08 * i], [9.5, end, 1.42 - 0.08 * i]], 0.25, 0.08)
          p.g.scale.setScalar(Math.max(0.01, 1.45 * part(t, s, s + 0.3) * (1 - part(t, 8.8, 9.2)))); if (!on && t > s) p.g.rotation.y = 0.25 + TAU * ramp(t, 4.3 + i * 0.15, 5.3 + i * 0.15); p.armR.rotation.x = -1.5; p.armR.rotation.z = 0.5; p.g.position.y += on ? 0.04 * Math.abs(Math.sin(t * 9)) : 0; hat.rotation.z = 0.1 * Math.sin(t * 5 + i)
        })
        show(dread, t, 0.9, 2.3); show(bonjour, t, 3.6, 8.9)
        const wow = part(t, 5.3, 5.9), bow = hold(t, 6.4, 6.8, 7.6, 8); topper.position.y = 0.12 + 0.8 * hop(wow, 0, 1); topper.rotation.y = wow * TAU; tourist.g.rotation.x = 0; tourist.head.rotation.x = 0.5 * bow; tourist.armR.rotation.x = -2.6 * hold(t, 6.1, 6.4, 7.6, 8); hats.rotation.z = 0
      },
      idle(t) { hats.rotation.z = 0.06 * Math.sin(t * 3) * Math.max(0, Math.sin(t * 0.7)) },
      focus: 0.27, look: [0.1, 0.85, 1], photo: 4.8,
    })

    // ---------- liquid bread ----------
    const brew = kit.live(root, -5, G, 3.5); brew.rotation.y = 0.85; const brick = '#d9a24a'
    kit.block(brew, brick, 2.2, 1.6, 1.2, 0.2, -0.3, { roof: '#ffffff', trim: '#fff4e2', lit: 0.8 }); kit.block(brew, '#c98f3d', 0.8, 2.2, 0.9, 1.4, -0.4, { roof: '#ffffff', lit: 0.8 }); kit.disk(brew, '#a84f38', 0.17, 2.9, -0.55, 0, -0.7, 0.12); kit.sign(brew, 'BREWERY 1877', 0.26, 0.1, 1.42, 0.35, { bg: '#24375e', ink: '#ffd76a' })
    const pot = kit.live(brew, 0.25, 0, 0.95); kit.lathe(pot, '#c77b3f', [[0, 0], [0.42, 0], [0.5, 0.15], [0.5, 0.4], [0.36, 0.6], [0.3, 0.64], [0, 0.64]]); kit.ring(pot, '#e2a05e', 0.33, 0.045, 0, 0.63, 0).rotation.x = Math.PI / 2; kit.disk(pot, '#6b4a35', 0.3, 0.02, 0, 0.63, 0)
    const foam = Array.from({ length: 9 }, (_, i) => { const g = kit.live(pot); kit.ball(g, i % 2 ? '#fff6df' : '#ffffff', 0.21 + 0.06 * dice(i), 0, 0, 0); return g })
    const ludwig = kit.person(brew, -0.75, 0, 1.05, { coat: '#ffffff', trousers: '#5b6470', size: 1.5, turn: 1 }); kit.disk(ludwig.head, '#ffffff', 0.09, 0.08, 0, 0.11, 0); kit.ball(ludwig.head, '#ffffff', 0.12, 0, 0.23, 0, 0.075); kit.tube(ludwig.head, '#6d4630', [[-0.08, 0.02, 0.07], [0, 0.04, 0.095], [0.08, 0.02, 0.07]], 0.02)
    const loaf = (p: T.Object3D) => { const g = kit.live(p); kit.ball(g, '#c98442', 0.17, 0, 0, 0, 0.09, 0.09); for (const x of [-0.07, 0, 0.07]) kit.box(g, '#f0cf98', 0.02, 0.02, 0.1, x, 0.075, 0); return g }, loaves = [0, 1, 2].map(() => loaf(brew)), basket = kit.live(brew, -1.15, 0, 1.2); kit.disk(basket, '#a5713f', 0.2, 0.2, 0, 0, 0, 0.27, 12)
    const drinkers = ['#c8372d', '#2f8fd0', '#5b9a63'].map((c) => { const p = kit.person(brew, 0, 0, 0, { coat: c, size: 1.4 }), m = kit.live(p.armR, 0.03, -0.2, 0.04); kit.disk(m, '#eaa52e', 0.055, 0.13, 0, 0, 0, 0.055, 10); kit.ball(m, '#ffffff', 0.065, 0, 0.14, 0, 0.04); return p }), flagpole = kit.live(brew, 1.25, 0, 1.15), may = card(brew, '17 MAY 1878', 0.3, [0.2, 2.55, 0.7]); kit.flag(flagpole, 0, 0, 0, { h: 1.5 })
    const spots2: V3[] = [[-1.15, 0.26, 1.2], [-1.08, 0.3, 1.26], [-1.22, 0.33, 1.14]]
    secret('mack', brew, {
      seconds: 9.5,
      cues: [...[0.5, 1.1, 1.7].map((s): [number, () => void] => [s, () => sound.glide(300, 700, { dur: 0.3, vol: 0.07 })]), ...[1, 1.6, 2.2].map((s): [number, () => void] => [s, () => { sound.note(41, { voice: 'wood', dur: 0.2, vol: 0.25 }); spark(by(brew, 0.25, 0.8, 1), 12, ['#eaa52e', '#fff6df'], 1.4) }]), ...Array.from({ length: 9 }, (_, i): [number, () => void] => [2.6 + i * 0.22, () => sound.glide(180 + i * 45, 320 + i * 70, { dur: 0.12, vol: 0.08 })]), [5.2, () => { sound.tune('67 67 72:2 71 72 74:3', { bpm: 230, voice: 'brass', vol: 0.09 }); spark(by(brew, 0.2, 1.7, 1.1), 44, ['#ba1f33', '#ffffff', '#1d3a72'], 2.4) }], [7, () => sound.tune('88 91', { bpm: 400, voice: 'glass' })]],
      play(t) {
        loaves.forEach((g, i) => { const k = part(t, 0.5 + i * 0.6, 1 + i * 0.6), [x, y, z] = spots2[i]; g.visible = k < 1 || t > 9.2; if (t > 9.2) { g.position.set(x, y, z); g.rotation.z = 0 } else { g.position.set(lerp(x, 0.25, k), lerp(y, 0.6, k) + 0.9 * hop(k, 0, 1), lerp(z, 0.95, k)); g.rotation.z = -k * 6 } })
        ludwig.armR.rotation.x = -2.4 * [0.5, 1.1, 1.7].reduce((m, s) => Math.max(m, hold(t, s - 0.2, s, s + 0.15, s + 0.35)), 0); cheer(ludwig, hold(t, 3.4, 3.7, 9, 9.3))
        const boil = hold(t, 2.3, 2.7, 4.7, 5); pot.rotation.z = 0.05 * Math.sin(t * 34) * boil; pot.scale.set(1 + 0.05 * Math.sin(t * 15) * boil, 1 - 0.05 * Math.sin(t * 15) * boil, 1 + 0.05 * Math.sin(t * 15) * boil)
        foam.forEach((g, i) => { const k = ramp(t, 2.6 + i * 0.22, 3.5 + i * 0.22) * (1 - ramp(t, 8.6, 9.2)), a = i * 2.4, out = i < 5 ? 0.17 : 0.42; g.visible = k > 0.01; g.scale.setScalar(Math.max(0.01, k)); g.position.set(Math.cos(a) * out, 0.62 + (i < 5 ? 0.14 + 0.09 * i : -0.18 * k) , Math.sin(a) * out) })
        drinkers.forEach((p, i) => { p.g.visible = t > 5 && t < 9.2; go(p, t, [[5, 2.4 + i * 0.25, 1.2], [6.2 + i * 0.1, 0.05 + i * 0.5, 1.72], [9.5, 0.05 + i * 0.5, 1.72]], 0.1, 0); p.g.scale.setScalar(Math.max(0.01, 1.4 * part(t, 5, 5.3) * (1 - part(t, 8.8, 9.2)))); if (t > 6.6) p.armR.rotation.x = -2.3 + 0.5 * Math.sin(t * 8 + i) })
        show(may, t, 5.2, 9.1); show(flagpole, t, 5.1, 9.2)
      },
      focus: 0.29, look: [0.1, 0.9, 1], photo: 7,
    })

    // ---------- how high are the lights? ----------
    const north = facing(-6 * Math.sin(YAW), -6 * Math.cos(YAW), YAW), watch = kit.live(north), posts: V3[] = [[-5.3, 0, -6.9], [4.4, 0, -6.6]].map(([x, , z]) => [x, up(x, z) - 0.04, z]), meet = new T.Vector3(-0.3, 5.3, -7.4)
    kit.house(north, '#e6c9a0', 5.6, -7.2, { w: 0.9, d: 0.9, h: 0.6, y: up(5.6, -7.2) - 0.15, roof: '#ffffff' }); kit.ball(north, '#cfd8e1', 0.32, 5.9, up(5.6, -7.2) + 0.75, -7.4)
    const wire = [0, 0.2, 0.4, 0.6, 0.8, 1].map((k): V3 => { const x = lerp(posts[0][0], posts[1][0], k), z = lerp(posts[0][2], posts[1][2], k) - 0.5 * Math.sin(k * Math.PI); return [x, Math.max(up(x, z), G) + 0.85, z] })
    for (let i = 0; i < 5; i++) { const a = wire[i], b = wire[i + 1]; kit.rod(north, '#6b4a35', [a[0], a[1] - 0.9, a[2]], [a[0], a[1] + 0.1, a[2]], 0.022); kit.tube(north, '#33394a', [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.12, (a[2] + b[2]) / 2], b], 0.01) } { const a = wire[5]; kit.rod(north, '#6b4a35', [a[0], a[1] - 0.9, a[2]], [a[0], a[1] + 0.1, a[2]], 0.022) }
    const teams = posts.map(([x, y, z], i) => {
      const p = kit.person(watch, x, y, z, { coat: i ? '#e2a63c' : '#c8372d', hat: i ? '#2f8fd0' : '#e2b04a', size: 1.6 }), s = i ? -1 : 1, cam = kit.live(watch, x + s * 0.42, y, z + 0.12), beam = kit.live(watch, x + s * 0.42, y + 0.62, z + 0.12), flash = kit.live(watch, x + s * 0.42, y + 0.75, z + 0.25)
      for (const a of [0, 2.1, 4.2]) kit.rod(cam, '#8a5c38', [Math.cos(a) * 0.16, -0.05, Math.sin(a) * 0.16], [0, 0.5, 0], 0.018); const c = kit.group(cam, 0, 0.58, 0); c.rotation.z = s * 0.7; kit.box(c, '#40343a', 0.26, 0.2, 0.2, 0, -0.1, 0); kit.rod(c, '#e2b04a', [s * 0.13, 0, 0], [s * 0.24, 0, 0], 0.06)
      kit.box(p.armL, '#1f1a22', 0.05, 0.13, 0.05, -0.03, -0.17, 0.02)
      const d = meet.clone().sub(beam.position); beam.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize()); const len = d.length(); for (let k = 0; k < 16; k++) kit.rod(beam, kit.lit('#ffe27a'), [0, (k / 16) * len, 0], [0, ((k + 0.6) / 16) * len, 0], 0.03)
      kit.halo(flash, '#ffffff', 3.2, 0, 0, 0, { strength: 1, always: true }); return { p, beam, flash, s }
    })
    const drop = kit.live(watch, meet.x, G, meet.z), tall = meet.y - G; for (let k = 0; k < 14; k++) kit.rod(drop, kit.lit('#ffffff'), [0, (k / 14) * tall, 0], [0, ((k + 0.55) / 14) * tall, 0], 0.028); const answer = card(watch, '100 KM', 0.62, [meet.x, 3.9, meet.z + 0.5], { bg: '#fff6df', ink: '#17603c' }), now = card(watch, 'NOW!', 0.5, [-0.3, 3.3, -6.6], { bg: '#ffd76a', ink: '#23262f' })
    for (const g of [answer, now]) { const m = (g.children[0] as T.Mesh).material as T.MeshStandardMaterial; if (m.map) { m.emissive.set('#ffffff'); m.emissiveMap = m.map; m.emissiveIntensity = 0.75 } }
    // Curtains of light: bright at the lower edge, fading upwards. Only from the front: from behind they would lie over the whole town.
    const veil = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false }), curtains = [0, 1, 2].map((i) => {
      const n = 60, pos: number[] = [], col: number[] = [], ix: number[] = [], tall2 = 2.6 + i * 0.5
      for (let k = 0; k <= n; k++) { const u = k / n, x = (u - 0.5) * (17 - i * 3), z = 0.8 * Math.sin(u * 7 + i * 2), e = Math.sin(u * Math.PI) ** 0.7 * (0.65 + 0.35 * Math.sin(u * 31 + i)); for (const [y, c] of [[0, [0.02, 0.14, 0.05]], [0.18, [0.12, 0.72, 0.26]], [0.45, [0.05, 0.34, 0.18]], [1, [0, 0, 0]]] as [number, number[]][]) { pos.push(x, y * tall2 + 0.35 * Math.sin(u * 5 + i), z); col.push(...c.map((v) => v * e)) } if (k < n) for (let r = 0; r < 3; r++) { const a = k * 4 + r; ix.push(a, a + 4, a + 1, a + 1, a + 4, a + 5) } }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(col, 3)); geo.setIndex(ix)
      const g = kit.live(north, 0, 5.3 + i * 0.5, -7.6 - i * 0.7), m = kit.mesh(g, geo, veil); m.userData.keep = true; m.raycast = () => {}; return g
    })
    let glow = 0
    every((t) => { const k = night(); veil.opacity = k * (0.6 + 0.4 * glow); curtains.forEach((g, i) => { g.visible = k > 0.02; g.position.x = 0.7 * Math.sin(t * 0.25 + i * 2); g.scale.set(1 + 0.05 * Math.sin(t * 0.5 + i), 1 + 0.16 * Math.sin(t * 0.8 + i * 1.7), 1) }) })
    secret('height', watch, {
      seconds: 10, when: 'night', otherwise: 'Two photographers, two cameras, one telephone, and nothing to photograph. They are waiting for the dark.',
      cues: [...[0.2, 0.75].map((s): [number, () => void] => [s, () => { for (let i = 0; i < 6; i++) sound.note(i % 2 ? 88 : 84, { dur: 0.07, vol: 0.07, delay: i * 0.055 }) }]), [2.7, () => { sound.note(96, { voice: 'wood', dur: 0.1, vol: 0.3 }); sound.hiss({ from: 3000, to: 900, dur: 0.4, vol: 0.18 }) }], [5, () => sound.tune('72 76 79 84:3', { bpm: 260, voice: 'glass' })]],
      play(t) {
        glow = hold(t, 0.5, 1.8, 9, 9.9)
        teams.forEach(({ p, beam, flash, s }, i) => { const call = hold(t, 0.4 + i * 0.7, 0.7 + i * 0.7, 3, 3.3); p.armL.rotation.set(-0.4 * call, 0, -2.6 * call); p.armR.rotation.z = (i ? 1 : 1) * 1.2 * hold(t, 2.3, 2.6, 2.9, 3.2) + 2.5 * hold(t, 5.2, 5.5, 9, 9.5); p.g.rotation.y = s * 0.45; p.head.rotation.x = -0.35 * hold(t, 3, 3.4, 9, 9.5); const k = ramp(t, 3, 4.6) * (1 - ramp(t, 9.2, 9.7)); beam.visible = k > 0.01; beam.scale.y = Math.max(0.01, k); const f = hold(t, 2.68, 2.74, 2.85, 3.25); flash.visible = f > 0.01; flash.scale.setScalar(Math.max(0.01, f)) })
        const d = ramp(t, 4.7, 5.3) * (1 - ramp(t, 9.2, 9.7)); drop.visible = d > 0.01; drop.scale.y = Math.max(0.01, d); show(now, t, 2.3, 3.6); show(answer, t, 5, 9.7)
      },
      idle: () => { glow = 0 },
      focus: 0.48, look: [-0.3, 3.9, -6.5], photo: 6,
    })

    // ---------- Verdensteatret: the train that comes out of the screen ----------
    const kino = kit.live(root, 0.4, G, -6.52); kino.rotation.y = 1.01 // the front door is on Storgata, on the far side
    kit.box(kino, '#7c3f38', 1.56, 0.06, 2.2); kit.box(kino, '#efe3c6', 1.56, 1, 0.12, 0, 0, -1.04); kit.box(kino, '#7a3f35', 0.4, 0.5, 0.04, 0, 0, -1.12)
    const painted = ['#3f7f6a', '#c98a3a', '#7a4a7e', '#b8503a'], folk: T.Group[] = []
    for (const s of [-1, 1]) {
      kit.box(kino, '#efe3c6', 0.07, 1, 2.1, s * 0.75, 0, 0); for (const z of [-0.7, 0, 0.7]) { kit.box(kino, '#fff8ec', 0.03, 0.34, 0.26, s * 0.79, 0.32, z); kit.box(kino, kit.window, 0.03, 0.28, 0.2, s * 0.8, 0.35, z) }
      for (let i = 0; i < 4; i++) { // the murals: trolls, kings and princesses
        const z = -0.72 + i * 0.44, c = painted[(i + (s > 0 ? 2 : 0)) % 4]; kit.box(kino, c, 0.02, 0.66, 0.4, s * 0.71, 0.2, z)
        const f = kit.live(kino, s * 0.68, 0.28, z); folk.push(f); const troll = (i + (s > 0 ? 1 : 0)) % 2 === 0
        kit.cone(f, troll ? '#8aa05a' : '#f0c8d0', 0.09, 0.26, 0, 0, 0, 7); kit.ball(f, troll ? '#a7b86a' : '#f0c09a', 0.065, 0, 0.3, 0); if (troll) kit.ball(f, '#d98d6a', 0.035, -s * 0.06, 0.29, 0); else kit.cone(f, '#ffd45e', 0.05, 0.08, 0, 0.35, 0, 5)
      }
    }
    kit.box(kino, kit.lit('#d9d6cc'), 1, 0.6, 0.03, 0, 0.32, -0.96); for (const s of [-1, 1]) kit.box(kino, '#a8322b', 0.16, 0.76, 0.06, s * 0.57, 0.22, -0.94)
    kit.box(kino, '#1f1a22', 0.36, 0.26, 0.14, 0.34, 0.06, -0.74); kit.box(kino, '#ffffff', 0.32, 0.02, 0.07, 0.34, 0.2, -0.65); const pianist = kit.person(kino, 0.34, 0.06, -0.5, { coat: '#1f1a22', hair: '#e9e4d8', size: 0.95, turn: Math.PI })
    const crowd = Array.from({ length: 9 }, (_, i) => { const x = -0.42 + (i % 3) * 0.42 + 0.08 * (Math.floor(i / 3) % 2), z = -0.12 + Math.floor(i / 3) * 0.4; kit.box(kino, '#9c3030', 0.34, 0.24, 0.06, x, 0.06, z + 0.13); const g = kit.live(kino, x, 0.1, z); kit.cone(g, ['#2f6fb0', '#d9a441', '#5b9a63', '#8a5a9e', '#c8573c'][i % 5], 0.12, 0.28, 0, 0, 0, 9); kit.ball(g, '#f0c09a', 0.08, 0, 0.3, 0); kit.ball(g, ['#6d4630', '#e0b04a', '#2b2430'][i % 3], 0.085, 0, 0.325, 0.02, 0.07); if (i % 3 === 1) { kit.disk(g, '#33254a', 0.13, 0.015, 0, 0.37, 0); kit.disk(g, '#33254a', 0.075, 0.07, 0, 0.38, 0) } return g })
    const loft = kit.live(kino), rear = kit.live(kino, 0, 0, 1.06); kit.box(rear, '#efe3c6', 1.56, 1, 0.07); for (const x of [-0.45, 0.45]) { kit.box(rear, '#fff8ec', 0.3, 0.36, 0.09, x, 0.3, 0); kit.box(rear, kit.window, 0.24, 0.3, 0.11, x, 0.33, 0) }
    kit.cut(loft, '#efe3c6', [[-0.78, 0], [0.78, 0], [0, 0.52]], 2.14, 0, 1, 0); for (const s of [-1, 1]) { const q = kit.box(loft, '#f7fafc', 1.02, 0.08, 2.34, s * 0.42, 1.24, 0); q.rotation.z = -s * 0.59 } const name = kit.sign(loft, 'VERDENSTEATRET', 0.2, 0, 1.13, 1.12, { bg: '#24375e', ink: '#ffd76a' }); name.name = 'name'
    // The front on Storgata: the name over the door, a row of bulbs, and what is on tonight. Three guests go in.
    { const g = kit.group(kino, 0, 0, -1.1); g.rotation.y = Math.PI; kit.box(g, '#8d6f3c', 1.5, 0.24, 0.05, 0, 0.67, 0.03); kit.sign(g, 'VERDENSTEATRET', 0.185, 0, 0.79, 0.06, { bg: '#24375e', ink: '#ffd76a' }); kit.box(g, '#24375e', 0.7, 0.05, 0.3, 0, 0.58, 0.15); kit.box(g, '#f7fafc', 0.72, 0.03, 0.31, 0, 0.63, 0.15); for (let i = 0; i < 7; i++) kit.ball(g, kit.lit('#ffe59a'), 0.022, -0.3 + i * 0.1, 0.57, 0.3); for (const [s, c] of [[-1, '#c8573c'], [1, '#3f7f6a']] as const) { kit.box(g, '#8d6f3c', 0.28, 0.4, 0.04, s * 0.5, 0.14, 0.03); kit.box(g, c, 0.23, 0.35, 0.05, s * 0.5, 0.165, 0.035); kit.cone(g, '#fff6df', 0.07, 0.2, s * 0.5, 0.2, 0.06, 8); kit.ball(g, '#fff6df', 0.045, s * 0.5, 0.42, 0.06) } kit.box(g, kit.glow('#ffe0a0', '#4a2a28'), 0.3, 0.44, 0.02, 0, 0.02, 0.05); kit.halo(g, '#ffc766', 1.8, 0, 0.6, 0.5, { strength: 0.5 }) }
    kit.sign(loft, '1916', 0.2, 0, 1.13, -1.09, { bg: '#efe3c6', ink: '#7a3f35' }).rotation.y = Math.PI
    const early = [['#2f6fb0', '#33254a', 1.5], ['#c8573c', '#e0b04a', 1.35], ['#5b9a63', '#2b2430', 1.5]].map(([coat, hair, size]) => { const p = kit.person(kino, 0, 0, 0, { coat: coat as string, hair: hair as string, size: (size as number) * 0.72 }); if (coat !== '#c8573c') { kit.disk(p.head, '#33254a', 0.12, 0.015, 0, 0.13, 0); kit.disk(p.head, '#33254a', 0.075, 0.09, 0, 0.14, 0) } return p })
    const tramp = kit.live(kino, 0, 0.36, -0.92), grey = '#3c3a3e'; kit.cone(tramp, grey, 0.07, 0.2, 0, 0.06, 0, 8); kit.ball(tramp, '#8f8c88', 0.045, 0, 0.28, 0); kit.disk(tramp, grey, 0.065, 0.012, 0, 0.31, 0); kit.disk(tramp, grey, 0.04, 0.05, 0, 0.32, 0); for (const s of [-1, 1]) kit.rod(tramp, grey, [0, 0.09, 0], [s * 0.05, 0, 0], 0.015)
    const loco = kit.live(kino), iron = '#2e2d32'; for (const [r, z] of [[0.21, -0.25], [0.21, 0]]) { const d = kit.disk(loco, iron, r, 0.27, 0, 0.3, z, r, 16); d.rotation.x = Math.PI / 2 } const face = kit.disk(loco, '#8f8c88', 0.17, 0.02, 0, 0.3, 0.27, 0.17, 16); face.rotation.x = Math.PI / 2; kit.ball(loco, kit.lit('#fff6d0'), 0.06, 0, 0.33, 0.3); kit.disk(loco, iron, 0.06, 0.2, 0, 0.48, 0.12, 0.09, 10); kit.cut(loco, '#8f8c88', [[-0.24, 0.02], [0.24, 0.02], [0.15, 0.15], [-0.15, 0.15]], 0.06, 0, 0, 0.27); for (const s of [-1, 1]) for (const z of [-0.2, 0.05]) { const w = kit.disk(loco, '#6d6a6e', 0.1, 0.04, s * 0.2, 0.1, z, 0.1, 12); w.rotation.z = Math.PI / 2 }
    const fin = card(kino, 'THE END', 0.24, [0, 1.5, -0.7], { bg: '#1f1a22', ink: '#ffffff' }); fin.rotation.y = 0 // square to the last stop of the camera
    act('cinema', kino, {
      seconds: 15.4,
      cues: [[0.3, () => sound.tune('72:1 76:1 79:2', { bpm: 200, voice: 'glass', vol: 0.09 })], [3.2, () => sound.glide(260, 520, { dur: 0.8, vol: 0.06 })], [6.3, () => sound.tune('72:.5 76:.5 79:.5 76:.5 72:.5 76:.5 79:.5 76:.5 74:.5 77:.5 81:.5 77:.5', { bpm: 210, voice: 'wood', vol: 0.12 })], [8.4, () => sound.tune('48 60 48 60 49 61 49 61 50 62 50 62 51 63 51 63', { bpm: 420, voice: 'wood', vol: 0.13 })], ...[8.5, 9, 9.4, 9.7, 10, 10.25].map((s): [number, () => void] => [s, () => sound.hiss({ from: 900, to: 300, dur: 0.18, vol: 0.12 })]), [10.5, () => { sound.tune('76 79 82', { bpm: 900, voice: 'brass', vol: 0.09 }); sound.hiss({ from: 500, to: 150, dur: 0.6, vol: 0.2 }); spark(by(kino, 0, 0.75, 0.15), 40, ['#ffffff', '#c9c6c0', '#8f8c88'], 1.4) }], [11.3, () => sound.tune('60 64 67 72:3', { bpm: 280, voice: 'wood', vol: 0.12 })], ...[11.5, 11.7, 11.9, 12.1, 12.3, 12.5].map((s): [number, () => void] => [s, () => sound.hiss({ from: 2600, to: 1500, dur: 0.09, vol: 0.08 })])],
      play(t) {
        // In from the street first. Then the camera flies round to the back, and the roof comes off for it.
        early.forEach((p, i) => { const k = ramp(t, 0.1 + i * 0.35, 1.7 + i * 0.4), on = part(t, 0.02, 0.2) * (1 - ramp(t, 1.6 + i * 0.4, 1.85 + i * 0.4)), [x, z] = [[-1.2, -1.9], [0.35, -2.3], [1.3, -1.8]][i]; p.g.visible = on > 0.01; p.g.scale.setScalar(Math.max(0.01, on * (i === 1 ? 0.97 : 1.08))); p.g.position.set(lerp(x, 0, k), 0.02, lerp(z, -1.16, k)); p.g.rotation.y = Math.atan2(-x, -1.16 - z); p.walk(t * 10, k > 0 && k < 1 ? 0.6 : 0) })
        const u = Math.max(0, t - 4.9), open = hold(t, 3.2, 4.5, 13.9, 15.1); loft.position.y = 2.6 * open; loft.visible = open < 0.98; rear.scale.y = Math.max(0.01, 1 - open); rear.visible = open < 0.98
        const walk = part(u, 1.3, 3.4); tramp.visible = walk > 0 && walk < 1; tramp.position.x = lerp(-0.42, 0.42, walk); tramp.position.y = 0.36 + 0.03 * Math.abs(Math.sin(u * 13)); tramp.rotation.z = 0.2 * Math.sin(u * 13)
        // It worked on every audience once.
        const c = part(u, 3.5, 5.6) ** 2.2; loco.visible = u > 3.5 && u < 5.62; loco.scale.setScalar(0.25 + 1.15 * c); loco.position.set(0, lerp(0.42, 0.42, c), lerp(-0.9, 0.1, c)); loco.rotation.z = 0.03 * Math.sin(u * 40)
        const duck = hold(u, 4.6, 5, 5.9, 6.3), cheer2 = hold(u, 6.4, 6.6, 8.3, 8.7); crowd.forEach((g, i) => { g.scale.y = 1 - 0.5 * duck; g.position.y = 0.1 + 0.16 * cheer2 * Math.abs(Math.sin(u * 8 + i)); g.rotation.x = 0.35 * duck; g.rotation.y = 0.2 * Math.sin(u * 1.7 + i) * (1 - duck) })
        const play2 = hold(u, 1.3, 1.5, 6.9, 7.2), fast = u > 3.4 && u < 5.7 ? 30 : 13; pianist.armL.rotation.x = -1.2 * play2 + 0.4 * play2 * Math.sin(u * fast); pianist.armR.rotation.x = -1.2 * play2 - 0.4 * play2 * Math.sin(u * fast); pianist.head.rotation.x = 0.2 * play2 * Math.sin(u * fast * 0.5)
        folk.forEach((f, i) => { f.position.y = 0.28 + 0.1 * cheer2 * Math.abs(Math.sin(u * 9 + i * 1.3)); f.rotation.x = 0.2 * cheer2 * Math.sin(u * 11 + i) })
        show(fin, u, 6.1, 8.9)
      },
      focus: 0.27, look: [0, 0.8, 0], walk: [[0, -188, 22, 0.5], [2.4, -188, 22, 0.5], [6, -340, 48, 0.6], [15.4, -340, 48, 0.6]], photo: 10.2,
    })

    // ---------- the library under the roof of a cinema ----------
    const lib = kit.live(root, -6.2, G, -2.5), S = 1.25, H0 = 1.1, H1 = 1.3; lib.rotation.y = YAW
    /** The height of the shell: four arches that lean on four feet. `r` runs from the middle out, `a` across an arch. */
    const vault = (r: number, a: number) => lerp(H0 + (H1 - H0) * r * r, H0 * (1 - r * r), a * a)
    const shell = kit.live(lib), across = (r: number) => Array.from({ length: 21 }, (_, i): [number, number] => { const a = -1 + i / 10; return [a * r * S, Math.max(0.03, vault(r, a))] })
    { const pos: number[] = [], col: number[] = [], n = 9, m = 14, v = (q: number, i: number, j: number, y: number) => { const r = (i / n) * 1.0, a = -1 + (2 * j) / m, x = a * r * S, z = r * S, c = [1, 0, -1, 0][q], s = [0, 1, 0, -1][q]; return [x * c + z * s, Math.max(0, vault(r, a)) + y, z * c - x * s] }
      for (let q = 0; q < 4; q++) for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) for (const [y, w] of [[0.09, 1], [0.02, 0.82]]) { const a = v(q, i, j, y), b = v(q, i, j + 1, y), c = v(q, i + 1, j, y), d = v(q, i + 1, j + 1, y); for (const p of w === 1 ? [a, c, b, b, c, d] : [a, b, c, b, d, c]) { pos.push(...p); col.push(w, w, w * 1.01) } }
      kit.mesh(shell, kit.colored(pos, col), '#ffffff') }
    for (let q = 0; q < 4; q++) { const g = kit.group(shell); g.rotation.y = (q * Math.PI) / 2; const e = across(1); for (let i = 0; i < 20; i++) kit.rod(g, '#e9eef3', [e[i][0], e[i][1] + 0.05, S], [e[i + 1][0], e[i + 1][1] + 0.05, S], 0.04) }
    kit.box(lib, '#c3ccd4', 2.7, 0.05, 2.7, 0, -0.01, 0)
    const pane2 = kit.glow('#ffd58a', '#86b6cb', 1.1), glazing = kit.live(lib), bricks: T.Group[] = []
    for (let q = 0; q < 4; q++) {
      const g = kit.group(glazing); g.rotation.y = (q * Math.PI) / 2; const e = across(0.86); kit.cut(g, pane2, e, 0.03, 0, 0, 0.86 * S); for (let i = 3; i < 18; i += 2) kit.box(g, '#ffffff', 0.025, e[i][1], 0.05, e[i][0], 0, 0.86 * S); kit.box(g, '#ffffff', 1.55, 0.03, 0.05, 0, 0.45, 0.86 * S)
      const h = kit.live(lib); h.rotation.y = (q * Math.PI) / 2; const w = kit.live(h, 0, 0.02, 0.88 * S); kit.cut(w, '#5a4a4c', e, 0.06); if (q === 0) { kit.sign(w, 'FOKUS KINO', 0.22, 0, 0.72, 0.04, { bg: '#1f1a22', ink: '#ffd76a' }); kit.box(w, '#2b2430', 0.4, 0.42, 0.08, 0, 0, 0) } bricks.push(w)
    }
    const spines = ['#c8372d', '#2f6fb0', '#e2a63c', '#5b9a63', '#8a5a9e', '#f3ead6'], cases = Array.from({ length: 6 }, (_, i) => { const g = kit.live(lib, -0.55 + (i % 3) * 0.55, 0.03, i < 3 ? -0.35 : 0.3); kit.box(g, '#c79a63', 0.44, 0.52, 0.12); for (let r = 0; r < 2; r++) for (let k = 0; k < 7; k++) kit.box(g, spines[(k * 5 + r + i) % 6], 0.045, 0.15 + 0.04 * dice(k, i + r), 0.15, -0.165 + k * 0.055, 0.04 + r * 0.25, 0); return g })
    const readers = ['#c8372d', '#ffc928', '#2f8fd0'].map((c, i) => { const p = kit.person(lib, 0, 0, 0, { coat: c, hat: ['#ffffff', '#24304a', '#e2a63c'][i], size: 1.25 }), b = kit.live(p.g, 0, 0.27, 0.17); for (const s of [-1, 1]) { const q = kit.box(b, '#fffdf4', 0.09, 0.015, 0.12, s * 0.045, 0, 0); q.rotation.z = s * 0.35 } kit.box(b, spines[i], 0.03, 0.02, 0.13, 0, -0.015, 0); p.g.visible = false; return p })
    const wild = [0, 1, 2, 3].map((i) => { const g = kit.live(lib), wings = [-1, 1].map((s) => { const w = kit.live(g); kit.box(w, '#fffdf4', 0.2, 0.02, 0.26, s * 0.1, 0.01, 0); kit.box(w, spines[i], 0.21, 0.015, 0.28, s * 0.105, -0.005, 0); return w }); g.visible = false; return { g, wings } })
    const before = card(lib, '1973: CINEMA', 0.32, [0, 2.1, 0]), after = card(lib, '2005: LIBRARY', 0.32, [0, 2.1, 0], { bg: '#2f6f5a', ink: '#ffffff' })
    act('library', lib, {
      seconds: 10.5,
      cues: [[0.3, () => sound.tune('60 67 72', { bpm: 240, voice: 'brass', vol: 0.08 })], [2.3, () => sound.glide(120, 420, { dur: 0.9, type: 'triangle', vol: 0.12 })], ...[3, 3.12, 3.24, 3.36].map((s): [number, () => void] => [s + 0.4, () => sound.note(36, { voice: 'wood', dur: 0.3, vol: 0.2 })]), ...cases.map((_, i): [number, () => void] => [4.2 + i * 0.16, () => sound.note(60 + [0, 4, 7, 12, 16, 19][i], { voice: 'wood', dur: 0.15, vol: 0.16 })]), [6.1, () => { sound.note(41, { voice: 'wood', dur: 0.4, vol: 0.3 }); spark(by(lib, 0, 0.2, 1.1), 24, ['#ffffff', '#cfeaff']) }], [6.6, () => sound.tune('72 76 79 84:3', { bpm: 280, voice: 'glass' })], ...[7, 7.4, 7.8, 8.2].map((s): [number, () => void] => [s, () => sound.hiss({ from: 2400, to: 1500, dur: 0.12, vol: 0.06 })])],
      play(t) {
        const old = hold(t, 0.1, 0.5, 9.9, 10), up2 = hold(t, 2.3, 3, 5.4, 6.1), glassed = t < 0.3 ? 1 - part(t, 0, 0.3) : ramp(t, 6.2, 6.9)
        shell.position.y = 0.95 * up2; shell.rotation.z = 0.04 * Math.sin(t * 5) * up2; glazing.scale.y = Math.max(0.01, glassed); glazing.visible = glassed > 0.02
        // The walls had to go. The roof stood perfectly well without them.
        bricks.forEach((w, i) => { const f = part(t, 3 + i * 0.12, 3.5 + i * 0.12) ** 2; w.visible = t > 0 && old > 0.02 && t < 3.9; w.rotation.x = f * 1.5; w.scale.y = Math.max(0.01, old * (1 - 0.95 * part(t, 3.6, 3.9))) })
        cases.forEach((g, i) => { const k = pop(part(t, 4.2 + i * 0.16, 4.6 + i * 0.16)) * (1 - ramp(t, 9.8, 10.3)); g.visible = k > 0.02; g.scale.set(1, Math.max(0.01, k), 1) })
        readers.forEach((p, i) => { const s = 6.6 + i * 0.25, x = -0.75 + i * 0.75; p.g.visible = t > s && t < 10.1; go(p, t, [[s, x * 0.6, 1.15], [s + 0.8, x, 1.75 + 0.12 * (i % 2)], [10.5, x, 1.75 + 0.12 * (i % 2)]], 0.1, 0.03); p.g.scale.setScalar(Math.max(0.01, 1.25 * part(t, s, s + 0.3) * (1 - part(t, 9.7, 10.1)))); p.armL.rotation.x = p.armR.rotation.x = -1.25; p.head.rotation.x = 0.35 })
        wild.forEach(({ g, wings }, i) => { const k = part(t, 6.7 + i * 0.2, 9.8), a = k * TAU * 1.4 + i * 1.5; g.visible = k > 0 && k < 1; g.position.set(1.5 * Math.cos(a), 1.25 + 0.35 * Math.sin(k * 7 + i) + 0.5 * hop(k, 0, 1), 1.5 * Math.sin(a)); g.rotation.set(0, -a, 0); g.scale.setScalar(Math.max(0.01, Math.min(1, k * 6, (1 - k) * 6))); wings.forEach((w, j) => (w.rotation.z = (j ? 1 : -1) * (0.2 + 0.6 * Math.sin(t * 13 + i)))) })
        show(before, t, 0.5, 2.6); show(after, t, 6.4, 9.9)
      },
      focus: 0.28, look: [0, 1, 0.3],
    })

    // ---------- the hotel on the quay, shaped like the ships that call there ----------
    { const deck = (y: number, a: number, b: number, w: number, h: number) => { const plan = (g: number): [number, number][] => [[a - g, -w - g], [b - 0.55, -w - g], [b + g * 1.6, 0], [b - 0.55, w + g], [a - g, w + g]]; kit.area(inn, '#f3f6f8', plan(0), { y, h, soft: false }); kit.area(inn, kit.window, plan(0.015), { y: y + h * 0.35, h: h * 0.36, soft: false }); kit.area(inn, '#d5dde3', plan(0.04), { y: y + h - 0.03, h: 0.03, soft: false }) }, inn = kit.group(root, 2.5, G, 3.0); inn.rotation.y = -0.12
      deck(0, -1.05, 1.2, 0.4, 0.34); deck(0.34, -1.05, 1.05, 0.38, 0.34); deck(0.68, -0.95, 0.75, 0.34, 0.32); deck(1, -0.7, 0.35, 0.28, 0.28); kit.box(inn, '#c8372d', 0.26, 0.34, 0.26, -0.45, 1.28, 0); kit.sign(inn, 'ISHAVSHOTEL', 0.17, -0.1, 0.84, 0.36, { bg: '#24375e', ink: '#ffffff' }) }

    // ---------- people on Storgata, traffic on the bridge ----------
    const mall = new T.CatmullRomCurve3(street.map(([x, z]) => new T.Vector3(x, G + 0.03, z))), folks = ['#c8372d', '#2f8fd0', '#e2b04a', '#5b9a63', '#8a5a9e'].map((c, i) => kit.person(root, 0, 0, 0, { coat: c, hat: ['#24304a', '#ffffff', '#c8372d'][i % 3], size: 1.25 })), dir = new T.Vector3()
    const traffic = ['#c8372d', '#f3ead6'].map((c) => kit.car(root, c))
    every((t) => {
      folks.forEach((p, i) => { const s = (t * (0.011 + 0.002 * i) + i * 0.21) % 2, back = s > 1, k = 0.03 + 0.94 * (back ? 2 - s : s); mall.getPointAt(k, p.g.position); mall.getTangentAt(k, dir); if (back) dir.negate(); p.g.position.x += dir.z * 0.2; p.g.position.z -= dir.x * 0.2; p.g.rotation.y = Math.atan2(dir.x, dir.z); p.walk(t * 7 + i, 0.6) })
      traffic.forEach((c, i) => { const q = (t / 15 + i * 0.5) % 1, k = i ? 1 - q : q; span.getPointAt(k, c.position); span.getTangentAt(k, dir); if (i) dir.negate(); c.position.x += dir.z * -0.12; c.position.z += dir.x * 0.12; c.rotation.set(0, Math.atan2(-dir.z, dir.x), Math.asin(dir.y), 'YZX'); c.visible = q > 0.02 && q < 0.98 })
    })

    // ---------- a little life ----------
    const gulls = [0, 1, 2].map(() => kit.gull(root, 0, 0, 0, 1.4))
    every((t) => gulls.forEach((g, i) => { const a = t * (0.22 + i * 0.05) + i * 2.1, r = 3 + i; g.position.set(6 + Math.cos(a) * r, 3.3 + i * 0.35 + 0.2 * Math.sin(t + i), 2.5 + Math.sin(a) * r * 0.6); g.rotation.y = -a - Math.PI / 2; g.flap(t * 6 + i) }))
  },
})
