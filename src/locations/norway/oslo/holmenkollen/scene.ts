import * as T from 'three'
import { defineScene } from '@/core/types'
import { carries } from '@/core/voyage'
import { known } from '@/engine/answers'
import { TAU, boing, dice, hold, hop, inReach, lerp, part, pop, ramp } from '@/engine/ease'
import { map } from '@/engine/geo'
import { onRails } from '@/engine/lane'
import { PALE_SNOW, outskirts } from '@/engine/outskirts'
import type { P2, P3 } from '@/engine/kit'
import * as vehicles from '@/locations/norway/vehicles'
import { landmarks } from '../landmarks'
import place from './location'

type Cue = [at: number, run: () => void]

// North is -z. The ski jump runs from west-north-west down to east-south-east, the stadium lies north of it, the troll
// sits at the end of the outrun, and the metro goes all the way round the west side to get up to Frognerseteren.
const LAT = 59.9642, LON = 10.6685, KM = 36, NEAR = 0.3, FAR = 0.14, SHIFT = 4
const at = map({ center: [LAT, LON], perKm: KM, near: NEAR, far: FAR, shift: [0, SHIFT] })

/** Metres above the sea, on a grid of real coordinates (rows go north). */
const LATS = [59.95, 59.953, 59.956, 59.959, 59.961, 59.963, 59.9645, 59.966, 59.969, 59.972, 59.975, 59.978, 59.981, 59.984]
const LONS = [10.65, 10.656, 10.66, 10.664, 10.668, 10.672, 10.677, 10.683, 10.69]
const METRES = [
  [155, 154, 141, 137, 132, 132, 129, 124, 142], [151, 159, 159, 168, 163, 149, 136, 127, 151], [152, 170, 200, 202, 218, 226, 199, 162, 179],
  [163, 212, 245, 264, 269, 275, 253, 209, 187], [196, 226, 283, 322, 313, 324, 281, 232, 209], [217, 259, 306, 354, 321, 334, 302, 244, 224],
  [247, 289, 315, 366, 339, 339, 307, 262, 239], [275, 325, 323, 372, 355, 359, 305, 269, 256], [328, 380, 388, 408, 402, 391, 341, 302, 273],
  [387, 449, 461, 460, 445, 425, 366, 349, 298], [431, 477, 490, 502, 487, 462, 414, 377, 349], [411, 450, 483, 486, 473, 446, 452, 425, 388],
  [344, 434, 444, 468, 491, 478, 477, 469, 398], [312, 418, 469, 495, 516, 495, 494, 475, 430],
]
/** The real height under a spot on the toy map. */
const metres = (x: number, z: number) => {
  const dz = z - SHIFT, d = Math.hypot(x, dz) / KM, k = d > NEAR ? (NEAR + (d - NEAR) / FAR) / d : 1
  const find = (list: number[], v: number) => { const c = Math.min(list[list.length - 1] - 1e-6, Math.max(list[0], v)); let i = 0; while (list[i + 1] <= c) i++; return [i, (c - list[i]) / (list[i + 1] - list[i])] }
  const [i, a] = find(LATS, LAT - ((dz / KM) * k) / 110.57), [j, b] = find(LONS, LON + ((x / KM) * k) / (111.32 * Math.cos((LAT * Math.PI) / 180)))
  return lerp(lerp(METRES[i][j], METRES[i][j + 1], b), lerp(METRES[i + 1][j], METRES[i + 1][j + 1], b), a)
}

