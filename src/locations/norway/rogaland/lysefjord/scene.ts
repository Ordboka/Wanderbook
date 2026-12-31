import * as T from 'three'
import { defineScene } from '@/core/types'
import { dice, lerp, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import { readRelief, type ReliefData } from '@/engine/relief'
import place from './location'
import { V, sheep, trail } from '../parts'
import data from './relief.json'
import { KH, rocks, type Site } from './rocks'
import { cave, ferry, hairpins, hugo, landa } from './stories'

const R = 22.5, OVAL = 0.66, AWAY = 64, DIST = 53

export default defineScene(place, {
  // Seen from the mouth of the fjord, the way the boats come in: east-north-east is away from us. The Pulpit hangs over the left bank, Kjerag over the right one, and the road climbs the wall at the end.
  view: { yaw: -13, pitch: 35, distance: DIST, target: [0.6, 0, 1.6], portrait: { yaw: 0, pitch: 47, distance: 60, target: [0, 0.8, -1] } },
  outside: {},
  north: 360 - AWAY,
  sky: { day: ['#6aa9d2', '#e9f0ee'], night: ['#0a1030', '#2b3f66'] },
  air: ['wind', 'lapping', 'bells'],
  nearby: { cave: 'ghost', pulpit: 'eagle', road: 'car', landa: 'goats', cinema: 'crowd' },
  build(world) {
    const { kit, root, every, locate } = world
    kit.island(root, { r: R, squeeze: OVAL, top: kit.water('#1f6a8a', '#6fbdcb'), soil: '#7d6a5c', rock: '#77716f' })
    const look = { perKm: 0.85, rise: 3.4, rim: R - 0.05, squeeze: OVAL, center: [59.0045, 6.378] as [number, number], bank: 0.12, away: AWAY, soft: 1, slope: 1.6 }, raw = readRelief(data as ReliefData, look)

    // ---------- the ground, with a little help ----------
    // The real fjord is about a kilometre wide and forty long. At this size it would be a crack, so it is opened to about three times that. The cliffs are higher as well: they feel that way.
    const FJORD: [x: number, z: number, w: number][] = ([[58.86, 5.93, 2.3], [58.893, 6.03, 1.9], [58.925, 6.1, 1.6], [58.958, 6.155, 1.6], [58.983, 6.2, 1.75], [58.998, 6.3, 1.7], [59.012, 6.4, 1.6], [59.026, 6.5, 1.5], [59.043, 6.58, 1.5], [59.052, 6.632, 1.25]] as const).map(([a, b, w]) => [...raw.at(a, b), w])
    const wet = (x: number, z: number) => { let m = 99; for (let i = 1; i < FJORD.length; i++) { const [a, b, w] = FJORD[i - 1], [c, d, w2] = FJORD[i], u = c - a, v = d - b, k = Math.min(1, Math.max(0, ((x - a) * u + (z - b) * v) / (u * u + v * v))); m = Math.min(m, Math.hypot(x - a - u * k, z - b - v * k) - lerp(w, w2, k)) } return m } // below zero is fjord
    /** A spot on the bank next to a real place: `side` -1 is the left bank, 1 the right one, `off` how far from the water. */
    const bank = (lat: number, lon: number, side: number, off: number): P2 => { const [, z] = raw.at(lat, lon); let x = FJORD.reduce((b, p) => (Math.abs(p[1] - z) < Math.abs(b[1] - z) ? p : b))[0]; while (wet(x, z) < off) x += side * 0.05; return [x, z] }
    const PUL = bank(58.984, 6.195, -1, -0.25), KJE = bank(59.034, 6.565, 1, 0.75), FLO = bank(59.012, 6.415, 1, 0.55), CAVE = bank(58.947, 6.13, -1, 0.28), LANDA = bank(58.905, 6.05, 1, 2.6), END = FJORD[FJORD.length - 1]
    const DEN: P2 = [CAVE[0] + 0.55, CAVE[1] - 0.1], FACE = 1.1, mid = (z: number) => { const i = Math.min(FJORD.length - 1, Math.max(1, FJORD.findIndex((p) => p[1] < z))), [a, b] = FJORD[i - 1], [c, d] = FJORD[i]; return lerp(a, c, (b - z) / (b - d)) } // the middle of the fjord
    const sites: Record<'pulpit' | 'kjerag' | 'stairs', Site> = { pulpit: { to: PUL, turn: 0.38, size: 0.74 }, kjerag: { to: KJE, turn: 0.1, size: 0.66 }, stairs: { to: FLO, turn: -0.75, size: 0.66 } }
    const CRACK = ((a: number, b: number, t: number): P2 => { const l = Math.hypot(a, b); return [(a * Math.cos(t) + b * Math.sin(t)) / l, (b * Math.cos(t) - a * Math.sin(t)) / l] })(5.3, -2.35, sites.kjerag.turn)
    const ROAD: P2 = [END[0] - 0.1, END[1] - 1.75], WIDE = 1.75, DEEP = 4.1, HIGH = 3.5
    // The road over the bridge gets a gentle cutting through the hills at Oanes.
    const RYX = lerp(FJORD[1][0], FJORD[2][0], 0.62), RYZ = lerp(FJORD[1][1], FJORD[2][1], 0.62), foot = (s: number): P2 => [RYX + s * 4.8 * Math.cos(0.12), RYZ - s * 4.8 * Math.sin(0.12)]
    const OANES: P2[] = [foot(-1), [-4.05, 17.6], [-4.5, 16.9], [-4.6, 16], [-4.9, 14.9], [-5.4, 13.6], [-6.2, 13.02], [-7.1, 13], [-8.1, 13.6], [-9.3, 14.2], [-11.43, 14.3]], cut = new T.CatmullRomCurve3(OANES.map(([a, b]) => V(a, 0, b))).getSpacedPoints(70)
    /** A flat piece of ground of height h behind a cliff: how far behind it, and how wide. */
    const behind = ({ to: [x, z], turn }: Site, back: number, r: number, h: number): [number, number, number, number] => [x - Math.sin(turn) * back, z - Math.cos(turn) * back, r, h]
    const tables = [behind(sites.pulpit, 3.6, 1.7, KH * 0.74 - 0.12), [KJE[0] + 3.4, KJE[1] - 0.1, 2.1, KH * 0.66 - 0.05], behind(sites.stairs, 1.5, 1, KH * 0.66 - 0.05), [...LANDA, 2.15, 0.3], [CAVE[0] - 1.6, CAVE[1] - 1.2, 1.1, 1.5]] as [number, number, number, number][]
    const shape = (y: number, x: number, z: number) => {
      for (const [a, b, r, h] of tables) y = lerp(y, h, 1 - ramp(Math.hypot(x - a, z - b), r, r + 0.9))
      if (Math.hypot(x - KJE[0] - 2, z - KJE[1]) < 3.3) y = Math.min(y, KH * 0.66 - 0.06)
      // The wall at the end of the fjord, with a strip of flat land for the village of Lysebotn in front.
      const u = Math.abs(x - ROAD[0]), v = (ROAD[1] - z) / DEEP; if (v > -0.5) y = lerp(y, v > 1 ? HIGH - 0.05 : Math.max(0.16, 0.16 + (HIGH - 0.2) * v), (1 - ramp(u, WIDE + 0.25, WIDE + 1.3)) * ramp(v, -0.5, -0.2) * (1 - ramp(v, 1.25, 1.5)))
      if (x < -3 && z > 12) { const d = cut.reduce((m, p) => Math.min(m, Math.hypot(p.x - x, p.z - z)), 9); if (d < 0.9) y = Math.min(d < 0.2 ? Math.max(y, 0.2) : y, 0.36 + 2.2 * ramp(d, 0.18, 0.9)) }
      // Room for the crack at Kjerag, between two crags that bring their own walls.
      const cu = x - KJE[0], cv = z - KJE[1], along = cu * CRACK[0] + cv * CRACK[1], off = Math.abs(cu * CRACK[1] - cv * CRACK[0]); if (along > -1.2 && along < 3.7) y = Math.min(y, lerp(0.1, 9, ramp(off, 0.42, 0.85)) + 3 * ramp(along, 2.9, 3.7))
      const du = x - DEN[0], dv = z - DEN[1]; if (Math.abs(du * Math.cos(FACE) - dv * Math.sin(FACE)) < 0.72 && Math.abs(du * Math.sin(FACE) + dv * Math.cos(FACE) + 0.35) < 0.75) return Math.min(y, -0.2) // nothing grows into the cave
      const w = wet(x, z); return w < 1.4 ? Math.min(y, -0.4 + Math.max(0, w + 0.08) * 4.6) : y
    }
    const land = readRelief(data as ReliefData, { ...look, shape }), { height } = land
    land.build(kit, root, (m, steep, wobble, x, z) => {
      const y = height(x, z), snow = m + 150 * Math.sin(x * 1.1 + z * 0.7) * Math.sin(z * 1.3)
      if (Math.abs(x - ROAD[0]) < WIDE + 0.2 && z < ROAD[1] && z > ROAD[1] - DEEP) return ['#93ab74', '#a3b482', '#b2b594'][Math.floor(wobble * 3)]
      const cu = x - KJE[0], cv = z - KJE[1], along = cu * CRACK[0] + cv * CRACK[1]
      if (steep > 1.5 || (y < 2.6 && along > -1.6 && along < 3.9 && Math.abs(cu * CRACK[1] - cv * CRACK[0]) < 1.1)) return ['#c3b9ac', '#b1a79b', '#cfc6b9', '#a39a90', '#bdb0a2'][Math.floor(wobble * 5)] // the light granite the fjord may be named after
      if (snow > 1010 && y > 1.5) return wobble > 0.5 ? '#f4f8fa' : '#e8eff2'
      if (y > 2.4) return ['#aeb092', '#bcb5a4', '#a2a688'][Math.floor(wobble * 3)]
      return y > 1.2 ? (wobble > 0.5 ? '#8fae6c' : '#9bb077') : wobble > 0.5 ? '#86b862' : '#7bad5a'
    }, 0.16)
    locate(land.locate)

    // ---------- the stories ----------
    rocks(world, 38 / DIST * 0.68, sites)
    cave(world, [DEN[0], 0.06, DEN[1]], 0.85, FACE, mid); hugo(world, [mid(1.8) + 0.45, 1.8], 0.85, [[7.6, 1.15], [5, 0.45], [3.5, -0.1], [1.8, -0.55], [-0.5, -0.42], [-3, -0.05], [-6, 0]].map(([z, o]): P2 => [mid(z) + o, z])); landa(world, [LANDA[0], 0.3, LANDA[1]], 0.85); hairpins(world, ROAD, WIDE, DEEP, HIGH, height)

    // ---------- forest, farms and a waterfall ----------
    const taken: [number, number, number][] = [...tables.map(([a, b, r]): [number, number, number] => [a, b, r * 0.85]), [...PUL, 1.7], [...KJE, 2.6], [...FLO, 1.9], [...CAVE, 1.6], [ROAD[0], ROAD[1] - 2, 2.6], ...[-1, 1].map((s): [number, number, number] => [lerp(FJORD[1][0], FJORD[2][0], 0.62) + s * 3.1, lerp(FJORD[1][1], FJORD[2][1], 0.62), 0.75])]
    const free = (x: number, z: number, r: number) => land.out(x, z) < R - 0.8 && wet(x, z) > r + 0.15 && taken.every(([a, b, c]) => Math.hypot(x - a, z - b) > c + r)
    const wood = (x: number, z: number, r: number, n: number, seed: number, kind: (p: T.Object3D, x: number, z: number, h: number, y: number) => unknown = kit.spruce) => kit.forest(root, x, z, r, n, { height, kind, seed, size: 0.62, skip: (u, v) => { const h = height(u, v); return h < 0.15 || h > 2.6 || !land.level(u, v, 0.16, 0.42) || !free(u, v, 0.15) } })
    let built = 0; const farm = (x: number, z: number, n: number, seed: number) => { for (let i = 0, k = 0; i < 80 && k < n; i++) { const a = i * 2.4, d = 0.28 * Math.sqrt(i * 1.6), u = x + Math.cos(a) * d, v = z + Math.sin(a) * d; if (!land.level(u, v, 0.28, 0.13) || height(u, v) > 0.9 || !free(u, v, 0.32)) continue; kit.house(root, ['#f7f4ec', '#c8553d', '#f4efe2', '#e6c36a', '#8fb0c4'][(built + i) % 5], u, v, { w: 0.42, d: 0.5, h: 0.36, y: height(u, v) - 0.06, turn: 0.6 * (dice(i, seed) - 0.5), chimney: i % 2 === 0, roof: ['#b5563c', '#6a5550', '#5f6b78'][i % 3] }); taken.push([u, v, 0.34]); k++; built++ } }
    // The road over the bridge: from Jørpeland, across the headland at Oanes, and on past Landa.
    for (const line of [OANES, [foot(1), [7.2, 16.75], [8.2, 17.25], [8.97, 17.9]]] as P2[][]) { const { curve } = trail(kit, root, '#5f646c', line, 0.2, height, 0.05); for (const v of curve.getSpacedPoints(24)) taken.push([v.x, v.z, 0.16]) }
    for (const s of [-1, 1]) for (const k of [2.4, 3.2, 4, 4.6]) taken.push([RYX + s * k, RYZ - s * k * 0.12, 0.85])
    const mouthL: P2 = [-3.6, 16.2], mouthR: P2 = [6.9, 16.1], inner = bank(58.935, 6.11, 1, 1); farm(...mouthL, 6, 1); farm(...mouthR, 5, 2); farm(...inner, 3, 3); farm(bank(58.93, 6.1, -1, 1)[0], bank(58.93, 6.1, -1, 1)[1], 4, 4)
    for (const [x, z, r, n, s] of [[-6, 13, 5, 80, 1], [6.5, 10, 4, 60, 2], [-8.5, 5, 4.5, 60, 3], [8.5, 2, 4.5, 60, 4], [-7.5, -4, 4, 46, 5], [-7, -11, 4, 36, 6], [7.5, -14, 3.5, 26, 7]]) wood(x, z, r, n, s)
    wood(-3.5, 15, 3, 24, 8, kit.tree); wood(4.5, 13, 3, 24, 9, kit.tree)
    // Lysebotn, at the end, waits for whoever comes down.
    for (const [a, c, i] of [[-1.62, '#c8553d', 0], [-0.95, '#f7f4ec', 1], [0.95, '#e6c36a', 2], [1.62, '#f7f4ec', 3]] as const) kit.house(root, c, ROAD[0] + a, ROAD[1] + 0.33, { w: 0.36, d: 0.4, h: 0.3, y: height(ROAD[0] + a, ROAD[1] + 0.33) - 0.05, turn: 0.2 * (i - 1.5), chimney: false })
    const fall = (lat: number, lon: number, side: number) => { const [x, z] = bank(lat, lon, side, 0); let far = 0.3; while (far < 1.7 && height(x + side * (far + 0.08), z) > height(x + side * far, z) + 0.02) far += 0.08; const run = Array.from({ length: 16 }, (_, i): P2 => [x + side * (far - (far + 0.05) * (i / 15)), z + 0.05 * Math.sin(i * 0.9) * (1 - i / 15)]); /* from the edge of the cliff straight down */ for (const [w, o, c] of [[0.2, 0, '#dff1f6'], [0.09, 0.03, '#ffffff']] as const) trail(kit, root, c, run.map(([a, b]): P2 => [a, b + o]), w, height, 0.05 + o); for (let i = 0; i < 4; i++) kit.ball(root, '#ffffff', 0.13, x - side * 0.05 + 0.1 * (dice(i, 1) - 0.5), 0.02, z + (i - 1.5) * 0.11, 0.06) }
    fall(59.0, 6.32, -1); fall(59.02, 6.46, -1); fall(58.99, 6.26, 1)

    // The bridge at the mouth: everybody who comes by boat goes under it.
    const bz = lerp(FJORD[1][1], FJORD[2][1], 0.62), half = 2.5, deck = 1, ry = kit.group(root, lerp(FJORD[1][0], FJORD[2][0], 0.62), 0, bz); ry.rotation.y = 0.12
    kit.box(ry, '#e4e6e5', half * 2 + 1.6, 0.09, 0.34, 0, deck, 0); kit.box(ry, '#5f646c', half * 2 + 1.6, 0.012, 0.26, 0, deck + 0.09, 0); for (const s of [-1, 1]) { for (const v of [-0.17, 0.17]) { kit.box(ry, '#f1f2f0', 0.12, 2.35, 0.08, s * (half - 0.75), 0, v); const c = (k: number): [number, number, number] => [s * (half - 0.75) * k, deck + 0.22 + 1.1 * k * k, v]; kit.tube(ry, '#f1f2f0', [c(0), c(0.35), c(0.7), c(1)], 0.018); kit.rod(ry, '#f1f2f0', c(1), [s * (half + 0.75), deck + 0.08, v], 0.018); for (const k of [0.2, 0.4, 0.6, 0.8]) kit.rod(ry, '#f1f2f0', [c(k)[0], deck + 0.08, v], c(k), 0.008) } kit.box(ry, '#f1f2f0', 0.12, 0.08, 0.42, s * (half - 0.75), 2.2, 0); kit.box(ry, '#d3d1c9', 0.8, deck, 0.4, s * (half + 0.6), 0, 0)
      // And down to the ground on the other side of the pillar.
      const a = s * (half + 0.78), b = s * 4.86, low = Math.max(0.08, height(...foot(s))) + 0.05; kit.cut(ry, '#d3d1c9', [[a, -0.05], [b, -0.05], [b, low - 0.012], [a, deck + 0.085]], 0.38); const l = kit.box(ry, '#5f646c', Math.hypot(b - a, deck + 0.09 - low), 0.02, 0.26, (a + b) / 2, (deck + 0.09 + low) / 2 - 0.005, 0); l.rotation.z = Math.atan2(low - deck - 0.09, Math.abs(b - a)) * s }

    // ---------- on the water and in the air ----------
    // One long loop: in on the right, out on the left, clear of the cave, the poet and the quay at Flørli. The two only meet where there is room.
    const LANE: [z: number, coming: number, going: number][] = [[19.6, 0.55, -0.55], [17.1, 0.6, -0.3], [15.3, 0.9, 0.3], [13, 0.95, 0.4], [11, 1, 0.65], [8.7, 1.05, 1.05], [7, 0.6, 0.6], [5, -0.1, -0.1], [3.5, -0.7, -0.7], [1.8, -1.12, -1.12], [-0.5, -1.02, -1.02], [-3, -0.62, -0.62], [-5.2, -0.3, -0.6], [-7.5, 0.35, -0.45], [-10.4, 0.4, -0.4], [-12, 0.36, -0.36]]
    const loop = new T.CatmullRomCurve3([V(mid(20.2), 0, 20.2), ...LANE.map(([z, o]) => V(mid(z) + o, 0, z)), V(mid(-12.4), 0, -12.4), ...[...LANE].reverse().map(([z, , o]) => V(mid(z) + o, 0, z))], true, 'centripetal'); loop.arcLengthDivisions = 800
    const boats = [ferry(kit, root), ferry(kit, root, '#f4f6f5')], small = [kit.boat(root, 0, 0, { len: 0.6, color: '#c8372d' }), kit.boat(root, 0, 0, { len: 0.5, color: '#2f6f9e' })], p = V(), q = V(); boats.forEach((b) => b.scale.setScalar(0.72))
    const goats = [0, 1, 2, 3].map((i) => { const g = sheep(kit, root, ['#f1ece0', '#d9cdb8', '#8a7a68', '#f1ece0'][i]); g.scale.setScalar(0.62); const a = CAVE[0] - 0.5 - i * 0.42, b = CAVE[1] - 1.5 - 0.35 * (i % 2); g.position.set(a, height(a, b), b); g.rotation.y = i * 1.7; return g })
    const seals = [0, 1, 2].map((i) => { const [x, z] = bank(59.0215, 6.47, 1, -0.42), g = kit.live(root, x + (i - 1) * 0.12, 0, z + (i - 1) * 0.5); kit.ball(g, '#a39b93', 0.24, 0, 0, 0, 0.09, 0.17); const s = kit.live(g, 0, 0.1, 0); kit.ball(s, ['#6d6a70', '#8b8788', '#5b5860'][i], 0.17, 0, 0.03, 0, 0.06, 0.07); kit.ball(s, ['#6d6a70', '#8b8788', '#5b5860'][i], 0.055, 0.16, 0.08, 0); s.rotation.y = i * 1.3 - 2; return s })
    // The path to the Pulpit, with the queue of the day.
    const start = bank(58.965, 6.16, -1, 1.7), goal: P2 = [PUL[0] - Math.sin(0.38) * 3.4, PUL[1] - Math.cos(0.38) * 3.4], path = trail(kit, root, '#c9b48c', [start, [start[0] - 1, start[1] - 2], [goal[0] - 1.1, goal[1] + 1.2], goal], 0.09, height, 0.035).curve, walkers = ['#e8402f', '#f2c23a', '#3f8fbf', '#8a5a9e', '#5b9a63'].map((c, i) => { const d = kit.live(root); kit.lathe(d, c, [[0, 0], [0.06, 0], [0.05, 0.13], [0, 0.17]], 0, 0, 0, 8); kit.ball(d, '#f0c09a', 0.045, 0, 0.21, 0); return { d, i } })
    const gulls = [0, 1, 2, 3].map((i) => kit.gull(root, 0, 3, 0, 0.8 + i * 0.05)), clouds = ([[-9, 6.6, -13, 1.1], [9, 6.9, -10, 1.2], [0.5, 7.6, -20, 1.2]] as const).map(([x, y, z, s]) => ({ g: kit.cloud(root, x, y, z, s), x }))
    every((t) => {
      boats.forEach((b, i) => { const k = (t / 140 + 0.06 + i * 0.15) % 1; loop.getPointAt(k, p); loop.getTangentAt(k, q); b.position.set(p.x, 0.012 * Math.sin(t * 1.4 + i), p.z); b.rotation.y = Math.atan2(-q.z, q.x) })
      // One goes round in the open water, the other lies still under Kjerag and fishes.
      small.forEach((b, i) => { const a = i ? 0.3 * Math.sin(t * 0.2) : t * 0.2, c: P2 = i ? [mid(-6.6) + 0.95, -6.6] : [0.1, 18.8], r = i ? 0.1 : 0.45; b.position.set(c[0] + Math.cos(a) * r, 0.012 * Math.sin(t * 2 + i), c[1] + Math.sin(a) * r); b.rotation.y = i ? 1.3 + 0.2 * a : -a - Math.PI / 2 })
      walkers.forEach(({ d, i }) => { const k = (t * 0.018 + i * 0.4) % 2, f = k < 1 ? k : 2 - k; path.getPointAt(f, p); path.getTangentAt(f, q); const o = (k < 1 ? 0.08 : -0.08) * Math.min(1, 12 * f, 12 * (1 - f)); p.x += q.z * o; p.z -= q.x * o; d.position.set(p.x, height(p.x, p.z) + 0.03 + 0.03 * Math.abs(Math.sin(t * 7 + i)), p.z) })
      goats.forEach((g, i) => (g.rotation.z = -0.2 * Math.max(0, Math.sin(t * 0.8 + i * 1.7)))); seals.forEach((s, i) => (s.rotation.z = 0.12 * Math.max(0, Math.sin(t * 0.9 + i * 2))))
      gulls.forEach((g, i) => { const c = FJORD[3 + i], a = t * 0.35 + i * 1.9, r = i === 1 ? 0.7 : 0.85 + i * 0.1; g.position.set(c[0] + (i === 1 ? 0.7 : 0) + Math.cos(a) * r, 2.3 + 0.4 * i, c[1] + Math.sin(a) * r * 1.4); g.rotation.y = -a - Math.PI / 2; g.flap(t * 7 + i) })
      clouds.forEach(({ g, x }, i) => (g.position.x = x + 0.7 * Math.sin(t * 0.08 + i * 2)))
    })
  },
})
