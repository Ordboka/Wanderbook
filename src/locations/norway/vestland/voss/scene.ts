import * as T from 'three'
import { defineScene } from '@/core/types'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import { readRelief, type ReliefData } from '@/engine/relief'
import * as vehicles from '@/locations/norway/vehicles'
import { chute, doll, face, falls, limb, ring, sheep, show, trail } from '../parts'
import place from './location'
import { bottle, cabin, church, coach, dinner, egg, partyHouse } from './models'
import data from './relief.json'

type Cue = [number, () => void]
const R = 9.8

export default defineScene(place, {
  // From the south-east, over the lake and the town, up to Hanguren.
  view: { yaw: 16, pitch: 32, distance: 23.5, target: [0.2, 0.9, 1], portrait: { yaw: 10, pitch: 40, distance: 27, target: [0, 0.6, 0.8] } },
  outside: {},
  sky: { day: ['#58a5dc', '#e6f3f3'] },
  air: ['river', 'birds', 'leaves'],
  nearby: { tvinde: 'waterfall', veko: 'parachute', gondola: 'gondola', church: 'bell', loft: 'fiddle', smalahove: 'sheep', rockne: 'football' },
  build({ kit, root, sound, sparks, secret, act, every, locate }) {
    const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z)
    kit.island(root, { r: R, top: kit.water('#2f7f9f', '#8ad0d6'), soil: '#7c5f46' })
    // The real ground, squeezed a little between the town and the waterfall. The town gets a level floor, and the hills in front of it duck.
    const look = { perKm: 1.1, rise: 2.7, rim: R - 0.05, center: [60.652, 6.43] as [number, number], soft: 2, bank: 0.12 }, raw = readRelief(data as ReliefData, look)
    const LEDGE = [2.75, -5.7] as const, PEAK = [-2.1, -0.75] as const, LAWNS = [[2.75, -5.2, 1.1, 0.42], [2.9, 4.65, 1.15, 0.3], [0.2, 4.68, 0.9, 0.3], [-2.85, 2.65, 0.85, 0.4], [1.45, 0.5, 0.35, 0.44], [2.12, 0.6, 0.25, 0.44], [4.72, 2.75, 0.5, 0.36]] as const
    // Rivers, rails and roads: soft lines that know how high they lie. The ground gives way to them, so nothing climbs a bump or dives into one.
    const lane = (points: P2[], wide: number, soft: number, level: (v: T.Vector3, k: number) => number, calm = 0) => {
      const curve = new T.CatmullRomCurve3(points.map(([a, b]) => V(a, 0, b))), spots = curve.getSpacedPoints(260)
      let ys = spots.map((v, i) => level(v, i / 260)); for (let n = 0; n < calm; n++) ys = ys.map((y, i) => (i && i < 260 ? (ys[i - 1] + 2 * y + ys[i + 1]) / 4 : y)); spots.forEach((v, i) => (v.y = ys[i]))
      const near = (x: number, z: number) => { let d = 1e9, y = 0; for (const v of spots) { const e = (v.x - x) ** 2 + (v.z - z) ** 2; if (e < d) { d = e; y = v.y } } return { d: Math.sqrt(d), y } }
      return { points, curve, spots, wide, soft, near, y: (x: number, z: number) => near(x, z).y, long: curve.getLength() }
    }
    const fall = (k: number) => 0.34 - 0.2 * k - 0.16 * ramp(k, 0.88, 1)
    const STRANDA = lane([[2.35, -5.35], [2.15, -4.6], [2.08, -3.8], [2.05, -2.9], [2.3, -1.4], [3.3, -0.2], [3.9, 1.1], [3.6, 2.4], [2.95, 3.12], [2.2, 3.4], [1.3, 3.52], [0.3, 3.45], [-0.7, 3.35]], 0.15, 1, (_v, k) => fall(k))
    const RAUNDAL = lane([[9.3, 1.3], [7.6, 1.25], [6.2, 1.05], [5, 1.2], [3.9, 1.15]], 0.12, 1.3, (_v, k) => lerp(0.3, STRANDA.y(3.9, 1.15), k))
    const rough = (y: number, x: number, z: number) => {
      let v = lerp(0.28, y, ramp(Math.hypot((x - 0.55) / 1.75, z - 2.5), 1.35, 2.3))
      v = lerp(v, Math.min(v, 0.3 + 0.28 * (v - 0.3)), ramp(z, 3.6, 5.4))
      for (const r of [STRANDA, RAUNDAL]) { const { d, y: w } = r.near(x, z); v = lerp(w + 0.12, v, ramp(d, r.wide + 0.1, r.wide + r.soft)) }
      for (const [a, b, r, h] of LAWNS) v = lerp(h, v, ramp(Math.hypot(x - a, z - b), r, r + 0.55))
      // The mountain that the waterfall comes down from. The main road gets past it on the east side.
      const back = LEDGE[1] - 0.22 - z, off = x - LEDGE[0], wall = Math.min(1, back / 1.15) * 2.15 * (off > 0 ? 1 - ramp(off, 1, 1.6) : 1 - ramp(-off, 1.2, 2.9)); if (back > 0) v = Math.max(v, 0.4 + wall + (off < -1 ? 0.12 : 0))
      v = Math.max(v, 2.35 * (1 - ramp(Math.hypot((x - PEAK[0]) / 1.2, z - PEAK[1]), 0.6, 1.75))) // Hangurstoppen, clear of the ridge behind it
      // A shelf along the lake for the road and the railway to the west, as there really is.
      if (x < -1.6) { const side = Math.max(0, Math.abs(z - 1.95 - 0.07 * (-2 - x)) - 0.7); v = Math.min(v, lerp(9, 0.42 + 1.3 * side, ramp(-x, 1.6, 2.4)) + 9 * ramp(-x, 7.2, 8.6)) }
      const m = raw.metres(x, z); return x < 0.2 ? lerp(-0.25, v, ramp(m, 48.5, 57)) : v
    }
    const first = readRelief(data as ReliefData, { ...look, shape: rough }), lie = (v: T.Vector3) => Math.max(0.12, first.height(v.x, v.z))
    const RAIL = lane([[-9.3, 1.95], [-7.5, 1.8], [-6, 1.65], [-4.5, 1.5], [-3.2, 1.45], [-2.2, 1.45], [-1.2, 1.42], [0, 1.4], [1.4, 1.2], [2.6, 1], [3.7, 0.72], [4.9, 0.4], [6.2, 0.22], [7.6, 0.28], [9.3, 0.15]], 0.24, 0.45, lie, 160)
    const ROAD = lane([[-9.3, 2.7], [-7.5, 2.45], [-6, 2.2], [-4.6, 2.02], [-3.4, 1.93], [-2.6, 1.92], [-2, 2.05], [-1.55, 2.21], [-1.1, 2.23], [-0.4, 2.16], [0.4, 1.95], [1.8, 1.65], [2.5, 1.42], [2.74, 0.95], [2.76, 0.25], [2.86, -0.4], [3.28, -0.95], [3.52, -1.7], [3.5, -2.8], [3.66, -3.8], [4.2, -4.55], [4.55, -5.5], [4.45, -6.8], [4.25, -8.1], [4.3, -9.3]], 0.24, 0.4, lie, 160)
    ROAD.spots.forEach((v) => { const r = RAIL.near(v.x, v.z); if (v.x > 1.5) v.y = lerp(r.y, v.y, ramp(r.d, 0.15, 0.8)) }) // a level crossing is level
    const LANE = lane([[1.8, 1.65], [1.86, 2.5], [1.8, 3.2], [1.72, 3.9], [1.62, 4.6], [1.68, 5.4], [1.55, 6.4], [1.35, 7.6], [1.4, 9.3]], 0.2, 0.4, lie, 60)
    LANE.spots.forEach((v) => { const r = ROAD.near(v.x, v.z); v.y = lerp(r.y, v.y, ramp(r.d, 0.1, 0.7)) })
    const BROOK = lane([[1.05, -3.65], [1.5, -3.45], [2.05, -3.05]], 0.06, 0.3, (v, k) => lerp(lie(v), STRANDA.y(2.05, -3.05), ramp(k, 0, 0.7)))
    const dry = [RAIL, ROAD, LANE], wet = [RAUNDAL, BROOK, STRANDA]
    const land = readRelief(data as ReliefData, { ...look, shape: (y, x, z) => {
      let v = rough(y, x, z)
      for (const { l, d, y: h } of dry.map((l) => ({ l, ...l.near(x, z) })).sort((a, b) => b.d - a.d)) if (v > 0 || d < l.wide) v = lerp(h, v, ramp(d, l.wide, l.wide + l.soft))
      v = lerp(fall(0), v, ramp(Math.hypot(x - 2.75, (z + 5.35) * 3), 1, 1.3)) // the pool under the waterfall
      for (const l of wet) { const { d, y: h } = l.near(x, z); v = Math.min(v, lerp(h, v, ramp(d, l.wide + 0.02, l.wide + 0.16))) }
      return v
    } })
    const { height } = land
    land.build(kit, root, (m, steep, w, x, z) => {
      if (m > 1120 + 260 * w && steep < 2) return '#f5f9fb'
      if (steep > 1.9 && m > 90) return w > 0.5 ? '#7b828a' : '#8d9290'
      if (m > 900 + 130 * w) return w > 0.45 ? '#93978d' : '#8b9a72'
      if (m > 600 + 90 * w) return w > 0.5 ? '#8b9f68' : '#7f9d62'
      const field = Math.hypot(x - 1, z - 2.4) < 3.6 || m < 120
      return field ? (w > 0.5 ? '#90c46b' : '#86ba62') : w > 0.5 ? '#6da858' : '#649f52'
    }, 0.15)
    locate(land.locate)
    const foot = (x: number, z: number, up = 0) => V(x, Math.max(0, height(x, z)) + up, z)
    
    // ---------- rivers, rails and roads ----------
    const blue = kit.water('#2f7f9f', '#8ad0d6'); trail(kit, root, blue, RAUNDAL.points, 0.26, RAUNDAL.y, 0.03); trail(kit, root, blue, BROOK.points, 0.12, BROOK.y, 0.028); trail(kit, root, blue, STRANDA.points, 0.32, STRANDA.y, 0.032)
    trail(kit, root, '#5c606a', LANE.points, 0.2, LANE.y, 0.043); trail(kit, root, '#5c606a', ROAD.points, 0.25, ROAD.y, 0.047); trail(kit, root, '#8f8a80', RAIL.points, 0.2, RAIL.y, 0.053)
    for (const s of [-0.045, 0.045]) trail(kit, root, '#4c4f58', RAIL.curve.getSpacedPoints(150).map((v, i, a): P2 => { const d = a[Math.min(150, i + 1)].clone().sub(a[Math.max(0, i - 1)]).normalize(); return [v.x - d.z * s, v.z + d.x * s] }), 0.018, RAIL.y, 0.066)
    // A bridge wherever one of them meets the river.
    for (const [l, wide, side] of [[RAIL, 0.26, '#6f7a80'], [ROAD, 0.31, '#f4f1ea'], [LANE, 0.26, '#f4f1ea']] as const) {
      let i = 0, best = 9; l.spots.forEach((v, k) => { const { d } = STRANDA.near(v.x, v.z); if (d < best) { best = d; i = k } })
      const v = l.spots[i], d = l.spots[i + 3].clone().sub(l.spots[i - 3]), g = kit.group(root, v.x, v.y, v.z); g.rotation.set(0, Math.atan2(-d.z, d.x), Math.atan2(d.y, Math.hypot(d.x, d.z)), 'YXZ')
      kit.box(g, '#c9c5ba', 0.72, 0.07, wide, 0, -0.035, 0); for (const s of [-1, 1]) { kit.box(g, side, 0.74, 0.025, 0.02, 0, 0.13, (s * wide) / 2); for (const x of [-0.35, -0.12, 0.12, 0.35]) kit.box(g, side, 0.025, 0.13, 0.02, x, 0, (s * wide) / 2); kit.box(g, '#a9a59b', 0.08, 0.3, wide * 0.94, s * 0.3, -0.33, 0) }
    }

    // ---------- houses, farms and forest ----------
    const taken: [x: number, z: number, r: number][] = [[0.2, 2.75, 1.1], [-1.15, 1.85, 0.75], [-2.85, 2.65, 0.95], [2.9, 4.65, 1.25], [0.2, 4.68, 1.05], [2.6, 1.97, 0.45], [2.45, 2.85, 0.5], [3.2, 1.6, 0.3], [-1.15, 2.7, 0.4], [4.4, 2.1, 0.6], [4.75, 2.95, 0.6], [2.7, 6.1, 0.75], [LEDGE[0], LEDGE[1] + 0.7, 1.5], [PEAK[0], PEAK[1], 1.1], [1.45, 0.5, 0.5], [0.55, 5.95, 0.6], [4.75, 3.65, 0.5], [4.2, 3, 0.35], [1.3, -5.95, 0.2], [1.45, -6.65, 0.2], [1.5, -7.3, 0.2], [4.05, -6.25, 0.25], [3.85, -7, 0.2], [-4.2, 2.75, 0.55], [-1.4, 1, 0.3], [-1.62, 0.35, 0.4], [-1.85, -0.2, 0.4], [-3.15, 1.1, 0.3]]
    const views: typeof taken = [[0.3, 6, 1.1], [0.5, 7, 0.9], [2.9, -3.7, 0.9], [2.6, -2.7, 0.6], [4.7, 3.7, 0.7], [3.3, 6.4, 1]] // nobody builds a house in front of a show
    const clear = (x: number, z: number, r: number) => [...dry, ...wet].every((l) => l.near(x, z).d > r + (dry.includes(l) ? 0.15 : 0.2)), free = (x: number, z: number, r: number) => Math.hypot(x, z) < R - 0.8 && taken.every(([a, b, c]) => Math.hypot(x - a, z - b) > c + r) && clear(x, z, r)
    const paint = ['#f4efe2', '#c8553d', '#f4efe2', '#e6c36a', '#e9e4d8', '#8fb0c4', '#d9b05a'], roofs = ['#5a4f4c', '#6a5550', '#8a4c3a', '#5f6b78', '#4d555f']
    const footing = (x: number, z: number, w: number, d: number, turn: number) => { const y = Math.max(...[[0, 0], [w, d], [-w, d], [w, -d], [-w, -d]].map(([a, b]) => height(x + (a * Math.cos(turn) + b * Math.sin(turn)) / 2, z + (b * Math.cos(turn) - a * Math.sin(turn)) / 2))); kit.box(root, '#99958a', w + 0.03, 0.44, d + 0.03, x, y - 0.42, z).rotation.y = turn; return y + 0.01 }
    const homes = (x: number, z: number, r: number, n: number, w = 0.3) => { for (let i = 0, built = 0; i < 160 && built < n; i++) { const a = i * 2.4, d = r * Math.sqrt(i / 160), u = x + Math.cos(a) * d, v = z + Math.sin(a) * d, own = w * 1.05; if (!land.level(u, v, w * 0.6, 0.15) || !free(u, v, own) || views.some(([a, b, c]) => Math.hypot(u - a, v - b) < c + own)) continue; const turn = 0.5 * (dice(i, n) - 0.5) + (dice(i, x) > 0.5 ? Math.PI / 2 : 0); kit.house(root, paint[(i + built) % 7], u, v, { w, d: w * 1.2, h: w * (dice(i, 3) > 0.6 ? 1.15 : 0.85), floors: dice(i, 3) > 0.6 ? 2 : 1, y: footing(u, v, w, w * 1.2, turn), turn, chimney: false, roof: roofs[Math.floor(dice(i, z) * 5)] }); taken.push([u, v, own]); built++ } }
    // The centre was built again after the war: plain blocks of two and three floors.
    for (const [x, z, w, h, d, c, t] of [[0.0, 1.01, 0.55, 0.5, 0.34, '#e8dcc2', 0.06], [0.75, 0.9, 0.5, 0.62, 0.34, '#d9c3a0', 0.14], [1.5, 2.72, 0.34, 0.5, 0.34, '#f0ead8', 0], [2.12, 0.6, 0.4, 0.44, 0.3, '#c9d3d0', 0.1], [-0.62, 1.03, 0.34, 0.42, 0.3, '#cf8a6a', 0]] as const) { kit.block(root, c, w, h, d, x, z, { y: footing(x, z, w, d, t), turn: t }); taken.push([x, z, w * 0.7]) }
    homes(1.8, 1.6, 2.4, 16); homes(3, 3, 1.6, 6); homes(4.6, 3.2, 2, 8); homes(-1.6, 2.6, 2.6, 6); homes(-5.3, 2.2, 1.8, 4); homes(4.9, -0.4, 2, 6); homes(2.4, -2.5, 1.7, 5); homes(3.5, -4, 1.4, 3); homes(1.2, 5.6, 2.2, 6); homes(-3, 5, 2.2, 4); homes(6.8, 2.5, 1.7, 4)
    const wood = (x: number, z: number, r: number, n: number, kind: (p: T.Object3D, x: number, z: number, h: number, y: number) => unknown = kit.spruce, size = 0.42) => kit.forest(root, x, z, r, n, { height, size, kind, seed: Math.round(x * 10 + z), skip: (u, v) => { const h = height(u, v); return h < 0.14 || raw.metres(u, v) > 720 || !land.level(u, v, 0.1, 0.24) || !free(u, v, 0.16) } })
    for (const [x, z, r, n] of [[-5, 0.6, 2.6, 60], [-6, 6, 2.6, 60], [-2.6, 6.8, 2.5, 60], [5.2, 6.2, 2.7, 60], [6.6, -1.5, 2.5, 50], [5.4, -5, 2.6, 50], [0.6, -4, 2.2, 36], [0.4, -0.2, 1.6, 30], [1.4, 7.4, 2, 36], [7.6, 3.6, 1.8, 26]]) wood(x, z, r, n)
    for (const [x, z, r, n] of [[1, 3.2, 3.2, 26], [3.4, -2, 2.6, 24], [-3.5, 3.4, 2.4, 18], [3, 5.4, 2.6, 18]]) wood(x, z, r, n, (p, a, b, h, y) => kit.tree(p, a, b, h, y), 0.4)
    for (let i = 0; i < 9; i++) { const x = 5.6 + 1.6 * dice(i, 1), z = 0.9 + 2.2 * dice(i, 2); if (land.level(x, z, 0.15, 0.2) && free(x, z, 0.2)) { const s = sheep(kit, root); s.position.copy(foot(x, z)); s.rotation.y = i; s.scale.setScalar(0.62); s.userData.live = false; s.head.userData.live = false } }

    // ---------- the gondola and the railway station ----------
    const LOW = V(-1.2, height(-1.2, 1.8) + 0.95, 1.75), TOP = foot(PEAK[0], PEAK[1], 0.7), base = kit.live(root), PYLON = [0.27, 0.55, 0.82], SIZE = 1.2, WHEEL = 0.21, cab: ReturnType<typeof cabin>[] = []
    // One rope that goes round and round: up on the right, round a wheel, down on the left, round a wheel.
    const run = V(TOP.x - LOW.x, 0, TOP.z - LOW.z), LONG = run.length(), aim = run.normalize(), across = V(-aim.z, 0, aim.x), TILT = Math.atan2(-across.z, across.x), HALF = Math.PI * WHEEL, ROUND = 2 * (LONG + HALF), GAP = ROUND / 8
    const ropeAt = (k: number, side: number, out = V(0, 0, 0)) => { out.lerpVectors(LOW, TOP, k); out.y += 0.42 * Math.sin(k * Math.PI); return out.addScaledVector(across, side * WHEEL) }
    const loop = (far: number, out = V(0, 0, 0)) => {
      const s = ((far % ROUND) + ROUND) % ROUND, turn = (at: T.Vector3, a: number, way: number) => out.copy(at).addScaledVector(across, way * WHEEL * Math.cos(a)).addScaledVector(aim, way * WHEEL * Math.sin(a))
      return s < LONG ? ropeAt(s / LONG, 1, out) : s < LONG + HALF ? turn(TOP, (s - LONG) / WHEEL, 1) : s < 2 * LONG + HALF ? ropeAt(1 - (s - LONG - HALF) / LONG, -1, out) : turn(LOW, (s - 2 * LONG - HALF) / WHEEL, -1)
    }
    { // the station: the platform, a hall, and the gondola on its roof
      const y = height(-1.15, 1.85), g = kit.group(base, -1.15, y, 1.9), glass = (p: T.Object3D, w: number, d: number, x: number, z: number) => { kit.box(p, kit.windowOff, w, 0.13, d, x, 0, z); kit.box(p, '#e8e2d2', w + 0.01, 0.02, d + 0.01, x, 0.13, z) }
      kit.box(g, '#d5d1c6', 1.7, 0.1, 0.17, 0.1, -0.01, -0.27); kit.box(g, '#e8e2d2', 0.9, 0.38, 0.28, 0, 0, 0); kit.box(g, '#3f5261', 0.92, 0.16, 0.3, 0, 0.12, 0); kit.box(g, '#8d6a48', 1.0, 0.05, 0.4, 0, 0.36, 0)
      for (let i = 0; i < 6; i++) kit.box(g, '#b5b1a6', 0.075, 0.068 * (i + 1), 0.15, 0.87 - i * 0.07, 0, -0.05)
      const hall = kit.group(base, LOW.x, y + 0.4, LOW.z); hall.rotation.y = TILT; kit.box(hall, '#8d6a48', 0.92, 0.04, 0.72, 0, 0, 0.06); const deck = kit.group(hall, 0, 0.04, 0); glass(deck, 0.02, 0.64, -0.44, 0.06); glass(deck, 0.86, 0.02, 0, 0.4)
      const roofed = (p: T.Object3D, up: number) => { for (const x of [-0.42, 0.42]) for (const z of [-0.26, 0.38]) kit.rod(p, '#5b626d', [x, 0, z], [x, up, z], 0.018); kit.box(p, '#8d6a48', 1.0, 0.05, 0.8, 0, up, 0.06) }, wheel = (at: T.Vector3) => { kit.disk(base, '#4b525e', WHEEL, 0.03, at.x, at.y - 0.015, at.z); kit.rod(base, '#5b626d', [at.x, at.y, at.z], [at.x, at.y + 0.1, at.z], 0.03) }
      roofed(deck, LOW.y - y - 0.36); wheel(LOW); wheel(TOP)
      kit.sign(g, 'VOSS', 0.13, 0.25, 0.25, 0.155, { bg: '#1f3c66', ink: '#ffffff', font: '700 84px Helvetica, Arial, sans-serif' })
      // At the top: the same hall the other way round, a terrace to jump from, and the restaurant behind it.
      const t = kit.group(base, TOP.x, TOP.y - 0.75, TOP.z); t.rotation.y = TILT; kit.box(t, '#8f979b', 1.5, 0.8, 0.86, 0.26, -0.6, 0); const top = kit.group(t, 0, 0.2, 0); top.rotation.y = Math.PI; roofed(top, 0.63)
      kit.box(t, '#8f979b', 1.3, 0.8, 0.5, 0, -0.6, -0.66); kit.box(t, '#7c5a3e', 1.2, 0.34, 0.42, 0, 0.2, -0.68); kit.box(t, kit.window, 1.22, 0.17, 0.44, 0, 0.28, -0.68); kit.box(t, '#59463a', 1.36, 0.05, 0.58, 0, 0.54, -0.68)
      for (const k of PYLON) { const p = ropeAt(k, 0), low = height(p.x, p.z) - 0.1; kit.rod(base, '#8d949c', [p.x, low, p.z], [p.x, p.y, p.z], 0.03); kit.box(base, '#8d949c', 0.52, 0.03, 0.05, p.x, p.y + 0.005, p.z).rotation.y = TILT }
      kit.tube(base, '#3c424c', Array.from({ length: 65 }, (_, i) => loop((i / 64) * ROUND).toArray()), 0.008)
      for (let i = 0; i < 8; i++) { const c = cabin(kit, base, i % 2 ? '#d8372f' : '#f2c230'); c.rotation.y = TILT; c.scale.setScalar(SIZE); cab.push(c) }
    }
    let ride = 0, from = 0, last = 0
    const spin = (far = ride) => cab.forEach((c, i) => loop(far + i * GAP, c.position))
    const pals = kit.live(base), rider = doll(kit, pals, '#e2453a', { helmet: '#ffd24a' }), walker = doll(kit, pals, '#2f8fd0', { hat: '#ffffff' }), wing = chute(kit, pals, ['#ff5a4e', '#ffc93c', '#ffffff'], '#e2453a', '#ffd24a'), eye = kit.live(pals)
    const FLOOR = LOW.y - 0.51, WALK = new T.CatmullRomCurve3([foot(0.05, 1.84), V(-0.24, FLOOR - 0.34, 1.85), V(-0.62, FLOOR, 1.85), V(-0.8, FLOOR, 1.8), ropeAt(0, 1).setY(FLOOR + 0.05)]), deckTop = TOP.clone().addScaledVector(across, 0.78).addScaledVector(aim, -0.12).setY(TOP.y - 0.55), LAND = foot(1.45, 0.55)
    act('gondola', base, {
      seconds: 10.5,
      cues: [[0.2, () => sound.tune('67:.5 72:.5', { bpm: 220, voice: 'bell', vol: 0.1 })], [1.7, () => sound.glide(120, 210, { dur: 1.2, vol: 0.05, type: 'sawtooth' })], [4.6, () => sound.tune('72:.5 76:.5 79:1', { bpm: 240, voice: 'glass', vol: 0.1 })], [5.7, () => sound.hiss({ from: 500, to: 1500, dur: 1.2, vol: 0.15 })], [9, () => sound.tune('60:.5 64:.5 67:.5 72:1', { bpm: 260, voice: 'wood', vol: 0.14 })]],
      play(t, dt) {
        // Straight off the train and up. One of them has another way down.
        if (dt && t > 0) { if (t < last || !last) from = ride; last = t } else if (t <= 0) last = 0
        const start = last ? from : ride, board = Math.ceil(start / GAP - 1e-6), far = t > 0 ? lerp(start, board * GAP, ramp(t, 0, 1.3)) + LONG * ramp(t, 1.8, 4.5) + 0.15 * Math.max(0, t - 5) : ride, mine = (((-board % 8) + 8) % 8)
        if (dt && t > 0) ride = far
        spin(far); pals.visible = t > 0
        const at = cab[mine].position, inside = t > 1.7 && t < 4.6
        for (const [i, d] of [rider, walker].entries()) {
          const out = ramp(t, 4.6 + i * 0.25, 5.25 + i * 0.25), walk = part(t, 0.1 + i * 0.25, 1.35 + i * 0.25), seat = across.x * (i ? 0.055 : -0.055); d.visible = !(i === 0 && t > 5.6)
          if (t < 1.7) { WALK.getPointAt(walk, d.position); d.position.x += seat * ramp(walk, 0.7, 1); const w = WALK.getTangentAt(walk); face(d, w.x, w.z); d.position.y += walk > 0 && walk < 1 ? 0.015 * Math.abs(Math.sin(t * 14)) : 0 }
          else { d.position.copy(at).add(V(seat, -0.46, 0)); if (!inside) d.position.lerpVectors(cab[mine].position, deckTop, out).setY(lerp(at.y - 0.46, deckTop.y, out)).addScaledVector(aim, i * 0.16 * out).addScaledVector(across, i * -0.2 * out); d.rotation.y = 0.35 + 1.2 * hold(t, 4.5, 4.7, 5.1, 5.4) }
          d.scale.setScalar(lerp(0.62, 0.52, ramp(t, 1.1, 1.6) * (1 - ramp(t, 4.7, 5.2))) * Math.max(0.01, Math.min(1, t * 6) * (1 - ramp(t, 10, 10.4))))
        }
        const fly = part(t, 5.6, 9), a = 0.4 + fly * 5.4, swing = Math.sin(Math.PI * part(fly, 0, 0.85)) ** 2; show(wing, t > 5.6 ? 1 - ramp(t, 10, 10.4) : 0, 0.7)
        wing.position.lerpVectors(deckTop, LAND, fly ** 0.85); wing.position.x += Math.sin(a) * 0.7 * swing; wing.position.z += 1.1 * swing; wing.position.y += 0.75 * hop(fly, 0, 0.8); wing.rotation.set(0.12 * (1 - fly), 0.6 + 0.8 * Math.cos(a) * (1 - fly), -0.35 * Math.cos(a) * swing)
        wing.top.rotation.x = -1.4 * ramp(t, 9, 9.5); show(wing.top, 1 - 0.99 * ramp(t, 9.3, 9.7))
        walker.position.y += t > 5.8 && t < 7.5 ? 0.06 * Math.abs(Math.sin(t * 9)) : 0
        eye.position.copy(LOW).lerp(at, ramp(t, 1.5, 1.8)); if (t > 4.6) eye.position.lerpVectors(at, deckTop, ramp(t, 4.6, 5.3)); if (t > 5.6) eye.position.copy(wing.position); eye.position.y += 0.1
      },
      idle(_t, dt) { ride += dt * 0.15; spin() },
      focus: 0.27, look: eye, photo: 6.6, walk: [[0, -40, 34], [4.4, -24, 28], [9, 0, 38]],
    })

    // ---------- the train ----------
    const train = [0, 1, 2].map((i) => { return vehicles.railcar(kit, kit.live(root), 'vy', { len: 0.64, h: 0.2, w: 0.17, nose: ([1, 0, -1] as const)[i] }) })
    const long = RAIL.long, onRail = (c: T.Object3D, s: number) => { const at = (o: number) => { const v = RAIL.curve.getPointAt(Math.min(1, Math.max(0, (s + o) / long))); return v.setY(RAIL.y(v.x, v.z)) }, a = at(0.21), b = at(-0.21); c.position.lerpVectors(a, b, 0.5); c.position.y += 0.073; c.rotation.set(0, Math.atan2(b.z - a.z, a.x - b.x), Math.atan2(a.y - b.y, Math.hypot(a.x - b.x, a.z - b.z)), 'YXZ'); c.visible = s > 0.35 && s < long - 0.35 }
    const where = (l: typeof RAIL, x: number, z: number) => { let best = 0, d = 9; for (let i = 0; i <= 400; i++) { const v = l.curve.getPointAt(i / 400), e = Math.hypot(v.x - x, v.z - z); if (e < d) { d = e; best = i / 400 } } return best }, STOP = where(RAIL, -1.1, 1.42) * long + 0.66, CROSSING = where(ROAD, 2.74, 1)
    const cars = ['#f4f1ea', '#3f7fb8', '#e9b23b', '#5a8a5c'].map((c) => { const m = kit.car(root, c); m.scale.setScalar(0.46); return m })
    // Kayaks on the river, and a boat on the lake.
    const kayaks = ['#ff6a3d', '#ffd24a'].map((c) => { const g = kit.live(root); kit.ball(g, c, 0.26, 0, 0.03, 0, 0.045, 0.06); kit.box(g, '#2f3b4c', 0.06, 0.13, 0.08, -0.02, 0.05, 0); kit.ball(g, '#ffffff', 0.05, -0.02, 0.23, 0); const p = kit.live(g, 0.03, 0.15, 0); kit.rod(p, '#22242e', [0, 0, -0.2], [0, 0, 0.2], 0.008); for (const s of [-1, 1]) kit.box(p, '#ffffff', 0.05, 0.015, 0.08, 0, 0, s * 0.21); return Object.assign(g, { p }) })
    const rowing = kit.boat(root, -2.4, 4.1, { color: '#c8553d', len: 0.5, cabin: '' }), oars = [-1, 1].map((s) => { const o = kit.live(rowing, 0.03, 0.07, s * 0.07); kit.rod(o, '#d9b98a', [0, 0.02, 0], [0, -0.05, s * 0.2], 0.008); return o }), glider = chute(kit, root, ['#7b5bd6', '#ffffff'], '#33405a', '#ffffff'); kit.box(rowing, '#e8c98a', 0.05, 0.16, 0.05, 0, 0.05, 0); kit.ball(rowing, '#f0c09a', 0.045, 0, 0.25, 0); glider.scale.setScalar(0.62)
    every((t) => {
      const LAP = 34, u = t % LAP, s = u < 13 ? STOP * (1 - (1 - u / 13) ** 1.7) : u < 18 ? STOP : STOP + (long - STOP) * ((u - 18) / 16) ** 1.7
      train.forEach((c, i) => onRail(c, s - i * 0.67))
      // Twice as long as the train's round, so that nobody is on the level crossing when the train is.
      cars.forEach((c, i) => { const way = i % 2 ? 1 : -1, pass = (way > 0 ? CROSSING : 1 - CROSSING), k = (((t - [5, 11, 39, 45][i]) / (2 * LAP) + pass) % 1 + 1) % 1, q = way > 0 ? k : 1 - k, v = ROAD.curve.getPointAt(q), d = ROAD.curve.getTangentAt(q).multiplyScalar(way), h = (a: number) => ROAD.y(v.x + d.x * a, v.z + d.z * a); c.position.set(v.x - d.z * 0.062, h(0) + 0.05, v.z + d.x * 0.062); c.rotation.set(0, Math.atan2(-d.z, d.x), Math.atan2(h(0.12) - h(-0.12), 0.24), 'YXZ'); c.scale.setScalar(0.46 * hold(k, 0, 0.02, 0.98, 1) + 0.001) })
      kayaks.forEach((g, i) => { const u = (t * 0.045 + i * 0.22) % 1, k = 0.02 + 0.36 * u, v = STRANDA.curve.getPointAt(k), d = STRANDA.curve.getTangentAt(k); g.position.set(v.x, STRANDA.y(v.x, v.z) + 0.05 + 0.012 * Math.sin(t * 5 + i), v.z); g.rotation.set(0.1 * Math.sin(t * 3), Math.atan2(-d.z, d.x) + 0.12 * Math.sin(t * 2 + i), 0); g.p.rotation.set(0.5 * Math.sin(t * 5), 0, 0); g.scale.setScalar(0.85 * hold(u, 0, 0.07, 0.93, 1) + 0.001) })
      rowing.position.set(-2.3 + 0.38 * Math.cos(t * 0.16), 0.02, 4.05 - 0.38 * Math.sin(t * 0.16)); rowing.rotation.y = Math.PI / 2 + t * 0.16; oars.forEach((o, i) => o.rotation.set((i ? 1 : -1) * -0.16 * Math.sin(t * 2.4), 0.5 * Math.cos(t * 2.4) * (i ? 1 : -1), 0))
      const a = t * 0.16; glider.position.set(-0.2 + Math.cos(a) * 2.6, 4 + 0.3 * Math.sin(t * 0.3), 0.2 + Math.sin(a) * 1.5); glider.rotation.set(0, -a, -0.2)
    })

    // ---------- Vangskyrkja ----------
    const kirk = kit.live(root, 0.2, height(0.2, 2.75), 2.72); kirk.rotation.y = 0.05; kirk.scale.setScalar(0.94)
    kit.area(kirk, '#9acb74', [[-1.2, -0.42], [1.05, -0.46], [1.1, 0.4], [0.2, 0.55], [-0.98, 0.5]], { h: 0.02 }); for (let i = 0; i < 8; i++) kit.box(kirk, '#a9a59b', 0.06, 0.12, 0.025, i < 4 ? 0.62 + 0.13 * i : -0.05 + 0.24 * (i % 4), 0.02, i < 4 ? 0.36 : -0.42); kit.tree(kirk, 1.0, -0.62, 0.5, 0.02)
        const cross = kit.group(kirk, -1.04, 0, -0.33); kit.box(cross, '#8d9095', 0.07, 0.42, 0.05); kit.box(cross, '#8d9095', 0.26, 0.07, 0.05, 0, 0.26, 0)
    const { nave, choir, tower, spire } = church(kit, kirk), CAP = spire.position.y, site = kit.live(kirk), masons = ['#b5653a', '#5b7a4a', '#8c6a3c'].map((c, i) => { const d = doll(kit, site, c, { trousers: '#6b5a48', hair: ['#c99a4c', '#4a342a', '#8a5a34'][i] }), a = limb(kit, d, c, 1); kit.rod(a, '#6b4a35', [0.02, -0.16, 0], [0.02, -0.16, 0.16], 0.012); kit.box(a, '#8d949c', 0.05, 0.05, 0.08, 0.02, -0.18, 0.17); return { d, a } })
    const post = kit.live(site), horse = kit.group(post); kit.ball(horse, '#8a5a3a', 0.24, 0, 0.36, 0, 0.13, 0.11); kit.ball(horse, '#8a5a3a', 0.08, 0.27, 0.53, 0, 0.13, 0.06); kit.ball(horse, '#8a5a3a', 0.12, 0.36, 0.62, 0, 0.055, 0.05); kit.ball(horse, '#33241c', 0.05, 0.2, 0.6, 0, 0.13, 0.03); kit.ball(horse, '#33241c', 0.04, -0.25, 0.32, 0, 0.14, 0.035); for (const x of [-0.14, 0.15]) for (const z of [-0.06, 0.06]) kit.box(horse, '#6d452c', 0.05, 0.28, 0.05, x, 0, z)
    const herald = doll(kit, post, '#c8372d', { trousers: '#2f4a6e', hat: '#c8372d' }), wave = limb(kit, herald, '#c8372d', 1), letter = kit.group(wave, 0.02, -0.24, 0.04); herald.position.set(0, 0.36, 0); herald.rotation.y = Math.PI / 2; kit.box(letter, '#fbf3dc', 0.16, 0.2, 0.015); kit.ball(letter, '#c8372d', 0.03, 0.03, 0.05, 0.01, 0.03, 0.012)
    const LETTERBOX = new T.CatmullRomCurve3([V(1.72, 0, -0.75), V(1.74, 0, -0.1), V(1.68, 0, 0.32), V(1.35, 0, 0.47), V(1.05, 0, 0.46)])
    const grow = (o: T.Object3D, k: number) => { o.visible = k > 0.01; o.scale.y = Math.max(0.01, k) }
    act('church', kirk, {
      seconds: 10,
      cues: [[0.4, () => sound.tune('60:.5 67:.5 72:1', { bpm: 200, voice: 'brass', vol: 0.08 })], ...Array.from({ length: 11 }, (_, i): Cue => [1.6 + i * 0.34, () => sound.note(76 + (i % 3) * 3, { voice: 'wood', dur: 0.08, vol: 0.12 })]), [5.1, () => sound.tune('72:.25 72:.25 72:.5', { bpm: 200, voice: 'brass', vol: 0.08 })], [6.3, () => { sound.note(40, { voice: 'wood', dur: 0.4, vol: 0.3 }); sparks.burst(kirk.localToWorld(V(-0.72, 1.05, 0)), { n: 24, colors: ['#e6dfcf', '#cbbf9f'], up: 0.8, speed: 1 }) }], ...[7, 7.7, 8.4].map((s): Cue => [s, () => { sound.note(62, { voice: 'bell', dur: 1.8, vol: 0.14 }); sound.note(69, { voice: 'bell', dur: 1.4, vol: 0.06 }) }])],
      play(t) {
        // The king would like to know how it is coming along.
        const away = t > 0 ? 1 - ramp(t, 0, 0.7) : 1; site.visible = t > 0
        grow(nave, Math.max(away, part(t, 1.6, 4.2))); grow(choir, Math.max(away, part(t, 2.4, 4.4))); grow(tower, Math.max(away, part(t, 3.2, 5.4)))
        const drop = part(t, 5.7, 6.3); show(spire, t > 0 ? Math.max(away, ramp(t, 5.6, 5.75)) : 1); spire.position.y = CAP + (t > 0.7 && t < 6.3 ? 2.2 * (1 - drop ** 2) : 0); spire.rotation.z = 0.05 * boing(t, 6.3, 16, 4)
        masons.forEach(({ d, a }, i) => { const s = hold(t, 0.8 + i * 0.15, 1.1 + i * 0.15, 9, 9.4); show(d, s, 0.74); const [x, z] = [[-0.25, 0.51], [0.5, 0.51], [-0.8, 0.42]][i]; d.position.set(x, 0.02 + (t > 6.4 ? 0.09 * Math.abs(Math.sin(t * 8 + i)) : 0), z); d.rotation.y = t > 5 ? 0.3 : Math.PI + 0.3 * (i - 1); a.rotation.x = t > 6.4 ? -2.7 : -1.5 - 0.9 * Math.sin(t * 9 + i * 2) })
        // The messenger comes down the road from the crossing, turns in at the churchyard, and rides back with the answer.
        const come = hold(t, 0.1, 1.1, 1.9, 2.8) + hold(t, 4.2, 5.1, 8.6, 9.4), w = LETTERBOX.getTangentAt(come); show(post, ramp(come, 0, 0.12), 0.72); LETTERBOX.getPointAt(come, post.position); post.position.y = 0.02 + 0.05 * Math.abs(Math.sin(t * 11)) * (come > 0.02 && come < 0.98 ? 1 : 0); post.rotation.y = Math.atan2(-w.z, w.x) + Math.PI * (ramp(t, 1.6, 1.95) - ramp(t, 3.5, 3.6) + ramp(t, 8.3, 8.65)); wave.rotation.x = -2.3 + 0.5 * Math.sin(t * 13)
      },
      focus: 0.19, look: [-0.05, 0.8, 0], photo: 7.4,
    })

    // ---------- Finnesloftet ----------
    const farm = kit.live(root, -2.85, height(-2.85, 2.65), 2.7); farm.rotation.y = 0.35; farm.scale.setScalar(0.88)
    kit.area(farm, '#9acb74', [[-0.9, -0.52], [0.9, -0.52], [1.1, -0.1], [1.0, 0.6], [0, 0.75], [-0.95, 0.6]], { y: -0.3, h: 0.31 })
    const { up, lid } = partyHouse(kit, farm), crowd = kit.live(farm), guests = [['#8c3a34', 'x'], ['#2f4a6e', ''], ['#5b7a4a', 'x'], ['#c8892f', ''], ['#6b4a7a', 'x'], ['#3f6a5c', '']].map(([c, s]) => doll(kit, crowd, c, { skirt: s ? '#6b5038' : undefined, trousers: '#6b5a48', hair: ['#c99a4c', '#4a342a'][s ? 0 : 1] })), mug = kit.live(guests[5], 0.13, 0.2, 0.1); kit.disk(mug, '#a5733f', 0.045, 0.09); kit.ball(mug, '#fff8e6', 0.045, 0, 0.1, 0, 0.02)
    const tune = ['62:.5 65:.5 69:.5 65:.5 67:.5 64:.5 62:1', '62:.5 65:.5 69:.5 74:.5 72:.5 69:.5 67:1', '69:.5 72:.5 69:.5 65:.5 67:.5 64:.5 62:1']
    act('loft', farm, {
      seconds: 10,
      cues: [[0.3, () => sound.note(50, { voice: 'wood', dur: 0.2, vol: 0.2 })], ...tune.map((s, i): Cue => [2.2 + i * 1.85, () => sound.tune(s, { bpm: 150, voice: 'organ', vol: 0.06 })]), ...Array.from({ length: 13 }, (_, i): Cue => [2.6 + i * 0.4, () => sound.note(i % 2 ? 43 : 38, { voice: 'wood', dur: 0.12, vol: 0.16 })]), [8.1, () => sound.glide(200, 90, { dur: 0.5, type: 'sawtooth', vol: 0.05 })]],
      play(t) {
        // In they go. After a while it is hard to say who is dancing, the guests or the house.
        crowd.visible = t > 0; const wild = hold(t, 2.4, 3.4, 7.3, 8), beat = Math.abs(Math.sin(t * Math.PI * 2.5))
        up.rotation.z = 0.035 * wild * Math.sin(t * Math.PI * 2.5); up.position.y = 0.42 + 0.045 * wild * beat; lid.position.y = 0.42 + 0.11 * wild * beat; lid.rotation.z = -0.05 * wild * Math.sin(t * Math.PI * 2.5)
        guests.forEach((g, i) => {
          if (i < 5) { const s = 0.1 + i * 0.42, k = part(t, s, s + 1.4), back = part(t, 7.9 + i * 0.24, 8.9 + i * 0.24), q = back > 0 ? 1 - back : k; g.visible = q < 1 && t > s; g.scale.setScalar(0.72 * Math.max(0.01, hold(t, s, s + 0.15, 8.7 + i * 0.24, 8.9 + i * 0.24))); const climb = ramp(q, 0.45, 1); g.position.set(lerp(1.06, 0.56, climb) + 0.55 * (1 - part(q, 0, 0.45)), 0.47 * part(q, 0.47, 0.85) + 0.02 * Math.abs(Math.sin(t * 10 + i)), lerp(0.26, 0.1, ramp(q, 0, 0.45))); face(g, back > 0 ? 1 : -1, 0) }
          else { // somebody needs air, and brought the mug
            const k = hold(t, 4.6, 5.3, 8.9, 9.6); show(g, Math.min(1, k * 2), 0.76); g.position.set(-0.22 - 0.3 * k, 0.02, 0.32 + 0.3 * k); g.rotation.set(0, 0.2, 0.13 * Math.sin(t * 2.6) * k); mug.position.y = 0.2 + 0.16 * hop(t, 6.2, 7.2) }
        })
      },
      focus: 0.17, look: [0.1, 0.55, 0.1], photo: 5.8,
    })

    // ---------- Tvindefossen ----------
    const fossAt = foot(LEDGE[0], LEDGE[1]), foss = kit.live(root, fossAt.x, fossAt.y, fossAt.z)
    { // a staircase of rock, widest at the foot
      const steps = 9, rock = ['#7f868c', '#8b9196', '#747b82'], silver = kit.lit('#f4fbfd'), pale = kit.lit('#cfe9f3')
      for (let i = 0; i < steps; i++) {
        const w = 2.5 - i * 0.17, y = i * 0.235, z = -0.1 - i * 0.13; for (let j = 0; j < 7; j++) kit.box(foss, rock[(i * 3 + j) % 3], w / 7 + 0.02, 0.26 + 0.05 * dice(i, j), 1.1 - i * 0.07, ((j + 0.5) / 7 - 0.5) * w, y - 0.03, z - 0.35 + 0.05 * dice(j, i + 4))
        for (let j = 0; j < 6 - Math.floor(i / 3); j++) { const n = 6 - Math.floor(i / 3), x = ((j + 0.5) / n - 0.5) * w * 0.66 + 0.05 * (dice(i, j + 8) - 0.5), long = 0.1 + 0.09 * dice(j, i); kit.box(foss, dice(i, j) > 0.35 ? silver : pale, long, 0.26, 0.04, x, y - 0.01, z + 0.24 + 0.01 * j); kit.box(foss, silver, long * 1.25, 0.035, 0.16, x, y + 0.235, z + 0.2) }
      }
      for (let i = 0; i < 9; i++) kit.ball(foss, i % 2 ? '#ffffff' : '#dff1f6', 0.13, -0.8 + i * 0.2, -0.04, 0.17 + 0.05 * dice(i, 3), 0.07, 0.1)
      for (const [x, z, h] of [[-1.45, -0.25, 0.75], [-1.3, -0.95, 0.9], [-1.25, -1.6, 0.8], [1.3, -0.55, 0.7], [1.1, -1.3, 0.75]]) kit.spruce(foss, x, z, h, height(fossAt.x + x, fossAt.z + z) - fossAt.y - 0.04)
      kit.disk(foss, blue, 0.98, 0.02, 0, fall(0) + 0.02 - fossAt.y, 0.35).scale.z = 0.36; for (let i = 0; i < 9; i++) { const a = -0.35 + i * 0.36; if (i < 7) kit.ball(foss, i % 2 ? '#9aa0a4' : '#85898d', 0.07, Math.cos(a) * 1.02, 0, 0.35 + Math.sin(a) * 0.38, 0.05) }
      kit.box(foss, '#8d6a48', 0.42, 0.05, 0.2, 1.3, 0.2, 0.36); for (const s of [-1, 1]) kit.box(foss, '#8d6a48', 0.04, 0.2, 0.18, 1.3 + s * 0.17, 0, 0.36)
    }
    const spa = kit.live(foss), old = [['#8a7f9a', 'x'], ['#7f8a6a', ''], ['#6a8aa5', '']].map(([c, s], i) => {
      const g = kit.live(spa), grey = doll(kit, g, c, { skirt: s ? '#5a5468' : undefined, hair: '#eef0f2', trousers: '#6b6a66' }), young = doll(kit, g, ['#ff6fa3', '#ffb52e', '#3fb6e8'][i], { skirt: s ? '#ff6fa3' : undefined, hair: ['#8a4a24', '#2b2024', '#e0b04a'][i], trousers: '#2f4a8e' }), arms = [grey, young].map((d, j) => [-1, 1].map((s) => limb(kit, d, j ? ['#ff6fa3', '#ffb52e', '#3fb6e8'][i] : c, s))), cane = kit.live(g); kit.rod(cane, '#6b4a35', [0, 0, 0], [0, 0.27, 0], 0.013); kit.ring(cane, '#6b4a35', 0.03, 0.012, -0.03, 0.27, 0)
      const cup = kit.live(g); kit.disk(cup, '#bfe9f5', 0.035, 0.11, 0, -0.05); kit.disk(cup, '#ffffff', 0.015, 0.03, 0, 0.06, 0); return { g, grey, young, cane, cup, arms } })
    act('tvinde', foss, {
      seconds: 11,
      cues: [[0.2, () => sound.hiss({ from: 1600, to: 900, dur: 3, vol: 0.12 })], [0.9, () => sound.tune('55:1 53:1 52:1', { bpm: 110, voice: 'wood', vol: 0.14 })], ...[3, 3.9, 4.8].map((s, i): Cue => [s, () => { sound.tune(['72:.25 76:.25 79:.25 84:.5', '74:.25 78:.25 81:.25 86:.5', '76:.25 80:.25 83:.25 88:.5'][i], { bpm: 260, voice: 'glass', vol: 0.12 }); sparks.burst(foss.localToWorld(V(0.05 + i * 0.46, 0.4, 0.88)), { n: 22, colors: ['#ffffff', '#ffe27a', '#a9ddec'], up: 1.2, speed: 0.7, size: 0.05 }) }]), [6.2, () => sound.glide(700, 1500, { dur: 0.5, vol: 0.08 })], [7.5, () => sound.tune('79:.4 76:.4 79:.6', { bpm: 220, voice: 'glass', vol: 0.11 })]],
      play(t) {
        // One sip each. The third one likes the taste, and has some more.
        spa.visible = t > 0
        old.forEach(({ g, grey, young, cane, cup, arms }, i) => {
          const drink = 3 + i * 0.9, k = ramp(t, 0.1, 1.5), s = hold(t, 0.05, 0.3, 10.3, 10.8), new_ = t > drink; grey.visible = !new_; young.visible = new_
          const kid = i === 2 ? ramp(t, 5.9, 6.7) : 0; g.scale.setScalar(Math.max(0.01, 0.82 * s * (1 - 0.48 * kid) * (1 + 0.25 * boing(t, drink, 14, 4))))
          // From the road to the edge of the pool, a cupful of water, and round to show us the result.
          const stoop = hop(t, 1.7 + i * 0.1, 2.5 + i * 0.1), about = ramp(t, drink - 0.5, drink - 0.1) * Math.PI
          g.position.set(lerp(1.1 + i * 0.22, 0.05 + i * 0.46, k), 0.02 + (new_ ? 0.1 * Math.abs(Math.sin(t * 7 + i)) : k < 1 ? 0.015 * Math.abs(Math.sin(t * 9 + i)) : 0), 0.88 + 0.08 * (i % 2)); g.rotation.set((new_ ? 0 : 0.16) + 0.55 * stoop, lerp(-Math.PI / 2, -Math.PI, ramp(t, 1.3, 1.7)) + about + (new_ ? (t - drink) * (i === 2 && t > 6.7 ? 0 : 2.4) * hold(t, drink, drink + 0.5, 9, 10) : 0), 0, 'YXZ')
          const toss = part(t, drink + 0.15, drink + 1.1), sip = hop(t, drink - 0.5, drink + 0.3) + (i === 2 ? hold(t, 5, 5.4, 6.3, 6.7) : 0), full = i === 2 ? t < 9.6 : t < drink + 1.2, hold_ = full ? -1.15 - 1.15 * sip : -2.6
          for (const [l, r] of arms) { l.rotation.x = hold_; r.rotation.x = toss > 0 ? -2.6 : -0.75 }
          cane.visible = toss < 1; cane.position.set(0.105 + toss * 0.7, 2.2 * hop(toss, 0, 1) - 0.075, 0.13 + toss * 0.4); cane.rotation.z = -toss * 11
          cup.visible = full; cup.position.set(-0.105, 0.325 - 0.2 * Math.cos(hold_), -0.2 * Math.sin(hold_)); cup.rotation.x = -1.3 * sip
        })
      },
      focus: 0.17, look: [-0.1, 0.55, 0.5], photo: 7,
    })

    // ---------- the week everybody jumps ----------
    const field = kit.live(root, 2.9, height(2.9, 4.65), 4.65)
    kit.disk(field, '#9fd077', 1.18, 0.05, 0, -0.03, 0, 1.12, 30); kit.disk(field, '#ffffff', 0.36, 0.012, 0.05, 0.02, 0.2); kit.disk(field, '#ff5a4e', 0.28, 0.014, 0.05, 0.022, 0.2); kit.disk(field, '#ffffff', 0.17, 0.016, 0.05, 0.024, 0.2); kit.disk(field, '#ff5a4e', 0.07, 0.018, 0.05, 0.026, 0.2)
    const stage = kit.group(field, 0.86, 0.02, -0.5); stage.rotation.y = -0.95; kit.box(stage, '#2f2c3e', 0.95, 0.12, 0.42); kit.box(stage, '#44405a', 0.95, 0.06, 0.5, 0, 0.72, 0); for (const x of [-0.45, 0.45]) { kit.box(stage, '#22242e', 0.05, 0.6, 0.05, x, 0.12, 0.18); kit.box(stage, '#22242e', 0.13, 0.3, 0.12, x * 1.25, 0, 0.2) } kit.box(stage, '#ff8a3d', 0.88, 0.5, 0.02, 0, 0.17, -0.18); for (let i = 0; i < 5; i++) kit.ball(stage, kit.glow(['#ff6fa3', '#ffd24a', '#6fd3ff'][i % 3], '#d9d3c4'), 0.035, -0.36 + i * 0.18, 0.7, 0.22)
    for (const [x, z, c] of [[-0.72, -0.62, '#ffd24a'], [-0.98, -0.2, '#37a7dd']] as const) { kit.cone(field, c, 0.2, 0.2, x, 0.24, z, 4); kit.box(field, '#ffffff', 0.24, 0.22, 0.24, x, 0.02, z) } for (let i = 0; i < 5; i++) { const [x, z] = ring(i * 1.7 + 1, 10, 1.05); kit.rod(field, '#f4f1ea', [x, 0, z], [x, 0.55, z], 0.012); kit.box(field, ['#ff5a4e', '#ffc93c', '#7b5bd6'][i % 3], 0.13, 0.22, 0.012, x + 0.07, 0.31, z) }
    const fans = Array.from({ length: 11 }, (_, i) => { const d = doll(kit, field, ['#e2453a', '#2f8fd0', '#ffc928', '#5b9a5a', '#f4f1ea', '#c76ab0'][i % 6], { hair: ['#6d4630', '#e0b04a', '#2b2024'][i % 3], skirt: i % 4 === 1 ? '#3f6aa8' : undefined }), a = 0.4 + (i / 11) * 4.3; d.position.set(0.03 + Math.cos(a) * 0.86, 0.02, 0.17 + Math.sin(a) * 0.76); d.scale.setScalar(0.62); d.rotation.y = -a - Math.PI / 2; return d })
    const sky = kit.live(field), jumpers = [['#ff5a4e', '#ffffff'], ['#ffc93c', '#ff8a3d'], ['#37a7dd', '#ffffff'], ['#7b5bd6', '#ffc93c'], ['#5fbf6a', '#ffffff']].map((c, i) => chute(kit, sky, c, c[0], ['#ffffff', '#22242e'][i % 2])), plane = kit.live(sky), ice = kit.live(fans[8], 0.12, 0.27, 0.12)
    kit.ball(plane, '#f4f1ea', 0.42, 0, 0, 0, 0.1, 0.1); kit.box(plane, '#d8372f', 0.17, 0.025, 1.15, 0.06, 0.07, 0); kit.box(plane, '#d8372f', 0.1, 0.17, 0.02, -0.37, 0.04, 0); kit.box(plane, '#d8372f', 0.1, 0.02, 0.36, -0.37, 0.05, 0); const prop = kit.live(plane, 0.42, 0, 0); kit.box(prop, '#33405a', 0.015, 0.36, 0.035, 0, -0.18, 0)
    kit.cone(ice, '#d9a15a', 0.035, 0.1, 0, -0.05, 0).rotation.x = Math.PI; kit.ball(ice, '#ffb3cf', 0.05, 0, 0.02, 0)
    const SPOTS: P2[] = [[-0.42, 0.24], [0.42, 0.05], [0, -0.18], [0.36, 0.5], [-0.12, 0.58]], OPEN = 4.1, HIGH = 5.4, watch = kit.live(sky)
    act('veko', field, {
      seconds: 12,
      cues: [[0.1, () => sound.glide(95, 120, { dur: 1.8, type: 'sawtooth', vol: 0.06 })], [1.3, () => sound.hiss({ from: 700, to: 1500, dur: 2.8, vol: 0.14 })], ...[0, 1, 2, 3, 4].map((i): Cue => [OPEN + i * 0.16, () => { sound.hiss({ from: 900, to: 200, dur: 0.18, vol: 0.2 }); sound.note([60, 64, 67, 71, 76][i], { voice: 'glass', dur: 0.5, vol: 0.1 }) }]), ...[0, 1, 2, 3, 4].map((i): Cue => [8 + i * 0.28, () => sound.note([60, 64, 67, 72, 76][i], { voice: 'wood', dur: 0.15, vol: 0.17 })]), [9.4, () => { sound.tune('72:.5 76:.5 79:.5 84:1.5', { bpm: 230, voice: 'brass', vol: 0.09 }); sparks.burst(field.localToWorld(V(0, 0.6, 0.2)), { n: 50, colors: ['#ff5a4e', '#ffc93c', '#37a7dd', '#ffffff'], up: 2.4, speed: 1.2, life: 1.5 }) }]],
      play(t) {
        sky.visible = t > 0; const go = part(t, 0, 4); plane.visible = go < 1; plane.scale.setScalar(Math.max(0.01, 1 - ramp(go, 0.85, 1))); plane.position.set(-4.9 + 3.3 * t, HIGH + 0.4, 0); prop.rotation.x = t * 40
        jumpers.forEach((j, i) => {
          const out = 1 + i * 0.12, open = OPEN + i * 0.16, down = 8 + i * 0.28, [sx, sz] = SPOTS[i], a = (i / 5) * TAU + t * 1.1, free = part(t, out, open), hang = part(t, open, down), k = ramp(t, out, out + 1.2)
          show(j, t > out ? 1 - ramp(t, 11, 11.5) : 0, 0.66); show(j.top, (pop(part(t, open, open + 0.35)) + 0.012) * (1 - 0.99 * ramp(t, down + 0.45, down + 0.8)))
          const fx = lerp(-1.6 + i * 0.35, Math.cos(a) * 0.52, k), fz = Math.sin(a) * 0.52 * k, fy = lerp(HIGH, 3.4, free ** 1.3)
          if (t < open) { j.position.set(fx, fy, fz); j.who.rotation.set(1.35 * k, Math.PI + Math.atan2(Math.cos(a), Math.sin(a)), 0, 'YXZ') } else { const w = 0.55 * hop(hang, 0, 1); j.position.set(lerp(fx, sx, hang) + Math.cos(a) * w, lerp(fy + 0.35 * Math.sin(Math.PI * part(t, open, open + 0.8)), 0.03, hang), lerp(fz, sz, hang) + Math.sin(a) * w); j.who.rotation.set(0.12 * Math.sin(t * 3 + i) * (1 - hang), 0, 0) }
          j.rotation.y = t < open ? 0 : 0.5 * Math.sin(t * 0.9 + i) * (1 - hang); j.top.rotation.x = -1.5 * ramp(t, down, down + 0.5); j.top.position.z = -0.5 * ramp(t, down, down + 0.5); j.top.position.y = 0.95 - 0.7 * ramp(t, down, down + 0.5)
          j.arms.forEach((arm) => (arm.rotation.x = t < open ? -2.3 : -2.7)); if (t > 9.4) j.position.y += 0.08 * Math.abs(Math.sin(t * 9 + i))
        })
        watch.position.set(0, lerp(HIGH - 1.1, 0.5, ramp(t, 2.6, 8)), 0)
        fans.forEach((f, i) => { f.position.y = 0.02 + (t > 0 ? 0.09 * Math.abs(Math.sin(t * 7 + i * 1.3)) * hold(t, 4, 4.4, 11, 11.8) : 0); f.rotation.x = -0.3 * hold(t, 0.4, 1, 7.4, 8) })
      },
      idle(t) { fans.forEach((f, i) => (f.position.y = 0.02 + 0.05 * Math.max(0, Math.sin(t * 5 + i * 2)))) },
      focus: 0.26, look: watch, photo: 5.6, walk: [[0, -6, 8, 1.15], [4.4, 4, 14, 1.15], [8.2, 14, 36, 0.62]],
    })

    // ---------- dinner ----------
    const party = kit.live(root, 0.2, height(0.2, 4.68), 4.66); party.scale.setScalar(1.05)
    kit.disk(party, '#9fd077', 0.85, 0.05, 0, -0.03, 0, 0.8, 24); kit.box(party, '#e9e2d0', 0.9, 0.03, 0.5, 0, 0.27, 0.02); kit.box(party, '#c8553d', 0.24, 0.006, 0.52, 0, 0.3, 0.02); for (const x of [-0.36, 0.36]) for (const z of [-0.17, 0.2]) kit.box(party, '#7a5a42', 0.045, 0.27, 0.045, x, 0, z)
    const meal = dinner(kit, party), host = doll(kit, party, '#f4f1ea', { trousers: '#22242e', hair: '#8a8a8e' }), guest = doll(kit, party, '#3f7fb8', { hair: '#2b2024' }), fork = limb(kit, guest, '#3f7fb8', 1), serve = limb(kit, host, '#f4f1ea', -1), witness = sheep(kit, party), eyeball = kit.live(fork, 0.02, -0.25, 0.03)
    meal.plate.position.set(0.02, 0.305, 0.03); meal.plate.rotation.y = -0.5; host.position.set(-0.68, 0.02, 0.0); host.rotation.y = 1.3; guest.position.set(0.12, 0.05, -0.4); witness.position.set(0.95, 0, 0.42); witness.rotation.y = Math.PI * 0.94; witness.scale.setScalar(0.95)
    for (const x of [0.62, 0.72]) kit.rod(party, '#a5835c', [x, 0, 0.72 - (x - 0.62) * 7.5], [x, 0.3, 0.72 - (x - 0.62) * 7.5], 0.02); kit.rod(party, '#a5835c', [0.62, 0.24, 0.74], [0.72, 0.24, -0.04], 0.015); kit.rod(party, '#a5835c', [0.62, 0.12, 0.74], [0.72, 0.12, -0.04], 0.015)
    kit.rod(fork, '#c9ced4', [0.02, -0.17, 0], [0.02, -0.24, 0.03], 0.01); kit.ball(eyeball, '#ffffff', 0.035); kit.ball(eyeball, '#241d2b', 0.017, 0, 0, 0.025); const steam = [0, 1, 2, 3, 4].map(() => { const g = kit.live(party); kit.ball(g, '#ffffff', 0.02); return g })
    secret('smalahove', party, {
      seconds: 10,
      cues: [[0.3, () => sound.tune('67:.5 72:.5', { bpm: 220, voice: 'bell', vol: 0.1 })], [2.4, () => sound.note(84, { voice: 'glass', dur: 0.3, vol: 0.1 })], [3.5, () => sound.glide(300, 180, { dur: 0.5, type: 'sawtooth', vol: 0.06 })], [5, () => sound.tune('60:.5 61:.5 60:.5 61:.5', { bpm: 260, voice: 'wood', vol: 0.13 })], [6.7, () => sound.note(52, { voice: 'wood', dur: 0.12, vol: 0.2 })], [7.4, () => sound.tune('72:.5 76:.5 79:1', { bpm: 240, voice: 'brass', vol: 0.08 })], [8.2, () => { sound.glide(230, 170, { dur: 0.5, type: 'sawtooth', vol: 0.08 }) }]],
      play(t) {
        // The head winks. The guest is brave. Somebody at the fence has questions.
        const lid = hop(t, 2.3, 2.9) + hop(t, 4.2, 4.6); meal.head.rotation.z = 0.12 * hop(t, 2.1, 3.1); meal.ears.forEach((e, i) => (e.rotation.x = (i ? -1 : 1) * 0.6 * Math.abs(Math.sin(t * 9)) * (hold(t, 2.1, 2.3, 2.9, 3.1) + hold(t, 0, 0.1, 0.5, 0.6)))); meal.head.children.forEach((o) => { if (o instanceof T.Mesh && Math.abs(o.position.y - 0.13) < 0.007) o.scale.y = o.scale.x * (1 - 0.85 * lid) })
        guest.position.z = -0.4 - 0.16 * hold(t, 2.5, 2.9, 3.8, 4.6); guest.rotation.x = -0.25 * hold(t, 2.5, 2.9, 3.8, 4.6) + 0.2 * hold(t, 4.8, 5.2, 5.6, 6)
        eyeball.visible = t > 5.3 && t < 6.7; fork.rotation.x = -0.6 - 1.9 * ramp(t, 5.4, 6.6) * (1 - ramp(t, 7, 7.6)); guest.position.y = 0.05 + (t > 7.4 && t < 9 ? 0.09 * Math.abs(Math.sin(t * 8)) : 0)
        serve.rotation.x = -1.5 * hold(t, 0.2, 0.7, 1.6, 2.2) - 2.4 * hold(t, 7.3, 7.7, 8.8, 9.4)
        witness.head.rotation.z = 0.35 * hold(t, 1, 1.5, 4, 4.4) - 0.3 * hold(t, 6.6, 6.8, 7.6, 8); witness.position.x = 0.95 + 0.2 * hold(t, 6.7, 7.1, 9, 9.8); witness.rotation.y = Math.PI * 0.94
        steam.forEach((s, i) => { const k = (t * 0.7 + i / 5) % 1; s.visible = t > 0; s.position.set(0.02 + 0.03 * Math.sin(k * 9 + i), 0.5 + 0.3 * k, -0.02); s.scale.setScalar(Math.max(0.01, 1 - k)) })
      },
      idle(t) { const k = Math.max(0, Math.sin(t * 1.4)) ** 8; meal.ears.forEach((e, i) => (e.rotation.x = (i ? -1 : 1) * 0.7 * k * Math.abs(Math.sin(t * 14)))); steam.forEach((s, i) => { const q = (t * 0.5 + i / 5) % 1; s.visible = true; s.position.set(0.02 + 0.03 * Math.sin(q * 9 + i), 0.5 + 0.3 * q, -0.02); s.scale.setScalar(Math.max(0.01, 1 - q)) }); witness.head.rotation.z = 0.2 * Math.max(0, Math.sin(t * 0.7)) },
      focus: 0.115, look: [0.1, 0.3, 0.05], photo: 6, walk: [[0, 0, 28]],
    })

    // ---------- the coach ----------
    const square = kit.live(root, 2.6, height(2.6, 1.97), 1.99), bronze = coach(kit, square), ball = egg(kit, square), lad = doll(kit, square, '#c8372d', { trousers: '#ffffff', hair: '#e0b04a' }), pal = doll(kit, square, '#2f8fd0', { trousers: '#22242e', hair: '#6d4630' }), HOME = V(0.14, 0.66, 0.08)
    kit.disk(square, '#cfc8b6', 0.38, 0.03, 0, -0.01, 0.04, 0.36); lad.scale.setScalar(0.66); pal.scale.setScalar(0.66); bronze.g.rotation.y = 0.35
    const LADS: P2[] = [[0.06, 1.0], [-0.42, 0.72]], DOWN = V(-0.24, 0.08, 0.86), HELD = V(-0.35, 0.38, 0.6), hands = [-1, 1].map((s) => limb(kit, pal, '#2f8fd0', s))
    lad.position.set(LADS[0][0], 0.02, LADS[0][1]); pal.position.set(LADS[1][0], 0.02, LADS[1][1]); lad.rotation.y = -1.2; pal.rotation.y = 1.2
    secret('rockne', square, {
      seconds: 9,
      cues: [[0.4, () => sound.tune('60:.5 60:.5 67:1', { bpm: 230, voice: 'brass', vol: 0.09 })], [1.5, () => sound.glide(400, 900, { dur: 0.8, vol: 0.07 })], [2.6, () => sound.note(50, { voice: 'wood', dur: 0.15, vol: 0.24 })], ...[3.25, 3.75, 4.1, 4.4].map((s, i): Cue => [s, () => sound.note(62 - i * 2 + (i % 2) * 7, { voice: 'wood', dur: 0.1, vol: 0.15 })]), [5.4, () => sound.tune('67:.5 64:.5', { bpm: 200, voice: 'wood', vol: 0.12 })], [6.7, () => sound.glide(900, 450, { dur: 0.7, vol: 0.06 })], [7.5, () => sound.tune('72:.4 72:.4 76:.4 79:1', { bpm: 260, voice: 'brass', vol: 0.09 })]],
      play(t) {
        // Two boys who know what football is get a perfect pass. One heads it. That is not how it works.
        const arm = bronze.arm, throwing = hold(t, 0.4, 1.1, 1.35, 1.5); arm.rotation.x = -1.4 - 1.5 * throwing + 0.7 * hop(t, 1.45, 2) - 1.3 * hold(t, 6.4, 6.9, 7.8, 8.6); arm.rotation.z = 0
        const p = ball.position; let turn = 0
        if (t < 1.45) { p.copy(HOME); p.y += 0.2 * throwing; p.z -= 0.2 * throwing } else if (t < 2.6) { const k = part(t, 1.45, 2.6); p.set(lerp(HOME.x, LADS[0][0], k), lerp(HOME.y + 0.2, 0.68, k) + 1.1 * hop(k, 0, 1), lerp(HOME.z - 0.2, LADS[0][1], k)); turn = t * 30 }
        else if (t < 4.7) { // it bounces like nothing they have seen
          const marks = [2.6, 3.25, 3.75, 4.1, 4.4, 4.7], i = Math.max(0, marks.findLastIndex((m) => m <= t)), j = Math.min(5, i + 1), k = part(t, marks[i], marks[j]), q: P2[] = [LADS[0], [0.5, 0.75], [0.2, 1.2], [-0.35, 1.02], [-0.1, 0.8], [-0.24, 0.86]]; p.set(lerp(q[i][0], q[j][0], k), (i ? 0.08 : lerp(0.68, 0.08, k)) + [0.25, 0.55, 0.36, 0.24, 0.12, 0][i] * hop(k, 0, 1), lerp(q[i][1], q[j][1], k)); turn = t * 13 }
        else if (t < 6.3) p.lerpVectors(DOWN, HELD, ramp(t, 5.45, 6)); else { const k = part(t, 6.3, 7.4); p.lerpVectors(HELD, HOME, k); p.y += 1.1 * hop(k, 0, 1); turn = k * 25 }
        ball.rotation.set(turn, t < 1.45 || t > 7.4 ? 0.4 : -1.3, t > 2.6 && t < 4.7 ? turn : 0, 'YXZ')
        lad.position.y = 0.02 + 0.25 * hop(t, 2.3, 2.9); lad.rotation.set(-0.4 * boing(t, 2.6, 9, 1.4), lerp(-1.2, -2.9, ramp(t, 0.9, 1.4)) + 1.7 * ramp(t, 8, 8.7), 0); pal.rotation.y = lerp(1.2, 2.6, ramp(t, 0.9, 1.4)) - 1.7 * hold(t, 4.5, 4.9, 5.5, 6) - 1.4 * ramp(t, 8, 8.7); hands.forEach((h) => (h.rotation.x = -1.3 * hold(t, 4.9, 5.3, 6.4, 6.8) - 1.2 * hold(t, 6.1, 6.35, 6.5, 6.8) - 2.6 * hold(t, 7.3, 7.5, 8.1, 8.4))); pal.rotation.x = 0.35 * hold(t, 4.8, 5.2, 5.6, 6); pal.position.y = 0.02 + (t > 7.4 && t < 8.2 ? 0.1 * Math.abs(Math.sin(t * 9)) : 0)
      },
      idle(t) { lad.position.y = 0.02 + 0.03 * Math.abs(Math.sin(t * 2.4)) },
      focus: 0.15, look: [0.05, 0.5, 0.5], photo: 2.2,
    })

    // ---------- the bottle that goes home ----------
    const bank = kit.live(root, 4.42, height(4.42, 2.1), 2.0), star = bottle(kit, bank), lady = doll(kit, bank, '#22242e', { skirt: '#22242e', hair: '#c8a24a' }), hand = limb(kit, lady, '#22242e', 1), post2 = kit.live(bank, -0.42, 0, -0.24), arrows = [kit.live(post2, 0, 0.52, 0), kit.live(post2, 0, 0.4, 0)], START = V(0.17, 0.2, 0.2)
    kit.rod(post2, '#d8d4c8', [0, 0, 0], [0, 0.68, 0], 0.014); arrows.forEach((g, i) => { kit.box(g, i ? '#2f5f9a' : '#ffc93c', 0.5, 0.11, 0.036, 0.1, 0, 0); const tip = kit.cone(g, i ? '#2f5f9a' : '#ffc93c', 0.08, 0.1, 0.35, 0.055, 0, 4); tip.rotation.z = -Math.PI / 2; const s = kit.sign(g, i ? '400 KM' : 'IVELAND', 0.1, 0.1, 0.055, 0.0195, { bg: i ? '#2f5f9a' : '#ffc93c', ink: i ? '#ffffff' : '#22242e', font: '700 80px Helvetica, Arial, sans-serif' }); s.scale.x = i ? 1 : 0.98 })
    lady.position.set(-0.05, 0, 0.12); lady.rotation.y = 0.5; lady.scale.setScalar(0.86); star.g.scale.setScalar(0.62)
    secret('water', bank, {
      seconds: 10,
      cues: [[0.3, () => sound.tune('76:.5 79:.5 83:1', { bpm: 170, voice: 'glass', vol: 0.09 })], [2.3, () => sound.glide(500, 250, { dur: 0.5, vol: 0.08 })], [3, () => sound.note(58, { voice: 'wood', dur: 0.15, vol: 0.18 })], [3.9, () => sound.tune('72:.4 74:.4 76:.8', { bpm: 240, voice: 'glass', vol: 0.11 })], ...Array.from({ length: 11 }, (_, i): Cue => [4.8 + i * 0.3, () => sound.note(i % 2 ? 79 : 84, { voice: 'wood', dur: 0.06, vol: 0.1 })]), [8.4, () => sound.tune('67:.5 64:1', { bpm: 170, voice: 'wood', vol: 0.12 })]],
      play(t) {
        // She holds it up to the light, reads the label, reads the signpost. The bottle has a long walk ahead.
        const down = part(t, 2.6, 3), k = part(t, 4.6, 8.2), s = 0.62 * (1 - 0.99 * ramp(t, 8.1, 8.5)) * (t > 9.2 ? 0 : 1) + (t > 9.2 ? 0.62 * ramp(t, 9.2, 9.7) : 0), away = t > 4.6 && t < 9.2, feet = t > 3 && t < 9.2
        star.legs.forEach((l, i) => { l.visible = feet; l.rotation.x = away ? 0.8 * Math.sin(t * 10.5 + i * Math.PI) : 0 }); star.arm.visible = feet; star.arm.rotation.x = away ? 0.3 * Math.sin(t * 10.5) : 0
        star.g.scale.setScalar(Math.max(0.01, s)); star.g.position.copy(START); star.g.position.y += 0.13 * hold(t, 0.3, 0.8, 2.3, 2.6)
        if (feet) { star.g.position.set(lerp(START.x, 0.3, down) + 0.25 * k, lerp(START.y, 0.1, down) + 0.02 * Math.abs(Math.sin(t * 10.5)) * (away ? 1 : 0) + 0.3 * hop(t, 2.6, 3.05), lerp(START.z, 0.42, down) + 0.7 * k); star.g.position.y += height(bank.position.x + star.g.position.x, bank.position.z + star.g.position.z) - bank.position.y; star.g.rotation.y = away ? 0.25 : 0.2 * Math.sin(t * 6) } else star.g.rotation.y = 0.5 * hold(t, 0.4, 0.8, 2, 2.4)
        hand.rotation.x = -1.1 - 0.7 * hold(t, 0.3, 0.8, 2.3, 2.7) - (away && t > 7 ? 1 + 0.4 * Math.sin(t * 12) : 0) * (1 - ramp(t, 8.8, 9.2)); lady.rotation.y = lerp(0.5, 0.9, hold(t, 2.8, 3.2, 8.8, 9.6)); arrows[0].rotation.y = arrows[1].rotation.y = -0.75; const spin = TAU * ramp(t, 3, 4.3); arrows[0].rotation.y -= spin; arrows[1].rotation.y += spin
      },
      focus: 0.125, look: [0.05, 0.38, 0.35], photo: 6.2, walk: [[0, 0, 40]],
    })

    // ---------- jazz ----------
    const club = kit.live(root, -1.18, height(-1.18, 2.7), 2.7); club.scale.setScalar(0.8)
    kit.disk(club, '#cfc8b6', 0.44, 0.03, 0, -0.01, 0, 0.42); const band = kit.live(club), sax = doll(kit, band, '#33405a', { hat: '#c8372d', trousers: '#22242e' }), fiddler = doll(kit, band, '#c8372d', { trousers: '#22242e', hair: '#e0b04a' }), skier2 = doll(kit, band, '#2f8fd0', { hat: '#ffd24a', trousers: '#33405a' }), horn = kit.group(sax, 0.03, 0.3, 0.12), bass = kit.live(skier2, 0.03, 0, 0.17), bow = limb(kit, fiddler, '#c8372d', 1), pluck = limb(kit, skier2, '#2f8fd0', 1)
    kit.tube(horn, '#e8b83e', [[0, 0.08, -0.04], [0, 0.05, 0.02], [0, -0.08, 0.05], [0, -0.13, 0.09], [0, -0.05, 0.14]], 0.018); kit.cone(horn, '#e8b83e', 0.05, 0.07, 0, -0.05, 0.14).rotation.x = Math.PI - 0.3
    const fid = kit.group(fiddler, -0.07, 0.34, 0.11); kit.ball(fid, '#a5552e', 0.05, 0, 0, 0, 0.018, 0.07); kit.rod(fid, '#22242e', [0, 0, 0.06], [-0.02, 0, 0.16], 0.01); kit.rod(bow, '#f4f1ea', [0.02, -0.17, -0.1], [-0.05, -0.17, 0.15], 0.007)
    kit.box(bass, '#ffc93c', 0.075, 0.78, 0.022); kit.box(bass, '#ffc93c', 0.07, 0.09, 0.02, 0, 0.76, 0.02).rotation.x = 0.5; for (const x of [-0.015, 0.015]) kit.rod(bass, '#f4f1ea', [x, 0.12, 0.02], [x, 0.72, 0.02], 0.004); kit.box(bass, '#33405a', 0.085, 0.05, 0.05, 0, 0.32, 0.01)
    const other = kit.group(skier2, 0.18, 0, -0.1); kit.box(other, '#ffc93c', 0.07, 0.75, 0.02).rotation.z = -0.15
    const notes = Array.from({ length: 6 }, (_, i) => { const n = kit.live(club); kit.ball(n, ['#ff5a4e', '#ffc93c', '#37a7dd'][i % 3], 0.045, 0, 0, 0, 0.034, 0.03); kit.rod(n, '#22242e', [0.035, 0, 0], [0.035, 0.15, 0], 0.009); kit.box(n, '#22242e', 0.06, 0.025, 0.01, 0.065, 0.125, 0); return n })
    sax.position.set(-0.27, 0.02, -0.02); fiddler.position.set(-0.02, 0.02, -0.15); skier2.position.set(0.23, 0.02, 0.02); sax.rotation.y = 0.35; skier2.rotation.y = -0.1
    secret('jazz', club, {
      seconds: 9.5,
      cues: [[0.4, () => sound.tune('74:.33 72:.33 69:.33 72:1', { bpm: 170, voice: 'brass', vol: 0.09 })], [2, () => sound.note(48, { voice: 'wood', dur: 0.3, vol: 0.22 })], ...Array.from({ length: 16 }, (_, i): Cue => [2.6 + i * 0.36, () => sound.note([38, 41, 43, 44, 45, 43, 41, 36][i % 8], { voice: 'wood', dur: 0.25, vol: 0.2 })]), [3.32, () => sound.tune('62:.67 65:.33 69:.67 72:.33 74:1', { bpm: 167, voice: 'brass', vol: 0.08 })], [5.5, () => sound.tune('81:.33 79:.33 77:.33 74:.67 77:.33 79:1', { bpm: 167, voice: 'organ', vol: 0.05 })], [7.2, () => sound.tune('74:.67 72:.33 69:.67 65:.33 62:1', { bpm: 167, voice: 'brass', vol: 0.08 })]],
      play(t) {
        const join = ramp(t, 1.6, 2.4) * (1 - ramp(t, 8.6, 9.2)), beat = t > 0 ? Math.abs(Math.sin((t * Math.PI) / 0.72)) : 0, on = hold(t, 0.2, 0.6, 8.6, 9.2)
        sax.position.y = 0.02 + 0.05 * beat * on; sax.rotation.x = -0.25 * on * Math.sin(t * 2.2) ** 2; fiddler.position.y = 0.02 + 0.05 * beat * join; fiddler.rotation.z = 0.1 * join * Math.sin(t * 4.3); bow.rotation.x = -1.35 + 0.35 * join * Math.sin(t * 17)
        skier2.rotation.y = -0.1 - 0.25 * join; bass.position.set(0.03 + 0.03 * join, 0, 0.17); bass.rotation.z = lerp(0.12, -0.12, join); pluck.rotation.x = -0.9 - 0.5 * join * Math.abs(Math.sin(t * 8.7)); bass.rotation.y = TAU * ramp(t, 6.6, 7.3)
        notes.forEach((n, i) => { const k = (t * 0.45 + i / 6) % 1; n.visible = t > 0.6 + i * 0.3 && t < 9; n.position.set(-0.1 + 0.4 * Math.sin(i * 2.1 + k * 3), 0.6 + 0.9 * k, 0.05); n.scale.setScalar(Math.max(0.01, 1.1 * Math.sin(k * Math.PI))) })
      },
      focus: 0.11, look: [0.05, 0.45, 0], photo: 5,
    })

    // Two more waterfalls, because there are always two more.
    for (const [a, b] of [[[-3.45, 0], [-3.17, 1.08]], [[0.1, -4.2], [1, -3.68]]] as [P2, P2][]) falls(kit, root, a, b, height, 0.045)
    kit.disk(root, blue, 0.17, 0.03, -3.15, height(-3.15, 1.12) - 0.005, 1.12)
  },
})
