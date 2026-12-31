import * as T from 'three'
import { defineScene } from '@/core/types'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { map } from '@/engine/geo'
import type { Paint, P2, P3 } from '@/engine/kit'
import * as vehicles from '@/locations/norway/vehicles'
import { reindeer } from '../../../shared'
import { fluke } from './landmark'
import place from './location'

export default defineScene(place, {
  view: { yaw: 2, pitch: 38, distance: 51, target: [-1, 0.9, 0.6], portrait: { yaw: 2, pitch: 52, distance: 55, target: [0, 4.6, 0] } },
  outside: { sea: [[215, 300]] },
  sky: { day: ['#5fa9dc', '#e9f4ee'], night: ['#0a1233', '#34507a'] },
  air: ['waves', 'gulls', 'warbler'],
  nearby: { turbines: 'windmill', whales: 'whale', eagle: 'eagle', beach: 'waves', hella: 'river', ersfjord: 'wind', swim: 'splash' },
  build({ kit, root, sound, sparks, secret, sight, act, every, night }) {
    const R = 19.5, G = 0.3, S = 0.2
    const sand = '#fbf0d8', grass = '#9dba6c', rock = '#8d9299', foam = ['#ffffff', '#c9f1f0', '#8fdbe0']
    kit.island(root, { r: R, top: kit.water('#1f7fa8', '#6cc8d6'), soil: '#8b8478', rock: '#6d7078' })

    // ---------- land, white sand and turquoise shallows ----------
    // Coastline after Natural Earth, OpenStreetMap and Kartverket's place names, north up. The island is forty kilometres
    // across, so the outskirts are squeezed. What is tiny in reality but busy here got more room than its share:
    // Sommarøy with its bridge, the water round Håkøya, and the sound at Rystraumen.
    const at = map({ center: [69.68, 18.5], perKm: 1.35, near: 8, far: 0.38 })
    const main: P2[] = [
      [-10.4, 9.6], [-9.2, 8.2], [-8.5, 6.4], [-8.7, 4.9], [-7.2, 4.6], [-5.4, 4.6], [-4.2, 3.9], [-5.6, 2.9], [-7.6, 2.2], [-9.2, 0.8], [-10.8, -1.6], [-12.4, -3.2], [-11.7, -4.1], // Brensholmen, Kattfjorden and its mouth
      [-9, -3.4], [-6, -2.2], [-3, -1.2], [0, -0.6], [3, -0.3], [5.2, -0.6], [6.4, -1.7], [5.9, -2.8], [4.4, -3.4], [2, -3.6], [-1, -4], [-4, -5], [-6.4, -6.2], // Ersfjorden, in and out again
      at(69.73, 18.35), at(69.752, 18.332), at(69.768, 18.33), at(69.789, 18.355), at(69.797, 18.39), [-3.2, -12.6], [-3, -11.5], [-1.9, -10.9], [-0.7, -11.3], [-0.3, -10], [0.6, -10], [1, -11.8], [2.4, -13.4], [4.4, -14], [6, -13.4], // Tromvik and Grøtfjorden
      [6.9, -11], [7.3, -8], [7.6, -5], [8.4, -2.9], [9.8, -2.1], [11.2, -2.8], [11.8, -5], [11.9, -8], [11.6, -10.6], [10.4, -13], [8.4, -14.8], [7.4, -16.8], at(69.88, 18.68), // Kaldfjorden
      at(69.88, 18.86), at(69.845, 18.87), at(69.832, 18.99), at(69.79, 19.06), at(69.752, 19.03), at(69.73, 18.94), at(69.714, 18.93), [14.5, -2], [13.7, -0.9], [12.2, -0.3], [10.9, 0.6], // the sound towards Tromsøya
      [10.5, 2.2], [10.8, 3.6], [10.4, 5.4], [10.9, 7.2], [12.2, 7.9], [12.6, 9.4], [11.6, 10.8], [9.6, 11.3], [7, 11.3], [5, 11.3], [3.2, 12], at(69.56, 18.56), at(69.558, 18.49), at(69.547, 18.38), at(69.531, 18.26), at(69.535, 18.2), at(69.565, 18.13), // Straumsbukta, Hella, the south coast
    ]
    const south: P2[] = [[-9.3, 4.9], [-8.3, 3.7], [-6.6, 3.9], [-5.1, 4.2], [-4.7, 5.2], [-5.5, 6.1], [-6.8, 6.9], [-8.3, 6.8]].map(([x, z]): P2 => [-14.4 + 1.2 * (x + 7), 5.7 + 1.2 * (z - 5.2)])
    const far: P2[] = [[2.2, 17.4], [3.6, 16.4], [5.4, 15.5], [7.4, 15], [9.6, 14.6], [11.6, 14.5], [14, 16], [8, 24], [2, 22]]
    const isle: P2[] = [[11.5, 1.6], [12.3, 1.2], [13.4, 0.75], [14.6, 0.7], [15.1, 1.5], [14.8, 3], [14.1, 4.3], [13, 4.4], [12, 3.7], [11.6, 2.6]] // Håkøya
    const town: P2[] = [[17, 5.4], [16.6, 2.6], [16.9, 0.4], [16.5, -1.4], [17, -3.2], [18, -5], [22, -4], [22, 5]] // Tromsøya, the near shore
    const hills: P2[] = [[-15.1, -0.6], [-14.2, -1.3], [-13.2, -0.9], [-13, 0.2], [-13.7, 0.9], [-14.8, 0.6]] // Tussøya
    const shallow = kit.water('#35b8c4', '#a5ebe6'), pale = kit.water('#7bdcd8', '#d2f7ef')
    /** A strip of water or sand along a coast, `by` wide, that ends where the island ends. */
    const fringe = (outline: P2[], by: number, c: Paint, y: number) => {
      const curve = new T.SplineCurve([...outline, outline[0]].map(([x, z]) => new T.Vector2(x, z))), n = outline.length * 9, pts = curve.getPoints(n), rim = (v: T.Vector2) => (v.length() > R - 0.02 ? v.clone().setLength(R - 0.02) : v)
      const side = Math.sign(pts.reduce((a, v, i) => a + v.cross(pts[(i + 1) % pts.length]), 0)), pos: number[] = []
      const out = pts.map((v, i) => { const d = pts[(i + 1) % n].clone().sub(pts[(i + n - 1) % n]).normalize(); return rim(new T.Vector2(v.x + side * d.y * by, v.y - side * d.x * by)) })
      for (let i = 0; i < n; i++) for (const q of [[pts[i], pts[i + 1], out[i]], [pts[i + 1], out[i + 1], out[i]]].map((q) => q.map(rim))) { if ((q[1].x - q[0].x) * (q[2].y - q[0].y) - (q[1].y - q[0].y) * (q[2].x - q[0].x) > 0) q.reverse(); for (const v of q) pos.push(v.x, y, v.y) }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); kit.mesh(root, g, c)
    }
    for (const [o, a, b, c] of [[main, 0.75, 0.34, 0.16], [south, 1.3, 0.75, 0.4], [far, 0.8, 0.35, 0.14], [isle, 0.55, 0.28, 0.12], [town, 0.5, 0.25, 0.1], [hills, 0.6, 0.35, 0.16]] as const) { fringe(o, a, shallow, 0.02); fringe(o, b, pale, 0.04); fringe(o, c, sand, 0.1) }
    kit.area(root, grass, main, { h: G, rim: R }); kit.area(root, '#a9c274', south, { h: S, rim: R }); kit.area(root, '#93b266', far, { h: 0.26, rim: R }); kit.area(root, '#a5c06d', isle, { h: G, rim: R }); kit.area(root, '#a5c06d', town, { h: G, rim: R }); kit.area(root, grass, hills, { h: S })
    // The whole south side of Sommarøy is beach.
    kit.area(root, sand, ([[-9.1, 5.2], [-7.6, 5.05], [-6.2, 5.2], [-5.2, 5.5], [-5.7, 6.3], [-6.8, 7], [-8.3, 6.9]] as P2[]).map(([x, z]): P2 => [-14.4 + 1.2 * (x + 7), 5.7 + 1.2 * (z - 5.2)]), { h: S + 0.03, rim: R })
    for (const [x, z, r] of [[-12.2, 9.4, 0.45], [-17.2, 2.6, 0.5], [-15.2, 9, 0.35], [-16.4, 1.2, 0.36], [-12.3, 2.6, 0.32], [-9.2, -9.6, 0.4], [1.6, 15, 0.3], [-14, -9.4, 0.4]]) { kit.disk(root, shallow, r * 2, 0.025, x, 0, z); kit.disk(root, sand, r * 1.25, 0.07, x, 0, z); kit.ball(root, rock, r * 0.8, x, 0.05, z, 0.16, r * 0.6); kit.ball(root, grass, r * 0.5, x, 0.16, z, 0.09, r * 0.4) }

    // ---------- the peaks ----------
    const alps = ['#8caf62', '#8b9779', '#8f949c', '#a5abb3', '#eef4f8', '#ffffff']
    const BX = 3.4, BZ = -8.9 // Store Blåmann, between Ersfjorden and Kaldfjorden
    const peak = (x: number, z: number, r: number, h: number, seed: number, tones = 6) => kit.hill(root, x, z, r, h, { rim: R - 0.05, colors: alps.slice(0, tones), peak: 1.4, rough: 0.24, seed })
    const tops = [
      kit.hill(root, BX, BZ, 4.6, 6.2, { colors: alps, peak: 1.45, rough: 0.24, seed: 3 }),
      peak(0.4, -7, 2.7, 3.2, 7), peak(5, -11.4, 2.3, 3.4, 5), // its neighbours
      peak(-3.7, -7.2, 2.1, 2.2, 8, 5), peak(-6.3, -9.6, 1.9, 2, 9, 5), // towards Tromvik
      peak(15, -8.9, 2.9, 3.6, 11), peak(13.6, -12.4, 2.7, 3.4, 4), peak(10.6, -16, 2.1, 2.6, 6), // the north-east
      peak(-9.6, -2.2, 1.9, 2.2, 12, 5), peak(-6.2, 0.2, 2.4, 2.6, 13), peak(-1.9, 1.9, 2.9, 2.9, 2), peak(1.1, 3.1, 2.2, 2, 22, 5), peak(3.6, 2.2, 2.4, 2.4, 14, 5), peak(6.6, 2.7, 2.3, 1.8, 15, 4), // between the fjords
      peak(-2.6, 7.4, 2.7, 2.3, 16, 5), peak(2, 7.7, 2.6, 2, 17, 4), peak(-7.3, 11.2, 2.4, 2, 18, 4), peak(-4, 11.6, 2, 1.4, 19, 3), // the south
    ]
    for (const [x, z, r, h, stretch] of [[-2, 1.6, 2.9, 0.75, 2.2], [0, 7.9, 3, 0.8, 1.7], [-5.6, 11.3, 2.2, 0.6, 2], [14.4, -10.4, 3.2, 0.8, 0.8]]) tops.push(kit.hill(root, x, z, r, h, { rim: R - 0.05, colors: ['#94b566', '#86a95c', '#83a05e'], stretch, seed: x })) // the ground they stand on
    const up = (x: number, z: number) => G + Math.max(0, ...tops.map((f) => f(x, z)))
    peak(-14.1, -0.3, 1, 1, 21, 3); kit.hill(root, 9.4, 17.4, 2.2, 0.9, { rim: R - 0.05, colors: ['#8caf62', '#7f9f5a'], seed: 4 })
    const birch = (p: T.Object3D, x: number, z: number, h: number, y: number) => { const g = kit.group(p, x, y, z); g.scale.setScalar(h); kit.disk(g, '#e6e0d2', 0.05, 0.5, 0, 0, 0, 0.035, 5); kit.lathe(g, dice(x, z) > 0.5 ? '#86b35a' : '#9cc068', [[0, 0.32], [0.24, 0.44], [0.3, 0.68], [0.2, 0.92], [0, 1.06]], 0, 0, 0, 7) }
    // The road: over the bridge from Tromsø, then to Ersfjordbotn, or south and through the valley to Sommarøy. Side roads go to Hella and the south coast, and to Brensholmen.
    const tar = '#b9b4a8', roads: T.CatmullRomCurve3[] = []
    /** A road that follows the ground up and down. */
    const road = (pts: P2[], w = 0.26) => { const m = kit.path(root, tar, pts, w), v = m.geometry.getAttribute('position'); for (let i = 0; i < v.count; i += 2) { const y = Math.max(up(v.getX(i), v.getZ(i)), up(v.getX(i + 1), v.getZ(i + 1))) + 0.055; v.setY(i, y); v.setY(i + 1, y) } roads.push(m.curve); return m.curve }
    const west = road([[14, -1.8], [12.6, -1.3], [10.6, -0.75], [9.4, -0.65], [8.3, -1.15], [7, -1.6]])
    const loop = road([[10.4, -0.75], [9.85, 0.8], [9.75, 2.6], [9.75, 4.6], [9.6, 5.9], [8, 6.5], [6.2, 6.2], [4.4, 5.6], [2.4, 5.05], [0, 5.1], [-2.8, 4.95], [-5.2, 5.4], [-7, 5.6], [-8.4, 6]], 0.3)
    road([[9.6, 5.9], [9.3, 7.4], [7.6, 7.75], [5.4, 7.9], [4.3, 8.8], [4.35, 10.3], [3, 11.35], [0.6, 11.5], [-1.3, 11.6], [-3, 12.9], [-5.6, 13.1]])
    road([[-7.3, 5.7], [-8, 6.8], [-8.2, 8.1], [-8.6, 9.2]])
    const onRoad = (x: number, z: number, by: number) => roads.some((c) => c.getSpacedPoints(60).some((v) => Math.hypot(v.x - x, v.z - z) < by))
    kit.path(root, tar, [[17.1, -1.5], [17.9, -1.6], [18.8, -0.6]], 0.26, { y: G + 0.02 }); kit.path(root, '#7d858c', [[17.6, -3.6], [17.5, -0.6], [17.4, 2.6]], 0.4, { y: G + 0.03 }) // Tromsø's runway
    for (const [x, z, c] of [[18.4, 0.8, '#d8573c'], [18.5, 2.2, '#f3ead6'], [18.2, 3.6, '#e2a63c']] as const) kit.block(root, c, 0.6, 0.6, 0.7, x, z, { y: G })
    { // Sandnessundbrua, the bridge to Tromsøya
      const a = new T.Vector3(14.3, G, -1.7), b = new T.Vector3(16.9, G, -1.4), arc = (k: number) => a.clone().lerp(b, k).setY(G + 0.05 + 0.65 * Math.sin(k * Math.PI))
      for (let i = 0; i < 12; i++) { const p = arc(i / 12), q = arc((i + 1) / 12), m = kit.box(root, '#e3e7e8', 0.34, 0.08, p.distanceTo(q) + 0.02); m.position.copy(p).lerp(q, 0.5); m.lookAt(q); if (i % 2) kit.disk(root, '#b9bfc2', 0.06, p.y, p.x, 0, p.z) }
    }
    kit.box(root, '#d9dcdc', 1.5, 0.05, 0.2, 11.1, G - 0.03, 1.5).rotation.y = -0.1 // the little bridge to Håkøya
    const lots: P2[] = [], tints = ['#f3ead6', '#c8443a', '#5b8fa8', '#e8b541', '#ffffff', '#8aa58a']
    const house = (x: number, z: number, c: string, turn: number, size = 1) => { lots.push([x, z]); kit.house(root, c, x, z, { w: 0.55 * size, d: 0.65 * size, h: 0.45 * size, y: up(x, z) - 0.02, turn, roof: '#4c5560' }) }
    for (const [x, z, c, turn] of [ // Kaldfjord and Ersfjordbotn, Brensholmen, the south coast, Håkøya
      [9.5, -1.5, '#c8443a', Math.PI], [10.75, -1.6, '#f3ead6', 2.9],
      [7.3, -3.35, '#c8443a', -1.2], [7.5, -2.6, '#e8b541', -0.2], [6.55, -3.15, '#ffffff', -0.3], [5.7, -0.05, '#5b8fa8', -0.3], [8.5, -0.25, '#f3ead6', 0.2],
      [-9.4, 9.4, '#c8443a', -1.2], [-7.3, 7.4, '#f3ead6', -1.4], [-7.5, 8.6, '#e8b541', -1.5], [-1.4, 12.4, '#c8443a', 0.1], [-0.3, 12.4, '#f3ead6', -0.1], [1.2, 12.3, '#5b8fa8', 0.1], [3.4, 10.4, '#ffffff', 0], [14.45, 1.3, '#c8443a', 0.4],
    ] as const) house(x, z, c, turn)
    // Kvaløysletta, where thousands of people live with a view of Tromsø: rows of houses along the sound, and a few blocks of flats.
    for (const [x, z, c] of [[12.75, -2.25, '#d9b98a'], [14.05, -2.4, '#e9e2d3']] as const) { lots.push([x, z]); kit.block(root, c, 0.8, 0.85, 0.5, x, z, { y: G, turn: -0.15 }) }
    for (const [i, a] of [12.45, 13.12, 14.2].entries()) for (let j = 0; j < 7; j++) { const x = a + 0.05 * j + 0.1 * dice(i, j + 1), z = -3.35 - j * 0.72 - 0.1 * dice(j, i + 2); if (up(x, z) < G + 0.2 && dice(i, j + 5) > 0.08) house(x, z, tints[Math.floor(dice(i + 3, j) * 6)], [0.15, -0.12, 1.5][Math.floor(dice(j, i) * 3)], 0.72) }
    kit.path(root, tar, [[13.25, -1.5], [13.38, -2.3], [13.62, -3.1], [13.7, -4.6], [13.85, -6.2]], 0.18, { y: G + 0.02 })
    for (const [x, z] of [[12.1, -3], [14.75, -2.6], [12.2, -4.7], [14.55, -5.4]]) birch(root, x, z, 0.45, G)
    for (const [x, z, r, n] of [[0.2, 5, 1.1, 12], [5, 5.2, 1.2, 13], [8.9, 1.4, 0.9, 9], [-6, 7.4, 1, 9], [12.6, -5.4, 0.8, 7], [1.6, 10.4, 0.8, 8], [7.1, 0.3, 0.6, 5], [-7.9, -4.1, 0.5, 4], [-3.3, 12.3, 0.5, 4]]) kit.forest(root, x, z, r, n, { height: up, kind: birch, size: 0.68, seed: n, skip: (a, b) => up(a, b) > 1.1 || onRoad(a, b, 0.32) || lots.some(([c, d]) => Math.hypot(a - c, b - d) < 0.55) })
    kit.forest(root, 9.4, 16.4, 1.4, 9, { height: () => 0.4, kind: birch, size: 0.65, seed: 3 })
    kit.lamp(root, 6.4, -1.05, G); kit.lamp(root, 8, -1.65, G)

    // ---------- shared little things ----------
    const splash = (at: P3 | T.Vector3, n = 24, up = 2) => { sound.hiss({ from: 1600, to: 300, dur: 0.5, vol: 0.16 }); sparks.burst(at, { n, colors: foam, up, speed: 1.1, spread: 0.2, size: 0.055 }) }
    const seen = (g: T.Object3D, k: number, size = 1) => { g.visible = k > 0.02; g.scale.setScalar(Math.max(0.01, k * size)) }
    /** A signboard that can be read from both sides. */
    const board = (p: T.Object3D, front: string, back: string, h: number, a = '#fff6df', b = '#e0442f') => {
      const f = kit.sign(p, front, h, 0, 0, 0.03, { bg: a, font: '800 84px system-ui, sans-serif' })
      const r = kit.sign(p, back, h, 0, 0, -0.03, { bg: b, ink: '#ffffff', font: '800 84px system-ui, sans-serif' }); r.rotation.y = Math.PI
      return Math.max((f.geometry as T.PlaneGeometry).parameters.width, (r.geometry as T.PlaneGeometry).parameters.width)
    }

    // ---------- Sommarøy: cabins, the bridge and the watches ----------
    for (const [x, z, c, turn] of [[-16, 4.85, '#c8443a', 0.2], [-14.7, 4.65, '#e8b541', -0.1], [-13.4, 4.85, '#ffffff', 0.1]] as const) kit.house(root, c, x, z, { w: 0.75, d: 0.82, h: 0.58, y: S, turn, roof: '#4c5560' })
    const bridge = kit.live(root, -10.4, 0, 5.8)
    bridge.rotation.y = -0.06; bridge.scale.setScalar(1.15)
    const deck = (x: number) => 0.32 + 0.62 * Math.cos((x / 1.75) * (Math.PI / 2)) ** 1.3
    const edge = (x: number) => (Math.abs(x) >= 1.74 ? 0.32 : deck(x))
    for (let i = 0; i < 16; i++) { const a = -1.75 + i * 0.21875, b = a + 0.21875, s = kit.box(bridge, '#d9dcdc', Math.hypot(b - a, edge(b) - edge(a)) + 0.03, 0.1, 0.62, (a + b) / 2, (edge(a) + edge(b)) / 2 - 0.1, 0); s.rotation.z = Math.atan2(edge(b) - edge(a), b - a) }
    for (const x of [-0.85, 0, 0.85]) kit.box(bridge, '#b9bfc2', 0.13, edge(x) - 0.05, 0.4, x, 0, 0)
    for (const z of [-0.29, 0.29]) { kit.tube(bridge, '#ffffff', Array.from({ length: 9 }, (_, i): P3 => [-1.72 + i * 0.43, edge(-1.72 + i * 0.43) + 0.3, z]), 0.022); for (let i = 0; i < 9; i++) kit.rod(bridge, '#ffffff', [-1.72 + i * 0.43, edge(-1.72 + i * 0.43) - 0.03, z], [-1.72 + i * 0.43, edge(-1.72 + i * 0.43) + 0.3, z], 0.015) }
    const straps = ['#e0442f', '#2f6fb0', '#e9b23b', '#5b9a63', '#8a5a9e', '#d8573c', '#24304a']
    const hands = straps.map((c, i) => {
      const x = -1.35 + i * 0.45, y = edge(x) + 0.2
      kit.box(bridge, c, 0.12, 0.44, 0.03, x, y - 0.22, 0.33)
      const face = kit.disk(bridge, '#d9b45a', 0.17, 0.05, x, y, 0.34, 0.17, 18); face.rotation.x = Math.PI / 2
      const dial = kit.disk(bridge, '#ffffff', 0.14, 0.06, x, y, 0.34, 0.14, 18); dial.rotation.x = Math.PI / 2
      const h = kit.live(bridge, x, y, 0.41); kit.box(h, '#22202b', 0.028, 0.12, 0.012); kit.box(h, '#22202b', 0.08, 0.028, 0.012, 0.035, -0.014, 0)
      return h
    })
    const banner = kit.live(bridge, 0, 1.75, 0.1), wide = board(banner, 'TIME-FREE ZONE', 'JUST AN ADVERT', 0.42)
    kit.box(banner, '#8a6a4c', wide + 0.08, 0.05, 0.05, 0, 0.21, 0)
    const local = kit.person(bridge, 0, 0, 0, { coat: '#e0442f', hat: '#24304a', size: 1.35 })
    const press = [0, 1].map((i) => { const p = kit.person(bridge, 0, 0, 0, { coat: i ? '#c9a24a' : '#5b6b8a', size: 1.3 }); kit.box(p.g, '#22202b', 0.13, 0.09, 0.09, 0, 0.35, 0.17); const l = kit.disk(p.g, '#7fa8bd', 0.03, 0.05, 0, 0.39, 0.21); l.rotation.x = Math.PI / 2; return p })
    const over = (p: T.Object3D, x: number, y = 0, z = 0) => p.localToWorld(new T.Vector3(x, y, z))
    secret('watches', bridge, {
      seconds: 9,
      cues: [...Array.from({ length: 12 }, (_, i): [number, () => void] => [0.5 + i * 0.36, () => sound.note(i % 2 ? 84 : 79, { voice: 'wood', dur: 0.07, vol: 0.1 })]), [1.6, () => sound.tune('60 64 67 72:2', { bpm: 300, voice: 'glass' })], ...[2.7, 3.2, 3.5, 4.1, 4.4].map((s, i): [number, () => void] => [s, () => { sound.hiss({ from: 5000, to: 2500, dur: 0.12, vol: 0.14 }); sparks.burst(over(press[i % 2].g, 0, 0.5, 0.25), { n: 12, colors: ['#ffffff', '#fffbe0'], speed: 1.2, up: 0.8, gravity: 0, life: 0.35, size: 0.08 }) }]), [5.3, () => sound.glide(700, 120, { dur: 0.7, type: 'triangle', vol: 0.12 })], [6, () => sound.tune('55 54 53 52:3', { bpm: 200, voice: 'brass', vol: 0.09 })]],
      play(t) {
        const spin = t < 5.6 ? t * t * 1.6 : 50
        hands.forEach((h, i) => (h.rotation.z = -i * 0.9 - spin * (1 + i * 0.13) * (t > 0 ? 1 - ramp(t, 8.4, 8.95) : 0)))
        seen(local.g, t > 0 ? hold(t, 0.1, 0.4, 8.4, 8.9) : 0, 1.35)
        local.g.position.set(lerp(-1.5, -0.35, ramp(t, 0.3, 1.5)), 0, 0); local.g.position.y = edge(local.g.position.x); local.g.rotation.y = lerp(Math.PI / 2, 0, ramp(t, 1.4, 1.8)); local.walk(t * 11, t < 1.5 ? 0.7 : 0)
        const cheer = hold(t, 1.7, 2, 5.2, 5.5), shrug = hold(t, 6.1, 6.4, 8, 8.4)
        local.armL.rotation.z = -2.6 * cheer - 1.2 * shrug; local.armR.rotation.z = 2.6 * cheer + 1.2 * shrug; local.head.rotation.z = 0.3 * shrug
        press.forEach((p, i) => { const s = i ? 1 : -1; seen(p.g, t > 0 ? hold(t, 2.1 + i * 0.2, 2.5 + i * 0.2, 8.2, 8.6) : 0, 1.3); p.g.position.set(s * 1.15, edge(1.15) + 0.12 * hop(t, 5.5, 5.9), 0.12); p.g.rotation.y = -s * lerp(0.9, 0.15, ramp(t, 5.4, 5.8)); p.armL.rotation.x = p.armR.rotation.x = -1.5 * (1 - ramp(t, 5.4, 5.7)); p.head.rotation.x = 0.5 * ramp(t, 6, 6.4) })
        seen(banner, t > 0 ? pop(part(t, 1.6, 2)) * (1 - ramp(t, 8.3, 8.7)) : 0); banner.rotation.y = Math.PI * ramp(t, 5.1, 5.7) - 0.25; banner.rotation.z = 0.12 * boing(t, 5.7, 12, 3)
      },
      idle: (t) => hands.forEach((h, i) => (h.rotation.z = -i * 0.9 - t * (0.6 + i * 0.25) * (i % 2 ? -1 : 1))),
      focus: 0.29, look: [0, 1.15, 0], photo: 3.6,
    })

    // ---------- the beach: a holiday lasting eleven degrees ----------
    const beach = kit.live(root, -14.5, S + 0.03, 6.65); beach.scale.setScalar(1.15)
    const parasol = kit.live(beach, -0.95, 0, 0.05)
    kit.rod(parasol, '#ffffff', [0, 0, 0], [0, 1, 0], 0.025); for (let i = 0; i < 8; i++) { const c = kit.mesh(parasol, new T.ConeGeometry(0.62, 0.28, 4, 1, true, (i * TAU) / 8, TAU / 8).translate(0, 0.98, 0), i % 2 ? '#ffffff' : '#e0442f'); c.castShadow = true }
    kit.box(beach, '#2f8fd0', 0.42, 0.025, 0.85, -1, 0, 0.35).rotation.y = 0.15; kit.box(beach, '#ffd24a', 0.42, 0.028, 0.12, -1, 0, 0.35).rotation.y = 0.15
    const bather = kit.person(beach, 0, 0, 0, { coat: '#ffb03a', trousers: '#f0c09a', size: 1.45 }), blue = kit.person(beach, 0, 0, 0, { coat: '#8fb7e8', trousers: '#9cc3ee', skin: '#9cc3ee', size: 1.45 }), friend = kit.person(beach, 0, 0, 0, { coat: '#3b9a8a', hat: '#e9b23b', size: 1.35 })
    const wrap = kit.live(blue.g); kit.lathe(wrap, '#e0442f', [[0.17, 0.05], [0.15, 0.2], [0.11, 0.36], [0, 0.38]])
    const cold = kit.live(beach, 0.6, 1.55, 0.2); kit.sign(cold, '11 °C', 0.36, 0, 0, 0, { bg: '#2f6fb0', ink: '#ffffff', font: '800 90px system-ui, sans-serif' })
    act('beach', beach, {
      seconds: 9.5,
      cues: [[0.3, () => sound.tune('67 69 71 74:2 71 74:2', { bpm: 260, voice: 'wood' })], [2.7, () => splash(over(beach, 0.35, 0, 1.55), 30, 2.4)], [3.4, () => sound.glide(400, 1700, { dur: 0.6, vol: 0.12, type: 'triangle' })], [3.6, () => splash(over(beach, 0.35, 0, 1.5), 40, 3)], [6, () => sound.tune('76 79 84:2', { bpm: 280, voice: 'glass' })]],
      play(t) {
        const on = t > 0 && t < 9.2, out = t > 3.5
        bather.g.visible = on && !out; blue.g.visible = on && out; friend.g.visible = on
        const run = ramp(t, 1, 2.7), back = ramp(t, 3.7, 4.7), z = out ? lerp(1.5, 0.25, back) : lerp(0, 1.5, run), dip = out ? 1 - ramp(t, 3.6, 3.9) : ramp(t, 2.3, 2.8)
        for (const p of [bather, blue]) { p.g.position.set(0.35, -0.32 * dip + 0.9 * hop(t, 3.45, 3.95) + (t > 5 ? 0.02 * Math.sin(t * 45) : 0), z); p.g.rotation.y = out && t < 4.7 ? Math.PI * (1 - ramp(t, 4.5, 4.8)) : 0; p.walk(t * 17, (t > 1 && t < 2.7) || (t > 3.8 && t < 4.7) ? 0.95 : 0) }
        bather.armL.rotation.z = -2.7 * hold(t, 0.3, 0.6, 3.3, 3.4); bather.armR.rotation.z = -bather.armL.rotation.z
        blue.armL.rotation.z = -2.7 * (1 - ramp(t, 4.7, 5)); blue.armR.rotation.z = -blue.armL.rotation.z
        blue.g.position.x += t > 5 ? 0.015 * Math.sin(t * 60) : 0
        seen(wrap, t > 5.2 ? pop(part(t, 5.2, 5.6)) : 0)
        friend.g.position.set(-0.4, 0, 0.15 + 0.1 * ramp(t, 5, 5.4)); friend.g.rotation.y = lerp(0.3, 1.2, ramp(t, 4.6, 5)); friend.armR.rotation.x = -1.5 * hold(t, 5, 5.3, 8.5, 9); friend.head.rotation.x = 0.25 * Math.sin(t * 14) * hold(t, 5.8, 6, 7.6, 7.9)
        seen(cold, t > 0 ? pop(part(t, 3, 3.3)) * (1 - ramp(t, 8.6, 9)) : 0); cold.rotation.z = 0.06 * Math.sin(t * 6)
        parasol.rotation.z = 0.05 * Math.sin(t * 2)
      },
      focus: 0.29, look: [-0.1, 0.4, 0.5],
    })

    // ---------- Håja, and the architect who could not remember ----------
    const haja = kit.live(root, ...((v) => [v[0], 0, v[1]] as P3)(at(69.7385, 18.077))); haja.scale.setScalar(1.1)
    {
      const pos: number[] = [], col: number[] = [], seg = 12, c = new T.Color(), tones = ['#87a565', '#858c86', '#80868f', '#959ca4', '#eef4f8']
      const at = (i: number, j: number): P3 => { const k = 1 - i / 5, a = ((j % seg) / seg) * TAU, w = i && i < 5 ? 1 + 0.22 * (dice(i, j % seg) - 0.5) : 1; return [0.42 * (1 - k) + Math.cos(a) * 1.35 * k * w, 0.03 + 2.75 * (i / 5) ** 0.95, Math.sin(a) * 1.05 * k * w] }
      for (let i = 0; i < 5; i++) for (let j = 0; j < seg; j++) for (const tri of [[at(i, j), at(i + 1, j), at(i, j + 1)], [at(i, j + 1), at(i + 1, j), at(i + 1, j + 1)]]) { c.set(tones[i]).multiplyScalar(0.92 + 0.16 * dice(i, j)); for (const v of tri) { pos.push(...v); col.push(c.r, c.g, c.b) } }
      kit.mesh(haja, kit.colored(pos, col), '#ffffff')
      kit.disk(haja, pale, 1.75, 0.04, 0, 0, 0); kit.disk(haja, shallow, 2.1, 0.025, 0, 0, 0)
    }
    const ribs = Array.from({ length: 7 }, (_, i) => { const s = 1.12 - Math.abs(i - 1.6) * 0.1, g = kit.live(haja, 0.3, 0.04, 1.62 - i * 0.24); kit.cut(g, i % 2 ? '#dfe9ee' : '#ffffff', [[-1.05 * s, 0], [1.05 * s, 0], [0.24, 2.35 * s], [0.12, 2.35 * s]], 0.22); if (!i) kit.cut(g, kit.lit('#ffd98a'), [[-0.7, 0], [0.74, 0], [0.16, 1.7]], 0.02, 0, 0.02, 0.13); return g })
    const dory = kit.boat(haja, -1.2, 2.65, { color: '#e9b23b', len: 1.15, y: 0.06, cabin: '' }), draughts = kit.person(dory, -0.1, 0.08, 0, { coat: '#3a4660', hair: '#d9d9d9', size: 1.35, turn: 0.2 })
    const ideas = ['ICEBERG?', 'BOATHOUSE?', 'HÅJA?'].map((w, i) => { const g = kit.live(haja, 0.3, 3.15, 0.3); kit.sign(g, w, 0.44, 0, 0, 0, { bg: ['#cfeaf5', '#f3dcc0', '#fff6df'][i], font: '800 84px system-ui, sans-serif' }); return g })
    act('haja', haja, {
      seconds: 10,
      cues: [...[1, 2.7, 4.4].map((s, i): [number, () => void] => [s, () => sound.tune(['64 67', '64 65', '67 72:2'][i], { bpm: 260, voice: 'wood' })]), ...ribs.map((_, i): [number, () => void] => [5.2 + i * 0.16, () => sound.note(60 + [0, 4, 7, 12, 16, 19, 24][i], { voice: 'glass', dur: 0.4 })]), [6.5, () => sound.tune('48:2 55:2 60:4', { bpm: 170, voice: 'organ', vol: 0.13 })]],
      play(t) {
        const on = t > 0 ? hold(t, 0.1, 0.6, 9.3, 9.8) : 0
        seen(dory, on); dory.position.x = lerp(0.4, -0.9, ramp(t, 0.1, 1.2)); dory.position.y = 0.06 + 0.025 * Math.sin(t * 3); dory.rotation.z = 0.05 * Math.sin(t * 2.3)
        ideas.forEach((g, i) => { const a = 1 + i * 1.7; seen(g, t > 0 ? pop(part(t, a, a + 0.35)) * (1 - ramp(t, i < 2 ? a + 1.35 : 9, i < 2 ? a + 1.6 : 9.4)) : 0) })
        draughts.armR.rotation.z = 2.4 * (hop(t, 1, 1.8) + hop(t, 2.7, 3.5) + hold(t, 4.4, 4.7, 8.6, 9)); draughts.head.rotation.y = lerp(0, -2.4, ramp(t, 4.2, 4.6)) * (1 - ramp(t, 6.4, 6.8)); draughts.head.rotation.z = 0.25 * Math.sin(t * 3) * hold(t, 1, 1.4, 4, 4.3)
        ribs.forEach((g, i) => { const k = t > 0 ? pop(part(t, 5.2 + i * 0.16, 5.6 + i * 0.16)) * (1 - ramp(t, 8.9 + (6 - i) * 0.08, 9.2 + (6 - i) * 0.08)) : 0; g.visible = k > 0.02; g.scale.set(1, Math.max(0.01, k), 1) })
      },
      focus: 0.3, look: [0.1, 1.75, 0.8], walk: [[0, 5, 25, 0.8], [7, 5, 25, 0.8], [8.8, 13, 24, 0.75], [10, 13, 24, 0.75]], photo: 7.2, // from the front: only there do mountain and church have one outline
    })

    // ---------- Tromvik, a fishing village: children at work ----------
    const quay = kit.live(root, -2.1, 0, -11.6)
    quay.scale.set(1.18, 1, 1.12)
    kit.box(quay, '#9a7a58', 2.3, 0.1, 1.05, 0, 0.32, 0); for (const x of [-1, -0.35, 0.35, 1]) for (const z of [-0.42, 0.42]) kit.disk(quay, '#6d563f', 0.05, 0.36, x, 0, z)
    for (const [x, z, c, turn, w] of [[-3.9, -11.7, '#c8443a', 1.5, 0.85], [-4.9, -10.6, '#f3ead6', 0.5, 0.65], [-5.7, -11.2, '#5b8fa8', 0.9, 0.6], [-5, -11.8, '#e8b541', 1.2, 0.6]] as const) kit.house(root, c, x, z, { w, d: 0.8, h: 0.55, y: up(x, z) - 0.02, turn, roof: '#4c5560' })
    kit.box(quay, '#c9a878', 0.85, 0.06, 0.42, 0.1, 0.7, 0); for (const x of [-0.24, 0.44]) kit.box(quay, '#8a6a4c', 0.05, 0.3, 0.36, x, 0.42, 0)
    kit.box(quay, '#4d8f8b', 0.5, 0.26, 0.42, -0.82, 0.42, 0.05); for (let i = 0; i < 6; i++) kit.ball(quay, i % 2 ? '#b8b08e' : '#a59d7c', 0.1, -0.95 + (i % 3) * 0.14, 0.72, -0.03 + 0.14 * (i % 2), 0.075, 0.085)
    kit.rod(quay, '#d9dcdc', [0.12, 0.76, 0], [0.12, 0.96, 0], 0.014); kit.disk(quay, '#e9b23b', 0.12, 0.2, 0.42, 0.76, 0.02, 0.15, 14)
    kit.rod(quay, '#33394a', [-0.3, 0.42, -0.45], [-0.3, 1.75, -0.45], 0.025); kit.ball(quay, kit.glow('#ffe0a0', '#fff3d6'), 0.09, -0.3, 1.75, -0.45); kit.halo(quay, '#ffc873', 3.2, 0.1, 1.1, 0.3, { strength: 0.6 })
    const cutters = [0, 1].map((i) => kit.person(quay, i ? 0.62 : -0.22, 0.42, i ? -0.18 : -0.2, { coat: i ? '#f2c230' : '#ef7d2e', trousers: i ? '#e0a51e' : '#d8641c', hat: i ? '#2f6fb0' : '#c8372d', size: 1.4 }))
    cutters.forEach((p, i) => { p.g.visible = false; p.armL.rotation.x = -1.2; p.g.rotation.y = i ? -0.35 : 0.15 })
    const heads = [0, 1, 2, 3, 4].map(() => { const g = kit.live(quay); kit.ball(g, '#b0a884', 0.13, 0, 0, 0, 0.1, 0.1); kit.ball(g, '#f0ead6', 0.09, 0, -0.04, 0.02, 0.06, 0.09); for (const s of [-1, 1]) kit.ball(g, '#22202b', 0.022, -0.05, 0.045, s * 0.075); return g })
    const licks = heads.map(() => { const g = kit.live(quay); kit.ball(g, '#ffc9bd', 0.075, 0, 0, 0, 0.035, 0.05); return g })
    const coins = Array.from({ length: 14 }, (_, i) => { const g = kit.live(quay, 0.98, 0.42, 0.28); kit.disk(g, i % 2 ? '#f5cf5a' : '#e2ad34', 0.14, 0.075, 0, 0, 0, 0.14, 14); return g })
    const boss = kit.person(quay, 0, 0, 0, { coat: '#6aa86f', hair: '#e9e4d8', size: 1.45 })
    const chop = (i: number) => 1 + i * 0.95
    secret('tongues', quay, {
      seconds: 9.5, when: 'night', otherwise: 'The children are at school. Come back after dark, which in December is most of the day.',
      cues: [...heads.flatMap((_, i): [number, () => void][] => [[chop(i) + 0.35, () => sound.note(45, { voice: 'wood', dur: 0.08, vol: 0.2 })], [chop(i) + 0.55, () => sound.glide(1500, 600, { dur: 0.1, vol: 0.1 })], [chop(i) + 0.95, () => sound.tune('88 93', { bpm: 600, voice: 'glass', vol: 0.09 })]]), [7.2, () => { sound.glide(300, 520, { dur: 0.35, type: 'triangle' }); sparks.burst(over(quay, 0.98, 1.55, 0.28), { n: 26, colors: ['#ffd24a', '#fff1b0'], up: 1.6 }) }]],
      play(t) {
        const on = t > 0 ? hold(t, 0.1, 0.5, 8.9, 9.4) : 0
        cutters.forEach((p, i) => { seen(p.g, on, 1.4); p.g.position.y = 0.42 + (t > 7 ? 0.14 * Math.abs(Math.sin(t * 7 + i)) * (1 - ramp(t, 8.6, 8.9)) : 0); p.armR.rotation.x = -1.3; p.armL.rotation.z = -1.2 * hold(t, 7, 7.2, 8.6, 8.9); p.armL.rotation.x = -1.2 * (1 - ramp(t, 7, 7.2)) })
        heads.forEach((g, i) => {
          const a = chop(i), k = part(t, a, a + 0.4), off = part(t, a + 0.7, a + 1.1), cut = hop(t, a + 0.45, a + 0.65)
          g.visible = t > a && t < a + 1.1
          g.position.set(lerp(lerp(-0.82, 0.12, k), -0.1, off), lerp(0.75, 0.98, k) + 0.45 * hop(k, 0, 1) + 0.3 * hop(off, 0, 1) - 0.9 * off, lerp(0.05, 0, k) + 0.95 * off); g.rotation.z = -1.2 * k + 4 * off
          cutters[0].armR.rotation.x -= 0.9 * hop(k, 0, 1); cutters[1].armR.rotation.x += 0.8 * cut
          const l = licks[i], m = part(t, a + 0.55, a + 0.95)
          l.visible = m > 0 && m < 1; l.position.set(lerp(0.12, 0.42, m), lerp(0.98, 0.94, m) + 0.45 * hop(m, 0, 1), 0.05); l.rotation.z = m * 8
        })
        coins.forEach((g, i) => { const a = chop(Math.floor(i / 3)) + 0.95 + (i % 3) * 0.12, k = part(t, a, a + 0.2); g.visible = t > a && t < 9; g.position.y = 0.42 + i * 0.076 + 0.5 * (1 - k); g.position.x = 0.98 + 0.012 * Math.sin(i * 2.4) + 0.012 * i * Math.sin(t * 3) * ramp(t, 6, 7) })
        seen(boss.g, t > 0 ? hold(t, 6, 6.4, 8.9, 9.3) : 0, 1.45); boss.g.position.set(-0.62, 0.42 + 0.2 * hop(t, 7.1, 7.5), 0.42); boss.g.rotation.y = lerp(0.2, 1.4, ramp(t, 6.4, 6.8)); boss.armL.rotation.z = -2.5 * hold(t, 7.1, 7.3, 8.4, 8.8); boss.armR.rotation.z = -boss.armL.rotation.z
      },
      focus: 0.21, look: [0.05, 0.9, -0.5], photo: 7.5,
    })
    // Fish drying in the wind.
    const rack = kit.group(root, -0.7, G, -9.4); rack.rotation.y = 0.2; rack.position.y = up(-0.7, -9.4)
    for (const x of [-0.55, 0.55]) { kit.rod(rack, '#a98a63', [x, 0, -0.28], [x, 0.8, 0.03], 0.025); kit.rod(rack, '#a98a63', [x, 0, 0.28], [x, 0.8, -0.03], 0.025) }
    for (const [y, z] of [[0.76, 0], [0.5, 0.13], [0.5, -0.13]]) { kit.rod(rack, '#a98a63', [-0.68, y, z], [0.68, y, z], 0.02); for (let i = 0; i < 8; i++) kit.ball(rack, i % 2 ? '#e8dcc0' : '#d3c39d', 0.045, -0.5 + i * 0.143, y - 0.13, z, 0.11, 0.028) }

    // ---------- the eagle's rock ----------
    const crag = kit.live(root, -11.7, 0, 0.4); crag.scale.setScalar(1.1)
    kit.disk(crag, shallow, 0.95, 0.045, 0, 0, 0); kit.disk(crag, '#81868d', 0.5, 0.75, 0, 0, 0, 0.42, 7); kit.disk(crag, '#90959b', 0.4, 0.75, 0.04, 0.72, 0, 0.3, 6); kit.ball(crag, grass, 0.25, -0.24, 0.76, 0.16, 0.07, 0.18)
    for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; kit.rod(crag, i % 2 ? '#8a6a4c' : '#a98a63', [0.04 + Math.cos(a) * 0.38, 1.44 + 0.07 * (i % 3), Math.sin(a) * 0.38], [0.04 + Math.cos(a + 1.1) * 0.4, 1.5 + 0.07 * ((i + 1) % 3), Math.sin(a + 1.1) * 0.4], 0.035) }
    const bigbird = (p: T.Object3D, size: number, brown = '#6e4f36', head = '#cbb48e') => {
      const g = kit.live(p); g.scale.setScalar(size)
      kit.ball(g, brown, 0.24, 0, 0, 0, 0.12, 0.13); kit.ball(g, head, 0.1, 0.25, 0.07, 0); kit.cone(g, '#f2b632', 0.05, 0.14, 0.33, 0.05, 0, 7).rotation.z = -Math.PI / 2 - 0.35; kit.cut(g, '#ffffff', [[-0.2, -0.03], [-0.46, -0.1], [-0.5, 0.02], [-0.46, 0.1], [-0.2, 0.05]], 0.2)
      for (const s of [-1, 1]) { kit.ball(g, '#22202b', 0.017, 0.31, 0.1, s * 0.06); kit.rod(g, '#f2b632', [0.02, -0.08, s * 0.05], [0.05, -0.2, s * 0.05], 0.018) }
      const wings = [-1, 1].map((s) => { const w = kit.live(g, 0.03, 0.05, s * 0.09); kit.box(w, brown, 0.3, 0.035, 0.62, -0.02, 0, s * 0.31); for (let i = 0; i < 4; i++) { const q = kit.box(w, '#4b3524', 0.065, 0.025, 0.26, 0.09 - i * 0.075, 0, s * (0.72 - i * 0.02)); q.rotation.y = s * (0.18 - i * 0.12) } return w })
      return Object.assign(g, { flap(k: number, amount = 0.5) { wings.forEach((w, i) => (w.rotation.x = (i ? -1 : 1) * k * amount)) }, fold(k: number) { wings.forEach((w, i) => { w.rotation.y = (i ? 1 : -1) * -1.45 * k; w.scale.z = 1 - 0.5 * k }) } })
    }
    const eagle = bigbird(crag, 1.15), chick = kit.live(crag, 0.24, 1.55, 0.12)
    kit.ball(chick, '#b8b0a6', 0.12, 0, 0.08, 0, 0.14, 0.11); kit.ball(chick, '#cfc8be', 0.085, 0.02, 0.25, 0.02); kit.cone(chick, '#3a3532', 0.03, 0.09, 0.02, 0.24, 0.1, 6).rotation.x = Math.PI / 2; for (const s of [-1, 1]) kit.ball(chick, '#22202b', 0.015, 0.02 + s * 0.045, 0.28, 0.09)
    const catchy = kit.live(eagle, 0.05, -0.27, 0); kit.ball(catchy, '#b9d0da', 0.2, 0, 0, 0, 0.06, 0.05); kit.cone(catchy, '#8fb0c0', 0.08, 0.12, -0.26, 0, 0, 5).rotation.z = -Math.PI / 2
    const plane = kit.live(crag); kit.ball(plane, '#dfe6ea', 0.62, 0, 0, 0, 0.17, 0.17); kit.box(plane, '#c5d0d6', 0.3, 0.05, 1.7, 0.05, 0.1, 0); kit.box(plane, '#c5d0d6', 0.18, 0.04, 0.6, -0.53, 0.08, 0); kit.cut(plane, '#2f6fb0', [[-0.66, 0.05], [-0.38, 0.05], [-0.56, 0.4], [-0.7, 0.4]], 0.05); kit.box(plane, '#33405a', 0.16, 0.08, 0.2, 0.42, 0.06, 0)
    const crate = kit.live(plane, -0.02, -0.68, 0); kit.box(crate, '#c9a068', 0.44, 0.34, 0.36); kit.rod(crate, '#33394a', [0, 0.34, 0], [0, 0.6, 0], 0.012); kit.sign(crate, 'SCOTLAND', 0.17, 0, -0.14, 0.2, { font: '800 84px system-ui, sans-serif' })
    const nest = new T.Vector3(-0.14, 1.78, -0.1)
    const flight = new T.CatmullRomCurve3([nest, new T.Vector3(-1.2, 2.7, 0.8), new T.Vector3(-0.8, 1.9, 2.6), new T.Vector3(0.6, 0.36, 3.6), new T.Vector3(1.9, 1.3, 3.2), new T.Vector3(1.7, 2.5, 1.2), new T.Vector3(0.7, 2.3, 0), nest])
    const sit = () => { eagle.position.copy(nest); eagle.rotation.set(0, -0.95, 0.55, 'YXZ'); eagle.fold(1); eagle.flap(0, 0) }
    const ahead = new T.Vector3()
    secret('eagle', crag, {
      seconds: 10,
      cues: [[0.3, () => sound.tune('91 88 91 88 91', { bpm: 480, voice: 'wood', vol: 0.08 })], [2.55, () => splash(over(crag, 0.6, 0.1, 3.6), 40, 2.4)], [4.7, () => sound.tune('84 88', { bpm: 300, voice: 'wood', vol: 0.08 })], [5.6, () => sound.glide(90, 160, { dur: 1.6, type: 'sawtooth', vol: 0.06 })], [7.3, () => sound.tune('74:1.5 76:.5 74 71 74:2', { bpm: 220, voice: 'organ', vol: 0.08 })], [7.4, () => sparks.burst(over(crag, 0.1, 1.8, 0), { n: 12, colors: ['#cfc8be', '#ffffff'], up: 0.8, gravity: 1 })]],
      play(t) {
        const k = part(t, 0.4, 4.6)
        if (k <= 0 || k >= 1) sit()
        else {
          flight.getPoint(k, eagle.position); flight.getPoint(Math.min(1, k + 0.02), ahead).sub(eagle.position)
          eagle.rotation.set(0, Math.atan2(-ahead.z, ahead.x), T.MathUtils.clamp(ahead.y * 1.6, -0.6, 0.6), 'YXZ')
          eagle.fold(hold(t, 0, 0.01, 0.35, 0.6) + ramp(t, 4.3, 4.6)); eagle.flap(k > 0.2 && k < 0.42 ? -0.5 : Math.sin(t * 11), 0.55)
        }
        catchy.visible = t > 2.55 && t < 5; catchy.rotation.z = 0.3 * Math.sin(t * 22)
        // The chick grows up in the nest, gets its fish, and gets its ticket.
        const lift = ramp(t, 6.9, 7.4), away = ramp(t, 7.3, 9.6)
        chick.visible = t < 7.35 || t > 9.7; chick.scale.setScalar((1 + 0.5 * ramp(t, 4.8, 5.4) * (t < 9.7 ? 1 : 0)) * (t > 9.7 ? part(t, 9.7, 10) : 1)); chick.position.set(0.24, 1.55 + 0.08 * Math.abs(Math.sin(t * 9)) * hold(t, 0.1, 0.3, 5.4, 5.8) + 0.5 * lift, 0.12 + 0.2 * lift)
        plane.visible = t > 5.4 && t < 9.7; plane.position.set(t < 7.3 ? lerp(-6, 0.1, ramp(t, 5.4, 6.8)) : lerp(0.1, 6.5, away), 3.05 + 0.04 * Math.sin(t * 5) + 2.2 * away, 0.35); plane.rotation.z = 0.3 * hop(away, 0, 1); crate.rotation.z = 0.2 * Math.sin(t * 4) * (t > 6.8 ? 0.4 : 1)
      },
      idle(t) { sit(); eagle.flap(Math.max(0, Math.sin(t * 0.8) - 0.9) * 3, 0.4); chick.rotation.y = 0.5 * Math.sin(t * 1.3) },
      focus: 0.31, look: [0.3, 1.5, 1], photo: 7.4,
    })

    // ---------- from the top to the tide ----------
    // `o` runs from -4.9 on the summit to 3.25 at the water's edge; down() turns it into a real z.
    const down = (o: number) => BZ + (o + 4.9) * 0.67
    const centreX = (o: number) => BX + 0.3 * Math.sin(o * 1.1 + 0.6) * part(o, -4.6, -2)
    const run = Array.from({ length: 61 }, (_, i): P2 => { const k = i / 60, o = lerp(-4.9, 3.25, k); return [centreX(o) + 0.5 * Math.sin(k * 15) * Math.min(1, k * 3) * (1 - 0.65 * k), down(o)] })
    { // the last snow of spring, all the way down a gully
      const pos: number[] = [], col: number[] = [], n = 40, m = 6, v = (i: number, j: number): P3 => { const o = lerp(-4.6, 2.95, i / n), z = down(o), w = (0.42 + 0.42 * hop(i / n, -0.3, 1.05)) * (1 + 0.35 * (dice(i, 4) - 0.5)), x = centreX(o) + (j / m - 0.5) * 2 * w; return [x, up(x, z) + (j === 0 || j === m ? -0.03 : 0.07), z] }
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) for (const q of [v(i, j), v(i + 1, j), v(i, j + 1), v(i, j + 1), v(i + 1, j), v(i + 1, j + 1)]) { const s = 0.96 + 0.04 * dice(i, j); pos.push(...q); col.push(s, s, s) }
      kit.mesh(root, kit.colored(pos, col), '#ffffff')
    }
    const ground = (x: number, z: number) => (z < down(2.95) ? up(x, z) + 0.08 : lerp(G + 0.08, 0.06, part(z, down(2.95), down(3.4))))
    const ski = kit.live(root), marks = run.slice(2, 56).filter((_, i) => i % 2 === 0).map(([x, z], i) => { const g = kit.live(ski, x, ground(x, z) + 0.02, z), n = run[2 + i * 2 + 1]; kit.box(g, '#9fc0d8', 0.05, 0.03, 0.3, -0.05); kit.box(g, '#9fc0d8', 0.05, 0.03, 0.3, 0.05); g.rotation.set(0, Math.atan2(n[0] - x, n[1] - z), 0, 'YXZ'); g.rotation.x = -Math.atan2(ground(n[0], n[1]) - ground(x, z), Math.hypot(n[0] - x, n[1] - z)); return g })
    const skier = kit.person(ski, 0, 0, 0, { coat: '#ff5a36', trousers: '#24304a', hat: '#ffd24a', size: 1.7 })
    for (const s of [-1, 1]) { kit.box(skier.g, '#2f6fb0', 0.055, 0.02, 0.62, s * 0.05, -0.02, 0.05); kit.rod(skier.g, '#d9dcdc', [s * 0.17, 0.32, 0.05], [s * 0.2, 0, -0.08], 0.01) }
    const stand = () => { const [x, z] = run[0]; skier.g.position.set(x, up(x, z) + 0.02, z); skier.g.rotation.set(0, 0, 0) }
    const swish = (at: number): [number, () => void] => [at, () => sound.hiss({ from: 2600, to: 1100, dur: 0.35, vol: 0.12 })]
    secret('summit', ski, {
      seconds: 9.5,
      cues: [[0.2, () => sound.tune('72 76 79', { bpm: 320, voice: 'brass', vol: 0.07 })], ...[1, 1.6, 2.2, 2.8, 3.4, 4, 4.6].map(swish), [5.3, () => splash([BX + 0.1, 0.1, down(3.8)], 20, 1.4)], [5.8, () => splash([BX + 0.2, 0.1, down(4.5)], 24, 1.6)], [6.6, () => sound.glide(420, 110, { dur: 1, vol: 0.12, type: 'triangle' })], [7.8, () => { sound.tune('60 57', { bpm: 200, voice: 'wood' }); splash([BX + 0.25, 0.1, down(5)], 12, 1) }]],
      play(t, dt) {
        if (t === 0) stand()
        const k = part(t, 0.8, 5.1), i = Math.min(59, Math.floor(k * 60)), f = k * 60 - i, a = run[i], b = run[i + 1], x = lerp(a[0], b[0], f), z = lerp(a[1], b[1], f)
        if (t > 0 && k < 1) {
          skier.g.position.set(x, ground(x, z) + 0.02, z)
          const turn = k > 0 ? Math.atan2(b[0] - a[0], b[1] - a[1]) : 0
          skier.g.rotation.set(0.12, turn, -0.45 * turn * (k > 0 ? 1 : 0))
          if (dt && k > 0) sparks.burst([x, ground(x, z), z], { n: 2, colors: ['#ffffff'], up: 0.9, speed: 0.6, life: 0.5, gravity: 3 })
        } else if (t > 0) {
          // Physics allows a few metres of this.
          const q = part(t, 5.1, 6.3), sink = ramp(t, 6.5, 7.7), up2 = ramp(t, 8.8, 9.4)
          skier.g.position.set(lerp(x, BX + 0.25, q), 0.06 + 0.09 * Math.abs(Math.sin(q * 9)) * (1 - q) - 0.72 * sink, down(lerp(3.25, 5, 1 - (1 - q) ** 2))); skier.g.rotation.set(0, 0.1, 0.05 * Math.sin(t * 7) * sink)
          skier.g.scale.setScalar(1.7 * Math.max(0.01, 1 - up2))
        }
        if (t === 0 || t < 6) skier.g.scale.setScalar(1.7)
        const oh = hold(t, 6.2, 6.5, 8.6, 8.9)
        skier.armL.rotation.z = -2.5 * oh - 1.8 * hold(t, 0.1, 0.3, 0.6, 0.8); skier.armR.rotation.z = -skier.armL.rotation.z; skier.head.rotation.y = 0.7 * Math.sin(t * 5) * oh
        marks.forEach((g, i) => (g.visible = t > 0 && k * 60 > 3 + i * 2 && t < 9.1))
      },
      idle: stand,
      focus: 0.42, look: [BX, 2, BZ + 3], photo: 3,
    })

    // ---------- Skavberg ----------
    const cliff = kit.live(root, 10.4, G, 9.3), wall = kit.live(cliff)
    cliff.rotation.y = 0.1; cliff.scale.setScalar(1)
    kit.cut(wall, '#8a8f96', [[-1.35, -0.1], [1.35, -0.1], [1.22, 0.75], [0.85, 1.3], [0.1, 1.52], [-0.75, 1.38], [-1.25, 0.85]], 0.42, 0, 0, -0.24)
    kit.ball(cliff, '#7d828a', 0.55, -1.15, 0.1, -0.3, 0.4, 0.4); kit.ball(cliff, '#7d828a', 0.6, 1.1, 0.1, -0.35, 0.45, 0.4); kit.ball(cliff, grass, 0.8, 0, 1.36, -0.32, 0.17, 0.22)
    wall.rotation.x = -0.2
    // Always there, and easy to walk past.
    const faint = '#7a7e86', deer = (x: number, y: number, s: number) => { kit.tube(wall, faint, [[x - 0.12 * s, y - 0.12, 0], [x - 0.12 * s, y, 0], [x + 0.1 * s, y, 0], [x + 0.1 * s, y - 0.12, 0]], 0.014); kit.tube(wall, faint, [[x + 0.1 * s, y, 0], [x + 0.17 * s, y + 0.09, 0], [x + 0.1 * s, y + 0.2, 0]], 0.012) }
    deer(-0.75, 0.42, 1); deer(0.8, 0.32, -1); deer(0.45, 0.2, 1); kit.tube(wall, faint, [[-0.35, 0.2, 0], [-0.22, 0.26, 0], [-0.08, 0.2, 0], [-0.22, 0.14, 0], [-0.35, 0.2, 0]], 0.012)
    const giant: P3[][] = [
      [[-0.78, 0.7, 0], [-0.45, 0.88, 0], [-0.05, 0.98, 0], [0.3, 0.92, 0]], [[0.3, 0.92, 0], [0.5, 1.08, 0], [0.72, 1.14, 0]], [[0.72, 1.14, 0], [0.98, 1, 0], [1.05, 0.88, 0], [0.9, 0.82, 0]], [[0.9, 0.82, 0], [0.68, 0.86, 0], [0.5, 0.68, 0], [0.38, 0.5, 0]],
      [[0.38, 0.5, 0], [0.4, 0.28, 0], [0.36, 0.04, 0]], [[0.24, 0.48, 0], [0.22, 0.26, 0], [0.22, 0.04, 0]], [[0.24, 0.48, 0], [-0.1, 0.42, 0], [-0.42, 0.46, 0]], [[-0.42, 0.46, 0], [-0.44, 0.24, 0], [-0.4, 0.04, 0]], [[-0.78, 0.7, 0], [-0.72, 0.42, 0], [-0.62, 0.24, 0], [-0.6, 0.04, 0]], [[0.66, 1.14, 0], [0.5, 1.26, 0], [0.3, 1.22, 0]], [[0.7, 1.15, 0], [0.76, 1.3, 0], [0.62, 1.4, 0]],
    ]
    const shine = kit.lit('#ffe6a6'), elk = kit.live(wall, 0, 0, 0.02), lines = giant.map((pts) => { const g = kit.live(elk); kit.tube(g, shine, pts, 0.028); return g })
    const winker = kit.live(elk, 0.8, 1.02, 0); kit.ball(winker, shine, 0.035)
    const finder = kit.person(cliff, 0, 0, 0, { coat: '#ef7d2e', hat: '#2f6fb0', size: 1.3 }), torch = kit.live(cliff)
    kit.box(torch, '#33394a', 0.1, 0.13, 0.1, 0, -0.06, 0); kit.ball(torch, kit.lit('#fff0c0'), 0.065, 0, 0.09, 0); kit.halo(torch, '#ffcf7a', 2.6, 0, 0.08, 0.05, { strength: 0.75, always: true })
    secret('elk', cliff, {
      seconds: 10, when: 'night', otherwise: 'Daylight is too flat, and the rock keeps its secret. Bring a lamp after dark.',
      cues: [[0.4, () => sound.tune('48:2 51:2 53:2', { bpm: 150, voice: 'organ', vol: 0.08 })], ...lines.map((_, i): [number, () => void] => [2.5 + i * 0.26, () => sound.note(60 + [0, 3, 5, 7, 10, 12, 15, 17, 19, 22, 24][i], { voice: 'glass', dur: 0.4, vol: 0.09 })]), [6.3, () => sound.glide(110, 70, { dur: 0.9, type: 'sawtooth', vol: 0.1 })], [6.6, () => sound.glide(600, 1200, { dur: 0.25, type: 'triangle' })]],
      play(t) {
        const on = t > 0 ? hold(t, 0.1, 0.5, 9.1, 9.6) : 0, x = lerp(-1.75, 1.45, ramp(t, 0.6, 5.3)), fright = ramp(t, 6.5, 6.9)
        seen(finder.g, on, 1.3); finder.g.position.set(x, 0.05 + 0.3 * hop(t, 6.5, 6.9), 0.62 + 0.35 * fright); finder.g.rotation.y = t < 5.3 ? Math.PI / 2 : lerp(Math.PI / 2, -2.6, ramp(t, 5.3, 5.8)); finder.walk(t * 8, t > 0.6 && t < 5.3 ? 0.5 : 0); finder.armL.rotation.x = -1.3; finder.armR.rotation.x = -1.3 + 1.1 * fright; finder.armR.rotation.z = 2.2 * fright; finder.head.rotation.x = 0.3 * hold(t, 0.6, 1, 5, 5.3)
        torch.visible = on > 0.3; torch.position.set(x + 0.05, 0.36, 0.42 + 0.2 * fright)
        lines.forEach((g, i) => { const k = hold(t, 2.5 + i * 0.26, 2.8 + i * 0.26, 9 + i * 0.03, 9.3 + i * 0.03); g.visible = t > 0 && k > 0.03; g.scale.set(1, 1, Math.max(0.01, k)) })
        winker.visible = t > 5.5 && t < 9.2; winker.scale.y = 1 - 0.95 * (hop(t, 7.4, 7.6) + hop(t, 7.9, 8.1)); elk.position.z = 0.02 + 0.22 * hold(t, 6.1, 6.5, 8.6, 9); elk.scale.setScalar(1 + 0.06 * hold(t, 6.1, 6.5, 8.6, 9))
      },
      focus: 0.25, look: [0, 0.85, 0], photo: 6.2,
    })

    // ---------- Hella ----------
    for (const [x, z, c, turn, w] of [[5.1, 9.1, '#e2c27a', 0.1, 0.8], [6.2, 8.8, '#b9553f', 0.05, 0.8]] as const) kit.house(root, c, x, z, { w, d: 0.85, h: 0.62, y: G, turn, roof: '#565b63' })
    const hella = kit.live(root, 7.5, G, 9.4), wood = '#f1efe6', slab = (w: number, h: number, d: number, x: number, y: number, z: number, c = wood) => { const g = kit.live(hella, x, y, z); kit.box(g, c, w, h, d); return g }
    const front = kit.live(hella, 0, 0.05, 0.5); kit.cut(front, wood, [[-0.55, 0], [0.55, 0], [0.55, 0.7], [0, 1.08], [-0.55, 0.7]], 0.06); kit.box(front, '#3d6e8a', 0.24, 0.45, 0.04, -0.25, 0, 0.03); for (const [x, y] of [[0.22, 0.24], [0, 0.66]]) { kit.box(front, '#3d6e8a', 0.26, 0.28, 0.03, x, y - 0.02, 0.03); kit.box(front, kit.window, 0.18, 0.2, 0.05, x, y + 0.02, 0.03) }
    const gable = kit.live(hella, 0, 0.05, -0.5); kit.cut(gable, wood, [[-0.55, 0], [0.55, 0], [0.55, 0.7], [0, 1.08], [-0.55, 0.7]], 0.06)
    const roofs = [-1, 1].map((s) => { const g = kit.live(hella, s * 0.31, 0.91, 0); const r = kit.box(g, '#565b63', 0.8, 0.06, 1.2); r.rotation.z = -s * 0.6; r.position.y = 0.02; return g })
    const parts = [slab(1.16, 0.05, 1.06, 0, 0, 0, '#8d9299'), gable, slab(0.06, 0.7, 1, -0.52, 0.05, 0), slab(0.06, 0.7, 1, 0.52, 0.05, 0), front, ...roofs, slab(0.14, 0.45, 0.14, 0.22, 0.86, -0.2, '#a5563f')], homes = parts.map((g) => g.position.clone())
    const lorry = kit.live(hella); kit.box(lorry, '#2f6fb0', 0.36, 0.42, 0.46, 0.62, 0.14, 0); kit.box(lorry, '#bfe4f2', 0.1, 0.17, 0.4, 0.77, 0.36, 0); kit.box(lorry, '#33394a', 1.25, 0.07, 0.42, 0, 0.14, 0); for (const u of [-0.42, -0.12, 0.6]) for (const v of [-0.2, 0.2]) { const w = kit.disk(lorry, '#22202b', 0.1, 0.06, u, 0.1, v - 0.03, 0.1, 12); w.rotation.x = Math.PI / 2 }
    const pile = kit.live(lorry, -0.2, 0.21, 0); for (let i = 0; i < 4; i++) kit.box(pile, i % 2 ? '#565b63' : wood, 0.85, 0.1, 0.4 - i * 0.04, 0, i * 0.1, 0)
    const street = kit.live(hella, 0.2, 1.75, 0.35); kit.sign(street, 'TROMSØGATA', 0.3, 0, 0, 0, { bg: '#24304a', ink: '#ffffff', font: '700 84px system-ui, sans-serif' })
    const folk = [0, 1, 2].map((i) => kit.person(hella, 0, 0, 0, { coat: ['#e0442f', '#e9b23b', '#5b9a63'][i], hat: i === 2 ? '#c8372d' : undefined, size: i === 2 ? 1 : 1.3 }))
    kit.rod(folk[0].g, '#5a4636', [0.12, 0.2, 0.08], [0.2, 0.75, 0.55], 0.012)
    act('hella', hella, {
      seconds: 10.5,
      cues: [[0.4, () => sound.glide(70, 95, { dur: 1.4, type: 'sawtooth', vol: 0.09 })], ...parts.map((_, i): [number, () => void] => [2.35 + i * 0.42, () => { sound.note(48 + i * 2, { voice: 'wood', dur: 0.12, vol: 0.2 }); sparks.burst(over(hella, homes[i].x, homes[i].y + 0.1, homes[i].z), { n: 6, colors: ['#d9cdb4', '#ffffff'], up: 0.6, speed: 0.7, life: 0.5 }) }]), [6.2, () => sound.tune('67 71 74 79:2', { bpm: 300, voice: 'brass', vol: 0.08 })]],
      play(t) {
        const gone = t > 0 ? ramp(t, 0, 0.35) * (1 - ramp(t, 1.9, 2)) : 0
        parts.forEach((g, i) => { const a = 1.95 + i * 0.42, k = part(t, a, a + 0.4), here = t === 0 || k > 0 || t < 0.35; g.visible = here; g.scale.setScalar(Math.max(0.01, t > 0 && t < 0.35 ? 1 - gone : 1)); if (k > 0 && k < 1) { g.position.set(lerp(1.25, homes[i].x, k), lerp(0.4, homes[i].y, k) + 1.1 * hop(k, 0, 1), lerp(1.2, homes[i].z, k)); g.rotation.z = (1 - k) * (i % 2 ? 2 : -2) } else { g.position.copy(homes[i]); g.rotation.z = 0 } })
        seen(lorry, t > 0 ? hold(t, 0.2, 0.6, 6.4, 6.9) : 0); lorry.position.set(1.25, 0.02, 1.2 ); lorry.position.x = lerp(-1.4, 0.95, ramp(t, 0.4, 1.8)); lorry.position.z = 1.15; pile.scale.y = Math.max(0.01, 1 - part(t, 1.9, 5.2))
        seen(street, t > 0 ? pop(part(t, 6, 6.35)) * (1 - ramp(t, 9.8, 10.2)) : 0)
        folk.forEach((p, i) => { seen(p.g, t > 0 ? hold(t, 6.4 + i * 0.25, 6.7 + i * 0.25, 9.9, 10.3) : 0, i === 2 ? 1 : 1.3); const w = ramp(t, 6.7 + i * 0.25, 7.8 + i * 0.25); p.g.position.set(lerp(-0.25, -0.75 + i * 0.6, w), 0.02 + (i === 2 ? 0.14 * Math.abs(Math.sin(t * 7)) : 0), lerp(0.6, 1.05, w)); p.walk(t * 10, w > 0 && w < 1 ? 0.6 : 0); p.armL.rotation.z = -2.5 * hold(t, 8, 8.3, 9.5, 9.8) })
      },
      focus: 0.29, look: [0, 0.75, 0.3],
    })

    // ---------- the swimmers ----------
    // Everything here is told from the landing place, and `n` makes the sound a little narrower.
    const herd = kit.live(root, 0.6, 0, 7.6), n = (z: number) => 3.4 + (z - 3.4) * 0.8, from = new T.Vector3(5.1, 0.26, n(9.2)), rower = kit.live(herd)
    const skiff = kit.boat(rower, 0, 0, { color: '#8a6a4c', len: 1.2, cabin: '', y: 0.06 }); const oars = [-1, 1].map((s) => { const o = kit.live(skiff, 0, 0.2, s * 0.15); kit.rod(o, '#d9b98a', [0, 0, 0], [0, -0.1, s * 0.5], 0.018); return o })
    const herder = kit.person(skiff, -0.15, 0.06, 0, { coat: '#2f4a7a', hat: '#c8372d', size: 1.3, turn: Math.PI / 2 }); herder.armL.rotation.x = herder.armR.rotation.x = -1.1
    const lane = new T.CatmullRomCurve3([from, new T.Vector3(4.5, 0.2, n(8.4)), new T.Vector3(3.9, 0, n(7.2)), new T.Vector3(4.2, 0, n(5.8)), new T.Vector3(3.95, 0.05, n(4.4)), new T.Vector3(3.75, G, 3.4)])
    const cows = Array.from({ length: 5 }, (_, i) => reindeer(kit, herd, 0, 0, 0, { coat: ['#8a6549', '#a58562', '#75563f', '#b79c7c', '#8a6549'][i], size: 1.35 }))
    const calf = reindeer(kit, herd, 0, 0, 0, { coat: '#b98a62', size: 0.75 })
    const wait = (i: number): P3 => [5.05 + [0, 0.75, -0.55, 0.4, 1.2][i], 0.28, n(9.15) + [0, 0.15, 0.55, 0.75, 0.6][i]], arrive = (i: number): P3 => [3.1 + i * 0.5, G, 3.5 - 0.12 * (i % 2)]
    const boatAt = (k: number) => rower.position.set(lerp(3.9, 3.2, k) + 0.25 * Math.sin(k * 5), 0.02, lerp(n(8), 4.35, k))
    const spot3 = new T.Vector3()
    secret('swim', herd, {
      seconds: 10.5,
      cues: [[0.2, () => sound.tune('74 74 74', { bpm: 300, voice: 'bell', vol: 0.07 })], ...cows.map((_, i): [number, () => void] => [1.35 + i * 0.5, () => splash(over(herd, 4.4, 0.1, n(8.1)), 14, 1.5)]), ...[2.5, 3.5, 4.5, 5.5].map((s): [number, () => void] => [s, () => sound.hiss({ from: 700, to: 400, dur: 0.7, vol: 0.07 })]), [7.6, () => { sound.hiss({ from: 3000, to: 1500, dur: 0.4, vol: 0.1 }); for (let i = 0; i < 5; i++) { const a = arrive(i); sparks.burst(over(herd, a[0], 0.8, a[2]), { n: 10, colors: foam, up: 0.8, speed: 1.3 }) } }], [8.6, () => sound.tune('72 76 79 84:2', { bpm: 300, voice: 'glass' })]],
      play(t, dt) {
        const fade = 1 - ramp(t, 9.8, 10.15) + ramp(t, 10.2, 10.5), home = t > 10.17
        boatAt(home ? 0 : ramp(t, 0.6, 6)); rower.rotation.y = lerp(2.6, 1.6, ramp(t, 0.3, 1)); rower.scale.setScalar(Math.max(0.01, fade)); oars.forEach((o) => (o.rotation.y = 0.5 * Math.sin(t * 5) * hold(t, 0.5, 0.8, 5.8, 6.2)))
        cows.forEach((c, i) => {
          const k = part(t, 0.9 + i * 0.5, 5.6 + i * 0.42), a = wait(i), b = arrive(i)
          if (home || k <= 0) { c.position.set(...a); c.rotation.y = 0.9 + 0.35 * (i % 3); c.trot(0, 0); c.head.rotation.z = 0 }
          else {
            lane.getPoint(k, spot3); const s = 1 - ramp(k, 0, 0.12), e = ramp(k, 0.86, 1), wet = ramp(k, 0.1, 0.2) * (1 - ramp(k, 0.84, 0.93))
            c.position.set(lerp(lerp(spot3.x, a[0], s), b[0], e), lerp(lerp(spot3.y, a[1], s), b[1], e) - 0.36 * wet + 0.03 * Math.sin(t * 7 + i) * wet, lerp(lerp(spot3.z, a[2], s), b[2], e))
            const q = lane.getTangentAt(Math.min(1, k)); c.rotation.y = lerp(Math.atan2(-q.z, q.x), 1.9 - i * 0.3, e); c.trot(t * 14 + i, k < 1 ? 0.7 : 0); c.head.rotation.z = 0.3 * wet; c.rotation.x = 0.16 * boing(t, 7.5, 34, 2.5)
            if (dt && wet > 0.8 && dice(Math.floor(t * 25), i) > 0.6) sparks.burst(over(herd, c.position.x, 0.06, c.position.z + 0.2), { n: 2, colors: foam, up: 0.5, speed: 0.6, life: 0.5, gravity: 2.5 })
          }
          c.scale.setScalar(1.35 * Math.max(0.01, fade))
        })
        const born = t > 0 ? pop(part(t, 8.4, 8.8)) * (1 - ramp(t, 9.8, 10.1)) : 0; seen(calf, born, 0.95); calf.position.set(5.7, G + 0.16 * Math.abs(Math.sin(t * 8)) * hold(t, 8.8, 8.9, 9.7, 9.8), 3.22); calf.rotation.y = Math.PI - 0.5; calf.trot(t * 16, 0.5)
      },
      idle(t) { boatAt(0); rower.position.y = 0.02 + 0.02 * Math.sin(t * 1.6); cows.forEach((c, i) => (c.head.rotation.z = -0.7 * Math.max(0, Math.sin(t * 0.6 + i * 1.9)))) },
      focus: 0.27, look: [4.4, 0.3, 5], photo: 4.6,
    })

    // ---------- whales, herring and a boat that is late ----------
    // In Kaldfjorden, which runs north: the herring leave for the open sea, the boat comes from the village at its head.
    const sea = kit.live(root, 9.7, 0, -7.6); sea.rotation.y = -1.35
    const tails = [[-0.8, 0.1, 1.35], [0.45, -0.5, 1.1], [0.75, 0.75, 1.2]].map(([x, z, s], i) => { const g = kit.live(sea, x, 0, z); g.scale.setScalar(s); g.rotation.y = 1.45 - i * 0.25; fluke(kit, g, ['#26364a', '#33475c', '#2b3d52'][i]); return { g, x, z } })
    const shoals = [0, 1, 2].map((k) => { const g = kit.live(sea); for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + k, r = 0.5 + 0.32 * k + 0.16 * dice(i, k); const f = kit.ball(g, i % 3 ? '#dff1f6' : '#9cc6d8', 0.11, Math.cos(a) * r, 0.05 + 0.05 * dice(k, i), Math.sin(a) * r, 0.04, 0.035); f.rotation.y = -a - Math.PI / 2 } return g })
    const tour = kit.boat(sea, 0, 0, { color: '#ffffff', len: 2.1, cabin: '#e0442f', y: 0.08, turn: Math.PI }), crowd = [0, 1, 2].map((i) => { const p = kit.person(tour, 0.12 + i * 0.27, 0.27, i === 1 ? -0.09 : 0.09, { coat: ['#e9b23b', '#5b9a63', '#2f8fd0'][i], hat: ['#c8372d', '#ffffff', '#24304a'][i], size: 1.2 }); kit.box(p.g, '#22202b', 0.1, 0.07, 0.07, 0, 0.39, 0.16); return p })
    const straggler = kit.live(sea); kit.ball(straggler, '#dff1f6', 0.19, 0, 0, 0, 0.075, 0.06); kit.cone(straggler, '#9cc6d8', 0.08, 0.12, -0.24, 0, 0, 5).rotation.z = -Math.PI / 2; for (const s of [-1, 1]) kit.ball(straggler, '#22202b', 0.018, 0.12, 0.02, s * 0.05)
    const blow = (x: number, z: number) => { sound.hiss({ from: 900, to: 2200, dur: 0.6, vol: 0.13 }); sparks.burst(over(sea, x, 0.2, z), { n: 26, colors: ['#ffffff', '#e4f6f8'], up: 2.6, speed: 0.4, gravity: 3 }) }
    const rise = (i: number, k: number) => { tails[i].g.position.y = lerp(-1.75, 0.02, k); tails[i].g.visible = k > 0.01 }
    secret('whales', sea, {
      seconds: 10.5,
      cues: [[0.3, () => sound.glide(180, 320, { dur: 1.2, vol: 0.12 })], [0.5, () => blow(-0.8, 0.3)], [1.1, () => blow(0.5, -0.3)], [1.7, () => blow(0.75, 0.9)], [3.5, () => { sound.hiss({ from: 1200, to: 250, dur: 0.8, vol: 0.18 }); sparks.burst(over(sea, 0, 0.1, 0.1), { n: 50, colors: foam, up: 2, speed: 1.8, spread: 0.6 }) }], [4.4, () => sound.glide(80, 110, { dur: 1.6, type: 'sawtooth', vol: 0.07 })], [6.4, () => sound.tune('72 76 79', { bpm: 300, voice: 'brass', vol: 0.08 })], [7.6, () => splash(over(sea, 0.3, 0.1, 1), 10, 1)], [8, () => sound.tune('60 59 58 57:2', { bpm: 220, voice: 'brass', vol: 0.07 })], [8.6, () => blow(-3.1, 0.3)]],
      play(t) {
        const leave = ramp(t, 3.2, 4.6)
        tails.forEach(({ g, x, z }, i) => { const last = i === 0 && t > 8.4 && t < 10.2; g.position.x = last ? -3.1 : x; g.position.z = last ? 0.2 : z; rise(i, t === 0 ? 0 : last ? hold(t, 8.5, 9, 9.7, 10.1) : hold(t, 0.4 + i * 0.6, 1.2 + i * 0.6, 3.1 + i * 0.12, 3.8 + i * 0.12)); g.rotation.z = last ? 0.3 * Math.sin(t * 7) : 0.12 * Math.sin(t * 2.5 + i); if (t === 0) { g.position.x = x; g.position.z = z; g.rotation.z = 0 } })
        shoals.forEach((g, i) => { g.rotation.y = t * (1.6 - i * 0.4); g.position.set(-5 * leave * (1 + 0.1 * i), 0.1 * Math.abs(Math.sin(t * 5 + i)) * hold(t, 0.3, 0.8, 4.2, 4.6), 0.7 * leave); g.visible = t < 4.6 || t > 10.2 || t === 0; if (t > 10.2) g.position.set(0, 0, 0) })
        const come = ramp(t, 4.2, 6.2)
        tour.visible = t > 4.2 && t < 10.3; tour.position.set(lerp(3.4, 0.25, come), 0.08 + 0.03 * Math.sin(t * 3), 0.2); tour.rotation.set(0.04 * Math.sin(t * 2.2), Math.PI, 0); tour.scale.setScalar(Math.max(0.01, hold(t, 4.2, 4.7, 9.6, 10.25)))
        crowd.forEach((p, i) => { p.g.rotation.y = Math.PI + 0.9 * Math.sin(t * 2.6 + i * 2) * hold(t, 6.3, 6.6, 8.4, 8.6); p.armL.rotation.x = p.armR.rotation.x = -1.5 * (1 - ramp(t, 7.9, 8.2)); p.head.rotation.x = 0.55 * hold(t, 8, 8.3, 9.4, 9.8) })
        const j = part(t, 7, 7.7); straggler.visible = t > 7 && t < 7.7; straggler.position.set(lerp(-0.6, 0.6, j), -0.1 + 1.25 * hop(j, 0, 1), 0.95); straggler.rotation.z = lerp(1.1, -1.1, j)
      },
      idle(t) { shoals.forEach((g, i) => { g.rotation.y = t * (0.5 - i * 0.12); g.position.set(0, 0.03 * Math.sin(t * 2 + i), 0); g.visible = true }); const p = (t * 0.11) % 1; tails.forEach(({ g, x, z }, i) => { g.position.x = x; g.position.z = z; g.rotation.z = 0.08 * Math.sin(t + i); rise(i, i ? 0 : 0.82 + 0.18 * Math.cos(p * TAU)) }) },
      focus: 0.3, look: [-0.5, 0.5, 0.2], photo: 2.6,
    })

    // ---------- Ersfjordbotn: a short cut between two fjords ----------
    const neck = kit.live(root, 6.9, 0, -1.9), kayak = kit.live(neck); kit.ball(kayak, '#ff8a2a', 0.72, 0, 0.06, 0, 0.1, 0.15); kit.ball(kayak, '#2b2430', 0.16, -0.03, 0.135, 0, 0.045, 0.1)
    const paddler = kit.person(neck, 0, 0, 0, { coat: '#ffd24a', hat: '#2f6fb0', size: 1.6 }), blade = kit.live(neck); kit.rod(blade, '#f6efe0', [0, 0, -0.42], [0, 0, 0.42], 0.013); for (const s of [-1, 1]) kit.ball(blade, '#e0442f', 0.09, 0, 0, s * 0.45, 0.045, 0.1)
    const shortcut = kit.live(neck, 0.7, 1.85, 0.1); kit.sign(shortcut, 'SHORT CUT', 0.34, 0, 0, 0, { bg: '#ffd24a', font: '800 84px system-ui, sans-serif' })
    const watching = [0, 1].map((i) => kit.person(neck, 0.75 + i * 0.6, G, 0.8 - i * 0.15, { coat: i ? '#5b9a63' : '#c8443a', hair: i ? '#e0b04a' : '#d9d9d9', size: i ? 1.1 : 1.45, turn: 0.2 }))
    const trip = new T.CatmullRomCurve3([[-4.6, -0.5], [-2.9, 0], [-1.6, 0.05], [-0.65, 0.1], [0, 0.2], [0.8, 0.05], [1.45, -0.3], [1.75, -1.05], [2, -1.75], [2.5, -2.9], [2.75, -4]].map(([x, z]) => new T.Vector3(x, 0, z)))
    const LAND = 0.375, SEA = 0.69 // the parts of the trip where it stops being water, and starts again
    const beached = () => { kayak.position.set(-0.1, G, 0.95); kayak.rotation.set(0, 0.35, 0); kayak.visible = true; kayak.scale.setScalar(1); for (const g of [paddler.g, blade]) { g.visible = false; g.scale.setScalar(0.01); g.position.set(0, 0, 0); g.rotation.set(0, 0, 0) } paddler.walk(0, 0); paddler.armL.rotation.x = paddler.armR.rotation.x = 0; watching.forEach((p) => { p.g.position.y = G; p.head.rotation.y = 0; p.armL.rotation.z = 0 }) }
    act('ersfjord', neck, {
      seconds: 11,
      cues: [...[0.4, 1.1, 1.8, 2.5].map((s): [number, () => void] => [s, () => sound.hiss({ from: 900, to: 400, dur: 0.35, vol: 0.09 })]), [3.5, () => { splash(over(neck, -0.7, 0.1, 0.1), 16, 1.2) }], [4.2, () => sound.tune('60 64 67 64 60 64 67 72', { bpm: 330, voice: 'wood' })], [7.4, () => splash(over(neck, 1.95, 0.1, -1.7), 26, 1.9)], [8.2, () => sound.tune('67 72 76:2', { bpm: 280, voice: 'glass' })], ...[8.3, 9, 9.7].map((s): [number, () => void] => [s, () => sound.hiss({ from: 900, to: 400, dur: 0.35, vol: 0.09 })])],
      play(t) {
        if (t === 0) { beached(); seen(shortcut, 0); return }
        const here = hold(t, 0, 0.35, 10.2, 10.6), k = t < 3.4 ? lerp(0, LAND, part(t, 0, 3.4)) : t < 7.4 ? lerp(LAND, SEA, part(t, 4.2, 7.2)) : lerp(SEA, 1, part(t, 7.5, 10.6)), a = trip.getPointAt(k), d = trip.getTangentAt(k), way = Math.atan2(-d.z, d.x)
        const lift = hold(t, 3.6, 4.2, 6.9, 7.4), wet = t < 3.5 || t > 7.2, y = lerp(0, G, hold(t, 3.3, 3.6, 7, 7.35))
        if (t > 10.65) { beached(); seen(kayak, part(t, 10.65, 10.95)) } else { seen(kayak, here); kayak.position.set(a.x, y + (wet ? 0.02 * Math.sin(t * 5) : 0) + 0.98 * lift, a.z); kayak.rotation.set(wet ? 0.12 * Math.sin(t * 4.5) : 0, way, 0.05 * lift * Math.sin(t * 11)) }
        seen(paddler.g, here, 1.6); paddler.g.position.set(a.x, y - 0.3 * (1 - ramp(lift, 0, 0.5)), a.z); paddler.g.rotation.y = way + Math.PI / 2; paddler.walk(t * 11, lift > 0.9 ? 0.6 : 0)
        const dip = Math.sin(t * 4.5) * (1 - lift); paddler.armL.rotation.x = -1.25 - 1.75 * lift - 0.4 * dip; paddler.armR.rotation.x = -1.25 - 1.75 * lift + 0.4 * dip
        seen(blade, here * (1 - lift)); blade.position.set(a.x + 0.22 * d.x, y + 0.34, a.z + 0.22 * d.z); blade.rotation.set(0.55 * dip, way, 0)
        seen(shortcut, pop(part(t, 4.3, 4.7)) * (1 - ramp(t, 7.2, 7.6)))
        watching.forEach((p, i) => { p.head.rotation.y = lerp(-0.9, 0.9, ramp(t, 3.4, 7.4)) * (1 - ramp(t, 9.8, 10.4)); p.armL.rotation.z = -2.5 * hold(t, 7.6 + i * 0.2, 7.9 + i * 0.2, 9.3, 9.7) * (0.9 + 0.1 * Math.sin(t * 12)); p.g.position.y = G + (i ? 0.12 * Math.abs(Math.sin(t * 8)) * hold(t, 7.6, 7.8, 9.2, 9.5) : 0) })
      },
      focus: 0.2, look: [0.3, 0.5, -0.4], photo: 5.6,
    })

    // ---------- the wind farm that waits for reindeer ----------
    const farm = kit.live(root), steel = '#f4f7f8'
    const rotors = ([[-7.3, 11.1, 2.1], [-4, 11.5, 2.1], [-5.7, 9.9, 2.4], [-9.3, 11.5, 2.1], [-2.2, 10.2, 2.1]] as const).map(([x, z, h], i) => {
      const y = up(x, z) - 0.06, g = kit.group(farm, x, y, z); g.rotation.y = 0.12 * (i - 2)
      kit.disk(g, steel, 0.1, h, 0, 0, 0, 0.055, 12); kit.box(g, steel, 0.15, 0.15, 0.36, 0, h - 0.06, 0.04)
      const w = kit.live(g, 0, h + 0.015, 0.25); w.rotation.z = i * 0.7; kit.ball(w, '#e3e8ea', 0.08)
      for (let b = 0; b < 3; b++) { const q = kit.group(w); q.rotation.z = (b * TAU) / 3; kit.cut(q, steel, [[-0.04, 0], [0.04, 0], [0.085, 0.25], [0.015, 1.15], [-0.02, 1.15]], 0.025) }
      return w
    })
    let wind = 1, last = 0 // only the two by the track ever stop
    every((t) => { const dt = Math.min(0.1, Math.max(0, t - last)); last = t; rotors.forEach((w, i) => (w.rotation.z -= dt * (i < 2 ? wind : 1) * (1.5 + 0.14 * i))) })
    const guard = kit.person(farm, -4.75, up(-4.75, 12.55), 12.55, { coat: '#ff9a2a', trousers: '#24304a', hat: '#ffffff', size: 1.3, turn: 0.5 }), cabinet = kit.live(farm, -5.15, up(-5.15, 12.6), 12.6), lever = kit.live(cabinet, 0, 0.42, 0.12)
    kit.box(cabinet, '#8d9aa3', 0.32, 0.55, 0.2); kit.rod(lever, '#33394a', [0, 0, 0], [0, 0.24, 0.05], 0.02); kit.ball(lever, '#e0442f', 0.06, 0, 0.26, 0.05)
    const walkers = Array.from({ length: 5 }, (_, i) => reindeer(kit, farm, 0, 0, 0, { coat: ['#a58562', '#75563f', '#b79c7c', '#8a6549', '#b98a62'][i], size: i === 4 ? 0.75 : 1.2 })), keeper = kit.person(farm, 0, 0, 0, { coat: '#2f4a7a', hat: '#c8372d', size: 1.3 })
    const track = (x: number) => 13.55 - 0.05 * (x + 5) ** 2 * 0.5, still = kit.live(farm, -5.6, 3.1, 12.6); kit.sign(still, 'AFTER YOU', 0.36, 0, 0, 0, { bg: '#fff6df', font: '800 84px system-ui, sans-serif' })
    act('turbines', farm, {
      seconds: 11,
      cues: [...[0.2, 0.9, 1.6].map((s): [number, () => void] => [s, () => sound.hiss({ from: 500, to: 900, dur: 0.5, vol: 0.08 })]), [1.9, () => sound.note(43, { voice: 'wood', dur: 0.15, vol: 0.3 })], [2, () => sound.glide(260, 60, { dur: 1.6, type: 'triangle', vol: 0.12 })], ...Array.from({ length: 12 }, (_, i): [number, () => void] => [3 + i * 0.4, () => sound.note(i % 3 ? 62 : 74, { voice: i % 3 ? 'wood' : 'bell', dur: 0.1, vol: 0.06 })]), [8.6, () => sound.note(43, { voice: 'wood', dur: 0.15, vol: 0.3 })], [8.7, () => sound.glide(60, 260, { dur: 1.6, type: 'triangle', vol: 0.12 })]],
      play(t) {
        wind = t > 0 ? 1 - hold(t, 1.9, 3.3, 8.7, 10.3) : 1
        lever.rotation.x = 1.5 * hold(t, 1.7, 1.95, 8.4, 8.65)
        const pull = hold(t, 1.4, 1.7, 1.95, 2.3) + hold(t, 8.1, 8.4, 8.65, 9); guard.g.rotation.y = 0.5 - 1.3 * pull; guard.armR.rotation.x = -1.7 * pull; guard.armL.rotation.x = -1.4 * hold(t, 5.6, 5.9, 6.7, 7); guard.head.rotation.x = 0.5 * hold(t, 5.6, 5.9, 6.7, 7) // looks at the time
        // They take their time. The calf takes more.
        const go = (g: T.Object3D, k: number, size: number) => { const x = lerp(-0.6, -9.1, k), z = track(x); g.visible = k > 0 && k < 1; g.position.set(x, up(x, z), z); g.scale.setScalar(Math.max(0.01, size * hold(k, 0, 0.06, 0.94, 1))) }
        walkers.forEach((c, i) => { const slow = i === 2 ? hold(t, 5, 5.05, 6, 6.05) : 0, k = i === 4 ? part(t, 5.2, 8.7) : part(t - (i === 2 ? ramp(t, 5, 6) * 0.6 : 0), 1.6 + i * 0.6, 6.9 + i * 0.5); go(c, k, i === 4 ? 0.75 : 1.2); c.rotation.y = Math.PI; c.trot(t * (i === 4 ? 17 : 10) + i, slow ? 0 : 0.5); c.head.rotation.z = 0.5 * slow })
        const k = part(t, 3.8, 8.9); go(keeper.g, k, 1.3); keeper.g.rotation.y = -Math.PI / 2; keeper.walk(t * 9, 0.5); keeper.armR.rotation.z = 2.5 * hold(t, 5.9, 6.2, 7, 7.3)
        seen(still, t > 0 ? pop(part(t, 3.2, 3.6)) * (1 - ramp(t, 7.9, 8.3)) : 0)
      },
      focus: 0.27, look: [-5.3, 1.2, 10.8], photo: 5.6,
    })

    // ---------- the wreck, and what became of it ----------
    const bay = kit.live(root, 4.15, 0, 4.3) // south of Håkøya, where she turned over
    const yard = kit.live(bay, 8.75, 0, 1.75), rust = '#8a5238', hull = kit.group(yard, 0.35, 0, 0.55)
    hull.rotation.y = 0.35
    kit.ball(hull, '#6f4632', 1.25, 0, -0.06, 0, 0.42, 0.42)
    for (let i = 0; i < 6; i++) { const x = -0.9 + i * 0.34; kit.tube(hull, rust, [[x, 0, -0.42], [x, 0.36, -0.3], [x, 0.44, 0], [x, 0.36, 0.3], [x, 0, 0.42]], 0.035) } kit.box(hull, rust, 0.6, 0.06, 0.5, 0.05, 0.36, 0).rotation.x = 0.1
    const hole = kit.live(bay, 5.6, G + 0.045, 0.3); kit.disk(hole, '#3a332f', 0.19, 0.012, 0, 0, 0); for (const s of [-1, 1]) { kit.box(hole, '#ffffff', 0.04, 0.2, 0.04, s * 0.3, 0, 0.2); kit.box(hole, '#e0442f', 0.04, 0.08, 0.045, s * 0.3, 0.07, 0.2) }
    const barge = kit.live(yard, -0.3, 0.04, -0.55); kit.box(barge, '#56606b', 1.3, 0.16, 0.65, 0, -0.02, 0); kit.box(barge, '#e9b23b', 0.34, 0.36, 0.34, 0.38, 0.14, 0); kit.box(barge, kit.window, 0.35, 0.12, 0.35, 0.38, 0.32, 0)
    const jib = kit.live(barge, 0.1, 0.4, 0); kit.rod(jib, '#e9b23b', [0, 0, 0], [1.1, 0.95, 0], 0.045); kit.rod(jib, '#e9b23b', [0.12, 0, 0], [1.1, 0.95, 0], 0.025); kit.rod(jib, '#33394a', [1.1, 0.95, 0], [1.1, 0.45, 0], 0.012)
    const plate = kit.live(bay); kit.box(plate, '#9a5c3e', 0.52, 0.05, 0.55); kit.box(plate, '#7d4a33', 0.4, 0.055, 0.08)
    const welder = kit.person(yard, 0.1, 0.36, 0.55, { coat: '#3f6fa0', hat: '#e9b23b', size: 1.15 }), taxi = kit.car(bay, '#2f8fd0'); taxi.scale.setScalar(1.25)
    const rest: P3 = [9.05, 0.42, 2.25], hook = new T.Vector3(), done = new T.Vector3(5.6, G + 0.06, 0.3)
    sight('wreck', yard, 0.75)
    act('wreck', yard, {
      seconds: 11, solo: true, // people died here
      cues: [...[0.6, 1, 1.4, 1.8].map((s): [number, () => void] => [s, () => { sound.hiss({ from: 4500, to: 2500, dur: 0.3, vol: 0.08 }); sparks.burst(over(yard, 0.3, 0.5, 0.75), { n: 14, colors: ['#ffd76a', '#fff6dd', '#ff9a4a'], up: 1.6, speed: 0.9, life: 0.6, size: 0.035 }) }]), [2.3, () => sound.glide(120, 210, { dur: 1.2, type: 'sawtooth', vol: 0.06 })], [6.2, () => { sound.note(36, { voice: 'bell', dur: 1.2, vol: 0.25 }); sparks.burst(over(bay, done.x, done.y, done.z), { n: 16, colors: ['#cbbfa6', '#ffffff'], up: 0.7, speed: 1 }) }], [8.05, () => sound.note(43, { voice: 'bell', dur: 0.5, vol: 0.2 })], [8.25, () => sound.note(40, { voice: 'bell', dur: 0.6, vol: 0.2 })], [9.1, () => sound.tune('76 76', { bpm: 400, voice: 'brass', vol: 0.05 })]],
      play(t) {
        const on = t > 0
        seen(welder.g, on ? hold(t, 0.1, 0.4, 10.2, 10.6) : 0, 1.15); welder.armR.rotation.x = welder.armL.rotation.x = -1.2 * hold(t, 0.3, 0.5, 2, 2.3); welder.armL.rotation.z = -2.5 * hold(t, 2.6, 2.9, 3.8, 4.2); welder.head.rotation.x = 0.4 * hold(t, 0.3, 0.5, 2, 2.3)
        // Crane over the wreck, then over the road.
        const swing = ramp(t, 3.3, 5.1) * (1 - ramp(t, 9.4, 10.6)), sail = swing
        barge.position.set(lerp(-0.3, -1.15, sail), 0.04 + 0.015 * Math.sin(t * 3), lerp(-0.55, -0.9, sail)); jib.rotation.y = lerp(-1.05, Math.PI + 0.35, swing)
        barge.updateMatrixWorld(true); bay.worldToLocal(jib.localToWorld(hook.set(1.1, 0.4, 0)))
        const grab = ramp(t, 2.1, 2.9), drop = ramp(t, 5.4, 6.2)
        plate.visible = !on || t < 10.7
        if (!on || t >= 10.7) plate.position.set(...rest)
        else { plate.position.set(...rest).lerp(hook, grab).lerp(done, drop); plate.rotation.y = 0.3 * Math.sin(t * 3) * grab * (1 - drop) }
        if (!on) plate.rotation.y = 0
        const k = part(t, 7.2, 9.2); taxi.visible = on && k > 0 && k < 1; taxi.position.set(5.6, G + 0.06 + 0.08 * hop(t, 8.05, 8.35), lerp(-1.6, 1.8, k)); taxi.rotation.y = -Math.PI / 2; taxi.rotation.z = 0.25 * boing(t, 8.05, 16, 5)
      },
      focus: 0.29, look: [-1.4, 0.4, -0.6],
    })
    kit.box(root, '#8d9299', 0.3, 0.42, 0.12, 14, G, 3.75); kit.box(root, '#6f4632', 0.18, 0.16, 0.02, 14, G + 0.15, 3.815) // the memorial

    // ---------- the hole in the meadow ----------
    const pit = kit.live(root, 13.2, G, 2.3); pit.scale.setScalar(0.98)
    kit.lathe(pit, '#97b562', [[1.15, 0], [0.98, 0.16], [0.82, 0.24], [0.68, 0.22], [0.5, 0.07], [0, 0.03]], 0, 0, 0, 26); kit.disk(pit, '#7c9a50', 0.5, 0.02, 0, 0.05, 0)
    const flowers = Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * TAU, r = 0.86 + 0.13 * dice(i, 2), g = kit.live(pit, Math.cos(a) * r, 0.19, Math.sin(a) * r); kit.rod(g, '#5f8a46', [0, 0, 0], [0, 0.16, 0], 0.014); kit.ball(g, ['#ffd24a', '#ffffff', '#e58ab5', '#8a7ad0'][i % 4], 0.075, 0, 0.18, 0, 0.045); return g })
    const sheep = [0, 1, 2].map((i) => { const g = kit.live(pit), h = kit.live(g, 0.2, 0.3, 0); kit.ball(g, i === 2 ? '#5a4a44' : '#fbf7ec', 0.2, 0, 0.26, 0, 0.15, 0.15); for (const x of [-0.1, 0.1]) for (const z of [-0.07, 0.07]) kit.box(g, '#3a332f', 0.035, 0.14, 0.035, x, 0, z); kit.ball(h, '#3a332f', 0.085, 0.03, 0.03, 0, 0.075, 0.06); for (const s of [-1, 1]) kit.ball(h, '#3a332f', 0.045, 0, 0.07, s * 0.08, 0.018, 0.035); return { g, h } })
    const graze: P3[] = [[-0.25, 0.05, 0.12], [0.28, 0.05, 0.2], [0.02, 0.05, -0.28]], wander: P3[] = [[-1.25, 0, 0.75], [1.05, 0, 1.05], [0.15, 0, 1.5]]
    secret('crater', pit, {
      seconds: 9, solo: true, // no bombs at a party
      cues: [...flowers.map((_, i): [number, () => void] => [0.4 + i * 0.13, () => sound.note(67 + [0, 2, 4, 7, 9, 12, 14, 16][i % 8], { voice: 'glass', dur: 0.3, vol: 0.06 })]), [3.2, () => sound.glide(520, 440, { dur: 0.45, type: 'sawtooth', vol: 0.05 })], [5.6, () => sound.glide(430, 380, { dur: 0.5, type: 'sawtooth', vol: 0.05 })], [6.1, () => sound.glide(620, 520, { dur: 0.4, type: 'sawtooth', vol: 0.05 })]],
      play(t) {
        flowers.forEach((g, i) => { const s = t === 0 ? (i % 4 === 0 ? 0.8 : 0) : Math.max(i % 4 === 0 ? 0.8 : 0, 1.5 * pop(part(t, 0.4 + i * 0.13, 0.8 + i * 0.13)) * (1 - ramp(t, 8.3, 8.8))); g.visible = s > 0.02; g.scale.setScalar(Math.max(0.01, s)); g.rotation.z = t > 0 ? 0.15 * Math.sin(t * 2 + i) * hold(t, 1, 2, 8, 8.8) : 0 })
        sheep.forEach(({ g, h }, i) => {
          const k = t > 0 ? ramp(t, 1.6 + i * 0.5, 3.6 + i * 0.5) * (1 - ramp(t, 8.3, 8.35)) : 0, a = wander[i], b = graze[i], fade = 1 - hold(t, 8.05, 8.3, 8.4, 8.75)
          g.position.set(lerp(a[0], b[0], k), 0.27 * hop(k, 0.15, 0.95) + lerp(a[1], b[1], k) + (k > 0 && k < 1 ? 0.05 * Math.abs(Math.sin(t * 9 + i)) : 0), lerp(a[2], b[2], k))
          const going = Math.atan2(-(b[2] - a[2]), b[0] - a[0]); g.rotation.y = t === 0 ? 0.4 + i * 1.7 : lerp(going, [-2.2, -1, -1.6][i], ramp(t, 4.4 + i * 0.3, 4.9 + i * 0.3)); g.scale.setScalar(1.3 * Math.max(0.01, fade))
          h.rotation.z = t === 0 ? -0.8 : -0.9 * hold(t, 4.2, 4.6, 5.3 + i * 0.3, 5.6 + i * 0.3) * (0.8 + 0.2 * Math.sin(t * 9 + i)); h.position.y = 0.3 + 0.07 * hold(t, 5.4 + i * 0.3, 5.7 + i * 0.3, 7.6, 8)
        })
      },
      idle: (t) => sheep.forEach(({ h }, i) => (h.rotation.z = -0.8 + 0.25 * Math.sin(t * 2.2 + i * 2) * Math.max(0, Math.sin(t * 0.5 + i)))),
      focus: 0.23, look: [0, 0.3, 0.1], photo: 6,
    })

    // ---------- life in general ----------
    const gulls = [0, 1, 2].map((i) => kit.gull(root, 0, 0, 0, 1.2 - i * 0.12))
    const mist = kit.cloud(root, 0.4, 5.4, -10, 1.1), mist2 = kit.cloud(root, 14, 5.4, -11, 1)
    // The bus to Sommarøy, and a car to Ersfjordbotn.
    const bus = vehicles.bus(kit, kit.live(root), 'svipper', { len: 0.74, h: 0.26, w: 0.24, y: 0.06 })
    const cars: [T.Object3D, T.CatmullRomCurve3, number, number, number][] = [[bus, loop, 46, 0.35, 0.94], [kit.car(root, '#e0442f'), west, 21, 0.1, 0.74]]
    every((t) => {
      for (const [g, way, s, off, end] of cars) {
        // There and back again, with a rest at each end.
        const k = (t / s + off) % 2, u = part(k < 1 ? k : 2 - k, 0, 1) * (end - 0.06) + 0.06, a = way.getPointAt(u), d = way.getTangentAt(u), f = k < 1 ? 1 : -1, x = a.x - d.z * 0.07 * f, z = a.z + d.x * 0.07 * f
        g.position.set(x, up(x, z) + 0.055, z); g.rotation.y = Math.atan2(-d.z * f, d.x * f)
      }
      gulls.forEach((g, i) => { const a = t * 0.28 + i * 2.1, r = 2.6 + i; g.visible = night() < 0.5; g.position.set(-13 + Math.cos(a) * r, 3.3 + 0.4 * i + 0.2 * Math.sin(t + i), 4 + Math.sin(a) * r * 0.6); g.rotation.y = -a - Math.PI / 2; g.flap(Math.sin(t * 0.7 + i) > 0 ? t * 9 + i : 0.4) })
      mist.position.x = 0.4 + 1.2 * Math.sin(t * 0.07); mist2.position.x = 14 + Math.sin(t * 0.06 + 2)
    })
  },
})