export default defineScene(place, {
  view: { yaw: -16, pitch: 26, distance: 63, target: [-2.8, 4.8, 0], portrait: { yaw: -16, pitch: 37, distance: 55, target: [-0.6, 7.6, 0] } },
  sky: { day: ['#4b8fcb', '#c3dcec'] },
  build({ kit, root, sound, sparks, secret, act, every, beyond, waters }) {
    const R = 18.5, WIDE = 23.5, SNOW = '#f4f8fb', BLUE = '#d3e3ee', TRACK = '#b9d2e2', WOOD = '#6e3d28', DARK = '#43251b', GOLD = '#dfa84c'
    kit.island(root, { r: WIDE, top: '#edf4f8', soil: '#8a6a55' })

    // ==================== the lie of the land ====================
    /** The jump lives in a group of its own: +z runs down the hill, y is measured from the outrun. */
    const JT = at.turn([59.96495, 10.66451], [59.96327, 10.67029]), JK = 0.95, JY = 2.7
    const [mx, mz] = at(59.96411, 10.6674), JO: P2 = [mx + 2.5 * JK * Math.sin(JT), mz + 2.5 * JK * Math.cos(JT)]
    const land: P2[] = [[-5.2, 4.25], [-4.4, 4.05], [-3.4, 3.62], [-2.3, 2.95], [-1.1, 2.1], [0, 1.32], [1.1, 0.72], [2.2, 0.36], [3.4, 0.2], [4.9, 0.14]]
    /** How high the landing hill is at `z`. */
    const slope = (z: number) => { const i = land.findIndex(([a]) => a > z); if (i < 1) return i === 0 ? land[0][1] : 0.14; const [a, b] = land[i - 1], [c, d] = land[i]; return lerp(b, d, (z - a) / (c - a)) }
    const MAST: P2 = [0.4, -16.9], ROYAL: P2 = [2.2, 2.6] // the tower on the highest hill, and the king on his plinth
    /** Level ground where people need it: x, z, height, radius, and how softly it ends. */
    const pads: [x: number, z: number, y: number, r: number, soft: number][] = [[...at(59.9652, 10.6685), 4.7, 2.8, 1.8], [7.2, 7.2, 3, 1.3, 1.2], [-4.6, 10.4, 2.75, 1.8, 2.6], [-0.2, 12, 2.3, 1.8, 2], [-5.9, 5.6, 4.1, 2.1, 1.3], [...at(59.96565, 10.6724), 4.5, 1.9, 1.6], [-1.6, -7.6, 5.7, 2.2, 1.6], [...at(59.9777, 10.6775), 6.9, 2.2, 1.5], [MAST[0], MAST[1] + 0.5, 8, 1.3, 1.4], [8, -9.7, 5.3, 0.7, 0.9], [ROYAL[0], ROYAL[1], 4.5, 0.9, 0.9], [-10.9, 9.3, 3.1, 1.9, 1.7], [-8.4, 10.6, 3.25, 0.75, 1.3]]
    const POOL: P2 = [6, 11.1]
    const cityward = (x: number, z: number) => 1 - ramp(Math.abs(Math.atan2(x, z) - 0.62), 0.36, 0.52)
    const raw = (x: number, z: number) => {
      let h = 0; for (const [a, b] of [[0, 0], [0.6, 0], [-0.6, 0], [0, 0.6], [0, -0.6]]) h += metres(x + a, z + b) / 5
      h = Math.max(0.5, Math.min((h - 200) / 36, 1.4 + 9 * (1 - ramp(z, 4, 14.5))))
      for (const [a, b, y, r, soft] of pads) h = lerp(y, h, ramp(Math.hypot(x - a, z - b), r, r + soft))
      const dx = x - JO[0], dz = z - JO[1], u = Math.abs(dx * Math.cos(JT) - dz * Math.sin(JT)) / JK, w = (dx * Math.sin(JT) + dz * Math.cos(JT)) / JK
      const off = Math.hypot(Math.max(0, u - lerp(1.25, 3.2, ramp(w, 0, 1.1))), Math.max(0, w - 4.9, -4.9 - w))
      h = lerp(JY + JK * slope(w) - 0.12, h, ramp(off, 0, 1.9))
      h = lerp(2.3, h, ramp(Math.hypot((x - POOL[0]) / 1.25, z - POOL[1]), 2.5, 3.7))
      return lerp(h, 0.1, cityward(x, z) * ramp(Math.hypot(x, z), 14.9, 16.3))
    }
    /** Holmenkollveien up to Frognerseteren, and Kongeveien to the hotel and the museum. They are dug into the hillside, so that no car leans. */
    const ROADS: P2[][] = [[[2.3, 18.2], [2.3, 16.5], [2.05, 14.9], [1.9, 13.4], [1.85, 12], [2, 10.95], [2.75, 10.15], [3.9, 9.3], [5.4, 8.8], [7.3, 8.75], [8.9, 7.9], [9.6, 6.2], [9.6, 3.5], [9.7, 1.2], [9.75, -0.8], [9.25, -2.4], [8.4, -3.6], [7.95, -5], [8.1, -7.2], [8, -9.5]], [[2, 13.7], [0.2, 14.05], [-2.2, 13.7], [-4.8, 12.6], [-6.9, 11.8], [-8, 10.4], [-7.95, 8.9], [-7.35, 7.7], [-6.4, 7.35]]]
    /** The metro line round the hotel. West of it, not through it: here the squeezed map needs a hand. */
    const BEND: P2[] = [[-9.9, 13.3], [-12.2, 11.4], [-13.5, 8.6], [-13.2, 4.8]]
    const DRIVE: P2[] = [[-7.72, 10.95], [-8.5, 10.58], [-9.35, 10.62]] // from Kongeveien to the terrace of the hotel
    const dug = [...ROADS, [at(59.9603, 10.6628), ...BEND, [-11.6, 2.2] as P2]].flatMap((points, i) => {
      const line = new T.CatmullRomCurve3(points.map(([x, z]) => new T.Vector3(x, 0, z))).getSpacedPoints(points.length * 6), high = line.map((p) => raw(p.x, p.z))
      return line.map((p, k): P3 => { const near = high.slice(Math.max(0, k - (i < 2 ? 1 : 4)), k + (i < 2 ? 2 : 5)); return [p.x, near.reduce((a, b) => a + b) / near.length, p.z] })
    })
    const ditch = Float64Array.from(dug.flat())
    const up = known((x: number, z: number) => {
      let best = 1.2, second = 1.2, y = 0, y2 = 0; for (let i = 0; i < ditch.length; i += 3) { const a = ditch[i], h = ditch[i + 1], b = ditch[i + 2]; if (!inReach(x - a, z - b, second)) continue; const d = Math.hypot(x - a, z - b); if (d < best) { second = best; y2 = y; best = d; y = h } else if (d < second) { second = d; y2 = h } }
      if (best > 0.95) return raw(x, z)
      return lerp(second < 1.2 ? lerp(y, y2, best / (best + second + 1e-6)) : y, raw(x, z), ramp(best, 0.42, 0.95))
    })
    {
      const rings = 46, seg = 150, pos: number[] = [], col: number[] = [], c = new T.Color(), rim = R - 0.02
      const grid = Array.from({ length: rings + 1 }, (_, i) => Array.from({ length: seg }, (_, j): P3 => { const r = (i / rings) * rim, a = (j / seg) * TAU, x = Math.cos(a) * r, z = Math.sin(a) * r; return [x, up(x, z), z] }))
      const face = (a: P3, b: P3, d: P3, tone: string, k = 1) => { c.set(tone).multiplyScalar(k); for (const q of [a, b, d]) { pos.push(...q); col.push(c.r, c.g, c.b) } }
      const snow = (a: P3, b: P3, d: P3, k: number) => { face(a, b, d, '#f1f7fb', 1 - (1 - k) * 0.4) }
      for (let i = 0; i < rings; i++) for (let j = 0; j < seg; j++) { const n = (j + 1) % seg, k = 0.97 + 0.05 * dice(i, j), a = grid[i][j], b = grid[i][n], d = grid[i + 1][j], e = grid[i + 1][n]; if (i) snow(a, b, d, k); snow(b, e, d, k) }
      // The hill is cut off at the edge, like a slice of cake.
      for (let j = 0; j < seg; j++) { const a = grid[rings][j], b = grid[rings][(j + 1) % seg], low = (q: P3, k: number): P3 => [q[0], lerp(q[1], -0.17, k), q[2]]; for (const [k1, k2, tone] of [[0, 0.09, '#e3edf4'], [0.09, 0.45, '#8a6a55'], [0.45, 1, '#7d6050']] as const) { const m = 0.93 + 0.13 * dice(j, k1 * 9); face(low(a, k1), low(b, k1), low(a, k2), tone, m); face(low(b, k1), low(b, k2), low(a, k2), tone, m) } }
      // Soft light on the snow, so that no step shows between the triangles.
      const g = kit.colored(pos, col), nor = g.attributes.normal as T.BufferAttribute, top = rings * seg * 6 - seg * 3, n3 = new T.Vector3()
      for (let i = 0; i < top; i++) { const x = pos[i * 3], z = pos[i * 3 + 2], e = 0.22; n3.set(up(x - e, z) - up(x + e, z), 2 * e, up(x, z - e) - up(x, z + e)).normalize(); nor.setXYZ(i, n3.x, n3.y, n3.z) }
      kit.mesh(root, g, '#ffffff')
    }
    /** A road over the snow, with ploughed banks. Every bit of it lies on the ground, whatever the ground does. */
    const plough = (r: { pts: T.Vector3[] }, wide: number, other: { pts: T.Vector3[] }) => {
      const pos: number[] = [], rows = r.pts.map((p, i, all) => { const d = all[Math.min(all.length - 1, i + 1)].clone().sub(all[Math.max(0, i - 1)]), l = Math.hypot(d.x, d.z); return [-1, -0.5, 0, 0.5, 1].map((k): P3 => { const x = p.x - (d.z / l) * k * wide / 2, z = p.z + (d.x / l) * k * wide / 2; return [x, up(x, z) + 0.075, z] }) })
      for (let i = 1; i < rows.length; i++) for (let k = 0; k < 4; k++) { const a = rows[i - 1][k], b = rows[i - 1][k + 1], c = rows[i][k], d = rows[i][k + 1]; pos.push(...a, ...b, ...c, ...b, ...d, ...c) }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); kit.mesh(root, g, '#8b949d')
      // No bank where the other road joins.
      for (const k of [0, 4]) { let bank: P3[] = []; for (const row of [...rows, null]) { const p = row?.[k]; if (p && !other.pts.some((q) => Math.hypot(q.x - p[0], q.z - p[2]) < 0.48)) bank.push(p); else { if (bank.length > 3) cord('#ffffff', bank.filter((_, i) => i % 2 === 0 || i === bank.length - 1), 0.075); bank = [] } } }
    }
    const v3 = (x: number, y: number, z: number) => new T.Vector3(x, y, z)
    /** A route over the snow, always on the ground. `s` runs from 0 to 1. */
    const route = (points: P2[], lift = 0.05, closed = false) => {
      const c = new T.CatmullRomCurve3(points.map(([x, z]) => v3(x, 0, z)), closed), len = c.getLength()
      return {
        len,
        at(s: number, out = new T.Vector3()) { c.getPointAt(Math.min(1, Math.max(0, s)), out); out.y = up(out.x, out.z) + lift; return out },
        way(s: number) { return c.getTangentAt(Math.min(1, Math.max(0, s))) },
        pts: c.getSpacedPoints(Math.ceil(len * 3)),
      }
    }
    type Route = ReturnType<typeof route>
    /** A thin line along many points, with no more corners than anybody can see. */
    const cord = (c: string, points: P3[], r: number) => kit.mesh(root, new T.TubeGeometry(new T.CatmullRomCurve3(points.map((p) => v3(...p))), points.length * 2, r, 5), c)
    const beside = (r: Route, side: number, lift: number, every = 2) => r.pts.map((p, i, all): P3 => { const d = all[Math.min(all.length - 1, i + 1)].clone().sub(all[Math.max(0, i - 1)]), l = Math.hypot(d.x, d.z), x = p.x - (d.z / l) * side, z = p.z + (d.x / l) * side; return [x, up(x, z) + lift, z] }).filter((_, i) => i % every === 0)
    /** Puts something on a route, facing along it. `side` moves it out of the track. */
    const ride = (g: T.Object3D, r: Route, s: number, { side = 0, face = 0 } = {}) => {
      const w = r.way(s), p = r.at(s, g.position), a = r.at(s - 0.01).y, b = r.at(s + 0.01).y
      p.x -= w.z * side; p.z += w.x * side
      g.rotation.set(0, 0, 0)
      g.rotation.order = 'YXZ'
      g.rotation.y = Math.atan2(w.x, w.z) + face
      if (!face) g.rotation.x = Math.atan2(a - b, r.len * 0.02) * 0.8
    }
    const grooves = (r: Route, gap = 0.09, c = TRACK, w = 0.035) => { for (const s of [-gap, gap]) cord(c, beside(r, s, 0.02), w) }
    const size = (g: T.Object3D, k: number, full = 1) => { g.visible = k > 0.01; g.scale.setScalar(Math.max(0.01, k * full)) }
    const spot = (g: T.Object3D, x = 0, y = 0, z = 0) => { g.updateWorldMatrix(true, false); return g.localToWorld(v3(x, y, z)) }
    const puff = (p: T.Vector3 | P3, n = 22, up = 1.3) => sparks.burst(p, { n, colors: ['#ffffff', '#dcebf4'], up, speed: 1, size: 0.07 })

    // ---------- small people: one still body each, so a crowd stays cheap ----------
    type Look = { trousers?: string; hair?: string; hat?: string; skin?: string; skis?: string; size?: number; turn?: number; long?: number }
    const doll = (p: T.Object3D, coat: string, { trousers = '#33405a', hair = '#6d4630', hat, skin = '#f0c09a', skis, size = 1, turn = 0, long = 0.62 }: Look = {}, still = false) => {
      const g = still ? kit.group(p) : kit.live(p)
      g.scale.setScalar(size); g.rotation.y = turn
      for (const s of [-1, 1]) kit.box(g, trousers, 0.065, 0.18, 0.08, s * 0.05, 0, 0)
      kit.lathe(g, coat, [[0, 0], [0.105, 0], [0.1, 0.09], [0.075, 0.19], [0, 0.22]], 0, 0.14, 0, 10)
      kit.ball(g, skin, 0.09, 0, 0.43, 0)
      if (hat) { kit.ball(g, hat, 0.097, 0, 0.465, -0.012, 0.08); kit.ball(g, '#ffffff', 0.03, 0, 0.555, -0.01) } else kit.ball(g, hair, 0.095, 0, 0.455, -0.022, 0.078)
      for (const s of [-1, 1]) kit.ball(g, '#241d2b', 0.012, s * 0.034, 0.435, 0.084)
      if (skis) for (const s of [-1, 1]) { kit.box(g, skis, 0.05, 0.018, long, s * 0.055, -0.012, 0.06); const tip = kit.box(g, skis, 0.05, 0.018, 0.09, s * 0.055, -0.005, 0.06 + long / 2 + 0.03); tip.rotation.x = -0.5 }
      return g
    }
    const limb = (g: T.Object3D, coat: string, s: number, long = 0.17) => { const a = kit.live(g, s * 0.085, 0.325, 0); kit.rod(a, coat, [0, 0, 0], [s * 0.02, -long, 0], 0.03); kit.ball(a, '#f0c09a', 0.032, s * 0.02, -long - 0.015, 0); return a }
    /** Arms with poles, held a little forwards. */
    const poles = (g: T.Object3D, coat: string) => [-1, 1].map((s) => { const a = limb(g, coat, s, 0.15); kit.rod(a, '#2b3040', [s * 0.03, -0.1, 0.03], [s * 0.06, -0.38, -0.2], 0.011); a.rotation.x = -0.6; return a })
    const stride = (arms: T.Object3D[], t: number, k = 1) => arms.forEach((a, i) => (a.rotation.x = -0.6 + k * 0.6 * Math.sin(t * 7 + i * Math.PI)))
    const banner = (p: T.Object3D, x: number, y: number, z: number, k = 0.8) => { const f = kit.group(p, x, y, z); f.scale.setScalar(k); kit.flag(f, 0, 0, 0, { h: 1 }); return f }

    // ==================== the ski jump ====================
    const JX = 0, J = kit.group(root, JO[0], JY, JO[1]); J.rotation.y = JT; J.scale.setScalar(JK)
    const inJ = (x: number, y: number, z: number) => spot(J, x, y, z)
    const bowl = kit.cut(J, '#ffffff', [[-5.2, -0.4], ...land, [4.9, -0.4]] as [number, number][], 2.3, JX); bowl.rotation.y = -Math.PI / 2
    const across = (z: number, c: string, w = 0.05, wide = 2.3) => { const m = kit.box(J, c, wide, 0.03, w, JX, slope(z) - 0.005, z); m.rotation.x = Math.atan2(slope(z - 0.1) - slope(z + 0.1), 0.2) }
    for (const z of [-3.9, -3.2, -2.5, -1.8]) across(z, '#9dc3d8', 0.03)
    across(-1.1, '#2f78b7', 0.07); across(-0.3, '#d8343c', 0.09)
    for (const s of [-1, 1]) for (let i = 0; i < land.length - 2; i++) { const [a, b] = land[i], [c, d] = land[i + 1], m = kit.box(J, i % 2 ? '#d8343c' : '#29539b', 0.05, 0.17, Math.hypot(c - a, b - d) + 0.02, JX + s * 1.17, (b + d) / 2 - 0.03, (a + c) / 2); m.rotation.x = Math.atan2(b - d, c - a) }
    // Stands, and people who came early.
    const bright = ['#d8573c', '#3b7ea1', '#e9b23b', '#8a5a9e', '#5b9a63', '#f0f0ee', '#c8303f', '#24406f']
    for (const s of [-1, 1]) for (let r = 0; r < 4; r++) {
      const x = JX + s * (1.62 + r * 0.36), z0 = 2.7 + (s > 0 ? 0.5 : 0.1), long = 2.9 - (s > 0 ? 0.6 : 0), h = 0.16 + r * 0.2
      kit.box(J, r % 2 ? '#aebdc7' : '#c3cfd7', 0.36, h, long, x, 0, z0)
      for (let i = 0; i < 9; i++) if (dice(i + r * 9, s + 4) > 0.2) { const z = z0 - long / 2 + 0.18 + (i * (long - 0.3)) / 8.5, c = bright[Math.floor(dice(i, r + s) * 8)]; kit.ball(J, c, 0.085, x, h + 0.09, z, 0.12); kit.ball(J, '#f0c09a', 0.062, x, h + 0.25, z); kit.ball(J, bright[(i + r * 3) % 8], 0.064, x, h + 0.285, z, 0.045) }
    }
    for (const [x, z] of [[-2.7, 1.2], [-2.7, 4.4], [2.85, 4.6]]) { const p = inJ(x, 0, z); banner(J, x, (up(p.x, p.z) - JY) / JK - 0.04, z, 1.35) }

    for (const s of [-1, 1]) for (const z of [-3.2, -0.6, 2]) { const x = s * 1.5, y = slope(z); kit.rod(J, '#8d989f', [x, y - 0.5, z], [x, y + 1.5, z], 0.03); kit.box(J, kit.glow('#eaf6ff', '#dfe8ed', 1.6), 0.09, 0.12, 0.26, x, y + 1.45, z); kit.halo(J, '#d8ecff', 2.3, x * 0.85, y + 1.2, z, { strength: 0.34 }) }

    const steel = '#a3b6c3', edge = kit.glow('#bfe6ff', '#e8f1f5', 1.1)
    /** The run down to the take-off, [z, y] from the top. */
    const inrun = new T.CatmullRomCurve3([v3(0, 9.5, -10.5), v3(0, 8.15, -9.5), v3(0, 6.6, -8.2), v3(0, 5.45, -6.9), v3(0, 5, -5.6)])
    const steelTower = kit.live(J, JX, 0, 0)
    {
      const n = 16, top = inrun.getPoints(n).map((p): [number, number] => [p.z, p.y])
      const body = kit.cut(steelTower, steel, [...top, [-5.6, 4.72], [-6.9, 4.7], [-7.4, 3.6], [-8.9, 3.4], [-9.2, 5.2], [-9.9, 7.1], [-10.9, 9.1]], 0.74); body.rotation.y = -Math.PI / 2
      for (let i = 0; i < n; i++) {
        const [z1, y1] = top[i], [z2, y2] = top[i + 1], long = Math.hypot(z2 - z1, y1 - y2) + 0.03, tilt = Math.atan2(y1 - y2, z2 - z1), add = (c: string | T.Material, w: number, h: number, x: number, lift: number) => { const m = kit.box(steelTower, c, w, h, long, x, (y1 + y2) / 2 + lift, (z1 + z2) / 2); m.rotation.x = tilt; return m }
        add('#ffffff', 0.62, 0.05, 0, 0)
        for (const s of [-1, 1]) { add('#dfe8ed', 0.05, 0.4, s * 0.37, 0); add(edge, 0.07, 0.06, s * 0.37, 0.4 * Math.cos(tilt)) }
      }
      kit.box(steelTower, '#dfe8ed', 1, 0.75, 0.8, 0, 9.3, -10.75); kit.box(steelTower, kit.window, 1.03, 0.26, 0.83, 0, 9.6, -10.75); kit.box(steelTower, SNOW, 1.06, 0.07, 0.86, 0, 10.05, -10.75)
      banner(steelTower, 0, 10.05, -10.75, 1.1)
      kit.halo(steelTower, '#bfe6ff', 3.2, 0, 5.6, -6.4, { strength: 0.3 })
    }
    // The zip line from the top, for people who want to fly and not to ski. Now and then somebody dares.
    {
      const a = v3(0.62, 9.95, -10.6), b = v3(1.3, 1.5, 5.6), sag = (k: number, out: T.Vector3) => { out.lerpVectors(a, b, k); out.y -= 1.1 * k * (1 - k) * 2; return out }
      kit.mesh(steelTower, new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({ length: 9 }, (_, i) => sag(i / 8, new T.Vector3()))), 24, 0.018, 4), '#56626c')
      kit.rod(steelTower, '#8d989f', [b.x, -0.2, b.z], [b.x, b.y + 0.1, b.z], 0.05); kit.box(steelTower, WOOD, 0.7, 0.08, 0.5, b.x, 0.75, b.z)
      const flyer = kit.live(steelTower), d = doll(flyer, '#ffd24a', { hat: '#e8402f', trousers: '#24406f', size: 1.35 }, true); d.position.set(0, -0.86, 0); d.rotation.x = -0.35; kit.rod(flyer, '#33405a', [0, 0, 0], [0, -0.35, 0], 0.02); kit.ball(flyer, '#33405a', 0.05)
      every((t) => { const k = part(t % 14, 2, 6.5); sag(k * k * 0.6 + k * 0.4, flyer.position); flyer.visible = k > 0 && t % 14 < 8; flyer.rotation.x = 0.12 * Math.sin(t * 5) })
    }
    // What stood here before.
    const past = [kit.live(J, JX, 0, 0), kit.live(J, JX, 0, 0)]
    kit.box(past[0], SNOW, 0.8, 0.45, 1, 0, 4, -5.4); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) kit.spruce(past[0], s * 0.55, -5 - i * 0.6, 0.6, 4.1)
    { const w = '#a06b43', n = 8, c = new T.CatmullRomCurve3([v3(0, 7.7, -9.2), v3(0, 6.2, -7.6), v3(0, 5.25, -6.4), v3(0, 5, -5.6)]).getPoints(n)
      for (let i = 0; i < n; i++) { const a = c[i], b = c[i + 1], m = kit.box(past[1], i % 2 ? '#ffffff' : '#eef4f8', 0.66, 0.07, a.distanceTo(b) + 0.04, 0, (a.y + b.y) / 2, (a.z + b.z) / 2); m.rotation.x = Math.atan2(a.y - b.y, b.z - a.z); for (const s of [-1, 1]) { kit.rod(past[1], w, [s * 0.32, 3.6, a.z], [s * 0.32, a.y + 0.2, a.z], 0.045); if (i < 7) kit.rod(past[1], w, [s * 0.32, 3.9, a.z], [s * 0.32, b.y - 0.1, b.z], 0.03) } }
      kit.house(past[1], w, 0, -9.3, { w: 0.8, d: 0.6, h: 0.45, y: 7.6, roof: SNOW, chimney: false }) }
    const eras = [
      { at: 0.4, year: '1892', far: '21.5 m', coat: '#4a4038', hat: '', z: -3.4, high: 0.5 },
      { at: 3.4, year: '1940', far: 'over 60 m', coat: '#8c2f36', hat: '#24406f', z: -1.5, high: 0.9 },
      { at: 6.8, year: '2019', far: '144 m', coat: '#e8402f', hat: '#ffd24a', z: 0.9, high: 1.5 },
    ].map((e, i) => {
      const board = kit.live(J, JX + 2.05, slope(-1.6) - 0.2, -1.4); board.rotation.y = i < 2 ? -1.3 : -0.65 // the last one has to be read from the side and from below
      kit.rod(board, '#6b4a35', [-0.4, 0, -0.1], [-0.4, 1.3, -0.1], 0.035); kit.rod(board, '#6b4a35', [0.4, 0, -0.1], [0.4, 1.3, -0.1], 0.035)
      kit.box(board, '#fff6df', 1.75, 0.95, 0.04, 0, 0.62, -0.03); kit.sign(board, e.year, 0.42, 0, 1.33, 0.01); kit.sign(board, e.far, 0.34, 0, 0.88, 0.01, { ink: '#b3203a' })
      const man = doll(J, e.coat, { hat: e.hat || undefined, trousers: e.coat, skis: e.year === '1892' ? '#a87b4f' : '#ffd24a', size: 1.55, long: 0.85 }), arms = [-1, 1].map((s) => limb(man, e.coat, s))
      const flag = kit.live(J, JX - 0.85, slope(e.z), e.z); flag.rotation.y = -1.3; kit.rod(flag, '#5b4636', [0, 0, 0], [0, 0.55, 0], 0.02); kit.box(flag, e.coat, 0.3, 0.2, 0.02, 0.16, 0.34, 0)
      return { ...e, board, man, arms, flag }
    })
    const lip = v3(JX, 5.1, -5.6), jumping = kit.live(J, JX, 2.9, -2), aim = kit.live(J)
    act('jump', jumping, {
      seconds: 11, solo: true, // the ski jump is gone for most of it
      cues: [...eras.flatMap((e, i): Cue[] => [[e.at, () => sound.hiss({ from: 500, to: 1900, dur: 0.7, vol: 0.12 })], [e.at + 0.75, () => sound.glide(330, 900 + i * 250, { dur: 0.7 + i * 0.2, vol: 0.05 })], [e.at + 1.4 + i * 0.25, () => { puff(inJ(JX, slope(e.z) + 0.1, e.z), 26); sound.hiss({ from: 900, to: 250, dur: 0.4, vol: 0.18 }); sound.tune(['67:.5 67:1', '67:.5 71:.5 74:1', '67:.5 71:.5 74:.5 79:2'][i], { bpm: 240, voice: 'brass', vol: 0.08, delay: 0.3 }) }]]), [9.5, () => sparks.burst(inJ(JX, 2.4, 1.6), { n: 60, colors: ['#e8402f', '#ffffff', '#24406f', '#ffd24a'], up: 3, speed: 2.4 })]],
      play(t) {
        const on = t > 0 && t < 10.7
        const low = on ? ramp(t, 6.6, 8.6) : 0; aim.position.set(JX, lerp(5.7, 3.3, low), lerp(-2.8, -0.4, low))
        steelTower.scale.y = on ? (t < 6 ? 0.01 : Math.max(0.01, pop(part(t, 6, 6.6)))) : 1
        steelTower.visible = !on || t >= 6
        past[0].visible = on && t < 3.1; past[0].scale.setScalar(1)
        past[1].visible = on && t >= 3.1 && t < 6; past[1].scale.y = Math.max(0.01, pop(part(t, 3.1, 3.6)))
        eras.forEach((e, i) => {
          const end = i < 2 ? eras[i + 1].at - 0.4 : 10.7, down = 1.4 + i * 0.25, k = part(t, e.at, e.at + 0.75), fly = part(t, e.at + 0.75, e.at + down), out = ramp(t, e.at + down, e.at + down + 0.9)
          const here = t > e.at && t < end
          size(e.board, here ? pop(part(t, e.at, e.at + 0.35)) : 0, 1.4); size(e.flag, t > e.at + down && t < 10.7 ? pop(part(t, e.at + down, e.at + down + 0.3)) : 0)
          e.man.visible = here
          const m = e.man.position
          if (fly === 0) { if (i) inrun.getPoint(lerp(i === 1 ? 0.35 : 0.1, 1, k ** 1.6), m); else m.set(0, lerp(4.6, 5, k), lerp(-6.6, -5.6, k)); m.x = JX; m.y += 0.08 }
          else { m.lerpVectors(lip, v3(JX, slope(e.z) + 0.05, e.z), fly); m.y += e.high * 4 * fly * (1 - fly); if (out > 0) { m.z = e.z + out * 1.3; m.y = slope(m.z) + 0.04 } }
          e.man.rotation.x = fly === 0 ? 0.45 : fly < 1 ? (i === 0 ? 0.1 : 0.75) : 0.35 * (1 - out)
          e.arms.forEach((a, j) => (a.rotation.z = (j ? 1 : -1) * (fly > 0 && fly < 1 ? (i === 0 ? 1.6 + 0.5 * Math.sin(t * 24) : 0.3) : 2.6 * out)))
        })
      },
      // From the side while the boards count the metres, then down to where the longest jump comes flying.
      walk: [[0, 16, 24, 0.68], [5.6, 16, 24, 0.68], [8.7, 64, 18, 0.9]],
      focus: 0.44, look: aim, photo: 8.3,
    })
    // Something to find under the finger, and something to see: the judges' box.
    kit.box(jumping, WOOD, 0.4, 0.3, 0.5, -1.55, 0.2, 0); kit.box(jumping, kit.window, 0.03, 0.14, 0.4, -1.34, 0.3, 0); kit.box(jumping, SNOW, 0.5, 0.07, 0.6, -1.55, 0.5, 0); for (const z of [-0.2, 0.2]) kit.rod(jumping, WOOD, [-1.55, -0.8, z], [-1.55, 0.2, z], 0.04)

    // ==================== the pond ====================
    const [PX, PZ] = POOL, pond = kit.live(root, PX, up(PX, PZ) + 0.01, PZ), RX = 2.1, RZ = 1.35
    pond.rotation.y = 0.12
    const oval = (p: T.Object3D, c: string | T.Material, r: number, h: number, y: number) => { const m = kit.disk(p, c, r, h, 0, y, 0, r, 40); m.scale.z = RZ / RX; return m }
    oval(pond, BLUE, RX + 0.22, 0.05, 0); oval(pond, '#a9cfe2', RX, 0.02, 0.045)
    for (const [a, b, c, d] of [[-1.2, 0.3, -0.2, 0.55], [-0.2, 0.55, 0.4, 0.2], [-0.6, -0.6, 0.6, -0.4], [0.9, -0.5, 1.4, 0.2]]) kit.rod(pond, '#dcedf5', [a, 0.062, b], [c, 0.062, d], 0.02)
    const ramped = kit.group(pond, -2.75, 0, 0); kit.cut(ramped, '#a9794f', [[-0.8, 0], [0.95, 0], [0.95, 0.12], [-0.8, 0.95]], 0.75); for (const z of [-0.36, 0.36]) kit.rod(ramped, '#d8573c', [-0.8, 1.1, z], [0.95, 0.27, z], 0.035)
    const post = kit.live(pond, 1.15, 0, 0); kit.rod(post, '#d8573c', [0, -0.02, 0], [0, 1.15, 0], 0.045); kit.rod(post, '#d8573c', [0, 1.13, 0], [-0.34, 1.13, 0], 0.035)
    const bell = kit.live(post, -0.32, 1.12, 0); kit.lathe(bell, '#e2b04a', [[0, 0], [0.07, -0.03], [0.1, -0.2], [0.17, -0.31], [0, -0.28]], 0, 0, 0, 14); kit.ball(bell, '#8a6420', 0.04, 0, -0.33, 0)
    const drift = kit.live(pond, 1.15, 0.05, 0); kit.ball(drift, SNOW, 0.24, 0, 0, 0, 0.13)
    const lawn = kit.live(pond, 0, 0.055, 0); oval(lawn, '#8dc063', RX + 1.15, 0.035, 0)
    const wet = kit.live(pond, 0, 0.09, 0); oval(wet, kit.water('#2f86b0', '#8fd3e2'), RX, 0.025, 0)
    const parasol = kit.live(pond, 2.3, 0.08, -0.75); kit.rod(parasol, '#ffffff', [0, 0, 0], [0, 0.9, 0], 0.025); kit.cone(parasol, '#ffd24a', 0.5, 0.25, 0, 0.8, 0, 10); kit.box(parasol, '#e8402f', 0.35, 0.02, 0.75, -0.1, 0, 0.45)
    const sunny = doll(parasol, '#f3c39c', { trousers: '#8a5a9e', hair: '#e0b04a', size: 1.25 }); sunny.position.set(-0.1, 0.1, 0.1); sunny.rotation.x = -1.35; sunny.position.z = 0.7
    const swimmers = ['#e8402f', '#2f78b7'].map((c, i) => { const g = doll(pond, '#f3c39c', { trousers: c, hair: i ? '#2b2024' : '#a5612e', size: 1.35 }); return { g, arms: [-1, 1].map((s) => limb(g, '#f3c39c', s)) } })
    // A bathtub, three wheels, an umbrella and two optimists.
    const tub = kit.live(pond), crew = ['#ff8fb4', '#7fd6c4'].map((c, i) => { const g = doll(tub, c, { hat: i ? '#8a5a9e' : '#ffd24a', size: 1.25, turn: Math.PI / 2 }); g.position.set(i * 0.42 - 0.24, 0.12, 0); return { g, arms: [-1, 1].map((s) => limb(g, c, s)) } })
    const hull = kit.lathe(tub, '#ffffff', [[0, 0], [0.24, 0.02], [0.34, 0.2], [0.38, 0.36], [0.34, 0.36], [0.28, 0.12], [0, 0.1]], 0, 0.08, 0, 18); hull.scale.set(1.75, 1, 1)
    for (const [x, z] of [[-0.35, -0.3], [-0.35, 0.3], [0.4, -0.3], [0.4, 0.3]]) { const w = kit.disk(tub, '#e8402f', 0.14, 0.05, x, 0.12, z - 0.025, 0.14, 14); w.rotation.x = Math.PI / 2; const h = kit.disk(tub, '#ffd24a', 0.05, 0.07, x, 0.12, z - 0.035, 0.05, 8); h.rotation.x = Math.PI / 2 }
    kit.rod(tub, '#6b4a35', [-0.6, 0.3, 0], [-0.6, 1.15, 0], 0.025); kit.cone(tub, '#5b9a63', 0.42, 0.22, -0.6, 1.08, 0, 8); kit.box(tub, '#ffd24a', 0.02, 0.1, 0.1, 0.66, 0.3, 0)
    const ding = () => { sound.note(88, { dur: 1.2, vol: 0.18 }); sparks.burst(spot(bell, 0, -0.2, 0), { n: 14, colors: ['#ffe08a', '#ffffff'], up: 1.6 }) }
    secret('pond', pond, {
      seconds: 10.5,
      cues: [[0.2, () => sound.tune('72:.5 76:.5 79:.5 84:1', { bpm: 200, voice: 'glass' })], ...[0, 1].flatMap((i): Cue[] => [[1.6 + i * 0.5, () => sound.glide(400, 1000, { dur: 0.35 })], [2.3 + i * 0.5, () => { sparks.burst(spot(pond, -0.5 + i * 0.8, 0.15, -0.35), { n: 24, colors: ['#ffffff', '#8fd3e2'], up: 2 }); sound.hiss({ from: 1600, to: 300, dur: 0.4, vol: 0.18 }) }]]), [3.4, () => sound.glide(220, 700, { dur: 0.9, type: 'triangle' })], [4.35, () => { sparks.burst(spot(pond, -1.4, 0.15, 0), { n: 50, colors: ['#ffffff', '#8fd3e2'], up: 3, speed: 2 }); sound.hiss({ from: 1800, to: 250, dur: 0.7, vol: 0.24 }) }], [6.5, ding], [6.9, ding], [7.5, () => { sound.glide(500, 90, { dur: 1.1, type: 'triangle', vol: 0.1 }); sparks.burst(spot(pond, 0.35, 0.15, 0), { n: 20, colors: ['#ffffff', '#8fd3e2'], up: 1 }) }], [9.6, () => sound.hiss({ from: 700, to: 2000, dur: 0.8, vol: 0.08 })]],
      play(t) {
        const warm = pop(part(t, 0.2, 1)) * (1 - ramp(t, 9.6, 10.3))
        for (const g of [lawn, wet]) { g.visible = warm > 0.01; g.scale.set(Math.max(0.01, warm), 1, Math.max(0.01, warm)) }
        size(drift, 1 - Math.min(1, warm)); size(parasol, pop(part(t, 0.8, 1.2)) * (1 - ramp(t, 9.3, 9.7)))
        swimmers.forEach(({ g, arms }, i) => {
          const s = 1.6 + i * 0.5, k = part(t, s, s + 0.7), x = -0.5 + i * 0.8
          size(g, pop(part(t, 1 + i * 0.2, 1.3 + i * 0.2)) * (1 - ramp(t, 9, 9.4)), 1.35)
          g.position.set(x, k < 1 ? 0.1 + 3.2 * k * (1 - k) - 0.3 * k : -0.2 + 0.04 * Math.sin(t * 4 + i), lerp(-1.6, -0.45, k))
          g.rotation.x = k < 1 ? k * TAU : 0
          arms.forEach((a, j) => (a.rotation.z = (j ? 1 : -1) * (k === 1 ? 2.3 + 0.4 * Math.sin(t * 8 + i) : 2.7 * k)))
        })
        const roll = part(t, 3.4, 4.35) ** 2, sail = part(t, 4.35, 6.4), sink = ramp(t, 7.4, 8.6)
        tub.visible = t > 1.4 && t < 9
        tub.scale.setScalar(Math.max(0.01, 1.1 * pop(part(t, 1.4, 1.8))))
        tub.position.set(sail > 0 ? lerp(-1.5, 0.28, sail) : lerp(-3.25, -1.5, roll), sail > 0 ? 0.02 + 0.04 * Math.sin(t * 6) - sink * 0.85 : lerp(0.88, 0.08, roll), 0)
        tub.rotation.z = sail > 0 ? 0.12 * boing(t, 4.35, 9, 2) + sink * 0.45 : -0.44 * part(t, 1, 1.2)
        crew.forEach(({ arms }, i) => arms.forEach((a, j) => { a.rotation.x = sail > 0 && sail < 1 ? -1 + 0.8 * Math.sin(t * 13 + i + j * 2) : 0; a.rotation.z = (j ? 1 : -1) * (t > 3.4 && sail === 0 ? 2.7 : t > 6.4 ? 2.6 + 0.3 * Math.sin(t * 14 + j) : 0.2) }))
        bell.rotation.z = 0.8 * (boing(t, 6.5, 12, 1.4) + boing(t, 6.9, 12, 1.4))
      },
      focus: 0.27, look: [-0.5, 1.45, 0], photo: 5.6,
    })

    // ==================== klister ====================
    const kx = -4.6, kz = 10.4, wax = kit.live(root, kx, up(kx, kz), kz); wax.rotation.y = -0.45
    for (const x of [-0.25, 0.85]) { kit.rod(wax, '#8a5f3f', [x, 0, -0.22], [x, 0.42, 0], 0.035); kit.rod(wax, '#8a5f3f', [x, 0, 0.22], [x, 0.42, 0], 0.035) } kit.box(wax, '#a9794f', 1.5, 0.05, 0.2, 0.3, 0.42, 0)
    const waxer = kit.person(wax, -0.75, 0, 0, { coat: '#2f78b7', hat: '#e8402f', size: 1.75, turn: Math.PI / 2 })
    const ski = kit.live(wax, 0.3, 0.5, 0); kit.box(ski, '#e8402f', 1.7, 0.04, 0.12); { const tip = kit.box(ski, '#e8402f', 0.22, 0.04, 0.12, 0.93, 0.035, 0); tip.rotation.z = 0.5 } kit.box(ski, '#ffffff', 0.5, 0.045, 0.125, 0.3, 0, 0)
    const tubeG = kit.live(wax, -0.2, 0.1, 0.8), paste = kit.live(tubeG)
    { const m = kit.lathe(paste, '#7a3fa0', [[0, 0], [0.2, 0], [0.2, 0.6], [0.09, 0.72], [0, 0.72]], 0, 0, 0, 16); m.rotation.z = -Math.PI / 2; m.scale.z = 0.8; kit.box(paste, '#5d2c80', 0.06, 0.4, 0.42, -0.02, -0.2, 0); const c = kit.disk(paste, '#ffd24a', 0.09, 0.14, 0.72, 0, 0, 0.09, 12); c.rotation.z = -Math.PI / 2 }
    kit.sign(paste, 'KLISTER', 0.16, 0.3, 0.06, 0.175, { bg: '#7a3fa0', ink: '#ffffff', font: '700 88px Arial, sans-serif' })
    const goo = kit.live(wax, 0.05, 0.56, 0); kit.ball(goo, '#f2b632', 0.17, 0, 0, 0, 0.07, 0.1)
    const strings = [-0.035, 0, 0.035].map((z) => { const g = kit.live(wax, 0.05, 0.56, z); const m = kit.disk(g, '#f2b632', 0.02, 1, 0, 0, 0, 0.02, 6); m.rotation.z = Math.PI / 2; return g })
    const splat = kit.live(wax, -2.2, 0.02, 0); kit.disk(splat, BLUE, 0.38, 0.02)
    secret('klister', wax, {
      seconds: 8,
      cues: [[0.3, () => sound.glide(160, 320, { dur: 0.8, type: 'sawtooth', vol: 0.05 })], [1.5, () => sound.note(52, { voice: 'wood', dur: 0.15 })], [2.2, () => sound.glide(200, 620, { dur: 2.1, type: 'triangle', vol: 0.09 })], [4.4, () => { sound.glide(900, 120, { dur: 0.35, vol: 0.14 }); sparks.burst(spot(wax, -0.5, 0.8, 0), { n: 18, colors: ['#f2b632', '#ffe08a'] }) }], [4.9, () => { puff(spot(wax, -2.3, 0.1, 0), 40, 2); sound.hiss({ from: 700, to: 200, dur: 0.4, vol: 0.2 }) }], [5.85, () => sound.tune('43:.5 55:1', { voice: 'wood', bpm: 200, vol: 0.2 })], [6.5, () => sound.tune('64:.5 60:.5 67:1', { bpm: 220 })]],
      play(t) {
        const squeeze = hold(t, 0.3, 0.7, 1.1, 1.4), grab = ramp(t, 1.4, 1.8), pull = ramp(t, 2.1, 4.4), free = part(t, 4.4, 4.9), down = ramp(t, 4.4, 4.9), rise = ramp(t, 6.2, 6.9), end = ramp(t, 7.4, 7.9)
        tubeG.position.set(-0.2, 0.12 + 0.75 * hold(t, 0.1, 0.5, 1.2, 1.6), lerp(0.8, 0.35, hold(t, 0.1, 0.5, 1.2, 1.6))); paste.scale.set(1 + squeeze * 0.12, 1 - squeeze * 0.3, 1 + squeeze * 0.2)
        size(goo, 0.55 + 0.75 * ramp(t, 0.4, 1.2) - 0.75 * end)
        const step = pull * 1.05 + 0.08 * hold(t, 2.4, 3, 3.4, 4) * Math.sin(t * 16)
        waxer.g.position.set(-0.75 - step - free * 0.45 + rise * 0.2 + end * (step + 0.25), 0.35 * hop(t, 4.4, 4.9), 0)
        waxer.g.rotation.x = 0; waxer.g.rotation.z = 0
        waxer.g.rotation.order = 'YXZ'; waxer.g.rotation.x = -0.25 * pull * (1 - free) - 1.35 * down * (1 - rise)
        waxer.armL.rotation.x = waxer.armR.rotation.x = -1.35 * grab * (1 - rise * 0.99) - (t > 4.4 ? 0.8 * (1 - rise) : 0)
        waxer.legL.rotation.x = -0.9 * down * (1 - rise); waxer.legR.rotation.x = -0.4 * down * (1 - rise)
        // Hands and ski are one thing now.
        const hand = waxer.g.position.x + 0.46, stuck = hold(t, 2.1, 2.15, 4.4, 4.45)
        strings.forEach((g, i) => { g.visible = stuck > 0.5; g.scale.x = Math.max(0.01, 0.05 - hand); g.position.y = 0.56 + 0.03 * i * Math.sin(t * 20); g.rotation.z = -0.25 * pull })
        const f = part(t, 4.4, 5.85)
        if (t <= 4.4 || end > 0) { ski.position.set(0.3 - 0.12 * pull * (1 - end), 0.5 + 0.1 * pull * (1 - end), 0); ski.rotation.set(0, 0, 0.1 * pull * (1 - end)) }
        else { ski.position.set(lerp(0.2, -2, f), f < 1 ? 0.6 + 7.5 * f * (1 - f) + 0.15 * f : 0.75, 0); ski.rotation.set(0, 0, f * (TAU * 2 + Math.PI / 2) + 0.12 * boing(t, 5.85, 24, 3)) }
        size(splat, hold(t, 4.8, 4.9, 7.3, 7.8))
      },
      idle(t) { ski.position.y = 0.5; waxer.armR.rotation.x = -1.15 + 0.25 * Math.sin(t * 3); waxer.armL.rotation.x = -0.9; waxer.head.rotation.x = 0.2 },
      focus: 0.19, look: [-0.8, 2.05, 0], photo: 3.9,
    })

    // ==================== lunch ====================
    const lx = -0.2, lz = 12, lunch = kit.live(root, lx, up(lx, lz), lz); lunch.rotation.y = -0.4
    kit.box(lunch, SNOW, 2.7, 0.24, 0.5, 0, 0, -0.1); kit.box(lunch, '#c8303f', 1.95, 0.03, 0.42, -0.32, 0.24, -0.08)
    const eaters = [['#c8303f', '#f0f0ee', 1.55], ['#e9b23b', '#24406f', 1.15], ['#3f8f6c', '#e8402f', 1.6]].map(([coat, hat, s], i) => { const p = kit.person(lunch, -1.05 + i * 0.68, 0.24 - 0.13 * (s as number), 0, { coat: coat as string, hat: hat as string, size: s as number }); p.legL.rotation.x = p.legR.rotation.x = -1.45; return p })
    const frosty = kit.live(lunch, 1.12, 0, 0.12); kit.ball(frosty, '#ffffff', 0.32, 0, 0.27, 0); kit.ball(frosty, '#ffffff', 0.23, 0, 0.68, 0)
    const noggin = kit.live(frosty, 0, 0.88, 0); kit.ball(noggin, '#ffffff', 0.18, 0, 0.12, 0); kit.ball(noggin, '#f58a1f', 0.065, 0, 0.11, 0.18); for (const s of [-1, 1]) { kit.ball(noggin, '#241d2b', 0.024, s * 0.065, 0.18, 0.155); kit.rod(frosty, '#6b4a35', [s * 0.2, 0.72, 0], [s * 0.45, 0.88, 0.1], 0.02) } kit.disk(noggin, '#24406f', 0.13, 0.13, 0, 0.26, 0); kit.disk(noggin, '#24406f', 0.2, 0.025, 0, 0.26, 0)
    const jaw = kit.live(noggin, 0, 0.04, 0.165); kit.ball(jaw, '#33252b', 0.05, 0, 0, 0, 0.022, 0.02)
    const bar = kit.live(lunch, -0.35, 0.02, 0.95), wrapper = kit.live(bar), fingers = [0, 1, 2, 3].map((i) => { const g = kit.live(bar, -0.27 + i * 0.18, 0.06, 0); kit.box(g, '#6b3a22', 0.165, 0.1, 0.72); kit.box(g, '#7d4629', 0.11, 0.115, 0.66); return g })
    for (const [i, c] of (['#d8343c', '#ffd24a', '#3f8f4c'] as const).entries()) kit.box(wrapper, c, 0.8, 0.2, 0.28, 0, 0.03, -0.28 + i * 0.28)
    kit.sign(wrapper, 'KVIKK', 0.2, 0, 0.234, 0.0, { bg: '#ffd24a', ink: '#d8343c', font: '700 92px Arial, sans-serif' }).rotation.x = -Math.PI / 2
    kit.ball(lunch, '#f58a1f', 0.11, 0.42, 0.1, 0.72); kit.ball(lunch, '#f58a1f', 0.11, 0.62, 0.1, 0.86)
    const mouths: P3[] = [[-1.05, 0.72, 0.3], [-0.37, 0.6, 0.28], [0.31, 0.74, 0.3], [1.12, 0.93, 0.45]]
    secret('lunch', lunch, {
      seconds: 8,
      cues: [[0.2, () => sound.hiss({ from: 3000, to: 5000, dur: 0.6, vol: 0.09 })], ...[0, 1, 2, 3].flatMap((i): Cue[] => [[1.5 + i * 0.6, () => { sound.note(74 + i * 3, { voice: 'wood', dur: 0.1, vol: 0.25 }); sound.hiss({ from: 3000, to: 1000, dur: 0.08, vol: 0.15 }) }], [4.4 + i * 0.12, () => sound.note(50 + i, { voice: 'wood', dur: 0.06 })]]), [5.2, () => { sound.tune('60:.4 55:.4 64:1', { bpm: 200, voice: 'brass', vol: 0.07 }); puff(spot(lunch, 1.12, 1.5, 0.1), 16) }], [6.2, () => sparks.burst(spot(lunch, 1.12, 1, 0.4), { n: 14, colors: ['#6b3a22', '#e8c48a'], up: 1 })]],
      play(t) {
        const open = ramp(t, 0.2, 1), lift = hold(t, 0.1, 0.7, 7.2, 7.8)
        bar.position.y = 0.02 + 0.45 * lift; bar.rotation.x = 0.6 * lift
        wrapper.position.set(0, 1.2 * open, -1 * open); wrapper.rotation.x = -3 * open; size(wrapper, 1 - open + ramp(t, 7.5, 8)); if (t > 7.4) { wrapper.position.set(0, 0, 0); wrapper.rotation.x = 0 }
        fingers.forEach((g, i) => {
          const s = 1.5 + i * 0.6, k = ramp(t, s, s + 0.55), [x, y, z] = mouths[i], eaten = i < 3 ? 0.5 * ramp(t, 4.4, 4.6) + 0.5 * ramp(t, 5.2, 5.4) : 0.4 * ramp(t, 5.7, 5.8) + 0.6 * ramp(t, 6.2, 6.3), back = t > 7.4
          // The bar leans, the fingers fly to whoever is next.
          const to = v3(x + 0.35, y, z).sub(v3(0, 0.47, 0.95)).applyAxisAngle(v3(1, 0, 0), -0.6)
          g.position.set(back ? -0.27 + i * 0.18 : lerp(-0.27 + i * 0.18, to.x, k), back ? 0.06 : lerp(0.06, to.y, k) + 0.7 * hop(t, s, s + 0.55), back ? 0 : lerp(0, to.z, k))
          g.rotation.set(-0.5 * (back ? 0 : k), 0, 0); size(g, back ? 1 : lerp(1, 0.75, k) * (1 - eaten))
        })
        eaters.forEach((p, i) => { const s = 1.5 + i * 0.6, h = hold(t, s + 0.2, s + 0.5, 5.3, 5.7); p.armL.rotation.x = p.armR.rotation.x = -1.7 * h; p.armL.rotation.z = 0.25 * h; p.armR.rotation.z = -0.25 * h; p.head.rotation.x = 0.13 * hold(t, 4.3, 4.5, 5.2, 5.5) * Math.sin(t * 22 + i); p.head.rotation.y = 0.9 * hold(t, 5.5, 5.8, 7.2, 7.6) })
        noggin.rotation.x = -0.25 * hold(t, 5, 5.2, 6.6, 7); noggin.rotation.z = 0.14 * hold(t, 6.2, 6.3, 7, 7.3) * Math.sin(t * 14); noggin.position.y = 0.88 + 0.07 * hold(t, 5, 5.2, 7, 7.4) * Math.abs(Math.sin(t * 12))
        jaw.scale.set(1 + 0.5 * hold(t, 5.1, 5.3, 7, 7.5), 1 + 2.4 * hold(t, 5.1, 5.3, 6.2, 6.3) + 1.2 * hold(t, 6.4, 6.5, 7, 7.2) * Math.abs(Math.sin(t * 13)), 1)
      },
      idle(t) { noggin.rotation.y = 0.35 * Math.max(0, Math.sin(t * 0.9)); eaters.forEach((p, i) => (p.head.rotation.y = 0.35 * Math.sin(t * 0.8 + i * 1.7))) },
      focus: 0.19, look: [0.1, 1.85, 0.1], photo: 4.2,
    })

    // ==================== dragon-style timber ====================
    /** A steep timber gable with dragons, facing +z. */
    const gable = (p: T.Object3D, x: number, y: number, z: number, w: number, h: number, d: number, { rise = w * 0.85, turn = 0, wall = WOOD, dragons = true } = {}) => {
      const g = kit.group(p, x, y, z), a = w / 2, tilt = Math.atan2(rise, a), len = Math.hypot(a, rise) + 0.16; g.rotation.y = turn
      kit.cut(g, wall, [[-a, 0], [a, 0], [a, h], [0, h + rise], [-a, h]], d)
      for (const s of [-1, 1]) {
        const low = kit.box(g, DARK, len, 0.05, d + 0.26, (s * a) / 2 + s * 0.05, h + rise / 2 - 0.07, 0); low.rotation.z = -s * tilt
        const top = kit.box(g, SNOW, len - 0.03, 0.1, d + 0.2, (s * a) / 2 + s * 0.055, h + rise / 2 - 0.02, 0); top.rotation.z = -s * tilt
        if (dragons) { const e = s * (d / 2 + 0.1), y2 = h + rise; kit.tube(g, GOLD, [[0, y2, e], [0, y2 + 0.16, e + s * 0.07], [0, y2 + 0.3, e + s * 0.05], [0, y2 + 0.34, e + s * 0.2]], 0.035) }
      }
      return g
    }
    const panes = (g: T.Object3D, xs: number[], ys: number[], z: number, w = 0.15, h = 0.2) => { for (const x of xs) for (const y of ys) { kit.box(g, GOLD, w + 0.05, h + 0.05, 0.03, x, y - 0.025, z); kit.box(g, kit.window, w, h, 0.05, x, y, z) } }

    // ==================== Frognerseteren and its cake ====================
    const [FX, FZ] = at(59.9777, 10.6775), FY = up(FX, FZ) + 0.12
    const inn = kit.live(root, FX, FY, FZ); inn.rotation.y = 0.05
    kit.box(inn, '#8d8781', 3.5, 1.5, 2.9, 0, -1.55, 0.55); kit.box(inn, SNOW, 3.6, 0.08, 3, 0, -0.07, 0.55); kit.disk(inn, '#edf4f8', 2.75, 1.6, 0, -1.62, 0.5, 2.15, 18)
    kit.box(inn, '#9a9189', 2.7, 0.24, 1.15, 0, 0, -0.45)
    const wing = gable(inn, 0, 0.24, -0.45, 1.05, 0.75, 2.6, { turn: Math.PI / 2 }), hall = gable(inn, -0.55, 0.24, -0.2, 1, 0.95, 1.3)
    panes(hall, [-0.27, 0, 0.27], [0.2, 0.6], 0.65); panes(hall, [0], [1.05], 0.65, 0.2, 0.25); kit.box(hall, GOLD, 1.1, 0.05, 0.1, 0, 0.5, 0.68)
    for (const z of [0.25, 0.62, 0.99]) { kit.box(wing, GOLD, 0.03, 0.27, 0.2, -0.53, 0.2, z); kit.box(wing, kit.window, 0.05, 0.22, 0.15, -0.53, 0.225, z) }
    kit.box(inn, '#8d8781', 0.2, 0.9, 0.2, 0.55, 1.4, -0.65); kit.box(inn, SNOW, 0.24, 0.06, 0.24, 0.55, 2.3, -0.65)
    kit.halo(inn, '#ffb85c', 2.6, 0, 0.7, 0.6, { strength: 0.4 })
    for (const x of [-1.7, 1.7]) kit.rod(inn, DARK, [x, 0, 2], [x, 0.4, 2], 0.03)
    const table = kit.group(inn, 0.4, 0, 1.15); kit.disk(table, DARK, 0.14, 0.24); kit.disk(table, '#a9794f', 0.72, 0.06, 0, 0.24, 0); kit.disk(table, '#ffffff', 0.62, 0.03, 0, 0.3, 0)
    const N = 6, slices = Array.from({ length: N }, (_, i) => {
      const g = kit.live(inn, 0.4, 0.33, 1.15), a0 = (i / N) * TAU, wedge = (c: string, r: number, h: number, y: number) => kit.mesh(g, new T.CylinderGeometry(r, r, h, 8, 1, false, a0, TAU / N).translate(0, h / 2, 0), c, 0, y, 0)
      wedge('#d99a4e', 0.55, 0.22, 0); wedge('#f3d08a', 0.53, 0.08, 0.2); wedge('#c98338', 0.56, 0.04, 0.27)
      const m = a0 + TAU / N / 2
      // Cut sides, so that a slice taken out leaves something to look at.
      for (const a of [a0, a0 + TAU / N]) { const w = kit.box(g, '#f3dba4', 0.012, 0.28, 0.52, Math.sin(a) * 0.27, 0.01, Math.cos(a) * 0.27); w.rotation.y = a }
      kit.ball(g, '#ffffff', 0.12, Math.sin(m) * 0.34, 0.34, Math.cos(m) * 0.34, 0.09); kit.ball(g, '#c8303f', 0.035, Math.sin(m) * 0.34, 0.44, Math.cos(m) * 0.34)
      return { g, m }
    })
    const cook = kit.person(inn, 0.35, 0, 0.35, { coat: '#ffffff', trousers: '#33405a', hair: '#a5612e', size: 1.5 }); kit.disk(cook.head, '#ffffff', 0.09, 0.13, 0, 0.13, 0, 0.12)
    const treat = kit.live(cook.armR, 0.03, -0.17, 0.02); treat.scale.setScalar(1.7); kit.disk(treat, '#ffffff', 0.12, 0.015); kit.box(treat, '#d99a4e', 0.12, 0.08, 0.1, 0, 0.015, 0); kit.ball(treat, '#ffffff', 0.05, 0, 0.11, 0)
    const hungry = [['#c8303f', '#f0f0ee'], ['#2f78b7', '#ffd24a'], ['#e9b23b', '#c8303f'], ['#8a5a9e', '#7fd6c4'], ['#3f8f6c', '#f0f0ee'], ['#e8402f', '#24406f'], ['#ff8fb4', '#24406f']].map(([c, hat], i) => { const g = doll(inn, c, { hat, skis: '#e9b23b', size: i === 6 ? 1 : 1.35 }); return { g, arms: poles(g, c) } })
    const past6 = (t: number, i: number) => part(t, 0.7 + i * 0.55, 2.5 + i * 0.55)
    let smoke = 0
    secret('cake', inn, {
      seconds: 9.5,
      cues: [[0.1, () => sound.tune('60:.5 64:.5 67:1', { bpm: 200 })], ...hungry.slice(0, 6).map((_, i): Cue => [1.6 + i * 0.55, () => { sound.glide(500, 900 + i * 60, { dur: 0.15, vol: 0.09 }); sound.hiss({ from: 1500, to: 700, dur: 0.3, vol: 0.09 }); sparks.burst(spot(inn, 0.4, 0.6, 1.2), { n: 8, colors: ['#d99a4e', '#ffffff'], up: 1 }) }]), [6, () => sound.tune('64:.7 60:1.2', { bpm: 130, voice: 'brass', vol: 0.06 })], [7.4, () => sound.tune('67:.5 72:.5 76:1.5', { bpm: 190, voice: 'glass' })]],
      play(t) {
        slices.forEach(({ g, m }, i) => {
          // Slices go in the order they lie nearest the track.
          const taken = t > 1.6 + i * 0.55 && t < 9, s = hungry[i].g
          g.visible = !taken || past6(t, i) < 1
          if (taken) { g.position.copy(s.position); g.position.y += 0.95; g.position.x -= Math.sin(m) * 0.35 - 0.1; g.position.z -= Math.cos(m) * 0.35; } else g.position.set(0.4, 0.33 + 0.05 * boing(t, 0.1, 14, 3), 1.15)
          g.scale.setScalar(t >= 9 ? Math.max(0.01, pop(part(t, 9, 9.4))) : 1)
        })
        hungry.slice(0, 6).forEach(({ g, arms }, i) => { const k = past6(t, i); g.visible = t > 0 && k > 0 && k < 1; g.position.set(lerp(-1.9, 2, k), 0.03 + 0.25 * hop(k, 0.8, 1), 1.85); g.rotation.set(0.15, Math.PI / 2, 0, 'YXZ'); stride(arms, t * 1.4 + i, 0.8); if (k > 0.5) arms.forEach((a, j) => (a.rotation.z = (j ? 1 : -1) * 2.6)) })
        const late = hungry[6], c = ramp(t, 4.9, 6), gone = ramp(t, 8.9, 9.3)
        late.g.visible = c > 0 && t < 9.4; late.g.position.set(lerp(-1.8, 0.42, c), 0.03, 1.95); late.g.rotation.set(0, lerp(Math.PI / 2, Math.PI, ramp(t, 5.8, 6.2)), 0, 'YXZ'); late.g.scale.setScalar(Math.max(0.01, 1 - gone))
        late.arms.forEach((a, j) => { a.rotation.x = -0.5; a.rotation.z = (j ? 1 : -1) * 2.7 * hold(t, 7.6, 7.9, 8.8, 9.1) }); late.g.rotation.z = 0.12 * hold(t, 6, 6.3, 7, 7.3); late.g.position.y += 0.12 * hold(t, 7.7, 7.8, 8.7, 8.8) * Math.abs(Math.sin(t * 9))
        // And then the kitchen turns out to have one more.
        const out = ramp(t, 6.6, 7.4) * (1 - gone); cook.g.position.set(lerp(0.2, 1.25, out), 0, lerp(0.35, 1.35, out)); cook.g.rotation.y = lerp(0, -0.9, out); cook.walk(t * 9, 0.5 * hold(t, 6.6, 6.7, 7.2, 7.4)); cook.armR.rotation.x = -1.5 * out; treat.visible = out > 0.03; treat.rotation.x = 1.5 * out; cook.armL.rotation.z = -1.8 * hold(t, 2, 2.4, 4.6, 5)
      },
      idle(_, dt) { if ((smoke += dt) > 0.8) { smoke = 0; sparks.burst(spot(inn, 0.55, 2.4, -0.65), { n: 1, colors: ['#ffffff', '#e8eef2'], up: 0.7, speed: 0.1, gravity: -0.3, size: 0.09, life: 1.7 }) } },
      walk: [[0, 0, 33, 0.8]], focus: 0.22, look: [0.2, 1.3, 1.2], photo: 3.1,
    })

    // ==================== Korketrekkeren ====================
    // From Frognerseteren down the east side to Midtstuen. The bends are wider than life, or nobody would see them.
    const [SX, SZ] = at(59.9768, 10.6792), [EX, EZ] = at(59.9619, 10.6833)
    const run = route([[SX + 1, SZ + 0.3], [9.7, -11.2], [10.7, -10], [9.5, -8.9], [9.5, -7.7], [11.6, -7.4], [13.1, -6.6], [12.8, -5.4], [11.1, -5.3], [11.2, -4.3], [13, -3.6], [14.6, -2.4], [14.4, -0.9], [13, -0.2], [12.7, 0.9], [13.8, 1.8], [14.4, 3], [13.2, 4.3], [11.7, 4.7], [11.6, 6], [EX - 0.5, EZ - 0.9]], 0.06)
    cord('#cfe1ec', beside(run, 0, -0.13), 0.21); for (const s of [-0.3, 0.3]) cord('#ffffff', beside(run, s, 0.03), 0.085)
    // The metro comes up from the city in the east and goes the long way round: Midtstuen, Besserud, Holmenkollen, Lillevann, Frognerseteren.
    const railway: P2[] = ([[59.9623, 10.6885], [59.9613, 10.683], [59.9597, 10.6783], [59.9577, 10.6734], [59.9588, 10.668], [59.9603, 10.6628], [59.9628, 10.6596], [59.9663, 10.6599], [59.9668, 10.6555], [59.9702, 10.6503], [59.975, 10.6475], [59.9792, 10.6502], [59.9813, 10.6535], [59.982, 10.659], [59.98, 10.6655], [59.9794, 10.6716], [59.9791, 10.6766]] as P2[]).map(([a, b]) => at(a, b)).map(([x, z], i, all): P2 => { const most = i === 0 ? R - 0.6 : z > 4 && x > -3 ? 14.9 : R - 1.4, d = Math.hypot(x, z), last = i > all.length - 4 ? 1.1 : 0; return d > most ? [(x * most) / d, (z * most) / d] : [x, z - last] })
    railway.splice(6, 3, ...BEND, [-11.6, 2.2], [-10.9, 0.2], [-12.1, -1])
    railway[0] = [railway[0][0] * 1.032, railway[0][1] * 1.032]
    const LAST = railway.length - 1
    const rail = route(railway, 0.1), stopAt = (i: number) => { let best = 0, d = 99; for (let k = 0; k <= 300; k++) { const p = rail.at(k / 300), e = Math.hypot(p.x - railway[i][0], p.z - railway[i][1]); if (e < d) { d = e; best = k / 300 } } return best }
    for (const s of [-0.12, 0.12]) cord('#6d7780', beside(rail, s, 0.1), 0.024)
    for (const [i, side] of [[1, 0.75], [5, 0.75], [LAST, -0.75]] as const) {
      const s = stopAt(i), p = rail.at(s), w = rail.way(s), qx = p.x - w.z * side, qz = p.z + w.x * side, stop = kit.group(root, qx, Math.max(up(qx, qz), up(p.x, p.z)) + 0.03, qz); stop.rotation.y = Math.atan2(w.z, -w.x) + (side < 0 ? Math.PI : 0)
      kit.box(stop, '#b8c4cc', 1.3, 0.92, 0.6, 0, -0.8, 0); kit.box(stop, WOOD, 1, 0.5, 0.1, 0, 0.12, -0.2); kit.box(stop, '#d8343c', 0.7, 0.05, 0.16, 0, 0.26, -0.06); kit.box(stop, SNOW, 1.2, 0.08, 0.6, 0, 0.62, 0.08); kit.rod(stop, '#6d7780', [0.75, 0, 0.1], [0.75, 0.9, 0.1], 0.025)
      const t = kit.group(stop, 0.75, 0.95, 0.1); t.rotation.y = -stop.rotation.y - 0.28; kit.disk(t, '#ffffff', 0.2, 0.03).rotation.x = Math.PI / 2; kit.sign(t, 'T', 0.23, 0, 0, 0.04, { ink: '#1d5fb0', font: '700 110px Arial, sans-serif' })
    }
    { const spot = (i: number): P2 => { const p = rail.at(stopAt(i)); return [p.x, p.z] }; waters('metro-oslo', { lane: onRails([[{ long: rail.len, at: (d) => { const { x, y, z } = rail.at(d / rail.len); return { x, y: y + 0.1, z } } }]], [[...spot(1), 'Midtstuen'], [...spot(5), 'Holmenkollen'], [...spot(LAST), 'Frognerseteren']]), size: 2, far: 2, hills: up }) }
    const metro = carries(kit.live(root), 'metro-oslo'), eye = kit.live(root), MID = stopAt(1), TOP = 0.985, CAR = 1.02 / rail.len, cars = [0, 1].map((i) => { const g = kit.live(metro), along = kit.group(g); along.rotation.y = -Math.PI / 2; vehicles.railcar(kit, along, 'metro', { len: 0.98, h: 0.4, w: 0.42, y: 0.1, nose: i ? -1 : 1 }); kit.box(g, SNOW, 0.36, 0.04, 0.86, 0, 0.52, 0); return g })
    const sledger = (c: string, hat: string) => { const g = kit.live(metro), d = doll(g, c, { hat, size: 1.35 }, true); d.position.set(0, 0.02, -0.05); for (const s of [-1, 1]) { kit.box(d, '#33405a', 0.07, 0.07, 0.24, s * 0.055, 0.08, 0.13); kit.box(g, '#a9794f', 0.03, 0.05, 0.75, s * 0.15, 0, 0.06) } kit.box(g, '#c8303f', 0.36, 0.035, 0.62, 0, 0.07, 0.02); const arms = [-1, 1].map((s) => limb(g, c, s)); arms.forEach((a) => { a.position.set(a.position.x * 1.35, 0.46, -0.05); a.scale.setScalar(1.35) }); return { g, arms } }
    const team = [sledger('#2f78b7', '#ffd24a'), sledger('#ff8fb4', '#ffffff'), sledger('#3f8f6c', '#e8402f')]
    let where = MID // the train goes up and down all day, and waits at the bottom when somebody is on their way
    act('sledge', metro, {
      seconds: 13,
      idle(t) {
        const k = (t % 64) / 64, s = 0.03 + 0.955 * (k < 0.5 ? ramp(k, 0.03, 0.47) : 1 - ramp(k, 0.53, 0.97)); where = s
        team.forEach(({ g }) => (g.visible = false)); cars.forEach((g, i) => ride(g, rail, s - i * CAR))
      },
      cues: [...team.flatMap((_, i): Cue[] => [[0.3 + i * 0.5, () => { sound.glide(500, 1300 + i * 150, { dur: 0.6, vol: 0.06 }); sound.hiss({ from: 600, to: 1400, dur: 4, vol: 0.06 }) }], [4.7 + i * 0.5, () => { puff(run.at(1).add(v3(-0.2, 0.2, 0.2)), 30, 2); sound.hiss({ from: 900, to: 200, dur: 0.4, vol: 0.2 }); sound.note(48 - i * 3, { voice: 'wood', dur: 0.15, vol: 0.2 }) }]]), [6.7, () => sound.tune('76:.5 72:1', { bpm: 200, voice: 'glass' })], [7.1, () => sound.glide(130, 420, { dur: 4.2, type: 'triangle', vol: 0.06 })], [11.7, () => sound.tune('67:.5 72:.5 76:.5', { bpm: 260 })]],
      play(t) {
        const climb = ramp(t, 7.1, 11.7), back = t > 12.95 ? 0 : climb, a = run.at(0.45), b = run.at(1), c = rail.at(lerp(MID, TOP, back))
        eye.position.copy(a).lerp(b, ramp(t, 2, 5)).lerp(c.lerp(v3(0, 3, 2), 0.25 * hold(t, 8, 9, 10, 11)), ramp(t, 6.8, 7.6)); eye.position.y += 1.2; eye.updateMatrixWorld()
        cars.forEach((g, i) => ride(g, rail, lerp(t > 0 ? lerp(where, MID + CAR / 2, ramp(t, 0, 4.4)) : MID + CAR / 2, TOP, back) - i * CAR))
        team.forEach(({ g, arms }, i) => {
          const k = part(t, 0.3 + i * 0.5, 4.7 + i * 0.5), s = 0.25 * k + 0.75 * k * k, bump = part(t, 4.7 + i * 0.5, 5.2 + i * 0.5), board = ramp(t, 6 + i * 0.15, 6.7 + i * 0.15)
          g.visible = t > 0 && t < 12.4; g.scale.setScalar(1)
          if (k < 1) { const w = run.way(s), w2 = run.way(s + 0.03), bend = w.x * w2.z - w.z * w2.x; ride(g, run, s); g.rotation.z = T.MathUtils.clamp(bend * 2.2, -0.55, 0.55); arms.forEach((a, j) => (a.rotation.z = (j ? 1 : -1) * (2.4 + 0.3 * Math.sin(t * 12 + i)))) }
          else {
            // Snowbank, then the roof of the train.
            const end = run.at(1), car = cars[i < 2 ? 0 : 1], from = v3(end.x - 0.4 - 0.4 * i, up(end.x - 0.4 - 0.4 * i, end.z + 0.1) + 0.1 + 0.9 * bump * (1 - bump) * 4 * 0.4, end.z + 0.1), roof = v3(0, 0.55, i < 2 ? 0.25 - i * 0.55 : 0).applyQuaternion(car.quaternion).add(car.position)
            g.position.lerpVectors(from, roof, board); g.position.y += 1.1 * hop(board, 0, 1)
            g.rotation.set(0, 0, 0); if (board > 0.5) g.quaternion.copy(car.quaternion); else g.rotation.set(-1.1 * (1 - ramp(t, 5.6, 6)) * bump, -0.9 + i * 0.5, 0, 'YXZ')
            arms.forEach((a, j) => (a.rotation.z = (j ? 1 : -1) * (0.3 + 2.2 * hold(t, 7.2, 7.5, 11.6, 12) + 0.2 * Math.sin(t * 9 + i))))
          }
        })
      },
      focus: 0.42, look: eye,
    })

    // ==================== the museum under the hill ====================
    const MX = -6.1, MZ = 4.9, MY = up(MX, MZ + 0.9) + 0.03, museum = kit.live(root, MX, MY, MZ); museum.rotation.y = -0.35
    kit.box(museum, '#a7b1b8', 2.3, 1.15, 1.6, 0, -0.1, -0.5); kit.box(museum, SNOW, 2.45, 0.16, 1.75, 0, 1.05, -0.5); kit.box(museum, '#8d989f', 1.9, 0.78, 0.05, 0, 0, 0.3); kit.box(museum, kit.window, 0.42, 0.6, 0.06, -0.62, 0.08, 0.31); kit.box(museum, kit.window, 0.42, 0.6, 0.06, 0.62, 0.08, 0.31); kit.box(museum, '#2b3040', 0.55, 0.72, 0.07, 0, 0, 0.31)
    kit.sign(museum, 'SKIMUSEET', 0.23, 0, 0.93, 0.33, { bg: '#24406f', ink: '#ffffff', font: '700 86px Arial, sans-serif' })
    // A row of skis along the roof, oldest to newest.
    for (const [i, c] of ['#8a6a4a', '#a87b4f', '#c9975b', '#c8303f', '#2f78b7', '#ffd24a', '#ff5fa2'].entries()) { const s = kit.box(museum, c, 0.09, 0.75 + 0.05 * i, 0.03, -0.9 + i * 0.3, 1.18, -0.05); s.rotation.z = 0.06 * (i % 2 ? 1 : -1); kit.ball(museum, c, 0.045, -0.9 + i * 0.3 - (i % 2 ? 1 : -1) * 0.05, 1.93 + 0.05 * i, -0.04, 0.06, 0.02) }
    const ages = [
      { sign: '3200 BC', coat: '#8f6b45', trousers: '#6b4a33', hat: '', hair: '#3a2a20', skis: '#8a6a4a', poles: 1 },
      { sign: '1868', coat: '#2b2f3a', trousers: '#4a4f5c', hat: '', hair: '#c9a15c', skis: '#a87b4f', poles: 1 },
      { sign: '1911', coat: '#7c5a3c', trousers: '#5a4030', hat: '#4a3224', hair: '', skis: '#c9975b', poles: 2 },
      { sign: 'NOW', coat: '#ff3f8e', trousers: '#24406f', hat: '#c9f24a', hair: '', skis: '#19c3c9', poles: 2 },
    ].map((a, i) => {
      const g = doll(museum, a.coat, { trousers: a.trousers, hat: a.hat || undefined, hair: a.hair || undefined, skis: a.skis, size: 1.6, long: i === 0 ? 0.95 : 0.7 }), arms = a.poles === 2 ? poles(g, a.coat) : [-1, 1].map((s) => limb(g, a.coat, s, 0.15))
      if (a.poles === 1) { kit.rod(arms[1], '#6b4a35', [0.03, 0.35, -0.02], [0.05, -0.45, 0.02], 0.016); arms[1].rotation.x = -0.4 }
      if (i === 2) { kit.ring(g, '#e9dcc0', 0.085, 0.03, 0, 0.45, 0.02); const f = kit.group(g, 0, 0.15, -0.12); f.scale.setScalar(0.42); kit.flag(f, 0, 0, 0, { h: 1.6 }) }
      const label = kit.live(museum); kit.sign(label, a.sign, 0.25, 0, 0, 0, { ink: i === 3 ? '#d81b6a' : '#33251d' })
      return { g, arms, label, x: -1.35 + i * 0.75 }
    })
    act('museum', museum, {
      seconds: 9.5,
      cues: [...ages.slice(0, 3).map((_, i): Cue => [0.4 + i * 1.3, () => { sound.tune(['45:.5 45:.5 48:1', '55:.5 59:.5 62:1', '60:.5 64:.5 67:1'][i], { bpm: 200, voice: 'wood', vol: 0.2 }); sound.hiss({ from: 700, to: 1400, dur: 0.7, vol: 0.07 }) }]), [4.4, () => { sound.tune('72:.25 76:.25 79:.25 84:.25 88:.5', { bpm: 150, voice: 'glass' }); sound.hiss({ from: 900, to: 3000, dur: 1.6, vol: 0.12 }) }], [6, () => puff(spot(museum, 0.9, 0.2, 1.7), 30, 1.6)], [6.6, () => sound.tune('60:.5 60:.5 60:1', { voice: 'wood', bpm: 240, vol: 0.2 })]],
      play(t) {
        const home = ramp(t, 8.7, 9.3)
        ages.forEach(({ g, arms, label, x }, i) => {
          const s = 0.4 + i * 1.3, on = t > s && t < 9.4
          g.visible = on; g.rotation.order = 'YXZ'
          if (i < 3) {
            const k = ramp(t, s, s + 1.1); g.position.set(x * k, 0.02 - 0.25 * k, lerp(0.35, 1.5, k)); g.rotation.set(0, 0.5 * (1 - k) * (x < 0 ? -1 : 1), 0)
            stride(arms, t, 0.8 * (1 - k)); const look = hold(t, 5.2, 5.5, 6.4, 6.7), wow = hold(t, 6.6, 6.8, 8.4, 8.7); g.rotation.y += 0.9 * look; arms[0].rotation.z = -2.7 * wow; g.position.y += 0.12 * wow * Math.abs(Math.sin(t * 9 + i))
            size(label, on ? pop(part(t, s + 0.9, s + 1.2)) * (1 - home) : 0); label.position.set(x * 1.0, 0.88 + (i % 2) * 0.27, 1.5)
          } else {
            // The latest model cannot stand still. Out of the door, all the way round the others, and a hockey stop.
            const k = part(t, s + 0.1, 6), a = k * TAU * 0.98; g.position.set(lerp(0, 0.95, ramp(k, 0.6, 1)) - 1.75 * Math.sin(a) * (1 - 0.3 * k), -0.05 - 0.2 * Math.min(1, k * 3), lerp(0.35, 1.5, k) + 0.75 * (1 - Math.cos(a)))
            g.rotation.set(k < 1 ? 0.3 : 0, k < 1 ? -a - Math.PI / 2 * hold(k, 0, 0.1, 0.8, 1) : 0, k < 1 ? 0.35 * hold(k, 0.1, 0.3, 0.7, 0.95) : 0); stride(arms, t * 2, k < 1 ? 1.2 : 0); if (k === 1) arms.forEach((m, j) => (m.rotation.z = (j ? 1 : -1) * 2.5 * hold(t, 6.4, 6.7, 8.5, 8.8)))
            size(label, t > 6 ? pop(part(t, 6, 6.3)) * (1 - home) : 0); label.position.set(0.95, 1.15, 1.5)
          }
          g.scale.setScalar(on ? Math.max(0.01, 1.6 * (1 - home)) : 1.6)
        })
      },
      focus: 0.25, look: [-0.1, 1.45, 1],
    })

    // ==================== the chapel ====================
    const [CX, CZ] = ((p) => [p[0] - 0.2, p[1]])(at(59.96565, 10.6724)), chapel = kit.live(root, CX, up(CX, CZ) + 0.04, CZ); chapel.rotation.y = -1.3
    kit.box(chapel, '#9a9189', 1.75, 0.16, 2.1, 0, -0.06, 0)
    kit.box(chapel, '#5a3222', 1.6, 0.5, 1.95, 0, 0.1, 0); for (const s of [-1, 1]) { const r = kit.box(chapel, SNOW, 0.62, 0.09, 2.1, s * 0.66, 0.68, 0); r.rotation.z = -s * 0.75; const u = kit.box(chapel, DARK, 0.66, 0.05, 2.16, s * 0.67, 0.62, 0); u.rotation.z = -s * 0.75 }
    const nave = gable(chapel, 0, 0.55, 0, 0.9, 0.62, 1.7, { rise: 0.85, wall: '#5a3222' }); panes(nave, [0], [0.35], 0.85, 0.2, 0.3)
    gable(chapel, 0, 0.1, 1.05, 0.6, 0.42, 0.5, { rise: 0.42, wall: '#5a3222' }); kit.box(chapel, GOLD, 0.34, 0.45, 0.02, 0, 0.1, 1.31); kit.box(chapel, kit.window, 0.28, 0.4, 0.04, 0, 0.1, 1.31)
    kit.box(chapel, '#5a3222', 0.4, 0.62, 0.4, 0, 1.75, -0.1); kit.cone(chapel, DARK, 0.36, 0.09, 0, 2.36, -0.1, 4).rotation.y = Math.PI / 4; kit.cone(chapel, SNOW, 0.31, 0.75, 0, 2.38, -0.1, 4).rotation.y = Math.PI / 4; kit.rod(chapel, GOLD, [0, 3.1, -0.1], [0, 3.42, -0.1], 0.022); kit.rod(chapel, GOLD, [-0.09, 3.3, -0.1], [0.09, 3.3, -0.1], 0.022)
    kit.box(chapel, '#2b1a14', 0.42, 0.34, 0.2, 0, 1.95, 0.02); const toll = kit.live(chapel, 0, 2.27, 0.14); kit.lathe(toll, '#e2b04a', [[0, 0], [0.05, -0.02], [0.07, -0.15], [0.13, -0.24], [0, -0.22]], 0, 0, 0, 12)
    for (const s of [-1, 1]) for (const z of [-0.55, 0, 0.55]) { kit.box(chapel, GOLD, 0.03, 0.24, 0.16, s * 0.81, 0.24, z); kit.box(chapel, kit.window, 0.05, 0.2, 0.12, s * 0.81, 0.26, z) }
    kit.halo(chapel, '#ffb85c', 1.6, 0, 0.5, 1.6, { strength: 0.4 })
    const flock = [['#c8303f', '#f0f0ee'], ['#2f78b7', '#ffd24a'], ['#e9b23b', '#24406f'], ['#3f8f6c', '#ff8fb4']].map(([c, hat], i) => {
      const g = doll(chapel, c, { hat, size: i === 3 ? 1 : 1.4 }), arms = [-1, 1].map((s) => limb(g, c, s)), pair = kit.live(chapel)
      for (const s of [-1, 1]) { const m = kit.box(pair, c, 0.06, i === 3 ? 0.7 : 1, 0.025, s * 0.05, 0, 0); m.rotation.z = -s * 0.05; kit.ball(pair, c, 0.03, s * (i === 3 ? 0.085 : 0.1), i === 3 ? 0.7 : 1, 0.01, 0.05, 0.02) }
      return { g, arms, pair, x: [-0.75, 0.7, -1.1, 1.05][i] }
    })
    act('chapel', chapel, {
      seconds: 10,
      cues: [...[0.4, 1.3, 2.2, 3.1, 4, 4.9, 5.8].map((s, i): Cue => [s, () => sound.note(i % 2 ? 60 : 64, { dur: 1.6, vol: 0.13 })]), ...[0, 1, 2, 3].map((i): Cue => [2 + i * 0.6, () => { puff(spot(chapel, flock[i].x, 0.1, 1.9), 10, 0.8); sound.note(50, { voice: 'wood', dur: 0.08, vol: 0.18 }) }]), [6.6, () => sound.tune('60:1 64 67 72:3', { bpm: 130, voice: 'organ', vol: 0.12 })]],
      play(t) {
        toll.rotation.x = 0.7 * hold(t, 0.2, 0.6, 5.8, 6.6) * Math.sin(t * 7)
        flock.forEach(({ g, arms, pair, x }, i) => {
          const s = 0.3 + i * 0.6, slide = ramp(t, s, s + 1.6), walk = ramp(t, s + 2.3, s + 4), away = ramp(t, 9.3, 9.8)
          g.visible = t > s && walk < 1; g.position.set(lerp(x * 1.6, lerp(x, 0, ramp(walk, 0, 0.6)), slide), 0.02, lerp(lerp(3.6, 2.05, slide), 1.35, walk)); g.rotation.y = walk > 0 ? Math.PI + lerp(x * 0.9, 0, walk) : Math.PI
          // The skis are carried under the feet, and end up standing in the snow.
          const plant = ramp(t, s + 1.6, s + 1.75); pair.visible = t > s && t < 9.8; pair.position.set(slide < 1 ? g.position.x : x, 0.02 + 0.05 * boing(t, s + 1.75, 25, 6), lerp(g.position.z + 0.5, 1.8, plant)); if (plant >= 1) pair.position.z = 1.8
          pair.rotation.set(lerp(-Math.PI / 2, 0, plant), 0, 0.1 * (i % 2 ? 1 : -1) * plant); pair.scale.setScalar(Math.max(0.01, 1 - away))
          arms.forEach((a, j) => { a.rotation.x = slide < 1 ? 0.7 * Math.sin(t * 8 + j * Math.PI) : 0; a.rotation.z = (j ? 1 : -1) * 0.2 })
        })
      },
      focus: 0.27, look: [0, 1.95, 1],
    })

    // ==================== biathlon ====================
    const [BX, BZ] = [-0.1, -0.7], range = kit.live(root, BX, up(BX, BZ) + 0.02, BZ); range.rotation.y = -0.5
    kit.box(range, '#c8303f', 1.35, 0.035, 0.6, -0.85, 0, 0); for (let i = 1; i < 6; i++) kit.box(range, '#e6b0b4', 0.02, 0.03, 0.5, -0.2 + i * 0.4, 0, 0)
    // The targets face the shooter, turned a little so that we can see them too.
    const wall = kit.live(range, 2.25, 0, -0.15); wall.rotation.y = -0.62; kit.box(wall, '#ffffff', 1.95, 0.55, 0.08, 0, 0.18, 0); for (const x of [-0.85, 0.85]) kit.box(wall, '#33405a', 0.08, 0.2, 0.1, x, 0, 0)
    const dots = [0, 1, 2, 3, 4].map((i) => { const g = kit.live(wall, -0.74 + i * 0.37, 0.455, 0.045); kit.disk(g, '#1d2028', 0.135, 0.02).rotation.x = Math.PI / 2; const lid = kit.live(g, 0, 0, 0.02); kit.disk(lid, '#ffffff', 0.13, 0.02, 0, 0, 0, 0.13, 18).rotation.x = Math.PI / 2; kit.ring(lid, '#2f9e5b', 0.11, 0.022, 0, 0, 0.02); return lid })
    kit.spruce(range, 1.95, -0.9, 1.75, -0.02, { snow: false, color: '#1d5140' }); const load = kit.live(range, 1.95, 0, -0.9); for (const [y, r] of [[0.68, 0.4], [1.1, 0.3], [1.5, 0.21]]) kit.cone(load, '#ffffff', r, 0.42, 0, y, 0, 9)
    const ace = kit.live(range), body = kit.live(ace); { const d = doll(body, '#e8402f', { trousers: '#24406f', hat: '#24406f', skis: '#ffd24a', size: 1.55 }, true); d.rotation.y = Math.PI / 2 }
    const gun = kit.live(body, 0.25, 0.52, 0.1); kit.rod(gun, '#2b2430', [-0.1, 0, 0], [0.62, 0, 0], 0.022); kit.box(gun, '#a9794f', 0.32, 0.09, 0.05, -0.1, -0.07, 0)
    const heart = kit.live(range, -0.95, 1.1, 0), pulse = kit.live(heart); for (const s of [-1, 1]) kit.ball(pulse, '#e8283c', 0.15, s * 0.1, 0.06, 0, 0.15, 0.09); { const p = kit.cone(pulse, '#e8283c', 0.225, 0.3, 0, -0.27, 0, 4); p.rotation.x = 0; p.scale.z = 0.4; const c = p.geometry as T.BufferGeometry; c.rotateX(Math.PI); c.translate(0, 0.3, 0) }
    heart.rotation.y = 0.3
    const shots = [2.6, 3.2, 3.8, 4.4], miss = 5.2, lap = (t: number) => part(t, 6.2, 8.4)
    const beats: number[] = []; { let at = 0.3, gap = 0.28; while (at < 5) { beats.push(at); at += gap; gap *= 1.07 } }
    secret('biathlon', range, {
      seconds: 9.8,
      cues: [...beats.map((s): Cue => [s, () => sound.note(33, { voice: 'wood', dur: 0.12, vol: 0.3 })]), ...shots.flatMap((s, i): Cue[] => [[s, () => { sound.hiss({ from: 3500, to: 500, dur: 0.12, vol: 0.3 }); sparks.burst(spot(gun, 0.7, 0, 0), { n: 5, colors: ['#ffe08a', '#ffffff'], up: 0.5, speed: 0.6 }) }], [s + 0.12, () => sound.note(84 + i * 2, { voice: 'glass', dur: 0.3 })]]), [miss, () => { sound.hiss({ from: 3500, to: 500, dur: 0.12, vol: 0.3 }); sparks.burst(spot(gun, 0.7, 0, 0), { n: 5, colors: ['#ffe08a', '#ffffff'], up: 0.5, speed: 0.6 }) }], [miss + 0.45, () => { puff(spot(range, 1.95, 0.7, -0.7), 50, 1.4); sound.hiss({ from: 500, to: 150, dur: 0.7, vol: 0.25 }) }], [6.1, () => sound.tune('55:.5 51:1', { bpm: 200, voice: 'brass', vol: 0.08 })], [6.3, () => sound.hiss({ from: 700, to: 1500, dur: 2, vol: 0.08 })], [8.6, () => sound.tune('67:.5 72:1', { bpm: 220, voice: 'brass', vol: 0.08 })]],
      play(t) {
        const prone = ramp(t, 0.1, 0.6) * (1 - ramp(t, 5.8, 6.2)), k = lap(t), a = k * TAU, laps = k > 0 && k < 1
        ace.position.set(-0.95 + 1.1 * Math.sin(a) * 0.95, 0.03, -0.95 * (1 - Math.cos(a)) * 0.75); ace.rotation.y = laps ? Math.atan2(0.71 * Math.sin(a), 1.05 * Math.cos(a)) : 0
        body.rotation.z = -1.42 * prone + (laps ? -0.2 : 0); body.position.set(-0.35 * prone, 0.13 * prone, 0)
        // The rifle points at the targets, whatever the body does.
        gun.rotation.z = 1.42 * prone + 1.2 * (1 - prone); gun.position.set(lerp(0.12, 0.05, prone), lerp(0.55, 0.78, prone), lerp(-0.14, 0.12, prone))
        for (const s of [...shots, miss]) gun.position.y -= 0.05 * hold(t, s, s + 0.03, s + 0.06, s + 0.2)
        dots.forEach((g, i) => { const down = i < 4 ? ramp(t, shots[i] + 0.08, shots[i] + 0.18) * (1 - ramp(t, 9.2, 9.5)) : 0; g.visible = down > 0.02; g.scale.set(1, Math.max(0.02, down), 1) })
        size(heart, hold(t, 0.2, 0.5, 5.9, 6.2)); let thump = 0; for (const s of beats) thump += hold(t, s, s + 0.05, s + 0.08, s + 0.24); pulse.scale.setScalar(1 + 0.45 * thump * (1 - 0.6 * ramp(t, 1.5, 4)))
        const drop = part(t, miss + 0.1, miss + 0.5); load.position.y = -1.15 * drop * drop; load.scale.set(1 + drop * 0.5, Math.max(0.05, 1 - 0.9 * drop), 1 + drop * 0.5); if (t > 9.2) { load.position.y = 0; load.scale.setScalar(Math.max(0.05, ramp(t, 9.2, 9.8))) }
      },
      focus: 0.24, look: [0.75, 1.45, 0], photo: 4.05,
    })

    // ==================== the troll ====================
    const TX = 7.2, TZ = 7.2, troll = kit.live(root, TX, up(TX, TZ) - 0.12, TZ); troll.rotation.y = -1.6
    const stone = '#8b9196', shade = '#747b81'
    const torso = kit.live(troll); kit.ball(torso, stone, 0.62, 0, 0.5, 0, 0.62, 0.5); for (const s of [-1, 1]) { kit.ball(torso, shade, 0.24, s * 0.42, 0.22, 0.42, 0.25, 0.34); kit.ball(torso, stone, 0.17, s * 0.42, 0.1, 0.75, 0.12, 0.24) }
    const mug = kit.live(troll, 0, 1.05, 0.1); kit.ball(mug, stone, 0.46, 0, 0.28, 0, 0.42, 0.4); kit.ball(mug, shade, 0.3, 0, 0.52, 0.2, 0.07, 0.2)
    const nose = kit.live(mug, 0, 0.3, 0.36); { const m = kit.cone(nose, '#9aa0a4', 0.13, 0.62, 0, 0, 0, 12); m.rotation.x = 1.35; kit.ball(nose, '#9aa0a4', 0.15, 0, 0, 0.02); kit.ball(nose, '#a7a29f', 0.1, 0, 0.13, 0.56) }
    for (const s of [-1, 1]) { kit.ball(mug, stone, 0.12, s * 0.48, 0.3, -0.05, 0.2, 0.06) }
    const eyes = [-1, 1].map((s) => { const g = kit.live(mug, s * 0.19, 0.42, 0.33); kit.ball(g, '#fff6d8', 0.095); kit.ball(g, '#241d2b', 0.045, 0, 0, 0.065); return g })
    kit.rod(mug, '#5c6267', [-0.17, 0.08, 0.38], [0.17, 0.08, 0.38], 0.022)
    // Snow on everything, as on any other boulder.
    const cap = kit.live(mug, 0, 0.5, 0); kit.ball(cap, SNOW, 0.5, 0, 0.06, -0.04, 0.24, 0.42); kit.ball(cap, SNOW, 0.2, 0, -0.03, 0.42, 0.09, 0.3); const shoulders = kit.live(troll, 0, 0.88, -0.05); for (const s of [-1, 1]) kit.ball(shoulders, SNOW, 0.3, s * 0.38, 0, 0, 0.14, 0.34)
    const fists = [-1, 1].map((s) => { const a = kit.live(troll, s * 0.55, 0.85, 0.05); kit.rod(a, stone, [0, 0, 0], [s * 0.14, -0.55, 0.22], 0.13); kit.ball(a, stone, 0.17, s * 0.15, -0.6, 0.25); return a })
    const mark = kit.live(fists[1], 0.17, -0.62, 0.3); kit.rod(mark, '#6b4a35', [0, 0, 0], [0, -0.45, 0], 0.025); { const b = kit.group(mark, 0, -0.75, 0); b.rotation.x = 2.75; const m = kit.disk(b, '#fff6df', 0.4, 0.04, 0, 0, -0.03, 0.4, 28); m.rotation.x = Math.PI / 2; kit.sign(b, '20', 0.42, 0, 0, 0.02, { ink: '#b3203a' }).scale.setScalar(0.85) }
    const mini = doll(troll, '#e8402f', { hat: '#ffd24a', trousers: '#24406f', skis: '#ffd24a', size: 1 }), wings = [-1, 1].map((s) => limb(mini, '#e8402f', s))
    const top = v3(0, 1.98, 0), tipOf = v3(0, 1.58, 1.05), ground = v3(0, 0.12 - 0.42, 2.7)
    secret('troll', troll, {
      seconds: 9,
      cues: [[0.2, () => sound.glide(60, 95, { dur: 1, type: 'sawtooth', vol: 0.12 })], [0.8, () => { puff(spot(troll, 0, 1.6, 0.1), 60, 2.4); sound.hiss({ from: 500, to: 180, dur: 0.6, vol: 0.2 }) }], [2.7, () => sound.hiss({ from: 700, to: 1800, dur: 0.6, vol: 0.1 })], [3.3, () => sound.glide(400, 1200, { dur: 1.2, vol: 0.06 })], [4.6, () => { puff(spot(troll, 0, -0.2, 2.6), 26); sound.hiss({ from: 900, to: 250, dur: 0.4, vol: 0.16 }) }], [5.9, () => { sound.tune('48:.5 55:.5 60:1.5', { bpm: 200, voice: 'brass', vol: 0.1 }); sparks.burst(spot(troll, 0.9, 2.1, 0.3), { n: 30, colors: ['#ffd24a', '#e8402f', '#ffffff'], up: 2 }) }]],
      play(t) {
        const wake = ramp(t, 0.7, 1.2) * (1 - ramp(t, 8.2, 8.7)), shake = hold(t, 0.3, 0.6, 1.1, 1.4) * Math.sin(t * 38)
        mug.rotation.z = 0.12 * shake; torso.rotation.z = 0.04 * shake
        const bare = t > 0.8 && t < 8.3; size(cap, bare ? 0 : t > 8.2 ? ramp(t, 8.3, 8.9) : 1); size(shoulders, bare ? 0 : t > 8.2 ? ramp(t, 8.3, 8.9) : 1)
        eyes.forEach((e) => { e.visible = wake > 0.03; e.scale.set(1, Math.max(0.03, wake * (1 - hold(t, 1.8, 1.86, 1.9, 1.96)) * (1 - 0.8 * hold(t, 4.9, 5.1, 5.5, 5.7))), 1) })
        const jump = part(t, 2.7, 3.3), fly = part(t, 3.3, 4.6), out = ramp(t, 4.6, 5.3)
        mini.visible = t > 1.5 && t < 8.3; mini.scale.setScalar(Math.max(0.01, pop(part(t, 1.5, 1.9)) * (1 - ramp(t, 8, 8.3))))
        if (fly === 0) mini.position.lerpVectors(top, tipOf, jump * jump); else { mini.position.lerpVectors(tipOf, ground, fly); mini.position.y += 1.5 * 4 * fly * (1 - fly) * 0.7; mini.position.z += out * 0.35 }
        mini.rotation.x = fly === 0 ? 0.4 * part(t, 2.4, 2.8) : fly < 1 ? 0.7 : 0; mini.rotation.y = 2.6 * ramp(t, 5.1, 5.5); wings.forEach((a, j) => (a.rotation.z = (j ? 1 : -1) * (fly < 1 ? 0.4 + 0.5 * fly : 2.6 * hold(t, 5.9, 6.1, 7.9, 8.2) + 0.2)))
        // A long, hard look. Then the mark.
        const give = hold(t, 5.6, 6, 7.8, 8.3); mug.rotation.x = 0.35 * hold(t, 3.4, 4.6, 5.6, 6); fists[1].rotation.x = -2.75 * give; fists[1].rotation.z = 0.35 * give; mark.visible = give > 0.15; nose.scale.setScalar(1 + 0.25 * boing(t, 3.3, 22, 5)); fists[0].rotation.x = -0.25 * give; mug.rotation.y = 1.15 * give; mark.rotation.y = -1.25 * give
      },
      focus: 0.23, look: [0.1, 1.85, 0.9], photo: 6.6,
    })

    // ==================== the lit trail and the moose ====================
    const trail = route([[2.6, -11.4], [1.4, -9.9], [2.9, -8.8], [5.3, -8.9], [7.1, -8.2], [7, -6.9], [5, -6.2], [2.7, -6], [2, -4.8], [3.3, -3.8], [4.9, -3.1], [4.6, -1.6], [3.6, -0.6]], 0.05)
    grooves(trail, 0.1)
    const lit = kit.live(root), LAMPS = 11, bulbs = Array.from({ length: LAMPS }, (_, i) => {
      const s = 0.03 + (i / (LAMPS - 1)) * 0.94, p = trail.at(s), w = trail.way(s), side = 0.45, x = p.x + w.z * side, z = p.z - w.x * side, y = up(x, z) - 0.05
      kit.rod(root, '#5b4636', [x, y, z], [x, y + 1.2, z], 0.03); kit.rod(root, '#5b4636', [x, y + 1.15, z], [x - w.z * 0.2, y + 1.18, z + w.x * 0.2], 0.02)
      const g = kit.live(lit, x - w.z * 0.2, y + 1.12, z + w.x * 0.2); kit.ball(g, kit.glow('#ffe2a0', '#e8eef2', 1.7), 0.08); kit.halo(g, '#ffd08a', 2.1, 0, -0.25, 0, { strength: 0.62 }); return { g, s }
    })
    const nightSkier = doll(lit, '#2f78b7', { hat: '#e8402f', skis: '#ffd24a', size: 1.6 }), nightArms = poles(nightSkier, '#2f78b7'), torch = kit.live(nightSkier, 0, 0.5, 0.1); kit.ball(torch, kit.lit('#fff6d0'), 0.035); const beam = kit.halo(torch, '#fff0c0', 1.5, 0, -0.1, 0.25, { strength: 0.85 })
    const late = ['#c8303f', '#e9b23b', '#3f8f6c'].map((c) => { const g = doll(lit, c, { hat: '#f0f0ee', skis: '#ffd24a', size: 1.45 }), h = kit.live(g, 0, 0.5, 0.1); kit.ball(h, kit.lit('#fff6d0'), 0.04); kit.halo(h, '#fff0c0', 1.4, 0, -0.1, 0.25, { strength: 0.75 }); return g })
    const REST = 0.93, off = (i: number) => 5.4 + i * 0.14

    const MS = 0.47, moose = kit.live(root), beast = kit.live(moose)
    { // About as big as it feels when you meet one.
      const fur = '#4d3527'
      kit.ball(beast, fur, 0.5, 0, 0.98, 0, 0.29, 0.25); kit.ball(beast, '#432d21', 0.27, 0.27, 1.14, 0, 0.27, 0.22); kit.ball(beast, fur, 0.07, -0.48, 1.02, 0)
    }
    const legs = [[0.3, -1], [0.3, 1], [-0.32, -1], [-0.32, 1]].map(([x, s]) => { const l = kit.live(beast, x, 0.85, s * 0.13); kit.rod(l, '#4d3527', [0, 0, 0], [0.01, -0.42, 0], 0.06); kit.rod(l, '#a08a75', [0.01, -0.42, 0], [0, -0.82, 0], 0.045); kit.ball(l, '#2b2024', 0.06, 0.02, -0.82, 0, 0.04); return l })
    const mhead = kit.live(beast, 0.5, 1.28, 0); kit.rod(mhead, '#432d21', [-0.14, -0.12, 0], [0.1, 0.1, 0], 0.14); kit.ball(mhead, '#4d3527', 0.17, 0.18, 0.1, 0, 0.14, 0.12); kit.ball(mhead, '#5d4232', 0.17, 0.4, -0.02, 0, 0.12, 0.105); kit.ball(mhead, '#432d21', 0.05, 0.14, -0.13, 0, 0.13, 0.03)
    for (const s of [-1, 1]) { kit.ball(mhead, '#4d3527', 0.045, 0.04, 0.24, s * 0.15, 0.1, 0.05); kit.ball(mhead, '#17121a', 0.022, 0.26, 0.16, s * 0.1); kit.rod(mhead, '#c9ab7c', [0.1, 0.2, s * 0.08], [0.08, 0.34, s * 0.28], 0.03); kit.ball(mhead, '#c9ab7c', 0.17, 0.08, 0.43, s * 0.42, 0.06, 0.2); for (let i = 0; i < 4; i++) kit.rod(mhead, '#c9ab7c', [0.0 + i * 0.07, 0.43, s * (0.52 + 0.02 * i)], [-0.04 + i * 0.09, 0.66, s * (0.6 - 0.05 * i)], 0.022) }
    const jaw2 = kit.live(mhead, 0.42, -0.1, 0), twig = kit.live(jaw2, 0.12, 0, 0); kit.rod(twig, '#6b4a35', [0, 0, -0.18], [0, 0.03, 0.2], 0.014); for (const z of [-0.12, 0.04, 0.16]) kit.ball(twig, '#2f7a50', 0.05, 0.02, 0.02, z, 0.03, 0.05)
    const shine = kit.live(mhead); for (const s of [-1, 1]) { kit.ball(shine, kit.lit('#ffe27a'), 0.045, 0.3, 0.17, s * 0.1); kit.halo(shine, '#ffe27a', 0.5, 0.32, 0.17, s * 0.1, { always: true, strength: 0.7 }) }
    moose.scale.setScalar(1.15)
    const mid = trail.at(MS), home = v3(mid.x - 1.5, 0, mid.z - 0.7), wayIn = trail.way(MS), standing = Math.atan2(-wayIn.z, wayIn.x); home.y = up(home.x, home.z) - 0.04
    const queue = [['#e8402f', '#ffd24a'], ['#2f78b7', '#f0f0ee'], ['#e9b23b', '#24406f'], ['#ff8fb4', '#7fd6c4']].map(([c, hat]) => { const g = doll(moose, c, { hat, skis: '#ffffff', size: 1.4 }); return { g, arms: poles(g, c) } })
    const farmer = doll(moose, '#3f6b4c', { hat: '#8a5a3c', size: 1.5 }), hayload = kit.live(moose); kit.box(hayload, '#a9794f', 0.4, 0.05, 0.7, 0, 0.02, 0); kit.box(hayload, '#e3bf5a', 0.46, 0.38, 0.62, 0, 0.07, 0); kit.box(hayload, '#c79f3e', 0.48, 0.04, 0.64, 0, 0.24, 0); kit.rod(hayload, '#6b4a35', [0, 0.1, 0.35], [0, 0.45, 0.8], 0.015)
    const inv = new T.Matrix4(), put = new T.Object3D()
    /** The others hang on the moose's group, which walks about, so place them in the world. */
    const world = (g: T.Object3D, k: number) => { moose.updateMatrix(); inv.copy(moose.matrix).invert(); put.scale.setScalar(k); put.updateMatrix(); put.matrix.premultiply(inv).decompose(g.position, g.quaternion, g.scale) }
    const onTrail = (g: T.Object3D, s: number, k: number, side = 0) => { put.position.set(0, 0, 0); ride(put, trail, s, { side }); world(g, k) }
    secret('moose', moose, {
      seconds: 11,
      cues: [[0.3, () => { sound.glide(120, 90, { dur: 0.7, type: 'sawtooth', vol: 0.08 }); puff(home, 14) }], ...[2.6, 3.1, 3.6, 4.1].map((s, i): Cue => [s, () => { sound.hiss({ from: 1600, to: 500, dur: 0.35, vol: 0.14 }); sound.note(62 - i * 3, { voice: 'wood', dur: 0.1, vol: 0.2 }) }]), [5, () => sound.tune('55:1 55:1', { bpm: 150, voice: 'wood', vol: 0.12 })], [6.2, () => sound.tune('60:.5 62:.5 64:.5 67:1', { bpm: 200 })], [7.2, () => sound.glide(110, 170, { dur: 0.5, type: 'sawtooth', vol: 0.09 })], [9.2, () => sound.tune('67:.5 67:.5 72:1', { bpm: 240, voice: 'brass', vol: 0.07 })]],
      play(t) {
        const come = ramp(t, 0.3, 2), go = part(t, 7.4, 10), back = t > 10.3, step = hold(t, 0.3, 0.5, 1.7, 2) + hold(t, 7.3, 7.6, 10, 10.2)
        if (back || t === 0) { moose.position.copy(home); moose.rotation.y = -0.55 }
        else if (go > 0) { const s = MS + go * 0.27, p = trail.at(s), w = trail.way(s); moose.position.copy(p); moose.rotation.y = Math.atan2(-w.z, w.x) }
        else { moose.position.lerpVectors(home, mid, come); moose.position.y = Math.max(up(moose.position.x, moose.position.z), 0); moose.rotation.y = lerp(-0.55, standing, come) }
        beast.scale.setScalar(1)
        moose.scale.setScalar(1.15 * (back ? Math.max(0.01, ramp(t, 10.4, 11)) : 1 - 0.99 * ramp(t, 10, 10.3)))
        legs.forEach((l, i) => (l.rotation.z = 0.5 * step * Math.sin(t * 7 + (i % 3 ? Math.PI : 0)))); beast.position.y = 0.03 * step * Math.abs(Math.sin(t * 7))
        mhead.rotation.y = 0.9 * hold(t, 4.4, 4.8, 5.6, 6); mhead.rotation.z = -0.35 * hold(t, 2, 2.3, 4, 4.3); jaw2.position.y = -0.1 - 0.02 * hold(t, 2.2, 2.4, 7, 7.2) * (1 + Math.sin(t * 9))
        queue.forEach(({ g, arms }, i) => { const s = 1 + i * 0.5, stopAt = MS - 0.085 - i * 0.052, k = 1 - (1 - part(t, s, s + 1.6)) ** 2, on = ramp(t, 8 + i * 0.2, 10.2); g.visible = t > s && t < 10.25; onTrail(g, lerp(0.04, stopAt, k) + on * 0.27, 1.4); g.rotateX(0.3 * boing(t, s + 1.6, 12, 4)); stride(arms, t + i, k < 1 || on > 0.01 ? 1 : 0); if (k === 1 && on < 0.01) arms[0].rotation.z = -1.6 * hold(t, 4.8 + i * 0.1, 5.1 + i * 0.1, 5.8, 6.1) })
        // Somebody comes with dinner.
        const hx = MS + 0.13 + 0.27 * go - 0.03 * part(t, 5.4, 6.6) + 0.12 * (1 - ramp(t, 5.4, 6.8)); farmer.visible = hayload.visible = t > 5.4 && t < 10.25; onTrail(hayload, hx, 1.35 * pop(part(t, 5.4, 5.7))); onTrail(farmer, hx + 0.055, 1.5 * pop(part(t, 5.4, 5.7)))
        shine.visible = false
      },
      idle(t) { mhead.rotation.y = 0.45 * Math.max(0, Math.sin(t * 0.7)); jaw2.position.y = -0.1 - 0.015 * (1 + Math.sin(t * 5)) },
      focus: 0.25, look: [0.3, 1.65, 0.3], photo: 5.3,
    })

    const watch = kit.live(root)
    secret('lights', lit, {
      seconds: 10, solo: true, // the skiers go through the moose
      when: 'night',
      otherwise: 'It is still daylight, and the lamps are resting. Come back after dark.',
      cues: [...bulbs.map((_, i): Cue => [0.5 + i * 0.4, () => sound.note([60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84][i], { voice: 'glass', dur: 0.5, vol: 0.09 })]), [5.3, () => sound.tune('72:.6 72:.6', { bpm: 120, vol: 0.12 })], ...bulbs.map((_, i): Cue => [off(i), () => sound.note(40, { voice: 'wood', dur: 0.06, vol: 0.14 })]), [7.3, () => sound.note(79, { voice: 'glass', dur: 0.2 })], [7.9, () => sound.glide(130, 95, { dur: 0.8, type: 'sawtooth', vol: 0.07 })], [8.4, () => sound.tune('60:.5 64:.5 67:.5 72:1', { bpm: 240 })]],
      play(t) {
        const on = t > 0 && t < 9.8, go = ramp(t, 0.4, 5)
        bulbs.forEach(({ g }, i) => { g.visible = !on || (t > 0.5 + i * 0.4 && t < off(i)) })
        ride(nightSkier, trail, on ? lerp(0.02, 0.62, go) : REST); stride(nightArms, t, hold(t, 0.4, 0.6, 4.6, 5)); nightSkier.rotation.y += 1 * hold(t, 7.2, 7.5, 8.3, 8.6)
        torch.visible = t === 0 || t < 0.05 || !on || t > 7.2 || t < 0.4; beam.scale.setScalar(on ? 2.4 : 1.5)
        // Two yellow eyes. Then the others catch up, each with a small sun on the forehead.
        shine.visible = on && t > 7.7
        late.forEach((g, i) => { const k = ramp(t, 8 + i * 0.2, 9.4 + i * 0.1); g.visible = on && t > 8 + i * 0.2; ride(g, trail, lerp(0.1, 0.53 - i * 0.075, k)) })
        watch.position.copy(trail.at(on ? lerp(0.12, 0.55, go) : 0.55)).lerp(mid.clone().setY(mid.y + 0.8), 0.75 * ramp(t, 6.6, 7.6)); watch.updateMatrixWorld()
      },
      focus: 0.29, look: watch, photo: 4,
    })

    // ==================== fifty kilometres, and the people in the woods ====================
    const course = route([[-0.9, -2.2], [1, -3.2], [1.2, -4.8], [0.3, -5.9], [-1.4, -6.1], [-3.6, -6], [-6, -6.4], [-8.2, -7], [-10, -6.3], [-10.8, -4.6], [-9.9, -2.9], [-7.6, -2.3], [-5.2, -2.6], [-3, -2.6]], 0.04)
    grooves(course, 0.08)
    const CAMP: P2 = [-2.1, -7.7], camp = kit.live(root, CAMP[0], up(...CAMP), CAMP[1])
    { const tent = kit.group(camp, 1.75, 0, -0.75); tent.rotation.y = 0.15; kit.cut(tent, '#f08a2c', [[-0.6, 0], [0.6, 0], [0, 0.85]], 1.2); kit.cut(tent, '#7a3a1c', [[-0.2, 0], [0.2, 0], [0, 0.55]], 1.22); kit.box(tent, SNOW, 0.12, 0.05, 1.1, 0, 0.82, 0) }
    for (let i = 0; i < 3; i++) { const l = kit.rod(camp, '#5b3c2a', [0.75 + Math.cos(i * 2.1) * 0.24, 0.06, 0.1 + Math.sin(i * 2.1) * 0.24], [0.75 - Math.cos(i * 2.1) * 0.24, 0.12, 0.1 - Math.sin(i * 2.1) * 0.24], 0.055); l.name = 'log' }
    kit.disk(camp, '#8fa3ae', 0.4, 0.02, 0.75, 0.01, 0.1)
    const fire = kit.live(camp, 0.75, 0.1, 0.1); kit.cone(fire, kit.lit('#ff8a2a'), 0.17, 0.42, 0, 0, 0, 7); kit.cone(fire, kit.lit('#ffd24a'), 0.1, 0.27, 0.02, 0, 0.06, 7); kit.halo(camp, '#ff9a4a', 2.6, 0.75, 0.45, 0.1, { strength: 0.7 })
    const flagpole = banner(camp, -0.95, 0, -0.6, 1.5); flagpole.name = 'flag'
    const fans = [['#c8303f', '#f0f0ee', 0.2, 0.45, 1.1], ['#24406f', '#c8303f', 1.35, 0.3, -1.4], ['#e9b23b', '#24406f', 0.75, -0.55, 0]].map(([c, hat, x, z, turn], i) => {
      const g = doll(camp, c as string, { hat: hat as string, size: 1.5, turn: turn as number }), arms = [-1, 1].map((s) => limb(g, c as string, s)); g.position.set(x as number, 0, z as number)
      const stick = kit.live(arms[1], 0.02, -0.17, 0); kit.rod(stick, '#6b4a35', [0, 0, 0], [0, -0.34, 0], 0.012); const s = kit.ball(stick, '#b5532f', 0.045, 0, -0.38, 0, 0.1, 0.045); s.rotation.z = 0
      arms[1].rotation.x = -1.15; return { g, arms, stick, x: x as number, z: z as number, turn: turn as number, i }
    })
    const bigflag = kit.live(fans[0].arms[0], 0, -0.16, 0); bigflag.scale.setScalar(0.85); bigflag.rotation.x = Math.PI; kit.flag(bigflag, 0, 0, 0, { h: 1.05 })
    const racers = [['#d8343c', '#ffffff', 1.45], ['#ffd24a', '#2f78b7', 1.45], ['#2f78b7', '#ffd24a', 1.45]].map(([c, hat, k], i) => { const g = doll(camp, c as string, { hat: hat as string, trousers: '#24406f', skis: '#ffffff', size: k as number }); kit.box(g, '#ffffff', 0.12, 0.09, 0.02, 0, 0.22, 0.095); return { g, arms: poles(g, c as string), i } })
    const snack = kit.live(racers[0].arms[1], 0.02, -0.2, 0); kit.rod(snack, '#6b4a35', [0, 0, 0], [0, -0.2, 0], 0.014); kit.ball(snack, '#b5532f', 0.055, 0, -0.25, 0, 0.12, 0.055)
    const near = (() => { let best = 0, d = 99; for (let i = 0; i <= 100; i++) { const p = course.at(i / 100), e = Math.hypot(p.x - CAMP[0] - 0.8, p.z - CAMP[1] - 1.5); if (e < d) { d = e; best = i / 100 } } return best })()
    const local = (g: T.Object3D, s: number, side = 0) => { ride(g, course, s, { side }); g.position.sub(camp.position) }
    act('fifty', camp, {
      seconds: 10,
      cues: [[0.2, () => sound.tune('67:.5 r:.25 67:.5 r:.25 67:.25 67:.25 72:1', { bpm: 170, voice: 'brass', vol: 0.08 })], [1.6, () => sound.hiss({ from: 800, to: 1500, dur: 2.4, vol: 0.09 })], ...[2, 2.5, 3, 3.5, 4, 4.5].map((s, i): Cue => [s, () => sound.note(i % 2 ? 76 : 79, { dur: 0.4, vol: 0.07 })]), [3.5, () => { sound.glide(500, 1200, { dur: 0.2, vol: 0.12 }); sparks.burst(spot(camp, 1.3, 1, 1), { n: 14, colors: ['#ffd24a', '#b5532f'] }) }], [5.6, () => { puff(course.at(near + 0.2).add(v3(0, 0.2, 0)), 46, 2); sound.hiss({ from: 700, to: 180, dur: 0.5, vol: 0.24 }); sound.note(38, { voice: 'wood', dur: 0.2, vol: 0.25 }) }], [7, () => sound.tune('60:.5 64:.5 67:.5 72:1', { bpm: 230, voice: 'brass', vol: 0.08 })]],
      play(t) {
        racers.forEach(({ g, arms, i }) => { const s = near - 0.27 + part(t, 1 + i * 0.75, 7.2 + i * 0.75) * 0.68; g.visible = t > 1 + i * 0.75 && t < 7.2 + i * 0.75; local(g, s); g.rotation.x += 0.18; stride(arms, t * 1.3 + i, 1.1) })
        snack.visible = t > 3.55; if (t > 3.55) { racers[0].arms[1].rotation.x = -2.3 }
        fans.forEach(({ g, arms, stick, x, z, turn }, i) => {
          const cheer = hold(t, 0.8, 1.1, 8.6, 9)
          if (i === 0) {
            // Ten metres beside a world-class skier. It is further than it looks.
            const start = ramp(t, 1.6, 2.6), dash = part(t, 2.6, 5.4), fall = ramp(t, 5.4, 5.65), upAgain = ramp(t, 7, 7.5), walk = ramp(t, 8.2, 9.8)
            if (start < 1 || t > 8.2) { const p = course.at(near - 0.09).sub(camp.position).add(v3(-0.4, 0, -0.45)), q = course.at(near + 0.2).sub(camp.position).add(v3(-0.4, 0, -0.45)); if (t <= 8.2) { g.position.lerpVectors(v3(x, 0, z), p, start); g.rotation.set(0, lerp(turn, 0.6, start), 0) } else { g.position.lerpVectors(q, v3(x, 0, z), walk); g.rotation.set(0, lerp(2.2, turn, ramp(t, 9.4, 9.9)), 0, 'YXZ') } }
            else { local(g, near - 0.09 + dash * 0.29, 0.6); g.rotation.x = 1.45 * fall * (1 - upAgain) + 0.2 * (1 - fall); g.position.y += 0.35 * hop(t, 5.3, 5.65) + 0.05 * Math.abs(Math.sin(t * 13)) * (dash < 1 ? 1 : 0) + 0.12 * fall * (1 - upAgain) }
            arms[0].rotation.x = -2.9 * Math.max(cheer, 0.0) - 0.25; arms[1].rotation.x = -1.15 * (1 - cheer) + cheer * 0.9 * Math.sin(t * 13); stick.visible = t < 1 || t > 9
          } else if (i === 1) { const give = hold(t, 2.6, 3.3, 3.6, 4.4), glad = hold(t, 3.7, 4, 6, 6.5); g.position.set(lerp(x, 1.25, give), 0.1 * glad * Math.abs(Math.sin(t * 9)), lerp(z, 0.78, give)); g.rotation.y = lerp(turn, 0.6, hold(t, 2.2, 2.8, 8, 8.6)); arms[1].rotation.x = -1.15 - 0.6 * give - 1.2 * glad; arms[0].rotation.x = -2.6 * glad; stick.visible = t < 3.5 || t > 9.2 }
          else { g.position.y = 0.1 * cheer * Math.abs(Math.sin(t * 8)); arms[0].rotation.x = -2.8 * cheer; arms[1].rotation.x = -1.15 }
        })
      },
      idle(t) { fans.forEach(({ arms }, i) => (arms[1].rotation.x = -1.15 + 0.08 * Math.sin(t * 1.5 + i))) },
      focus: 0.25, look: [0, 1.85, 0.9],
    })
    every((t) => { fire.scale.set(1 + 0.12 * Math.sin(t * 9), 1 + 0.22 * Math.sin(t * 13), 1) })

    // ==================== neighbours ====================
    // The big hotel in the dragon style, on the shoulder of the hill south-west of the jump, looking out over the fjord.
    const HX = -10.4, HZ = 8.6, hotel = kit.live(root, HX, up(HX, HZ + 0.4) + 0.12, HZ); hotel.rotation.y = -0.45
    {
      const h = hotel, navy = '#2c3a58', brown = '#4f2f22'
      kit.box(h, '#9a9189', 3.6, 1.5, 1.6, 0, -1.45, 0); const long = gable(h, 0, 0, -0.1, 1, 1.05, 3.3, { turn: Math.PI / 2, rise: 0.75, wall: brown }); long.name = 'hotel'
      for (const s of [-1.15, 0.85]) { const w = gable(h, s, 0, 0.32, 0.86, 1.15, 0.9, { wall: brown }); panes(w, [-0.22, 0.22], [0.15, 0.5, 0.85], 0.455, 0.14, 0.18); panes(w, [0], [1.24], 0.455, 0.14, 0.18); kit.box(w, navy, 0.9, 0.05, 0.05, 0, 0.42, 0.47); kit.box(w, navy, 0.9, 0.05, 0.05, 0, 0.77, 0.47) }
      for (const k of [-0.5, -0.2, 0.1]) for (const y of [0.12, 0.62]) { kit.box(h, GOLD, 0.2, 0.25, 0.03, k, y - 0.025, 0.41); kit.box(h, kit.window, 0.15, 0.2, 0.05, k, y, 0.41) }
      kit.box(h, navy, 1.16, 0.05, 0.3, -0.15, 0.48, 0.52); for (const k of [-0.68, -0.33, 0.02, 0.37]) kit.rod(h, GOLD, [k, 0.5, 0.65], [k, 0.68, 0.65], 0.015); kit.rod(h, GOLD, [-0.7, 0.68, 0.65], [0.4, 0.68, 0.65], 0.018)
      kit.box(h, brown, 0.56, 2.3, 0.56, 1.7, 0, -0.1); kit.box(h, navy, 0.6, 0.08, 0.6, 1.7, 1.5, -0.1); kit.box(h, DARK, 0.7, 0.06, 0.7, 1.7, 2.3, -0.1); kit.cone(h, SNOW, 0.48, 1.05, 1.7, 2.35, -0.1, 4).rotation.y = Math.PI / 4; kit.rod(h, GOLD, [1.7, 3.3, -0.1], [1.7, 3.62, -0.1], 0.022); panes(h, [1.7], [0.6, 1.1, 1.8], 0.19)
      // The terrace, where the patients used to lie.
      kit.box(h, '#8d8781', 3.5, 1.7, 1.35, 0, -1.72, 1.45); kit.box(h, SNOW, 3.56, 0.06, 1.4, 0, -0.03, 1.45); for (const x of [-1.72, 1.72]) kit.rod(h, GOLD, [x, 0, 2.08], [x, 0.3, 2.08], 0.03)
      kit.halo(h, '#ffb85c', 2.4, 0, 0.6, 1, { strength: 0.42 })
    }
    const doctor = kit.person(hotel, -1.5, 0.03, 0.95, { coat: '#ffffff', trousers: '#2b2f3a', hair: '#8f8a86', size: 1.5, turn: 0.7 }), beds = ['#c8303f', '#2f78b7', '#3f8f6c'].map((c, i) => {
      const g = kit.live(hotel, -0.75 + i * 0.85, 0.03, 1.4); kit.box(g, '#f1efe8', 0.42, 0.13, 0.95, 0, 0.1, 0); kit.box(g, '#6b4a35', 0.44, 0.36, 0.05, 0, 0, -0.49); for (const x of [-0.17, 0.17]) kit.rod(g, '#6b4a35', [x, 0, 0.42], [x, 0.1, 0.42], 0.025); kit.box(g, '#ffffff', 0.32, 0.07, 0.2, 0, 0.22, -0.34)
      const cover = kit.live(g, 0, 0.22, 0.12); kit.box(cover, c, 0.46, 0.17, 0.66); const flakes = kit.live(g, 0, 0.38, 0.1); kit.box(flakes, '#ffffff', 0.44, 0.08, 0.62)
      const sick = kit.live(g), body = doll(sick, c, { hat: ['#f0f0ee', '#ffd24a', '#e8402f'][i], skis: '#ffd24a', size: 1.35 }, true); body.name = 'patient'
      return { g, cover, flakes, sick }
    })
    act('hotel', hotel, {
      seconds: 10,
      cues: [[0.2, () => sound.tune('55:1 59:1 62:2', { bpm: 150, voice: 'glass', vol: 0.1 })], ...[1, 2.4, 3.8].flatMap((s): Cue[] => [[s, () => sound.hiss({ from: 400, to: 1300, dur: 0.6, vol: 0.13 })], [s + 0.7, () => sound.hiss({ from: 1300, to: 350, dur: 0.6, vol: 0.13 })]]), ...[0, 1, 2].map((i): Cue => [5.3 + i * 0.5, () => { sound.glide(300, 900 + i * 150, { dur: 0.35, vol: 0.1 }); puff(spot(hotel, -0.75 + i * 0.85, 0.5, 1.4), 24, 1.8) }]), [6.9, () => sound.tune('60:.5 64:.5 67:.5 72:1', { bpm: 230, voice: 'brass', vol: 0.08 })]],
      play(t) {
        // Three deep breaths of cold air, a good helping of snow, and nobody wants to stay in bed.
        const breath = [1, 2.4, 3.8].reduce((v, s) => v + hold(t, s, s + 0.6, s + 0.7, s + 1.3), 0), on = hold(t, 0.1, 0.5, 9.3, 9.8)
        doctor.g.visible = on > 0.01; size(doctor.g, on, 1.5); doctor.armL.rotation.z = -2.6 * breath; doctor.armR.rotation.z = 2.6 * breath; doctor.g.position.y = 0.03 + 0.07 * breath + 0.12 * Math.abs(Math.sin(t * 9)) * hold(t, 6.8, 7, 8.8, 9.1)
        beds.forEach(({ cover, flakes, sick }, i) => {
          const s = 5.3 + i * 0.5, out = part(t, s, s + 0.7), go = ramp(t, 7.3 + i * 0.35, 9.4 + i * 0.1)
          cover.position.set(0.5 * hop(t, s, s + 0.6), 0.22 + 1.2 * hop(t, s, s + 0.6), 0.12 + 0.1 * out); cover.rotation.z = out < 1 ? out * TAU : 0; cover.scale.y = 1 + 0.35 * breath * (1 - out)
          size(flakes, t < s ? ramp(t, 1.5 + i * 0.2, 4.8) : 0); if (t < s) flakes.scale.set(1, Math.max(0.01, 1.4 * ramp(t, 1.5, 4.8)), 1)
          // Flat on their backs, then up on skis on the terrace, then off over the edge of it.
          sick.visible = go < 1 || t < 1
          if (t < s || t > 9.8) { sick.position.set(0, 0.26, 0.28); sick.rotation.set(-Math.PI / 2, 0, 0); sick.scale.setScalar(1); if (t > 9.8) sick.visible = true }
          else { sick.position.set(0, lerp(0.26, 0.03, out) + 0.9 * hop(t, s, s + 0.7) + 0.5 * hop(go, 0.15, 0.6) - 0.35 * ramp(go, 0.3, 1), lerp(0.28, 0.35, out) + 2.6 * go); sick.rotation.set(lerp(-Math.PI / 2, 0, out) + 0.3 * hold(go, 0, 0.1, 0.8, 1), 0.3 * Math.sin(t * 5) * (1 - go) * +(out === 1), 0); sick.scale.setScalar(1 - 0.99 * ramp(go, 0.85, 1)) }
        })
      },
      focus: 0.28, look: [-0.1, 1.5, 1], photo: 4.6,
    })

    // ==================== the tower on the highest hill ====================
    const mast = kit.live(root, MAST[0], up(MAST[0], MAST[1] + 0.5) - 0.05, MAST[1]), signal = kit.glow('#ff4a3a', '#d8343c', 1.6)
    kit.box(mast, '#c3cdd3', 1.2, 0.45, 0.9); kit.box(mast, SNOW, 1.28, 0.08, 0.98, 0, 0.45, 0); kit.box(mast, kit.window, 0.8, 0.18, 0.03, 0, 0.14, 0.46)
    kit.lathe(mast, '#dbe3e7', [[0.34, 0], [0.2, 0.9], [0.17, 2.3], [0.17, 3.2], [0, 3.2]], 0, 0, 0, 14)
    kit.lathe(mast, '#aebdc7', [[0.17, 2.0], [0.46, 2.3], [0.46, 2.4], [0.17, 2.4]], 0, 0, 0, 18); kit.disk(mast, kit.window, 0.44, 0.24, 0, 2.4, 0, 0.44, 18); kit.disk(mast, SNOW, 0.5, 0.08, 0, 2.64, 0, 0.46, 18)
    for (let i = 0; i < 6; i++) kit.disk(mast, i % 2 ? '#ffffff' : '#d8343c', 0.075 - i * 0.006, 0.42, 0, 3.2 + i * 0.42, 0, 0.07 - i * 0.006, 8)
    for (const y of [2.95, 3.12]) kit.ring(mast, '#8d989f', 0.27, 0.03, 0, y, 0).rotation.x = Math.PI / 2
    kit.ball(mast, signal, 0.09, 0, 5.76, 0); kit.halo(mast, '#ff5a4a', 1.7, 0, 5.76, 0, { strength: 0.7 }); kit.halo(mast, '#ffd9a0', 1.6, 0, 2.5, 0.2, { strength: 0.4 })
    const waves = [0, 1, 2].map(() => { const g = kit.live(mast, 0, 5.3, 0); kit.ring(g, kit.lit('#ffd24a'), 1, 0.018).rotation.x = Math.PI / 2; return g })
    const songs = Array.from({ length: 6 }, (_, i) => { const g = kit.live(mast), c = kit.lit(['#ff6fae', '#ffd24a', '#5fd0ff'][i % 3]); kit.ball(g, c, 0.1, 0, 0, 0, 0.075); kit.rod(g, c, [0.085, 0, 0], [0.085, 0.34, 0], 0.018); kit.rod(g, c, [0.085, 0.34, 0], [0.2, 0.24, 0], 0.022); return g })
    const listeners = ['#8a5a9e', '#e9b23b', '#3f8f6c'].map((c, i) => { const g = doll(mast, c, { hat: ['#f0f0ee', '#24406f', '#e8402f'][i], size: 1.55 }); return { g, arms: [-1, 1].map((s) => limb(g, c, s)), x: -0.95 + i * 0.95 } })
    const radio = kit.live(mast, 1.55, 0.02, 1.25), set = [['#a9794f', '#f3dba4'], ['#2b3040', '#7fd6ff']].map(([c, dial], i) => { const g = kit.live(radio); kit.box(g, c, 0.6, 0.36, 0.2); kit.disk(g, i ? '#56626c' : '#6b4a35', 0.12, 0.02, -0.14, 0.18, 0.1, 0.12, 14).rotation.x = Math.PI / 2; kit.box(g, i ? kit.lit(dial) : dial, 0.2, 0.12, 0.02, 0.14, 0.17, 0.1); kit.rod(g, '#8d989f', [0.24, 0.36, 0], [i ? 0.24 : 0.42, 0.72, 0], 0.012); return g })
    act('mast', mast, {
      seconds: 10,
      cues: [[0.2, () => sound.tune('67:.5 72:.5 76:.5 72:.5 74:.5 77:.5 81:1 79:.5 76:.5 72:.5 76:.5 74:1', { bpm: 175, voice: 'wood', vol: 0.16 })], [4.2, () => { sound.note(40, { voice: 'wood', dur: 0.1, vol: 0.3 }); sound.hiss({ from: 5200, to: 4200, dur: 1.9, vol: 0.09 }) }], ...[5.3, 5.6].map((s): Cue => [s, () => sound.note(45, { voice: 'wood', dur: 0.07, vol: 0.24 })]), [6.5, () => { sound.glide(500, 1100, { dur: 0.2, vol: 0.1 }); puff(spot(radio, 0, 0.3, 0.2), 16, 1) }], [6.9, () => sound.tune('67:.5 72:.5 76:.5 72:.5 74:.5 77:.5 81:1', { bpm: 175, voice: 'glass', vol: 0.13 })]],
      play(t) {
        const fm = t > 0 && t < 4.2, digital = t > 6.6 && t < 9.4, music = fm || digital, on = hold(t, 0, 0.3, 9.4, 9.9)
        waves.forEach((g, i) => { const k = (t * 0.7 + i / 3) % 1; g.visible = fm; g.scale.setScalar(Math.max(0.01, 2.6 * k)); g.position.y = 5.3 - 0.6 * k })
        songs.forEach((g, i) => { const k = (t * 0.45 + i / 6) % 1; g.visible = music && t > 0.4; if (fm) { g.position.set(1.5 * Math.sin(i * 2.1 + k * 2) * k, lerp(5.2, 0.9, k), 1.3 * k); g.rotation.y = 0 } else g.position.set(1.55 - 0.5 * Math.sin(i * 3) - k * 1.2, 0.4 + 1.7 * k, 1.3) ; g.scale.setScalar(1.25 * Math.min(1, 5 * k, 5 * (1 - k)) + 0.01) })
        set[0].visible = on > 0.01 && t < 6.5; set[1].visible = t >= 6.5 && on > 0.01; radio.scale.setScalar(Math.max(0.01, on)); radio.rotation.z = 0.12 * boing(t, 5.3, 26, 5) + 0.12 * boing(t, 5.6, 26, 5) + (music ? 0.05 * Math.sin(t * 12) : 0)
        listeners.forEach(({ g, arms, x }, i) => {
          // They dance until somebody pulls the plug. The one next to the radio tries the usual repair.
          size(g, on, 1.55); const hit = i === 2 ? hold(t, 4.8, 5.1, 5.9, 6.2) : 0
          g.position.set(x + (i === 2 ? 0.1 * hit : 0), 0.02 + (music ? 0.13 * Math.abs(Math.sin(t * 6.2 + i)) : 0), 1.3 + (i === 1 ? 0.25 : 0)); g.rotation.y = (music ? 0.7 * Math.sin(t * 3.1 + i) : lerp(0, 1.2, hold(t, 4.3, 4.7, 6.2, 6.5)))
          arms.forEach((a, j) => { a.rotation.z = (j ? 1 : -1) * (music ? 1.9 + 0.6 * Math.sin(t * 6.2 + i + j) : 0.15); a.rotation.x = j && hit ? -1.5 - 0.8 * Math.sin(t * 21) * hit : 0 })
        })
      },
      focus: 0.3, look: [0.3, 2.9, 0.6], photo: 2.6,
    })

    // ==================== the king who jumped ====================
    const royal = kit.live(root, ROYAL[0], up(...ROYAL) - 0.04, ROYAL[1]), bronze = '#8a6b45', dim = '#6f5638'; royal.rotation.y = -0.55
    kit.box(royal, '#8f969b', 1.5, 0.94, 0.85, 0, -0.6, 0); kit.box(royal, SNOW, 1.54, 0.04, 0.89, 0, 0.33, 0)
    { const g = kit.group(royal, -0.2, 0.38, 0); g.rotation.y = 0.9; g.scale.setScalar(1.7)
      const d = doll(g, bronze, { trousers: dim, hat: dim, skin: '#a07e54', skis: dim, long: 0.7 }, true); d.rotation.x = 0.12; for (const s of [-1, 1]) { kit.rod(g, bronze, [s * 0.09, 0.34, 0.02], [s * 0.13, 0.27, 0.17], 0.03); kit.rod(g, dim, [s * 0.13, 0.3, 0.18], [s * 0.15, 0, 0.02], 0.011) } }
    /** A curly dog, once in bronze and once in the flesh. */
    const curly = (p: T.Object3D, c: string, dark: string) => { kit.ball(p, c, 0.13, 0, 0.27, -0.02, 0.12, 0.19); for (const s of [-1, 1]) for (const z of [-0.13, 0.12]) { kit.rod(p, c, [s * 0.065, 0.22, z], [s * 0.065, 0.03, z], 0.026); kit.ball(p, c, 0.042, s * 0.065, 0.05, z) } kit.ball(p, c, 0.1, 0, 0.43, 0.17); kit.ball(p, c, 0.075, 0, 0.52, 0.14); kit.ball(p, dark, 0.05, 0, 0.4, 0.28, 0.04, 0.07); for (const s of [-1, 1]) kit.ball(p, dark, 0.045, s * 0.1, 0.42, 0.15, 0.085, 0.04) }
    const cast = kit.live(royal, 0.42, 0.38, 0.1); cast.rotation.y = 0.9; cast.scale.setScalar(1.35); curly(cast, bronze, dim)
    const dog = kit.live(root), wag = kit.live(dog, 0, 0.3, -0.2); curly(dog, '#3a3438', '#1f1b20'); kit.rod(wag, '#3a3438', [0, 0, 0], [0, 0.14, -0.08], 0.02); kit.ball(wag, '#3a3438', 0.045, 0, 0.16, -0.09)
    const prince = doll(J, '#23345e', { hat: '#d8343c', trousers: '#23345e', skis: '#a87b4f', size: 1.6, long: 0.85 }), flap = [-1, 1].map((s) => limb(prince, '#23345e', s)), crown = kit.live(prince, 0, 0.55, 0); kit.lathe(crown, '#f0b93a', [[0.085, 0], [0.105, 0.11], [0.09, 0.11], [0.075, 0]], 0, 0, 0, 10); for (let i = 0; i < 5; i++) kit.ball(crown, '#f0b93a', 0.022, Math.cos((i / 5) * TAU) * 0.1, 0.13, Math.sin((i / 5) * TAU) * 0.1)
    const guide = kit.live(root), LAND = -2.6, dogFrom = v3(ROYAL[0] + 0.3, 0, ROYAL[1] + 0.9)
    secret('king', royal, {
      seconds: 9.5,
      cues: [[0.3, () => { sound.note(70, { voice: 'wood', dur: 0.07, vol: 0.25 }); sound.glide(420, 260, { dur: 0.12, type: 'sawtooth', vol: 0.07 }) }], [0.65, () => sound.glide(440, 260, { dur: 0.12, type: 'sawtooth', vol: 0.07 })], [1.5, () => sound.hiss({ from: 500, to: 1900, dur: 1.1, vol: 0.12 })], [2.6, () => sound.glide(330, 900, { dur: 1, vol: 0.05 })], [3.7, () => { puff(inJ(0, slope(LAND) + 0.1, LAND), 26); sound.hiss({ from: 900, to: 250, dur: 0.4, vol: 0.18 }) }], [5, () => sound.tune('60:.5 60:.5 67:.5 67:.5 72:1.5', { bpm: 220, voice: 'brass', vol: 0.09 })], [6.2, () => { sound.glide(500, 300, { dur: 0.1, type: 'sawtooth', vol: 0.07 }); sparks.burst(inJ(0, 1.6, 3.6), { n: 34, colors: ['#f0b93a', '#ba1f33', '#ffffff', '#1d3a72'], up: 2.6 }) }]],
      play(t) {
        const slide = part(t, 1.5, 2.6), fly = part(t, 2.6, 3.7), out = ramp(t, 3.7, 5.2), gone = ramp(t, 8.8, 9.3), m = prince.position
        prince.visible = t > 1.2 && gone < 1; prince.scale.setScalar(Math.max(0.01, 1.6 * pop(part(t, 1.2, 1.5)) * (1 - gone)))
        if (fly === 0) { inrun.getPoint(lerp(0.4, 1, slide ** 1.6), m); m.y += 0.08 } else { m.lerpVectors(lip, v3(0, slope(LAND) + 0.05, LAND), fly); m.y += 2.4 * fly * (1 - fly); if (out > 0) { m.z = lerp(LAND, 3.6, out); m.y = slope(m.z) + 0.05 } }
        prince.rotation.x = fly === 0 ? 0.45 : fly < 1 ? 0.25 : 0.35 * (1 - out); prince.rotation.y = 0.8 * ramp(t, 5.1, 5.5); flap.forEach((a, j) => (a.rotation.z = (j ? 1 : -1) * (fly > 0 && fly < 1 ? 1.5 + 0.6 * Math.sin(t * 22) : 2.6 * hold(t, 5.4, 5.8, 8.4, 8.8) + 0.1)))
        size(crown, pop(part(t, 5, 5.4)))
        // The dog has waited in bronze long enough.
        const real = t > 0.25 && t < 9.25; cast.visible = !real; dog.visible = real
        const side = inJ(0.95, slope(1), 1), end = inJ(0.8, slope(3.6), 3.7), go = ramp(t, 3.4, 5.9), p = dog.position
        if (go < 0.45) { p.lerpVectors(dogFrom, side, go / 0.45); p.y = up(p.x, p.z) } else { const z = lerp(1, 3.7, (go - 0.45) / 0.55); p.lerpVectors(side, end, (go - 0.45) / 0.55); p.y = JY + JK * slope(z) }
        p.y += 0.04 + (go > 0 && go < 1 ? 0.22 * Math.abs(Math.sin(t * 13)) : 0.3 * hold(t, 6, 6.2, 8.4, 8.7) * Math.abs(Math.sin(t * 9)) + 0.18 * hop(t, 0.25, 0.6))
        dog.rotation.y = go > 0 && go < 0.45 ? -0.4 : go > 0 && go < 0.97 ? JT : go > 0 ? -1.2 : 0.4; dog.scale.setScalar(1.5 * (1 - gone) + 0.01); wag.rotation.z = 0.7 * Math.sin(t * 20)
        guide.position.set(...ROYAL).setY(royal.position.y); guide.position.set(ROYAL[0], royal.position.y, ROYAL[1]).lerp(inJ(0, slope(0) + 0.6, 0.6), ramp(t, 0.8, 2)); guide.position.y += 0.9; guide.updateMatrixWorld()
      },
      focus: 0.33, look: guide, photo: 3.2,
    })

    // ==================== the stadium ====================
    { // The grandstand along the north-east side of the ski stadium, and the line where everybody lies down and gasps.
      const g = kit.group(root, 3.95, up(3.7, 1.9) - 0.05, 1.75); g.rotation.y = -0.93
      for (let r = 0; r < 4; r++) { kit.box(g, r % 2 ? '#aebdc7' : '#c3cfd7', 2.7, 0.18 + r * 0.2, 0.3, 0, -0.1, 0.35 - r * 0.3); for (let i = 0; i < 9; i++) if (dice(i, r + 40) > 0.3) { const x = -1.2 + i * 0.3, y = 0.08 + r * 0.2, z = 0.35 - r * 0.3; kit.ball(g, bright[Math.floor(dice(i, r + 9) * 8)], 0.085, x, y + 0.08, z, 0.12); kit.ball(g, '#f0c09a', 0.062, x, y + 0.24, z); kit.ball(g, bright[(i * 3 + r) % 8], 0.064, x, y + 0.275, z, 0.045) } }
      kit.box(g, '#8d989f', 2.9, 1.35, 0.12, 0, -0.1, -0.78); kit.box(g, kit.window, 2.5, 0.26, 0.14, 0, 0.88, -0.77); const roof = kit.box(g, SNOW, 3, 0.09, 1.5, 0, 1.34, -0.2); roof.rotation.x = -0.12; for (const x of [-1.4, 1.4]) kit.rod(g, '#8d989f', [x, 0, 0.4], [x, 1.4, 0.4], 0.03)
      const straight = route([[-3, -2.6], [-1.9, -2.55], [-0.9, -2.2]], 0.04); grooves(straight, 0.08)
      const arch = kit.group(root, -1.9, up(-1.9, -2.55), -2.55); arch.rotation.y = Math.PI / 2 - 0.12; for (const x of [-0.62, 0.62]) kit.box(arch, '#24406f', 0.12, 1.15, 0.12, x, -0.05, 0); kit.box(arch, '#24406f', 1.36, 0.32, 0.14, 0, 1.1, 0); for (const s of [-1, 1]) { const b = kit.group(arch, 0, 0, 0); b.rotation.y = s > 0 ? 0 : Math.PI; kit.sign(b, 'FINISH', 0.26, 0, 1.26, 0.08, { bg: '#24406f', ink: '#ffffff', font: '700 86px Arial, sans-serif' }) }
      // Sunday skiers, round and round. They are in no hurry.
      const loop = straight.len + course.len, sunday = [['#e9b23b', '#24406f', 1.4], ['#ff8fb4', '#ffffff', 1], ['#3f8f6c', '#e8402f', 1.4]].map(([c, hat, k], i) => { const d = doll(root, c as string, { hat: hat as string, skis: '#ffffff', size: k as number }); return { d, arms: poles(d, c as string), gap: i < 2 ? i * 0.7 : 14 } })
      every((t) => sunday.forEach(({ d, arms, gap }, i) => { const m = (t * 0.55 + 6 - gap + loop * 4) % loop; if (m < course.len) ride(d, course, m / course.len); else ride(d, straight, (m - course.len) / straight.len); stride(arms, t * 0.7 + i, 0.8) }))
    }

    // ==================== roads ====================
    // Holmenkollveien comes up from the town, passes the end of the outrun, the chapel and the top of Midtstubakken, and stops below
    // Frognerseteren. Kongeveien, the king's road, turns off to the hotel and the museum.
    const road = route(ROADS[0], 0.085)
    const kings = route(ROADS[1], 0.085)
    const drive = route(DRIVE, 0.085)
    const round = (x: number, z: number, r: number) => Array.from({ length: 13 }, (_, i) => v3(x + (i ? r * Math.cos(i / 12 * TAU) : 0), 0, z + (i ? r * Math.sin(i / 12 * TAU) : 0))), [endX, endZ] = ROADS[1][8]
    plough(road, 0.7, { pts: [...kings.pts, ...round(8, -9.8, 0.5)] }); plough(kings, 0.52, { pts: [...road.pts, ...drive.pts.slice(2), ...round(endX, endZ, 0.25)] })
    plough(drive, 0.5, kings)
    { // Room to turn below the museum. It follows the slope, as the road does.
      const pos: number[] = [], on = (a: number, r: number): P3 => { const x = endX + r * Math.cos(a), z = endZ + r * Math.sin(a); return [x, up(x, z) + 0.08, z] }
      for (let i = 0; i < 20; i++) { const a = (i / 20) * TAU, b = ((i + 1) / 20) * TAU; pos.push(...on(0, 0), ...on(b, 0.28), ...on(a, 0.28), ...on(a, 0.28), ...on(b, 0.28), ...on(b, 0.55), ...on(a, 0.28), ...on(b, 0.55), ...on(a, 0.55)) }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); kit.mesh(root, g, '#8b949d')
    }
    for (const [r, n] of [[road, 13], [kings, 5]] as const) for (let i = 0; i < n; i++) { const s = (i + 0.6) / n, p = r.at(s), w = r.way(s), side = (r === road ? 0.5 : 0.42) * (i % 2 ? 1 : -1), x = p.x - w.z * side, z = p.z + w.x * side; kit.lamp(root, x, z, up(x, z) - 0.12, 1.05) }
    { // Parked below the restaurant, with a sign to say what for.
      const y = up(8, -9.7) + 0.05; kit.disk(root, '#8b949d', 0.85, 0.05, 8, y - 0.05, -9.8, 0.85, 20)
      for (const [x, z, a, c] of [[7.98, -10.22, 1.4, '#c8303f'], [8.33, -10.2, 1.6, '#f0f0ee'], [8.67, -10, 1.9, '#2f78b7']] as const) { const g = kit.group(root, x, y, z); g.rotation.y = a; g.scale.setScalar(1.15); kit.box(g, c, 0.46, 0.11, 0.22, 0, 0.05, 0); kit.box(g, '#33405a', 0.25, 0.1, 0.19, -0.02, 0.15, 0); kit.box(g, SNOW, 0.27, 0.04, 0.21, -0.02, 0.25, 0) }
    }
    {
      const wheels = (g: T.Object3D) => { const w = kit.live(root); g.removeFromParent(); w.add(g); g.position.set(0, 0, 0); g.rotation.y = -Math.PI / 2; return w }
      const family = kit.car(root, '#e9b23b'); family.scale.setScalar(1.25); for (const z of [-0.05, 0.05]) kit.box(family, '#c8303f', 0.44, 0.02, 0.035, -0.02, 0.27, z) // skis on the roof
      const van = kit.car(root, '#3f8f6c'); van.scale.setScalar(1.25)
      const bus = vehicles.bus(kit, kit.live(root), 'oslo', { len: 1.05, h: 0.34, w: 0.3, y: 0.07 }); kit.box(bus, SNOW, 0.98, 0.03, 0.26, 0, 0.43, 0)
      const traffic = [[wheels(family), 0], [wheels(van), 0.5], [wheels(bus), 0.34]] as [T.Object3D, number][]
      // Up on the right-hand side, a turn in the car park, down again. In time with the metro, so that nobody is on the level crossing when it comes.
      every((t) => { for (const [g, from] of traffic) { const k = (from + t / 64) % 1, down = k > 0.5, s = down ? 2 - 2 * k : 2 * k; ride(g, road, s, { side: down ? -0.17 : 0.17 }); if (down) { g.rotation.y += Math.PI; g.rotation.x *= -1 } g.scale.setScalar(Math.max(0.01, Math.min(1, s * 25, (1 - s) * 30))) } })
    }

    { // A father with a pram and a dog on a lead, up to the hotel and down again, until somebody falls asleep. Nobody counts him.
      const stroll = route([[0.6, 14], [-2.2, 13.7], [-4.8, 12.6], [-6.9, 11.8], [-7.72, 10.95], [-8.4, 10.62], [-8.95, 10.6]], 0.08)
      const all = kit.live(root); all.scale.setScalar(1.15)
      const dad = kit.person(all, -0.05, 0, -0.17, { coat: '#3f6f5a', trousers: '#2b3040', hat: '#e0a030' })
      const pram = kit.live(all, -0.05, 0, 0.13), navy = '#2c3a58', chrome = '#c3cfd7'
      for (const x of [-0.07, 0.07]) for (const z of [-0.075, 0.085]) { kit.disk(pram, '#23262f', 0.042, 0.018, x + 0.009, 0.042, z, 0.042, 12).rotation.z = Math.PI / 2; kit.disk(pram, chrome, 0.018, 0.022, x + 0.011, 0.042, z, 0.018, 8).rotation.z = Math.PI / 2 }
      for (const x of [-0.055, 0.055]) { kit.rod(pram, chrome, [x, 0.042, -0.075], [x, 0.13, 0.05], 0.008); kit.rod(pram, chrome, [x, 0.042, 0.085], [x, 0.13, -0.04], 0.008); kit.rod(pram, chrome, [x, 0.17, -0.1], [x, 0.275, -0.165], 0.008) }
      kit.rod(pram, '#23262f', [-0.1, 0.275, -0.165], [0.1, 0.275, -0.165], 0.011)
      kit.cut(pram, navy, [[-0.09, 0.12], [0.1, 0.12], [0.13, 0.21], [-0.12, 0.21]], 0.13).rotation.y = -Math.PI / 2
      kit.ball(pram, '#f1efe8', 0.06, 0, 0.205, -0.045, 0.03, 0.075)
      kit.mesh(pram, new T.SphereGeometry(0.075, 12, 8, 0, Math.PI), navy, 0, 0.215, 0.05); kit.mesh(pram, new T.CircleGeometry(0.075, 14).rotateY(Math.PI), '#1b2338', 0, 0.215, 0.05)
      kit.ball(pram, '#f0c09a', 0.032, 0, 0.238, 0.035); kit.ball(pram, '#e8a0a8', 0.032, 0, 0.25, 0.042, 0.027)
      const fur = '#c98a4a', pal = kit.live(all), wag = kit.live(pal, 0, 0.15, -0.1), nose = kit.live(pal, 0, 0.17, 0.09)
      kit.ball(pal, fur, 0.055, 0, 0.135, 0, 0.05, 0.115); kit.ball(pal, '#f3e6d0', 0.04, 0, 0.125, 0.075, 0.045, 0.04)
      kit.rod(wag, fur, [0, 0, 0], [0, 0.075, -0.05], 0.013)
      kit.ball(nose, fur, 0.045, 0, 0.035, 0.02); kit.ball(nose, '#f3e6d0', 0.025, 0, 0.02, 0.06, 0.02, 0.032); kit.ball(nose, '#241d2b', 0.01, 0, 0.028, 0.092); for (const s of [-1, 1]) { kit.ball(nose, '#8a5a30', 0.016, s * 0.042, 0.035, 0.01, 0.032, 0.02); kit.ball(nose, '#241d2b', 0.007, s * 0.018, 0.048, 0.058) }
      const paws = [0, 1].map((i) => { const g = kit.live(pal); for (const [s, z] of [[-1, 0.07], [1, -0.07]]) kit.rod(g, fur, [(i ? -s : s) * 0.03, 0.12, z], [(i ? -s : s) * 0.03, 0, z], 0.014); return g })
      const lead = kit.live(all); kit.rod(lead, '#c8303f', [0, 0, 0], [0, 0, 1], 0.007)
      const SPEED = 0.42, REST = 6, WALK = stroll.len / SPEED + 1, hand = v3(0.052, 0.275, -0.035), collar = v3(0, 0, 0), aim = v3(0, 0, 0)
      every((t) => {
        // Walk, rest, turn round, walk back. Setting off and stopping take a second each.
        const now = (t + 14) % (2 * (WALK + REST)), down = now > WALK + REST, u = now - (down ? WALK + REST : 0), w = Math.min(u, WALK), far = SPEED * (w < 1 ? w * w / 2 : w > WALK - 1 ? WALK - 1 - (WALK - w) ** 2 / 2 : w - 0.5)
        const s = (down ? stroll.len - far : far) / stroll.len, going = hold(u, 0, 1, WALK - 1, WALK), turn = ramp(u, WALK + 3.4, WALK + 5.6), step = far * 18, way = stroll.way(s), face = Math.atan2(way.x, way.z) + (down ? Math.PI : 0) + Math.PI * turn
        stroll.at(s, all.position); const fx = Math.sin(face) * 0.2, fz = Math.cos(face) * 0.2, { x, z } = all.position, tilt = Math.atan2(up(x - fx, z - fz) - up(x + fx, z + fz), 0.4)
        all.rotation.set(tilt, face, 0, 'YXZ')
        const stir = Math.max(going, hold(u, WALK + 3.4, WALK + 3.7, WALK + 5.3, WALK + 5.6)), beat = step + turn * 14
        dad.walk(beat, 0.45 * stir); dad.g.rotation.x = -tilt; dad.g.position.z = -0.17 + 0.27 * Math.sin(tilt); for (const arm of [dad.armL, dad.armR]) arm.rotation.set(-1.2, 0, 0)
        dad.head.rotation.x = 0.3 * (1 - going) // resting, he has a look at who is in there
        pram.rotation.x = 0.03 * Math.sin(t * 5) * (1 - stir) // and rocks a little
        pal.position.set(0.14 + 0.02 * Math.sin(far * 1.7), 0.012 * Math.abs(Math.sin(beat * 1.5)) * stir, 0.1 + 0.05 * Math.sin(far * 0.9)); pal.rotation.y = 0.15 * Math.cos(far * 1.7)
        paws.forEach((g, i) => { g.position.z = (i ? -1 : 1) * 0.025 * Math.sin(beat * 1.5) * stir })
        wag.rotation.z = 0.6 * Math.sin(t * (11 - 4 * going)); nose.rotation.set(0.25 * Math.max(0, Math.sin(far * 0.8)) * going, 0.5 * Math.sin(t * 0.8) * (1 - going), 0)
        collar.set(pal.position.x, pal.position.y + 0.17, pal.position.z + 0.07); lead.position.copy(hand); lead.scale.z = collar.distanceTo(hand); all.updateWorldMatrix(true, false); lead.lookAt(all.localToWorld(aim.copy(collar)))
      })
    }
    { // Midtstubakken, the smaller hill for training and for the women's and junior contests, down towards the sledge run.
      const a: P2 = [10, -3], b: P2 = [12.1, -0.9], g = kit.group(root, a[0], 0, a[1]), turn = Math.atan2(b[0] - a[0], b[1] - a[1]), long = Math.hypot(b[0] - a[0], b[1] - a[1]), ground = (z: number, x = 0) => up(a[0] + Math.sin(turn) * z + Math.cos(turn) * x, a[1] + Math.cos(turn) * z - Math.sin(turn) * x); g.rotation.y = turn
      const high = ground(0) + 0.55, low = ground(long) + 0.1, n = 10, hill = Array.from({ length: n + 1 }, (_, i): [number, number] => { const z = (i / n) * long; return [z, Math.max(ground(z), ground(z, 0.45), ground(z, -0.45), lerp(high, low, ramp(i / n, -0.15, 0.95)) - 0.06) + 0.06] })
      kit.cut(g, '#ffffff', [[0, ground(0) - 0.8], ...hill, [long, low - 0.9]], 0.95).rotation.y = -Math.PI / 2
      for (let i = 0; i < n - 1; i++) { const [z1, y1] = hill[i], [z2, y2] = hill[i + 1]; for (const s of [-1, 1]) { const m = kit.box(g, i % 2 ? '#d8343c' : '#29539b', 0.04, 0.12, Math.hypot(z2 - z1, y2 - y1) + 0.01, s * 0.48, (y1 + y2) / 2 - 0.02, (z1 + z2) / 2); m.rotation.x = Math.atan2(y1 - y2, z2 - z1) } }
      kit.cut(g, '#b9c7d0', [[-1.15, high + 1.75], [-0.95, high + 1.75], [-0.6, high + 0.95], [-0.25, high + 0.45], [0.05, high + 0.35], [0.05, high + 0.2], [-0.3, high + 0.22], [-0.75, high + 0.65], [-1.15, high + 1.4]], 0.42).rotation.y = -Math.PI / 2
      kit.box(g, '#dfe8ed', 0.5, 0.3, 0.34, 0, high + 1.72, -1.1); kit.box(g, SNOW, 0.54, 0.05, 0.38, 0, high + 2.02, -1.1); for (const x of [-0.16, 0.16]) { kit.rod(g, '#8d989f', [x, ground(-1) - 0.2, -1.05], [x, high + 1.6, -1.05], 0.04); kit.rod(g, '#8d989f', [x, ground(-0.4) - 0.2, -0.4], [x, high + 0.5, -0.4], 0.035) }
      kit.halo(g, '#bfe6ff', 1.8, 0, high + 0.6, 0.6, { strength: 0.3 })
    }
    /** The house at Midtstuen that somebody skis home to. It has a real door, see the end. */
    const MUM = { x: 16, z: 4.9, turn: -1.45 }
    const walls = ['#c65b45', '#e7d9b8', '#e3b34f', '#f1efe8', '#8a4a35', '#7d9a86']
    const villas = ([[-15.2, 9.3, 0.9], [-12.5, 12.6, 0.7], [-10, 14.6, 0.5], [-3.6, 16.2, 0.1], [-1, 16.9, 0], [-4.8, 17.3, -0.2], [0.6, 17, -0.1], [-7.5, 15.9, 0.4], [10.74, 5.5, -0.05], [16.6, 0.4, -1.2], [MUM.x, MUM.z, MUM.turn], [16.3, 2.4, -1.1], [-15.4, 4.4, 1], [-15.8, 6.9, 1]] as P3[]).map(([x, z, turn], i) => {
      if (x === MUM.x) return [x, z] as P2
      const y = Math.min(up(x, z), up(x, z + 0.5)), g = kit.group(root, x, y, z); g.rotation.y = turn; kit.box(g, '#9a9189', 0.8, 0.5, 0.9, 0, -0.4, 0)
      kit.cut(g, walls[i % 6], [[-0.38, 0.05], [0.38, 0.05], [0.38, 0.6], [0, 0.95], [-0.38, 0.6]], 0.85); for (const s of [-1, 1]) { kit.box(g, SNOW, 0.6, 0.08, 1, s * 0.22, 0.76, 0).rotation.z = -s * 0.744; kit.box(g, i % 3 ? kit.window : kit.windowOff, 0.14, 0.18, 0.02, s * 0.17, 0.28, 0.43) }
      return [x, z] as P2
    })
    { // Far below in the south-east, small as it looks from up here: the city and the fjord.
      const shore: P2[] = [], out: P2[] = [], polar = (a: number, r: number): P2 => [Math.sin(a) * r, Math.cos(a) * r]
      for (let i = 0; i <= 24; i++) { const a = 0.16 + (i / 24) * 0.92; shore.push(polar(a, 17.15 + 0.22 * Math.sin(i * 1.3) + 1.25 * (Math.abs(i - 12) / 12) ** 6)); out.unshift(polar(a, WIDE - 0.03)) }
      kit.area(root, kit.water('#2b6f94', '#7fc0d4'), [...shore, ...out], { y: 0.09, h: 0.09, soft: false })
      const town = (a: number, r: number) => { const [x, z] = polar(a, r), g = kit.group(root, x, 0.06, z); g.rotation.y = 0.2; return g }
      for (let i = 0; i < 40; i++) { const g = town(0.36 + 0.52 * dice(i, 71), 16.1 + 0.7 * dice(i, 72)), h = 0.14 + 0.2 * dice(i, 73); kit.box(g, ['#e8d9c0', '#d9a06a', '#c9785c', '#f0ece2', '#b9c3c9'][i % 5], 0.2, h, 0.2); kit.box(g, i % 2 ? SNOW : '#8a5648', 0.22, 0.03, 0.22, 0, h, 0) }
      const hall = town(0.55, 16.98); kit.box(hall, '#9c4f3a', 0.4, 0.2, 0.2); for (const s of [-1, 1]) { kit.box(hall, '#9c4f3a', 0.17, 0.62, 0.17, s * 0.14, 0, -0.08); kit.box(hall, kit.window, 0.05, 0.4, 0.18, s * 0.14, 0.12, -0.08) }
      const opera = town(0.67, 17.1); kit.cut(opera, '#ffffff', [[-0.22, 0], [0.24, 0], [0.24, 0.22], [-0.05, 0.17]], 0.26).rotation.y = 0.6
      for (const [a, r, k] of [[0.42, 17.95, 0.2], [0.5, 18.1, 0.12], [0.86, 18, 0.16]]) { const g = town(a, r); kit.ball(g, SNOW, k, 0, 0.09, 0, 0.07); kit.cone(g, '#235443', 0.05, 0.14, 0, 0.13, 0, 5) }
      for (const [a, r] of [[0.42, 16.6], [0.55, 16.7], [0.7, 16.6], [0.84, 16.6]]) kit.halo(town(a, r), '#ffb85c', 1.9, 0, 0.35, 0, { strength: 0.5 })
      const ferry = town(0.62, 17.8); ferry.rotation.y = 0.5; kit.box(ferry, '#ffffff', 0.3, 0.07, 0.1, 0, 0.1, 0); kit.box(ferry, '#d8343c', 0.12, 0.06, 0.07, -0.03, 0.17, 0)
    }

    // ==================== what is around ====================
    // The road and the metro go on down to Frogner. The other way there is only forest.
    const gate = rail.at(0), from = rail.way(0), out = (far: number, side: number): P2 => [gate.x - from.x * far - from.z * side, gate.z - from.z * far + from.x * side]
    beyond(outskirts(kit, root, {
      from: R, to: WIDE, height: (x, z) => Math.max(0.24, up(x, z)), turn: 0.2, own: '#f1f7fb', tones: { ...PALE_SNOW, green: PALE_SNOW.ground },
      shores: [[[3.2, 18.2], [4.1, 18.9], [4.2, 20], [5.2, 20.9], [5.3, 22.1], [6.5, 22.9], [7, 24.5], [7, 30], [-60, 30], [-60, -60], [60, -60], [60, 33.7], [21.4, 12.9], [20.3, 12.4], [19.5, 11.3], [18.3, 11], [17.4, 9.7], [16.2, 9.1], [12, 10]]],
      next: { frogner: [166, 242] },
      roads: [{ line: [[2.3, 18.1], [2.2, 20], [0.8, 24]], width: 0.7 }, ...[-0.12, 0.12].map((s) => ({ line: [out(0, s), out(1.3, s), [20.2 - s * 0.4, 7.4 + s], [23.6 - s * 0.5, 9.6 + s]] as P2[], width: 0.05, color: '#8b9499' }))],
      green: Array.from({ length: 17 }, (_, i): [number, number, number] => { const a = ((-112 + i * 12) * Math.PI) / 180; return [Math.sin(a) * 21.2, -Math.cos(a) * 21.2, 2.6] }),
      keep: [[-4.6, 20.6, 1.6]],
    }))
    { const { monolith } = landmarks(kit, root, PALE_SNOW); monolith(-4.6, 20.6, 0, up(-4.6, 20.6)) }

    // ==================== the woods ====================
    const keep: [x: number, z: number, r: number][] = [[FX, FZ + 0.5, 2.4], [FX - 0.3, FZ + 2.4, 1.6], [MX, MZ + 0.7, 2.1], [MX + 0.7, MZ + 2.4, 1.6], [MX - 1.4, MZ + 1.8, 1.7], [CX - 0.4, CZ + 0.2, 2.1], [CX - 1.6, CZ + 1, 1.6], [PX, PZ, 3.4], [PX - 2.6, PZ + 0.6, 1.4], [kx, kz, 2], [kx, kz + 1.8, 1.5], [lx, lz, 2], [lx, lz + 1.8, 1.4], [BX, BZ, 2.6], [BX, BZ + 1.8, 2], [TX, TZ, 1.5], [TX - 0.2, TZ + 1.6, 1.3], [CAMP[0], CAMP[1], 1.9], [CAMP[0] + 0.4, CAMP[1] + 1.6, 1.9], [home.x, home.z, 1], [mid.x - 0.4, mid.z + 1, 1], [HX, HZ, 2.2], [HX - 0.7, HZ + 1.6, 2], [-8.5, 11.5, 0.9], [-6.4, 8.4, 1.3], [10.4, -2.7, 1.3], [11.6, -1.4, 1.2], [MAST[0], MAST[1], 1.2], [MAST[0], MAST[1] + 1.6, 1.6], [8, -9.7, 1.1], [ROYAL[0], ROYAL[1], 1.2], [ROYAL[0] - 0.2, ROYAL[1] + 1.4, 1], [3.9, 1.9, 1.9], [-1.9, -2.4, 1], [0.1, -8.2, 0.75], [ROADS[1][8][0], ROADS[1][8][1], 1], ...villas.map(([x, z]): P3 => [x, z, 0.85])]
    for (const i of [1, 5, LAST]) keep.push([...railway[i], 1.3])
    /** Out of the forest and down along the sledge run, just outside every bend of it. */
    const homeward = route([[13.35, -12.1], [12.65, -12.15], [12.05, -11.2], [11.75, -9.9], [11.5, -8.7], [12.7, -8.1], [14.05, -7.2], [13.95, -5.6], [13.35, -4.55], [14.6, -3.6], [15.5, -2.4], [15.25, -0.7], [14.35, 0.4], [14.55, 1.4], [15.15, 2.5], [15.08, 3.3], [14.82, 4.15], [14.66, 5.06]], 0.05)
    const lanes = [[homeward, 0.5], [run, 0.66], [rail, 0.5], [trail, 0.6], [course, 0.62], [road, 0.75], [kings, 0.65], [drive, 0.6]] as [Route, number][]
    const inHill = (x: number, z: number) => { const dx = x - JO[0], dz = z - JO[1], u = Math.abs(dx * Math.cos(JT) - dz * Math.sin(JT)) / JK, w = (dx * Math.sin(JT) + dz * Math.cos(JT)) / JK; return w > -11.6 && w < 6.6 && u < (w > 0.6 ? 3.6 : w > -7 ? 2.3 : 1.2) }
    const busy = (x: number, z: number) => { const r = Math.hypot(x, z); return r > R - 0.35 || (r > 15 && cityward(x, z) > 0.02) || inHill(x, z) || keep.some(([a, b, q]) => Math.hypot(x - a, z - b) < q) || lanes.some(([l, q]) => l.pts.some((p) => Math.hypot(p.x - x, p.z - z) < q)) }
    const greens = ['#1c4a3b', '#235443', '#2a5f4a', '#1f4f45'], layer = [0, 1, 2].map((i) => new T.ConeGeometry(0.31 - i * 0.07, 0.44, 7, 1, true)), powder = [0, 1, 2].map((i) => new T.ConeGeometry(0.24 - i * 0.055, 0.32, 7, 1, true))
    /** Like the kit's spruce, with fewer corners: there are hundreds. */
    const spruce = (p: T.Object3D, x: number, z: number, h: number, y: number) => {
      const g = kit.group(p, x, y, z), c = greens[Math.floor(dice(z, x) * 4)], snowy = dice(x * 3, z) > 0.4; g.scale.setScalar(h); g.rotation.y = dice(x, z) * TAU; kit.box(g, '#6b4a35', 0.08, 0.2, 0.08)
      for (let i = 0; i < 3; i++) { kit.mesh(g, layer[i], c, 0, 0.36 + i * 0.24, 0); if (snowy) kit.mesh(g, powder[i], '#f3f8fb', 0, 0.435 + i * 0.24, 0) }
    }
    // Thick in the north, where the forest goes on for thirty kilometres, and thin among the gardens in the south.
    kit.forest(root, 0, 0, R, 1500, { height: up, skip: known((x: number, z: number) => dice(x, z * 3) < 0.12 + 0.75 * ramp(z, 1, 12) || (x > 8 && z > -9 && z < 7 && dice(z, x) < 0.72) || (x < -5 && x > -13 && z > -8 && z < 1 && dice(z, x) < 0.45) || busy(x, z)), kind: spruce, size: 1.1, seed: 3 })
    { // Somebody skis down beside the sledge run to the house at Midtstuen, where his mum is waiting. Nobody counts them.
      for (const [x, z, h] of [[13.15, -11.4, 1.5], [13.8, -11.55, 1.2], [12.7, -12.95, 1.35]]) spruce(root, x, z, h, up(x, z) - 0.03)
      grooves(homeward, 0.05, TRACK, 0.02)
      const { x: hx, z: hz, turn } = MUM, sin = Math.sin(turn), cos = Math.cos(turn), red = '#a8402f', W = 0.5, H = 0.72, TALL = 0.6, GAP = 0.2
      /** A spot seen from the house: to the side, and out of the door. */
      const yard = (x: number, z: number): P2 => [hx + x * cos + z * sin, hz - x * sin + z * cos], floor = up(...yard(0, 0.75)) + 0.05
      const h = kit.group(root, hx, floor, hz); h.rotation.y = turn
      kit.box(h, '#9a9189', 1.06, 0.8, 1.16, 0, -0.8, 0); kit.box(h, '#b8a890', 0.46, 0.5, 0.2, 0, -0.505, 0.66)
      kit.cut(h, red, [[-W, 0], [-GAP, 0], [-GAP, TALL], [GAP, TALL], [GAP, 0], [W, 0], [W, H], [0, H + 0.42], [-W, H]], 0.05, 0, 0, 0.525); kit.cut(h, red, [[-W, 0], [W, 0], [W, H], [0, H + 0.42], [-W, H]], 0.5, 0, 0, -0.3)
      for (const s of [-1, 1]) {
        kit.box(h, red, 0.05, H, 0.56, s * (W - 0.025), 0, 0.225); kit.box(h, SNOW, 0.78, 0.09, 1.28, s * 0.285, 0.875, 0).rotation.z = -s * 0.699
        kit.box(h, '#fff8ec', 0.03, TALL + 0.03, 0.02, s * (GAP + 0.015), 0, 0.555); kit.box(h, '#fff8ec', 0.17, 0.23, 0.02, s * 0.35, 0.235, 0.555); kit.box(h, kit.window, 0.13, 0.19, 0.03, s * 0.35, 0.255, 0.555)
      }
      kit.box(h, '#fff8ec', 0.46, 0.03, 0.02, 0, TALL, 0.555); kit.box(h, '#efe0bd', 0.95, 0.04, 0.56, 0, 0.66, 0.225); kit.box(h, kit.glow('#ffd08a', '#f3dcb0'), 0.9, 0.66, 0.01, 0, 0, -0.045); kit.box(h, '#a9794f', 0.9, 0.008, 0.55, 0, 0, 0.225)
      kit.box(h, '#9c5a48', 0.14, 0.5, 0.14, -0.22, 0.88, -0.25); kit.box(h, SNOW, 0.17, 0.04, 0.17, -0.22, 1.38, -0.25); kit.halo(h, '#ffb85c', 1.3, 0, 0.5, 0.75, { strength: 0.4 })
      const door = kit.live(h, -GAP, 0.01, 0.535); kit.box(door, '#2f5f6a', 2 * GAP, TALL - 0.01, 0.03, GAP, 0, 0); kit.ball(door, GOLD, 0.018, 2 * GAP - 0.05, 0.28, 0.025)
      const him = kit.live(root), man = kit.person(him, 0, 0, 0, { coat: '#2f8f83', trousers: '#2b3040', hat: '#ffd24a' }), sticks = [man.armL, man.armR].map((a, i) => { const g = kit.live(a), s = i ? 1 : -1; kit.rod(g, '#2b3040', [s * 0.028, -0.13, 0.02], [s * 0.05, -0.33, -0.17], 0.009); return g })
      const skis = kit.live(him), pair = kit.live(skis); for (const s of [-1, 1]) { kit.box(pair, '#e8402f', 0.05, 0.018, 0.56, s * 0.055, 0, 0); kit.box(pair, '#e8402f', 0.05, 0.018, 0.08, s * 0.055, 0.008, 0.3).rotation.x = -0.5 }
      const mum = kit.person(root, 0, 0, 0, { coat: '#b5486a', trousers: '#5a4a6a', hair: '#b9aca0', size: 0.95 }); kit.ball(mum.head, '#b9aca0', 0.045, 0, 0.14, -0.07); kit.box(mum.g, '#fff8ec', 0.12, 0.15, 0.012, 0, 0.16, 0.095)
      const SPEED = 1.9, THERE = homeward.len / SPEED + 1.1, LOOP = THERE + 17, ends = homeward.way(1), came = Math.atan2(ends.x, ends.z), inward = turn + Math.PI
      const stand = (g: T.Object3D, x: number, z: number, face: number) => { const [a, b] = yard(x, z); g.position.set(a, lerp(floor + 0.01, up(a, b) + 0.05, ramp(z, 0.68, 0.84)), b); g.rotation.set(0, face, 0, 'YXZ') }
      let was = 0, smoke = 0
      every((t, dt) => {
        const now = (t + 2) % LOOP, u = now - THERE, far = SPEED * (now < 1 ? now * now / 2 : u > -1.2 ? THERE - 1.1 - (Math.min(0, u) ** 2) / 2.4 : now - 0.5)
        const skiing = u < 0, inside = u > 7.2; him.visible = !inside; mum.g.visible = u > 0.7 && !inside
        door.rotation.y = -1.9 * hold(u, 0.7, 1.3, 6.5, 7.1)
        const hug = hold(u, 2.1, 2.5, 4.1, 4.5), lift = ramp(u, 0.3, 1)
        if (skiing) {
          const s = far / homeward.len, a = homeward.way(s), b = homeward.way(s + 0.025), bend = a.x * b.z - a.z * b.x, skid = ramp(u, -1, -0.1)
          ride(him, homeward, s); him.scale.setScalar(Math.max(0.01, ramp(now, 0, 0.4))); him.rotation.y += (inward - came) * skid; him.rotation.x *= 1 - skid; him.rotation.z = T.MathUtils.clamp(bend * 1.1, -0.35, 0.35) * (1 - skid) - 0.3 * hold(u, -0.9, -0.5, -0.3, 0)
          man.g.rotation.x = 0.3 * (1 - skid); man.walk(0, 0); const push = 0.5 * Math.sin(now * 6) * (1 - ramp(now, 2, 3)); man.armL.rotation.set(-0.7 + push - 0.5 * Math.max(0, bend), 0, 0); man.armR.rotation.set(-0.7 + push - 0.5 * Math.max(0, -bend), 0, 0); man.head.rotation.set(-0.2, 0, 0)
        } else {
          const near = ramp(u, 1.4, 2.2), go = ramp(u, 5, 6.3)
          stand(him, 0, lerp(lerp(1.35, 1.03, near), 0.27, go), inward); him.scale.setScalar(1); man.g.rotation.x = 0.22 * hop(u, 0.1, 0.8)
          man.walk(u * 11, 0.5 * (hold(u, 1.4, 1.5, 2, 2.2) + hold(u, 5, 5.2, 6.1, 6.3))); man.armL.rotation.x -= 1.45 * hug + 0.7 * hop(u, 0.1, 0.9); man.armL.rotation.z = 0.5 * hug; man.armR.rotation.set(-1.25 * lift, 0, -0.1 * lift); man.head.rotation.set(0.12 * hug, 0, 0.16 * hug)
        }
        // Off with the skis and up on his shoulder. In the hall they have to stand.
        const up2 = ramp(u, 6, 6.5); skis.position.set(0.14 * lift, lerp(-0.005, lerp(0.38, 0.31, up2), lift), lerp(0.05, 0.02, lift)); skis.rotation.x = -lerp(0.3, 1.45, up2) * lift; pair.scale.x = lerp(1, 0.5, lift); sticks.forEach((g) => (g.visible = u < 0.3))
        if (mum.g.visible) {
          const out = ramp(u, 1.1, 2), back = ramp(u, 4.5, 5.7), sway = 0.05 * hug * Math.sin(u * 5)
          stand(mum.g, 0.29 * ramp(back, 0.55, 1), lerp(lerp(0.15, 0.83, out), 0.12, back), turn + Math.PI * ramp(u, 4.2, 4.7)); mum.g.rotation.z = sway; man.g.rotation.z = -sway
          mum.walk(u * 12, 0.5 * (hold(u, 1.1, 1.2, 1.9, 2) + hold(u, 4.5, 4.7, 5.5, 5.7))); const wide = hold(u, 1.75, 2.05, 4.1, 4.5), open = 0.9 * (1 - ramp(u, 2.1, 2.5)) - 0.45 * hug
          mum.armL.rotation.x -= 1.5 * wide; mum.armR.rotation.x -= 1.5 * wide; mum.armL.rotation.z = -open * wide; mum.armR.rotation.z = open * wide; mum.head.rotation.set(0, 0, 0.16 * hug)
        } else man.g.rotation.z = 0
        if (dt > 0 && now > was) { if (was < THERE - 0.6 && now >= THERE - 0.6) sparks.burst([him.position.x, him.position.y + 0.03, him.position.z], { n: 12, colors: ['#ffffff', '#dcebf4'], up: 0.7, speed: 0.5, size: 0.03, life: 0.7 }); if (was < THERE + 2.5 && now >= THERE + 2.5) sparks.burst(h.localToWorld(v3(0, 0.65, 0.93)), { n: 4, colors: ['#ff7f9f', '#ffb3c4'], up: 0.9, speed: 0.2, size: 0.05, gravity: -0.2, life: 1.5 }) }
        was = now; if ((smoke += dt) > 1) { smoke = 0; sparks.burst(h.localToWorld(v3(-0.22, 1.45, -0.25)), { n: 1, colors: ['#ffffff', '#e8eef2'], up: 0.5, speed: 0.08, gravity: -0.25, size: 0.06, life: 1.6 }) }
      })
    }
    // Somebody has to look at it all from above.
    const clouds = [kit.cloud(root, -12, 13.5, -9, 1.6), kit.cloud(root, 13, 12, -9, 1.3)]
    every((t) => clouds.forEach((c, i) => { c.position.x = (i ? 13 : -12) + 0.7 * Math.sin(t * 0.09 + i * 2) }))
  },
})
