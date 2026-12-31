import * as T from 'three'
import { defineScene } from '@/core/types'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { map } from '@/engine/geo'
import type { P2, P3 } from '@/engine/kit'
import * as vehicles from '@/locations/norway/vehicles'
import { cow, horse } from '../../trondelag/roros/parts'
import { beitostolen } from './beitostolen'
import place from './location'
import { COATS, bear, bicycle, bigChurch, brass, cart, coach, engine, langeleik, plainChurch, skier, trout } from './parts'

/** Hayfields: x, z, width, depth, turn, colour, bales. */
const FIELDS: [number, number, number, number, number, string, number][] = [
  [0.2, 3.25, 1.5, 0.55, -0.5, '#c6bd5c', 0], [-5.7, -6.6, 1.5, 0.7, 0.1, '#bcc25f', 4], [6.7, -5.1, 1.4, 0.8, -0.3, '#c6bd5c', 0], [9.7, -4.2, 1.2, 0.9, 0.2, '#bcc25f', 5], [13, 2.7, 1.3, 0.7, 0.1, '#c6bd5c', 4],
  [6.1, 5.7, 0.9, 0.7, -0.6, '#bcc25f', 3], [2.2, 1.7, 0.7, 0.8, -0.4, '#bcc25f', 3],
]
const R = 16, GOLD = ['#e8b93c', '#dc9a35', '#d9c04a', '#c9772f']

