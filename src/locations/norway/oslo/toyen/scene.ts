import * as T from 'three'
import { defineScene } from '@/core/types'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { map } from '@/engine/geo'
import { outskirts } from '@/engine/outskirts'
import type { P2, P3 } from '@/engine/kit'
import { landmarks } from '../landmarks'
import place from './location'
import { streets } from './street'

export default defineScene(place, {
  view: { yaw: 14, pitch: 37, distance: 53, target: [-0.5, 0, 1], portrait: { yaw: 14, pitch: 47, distance: 55, target: [0, 0, -1] } },
  sky: { day: ['#5aa9d6', '#e6f4e4'] },
  build({ kit, root, sound, sparks, secret, act, every, beyond }) {
    const R = 16.8, white = '#fbf8ee', stone = '#cfc6b3', gravel = '#ead9b8', tiny = 0.001
    const show = (o: T.Object3D, k: number) => { o.visible = k > 0.01; o.scale.setScalar(Math.max(tiny, k)) }
    const at = (o: T.Object3D, x: number, y: number, z: number) => o.localToWorld(new T.Vector3(x, y, z))
    const face = (dx: number, dz: number) => Math.atan2(dx, dz)
    // Two cheaper balls, for the hundreds of petals and leaves.
    const few = new T.SphereGeometry(1, 10, 7), fewer = new T.SphereGeometry(1, 6, 4)
    const soft = (p: T.Object3D, c: string | T.Material, r: number, x = 0, y = 0, z = 0, ry = r, rz = r, g: T.BufferGeometry = few) => { const m = kit.mesh(p, g, c, x, y, z); m.scale.set(r, ry, rz); return m }
    const skins = ['#f0c09a', '#8a5a3c', '#c98d62', '#5e3b28', '#e8b48c'], hairs = ['#2b2024', '#6d4630', '#e0b04a', '#1f1a22']

    // ---------- the map ----------
    // The botanical garden is the middle and gets the most room; Tøyen torg, the baths and Kampen are squeezed towards it.
    const real = map({ center: [59.9186, 10.772], perKm: 46, near: 0.14, far: 0.5 })
    /** Where a real place stands. `dx`, `dz`: a nudge, because a house here is wider than a house there. */
    const spot = (lat: number, lon: number, dx = 0, dz = 0): P2 => { const [x, z] = real(lat, lon), d = Math.hypot(x, z), k = d > 13 ? (13 + (d - 13) * 0.35) / d : 1; return [x * k - 2.2 + dx, z * k - 3.4 + dz] }
    /** Turns a front that faces +z to a compass bearing: 180 is south, 90 is east. */
    const facing = (bearing: number) => ((180 - bearing) * Math.PI) / 180
    const palmAt = spot(59.91776, 10.77138), lilyAt = spot(59.9175, 10.77148, 2.2, 2.6), museumAt = spot(59.91984, 10.77232, 0.2, -1.3), beastsAt: P2 = [museumAt[0] - 0.3, museumAt[1] + 2.65]
    const grannyAt = spot(59.91907, 10.77133), climateAt = spot(59.91951, 10.77289, 2.8, 0.6), shipAt = spot(59.91753, 10.76699), rocksAt = spot(59.91708, 10.76839, 0.7, 1.3)
    const munchAt = spot(59.91697, 10.7744, 0.6, 0), libraryAt = spot(59.91445, 10.77465), metroAt = spot(59.91523, 10.77519, 0.3, 0), bathAt = spot(59.91944, 10.7789, 2, 1), stageAt = spot(59.9203, 10.7765, 1.5, 0)
    const pitchAt = spot(59.91626, 10.7781, 0.6, -0.6), kampenAt = spot(59.9125, 10.781, 0.4, 1), farmAt = spot(59.9131, 10.78555, 0.8, 0)

    // ---------- the ground ----------
    kit.island(root, { r: 21.8, top: '#a9c98a' })
    // The garden behind its fence, a wedge between Sars' gate and Jens Bjelkes' gate.
    kit.area(root, '#93c56b', [[-6, -15.7], [-3.4, -16.9], [1, -17.2], [5.2, -16.2], [4.85, -9], [4.9, -4], [5.6, 1], [6.1, 5.1], [3.4, 5.6], [1.6, 6.3], [-2.4, 8.4], [-5.8, 9.2], [-9, 7.4], [-12.4, 4.6], [-15.7, 0.5], [-14.9, -1.4], [-10.2, -9]], { h: 0.02, rim: R - 0.05 })
    // Tøyen park, over on the other side of Finnmarkgata.
    kit.area(root, '#86bd62', [[5.2, -16.2], [9.4, -14.8], [13.4, -11], [16.9, -6.5], [14, -5.6], [14.2, 0], [12.8, 4.2], [9.6, 6.4], [6.1, 7], [6.2, 5], [5.6, 1], [4.9, -4], [4.85, -9]], { h: 0.02, rim: R - 0.05 })
    const narr = kit.hill(root, 11.2, -12, 3.6, 1.35, { rim: R - 0.05, colors: ['#86bd62', '#7fb55e'], seed: 3, rough: 0.05 })
    const street = '#b9b3a8', pavement = '#d8cdb8', enerAt: P2 = [-6.9, 13]
    const st = streets(kit, root, { rim: R, keep: [[2.5, 9.2, 2], [3.4, 13.2, 1.3], [...enerAt, 2], [8.1, 10.7, 2.3], [10.4, 12.1, 1], [12.6, 7.4, 2.5], [...bathAt, 2.3], [...stageAt, 2], [stageAt[0] + 0.2, stageAt[1] + 2.2, 1.7], [...pitchAt, 1.8], [8.7, -5.6, 1], [...munchAt, 1.9]] })
    const [sars, jens, toyengata, hagegata, finnmark, okern, kampenRoad] = ([
      [[[-5.6, -16.4], [-10.2, -9], [-14.9, -1.4], [-16.9, 2.4]], 0.6], // Sars' gate, and Herslebs gate from the corner
      [[[-15.9, 0.5], [-12.4, 4.6], [-9, 7.4], [-6.3, 9.5], [-3.2, 12.2], [0.6, 14.4], [4.95, 15.2]], 0.6], // Jens Bjelkes' gate
      [[[1.6, 6.3], [-2.4, 8.4], [-6.3, 9.5], [-12.1, 12.3]], 0.6], // Tøyengata
      [[[-2.4, 8.4], [0, 10.2], [1.05, 12.2], [1.2, 14.55]], 0.55], // Hagegata: round the square and not across it, or there would be no square
      [[[5.3, -16.6], [4.85, -9], [4.9, -4], [5.6, 1], [6.3, 5.5], [5.6, 9], [4.9, 12.5], [5.05, 16.6]], 0.7], // Finnmarkgata and Kjølberggata
      [[[6.1, 7], [9.6, 6.4], [12.8, 4.2], [14.2, 0], [14, -5.6], [15.6, -6], [17.1, -6.5]], 0.5], // Økernveien
      [[[5.2, 12.6], [6.9, 13.15], [8.4, 13.05], [9.8, 13.1], [11.2, 13.1]], 0.36], // Kampengata
    ] as [P2[], number][]).map(([pts, w], i) => { kit.path(root, pavement, pts, w + 0.5, { y: 0.024 + i * 0.0007 }); kit.path(root, street, pts, w, { y: 0.032 + i * 0.0007 }); return st.road(pts, w) })
    // The closed end of Tøyengata, past the museum: on foot only.
    kit.path(root, pavement, [[1.5, 6.35], [3.4, 5.55], [5.9, 5.2]], 0.5, { y: 0.023 })
    // ---------- the city around ----------
    /** A street of ours runs on out there: from its very end, in the same direction. */
    const on = ({ c }: { c: T.CatmullRomCurve3 }, end: 0 | 1, ...rest: P2[]): P2[] => { const p = c.getPointAt(end), d = c.getTangentAt(end), k = end ? 0.8 : -0.8; return [[p.x, p.z], [p.x + d.x * k, p.z + d.z * k], ...rest] }
    // Down Tøyengata is Grønland, and past Sars' gate is Grünerløkka. East of here is more of Oslo, but no page yet.
    beyond(outskirts(kit, root, {
      from: R, to: 21.8, turn: -0.5, height: narr,
      own: (x, z) => (x > 5.2 && z < -6.4 ? '#86bd62' : x > -5.7 && z < -12 ? '#93c56b' : '#a9c98a'),
      next: { grunerlokka: [262, 12], gronland: [172, 262] },
      roads: [
        { line: on(sars, 0, [-2, -19], [4.6, -19.6]), width: 0.6 }, { line: on(sars, 1, [-19, 5.6], [-21.6, 8.2]), width: 0.6 }, // to Carl Berner, and down to Grønland
        { line: on(toyengata, 1, [-15, 13.7], [-18, 14.6]), width: 0.6 }, { line: [[-14.2, 13.4], [-10.8, 15.7], [-5.6, 17.9], [0, 18.8], [4.9, 18.6]], width: 0.5 }, // Åkebergveien
        { line: on(finnmark, 0, [5, -19], [3.8, -22.5]), width: 0.7 }, { line: on(finnmark, 1, [4.9, 18.6], [3.4, 22.5]), width: 0.7 }, { line: on(okern, 1, [19.4, -7.7], [22.2, -9.4]), width: 0.5 }, { line: on(kampenRoad, 1, [14.6, 13], [18.2, 11.4]), width: 0.36 },
      ],
      green: [[12.6, -14.2, 3], [18.4, -1, 1.8], [-14.6, -12.4, 2.2]],
      keep: [[-14.6, -12.4, 1.4], [-18.8, -3.4, 1.4], [-7.6, 18.2, 1.3], [-14.6, 10.4, 1], [18.4, 6.4, 1.5]],
    }))
    { const { church, silo, plaza } = landmarks(kit, root); church(-14.6, -12.6, 0.7); silo(-19, -3.2, 1.4); plaza(-7.6, 18.6, 0.3); church(18.4, 6.2, -0.6) }

    // The city proper: Grønland and Sofienberg in the west, Tøyengata with its fruit shops, Kampen's brick edge in the east.
    const gap = 0.5 // room to walk between the kerb and the fruit
    st.row(jens, 1, { from: 0.03, to: 0.98, shops: 0.35, gap }); st.row(jens, -1, { from: 0.55, shops: 0.5, gap }); st.row(toyengata, -1, { from: 0.32, shops: 0.95, gap }); st.row(toyengata, 1, { from: 0.62, shops: 0.95, gap })
    st.row(sars, 1, { shops: 0.35, gap }); st.row(hagegata, 1, { from: 0.2, gap }); st.row(hagegata, -1, { from: 0.8, gap }); st.row(finnmark, 1, { from: 0.72, gap }); st.row(finnmark, -1, { from: 0.7, to: 0.86, gap })
    kit.area(root, '#d3c9b8', [[2.6, 8], [4.7, 7.4], [5, 9.4], [4.2, 11.9], [2.4, 11.8], [0.6, 10], [0.7, 8.6]], { h: 0.045 })
    for (const [pts, w] of [
      [[[-12.75, 3.8], [-12.1, 3.4], [-10.6, 2.6], [-9.4, 2.35], [-7, 2.9], [-4.2, 2.85], [-0.9, 2.4], [0.2, 2.2]], 0.5],
      [[[1, 6.15], [0.15, 2.2], [-0.2, -0.6], [0.35, -3.4], [0.3, -6], [0, -7.95]], 0.6],
      [[[-0.2, -0.9], [-3.6, -1.6], [-6, -2.2], [-8.8, -2.2], [-11, -1.5], [-13, -1.7], [-14.25, -1.85]], 0.45],
      [[[-6, -2.2], [-6.5, -5.5], [-6.4, -8.4], [-3.1, -8.5]], 0.45],
      [[[-7, 2.9], [-6.4, 5], [-3.6, 6], [0.4, 5.8]], 0.4],
      [[[5.4, -4.8], [8, -3.4], [9.8, -0.6], [9.5, 1.1], [8.6, 2.1], [7.25, 2.7], [6.8, 4], [6.55, 4.45]], 0.45], [[[9.75, -0.8], [11.6, -1.7], [13.75, -1.4]], 0.4], [[[8.6, -2.9], [9.9, -4.2], [10.1, -6.4], [10, -8], [9.3, -8.8]], 0.36],
    ] as [P2[], number][]) kit.path(root, gravel, pts, w, { y: 0.045 })

    // The systematic garden: long beds, every one another family of plants.
    const petals = ['#f2577d', '#ffc93c', '#8f5fd0', '#ff8a3d', '#ffffff', '#e23b4e', '#5a86e8', '#ff9fc4']
    const plant = (p: T.Object3D, x: number, y: number, z: number, c: string, h = 0.22) => { kit.box(p, '#4c8f45', 0.024, h, 0.024, x, y, z); soft(p, c, 0.068, x, y + h, z, 0.05, 0.068, fewer) }
    const bed = (x: number, z: number, w: number, d: number, seed: number) => {
      kit.box(root, '#7a5a42', w, 0.07, d, x, 0.02, z); kit.box(root, '#5fa04e', w - 0.08, 0.12, d - 0.08, x, 0.02, z)
      const n = Math.round(w / 0.17)
      for (let i = 0; i < n; i++) for (const s of [-1, 1]) plant(root, x - w / 2 + ((i + 0.5) / n) * w, 0.1, z + s * d * 0.2, petals[(seed + Math.floor(i / 3)) % 8], 0.12 + 0.12 * dice(i + seed, s))
    }
    ;[[-0.98, -4.3, 1.75, 0.38, 0], [1.7, -4.3, 1.75, 0.38, 2], [-0.98, -3.4, 1.75, 0.38, 5], [1.7, -3.4, 1.75, 0.38, 3], [-0.98, -2.5, 1.75, 0.38, 6], [1.7, -2.5, 1.75, 0.38, 1]].forEach(([x, z, w, d, s]) => bed(x, z, w, d, s))

    // The arboretum: no two trees the same colour.
    const greens = ['#5f9f4c', '#7db85a', '#4a8a4e', '#9cc75a', '#8f3b46', '#6aa850', '#f3a6bf', '#e0a63c']
    const tree = (p: T.Object3D, x: number, z: number, h: number, y: number, c: string) => { const g = kit.group(p, x, y, z); g.scale.setScalar(h); g.rotation.y = dice(x, z) * TAU; kit.disk(g, '#7a5a42', 0.055, 0.45, 0, 0, 0, 0.04, 6); for (const [u, v, w, q] of [[0, 0.68, 0, 0.31], [0.19, 0.55, 0.06, 0.2], [-0.16, 0.58, -0.08, 0.19]]) soft(g, c, q, u, v, w) }
    const wood = (p: T.Object3D, x: number, z: number, h: number, y = 0) => dice(x, z) > 0.8 ? kit.spruce(p, x, z, h * 1.25, y) : tree(p, x, z, h, y, greens[Math.floor(dice(z, x) * 8)])
    for (const [x, z, h] of [
      // the arboretum, west and south in the garden
      [-9.4, -6.2, 1.5], [-8, -5.2, 1.3], [-10.6, -4.2, 1.6], [-8.6, -4, 1.2], [-12, -2.6, 1.4], [-7.8, -8.6, 1.5], [-7.2, -10.4, 1.3], [-6.6, -12.6, 1.4], [-2.9, -13.2, 1.3], [1.2, -12.6, 1.4], [2.7, -11.4, 1.2],
      [-5.2, 6.4, 1.2], [-4.3, 5, 1.1], [-2.6, 6.8, 1.1], [-10.4, 4, 1.2], [2.6, -0.4, 1.1], [3.5, -2, 1.2],
      // the parks
      [6.95, -2.3, 1.3], [7.2, 1, 1.2], [10.4, 0.7, 1.3], [12.6, 2.3, 1.2], [9.3, -12.4, 1.2], [10.2, -13.2, 1.4], [13.6, -9.8, 1.1], [14.4, -7.6, 1.2], [7, -12.6, 1.3], [7.6, -13.7, 1.2], [8.6, -13.5, 1.3], [12.9, -0.4, 1.2], [11.4, 3.6, 1.2], [12.4, 3.2, 1.1], [7.5, 6.1, 1.1], [6.7, -6.4, 1.2], [10.15, 2.55, 1.1], [8.8, 7.6, 1], [10.2, 7.7, 1],
      // street trees
      [15.2, 2.2, 1.1], [15, -3.2, 1.1], [15.3, -0.6, 1], [11.6, 5.7, 1], [13.2, 5.2, 1],
    ]) if (Math.hypot(x, z) < R - 0.3) wood(root, x, z, h, narr(x, z) - 0.02)
    // Lime trees along Finnmarkgata, on the side of the park.
    for (let i = 0; i < 13; i++) { const k = 0.055 + i * 0.042, v = finnmark.c.getPointAt(k); if (Math.abs(v.z + 4.7) > 0.55) tree(root, v.x + 0.78, v.z, 0.95, 0, greens[i % 3]) }
    kit.forest(root, -8, 12, 8, 40, { kind: (p, x, z, h, y) => tree(p, x, z, h, y, greens[Math.floor(dice(z, x) * 4)]), size: 0.85, seed: 6, skip: (x, z) => z < 8 || st.taken(x, z, 0.6) }); kit.forest(root, 4, 14, 6, 26, { kind: (p, x, z, h, y) => tree(p, x, z, h, y, greens[Math.floor(dice(z, x) * 4)]), size: 0.85, seed: 8, skip: (x, z) => z < 12 || st.taken(x, z) })
    for (const [x, z] of [[-6.2, 3.5], [0.75, 0.9], [-0.55, -1.6], [-6.9, -4.2], [-5.4, 5.9], [2, 8.1], [4.5, 10.8], [8.35, -2.1]]) kit.lamp(root, x, z)

    // Shrubs in flower, and wild flowers where nobody mows.
    for (const [x, z, c, d] of [[-6.3, 4.1, 3, 0], [-3.4, 4.9, 0, 2], [-9.6, -1, 7, 4], [-7.4, -3.4, 2, 1], [-10.6, -6, 1, 0], [-11.6, 2.5, 5, 7], [-3.4, -0.9, 7, 0]] as const) for (const [u, v, r] of [[0, 0, 0.32], [0.33, 0.12, 0.25], [-0.3, 0.14, 0.23]] as const) { soft(root, '#4a8a4e', r, x + u, r * 0.65, z + v, r * 0.85); for (let i = 0; i < 9; i++) { const a = i * 2.4, k = r * (0.35 + 0.07 * i); soft(root, petals[i % 4 ? c : d], 0.075, x + u + Math.cos(a) * k, r * 0.65 + r * 0.85 * Math.sqrt(Math.max(0, 1 - (k / r) ** 2)), z + v + Math.sin(a) * k, 0.06, 0.075, fewer) } }
    for (const [x, z, r, c] of [[-7.2, 4.4, 0.6, 2], [-3.9, 6.6, 0.55, 1], [-9.6, -2.9, 0.6, 5], [-7.7, -6.6, 0.55, 4], [8, -0.6, 0.6, 1], [-1.9, 0.0, 0.0, 4]] as const) for (let i = 0; i < 16 && r; i++) { const a = i * 2.4, k = r * Math.sqrt(i / 16); plant(root, x + Math.cos(a) * k * 1.4, 0, z + Math.sin(a) * k, petals[(c + (i % 3 ? 0 : 3)) % 8], 0.16 + 0.12 * dice(i, x)) }

    // ---------- glass ----------
    const pane = kit.glow('#ffd070', '#bfe9e2', 1.5); pane.transparent = true; pane.opacity = 0.34; pane.depthWrite = false
    const box = (p: T.Object3D, x: number, y: number, z: number, w: number, h: number, d: number, step = 0.36) => {
      kit.box(p, pane, w, h, d, x, y, z)
      const nx = Math.round(w / step), nz = Math.round(d / step)
      for (let i = 0; i <= nx; i++) for (const s of [-1, 1]) kit.box(p, white, 0.045, h, 0.045, x - w / 2 + (i / nx) * w, y, z + (s * d) / 2)
      for (let i = 1; i < nz; i++) for (const s of [-1, 1]) kit.box(p, white, 0.045, h, 0.045, x + (s * w) / 2, y, z - d / 2 + (i / nz) * d)
      for (const k of [0, 0.5, 1]) { const t = k === 1 ? 0.08 : 0.04; for (const s of [-1, 1]) { kit.box(p, white, w + 0.05, t, t, x, y + k * h - t / 2, z + (s * d) / 2); kit.box(p, white, t, t, d + 0.05, x + (s * w) / 2, y + k * h - t / 2, z) } }
    }
    /** One sloping side of a glass roof, hinged at the eaves: x runs along, z goes inwards. */
    const slope = (p: T.Object3D, w: number, len: number, step = 0.36) => { kit.box(p, pane, w, 0.02, len, 0, 0, len / 2); const n = Math.round(w / step); for (let i = 0; i <= n; i++) kit.box(p, white, 0.04, 0.045, len, -w / 2 + (i / n) * w, -0.01, len / 2); for (const z of [0, len]) kit.box(p, white, w + 0.05, 0.055, 0.055, 0, -0.015, z) }
    /** Palm leaves around a point. */
    const fronds = (p: T.Object3D, n: number, len: number, y = 0, colors = ['#4f9a4a', '#6fb552']) => { for (let i = 0; i < n; i++) { const g = kit.group(p, 0, y, 0), c = colors[i % colors.length]; g.rotation.y = (i / n) * TAU; soft(g, c, len * 0.34, len * 0.27, len * 0.12, 0, len * 0.045, len * 0.12).rotation.z = 0.42; soft(g, c, len * 0.32, len * 0.74, len * 0.08, 0, len * 0.04, len * 0.1).rotation.z = -0.62 } }

    // ---------- the Palm House ----------
    const house = kit.live(root, palmAt[0], 0, palmAt[1]); house.scale.setScalar(0.95); house.rotation.y = facing(168)
    kit.box(house, stone, 6.5, 0.16, 2.1); kit.box(house, '#ded5c2', 6.3, 0.22, 1.85)
    for (const s of [-1, 1]) {
      box(house, s * 2.02, 0.22, 0, 2, 1.15, 1.55)
      for (const f of [-1, 1]) { const r = kit.group(house, s * 2.02, 1.37, f * 0.78); if (f > 0) r.rotation.y = Math.PI; const q = kit.group(r); q.rotation.x = -0.62; slope(q, 2, 0.95) }
      kit.box(house, white, 2.05, 0.08, 0.1, s * 2.02, 1.9, 0)
      for (const e of [-1, 1]) kit.cut(house, pane, [[-0.76, 0], [0.76, 0], [0, 0.54]], 0.02, s * 2.02 + e, 1.38, 0).rotation.y = Math.PI / 2
    }
    // Left the desert, right the oranges.
    for (const [x, z, h] of [[-2.7, 0.35, 0.7], [-2.2, 0.1, 0.95], [-1.6, 0.4, 0.6]]) { kit.disk(house, '#5e9e63', 0.1, h, x, 0.22, z, 0.1, 9); kit.ball(house, '#5e9e63', 0.1, x, 0.22 + h, z); for (const s of [-1, 1]) kit.tube(house, '#5e9e63', [[x, 0.22 + h * 0.4, z], [x + s * 0.2, 0.25 + h * 0.45, z], [x + s * 0.22, 0.25 + h * 0.75, z]], 0.055); kit.ball(house, '#ff6fa0', 0.05, x, 0.33 + h, z) }
    for (const [x, z] of [[1.4, 0.35], [2, 0.1], [2.65, 0.35]]) { kit.rod(house, '#7a5a42', [x, 0.22, z], [x, 0.6, z], 0.04); kit.ball(house, '#3f8a45', 0.3, x, 0.85, z, 0.32); for (let i = 0; i < 7; i++) kit.ball(house, '#ff9a2e', 0.06, x + 0.26 * Math.cos(i * 2.1), 0.8 + 0.2 * Math.sin(i * 3.3), z + 0.25 * Math.abs(Math.sin(i * 2.1))) }
    box(house, 0, 0.22, 0, 1.9, 1.75, 1.9, 0.38)
    kit.box(house, white, 0.62, 0.95, 0.1, 0, 0.22, 0.95); kit.box(house, '#7fb8a8', 0.46, 0.84, 0.13, 0, 0.22, 0.95); kit.box(house, white, 0.03, 0.84, 0.15, 0, 0.22, 0.95); kit.box(house, stone, 0.9, 0.1, 0.4, 0, 0, 1.2)
    const dome = kit.live(house, 0, 1.97, 0), curve: [number, number][] = [[1.2, 0], [1.2, 0.2], [1.08, 0.55], [0.82, 0.9], [0.45, 1.16], [0.26, 1.24]]
    kit.box(dome, white, 2.06, 0.1, 2.06); kit.lathe(dome, pane, curve, 0, 0.1, 0, 16)
    for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; const v = curve.map(([r, y]): P3 => [Math.sin(a) * r, y + 0.1, Math.cos(a) * r]); v.slice(1).forEach((q, k) => kit.rod(dome, white, v[k], q, 0.024)) }
    for (const [r, y] of [[1.2, 0.12], [1.08, 0.65], [0.82, 1]]) kit.ring(dome, white, r, 0.025, 0, y, 0).rotation.x = Math.PI / 2
    kit.disk(dome, white, 0.28, 0.05, 0, 1.32, 0); kit.disk(dome, pane, 0.2, 0.22, 0, 1.37, 0); kit.cone(dome, white, 0.27, 0.24, 0, 1.59, 0); kit.ball(dome, '#e2b04a', 0.06, 0, 1.87, 0)
    kit.halo(house, '#ffce73', 6.5, 0, 1.7, 0.6, { strength: 0.6 }); for (const s of [-1, 1]) kit.halo(house, '#ffce73', 3.6, s * 2, 0.9, 0.8, { strength: 0.5 })
    for (const [x, z, r, c] of [[-0.62, 0.55, 0.24, '#4f9a4a'], [0.62, 0.6, 0.26, '#6fb552'], [-0.6, -0.5, 0.3, '#3f8a45'], [0.65, -0.5, 0.28, '#4f9a4a'], [-2.75, -0.35, 0.3, '#7fae6a'], [-1.4, -0.4, 0.26, '#8fb56c'], [1.5, -0.4, 0.3, '#4f9a4a'], [2.6, -0.4, 0.32, '#3f8a45']] as const) { soft(house, c, r, x, 0.42, z, r * 1.25); for (let i = 0; i < 4; i++) soft(house, petals[(i + Math.round(x * 3 + 20)) % 8], 0.07, x + r * 0.8 * Math.cos(i * 1.7), 0.55 + 0.06 * i, z + r * 0.8 * Math.sin(i * 1.7 + 1), 0.06, 0.07, fewer) }
    // Smith's palm.
    const palm = kit.live(house, 0, 0.22, 0), trunk = kit.live(palm), crown = kit.live(palm, 0, 1.55, 0)
    kit.disk(trunk, '#96714c', 0.12, 1, 0, 0, 0, 0.09, 9); for (let i = 1; i < 8; i++) kit.disk(trunk, '#7a5838', 0.125 - i * 0.004, 0.025, 0, i / 8, 0, 0.12, 9)
    kit.ball(crown, '#7a5838', 0.13); fronds(crown, 9, 0.95, 0.06); fronds(crown, 6, 0.6, 0.12, ['#8ccb5e'])
    const jacks = [-1, 1].flatMap((x) => [-1, 1].map((z) => { const g = kit.live(house, x * 0.95, 1.97, z * 0.95); kit.disk(g, '#d8573c', 0.06, 1, 0, 0, 0, 0.06, 8); return g }))
    const smith = kit.person(house, -0.95, 0.02, 1.75, { coat: '#35563f', trousers: '#d9cba8', hair: '#a8733c', size: 1.35 })
    kit.disk(smith.head, '#3b332e', 0.14, 0.02, 0, 0.13, 0); kit.disk(smith.head, '#3b332e', 0.085, 0.15, 0, 0.14, 0)
    const crew = [-1, 1].map((s) => kit.person(house, s * 1.25, 1.62, 0.5, { coat: '#3f6ea8', hat: '#ffc93c', size: 1.15, turn: -s * 0.6 }))
    const years = ['1815', '1868', '2000'].map((y) => { const g = kit.live(house, 0, 0.35, 1.62); kit.sign(g, y, 0.5, 0, 0.18, 0, { bg: '#2f5a43', ink: '#fff3c8' }); for (const s of [-1, 1]) kit.rod(g, '#6b4a35', [s * 0.45, -0.32, -0.02], [s * 0.45, 0.2, -0.02], 0.03); return g })
    const seedling = kit.live(house, 0.95, 0.05, 1.7); kit.disk(seedling, '#c0633f', 0.12, 0.18, 0, 0, 0, 0.16); fronds(seedling, 5, 0.34, 0.2, ['#8ccb5e'])
    act('palmhouse', house, {
      seconds: 12,
      cues: [[0.4, () => sound.tune('67 71 74', { bpm: 260, voice: 'wood' })], [2, () => sound.glide(200, 500, { dur: 1.2, vol: 0.05 })], ...[3.6, 5.6].map((s): [number, () => void] => [s, () => { sound.note(40, { voice: 'wood', vol: 0.25 }); sound.glide(140, 320, { dur: 0.8, type: 'sawtooth', vol: 0.05 }) }]), [8, () => { sound.note(88, { voice: 'glass' }); sound.note(93, { voice: 'glass', delay: 0.08 }); sound.hiss({ from: 5000, to: 2500, dur: 0.4 }); sparks.burst(at(house, 0, 5, 0), { n: 40, colors: ['#dff6f4', '#ffffff', '#6fb552'], up: 2 }) }], [8.9, () => sound.note(36, { voice: 'wood', vol: 0.3 })], [10, () => sound.tune('72 76 79:2', { bpm: 260, voice: 'glass' })]],
      play(t) {
        const run = t > 0, old = 1 - ramp(t, 8.05, 8.6), h = run ? 0.12 + 0.75 * ramp(t, 1.2, 3) + 1.15 * ramp(t, 3.4, 5) + 1.65 * ramp(t, 5.4, 8) : 1.3
        const settled = ramp(t, 9.4, 10.6), tall = lerp(h, 1.3, run ? settled : 0)
        const lift = (0.7 * ramp(t, 3.5, 4.4) + 0.75 * ramp(t, 5.5, 6.6)) * (1 - ramp(t, 9.2, 10.2))
        dome.position.y = 1.97 + lift + 0.05 * boing(t, 8, 30, 5); dome.rotation.z = 0.05 * boing(t, 8, 22, 4)
        jacks.forEach((j) => { j.visible = lift > 0.01; j.scale.y = Math.max(tiny, lift) })
        const lean = run ? (1 - old) * (1 - settled) : 0, size = run ? 0.25 + 0.75 * part(tall, 0.1, 1.4) : 1
        const born = run ? pop(part(t, 0.9, 1.5)) : 1, back = run && t > 9.4 ? settled : 1
        palm.scale.setScalar(Math.max(tiny, born * back)); trunk.scale.set(0.5 + 0.5 * size, tall, 0.5 + 0.5 * size)
        crown.position.set(0, tall + 0.05, 0); crown.scale.setScalar(Math.max(tiny, size * (1 - 0.3 * lean))); crown.rotation.set(0.9 * lean, 0, 0.06 * Math.sin(t * 2)); crown.position.y -= 0.35 * lean; crown.position.z = 0.3 * lean
        show(smith.g, 1.35 * hold(t, 0.1, 0.3, 2.4, 2.8)); smith.g.rotation.y = 0.6; smith.armR.rotation.x = -1.5 * hold(t, 0.4, 0.8, 1.4, 1.8); smith.armL.rotation.x = -2.6 * hold(t, 1.6, 1.9, 2.2, 2.6)
        crew.forEach(({ g, armL, armR }, i) => { show(g, 1.15 * hold(t, 2.9, 3.3, 8.4, 9)); const w = hold(t, 3.4, 3.6, 6.6, 6.8), oh = hold(t, 7.9, 8.1, 8.6, 9); armL.rotation.set(-1.3 * w + 0.7 * w * Math.sin(t * 9), 0, -2.6 * oh); armR.rotation.set(-1.3 * w + 0.7 * w * Math.sin(t * 9), 0, 2.6 * oh); g.position.y = 1.55 + 0.04 * Math.abs(Math.sin(t * 9 + i)) * w })
        years.forEach((g, i) => show(g, pop(part(t, [0.3, 3, 7.4][i], [0.6, 3.3, 7.7][i])) * (1 - ramp(t, [2.7, 7.1, 9.6][i], [2.9, 7.3, 9.9][i]))))
        show(seedling, run ? 1.3 * pop(part(t, 10, 10.5)) * (1 - ramp(t, 11.6, 12)) : 0)
      },
      focus: 0.34, look: [0, 1.9, 0.3],
    })

    // ---------- the museum, Zelda and Zara ----------
    const museum = kit.group(root, museumAt[0], 0, museumAt[1]); museum.rotation.y = facing(270)
    kit.block(museum, '#c9a27c', 3.5, 1.7, 1.15, 0, 0, { floors: 3, roof: '#6d5a58', bays: 7 }); kit.box(museum, '#b9ad9a', 3.56, 0.3, 1.21)
    for (const s of [-1, 1]) { kit.box(museum, '#c9a27c', 0.7, 2, 1.3, s * 1.45, 0, 0); kit.cone(museum, '#6d5a58', 0.62, 0.6, s * 1.45, 2, 0, 4).rotation.y = Math.PI / 4; for (const y of [0.5, 1.05, 1.55]) kit.box(museum, kit.window, 0.22, 0.32, 0.05, s * 1.45, y, 0.645) }
    kit.box(museum, '#b9ad9a', 0.75, 1, 0.2, 0, 0, 0.6); kit.box(museum, '#5a3a2e', 0.42, 0.72, 0.24, 0, 0, 0.6); kit.sign(museum, 'NATUR', 0.22, 0, 1.22, 0.64, { bg: '#5d3f36', ink: '#ffe9c8' })
    // The end wall towards the garden, and its twin next door with the stuffed animals: both lie north to south.
    kit.sign(museum, 'NATUR', 0.24, 1.86, 1.68, 0, { bg: '#5d3f36', ink: '#ffe9c8' }).rotation.y = Math.PI / 2; for (const z of [-0.4, 0, 0.4]) for (const y of [0.5, 1.1]) kit.box(museum, kit.window, 0.05, 0.36, 0.2, 1.81, y, z)
    const twin = kit.group(root, ...((([x, z]) => [x, 0, z]) as (p: P2) => P3)(spot(59.91983, 10.77109, -0.3, -1.3))); twin.rotation.y = facing(90)
    kit.block(twin, '#cfae8a', 3.4, 1.5, 1.05, 0, 0, { floors: 3, roof: '#6d5a58', bays: 6 }); for (const s of [-1, 1]) kit.box(twin, '#cfae8a', 0.7, 1.75, 1.2, s * 1.4); for (const z of [-0.35, 0, 0.35]) for (const y of [0.25, 0.75, 1.25]) kit.box(twin, kit.window, 0.05, 0.28, 0.17, -1.76, y, z)
    // Tøyen manor, the old farm that all this grew around.
    const manor = kit.group(root, ...((([x, z]) => [x, 0, z]) as (p: P2) => P3)(spot(59.918, 10.77049, -1.5, -0.35))); manor.rotation.y = facing(190)
    kit.house(manor, '#f3e3b0', 0, 0, { w: 0.8, d: 2.1, h: 0.62, roof: '#a4523c', turn: Math.PI / 2, door: false }); kit.box(manor, '#7a3f35', 0.2, 0.42, 0.05, 0, 0, 0.41)
    const dinos = kit.live(root, beastsAt[0], 0, beastsAt[1]); dinos.rotation.y = 0.12
    kit.box(dinos, '#d8d0bf', 3.3, 0.1, 1.25); kit.box(dinos, '#4a4450', 3.1, 0.12, 1.05)
    const bone = '#fbf3dc', shade = '#e6d8b4'
    type Bit = { g: T.Group; to: P3; from: P3; spin: number }
    const skeleton = (p: T.Object3D, x: number, size: number) => {
      const g = kit.live(p, x, 0.12, 0), bits: Bit[] = []; g.scale.setScalar(size)
      const bit = (to: P3, build: (b: T.Group) => void) => { const b = kit.live(g, ...to), i = bits.length; build(b); bits.push({ g: b, to, from: [-0.9 + 0.42 * i, 0.1, 0.55 + 0.2 * (i % 2)], spin: 2 + i }) }
      bit([0, 0.92, 0], (b) => { kit.tube(b, bone, [[-0.45, 0, 0], [0, 0.12, 0], [0.42, 0.02, 0]], 0.05); for (let i = 0; i < 6; i++) kit.mesh(b, new T.TorusGeometry(0.2 - Math.abs(i - 2.5) * 0.022, 0.026, 5, 14), i % 2 ? bone : shade, -0.3 + i * 0.13, -0.13, 0).rotation.y = Math.PI / 2; soft(b, shade, 0.13, -0.42, -0.04, 0, 0.12, 0.1) })
      bit([0.42, 0.95, 0], (b) => { kit.tube(b, bone, [[0, 0, 0], [0.18, 0.12, 0], [0.26, 0.36, 0]], 0.045); for (let i = 0; i < 4; i++) soft(b, shade, 0.06, 0.08 + i * 0.055, 0.05 + i * 0.09, 0) })
      bit([0.68, 1.38, 0], (b) => { soft(b, bone, 0.17, 0.04, 0, 0, 0.13, 0.1); soft(b, bone, 0.16, 0.24, -0.07, 0, 0.055, 0.1); soft(b, bone, 0.1, 0.38, -0.09, 0, 0.03, 0.12); soft(b, shade, 0.11, -0.03, 0.13, 0, 0.09, 0.035); for (const s of [-1, 1]) soft(b, '#3a2f3c', 0.045, 0.08, 0.03, s * 0.085) })
      bit([-0.5, 0.92, 0], (b) => { kit.tube(b, bone, [[0, 0, 0], [-0.35, -0.02, 0], [-0.75, -0.2, 0], [-1.05, -0.24, 0]], 0.045); for (let i = 0; i < 7; i++) kit.box(b, shade, 0.035, 0.17 - i * 0.017, 0.03, -0.08 - i * 0.125, -0.04 - Math.max(0, i - 2) * 0.045, 0) })
      for (const s of [-1, 1]) bit([-0.38, 0.88, s * 0.13], (b) => { kit.tube(b, bone, [[0, 0, 0], [0.12, -0.32, 0], [-0.04, -0.62, 0], [0.02, -0.84, 0]], 0.05); soft(b, shade, 0.12, 0.08, -0.85, 0, 0.035, 0.07) })
      for (const s of [-1, 1]) bit([0.36, 0.84, s * 0.12], (b) => { kit.tube(b, bone, [[0, 0, 0], [-0.03, -0.35, 0], [0.05, -0.62, 0], [0.05, -0.79, 0]], 0.035); soft(b, shade, 0.08, 0.1, -0.8, 0, 0.03, 0.06) })
      return { g, bits, x, size }
    }
    const zelda = skeleton(dinos, 0.25, 1.35), zara = skeleton(dinos, -1.25, 0.68)
    zara.g.rotation.y = 0.35
    const expert = kit.person(dinos, 1.9, 0.02, 0.95, { coat: '#ffffff', trousers: '#4a5a70', skin: skins[2], hair: hairs[0], size: 1.3, turn: -0.9 })
    const guard = kit.person(dinos, 2.8, 0.02, 1.2, { coat: '#24304a', trousers: '#24304a', hair: '#24304a', size: 1.35 }), torch = kit.live(guard.armR, 0.03, -0.16, 0.05)
    kit.disk(torch, '#33394a', 0.03, 0.16, 0, 0, 0, 0.045).rotation.x = Math.PI / 2; kit.ball(torch, kit.lit('#fff2b8'), 0.045, 0, 0, 0.17)
    act('dinosaurs', dinos, {
      seconds: 14,
      cues: [[0.3, () => { sound.hiss({ from: 900, to: 300, dur: 0.6 }); for (let i = 0; i < 9; i++) sound.note(60 + ((i * 5) % 11), { voice: 'wood', delay: i * 0.07, dur: 0.1 }) }], ...Array.from({ length: 8 }, (_, i): [number, () => void] => [1.9 + i * 0.35, () => sound.note(62 + i * 2, { voice: 'wood', dur: 0.12, vol: 0.18 })]), [5, () => sound.tune('60 58 54:2', { bpm: 260, voice: 'brass', vol: 0.07 })], [6.8, () => sound.tune('67 72 76 79:2', { bpm: 300, voice: 'glass' })], [8.2, () => sound.glide(130, 210, { dur: 0.8, type: 'sawtooth', vol: 0.08 })], [8.9, () => sound.glide(330, 480, { dur: 0.4, type: 'sawtooth', vol: 0.05 })], [10.1, () => sound.tune('48 r 48 r 48 r 48', { bpm: 200, voice: 'wood' })], [13, () => sound.glide(420, 260, { dur: 0.4, type: 'sawtooth', vol: 0.05 })]],
      play(t) {
        const awake = hold(t, 7.4, 7.8, 9.8, 9.9) + hold(t, 12.4, 12.7, 13.4, 13.8)
        ;[zelda, zara].forEach((d, n) => d.bits.forEach(({ g, to, from, spin }, i) => {
          const s = 1.8 + i * 0.35 + n * 0.1, k = ramp(t, s, s + 0.7), out = hold(t, 0.3, 1, 20, 21) * (1 - k), swap = hold(t, 0.9, 1, 5.6, 6.5) * k
          // First try: the head goes on where the tail should be.
          const goal = i === 2 && swap ? [lerp(to[0], -0.75, swap), lerp(to[1], 1, swap), 0] : i === 3 && swap ? [lerp(to[0], 0.72, swap), lerp(to[1], 1.3, swap), 0] : to
          g.position.set(lerp(goal[0], from[0], out), lerp(goal[1], from[1], out) + 0.7 * hop(k, 0, 1) + 0.3 * hop(t, 0.3, 1) + (i === 2 || i === 3 ? 0.5 * hop(t, 5.6, 6.5) : 0), lerp(goal[2], from[2], out))
          g.rotation.set(0, (i === 2 || i === 3 ? Math.PI * swap : 0) + spin * out, 1.2 * out)
          if (i === 2) { g.rotation.y += awake * 0.6 * Math.sin(t * 3 + n); g.rotation.z += awake * 0.15 * Math.sin(t * 7) }
          if (i === 3) g.rotation.y += awake * 0.4 * Math.sin(t * 8 + n)
        }))
        zelda.g.position.y = 0.12 + 0.03 * awake * Math.abs(Math.sin(t * 6)); zelda.g.rotation.z = 0
        const up = hold(t, 8.6, 9, 9.8, 9.9) + hold(t, 12.6, 12.8, 13.3, 13.7); zara.g.rotation.z = 0.5 * up; zara.g.position.y = 0.12 + 0.22 * up + 0.16 * up * Math.abs(Math.sin(t * 9))
        show(expert.g, 1.3 * hold(t, 0.2, 0.5, 7.2, 7.6)); const oh = hold(t, 5, 5.2, 5.7, 6); expert.armR.rotation.set(-1.6 * hold(t, 1.5, 1.8, 4.6, 4.8) - 1.8 * hold(t, 5.7, 6, 6.5, 6.8), 0, 2.5 * oh); expert.armL.rotation.z = -2.5 * oh; expert.head.rotation.z = 0.35 * hold(t, 4.6, 4.9, 5.4, 5.7)
        guard.g.visible = t > 9.7 && t < 12.6; const gx = 2.2 - 3.1 * part(t, 9.8, 12.5); guard.g.position.x = gx; guard.g.rotation.y = -Math.PI / 2 + 0.7 * hold(t, 10.8, 11, 11.5, 11.7); guard.walk(t * 9, 0.6); guard.armR.rotation.x = -1.4
      },
      focus: 0.28, look: [0.1, 1, 0.2],
    })

    // ---------- Ida, asleep in a stone ----------
    const rocks = kit.group(root, rocksAt[0], 0, rocksAt[1])
    for (const [x, z, r] of [[-0.75, -0.3, 0.32], [-0.35, -0.55, 0.42], [0.35, -0.6, 0.36], [0.8, -0.25, 0.3], [-0.9, 0.2, 0.2], [0.95, 0.2, 0.2]]) { kit.ball(rocks, dice(x, z) > 0.5 ? '#a9a59c' : '#8f8b85', r, x, r * 0.35, z, r * 0.8); kit.ball(rocks, '#b98ae0', 0.07, x + r * 0.5, 0.12, z + r * 0.7, 0.05); kit.ball(rocks, '#ffd24a', 0.06, x - r * 0.6, 0.1, z + r * 0.6, 0.045) }
    const slate = kit.live(rocks, 0, 0.42, 0.05), left = kit.live(slate, -0.33, 0, 0), right = kit.live(slate, -0.33, 0, 0.09)
    const slab = (p: T.Object3D, z: number) => kit.cut(p, z > 0 ? '#5b5752' : '#6a655f', [[0, -0.4], [0.62, -0.42], [0.7, 0.1], [0.55, 0.42], [0.08, 0.38]], 0.08, 0, 0, z)
    slab(left, 0); slab(right, 0.001)
    // Her bones, printed on the inside of both halves.
    for (const [p, z] of [[left, 0.05], [right, -0.05]] as const) { kit.tube(p, '#e8c98a', [[0.2, 0.2, z], [0.36, 0.14, z], [0.46, -0.02, z], [0.4, -0.18, z]], 0.022); kit.ball(p, '#e8c98a', 0.07, 0.16, 0.2, z, 0.06, 0.02); kit.tube(p, '#e8c98a', [[0.4, -0.18, z], [0.22, -0.3, z], [0.12, -0.18, z], [0.18, -0.06, z]], 0.014); for (const [a, b, c, d] of [[0.34, 0.14, 0.24, 0.02], [0.24, 0.02, 0.3, -0.08], [0.42, -0.14, 0.54, -0.24], [0.54, -0.24, 0.5, -0.34]]) kit.rod(p, '#e8c98a', [a, b, z], [c, d, z], 0.014) }
    const ida = kit.live(rocks, 0, 0.1, 0.4), body = kit.live(ida), fur = '#a8703f'
    kit.ball(body, fur, 0.15, 0, 0.26, 0, 0.13, 0.11); kit.ball(body, '#f0d9b0', 0.1, 0.03, 0.22, 0.03, 0.09, 0.09)
    const face3 = kit.live(body, 0.17, 0.42, 0); kit.ball(face3, fur, 0.13, 0, 0, 0, 0.115, 0.12); kit.ball(face3, '#f0d9b0', 0.075, 0.075, -0.03, 0, 0.05, 0.07); kit.ball(face3, '#33241d', 0.02, 0.15, -0.015, 0); for (const s of [-1, 1]) { kit.ball(face3, '#ffffff', 0.045, 0.085, 0.035, s * 0.055); kit.ball(face3, '#241d2b', 0.03, 0.115, 0.035, s * 0.06); kit.ball(face3, fur, 0.045, -0.03, 0.1, s * 0.09, 0.05, 0.02) }
    const tail = kit.live(body, -0.13, 0.27, 0); kit.tube(tail, fur, [[0, 0, 0], [-0.2, 0.05, 0], [-0.33, 0.25, 0], [-0.27, 0.45, 0], [-0.16, 0.42, 0]], 0.035)
    const paws = [[0.1, 0.09], [0.1, -0.09], [-0.09, 0.09], [-0.09, -0.09]].map(([x, z], i) => { const l = kit.live(body, x, 0.2, z); kit.rod(l, fur, [0, 0, 0], [0.02, -0.17, 0], 0.03); kit.ball(l, i ? '#7a4d2a' : '#ffffff', i ? 0.035 : 0.055, 0.03, -0.18, 0); return l })
    const leaf = kit.live(ida, 0.33, 0.33, 0.02); kit.ball(leaf, '#6fc04f', 0.1, 0, 0, 0, 0.02, 0.05)
    secret('ida', slate, {
      seconds: 9.5,
      cues: [[0.2, () => { sound.note(34, { voice: 'wood', vol: 0.3 }); sound.hiss({ from: 500, to: 200, dur: 0.9, vol: 0.16 }) }], [1.5, () => sparks.burst(at(rocks, 0, 0.5, 0.3), { n: 30, colors: ['#e8c98a', '#8f8b85', '#fff3c8'], up: 1.2 })], [1.6, () => sound.tune('76 79 83', { bpm: 320, voice: 'glass' })], [2.6, () => sound.glide(700, 1100, { dur: 0.2 })], ...[5.1, 5.4, 5.7, 6].map((s): [number, () => void] => [s, () => sound.hiss({ from: 2600, to: 1600, dur: 0.08, vol: 0.1 })]), [7, () => sound.glide(1000, 600, { dur: 0.3 })], [8.8, () => sound.note(34, { voice: 'wood', vol: 0.3 })]],
      play(t) {
        const open = hold(t, 0.2, 1.4, 7.8, 8.8); right.rotation.y = -2.5 * open; right.position.z = 0.09 * (1 - 0.6 * open); slate.rotation.y = 0.25 * open; slate.position.x = 0.12 * open
        const k = hold(t, 1.4, 1.9, 7.2, 7.8), way = part(t, 2, 4.6), back = part(t, 6.6, 7.3)
        show(ida, 1.7 * k)
        const a = way * TAU, out = Math.sin(Math.min(1, way * 1.1) * Math.PI)
        ida.position.set(lerp(0.15 + 0.85 * Math.sin(a), 0, back), 0.03 + 0.18 * Math.abs(Math.sin(t * 8)) * (way > 0 && way < 1 ? 1 : 0) + 0.2 * hop(t, 6.6, 7.3), 0.45 + 0.75 * out)
        ida.rotation.y = way > 0 && way < 1 ? -a * 0.9 - 0.2 : lerp(-0.75, 0.6, back)
        body.rotation.z = 0.5 * hold(t, 4.6, 4.9, 6.3, 6.6); tail.rotation.x = 0.3 * Math.sin(t * 5)
        paws.forEach((p, i) => (p.rotation.z = (way > 0 && way < 1 ? 0.8 * Math.sin(t * 16 + (i % 3) * 2) : 0) + (i < 2 ? 0.9 * hold(t, 4.6, 4.9, 6.3, 6.6) : 0)))
        paws[0].rotation.z += 0.5 * Math.sin(t * 14) * hold(t, 6.2, 6.3, 6.6, 6.7)
        const eat = hold(t, 4.7, 4.9, 6.1, 6.2); show(leaf, eat * (1 - 0.8 * part(t, 5, 6.1))); face3.rotation.z = 0.12 * Math.sin(t * 20) * eat
      },
      focus: 0.18, look: [0.15, 0.3, 0.4], photo: 5,
    })

    // ---------- the Viking garden ----------
    const lawn = kit.group(root, shipAt[0] + 5.6, 0, shipAt[1] - 5.3)
    const ship = kit.live(lawn, -5.6, 0, 5.3), hull = kit.live(ship); ship.rotation.y = -0.16
    kit.area(lawn, '#7a5a42', [[-8, 4.9], [-5.6, 4.2], [-3.2, 5.6], [-2.6, 6], [-3.4, 6.4], [-5.8, 6.3], [-7.9, 5.6]], { h: 0.035 })
    const side = (k: number) => 0.62 * Math.sqrt(Math.max(0, 1 - k * k)), plank = (y: number, grow: number) => (s: number) => Array.from({ length: 7 }, (_, i): P3 => { const k = -1 + i / 3; return [k * 1.95, y + 0.42 * k ** 4, s * (side(k * 0.98) * grow)] })
    ;['#8a5a36', '#a06c42', '#8a5a36', '#b57d4d'].forEach((c, i) => { for (const s of [-1, 1]) kit.tube(hull, c, plank(0.06 + i * 0.11, 0.86 + i * 0.05)(s), 0.075) })
    kit.area(hull, '#5b4030', Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * TAU; return [Math.cos(a) * 1.75, Math.sin(a) * 0.52] }), { y: 0.12, h: 0.2 })
    for (const s of [-1, 1]) { kit.tube(hull, '#8a5a36', [[s * 1.85, 0.3, 0], [s * 2.15, 0.62, 0], [s * 2.25, 1, 0], [s * 2.1, 1.25, 0], [s * 1.92, 1.16, 0], [s * 1.98, 1.02, 0]], 0.07); kit.ball(hull, '#e2b04a', 0.07, s * 1.98, 1.02, 0) }
    const crop = ['#8f6fd6', '#ffd24a', '#5a86e8', '#c9d85a', '#f2577d', '#ffffff']
    for (let i = 0; i < 54; i++) { const k = -0.85 + (1.7 * Math.floor(i / 3)) / 17, z = ((i % 3) - 1) * side(k) * 0.55; if (Math.abs(k) < 0.09) continue; plant(hull, k * 1.85 + 0.05 * dice(i), 0.3, z, crop[Math.floor(i / 9) % 6], 0.16 + 0.22 * dice(i, 4)) }
    const mast = kit.live(hull, 0, 0.3, 0); mast.rotation.y = -1.05; kit.rod(mast, '#a06c42', [0, 0, 0], [0, 2.1, 0], 0.045); kit.rod(mast, '#a06c42', [0, 1.95, -0.75], [0, 1.95, 0.75], 0.035)
    const sail = kit.live(mast, 0, 1.93, 0); for (let i = 0; i < 6; i++) { const m = kit.box(sail, i % 2 ? '#fff6e4' : '#5fa04e', 0.04, 1.25, 0.235, 0.02, -1.25, -0.59 + i * 0.235); m.rotation.z = 0.06 } for (let i = 0; i < 15; i++) kit.ball(sail, petals[i % 8], 0.075, 0.09, -0.25 - Math.floor(i / 5) * 0.4, -0.5 + (i % 5) * 0.25, 0.075, 0.07)
    const rowers = [-1.05, -0.5, 0.55, 1.1].map((x, i) => { const p = kit.person(hull, x, 0.28, i % 2 ? 0.12 : -0.12, { coat: ['#b5482f', '#3f6e7a', '#d9a53c', '#6b7f45'][i], hair: ['#e0b04a', '#a8562e', '#6d4630', '#e8d9a8'][i], size: 1.25, turn: -Math.PI / 2 }); if (i % 2) kit.ball(p.head, ['', '#a8562e', '', '#e8d9a8'][i], 0.07, 0, 0.02, 0.04, 0.08, 0.05); const oar = kit.live(hull, x, 0.62, 0.45); kit.rod(oar, '#d9b98a', [0, 0, 0], [0, -0.38, 0.85], 0.025); kit.box(oar, '#d9b98a', 0.04, 0.06, 0.24, 0, -0.44, 0.85); return { p, oar } })
    const waves = [-1, 1].map((s) => { const w = kit.live(lawn, 0, 0, 0); for (let i = 0; i < 6; i++) kit.ball(w, i % 2 ? '#7fb55e' : '#a9d67c', 0.32 - i * 0.03, -i * 0.62, 0.02, s * (0.25 + i * 0.12), 0.24 - i * 0.025, 0.16); return w })
    const wake = Array.from({ length: 22 }, (_, i) => { const g = kit.live(lawn, -7.9 + (i % 11) * 0.27, 0.04, 4.72 + Math.floor(i / 11) * 1.5 + (i % 11) * 0.055 + 0.2 * dice(i)); plant(g, 0, 0, 0, crop[i % 6], 0.3); kit.ball(g, '#5fa04e', 0.05, 0.05, 0.08, 0, 0.02); return g })
    const goose = kit.live(hull, 1.55, 0.42, 0); kit.ball(goose, '#f4f1ea', 0.14, 0, 0.1, 0, 0.11, 0.1); kit.rod(goose, '#f4f1ea', [0.09, 0.14, 0], [0.14, 0.36, 0], 0.035); kit.ball(goose, '#f4f1ea', 0.055, 0.15, 0.38, 0); kit.cone(goose, '#f0a63a', 0.025, 0.09, 0.19, 0.38, 0, 6).rotation.z = -Math.PI / 2
    secret('viking', ship, {
      seconds: 9.5,
      cues: [[0.1, () => sound.tune('50:2 57 55 50:2 57 60 62:2 60 57 55 57 50:3', { bpm: 230, voice: 'brass', vol: 0.09 })], ...[1.4, 2.4, 3.4, 4.4, 5.4].map((s): [number, () => void] => [s, () => { sound.note(36, { voice: 'wood', vol: 0.3 }); sound.hiss({ from: 900, to: 400, dur: 0.5, vol: 0.09 }); sparks.burst(at(ship, -1.6, 0.4, 0), { n: 14, colors: ['#e8d29a', '#c9a45a'], up: 1.6, size: 0.035 }) }]), [7, () => sound.tune('79 76 79 84', { bpm: 420, voice: 'glass' })], [7.1, () => { sound.glide(420, 300, { dur: 0.2, type: 'sawtooth', vol: 0.06 }); sound.glide(420, 280, { dur: 0.25, type: 'sawtooth', vol: 0.06, delay: 0.3 }) }]],
      play(t) {
        const go = ramp(t, 1, 5.6) * (1 - ramp(t, 7.9, 9.2)), k = hold(t, 0.5, 1, 6.6, 7.2), roll = hold(t, 0.8, 1.6, 5.4, 6.4)
        ship.position.set(-5.6 + 2 * go, 0.06 * roll * Math.sin(t * 3), 5.3 + 0.32 * go); hull.rotation.set(0.05 * roll * Math.sin(t * 2.3), 0, 0.075 * roll * Math.sin(t * 3))
        sail.scale.y = 0.12 + 0.88 * hold(t, 0.4, 1.2, 7.4, 8.4); mast.rotation.z = -0.05 * roll
        rowers.forEach(({ p, oar }, i) => { const b = Math.sin(t * TAU + 0.5); show(p.g, 1.25 * pop(k)); p.g.rotation.x = 0; p.g.rotation.y = -Math.PI / 2; p.armL.rotation.x = p.armR.rotation.x = -1.35 + 0.35 * b * roll; p.g.position.x = [-1.05, -0.5, 0.55, 1.1][i] + 0.06 * b * roll; oar.visible = k > 0.05; oar.rotation.set(0.12 * Math.cos(t * TAU) * roll, 0.4 * b * roll, 0) })
        waves.forEach((w) => { w.visible = roll > 0.02; w.position.set(ship.position.x + 1.6, 0, ship.position.z + 0.3); w.rotation.y = -0.16; w.scale.setScalar(Math.max(tiny, roll * (1 + 0.12 * Math.sin(t * 7)))) })
        wake.forEach((g, i) => { const s = 1.9 + (i % 11) * 0.36; show(g, 1.35 * pop(part(t, s, s + 0.4)) * (1 - ramp(t, 8.2, 9.2))) })
        show(goose, 1.5 * pop(part(t, 6.8, 7.2)) * (1 - ramp(t, 8.6, 9))); goose.rotation.y = -0.9 * hold(t, 7.2, 7.4, 8.2, 8.5)
      },
      idle(t) { hull.rotation.x = 0.025 * Math.sin(t * 1.3); sail.scale.y = 0.12 + 0.03 * Math.max(0, Math.sin(t * 0.9)) },
      focus: 0.28, look: [0.5, 0.7, 0.1], photo: 4.6,
    })

    // ---------- Tøyen torg and the library for children ----------
    // Low offices on the south side, so that the square stays open to the sun, and to you.
    const hub = kit.group(root, 3.3, 0, 13.6); hub.rotation.y = 0.12; kit.block(hub, '#b9785a', 1.7, 1.25, 0.9, 0, 0, { floors: 3, roof: '#6a5a58', bays: 5 }); kit.box(hub, '#ffc93c', 1.74, 0.26, 0.1, 0, 0.02, -0.46)
    // Market stalls and people with nowhere they need to be.
    for (const [x, z, turn, c, i] of [[3.85, 10.35, -0.5, '#c8372d', 0], [2.9, 11.2, -0.25, '#2f6b5a', 1]] as const) { const g = kit.group(root, x, 0.05, z); g.rotation.y = turn; kit.box(g, '#a07c58', 0.7, 0.26, 0.34); for (let k = 0; k < 10; k++) kit.ball(g, petals[(k + i * 3) % 8], 0.055, -0.27 + 0.13 * (k % 5), 0.29, k > 4 ? 0.07 : -0.07); for (const s of [-1, 1]) kit.rod(g, '#f4efe2', [s * 0.33, 0, -0.14], [s * 0.33, 0.72, -0.14], 0.015); for (let k = 0; k < 6; k++) kit.box(g, k % 2 ? '#fff6e6' : c, 0.13, 0.03, 0.5, -0.325 + k * 0.13, 0.72, 0).rotation.x = 0.18; st.folk(g, 0, 0, -0.3, i + 2); st.folk(g, 0.15, 0, 0.42, i + 5, Math.PI) }
    for (const [x, z, i, turn] of [[1.5, 10.9, 1, 1], [1.8, 11, 4, -1.4], [4.2, 9.2, 3, 0.4]]) st.folk(root, x, 0.05, z, i, turn)
    // The metro, under a T.
    const subway = kit.group(root, metroAt[0], 0.04, metroAt[1]); kit.box(subway, '#6f6a72', 0.9, 0.06, 0.6); kit.box(subway, '#2b2a33', 0.7, 0.07, 0.42); for (const z of [-0.3, 0.3]) kit.box(subway, '#bfe4f2', 0.9, 0.34, 0.04, 0, 0, z)
    kit.rod(subway, '#8f8a80', [0.55, 0, 0.3], [0.55, 1.15, 0.3], 0.03); const tee = kit.disk(subway, '#2f6fb5', 0.24, 0.06, 0.55, 1.3, 0.27, 0.24, 20); tee.rotation.x = Math.PI / 2; kit.box(subway, '#ffffff', 0.26, 0.06, 0.03, 0.55, 1.36, 0.335); kit.box(subway, '#ffffff', 0.07, 0.24, 0.03, 0.55, 1.15, 0.335)
    const library = kit.live(root, libraryAt[0], 0.05, libraryAt[1]); library.rotation.y = facing(145)
    kit.box(library, '#3f8f9a', 2.5, 0.08, 1.5, 0, 0, -0.1); kit.box(library, '#2f6f7c', 2.5, 1.25, 0.08, 0, 0.05, -0.82); for (const s of [-1, 1]) kit.box(library, '#3f8f9a', 0.08, 1.25, 1.45, s * 1.22, 0.05, -0.12)
    kit.box(library, '#ffc93c', 2.62, 0.12, 1.1, 0, 1.3, -0.32); kit.sign(library, 'BIBLO', 0.36, -0.35, 1.6, 0.18, { bg: '#ffc93c', ink: '#24304a' }); for (const x of [-0.95, 0.25]) kit.rod(library, '#24304a', [x, 1.4, 0.15], [x, 1.7, 0.15], 0.025)
    for (let y = 0; y < 3; y++) { kit.box(library, '#e9dcc0', 2.3, 0.035, 0.2, 0, 0.3 + y * 0.32, -0.7); for (let i = 0; i < 24; i++) kit.box(library, petals[(i * 3 + y) % 8], 0.06, 0.17 + 0.07 * dice(i, y), 0.13, -1.05 + i * 0.09, 0.33 + y * 0.32, -0.68) }
    kit.halo(library, '#ffd58a', 2.6, 0, 0.8, 0.2, { strength: 0.35 })
    const truck = kit.live(library, -0.42, 0.08, 0.05), red = '#e8553a'; truck.rotation.y = 0.35
    kit.box(truck, red, 0.42, 0.3, 0.5, 0.42, 0.14, 0); kit.box(truck, red, 0.4, 0.62, 0.52, 0.06, 0.14, 0); kit.box(truck, '#cfe9ef', 0.42, 0.22, 0.44, 0.07, 0.46, 0); kit.box(truck, '#fff6e0', 0.46, 0.05, 0.56, 0.05, 0.75, 0); kit.box(truck, '#8a5a36', 0.72, 0.12, 0.56, -0.48, 0.2, 0); for (const s of [-1, 1]) kit.box(truck, '#a06c42', 0.72, 0.16, 0.03, -0.48, 0.3, s * 0.27)
    for (const x of [0.42, -0.5]) for (const z of [-0.26, 0.26]) { const w = kit.disk(truck, '#22202b', 0.12, 0.07, x, 0.12, z - 0.035, 0.12, 14); w.rotation.x = Math.PI / 2 } for (const z of [-0.17, 0.17]) kit.ball(truck, kit.glow('#fff2b8', '#fff7dd'), 0.055, 0.64, 0.3, z)
    const readers = [[-0.62, 0.32, 0], [0.1, 0.8, 1], [-0.32, 0.32, 2]].map(([x, y, i]) => { const p = kit.person(truck, x, y, i ? 0.06 : -0.08, { coat: ['#ffc93c', '#8f5fd0', '#3fa27a'][i], skin: skins[[1, 0, 2][i]], hair: ['#1f1a22', '#e0b04a', '#2b2024'][i], size: 0.95, turn: 0.3 }); p.legL.rotation.x = p.legR.rotation.x = -1.4; kit.box(p.g, '#fff', 0.15, 0.015, 0.11, 0, 0.24, 0.15).rotation.x = 0.5; p.armL.rotation.x = p.armR.rotation.x = -0.9; return p })
    const door = kit.live(library, 0.35, 0.05, 0.62); kit.box(door, '#24304a', 0.05, 1.05, 0.05, 0, 0, 0); kit.box(door, '#ff7fa8', 0.62, 0.95, 0.05, 0.33, 0.04, 0); kit.ball(door, '#ffc93c', 0.045, 0.56, 0.48, 0.04); kit.sign(door, '10–15', 0.22, 0.33, 0.7, 0.032, { bg: '#fff6df', ink: '#c8372d' })
    kit.box(library, '#24304a', 0.05, 1.05, 0.05, 1.03, 0.05, 0.62)
    const boss = kit.person(library, 0.7, 0.05, 0.25, { coat: '#5a86e8', skin: skins[1], hair: '#1f1a22', size: 1.15 }), dad = kit.person(library, 2.6, 0, 1.5, { coat: '#6b5a48', trousers: '#33394a', hair: '#6d4630', size: 1.65 })
    kit.ball(dad.head, '#6d4630', 0.065, 0, 0.025, 0.045, 0.05, 0.05)
    const cap = kit.live(dad.head, 0, 0.12, 0); kit.ball(cap, '#e23b4e', 0.1, 0, 0, 0, 0.07); kit.rod(cap, '#33394a', [0, 0.05, 0], [0, 0.13, 0], 0.01); const spinner = kit.live(cap, 0, 0.13, 0); kit.box(spinner, '#ffc93c', 0.2, 0.012, 0.035)
    const fliers = Array.from({ length: 7 }, (_, i) => { const g = kit.live(library), w = [-1, 1].map((s) => { const q = kit.live(g); kit.box(q, petals[i], 0.13, 0.02, 0.18, s * 0.065, 0, 0); kit.box(q, '#ffffff', 0.12, 0.022, 0.165, s * 0.062, 0.006, 0); return q }); return { g, w } })
    secret('biblo', library, {
      seconds: 11.5,
      cues: [[1.4, () => sound.tune('72 76', { bpm: 260, voice: 'wood' })], [2.4, () => sound.tune('55 50:2', { bpm: 240, voice: 'brass', vol: 0.08 })], [3.2, () => sound.note(38, { voice: 'wood', vol: 0.3 })], [4.6, () => sound.tune('84 86 88 91', { bpm: 480, voice: 'glass' })], [6.4, () => sound.tune('55 50 45:2', { bpm: 260, voice: 'brass', vol: 0.08 })], [7.3, () => sound.note(36, { voice: 'wood', vol: 0.35 })], [7.9, () => { for (const d of [0, 0.25]) { sound.note(57, { voice: 'brass', dur: 0.2, delay: d }); sound.note(61, { voice: 'brass', dur: 0.2, delay: d }) } }], [8.1, () => { sound.tune('67 72 76 79 76 79 84:2', { bpm: 300, voice: 'glass' }); sparks.burst(at(library, 0, 1.2, 0.4), { n: 36, colors: petals, up: 2.4 }) }]],
      play(t) {
        const near = ramp(t, 0.2, 1.3) - ramp(t, 3.3, 4.1) + ramp(t, 4.7, 5.8) - 0.75 * ramp(t, 7.4, 8.2), away = ramp(t, 10.6, 11.3), fool = t > 4.4
        const stoop = hold(t, 4.5, 4.7, 7.2, 7.5)
        dad.g.visible = t > 0.05 && away < 0.98; dad.g.position.set(lerp(2.5, 0.78, near) + away, 0.02 + 0.05 * Math.abs(Math.sin(t * 9)) * (stoop > 0 && t < 5.8 ? 1 : 0), lerp(1.75, 1.15, near))
        dad.g.rotation.y = lerp(-0.7 - 1.3 * hold(t, 0.2, 0.3, 1, 1.4) - 1 * hold(t, 4.6, 4.8, 5.5, 5.9) - 2.1 * hold(t, 1.2, 1.4, 2.8, 3.2) - 2.1 * hold(t, 5.7, 5.9, 6.8, 7.2), 1.6, away); dad.g.scale.set(1.65, 1.65 * (1 - 0.42 * stoop), 1.65)
        dad.walk(t * 9, 0.6 * (hold(t, 0.2, 0.4, 1.1, 1.3) + hold(t, 3.3, 3.5, 3.9, 4.1) + hold(t, 4.7, 4.9, 5.6, 5.8) + hold(t, 7.4, 7.6, 8, 8.2)))
        dad.armR.rotation.x -= 1.7 * (hold(t, 1.2, 1.4, 1.9, 2.1) + hold(t, 5.8, 6, 6.3, 6.5)); dad.armL.rotation.z = -2.3 * hold(t, 8.6, 9, 10.2, 10.6) * (0.85 + 0.15 * Math.sin(t * 12))
        cap.visible = fool; spinner.rotation.y = t * 14
        const open = hold(t, 1.6, 2, 3, 3.2) + hold(t, 6, 6.3, 7.1, 7.3); door.rotation.y = -1.9 * open
        const no = hold(t, 2, 2.2, 2.8, 3) + hold(t, 6.3, 6.5, 6.9, 7.1); show(boss.g, 1.15 * (hold(t, 1.4, 1.7, 3, 3.3) + hold(t, 5.8, 6.1, 7.2, 7.5))); boss.head.rotation.y = 0.7 * no * Math.sin(t * 15); boss.armR.rotation.x = -1.7 * no
        const party = hold(t, 7.8, 8.1, 10.2, 10.9); truck.position.y = 0.08 + 0.16 * party * Math.abs(Math.sin(t * 8)); truck.rotation.z = 0.06 * party * Math.sin(t * 8)
        readers.forEach((p, i) => { p.armL.rotation.set(-0.9 * (1 - party), 0, -2.6 * party); p.armR.rotation.set(-0.9 * (1 - party), 0, 2.6 * party); p.head.rotation.z = 0.3 * party * Math.sin(t * 9 + i) })
        fliers.forEach(({ g, w }, i) => { const a = t * 1.7 + i * 0.9; show(g, 1.3 * party); g.position.set(Math.cos(a) * 1.25, 0.6 + 1.5 * party + 0.25 * Math.sin(a * 2 + i), 0.1 + Math.sin(a) * 0.8); g.rotation.y = -a; w.forEach((q, s) => (q.rotation.z = (s ? 1 : -1) * (0.3 + 0.7 * Math.sin(t * 15 + i)))) })
      },
      idle(t) { truck.position.y = 0.08 + 0.05 * Math.max(0, Math.sin(t * 5)) * Math.max(0, Math.sin(t * 0.8)) },
      focus: 0.24, look: [0.3, 0.75, 0.6], photo: 6.6,
    })

    // ---------- Great-granny's garden ----------
    const garden = kit.live(root, grannyAt[0], 0, grannyAt[1])
    kit.disk(garden, '#a6d17c', 1.75, 0.05); kit.disk(garden, gravel, 0.75, 0.065, 0.1, 0, 0.35)
    for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU; if (Math.abs(a - 1.5) < 0.24) continue; const x = Math.cos(a) * 1.72, z = Math.sin(a) * 1.72, p = kit.group(garden, x, 0, z); p.rotation.y = -a + Math.PI / 2; kit.box(p, white, 0.1, 0.32, 0.03); kit.cone(p, white, 0.06, 0.08, 0, 0.32, 0, 4); kit.box(p, white, 0.29, 0.03, 0.02, 0, 0.2, 0) }
    for (let i = 0; i < 46; i++) { const a = 2.2 + (i / 46) * 5.1, r = 1.15 + 0.36 * (i % 3) / 2; plant(garden, Math.cos(a) * r, 0.04, Math.sin(a) * r, ['#ff9fc4', '#ffffff', '#8f5fd0', '#ffc93c', '#f2577d'][Math.floor(i / 6) % 5], 0.2 + 0.14 * dice(i, 2)) }
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; kit.rod(garden, white, [0.3 + Math.cos(a) * 0.38, 0, -0.75 + Math.sin(a) * 0.38], [0.3 + Math.cos(a) * 0.38, 0.85, -0.75 + Math.sin(a) * 0.38], 0.028) } kit.disk(garden, '#ded5c2', 0.48, 0.07, 0.3, 0, -0.75, 0.48, 6); kit.cone(garden, '#6fa79a', 0.6, 0.42, 0.3, 0.85, -0.75, 6); kit.ball(garden, '#e2b04a', 0.05, 0.3, 1.3, -0.75)
    const peony = kit.live(garden, -0.62, 0.05, 0.5), bloom = kit.live(peony, 0, 0.42, 0); kit.rod(peony, '#4c8f45', [0, 0, 0], [0, 0.42, 0], 0.025); for (const s of [-1, 1]) kit.ball(peony, '#4c8f45', 0.13, s * 0.12, 0.18, 0, 0.03, 0.06).rotation.z = s * 0.5; for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; kit.ball(bloom, i % 2 ? '#ff9fc4' : '#ffb9d3', 0.1, Math.cos(a) * 0.09, 0.02, Math.sin(a) * 0.09, 0.085) } kit.ball(bloom, '#f2577d', 0.09, 0, 0.07, 0)
    const dress = '#5a86e8', gran = kit.person(garden, 0, 0.06, 0.55, { coat: dress, trousers: '#6b5a68', hair: '#eceaf0', size: 1.4 }), girl = kit.person(garden, 0, 0.06, 0.5, { coat: dress, trousers: '#f0c09a', hair: '#e0b04a', size: 1.05 })
    kit.ball(gran.head, '#eceaf0', 0.05, 0, 0.18, -0.03); kit.ball(gran.g, '#ffffff', 0.09, 0, 0.32, 0, 0.03, 0.08); for (const s of [-1, 1]) kit.ball(girl.head, '#e0b04a', 0.035, s * 0.1, 0.02, -0.02, 0.07); kit.cone(girl.g, dress, 0.14, 0.2, 0, 0.12, 0)
    const stick = kit.live(gran.armR, 0.03, -0.14, 0.02); kit.rod(stick, '#8a5a36', [0, 0, 0], [0.01, -0.2, 0.05], 0.013)
    const drift = Array.from({ length: 12 }, (_, i) => { const g = kit.live(garden); kit.ball(g, i % 3 ? '#ff9fc4' : '#fff', 0.06, 0, 0, 0, 0.014, 0.04); return g })
    secret('granny', garden, {
      seconds: 10,
      cues: [[1, () => sound.hiss({ from: 700, to: 1100, dur: 0.9, vol: 0.06 })], [2, () => sound.tune('72 76 79:2 77 74 77:2 76 72 76 79 84:2 79 81 79 77 74 72:3', { bpm: 250, voice: 'glass', vol: 0.1 })], [2, () => sound.tune('48:3 53:3 48:3 55:3 53:3 48:3', { bpm: 250, voice: 'wood', vol: 0.12 })]],
      play(t) {
        const sniff = hold(t, 0.3, 1, 1.9, 2.4), dance = hold(t, 2.2, 3, 7.4, 8.2), a = (t - 2.2) * 1.55 * ramp(t, 2.2, 3), spin = 0.42 * dance
        gran.g.position.set(-0.28 + 0.38 * dance - Math.cos(a) * spin * 0.7, 0.06 + 0.06 * dance * Math.abs(Math.sin(t * 5)), 0.62 - Math.sin(a) * spin * 0.7)
        gran.g.rotation.set(0.35 * sniff * (1 - dance), lerp(-1.4, 0, dance) + dance * (Math.PI / 2 - a), 0, 'YXZ')
        gran.armL.rotation.set(-1.35 * dance, 0, 0); gran.armR.rotation.set(-0.35 - dance, 0, 0); stick.visible = dance < 0.4
        show(girl.g, 1.05 * pop(hold(t, 2.1, 2.7, 7.7, 8.3))); girl.g.position.set(0.1 + Math.cos(a) * spin, 0.06 + 0.12 * Math.abs(Math.sin(t * 5)) * dance, 0.62 + Math.sin(a) * spin); girl.g.rotation.y = -Math.PI / 2 - a; girl.armL.rotation.x = girl.armR.rotation.x = -1.7 * dance
        bloom.scale.setScalar(1 + 0.45 * hold(t, 0.4, 1.2, 8, 9)); peony.rotation.z = -0.12 * sniff
        // Afterwards she just stands there and smiles at the flower.
        gran.head.rotation.x = 0.25 * sniff; gran.head.rotation.z = 0.2 * hold(t, 8.4, 8.8, 9.4, 9.8)
        drift.forEach((g, i) => { const k = hold(t, 1.2 + i * 0.08, 2 + i * 0.08, 7.2, 8.4), b = t * 1.9 + (i / 12) * TAU; show(g, 1.5 * k); g.position.set(0.1 + Math.cos(b) * (0.5 + 0.4 * k), 0.5 + 0.09 * i * k + 0.1 * Math.sin(t * 3 + i), 0.6 + Math.sin(b) * (0.5 + 0.4 * k)); g.rotation.set(t * 3 + i, t * 2, 0) })
      },
      focus: 0.19, look: [0, 0.6, 0.45], photo: 5.4,
    })

    // ---------- the Victoria House ----------
    const victoria = kit.live(root, lilyAt[0], 0, lilyAt[1]); victoria.rotation.y = facing(168)
    kit.box(victoria, stone, 2.5, 0.16, 2.2); box(victoria, 0, 0.16, 0, 2.3, 0.72, 2, 0.38)
    const lids = [-1, 1].map((f) => { const turn = kit.group(victoria, 0, 0.9, f * 1); if (f > 0) turn.rotation.y = Math.PI; const q = kit.live(turn); slope(q, 2.3, 1.18, 0.38); return q })
    kit.disk(victoria, '#ded5c2', 0.95, 0.4, 0, 0.12, 0, 0.95, 28); kit.disk(victoria, kit.water('#1f6b66', '#5fbfa8'), 0.87, 0.02, 0, 0.51, 0, 0.87, 28)
    for (const [x, z, r] of [[-0.5, -0.32, 0.31], [0.5, -0.38, 0.29], [-0.48, 0.42, 0.28], [0.52, 0.32, 0.31]]) { kit.disk(victoria, '#a8475a', r + 0.02, 0.05, x, 0.53, z, r + 0.035, 20); kit.disk(victoria, '#6fb552', r, 0.02, x, 0.572, z, r, 20); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI; kit.rod(victoria, '#93cf6c', [x - Math.cos(a) * r, 0.592, z - Math.sin(a) * r], [x + Math.cos(a) * r, 0.592, z + Math.sin(a) * r], 0.008) } }
    for (const [x, z] of [[-1, -0.85], [1, -0.85], [1, 0.8], [-1, 0.8]]) { kit.ball(victoria, '#4f9a4a', 0.17, x, 0.35, z, 0.25); kit.ball(victoria, '#ff7a4a', 0.05, x, 0.62, z) }
    kit.halo(victoria, '#ffd98f', 3.6, 0, 0.8, 0.5, { strength: 0.55 })
    const lily = kit.live(victoria, 0, 0.55, 0), petal = [16, 11, 7].flatMap((n, ringNo) => Array.from({ length: n }, (_, i) => { const turn = kit.group(lily, 0, 0.02 + ringNo * 0.03, 0); turn.rotation.y = -((i + ringNo / 2) / n) * TAU; const q = kit.live(turn, 0.05, 0, 0); return { q, ringNo } }))
    const milk = kit.glow('#fff0d6', '#fffaf2', 0.36), rose = kit.glow('#ff6fa8', '#ff8fbd', 0.6)
    const dressed = petal.map(({ q, ringNo }) => [milk, rose].map((m) => { const g = kit.live(q), len = 0.27 - ringNo * 0.045; soft(g, m, len, len * 0.95, 0, 0, 0.022, 0.085); return g }))
    const bud = kit.live(lily, 0, 0.02, 0); soft(bud, '#5f9f4c', 0.13, 0, 0.13, 0, 0.2); soft(bud, '#f4b8c8', 0.07, 0, 0.29, 0, 0.09)
    const heart = kit.live(lily, 0, 0.06, 0); kit.ball(heart, kit.glow('#ffb04a', '#f2b93c', 0.8), 0.11, 0, 0.03, 0, 0.07)
    const aura = kit.live(lily, 0, 0.35, 0); kit.halo(aura, '#ffe2a8', 1.5, 0, 0, 0, { strength: 0.3 })
    const beetle = kit.live(victoria), wings = [-1, 1].map((s) => { const w = kit.live(beetle, 0, 0.06, 0); kit.ball(w, '#d08a2e', 0.09, -0.03, 0.02, s * 0.07, 0.025, 0.05); return w }); kit.ball(beetle, '#8a5220', 0.11, 0, 0, 0, 0.07, 0.08); kit.ball(beetle, '#33241d', 0.055, 0.12, 0, 0); const pollen = kit.live(beetle); for (let i = 0; i < 7; i++) kit.ball(pollen, '#ffe45a', 0.035, -0.08 + i * 0.03, 0.06, 0.05 * Math.sin(i * 2))
    const moon = kit.live(victoria, 0, 3.1, -0.4), sunDisc = kit.live(moon); kit.ball(sunDisc, kit.lit('#ffcf4a'), 0.26); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; kit.rod(sunDisc, kit.lit('#ffcf4a'), [Math.cos(a) * 0.33, Math.sin(a) * 0.33, 0], [Math.cos(a) * 0.45, Math.sin(a) * 0.45, 0], 0.025) }
    const line = [['#e23b4e', -1.55, 0.6], ['#ffc93c', -1.25, 1.35], ['#5a86e8', 1.1, 1.5], ['#8f5fd0', 1.55, 0.95]].map(([c, x, z], i) => { const p = kit.person(victoria, x as number, 0.02, z as number, { coat: c as string, skin: skins[i + 1], hair: hairs[i], size: i === 1 ? 1 : 1.3, turn: face(-(x as number), -(z as number)) }); const l = kit.live(p.armR, 0.03, -0.2, 0); kit.ball(l, kit.glow('#ffb84a', '#ffe0a0', 1.4), 0.05); kit.halo(l, '#ffb84a', 0.7, 0, 0, 0, { strength: 0.5 }); return p })
    secret('victoria', victoria, {
      seconds: 14, when: 'night', otherwise: 'One fat green bud, shut tight. This flower only works nights.',
      cues: [[0.2, () => sound.hiss({ from: 500, to: 900, dur: 0.8, vol: 0.06 })], [1.6, () => sound.tune('60:2 64:2 67:2 71:2 74:4', { bpm: 260, voice: 'glass', vol: 0.12 })], [3.6, () => sound.glide(150, 190, { dur: 1.6, type: 'sawtooth', vol: 0.05 })], [5.8, () => sound.tune('74 71 67', { bpm: 260, voice: 'wood' })], [7, () => sound.tune('79 84', { bpm: 200, voice: 'bell' })], [8.8, () => sound.tune('62:2 66:2 69:2 73:2 78:4', { bpm: 260, voice: 'glass', vol: 0.12 })], [10.4, () => { sound.glide(190, 260, { dur: 1.8, type: 'sawtooth', vol: 0.05 }); sparks.burst(at(victoria, 0, 1.3, 0), { n: 34, colors: ['#ffe45a', '#ffc93c', '#ff9fc4'], up: 1.4, gravity: 2 }) }]],
      play(t) {
        const roof = hold(t, 0.1, 1.2, 12.6, 13.7); lids.forEach((l) => (l.rotation.x = lerp(-0.62, -2.1, roof)))
        const first = hold(t, 1.4, 3, 5.4, 6.4), second = hold(t, 8.6, 9.8, 12, 13), open = Math.max(first, second), pink = t > 7.2 && t < 13.2, big = 1 + 0.95 * hold(t, 0.8, 1.8, 12.6, 13.4)
        lily.scale.setScalar(big); lily.position.y = 0.55 + 0.45 * hold(t, 0.8, 1.8, 12.6, 13.4)
        const shut = t < 0.8 || t > 13.2; bud.visible = shut; heart.visible = !shut
        petal.forEach(({ q, ringNo }, i) => { q.visible = !shut; q.rotation.z = lerp(1.42, [0.08, 0.5, 0.95][ringNo], open) + 0.03 * Math.sin(t * 2 + i) * open; dressed[i][0].visible = !pink; dressed[i][1].visible = pink })
        heart.scale.setScalar(0.4 + 0.6 * open); aura.scale.setScalar(Math.max(tiny, open))
        const come = ramp(t, 3.4, 5.1), go = ramp(t, 10.3, 12.2), inside = t > 5.9 && t < 9.4
        beetle.visible = t > 3.3 && t < 12.2 && !inside; beetle.position.set(lerp(-2.4, 0, come) + 2.7 * go, lerp(2.7, 1.35, come) + 1.3 * go + 0.12 * Math.sin(t * 6) * (come < 1 || go > 0 ? 1 : 0), lerp(1.2, 0.08, come) + 0.8 * go); beetle.scale.setScalar(1.7); beetle.rotation.set(0, lerp(0.5, 0, come) - 0.4 * go, 0.25 * go); wings.forEach((w, i) => (w.rotation.x = (i ? -1 : 1) * (come < 1 || go > 0 ? 0.5 + 0.6 * Math.sin(t * 45) : 0))); pollen.visible = t > 8
        // The day in between.
        const d = part(t, 6.2, 8.6); sunDisc.visible = d > 0 && d < 1; moon.position.set(lerp(-2.1, 2.1, d), 1.3 + 1.15 * Math.sin(d * Math.PI), -1.1); sunDisc.scale.setScalar(Math.max(tiny, 1.2 * Math.sin(d * Math.PI))); sunDisc.rotation.z = t
        line.forEach((p, i) => { show(p.g, (i === 1 ? 1 : 1.3) * hold(t, 0.4 + i * 0.2, 0.9 + i * 0.2, 13, 13.6)); const wow = hold(t, 2.4, 2.8, 4, 4.4) + hold(t, 9.2, 9.6, 11, 11.5); p.armL.rotation.z = -2.5 * wow; p.armR.rotation.x = -1.2; p.g.position.y = 0.02 + 0.1 * wow * Math.abs(Math.sin(t * 7 + i)) })
      },
      focus: 0.24, look: [0, 1.5, 0], photo: 4.4,
    })

    // ---------- the Climate House ----------
    const climate = kit.live(root, climateAt[0], 0, climateAt[1]); climate.rotation.y = -0.5
    kit.cut(climate, '#8a6a4c', [[-0.95, 0], [0.95, 0], [0.95, 0.75], [-0.95, 1.75]], 1.7); for (let i = 0; i < 12; i++) kit.box(climate, i % 2 ? '#a07c58' : '#76583e', 0.09, 0.72 + 0.075 * (11 - i), 0.04, -0.87 + i * 0.158, 0, 0.86)
    kit.box(climate, kit.window, 0.85, 0.62, 0.06, 0.35, 0, 0.88); kit.box(climate, kit.window, 0.05, 0.4, 1.2, 0.96, 0.18, 0)
    const roof = kit.group(climate, 0, 1.27, 0); roof.rotation.z = -0.485; kit.box(roof, '#5b4a3c', 2.3, 0.07, 1.86)
    const cells = Array.from({ length: 12 }, (_, i) => { const g = kit.live(roof, -0.8 + (i % 4) * 0.53, 0.08, -0.58 + Math.floor(i / 4) * 0.58); kit.box(g, '#24407c', 0.48, 0.035, 0.52); kit.box(g, '#6f9fe0', 0.49, 0.037, 0.02); kit.box(g, '#6f9fe0', 0.02, 0.037, 0.53); return g })
    // A thermometer as tall as the house, a snowman with opinions, and a very large switch.
    const gauge = kit.live(climate, -1.45, 0, 0.75); kit.box(gauge, '#ffffff', 0.34, 2.25, 0.1); kit.ball(gauge, '#e23b4e', 0.21, 0, 0.18, 0.06, 0.21, 0.1); for (let i = 0; i < 8; i++) kit.box(gauge, '#33394a', 0.09, 0.02, 0.02, 0.1, 0.5 + i * 0.21, 0.055); const mercury = kit.live(gauge, -0.02, 0.2, 0.06); kit.box(mercury, '#e23b4e', 0.1, 1, 0.05)
    const snowman = kit.live(climate, -0.55, 0, 1.6); kit.disk(snowman, '#eef6fa', 0.42, 0.04); const snow = kit.live(snowman); kit.ball(snow, '#ffffff', 0.25, 0, 0.22, 0); kit.ball(snow, '#ffffff', 0.18, 0, 0.55, 0); kit.ball(snow, '#ffffff', 0.13, 0, 0.81, 0); kit.cone(snow, '#ff8a3d', 0.03, 0.16, 0, 0.81, 0.1, 6).rotation.x = Math.PI / 2; for (const s of [-1, 1]) { kit.ball(snow, '#241d2b', 0.02, s * 0.05, 0.86, 0.11); kit.rod(snow, '#6b4a35', [s * 0.15, 0.58, 0], [s * 0.4, 0.72, 0.05], 0.015) } kit.disk(snow, '#24304a', 0.15, 0.02, 0, 0.91, 0); kit.disk(snow, '#24304a', 0.1, 0.14, 0, 0.92, 0)
    const puddle = kit.live(snowman, 0, 0.02, 0); kit.disk(puddle, '#7cc9d8', 0.5, 0.03); kit.disk(puddle, '#24304a', 0.15, 0.02, 0.1, 0.03, 0); kit.disk(puddle, '#24304a', 0.1, 0.14, 0.1, 0.04, 0)
    const lever = kit.live(climate, 0.95, 0, 1.55); kit.box(lever, '#4a5a70', 0.42, 0.34, 0.3); const handle = kit.live(lever, 0, 0.32, 0); kit.rod(handle, '#d9dde4', [0, 0, 0], [0, 0.55, 0], 0.035); kit.ball(handle, '#3fbf6a', 0.1, 0, 0.6, 0)
    const pullers = [0, 1, 2].map((i) => kit.person(climate, 1.35 + i * 0.27, 0.02, 1.6 + 0.07 * (i % 2), { coat: ['#ffc93c', '#e23b4e', '#3fa27a'][i], skin: skins[[3, 0, 2][i]], hair: hairs[[3, 2, 0][i]], size: 1.2, turn: -Math.PI / 2 }))
    act('climate', climate, {
      seconds: 10,
      cues: [[0.4, () => sound.glide(200, 900, { dur: 2.4, vol: 0.06 })], [2, () => sound.hiss({ from: 3000, to: 900, dur: 0.9, vol: 0.08 })], [2.9, () => sound.tune('60 56 53:2', { bpm: 240, voice: 'brass', vol: 0.07 })], [4, () => sound.glide(120, 90, { dur: 0.8, type: 'sawtooth', vol: 0.05 })], [5, () => sound.note(43, { voice: 'wood', vol: 0.35 })], ...Array.from({ length: 6 }, (_, i): [number, () => void] => [5.2 + i * 0.15, () => sound.note(67 + i * 2, { voice: 'glass', dur: 0.3 })]), [6, () => sound.glide(900, 300, { dur: 1.2, vol: 0.05 })], [7.4, () => { sound.tune('72 76 79 84:2', { bpm: 300, voice: 'bell' }); sparks.burst(at(climate, -0.55, 1, 1.6), { n: 30, colors: ['#ffffff', '#cfeaf4'], up: 2 }) }]],
      play(t) {
        const heat = ramp(t, 0.4, 3) * (1 - ramp(t, 5.8, 7.2)), melt = ramp(t, 1.4, 3.1) * (1 - ramp(t, 6.6, 7.4))
        mercury.scale.y = 0.45 + 1.35 * heat; gauge.rotation.z = 0.03 * Math.sin(t * 30) * hold(t, 2.4, 3, 4.6, 5.2)
        snow.visible = melt < 0.97; snow.scale.set(1 + 0.6 * melt, Math.max(0.03, 1 - melt), 1 + 0.6 * melt); snow.rotation.z = 0.15 * Math.sin(t * 5) * hold(t, 7.4, 7.6, 8.8, 9.4); show(puddle, melt)
        const down = hold(t, 4.8, 5.1, 9.2, 9.8), tug = hold(t, 3.4, 3.7, 5, 5.2); handle.rotation.z = 0.6 - 1.5 * down - 0.06 * tug * Math.sin(t * 25)
        pullers.forEach((p, i) => { const come = ramp(t, 2.6 + i * 0.15, 3.3 + i * 0.15), cheer = hold(t, 5.4, 5.7, 8.6, 9); show(p.g, 1.2 * hold(t, 2.5, 2.7, 9.2, 9.8)); p.g.position.set(1.4 + i * 0.27 + 0.7 * (1 - come), 0.02 + 0.16 * cheer * Math.abs(Math.sin(t * 7 + i)), 1.6 + 0.07 * (i % 2)); p.walk(t * 10, 0.6 * hold(t, 2.6, 2.7, 3.2, 3.5)); p.g.rotation.z = -0.3 * tug; p.armL.rotation.set(-1.5 * tug, 0, -2.6 * cheer); p.armR.rotation.set(-1.5 * tug, 0, 2.6 * cheer) })
        cells.forEach((c, i) => { const k = ramp(t, 5.1 + i * 0.09, 5.6 + i * 0.09); c.rotation.x = t > 5 ? TAU * k : 0; c.position.y = 0.08 + 0.35 * hop(k, 0, 1) })
      },
      focus: 0.28, look: [0, 1, 0.8],
    })

    // ---------- Øya ----------
    const stage = kit.live(root, stageAt[0], 0, stageAt[1]); stage.rotation.y = facing(170)
    kit.box(stage, '#3a3448', 3, 0.42, 1.4); kit.box(stage, '#2a2538', 2.8, 1.75, 0.08, 0, 0.42, -0.62); for (const s of [-1, 1]) { kit.box(stage, '#24202f', 0.42, 1.2, 0.4, s * 1.3, 0.42, 0.35); for (const y of [0.65, 1, 1.35]) kit.ball(stage, '#4a4458', 0.13, s * 1.3, y, 0.55, 0.13, 0.04); kit.rod(stage, '#c9ced8', [s * 1.6, 0, 0.6], [s * 1.6, 2.4, 0.6], 0.04); kit.rod(stage, '#c9ced8', [s * 1.6, 0, -0.65], [s * 1.6, 2.2, -0.65], 0.04) }
    const arc: [number, number][] = Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * Math.PI; return [-Math.cos(a) * 1.75, 0.55 * Math.sin(a)] }); kit.cut(stage, '#f2577d', arc, 1.6, 0, 2.2, 0); kit.cut(stage, '#ffc93c', arc.map(([x, y]) => [x * 0.86, y * 0.82]), 1.66, 0, 2.2, 0); kit.sign(stage, 'ØYA', 0.34, 0, 2.38, 0.84, { bg: '#ffc93c', ink: '#24304a', font: '900 100px Arial, sans-serif' })
    const beams = ['#ff5f9f', '#ffd24a', '#5fd6c4', '#8f7fff'].map((c, i) => { const g = kit.live(stage, -1.05 + i * 0.7, 2.15, 0.5); kit.ball(g, kit.glow(c, c, 1.6), 0.09); const m = new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.3, depthWrite: false, blending: T.AdditiveBlending }); const ray = kit.live(g); kit.cone(ray, m, 0.42, 2.1, 0, -2.1, 0, 16); return { g, ray } })
    const band = [[-0.7, '#5fd6c4', 3], [0, '#ff5f9f', 0], [0.75, '#ffd24a', 1]].map(([x, c, s], i) => { const p = kit.person(stage, x as number, 0.42, i === 1 ? 0.35 : 0, { coat: c as string, skin: skins[s as number], hair: hairs[i], size: 1.35 }); if (i !== 1) { kit.ball(p.g, '#e8553a', 0.09, 0.02, 0.2, 0.12, 0.07, 0.03); kit.rod(p.g, '#8a5a36', [0, 0.22, 0.13], [0.26, 0.34, 0.13], 0.014) } else kit.rod(p.g, '#24202f', [0, 0, 0.16], [0, 0.4, 0.14], 0.01); return p })
    const crowd = Array.from({ length: 15 }, (_, i) => { const g = kit.live(stage, -1.5 + (i % 5) * 0.75 + (Math.floor(i / 5) % 2) * 0.3, 0, 1.35 + Math.floor(i / 5) * 0.52), c = petals[(i * 3) % 8]; g.scale.setScalar(1.25); kit.lathe(g, c, [[0, 0], [0.11, 0], [0.09, 0.2], [0, 0.34]], 0, 0.05, 0, 9); kit.ball(g, skins[i % 5], 0.085, 0, 0.42, 0); kit.ball(g, hairs[i % 4], 0.09, 0, 0.45, -0.02, 0.075); for (const s of [-1, 1]) { kit.rod(g, c, [s * 0.08, 0.3, 0], [s * 0.16, 0.52, 0.02], 0.026); kit.ball(g, skins[i % 5], 0.03, s * 0.165, 0.54, 0.02) } return g })
    const isle = kit.live(stage); kit.ball(isle, '#7cc9d8', 0.62, 0, 0, 0, 0.09, 0.42); kit.ball(isle, '#ffe2a0', 0.45, 0, 0.08, 0, 0.12, 0.3); kit.tube(isle, '#96714c', [[-0.15, 0.12, 0], [-0.1, 0.4, 0], [0.02, 0.68, 0]], 0.04); const top = kit.group(isle, 0.02, 0.66, 0); fronds(top, 7, 0.42); const surfer = kit.person(isle, 0.2, 0.16, 0.05, { coat: '#ff8a3d', skin: skins[1], hair: hairs[0], size: 1.15 })
    act('oya', stage, {
      seconds: 10,
      cues: [[0.2, () => sound.tune('50:.5 50:.5 62 50:.5 50:.5 60 50:.5 50:.5 57 58 57:.5 53 50:.5 50:.5 62 50:.5 50:.5 65 64 62 60 57:2', { bpm: 172, voice: 'brass', vol: 0.07 })], ...Array.from({ length: 24 }, (_, i): [number, () => void] => [0.2 + i * 0.349, () => i % 2 ? sound.hiss({ from: 3500, to: 2500, dur: 0.1, vol: 0.12 }) : sound.note(33, { voice: 'wood', vol: 0.32, dur: 0.12 })]), ...[1, 4, 7.4].map((s): [number, () => void] => [s, () => sparks.burst(at(stage, 0, 2.2, 1), { n: 34, colors: petals, up: 2, speed: 2 })])],
      play(t) {
        const k = hold(t, 0.1, 0.6, 9, 9.8), beat = Math.abs(Math.sin((t - 0.2) * 9))
        crowd.forEach((g, i) => { show(g, 1.25 * hold(t, 0.05 * (i % 5), 0.4 + 0.05 * (i % 5), 9.2, 9.8)); g.position.y = 0.14 * k * Math.abs(Math.sin((t - 0.2) * 9 + (i % 3) * 0.5)); g.rotation.y = Math.PI + 0.3 * Math.sin(t * 3 + i); g.rotation.z = 0.12 * Math.sin(t * 4.5 + i) })
        band.forEach((p, i) => { p.g.position.y = 0.42 + 0.12 * k * beat * (i === 1 ? 1 : 0.5); p.g.rotation.y = 0.4 * k * Math.sin(t * 2 + i); p.armR.rotation.set(-1 + 0.5 * k * Math.sin(t * 18), 0, i === 1 ? 2 * k : 0); p.armL.rotation.x = -1.2; p.head.rotation.x = 0.25 * k * beat })
        beams.forEach(({ g, ray }, i) => { ray.visible = k > 0.02; ray.scale.setScalar(Math.max(tiny, k)); g.rotation.set(-0.45 * k, 0, 0.5 * k * Math.sin(t * 2.2 + i * 1.5)) })
        const c = part(t, 2.2, 8.6); isle.visible = c > 0 && c < 1; isle.scale.setScalar(Math.max(tiny, 1.25 * hold(c, 0, 0.08, 0.92, 1))); isle.position.set(lerp(-1.9, 1.9, c), 0.88 + 0.1 * Math.abs(Math.sin((t - 0.2) * 9)), 1.95 + 0.25 * Math.sin(t * 1.4)); isle.rotation.set(0, 0.4 * Math.sin(t), 0.1 * Math.sin(t * 5)); surfer.armL.rotation.z = -2.3 + 0.3 * Math.sin(t * 9); surfer.armR.rotation.z = 2.3 + 0.3 * Math.sin(t * 9)
      },
      focus: 0.28, look: [0, 1.2, 1],
    })

    // ---------- the old Munch Museum, and the deal ----------
    const old = kit.live(root, munchAt[0], 0.02, munchAt[1]); old.rotation.y = facing(176)
    kit.box(old, '#d9d5cb', 1.5, 1, 1.5, 0.45, 0, -1.2); kit.box(old, '#b9b4a8', 1.6, 0.12, 1.6, 0.45, 1, -1.2)
    kit.box(old, '#d9d5cb', 2.9, 0.85, 1.4); kit.box(old, '#b9b4a8', 3.05, 0.14, 1.55, 0, 0.85, 0); kit.box(old, kit.window, 2.2, 0.4, 0.05, -0.2, 0.2, 0.7); for (let i = 0; i < 8; i++) kit.box(old, '#8f8a80', 0.05, 0.85, 0.08, -1.3 + i * 0.37, 0, 0.71); kit.box(old, '#5a4a44', 0.34, 0.6, 0.08, 1.15, 0, 0.71)
    const scroll = kit.live(old, 0.1, 1.05, 0.35), paper = kit.live(scroll, 0, 2.15, 0); kit.box(paper, '#fff6df', 1.25, 1.9, 0.04, 0, -1.9, 0); for (const s of [0, 1]) { const r = kit.disk(s ? scroll : paper, '#c9a45a', 0.09, 1.5, -0.75, s ? 2.15 : -1.9, 0); r.rotation.z = -Math.PI / 2 } for (let i = 0; i < 11; i++) for (const c of [0, 1]) kit.box(paper, '#b7a88a', 0.32, 0.03, 0.02, -0.22 + c * 0.6, -0.3 - i * 0.145, 0.025)
    const ticks = Array.from({ length: 22 }, (_, i) => { const g = kit.live(paper, -0.47 + Math.floor(i / 11) * 0.6, -0.29 - (i % 11) * 0.145, 0.04), c = i === 15 ? '#e23b4e' : '#2f9a55'; if (i === 15) { kit.rod(g, c, [-0.04, -0.04, 0], [0.04, 0.05, 0], 0.014); kit.rod(g, c, [-0.04, 0.05, 0], [0.04, -0.04, 0], 0.014) } else { kit.rod(g, c, [-0.045, 0, 0], [-0.01, -0.04, 0], 0.014); kit.rod(g, c, [-0.01, -0.04, 0], [0.06, 0.06, 0], 0.014) } return g })
    const lorry = kit.live(old, 0.5, 0, 1.25); kit.box(lorry, '#f4f1ea', 0.95, 0.62, 0.52, -0.2, 0.14, 0); kit.box(lorry, '#3f6ea8', 0.32, 0.42, 0.5, 0.48, 0.14, 0); kit.box(lorry, '#cfe9ef', 0.33, 0.16, 0.42, 0.49, 0.36, 0); for (const x of [-0.45, 0.42]) for (const s of [-1, 1]) { const w = kit.disk(lorry, '#22202b', 0.1, 0.06, x, 0.1, s * 0.24 - 0.03, 0.1, 12); w.rotation.x = Math.PI / 2 }
    const art = [0, 1, 2].map((i) => { const g = kit.live(old); kit.box(g, '#d9a53c', 0.46, 0.4, 0.05); kit.box(g, ['#f07a35', '#5a86a8', '#6b9a55'][i], 0.38, 0.32, 0.06, 0, 0.04, 0); kit.ball(g, ['#ecdca8', '#fff3c8', '#e23b4e'][i], 0.06, 0.03, 0.18, 0.03, 0.09, 0.015); kit.rod(g, '#33394a', [-0.17, 0.1, 0.035], [0.17, 0.17, 0.035], 0.012); return g })
    const gifts = [kit.live(old, -1.05, 0.99, 0.25), kit.live(old, 1.25, 0.99, 0.25), kit.live(old, -0.15, 0, 1.35)]
    kit.box(gifts[0], '#f4f1ea', 1, 0.2, 0.7); kit.box(gifts[0], '#4fc0dc', 0.88, 0.03, 0.58, 0, 0.19, 0); kit.tube(gifts[0], '#ff8a3d', [[-0.42, 0.95, -0.2], [-0.25, 0.75, 0.1], [-0.05, 0.5, 0], [0.1, 0.24, 0.05]], 0.06); kit.rod(gifts[0], '#8f8a80', [-0.42, 0.2, -0.2], [-0.42, 0.95, -0.2], 0.03); const swim = kit.live(gifts[0], 0.2, 0.22, 0.08); kit.ball(swim, skins[1], 0.1, 0, 0.09, 0); kit.ball(swim, '#ffc93c', 0.1, 0, 0.13, -0.01, 0.075); kit.ring(swim, '#f2577d', 0.14, 0.05, 0, 0.02, 0).rotation.x = Math.PI / 2
    kit.rod(gifts[1], '#8f8a80', [0, 0, 0], [0, 0.6, 0], 0.035); const metro = kit.disk(gifts[1], '#2f6fb5', 0.27, 0.06, 0, 0.82, -0.03, 0.27, 24); metro.rotation.x = Math.PI / 2; metro.position.y = 0.82; kit.box(gifts[1], '#ffffff', 0.3, 0.07, 0.03, 0, 0.9, 0.035); kit.box(gifts[1], '#ffffff', 0.08, 0.27, 0.03, 0, 0.66, 0.035)
    tree(gifts[2], 0, -0.2, 1.3, 0, '#f3a6bf'); for (const s of [-1, 1]) { kit.rod(gifts[2], '#e23b4e', [s * 0.3, 0, 0.35], [s * 0.3, 0.6, 0.35], 0.025) } kit.rod(gifts[2], '#e23b4e', [-0.3, 0.6, 0.35], [0.3, 0.6, 0.35], 0.025); const swing = kit.live(gifts[2], 0, 0.6, 0.35); for (const s of [-1, 1]) kit.rod(swing, '#33394a', [s * 0.1, 0, 0], [s * 0.1, -0.42, 0], 0.01); kit.box(swing, '#ffc93c', 0.24, 0.03, 0.12, 0, -0.44, 0)
    act('deal', old, {
      seconds: 12,
      cues: [[0.4, () => sound.tune('57 60 64', { bpm: 240, voice: 'wood' })], [2.5, () => sound.glide(70, 140, { dur: 1.4, type: 'sawtooth', vol: 0.09 })], [4, () => sound.hiss({ from: 2600, to: 1400, dur: 0.7, vol: 0.09 })], ...Array.from({ length: 22 }, (_, i): [number, () => void] => [4.9 + i * 0.13, () => i === 15 ? sound.note(41, { voice: 'brass', dur: 0.25 }) : sound.note(72 + (i % 8), { voice: 'wood', dur: 0.06, vol: 0.09 })]), ...[5.4, 6.4, 7.4].map((s, i): [number, () => void] => [s, () => { sound.note(55 + i * 4, { voice: 'bell' }); sparks.burst(gifts[i].getWorldPosition(new T.Vector3()).add(new T.Vector3(0, 0.3, 0)), { n: 20, colors: i ? petals : ['#4fc0dc', '#ffffff'], up: 2 }) }]), [8.4, () => sound.tune('67 72 76 79:2', { bpm: 280, voice: 'brass', vol: 0.08 })]],
      play(t) {
        const run = t > 0
        art.forEach((g, i) => { const k = ramp(t, 0.4 + i * 0.55, 1.5 + i * 0.55); g.visible = k > 0 && k < 1; g.position.set(lerp(-0.95, -0.2, k), 0.12 + 0.85 * hop(k, 0, 1), lerp(0.85, 1.25, k)); g.scale.setScalar(1.35 * (1 - 0.4 * part(k, 0.8, 1))); g.rotation.z = 0.2 * Math.sin(t * 9 + i) })
        const gone = ramp(t, 2.5, 4.2), back = ramp(t, 11, 11.9); lorry.position.x = run ? 0.5 + 3 * gone : 0.5; lorry.visible = !run || gone < 1 || back > 0; if (back > 0) lorry.position.x = 0.5; lorry.scale.setScalar(run ? Math.max(tiny, back > 0 ? back : 1 - ramp(t, 3.7, 4.2)) : 1); lorry.position.y = 0.03 * Math.abs(Math.sin(t * 14)) * hold(t, 2.3, 2.5, 4, 4.2)
        const unroll = hold(t, 4, 4.8, 10.4, 11.1); scroll.visible = unroll > 0.01; paper.scale.y = Math.max(tiny, unroll); scroll.position.y = 1.05 + 0.1 * boing(t, 4.8, 14, 4)
        ticks.forEach((g, i) => show(g, 1.35 * pop(part(t, 4.9 + i * 0.13, 5.05 + i * 0.13))))
        gifts.forEach((g, i) => show(g, 1.15 * pop(part(t, 5.4 + i, 5.8 + i)) * (1 - ramp(t, 10.4 + i * 0.15, 11 + i * 0.15)))); swim.rotation.y = t * 2; swim.position.set(0.2 + 0.12 * Math.cos(t * 3), 0.22 + 0.04 * Math.sin(t * 7), 0.08 + 0.1 * Math.sin(t * 3)); swing.rotation.x = 0.8 * Math.sin(t * 4)
      },
      focus: 0.28, look: [0.2, 1.4, 0.4], photo: 8.8,
    })

    // ---------- Kampen ----------
    const town = kit.live(root, kampenAt[0], 0, kampenAt[1]), rise = kit.hill(town, 0, 0, 2.7, 0.75, { colors: ['#94c56c', '#86ba62'], rough: 0.04, seed: 2 })
    const homes = ([[-1.1, 0.75, '#e2a63c'], [0.05, 0.95, '#c8553d'], [1.2, 0.7, '#f4f1ea'], [-0.75, -0.45, '#5f8f9f'], [1.1, -0.5, '#8fb06a']] as const).map(([x, z, c], i) => { const y = Math.max(0, Math.min(rise(x, z + 0.4), rise(x, z - 0.4), rise(x, z))) - 0.03, g = kit.live(town, x, y, z); g.rotation.y = -0.1 + 0.12 * (i % 3); kit.box(g, '#a9a295', 0.86, 0.6, 0.86, 0, -0.55, 0); kit.house(g, c, 0, 0, { w: 0.8, d: 0.8, h: 0.62, y: 0.03 }); return g })
    const brick = kit.live(town, 0.2, rise(0.2, -0.75) - 0.05, -0.85); kit.block(brick, '#b5563f', 1, 1.45, 0.8, 0, 0, { floors: 4, roof: '#5b5560' }); kit.box(brick, '#a9a295', 1.04, 0.6, 0.84, 0, -0.58, 0); for (const x of [-0.3, 0.3]) kit.box(brick, '#8a4030', 0.14, 0.32, 0.14, x, 1.5, -0.15)
    for (const [x, z] of [[-1.9, 0.2], [1.95, 0.3], [-2, -0.9], [2.2, 1.2]]) tree(town, x, z, 0.8, rise(x, z) - 0.03, greens[Math.floor(dice(x, z) * 4)])
    const clerk = kit.person(town, -2.4, 0, 1.7, { coat: '#26222f', trousers: '#26222f', hair: '#26222f', size: 1.45 }); kit.disk(clerk.head, '#26222f', 0.13, 0.02, 0, 0.12, 0); kit.disk(clerk.head, '#26222f', 0.09, 0.2, 0, 0.13, 0); kit.ball(clerk.head, '#8a8a90', 0.055, 0, 0.02, 0.06, 0.02, 0.03)
    const post = kit.live(town); kit.box(post, '#f4f1ea', 0.13, 0.8, 0.13); kit.box(post, '#24304a', 0.14, 0.16, 0.14, 0, 0.3, 0); kit.sign(post, '1878', 0.32, 0, 0.92, 0.08, { bg: '#24304a', ink: '#ffe9c8' })
    const builders = [[-0.55, 1.75], [1.3, 1.72]].map(([x, z], i) => { const p = kit.person(town, x, rise(x, z), z, { coat: i ? '#5a86e8' : '#d9763c', hat: i ? '#ffc93c' : '#6b4a35', skin: skins[i], size: 1.25, turn: Math.PI + (i ? 0.4 : -0.3) }), h = kit.live(p.armR, 0.03, -0.15, 0); kit.rod(h, '#a06c42', [0, 0, 0], [0, 0, 0.2], 0.014); kit.box(h, '#6b7280', 0.05, 0.11, 0.06, 0, -0.055, 0.2); return p })
    act('kampen', town, {
      seconds: 11,
      cues: [[0.1, () => sound.hiss({ from: 700, to: 300, dur: 0.4 })], ...Array.from({ length: 20 }, (_, i): [number, () => void] => [1 + i * 0.24, () => sound.note(i % 2 ? 71 : 67, { voice: 'wood', dur: 0.05, vol: 0.14 })]), ...[1.4, 2.5, 3.5, 4.4, 5.2].map((s, i): [number, () => void] => [s, () => { sound.note(48 + i * 3, { voice: 'wood', vol: 0.25 }); sparks.burst(homes[i].getWorldPosition(new T.Vector3()), { n: 16, colors: ['#e9d2a0', '#c9a45a'], up: 1.6 }) }]), [6.3, () => { sound.note(40, { voice: 'wood', vol: 0.4 }); sound.note(67, { voice: 'bell' }) }], [7.4, () => { sound.tune('48 48 48', { bpm: 300, voice: 'brass' }); sparks.burst(brick.getWorldPosition(new T.Vector3()).add(new T.Vector3(0, 0.8, 0)), { n: 26, colors: ['#b5563f', '#8a4030'], up: 2 }) }], [8.6, () => sound.tune('72 76 72', { bpm: 300, voice: 'glass' })]],
      play(t) {
        const run = t > 0
        homes.forEach((g, i) => { const s = [1.4, 2.5, 3.5, 4.4, 5.2][i]; show(g, run ? (1 - ramp(t, 0, 0.35)) + pop(part(t, s, s + 0.45)) * (t > s ? 1 : 0) : 1) })
        show(brick, run ? (1 - ramp(t, 0, 0.35)) + pop(part(t, 7.3, 7.9)) * (t > 7.3 ? 1 : 0) : 1)
        const walk = part(t, 1, 6), planted = t > 6.2; show(clerk.g, 1.45 * hold(t, 0.8, 1.1, 10, 10.6)); clerk.g.position.set(lerp(-3, -1.75, walk), Math.max(0.02, rise(lerp(-3, -1.75, walk), 1.8)), 1.8); clerk.g.rotation.y = lerp(Math.PI / 2, 0.35, ramp(t, 5.9, 6.3)); clerk.walk(t * 6, walk < 1 ? 0.5 : 0); clerk.armR.rotation.x = -1.3 * (1 - ramp(t, 6.2, 6.6)); clerk.armL.rotation.z = -2.4 * hold(t, 8.6, 9, 9.6, 10); clerk.armL.rotation.x = 0
        show(post, 1.15 * hold(t, 0.8, 1.1, 10, 10.6)); post.position.set(clerk.g.position.x + (planted ? 0.42 : 0.3), clerk.g.position.y + (planted ? -0.03 : 0.35 + 0.35 * hop(t, 5.8, 6.3)) * 1, 1.95)
        builders.forEach((p, i) => { show(p.g, 1.25 * hold(t, 0.4, 0.8, 9.8, 10.4)); const work = hold(t, 0.9, 1, 5.6, 5.8); p.armR.rotation.x = -1.4 - 0.9 * work * Math.sin(t * 13 + i); const x = lerp([-0.55, 1.3][i], [-0.25, 0.75][i], 0.5 + 0.5 * Math.sin(t * 1.6 + i * 2) * work); p.g.position.set(x, rise(x, 1.75), 1.75); p.g.rotation.y = lerp(Math.PI, i ? -0.6 : -1, ramp(t, 6.2, 6.6)); const hey = hold(t, 8.4, 8.8, 9.6, 10); p.armL.rotation.z = -2.6 * hey; p.armR.rotation.z = 2.6 * hey })
      },
      focus: 0.28, look: [-0.4, 0.9, 0.6],
    })

    // ---------- the city farm, and the heap ----------
    const farm = kit.group(root, farmAt[0] - 3.1, 0, farmAt[1] - 7.9)
    const barn = kit.group(farm, 4.9, 0, 7.5); barn.rotation.y = -0.5
    kit.house(barn, '#b8402f', 0, 0, { w: 1, d: 1.1, h: 0.75, roof: '#4a4450', chimney: false }); kit.box(barn, '#fff8ec', 0.5, 0.6, 0.05, 0.12, 0, 0.56); kit.box(barn, '#8a2f22', 0.42, 0.55, 0.07, 0.12, 0, 0.56)
    kit.area(farm, '#b5d67c', [[1.2, 7.2], [2.4, 6.4], [3.8, 6.7], [4.3, 8], [3.6, 9.2], [2, 9.4]], { h: 0.035 })
    const sheep = kit.live(farm, 2.5, 0.04, 7.75); kit.ball(sheep, '#f6f1e4', 0.26, 0, 0.33, 0, 0.2, 0.19); for (const x of [-0.13, 0.13]) for (const s of [-1, 1]) kit.rod(sheep, '#3a3036', [x, 0, s * 0.08], [x, 0.22, s * 0.08], 0.028); const muzzle = kit.live(sheep, 0.25, 0.4, 0); kit.ball(muzzle, '#3a3036', 0.11, 0.03, 0, 0, 0.09, 0.075); kit.ball(muzzle, '#f6f1e4', 0.075, -0.02, 0.08, 0, 0.05); for (const s of [-1, 1]) { kit.ball(muzzle, '#3a3036', 0.05, -0.03, 0.03, s * 0.09, 0.02, 0.05); kit.ball(muzzle, '#fff', 0.02, 0.09, 0.035, s * 0.045) }
    const heap = kit.live(farm, 4, 0, 8.15); for (const [x, y, z, r] of [[0, 0.08, 0, 0.3], [0.18, 0.06, 0.12, 0.22], [-0.17, 0.05, 0.1, 0.2], [0.02, 0.24, 0, 0.2], [0.03, 0.38, 0, 0.11]]) kit.ball(heap, y > 0.2 ? '#7a5230' : '#654226', r, x, y, z, r * 0.75); kit.rod(heap, '#c9a45a', [0.12, 0.3, 0], [0.35, 0.85, -0.1], 0.02); for (const [x, z] of [[-0.12, 0.2], [0.15, 0.25]]) kit.rod(heap, '#e8cf7a', [x - 0.08, 0.2, z], [x + 0.08, 0.24, z], 0.01)
    const kid = kit.person(farm, 0, 0.04, 0, { coat: '#ffc93c', trousers: '#3f6ea8', skin: skins[2], hair: hairs[0], size: 1.25 }), barrow = kit.live(kid.g, 0, 0, 0.3); kit.box(barrow, '#3fa27a', 0.22, 0.1, 0.28, 0, 0.14, 0.05); kit.ball(barrow, '#654226', 0.12, 0, 0.24, 0.05, 0.08); const wheel = kit.disk(barrow, '#22202b', 0.06, 0.04, 0, 0.06, 0.22, 0.06, 10); wheel.rotation.z = Math.PI / 2; for (const s of [-1, 1]) kit.rod(barrow, '#a06c42', [s * 0.09, 0.17, 0.1], [s * 0.1, 0.2, -0.22], 0.012)
    const trail: [number, number][] = [[3.5, 7.75], [3.25, 7.1], [2.6, 6.85], [1.9, 7.05], [1.55, 7.7], [1.85, 8.4], [2.45, 8.75], [3.1, 8.85]], run = new T.CatmullRomCurve3(trail.map(([x, z]) => new T.Vector3(x, 0.04, z)))
    const meadow = Array.from({ length: 22 }, (_, i) => { const k = ((i + 0.5) / 22) * 0.74, v = run.getPointAt(k), g = kit.live(farm, v.x + 0.36 * (dice(i, 1) - 0.5), 0.03, v.z + 0.36 * (dice(i, 2) - 0.5)), h = 0.45 + 0.3 * dice(i, 3); kit.rod(g, '#4c9a3f', [0, 0, 0], [0, h, 0], 0.02); for (const s of [-1, 1]) kit.ball(g, '#5fb04a', 0.1, s * 0.08, h * 0.4, 0, 0.02, 0.04).rotation.z = s * 0.6; for (let j = 0; j < 6; j++) { const a = (j / 6) * TAU; kit.ball(g, petals[(i * 3) % 8], 0.06, Math.cos(a) * 0.08, h, Math.sin(a) * 0.08, 0.03) } kit.ball(g, '#ffd24a', 0.05, 0, h + 0.02, 0, 0.04); return { g, k } })
    const snack = meadow.map((m) => m.g).sort((a, b) => Math.hypot(a.position.x - 3, a.position.z - 7.7) - Math.hypot(b.position.x - 3, b.position.z - 7.7))[0]
    let steam = 0
    secret('dung', heap, {
      seconds: 10,
      cues: [[0.2, () => { sound.hiss({ from: 400, to: 250, dur: 0.3, vol: 0.2 }); sparks.burst(at(heap, 0, 0.5, 0), { n: 18, colors: ['#654226', '#7a5230', '#e8cf7a'], up: 2 }) }], [0.8, () => sound.tune('60:.5 64:.5 67:.5 64:.5 65:.5 69:.5 72:.5 69:.5 67:.5 71:.5 74:.5 71:.5 72:.5 76:.5 79:1 76:.5 72:.5 79:.5 77:.5 74:.5 71:.5 72:2', { bpm: 170, voice: 'wood', vol: 0.12 })], ...[1.6, 2.4, 3.2, 4, 4.8].map((s, i): [number, () => void] => [s, () => sound.note(76 + i * 2, { voice: 'glass' })]), [7, () => { sound.glide(330, 270, { dur: 0.5, type: 'sawtooth', vol: 0.06 }) }], [7.7, () => sound.hiss({ from: 2400, to: 1500, dur: 0.2 })]],
      play(t) {
        heap.scale.y = 1 - 0.1 * hold(t, 0.2, 0.4, 0.5, 0.8) - 0.25 * hold(t, 0.8, 1.2, 9, 9.8)
        const k = ramp(t, 0.9, 5.6), v = run.getPointAt(Math.min(0.999, k)), d = run.getTangentAt(Math.min(0.999, k)); show(kid.g, 1.25 * hold(t, 0.3, 0.7, 9, 9.6)); kid.g.position.set(v.x, 0.04 + 0.05 * Math.abs(Math.sin(t * 10)) * (k > 0 && k < 1 ? 1 : 0), v.z); kid.g.rotation.y = lerp(face(d.x, d.z), 0, ramp(t, 5.6, 6)); kid.walk(t * 11, k > 0 && k < 1 ? 0.7 : 0)
        const cheer = hold(t, 6, 6.3, 8.6, 9); kid.armL.rotation.set(-1.1 * (1 - cheer), 0, -2.6 * cheer); kid.armR.rotation.set(-1.1 * (1 - cheer), 0, 2.6 * cheer)
        meadow.forEach(({ g, k: q }, i) => { const s = 1.4 + q * 4.2, eaten = g === snack ? 1 - ramp(t, 7.6, 7.9) : 1; show(g, 1.25 * pop(part(t, s, s + 0.45)) * (1 - ramp(t, 9, 9.8)) * eaten); g.rotation.z = 0.1 * Math.sin(t * 3 + i) })
        const graze = hold(t, 7, 7.5, 8.8, 9.4); muzzle.rotation.z = -0.25 * graze + 0.12 * graze * Math.sin(t * 18); sheep.position.y = 0.04 + 0.12 * hop(t, 6.6, 7); sheep.rotation.y = graze * Math.atan2(sheep.position.z - snack.position.z, snack.position.x - sheep.position.x); sheep.position.x = 2.5 + 0.25 * graze
      },
      idle(t, dt) { muzzle.rotation.z = -0.5 * Math.max(0, Math.sin(t * 0.7)); if ((steam += dt) > 0.7) { steam = 0; sparks.burst(at(heap, 0, 0.55, 0), { n: 1, colors: ['#f4efe2'], up: 0.5, speed: 0.05, gravity: -0.15, life: 1.5, size: 0.06 }) } },
      focus: 0.22, look: [-1.3, 0.7, -0.6], photo: 6.6,
    })

    // ---------- the new Tøyenbadet, and the football pitch on Caltexløkka ----------
    const bath = kit.live(root, bathAt[0], 0, bathAt[1]); bath.rotation.y = facing(188)
    kit.box(bath, '#d8b98c', 2.5, 0.95, 1.5, 0, 0, -0.75); kit.box(bath, '#f4f1ea', 2.6, 0.1, 1.6, 0, 0.95, -0.75); kit.box(bath, '#d8b98c', 1, 0.45, 0.9, 0.6, 1.05, -0.9); kit.box(bath, '#f4f1ea', 1.08, 0.08, 0.98, 0.6, 1.5, -0.9)
    kit.box(bath, kit.window, 2.2, 0.55, 0.05, 0, 0.15, 0.01); for (let i = 0; i < 9; i++) kit.box(bath, '#a98458', 0.045, 0.7, 0.05, -1.12 + i * 0.28, 0.1, 0.03); for (const s of [-1, 1]) kit.box(bath, kit.window, 0.05, 0.5, 1.1, s * 1.26, 0.2, -0.75); kit.sign(bath, 'TØYENBADET', 0.2, -0.45, 0.84, 0.035, { bg: '#1f6f8f', ink: '#ffffff' })
    kit.box(bath, '#e9e2d2', 2.7, 0.08, 1.75, 0, 0, 0.95); kit.box(bath, '#f8fbfb', 1.5, 0.035, 1.15, -0.45, 0.07, 1.1); const pools = kit.water('#3fb4d4', '#b8ecf4'); kit.box(bath, pools, 1.4, 0.04, 1.05, -0.45, 0.075, 1.1); kit.box(bath, '#f8fbfb', 0.8, 0.035, 0.7, 0.85, 0.07, 1.35); kit.box(bath, pools, 0.7, 0.04, 0.6, 0.85, 0.075, 1.35)
    for (const x of [-0.8, -0.45, -0.1]) for (let i = 0; i < 6; i++) kit.ball(bath, i % 2 ? '#ffffff' : '#e23b4e', 0.022, x, 0.12, 0.68 + i * 0.17)
    // The slide starts on a tower by the wall and takes its time.
    const chute = [[-1.5, 1.5, 0.2], [-1.75, 1.32, 0.7], [-1.62, 1.08, 1.25], [-1.2, 0.86, 1.1], [-1.25, 0.66, 0.6], [-1.6, 0.48, 0.65], [-1.62, 0.32, 1.2], [-1.05, 0.2, 1.3]] as P3[]; kit.tube(bath, '#ff8a3d', chute, 0.085); const glide = new T.CatmullRomCurve3(chute.map((v) => new T.Vector3(...v)))
    for (const [x, y, z] of [[-1.5, 1.4, 0.2], [-1.62, 1, 1.25], [-1.25, 0.6, 0.6]]) kit.rod(bath, '#8f8a80', [x, 0, z], [x, y, z], 0.03); for (let i = 0; i < 7; i++) kit.box(bath, '#c9ced8', 0.2, 0.025, 0.09, -1.32, 0.18 + i * 0.18, -0.02 + i * 0.025)
    kit.rod(bath, '#c9ced8', [1.18, 0, 0.72], [1.18, 1.15, 0.72], 0.05); for (const y of [0.5, 0.95]) kit.box(bath, '#ffffff', 0.34, 0.04, 0.6, 1.05, y, 0.88)
    const bathers = Array.from({ length: 6 }, (_, i) => { const g = kit.live(bath); kit.ball(g, skins[i % 5], 0.085, 0, 0.1, 0); kit.ball(g, petals[(i * 3 + 1) % 8], 0.09, 0, 0.135, -0.012, 0.07); kit.ball(g, petals[(i * 3) % 8], 0.075, 0, 0.0, 0, 0.07, 0.06); for (const s of [-1, 1]) kit.rod(g, skins[i % 5], [s * 0.05, 0.02, 0], [s * 0.15, 0.16, 0.02], 0.022); return g })
    const winter = kit.live(bath), flakes = kit.live(winter); kit.box(winter, '#f6fafc', 2.66, 0.05, 1.66, 0, 1.05, -0.75); kit.box(winter, '#f6fafc', 1.1, 0.04, 1, 0.6, 1.58, -0.9); for (const [x, z, w, d] of [[0, 1.78, 2.7, 0.18], [1.28, 0.95, 0.14, 1.75], [0.35, 0.95, 0.12, 1.6]]) kit.box(winter, '#f6fafc', w, 0.05, d, x, 0.07, z); for (let i = 0; i < 60; i++) kit.ball(flakes, kit.lit('#ffffff'), 0.024, dice(i) * 3.6 - 1.8, dice(i, 2) * 2.6, dice(i, 3) * 3 - 0.9)
    const start = [0, 1, 2, 3, 4].map((i) => 1.3 + i * 0.85), splash = (x: number, z: number, n = 22) => () => { sound.hiss({ from: 1900, to: 400, dur: 0.4, vol: 0.18 }); sparks.burst(at(bath, x, 0.2, z), { n, colors: ['#ffffff', '#9fe0ee', '#4fc0dc'], up: n > 30 ? 3 : 1.7 }) }
    let mist = 0
    act('bath', bath, {
      seconds: 11,
      cues: [[0.2, () => sound.tune('84 91 88 96', { bpm: 420, voice: 'glass', vol: 0.05 })], ...start.map((s, i): [number, () => void] => [s, () => sound.glide(760 + i * 60, 260, { dur: 1.5, vol: 0.05 })]), ...start.map((s, i): [number, () => void] => [s + 1.6, splash(-0.75 + 0.15 * i, 1.25)]), [7.3, () => sound.note(52, { voice: 'wood', vol: 0.2 })], [7.6, () => sound.glide(300, 900, { dur: 0.7, vol: 0.06 })], [8.35, splash(0.85, 1.35, 60)], [8.5, () => sound.tune('67 72 76 79:2', { bpm: 320, voice: 'brass', vol: 0.08 })]],
      play(t, dt) {
        const cold = hold(t, 0.1, 0.8, 10, 10.8); winter.visible = cold > 0.01; winter.scale.y = 1; flakes.visible = cold > 0.2; flakes.position.y = 0.5 - ((t * 0.55) % 0.5); flakes.position.x = 0.1 * Math.sin(t * 1.5)
        bathers.forEach((g, i) => {
          const last = i === 5, s = last ? 7.3 : start[i], k = part(t, s, s + 1.6), away = 1 - ramp(t, 10.1, 10.7), home = [-0.95 + 0.25 * i, 1.5 - 0.17 * i]
          show(g, 1.25 * hold(t, last ? 0.5 : 0.6 + i * 0.1, last ? 0.8 : 0.9 + i * 0.1, 20, 21) * away)
          if (last) { const j = part(t, 7.6, 8.35), under = hold(t, 8.35, 8.4, 8.7, 8.9); g.position.set(lerp(0.98, 0.85, j), t < 7.6 ? 1.06 + 0.06 * Math.abs(Math.sin(t * 5)) * (t > 7 ? 2 : 0) : lerp(1.06, 0.16, j) + 0.7 * hop(j, 0, 1) - 0.4 * under + (j === 1 ? 0.02 * Math.sin(t * 5) : 0), lerp(1, 1.35, j)); g.rotation.set(j > 0 && j < 1 ? j * TAU : 0, 0, 0); return }
          if (k <= 0) { g.position.set(-1.32 - 0.02 * i, 1.55 - 0.26 * Math.max(0, i - (t > start[0] ? (t - start[0]) / 0.85 : 0)), 0.18 - 0.05 * i); g.rotation.set(0, Math.PI, 0); return }
          if (k < 1) { glide.getPointAt(k * k * 0.5 + k * 0.5, g.position); g.position.y += 0.1; g.rotation.set(-0.5, k * 9, 0); return }
          const swim = ramp(t, s + 1.6, s + 2.4), wow = hold(t, 8.35, 8.6, 9.4, 9.8); g.position.set(lerp(-0.95, home[0], swim), 0.13 + 0.025 * Math.sin(t * 4 + i) + 0.14 * wow * Math.abs(Math.sin(t * 9 + i)), lerp(1.3, home[1], swim)); g.rotation.set(0, lerp(1.5, 0.6 * Math.sin(t + i), swim), 0)
        })
        if (t > 0.5 && t < 10 && (mist += dt) > 0.14) { mist = 0; sparks.burst(at(bath, -1.05 + 1.2 * Math.random(), 0.2, 0.7 + 0.8 * Math.random()), { n: 1, colors: ['#ffffff'], up: 0.4, speed: 0.05, gravity: -0.12, life: 1.5, size: 0.08 }) }
      },
      focus: 0.19, look: [-0.2, 0.7, 0.6], photo: 5.2,
    })
    const turf = kit.group(root, pitchAt[0], 0.03, pitchAt[1]); turf.rotation.y = -0.28; kit.box(turf, '#5fae58', 2.8, 0.03, 1.8); for (const [w, d, x, z] of [[2.6, 0.04, 0, 0.8], [2.6, 0.04, 0, -0.8], [0.04, 1.6, 1.3, 0], [0.04, 1.6, -1.3, 0], [0.04, 1.6, 0, 0]]) kit.box(turf, '#ffffff', w, 0.035, d, x, 0, z)
    for (const s of [-1, 1]) kit.tube(turf, '#ffffff', [[s * 1.32, 0, -0.3], [s * 1.32, 0.35, -0.3], [s * 1.32, 0.35, 0.3], [s * 1.32, 0, 0.3]], 0.02)

    // ---------- Enerhaugen: four towers, and the village that was there before ----------
    const knoll = kit.hill(root, enerAt[0], enerAt[1], 2.25, 0.5, { colors: ['#94c56c', '#86ba62'], rough: 0.04, seed: 4, rim: R - 0.05 })
    const ener = kit.live(root, enerAt[0], 0, enerAt[1]), hillAt = (x: number, z: number) => knoll(enerAt[0] + x, enerAt[1] + z)
    const blocks = ([[-0.95, -0.7, 0.25], [0.85, -0.85, -0.15], [-0.75, 0.85, 0.1], [0.95, 0.7, 0.3]] as const).map(([x, z, turn], n) => {
      const g = kit.live(ener, x, hillAt(x, z) - 0.12, z), floors = 9, each = 0.35; g.rotation.y = turn; kit.box(g, '#e4dccb', 0.86, floors * each + 0.12, 0.72); kit.box(g, '#8f887c', 0.7, 0.16, 0.56, 0, floors * each + 0.12, 0)
      for (let f = 0; f < floors; f++) { kit.box(g, ['#c9764f', '#5f8f9f', '#d9a53c', '#6b9a78'][n], 0.44, 0.13, 0.1, -0.16, 0.14 + f * each, 0.39); for (const [u, s] of [[-0.28, 1], [-0.05, 1], [0.28, 1], [-0.24, -1], [0.02, -1], [0.28, -1]]) kit.box(g, dice(f + n * 9, u * s) < 0.62 ? kit.window : kit.windowOff, 0.15, 0.16, 0.04, u, 0.24 + f * each, s * 0.35); for (const s of [-1, 1]) kit.box(g, dice(f + n, s) < 0.6 ? kit.window : kit.windowOff, 0.04, 0.16, 0.15, s * 0.42, 0.24 + f * each, 0) }
      return g
    })
    for (const [x, z] of [[0.1, 1.8], [-1.75, 0.1], [0.1, -1.55]]) tree(root, enerAt[0] + x, enerAt[1] + z, 0.8, hillAt(x, z) - 0.03, greens[Math.floor(dice(x, z) * 4)])
    const village = ([[-1.35, -0.55, '#c8553d', 0.2], [-0.8, 0.95, '#e2a63c', -0.3], [0.1, 1.15, '#f4f1ea', 0.1], [0.95, 0.75, '#8fb06a', 0.4], [1.2, -0.35, '#b8803f', -0.2], [0.35, -1.05, '#9a8f80', 0.1], [-0.45, -1.15, '#a86a48', -0.15], [-1.5, 0.35, '#8a7a68', 0.3], [1.5, 0.35, '#7f8f86', -0.1]] as const).map(([x, z, c, turn]) => {
      const g = kit.live(ener, x, hillAt(x, z), z), legs = [-1, 1].map((s) => { const l = kit.live(g, s * 0.15, 0.02, 0); kit.rod(l, '#3a3036', [0, 0, 0], [0, -0.2, 0], 0.035); kit.box(l, '#3a3036', 0.09, 0.05, 0.16, 0, -0.24, 0.04); return l }); g.rotation.y = turn; kit.house(g, c, 0, 0, { w: 0.52, d: 0.6, h: 0.34, roof: '#7a4a3c', pitch: 0.5 }); return { g, legs, x, z, turn }
    })
    const pump = kit.live(ener, 0, hillAt(0, 0.2), 0.2), handle2 = kit.live(pump, 0, 0.5, -0.06), pail = (p: T.Object3D) => { const g = kit.live(p, 0.03, -0.2, 0.02); kit.disk(g, '#9aa4ae', 0.05, 0.1, 0, -0.08, 0, 0.065, 9); return g }
    kit.box(pump, '#2f6b5a', 0.13, 0.56, 0.13); kit.ball(pump, '#2f6b5a', 0.09, 0, 0.58, 0); kit.rod(pump, '#2f6b5a', [0, 0.38, 0.05], [0, 0.34, 0.2], 0.025); kit.rod(handle2, '#33394a', [0, 0, 0], [0, 0.06, -0.3], 0.02)
    const women = [0, 1, 2].map((i) => { const p = kit.person(ener, 0, 0, 0, { coat: ['#4f7f9f', '#b5563f', '#6f8f5a'][i], hair: ['#6d4630', '#c9c3b5', '#2b2024'][i], skin: skins[0], size: 1.2 }); kit.cone(p.g, ['#4f7f9f', '#b5563f', '#6f8f5a'][i], 0.14, 0.26); kit.box(p.g, '#fff6e6', 0.12, 0.2, 0.02, 0, 0.08, 0.11); pail(p.armL); return p })
    act('enerhaugen', ener, {
      seconds: 13,
      cues: [[0.2, () => sound.glide(160, 60, { dur: 1.3, type: 'sawtooth', vol: 0.07 })], ...village.map((_, i): [number, () => void] => [1.2 + i * 0.12, () => sound.note(60 + i * 2, { voice: 'wood', dur: 0.1, vol: 0.18 })]), ...[2.8, 3.4, 4, 4.6].map((s): [number, () => void] => [s, () => { sound.glide(520, 700, { dur: 0.2, type: 'sawtooth', vol: 0.03 }); sound.hiss({ from: 1500, to: 700, dur: 0.3, vol: 0.12, delay: 0.2 }); sparks.burst(at(pump, 0, 0.3, 0.22), { n: 9, colors: ['#9fe0ee', '#ffffff'], up: 0.5, speed: 0.4 }) }]), [5.5, () => sound.tune('48 45', { bpm: 150, voice: 'brass', vol: 0.08 })], ...Array.from({ length: 13 }, (_, i): [number, () => void] => [6.2 + i * 0.24, () => sound.note(i % 2 ? 64 : 60, { voice: 'wood', dur: 0.07, vol: 0.14 })]), [9.3, () => sound.glide(60, 200, { dur: 1.5, type: 'sawtooth', vol: 0.07 })], [11.2, () => sound.tune('72 76 79', { bpm: 300, voice: 'glass' })]],
      play(t) {
        const run = t > 0
        blocks.forEach((g, i) => { const k = run ? 1 - ramp(t, 0.1 + i * 0.12, 1.1 + i * 0.12) + pop(part(t, 9.2 + i * 0.35, 10.2 + i * 0.35)) * (t > 9.2 + i * 0.35 ? 1 : 0) : 1; g.visible = k > 0.01; g.scale.y = Math.max(tiny, k) })
        village.forEach(({ g, legs, x, z, turn }, i) => {
          // The first five leave for the museum, one behind the other. The rest were not so lucky.
          const saved = i < 5, up = pop(part(t, 1.1 + i * 0.12, 1.5 + i * 0.12)) * (t > 1.1 + i * 0.12 ? 1 : 0), s = 6 + i * 0.3, k = part(t, s, s + 2.7), away = saved ? 1 - part(k, 0.88, 1) : 1 - ramp(t, 7.2 + i * 0.1, 7.8 + i * 0.1), stand = saved ? hold(t, 5.6, 6, 9.6, 9.8) : 0
          show(g, up * away); legs.forEach((l, n) => { l.visible = stand > 0.01; l.scale.y = Math.max(tiny, stand); l.rotation.x = 0.7 * Math.sin(t * 13 + i + n * Math.PI) * (k > 0 && k < 1 ? 1 : 0) })
          const to = ramp(k, 0, 0.45), px = lerp(lerp(x, -1.2, to), -2.1, ramp(k, 0.45, 1)), pz = lerp(lerp(z, -1.35, to), -1.75, ramp(k, 0.45, 1)); g.position.set(px, hillAt(px, pz) + 0.24 * stand + (k > 0 && k < 1 ? 0.07 * Math.abs(Math.sin(t * 13 + i)) : 0), pz); g.rotation.set(0, lerp(turn, -Math.PI / 2, ramp(k, 0, 0.12)), 0.08 * Math.sin(t * 13 + i) * (k > 0 && k < 1 ? 1 : 0))
        })
        show(pump, 1.2 * pop(hold(t, 1.8, 2.1, 7, 7.4))); handle2.rotation.x = -0.6 * Math.abs(Math.sin((t - 2.6) * 5.2)) * hold(t, 2.6, 2.7, 5, 5.2)
        women.forEach((p, i) => { show(p.g, 1.2 * hold(t, 1.9 + i * 0.15, 2.2 + i * 0.15, 7.2, 7.7)); const x = [-0.02, -0.42, -0.72][i], z = [-0.28, 0.45, 0.62][i]; p.g.position.set(x, hillAt(x, z), z); p.g.rotation.y = i ? 1.2 : 0; if (i === 0) p.armR.rotation.x = p.armL.rotation.x = -1.2 - 0.5 * Math.abs(Math.sin((t - 2.6) * 5.2)) * hold(t, 2.6, 2.7, 5, 5.2); else p.head.rotation.y = 0.5 * Math.sin(t * 4 + i * 2); const bye = hold(t, 6, 6.3, 7.1, 7.4); p.armR.rotation.z = 2.5 * bye + 0.3 * bye * Math.sin(t * 14) })
      },
      focus: 0.22, look: [-0.2, 1.3, 0], photo: 7,
    })

    // ---------- Ola Narr on his hill ----------
    const narrTop = narr(11.2, -11.9), lackey = kit.live(root, 11.2, narrTop, -11.9), ola = kit.person(lackey, 0, 0, 0, { coat: '#7a2f4f', trousers: '#f2d9e6', hair: '#eceaf0', size: 1.4, turn: -0.2 }), tray = kit.live(lackey), silk = kit.lit('#ffeaf4')
    for (const l of [ola.legL, ola.legR]) { kit.ball(l, '#f6c3da', 0.058, 0, -0.03, 0, 0.075, 0.055); kit.ball(l, silk, 0.013, 0.02, -0.02, 0.055); kit.box(l, '#e2b04a', 0.045, 0.02, 0.02, 0, -0.145, 0.075) } kit.ball(ola.g, '#ffffff', 0.04, 0, 0.33, 0.07); for (const s of [-1, 1]) kit.ball(ola.head, '#eceaf0', 0.038, s * 0.085, 0.045, -0.01); kit.box(ola.head, '#2b2430', 0.02, 0.09, 0.02, 0, 0, -0.1)
    kit.disk(tray, '#e4e9ee', 0.2, 0.02, 0, 0, 0, 0.22, 20); const cup = kit.live(tray, 0, 0.02, 0); kit.disk(cup, '#ffffff', 0.05, 0.07, 0, 0, 0, 0.065, 10); kit.disk(cup, '#8a5230', 0.055, 0.005, 0, 0.066, 0, 0.055, 10)
    const cow = kit.live(lackey, -0.85, 0, 0.35), cowHead = kit.live(cow, 0.3, 0.42, 0); cow.rotation.y = -0.35; kit.ball(cow, '#f4efe6', 0.3, 0, 0.36, 0, 0.17, 0.16); kit.ball(cow, '#8a4a30', 0.17, -0.08, 0.42, 0.06, 0.12, 0.12); for (const x of [-0.18, 0.18]) for (const s of [-1, 1]) kit.rod(cow, '#f4efe6', [x, 0, s * 0.09], [x, 0.3, s * 0.09], 0.035); kit.ball(cowHead, '#8a4a30', 0.11, 0.05, 0, 0, 0.1, 0.09); kit.ball(cowHead, '#f0b9a8', 0.07, 0.15, -0.04, 0, 0.055, 0.07); for (const s of [-1, 1]) { kit.ball(cowHead, '#8a4a30', 0.05, 0, 0.04, s * 0.12, 0.02, 0.05); kit.cone(cowHead, '#e9dcc0', 0.02, 0.09, 0.02, 0.08, s * 0.06, 6); kit.ball(cowHead, '#1f1a22', 0.015, 0.12, 0.03, s * 0.06) }
    const downhill = (k: number): P3 => { const x = 1.35 * k, z = 2.75 * k + 0.15 * Math.sin(k * 7); return [x, narr(11.2 + x, -11.9 + z) - narrTop, z] }
    secret('narr', lackey, {
      seconds: 9.5,
      cues: [[0.2, () => sound.tune('72:1 76:.5 74:.5 72:1 67:1 72:1 76:1 79:2', { bpm: 170, voice: 'glass', vol: 0.09 })], [2.9, () => sound.glide(170, 120, { dur: 0.7, type: 'sawtooth', vol: 0.09 })], [3.8, () => { sound.glide(500, 1100, { dur: 0.25, vol: 0.09 }); sound.note(91, { voice: 'bell', vol: 0.12 }) }], [4.3, () => sound.hiss({ from: 700, to: 2600, dur: 1.7, vol: 0.15 })], [5.1, () => sound.glide(420, 760, { dur: 0.8, vol: 0.06 })], [6.1, () => { sound.note(40, { voice: 'wood', vol: 0.3 }); sparks.burst(at(lackey, ...downhill(1)), { n: 26, colors: ['#7fb55e', '#a9d67c', '#fff'], up: 1.6 }) }], [7, () => sound.tune('67 72 76 79:2', { bpm: 300, voice: 'glass' })]],
      play(t) {
        const back = t > 8.7, k = back ? 0 : ramp(t, 4.2, 6.1), slip = hold(t, 3.8, 4.2, 6.2, 6.7), [x, y, z] = downhill(k), bow = hold(t, 0.4, 0.8, 1.2, 1.6) + hold(t, 7, 7.3, 7.9, 8.2), serve = hold(t, 1.9, 2.3, 3.4, 3.7), sit = t > 3.8 && t < 6.7 ? slip : 0
        const fade = 1 - hold(t, 8.3, 8.6, 8.8, 9.2); show(ola.g, 1.4 * Math.max(0.01, fade)); ola.g.position.set(x, y + 0.45 * hop(t, 3.8, 4.2) - 0.13 * sit + 0.03, z); ola.g.rotation.set(0.75 * bow - 0.3 * sit, lerp(-0.2, k > 0 ? 0.46 : -1.05, Math.max(serve, sit)), 0, 'YXZ')
        ola.legL.rotation.x = ola.legR.rotation.x = -1.45 * sit; ola.armR.rotation.set(-1.5 * (1 - sit), 0, 2.4 * sit); ola.armL.rotation.set(0.5 * bow, 0, -2.4 * sit + 0.3 * sit * Math.sin(t * 14))
        tray.visible = fade > 0.02; if (sit > 0.5) { tray.position.set(x, y + 0.05, z); tray.rotation.set(0.25, 0, 0) } else { const a = ola.g.rotation.y; tray.position.set(x + 0.24 * Math.sin(a) - 0.12 * Math.cos(a), y + 0.5 - 0.1 * bow, z + 0.24 * Math.cos(a) + 0.12 * Math.sin(a)); tray.rotation.set(0, 0, 0) }
        tray.scale.setScalar(lerp(1, 1.5, sit) * Math.max(0.01, fade)); cup.visible = t < 3.3 || back
        const here = hold(t, 1.2, 1.6, 7.8, 8.2); show(cow, 1.15 * pop(here)); cowHead.rotation.z = -0.3 * hold(t, 2.4, 2.8, 3.3, 3.6) + 0.3 * hold(t, 3.8, 4, 5.8, 6.2); cowHead.rotation.y = -0.9 * hold(t, 4.2, 5, 7.4, 7.9)
      },
      idle(t) { ola.head.rotation.y = 0.45 * Math.sin(t * 0.7); ola.head.rotation.x = -0.12 },
      focus: 0.2, look: [0.5, 1.5, 1.2], photo: 5.1,
    })

    // ---------- Tøyenparken on an ordinary evening ----------
    // Bellevue, an old farm that is now a kindergarten.
    kit.house(root, '#f0cf7a', 8.6, -5.75, { w: 0.85, d: 1.2, h: 0.62, turn: Math.PI / 2 - 0.15, roof: '#8d4b3a' }); for (const [x, z, i] of [[8.2, -4.85, 0], [8.6, -4.7, 3], [9, -4.9, 6]]) st.folk(root, x, 0.02, z, i, i).scale.setScalar(0.75)
    for (const [x, z, c, i] of [[7.4, -1.4, '#c8553d', 1], [11.1, -0.1, '#3b7ea1', 4], [8.35, 0.9, '#e9b23b', 2], [12.2, 0.9, '#8f5fd0', 6], [7.35, -7, '#fff6e6', 3]] as const) { const g = kit.group(root, x, 0.03, z); g.rotation.y = i; kit.box(g, c, 0.62, 0.014, 0.46); kit.box(g, '#fff6e6', 0.62, 0.016, 0.07); st.folk(g, -0.2, 0.01, 0.02, i, 1, true); st.folk(g, 0.2, 0.01, 0, i + 3, -1.2, true); kit.box(g, i % 2 ? '#33394a' : '#a07c58', 0.14, 0.09, 0.1, 0, 0.01, -0.14) }
    for (const [x, z] of [[7.6, -3.2], [9.35, 2.5], [10.7, -6.9]]) kit.lamp(root, x, z)
    // The playground, all wood and rope.
    const play = kit.group(root, 11.2, 0.02, 1.9); kit.disk(play, '#e8d6a8', 0.75, 0.02, 0, 0, 0, 0.75, 18); for (const s of [-1, 1]) for (const z of [-0.12, 0.12]) kit.rod(play, '#c8553d', [s * 0.4, 0, z * 1.6], [s * 0.4, 0.62, 0], 0.02); kit.rod(play, '#c8553d', [-0.4, 0.62, 0], [0.4, 0.62, 0], 0.02)
    const swings = [-0.18, 0.18].map((x, i) => { const g = kit.live(play, x, 0.6, 0); for (const s of [-0.06, 0.06]) kit.rod(g, '#6b6a6a', [s, 0, 0], [s, -0.42, 0], 0.007); kit.box(g, '#33394a', 0.16, 0.02, 0.09, 0, -0.44, 0); st.folk(g, 0, -0.5, 0, i * 3 + 2, 0, true).scale.setScalar(0.7); return g })
    // Five a side, more or less.
    const team = Array.from({ length: 8 }, (_, i) => { const p = kit.person(turf, 0, 0.03, 0, { coat: i % 2 ? '#e23b4e' : '#3b6ec8', trousers: '#ffffff', skin: skins[i % 5], hair: hairs[i % 4], size: 0.8 }); return p }), leather = kit.live(turf); kit.ball(leather, '#ffffff', 0.05)
    const passes: P2[] = [[-0.9, 0.3], [-0.2, -0.5], [0.4, 0.45], [1.25, 0], [0.7, -0.5], [0, 0.4], [-0.6, -0.35], [-1.25, 0.05]]
    // Two dogs that take their people for a walk, round the park and back.
    const round = st.road([[5.9, -4.6], [8, -3.4], [9.8, -0.6], [9.5, 1.1], [8.6, 2.1], [7.25, 2.7], [6.8, 4], [6.6, 4.3]], 0.2), dogs = [0, 1].map((i) => { const p = kit.person(root, 0, 0, 0, { coat: ['#5b9a63', '#e9b23b'][i], skin: skins[i + 1], hair: hairs[i], size: 1.05 }), g = kit.live(root), c = ['#8a5230', '#3a3036'][i]; kit.ball(g, c, 0.13, 0, 0.14, 0, 0.06, 0.055); kit.ball(g, c, 0.06, 0.14, 0.22, 0); kit.ball(g, c, 0.035, 0.2, 0.2, 0); for (const s of [-1, 1]) { kit.ball(g, c, 0.022, 0.12, 0.25, s * 0.05, 0.04); for (const x of [-0.08, 0.08]) kit.rod(g, c, [x, 0, s * 0.035], [x, 0.12, s * 0.035], 0.015) } const tail = kit.live(g, -0.12, 0.17, 0); kit.rod(tail, c, [0, 0, 0], [-0.08, 0.09, 0], 0.013); return { p, g, tail } })
    const buses = [st.bus(), st.bus()], cars = [['#e9b23b', finnmark, 0.75, 0.6], ['#3b7ea1', finnmark, 0.5, 0.7], ['#f4f1ea', jens, 0.5, 0.3], ['#5b9a63', sars, 0.45, 0.6], ['#c8553d', okern, 0.45, 0.4]].map(([c, r, v, from], i) => ({ g: kit.car(root, c as string), r: r as typeof jens, v: v as number, from: from as number, back: i % 2 === 1 })), bikes = [st.cyclist(1), st.cyclist(4)]
    const shoppers = ([[toyengata, 0.5], [toyengata, 0.75], [jens, 0.5], [hagegata, 0.45], [finnmark, 0.55], [kampenRoad, 0.5]] as const).map(([r, k], i) => { const g = kit.live(root); st.folk(g, 0, 0, 0, i * 3 + 1, Math.PI / 2); return { g, r, from: Math.max(0.6, k * r.length - 1.6), i } })
    // One speed and one lap for each lane, or the bus drives through the car in front.
    const traffic = (t: number) => {
      buses.forEach((g, i) => { const r = i ? toyengata : finnmark; st.ride(g, r, (t * 0.75 + i * 4 + 6) % (r.length + 5), 0.16, false) })
      for (const { g, r, v, from, back } of cars) st.ride(g, r, (t * v + from * r.length) % (r.length + 5), 0.15, back, 0.85)
      bikes.forEach((g, i) => { const r = i ? finnmark : toyengata; st.ride(g, r, (t * 0.5 + i * 7) % (r.length + 5), 0.18, true) })
      for (const { g, r, from, i } of shoppers) { const span = Math.min(3.2, r.length - from - 0.6), u = (t * (0.2 + 0.04 * (i % 3)) + i * 1.7) % (span * 2), back = u > span; st.ride(g, r, back ? r.length - from - (span * 2 - u) : from + u, r.width / 2 + 0.12, back, Math.min(1, 0.05 + 3 * Math.min(u % span, span - (u % span))), 0.03 + 0.025 * Math.abs(Math.sin(t * 6 + i))); g.rotation.z = 0 }
      dogs.forEach(({ p, g, tail }, i) => { const u = (t * 0.028 + i * 0.9) % 2, back = u > 1, k = back ? 2 - u : u, put = (o: T.Object3D, ahead: number) => { const q = Math.min(1, Math.max(0, k + ahead * (back ? -1 : 1))), v = round.c.getPointAt(q), d = round.c.getTangentAt(q).multiplyScalar(back ? -1 : 1); const w = 0.14 * Math.min(1, 12 * Math.min(k, 1 - k)); o.position.set(v.x - d.z * w, 0.05, v.z + d.x * w); return d }; const d = put(p.g, 0), e = put(g, 0.05); p.g.rotation.y = face(d.x, d.z); p.walk(t * 6 + i, 0.5); p.armR.rotation.x = -0.9; g.rotation.y = Math.atan2(-e.z, e.x); g.position.y += 0.03 * Math.abs(Math.sin(t * 12)); tail.rotation.x = 0.7 * Math.sin(t * 13) })
      swings.forEach((g, i) => (g.rotation.x = 0.55 * Math.sin(t * 2.3 + i * 1.4)))
      const u = (t * 0.55) % passes.length, n = Math.floor(u), [a, b] = passes[n], [c, d] = passes[(n + 1) % passes.length], k = ramp(u - n, 0.25, 0.9), bx = lerp(a, c, k), bz = lerp(b, d, k); leather.position.set(bx, 0.08 + 0.18 * hop(k, 0, 1), bz)
      team.forEach((p, i) => { const keeper = i > 5, hx = keeper ? (i === 6 ? -1.22 : 1.22) : -0.9 + 0.36 * i, hz = keeper ? 0.25 * bz : i % 2 ? 0.42 : -0.42, pull = keeper ? 0 : 0.42, x = lerp(hx, bx, pull) + 0.05 * Math.sin(t * 2 + i), z = lerp(hz, bz * 0.8, pull) + (i % 2 ? 0.1 : -0.1); p.g.position.set(x, 0.03 + 0.03 * Math.abs(Math.sin(t * 9 + i)) * (keeper ? 0.3 : 1), z); p.g.rotation.y = face(bx - x, bz - z); p.walk(t * 9 + i, keeper ? 0.1 : 0.6) })
    }

    // ---------- more of Kampen: wooden houses along the street, and the brick church ----------
    for (const [x, z, turn, c] of [[6.35, 14.05, 2.95, '#8fb06a'], [7.3, 14.08, 3.1, '#f4f1ea'], [8.2, 13.98, 3.2, '#c8553d'], [11.4, 9.9, -1.2, '#5f8f9f'], [11.5, 10.85, -1.2, '#e9b7a4']] as const) kit.house(root, c, x, z, { w: 0.76, d: 0.8, h: 0.6, turn, roof: ['#5a4a4a', '#8d4b3a'][Math.round(x) % 2] })
    const chapel = kit.group(root, 10.35, 0, 12.05), clay = '#b0583f', spire = '#5a626c'; chapel.rotation.y = -0.9
    kit.box(chapel, clay, 0.8, 0.85, 1.3, 0, 0, -0.1); kit.cut(chapel, spire, [[-0.48, 0], [0.48, 0], [0, 0.62]], 1.36, 0, 0.85, -0.1); kit.box(chapel, clay, 0.5, 1.7, 0.5, 0, 0, 0.65); kit.cone(chapel, spire, 0.4, 1.15, 0, 1.7, 0.65, 4).rotation.y = Math.PI / 4; kit.ball(chapel, '#e2b04a', 0.04, 0, 2.87, 0.65)
    kit.box(chapel, '#5a3f34', 0.2, 0.36, 0.04, 0, 0, 0.9); kit.box(chapel, kit.window, 0.14, 0.3, 0.04, 0, 1.15, 0.9); for (const s of [-1, 1]) for (const z of [-0.5, -0.1, 0.3]) kit.box(chapel, kit.window, 0.04, 0.4, 0.13, s * 0.4, 0.25, z)

    // A few people taking the long way round, and butterflies where the flowers are.
    const walkers = [['#d8573c', 1, 0], ['#3b7ea1', 2, 1], ['#8a5a9e', 0, 2]].map(([c, s, h]) => kit.person(root, 0, 0.05, 0, { coat: c as string, skin: skins[s as number], hair: hairs[h as number], size: 1.05 }))
    const stroll = new T.CatmullRomCurve3([[-8.8, 2.4], [-7, 3.05], [-4.2, 3], [-0.9, 2.55], [0.3, 2.2], [0.05, -0.5], [0.5, -3.4], [0.45, -5.7], [0.3, -6.2], [0.15, -5.7], [0.2, -3.4], [-0.3, -0.7], [-0.02, 1.9], [-0.9, 2.25], [-4.2, 2.7], [-7, 2.75]].map(([x, z]) => new T.Vector3(x, 0.05, z)), true)
    const moths = Array.from({ length: 5 }, (_, i) => { const g = kit.live(root), w = [-1, 1].map((s) => { const q = kit.live(g); kit.ball(q, petals[i], 0.07, 0, 0, s * 0.07, 0.01, 0.06); return q }); return { g, w } })
    every((t) => {
      traffic(t)
      walkers.forEach((p, i) => { const k = (t * 0.007 + i * 0.27) % 1, v = stroll.getPointAt(k), d = stroll.getTangentAt(k); p.g.position.copy(v); p.g.rotation.y = face(d.x, d.z); p.walk(t * 5 + i, 0.45) })
      moths.forEach(({ g, w }, i) => { const a = t * 0.5 + i * 2.2; g.position.set([-1, 1.7, grannyAt[0], shipAt[0], farmAt[0]][i] + Math.cos(a) * 0.8, 0.65 + 0.2 * Math.sin(t * 2 + i), [-3.4, -3.4, grannyAt[1], shipAt[1], farmAt[1]][i] + Math.sin(a * 1.3) * 0.6); g.rotation.y = -a; w.forEach((q, s) => (q.rotation.x = (s ? -1 : 1) * Math.sin(t * 12 + i))) })
    })
  },
})
