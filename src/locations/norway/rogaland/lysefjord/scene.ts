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
    const PUL = bank(58.984, 6.195, -1, -0.25), KJE = bank(59.034, 6.565, 1, 0.75), FLO = bank(59.012, 6.415, 1, 0.55), CAVE = bank(58.958, 6.15, -1, 0.28), LANDA = bank(58.905, 6.05, 1, 2.6), END = FJORD[FJORD.length - 1]
    const sites: Record<'pulpit' | 'kjerag' | 'stairs', Site> = { pulpit: { to: PUL, turn: 0.38, size: 0.74 }, kjerag: { to: KJE, turn: 0.1, size: 0.66 }, stairs: { to: FLO, turn: -0.75, size: 0.66 } }
    const CRACK = ((a: number, b: number, t: number): P2 => { const l = Math.hypot(a, b); return [(a * Math.cos(t) + b * Math.sin(t)) / l, (b * Math.cos(t) - a * Math.sin(t)) / l] })(5.3, -2.35, sites.kjerag.turn)
    const ROAD: P2 = [END[0] - 0.1, END[1] - 1.75], WIDE = 1.75, DEEP = 4.1, HIGH = 3.5
    /** A flat piece of ground of height h behind a cliff: how far behind it, and how wide. */
    const behind = ({ to: [x, z], turn }: Site, back: number, r: number, h: number): [number, number, number, number] => [x - Math.sin(turn) * back, z - Math.cos(turn) * back, r, h]
    const tables = [behind(sites.pulpit, 3.6, 1.7, KH * 0.74 - 0.12), [KJE[0] + 3.4, KJE[1] - 0.1, 2.1, KH * 0.66 - 0.05], behind(sites.stairs, 1.5, 1, KH * 0.66 - 0.05), [...LANDA, 2.15, 0.3], [CAVE[0] - 1.6, CAVE[1] - 1.2, 1.1, 1.5]] as [number, number, number, number][]
    const shape = (y: number, x: number, z: number) => {
      for (const [a, b, r, h] of tables) y = lerp(y, h, 1 - ramp(Math.hypot(x - a, z - b), r, r + 0.9))
      if (Math.hypot(x - KJE[0] - 2, z - KJE[1]) < 3.3) y = Math.min(y, KH * 0.66 - 0.06)
      // The wall at the end of the fjord, with a strip of flat land for the village of Lysebotn in front.
      const u = Math.abs(x - ROAD[0]), v = (ROAD[1] - z) / DEEP; if (v > -0.5) y = lerp(y, v > 1 ? HIGH - 0.05 : Math.max(0.16, 0.16 + (HIGH - 0.2) * v), (1 - ramp(u, WIDE + 0.25, WIDE + 1.3)) * ramp(v, -0.5, -0.2) * (1 - ramp(v, 1.25, 1.5)))
      // Room for the crack at Kjerag, between two crags that bring their own walls.
      const cu = x - KJE[0], cv = z - KJE[1], along = cu * CRACK[0] + cv * CRACK[1], off = Math.abs(cu * CRACK[1] - cv * CRACK[0]); if (along > -1.2 && along < 3.7) y = Math.min(y, lerp(0.1, 9, ramp(off, 0.42, 0.85)) + 3 * ramp(along, 2.9, 3.7))
      const w = wet(x, z); return w < 1.4 ? Math.min(y, -0.4 + Math.max(0, w + 0.08) * 4.6) : y
    }
    const land = readRelief(data as ReliefData, { ...look, shape }), { height } = land
    land.build(kit, root, (m, steep, wobble, x, z) => {
      const y = height(x, z), snow = m + 150 * Math.sin(x * 1.1 + z * 0.7) * Math.sin(z * 1.3)
      if (Math.abs(x - ROAD[0]) < WIDE + 0.2 && z < ROAD[1] && z > ROAD[1] - DEEP) return ['#93ab74', '#a3b482', '#b2b594'][Math.floor(wobble * 3)]
      if (steep > 1.5) return ['#c3b9ac', '#b1a79b', '#cfc6b9', '#a39a90', '#bdb0a2'][Math.floor(wobble * 5)] // the light granite the fjord may be named after
      if (snow > 1010 && y > 1.5) return wobble > 0.5 ? '#f4f8fa' : '#e8eff2'
      if (y > 2.4) return ['#aeb092', '#bcb5a4', '#a2a688'][Math.floor(wobble * 3)]
      return y > 1.2 ? (wobble > 0.5 ? '#8fae6c' : '#9bb077') : wobble > 0.5 ? '#86b862' : '#7bad5a'
    }, 0.16)
    locate(land.locate)

    // ---------- the stories ----------
    rocks(world, 38 / DIST * 0.68, sites)
    cave(world, [CAVE[0] + 0.55, 0.06, CAVE[1] - 0.1], 0.85, 1); hugo(world, [(FJORD[5][0] + FJORD[6][0]) / 2, (FJORD[5][1] + FJORD[6][1]) / 2 + 0.6], 0.85); landa(world, [LANDA[0], 0.3, LANDA[1]], 0.85); hairpins(world, ROAD, WIDE, DEEP, HIGH, height)

    // ---------- forest, farms and a waterfall ----------
    const taken: [number, number, number][] = [...tables.map(([a, b, r]): [number, number, number] => [a, b, r * 0.85]), [...PUL, 1.7], [...KJE, 2.6], [...FLO, 1.9], [...CAVE, 1.6], [ROAD[0], ROAD[1] - 2, 2.6], ...[-1, 1].map((s): [number, number, number] => [lerp(FJORD[1][0], FJORD[2][0], 0.62) + s * 3.1, lerp(FJORD[1][1], FJORD[2][1], 0.62), 0.75])]
    const free = (x: number, z: number, r: number) => land.out(x, z) < R - 0.8 && wet(x, z) > r + 0.15 && taken.every(([a, b, c]) => Math.hypot(x - a, z - b) > c + r)
    const wood = (x: number, z: number, r: number, n: number, seed: number, kind: (p: T.Object3D, x: number, z: number, h: number, y: number) => unknown = kit.spruce) => kit.forest(root, x, z, r, n, { height, kind, seed, size: 0.62, skip: (u, v) => { const h = height(u, v); return h < 0.15 || h > 2.6 || !land.level(u, v, 0.16, 0.42) || !free(u, v, 0.15) } })
    let built = 0; const farm = (x: number, z: number, n: number, seed: number) => { for (let i = 0, k = 0; i < 80 && k < n; i++) { const a = i * 2.4, d = 0.28 * Math.sqrt(i * 1.6), u = x + Math.cos(a) * d, v = z + Math.sin(a) * d; if (!land.level(u, v, 0.28, 0.13) || height(u, v) > 0.9 || !free(u, v, 0.32)) continue; kit.house(root, ['#f7f4ec', '#c8553d', '#f4efe2', '#e6c36a', '#8fb0c4'][(built + i) % 5], u, v, { w: 0.42, d: 0.5, h: 0.36, y: height(u, v) - 0.06, turn: 0.6 * (dice(i, seed) - 0.5), chimney: i % 2 === 0, roof: ['#b5563c', '#6a5550', '#5f6b78'][i % 3] }); taken.push([u, v, 0.34]); k++; built++ } }
    const mouthL = bank(58.9, 6.02, -1, 1.2), mouthR = bank(58.915, 6.075, 1, 0.8), mid = bank(58.935, 6.11, 1, 1); farm(...mouthL, 6, 1); farm(...mouthR, 5, 2); farm(...mid, 3, 3); farm(bank(58.93, 6.1, -1, 1)[0], bank(58.93, 6.1, -1, 1)[1], 4, 4)
    for (const [x, z, r, n, s] of [[-6, 13, 5, 80, 1], [6.5, 10, 4, 60, 2], [-8.5, 5, 4.5, 60, 3], [8.5, 2, 4.5, 60, 4], [-7.5, -4, 4, 46, 5], [-7, -11, 4, 36, 6], [7.5, -14, 3.5, 26, 7]]) wood(x, z, r, n, s)
    wood(-3.5, 15, 3, 24, 8, kit.tree); wood(4.5, 13, 3, 24, 9, kit.tree)
    // Lysebotn, at the end, waits for whoever comes down.
    for (const [a, c, i] of [[-1.35, '#c8553d', 0], [-0.8, '#f7f4ec', 1], [0.9, '#e6c36a', 2], [1.45, '#f7f4ec', 3]] as const) kit.house(root, c, ROAD[0] + a, ROAD[1] + 0.33, { w: 0.36, d: 0.4, h: 0.3, y: height(ROAD[0] + a, ROAD[1] + 0.33) - 0.05, turn: 0.2 * (i - 1.5), chimney: false })
    const fall = (lat: number, lon: number, side: number) => { const [x, z] = bank(lat, lon, side, 0), run = Array.from({ length: 16 }, (_, i): P2 => [x + side * (1.9 - 1.95 * (i / 15)), z + 0.16 * Math.sin(i * 0.9) * (1 - i / 15)]); for (const [w, o, c] of [[0.2, 0, '#dff1f6'], [0.09, 0.03, '#ffffff']] as const) trail(kit, root, c, run.map(([a, b]): P2 => [a, b + o]), w, height, 0.05 + o); for (let i = 0; i < 4; i++) kit.ball(root, '#ffffff', 0.13, x - side * 0.05 + 0.1 * (dice(i, 1) - 0.5), 0.02, z + (i - 1.5) * 0.11, 0.06) }
    fall(59.0, 6.32, -1); fall(59.02, 6.46, -1); fall(58.99, 6.26, 1)

    // The bridge at the mouth: everybody who comes by boat goes under it.
    const bz = lerp(FJORD[1][1], FJORD[2][1], 0.62), half = 2.5, deck = 1, ry = kit.group(root, lerp(FJORD[1][0], FJORD[2][0], 0.62), 0, bz); ry.rotation.y = 0.12
    kit.box(ry, '#e4e6e5', half * 2 + 1.6, 0.09, 0.34, 0, deck, 0); kit.box(ry, '#5f646c', half * 2 + 1.6, 0.012, 0.26, 0, deck + 0.09, 0); for (const s of [-1, 1]) { for (const v of [-0.17, 0.17]) { kit.box(ry, '#f1f2f0', 0.12, 2.35, 0.08, s * (half - 0.75), 0, v); const c = (k: number): [number, number, number] => [s * (half - 0.75) * k, deck + 0.22 + 1.1 * k * k, v]; kit.tube(ry, '#f1f2f0', [c(0), c(0.35), c(0.7), c(1)], 0.018); kit.rod(ry, '#f1f2f0', c(1), [s * (half + 0.75), deck + 0.08, v], 0.018); for (const k of [0.2, 0.4, 0.6, 0.8]) kit.rod(ry, '#f1f2f0', [c(k)[0], deck + 0.08, v], c(k), 0.008) } kit.box(ry, '#f1f2f0', 0.12, 0.08, 0.42, s * (half - 0.75), 2.2, 0); kit.box(ry, '#d3d1c9', 0.8, deck, 0.4, s * (half + 0.6), 0, 0) }

    // ---------- on the water and in the air ----------
    const lane = (off: number) => new T.CatmullRomCurve3(FJORD.slice(1).map(([x, z]) => V(x + off, 0, z))), ways = [lane(0.55), lane(-0.6)], boats = [ferry(kit, root), ferry(kit, root, '#f4f6f5')], small = [kit.boat(root, 0, 0, { len: 0.6, color: '#c8372d' }), kit.boat(root, 0, 0, { len: 0.5, color: '#2f6f9e' })], p = V(), q = V(); boats.forEach((b) => b.scale.setScalar(0.72))
    const goats = [0, 1, 2, 3].map((i) => { const g = sheep(kit, root, ['#f1ece0', '#d9cdb8', '#8a7a68', '#f1ece0'][i]); g.scale.setScalar(0.62); const a = CAVE[0] - 0.5 - i * 0.42, b = CAVE[1] - 1.5 - 0.35 * (i % 2); g.position.set(a, height(a, b), b); g.rotation.y = i * 1.7; return g })
    const seals = [0, 1, 2].map((i) => { const [x, z] = bank(59.004, 6.34, 1, -0.45), g = kit.live(root, x + (i - 1) * 0.12, 0, z + (i - 1) * 0.5); kit.ball(g, '#a39b93', 0.24, 0, 0, 0, 0.09, 0.17); const s = kit.live(g, 0, 0.1, 0); kit.ball(s, ['#6d6a70', '#8b8788', '#5b5860'][i], 0.17, 0, 0.03, 0, 0.06, 0.07); kit.ball(s, ['#6d6a70', '#8b8788', '#5b5860'][i], 0.055, 0.16, 0.08, 0); s.rotation.y = i * 1.3 - 2; return s })
    // The path to the Pulpit, with the queue of the day.
    const start = bank(58.965, 6.16, -1, 1.7), goal: P2 = [PUL[0] - Math.sin(0.38) * 3.4, PUL[1] - Math.cos(0.38) * 3.4], path = new T.CatmullRomCurve3([V(start[0], 0, start[1]), V(start[0] - 1, 0, start[1] - 2), V(goal[0] - 1.1, 0, goal[1] + 1.2), V(goal[0], 0, goal[1])]), walkers = ['#e8402f', '#f2c23a', '#3f8fbf', '#8a5a9e', '#5b9a63'].map((c, i) => { const d = kit.live(root); kit.lathe(d, c, [[0, 0], [0.06, 0], [0.05, 0.13], [0, 0.17]], 0, 0, 0, 8); kit.ball(d, '#f0c09a', 0.045, 0, 0.21, 0); return { d, i } })
    const gulls = [0, 1, 2, 3].map((i) => kit.gull(root, 0, 3, 0, 0.8 + i * 0.05)), clouds = ([[-9, 6.6, -13, 1.1], [9, 6.9, -10, 1.2], [0.5, 7.6, -20, 1.2]] as const).map(([x, y, z, s]) => ({ g: kit.cloud(root, x, y, z, s), x }))
    every((t) => {
      boats.forEach((b, i) => { const a = t * 0.045 + i * 2.6, k = 0.5 - 0.485 * Math.cos(a), s = Math.sin(a) > 0 ? 1 : -1; ways[(i + (s > 0 ? 0 : 1)) % 2].getPointAt(k, p); ways[0].getTangentAt(k, q); const [cx] = p.toArray(), turn = Math.min(1, Math.abs(Math.sin(a)) * 5); ways[0].getPointAt(k, p); const right = p.x; ways[1].getPointAt(k, p); b.position.set(lerp((right + p.x) / 2, cx, turn), 0.012 * Math.sin(t * 1.4 + i), p.z); b.rotation.y = Math.atan2(-q.z * s, q.x * s) })
      small.forEach((b, i) => { const a = t * 0.16 + i * 3, c = i ? FJORD[7] : FJORD[1]; b.position.set(c[0] + Math.cos(a) * 0.5, 0.012 * Math.sin(t * 2 + i), c[1] + Math.sin(a) * 1.1); b.rotation.y = -Math.atan2(Math.cos(a) * 1.1, -Math.sin(a) * 0.5) })
      walkers.forEach(({ d, i }) => { const k = (t * 0.018 + i * 0.4) % 2, f = k < 1 ? k : 2 - k; path.getPointAt(f, p); d.position.set(p.x, height(p.x, p.z) + 0.03 * Math.abs(Math.sin(t * 7 + i)), p.z) })
      goats.forEach((g, i) => (g.rotation.z = -0.2 * Math.max(0, Math.sin(t * 0.8 + i * 1.7)))); seals.forEach((s, i) => (s.rotation.z = 0.12 * Math.max(0, Math.sin(t * 0.9 + i * 2))))
      gulls.forEach((g, i) => { const c = FJORD[3 + i], a = t * 0.35 + i * 1.9, r = 1.1 + i * 0.12; g.position.set(c[0] + Math.cos(a) * r, 2.3 + 0.4 * i, c[1] + Math.sin(a) * r * 1.4); g.rotation.y = -a - Math.PI / 2; g.flap(t * 7 + i) })
      clouds.forEach(({ g, x }, i) => (g.position.x = x + 0.7 * Math.sin(t * 0.08 + i * 2)))
    })
  },
})
