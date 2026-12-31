import * as T from 'three'
import { defineScene } from '@/core/types'
import { TAU, dice, lerp, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import { duckAttic, peersMother, puppets } from './ibsen'
import place from './location'
import { bigFire, church, odd } from './town'
import { brevik, cloister, porcelain } from './works'

// North is up. The canal comes in from the west, runs round Klosterøya at Skien, and the river goes south to Porsgrunn and
// the fjord. The towns are drawn larger than the country between them, and Brevik has moved closer.
const R = 12
const CANAL: P2[] = [[-11.35, -3.8], [-10, -3.4], [-7.8, -3.1], [-6, -2.6], [-4.7, -2.3]], NORTH: P2[] = [[-4.6, -2.6], [-3.2, -3.35], [-1.5, -3.5], [0.2, -3.3], [1.5, -2.3]], SOUTH: P2[] = [[-4.6, -1.9], [-3.4, -0.7], [-1.6, -0.25], [0.2, -0.35], [1.6, -1.3]]
const RIVER: P2[] = [[1.3, -2.4], [1.95, -1.2], [2.1, 0.6], [2.35, 2.4], [2.1, 4.2], [1.3, 5.9], [0.8, 7.6], [0.6, 9]]
const FJORD: P2[] = [[-7.5, 11.6], [-6, 9.2], [-3.4, 8.1], [-1.2, 7.4], [0.7, 7], [2.4, 7.5], [4, 8.7], [6.4, 9.2], [8.6, 9.4], [10.5, 9.6], [9, 14], [0, 15], [-6, 14]]
const HILLS = [{ x: -8, z: 1.7, r: 3.1, h: 1.5, seed: 2 }, { x: -6.7, z: 5.9, r: 2.3, h: 0.9, seed: 5 }, { x: 7.6, z: -0.6, r: 3.5, h: 1.7, seed: 3 }, { x: 8.8, z: -5.2, r: 2.6, h: 1.4, seed: 7 }, { x: 7.8, z: 4.6, r: 2.5, h: 1.1, seed: 4 }]
const near = (line: P2[], x: number, z: number) => Math.min(...line.slice(1).map(([c, d], i) => { const [a, b] = line[i], k = Math.min(1, Math.max(0, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))); return Math.hypot(x - lerp(a, c, k), z - lerp(b, d, k)) }))