export default defineScene(place, {
  view: { yaw: 10, pitch: 41, distance: 45, target: [0, 0.4, 0.2], portrait: { yaw: 10, pitch: 50, distance: 42, target: [0.4, 1, 0.4] } },
  outside: {},
  sky: { day: ['#5b9fd6', '#f7ecd6'] },
  air: ['wind', 'bells', 'river'],
  nearby: { march: 'brass', stols: 'cows', bygdin: 'steamer', churches: 'bell', beitostolen: 'skis', knights: 'horses' },
  build(world) {
    const { kit, root, sound, sparks, secret, act, every } = world
    kit.island(root, { r: R, top: '#a3ab58', soil: '#7d6148', rock: '#6f6e74' })

    // ---------- helpers ----------
    const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
    const spot = (g: T.Object3D, x = 0, y = 0, z = 0) => g.localToWorld(V(x, y, z))
    const size = (g: T.Object3D, k: number) => { g.visible = k > 0.01; g.scale.setScalar(Math.max(0.01, k)) }
    const line = (pts: P2[]) => new T.CatmullRomCurve3(pts.map(([x, z]) => V(x, 0, z)))
    /** Poses something on a line. People look along +z, animals and boats along +x. */
    const along = (g: T.Object3D, c: T.CatmullRomCurve3, k: number, beast = false) => {
      const u = Math.min(1, Math.max(0, k)), p = c.getPointAt(u), d = c.getTangentAt(u)
      g.position.x = p.x; g.position.z = p.z
      g.rotation.y = beast ? -Math.atan2(d.z, d.x) : Math.atan2(d.x, d.z)
    }
    /** What somebody says, on a board above them. */
    const say = (p: T.Object3D, text: string, h: number, x: number, y: number, z: number) => {
      const g = kit.live(p, x, y, z), s = kit.sign(g, text, h)
      s.rotation.x = -0.4
      g.rotation.y = 0.17 - p.rotation.y
      const m = s.material as T.MeshStandardMaterial
      if (m.map) { m.emissive = new T.Color('#ffffff'); m.emissiveMap = m.map; m.emissiveIntensity = 0.35 }
      return g
    }
    const moo = (f = 150) => sound.glide(f, f * 0.72, { dur: 0.9, type: 'sawtooth', vol: 0.06 })
    const thud = (n = 40, vol = 0.18) => sound.note(n, { voice: 'wood', vol, dur: 0.3 })

    // ---------- the map ----------
    // A hundred kilometres of valley. The middle has most of the room; the ends are pulled in, in their true direction.
    const real = map({ center: [61.03, 8.93], perKm: 0.38, near: 22, far: 0.35 })
    const LOMEN = real(61.1348, 8.9238), HEDALEN: P2 = [7.6, 10.6]
    const [VX, VZ]: P2 = [-7.5, -2.5], [FX, FZ]: P2 = [-12, -4.6], [BX, BZ]: P2 = [2.4, -9.6]
    const lakes: [P2[], number][] = [
      [[[-9.8, -9.5], [-8, -10], [-5.8, -11.1], [-3.7, -11.9]], 1.4], // Bygdin
      [[[-9.2, -5.3], [-8.2, -5], [-7.2, -4.8], [-5.9, -5.1], [-4.6, -5.6]], 1.05], // Vangsmjøsa
      [[[-1.7, -4.1], [-0.6, -3.7], [0.5, -2.8], [1.5, -1.5], [2.4, -0.6]], 0.72], // Slidrefjorden
      [[[3.6, 0.45], [4.45, 1.55], [5.7, 2.5], [7.2, 3.3], [8.15, 4.3]], 1.1], // Strondafjorden, with Fagernes
      [[[2.7, -4], [3.1, -3.1], [3.7, -2.1]], 0.6], // Volbufjorden
      [[[-0.5, -7.6], [-0.1, -7.1]], 0.6], // Øyangen
      [[[1.7, -6.2], [2.2, -5.7], [2.5, -5.2]], 0.5], // Heggefjorden
      [[[5.55, -1.4], [6, -0.75], [6.1, -0.15]], 0.42], // Sæbufjorden, just above Fagernes
      [[[-4.2, 7.5], [-3, 8.1], [-1.7, 8.4], [-0.7, 8.1]], 1], // Tisleifjorden, up among the summer farms
    ]
    const FARMS: [number, number, number][] = [[-5.2, -7.5, 0.2], [5.4, -4.3, -0.3], [8.3, -4.2, 0.4], [12.1, 1.5, 0.2], [0.4, 2.3, -0.5]], REINLI: P2 = [6.35, 7.1], HEGGE: P2 = [4.65, -5.4], [EX, EZ]: P2 = [1.95, -4.15]
    /** Slidredomen, a church of stone above the lake. */
    const DOMEN: P2 = [2.34, -2.76]
    /** Houses at Leira, where the lake ends, and at Bagn, where the road crosses the river: x, z, turn, colour. */
    const HAMLETS: [number, number, number, string][] = [[10.35, 5.15, 0.2, '#f4efe2'], [10.5, 6.1, -0.2, '#b8452f'], [8.15, 7.5, 0.4, '#e6c15a'], [10.35, 7.35, -0.3, '#7fa3b5']]
    // The railway came to Fagernes from the south-east. The rails are gone, and people cycle where the train went.
    const CYCLE: P2[] = [[9.75, 4.02], [10.8, 4.05], [11.55, 4.95], [11.7, 6.6], [12, 8.4], [12.55, 9.8]]
    const water = kit.water('#2f7a9e', '#8fd0dc'), stream = kit.water('#4793ad', '#c4e8ee')
    // The Begna runs from Filefjell through all the lakes and out in the south-east.
    const river: P2[] = [[-14.4, -6.6], [-12, -6.8], [-10.4, -6.2], [-9.2, -5.3], [-7.2, -4.8], [-4.6, -5.6], [-3, -4.7], [-1.7, -4.1], [0.5, -2.8], [2.4, -0.6], [3.6, 0.45], [5.7, 2.5], [8.15, 4.3], [8.6, 5.3], [8.85, 6.4], [9.5, 7.3], [10.2, 8.5], [11.3, 11.25]]
    // Down from the hills by Bitihorn to Øyangen, round Lomen, through three small lakes, and into the big one in the middle of Fagernes.
    const brook: P2[] = [[-2.2, -7.9], [-1.3, -7.9], [-0.5, -7.6], [-0.1, -7.1], [0.9, -6.8], [1.7, -6.2], [2.2, -5.7], [2.5, -5.2], [2.7, -4], [3.7, -2.1], [4.4, -1.95], [5.1, -1.75], [5.55, -1.4], [6, -0.75], [6.1, -0.15], [6.4, 1], [6.5, 2.7]]
    kit.path(root, stream, river, 0.34, { y: 0.02 }); kit.path(root, stream, brook, 0.26, { y: 0.018 })
    /** The shore of a lake: narrow at the ends, wide in the middle, with small bays and points. */
    const shore = (pts: P2[], w: number, seed: number, out = 0): P2[] => {
      const c = line(pts), n = 13, half = (i: number) => (w / 2) * (0.58 + 0.5 * Math.abs(Math.sin((Math.PI * i) / n)) ** 0.7 + 0.2 * (dice(i, seed) - 0.5)) + out
      const side = (i: number, s: number): P2 => { const p = c.getPointAt(i / n), d = c.getTangentAt(i / n), k = half(i) * s; return [p.x + d.z * k, p.z - d.x * k] }
      const tip = (i: number, s: number): P2 => { const p = c.getPointAt(i / n), d = c.getTangentAt(i / n), k = half(i) * s; return [p.x + d.x * k, p.z + d.z * k] }
      const row = Array.from({ length: n + 1 }, (_, i) => i)
      return [tip(0, -1), ...row.map((i) => side(i, 1)), tip(n, 1), ...row.reverse().map((i) => side(i, -1))]
    }
    lakes.forEach(([pts, w], i) => { kit.area(root, '#c9b56a', shore(pts, w, i, 0.09), { h: 0.024 }); kit.area(root, water, shore(pts, w, i), { h: 0.035 }) })
    // A tarn up on the plateau.
    for (const [x, z, k] of [[-9.2, 1.9, 0.5]] as const) { const edge = (d: number): P2[] => Array.from({ length: 9 }, (_, i): P2 => { const a = (i / 9) * TAU, q = k * (0.85 + 0.4 * dice(i, x)) + d; return [x + 1.35 * q * Math.cos(a), z + 0.8 * q * Math.sin(a)] }); kit.area(root, '#a5923f', edge(0.12), { h: 0.022 }); kit.area(root, water, edge(0), { h: 0.033 }) }
    // E16 crosses the Begna at Bagn in the south-east, keeps to the north side of the lakes past Fagernes and Lomen, and crosses back
    // to the south side of Vangsmjøsa, where the village of Vang lies between the road and the water. Road 51 turns off at Fagernes
    // and climbs north, past Beitostølen and Bitihorn to the end of Bygdin.
    const road = '#d2c4a0'
    const E16: P2[] = [[10.4, 12.1], [9.5, 9.6], [9, 8.4], [9, 7.6], [9.5, 6.8], [9.65, 6], [9.5, 5.1], [9.3, 4.1], [8.6, 3],[7.2, 1.9], [6, 0.95], [4.7, -0.2], [3.3, -1.1], [2.2, -2.2], [1.2, -3.4], [0, -4.25], [-1.2, -4.95], [-2.2, -4.95], [-3.1, -4.3], [-4.6, -4], [-5.7, -3.75], [-6.25, -2.9], [-6.3, -1.8], [-6.9, -0.75], [-8.2, -0.3], [-9.7, -0.35], [-10.85, -1.1], [-11.35, -2.1], [-12.4, -2.75], [-13.8, -3], [-15.3, -4.2]]
    const ROAD51: P2[] = [[6, 0.95], [5.3, -0.1], [4.85, -1.3], [4.75, -2.7], [3.7, -5.2], [2.2, -6.9], [0.6, -7.9], [-0.35, -9], [-0.55, -10.4], [-1.2, -12.6], [-0.6, -15.7]]
    // Over the narrows between two lakes and up to the summer farms, and a small road down the quiet side of Strondafjorden, over the river to Leira.
    const LANE: P2[] = [[3.3, -1.1], [2.8, -0.1], [1.4, 0.3], [-0.6, 1.8], [-3, 3.1], [-5.4, 3.4], [-7.6, 4.6]]
    const TRACK: P2[] = [[2.1, 0.1], [2.9, 1.5], [4, 2.9], [5.5, 4.2], [6.9, 5.1], [7.9, 5.5], [8.7, 5.4], [9.5, 5.1]]
    const roads: [P2[], number][] = [[E16, 0.3], [ROAD51, 0.27], [LANE, 0.26], [TRACK, 0.22]]
    roads.forEach(([pts, w], i) => kit.path(root, road, pts, w, { y: 0.028 - i * 0.001 }))
    kit.path(root, '#8f8d88', CYCLE, 0.2, { y: 0.027 })
    // A bridge wherever a road meets running water.
    const bridge = (pts: P2[], x: number, z: number, w: number, len = 0.7) => {
      const c = line(pts), n = 400, k = Array.from({ length: n + 1 }, (_, i) => i / n).reduce((a, b) => (c.getPointAt(b).distanceTo(V(x, 0, z)) < c.getPointAt(a).distanceTo(V(x, 0, z)) ? b : a))
      const g = kit.group(root); along(g, c, k)
      for (const s of [-1, 1]) kit.box(g, '#a8a59c', 0.07, 0.13, len, s * (w / 2 + 0.035), 0, 0)
    }
    bridge(E16, 9.32, 7.05, 0.3); bridge(E16, 6.42, 1.25, 0.3, 0.5); bridge(E16, -2.7, -4.6, 0.3); bridge(LANE, 3.05, -0.1, 0.26, 0.6); bridge(TRACK, 8.6, 5.4, 0.22, 0.6); bridge(ROAD51, 4.8, -1.85, 0.27, 0.5)

    // ---------- mountains ----------
    const [KX, KZ]: P2 = [-4.3, -2.25]
    const rim = R - 0.05, bare = ['#a39c4e', '#a8843f', '#8d877e', '#9a958f', '#f3f6f8'], high = ['#8f8a5a', '#807d7c', '#8d8b8d', '#eef3f6', '#ffffff']
    const hills = [
      kit.hill(root, -2.15, -9.6, 1.6, 2.5, { colors: bare.slice(0, 4), peak: 1.5, rough: 0.3, seed: 4 }), // Bitihorn
      kit.hill(root, -12.7, -9, 2.3, 4.2, { colors: high, peak: 1.6, rough: 0.35, seed: 2, rim }), // the first of Jotunheimen
      kit.hill(root, -8.1, -13.4, 2.6, 4.4, { colors: high, peak: 1.7, rough: 0.35, seed: 7, rim }), kit.hill(root, -4.3, -14.6, 2, 3, { colors: high, peak: 1.5, rough: 0.3, seed: 5, rim }),
      kit.hill(root, 2.6, -14.2, 2.95, 1.65, { colors: bare, rough: 0.1, seed: 3, rim }), kit.hill(root, 7.8, -12, 3.6, 1.5, { colors: bare.slice(0, 3), seed: 9, rim }),
      kit.hill(root, 11.6, -7.4, 3.6, 1.2, { colors: ['#8fa052', '#a8a04c', '#a8843f'], seed: 1, rim }), kit.hill(root, 14, -1.6, 3, 1, { colors: ['#7f9a50', '#96a04e'], seed: 6, rim }),
      kit.hill(root, -13.4, 0.6, 3, 2.5, { colors: bare, rough: 0.25, seed: 8, rim }), kit.hill(root, -11.6, 6, 3.6, 1.7, { colors: bare.slice(0, 4), rough: 0.2, seed: 2, rim }),
      kit.hill(root, -6.5, 11.5, 4.2, 1.5, { colors: ['#a3a552', '#b09a45', '#a8843f'], seed: 5, rim }), kit.hill(root, 0.4, 12.4, 4, 1.1, { colors: ['#8b9d50', '#a3a34e'], seed: 3, rim }),
      kit.hill(root, 14.3, 5.2, 2.5, 1, { colors: ['#7f9a50', '#96a04e'], seed: 4, rim }),
      kit.hill(root, KX, KZ, 1.75, 0.95, { colors: ['#9da552', '#a3a08c', '#98958e'], rough: 0.1, seed: 5 }), // Kvamskleiva, in the way
    ]
    const up = (x: number, z: number) => Math.max(0, ...hills.map((f) => f(x, z)))
    /** A ribbon that follows the ground. */
    const drape = (color: string, pts: P2[], width: number) => {
      const c = line(pts), n = pts.length * 9, pos: number[] = [], col: number[] = [], tone = new T.Color(color)
      const edge = (i: number): P3[] => { const v = c.getPointAt(i / n), d = c.getTangentAt(i / n); return [-1, 1].map((s) => { const x = v.x - (s * d.z * width) / 2, z = v.z + (s * d.x * width) / 2; const y = Math.max(up(x, z), up(v.x, v.z)); return [x, y + 0.045 + 0.05 * part(y, 0, 0.2), z] }) }
      for (let i = 0; i < n; i++) { const [a, b] = edge(i), [e, f] = edge(i + 1); for (const v of [a, b, e, b, f, e]) { pos.push(...v); col.push(tone.r, tone.g, tone.b) } }
      kit.mesh(root, kit.colored(pos, col), '#ffffff')
    }
    // The King's Road, straight over the hill that everybody else goes round.
    const KING: P2[] = [[-3.2, -4.2], [-2.75, -3.5], [-2.76, -2.65], [-3.2, -1.98], [KX, KZ + 0.36], [-5.3, -1.98], [-5.78, -2.65], [-5.7, -3.85]]
    drape('#c9bb95', KING, 0.24)
    for (let i = 0; i < 9; i++) { const x = KX - 0.98 + i * 0.245, z = KZ + 0.19; kit.ball(root, i % 2 ? '#a9a69c' : '#8f8c84', 0.06, x, up(x, z) + 0.05, z, 0.05) }

    // ---------- colours of the valley ----------
    // Heath and bog up in the west, hayfields down by the lakes.
    ;([[-8.6, 7.2, 3, 1.9, '#adaa55'], [-3, 7.4, 2.5, 1.5, '#aea852'], [-3.2, 7.6, 1.8, 1.05, '#b3a34d'], [-9.4, -0.3, 1.9, 1.2, '#adaa55'], [-7.4, -7.4, 2.3, 0.8, '#aea852'], [-7.6, -7.4, 1.4, 0.5, '#b3a34d'], [-2.2, 3.9, 1.7, 0.7, '#98ac54'], [9.6, -7.6, 2.6, 1.5, '#8fa552'], [11.6, 10, 1.5, 1.2, '#93a853'], [3.6, 8.3, 2.7, 1.2, '#98a852'], [3.2, -11.9, 2.6, 0.6, '#adaa55']] as const).forEach(([x, z, a, b, c], k) => kit.area(root, c, Array.from({ length: 11 }, (_, i): P2 => { const w = (i / 11) * TAU, q = 0.8 + 0.4 * dice(i, k); return [x + a * q * Math.cos(w), z + b * q * Math.sin(w)] }), { h: 0.009 + 0.0012 * (k % 4), rim: R - 0.3 }))
    const field = (x: number, z: number, w: number, d: number, turn: number, c: string, bales = 0) => {
      const at2 = (u: number, v: number): P2 => [x + u * Math.cos(turn) + v * Math.sin(turn), z - u * Math.sin(turn) + v * Math.cos(turn)]
      kit.area(root, c, [at2(-w / 2, -d / 2), at2(w / 2, -d / 2), at2(w / 2, d / 2), at2(-w / 2, d / 2)], { h: 0.016, soft: false })
      // Hay in white plastic. Children are told that they are tractor eggs.
      for (let i = 0; i < bales; i++) { const [a, b] = at2(w * (dice(i, x) - 0.5) * 0.8, d * (dice(i, z) - 0.5) * 0.7), g = kit.disk(root, '#f4f4ee', 0.095, 0.17, a, 0.1, b, 0.095, 12); g.rotation.z = Math.PI / 2; g.rotation.y = i * 1.3 }
    }
    FIELDS.forEach((f) => field(...f))
    // Hay drying on wires, as it was done before the plastic.
    for (const [x, z, turn] of [[-0.9, 3.05, 0.25], [6.8, -5.6, -0.4]] as const) { const g = kit.group(root, x, 0, z); g.rotation.y = turn; for (let i = 0; i < 5; i++) kit.rod(g, '#8a6a4a', [-0.6 + i * 0.3, 0, 0], [-0.6 + i * 0.3, 0.36, 0], 0.014); for (const y of [0.1, 0.2, 0.3]) kit.box(g, y > 0.15 ? '#c9b35a' : '#b9a34e', 1.24, 0.085, 0.1, 0, y - 0.04, 0) }

    // ---------- woods ----------
    const near = (x: number, z: number, pts: P2[]) => {
      let best = 99
      for (let i = 1; i < pts.length; i++) {
        const [a, b] = pts[i - 1], [c, d] = pts[i], k = part((x - a) * (c - a) + (z - b) * (d - b), 0, (c - a) ** 2 + (d - b) ** 2)
        best = Math.min(best, Math.hypot(x - lerp(a, c, k), z - lerp(b, d, k)))
      }
      return best
    }
    /** Room for the things that happen. */
    const rooms: [x: number, z: number, r: number][] = [[VX, VZ + 0.8, 2.3], [FX, FZ + 0.4, 2.2], [BX, BZ, 2.7], [2.6, -12.4, 1.9], [2.6, -13.6, 1.9], [7.6, -0.4, 2.2], [9.8, 0.3, 2.6], [10.6, 3.6, 1.3], [0.2, -12, 1.7], [-2.3, -12.4, 0.8], [KX, KZ, 1.5], [-10.2, -1.7, 0.95], [-3.5, -6.3, 0.9], [-9.2, 1.9, 1.1], [DOMEN[0], DOMEN[1], 0.6], [4.6, -6.8, 1.6], ...HAMLETS.map(([x, z]): [number, number, number] => [x, z, 0.6]),[-7.6, 3.1, 1], [-6.6, 5.8, 1], [REINLI[0], REINLI[1], 0.8], [HEGGE[0], HEGGE[1], 0.7], [EX, EZ, 1.2], ...FARMS.map(([x, z]): [number, number, number] => [x + 0.4, z - 0.1, 1.05]), ...FIELDS.map(([x, z, w, d]): [number, number, number] => [x, z, Math.max(w, d) / 2 + 0.1]), [LOMEN[0] + 0.3, LOMEN[1] - 1.1, 2], [-4.6, 3.3, 3.4], [HEDALEN[0], HEDALEN[1] + 0.3, 1.9], [-1.7, 0, 1.9], [1, 5.1, 2.7]]
    const busy = (x: number, z: number) => Math.hypot(x, z) > R - 0.5 || rooms.some(([a, b, r]) => Math.hypot(x - a, z - b) < r) || lakes.some(([p, w]) => near(x, z, p) < w / 2 + 0.3) || [river, brook, CYCLE, ...roads.map(([p]) => p)].some((p) => near(x, z, p) < 0.42)
    const birch = (p: T.Object3D, x: number, z: number, h: number, y: number) => kit.tree(p, x, z, h, y, GOLD[Math.floor(dice(x, z) * 4)])
    const low = (x: number, z: number) => busy(x, z) || up(x, z) > 1.25
    kit.forest(root, 9, 7, 7, 120, { height: up, size: 0.85, skip: low, seed: 4 })
    kit.forest(root, 10, -4, 6.5, 85, { height: up, size: 0.8, skip: low, seed: 9 })
    kit.forest(root, 1, 10.5, 5.5, 60, { height: up, size: 0.8, skip: low, seed: 6 })
    kit.forest(root, 3, -3, 6, 34, { height: up, size: 0.7, skip: low, seed: 12, kind: birch })
    kit.forest(root, 7, 5, 9, 46, { height: up, size: 0.75, skip: low, seed: 15, kind: birch })
    kit.forest(root, -6, 7, 8, 80, { height: up, size: 0.62, skip: low, seed: 3, kind: birch })
    kit.forest(root, -7, -6, 7, 60, { height: up, size: 0.58, skip: low, seed: 8, kind: birch })
    for (let i = 0; i < 90; i++) {
      const a = dice(i, 5) * TAU, d = R * Math.sqrt(dice(i, 6)), x = Math.cos(a) * d, z = Math.sin(a) * d
      if (!busy(x, z) && up(x, z) < 1.2) kit.ball(root, ['#b5532f', '#c98a35', '#9a9a94', '#a8432f'][i % 4], 0.1 + 0.09 * dice(i, 8), x, up(x, z) + 0.02, z, 0.07)
    }
    // Farms with their red barns, on the sunny side.
    const farm = (x: number, z: number, turn: number) => { kit.house(root, '#f4efe2', x, z, { w: 0.5, d: 0.6, h: 0.42, turn }); kit.house(root, '#a93a2c', x + 0.86, z - 0.3, { w: 0.55, d: 0.9, h: 0.42, turn: turn + 1.2, chimney: false }) }
    for (const [x, z, turn] of FARMS) farm(x, z, turn)
    for (const [x, z, turn, c] of HAMLETS) kit.house(root, c, x, z, { w: 0.5, d: 0.6, h: 0.45, turn })

    // ---------- Fagernes, and the barrel ----------
    // The town climbs the slope above the lake. Shops and flats in front, wooden houses behind.
    for (const [c, w, h, d, x, z, turn] of [['#efe6d2', 0.95, 0.95, 0.6, 7.05, -0.15, 0.55], ['#c9b7a0', 0.9, 0.75, 0.6, 8.15, -0.25, 0.1], ['#e9ddc6', 1.5, 1.15, 0.6, 9.55, -0.35, 0], ['#a8584a', 0.8, 0.7, 0.6, 10.95, -0.05, -0.2]] as const) kit.block(root, c, w, h, d, x, z, { turn })
    for (const [x, z, c, turn] of [[6.75, -1.35, '#e6c15a', 0.3], [7.7, -1.6, '#f4efe2', 0.1], [8.65, -1.45, '#b8452f', 0], [9.7, -1.75, '#7fa3b5', 0.1], [10.75, -1.45, '#f4efe2', -0.2], [11.6, -0.95, '#d8a94c', -0.4], [8.2, -2.55, '#8fa58a', 0.2], [9.2, -2.7, '#f4efe2', 0]] as const) kit.house(root, c, x, z, { w: 0.6, d: 0.7, h: 0.55, turn })
    for (const [x, z] of [[7.75, 0.55], [9.6, 0.35], [11.1, 0.75], [9.6, 3.6], [8.05, 1.5]]) kit.lamp(root, x, z, 0, 0.6)
    kit.area(root, '#d9cfb4', [[7.7, 0.35], [11.2, 0.3], [11.4, 2.1], [8.6, 2.3]], { h: 0.018 })
    const stall = kit.live(root, 9.65, 0.03, 1.25); stall.rotation.y = 0.12
    kit.area(stall, '#d9cba6', [[-1.5, -0.6], [1.5, -0.6], [1.5, 0.85], [-1.5, 0.85]], { h: 0.02 })
    const barrel = kit.live(stall, 0, 0, 0.1)
    kit.lathe(barrel, '#a8703f', [[0, 0], [0.3, 0], [0.38, 0.32], [0.32, 0.66], [0.27, 0.66], [0.27, 0.58], [0, 0.58]])
    for (const [y, r] of [[0.13, 0.345], [0.52, 0.355]]) kit.ring(barrel, '#4a4a50', r, 0.022, 0, y, 0).rotation.x = Math.PI / 2
    const lid = kit.live(barrel, 0, 0.66, 0); kit.disk(lid, '#8d5a32', 0.33, 0.06); kit.ball(lid, '#8d8f94', 0.17, 0, 0.14, 0, 0.12, 0.15)
    const catchy = kit.live(barrel, 0, 0.35, 0); trout(kit, catchy)
    kit.box(stall, '#c08a55', 0.95, 0.06, 0.45, -1.15, 0.36, 0.1); for (const s of [-0.4, 0.4]) kit.box(stall, '#8d6240', 0.06, 0.36, 0.36, -1.15 + s, 0, 0.1)
    kit.disk(stall, '#f2dfae', 0.17, 0.025, -1.3, 0.42, 0.12); kit.disk(stall, '#ffffff', 0.09, 0.06, -0.95, 0.42, 0.02)
    for (const i of [0, 1, 2]) kit.ball(stall, '#e9cf7a', 0.045, -0.88 + i * 0.07, 0.46, 0.2)
    const local = kit.person(stall, -0.62, 0, -0.2, { coat: '#8a2f3a', hair: '#d9d4cc', size: 1.35, turn: 0.5 }); kit.cone(local.g, '#2f3a55', 0.15, 0.27, 0, 0, 0); kit.box(local.g, '#f4eedf', 0.11, 0.18, 0.02, 0, 0.05, 0.125)
    const roll = kit.live(local.armR, 0.03, -0.17, 0.05); kit.rod(roll, '#f2dfae', [-0.07, 0, 0], [0.07, 0, 0], 0.035)
    const guests = ([[0.75, -0.05, '#3f7fb5', -1.2], [1.05, 0.5, '#e9b23b', -1.6], [0.55, 0.75, '#4f9a63', -2.4]] as const).map(([x, z, coat, turn], i) => ({ x, z, turn, ...kit.person(stall, x, 0, z, { coat, size: 1.25, turn, hair: ['#6d4630', '#2b2024', '#c9843c'][i] }) }))
    const reek = [0, 1, 2, 3, 4].map((i) => { const g = kit.live(stall); kit.ball(g, i % 2 ? '#a9c25a' : '#bfd07a', 0.2, 0, 0, 0, 0.14); kit.ball(g, '#a9c25a', 0.13, 0.17, 0.05, 0, 0.1); return g })
    const verdict = say(stall, 'Mmm!', 0.34, -0.85, 1.25, 0)
    secret('rakfisk', stall, {
      seconds: 9,
      cues: [[0.5, () => thud(45)], [1.1, () => sound.glide(220, 90, { dur: 1, vol: 0.09, type: 'triangle' })], [1.9, () => sound.glide(500, 900, { dur: 0.2, vol: 0.06 })], [2.3, () => sound.glide(450, 820, { dur: 0.2, vol: 0.06 })], [3.1, () => [0, 0.16, 0.34].forEach((delay, i) => sound.note(38 - i, { voice: 'wood', delay, vol: 0.24 }))], [5.4, () => sound.tune('67:.5 71:.5 74:1.5', { bpm: 200, voice: 'glass' })], [8.3, () => thud(43)]],
      play(t) {
        const open = hold(t, 0.4, 0.9, 7.7, 8.3), fall = hold(t, 2.9, 3.35, 6.4, 7.1), nose = hold(t, 1.7, 2, 6.9, 7.3), eat = hold(t, 3.9, 4.5, 6.6, 7.1)
        lid.position.set(0.42 * open, 0.66 + 0.55 * hop(t, 0.4, 0.95) + 0.5 * hop(t, 7.7, 8.3) - 0.5 * open, -0.5 * open); lid.rotation.z = -1.1 * open
        catchy.position.y = 0.35 + 0.72 * hold(t, 0.8, 1.3, 2.9, 3.5); catchy.rotation.set(0, t * 1.5 * (open > 0 ? 1 : 0), 0.9)
        reek.forEach((g, i) => { const s = 0.9 + i * 0.35, k = part(t, s, s + 3.4), side = i * 0.5 - 0.5; g.position.set(lerp(0, 0.75 + 0.2 * side, k) + 0.1 * Math.sin(t * 3 + i), 0.75 + 0.75 * Math.sin(k * 2.2), 0.1 + side * 0.6 * k); size(g, 1.5 * Math.sin(Math.PI * k)) })
        guests.forEach((p, i) => {
          const f = ramp(t, 2.95 + i * 0.16, 3.35 + i * 0.16) * (1 - ramp(t, 6.3 + i * 0.15, 6.9 + i * 0.15))
          p.g.rotation.set(-1.45 * f, p.turn, 0, 'YXZ'); p.g.position.set(p.x + 0.16 * f, 0.08 * f, p.z)
          p.armR.rotation.x = -2.5 * nose * (1 - fall); p.armL.rotation.x = -2.3 * nose * (1 - fall); p.armL.rotation.z = -1.4 * fall; p.armR.rotation.z = 1.4 * fall
        })
        roll.visible = t > 3.7 && t < 6.6
        local.armR.rotation.x = -2.35 * eat + 0.25 * Math.sin(t * 9) * eat; local.armL.rotation.x = -0.9 * hold(t, 0.4, 0.8, 1.2, 1.6); local.g.position.y = 0.09 * hop(t, 5.4, 5.8) + 0.07 * hop(t, 5.8, 6.1)
        size(verdict, pop(part(t, 5.3, 5.7)) * (1 - ramp(t, 7.2, 7.6)))
      },
      idle(t) { lid.rotation.z = 0.06 * Math.max(0, Math.sin(t * 1.4)) ** 6 * Math.sin(t * 30); size(reek[0], 0.75 * Math.max(0, Math.sin(t * 0.7))); reek[0].position.set(0.1 + 0.1 * Math.sin(t), 0.85 + 0.45 * ((t * 0.7 / Math.PI) % 1), 0.1) },
      focus: 0.23, look: [0.05, 0.55, 0.1], photo: 4.8,
    })

    // ---------- the march ----------
    const way = line([[3.7, 5.3], [2.6, 4.5], [1.3, 4.1], [0, 4.15], [-1, 4.7], [-1.7, 5.8]]), parade = kit.live(root)
    const band = ['trumpet', 'trumpet', 'horn', 'tuba', 'drum'].map((kind, i) => {
      const p = kit.person(parade, 0, 0.02, 0, { coat: '#27395f', trousers: '#1f2a44', size: 1.35, hair: COATS.hair[i % 3] })
      kit.disk(p.head, '#1c2742', 0.095, 0.07, 0, 0.1, -0.005, 0.105, 14); kit.box(p.head, '#c9302c', 0.02, 0.06, 0.02, 0, 0.15, 0.09); kit.box(p.g, '#e2b04a', 0.02, 0.17, 0.02, 0, 0.17, 0.09)
      return { ...p, tool: brass(kit, p.g, kind), kind }
    })
    const mound = kit.live(root, 0.3, up(0.3, 6.3), 6.3), girl = kit.person(mound, 0, 0, 0, { coat: '#b5402f', hair: '#e0b04a', size: 1.35, turn: 2.6 }); kit.cone(girl.g, '#3f5a45', 0.15, 0.27, 0, 0, 0)
    const lur = kit.live(girl.g, 0, 0.42, 0.08); kit.rod(lur, '#d8bd8c', [0, 0, 0], [0, 0.2, 0.62], 0.03); kit.cone(lur, '#c9a872', 0.075, 0.18, 0, 0.24, 0.72).rotation.x = -1.88; for (const k of [0.25, 0.5, 0.75]) kit.ball(lur, '#7a5a3c', 0.036, 0, 0.2 * k, 0.62 * k)
    const listener = cow(kit, root, '#a5522f', '#f4ead8', 1.05); listener.position.set(2, up(2, 6), 6); listener.rotation.y = 2.4
    const PLACES = [0.62, 0.555, 0.49, 0.425, 0.36], steps = (t: number) => part(t, 3.4, 8.2)
    secret('march', parade, {
      seconds: 10.5,
      cues: [[0.4, () => sound.tune('55:1 60:1 64:.5 67:1.5 64:.5 67:2', { bpm: 170, voice: 'organ', vol: 0.11 })], [2.6, () => moo(170)], [3.4, () => { sound.tune('67:.75 67:.25 72:1 67:.5 72:.5 76:1 72:.5 76:.5 79:1.5 76:.5 74:.5 72:.5 74:.5 76:.5 74:.5 71:.5 67:1 67:.5 71:.5 72:1.5', { bpm: 176, voice: 'brass', vol: 0.09 }); sound.tune('48 43 48 43 48 43 48 43 43 38 43 38 48 43 48', { bpm: 176, voice: 'brass', vol: 0.06 }) }], ...Array.from({ length: 14 }, (_, i): [number, () => void] => [3.4 + i * 0.341, () => sound.hiss({ from: i % 2 ? 1800 : 160, to: i % 2 ? 1200 : 90, dur: 0.09, vol: 0.12 })]), [8.4, () => { moo(190); sparks.burst(spot(listener, 0.3, 0.9, 0), { n: 16 }) }]],
      play(t) {
        const k = steps(t), back = part(t, 9.3, 10.3)
        band.forEach((p, i) => {
          along(p.g, way, PLACES[i] + (back > 0 ? 0 : 0.36 * k))
          const gone = t > 8.6 ? ramp(t, 8.8, 9.2) : 0
          p.g.scale.setScalar(1.35 * Math.max(0.01, back > 0 ? pop(part(t, 9.3 + i * 0.1, 9.8 + i * 0.1)) : 1 - gone))
          p.g.position.y = 0.02 + (k > 0 && k < 1 ? 0.05 * Math.abs(Math.sin(t * 9.2)) : 0)
          p.walk(t * 9.2, k > 0 && k < 1 ? 0.75 : 0)
          const play = hold(t, 3, 3.3, 8.2, 8.6)
          if (p.kind === 'drum') { p.armL.rotation.x = -1.1 - 0.5 * Math.max(0, Math.sin(t * 18.4)) * play; p.armR.rotation.x = -1.1 - 0.5 * Math.max(0, -Math.sin(t * 18.4)) * play } else { p.armL.rotation.x = p.armR.rotation.x = -1.35; p.tool.rotation.x = 0.25 - 0.45 * play }
        })
        const blow = hold(t, 0.2, 0.5, 2.6, 3); lur.visible = true; lur.rotation.x = 0.5 - 0.55 * blow; girl.armL.rotation.x = girl.armR.rotation.x = -1.1 - 0.75 * blow
        girl.g.rotation.y = 2.6 - 0.6 * ramp(t, 3, 3.6) + 0.6 * ramp(t, 9, 9.6); girl.g.position.y = 0.1 * Math.abs(Math.sin(t * 9.2)) * hold(t, 3.6, 3.8, 8, 8.4)
        listener.head.rotation.z = -0.8 + 1.05 * hold(t, 1.2, 1.7, 9.2, 9.9); listener.trot(t * 9.2, 0.35 * hold(t, 4, 4.4, 8, 8.4))
      },
      idle(t) { band.forEach((p, i) => { p.legR.rotation.x = -0.35 * Math.max(0, Math.sin(t * 4)); p.head.rotation.y = 0.12 * Math.sin(t * 0.9 + i) }) },
      focus: 0.3, look: [1, 0.5, 4.9], photo: 5.6,
    })

    // ---------- Vang: a church, or the place where it was ----------
    const vang = kit.live(root, VX, 0.03, VZ)
    const today = kit.group(root, VX - 1.75, 0, VZ + 0.2); today.rotation.y = 0.35; today.scale.setScalar(0.62); plainChurch(kit, today, '#f6f2e8', '#5f6670')
    for (const [x, z, c, turn] of [[-10.55, -2.15, '#b8452f', 0.3], [-10.1, -1.15, '#e6c15a', 0.2], [-8.9, -0.95, '#f4efe2', 0]] as const) kit.house(root, c, x, z, { w: 0.5, d: 0.6, h: 0.45, turn, y: up(x, z) - 0.02 })
    // The rune stone stayed.
    const stone = kit.group(vang, -0.98, 0, -0.55); kit.cut(stone, '#8b8f94', [[-0.17, 0], [0.18, 0], [0.24, 0.4], [0.17, 0.72], [0, 0.8], [-0.18, 0.66], [-0.2, 0.3]], 0.09); kit.tube(stone, '#c9482f', [[-0.08, 0.14, 0.05], [0.1, 0.28, 0.05], [-0.09, 0.42, 0.05], [0.08, 0.56, 0.05], [0, 0.68, 0.05]], 0.014)
    const N = 6, hall = kit.live(vang, 0.15, 0, -0.25); hall.scale.setScalar(0.72)
    for (const [x, z] of [[-0.55, -0.7], [0.55, -0.7], [-0.55, 0.7], [0.55, 0.7], [0, 0.72], [0, -0.72], [-0.56, 0], [0.56, 0]]) kit.ball(vang, '#a5a49c', 0.12, 0.15 + x * 0.72, 0.03, -0.25 + z * 0.72, 0.07)
    const pieces = bigChurch(kit, hall), tags = pieces.map((p, i) => { const g = kit.live(p.g, 0.05, p.top, 0.62); kit.sign(g, String(i + 1), 0.3, 0, 0, 0); return g })
    const easel = kit.group(vang, 0.95, 0, 0.75); easel.rotation.y = -0.45 + Math.PI
    for (const s of [-1, 1]) kit.rod(easel, '#8a5a36', [s * 0.22, 0, 0.05], [s * 0.06, 0.95, 0], 0.02); kit.rod(easel, '#8a5a36', [0, 0, -0.3], [0, 0.85, 0], 0.02)
    kit.box(easel, '#fbf6e6', 0.56, 0.44, 0.03, 0, 0.38, 0.05); kit.cut(easel, '#5a3a29', [[-0.13, 0], [0.13, 0], [0.13, 0.12], [0, 0.29], [-0.13, 0.12]], 0.02, 0, 0.43, 0.075)
    const dahl = kit.person(vang, 0.72, 0, 1.2, { coat: '#2f3f36', trousers: '#6b6250', hair: '#8a7a66', size: 1.35, turn: 2.75 }); kit.disk(dahl.head, '#2a2420', 0.13, 0.02, 0, 0.13, 0); kit.disk(dahl.head, '#2a2420', 0.075, 0.13, 0, 0.14, 0)
    const brush = kit.live(dahl.armR, 0.03, -0.16, 0); kit.rod(brush, '#e2b04a', [0, 0, 0], [0, -0.17, 0.06], 0.012)
    const poland = kit.live(vang, 0.3, 2.2, -0.5); kit.lathe(poland, '#6b6a70', [[0, -0.75], [0.35, -0.55], [0.85, -0.12], [0.98, 0], [0, 0.04]], 0, 0, 0, 12); kit.disk(poland, '#f4f8fb', 0.95, 0.06, 0, 0, 0, 0.86)
    kit.spruce(poland, -0.72, -0.15, 0.55, 0.05, { snow: true }); kit.spruce(poland, 0.7, -0.25, 0.65, 0.05, { snow: true }); kit.spruce(poland, 0.62, 0.35, 0.42, 0.05, { snow: true })
    const board = say(poland, 'Karpacz, Poland', 0.26, 0, -0.42, 1.02), AWAY = 2.17
    secret('moved', vang, {
      seconds: 12,
      cues: [[0.3, () => sound.tune('60:.7 64:.7 67:1.4', { bpm: 170, voice: 'organ', vol: 0.08 })], [2, () => [0, 0.22, 0.44].forEach((delay) => sound.note(50, { voice: 'wood', delay, vol: 0.25 }))], ...pieces.map((_, i): [number, () => void] => [3 + i * 0.38, () => sound.glide(300 + i * 70, 700 + i * 90, { dur: 0.35, vol: 0.06 })]), ...pieces.map((_, i): [number, () => void] => [5.9 + i * 0.38, () => thud(43 + i * 2)]), [8.5, () => { sound.tune('67:.5 71:.5 74:.5 79:2', { bpm: 220, voice: 'bell' }); sparks.burst(spot(poland, 0, 1.2, 0), { n: 34, colors: ['#ffffff', '#dff0fa', '#ffd76a'] }) }]],
      play(t) {
        const show = pop(part(t, 0.2, 0.9)), end = ramp(t, 11, 11.7)
        hall.visible = t > 0.2 && end < 0.98
        size(poland, 1.05 * pop(part(t, 4.6, 5.3)) * (1 - end)); board.visible = t > 8.4
        pieces.forEach(({ g }, k) => {
          // The roof goes first and arrives last: n counts from the top down going up, and from the bottom up coming down.
          const lift = ramp(t, 3 + (N - 1 - k) * 0.38, 3.9 + (N - 1 - k) * 0.38), land = ramp(t, 5.4 + k * 0.38, 6.05 + k * 0.38), s = 1 - 0.28 * land
          const a = k * 1.05 + t * 0.7, ring = lift * (1 - land)
          const x = Math.cos(a) * 1.7 * ring + 0.2 * land, z = Math.sin(a) * 1.2 * ring - 0.35 * land
          g.position.set(x, (2.6 + 0.35 * k) * ring + (AWAY / 0.72 + 0.12) * land, z)
          g.rotation.y = ring * Math.sin(a) * 0.9
          g.scale.setScalar(Math.max(0.01, show * s * (1 - end)))
          size(tags[k], pop(part(t, 2 + k * 0.1, 2.4 + k * 0.1)) * (1 - land))
        })
        const wave = hold(t, 8.6, 9, 10.6, 11); dahl.armR.rotation.x = -1.5 * (1 - wave) + 0.15 * Math.sin(t * 7) * hold(t, 0.1, 0.4, 1.8, 2.2); dahl.armR.rotation.z = wave * (2.6 + 0.3 * Math.sin(t * 12)); dahl.head.rotation.x = -0.45 * hold(t, 3.2, 3.8, 10.6, 11.2)
      },
      idle(t) { dahl.armR.rotation.x = -1.5 + 0.12 * Math.sin(t * 5) * (Math.sin(t * 0.8) > 0 ? 1 : 0); dahl.head.rotation.y = 0.35 * Math.max(0, Math.sin(t * 0.6)) },
      focus: 0.32, look: [0.1, 1.9, 0], photo: 9.2,
    })

    // ---------- Beitostølen: the Knights' Race ----------
    kit.area(root, '#eef4f8', Array.from({ length: 12 }, (_, i): P2 => { const a = (i / 12) * TAU, r = 2.35 + 0.3 * dice(i, 3); return [BX + Math.cos(a) * r * 1.12, BZ + Math.sin(a) * r * 0.88] }), { h: 0.05 })
    const loop: P2[] = [[-2, 0.2], [-1.1, 1.15], [0.1, 0.75], [0.9, 1.25], [1.95, 0.6], [1.6, -0.7], [0.4, -1.15], [-1, -0.95]]
    const piste = new T.CatmullRomCurve3(loop.map(([x, z]) => V(BX + x, 0, BZ + z)), true)
    for (const off of [-0.17, -0.09, 0.09, 0.17]) {
      const pts = Array.from({ length: 28 }, (_, i): P2 => { const p = piste.getPointAt(i / 28), d = piste.getTangentAt(i / 28); return [p.x - d.z * off, p.z + d.x * off] })
      kit.path(root, '#b9cbd8', pts, 0.045, { y: 0.056, closed: true })
    }
    for (const [x, z, h] of [[-0.5, -0.1, 0.8], [0.5, 0, 0.95], [0, -0.45, 0.75], [2.35, -1.2, 0.9], [-2, -1.3, 0.85], [2.5, 0.9, 0.7]]) kit.spruce(root, BX + x, BZ + z, h, 0.03, { snow: true })
    kit.house(root, '#6e4a34', BX + 2.45, BZ - 2.25, { w: 0.62, d: 0.7, h: 0.42, roof: '#f3f8fb', turn: -0.45 }); kit.house(root, '#8a5638', BX - 1.95, BZ - 2.3, { w: 0.6, d: 0.7, h: 0.42, roof: '#f3f8fb', turn: 0.25 })
    // The village itself lies along the road: a hotel, flats and cabins, all built for snow.
    kit.block(root, '#7a4f35', 1.25, 0.8, 0.6, 4.05, -6.85, { turn: 0.55, roof: '#5f5a58' }); kit.block(root, '#a9825c', 0.8, 0.6, 0.5, 5.35, -7.35, { turn: 0.2, roof: '#5f5a58' })
    for (const [x, z, turn] of [[5.2, -6.35, 0.4], [6.2, -6.75, 0.1], [6.1, -7.7, -0.2]] as const) kit.house(root, '#8a5638', x, z, { w: 0.55, d: 0.65, h: 0.4, turn, y: up(x, z) - 0.02, roof: '#8a9d45' })
    // Twenty minutes further up, on the other side of Bitihorn: the old mountain hotel by the lake, and a few cabins.
    kit.block(root, '#a9825c', 0.8, 0.6, 0.5, -1.75, -11.4, { turn: -0.2, roof: '#5f5a58' })
    // Nothing grows on the pass but stones. Some of last winter's snow is still there.
    for (const [x, z, k] of [[-0.55, -13.1, 0.4], [-0.6, -11.3, 0.3]] as const) kit.area(root, '#f1f6f8', Array.from({ length: 8 }, (_, i): P2 => { const a = (i / 8) * TAU, q = k * (0.7 + 0.5 * dice(i, x)); return [x + q * Math.cos(a), z + 0.6 * q * Math.sin(a)] }), { h: 0.02 })
    for (const [x, z] of [[-0.75, -12.5], [-0.6, -14.2]] as const) for (const [y, q] of [[0.05, 0.15], [0.15, 0.12], [0.24, 0.08]]) kit.ball(root, y === 0.15 ? '#a9a69c' : '#8f8c84', q, x, y, z, q * 0.55)
    for (const [x, z, turn] of [[-2.5, -12.2, 0.3], [-2.1, -13.1, 0]] as const) kit.house(root, x > 0.5 ? '#8a5638' : '#6e4a34', x, z, { w: 0.55, d: 0.65, h: 0.4, turn, y: up(x, z) - 0.03, roof: '#8a9d45' })
    for (const [x, z] of [[3.1, -6.65], [4.7, -5.95], [-1.15, -11.9]]) kit.lamp(root, x, z, 0, 0.6)
    beitostolen(world, up, say)

    // The Knights’ Race.
    const pair = kit.live(root), guide = skier(kit, pair, '#ff8a1f', 'GUIDE'), racer = skier(kit, pair, '#2f62b5', '7', true), mid = kit.live(pair)
    const calls = (['Left!', 'Right!', 'Hill!', 'Finish!'] as const).map((w) => say(pair, w, 0.34, 0, 0, 0)), CALL = [0.9, 2.3, 4, 7]
    const ski = (t: number, lag: number, p: typeof guide, side: number) => {
      const k = part(t, 0.3, 7.4), u = (0.06 + ramp(k, 0, 1) * 1 - lag + 1) % 1, v = piste.getPointAt(u), d = piste.getTangentAt(u)
      p.g.position.set(v.x - d.z * side, 0.06, v.z + d.x * side); p.g.rotation.y = Math.atan2(d.x, d.z)
      p.stride(t * 6, k > 0 && k < 1 ? 1 : 0)
    }
    secret('knights', pair, {
      seconds: 10,
      cues: [[0.3, () => sound.hiss({ from: 900, to: 1400, dur: 6.8, vol: 0.05 })], ...CALL.map((s, i): [number, () => void] => [s, () => sound.tune(['72:.5 67', '67:.5 72', '67:.3 72:.3 79', '72:.5 76:.5 79:.5 84:2'][i], { bpm: 240, voice: i === 3 ? 'brass' : 'glass', vol: 0.09 })]), [7.6, () => sparks.burst(spot(racer.g, 0, 0.9, 0), { n: 46, colors: ['#ff8a1f', '#2f62b5', '#ffd76a', '#ffffff'], up: 2.4 })]],
      play(t) {
        ski(t, 0, guide, -0.13); ski(t, 0.055, racer, 0.13)
        const win = hold(t, 7.5, 7.8, 9.3, 9.8)
        for (const p of [guide, racer]) { p.armL.rotation.z = -2.7 * win; p.armR.rotation.z = 2.7 * win; p.g.position.y += 0.14 * Math.abs(Math.sin(t * 8)) * win }
        guide.head.rotation.y = 0.7 * hold(t, 0.4, 0.7, 7, 7.4)
        calls.forEach((c, i) => { c.position.copy(guide.g.position).add(V(0.1, 1.25, 0)); size(c, pop(part(t, CALL[i], CALL[i] + 0.3)) * (1 - ramp(t, CALL[i] + 1.1, CALL[i] + 1.4) * (i < 3 ? 1 : 0)) * (1 - ramp(t, 9, 9.4))) })
        mid.position.copy(guide.g.position).lerp(racer.g.position, 0.5).add(V(0, 0.5, 0)); mid.updateMatrixWorld()
      },
      idle(t) { guide.head.rotation.y = 0.7 * Math.max(0, Math.sin(t * 0.9)); racer.g.position.y = 0.06 + 0.02 * Math.max(0, Math.sin(t * 3)) },
      focus: 0.26, look: mid, photo: 2.7,
    })

    // ---------- Hedalen: what the arrow hit ----------
    const [HX, HZ] = HEDALEN, glade = kit.live(root, HX, up(HX, HZ), HZ)
    const kirk = kit.group(glade, 0, 0, -0.35); kirk.rotation.y = 0.3; kirk.scale.setScalar(0.85); plainChurch(kit, kirk, '#4f3526', '#39302c')
    const dong = kit.live(kirk, 0, 1.72, 0.17); kit.lathe(dong, '#d9a53c', [[0, 0], [0.13, -0.18], [0.1, -0.16], [0.06, -0.03], [0, 0.02]], 0, 0.02, 0.22, 12)
    const gate = kit.live(kirk, -0.13, 0, 0.82); kit.box(gate, '#8a5a36', 0.26, 0.46, 0.04, 0.13, 0, 0)
    // The wood that has grown up round it.
    const wild = ([[-0.75, 0.55, 1.65], [-0.2, 0.95, 1.35], [0.5, 0.75, 1.75], [0.95, 0.15, 1.5], [-1, -0.2, 1.8], [0.75, -0.8, 1.9], [-0.55, -1.1, 1.9], [0.15, -1.25, 1.7]] as P3[]).map(([x, z, h], i) => { const g = kit.live(glade, x, 0, z), a = Math.atan2(z, x); if (i % 3 === 1) kit.tree(g, 0, 0, h * 1.1, 0, GOLD[i % 4]); else kit.spruce(g, 0, 0, h); return { g, a } })
    const hunter = kit.person(glade, 1.45, 0, 1.35, { coat: '#5b6b3a', trousers: '#6b4a34', hat: '#7a4a2c', size: 1.35, turn: -2.5 })
    const bow = kit.live(hunter.armL, -0.03, -0.17, 0.02); kit.tube(bow, '#7a4a2c', [[0, 0.02, -0.26], [0, -0.08, -0.12], [0, -0.1, 0], [0, -0.08, 0.12], [0, 0.02, 0.26]], 0.015); kit.rod(bow, '#f4eedf', [0, 0.02, -0.26], [0, 0.02, 0.26], 0.005)
    const arrow = kit.live(glade); kit.rod(arrow, '#e8d2a0', [0, 0, -0.2], [0, 0, 0.2], 0.014); kit.cone(arrow, '#6b6f78', 0.03, 0.08, 0, 0, 0.18, 6).rotation.x = Math.PI / 2; for (const s of [-1, 1]) kit.box(arrow, '#d8402f', 0.01, 0.05, 0.09, s * 0.015, -0.025, -0.18)
    const grouse = kit.gull(glade, 0.5, 1.72, 0.75, 1.15, '#2e2a33'); kit.ball(grouse, '#d8302a', 0.025, 0.15, 0.065, 0)
    const bruin = bear(kit, glade), yawn = say(glade, 'DONG', 0.42, 0, 2.6, 0)
    const START = V(1.32, 0.6, 1.2), HIT = V(0.1, 1.42, 0.05), aimAt = HIT.clone().sub(START).normalize()
    secret('bear', glade, {
      seconds: 11,
      cues: [[0.7, () => sound.glide(200, 340, { dur: 0.5, vol: 0.05, type: 'triangle' })], [1.4, () => sound.hiss({ from: 2400, to: 900, dur: 0.3, vol: 0.14 })], [1.75, () => { sound.note(55, { dur: 3, vol: 0.24 }); sound.note(67, { dur: 2.4, vol: 0.1 }); sparks.burst(spot(glade, 0.1, 1.5, 0.1), { n: 18 }) }], [2.6, () => sound.hiss({ from: 300, to: 900, dur: 1.4, vol: 0.12 })], [4.7, () => sound.glide(130, 62, { dur: 1.3, vol: 0.14, type: 'sawtooth' })], [6.3, () => sound.glide(420, 900, { dur: 0.35, vol: 0.09 })], [8.7, () => thud(38)]],
      play(t) {
        const pull = hold(t, 0.4, 1.2, 1.38, 1.5), fly = part(t, 1.4, 1.75), shy = ramp(t, 2.6, 3.8) * (1 - ramp(t, 9.4, 10.6)), out = hold(t, 4.1, 5, 8, 8.7), scare = hold(t, 5.9, 6.1, 7.2, 7.6), run = hold(t, 6.4, 7.4, 9.6, 10.6)
        hunter.armL.rotation.x = -1.75 * hold(t, 0.1, 0.5, 2, 2.5); hunter.armR.rotation.x = -1.5 * hold(t, 0.2, 0.6, 1.4, 1.6); hunter.armR.rotation.y = 0.8 * pull
        hunter.armL.rotation.z = -2.5 * scare; hunter.armR.rotation.z = 2.5 * scare
        hunter.g.position.set(1.45 + 0.7 * run, 0.4 * hop(t, 5.9, 6.4), 1.35 + 0.75 * run); hunter.g.rotation.y = -2.5 + 3 * hold(t, 6.3, 6.6, 9.3, 9.7); hunter.walk(t * 15, run > 0 && run < 1 ? 0.9 : 0)
        arrow.visible = t > 0.4 && t < 2.6
        if (fly < 1) arrow.position.lerpVectors(START, HIT, fly).addScaledVector(aimAt, -0.12 * pull); else arrow.position.set(HIT.x + 0.3 * part(t, 1.75, 2.6), HIT.y + 0.25 * hop(t, 1.75, 2.3) - 1.4 * part(t, 1.75, 2.6) ** 2, HIT.z + 0.8 * part(t, 1.75, 2.6))
        arrow.lookAt(glade.localToWorld(arrow.position.clone().add(aimAt))); if (fly === 1) arrow.rotation.x += 9 * part(t, 1.75, 2.6)
        const f = ramp(t, 1.6, 3.6), b = ramp(t, 9.4, 10.7), a = f * 5; grouse.position.set(0.5 + Math.sin(a) * 1.7 * (1 - b) * f, 1.72 + 1.5 * f * (1 - b), 0.75 - (1 - Math.cos(a)) * 0.9 * (1 - b)); grouse.rotation.y = f > 0 && b < 1 ? -a : 0; grouse.flap(f > 0 && b < 1 ? t * 22 : 0)
        dong.rotation.x = 0.8 * boing(t, 1.75, 9, 0.9); dong.rotation.x *= 1 - ramp(t, 5, 6); size(yawn, pop(part(t, 1.8, 2.1)) * (1 - ramp(t, 3.1, 3.5)))
        wild.forEach(({ g, a: w }, i) => { g.rotation.set(Math.sin(w) * 1.05 * shy + 0.05 * Math.sin(t * 20 + i) * hold(t, 2.5, 2.7, 3.5, 3.8), 0, -Math.cos(w) * 1.05 * shy); g.scale.setScalar(1 - 0.35 * shy) })
        gate.rotation.y = -1.9 * hold(t, 3.9, 4.3, 8.4, 8.8)
        bruin.g.position.set(0.24 + 0.2 * out, 0, lerp(-0.1, 1.15, out)); bruin.g.rotation.y = -Math.PI / 2 + 0.35 * out; bruin.g.scale.setScalar(Math.max(0.01, 1.05 * ramp(out, 0, 0.35))); bruin.g.visible = out > 0.01
        bruin.trot(t * 9, out > 0 && out < 1 ? 0.5 : 0); bruin.yawn(hold(t, 4.8, 5.3, 6, 6.4)); bruin.head.rotation.y = 0.5 * Math.sin(t * 2) * hold(t, 6.6, 6.9, 7.7, 8)
      },
      idle(t) { grouse.rotation.y = 0.5 * Math.sin(t * 0.8); hunter.head.rotation.x = -0.2 + 0.1 * Math.sin(t * 1.3) },
      focus: 0.24, look: [0.2, 0.9, 0.3], photo: 5.4,
    })

    // ---------- Grandmother's dancers ----------
    const cottage = kit.live(root, -1.8, 0.02, -0.75); cottage.rotation.y = 0.15
    kit.house(cottage, '#7a4f33', -0.35, -0.6, { w: 0.95, d: 0.9, h: 0.55, roof: '#7f9a45', pitch: 0.42 }); kit.halo(cottage, '#ffb85c', 2.2, 0.3, 0.7, 0.45, { strength: 0.4 })
    kit.box(cottage, '#9a6b44', 1.05, 0.05, 0.42, 0.25, 0.36, 0.5); for (const s of [-0.44, 0.44]) kit.box(cottage, '#74502f', 0.05, 0.36, 0.32, 0.25 + s, 0, 0.5)
    const berit = kit.person(cottage, 0.2, 0, 0.18, { coat: '#3b3f5c', hair: '#e4e0d8', size: 1.35 }); kit.cone(berit.g, '#5c2f38', 0.15, 0.27, 0, 0, 0); kit.ball(berit.head, '#7a2f3a', 0.096, 0, 0.1, -0.025, 0.08)
    langeleik(kit, cottage, 0.12, 0.41, 0.5)
    kit.rod(cottage, '#f4eedf', [-0.2, 0.41, 0.4], [-0.2, 0.52, 0.4], 0.02); kit.ball(cottage, kit.glow('#ffd27a', '#f7e6b0'), 0.026, -0.2, 0.55, 0.4, 0.04)
    const pairOf = ([['#b5302f', '#27395f'], ['#2f5a45', '#b5302f']] as const).map(([coat, low2], i) => {
      const p = kit.person(cottage, 0.56 + i * 0.13, 0.41, 0.56, { coat, trousers: low2, size: 0.42, hair: COATS.hair[i] }); if (i) kit.cone(p.g, low2, 0.15, 0.27, 0, 0, 0)
      return p
    })
    const threads = kit.live(cottage); for (const i of [0, 1]) kit.rod(threads, '#f7f2e4', [0.36, 0.66, 0.42], [0.56 + i * 0.13, 0.63, 0.56], 0.004)
    const kids = ([[-0.55, 0.95, 2.4, '#4f8fc0'], [0.95, 1.15, -2.6, '#d8a03a'], [0.15, 1.35, 3, '#c0563f']] as const).map(([x, z, turn, coat], i) => ({ x, z, ...kit.person(cottage, x, 0, z, { coat, size: 0.95, turn, hair: COATS.hair[i] }) }))
    secret('dolls', cottage, {
      seconds: 10, when: 'night', otherwise: 'Grandmother is busy with the cows. Come back after dark, when the work is done.',
      cues: [[0.4, () => { sound.tune('72:.5 74:.5 76:1 76:.5 79:.5 76:1 74:.5 76:.5 74:.5 72:.5 74:1 r:.5 72:.5 74:.5 76:.5 79:1 81:.5 79:.5 76:1 74:.5 76:.5 72:.5 71:.5 72:2', { bpm: 172, voice: 'glass', vol: 0.09 }) }], ...Array.from({ length: 12 }, (_, i): [number, () => void] => [0.4 + i * 0.7, () => { for (const n of [48, 55, 60]) sound.note(n, { dur: 0.9, vol: 0.035, voice: 'wood' }) }]), [8.6, () => sound.hiss({ from: 1600, to: 1900, dur: 0.8, vol: 0.08 })]],
      play(t) {
        const on = hold(t, 0.4, 0.8, 8.2, 8.7), clap = hold(t, 8.5, 8.7, 9.5, 9.8)
        berit.armR.rotation.x = -1.35 + 0.28 * Math.sin(t * 18) * on; berit.armL.rotation.x = -1.3; berit.armL.rotation.z = 0.35 * Math.sin(t * 4.5) * on; berit.head.rotation.x = 0.25; berit.head.rotation.z = 0.12 * Math.sin(t * 4.5) * on
        pairOf.forEach((p, i) => {
          const a = t * 2.6 + i * Math.PI, r = 0.085 * on
          p.g.position.set(lerp(0.56 + i * 0.13, 0.62 + Math.cos(a) * r, on), 0.41 + 0.085 * Math.abs(Math.sin(t * 9 + i)) * on, 0.56 + Math.sin(a) * r)
          p.g.rotation.y = on * (t * 5.2 + i * Math.PI); p.walk(t * 9 + i, 1.1 * on); p.armL.rotation.z = -1.5 * on; p.armR.rotation.z = 1.5 * on
        })
        threads.position.y = 0.03 * Math.sin(t * 18) * on
        kids.forEach((k, i) => { k.g.position.y = 0.07 * Math.abs(Math.sin(t * 9 + i)) * on; k.armL.rotation.x = k.armR.rotation.x = -1.4 * Math.max(clap, 0.5 * on); k.armL.rotation.z = 0.35 * Math.sin(t * 26) * clap; k.armR.rotation.z = -0.35 * Math.sin(t * 26) * clap })
      },
      focus: 0.2, look: [0.3, 0.5, 0.45], photo: 4.4,
    })

    // ---------- Lomen, one of six ----------
    const [LX, LZ] = [LOMEN[0] + 0.3, LOMEN[1] - 1.2]
    const lomen = kit.group(root, LX, 0, LZ); lomen.rotation.y = -1.3; kit.disk(root, '#b5b765', 1.15, 0.04, LX, 0, LZ, 1.1); plainChurch(kit, lomen, '#6b4630', '#4a3a33')
    for (let i = 0; i < 9; i++) { const a = 0.6 + i * 0.62; kit.box(root, '#b9b8b0', 0.09, 0.16, 0.04, LX + Math.cos(a) * 1.02, 0.03, LZ + Math.sin(a) * 1.02) }
    // Four of the others, small, each in its own village; the sixth is Hedalen, with the bear.
    // Like nearly all old churches they stand with the door to the west and the altar to the east. Slidredomen is the odd one out, white and of stone.
    for (const [x, z, turn, wall] of [[-3.5, -6.3, -1.2, '#8a5c3c'], [...HEGGE, -1.75, '#8a5c3c'], [-10.05, -4.35, -1.3, '#8a5c3c'], [...REINLI, -1.2, '#8a5c3c'], [...DOMEN, -1.6, '#f1ede1']] as [number, number, number, string][]) { const stone = wall === '#f1ede1', g = kit.group(root, x, up(x, z), z), r = stone ? 0.48 : 0.62; g.rotation.y = turn; g.scale.setScalar(stone ? 0.42 : 0.5); plainChurch(kit, g, wall, '#43342d', stone); kit.disk(root, '#b5b765', r, 0.03, x, up(x, z), z, r - 0.04) }
    const many = kit.live(root, LX, 0.03, LZ), minis = Array.from({ length: 18 }, (_, i) => { const a = Math.PI * (0.02 + 1.96 * (i / 18)) + 0.3, r = i % 2 ? 1.85 : 1.45, g = kit.live(many, Math.cos(a) * r, 0, Math.sin(a) * r * 0.9); g.rotation.y = 0.3; plainChurch(kit, g, ['#5d3d2b', '#6b4630', '#4f3526'][i % 3], '#3f322d', false); return { g, stays: i % 18 === 2 || i === 5 || i === 8 || i === 12 || i === 16 } })
    const tally = [say(many, '19', 0.6, 0, 3, 0), say(many, '6', 0.7, 0, 2.8, 0)]
    act('churches', many, {
      seconds: 9,
      cues: [...minis.map((_, i): [number, () => void] => [0.3 + i * 0.13, () => sound.note(60 + [0, 2, 4, 7, 9][i % 5] + (i > 9 ? 12 : 0), { voice: 'wood', vol: 0.09 })]), [2.9, () => sound.note(52, { dur: 1.6, vol: 0.14 })], [4, () => sound.glide(420, 130, { dur: 1.7, vol: 0.06 })], [6.1, () => sound.tune('64:.5 67:.5 72:2', { bpm: 170, voice: 'organ', vol: 0.09 })]],
      play(t) {
        minis.forEach(({ g, stays }, i) => { const born = pop(part(t, 0.3 + i * 0.13, 0.65 + i * 0.13)), lost = stays ? ramp(t, 8.2, 8.8) : ramp(t, 4 + i * 0.09, 4.5 + i * 0.09); size(g, 0.4 * born * (1 - lost) * (stays ? 1 + 0.3 * hop(t, 6, 6.6) : 1)); g.position.y = stays ? 0 : -0.3 * lost })
        size(tally[0], pop(part(t, 2.7, 3.1)) * (1 - ramp(t, 4.4, 4.8))); size(tally[1], pop(part(t, 5.9, 6.3)) * (1 - ramp(t, 8.2, 8.7)))
      },
      focus: 0.34, look: [0, 0.7, 0.2], photo: 6.8,
    })

    // ---------- Bygdin: the boat ----------
    const course = line([[-4.3, -11.65], [-5.8, -11.1], [-7.6, -10.2], [-8.9, -9.75]])
    kit.house(root, '#a5402f', -2.95, -11.45, { w: 0.55, d: 0.7, h: 0.42, turn: -0.5 }); kit.box(root, '#8d6f52', 0.8, 0.06, 0.2, -3.6, 0.03, -11.5).rotation.y = -0.1
    const boat = kit.boat(root, -4.3, -11.65, { len: 1.35, color: '#f7f4ea', cabin: '#ffffff', y: 0.06 }); kit.box(boat, '#8a4a30', 0.44, 0.03, 0.3, -0.16, 0.35, 0); kit.disk(boat, '#f2c230', 0.05, 0.16, -0.3, 0.36, 0); kit.disk(boat, '#22242e', 0.052, 0.05, -0.3, 0.5, 0); kit.rod(boat, '#8a5a36', [0.3, 0.15, 0], [0.3, 0.68, 0], 0.012)
    const crew = [['#d8402f', 0.32], ['#e9b23b', 0.12], ['#4f9a63', -0.55]].map(([coat, x], i) => kit.person(boat, x as number, 0.14, i % 2 ? 0.09 : -0.08, { coat: coat as string, size: 0.72, turn: 0.4 }))
    let wake = 0
    act('bygdin', boat, {
      seconds: 11,
      cues: [[0.3, () => [0, 0.5].forEach((delay) => sound.note(50, { voice: 'brass', dur: 0.35, delay, vol: 0.12 }))], [0.8, () => sound.hiss({ from: 260, to: 200, dur: 4, vol: 0.08 })], [5.5, () => sound.note(50, { voice: 'brass', dur: 0.7, vol: 0.12 })], [6, () => sound.hiss({ from: 260, to: 200, dur: 4, vol: 0.08 })]],
      play(t, dt) {
        const go = ramp(t, 0.6, 5.2), home = ramp(t, 6, 10.4), k = go - home, turn = ramp(t, 5.1, 6) - ramp(t, 10.3, 11)
        along(boat, course, k, true); boat.rotation.y += Math.PI * turn; boat.rotation.z = 0.03 * Math.sin(t * 3) * hold(t, 0.5, 1, 10, 10.8)
        crew.forEach((p, i) => { p.armR.rotation.z = 2.6 * hold(t, 0.2, 0.6, 2, 2.5) + 2.6 * hold(t, 5, 5.4, 6.6, 7) + 0.3 * Math.sin(t * 11 + i) * hold(t, 0.4, 0.6, 2, 2.4) })
        if (t > 0.8 && t < 10.2 && (wake += dt) > 0.12) { wake = 0; sparks.burst(spot(boat, -0.7, 0, 0), { n: 2, colors: ['#ffffff', '#cdeaf2'], up: 0.35, speed: 0.3, size: 0.05, life: 0.8 }) }
      },
      idle(t) { boat.position.y = 0.06 + 0.012 * Math.sin(t * 1.6) },
      focus: 0.36, look: boat,
    })

    // ---------- Filefjell: mass, market, mayhem ----------
    const fell = kit.live(root, FX, 0.02, FZ), chapel = kit.live(fell, 0, 0, -0.3)
    kit.disk(root, '#b3a862', 1.5, 0.03, FX, 0, FZ, 1.45)
    kit.cut(chapel, '#8a6a4c', [[-0.55, 0], [0.55, 0], [0.55, 0.12], [0, 1.25], [-0.55, 0.12]], 1); for (const s of [-1, 1]) kit.box(chapel, '#4a4a52', 1.33, 0.06, 1.12, s * 0.3, 0.68, 0).rotation.z = -s * 1.116
    kit.box(chapel, '#d9d5cb', 0.5, 0.36, 0.06, 0, 0, 0.5); kit.box(chapel, '#5a3a29', 0.2, 0.3, 0.05, 0, 0, 0.53); kit.box(chapel, kit.window, 0.09, 0.4, 0.04, 0, 0.5, 0.5); kit.box(chapel, '#e9e4d6', 0.03, 0.3, 0.03, 0, 1.24, 0.45); kit.box(chapel, '#e9e4d6', 0.16, 0.03, 0.03, 0, 1.42, 0.45)
    const old = kit.live(fell, 0, 0, -0.3); plainChurch(kit, old, '#4f3526', '#39302c')
    const nags = ([['#8a5a36', '#2e2226', '#c8392b'], ['#d9c39a', '#f7efda', '#2f62b5']] as const).map(([coat, mane, rider]) => { const h = horse(kit, fell, 0, 0, 0, { coat, mane, size: 0.85 }), p = kit.person(h, 0, 0.5, 0, { coat: rider, size: 0.95, turn: Math.PI / 2 }); p.legL.rotation.z = -0.8; p.legR.rotation.z = 0.8; return { h, p } })
    const folk = ([[-1.15, 0.75, 0.6], [-0.75, 1.05, 0.3], [0.95, 0.95, -0.5], [1.25, 0.5, -0.9]] as P3[]).map(([x, z, turn], i) => kit.person(fell, x, 0, z, { coat: ['#a5402f', '#3f6b8a', '#6b7a3a', '#8a5a8e'][i], size: 1.05, turn, hair: COATS.hair[i % 3] }))
    const priest = kit.person(fell, 0, 0, 0.45, { coat: '#17171c', trousers: '#17171c', hair: '#d9d4cc', size: 1.2 }); kit.cone(priest.g, '#17171c', 0.15, 0.3, 0, 0, 0); kit.ring(priest.g, '#ffffff', 0.075, 0.03, 0, 0.35, 0).rotation.x = Math.PI / 2
    const brawl = kit.live(fell, 0.35, 0.2, 1.15); for (const [x, y, z] of [[0, 0, 0], [0.2, 0.08, 0.05], [-0.2, 0.05, 0], [0.05, 0.2, 0]]) kit.ball(brawl, '#d9cba6', 0.19, x, y, z, 0.16); for (const [x, y, z] of [[0.33, 0.24, 0.05], [-0.3, 0.27, 0.05], [0.08, 0.42, 0.05]]) kit.ball(brawl, '#f0c09a', 0.06, x, y, z)
    const enough = say(fell, 'ENOUGH!', 0.4, 0, 1.95, 0.6)
    act('filefjell', fell, {
      seconds: 12,
      cues: [[0.2, () => { sound.note(57, { dur: 2, vol: 0.16 }); sound.note(64, { dur: 2, vol: 0.09, delay: 0.5 }) }], ...Array.from({ length: 16 }, (_, i): [number, () => void] => [1.6 + i * 0.29, () => thud(48 + (i % 2) * 4, 0.12)]), [2.2, () => sound.tune('69:.5 72:.5 74:.5 76:.5 74:.5 72:.5 69:1 67:.5 69:.5 72:.5 74:.5 72:.5 69:.5 67:1', { bpm: 240, voice: 'wood', vol: 0.1 })], [4, () => sound.hiss({ from: 500, to: 300, dur: 2.4, vol: 0.12 })], [6.8, () => sound.tune('45:.6 40:2', { bpm: 160, voice: 'brass', vol: 0.14 })], [8.4, () => { sound.hiss({ from: 700, to: 120, dur: 1, vol: 0.2 }); sparks.burst(spot(fell, 0, 0.4, -0.3), { n: 40, colors: ['#8a6a4c', '#cbbf9f', '#5a3a29'] }) }], [10.4, () => sound.tune('69 64:.5 69:2', { bpm: 170 })]],
      play(t) {
        const past = ramp(t, 0.1, 0.7) * (1 - ramp(t, 8.3, 9)), stop = ramp(t, 6.7, 7)
        size(old, past); chapel.visible = t < 0.65 || t > 9.6; chapel.scale.setScalar(t < 5 ? Math.max(0.01, 1 - ramp(t, 0.05, 0.6)) : Math.max(0.01, pop(part(t, 9.6, 10.3))))
        nags.forEach(({ h, p }, i) => {
          const q = part(t, 1.4, 6.9), a = 0.9 + i * 0.55 + (q - 0.12 * Math.sin(q * 6 + i * 2)) * TAU * 1.6, r = 1.5 + i * 0.3
          h.position.set(Math.cos(a) * r, 0.1 * Math.abs(Math.sin(t * 10 + i)) * (q > 0 && q < 1 ? 1 : 0), -0.15 + Math.sin(a) * r * 0.88); h.rotation.y = -a - Math.PI / 2
          h.trot(t * 16 + i, q > 0 && q < 1 ? 0.8 : 0); p.armR.rotation.z = 2.2 * hold(t, 1.6, 2, 6, 6.6); size(h, 0.85 * pop(part(t, 0.7 + i * 0.15, 1.2 + i * 0.15)) * (1 - ramp(t, 7.8, 8.3)))
        })
        folk.forEach((p, i) => { size(p.g, 1.05 * pop(part(t, 0.8 + i * 0.12, 1.2 + i * 0.12)) * (1 - ramp(t, 7.8, 8.2))); const cheer = hold(t, 1.5, 1.8, 6.6, 6.9); p.armL.rotation.z = -2.4 * cheer - 0.3 * Math.sin(t * 13 + i) * cheer; p.armR.rotation.z = 2.4 * cheer; p.g.position.y = 0.12 * Math.abs(Math.sin(t * 8 + i)) * cheer })
        size(brawl, (1 + 0.15 * Math.sin(t * 31)) * hold(t, 3.8, 4.1, 6.7, 6.9)); brawl.rotation.y = t * 9; brawl.position.x = 0.35 + 0.15 * Math.sin(t * 5)
        size(priest.g, 1.2 * pop(part(t, 6, 6.4)) * (1 - ramp(t, 8.8, 9.2))); priest.armL.rotation.z = -2.6 * stop; priest.armR.rotation.z = 2.6 * stop
        size(enough, pop(part(t, 6.8, 7.1)) * (1 - ramp(t, 8.1, 8.4)))
      },
      focus: 0.33, look: [0, 0.55, 0.3], photo: 5,
    })

    // ---------- Stølsvidda: right of way ----------
    for (const [x, z, turn] of [[-5.9, 1.9, 0.3], [-4.9, 1.45, 0.1], [-7.9, 3, 0.2], [-6.9, 5.7, 0.5]] as const) { kit.house(root, '#6e4a34', x, z, { w: 0.62, d: 0.8, h: 0.4, roof: '#8a9d45', pitch: 0.42, turn }); kit.house(root, '#80583c', x + 0.7, z + 0.35, { w: 0.42, d: 0.5, h: 0.3, roof: '#8a9d45', turn: turn + 1.3, chimney: false, door: false }) }
    for (let i = 0; i < 9; i++) kit.rod(root, '#9a7a56', [-6.7 + i * 0.32, 0, 2.75 + 0.1 * Math.sin(i)], [-6.58 + i * 0.32, 0.26, 2.75 + 0.1 * Math.sin(i)], 0.02)
    kit.rod(root, '#9a7a56', [-6.7, 0.17, 2.75], [-4, 0.17, 2.8], 0.018)
    const herd = kit.live(root), herdAt = ([[-3.9, 4.5, 0.4, '#a5522f'], [-4.7, 4.9, 2.6, '#2e2a2c'], [-3.4, 5.2, 1.2, '#8d8a88'], [-5.4, 4.6, 5.6, '#b8693a']] as const).map(([x, z, turn, coat], i) => { const g = cow(kit, herd, coat, '#f4ead8', 0.92); const bell = kit.live(g, 0.32, 0.36, 0); kit.lathe(bell, '#c9a03c', [[0, 0], [0.05, -0.09], [0, -0.09]], 0, 0, 0, 8); return { g, x, z, turn, cross: -3.7 - i * 0.55 } })
    const lane = line(LANE), start = 1 - line(LANE.slice(2)).getLength() / lane.getLength(), car = kit.car(herd, '#3f86b8', 0, 0.03, 0); car.scale.setScalar(1.25)
    const maid = kit.person(herd, -2.5, 0, 3.75, { coat: '#b5402f', hair: '#c9843c', size: 1.2, turn: -1.2 }); kit.cone(maid.g, '#4a5a7a', 0.15, 0.27, 0, 0, 0)
    act('stols', herd, {
      seconds: 12,
      cues: [[0.3, () => sound.tune('76:.5 79:.5 84:1.5 79:.5 76:1', { bpm: 170, voice: 'glass', vol: 0.09 })], [1.6, () => moo(140)], [3.4, () => [0, 0.35].forEach((delay) => sound.note(69, { voice: 'brass', dur: 0.18, delay, vol: 0.09 }))], [4.4, () => moo(120)], [6.2, () => sound.note(69, { voice: 'brass', dur: 0.5, vol: 0.09 })], [7, () => moo(165)], ...[1.2, 1.9, 2.5, 3.1, 7.9, 8.6, 9.2].map((s, i): [number, () => void] => [s, () => sound.note(84 + (i % 3) * 2, { vol: 0.03, dur: 0.3 })])],
      play(t) {
        const come = part(t, 0.4, 2.8), leave = part(t, 7.6, 9), k = lerp(0.02, 0.33, ramp(come, 0, 1)) + 0.62 * ramp(leave, 0, 1)
        along(car, lane, lerp(start, 1, k), true); size(car, 1.25 * ramp(t, 0.2, 0.6) * (1 - ramp(t, 8.7, 9)))
        car.position.y = 0.03 + (t > 3.3 && t < 7.4 ? 0.012 * Math.sin(t * 40) : 0)
        herdAt.forEach(({ g, x, z, turn, cross }, i) => {
          const go = ramp(t, 0.7 + i * 0.25, 2.7 + i * 0.25), off = ramp(t, 7 + i * 0.12, 8 + i * 0.12), home = ramp(t, 9.4 + i * 0.2, 11.4 + i * 0.12), there = go * (1 - home), w = lerp(3.32, 4.15, off)
          g.position.set(lerp(x, cross, there), 0, lerp(z, w, there)); const moving = (go > 0 && go < 1) || (off > 0 && off < 1) || (home > 0 && home < 1)
          g.rotation.y = lerp(turn, 1.9 + i * 0.7, hold(t, 0.5 + i * 0.25, 1.2 + i * 0.25, 10.4, 11.6)); g.trot(t * 9 + i, moving ? 0.5 : 0); g.head.rotation.z = t < 0.05 ? -0.8 : lerp(-0.8, 0.05, hold(t, 0.4, 0.9, 10.8, 11.8)); g.head.rotation.y = 0.4 * Math.sin(t * 1.3 + i) * hold(t, 3, 3.4, 6.6, 7)
        })
        maid.armR.rotation.z = 2.5 * hold(t, 0.2, 0.5, 1.6, 2) + 2.5 * hold(t, 6.6, 7, 8.6, 9) + 0.3 * Math.sin(t * 10) * hold(t, 6.8, 7, 8.4, 8.8)
      },
      idle(t) { herdAt.forEach(({ g }, i) => { g.head.rotation.z = -0.8 + 0.12 * Math.sin(t * 4 + i * 2); g.head.rotation.y = 0.15 * Math.sin(t * 0.7 + i) }) },
      focus: 0.33, look: [-4, 0.4, 3.7], photo: 4.6,
    })

    // ---------- Einang: a man and his signature ----------
    kit.ball(root, '#a3ad5a', 1.0, EX, 0, EZ, 0.26, 0.85); for (const [x, z, k] of [[-0.95, 0.75, 0.42], [0.25, -1.05, 0.36], [-0.75, -0.75, 0.32]]) kit.ball(root, '#a3ad5a', k, EX + x, 0, EZ + z, k * 0.36)
    const mound2 = kit.live(root, EX, 0.2, EZ), slab = kit.group(mound2, 0.12, 0, -0.05), red = '#d0392b'
    slab.rotation.y = -0.12
    kit.cut(slab, '#8f9298', [[-0.36, 0], [0.37, 0], [0.42, 0.45], [0.36, 0.82], [-0.12, 0.9], [-0.4, 0.66], [-0.43, 0.3]], 0.11)
    /** Strokes of a rune: x, y, x, y. The carver worked from right to left, so the last ones here come first. */
    const RUNES: [number, number, number, number][][] = [[[0, 0, 0, 0.2], [0, 0.2, 0.06, 0.14], [0.06, 0.14, 0, 0.09], [0, 0.09, 0.06, 0]], [[0, 0, 0, 0.2], [0, 0.18, 0.06, 0.12]], [[-0.04, 0, 0.04, 0.2], [0.04, 0, -0.04, 0.2]], [[0, 0, 0, 0.2]], [[0, 0, 0, 0.2], [0, 0.2, 0.06, 0.13], [0, 0.12, 0.06, 0.05]], [[0, 0, 0, 0.2], [-0.05, 0.13, 0.05, 0.13]]]
    // Grey grooves that stay, and wet paint that comes and goes.
    RUNES.forEach((r2, i) => { if (i < 5) for (const [a, b, c, d] of r2) kit.rod(slab, '#5f6268', [0.24 - i * 0.115 + a, 0.42 + b, 0.056], [0.24 - i * 0.115 + c, 0.42 + d, 0.056], 0.011) })
    const wetInk = RUNES.map((r2, i) => { const g = kit.live(slab, 0.24 - i * 0.115, 0.42, 0.062); for (const [a, b, c, d] of r2) kit.rod(g, red, [a, b, 0], [c, d, 0], 0.017); return g })
    // The corner with the beginning of his name on it.
    const corner = kit.live(slab, 0.36, 0.6, 0); kit.cut(corner, '#9a9da3', [[-0.14, 0.24], [0.02, 0.2], [0.06, -0.12], [-0.06, 0.02]], 0.115); kit.rod(corner, red, [-0.03, 0, 0.066], [-0.03, 0.17, 0.066], 0.017); kit.rod(corner, red, [-0.07, 0.12, 0.066], [0.01, 0.06, 0.066], 0.014)
    const guest = kit.person(mound2, -0.42, 0.02, 0.42, { coat: '#6f8a4e', trousers: '#6b5a3c', hair: '#c9843c', size: 1.3, turn: 2.6 }); kit.ball(guest.head, '#c9843c', 0.06, 0, 0.01, 0.055, 0.06, 0.04); kit.box(guest.g, '#8a4a2c', 0.2, 0.025, 0.2, 0, 0.2, 0)
    const quill = kit.live(guest.armR, 0.03, -0.16, 0); kit.rod(quill, '#e2c08a', [0, 0, 0], [0, -0.15, 0.06], 0.012); kit.ball(quill, red, 0.022, 0, -0.16, 0.065)
    kit.disk(mound2, '#6b4a34', 0.07, 0.09, -0.02, 0, 0.45, 0.08, 10); kit.disk(mound2, red, 0.07, 0.01, -0.02, 0.085, 0.45, 0.07, 10)
    const scholar = kit.person(mound2, 0.75, 0.02, 0.55, { coat: '#c2a878', trousers: '#3a4660', hair: '#d9d4cc', size: 1.3, turn: -2.5 }); kit.disk(scholar.head, '#8a7350', 0.12, 0.02, 0, 0.12, 0); kit.disk(scholar.head, '#8a7350', 0.075, 0.07, 0, 0.13, 0)
    const lens = kit.live(scholar.armR, 0.03, -0.16, 0); kit.rod(lens, '#4a3a30', [0, 0, 0], [0, -0.09, 0.02], 0.012); kit.ring(lens, '#d9a53c', 0.055, 0.012, 0, -0.15, 0.03)
    const lost = say(mound2, 'Who?', 0.3, 0.75, 1.05, 0.5)
    secret('einang', mound2, {
      seconds: 11,
      cues: [...RUNES.map((_, i): [number, () => void] => [0.4 + i * 0.42, () => { sound.hiss({ from: 900 + i * 90, to: 1500, dur: 0.22, vol: 0.06 }); sound.note(60 + [0, 2, 4, 7, 9, 12][i], { voice: 'wood', vol: 0.09 }) }]), [3.3, () => sound.tune('67:.5 72:1', { bpm: 210, voice: 'brass', vol: 0.07 })], [4.4, () => { sound.note(38, { voice: 'wood', dur: 0.4, vol: 0.26 }); sparks.burst(spot(slab, 0.4, 0.6, 0.1), { n: 16, colors: ['#b9bcc2', '#8f9298'], up: 1.2, speed: 0.8 }) }], [6, () => { sound.hiss({ from: 500, to: 900, dur: 1.6, vol: 0.1 }); sparks.burst(spot(slab, 0, 1.3, 0.2), { n: 50, colors: ['#ffffff', '#dfeaf2'], up: 0.2, speed: 1, gravity: 0.9, size: 0.05, life: 2 }) }], [8.4, () => sound.tune('64:.5 67:.5', { bpm: 170, voice: 'glass' })]],
      play(t) {
        const done = t > 10.4, fell = part(t, 4.3, 4.75), old = ramp(t, 5.6, 7.2), proud = hold(t, 3, 3.4, 4.3, 4.45), oh = hold(t, 4.6, 4.8, 5.6, 6)
        // At rest the first three are written, and he is thinking about the next.
        wetInk.forEach((g, i) => { const born = t === 0 || done ? (i < 3 ? 1 : 0) : pop(part(t, 0.35 + i * 0.42, 0.6 + i * 0.42)); size(g, t === 0 || done ? born : born * (1 - old)) })
        corner.position.set(0.36 + 0.3 * fell, 0.6 - 0.56 * fell ** 2, 0.18 * fell); corner.rotation.z = -1.9 * fell; if (done) { corner.position.set(0.36, 0.6, 0); corner.rotation.z = 0 }
        size(guest.g, 1.3 * (done ? pop(part(t, 10.4, 10.9)) : 1 - ramp(t, 5.7, 6.2))); const write = hold(t, 0.1, 0.35, 2.8, 3)
        guest.armR.rotation.x = -1.5 * (1 - hold(t, 3, 3.3, 10, 10.4)) + 0.3 * Math.sin(t * 15) * write - 2.4 * oh; guest.armL.rotation.x = -2.4 * oh; guest.armL.rotation.z = -1.1 * proud; guest.armR.rotation.z = 1.1 * proud
        guest.g.position.x = -0.42 + 0.12 * write * Math.sin(t * 1.1) - 0.12 * proud; guest.g.rotation.y = 2.6 - 1.9 * proud; guest.g.position.y = 0.02 + 0.1 * hop(t, 4.45, 4.75)
        const here = done ? 0 : pop(part(t, 7.4, 7.9)) * (1 - ramp(t, 9.9, 10.3)); size(scholar.g, 1.3 * here); scholar.armR.rotation.x = -1.9 + 0.1 * Math.sin(t * 5); scholar.head.rotation.z = 0.2 * Math.sin(t * 2.4)
        size(lost, pop(part(t, 8.3, 8.7)) * (1 - ramp(t, 9.8, 10.1)))
      },
      idle(t) { guest.armR.rotation.x = -1.5 + 0.12 * Math.sin(t * 6) * Math.max(0, Math.sin(t * 0.9)); guest.head.rotation.z = 0.15 * Math.sin(t * 0.8) },
      focus: 0.2, look: [0.1, 0.65, 0.2], photo: 3.9,
    })

    // ---------- the King's Road: straight on ----------
    const royal = kit.live(root), haul = line([[-2.76, -3.3], [-2.76, -2.65], [-3.2, -1.98], [KX, KZ + 0.36], [-5.3, -1.98], [-5.78, -2.65], [-5.7, -3.5]]), hill2 = (k: number) => { const p = haul.getPointAt(Math.min(1, Math.max(0, k))); return up(p.x, p.z) + 0.09 }
    /** Along the road and up and down with it. */
    const climb = (g: T.Object3D, k: number, beast = true) => { along(g, haul, k, beast); g.position.y = hill2(k); const d = 0.07; if (beast) g.rotation.z = Math.atan2(hill2(k + d) - hill2(k - d), 2 * d * haul.getLength()) }
    const mare = horse(kit, royal, 0, 0, 0, { coat: '#c79a5f', mane: '#f4ead4', size: 0.72 }), gig = cart(kit, royal), AHEAD = 0.155
    const riders = [['#2f4f7f', '#d9d4cc'], ['#8a2f3a', '#6d4630']].map(([coat, hair], i) => { const p = kit.person(royal, 0, 0, 0, { coat, hair, size: 0.85 }); if (i) { kit.cone(p.g, coat, 0.16, 0.28, 0, 0, 0); kit.disk(p.head, '#f4eedf', 0.13, 0.02, 0, 0.12, 0) } else { kit.disk(p.head, '#22202b', 0.12, 0.02, 0, 0.12, 0); kit.disk(p.head, '#22202b', 0.075, 0.13, 0, 0.13, 0) } return p })
    const planner = kit.person(royal, KX + 0.05, up(KX, KZ - 0.1) - 0.02, KZ - 0.1, { coat: '#3a4a8a', trousers: '#f4eedf', hair: '#e9e4da', size: 1.05, turn: 0.3 }); kit.box(planner.head, '#22202b', 0.24, 0.05, 0.09, 0, 0.12, 0)
    const ruler = kit.live(planner.armR, 0.03, -0.16, 0); kit.box(ruler, '#e8c33f', 0.05, 0.62, 0.015, 0, -0.5, 0)
    const orders = say(royal, 'Straight on!', 0.32, KX - 0.1, 1.95, KZ - 0.1)
    act('kongevegen', royal, {
      seconds: 11,
      cues: [[0.3, () => sound.tune('72:.25 72:.25 67:.25 72:.25 72:.25 67:.25', { bpm: 170, voice: 'wood', vol: 0.12 })], [1.5, () => sound.tune('67:.5 72:1', { bpm: 200, voice: 'brass', vol: 0.09 })], ...[2.9, 3.8, 4.7, 5.6].map((s, i): [number, () => void] => [s, () => { sound.glide(140 + i * 14, 200 + i * 18, { dur: 0.4, type: 'triangle', vol: 0.1 }); sparks.burst(gig.position.clone(), { n: 6, colors: ['#c9bb95', '#e4dabd'], up: 0.6, speed: 0.4, size: 0.05 }) }]), [6.5, () => sound.tune('72:.5 76:.5 79:1', { bpm: 210, voice: 'brass', vol: 0.09 })], [7.5, () => { sound.glide(300, 900, { dur: 1.2, vol: 0.06 }); sound.tune('72:.2 72:.2 67:.2 72:.2 72:.2 67:.2 72:.2 72:.2', { bpm: 240, voice: 'wood', vol: 0.12 }) }]],
      play(t) {
        const back = t > 10, near = ramp(t, 0.3, 1.5), k = back ? 0.02 : 0.02 + 0.14 * near + 0.31 * part(t, 2.6, 6.4) + 0.33 * ramp(t, 7.4, 9.2)
        const go = (t > 0.3 && t < 1.5) || (t > 2.6 && t < 6.4) || (t > 7.4 && t < 9.2), show = back ? pop(part(t, 10.1, 10.8)) : 1 - ramp(t, 9.3, 9.8)
        climb(gig, k); climb(mare, k + AHEAD); { const d = mare.position.clone().sub(gig.position); gig.rotation.y = -Math.atan2(d.z, d.x); gig.rotation.z = Math.atan2(d.y, Math.hypot(d.x, d.z)) } gig.roll((k * haul.getLength()) / 0.19); size(gig, show); size(mare, 0.72 * show)
        mare.trot(t * (t > 7 ? 17 : 8), go ? 0.6 : 0); mare.head.rotation.z = -0.35 * hold(t, 2.5, 2.9, 6.2, 6.6) + 0.12 * Math.sin(t * 8) * (go ? 1 : 0)
        const off = hold(t, 1.7, 2.2, 6.7, 7.2)
        royal.updateMatrixWorld()
        riders.forEach((p, i) => {
          const side = i ? 0.1 : -0.1, seat = spot(gig, -0.06, 0.34, side), push = V(); haul.getPointAt(Math.max(0, k - 0.09), push); const d = haul.getTangentAt(Math.max(0, k - 0.09)); push.x -= d.z * side; push.z += d.x * side; push.y = up(push.x, push.z) + 0.05
          p.g.position.lerpVectors(seat, push, off); p.g.position.y += 0.25 * (hop(t, 1.7, 2.2) + hop(t, 6.7, 7.2)); p.g.rotation.set(0.55 * hold(t, 2.4, 2.7, 6.3, 6.5), Math.atan2(d.x, d.z), 0, 'YXZ'); size(p.g, 0.85 * show)
          const sit = 1 - off; p.walk(t * 9 + i, off > 0.9 && go ? 0.7 : 0); p.legL.rotation.x -= 1.3 * sit; p.legR.rotation.x -= 1.3 * sit
          const joy = hold(t, 6.4, 6.6, 6.8, 7) + hold(t, 7.5, 7.7, 9, 9.3); p.armL.rotation.x = p.armR.rotation.x = -1.35 * hold(t, 2.4, 2.7, 6.3, 6.5); p.armL.rotation.z = -2.6 * joy; p.armR.rotation.z = 2.6 * joy
        })
        const point = hold(t, 1.3, 1.6, 6, 6.6); planner.armR.rotation.z = 0.35 + 1.2 * point; planner.armL.rotation.z = -0.9 * hold(t, 6.4, 6.7, 8.5, 9); planner.g.rotation.y = 0.3 + 0.5 * point - 1.1 * hold(t, 7.4, 8, 9.2, 9.8)
        size(orders, pop(part(t, 1.5, 1.9)) * (1 - ramp(t, 4.6, 5)))
      },
      focus: 0.27, look: [KX, 0.9, KZ + 0.3], photo: 4.6,
    })

    // ---------- the railway to Fagernes ----------
    kit.house(root, '#e3b95a', 10.7, 3.1, { w: 0.62, d: 1.5, h: 0.5, turn: Math.PI / 2, roof: '#6a4a40' }); kit.box(root, '#c9c4b4', 1.9, 0.05, 0.34, 10.55, 0, 3.68)
    kit.sign(root, 'FAGERNES', 0.17, 10.7, 0.62, 3.42); for (const [x, c] of [[9.95, '#2f7f9a'], [10.1, '#c9302c']] as const) { const b = bicycle(kit, root, c); b.position.set(x, 0.05, 3.62); b.rotation.y = 1.2; b.userData.live = false }
    const lineB = kit.live(root), bed = line(CYCLE), rails = kit.live(lineB)
    for (let i = 0; i < 40; i++) { const g = kit.group(rails); along(g, bed, (i + 0.5) / 40); g.position.y = 0.03; kit.box(g, '#6b5340', 0.3, 0.025, 0.07); for (const s of [-1, 1]) kit.box(g, '#8b9099', 0.022, 0.03, bed.getLength() / 40 + 0.02, s * 0.085, 0.025, 0) }
    const train = [engine(kit, lineB), coach(kit, lineB), coach(kit, lineB)], GAP = 0.94 / bed.getLength(), funnel = V()
    const king = kit.person(lineB, 10.05, 0.05, 3.72, { coat: '#1d2a4a', trousers: '#1d2a4a', hair: '#6d4630', size: 1.2, turn: 0.4 }); kit.disk(king.head, '#17171c', 0.12, 0.02, 0, 0.12, 0); kit.disk(king.head, '#17171c', 0.075, 0.14, 0, 0.13, 0); kit.rod(king.g, '#c9302c', [-0.07, 0.34, 0.07], [0.08, 0.17, 0.1], 0.02)
    const flags = [9.6, 11.5].map((x) => { const g = kit.live(lineB, x, 0.03, 3.62); kit.flag(g, 0, 0, 0, { h: 0.95 }); return g })
    const guests2 = ['#d8573c', '#3f7fb5', '#e9b23b'].map((coat, i) => { const p = kit.person(lineB, 0, 0, 0, { coat, hat: coat, size: 1.05 }); for (const s of [-1, 1]) kit.rod(p.g, '#e2c08a', [0.12 + s * 0.02, 0.05, -0.1], [0.12 + s * 0.02, 0.82, -0.12], 0.013); kit.box(p.g, '#7a5a3c', 0.16, 0.2, 0.09, 0, 0.17, -0.12); return Object.assign(p, { x: 10.35 + i * 0.42 }) })
    const bikes = ['#c9302c', '#2f7f9a', '#e9b23b'].map((c, i) => bicycle(kit, lineB, c, ['#4f9a63', '#f08a2c', '#8a5a9e'][i])), dates = [say(lineB, '1906', 0.42, 10.7, 1.75, 3.2), say(lineB, '1988', 0.42, 10.7, 1.75, 3.2)]
    act('railway', lineB, {
      seconds: 14,
      cues: [[0.2, () => sound.tune('48:.2 50:.2 52:.2 53:.2 55:.2 57:.2', { bpm: 260, voice: 'wood', vol: 0.12 })], [1.2, () => sound.tune('79:.5 79:1', { bpm: 170, voice: 'organ', vol: 0.09 })], ...Array.from({ length: 11 }, (_, i): [number, () => void] => [1.4 + i * 0.2 * (1 + i * 0.05), () => sound.hiss({ from: 500, to: 250, dur: 0.14, vol: 0.11 })]), [4.6, () => sound.tune('60:.5 64:.5 67:.5 72:1', { bpm: 210, voice: 'brass', vol: 0.09 })], [7.1, () => sound.tune('79:.5 79:1', { bpm: 170, voice: 'organ', vol: 0.09 })], [7.6, () => sound.hiss({ from: 450, to: 220, dur: 1.6, vol: 0.12 })], [9.4, () => sound.glide(330, 180, { dur: 0.7, type: 'triangle', vol: 0.08 })], ...[10.4, 10.9, 11.5].map((s): [number, () => void] => [s, () => sound.tune('88:.2 88:.2', { bpm: 280, voice: 'glass', vol: 0.09 })])],
      play(t) {
        const there = ramp(t, 0.1, 0.8) * (1 - ramp(t, 9.3, 10)); rails.visible = there > 0.01; rails.scale.y = Math.max(0.01, there); rails.position.y = -0.03 * (1 - there)
        const come = 1 - (1 - part(t, 1.2, 4)) ** 2, go = part(t, 7.4, 9.2) ** 2, head = lerp(lerp(1.02, 0.07, come), 1.05, go)
        train.forEach((g, i) => { const k = head + i * GAP; along(g, bed, k, true); g.rotation.y += Math.PI; g.position.y = 0.075; size(g, t > 1.1 && t < 9.3 ? 1 - ramp(k, 0.93, 1) : 0) })
        const steam = (t > 1.3 && t < 4) || (t > 7.4 && t < 8.8); lineB.updateMatrixWorld(); if (steam && Math.floor(t * 7) !== Math.floor((t - 0.05) * 7)) sparks.burst(funnel.copy(spot(train[0], 0.3, 0.6, 0)), { n: 3, colors: ['#ffffff', '#dfe3e6'], up: 0.8, speed: 0.2, gravity: -0.3, size: 0.11, life: 1.1 })
        const pomp = hold(t, 0.9, 1.3, 5.6, 6); size(king.g, 1.2 * pomp); flags.forEach((f) => size(f, pomp)); king.armR.rotation.z = (2.4 + 0.3 * Math.sin(t * 9)) * hold(t, 3, 3.4, 5.2, 5.6)
        guests2.forEach((p, i) => { const out = ramp(t, 4.2 + i * 0.2, 4.8 + i * 0.2), leave = ramp(t, 5.8 + i * 0.15, 7 + i * 0.15); p.g.position.set(p.x - 0.5 * leave, lerp(0.12, 0.05, out) * (1 - leave) + 0.02, lerp(3.98, 3.72, out) + 0.7 * leave * (i === 1 ? 0 : 0)); p.g.rotation.y = lerp(Math.PI, 0.3, ramp(t, 4.9, 5.3)) - 1.8 * ramp(t, 5.7, 6); p.walk(t * 10, leave > 0 && leave < 1 ? 0.6 : 0); size(p.g, 1.05 * part(t, 4.1 + i * 0.2, 4.3 + i * 0.2) * (1 - ramp(t, 6.8 + i * 0.1, 7.2 + i * 0.1))); p.armL.rotation.z = -2.5 * hold(t, 5, 5.2, 5.6, 5.8) })
        bikes.forEach((b, i) => { const k = part(t, 10 + i * 0.5, 12.8 + i * 0.5); along(b, bed, 0.98 - 0.94 * k, true); b.rotation.y += Math.PI; b.position.y = 0.03; b.pedal(t * 10 + i); size(b, k > 0 && k < 1 ? Math.min(1, k * 12, (1 - k) * 12) : 0) })
        size(dates[0], pop(part(t, 1.6, 2)) * (1 - ramp(t, 5.8, 6.2))); size(dates[1], pop(part(t, 7.2, 7.6)) * (1 - ramp(t, 9.2, 9.6)))
      },
      focus: 0.32, look: [10.8, 0.6, 4.4], photo: 5,
    })

    // ---------- small signs of life ----------
    const bus = vehicles.bus(kit, kit.live(root, 0, 0.03, 0), 'innlandet', { len: 0.62, h: 0.2, w: 0.2, y: 0.04 }), trip = line(E16)
    const others = [[kit.car(root, '#e9e6dc', 0, 0.03, 0), trip, 0.022, 0.9, 0.05], [kit.car(root, '#3f6f9a', 0, 0.03, 0), line(ROAD51), 0.03, 0.4, 0.05]] as const; for (const [g] of others) g.scale.setScalar(0.8)
    // Somebody is after trout for the barrel.
    const drift = line([[4.7, 1.75], [5.7, 2.55], [7, 3.2]]), rower = kit.boat(root, 5, 1.5, { len: 0.7, color: '#8a5a36', cabin: '', y: 0.045 }), fisher = kit.person(rower, -0.08, 0.02, 0, { coat: '#4f7a4a', hat: '#c9a03c', size: 0.8, turn: 0.3 }); kit.rod(fisher.armR, '#c9a872', [0.02, -0.13, 0], [0.05, -0.2, 0.7], 0.008)
    const clouds = [[-9, 6.2, -10, 0.8], [6, 6.6, -9, 0.7], [11, 6, 3, 0.55]].map(([x, y, z, s]) => ({ g: kit.cloud(root, x, y, z, s), x }))
    every((t) => {
      const k = (t * 0.018) % 2, u = k > 1 ? 2 - k : k
      along(bus, trip, 0.03 + 0.94 * u, true); if (k > 1) bus.rotation.y += Math.PI
      // The other way, on the right side of the road, and one car up to the mountains.
      for (const [g, c, speed, off, side] of others) { const q = (t * speed + off) % 2, w = q > 1 ? 2 - q : q; along(g, c, 0.04 + 0.92 * w, true); if (q > 1) g.rotation.y += Math.PI; g.translateZ(side) }
      const f = 0.5 + 0.42 * Math.sin(t * 0.07); along(rower, drift, f, true); rower.position.y = 0.045 + 0.008 * Math.sin(t * 1.7); fisher.armR.rotation.x = -1.2 + 0.25 * Math.sin(t * 0.9)
      clouds.forEach(({ g, x }, i) => { g.position.x = x + 1.5 * Math.sin(t * 0.05 + i) })
    })
  },
})
