import * as T from 'three'
import { defineScene } from '@/core/types'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { map } from '@/engine/geo'
import * as vehicles from '@/locations/norway/vehicles'
import place from './location'

// Seen from the city centre, across the river, so west is towards the camera and north is to the LEFT (see `north`).
// Everything stands where OpenStreetMap has it, on this scale; only the river is about twice as wide as it should be.
type Spot = [lat: number, lon: number]
const plan = map({ center: [63.4306, 10.4068], perKm: 29 })
/** Real place to scene: x runs south, z runs west. */
const at = (lat: number, lon: number): [number, number] => { const [e, s] = plan(lat, lon); return [s, 1.8 - e] }
const trace = (points: Spot[]) => points.map((p) => at(...p))

export default defineScene(place, {
  north: -90,
  view: { yaw: -9, pitch: 35, distance: 40, target: [0.1, 0, 0], portrait: { yaw: -9, pitch: 47, distance: 37, target: [0.6, 3, 1.5] } },
  outside: { next: { midtbyen: [200, 345], gloshaugen: [150, 200] } },
  sky: { day: ['#6fb4dc', '#f6e6cd'] },
  air: ['river', 'birds', 'gulls', 'church'],
  nearby: { jack: 'crowd', skyds: 'coffee', bike: 'coins', alarm: 'bell', dock: 'glass', church: 'organ', fort: 'cannon', brygger: 'gulls', linie: 'coins' },
  build({ kit, root, sound, sparks, secret, act, every }) {
    const R = 16.2, G = 0.5, v3 = (x: number, y: number, z: number) => new T.Vector3(x, y, z)
    const cue = (at: number, run: () => void): [number, () => void] => [at, run]
    const knock = (n = 45, vol = 0.25) => () => sound.note(n, { voice: 'wood', dur: 0.12, vol })
    const splash = (x: number, z: number, n = 30) => () => { sound.hiss({ from: 1800, to: 400, dur: 0.5, vol: 0.2 }); sparks.burst([x, 0.1, z], { n, colors: ['#ffffff', '#a9ddec', '#d6f1f6'], up: 2.4 }) }
    /** The same, at a spot inside a turned group. */
    const wet = (o: () => T.Object3D, x: number, z: number, n = 30) => () => { const p = o().localToWorld(v3(x, 0, z)); splash(p.x, p.z, n)() }
    /** A piece of the scene with its own drawing: x along the street or river, z towards the water. */
    const frame = (x: number, z: number, turn: number) => { const g = kit.group(root, x, 0, z); g.rotation.y = turn; return g }

    // ---------- river, banks and hills ----------
    kit.island(root, { r: R, top: kit.water('#2c6f86', '#8cc9c9') })
    // The river runs dead straight from the old bridge to Bakke bridge, a little east of north. On this drawing the east bank
    // lies at z = 3.35 and the city quay at z = 7.3; x grows upstream, towards the old bridge.
    const river = frame(1.375, 2.195, -0.423), onRiver = (x: number, z: number): [number, number] => [1.375 + 0.912 * x - 0.41 * z, 2.195 + 0.41 * x + 0.912 * z]
    const arc = (a: number, b: number): [number, number][] => Array.from({ length: 41 }, (_, i) => { const k = lerp(a, b, i / 40); return [(R + 0.03) * Math.cos(k), (R + 0.03) * Math.sin(k)] })
    const bankEast: [number, number][] = [...trace([[63.4261, 10.40289], [63.42675, 10.40272], [63.42704, 10.4024], [63.42755, 10.4022], [63.4281, 10.40226]]), onRiver(6.9, 3.35), onRiver(-6.6, 3.35), ...trace([[63.4333, 10.40716], [63.434, 10.4077], [63.4345, 10.4082]]), [-11.1, -2.4], ...[[1.2, 1.41], [1.2, -1.35], [-1.2, -1.35], [-1.2, 1.41]].map(([x, z]): [number, number] => [-12.16 + 0.802 * x - 0.597 * z, -5.73 + 0.597 * x + 0.802 * z])] // the river, the basin, and the dry dock at the end of it
    const bankWest: [number, number][] = [[-15.5, 4], [-10.6, 5], onRiver(-6.6, 7.3), onRiver(7.4, 7.3), [7.5, 13.1]]
    const edge = (line: [number, number][], off: number) => { const c = new T.CatmullRomCurve3(line.map(([x, z]) => v3(x, 0, z)), false, 'catmullrom', 0.01).getSpacedPoints(180); return c.map((p, i) => { const d = c[Math.min(180, i + 1)].clone().sub(c[Math.max(0, i - 1)]).normalize(); return [p.x - d.z * off, p.z + d.x * off] as [number, number] }) }
    kit.area(root, '#96bb6e', [...bankEast, ...arc(-2.76, 0.48)], { y: -0.1, h: G + 0.1, soft: false })
    kit.area(root, '#a39788', [...edge(bankEast, -0.025), ...edge(bankEast, 0.12).reverse()], { y: -0.1, h: G + 0.13, soft: false })
    kit.area(root, '#c3bfa4', [...bankWest, ...arc(1.05, 2.9)], { y: -0.1, h: G + 0.1, soft: false })
    kit.area(root, '#a39788', [...edge(bankWest, -0.025), ...edge(bankWest, 0.12).reverse()], { y: -0.1, h: G + 0.13, soft: false })
    const land = kit.group(root, 0, G, 0), grass = ['#93b96b', '#86ae60', '#79a356', '#7fa85c'], [FX, FZ] = at(63.42689, 10.41056)
    const heights = [
      kit.hill(land, FX, FZ - 0.2, 7.2, 2.9, { rim: R - 0.05, colors: grass, rough: 0.04, seed: 3 }), // the fortress hill
      kit.hill(land, 7.5, 0, 6, 1.7, { rim: R - 0.05, colors: grass, rough: 0.04, seed: 5 }), // what the bicycle lift climbs
      kit.hill(land, -1.6, -6.6, 5.4, 0.8, { rim: R - 0.05, colors: ['#93b96b', '#8cb466'], rough: 0.04, seed: 2 }), // Møllenberg
      kit.hill(land, 3.2, -13, 6, 1.5, { rim: R - 0.05, colors: grass, rough: 0.04, seed: 8 }), // Rosenborg, a step higher again
    ]
    const Y = (x: number, z: number) => G + Math.max(...heights.map((h) => h(x, z)))

    const paved: [number, number, number][] = []
    /** A strip of cobbles that follows the ground. */
    const lane = (points: [number, number][], width: number, color = '#bcb0a2') => {
      const curve = new T.CatmullRomCurve3(points.map(([x, z]) => v3(x, 0, z))), n = points.length * 10, pos: number[] = [], col: number[] = []
      const c = new T.Color(), edge = (i: number, s: number) => { const p = curve.getPointAt(i / n), d = curve.getTangentAt(i / n), x = p.x - (s * d.z * width) / 2, z = p.z + (s * d.x * width) / 2; return [x, Y(x, z) + 0.05, z] }
      for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) {
        const s0 = -1 + k / 2, s1 = s0 + 0.5, q = [edge(i, s0), edge(i, s1), edge(i + 1, s0), edge(i + 1, s1)]
        c.set(color).multiplyScalar(0.88 + 0.2 * dice(i, k + width))
        for (const t of [0, 1, 2, 1, 3, 2]) { pos.push(...q[t]); col.push(c.r, c.g, c.b) }
      }
      kit.mesh(root, kit.colored(pos, col), '#ffffff'); for (const p of curve.getSpacedPoints(60)) paved.push([p.x, p.z, width / 2])
      return curve
    }
    // Øvre Bakklandet from the south, past the old bridge, then Nedre Bakklandet down to Bakke bridge.
    const NEDRE: [number, number][] = [[6.2, 7], [4.6, 5.8], [3.2, 4.82], [1.9, 4.06], [0.5, 3.25], [-1.2, 2.3], [-3, 1.25], [-4.7, 0.2]]
    lane([[14.3, 6.8], [12.4, 7], [10.3, 7.15], [8.2, 7.35], ...NEDRE], 1)
    // Brubakken straight up the hill, and on to the fortress.
    lane([[8.35, 7.2], [8.35, 5], [8.35, 3], [8.5, 1.4], [9.6, 0.7], [11, 0.4], [12.4, 0], [13.7, -0.8], [15, -2.2], [15.7, -3.6]], 0.75)
    lane([[8.3, 7.3], onRiver(8.55, 3.4)], 0.8)
    // Innherredsveien, the big road past the church, and Kirkegata through Møllenberg.
    const HIGHWAY = lane([[-6.1, 1.8], [-5.2, 0.5], [-5.4, -0.9], [-6.9, -2.65], [-8, -4.7], [-8.2, -6.4], [-8.6, -8.4], [-9.4, -10], [-10.4, -11.6]], 0.8, '#8f8c8a')
    lane([[0.2, 2.6], [-0.9, 0.7], [-2.2, -1.4], [-3.9, -4], [-5.6, -6.6], [-7.4, -9.6]], 0.5)
    // Loose cobbles, big enough to see that nobody would call this smooth. The street, drawn along x.
    const street = frame(-3.1, 1.2, -0.53)
    for (let i = 0; i < 190; i++) kit.box(street, ['#cbbfb0', '#a69a8c', '#d8cdbf', '#978d84'][i % 4], 0.12, 0.035, 0.09, -1.4 + 9 * dice(i, 1), G + 0.035, 0.8 * (dice(i, 2) - 0.5))

    // ---------- houses ----------
    const tint = ['#c94f3a', '#e8b84c', '#e9dcc0', '#7fa3a0', '#d98a62', '#f0cdb0', '#8fae7c', '#b8412f', '#93a9c4', '#f2d58a']
    const roof = ['#a8503a', '#6b5c5e', '#b85f42', '#5d5a66']
    const built: [number, number][] = []
    const home = (x: number, z: number, i: number, turn = 0, w = 0.8, h = 0.7) => {
      built.push([x, z])
      const y = Math.min(Y(x - 0.35, z + 0.35), Y(x + 0.35, z + 0.35), Y(x, z))
      kit.box(root, '#8f867e', w - 0.03, 0.7, 0.86, x, y - 0.5, z).rotation.y = turn
      kit.house(root, tint[i % 10], x, z, { w, d: 0.9, h, y: y + 0.18, turn, roof: roof[i % 4], pitch: 0.6 }).rotation.z = 0.13 * (dice(i, 5) - 0.5)
    }
    // Shoulder to shoulder along the street, fronts to the west. The leaning one and its neighbour stand in the gap.
    ;[-1.3, -0.35, 0.6, 1.55, 6.3, 7.3].forEach((u, i) => home(-3.1 + 0.863 * u + 0.62, 1.2 + 0.505 * u - 1.08, i, -0.53, 0.85, 0.65 + 0.25 * dice(i, 3)))
    ;[[7.25, 5.75, 6], [7.2, 4.5, 2], [9.4, 4.55, 9], [9.45, 3.35, 5], [12.3, 5.95, 3], [13.45, 5.7, 0], [7.1, -0.5, 1], [7.1, 2.9, 8]].forEach(([x, z, i]) => home(x, z, i, x > 9.9 ? 0.05 : 0))
    // Møllenberg: rows of wooden town houses above the old suburb.
    ;[[-1.6, -1.6], [-0.5, -2.2], [0.6, -2.8], [1.9, -1.1], [2.9, -1.9], [-2.9, -3.9], [-1.8, -4.5], [-0.6, -5], [0.6, -5.5], [-4.5, -6.6], [-3.3, -7.2], [-2.1, -7.7], [-0.9, -8.2], [-6.2, -9.4], [-5, -9.9], [-3.8, -10.4], [-6.9, -6.4], [-7.1, -8.2]].forEach(([x, z], i) => home(x, z, i * 3 + 1, -0.5, 0.85, 0.6 + 0.2 * dice(i, 8)))
    // More of the same around them, on every plot that has no road, no story and no steep slope. The hill below the fortress stays a park.
    const ours = [...bankEast, ...arc(-2.76, 0.48)], onLand = (x: number, z: number) => ours.reduce((yes, [a, b], i) => { const [c, d] = ours[(i || ours.length) - 1]; return b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a ? !yes : yes }, false)
    const kept: [number, number, number][] = [[-6.05, -3.3, 2.1], [-5.2, -4.4, 1.6], [-3.4, -4.7, 1], [1.65, 2.22, 1.5], [10.3, 6, 2], [FX, FZ, 4.7], [5.5, -8.15, 1.5], [5.4, -6.8, 1], [3.4, -12.7, 2.1], [-12.16, -5.73, 2.9], [-10.2, -5.4, 1.3], [-10.3, -8.2, 1.7], [5.7, -3.3, 1.1], [7.1, -0.5, 1.2]]
    const roomy = (x: number, z: number, room: number) => Math.hypot(x, z) < R - 0.8 && [[0.6, 0], [-0.6, 0], [0, 0.6], [0, -0.6]].every(([a, b]) => onLand(x + a, z + b)) && !kept.some(([a, b, c]) => Math.hypot(x - a, z - b) < c) && !paved.some(([a, b, c]) => Math.hypot(x - a, z - b) < c + room)
    for (let i = -9; i <= 9; i++) for (let j = -9; j <= 8; j++) {
      const south = i > 4, c = south ? 1 : 0.878, q = south ? 0 : -0.479, u = i * 1.2, v = j * 1.32, x = u * c + v * q + (south ? 0.4 : 0), z = -4 - u * q + v * c, slope = Math.abs(Y(x + 0.5, z) - Y(x - 0.5, z)) + Math.abs(Y(x, z + 0.5) - Y(x, z - 0.5))
      if (!roomy(x, z, 0.55) || slope > 0.75 || built.some(([a, b]) => Math.hypot(x - a, z - b) < 1.12) || dice(i + 20, j + 20) < 0.12) continue
      home(x, z, Math.floor(dice(i + 9, j + 30) * 40), south ? 0 : -0.5, 0.85, 0.55 + 0.25 * dice(i + 9, j + 40))
    }
    // Rosenborg school, by far the biggest house up here, on its hilltop at the back.
    const school = kit.group(root, 3.4, Y(3.4, -12.7) - 0.05, -12.7), brick = '#b5654a'; school.rotation.y = 0.1
    kit.box(school, '#8f867e', 3.3, 0.7, 1.25, 0, -0.6, 0)
    for (const [x, w, d, h] of [[0, 2.2, 0.95, 1.15], [-1.25, 0.8, 1.2, 1.2], [1.25, 0.8, 1.2, 1.2]]) {
      kit.block(school, brick, w, h, d, x, 0, { floors: 3, roof: '#5d5a66', trim: '#e9dcc0', lit: 0.4 })
      const top = kit.cut(school, '#5d5a66', [[-d / 2 - 0.06, 0], [d / 2 + 0.06, 0], [0.12, 0.42], [-0.12, 0.42]], w + 0.08, x, h + 0.03, 0); top.rotation.y = Math.PI / 2
    }
    kit.box(school, '#e9dcc0', 0.34, 0.5, 0.06, 0, 0, 0.48); kit.box(school, '#6d4630', 0.24, 0.42, 0.08, 0, 0, 0.48); kit.disk(school, '#e9dcc0', 0.16, 0.3, 0, 1.55, 0, 0.16, 8); kit.cone(school, '#6f9f8c', 0.22, 0.36, 0, 1.85, 0, 8)
    for (const u of [-0.6, 2, 4.4, 6.8]) { const x = -3.1 + 0.863 * u - 0.36, z = 1.2 + 0.505 * u + 0.62; kit.lamp(root, x, z, G) }
    for (const [x, z] of [[7.8, 6.4], [8.9, 2.3], [12.87, 6.5], [-7.6, -2.2], [-4.4, -0.6]]) kit.lamp(root, x, z, Y(x, z))

    // The bicycle lift: a steel rail along the kerb of Brubakken, 130 metres straight up the hill to the east.
    for (let i = 0; i < 8; i++) { const a = 6.6 - i * 0.46, b = a - 0.46; kit.rod(root, '#7d8894', [8.84, Y(8.84, a) + 0.07, a], [8.84, Y(8.84, b) + 0.07, b], 0.045) }
    kit.box(root, '#3f8f5a', 0.2, 0.55, 0.16, 8.98, G, 6.75); kit.box(root, '#fff6e4', 0.15, 0.16, 0.02, 8.98, G + 0.32, 6.84); kit.box(root, '#d23b2f', 0.12, 0.07, 0.1, 8.84, Y(8.84, 5.6) + 0.1, 5.6)

    // ---------- the wharves, legs and all ----------
    const wharf = (p: T.Object3D, x: number, z: number, color: string, h: number, door = '', w = 1.02) => {
      for (const u of [-0.4, 0, 0.4]) for (const v of [0.62, 0.2, -0.2]) kit.rod(p, '#5e4735', [x + u * w, -0.15, z + v], [x + u * w, G + 0.12, z + v], 0.045)
      for (const s of [-1, 1]) kit.rod(p, '#5e4735', [x + s * 0.4 * w, 0, z + 0.62], [x, G + 0.05, z + 0.62], 0.025)
      kit.box(p, '#7b5e45', w + 0.1, 0.09, 1.6, x, G + 0.05, z)
      const g = kit.group(p, x, G + 0.13, z), a = w / 2, up = w * 0.55
      kit.cut(g, color, [[-a, 0], [a, 0], [a, h], [0, h + up], [-a, h]], 1.4)
      for (const s of [-1, 1]) kit.box(g, '#6a5550', Math.hypot(a, up) + 0.1, 0.06, 1.55, (s * a) / 2 + s * 0.03, h + up / 2 - 0.02).rotation.z = -s * Math.atan2(up, a)
      for (const f of [0, 1]) for (const s of [-1, 1]) for (const d of [-0.7, 0.7]) { const y = h * (0.14 + 0.47 * f); kit.box(g, '#fff4e2', 0.22, 0.27, 0.03, s * a * 0.62, y, d); kit.box(g, dice(x, f + s) > 0.4 ? kit.window : kit.windowOff, 0.16, 0.21, 0.05, s * a * 0.62, y + 0.03, d) }
      kit.box(g, '#4a3830', 0.3, 0.42, 0.03, 0, h * 0.58, 0.7) // the open hatch
      kit.box(g, '#6d4630', 0.3, 0.34, 0.03, 0, h * 0.1, 0.7)
      // The street side is an ordinary house: a front door with a step, a little roof over it, and a window in the gable.
      kit.box(g, '#fff4e2', 0.34, 0.53, 0.03, 0, 0, -0.7); kit.box(g, '#2f2523', 0.26, 0.48, 0.04, 0, 0, -0.7); if (door) kit.box(g, door, 0.26, 0.48, 0.05, 0, 0, -0.71)
      kit.box(g, '#a39788', 0.42, 0.07, 0.2, 0, -0.1, -0.86); kit.box(g, '#6a5550', 0.46, 0.04, 0.24, 0, 0.56, -0.8).rotation.x = -0.35
      kit.box(g, '#fff4e2', 0.24, 0.27, 0.03, 0, h + 0.02, -0.7); kit.box(g, dice(x, h) > 0.5 ? kit.window : kit.windowOff, 0.18, 0.21, 0.05, 0, h + 0.05, -0.7)
      kit.box(g, '#5e4735', 0.06, 0.06, 0.55, 0, h + up * 0.42, 0.85)
      return g
    }
    const WX = -3.1
    for (const [x, c, h] of [[-5.4, '#e2a63c', 1.15], [-4.25, '#a83f33', 1.35], [WX, '#7f9a8c', 1.2], [5.15, '#c9583d', 1], [6.35, '#e8b84c', 1.15]] as [number, string, number][]) { wharf(river, x, 3.75, c, h, x === WX ? '' : dice(x) > 0.5 ? '#3f6f5a' : '#7a3f35'); kit.path(river, '#bcb0a2', [[x, 1.3], [x, 2.1], [x, 2.9]], 0.36, { y: G + 0.035 }) } // the door at WX opens in the show
    const stage = (x: number, w: number) => { kit.box(river, '#8a6a4c', w, 0.08, 0.9, x, 0.36, 3.95); for (const u of [-1, 0, 1]) for (const z of [3.7, 4.3]) kit.rod(river, '#5e4735', [x + u * (w / 2 - 0.1), -0.15, z], [x + u * (w / 2 - 0.1), 0.4, z], 0.045) }
    stage(0.4, 1.5); stage(3, 2)

    // The town side: Kjøpmannsgata with its own row of wharves, their legs in the river and their backs to us.
    const town = kit.group(river, 0, 0, 7.55); town.rotation.y = Math.PI
    for (const [x, c, h] of [[8.15, '#e2a63c', 0.75], [9.3, '#a83f33', 0.8], [10.45, '#d98d6a', 0.7], [-2.1, '#c8604a', 0.6], [-3.15, '#e8c56a', 0.5]] as [number, string, number][]) wharf(town, x, 0, c, h, '#7a3f35') // the row really runs all the way between the bridges, but then nobody would see the river
    kit.path(river, '#b9ae9e', [[-9.4, 9.7], [-4, 9.55], [2, 9.5], [6.2, 9.3], [8.1, 8.8], [8.75, 7.5]], 0.8, { y: G + 0.03 })
    for (const x of [-7.6, -6.3, -5, -3.7, -2.4, -1.1, 0.2, 1.5, 2.8, 4.1, 7.1]) kit.tree(river, x, 10.4, 0.85, G, dice(x, 2) > 0.5 ? '#6fa653' : '#86b04f')
    const plots: [number, number, number, number][] = [[-8.4, 11.5, 1.3, 0.5], [-6.7, 11.7, 1.5, 0.6], [-4.8, 11.7, 1.6, 0.55], [-2.9, 11.8, 1.5, 0.65], [-1, 11.8, 1.6, 0.55], [0.9, 11.7, 1.4, 0.6], [2.7, 11.5, 1.4, 0.5], [4.4, 11.2, 1.2, 0.55], [5.9, 10.9, 1.2, 0.5], [-6.6, 13.3, 1.5, 0.55], [-4.7, 13.5, 1.5, 0.65], [-2.8, 13.6, 1.5, 0.55], [-0.9, 13.5, 1.5, 0.6], [1, 13.3, 1.5, 0.5]]
    plots.forEach(([x, z, w, h], i) => {
      const tall = h + 0.3, front = kit.block(river, ['#f0d6a2', '#e6b987', '#c9d1b8', '#e8c9b8', '#b9c7cf', '#d98d6a'][(i * 5) % 6], w, tall, 1, x, z, { y: G })
      if (i % 3) { const top = kit.cut(front, roof[i % 4], [[-0.56, 0], [0.56, 0], [0, 0.42]], w + 0.06, 0, tall + 0.05, 0); top.rotation.y = Math.PI / 2; kit.box(front, '#9c5a48', 0.13, 0.3, 0.13, w * 0.25, tall + 0.25, -0.15) }
    })
    // The green terrace with its trees between the street and the wharves.
    kit.path(river, '#9dbd78', [[-9.9, 10.45], [-4, 10.4], [1.5, 10.35], [6.6, 10]], 0.75, { y: G + 0.02 }); kit.path(river, '#9dbd78', [[-5.6, 8.75], [-2, 8.8], [2, 8.75], [5.6, 8.55]], 0.5, { y: G + 0.02 })
    for (const [x, z, k] of [[-1.7, 7.75, 0], [-1.3, 7.95, 1], [-0.8, 7.75, 0]]) { if (k) kit.disk(river, '#a8713c', 0.17, 0.4, x, G, z, 0.17, 12); else kit.box(river, '#b98a55', 0.38, 0.32, 0.34, x, G, z).rotation.y = x }
    kit.lamp(river, -4.2, 8.6, G); kit.lamp(river, 3.4, 8.4, G); kit.lamp(river, 6.6, 8.4, G)
    // The old town bridge, with its two red gates.
    const bridge = kit.group(river, 8.55, G, 5.35), LONG = 4.4; bridge.rotation.y = 0.09
    kit.box(bridge, '#c9b08a', 0.7, 0.1, LONG, 0, 0.02, 0)
    for (const x of [-0.34, 0.34]) { kit.rod(bridge, '#fff6e6', [x, 0.42, -LONG / 2], [x, 0.42, LONG / 2], 0.022); for (let i = 0; i < 14; i++) kit.rod(bridge, '#fff6e6', [x, 0.1, (i / 13 - 0.5) * LONG], [x, 0.42, (i / 13 - 0.5) * LONG], 0.014) }
    for (const z of [-0.95, 0.95]) { for (const x of [-0.37, 0.37]) { kit.box(bridge, '#b8402f', 0.14, 1.3, 0.14, x, 0.05, z); kit.rod(bridge, '#5e4735', [x, -0.6, z], [x, 0.05, z], 0.06) } kit.cut(bridge, '#b8402f', [[-0.5, 0], [0.5, 0], [0.36, 0.22], [0, 0.45], [-0.36, 0.22]], 0.16, 0, 1.32, z) }
    // Bakke bridge, plain concrete, at the other end.
    const bakke = kit.group(river, -7, G, 5.3); kit.box(bakke, '#c9c4b8', 0.85, 0.12, 4.6, 0, 0.02, 0); kit.box(bakke, '#8f8c8a', 0.66, 0.02, 4.6, 0, 0.14, 0)
    for (const z of [-1.1, 0, 1.1]) kit.box(bakke, '#b9b4a8', 0.6, 0.6, 0.16, 0, -0.55, z); for (const x of [-0.4, 0.4]) kit.box(bakke, '#e9e4da', 0.03, 0.14, 4.6, x, 0.14, 0)

    // ---------- green things ----------
    const clear = (x: number, z: number, room = 0.85) => !built.some(([a, b]) => Math.hypot(x - a, z - b) < room)
    for (const [x, z, h] of [[4.4, 1.9, 1], [5.3, 1, 1.1], [4.2, 0.2, 0.9], [5.4, -1.8, 1.2], [10.4, 2.2, 1], [11.6, 2.9, 1.1], [12.9, 2.2, 1.2], [14.2, 2.9, 1], [11.3, 4.2, 0.9], [14.3, 4.2, 1], [8.7, -5.6, 1.2], [9.6, -7.4, 1.3], [8.6, -9.3, 1.2], [14.6, -4.9, 1.1], [-3.7, -1.7, 0.9], [-7.8, -0.4, 0.9], [-9.4, -1.1, 0.8], [2.3, -5.2, 1], [4, -4.4, 1.2]]) if (clear(x, z)) kit.tree(root, x, z, h, Y(x, z) - 0.03, dice(x, z) > 0.5 ? '#6fa653' : '#86b04f')
    kit.forest(root, 9.2, -10.2, 3.4, 26, { height: Y, size: 0.85, skip: (x, z) => Math.hypot(x, z) > R - 0.5 || Y(x, z) > 2.2 || !clear(x, z), seed: 6 })
    kit.forest(root, -2.4, -13, 2.6, 16, { height: Y, size: 0.8, skip: (x, z) => Math.hypot(x, z) > R - 0.5 || Y(x, z) > 1.6 || z > -11.3 || !clear(x, z), seed: 4 })

    for (const [x, z, r, n, seed] of [[-3, -5, 6, 60, 31], [5, -1, 5, 34, 32], [12, 2.5, 3.6, 26, 33], [-9, -2, 3, 14, 34], [9.5, -5, 4, 14, 35]]) kit.forest(root, x, z, r, n, { height: Y, kind: kit.tree, size: 0.6, seed, skip: (a, b) => !roomy(a, b, 0.25) || !clear(a, b, 0.8) })

    // ---------- helpers for the shows ----------
    const cat = (p: T.Object3D, x: number, y: number, z: number, color = '#e08a3c') => {
      const g = kit.live(p, x, y, z)
      kit.ball(g, color, 0.12, 0, 0.12, 0, 0.09, 0.075); kit.ball(g, color, 0.075, 0.13, 0.2, 0); for (const s of [-1, 1]) { kit.cone(g, color, 0.028, 0.06, 0.13, 0.25, s * 0.04, 4); kit.ball(g, '#241d2b', 0.012, 0.195, 0.215, s * 0.03) }
      kit.tube(g, color, [[-0.1, 0.13, 0], [-0.19, 0.2, 0], [-0.17, 0.33, 0]], 0.02)
      for (const u of [-0.06, 0.07]) for (const s of [-0.04, 0.04]) kit.rod(g, color, [u, 0.08, s], [u, 0, s], 0.02)
      return g
    }
    const plainHat = (p: T.Object3D, x: number, y: number, z: number, color: string) => { const h = kit.live(p, x, y, z); kit.disk(h, color, 0.16, 0.02); kit.disk(h, color, 0.09, 0.08, 0, 0, 0, 0.07); kit.disk(h, '#b8402f', 0.093, 0.025, 0, 0.015, 0, 0.09); return h }

    // ---------- a slight lean ----------
    const LX = 0, LZ = 0, LY = G + 0.1, plot = frame(1.65, 2.22, -0.5)
    const lean = kit.live(plot, LX, LY, LZ), hinge = kit.live(lean, 0.52, 0, 0), tilt = 0.17
    kit.box(lean, '#8f867e', 1.15, 0.1, 1, 0, -0.1, 0)
    kit.house(hinge, '#f0b933', -0.52, 0, { w: 1.04, d: 0.95, h: 0.85, roof: '#a8503a', pitch: 0.62 })
    kit.box(hinge, '#7a5a42', 0.24, 0.07, 0.07, -0.28, 0.27, 0.53); for (let i = 0; i < 4; i++) kit.ball(hinge, i % 2 ? '#e4553d' : '#f4a6c0', 0.04, -0.37 + i * 0.06, 0.37, 0.53)
    const jackMan = kit.person(lean, -0.78, -0.08, 0.72, { coat: '#3f6fa8', trousers: '#5a4a3a', hat: '#d8573c', size: 1.2, turn: 0.5 })
    const boss = kit.person(lean, 0.72, -0.08, 0.86, { coat: '#e4803c', trousers: '#4a5568', hair: '#2b2024', size: 1.2, turn: -0.3 })
    kit.box(lean, '#c8372d', 0.16, 0.05, 0.16, -0.45, -0.08, 0.56)
    const screw = kit.live(lean, -0.45, -0.05, 0.56); kit.disk(screw, '#8b98a8', 0.045, 0.2); kit.box(screw, '#c8372d', 0.13, 0.03, 0.13, 0, 0.18, 0)
    const lever = kit.live(lean, -0.45, 0.02, 0.6); kit.rod(lever, '#33394a', [0, 0, 0], [-0.24, 0.12, 0.08], 0.02)
    const spirit = kit.live(boss.g, -0.03, 0.3, 0.17); kit.box(spirit, '#ffd24a', 0.46, 0.09, 0.05); kit.box(spirit, '#e9fbe0', 0.17, 0.055, 0.06, 0, 0.018, 0); const bubble = kit.live(spirit, 0, 0.045, 0.03); kit.ball(bubble, '#2f9a4a', 0.026)
    boss.armL.rotation.x = boss.armR.rotation.x = -1.35
    // The neighbour, who had been leaning on all this.
    const pal = kit.live(plot, -1.04, LY, LZ - 0.02), palHinge = kit.live(pal, -0.37, 0, 0)
    kit.box(pal, '#8f867e', 0.8, 0.1, 0.95, 0, -0.1, 0); kit.house(palHinge, '#7fa3a0', 0.37, 0, { w: 0.74, d: 0.9, h: 0.7, roof: '#6b5c5e', pitch: 0.6 })
    const PUMP = [0.6, 1.2, 1.8, 2.4, 3, 3.6]
    secret('jack', lean, {
      seconds: 8.6,
      cues: [...PUMP.map((s, i) => cue(s + 0.2, () => { knock(38 + i, 0.3)(); sound.glide(150 + i * 25, 210 + i * 25, { dur: 0.3, vol: 0.05, type: 'sawtooth' }) })), cue(4.4, () => { sound.tune('72:.5 76:.5 79', { bpm: 260 }); sparks.burst(lean.localToWorld(v3(0, 1.7, 0.5)), { n: 26 }) }), cue(5.5, () => sound.glide(320, 90, { dur: 0.9, vol: 0.09, type: 'sawtooth' })), cue(6.3, knock(33, 0.4)), cue(6.9, () => sound.tune('60 56:2', { bpm: 200, voice: 'brass', vol: 0.07 })), cue(8.1, knock(36, 0.3))],
      play(t) {
        const back = ramp(t, 7.9, 8.5), up = PUMP.reduce((s, a) => s + ramp(t, a + 0.15, a + 0.45) / 6, 0) * (1 - back), work = hold(t, 0.4, 0.6, 4, 4.2), fall = ramp(t, 5.4, 6.3) ** 2 * (1 - back)
        hinge.rotation.z = tilt * (1 - up) + 0.012 * boing(t, 8.4)
        screw.scale.y = 0.55 + 0.9 * up
        const pump = work * (0.5 + 0.5 * Math.sin((t - 0.6) * (TAU / 0.6) - 1.5))
        lever.rotation.z = -0.7 * pump; jackMan.armR.rotation.x = -1.2 * hold(t, 0.1, 0.4, 4, 4.2) + 0.7 * pump; jackMan.armL.rotation.x = jackMan.armR.rotation.x; jackMan.g.rotation.x = 0.25 * pump
        const joy = hold(t, 4.3, 4.4, 5.3, 5.5), gloom = hold(t, 6.3, 6.6, 7.8, 8.1)
        jackMan.g.position.y = -0.08 + 0.2 * joy * Math.abs(Math.sin(t * 9)); boss.g.position.y = -0.08 + 0.2 * joy * Math.abs(Math.sin(t * 9 + 1))
        jackMan.armL.rotation.z = -2.6 * joy; jackMan.armR.rotation.z = 2.6 * joy
        jackMan.g.rotation.y = 0.5 - 1.3 * hold(t, 5.5, 5.8, 7.8, 8.2); boss.g.rotation.y = -0.3 - 0.9 * hold(t, 5.5, 5.9, 7.8, 8.2)
        jackMan.head.rotation.x = 0.55 * gloom; boss.head.rotation.x = 0.55 * gloom
        bubble.position.x = lerp(0.075, 0, up)
        palHinge.rotation.z = 0.02 + 0.3 * fall
        pal.position.y = LY
      },
      idle(t) { hinge.rotation.z = tilt + 0.012 * Math.sin(t * 1.4); jackMan.head.rotation.z = 0.28 + 0.06 * Math.sin(t * 1.4); boss.head.rotation.z = 0.28; bubble.position.x = 0.075 + 0.01 * Math.sin(t * 1.4) },
      focus: 0.19, look: [-0.25, 0.7, 0.2], photo: 7,
    })

    // ---------- the salmon ----------
    const SX = 5.7, SZ = 5
    const angling = kit.live(river, SX, 0, SZ), angler = kit.person(angling, 0, -0.13, 0, { coat: '#6d8f4a', trousers: '#4a5a3a', size: 1.6 })
    const straw = plainHat(angler.head, 0, 0.13, 0, '#e6c676')
    const rod = kit.live(angler.g, 0.12, 0.3, 0.1); kit.rod(rod, '#6d4a35', [0, 0, 0], [0, 0.75, 0.35], 0.014); kit.disk(rod, '#33394a', 0.035, 0.03, 0.02, 0.06, 0.03)
    const fish = kit.live(angling), fin = kit.live(fish, -0.42, 0, 0)
    kit.ball(fish, '#a9bcc6', 0.46, 0, 0, 0, 0.17, 0.12); kit.ball(fish, '#5f7886', 0.43, -0.01, 0.045, 0, 0.14, 0.105); kit.ball(fish, '#f0b9a8', 0.36, 0.02, -0.06, 0, 0.1, 0.09)
    kit.cut(fin, '#5f7886', [[0.05, 0], [-0.2, 0.18], [-0.13, 0], [-0.2, -0.18]], 0.03); kit.cut(fish, '#5f7886', [[-0.1, 0.15], [0.1, 0.15], [-0.08, 0.28]], 0.02)
    for (const s of [-1, 1]) { kit.ball(fish, '#ffffff', 0.035, 0.34, 0.05, s * 0.075); kit.ball(fish, '#14101a', 0.02, 0.36, 0.055, s * 0.098) }
    const fishHat = plainHat(fish, 0.24, 0.12, 0, '#e6c676'); fishHat.scale.setScalar(1.5); fishHat.rotation.z = -0.15
    const line = kit.live(angling); kit.rod(line, '#ffffff', [0, 0, 0], [0, 0, 1], 0.011)
    const tip = v3(0, 0, 0), jaw = v3(0, 0, 0)
    const string = () => { angling.updateMatrixWorld(true); angling.worldToLocal(rod.localToWorld(tip.set(0, 0.75, 0.35))); angling.worldToLocal(fish.localToWorld(jaw.set(0.44, 0, 0))); line.position.copy(tip); line.scale.z = Math.max(0.01, tip.distanceTo(jaw)); line.quaternion.setFromUnitVectors(v3(0, 0, 1), jaw.clone().sub(tip).normalize()) }
    const loop = (a: number): [number, number] => [2.4 * Math.sin(a), 0.95 * (1 - Math.cos(a))]
    const RIDE = [2, 6]
    secret('salmon', angling, {
      seconds: 10,
      cues: [cue(0.4, () => sound.glide(500, 1300, { dur: 0.35 })), cue(1.75, wet(() => angling, 1.2, 0.6, 40)), cue(2, () => sound.tune('55:.5 62:.5 67:.5 62:.5 '.repeat(5), { bpm: 260, voice: 'wood', vol: 0.12 })), ...[2.5, 3.1, 3.7, 4.3, 4.9, 5.5].map((s) => cue(s, () => { const [x, z] = loop(ramp(s, ...RIDE as [number, number]) * TAU); wet(() => angling, x, z, 14)() })), cue(6.5, wet(() => angling, 0.9, 0.5)), cue(7.2, () => { knock(40, 0.3)(); sound.glide(900, 200, { dur: 0.4 }) }), cue(8.35, wet(() => angling, 1.7, 0.9, 40)), cue(8.6, () => sound.tune('72:.5 79', { bpm: 220, voice: 'glass' }))],
      play(t) {
        const k = ramp(t, RIDE[0], RIDE[1]), a = k * TAU, going = hold(t, 2, 2.3, 5.8, 6.1), [x, z] = loop(a)
        angler.g.position.set(x, -0.13 + 0.17 * going + 0.05 * going * Math.sin(t * 16), z)
        const ahead = loop(a + 0.1), dir = Math.atan2(ahead[0] - x, ahead[1] - z)
        angler.g.rotation.y = lerp(0.9, dir, going) ; angler.g.rotation.x = -0.35 * going
        angler.armL.rotation.x = angler.armR.rotation.x = -1.1 - 0.4 * going
        angler.legL.rotation.x = angler.legR.rotation.x = 0.3 * going
        rod.rotation.x = 0.35 * hold(t, 0.4, 0.7, 6, 6.3) + 0.08 * going * Math.sin(t * 20)
        // Jump, pull, jump again, and away with the hat.
        const j1 = hop(t, 0.9, 1.75), [fx, fz] = loop(a + 0.62), lead = ramp(t, 1.75, 2.3) * (1 - ramp(t, 5.6, 6.2)), steal = part(t, 6.5, 7.2), leave = part(t, 7.2, 8.35), gone = t > 8.35
        fish.position.set(lerp(1.2, fx, lead), t < 0.9 || gone ? -0.3 : -0.02, lerp(0.6, fz, lead))
        fish.position.y += 1.25 * j1 + 0.35 * lead * Math.abs(Math.sin(t * 5))
        fish.rotation.set(0, 0, 0); fish.rotation.z = 0.9 * Math.cos(part(t, 0.9, 1.75) * Math.PI) * (j1 > 0 ? 1 : 0)
        if (lead > 0.02) fish.rotation.set(0, lerp(0, dir - Math.PI / 2 + 0.3, lead), 0.5 * Math.cos(t * 5) * lead)
        if (steal > 0) { fish.position.set(lerp(1.1, 0, steal), -0.02 + 1.05 * steal + 0.5 * hop(t, 6.5, 7.2), lerp(0.6, 0.05, steal)); fish.rotation.set(0, Math.PI, 0.8 * (1 - 2 * steal)) }
        if (leave > 0) { fish.position.set(lerp(0, 1.7, leave), lerp(1.03, -0.3, leave) + 1.3 * hop(t, 7.2, 8.35), lerp(0.05, 0.9, leave)); fish.rotation.set(0, 0, lerp(0.9, -0.9, leave)) }
        const bow = part(t, 8.9, 9.6); if (bow > 0) { fish.position.set(1.7 + 0.4 * bow, -0.35 + 0.42 * hop(t, 8.8, 9.75), 0.9); fish.rotation.set(0, 0, 0.35) }
        fish.scale.setScalar(1.25); fin.rotation.y = 0.5 * Math.sin(t * 22)
        fish.visible = t > 0.85
        straw.visible = t < 7.2 || t > 9.8; fishHat.visible = t >= 7.2 && t <= 9.8
        const stun = hold(t, 7.2, 7.4, 9.5, 9.9); angler.head.rotation.x = -0.25 * stun; if (stun) angler.armL.rotation.x = angler.armR.rotation.x = -1.1 - 1.7 * stun
        line.visible = t < 6.4; string()
        if (t < 0.9) { fish.position.set(1.2, -0.3, 0.6) }
      },
      idle(t) { rod.rotation.x = 0.06 * Math.sin(t * 1.7) + 0.12 * Math.max(0, Math.sin(t * 9)) * Math.max(0, Math.sin(t * 0.9) - 0.6); angler.head.rotation.y = 0.3 * Math.sin(t * 0.7); string() },
      focus: 0.28, look: [0, 0.5, 0.7], photo: 4,
    })

    // ---------- some parts may come loose ----------
    const bikeAt = kit.live(street, 1.9, G + 0.07, 0), dark = '#26222c'
    const wheel = (p: T.Object3D, x: number, y: number) => { const w = kit.live(p, x, y, 0); kit.ring(w, dark, 0.19, 0.03); for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI; kit.rod(w, '#c9d3da', [Math.cos(a) * 0.18, Math.sin(a) * 0.18, 0], [-Math.cos(a) * 0.18, -Math.sin(a) * 0.18, 0], 0.009) } return w }
    const rider = kit.live(bikeAt), rear = wheel(rider, 0, 0.21), post = kit.live(rider)
    kit.rod(post, '#d23b2f', [0, 0.21, 0], [0, 0.5, 0], 0.028); kit.box(post, dark, 0.18, 0.045, 0.1, 0, 0.5, 0)
    const student = kit.person(rider, 0, 0.36, 0, { coat: '#5b8f6a', trousers: '#33476b', hair: '#d9a24a', size: 1.35, turn: Math.PI / 2 }); kit.ball(student.g, '#e8b84c', 0.085, 0, 0.27, -0.12, 0.1, 0.06)
    student.legL.scale.setScalar(1); student.g.position.y = 0.33
    const front = kit.live(bikeAt), fork = kit.live(front); kit.rod(fork, '#d23b2f', [0.55, 0.21, 0], [0.42, 0.62, 0], 0.026); kit.rod(fork, '#d23b2f', [0.03, 0.46, 0], [0.44, 0.52, 0], 0.028); kit.rod(fork, '#d23b2f', [0.04, 0.24, 0], [0.44, 0.52, 0], 0.024); kit.rod(fork, dark, [0.41, 0.63, -0.15], [0.41, 0.63, 0.15], 0.02)
    const frontWheel = wheel(front, 0.55, 0.21)
    const basket = kit.live(bikeAt); kit.disk(basket, '#c89a5e', 0.11, 0.17, 0, 0, 0, 0.14, 10); for (let i = 0; i < 4; i++) kit.ball(basket, ['#e4553d', '#7fae4f', '#f4e6c8', '#f0a63a'][i], 0.06, 0.055 * (i % 2 ? 1 : -1), 0.19, 0.05 * (i > 1 ? 1 : -1))
    const eggs = [0, 1, 2, 3].map((i) => { const e = kit.live(bikeAt); kit.ball(e, ['#e4553d', '#7fae4f', '#fff6e4', '#f0a63a'][i], 0.06); return e })
    const collector = cat(bikeAt, 0, 0, -0.7)
    const along = (t: number) => 7.2 * ramp(t, 0.8, 6.6), falls = (t: number, a: number, x0: number, y0: number): [number, number] => { const k = part(t, a, a + 0.55); return [x0 + 0.5 * k, Math.max(0, y0 * (1 - k * k) + 0.4 * hop(t, a, a + 0.55) + 0.15 * hop(t, a + 0.55, a + 0.85))] }
    const DROP = 2.5, SPLIT = 3.9
    secret('bike', bikeAt, {
      seconds: 9.4,
      cues: [cue(0.2, () => sound.tune('91:.4 91:.8', { bpm: 200, voice: 'glass' })), ...Array.from({ length: 15 }, (_, i) => cue(1.1 + i * 0.35, knock(50 + (i % 3) * 3, 0.13))), cue(DROP + 0.55, () => { sound.hiss({ dur: 0.2 }); sparks.burst(bikeAt.localToWorld(v3(along(DROP) + 0.9, 0.13, 0)), { n: 16, colors: ['#ffe08a', '#ffffff'], up: 1 }) }), cue(SPLIT, () => sound.glide(800, 200, { dur: 0.4 })), cue(SPLIT + 0.6, () => { knock(76, 0.2)(); knock(43, 0.3)() }), cue(6.8, () => sound.tune('67:.5 72:.5 76:.5 79:2', { bpm: 280, voice: 'brass' }))],
      play(t) {
        const x = along(t), roll = -x / 0.21, shake = hold(t, 0.9, 1.4, 6.2, 6.7) * (t > SPLIT ? 0.6 : 1), out = ramp(t, 8.7, 9), again = t > 9.05, solo = ramp(t, SPLIT, SPLIT + 0.4) * (1 - (again ? 1 : 0))
        const X = again ? 0 : x, s = again ? Math.max(0.01, pop(part(t, 9.05, 9.38))) : Math.max(0.01, 1 - out)
        rider.position.set(X, 0.035 * shake * Math.abs(Math.sin(t * 31)), 0); rider.scale.setScalar(s); rider.rotation.z = (0.05 * shake + 0.13 * solo * (1 - ramp(t, 6.8, 7.1))) * Math.sin(t * (solo > 0.5 ? 6 : 27)); rear.rotation.z = again ? 0 : roll
        const pedal = again ? 0 : x * 5; student.legL.rotation.x = t < 0.8 || again ? -0.25 : -0.8 + 0.6 * Math.sin(pedal); student.legR.rotation.x = t < 0.8 || again ? -0.25 : -0.8 - 0.6 * Math.sin(pedal)
        student.armL.rotation.x = student.armR.rotation.x = -1.25 * (1 - solo); student.armL.rotation.z = -solo * (1.6 + 0.5 * Math.sin(t * 6)); student.armR.rotation.z = solo * (1.6 - 0.5 * Math.sin(t * 6 + 1)); student.head.rotation.x = 0.1 * shake * Math.sin(t * 29); rider.updateMatrixWorld(true)
        const off = t > SPLIT && !again, x1 = along(SPLIT), k = part(t, SPLIT, SPLIT + 0.7), free = off ? Math.max(0.01, 1 - out) : s
        front.position.set(off ? x1 + 0.35 * k : X, off ? 0.25 * hop(t, SPLIT, SPLIT + 0.6) - 0.1 * k : rider.position.y, off ? 0.42 * k : 0); front.rotation.set(off ? 1.25 * k : 0, off ? -0.6 * k : 0, 0); front.scale.setScalar(free); frontWheel.rotation.z = again ? 0 : off ? -x1 / 0.21 : roll
        const lost = t > DROP && !again, x2 = along(DROP), [bx, by] = falls(t, DROP, x2 + 0.55, 0.62)
        basket.position.set(lost ? bx : X + 0.55, lost ? by : 0.62 + rider.position.y, lost ? -0.25 * part(t, DROP, DROP + 0.5) : 0); basket.rotation.z = lost ? -1.45 * part(t, DROP, DROP + 0.5) : 0; basket.scale.setScalar(lost ? Math.max(0.01, 1 - out) : s)
        eggs.forEach((e, i) => { const k = part(t, DROP + 0.1 * i, DROP + 0.9 + 0.1 * i); e.visible = t > DROP + 0.1 * i && t < 9; e.position.set(x2 + 0.7 + (0.35 + 0.3 * i) * k, 0.05 + 0.6 * (1 - k) + 0.35 * Math.abs(Math.sin(k * 7)) * (1 - k), 0.3 * k * (i % 2 ? 1 : -0.4)); e.scale.setScalar(Math.max(0.01, 1 - out)) })
        const c = ramp(t, 4.4, 6); collector.visible = t > 4.3 && t < 9; collector.position.set(lerp(x2 - 1.3, x2 + 1.15, c), 0.1 * Math.abs(Math.sin(c * 14)) * (c < 1 ? 1 : 0), lerp(-0.5, -0.25, c)); collector.rotation.y = -0.5 * c; collector.scale.setScalar(1.5 * Math.max(0.01, part(t, 4.3, 4.6) * (1 - out)))
      },
      idle(t) { student.head.rotation.y = 0.5 * Math.sin(t * 0.8); rider.position.y = 0.012 * Math.sin(t * 2.2) },
      focus: 0.24, look: rider, photo: 5.4,
    })

    // ---------- no cooking in town ----------
    // Drawn around its landing stage; the whole show is slid along the river.
    const mooring = kit.group(river, 1.1, 0, 0), SHX = -5.7, SHZ = 6.2, ship = kit.live(mooring, SHX, 0, SHZ)
    kit.area(ship, '#7a4f36', [[-1.05, -0.3], [0.45, -0.32], [1.15, 0], [0.45, 0.32], [-1.05, 0.3]], { y: -0.1, h: 0.42, soft: false }); kit.area(ship, '#d9b98a', [[-0.95, -0.22], [0.42, -0.24], [0.95, 0], [0.42, 0.24], [-0.95, 0.22]], { y: 0.3, h: 0.04, soft: false }); kit.box(ship, '#e2a63c', 2, 0.05, 0.66, -0.06, 0.2, 0)
    kit.rod(ship, '#5e4735', [-0.62, 0.3, 0], [-0.62, 2, 0], 0.035); kit.rod(ship, '#5e4735', [-0.62, 1.8, -0.5], [-0.62, 1.8, 0.5], 0.025); kit.rod(ship, '#5e4735', [1.05, 0.35, 0], [1.5, 0.6, 0], 0.025)
    const sail = kit.live(ship, -0.6, 1.8, 0); kit.box(sail, '#f3e8d0', 0.03, 1.05, 0.95, 0, -1.05, 0); for (const z of [-0.24, 0.24]) kit.box(sail, '#c8503c', 0.035, 1.05, 0.16, 0.002, -1.05, z)
    kit.box(ship, '#6f6a68', 0.34, 0.12, 0.3, 0.45, 0.32, 0); kit.ball(ship, kit.lit('#ff9a3a'), 0.09, 0.45, 0.47, 0, 0.06, 0.09); const pot = kit.live(ship, 0.45, 0.5, 0); kit.lathe(pot, '#2f2b33', [[0, 0], [0.15, 0.02], [0.18, 0.13], [0.15, 0.22], [0, 0.2]]); kit.disk(pot, '#e8a24a', 0.14, 0.02, 0, 0.21, 0)
    const cook = kit.person(ship, 0.02, 0.33, 0.02, { coat: '#ffffff', trousers: '#5a4a3a', hair: '#8a4a2c', size: 1.35, turn: 1.2 }); kit.disk(cook.head, '#ffffff', 0.07, 0.1, 0, 0.14, 0, 0.09); const ladle = kit.live(cook.armR, 0.03, -0.14, 0); kit.rod(ladle, '#c9d3da', [0, 0, 0], [0, -0.02, 0.24], 0.015); kit.ball(ladle, '#c9d3da', 0.04, 0, -0.03, 0.26)
    const steam = [0, 1, 2, 3].map(() => { const s = kit.live(ship); kit.ball(s, '#e9e6e2', 0.13); return s })
    const guard = kit.person(mooring, -4.2, G, 7.95, { coat: '#2f4a7a', trousers: '#e9dcc0', hair: '#cfc6b8', size: 1.45, turn: Math.PI + 0.5 }); kit.cone(guard.head, '#22202b', 0.13, 0.1, 0, 0.13, 0, 3)
    const bucket = kit.live(guard.armR, 0.03, -0.17, 0); kit.disk(bucket, '#9c6b42', 0.06, 0.13, 0, -0.14, 0, 0.08, 10); kit.disk(bucket, '#8ccbe0', 0.07, 0.01, 0, -0.02, 0)
    const guests = [['#c8503c', '#6d4630'], ['#7a9a5a', '#e0b04a'], ['#8a5a9e', '#2b2024']].map(([coat, hair]) => { const p = kit.person(mooring, 0, 0, 0, { coat, hair, size: 1.3 }), b = kit.live(p.g, 0, 0.27, 0.16); kit.disk(b, '#f3e8d0', 0.045, 0.06, 0, 0, 0, 0.085, 12); p.armL.rotation.x = p.armR.rotation.x = -1.2; return p })
    const course = new T.CatmullRomCurve3([v3(SHX, 0, SHZ), v3(-3.8, 0, 6), v3(-2.3, 0, 5.4), v3(-0.75, 0, 4.85)])
    secret('stove', ship, {
      seconds: 11.5,
      cues: [cue(0.5, () => sound.tune('64:.7 60:1.4', { bpm: 180, voice: 'brass' })), cue(1.4, () => sound.tune('64:.5 60:.5 55:1.5', { bpm: 200, voice: 'brass' })), cue(2.8, () => sound.hiss({ from: 300, to: 900, dur: 2, vol: 0.09 })), cue(5.3, knock(40, 0.3)), ...[5.9, 6.6, 7.3].map((s, i) => cue(s, () => { sound.note(72 + i * 4, { voice: 'glass' }); knock(64, 0.1)() })), cue(8.3, () => sound.tune('64:.5 65:.5 67:2', { bpm: 170, voice: 'brass', vol: 0.06 })), cue(9.2, () => { sound.note(84, { voice: 'glass' }); sparks.burst(mooring.localToWorld(v3(-0.9, 1.6, 4.2)), { n: 20 }) })],
      play(t) {
        const k = ramp(t, 2.8, 5.3) * (1 - ramp(t, 10.3, 11.4)), under = hold(t, 2.8, 3.2, 5, 5.4)
        course.getPointAt(k, ship.position); ship.position.y = 0.03 * Math.sin(t * 2.4) * (t ? 1 : 0); ship.rotation.y = 0.45 * hop(t, 2.8, 5.3) - 0.2 * k; ship.rotation.x = 0.06 * under * Math.sin(t * 3)
        sail.rotation.y = 0.35 * under; sail.scale.x = 1 + 2 * under
        steam.forEach((s, i) => { const u = ((t * 0.45 + i / 4) % 1); s.position.set(0.45 - 0.25 * u, 0.75 + 1.5 * u, 0.05 * Math.sin(u * 9 + i)); s.scale.setScalar(0.35 + 1.1 * Math.sin(u * Math.PI) * (0.6 + 0.4 * u)) })
        const serve = hold(t, 5.6, 5.8, 9.4, 9.7); cook.g.rotation.y = 1.2 + 2 * serve; cook.armR.rotation.x = -1.1 + 0.35 * Math.sin(t * (serve ? 9 : 4)) - 0.3 * serve; cook.armL.rotation.x = -0.4
        const cross = hold(t, 0.4, 0.6, 2.4, 2.7), sniff = hold(t, 6, 6.4, 7.4, 7.6), here = t > 8.2 && t < 10.7
        guard.g.position.set(here ? -1.45 : -4.2, here ? 0.44 + 0.22 * hop(t, 8.2, 8.7) + 0.16 * Math.abs(Math.sin(t * 6)) * hold(t, 9.2, 9.3, 10, 10.2) : G + 0.15 * cross * Math.abs(Math.sin(t * 9)), here ? 4.1 : 7.95)
        guard.g.rotation.y = here ? 0.9 : Math.PI - 0.5 + 0.8 * sniff; guard.g.scale.setScalar(1.45 * Math.max(0.01, here ? part(t, 8.2, 8.45) * (1 - part(t, 10.4, 10.68)) : t > 7.7 ? (t > 10.7 ? part(t, 10.75, 11) : 1 - part(t, 7.7, 8.15)) : 1))
        guard.head.rotation.y = 0.55 * cross * Math.sin(t * 9); guard.armL.rotation.x = -1.5 * cross; guard.armL.rotation.z = -0.35 * cross * Math.sin(t * 9); guard.head.rotation.x = -0.4 * sniff; guard.armR.rotation.x = here ? -1.3 : 0
        guests.forEach((p, i) => { const s = 4.4 + i * 0.35, a = part(t, s, s + 0.4) * (1 - part(t, 9.9 + i * 0.15, 10.3 + i * 0.15)); p.g.visible = a > 0; p.g.scale.setScalar(1.3 * Math.max(0.01, a)); p.g.position.set(-0.98 + i * 0.44, 0.44 + 0.25 * hop(t, 5.9 + i * 0.7, 6.4 + i * 0.7) + 0.2 * hop(t, s, s + 0.4), 4.02); p.g.rotation.y = 0.15; p.head.rotation.x = 0.35 * hold(t, 6.5 + i * 0.7, 6.8 + i * 0.7, 9.6, 9.9) })
      },
      idle(t) { steam.forEach((s, i) => { const u = (t * 0.3 + i / 4) % 1; s.position.set(0.45 - 0.2 * u, 0.75 + 1.2 * u, 0); s.scale.setScalar(0.2 + 0.7 * Math.sin(u * Math.PI)) }); cook.armR.rotation.x = -1.1 + 0.3 * Math.sin(t * 3); ship.position.y = 0.025 * Math.sin(t * 1.2); guard.head.rotation.y = 0.35 * Math.sin(t * 1.3) },
      focus: 0.23, look: [0.3, 0.8, -0.1], photo: 7.4,
    })

    // ---------- twice across the line ----------
    const linie = kit.live(river, 3, 0.44, 4), oak = '#a8713c'
    const cask = (p: T.Object3D, s = 1) => { const c = kit.live(p); c.scale.setScalar(s); kit.lathe(c, oak, [[0, -0.3], [0.19, -0.3], [0.25, 0], [0.19, 0.3], [0, 0.3]], 0, 0, 0, 14).rotation.x = Math.PI / 2; for (const z of [-0.2, -0.05, 0.13]) { const h = kit.disk(c, '#4a4450', 0.235 + (z === -0.05 ? 0.013 : 0), 0.05, 0, 0, z, undefined, 14); h.rotation.x = Math.PI / 2 } return c }
    const barrel = cask(linie, 1.05)
    for (const s of [-1, 1]) kit.box(linie, '#6e523b', 0.09, 0.09, 0.42, s * 0.2, 0, 0)
    const taster = kit.person(linie, -0.72, 0, 0.02, { coat: '#7a3f5a', trousers: '#33394a', hair: '#e4ded2', size: 1.35, turn: 0.5 }); kit.ball(taster.head, '#e4ded2', 0.06, 0, 0.01, 0.055, 0.05, 0.04)
    const glassful = kit.live(taster.armR, 0.03, -0.17, 0.03); kit.cone(glassful, '#ffd76a', 0.05, 0.1, 0, 0, 0, 10).rotation.x = Math.PI; glassful.children[0].position.y = 0.06
    const globe = kit.live(linie, 0.35, 0, 2), world = kit.live(globe)
    kit.ball(world, '#3f8fc0', 1); const landAt = (lat: number, lon: number, r: number, c = '#7fae5a') => { const a = lat / 57.3, b = lon / 57.3, g = kit.group(world); g.rotation.set(0, b, 0); const m = kit.ball(g, c, r, 0, Math.sin(a) * 0.93, Math.cos(a) * 0.93, r * 0.8, r * 0.3); m.rotation.x = -a }
    ;[[62, 10, 0.14], [50, 20, 0.24], [48, 70, 0.36], [55, 110, 0.32], [18, 78, 0.16], [12, 5, 0.32], [-8, 25, 0.27], [-24, 24, 0.16], [-25, 134, 0.26], [45, -100, 0.36], [58, -110, 0.24], [18, -98, 0.1], [-10, -58, 0.28], [-32, -66, 0.14], [-2, 112, 0.1]].forEach(([a, b, r]) => landAt(a, b, r, a < 15 && a > -20 ? '#5f9a4a' : '#8ab860')); landAt(84, 0, 0.3, '#ffffff'); landAt(-84, 0, 0.36, '#ffffff')
    const belt = kit.ring(world, kit.lit('#ff4d3a'), 1.01, 0.028); belt.rotation.x = Math.PI / 2
    const voyager = kit.live(globe), tiny = kit.live(voyager); kit.area(tiny, '#7a3f2c', [[-0.24, -0.1], [0.12, -0.1], [0.3, 0], [0.12, 0.1], [-0.24, 0.1]], { h: 0.12, soft: false }); kit.rod(tiny, '#5e4735', [-0.1, 0.1, 0], [-0.1, 0.52, 0], 0.016); kit.box(tiny, '#fff6e4', 0.03, 0.3, 0.32, -0.08, 0.2, 0); const cargo = cask(tiny, 0.3); cargo.position.set(0.1, 0.2, 0)
    const SAIL = [2.2, 6.6]
    const latitude = (t: number) => 1.05 * Math.cos(part(t, SAIL[0], SAIL[1]) * TAU)
    secret('linie', linie, {
      seconds: 10.5,
      cues: [cue(0.9, wet(() => linie, 0.35, 1.75)), cue(1.5, () => sound.glide(300, 700, { dur: 0.5 })), cue(2.2, () => sound.tune('60 64 67 64 60 64 67 72 67 64', { bpm: 150, voice: 'wood', vol: 0.12 })), ...[3.3, 5.5].map((s) => cue(s, () => { sound.tune('84:.4 91:1', { bpm: 240, voice: 'glass', vol: 0.14 }); sparks.burst(linie.localToWorld(v3(0.35, 1.55, 2.9)), { n: 22, colors: ['#ff4d3a', '#ffd76a', '#ffffff'] }) })), cue(7.6, knock(41, 0.3)), cue(8.5, () => sound.hiss({ from: 700, to: 300, dur: 0.3, vol: 0.06 })), cue(9.1, () => { sound.tune('72:.5 76:.5 79:.5 84:1.5', { bpm: 260, voice: 'bell' }); sparks.burst(linie.localToWorld(v3(-0.7, 1.1, 0.2)), { n: 28, colors: ['#ffd76a', '#ffb23a', '#fff6dd'] }) })],
      play(t) {
        const up = hold(t, 0.8, 1.6, 7, 7.7), out = part(t, 1.1, 1.9), home = part(t, 6.9, 7.6)
        globe.visible = up > 0; globe.scale.setScalar(Math.max(0.01, 0.95 * up)); globe.position.y = lerp(-0.6, 1.1, up); globe.rotation.z = -0.12
        world.rotation.y = -0.2 - TAU * 1 * ramp(t, SAIL[0], SAIL[1])
        const lat = latitude(t), on = t > 1.9 && t < 6.9
        voyager.visible = on || (t > 1.6 && t < 7.2); voyager.position.set(0, Math.sin(lat) * 1.02, Math.cos(lat) * 1.02); voyager.rotation.x = Math.PI / 2 - lat - 0.5; tiny.rotation.z = 0.12 * Math.sin(t * 5); cargo.visible = on
        // The barrel hops over to the ship and back.
        const spot = v3(0, 0.29, 0), deck = v3(0.35, 2, 2.55), k = t < 4 ? out : 1 - home
        barrel.position.lerpVectors(spot, deck, k); barrel.position.y += 0.9 * (hop(t, 1.1, 1.9) + hop(t, 6.9, 7.6)); barrel.scale.setScalar(1.05 * lerp(1, 0.3, k)); barrel.visible = !on; barrel.rotation.z = TAU * (t < 4 ? out : home) * (out < 1 || (home > 0 && home < 1) ? 1 : 0) + 0.1 * boing(t, 7.6)
        const sip = hold(t, 8.2, 8.5, 8.9, 9.1), yes = hold(t, 9.1, 9.2, 10.1, 10.3); taster.armR.rotation.x = -0.6 - 1.7 * sip; taster.armR.rotation.z = 0.2 - 0.6 * sip + 2 * yes; taster.head.rotation.x = -0.45 * sip; taster.g.position.y = 0.25 * yes * Math.abs(Math.sin(t * 9)); taster.armL.rotation.z = -2.2 * yes; taster.g.rotation.y = 0.5 + 0.4 * hold(t, 1, 1.5, 7, 7.5)
      },
      idle(t) { barrel.rotation.z = 0.1 * Math.sin(t * 1.6); taster.head.rotation.y = 0.45 + 0.1 * Math.sin(t) },
      focus: 0.23, look: [-0.05, 0.9, 0.9], photo: 5.5,
    })

    // ---------- the church that stepped aside ----------
    // It stands on the south side of Innherredsveien, and moved away from it: to the right on this drawing.
    const CX = -6.05, CZ = -3.3, CY = Y(CX, CZ) + 0.02, step = 1.35, parish = kit.live(root, CX, CY, CZ); parish.rotation.y = 0.7
    /** How much higher the ground is at a spot beside the church than where it stands. */
    const rise = (x: number, z: number) => Math.max(0, Y(CX + x * 0.765 + z * 0.644, CZ - x * 0.644 + z * 0.765) + 0.03 - CY)
    const kirk = kit.live(parish), white = '#f6efe0'
    kit.disk(kirk, '#8f867e', 0.86, 0.12, 0, 0, 0, 0.86, 8); kit.disk(kirk, white, 0.8, 0.85, 0, 0.1, 0, 0.8, 8); kit.cone(kirk, '#4d5560', 0.98, 0.62, 0, 0.95, 0, 8); kit.disk(kirk, white, 0.27, 0.34, 0, 1.34, 0, 0.27, 8); kit.cone(kirk, '#4d5560', 0.36, 0.72, 0, 1.68, 0, 8); kit.ball(kirk, '#e2b04a', 0.05, 0, 2.43, 0); kit.rod(kirk, '#e2b04a', [0, 2.4, 0], [0, 2.68, 0], 0.016); kit.rod(kirk, '#e2b04a', [-0.08, 2.58, 0], [0.08, 2.58, 0], 0.016)
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.0001, g = kit.group(kirk); g.rotation.y = a + Math.PI / 8; if (i === 7) { kit.box(g, '#7a3f35', 0.28, 0.5, 0.05, 0, 0.1, 0.74); kit.cut(g, '#4d5560', [[-0.2, 0], [0.2, 0], [0, 0.14]], 0.12, 0, 0.62, 0.75) } else { kit.box(g, '#cdbf9f', 0.24, 0.45, 0.03, 0, 0.33, 0.735); kit.box(g, kit.window, 0.18, 0.38, 0.05, 0, 0.365, 0.735) } }
    const logs = [0, 1, 2, 3].map((i) => { const l = kit.live(parish, -0.6 + i * 0.45, 0.06, 0); kit.rod(l, '#9c6b42', [0, 0, -1.05], [0, 0, 1.05], 0.07); return l })
    const pullers = [['#5b7f9a', '#6d4630'], ['#c8503c', '#2b2024'], ['#7a9a5a', '#e0b04a']].map(([coat, hair]) => kit.person(parish, 0, 0, 0, { coat, hair, size: 1.35, turn: Math.PI / 2 }))
    const cord = kit.live(parish); kit.rod(cord, '#d9b98a', [0, 0.45, 0], [1.7, 0.4, 0], 0.022)
    const priest = kit.person(parish, 0, 0, 0, { coat: '#22202b', trousers: '#22202b', hair: '#cfc6b8', size: 1.4 }); kit.disk(priest.g, '#ffffff', 0.09, 0.03, 0, 0.33, 0, 0.07, 12)
    const truck = kit.live(parish); kit.box(truck, '#3f7a5a', 0.4, 0.42, 0.42, 0.4, 0.12, 0); kit.box(truck, '#bfe0ea', 0.05, 0.16, 0.34, 0.59, 0.33, 0); kit.box(truck, '#8a6a4c', 0.8, 0.12, 0.46, -0.2, 0.16, 0); for (const x of [-0.42, -0.12]) kit.box(truck, '#c89a5e', 0.24, 0.22, 0.34, x, 0.28, 0); for (const x of [-0.4, 0.4]) for (const z of [-0.2, 0.2]) kit.disk(truck, dark, 0.11, 0.06, x, 0.11, z - 0.03, 0.11, 12).rotation.x = Math.PI / 2
    act('church', parish, {
      seconds: 10.5,
      cues: [cue(0.7, () => sound.tune('58:.5 58:1', { bpm: 170, voice: 'brass', vol: 0.12 })), cue(1.7, () => sound.glide(120, 260, { dur: 0.5, type: 'sawtooth', vol: 0.06 })), ...[2.6, 3.3, 4, 4.7].map((s, i) => cue(s, () => { sound.note(79 - (i % 2) * 5, { voice: 'bell', dur: 0.9 }); knock(34, 0.25)() })), cue(5.6, () => sound.tune('58:.4 62:.8', { bpm: 170, voice: 'brass', vol: 0.12 })), cue(7.5, () => sound.glide(300, 520, { dur: 0.35 })), cue(8.7, () => { sound.tune('67 72 76', { bpm: 200, voice: 'organ' }); sparks.burst(kirk.localToWorld(v3(0, 2.5, 0)), { n: 24 }) })],
      play(t) {
        const lift = hold(t, 1.7, 2.2, 5, 5.3) + 0.0, go = ramp(t, 2.4, 5) * (1 - ramp(t, 9.5, 10.4)), moving = hold(t, 2.4, 2.6, 4.8, 5)
        kirk.position.set(step * go, 0.13 * lift + 0.6 * rise(step * go, 0) * go, 0); kirk.rotation.z = 0.035 * moving * Math.sin(t * 9); kirk.rotation.y = 0.0
        logs.forEach((l, i) => { l.visible = lift > 0.05; l.position.x = -0.6 + i * 0.45 + step * go * 0.6; l.rotation.z = -go * 12 })
        pullers.forEach((p, i) => { const a = hold(t, 1.2 + i * 0.1, 1.6 + i * 0.1, 5.7, 6.1); p.g.visible = a > 0; p.g.scale.setScalar(1.35 * Math.max(0.01, a)); p.g.position.set(1.2 + i * 0.33 + step * go, rise(1.2 + i * 0.33 + step * go, 0.75), 0.75 + 0.1 * i); p.walk(t * 6, 0.5 * moving); p.armL.rotation.x = p.armR.rotation.x = 1.1; p.g.rotation.x = 0; p.g.rotation.z = -0.3 * moving })
        cord.visible = t > 1.5 && t < 5.4; cord.position.set(0.65 + step * go - 0.3, 0.08 + rise(1.5 + step * go, 0.75), 0.72)
        const drive = part(t, 0.1, 0.9), pass = ramp(t, 5.5, 7), tx = lerp(-1.1, -1.1, drive); truck.visible = t > 0 && pass < 1; truck.rotation.y = Math.PI / 2; truck.scale.setScalar(1.15 * Math.max(0.01, drive * (1 - part(t, 6.7, 7)))); truck.position.set(lerp(tx, -0.75, pass), 0.03 * Math.abs(Math.sin(t * 14)), lerp(lerp(2.3, 1.35, drive), -2.2, pass))
        const late = part(t, 6.3, 7.3), dash = part(t, 8, 8.7); priest.g.visible = late > 0 && t < 9.5 && dash < 1; priest.g.scale.setScalar(1.4); priest.g.position.set(lerp(-1.9, -0.35, late) + dash * (step + 0.05), 0.02 + rise(lerp(-1.9, -0.35, late) + dash * step, 1.1), 1.1); priest.g.rotation.y = late < 1 || dash > 0 ? Math.PI / 2 : Math.PI + 0.9 * Math.sin((t - 7.3) * 7); priest.walk(t * 16, late < 1 || dash > 0 ? 0.9 : 0); if (late >= 1 && dash === 0) priest.armL.rotation.z = -1.4, priest.armR.rotation.z = 1.4; else priest.armL.rotation.z = priest.armR.rotation.z = 0
      },
      focus: 0.26, look: [0.6, 0.9, 0.3], photo: 4,
    })

    // ---------- the fortress ----------
    const FY = Y(FX, FZ) - 0.12, fort = kit.group(root, FX, FY, FZ), chalk = '#f7f3ea'
    // Five uneven points, like the real walls: north-west, north, east, south-east and south-west.
    const star: [number, number][] = [[-0.5, 1.45], [-3, 1.75], [-2.55, 0.5], [-3.35, -1.2], [-2, -1.6], [-1.6, -3], [-0.2, -1.75], [1.9, -2.1], [1.5, -0.1], [2.5, 1.7]]
    kit.area(fort, '#a49b90', star, { y: -1.9, h: 2.27, soft: false }); kit.area(fort, '#8db765', star.map(([x, z]) => [x * 0.93, z * 0.93]), { y: 0.3, h: 0.12, soft: false }); kit.disk(fort, '#d3c8b6', 1.2, 0.03, 0, 0.42, 0)
    const keep = kit.group(fort, 0, 0.42, -0.1)
    kit.box(keep, chalk, 1.7, 1.75, 1.45); kit.box(keep, '#ddd6c8', 1.78, 0.07, 1.53, 0, 0.75, 0); kit.box(keep, '#ddd6c8', 1.8, 0.08, 1.55, 0, 1.72, 0)
    const lid = kit.cone(keep, '#5a5f68', 1.42, 0.75, 0, 1.78, 0, 4); lid.geometry.rotateY(Math.PI / 4); lid.scale.set(1, 1, 0.87); kit.box(keep, chalk, 0.34, 0.4, 0.34, 0, 2.35, 0); const cap = kit.cone(keep, '#5a5f68', 0.32, 0.34, 0, 2.75, 0, 4); cap.geometry.rotateY(Math.PI / 4)
    for (const x of [-0.55, 0, 0.55]) for (const y of [0.3, 1.1]) if (x || y > 1) { kit.box(keep, '#ddd6c8', 0.27, 0.32, 0.03, x, y - 0.03, 0.725); kit.box(keep, y > 1 ? kit.window : '#3a3640', 0.19, 0.24, 0.05, x, y, 0.725) }
    for (const s of [-1, 1]) for (const z of [-0.35, 0.35]) kit.box(keep, kit.window, 0.05, 0.22, 0.17, s * 0.85, 1.1, z)
    kit.box(keep, '#6d4630', 0.32, 0.48, 0.05, 0, 0, 0.73); kit.halo(root, '#ffe2a8', 4.2, FX, FY + 1.5, FZ + 0.9, { strength: 0.35 })
    kit.flag(fort, 1.35, 0.4, 0.7, { h: 1.9 })

    const threat = kit.live(root, FX, FY, FZ), guns = kit.live(threat), lens = kit.live(threat)
    star.forEach(([x, z], i) => { const [u, w] = star[(i + 1) % 10]; for (const k of [0.3, 0.7]) { const a = lerp(x, u, k), b = lerp(z, w, k); if (b < -0.2 && Math.hypot(a + 2.3, b + 0.95) < 1.15) continue; const m = kit.live(guns, a, 0.44, b), g = kit.group(m); g.rotation.y = -Math.atan2(b, a); kit.rod(g, '#2b2a33', [-0.32, 0.07, 0], [0.18, 0.09, 0], 0.075); kit.box(g, '#8a5a3a', 0.26, 0.09, 0.18, -0.16, -0.03, 0); m.userData.dir = Math.atan2(b, a) } }) // none in front of the chapel
    // The ones that face the enemy, in the east, come out first.
    const gunList = ([...guns.children] as T.Object3D[]).sort((a, b) => a.position.z - b.position.z), gunHome = gunList.map((g) => g.position.clone())
    const soldier = (p: T.Object3D, coat: string) => { const g = kit.live(p); kit.lathe(g, coat, [[0, 0.1], [0.13, 0.1], [0.1, 0.32], [0, 0.35]], 0, 0, 0, 9); kit.box(g, '#e8c65a', 0.13, 0.12, 0.09, 0, 0, 0); kit.ball(g, '#f0c09a', 0.085, 0, 0.42, 0); kit.cone(g, '#22252f', 0.14, 0.1, 0, 0.46, 0, 3); return g }
    const siege = Array.from({ length: 12 }, () => { const s = soldier(threat, '#2f5a94'); kit.rod(s, '#8a6a4c', [0.13, 0.1, 0], [0.13, 0.75, 0], 0.014); return s })
    const general = kit.person(threat, 0, 0, 0, { coat: '#24487c', trousers: '#e8c65a', hair: '#e9e4da', size: 1.5 }); kit.cone(general.head, '#22252f', 0.15, 0.1, 0, 0.13, 0, 3); const scope = kit.live(general.armR, 0.03, -0.15, 0); kit.rod(scope, '#e2b04a', [0, 0, 0], [0, -0.3, 0], 0.03)
    const stand = (x: number, z: number) => Y(FX + x, FZ + z) - FY + 0.02
    // They came from the east, up the back of the hill, so that is where the camera goes. From there the whole city lies behind the walls.
    const COME = [2.6, 5.6], GO = [11, 14], RUN = 7.4
    act('fort', threat, {
      seconds: 14.2,
      cues: [...Array.from({ length: 8 }, (_, i) => cue(COME[0] + i * 0.36, () => { knock(38, 0.2)(); sound.hiss({ from: 2500, to: 1800, dur: 0.07, vol: 0.05 }) })), cue(6.2, () => sound.glide(300, 420, { dur: 0.5 })), ...[0, 1, 2, 3, 4, 5].map((i) => cue(RUN + 0.1 + i * 0.26, knock(48 - i * 2, 0.3))), cue(10.1, () => sound.tune('64 60:2', { bpm: 170, voice: 'brass', vol: 0.08 })), ...Array.from({ length: 8 }, (_, i) => cue(GO[0] + 0.2 + i * 0.3, knock(40, 0.16)))],
      play(t) {
        const come = ramp(t, COME[0], COME[1]), leave = ramp(t, GO[0], GO[1]), k = come * (1 - leave), here = t > COME[0] && t < GO[1] - 0.05, walk = hold(t, COME[0], COME[0] + 0.2, COME[1] - 0.2, COME[1]) + hold(t, GO[0], GO[0] + 0.2, GO[1] - 0.2, GO[1]), back = Math.PI * ramp(t, GO[0] - 0.3, GO[0] + 0.1)
        siege.forEach((s, i) => {
          const file = i % 6, row = i < 6 ? 0 : 1, x = lerp(-1.1 + file * 0.34, -0.9 + file * 0.42, k), z = lerp(-5.6, -4.05, k) - row * 0.45 - 0.1 * file
          s.visible = here; s.position.set(x, stand(x, z) + 0.06 * walk * Math.abs(Math.sin(t * 9 + row)), z); s.scale.setScalar(1.25 * Math.max(0.01, Math.min(1, k * 6))); s.rotation.set(-0.25 * hold(t, 9, 9.3, 10, 10.4), back, 0)
        })
        const gx = lerp(1.2, 1.85, k), gz = lerp(-5.5, -3.9, k); general.g.visible = here; general.g.position.set(gx, stand(gx, gz), gz); general.g.scale.setScalar(1.5 * Math.max(0.01, Math.min(1, k * 6))); general.g.rotation.y = back - 0.2 * k; general.walk(t * 9, 0.6 * walk)
        const peer = hold(t, 6, 6.4, 9.1, 9.4); if (peer) general.armR.rotation.x = -1.75 * peer; general.head.rotation.set(0, peer * 0.5 * Math.sin((t - 7) * 1.8) + 0.6 * hold(t, 9.7, 9.8, 10.6, 10.8) * Math.sin(t * 13), 0)
        gunList.forEach((g, i) => { const s = RUN + i * 0.13, out = ramp(t, s, s + 0.25) * (1 - ramp(t, 13.2, 14)), d = g.userData.dir as number; g.position.set(gunHome[i].x + Math.cos(d) * 0.28 * out, gunHome[i].y + 0.03 * hop(t, s, s + 0.3), gunHome[i].z + Math.sin(d) * 0.28 * out); g.scale.setScalar(1 + 0.5 * out) })
        const east = ramp(t, 1.3, 4); lens.position.set(lerp(0.2, 0.8, east), lerp(1.3, 0.35, east), lerp(0.8, -3, east))
      },
      focus: 0.35, look: lens, walk: [[0, 0, 27, 0.8], [1.3, 0, 27, 0.8], [4.6, 152, 25, 1.04]], photo: 9,
    })

    // ---------- the fire alarm ----------
    // The fire battery stood here, on the corner towards the city.
    const AX = FX - 1.6, AZ = FZ + 1.05, AY = FY + 0.42
    const watch = kit.live(root, AX, AY + 0.02, AZ); kit.disk(watch, '#a49b90', 0.42, 0.12, 0, -0.06, 0, 0.42, 10)
    const cannon = kit.live(watch, 0.05, 0.06, 0.05); cannon.rotation.y = -2.0; kit.rod(cannon, '#2b2a33', [-0.25, 0.2, 0], [0.42, 0.32, 0], 0.085); kit.ball(cannon, '#2b2a33', 0.09, -0.26, 0.2, 0); kit.box(cannon, '#8a5a3a', 0.42, 0.1, 0.2, -0.08, 0.06, 0); for (const z of [-0.14, 0.14]) for (const x of [-0.18, 0.12]) kit.disk(cannon, '#5e4735', 0.085, 0.05, x, 0.085, z - 0.025, undefined, 10).rotation.x = Math.PI / 2
    const guardman = kit.person(watch, 0.48, 0.02, 0.12, { coat: '#a83f33', trousers: '#33394a', hair: '#8a4a2c', size: 1.3, turn: -0.5 }); kit.disk(guardman.head, '#22252f', 0.1, 0.12, 0, 0.11, 0, 0.09)
    const lamp = kit.live(guardman.armL, -0.03, -0.17, 0); kit.box(lamp, kit.glow('#ffb84a', '#c9a35a', 1.6), 0.07, 0.1, 0.07, 0, -0.11, 0); kit.halo(lamp, '#ffb84a', 0.9, 0, -0.06, 0, { strength: 0.6 })
    // The house with the hot chimney, and everybody who comes running.
    const HX = 7.1, HZ = -0.5, HY = Y(HX, HZ) + 1.15, blaze = kit.live(watch, HX - AX + 0.15, HY - AY + 0.2, HZ - AZ + 0.1)
    const flames = [0, 1, 2, 3, 4].map((i) => { const f = kit.live(blaze, (i - 2) * 0.13, 0, 0.12 * (i % 2)); kit.cone(f, kit.lit(i % 2 ? '#ffb02e' : '#ff6a2a'), 0.13, 0.5, 0, 0, 0, 7); return f }); const heat = kit.halo(blaze, '#ff8a3a', 3, 0, 0.3, 0.2, { strength: 0.9 })
    const crew = ['#e9dcc0', '#8fb0c4', '#d98a62', '#b8c98a', '#e0b0c0', '#e8d08a'].map((coat) => { const g = kit.live(watch); kit.lathe(g, coat, [[0, 0], [0.14, 0], [0.08, 0.3], [0, 0.33]], 0, 0, 0, 9); kit.ball(g, '#f0c09a', 0.09, 0, 0.4, 0); kit.cone(g, '#fff6e4', 0.085, 0.2, 0, 0.45, 0, 8); return g })
    const pail = kit.live(watch); kit.disk(pail, '#9c6b42', 0.075, 0.13, 0, 0, 0, 0.1, 10); kit.disk(pail, '#8ccbe0', 0.09, 0.012, 0, 0.12, 0)
    const jet = kit.live(watch); kit.ball(jet, kit.lit('#9adcf0'), 0.2, 0, 0, 0, 0.12); kit.ball(jet, '#d6f4fb', 0.1, 0.12, 0.05, 0)
    const chain = [0, 1, 2, 3, 4, 5].map((i) => { const x = lerp(8.3, 7.95, i / 5) + 0.12 * Math.sin(i * 0.9 + 2.2), z = lerp(3.6, 0.2, i / 5); return v3(x - AX, Y(x, z) - AY + 0.06, z - AZ) })
    const glows = [0, 2.5, 5].map((i) => { const c = chain[Math.round(i)], g = kit.live(watch, c.x + 0.25, c.y + 0.3, c.z + 0.35); kit.halo(g, '#ffc880', 1.9, 0, 0, 0, { strength: 0.55 }); return g })
    const PASS = [4, 6.4], mouth = () => cannon.localToWorld(v3(0.5, 0.33, 0))
    secret('alarm', watch, {
      when: 'night', otherwise: 'The watchman is asleep beside his cannon. Come back when the city is dark.',
      seconds: 9.6,
      cues: [cue(0.4, () => sound.hiss({ from: 500, to: 1400, dur: 1.2, vol: 0.1 })), ...[1.5, 2.3].map((s) => cue(s, () => { sound.note(26, { voice: 'wood', vol: 0.5, dur: 0.8 }); sound.hiss({ from: 400, to: 80, dur: 0.9, vol: 0.4 }); sparks.burst(mouth(), { n: 34, colors: ['#ffcf6a', '#e8e4de', '#bdb8b2'], up: 0.9, speed: 1.5, gravity: 0.3, size: 0.1 }) })), ...Array.from({ length: 6 }, (_, i) => cue(4 + i * 0.44, () => sound.note(60 + i * 2, { voice: 'wood', vol: 0.18, dur: 0.15 }))), cue(7.1, () => { sound.hiss({ from: 4000, to: 500, dur: 1, vol: 0.3 }); sparks.burst([HX + 0.15, HY + 0.4, HZ + 0.2], { n: 44, colors: ['#9adcf0', '#ffffff', '#d8d4ce'], up: 2 }) }), cue(7.8, () => sound.tune('67:.5 72:.5 76:1.5', { bpm: 240, voice: 'bell' }))],
      play(t) {
        const fire = ramp(t, 0.3, 1) * (1 - ramp(t, 7, 7.3)); blaze.visible = fire > 0.01
        flames.forEach((f, i) => f.scale.set(Math.max(0.01, fire), Math.max(0.01, fire * (0.8 + 0.45 * Math.sin(t * 13 + i * 2))), Math.max(0.01, fire))); heat.scale.setScalar(Math.max(0.01, 3 * fire * (1 + 0.1 * Math.sin(t * 17))))
        cannon.position.set(0.05, 0.06, 0.05); const kick = 0.22 * (boing(t, 1.5, 9, 5) + boing(t, 2.3, 9, 5)); cannon.position.x += Math.cos(2) * -kick * -1; cannon.position.z -= Math.sin(2) * kick
        guardman.armR.rotation.x = -1.5 * hold(t, 0.9, 1.3, 2.5, 2.8); guardman.armL.rotation.x = -0.3 - 1.5 * hold(t, 0.6, 0.9, 7.5, 8); guardman.g.position.y = 0.02 + 0.16 * hold(t, 7.7, 7.8, 8.8, 9) * Math.abs(Math.sin(t * 9))
        crew.forEach((c, i) => { const s = 2.5 + 0.17 * i, a = part(t, s, s + 0.35) * (1 - part(t, 8.9, 9.4)), mine = lerp(PASS[0], PASS[1], i / 5); c.visible = a > 0; c.position.copy(chain[i]); c.position.y += 0.35 * hop(t, s, s + 0.4) + 0.14 * hop(t, mine - 0.2, mine + 0.25) + 0.16 * hold(t, 7.5, 7.6, 8.7, 8.9) * Math.abs(Math.sin(t * 9 + i)); c.scale.setScalar(1.6 * Math.max(0.01, a)) }); glows.forEach((g) => (g.visible = t > 2.6 && t < 9.2))
        const k = part(t, PASS[0], PASS[1]) * 5, i = Math.min(4, Math.floor(k)), f = k - i; pail.visible = t > 3.7 && t < 8.9; pail.position.lerpVectors(chain[i], chain[i + 1], f); pail.position.y += 0.4 + 0.22 * Math.sin(f * Math.PI); pail.position.x += 0.2; pail.rotation.z = 1.2 * hold(t, 6.5, 6.7, 7.2, 7.4); pail.scale.setScalar(1.3)
        const w = part(t, 6.6, 7.1); jet.visible = w > 0 && w < 1; jet.position.lerpVectors(chain[5], blaze.position, w); jet.position.y += 0.6 * (1 - w) + 0.6 * Math.sin(w * Math.PI)
      },
      idle(t) { guardman.head.rotation.y = 0.5 * Math.sin(t * 0.8); guardman.armL.rotation.x = -0.3 + 0.15 * Math.sin(t * 1.5) },
      focus: 0.37, look: [-1.2, -0.7, 1.6], photo: 6,
    })

    // ---------- the names in the chapel ----------
    // Inside the walls, north-east of the tower.
    const MX = FX - 2.3, MZ = FZ - 0.95, MY = FY + 0.42, quiet = kit.live(root, MX, MY, MZ)
    kit.ball(quiet, '#86ae60', 0.85, 0, -0.02, -0.25, 0.85, 0.6); kit.box(quiet, '#b3aa9e', 1.02, 0.78, 0.35, 0, -0.1, 0.15); kit.cut(quiet, '#b3aa9e', [[-0.51, 0], [0.51, 0], [0.3, 0.22], [0, 0.32], [-0.3, 0.22]], 0.35, 0, 0.67, 0.15); kit.box(quiet, '#3b2f2c', 0.34, 0.5, 0.03, -0.2, 0, 0.33); kit.box(quiet, '#d9c9a0', 0.3, 0.36, 0.03, 0.24, 0.22, 0.33); for (let i = 0; i < 5; i++) kit.box(quiet, '#7d705a', 0.21, 0.018, 0.035, 0.24, 0.27 + i * 0.055, 0.335)
    const doorGlow = kit.live(quiet, -0.2, 0, 0.35); kit.box(doorGlow, kit.lit('#ffd28a'), 0.28, 0.46, 0.02); const glow = kit.halo(quiet, '#ffc46a', 1.5, -0.2, 0.3, 0.5, { strength: 0.5, always: true })
    const mourners = [['#33394a', '#cfc6b8'], ['#5a4a5a', '#6d4630'], ['#3f5a52', '#e0b04a']].map(([coat, hair], i) => kit.person(quiet, 0, 0, 0, { coat, trousers: '#2b2a33', hair, size: i === 2 ? 0.95 : 1.3 }))
    const wreath = kit.live(quiet); kit.ring(wreath, '#3f6f45', 0.12, 0.04); for (let i = 0; i < 5; i++) kit.ball(wreath, '#c8372d', 0.03, Math.cos(i * 1.26) * 0.12, Math.sin(i * 1.26) * 0.12, 0.035)
    const candles = [0, 1, 2, 3, 4].map((i) => { const c = kit.live(quiet, -0.02 + i * 0.13, 0, 0.5 + 0.03 * (i % 2)); kit.disk(c, '#fff6e4', 0.024, 0.1); kit.ball(c, kit.lit('#ffcf6a'), 0.028, 0, 0.13, 0, 0.045); return c })
    act('memorial', quiet, {
      seconds: 11, solo: true, // a memorial
      cues: [cue(0.6, () => sound.note(55, { voice: 'bell', dur: 2.5, vol: 0.12 })), cue(3.6, () => sound.note(55, { voice: 'bell', dur: 2.5, vol: 0.12 })), cue(4.4, () => sound.tune('60:2 64:2 67:2 65:2 64:4', { bpm: 100, voice: 'organ', vol: 0.05 })), ...[5, 5.4, 5.8, 6.2, 6.6].map((s) => cue(s, () => sound.note(84, { voice: 'glass', vol: 0.03 })))],
      play(t) {
        const here = ramp(t, 0.2, 2.8), away = ramp(t, 9.2, 10.8), lay = ramp(t, 3, 3.9), bow = hold(t, 4.4, 5, 8.3, 8.9)
        mourners.forEach((p, i) => { const x1 = [0.3, -0.45, -0.12][i], z1 = [0.98, 1.05, 1.2][i], k = here * (1 - away), x = lerp(x1 + 1.3, x1, k), z = lerp(z1 + 1.1, z1, k); p.g.visible = t > 0 && t < 10.9; p.g.position.set(x, 0.03, z); p.g.scale.setScalar((i === 2 ? 0.95 : 1.3) * Math.max(0.01, Math.min(1, k * 5))); p.g.rotation.y = lerp(-2.4, Math.PI - (i === 0 ? 0 : -0.15), ramp(t, 2.4, 2.9)) + 2.9 * ramp(t, 9, 9.4); p.walk(t * 7, 0.5 * (hold(t, 0.2, 0.5, 2.5, 2.8) + hold(t, 9.3, 9.5, 10.6, 10.8))); p.head.rotation.x = 0.6 * bow; if (i === 0) p.armL.rotation.x = p.armR.rotation.x = -1.2 * (1 - ramp(t, 3.7, 4)) * (t < 5 ? 1 : 0); if (i === 0) p.g.rotation.x = 0.35 * hop(t, 3, 4) * -1 * -1 })
        const h = mourners[0].g.position; wreath.visible = t > 0.2 && t < 10.5; wreath.position.set(lerp(h.x - 0.05, 0.27, lay), lerp(h.y + 0.4, 0.13, lay), lerp(h.z - 0.25, 0.42, lay)); wreath.rotation.x = -0.2 * lay; wreath.scale.setScalar(Math.max(0.01, 1.15 * Math.min(1, part(t, 0.2, 0.6)) * (1 - part(t, 10, 10.4))))
        candles.forEach((c, i) => { const a = part(t, 5 + i * 0.4, 5.3 + i * 0.4) * (1 - part(t, 10.2, 10.8)); c.visible = a > 0; c.scale.setScalar(Math.max(0.01, a * 1.3)) })
        const light = hold(t, 4.2, 5.5, 9.5, 10.8); doorGlow.visible = light > 0.05; glow.visible = light > 0.01; glow.scale.setScalar(Math.max(0.01, 1.7 * light))
      },
      focus: 0.19, look: [0.1, 0.45, 0.6],
    })

    // ---------- the long way home ----------
    // The mountains are 100 kilometres away. For this one show they come drifting in over the roofs from the south-east, and go home again.
    const OX = 5.5, OZ = -8.15, OY = Y(OX, OZ)
    const stone = kit.live(root, OX, OY, OZ); kit.cut(stone, '#8b8d92', [[-0.2, -0.1], [0.2, -0.1], [0.17, 0.62], [0.05, 0.78], [-0.12, 0.7]], 0.17); kit.box(stone, '#d9d6cf', 0.2, 0.03, 0.02, 0, 0.42, 0.09); kit.box(stone, '#d9d6cf', 0.03, 0.2, 0.02, 0, 0.32, 0.09); kit.box(stone, '#77797e', 0.5, 0.08, 0.36, 0, -0.03, 0)
    kit.disk(stone, '#ffffff', 0.62, 0.05, 0, -0.04, 0, 0.5, 14); kit.ball(stone, '#ffffff', 0.13, 0.02, 0.74, 0, 0.06, 0.12); kit.disk(stone, '#fff6e4', 0.03, 0.12, 0.33, 0, 0.16); kit.ball(stone, kit.lit('#ffcf7a'), 0.032, 0.33, 0.16, 0.16, 0.055); kit.halo(stone, '#ffc46a', 0.9, 0.33, 0.18, 0.2, { strength: 0.5 })
    const peak = kit.live(stone), crag = kit.group(peak); crag.scale.y = 0.36; kit.island(crag, { r: 3.3, top: '#e9f0f4', soil: '#a3abb0', rock: '#75787c' })
    const alp = { colors: ['#e9f0f4', '#a9b3b9', '#dfe8ed', '#f8fbfd', '#ffffff'], rough: 0.24, rim: 3.25 }
    const ridges = [kit.hill(peak, 0.1, -0.2, 2.9, 3, { ...alp, peak: 1.25, seed: 8 }), kit.hill(peak, -1.75, -1.1, 1.9, 1.9, { ...alp, peak: 1.2, seed: 3 }), kit.hill(peak, 1.7, -1.3, 1.8, 1.5, { ...alp, peak: 1.2, seed: 5 })], slope = (x: number, z: number) => Math.max(...ridges.map((h) => h(x, z)))
    const trail = new T.CatmullRomCurve3([[2.4, 1.5], [1.7, 2.05], [0.7, 2.1], [-0.5, 1.8], [-1, 1.15], [-0.15, 0.75], [0.7, 0.5], [0.55, -0.15]].map(([x, z]) => v3(x, 0, z)))
    const column = Array.from({ length: 14 }, (_, i) => soldier(peak, i % 3 ? '#4a5f80' : '#5d6470')), flameOf = column.map(() => { const c = kit.live(peak); kit.ball(c, kit.lit('#ffcf7a'), 0.05, 0, 0.09, 0, 0.08); kit.halo(c, '#ffc46a', 0.55, 0, 0.1, 0, { strength: 0.5, always: true }); return c })
    const flakes = Array.from({ length: 34 }, (_, i) => { const f = kit.live(stone); kit.ball(f, '#ffffff', 0.035 + 0.03 * dice(i, 4)); return f })
    const ends = column.map((_, i) => (i % 2 ? 9 : 4.2 + 3 * dice(i, 9))), walkAt = (i: number, t: number) => part(t, -1.6 + 0.24 * i - 1.2, 9.6 + 0.24 * i)
    secret('march', stone, {
      seconds: 15.4, solo: true, // people died here, and the mountain hangs over the roofs
      cues: [cue(0.2, () => sound.hiss({ from: 300, to: 700, dur: 4, vol: 0.13 })), cue(5.6, () => sound.hiss({ from: 700, to: 350, dur: 5, vol: 0.16 })), cue(3, () => sound.tune('45:4 48:4 47:4 45:6', { bpm: 95, voice: 'organ', vol: 0.06 })), ...[10.6, 12.2].map((s) => cue(s, () => sound.note(57, { voice: 'bell', dur: 2.6, vol: 0.09 })))],
      play(now) {
        const here = ramp(now, 0.1, 2.2) * (1 - ramp(now, 13.7, 15.3)), away = 1 - here
        peak.visible = here > 0; peak.position.set(-1.2 + 8 * away, 3.3 + 1.8 * away + 0.06 * Math.sin(now * 1.1) * here, -1.9 - 6 * away); peak.scale.setScalar(Math.max(0.01, Math.min(1, here * 1.25)))
        const t = Math.max(0, now - 2), p = v3(0, 0, 0), over = ramp(t, 11, 11.8)
        column.forEach((s, i) => {
          const stop = ends[i], k = walkAt(i, Math.min(t, stop)); trail.getPointAt(k, p); const d = trail.getTangentAt(k), show = Math.min(1, k * 9)
          // Nobody is seen to fall. A light stays where each one stopped.
          const lost = i % 2 ? 0 : part(t, stop + 0.3, stop + 1.1), y = slope(p.x, p.z)
          s.visible = t > 0 && k > 0 && lost < 1 && over < 1; s.position.set(p.x, y + (t < stop ? 0.04 * Math.abs(Math.sin(t * 6 + i)) : 0), p.z); s.rotation.y = Math.atan2(d.x, d.z); s.rotation.x = 0.22; s.scale.setScalar(1.15 * Math.max(0.01, show * (1 - lost) * (1 - over)))
          const f = flameOf[i]; f.visible = lost > 0 && over < 1; f.position.set(p.x, y + 0.05, p.z); f.scale.setScalar(Math.max(0.01, 1.3 * lost * (1 - over)))
        })
        const storm = hold(t, 0.8, 2, 8, 9.8)
        flakes.forEach((f, i) => { const u = (t * (0.35 + 0.25 * dice(i, 1)) + dice(i, 2)) % 1; f.visible = storm > 0.02; f.position.set(1.7 - 5.8 * u, 5.9 - 2.2 * u + 0.9 * dice(i, 3), -2 + 3 * dice(i, 6)); f.scale.setScalar(Math.max(0.01, storm)) })
      },
      // At rest it snows on this one stone, and nowhere else.
      idle(t) { flakes.forEach((f, i) => { const u = (t * (0.16 + 0.08 * dice(i, 1)) + dice(i, 2)) % 1; f.visible = i < 9; f.position.set(0.45 * Math.sin(i * 2.4 + t * 0.6), 1.7 - 1.7 * u, 0.4 * Math.cos(i * 1.7)); f.scale.setScalar(Math.max(0.01, 0.75 * Math.sin(u * Math.PI))) }) },
      focus: 0.38, look: [-1.2, 3.9, -1.4], photo: 11.4,
    })

    // ---------- Baklandet Skydsstation ----------
    const [BSX] = at(63.4274, 10.4033), inn = kit.group(root, BSX, G + 0.08, 6.05)
    kit.box(inn, '#8f867e', 2, 0.12, 1.05, 0, -0.08, 0)
    const long = kit.group(inn); long.rotation.y = Math.PI / 2; kit.house(long, '#b8432f', 0, 0, { w: 0.95, d: 1.95, h: 0.95, roof: '#6b5c5e', pitch: 0.6, floors: 1, door: false })
    kit.box(inn, '#fff4e2', 0.4, 0.66, 0.04, 0, 0, 0.48); kit.box(inn, '#3f6f5a', 0.33, 0.6, 0.06, 0, 0, 0.48); kit.sign(inn, 'SKYDSSTATION', 0.2, 0, 0.98, 0.56, { bg: '#24402f', ink: '#ffe3a0' })
    for (const s of [-1, 1]) { kit.box(inn, '#7a5a42', 0.34, 0.08, 0.1, s * 0.47, 0.22, 0.54); for (let i = 0; i < 4; i++) kit.ball(inn, ['#e4553d', '#f7d24a', '#f4a6c0'][i % 3], 0.045, s * 0.47 - 0.13 + i * 0.085, 0.33, 0.54) }
    const court = kit.live(root, BSX, G + 0.08, 6.95), cloth = kit.live(court, -0.75, 0, 0.05)
    kit.rod(cloth, '#7a5a42', [-0.22, 0, 0], [-0.22, 0.3, 0], 0.03); kit.rod(cloth, '#7a5a42', [0.22, 0, 0], [0.22, 0.3, 0], 0.03); kit.box(cloth, '#ffffff', 0.62, 0.04, 0.4, 0, 0.3, 0); kit.box(cloth, '#c8372d', 0.63, 0.05, 0.05, 0, 0.297, 0.12); kit.box(cloth, '#c8372d', 0.63, 0.05, 0.05, 0, 0.297, -0.12)
    ;['#f4e3a0', '#e8b04a', '#d98a3a', '#fff6cf'].forEach((c, i) => { kit.disk(cloth, c, 0.035, 0.13, -0.24 + i * 0.09, 0.34, -0.08, undefined, 8); kit.disk(cloth, c, 0.014, 0.07, -0.24 + i * 0.09, 0.47, -0.08, undefined, 6) })
    const waffle = kit.live(cloth, 0.16, 0.35, 0.03); kit.disk(waffle, '#ffffff', 0.13, 0.012); for (let i = 0; i < 5; i++) kit.ball(waffle, '#e0a04a', 0.05, Math.cos(i * 1.257) * 0.055, 0.03, Math.sin(i * 1.257) * 0.055, 0.02); kit.box(waffle, '#9c6233', 0.08, 0.015, 0.06, 0, 0.045, 0)
    const cart = kit.live(court), horse = kit.live(cart, 0, 0, 0), hh = '#a8693c'
    kit.ball(horse, hh, 0.3, 0, 0.45, 0, 0.17, 0.15); for (const x of [-0.18, 0.18]) for (const z of [-0.08, 0.08]) kit.rod(horse, '#8a5430', [x, 0.4, z], [x, 0.03, z], 0.04)
    kit.tube(horse, '#f0dcb0', [[-0.27, 0.5, 0], [-0.38, 0.4, 0], [-0.37, 0.2, 0]], 0.04)
    const neck = kit.live(horse, 0.22, 0.52, 0); kit.rod(neck, hh, [0, 0, 0], [0.16, 0.26, 0], 0.085); kit.ball(neck, hh, 0.14, 0.26, 0.27, 0, 0.075, 0.07); kit.ball(neck, '#f3e2cd', 0.06, 0.36, 0.24, 0, 0.05, 0.055); for (const z of [-0.05, 0.05]) { kit.cone(neck, hh, 0.025, 0.08, 0.15, 0.33, z, 5); kit.ball(neck, '#14101a', 0.018, 0.28, 0.3, z * 1.35) } kit.box(neck, '#f0dcb0', 0.05, 0.28, 0.05, 0.02, 0.06, 0).rotation.z = -0.55
    const wagon = kit.live(cart); kit.box(wagon, '#8a6a4c', 0.72, 0.09, 0.42, -0.85, 0.28, 0); for (const z of [-0.2, 0.2]) { kit.box(wagon, '#6e523b', 0.72, 0.12, 0.03, -0.85, 0.36, z); kit.rod(wagon, '#6e523b', [-0.5, 0.36, z * 0.8], [0.15, 0.4, z * 0.8], 0.018); const w = kit.ring(wagon, '#5e4735', 0.19, 0.03, -0.85, 0.21, z * 1.25); w.userData.w = 1 } for (let i = 0; i < 3; i++) kit.ball(wagon, ['#d9b98a', '#c9a87a', '#e3c79a'][i], 0.16, -1.05 + i * 0.2, 0.46, 0, 0.13, 0.14)
    const farmer = kit.person(court, 0, 0, 0, { coat: '#6d7f4a', trousers: '#5a4a3a', hair: '#c9a25a', size: 1.3 }); kit.disk(farmer.head, '#5a4a3a', 0.13, 0.02, 0, 0.12, 0); kit.disk(farmer.head, '#5a4a3a', 0.08, 0.07, 0, 0.12, 0)
    const toll = kit.person(court, 0, 0, 0, { coat: '#2b2a33', trousers: '#2b2a33', hair: '#8a4a2c', size: 1.3 }); kit.disk(toll.head, '#22202b', 0.085, 0.16, 0, 0.12, 0); const purse = kit.live(toll.armR, 0.03, -0.17, 0); kit.ball(purse, '#c89a5e', 0.06, 0, 0, 0.03, 0.05)
    const tollSign = kit.live(court, -1.65, 0, 0.35); kit.rod(tollSign, '#7a5a42', [0, 0, 0], [0, 0.95, 0], 0.03); kit.sign(tollSign, '← TOLL', 0.24, 0, 0.85, 0.04, { bg: '#fff6df', ink: '#a8322a' })
    const hostess = kit.person(court, 0, 0, 0, { coat: '#c8503c', trousers: '#ffffff', hair: '#e0b04a', size: 1.3 }); kit.box(hostess.g, '#ffffff', 0.12, 0.15, 0.02, 0, 0.15, 0.1)
    const flower = kit.group(horse, 0, 0, 0); kit.ball(flower, '#5a3f2c', 0.12, -0.04, 0.6, 0, 0.04, 0.16)
    act('skyds', court, {
      seconds: 11.5,
      cues: [...Array.from({ length: 9 }, (_, i) => cue(0.3 + i * 0.28, () => { knock(72, 0.12)(); sound.note(66, { voice: 'wood', dur: 0.05, vol: 0.1, delay: 0.11 }) })), cue(3, () => sound.tune('62:.5 62:.5 67:1', { bpm: 190, voice: 'brass' })), cue(4, () => sound.tune('60 55:2', { bpm: 230, voice: 'wood', vol: 0.15 })), cue(5.3, () => sound.tune('76:.5 79:.5 84', { bpm: 230, voice: 'glass' })), cue(7.5, () => { sound.hiss({ from: 900, to: 300, dur: 0.3, vol: 0.2 }); knock(60)() }), cue(8.2, () => { sound.glide(500, 900, { dur: 0.3, type: 'sawtooth', vol: 0.05 }); sound.glide(900, 350, { dur: 0.6, delay: 0.3, type: 'sawtooth', vol: 0.05 }); sparks.burst(court.localToWorld(v3(-0.2, 1.1, 0.3)), { n: 24, colors: ['#ff8fa8', '#ffd76a', '#fff6dd'] }) })],
      play(t) {
        const roll = ramp(t, 0.2, 2.8), nearer = ramp(t, 4.6, 5.4), out = part(t, 10.5, 11.1), here = t > 0 && t < 11.1
        cart.visible = here; cart.position.set(lerp(3.1, 0.55, roll) - 0.2 * nearer, 0.03 * Math.abs(Math.sin(t * 11)) * hold(t, 0.2, 0.4, 2.5, 2.8), 0.55 - 0.1 * nearer); cart.rotation.y = Math.PI - 0.12 * nearer; cart.scale.setScalar(1.25 * Math.max(0.01, Math.min(1, roll * 8) * (1 - out)))
        const dip = hold(t, 7, 7.45, 7.6, 8); neck.rotation.z = -0.08 * Math.sin(t * 9) * hold(t, 0.2, 0.4, 2.5, 2.8) - 1.25 * dip; neck.rotation.y = -0.5 * dip
        waffle.visible = t < 7.5 || t > 11.2; waffle.scale.setScalar(1.25 * (t > 5 && t < 6 ? 1 + 0.4 * hop(t, 5.2, 5.8) : 1)); waffle.position.y = 0.35 + 0.3 * hop(t, 5.2, 5.8)
        farmer.g.visible = here; farmer.g.position.set(lerp(2.8, 0.35, roll), 0, 1); farmer.g.scale.setScalar(1.3 * Math.max(0.01, Math.min(1, roll * 8) * (1 - out))); farmer.g.rotation.y = lerp(-Math.PI / 2, -2.4, ramp(t, 4.4, 4.9)); farmer.walk(t * 10, 0.6 * hold(t, 0.2, 0.4, 2.6, 2.8)); farmer.head.rotation.y = 0.5 * hold(t, 3.7, 3.8, 4.3, 4.4) * Math.sin(t * 17); const oh = hold(t, 7.5, 7.7, 9.8, 10.2); farmer.armL.rotation.z = -2.5 * oh; farmer.armR.rotation.z = 2.5 * oh
        const ask = hold(t, 1.4, 1.8, 6.2, 6.6); toll.g.visible = ask > 0; tollSign.visible = ask > 0; tollSign.scale.setScalar(Math.max(0.01, ask)); toll.g.position.set(-1.05, 0, 0.75); toll.g.rotation.y = 1.25; toll.g.scale.setScalar(1.3 * Math.max(0.01, ask)); toll.armR.rotation.x = -1.5 * hold(t, 2.8, 3, 4.6, 4.9) + 0.25 * Math.sin(t * 9) * hold(t, 2.8, 3, 4.6, 4.9); toll.head.rotation.x = 0.5 * ramp(t, 4.7, 5.1)
        const serve = hold(t, 4.7, 5.1, 10.4, 10.9); hostess.g.visible = serve > 0; hostess.g.scale.setScalar(1.3 * Math.max(0.01, serve)); hostess.g.position.set(lerp(0, -0.12, serve), 0.16 * hold(t, 8.2, 8.3, 9.6, 9.8) * Math.abs(Math.sin(t * 8)), lerp(-0.4, -0.22, serve)); hostess.g.rotation.y = 0.1 - 0.9 * hold(t, 5.1, 5.3, 6.2, 6.4); hostess.armR.rotation.x = -1.4 * hold(t, 5.1, 5.3, 6.2, 6.4)
      },
      focus: 0.21, look: [-0.1, 0.85, 0.2],
    })

    // ---------- moving in by hoist ----------
    const hoist = kit.live(river, WX, 0, 4.55), top = 1.9
    const rope = kit.live(hoist, 0, top + 0.18, 0.5); kit.rod(rope, '#d9b98a', [0, 0, 0], [0, -1, 0], 0.016)
    const hook = kit.live(hoist, 0, top - 0.4, 0.5); kit.ball(hook, '#33394a', 0.05)
    const sack = kit.live(hoist); for (const [x, y] of [[-0.13, 0], [0.13, 0], [0, 0.19]]) kit.ball(sack, '#dcc08e', 0.15, x, 0.11 + y, 0, 0.11, 0.13)
    const sofa = kit.live(hoist); kit.box(sofa, '#3f8f8a', 0.72, 0.17, 0.32, 0, 0.05, 0); kit.box(sofa, '#357a76', 0.72, 0.34, 0.1, 0, 0.12, -0.14); for (const s of [-1, 1]) kit.box(sofa, '#357a76', 0.1, 0.25, 0.32, s * 0.35, 0.06, 0)
    const mover = kit.person(sofa, 0.12, 0.05, 0.06, { coat: '#ff9a5a', trousers: '#33476b', hair: '#2b2024', size: 1.2 }); mover.legL.rotation.x = mover.legR.rotation.x = -1.5
    const mog = cat(sofa, -0.2, 0.21, 0.03, '#5f5a66'); mog.rotation.y = -1.1; mog.scale.setScalar(1.1)
    const lighter = kit.boat(hoist, 0, 0.65, { color: '#6d4a35', len: 1.7, cabin: '' }), skiff = kit.boat(hoist, 0, 0.65, { color: '#e8edf0', len: 1.7, cabin: '' }); kit.box(skiff, '#d23b2f', 0.12, 0.22, 0.12, -0.85, 0.1, 0)
    const bargee = kit.person(lighter, -0.55, 0.2, 0, { coat: '#8a6a4c', trousers: '#33394a', hair: '#cfc6b8', size: 1.3 }), skipper = kit.person(skiff, -0.55, 0.2, 0, { coat: '#ffd24a', trousers: '#33476b', hair: '#d9a24a', size: 1.3 })
    const boxes = [-0.33, 0.33].map((x) => { const b = kit.live(hoist, x, 0.72, -0.04); kit.box(b, '#7a5a42', 0.28, 0.08, 0.09); for (let i = 0; i < 4; i++) kit.ball(b, i % 2 ? '#ff6f91' : '#ffd24a', 0.05, -0.1 + i * 0.068, 0.12, 0.02); return b })
    // In by the front door, and there she is again at the hatch on the other side, waiting for her sack.
    const leaf = kit.live(hoist, 0.13, G + 0.13, -1.53); kit.box(leaf, '#d8573c', 0.26, 0.48, 0.03, -0.13, 0, 0); kit.ball(leaf, '#e2b04a', 0.018, -0.22, 0.24, -0.025)
    const buyer = kit.person(hoist, 0, 0, 0, { coat: '#e8c65a', trousers: '#5a4a5a', hair: '#8a4a2c', size: 1.05 }); kit.disk(buyer.g, '#fff6e4', 0.108, 0.13, 0, 0.13, 0.012, 0.09, 10); const bag = kit.live(buyer.armR, 0.03, -0.15, 0); kit.disk(bag, '#b98a55', 0.05, 0.08, 0, -0.1, 0, 0.065, 8)
    const LATE = 2.8, gaze = kit.live(hoist), way = [[-2.1, -2.75], [-0.95, -2.7], [0, -2.35], [0, -1.35]]
    act('brygger', hoist, {
      seconds: 12.5 + LATE,
      cues: [...[0.5, 0.8, 1.1, 1.4].map((s) => cue(s, knock(52, 0.12))), cue(2.2, knock(34, 0.3)), ...([cue(1.4, knock(45)), ...Array.from({ length: 6 }, (_, i) => cue(1.6 + i * 0.28, () => sound.glide(260 + i * 20, 330 + i * 20, { dur: 0.16, vol: 0.04, type: 'sawtooth' }))), cue(3.7, knock(38, 0.3)), cue(5, () => sound.tune('55:.3 55:.3 55:.3 55:.3 55:.3 55:.3', { bpm: 170, voice: 'wood', vol: 0.12 })), ...Array.from({ length: 7 }, (_, i) => cue(6.7 + i * 0.28, () => sound.glide(260 + i * 20, 330 + i * 20, { dur: 0.16, vol: 0.04, type: 'sawtooth' }))), cue(8.2, () => sound.glide(600, 900, { dur: 0.25 })), cue(9.7, () => { sound.tune('67:.5 71:.5 74:.5 79:1.5', { bpm: 230 }); sparks.burst(hoist.localToWorld(v3(0, 2.2, 0.25)), { n: 26 }) })] as [number, () => void][]).map(([s, run]) => cue(s + LATE, run))],
      play(t) {
        const stroll = part(t, 0.4, 2.05) * 3, leg = Math.min(2, Math.floor(stroll)), [x0, z0] = way[leg], [x1, z1] = way[leg + 1], inside = t > 2.3
        leaf.rotation.y = -1.7 * hold(t, 1.3, 1.6, 2.05, 2.25); bag.visible = !inside
        const lean = hold(t, LATE + 1, LATE + 1.4, LATE + 3.4, LATE + 3.8); buyer.g.visible = t > 0 && t < LATE + 4
        if (inside) { buyer.g.position.set(0, 1.27, lerp(-0.4, 0, lean)); buyer.g.rotation.y = 0; buyer.walk(0, 0); buyer.armL.rotation.x = -1.4 * lean; buyer.armR.rotation.x = -1.4 * lean + 0.5 * lean * Math.sin(t * 9) * (1 - ramp(t, LATE + 2.6, LATE + 3)); buyer.head.rotation.x = 0.5 * lean * (1 - ramp(t, LATE + 2.4, LATE + 3.2)) } else { buyer.g.position.set(lerp(x0, x1, stroll - leg), G + 0.04 + 0.09 * ramp(t, 1.6, 1.8), lerp(z0, z1, stroll - leg)); buyer.g.rotation.y = Math.atan2(x1 - x0, z1 - z0); buyer.walk(t * 11, 0.6); buyer.head.rotation.x = 0 }
        buyer.g.scale.setScalar(Math.max(0.01, 1.05 * part(t, 0, 0.3)))
        const river = ramp(t, 2.1, 4.9); gaze.position.set(-0.1, lerp(0.7, 1.35, river), lerp(-1.9, -0.2, river))
        t -= LATE
        const a1 = ramp(t, 0.1, 1.2), a2 = ramp(t, 4, 4.8), b1 = ramp(t, 4.9, 6.2), b2 = ramp(t, 11, 12.2)
        lighter.visible = t > 0 && a2 < 1; lighter.position.x = lerp(3.4, 0, a1) - 2.4 * a2; lighter.rotation.y = Math.PI; lighter.scale.setScalar(Math.max(0.01, Math.min(1, a1 * 5) * (1 - part(a2, 0.6, 1))))
        skiff.visible = t > 4.9 && b2 < 1; skiff.position.x = lerp(3.4, 0, b1) - 2.4 * b2; skiff.rotation.y = Math.PI; skiff.scale.setScalar(Math.max(0.01, Math.min(1, b1 * 5) * (1 - part(b2, 0.6, 1))))
        const load = (o: T.Object3D, x: number, up: number, inn: number, y0: number) => { o.position.set(x, lerp(y0, 1.32, up), lerp(0.65, 0, inn)); o.scale.setScalar(Math.max(0.01, 1 - part(inn, 0.35, 1))) }
        const u1 = ramp(t, 1.5, 3.2), i1 = ramp(t, 3.2, 3.9), u2 = ramp(t, 6.6, 8.7), i2 = ramp(t, 8.8, 9.6)
        sack.visible = t > 0 && i1 < 1; load(sack, lighter.position.x, u1, i1, 0.22); if (a1 < 1) sack.scale.setScalar(Math.max(0.01, Math.min(1, a1 * 5)))
        sofa.visible = t > 4.9 && i2 < 1; load(sofa, skiff.position.x, u2, i2, 0.22); if (b1 < 1) sofa.scale.setScalar(Math.max(0.01, Math.min(1, b1 * 5))); sofa.rotation.y = 0.45 * Math.sin((t - 6.6) * 1.8) * hold(t, 6.8, 7.2, 8.3, 8.8); sofa.rotation.z = 0.08 * Math.sin((t - 6.6) * 3) * hold(t, 6.8, 7.2, 8.3, 8.8)
        mover.armL.rotation.z = -2.4 * hold(t, 7.2, 7.4, 8.5, 8.7); mover.armR.rotation.z = (2.4 + 0.4 * Math.sin(t * 9)) * hold(t, 7.2, 7.4, 8.5, 8.7)
        const hy = t > 1.3 && t < 3.9 ? sack.position.y + 0.45 : t > 6.4 && t < 9.6 ? sofa.position.y + 0.62 : top - 0.4; hook.position.y = Math.min(top, hy); rope.scale.y = Math.max(0.05, top + 0.18 - hook.position.y)
        bargee.armR.rotation.x = -2.6 * hold(t, 1.3, 1.5, 3.3, 3.6); skipper.armR.rotation.x = -2.6 * hold(t, 6.4, 6.6, 9.6, 10); bargee.g.rotation.y = skipper.g.rotation.y = 0.9
        boxes.forEach((b, i) => { const k = part(t, 9.7 + i * 0.25, 10.1 + i * 0.25) * (1 - part(t, 12, 12.4)); b.visible = k > 0; b.scale.setScalar(Math.max(0.01, pop(k))) })
      },
      focus: 0.25, look: gaze, walk: [[0, 150, 45, 0.55], [2.1, 150, 45, 0.55], [4.9, 0, 25, 0.75]], photo: LATE + 8,
    })

    // ---------- the dry dock ----------
    // The gate is at the end nearest the river, west-north-west. Real length, but far too wide: the band needs the room.
    const DX = 0, DZ = 0, yard = frame(-12.16, -5.73, -0.64)
    kit.box(yard, '#b9b3a8', 2.4, 0.05, 2.7, DX, 0.01, DZ); for (const s of [-1, 1]) for (const k of [0, 1]) kit.box(yard, '#a59d92', 0.16, 0.13 + 0.13 * k, 2.7, DX + s * (0.98 + 0.14 * k), 0.03, DZ)
    kit.box(yard, '#c8503c', 2.44, G + 0.05, 0.14, DX, -0.1, 1.41); for (const x of [-0.8, 0, 0.8]) kit.box(yard, '#a83f33', 0.1, G + 0.08, 0.2, x, -0.1, 1.41)
    // The crane that was kept, and the concert hall in the old workshop.
    const crane = kit.group(yard, -1.65, G, 0.85); crane.rotation.y = 3.3; const blue = '#3f78b0'; for (const x of [-0.28, 0.28]) for (const z of [-0.28, 0.28]) kit.rod(crane, blue, [x * 1.3, 0, z * 1.3], [x * 0.6, 1.15, z * 0.6], 0.045); kit.box(crane, blue, 0.55, 0.08, 0.55, 0, 1.12, 0); kit.box(crane, '#e9e4da', 0.5, 0.42, 0.42, 0.05, 1.2, 0); kit.box(crane, kit.window, 0.05, 0.18, 0.3, -0.2, 1.33, 0); for (const z of [-0.09, 0.09]) kit.rod(crane, blue, [-0.1, 1.5, z], [-1.5, 3, z * 0.4], 0.035); for (let i = 0; i < 6; i++) kit.rod(crane, blue, [-0.25 - i * 0.22, 1.65 + i * 0.235, 0.08], [-0.42 - i * 0.22, 1.83 + i * 0.235, -0.08], 0.018); kit.rod(crane, dark, [0.2, 1.62, 0], [0.1, 2.3, 0], 0.03); kit.rod(crane, dark, [0.1, 2.3, 0], [-1.45, 2.98, 0], 0.012); kit.rod(crane, dark, [-1.48, 2.95, 0], [-1.48, 1.7, 0], 0.012); kit.ball(crane, '#e2b04a', 0.07, -1.48, 1.68, 0)
    const hall = kit.group(yard, 1.85, G, -0.35); hall.rotation.y = Math.PI / 2; hall.scale.set(0.82, 1.1, 1); kit.box(hall, '#a8553f', 2.2, 0.78, 0.75); for (let i = 0; i < 3; i++) kit.cut(hall, '#8f4634', [[-0.37, 0], [0.37, 0], [-0.37, 0.36]], 0.75, -0.73 + i * 0.73, 0.78, 0); for (let i = 0; i < 5; i++) { kit.box(hall, '#fff0d8', 0.26, 0.42, 0.03, -0.84 + i * 0.42, 0.2, 0.37); kit.box(hall, kit.window, 0.2, 0.36, 0.05, -0.84 + i * 0.42, 0.23, 0.37) }
    for (const [x, c] of [[-0.9, '#e8b84c'], [0, '#d8573c'], [0.9, '#5b9a8a']] as [number, string][]) { kit.rod(yard, '#fff6e4', [x, G, -1.7], [x, G + 0.55, -1.7], 0.015); kit.cone(yard, c, 0.27, 0.16, x, G + 0.5, -1.7, 8) }
    for (const [x, w, c] of [[-0.9, 1.5, '#c9785a'], [0.8, 1.5, '#d8c7a8']] as [number, number, string][]) kit.block(yard, c, w, 0.8, 0.95, x, -2.75, { y: G }) // the shopping centre in the old halls
    const basin = kit.live(yard, DX, 0, DZ), pool = kit.live(basin); kit.box(pool, kit.water('#2c6f86', '#8cc9c9'), 1.8, 0.03, 2.64, 0, 0, 0)
    const ice = kit.live(basin, 0, 0.34, 0); kit.box(ice, '#e6f4fa', 2.36, 0.05, 2.64); for (let i = 0; i < 5; i++) kit.rod(ice, '#c3dfeb', [-0.9 + i * 0.4, 0.05, -1 + 0.3 * i], [-0.4 + i * 0.3, 0.05, 0.9 - 0.25 * i], 0.009)
    const barge = kit.boat(basin, 0, 0, { color: '#d8573c', len: 1.5, turn: Math.PI / 2 })
    const plank = kit.live(basin); kit.box(plank, '#7a5a42', 1.3, 0.14, 0.55, 0, 0.05, -0.85); for (const x of [-0.55, 0.55]) { kit.rod(plank, '#33394a', [x, 0.19, -1.05], [x, 0.95, -1.05], 0.025); kit.ball(plank, kit.lit('#ffd76a'), 0.07, x, 0.98, -1.02) }
    const band = [['#d8573c', '#2b2024'], ['#e8b84c', '#6d4630'], ['#5b8fc4', '#e0b04a']].map(([coat, hair], i) => kit.person(plank, -0.42 + i * 0.42, 0.19, -0.8, { coat, hair, size: 1.25 }))
    kit.ball(band[1].g, '#a8562e', 0.11, 0.02, 0.18, 0.13, 0.15, 0.05); kit.rod(band[1].g, '#6d4630', [0.02, 0.25, 0.14], [0.02, 0.55, 0.14], 0.018); kit.tube(band[0].g, '#e2b04a', [[0.02, 0.39, 0.11], [0.02, 0.33, 0.2], [0.02, 0.16, 0.17], [0.02, 0.2, 0.28]], 0.026)
    const skaters = [['#d8573c', '#6d4630'], ['#5b9a63', '#e0b04a'], ['#8a5a9e', '#2b2024'], ['#e8b84c', '#8a4a2c']].map(([coat, hair], i) => kit.person(basin, 0, 0, 0, { coat, hair, size: 1.2, hat: ['#ffffff', '#c8372d', '#2f6fa8', '#5b9a63'][i] }))
    const snow = Array.from({ length: 16 }, (_, i) => { const f = kit.live(basin); kit.ball(f, '#ffffff', 0.035 + 0.02 * dice(i, 1)); return f })
    act('dock', basin, {
      seconds: 13.5,
      cues: [cue(0.4, () => sound.glide(420, 110, { dur: 1.8, vol: 0.1 })), cue(0.5, () => sound.hiss({ from: 900, to: 250, dur: 1.8, vol: 0.18 })), cue(3.2, () => { sound.tune('60:.5 63:.5 67:.5 70 67:.5 72 70:.5 67 63:.5 65:.5 60:2', { bpm: 180, voice: 'brass', vol: 0.09 }); sound.tune('36 43 39 43 36 43 41 43', { bpm: 180, voice: 'wood', vol: 0.2 }) }), cue(7.1, () => sound.hiss({ from: 400, to: 1200, dur: 1, vol: 0.14 })), cue(8, () => sound.tune('84:.4 88:.4 91:.4 96', { bpm: 250, voice: 'glass' })), cue(8.7, () => sound.tune('72 76 79 76 72 77 81 77 74 79 83 84:2', { bpm: 220, voice: 'glass', vol: 0.08 })), cue(11, () => { knock(42, 0.3)(); sound.glide(700, 250, { dur: 0.3 }) })],
      play(t) {
        const low = ramp(t, 0.4, 2.3) * (1 - ramp(t, 7, 8)), frozen = hold(t, 7.9, 8.3, 12.5, 13), show = hold(t, 2.4, 2.9, 6.6, 7), dance = hold(t, 3.2, 3.4, 6.2, 6.5)
        pool.position.y = lerp(0.34, 0.03, low); pool.visible = low < 0.99 && frozen < 0.99; barge.visible = t < 2.6 || t > 13; barge.position.y = lerp(0.36, 0.1, low); barge.scale.setScalar(Math.max(0.01, t < 3 ? 1 - part(t, 2, 2.5) : part(t, 13, 13.4))); barge.rotation.y = Math.PI / 2; barge.rotation.x = 0
        ice.visible = frozen > 0; ice.scale.set(Math.max(0.01, frozen), 1, Math.max(0.01, frozen))
        plank.visible = show > 0; plank.scale.setScalar(Math.max(0.01, show)); band.forEach((p, i) => { p.g.position.y = 0.19 + 0.09 * dance * Math.abs(Math.sin(t * 9.4 + i)); p.g.rotation.z = 0.12 * dance * Math.sin(t * 4.7 + i); p.armL.rotation.x = p.armR.rotation.x = -1.1 - 0.3 * dance * Math.sin(t * 9.4 + i) })
        skaters.forEach((p, i) => {
          const fans = t < 7.4, k = fans ? show : hold(t, 8.2 + i * 0.15, 8.6 + i * 0.15, 12.2, 12.7); p.g.visible = k > 0; p.g.scale.setScalar(1.2 * Math.max(0.01, k))
          if (fans) { p.g.position.set(-0.6 + i * 0.4, 0.06 + 0.2 * dance * Math.abs(Math.sin(t * 9.4 + i * 0.8)), 0.45 + 0.2 * (i % 2)); p.g.rotation.set(0, Math.PI, 0); p.armL.rotation.z = -2.6 * dance; p.armR.rotation.z = 2.6 * dance; p.walk(0, 0) }
          else { const a = (t - 8) * 1.5 + (i / 4) * TAU, trip = i === 0 ? hold(t, 10.9, 11.1, 12.2, 12.6) : 0, b = i === 0 && t > 11 ? (11 - 8) * 1.5 + 0.35 : a; p.g.position.set(0.75 * Math.sin(b), 0.39, 0.85 * Math.cos(b)); p.g.rotation.set(0, b + Math.PI / 2, 0); p.g.rotation.x = -1.2 * trip; p.armL.rotation.z = -0.9 - 1.2 * trip; p.armR.rotation.z = 0.9 + 1.2 * trip; p.walk(t * 5 + i, 0.45 * (1 - trip)) }
        })
        snow.forEach((f, i) => { const u = (t * 0.3 + dice(i, 2)) % 1; f.visible = frozen > 0.02; f.position.set(-1.2 + 2.4 * dice(i, 3) + 0.15 * Math.sin(t * 2 + i), 2.2 - 1.8 * u, -1.3 + 2.6 * dice(i, 4)); f.scale.setScalar(Math.max(0.01, frozen)) })
      },
      idle(t) { barge.position.y = 0.36 + 0.015 * Math.sin(t * 1.5); barge.rotation.x = 0.02 * Math.sin(t * 1.1) },
      focus: 0.19, look: [0, 0.6, -0.3],
    })

    // ---------- an ordinary afternoon ----------
    // Cars and a bus over Bakke bridge and up Innherredsveien.
    const road = new T.CatmullRomCurve3([...[[-9.3, 9.7], [-7.7, 9.6], [-7, 8.7], [-7, 7.4], [-7, 5.3], [-7, 3.2]].map(([x, z]) => onRiver(x, z)), ...HIGHWAY.getSpacedPoints(9).slice(1).map((p): [number, number] => [p.x, p.z])].map(([x, z], i) => v3(x, i > 2 && i < 6 ? G + 0.17 : Y(x, z) + 0.07, z)), false, 'centripetal')
    const bus = vehicles.bus(kit, kit.live(root), 'atb', { len: 0.88, h: 0.28, w: 0.27, y: 0.06 })
    const traffic = [{ g: bus as T.Object3D, size: 0.9, at: 0.1, back: false }, ...['#d8573c', '#3b7ea1', '#f4efe2'].map((c, i) => ({ g: kit.car(root, c), size: 0.55, at: [0.45, 0.2, 0.7][i], back: i > 0 }))]
    // Someone is always on the bicycle lift: slowly up along the rail, and quickly down again.
    const climber = kit.live(root), cyclist = kit.person(climber, 0, 0.16, -0.02, { coat: '#e9b23b', hat: '#3b7ea1', size: 0.95 }); for (const z of [-0.22, 0.24]) kit.ring(climber, '#2b2a33', 0.13, 0.018, 0, 0.14, z).rotation.y = Math.PI / 2; for (const [a, b] of [[[0, 0.14, -0.22], [0, 0.32, -0.06]], [[0, 0.32, -0.06], [0, 0.3, 0.18]], [[0, 0.14, 0.24], [0, 0.42, 0.16]], [[0, 0.14, -0.02], [0, 0.3, 0.18]]] as [[number, number, number], [number, number, number]][]) kit.rod(climber, '#c8372d', a, b, 0.016); kit.rod(climber, '#2b2a33', [-0.1, 0.42, 0.16], [0.1, 0.42, 0.16], 0.014)
    const strolls = [[[13.9, 7.15], [11.8, 7.35], [9.2, 7.5], [6.4, 7.25], [4.4, 5.85]], [[8.05, 3], [8.45, 1.7], [9.5, 0.85], [10.9, 0.5]], [[-1.1, 0.3], [-2.3, -1.6], [-3.8, -3.9], [-5.1, -5.8]]].map((line) => new T.CatmullRomCurve3(line.map(([x, z]) => v3(x, 0, z)))), walkers = ['#2f9a86', '#c8553d', '#7a5aa8'].map((coat, i) => kit.person(root, 0, 0, 0, { coat, hair: ['#d9a53c', '#33241d', '#6d4630'][i], size: 1.15 }))
    // Tables by the water, boats on it, and a kite above the park where the wind comes in from the fjord.
    for (const [x, z, c] of [[-1.7, 2.75, '#c8553d'], [-0.9, 2.85, '#fff4e2'], [4.05, 2.8, '#e2a63c']] as const) { kit.rod(river, '#8a7a68', [x, G, z], [x, G + 0.6, z], 0.018); kit.cone(river, c, 0.34, 0.19, x, G + 0.54, z, 8); kit.disk(river, '#fff8ec', 0.14, 0.03, x, G + 0.23, z); for (const k of [-1, 1]) kit.box(river, '#6b5140', 0.1, 0.15, 0.1, x + k * 0.23, G, z) }
    const boats = [[-9.6, 5.9, '#c8372d', 0.9], [10.6, 5, '#e2a63c', 0.7], [11.6, 5.9, '#3b7ea1', 0.7]].map(([x, z, color, len]) => kit.boat(river, x as number, z as number, { len: len as number, color: color as string, turn: 0.06 }))
    const flyer = kit.person(root, 5.7, Y(5.7, -3.3), -3.3, { coat: '#3b7ea1', hair: '#d9a53c', size: 1.1, turn: 0.5 }), kite = kit.live(root); flyer.armR.rotation.x = -2.3; kit.cut(kite, '#e4553d', [[0, -0.34], [0.22, 0.05], [0, 0.26], [-0.22, 0.05]], 0.02); for (let i = 0; i < 4; i++) kit.box(kite, i % 2 ? '#3b7ea1' : '#ffd24a', 0.09, 0.05, 0.02, 0.05 * (i % 2 ? 1 : -1), -0.46 - i * 0.12, 0)
    every((t) => {
      for (const { g, size, at: start, back } of traffic) { const k = (t * 0.022 + start) % 1, u = back ? 1 - k : k, p = road.getPointAt(u), d = road.getTangentAt(u).multiplyScalar(back ? -1 : 1); g.position.set(p.x - d.z * 0.16, p.y, p.z + d.x * 0.16); g.rotation.order = 'YXZ'; g.rotation.set(0, Math.atan2(-d.z, d.x), Math.asin(d.y)); g.scale.setScalar(Math.max(0.01, size * Math.min(1, k / 0.04, (1 - k) / 0.04))) }
      const lap = t % 18, up = part(lap, 0.5, 10), down = part(lap, 11.5, 15.5), z = lerp(6.3, 2.95, up - down * down), x = lerp(8.68, 8.15, ramp(lap, 10, 11.3) - ramp(lap, 16, 17.4)), turn = ramp(lap, 10, 11.3) - ramp(lap, 16, 17.4)
      climber.rotation.order = 'YXZ'; climber.position.set(x, Y(x, z) + 0.05, z); climber.rotation.y = Math.PI * (1 - turn); climber.rotation.x = -Math.atan((Y(x, z - 0.3) - Y(x, z + 0.3)) / 0.6) * (1 - 2 * turn); cyclist.legR.rotation.x = up > 0 && up < 1 ? 0.5 : -0.7; cyclist.legL.rotation.x = -0.7; cyclist.armL.rotation.x = cyclist.armR.rotation.x = -1.2
      walkers.forEach((w, i) => { const u = (t * 0.04 + i * 0.41) % 2, back = u > 1, k = back ? 2 - u : u, p = strolls[i].getPointAt(k), d = strolls[i].getTangentAt(k); w.g.position.set(p.x, Y(p.x, p.z) + 0.05, p.z); w.g.rotation.y = Math.atan2(d.x, d.z) + (back ? Math.PI : 0); w.walk(t * 6 + i, 0.5) })
      boats.forEach((b, i) => { b.position.y = 0.03 * Math.sin(t * 1.4 + i); b.rotation.x = 0.04 * Math.sin(t + i) })
      kite.position.set(6.7 + 0.35 * Math.sin(t * 0.8), Y(5.7, -3.3) + 2.3 + 0.2 * Math.sin(t * 1.3), -3.9); kite.rotation.z = 0.35 * Math.sin(t * 1.1) - 0.3
    })

    // ---------- gulls and a cloud ----------
    const gulls = [0, 1].map((i) => kit.gull(root, 0, 0, 0, 1.3 - i * 0.2)), cloud = kit.cloud(root, -9, 7.4, -9, 1), cloud2 = kit.cloud(root, 9, 8.4, -10, 0.8)
    every((t) => {
      gulls.forEach((g, i) => { const a = t * 0.22 + i * 2.6; g.position.set(1 + 8 * Math.cos(a), 6.5 + i * 0.6 + 0.3 * Math.sin(t * 0.7 + i), -4 + 4 * Math.sin(a)); g.rotation.y = -a - Math.PI / 2; g.flap(t * 6 + i) })
      cloud.position.x = -9 + Math.sin(t * 0.05) * 1.5; cloud2.position.x = 9 + Math.sin(t * 0.04 + 2) * 1.5
    })
  },
})