export default defineScene(place, {
  view: { yaw: 6, pitch: 40, distance: 40, target: [-1.3, 0.4, -0.7], portrait: { yaw: 6, pitch: 46, distance: 43, target: [0, 0.4, 0] } },
  outside: {},
  sky: { day: ['#7db6dc', '#eef3e4'], night: ['#0a1230', '#2f4a72'] },
  air: ['river', 'birds', 'town'],
  nearby: { porcelain: 'glass', cloister: 'factory', venstop: 'hens', fire: 'fire', odd: 'football' },
  build(world) {
    const { kit, root, every } = world, sea = kit.water('#3a87a8', '#93cfdb'), bank = '#d9cf9f'
    kit.island(root, { r: R, top: '#9bc672' })

    // ---------- the ground ----------
    const fields: [number, number, number, number, number, string][] = [[-8.9, -8.2, 1.2, 0.6, 0.2, '#d9c866'], [-5.7, -9.4, 1.4, 0.7, -0.1, '#b5cf6a'], [-3.35, -10.2, 0.75, 0.75, 0.1, '#e0cf72'], [3.6, -10.45, 1.2, 0.65, -0.1, '#c5d46e'], [6.2, -7.65, 0.9, 0.5, 0.2, '#dccb6a'], [5, 1.9, 0.8, 0.7, 0.2, '#c9d572'], [-3.7, 1.45, 0.5, 0.75, -0.1, '#dfcf70'], [-5.4, 3.7, 0.6, 0.6, 0.4, '#b9d06c'], [-10.3, -1.4, 1, 0.8, 0.2, '#c5d46e']]
    for (const [x, z, w, d, a, c] of fields) { const c0 = Math.cos(a), s0 = Math.sin(a); kit.area(root, c, ([[-w, -d], [w, -d], [w, d], [-w, d]] as P2[]).map(([u, v]): P2 => [x + u * c0 - v * s0, z + u * s0 + v * c0]), { h: 0.02, soft: false, rim: R - 0.2 }); for (let i = -2; i < 3; i++) { const u = x - s0 * i * d * 0.36, v = z + c0 * i * d * 0.36; if ([-1, 1].every((q) => Math.hypot(u + q * c0 * w * 0.9, v + q * s0 * w * 0.9) < R - 0.25)) kit.box(root, '#a9b257', w * 1.8, 0.006, 0.03, u, 0.02, v).rotation.y = -a } }
    const hills = HILLS.map(({ x, z, r, h, seed }) => kit.hill(root, x, z, r, h, { seed, rim: R - 0.05, colors: ['#83b45f', '#6fa254', '#62944e'] })), up = (x: number, z: number) => Math.max(0, ...hills.map((f) => f(x, z)))
    const trimmed = (line: P2[]) => line.map(([x, z]): P2 => { const d = Math.hypot(x, z); return d > R - 0.05 ? [(x * (R - 0.05)) / d, (z * (R - 0.05)) / d] : [x, z] })
    for (const [line, w] of [[CANAL, 1], [NORTH, 0.8], [SOUTH, 0.85], [RIVER, 1.25]] as [P2[], number][]) { kit.path(root, bank, trimmed(line), w + 0.24, { y: 0.026 }); kit.path(root, sea, trimmed(line), w, { y: 0.04 }) }
    kit.area(root, bank, FJORD.map(([x, z]): P2 => [x, z - 0.14]), { h: 0.026, rim: R - 0.01 }); kit.area(root, sea, FJORD, { h: 0.042, rim: R })
    // Where the arms of the water meet it is a little wider, with the same sandy edge.
    kit.area(root, bank, [[-5.7, -2.75], [-4.6, -3.34], [-3.6, -3.02], [-3.38, -2.2], [-3.82, -1.4], [-5.05, -1.48]], { h: 0.027 }); kit.disk(root, bank, 0.97, 0.027, 1.35, 0, -1.9)
    kit.area(root, sea, [[-5.6, -2.7], [-4.6, -3.2], [-3.7, -2.9], [-3.5, -2.2], [-3.9, -1.5], [-5, -1.6]], { h: 0.041 }); kit.disk(root, sea, 0.85, 0.041, 1.35, 0, -1.9)
    // Klosterøya, with a proper quay round it.
    kit.area(root, '#b9b2a8', [[-3.45, -2], [-2.6, -2.75], [-1, -2.95], [0.3, -2.7], [0.75, -1.9], [0.2, -1.05], [-1.4, -0.85], [-2.8, -1.1]], { h: 0.075 }); kit.area(root, '#a5c97a', [[-3.2, -2], [-2.5, -2.6], [-1, -2.78], [0.2, -2.55], [0.55, -1.9], [0.1, -1.2], [-1.4, -1.02], [-2.7, -1.25]], { h: 0.085 })

    // ---------- roads, bridges and the railway ----------
    const road = '#e4dcc8', MAIN: P2[] = [[2.72, -5.3], [2.78, -4.8], [3.3, -3.6], [3.5, -1.6], [3.7, 0.8], [3.8, 3], [3.75, 4.9], [4.3, 6.2], [5.1, 6.65], [5.4, 7.1], [5.4, 7.5]], WEST: P2[] = [[-0.1, -4.3], [-0.2, -3], [-0.9, -2.75]], LOW: P2[] = [[3.7, 4.6], [2.1, 4.65], [0.6, 4.95], [-1.6, 5.35], [-3.6, 4.8], [-4.6, 2.6], [-4.4, 0.4], [-3.2, 0.35], [-1.9, 0.35]], FARM: P2[] = [[-1, -4.4], [-3, -4.55], [-5.4, -4.25], [-7.4, -4.05], [-8.4, -4.4], [-9.2, -5.15], [-10.62, -5.5]], LINK: P2[] = [[-0.05, 1.5], [-0.9, 1.4], [-1.6, 1], [-1.88, 0.45]], TOWN: P2[] = [[-1.4, -4.35], [0.6, -4.35], [2.75, -4.6], [3.1, -4.4]]
    for (const [l, w] of [[MAIN, 0.46], [WEST, 0.26], [LOW, 0.28], [FARM, 0.26], [TOWN, 0.32], [LINK, 0.28]] as [P2[], number][]) kit.path(root, road, l, w, { y: 0.034 }); kit.path(root, '#d9cdb4', [[0.75, -4.4], [0.72, -5.2], [0.7, -6.1]], 0.42, { y: 0.036 })
    const bridge = (a: P2, b: P2, w: number, rise: number, color: string, posts: number[] = [], lift = -1) => { const n = 10, dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz), turn = -Math.atan2(dz, dx), at = (k: number): [number, number, number] => [a[0] + dx * k, 0.05 + rise * Math.sin(k * Math.PI), a[1] + dz * k]; for (let i = 0; i < n; i++) { if (lift >= 0 && i >= lift && i < lift + 4) continue; const [x0, y0, z0] = at(i / n), [x1, y1, z1] = at((i + 1) / n), g = kit.group(root, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); g.rotation.order = 'YZX'; g.rotation.set(0, turn, Math.atan2(y1 - y0, len / n)); kit.box(g, '#8d9099', len / n + 0.03, 0.05, w, 0, -0.02, 0); for (const s of [-1, 1]) kit.box(g, color, len / n + 0.03, 0.05, 0.03, 0, 0.05, (s * w) / 2) } for (const k of posts) { const [x, y, z] = at(k); kit.box(root, '#b9b9bd', 0.1, y - 0.04, w * 0.8, x, 0, z).rotation.y = turn }
      // Four of the ten pieces can be two leaves that open for the boat.
      const mid = at((lift + 2) / n), leaves = lift < 0 ? [] : [0, 1].map((s) => { const [x, y, z] = at((lift + 4 * s) / n), long = (len * 2) / n, flat = Math.atan2(mid[1] - y, long), g = kit.live(root, x, y, z); g.rotation.order = 'YZX'; g.rotation.set(0, turn + s * Math.PI, flat); kit.box(g, '#8d9099', long, 0.05, w, long / 2, -0.02, 0); for (const q of [-1, 1]) kit.box(g, color, long, 0.05, 0.03, long / 2, 0.05, (q * w) / 2); return { g, flat } })
      return (boat: T.Vector3) => { const open = ramp(1.3 - Math.hypot(boat.x - mid[0], boat.z - mid[2]), 0, 0.5); leaves.forEach(({ g, flat }) => (g.rotation.z = lerp(flat, 1.35, open))) } }
    bridge([-0.15, -3.95], [-0.45, -2.75], 0.26, 0.14, '#c8553d'); const draw = [bridge([-1.75, -1], [-1.9, 0.45], 0.26, 0.14, '#c8553d', [], 3), bridge([3.05, 4.62], [1.2, 4.72], 0.3, 0.22, '#5b7f9a', [0.4, 0.8], 4)]
    // Menstad bridge, high enough for the ships.
    bridge([3.42, 1.13], [-0.05, 1.5], 0.3, 0.85, '#f2efe8', [0.15, 0.58])

    // ---------- Skien ----------
    church(world, [0.7, -7.1]); peersMother(world, [3.2, -7.2]); bigFire(world, [-1.25, -5.45], 0.08); odd(world, [-4.7, -6.7], 0.1)
    kit.area(root, '#86bd62', [[2.2, -8.3], [4.9, -8.5], [5.2, -6.6], [4.4, -6.2], [2.3, -6.3]], { h: 0.03 })
    const block = (c: string, w: number, h: number, d: number, x: number, z: number, turn = 0) => kit.block(root, c, w, h, d, x, z, { turn, roof: '#5f5a60' })
    block('#b5614a', 1, 0.95, 0.6, 1.75, -5.15); block('#e0cfa8', 0.66, 0.85, 0.6, 0.12, -5.5); block('#c98a6a', 0.75, 1.05, 0.6, 1.8, -6); block('#a9604a', 0.8, 0.8, 0.6, -0.95, -7.2, 0.1); block('#d9b98a', 0.8, 0.9, 0.55, -2.2, -7.5, 0.1); block('#efe3cc', 0.7, 0.7, 0.6, -0.8, -8.5)
    // The cars of the main road come out of a garage here, and drive into the works at Brevik.
    kit.box(root, '#c9b18c', 0.86, 0.4, 0.62, 2.72, 0, -5.33); kit.box(root, '#5f5a60', 0.94, 0.05, 0.7, 2.72, 0.4, -5.33); kit.box(root, '#2b2430', 0.54, 0.3, 0.03, 2.72, 0, -5.015)
    // Snipetorp, the wooden corner that the fire forgot, and the farms and suburbs.
    const walls = ['#c8553d', '#f1e6cc', '#d9a441', '#ffffff', '#8fa58a', '#b8433a', '#7f9ab0'], homes: [number, number, number?][] = [[5.2, -5.1, -0.1], [6.1, -4.7, 0.2], [4.6, -4, 0.4], [5.5, -3.9, 0.1], [5.9, -5.9, 0.3], [4.6, -2.9], [5.3, -2.1, 0.3], [4.4, -0.7, 0.1], [-6.2, -0.9, 0.4], [-5.3, -0.4], [-2.7, 1.1, 0.2], [0.65, 0.5, 0.1], [-5.5, 1.3, 0.5], [2.4, -9.2, 0.2], [0.6, -9.7, -0.2], [-2.05, -8.75, 0.2], [-1.4, -10.4, 0.1], [5.5, -9.6, 0.4], [-7.05, -7.8, 0.2], [-10.25, -4.8, 0.2]]
    // Porsgrunn, on both sides of its river, and Brevik in white.
    homes.push([4.6, 3.4, 0.2], [5.4, 4.2, 0.1], [4.85, 5.2, -0.2], [3.1, 5.6, 0.1], [2.8, 6.6, 0.3], [-3.2, 5.7, 0.2], [-4.3, 5.5, -0.2], [-5.2, 6.2, 0.3], [-4.5, 6.9, 0.1], [-3.2, 6.9, -0.2], [6.9, 7.7, 0.3], [7.75, 7.75, 0], [8.5, 7.1, -0.4], [7.45, 6.7, 0.2], [6.4, 6.5, -0.1])
    homes.forEach(([x, z, turn = 0], i) => kit.house(root, z > 6.3 && x > 6 ? '#ffffff' : walls[(i * 3) % 7], x, z, { w: 0.55, d: 0.7, h: 0.46 + 0.14 * dice(i, 3), turn: turn + (i % 3 === 1 ? Math.PI / 2 : 0), y: Math.max(0, up(x, z) - 0.05), roof: ['#7a4a3e', '#5a4a4a', '#a3583f'][i % 3] }))
    // Østre Porsgrunn church, and the little stone one at Gjerpen.
    const chapel = (x: number, z: number, wall: string, roof: string, tall: number) => { const g = kit.group(root, x, up(x, z), z); kit.box(g, wall, 0.6, 0.55, 0.95); kit.cut(g, roof, [[-0.35, 0], [0.35, 0], [0, 0.38]], 1, 0, 0.55, 0); kit.box(g, wall, 0.34, tall, 0.34, 0, 0, 0.6); const c = kit.cone(g, roof, 0.27, tall * 0.75, 0, tall, 0.6, 4); c.rotation.y = Math.PI / 4; for (const s of [-1, 1]) for (const k of [-0.25, 0.05]) kit.box(g, kit.window, 0.03, 0.26, 0.11, s * 0.3, 0.2, k); kit.box(g, '#5b3a2a', 0.15, 0.27, 0.03, 0, 0, 0.775) }
    chapel(3.1, 3.3, '#f4efe2', '#5f6b78', 0.95); chapel(6.9, -9, '#c9c4ba', '#8a4a38', 0.75)

    // ---------- the first lock, and Ibsen's boat ----------
    const lock = kit.group(root, -3.1, 0, -0.63), gates: { g: T.Group; s: number }[] = []; { const g = lock; g.rotation.y = -0.25; for (const s of [-1, 1]) kit.box(g, '#b9b2a8', 1.2, 0.16, 0.14, 0, 0.02, s * 0.36); for (const u of [-0.5, 0.52]) for (const s of [-1, 1]) { const d = kit.live(g, u, 0.02, s * 0.3); kit.box(d, '#5b3f2c', 0.05, 0.2, 0.32, 0, 0, -s * 0.16); d.rotation.y = s * 0.35; if (u > 0) gates.push({ g: d, s }) } kit.box(g, '#f2efe8', 0.24, 0.24, 0.2, -0.1, 0.16, -0.5); kit.cone(g, '#a3583f', 0.2, 0.14, -0.1, 0.4, -0.5, 4).rotation.y = Math.PI / 4 }
    const ferry = (scale: number) => { const b = kit.live(root), h = kit.boat(b, 0, 0, { color: '#f7f4ec', len: 1.1, cabin: '#f7f4ec' }); kit.box(h, '#c98a4a', 0.8, 0.03, 0.28, -0.08, 0.115, 0); kit.disk(h, '#e2b04a', 0.055, 0.3, -0.12, 0.26, 0); kit.disk(h, '#2b2430', 0.058, 0.07, -0.12, 0.54, 0); kit.flag(h, -0.48, 0.05, 0, { h: 0.4 }).rotation.y = Math.PI; b.scale.setScalar(scale); return b }
    const ibsen = ferry(0.8), way = new T.CatmullRomCurve3(([[-3.13, -0.64], [-2.3, -0.43], [-1.7, -0.29], [-1, -0.22], [0.3, -0.35], [1.4, -1.15], [2, -0.6], [2.1, 0.7], [2.35, 2.4], [2.1, 4.1], [1.3, 5.9], [0.9, 7.6], [0.8, 9]] as P2[]).map(([x, z]) => new T.Vector3(x, 0.04, z)))

    // ---------- Porsgrunn, Klosterøya, Brevik, Venstøp ----------
    porcelain(world, [-1.3, 3.9], 0.05); cloister(world, [-1.35, -1.95]); brevik(world, [4.9, 8], 0, [0.4, 1.72]); duckAttic(world, [-9, -6.3], 0.12); puppets(world, [-7.15, -5.6], 0.05)
    { const y = up(-9.9, -5.4); for (let i = 0; i < 3; i++) kit.box(root, '#8a6a4c', 0.04, 0.24, 0.04, -9.7 + i * 0.35, y, -4.45); kit.box(root, '#8a6a4c', 0.78, 0.03, 0.03, -9.35, y + 0.17, -4.45) }
    for (const [x, z] of [[-1.9, -4.2], [0.2, -4.75], [1.3, -4.75], [2.2, -6.45], [4.15, 2.4], [3.35, 5.1], [-4.35, 4.3], [0.4, -2.3], [-2.9, -1.9], [6.4, 7.5]] as P2[]) kit.lamp(root, x, z, 0, 0.55)

    // ---------- woods ----------
    const spots: [number, number, number][] = [[-9, -6.3, 2], [0.2, 5.3, 1.3], [2.72, -5.33, 0.7], [-7.15, -5.6, 1.4], [-4.7, -7, 2.3], [-1.2, -5.4, 1.4], [-2.2, -7.5, 0.8], [-0.95, -7.2, 0.8], [-0.8, -8.5, 0.7], [0.7, -7.3, 1.5], [3.5, -7, 2.2], [-1.4, 3.2, 2.4], [-1.35, -1.9, 2.1], [4.9, 8, 2.1], [3.1, 3.3, 0.9], [6.9, -8.9, 1], ...homes.map(([x, z]): [number, number, number] => [x, z, 0.65]), ...fields.map(([x, z, w, d]): [number, number, number] => [x, z, (w + d) * 0.55])]
    const busy = (x: number, z: number) => Math.hypot(x, z) > R - 0.5 || spots.some(([a, b, r]) => Math.hypot(x - a, z - b) < r) || near([...CANAL], x, z) < 0.85 || near(NORTH, x, z) < 0.75 || near(SOUTH, x, z) < 0.75 || near(RIVER, x, z) < 1 || [MAIN, WEST, LOW, FARM, TOWN, LINK].some((l) => near(l, x, z) < 0.4) || z > 6.6 + Math.abs(x) * 0.1
    for (const [i, [x, z, r, n]] of ([[-8, 1.7, 2.7, 34], [-6.7, 5.4, 2, 18], [7.6, -0.6, 3, 40], [8.8, -5.2, 2.4, 28], [7.8, 4.4, 2.2, 24], [-9.8, -9, 1.6, 8], [1.7, -10.4, 2.2, 8]] as [number, number, number, number][]).entries()) kit.forest(root, x, z, r, n, { height: up, skip: busy, size: 0.6, seed: i + 3 })
    kit.forest(root, 0, 0, R - 1, 120, { height: up, skip: busy, kind: (p, x, z, h, y) => kit.tree(p, x, z, h, y, ['#7cb356', '#94bf5a', '#6ba44e'][Math.floor(dice(x, z) * 3)]), size: 0.62, seed: 21 })
    for (const [x, z] of [[2.5, -8.1], [5, -6.95], [0.35, -1.45]] as P2[]) kit.tree(root, x, z, 0.62, 0.03)

    // ---------- what moves ----------
    const cars = ['#c8372d', '#e8b84a', '#3f7fae'].map((c) => { const g = kit.car(root, c); g.scale.setScalar(0.6); return g }), lane = new T.CatmullRomCurve3(MAIN.map(([x, z]) => new T.Vector3(x, 0.036, z))), sail = kit.live(root); kit.boat(sail, 0, 0, { color: '#ffffff', len: 0.6, cabin: '' }); kit.rod(sail, '#8a5a36', [0.02, 0, 0], [0.02, 0.85, 0], 0.012); kit.cut(sail, '#fbf6ea', [[-0.26, 0.12], [0, 0.12], [0, 0.82]], 0.012)
    const clouds = [[-7, 5.6, -4.5, 0.9], [6.5, 6.1, -7, 1.1], [9, 5.4, 3, 0.8]].map(([x, y, z, s]) => ({ g: kit.cloud(root, x, y, z, s), x })), gulls = [0, 1, 2].map((i) => kit.gull(root, 0, 0, 0, 0.7 + 0.1 * i)), v = new T.Vector3()
    every((t) => {
      const k = 0.5 - 0.5 * Math.cos((t * TAU) / 90), way2 = Math.sin((t * TAU) / 90) >= 0 ? 0 : Math.PI, d = way.getTangentAt(k); ibsen.position.copy(way.getPointAt(k)); ibsen.position.y += 0.012 * Math.sin(t * 2); ibsen.rotation.y = -Math.atan2(d.z, d.x) + way2; for (const b of draw) b(ibsen.position); { const open = ramp(1.75 - Math.hypot(ibsen.position.x + 3.1, ibsen.position.z + 0.63), 0, 0.5) * ramp(Math.hypot(ibsen.position.x + 3.13, ibsen.position.z + 0.64), 0.005, 0.12); gates.forEach(({ g, s }) => (g.rotation.y = s * lerp(0.35, -1.45, open))) }
      cars.forEach((c, i) => { const q = (t / 26 + i / 3) % 1, out = i % 2 === 0, u = out ? q : 1 - q, w = lane.getTangentAt(u); c.position.copy(lane.getPointAt(u)); c.position.x -= w.z * 0.115 * (out ? 1 : -1); c.position.z += w.x * 0.115 * (out ? 1 : -1); c.rotation.y = -Math.atan2(w.z, w.x) + (out ? 0 : Math.PI) })
      sail.position.set(-3 + 0.9 * Math.cos(t * 0.13), 0.045, 9.9 + 0.35 * Math.sin(t * 0.13)); sail.rotation.y = -t * 0.13 - Math.PI / 2; sail.rotation.x = 0.06 * Math.sin(t)
      clouds.forEach(({ g, x }, i) => (g.position.x = x + 0.6 * Math.sin(t * 0.06 + i * 2))); gulls.forEach((g, i) => { const a = -t * (0.35 + i * 0.05) + i * 2.1; g.position.copy(v.set(1.6 + Math.cos(a) * (1.3 + i * 0.4), 2.7 + i * 0.3 + 0.1 * Math.sin(t + i), 8.6 + Math.sin(a) * 1)); g.rotation.y = -a + Math.PI / 2; g.flap(t * 7 + i) })
    })
  },
})
