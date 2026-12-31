import * as T from 'three'
import { defineScene } from '@/core/types'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { map } from '@/engine/geo'
import type { P2, P3 } from '@/engine/kit'
import * as vehicles from '@/locations/norway/vehicles'
import { fire as campfire, reindeer } from '../../shared'
import { cow, doll, horse, sledge } from './parts'
import place from './location'

const SNOW = '#e8eff5', DRIFT = '#f8fbfd', LOG = '#5b4030'

export default defineScene(place, {
  view: { yaw: 22, pitch: 40, distance: 45.5, target: [0.2, 0.6, 0.3], portrait: { yaw: 22, pitch: 50, distance: 43, target: [0.4, 2.6, -0.6] } },
  outside: { snow: true },
  sky: { day: ['#79aeda', '#f6e9df'], night: ['#0b1536', '#3b4f80'] },
  air: ['wind', 'church', 'bells'],
  nearby: { market: 'sleighbells', spark: 'skis', mine: 'pickaxe', smelter: 'forge', church: 'organ', cow: 'cows', femund: 'steamer', elden: 'fire', milk: 'bell' },
  build({ kit, root, sound, sparks, secret, act, every }) {
    const R = 17.5
    kit.island(root, { r: R, top: SNOW, soil: '#7d6a5a', rock: '#66615f' })

    // ---------- helpers ----------
    const seen = (g: T.Object3D, k: number, size = 1) => { g.visible = k > 0.02; g.scale.setScalar(Math.max(0.01, k * size)) }
    const at = (o: T.Object3D, x = 0, y = 0, z = 0) => o.localToWorld(new T.Vector3(x, y, z))
    /** Pose something on a line between points at an even pace. `ahead` is π/2 for people, 0 for animals. */
    const follow = (g: T.Object3D, points: P2[], k: number, ahead: number, y = g.position.y) => {
      const len = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1]))
      let left = k * len.reduce((a, b) => a + b, 0), i = 0
      while (i < len.length - 1 && left > len[i]) left -= len[i++]
      const [a, b] = [points[i], points[i + 1]], u = left / len[i]
      g.position.set(lerp(a[0], b[0], u), y, lerp(a[1], b[1], u))
      g.rotation.y = ahead - Math.atan2(b[1] - a[1], b[0] - a[0])
    }
    const thud = (n = 40, vol = 0.16) => sound.note(n, { voice: 'wood', vol, dur: 0.3 })
    const moo = (f = 150) => { sound.glide(f, f * 0.72, { dur: 0.9, type: 'sawtooth', vol: 0.07 }) }

    // ---------- the map ----------
    // The two main streets climb north-east, so the old town is built in its own frame: -z is up the street, +x is
    // south-east. Kjerkgata runs along x = 0, Bergmannsgata along x = 5.6, about twice as far apart as they are.
    const town = kit.group(root, -1.3, 0, -1.8); town.rotation.y = -Math.PI / 4
    /** Things far outside town stand near the edge, in their real direction from the church square. */
    const real = map({ center: [62.5758, 11.3868], perKm: 1 })
    const toward = (lat: number, lon: number, r: number): P2 => { const [x, z] = real(lat, lon), d = r / Math.hypot(x, z); return [x * d, z * d] }
    const MINE = toward(62.632, 11.56, 15.2), SAND = toward(62.583, 11.361, 14.2)

    // ---------- hills ----------
    const cold = ['#dfe8ef', '#edf3f7', '#fbfdfe'], bare = ['#d9e2ea', '#9a978f', '#e3eaf0', '#f8fbfd', '#ffffff']
    const berg = kit.hill(root, 11.4, -13.1, 3.9, 3.4, { rim: R - 0.05, colors: bare, rough: 0.2, seed: 3 })
    const vola = kit.hill(root, 4.2, -13.2, 3.9, 2, { rim: R - 0.05, colors: cold, rough: 0.08, seed: 2 })
    const back = kit.hill(root, -3.8, -14.6, 4.4, 1.5, { rim: R - 0.05, colors: cold, seed: 6 }), west = kit.hill(root, -10.2, -13, 3.8, 1.1, { rim: R - 0.05, colors: cold, seed: 8 })
    const black = ['#343136', '#28262c', '#332d30', '#222126', '#3b3438']
    // Slegghaugan, the slag heaps, across the river from the smelter.
    const slag = [kit.hill(root, 14.35, 0.7, 3.1, 2.5, { rim: R - 0.05, colors: black, rough: 0.13, seed: 4 }), kit.hill(root, 15.4, -2, 2, 1.6, { rim: R - 0.05, colors: black, rough: 0.14, seed: 9 }), kit.hill(root, 12.35, 2.2, 1.5, 1, { rim: R - 0.05, colors: black, rough: 0.12, seed: 7 })]
    const heap = (x: number, z: number) => Math.max(...slag.map((f) => f(x, z)))
    for (const [x, z, r] of [[14.6, 1.3, 0.5], [13.2, 0.9, 0.36], [15.6, -1.4, 0.4], [12.1, 2.9, 0.3], [15.1, 0.2, 0.4]]) kit.ball(root, '#dfe7ee', r, x, heap(x, z) - 0.05, z, 0.1, r * 0.7)
    const up = (x: number, z: number) => Math.max(0, berg(x, z), vola(x, z), back(x, z), west(x, z))
    for (const [x, z, h] of [[-15.8, -3.4, 1], [-15.4, -2.5, 0.8], [-16.3, -2, 1.1], [-6.2, -13.4, 0.9], [-5, -14.4, 1.1], [-2.6, -15.4, 0.9], [-3.6, -13.4, 0.75], [-1.2, -14.6, 0.9], [-7, -15, 1.1], [-9.4, -12.6, 1], [-10.6, -11.6, 0.8], [-11, -13, 1.1], [-8.2, -11.4, 0.75], [1.4, -15.6, 0.9], [-7.4, -9.6, 0.8], [-6.6, -10.3, 1], [-16, 6.6, 0.9], [2.4, 13.7, 1], [3.3, 13.6, 0.8], [3.7, 16, 0.8], [4.6, 15.9, 0.9], [5.9, 15.5, 1.1], [1.9, 16.4, 0.8], [-10.9, 13, 0.9], [-11.7, 12.4, 0.75], [-8.8, 13, 0.8], [-4.6, 15.6, 0.9], [-5.8, 14.9, 1.1], [-7, 15.3, 0.8]]) kit.spruce(root, x, z, h, up(x, z) - 0.04, { snow: true })

    // ---------- the river, roads and the square ----------
    // Hyttelva comes from the lakes in the north-east, past the smelter it once drove, and leaves south-west of the town.
    kit.path(root, kit.water('#3a6680', '#9cc4d2'), [[17.1, -6.2], [14.2, -6], [12.6, -4.4], [11.9, -2.2], [11, 0.2], [8.9, 2.5], [6, 5.2], [3.2, 7.9], [-0.3, 11], [-3.2, 12.9], [-6.2, 13.7], [-9.7, 14.55]], 0.62, { y: 0.02 })
    const packed = '#cfd9e2'
    kit.area(root, packed, [[4, -7.4], [8.2, -6.6], [11, -5.4], [8.2, -1.7], [6, -1.7], [2.6, -5]], { h: 0.03 }) // Malmplassen, the ore square
    kit.path(root, packed, [[17.2, -3.7], [14.4, -4.2], [12.4, -4.6], [9, -5.4], [6, -6]], 0.7, { y: 0.026 })
    kit.path(root, packed, [MINE, [11.2, -6.6], [9, -5.6]], 0.55, { y: 0.024 })
    kit.path(town, packed, [[0.3, -7.6], [0, -5], [0, 3], [0, 9], [-0.2, 12], [0.3, 17]], 1.5, { y: 0.03 })
    kit.path(town, packed, [[5.4, -7.4], [5.6, -4], [5.65, 2], [5.6, 7], [5.2, 9.8], [3, 10.4], [0, 10.6]], 1.05, { y: 0.028 })
    kit.path(root, packed, [[-8.8, 5.7], [-10.1, 5], [-10.9, 3.4], [-11.6, 2], [-12.9, 1.75]], 0.6, { y: 0.026 }) // to the station
    kit.path(town, packed, [[-3.4, -4], [0, -4]], 1.3, { y: 0.026 })
    kit.path(root, packed, [[10.75, 2.3], [10.15, 3.4], [9.1, 4.7], [8.1, 6.2], [6.9, 8.1], [5.9, 9.6], [3, 11.7]], 0.42, { y: 0.024 }) // Sleggveien
    const span = kit.group(root, 12.65, 0, -4.5); span.rotation.y = 0.2
    kit.box(span, '#8a6a4c', 1.15, 0.09, 0.9, 0, 0.02, 0); for (const s of [-1, 1]) { kit.box(span, '#6b4c36', 1.2, 0.05, 0.05, 0, 0.32, s * 0.43); for (const u of [-0.5, 0, 0.5]) kit.box(span, '#6b4c36', 0.05, 0.3, 0.05, u, 0.05, s * 0.43) }

    // ---------- houses ----------
    const home = (p: T.Object3D, c: string, x: number, z: number, look = {}) => kit.house(p, c, x, z, { w: 0.92, d: 1.2, h: 0.82, roof: DRIFT, pitch: 0.42, ...look })
    const paint = ['#a53a2a', '#d99a3c', '#5b7f63', '#7a4b33', '#4f7488', '#c9762f', '#8c2f2a', '#e0b85c']
    ;[0.45, 3.05, 8.1, 9.5].forEach((z, i) => home(town, paint[i], -1.65, z))
    ;[-5.4, -4, -2.6, -1.2, 0.2, 1.6, 3, 4.4, 5.8, 7.2, 8.7].forEach((z, i) => home(town, paint[(i * 3 + 4) % 8], 1.65, z, i % 4 === 1 ? { h: 1.05, floors: 2 } : { h: [0.82, 0, 0.66, 0.76][i % 4] }))
    ;[-4.6, -3.05, -1.5, 0.05, 1.6, 3.15, 4.7, 6.25, 7.9].forEach((z, i) => home(town, paint[(i * 3 + 1) % 8], 4.1, z, { w: 0.85, h: [0.74, 0.62, 0.92][i % 3], floors: i % 3 === 2 ? 2 : 1 }))
    ;[-4.3, -2.7, -1.1, 0.5, 2.1, 3.7, 5.3, 6.9, 8.5].forEach((z, i) => home(town, paint[(i * 5 + 6) % 8], 7.45, z, { w: 0.85, h: 0.62 }))
    ;[-0.2, 1.7, 3.6, 6.6].forEach((z, i) => home(town, paint[(i * 3 + 6) % 8], -4.7, z, { w: 0.85, h: 0.7 }))
    // Grey barns round the back yards.
    for (const [x, z] of [[-3.15, 2.8], [-3.2, 8.4], [2.85, -3.4], [2.9, 0.8], [2.85, 3.9], [2.9, 7], [8.8, 1.3], [8.75, 6]]) kit.house(town, '#77706a', x, z, { w: 0.6, d: 0.95, h: 0.45, roof: DRIFT, chimney: false, door: false, trim: '#77706a' })
    // Sleggveien and Flanderborg: the small cottages below the slag.
    for (const [x, z, t] of [[11, 3.65, 0.7], [10.05, 4.9, 0.65], [9.1, 6.15, 0.6], [9.1, 3.25, 0.75], [7.95, 4.5, 0.8]]) kit.house(root, ['#6e5545', '#7a4b33', '#5d4a3f'][Math.round(x) % 3], x, z, { w: 0.62, d: 0.75, h: 0.42, roof: DRIFT, turn: t })
    // Hay barns out on the fields, because every yard in town had a cow to feed.
    for (const [x, z, t] of [[1.8, 11.2, 0.5], [6.9, 13.4, 0.2], [-9.4, -4.4, 0.9]]) kit.house(root, '#77706a', x, z, { w: 0.7, d: 0.8, h: 0.42, roof: DRIFT, chimney: false, door: false, turn: t, trim: '#77706a' })
    for (const [x, z] of [[-0.95, 7.4], [0.95, 8], [-0.95, -1], [0.95, 2.3], [-1.2, -6.4], [4.85, -5.8], [4.9, 0.8], [4.9, 5.5], [-4.6, 9.4]]) kit.lamp(town, x, z, 0, 0.8)

    // ---------- the railway ----------
    // From Trondheim in the west, past the station, round the lower end of the town, over the river and away south.
    const line = new T.CatmullRomCurve3(([[-17.25, 2.3], [-14.6, 2.9], [-12.7, 4], [-11.5, 5.8], [-10.2, 8], [-8, 9.9], [-5.2, 11.1], [-3.6, 12.1], [-2.7, 13.6], [-2.7, 15.4], [-3.4, 17.1]] as P2[]).map(([x, z]) => new T.Vector3(x, 0, z)))
    const rails = line.getLength(), beside = (k: number, off: number, y: number): P3 => { const v = line.getPointAt(k), d = line.getTangentAt(k); return [v.x - d.z * off, y, v.z + d.x * off] }
    kit.path(root, '#a9a7a5', line.getSpacedPoints(24).map((v): P2 => [v.x, v.z]), 0.62, { y: 0.034 })
    for (let i = 0; i < 84; i++) { const k = (i + 0.5) / 84, d = line.getTangentAt(k), v = line.getPointAt(k); kit.box(root, '#5a4535', 0.08, 0.03, 0.46, v.x, 0.03, v.z).rotation.y = -Math.atan2(d.z, d.x) }
    for (const o of [-0.14, 0.14]) kit.tube(root, '#565a62', Array.from({ length: 30 }, (_, i) => beside(i / 29, o, 0.075)), 0.018)
    { const v = line.getPointAt(0.82), d = line.getTangentAt(0.82), g = kit.group(root, v.x, 0, v.z); g.rotation.y = -Math.atan2(d.z, d.x); for (const o of [-0.34, 0.34]) { kit.box(g, '#6f7680', 1.35, 0.2, 0.06, 0, 0, o); for (const u of [-0.62, 0.62]) kit.box(g, '#8f8a86', 0.16, 0.12, 0.14, u, 0, o) } }
    // Where the road to the south meets it: crosses, and red lights when the train comes.
    const alarm = [[-10, 8.7], [-11.6, 7]].map(([x, z]) => { const g = kit.group(root, x, 0, z); g.rotation.y = -0.4; kit.rod(g, '#d9dde2', [0, 0, 0], [0, 0.75, 0], 0.022); for (const s of [-1, 1]) kit.box(g, '#f4f1ea', 0.36, 0.06, 0.02, 0, 0.72, 0.02).rotation.z = s * 0.6; const l = kit.live(g, 0, 0.5, 0.03); kit.ball(l, kit.lit('#ff3b2e'), 0.055); return l })
    const stop = kit.group(root, -14.25, 0, 1.3); stop.rotation.y = -0.22
    kit.house(stop, '#c9a25a', 0, 0, { w: 1, d: 2.3, h: 0.8, roof: DRIFT, pitch: 0.45, turn: Math.PI / 2 }); kit.house(stop, '#c9a25a', 0, 0.05, { w: 0.9, d: 1.3, h: 0.95, roof: DRIFT, pitch: 0.45, chimney: false })
    kit.box(stop, '#b7bcc4', 3.4, 0.1, 0.42, -0.1, 0, 1.08); kit.lamp(stop, 1.3, 0.95, 0.1, 0.65); kit.lamp(stop, -1.3, 0.95, 0.1, 0.65)
    // The line has no overhead wires, so the train runs on its own engine. It calls at the station and goes on.
    const cars = [0, 1].map((i) => { return vehicles.railcar(kit, kit.live(root), 'roros', { len: 1.29, h: 0.42, w: 0.4, y: 0.1, nose: i ? -1 : 1 }) })
    every((t) => {
      const HALT = 0.125, u = t % 74, back = u > 37, w = u % 37, k = w < 5 ? lerp(-0.12, HALT, 1 - (1 - part(w, 0, 5)) ** 2) : w < 13 ? HALT : lerp(HALT, 1.12, part(w, 13, 31) ** 1.35), lead = back ? 1 - k : k
      cars.forEach((g, i) => {
        const c = lead + ((i ? -1 : 1) * 0.66) / rails; g.visible = c > 0.03 && c < 0.97
        if (!g.visible) return
        line.getPointAt(c, g.position); g.position.y = 0.03; const d = line.getTangentAt(c); g.rotation.y = -Math.atan2(d.z, d.x)
      })
      const near = Math.abs(lead - 0.44) < 0.16; alarm.forEach((l, i) => (l.visible = near && Math.sin(t * 7 + i * Math.PI) > 0))
    })

    // Two languages on the sign at the edge of town.
    const plate = kit.group(root, -11.2, 0, 10.7); plate.rotation.y = 0.38
    for (const s of [-1, 1]) kit.rod(plate, '#7d868e', [s * 0.42, 0, 0], [s * 0.42, 0.72, 0], 0.02)
    kit.box(plate, '#fdf6e0', 1.12, 0.52, 0.03, 0, 0.3, 0); kit.box(plate, DRIFT, 1.14, 0.05, 0.08, 0, 0.82, 0)
    kit.sign(plate, 'Røros', 0.24, 0, 0.68, 0.02, { bg: '#ffd23c', ink: '#1d1d22', font: '700 92px system-ui, sans-serif' }); kit.sign(plate, 'Rosse', 0.24, 0, 0.43, 0.02, { bg: '#ffd23c', ink: '#1d1d22', font: '700 92px system-ui, sans-serif' })

    // ---------- the church ----------
    // The door looks south-east, down over the town.
    const church = kit.live(town, -5, 0, -4), white = '#fffdf5', stone = '#b9b6b0', slate = '#3d434d'
    church.rotation.y = Math.PI / 2; church.scale.setScalar(1.15)
    {
      const nave = kit.disk(church, white, 1.5, 1.5, 0, 0, 0, 1.5, 8), roof = kit.disk(church, DRIFT, 1.66, 0.85, 0, 1.5, 0, 0.5, 8), foot = kit.disk(church, stone, 1.55, 0.14, 0, 0, 0, 1.55, 8), eave = kit.disk(church, slate, 1.7, 0.07, 0, 1.46, 0, 1.7, 8)
      for (const m of [nave, roof, foot, eave]) { m.rotation.y = Math.PI / 8; m.scale.set(1.12, 1, 1) }
      for (const a of [-1, 1]) for (const k of [0, 1]) {
        const w = kit.group(church, 0, 0, 0); w.rotation.y = a * (Math.PI / 4) * (k + 1); w.scale.x = 1
        const d = k ? 1.56 : 1.47
        for (const u of k ? [-0.3, 0.3] : [0]) { kit.box(w, stone, 0.32, 0.8, 0.04, u, 0.45, d); kit.box(w, kit.window, 0.24, 0.7, 0.06, u, 0.5, d) }
      }
      const F = 1.5
      kit.box(church, white, 1.06, 2.75, 1, 0, 0, F); kit.box(church, stone, 1.12, 0.14, 1.06, 0, 0, F)
      for (const s of [-1, 1]) kit.box(church, stone, 0.12, 2.75, 1.04, s * 0.49, 0, F)
      kit.box(church, stone, 1.16, 0.07, 1.1, 0, 1.45, F); kit.box(church, slate, 1.24, 0.09, 1.18, 0, 2.73, F)
      kit.lathe(church, slate, [[0.8, 0], [0.68, 0.16], [0.4, 0.38], [0.36, 0.44], [0, 0.44]], 0, 2.8, F, 8)
      kit.lathe(church, slate, [[0.42, 0], [0.4, 0.07], [0.24, 0.24], [0.08, 0.4], [0.05, 0.5], [0.02, 1], [0, 1]], 0, 3.78, F, 8)
      for (let i = 0; i < 8; i++) { const a = (i + 0.5) * TAU / 8; kit.rod(church, white, [Math.cos(a) * 0.31, 3.2, F + Math.sin(a) * 0.31], [Math.cos(a) * 0.31, 3.8, F + Math.sin(a) * 0.31], 0.035) }
      kit.ball(church, '#e2b04a', 0.07, 0, 4.7, F); kit.halo(church, '#ffd58a', 1.2, 0, 3.5, F, { strength: 0.35 })
      // Door, date, clock, and the company's mark: crossed tools and the sign for copper.
      const f = F + 0.51
      kit.box(church, stone, 0.5, 0.82, 0.04, 0, 0, f); kit.box(church, '#5c3a2c', 0.4, 0.74, 0.06, 0, 0, f); kit.box(church, '#8c6a4c', 0.02, 0.74, 0.07, 0, 0, f)
      kit.box(church, kit.window, 0.24, 0.36, 0.03, 0, 1, f)
      const face = kit.disk(church, '#2a2f3a', 0.21, 0.03, 0, 1.82, f); face.rotation.x = Math.PI / 2; kit.ring(church, '#e2b04a', 0.21, 0.018, 0, 1.82, f + 0.02)
      kit.rod(church, '#e2b04a', [0, 1.82, f + 0.04], [0, 1.96, f + 0.04], 0.013); kit.rod(church, '#e2b04a', [0, 1.82, f + 0.04], [0.09, 1.78, f + 0.04], 0.013)
      kit.ring(church, '#b8672e', 0.085, 0.022, 0, 2.55, f + 0.02); kit.rod(church, '#b8672e', [0, 2.46, f + 0.02], [0, 2.28, f + 0.02], 0.02); kit.rod(church, '#b8672e', [-0.07, 2.38, f + 0.02], [0.07, 2.38, f + 0.02], 0.02)
      for (const s of [-1, 1]) { kit.rod(church, '#33343c', [s * -0.2, 2.17, f + 0.03], [s * 0.17, 2.5, f + 0.03], 0.02); kit.box(church, '#33343c', 0.13, 0.05, 0.04, s * 0.18, 2.48, f + 0.03).rotation.z = s * -0.8 }
    }
    const sacristy = kit.group(church, 0, 0, -1.75); kit.box(sacristy, white, 0.95, 0.8, 0.8, 0, 0, 0); kit.box(sacristy, stone, 1, 0.1, 0.85); kit.box(sacristy, DRIFT, 1.08, 0.1, 0.92, 0, 0.8, 0); kit.box(sacristy, kit.window, 0.97, 0.36, 0.22, 0, 0.26, -0.05)
    const bell = kit.live(church, 0, 3.72, 1.5)
    kit.lathe(bell, '#c98a3a', [[0, 0], [0.08, -0.03], [0.11, -0.2], [0.19, -0.36], [0, -0.3]])
    // Everybody in order of rank. The goat has not heard about rank.
    const flock = kit.live(church, 0, 0, 5.4)
    const boss = kit.person(flock, 0, 0, 0, { coat: '#7a1f3c', trousers: '#f1e6d2', hair: '#f4f1ea', size: 1.6 }), lady = kit.person(flock, 0, 0, 0, { coat: '#3f6f8f', hair: '#f4f1ea', size: 1.5 })
    kit.box(boss.head, '#1f1f29', 0.24, 0.03, 0.2, 0, 0.14, -0.01); kit.box(boss.head, '#1f1f29', 0.13, 0.08, 0.12, 0, 0.15, -0.01); kit.rod(boss.armR, '#3b2a22', [0.03, -0.1, 0.05], [0.03, -0.33, 0.07], 0.012)
    kit.cone(lady.g, '#3f6f8f', 0.21, 0.26, 0, 0, 0); kit.ball(lady.head, '#f4f1ea', 0.075, 0, 0.17, -0.02)
    const pitmen = ['#6f6a62', '#7b5a42', '#55606a'].map((c, i) => kit.person(flock, 0, 0, 0, { coat: c, trousers: '#3a3532', hat: ['#8c3527', '#4c5a48', '#30384a'][i], size: 1.3 }))
    const goat = kit.live(flock); goat.scale.setScalar(1.6)
    kit.ball(goat, '#f3eee3', 0.17, 0, 0.27, 0, 0.1, 0.09); kit.ball(goat, '#f3eee3', 0.075, 0.2, 0.42, 0, 0.055, 0.05); kit.rod(goat, '#f3eee3', [0.12, 0.3, 0], [0.18, 0.42, 0], 0.045); kit.cone(goat, '#cfc6b4', 0.02, 0.09, 0.24, 0.3, 0, 6)
    for (const s of [-1, 1]) { kit.tube(goat, '#8b7a66', [[0.18, 0.46, s * 0.02], [0.13, 0.56, s * 0.04], [0.06, 0.56, s * 0.05]], 0.012); for (const u of [-0.1, 0.1]) kit.rod(goat, '#e2dac8', [u, 0.22, s * 0.05], [u * 1.2, 0, s * 0.05], 0.02) }
    const DOOR: P2 = [0, -3.35]
    act('church', church, {
      seconds: 10,
      cues: [...[0.2, 1.2, 2.2, 3.2].map((s, i): [number, () => void] => [s, () => sound.note(i % 2 ? 55 : 60, { vol: 0.15, dur: 1.6 })]), [6.1, () => sound.glide(620, 480, { dur: 0.35, type: 'sawtooth', vol: 0.05 })], [7, () => sound.tune('72:.4 76:.4 79', { bpm: 260, voice: 'wood' })], [7.4, () => sound.tune('60:1 64:1 67:2', { bpm: 150, voice: 'organ', vol: 0.09 })]],
      play(t) {
        flock.visible = t > 0
        bell.rotation.z = 0.8 * Math.sin(t * 6) * hold(t, 0, 0.3, 4, 4.8)
        const grand = part(t, 0.2, 5.2), wife = part(t, 0.8, 5.8)
        for (const [p, k] of [[boss, grand], [lady, wife]] as const) { follow(p.g, [[3, -2.3], [0, -2.3], DOOR], k, Math.PI / 2, 0); p.walk(t * 5, 0.35); p.g.visible = k < 1 }
        boss.head.rotation.x = -0.35; boss.armL.rotation.z = -0.5
        pitmen.forEach((p, i) => {
          const go = part(t, 7.2 + i * 0.5, 8.9 + i * 0.5), x = -0.95 - i * 0.55
          follow(p.g, [[x, -2.35], [0, -2.35], DOOR], go, Math.PI / 2, go ? 0 : 0.06 * Math.abs(Math.sin(t * 7 + i)))
          if (!go) { p.g.rotation.y = 0.5; p.walk(t * 7 + i, 0.4); p.armL.rotation.z = 0.5 + 0.2 * Math.sin(t * 14); p.armR.rotation.z = -p.armL.rotation.z } else { p.walk(t * 9 + i); p.armL.rotation.z = p.armR.rotation.z = 0 }
          p.g.visible = go < 1
        })
        const dash = part(t, 5.9, 7.1)
        follow(goat, [[-3.4, -1.6], [-0.6, -1.7], DOOR], dash, 0, 0.18 * Math.abs(Math.sin(dash * 16)))
        goat.visible = dash > 0 && dash < 1
      },
      focus: 0.31, look: [0, 1.1, 2.6],
    })

    // ---------- the front row, burned twice and built three times ----------
    const row = kit.live(town, -1.65, 0, 5.6); row.rotation.y = Math.PI / 2
    const trio = [[-1.15, paint[4]], [0, paint[0]], [1.15, paint[1]]].map(([x, c], i) => {
      const lot = kit.group(row, x as number, 0, 0)
      kit.box(lot, '#8f8a86', 0.94, 0.05, 1.1); const stack = kit.live(row, x as number, 0, 0)
      home(stack, c as string, 0, 0, { w: 1, h: 0.85 + (i === 1 ? 0.12 : 0) })
      const ash = kit.live(row, x as number, 0, 0); kit.box(ash, '#2b2628', 0.92, 0.08, 1.08); kit.box(ash, '#7a5648', 0.16, 0.75, 0.16, 0.22, 0, -0.2); for (const [a, b, l] of [[-0.3, 0.3, 0.3], [0.3, 0.4, 0.2], [-0.35, -0.3, 0.38]]) kit.rod(ash, '#1f1b1e', [a, 0, b], [a + 0.1, l, b], 0.04)
      const fire = kit.live(row, x as number, 0, 0)
      const tongues = [[-0.3, 0.45, 0.26], [0.05, 0.5, 0.32], [0.35, 0.4, 0.25], [-0.1, 0, 0.34], [0.3, -0.2, 0.28]].map(([a, b, r], j) => { const f = kit.live(fire, a, 0, b); kit.cone(f, kit.lit('#ff7a1f'), r, 1.4, 0, 0, 0, 7); kit.cone(f, kit.lit('#ffd24a'), r * 0.55, 0.9, 0, 0, 0.12 + 0.01 * j, 7); return f })
      return { stack, ash, fire, tongues }
    })
    const year = ['1678', '1679'].map((s) => { const g = kit.live(row, 0, 2.55, 0.2); kit.sign(g, s, 0.6, 0, 0, 0, { bg: '#3a2224', ink: '#ffd9a0' }); return g })
    const joiners = ['#6d7f58', '#8c5a34'].map((c, i) => { const p = kit.person(row, -1.7 + i * 2.3, 0, 1.05, { coat: c, hat: '#7a2f28', size: 1.35, turn: Math.PI * 0.8 }); kit.rod(p.armR, '#7a5a3c', [0.03, -0.14, 0], [0.03, -0.14, 0.22], 0.015); kit.box(p.armR, '#4a4c55', 0.05, 0.12, 0.06, 0.03, -0.2, 0.22); return p })
    const burn = (t: number) => ramp(t, 0.9, 1.9) * (1 - ramp(t, 2.4, 4.1)) + ramp(t, 5, 5.9) * (1 - ramp(t, 6.4, 8.6))
    act('street', row, {
      seconds: 10, solo: true, // no war at a party
      cues: [...[0.5, 4.6].flatMap((s): [number, () => void][] => [[s, () => { sound.hiss({ from: 500, to: 1400, dur: 1.7, vol: 0.13 }); sound.note(36, { voice: 'brass', dur: 1.2, vol: 0.08 }) }], [s + 0.9, () => sparks.burst(at(row, 0, 1, 0), { n: 34, colors: ['#ff8a2a', '#ffd24a', '#6b6468'], up: 2, speed: 1.4, gravity: -0.4, life: 1.6, spread: 1.2 })]]), ...[2.6, 3, 3.4, 3.8, 6.8, 7.2, 7.6, 8, 8.4].map((s, i): [number, () => void] => [s, () => thud(62 + (i % 3) * 4)]), [8.9, () => sound.tune('67:.5 72:.5 76', { bpm: 220 })]],
      play(t) {
        const gone = burn(t), flame = hold(t, 0.4, 0.8, 1.6, 2.2) + hold(t, 4.6, 5, 5.7, 6.2)
        trio.forEach((h, i) => {
          // Going up, the houses rise in steps, one row of logs at a time.
          const rise = (t > 2.4 && t < 4.4) || t > 6.4 ? Math.ceil((1 - gone) * 7) / 7 : 1 - gone
          h.stack.visible = rise > 0.02; h.stack.scale.set(1, Math.max(0.01, rise), 1)
          h.ash.visible = gone > 0.3
          seen(h.fire, flame)
          h.tongues.forEach((f, j) => f.scale.set(1, 0.75 + 0.35 * Math.sin(t * 13 + j * 2 + i), 1))
        })
        seen(year[0], hold(t, 0.1, 0.5, 2.5, 2.9)); seen(year[1], hold(t, 4.3, 4.7, 6.6, 7))
        joiners.forEach((p, i) => { p.g.visible = (t > 2.5 && t < 4.3) || (t > 6.6 && t < 9.4); p.armR.rotation.x = -1.4 + 0.9 * Math.sin(t * 15 + i * 2) * (t < 9 ? 1 : 0); if (t > 8.7) { p.g.rotation.y = 0; p.armR.rotation.x = 0; p.armR.rotation.z = p.armL.rotation.z = 0; p.armL.rotation.z = -2.5; p.armR.rotation.z = 2.5 } else { p.g.rotation.y = Math.PI * 0.8; p.armL.rotation.z = p.armR.rotation.z = 0 } })
      },
      focus: 0.33, look: [0, 0.9, 0],
    })

    // ---------- the mine ----------
    const pit = kit.live(root, MINE[0], 0, MINE[1]), rock = '#7f7a76', wood = '#7a5638'
    pit.rotation.y = 0.18
    for (const [x, y, z, r, h] of [[-1.15, 0.3, -0.5, 0.62, 0.95], [1.15, 0.3, -0.5, 0.62, 0.9], [0, 1.75, -0.7, 1.2, 0.5], [-0.8, 1.35, -0.6, 0.6, 0.55], [0.85, 1.3, -0.6, 0.6, 0.55]]) kit.ball(pit, rock, r, x, y, z, h, 0.7)
    kit.ball(pit, DRIFT, 1.25, 0, 2.05, -0.75, 0.3, 0.75); kit.box(pit, '#1c181c', 1.5, 1.4, 0.1, 0, 0, -0.45)
    for (const s of [-1, 1]) kit.box(pit, wood, 0.14, 1.42, 0.16, s * 0.76, 0, 0.12)
    kit.box(pit, wood, 1.8, 0.16, 0.2, 0, 1.4, 0.12); kit.box(pit, DRIFT, 1.84, 0.06, 0.26, 0, 1.56, 0.12); kit.sign(pit, 'OLAV', 0.17, 0, 1.48, 0.235, { bg: '#4a3224', ink: '#f6e2b8' })
    for (const s of [-1, 1]) kit.rod(pit, '#565a62', [s * 0.14, 0.03, -0.3], [s * 0.14, 0.03, 1.5], 0.018)
    // The rock face, in lumps that will come loose, with ore behind.
    kit.box(pit, '#b5652c', 1.1, 0.85, 0.06, 0, 0, -0.4)
    for (const [x, y] of [[-0.35, 0.5], [0.1, 0.62], [0.32, 0.3], [-0.12, 0.25], [0.4, 0.68]]) kit.ball(pit, kit.glow('#ffb04a', '#ffc25a', 0.8), 0.07, x, y, -0.36)
    const lumps = ([[-0.42, 0.24, 0.3], [0.02, 0.22, 0.29], [0.44, 0.25, 0.3], [-0.26, 0.66, 0.3], [0.24, 0.67, 0.31]] as P3[]).map(([x, y, r], i) => { const g = kit.live(pit, x, y, -0.26); kit.mesh(g, new T.DodecahedronGeometry(r), ['#8b857f', '#76706c', '#837c74'][i % 3]); return { g, x, y } })
    const hot = kit.live(pit, 0, 0.45, 0.02), heat = kit.halo(hot, '#ff5a1e', 2.2, 0, 0, 0, { always: true, strength: 0.8 }); heat.renderOrder = 2
    const pile = kit.live(pit, 0, 0, 0.3)
    for (let i = 0; i < 6; i++) kit.rod(pile, i % 2 ? '#9a6b42' : '#7a5134', [-0.32, 0.06 + Math.floor(i / 2) * 0.1, -0.12 + (i % 2) * 0.2], [0.32, 0.06 + Math.floor(i / 2) * 0.1, -0.12 + (i % 2) * 0.2], 0.05)
    const blaze = kit.live(pit, 0, 0.2, 0.3), tongue = [[-0.22, 0.2], [0, 0.26], [0.22, 0.2]].map(([x, r]) => { const f = kit.live(blaze, x, 0, 0); kit.cone(f, kit.lit('#ff7a1f'), r, 0.95, 0, 0, 0, 7); kit.cone(f, kit.lit('#ffd24a'), r * 0.55, 0.6, 0, 0, 0.1, 7); return f })
    const delver = kit.person(pit, 1, 0, 0.9, { coat: '#5c6a72', trousers: '#4a3c34', hat: '#8c3527', size: 1.4 }), bar = kit.live(delver.armR, 0.03, -0.14, 0); kit.rod(bar, '#3e4048', [0, 0, -0.2], [0, 0.05, 0.55], 0.018)
    act('mine', pit, {
      seconds: 9.5,
      cues: [[1.1, () => { sound.hiss({ from: 400, to: 1300, dur: 3, vol: 0.14 }); sparks.burst(at(pit, 0, 0.4, 0.4), { n: 16, colors: ['#ff8a2a', '#ffd24a'], up: 1.4, gravity: -0.2 }) }], [2.8, () => thud(50)], [3.5, () => thud(45, 0.2)], [4.3, () => { thud(33, 0.3); sound.hiss({ from: 900, to: 120, dur: 1, vol: 0.28 }); sparks.burst(at(pit, 0, 0.5, 0.2), { n: 46, colors: ['#8b857f', '#cfc8c0', '#ffb04a'], up: 2, speed: 1.9, size: 0.07 }) }], [6.2, () => sound.note(74, { vol: 0.1 })], [6.8, () => sound.note(74, { vol: 0.1 })], [7.5, () => { sound.tune('72:.4 76:.4 79:.4 84', { bpm: 240 }); sparks.burst(at(pit, 0, 0.6, 0), { n: 18, colors: ['#ffc25a', '#e08a3a'] }) }]],
      play(t) {
        const burnt = ramp(t, 1.2, 4), fall = part(t, 4.3, 4.9), hide = hold(t, 1.2, 1.7, 5, 5.5)
        pile.scale.setScalar(Math.max(0.01, pop(part(t, 0, 0.4)) * (1 - ramp(t, 3.8, 4.4)))); pile.visible = t > 0
        seen(blaze, hold(t, 0.9, 1.5, 4, 4.5)); tongue.forEach((f, i) => f.scale.set(1, 0.8 + 0.3 * Math.sin(t * 14 + i * 2), 1))
        seen(hot, hold(t, 1.2, 3, 4.6, 5.4))
        lumps.forEach(({ g, x, y }, i) => {
          const back = ramp(t, 8.7, 9.4)
          g.position.set(x + (x * 1.1) * fall * (1 - back) + 0.015 * burnt * (1 - fall) * Math.sin(t * 40 + i), lerp(lerp(y, 0.14, fall * fall), y, back), -0.26 + (0.75 + 0.25 * dice(i)) * fall * (1 - back))
          g.rotation.set(fall * (1 - back) * (2 + i), 0, fall * (1 - back) * i); g.scale.setScalar(1 - 0.35 * fall * (1 - back))
        })
        // Light the fire, get out of the way, come back with the iron bar.
        const work = ramp(t, 5, 5.6) * (1 - ramp(t, 8, 8.6))
        delver.g.position.set(lerp(1, 0.55, work) + 0.35 * hide, 0, lerp(0.9, 0.7, work) + 0.35 * hide)
        delver.g.rotation.y = t > 0 ? lerp(-2.2, 0.6, hide) : 0.3
        delver.g.scale.setScalar(1.4 * (1 - 0.25 * hide)); delver.walk(t * 10, 0.5 * (hold(t, 1.1, 1.3, 1.6, 1.8) + hold(t, 5, 5.2, 5.6, 5.8)))
        const cheer = hold(t, 7.4, 7.7, 8.5, 8.8)
        delver.armR.rotation.x = -1.2 * work + 0.6 * work * Math.sin(t * 10) * (1 - cheer) - 1.2 * cheer; delver.armL.rotation.x = -2.6 * cheer
        delver.armL.rotation.z = -1.9 * hide * (1 - work); delver.armR.rotation.z = 1.9 * hide * (1 - work)
        bar.visible = work > 0.05
      },
      focus: 0.26, look: [0.1, 0.75, 0.3],
    })
    // Turf-roofed cabins where the miners slept.
    for (const [x, z, t] of [[8.9, -10, 0.4], [15.9, -5, 0.1]]) {
      const g = kit.group(root, x, 0, z); g.rotation.y = t
      kit.house(g, LOG, 0, 0, { w: 1, d: 0.9, h: 0.45, roof: '#76854f', pitch: 0.45, trim: '#8a6a4c', chimney: false }); kit.box(g, '#8d8680', 0.2, 0.36, 0.2, 0.05, 0.62, -0.1)
      for (const [a, b, s] of [[-0.3, 0.2, 0.2], [0.3, -0.2, 0.22], [0.28, 0.28, 0.16], [-0.32, -0.25, 0.18]]) kit.ball(g, DRIFT, s, a, 0.69 - Math.abs(a) * 0.45 + 0.17, b, 0.05, s)
      for (let i = 0; i < 9; i++) kit.cone(g, '#94a45c', 0.02, 0.12, (i % 2 ? 1 : -1) * (0.1 + 0.4 * dice(i, 3)), 0.86 - (0.1 + 0.4 * dice(i, 3)) * 0.9, -0.4 + i * 0.1, 4)
    }

    // ---------- the smelter ----------
    const works = kit.live(root, 9.3, 0, -3.2), tar = '#4a3228'
    works.rotation.y = -0.4
    kit.cut(works, tar, [[-1.25, 0], [1.25, 0], [1.25, 1], [0, 1.85], [-1.25, 1]], 1.7); kit.box(works, '#8f8a86', 2.6, 0.12, 1.8)
    for (const s of [-1, 1]) { const r = kit.box(works, DRIFT, 1.62, 0.09, 1.95, s * 0.66, 1.4, 0); r.rotation.z = -s * Math.atan2(0.85, 1.25) }
    for (let i = 0; i < 9; i++) kit.box(works, '#3a261f', 0.03, 1 + 0.8 * (1 - Math.abs(i - 4) / 4.4), 0.03, (i - 4) * 0.29, 0.02, 0.86)
    kit.box(works, '#8d8078', 0.5, 0.95, 0.5, -0.55, 1.4, -0.3); kit.box(works, '#6f6058', 0.56, 0.08, 0.56, -0.55, 2.32, -0.3)
    kit.box(works, tar, 0.36, 0.4, 0.36, 0.3, 1.7, 0.45); kit.cone(works, DRIFT, 0.32, 0.34, 0.3, 2.1, 0.45, 4).rotation.y = Math.PI / 4; kit.box(works, '#1f191a', 0.2, 0.24, 0.38, 0.3, 1.76, 0.45)
    kit.box(works, '#8f8a86', 1.02, 0.86, 0.06, 0, 0, 0.87); kit.box(works, '#241a1a', 0.84, 0.76, 0.08, 0, 0, 0.87)
    for (const s of [-1, 1]) kit.box(works, kit.window, 0.22, 0.24, 0.04, s * 0.88, 0.45, 0.87)
    const maw = kit.live(works, 0, 0.36, 0.93); kit.ball(maw, kit.lit('#ff8a2a'), 0.32, 0, 0, 0, 0.3, 0.04); kit.ball(maw, kit.lit('#ffe07a'), 0.19, 0, -0.04, 0.02, 0.18, 0.04); kit.halo(maw, '#ff7a2a', 2.2, 0, 0, 0.3, { always: true, strength: 0.6 })
    // Eleven stumps. For a few seconds they are a forest again.
    const lot = ([[5.6, -7.6], [6.2, -8.4], [6.5, -7.3], [7, -8.1], [7.4, -7.3], [7.7, -8.6], [8, -7.8], [8.4, -7.1], [8.6, -8.4], [6.9, -9], [9.1, -7.6]] as P2[]).map(([x, z]): P2 => { const a = x - 9.3, b = z + 3.2, c = Math.cos(0.4), d = Math.sin(0.4); return [a * c + b * d, b * c - a * d] })
    const wood11 = lot.map(([x, z]) => { kit.disk(works, '#9a7450', 0.09, 0.13, x, 0, z, 0.08, 8); kit.disk(works, '#d9b98a', 0.075, 0.012, x, 0.13, z, 0.075, 8); const g = kit.live(works, x, 0, z); kit.spruce(g, 0, 0, 1.15); return { g, x, z } })
    const cake = kit.live(works, 0, 0, 0); { const c = kit.disk(cake, '#d9752e', 0.24, 0.08, 0, 0, 0, 0.22); c.rotation.x = Math.PI / 2; kit.ball(cake, '#ffc08a', 0.06, 0.08, 0.1, 0.08, 0.05, 0.01) }
    const smelterer = kit.person(works, -0.95, 0, 1.35, { coat: '#8b4a34', trousers: '#3a3532', hat: '#33343c', size: 1.4, turn: 0.4 })
    const pour = [0, 1, 2, 3, 4, 5].map((i) => { const x = 1.55 + i * 0.14, z = -0.35 + i * 0.22, g = kit.live(works, x, 0.05, z); kit.ball(g, kit.lit(i % 2 ? '#ff6a1e' : '#ffb03a'), 0.17, 0, 0, 0, 0.09, 0.17); return g })
    const top = () => at(works, -0.55, 2.5, -0.3)
    let puff = 0
    act('smelter', works, {
      seconds: 10,
      cues: [[0.2, () => sound.tune('60:.3 64:.3 67:.3 72:.3', { bpm: 260, voice: 'wood' })], ...wood11.map((_, i): [number, () => void] => [2.1 + i * 0.38, () => { sound.hiss({ from: 600 + i * 60, to: 250, dur: 0.35, vol: 0.13 }); sparks.burst(top(), { n: 7, colors: ['#3f3a40', '#6b6468', '#ff9a3a'], up: 1.5, speed: 0.4, gravity: -0.6, size: 0.09, life: 1.5 }) }]), [6.9, () => sound.note(79, { vol: 0.13, dur: 1.2 })], [7.3, () => sound.hiss({ from: 1400, to: 300, dur: 1.4, vol: 0.1 })], [8, () => sound.tune('55:.6 54:.6 53:1.4', { bpm: 200, voice: 'brass', vol: 0.05 })]],
      play(t) {
        const fire = hold(t, 1.6, 2.4, 8.4, 9.4)
        wood11.forEach(({ g, x, z }, i) => {
          const s = 1.4 + i * 0.38, k = part(t, s, s + 0.7)
          g.visible = t > 0 && k < 1; g.position.set(lerp(x, 0, k), 2.7 * 4 * k * (1 - k) + 0.25 * k, lerp(z, 0.95, k))
          g.scale.setScalar(Math.max(0.01, pop(part(t, 0.1 + i * 0.05, 0.5 + i * 0.05)) * (1 - 0.6 * k))); g.rotation.x = -k * 4
        })
        seen(maw, fire * (1 + 0.12 * Math.sin(t * 17)))
        const out = ramp(t, 6.7, 7.7), end = 1 - ramp(t, 9.4, 9.9)
        cake.visible = t > 6.7 && end > 0.02; cake.position.set(0.55 * out, 0.24, 1 + 0.8 * out); cake.rotation.set(0, 0.35, -out * 7); cake.scale.setScalar(Math.max(0.01, end))
        pour.forEach((g, i) => seen(g, hold(t, 7 + i * 0.12, 7.2 + i * 0.12, 8.6 + i * 0.1, 9.4 + i * 0.06)))
        // He looks at one small plate of copper, and then at where the forest was.
        const shrug = hold(t, 8, 8.3, 9.2, 9.6)
        smelterer.g.rotation.y = 0.4 + (t > 0 ? 0.7 * shrug : 0); smelterer.armR.rotation.x = -1 * hold(t, 1.4, 1.7, 5.9, 6.3) * (1 + 0.4 * Math.sin(t * 16)); smelterer.armL.rotation.z = -1.3 * shrug; smelterer.armR.rotation.z = 1.3 * shrug; smelterer.head.rotation.z = 0.3 * shrug
      },
      focus: 0.37, look: [-0.7, 0.9, -0.6],
    })
    every((_, dt) => { if ((puff += dt) > 1.1) { puff = 0; sparks.burst(top(), { n: 1, colors: ['#eef2f5'], up: 0.6, speed: 0.1, gravity: -0.15, size: 0.11, life: 2.4 }) } })

    // ---------- the winter fair ----------
    const fair = kit.live(town)
    const stall = (p: T.Object3D, x: number, z: number, a: string, wares: string[]) => {
      const g = kit.group(p, x, 0, z)
      kit.box(g, '#8f6a48', 0.95, 0.34, 0.42); kit.box(g, '#b58a5e', 1.02, 0.04, 0.5, 0, 0.34, 0)
      for (const s of [-1, 1]) kit.rod(g, '#6b4c36', [s * 0.46, 0, -0.2], [s * 0.46, 0.92, -0.2], 0.022)
      for (let i = 0; i < 6; i++) { const m = kit.box(g, i % 2 ? '#fff7ea' : a, 0.18, 0.03, 0.72, (i - 2.5) * 0.18, 0.88, 0.02); m.rotation.x = 0.35 }
      wares.forEach((c, i) => kit.ball(g, c, 0.08, -0.36 + i * 0.18, 0.43, 0.06, 0.06))
      return g
    }
    const booth = kit.group(root, 5, 0, -5); booth.rotation.y = 0.35; stall(booth, 0, 0, '#b8322e', ['#e9ddc6', '#b8322e', '#4f7488', '#e9ddc6', '#5b7f63'])
    const extra = kit.live(fair); stall(extra, -2, -7, '#4f7488', ['#d99a3c', '#8c5a34', '#d99a3c', '#8c5a34', '#d99a3c'])
    const horseColors = [['#b8803f', '#f3e4c4'], ['#5a3a2a', '#2c2020'], ['#d9b27c', '#3a2c26'], ['#7a4a2c', '#2c2020'], ['#ece6da', '#cfc6b8']]
    const train = horseColors.map(([coat, mane], i) => sledge(kit, fair, { coat, mane, load: ['#8a6a44', '#b8322e', '#5b7f63', '#8a6a44', '#4f7488'][i], hat: ['#4a3426', '#7a5a3c', '#4a3426', '#2f2a2a', '#7a5a3c'][i] }))
    const guests = Array.from({ length: 12 }, (_, i) => doll(kit, fair, (i % 2 ? 1 : -1) * 0.8, -1.6 + Math.floor(i / 2) * 1.5, ['#d8573c', '#3b7ea1', '#e9b23b', '#5b7f63', '#8a5a9e', '#c94f6d'][i % 6], ['#fff6e6', '#b8322e', '#30384a'][i % 3], 1.15))
    guests.forEach((g, i) => (g.rotation.y = i % 2 ? -0.7 : 0.7))
    // Over the river, across the ore square and down Kjerkgata, the way they still come.
    const lane = new T.CatmullRomCurve3(([[11.7, -14.5], [9.4, -12.8], [7.85, -11.8], [4.7, -9.9], [2.1, -8.2], [0.5, -6.6], [0, -5], [0, -2], [0, 3], [0, 8], [-0.2, 12], [0.2, 16.6]] as P2[]).map(([x, z]) => new T.Vector3(x, 0.03, z)))
    act('market', fair, {
      seconds: 11.5,
      cues: [...Array.from({ length: 26 }, (_, i): [number, () => void] => [0.2 + i * 0.38, () => { sound.note(93 + (i % 3) * 2, { vol: 0.045, dur: 0.25, voice: 'glass' }); sound.note(43, { vol: 0.05, dur: 0.1, voice: 'wood' }) }]), [3, () => sound.glide(900, 620, { dur: 0.5, type: 'sawtooth', vol: 0.03 })], [3.4, () => sound.tune('67:.5 71:.5 74:.5 79 74:.5 79:2', { bpm: 190, vol: 0.09, voice: 'wood' })]],
      play(t) {
        fair.visible = t > 0
        train.forEach((g, i) => {
          const u = part(t, 0.1 + i * 0.95, 7.3 + i * 0.95)
          g.visible = u > 0 && u < 1
          lane.getPointAt(u, g.position); const d = lane.getTangentAt(u)
          g.rotation.y = -Math.atan2(d.z, d.x); g.horse.trot(t * 13 + i, 0.6); g.horse.head.rotation.z = 0.1 * Math.sin(t * 13 + i)
        })
        const here = hold(t, 0.6, 1.2, 10.4, 11.2)
        guests.forEach((g, i) => { seen(g, pop(part(here, 0, 1)), 1.15); g.position.y = 0.1 * Math.abs(Math.sin(t * 6 + i)) * hold(t, 2.5, 3, 9.5, 10.3) })
        seen(extra, here)
      },
      focus: 0.41, look: [0, 0.3, -1.4],
    })

    // ---------- the lake ----------
    // Femunden, really a day's drive with a horse to the south-east.
    const lakeAt: P2 = [11.2, 9.2], L: P2 = [-9.2, 11.2], shore: P2[] = [[9.2, 14.6], [8.7, 12.4], [8.6, 10.4], [8.9, 8.5], [9.6, 7.2], [10.8, 6.6], [12.3, 6.7], [13.4, 5.8], [14.4, 4.8], [17.2, 4.7], [16, 10]]
    kit.area(root, kit.water('#2c6f94', '#8fd0dd'), shore, { h: 0.03, rim: R })
    const lake = kit.live(root, lakeAt[0], 0, lakeAt[1]); lake.rotation.y = Math.PI / 2
    const ice = ([[-1.6, -1.35, 1.35], [0.2, -1.5, 1.05], [1.45, -0.85, 0.85], [-2.2, 0.4, 1.25], [-0.4, 0, 1.2], [1.2, 0.4, 1], [-1.4, 1.7, 1.05], [0.2, 1.7, 1.15], [0.6, 2.9, 0.6], [1.9, 2.1, 0.9], [2.6, 3.1, 1], [1.3, 3, 0.8], [3.7, 3.4, 0.7], [-2.9, 2.6, 1.2], [-0.8, 3.7, 1.2], [1.2, 4.3, 1], [2.9, 4.5, 1], [-3.8, 1.2, 0.9]] as P3[]).map(([x, z, r], i) => {
      const g = kit.live(lake, x, 0.035, z), n = 7
      kit.area(g, ['#cfe2ec', '#d8e8f0', '#c8dde9'][i % 3], Array.from({ length: n }, (_, j): P2 => { const a = (j / n) * TAU + i, d = r * (0.88 + 0.2 * dice(i, j)), px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d, o = Math.hypot(px + L[0], pz + L[1]), k = o > R - 0.02 ? (R - 0.02) / o : 1; return [(px + L[0]) * k - L[0] - x, (pz + L[1]) * k - L[1] - z] }), { h: 0.02, soft: false })
      return g
    })
    const ship = kit.boat(lake, 0, 0, { len: 1.7, color: '#23252c', cabin: '' }); ship.scale.setScalar(0.88)
    kit.box(ship, '#8c3527', 1.35, 0.05, 0.5, -0.12, 0.02, 0); kit.box(ship, '#f6f6f1', 0.95, 0.24, 0.36, -0.18, 0.18, 0); kit.box(ship, kit.window, 0.86, 0.1, 0.38, -0.18, 0.26, 0); kit.box(ship, '#8a5a36', 1.05, 0.035, 0.44, -0.18, 0.42, 0)
    kit.box(ship, '#f6f6f1', 0.26, 0.2, 0.3, 0.14, 0.45, 0); kit.box(ship, kit.window, 0.27, 0.08, 0.31, 0.14, 0.52, 0); kit.disk(ship, '#23232b', 0.085, 0.5, -0.18, 0.45, 0); kit.disk(ship, '#d8a63c', 0.09, 0.08, -0.18, 0.72, 0)
    kit.flag(ship, -0.76, 0.18, 0, { h: 0.55 })
    const raft = kit.live(lake); for (let i = 0; i < 6; i++) kit.rod(raft, ['#a87848', '#8f6238', '#b98a58'][i % 3], [-0.55, 0.05, (i - 2.5) * 0.14], [0.45, 0.05, (i - 2.5) * 0.14], 0.065)
    kit.rod(raft, '#4a3426', [0.45, 0.08, 0], [1.05, 0.12, 0], 0.012)
    const skater = kit.person(lake, 0, 0, 0, { coat: '#d8573c', hat: '#fff6e6', size: 1.35 })
    const loop = new T.CatmullRomCurve3(([[0.8, -1], [1.35, 0.2], [1.5, 1.5], [2.6, 2.6], [2.2, 3.1], [1.2, 2.25], [0, 0.85], [-1, -0.4], [-1.15, -1.4], [-0.1, -1.7]] as P2[]).map(([x, z]) => new T.Vector3(x, 0.09, z)), true)
    const toot = () => { for (const n of [50, 57]) sound.note(n, { voice: 'brass', dur: 0.8, vol: 0.07 }); sparks.burst(at(ship, -0.18, 1, 0), { n: 12, colors: ['#ffffff'], up: 1.1, speed: 0.3, gravity: -0.4, size: 0.1, life: 1.4 }) }
    act('femund', lake, {
      seconds: 11,
      cues: [[0.2, () => sound.hiss({ from: 2400, to: 700, dur: 1.2, vol: 0.1 })], [0.6, () => sound.glide(900, 200, { dur: 0.4, vol: 0.06 })], [1.4, toot], ...[2.5, 3.5, 4.5, 5.5, 6.5].map((s): [number, () => void] => [s, () => { thud(38, 0.08); sparks.burst(at(ship, -0.18, 1, 0), { n: 5, colors: ['#ffffff', '#d9dde2'], up: 0.9, speed: 0.2, gravity: -0.3, size: 0.09, life: 1.4 }) }]), [8, () => { sound.glide(300, 1500, { dur: 0.5, vol: 0.06 }); sound.note(98, { voice: 'glass', vol: 0.1 }) }], [8.5, toot], [9, () => sound.hiss({ from: 3000, to: 1800, dur: 1.5, vol: 0.05 })]],
      play(t) {
        const thaw = hold(t, 0.2, 1.3, 7.6, 8.3), u = 0.97 * ramp(t, 1.3, 7.9) % 1
        ice.forEach((g, i) => { g.scale.setScalar(Math.max(0.01, 1 - thaw)); g.visible = thaw < 0.97; g.position.y = 0.035 + i * 0.0015 })
        const pose = (g: T.Object3D, k: number) => { loop.getPointAt(((k % 1) + 1) % 1, g.position); const d = loop.getTangentAt(((k % 1) + 1) % 1); g.rotation.y = -Math.atan2(d.z, d.x) }
        pose(ship, u); ship.position.y = 0.09; ship.rotation.z = 0.03 * thaw * Math.sin(t * 3)
        if (t === 0) { ship.rotation.y = -1.45 }
        else ship.rotation.y = lerp(-1.45, ship.rotation.y, ramp(t, 1.3, 1.9) * (1 - ramp(t, 7.5, 7.9)))
        pose(raft, u - 0.125); raft.position.y = 0.02; raft.visible = t > 1 && t < 8.2; raft.scale.setScalar(Math.max(0.01, hold(t, 1, 1.5, 7.7, 8.1)))
        const glide = part(t, 8.3, 10.8), a = 2.6 - glide * 3.4
        skater.g.visible = glide > 0 && glide < 1; skater.g.position.set(-0.3 + Math.cos(a) * 1.6, 0.07, 0.6 + Math.sin(a) * 1.35); skater.g.rotation.set(0, Math.atan2(Math.sin(a), -Math.cos(a)), 0.15 * Math.sin(t * 5))
        skater.armL.rotation.z = -0.9; skater.armR.rotation.z = 2.4 + 0.3 * Math.sin(t * 12); skater.legL.rotation.x = 0.5 * Math.sin(t * 5); skater.legR.rotation.x = -0.5 * Math.sin(t * 5)
      },
      focus: 0.34, look: [0, 0.3, 0.2],
    })

    // ---------- the find ----------
    const RX = 4.7, RZ = -11.9, RY = vola(RX, RZ), hill = kit.live(root, RX, RY, RZ)
    const ground = (x: number, z: number) => vola(RX + x, RZ + z) - RY
    kit.ball(hill, '#6f7d4a', 0.42, 0.25, ground(0.25, 0.35) - 0.02, 0.35, 0.1, 0.32)
    const deer = reindeer(kit, hill, -0.25, 0, 0.3, { size: 1.9 })
    const sod = kit.live(hill, 0.3, ground(0.3, 0.4) + 0.06, 0.4); kit.ball(sod, '#8c9a5a', 0.3, 0, 0, 0, 0.07, 0.24); kit.ball(sod, DRIFT, 0.18, 0.05, 0.05, -0.03, 0.04, 0.14)
    const ore = kit.live(hill, 0.3, 0, 0.4); kit.mesh(ore, new T.DodecahedronGeometry(0.32), '#d2772f'); for (const [a, b, c] of [[0.2, 0.15, 0.15], [-0.15, 0.22, 0.14], [0.02, -0.05, 0.3], [0.25, -0.1, 0.1]]) kit.ball(ore, kit.lit('#ffd27a'), 0.06, a, b, c); kit.ball(ore, '#5f9a7c', 0.12, -0.2, -0.05, 0.18)
    kit.halo(ore, '#ffb45a', 1.7, 0, 0, 0.1, { always: true, strength: 0.7 })
    const hunter = kit.person(hill, -1.35, ground(-1.35, 0.5), 0.5, { coat: '#6e5136', trousers: '#4a4038', hat: '#a53a2a', size: 1.65, turn: 1.3 }), bow = kit.live(hunter.armR, 0.03, -0.14, 0.02); kit.tube(bow, '#c8995e', [[0, -0.24, 0], [0, -0.1, 0.09], [0, 0.1, 0.09], [0, 0.24, 0]], 0.014)
    secret('find', hill, {
      seconds: 8.5,
      cues: [...[0.4, 0.8, 1.2, 1.6].map((s): [number, () => void] => [s, () => { thud(55, 0.12); sparks.burst(at(hill, 0.3, 0.15, 0.4), { n: 7, colors: ['#8c9a5a', '#ffffff', '#5a4632'], up: 1.3, speed: 0.9 }) }]), [2, () => { sound.tune('72:.4 79:.4 84:.4 91:1.4', { bpm: 260, voice: 'glass' }); sparks.burst(at(hill, 0.3, 0.7, 0.4), { n: 26, colors: ['#ffc25a', '#e08a3a', '#fff2c8'] }) }], [3.4, () => sound.glide(400, 1100, { dur: 0.3 })], [4.2, () => sound.tune('67:.5 67:.5 72 67:.5 76:1.5', { bpm: 230, voice: 'wood' })], [6.2, () => sound.glide(260, 170, { dur: 0.5, type: 'triangle', vol: 0.08 })]],
      play(t) {
        const dig = hold(t, 0.2, 0.4, 1.7, 1.9), pull = hold(t, 1.9, 2.4, 7.6, 8.2), joy = hold(t, 3.2, 3.5, 7, 7.6), off = ramp(t, 5.8, 7) * (1 - ramp(t, 7.9, 8.4))
        deer.head.position.y = 0.46 - 0.16 * dig; deer.head.rotation.z = -0.6 * dig + 0.35 * hold(t, 2.2, 2.6, 5.2, 5.8)
        deer.trot(t * 16, 0.75 * dig + 0.5 * hold(t, 5.8, 6, 6.8, 7)); deer.rotation.y = Math.PI * hold(t, 5.7, 6, 7.9, 8.4)
        deer.position.set(-0.25 - 0.95 * off, ground(-0.25 - 0.95 * off, 0.3 + 0.3 * off), 0.3 + 0.3 * off)
        sod.position.set(0.3 + 1.2 * pull, ground(0.3 + 1.2 * pull, 0.4) + 0.06 + 0.7 * hop(t, 1.9, 2.4), 0.4); sod.rotation.z = -6.283 * part(t, 1.9, 2.4)
        seen(ore, pull, 1.15); ore.position.set(lerp(0.3, 1.05, pull), lerp(-0.2, 0.75, pull) + 0.04 * Math.sin(t * 3), 0.4); ore.rotation.y = t * 1.2
        const run = ramp(t, 2.6, 3.4) * (1 - ramp(t, 7.4, 8.2)), hx = lerp(-1.35, 0.35, run), hz = lerp(0.5, 1.15, run)
        hunter.g.position.set(hx, ground(hx, hz) + joy * 0.28 * Math.abs(Math.sin(t * 7)), hz); hunter.g.rotation.y = 1.3 - 0.9 * run
        hunter.walk(t * 12, 0.7 * (hold(t, 2.6, 2.7, 3.3, 3.4) + hold(t, 7.4, 7.5, 8.1, 8.2)))
        hunter.armL.rotation.z = -2.6 * joy; hunter.armR.rotation.z = 2.6 * joy; bow.visible = t < 2.5 || t > 8.2
      },
      idle(t) { const k = Math.max(0, Math.sin(t * 0.8)) ; deer.head.position.y = 0.46 - 0.14 * k; deer.head.rotation.z = -0.5 * k; deer.trot(t * 10, k > 0.6 ? 0.35 : 0) },
      focus: 0.21, look: [0.1, 0.55, 0.4], photo: 4.4,
    })

    // ---------- the farm in the back yard ----------
    const yard = kit.live(town, -1.18, 0, 1.75)
    kit.box(yard, '#4d6b50', 0.12, 0.78, 0.1, 0.02, 0, -0.32); kit.box(yard, '#4d6b50', 0.12, 0.78, 0.1, 0.02, 0, 0.32); kit.box(yard, '#4d6b50', 0.16, 0.1, 0.74, 0.02, 0.78, 0); kit.box(yard, DRIFT, 0.24, 0.06, 0.82, 0.02, 0.88, 0)
    const leaves = [-1, 1].map((s) => { const g = kit.live(yard, 0.05, 0.03, s * 0.28); kit.box(g, '#5f8a64', 0.05, 0.68, 0.27, 0, 0, -s * 0.135); for (const y of [0.12, 0.5]) kit.box(g, '#f3efe2', 0.06, 0.04, 0.27, 0, y, -s * 0.135); return g })
    const nose = kit.live(yard, 0.06, 0.42, 0)
    kit.box(nose, '#8a4a30', 0.14, 0.17, 0.18, 0.02, 0, 0); kit.box(nose, '#f0c4b4', 0.06, 0.1, 0.19, 0.1, 0, 0); for (const s of [-1, 1]) { kit.ball(nose, '#1f1a22', 0.018, 0.08, 0.13, s * 0.07); kit.rod(nose, '#efe3c8', [0.02, 0.16, s * 0.06], [0.04, 0.25, s * 0.11], 0.015) }
    // Behind the fronts: hay, wood, a pig sty and a cowshed.
    const farm = kit.group(town, -1.18, 0, 1.75), straw = '#d9b65c'
    kit.area(farm, '#c9b48c', [[-2.5, -1.75], [-1.1, -1.75], [-0.98, 0], [-1.05, 2.4], [-1.2, 3.6], [-2.5, 3.6], [-2.45, 1]], { y: 0.004, h: 0.025 })
    kit.box(farm, '#4a3328', 0.03, 0.36, 0.3, -2.28, 0, 0.88); kit.box(farm, '#a53a2a', 0.03, 0.36, 0.28, -2.32, 0, 1.22).rotation.y = 0.5
    kit.ball(farm, straw, 0.42, -1.45, 0.02, 3.0, 0.44, 0.36); kit.ball(farm, '#e6c878', 0.26, -1.7, 0.02, 3.25, 0.26); kit.ball(farm, straw, 0.24, -1.4, 0.02, -1.72, 0.2)
    for (const [x, z, w, d] of [[-2.15, 2.05, 0.75, 0.04], [-2.52, 2.4, 0.04, 0.74], [-1.79, 2.4, 0.04, 0.74], [-2.15, 2.77, 0.75, 0.04]]) for (const y of [0.1, 0.22]) kit.box(farm, '#8a6a4c', w, 0.05, d, x, y, z)
    kit.box(farm, '#6b4c36', 0.4, 0.1, 0.13, -2.2, 0, 2.2)
    const herd = kit.live(yard)
    const beasts = [cow(kit, herd, '#8a4a30', '#6e3823', 0.95), cow(kit, herd, '#f4f0e6', '#2b2628', 0.95), cow(kit, herd, '#b9b2a8', '#f4f0e6', 0.9)]
    const pig = kit.live(herd); pig.scale.setScalar(1.2); kit.ball(pig, '#f0a7a0', 0.2, 0, 0.2, 0, 0.14, 0.13); kit.ball(pig, '#f0a7a0', 0.1, 0.2, 0.23, 0); kit.disk(pig, '#d9827c', 0.045, 0.04, 0.32, 0.22, 0).rotation.z = Math.PI / 2; for (const s of [-1, 1]) { kit.cone(pig, '#e08f88', 0.035, 0.07, 0.17, 0.3, s * 0.06, 5); for (const u of [-0.1, 0.1]) kit.box(pig, '#e08f88', 0.05, 0.1, 0.05, u, 0, s * 0.07) }
    const hens = [0, 1, 2].map((i) => { const g = kit.live(herd); kit.ball(g, ['#fff7ea', '#b8652e', '#fff7ea'][i], 0.1, 0, 0.13, 0, 0.09, 0.08); kit.ball(g, ['#fff7ea', '#b8652e', '#fff7ea'][i], 0.055, 0.09, 0.25, 0); kit.ball(g, '#d8322a', 0.03, 0.09, 0.31, 0); kit.cone(g, '#f0a63a', 0.02, 0.05, 0.14, 0.24, 0, 5).rotation.z = -1.57; kit.cone(g, '#6b4a35', 0.05, 0.12, -0.1, 0.16, 0, 5); return g })
    const dairymaid = kit.person(herd, 0, 0, 0, { coat: '#b8322e', hair: '#e0b04a', size: 1.35 }); kit.cone(dairymaid.g, '#3d5a78', 0.17, 0.26, 0, 0, 0); kit.disk(dairymaid.armR, '#c9ced4', 0.05, 0.1, 0.03, -0.26, 0, 0.065)
    const stool = kit.live(herd, -1.78, 0, -1.2); kit.disk(stool, '#8a6a4c', 0.09, 0.04, 0, 0.13, 0); for (const a of [0, 2.1, 4.2]) kit.rod(stool, '#6b4c36', [0.05 * Math.cos(a), 0.14, 0.05 * Math.sin(a)], [0.08 * Math.cos(a), 0, 0.08 * Math.sin(a)], 0.014)
    const pail = kit.live(herd, -1.5, 0, -1.2); kit.disk(pail, '#c9ced4', 0.07, 0.13, 0, 0, 0, 0.09); kit.disk(pail, '#ffffff', 0.075, 0.01, 0, 0.125, 0)
    const lad = kit.person(herd, -1.95, 0, 3.15, { coat: '#4f7488', trousers: '#4a4038', hat: '#a53a2a', size: 1.2, turn: 1.7 }), fork = kit.live(lad.armR, 0.03, -0.14, 0.02); kit.rod(fork, '#8a6a4c', [0, 0.16, -0.1], [0, -0.14, 0.26], 0.013); kit.ball(fork, straw, 0.09, 0, -0.12, 0.3, 0.06)
    /** Out through the gate, round the corner and down the street. */
    const street = (x: number, z: number, via: P2[] = []) => new T.CatmullRomCurve3([[x, z], ...via, [-0.6, 0], [0.3, 0], [1.05, 0.25], [1.15, 1.1], [1.1, 4.4]].map(([a, b]) => new T.Vector3(a, 0, b)), false, 'centripetal')
    /** `from` is when they leave; `turn` how they stand until then. */
    const parade: { g: T.Object3D; from: number; way: T.CatmullRomCurve3; turn: number; ahead: number; size: number; home: (t: number) => void; step: (t: number) => void }[] = [
      { g: beasts[2], from: 7, way: street(-1.45, 0.05), turn: 0, ahead: 0, size: 0.9, home: (t) => { beasts[2].head.rotation.z = 0.3 * hold(t, 5.4, 5.7, 6.4, 6.7) + 0.06 * Math.sin(t * 3); beasts[2].head.rotation.y = 0.5 * Math.sin(t * 1.3) }, step: (t) => { beasts[2].trot(t * 9, 0.45); beasts[2].head.rotation.set(0, 0, 0.12 * Math.sin(t * 4)) } },
      { g: beasts[0], from: 7.8, way: street(-1.35, 2.15, [[-1.3, 0.9]]), turn: -Math.PI / 2, ahead: 0, size: 0.95, home: (t) => { beasts[0].head.rotation.z = -0.5 + 0.18 * Math.sin(t * 5) }, step: (t) => { beasts[0].trot(t * 9, 0.45); beasts[0].head.rotation.z = 0.12 * Math.sin(t * 4) } },
      { g: beasts[1], from: 8.7, way: street(-1.3, -1.05, [[-1.15, -0.4]]), turn: Math.PI / 2, ahead: 0, size: 0.95, home: (t) => { beasts[1].head.rotation.z = -0.4 + 0.12 * Math.sin(t * 4.3) }, step: (t) => { beasts[1].trot(t * 9, 0.45); beasts[1].head.rotation.z = 0.12 * Math.sin(t * 4 + 1) } },
      { g: pig, from: 9.4, way: street(-2.1, 2.42, [[-1.4, 1.9], [-1.25, 0.8]]), turn: 2.2, ahead: 0, size: 1.2, home: (t) => { pig.position.y = 0.02 * Math.abs(Math.sin(t * 9)) }, step: (t) => { pig.position.y = 0.05 * Math.abs(Math.sin(t * 14)) + 0.45 * hop(t, 9.4, 10) } },
      ...hens.map((g, i) => ({ g, from: 9.9 + i * 0.3, way: street([-1.75, -1.35, -1.85][i], [-0.35, 0.65, 0.2][i]), turn: [0.4, 2.4, -1.2][i], ahead: 0, size: 1, home: (t: number) => { g.rotation.z = -0.75 * Math.max(0, Math.sin(t * 5 + i * 2)) }, step: (t: number) => { g.position.y = 0.12 * Math.abs(Math.sin(t * 11 + i)) } })),
      { g: dairymaid.g, from: 10.3, way: street(-1.78, -1.2, [[-1.3, -0.5]]), turn: Math.PI / 2, ahead: Math.PI / 2, size: 1.35, home: (t) => { const up = ramp(t, 8.1, 8.6); dairymaid.g.position.y = -0.07 * (1 - up); dairymaid.g.rotation.x = 0; dairymaid.armL.rotation.set(-1.2 * (1 - up) + 0.35 * Math.sin(t * 9) * (1 - up), 0, 0); dairymaid.armR.rotation.set(-1.2 * (1 - up) - 0.35 * Math.sin(t * 9) * (1 - up), 0, 0) }, step: (t) => { dairymaid.walk(t * 9); dairymaid.armL.rotation.z = -2.3 + 0.4 * Math.sin(t * 10) } },
    ]
    const eyes = kit.live(yard, 0.4, 0.4, 0.4)
    secret('cow', yard, {
      seconds: 14.8, solo: true, // the sledges to the fair come down the same street
      cues: [[0.3, () => moo(150)], [2.2, () => moo(130)], [4.4, () => sound.tune('81:.3 81:.3 81:.3 88:.6 81:.3 81:.3 88:.6', { bpm: 280, voice: 'wood', vol: 0.07 })], ...[5, 5.5, 6, 6.5, 7, 7.5].map((s): [number, () => void] => [s, () => sound.hiss({ from: 2400, to: 3400, dur: 0.16, vol: 0.04 })]), [5.5, () => moo(170)], [6.5, () => sound.glide(200, 320, { dur: 0.4, type: 'triangle', vol: 0.05 })], [8.4, () => sound.tune('74:.5 76:.5 79 76:.5 74', { bpm: 220, voice: 'glass', vol: 0.07 })], [9.4, () => { sound.glide(300, 190, { dur: 0.2, type: 'sawtooth', vol: 0.06 }); sound.glide(300, 190, { dur: 0.2, type: 'sawtooth', vol: 0.06, delay: 0.3 }) }], [11, () => moo(140)], [14.4, () => thud(48)]],
      play(t) {
        const open = hold(t, 6.4, 6.9, 13.8, 14.4)
        leaves.forEach((g, i) => (g.rotation.y = (i ? 1 : -1) * lerp(0.35, 1.75, open)))
        nose.visible = t < 2.6 || t > 14.5; nose.position.x = 0.06
        herd.visible = t > 2.1 // from the street nobody would guess
        for (const { g, from, way, turn, ahead, size, home, step } of parade) {
          const k = part(t, from, from + 4)
          way.getPointAt(k, g.position); g.rotation.set(0, 0, 0)
          const d = way.getTangentAt(Math.max(k, 0.02)), to = ahead - Math.atan2(d.z, d.x)
          g.rotation.y = turn + Math.atan2(Math.sin(to - turn), Math.cos(to - turn)) * ramp(k, 0, 0.1)
          seen(g, 1 - part(k, 0.96, 1), size); if (k > 0) step(t); else home(t)
        }
        pail.visible = t < 8.5; stool.visible = t < 14.2; // she takes the milk along
        seen(lad.g, 1 - part(t, 14, 14.4), 1.2)
        const pitch = Math.sin(t * 3); lad.armR.rotation.x = -0.9 - 0.7 * pitch; lad.armL.rotation.x = -0.7 - 0.7 * pitch; lad.g.rotation.x = 0.12 - 0.12 * pitch
        const over = ramp(t, 1.4, 4.4); eyes.position.set(lerp(0.4, -1.65, over), 0.4, lerp(0.4, 0.75, over))
      },
      idle(t) { nose.position.x = 0.05 + 0.05 * Math.sin(t * 1.3); nose.rotation.z = 0.08 * Math.sin(t * 2.1) },
      // First the street, all paint and good manners. Then over the roofs into the yard.
      walk: [[0, -10, 37, 0.85], [1.5, -10, 37, 0.85], [4.8, -157, 44, 0.8]],
      focus: 0.22, look: eyes, photo: 6,
    })

    // ---------- the kicksled ----------
    const slope = kit.live(town), road: P2[] = [[5.6, -2], [5.65, 2], [5.6, 6], [5.45, 9.2]]
    const sled = kit.live(slope, road[0][0], 0.04, road[0][1])
    for (const s of [-1, 1]) { kit.tube(sled, '#4c515b', [[-0.75, 0.02, s * 0.13], [0.35, 0.02, s * 0.13], [0.5, 0.1, s * 0.13]], 0.016); kit.rod(sled, '#c0703a', [0, 0.03, s * 0.13], [-0.08, 0.66, s * 0.13], 0.02); kit.rod(sled, '#c0703a', [0.3, 0.03, s * 0.13], [0.28, 0.3, s * 0.13], 0.018) }
    for (let i = 0; i < 4; i++) kit.box(sled, '#d98a4a', 0.06, 0.025, 0.28, 0.04 + i * 0.075, 0.29, 0); kit.rod(sled, '#c0703a', [-0.08, 0.66, -0.17], [-0.08, 0.66, 0.17], 0.022); kit.rod(sled, '#d98a4a', [-0.05, 0.48, -0.13], [-0.05, 0.48, 0.13], 0.02)
    const basket = kit.live(sled, 0.16, 0.31, 0); kit.disk(basket, '#c9a066', 0.1, 0.13, 0, 0, 0, 0.12); kit.ball(basket, '#5b9a63', 0.05, 0.03, 0.15, 0.03); kit.rod(basket, '#e6bc78', [-0.04, 0.1, 0], [-0.08, 0.28, -0.04], 0.025); kit.ball(basket, '#d8322a', 0.045, 0.02, 0.15, -0.05)
    const granny = kit.person(sled, -0.3, 0.02, 0, { coat: '#7a4a86', trousers: '#33343c', hair: '#e9e6e2', size: 1.4, turn: Math.PI / 2 }); kit.ball(granny.head, '#e9e6e2', 0.045, 0, 0.17, -0.05); kit.ring(granny.head, '#b8322e', 0.07, 0.025, 0, -0.01, 0).rotation.x = Math.PI / 2
    const tourist = kit.person(slope, 5.65, 0.03, 3, { coat: '#e9b23b', trousers: '#3b7ea1', hat: '#3b7ea1', size: 1.4 }); kit.box(tourist.g, '#2b2b33', 0.09, 0.07, 0.06, 0, 0.27, 0.09)
    const track = new T.CatmullRomCurve3([...road, [4.4, 10.1] as P2, [3.1, 10.3] as P2].map(([x, z]) => new T.Vector3(x, 0.04, z))), hit = 0.3, mark = track.getPointAt(hit)
    secret('spark', slope, {
      seconds: 9,
      cues: [...[0.4, 0.95, 1.5, 2.05, 2.6].map((s): [number, () => void] => [s, () => sound.hiss({ from: 2600, to: 1500, dur: 0.4, vol: 0.09 })]), [2.2, () => sound.tune('88:.4 88:.4', { bpm: 300 })], [3.35, () => { thud(48, 0.2); sound.glide(500, 1300, { dur: 0.4, vol: 0.08 }); sparks.burst(at(slope, mark.x, 0.3, mark.z), { n: 18, colors: ['#ffffff', '#dfe9f0'] }) }], [3.8, () => sound.hiss({ from: 1500, to: 3200, dur: 3, vol: 0.08 })], [6.8, () => sound.tune('72:.5 76:.5 79:.5 84', { bpm: 260, voice: 'wood' })]],
      play(t) {
        const home = t > 8.4, u = home ? 0 : t < 3.3 ? hit * part(t, 0.3, 3.3) ** 1.5 : lerp(hit, 1, part(t, 3.3, 7.2) * (2 - part(t, 3.3, 7.2)))
        track.getPointAt(u, sled.position); const d = track.getTangentAt(u); sled.rotation.y = -Math.atan2(d.z, d.x) + 0.1 * boing(t, 7.2, 14, 4)
        sled.scale.setScalar(home ? ramp(t, 8.4, 8.9) || 0.01 : Math.max(0.01, 1 - ramp(t, 8, 8.4)))
        const kick = hold(t, 0.3, 0.5, 3.1, 3.4) + 0.7 * hold(t, 3.8, 4, 5.6, 6)
        granny.g.visible = t > 0 && !home; granny.legR.rotation.x = kick * 0.9 * Math.sin(t * 11.4); granny.legL.rotation.x = 0; granny.g.rotation.x = 0
        granny.armL.rotation.x = granny.armR.rotation.x = -1.15; granny.armR.rotation.x -= 1.4 * hold(t, 6.8, 7.1, 7.8, 8)
        const caught = t >= 3.3
        tourist.g.visible = t > 0 && t < 8.35
        if (!caught) { tourist.g.position.set(mark.x, 0.03 + 0.04 * Math.abs(Math.sin(t * 9)), mark.z + 0.4); tourist.g.rotation.set(0, 0.35, 0); tourist.g.scale.setScalar(1.4 * Math.max(0.01, part(t, 0, 0.3))); tourist.walk(t * 9, 0.4); tourist.armL.rotation.set(-1.2, 0, 0); tourist.armR.rotation.set(-1.2, 0, 0) }
        else {
          // From here on he is luggage.
          const p = new T.Vector3(0.2, 0.18 + 0.35 * hop(t, 3.3, 3.8), 0).multiplyScalar(sled.scale.x).applyAxisAngle(new T.Vector3(0, 1, 0), sled.rotation.y).add(sled.position)
          tourist.g.position.copy(p); tourist.g.rotation.set(0, sled.rotation.y + Math.PI / 2, 0); tourist.g.scale.setScalar(1.4 * sled.scale.x)
          tourist.legL.rotation.x = tourist.legR.rotation.x = -1.35; tourist.armL.rotation.set(0, 0, -2.5 + 0.3 * Math.sin(t * 13)); tourist.armR.rotation.set(0, 0, 2.5 + 0.3 * Math.sin(t * 13))
        }
        basket.position.set(caught && !home ? -0.02 : 0.16, 0.31, 0); basket.visible = !caught || home; sled.updateMatrixWorld()
      },
      focus: 0.28, look: sled, photo: 4.6,
    })

    // ---------- Pippi's winter ----------
    const set = kit.live(root, 6.1, 0, 10); set.rotation.y = 0.2
    const dapple = horse(kit, set, 0, 0, 0, { coat: '#f7f5ef', mane: '#3a3336', spots: '#2f2a2e', size: 1.25 })
    const girl = kit.person(set, 0, 0, 0.12, { coat: '#e9c23b', trousers: '#8a5a34', hair: '#e2551f', size: 1.95 })
    kit.cone(girl.g, '#e9c23b', 0.15, 0.2, 0, 0.1, 0); for (const [u, v] of [[0.06, 0.2], [-0.05, 0.17]]) kit.box(girl.g, '#c8402e', 0.05, 0.05, 0.03, u, v, 0.09)
    for (const s of [-1, 1]) { kit.tube(girl.head, '#e2551f', [[s * 0.07, 0.09, 0], [s * 0.16, 0.1, 0], [s * 0.22, 0.16, 0]], 0.026); kit.ball(girl.head, '#3b7ea1', 0.022, s * 0.2, 0.145, 0) }
    const cam = kit.live(set, -1.5, 0, 0.55); for (const a of [0, 2.1, 4.2]) kit.rod(cam, '#4a4c55', [0, 0.55, 0], [Math.cos(a) * 0.2, 0, Math.sin(a) * 0.2], 0.018)
    const lens = kit.live(cam, 0, 0.62, 0); kit.box(lens, '#23232b', 0.34, 0.2, 0.17, 0, -0.08, 0); kit.disk(lens, '#3c3f49', 0.06, 0.13, 0.16, 0.02, 0).rotation.z = -Math.PI / 2; for (const u of [-0.09, 0.09]) { const w = kit.disk(lens, '#3c3f49', 0.1, 0.04, u, 0.2, -0.02); w.rotation.x = Math.PI / 2 }
    const crew = kit.person(set, -2, 0, 0.62, { coat: '#4f7488', trousers: '#3a3532', hat: '#b8322e', size: 1.4, turn: Math.PI / 2 })
    const slap = kit.live(set, -0.85, 0, 0.95), clap = kit.live(slap, -0.16, 0.62, 0); kit.box(slap, '#23232b', 0.36, 0.24, 0.02, 0, 0.36, 0); kit.box(slap, '#f6f6f1', 0.3, 0.05, 0.025, 0, 0.45, 0); kit.box(clap, '#f6f6f1', 0.36, 0.05, 0.03, 0.17, 0, 0); for (const u of [0.05, 0.17, 0.29]) kit.box(clap, '#23232b', 0.05, 0.052, 0.035, u, 0, 0)
    secret('pippi', set, {
      seconds: 9,
      cues: [[0.7, () => { sound.note(84, { voice: 'wood', vol: 0.2, dur: 0.1 }) }], [1.3, () => sound.glide(300, 700, { dur: 0.4 })], [2.6, () => sound.glide(150, 500, { dur: 1.1, type: 'triangle', vol: 0.1 })], [3.8, () => { sound.glide(900, 500, { dur: 0.6, type: 'sawtooth', vol: 0.04 }); sparks.burst(at(set, 0, 1.9, 0), { n: 20, colors: ['#ffffff', '#ffd76a'] }) }], [4.2, () => sound.tune('67:.5 72:.5 72:.5 76:.5 74:.5 72:.5 74', { bpm: 230, voice: 'wood' })], [5, () => thud(45, 0.16)], [7.3, () => { thud(36, 0.2); sparks.burst(at(set, 0, 0.1, 0.2), { n: 22, colors: ['#ffffff', '#dfe9f0'], speed: 1.6 }) }]],
      play(t) {
        seen(slap, hold(t, 0.1, 0.4, 1, 1.3)); clap.rotation.z = 0.6 * (1 - ramp(t, 0.6, 0.72))
        const enter = part(t, 1.2, 2.3), lift = hold(t, 2.6, 3.7, 6.7, 7.3), away = ramp(t, 8, 8.8)
        girl.g.visible = t > 1.2 && away < 1
        girl.g.position.set(lerp(1.9, 0, enter) + 1.9 * away, 0.25 * Math.abs(Math.sin(enter * 9.4)), lerp(0.7, 0.06 + 0.4 * (1 - lift), enter))
        girl.g.rotation.y = enter < 1 ? -1.4 : away > 0 ? 1.4 : 0
        girl.walk(t * 11, enter < 1 || away > 0 ? 0.7 : 0)
        const armUp = Math.max(hold(t, 2.3, 2.6, 7.1, 7.5), 0)
        girl.armL.rotation.z = -2.9 * armUp; girl.armR.rotation.z = 2.9 * armUp
        // She lets go with one hand, to wave.
        girl.armR.rotation.z -= 1.4 * hold(t, 4.3, 4.6, 6, 6.3) * (0.5 + 0.5 * Math.sin(t * 9))
        dapple.position.y = 0.58 * lift + 0.05 * lift * Math.sin(t * 2); dapple.rotation.z = 0.06 * lift * Math.sin(t * 3); dapple.trot(t * 11, 0.45 * lift); dapple.head.rotation.z = 0.3 * hold(t, 3, 3.6, 6.8, 7.2)
        dapple.position.x = -0.03
        lens.rotation.z = 0.35 * lift
        const faint = hold(t, 4.7, 5.05, 7.8, 8.6)
        crew.g.rotation.set(0, Math.PI / 2, 1.5 * faint); crew.g.position.y = 0.06 * faint; crew.armL.rotation.x = crew.armR.rotation.x = -1.3 * (1 - faint)
      },
      idle(t) { dapple.head.rotation.z = 0.08 * Math.sin(t * 1.2) },
      focus: 0.24, look: [-0.6, 0.75, 0.1], photo: 4.1,
    })

    // ---------- thick milk ----------
    const table = kit.live(root, 6.5, 0, -3.7); table.rotation.y = 0.35
    kit.box(table, '#b58a5e', 0.95, 0.06, 0.55, 0, 0.42, 0); for (const s of [-1, 1]) kit.box(table, '#8f6a48', 0.08, 0.42, 0.42, s * 0.38, 0, 0)
    kit.lathe(table, '#4f7488', [[0, 0], [0.12, 0], [0.24, 0.16], [0.22, 0.16], [0, 0.1]], 0.05, 0.48, 0); kit.disk(table, '#fffaf0', 0.21, 0.03, 0.05, 0.6, 0); kit.lathe(table, '#e9ddc6', [[0, 0], [0.09, 0], [0.1, 0.16], [0.05, 0.24], [0.06, 0.3], [0, 0.3]], -0.33, 0.48, 0.02)
    const eater = kit.person(table, 0.05, 0, -0.42, { coat: '#5b7f63', trousers: '#33343c', hair: '#c98a3a', size: 1.6 })
    const kitchenStool = kit.live(table, 0.05, 0, -0.42); kit.disk(kitchenStool, '#8c5a34', 0.2, 1, 0, 0, 0, 0.16, 10)
    const spoon = kit.live(table); kit.ball(spoon, '#c9a066', 0.07, 0, 0, 0, 0.03, 0.055); kit.rod(spoon, '#c9a066', [0, 0.01, 0], [0.12, 0.2, -0.14], 0.018); kit.ball(spoon, '#fffaf0', 0.075, 0, 0.02, 0, 0.04, 0.06)
    const strand = kit.live(table, 0.05, 0.6, 0.02); kit.lathe(strand, '#fffaf0', [[0.13, 0], [0.065, 0.1], [0.045, 0.4], [0.045, 0.75], [0.07, 1], [0, 1]])
    const mask = kit.live(eater.head, 0, 0.055, 0.05); kit.ball(mask, '#fffaf0', 0.075, 0, 0, 0, 0.06, 0.05); kit.ball(mask, '#f0c09a', 0.018, 0, 0.01, 0.05)
    secret('milk', table, {
      seconds: 8.5,
      cues: [[0.4, () => sound.glide(180, 300, { dur: 0.8, type: 'triangle', vol: 0.09 })], [1.7, () => sound.glide(280, 520, { dur: 1.1, type: 'triangle', vol: 0.09 })], [3.4, () => sound.glide(480, 900, { dur: 1.1, type: 'triangle', vol: 0.09 })], [4.9, () => { sound.glide(1000, 120, { dur: 0.35, vol: 0.14 }) }], [5.2, () => { thud(40, 0.2); sparks.burst(at(table, 0.05, 0.7, 0), { n: 30, colors: ['#fffaf0', '#ffffff'], up: 1.8 }) }], [6.6, () => sound.tune('72:.5 71:.5 72', { bpm: 200, voice: 'wood' })]],
      play(t) {
        const snap = ramp(t, 4.9, 5.15), pull = (0.45 * ramp(t, 0.3, 1.2) + 0.55 * ramp(t, 1.7, 2.8) + 0.7 * ramp(t, 3.4, 4.5)) * (1 - snap), jump = 0.75 * ramp(t, 1.7, 2.8) * (1 - snap)
        // He climbs higher and higher; the milk does not mind.
        eater.g.position.set(0.05, jump * 0.75 + 0.3 * ramp(t, 3.4, 4.5) * (1 - snap), -0.42)
        const tip = 0.66 + pull * 0.95
        spoon.position.set(0.05, tip, 0.02); strand.visible = pull > 0.03; strand.scale.set(1 - 0.25 * pull, Math.max(0.01, tip - 0.6), 1 - 0.25 * pull); strand.rotation.y = t
        const reach = Math.min(1, pull * 1.6)
        eater.armR.rotation.x = -1 - 1.5 * reach; eater.armL.rotation.x = -0.7; eater.armR.rotation.z = -0.25
        const dunk = hold(t, 4.95, 5.2, 5.6, 6.1); eater.g.rotation.x = 0.75 * dunk; eater.g.position.y += 0.1 * dunk
        seen(mask, hold(t, 5.2, 5.25, 8, 8.4)); eater.head.rotation.x = -0.2 * reach; eater.head.rotation.y = 0.5 * Math.sin(t * 6) * hold(t, 6.4, 6.6, 7.2, 7.5)
        kitchenStool.scale.y = Math.max(0.01, jump * 0.75 + 0.3 * ramp(t, 3.4, 4.5) * (1 - snap)); kitchenStool.visible = kitchenStool.scale.y > 0.03
      },
      focus: 0.22, look: [0, 1, 0], photo: 4.3,
    })

    // ---------- the desert ----------
    const sandy = kit.live(root, SAND[0], 0, SAND[1]), sand = ['#d9bd84', '#e8cf9a', '#f2dfb2']
    kit.area(sandy, '#dcc391', [[-1.7, 0.3], [-1.2, -1.5], [0.3, -2], [1.8, -1.5], [2, 0.5], [1.4, 2.2], [0, 2.9], [-1.3, 2]], { h: 0.04 })
    const d1 = kit.hill(sandy, 0.5, -0.9, 1.6, 0.85, { colors: sand, rough: 0.05, seed: 2, stretch: 1.2 }), d2 = kit.hill(sandy, -0.7, 1, 1, 0.4, { colors: sand, rough: 0.05, seed: 5, stretch: 1.3 })
    const dune = (x: number, z: number) => Math.max(0.04, d1(x, z), d2(x, z))
    for (const [x, z] of [[1.6, 1.3], [-1.4, -0.9]]) kit.spruce(sandy, x, z, 0.6, 0.03)
    const seat = kit.group(sandy, 0.45, 0.04, 1.35); for (const s of [-1, 1]) { kit.rod(seat, '#b58a5e', [-0.28, 0, s * 0.17], [0.32, 0.42, s * 0.17], 0.02); kit.rod(seat, '#b58a5e', [0.22, 0, s * 0.17], [-0.2, 0.26, s * 0.17], 0.02) } ; { const c = kit.box(seat, '#3b7ea1', 0.62, 0.025, 0.32, 0.03, 0.2, 0); c.rotation.z = 0.6 }
    const shade = kit.live(sandy, 1.05, 0.04, 1.15); kit.rod(shade, '#f3efe2', [0, 0, 0], [0, 1.25, 0], 0.022)
    const top8 = kit.live(shade, 0, 1.2, 0); for (let i = 0; i < 8; i++) { const g = new T.ConeGeometry(0.62, 0.28, 3, 1, false, (i / 8) * TAU, TAU / 8); kit.mesh(top8, g, i % 2 ? '#fff7ea' : '#d8412f', 0, 0, 0) }
    const bather = kit.person(sandy, 0, 0, 0, { coat: '#f0c09a', trousers: '#d8412f', hat: '#3b7ea1', size: 1.4 }); kit.box(bather.head, '#1f1f29', 0.15, 0.035, 0.03, 0, 0.055, 0.08)
    const camel = kit.live(sandy); camel.scale.setScalar(1.45)
    kit.ball(camel, '#c79a5e', 0.3, 0, 0.55, 0, 0.16, 0.15); for (const u of [-0.12, 0.13]) kit.ball(camel, '#b98a4e', 0.11, u, 0.72, 0, 0.13, 0.1); kit.tube(camel, '#c79a5e', [[0.24, 0.55, 0], [0.42, 0.52, 0], [0.46, 0.75, 0], [0.45, 0.88, 0]], 0.055); kit.ball(camel, '#c79a5e', 0.12, 0.52, 0.92, 0, 0.065, 0.06)
    kit.ring(camel, '#d8412f', 0.075, 0.035, 0.46, 0.7, 0).rotation.x = Math.PI / 2; kit.box(camel, '#d8412f', 0.05, 0.24, 0.04, 0.47, 0.45, 0.08); for (const s of [-1, 1]) kit.ball(camel, '#1f1a22', 0.014, 0.55, 0.95, s * 0.055)
    const hump = [[-0.18, -1], [-0.18, 1], [0.18, -1], [0.18, 1]].map(([u, s]) => { const l = kit.live(camel, u, 0.48, s * 0.08); kit.rod(l, '#b98a4e', [0, 0, 0], [0, -0.46, 0], 0.035); return l })
    secret('dunes', sandy, {
      seconds: 10,
      cues: [[0.3, () => sound.tune('76:.5 74:.5 76:.5 79', { bpm: 240, voice: 'glass' })], [1.8, () => sound.glide(300, 900, { dur: 0.25 })], [3, () => sound.tune('62:.7 63:.7 66:.7 67:.7 66:.7 63:.7 62:1.4', { bpm: 190, voice: 'organ', vol: 0.09 })], [5.6, () => sound.hiss({ from: 700, to: 1500, dur: 1.6, vol: 0.12 })], ...[5.7, 6.1, 6.5, 6.9].map((s): [number, () => void] => [s, () => sparks.burst(at(sandy, 0.6, 2.2, 1), { n: 16, colors: ['#ffffff'], up: 0.1, speed: 0.8, gravity: 1.4, life: 1.7, spread: 0.9 })]), [6.4, () => sound.tune('90:.15 91:.15 90:.15 91:.15 90:.15 91:.15 90:.15 91:.15', { bpm: 200, voice: 'wood', vol: 0.05 })]],
      play(t) {
        const come = part(t, 0.2, 1.6), sit = ramp(t, 1.6, 2), leave = part(t, 8.3, 9.7), run = leave > 0
        bather.g.visible = t > 0.2 && leave < 1
        if (run) { follow(bather.g, [[0.4, 1.7], [0, 2.6], [-1.4, 3.2]], leave, Math.PI / 2, 0.05); bather.walk(t * 16) }
        else {
          follow(bather.g, [[-1.4, 3], [0.35, 1.45]], come, Math.PI / 2, 0.05); bather.walk(t * 9, 0.7 * (1 - part(come, 0.95, 1)))
          if (sit > 0) { bather.g.rotation.set(0, lerp(bather.g.rotation.y, -1.1, sit), 0); bather.g.position.set(lerp(0.35, 0.42, sit), 0.05 + 0.14 * sit, 1.4); bather.legL.rotation.x = bather.legR.rotation.x = -1.4 * sit; bather.armL.rotation.z = -2.4 * sit * (1 - ramp(t, 5.8, 6.2)); bather.armR.rotation.z = 2.4 * sit * (1 - ramp(t, 5.8, 6.2)) }
        }
        if (!sit || run) { bather.armL.rotation.z = bather.armR.rotation.z = 0; bather.g.rotation.x = 0 }
        bather.g.position.x += 0.025 * Math.sin(t * 60) * hold(t, 6, 6.3, 8.1, 8.3)
        top8.scale.set(lerp(0.2, 1, pop(part(t, 1.7, 2.1)) * (1 - ramp(t, 9.2, 9.8))), lerp(2.2, 1, ramp(t, 1.7, 2.1) * (1 - ramp(t, 9.2, 9.8))), 1); top8.scale.z = top8.scale.x
        // Over the dune he comes, with a scarf on. Sensible animal.
        const pace = part(t, 2.8, 8.8), x = lerp(-1.7, 1.9, pace), z = lerp(-1.1, 0.1, pace)
        camel.visible = pace > 0 && pace < 1; camel.scale.setScalar(1.45 * Math.max(0.01, Math.min(1, pace * 9, (1 - pace) * 9)))
        camel.position.set(x, dune(x, z) - 0.02, z); camel.rotation.set(0, -0.32, 0.05 * Math.sin(t * 5)); hump.forEach((l, i) => (l.rotation.z = 0.4 * Math.sin(t * 5 + (i % 2 ? Math.PI : 0))))
      },
      focus: 0.28, look: [0, 0.7, 0.6], photo: 5.2,
    })

    // ---------- the cold night ----------
    const chill = kit.live(root, -14, 0, 6.6); chill.rotation.y = 0.38
    kit.box(chill, '#f6f6f1', 0.5, 2.05, 0.1, -0.55, 0.1, -0.35); kit.box(chill, DRIFT, 0.6, 0.09, 0.2, -0.55, 2.15, -0.35); kit.ball(chill, DRIFT, 0.5, -0.55, 0, -0.35, 0.16, 0.36)
    kit.box(chill, '#c9d3da', 0.12, 1.5, 0.03, -0.55, 0.45, -0.29); for (let i = 0; i < 7; i++) kit.box(chill, '#3a4050', i % 2 ? 0.08 : 0.13, 0.02, 0.02, -0.39, 0.55 + i * 0.22, -0.29)
    kit.ball(chill, kit.lit('#e23b2e'), 0.12, -0.55, 0.38, -0.27, 0.12, 0.06)
    const mercury = kit.live(chill, -0.55, 0.42, -0.27); kit.box(mercury, kit.lit('#e23b2e'), 0.07, 1, 0.03)
    const read = kit.live(chill, 0.72, 1.8, -0.3); kit.sign(read, '−50.4 °C', 0.42, 0, 0, 0, { bg: '#1d3a72', ink: '#e8f6ff', font: '800 84px system-ui, sans-serif' })
    const stroller = kit.person(chill, 1.9, 0, 0.7, { coat: '#d8573c', hat: '#e9b23b', size: 1.5 })
    const block = kit.live(chill, 0.2, 0, 0.7); kit.box(block, kit.glass('#a9dcf5', 0.36), 0.62, 0.95, 0.5); kit.box(block, DRIFT, 0.64, 0.06, 0.52, 0, 0.94, 0)
    const local = kit.person(chill, 0, 0, 1.35, { coat: '#5b7f63', trousers: '#3b7ea1', hair: '#e0b04a', size: 1.5 }); kit.cone(local.armR, '#d9a35c', 0.035, -0.12, 0.03, -0.14, 0.02, 8); kit.ball(local.armR, '#ffd9e2', 0.05, 0.03, -0.12, 0.02)
    const steps = [0.7, 1.25, 1.8, 2.35, 2.9, 3.45], squeak = (i: number) => { sound.glide(1500 + i * 120, 2300 + i * 160, { dur: 0.09, type: 'square', vol: 0.03 }); sound.hiss({ from: 4200, to: 2600, dur: 0.12, vol: 0.1 }) }
    secret('cold', chill, {
      seconds: 10,
      when: 'night', otherwise: 'A mild −15 °C. Come back after dark, when it gets properly cold.',
      cues: [...steps.map((s, i): [number, () => void] => [s, () => squeak(i)]), ...[1, 2.1, 3.2].map((s): [number, () => void] => [s, () => sparks.burst(at(stroller.g, 0, 0.42, 0.14), { n: 6, colors: ['#e6f3fb'], up: 0.5, speed: 0.25, gravity: -0.3, size: 0.07, life: 1.2 })]), [4.1, () => { sound.tune('96:.2 99:.2 103:.2 108:.8', { bpm: 260, voice: 'glass' }); sparks.burst(at(chill, 0.2, 0.6, 0.7), { n: 24, colors: ['#cfeaf8', '#ffffff'] }) }], ...[5.6, 6.1, 6.6, 7.1, 7.6, 8.1].map((s, i): [number, () => void] => [s, () => squeak(i % 2)]), [6.9, () => sound.tune('72:.5 74:.5 76:.5 72:.5 79', { bpm: 230, voice: 'glass', vol: 0.06 })]],
      play(t) {
        const drop = ramp(t, 0.4, 3.9) * (1 - ramp(t, 9, 9.8)), stiff = t > 4.1 && t < 9.2
        mercury.scale.y = lerp(0.85, 0.12, drop)
        seen(read, pop(hold(t, 3.7, 4.1, 9, 9.5)))
        const k = part(t, 0.4, 4)
        stroller.g.position.set(lerp(1.9, 0.2, k), stiff ? 0.02 : 0.04 * Math.abs(Math.sin(k * 6 * Math.PI)), 0.7); stroller.g.rotation.y = t === 0 ? -0.5 : lerp(-1.1, 0, ramp(t, 3.4, 4))
        stroller.g.visible = t < 9.7; if (t > 9.2) stroller.g.scale.setScalar(1.5 * Math.max(0.01, 1 - part(t, 9.2, 9.6))); else stroller.g.scale.setScalar(1.5)
        if (!stiff) stroller.walk(k * 6 * Math.PI, k > 0 && k < 1 ? 0.6 : 0)
        else { stroller.legL.rotation.x = stroller.legR.rotation.x = 0; stroller.armL.rotation.x = stroller.armR.rotation.x = 0 }
        const hug = ramp(t, 2, 4) * (t < 9.2 ? 1 : 0); stroller.armL.rotation.z = 0.35 * hug; stroller.armR.rotation.z = -0.35 * hug
        block.visible = stiff; block.scale.setScalar(Math.max(0.01, pop(part(t, 4.1, 4.4)) * (1 - ramp(t, 8.9, 9.2))))
        // Meanwhile, somebody who grew up here.
        const w = part(t, 5.2, 9), stop = hold(t, 6.7, 6.9, 7.5, 7.7)
        local.g.visible = w > 0 && w < 1; local.g.position.set(t < 7.5 ? lerp(-1.7, 0.95, part(t, 5.2, 6.8)) : lerp(0.95, 1.9, part(t, 7.7, 9)), 0, 1.2); local.g.rotation.y = lerp(1.4, 0.3, stop)
        local.walk(t * 9, 0.6 * (1 - stop)); local.armR.rotation.x = -1.9; local.armR.rotation.z = -0.3; local.armL.rotation.z = -2.5 * stop
      },
      focus: 0.25, look: [0.1, 0.9, 0.3], photo: 7.1,
    })

    // ---------- the writer ----------
    const nook = kit.live(root, 9.5, 0, -8.9); nook.rotation.y = 0.35
    kit.box(nook, '#8f6a48', 0.55, 0.05, 0.38, 0, 0.32, 0.12); for (const s of [-1, 1]) kit.box(nook, LOG, 0.06, 0.32, 0.3, s * 0.21, 0, 0.12)
    kit.box(nook, '#e9ddc6', 0.2, 0.02, 0.24, -0.02, 0.37, 0.13); kit.box(nook, '#c9ced4', 0.12, 0.16, 0.12, 0.2, 0.37, 0.08); kit.box(nook, kit.glow('#ffc766', '#f3e6c0', 1.6), 0.09, 0.11, 0.13, 0.2, 0.39, 0.08); kit.halo(nook, '#ffb85c', 1.7, 0.2, 0.5, 0.2, { strength: 0.6 })
    const boy = kit.person(nook, 0, 0, -0.16, { coat: '#6d7f58', trousers: '#4a4038', hat: '#7a5a3c', size: 1.15 }), man = kit.person(nook, 0, 0, -0.2, { coat: '#33343c', trousers: '#2b2b33', hair: '#5a4632', size: 1.65 })
    const vision = kit.live(nook, 0, 1.25, 0), gold = kit.lit('#ffd27a'), pale = kit.lit('#fff0c4')
    // An-Magritt and her ox sledge, drawn in light.
    const tale = kit.live(vision)
    kit.ball(tale, gold, 0.24, 0.42, 0.34, 0, 0.14, 0.12); kit.ball(tale, gold, 0.1, 0.68, 0.42, 0, 0.08); for (const s of [-1, 1]) { kit.rod(tale, pale, [0.68, 0.47, s * 0.05], [0.76, 0.6, s * 0.12], 0.016); for (const u of [0.28, 0.56]) kit.rod(tale, gold, [u, 0.25, s * 0.07], [u, 0, s * 0.07], 0.028); kit.rod(tale, pale, [-0.75, 0.04, s * 0.13], [0.05, 0.04, s * 0.13], 0.02) }
    kit.rod(tale, pale, [-0.05, 0.14, 0], [0.3, 0.3, 0], 0.012); kit.box(tale, gold, 0.55, 0.05, 0.28, -0.4, 0.1, 0); for (const [u, r] of [[-0.55, 0.11], [-0.35, 0.13], [-0.45, 0.1]]) kit.ball(tale, pale, r, u, 0.22 + (r === 0.1 ? 0.13 : 0), 0)
    kit.cone(tale, pale, 0.12, 0.4, 0.1, 0, 0.24, 10); kit.ball(tale, gold, 0.085, 0.1, 0.46, 0.24); kit.cone(tale, pale, 0.1, 0.13, 0.1, 0.47, 0.24, 8)
    const shelf = [0, 1, 2, 3, 4].map((i) => { const g = kit.live(nook, 0.62, 0.02 + i * 0.09, 0.2); kit.box(g, ['#8c2f2a', '#3d5a78', '#5b7f63', '#d99a3c', '#7a4a86'][i], 0.36, 0.085, 0.27); kit.box(g, '#fff6df', 0.34, 0.06, 0.275, 0.02, 0.012, 0); g.rotation.y = (dice(i) - 0.5) * 0.7; return g })
    secret('writer', nook, {
      seconds: 10,
      when: 'night', otherwise: 'He is down in the mine. He writes when the shift is over, after dark.',
      cues: [...[0.4, 0.8, 1.2, 1.6, 2, 2.4].map((s): [number, () => void] => [s, () => { sound.hiss({ from: 5000, to: 3200, dur: 0.18, vol: 0.06 }); sparks.burst(at(nook, 0, 0.5, 0.15), { n: 4, colors: ['#ffe6a0', '#fff6df'], up: 1, speed: 0.4, gravity: -0.4, size: 0.04, life: 1.3 }) }]), [2.9, () => sound.tune('62:.7 69:.7 74:.7 72:.7 69:.7 67:.7 69:1.6', { bpm: 170, voice: 'glass', vol: 0.08 })], [5, () => { sound.glide(300, 700, { dur: 0.5 }); sparks.burst(at(nook, 0, 0.6, -0.2), { n: 18, colors: ['#ffd27a', '#fff0c4'] }) }], ...[5.9, 6.3, 6.7, 7.1, 7.5].map((s, i): [number, () => void] => [s, () => thud(50 + i * 3)])],
      play(t) {
        const grown = t > 5.1 && t < 9.5
        boy.g.visible = !grown; man.g.visible = grown; if (grown) man.g.scale.setScalar(1.65 * lerp(0.7, 1, pop(part(t, 5.1, 5.5))))
        for (const p of [boy, man]) { p.armR.rotation.x = -1.1 + (t > 0.2 ? 0.14 * Math.sin(t * 17) : 0); p.armL.rotation.x = -0.9; p.head.rotation.x = 0.35 - 0.6 * hold(t, 2.9, 3.4, 4.7, 5.1) - 0.5 * hold(t, 7.9, 8.2, 9, 9.4) }
        seen(vision, hold(t, 2.6, 3.4, 8.6, 9.3), 1.25)
        const a = (t - 3) * 0.55; vision.position.set(0.75 * Math.sin(a) , 1.3 + 0.08 * Math.sin(t * 2), 0.1); tale.rotation.z = 0.05 * Math.sin(t * 4)
        shelf.forEach((g, i) => { const k = part(t, 5.7 + i * 0.4, 5.9 + i * 0.4); g.visible = k > 0 && t < 9.6; g.position.y = 0.02 + i * 0.09 + 0.7 * (1 - k) })
      },
      idle(t) { boy.armR.rotation.x = -1.1 + 0.1 * Math.sin(t * 8); boy.head.rotation.x = 0.35 },
      walk: [[0, 24, 27, 0.75]],
      focus: 0.21, look: [0.1, 0.85, 0.1], photo: 7.8,
    })

    // ---------- the painter ----------
    // The graveyard lies west of the church. He sat here in the evenings, in the cold.
    const plot = kit.live(root, -6.5, 0, -8)
    for (let i = 0; i < 16; i++) { const x = -0.9 + (i % 4) * 0.75 + 0.2 * dice(i, 1), z = -1.55 + Math.floor(i / 4) * 0.62 + 0.15 * dice(i, 2); if (Math.hypot(x - 0.1, z - 0.5) < 0.75) continue; if (i % 3) { kit.box(plot, ['#8f8f93', '#a5a19c'][i % 2], 0.2, 0.3 + 0.12 * dice(i), 0.07, x, 0, z); kit.box(plot, DRIFT, 0.22, 0.04, 0.09, x, 0.3 + 0.12 * dice(i), z) } else { kit.box(plot, '#3b3a40', 0.045, 0.52, 0.045, x, 0, z); kit.box(plot, '#3b3a40', 0.26, 0.045, 0.045, x, 0.34, z) } }
    kit.box(plot, '#8f8f93', 3.5, 0.2, 0.12, 0.3, 0, 1.25); kit.box(plot, DRIFT, 3.5, 0.05, 0.16, 0.3, 0.2, 1.25); kit.box(plot, '#8f8f93', 0.12, 0.2, 3.1, -1.45, 0, -0.3); kit.box(plot, DRIFT, 0.16, 0.05, 3.1, -1.45, 0.2, -0.3)
    const TO_CHURCH = 1.5, artist = kit.person(plot, -0.25, 0, 0.62, { coat: '#33343c', trousers: '#2b2b33', hair: '#3a2c24', size: 1.55, turn: TO_CHURCH }); kit.disk(artist.head, '#23222a', 0.13, 0.02, 0, 0.13, 0); kit.disk(artist.head, '#23222a', 0.085, 0.09, 0, 0.13, 0); kit.rod(artist.armR, '#c9a066', [0.03, -0.14, 0], [0.03, -0.16, 0.2], 0.012)
    const easel = kit.live(plot, 0.45, 0, 0.52); easel.rotation.y = -0.75; for (const s of [-1, 1]) kit.rod(easel, '#8c6a4c', [s * 0.25, 0, 0.06], [s * 0.06, 1.05, -0.04], 0.018); kit.rod(easel, '#8c6a4c', [0, 0, -0.32], [0, 0.95, -0.05], 0.018); kit.box(easel, '#c9a066', 0.86, 0.62, 0.03, 0, 0.38, 0.03)
    // What he sees, big enough for everybody: the picture leaves the easel and hangs over the graves for a while.
    const canvas = kit.live(plot); kit.box(canvas, '#c9a066', 0.86, 0.62, 0.03, 0, -0.04, -0.03); kit.box(canvas, kit.lit('#27477c'), 0.78, 0.54, 0.01); kit.box(canvas, kit.lit('#7d97c4'), 0.78, 0.13, 0.014)
    const image = kit.live(canvas, 0, 0, 0.012); kit.box(image, kit.lit('#dfe6f5'), 0.3, 0.17, 0.01, 0, 0.12, 0); kit.box(image, kit.lit('#f3f5fb'), 0.09, 0.28, 0.016, 0, 0.12, 0); kit.box(image, kit.lit('#1b2744'), 0.06, 0.1, 0.018, 0, 0.4, 0); for (const u of [-0.1, 0.1]) kit.box(image, kit.lit('#ffcf6a'), 0.03, 0.06, 0.018, u, 0.17, 0); for (const u of [-0.3, -0.2, 0.2, 0.3]) { kit.box(image, kit.lit('#16203a'), 0.012, 0.1, 0.018, u, 0.03, 0); kit.box(image, kit.lit('#16203a'), 0.05, 0.012, 0.018, u, 0.09, 0) }
    const annex = kit.live(canvas, 0.2, 0.12, 0.014); kit.box(annex, kit.lit('#dfe6f5'), 0.12, 0.1, 0.012)
    kit.lamp(plot, 1.35, 0.85, 0, 0.6)
    secret('painter', plot, {
      seconds: 9.5, when: 'night', otherwise: 'An empty stool among the graves. The painter works in the evening, when the sky turns blue.',
      cues: [...[0.6, 1, 1.4, 1.8, 2.2].map((s): [number, () => void] => [s, () => sound.hiss({ from: 2600, to: 3600, dur: 0.16, vol: 0.05 })]), [3.2, () => sound.glide(420, 330, { dur: 0.4, type: 'triangle', vol: 0.07 })], [4.5, () => sound.hiss({ from: 3400, to: 1500, dur: 0.3, vol: 0.09 })], [4.7, () => { sound.glide(900, 220, { dur: 0.5, vol: 0.09 }); sparks.burst(at(canvas, 0.2, 0.2, 0.05), { n: 22, colors: ['#ffffff', '#9fb6e0'], up: 1.2, speed: 0.9 }) }], [6.2, () => sound.tune('62:1 69:1 74:2', { bpm: 130, voice: 'organ', vol: 0.06 })], [8.5, () => thud(45)]],
      play(t) {
        const lift = hold(t, 0.1, 0.9, 8.4, 9.2); canvas.position.set(lerp(0.41, 0.75, lift), lerp(0.42, 1.35, lift), lerp(0.56, 0.7, lift)); canvas.scale.setScalar(lerp(1, 2.3, lift)); canvas.rotation.y = lerp(-0.75, 0.3, lift)
        image.scale.y = t === 0 ? 1 : Math.max(0.01, ramp(t, 0.9, 2.4)); annex.visible = t > 2.2 && t < 4.75; annex.scale.setScalar(1 + 0.5 * hold(t, 2.9, 3.1, 3.4, 3.7))
        // One look at the church, one at the picture. Something has to go.
        const doubt = hold(t, 2.9, 3.2, 4, 4.3), wave = hold(t, 4.8, 5.1, 5.6, 6), calm = hold(t, 6.2, 6.6, 8, 8.6)
        artist.armR.rotation.x = -1.35 + (t > 0.3 && t < 2.8 ? 0.35 * Math.sin(t * 15) : 0) + 0.3 * hold(t, 4.3, 4.4, 4.6, 4.7) - 0.9 * wave; artist.armR.rotation.z = 0.8 * wave * Math.sin(t * 12); artist.armL.rotation.x = -1.7 * doubt
        artist.head.rotation.z = 0.3 * doubt; artist.head.rotation.y = -0.45 * hold(t, 2.8, 3, 3.5, 3.7) - 0.5 * wave; artist.g.rotation.x = -0.12 * calm
      },
      idle(t) { artist.armR.rotation.x = -1.35 + 0.16 * Math.sin(t * 6) * Math.max(0, Math.sin(t * 0.9)) },
      // While he paints, the church. Then round to the side he did not like: the picture without the annexe, next to the annexe.
      walk: [[0, 0, 27], [4.8, 0, 27], [6.7, -39, 24, 0.8]],
      focus: 0.27, look: [1.2, 1.15, -0.1], photo: 7.4,
    })

    // ---------- a play on the slag heaps ----------
    const drama = kit.live(root)
    for (const [x, z] of [[16.3, 2.7], [11.9, 3.7]]) { const g = kit.group(root, x, heap(x, z) - 0.05, z); for (const s of [-1, 1]) kit.rod(g, '#4a4c55', [s * 0.1, 0, 0], [s * 0.07, 1.5, 0], 0.02); kit.box(g, '#2b2d36', 0.5, 0.1, 0.12, 0, 1.45, 0); for (const u of [-0.15, 0.15]) kit.ball(g, kit.glow('#fff0c4', '#dfe6ea'), 0.07, u, 1.44, -0.05) }
    const beam = [[16.3, 2.7], [11.9, 3.7]].map(([x, z]) => kit.halo(drama, '#ffe2a8', 3.4, x > 14 ? 15.5 : 12.8, heap(x > 14 ? 15.5 : 12.8, 2) + 0.7, 2.1, { always: true, strength: 0.4 }))
    const trek = new T.CatmullRomCurve3(([[17, -0.4], [16.3, 0.7], [15.5, 1.5], [14.5, 1.95], [13.5, 1.95], [12.7, 1.6], [12, 1.2]] as P2[]).map(([x, z]) => new T.Vector3(x, 0, z)))
    const troops = Array.from({ length: 9 }, (_, i) => { const g = doll(kit, drama, 0, 0, '#4a80cf', '#23222a', 1.5); kit.box(g, '#e9b23b', 0.2, 0.035, 0.12, 0, 0.18, 0); kit.disk(g, '#23222a', 0.13, 0.03, 0, 0.49, 0, 0.13, 3); if (i === 0) { kit.rod(g, '#8c6a4c', [0.16, 0.2, 0], [0.16, 1, 0], 0.014); kit.box(g, '#2f5597', 0.34, 0.24, 0.015, 0.34, 0.75, 0); kit.box(g, '#f2c14a', 0.34, 0.05, 0.02, 0.34, 0.845, 0); kit.box(g, '#f2c14a', 0.05, 0.24, 0.02, 0.29, 0.75, 0) } return g })
    const torch = campfire(kit, drama, 14.1, heap(14.1, 2.65) - 0.04, 2.65, 0.75, 0.5), stands = Array.from({ length: 10 }, (_, i) => { const x = 12.9 + (i % 5) * 0.58, z = 3.95 + Math.floor(i / 5) * 0.4, g = doll(kit, drama, x, z, ['#d8573c', '#3b7ea1', '#e9b23b', '#5b7f63', '#8a5a9e'][(i * 3) % 5], ['#fff6e6', '#b8322e', '#30384a'][i % 3], 0.95); g.rotation.y = Math.PI; return g })
    act('elden', drama, {
      seconds: 11,
      cues: [[0.2, () => sound.tune('50:1 57:1 62:2', { bpm: 120, voice: 'brass', vol: 0.08 })], [0.8, () => sound.hiss({ from: 500, to: 900, dur: 6.5, vol: 0.1 })], ...Array.from({ length: 13 }, (_, i): [number, () => void] => [1.2 + i * 0.45, () => thud(38, 0.12)]), [7.4, () => { sound.tune('62:.7 65:.7 69:.7 74:2', { bpm: 150, voice: 'organ', vol: 0.09 }); sparks.burst([14.1, heap(14.1, 2.65) + 0.5, 2.65], { n: 30, colors: ['#ff8a2a', '#ffd24a'], up: 2.4 }) }], [9, () => sound.hiss({ from: 3200, to: 2600, dur: 1.5, vol: 0.13 })]],
      play(t, dt) {
        drama.visible = t > 0
        const here = hold(t, 0.1, 0.6, 10.3, 10.9)
        beam.forEach((b) => (b.material.opacity = 0.4 * here)); torch.grow(hold(t, 0.3, 1, 10, 10.7) * (1 + 0.5 * hold(t, 7.3, 7.6, 9, 10)), t)
        // Stooping, one behind the other, over the black hill in a snowstorm. Then the lights come up, and everybody bows.
        const bow = hold(t, 8.8, 9.1, 9.5, 9.8)
        troops.forEach((g, i) => {
          const k = Math.min(0.99, Math.max(0.01, part(t, 0.8 + i * 0.18, 8.6 + i * 0.03) * (1 - i * 0.105) + 0.01)), v = trek.getPointAt(k), d = trek.getTangentAt(k), go = t < 8.5
          seen(g, hold(t, 0.8 + i * 0.35, 1.1 + i * 0.35, 10.2, 10.7), 1.5)
          g.position.set(v.x, heap(v.x, v.z) + (go ? 0.05 * Math.abs(Math.sin(t * 7 + i)) : 0), v.z); g.rotation.set(go ? 0.3 : 0.7 * bow, go ? Math.atan2(d.x, d.z) : 0.1, 0)
        })
        stands.forEach((g, i) => { seen(g, here, 0.95); g.position.y = heap(g.position.x, g.position.z) + 0.1 * Math.abs(Math.sin(t * 9 + i)) * hold(t, 8.9, 9.2, 10, 10.4) })
        if (dt && t > 1 && t < 7.6) sparks.burst([14 + 5 * (Math.random() - 0.4), heap(14, 1) + 1.3, 1.6 + Math.random()], { n: 2, colors: ['#ffffff'], up: -0.2, speed: 0.7, gravity: 0.7, size: 0.05, spread: 1.2, life: 1.6 })
      },
      focus: 0.27, look: [14.1, 1.4, 2.4],
    })

    // ---------- the square's own things, and everyday life ----------
    // Hyttklokka, the bell that rang the shifts in and out. It hangs in a small timber tower at the top of the square.
    const tower = kit.group(root, 3.7, 0, -8.2); tower.rotation.y = 0.35
    for (const x of [-0.24, 0.24]) for (const z of [-0.24, 0.24]) kit.rod(tower, LOG, [x * 1.25, 0, z * 1.25], [x, 1.15, z], 0.045)
    for (const y of [0.35, 0.8]) for (const s of [-1, 1]) { kit.box(tower, LOG, 0.6, 0.06, 0.05, 0, y, s * 0.27); kit.box(tower, LOG, 0.05, 0.06, 0.6, s * 0.27, y, 0) }
    for (const s of [-1, 1]) kit.box(tower, DRIFT, 0.52, 0.06, 0.8, s * 0.2, 1.24, 0).rotation.z = -s * 0.6
    const chime = kit.live(tower, 0, 1.12, 0); kit.lathe(chime, '#b98a3a', [[0, 0], [0.07, -0.02], [0.1, -0.16], [0.16, -0.28], [0, -0.24]])
    // Stangvekta, the great scale for hay and charcoal.
    const scale = kit.group(root, 10, 0, -7.1); scale.rotation.y = 0.3; for (const s of [-1, 1]) kit.rod(scale, LOG, [s * 0.32, 0, 0], [0, 1, 0], 0.04); const yoke = kit.live(scale, 0, 0.94, 0.05); kit.rod(yoke, '#7a5a3c', [-0.62, 0, 0], [0.62, 0, 0], 0.03); for (const s of [-1, 1]) { for (const u of [-0.13, 0.13]) kit.rod(yoke, '#4a4c55', [s * 0.58, 0, 0], [s * 0.58 + u, -0.55, 0], 0.01); kit.box(yoke, '#8f6a48', 0.34, 0.04, 0.3, s * 0.58, -0.6, 0) } kit.ball(yoke, '#d9b45a', 0.15, 0.58, -0.47, 0, 0.12)
    // Doktortjønna, the pond behind the station. From November it is a skating rink.
    const pond: P2 = [-12.3, -2.3]; kit.area(root, '#f7fafc', [[-14, -2.4], [-13, -3.5], [-11.4, -3.5], [-10.6, -2.2], [-11.4, -1.1], [-13.1, -1.1]], { h: 0.05 }); kit.area(root, '#a9cfe0', [[-13.7, -2.4], [-12.9, -3.25], [-11.5, -3.25], [-10.9, -2.2], [-11.6, -1.35], [-13, -1.35]], { h: 0.06 })
    const kids = ['#d8573c', '#e9b23b', '#3b7ea1'].map((c, i) => doll(kit, root, pond[0], pond[1], c, ['#fff6e6', '#30384a', '#b8322e'][i], 0.95))
    // Frosted birches, snow banks along the streets, and neighbours on their way.
    const birch = (x: number, z: number, h: number) => kit.tree(root, x, z, h, 0, '#d3dfea')
    for (const [x, z, h] of [[-9.3, -6.4, 0.95], [-8.5, -7.4, 1.1], [-8.7, -8.8, 0.9], [-9.6, 0.2, 0.9], [-10.3, -0.7, 1.05], [-15.8, -0.6, 0.95], [-7.4, -4.4, 0.9], [-8, -2.4, 0.8], [1.6, -10.6, 1], [-0.2, 9.9, 0.9], [2.3, 9.8, 1], [4.6, 7.9, 0.95], [7.4, 8.8, 0.85], [-5.8, 12.4, 0.9], [-7.4, 12, 1], [0.3, 12, 0.8], [7.9, -9.9, 0.9], [13.9, -7.6, 0.8]]) birch(x, z, h)
    for (let i = 0; i < 34; i++) { const lower = i % 2, side = (i >> 1) % 2 ? 1 : -1, z = -4.5 + (i >> 2) * 1.55 + 0.5 * dice(i, 5), x = lower ? 5.62 + side * 0.66 : side * 0.9; if (lower ? z > 8.6 : side < 0 && (z < 0.2 || (z > 0.9 && z < 7.4))) continue; kit.ball(town, DRIFT, 0.2, x, 0, z, 0.1 + 0.07 * dice(i), 0.4) }
    for (const [x, z] of [[-3.4, 5.2], [-3.3, 0.5], [2.85, 5.4], [2.9, -1.4], [8.75, 3.4], [8.7, -2]]) for (let i = 0; i < 6; i++) kit.rod(town, i % 2 ? '#a87848' : '#8f6238', [x - 0.3, 0.06 + Math.floor(i / 3) * 0.12, z + (i % 3) * 0.13], [x + 0.3, 0.06 + Math.floor(i / 3) * 0.12, z + (i % 3) * 0.13], 0.055)
    kit.flag(root, -13.1, 0, 0.2, { h: 1.7 }); kit.flag(town, -3, 0, -1.8, { h: 1.6 })
    const strollers = [['#8a5a9e', '#fff6e6'], ['#d8573c', '#30384a'], ['#5b7f63', '#b8322e'], ['#3b7ea1', '#e9b23b'], ['#c9762f', '#30384a'], ['#4f7488', '#fff6e6']].map(([c, h]) => doll(kit, town, 0, 0, c, h, 1.05))
    const walks: { path: P2[]; pace: number; off: number }[] = [{ path: [[0.45, -4], [0.45, 9.6]], pace: 0.5, off: 0 }, { path: [[-0.45, 9], [-0.45, -4.6]], pace: 0.42, off: 9 }, { path: [[0.2, 6.4], [0.35, -5.4]], pace: 0.6, off: 4 }, { path: [[5.35, -4], [5.4, 8.6]], pace: 0.48, off: 6 }, { path: [[5.95, 7.6], [5.9, -4]], pace: 0.44, off: 14 }, { path: [[-1.6, -4.5], [3.4, -7.4]], pace: 0.4, off: 3 }]
    // The ski track in the fields by the river: two grooves, and one who never seems to get tired.
    const loipe = kit.path(root, '#cbd7e2', [[-0.7, 14.5], [0.7, 12.9], [3.4, 12.5], [5.3, 13.4], [4.9, 14.6], [2.4, 14.8], [0.6, 16]], 0.3, { y: 0.02, closed: true }).curve
    const skier = kit.person(root, 0, 0, 0, { coat: '#c8372d', trousers: '#1d3a72', hat: '#1d3a72', size: 1.25 }); for (const [l, a] of [[skier.legL, skier.armL], [skier.legR, skier.armR]]) { kit.box(l, '#d9a35c', 0.045, 0.015, 0.62, 0, -0.185, 0.04); kit.rod(a, '#4a4c55', [0, -0.14, 0], [0, -0.42, -0.16], 0.008) }
    const smoke = [[1.65, -2.6], [1.65, 4.4], [4.1, 1.6], [7.45, 5.3], [-1.65, 8.1]].map(([x, z]): P3 => at(town, x + 0.2, 1.35, z - 0.2).toArray()); let wisp = 0
    every((t, dt) => {
      walks.forEach(({ path, pace, off }, i) => {
        const len = Math.hypot(path[1][0] - path[0][0], path[1][1] - path[0][1]), u = ((t + off) * pace) % (2 * len + 4), k = u < len ? u / len : u < len + 2 ? 1 : u < 2 * len + 2 ? 1 - (u - len - 2) / len : 0, home = u > len + 1 && u < 2 * len + 3
        // They step inside when the fair or the cows need the street.
        const g = strollers[i]; g.visible = !fair.visible && !herd.visible && !granny.g.visible
        g.position.set(lerp(path[0][0], path[1][0], k), 0.035 + 0.025 * Math.abs(Math.sin(t * 6 + i)), lerp(path[0][1], path[1][1], k)); g.rotation.y = Math.atan2(path[1][0] - path[0][0], path[1][1] - path[0][1]) + (home ? Math.PI : 0)
      })
      kids.forEach((g, i) => { const a = t * (0.7 + i * 0.13) + i * 2.1; g.position.set(pond[0] + Math.cos(a) * (0.55 + 0.25 * i), 0.06, pond[1] + Math.sin(a) * (0.35 + 0.13 * i)); g.rotation.y = -a; g.rotation.z = 0.14 * Math.sin(t * 5 + i) })
      const k = (t * 0.026) % 1, d = loipe.getTangentAt(k); loipe.getPointAt(k, skier.g.position); skier.g.position.y = 0.045; skier.g.rotation.y = Math.atan2(d.x, d.z); skier.walk(t * 5, 0.5)
      chime.rotation.z = 0.5 * Math.sin(t * 6) * hold(t % 45, 1, 1.4, 4, 6); yoke.rotation.z = 0.07 * Math.sin(t * 0.9)
      if ((wisp += dt) > 0.8) { wisp = 0; sparks.burst(smoke[Math.floor(t * 1.25) % smoke.length], { n: 1, colors: ['#ffffff'], up: 0.55, speed: 0.08, gravity: -0.12, size: 0.09, life: 2.2 }) }
    })
  },
})
