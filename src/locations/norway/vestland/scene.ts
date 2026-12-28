import * as T from 'three'
import { defineScene } from '@/core/types'
import { readBorder } from '@/engine/border'
import { TAU, dice, hold, lerp, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import { readRelief, type ReliefData } from '@/engine/relief'
import border from './border.json'
import place from './location'
import { ship } from './models'
import { falls, many, trail, wayfinder } from './parts'
import data from './relief.json'
import { sights } from './sights'
import { tales } from './tales'

const RIM = { r: 27, squeeze: 0.72, turn: Math.PI / 2 }, AWAY = 90
/** Flat ground (or water, below 0) for what stands on the map: [lat, lon, radius, height]. */
const LAWNS: [number, number, number, number][] = [
  [61.856, 5.247, 1.1, 0.12], [61.715, 5.4, 0.95, 0.16], [61.6, 5.03, 1.35, 0.1], [61.515, 6.29, 1.15, 0.3], [60.97, 5.12, 1.15, 0.16], [60.695, 5.11, 1.1, 0.13], [60.59, 5.82, 1.15, 0.24], [60.6, 7.5, 1.45, 1.2], [59.7, 5.18, 1.0, 0.13],
  [60.393, 5.324, 0.75, 0.16], [60.63, 6.42, 0.8, 0.22], [60.2, 6.75, 0.75, 0.25], [61.05, 7.3, 0.75, 0.25], [61.87, 6.6, 0.75, 0.25],
  [61.48, 4.69, 1.5, -0.35], [61.037, 4.51, 1.2, -0.35], [60.26, 4.96, 1.15, -0.35],
]

export default defineScene(place, {
  // Seen from the open sea in the west: skerries, islands, fjords, and the ice behind it all. North is to the left.
  view: { yaw: 0, pitch: 44, distance: 62, target: [0, 0, 1], portrait: { yaw: 90, pitch: 55, distance: 70, target: [-6, 0, 0] } },
  north: 360 - AWAY,
  sky: { day: ['#6aa9cf', '#e6f0ee'] },
  build(world) {
    const { kit, root, every, locate } = world, V = (x: number, y: number, z: number) => new T.Vector3(x, y, z)
    kit.island(root, { ...RIM, top: kit.water('#1f6a8f', '#79c6d2'), soil: '#2c6d92', rock: '#69707c' })
    const look = { perKm: 0.145, rise: 0.95, rim: RIM.r - 0.05, squeeze: RIM.squeeze, turn: RIM.turn, center: [60.86, 6.4] as [number, number], away: AWAY, bank: 0.1, soft: 0 }, raw = readRelief(data as ReliefData, look)
    const flat = LAWNS.map(([a, b, r, y]) => { const [x, z] = raw.at(a, b); return { x, z, r, y } }), [hx, hz] = raw.at(61.856, 5.247), [bx, bz] = raw.at(60.525, 5.26), [sx, sz] = raw.at(59.76, 5.47)
    const pool = (y: number, x: number, z: number, cx: number, cz: number, rx: number, rz: number) => Math.abs(x - cx) > rx * 1.2 || Math.abs(z - cz) > rz * 1.2 ? y : lerp(-0.35, y, ramp(Math.hypot((x - cx) / rx, (z - cz) / rz), 0.8, 1.2))
    const land = readRelief(data as ReliefData, { ...look, shape: (y, x, z) => {
      if (z < 8.2 && y < 0.3) y -= 0.13 * (1 - ramp(y, 0.12, 0.3)) // the fjords a little wider than they are, or nobody would see them from up here
      for (const l of flat) if (Math.abs(x - l.x) < l.r + 0.55 && Math.abs(z - l.z) < l.r + 0.55) y = lerp(l.y, y, ramp(Math.hypot(x - l.x, z - l.z), l.r, l.r + 0.55))
      y = pool(y, x, z, hx, hz + 1.25, 2.3, 0.95); y = pool(y, x, z, bx, bz + 0.2, 1.2, 0.62); return pool(y, x, z, sx, sz + 1.6, 1.0, 2.2)
    } })
    // Shaping the ground moves some shores, and out by the sea everything is Vestland anyway.
    const coast = (x: number, z: number) => z > (x < 16 ? 3 : 6.5) && x > -16.6 && x < 20, rough = border.map((r) => r.filter((_, i) => r.length < 120 || (i >> 1) % 3 === 0)), edge = readBorder(rough, raw), known = new Map<number, boolean>()
    // The border has thousands of corners, so ask it once per square, and only near the line for every spot.
    const node = (i: number, j: number) => { const k = i * 1000 + j; let v = known.get(k); if (v === undefined) known.set(k, (v = edge.own(i * 0.45, j * 0.45))); return v }
    const own = (x: number, z: number) => { if (coast(x, z)) return true; const i = Math.floor(x / 0.45), j = Math.floor(z / 0.45), v = node(i, j); return v === node(i + 1, j) && v === node(i, j + 1) && v === node(i + 1, j + 1) ? v : edge.own(x, z) }
    const { at, height, locate: spot } = land
    const ICE = ([[61.67, 6.98, 2.6, 0.9, 0.5], [60.0, 6.35, 1.9, 0.75, 0.15], [60.53, 7.4, 0.75, 0.75, 0], [61.75, 5.68, 0.75, 0.6, 0]] as const).map(([a, b, rx, rz, turn]) => { const [x, z] = at(a, b); return { x, z, rx, rz, c: Math.cos(turn), s: Math.sin(turn) } })
    const ice = (x: number, z: number) => Math.min(...ICE.map(({ x: a, z: b, rx, rz, c, s }) => { const u = x - a, v = z - b; return Math.hypot((u * c + v * s) / rx, (v * c - u * s) / rz) }))
    const [fx, fz] = at(60.6, 7.5)
    land.build(kit, root, (m, steep, wobble, x, z) => {
      const pick = (...c: string[]) => c[Math.floor(wobble * c.length * 0.999)]
      if (!own(x, z)) return m > 1450 ? pick('#e3e9ea', '#dbe2e3') : steep > 1.5 ? pick('#a5aba6', '#aeb3ac') : pick('#b7bfaa', '#afb8a3', '#bdc4b0')
      if (Math.hypot(x - fx, z - fz) < 1.75) return pick('#f8fbfd', '#eef4f8', '#f4f8fb')
      if (m > 900 && ice(x, z) < 0.9 + 0.2 * wobble) return pick('#d7edf6', '#e6f5fa', '#c6e4f0', '#f3fafc')
      if (m > 1380 - 180 * wobble && steep < 1.9) return pick('#f8fbfd', '#eef4f8')
      if (steep > 1.55) return m > 500 ? pick('#7d858b', '#878e92', '#747c84') : pick('#748a68', '#7d858b', '#6b8460')
      if (m > 950) return pick('#a09f86', '#94997c', '#a8a48c'); if (m > 600) return pick('#8fa568', '#9aa871', '#86a062')
      if (z > 8.6) return pick('#93b56c', '#a0ad78', '#87ad63', '#9aa38a') // wind and heather on the outside
      return m > 220 ? pick('#5f9e4f', '#69a856', '#579549') : pick('#79bb58', '#83c462', '#6fb150')
    })
    edge.draw(kit, root, { inside: (x, z) => land.out(x, z) < RIM.r - 0.2 && !coast(x, z) && Array.from({ length: 9 }, (_, i) => height(x + (i ? 0.7 * Math.cos(i * 0.785) : 0), z + (i ? 0.7 * Math.sin(i * 0.785) : 0))).every((h) => h > 0.03) })
    locate(land.locate); world.beyond({ own, height })

    // ---------- the Bergen Line ----------
    const lay = wayfinder((x, z) => { const h = height(x, z); return h < 0.03 ? -0.2 : h }, 14, 0.16, { steep: 9, high: 0.25, wet: 14, inside: (x, z) => land.out(x, z) < RIM.r - 0.3 })
    const STOPS: P2[] = [[7.3, 7.55], [5.65, 4.7], [4.75, 0.35], [6.25, -7.6], [6.15, -9.4], at(60.51, 7.87), at(60.53, 8.05)], way: P2[] = STOPS.slice(1).flatMap((b, i) => lay(STOPS[i], b).slice(i ? 1 : 0))
    const rail = trail(kit, root, '#6b5f58', way, 0.13, height, 0.07) as T.Mesh & { curve: T.Curve<T.Vector3> }; trail(kit, root, '#c9c5ba', way, 0.05, height, 0.1)
    const cars = [0, 1, 2, 3].map((i) => { const g = kit.live(root); kit.box(g, i ? '#c8372d' : '#d8453a', 0.27, 0.12, 0.12, 0, 0.02, 0); kit.box(g, '#2f3b4c', 0.2, 0.045, 0.125, 0, 0.075, 0); if (!i) kit.box(g, '#ffd24a', 0.02, 0.05, 0.1, 0.13, 0.03, 0); return g }), long = rail.curve.getLength(), over = (x: number, z: number) => 0.08 + Math.max(0, height(x, z))

    // ---------- villages, forest and falling water ----------
    const taken: [number, number, number][] = [...LAWNS.map(([a, b, r]): [number, number, number] => [...at(a, b), r * 0.98]), [bx, bz + 0.1, 1.5], [sx, sz, 1.35], [hx, hz - 0.9, 1.3]]; for (let k = 0; k <= 160; k++) { const p = rail.curve.getPointAt(k / 160); taken.push([p.x, p.z, 0.1]) }
    const free = (x: number, z: number, r: number) => taken.every(([a, b, c]) => Math.hypot(x - a, z - b) > c + r) && land.out(x, z) < RIM.r - 0.8
    const paint = ['#f7f3e8', '#f7f3e8', '#c8553d', '#e6c36a', '#f7f3e8', '#8fb0c4', '#d98a5a'], roofs = ['#8a4c3a', '#5f6b78', '#6a5550', '#b5563c']
    const village = (lat: number, lon: number, n: number) => {
      const [x, z] = at(lat, lon)
      for (let i = 0, built = 0; i < 160 && built < n; i++) {
        const a = i * 2.4, d = 0.17 * Math.sqrt(i * 1.5), u = x + Math.cos(a) * d, v = z + Math.sin(a) * d
        if (!land.level(u, v, 0.18, 0.09) || height(u, v) > 0.6 || !free(u, v, 0.23)) continue
        kit.house(root, paint[(i + built) % 7], u, v, { w: 0.23, d: 0.28, h: 0.2, y: height(u, v) - 0.05, turn: 0.5 * (dice(i, n) - 0.5) + (dice(i, lat) > 0.6 ? Math.PI / 2 : 0), chimney: false, roof: roofs[Math.floor(dice(i, lon) * 4)] }); taken.push([u, v, 0.23]); built++
      }
    }
    for (const [a, b, n] of [[60.39, 5.3, 9], [60.3, 5.3, 6], [60.47, 5.33, 3], [59.78, 5.5, 5], [59.8, 5.18, 3], [59.93, 5.65, 3], [60.07, 6.55, 5], [60.32, 6.66, 3], [60.42, 6.75, 2], [60.65, 6.45, 4], [60.86, 7.12, 3], [61.23, 7.1, 5], [61.1, 7.48, 3], [61.21, 6.54, 3], [61.18, 6.0, 2], [61.45, 5.85, 5], [61.32, 5.8, 3], [61.6, 5.07, 5], [61.77, 5.3, 3], [61.94, 5.11, 5], [61.9, 6.0, 4], [61.91, 6.72, 4], [61.77, 6.2, 3], [61.1, 5.5, 3], [60.8, 5.0, 3], [60.57, 5.3, 3], [60.5, 5.05, 3], [60.18, 5.47, 3], [59.61, 5.45, 3], [59.67, 5.95, 3], [59.88, 5.75, 2], [60.62, 5.5, 3], [61.4, 7.35, 2], [61.29, 7.35, 2], [60.02, 5.05, 3], [61.45, 6.3, 2]] as const) village(a, b, n)
    const wood = (lat: number, lon: number, r: number, n: number, kind = kit.spruce) => { const [x, z] = at(lat, lon); kit.forest(root, x, z, r, n, { height, size: 0.33, kind: kind as typeof kit.spruce, seed: Math.round(lat * 100 + lon), skip: (u, v) => { const h = height(u, v); return h < 0.14 || h > 0.75 || !own(u, v) || !land.level(u, v, 0.1, 0.24) || !free(u, v, 0.12) } }) }
    for (const [a, b, r, n] of [[61.75, 6.1, 3, 40], [61.4, 6.2, 3, 50], [61.25, 5.6, 2.6, 40], [60.9, 5.7, 3, 60], [60.62, 6.2, 2.8, 50], [60.35, 5.7, 2.6, 60], [60.1, 5.8, 2.6, 50], [59.75, 6.0, 2.6, 45], [59.8, 5.4, 1.8, 26], [60.3, 6.7, 2.4, 40], [61.15, 7.2, 2.6, 40], [60.85, 6.6, 2.4, 36], [61.9, 6.4, 2.6, 34]] as const) { wood(a, b, r, n); wood(a + 0.05, b - 0.12, r, Math.round(n * 0.4), kit.tree as typeof kit.spruce) }
    // Each waterfall looks for the steepest side near its real place, preferably one that we can see.
    for (const [a, b, w] of [[61.38, 7.44, 0.045], [60.43, 7.22, 0.05], [59.95, 6.58, 0.045], [59.85, 6.33, 0.05], [60.84, 6.72, 0.045], [60.75, 6.45, 0.04], [61.02, 6.6, 0.04], [61.35, 6.1, 0.04], [60.25, 6.15, 0.04], [61.75, 6.65, 0.045], [61.1, 6.2, 0.04], [60.96, 7.0, 0.045]] as const) {
      const [x, z] = at(a, b); let best = 0, from: P2 = [x, z], to: P2 = [x, z]
      for (let i = 0; i < 260; i++) { const r = 0.09 * Math.sqrt(i), q = i * 2.4, u = x + Math.cos(q) * r, v = z + Math.sin(q) * r, h = height(u, v); for (let j = -3; j <= 3; j++) { const e = u + 0.62 * Math.sin(j * 0.32), f = v + 0.62 * Math.cos(j * 0.32), low = height(e, f), mid = height((u + e) / 2, (v + f) / 2), drop = h - low - 2 * Math.max(0, low - 0.15) - Math.max(0, mid - h) * 3 - 0.02 * r; if (drop > best && free(e, f, 0.15)) { best = drop; from = [u, v]; to = [e, f] } } }
      if (best > 0.35) falls(kit, root, from, to, height, w)
    }

    sights(world, spot)
    tales(world, spot)

    // Behind the houses in Florø somebody has just got their report card, and it is all sixes, the best there is. Nobody counts it.
    const [qx, qz] = at(61.6, 5.03), px = qx - 0.35, pz = qz - 1.12, pupil = kit.person(root, px, height(px, pz), pz, { coat: '#f2b632', trousers: '#33405a', skin: '#6f452b', hair: '#1b1413', size: 0.74, turn: Math.PI - 0.15 })
    kit.ball(pupil.head, '#1b1413', 0.104, 0, 0.108, -0.038, 0.09); for (let i = 0; i < 9; i++) { const a = Math.PI * (i / 8), up = i % 2 ? 0.02 : 0; kit.ball(pupil.head, '#1b1413', 0.036, 0.077 * Math.cos(a), 0.118 + 0.064 * Math.sin(a), up - 0.02) }
    const card = kit.live(pupil.g, 0, 0.255, 0.15); card.rotation.x = -0.35; kit.box(card, '#fffdf4', 0.17, 0.2, 0.008, 0, -0.1, 0); kit.box(card, '#c8372d', 0.13, 0.014, 0.004, 0, 0.074, 0.004)
    for (let i = 0; i < 3; i++) { const y = 0.04 - i * 0.052; kit.box(card, '#9aa3ad', 0.075, 0.01, 0.004, -0.032, y - 0.005, 0.004); kit.sign(card, '6', 0.05, 0.045, y, 0.0065, { bg: '#fffdf4', ink: '#1f3a66', font: '700 120px Georgia, serif' }) }
    every((t) => { const u = t % 7, glad = hold(u, 4.2, 4.5, 5.6, 6), lift = 0.035 * glad; pupil.g.position.y = height(px, pz) + 0.05 * glad * Math.abs(Math.sin(u * 8)); card.position.y = 0.255 + lift; pupil.armL.rotation.x = pupil.armR.rotation.x = -1.2 - 0.25 * glad; pupil.head.rotation.x = 0.25 * hold(u, 0.6, 1.1, 2.8, 3.3) })

    // ---------- on the water and in the air ----------
    const lane = (points: P2[]) => new T.CatmullRomCurve3(points.map(([x, z]) => V(x, 0, z)))
    // In the fjords the way is found over the water, at a distance from the shore where there is room.
    const wet = (x: number, z: number) => height(x, z) < -0.02, steer = wayfinder((x, z) => (!wet(x, z) ? 4 : [[0.22, 0], [-0.22, 0], [0, 0.22], [0, -0.22]].every(([a, b]) => wet(x + a, z + b)) ? 0 : 0.6), 18, 0.13, { steep: 0, high: 9, wet: 0 })
    const afloat = (lat: number, lon: number): P2 => { const [x, z] = at(lat, lon); for (let i = 0; i < 900; i++) { const a = i * 2.4, r = 0.05 * Math.sqrt(i), u = x + Math.cos(a) * r, v = z + Math.sin(a) * r; if (wet(u, v) && wet(u + 0.16, v) && wet(u - 0.16, v)) return [u, v] } return [x, z] }
    const sail = (...stops: [number, number][]) => { const p = stops.map(([a, b]) => afloat(a, b)); return lane(p.slice(1).flatMap((b, i) => steer(p[i], b).slice(i ? 1 : 0))) }
    const boats = [
      { g: ship(kit, root, 'express'), s: 0.62, w: 0.02, c: lane([[23, 9.6], [17, 12.3], [12, 13.6], [6, 13.8], [0, 14.1], [-6, 15.4], [-14, 14.8], [-20, 12.2]]) },
      { g: ship(kit, root, 'cat'), s: 0.75, w: 0.045, c: sail([61.12, 6.0], [61.13, 6.4]) },
      { g: ship(kit, root, 'ferry'), s: 0.5, w: 0.1, c: sail([61.12, 6.55], [61.19, 6.55]) }, { g: ship(kit, root, 'ferry'), s: 0.5, w: 0.085, c: sail([59.93, 5.55], [59.84, 5.85]) }, { g: ship(kit, root, 'ferry'), s: 0.5, w: 0.09, c: lane([[6.95, -0.6], [7.3, 0], [7.6, 0.75]]) },
    ]
    for (const [a, b] of [[61.66, 4.95], [60.1, 5.2], [60.9, 4.93], [59.98, 5.6]]) { const [x, z] = at(a, b); for (let i = 0; i < 4; i++) { const u = x + (i % 2) * 0.3, v = z + (i >> 1) * 0.3; if (height(u, v) < 0) kit.ring(root, '#33394a', 0.11, 0.016, u, 0.03, v).rotation.x = Math.PI / 2 } } // fish farms
    const gulls = [0, 1, 2, 3, 4, 5].map((i) => kit.gull(root, 0, 3, 0, 0.75 + i * 0.04)), nests = [spot(61.6, 5.0), spot(61.037, 4.51), spot(60.26, 4.96)]
    const berg = spot(60.393, 5.324), grey = kit.live(root, berg.x, 4.2, berg.z), drops = many(grey, new T.BoxGeometry(0.014, 0.16, 0.014), new T.MeshBasicMaterial({ color: '#cfe6f0', transparent: true, opacity: 0.7 }), 46), m = new T.Matrix4(); kit.cloud(grey, 0, 0, 0, 0.75, '#aab4bd')
    const clouds = [[61.9, 7.4, 1.1], [60.3, 7.6, 1.2], [59.5, 6.6, 1.0]].map(([a, b, s]) => { const [x, z] = at(a, b); return { g: kit.cloud(root, x, 4.4 + s * 0.5, z, s), x } })
    every((t) => {
      boats.forEach(({ g, s, w, c }, i) => { const q = t * w * TAU * 0.5 + i * 1.3, k = 0.5 - 0.5 * Math.cos(q), dir = Math.sin(q) >= 0 ? 1 : -1, d = c.getTangentAt(k); c.getPointAt(k, g.position); g.position.y = 0.012 * Math.sin(t * 1.7 + i); g.rotation.y = Math.atan2(-d.z * dir, d.x * dir); g.scale.setScalar(s) })
      const q = t * 0.055, k0 = (0.5 - 0.5 * Math.cos(q)) * (1 - 1.3 / long), dir = Math.sin(q) >= 0
      cars.forEach((g, i) => { const k = Math.min(1, k0 + ((dir ? 3 - i : i) * 0.3 + 0.15) / long), p = rail.curve.getPointAt(k), a = rail.curve.getPointAt(Math.max(0, k - 0.1 / long)), b = rail.curve.getPointAt(Math.min(1, k + 0.1 / long)), ya = over(a.x, a.z), yb = over(b.x, b.z), s = dir ? 1 : -1; g.position.set(p.x, Math.max(over(p.x, p.z), (ya + yb) / 2), p.z); g.rotation.set(0, Math.atan2(-(b.z - a.z) * s, (b.x - a.x) * s), s * Math.atan2(yb - ya, Math.hypot(b.x - a.x, b.z - a.z)), 'YXZ') })
      gulls.forEach((g, i) => { const n = nests[i % 3], a = t * 0.4 + i * 1.9, r = 1 + i * 0.2; g.position.set(n.x + Math.cos(a) * r, 1.7 + 0.18 * i + 0.1 * Math.sin(t + i), n.z + Math.sin(a) * r * 0.7); g.rotation.y = -a - Math.PI / 2; g.flap(t * 7 + i) })
      for (let i = 0; i < 46; i++) { const k = (t * 0.9 + dice(i, 3)) % 1; m.makeTranslation((dice(i, 1) - 0.5) * 1.5, -0.2 - 3.1 * k, (dice(i, 2) - 0.5) * 0.9); drops.setMatrixAt(i, m) } drops.instanceMatrix.needsUpdate = true; grey.position.x = berg.x + 0.25 * Math.sin(t * 0.15)
      clouds.forEach(({ g, x }, i) => (g.position.x = x + 0.8 * Math.sin(t * 0.07 + i * 2)))
    })
  },
})
