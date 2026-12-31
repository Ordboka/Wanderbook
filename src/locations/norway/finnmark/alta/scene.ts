import * as T from 'three'
import { defineScene } from '@/core/types'
import { TAU, dice, hold, lerp, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import { reindeer } from '../../shared'
import { stiff } from '../nordkapp/rest'
import { aurora, birch, camper, lavvu, pine, plane, smallCar } from '../shared'
import { extras } from './extras'
import { AWAY, G, R, at, makeLand, type Site, type V2 } from './land'
import place from './location'
import { sights } from './sights'
import { makeStage } from './stage'
import { tales } from './tales'
import { drive, type Lane, type Road, type network } from './ways'

/** On the real map, and then moved a little to where there is room. */
const by = (lat: number, lon: number, x = 0, z = 0): P2 => { const p = at(lat, lon); return [p[0] + x, p[1] + z] }
const spots = {
  cathedral: by(69.9661, 23.2644, -0.56, -0.1), carvings: by(69.951, 23.183, 0.35, 0.1), museum: by(69.942, 23.183, 0.5, -1.2), market: by(69.9601, 23.2349, 0.16), race: at(69.94, 23.385), copper: by(69.9376, 23.0282, 0.2, -0.06),
  haldde: at(69.9392, 22.923), slate: by(69.8534, 23.306, 2.47, 1.56), tirpitz: by(69.9535, 23.092, -0.8, -0.07), warmuseum: by(69.9306, 23.0163, -1.05, -0.5),
} satisfies Record<string, P2>
const site = ([x, z]: P2, r: number, y = G, soft?: number): Site => ({ x, z, r, y, soft })
/** The runway lies half in the fjord, as the real one does. */
const RUNWAY: [V2, V2] = [[-5.35, 7.82], [-3.12, 8.6]], BERTH = 0.15
// The real roads: E6 around every bay of the fjord, road 93 to Kautokeino, and the one up the other side of the river.
const lines = {
  e6: [[6.35, 15.18], [5.85, 14.4], [4.95, 13.85], [4.1, 13.2], [3.8, 12.3], [4.1, 11.2], [4.3, 10.2], [4.25, 9.4], [4.6, 8.6], [5.2, 8.05], [5.85, 7.6], [6.12, 7.05], [6, 6.45], [5.6, 5.95], [5.1, 5.45], [4.5, 5.2], [3.95, 5.4], [3.65, 5.7], [3.2, 5.84], [2.65, 5.53], [1.9, 5.42], [1, 5.7], [0, 5.95], [-1, 6.1], [-2.05, 6.36], [-2.8, 6.62], [-3.6, 6.98], [-4.3, 7.24], [-4.85, 7.05], [-5.25, 6.55], [-5.7, 6.05], [-6.3, 5.95], [-7.3, 6.45], [-8.5, 6.72], [-9.5, 7.5], [-10.05, 8.55], [-11, 9.45], [-11.9, 10.4], [-12.4, 10.85]],
  south: [[0.35, 5.86], [0.42, 5.2], [0.35, 4.2], [0.4, 2.86], [0.95, 0.46], [1.06, -1.57], [1.0, -3.32], [1.5, -4.8], [2.1, -6.3], [2.86, -9.33], [3.4, -13], [3.6, -16.05]],
  valley: [[-6.05, 5.94], [-6.5, 5.1], [-6.95, 4.05], [-7.6, 2.5], [-8.25, 1.2], [-8.75, 0.3]],
} satisfies Record<string, V2[]>
/** Where a reindeer grazes, and where the herder has a tent. */
const GRAZE: P2[] = ([[69.86, 23.16], [69.863, 23.168], [69.858, 23.17], [69.867, 23.155], [69.9, 23.4], [69.897, 23.41], [69.83, 23.33], [69.832, 23.34], [70.03, 23.5], [69.98, 23.04], [69.8, 23.42]] as V2[]).map(([a, b]) => at(a, b)), TENT = by(69.855, 23.2, 1.1, -0.5)
/** Where the road up the valley ends, at the last farm. */
const TURN: V2 = [-8.9, 0.05]

export default defineScene(place, {
  // Seen from the fjord. The map is turned, so that the river comes towards you out of its canyon.
  view: { yaw: 0, pitch: 38, distance: 41, target: [0, 0.4, 1], portrait: { yaw: 0, pitch: 48, distance: 50, target: [0, 1.6, 1] } },
  outside: {},
  north: 360 - AWAY,
  sky: { day: ['#5e9fca', '#dcebf0'], night: ['#081029', '#2b4468'] },
  air: ['river', 'wind', 'warbler', 'gulls'],
  nearby: { sled: 'huskies', canyon: 'waterfall', cathedral: 'organ', market: 'crowd', copper: 'pickaxe' },
  build(world) {
    const { kit, root, every, night } = world
    kit.island(root, { r: R, top: kit.water('#1e6787', '#5fb3c4'), soil: '#6f5a48', rock: '#5f656e' })
    let net!: ReturnType<typeof network>, e6!: Road, south!: Road, valley!: Road
    const land = makeLand(kit, root, {
      sites: [site(spots.cathedral, 1.2), site([spots.cathedral[0], spots.cathedral[1] + 0.9], 0.6), site(spots.carvings, 1.16, G, 0.25), site(spots.museum, 0.5, 0.24, 0.5), site(spots.market, 0.95, G, 0.4), site(spots.race, 1.35, 0.3), site(spots.copper, 1.2, 0.24, 0.6), site(spots.warmuseum, 0.5, 0.24), site(spots.slate, 1.15, 0.9), site(TURN, 0.35, 0.5)],
      strip: [...RUNWAY, 0.42], top: [...spots.haldde, 2.85, 2.25], berth: [...spots.tirpitz, BERTH, 1, 0.44],
      roads(n) { net = n; e6 = n.lay(lines.e6, 0.14); south = n.lay(lines.south, 0.13, e6); valley = n.lay([...lines.valley, TURN], 0.12, e6) },
    })
    const { height, wet, free, under } = land, stage = makeStage(world, height, spots), asphalt = '#6b6e75'
    for (const r of [south, valley, e6]) net.draw(kit, root, r, asphalt)
    { const y = valley.pts.at(-1)!.y; kit.disk(root, asphalt, 0.33, 0.06, TURN[0], y - 0.062, TURN[1], 0.31, 24); kit.disk(root, '#7fa854', 0.09, 0.03, TURN[0], y - 0.005, TURN[1], 0.08, 12) }
    sights(stage); tales(stage); extras(stage)

    // ---------- the town ----------
    // One strip of town between the fjord and the river: Bossekop, the centre by the church, Elvebakken. Farms and houses follow the river inland.
    const taken: [x: number, z: number, r: number][] = [...([['cathedral', 1], ['carvings', 1.3], ['museum', 0.6], ['market', 0.95], ['race', 1.6], ['copper', 1.4], ['warmuseum', 0.6], ['slate', 1.4], ['haldde', 0.9]] as const).map(([k, r]): [number, number, number] => [...spots[k], r]), [spots.cathedral[0] + 0.1, spots.cathedral[1] + 1.2, 0.95], [...TURN, 0.35], [...TENT, 0.4], ...GRAZE.map(([x, z]): [number, number, number] => [x, z, 0.36])]
    const [air0, air1] = RUNWAY, clear = (x: number, z: number, r: number) => Math.hypot(x, z) < R - 0.5 && height(x, z) > 0.1 && wet(x, z) > 0.45 + r && free(x, z) > r + 0.03 && taken.every(([a, b, c]) => Math.hypot(x - a, z - b) > c + r) && Array.from({ length: 9 }, (_, i) => i / 8).every((k) => Math.hypot(x - lerp(air0[0], air1[0], k), z - lerp(air0[1], air1[1], k)) > 0.36 + r)
    const paints = ['#d9a441', '#c14b38', '#f3efe4', '#5f8aa5', '#6f9a6b', '#e3c9a0', '#b8583f', '#8fb0bd'], roofs = ['#4c4f56', '#6a4a42', '#5b5f66']
    /** Level on its foundation, so that the door is free and no corner hangs in the air. */
    const home = (x: number, z: number, turn: number, i: number) => { const [y, low] = under(x, z, 0.36, 0.46, turn); if (low < 0.1 || y - low > 0.16) return false; kit.box(root, '#8f8b83', 0.32, y - low + 0.06, 0.41, x, low - 0.05, z).rotation.y = turn; kit.house(root, paints[i % 8], x, z, { w: 0.33, d: 0.42, h: 0.25, y: y + 0.005, turn, roof: roofs[i % 3], pitch: 0.62, chimney: i % 3 === 0 }); return true }
    const village = ([x, z]: P2, n: number, wide: number, seed = 1, facing = 0) => { for (let i = 0, built = 0; i < 160 && built < n; i++) { const a = i * 2.4 + seed, d = wide * Math.sqrt(i / (n * 2.2)), u = x + Math.cos(a) * d, v = z + Math.sin(a) * d * 0.8; if (height(u, v) > 0.8 || !clear(u, v, 0.3) || !home(u, v, facing + 0.5 * (dice(i, seed) - 0.5) + (dice(i, seed + 3) > 0.7 ? Math.PI / 2 : 0), i + seed)) continue; taken.push([u, v, 0.36]); built++ } }
    // The big buildings of the middle first: the shopping centre, the school, the culture house, the hospital.
    for (const [x, z, c, w, h, d] of [[-3.45, 7.5, '#e6e1d5', 0.75, 0.36, 0.4], [-0.6, 5.72, '#b9674b', 0.45, 0.42, 0.4], [-2.9, 7.95, '#8fa3ad', 0.6, 0.4, 0.36], [1.15, 5.1, '#d8c08a', 0.5, 0.5, 0.4], [-7.5, 5.7, '#c9cdd0', 0.55, 0.34, 0.36]] as [number, number, string, number, number, number][]) if (clear(x, z, 0.32)) { const [y, low] = under(x, z, w, d, 0.26); kit.box(root, '#8f8b83', w, y - low + 0.05, d, x, low - 0.05, z).rotation.y = 0.26; kit.block(root, c, w, h, d, x, z, { y, turn: 0.26, roof: '#5b6068' }); taken.push([x, z, 0.45]) }
    for (const [spot, n, w, s] of [[at(69.9666, 23.28), 8, 1.3, 1], [[0.5, 6.4], 6, 1, 2], [[-4.2, 7.5], 3, 0.6, 4], [[-2.7, 9.3], 5, 0.8, 5], [[-2.3, 4.5], 4, 0.8, 16], [[0.9, 3.4], 12, 1.5, 6], [at(69.96, 23.415), 7, 0.9, 7], [[-7.6, 2], 7, 1.1, 8], [[-11.3, 9.2], 5, 0.8, 9], [at(69.9269, 23.11), 3, 0.6, 10], [[5.3, 13.6], 4, 0.7, 11], [[-8.9, 7], 5, 1, 12], [[1.4, 1.1], 8, 1.3, 13], [at(69.875, 23.25), 2, 0.6, 14], [TURN, 2, 1, 15]] as [P2, number, number, number][]) village(spot, n, w, s, 0.26)
    // The airport by the fjord, and its plane.
    {
      const dx = air1[0] - air0[0], dz = air1[1] - air0[1], long = Math.hypot(dx, dz), ux = dx / long, uz = dz / long, turn = -Math.atan2(dz, dx), Y = G + 0.05, on = (s: number, side = 0): P2 => [air0[0] + ux * s - uz * side, air0[1] + uz * s + ux * side]
      kit.path(root, '#5b5e66', [on(-0.12), on(long + 0.12)], 0.26, { y: Y }); for (let i = 0; i < 8; i++) kit.box(root, '#ffffff', 0.13, 0.008, 0.018, on(0.35 + i * 0.24)[0], Y, on(0.35 + i * 0.24)[1]).rotation.y = turn
      const wing = plane(kit, root); for (const [x, z] of [[0.2, 0], [-0.02, 0.07], [-0.02, -0.07]]) kit.box(wing, '#2b2d36', 0.045, 0.05, 0.02, x, -0.09, z)
      // It takes off over the water, away from the people by the cathedral, has a look at the fjord, comes in the same way, and turns round where it began.
      const UP = Y + 0.095, START = long - 0.25, TOP = 1.5, tour = new T.CatmullRomCurve3([[...on(START - 0.9), 0], [...on(0.3), 0.02], [...on(-1.2), 0.75], [-9, 7.6, 1.9], [-10.9, 10, 2.8], [-8.6, 13, 3.5], [-3, 14.6, 4], [1.8, 13.8, 4], [2.2, 11.6, 3.8], [-2, 10.9, 3.4], [-7, 11, 2.9], [-10.3, 9.4, 2.4], [-10.2, 7, 2], [...on(-3.4), 1.6], [...on(-1.5), 0.62], [...on(-0.05), 0.03], [...on(0.5), 0]].map(([x, z, y]) => new T.Vector3(x, UP + y, z))), far = tour.getLength()
      every((time) => {
        const t = time % 80, put = (s: number, yaw: number) => { const [x, z] = on(s); wing.position.set(x, UP, z); wing.rotation.set(0, turn + yaw, 0) }
        const off = 14, run = 1.8 / TOP, fly = far / TOP, down = off + run + fly, stop = 2 * (START - 0.5) / TOP, end = down + stop
        if (t < off) put(START, Math.PI)
        else if (t < off + run) put(START - (TOP / 2 / run) * (t - off) ** 2, Math.PI)
        else if (t < down) { const k = Math.min(1, (t - off - run) / fly), v = tour.getPointAt(k), d = tour.getTangentAt(k), e = tour.getTangentAt(Math.min(1, k + 0.02)), bank = Math.atan2(d.x * e.z - d.z * e.x, d.x * e.x + d.z * e.z); wing.position.copy(v); wing.rotation.set(Math.min(0.5, Math.max(-0.5, bank * 2.4)) * ramp(v.y - UP, 0.1, 0.8), -Math.atan2(d.z, d.x), Math.asin(d.y) + 0.1 * ramp(v.y - UP, 0, 0.1) * (1 - ramp(v.y - UP, 0.3, 1)), 'YXZ') }
        else if (t < end) { const q = t - down; put(0.5 + TOP * q - (TOP / 2 / stop) * q * q, 0) }
        else put(START, Math.PI * ramp(t, end + 0.6, end + 3.2))
      })
    }

    // ---------- forest, heath and hay ----------
    // Alta is the last place with a real pine forest. Higher up the birch takes over, and then nothing does.
    const trees = (la: number, lo: number, r: number, n: number, kind: typeof kit.spruce | ReturnType<typeof pine>, size: number, low: number, high: number, seed: number) => { const [x, z] = at(la, lo); kit.forest(root, x, z, r, n, { height, kind: kind as ReturnType<typeof pine>, size, seed, skip: (u, v) => { const h = height(u, v); return h < low || h > high || !clear(u, v, 0.1) || !land.level(u, v, 0.15, 0.34) } }) }
    const P = pine(kit), B = birch(kit)
    for (const [la, lo, r, n, s] of [[69.95, 23.3, 2.6, 110, 1], [69.92, 23.25, 2.4, 80, 2], [69.955, 23.42, 2.3, 60, 3], [69.885, 23.26, 2.4, 60, 4], [69.985, 23.31, 0.9, 30, 5], [69.925, 23.36, 2.2, 45, 6], [69.94, 23.14, 1.8, 40, 7]]) trees(la, lo, r, n, P, 0.55, 0.12, 0.85, s)
    for (const [la, lo, r, n, s] of [[69.86, 23.2, 4, 60, 11], [69.9, 23.45, 3.4, 60, 12], [69.84, 23.4, 3.6, 40, 13], [69.99, 23.5, 2.6, 30, 14], [69.91, 23.08, 3.2, 40, 15], [70.03, 23.05, 2.6, 24, 16], [69.81, 23.25, 3.5, 30, 17], [70.05, 23.4, 3, 26, 18]]) trees(la, lo, r, n, B, 0.5, 0.2, 1.7, s)
    kit.forest(root, 0, 0, R - 1, 210, { height, size: 1, seed: 9, skip: (x, z) => !clear(x, z, 0.1), kind: (p, x, z, h, y) => { const m = kit.ball(p, dice(x) > 0.5 ? '#8d8a82' : '#a09c92', 0.09 * h, x, y + 0.03, z, 0.06 * h, 0.075 * h); m.rotation.y = x * 5 } })
    for (const [x, z] of [[-3.75, 5.15], [-8.2, 3.3]]) { for (let i = 0; i < 9; i++) { const u = x + (i % 3) * 0.3, w = z + Math.floor(i / 3) * 0.3; if (clear(u, w, 0.08)) kit.disk(root, i % 4 ? '#f2f1ea' : '#d8c06a', 0.06, 0.1, u, height(u, w), w, 0.06, 10) } }
    // Street lamps where people live.
    for (const [r, a, b, side] of [[e6, 0.4, 0.9, 1], [south, 0.03, 0.42, -1], [valley, 0.12, 0.8, -1]] as [Road, number, number, number][]) { const n = r.pts.length - 1; for (let i = Math.round(a * n); i < b * n; i += 13) { const p = r.pts[i], w = side * (r.half + 0.06), x = p.x - p.dz * w, z = p.z + p.dx * w; if (!p.open && height(x, z) > 0.1 && free(x, z) > 0.03 && taken.every(([u, v, c]) => Math.hypot(x - u, z - v) > Math.min(c, 1.15) + (c < 0.5 ? 0.04 : -0.08))) { kit.lamp(root, x, z, height(x, z) - 0.01, 0.38); taken.push([x, z, 0.03]) } } }

    // ---------- traffic, boats, animals ----------
    // Everybody drives as fast as the others, so nobody meets anybody in a bend. The round is the same for all.
    const J93 = net.along(e6, lines.south[0]), JV = net.along(e6, lines.valley[0]), EVERY = 84, SPEED = 0.5, today = kit.group(root)
    const in6 = net.lane([e6, 0, 1]), out6 = net.lane([e6, 1, 0]), down = net.lane([south, 1, 0], [e6, J93, 1]), up = net.lane([e6, 1, J93], [south, 0, 1]), farm = net.lane([e6, 1, JV], [valley, 0, 1], TURN, [valley, 1, 0], [e6, JV, 1])
    const cars = ([[in6, '#d8573c', 0], [in6, '#4f7fa8', 34], [in6, '', 60], [out6, '#f0efe9', 6], [out6, '#8a5a78', 40], [out6, '', 62], [down, '#e0b23c', 20], [down, '#5f8aa5', 66], [up, '', 28], [up, '#3b4a5c', 74], [farm, '#6f9a6b', 16]] as [Lane, string, number][]).map(([l, color, from]) => { const g = color ? smallCar(kit, today, color, 0.42) : camper(kit, today); return { g, l, from, size: color ? 1 : 0.8 } })
    stage.past.push((on) => (today.visible = !on))
    every((t) => { for (const { g, l, from, size } of cars) { const s = ((t + from) % EVERY) * SPEED, end = l.at(-1)!.s; g.visible = s < end; if (g.visible) { drive(g, l, s); g.scale.setScalar(Math.max(0.001, size * ramp(Math.min(s, end - s), 0, 0.3))) } } })
    for (const [i, [la, lo, turn, color, len]] of ([[69.992, 23.23, 0.4, '#d9e6ea', 0.5], [70.0, 23.36, 2.4, '#2f6fa8', 0.55], [70.004, 23.19, 1, '#c8372d', 0.45], [70.03, 23.2, 2.8, '#c8372d', 0.6], [69.999, 23.45, 0.2, '#6f9a6b', 0.45]] as [number, number, number, string, number][]).entries()) { const [x, z] = at(la, lo), b = kit.boat(root, x, z, { color, len, turn, y: 0.02 }); every((t) => { b.rotation.x = 0.05 * Math.sin(t * 1.5 + i); b.position.y = 0.02 + 0.012 * Math.sin(t * 1.2 + i * 2) }) }
    // A salmon farm: rings of floats, with a railing and a net.
    for (const [x, z] of [[-4.1, 11.5], [-3.5, 11.7], [-3.9, 12.12], [-3.28, 12.3]]) { kit.disk(root, '#17455f', 0.23, 0.006, x, 0.012, z, 0.23, 24); kit.ring(root, '#2b3038', 0.24, 0.022, x, 0.025, z).rotation.x = Math.PI / 2; kit.ring(root, '#e8b23c', 0.225, 0.007, x, 0.1, z).rotation.x = Math.PI / 2; for (let i = 0; i < 8; i++) kit.rod(root, '#e8b23c', [x + Math.cos((i * TAU) / 8) * 0.225, 0.02, z + Math.sin((i * TAU) / 8) * 0.225], [x + Math.cos((i * TAU) / 8) * 0.225, 0.1, z + Math.sin((i * TAU) / 8) * 0.225], 0.006) }
    // A whale comes by now and then. It has heard about the herring.
    { const [x, z] = at(70.045, 23.27), whale = kit.live(root); kit.ball(whale, '#2f3a48', 0.5, 0, 0, 0, 0.17, 0.17); kit.cone(whale, '#2f3a48', 0.06, 0.12, -0.12, 0.13, 0, 5); const puff = kit.live(whale, 0.3, 0.2, 0); kit.cone(puff, '#eef8fb', 0.09, 0.42, 0, 0.42, 0, 8).rotation.x = Math.PI
      every((t) => { const c = t % 26, k = hold(c, 2, 5, 9, 12); whale.visible = k > 0.02; whale.position.set(x + c * 0.09, -0.24 + 0.24 * k, z); whale.rotation.z = 0.25 * (1 - k) * (c < 6 ? 1 : -1); puff.scale.setScalar(Math.max(0.001, hold(c, 5, 5.5, 6, 7.4))) }) }
    const herd = GRAZE.map(([x, z], i) => { const g = reindeer(kit, root, x, height(x, z), z, { size: 0.56, coat: ['#8a6549', '#c9b49a', '#77563f'][i % 3] }); return { g: stiff(g, g.head), x, z, i } })
    every((t) => { for (const { g, x, z, i } of herd) { const a = t * 0.05 + i * 2, u = x + 0.2 * Math.cos(a), w = z + 0.2 * Math.sin(a * 1.3); g.position.set(u, height(u, w), w); g.rotation.y = i * 1.7 + 0.5 * Math.sin(t * 0.12 + i); g.head.rotation.z = -1.1 * hold(Math.sin(t * 0.3 + i), -0.5, 0, 2, 3); g.head.position.y = 0.46 + 0.16 * g.head.rotation.z } })
    { const [x, z] = TENT; lavvu(kit, root, x, height(x, z), z); stage.smoke(x, height(x, z) + 0.6, z) }
    const gulls = Array.from({ length: 5 }, () => kit.gull(root, 0, 0, 0, 0.6)), [gx, gz] = [-6.4, 11] /* clear of the planes */
    every((t) => gulls.forEach((g, i) => { const a = t * (0.35 + 0.05 * i) + i * 2.1, r = 0.8 + 0.25 * i; g.position.set(gx + Math.cos(a) * r, 0.9 + 0.25 * i + 0.1 * Math.sin(t + i), gz + Math.sin(a) * r); g.rotation.y = -a - Math.PI / 2; g.flap(t * 6 + i) }))
    aurora(kit, root, every, night, [-1, 6.5, -4, 24, 4.6, 0], [3, 8.4, -10, 26, 5.4, 2])
    for (const [x, y, z, s] of [[-14, 7.5, -9, 1.3], [13, 8.5, -12, 1.5]]) { const c = kit.cloud(root, x, y, z, s); every((t) => { c.position.x = x + 0.8 * Math.sin(t * 0.05 + z) }) }
  },
})
