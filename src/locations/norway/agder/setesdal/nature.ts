// Everything in the valley that is not a story: forest, farms, churches, the road, cabins in the snow and the reindeer.
import { TAU, dice } from '@/engine/ease'
import * as T from 'three'
import type { Kit, P2 } from '@/engine/kit'
import { trail } from '../../more-romsdal/parts'
import { LAKE, R, SURFACE, along, beside, height, lakeWidth, land, onSlope, river, slope, spots } from './land'
import { YAW, type World } from './models'

function reindeer(kit: Kit, p: T.Object3D, x: number, z: number, s = 0.3, turn = 0) {
  const g = kit.group(p, x, height(x, z), z); g.scale.setScalar(s); g.rotation.y = turn
  kit.ball(g, '#a08a72', 0.3, 0, 0.5, 0, 0.17, 0.15); kit.ball(g, '#e8e0d2', 0.13, 0.27, 0.62, 0, 0.17, 0.1); kit.ball(g, '#7d6852', 0.1, 0.42, 0.78, 0, 0.075, 0.07)
  for (const u of [-0.18, 0.18]) for (const v of [-0.08, 0.08]) kit.box(g, '#6b5846', 0.05, 0.42, 0.05, u, 0, v)
  for (const v of [-1, 1]) { kit.rod(g, '#efe6d4', [0.36, 0.84, v * 0.04], [0.24, 1.12, v * 0.16], 0.022); kit.rod(g, '#efe6d4', [0.24, 1.12, v * 0.16], [0.36, 1.32, v * 0.18], 0.02) }
  return g
}
export const LOCK = 17.25
/** Snow lies in the north all year on this map, and gives way to grass further down. */
export const wintry = (z: number, w: number) => z < -11.7 + 2 * (w - 0.5)
export function nature({ kit, root, every }: World) {
  land.build(kit, root, (_, steep, w, x, z) => {
    const m = ((height(x, z) - 0.12) / 2.3) * 1000
    const { u, v } = onSlope(x, z)
    if (u > -0.1 && u < 1.12 && Math.abs(v) < 1.15) return w > 0.5 ? '#ffffff' : '#f3f8fb'
    const high = 1130 + w * 160
    if (wintry(z, w) && steep < 1.9) return w > 0.5 ? '#f7fafc' : '#e9f1f5'
    if (m > high && steep < 1.7) return '#f4f8fa'
    if (steep > (along(x, z).side > 0 && z > -10 ? 2.1 : 1.35)) return w > 0.5 ? '#7f868c' : '#92979a'
    if (m > 880 + w * 120) return w > 0.6 ? '#a39b7d' : w > 0.3 ? '#8f9a72' : '#98968a'
    const { d } = along(x, z)
    if (d < 1.5 && m < 900) return w > 0.62 ? '#a9cf74' : w > 0.3 ? '#93c169' : '#86b75f'
    return w > 0.5 ? '#6b9d57' : '#619350'
  }, 0.17)

  // Points of a line up to the rim, where it ends neatly.
  const inRim = (pts: P2[]) => pts.flatMap(([x, z], i): P2[] => { if (land.out(x, z) < R - 0.08) return [[x, z]]; const n = [pts[i - 1], pts[i + 1]].find((q) => q && land.out(q[0], q[1]) < R - 0.08); if (!n) return []; let k = 0; while (k < 1 && land.out(n[0] + (x - n[0]) * (k + 0.02), n[1] + (z - n[1]) * (k + 0.02)) < R - 0.08) k += 0.02; return [[n[0] + (x - n[0]) * k, n[1] + (z - n[1]) * k]] })
  // The river, the lake, and the fall at its end.
  const water = kit.water('#2f7fa6', '#9ad4e0'), on = height
  trail(kit, root, water, inRim(river.slice(0, LAKE[0] + 1)), 0.24, on, 0.035)
  trail(kit, root, water, inRim([beside(20.35, 0), ...river.slice(21)]), 0.26, on, 0.035)
  kit.path(root, water, Array.from({ length: 40 }, (_, i) => beside(LAKE[0] - 0.05 + (i / 39) * (LAKE[1] + 0.12 - LAKE[0]), 0)), 1.3, { y: SURFACE })

  // The one road. It changes sides at Storstraumen.
  const SIDE = (k: number) => { const lake = Math.min(1, Math.max(0, (k - 14.6) * 2)) * Math.min(1, Math.max(0, (20.6 - k) * 2)), off = 0.3 + lake * (0.42 + (k > LAKE[0] && k < LAKE[1] ? lakeWidth(k) * 0.35 : 0)); return k > LOCK ? off : k > 9.8 ? -off : off }
  const line: P2[] = [], over = LOCK, cross = [-0.55, -0.27, 0.27, 0.55].map((v) => beside(LOCK + 0.09, v)); for (let k = 1.4; k < 23.6; k += 0.4) { if (k > over && !line.includes(cross[0])) line.push(...cross); if (Math.abs(k - over) < 0.42 || Math.abs(k - 9.8) < 0.35) continue; line.push(beside(k, SIDE(k))) }
  const inside = line.filter(([x, z]) => land.out(x, z) < R - 0.25)
  const lift = (x: number, z: number) => Math.max(height(x, z), Math.abs(along(x, z).k - LOCK) < 0.5 && along(x, z).d < 0.5 ? SURFACE + 0.13 : 0)
  const road = new T.CatmullRomCurve3(inside.map(([x, z]) => new T.Vector3(x, 0, z)))
  // The ribbon stops on both sides of the lock: the bridge there opens for the boat.
  const bits = Array.from({ length: 141 }, (_, i): P2 => { const p = road.getPointAt(i / 140); return [p.x, p.z] }), wet = ([x, z]: P2) => { const { d, k } = along(x, z); return Math.abs(k - LOCK) < 0.5 && d < 0.24 }, gap = bits.findIndex(wet), end = bits.length - [...bits].reverse().findIndex(wet)
  for (const half of [bits.slice(0, gap), bits.slice(end)]) trail(kit, root, '#6a6d74', half, 0.13, lift, 0.045)
  const cars = ['#e8402f', '#f4f1ea', '#e9b23b'].map((c) => { const g = kit.car(root, c); g.scale.setScalar(0.4); return g })
  every((t) => cars.forEach((g, i) => { const k = (t * 0.013 + i / 3) % 1, u = i % 2 ? 1 - k : k, p = road.getPointAt(u), d = road.getTangentAt(u), s = i % 2 ? -1 : 1; g.position.set(p.x - d.z * 0.03 * s, lift(p.x, p.z) + 0.055, p.z + d.x * 0.03 * s); g.rotation.y = Math.atan2(-d.z * s, d.x * s); g.visible = k > 0.02 && k < 0.98 }))

  const busy = (x: number, z: number, pad = 0) => Object.values(spots).some((s) => Math.hypot(x - s.x, z - s.z) < s.r + pad)
  // Nothing tall between a story and the visitor.
  const inView = (x: number, z: number) => Object.entries({ ...spots, bleka: { x: river[20][0], z: river[20][1] - 0.15 } }).some(([id, s]) => { const a = ((id === 'rygnestad' ? 16 : YAW) * Math.PI) / 180, u = (x - s.x) * Math.sin(a) + (z - s.z) * Math.cos(a), v = (x - s.x) * Math.cos(a) - (z - s.z) * Math.sin(a); return u > 0 && u < 4.4 && Math.abs(v) < 0.95 + u * 0.12 })
  const nearRoad = Array.from({ length: 160 }, (_, i) => road.getPointAt(i / 159)), free = (x: number, z: number) => land.out(x, z) < R - 0.4 && !busy(x, z, 0.12) && !nearRoad.some((p) => Math.hypot(p.x - x, p.z - z) < 0.2)
  const piste = (x: number, z: number) => { const { u, v } = onSlope(x, z); return u > -0.3 && u < 1.15 && Math.abs(v) < 1.15 }
  const steepness = (x: number, z: number) => Math.hypot(height(x + 0.15, z) - height(x - 0.15, z), height(x, z + 0.15) - height(x, z - 0.15)) / 0.3
  // Farms and villages: [along the river, to the side, colour, size]
  const taken: [number, number, number][] = []
  const home = (k: number, off: number, c: string, s = 1, roof = '#5a4a4a', turn = 0.9) => { const [x, z] = beside(k, off); if (land.out(x, z) < R - 0.4 && !busy(x, z, -0.12) && !inView(x, z) && steepness(x, z) < 0.8 && !nearRoad.some((p) => Math.hypot(p.x - x, p.z - z) < 0.27)) { taken.push([x, z, 0.36]); kit.house(root, c, x, z, { w: 0.24 * s, d: 0.32 * s, h: 0.19 * s, y: height(x, z) - 0.02, roof, turn: turn + dice(k, off) * 0.5 }) } }
  for (const [k, off, c, s] of [[22.75, -0.55, '#f4f1ea', 1.1], [22.75, -1.0, '#b8402f', 1], [22.7, -1.45, '#e8c25a', 1.05], [23.05, -0.75, '#fffdf6', 1], [23.05, -1.25, '#8fa9b8', 1.1], [22.65, -1.95, '#b8402f', 0.9], [21.3, -0.65, '#fffdf6', 1], [21.35, -1.15, '#b8402f', 1], [21.15, 0.6, '#e8c25a', 1], [21.2, 1.05, '#f4f1ea', 1], [18.4, 1.75, '#fffdf6', 1], [18.15, 1.95, '#b8402f', 1.1], [17.95, 1.7, '#f4f1ea', 0.9], [15.9, -1.3, '#b8402f', 1], [14.9, -1.05, '#8f633d', 1], [12.8, 0.7, '#b8402f', 1], [12.5, 0.6, '#8f633d', 0.8], [11.5, -0.65, '#8f633d', 0.9], [11.35, -0.95, '#b8402f', 1.1], [10.6, 0.75, '#fffdf6', 1], [9.6, -0.6, '#b8402f', 1], [8.5, 0.7, '#8f633d', 0.9], [7.2, -0.6, '#8f633d', 0.9], [6.35, -0.6, '#b8402f', 1]] as [number, number, string, number][]) home(k, off, c, s, c === '#8f633d' ? '#7fae5f' : '#5a4a4a')
  for (const [k, off] of [[1.6, 0.7], [1.7, -0.6], [2.0, -0.75], [2.1, 0.62], [2.3, -1.1], [3.5, -0.6], [3.75, -0.7], [3.65, 0.65], [3.4, 0.95], [2.4, 0.95], [3.95, -1.0]]) home(k, off, k * 20 % 2 > 1 ? '#6b4a35' : '#8a3f33', 0.95, '#f4f8fa')
  // Lamps by the houses after dark, and lights along the ski run.
  for (const [k, off] of [[22.8, -0.8], [21.2, -0.9], [18.2, 1.8], [15.9, -0.8], [12.7, 0.75], [11.4, -0.8], [10.4, 0.75], [6.5, -0.55], [3.6, -0.7], [2, -0.65], [2.2, 0.75]]) { const [x, z] = beside(k, off); kit.halo(root, '#ffb85c', 2.3, x, height(x, z) + 0.2, z, { strength: 0.75 }) }
  for (const u of [0.05, 0.3, 0.55, 0.8]) { const [a, b] = slope.foot, [c, d] = slope.top, x = a + (c - a) * u, z = b + (d - b) * u; kit.halo(root, '#cfe4ff', 1.5, x, height(x, z) + 0.35, z, { strength: 0.5 }) }
  // The white churches at Bygland and Valle, and hay on the racks.
  for (const [k, off] of [[18.7, 1.7], [10.35, 0.62]]) { const [x, z] = beside(k, off), g = kit.group(root, x, height(x, z) - 0.01, z); g.rotation.y = 0.9; g.scale.setScalar(0.52); kit.house(g, '#fffdf6', 0, 0, { w: 0.44, d: 0.8, h: 0.42, roof: '#54525c', chimney: false }); kit.box(g, '#fffdf6', 0.26, 0.72, 0.26, 0, 0, 0.5); kit.cone(g, '#54525c', 0.2, 0.55, 0, 0.72, 0.5, 4).rotation.y = TAU / 8 }
  for (const [k, off] of [[12.65, 1.05], [9.2, -0.75], [15.2, -1], [6.9, 0.7], [11.65, -0.85]]) { const [x, z] = beside(k, off); if (busy(x, z, 0.1)) continue; const g = kit.group(root, x, height(x, z), z); g.rotation.y = 0.9; kit.box(g, '#d9c26a', 0.42, 0.13, 0.05, 0, 0.03, 0); kit.box(g, '#c9b05a', 0.38, 0.05, 0.07, 0, 0.13, 0) }
  // Tarns on the heath, and the reindeer in the west that mind their own business.
  for (const [x, z, r] of [[-5.6, -3.4, 0.4], [-5.1, 1.8, 0.34], [4.3, -5.6, 0.36], [4.6, 0.6, 0.42], [-5.4, -7.6, 0.36], [4.9, 6.2, 0.36]]) { const y = Math.max(...[[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].map(([a, b]) => height(x + a * 0.9, z + b * 0.7))); if (steepness(x, z) < 0.45) taken.push([x, z, r * 1.35]) && kit.area(root, water, Array.from({ length: 9 }, (_, i): P2 => { const a = (i / 9) * TAU, q = r * (0.8 + 0.4 * dice(i, x)); return [x + Math.cos(a) * q, z + Math.sin(a) * q * 0.8] }), { y: y - 0.05, h: 0.065 }) }
  for (let i = 0; i < 1500; i++) {
    const x = (dice(i, 21) - 0.5) * 18, z = (dice(i, 22) - 0.5) * 34, { d } = along(x, z), y = height(x, z)
    if (!free(x, z) || taken.some(([a, b, r]) => Math.hypot(a - x, b - z) < r) || inView(x, z) || (z > 3.5 && x > river[17][0] - 0.6 && d < 2.3) || piste(x, z) || d < (dice(i, 23) > 0.85 ? 0.8 : 1.2) || steepness(x, z) > 1.15) continue
    const m = ((y - 0.12) / 2.3) * 1000, cold = wintry(z, 0.5); if (m > (cold ? 1050 : 900)) continue
    if (m > 700 && dice(i, 24) > 0.45) continue
    if (dice(i, 25) > 0.84 && !cold) kit.tree(root, x, z, 0.34 + 0.12 * dice(i, 26), y - 0.02, m > 600 ? '#b3b34e' : '#7fb558')
    else kit.spruce(root, x, z, 0.4 + 0.24 * dice(i, 26), y - 0.03, { snow: cold, color: i % 3 ? '#2f6b4a' : '#3b7a4e' })
  }
  const herd = kit.group(root); for (let i = 0; i < 15; i++) reindeer(kit, herd, -3.5 + 1.3 * (dice(i, 31) - 0.5), -3.6 + 1.5 * (dice(i, 32) - 0.5), 0.34 + 0.08 * dice(i, 33), 2 + 1.4 * dice(i, 34))
}
