import * as T from 'three'
import { defineScene } from '@/core/types'
import { readBorder } from '@/engine/border'
import { dice, lerp } from '@/engine/ease'
import type { P2, P3 } from '@/engine/kit'
import { trail } from '../more-romsdal/parts'
import border from './border.json'
import { canalStairs, heddalChurch, rosePainter } from './classics'
import { AWAY, R, SPOT, telemark } from './land'
import place from './location'
import { dreamer, fiddler, morgedal, serpent, volcano, whetstone } from './secrets'
import { blues, dalenHotel, kragero, treetops } from './sights'

const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z)
/** Where the sailing boats go round: the middle, how wide, and the colour of the sail. */
const COURSES: [lat: number, lon: number, wide: number, sail: string][] = [[58.83, 9.565, 0.4, '#ffffff'], [58.80, 9.72, 0.7, '#f6d9c0'], [58.965, 9.83, 0.8, '#ffffff'], [58.86, 9.80, 0.7, '#e2453a']]

export default defineScene(place, {
  // Seen from the sea in the south-east: harbours in front, then forest and long lakes, and at the back the bare mountains.
  view: { yaw: 0, pitch: 45, distance: 62, target: [0, 0, 2.2], portrait: { yaw: 0, pitch: 54, distance: 72, target: [0, 0, -7] } },
  north: -AWAY,
  sky: { day: ['#6fb0da', '#fbeccb'] },
  build(world) {
    const { kit, root, every, locate } = world
    kit.island(root, { r: R, top: kit.water('#2a6f95', '#86cbd8'), soil: '#2c6d92', rock: '#6d6a6c' })
    const land = telemark(Object.values(SPOT)), { at, height } = land, { own, draw } = readBorder(border, land, 0.42)
    const stand = (lat: number, lon: number): P3 => { const [x, z] = at(lat, lon); return [x, height(x, z), z] }, put = (k: keyof typeof SPOT): P3 => stand(SPOT[k][0], SPOT[k][1])

    // ---------- September: fields of grain, yellow birches, red heather, and the first snow on the tops ----------
    // Colours come in patches, not in confetti: fields are squares, and heather, birch and rock flow into each other.
    const c = new T.Color(), mix = (a: string, b: string, k: number) => `#${c.set(a).lerp(new T.Color(b), k).getHexString()}`
    land.build(kit, root, (m, steep, w, x, z) => {
      const n = 0.5 + 0.28 * Math.sin(x * 1.5 + 1.4 * Math.sin(z * 1.1)) + 0.22 * Math.sin(z * 2.3 - x * 1.2 + 2 * Math.sin(x * 0.7)), k = Math.min(1, Math.max(0, n)) * 0.75 + w * 0.25
      if (!own(x, z)) return m > 1250 ? '#dcdfdd' : mix('#bcbfab', '#c6c8b7', w)
      if (m > 1280 + k * 260 && steep < 2) return '#f7fafb'
      if (steep > 1.6 && m > 60) return mix('#86837f', '#9c958d', w)
      if (m > 1060 + k * 120) return mix('#9c9688', '#a98a78', k)
      if (m > 740 + k * 120) return mix('#a4684d', '#b98b52', k)
      if (m > 430 + k * 120) return mix('#6f8f4d', '#b59a48', k)
      if (m > 130 + k * 60 || steep > 0.42) return mix('#5b8648', '#7b9a4c', k)
      const field = dice(Math.floor((x * 0.9 + z * 0.4) / 0.55), Math.floor((z * 0.9 - x * 0.4) / 0.42))
      return mix(field > 0.72 ? '#e2c05c' : field > 0.5 ? '#c3c266' : field > 0.2 ? '#93b657' : '#a7805a', '#86a953', field > 0.2 ? w * 0.18 : 0.35)
    }, 0.17)
    land.fill(kit, root); draw(kit, root, { inside: (x, z) => land.out(x, z) < R - 0.2 && [0, 1, 2, 3, 4, 5, 6, 7].every((i) => height(x + 0.8 * Math.cos(i * 0.785), z + 0.8 * Math.sin(i * 0.785)) > 0) })
    locate((a, b) => land.locate(a, b)); world.beyond({ own, height })

    // ---------- the canal, the rivers, the railway and the road ----------
    const real = (...p: P2[]) => p.map(([a, b]) => at(a, b)), blue = '#3a84a6', way = (p: P2[], n = 5) => { const c = new T.CatmullRomCurve3(p.map(([x, z]) => V(x, 0, z))); return c.getPoints(p.length * n).map((v): P2 => [v.x, v.z]) }
    const streams = [
      [0.2, [59.211, 9.52], [59.213, 9.565], [59.206, 9.6], [59.17, 9.635], [59.14, 9.652], [59.115, 9.62]], [0.17, [59.287, 9.262], [59.293, 9.235], [59.30, 9.205]], [0.17, [59.302, 9.15], [59.297, 9.1], [59.30, 9.06], [59.31, 8.985], [59.325, 8.93]],
      [0.13, [59.72, 9.034], [59.70, 9.06], [59.665, 9.1], [59.63, 9.17], [59.60, 9.22], [59.565, 9.25]], [0.12, [59.83, 8.35], [59.86, 8.47], [59.885, 8.6], [59.90, 8.7], [59.935, 8.8]], [0.12, [59.43, 8.80], [59.42, 8.93], [59.41, 9.06], [59.388, 9.175], [59.375, 9.21]], [0.1, [59.66, 7.95], [59.57, 7.98], [59.50, 8.0], [59.46, 8.0]],
    ] as [number, ...P2[]][]
    for (const [w, ...p] of streams) trail(kit, root, blue, way(real(...p)), w, height, 0.04)
    const main = real([59.545, 9.5], [59.51, 9.335], [59.46, 9.33], [59.416, 9.318], [59.412, 9.2], [59.41, 9.09], [59.36, 9.08], [59.29, 9.09], [59.21, 9.05], [59.13, 9.03], [59.095, 9.06], [59.03, 9.12], [58.97, 9.158], [58.90, 9.05]), branch = real([59.416, 9.318], [59.36, 9.38], [59.30, 9.47], [59.25, 9.56], [59.215, 9.615], [59.15, 9.67], [59.105, 9.76])
    for (const p of [main, branch]) { trail(kit, root, '#8f8a82', way(p), 0.13, height, 0.05); trail(kit, root, '#54505a', way(p), 0.05, height, 0.065) }
    const road = real([59.60, 9.5], [59.565, 9.32], [59.57, 9.2], [59.555, 9.02], [59.515, 8.85], [59.495, 8.68], [59.495, 8.56], [59.522, 8.42], [59.525, 8.28], [59.565, 8.02], [59.64, 7.93], [59.72, 7.72], [59.80, 7.45])
    trail(kit, root, '#efe3c8', way(road), 0.11, height, 0.045)

    // ---------- the stories ----------
    const [kx, kz] = at(58.815, 9.50)
    morgedal(world, put('morgedal'), height)
    const lake = land.lakes.seljord, [sx, sz] = at(59.452, 8.705), [ax, az] = at(59.478, 8.62), [bx, bz] = at(59.43, 8.79)
    serpent(world, [sx + 0.28, lake.y, sz - 0.08], -Math.atan2(bz - az, bx - ax), put('tower'))
    dreamer(world, put('dream')); whetstone(world, put('eidsborg')); fiddler(world, put('mill')); volcano(world, put('fen'))
    heddalChurch(world, put('heddal')); rosePainter(world, put('rose')); canalStairs(world, put('locks'), 2.7)
    dalenHotel(world, put('dalen')); blues(world, put('notodden')); treetops(world, put('fyresdal')); kragero(world, [kx, kz], height)

    // ---------- villages, farms and forest ----------
    const taken: [x: number, z: number, r: number][] = Object.values(SPOT).map(([a, b, r]): [number, number, number] => [...at(a, b), r + 0.32]); taken.push([kx, kz, 1.2], [sx, sz, 0.9]); for (const [k, dx, dz, r] of [['dalen', 0.35, 1.05, 0.7], ['morgedal', 1.3, 0.9, 0.7], ['heddal', 0.2, 1.2, 0.7], ['heddal', 0.3, 1.75, 0.75], ['notodden', 0, 0.9, 0.5], ['dream', 0.4, 0.9, 0.4], ['fen', 0.2, 0.95, 0.65], ['tower', 0.6, 0.7, 0.3]] as const) { const [x, , z] = put(k); taken.push([x + dx, z + dz, r]) }
    for (const line of [main, branch, road, ...streams.map(([, ...p]) => real(...(p as P2[])))]) for (const [x, z] of way(line, 12)) taken.push([x, z, 0.15])
    const free = (x: number, z: number, r: number) => taken.every(([a, b, c]) => Math.hypot(x - a, z - b) > c + r) && land.out(x, z) < R - 0.7 && !land.wet(x, z, r)
    const paint = ['#f6f1e6', '#b8433a', '#e6c36a', '#f6f1e6', '#a8402f', '#8a5a36', '#f0e2cf'], roofs = ['#b5563c', '#6a5550', '#8a4c3a', '#5f6b78', '#c06a44']
    const village = (lat: number, lon: number, n: number, white = false, wide = 1) => {
      const [x, z] = at(lat, lon)
      for (let i = 0, built = 0; i < 120 && built < n; i++) {
        const a = i * 2.4, d = 0.19 * wide * Math.sqrt(i * 1.6), u = x + Math.cos(a) * d, v = z + Math.sin(a) * d
        if (!land.level(u, v, 0.18, white ? 0.22 : 0.15) || !free(u, v, 0.2)) continue
        kit.house(root, white ? ['#fbf8f0', '#fbf8f0', '#f3ead6'][i % 3] : paint[(i + built) % 7], u, v, { w: 0.27, d: 0.32, h: 0.24, y: height(u, v) - 0.06, turn: 0.5 * (dice(i, n) - 0.5) + (dice(i, lat) > 0.6 ? Math.PI / 2 : 0), chimney: false, roof: roofs[Math.floor(dice(i, lon) * 5)] }); taken.push([u, v, 0.2]); built++
      }
    }
    for (const [lat, lon, n] of [[59.41, 9.06, 7], [59.285, 9.24, 5], [59.297, 9.09, 4], [59.483, 8.64, 6], [59.35, 8.50, 4], [59.445, 8.02, 3], [59.02, 8.5, 4], [59.10, 9.06, 5], [58.97, 9.16, 3], [59.388, 9.19, 4], [59.62, 9.2, 3], [59.565, 7.99, 4], [59.73, 8.0, 3], [59.92, 8.72, 3], [59.98, 8.80, 4], [59.21, 8.09, 4], [59.55, 9.25, 6], [59.33, 8.77, 3], [59.29, 9.35, 3], [59.65, 7.95, 3]]) village(lat, lon, n)
    for (const [lat, lon, n] of [[58.872, 9.40, 9], [59.0, 9.74, 7], [59.052, 9.69, 5], [58.905, 9.47, 3], [59.10, 9.72, 4], [59.01, 9.6, 3]]) village(lat, lon, n, true)
    const birch = (p: T.Object3D, x: number, z: number, s: number, y: number) => { const g = kit.group(p, x, y, z), c = ['#e8b23a', '#d98b33', '#f0c94e', '#c9702f'][Math.floor(dice(x, z) * 4)]; g.scale.setScalar(s); kit.rod(g, '#f3eee4', [0, 0, 0], [0, 0.45, 0], 0.035); kit.mesh(g, new T.IcosahedronGeometry(0.27, 0), c, 0, 0.62, 0).scale.y = 1.25; return g }
    const wood = (lat: number, lon: number, r: number, n: number, gold = 0.3) => { const [x, z] = at(lat, lon); kit.forest(root, x, z, r, n, { height, size: 0.4, seed: Math.round(lat * 100 + lon * 10), kind: (p, a, b, h, y) => (dice(a * 3, b * 3) < gold ? birch(p, a, b, h, y ?? 0) : kit.spruce(p, a, b, h, y, { color: dice(b, a) > 0.5 ? '#2f6148' : '#3a6f4e' })), skip: (u, v) => { const h = height(u, v); return h < 0.12 || land.metres(u, v) > 820 || !own(u, v) || !land.level(u, v, 0.12, 0.24) || !free(u, v, 0.12) } }) }
    for (const [lat, lon, r, n, g] of [[59.15, 8.75, 3.2, 90, 0.2], [59.05, 8.8, 2.6, 60, 0.2], [59.22, 9.2, 2.2, 45, 0.25], [59.35, 9.2, 1.8, 30, 0.4], [59.3, 8.65, 2.6, 60, 0.3], [59.45, 9.05, 2, 34, 0.4], [59.5, 9.4, 1.6, 24, 0.3], [59.62, 9.1, 2.4, 44, 0.35], [59.4, 8.2, 2.4, 44, 0.35], [59.25, 8.3, 2.6, 56, 0.25], [59.1, 8.3, 2.2, 40, 0.2], [58.98, 9.3, 2.2, 44, 0.25], [59.1, 9.4, 2.4, 50, 0.25], [59.55, 8.7, 2.2, 34, 0.5], [59.6, 8.2, 2.2, 34, 0.6], [59.72, 8.8, 2, 28, 0.6], [59.9, 8.9, 1.6, 20, 0.5], [59.0, 9.0, 2, 34, 0.2]]) wood(lat, lon, r, n, g)

    // ---------- the coast ----------
    // Smooth grey skerries, which are too small for the height map, and the long flat Jomfruland.
    const rock = (x: number, z: number, r: number, i: number) => { kit.ball(root, i % 2 ? '#b9a79c' : '#a89a94', r, x, 0, z, r * 0.42, r * (0.6 + 0.3 * dice(i))); if (r > 0.24) kit.ball(root, '#a9b85c', r * 0.6, x, r * 0.22, z, r * 0.24, r * 0.42) }
    const isles: [number, number, number][] = []
    for (let i = 0; i < 46; i++) { const lat = lerp(58.80, 59.03, dice(i, 1)), lon = 9.42 + (lat - 58.80) * 1.45 + 0.34 * (dice(i, 2) - 0.35), [x, z] = at(lat, lon), r = 0.1 + 0.2 * dice(i, 3) ** 2; if (land.out(x, z) > R - 0.6 || height(x, z) > -0.02 || Math.hypot(x - kx, z - kz) < 1.5 || COURSES.some(([a, b, q]) => { const [u, v] = at(a, b); return Math.hypot((x - u) / (q * 1.4 + 0.4), (z - v) / (q * 0.6 + 0.4)) < 1 })) continue; rock(x, z, r, i); isles.push([x, z, r]) }
    isles.filter(([, , r]) => r > 0.17).slice(0, 9).forEach(([x, z, r], i) => kit.house(root, ['#b8433a', '#fbf8f0', '#e6c36a'][i % 3], x, z, { w: 0.12, d: 0.12, h: 0.1, y: r * 0.34, turn: i, chimney: false }))

    // ---------- traffic ----------
    const lift = (x: number, z: number) => Math.max(height(x, z), height(x + 0.1, z), height(x - 0.1, z), height(x, z + 0.1), height(x, z - 0.1), 0)
    const curve = (p: P2[], closed = false) => new T.CatmullRomCurve3(p.map(([x, z]) => V(x, 0, z)), closed), ride = (o: T.Object3D, c: T.CatmullRomCurve3, u: number, back: boolean, over: number) => { const k = Math.min(0.998, Math.max(0.002, u)), p = c.getPointAt(k), d = c.getTangentAt(k), s = back ? -1 : 1; o.position.set(p.x, lift(p.x, p.z) + over, p.z); o.rotation.y = Math.atan2(-d.z * s, d.x * s) }
    const trains = [{ c: curve(main), color: '#c8372d', speed: 0.012, n: 4 }, { c: curve(branch), color: '#3f8a6a', speed: 0.02, n: 2 }].map(({ c, color, speed, n }) => ({ c, speed, long: c.getLength(), cars: Array.from({ length: n }, (_, i) => { const g = kit.live(root); kit.box(g, color, 0.3, 0.1, 0.12, 0, 0.02, 0); kit.box(g, kit.window, 0.26, 0.04, 0.125, 0, 0.06, 0); kit.box(g, '#e9e4d8', 0.3, 0.02, 0.12, 0, 0.12, 0); if (!i || i === n - 1) kit.box(g, '#f0c04a', 0.03, 0.05, 0.1, i ? -0.145 : 0.145, 0.03, 0); return g }) }))
    const cars = ['#e2453a', '#f2efe8', '#3f7fc0', '#e9b23b'].map((c, i) => { const g = kit.car(root, c); g.scale.setScalar(0.42); return { g, i } }), highway = curve(road)
    const henrik = kit.live(root); { const b = kit.boat(henrik, 0, 0, { color: '#fbf8f0', len: 0.62, cabin: '#fbf8f0' }); kit.disk(b, '#e2b04a', 0.035, 0.15, -0.07, 0.15, 0) }
    const course = curve(real([59.232, 9.45], [59.255, 9.41], [59.285, 9.33], [59.31, 9.285], [59.345, 9.245], [59.372, 9.215]))
    const sails = COURSES.map(([a, b, r, c], i) => { const g = kit.live(root), [x, z] = at(a, b); kit.boat(g, 0, 0, { color: '#8a5a36', len: 0.42, cabin: '' }); kit.rod(g, '#e6d3a4', [0.02, 0.04, 0], [0.02, 0.62, 0], 0.012); kit.cut(g, String(c), [[0, 0.12], [-0.22, 0.14], [0, 0.6]], 0.012); kit.cut(g, String(c), [[0.04, 0.14], [0.19, 0.12], [0.04, 0.52]], 0.012); return { g, x, z, r: +r, i } })
    // It is September: the sheep come down from the mountain, whether they want to or not.
    const down = curve(real([59.60, 8.42], [59.565, 8.45], [59.54, 8.42], [59.515, 8.45], [59.505, 8.50])), flock = Array.from({ length: 9 }, (_, i) => { const g = kit.live(root); kit.ball(g, i === 4 ? '#4a4048' : '#fbf6ea', 0.075, 0, 0.09, 0, 0.06, 0.055); kit.ball(g, '#4a4048', 0.03, 0.075, 0.11, 0); for (const x of [-0.035, 0.035]) kit.box(g, '#4a4048', 0.015, 0.06, 0.05, x, 0, 0); return { g, a: -0.012 * i, s: 0.16 * (dice(i) - 0.5) } })
    const shepherd = kit.person(root, 0, 0, 0, { coat: '#c8372d', hat: '#24304a', size: 0.62 }), dog = kit.live(root); kit.box(dog, '#22202b', 0.1, 0.05, 0.045, 0, 0.045, 0); kit.ball(dog, '#ffffff', 0.032, 0.065, 0.1, 0); for (const x of [-0.035, 0.035]) kit.box(dog, '#22202b', 0.014, 0.05, 0.035, x, 0, 0)
    // And the geese leave, in the shape of an arrow.
    const geese = Array.from({ length: 9 }, (_, i) => kit.gull(root, 0, 4, 0, 0.8, '#8a7a6a')), clouds = [[59.9, 8.0, 1.2], [59.75, 9.2, 0.9], [59.3, 7.8, 0.9]].map(([a, b, s]) => { const [x, z] = at(a, b); return { g: kit.cloud(root, x, 4.4 + s, z, s), x } })
    every((t) => {
      trains.forEach(({ c, speed, long, cars: q }, j) => { const w = (t * speed + j * 0.3) % 2, back = w > 1, k = back ? 2 - w : w, half = (q.length * 0.32) / long; q.forEach((g, i) => { const u = lerp(half / 2, 1 - half / 2, k) + (((q.length - 1) / 2 - i) * 0.32) / long; ride(g, c, u, false, 0.06); const p = c.getPointAt(Math.min(0.998, Math.max(0.002, u))); g.visible = land.out(p.x, p.z) < R - 0.6 }) })
      cars.forEach(({ g, i }) => { const w = (t * 0.016 + i * 0.5) % 2; ride(g, highway, w > 1 ? 2 - w : w, w > 1, 0.05) })
      const w = (t * 0.03) % 2; ride(henrik, course, w > 1 ? 2 - w : w, w > 1, 0); henrik.position.y = land.lakes.norsjo.y
      sails.forEach(({ g, x, z, r, i }) => { const a = t * 0.09 + i * 2; g.position.set(x + Math.cos(a) * r * 1.4, 0.01 * Math.sin(t * 2 + i), z + Math.sin(a) * r * 0.6); g.rotation.set(0.12 * Math.sin(t + i), -a - Math.PI / 2, 0) })
      const u = (t * 0.02) % 1.15
      flock.forEach(({ g, a, s }, i) => { const k = Math.min(0.97, Math.max(0.01, u + a)), p = down.getPointAt(k), d = down.getTangentAt(k), x = p.x - d.z * s, z = p.z + d.x * s; g.position.set(x, lift(x, z) + 0.02 * Math.abs(Math.sin(t * 7 + i)), z); g.rotation.y = Math.atan2(-d.z, d.x) + 0.3 * Math.sin(t * 2 + i); g.visible = u < 1.08 })
      for (const [o, a, s] of [[shepherd.g, -0.135, 0], [dog, -0.1, 0.2 * Math.sin(t * 1.6)]] as const) { const k = Math.min(0.97, Math.max(0.01, u + a)), p = down.getPointAt(k), d = down.getTangentAt(k), x = p.x - d.z * s, z = p.z + d.x * s; o.position.set(x, lift(x, z), z); o.rotation.y = o === dog ? Math.atan2(-d.z, d.x) : Math.atan2(d.x, d.z) } shepherd.walk(t * 7, 0.5)
      const fly = ((t * 0.025 + 0.35) % 1) * 1.3 - 0.15, hx = lerp(-17, 21, fly), hz = lerp(-14, 15, fly), dir = Math.atan2(-(15 + 14), 21 + 17)
      geese.forEach((g, i) => { const row = Math.ceil(i / 2), side = i % 2 ? 1 : -1, b = -row * 0.42, s = row * 0.32 * side, cx = Math.cos(dir), cz = -Math.sin(dir); g.position.set(hx + cx * b - cz * s, 7.6 + 0.1 * Math.sin(t * 1.5 + i), hz + cz * b + cx * s); g.rotation.y = dir; g.flap(t * 6 + i * 0.7); g.visible = land.out(g.position.x, g.position.z) < R + 1.5 })
      clouds.forEach(({ g, x }, i) => (g.position.x = x + 0.7 * Math.sin(t * 0.08 + i * 2)))
    })
  },
})
