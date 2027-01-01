import { carries } from '@/core/voyage'
import * as T from 'three'
import { defineScene } from '@/core/types'
import { map } from '@/engine/geo'
import { curved, onRails, sketch } from '@/engine/lane'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp, smooth } from '@/engine/ease'
import { home } from '@/locations/norway/home'
import * as vehicles from '@/locations/norway/vehicles'
import place from './location'
import { pavement } from './pavement'
import { promenade } from './street'
import { harbour } from './harbour'

export default defineScene(place, {
  view: { yaw: -42, pitch: 34, distance: 58, target: [1.2, 0.4, 0.8], portrait: { yaw: -42, pitch: 42, distance: 53, target: [1.5, 0, 1] } },
  outside: {},
  sky: { day: ['#6c9cbd', '#dde9ec'] },
  build(world) {
    const { kit, root, sound, sparks, secret, act, every, locate, waters } = world
    // ---------- the map ----------
    // The harbour and the town to scale, 14 units to the kilometre. The outskirts are squeezed twice, directions stay true.
    const R = 22, G = 0.3, town = map({ center: [60.396, 5.32], perKm: 14, near: 0.9, far: 0.16 })
    const at = (lat: number, lon: number): [number, number] => { const [x, z] = town(lat, lon), d = Math.hypot(x, z), k = d > 15 ? (15 + (d - 15) * 0.35) / d : 1; return [x * k, z * k] }
    /** A summit in its true direction, as far out as there is room for it. */
    const summit = (lat: number, lon: number, far: number): [number, number] => { const [x, z] = at(lat, lon), k = far / Math.hypot(x, z); return [x * k, z * k] }
    // Bryggen looks south-west over the harbour, and so do most of the shows: +z in their groups is out over the water, +x runs along the quay to the fish market.
    const FACE = Math.atan2(-0.662, 0.749), along = [Math.cos(FACE), -Math.sin(FACE)], out = [Math.sin(FACE), Math.cos(FACE)]
    const frame = (x: number, z: number, scale = 1) => {
      const g = kit.group(root, x, 0, z)
      g.rotation.y = FACE; g.scale.setScalar(scale)
      const to = (u: number, v: number): [number, number] => [x + (along[0] * u + out[0] * v) * scale, z + (along[1] * u + out[1] * v) * scale]
      return { g, to, world: (u: number, y: number, v: number) => { const [a, b] = to(u, v); return new T.Vector3(a, y * scale, b) } }
    }

    kit.island(root, { r: R, top: kit.water('#35748f', '#8cc0cb') })
    const coast: [number, number][] = [
      [-1, -25], [0.8, -17.5], [0, -13.6], [-1.6, -11.6], [-4.4, -9.9], at(60.4003, 5.3142), at(60.399, 5.318), at(60.3984, 5.3196), at(60.397, 5.32285), at(60.3955, 5.3262), // Sandviken, Skolten, Bryggen
      [2.8, 3], [0.2, 0.95], [-2.5, -1.2], at(60.3989, 5.3102), at(60.4007, 5.3055), at(60.4011, 5.3022), at(60.3993, 5.3015), at(60.3965, 5.307), at(60.3942, 5.311), [-6.9, 5.7], // round Nordnes
      [-8.7, 6.3], [-8.9, 7.7], [-7.2, 10], // Dokken, the quays in Puddefjorden
       [-2.6, 12], [1.2, 12.4], [5.6, 13], [7.7, 12.4], [8.7, 11.1], [10.2, 10.6], [11.7, 11.7], [11.4, 13.7], [9.6, 14.7], [7.4, 14.3], [4.6, 14.3], [1, 13.9], [-2, 13.8], [-4.6, 13], [-7.4, 11.9], // Puddefjorden and Store Lungegårdsvann
      [-10.5, 9.2], [-13.4, 4.6], [-16.4, 0.4], [-25, -1.5], [-25, 8], [-18, 18], [-9, 25], [-5.8, 21], [-4.6, 19.4], [-3.2, 19], [-2.5, 20], [-2.3, 21.6], [-1.6, 25], // Laksevåg, and Nordåsvannet in the south
      [7, 25], [17, 18], [25, 6], [25, -8], [16, -20], [7, -25],
    ]
    kit.area(root, '#8fb56c', coast, { h: G, rim: R })
    const land = (x: number, z: number) => { let inside = false; for (let i = 0, j = coast.length - 1; i < coast.length; j = i++) { const [a, b] = coast[i], [c, d] = coast[j]; if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) inside = !inside } return inside }
    const dry = (x: number, z: number, m = 0.6) => [[0, 0], [m, 0], [-m, 0], [0, m], [0, -m]].every(([a, b]) => land(x + a, z + b))
    const lake = at(60.3904, 5.32833)
    kit.disk(root, '#93b873', 1.86, 0.028, lake[0], G, lake[1], 1.86, 8); kit.disk(root, '#d9cdb4', 1.66, 0.036, lake[0], G, lake[1], 1.66, 8); kit.disk(root, kit.water('#3f86a3', '#a4dbe2'), 1.46, 0.05, lake[0], G, lake[1], 1.46, 8)
    kit.disk(root, '#ffffff', 0.1, 0.9, lake[0], G, lake[1], 0.02, 8)

    // ---------- the seven mountains, clockwise from the north ----------
    const green = ['#86b264', '#6a9a55', '#5b8c50', '#7d9a70', '#a3a596'], low = ['#86b264', '#6a9a55', '#5b8c50']
    const SANDVIK = summit(60.4103, 5.3386, 15), RUNDE = summit(60.4133, 5.3653, 18), FLOYEN = at(60.3946, 5.3436), ULRIK = summit(60.3775, 5.387, 17.6), LOVST: [number, number] = [-1.2, 16.6], DAMSG = summit(60.3775, 5.296, 17), LYDER = summit(60.3735, 5.2406, 18)
    const slopes = ([[...FLOYEN, 7, 5.6, 3, green], [11, -4.2, 5.6, 3, 5, low], [9.3, -7.8, 5.6, 3, 4, low], [...SANDVIK, 6, 4.4, 6, green], [...RUNDE, 7, 6.2, 8, green], [...ULRIK, 5.6, 7.4, 2, green], [...LOVST, 3, 3, 7, green], [...DAMSG, 4, 2.2, 9, low], [...LYDER, 4, 2.6, 11, low]] as [number, number, number, number, number, string[]][])
      .map(([x, z, r, h, seed, colors]) => kit.hill(root, x, z, r, h, { rim: R - 0.05, colors, rough: 0.12, seed }))
    const ground = (x: number, z: number) => G + Math.max(0, ...slopes.map((f) => f(x, z) - 0.27))
    /** The lowest ground under something, so that no corner hangs in the air. */
    const foot = (x: number, z: number, m = 0.35) => Math.min(...[[m, m], [m, -m], [-m, m], [-m, -m]].map(([a, b]) => ground(x + a, z + b)))
    const edge = (x: number, z: number) => Math.hypot(x, z) > R - 0.5
    locate((lat, lon) => { const [x, z] = at(lat, lon); return new T.Vector3(x, ground(x, z), z) })

    // Places of the shows. The filler keeps its distance from `keep`.
    const wharf = frame(3.27, -2.64, 0.92), W = wharf.g, market = frame(4.65, 2.7), hood = frame(8.7, -3.5), shopAt = frame(9.8, 3.9), nordnes = frame(-6.9, -0.9)
    const bull = at(60.392, 5.323), stationAt = at(60.3963, 5.3286), upTo: [number, number] = [FLOYEN[0] - 0.9, FLOYEN[1] - 0.15]
    const herd: [number, number] = [FLOYEN[0] - 1.5, FLOYEN[1] + 2.1], hutAt: [number, number] = [-1.2, 19.9], trold = at(60.32, 5.3297)
    const keep: [number, number, number][] = [[...lake, 1.95], [3.55, 4.4, 0.6], [...bull, 2.1], [bull[0] - 1.2, bull[1] + 1.3, 1.3], [...market.to(0.3, -0.6), 2], [...market.to(0.3, 0.8), 1.7], [...nordnes.to(-1.2, 0.2), 1.3], [...nordnes.to(0.6, 0.3), 1.3], [...nordnes.to(2.2, 0.3), 1.3], [...stationAt, 1.2], ...[[0, 0], [-0.55, 1.25], [-1.4, 1.55], [0.4, 1.4], [1.3, 1.2], [1.2, 2.2], [0, 2.3], [-1.2, 2.5], [-2.6, 2.7]].map(([u, v]): [number, number, number] => [...shopAt.to(u, v), 1.15]), [-0.9, 10.7, 1.2], [...at(60.3925, 5.32), 1.2], [...at(60.4, 5.3041), 1.3], [-5.25, -1.95, 0.9], [...hood.to(0, 0), 2.4], [...hood.to(-1.8, 0.4), 1.5], [...hutAt, 1.6], [...trold, 1.3], [...herd, 1.1], [-1.4, -5.3, 1.1], [-2.6, -7.1, 1.6], ...[-3.5, -2, -0.5, 1, 2.5, 3.6].map((u): [number, number, number] => [...wharf.to(u, 0.4), 1.45]), [...wharf.to(-1.45, -1.6), 1]]
    // Reserve the full pedestrian route before placing infill houses and trees.
    for (const [left, right, back, front] of pavement) {
      for (let x = left; x <= right + 0.4; x += 0.4)
        for (let z = back; z <= front + 0.4; z += 0.4)
          keep.push([...wharf.to(x, z), 0.79])
    }
    const busy = (x: number, z: number, m = 0) => keep.some(([a, b, r]) => Math.hypot(x - a, z - b) < r + m)
    const rail = (x: number, z: number) => { const dx = upTo[0] - stationAt[0], dz = upTo[1] - stationAt[1], k = Math.min(1.05, Math.max(0, ((x - stationAt[0]) * dx + (z - stationAt[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - stationAt[0] - dx * k, z - stationAt[1] - dz * k) < 0.75 }

    /** The kit's spruce with fewer corners: there are a lot of them, and far away. */
    const pine: typeof kit.spruce = (p, x, z, h = 1, y = 0) => { const g = kit.group(p, x, y, z); g.scale.setScalar(h); g.rotation.y = dice(x, z) * TAU; for (let i = 0; i < 3; i++) kit.cone(g, '#2f6b4a', 0.31 - i * 0.07, 0.44, 0, 0.06 + i * 0.26, 0, 6); return g }
    for (const [[x, z], r, n, seed] of [[FLOYEN, 5.6, 74, 2], [SANDVIK, 5, 36, 3], [RUNDE, 5.6, 32, 4], [ULRIK, 5, 30, 5], [[10.6, -6], 4.4, 26, 6], [LOVST, 2.6, 16, 7], [DAMSG, 3.4, 26, 8], [LYDER, 3.4, 24, 9]] as [[number, number], number, number, number][])
      kit.forest(root, x, z, r, n, { height: ground, kind: pine, size: 0.75, seed, skip: (a, b) => edge(a, b) || !dry(a, b, 0.3) || busy(a, b) || rail(a, b) || ground(a, b) > 5 || Math.hypot(a - x, b - z) < 1 || (a - b < 10.5 && Math.hypot(a - 7.5, b + 5) < 3.4) })
    // Ulriken has a mast and a cable car.
    { const [x, z] = ULRIK, y = ground(x, z); kit.rod(root, '#e8e4da', [x + 0.7, y - 0.5, z - 0.5], [x + 0.7, y + 1.5, z - 0.5], 0.05); kit.box(root, '#c8372d', 0.12, 0.3, 0.12, x + 0.7, y + 0.9, z - 0.5)
      const a: [number, number] = [x - 4.9, z - 1.6], ya = ground(...a); kit.rod(root, '#3a3f49', [a[0], ya + 0.6, a[1]], [x - 0.6, y + 0.35, z - 0.2], 0.018); kit.box(root, '#f6f1e2', 0.7, 0.6, 0.6, a[0], ya - 0.1, a[1]); kit.box(root, '#f6f1e2', 0.8, 0.5, 0.6, x - 0.7, y - 0.35, z - 0.2)
      const cars = [0, 1].map(() => { const g = kit.live(root); kit.box(g, '#23262c', 0.34, 0.26, 0.26, 0, -0.32, 0); kit.box(g, '#f2c230', 0.345, 0.03, 0.265, 0, -0.32, 0); kit.box(g, '#f2c230', 0.345, 0.025, 0.265, 0, -0.075, 0); kit.box(g, kit.window, 0.35, 0.11, 0.27, 0, -0.2, 0); return g })
      // One up, one down, and a pause at each end.
      every((t) => cars.forEach((g, i) => { const w = ((t / 26 + i / 2) % 1) * 2, k = 0.05 + 0.9 * smooth(part(w < 1 ? w : 2 - w, 0.12, 0.88)); g.position.set(lerp(a[0], x - 0.6, k), lerp(ya + 0.6, y + 0.35, k), lerp(a[1], z - 0.2, k) + (i ? 0.17 : -0.17)) })) }

    // ---------- streets, quays and the town ----------
    kit.area(root, '#b9a98f', [wharf.to(-4.3, 1.75), wharf.to(4.3, 1.75), wharf.to(4.3, 0.6), wharf.to(-4.3, 0.6)], { y: G, h: 0.04, soft: false })
    kit.box(W, '#8a6a4c', 8.6, 0.1, 0.4, 0, G - 0.03, 1.72)
    for (let i = 0; i < 15; i++) kit.rod(W, '#6e523b', [-4.2 + i * 0.6, -0.1, 1.88], [-4.2 + i * 0.6, G + 0.14, 1.88], 0.05)
    kit.area(root, '#c4b59b', [market.to(-0.95, -2.2), market.to(-0.95, 1.5), market.to(2, 1.5), market.to(2, -2.2)], { y: G, h: 0.035, soft: false })
    kit.path(root, '#cfc2a8', [market.to(0.9, 1), at(60.393, 5.3238), at(60.392, 5.323), at(60.3923, 5.3216)], 1.15, { y: G + 0.03 }) // Torgallmenningen, broad enough to stop a fire
    kit.path(root, '#d9cdb4', [[1.6, 4.4], [-1.6, 2.2], nordnes.to(2.6, 0.05), nordnes.to(0, 0.05), nordnes.to(-2, 0.05), at(60.3989, 5.306)], 0.7, { y: G + 0.03 })
    kit.path(root, '#d9cdb4', [[7.4, 4.5], [7.9, 5.6], [8.5, 6.8], [8.9, 7.7]], 0.4, { y: G + 0.03 }) // Kong Oscars gate, to the station
    const stucco = ['#efe3c8', '#e3c9a4', '#d9a78a', '#f4eee0', '#cdd6d2', '#e8d28f'], wood = ['#fdf8ec', '#f5e3bb', '#e6c9ae', '#fdf8ec', '#cfdbd8', '#d98d6a']
    // The town is paved. Houses on a lawn look like a village, and Bergen has close to 300,000 people.
    kit.area(root, '#c9c0ae', [[2.3, 4], [0.2, 2.1], [-2.4, 0.4], [-6, 3.2], [-5.7, 6.2], [-5.8, 9], [-2.4, 11.3], [1.2, 11.7], [5.2, 12.2], [7, 11.6], [8.6, 10.6], [10.2, 9.9], [10.2, 6], [8, 2.6], [6.9, 0.4], [5.6, 0.6], [6, 2.4], [4, 4.4]], { y: G, h: 0.02 })

    // Bybanen, the light rail: from the lake, over the sound and out through the southern suburbs.
    const tracks = kit.path(root, '#8d9096', [[4.95, 6.5], [6.4, 6.6], [7.8, 7.3], [8.45, 8.7], [8.4, 10.2], [7.8, 11.4], [6.9, 12.2], [6.3, 13.1], [5.6, 14.3], [4.8, 15.3], [4.9, 16.4], [6.4, 17.3], [6.6, 18.9], [5, 20.2]], 0.3, { y: G + 0.1 }).curve
    const stops = tracks.getSpacedPoints(90)
    // The bridge: a deck under the rails for as long as there is water below.
    for (const p of stops.filter((p) => p.z > 12.3 && !dry(p.x, p.z, 0.3))) kit.disk(root, '#a9adb2', 0.27, 0.12, p.x, G - 0.03, p.z, 0.27, 10)
    for (const p of [stops[Math.round(stops.length * 0.5)]].filter((p) => !land(p.x, p.z))) kit.box(root, '#9ba0a5', 0.3, G, 0.14, p.x, 0, p.z)
    for (const d of [-0.07, 0.07]) kit.path(root, '#e3e6e8', stops.filter((_, i) => i % 5 === 0).map((p, i, all): [number, number] => { const a = all[Math.max(0, i - 1)], b = all[Math.min(all.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z); return [p.x - ((b.z - a.z) / l) * d, p.z + ((b.x - a.x) / l) * d] }), 0.025, { y: G + 0.115 })

    // Two roads with traffic. One from the market past the park and over the bridge Puddefjordsbroen, one north through Sandviken.
    const gray = '#85888c', [A, B]: [number, number][] = [[-1.55, 11.75], [-3.3, 14.95]]
    const south: [number, number][] = [[7.3, 4.4], [6.1, 4.95], [4.9, 5.55], [4.15, 6.9], [3.85, 8.6], [3.6, 10.2], [2.4, 11.5], [0.6, 11.95], A], west: [number, number][] = [B, [-4.4, 16.6], [-4.9, 18.2], [-5.6, 19.6]], north: [number, number][] = [[-0.3, -5.6], [0.1, -7.2], [0.7, -9.5], [1.5, -12], [2.3, -14.6], [2.5, -17.5], [2.2, -21.2]]
    for (const w of [south, west, north]) { kit.path(root, gray, w, 0.44, { y: G + 0.045 }); kit.path(root, '#f1ead6', w, 0.025, { y: G + 0.05 }) }
    /** The bridge is a high arch, so that ships can pass. */
    const span = Math.hypot(B[0] - A[0], B[1] - A[1]), over = (x: number, z: number) => { const k = ((x - A[0]) * (B[0] - A[0]) + (z - A[1]) * (B[1] - A[1])) / span ** 2; return k > 0 && k < 1 && z > 11.5 && z < 15.3 ? 0.62 * Math.sin(k * Math.PI) ** 0.8 : 0 }
    for (let i = 0; i < 12; i++) {
      const p = (k: number) => new T.Vector3(lerp(A[0], B[0], k), G + 0.03 + 0.62 * Math.sin(k * Math.PI) ** 0.8, lerp(A[1], B[1], k)), a = p(i / 12), b = p((i + 1) / 12), g = kit.group(root, a.x, a.y, a.z)
      g.lookAt(b); kit.box(g, '#a9adb2', 0.52, 0.05, a.distanceTo(b) + 0.03, 0, -0.04, a.distanceTo(b) / 2); kit.box(g, gray, 0.42, 0.01, a.distanceTo(b) + 0.02, 0, 0.011, a.distanceTo(b) / 2); for (const u of [-0.25, 0.25]) kit.box(g, '#e3e6e8', 0.02, 0.09, a.distanceTo(b), u, 0, a.distanceTo(b) / 2)
      if (i === 3 || i === 5 || i === 7 || i === 9) kit.box(root, '#9ba0a5', 0.34, a.y, 0.1, a.x, 0, a.z)
    }
    const lanes = [[...south, [lerp(A[0], B[0], 0.33), lerp(A[1], B[1], 0.33)], [lerp(A[0], B[0], 0.67), lerp(A[1], B[1], 0.67)], ...west], north].map((w) => new T.CatmullRomCurve3((w as [number, number][]).map(([x, z]) => new T.Vector3(x, 0, z)))), kerb = lanes.flatMap((c) => c.getSpacedPoints(80))
    const cars = ['#d8402f', '#f3f0e6', '#2f6fb0', '#e9b23b', '#3a3f49', '#4f8a6a', '#f3f0e6', '#d8402f'].map((c, i) => {
      const g = kit.live(root); g.scale.setScalar(0.74)
      if (i % 4 === 1) vehicles.bus(kit, g, 'skyss', { len: 1, h: 0.3, w: 0.27 }) // a city bus
      else { kit.box(g, c, 0.46, 0.12, 0.22, 0, 0.04, 0); kit.box(g, '#33405a', 0.25, 0.1, 0.19, -0.02, 0.16, 0); kit.box(g, c, 0.23, 0.02, 0.2, -0.02, 0.25, 0) }
      return { g, lane: lanes[i < 5 ? 0 : 1], off: [0, 0.17, 0.4, 0.62, 0.83, 0.1, 0.45, 0.8][i] }
    }), spotAt = new T.Vector3(), way = new T.Vector3()
    every((t) => cars.forEach(({ g, lane, off }) => {
      // There on one side of the road, back on the other.
      const w = ((t * 0.85) / lane.getLength() / 2 + off) % 1, there = w < 0.5, k = there ? w * 2 : 2 - w * 2
      lane.getPointAt(k, spotAt); lane.getTangentAt(k, way); if (!there) way.negate()
      const [front, back] = [0.2, -0.2].map((u) => over(spotAt.x + way.x * u, spotAt.z + way.z * u)) // on both axles, or a long bus digs into the ramp
      g.position.set(spotAt.x - way.z * 0.12, G + 0.045 + (front + back) / 2, spotAt.z + way.x * 0.12)
      g.rotation.set(0, -Math.atan2(way.z, way.x), Math.atan2(front - back, 0.4), 'YXZ')
      g.scale.setScalar(0.74 * Math.max(0.01, Math.min(1, k * 14, (1 - k) * 14)))
    }))

    /** What is already built, so that nothing ends up inside something else. */
    const taken: [x: number, z: number, r: number][] = []
    const free = (x: number, z: number, r: number) => dry(x, z, r + 0.05) && !edge(x, z) && !busy(x, z, r - 0.25) && !rail(x, z) && taken.every(([a, b, q]) => Math.hypot(x - a, z - b) > r + q) && stops.every((p) => Math.hypot(x - p.x, z - p.z) > r + 0.2) && kerb.every((p) => Math.hypot(x - p.x, z - p.z) > r + 0.26)
    const claim = (x: number, z: number, r: number) => { if (!free(x, z, r)) return false; taken.push([x, z, r]); return true }

    /** A small wooden house for the crowd: few corners, because there are hundreds. */
    const cottage = (x: number, z: number, k: number, turn: number, y = foot(x, z, 0.25)) => {
      const w = 0.5, d = 0.58, h = 0.42 + 0.2 * dice(k, 4), up = 0.29, g = kit.group(root, x, y - 0.04, z), tilt = Math.atan2(up, w / 2), roof = dice(k, 5) > 0.4 ? '#a85a42' : '#5b5560'
      g.rotation.y = turn
      kit.cut(g, wood[Math.floor(dice(k, 2) * 6)], [[-w / 2, 0], [w / 2, 0], [w / 2, h], [0, h + up], [-w / 2, h]], d)
      for (const s of [-1, 1]) { kit.box(g, roof, 0.45, 0.05, d + 0.1, s * 0.14, h + up / 2 - 0.02, 0).rotation.z = -s * tilt; kit.box(g, kit.window, 0.09, 0.15, d + 0.03, s * 0.12, h * 0.45, 0); kit.box(g, kit.window, w + 0.03, 0.15, 0.1, 0, h * 0.45, s * 0.15) }
    }
    /** Something from the last fifty years: bands of glass and a flat roof. */
    const modern = (x: number, z: number, w: number, h: number, d: number, turn: number, wall: string, y = foot(x, z)) => {
      const g = kit.group(root, x, y - 0.05, z), floors = Math.max(2, Math.round(h / 0.24)); g.rotation.y = turn
      kit.box(g, wall, w, h + 0.05, d)
      for (let f = 0; f < floors; f++) kit.box(g, f % 3 === 1 ? kit.windowOff : kit.window, w + 0.03, 0.11, d + 0.03, 0, 0.13 + (f * h) / floors, 0)
      for (const u of [-1, 1]) for (const v of [-1, 1]) kit.box(g, wall, 0.09, h + 0.05, 0.09, u * (w / 2 - 0.02), 0, v * (d / 2 - 0.02))
      kit.box(g, '#7c848c', w * 0.4, 0.1, d * 0.45, w * 0.12, h + 0.05, 0)
      return g
    }
    /** Plaster and a coloured roof, three floors. The windows go right through, which saves half of them. */
    const stone = (x: number, z: number, k: number) => {
      const w = 0.68, d = 0.66, h = 0.6 + 0.4 * dice(k, 4), g = kit.group(root, x, foot(x, z), z); g.rotation.y = FACE
      kit.box(g, stucco[Math.floor(dice(k, 2) * 6)], w, h, d); kit.box(g, '#fff4e2', w + 0.07, 0.05, d + 0.07, 0, h - 0.03, 0); kit.box(g, ['#a35f45', '#6a5a58', '#8a5648'][Math.floor(dice(k, 5) * 3)], w - 0.04, 0.09, d - 0.04, 0, h + 0.02, 0)
      for (let f = 0; f < 3; f++) for (const s of [-0.17, 0.17]) { const y = (h / 3) * (f + 0.28), on = dice(k + f, s) < 0.6 ? kit.window : kit.windowOff; kit.box(g, on, 0.14, h * 0.17, d + 0.03, s, y, 0); kit.box(g, on, w + 0.03, h * 0.17, 0.14, 0, y, s) }
    }
    /** A round tree with few corners. */
    const bush = (x: number, z: number, h: number) => { const g = kit.group(root, x, foot(x, z, 0.1), z); g.scale.setScalar(h * 2.6); kit.box(g, '#7a5a42', 0.035, 0.2, 0.035); kit.ball(g, '#6fa653', 0.12, 0, 0.26, 0); kit.ball(g, '#6fa653', 0.08, 0.07, 0.2, 0.03) }
    const facade = ['#e9ecec', '#cfd6da', '#b9c2c8', '#e3d8c6', '#b5674f', '#f2efe8']

    // Buildings that people in Bergen would look for.
    const grieghall: [number, number] = [5.45, 12.02], hall: [number, number] = [6.95, 6.12], rails: [number, number] = [9.55, 8.35], arena: [number, number] = [8.8, 17.1]
    taken.push([...grieghall, 0.98], [...hall, 0.55], [12.6, 13.4, 1.2], [ULRIK[0] - 4.9, ULRIK[1] - 1.6, 0.5], [4.8, 10.15, 0.55], [5.75, 10.72, 0.5], [7.05, 10.72, 0.65], [...rails, 1], [rails[0] + 1, rails[1] + 0.9, 0.7], [7.25, 1.2, 0.85], [8.15, 3.1, 0.75], [...arena, 1.5], [arena[0] - 1.2, arena[1] + 1.35, 0.75], [4.95, 7.35, 0.35], [-7.9, 7.6, 1.1], [5.7, 5.2, 0.75])
    modern(...hall, 0.95, 1.6, 0.42, FACE, '#c9c6bd', G) // the town hall, a slab of concrete above the old roofs
    { const y = foot(12.6, 13.4, 0.8); modern(12.6, 13.4, 1.5, 1.25, 0.7, 0.5, '#e4e2da', y); modern(12, 13.95, 0.8, 0.6, 0.6, 0.5, '#d8d4c8', y) } // Haukeland, the big hospital under Ulriken
    { // The art museums in a row along the lake: Stenersen, Rasmus Meyer, and Lysverket, once the office of the power company
      modern(4.8, 10.15, 0.8, 0.5, 0.6, -0.75, '#d9d7cf', G)
      kit.house(root, '#e8d9b4', 5.75, 10.72, { w: 0.6, d: 0.72, h: 0.5, y: G, turn: -0.3 + Math.PI / 2, roof: '#a35f45', chimney: false })
      const g = kit.group(root, 7.05, G, 10.72); g.rotation.y = 0.28; kit.box(g, '#dcd6c6', 1.15, 0.72, 0.5); kit.box(g, '#6fa08c', 1.2, 0.07, 0.55, 0, 0.72, 0); for (let k = 0; k < 7; k++) kit.box(g, kit.window, 0.07, 0.5, 0.53, -0.48 + k * 0.16, 0.12, 0)
    }
    { // The music pavilion in the park, all iron lace
      const g = kit.group(root, 4.95, G, 7.35); kit.disk(g, '#e4ddca', 0.27, 0.1, 0, 0, 0, 0.27, 8); for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU; kit.rod(g, '#f6f1e2', [Math.cos(a) * 0.23, 0.1, Math.sin(a) * 0.23], [Math.cos(a) * 0.23, 0.45, Math.sin(a) * 0.23], 0.014) }
      kit.lathe(g, '#5f8f7d', [[0.32, 0.43], [0.2, 0.55], [0.07, 0.62], [0, 0.78]], 0, 0, 0, 8)
    }
    for (let k = 0; k < 14; k++) { const a = (k / 14) * TAU + 0.2, x = lake[0] + Math.cos(a) * 1.72, z = lake[1] + Math.sin(a) * 1.72; if (k % 3 === 0) kit.lamp(root, x, z, G, 0.5); else if (kerb.every((p) => Math.hypot(x - p.x, z - p.z) > 0.4) && stops.every((p) => Math.hypot(x - p.x, z - p.z) > 0.32)) kit.tree(root, x, z, 0.5, G, k % 3 === 1 ? '#6fa653' : '#d98fb0') } // rhododendrons, more or less
    for (const [x, z] of [bull, market.to(0.4, 2.4), [4.5, 5.35], [0.2, 7.8]].map(([a, b]) => [a + 1, b - 0.5])) kit.lamp(root, x, z, G, 0.6)
    { // The Sailors' Monument on the main square
      const g = kit.group(root, 3.55, G, 4.4); g.rotation.y = FACE; kit.box(g, '#a8a39a', 0.62, 0.05, 0.62); kit.box(g, '#b9b4aa', 0.4, 0.62, 0.4, 0, 0.05, 0); kit.box(g, '#a8a39a', 0.44, 0.05, 0.44, 0, 0.67, 0)
      for (const [x, z] of [[0, 0.25], [0, -0.25], [0.25, 0], [-0.25, 0], [0.24, 0.24], [-0.24, 0.24]]) kit.lathe(g, '#4f7a6c', [[0, 0], [0.045, 0], [0.035, 0.16], [0.02, 0.18], [0.03, 0.22], [0, 0.25]], x, 0.05, z, 7)
    }
    // People in the park and on the squares, and cars parked where one should not.
    const folk = [[2.2, 4.9], [3.1, 5.2], [3.6, 6.1], [1.5, 7.3], [4.4, 7.9], [4.6, 8.9], [4.9, 9.4], [6.1, 7.05], [7.7, 9.7], [8.6, 7.2], [7, 5.4], [7.95, 6.3], [6.3, 5.6], [2.6, 7.5], [6.6, 10.3], [9, 6.9], [-1.3, 9.2], [0.2, 9.3]]
    folk.forEach(([x, z], i) => kit.person(root, x, G + 0.04, z, { coat: ['#ffc928', '#2f8fd0', '#e0442f', '#5b9a63', '#8a5a9e', '#f3ead6'][i % 6], size: 0.8, turn: dice(i, 41) * TAU }).g.traverse((o) => { o.userData.live = false }))
    for (const [x, z, t, c] of [[7.05, 5, 0.7, '#4f8a6a'], [7.35, 5.3, 0.7, '#f3f0e6'], [7.65, 5.6, 0.7, '#2f6fb0'], [8.75, 6.35, 1.2, '#d8402f'], [8.35, 5.45, 1.2, '#e9b23b']] as const) { const g = kit.car(root, c, x, G + 0.03, z); g.userData.live = false; g.rotation.y = t; g.scale.setScalar(0.74) }
    { // The railway station, and the line to Oslo, which goes straight into Ulriken
      const g = carries(kit.group(root, rails[0], G, rails[1]), 'bergen'), grey = '#a59f94', arch = (r: number, d: number, c: Parameters<typeof kit.box>[1], x: number) => (kit.cut(g, c, Array.from({ length: 13 }, (_, i): [number, number] => [Math.cos((i / 12) * Math.PI) * r, 0.42 + Math.sin((i / 12) * Math.PI) * r * 0.75]), d, x, 0, 0).rotation.y = Math.PI / 2)
      g.rotation.y = -Math.atan2(1.95, 2.1)
      for (const s of [-1, 1]) kit.box(g, grey, 1.3, 0.44, 0.1, 0, 0, s * 0.42)
      arch(0.46, 1.28, kit.window, 0); for (const x of [-0.3, 0.1, 0.5]) arch(0.475, 0.05, '#6f7a80', x)
      kit.box(g, grey, 0.14, 0.62, 1.02, -0.66, 0, 0); arch(0.5, 0.14, grey, -0.66); for (const s of [-1, 1]) kit.box(g, '#8f897e', 0.2, 0.75, 0.2, -0.66, 0, s * 0.46); kit.box(g, '#3f3a36', 0.16, 0.3, 0.3, -0.67, 0, 0); kit.disk(g, '#fffaf0', 0.09, 0.17, -0.65, 0.62, 0, 0.09, 14).rotation.z = Math.PI / 2
      kit.box(g, '#7d776c', 2.6, 0.03, 0.3, 1.2, 0.01, 0); for (const s of [-0.06, 0.06]) kit.box(g, '#d5d9dc', 2.6, 0.02, 0.02, 1.2, 0.04, s)
      kit.box(g, '#6a9a55', 0.7, 0.5, 0.6, 2.3, 0, 0); kit.box(g, '#a39d90', 0.12, 0.56, 0.66, 1.92, 0, 0); kit.box(g, '#17151a', 0.05, 0.36, 0.3, 1.85, 0.04, 0)
      const train = kit.live(g); for (const n of [-1, 0, 1]) (n > 0 ? vehicles.engine : vehicles.railcar)(kit, kit.live(train), 'bergen', { len: 0.39, h: 0.2, w: 0.16, x: n * 0.4 })
      every((t) => { const w = (t / 34) % 1; train.position.x = 3 * (ramp(w, 0.3, 0.42) - ramp(w, 0.8, 0.92)) })
    }
    { // Kjøttbasaren, the meat bazaar, between the wharf and the market
      const g = kit.group(root, 7.25, G, 1.2), brick = '#b5563c', band = '#ecd2a6'; g.rotation.y = FACE
      kit.box(g, brick, 1.35, 0.72, 0.66); for (const y of [0.3, 0.7]) kit.box(g, band, 1.38, 0.04, 0.69, 0, y, 0); kit.cut(g, '#5f646c', [[-0.35, 0], [0.35, 0], [0, 0.36]], 1.3, 0, 0.72, 0).rotation.y = Math.PI / 2
      for (const x of [-0.45, 0, 0.45]) { kit.box(g, brick, 0.36, 0.2, 0.08, x, 0.72, 0.31); kit.box(g, brick, 0.2, 0.14, 0.08, x, 0.92, 0.31); kit.box(g, band, 0.1, 0.08, 0.09, x, 1.06, 0.31); for (const y of [0.06, 0.4]) kit.box(g, kit.window, 0.2, 0.2, 0.69, x, y, 0) }
    }
    { // Dokken: containers, a crane, and the coastal express at her quay
      kit.area(root, '#b5b0a5', [[-8.5, 6.7], [-8.65, 7.7], [-7.6, 9.2], [-6.6, 8.6], [-6.6, 6.3]], { y: G, h: 0.025, soft: false })
      for (let i = 0; i < 9; i++) { const g = kit.group(root, -7.75 + (i % 3) * 0.36, G, 6.95 + Math.floor((i % 9) / 3) * 0.62); g.rotation.y = 0.2; for (let k = 0; k <= Math.floor(dice(i, 3) * 2.6); k++) kit.box(g, ['#c8553d', '#2f6f9c', '#e0a53e', '#5b8f6a', '#d8d4c8'][Math.floor(dice(i, k + 4) * 5)], 0.22, 0.2, 0.52, 0, k * 0.2, 0) }
      const c = kit.group(root, -8.35, G, 7.35); for (const s of [-0.2, 0.2]) kit.rod(c, '#e0a53e', [0, 0, s], [0, 1.1, s * 0.4], 0.035); kit.box(c, '#e0a53e', 1.3, 0.07, 0.09, -0.35, 1.1, 0); kit.box(c, '#f6f1e2', 0.2, 0.16, 0.2, 0.1, 0.94, 0)
    }
    /** A big ship: hull, decks full of windows, a funnel. Points along +x. */
    const liner = (x: number, z: number, turn: number, len: number, hull: string, stripe: string, funnel: string, decks: number) => {
      const g = kit.boat(root, x, z, { color: hull, len, turn, cabin: '' }), b = len * 0.3, top = len * 0.11
      g.userData.live = false; kit.box(g, stripe, len * 0.66, len * 0.03, len * 0.343, -len * 0.165, top - len * 0.035, 0)
      for (let k = 0; k < decks; k++) { const w = len * (0.8 - k * 0.09), y = top + k * 0.17; kit.box(g, '#fbf9f2', w, 0.17, b - k * 0.03, -len * 0.06, y, 0); kit.box(g, kit.window, w + 0.02, 0.07, b - k * 0.03 + 0.02, -len * 0.06, y + 0.05, 0) }
      kit.box(g, funnel, len * 0.08, 0.32, b * 0.42, -len * 0.26, top + decks * 0.17, 0); kit.rod(g, '#e8e4da', [len * 0.12, top + decks * 0.17, 0], [len * 0.12, top + decks * 0.17 + 0.3, 0], 0.015)
      return g
    }
    carries(liner(-9.55, 7.3, -Math.PI / 2, 2.5, '#26262b', '#c8372d', '#c8372d', 2), 'coast', 'fjord')
    vehicles.quay(kit, root, -8.75, 7.35, -Math.PI / 2, 2.5, 0.82, G)
    // The way out: past Nordnes and north through Byfjorden.
    waters('coast', { lane: sketch([[-9.42, 7.3, 'Bergen'], [-9.7, 5.6], [-11.4, 2.6], [-13.6, -1.6], [-16, -6.5], [-15, -12], [-11, -17], [-8.5, -24]]), size: 4.6, far: 3.4 }); waters('fjord', { lane: sketch([[-8.5, -24], [-11, -17], [-15, -12], [-16, -6.5], [-13.6, -1.6], [-11.4, 2.6], [-9.7, 5.6], [-9.42, 7.3, 'Bergen']]), size: 4.6, far: 3.4 })
    { const [a, b] = [rails[0], rails[1]], turn = Math.atan2(1.95, 2.1), on = (d: number): [number, number] => [a + Math.cos(turn) * d, b + Math.sin(turn) * d]; waters('bergen', { lane: onRails([[{ long: 4, at: (d) => ({ x: on(4 - d)[0], y: G + 0.03, z: on(4 - d)[1], deep: Math.max(2.1 - d, d - 3.35) }) }]], [[...on(0.5), 'Bergen']]), size: 1.35, far: 1.6 }) }
    // Skoltegrunnskaien, where the cruise ships tie up next to the fortress.
    kit.box(root, '#b5b0a5', 3.2, G + 0.02, 0.5, -5.7, 0, -8.6); liner(-6.2, -9.5, 0, 3.7, '#fbf9f2', '#2f5f9c', '#2f5f9c', 4)

    // Small wooden houses on Nordnes.
    for (const [u, v] of [[-4.2, -1.1], [-3.1, -1.15], [0.2, -1.2], [1.3, -1.25], [2.4, -1.2], [-3.9, 1], [-2.9, 1.3], [-1.4, 1.7], [0.4, 1.8], [1.6, 1.9], [2.9, 1.8], [-0.6, 2.7], [1, 2.9], [2.4, 3], [3.8, 2.6], [4, -0.9]]) { const [x, z] = nordnes.to(u, v), k = u * 7 + v; if (dry(x, z, 0.4) && u < 3.7 && Math.hypot(x + 5.25, z + 1.95) > 0.95) { taken.push([x, z, 0.38]); kit.house(root, wood[Math.floor(dice(k, 2) * 6)], x, z, { w: 0.62, d: 0.68, h: 0.4 + 0.12 * dice(k, 4), y: G, turn: FACE + 0.25 * (dice(k, 3) - 0.5), roof: '#a85a42' }) } }
    // The centre: stone houses from after the fire of 1916, older wooden ones to the west, and new offices mostly round the lakes in the south-east.
    for (let i = -16; i < 13; i++) for (let j = -3; j < 17; j++) {
      const [x, z] = market.to(i * 0.9 + 0.1 * dice(i, j), j * 0.93 + 0.1 * dice(j, i)), k = i * 31 + j
      if (z > 12.6 || x > 11 || x < -6.6 || ground(x, z) > G + 0.5 || dice(k, 9) < 0.07 || !claim(x, z, 0.4)) continue
      const fresh = dice(k, 11) < (x > 3 && z > 7 ? 0.6 : x > -1 ? 0.13 : 0.05)
      if (fresh) modern(x, z, 0.7, 0.75 + 0.5 * dice(k, 4), 0.66, FACE, facade[Math.floor(dice(k, 2) * 6)], G)
      else if (Math.hypot(x - 2.2, z - 5.6) < 7 && x > -2.6) stone(x, z, k)
      else cottage(x, z, k, FACE + (dice(k, 7) > 0.6 ? Math.PI / 2 : 0) + 0.24 * (dice(k, 3) - 0.5), G)
    }
    // Vågsbunnen, the old quarter between the market and the station: small houses wherever one fits.
    for (let x = 4.6, i = 0; x < 10.6; x += 0.36, i++) for (let z = 0.8, j = 0; z < 8; z += 0.36, j++) { const k = i * 23 + j, a = x + 0.1 * dice(k, 1); if (ground(a, z) < G + 0.7 && claim(a, z, 0.36)) (dice(k, 11) < 0.45 ? stone(a, z, k) : cottage(a, z, k, FACE + (dice(k, 7) > 0.5 ? Math.PI / 2 : 0))) }
    // New flats along the old shipyard shore of Puddefjorden, facing the water.
    for (const [x, z, t] of [[-10.2, 10.6, 0.7], [-9.2, 11.4, 0.7], [-8.1, 12.2, 0.6], [-6.7, 12.9, 0.45], [-5.5, 13.5, 0.4], [-4.3, 14.1, 0.3], [-1.4, 14.7, 0], [-0.2, 14.8, 0], [1, 14.9, 0], [2.2, 15, 0], [5.3, 15.2, 0], [6.6, 15.2, 0], [8, 15.3, 0], [9.4, 15.6, 0.1]]) if (claim(x, z, 0.52)) modern(x, z, 0.85, 0.8 + 0.5 * dice(x, z), 0.55, Math.PI - t, facade[Math.floor(dice(z, x) * 6)])
    // The suburbs of tower blocks from the 1960s and 70s: Loddefjord behind Lyderhorn, Fyllingsdalen behind Løvstakken, Landås below Ulriken.
    for (const [x, z, t] of [[-13.6, 14.6, 0.5], [-12.4, 15.4, 0.5], [-14.7, 13.5, 0.5], [-12.9, 16.4, 0.5], [-8.6, 18.9, 0.2], [-7.3, 19.2, 0.2], [-9.9, 18.3, 0.2], [-6.4, 18, 0.2], [10.6, 17.2, -0.4], [11.9, 16.4, -0.4], [9.4, 18.3, -0.4]]) if (claim(x, z, 0.55)) modern(x, z, 1, 1.05 + 0.45 * dice(x, z), 0.42, t, facade[Math.floor(dice(x, 6) * 4)])
    // A block of flats in Fyllingsdalen, right where it is on the map. On the third floor, with the window at the back, somebody is writing Rust: the crab on the lid says so. Nobody counts it.
    { const x = -5.9, z = 16.8, turn = Math.PI - 0.6; taken.push([x, z, 0.55], [x + Math.sin(turn) * 0.8, z + Math.cos(turn) * 0.8, 0.45]) // room for the view
      const { g, room } = home(kit, root, '#e3d8c6', x, z, { w: 1.02, h: 1.64, d: 0.82, floors: 4, bays: 3, turn, y: foot(x, z) - 0.03, roof: '#7c848c', floor: 2, view: 0.6, paper: kit.glow('#e0b98c', '#dccbb0') }); kit.box(g, '#7c848c', 0.36, 0.12, 0.34, 0.12, 1.7, 0)
      const nook = kit.group(room, 0, 0, 0.055) // close to the window, so that one can look in from above
      kit.box(nook, '#a8703f', 0.38, 0.012, 0.13, 0, 0.103, -0.135); for (const u of [-0.17, 0.17]) for (const v of [-0.185, -0.085]) kit.rod(nook, '#7a5038', [u, 0, v], [u, 0.105, v], 0.006) // the desk
      kit.box(nook, '#2b3040', 0.09, 0.012, 0.09, 0, 0.055, -0.29); kit.box(nook, '#2b3040', 0.09, 0.12, 0.012, 0, 0.075, -0.34); kit.rod(nook, '#2b3040', [0, 0, -0.29], [0, 0.055, -0.29], 0.01) // the chair
      const coder = kit.person(nook, 0, -0.012, -0.285, { coat: '#3f6b57', trousers: '#33405a', hair: '#3b271c', size: 0.5 }); coder.legL.rotation.x = coder.legR.rotation.x = -1.45
      for (let i = 0; i < 26; i++) { const a = i * 2.4, up = 1 - i / 17, r = Math.sqrt(Math.max(0, 1 - up * up)), front = Math.sin(a) * r; if (up < (front > 0.15 ? 0.45 : -0.5)) continue; kit.ball(coder.head, i % 3 ? '#3b271c' : '#4a3224', 0.032, Math.cos(a) * r * 0.088, 0.078 + up * 0.08, -0.012 + front * 0.08) } // curls
      for (const s of [-1, 1]) { kit.ring(coder.head, '#15171f', 0.027, 0.006, s * 0.034, 0.07, 0.09); kit.rod(coder.head, '#15171f', [s * 0.061, 0.074, 0.088], [s * 0.086, 0.078, 0], 0.005) } kit.rod(coder.head, '#15171f', [-0.008, 0.074, 0.092], [0.008, 0.074, 0.092], 0.005) // glasses
      const steel = '#59616e', rust = kit.lit('#f4642c'), lid = kit.group(nook, 0, 0.12, -0.105); kit.box(nook, steel, 0.125, 0.006, 0.08, 0, 0.115, -0.145); lid.rotation.x = 0.3
      kit.box(lid, steel, 0.125, 0.068, 0.006); kit.box(lid, kit.lit('#cfe4ff'), 0.113, 0.057, 0.002, 0, 0.006, -0.004)
      const crab = kit.group(lid, 0, 0.03, 0.004); kit.ball(crab, rust, 0.021, 0, 0, 0, 0.013, 0.004)
      for (const s of [-1, 1]) {
        for (const [a, b] of [[0.022, -0.017], [0.029, -0.011], [0.032, -0.003]]) kit.rod(crab, rust, [s * 0.013, -0.004, 0], [s * a, b, 0], 0.0022)
        kit.rod(crab, rust, [s * 0.016, 0.005, 0], [s * 0.029, 0.013, 0], 0.003); for (const [u, v, r] of [[0.027, 0.02, 0.5], [0.035, 0.018, -0.5]]) kit.ball(crab, rust, 0.0042, s * u, v, 0, 0.0075, 0.003).rotation.z = s * r
        kit.ball(crab, '#ffffff', 0.0052, s * 0.007, 0.008, 0.004, 0.0062, 0.003); kit.ball(crab, '#15171f', 0.0027, s * 0.006, 0.008, 0.007, 0.0035, 0.002)
      }
      kit.disk(nook, '#c8372d', 0.013, 0.026, 0.12, 0.115, -0.12, 0.013, 10) // coffee
      kit.box(room, '#8a5c3a', 0.2, 0.01, 0.05, -0.17, 0.2, -0.41); ['#c8372d', '#e2a63c', '#2f7fa6', '#5b9a63', '#f1efe8'].forEach((c, i) => kit.box(room, c, 0.02, 0.055 + 0.012 * (i % 3), 0.035, -0.235 + i * 0.026, 0.21, -0.41)); kit.halo(room, '#ffd9a0', 0.8, 0, 0.2, -0.1, { strength: 0.3 })
      every((t) => { // He types in bursts, and then the compiler has something to say.
        const busy = Math.sin(t * 0.6) > -0.35 ? 1 : 0
        coder.armL.rotation.set(-1.12 + 0.07 * busy * Math.sin(t * 19), 0, 0.25); coder.armR.rotation.set(-1.12 + 0.07 * busy * Math.sin(t * 15 + 1), 0, -0.25); coder.head.rotation.set(0.12 + 0.03 * Math.sin(t * 1.7), 0, busy ? 0 : 0.14 * Math.sin(t * 1.1))
      })
    }
    // Small houses fill the rest: north through Sandviken, out on Nordnes, west in Laksevåg, and south as far as the island goes.
    for (const [x0, x1, z0, z1, turn, share] of [[-0.6, 7, -20.6, -7.4, 1.2, 0.85], [-12, -4.5, -5, 4, FACE, 0.8], [-17.5, -6, 3, 17.5, 0.7, 0.62], [-6, 4, 13.5, 21, 0.2, 0.72], [4, 16, 14, 21, -0.3, 0.72]])
      for (let x = x0, i = 0; x < x1; x += 0.95, i++) for (let z = z0, j = 0; z < z1; z += 0.95, j++) {
        const k = i * 37 + j + x0, a = x + 0.3 * dice(k, 1), b = z + 0.3 * dice(k, 3)
        if (dice(k, 8) < share && ground(a, b) < G + 1.1 && claim(a, b, 0.37)) cottage(a, b, k, turn + 0.4 * (dice(k, 7) - 0.5))
      }
    for (const [x, z] of [[-10, -5.5], [-10.6, -3.4], [-12.4, -5], [-11.4, -6.6], [-9, -2.2], [-3.6, -8.6], [-1, -8.4], [-3.7, -6.2], [4.9, 11.2], [8, 9.3], [5.6, 8.4], [2.9, 19.2], [0.4, 21.2], [2.6, 21], [6, 17.4], [8.5, 18.4], [-8, 17.6], [-6.6, 18.6], [11.8, 16.2], [-16, 14]]) if (dry(x, z, 0.2) && claim(x, z, 0.2)) kit.tree(root, x, z, 0.85, foot(x, z))
    // Woods where the city ends, and bushes everywhere.
    for (let i = 0; i < 520; i++) { const a = dice(i, 31) * TAU, d = 14 + 7.6 * Math.sqrt(dice(i, 32)), x = Math.cos(a) * d, z = Math.sin(a) * d, y = foot(x, z, 0.1); if (y < G + 2.2 && claim(x, z, 0.24)) (dice(i, 33) < 0.6 ? pine : kit.tree)(root, x, z, 0.62 + 0.4 * dice(i, 34), y - 0.03) }
    for (let i = 0; i < 420; i++) { const x = -18 + 36 * dice(i, 21), z = -18 + 39 * dice(i, 22); if (ground(x, z) < G + 0.8 && claim(x, z, 0.17)) bush(x, z, 0.5 + 0.25 * dice(i, 23)) }

    const bybane = ([-1, 0, 1] as const).map((nose) => vehicles.railcar(kit, kit.live(root), 'bybanen', { len: 0.48, h: 0.21, w: 0.19, y: 0.04, nose })), rides = tracks.getLength()
    waters('tram-bergen', { lane: onRails([[curved(tracks, G + 0.1)]], [[5.3, 6.5, 'Byparken'], [6.3, 13.1, 'Danmarks plass'], [6.4, 17.3, 'Brann stadion'], [5, 20.2, 'Hop']]), far: 1.5, hills: ground })
    every((t) => {
      // Out and back, with a rest at each end.
      const k = lerp(0.8, rides - 0.8, smooth(Math.min(1, Math.max(0, 1.15 * Math.abs(((t / 44) % 1) * 2 - 1) - 0.075))))
      bybane.forEach((g, i) => { const u = (k + (i - 1) * 0.49) / rides, d = tracks.getTangentAt(u); tracks.getPointAt(u, g.position); g.position.y = G + 0.1; g.rotation.y = -Math.atan2(d.z, d.x) })
    })

    // ---------- landmarks that stand still ----------
    const church = (x: number, z: number, wall: string, roof: string, turn: number, spires: number[], tall: number, y = G) => { const g = kit.group(root, x, y, z); g.rotation.y = turn; kit.house(g, wall, 0, -0.3, { w: 0.66, d: 1.2, h: 0.62, pitch: 0.7, roof, chimney: false, door: false }); for (const u of spires) { kit.box(g, wall, 0.32, tall, 0.32, u, 0, 0.42); kit.box(g, kit.window, 0.1, 0.24, 0.34, u, tall - 0.4, 0.42); kit.cone(g, roof, 0.25, 0.75, u, tall, 0.42, 4).rotation.y = Math.PI / 4 } }
    church(...wharf.to(-1.45, -1.75), '#b9b2a4', '#7a4a3c', -1.9, [-0.24, 0.24], 1.55) // St Mary's, with its two towers, behind the wharf
    church(-0.9, 10.7, '#a5533f', '#6fa08c', -0.5, [0], 1.9) // St John's, on the hill in the south
    church(-5.25, -1.95, '#f3ead6', '#5b8a78', -1.9, [0], 1.1) // Nykirken
    { const y = foot(8.15, 3.1, 0.5); kit.box(root, '#8f8a7e', 1.1, 0.5, 1.5, 8.15, y - 0.48, 3.02).rotation.y = -1.2; church(8.15, 3.1, '#d8d2c2', '#6a5a58', -1.2, [0], 1.25, y) } // the cathedral, at the foot of Fløyen
    { const [x, z] = at(60.3925, 5.32), g = kit.group(root, x, G, z); g.rotation.y = town.turn([60.3925, 5.32], [60.392, 5.323]); kit.block(g, '#ead9b0', 1.5, 0.75, 1, 0, 0, { roof: '#6fa08c' }); kit.lathe(g, '#6fa08c', [[0.42, 0.8], [0.36, 1], [0, 1.15]]); for (let i = 0; i < 4; i++) kit.rod(g, '#fff8ec', [-0.45 + i * 0.3, 0, 0.58], [-0.45 + i * 0.3, 0.55, 0.58], 0.045) } // the theatre
    { // Bergenhus: the Rosenkrantz tower and King Håkon's hall
      const stone = '#a9a497', g = kit.group(root, -1.4, G, -5.3); g.rotation.y = -1.05
      kit.box(g, stone, 0.85, 1.6, 0.8); kit.box(g, '#8f8a7e', 0.95, 0.1, 0.9, 0, 1.55, 0); kit.box(g, stone, 0.5, 0.45, 0.5, -0.08, 1.6, 0); kit.cone(g, '#5f8f7d', 0.36, 0.42, -0.08, 2.05, 0, 6)
      for (const y of [0.45, 1]) for (const u of [-0.22, 0.22]) kit.box(g, kit.window, 0.12, 0.2, 0.84, u, y, 0)
      const h = kit.group(root, -2.6, G, -7.1); h.rotation.y = -0.3
      kit.house(h, stone, 0, 0, { w: 0.95, d: 2, h: 0.85, pitch: 0.85, roof: '#5c5a5a', chimney: false, door: false, trim: '#8f8a7e' })
      for (const s of [-1, 1]) for (let k = 0; k < 4; k++) kit.box(h, stone, 0.95 - k * 0.24, 0.22, 0.12, 0, 0.85 + k * 0.21, s * 1.04)
      for (const s of [-1, 1]) for (let k = 0; k < 4; k++) kit.box(h, kit.window, 0.03, 0.42, 0.16, s * 0.49, 0.32, -0.7 + k * 0.46)
      kit.path(root, '#8f8a7e', [[-4.1, -8.6], [-4.05, -6.8], [-2.9, -5.7], [-1.7, -4.75]], 0.16, { y: G + 0.12 }); kit.flag(root, -3.5, G, -6.1, { h: 1.2 })
    }
    // ---------- white wooden houses climbing the slope behind Bryggen ----------
    for (let i = 0; i < 152; i++) {
      const [x, z] = wharf.to(-7.4 + (i % 19) * 0.8 + 0.2 * dice(i, 1), -2.6 - Math.floor(i / 19) * 0.86 - 0.15 * dice(i, 2)), y = foot(x, z, 0.25)
      if (y > 3.6 || dice(i, 8) < 0.1 || !claim(x, z, 0.35)) continue
      cottage(x, z, i, FACE + 0.3 * (dice(i, 3) - 0.5), y)
    }

    // ---------- Bryggen ----------
    const front = ['#b8402f', '#e2a63c', '#f3ead6', '#b8402f', '#8f3527', '#e2a63c', '#f3ead6', '#b8402f']
    let baked: T.Group | undefined, plain: T.Group | undefined, stall: T.Group | undefined
    front.forEach((c, i) => {
      const x = -3.75 + i * 0.94, look = { w: 0.88, d: 1.3, h: 1.35 + (i % 3) * 0.1, pitch: 0.72, floors: 3, y: G, chimney: false, roof: '#6d4a3c' }
      if (i === 4) return // the way in to the alleys: the landmark of the area stands here
      if (i !== 5) return void kit.house(W, c, x, 0, look)
      stall = kit.live(W, x, G, 0)
      plain = kit.live(stall); baked = kit.live(stall)
      kit.house(plain, c, 0, 0, { ...look, y: 0 })
      kit.house(baked, '#a8622d', 0, 0, { ...look, y: 0, roof: '#fffaf0', trim: '#fffdf6' })
      for (const e of [-1, 1]) for (let k = 0; k < 11; k++) kit.ball(baked, ['#e8402f', '#ffd24a', '#5cb85c', '#ff8fb4'][k % 4], 0.055, -0.44 + k * 0.088, 1.42 + 0.62 * (1 - Math.abs(k - 5) / 5), e * 0.72)
      for (const e of [-1, 1]) for (const s of [-1, 1]) for (let k = 0; k < 4; k++) kit.ball(baked, '#fffdf6', 0.07, s * 0.42, 0.1 + k * 0.36, e * 0.67)
    })
    if (stall && plain && baked) {
      const a = plain, b = baked, home = stall
      secret('gingerbread', home, {
        seconds: 7.5,
        cues: [[0.2, () => sound.hiss({ from: 700, to: 2500, dur: 0.5, vol: 0.12 })], [0.7, () => { sound.tune('72:.5 74:.5 76 79 76 84:2', { bpm: 230, voice: 'glass' }); sparks.burst(wharf.world(home.position.x, 1.6, 0.9), { n: 50, colors: ['#ffffff', '#fff3dc', '#e8402f', '#ffd24a'], up: 2.2 }) }], [6.4, () => { sound.tune('50 46', { bpm: 300, voice: 'wood' }); sparks.burst(wharf.world(home.position.x, 1.2, 0.8), { n: 26, colors: ['#a8622d', '#c98a4a'], up: 1.2 }) }]],
        play(t) {
          const sweet = t > 0.7 && t < 6.4, up = hold(t, 0.8, 1.7, 5.4, 6.3)
          a.visible = !sweet; b.visible = sweet
          const wob = hop(t, 0.2, 0.7) * 0.12 - 0.1 * hop(t, 0.7, 1) + 0.1 * hop(t, 6.2, 6.6)
          // Out of the row and once around, so that the icing can be seen from every side.
          home.position.y = G + 1.9 * up
          home.rotation.y = TAU * ramp(t, 1.7, 5.4)
          home.scale.set(1 - wob, 1 + wob * 1.4, 1 - wob).multiplyScalar(1 + 0.3 * up)
        },
        focus: 0.2, look: [0, 1.6, 0], photo: 5.3,
      })
    }

    // ---------- people, stalls, boats ----------
    ;['#e8402f', '#f6f1e2', '#e8402f', '#f6f1e2'].forEach((c, i) => { const x = 0.75 + (i % 2) * 0.88, z = -1.8 + Math.floor(i / 2) * 1.05; kit.box(market.g, '#c9a679', 0.7, 0.3, 0.45, x, G, z); for (const k of [-0.3, 0.3]) kit.rod(market.g, '#8a6a4c', [x + k, G, z], [x + k, G + 0.8, z], 0.02); const r = kit.box(market.g, c, 0.86, 0.06, 0.72, x, G + 0.78, z); r.rotation.x = 0.15; for (let k = 0; k < 4; k++) kit.ball(market.g, k % 2 ? '#f08a6a' : '#b9c9d2', 0.07, x - 0.24 + k * 0.16, G + 0.33, z + 0.08, 0.035) })
    const walkers = ['#ffc928', '#2f8fd0', '#e0442f', '#2878bb', '#5b9a63', '#f5ae33', '#8a5a9e', '#d84532', '#43557a', '#49a592'].map((coat, i) =>
      kit.person(W, 0, G + 0.04, 1.25, { coat, hat: i === 3 ? '#ffce27' : i % 2 ? coat : undefined,
        hair: i === 0 || i === 8 ? '#efdbb3' : '#6e3b27', size: i === 3 || i === 7 ? 0.93 : 1.13 }))
    const shades = walkers.map((w, i) => {
      const u = kit.live(w.g, 0.1, 0.32, 0.03)
      kit.rod(u, '#4a3a34', [0, 0, 0], [0, 0.42, 0], 0.012)
      kit.lathe(u, ['#e8394a', '#ffd24a', '#2f8fd0', '#27a27a'][i % 4], [[0.36, 0.33], [0.27, 0.42], [0.13, 0.48], [0, 0.5]], 0, 0, 0, 8)
      return u
    })
    const port = harbour(world, W, market.g, shades)
    promenade(world, port, W, walkers, (x, z) => (ground(...wharf.to(x, z)) + 0.045) / 0.92)
    const boats = ([[...wharf.to(-1.6, 3.2), '#e8f0f2', 1.4, FACE], [...wharf.to(0.3, 2.9), '#c8372d', 1.1, FACE + 0.4], [-5.6, -4, '#f6e7c4', 1.1, FACE + 3], [-9.6, 2.7, '#d9702c', 1.7, FACE - 0.8], [-10.4, -11.5, '#2f5f7c', 1.9, 1.1], [-14.5, -9, '#f6e7c4', 1.3, 2.2], [-6.9, 11.2, '#e8f0f2', 0.9, -0.5]] as [number, number, string, number, number][]).map(([x, z, color, len, turn]) => kit.boat(root, x, z, { color, len, turn }))
    const gulls = [0, 1, 2].map(() => kit.gull(root, 0, 3, 0, 1.2))
    every((t) => {
      boats.forEach((b, i) => { b.position.y = 0.03 * Math.sin(t * 1.3 + i); b.rotation.x = 0.04 * Math.sin(t * 1.1 + i * 2) })
      gulls.forEach((g, i) => { const a = t * 0.4 + i * 2.1; g.position.set(1.2 + Math.cos(a) * (2 + i), 2.2 + i * 0.4, 0.8 + Math.sin(a) * 2); g.rotation.y = -a - Math.PI / 2; g.flap(t * 7 + i) })
    })
    for (let i = 0; i < 6; i++) kit.lamp(W, -4.2 + i * 1.7, 0.86, G)

    // ---------- the rain ----------
    const sky = kit.live(W, -3.6, 5.2, 3.4), pale = new T.Color('#eef2f4'), slate = new T.Color('#6f8299'), fluff = new T.MeshStandardMaterial({ color: pale, roughness: 1 })
    for (const [x, y, z, r] of [[0, 0, 0, 0.75], [0.8, -0.1, 0.1, 0.55], [-0.8, -0.08, 0, 0.58], [0.3, 0.35, -0.1, 0.55], [-0.38, 0.3, 0, 0.5], [1.35, -0.2, 0, 0.32]]) kit.ball(sky, fluff, r, x, y, z, r * 0.72)
    const face = kit.live(sky, 0, 0, 0.68); for (const s of [-1, 1]) { kit.ball(face, '#2b3040', 0.055, s * 0.2, 0.05, 0.02, 0.075); kit.ball(face, '#f0a5b0', 0.07, s * 0.38, -0.09, -0.06, 0.04, 0.03) }
    kit.tube(face, '#2b3040', [[-0.1, -0.1, 0.03], [0, -0.14, 0.05], [0.1, -0.1, 0.03]], 0.02)
    const drops = new T.InstancedMesh(new T.BoxGeometry(0.022, 0.34, 0.022), new T.MeshBasicMaterial({ color: '#d2ebf8', transparent: true, opacity: 0.75 }), 260), m4 = new T.Matrix4()
    drops.frustumCulled = false; drops.userData.ghost = true
    W.add(drops)
    const pour = (t: number, wide: number, much: number) => {
      drops.count = Math.round(lerp(14, 260, wide) * much)
      const w = lerp(0.9, 6.5, wide), d = lerp(0.35, 2.6, wide), x = sky.position.x, z = sky.position.z
      for (let i = 0; i < drops.count; i++) { const f = (dice(i, 3) + t * (1 + 0.4 * dice(i, 4))) % 1; drops.setMatrixAt(i, m4.makeTranslation(x + (dice(i, 1) * 2 - 1) * w, lerp(sky.position.y - 0.4, 0.2, f), z + (dice(i, 2) * 2 - 1) * d)) }
      drops.instanceMatrix.needsUpdate = true
    }
    secret('rain', sky, {
      seconds: 7,
      cues: [[0.2, () => sound.glide(130, 70, { dur: 0.9, type: 'triangle', vol: 0.16 })], [0.9, () => sound.hiss({ from: 3600, to: 2600, dur: 4.6, vol: 0.16 })], ...walkers.map((_, i): [number, () => void] => [1 + i * 0.18, () => sound.glide(260, 720, { dur: 0.09, vol: 0.06 })]), [6, () => sound.tune('72 76 79', { bpm: 300 })]],
      play(t) {
        const big = hold(t, 0.1, 1, 5.6, 6.6)
        fluff.color.lerpColors(pale, slate, big)
        sky.scale.setScalar(1 + big * 0.75); sky.position.set(lerp(-3.6, 0, big), 5.2 + big * 0.6, lerp(3.4, 2.2, big))
        pour(t, big, 1)
        shades.forEach((u, i) => { const k = pop(part(t, 1 + i * 0.18, 1.3 + i * 0.18)) * (1 - ramp(t, 5.8, 6.2)); u.visible = k > 0.02; u.scale.setScalar(Math.max(0.01, k)) })
      },
      idle(t) {
        sky.position.y = 5.2 + 0.12 * Math.sin(t * 0.9)
        face.position.x = 0.1 * Math.sin(t * 0.5)
        const shower = port.idle()
        sky.position.x = lerp(-3.6, 0, shower)
        fluff.color.lerpColors(pale, slate, shower * 0.8)
        pour(t, shower, shower)
      },
      focus: 0.4, look: [0.6, -1.4, -0.6], photo: 3.4,
    })

    // ---------- the funicular ----------
    // A frame of its own: -z runs from the lower station, east-south-east up to the top.
    const railway = kit.group(root, stationAt[0], 0, stationAt[1]), length = Math.hypot(upTo[0] - stationAt[0], upTo[1] - stationAt[1]), [ux, uz] = [(upTo[0] - stationAt[0]) / length, (upTo[1] - stationAt[1]) / length]
    railway.rotation.y = Math.atan2(-ux, -uz)
    const bed = (z: number) => ground(stationAt[0] - ux * z, stationAt[1] - uz * z)
    const track = new T.CatmullRomCurve3(Array.from({ length: 9 }, (_, i) => { const z = (-i * length) / 8; return new T.Vector3(0, Math.max(bed(z), bed(z + 0.3)) + 0.12, z) }))
    const line = kit.live(railway)
    kit.mesh(line, new T.TubeGeometry(track, 50, 0.07, 5), '#5a4a44')
    for (const s of [-0.16, 0.16]) { const rail = kit.mesh(line, new T.TubeGeometry(track, 50, 0.026, 4), '#c9ced4'); rail.position.set(s, 0.05, 0) }
    kit.house(railway, '#f3dfa8', 0, 0.55, { w: 0.95, d: 0.8, h: 0.8, y: G, roof: '#a85a42', chimney: false }); kit.sign(railway, 'FLØIBANEN', 0.17, 0, G + 0.92, 0.98)
    const top = track.getPoint(1); kit.box(line, '#f6f1e2', 1.7, 0.5, 0.7, -0.4, top.y - 0.23, top.z - 0.6); kit.box(line, kit.window, 1.5, 0.18, 0.72, -0.4, top.y, top.z - 0.6); kit.flag(railway, 1.88, top.y - 0.3, top.z - 0.2, { h: 1.3 })
    const tram = kit.live(line), cabin = kit.live(tram, 0, 0.06, 0)
    cabin.scale.setScalar(1.35)
    kit.box(cabin, '#c8372d', 0.4, 0.2, 0.62); kit.box(cabin, kit.window, 0.42, 0.13, 0.56, 0, 0.18, 0); kit.box(cabin, '#f6f1e2', 0.42, 0.05, 0.64, 0, 0.32, 0)
    // The terrace everybody walks out on, and the ones who came up for it.
    const EDGE = top.z + 0.42, DECK = top.y - 0.1
    kit.box(railway, '#c9bca4', 1.65, 0.08, 0.75, 1.15, DECK - 0.08, top.z + 0.08); for (const x of [0.42, 1.15, 1.88]) for (const z of [EDGE - 0.05, EDGE - 0.6]) kit.rod(railway, '#8f8676', [x, DECK - 1.3, z], [x, DECK, z], 0.04)
    for (let i = 0; i < 7; i++) kit.rod(railway, '#f6f1e2', [0.36 + i * 0.26, DECK, EDGE], [0.36 + i * 0.26, DECK + 0.2, EDGE], 0.012); kit.rod(railway, '#f6f1e2', [0.36, DECK + 0.2, EDGE], [1.94, DECK + 0.2, EDGE], 0.018)
    const riders = ([['#e9b23b', '#6d4630', 0.66, 1.1], ['#3b7ea1', '#e0b04a', 1.02, 1.2], ['#d8573c', '#2b2024', 1.34, 0.85], ['#8a5a9e', '#b9b2a8', 1.66, 1.15]] as const).map(([coat, hair, x, size]) => ({ p: kit.person(line, 0, 0, 0, { coat, hair }), x, size })), camera = kit.live(riders[1].p.g, 0, 0.42, 0.17), gaze = kit.live(line)
    kit.box(camera, '#26242c', 0.12, 0.08, 0.05)
    const commuter = kit.person(line, 1.8, DECK, top.z, { coat: '#ffc928', hat: '#287d95' })
    commuter.g.name = 'Missed the tram'
    commuter.g.visible = true
    act('funicular', line, {
      seconds: 12.5,
      cues: [[0.1, () => sound.tune('86:.5 86', { bpm: 300, vol: 0.12 })], [0.6, () => sound.glide(90, 170, { dur: 4, type: 'triangle', vol: 0.1 })], [4.8, () => sound.tune('79 84', { bpm: 260 })], [6.6, () => sound.tune('67:.5 72:.5 76:.5 79:2', { bpm: 170, voice: 'glass', vol: 0.12 })], ...[7.4, 8.2].map((s): [number, () => void] => [s, () => { sound.note(96, { voice: 'wood', dur: 0.05, vol: 0.12 }); sparks.burst(camera.getWorldPosition(new T.Vector3()), { n: 8, colors: ['#ffffff'], speed: 0.4, up: 0.3, life: 0.4 }) }]), [9.7, () => sound.tune('86:.5 86', { bpm: 300, vol: 0.1 })], [10, () => sound.glide(170, 90, { dur: 2.1, type: 'triangle', vol: 0.08 })]],
      play(t) {
        commuter.g.position.x = 1.87
        commuter.g.rotation.y = 0
        commuter.walk(0, 0)
        commuter.armR.rotation.z = 0
        const k = ramp(t, 0.5, 4.7) - ramp(t, 9.9, 12.3), d = track.getTangentAt(0.03 + 0.94 * k)
        track.getPointAt(0.03 + 0.94 * k, tram.position)
        tram.rotation.x = Math.atan2(d.y, -d.z)
        cabin.position.x = 0.012 * Math.sin(t * 30) * (k > 0 && k < 1 ? 1 : 0)
        // Out to the railing, a good look, and back in.
        riders.forEach(({ p, x, size }, i) => {
          const out = part(t, 4.9 + i * 0.15, 5.9 + i * 0.2), back = part(t, 8.8 + i * 0.1, 9.6 + i * 0.08), go = smooth(out) * (1 - smooth(back)), walks = (out > 0 && out < 1) || (back > 0 && back < 1), wave = hold(t, 6.6, 6.9, 8.4, 8.7)
          p.g.visible = go > 0.02; p.g.scale.setScalar(Math.max(0.01, 0.9 * size * Math.min(1, go * 5)))
          p.g.position.set(lerp(0.2, x, go), DECK, lerp(top.z + 0.05, EDGE - 0.12, go)); p.g.rotation.y = walks ? (back > 0 ? -1.6 : 1.5) : 0; p.walk(t * 12, walks ? 0.7 : 0)
          if (i === 1) p.armL.rotation.x = p.armR.rotation.x = -1.7 * wave
          else p.armR.rotation.z = (i === 2 ? 2.4 : i === 0 ? 1.5 : 0) * wave + 0.4 * wave * Math.sin(t * 9 + i)
          if (i === 2) p.g.position.y += 0.1 * Math.abs(Math.sin(t * 8)) * wave
        })
        camera.visible = t > 6.5 && t < 8.7
        // The eye goes up with the tram, and stays there for the view.
        const see = ramp(t, 0.5, 5.9)
        gaze.position.copy(track.getPointAt(0.03 + 0.94 * ramp(t, 0.5, 4.7))); gaze.position.z += 2 * see; gaze.position.y -= 0.5 * see
      },
      idle() {
        const t = port.awake() && port.city.hour < 22 ? port.city.daylight % 36 : 0
        const u = 0.03 + 0.94 * hold(t, 1, 7, 9, 15)
        track.getPointAt(u, tram.position)
        const tangent = track.getTangentAt(u)
        tram.rotation.x = Math.atan2(tangent.y, -tangent.z)
        commuter.g.position.x = 1.8 - 1.24 * hold(t, 9, 10.6, 13, 15.7)
        commuter.g.rotation.y = -1.55 * hold(t, 8, 9, 12.6, 13) + 1.55 * hold(t, 12.6, 13, 15.7, 16.3)
        commuter.head.rotation.x = 0.42 * hold(t, 13, 14, 18, 19)
        commuter.walk(t * 16, hold(t, 9, 9.2, 10.4, 10.6) + hold(t, 13, 13.3, 15.5, 16))
        commuter.armR.rotation.z = hold(t, 10.5, 11, 12, 12.5) * (2.4 + 0.45 * Math.sin(t * 13))
      },
      // Round the back while it climbs: what people ride it for is the view from the top.
      walk: [[0, 0, 27], [0.5, 0, 27], [5.9, -205, 34, 0.58]],
      focus: 0.34, look: gaze, photo: 7.6,
    })

    // ---------- the goats ----------
    const meadow = kit.live(root, herd[0], ground(...herd), herd[1]), goats = [[-0.35, 0.1, 0.3], [0.2, 0.35, 2.6], [0.35, -0.25, 1.4]].map(([x, z, turn], i) => {
      const g = kit.live(meadow, x, ground(herd[0] + x, herd[1] + z) - ground(...herd), z), coat = ['#fffaf0', '#e9dcc4', '#8a7568'][i]
      g.rotation.y = turn; g.scale.setScalar(1.15)
      kit.ball(g, coat, 0.16, 0, 0.23, 0, 0.11, 0.1)
      for (const [u, v] of [[-0.09, -0.05], [-0.09, 0.05], [0.09, -0.05], [0.09, 0.05]]) kit.rod(g, coat, [u, 0, v], [u, 0.2, v], 0.02)
      const head = kit.live(g, 0.16, 0.34, 0); kit.ball(head, coat, 0.065, 0.02, 0, 0, 0.055, 0.045); kit.cone(head, coat, 0.022, 0.09, 0.05, -0.12, 0, 5)
      for (const s of [-1, 1]) { kit.tube(head, '#8a7a5c', [[0, 0.04, s * 0.02], [-0.03, 0.12, s * 0.03], [-0.1, 0.13, s * 0.04]], 0.012); kit.ball(head, '#1f1a22', 0.01, 0.05, 0.015, s * 0.036) }
      kit.ring(g, '#2f6fb0', 0.055, 0.014, 0.12, 0.3, 0).rotation.y = Math.PI / 2
      return { g, head, y: g.position.y }
    })
    const goatherd = kit.person(meadow, 0, 0, -0.3, { coat: '#bb412c', hat: '#ffc928' })
    goatherd.g.name = 'Goat keeper'
    every(() => {
      const t = port.active('goats') ? port.city.daylight - port.city.outing : 0
      const goat = goats[0], run = hold(t, 3, 6, 9, 13)
      goat.g.position.x = -0.35 - 1.43 * run
      goat.g.rotation.y = 0.3 + 2.84 * hold(t, 2, 3, 8.5, 9)
      if (run)
        goat.g.position.y = ground(herd[0] + goat.g.position.x, herd[1] + 0.1) - meadow.position.y + 0.13 * Math.abs(Math.sin(t * 8)) * 4 * run * (1 - run)
      else goat.g.position.y = goat.y
      goatherd.g.position.x = -2.1 * hold(t, 5, 8.6, 9, 14)
      goatherd.g.position.y = ground(herd[0] + goatherd.g.position.x, herd[1] - 0.3) - meadow.position.y
      goatherd.g.rotation.y = -1.5 * hold(t, 4, 5, 8, 9) + 1.5 * hold(t, 8, 9, 14, 15)
      goatherd.walk(t * 12, 0.7 * hold(t, 5, 5.5, 13.5, 14))
      goatherd.armR.rotation.z = 2 * hold(t, 7, 8, 9, 10)
    })
    secret('goats', meadow, {
      seconds: 5.5,
      cues: [[0.2, () => sound.glide(420, 340, { dur: 0.5, type: 'sawtooth', vol: 0.06 })], [0.9, () => sound.glide(560, 430, { dur: 0.4, type: 'sawtooth', vol: 0.05 })], ...[1.3, 1.8, 2.3, 2.8, 3.3, 3.8].map((s, i): [number, () => void] => [s, () => { sound.note(88 + (i % 3) * 3, { vol: 0.07 }); sparks.burst(goats[i % 3].g.getWorldPosition(new T.Vector3()), { n: 7, colors: ['#6fa653', '#a8d07a'], up: 1 }) }])],
      play(t) { goats.forEach((g, i) => { const a = 1.1 + i * 0.35; g.g.position.y = g.y + 0.55 * [0, 1, 2].reduce((s, k) => s + hop(t, a + k * 0.75, a + 0.55 + k * 0.75), 0); g.g.rotation.x = TAU * smooth(part(t, a + 0.75, a + 1.3)) * (i === 1 ? 1 : 0); g.head.rotation.z = 0.5 * hold(t, 0.1, 0.3, 1, 1.2) }) },
      idle(t) { goats.forEach((g, i) => (g.head.rotation.z = -1.1 * Math.max(0, Math.sin(t * 0.7 + i * 2)) + 0.08 * Math.sin(t * 9))) },
      focus: 0.17, look: [0, 2.1, 0], photo: 2.6,
    })

    // ---------- Grieg's hut ----------
    const hut = kit.live(root, hutAt[0], ground(...hutAt), hutAt[1])
    hut.rotation.y = -0.9 // the window over the water, Nordåsvannet, in the south-west
    kit.house(hut, '#a63a2c', 0, 0, { w: 0.75, d: 0.75, h: 0.55, roof: '#6d7a5a', trim: '#fff6df' })
    const trolls = Array.from({ length: 6 }, (_, i) => {
      const a = (i / 6) * TAU + 0.5, g = kit.live(hut, Math.cos(a) * 0.95, 0, Math.sin(a) * 0.95), c = ['#7da35a', '#6d8f7a', '#9a8a55'][i % 3]
      g.rotation.y = Math.PI / 2 - a
      kit.ball(g, c, 0.14, 0, 0.14, 0, 0.16, 0.12); kit.ball(g, c, 0.11, 0, 0.35, 0.02); kit.ball(g, c, 0.035, 0, 0.33, 0.14, 0.03, 0.06); kit.cone(g, ['#c0562e', '#4b3a5c', '#e0b04a'][i % 3], 0.1, 0.2, 0, 0.42, -0.02, 6)
      for (const s of [-1, 1]) { kit.ball(g, '#ffe27a', 0.02, s * 0.04, 0.38, 0.115); kit.rod(g, c, [s * 0.12, 0.2, 0], [s * 0.22, 0.32, 0.03], 0.028) }
      return g
    })
    secret('grieg', hut, {
      seconds: 9,
      cues: [[0.3, () => sound.tune('45 47 48 50 52 48 52:2 51 47 51:2 50 46 50:2 57 59 60 62 64 60 64 69 67 64 60 64 67:3', { bpm: 235, voice: 'wood', vol: 0.2, faster: 0.018 })], [7.4, () => { sound.tune('45:.5 r:.5 45:.5 57:2', { bpm: 260, voice: 'brass', vol: 0.12 }); sparks.burst([hutAt[0], 1, hutAt[1]], { n: 50 }) }]],
      play(t) {
        const beat = t < 0.3 ? 0 : (t - 0.3) * (6 + t * 0.9)
        trolls.forEach((g, i) => {
          const a = (i / 6) * TAU + 0.5 + 0.25 * t * hold(t, 2, 3, 7, 7.4) * t * 0.35, k = pop(part(t, 0.3 + i * 0.35, 0.65 + i * 0.35)) * (1 - ramp(t, 7.6 + i * 0.1, 8.1 + i * 0.1))
          g.visible = t > 0.3 && k > 0.02
          g.scale.setScalar(Math.max(0.01, k))
          g.position.set(Math.cos(a) * 0.95, 0.16 * Math.abs(Math.sin(beat / 2 + i * 0.5)), Math.sin(a) * 0.95)
          g.rotation.y = Math.PI / 2 - a; g.rotation.z = 0.2 * Math.sin(beat / 2 + i)
        })
        hut.scale.y = 1 + 0.04 * Math.sin(beat) * hold(t, 0.5, 1, 7, 7.6)
      },
      focus: 0.18, look: [0, 2.2, 0], photo: 4,
    })

    // ---------- Gyda ----------
    const step = kit.live(W, 3.1, G + 0.08, 1.72), stick = kit.live(step)
    kit.box(stick, '#c9a064', 0.34, 0.045, 0.05)
    for (let i = 0; i < 7; i++) { const x = -0.13 + i * 0.043; kit.rod(stick, '#5a3a22', [x, 0.047, -0.018], [x, 0.047, 0.018], 0.004); if (i % 2) kit.rod(stick, '#5a3a22', [x, 0.047, 0.005], [x + 0.02, 0.047, 0.018], 0.004) }
    const gyda = kit.person(step, 0.75, -0.04, -0.75, { coat: '#3f6f8f', hair: '#e0b04a', size: 1.35, turn: -0.9 }), late = kit.person(step, -1.5, -0.04, -0.1, { coat: '#8a5a3a', hair: '#6d4630', size: 1.25 })
    kit.cone(gyda.g, '#3f6f8f', 0.15, 0.28); kit.rod(gyda.armR, '#c9a064', [0.03, -0.15, -0.08], [0.03, -0.15, 0.2], 0.025); kit.disk(late.armR, '#d9b06a', 0.045, 0.1, 0.03, -0.2, 0.03)
    const board = kit.sign(kit.live(step, 0, 1.05, -0.05), 'GYDA SAYS: GO HOME', 0.24, 0, 0, 0, { bg: '#d9b06a', ink: '#4a2c18' }).parent!
    secret('gyda', step, {
      seconds: 7.5,
      cues: [[0.1, () => sound.tune('57 64', { bpm: 300, voice: 'wood' })], [0.9, () => { sound.glide(500, 900, { dur: 0.25, type: 'triangle' }); sound.glide(900, 420, { dur: 0.5, type: 'triangle', delay: 0.25 }) }], [2.2, () => sound.glide(480, 860, { dur: 0.4, type: 'triangle' })], ...[3.6, 4, 4.4, 4.8, 5.2].map((s): [number, () => void] => [s, () => sound.note(48, { voice: 'wood', dur: 0.1 })])],
      play(t) {
        const up = hold(t, 0.1, 0.7, 6.4, 7.2), inn = pop(part(t, 0.7, 1.1)) * (1 - ramp(t, 6.6, 7)), man = ramp(t, 1.6, 2) * (1 - ramp(t, 6.2, 6.4))
        stick.position.y = up * 0.95; stick.rotation.x = up * 1.1; stick.scale.setScalar(1 + up * 1.4)
        board.visible = t > 0.5 && t < 6.9; board.position.y = 1.45; board.scale.setScalar(Math.max(0.01, hold(t, 0.5, 0.9, 6.4, 6.9)))
        gyda.g.visible = inn > 0.02; gyda.g.scale.setScalar(Math.max(0.01, 1.35 * inn))
        gyda.armR.rotation.x = -2.2 + 0.5 * Math.sin(t * 13); gyda.armL.rotation.z = -0.9
        late.g.visible = man > 0.02; late.g.scale.setScalar(Math.max(0.01, 1.25 * man))
        const run = ramp(t, 3.4, 5.6)
        late.g.position.set(lerp(-1.5, 0.5, run), -0.04 + 0.05 * Math.abs(Math.sin(t * 15)) * hop(run, 0, 1), lerp(-0.1, -1.1, run))
        late.g.rotation.y = lerp(1.2, 2, run) + (t < 3.3 ? 0.1 * Math.sin(t * 5) : 0)
        late.walk(t * 15, hop(run, 0, 1) * 1.1)
        if (run < 0.01) late.armR.rotation.x = -1.5
      },
      focus: 0.18, look: [-0.2, 2.6, 0], photo: 2.6,
    })

    // ---------- the drums of spring ----------
    const corps = kit.live(nordnes.g, 0.6, G + 0.04, 0.05), navy = '#23407c'
    const cadet = (x: number, size: number) => {
      const p = kit.person(corps, x, 0, 0, { coat: navy, trousers: '#f6f1e2', size, turn: -Math.PI / 2 })
      kit.disk(p.head, navy, 0.1, 0.05, 0, 0.11, 0); kit.disk(p.head, '#f6f1e2', 0.092, 0.02, 0, 0.1, 0); kit.box(p.g, '#f6f1e2', 0.2, 0.025, 0.2, 0, 0.18, 0)
      return p
    }
    const drummer = cadet(0, 1.55), skin = kit.live(drummer.g, 0, 0.17, 0.19)
    kit.disk(skin, '#c8372d', 0.13, 0.13); for (const y of [0, 0.12]) kit.disk(skin, '#f6f1e2', 0.137, 0.025, 0, y, 0)
    for (const a of [drummer.armL, drummer.armR]) kit.rod(a, '#c9a064', [0, -0.15, 0], [0, -0.2, 0.17], 0.012)
    const troop = [0, 1, 2, 3].map((i) => { const p = cadet(0.6 + i * 0.5, [1.5, 1.3, 1.3, 0.95][i]); if (i) { kit.rod(p.g, '#9a6a3c', [0.1, 0.2, 0.08], [0.13, 0.66, -0.1], 0.018); kit.box(p.g, '#7a4f2c', 0.03, 0.12, 0.06, 0.1, 0.14, 0.09) } else { const f = kit.flag(p.g, 0.1, 0.1, 0.1, { h: 0.95, field: '#f3d25a', edge: '#ffffff', cross: navy }); f.rotation.y = -Math.PI / 2 } return p })
    const sleeper = kit.person(corps, 1.8, 0, 0.75, { coat: '#dfe9f2', trousers: '#dfe9f2', size: 1.6 })
    kit.lathe(sleeper.g, '#dfe9f2', [[0.13, 0.04], [0.1, 0.2], [0, 0.22]], 0, 0, 0, 10); kit.cone(sleeper.head, '#6f9fd0', 0.09, 0.2, 0, 0.1, -0.02); kit.ball(sleeper.head, '#fff', 0.03, 0, 0.31, -0.02)
    const broom = kit.live(sleeper.g, 0.1, 0.18, 0.06); kit.rod(broom, '#9a6a3c', [0, 0, 0], [0.03, 0.55, -0.14], 0.015); kit.box(broom, '#e0b04a', 0.1, 0.14, 0.06, 0.03, 0.53, -0.14)
    const roll = (at: number) => { for (const [d, v] of [[0, 0.2], [0.14, 0.1], [0.28, 0.2], [0.35, 0.1], [0.42, 0.2]]) sound.hiss({ from: 420, to: 180, dur: 0.09, vol: v, delay: at + d }) }
    const cadets = [drummer, ...troop]
    secret('buekorps', corps, {
      seconds: 9,
      cues: [...Array.from({ length: 12 }, (_, i): [number, () => void] => [0.2 + i * 0.62, () => { roll(0); sound.note(36, { voice: 'wood', dur: 0.12, vol: 0.2 }) }]), [2.7, () => sound.glide(300, 180, { dur: 0.5, type: 'sawtooth', vol: 0.06 })], [4.3, () => sound.tune('60 64 67', { bpm: 300, voice: 'brass' })], [7.2, () => { sound.tune('67:.5 67:.5 72:2', { bpm: 260, voice: 'brass', vol: 0.1 }); sparks.burst(corps.localToWorld(new T.Vector3(-0.2, 1, 0)), { n: 36 }) }]],
      play(t) {
        const lead = lerp(0, -1.75, part(t, 1.4, 7)), out = 1 - ramp(t, 8.2, 8.6), step = t * 10, halt = 1 - ramp(t, 7, 7.2), on = t > 0 ? 1 : 0
        drummer.g.position.x = t > 8.6 ? 0 : lead
        drummer.g.scale.setScalar(Math.max(0.01, 1.55 * (t > 8.6 ? pop(part(t, 8.6, 9)) : out)))
        drummer.g.rotation.y = lerp(-0.25, -1.25, hold(t, 0.8, 1.3, 7, 7.3))
        drummer.walk(step, 0.8 * halt * ramp(t, 1.2, 1.5) * out)
        for (const [i, a] of [drummer.armL, drummer.armR].entries()) a.rotation.x = -0.7 + on * out * 0.45 * Math.sin(t * 20 + i * Math.PI)
        troop.forEach((p, i) => {
          const k = pop(part(t, 0.5 + i * 0.2, 0.9 + i * 0.2)) * out
          p.g.visible = t > 0.5 && k > 0.02; p.g.scale.setScalar(Math.max(0.01, [1.5, 1.3, 1.3, 0.95][i] * k))
          p.g.position.x = lead + 0.6 + i * 0.5 + 0.9 * (1 - ramp(t, 0.5, 1.5)); p.g.position.y = i === 3 ? 0.09 * Math.abs(Math.sin(step)) * halt : 0
          p.g.rotation.y = -1.25 + 1 * ramp(t, 7, 7.3)
          p.walk(step + (i === 3 ? 1.4 : 0), 0.8 * halt); p.armR.rotation.x = -0.6
        })
        // Woken by the drums, he comes out to complain. Then his feet remember.
        const up = pop(part(t, 2.3, 2.7)) * out, join = ramp(t, 4.2, 4.9)
        sleeper.g.visible = t > 2.3 && up > 0.02; sleeper.g.scale.setScalar(Math.max(0.01, 1.6 * up))
        sleeper.g.position.set(lerp(1.8, lead + 2.65, join), 0, lerp(0.75, 0, join)); sleeper.g.rotation.y = lerp(-0.9, -1.25, join) + ramp(t, 7, 7.3)
        sleeper.walk(step, 0.8 * join * halt)
        if (join < 0.5) { sleeper.armL.rotation.set(-2.5 + 0.5 * Math.sin(t * 16), 0, 0); sleeper.armR.rotation.x = -2.5 + 0.5 * Math.cos(t * 16) }
        broom.visible = join > 0.4
      },
      idle(t, dt) {
        // The youngest cadet falls behind, then scampers back into line.
        const march = port.active('buekorps') ? port.city.daylight - port.city.parade : 0
        const stride = hold(march, 1, 6, 9, 14)
        const turn = hold(march, 6, 7, 14, 15)
        const moving = 4 * stride * (1 - stride)
        cadets.forEach((p, i) => {
          const delay = i === 4 ? 0.48 * hold(march, 2, 4, 5, 6) : 0
          p.g.visible = true
          p.g.scale.setScalar([1.55, 1.5, 1.3, 1.3, 0.95][i])
          p.g.position.x = (i ? 0.1 + i * 0.5 : 0) - 2.2 * stride + delay
          p.g.position.y = delay * 0.2 * Math.abs(Math.sin(march * 14))
          p.g.rotation.y = -1.5 + 3 * turn
          p.walk(march * (delay ? 16 : 10), moving * 0.85)
        })
        const beat = 0.38 * Math.sin(t * 16) * (moving || 0.25)
        drummer.armL.rotation.x = -0.7 + beat
        drummer.armR.rotation.x = -0.7 - beat
        if (moving > 0.2 && Math.floor(march * 3) !== Math.floor((march - dt) * 3))
          port.cue(drummer.g, (pan, v) => sound.hiss({ from: 450, to: 160, dur: 0.09, pan, vol: v * 0.08 }))
      },
      focus: 0.19, look: [0, 2.1, 0], photo: 5.8,
    })

    // ---------- Ole Bull ----------
    const plaza = kit.live(root, bull[0], G, bull[1])
    plaza.rotation.y = FACE
    kit.disk(plaza, '#a9a49a', 0.72, 0.12); kit.disk(plaza, kit.water('#4d93b5', '#c5edf5'), 0.62, 0.02, 0, 0.12, 0)
    const pyramid = kit.live(plaza); pyramid.rotation.y = 0.5
    for (let i = 0; i < 7; i++) kit.box(pyramid, i % 2 ? '#e3c078' : '#d6ae62', 2.5 - i * 0.33, 0.27, 2.5 - i * 0.33, 0, i * 0.27, 0)
    const perch = kit.live(plaza), rock = kit.live(perch)
    kit.ball(rock, '#8d8a84', 0.36, 0, 0.1, 0, 0.3); kit.ball(rock, '#9c988f', 0.24, 0.2, 0.08, 0.12, 0.2)
    const fiddler = (c?: string) => {
      const o = kit.person(perch, 0, 0.36, 0, { coat: c ?? '#2b2a35', trousers: c ?? '#2b2a35', skin: c, hair: c ?? '#e9e6df', size: 1.75, turn: -0.1 })
      if (!c) { kit.box(o.g, '#fffaf0', 0.05, 0.1, 0.02, 0, 0.23, 0.085); for (const s of [-1, 1]) kit.ball(o.head, '#e9e6df', 0.045, s * 0.075, 0.04, -0.02) }
      const v = kit.group(o.g, 0.1, 0.375, 0.1), wood = c ?? '#b5562a'
      v.rotation.y = -0.55
      kit.ball(v, wood, 0.05, 0.03, 0, 0, 0.02, 0.045); kit.ball(v, wood, 0.06, 0.1, 0, 0, 0.02, 0.055); kit.rod(v, c ?? '#3a2a22', [0.14, 0.01, 0], [0.31, 0.015, 0], 0.012)
      const bow = kit.live(o.g, 0.16, 0.42, 0.16); kit.rod(bow, c ?? '#f3ead6', [-0.05, 0, 0.17], [0.02, 0, -0.17], 0.01)
      o.armL.rotation.set(-1.5, 0, -0.7); o.armR.rotation.set(-1.6, 0, 0.3)
      return { ...o, bow }
    }
    const bronze = fiddler('#5f8a7c'), star = fiddler()
    const camel = kit.live(plaza, -1.15, 0, 1.75), sand = '#c99a5b'; camel.rotation.y = -0.1
    kit.ball(camel, sand, 0.3, 0, 0.55, 0, 0.17, 0.16); kit.ball(camel, sand, 0.14, 0.01, 0.72, 0, 0.17, 0.12)
    for (const [x, z] of [[-0.18, -0.08], [-0.18, 0.08], [0.18, -0.08], [0.18, 0.08]]) kit.rod(camel, sand, [x, 0, z], [x, 0.5, z], 0.035)
    const neck = kit.live(camel, 0.26, 0.55, 0); kit.tube(neck, sand, [[0, 0, 0], [0.13, -0.02, 0], [0.18, 0.2, 0], [0.17, 0.36, 0]], 0.055); kit.ball(neck, sand, 0.12, 0.24, 0.39, 0, 0.065, 0.065)
    for (const s of [-1, 1]) kit.ball(neck, '#241d2b', 0.016, 0.24, 0.43, s * 0.055)
    kit.cone(neck, '#e8394a', 0.07, 0.2, 0.17, 0.43, 0); kit.ball(neck, '#ffd24a', 0.03, 0.17, 0.64, 0)
    const age = kit.live(plaza, 0.4, 0, 1.75); kit.rod(age, '#8a6a4c', [0, 0, 0], [0, 0.6, 0], 0.03); kit.sign(age, '66 TODAY', 0.34, 0, 0.72, 0.03, { bg: '#e8394a', ink: '#fff6df' })
    secret('olebull', plaza, {
      seconds: 9.5,
      cues: [[0.2, () => sound.hiss({ from: 300, to: 120, dur: 1.6, vol: 0.2 })], [2, () => sound.tune('60:.75 60:.25 62 60 65 64:2 60:.75 60:.25 62 60 67 65:2 77:.25 76:.25 74:.25 72:.25 74:.25 76:.25 77:2', { bpm: 215, voice: 'organ', vol: 0.12 })], [3.2, () => sound.glide(190, 130, { dur: 0.7, type: 'sawtooth', vol: 0.06 })], [6.9, () => { sound.glide(200, 260, { dur: 0.9, type: 'sawtooth', vol: 0.07 }); sparks.burst(plaza.localToWorld(new T.Vector3(0, 3, 0)), { n: 60, up: 2 }) }]],
      play(t) {
        const rise = hold(t, 0.3, 1.8, 8.2, 9.2), y = rise * 1.89, awake = t > 0.3 && t < 9.1
        pyramid.visible = rise > 0.01; pyramid.position.y = -1.92 + 1.92 * rise
        rock.visible = !awake
        perch.position.y = awake ? Math.max(0, y - 0.36 * rise) : 0
        bronze.g.visible = !awake; star.g.visible = awake
        const play = hold(t, 1.9, 2.1, 7, 7.3), s = Math.sin(t * (t > 5.6 ? 24 : 9)) * play
        star.bow.position.z = 0.16 + 0.07 * s; star.armR.rotation.x = -1.6 + 0.25 * s
        star.g.rotation.y = -0.1 + 0.35 * Math.sin(t * 2.2) * play; star.g.rotation.x = 0.7 * hop(t, 7.3, 8.1)
        const c = pop(part(t, 2.6, 3)) * (1 - ramp(t, 8.3, 8.7))
        camel.visible = c > 0.02; camel.scale.setScalar(Math.max(0.01, 1.15 * c)); neck.rotation.z = 0.16 * Math.sin(t * 6.8) + 0.35 * hold(t, 6.8, 7, 7.7, 8); camel.position.y = 0.05 * Math.abs(Math.sin(t * 6.8))
        const b = pop(part(t, 4, 4.4)) * (1 - ramp(t, 8.3, 8.7)); age.visible = b > 0.02; age.scale.setScalar(Math.max(0.01, b)); age.rotation.z = 0.3 * boing(t, 4.2, 14, 3)
      },
      focus: 0.25, look: [-0.2, 2.9, 0], photo: 5,
    })

    // ---------- the one-skilling bun ----------
    const slope = (u: number, v: number) => ground(...shopAt.to(u, v)), by = slope(0, 0.7) - 0.02
    kit.box(shopAt.g, '#9a958c', 1.5, 1, 1.5, 0, by - 0.98, -0.1)
    kit.house(shopAt.g, '#e7a7a0', 0.1, -0.35, { w: 0.9, d: 0.8, h: 0.75, y: by, roof: '#6d4a3c' }); kit.sign(shopAt.g, 'BAKERI', 0.2, 0.1, by + 0.89, 0.12, { bg: '#7a3f35', ink: '#fff6df' })
    const shop = kit.live(shopAt.g, 0, by, 0)
    kit.box(shop, '#c9a679', 0.5, 0.25, 0.26, -0.35, 0, 0.42)
    // Striped canvas over the serving hatch and a stone path down the hillside.
    for (let i = -3; i <= 3; i++) {
      const cloth = i % 2 ? '#fdf3d3' : '#a7312c'
      kit.box(shop, cloth, 0.16, 0.043, 0.42, i * 0.16, 0.69, 0.22).rotation.x = 0.24
      kit.box(shop, cloth, 0.16, 0.11, 0.04, i * 0.16, 0.59, 0.42)
    }
    for (let i = 0; i < 7; i++) {
      const z = 0.75 + i * 0.18
      for (let j = 0; j < 4; j++) {
        const x = -0.72 + j * 0.25
        const level = Math.max(slope(x + 0.13, z - 0.09), slope(x - 0.13, z - 0.09)) - by
        kit.box(shop, (i + j) % 2 ? '#beaa91' : '#cbb79f', 0.247, 0.32, 0.184, x, level - 0.30, z)
      }
    }
    for (const [x, z] of [[0.65, 0.63], [-1, 0.8], [-1.15, 1.36], [0.42, 1.47]]) {
      const y = slope(x, z) - by
      kit.disk(shop, '#a4472d', 0.115, 0.25, x, y - 0.08, z, 0.16)
      kit.ball(shop, '#31613c', 0.16, x, y + 0.18, z, 0.09, 0.16)
      for (let i = 0; i < 6; i++) kit.ball(shop, i % 2 ? '#ffd858' : '#fff8ea', 0.044,
        x + Math.sin(i * 2.4) * 0.105, y + 0.25, z + Math.cos(i * 2.4) * 0.09)
    }
    const wheel = kit.live(shop), bun = kit.live(wheel)
    { const crust = kit.disk(bun, '#c98645', 0.2, 0.12); crust.rotation.x = Math.PI / 2; crust.position.z = -0.06
      for (const s of [-1, 1]) kit.tube(bun, '#7a4420', Array.from({ length: 19 }, (_, k): [number, number, number] => { const r = 0.185 - k * 0.0095; return [Math.cos(k * 0.85) * r, Math.sin(k * 0.85) * r, s * 0.062] }), 0.013)
      for (let k = 0; k < 14; k++) for (const s of [-1, 1]) kit.ball(bun, '#fffdf6', 0.012, 0.15 * Math.sqrt(dice(k, 2)) * Math.cos(k * 2.4), 0.15 * Math.sqrt(dice(k, 2)) * Math.sin(k * 2.4), s * 0.066) }
    const lane = new T.CatmullRomCurve3([[8, -1.1], [9.5, -0.6], [9.6, 0.3], [8, 0.45], [6.15, 0.95]].map(([x, z]) => new T.Vector3(x - 8, 0, z + 1.7)))
    const floor = (p: T.Vector3) => slope(p.x, p.z) - by
    const baker = kit.person(shop, 0.15, 0, 0.5, { coat: '#ffffff', trousers: '#5b6b7c', size: 1.4 }); kit.disk(baker.head, '#ffffff', 0.08, 0.12, 0, 0.11, -0.01, 0.1)
    const guest = kit.person(shop, -2.7, slope(-2.7, 2.9) - by, 2.9, { coat: '#2f8fd0', hat: '#ffc928', size: 1.5, turn: 0.9 })
    const coin = kit.live(shop); kit.disk(coin, '#f2c33c', 0.13, 0.035, 0, 0, 0, 0.13, 18).rotation.x = Math.PI / 2; kit.disk(coin, '#d39a24', 0.09, 0.045, 0, 0, -0.005, 0.09, 18).rotation.x = Math.PI / 2
    const tray = new T.Vector3(-0.35, 0.44, 0.42), spot = new T.Vector3()
    const buns = Array.from({ length: 6 }, (_, i) => {
      const roll = kit.live(shop, -0.51 + 0.16 * (i % 3), 0.31, 0.34 + 0.15 * Math.floor(i / 3))
      kit.ball(roll, '#df913a', 0.077, 0, 0, 0, 0.06, 0.07)
      kit.ring(roll, '#834721', 0.042, 0.01, 0, 0.049, 0).rotation.x = Math.PI / 2
      return roll
    })
    secret('skilling', shop, {
      seconds: 8.5,
      cues: [[0.4, () => sound.glide(400, 900, { dur: 0.2 })], [0.9, () => sound.glide(800, 200, { dur: 2.8, type: 'triangle', vol: 0.08 })], [1.2, () => sound.glide(500, 720, { dur: 0.3, type: 'triangle', vol: 0.09 })], [3.9, () => { sound.note(40, { voice: 'wood', vol: 0.25 }); sparks.burst(shopAt.world(-1.9, 0.7, 2.7), { n: 30, colors: ['#ffffff', '#fff3dc', '#a8622d'], up: 1.8 }) }], [5, () => sound.tune('91 96', { bpm: 400, voice: 'glass' })], [6, () => sound.tune('88 93:2', { bpm: 380, voice: 'glass' })]],
      play(t) {
        guest.armL.rotation.x = 0
        baker.armL.rotation.z = guest.head.rotation.x = 0
        wheel.visible = baker.g.visible = true
        buns.forEach(b => b.visible = false)
        guest.g.position.set(-2.7, slope(-2.7, 2.9) - by, 2.9)
        guest.g.rotation.y = 0.9
        guest.walk(0, 0)
        baker.armR.rotation.x = 0
        const k = part(t, 0.7, 3.8) ** 1.25, big = 1 + 1.6 * k, gone = 1 - ramp(t, 7.4, 7.8), back = t > 7.9
        lane.getPointAt(k, spot); const r = 0.2 * big, d = lane.getTangentAt(Math.min(0.999, k))
        if (back || t < 0.4) { wheel.position.copy(tray); wheel.scale.setScalar(back ? Math.max(0.01, pop(part(t, 7.9, 8.4))) : 1); wheel.rotation.set(0, 0, 0); bun.rotation.z = 0 }
        else {
          spot.y = floor(spot) + r + 0.12 * Math.abs(Math.sin(k * 14)) * (1 - k)
          wheel.position.copy(spot).lerp(tray, 1 - ramp(t, 0.4, 0.8)); wheel.scale.setScalar(Math.max(0.01, big * gone))
          wheel.rotation.y = -Math.atan2(d.z, d.x) * ramp(t, 0.5, 0.9); bun.rotation.z = -k * 19; wheel.rotation.z = 0
        }
        const run = part(t, 1.3, 4.5) ** 1.15, moving = run > 0 && run < 1
        lane.getPointAt(run * 0.8, spot); const e = lane.getTangentAt(run * 0.8)
        if (t < 1.3 || back) baker.g.position.set(0.15, 0, 0.5); else { baker.g.position.set(spot.x, floor(spot), spot.z).lerp(new T.Vector3(0.15, 0, 0.5), 1 - ramp(t, 1.3, 1.6)) }
        baker.g.scale.setScalar(Math.max(0.01, 1.4 * (back ? pop(part(t, 7.9, 8.4)) : gone)))
        baker.g.rotation.y = t < 1.3 || back ? 0 : moving ? Math.atan2(e.x, e.z) : -0.9
        baker.walk(t * 17, moving ? 1 : 0); if (moving) { baker.armL.rotation.x = -2.6; baker.armR.rotation.x = -2.6 + 0.3 * Math.sin(t * 20) }
        guest.g.visible = true; guest.g.scale.setScalar(1.5)
        guest.armL.rotation.z = -2.4 * hold(t, 2.8, 3.2, 4.6, 4.9); guest.armR.rotation.z = -guest.armL.rotation.z; guest.g.position.y = slope(-2.7, 2.9) - by + 0.25 * hop(t, 3.8, 4.2)
        const f = part(t, 5, 6); coin.visible = f > 0 && t < 7.4
        coin.scale.setScalar(1.5); coin.position.set(lerp(-2.6, baker.g.position.x, f), lerp(G - by + 0.9, baker.g.position.y + 0.95, f) + 1.3 * hop(f, 0, 1), lerp(3, baker.g.position.z + 0.1, f)); coin.rotation.y = t * 11
        baker.armR.rotation.z = 2.5 * hold(t, 5.6, 5.9, 7.2, 7.5)
      },
      idle(time) {
        wheel.rotation.z = 0.12 * Math.sin(time * 2.2)
        guest.g.visible = wheel.visible = false
        baker.g.visible = port.city.open('bakery')
        buns.forEach((b, i) => b.visible = baker.g.visible && i < port.city.stock.bakery)
        baker.armR.rotation.x = port.city.queues.bakery.length ? -1.4 : 0
      },
      focus: 0.22, look: [-0.9, 1.5, 1.7], photo: 3.5,
    })

    // ---------- Bryggen: stockfish for the loft ----------
    const hoist = kit.live(W, -2.81, G + 0.04, 0.94), tan = '#dcc48e', oak = '#6e523b', topY = 2.42
    kit.box(hoist, oak, 0.09, 0.09, 0.85, 0, topY, -0.32); kit.box(hoist, oak, 0.8, 0.08, 0.08, 0, topY, 0.02)
    for (const s of [-1, 1]) { const w = kit.ring(hoist, '#4a3a2c', 0.07, 0.025, s * 0.34, topY - 0.02, 0.09); w.name = 'pulley' }
    const cod = (p: T.Object3D, x: number, y: number, z: number) => { const g = kit.group(p, x, y, z); kit.ball(g, tan, 0.055, 0, -0.2, 0, 0.19, 0.03); kit.cone(g, '#c4a566', 0.06, 0.1, 0, -0.06, 0, 5).rotation.x = Math.PI; return g }
    const load = kit.live(hoist, -0.34), fish = [0, 1, 2, 3, 4, 5, 6].map((i) => { const g = kit.live(load); cod(g, -0.15 + i * 0.05, 0, 0.05 * (i % 2)).rotation.z = (i - 3) * 0.13; return g })
    kit.box(load, '#8a3b2c', 0.3, 0.05, 0.12, 0, -0.13, 0.02)
    const ropes = [-0.34, 0.34].map((x) => { const r = kit.live(hoist, x, topY, 0.05); kit.rod(r, '#efe2c0', [0, 0, 0], [0, -1, 0], 0.016); return r })
    const lad = kit.person(hoist, 0.34, 0, 0.09, { coat: '#6d8f4a', hair: '#d9893a', size: 1.35, turn: -0.3 })
    const boss = kit.person(hoist, 1.05, 0, 0.12, { coat: '#26232e', trousers: '#26232e', size: 1.5, turn: -0.75 })
    kit.disk(boss.head, '#26232e', 0.13, 0.02, 0, 0.12, 0); kit.disk(boss.head, '#26232e', 0.085, 0.13, 0, 0.13, 0); kit.disk(boss.g, '#fffaf0', 0.1, 0.03, 0, 0.345, 0); kit.box(boss.armL, '#f3ead6', 0.14, 0.02, 0.12, -0.02, -0.16, 0.05); kit.ball(boss.head, '#6d4630', 0.055, 0, 0.015, 0.05, 0.06, 0.04)
    const bonk = kit.live(boss.head, 0, 0.27, 0); { const g = cod(bonk, -0.26, 0, 0.02); g.rotation.z = Math.PI / 2; g.scale.setScalar(1.3) }
    const flying = [0, 1, 2, 3].map((i) => { const g = kit.live(hoist); cod(g, 0, 0.2, 0).scale.setScalar(1.25); return { g, i } })
    act('bryggen', hoist, {
      seconds: 9.5,
      cues: [...[0.4, 0.9, 1.4, 1.9].map((s): [number, () => void] => [s, () => sound.glide(190, 260, { dur: 0.35, type: 'sawtooth', vol: 0.04 })]), [2.7, () => sound.glide(300, 1300, { dur: 0.6, vol: 0.1 })], [3.25, () => { sound.note(33, { voice: 'wood', vol: 0.3 }); sparks.burst(hoist.localToWorld(new T.Vector3(-0.34, 0.1, 0.1)), { n: 30, colors: [tan, '#c4a566', '#fff6df'], up: 2 }) }], [5.4, () => sound.glide(1000, 300, { dur: 1.3, vol: 0.07 })], [6.7, () => sound.note(45, { voice: 'wood', vol: 0.2 })], [7.3, () => sound.tune('76:.5 72', { bpm: 260, voice: 'wood', vol: 0.2 })]],
      play(t) {
        // Fish up. Then the fish turn out to be heavier than the apprentice.
        const pull = [0.4, 0.9, 1.4, 1.9].reduce((s, a) => s + 0.25 * ramp(t, a, a + 0.4), 0), fall = part(t, 2.7, 3.25) ** 2, light = ramp(t, 5.4, 6.7)
        const low = 0.52, mid = 1.05, high = 2, y = t < 2.7 ? lerp(mid, high, pull) : t < 5.4 ? lerp(high, low, fall) : lerp(low, high, light), end = ramp(t, 8.6, 9.4)
        load.position.set(-0.34, lerp(y, mid, end), 0.09); load.rotation.z = 0.1 * Math.sin(t * 5) * (t > 0 && end < 1 ? 1 : 0) * (1 - end)
        fish.forEach((f, i) => (f.visible = t < 3.25 || i % 2 === 0 || end > 0.5))
        const sky = 1.42 * fall * (1 - light)
        lad.g.position.y = sky + 0.06 * hop(t, 6.7, 6.95); lad.g.rotation.z = sky > 0.1 ? 0.15 * Math.sin(t * 6) : 0
        const heave = t < 2.6 && t > 0.3 ? Math.sin(t * TAU * 2) * 0.35 : 0
        lad.armL.rotation.x = -2.7 + heave; lad.armR.rotation.x = -2.7 - heave
        if (sky > 0.05) { lad.legL.rotation.x = Math.sin(t * 15); lad.legR.rotation.x = -Math.sin(t * 15) } else lad.legL.rotation.x = lad.legR.rotation.x = 0
        ropes[0].scale.y = Math.max(0.05, topY - load.position.y + 0.12); ropes[1].scale.y = Math.max(0.05, topY - lad.g.position.y - 0.62)
        flying.forEach(({ g, i }) => { const f = part(t, 3.25, i === 3 ? 7.3 : 4.4 + i * 0.2), up = i === 3 ? 3 : 1.6; g.visible = f > 0 && f < 1; g.position.set(lerp(-0.34, [-1.1, -0.7, 0.2, 1.1][i], f), up * hop(f, 0, 1) + (i === 3 ? 0.85 * f : 0), lerp(0.2, [0.3, 0.5, 0.5, 0.12][i], f)); g.rotation.z = f * (9 + i) })
        bonk.visible = t >= 7.3 && t < 9.2; bonk.rotation.z = 0.25 * boing(t, 7.3, 18, 4)
        boss.armR.rotation.x = t > 0.2 && t < 2.6 ? -1.9 + 0.3 * Math.sin(t * 9) : t > 3.6 && t < 7.2 ? -0.9 + 0.12 * Math.sin(t * 22) : 0
        boss.armL.rotation.x = -0.9; boss.head.rotation.x = -0.45 * hold(t, 3, 3.3, 5.6, 6.4) + 0.4 * hop(t, 7.3, 7.7)
      },
      idle() {
        const t = port.active('bryggen') ? port.time() - port.city.lastLanding : 0
        const lift = hold(t, 1, 6, 8, 12)
        load.position.y = 1.05 + 0.95 * lift
        ropes[0].scale.y = topY - load.position.y + 0.12
        const tug = hold(t, 0, 1, 6, 7)
        lad.armL.rotation.x = lad.armR.rotation.x = -2.7 + tug * (0.55 + 0.55 * Math.sin(t * 6))
        boss.armR.rotation.x = -2 * hold(t, 5, 6, 7, 8)
      },
      focus: 0.17, look: [0.25, 3.2, 0],
    })

    // ---------- the fish market: they want it alive ----------
    const quay = kit.live(market.g, 0, G, 0)
    kit.disk(quay, '#7a5a42', 0.34, 0.34, 1.35, 0, 0.05, 0.38, 14); kit.disk(quay, kit.water('#3f8fae', '#a4dbe2'), 0.33, 0.02, 1.35, 0.33, 0.05)
    const counter = [0, 1, 2].map(i => {
      const cod = kit.live(quay, 1.35, 0.38, -0.12 + i * 0.16)
      kit.ball(cod, '#6394a3', 0.16, 0, 0, 0, 0.062, 0.055)
      kit.cone(cod, '#3a6876', 0.075, 0.12, -0.18, 0, 0).rotation.z = -Math.PI / 2
      kit.ball(cod, '#20242b', 0.016, 0.105, 0.025, 0.041)
      return cod
    })
    const monger = kit.person(quay, 0.85, 0, 0.1, { coat: '#e07a2c', trousers: '#e07a2c', hat: '#23407c', size: 1.55, turn: -0.7 }), buyer = kit.person(quay, -0.05, 0, 0.05, { coat: '#8a5a9e', hair: '#c9c4ba', size: 1.45, turn: 0.75 })
    kit.box(monger.g, '#fffaf0', 0.13, 0.2, 0.03, 0, 0.12, 0.09); kit.cone(buyer.g, '#8a5a9e', 0.15, 0.26); kit.rod(buyer.armL, '#8a6a4c', [-0.03, -0.14, 0], [-0.03, -0.22, 0], 0.012); kit.box(buyer.armL, '#c9a064', 0.12, 0.1, 0.09, -0.03, -0.32, 0)
    const cod2 = kit.live(quay), silver = '#8fa9b8'
    kit.ball(cod2, silver, 0.3, 0, 0, 0, 0.11, 0.075); kit.ball(cod2, '#eef3f5', 0.24, 0.02, -0.03, 0, 0.09, 0.07); kit.cut(cod2, silver, [[0, 0], [-0.18, 0.14], [-0.13, 0], [-0.18, -0.14]], 0.03, -0.25, 0, 0); kit.cut(cod2, '#6d8898', [[-0.1, 0.08], [0.1, 0.09], [0, 0.18]], 0.02)
    for (const s of [-1, 1]) { kit.ball(cod2, '#ffffff', 0.03, 0.2, 0.04, s * 0.05); kit.ball(cod2, '#1f1a22', 0.016, 0.21, 0.04, s * 0.076) }
    const thief = kit.gull(quay, 0, 0, 0, 2.6), shrimp = kit.live(monger.armR, 0.03, -0.2, 0.02); kit.tube(shrimp, '#f08a6a', [[0, 0.03, 0], [0.04, 0, 0], [0.03, -0.05, 0], [-0.01, -0.06, 0]], 0.016)
    const wet = (x: number, z: number, n: number) => { sound.hiss({ from: 1500, to: 300, dur: 0.5, vol: 0.2 }); sparks.burst(quay.localToWorld(new T.Vector3(x, -0.2, z)), { n, colors: ['#ffffff', '#a9ddec'], up: 2.4 }) }
    act('fishmarket', quay, {
      seconds: 9.5,
      cues: [[0.3, () => wet(1.35, 0.05, 14)], [1.5, () => { sound.note(50, { voice: 'wood', vol: 0.25 }); sound.hiss({ from: 2500, to: 900, dur: 0.12, vol: 0.2 }) }], ...[2, 2.6, 3.2].map((s): [number, () => void] => [s, () => sound.hiss({ from: 900, to: 400, dur: 0.12, vol: 0.18 })]), [3.5, () => { sound.glide(1100, 700, { dur: 0.25, type: 'sawtooth', vol: 0.05 }); sound.glide(1100, 700, { dur: 0.25, type: 'sawtooth', vol: 0.05, delay: 0.3 }) }], [5.6, () => wet(-1.9, 0.3, 46)], [6.5, () => sound.glide(400, 1000, { dur: 0.4 })], [7.3, () => wet(-3.2, 0.7, 18)], [7.7, () => sound.tune('84:.5 79', { bpm: 260, voice: 'glass' })]],
      play(t) {
        counter.forEach(c => c.visible = false)
        buyer.g.visible = monger.g.visible = true
        buyer.g.position.x = -0.05
        buyer.walk(0, 0)
        monger.armR.rotation.z = 0
        const p = cod2.position, gulp = part(t, 3.9, 5), drop = part(t, 5, 5.6) ** 2, wig = Math.sin(t * 26)
        cod2.visible = t > 0.3 && t < 7.3 && !(t > 5.6 && t < 6.5); cod2.rotation.set(0, 0, 0)
        if (t < 1.2) p.set(lerp(1.35, 0.72, ramp(t, 0.3, 1)), lerp(0.2, 1.15, ramp(t, 0.3, 0.9)), 0.25)
        else if (t < 1.5) { p.set(0.72, 1.15 - 0.25 * hop(t, 1.2, 1.5), 0.28); cod2.rotation.y = part(t, 1.2, 1.5) * 2.4 }
        else if (t < 3.8) { const k = part(t, 1.5, 3.8), n = Math.min(3.999, k * 4), f = n % 1; p.set(lerp(0.7, -0.75, k), 0.14 + [0.95, 0.5, 1.25, 0.3][Math.floor(n)] * 4 * f * (1 - f) + 0.9 * (1 - Math.min(1, n)), 0.4); cod2.rotation.set(0, Math.PI, 0.5 * wig) }
        else if (t < 6) { p.set(lerp(-0.75, -1.9, ramp(t, 4, 5.5)), 0.14 + 1.35 * smooth(gulp) - (1.35 + 0.5) * drop, lerp(0.4, 0.3, gulp)); cod2.rotation.set(0, Math.PI, 0.35 * wig) }
        else { const f = part(t, 6.5, 7.3); p.set(lerp(-2.1, -3.2, f), -0.35 + 1.4 * hop(f, 0, 1), lerp(0.3, 0.7, f)); cod2.rotation.set(0, Math.PI, 0.9 - 1.8 * f) }
        // The gull has a plan. The fish weighs more than the plan.
        const come = ramp(t, 3, 3.9); thief.visible = t > 3 && t < 9.2; thief.rotation.set(0, Math.PI, 0)
        if (t < 3.9) thief.position.set(lerp(2.6, -0.75, come), lerp(3.2, 0.42, come), 0.4)
        else if (t < 5.6) thief.position.set(p.x, p.y + 0.27, p.z)
        else { const up = ramp(t, 5.9, 6.2), off = ramp(t, 8.2, 9.2); thief.position.set(-1.9 - 2 * off, lerp(-0.6, -0.16, up) + 0.03 * Math.sin(t * 5) + 3 * off, 0.3 + off); thief.rotation.z = 0.5 * boing(t, 6.1, 9, 1.5) }
        thief.flap(t < 5.6 ? t * 24 : t > 8.1 ? t * 16 : 0.6)
        const lift = hold(t, 0.2, 0.8, 1.4, 1.6), chase = hold(t, 1.9, 2.2, 5.4, 5.8), small = hold(t, 7.5, 7.8, 9, 9.4)
        monger.armL.rotation.x = -2.5 * lift - 2 * chase + 0.3 * chase * wig; monger.armR.rotation.x = -2.5 * lift - 2 * chase - 1.7 * small - 0.3 * chase * wig
        monger.head.rotation.z = 0.5 * boing(t, 1.5, 20, 3); monger.g.rotation.x = -0.25 * hop(t, 1.45, 2)
        buyer.g.position.y = 0.2 * hop(t, 2.55, 3); buyer.g.rotation.y = lerp(0.75, -1, hold(t, 3, 3.4, 7, 7.5)); buyer.head.rotation.x = 0.4 * hold(t, 7.9, 8.1, 9, 9.3)
        buyer.armR.rotation.x = -1.5 * hold(t, 0.1, 0.3, 1.2, 1.5); shrimp.visible = t > 7.4 && t < 9.4; shrimp.scale.setScalar(3)
      },
      idle(t) {
        buyer.g.visible = false
        monger.g.visible = port.city.open('market')
        counter.forEach((c, i) => c.visible = monger.g.visible && i < port.city.stock.market)
        const wave = port.city.queues.market.length > 0 && port.city.stock.market > 0
        monger.armR.rotation.x = wave ? -1.8 + 0.24 * Math.sin(t * 6) : 0
      },
      focus: 0.17, look: [-0.5, 2.4, 0.2],
    })

    // ---------- seven mountains in a day ----------
    const range = kit.live(root), tops = [LYDER, DAMSG, LOVST, ULRIK, FLOYEN, RUNDE, SANDVIK].map(([x, z]) => new T.Vector3(x, ground(x, z), z)) // the order of the real walk
    const posts = tops.map((v, i) => {
      // Cairns with a red T, the mark of the hiking association.
      for (let k = 0; k < 4; k++) kit.ball(range, k % 2 ? '#a5a29b' : '#8f8c86', 0.2 - k * 0.035, v.x, v.y + 0.06 + k * 0.13, v.z - 0.25, 0.09)
      kit.box(range, '#d8322b', 0.035, 0.13, 0.03, v.x, v.y + 0.12, v.z - 0.06); kit.box(range, '#d8322b', 0.13, 0.035, 0.03, v.x, v.y + 0.24, v.z - 0.06)
      const p = kit.live(range, v.x, v.y, v.z - 0.3); p.rotation.y = FACE; kit.rod(p, '#8a6a4c', [0, 0, 0], [0, 1.5, 0], 0.04); kit.sign(p, String(i + 1), 0.62, 0, 1.75, 0.05, { bg: i === 6 ? '#ffd24a' : '#fff6df' })
      return p
    })
    const walker = kit.person(range, tops[0].x, tops[0].y, tops[0].z, { coat: '#e0442f', hat: '#ffc928', trousers: '#4a5a3a', size: 3.6 })
    walker.g.rotation.order = 'YXZ'
    kit.box(walker.g, '#2f6fb0', 0.15, 0.2, 0.1, 0, 0.17, -0.12); kit.rod(walker.g, '#e9dcc4', [-0.09, 0.39, -0.12], [0.09, 0.39, -0.12], 0.03); kit.rod(walker.armR, '#9a6a3c', [0.03, 0.05, 0.05], [0.03, -0.3, 0.05], 0.012)
    const sun = kit.live(range); kit.ball(sun, kit.lit('#ffd65a'), 1); kit.halo(sun, '#ffcf66', 5, 0, 0, 0, { always: true, strength: 0.5 })
    const zed = kit.live(range); kit.sign(zed, 'Zzz', 0.5, 0, 0, 0)
    const from = new T.Vector3()
    act('sevenmountains', range, {
      seconds: 11,
      cues: [...tops.map((v, i): [number, () => void] => [0.5 + i * 1.15, () => { sound.tune(`${60 + [0, 2, 4, 5, 7, 9, 12][i]}`, { bpm: 200, vol: 0.14 }); sparks.burst([v.x, v.y + 0.3, v.z], { n: i === 6 ? 50 : 8, up: i === 6 ? 2.6 : 1.2 }) }]), [8.7, () => sound.note(38, { voice: 'wood', vol: 0.25 })], [9.3, () => sound.glide(120, 70, { dur: 0.8, type: 'sawtooth', vol: 0.05 })]],
      play(t) {
        const on = t > 0.05 && t < 10.8, n = Math.min(6, Math.max(0, (t - 0.5) / 1.15)), i = Math.min(5, Math.floor(n)), f = part(n - i, 0.12, 1), a = tops[i], b = tops[i + 1]
        walker.g.visible = on
        from.lerpVectors(a, b, f); walker.g.position.set(from.x, Math.max(ground(from.x, from.z), G) + 0.07 * Math.abs(Math.sin(t * 11)) * (f < 1 ? 1 : 0), from.z)
        const tired = n / 6, stop = n >= 6, flat = ramp(t, 8.3, 8.7)
        walker.g.scale.setScalar(3.6 * Math.max(0.01, pop(part(t, 0.05, 0.4)) * (1 - ramp(t, 10.3, 10.8))))
        const way = Math.atan2(b.x - a.x, b.z - a.z)
        walker.g.rotation.set(-1.45 * flat, stop ? lerp(way, FACE, ramp(t, 7.4, 7.7)) : way, stop ? 0 : 0.16 * tired * Math.sin(t * 7)); walker.g.position.y += 0.25 * flat; walker.g.position.x += 0.6 * out[0] * flat; walker.g.position.z += 0.6 * out[1] * flat
        walker.walk(t * lerp(16, 10, tired), stop || !on ? 0 : 0.9)
        const joy = hold(t, 7.4, 7.7, 8.2, 8.5); walker.armL.rotation.z = -2.6 * joy - 1.4 * flat; walker.armR.rotation.z = 2.6 * joy + 1.4 * flat
        posts.forEach((p, k) => { const s = pop(part(t, 0.5 + k * 1.15, 0.8 + k * 1.15)) * (1 - ramp(t, 10.2, 10.6)); p.visible = s > 0.02 && t < 10.7; p.scale.setScalar(Math.max(0.01, 1.4 * s)) })
        const day = part(t, 0.2, 9.6); sun.visible = on; const arc = lerp(-20, 20, day); sun.position.set(along[0] * arc - out[0] * 17, 3 + 8 * Math.sin(day * Math.PI), along[1] * arc - out[1] * 17)
        zed.visible = t > 9 && t < 10.4; zed.position.set(tops[6].x + 0.2, tops[6].y + 1 + (t - 9) * 0.5, tops[6].z + 0.4); zed.rotation.z = 0.2 * Math.sin(t * 4)
      },
      focus: 0.98, look: [0, 1, 0],
    })

    // ---------- Statsraad Lehmkuhl ----------
    // A bark: square sails on the first two masts, one along the ship on the last. She points out to sea.
    const berth = new T.Vector3(-2.05, 0, -3.5), bark = kit.live(root, berth.x, 0, berth.z), spar = '#c9a064'; bark.rotation.y = FACE + Math.PI
    { const h = kit.boat(bark, 0, 0, { color: '#f7f4ea', len: 2.5, cabin: '' }); h.userData.live = false; h.position.y = 0.06; h.scale.z = 0.78 }
    kit.box(bark, '#b98d5a', 1.75, 0.02, 0.56, -0.32, 0.335, 0); kit.box(bark, '#f7f4ea', 0.34, 0.12, 0.3, -0.75, 0.34, 0); kit.box(bark, '#2f5f7c', 1.7, 0.03, 0.67, -0.4, 0.24, 0); kit.rod(bark, spar, [1.1, 0.32, 0], [1.75, 0.56, 0], 0.02)
    const canvas = '#fffaf0', sheets: { g: T.Group; at: number }[] = []
    for (const [x, h, m] of [[0.5, 1.95, 0], [-0.15, 2.1, 1], [-0.8, 1.7, 2]]) {
      kit.rod(bark, spar, [x, 0.3, 0], [x, h, 0], 0.024)
      for (const [k, w] of m < 2 ? [[0.94, 0.3], [0.76, 0.42], [0.55, 0.52]] : []) { const y = h * k, yard = kit.group(bark, x, y, 0); yard.rotation.y = 0.65; kit.rod(yard, spar, [0.03, 0, -w], [0.03, 0, w], 0.014); const g = kit.live(yard, 0.05), tall = h * (k > 0.9 ? 0.16 : 0.19); kit.cut(g, canvas, [[-w * 0.95, 0], [w * 0.95, 0], [w * 1.08, -tall], [-w * 1.08, -tall]], 0.025).rotation.y = Math.PI / 2; sheets.push({ g, at: 0.5 + (0.94 - k) * 1.8 + m * 0.3 }) }
      if (m === 2) { kit.rod(bark, spar, [x, 0.62, 0], [x - 0.55, 0.68, 0], 0.014); const g = kit.live(bark, x, 0.65, 0); kit.cut(g, canvas, [[-0.02, 0], [-0.52, 0.05], [-0.36, 0.72], [-0.02, 0.86]], 0.02); sheets.push({ g, at: 1.5 }) }
    }
    { const g = kit.live(bark, 0.55, 0.42, 0); kit.cut(g, canvas, [[0.05, 0], [1.05, 0.08], [0.02, 1.2]], 0.02); sheets.push({ g, at: 1.7 }) }
    const pennant = kit.flag(bark, -1.2, 0.3, 0, { h: 0.42 }); pennant.rotation.y = Math.PI; pennant.scale.setScalar(0.8)
    // The trainees climb up, and stay up.
    const hands = [[0.55, 1.48, -0.28], [0.55, 1.48, 0.24], [-0.1, 1.6, -0.2], [-0.1, 1.6, 0.3], [-0.1, 1.98, 0.02]].map(([x, y, z], i) => ({ y, p: kit.person(bark, x, y, z, { coat: ['#23407c', '#e0442f', '#ffc928'][i % 3], size: 0.8, turn: Math.PI / 2 }) }))
    const course = new T.CatmullRomCurve3([[berth.x, berth.z], [-4.3, -5.45], [-7.2, -7.2], [-10.8, -8.9]].map(([x, z]) => new T.Vector3(x, 0, z)))
    act('lehmkuhl', bark, {
      seconds: 12,
      cues: [[0.2, () => sound.tune('79:.5 79:.5 84', { bpm: 280, voice: 'glass' })], ...[0.7, 1.1, 1.5, 1.9].map((s): [number, () => void] => [s, () => sound.hiss({ from: 500, to: 1600, dur: 0.35, vol: 0.12 })]), [2.4, () => sound.tune('60:1 67:.5 67:1 69:.5 67:1 64:.5 60:2 65:1 69:.5 72:1 69:.5 67:3', { bpm: 230, voice: 'wood', vol: 0.18 })], [2.8, () => sound.hiss({ from: 700, to: 1100, dur: 4.5, vol: 0.09 })], ...[3.4, 4, 4.6, 7, 7.6].map((s): [number, () => void] => [s, () => sparks.burst(bark.localToWorld(new T.Vector3(1.2, 0.05, 0)), { n: 10, colors: ['#ffffff', '#bfe8f5'], up: 1 })]), [11, () => sound.tune('72:.5 76:.5 79', { bpm: 260, voice: 'brass', vol: 0.08 })]],
      play(t) {
        // Out in one go, home again with the bow first, and then backwards to the quay, like every other day.
        const k = 0.999 * (ramp(t, 2.2, 5.3) - 0.62 * ramp(t, 6.1, 8.2) - 0.38 * ramp(t, 9, 10.9)), d = course.getTangentAt(k)
        course.getPointAt(k, bark.position); bark.position.y = 0.025 * Math.sin(t * 2.4) * hold(t, 2, 2.6, 10.5, 11)
        bark.rotation.set(0.07 * hold(t, 2.4, 3, 8, 8.8), lerp(FACE + Math.PI, -Math.atan2(d.z, d.x), hold(t, 2.2, 3, 10, 10.9)) + Math.PI * (ramp(t, 5.2, 6.2) + ramp(t, 8.1, 9.1)), 0)
        if (t > 11.5) bark.rotation.y = FACE + Math.PI
        sheets.forEach(({ g, at }, i) => { const s = pop(part(t, at, at + 0.6)) * (1 - ramp(t, 8.6 + i * 0.07, 9.2 + i * 0.07)); g.visible = s > 0.03; g.scale.y = Math.max(0.01, s) })
        hands.forEach(({ p, y }, i) => { const up = ramp(t, 0.1 + i * 0.12, 0.8 + i * 0.12) * (1 - ramp(t, 10, 10.8)), wave = hold(t, 3, 3.4, 9, 9.4); p.g.visible = up > 0.02; p.g.position.y = lerp(0.35, y, up); p.g.scale.setScalar(0.8 * Math.max(0.01, Math.min(1, up * 5))); p.armL.rotation.z = -2.5 * wave - 0.3 * wave * Math.sin(t * 9 + i); p.armR.rotation.x = -1.5 })
      },
      focus: 0.27, look: [0, 1.2, 0],
    })

    // ---------- Grieghallen ----------
    // A grand piano of concrete and dark glass. On one evening in 1986 there was a palace of ice inside.
    const piano = kit.live(root, grieghall[0], G, grieghall[1]), body = (k: number): [number, number][] => ([[-0.85, -0.42], [0.85, -0.42], [0.85, 0.02], [0.35, 0.12], [0.02, 0.45], [-0.85, 0.5]] as [number, number][]).map(([a, b]) => [a * k, b * k])
    piano.rotation.y = -0.4
    kit.area(piano, kit.window, body(0.9), { h: 0.4, soft: false }); kit.area(piano, '#d5d3cc', body(1.05), { y: 0.38, h: 0.12, soft: false }); for (let i = 0; i < 6; i++) kit.box(piano, '#d5d3cc', 0.05, 0.4, 0.05, -0.75 + i * 0.3, 0, -0.41); for (let i = 0; i < 5; i++) kit.box(piano, '#d5d3cc', 0.05, 0.4, 0.05, -0.78 + i * 0.2, 0, 0.47)
    const cover = kit.live(piano, 0, 0.5, -0.44); { const g = kit.group(cover, 0, 0, 0.44); kit.area(g, '#d5d3cc', body(1.05), { h: 0.12, soft: false }); kit.area(g, '#8c9094', body(0.8), { y: 0.12, h: 0.09, soft: false }) }
    const stage = kit.live(piano), prop = kit.live(piano, 0.72, 0.5, -0.05); kit.rod(prop, '#3a3f49', [0, 0, 0], [0, 1, 0], 0.025)
    kit.area(stage, '#eef8fc', body(0.85), { h: 0.05, soft: false }); for (let i = 0; i < 7; i++) kit.cone(stage, i % 2 ? '#d6eef7' : '#ffffff', 0.09, 0.4 + 0.3 * dice(i, 3), -0.68 + i * 0.22, 0.04, -0.27, 5)
    for (const [x, c] of [[-0.62, '#ff6fb0'], [-0.4, '#6fd6ff'], [0.4, '#6fd6ff'], [0.62, '#ff6fb0']] as const) kit.rod(stage, kit.lit(c), [x, 0.05, -0.14], [x, 0.75, -0.2], 0.02)
    const kim = kit.person(stage, -0.1, 0.05, 0.08, { coat: '#ffffff', trousers: '#e9e6f2', hair: '#5a3422', size: 1.5, turn: -0.3 }); kit.box(kim.g, '#ff5a9e', 0.12, 0.05, 0.03, 0, 0.32, 0.08); kit.rod(kim.armR, '#3a3f49', [0.03, -0.13, 0], [0.03, -0.13, 0.1], 0.014)
    const board12 = [-1, 0, 1].map((i) => { const g = kit.live(piano, i * 0.62, 1.75, 0.05); kit.sign(g, '12', 0.4, 0, 0, 0, { bg: '#1f3f8f', ink: '#ffe27a' }).rotation.y = -0.3; return g }), total = kit.live(piano, 0, 1.75, 0.1); kit.sign(total, 'BELGIUM 176', 0.36, 0, 0, 0, { bg: '#1f3f8f', ink: '#ffe27a' }).rotation.y = -0.3
    act('grieghall', piano, {
      seconds: 10,
      cues: [[0.2, () => sound.glide(120, 260, { dur: 0.9, type: 'triangle', vol: 0.1 })], [1.3, () => sound.tune('60 64 67 72:2', { bpm: 300, voice: 'glass' })], [2.1, () => sound.tune('67:.5 67:.5 72:1 71:.5 69:.5 67:1 64:1 65:.5 65:.5 69:1 67:.5 65:.5 64:2', { bpm: 200, voice: 'brass', vol: 0.09 })], ...[4.8, 5.3, 5.8].map((s, i): [number, () => void] => [s, () => sound.tune(`${76 + i * 4}`, { bpm: 200, voice: 'glass' })]), [6.7, () => { sound.tune('72:.5 76:.5 79:.5 84:2', { bpm: 230, voice: 'brass', vol: 0.1 }); sparks.burst(piano.localToWorld(new T.Vector3(0, 1.1, 0.2)), { n: 60, colors: ['#ffffff', '#ffe27a', '#ff6fb0', '#6fd6ff'], up: 2.4, life: 1.6 }) }], [9.2, () => sound.note(38, { voice: 'wood', vol: 0.25 })]],
      play(t) {
        const open = hold(t, 0.2, 1.2, 8.4, 9.3), rise = hold(t, 0.9, 1.6, 8, 8.7), sing = hold(t, 2, 2.3, 4.6, 5), joy = hold(t, 6.6, 6.9, 7.9, 8.2)
        cover.rotation.x = -1.05 * open; prop.visible = open > 0.05; prop.scale.y = Math.max(0.01, 0.42 * open)
        stage.visible = rise > 0.01; stage.position.y = 0.02 + 0.42 * rise
        kim.g.position.y = 0.05 + 0.12 * Math.abs(Math.sin(t * 8)) * (sing * 0.5 + joy); kim.g.rotation.y = -0.3 + 0.35 * Math.sin(t * 3) * sing; kim.g.rotation.z = 0.1 * Math.sin(t * 6) * sing
        kim.armR.rotation.x = -2.2 * hold(t, 1.8, 2, 5, 5.4); kim.armL.rotation.z = -1.2 * sing * Math.abs(Math.sin(t * 3)) - 2.7 * joy; kim.armR.rotation.z = 2.7 * joy
        board12.forEach((g, i) => { const s = pop(part(t, 4.8 + i * 0.5, 5.1 + i * 0.5)) * (1 - ramp(t, 6.4, 6.6)); g.visible = s > 0.02; g.scale.setScalar(Math.max(0.01, s)) })
        const s = pop(part(t, 6.6, 7)) * (1 - ramp(t, 8.3, 8.6)); total.visible = s > 0.02; total.scale.setScalar(Math.max(0.01, s))
      },
      focus: 0.16, look: [0, 1.2, 0],
    })

    // ---------- Brann Stadion ----------
    const ground0 = kit.live(root, arena[0], foot(...arena, 0.9), arena[1]), stand = '#c8322b'; ground0.rotation.y = FACE
    kit.box(ground0, '#8f8a80', 2.5, 0.5, 2, 0, -0.47, 0); kit.box(ground0, '#5fa04e', 1.6, 0.05, 1.08, 0, 0.02, 0); for (let i = 0; i < 4; i++) kit.box(ground0, '#6fb05c', 0.2, 0.01, 1.08, -0.6 + i * 0.4, 0.065, 0)
    for (const [w, d, x, z] of [[1.5, 0.012, 0, 0.5], [1.5, 0.012, 0, -0.5], [0.012, 1, 0.75, 0], [0.012, 1, -0.75, 0], [0.012, 1, 0, 0]]) kit.box(ground0, '#ffffff', w, 0.008, d, x, 0.075, z)
    kit.ring(ground0, '#ffffff', 0.14, 0.008, 0, 0.077, 0).rotation.x = Math.PI / 2
    // Three stands with a roof, and a low one towards us so that one can see the game.
    for (const [turn, dist, long, tiers] of [[Math.PI, 0.6, 1.9, 4], [Math.PI / 2, 0.86, 1.1, 3], [-Math.PI / 2, 0.86, 1.1, 3], [0, 0.6, 1.9, 1]]) {
      const g = kit.group(ground0); g.rotation.y = turn
      for (let k = 0; k < tiers; k++) kit.box(g, k % 2 ? '#a82822' : stand, long, 0.1 + k * 0.1, 0.1, 0, 0.02, dist + k * 0.1)
      if (tiers > 1) { kit.box(g, '#e8e4da', long + 0.06, 0.62, 0.05, 0, 0.02, dist + tiers * 0.1); kit.box(g, '#f3f0e6', long + 0.1, 0.04, tiers * 0.1 + 0.12, 0, 0.64, dist + tiers * 0.05) }
    }
    for (const x of [-1.15, 1.15]) for (const z of [-0.95, 0.95]) { kit.rod(ground0, '#c9ced4', [x, 0, z], [x, 1.25, z], 0.02); kit.box(ground0, kit.glow('#fff6d8', '#e8ebee'), 0.2, 0.12, 0.05, x, 1.22, z).rotation.y = Math.atan2(-x, -z) }
    for (const s of [-1, 1]) for (const z of [-0.13, 0.13]) kit.rod(ground0, '#ffffff', [s * 0.75, 0.07, z], [s * 0.75, 0.25, z], 0.012); for (const s of [-1, 1]) kit.rod(ground0, '#ffffff', [s * 0.75, 0.25, -0.13], [s * 0.75, 0.25, 0.13], 0.012)
    const fans = [0, 1, 2].map((r) => { const g = kit.live(ground0, 0, 0.2 + r * 0.1, -0.66 - r * 0.1); for (let i = 0; i < 13; i++) { kit.ball(g, i % 4 ? '#e0342b' : '#ffffff', 0.05, -0.84 + i * 0.14, 0, 0, 0.07); kit.ball(g, '#f0c09a', 0.036, -0.84 + i * 0.14, 0.09, 0) } return g })
    const team = [[-0.45, 0.15], [-0.1, -0.2], [0.2, 0.22]].map(([x, z]) => ({ x, z, p: kit.person(ground0, x, 0.07, z, { coat: '#d8322b', trousers: '#ffffff', size: 0.72, turn: Math.PI / 2 }) })), keeper = kit.person(ground0, 0.68, 0.07, 0, { coat: '#e9c23b', trousers: '#2b2f3a', size: 0.72, turn: -Math.PI / 2 }), ball = kit.live(ground0); kit.ball(ball, '#ffffff', 0.05)
    const shout = kit.live(ground0, 0, 1.75, -0.2); kit.sign(shout, 'BRANN!', 0.5, 0, 0, 0, { bg: '#d8322b', ink: '#ffffff' }); const means = kit.live(ground0, 0, 1.36, -0.1); kit.sign(means, '= FIRE!', 0.26, 0, 0, 0)
    const engine = kit.live(ground0); kit.box(engine, '#e02f26', 0.75, 0.22, 0.26, 0, 0.05, 0); kit.box(engine, '#33405a', 0.16, 0.1, 0.27, 0.27, 0.17, 0); kit.box(engine, '#ffffff', 0.76, 0.03, 0.27, 0, 0.1, 0); kit.box(engine, '#c9ced4', 0.5, 0.03, 0.12, -0.1, 0.29, 0); kit.box(engine, kit.lit('#58a8ff'), 0.06, 0.05, 0.2, 0.27, 0.27, 0)
    const chiefs = [-0.35, 0.1].map((x) => { const p = kit.person(ground0, x, 0.02, 0.98, { coat: '#2b2f3a', trousers: '#2b2f3a', hat: '#e9c23b', size: 0.95, turn: Math.PI }); kit.rod(p.armR, '#e8e4da', [0.03, -0.13, 0], [0.03, -0.13, 0.17], 0.02); return p })
    act('brann', ground0, {
      seconds: 11,
      cues: [[0.2, () => sound.note(91, { voice: 'glass', dur: 0.4 })], [1.5, () => sound.note(45, { voice: 'wood', vol: 0.25 })], [2.1, () => { sound.hiss({ from: 700, to: 1300, dur: 2.2, vol: 0.2 }); sound.tune('60:1 64:1 67:2', { bpm: 230, voice: 'brass', vol: 0.12 }); sparks.burst(ground0.localToWorld(new T.Vector3(0, 0.7, -0.7)), { n: 40, colors: ['#e0342b', '#ffffff'], up: 2.4 }) }], ...[3.8, 4.1, 4.4, 4.7, 5, 5.3].map((s, i): [number, () => void] => [s, () => sound.note(i % 2 ? 71 : 76, { voice: 'brass', dur: 0.28, vol: 0.09 })]), ...[6, 6.4, 6.8, 7.2, 7.6].map((s, i): [number, () => void] => [s, () => { sound.hiss({ from: 1800, to: 600, dur: 0.45, vol: 0.16 }); sparks.burst(ground0.localToWorld(new T.Vector3(-0.3 + i * 0.12, 0.6, -0.3)), { n: 24, colors: ['#ffffff', '#a9ddec', '#8fd0e6'], up: 1.6 }) }]), [8.6, () => sound.tune('64 60:2', { bpm: 200, voice: 'wood', vol: 0.18 })]],
      play(t) {
        const joy = hold(t, 2.1, 2.3, 5.8, 6.2), kick = part(t, 1.5, 2.1), wet = hold(t, 6.3, 6.6, 9.6, 10.2)
        fans.forEach((g, i) => (g.position.y = 0.2 + i * 0.1 + 0.09 * joy * Math.abs(Math.sin(t * 9 + i * 1.1))))
        ball.position.set(kick < 1 ? lerp(-0.02, 0.84, kick) : 0.84, 0.12 + 0.12 * hop(kick, 0, 1), kick < 1 ? lerp(-0.18, 0.09, kick) : 0.09); if (t < 1.5) ball.position.set(lerp(-0.3, -0.02, part(t, 0.5, 1.4)), 0.12, lerp(0.14, -0.18, part(t, 0.5, 1.4))); if (t > 10) ball.position.lerp(from.set(-0.3, 0.12, 0.14), part(t, 10, 10.8))
        team.forEach(({ x, z, p }, i) => { const run = hold(t, 0.3, 0.6, 1.8, 2.1); p.g.position.set(x + 0.1 * run * Math.sin(t * 3 + i), 0.07 + 0.14 * joy * Math.abs(Math.sin(t * 8 + i)), z); p.g.rotation.y = lerp(Math.PI / 2, 0.1, ramp(t, 2.2, 2.6) * (1 - ramp(t, 10, 10.6))); p.walk(t * 12, run * 0.8); p.armL.rotation.z = -2.7 * joy - 1.1 * wet; p.armR.rotation.z = 2.7 * joy + 1.1 * wet; p.head.rotation.x = 0.4 * wet })
        keeper.g.position.z = -0.16 * hop(t, 1.7, 2.6); keeper.g.rotation.z = 0.9 * hop(t, 1.7, 2.6); keeper.head.rotation.x = 0.5 * hold(t, 2.6, 2.9, 9.8, 10.2)
        const s = pop(part(t, 2.1, 2.5)) * (1 - ramp(t, 8.8, 9.2)), m = pop(part(t, 3.2, 3.5)) * (1 - ramp(t, 8.8, 9.2))
        shout.visible = s > 0.02; shout.scale.setScalar(Math.max(0.01, s)); shout.rotation.z = 0.1 * boing(t, 2.2, 16, 2); means.visible = m > 0.02; means.scale.setScalar(Math.max(0.01, m))
        // It was only a goal. But somebody has to check.
        const come = ramp(t, 3.7, 5.2) - ramp(t, 9.3, 10.6); engine.visible = come > 0.01; engine.position.set(lerp(-2.3, 0.55, ramp(t, 3.7, 5.2)) + 1.8 * ramp(t, 9.3, 10.6), 0.02, 1.12); engine.scale.setScalar(Math.max(0.01, Math.min(1, come * 4)))
        chiefs.forEach((p, i) => { const k = pop(part(t, 5.3 + i * 0.15, 5.6 + i * 0.15)) * (1 - ramp(t, 9, 9.3)); p.g.visible = k > 0.02; p.g.scale.setScalar(Math.max(0.01, 0.95 * k)); p.armR.rotation.x = -1.7 * hold(t, 5.6, 5.9, 8, 8.4); p.armL.rotation.z = -0.8 * hold(t, 8.3, 8.6, 9, 9.3) })
      },
      focus: 0.16, look: [0, 1, 0],
    })

    // ---------- the wooden houses: somebody saw smoke ----------
    // Skansen, on a terrace above the roofs, with its pond for putting out fires.
    const rise = (u: number, v: number) => ground(...hood.to(u, v)), level = rise(0, 0.5) + 0.2, sx = 0.5, sz = -0.8, sy = Math.max(level, rise(sx, sz + 0.4) - 0.1), alarm = kit.live(hood.g)
    kit.box(alarm, '#a39d90', 5, 2, 2.2, 0, level - 2.05, 0.5)
    for (let i = 0; i < 6; i++) { const [x, z] = hood.to(-2.6 + i * 0.98, 2.15 + 0.12 * (i % 2)); if (!rail(x, z)) kit.house(root, wood[(i * 2 + 1) % 6], x, z, { w: 0.62, d: 0.66, h: 0.5, y: foot(x, z), roof: i % 2 ? '#a85a42' : '#5b5560', turn: FACE + 0.1 * (i % 3) }) }; kit.box(alarm, '#8fb56c', 5.1, 0.06, 2.3, 0, level - 0.06, 0.5)
    kit.disk(alarm, '#8f8a7e', 0.62, 0.1, 1.75, level, 0.7); kit.disk(alarm, kit.water('#3f86a3', '#a4dbe2'), 0.52, 0.03, 1.75, level + 0.09, 0.7)
    kit.box(alarm, '#9a958c', 1.4, 0.7, 1.2, sx, sy - 0.62, sz); kit.house(alarm, '#fdf8ec', sx, sz, { w: 1.1, d: 0.9, h: 0.75, y: sy, roof: '#5b5560', chimney: false })
    kit.box(alarm, '#fdf8ec', 0.56, 1.45, 0.56, sx - 0.4, sy, sz + 0.2); for (const y of [0.5, 0.95]) kit.box(alarm, kit.window, 0.18, 0.22, 0.58, sx - 0.4, sy + y, sz + 0.2)
    kit.box(alarm, '#e8e0cc', 0.74, 0.07, 0.74, sx - 0.4, sy + 1.43, sz + 0.2)
    for (const a of [-0.3, 0.3]) for (const b of [-0.3, 0.3]) kit.rod(alarm, '#fdf8ec', [sx - 0.4 + a, sy + 1.45, sz + 0.2 + b], [sx - 0.4 + a, sy + 2.25, sz + 0.2 + b], 0.03)
    const cap = kit.cone(alarm, '#5b5560', 0.6, 0.45, sx - 0.4, sy + 2.22, sz + 0.2, 4); cap.rotation.y = Math.PI / 4
    const guard = kit.person(alarm, sx - 0.4, sy + 1.5, sz + 0.24, { coat: '#23407c', hat: '#23407c', size: 1.25 }), gong = kit.live(alarm, sx - 0.14, sy + 2.2, sz + 0.44); kit.lathe(gong, '#e2b04a', [[0, 0], [0.05, -0.02], [0.07, -0.13], [0.12, -0.2]])
    const hx = -1.75, hz = 0.2; kit.house(alarm, '#fdf8ec', hx, hz, { w: 0.95, d: 0.85, h: 0.75, y: level, roof: '#a85a42', chimney: false }); kit.box(alarm, '#9c5a48', 0.17, 0.6, 0.17, hx + 0.24, level + 0.85, hz)
    const flue = new T.Vector3(hx + 0.24, level + 1.5, hz), smoke = Array.from({ length: 7 }, (_, i) => { const g = kit.live(alarm); kit.ball(g, i % 2 ? '#6f6a70' : '#8a858b', 0.2); return g })
    const line2 = [[0.95, 1.05, '#e9b23b'], [0.35, 1.15, '#c8553d'], [-0.25, 1.2, '#5b9a63'], [-0.85, 1.2, '#8a5a9e']].map(([x, z, c], i) => { const p = kit.person(alarm, x as number, level, z as number, { coat: c as string, trousers: '#dfe9f2', size: 1.45, turn: -0.35 }); if (i % 2) { kit.cone(p.head, '#dfe9f2', 0.09, 0.2, 0, 0.1, -0.02); kit.ball(p.head, '#e8394a', 0.028, 0, 0.31, -0.02) } return p })
    const pails = [0, 1, 2].map(() => { const g = kit.live(alarm); kit.disk(g, '#8a5a3a', 0.09, 0.16, 0, 0, 0, 0.12, 12); kit.disk(g, '#8fd0e6', 0.105, 0.02, 0, 0.15, 0); return g })
    const cook = kit.person(alarm, hx - 0.2, level, hz + 0.75, { coat: '#f3ead6', trousers: '#3a4660', hair: '#e0b04a', size: 1.6, turn: -0.1 }), waffle = kit.live(cook.armR, 0.03, -0.2, 0.05)
    { const w = kit.disk(waffle, '#2b2420', 0.15, 0.03, 0, 0, 0, 0.15, 5); w.rotation.x = Math.PI / 2; for (const k of [-0.06, 0, 0.06]) { kit.box(waffle, '#54463c', 0.012, 0.22, 0.045, k, -0.11, 0.015); kit.box(waffle, '#54463c', 0.22, 0.012, 0.045, 0, k, 0.015) } }
    const throws = [3.3, 4, 4.7]
    act('woodhouses', alarm, {
      seconds: 9.5,
      cues: [...[0.9, 1.2, 1.5, 1.8, 2.1].map((s): [number, () => void] => [s, () => sound.note(81, { vol: 0.16 })]), ...throws.map((s): [number, () => void] => [s + 0.35, () => { sound.hiss({ from: 1800, to: 400, dur: 0.5, vol: 0.2 }); sparks.burst(hood.world(flue.x, flue.y, flue.z), { n: 34, colors: ['#ffffff', '#a9ddec', '#8fd0e6'], up: 1.6 }) }]), [5.7, () => sound.glide(320, 220, { dur: 0.4, type: 'triangle', vol: 0.1 })], [6.6, () => sound.tune('60:.5 r:.5 72:.5 76:.5 79', { bpm: 260, voice: 'wood', vol: 0.18 })]],
      play(t) {
        const out = 1 - ramp(t, 8.7, 9.2), burn = hold(t, 0.1, 0.6, 5, 5.5)
        smoke.forEach((g, i) => { const f = (t * 0.55 + i / 7) % 1; g.visible = burn > 0.02; g.position.set(flue.x + 0.35 * f * f + 0.06 * Math.sin(t * 3 + i), flue.y + f * 1.7, flue.z); g.scale.setScalar(Math.max(0.01, burn * (0.5 + 1.3 * f) * (1 - f ** 4))) })
        const ring = hold(t, 0.8, 0.9, 2.3, 2.5); gong.rotation.z = 0.7 * Math.sin(t * 20) * ring; guard.armR.rotation.x = -2.6 * ring; guard.armL.rotation.z = -2.4 * ring + 0.4 * ring * Math.sin(t * 15); guard.head.rotation.x = 0.3 * ring
        line2.forEach((p, i) => { const k = pop(part(t, 1.4 + i * 0.15, 1.8 + i * 0.15)) * out, cheer = hold(t, 6.7, 7, 8.4, 8.6); p.g.visible = k > 0.02; p.g.scale.setScalar(Math.max(0.01, 1.45 * k)); p.g.position.y = level + 0.12 * Math.abs(Math.sin(t * 8 + i)) * cheer; p.g.rotation.y = -0.35 + 0.35 * Math.sin(t * 9 + i) * (t < 5 ? 1 : 0) - 0.3 * hold(t, 5.4, 5.7, 8.4, 8.7); p.armL.rotation.x = p.armR.rotation.x = t < 5 ? -1.2 : -2.6 * cheer })
        pails.forEach((g, i) => {
          const end = throws[i], k = part(t, end - 1.3, end), n = Math.min(2.999, k * 3), j = Math.floor(n), f = smooth(n % 1), a = line2[j].g.position, b = line2[j + 1].g.position, fly = part(t, end, end + 0.35)
          g.visible = k > 0 && fly < 1
          g.position.set(lerp(a.x, b.x, f), level + 0.42 + 0.15 * hop(f, 0, 1), lerp(a.z, b.z, f) + 0.25)
          if (fly > 0) { g.position.lerp(flue, fly); g.position.y += 0.5 * hop(fly, 0, 1) } g.rotation.z = fly * 3
        })
        // Not a fire. A waffle.
        const c = pop(part(t, 5.4, 5.8)) * out; cook.g.visible = c > 0.02; cook.g.scale.setScalar(Math.max(0.01, 1.6 * c)); cook.armR.rotation.x = -1.9 * ramp(t, 5.7, 6.1); waffle.rotation.x = 1.9 * ramp(t, 5.7, 6.1) - 0.2; cook.armL.rotation.z = -0.9 * ramp(t, 6.2, 6.5); cook.head.rotation.z = 0.25 * ramp(t, 6.2, 6.5)
      },
      focus: 0.21, look: [-0.3, level + 2.8, 0.6],
    })
  },
})
