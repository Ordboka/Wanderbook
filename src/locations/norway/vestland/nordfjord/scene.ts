import * as T from 'three'
import { defineScene, type LocationInfo } from '@/core/types'
import type { World3D } from '@/engine/world'
import { TAU, dice } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import { coast } from './coast'
import { inland } from './inland'
import { EID, KRAAK, LOEN, MALOY, R, SQUEEZE, TURN, at, fairway, height, hornindal, land } from './land'
import { ground, trail } from './parts'
import place from './location'

type Ids = typeof place extends LocationInfo<infer K> ? K : never
export type Nordfjord = World3D<Ids>
/** Houses and people look this way: towards where the visitor starts. */
export const FRONT = -0.62

export default defineScene(place, {
  // From the south-west: the open sea and the headland on the left, the glacier on the right, and the fjord all the way between them.
  view: { yaw: -30, pitch: 41, distance: 47.5, target: [-0.6, 0, 0.6], portrait: { yaw: -62, pitch: 48, distance: 62, target: [0, 0, 0] } },
  sky: { day: ['#579fcd', '#e4eff2'] },
  build(world) {
    const { kit, root, every } = world
    kit.island(root, { r: R, squeeze: SQUEEZE, turn: TURN, top: kit.water('#1f6684', '#6fbdcb'), soil: '#2c6d92', rock: '#69707c' })
    // Bare and green by the sea, farmland along the fjord, ice at the top of it all.
    const alfot = at(61.75, 5.66) // Ålfotbreen, the white patch in the south
    const tint = ground({ fields: 70, trees: 480, rock: 950, snow: 1330, cliff: 1.45 })
    land.build(kit, root, (m, steep, wobble, x, z) => Math.hypot((x - alfot[0]) / 1.5, z - alfot[1]) < 0.95 + 0.25 * wobble ? '#f5f9fb' : tint(x < -13 ? Math.max(m, height(x, z) * 420) : Math.min(m, height(x, z) * 640 + 150), steep, wobble))
    const lake = kit.water('#23607c', '#5fa9b8')
    for (const [a, b] of hornindal) kit.disk(root, lake, 0.55, 0.012, a, 0, b)

    // ---------- roads: along the fjord, over the hill and out to the sea ----------
    const paved: P2[] = []
    const road = (pts: [number, number][]) => {
      const curve = new T.CatmullRomCurve3(pts.map(([a, b]) => { const [x, z] = at(a, b); return new T.Vector3(x, 0, z) })), fine = curve.getSpacedPoints(Math.ceil(curve.getLength() / 0.35)).map((v): P2 => [v.x, v.z])
      trail(kit, root, '#8b8780', fine, 0.085, (x, z) => Math.max(...[[0, 0], [0.06, 0], [-0.06, 0], [0, 0.06], [0, -0.06]].map(([a, b]) => height(x + a, z + b))), 0.03); paved.push(...curve.getSpacedPoints(120).map((v): P2 => [v.x, v.z]))
    }
    road([[61.9045, 6.74], [61.91, 6.62], [61.93, 6.56], [61.962, 6.535]]); road([[61.957, 6.36], [61.935, 6.22], [61.925, 6.1], [61.915, 6.02]]); road([[61.918, 5.96], [61.93, 5.8], [61.945, 5.62], [61.942, 5.42], [61.945, 5.28], [61.935, 5.17]])
    road([[61.86, 6.875], [61.85, 6.83], [61.836, 6.815], [61.815, 6.812]]); road([[62.044, 5.36], [62.02, 5.36], [61.985, 5.32], [61.95, 5.28]])

    const homes: P2[] = [], near = (x: number, z: number, r: number, ...spots: P2[]) => spots.some(([a, b]) => Math.hypot(x - a, z - b) < r)
    // ---------- villages ----------
    const paint = ['#fbf7ec', '#f4efe2', '#c8553d', '#e8c56a', '#fbf9f2', '#a8433a', '#dfe5e2']
    /** Small houses on level ground around a spot. */
    const village = (x: number, z: number, n: number, r: number, seed: number, clear: [number, number, number][] = []) => {
      const put: P2[] = []
      kit.halo(root, '#ffb45c', r * 2.6, x, height(x, z) + 0.2, z, { strength: 0.4 })
      for (let i = 0; i < 160 && put.length < n; i++) {
        const a = dice(i, seed) * TAU, d = Math.sqrt(dice(i, seed + 5)) * r, hx = x + Math.cos(a) * d, hz = z + Math.sin(a) * d
        if (!land.level(hx, hz, 0.15, 0.07) || put.some(([u, v]) => Math.hypot(u - hx, v - hz) < 0.47) || clear.some(([u, v, c]) => Math.hypot(u - hx, v - hz) < c) || near(hx, hz, 0.31, ...paved) || near(hx, hz, 0.4, ...homes)) continue
        put.push([hx, hz]); homes.push([hx, hz]); const w = 0.24 + 0.06 * dice(i, 3)
        kit.house(root, paint[Math.floor(dice(i, seed + 2) * 7)], hx, hz, { w, d: 0.32, h: 0.2 + 0.07 * dice(i, 4), y: height(hx, hz) - 0.03, turn: FRONT + (dice(i, 6) > 0.6 ? Math.PI / 2 : 0), roof: ['#75808a', '#9a5f4c', '#5a6068', '#8a6a5c'][i % 4], chimney: false })
      }
    }
    const church = (lat: number, lon: number, dx: number, dz: number, c = '#fbf9f2') => { const [a, b] = at(lat, lon), x = a + dx, z = b + dz, g = kit.group(root, x, height(x, z) - 0.02, z); homes.push([x, z], [x + 0.1, z - 0.12]); g.rotation.y = FRONT; g.scale.setScalar(0.62); kit.house(g, c, 0, -0.25, { w: 0.42, d: 0.7, h: 0.4, roof: '#3f4650', pitch: 0.7, chimney: false, door: false }); kit.box(g, c, 0.24, 0.7, 0.24, 0, 0, 0.2); kit.cone(g, '#3f4650', 0.2, 0.5, 0, 0.7, 0.2, 4).rotation.y = Math.PI / 4 }
    const spots: [number, number, number, number, number][] = [[61.9043, 6.7236, 13, 0.75, 3], [61.7771, 6.2156, 7, 0.6, 5], [61.8352, 6.8072, 7, 0.6, 7], [61.9666, 6.54, 6, 0.6, 9], [62.0443, 5.3475, 9, 0.7, 11], [61.8521, 6.6151, 5, 0.6, 13], [61.8063, 6.5192, 4, 0.6, 15], [61.9388, 5.4321, 4, 0.6, 17], [62.1196, 5.3178, 5, 0.6, 19], [62.1662, 5.1237, 3, 0.5, 21], [61.9, 5.62, 3, 0.7, 23]]
    church(61.9043, 6.7236, 0.35, -0.2); church(62.0443, 5.3475, 0.2, -0.15, '#f4efe2'); church(61.7771, 6.2156, 0.1, 0.1, '#c8553d')
    for (const [lat, lon, n, r, seed] of spots) village(...at(lat, lon), n, r, seed)

    // ---------- woods, where they grow: sheltered slopes inland, hardly any on the outer coast ----------
    const skip = (x: number, z: number) => { const m = land.metres(x, z), y = height(x, z); return y < 0.13 || near(x, z, 0.16, ...paved) || near(x, z, 0.3, ...homes) || m > 480 || land.out(x, z) > R - 1.2 || !land.level(x, z, 0.16, 0.24) || near(x, z, 1.35, EID, LOEN) || near(x, z, 0.62, MALOY, KRAAK) || x < -13 && dice(x, z) > 0.12 }
    for (const [x, z, r, n, birch] of [[-7, -1.5, 6, 190, 0], [4, 1.5, 6, 170, 1], [11, -1, 5, 120, 0], [15, 4.5, 4.5, 110, 1], [2, -5, 6, 130, 1], [-9, 1.5, 4, 70, 0], [-14, -7, 5, 60, 1], [7, 4.5, 5, 80, 0], [-2, 5, 4, 70, 0], [5, 7.5, 4, 110, 0], [10, 8, 3.5, 90, 1], [1, 7, 3, 70, 1]]) kit.forest(root, x, z, r, n, { height, skip, size: birch ? 0.4 : 0.46, seed: x + 30, kind: birch ? kit.tree : kit.spruce })

    // ---------- ships and boats ----------
    const head = (o: T.Object3D, dx: number, dz: number) => { if (dx || dz) o.rotation.y = Math.atan2(-dz, dx) }
    /** Sails up and down a line of places, turning at the ends. */
    const sail = (o: T.Object3D, pts: P2[], seconds: number, off = 0, bob = 0.012) => {
      const c = new T.CatmullRomCurve3(pts.map(([x, z]) => new T.Vector3(x, 0, z))), len = c.getLength(), p = new T.Vector3(), q = new T.Vector3()
      every((t) => { const k = ((t + off) / seconds) % 2, back = k > 1, u = back ? 2 - k : k, e = Math.min(0.999, Math.max(0.001, u)); c.getPointAt(e, p); c.getTangentAt(e, q).multiplyScalar(back ? -1 : 1); const near = Math.min(k % 1, 1 - (k % 1)) * len; o.position.set(p.x, bob * Math.sin(t * 2 + off), p.z); head(o, q.x, q.z); if (near < 0.25) o.rotation.y += (k % 1 > 0.5 ? -1 : 1) * Math.PI / 2 * (1 - near / 0.25) })
    }
    const cruise = kit.live(root), hull: P2[] = [[-0.62, -0.13], [0.4, -0.13], [0.7, 0], [0.4, 0.13], [-0.62, 0.13]]
    kit.area(cruise, '#22406b', hull, { y: -0.05, h: 0.17, soft: false }); for (let i = 0; i < 3; i++) { kit.box(cruise, kit.window, 0.95 - i * 0.1, 0.035, 0.225 - i * 0.02, -0.12, 0.12 + i * 0.085, 0); kit.box(cruise, '#ffffff', 0.98 - i * 0.1, 0.05, 0.24 - i * 0.02, -0.12, 0.155 + i * 0.085, 0) } kit.box(cruise, '#e2b04a', 0.14, 0.15, 0.1, -0.35, 0.37, 0)
    sail(cruise, fairway.slice(4), 95, 60)
    const ferry = kit.live(root); kit.box(ferry, '#f7f8f8', 0.44, 0.09, 0.2, 0, -0.02, 0); kit.box(ferry, '#2f8f6a', 0.46, 0.03, 0.21, 0, 0.07, 0); kit.box(ferry, '#f7f8f8', 0.24, 0.1, 0.16, 0, 0.1, 0); kit.box(ferry, kit.window, 0.25, 0.04, 0.165, 0, 0.14, 0)
    sail(ferry, [[1.55, 1.62], [2.15, 0.92]], 14)
    const trawler = kit.boat(root, 0, 0, { color: '#2f6f9f', len: 0.5 }); kit.rod(trawler, '#f0f2f2', [0.08, 0.08, 0], [0.08, 0.36, 0], 0.012); kit.rod(trawler, '#f0f2f2', [0.08, 0.34, 0], [-0.2, 0.2, 0], 0.008)
    sail(trawler, [at(61.916, 5.118), at(61.9, 5.1), at(61.89, 5.03), at(61.96, 4.93), at(62.02, 4.93)], 60, 10)

    // ---------- wind and birds on the outer coast ----------
    const rotors: T.Object3D[] = []
    for (const [lat, lon] of [[61.985, 5.03], [61.992, 5.045], [61.998, 5.025], [61.983, 5.055]]) { const [x, z] = at(lat, lon), g = kit.group(root, x, height(x, z), z); g.rotation.y = -1.1; kit.disk(g, '#f4f6f6', 0.022, 0.75, 0, -0.05, 0, 0.012, 8); const r = kit.live(g, 0, 0.72, 0.03); kit.ball(r, '#f4f6f6', 0.025); for (let i = 0; i < 3; i++) { const b = kit.group(r); b.rotation.z = (i * TAU) / 3; kit.box(b, '#ffffff', 0.022, 0.34, 0.008) } rotors.push(r) }
    every((t) => rotors.forEach((r, i) => { r.rotation.z = t * 2.2 + i }))
    const gulls = [[KRAAK[0], 2, KRAAK[1], 1.1], [MALOY[0], 1.1, MALOY[1], 0.9], [KRAAK[0] + 0.5, 1.7, KRAAK[1] + 0.6, 1.5]].map(([x, y, z, r], i) => ({ g: kit.gull(root, x, y, z, 0.6), x, y, z, r, i }))
    every((t) => gulls.forEach(({ g, x, y, z, r, i }) => { const a = t * 0.5 + i * 2; g.position.set(x + Math.cos(a) * r, y + 0.1 * Math.sin(t + i), z + Math.sin(a) * r); g.rotation.y = -a - Math.PI / 2; g.flap(t * 7 + i) }))

    coast(world); inland(world, village)
  },
})
