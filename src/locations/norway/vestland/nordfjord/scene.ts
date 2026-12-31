import * as T from 'three'
import { defineScene, type LocationInfo } from '@/core/types'
import type { World3D } from '@/engine/world'
import { TAU, dice, lerp, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import * as vehicles from '@/locations/norway/vehicles'
import { coast } from './coast'
import { inland } from './inland'
import { ALFOT, EID, KRAAK, LOEN, MALOY, R, SELJA, SQUEEZE, TURN, at, fairway, height, hornindal, land } from './land'
import { ground, tarn, trail } from './parts'
import place from './location'

type Ids = typeof place extends LocationInfo<infer K> ? K : never
export type Nordfjord = World3D<Ids>
/** Houses and people look this way: towards where the visitor starts. */
export const FRONT = -0.62

export default defineScene(place, {
  // From the south-west: the open sea and the headland on the left, the glacier on the right, and the fjord all the way between them.
  view: { yaw: -30, pitch: 41, distance: 47.5, target: [-0.6, 0, 0.6], portrait: { yaw: -62, pitch: 48, distance: 62, target: [0, 0, 0] } },
  outside: {},
  sky: { day: ['#579fcd', '#e4eff2'] },
  air: ['waves', 'gulls', 'wind', 'birds'],
  nearby: { horse: 'horses', briksdal: 'glacier', skylift: 'gondola', krakenes: 'foghorn', hoddevik: 'waves', sagastad: 'forge', bridge: 'hum' },
  build(world) {
    const { kit, root, every } = world
    kit.island(root, { r: R, squeeze: SQUEEZE, turn: TURN, top: kit.water('#1f6684', '#6fbdcb'), soil: '#2c6d92', rock: '#69707c' })
    // Bare and green by the sea, farmland along the fjord, ice at the top of it all.
    const tint = ground({ fields: 70, trees: 480, rock: 950, snow: 1330, cliff: 1.45 })
    land.build(kit, root, (m, steep, wobble, x, z) => { const ice = Math.hypot((x - ALFOT[0]) / 1.5, z - ALFOT[1]) + 0.12 * Math.sin(Math.atan2(z - ALFOT[1], x - ALFOT[0]) * 5) - 0.06 * wobble; return ice < 0.72 ? '#f5f9fb' : ice < 0.84 ? '#d5e6ec' : ice < 1.08 ? (wobble > 0.5 ? '#8f978f' : '#9ea397') : tint(x < -13 ? Math.max(m, height(x, z) * 420) : Math.min(m, height(x, z) * 640 + 150), steep, wobble) })
    const lake = kit.water('#23607c', '#5fa9b8')
    tarn(kit, root, lake, hornindal)

    // ---------- roads: along the fjord, over the hill and out to the sea ----------
    const paved: P2[] = []
    const road = (pts: P2[]) => {
      const curve = new T.CatmullRomCurve3(pts.map(([x, z]) => new T.Vector3(x, 0, z))), fine = curve.getSpacedPoints(Math.ceil(curve.getLength() / 0.35)).map((v): P2 => [v.x, v.z])
      trail(kit, root, '#8b8780', fine, 0.085, (x, z) => Math.max(...[[0, 0], [0.06, 0], [-0.06, 0], [0, 0.06], [0, -0.06]].map(([a, b]) => height(x + a, z + b))), 0.03); paved.push(...curve.getSpacedPoints(120).map((v): P2 => [v.x, v.z]))
    }
    // Stryn, round the deep lake, through Nordfjordeid and all the way out to the bridge at Måløy.
    road([at(61.9045, 6.74), at(61.91, 6.62), at(61.93, 6.56), [10.44, -2.45], [10.32, -3.02], [9.75, -3.2], [9, -3.04], [8.3, -2.8], [7.5, -2.52], [6.7, -2.14], [5.7, -1.68], [4.9, -1.44], [4.2, -1.26], [3.3, -1.18], [2.3, -1.2], [1.55, -1.38], [1.35, -1.8], [0.8, -1.99], [0.2, -1.99], [-0.36, -1.76], [-0.62, -1.36], [-0.76, -1.03], [-1.2, -0.98],
      at(61.93, 5.8), at(61.945, 5.62), at(61.942, 5.42), [-12.2, -1.14], [-12.9, -0.86], [-13.6, -0.86], [-14.4, -0.86], [-15.1, -0.84], [-15.64, -0.6]])
    // North to Selje; from Loen past Olden to the glacier; and to the ferry on both sides of the fjord.
    road([[-12.2, -1.14], [-12, -2], [-12.1, -2.9], [-12.35, -3.7], [-12.42, -4.5], [-12.24, -5.2], [-12.2, -5.6], [-12.14, -5.95]])
    road([[16.78, 1.24], [16.45, 1.42], [16.2, 1.72], [16.02, 2.1], [15.95, 2.5], [15.92, 2.95], [16.1, 3.4], [16.34, 3.8], [16.46, 4.4], [16.42, 5], [16.24, 5.5], [16, 6], [15.92, 6.4], [15.98, 7], [15.94, 7.4], [15.8, 7.75]])
    road([[1.55, -1.38], [1.7, -1], [1.77, -0.5], [1.75, 0], [1.45, 0.36], [0.9, 0.46], [0.4, 0.56], [0.24, 0.8], [0.15, 1]]); road([[2.62, 2.5], [2.95, 2.85], [3.4, 3.4], [3.9, 4.05], [4.2, 4.5]])

    const homes: P2[] = [], near = (x: number, z: number, r: number, ...spots: P2[]) => spots.some(([a, b]) => Math.hypot(x - a, z - b) < r)
    // ---------- villages ----------
    const paint = ['#fbf7ec', '#f4efe2', '#c8553d', '#e8c56a', '#fbf9f2', '#a8433a', '#dfe5e2']
    /** Small houses on level ground around a spot. */
    const village = (x: number, z: number, n: number, r: number, seed: number, clear: [number, number, number][] = []) => {
      const put: P2[] = [], gap = 0.55
      kit.halo(root, '#ffb45c', r * 2.6, x, height(x, z) + 0.2, z, { strength: 0.4 })
      for (let i = 0; i < 160 && put.length < n; i++) {
        const a = dice(i, seed) * TAU, d = Math.sqrt(dice(i, seed + 5)) * r, hx = x + Math.cos(a) * d, hz = z + Math.sin(a) * d
        if (!land.level(hx, hz, 0.15, 0.07) || put.some(([u, v]) => Math.hypot(u - hx, v - hz) < gap) || clear.some(([u, v, c]) => Math.hypot(u - hx, v - hz) < c) || near(hx, hz, 0.31, ...paved) || near(hx, hz, gap, ...homes)) continue
        put.push([hx, hz]); homes.push([hx, hz]); const w = 0.24 + 0.06 * dice(i, 3)
        kit.house(root, paint[Math.floor(dice(i, seed + 2) * 7)], hx, hz, { w, d: 0.32, h: 0.2 + 0.07 * dice(i, 4), y: height(hx, hz) - 0.03, turn: FRONT + (dice(i, 6) > 0.6 ? Math.PI / 2 : 0), roof: ['#75808a', '#9a5f4c', '#5a6068', '#8a6a5c'][i % 4], chimney: false })
      }
    }
    const church = (lat: number, lon: number, dx: number, dz: number, c = '#fbf9f2') => { const [a, b] = at(lat, lon), x = a + dx, z = b + dz, g = kit.group(root, x, height(x, z) - 0.02, z); homes.push([x, z], [x + 0.1, z - 0.14], [x - 0.06, z + 0.1]); g.rotation.y = FRONT; g.scale.setScalar(0.62); kit.house(g, c, 0, -0.25, { w: 0.42, d: 0.7, h: 0.4, roof: '#3f4650', pitch: 0.7, chimney: false, door: false }); kit.box(g, c, 0.24, 0.7, 0.24, 0, 0, 0.2); kit.cone(g, '#3f4650', 0.2, 0.5, 0, 0.7, 0.2, 4).rotation.y = Math.PI / 4 }
    const spots: [number, number, number, number, number][] = [[61.9043, 6.7236, 13, 0.75, 3], [61.7771, 6.2156, 7, 0.95, 5], [61.8352, 6.8072, 7, 0.6, 7], [61.9666, 6.54, 6, 0.6, 9], [61.8521, 6.6151, 5, 0.6, 13], [61.8063, 6.5192, 4, 0.6, 15], [61.9388, 5.4321, 4, 0.6, 17], [62.1196, 5.3178, 5, 0.6, 19], [62.1662, 5.1237, 3, 0.5, 21], [61.9, 5.62, 3, 0.7, 23]]
    church(61.9043, 6.7236, 0.35, -0.2); church(62.0443, 5.3475, 0.2, -0.15, '#f4efe2'); church(61.7771, 6.2156, 0.1, 0.1, '#c8553d')
    for (const [lat, lon, n, r, seed] of spots) village(...at(lat, lon), n, r, seed, [[...SELJA, 0.95]])
    village(-11.3, -6.2, 4, 0.55, 11) // Selje, on the green behind its church

    // ---------- woods, where they grow: sheltered slopes inland, hardly any on the outer coast ----------
    const skip = (x: number, z: number) => { const m = land.metres(x, z), y = height(x, z); return y < 0.13 || near(x, z, 0.16, ...paved) || near(x, z, 0.3, ...homes) || m > 480 || land.out(x, z) > R - 1.2 || !land.level(x, z, 0.16, 0.24) || near(x, z, 1.35, EID, LOEN) || near(x, z, 0.62, MALOY, KRAAK) || x < -13 && dice(x, z) > 0.12 }
    for (const [x, z, r, n, birch] of [[-7, -1.5, 6, 190, 0], [4, 1.5, 6, 170, 1], [11, -1, 5, 120, 0], [15, 4.5, 4.5, 110, 1], [2, -5, 6, 130, 1], [-9, 1.5, 4, 70, 0], [-14, -7, 5, 60, 1], [7, 4.5, 5, 80, 0], [-2, 5, 4, 70, 0], [5, 7.5, 4, 110, 0], [10, 8, 3.5, 90, 1], [1, 7, 3, 70, 1]]) kit.forest(root, x, z, r, n, { height, skip, size: birch ? 0.4 : 0.46, seed: x + 30, kind: birch ? kit.tree : kit.spruce })

    // ---------- ships and boats ----------
    const head = (o: T.Object3D, dx: number, dz: number) => { if (dx || dz) o.rotation.y = Math.atan2(-dz, dx) }
    /** Sails up and down a line of places, turning at the ends. */
    const sail = (o: T.Object3D, pts: P2[], seconds: number, off = 0, bob = 0.012, swing = 0.25) => {
      const c = new T.CatmullRomCurve3(pts.map(([x, z]) => new T.Vector3(x, 0, z))), len = c.getLength(), p = new T.Vector3(), q = new T.Vector3()
      every((t) => { const k = ((t + off) / seconds) % 2, back = k > 1, u = back ? 2 - k : k, e = Math.min(0.999, Math.max(0.001, u)); c.getPointAt(e, p); c.getTangentAt(e, q).multiplyScalar(back ? -1 : 1); const near = Math.min(k % 1, 1 - (k % 1)) * len; o.position.set(p.x, bob * Math.sin(t * 2 + off), p.z); head(o, q.x, q.z); if (near < swing) o.rotation.y += (k % 1 > 0.5 ? -1 : 1) * Math.PI / 2 * (1 - near / swing) })
    }
    const cruise = kit.live(root), hull: P2[] = [[-0.62, -0.13], [0.4, -0.13], [0.7, 0], [0.4, 0.13], [-0.62, 0.13]]
    kit.area(cruise, '#22406b', hull, { y: -0.05, h: 0.17, soft: false }); for (let i = 0; i < 3; i++) { kit.box(cruise, kit.window, 0.95 - i * 0.1, 0.035, 0.225 - i * 0.02, -0.12, 0.12 + i * 0.085, 0); kit.box(cruise, '#ffffff', 0.98 - i * 0.1, 0.05, 0.24 - i * 0.02, -0.12, 0.155 + i * 0.085, 0) } kit.box(cruise, '#e2b04a', 0.14, 0.15, 0.1, -0.35, 0.37, 0)
    sail(cruise, [...fairway.slice(4, 9), [10.6, 1.65]], 95, 60, 0.012, 0.9)
    const ferry = kit.live(root); vehicles.carFerry(kit, ferry, 'fjord1', 0.5)
    // It has a bow at both ends, so it never turns: it rests at one quay, crosses, and rests at the other.
    const dock: [P2, P2] = [[0.48, 1.22], [2.34, 2.28]], way = Math.atan2(-(dock[1][1] - dock[0][1]), dock[1][0] - dock[0][0])
    for (const [[x, z], s] of [[dock[0], -1], [dock[1], 1]] as [P2, number][]) { const q = kit.group(root, x, 0, z); q.rotation.y = way; kit.box(q, '#b9b4a8', 0.3, 0.1, 0.2, s * 0.42, -0.03, 0); kit.box(q, '#8b8780', 0.36, 0.012, 0.1, s * 0.44, 0.075, 0) }
    ferry.rotation.y = way
    every((t) => { const k = (t / 11) % 2, u = ramp(k > 1 ? 2 - k : k, 0.12, 0.88); ferry.position.set(lerp(dock[0][0], dock[1][0], u), 0.008 * Math.sin(t * 2), lerp(dock[0][1], dock[1][1], u)) })
    const trawler = kit.boat(root, 0, 0, { color: '#2f6f9f', len: 0.5 }); kit.rod(trawler, '#f0f2f2', [0.08, 0.08, 0], [0.08, 0.36, 0], 0.012); kit.rod(trawler, '#f0f2f2', [0.08, 0.34, 0], [-0.2, 0.2, 0], 0.008)
    sail(trawler, [at(61.916, 5.118), at(61.9, 5.1), at(61.89, 5.03), at(61.96, 4.93), at(62.02, 4.93)], 60, 10)

    // ---------- wind and birds on the outer coast ----------
    const rotors: T.Object3D[] = []
    for (const [lat, lon] of [[61.985, 5.03], [61.992, 5.045], [61.998, 5.025], [61.983, 5.055]]) { const [x, z] = at(lat, lon), g = kit.group(root, x, height(x, z), z); g.rotation.y = -1.1; kit.disk(g, '#f4f6f6', 0.022, 0.75, 0, -0.05, 0, 0.012, 8); const r = kit.live(g, 0, 0.72, 0.03); kit.ball(r, '#f4f6f6', 0.025); for (let i = 0; i < 3; i++) { const b = kit.group(r); b.rotation.z = (i * TAU) / 3; kit.box(b, '#ffffff', 0.022, 0.34, 0.008) } rotors.push(r) }
    every((t) => rotors.forEach((r, i) => { r.rotation.z = t * 2.2 + i }))
    const gulls = [[KRAAK[0], 2.6, KRAAK[1], 1.1], [MALOY[0], 1.1, MALOY[1], 0.9], [KRAAK[0] + 0.5, 2.4, KRAAK[1] + 0.6, 1.5]].map(([x, y, z, r], i) => ({ g: kit.gull(root, x, y, z, 0.6), x, y, z, r, i }))
    every((t) => gulls.forEach(({ g, x, y, z, r, i }) => { const a = t * 0.5 + i * 2; g.position.set(x + Math.cos(a) * r, y + 0.1 * Math.sin(t + i), z + Math.sin(a) * r); g.rotation.y = -a - Math.PI / 2; g.flap(t * 7 + i) }))

    coast(world); inland(world, village)
  },
})
