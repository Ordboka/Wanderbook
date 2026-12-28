import * as T from 'three'
import { defineScene } from '@/core/types'
import { dice, hold, lerp, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import { reindeer } from '../../shared'
import { stiff } from '../nordkapp/rest'
import { aurora, birch, camper, lavvu, pine, plane, smallCar, traffic, type Trip } from '../shared'
import { extras } from './extras'
import { AWAY, G, R, at, makeLand, type Site, type V2 } from './land'
import place from './location'
import { sights } from './sights'
import { makeStage } from './stage'
import { tales } from './tales'

const spots = {
  cathedral: at(69.9661, 23.2644), carvings: at(69.951, 23.183), museum: at(69.942, 23.183), market: at(69.9601, 23.2349), race: at(69.94, 23.385), copper: at(69.9376, 23.0282),
  haldde: at(69.9392, 22.923), slate: at(69.8534, 23.306), tirpitz: at(69.9535, 23.092), warmuseum: at(69.9306, 23.0163), airport: at(69.9776, 23.3471),
} satisfies Record<string, P2>
const site = ([x, z]: P2, r: number, y = G, soft?: number): Site => ({ x, z, r, y, soft })
// The real roads: E6 along the fjord, the old road to Kåfjord, and road 93 to Kautokeino.
const way = (...pts: V2[]) => pts.map(([a, b]) => at(a, b))
const roads = {
  e6west: way([70.045, 22.95], [70.0146, 23.03], [69.9984, 23.092], [69.9699, 23.1], [69.9488, 23.0648], [69.9449, 23.0473], [69.9311, 23.0886], [69.9272, 23.1135], [69.9338, 23.1281], [69.9473, 23.1787], [69.9525, 23.209], [69.96, 23.238], [69.9668, 23.2674], [69.9726, 23.2827], [69.9755, 23.31], [69.973, 23.36], [69.9627, 23.3922], [69.9616, 23.4042], [69.9709, 23.4409], [69.99, 23.489], [70.0148, 23.5362], [70.045, 23.54]),
  kafjord: way([69.9285, 23.09], [69.9275, 23.05], [69.931, 23.018]),
  south: way([69.9601, 23.24], [69.948, 23.238], [69.936, 23.235], [69.915, 23.25], [69.89, 23.25], [69.87, 23.262], [69.853, 23.275], [69.825, 23.27], [69.79, 23.27], [69.74, 23.29]),
  valley: way([69.9616, 23.4042], [69.945, 23.44], [69.9227, 23.497], [69.9, 23.55]),
}

export default defineScene(place, {
  // Seen from the fjord. The map is turned, so that the river comes towards you out of its canyon.
  view: { yaw: 0, pitch: 38, distance: 41, target: [0, 0.4, 1], portrait: { yaw: 0, pitch: 48, distance: 50, target: [0, 1.6, 1] } },
  outside: {},
  north: 360 - AWAY,
  sky: { day: ['#5e9fca', '#dcebf0'], night: ['#081029', '#2b4468'] },
  build(world) {
    const { kit, root, every, night } = world
    kit.island(root, { r: R, top: kit.water('#1e6787', '#5fb3c4'), soil: '#6f5a48', rock: '#5f656e' })
    const land = makeLand(kit, root, [site(spots.cathedral, 1), site(spots.carvings, 0.95), site(spots.museum, 0.45), site(spots.market, 0.75), site(spots.race, 1.35, 0.3), site(spots.copper, 1.1, 0.24), site(spots.warmuseum, 0.45, 0.24), site(spots.slate, 1, 0.75), site(spots.haldde, 0.6, 2.5, 0.8), site(spots.airport, 0.7)])
    const { height, deck, road, wet } = land, stage = makeStage(world, height, spots)
    const lanes = Object.fromEntries(Object.entries(roads).map(([id, p]) => [id, road('#6b6e75', p, id.startsWith('e6') ? 0.2 : 0.16)])) as Record<keyof typeof roads, T.CatmullRomCurve3>
    sights(stage); tales(stage); extras(stage)

    // ---------- the town ----------
    // One strip of town between the fjord and the river: Bossekop, the centre by the church, Elvebakken. Farms and houses follow the river inland.
    const taken: [x: number, z: number, r: number][] = [...([['cathedral', 1.05], ['carvings', 1.3], ['museum', 0.6], ['market', 1], ['race', 1.6], ['copper', 1.35], ['warmuseum', 0.6], ['slate', 1.3], ['haldde', 0.9]] as const).map(([k, r]): [number, number, number] => [...spots[k], r])]
    const lines = Object.values(lanes).map((l) => l.getSpacedPoints(110)), runway: [V2, V2] = [at(69.978, 23.318), at(69.9755, 23.362)]
    const clear = (x: number, z: number, r: number) => Math.hypot(x, z) < R - 0.5 && height(x, z) > 0.1 && wet(x, z) > 0.45 + r && taken.every(([a, b, c]) => Math.hypot(x - a, z - b) > c + r) && lines.every((l) => l.every((v) => Math.hypot(x - v.x, z - v.z) > (r > 0.15 ? 0.25 : 0.12) + r)) && [0, 0.25, 0.5, 0.75, 1].every((k) => Math.hypot(x - lerp(runway[0][0], runway[1][0], k), z - lerp(runway[0][1], runway[1][1], k)) > 0.3 + r)
    const paints = ['#d9a441', '#c14b38', '#f3efe4', '#5f8aa5', '#6f9a6b', '#e3c9a0', '#b8583f', '#8fb0bd'], roofs = ['#4c4f56', '#6a4a42', '#5b5f66']
    const home = (x: number, z: number, turn: number, i: number, size = 1) => { const y = height(x, z); kit.box(root, '#8f8b83', 0.31 * size, 0.3, 0.4 * size, x, y - 0.31, z).rotation.y = turn; kit.house(root, paints[i % 8], x, z, { w: 0.33 * size, d: 0.42 * size, h: 0.25 * size, y: y - 0.02, turn, roof: roofs[i % 3], pitch: 0.62, chimney: i % 3 === 0 }) }
    const village = (lat: number, lon: number, n: number, wide: number, seed = 1, facing = 0) => { const [x, z] = at(lat, lon); for (let i = 0, built = 0; i < 120 && built < n; i++) { const a = i * 2.4 + seed, d = wide * Math.sqrt(i / (n * 2.2)), u = x + Math.cos(a) * d, v = z + Math.sin(a) * d * 0.8; if (!clear(u, v, 0.2) || !land.level(u, v, 0.27, 0.17)) continue; home(u, v, facing + 0.5 * (dice(i, seed) - 0.5) + (dice(i, seed + 3) > 0.7 ? Math.PI / 2 : 0), i + seed); taken.push([u, v, 0.34]); built++ } }
    // The big buildings of the middle first: the shopping centre, the school, the culture house, the hospital.
    for (const [la, lo, c, w, h, d] of [[69.9695, 23.283, '#e6e1d5', 0.75, 0.36, 0.4], [69.9672, 23.294, '#b9674b', 0.45, 0.42, 0.5], [69.9628, 23.284, '#8fa3ad', 0.7, 0.4, 0.36], [69.9725, 23.268, '#d8c08a', 0.5, 0.5, 0.4], [69.9668, 23.317, '#c9cdd0', 0.55, 0.34, 0.36]] as [number, number, string, number, number, number][]) { const [x, z] = at(la, lo); if (clear(x, z, 0.25)) { kit.block(root, c, w, h, d, x, z, { y: height(x, z) - 0.03, turn: 0.26, roof: '#5b6068' }); taken.push([x, z, 0.5]) } }
    for (const [la, lo, n, w, s] of [[69.9666, 23.28, 12, 1.1, 1], [69.957, 23.225, 8, 0.8, 2], [69.968, 23.365, 11, 0.9, 3], [69.9672, 23.335, 7, 0.7, 4], [69.977, 23.29, 6, 0.6, 5], [69.93, 23.245, 5, 0.9, 6], [69.96, 23.415, 7, 0.8, 7], [69.9227, 23.48, 7, 1, 8], [70.012, 23.525, 5, 0.6, 9], [69.9269, 23.11, 3, 0.4, 10], [70.035, 22.965, 5, 0.6, 11], [69.984, 23.47, 3, 0.5, 12], [69.9, 23.245, 3, 0.7, 13], [69.875, 23.25, 2, 0.4, 14]]) village(la, lo, n, w, s, 0.26)
    // The airport by the fjord, and its plane.
    { const [a, b] = runway, dx = b[0] - a[0], dz = b[1] - a[1], turn = -Math.atan2(dz, dx); kit.path(root, '#5b5e66', [a, b], 0.2, { y: G + 0.05 }); for (let i = 0; i < 6; i++) kit.box(root, '#ffffff', 0.12, 0.01, 0.018, lerp(a[0], b[0], 0.1 + i * 0.16), G + 0.05, lerp(a[1], b[1], 0.1 + i * 0.16)).rotation.y = turn
      const wing = plane(kit, root), n = new T.Vector2(dx, dz).normalize(), air = new T.CatmullRomCurve3([[b[0], G + 0.12, b[1]], [lerp(b[0], a[0], 0.75), G + 0.14, lerp(b[1], a[1], 0.75)], [a[0] - n.x * 2, 1.2, a[1] - n.y * 2], [a[0] - n.x * 5 + 2, 3.2, a[1] - n.y * 5 + 2.4], [6, 5, 11.5], [-1, 5.4, 13], [-8, 4, 10.5], [b[0] + n.x * 3, 1.5, b[1] + n.y * 3], [b[0], G + 0.12, b[1]]].map((p) => new T.Vector3(...(p as [number, number, number]))))
      every((t) => { const k = ramp(t % 70, 12, 58), v = air.getPointAt(k), d = air.getTangentAt(Math.min(0.999, Math.max(0.001, k))); wing.position.copy(v); wing.rotation.set(0, -Math.atan2(d.z, d.x), Math.asin(d.y), 'YXZ') }) }

    // ---------- forest, heath and hay ----------
    // Alta is the last place with a real pine forest. Higher up the birch takes over, and then nothing does.
    const trees = (la: number, lo: number, r: number, n: number, kind: typeof kit.spruce | ReturnType<typeof pine>, size: number, low: number, high: number, seed: number) => { const [x, z] = at(la, lo); kit.forest(root, x, z, r, n, { height, kind: kind as ReturnType<typeof pine>, size, seed, skip: (u, v) => { const h = height(u, v); return h < low || h > high || !clear(u, v, 0.1) || !land.level(u, v, 0.15, 0.34) } }) }
    const P = pine(kit), B = birch(kit)
    for (const [la, lo, r, n, s] of [[69.95, 23.3, 2.6, 110, 1], [69.92, 23.25, 2.4, 80, 2], [69.955, 23.42, 2.3, 60, 3], [69.885, 23.26, 2.4, 60, 4], [69.972, 23.3, 2, 30, 5], [69.925, 23.36, 2.2, 45, 6], [69.94, 23.14, 1.8, 40, 7]]) trees(la, lo, r, n, P, 0.55, 0.12, 0.85, s)
    for (const [la, lo, r, n, s] of [[69.86, 23.2, 4, 60, 11], [69.9, 23.45, 3.4, 60, 12], [69.84, 23.4, 3.6, 40, 13], [69.99, 23.5, 2.6, 30, 14], [69.91, 23.08, 3.2, 40, 15], [70.03, 23.05, 2.6, 24, 16], [69.81, 23.25, 3.5, 30, 17], [70.05, 23.4, 3, 26, 18]]) trees(la, lo, r, n, B, 0.5, 0.2, 1.7, s)
    kit.forest(root, 0, 0, R - 1, 210, { height, size: 1, seed: 9, skip: (x, z) => !clear(x, z, 0.1), kind: (p, x, z, h, y) => { const m = kit.ball(p, dice(x) > 0.5 ? '#8d8a82' : '#a09c92', 0.09 * h, x, y + 0.03, z, 0.06 * h, 0.075 * h); m.rotation.y = x * 5 } })
    for (const [la, lo] of [[69.936, 23.262], [69.952, 23.45]]) { const [x, z] = at(la, lo); for (let i = 0; i < 9; i++) { const u = x + (i % 3) * 0.3, w = z + Math.floor(i / 3) * 0.3; if (clear(u, w, 0.08)) kit.disk(root, i % 4 ? '#f2f1ea' : '#d8c06a', 0.06, 0.1, u, height(u, w), w, 0.06, 10) } }
    for (const l of [lines[0], lines[2]]) l.forEach((v, i) => { if (i % 5 === 0 && i > 20 && i < 88 && height(v.x, v.z) > 0.1) kit.lamp(root, v.x + 0.16, v.z + 0.1, height(v.x + 0.16, v.z + 0.1), 0.38) })

    // ---------- traffic, boats, animals ----------
    const cars: Trip[] = [], drive = (g: T.Object3D, id: keyof typeof roads, v: number, k: number) => void cars.push({ g, c: lanes[id], v: v / lanes[id].getLength(), k, dir: 1, side: 0.05 })
    drive(smallCar(kit, root, '#d8573c', 0.42), 'e6west', 0.5, 0.1); drive(smallCar(kit, root, '#4f7fa8', 0.42), 'e6west', 0.45, 0.4); drive(smallCar(kit, root, '#f0efe9', 0.42), 'e6west', 0.55, 0.62); drive(camper(kit, root), 'e6west', 0.38, 0.8); drive(smallCar(kit, root, '#e0b23c', 0.42), 'south', 0.45, 0.5); drive(camper(kit, root), 'south', 0.38, 0.15); drive(smallCar(kit, root, '#6f9a6b', 0.42), 'valley', 0.4, 0.5)
    traffic(every, cars, deck)
    for (const [i, [la, lo, turn, color, len]] of ([[69.992, 23.23, 0.4, '#d9e6ea', 0.5], [70.0, 23.36, 2.4, '#2f6fa8', 0.55], [69.962, 23.15, 1, '#c8372d', 0.45], [70.03, 23.2, 2.8, '#c8372d', 0.6], [69.999, 23.45, 0.2, '#6f9a6b', 0.45]] as [number, number, number, string, number][]).entries()) { const [x, z] = at(la, lo), b = kit.boat(root, x, z, { color, len, turn, y: 0.02 }); every((t) => { b.rotation.x = 0.05 * Math.sin(t * 1.5 + i); b.position.y = 0.02 + 0.012 * Math.sin(t * 1.2 + i * 2) }) }
    { const [x, z] = at(70.03, 23.32); for (const [u, v] of [[0, 0], [0.6, 0.2], [0.2, 0.62], [0.82, 0.8]]) { kit.ring(root, '#2b3038', 0.24, 0.022, x + u, 0.03, z + v).rotation.x = Math.PI / 2; kit.ring(root, '#e8b23c', 0.24, 0.01, x + u, 0.12, z + v).rotation.x = Math.PI / 2 } }
    // A whale comes by now and then. It has heard about the herring.
    { const [x, z] = at(70.045, 23.27), whale = kit.live(root); kit.ball(whale, '#2f3a48', 0.5, 0, 0, 0, 0.17, 0.17); kit.cone(whale, '#2f3a48', 0.06, 0.12, -0.12, 0.13, 0, 5); const puff = kit.live(whale, 0.3, 0.2, 0); kit.cone(puff, '#eef8fb', 0.09, 0.42, 0, 0.42, 0, 8).rotation.x = Math.PI
      every((t) => { const c = t % 26, k = hold(c, 2, 5, 9, 12); whale.visible = k > 0.02; whale.position.set(x + c * 0.09, -0.24 + 0.24 * k, z); whale.rotation.z = 0.25 * (1 - k) * (c < 6 ? 1 : -1); puff.scale.setScalar(Math.max(0.001, hold(c, 5, 5.5, 6, 7.4))) }) }
    const herd = ([[69.86, 23.17], [69.862, 23.18], [69.858, 23.185], [69.866, 23.165], [69.9, 23.4], [69.897, 23.41], [69.83, 23.33], [69.832, 23.34], [70.03, 23.5], [69.98, 23.04], [69.8, 23.42]] as V2[]).map(([la, lo], i) => { const [x, z] = at(la, lo), g = reindeer(kit, root, x, height(x, z), z, { size: 0.56, coat: ['#8a6549', '#c9b49a', '#77563f'][i % 3] }); return { g: stiff(g, g.head), x, z, i } })
    every((t) => { for (const { g, x, z, i } of herd) { const a = t * 0.05 + i * 2, u = x + 0.2 * Math.cos(a), w = z + 0.2 * Math.sin(a * 1.3); g.position.set(u, height(u, w), w); g.rotation.y = i * 1.7 + 0.5 * Math.sin(t * 0.12 + i); g.head.rotation.z = -1.1 * hold(Math.sin(t * 0.3 + i), -0.5, 0, 2, 3); g.head.position.y = 0.46 + 0.16 * g.head.rotation.z } })
    { const [x, z] = at(69.855, 23.2); lavvu(kit, root, x, height(x, z), z); stage.smoke(x, height(x, z) + 0.6, z) }
    const gulls = Array.from({ length: 5 }, () => kit.gull(root, 0, 0, 0, 0.6)), [gx, gz] = at(69.995, 23.4)
    every((t) => gulls.forEach((g, i) => { const a = t * (0.35 + 0.05 * i) + i * 2.1, r = 0.8 + 0.25 * i; g.position.set(gx + Math.cos(a) * r, 0.9 + 0.25 * i + 0.1 * Math.sin(t + i), gz + Math.sin(a) * r); g.rotation.y = -a - Math.PI / 2; g.flap(t * 6 + i) }))
    aurora(kit, root, every, night, [-1, 6.5, -4, 24, 4.6, 0], [3, 8.4, -10, 26, 5.4, 2])
    for (const [x, y, z, s] of [[-14, 7.5, -9, 1.3], [13, 8.5, -12, 1.5]]) { const c = kit.cloud(root, x, y, z, s); every((t) => { c.position.x = x + 0.8 * Math.sin(t * 0.05 + z) }) }
  },
})
