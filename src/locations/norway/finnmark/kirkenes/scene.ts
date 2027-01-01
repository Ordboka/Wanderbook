import { carries } from '@/core/voyage'
import { sketch } from '@/engine/lane'
import * as T from 'three'
import { defineScene } from '@/core/types'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { crab } from './crab'
import place from './location'
import { welcome } from './welcome'

type V2 = [number, number]

export default defineScene(place, {
  view: { yaw: 14, pitch: 40, distance: 62, target: [3, 0, -1.6], portrait: { yaw: 12, pitch: 49, distance: 68, target: [3, 0, -4] } },
  outside: { snow: true, sea: [[15, 65]] },
  sky: { day: ['#86b3d3', '#f8e1cd'], night: ['#070d28', '#27476b'] },
  build({ kit, root, sound, sparks, secret, act, every, night, waters }) {
    const R = 25, CX = 3, CZ = -2.7, G = 0.3
    const snow = '#eaf0f3', heath = '#cdbb94', moss = '#b9bd9b', rust = '#c39a7a', rock = '#7b828c'
    kit.island(root, { r: R, x: CX, z: CZ, top: kit.water('#2b6d92', '#8ccbd9'), soil: '#54707f', rock: '#6b7480' })
    const at = (g: T.Object3D, x = 0, y = 0, z = 0) => g.localToWorld(new T.Vector3(x, y, z))
    const size = (g: T.Object3D, k: number) => { g.visible = k > 0.01; g.scale.setScalar(Math.max(0.01, k)) }

    // ---------- land ----------
    // Kirkenes and its headland are drawn large. Around them distances grow roughly as the square root of the kilometres, so
    // that the border keeps its distance: Storskog is 10 km from town (12 units), Grense Jakobselv 30 km (21 units). Vardø, 82 km
    // north-north-east, and the three-country cairn, 87 km south-south-west, are pulled in to fit. Compass directions hold.
    // Coastlines follow the real ones, simplified.
    const T0: V2 = [-1.5, 1.4]
    // West to east: Neidenfjorden, Langfjorden, the headland, Bøkfjorden down to Elvenes, Jarfjorden, and the coast at the border.
    const mainland: V2[] = [[-42, -6.1], [-17.9, -6.4], [-14.6, -5.4], [-12.5, -2.5], [-13.1, 0.2], [-18.5, 0.9], [-18.5, 2.2], [-11.7, 2.2], [-8.9, 0.8], [-8.2, -1.1], [-7.3, -2.4], [-6.2, -2], [-6.1, 0.1], [-7.1, 2], [-7.9, 3.8], [-7, 4], [-5.8, 2.7], [-5, 1.4], [-4.9, -0.4], [-4, -1.5], [-1.5, -2], [0.9, -1.9], [2.3, -0.9], [2.4, 1], [2.6, 3.3], [3.4, 5.4], [2.7, 7.4], [3.7, 8.5], [5.5, 6.9], [7.8, 4.4], [8.7, 1.1], [8.6, -2.4], [9.3, -4.6], [11.3, -5.7], [12.7, -4.6], [12.5, -0.9], [13, 1.7], [14.1, 1.5], [14.4, -1.9], [15.4, -4], [19, -4.8], [23.6, -5.2], [47.6, -8.2], [53.1, 49.3], [1.8, 59.4], [-47.8, 47.9]]
    const varanger: V2[] = [[-43.2, -16.9], [-19, -12.9], [-12.5, -13.2], [-7.6, -13], [-4.3, -12.4], [-1.3, -14.6], [2.3, -17.8], [3.5, -20.5], [4, -23.4], [5.1, -26.3], [6.8, -30], [5.8, -47.2], [-49, -52.9]]
    // Skogerøya, the big island north-west of the town.
    const skoger: V2[] = [[-4.3, -8.6], [-2.4, -7.4], [-2.5, -5.8], [-4, -4.8], [-6.5, -4.2], [-9.4, -3.8], [-10.7, -4.6], [-9.6, -6.8], [-7.1, -8.8]]
    // Vardø: two humps with a harbour between them, the fortress on the western one.
    // Drawn large, because so much of the story of this coast happened on it.
    const VX = 10.2, VZ = -17.2
    const vardo: V2[] = ([[-3.4, -0.6], [-2.9, -2.2], [-1.2, -2.6], [0.1, -1.9], [0.6, -1], [0.7, 0.3], [1.5, 0.8], [2.7, 0.6], [3, -0.6], [3.5, -1.2], [4.1, -0.4], [4.2, 1], [3.6, 1.9], [2.2, 1.7], [1.2, 1.9], [0.6, 2.5], [-1, 2.5], [-2.7, 1.9], [-3.3, 0.8]] as V2[]).map(([x, z]): V2 => [x * 1.35 + VX, z * 1.35 + VZ])
    const ground = (shape: V2[]) => new T.SplineCurve([...shape, shape[0]].map(([x, z]) => new T.Vector2(x, z))).getPoints(shape.length * 9).slice(0, -1).map((v): V2 => { const x = v.x - CX, z = v.y - CZ, k = Math.min(1, R / Math.hypot(x, z)); return [CX + x * k, CZ + z * k] })
    for (const shape of [mainland, varanger, skoger, vardo]) kit.area(root, snow, ground(shape), { h: G, soft: false })
    const inside = (poly: V2[], x: number, z: number) => poly.reduce((n, [a, b], i) => { const [c, d] = poly[(i + 1) % poly.length]; return b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a ? !n : n }, false)
    // Low, old, round fells, with rock and heather showing where the wind has been.
    const fell = kit.group(root, 0, G - 0.02, 0)
    for (const [x, z, r, h, seed, stretch] of [[-6.7, -6.4, 1.9, 0.95, 4, 1.35], [10.7, 0.3, 1.6, 0.8, 8, 0.8], [11, 4.6, 2.2, 1.1, 2, 1.1], [14.9, 4.1, 1.7, 0.9, 6, 0.8], [14.9, 7.4, 1.9, 0.7, 3, 1.1], [22.6, 6.6, 1.8, 0.8, 5, 1], [22.4, -1.2, 1.7, 0.7, 7, 1], [-15.9, 7.7, 1.7, 0.7, 9, 1.1], [-7.4, 12.3, 1.5, 0.5, 1, 1.2], [-15.9, -4.4, 1.2, 0.5, 2, 1.4], [-15.4, -17, 1.7, 0.9, 6, 1.1], [-11, -18, 2.8, 1.8, 3, 1.15], [-6.2, -20.4, 2.6, 1.3, 5, 1.1], [-2.2, -18.9, 1.7, 0.8, 8, 1.1], [-2.6, -23.6, 1.6, 0.8, 4, 1.1]]) kit.hill(fell, x, z, r, h, { colors: ['#e6edf0', '#dfe5e4', '#b7ae95', '#d5d9d6', '#eef3f5', '#f8fbfc', '#fbfdfe'], seed, stretch, rough: 0.22 })
    // Frozen lakes.
    for (const [x, z, w, d] of [[-10.9, 3.75, 0.9, 0.3], [8.3, 9.2, 0.9, 0.45], [16.9, 9.3, 0.7, 0.4], [-13.6, -15.7, 0.6, 0.35], [-1.6, 12.9, 0.9, 0.4], [-3.6, -21.7, 0.7, 0.35], [23.4, 3.2, 0.9, 0.4]]) { const ring = (k: number): V2[] => [[x - w * k, z], [x - w * 0.3 * k, z - d * k], [x + w * 0.6 * k, z - d * 0.7 * k], [x + w * k, z + d * 0.2 * k], [x + w * 0.2 * k, z + d * k]]; kit.area(root, '#d3e2ea', ring(1.12), { y: G - 0.045, h: 0.055 }); kit.area(root, '#a9cfe0', ring(1), { y: G - 0.045, h: 0.062 }) }
    const patch = (c: string, x: number, z: number, r: number, y = G) => kit.area(root, c, Array.from({ length: 7 }, (_, i): V2 => { const a = (i / 7) * TAU, k = r * (0.6 + 0.6 * dice(i + x, z)); return [x + Math.cos(a) * k * 1.4, z + Math.sin(a) * k * 0.8] }), { y: y - 0.045, h: 0.06 })
    const tuft = (x: number, z: number, i: number) => { for (let k = 0; k < 3; k++) kit.cone(root, ['#a8894f', '#8d9360', '#9c5a3c'][i % 3], 0.035, 0.13 + 0.07 * dice(i, k), x + 0.07 * (k - 1), G, z + 0.05 * dice(k, i), 4) }
    ;([[heath, -17.4, 6.6, 1], [moss, -15.6, 9.6, 0.9], [rust, -7, -17.2, 0.8], [heath, -5.6, 5.3, 0.5], [moss, 0.9, 6.6, 0.6], [heath, -0.8, 12.9, 0.8], [rust, 7.6, 16.6, 1.2], [moss, 13.4, 16, 1.3], [heath, 16.4, 15.6, 0.9], [heath, 24.4, 3.4, 0.9], [moss, 22.6, 9.6, 0.9], [rust, 7.6, 6.6, 0.6], [heath, 12.4, 9.2, 0.8], [moss, 7.4, 8.2, 0.6], [heath, VX - 1.5, VZ + 1.2, 0.5], [moss, VX + 4.7, VZ + 1.5, 0.3], [moss, VX - 3.6, VZ + 1.5, 0.4], [heath, -15.4, -13.9, 0.9], [rust, -9.4, -15, 0.6], [moss, 0.6, -17.6, 0.7], [moss, -10.3, 2.9, 0.5], [heath, -14.8, -3, 0.8]] as [string, number, number, number][]).forEach(([c, x, z, r], n) => { for (let k = 0; k < 3; k++) patch(c, x + r * 1.1 * (dice(n, k) - 0.5) * 1.6, z + r * (dice(k, n) - 0.5) * 1.4, r * (0.3 + 0.3 * dice(n + k, 4))); for (let k = 0; k < 7; k++) tuft(x + r * 2.6 * (dice(n, k + 9) - 0.5), z + r * 1.6 * (dice(n, k + 20) - 0.5), n + k) })
    // Bare birches, small and bent, are all that grows here.
    const birch = (p: T.Object3D, x: number, z: number, h = 1, y = G) => {
      const g = kit.group(p, x, y, z); g.scale.setScalar(h); g.rotation.y = dice(x, z) * TAU
      kit.tube(g, '#f3efe6', [[0, 0, 0], [0.04, 0.3, 0.02], [-0.02, 0.62, 0.05]], 0.028)
      for (const [a, b, c] of [[0.2, 0.62, 0.05], [-0.2, 0.66, -0.06], [0.05, 0.6, 0.22], [-0.06, 0.55, -0.2]]) kit.rod(g, '#8d6a58', [0.02, 0.3, 0.02], [a, b, c], 0.013)
    }
    const river: V2[] = [[18.8, -5], [18.3, -2.6], [19.8, 0.1], [19.1, 2.9], [20.4, 5.4], [19.9, 8], [21.8, 10.5], [22.9, 11.9]]
    kit.path(root, kit.water('#3f86a8', '#b5dfe8'), river, 0.9, { y: G + 0.03 })
    // The other border river, Pasvikelva: out of the forest in the south-west, and into the fjord at Elvenes.
    const pasvik: V2[] = [[2.95, 8.25], [2.5, 10.6], [3.3, 14.2], [0.5, 17], [-2.3, 18.7], [-4.8, 19.3], [-6.5, 19.8]]
    kit.path(root, kit.water('#3f86a8', '#b5dfe8'), pasvik, 0.95, { y: G + 0.025 })
    for (const [x, z, h] of [[24.6, 1, 0.9], [25.6, 4, 1], [23.9, 9.6, 0.9], [20.4, 13.6, 1], [18.4, 14.8, 0.9], [14.3, 17.4, 0.8], [10.6, 14.6, 0.8], [7.9, 18.2, 0.9], [5.4, 16.4, 0.8], [12.6, 8.4, 0.9], [8.6, 7.6, 0.8], [13.4, 5.6, 0.8], [17.4, 7.2, 0.9], [0.1, 9.4, 0.8], [-13.6, 6.2, 0.9], [-18.6, 9, 0.9], [-10.9, 3.4, 0.7], [-14, -3.2, 0.8], [-8.6, 6.6, 0.8]] as [number, number, number][]) birch(root, x, z, h)

    // Border posts stand in pairs, the Norwegian one first: up the Pasvik, overland from Storskog, and down the Jakobselv to the sea.
    const posts: [V2, V2][] = [[[-1.9, 16.9], [-0.5, 19.4]], [[0.6, 14.9], [3, 16.5]], [[1.5, 12.3], [4.3, 12.4]], [[9.2, 11.1], [9.3, 12.7]], [[12.1, 11], [12.3, 12.6]], [[15, 11.2], [15.1, 12.8]], [[17.8, 11.1], [18.2, 12.7]], [[19.2, 9.2], [21.8, 9]], [[19.1, 6.2], [21.5, 6]], [[18.1, 1.9], [20.5, 1.8]], [[17.7, -1.2], [20.1, -1.3]]]
    // The Pasvik valley is the tail end of the Siberian forest, and home to most of the brown bears in Norway.
    const beyond: V2[] = [[6.6, 12.3], [8.4, 14.2], [11.6, 16.2], [15, 18.4]] // the road goes on, to Murmansk
    const clear = (x: number, z: number) => beyond.some(([a, b], i) => i > 0 && [0, 0.25, 0.5, 0.75].some((k) => Math.hypot(x - lerp(beyond[i - 1][0], a, k), z - lerp(beyond[i - 1][1], b, k)) < 0.75)) ||Math.hypot(x + 7.4, z - 12.3) < 1.9 || Math.hypot(x + 9, z - 16.4) < 2.3 || Math.hypot(x + 13.6, z - 11.6) < 1.7 || (x > -8.6 && x < 2 && z < 14.4) || (x > 2 && z < 15.6) || posts.some((p) => p.some(([a, b]) => Math.hypot(x - a, z - b) < 0.7))
    const wet = (x: number, z: number) => pasvik.some(([a, b], k) => { const [c, d] = pasvik[Math.min(6, k + 1)], u = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2 || 1))); return Math.hypot(x - a - u * (c - a), z - b - u * (d - b)) < 0.85 })
    for (let i = 0; i < 420; i++) { const x = -19 + 36 * dice(i, 41), z = 10.4 + 11.6 * dice(i, 42); if (Math.hypot(x - CX, z - CZ) < R - 0.7 && !clear(x, z) && !wet(x, z)) kit.spruce(root, x, z, 0.65 + 0.45 * dice(i, 43), G, { snow: i % 2 > 0, color: '#3a6b4c' }) }
    const bruin = kit.group(root, -13.6, G, 11.6); bruin.rotation.y = 0.5; bruin.scale.setScalar(1.25)
    kit.ball(bruin, '#6d4a33', 0.32, 0, 0.36, 0, 0.21, 0.19); kit.ball(bruin, '#7a543a', 0.17, 0.14, 0.45, 0, 0.17); kit.ball(bruin, '#6d4a33', 0.13, 0.4, 0.44, 0); kit.ball(bruin, '#9a7353', 0.07, 0.51, 0.4, 0, 0.055, 0.06); kit.ball(bruin, '#241d22', 0.025, 0.58, 0.415, 0)
    for (const q of [-1, 1]) { kit.ball(bruin, '#5c3d2a', 0.045, 0.36, 0.56, q * 0.085); kit.ball(bruin, '#241d22', 0.015, 0.49, 0.48, q * 0.055); for (const x of [-0.18, 0.18]) kit.rod(bruin, '#5c3d2a', [x, 0.3, q * 0.1], [x, 0.03, q * 0.1], 0.07) }
    // The road from town, over the river at Elvenes and on to Storskog, the only crossing into Russia.
    const tar = '#8f9aa5', storskog: V2[] = [[-0.6, 3.9], [0.2, 5.9], [1.4, 8.4], [2.1, 9.08], [2.85, 9.45], [3.6, 9.82], [5.5, 10.3], [6.6, 12.3]]
    // The E6 from Neiden, and the E75 along the north shore through Vadsø to the tunnel under the sound to Vardø.
    const e6: V2[] = [[-20.8, 4.7], [-18.2, 4.5], [-14.4, 4.9], [-10.6, 5.3], [-7.2, 5.75], [-3.4, 5.75], [-1.2, 5.7], [0.2, 5.9]], e75: V2[] = [[-18.6, -14.8], [-14.6, -14.6], [-10.6, -14.5], [-7.6, -13.7], [-4.2, -13.5], [-2, -15.4], [0.4, -17.6], [2.2, -19.4], [2.9, -20.6]]
    for (const road of [[...storskog, ...beyond.slice(1)], e6, e75]) { kit.path(root, '#f7fafb', road, 0.52, { y: G + 0.036 }); kit.path(root, tar, road, 0.32, { y: G + 0.045 }) }
    const span = kit.group(root, 2.85, G, 9.45); span.rotation.y = -0.46
    kit.box(span, '#9aa3ab', 1.7, 0.07, 0.42, 0, 0.09, 0); for (const q of [-1, 1]) { kit.box(span, '#5f6b7d', 1.7, 0.025, 0.025, 0, 0.32, q * 0.2); for (let i = 0; i < 6; i++) kit.box(span, '#5f6b7d', 0.025, 0.18, 0.025, -0.8 + i * 0.32, 0.15, q * 0.2); kit.box(span, tar, 0.5, 0.03, 0.34, q * 1.05, 0.07, 0).rotation.z = -q * 0.22 }
    // Both ends of the tunnel.
    for (const [x, z, a] of [[3, -20.75, 2.75], [6.5, -16.6, -1.2]]) { const g = kit.group(root, x, G, z); g.rotation.y = a; kit.box(g, '#a5a9ab', 0.72, 0.46, 0.5, 0, 0, 0.1); kit.box(g, '#f6fafc', 0.76, 0.06, 0.54, 0, 0.46, 0.1); kit.box(g, '#26232c', 0.44, 0.34, 0.03, 0, 0, -0.15) }
    // Everyday traffic.
    const driveway = (pts: V2[]) => new T.CatmullRomCurve3(pts.map(([x, z]) => new T.Vector3(x, 0, z)))
    const ways = [driveway([...e6, ...storskog.slice(2, 7)]), driveway(e75)], dir = new T.Vector3()
    const cars = ([['#c8372d', 0, 0, false], ['#e9c13b', 0, 0.42, true], ['#e6e8ec', 1, 0.1, false], ['#2f5d8c', 1, 0.6, true]] as [string, number, number, boolean][]).map(([c, way, from, back]) => ({ g: kit.car(root, c), way: ways[way], from, back }))
    every((t) => cars.forEach(({ g, way, from, back }) => {
      const u = (t / 42 + from) % 1, k = back ? 1 - u : u, side = back ? -0.08 : 0.08
      way.getPointAt(k, g.position); way.getTangentAt(k, dir)
      g.position.x -= dir.z * side; g.position.z += dir.x * side
      g.position.y = G + 0.05 + 0.12 * (1 - part(Math.hypot(g.position.x - 2.85, g.position.z - 9.45), 0.8, 1.3))
      g.rotation.y = Math.atan2(-dir.z, dir.x) + (back ? Math.PI : 0); g.scale.setScalar(0.65 * Math.max(0.01, hold(k, 0, 0.03, 0.97, 1)))
    }))
    const gate = kit.group(root, 5.6, G, 10.6); kit.house(gate, '#e9e2d3', 0.95, -0.15, { w: 0.55, d: 0.6, h: 0.36, roof: '#a8433a', pitch: 0.35, chimney: false }); for (let i = 0; i < 5; i++) kit.box(gate, i % 2 ? '#ffffff' : '#d2232e', 0.19, 0.06, 0.05, -0.34 + i * 0.19, 0.34, 0.1); kit.box(gate, '#59606c', 0.08, 0.42, 0.1, 0.55, 0, 0.1); kit.box(gate, '#59606c', 0.05, 0.36, 0.06, -0.45, 0, 0.1)
    // King Oscar II's chapel of 1869, a small stone church at the last beach before the border.
    const chapel = kit.group(root, 16, G, -2.6); kit.house(chapel, '#a7a39a', 0, 0, { w: 0.56, d: 0.85, h: 0.44, roof: '#59606c', pitch: 0.75, chimney: false }); kit.box(chapel, '#9a968d', 0.26, 0.85, 0.26, 0, 0, 0.5); kit.cone(chapel, '#59606c', 0.23, 0.5, 0, 0.85, 0.5, 4).rotation.y = Math.PI / 4

    // ---------- the sea ----------
    // Warm water from the south keeps the open fjord free of ice, all winter. Only the narrow arms freeze.
    const RX = 3.7, RZ = -7.7, HX = VX + 6.8, HZ = VZ - 3.9 // the crab's rock, and the bird island, north-east of the town
    const frozen = (x: number, z: number) => (x < -4.6 && z > -3.6) || (x < -11.2 && z > -5.8) || (x > 12.4 && x < 15 && z > -3.2) || (x < -13.5 && z < -5 && dice(x, z) > 0.3)
    for (let i = 0; i < 900; i++) {
      const x = -22 + 50 * dice(i, 1), z = -27.5 + 34 * dice(i, 2), r = 0.22 + 0.4 * dice(i, 3)
      const land = [mainland, varanger, skoger, vardo].some((p) => [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].some(([a, b]) => inside(p, x + a, z + b))) || Math.hypot(x - HX, z - HZ) < 2.4
      if (land || !frozen(x, z) || Math.hypot(x - CX, z - CZ) > R - 0.6) continue
      kit.area(root, i % 4 ? '#f3f8fa' : '#d5e7ef', Array.from({ length: 6 }, (_, k): V2 => { const a = (k / 6) * TAU + i, q = r * (0.7 + 0.5 * dice(i, k + 5)); return [x + Math.cos(a) * q, z + Math.sin(a) * q] }), { h: 0.07 + 0.05 * dice(i, 4), y: -0.02, soft: false })
    }

    // Skerries, and boats that have work to do: the small ones fish, and one ferries birdwatchers out to the island.
    for (const [x, z, q] of [[-1.7, -11, 0.3], [-1.1, -10.6, 0.2], [13.4, -9, 0.32], [14, -8.7, 0.2], [19.6, -9.6, 0.26], [5.2, -12.3, 0.24], [-11.6, -9.6, 0.3], [23.4, -8.4, 0.3]]) { kit.ball(root, rock, q, x, 0, z, q * 0.7, q * 0.85); kit.ball(root, '#f6fafc', q * 0.75, x, q * 0.3, z, q * 0.45, q * 0.6) }
    const fleet = ([['#2f6f9a', 9.8, -10.6, 2.6, 1.5, 0], ['#c8372d', -0.2, -8.6, 1.3, 1.1, 2], ['#3f8a5a', 16, -13.2, 2, 1.2, 4]] as [string, number, number, number, number, number][]).map(([color, x, z, a, b, phase]) => ({ g: kit.boat(root, x, z, { color, len: 1.15 }), x, z, a, b, phase }))
    const ferry = kit.boat(root, 0, 0, { color: '#f2f4f5', len: 0.85, cabin: '#e2603a' })
    every((t) => {
      for (const { g, x, z, a, b, phase } of fleet) { const k = t * 0.09 + phase; g.position.set(x + Math.cos(k) * a, 0.03 + 0.02 * Math.sin(t * 2 + phase), z + Math.sin(k) * b); g.rotation.y = Math.atan2(-Math.cos(k) * b, -Math.sin(k) * a); g.rotation.x = 0.05 * Math.sin(t * 1.7 + phase) }
      const k = 0.5 - 0.5 * Math.cos((t / 26) * TAU), out = Math.sin((t / 26) * TAU) >= 0
      ferry.position.set(lerp(VX + 6.5, HX + 0.7, k), 0.03, lerp(VZ + 1.5, HZ + 1.95, k)); ferry.rotation.y = out ? 1.35 : 1.35 - Math.PI
    })

    // ---------- small people: one still body each, so a crowd stays cheap ----------
    interface Dress { trousers?: string; hat?: string; hair?: string; skirt?: string; apron?: string }
    const doll = (p: T.Object3D, coat: string, { trousers = '#3a4660', hat, hair = '#6d4630', skirt, apron }: Dress = {}) => {
      const g = kit.live(p)
      if (skirt) kit.lathe(g, skirt, [[0, 0], [0.13, 0], [0.09, 0.17], [0, 0.2]], 0, 0.01, 0, 10)
      else for (const s of [-1, 1]) kit.box(g, trousers, 0.065, 0.18, 0.08, s * 0.045, 0, 0)
      kit.lathe(g, coat, [[0, 0], [0.105, 0], [0.1, 0.09], [0.075, 0.19], [0, 0.22]], 0, 0.14, 0, 10)
      if (apron) kit.box(g, apron, 0.1, 0.16, 0.02, 0, 0.1, 0.1)
      for (const s of [-1, 1]) { kit.rod(g, coat, [s * 0.08, 0.32, 0], [s * 0.12, 0.19, 0.03], 0.027); kit.ball(g, '#f0c09a', 0.028, s * 0.122, 0.175, 0.03) }
      kit.ball(g, '#f0c09a', 0.09, 0, 0.43, 0)
      kit.ball(g, hat ?? hair, 0.093, 0, 0.455, -0.02, 0.078)
      if (hat) kit.ball(g, '#ffffff', 0.028, 0, 0.545, -0.02)
      for (const s of [-1, 1]) kit.ball(g, '#241d2b', 0.012, s * 0.034, 0.435, 0.084)
      return g
    }
    /** Puts a doll on a route at k, facing the way it goes, with a hop in its step. */
    const stroll = (g: T.Object3D, way: T.CatmullRomCurve3, k: number, beat: number, back = false) => {
      way.getPoint(k, g.position)
      const d = way.getTangent(Math.min(0.999, Math.max(0.001, k)))
      g.rotation.y = Math.atan2(d.x, d.z) + (back ? Math.PI : 0)
      if (k > 0 && k < 1) g.position.y += 0.045 * Math.abs(Math.sin(beat))
    }
    const line = (...p: [number, number, number][]) => new T.CatmullRomCurve3(p.map((v) => new T.Vector3(...v)))

    // ---------- the king crab ----------
    const reef = kit.group(root, RX, 0, RZ); reef.scale.set(1.3, 1, 1.15)
    kit.disk(reef, rock, 1.25, 0.32, 0, -0.05, 0, 0.98, 9); kit.disk(reef, '#f6fafc', 1.02, 0.09, 0, 0.26, 0, 0.88, 9)
    for (const [x, z, r] of [[-1.25, 0.35, 0.26], [1.3, 0.4, 0.22], [0.9, 0.95, 0.18]]) { kit.ball(root, rock, r, RX + x * 1.3, 0.02, RZ + z * 1.2, r * 0.8); kit.ball(root, '#f6fafc', r * 0.8, RX + x * 1.3, r * 0.35, RZ + z * 1.2, r * 0.5) }
    const SX = 16.9, SZ = 1.9 // where the swim starts, on the Russian shore, seen from the rock
    const beach = kit.live(root, RX, 0, RZ), boss = crab(kit, beach)
    const young = [0, 1, 2, 3].map(() => crab(kit, beach, true).g), youngAt: V2[] = [[-2.2, 0.5], [2.3, 0.7], [1.15, 1.75], [-1.05, 1.75]]
    for (const y of young) { y.userData.live = true }
    const lab = kit.live(beach, SX + 0.6, G - 0.02, SZ + 1.5), prof = doll(lab, '#f7f8f8', { trousers: '#59606c', hair: '#8d8d92' })
    lab.scale.setScalar(1.5); prof.rotation.y = -2.2
    for (const s of [-1, 1]) kit.ring(prof, '#2b2a33', 0.026, 0.007, s * 0.034, 0.435, 0.09)
    const pail = kit.live(lab, -0.22, 0.3, -0.14); kit.disk(pail, '#8fa3b3', 0.075, 0.14, 0, -0.1, 0, 0.1, 12)
    const guard = kit.person(beach, 7.5, G - 0.02, 3, { coat: '#5c6b45', trousers: '#4b573b', hat: '#4b573b', size: 1.35, turn: 0.5 })
    const eye = kit.live(beach)
    const swim = (k: number) => new T.Vector3(lerp(SX, 0, k), 0, lerp(SZ, 0, k) - 0.1 * Math.sin(k * Math.PI))
    const splash = (x: number, z: number, n = 30) => () => { sound.hiss({ from: 1700, to: 300, dur: 0.5, vol: 0.18 }); sparks.burst(at(beach, x, 0.1, z), { n, colors: ['#ffffff', '#a9ddec'], up: 2, speed: 1.1 }) }
    secret('crab', beach, {
      seconds: 9.5,
      cues: [[0.35, splash(0, 0, 40)], [1.3, () => sound.glide(700, 260, { dur: 0.4 })], [1.75, splash(SX, SZ, 16)],
        ...Array.from({ length: 13 }, (_, i): [number, () => void] => [2.1 + i * 0.27, () => sound.note(76 - i * 2, { voice: 'wood', dur: 0.12, vol: 0.13 })]),
        [3.9, () => sound.glide(1900, 2300, { dur: 0.45, vol: 0.05 })],
        [5.8, () => { sound.tune('55:.5 60:.5 64:.5 67:1.5', { bpm: 230, voice: 'brass' }); sparks.burst(at(beach, 0, 1.2, 0), { n: 34, colors: ['#ff6a4d', '#ffd98a', '#ffffff'], up: 2 }) }],
        ...[0, 1, 2, 3].map((i): [number, () => void] => [6.3 + i * 0.3, splash(youngAt[i][0], youngAt[i][1], 9)])],
      play(t) {
        const away = t > 0.4 && t < 1.2, k = ramp(t, 1.9, 5.5), walking = t > 1.8 && t < 5.6
        boss.g.visible = !away
        if (t <= 0.4) { boss.g.position.set(0, 0.34 - ramp(t, 0.1, 0.4) * 0.8, 0); boss.g.scale.setScalar(1.65) }
        else {
          const pour = part(t, 1.3, 1.75), p = swim(k)
          boss.g.position.set(pour < 1 ? lerp(SX + 0.3, SX, pour) : p.x, pour < 1 ? 0.75 + 0.5 * hop(pour, 0, 1) - 0.75 * pour : lerp(-0.02, 0.34, ramp(t, 5, 5.6)), pour < 1 ? lerp(SZ + 0.9, SZ, pour) : p.z)
          boss.g.scale.setScalar(t > 5.5 ? 1.65 : 0.3 + 1.35 * k)
          boss.g.visible = t > 1.3
        }
        boss.walk(t * 13, walking ? 0.45 : 0)
        const cheer = hold(t, 5.6, 6, 8.8, 9.4)
        boss.claws.forEach((c, i) => { c.rotation.x = -0.75 * cheer - 0.2; c.rotation.z = cheer * 0.3 * Math.sin(t * 9 + i * 2) })
        young.forEach((y, i) => {
          const s = 6.3 + i * 0.3, up = pop(part(t, s, s + 0.4)) * (1 - ramp(t, 8.9, 9.4))
          size(y, up * 0.5); y.position.set(youngAt[i][0], 0.02 + 0.12 * Math.abs(Math.sin(t * 6 + i)), youngAt[i][1])
        })
        lab.visible = t > 0.4 && t < 5
        lab.position.y = G - 0.02 + 0.25 * hop(t, 2.2, 2.5) + 0.25 * hop(t, 2.5, 2.8)
        pail.rotation.z = 2.1 * hold(t, 1.05, 1.35, 1.9, 2.2)
        guard.g.visible = true
        const halt = hold(t, 3.5, 3.8, 4.9, 5.3)
        guard.armR.rotation.x = -1.7 * halt; guard.g.position.y = G - 0.02 + 0.3 * hop(t, 4.4, 4.75); guard.g.rotation.y = 0.5 + 2.1 * ramp(t, 2.8, 3.4) + (0.7 * ramp(t, 3.6, 5)) - 2.8 * ramp(t, 8.6, 9.3)
        const e = t < 1.2 ? new T.Vector3(ramp(t, 0.3, 1.1) * SX * 0.76, 1.3, SZ * ramp(t, 0.3, 1.1) + 0.4) : swim(ramp(t + 0.25, 1.9, 5.5)).multiply(new T.Vector3(0.76, 1, 1)).add(new T.Vector3(0, 1.3, 0.4))
        eye.position.copy(e); eye.updateMatrixWorld()
      },
      idle(t) { boss.claws.forEach((c, i) => { c.rotation.x = -0.25 - 0.5 * Math.max(0, Math.sin(t * 1.4 + i * 1.6)); c.rotation.z = 0 }); boss.walk(t * 1.6, 0.12) },
      focus: 0.284, look: eye, photo: 7.8,
    })

    // ---------- the border ----------
    const border = kit.live(root)
    const pairs = posts.map(([[x, z], [u, w]]) => {
      const n = kit.live(border, x, G, z), s = kit.live(border, u, G, w)
      kit.box(n, '#f4c21f', 0.17, 0.95, 0.17); kit.box(n, '#22222a', 0.18, 0.26, 0.18, 0, 0.92, 0); kit.box(n, '#e9edf0', 0.1, 0.12, 0.02, 0, 0.66, 0.09)
      for (let i = 0; i < 6; i++) kit.box(s, i % 2 ? '#c5332e' : '#2f8a4e', 0.17, 0.19, 0.17, 0, i * 0.19, 0)
      kit.box(s, '#e9edf0', 0.1, 0.12, 0.02, 0, 0.66, 0.09)
      return [n, s]
    })
    // The line nobody can see: in the water along both rivers, and halfway between the posts on land.
    const middle = posts.slice(3, 7).map(([[x, z], [u, w]]): V2 => [(x + u) / 2, (z + w) / 2])
    const seam = new T.CatmullRomCurve3([...pasvik.slice(2, 5).reverse(), [3, 11.9], [4.9, 11.5], ...middle, ...river.slice(0, 6).reverse()].map(([x, z]) => new T.Vector3(x, G + 0.06, z)))
    const dashes = Array.from({ length: 22 }, (_, i) => {
      const g = kit.live(border)
      for (let k = 0; k < 3; k++) { const u = (i * 3 + k + 0.5) / 66, p = seam.getPointAt(u), d = seam.getTangentAt(u); kit.box(g, kit.lit('#ff5a3c'), 0.36, 0.05, 0.13, p.x, p.y, p.z).rotation.y = Math.atan2(-d.z, d.x) }
      return g
    })
    // When the line comes past each pair, as a share of its length.
    const passes = posts.map(([[x, z], [u, w]]) => { let best = 0, near = Infinity; for (let i = 0; i <= 200; i++) { const p = seam.getPointAt(i / 200), d = Math.hypot(p.x - (x + u) / 2, p.z - (z + w) / 2); if (d < near) { near = d; best = i / 200 } } return best })
    const plates = ([['NORGE', 12.6, 8.6, '#f4c21f', '#22222a'], ['РОССИЯ', 13, 14.1, '#c5332e', '#ffffff']] as [string, number, number, string, string][]).map(([text, x, z, bg, ink]) => { const g = kit.live(border, x, G + 0.75, z); kit.sign(g, text, 0.95, 0, 0, 0, { bg, ink, font: '800 88px system-ui, sans-serif' }); return g })
    act('posts', border, {
      seconds: 10,
      cues: [...passes.map((p, i): [number, () => void] => [0.6 + 4.4 * p, () => sound.note([60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 79][i], { voice: 'wood', dur: 0.25, vol: 0.14 })]), [5.4, () => sound.tune('60:.5 67', { bpm: 240, voice: 'brass', vol: 0.07 })], [6.1, () => sound.tune('57:.5 52', { bpm: 240, voice: 'brass', vol: 0.07 })]],
      play(t) {
        dashes.forEach((g, i) => (g.visible = t > 0.6 + (4.4 * i) / 22 && t < 8.9 + i * 0.04))
        pairs.forEach((two, i) => { const s = 0.6 + 4.4 * passes[i]; for (const k of [0, 1]) two[k].position.y = G + 0.5 * hop(t, s, s + 0.5) + 0.35 * hop(t, [5.4, 6.1][k], [5.4, 6.1][k] + 0.45) })
        plates.forEach((g, i) => size(g, pop(part(t, 5.4 + i * 0.7, 5.8 + i * 0.7)) * (1 - ramp(t, 9.1, 9.6))))
      },
      focus: 0.52, look: [11, 1.2, 10.6], photo: 7.5,
    })
    const bank = kit.live(root, 17.85, G, 3.9)
    const guest = kit.person(bank, 0.25, 0, 0, { coat: '#3f8fc4', hat: '#e9b23b', size: 1.35, turn: Math.PI / 2 - 0.35 })
    const ranger = kit.person(bank, -1.35, 0, -0.5, { coat: '#5c6b45', trousers: '#4b573b', hat: '#4b573b', size: 1.35, turn: 0.9 })
    const pebble = kit.live(bank); kit.ball(pebble, '#7d858f', 0.085, 0, 0, 0, 0.07)
    for (const [x, z] of [[-0.1, 0.42], [0.08, 0.5], [0.26, 0.4], [0.05, 0.36]]) kit.ball(bank, '#7d858f', 0.075, x, 0.04, z, 0.055)
    const bill = kit.live(bank, -0.45, 1.05, 0.1); kit.sign(bill, '8 000 kr', 0.36, 0, 0, 0, { bg: '#fff3c9', ink: '#b3202a', font: '800 84px system-ui, sans-serif' }); kit.box(bill, '#d7a43a', 1.76, 0.42, 0.02, 0, -0.21, -0.02)
    const loot = [0, 1, 2, 3, 4].map(() => { const p = kit.live(bank); kit.ball(p, '#7d858f', 0.07, 0, 0, 0, 0.055); return p })
    secret('stone', bank, {
      seconds: 8,
      cues: [[1.45, () => sound.glide(400, 1100, { dur: 0.5 })], [1.6, () => { sound.glide(2300, 2500, { dur: 0.6, vol: 0.09 }); sound.glide(2360, 2560, { dur: 0.6, vol: 0.07 }) }], [2.35, () => { sound.note(50, { voice: 'wood', vol: 0.25 }); sparks.burst(at(bank, 1.05, 1.1, -0.2), { n: 14 }) }], [4, () => sound.tune('60 59 58 57:2', { bpm: 260, voice: 'brass', vol: 0.07 })], ...[0, 1, 2, 3, 4].map((i): [number, () => void] => [5.35 + i * 0.13, () => sound.note(64 - i * 3, { voice: 'wood', dur: 0.15, vol: 0.18 })])],
      play(t) {
        const wind = hold(t, 0.4, 1.2, 1.35, 1.5), fly = part(t, 1.45, 2.35), leap = part(t, 1.6, 2.35), home = ramp(t, 2.9, 3.7)
        guest.armR.rotation.x = 2.2 * wind - 1.6 * hold(t, 1.4, 1.5, 1.8, 2.1)
        guest.g.position.y = 0.2 * hop(t, 1.3, 1.7)
        guest.g.rotation.y = Math.PI / 2 - 0.35 - 1.7 * ramp(t, 3.4, 3.9) + 1.7 * ramp(t, 7.3, 7.9)
        guest.head.rotation.x = 0.55 * hold(t, 4.2, 4.6, 6.8, 7.2)
        guest.armL.rotation.z = -1.4 * hold(t, 5, 5.3, 6.4, 6.8); if (t > 3) guest.armR.rotation.z = 1.4 * hold(t, 5, 5.3, 6.4, 6.8); else guest.armR.rotation.z = 0
        // He dives, and catches it with a hand's breadth to spare.
        const x = lerp(lerp(-1.35, 0.95, leap), -0.75, home), y = 0.62 * hop(leap, 0, 1) * 1.1 + 0.35 * leap * (1 - ramp(t, 2.4, 2.7))
        ranger.g.position.set(lerp(x, -1.35, ramp(t, 7.2, 7.8)), Math.max(0, y), lerp(-0.5, lerp(0.55, -0.3, leap), leap) * (1 - home) - 0.4 * home)
        ranger.g.rotation.set(0, 0.9 + 0.67 * leap - 0.9 * home, 0); ranger.g.rotation.x = 0.75 * hold(t, 1.7, 2, 2.4, 2.7)
        const reach = hold(t, 1.7, 2, 2.6, 2.9); ranger.armL.rotation.x = -2.6 * reach; ranger.armR.rotation.x = -2.6 * reach - 1.7 * hold(t, 3.9, 4.2, 6.8, 7.2)
        pebble.visible = t < 2.9
        if (fly <= 0) pebble.position.set(0.35 - 0.2 * wind, 0.3 + 0.75 * wind + guest.g.position.y, 0.22)
        else pebble.position.set(lerp(0.4, 1.2, fly), 0.95 + 0.45 * hop(fly, 0, 1) + 0.1 * fly - 0.7 * ramp(t, 2.4, 2.7), lerp(0.1, -0.25, fly))
        size(bill, pop(part(t, 4, 4.4)) * (1 - ramp(t, 6.9, 7.3)))
        loot.forEach((p, i) => { const s = 5.05 + i * 0.13, k = part(t, s, s + 0.35); p.visible = k > 0 && t < 7.6; p.position.set(0.25 + (i - 2) * 0.17, lerp(0.35, 0.05, k * k), 0.25 + 0.12 * (i % 2)) })
      },
      idle(t) { pebble.position.set(0.35, 0.3 + 0.13 * Math.abs(Math.sin(t * 2.4)), 0.22) },
      focus: 0.142, look: [0.1, 1.45, 0], photo: 4.8,
    })

    // ---------- where three countries meet ----------
    const cairn = kit.live(root, -9, G, 16.4)
    for (let i = 0; i < 26; i++) { const k = i / 26, a = i * 2.4, r = 0.46 * (1 - k * 0.8); kit.ball(cairn, ['#8b9199', '#767c85', '#a2a6a8'][i % 3], 0.16 - 0.05 * k, Math.cos(a) * r, 0.06 + k * 0.62, Math.sin(a) * r, 0.11) }
    kit.cone(cairn, '#d8d6cf', 0.2, 0.36, 0, 0.68, 0, 3)
    const zones = [{ x: 0.95, z: -0.35, c: ['#2f8a4e', '#c5332e'], s: '22:00' }, { x: -0.75, z: 0.75, c: ['#ffffff', '#2f62a8'], s: '23:00' }, { x: -0.95, z: -0.35, c: ['#f4c21f', '#22222a'], s: '00:00' }].map((z, i) => {
      const g = kit.live(cairn, z.x, 0, z.z)
      for (let i = 0; i < 4; i++) kit.box(g, z.c[i % 2], 0.1, 0.13, 0.1, 0, i * 0.13, 0)
      const rocket = kit.live(cairn, z.x, 0.5, z.z); kit.disk(rocket, z.c[1], 0.06, 0.24, 0, 0, 0, 0.06, 8); kit.cone(rocket, '#ffd76a', 0.08, 0.12, 0, 0.24, 0, 8)
      const time = kit.live(cairn, 0, 1.55, 0); kit.sign(time, z.s, 0.5, 0, 0, 0, { bg: '#161a30', ink: '#ffd76a', font: '800 96px ui-monospace, monospace' })
      const face = time.children[0] as T.Mesh, ink = face.material as T.MeshStandardMaterial
      if (ink.map) { ink.emissive.set('#ffffff'); ink.emissiveMap = ink.map; ink.emissiveIntensity = 0.9 }
      // The firework: two shells of light that open like a flower.
      const flower = kit.live(cairn, z.x * 1.2, 2.5, z.z), tone = ['#6dff9a', '#8fc0ff', '#ffd24a'][i]
      for (let k = 0; k < 26; k++) { const a = k * 2.4, y = 1 - (2 * (k + 0.5)) / 26, r = Math.sqrt(1 - y * y), far = k % 2 ? 1 : 0.62; kit.ball(flower, kit.lit(k % 2 ? tone : '#fff4d0'), 0.05, Math.cos(a) * r * far, y * far, Math.sin(a) * r * far) }
      kit.halo(flower, tone, 2.6, 0, 0, 0, { always: true, strength: 0.45 })
      return { ...z, rocket, time, flower }
    })
    const reveller = kit.person(cairn, 0.25, 0, 0.95, { coat: '#d8573c', hat: '#2f62a8', size: 1.35 })
    kit.cone(reveller.head, '#ffd76a', 0.07, 0.2, 0, 0.16, 0, 10)
    const bangs = [1.5, 3.6, 5.7], bang = (z: number, i: number) => () => { sound.hiss({ from: 700, to: 150, dur: 0.6, vol: 0.2 }); sound.tune('72:.5 76:.5 79:1', { bpm: 260, voice: 'glass' }); for (const d of [0, 0.35]) sparks.burst(at(cairn, zones[i].x * 1.2 + d, 2.4 + d, z), { n: 26, colors: [['#5fe08a', '#ff7a6d', '#ffffff'], ['#ffffff', '#7fb2ff', '#cfe3ff'], ['#ffd76a', '#ff9a4a', '#ffffff']][i], up: 0.9, speed: 1.7, gravity: 1.1, life: 1.8, size: 0.06 }) }
    secret('newyear', cairn, {
      seconds: 9.5, when: 'night', otherwise: 'Three countries, three kinds of time, and nobody about. This is a place for a party, but not before dark.',
      cues: bangs.flatMap((b, i): [number, () => void][] => [[b - 0.8, () => sound.glide(500, 1900, { dur: 0.75, vol: 0.05 })], [b, bang(zones[i].z, i)]]).concat([[7.7, () => sound.glide(130, 80, { dur: 1, type: 'sawtooth', vol: 0.05 })]]),
      play(t) {
        zones.forEach((z, i) => {
          const b = bangs[i], k = part(t, b - 0.8, b)
          z.rocket.visible = k < 1 && (t === 0 || t < b)
          z.rocket.position.set(z.x * (1 + 0.2 * k), 0.5 + 2.2 * k * k, z.z)
          size(z.time, pop(part(t, b - 1.2, b - 0.8)) * (1 - ramp(t, i === 2 ? 8.6 : b + 0.6, i === 2 ? 9 : b + 0.85)))
          size(z.flower, (0.15 + 0.85 * pop(part(t, b, b + 0.5))) * (t > b ? 1 : 0) * (1 - ramp(t, b + 0.9, b + 1.5))); z.flower.position.y = 2.5 - 0.35 * part(t, b + 0.4, b + 1.5)
          const bounce = hold(t, b, b + 0.1, b + 0.9, b + 1)
          if (bounce) reveller.g.position.y = bounce * [0.34, 0.24, 0.12][i] * Math.abs(Math.sin((t - b) * 7))
        })
        if (!bangs.some((b) => t > b && t < b + 1)) reveller.g.position.y = 0
        const arms = Math.max(...bangs.map((b) => hold(t, b - 0.1, b + 0.1, b + 0.9, b + 1.2)))
        reveller.armL.rotation.z = -2.6 * arms; reveller.armR.rotation.z = 2.6 * arms
        // By the third midnight it is past bedtime.
        const nap = hold(t, 7, 7.5, 9, 9.4); reveller.g.rotation.z = 1.45 * nap; reveller.g.position.y += 0.1 * nap
      },
      focus: 0.193, look: [0, 2.6, 0], photo: 6,
    })

    // ---------- the town ----------
    const town = kit.live(root, T0[0], G, T0[1])
    const homes = ([[-2.3, -0.9, '#d9b04a'], [-1.1, -1.5, '#c8553d'], [0.3, -1.6, '#5f8fae'], [1.6, -1.2, '#e6e0d0'], [-2.2, 0.6, '#7fa37c'], [-0.9, 0.05, '#e8e2d4'], [0.5, -0.1, '#cf7a3d'], [1.8, 0.35, '#a8433a'], [2.2, 1.65, '#6f97ad'], [-1.9, 1.95, '#c8553d']] as [number, number, string][]).map(([u, w, c], i) => {
      const x = u * 1.22, z = w * 1.15, g = kit.live(town, x, 0, z), wide = 0.78 + 0.16 * dice(i, 2)
      kit.house(g, c, i * 0.001, 0, { w: wide, d: 0.8, h: 0.52 + 0.12 * dice(i, 5), roof: i % 3 ? '#e9eff2' : '#555c68', pitch: 0.42, turn: (i % 2 ? Math.PI / 2 : 0) + 0.12 * (dice(i, 9) - 0.5), chimney: false })
      kit.box(town, '#9c5a48', 0.13, 0.98, 0.13, x + 0.12, 0, z - 0.1) // the brick chimneys stand by themselves: see the act
      return g
    })
    for (const [x, z] of [[-1.8, 1.3], [1.2, 1.2], [3.1, 0.6], [-3.2, 1.6]]) kit.lamp(town, x, z)
    // Andersgrotta: a concrete doorway into the rock.
    const door = kit.group(town, 0.5, 0, 2.2)
    kit.ball(door, rock, 0.78, 0, -0.05, -0.35, 0.68, 0.5); kit.ball(door, '#f6fafc', 0.6, 0, 0.34, -0.38, 0.34, 0.38)
    kit.box(door, '#b9bbb8', 0.78, 0.66, 0.4, 0, 0, 0); kit.box(door, '#26232c', 0.5, 0.5, 0.03, 0, 0, 0.2); kit.box(door, kit.glow('#ffb85c', '#3a3038'), 0.34, 0.08, 0.02, 0, 0.55, 0.205)
    const folk = ['#d8573c', '#3b7ea1', '#e9b23b', '#6f9e5b', '#8a5a9e', '#c98a4a'].map((c, i) => doll(town, c, i % 2 ? { skirt: '#5a4a5e', hat: '#e6ddcc' } : { hat: ['#8a3b32', '#33506b', '#4b573b'][i / 2] }))
    const flight = [[-3.2, 0.1], [-1.9, -0.6], [1.3, 0.6], [2.9, 1], [-0.3, 0.8], [1.5, 2]].map(([x, z]) => line([x, 0, z], [lerp(x, 0.5, 0.5), 0, lerp(z, 3.1, 0.75)], [0.5, 0, 2.95], [0.5, 0, 2.35]))
    const planes = [[0, 0], [-0.9, -0.8], [-0.9, 0.8]].map(([x, z]) => { const g = kit.live(town); kit.ball(g, '#454b57', 0.42, 0, 0, 0, 0.09, 0.09); kit.box(g, '#454b57', 0.24, 0.03, 1.15, 0.06, 0, 0); kit.box(g, '#454b57', 0.13, 0.03, 0.42, -0.38, 0.03, 0); kit.box(g, '#454b57', 0.13, 0.18, 0.03, -0.38, 0.03, 0); return Object.assign(g, { off: [x, z] }) })
    act('town', town, {
      seconds: 11, solo: true, // no air raids at a party
      cues: [[0.1, () => { for (let i = 0; i < 3; i++) { sound.glide(300, 620, { dur: 0.55, delay: i * 1.1, type: 'triangle', vol: 0.06 }); sound.glide(620, 300, { dur: 0.55, delay: i * 1.1 + 0.55, type: 'triangle', vol: 0.06 }) } }], [2.4, () => { sound.glide(70, 62, { dur: 2.4, type: 'sawtooth', vol: 0.08 }); sound.hiss({ from: 180, to: 90, dur: 2.6, vol: 0.2 }) }],
        ...homes.map((_, i): [number, () => void] => [7.1 + i * 0.2, () => sound.note([60, 62, 64, 67, 69, 72, 74, 76, 79, 84][i], { voice: 'wood', dur: 0.3, vol: 0.13 })])],
      play(t) {
        folk.forEach((f, i) => { const go = part(t, 0.2 + i * 0.12, 2.3 + i * 0.1), back = part(t, 5.4 + i * 0.15, 7 + i * 0.12); f.visible = t > 0 && (go < 1 || back > 0) && t < 10.7; f.scale.setScalar(1.25); stroll(f, flight[i], back > 0 ? 1 - back : go, t * 13 + i, back > 0); if (back >= 1) f.position.y = 0.1 * Math.abs(Math.sin(t * 6 + i)) })
        planes.forEach((p, i) => { p.visible = t > 2.2 && t < 5; const k = part(t, 2.2, 5); p.position.set(lerp(-7.5, 7.5, k) + p.off[0], 2.4 + 0.1 * Math.sin(t * 3 + i), p.off[1] + 0.5) })
        homes.forEach((h, i) => { const gone = ramp(t, 3 + i * 0.12, 3.8 + i * 0.12), up = pop(part(t, 7.1 + i * 0.2, 7.55 + i * 0.2)), k = t < 6.5 ? 1 - gone : up; h.visible = k > 0.01; h.scale.set(1, Math.max(0.01, k), 1) })
      },
      focus: 0.255, look: [0.1, 1.5, 0.6],
    })
    // The yard by the harbour, where trawlers from all over the Barents Sea come for repairs.
    kit.box(root, '#dfe5e8', 1.05, 0.85, 0.72, 0.95, G, -1.12); kit.box(root, '#3f76a8', 1.07, 0.2, 0.74, 0.95, G + 0.6, -1.12); kit.box(root, '#8a96a0', 0.5, 0.52, 0.02, 0.95, G, -1.49); kit.box(root, '#f4f8fa', 1.1, 0.05, 0.78, 0.95, G + 0.85, -1.12)
    // The street sign, in two alphabets.
    const post = kit.group(root, -2.3, G, 4.9)
    for (const s of [-0.62, 0.62]) kit.rod(post, '#59606c', [s, 0, 0], [s, 1.02, 0], 0.025)
    kit.sign(post, 'KIRKENES', 0.3, 0, 0.86, 0.03, { bg: '#2c5fa8', ink: '#ffffff', font: '700 84px system-ui, sans-serif' }); kit.sign(post, 'КИРКЕНЕС', 0.3, 0, 0.54, 0.03, { bg: '#2c5fa8', ink: '#ffffff', font: '700 84px system-ui, sans-serif' })
    kit.box(post, '#24508f', 1.42, 0.66, 0.02, 0, 0.37, 0)

    // ---------- the coastal express ----------
    const quay = kit.live(root, 3.1, 0, 1.2); quay.rotation.y = -Math.PI / 2 // on the east side of town: the ship lies with its bow to the north
    kit.box(quay, '#a08a72', 3.9, 0.34, 0.5, 0.1, 0, 0.92); for (let i = 0; i < 6; i++) kit.disk(quay, '#6d5847', 0.05, 0.4, -1.7 + i * 0.72, -0.1, 0.68, 0.05, 6)
    kit.block(quay, '#b9583f', 1, 0.5, 0.5, -1.5, 1.6, { y: G, roof: '#e9eff2', floors: 1 })
    const ship = carries(kit.live(quay), 'coast'), hull = kit.live(ship), party = welcome(kit, root, doll, 0.34)
    const cheer = () => { sound.tune('55:.5 60:.75 60:.25 64:.5 67:.5 72:1 67:.5 72:1.5', { bpm: 150, voice: 'brass', vol: 0.09 }); for (const z of [-0.4, 1, 2.6]) sparks.burst([2, 1.3, z], { n: 26, colors: ['#ba1f33', '#ffffff', '#1d3a72', '#e9b23b'], up: 1.6, speed: 0.9, life: 2.4, size: 0.05 }) }
    waters('coast', { lane: sketch([[38, -20], [29, -14.6], [20.5, -11.9], [15.6, -7.6], [8, -6.4], [4.4, -4], [2.95, -1.4], [2.84, 0.8, 'Kirkenes', [1, 0]]]), size: 5.4, far: 3, welcome: { greet: (come) => { party.greet(come); if (come) cheer() }, yaw: -52 } })
    every((t, dt) => party.update(t, dt))
    kit.area(hull, '#22242e', [[-1.45, -0.34], [0.8, -0.34], [1.6, 0], [0.8, 0.34], [-1.45, 0.34]], { h: 0.34, soft: false, y: -0.04 }); kit.area(hull, '#c8372d', [[-1.47, -0.35], [0.8, -0.35], [1.63, 0], [0.8, 0.35], [-1.47, 0.35]], { h: 0.06, soft: false, y: 0.27 })
    kit.box(hull, '#ffffff', 2.05, 0.3, 0.58, -0.3, 0.32, 0); kit.box(hull, '#ffffff', 1.45, 0.24, 0.5, -0.22, 0.6, 0); kit.box(hull, '#ffffff', 0.4, 0.17, 0.52, 0.42, 0.82, 0)
    for (const [w, y, d, x] of [[1.95, 0.42, 0.6, -0.3], [1.35, 0.68, 0.52, -0.22], [0.42, 0.88, 0.54, 0.42]]) kit.box(hull, kit.window, w, 0.09, d, x, y, 0)
    kit.disk(hull, '#c8372d', 0.15, 0.4, -0.5, 0.84, 0, 0.13, 14); kit.disk(hull, '#22242e', 0.135, 0.07, -0.5, 1.22, 0, 0.13, 14); kit.rod(hull, '#e6e8ea', [0.42, 0.95, 0], [0.42, 1.4, 0], 0.016)
    const trip = line([0, 0, 0], [-1.6, 0, -0.35], [-3.4, 0, -0.95], [-5, 0, -1.2])
    const trippers = ['#e9b23b', '#d8573c', '#5b9a63', '#8a5a9e', '#3b7ea1'].map((c, i) => { const g = doll(quay, c, { hat: ['#33506b', '#e9e2d3', '#c8372d', '#e9b23b', '#f4f4ef'][i] }); kit.box(g, ['#7a4f35', '#33506b', '#b3203a', '#4b573b', '#59606c'][i], 0.09, 0.15, 0.2, 0.18, 0.04, 0.03); return g })
    const gang = trippers.map((_, i) => line([0.3, 0.62, 0.25], [0.35, 0.36, 0.95], [0.9 + i * 0.1, 0.34, 1], [1.9 + (i % 3) * 0.34, G, 1.75 + Math.floor(i / 3) * 0.42]))
    const horn = () => { sound.note(46, { dur: 1.1, voice: 'brass', vol: 0.15 }); sound.note(53, { dur: 1.1, voice: 'brass', vol: 0.11 }); sparks.burst(at(hull, -0.5, 1.35, 0), { n: 14, colors: ['#ffffff', '#dfe5ea'], speed: 0.3, up: 1.1, gravity: -0.4, life: 1.3, size: 0.1 }) }
    act('quay', quay, {
      seconds: 11,
      cues: [[0.1, horn], [4.6, horn], [5.2, () => sound.tune('60:.5 64:.5 67:.5 72', { bpm: 190, voice: 'glass' })], [7.6, () => sound.hiss({ from: 400, to: 900, dur: 2, vol: 0.12 })], [10, horn]],
      play(t) {
        // Rests with its bow to the north, out of the fjord, ready to go south again. Leaves, comes back, lets people off, and turns.
        const out = ramp(t, 0.2, 2.5), back = ramp(t, 2.9, 5), k = out - back
        trip.getPoint(k, ship.position)
        const d = trip.getTangent(Math.max(0.001, k)), lead = Math.atan2(-d.z, d.x), u = ramp(t, 2.3, 3)
        const west = lerp(Math.PI, lead > 0 ? lead : lead + TAU, Math.min(1, k * 4))
        const spin = ramp(t, 7.4, 9.8)
        ship.position.z -= 1.05 * hold(t, 7.2, 8, 9.3, 10.2); ship.rotation.y = west + Math.PI * u + Math.PI * spin - (t >= 9.8 ? TAU : 0)
        hull.rotation.x = 0.03 * Math.sin(t * 3) * (k > 0 ? 1 : 0)
        trippers.forEach((g, i) => { const s = 5 + i * 0.32, w = part(t, s, s + 1.9); g.visible = t > s && t < 10.8; g.scale.setScalar(1.25); stroll(g, gang[i], w, t * 11 + i); if (w >= 1) g.rotation.y = Math.PI - 0.4 + 0.8 * dice(i) })
      },
      idle(t) { hull.position.y = 0.02 * Math.sin(t * 1.5) },
      focus: 0.216, look: [0.3, 1.3, 0.2],
    })

    // ---------- the mine ----------
    const mx = -3.4, mz = 8.7
    kit.hill(root, mx, mz, 2.7, 1.9, { colors: ['#8b7566', '#9a7c68', '#c9ccd0', '#f6fafc'], seed: 6, stretch: 1.15, rough: 0.2 })
    const mine = kit.live(root, mx + 0.3, G, mz + 1.75)
    kit.box(mine, '#6f6660', 1.5, 1, 1.4, 0, 0, -0.8)
    const arch = (r: number, up: number): V2[] => [[-r, 0], ...Array.from({ length: 11 }, (_, i): V2 => [-Math.cos((i / 10) * Math.PI) * r, up + Math.sin((i / 10) * Math.PI) * r]), [r, 0]]
    kit.cut(mine, '#a7a29a', arch(0.66, 0.42), 0.3, 0, 0, -0.05); kit.cut(mine, '#1f1c24', arch(0.5, 0.4), 0.05, 0, 0, 0.09); const warm = kit.live(mine, 0, 0, 0.12); kit.cut(warm, kit.lit('#ffb65c'), arch(0.42, 0.34), 0.02)
    // The ore railway, north to the works by the harbour.
    for (const s of [-0.13, 0.13]) kit.tube(root, '#4c4a52', [[mx + 0.3 + s, G + 0.03, mz + 1.7], [mx + 0.5 + s, G + 0.03, mz + 2.7], [mx + 1.9, G + 0.03, mz + 3.2 - s], [mx + 3.3 - s, G + 0.03, mz + 1.9], [mx + 3.2 - s, G + 0.03, mz - 0.6], [mx + 1.6, G + 0.03, mz - 2.6 - s], [-4, G + 0.03, 5.1 - s], [-5 - s, G + 0.03, 4.6]], 0.022)
    kit.cone(root, '#4f444b', 0.6, 0.55, -5.3, G - 0.02, 3.9, 9); kit.cone(root, '#5d5058', 0.4, 0.36, -5.85, G - 0.02, 4.5, 9)
    for (const [x, z, a] of [[mx + 3.36, mz + 1.3, 1.62], [mx + 3.36, mz + 0.65, 1.55]]) { const w = kit.group(root, x, G + 0.05, z); w.rotation.y = -a; kit.box(w, '#8a3b32', 0.52, 0.2, 0.3, 0, 0.06, 0); kit.ball(w, '#4a3f45', 0.24, 0, 0.27, 0, 0.1, 0.13); for (const u of [-0.16, 0.16]) kit.box(w, '#2b2a33', 0.1, 0.09, 0.3, u, 0, 0) }
    const pole = kit.group(mine, 1.35, 0, 0.75); kit.rod(pole, '#f2efe8', [0, 0, 0], [0, 2.1, 0], 0.02); kit.ball(pole, '#e2b04a', 0.035, 0, 2.12, 0)
    const cloth = kit.live(mine, 1.35, 0, 0.75)
    for (const [c, w, h, x, y, d] of [['#ba1f33', 0.75, 0.54, 0.39, 0, 0.014], ['#ffffff', 0.75, 0.15, 0.39, 0.195, 0.02], ['#ffffff', 0.14, 0.54, 0.29, 0, 0.02], ['#1d3a72', 0.75, 0.07, 0.39, 0.235, 0.026], ['#1d3a72', 0.07, 0.54, 0.29, 0, 0.026]] as [string, number, number, number, number, number][]) kit.box(cloth, c, w, h, d, x, y, 0)
    const freed = Array.from({ length: 9 }, (_, i) => { const g = doll(mine, ['#7a5a62', '#5d6b7d', '#8a7452', '#6a6f58', '#7f5f4e'][i % 5], i % 2 ? { skirt: '#4c4654', hat: '#d8cfbe' } : { hat: '#4a4650' }); if (i % 3 === 1) { kit.ball(g, '#ffffff', 0.1, 0.02, 0.27, 0.12, 0.06, 0.06); kit.ball(g, '#f0c09a', 0.042, 0.1, 0.29, 0.14) } return g })
    const exits = freed.map((_, i) => line([0, 0, 0.1], [0.05, 0, 0.7], [(i % 5 - 2) * 0.32, 0, 1.15 + Math.floor(i / 5) * 0.3], [(i % 5 - 2) * 0.46 + (i > 4 ? 0.2 : 0), 0, 1.35 + Math.floor(i / 5) * 0.5]))
    const babies = Array.from({ length: 10 }, (_, i) => { const a = Math.PI * (0.06 + (0.88 * i) / 9), g = kit.live(mine, -Math.cos(a) * 1.15, 0.62 + Math.sin(a) * 1.05, 0.25); kit.ball(g, kit.lit('#fff0b8'), 0.075); kit.halo(g, '#ffd98a', 0.6, 0, 0, 0, { always: true, strength: 0.55 }); return g })
    act('mine', mine, {
      seconds: 11.5,
      cues: [[0.3, () => sound.note(43, { voice: 'organ', dur: 3, vol: 0.09 })], [4.6, () => sound.tune('60:1 65:1 67:1 69:2', { bpm: 130, voice: 'organ', vol: 0.09 })], ...babies.map((_, i): [number, () => void] => [6.8 + i * 0.3, () => sound.note([72, 74, 76, 79, 81, 84, 86, 88, 91, 96][i], { voice: 'glass', dur: 0.8, vol: 0.09 })])],
      play(t) {
        const open = hold(t, 0.2, 1.2, 10.6, 11.3); warm.scale.set(1, 0.35 + 0.65 * open, 1)
        freed.forEach((g, i) => { const s = 0.8 + i * 0.36, w = part(t, s, s + 2.4); g.visible = t > s && t < 11.2; g.scale.setScalar(1.25); stroll(g, exits[i], w, t * 9 + i); if (w >= 1) g.rotation.y = 0.15 * Math.sin(t + i) })
        const up = ramp(t, 4.4, 6.2) * (1 - ramp(t, 10.9, 11.4)); cloth.visible = up > 0; cloth.position.y = 0.1 + 1.4 * up; cloth.rotation.y = 0.12 * Math.sin(t * 3)
        babies.forEach((b, i) => size(b, pop(part(t, 6.8 + i * 0.3, 7.2 + i * 0.3)) * (1 - ramp(t, 10.6, 11.2))))
      },
      focus: 0.193, look: [0.4, 1.65, 0.6],
    })

    // ---------- the snow hotel ----------
    const hotel = kit.live(root, -11.6, G, 7.4)
    const shell = kit.live(hotel), white = '#f8fbfd', shade = '#d9e7f0'
    // A dome that is hollow, with a back that comes off: the walk ends in the bedroom.
    const AX = 1.15, AY = 1.02, AZ = 0.95, OPEN = -0.2, THIN = 0.87, wide = Math.acos(OPEN / AZ), inner = Math.acos(OPEN / AZ / THIN), rear = kit.live(shell)
    const dome = (g: T.Object3D, c: string | T.Material, k: number, from: number, to: number) => kit.mesh(g, new T.SphereGeometry(k, 40, 16, 0, TAU, from, to - from).rotateX(Math.PI / 2).scale(AX, AY, AZ), c)
    const ice = new T.MeshStandardMaterial({ color: '#a6d5ef', emissive: '#58a6d8', emissiveIntensity: 0.6, roughness: 0.6, side: T.BackSide })
    dome(shell, white, 1, 0, wide); dome(rear, white, 1, wide, Math.PI); dome(shell, ice, THIN, 0, inner)
    { const oval = (k: number, q: number) => Array.from({ length: 48 }, (_, i) => new T.Vector2(Math.cos((i / 48) * TAU) * AX * k * Math.sin(q), Math.sin((i / 48) * TAU) * AY * k * Math.sin(q))), rim = new T.Shape(oval(1, wide)); rim.holes.push(new T.Path(oval(THIN, inner))); kit.mesh(shell, new T.ShapeGeometry(rim).rotateY(Math.PI), '#eaf4fa', 0, 0, OPEN) }
    // The side rooms, without the part that would stick into the bedroom.
    for (const s of [-1, 1]) {
      const g = new T.SphereGeometry(1, 72, 48).scale(0.66, 0.6, 0.58).translate(s * 1.28, 0, 0.14).toNonIndexed(), P = g.attributes.position, N = g.attributes.normal, pos: number[] = [], nor: number[] = []
      for (let i = 0; i < P.count; i += 3) {
        const [x, y, z] = [0, 1, 2].map((k) => (P.getComponent(i, k) + P.getComponent(i + 1, k) + P.getComponent(i + 2, k)) / 3)
        if (z > OPEN - 0.03 && Math.hypot(x / AX, y / AY, z / AZ) < 0.95) continue
        for (let j = i; j < i + 3; j++) for (let k = 0; k < 3; k++) { pos.push(P.getComponent(j, k)); nor.push(N.getComponent(j, k)) }
      }
      const cut = new T.BufferGeometry(); cut.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); cut.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); kit.mesh(shell, cut, white)
      kit.ball(shell, kit.glow('#7fd4ff', '#7fb9da'), 0.13, s * 1.28, 0.32, 0.6, 0.13, 0.06)
    }
    kit.cut(shell, shade, arch(0.44, 0.34), 0.5, 0, 0, 0.8); kit.cut(shell, kit.glow('#7fd4ff', '#5b9cc4'), arch(0.33, 0.28), 0.04, 0, 0, 1.05)
    // Inside: the way in, lanterns of ice, and what the artists carved.
    kit.cut(shell, '#e4f4fc', arch(0.3, 0.3), 0.03, 0, 0, 0.55); kit.cut(shell, kit.lit('#3f86b8'), arch(0.23, 0.26), 0.03, 0, 0, 0.54)
    kit.area(shell, '#e3f2fa', Array.from({ length: 21 }, (_, i): V2 => { const a = -0.25 + ((Math.PI + 0.5) * i) / 20; return [Math.cos(a) * AX * 0.86, Math.max(OPEN, Math.sin(a) * AZ * 0.86)] }), { y: 0.004, h: 0.02, soft: false })
    for (const s of [-1, 1]) { kit.box(shell, kit.lit('#d8f6ff'), 0.09, 0.15, 0.09, s * 0.42, 0.02, 0.5); kit.box(shell, '#a8d8ee', 0.12, 0.03, 0.12, s * 0.42, 0.16, 0.5); kit.halo(shell, '#8fdcff', 0.6, s * 0.42, 0.12, 0.42, { always: true, strength: 0.35 }) }
    { const art = kit.lit('#eefaff'), deer = kit.group(shell, 0.6, 0.36, 0.38); deer.rotation.set(0.35, Math.PI + 0.75, 0, 'YXZ'); kit.cut(deer, art, [[-0.13, 0.12], [0.08, 0.12], [0.15, 0.24], [0.23, 0.22], [0.22, 0.17], [0.16, 0.15], [0.12, 0.02], [0.11, -0.1], [0.08, -0.1], [0.07, 0.03], [-0.07, 0.03], [-0.09, -0.1], [-0.12, -0.1], [-0.14, 0.04]], 0.015); for (const k of [0, 0.05]) kit.tube(deer, art, [[0.15 - k, 0.23, 0], [0.09 - k, 0.32, 0], [0.13 - k, 0.41, 0]], 0.009)
      const flake = kit.group(shell, -0.6, 0.45, 0.38); flake.rotation.set(0.35, Math.PI - 0.75, 0, 'YXZ'); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU, v = (r: number, q = 0): [number, number, number] => [Math.cos(a + q) * r, Math.sin(a + q) * r, 0]; kit.rod(flake, art, v(0), v(0.17), 0.01); for (const q of [-0.35, 0.35]) kit.rod(flake, art, v(0.09), v(0.145, q), 0.008) } }
    const cosy = kit.live(hotel, 0, 0.93, OPEN - 0.03); kit.sign(cosy, '−4 °C', 0.17, 0, 0, 0.012, { bg: '#1d4f7d', ink: '#ffffff', font: '800 88px system-ui, sans-serif' }); cosy.rotation.y = Math.PI
    const board = kit.live(hotel); kit.sign(board, 'HOTEL  −4°', 0.27, 0, 0.98, 1.02, { bg: '#1d4f7d', ink: '#ffffff', font: '800 88px system-ui, sans-serif' }); kit.box(board, '#1d4f7d', 1.66, 0.3, 0.3, 0, 0.83, 0.86)
    const bed = kit.live(hotel, 0, 0, 0.3)
    kit.box(bed, '#a8d8ee', 0.72, 0.2, 1.05, 0, 0, 0); kit.box(bed, '#8a6549', 0.68, 0.07, 1, 0, 0.2, 0); kit.box(bed, '#ffffff', 0.42, 0.09, 0.2, 0, 0.25, -0.38)
    const sleeper = kit.live(bed, 0, 0.32, -0.2); kit.ball(sleeper, '#d8573c', 0.17, 0, 0.02, 0.3, 0.13, 0.42); kit.ball(sleeper, '#f0c09a', 0.13, 0, 0.09, -0.13); kit.ball(sleeper, '#2f62a8', 0.135, 0, 0.13, -0.18, 0.12); kit.cone(sleeper, '#2f62a8', 0.09, 0.28, 0, 0.18, -0.2, 10).rotation.x = -0.7; kit.ball(sleeper, '#ffffff', 0.045, 0, 0.4, -0.41); for (const s of [-1, 1]) kit.ball(sleeper, '#241d2b', 0.017, s * 0.048, 0.11, 0)
    const fur = kit.live(bed, 0, 0.27, 0.54); kit.ball(fur, '#b9a083', 0.3, 0, 0.02, -0.36, 0.17, 0.42); for (const [x, y, z] of [[-0.12, 0.15, -0.3], [0.1, 0.16, -0.42], [0.02, 0.17, -0.2], [-0.2, 0.09, -0.5], [0.2, 0.09, -0.22]]) kit.ball(fur, '#efe6d6', 0.05, x, y, z, 0.03, 0.06)
    const gaze = kit.live(hotel), round = line([-1.9, 0, 1.4], [-2.35, 0, 0], [-1.5, 0, -1.35], [-0.2, 0, -1.15], [0, 0, 0.16])
    const pool = kit.live(hotel, 0, 0.012, 0.2); kit.area(pool, '#6fb7d4', [[-1.7, 0], [-0.9, -0.8], [0.7, -0.75], [1.75, 0.1], [0.9, 1.1], [-0.8, 1.05]], { h: 0.03 })
    const balloon = kit.live(hotel); kit.ball(balloon, '#e2453a', 1.02, 0, 0.35, 0, 0.92, 0.85); kit.ball(balloon, '#ff9a8a', 0.22, -0.42, 0.9, 0.5, 0.16, 0.12); kit.cone(balloon, '#b3332a', 0.13, 0.2, 0, 0.2, 0.92, 8).rotation.x = -1.4
    const cannon = kit.live(hotel, 2.05, 0, 1.15); cannon.rotation.y = 0.55
    kit.box(cannon, '#e9b23b', 0.4, 0.2, 0.34, 0, 0.08, 0); for (const s of [-1, 1]) kit.disk(cannon, '#22202b', 0.1, 0.05, 0.05, 0.1, s * 0.2 + 0.02, 0.1, 12).rotation.x = Math.PI / 2; const barrel = kit.disk(cannon, '#3b7ea1', 0.17, 0.42, 0.12, 0.45, 0, 0.21, 14); barrel.rotation.z = 1.05; kit.rod(cannon, '#59606c', [0, 0.25, 0], [0, 0.48, 0], 0.04)
    const sunny = kit.live(hotel, -1.6, 2.4, 0); kit.ball(sunny, kit.lit('#ffd24a'), 0.36); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; kit.rod(sunny, kit.lit('#ffd24a'), [Math.cos(a) * 0.46, Math.sin(a) * 0.46, 0], [Math.cos(a) * 0.64, Math.sin(a) * 0.64, 0], 0.03) }
    act('snowhotel', hotel, {
      seconds: 15.4,
      cues: [...([[0.3, () => sound.tune('76:.5 79:.5 84', { bpm: 240, voice: 'glass' })], [0.8, () => sound.hiss({ from: 900, to: 250, dur: 1.4, vol: 0.14 })], [2.3, () => sound.glide(300, 800, { dur: 0.25 })], [3.7, () => sound.glide(150, 520, { dur: 1.3, vol: 0.07, type: 'triangle' })], [5, () => sound.hiss({ from: 2600, to: 1500, dur: 2, vol: 0.14 })], [7.4, () => { sound.glide(620, 90, { dur: 1.4, type: 'sawtooth', vol: 0.07 }) }], ] as [number, () => void][]).map(([s, f]): [number, () => void] => [s < 7.4 ? s / 1.35 : 5.5, f]), [7.2, () => sound.hiss({ from: 700, to: 300, dur: 1.3, vol: 0.08 })], [9.6, () => sound.tune('60:.5 64:.5 67', { bpm: 240, voice: 'wood' })], [11.1, () => sound.tune('79:1 76:1 72:1 67:3', { bpm: 130, voice: 'glass', vol: 0.07 })]],
      play(now, dt) {
        const t = now < 5.5 ? now * 1.35 : now + 1.925 // the building goes fast: the room is what it is for
        const melt = ramp(t, 0.7, 2.1), grow = ramp(t, 5.1, 7.1), k = t < 4 ? 1 - melt : grow
        shell.visible = k > 0.02; shell.scale.set(lerp(1.08, 1, k), Math.max(0.01, k), lerp(1.08, 1, k))
        const off2 = hold(now, 6.9, 8.6, 13, 14.7); rear.visible = off2 < 0.98; rear.scale.y = Math.max(0.01, 1 - off2); size(cosy, pop(part(now, 9, 9.4)) * (1 - ramp(now, 12.9, 13.2)))
        ice.emissiveIntensity = 0.6 - 0.3 * hold(now, 11.2, 12, 13, 14)
        board.position.set(0, -0.95 * melt * (t < 6 ? 1 : 0), 0.35 * melt * (t < 6 ? 1 : 0)); board.rotation.z = -0.12 * melt * (t < 6 ? 1 : 0); board.scale.setScalar(t < 3 ? 1 : t < 7.2 ? Math.max(0.01, 1 - part(t, 3, 3.4)) : Math.max(0.01, pop(part(t, 8.6, 9)))); board.visible = board.scale.x > 0.02
        size(sunny, pop(part(t, 0.2, 0.7)) * (1 - ramp(t, 3, 3.4))); sunny.rotation.z = t
        size(pool, melt * (1 - ramp(t, 3.4, 4.2))); pool.position.y = 0.012
        // The guest wakes up in a puddle, sits up, looks round, and shuffles out of the way, bed and all. Then in again at the back, and under the skins.
        const wake = ramp(t, 2.2, 2.5) * (1 - ramp(now, 7.8, 8.8)), step = ramp(t, 2.9, 3.7), home = ramp(now, 7.1, 9.8), moves = (step > 0 && step < 1) || (home > 0 && home < 1)
        bed.visible = t > 0.6 && now < 14.9
        if (home > 0) round.getPoint(home, bed.position); else bed.position.set(-1.9 * step, 0, 0.3 + 1.1 * step)
        bed.position.y = (moves ? 0.08 * Math.abs(Math.sin(t * 12)) : 0) + 0.02 * home; bed.rotation.y = lerp(0.35 * step, Math.PI / 2, home); bed.scale.setScalar(1 - 0.06 * home)
        const tuck = ramp(now, 10.6, 11.4); fur.visible = tuck > 0; fur.scale.set(1, 0.5 + 0.5 * tuck + 0.03 * Math.sin(now * 2.5), Math.max(0.05, tuck))
        sleeper.rotation.x = 1.05 * wake; sleeper.position.y = 0.32 + 0.12 * wake + 0.25 * hop(t, 2.2, 2.55); sleeper.rotation.y = 0.5 * wake * Math.sin(t * 4)
        const look = hold(now, 6.6, 9.3, 12.5, 15); gaze.position.set(0, lerp(0, 0.3, look), lerp(0.2, 0, look)); gaze.updateMatrixWorld()
        if (dt && now > 11.5 && now < 12.8 && Math.random() < 0.12) sparks.burst(at(bed, 0, 0.55, -0.35), { n: 1, colors: ['#ffffff'], up: 0.25, speed: 0.05, gravity: -0.05, size: 0.05, life: 1 })
        const puff = pop(part(t, 3.7, 4.9)), off = part(t, 7.4, 8.9)
        balloon.visible = t > 3.7 && off < 1
        balloon.scale.setScalar(Math.max(0.01, puff * (1 - 0.93 * Math.min(1, off * 1.4))))
        balloon.position.set(2.2 * Math.sin(off * 9) * off, off * 3.4 + 0.25 * Math.sin(off * 20) * off, ramp(off, 0, 0.12) * 1.9); balloon.rotation.set(off * 14, off * 9, 0)
        cannon.position.x = 2.05 + (t > 4.9 && t < 7.1 ? 0.02 * Math.sin(t * 60) : 0)
        if (dt && t > 4.9 && t < 6.9 && Math.random() < 0.75) for (const f of [0.25, 0.6]) sparks.burst(at(hotel, lerp(1.75, 0.1, f), 0.95 + f * 0.8, lerp(0.95, 0.2, f)), { n: 3, colors: ['#ffffff', '#e6f2f8'], up: 0.7, speed: 0.6, gravity: 1.4, size: 0.09, life: 0.8 })
      },
      // Round the west side, along with the bed, to the back, where the wall is gone.
      walk: [[0, 0, 28, 0.85], [6.5, 0, 28, 0.85], [9.5, -165, 18, 0.42], [12.4, -172, 17, 0.4], [15.2, 0, 28, 0.85]],
      focus: 0.216, look: gaze, photo: 11.9,
    })

    // ---------- Vardø: the fortress and its tree ----------
    const fort = kit.live(root, VX - 2.3, G, VZ - 1.05), star: V2[] = Array.from({ length: 16 }, (_, i): V2 => { const a = (i / 16) * TAU, r = i % 2 ? 1 : 1.42; return [Math.cos(a) * r, Math.sin(a) * r * 0.92] })
    kit.area(fort, '#8d9198', star, { h: 0.34, soft: false }); kit.area(fort, '#a5ad86', star.map(([x, z]): V2 => [x * 0.93, z * 0.93]), { y: 0.3, h: 0.07, soft: false }); kit.area(fort, '#e6e1d4', star.map(([x, z]): V2 => [x * 0.66, z * 0.66]), { y: 0.35, h: 0.045, soft: true })
    kit.house(fort, '#f1ead8', 0.25, -0.55, { w: 0.6, d: 0.95, h: 0.42, y: 0.38, roof: '#8f3f35', turn: Math.PI / 2, pitch: 0.55 }); kit.flag(fort, -0.85, 0.36, -0.35, { h: 1.25 })
    const guns = [-0.05, 0.5].map((x, i) => { const g = kit.live(fort, x, 0.4, 0.92 - i * 0.08); g.rotation.y = -2.2; kit.disk(g, '#2b2d36', 0.075, 0.42, -0.1, 0.13, 0, 0.05, 10).rotation.z = -1.35; kit.box(g, '#7a4f35', 0.26, 0.08, 0.16, -0.05, 0.04, 0); for (const s of [-1, 1]) kit.disk(g, '#5a3b2a', 0.07, 0.03, 0, 0.07, s * 0.1 + 0.015, 0.07, 10).rotation.x = Math.PI / 2; return g })
    const sun = kit.live(fort, -1.35, -1.4, 2.75); kit.ball(sun, kit.lit('#ffcf4a'), 0.6); kit.halo(sun, '#ffb24a', 3.6, 0, 0, 0, { always: true, strength: 0.55 }); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; kit.rod(sun, kit.lit('#ffcf4a'), [Math.cos(a) * 0.72, Math.sin(a) * 0.72, 0], [Math.cos(a) * 0.95, Math.sin(a) * 0.95, 0], 0.04) }
    for (const s of [-1, 1]) kit.ball(sun, '#5a3520', 0.055, s * 0.2, 0.12, 0.57); kit.tube(sun, '#5a3520', [[-0.2, -0.08, 0.57], [0, -0.18, 0.59], [0.2, -0.08, 0.57]], 0.028)
    const pupils = ['#d8573c', '#e9b23b', '#3b7ea1', '#6f9e5b', '#b77fc0', '#e88a4a'].map((c, i) => { const g = doll(fort, c, { hat: ['#33506b', '#c8372d', '#e9e2d3'][i % 3] }); kit.box(g, '#8a3b4a', 0.14, 0.16, 0.07, 0, 0.18, -0.12); return g })
    const boom = (i: number) => () => { sound.hiss({ from: 260, to: 60, dur: 0.9, vol: 0.32 }); sound.note(31, { voice: 'wood', vol: 0.3, dur: 0.6 }); sparks.burst(at(guns[i], 0.4, 0.3, 0), { n: 36, colors: ['#ffffff', '#d9dde2', '#ffd98a'], up: 0.9, speed: 1.2, gravity: -0.3, size: 0.13, life: 1.4 }) }
    act('fortress', fort, {
      seconds: 9.5,
      cues: [[0.5, () => sound.tune('55:1 60:1 64:1 67:2', { bpm: 130, voice: 'glass' })], [3.3, boom(0)], [4.5, boom(1)], [5.2, () => sound.tune('72:.5 76:.5 79:.5 76:.5 79:.5 84:1', { bpm: 260, voice: 'bell' })]],
      play(t) {
        const up = hold(t, 0.4, 2.8, 8, 9.3); sun.visible = up > 0.01; sun.position.y = -1.5 + 2.35 * up; sun.rotation.y = 0.2; sun.rotation.z = 0.08 * Math.sin(t * 2)
        guns.forEach((g, i) => { const s = [3.3, 4.5][i], b = hold(t, s, s + 0.06, s + 0.3, s + 0.8); g.position.set([-0.05, 0.5][i] + 0.1 * b, 0.4 + 0.05 * b, 0.92 - i * 0.08 - 0.18 * b) })
        pupils.forEach((g, i) => {
          const s = 4.9 + i * 0.12, run = ramp(t, s, s + 2.6), a = -0.2 + i * 0.4
          g.visible = t > 0.6 && t < 9.2; g.scale.setScalar(1.1)
          g.position.set(lerp(-0.12 + i * 0.22, 2.3 + Math.cos(a) * 0.6, run), lerp(0.4, 0, ramp(run, 0.45, 0.75)) + (t > s ? 0.22 : t > 3.3 ? 0.1 : 0) * Math.abs(Math.sin(t * 8 + i)), lerp(0.3 + 0.16 * (i % 2), 1.2 + 0.55 * Math.sin(a * 2), run))
          g.rotation.y = run > 0 && run < 1 ? 1.4 : t > 7.4 ? t * 5 + i : -0.6
        })
      },
      focus: 0.182, look: [0.35, 1.4, 0.9],
    })
    const plot = kit.live(root, VX - 2.85, G + 0.4, VZ - 0.75)
    const trunk = kit.live(plot), crown = kit.live(trunk), bare = kit.live(trunk), wraps = [0, 1, 2, 3, 4].map((i) => { const g = kit.live(trunk, 0, 0.12 + i * 0.13, 0), r = 0.1 + 0.05 * Math.sin((i / 4) * Math.PI); for (const [c, y] of [['#d8453a', 0], ['#ffffff', 0.05]] as [string, number][]) { const m = kit.ring(g, c, r, 0.042, 0, y, 0); m.rotation.x = Math.PI / 2 } return g })
    kit.tube(trunk, '#8a6a52', [[0, 0, 0], [0.02, 0.35, 0], [-0.02, 0.68, 0]], 0.045)
    for (const [x, y, z, r] of [[0, 0.86, 0, 0.26], [0.2, 0.74, 0.04, 0.18], [-0.2, 0.76, -0.02, 0.18]]) kit.ball(crown, '#6fa653', r, x, y, z)
    for (let i = 0; i < 12; i++) { const a = i * 2.4; kit.ball(crown, '#e23b2e', 0.036, Math.cos(a) * 0.24, 0.72 + 0.25 * dice(i, 3), 0.1 + Math.abs(Math.sin(a)) * 0.16) }
    for (const [x, y, z] of [[0.25, 1, 0.05], [-0.25, 0.95, 0], [0.05, 1.08, -0.1], [0.12, 0.95, 0.2]]) kit.rod(bare, '#7a6558', [0, 0.5, 0], [x, y, z], 0.018)
    const troops = [0, 1, 2, 3, 4].map((i) => doll(plot, i ? '#33475f' : '#23304a', { trousers: '#23304a', hat: i ? '#23304a' : '#c8372d' })), kids = ['#e9b23b', '#5fae7a'].map((c) => doll(plot, c, { hat: '#d8573c' }))
    const sprout = kit.live(plot); kit.rod(sprout, '#8a6a52', [0, 0, 0], [0, 0.32, 0], 0.022); for (const [x, y] of [[0.08, 0.3], [-0.08, 0.27], [0, 0.4]]) kit.ball(sprout, '#7cc05c', 0.075, x, y, 0, 0.055)
    const scarf = kit.live(sprout, 0, 0.13, 0); { const m = kit.ring(scarf, '#d8453a', 0.06, 0.034); m.rotation.x = Math.PI / 2 }
    secret('tree', plot, {
      seconds: 11, solo: true, // needs the same yard as the cannons
      cues: [...[0, 1, 2, 3, 4].map((i): [number, () => void] => [1 + i * 0.25, () => sound.note(60 + i * 2, { voice: 'wood', dur: 0.2 })]), [2.4, () => sound.hiss({ from: 400, to: 1300, dur: 2.2, vol: 0.2 })], [5.2, () => sound.tune('64 63 62 61:2', { bpm: 200, voice: 'brass', vol: 0.06 })], [6.2, () => sound.note(40, { voice: 'wood', vol: 0.25 })], [8, () => { sound.tune('67:.5 72:.5 76:.5 79:1', { bpm: 240 }); sparks.burst(at(plot, 0, 0.4, 0), { n: 18, colors: ['#7cc05c', '#ffd98a'] }) }], [8.8, () => sound.tune('60:.3 60:.3 60:.3 67:1', { bpm: 240, voice: 'brass', vol: 0.07 })]],
      play(t, dt) {
        const storm = hold(t, 2.3, 2.8, 4.3, 4.8), fall = ramp(t, 5.8, 6.25) ** 2, gone = t > 7 && t < 10.4
        trunk.visible = !gone; trunk.rotation.z = -storm * (0.4 + 0.12 * Math.sin(t * 17)) - fall * 1.5; if (t > 10.4) trunk.rotation.z = 0
        trunk.scale.setScalar(t > 10.4 ? Math.max(0.01, pop(part(t, 10.4, 10.95))) : 1)
        const leaves = t > 10.4 ? 1 : 1 - ramp(t, 2.7, 3.9); crown.visible = leaves > 0.02; crown.scale.setScalar(Math.max(0.01, leaves)); crown.position.y = 0.7 * (1 - leaves)
        wraps.forEach((w, i) => { const k = pop(part(t, 1 + i * 0.25, 1.3 + i * 0.25)) * (1 - ramp(t, 5 - i * 0.06, 5.4 - i * 0.06)); size(w, k) })
        if (dt && storm > 0.2) for (let i = 0; i < 3; i++) sparks.burst(at(plot, -1.4 + 2.8 * Math.random(), 0.2 + Math.random(), -0.4 + Math.random()), { n: 1, colors: ['#ffffff'], up: 0.1, speed: 2.2, gravity: 0.3, size: 0.04, life: 0.5 })
        troops.forEach((g, i) => { const a = [0.05, 0.75, 1.45, 2.35, 3.1][i], near = hold(t, 0.4, 0.9, 2.4, 2.9), r = 0.62 - 0.24 * near; g.visible = t > 0.2 && t < 10.7; g.scale.setScalar(1.05); g.position.set(Math.cos(a) * r, 0.1 * Math.abs(Math.sin(t * 9 + i)) * (near > 0 && t < 2.4 ? 1 : 0) + 0.14 * hop(t, 8.8 + i * 0.08, 9.1 + i * 0.08), Math.sin(a) * r * 0.85 + 0.02); g.rotation.set(0, Math.atan2(-Math.cos(a), -Math.sin(a)), 0); g.rotation.x = 0.4 * hold(t, 5.2, 5.6, 7, 7.4); if (t > 8.5) g.rotation.y = 0 })
        kids.forEach((g, i) => { const k = part(t, 6.7, 7.8) - part(t, 9.6, 10.5); g.visible = k > 0; g.scale.setScalar(0.85); g.position.set((i ? 0.2 : -0.2) - 0.9 * (1 - k), 0.08 * Math.abs(Math.sin(t * 12 + i)) * (k < 1 ? 1 : 0), 0.42 + 0.35 * (1 - k)); g.rotation.y = k < 1 ? (t < 9 ? 1.2 : -1.2) : Math.PI + (i ? -0.5 : 0.5) })
        const plant = part(t, 7.6, 8); sprout.visible = t > 6.8 && t < 10.4; sprout.position.set(plant < 1 ? lerp(kids[0].position.x + 0.15, 0, plant) : 0, 0.3 * (1 - plant), plant < 1 ? lerp(kids[0].position.z + 0.12, 0, plant) : 0); sprout.scale.setScalar(1 + 0.25 * pop(part(t, 8, 8.4)))
        size(scarf, pop(part(t, 9, 9.4)))
      },
      idle(t) { trunk.rotation.z = -0.07 - 0.05 * Math.sin(t * 2.6) },
      focus: 0.131, look: [0, 1.35, 0], photo: 2.2,
    })
    for (const [x, z, c, a] of [[VX + 4.2, VZ + 1.95, '#d9b04a', -0.2], [VX + 3.35, VZ + 1.65, '#6f97ad', 0.15], [VX + 0.75, VZ + 1.2, '#7fa37c', 0.2], [VX + 1.7, VZ + 1.75, '#c8553d', 0.1], [VX - 0.15, VZ - 2, '#e6e0d0', 0.3], [VX - 0.75, VZ - 2.6, '#c8553d', 0.2], [VX - 0.2, VZ + 1.05, '#d9b04a', 0], [VX + 5.2, VZ + 1.25, '#e6e0d0', -0.4], [VX - 1.15, VZ + 1.15, '#6f97ad', -0.1]] as [number, number, string, number][]) kit.house(root, c, x, z, { w: 0.52, d: 0.6, h: 0.4, y: G, turn: a, roof: '#e9eff2', pitch: 0.42 })

    // The church of 1958, white and steep, on the eastern side of the harbour.
    { const g = kit.group(root, VX + 2.55, G, VZ + 1.65); g.rotation.y = 0.1; kit.house(g, '#f6f3ea', 0, 0, { w: 0.5, d: 0.78, h: 0.36, roof: '#e9eff2', pitch: 1.15, chimney: false, door: false }); kit.box(g, '#f6f3ea', 0.2, 0.8, 0.2, 0.36, 0, 0.3); kit.cone(g, '#6b7480', 0.15, 0.62, 0.36, 0.8, 0.3, 4).rotation.y = Math.PI / 4; kit.box(g, kit.window, 0.09, 0.42, 0.02, 0, 0.14, 0.4) }

    // ---------- Steilneset ----------
    const still = kit.live(root, VX - 1.25, G, VZ + 2.3); still.rotation.y = -0.12 // along the south-western shore
    for (let i = 0; i < 12; i++) { const x = -1.5 + (i * 2.75) / 11; for (const s of [-1, 1]) kit.rod(still, '#c2ab88', [x, 0, s * 0.26], [x, 0.98, s * 0.2], 0.018); kit.rod(still, '#c2ab88', [x, 0.94, -0.2], [x, 0.94, 0.2], 0.014); if (i < 11) kit.rod(still, '#c2ab88', [x, i % 2 ? 0.05 : 0.9, 0.25], [x + 0.25, i % 2 ? 0.9 : 0.05, 0.25], 0.01) }
    kit.rod(still, '#c2ab88', [-1.5, 0.96, 0.2], [1.25, 0.96, 0.2], 0.014); kit.rod(still, '#c2ab88', [-1.5, 0.96, -0.2], [1.25, 0.96, -0.2], 0.014)
    // The corridor hangs in the frame. Its seaward side can be rolled up, to see who is walking there.
    kit.box(still, '#aaa498', 2.62, 0.5, 0.02, -0.12, 0.3, -0.12); kit.box(still, '#aaa498', 2.62, 0.02, 0.26, -0.12, 0.78, 0); kit.box(still, '#5b4d42', 2.62, 0.02, 0.26, -0.12, 0.3, 0); kit.box(still, '#26252b', 2.6, 0.46, 0.01, -0.12, 0.32, -0.105)
    kit.box(still, '#a08a6c', 0.6, 0.02, 0.2, -1.71, 0.15, 0).rotation.z = 0.5
    const veil = kit.live(still, -0.12, 0.79, 0.12), canvas = kit.box(veil, '#aaa498', 2.62, 0.49, 0.02, 0, -0.49, 0); canvas.name = 'corridor'
    const lamps = Array.from({ length: 13 }, () => kit.live(veil)), bulbs = lamps.map(() => kit.live(still)) // 13 groups of 7: 91
    for (let i = 0; i < 91; i++) {
      const x = -1.36 + (i * 2.48) / 90, y = 0.38 + 0.32 * dice(i, 8), n = Math.floor(i / 7); kit.box(veil, '#3b3b42', 0.042, 0.055, 0.01, x + 0.12, y - 0.79, 0.013); kit.box(lamps[n], kit.lit('#ffd070'), 0.044, 0.056, 0.012, x + 0.12, y - 0.79, 0.017)
      kit.box(still, '#6f8496', 0.034, 0.045, 0.006, x, y, -0.099); kit.rod(still, '#4a4850', [x, 0.78, -0.075], [x, y + 0.035, -0.075], 0.0025); kit.ball(still, '#5d5a58', 0.012, x, y + 0.025, -0.075); kit.ball(bulbs[n], kit.lit('#ffdc8c'), 0.0145, x, y + 0.024, -0.075)
    }
    bulbs.forEach((b, n) => kit.halo(b, '#ffb850', 0.42, -1.36 + (n * 7 + 3) * (2.48 / 90), 0.55, -0.06, { always: true, strength: 0.4 }))
    const room = kit.group(still, 1.85, 0, 0); for (const [x, z] of [[-0.36, -0.32], [0.36, -0.32], [-0.36, 0.32], [0.36, 0.32]]) kit.box(room, '#26262e', 0.04, 0.86, 0.04, x, 0, z); kit.box(room, '#26262e', 0.8, 0.05, 0.72, 0, 0.86, 0); kit.box(room, kit.glass('#3b3f4c', 0.42), 0.74, 0.84, 0.66, 0, 0.01, 0); kit.box(room, '#8d8a86', 0.16, 0.05, 0.16, 0, 0.2, 0); kit.box(room, '#8d8a86', 0.16, 0.24, 0.02, 0, 0.2, -0.08); for (const [x, z] of [[-0.07, -0.07], [0.07, -0.07], [-0.07, 0.07], [0.07, 0.07]]) kit.rod(room, '#8d8a86', [x, 0, z], [x, 0.2, z], 0.01)
    const flame = kit.live(still, 1.85, 0.25, 0); kit.cone(flame, kit.lit('#ff9a3c'), 0.07, 0.26); kit.cone(flame, kit.lit('#ffe08a'), 0.04, 0.17, 0, 0, 0.02); kit.halo(flame, '#ff9a3c', 0.9, 0, 0.12, 0, { always: true, strength: 0.35 })
    const visitor = doll(still, '#8a93a6', { hat: '#aab0bb', trousers: '#5d6474' })
    const IN = 2.4, OUT = 10.2, lit = (i: number) => lerp(IN, OUT, (i + 0.4) / 13), beside = kit.live(still)
    act('steilneset', still, {
      seconds: 15.4, solo: true, // a memorial
      cues: [[0.2, () => { sound.note(45, { voice: 'organ', dur: 5, vol: 0.08 }); sound.note(52, { voice: 'organ', dur: 5, vol: 0.05, delay: 0.6 }) }], [5.6, () => sound.note(45, { voice: 'organ', dur: 5, vol: 0.07 })], ...lamps.map((_, i): [number, () => void] => [lit(i), () => sound.note([69, 72, 76, 72, 67, 71, 74, 71, 65, 69, 72, 69, 64][i], { voice: 'glass', dur: 1.2, vol: 0.05 })]), [11, () => sound.note(45, { voice: 'organ', dur: 4, vol: 0.08 })]],
      play(t) {
        lamps.forEach((l, i) => (l.visible = t > lit(i) || (t === 0 && night() > 0.5))); bulbs.forEach((b, i) => (b.visible = t > lit(i)))
        veil.scale.y = 1 - 0.97 * hold(t, 1.2, 2.8, 10.9, 12.6)
        flame.visible = true; flame.scale.set(1, (0.75 + 0.9 * ramp(t, 11, 12.2) * (1 - ramp(t, 14.4, 15.3))) * (1 + 0.12 * Math.sin(t * 11)), 1)
        // One person walks the whole length, and a lamp for each of the dead comes on. At the end, they stop in front of the chair.
        const k = part(t, IN, OUT), up = part(t, 1.2, IN), down = part(t, OUT, 11.3), here = t < IN ? lerp(-2.3, -1.4, part(t, 0.4, IN)) : lerp(-1.4, 1.12, k), stands = t > 11.3
        visitor.visible = t > 0.2 && t < 15.1; visitor.scale.setScalar(lerp(0.84, 1, down))
        visitor.position.set(lerp(here, 1.36, down), 0.32 * up * (1 - down) + (stands ? 0 : 0.012 * Math.abs(Math.sin(t * 5))), lerp(0.02, 0.56, down))
        visitor.rotation.y = down > 0 ? lerp(Math.PI / 2 - 1.1, 2.2, ramp(t, 10.8, 11.8)) : Math.PI / 2 + 0.9 * (hold(t, 4.6, 5, 5.6, 6) + hold(t, 7.7, 8.1, 8.7, 9.1)) // now and then a look at one of them
        const near = hold(t, 1.4, 3, 9.8, 12.6), far = ramp(t || 15, 9.8, 12.6); /* at rest where the show ends: the camera stays while the card is open */ beside.position.set(lerp(lerp(-0.1, 0.5, far), here + 0.12, near), lerp(lerp(0.4, 0, far), 0.3, near), 0); beside.updateMatrixWorld()
      },
      idle(t) { flame.scale.y = 0.75 + 0.12 * Math.sin(t * 9) + 0.06 * Math.sin(t * 23); for (const l of lamps) l.visible = night() > 0.5 },
      // Along with the visitor, then slowly round the end: the chair in front, and all the windows behind it.
      walk: [[0, -40, 15, 0.5], [1.2, -38, 15, 0.5], [3.4, -14, 12, 0.32], [9.6, -4, 12, 0.32], [12.9, 42, 17, 0.56]],
      focus: 0.165, look: beside, photo: 13.4,
    })

    // ---------- the bird island ----------
    kit.area(root, '#8f9a78', [[HX - 1.7, HZ + 0.3], [HX - 0.8, HZ - 1], [HX + 0.9, HZ - 1.1], [HX + 1.8, HZ], [HX + 1.1, HZ + 1.2], [HX - 0.8, HZ + 1.5]], { h: 0.26 })
    kit.lathe(root, '#70757c', [[0, 0], [1.1, 0], [0.98, 0.7], [0.92, 1.3], [0.8, 1.55], [0, 1.6]], HX + 0.35, 0.2, HZ - 0.35, 9); kit.disk(root, '#9fae74', 0.84, 0.1, HX + 0.35, 1.72, HZ - 0.35, 0.72, 9)
    for (let i = 0; i < 3; i++) { kit.ring(root, '#8c9199', 1.06 - i * 0.05, 0.05, HX + 0.35, 0.65 + i * 0.36, HZ - 0.35).rotation.x = Math.PI / 2; for (let k = 0; k < 15; k++) { const a = 0.35 + (k / 15) * 2.9 + i * 0.09, r = 1.07 - i * 0.05; kit.ball(root, k % 3 ? '#2b2d36' : '#ffffff', 0.05, HX + 0.35 + Math.cos(a) * r, 0.75 + i * 0.36, HZ - 0.35 + Math.sin(a) * r, 0.075); kit.ball(root, '#ffffff', 0.032, HX + 0.35 + Math.cos(a) * (r + 0.035), 0.74 + i * 0.36, HZ - 0.35 + Math.sin(a) * (r + 0.035), 0.055) } }
    kit.disk(root, '#c8372d', 0.13, 0.5, HX + 0.6, 1.8, HZ - 0.5, 0.1, 10); kit.disk(root, '#ffffff', 0.12, 0.16, HX + 0.6, 1.97, HZ - 0.5, 0.115, 10); kit.ball(root, kit.glow('#fff0b0', '#fff6dd'), 0.09, HX + 0.6, 2.36, HZ - 0.5); kit.halo(root, '#ffe9a0', 1.6, HX + 0.6, 2.36, HZ - 0.5)
    const hide = kit.live(root, HX - 0.75, 0.24, HZ + 0.75), wood = '#b98d5e', plank = '#96704a'
    // Open towards us, with a slot towards the cliff.
    kit.box(hide, plank, 1.1, 0.05, 0.72, 0, 0, 0); kit.box(hide, wood, 1.1, 0.34, 0.05, 0, 0.04, -0.34); kit.box(hide, wood, 1.1, 0.16, 0.05, 0, 0.72, -0.34); for (const s of [-0.53, 0.53]) kit.box(hide, wood, 0.05, 0.86, 0.72, s, 0.04, 0); const lid = kit.box(hide, plank, 1.24, 0.06, 0.5, 0, 0.88, -0.2); lid.rotation.x = 0.08
    const birder = kit.person(hide, 0, 0.05, 0.12, { coat: '#5f8a4e', hat: '#c98a4a', size: 1.25, turn: Math.PI }); const glasses = kit.live(birder.head, 0, 0.07, 0.11); for (const s of [-1, 1]) kit.disk(glasses, '#22242e', 0.032, 0.1, s * 0.036, 0, 0, 0.04, 10).rotation.x = Math.PI / 2
    const puffin = (p: T.Object3D) => { const g = kit.live(p); kit.ball(g, '#22242c', 0.1, 0, 0.14, -0.01, 0.13, 0.09); kit.ball(g, '#ffffff', 0.082, 0, 0.125, 0.035, 0.105, 0.075); kit.ball(g, '#22242c', 0.078, 0, 0.29, 0); for (const s of [-1, 1]) { kit.ball(g, '#ffffff', 0.045, s * 0.035, 0.29, 0.04); kit.ball(g, '#1b1a22', 0.013, s * 0.05, 0.3, 0.078); kit.ball(g, '#f08a2c', 0.035, s * 0.045, 0.012, 0.03, 0.014, 0.05); kit.ball(g, '#22242c', 0.03, s * 0.105, 0.15, 0, 0.09, 0.06) } const b = kit.cone(g, '#f2672c', 0.045, 0.12, 0, 0.275, 0.07, 6); b.rotation.x = Math.PI / 2; return g }
    const spots: [number, number, number, number][] = [[-0.45, 0.94, -0.16, 0], [-0.15, 0.94, -0.12, 0], [0.16, 0.94, -0.14, 0], [0.46, 0.94, -0.16, 0], [-0.68, 0, 0.75, 2.4], [-0.32, 0, 0.98, 2.9], [0.05, 0, 1.06, Math.PI], [0.42, 0, 0.95, -2.8], [0.8, 0, 0.7, -2.3]]
    const flock = spots.map(() => puffin(hide)), roost = spots.map((_, i) => new T.Vector3(0.45 + 0.17 * i, 1 + 0.35 * (i % 3), -0.45 - 0.05 * (i % 2)))
    secret('hut', hide, {
      seconds: 9.5,
      cues: [[0.5, () => { for (let i = 0; i < 4; i++) sound.glide(500, 380, { dur: 0.22, delay: i * 0.3, type: 'sawtooth', vol: 0.03 }) }], ...spots.map((_, i): [number, () => void] => [2.2 + i * 0.26, () => sound.note(70 + (i % 4) * 2, { voice: 'wood', dur: 0.12, vol: 0.12 })]), [5.2, () => sound.tune('67 r 67:.5 72', { bpm: 200, voice: 'wood' })], [6.9, () => { sound.hiss({ from: 700, to: 2200, dur: 0.8, vol: 0.16 }); sound.glide(420, 900, { dur: 0.3, type: 'triangle' }); sparks.burst(at(hide, 0, 0.9, 0.5), { n: 24, colors: ['#ffffff', '#22242c'], up: 1.6 }) }]],
      play(t) {
        flock.forEach((g, i) => {
          const k = ramp(t, 0.7 + i * 0.26, 2.2 + i * 0.26), off = part(t, 6.9 + i * 0.03, 8.4 + i * 0.05), [x, y, z, a] = spots[i]
          g.visible = t > 0.4 && off < 1; g.scale.setScalar(1.25)
          if (off > 0) { g.position.set(x + (x < 0 ? -1 : 1) * off * 1.8, y + 2.4 * off, z + off * 1.2); g.rotation.set(0, a + off * 5, 0.5 * Math.sin(t * 30)) }
          else { g.position.lerpVectors(roost[i], new T.Vector3(x, y, z), k); g.position.y += 0.7 * hop(k, 0, 1); g.position.x -= 0.7 * hop(k, 0, 1); g.rotation.set(0, a, k > 0 && k < 1 ? 0.35 * Math.sin(t * 30) : 0.12 * Math.sin(t * 5 + i)) }
        })
        // Looks left, looks right, sees nothing. Lowers the glasses, shrugs, turns round.
        const turn = ramp(t, 6.2, 6.6) - ramp(t, 8.9, 9.4)
        birder.g.rotation.y = Math.PI + 0.5 * Math.sin(t * 1.3) * (1 - ramp(t, 5, 5.3)) * ramp(t, 0, 0.3) + Math.PI * turn
        birder.g.position.y = 0.05 + 0.3 * hop(t, 6.75, 7.2)
        const lower = hold(t, 5, 5.3, 8.9, 9.4); glasses.position.set(0, 0.07 - 0.13 * lower, 0.11 + 0.03 * lower)
        birder.armL.rotation.set(-2.2 * (1 - lower), 0, -2.3 * hold(t, 6.7, 6.9, 8.2, 8.6) - 0.8 * hold(t, 5.3, 5.5, 5.8, 6)); birder.armR.rotation.set(-2.2 * (1 - lower), 0, 2.3 * hold(t, 6.7, 6.9, 8.2, 8.6) + 0.8 * hold(t, 5.3, 5.5, 5.8, 6))
      },
      focus: 0.136, look: [0, 1.7, 0], photo: 5.5,
    })
    const gulls = [0, 1, 2].map((i) => kit.gull(root, 0, 3, 0, 1.1 + 0.08 * i))
    every((t) => gulls.forEach((g, i) => { const a = t * 0.4 + i * 1.25, r = 1.5 + 0.35 * (i % 3); g.position.set(HX + Math.cos(a) * r, 2.1 + 0.35 * i + 0.1 * Math.sin(t + i), HZ + Math.sin(a) * r); g.rotation.y = -a - Math.PI / 2; g.flap(t * 7 + i) }))

    // ---------- the Pomor trade ----------
    const pier = kit.live(root, VX + 1.45, 0, VZ - 0.85) // in the northern harbour, between the two humps
    kit.box(pier, '#a08a72', 1.05, 0.08, 0.9, -0.35, 0.26, 0.1); for (const x of [-0.7, 0.05]) for (const z of [-0.25, 0.45]) kit.disk(pier, '#6d5847', 0.04, 0.4, x, -0.1, z, 0.04, 6)
    const lodje = kit.live(pier, 1.25, 0, 0.1), deck = kit.live(lodje)
    kit.area(deck, '#8a5a3a', [[-0.62, -0.3], [0.5, -0.3], [0.95, 0], [0.5, 0.3], [-0.62, 0.3], [-0.78, 0]], { h: 0.32, soft: false, y: -0.04 }); kit.area(deck, '#c99a62', [[-0.55, -0.24], [0.45, -0.24], [0.78, 0], [0.45, 0.24], [-0.55, 0.24]], { h: 0.02, soft: false, y: 0.275 }); kit.rod(deck, '#7a5a42', [0.28, 0.2, -0.1], [0.28, 1.75, -0.1], 0.03); kit.rod(deck, '#7a5a42', [-0.22, 1.55, -0.1], [0.78, 1.55, -0.1], 0.02); const sail = kit.box(deck, '#e9dcc0', 0.95, 0.85, 0.03, 0.28, 0.68, -0.1); sail.name = 'sail'; kit.box(deck, '#b3443a', 0.95, 0.12, 0.035, 0.28, 1.05, -0.1)
    const nils = kit.person(pier, -0.5, 0.34, 0.15, { coat: '#e9b23b', trousers: '#4a5a4a', hat: '#c8372d', size: 1.3, turn: 1.1 }), ivan = kit.person(deck, -0.32, 0.29, 0.08, { coat: '#6b4c7a', trousers: '#3b3b46', hair: '#5a4334', size: 1.3, turn: -1.1 })
    kit.disk(ivan.head, '#4a3a34', 0.09, 0.1, 0, 0.1, -0.01, 0.1, 12); kit.ball(ivan.head, '#5a4334', 0.07, 0, 0.0, 0.05, 0.07, 0.04)
    const sack = kit.live(pier), fish = kit.live(pier); kit.ball(sack, '#d9c49a', 0.16, 0, 0.17, 0, 0.19, 0.13); kit.ball(sack, '#d9c49a', 0.06, 0, 0.37, 0, 0.05); kit.ring(sack, '#8a5a3a', 0.05, 0.015, 0, 0.335, 0).rotation.x = Math.PI / 2
    kit.ball(fish, '#8d9a6b', 0.3, 0, 0, 0, 0.1, 0.08); kit.ball(fish, '#f2ecd2', 0.27, 0.01, -0.03, 0, 0.08, 0.07); kit.cone(fish, '#7c8a5c', 0.11, 0.18, -0.38, -0.09, 0, 4).scale.z = 0.3; kit.ball(fish, '#1c1b26', 0.02, 0.22, 0.025, 0.055); kit.ball(fish, '#1c1b26', 0.02, 0.22, 0.025, -0.055)
    const bubble = (text: string, x: number, y: number, h = 0.32, ink = '#33251d') => { const g = kit.live(pier, x, y, 0.45), w = h * (0.7 + text.length * 0.5); kit.box(g, '#ffffff', w + 0.12, h + 0.1, 0.02, 0, -h / 2 - 0.05, -0.02); kit.cut(g, '#ffffff', [[-0.09, 0], [0.09, 0], [0, -0.17]], 0.02, x < 0 ? 0.12 : -0.12, -h / 2 - 0.04, -0.02); kit.sign(g, text, h, 0, 0, 0, { bg: '#ffffff', ink, font: '800 84px system-ui, sans-serif' }); return g }
    const talk = [{ g: bubble('Fisk?', -0.95, 1.45), a: 0.5, b: 2.3 }, { g: bubble('Мука?', 0.75, 1.62), a: 1.1, b: 2.3 }, { g: bubble('???', -0.75, 1.45), a: 2.5, b: 3.4 }, { g: bubble('???', 0.75, 1.62), a: 2.5, b: 3.4 }, { g: bubble('Moja på tvoja!', 0, 1.75, 0.36, '#b3202a'), a: 3.8, b: 7.9 }]
    secret('trade', pier, {
      seconds: 9,
      cues: [[0.5, () => sound.tune('60 64', { bpm: 260, voice: 'wood' })], [1.1, () => sound.tune('57 53', { bpm: 260, voice: 'wood' })], [2.5, () => sound.glide(420, 300, { dur: 0.6, type: 'triangle', vol: 0.06 })], [3.8, () => { sound.tune('60:.5 64:.5 57:.5 60:.5 67', { bpm: 240, voice: 'wood' }) }], [4.7, () => sound.glide(400, 900, { dur: 0.5 })], [5.8, () => sound.note(43, { voice: 'wood', vol: 0.25 })], [6.6, () => { sound.tune('64:.5 65:.5 67:.5 65:.5 64:.5 62:.5 60', { bpm: 280, voice: 'bell' }); sparks.burst(at(pier, 0.3, 1, 0.3), { n: 20 }) }]],
      play(t) {
        const k = part(t, 4.7, 5.8), home = ramp(t, 8.3, 8.9), swap = k * (1 - home), arc = hop(k, 0, 1)
        fish.position.set(lerp(-0.22, 0.75, swap), lerp(0.62, 0.62, swap) + 0.9 * arc, lerp(0.36, 0.42, swap)); fish.rotation.z = arc * 0 + k * TAU * (k < 1 ? 1 : 0) + 0.12 * Math.sin(t * 7) * (t > 0.3 && t < 4.5 ? 1 : 0)
        sack.position.set(lerp(0.88, -0.72, swap), lerp(0.3, 0.34, swap) + 0.5 * arc, lerp(0.38, 0.5, swap))
        for (const { g, a, b } of talk) size(g, pop(part(t, a, a + 0.35)) * (1 - ramp(t, b, b + 0.25)))
        const shrug = hold(t, 2.5, 2.8, 3.3, 3.6), dance = hold(t, 6.4, 6.7, 7.9, 8.3), hold0 = 1 - part(t, 4.6, 4.8) + home
        nils.armL.rotation.z = -1.3 * shrug - 2 * dance; nils.armR.rotation.z = 1.3 * shrug + 2 * dance; ivan.armL.rotation.z = -1.3 * shrug - 2 * dance; ivan.armR.rotation.z = 1.3 * shrug + 2 * dance
        nils.armR.rotation.x = -1.2 * hold0 * (1 - shrug); nils.head.rotation.z = 0.3 * shrug; ivan.head.rotation.z = -0.3 * shrug
        nils.g.position.y = 0.34 + 0.13 * dance * Math.abs(Math.sin(t * 8)); ivan.g.position.y = 0.29 + 0.13 * dance * Math.abs(Math.sin(t * 8 + 1.5))
        nils.g.rotation.y = 1.1 + dance * Math.sin(t * 4) * 0.6; ivan.g.rotation.y = -1.1 - dance * Math.sin(t * 4) * 0.6
        deck.rotation.x = 0.05 * boing(t, 5.8, 8, 2)
      },
      idle(t) { deck.rotation.x = 0.025 * Math.sin(t * 1.3); fish.rotation.z = 0.1 * Math.sin(t * 2) },
      focus: 0.17, look: [0.25, 1.8, 0.2], photo: 7,
    })

    // ---------- Hamningberg ----------
    const cove = kit.live(root, 1, G, -23); cove.rotation.y = 0.25
    const glows: T.Group[] = []
    ;([[-1.1, -0.35, '#cfc6b4', 0.1], [0, -0.55, '#a9483a', -0.1], [1.05, -0.3, '#d6b36a', 0.15]] as [number, number, string, number][]).forEach(([x, z, c, a], i) => {
      kit.house(cove, c, x, z, { w: 0.66, d: 0.74, h: 0.46, turn: a, roof: '#6d7076', pitch: 0.5, door: false })
      const g = kit.live(cove, x, 0, z); g.rotation.y = a
      for (const s of [-0.16, 0.16]) { kit.box(g, kit.lit('#ffd07a'), 0.16, 0.2, 0.02, s, 0.17, 0.39) }
      kit.box(g, '#7a3f35', 0.001, 0.001, 0.001); glows.push(g)
      for (const s of [-0.16, 0.16]) kit.box(cove, '#6b5a4c', 0.19, 0.23, 0.02, x + s * Math.cos(a), 0.155, z + 0.375 - s * Math.sin(a) * 0.9)
    })
    const pot = kit.live(cove, 0.45, 0, 0.55); kit.box(pot, '#3a3a42', 0.5, 0.3, 0.42); kit.box(pot, kit.lit('#ff8a3a'), 0.24, 0.1, 0.02, 0, 0.08, 0.21); for (const s of [-0.19, 0.19]) kit.box(pot, '#2a2a31', 0.06, 0.05, 0.36, s, -0.02, 0)
    kit.disk(pot, '#8f5a3f', 0.2, 0.24, 0, 0.3, 0, 0.21, 16); for (const s of [-1, 1]) kit.ring(pot, '#6d4431', 0.045, 0.014, s * 0.24, 0.45, 0)
    const cover = kit.live(pot, 0, 0.54, 0); kit.disk(cover, '#a86a4a', 0.225, 0.045, 0, 0, 0, 0.18, 16); kit.ball(cover, '#3a3a42', 0.04, 0, 0.07, 0)
    const runners = [0, 1].map(() => doll(cove, '#7d8288', { trousers: '#6c7177', hair: '#6c7177' })), locals = [doll(cove, '#4f7a96', { hat: '#8a3b32' }), doll(cove, '#b0563f', { skirt: '#59485a', hat: '#e6ddcc', apron: '#ffffff' }), doll(cove, '#7fa05c', { hat: '#33506b' })]
    const flee = line([0.4, 0, 0.95], [-0.6, 0, 0.75], [-2, 0, 0.55], [-3.4, 0, 0.5]), peep = [line([1.75, 0, -0.5], [1.5, 0, 0.3], [1.05, 0, 0.72]), line([0.52, 0, -0.5], [0.52, 0, 0], [-0.1, 0, 0.62]), line([-0.55, 0, -0.5], [-0.5, 0, 0.2], [0.1, 0, 1.08])]
    let steam = 0
    const waft = (n: number) => sparks.burst(at(pot, 0, 0.62, 0), { n, colors: ['#ffffff'], up: 0.9, speed: 0.15, gravity: -0.3, size: 0.08, life: 1.3 })
    secret('village', cove, {
      seconds: 10.5,
      cues: [[0.4, () => sound.tune('45:.5 45:.5 45:.5 45:.5 45:.5 45:.5 45:.5 45:.5', { bpm: 330, voice: 'wood', vol: 0.14 })], [3.1, () => sound.hiss({ from: 900, to: 1600, dur: 1.6, vol: 0.06 })], ...[0, 1, 2].map((i): [number, () => void] => [6.2 + i * 0.4, () => sound.note(67 + i * 5, { voice: 'glass', vol: 0.12 })]), [6.3, () => { sound.glide(300, 700, { dur: 0.3 }); waft(26) }], [7.6, () => sound.tune('60:.5 64:.5 67:.5 72', { bpm: 230 })]],
      play(t, dt) {
        runners.forEach((g, i) => { const k = part(t, 0.3 + i * 0.35, 2.4 + i * 0.35); g.visible = t > 0.1 && k < 1; g.scale.setScalar(1.15); stroll(g, flee, k, t * 15 + i); g.position.y *= 2; g.position.z += i * 0.25 })
        cover.position.y = 0.54 + 0.05 * Math.abs(Math.sin(t * 16)) * hold(t, 0.1, 0.4, 5.8, 6.1) + 0.55 * hold(t, 6.1, 6.4, 9.6, 10.1); cover.rotation.z = 0.5 * hold(t, 6.1, 6.4, 9.6, 10.1)
        locals.forEach((g, i) => { const k = ramp(t, 3.2 + i * 0.45, 5.4 + i * 0.3) - ramp(t, 9.3, 10.3); g.visible = t > 3.1 && k > 0.01; g.scale.setScalar(1.15); stroll(g, peep[i], k, t * 9 + i, t > 9.2); if (k >= 0.99) { g.rotation.y = [-1.1, 1.3, 2.9][i]; g.position.y = 0.09 * Math.abs(Math.sin(t * 7 + i)) * hold(t, 6.8, 7, 9, 9.2) } })
        glows.forEach((g, i) => (g.visible = t > 6.2 + i * 0.4 && t < 10.2))
        if (dt && Math.random() < 0.25) waft(1)
      },
      idle(t, dt) { cover.position.y = 0.54 + 0.03 * Math.max(0, Math.sin(t * 13)) * (Math.sin(t * 0.9) > 0 ? 1 : 0); if ((steam += dt) > 0.6) { steam = 0; waft(1) } },
      focus: 0.142, look: [-0.2, 1.45, 0], photo: 8,
    })
    // ---------- the radars ----------
    const ears = kit.live(root, VX + 4.85, G, VZ - 0.1)
    kit.ball(ears, rock, 0.62, 0, 0, 0.3, 0.2, 0.85)
    const domes = [[0, -0.25, 0.46], [0.12, 0.62, 0.34]].map(([x, z, q]) => { kit.disk(ears, '#aab2b8', q * 0.92, 0.16, x, 0.12, z, q * 0.86, 16); const g = kit.live(ears, x, 0.22 + q * 0.75, z); kit.ball(g, '#fbfcfd', q); for (const a of [0, 1, 2]) kit.ring(g, '#dfe5e9', q * 1.001, 0.006).rotation.y = (a * Math.PI) / 3; const h = kit.ring(g, '#dfe5e9', q * 0.87, 0.006, 0, q * 0.5, 0); h.rotation.x = Math.PI / 2; return g })
    kit.box(ears, '#e6e0d0', 0.4, 0.24, 0.26, -0.42, 0.08, 0.35); kit.halo(ears, '#ff5a4a', 0.5, 0, 1.12, -0.25, { strength: 0.8 }); kit.ball(ears, kit.glow('#ff5a4a', '#c8372d'), 0.03, 0, 1.05, -0.25)
    // What flies past up there: a satellite, a spent rocket, a glove.
    const junk = [0, 1, 2, 3].map((i) => {
      const g = kit.live(ears)
      if (i === 2) { kit.disk(g, '#f2f4f5', 0.09, 0.42, 0, -0.2, 0, 0.09, 10); kit.cone(g, '#59606c', 0.1, 0.12, 0, -0.3, 0, 10) }
      else if (i === 3) { kit.ball(g, '#ffffff', 0.11, 0, 0, 0, 0.13, 0.05); for (let k = 0; k < 4; k++) kit.rod(g, '#ffffff', [-0.08 + k * 0.05, 0.08, 0], [-0.1 + k * 0.066, 0.24 - 0.03 * Math.abs(k - 1.5), 0], 0.024); kit.rod(g, '#ffffff', [0.08, 0, 0], [0.18, 0.1, 0], 0.026); kit.box(g, '#d2232e', 0.2, 0.05, 0.1, 0, -0.16, 0) }
      else { kit.box(g, '#e2b04a', 0.17, 0.2, 0.17, 0, -0.1, 0); for (const q of [-1, 1]) { kit.box(g, '#2f5fa8', 0.3, 0.16, 0.015, q * 0.27, -0.08, 0); kit.box(g, '#8fb4e0', 0.3, 0.01, 0.02, q * 0.27, 0, 0) } kit.ball(g, '#f2f4f5', 0.05, 0, 0.14, 0) }
      return g
    })
    const pings = junk.map(() => { const g = kit.live(ears); kit.ring(g, kit.lit('#46d68a'), 0.33, 0.022); return g }), beam = kit.live(ears, 0, 0.6, -0.25)
    kit.disk(beam, kit.glass('#7dffb4', 0.22), 0.05, 1, 0, 0, 0, 0.2, 14)
    // The neighbour's football match, with more players than there should be.
    const telly = kit.live(ears, -1.15, 0.95, 1.55), pitch = kit.live(telly, 0, 0, 0.04); kit.box(telly, '#24242c', 1.02, 0.68, 0.06, 0, -0.34, 0); kit.box(telly, kit.lit('#4f9e55'), 0.92, 0.58, 0.02, 0, -0.29, 0.03); kit.box(telly, kit.lit('#e6f2e2'), 0.012, 0.58, 0.022, 0, -0.29, 0.031)
    const team = Array.from({ length: 6 }, (_, i) => { const g = kit.live(pitch), c = kit.lit(i % 2 ? '#ffffff' : '#ff4a3a'); kit.box(g, c, 0.07, 0.1, 0.01, 0, 0, 0.012); kit.ball(g, kit.lit('#f0c09a'), 0.03, 0, 0.13, 0.015); for (const q of [-1, 1]) kit.box(g, kit.lit('#23304a'), 0.022, 0.07, 0.01, q * 0.02, -0.07, 0.012); return g }), football = kit.live(pitch); kit.ball(football, kit.lit('#ffffff'), 0.024, 0, 0, 0.02)
    const aim = new T.Vector3(), upright = new T.Vector3(0, 1, 0), caught = [1.2, 2.3, 3.4, 4.5]
    act('radar', ears, {
      seconds: 10,
      cues: [...caught.map((s, i): [number, () => void] => [s, () => sound.tune(['84 91', '81 88', '79 86', '88 95 88'][i], { bpm: 320, voice: 'glass', vol: 0.11 })]), [5.7, () => sound.hiss({ from: 700, to: 1500, dur: 2.4, vol: 0.05 })], ...[7, 7.5].map((s): [number, () => void] => [s, () => sound.hiss({ from: 3200, to: 900, dur: 0.35, vol: 0.13 })]), [8.6, () => sound.glide(420, 260, { dur: 0.5, type: 'triangle', vol: 0.09 })]],
      play(t) {
        const on = hold(t, 0.3, 0.8, 5.2, 5.6)
        junk.forEach((g, i) => { const k = part(t, 0.2 + i * 1.1, 2.9 + i * 1.1), a = lerp(2.5, 0.65, k); size(g, Math.min(1, 8 * hop(k, 0, 1))); g.position.set(Math.cos(a) * 2.3, 0.5 + Math.sin(a) * 2, -0.25 + 0.1 * i); g.rotation.set(0.3, t * 0.7, t * (i > 1 ? 1.6 : 0.3)); const p = pings[i], s = part(t, caught[i], caught[i] + 0.9); p.visible = s > 0 && s < 1; p.position.copy(g.position); p.scale.setScalar(1.5 - 0.6 * s) })
        const i = Math.min(3, Math.max(0, Math.floor((t - 0.7) / 1.1)))
        beam.visible = on > 0.05; aim.copy(junk[i].position).sub(beam.position); beam.scale.set(1, Math.max(0.01, aim.length() * on), 1); beam.quaternion.setFromUnitVectors(upright, aim.normalize())
        // Then the ball gets lost: each player becomes two.
        size(telly, pop(part(t, 5.5, 5.9)) * (1 - ramp(t, 9.4, 9.8)))
        const mad = hold(t, 7, 7.2, 9.4, 9.6), jerk = mad * (Math.floor(t * 7) % 3 - 1) * 0.05
        team.forEach((g, i) => { const n = i % 3; g.visible = i < 3 || mad > 0.3; g.position.set(-0.28 + n * 0.26 + 0.1 * Math.sin(t * 2.4 + n * 2) + (i > 2 ? 0.09 : 0) + jerk, -0.08 + 0.12 * Math.sin(t * 1.8 + n * 2.2) + (i > 2 ? 0.05 : 0), 0) }); football.position.set(0.3 * Math.sin(t * 2.1) + jerk * 2, 0.05 - 0.15 * Math.cos(t * 2.7), 0)
        domes[0].scale.setScalar(1 + 0.05 * caught.reduce((n, s) => n + hop(t, s, s + 0.3), 0))
      },
      focus: 0.19, look: [-0.2, 1.35, 0.2],
    })

    // ---------- Vadsø ----------
    const VSX = -5.7, VSZ = -13.3, vads = kit.live(root, VSX, G, VSZ), isle: V2[] = [[-1.3, 2.2], [-0.6, 1.6], [0.7, 1.55], [1.5, 2.1], [0.9, 2.75], [-0.6, 2.8]]
    kit.area(root, snow, isle.map(([x, z]): V2 => [x + VSX, z + VSZ]), { h: G }) // the island where the town began
    kit.box(vads, '#9aa3ab', 0.24, 0.06, 1.7, 0.35, 0.03, 0.95); for (const q of [-0.11, 0.11]) kit.box(vads, '#5f6b7d', 0.02, 0.1, 1.7, 0.35 + q, 0.08, 0.95)
    // The airship mast of 1926: red, slim, and still waiting.
    const tall = 2.1, MX = -0.35, MZ = 2.2
    for (let i = 0; i < 3; i++) { const p3 = (q: number, k: number): [number, number, number] => [MX + Math.cos(q) * lerp(0.2, 0.05, k), k * tall, MZ + Math.sin(q) * lerp(0.2, 0.05, k)], a = (i / 3) * TAU, b = ((i + 1) / 3) * TAU; kit.rod(vads, '#b8402f', p3(a, 0), p3(a, 1), 0.02); for (let k = 0; k < 5; k++) kit.rod(vads, '#b8402f', p3(a, k / 5), p3(b, (k + 1) / 5), 0.011) }
    kit.disk(vads, '#8f959c', 0.09, 0.06, MX, tall, MZ)
    const plots: [number, number, string][] = [[-1.7, -1.05, '#d9b04a'], [-0.85, -1.15, '#c8553d'], [-1.3, -2.05, '#6f97ad'], [1.05, -1.1, '#e6e0d0'], [1.85, -1.55, '#7fa37c'], [-0.4, -2.1, '#cf7a3d'], [1.3, -2.4, '#a8433a'], [-2.2, -1.9, '#e8e2d4']]
    const roofs = plots.map(([x, z, c], i) => { const g = kit.live(vads, x, 0, z); kit.house(g, c, 0, 0, { w: 0.56, d: 0.7, h: 0.42, roof: i % 3 ? '#e9eff2' : '#59606c', pitch: 0.45, turn: i % 2 ? 0.1 : Math.PI / 2 }); return g })
    { const g = kit.group(vads, 0.25, 0, -1.45); kit.cut(g, '#f4f1ea', [[-0.4, 0], [0.4, 0], [0.4, 0.5], [0, 1.45], [-0.4, 0.5]], 0.9); kit.cut(g, '#59606c', [[-0.46, 0.5], [0, 1.6], [0.46, 0.5], [0.4, 0.5], [0, 1.45], [-0.4, 0.5]], 0.96); kit.box(g, kit.window, 0.12, 0.6, 0.02, 0, 0.5, 0.455); kit.box(g, '#7a4f35', 0.2, 0.3, 0.02, 0, 0, 0.455) }
    for (const [x, z] of [[-2.4, -0.65], [0.9, -0.55]]) kit.lamp(vads, x, z)
    const slab = kit.group(vads, 0.25, 0, -0.62); kit.box(slab, '#8b9199', 0.46, 0.06, 0.24); kit.box(slab, '#a2a6a8', 0.34, 0.4, 0.12, 0, 0.05, 0); kit.box(slab, '#8a6a3a', 0.2, 0.22, 0.02, 0, 0.15, 0.065)
    const drape = kit.live(vads, 0.25, 0, -0.62); kit.box(drape, '#f2f4f5', 0.42, 0.52, 0.22, 0, 0.02, 0)
    const walkers = ['#6a5a48', '#7a4a3a', '#59606c', '#8a6f3a', '#4b5b3b', '#7a5a7a'].map((c, i) => { const g = doll(vads, c, i % 2 ? { skirt: '#4c4654', hat: '#d8cfbe' } : { hat: '#4a4650' }); kit.ball(g, '#c9b48a', 0.1, 0, 0.3, -0.13, 0.13, 0.08); return g })
    const pulk = kit.live(vads); kit.box(pulk, '#8d6a4c', 0.52, 0.05, 0.2, 0, 0.03, 0); kit.box(pulk, '#6f97ad', 0.2, 0.17, 0.16, -0.1, 0.08, 0); kit.ball(pulk, '#c9b48a', 0.09, 0.13, 0.15, 0); kit.rod(pulk, '#3a3f4c', [0.26, 0.06, 0], [0.5, 0.22, 0], 0.008)
    const heads = ['#23304a', '#2b2d36', '#3a4a6a'].map((c) => doll(vads, c, { hair: '#c9c4bb' })), hail = ([['Terve!', -1.75, '#2f62a8'], ['Bures!', 0.05, '#c8372d'], ['God dag!', 1.75, '#2f7a4f']] as [string, number, string][]).map(([text, x, ink]) => { const g = kit.live(vads, x, 1.75, -0.2); kit.sign(g, text, 0.36, 0, 0, 0, { bg: '#fffdf4', ink, font: '700 84px system-ui, sans-serif' }); kit.box(g, ink, 0.36 * (0.7 + text.length * 0.5) + 0.06, 0.42, 0.02, 0, -0.21, -0.02); return g })
    act('vadso', vads, {
      seconds: 12,
      cues: [...Array.from({ length: 8 }, (_, i): [number, () => void] => [0.3 + i * 0.32, () => sound.hiss({ from: 1500, to: 800, dur: 0.12, vol: 0.06 })]), ...plots.slice(2).map((_, i): [number, () => void] => [2.8 + i * 0.35, () => sound.note(60 + i * 2, { voice: 'wood', dur: 0.12, vol: 0.18 })]), ...[0, 1, 2].map((i): [number, () => void] => [5.3 + i * 0.55, () => sound.tune(['60 64', '62 67', '64 69'][i], { bpm: 260, voice: 'wood', vol: 0.15 })]), [8.9, () => sound.hiss({ from: 900, to: 2000, dur: 0.5, vol: 0.12 })], [9.2, () => { sound.tune('60:.5 64:.5 67:.5 72:2', { bpm: 200, voice: 'brass', vol: 0.08 }); sparks.burst(at(vads, 0.25, 0.7, -0.4), { n: 28, colors: ['#2f62a8', '#ffffff', '#f4c21f', '#c8372d'], up: 1.6 }) }]],
      play(t) {
        // They come on foot from the west, with all they own on a sledge, and the town grows round them.
        walkers.forEach((g, i) => {
          const s = 0.1 + i * 0.22, k = part(t, s, s + 2.7), x1 = [-1.9, -1.35, -0.75, 1, 1.5, 2][i]
          g.visible = t > s && t < 11.7; g.scale.setScalar(1.15 * Math.max(0.01, hold(t, s, s + 0.3, 11.2, 11.7)))
          g.position.set(lerp(-4.6, x1, k), 0.04 + (k < 1 ? 0.05 * Math.abs(Math.sin(t * 9 + i)) : 0.1 * Math.abs(Math.sin(t * 6 + i)) * hold(t, 9.3, 9.6, 10.8, 11.1)), lerp(-0.45, -0.22 + 0.12 * (i % 2), k)); g.rotation.y = k < 1 ? Math.PI / 2 : lerp(0, i < 3 ? 0.7 : -0.7, ramp(t, 7, 7.5))
        })
        const k = part(t, 0.1, 2.8); pulk.visible = t > 0.1 && t < 3.4; pulk.scale.setScalar(1.1 * Math.max(0.01, hold(t, 0.1, 0.4, 3, 3.4))); pulk.position.set(lerp(-5.3, -2.55, k), 0.05, -0.4)
        roofs.forEach((g, i) => { if (i < 2) return; const up = t < 0.3 ? 1 - part(t, 0, 0.3) : pop(part(t, 2.7 + (i - 2) * 0.35, 3.15 + (i - 2) * 0.35)); g.visible = up > 0.02; g.scale.set(1, Math.max(0.01, up), 1) })
        hail.forEach((g, i) => { g.position.y = 1.72 + 0.03 * Math.sin(t * 4 + i) + (i === 1 ? 0.42 : 0); size(g, pop(part(t, 5.2 + i * 0.55, 5.6 + i * 0.55)) * (1 - ramp(t, 7.5, 7.8))) })
        // 1977: two kings and a president pull off the cloth together.
        heads.forEach((g, i) => { const a = pop(part(t, 7.8 + i * 0.12, 8.2 + i * 0.12)) * (1 - ramp(t, 11.2, 11.7)); size(g, a * 1.2); g.position.set([-0.2, 0.25, 0.7][i], 0.04 + 0.06 * hop(t, 8.8, 9.1), i === 1 ? -0.12 : -0.3); g.rotation.y = [0.9, Math.PI, -0.9][i] })
        const off = ramp(t, 8.8, 9.3); size(drape, pop(part(t, 7.4, 7.7)) * (1 - off)); drape.position.y = 0.7 * off
      },
      focus: 0.2, look: [0, 1.05, 0],
    })

    // ---------- the smallest church, at Neiden ----------
    const NX = -17.4, NZ = 3.35, skolt = kit.live(root, NX, G, NZ), log = '#8a7560'
    kit.path(root, kit.water('#3f86a8', '#b5dfe8'), [[-20.9, 3.1], [-20, 2.5], [-19.1, 1.9], [-18.3, 1.6]], 0.5, { y: G + 0.028 }) // the salmon river
    for (let i = 0; i < 5; i++) for (const q of [-1, 1]) { kit.rod(skolt, i % 2 ? log : '#7b6753', [-0.36, 0.05 + i * 0.085, q * 0.3], [0.36, 0.05 + i * 0.085, q * 0.3], 0.047); kit.rod(skolt, i % 2 ? '#7b6753' : log, [q * 0.3, 0.05 + i * 0.085, -0.36], [q * 0.3, 0.05 + i * 0.085, 0.36], 0.047) }
    kit.cut(skolt, log, [[-0.3, 0.42], [0.3, 0.42], [0, 0.68]], 0.62); for (const q of [-1, 1]) kit.box(skolt, '#e9eff2', 0.5, 0.05, 0.84, q * 0.19, 0.53, 0).rotation.z = -q * 0.71
    for (const [a, b, c, d] of [[0, 0.68, 0, 1.02], [-0.08, 0.93, 0.08, 0.93], [-0.045, 0.98, 0.045, 0.98], [-0.05, 0.83, 0.05, 0.79]]) kit.rod(skolt, '#4b3a30', [a, b, 0.36], [c, d, 0.36], 0.013) // the Orthodox cross
    kit.box(skolt, '#2a211d', 0.24, 0.32, 0.02, 0, 0, 0.352); const hatch = kit.live(skolt, -0.12, 0, 0.37); kit.box(hatch, '#6b4a35', 0.24, 0.32, 0.025, 0.12, 0, 0)
    for (const [x, z] of [[-0.75, -0.2], [-0.95, 0.25], [0.8, -0.35]]) { kit.rod(skolt, '#8a7560', [x, 0, z], [x, 0.32, z], 0.018); kit.rod(skolt, '#8a7560', [x - 0.08, 0.24, z], [x + 0.08, 0.24, z], 0.014) }
    const holy = kit.live(skolt, 0, 0.18, 0.36); kit.box(holy, kit.lit('#ffcf7a'), 0.2, 0.28, 0.01, 0, -0.16, 0.004); kit.halo(holy, '#ffb85c', 1.5, 0, 0, 0.2, { always: true, strength: 0.55 })
    const priest = doll(skolt, '#2a2a33', { skirt: '#2a2a33', hat: '#2a2a33' }); kit.ball(priest, '#c9c4bb', 0.055, 0, 0.36, 0.07, 0.08, 0.035); kit.box(priest, '#e2b04a', 0.05, 0.3, 0.012, 0, 0.04, 0.115)
    const flock2 = ['#c8372d', '#3b7ea1', '#e9b23b', '#6f9e5b', '#8a5a9e', '#c98a4a', '#59606c', '#d8573c'].map((c, i) => { const g = doll(skolt, c, i % 2 ? { skirt: '#8a3b32', hat: '#c8372d' } : { hat: '#33506b' }); const f = kit.live(g, 0.13, 0.27, 0.1); kit.rod(f, '#fff6df', [0, -0.1, 0], [0, 0, 0], 0.012); kit.ball(f, kit.lit('#ffd257'), 0.022, 0, 0.03, 0, 0.036); kit.halo(f, '#ffb347', 0.35, 0, 0.03, 0, { always: true, strength: 0.6 }); return { g, f } })
    secret('chapel', skolt, {
      seconds: 10,
      cues: [[0.4, () => sound.tune('72 67 72 67', { bpm: 170, voice: 'bell', vol: 0.12 })], ...[0, 1, 2, 3, 4].map((i): [number, () => void] => [1.7 + i * 0.4, () => sound.note(55 + i, { voice: 'wood', dur: 0.1, vol: 0.15 })]), [4.1, () => { sound.glide(200, 700, { dur: 0.3, type: 'triangle', vol: 0.12 }); sparks.burst(at(skolt, 0, 0.2, 0.5), { n: 16, colors: ['#ffffff', '#dbe8f4'], up: 1.1 }) }], [6, () => { for (const n of [45, 52, 57]) sound.note(n, { voice: 'organ', dur: 3, vol: 0.06 }) }]],
      play(t) {
        const open = hold(t, 0.3, 0.8, 9, 9.6), out = part(t, 4.05, 4.7), bye = 1 - ramp(t, 9.1, 9.7)
        hatch.rotation.y = -1.9 * open; holy.visible = open > 0.3
        // In they go, one after the other, until the house has had enough.
        flock2.forEach(({ g, f }, i) => {
          const s = 0.7 + i * 0.4, k = part(t, s, s + 1.1), a = -1.15 + (i / 7) * 2.3, x = Math.sin(a) * (i % 2 ? 1.05 : 0.8), z = 0.3 + Math.cos(a) * (i % 2 ? 1 : 0.72), first = i < 5
          g.visible = t > s && bye > 0.01 && !(first && k >= 1 && out <= 0); g.scale.setScalar(Math.max(0.01, 0.92 * part(t, s, s + 0.2) * bye))
          if (first && out <= 0) g.position.set(lerp(1.7, 0, k), 0.05 * Math.abs(Math.sin(t * 11 + i)), lerp(1.3, 0.42, k))
          else if (first) g.position.set(lerp(0, x, out), 0.75 * hop(out, 0, 1), lerp(0.42, z, out))
          else { const w = ramp(t, s, s + 1.5); g.position.set(lerp(1.9, x, w), 0.05 * Math.abs(Math.sin(t * 11 + i)) * (w < 1 ? 1 : 0), lerp(1.5, z, w)) }
          g.rotation.y = t < 5 ? (first && out > 0 ? out * TAU : -2.2) : Math.atan2(-x, 0.3 - z); f.visible = t > 5.4 + i * 0.12
        })
        skolt.scale.set(1 + 0.08 * hold(t, 3, 4, 4.05, 4.2), 1 - 0.04 * hold(t, 3, 4, 4.05, 4.2), 1)
        size(priest, 0.98 * ramp(t, 4.9, 5.2) * bye); priest.position.set(0, 0.02, 0.5)
      },
      focus: 0.135, look: [0, 0.75, 0.2], photo: 7,
    })

    // Fish racks on the Varanger shore: the other thing that grows here.
    const racks = kit.group(root, -10.4, G, -13.8); racks.rotation.y = 0.1
    for (const x of [-0.7, 0, 0.7]) { kit.rod(racks, '#9b7a58', [x, 0, -0.3], [x, 0.72, 0.03], 0.025); kit.rod(racks, '#9b7a58', [x, 0, 0.3], [x, 0.72, -0.03], 0.025) }
    for (const z of [-0.12, 0, 0.12]) { const y = z ? 0.45 : 0.68; kit.rod(racks, '#9b7a58', [-0.85, y, z], [0.85, y, z], 0.016); for (let i = 0; i < 9; i++) kit.ball(racks, i % 2 ? '#e8d5a4' : '#d9c18a', 0.035, -0.72 + i * 0.18, y - 0.13, z, 0.11, 0.022) }
  },
})
