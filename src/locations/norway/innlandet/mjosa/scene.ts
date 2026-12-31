import * as T from 'three'
import { defineScene } from '@/core/types'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { Kit, P2, P3, PersonLook } from '@/engine/kit'
import * as vehicles from '@/locations/norway/vehicles'
import place from './location'
import { south } from './south'
import { E6, GJOVIK, NEAR, OVAL, PADS, R, RAILS, RINGS, S, SEGS, SHIFT, corner, cornerY, dry, inside as onIsland, land as ground, real, toLine } from './region'
import { rails, strip, way as lay } from './ways'

const UP = new T.Vector3(0, 1, 0)
/** More homes on the slope: [colour, x, z, turn]. */
const HOMES: [number, number, number, number][] = [[1, 7.35, 0.25, 0.1], [5, 8.05, 1.05, -0.2], [0, 7.2, 1.5, 0], [2, 8.3, 2.25, 0.2], [6, -2.75, 2.45, 0.1], [4, -3.15, 3.55, -0.1], [3, 3.35, -0.08, 0.1], [0, 2.4, -2.3, -0.15], [1, 3.5, -2.75, 0.1], [5, 1.3, -3.05, 0]]

/** Somebody in the crowd: cheap, because everything still is merged. */
const folk = (kit: Kit, p: T.Object3D, x: number, y: number, z: number, coat: string, size = 1, turn = 0, seed = 0) => {
  const g = kit.group(p, x, y, z)
  g.scale.setScalar(size); g.rotation.y = turn
  kit.disk(g, '#3a4660', 0.07, 0.16, 0, 0, 0, 0.07, 6); kit.cone(g, coat, 0.12, 0.34, 0, 0.12, 0, 7)
  kit.ball(g, '#f0c09a', 0.082, 0, 0.44, 0.01); kit.ball(g, dice(x + seed, z) > 0.5 ? '#c8372d' : '#2b5f9e', 0.09, 0, 0.475, -0.012, 0.065)
  return g
}

export default defineScene(place, {
  view: { yaw: 3, pitch: 40, distance: 64, target: [0, 0.5, 1.2], portrait: { yaw: 3, pitch: 50, distance: 62, target: [0, 1, 0.8] } },
  outside: { snow: true },
  // Straight west to east at Lillehammer. Further south the lake bends towards the east, and here it is drawn straight.
  north: -80,
  sky: { day: ['#6fb0dc', '#fbe9dc'], night: ['#080f2c', '#2b3f6d'] },
  air: ['wind', 'lapping', 'church'],
  nearby: { skibladner: 'steamer', flame: 'skijump', troll: 'troll', vikingship: 'skates', fjellhallen: 'skates', railmuseum: 'steamtrain', glassworks: 'glass', maihaugen: 'fiddle', bobtrack: 'skis', hamardom: 'organ', toytown: 'clock' },
  build(world) {
    const { kit, root: base, sound, sparks, secret, act, every, night } = world
    const white = '#eef4f9', wood = '#7a4a2e', dark = '#4c2f22'
    kit.island(base, { r: R, squeeze: OVAL, turn: Math.PI / 2, top: kit.water('#1f5a7d', '#6fb0c4'), soil: '#7f7672', rock: '#676c78' })
    const root = kit.group(base, SHIFT, 0, 0); root.scale.setScalar(S) // from here on everything is in the units of region.ts
    const here = (v: T.Vector3) => { root.updateWorldMatrix(true, false); return root.worldToLocal(v) }
    /** Sparks at a place in our units. */
    const puff = (at: T.Vector3 | P3, look: Parameters<typeof sparks.burst>[1]) => { root.updateWorldMatrix(true, false); sparks.burst(root.localToWorld(Array.isArray(at) ? new T.Vector3(...at) : at.clone()), look) }
    // The island is an oval, so hills that are cut off at its rim are drawn in a squeezed group.
    const oval = kit.group(base); oval.scale.z = OVAL
    const hill = (x: number, z: number, r: number, h: number, o: Parameters<typeof kit.hill>[5] = {}) => { const f = kit.hill(oval, x * S + SHIFT, (z * S) / OVAL, (r * S) / OVAL, h * S, { ...o, stretch: OVAL, rim: R - 0.05 }); return (a: number, b: number) => f(a * S + SHIFT, (b * S) / OVAL) / S }

    // ---------- the land: one long slope down to the lake ----------
    {
      const pos: number[] = [], col: number[] = [], rings = RINGS, seg = SEGS, tint = new T.Color()
      const at = (i: number, j: number): P3 => { const [x, z] = corner(i, j); return [x, cornerY(i, j), z] }
      const tri = (a: P3, b: P3, c: P3, k: string, wob: number) => { tint.set(k).multiplyScalar(0.97 + 0.05 * wob); for (const v of [a, b, c]) { pos.push(...v); col.push(tint.r, tint.g, tint.b) } }
      for (let i = 0; i < rings; i++) for (let j = 0; j < seg; j++) {
        const a = at(i, j), b = at(i, j + 1), c = at(i + 1, j), d = at(i + 1, j + 1)
        if (Math.max(a[1], b[1], c[1], d[1]) < 0) continue
        const low = Math.min(a[1], b[1], c[1], d[1]), k = low < 0.2 ? '#b9d5e3' : dice(Math.floor(i / 4.6), Math.floor(j / 5.4)) > 0.72 ? '#d3e1ec' : low > 2.4 ? '#e3edf5' : '#dae6f0'
        tri(a, b, c, k, dice(i, j)); tri(b, d, c, k, dice(j, i))
      }
      for (let j = 0; j < seg; j++) {
        const a = at(rings, j), b = at(rings, j + 1)
        if (Math.max(a[1], b[1]) < 0.02) continue
        const drop = (v: P3, y: number): P3 => [v[0], Math.min(v[1], y), v[2]]
        for (const [t, u, k] of [[9, -0.35, '#dfe9f0'], [-0.35, -0.2, '#8b817b']] as const) {
          const a1 = t > 1 ? a : drop(a, a[1] - 0.35), b1 = t > 1 ? b : drop(b, b[1] - 0.35), a2 = t > 1 ? drop(a, a[1] - 0.35) : drop(a, u), b2 = t > 1 ? drop(b, b[1] - 0.35) : drop(b, u)
          tri(a1, b1, a2, k, dice(j)); tri(b1, b2, a2, k, dice(j, 2))
        }
      }
      kit.mesh(root, kit.colored(pos, col), '#ffffff')
    }
    const cold1 = ['#d6e3ed', '#c6d5e1', '#97a4b0', '#dfe9f1', '#ffffff'], wood1 = ['#d8e5ef', '#cbdae6', '#e8f0f6']
    // The mountains in the east, towards Sjusjøen; Hafjell in the north, with its slopes to the valley; Vestfjell on this side of the river.
    const peak = hill(6.6, -12.4, 4.2, 5.6, { peak: 1.25, rough: 0.16, seed: 6, colors: cold1 })
    const hafjell = hill(-11.8, -8.9, 4.9, 5.4, { peak: 1.15, rough: 0.09, seed: 3, colors: wood1 })
    const west = hill(-11.6, 9.6, 4.6, 2.5, { rough: 0.07, seed: 8, colors: wood1 })
    const back = hill(1, -14.2, 3.6, 5, { rough: 0.1, seed: 5, colors: wood1 }), back2 = hill(-6.6, -13.6, 3.4, 5.2, { rough: 0.1, seed: 2, colors: wood1 })
    // Over Gjøvik, and not as solid as it looks: it is sawn through at x = CUTX, and the side to the lake can sink away.
    const CUTX = 30.9, CUTZ = 14.2, rear = kit.live(root), front = kit.live(root), whole = new T.Group()
    const berg = kit.hill(whole, 31.3, CUTZ, 2, 2.2, { rough: 0.1, seed: 4, colors: cold1.slice(0, 4) })
    {
      const { position: p, color: c } = (whole.children[0] as T.Mesh).geometry.attributes
      for (const [side, g] of [[1, rear], [-1, front]] as const) {
        const pos: number[] = [], col: number[] = []
        for (let i = 0; i < p.count; i += 3) {
          const v = [0, 1, 2].map((j): P3 => [p.getX(i + j), p.getY(i + j), p.getZ(i + j)]), kept: P3[] = []
          v.forEach((a, j) => { const b = v[(j + 1) % 3], u = (a[0] - CUTX) * side, w = (b[0] - CUTX) * side; if (u >= 0) kept.push(a); if (u * w < 0) kept.push(a.map((q, n) => lerp(q, b[n], u / (u - w))) as P3) })
          for (let j = 2; j < kept.length; j++) for (const q of [kept[0], kept[j - 1], kept[j]]) { pos.push(...q); col.push(c.getX(i), c.getY(i), c.getZ(i)) }
        }
        kit.mesh(g, kit.colored(pos, col), '#ffffff')
      }
    }
    const up = (x: number, z: number) => Math.max(ground(x, z), peak(x, z), berg(x, z), west(x, z), back(x, z), back2(x, z), hafjell(x, z))
    const snowy = (p: T.Object3D, x: number, z: number, h: number, y: number) => kit.spruce(p, x, z, h, y, { snow: true })
    /** Where trees would be in the way. */
    const SITES = [[18.6, 16, 1.5], [18.8, 17.6, 1.1], [24.6, 21, 1.5], [24.6, 14.6, 3.2], [31.2, 15.4, 2.6], [18.4, 13.8, 2.3], [24.6, 19, 2], [41.4, 12, 2.8], [38, 1.5, 2.4], [29.2, -8, 2.6], [34, -7, 2.8], [40.4, -8.4, 2.7], [35, -13.2, 2.6], [23.8, -7, 1.9], [17.3, -1.4, 1.6], [-11.9, 0.9, 1.4], [25.7, -11.7, 0.9], [24.3, -11.6, 0.9], [22.9, -9.4, 0.8], [31.4, -9.7, 0.6], [14.2, 13.3, 0.6], [-5.6, 9.8, 0.75], [8.8, -1.1, 1.4], [30.4, 18.7, 1.5]]
    const taken = (x: number, z: number) => !onIsland(x, z) || toLine(x, z, GJOVIK) < 0.5 || SITES.some(([a, b, d]) => Math.hypot(x - a, z - b) < d) || dry(x, z) < 0.45 || toLine(x, z, E6) < 0.62 || toLine(x, z, RAILS) < 0.55 || (x > 4.2 && x < 11 && z > 12.4) || HOMES.some(([, a, b]) => Math.hypot(x - a, z - b) < 0.7) || PADS.some(([a, b, d]) => Math.hypot(x - a, z - b) < d + 0.25) || (x > -6.2 && x < 0.5 && z > -11.6 && z < -1) || (x > 2 && x < 9.6 && z > -11.8 && z < -8.4) || (x > 6.6 && x < 11 && z < -2.6 && z > -8.4) || (x > -3 && x < 9 && z > -1.2 && z < 6)
    // The bobsleigh track.
    const onto = ([x, z]: number[]): P2 => { const a = 1.85, u = x + 2.3, v = z + 6.8; return [-9.7 + u * Math.cos(a) + v * Math.sin(a), 9.7 - u * Math.sin(a) + v * Math.cos(a)] } // down from the woods in the west, towards the river
    const bends = [[-0.95, -9.6], [-2.2, -9], [-3.6, -8.5], [-3.9, -7.8], [-2.8, -7.3], [-1.3, -7], [-0.75, -6.4], [-1.6, -5.8], [-3, -5.6], [-3.5, -5], [-2.7, -4.35], [-1.5, -4.1], [-0.5, -4]].map(onto)
    const trees = (x: number, z: number, r: number, n: number, seed: number, skip = taken) => kit.forest(root, x, z, r, n, { height: up, kind: snowy, size: 0.95, seed, skip })
    // Pistes down Hafjell.
    const piste = (pts: P2[], w: number, color = '#ffffff') => { const c = new T.CatmullRomCurve3(pts.map(([x, z]) => new T.Vector3(x, 0, z))), n = Math.max(60, Math.round(c.getLength() * 5)), pos: number[] = [], col: number[] = [], tone = new T.Color(color).toArray(), edge = (i: number): P3[] => { const v = c.getPointAt(i / n), d = c.getTangentAt(i / n); return [-1, 0, 1].map((s) => { const x = v.x - (s * d.z * w) / 2, z = v.z + (s * d.x * w) / 2; return [x, up(x, z) + 0.09, z] }) }; for (let i = 0; i < n; i++) { const a = edge(i), b = edge(i + 1); for (const k of [0, 1]) for (const v of [a[k], a[k + 1], b[k], a[k + 1], b[k + 1], b[k]]) { pos.push(...v); col.push(...tone) } } kit.mesh(root, kit.colored(pos, col), '#ffffff').userData.way = { curve: c, width: w } }
    const slopes: P2[][] = [[[-11.8, -8.9], [-10.9, -7.8], [-11.4, -6.6], [-10.3, -5.6]], [[-12.1, -8.8], [-13, -7.8], [-12.8, -6.6], [-13.7, -5.5]]]
    slopes.forEach((p) => piste(p, 0.62))
    trees(-11.8, -8, 4.6, 74, 4, (x, z) => taken(x, z) || slopes.some((p) => toLine(x, z, p) < 0.6)); trees(-6.6, -12.2, 3.6, 34, 5); trees(1.6, -12.8, 3.4, 30, 9)
    trees(-11.6, 11.2, 4.6, 60, 2, (x, z) => taken(x, z) || toLine(x, z, bends) < 0.6 || (z < 10.9 && x > -14.4)); trees(-3, 14, 4.6, 46, 17); trees(2, 14.6, 5.5, 54, 7, (x, z) => taken(x, z) || Math.hypot(x - 8, z - 13.2) < 1.6); trees(-14.5, 0.6, 2.6, 12, 12)
    trees(-7.6, -2.6, 2.4, 14, 13); trees(2.4, -4.2, 2, 9, 14, (x, z) => taken(x, z) || x < 1.2); trees(9.6, -0.4, 1.6, 9, 15)
    trees(-16, -1, 3.4, 16, 21); trees(-13.4, 12, 3, 30, 22); trees(12.6, 15.4, 3.4, 34, 23)
    // The south: forest behind the farms, and small woods between them.
    trees(17, -11, 4.6, 46, 31); trees(24.5, -15.4, 4.4, 52, 32); trees(32, -17.6, 4, 46, 33); trees(39.6, -14.6, 3.6, 40, 34); trees(15.6, -5, 2.6, 14, 35); trees(27, -0.4, 2.6, 12, 36)
    trees(17.8, 18, 3.8, 40, 37); trees(29.6, 20, 2.6, 26, 38); trees(34.6, 18, 2.2, 20, 39); trees(40.6, 15.4, 2, 16, 40); trees(44, -4.4, 2, 9, 41); trees(36.2, 3, 1.3, 6, 42); trees(31.6, 15.2, 1.8, 14, 43, (x, z) => taken(x, z) && !(x > CUTX + 0.55 && z < 15))
    trees(13, -17.4, 4.4, 56, 44); trees(7.6, -19, 3, 26, 45);
    trees(3, -17, 3, 26, 25); trees(10.6, -14, 3.4, 30, 26, (x, z) => taken(x, z) || Math.hypot(x - 6.6, z + 12.4) < 5.2)

    // ---------- the town ----------
    const G = 0.95, UX0 = 2.9, UZ0 = 3.4, town = kit.group(root, UX0, 0, UZ0) // Storgata runs north to south, along the slope
    kit.area(town, '#cfdbe4', [[-4.9, -1.5], [4.4, -1.5], [4.4, -0.75], [-4.9, -0.75]], { y: G - 0.02, h: 0.035, soft: false })
    const walls = ['#c8473a', '#e4b04a', '#f4ead4', '#4f8d86', '#dd8a5c', '#7c9cb8', '#e9d9b0']
    const home = (c: string, x: number, z: number, o: Parameters<Kit['house']>[4] = {}) => kit.house(town, c, x, z, { roof: '#eaf1f8', ...o })
    ;[...walls, walls[1]].forEach((c, i) => home(c, -4.35 + i * 1.02, -2.05, { w: 0.86, d: 0.85, h: 0.95 + 0.22 * dice(i, 4), y: G - 0.02, floors: 2 }))
    /** A house on the slope, with a foundation down to the lowest corner. */
    const homeAt = (c: string, x: number, z: number, o: { w: number; d: number; h: number; turn?: number }) => {
      const y = ground(x, z) - 0.03, a = o.turn ?? 0, low = Math.min(...[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([i, k]) => { const u = (i * o.w) / 2, v = (k * o.d) / 2; return ground(x + u * Math.cos(a) + v * Math.sin(a), z - u * Math.sin(a) + v * Math.cos(a)) })) - 0.04
      if (low < y - 0.02) kit.box(root, '#a3a9ae', o.w * 0.98, y - low + 0.02, o.d * 0.98, x, low, z).rotation.y = a
      return kit.house(root, c, x, z, { roof: '#eaf1f8', ...o, y })
    }
    // Shop signs and awnings, so that it is a high street.
    ;['#2b5f9e', '#c8372d', '#3f7f5a', '#8a5a9e', '#2b5f9e', '#c8372d', '#3f7f5a', '#8a5a9e'].forEach((c, i) => { const a = kit.box(town, c, 0.5, 0.03, 0.22, -4.25 + i * 1.02, G + 0.43, -1.53); a.rotation.x = 0.35 })
    for (const [i, x, z] of [[1, -4.2, 0.1], [4, -3.1, 0.2], [3, 1.9, 0.1], [5, 4.6, 0]]) homeAt(walls[i], x + UX0, z + UZ0, { w: 0.72, d: 0.8, h: 0.55 })
    for (let i = 0; i < 6; i++) kit.lamp(town, -4.4 + i * 1.6, -0.7, G)
    // Lights strung across the street.
    for (const x of [-2.9, -0.8, 1.3, 3.4]) { kit.tube(town, dark, [[x, G + 0.98, -1.6], [x, G + 0.76, -1.15], [x, G + 0.8, -0.72]], 0.008); for (let i = 0; i < 6; i++) kit.ball(town, kit.glow('#ffd27a', '#fff0c4'), 0.032, x, G + 0.92 - 0.17 * Math.sin((i / 5) * Math.PI * 0.8), -1.55 + i * 0.16) }
    for (const x of [1.3, -2.9, 3.4]) kit.rod(town, '#33394a', [x, G, -0.72], [x, G + 0.82, -0.72], 0.018)
    ;[[-3.5, -1.3, '#e9b23b'], [0.7, -0.85, '#2b5f9e'], [1.7, -1.3, '#c8372d'], [-1.7, -0.85, '#6f9e5b']].forEach(([x, z, c], i) => folk(kit, town, x as number, G, z as number, c as string, 0.85, i * 1.9))
    // The path down to the lake, and a jetty.
    kit.box(town, '#8a6a4c', 0.5, 0.06, 1.1, -1.4, 0.12, 2.5); for (const s of [-1, 1]) kit.disk(town, '#5a4636', 0.05, 0.5, -1.4 + s * 0.22, -0.2, 3)
    // Parked cars, one of them there since November.
    { const a = kit.car(town, '#2b5f9e', 0.3, G + 0.02, -1.28), b = kit.car(town, '#c8372d', 2.6, G + 0.02, -0.98); for (const c of [a, b]) c.scale.setScalar(1.5); b.rotation.y = Math.PI; kit.ball(town, white, 0.3, 0.75, G, -1.28, 0.16, 0.36) }
    // Homes further up the slope, and the red-brick church below the southern end of Storgata. Storgata's houses are toys the size of a block, so these are moved up to make room.
    for (const [i, lat, lon, a] of [[0, 61.1192, 10.4713, 0.2], [2, 61.1178, 10.4738, -0.1], [5, 61.1164, 10.4716, 0.1], [1, 61.1135, 10.4752, 0], [6, 61.1202, 10.4752, 0.15]] as const) { const [x, z0] = real(lat, lon), z = z0 - 1.7; homeAt(walls[i], x, z, { w: 0.7, d: 0.8, h: 0.5, turn: a }) }
    homeAt(walls[0], 2.69, -1, { w: 0.7, d: 0.8, h: 0.5, turn: 0.1 })
    { const x = 5.95, z = 3.42, g = kit.group(root, x, ground(x, z) - 0.05, z), brick = '#a85440'; kit.cut(g, brick, [[-0.36, 0], [0.36, 0], [0.36, 0.55], [0, 1], [-0.36, 0.55]], 1.1, 0, 0, -0.2); for (const k of [-1, 1]) kit.box(g, '#eaf1f8', 0.62, 0.06, 1.2, k * 0.2, 0.75, -0.2).rotation.z = -k * 0.9; kit.box(g, brick, 0.38, 1.15, 0.38, 0, 0, 0.45); kit.cone(g, '#6d7f86', 0.32, 0.85, 0, 1.15, 0.45, 4).rotation.y = Math.PI / 4; kit.box(g, kit.window, 0.12, 0.26, 0.02, 0, 0.6, 0.65) }
    // The railway along the water, and the station below Storgata.
    const wet = (x: number, z: number) => dry(x, z) < 0.12, overRiver = (x: number, z: number) => x < -11 && (wet(x, z) || toLine(x, z, E6) < 0.42)
    const dovre = lay(RAILS, 0.17, { open: overRiver, need: (x, z) => (overRiver(x, z) ? 0.92 : -9) }), toOslo = lay(GJOVIK, 0.17) // up on a bridge at Hunderfossen
    for (const w of [dovre, toOslo]) rails(kit, root, w)
    // The main road, over the lake at Vingnes and over the other railway south of Gjøvik.
    const overRails = (x: number, z: number) => toLine(x, z, GJOVIK) < 0.36, e6 = lay(E6, 0.21, { open: (x, z) => wet(x, z) || overRails(x, z), need: (x, z) => (overRails(x, z) ? 1.02 : wet(x, z) ? 0.66 : -9), over: 0.035 })
    strip(kit, root, e6, -0.2, 0.2, 0, '#7f868e', { bank: '#d3e1ec', deck: 0.13 }).userData.way = { curve: e6.curve, width: 0.4 }
    /** What holds a bridge up, and what keeps you on it. */
    const bridges = (w: typeof e6, half: number, rail: string, h: number) => { let i = 0; while (i < w.points.length) { if (!w.points[i].open) { i++; continue } let j = i; while (j < w.points.length && w.points[j].open) j++; const part2 = { ...w, points: w.points.slice(Math.max(0, i - 1), j + 1) }; for (const s of [-1, 1]) strip(kit, root, part2, s * half - 0.02, s * half + 0.02, h, rail, { deck: h + 0.07 }); for (let k = i + 4; k < j - 3; k += 9) { const q = w.points[k]; if (wet(q.x, q.z)) kit.box(root, '#97a1aa', half * 1.7, q.y + 0.3, 0.12, q.x, -0.36, q.z).rotation.y = Math.atan2(q.dx, q.dz) } i = j } }
    bridges(e6, 0.21, '#eef3f6', 0.09); bridges(dovre, 0.17, '#7d4038', 0.1)
    homeAt('#e4c07a', 2.6, 3.95, { w: 0.6, d: 1.5, h: 0.42, turn: Math.PI / 2 })
    // The houses of Vingnes on the western shore.
    for (const [i, x, z, a] of [[1, 7.1, 13.4, 0.1], [0, 8.3, 13.9, -0.2], [3, 10.3, 13.65, 0.1], [6, 9.2, 14.1, 0.2], [2, 6.1, 14.3, 0.1], [4, 7.2, 14.7, -0.1], [5, 4.9, 14.6, 0.2]] as const) homeAt(walls[i], x, z, { w: 0.6, d: 0.7, h: 0.45, turn: a })

    // ---------- the ski jumps, and the flame ----------
    const AX = -2.4, AY = 0.65, AZ = -0.7, arena = kit.live(root, AX, AY, AZ), steel = '#cfd8e0'
    const hillAt = (x: number, rise: number, w: number) => {
      const top: P3[] = [[x, 6.5 * rise, -10.2], [x, 5.5 * rise, -9.3], [x, 4.45 * rise, -8.2], [x, 4.1 * rise, -7.2]], curve = new T.CatmullRomCurve3(top.map((v) => new T.Vector3(...v)))
      for (let i = 0; i < 14; i++) {
        const a = curve.getPoint(i / 14), b = curve.getPoint((i + 1) / 14), d = b.clone().sub(a), tilt = Math.atan2(-d.y, d.z), len = d.length() + 0.03
        const m = kit.box(arena, i % 2 ? '#ffffff' : '#eaf1f6', w, 0.07, len, x, (a.y + b.y) / 2 - 0.07, a.z + d.z / 2); m.rotation.x = tilt
        for (const s of [-1, 1]) { const r = kit.box(arena, '#2b5f9e', 0.045, 0.2, len, x + s * (w / 2 + 0.02), (a.y + b.y) / 2 - 0.07, a.z + d.z / 2); r.rotation.x = tilt }
      }
      for (const k of [0.12, 0.4, 0.68]) { const v = curve.getPoint(k); for (const s of [-1, 1]) kit.rod(arena, steel, [x + s * w * 0.35, 1.8, v.z + 0.1], [x + s * w * 0.35, v.y - 0.08, v.z], 0.05) }
      kit.box(arena, steel, w + 0.2, 0.45, 0.45, x, 6.5 * rise - 0.05, -10.4); kit.box(arena, kit.window, w + 0.22, 0.14, 0.47, x, 6.5 * rise + 0.13, -10.4); kit.box(arena, '#ffffff', w + 0.32, 0.07, 0.55, x, 6.5 * rise + 0.4, -10.4)
      const land = kit.cut(arena, white, [[-7.35, 0.6], [-7.35, 3.62 * rise], [-6.6, 3.4 * rise], [-5.8, 2.75 * lerp(1, rise, 0.7)], [-5, 2.02], [-4.4, 1.65], [-3.7, 1.47], [-2.7, 1.44], [-2.7, 0.6]], w + 0.75, x); land.rotation.y = -Math.PI / 2
      for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const z = -6.7 + i * 0.42; kit.box(arena, i % 2 ? '#c8372d' : '#2b5f9e', 0.03, 0.12, 0.3, x + s * (w / 2 + 0.36), lerp(3.45 * rise, 1.7, ramp(z, -6.9, -4.4)), z) }
      return curve
    }
    const slide = hillAt(0, 1, 0.62)
    hillAt(1.55, 0.86, 0.5)
    // The stairs beside the big hill, more than 900 steps.
    for (let i = 0; i < 26; i++) kit.box(arena, '#a98d6d', 0.3, 0.05, 0.12, -0.98, 1.6 + i * 0.135, -4.5 - i * 0.16)
    kit.rod(arena, '#a98d6d', [-1.14, 1.75, -4.5], [-1.14, 5.1, -8.5], 0.02)
    // The bowl.
    const BX = -1.75, BY = 1.45, BZ = -3.5
    kit.disk(arena, '#dfe6eb', 0.62, 0.14, BX, BY - 0.02, BZ); kit.disk(arena, '#f3f7f9', 0.45, 0.14, BX, BY + 0.12, BZ)
    kit.lathe(arena, '#c3cfd8', [[0, 0], [0.16, 0], [0.09, 0.5], [0.08, 1.05], [0.16, 1.2], [0, 1.2]], BX, BY + 0.26, BZ); kit.lathe(arena, '#e4ebf0', [[0, 1.15], [0.12, 1.15], [0.4, 1.38], [0.47, 1.55], [0.41, 1.55], [0.3, 1.42], [0, 1.4]], BX, BY + 0.26, BZ)
    const blaze = kit.live(root, AX + BX, AY + BY + 1.62, AZ + BZ), tongues = [['#ff7a1c', 0.33, 0.95], ['#ffb02e', 0.24, 0.72], ['#fff0a0', 0.14, 0.45]].map(([c, r, h], i) => { const g = kit.live(blaze); kit.lathe(g, kit.lit(c as string), [[0, 0], [(r as number) * 0.8, 0.04], [r as number, (h as number) * 0.25], [(r as number) * 0.55, (h as number) * 0.62], [0, h as number]], 0, 0, i * 0.13, 10); return g })
    const shine = kit.halo(blaze, '#ff9a3c', 4.2, 0, 0.5, 0, { strength: 0.75, always: true })
    let fire = 0, want = 0 // once lit it burns for the rest of the visit
    every((t, dt) => {
      fire = lerp(fire, want, Math.min(1, dt * 3))
      blaze.visible = fire > 0.02
      blaze.scale.setScalar(Math.max(0.01, fire)); shine.material.opacity = fire * (0.25 + 0.45 * night())
      tongues.forEach((g, i) => { g.scale.set(1.25 + 0.08 * Math.sin(t * 9 + i), 1.3 + 0.18 * Math.sin(t * 11 + i * 2), 1); g.rotation.z = 0.08 * Math.sin(t * 6 + i * 1.4) })
    })
    const skis = (g: T.Object3D, c: string, len = 0.62) => { for (const s of [-1, 1]) { kit.box(g, c, 0.05, 0.014, len, s * 0.05, -0.005, 0.04); const tip = kit.box(g, c, 0.05, 0.014, 0.1, s * 0.05, 0.012, 0.04 + len / 2); tip.rotation.x = -0.5 } }
    const torch = (p: T.Object3D) => { const g = kit.live(p, 0.03, -0.15, 0); kit.rod(g, '#d9dfe4', [0, 0.06, 0], [0, -0.26, 0.02], 0.02); kit.ball(g, kit.lit('#ff8a24'), 0.055, 0, -0.32, 0.02, 0.09); kit.ball(g, kit.lit('#ffe27a'), 0.03, 0, -0.31, 0.04, 0.055); return g }
    const flyer = kit.live(arena), gruben = kit.person(flyer, 0, 0, 0, { coat: '#ffffff', trousers: '#c8372d', hat: '#c8372d', size: 1.5 }); skis(gruben.g, '#e9b23b')
    const torchA = torch(gruben.armR)
    const prince = kit.person(arena, BX + 0.75, BY, BZ + 0.45, { coat: '#1d3a72', trousers: '#22263a', hair: '#c79a5a', size: 1.4 }), torchB = torch(prince.armR)
    const fans = [0, 1, 2].map((k) => { const g = kit.live(arena); for (let i = 0; i < 7; i++) { const s = i < 4 ? -1 : 1; folk(kit, g, s < 0 ? 0.35 + i * 0.42 + k * 0.14 : 2.4 + 0.32 * dice(i, k), BY - 0.02, s < 0 ? -2.3 + k * 0.17 : -4 + (i % 4) * 0.42 + k * 0.13, ['#e9b23b', '#c8372d', '#2b5f9e', '#6f9e5b', '#f3efe2'][(i + k * 2) % 5], 1, s < 0 ? Math.PI : -1.1) } return g })
    kit.flag(arena, 2.75, BY, -2.9, { h: 1.3 }); kit.flag(arena, 0.95, BY, -2.55, { h: 1.1 })
    const lip = slide.getPoint(1), touch = new T.Vector3(0, 1.78, -4.7), stop = new T.Vector3(-0.55, BY, -3), give = new T.Vector3(BX + 1.25, BY, BZ + 0.75)
    const seat = slide.getPoint(0.04)
    const cheer = () => { sound.hiss({ from: 900, to: 1400, dur: 1.6, vol: 0.13 }); sound.hiss({ from: 600, to: 800, dur: 1.9, vol: 0.09 }) }
    const eyes1 = kit.live(arena)
    act('flame', arena, {
      seconds: 10,
      cues: [[0.05, () => (want = 0)], [0.5, () => sound.hiss({ from: 400, to: 2400, dur: 1.5, vol: 0.14 })], [2, () => sound.glide(300, 900, { dur: 1.7, vol: 0.05 })],
        [3.7, () => { sparks.burst(arena.localToWorld(touch.clone()), { n: 40, colors: ['#ffffff', '#dfeaf2'], up: 1.6 }); sound.hiss({ from: 900, to: 250, dur: 0.5, vol: 0.2 }); cheer() }],
        [5.8, () => sound.tune('67:.5 72:.5 76:.5', { bpm: 200, voice: 'brass', vol: 0.07 })],
        [7.3, () => { want = 1; sound.hiss({ from: 300, to: 1500, dur: 1.2, vol: 0.2 }); sound.tune('72:1 76:.5 79:1 84:3', { bpm: 170, voice: 'brass', vol: 0.1 }); puff(blaze.position.clone().setY(blaze.position.y + 0.3), { n: 46, colors: ['#ffb02e', '#ff7a1c', '#fff0a0'], up: 2.6, speed: 1.1, gravity: 1.5, life: 1.5 }); cheer() }]],
      play(t) {
        const run = part(t, 0.6, 2) ** 1.6, fly = part(t, 2, 3.7), glide = ramp(t, 3.7, 4.7), over = ramp(t, 4.7, 5.5), gone = t > 9.7
        if (fly === 0) slide.getPoint(lerp(0.04, 1, run), flyer.position)
        else { flyer.position.lerpVectors(lip, touch, fly); flyer.position.y += 0.95 * 4 * fly * (1 - fly); flyer.position.lerp(stop, glide); flyer.position.lerp(give, over) }
        if (gone) flyer.position.copy(seat)
        flyer.rotation.y = -0.9 * ramp(t, 4.3, 4.8) * (gone ? 0 : 1)
        flyer.rotation.x = gone ? 0.75 : fly === 0 ? lerp(0.75, 0.15, ramp(run, 0.6, 1)) : fly < 1 ? lerp(-0.25, 0.7, fly) : 0.7 * (1 - glide)
        gruben.g.rotation.x = fly > 0 && fly < 1 ? 0.5 * hold(fly, 0, 0.15, 0.8, 1) : 0
        const passed = t > 5.8 && !gone
        torchA.visible = !passed; torchB.visible = passed
        gruben.armR.rotation.set(0, 0, passed ? 2.5 * hold(t, 7.4, 7.7, 9.2, 9.6) : 2.7 - 0.9 * hold(t, 5.2, 5.7, 5.8, 6))
        gruben.armL.rotation.z = -1.3 * hold(t, 2, 2.2, 3.6, 4) - 2.5 * hold(t, 7.4, 7.7, 9.2, 9.6)
        // We follow the jumper down, and stay at the bowl.
        const follow = ramp(t, 3.4, 5); eyes1.position.set(lerp(flyer.position.x, BX + 0.35, follow), lerp(flyer.position.y + 0.1, BY + 1.2, follow), lerp(flyer.position.z, BZ + 0.2, follow)); if (gone) eyes1.position.set(BX + 0.35, BY + 1.2, BZ + 0.2)
        // The prince takes it up the steps.
        const climb = hold(t, 6.1, 6.9, 9, 9.7)
        prince.g.position.set(BX + 0.75 - 0.33 * climb, BY + 0.26 * climb, BZ + 0.45 - 0.2 * climb)
        prince.g.rotation.y = lerp(0.9, -2.1, hold(t, 6, 6.4, 7.6, 8.1))
        prince.armR.rotation.z = 2.2 * hold(t, 5.2, 5.7, 9, 9.5) + 0.7 * hold(t, 6.6, 7, 8.8, 9.3)
        prince.walk(t * 9, t > 6.1 && t < 6.9 ? 0.6 : 0); prince.armR.rotation.x = 0
        fans.forEach((g, i) => (g.position.y = 0.22 * Math.abs(Math.sin(t * 7 + i * 1.1)) * (hold(t, 3.7, 3.9, 4.8, 5.3) + hold(t, 7.3, 7.5, 9.2, 9.8))))
      },
      idle(t) { torchA.scale.set(1, 1 + 0.12 * Math.sin(t * 12), 1); fans.forEach((g, i) => (g.position.y = 0.03 * Math.abs(Math.sin(t * 2 + i)))) },
      walk: [[0, 24, 14, 1.5], [1.9, 24, 14, 1.5], [3.6, 20, 18, 1.35], [5.2, 8, 22, 0.9], [10, 8, 22, 0.9]],
      focus: 0.2 * NEAR, look: eyes1, photo: 2.9,
    })

    // ---------- Lilleputthammer: Storgata once more, four times smaller ----------
    const toy = kit.live(root, -11.4, 0.74, -3.9), mini = (x: number, c: string, h: number, p: T.Object3D = toy) => { kit.box(p, c, 0.52, h, 0.46, x, 0, 0); for (const u of [-0.13, 0.13]) kit.box(p, kit.window, 0.1, 0.1, 0.02, x + u, h - 0.17, 0.23); kit.box(p, '#fff8ec', 0.44, 0.1, 0.02, x, 0.12, 0.23); kit.box(p, '#7a3f35', 0.1, 0.2, 0.03, x, 0, 0.235) }
    const gable = (p: T.Object3D, x: number, y: number) => { kit.cut(p, '#eaf1f8', [[-0.31, 0], [0.31, 0], [0, 0.24]], 0.54, x, y, 0) }
    kit.area(toy, '#cfdbe4', [[-2.4, 0.25], [2.4, 0.25], [2.4, 2.1], [0.3, 2.1], [-0.4, 1.5], [-2.4, 1.2]], { y: 0, h: 0.03, soft: false })
    ;[[-2, 0], [-1.4, 1], [-0.8, 2], [-0.2, 3], [1, 4], [1.6, 5], [2.2, 6]].forEach(([x, i]) => { mini(x, walls[i], 0.42 + 0.08 * dice(i, 4)); gable(toy, x, 0.42 + 0.08 * dice(i, 4)) })
    for (const x of [-1.7, -0.5, 1.3]) { kit.rod(toy, '#33394a', [x, 0, 0.36], [x, 0.3, 0.36], 0.01); kit.ball(toy, kit.glow('#ffd58a', '#fff3d6'), 0.03, x, 0.31, 0.36) }
    { const g = kit.group(toy, -2.55, 0, 0.5); for (const u of [-0.4, 0.4]) kit.rod(g, '#7a5a42', [u, 0, -0.02], [u, 0.75, -0.02], 0.025); kit.sign(g, 'STORGATA 1:4', 0.24, 0, 0.7, 0, { font: '700 74px Georgia, serif' }).scale.x = 0.7 }
    const inn = kit.live(toy, 0.4, 0, 0), attic = kit.live(toy, 0.4, 0.5, 0); mini(0, '#d9566a', 0.5, inn); gable(attic, 0, 0); kit.sign(inn, 'HOTELL', 0.13, 0, 0.29, 0.245)
    const guest = kit.person(toy, 0, 0, 0, { coat: '#e9b23b', trousers: '#3a4a66', hair: '#5a3a28', size: 1.8 }), trunk = kit.live(toy); kit.box(trunk, '#8a5a34', 0.3, 0.22, 0.12); kit.box(trunk, '#e2b04a', 0.05, 0.05, 0.125, 0, 0.15, 0); kit.tube(trunk, '#4c2f22', [[-0.06, 0.22, 0], [0, 0.28, 0], [0.06, 0.22, 0]], 0.012)
    const constable = kit.person(toy, -1.9, 0, 0.75, { coat: '#22376b', trousers: '#22263a', hair: '#e0b04a', size: 0.95, turn: 1.2 }); kit.disk(constable.head, '#22263a', 0.1, 0.05, 0, 0.12, 0, 0.085, 12); kit.disk(constable.head, '#e2b04a', 0.022, 0.01, 0, 0.15, 0.085).rotation.x = Math.PI / 2
    const kids = [['#6f9e5b', 0.95, 0.55], ['#e9802c', 1.75, 0.8], ['#8a5a9e', 2.2, 0.6]].map(([c, x, z], i) => { const p = kit.person(toy, x as number, 0, z as number, { coat: c as string, hat: i === 1 ? '#2b5f9e' : undefined, hair: ['#e0b04a', '#5a3a28', '#b06a34'][i], size: 0.85, turn: -0.4 }); return Object.assign(p, { x: x as number, z: z as number }) })
    const toycar = kit.car(toy, '#c8372d', 0, 0.03, 0); toycar.scale.setScalar(0.8)
    every((t) => { const a = t * 0.6, x = -0.86 * Math.sin(a), z = 0.26 * Math.cos(a); toycar.position.set(1.4 + 0.86 * Math.cos(a), 0.03, 1.72 + 0.26 * Math.sin(a)); toycar.rotation.y = -Math.atan2(z, x) }) // round and round on the square
    const whistle = () => { for (let i = 0; i < 5; i++) sound.glide(2100, 2300, { dur: 0.08, delay: i * 0.08, vol: 0.07 }) }, thud = () => sound.note(45, { voice: 'wood', dur: 0.2, vol: 0.2 })
    secret('toytown', toy, {
      seconds: 9.8,
      cues: [[0.3, () => sound.tune('60:.5 64:.5 67:.5 64:.5', { bpm: 200, voice: 'wood', vol: 0.1 })], [1.8, () => sound.tune('76:.4 76:.4', { bpm: 260, voice: 'wood' })], [2.7, () => sound.glide(200, 420, { dur: 0.5, type: 'triangle', vol: 0.1 })], ...[3.3, 3.7, 4.1].map((s): [number, () => void] => [s, thud]), [4.4, () => { sound.glide(180, 900, { dur: 0.25, vol: 0.12 }); sound.note(38, { voice: 'wood', dur: 0.4, vol: 0.25 }); sparks.burst(toy.localToWorld(new T.Vector3(0.4, 0.9, 0)), { n: 34, colors: ['#ffffff', '#d9566a', '#eaf1f8'], up: 2.2, speed: 1.4 }) }],
        [5.1, () => sound.tune('55:.5 59:.5 62:.5 59:.5 55:.5 59:.5 62:.5 67', { bpm: 230, voice: 'brass', vol: 0.08 })], [7.1, whistle], [8, () => sound.tune('79:.4 84:.6', { bpm: 260, voice: 'glass' })]],
      play(t) {
        // He asks for a room, crawls in, stands up, and leaves with the hotel on.
        const come = part(t, 0.2, 1.7), into = ramp(t, 2.6, 3.2), rise = pop(part(t, 4.35, 4.75)), stroll = ramp(t, 5.1, 7.1), tip = hold(t, 7.7, 8, 8.5, 8.8), end = ramp(t, 9, 9.35), worn = t > 4.35 && t < 9.35
        const gx = t < 4.35 ? lerp(2.3, 0.4, come) : lerp(0.4, -1.15, stroll), gz = t < 4.35 ? lerp(lerp(1.06, 0.76, ramp(come, 0.6, 1)), 0.32, into) : lerp(0, 0.85, ramp(t, 4.9, 5.6))
        const bob = 0.05 * Math.abs(Math.sin(t * 9)) * hold(t, 5.1, 5.3, 6.9, 7.1)
        guest.g.visible = t > 0.1 && t < 9.35; guest.g.position.set(gx, t < 4.35 ? 0.1 * into : bob, gz)
        guest.g.scale.setScalar(1.8 * Math.max(0.01, ramp(t, 0.1, 0.4) * (1 - end)))
        guest.g.rotation.set(t < 4.35 ? 1.35 * into + 0.35 * hold(t, 1.7, 1.9, 2.4, 2.6) : 0.12 * tip, t < 1.7 ? -Math.PI / 2 : t < 4.35 ? lerp(-Math.PI / 2, -Math.PI, ramp(t, 1.7, 1.95)) : -1.15 * hold(t, 4.9, 5.3, 7, 7.3) + 0.25 * ramp(t, 7.2, 7.5), 0, 'YXZ')
        guest.walk(t * 9, (t > 0.2 && come < 1) || (stroll > 0 && stroll < 1) ? 0.6 : 0)
        const stuck = hold(t, 3.1, 3.3, 4.2, 4.35); if (stuck) { guest.legL.rotation.x = 0.7 * stuck * Math.sin(t * 15); guest.legR.rotation.x = -guest.legL.rotation.x }
        guest.armR.rotation.x += -1.5 * hold(t, 1.75, 1.9, 2.3, 2.5); guest.armR.rotation.z = 2.9 * hold(t, 7.5, 7.8, 8.6, 8.9)
        trunk.visible = guest.g.visible; { const down = ramp(t, 1.6, 1.85); trunk.position.set(lerp(gx + 0.1, 0.72, down), 0.12 * (1 - down), lerp(gz + 0.21, 1.28, down)) }; trunk.scale.setScalar(Math.max(0.01, 1.2 * ramp(t, 0.1, 0.4) * (1 - end)))
        const shake = 0.05 * stuck * Math.sin(t * 40), back3 = pop(part(t, 9.35, 9.75))
        inn.position.set(worn ? gx : 0.4 + shake, worn ? 0.2 * rise + bob : 0, worn ? gz : 0); inn.scale.setScalar(Math.max(0.01, worn ? 1 - end : t > 9 ? back3 : 1)); inn.rotation.set(0, worn ? guest.g.rotation.y * 0.8 : 0, shake)
        attic.position.set(worn ? gx + 0.3 * tip : 0.4 + shake, worn ? lerp(0.5, 1.02, rise) + bob + 0.3 * tip : 0.5 + 0.07 * stuck * Math.abs(Math.sin(t * 12)), inn.position.z); attic.rotation.set(worn ? -0.22 * (1 - tip) : 0, inn.rotation.y, shake - 0.4 * tip); attic.scale.copy(inn.scale)
        kids.forEach((p, i) => { const go = ramp(t, 5.3 + i * 0.15, 7.2 + i * 0.1) * (1 - ramp(t, 9, 9.7)), joy = hold(t, 4.5, 4.8, 8.6, 9); p.g.position.set(p.x - go * (1.15 + 0.1 * i), 0.13 * joy * Math.abs(Math.sin(t * 9 + i)), p.z + 0.08 * go * (i === 1 ? 1 : 0)); p.g.rotation.y = lerp(-0.4, -1.4, Math.max(joy, hold(t, 0.4, 0.7, 4, 4.4))); p.walk(t * 13 + i, go > 0 && go < 1 ? 0.7 : 0); p.armL.rotation.z = -2.5 * joy; p.armR.rotation.z = 2.5 * joy })
        constable.g.position.y = 0.16 * hop(t, 7, 7.3); constable.armR.rotation.x = -1.6 * hold(t, 6.8, 7, 8.3, 8.7); constable.armL.rotation.z = -0.9 * hold(t, 7, 7.3, 8.3, 8.7); constable.head.rotation.x = -0.45 * hold(t, 6.6, 7, 8.4, 8.8)
      },
      idle(t) { constable.armR.rotation.x = -1.6 * Math.max(0, Math.sin(t * 0.7)) ** 4 },
      focus: 0.125 * NEAR, look: [-0.1, 1.15, 0.4], photo: 6.2,
    })

    // ---------- over the mountain with a king ----------
    const trail = [[9.9, -11.4], [9.1, -10.4], [8, -9.6], [6.8, -9.1], [5.6, -8.9], [4.5, -8.7]].map(([x, z]) => new T.Vector3(x, 0, z)), way = new T.CatmullRomCurve3(trail)
    const trek = kit.live(root), bark = '#efe6d2'
    // A ledge in the snow for them to ski on, a little out from the slope.
    const LEDGE = 40, ledgeY = Array.from({ length: LEDGE + 1 }, (_, i) => { const v = way.getPoint(i / LEDGE); return 0.12 + Math.max(...[-0.25, 0, 0.2, 0.45].map((o) => up(v.x, v.z + o))) })
    for (let k = 0; k < 5; k++) { const y = [...ledgeY]; ledgeY.forEach((_, i) => { if (i && i < LEDGE) ledgeY[i] = Math.max(y[i], (y[i - 1] + y[i + 1]) / 2) }) }
    const ledge = (k: number) => { const q = part(k, 0, 1) * LEDGE, i = Math.min(LEDGE - 1, Math.floor(q)), v = way.getPoint(q / LEDGE); v.y = lerp(ledgeY[i], ledgeY[i + 1], q - i); return v }
    {
      const pos: number[] = [], col: number[] = [], lit = new T.Color('#eef4f9').toArray(), shade = new T.Color('#cfdde8').toArray(), rows = Array.from({ length: LEDGE + 3 }, (_, i) => {
        // The two ends run out into the slope, and so does the side that faces us.
        const k = part((i - 1) / LEDGE, 0, 1), v = ledge(k), end = i === 0 ? way.getTangent(0).multiplyScalar(-0.9) : i === LEDGE + 2 ? way.getTangent(1).multiplyScalar(0.9) : null; if (end) v.add(end)
        const out = (o: number, y: number): P3 => [v.x, end ? Math.min(v.y - 0.05, up(v.x, v.z + o) - 0.12) : y, v.z + o]; return [out(-0.6, v.y + 0.12), out(-0.28, v.y), out(1, v.y), out(2, Math.min(v.y - 0.1, up(v.x, v.z + 2) - 0.1))]
      })
      for (let i = 0; i < LEDGE + 2; i++) for (let j = 0; j < 3; j++) for (const v of [rows[i][j], rows[i + 1][j], rows[i][j + 1], rows[i][j + 1], rows[i + 1][j], rows[i + 1][j + 1]]) { pos.push(...v); col.push(...(j === 2 ? shade : lit)) }
      const m = kit.mesh(root, kit.colored(pos, col), '#ffffff'); (m.material as T.Material).side = T.DoubleSide
    }
    const viking = (coat: string, look: PersonLook = {}) => {
      const p = kit.person(trek, 0, 0, 0, { coat, trousers: bark, size: 1.45, ...look }); skis(p.g, '#8a5a34', 0.7)
      for (const l of [p.legL, p.legR]) for (const y of [-0.05, -0.1]) kit.box(l, '#6b4a35', 0.07, 0.012, 0.08, 0, y, 0)
      kit.cone(p.head, '#6b5140', 0.1, 0.12, 0, 0.1, -0.01, 8); kit.rod(p.armR, '#8a5a34', [0.03, -0.15, 0.5], [0.03, -0.15, -0.35], 0.012)
      return p
    }
    const first = viking('#8a5a3a', { hair: '#b06a34' }), second = viking('#5d6b4a', { hair: '#5a4030' })
    kit.rod(first.head, '#b06a34', [-0.03, 0.02, 0.06], [0.03, 0.02, 0.06], 0.045)
    const child = kit.live(first.g, 0, 0.27, 0.14); kit.ball(child, '#d8b04a', 0.075, 0, 0, 0, 0.11, 0.07); kit.ball(child, '#f4c8a4', 0.058, 0, 0.12, 0.02); for (const s of [-1, 1]) kit.ball(child, '#241d2b', 0.009, s * 0.022, 0.125, 0.074)
    const crown = kit.live(child, 0, 0.17, 0.01); kit.disk(crown, '#f2c230', 0.05, 0.03, 0, 0, 0, 0.055, 8); for (let i = 0; i < 5; i++) kit.cone(crown, '#f2c230', 0.016, 0.045, Math.cos(i * 1.257) * 0.045, 0.025, Math.sin(i * 1.257) * 0.045, 5)
    const racer = kit.person(trek, 0, 0, 0, { coat: '#19a7c9', trousers: '#16324a', hat: '#ff5d7a', size: 1.4 }); skis(racer.g, '#ff5d7a', 0.75)
    kit.box(racer.g, '#ffb020', 0.16, 0.2, 0.11, 0, 0.17, -0.13); kit.ball(racer.g, '#f7e6d0', 0.045, 0, 0.43, -0.14) // the backpack has company
    // `way` leads down to the town, in the west. The race still runs that way; the two men went the other way, over the mountains.
    const put = (p: { g: T.Group }, k: number, out = false) => { const s = out ? -1 : 1, q = out ? 1 - k : k, v = ledge(q), a = ledge(q - 0.04 * s), b = ledge(q + 0.04 * s); p.g.position.copy(v); p.g.rotation.set(0, Math.atan2(b.x - a.x, b.z - a.z), 0); p.g.rotateX(-Math.atan2(b.y - a.y, Math.hypot(b.x - a.x, b.z - a.z)) * 0.8) }
    const cry = () => sound.glide(620, 480, { dur: 0.4, vol: 0.06, type: 'triangle' })
    const wind = () => { sound.hiss({ from: 380, to: 900, dur: 1.2, vol: 0.13 }) }
    secret('baby', trek, {
      seconds: 11.6,
      cues: [[9.2, wind], [9.9, () => { const v = ledge(0.06); puff([v.x + 0.4, v.y + 0.3, v.z + 0.4], { n: 46, colors: ['#ffffff'], speed: 1.6, up: 0.6, gravity: 0.7, life: 1.2, size: 0.06, spread: 0.6 }) }], ...[0.2, 1.1, 2, 2.9].flatMap((s): [number, () => void][] => [[s, wind], ...[0, 0.3, 0.6].map((d): [number, () => void] => [s + d, () => puff([6 + s * 0.5, 3.8, -7.9], { n: 20, colors: ['#ffffff'], speed: 2.6, up: 0.3, gravity: 0.7, life: 1.3, size: 0.05, spread: 1 })])]), [1.5, cry], [2.4, cry],
        [5.2, () => { sound.tune('60:.5 67:.5 72:1.5', { bpm: 170, voice: 'brass', vol: 0.09 }); sparks.burst(crown.getWorldPosition(new T.Vector3()), { n: 18, colors: ['#ffe08a', '#fff6dd'], up: 1.2, speed: 0.7 }) }], [6.7, () => sound.hiss({ from: 1800, to: 2600, dur: 1.2, vol: 0.1 })], [7.4, () => sound.tune('79:.4 84:.6', { bpm: 260, voice: 'wood' })]],
      play(t) {
        const storm = hold(t, 0.2, 0.6, 3.4, 4), k = 0.44 * ramp(t, 0.4, 4.2) + 0.2 * part(t, 9.1, 10.3) ** 1.5, step = t * 5, home2 = t > 10.4, stride = hold(t, 0.4, 0.8, 3.8, 4.2) + hold(t, 9.1, 9.3, 11.1, 11.5), there = home2 ? ramp(t, 10.5, 10.9) : 1 - ramp(t, 9.9, 10.3), late = home2 ? 0.07 * (1 - ramp(t, 10.5, 11.5)) : 0
        // They ski on into the snow at the end, and come in again from the town.
        put(first, home2 ? 0.27 - late : 0.27 + k, true); put(second, home2 ? 0.09 - late : 0.09 + k, true); for (const p of [first, second]) { p.g.visible = there > 0.01; p.g.scale.setScalar(1.45 * Math.max(0.01, there)) }
        for (const [p, o] of [[first, 0], [second, 1.5]] as const) { p.legL.rotation.x = 0.45 * stride * Math.sin(step + o); p.legR.rotation.x = -p.legL.rotation.x; p.armR.rotation.x = -0.3 + 0.5 * stride * Math.sin(step + o); p.g.rotateX(0.22 * storm); p.armL.rotation.x = p === first ? -0.9 : -0.5 * stride * Math.sin(step + o) }
        // The wind drops, and up he goes.
        const lift = hold(t, 4.4, 5, 8.6, 9.1)
        if (lift) { first.g.rotation.y = lerp(first.g.rotation.y, 0.15, lift); second.g.rotation.y = lerp(second.g.rotation.y, 0.4, lift) }
        first.armL.rotation.x = lerp(first.armL.rotation.x, -2.7, lift); first.armR.rotation.x = lerp(first.armR.rotation.x, -2.7, lift)
        child.position.set(0, 0.27 + 0.33 * lift, 0.14 - 0.02 * lift); child.rotation.z = 0.12 * Math.sin(t * 8) * hold(t, 1.4, 1.6, 2.8, 3); child.scale.setScalar(1 + 0.35 * lift)
        crown.visible = lift > 0.4; crown.scale.setScalar(Math.max(0.01, pop(part(t, 5, 5.4)) * (t > 8.8 ? 1 - ramp(t, 8.8, 9.1) : 1)))
        // Eight hundred years later.
        const pass = part(t, 6.4, 8.6)
        racer.g.visible = pass > 0 && pass < 1
        put(racer, pass * 1.02); racer.g.position.z += 0.8; racer.legL.rotation.x = 0.6 * Math.sin(t * 10); racer.legR.rotation.x = -racer.legL.rotation.x; racer.armL.rotation.x = -racer.legL.rotation.x * 1.2; racer.armR.rotation.x = racer.legL.rotation.x * 1.2; racer.g.rotateX(0.15)
      },
      focus: 0.17 * NEAR, look: [6.9, 3.1, -8.8], photo: 5.8,
    })

    // ---------- Mjøsa, and what lives in it ----------
    const beast = kit.live(root, -1.8, 0, 9.8), skin = '#4f7f78', belly = '#a9c9a4'
    const humps = [0, 1, 2, 3].map((i) => { const g = kit.live(beast, 0.75 - i * 0.82, -0.12, 0), r = 0.42 - i * 0.055; const m = kit.ring(g, skin, r, 0.17 - i * 0.025, 0, 0, 0); m.scale.y = 1.05; for (let k = 0; k < 5; k++) { const a = Math.PI * (0.2 + k * 0.15), c = kit.cone(g, '#2f5a5c', 0.055, 0.15, Math.cos(a) * (r + 0.13 - i * 0.02), Math.sin(a) * (r + 0.13 - i * 0.02), 0, 5); c.rotation.z = a - Math.PI / 2 } return g })
    const neck = kit.live(beast, 1.65, 0, 0)
    kit.tube(neck, skin, [[-0.25, -0.5, 0], [-0.1, 0.1, 0], [0.12, 0.6, 0], [0.05, 1.15, 0], [0.16, 1.5, 0]], 0.17); kit.tube(neck, belly, [[-0.13, -0.4, 0], [0.03, 0.1, 0], [0.25, 0.6, 0], [0.17, 1.1, 0]], 0.09)
    const skull = kit.live(neck, 0.16, 1.55, 0) // a horse, more or less
    kit.ball(skull, skin, 0.21, 0, 0.04, 0, 0.2, 0.17); kit.ball(skull, skin, 0.27, 0.26, -0.04, 0, 0.12, 0.12); const jaw = kit.live(skull, 0.08, -0.13, 0); kit.ball(jaw, belly, 0.2, 0.2, 0, 0, 0.05, 0.09)
    for (const s of [-1, 1]) { kit.ball(skull, '#fff6d8', 0.062, 0.12, 0.13, s * 0.13); kit.ball(skull, '#241d2b', 0.032, 0.16, 0.14, s * 0.17); kit.cone(skull, skin, 0.05, 0.17, -0.06, 0.18, s * 0.1, 6); kit.ball(skull, '#2f5a5c', 0.022, 0.48, 0.02, s * 0.06) }
    for (let i = 0; i < 6; i++) kit.ball(neck, '#d9a441', 0.1, lerp(-0.02, -0.13, i / 5) + 0.1 * Math.sin(i * 0.7), 1.62 - i * 0.2, 0, 0.14, 0.05)
    const archer = kit.person(root, -5.75, ground(-5.75, 8.9), 8.9, { coat: '#9c2f3a', trousers: '#5a4a3a', hair: '#7a5232', size: 1.5, turn: 1.1 }); kit.cone(archer.g, '#9c2f3a', 0.14, 0.24, 0, 0.1, 0)
    const bow = kit.live(archer.g, 0.05, 0.3, 0.2); kit.tube(bow, '#8a5a34', [[0, -0.27, -0.06], [0, -0.14, 0.05], [0, 0, 0.09], [0, 0.14, 0.05], [0, 0.27, -0.06]], 0.013); kit.rod(bow, '#f4ead4', [0, -0.27, -0.06], [0, 0.27, -0.06], 0.005)
    const arrow = kit.live(root); kit.rod(arrow, '#c98f4e', [-0.36, 0, 0], [0.3, 0, 0], 0.022); kit.cone(arrow, '#5b6470', 0.05, 0.13, 0.3, 0, 0, 6).rotation.z = -Math.PI / 2; for (const s of [-1, 1]) { const f = kit.box(arrow, '#f3efe2', 0.16, 0.09, 0.012, -0.3, s * 0.02, 0); f.rotation.x = s } arrow.scale.setScalar(1.5); arrow.visible = false
    const mouth = new T.Vector3(), from = new T.Vector3(-5.25, 1, 9.1), aim = new T.Vector3()
    const hunt = kit.group(root); hunt.add(beast, archer.g, arrow)
    const splash = (x: number, z: number, n = 26, up2 = 2) => { puff([x, 0.1, z], { n, colors: ['#ffffff', '#a9d6e4'], up: up2, speed: 1.1, spread: 0.3 }); sound.hiss({ from: 1500, to: 300, dur: 0.6, vol: 0.17 }) }
    secret('serpent', hunt, {
      seconds: 9,
      cues: [[0.4, () => { splash(-0.5, 9.8, 34, 2.4); sound.glide(70, 160, { dur: 1.2, type: 'sawtooth', vol: 0.07 }) }], [2.9, () => { sound.glide(900, 300, { dur: 0.2, type: 'triangle' }); sound.hiss({ from: 2400, to: 1200, dur: 0.5, vol: 0.08 }) }], [3.55, () => sound.note(79, { voice: 'wood', dur: 0.2, vol: 0.2 })], [4.4, () => sound.tune('60:.5 64:.5 60:.5 64:.5', { bpm: 260, voice: 'wood' })], [5.5, () => { sound.note(55, { voice: 'wood', dur: 0.15, vol: 0.2 }); puff(mouth, { n: 8, colors: ['#c98f4e'], up: 1, speed: 0.8 }) }],
        [6.6, () => { splash(-2, 9.4, 50, 3); splash(-4.4, 8.7, 40, 2.4) }], [6.9, () => sound.glide(700, 300, { dur: 0.5, vol: 0.06, type: 'triangle' })]],
      play(t) {
        const rise2 = hold(t, 0.3, 1.2, 6, 6.7), come = hold(t, 0.6, 2.2, 7, 8.4)
        beast.position.set(-1.8 - 0.3 * come, 0.04 * Math.sin(t * 2), 9.8)
        beast.rotation.y = Math.PI * 0.94 // towards the shore, where he is
        humps.forEach((g, i) => (g.position.y = -0.12 + (0.14 * Math.sin(t * 4 + i * 1.3) + 0.08) * hold(t, 0.3, 0.8, 5.8, 6.4) - 0.55 * hold(t, 6.4, 6.8, 7.5, 8.6)))
        neck.position.y = -2.2 * (1 - rise2); neck.rotation.z = 0.12 * Math.sin(t * 2.4) * rise2 - 0.35 * hold(t, 5.9, 6.4, 6.6, 7); neck.visible = rise2 > 0.01
        skull.rotation.z = -0.1 + 0.18 * boing(t, 3.55, 16, 4) - 0.2 * hold(t, 4, 4.3, 5.3, 5.5); skull.rotation.y = 0.3 * hold(t, 4, 4.3, 5.2, 5.5) * Math.sin(t * 9)
        jaw.rotation.z = -0.55 * hold(t, 2.9, 3.3, 3.5, 3.6) - 0.35 * hold(t, 5.4, 5.45, 5.5, 5.6)
        hunt.updateMatrixWorld(); mouth.set(0.42, -0.12, 0); here(skull.localToWorld(mouth))
        const shot = part(t, 2.9, 3.55), drawn = hold(t, 1.8, 2.5, 2.88, 2.95)
        arrow.visible = t > 1.8 && t < 5.5
        archer.armL.rotation.x = archer.armR.rotation.x = -1.5 * hold(t, 1.4, 1.8, 3.2, 3.8); archer.armR.position.z = -0.09 * drawn
        bow.position.y = 0.3; bow.rotation.x = 0.1 * drawn
        arrow.position.copy(from); here(archer.g.localToWorld(arrow.position.set(0.05, 0.31, 0.24 - 0.1 * drawn)))
        aim.copy(mouth).sub(arrow.position)
        if (shot < 1) { arrow.rotation.set(0, -Math.atan2(aim.z, aim.x), 0.35 * (1 - 2 * shot) * (shot > 0 ? 1 : 0.4)); arrow.position.lerp(mouth, shot); arrow.position.y += 0.5 * 4 * shot * (1 - shot) } else { arrow.position.copy(mouth); arrow.rotation.set(0, 1.15 + 0.3 * Math.sin(t * 9) * hold(t, 4, 4.3, 5.2, 5.5), 0) }
        archer.head.rotation.x = -0.25 * hold(t, 3.6, 4, 6.4, 6.6)
        archer.g.rotation.x = -1.45 * hold(t, 6.75, 7, 8.1, 8.7); archer.legL.rotation.x = 0.5 * Math.sin(t * 13) * hold(t, 7, 7.1, 7.7, 8); archer.legR.rotation.x = -archer.legL.rotation.x
      },
      idle(t) { humps.forEach((g, i) => (g.position.y = -0.14 + 0.09 * Math.sin(t * 0.9 + i * 0.9))); beast.position.x = -1.8 + 0.5 * Math.sin(t * 0.13) },
      focus: 0.21 * NEAR, look: [-3.4, 0.7, 9.2], photo: 4.4,
    })

    // ---------- the paddle steamer ----------
    const steamer = kit.live(root, 22.6, 0, 7.5), hull = kit.live(steamer)
    steamer.rotation.y = 0.1
    kit.area(hull, '#f7f7f2', [[-1.6, 0], [-1.45, -0.24], [-0.8, -0.32], [0.6, -0.32], [1.35, -0.14], [1.75, 0], [1.35, 0.14], [0.6, 0.32], [-0.8, 0.32], [-1.45, 0.24]], { y: -0.1, h: 0.38 }); kit.area(hull, '#b23a2c', [[-1.6, 0], [-1.45, -0.25], [-0.8, -0.33], [0.6, -0.33], [1.35, -0.15], [1.76, 0], [1.35, 0.15], [0.6, 0.33], [-0.8, 0.33], [-1.45, 0.25]], { y: -0.6, h: 0.56 })
    kit.box(hull, '#c99a62', 2.4, 0.03, 0.5, -0.1, 0.28, 0); kit.box(hull, '#fbfaf4', 1.7, 0.26, 0.42, -0.35, 0.3, 0); kit.box(hull, '#c99a62', 1.85, 0.035, 0.56, -0.35, 0.56, 0)
    for (let i = 0; i < 7; i++) kit.box(hull, kit.window, 0.13, 0.11, 0.44, -1.05 + i * 0.235, 0.39, 0)
    kit.rod(hull, '#efe3c2', [0.12, 0.5, 0], [0.12, 1.12, 0], 0.085); kit.rod(hull, '#22242e', [0.12, 1.08, 0], [0.12, 1.27, 0], 0.09)
    kit.box(hull, '#fbfaf4', 0.3, 0.2, 0.3, 0.55, 0.56, 0); kit.box(hull, kit.window, 0.31, 0.08, 0.31, 0.55, 0.64, 0)
    for (const x of [-1.1, 1.15]) kit.rod(hull, '#c99a62', [x, 0.28, 0], [x, 1.2, 0], 0.018); kit.tube(hull, '#8b8f98', [[-1.55, 0.35, 0], [-1.1, 1.18, 0], [0.12, 1.22, 0], [1.15, 1.18, 0], [1.7, 0.32, 0]], 0.006); kit.flag(hull, -1.5, 0.25, 0, { h: 0.55 })
    for (const s of [-1, 1]) { const c = kit.disk(hull, '#f2c94c', 0.4, 0.06, 0.05, 0.16, s * 0.36 - 0.03, 0.4, 20); c.rotation.x = Math.PI / 2; const c2 = kit.disk(hull, '#fbfaf4', 0.33, 0.07, 0.05, 0.16, s * 0.37 - 0.035, 0.33, 20); c2.rotation.x = Math.PI / 2 }
    const paddles = [-1, 1].map((s) => { const g = kit.live(hull, 0.05, 0.16, s * 0.43); for (let i = 0; i < 4; i++) { const b = kit.box(g, '#b23a2c', 0.62, 0.07, 0.05, 0, -0.035, 0); b.rotation.z = (i * Math.PI) / 4; b.position.set(0.035 * Math.sin((i * Math.PI) / 4), -0.035 * Math.cos((i * Math.PI) / 4), 0) } kit.ball(g, '#f2c94c', 0.07, 0, 0, 0); return g })
    // Two teams on the shore, each along a rope, with their backs to the railway.
    const HX = [21, 24.1], HZ = 9.86, crew = [0, 1].map((k) => Array.from({ length: 4 }, (_, i) => { const x = HX[k], z = HZ + i * 0.27, g = kit.live(root, x, ground(x, z) - 0.02, z); folk(kit, g, 0, 0, 0, ['#c8372d', '#e9b23b', '#2b5f9e', '#6f9e5b', '#8a5a9e'][(i + k * 3) % 5], 1.3, Math.PI, x + i * 3.7); for (const s of [-1, 1]) kit.rod(g, '#33405a', [s * 0.07, 0.46, -0.02], [0.13, 0.42, -0.12 - s * 0.05], 0.028); return Object.assign(g, { z, y: g.position.y }) }))
    const ropes = [0, 1, 2, 3].map(() => { const g = kit.live(root); kit.rod(g, '#d9b37a', [0, 0, 0], [0, 1, 0], 0.022); return g })
    const string = (g: T.Object3D, a: T.Vector3, b: T.Vector3) => { const d = b.clone().sub(a), n = d.length(); g.position.copy(a); g.quaternion.setFromUnitVectors(UP, d.normalize()); g.scale.set(1, Math.max(0.01, n), 1) }
    const deck = [new T.Vector3(-0.9, 0.35, 0.2), new T.Vector3(1.1, 0.35, 0.12)], tmp = new T.Vector3()
    const port = kit.group(root); port.add(steamer, ...crew.flat(), ...ropes)
    const toot = () => { sound.note(50, { voice: 'brass', dur: 0.9, vol: 0.14 }); sound.note(57, { voice: 'brass', dur: 0.9, vol: 0.12 }); sparks.burst(hull.localToWorld(new T.Vector3(0.12, 1.35, 0)), { n: 20, colors: ['#ffffff', '#e8edf0'], speed: 0.3, up: 1.1, gravity: -0.4, life: 1.5, size: 0.1 }) }
    const heave = () => sound.glide(150, 220, { dur: 0.35, type: 'triangle', vol: 0.1 })
    act('skibladner', port, {
      seconds: 10,
      cues: [[0.5, () => sound.glide(200, 70, { dur: 1.6, type: 'triangle', vol: 0.1 })], ...[1.3, 1.8, 2.3].map((s): [number, () => void] => [s, () => { puff([22.6, 0.05, 8], { n: 12, colors: ['#ffffff', '#cfe9f2'], up: 1, speed: 0.4, gravity: 1, size: 0.07 }); sound.glide(200, 500, { dur: 0.15 }) }]), [3.3, heave], [4.1, heave], [4.9, heave], [5.5, () => { puff([22.6, 0.3, 7.7], { n: 46, colors: ['#ffffff', '#a9d6e4'], up: 2.4, speed: 1.6, spread: 0.9 }); sound.hiss({ from: 1600, to: 300, dur: 0.8, vol: 0.18 }) }], [6.6, toot], [7.2, () => sound.tune('72:.5 72:.5 76:.5 79:1 76:.5 79:1.5', { bpm: 190, voice: 'brass', vol: 0.07 })], [8.2, toot]],
      play(t) {
        const tugs = (ramp(t, 3.3, 3.7) + ramp(t, 4.1, 4.5) + ramp(t, 4.9, 5.5)) / 3, sunk = ramp(t, 0.4, 2.4) * (1 - tugs)
        hull.position.y = -0.62 * sunk + 0.12 * boing(t, 5.5, 9, 2); hull.rotation.x = 0.62 * sunk + 0.14 * boing(t, 5.5, 9, 1.6); hull.rotation.z = -0.1 * sunk
        steamer.position.x = 22.6 + 0.6 * hold(t, 6.4, 7.8, 8.4, 9.8); paddles.forEach((g) => (g.rotation.z = -(steamer.position.x - 22.6) / 0.31)) // full astern on the way back
        port.updateMatrixWorld()
        const pull = hold(t, 2.6, 3, 5.4, 5.8), yank = [3.3, 4.1, 4.9].reduce((s, a) => s + hold(t, a, a + 0.25, a + 0.4, a + 0.75), 0), joy = hold(t, 5.6, 5.9, 9, 9.7)
        const here2 = hold(t, 0.05, 0.5, 9.4, 9.9)
        crew.forEach((team2, k) => team2.forEach((g, i) => { g.visible = here2 > 0.01; g.scale.setScalar(Math.max(0.01, here2)); g.position.set(HX[k], g.y + 0.25 * joy * Math.abs(Math.sin(t * 6 + k + i)), g.z + 0.14 * yank); g.rotation.x = 0.06 * pull + 0.26 * yank }))
        // From the deck to the first pair of hands, and on along the others.
        ropes.forEach((g, i) => { const k = i % 2, a = crew[k][0], b = crew[k][3], lean = 0.06 * pull + 0.26 * yank, x = HX[k] + 0.13, first2 = new T.Vector3(x, a.y + 0.42, a.position.z - 0.2 + 0.42 * lean); g.visible = pull > 0.02; if (i > 1) { string(g, first2, new T.Vector3(x, b.y + 0.42, b.position.z + 0.12 + 0.42 * lean)); return } tmp.copy(deck[k]); here(hull.localToWorld(tmp)); string(g, first2, tmp) })
      },
      idle(t) { hull.position.y = 0.015 * Math.sin(t * 1.4); hull.rotation.x = 0.015 * Math.sin(t) },
      focus: 0.17 * NEAR, look: [22.6, 0.5, 8.7], walk: [[0, -30, 30], [10, -30, 30]],
    })

    // ---------- Maihaugen ----------
    const M = 1.55, museum = kit.live(root)
    const log = (p: T.Object3D, x: number, y: number, z: number, w: number, h: number, d: number, turn = 0) => {
      const g = kit.group(p, x, y, z); g.rotation.y = turn
      kit.cut(g, wood, [[-w / 2, 0], [w / 2, 0], [w / 2 + 0.03, h], [0, h + w * 0.38], [-w / 2 - 0.03, h]], d)
      for (let i = 0; i < 4; i++) for (const s of [-1, 1]) for (const e of [-1, 1]) kit.ball(g, '#a9744a', 0.045, s * (w / 2), h * (0.15 + i * 0.23), e * (d / 2 + 0.02), 0.05, 0.03)
      const a = Math.atan2(w * 0.38, w / 2), len = Math.hypot(w / 2, w * 0.38) + 0.13
      for (const s of [-1, 1]) { const r = kit.box(g, '#ffffff', len, 0.09, d + 0.2, s * (w / 4 + 0.03), h + w * 0.19 - 0.02, 0); r.rotation.z = -s * a }
      kit.box(g, dark, w * 0.26, h * 0.6, 0.03, -w * 0.15, 0, d / 2 + 0.01); kit.box(g, kit.window, w * 0.2, h * 0.28, 0.03, w * 0.22, h * 0.38, d / 2 + 0.01)
      return g
    }
    // The church stands in pieces that can be taken down and put back.
    const CX = 6.9, CZ = -2.7, tar = '#5a3524', shingle = '#3f2a22', kirk = kit.live(museum, CX, M, CZ)
    const roof = (p: T.Object3D, w: number, h: number, d: number, y: number) => { for (const s of [-1, 1]) { const a = Math.atan2(h, w / 2), r = kit.box(p, shingle, Math.hypot(w / 2, h) + 0.05, 0.05, d, s * (w / 4), y + h / 2 - 0.02, 0); r.rotation.z = -s * a; const sn = kit.box(p, '#ffffff', (Math.hypot(w / 2, h) + 0.02) * 0.72, 0.045, d - 0.06, s * (w / 4) * 1.12, y + h / 2 - 0.02 + 0.015 - h * 0.05, 0); sn.rotation.z = -s * a } }
    const tiers = [0, 0.42, 0.95, 1.35].map((y) => kit.live(kirk, 0, y, 0))
    kit.box(tiers[0], tar, 1.05, 0.42, 1.25); kit.box(tiers[0], dark, 0.24, 0.32, 0.03, 0, 0, 0.63); for (const x of [-0.36, 0.36]) kit.box(tiers[0], kit.window, 0.09, 0.13, 0.03, x, 0.18, 0.63); for (const z of [-0.3, 0.1, 0.45]) kit.box(tiers[0], kit.window, 1.07, 0.1, 0.09, 0, 0.2, z)
    kit.cut(tiers[1], shingle, [[-0.64, -0.03], [0.64, -0.03], [0.34, 0.27], [-0.34, 0.27]], 1.42); kit.cut(tiers[1], '#ffffff', [[-0.56, 0.08], [0.56, 0.08], [0.35, 0.29], [-0.35, 0.29]], 1.34); kit.box(tiers[1], tar, 0.62, 0.55, 0.95, 0, 0, 0); for (const s of [-1, 1]) kit.box(tiers[1], kit.window, 0.08, 0.1, 0.98, s * 0.18, 0.34, 0)
    kit.cut(tiers[2], tar, [[-0.33, -0.02], [0.33, -0.02], [0, 0.5]], 0.95); roof(tiers[2], 0.78, 0.55, 1.12, -0.04)
    for (const s of [-1, 1]) kit.tube(tiers[2], '#c98f4e', [[0, 0.5, s * 0.55], [0, 0.62, s * 0.62], [0, 0.72, s * 0.6], [0, 0.74, s * 0.72]], 0.026)
    kit.box(tiers[3], tar, 0.28, 0.42, 0.28); kit.box(tiers[3], kit.window, 0.12, 0.12, 0.3, 0, 0.18, 0); kit.cone(tiers[3], shingle, 0.26, 0.72, 0, 0.4, 0, 4).rotation.y = Math.PI / 4; kit.cone(tiers[3], '#ffffff', 0.17, 0.4, 0.015, 0.56, 0.03, 4).rotation.y = Math.PI / 4; kit.rod(tiers[3], '#e2b04a', [0, 1.1, 0], [0, 1.32, 0], 0.014); kit.rod(tiers[3], '#e2b04a', [-0.06, 1.24, 0], [0.06, 1.24, 0], 0.014)
    const team = kit.live(museum), nag = kit.live(team, 0.55, 0, 0), coat = '#c79a5f' // a fjord horse
    kit.ball(nag, coat, 0.27, 0, 0.42, 0, 0.15, 0.13); const hooves = [[-0.17, -1], [-0.17, 1], [0.17, -1], [0.17, 1]].map(([x, s]) => { const l = kit.live(nag, x, 0.34, s * 0.07); kit.rod(l, coat, [0, 0, 0], [0, -0.32, 0], 0.036); return l })
    kit.rod(nag, coat, [0.19, 0.48, 0], [0.34, 0.74, 0], 0.075); kit.ball(nag, coat, 0.14, 0.42, 0.76, 0, 0.07, 0.065); kit.rod(nag, '#f4ead4', [0.13, 0.56, 0], [0.29, 0.86, 0], 0.035); kit.rod(nag, '#3b2a20', [0.15, 0.57, 0], [0.29, 0.87, 0], 0.02); kit.rod(nag, '#f4ead4', [-0.26, 0.45, 0], [-0.36, 0.15, 0], 0.04)
    for (const s of [-1, 1]) { kit.rod(team, wood, [-0.95, 0.07, s * 0.17], [0.1, 0.07, s * 0.17], 0.025); kit.rod(team, wood, [0.05, 0.14, s * 0.15], [0.75, 0.4, s * 0.15], 0.018) } kit.box(team, '#a9744a', 0.95, 0.05, 0.42, -0.45, 0.13, 0)
    // The load lies on the sledge, and flies up to the church one by one.
    const load = Array.from({ length: 6 }, (_, i) => { const g = kit.live(museum); kit.rod(g, i % 2 ? wood : tar, [-0.45, 0, 0], [0.45, 0, 0], 0.055); return Object.assign(g, { on: new T.Vector3(-0.45, 0.23 + (i > 2 ? 0.1 : 0), -0.13 + (i % 3) * 0.13) }) })
    const drive = new T.CatmullRomCurve3([[6.5, 1.35], [6.5, 0.5], [6.5, -0.65], [6.95, -1.15], [7.8, -1.2], [8.9, -1.05]].map(([x, z]) => new T.Vector3(x, 0, z))), PARK = 0.49
    const knock = (i: number) => () => { sound.note(48 + i * 4, { voice: 'wood', dur: 0.25, vol: 0.2 }); puff([CX, M + [0.1, 0.5, 1, 1.5][i], CZ + 0.4], { n: 16, colors: ['#ffffff', '#c98f4e'], up: 1.2, speed: 1.2, spread: 0.4 }) }
    act('maihaugen', museum, {
      seconds: 9.8,
      cues: [[0.9, () => sound.hiss({ from: 700, to: 300, dur: 0.7, vol: 0.14 })], ...[1.4, 1.9, 2.4, 2.9].map((s): [number, () => void] => [s, () => sound.tune('91:.3 91:.3 93:.3', { bpm: 300, voice: 'glass', vol: 0.05 })]), ...[0, 1, 2, 3].map((i): [number, () => void] => [4.2 + i * 0.75, knock(i)]), [7, () => sound.tune('67:1 64:1 60:2 67:1 64:1 60:2', { bpm: 190, vol: 0.12 })]],
      play(t) {
        // Down it comes, off to the four winds …
        tiers.forEach((g, i) => { const y = [0, 0.42, 0.95, 1.35][i], off = ramp(t, 0.8 + (3 - i) * 0.15, 1.3 + (3 - i) * 0.15), s = 3.6 + i * 0.75, on = part(t, s, s + 0.6), gone = off > 0.98 && on === 0; g.visible = !gone; g.scale.setScalar(on > 0 ? 1 : Math.max(0.01, 1 - off)); g.position.set(0, on > 0 ? y + 1.8 * (1 - on) ** 2 : y * (1 - off), 0); g.rotation.y = on > 0 ? 1.6 * (1 - on) : off * 2; g.rotation.z = on > 0 ? 0.35 * (1 - on) : 0 })
        // … and home it comes, by sledge.
        const u = PARK * ramp(t, 1.1, 3.5) + (1 - PARK) * ramp(t, 7.9, 9.7), leave = ramp(t, 9.3, 9.6), v = drive.getPoint(u), d = drive.getTangent(u)
        team.visible = t > 1 && t < 9.65; team.position.set(v.x, ground(v.x, v.z) + 0.03, v.z); team.rotation.set(0, -Math.atan2(d.z, d.x), Math.atan2(ground(v.x + d.x * 0.6, v.z + d.z * 0.6) - ground(v.x - d.x * 0.6, v.z - d.z * 0.6), 1.2), 'YXZ'); team.scale.setScalar(Math.max(0.01, ramp(t, 1, 1.3) * (1 - leave)))
        team.updateMatrixWorld(); load.forEach((g, i) => { const s = 5.9 - i * 0.44, fly = part(t, s, s + 0.55), q = 5 - i; g.visible = team.visible && fly < 1; g.position.copy(g.on); here(team.localToWorld(g.position)); g.rotation.copy(team.rotation); g.scale.setScalar(team.scale.x); if (fly) { g.position.lerp(tmp.set(CX, M + [0.2, 0.3, 0.6, 0.9, 1.2, 1.5][q], CZ + 0.2), fly); g.position.y += 0.7 * 4 * fly * (1 - fly); g.rotation.y += 2 * fly; g.scale.setScalar(1 - 0.5 * fly) } })
        hooves.forEach((l, i) => (l.rotation.z = 0.5 * Math.sin(t * 9 + (i % 3 ? Math.PI : 0)) * (hold(t, 1, 1.2, 3.2, 3.5) + hold(t, 7.9, 8.1, 9.6, 9.7)))); nag.position.y = 0.03 * Math.abs(Math.sin(t * 9)) * (hold(t, 1, 1.2, 3.2, 3.5) + hold(t, 7.9, 8.1, 9.6, 9.7))
        tiers[3].rotation.x = 0.03 * Math.sin(t * 9) * hold(t, 7, 7.2, 8.4, 9)
      },
      walk: [[0, 2, 36], [10, 2, 36]], focus: 0.19 * NEAR, look: [6.8, 2.75, -1.8],
    })

    // ---------- the dentist ----------
    const row: P2[] = [[4.35, -2.6], [5.15, -2.6], [5.95, -2.6]] // the middle one is missing
    log(root, row[0][0], M, row[0][1], 0.62, 0.42, 0.62); log(root, row[2][0], M, row[2][1], 0.56, 0.5, 0.6)
    const surgery = kit.live(root), PX = 5.5, PZ = -0.9, py = ground(PX, PZ), patient = kit.live(surgery, PX, py, PZ)
    log(patient, 0, 0, 0, 0.62, 0.42, 0.6); for (const [x, z] of [[-0.18, -0.15], [0.18, -0.15], [-0.18, 0.15], [0.18, 0.15]]) { const c = kit.cone(patient, '#f3e6c8', 0.13, 0.55, x, 0, z, 9); c.rotation.x = Math.PI }
    kit.ball(root, '#e6eff5', 0.46, PX, py - 0.05, PZ, 0.12, 0.46)
    const doc = kit.person(surgery, 4.15, ground(4.15, -0.7), -0.7, { coat: '#ffffff', trousers: '#4a4f60', hair: '#5a4030', size: 1.45, turn: 1.7 }); kit.disk(doc.head, '#dfe9f0', 0.04, 0.012, 0, 0.13, 0.075).rotation.x = Math.PI / 2; kit.box(doc.head, '#5a4030', 0.07, 0.02, 0.02, 0, 0.035, 0.082); kit.cone(doc.g, '#ffffff', 0.13, 0.2, 0, 0.1, 0)
    const thread = kit.live(surgery); kit.rod(thread, '#f4ead4', [0, 0, 0], [0, 1, 0], 0.018)
    const hand = new T.Vector3(), ridge = new T.Vector3(), slot = new T.Vector3(row[1][0], M, row[1][1])
    const hold2 = () => { surgery.updateMatrixWorld(); here(doc.g.localToWorld(hand.set(0, 0.3, 0.2))); here(patient.localToWorld(ridge.set(-0.05, 0.62, 0.2))); string(thread, hand, ridge) }
    const creak = () => sound.glide(180, 260, { dur: 0.35, type: 'sawtooth', vol: 0.05 })
    secret('dentist', surgery, {
      seconds: 8,
      cues: [[0.5, creak], [1.3, creak], [2.1, creak], [3, () => { sound.glide(260, 1100, { dur: 0.12, vol: 0.2 }); sound.note(72, { voice: 'wood', dur: 0.2, vol: 0.2 }); puff([PX, py + 0.1, PZ], { n: 34, colors: ['#ffffff', '#9a7a5a'], up: 2, speed: 1.2 }) }], [4.4, () => { sound.note(45, { voice: 'wood', dur: 0.4, vol: 0.25 }); puff([slot.x, M, slot.z + 0.4], { n: 20, colors: ['#ffffff'], up: 1, speed: 1.4 }) }], [5, () => { sound.tune('84:.5 88:.5 91:1', { bpm: 260, voice: 'glass' }); for (const [x, z] of row) puff([x, M + 0.8, z + 0.3], { n: 5, colors: ['#ffffff', '#ffe9a0'], up: 0.7, speed: 0.5, gravity: 0.5, size: 0.06 }) }]],
      play(t) {
        const tug = hold(t, 0.4, 0.8, 0.95, 1.2) + hold(t, 1.2, 1.6, 1.75, 2) + 1.4 * hold(t, 2, 2.7, 2.95, 3.05), fly = part(t, 3, 4.4), fall = hold(t, 3, 3.25, 4.6, 5.1), back2 = t > 7.4
        patient.position.set(PX, py, PZ)
        if (fly > 0 && !back2) { patient.position.lerpVectors(new T.Vector3(PX, py, PZ), slot, fly); patient.position.y += 1.5 * 4 * fly * (1 - fly) }
        patient.scale.setScalar(t > 7 ? (back2 ? Math.max(0.01, ramp(t, 7.5, 7.95)) : Math.max(0.01, 1 - ramp(t, 7, 7.35))) : 1)
        patient.rotation.z = fly > 0 ? -TAU * ramp(fly, 0, 1) : 0.08 - 0.02 * tug + 0.16 * tug * Math.sin(t * 9); if (back2) patient.rotation.z = 0.08
        if (fly >= 1 && !back2) { patient.rotation.z = 0; patient.scale.y *= 1 - 0.25 * Math.max(0, boing(t, 4.4, 16, 6)) }
        doc.armL.rotation.x = doc.armR.rotation.x = -1.35 * (1 - ramp(t, 3, 3.2)) - 1.35 * ramp(t, 7.4, 7.9)
        doc.g.rotation.x = -0.32 * tug - 1.4 * fall; doc.g.position.y = ground(4.15, -0.7) + 0.08 * fall
        doc.armR.rotation.z = 2.6 * hold(t, 5.3, 5.6, 6.8, 7.2); doc.g.rotation.y = 1.7 - 1.3 * hold(t, 5, 5.4, 6.8, 7.3)
        doc.head.rotation.z = 0.15 * Math.sin(t * 6) * hold(t, 5.4, 5.6, 6.6, 6.9)
        thread.visible = t < 3 || t > 7.8; hold2()
      },
      walk: [[0, 0, 38], [10, 0, 38]], focus: 0.16 * NEAR, look: [5.1, 2.5, -1.7], photo: 3.5,
    })

    // ---------- Hunderfossen: the troll and the hotel of ice ----------
    const TX = -14, TZ = 3.7, TY = 0.78, fairy = kit.live(root), moss = '#6d7f4a', hide = '#8d7a5c'
    const big = kit.live(fairy, TX, TY, TZ); big.rotation.y = 0.45
    kit.lathe(big, hide, [[0, 0], [0.72, 0], [0.85, 0.35], [0.7, 0.95], [0.42, 1.35], [0, 1.45]]); kit.lathe(big, moss, [[0.86, 0.3], [0.88, 0.45], [0.74, 1], [0.47, 1.38], [0, 1.5]], 0, 0, -0.05)
    for (const s of [-1, 1]) { kit.rod(big, hide, [s * 0.4, 0.22, 0.4], [s * 0.62, 0.22, 1.05], 0.22); kit.ball(big, hide, 0.23, s * 0.64, 0.3, 1.18, 0.3, 0.14); for (let i = 0; i < 4; i++) kit.ball(big, '#a5916f', 0.07, s * 0.64 - 0.17 + i * 0.115, 0.6, 1.2) }
    const arms = [-1, 1].map((s) => { const g = kit.live(big, s * 0.55, 1.05, 0.1); kit.tube(g, hide, [[0, 0, 0], [s * 0.32, -0.35, 0.1], [s * 0.1, -0.7, 0.4]], 0.17); kit.ball(g, hide, 0.2, s * 0.08, -0.72, 0.45); return g })
    const face = kit.live(big, 0, 1.45, 0.1), throat = kit.live(big, 0, 1.25, 0.05); kit.disk(throat, hide, 0.27, 1)
    kit.ball(face, hide, 0.5, 0, 0.35, 0, 0.47, 0.44); kit.ball(face, '#a37f5e', 0.15, 0, 0.27, 0.62, 0.14, 0.32); kit.ball(face, '#a5916f', 0.33, 0, 0.02, 0.2, 0.16, 0.25)
    for (const s of [-1, 1]) { kit.ball(face, '#fff6d8', 0.1, s * 0.19, 0.48, 0.37); kit.ball(face, '#241d2b', 0.045, s * 0.18, 0.47, 0.455); kit.ball(face, hide, 0.2, s * 0.55, 0.36, -0.02, 0.24, 0.07); kit.box(face, '#4f5c36', 0.24, 0.07, 0.09, s * 0.2, 0.6, 0.4).rotation.z = -s * 0.15 }
    const lids = kit.live(face, 0, 0.53, 0.38); for (const s of [-1, 1]) kit.ball(lids, '#a5916f', 0.115, s * 0.19, 0.0, 0.0, 0.085, 0.115)
    kit.box(face, '#4a2c28', 0.34, 0.035, 0.03, 0, -0.01, 0.45); for (const x of [-0.1, 0.08]) kit.box(face, '#fff6e0', 0.06, 0.09, 0.03, x, 0.0, 0.46)
    kit.ball(face, moss, 0.5, 0, 0.6, -0.1, 0.32, 0.45); kit.ball(face, '#ffffff', 0.36, 0, 0.8, -0.08, 0.16, 0.34)
    const plume = kit.live(face, 0.02, 0.86, -0.05); kit.spruce(plume, 0, 0, 0.8, 0, { snow: true }); kit.spruce(plume, 0.22, 0.05, 0.5, -0.04, { snow: true })
    const judge = kit.person(fairy, TX + 1.75, ground(TX + 1.75, TZ + 0.75), TZ + 0.75, { coat: '#e9802c', trousers: '#33405a', hat: '#e9802c', size: 1.35, turn: -1 })
    const rule = kit.live(fairy, TX + 1.35, TY, TZ + 0.3); for (let i = 0; i < 12; i++) kit.box(rule, i % 2 ? '#22242e' : '#ffd23c', 0.14, 0.3, 0.05, 0, i * 0.3, 0)
    // The one from Senja drops by.
    const rival = kit.live(fairy, -11.9, 0, 0.3), green = '#7d8f86'; rival.rotation.y = 0.2; kit.lathe(rival, green, [[0, -2], [1.2, -2], [1.15, 1.5], [0.7, 2.6], [0, 2.9]]); kit.ball(rival, green, 0.75, 0, 3.25, 0.1, 0.72, 0.68); kit.ball(rival, '#94a59b', 0.2, 0, 3.15, 0.85, 0.17, 0.4)
    for (const s of [-1, 1]) { kit.ball(rival, '#fff6d8', 0.14, s * 0.28, 3.42, 0.68); kit.ball(rival, '#241d2b', 0.065, s * 0.27, 3.42, 0.8); kit.ball(rival, green, 0.24, s * 0.82, 3.3, 0, 0.34, 0.1) } kit.box(rival, '#3b2a28', 0.5, 0.05, 0.05, 0, 2.88, 0.66); kit.ball(rival, '#4f5f58', 0.74, 0, 3.6, -0.12, 0.5, 0.66)
    const wave = kit.live(rival, 1, 2.1, 0.2); kit.rod(wave, green, [0, 0, 0], [0.5, 1.2, 0], 0.22); kit.ball(wave, green, 0.3, 0.55, 1.4, 0); for (let i = 0; i < 4; i++) kit.rod(wave, green, [0.4 + i * 0.12, 1.5, 0], [0.33 + i * 0.17, 1.82, 0], 0.07)
    act('troll', fairy, {
      seconds: 9.4,
      cues: [...[4.45, 7.3].map((s): [number, () => void] => [s, () => puff([-11.9, 0.1, 1], { n: 40, colors: ['#ffffff', '#a9d6e4'], up: 2.4, speed: 1.5, spread: 1 })]), [0.4, () => sound.hiss({ from: 1800, to: 2600, dur: 0.5, vol: 0.08 })], [1.3, () => sound.glide(90, 130, { dur: 0.6, type: 'sawtooth', vol: 0.08 })], [2.2, () => sound.glide(110, 330, { dur: 0.9, type: 'triangle', vol: 0.12 })], [3.4, () => sound.tune('72:.5 76:.5', { bpm: 260, voice: 'wood' })], [4.6, () => { sound.glide(60, 95, { dur: 1.2, type: 'sawtooth', vol: 0.12 }); puff([-11.9, 2.4, 1.2], { n: 40, colors: ['#ffffff'], up: 2, speed: 1.6, spread: 0.8 }) }], [6.6, () => { sound.glide(300, 80, { dur: 1.1, type: 'triangle', vol: 0.12 }); puff([TX, TY + 3, TZ + 0.3], { n: 30, colors: ['#ffffff', '#e8f0f5'], up: 0.8, speed: 1.1 }) }]],
      play(t) {
        const tall = hold(t, 2.2, 3, 6.4, 7), sad = hold(t, 6.5, 7, 8.6, 9.2), look = hold(t, 5.1, 5.4, 6.3, 6.6), awake = hold(t, 1.2, 1.5, 8.9, 9.3)
        rule.visible = t > 0.3 && t < 8.8; rule.scale.set(1, Math.max(0.01, 0.92 * ramp(t, 0.4, 1) * (1 - ramp(t, 8.3, 8.8))), 1)
        face.position.y = 1.45 + 0.75 * tall - 0.22 * sad; face.rotation.set(0.3 * sad - 0.1 * tall, 0.55 * hold(t, 1.4, 1.7, 2.1, 2.3) - 0.2 * look + 2.3 * look * 0.35, 0)
        lids.scale.y = 1 - 0.85 * awake + 0.5 * sad; plume.scale.setScalar(1 + 0.55 * hold(t, 3, 3.3, 6.4, 6.8))
        arms.forEach((g, i) => (g.rotation.z = (i ? -1 : 1) * 0.35 * tall))
        judge.armR.rotation.x = -1.9 * hold(t, 0.4, 0.7, 4, 4.4); judge.head.rotation.x = -0.45 * hold(t, 2.4, 2.8, 4, 4.4); judge.armL.rotation.z = -2.2 * hold(t, 3.3, 3.6, 4.2, 4.5); judge.armR.rotation.z = 2.4 * hold(t, 4.9, 5.2, 6.8, 7.2); judge.g.rotation.y = -1 - 1.3 * hold(t, 4.6, 5, 7, 7.5); judge.g.position.y = ground(TX + 1.75, TZ + 0.75) + 0.25 * hop(t, 4.6, 5)
        const show = hold(t, 4.4, 5.2, 7, 7.9); rival.visible = show > 0.01; rival.position.y = lerp(-3.9, 0.9, show); wave.rotation.z = 0.3 * Math.sin(t * 7) * show
      },
      idle(t) { face.rotation.x = 0.06 * Math.sin(t * 0.8); lids.scale.y = 1 - 0.75 * hold(t % 7, 5, 5.2, 6.2, 6.4) },
      focus: 0.29 * NEAR, look: [-12.9, 3.2, 2.6], photo: 5.6,
    })
    const frozen = kit.glow('#59c8ff', '#cdeaf6', 0.9), igloo = kit.group(root, -11.9, ground(-11.9, 4.6) - 0.06, 4.6); igloo.rotation.y = 0.2
    kit.ball(igloo, frozen, 0.72, 0, 0, 0, 0.62, 0.6); kit.ball(igloo, '#ffffff', 0.62, 0, 0.17, -0.05, 0.5, 0.5); for (const s of [-1, 1]) { kit.disk(igloo, frozen, 0.14, 0.62, s * 0.55, 0, 0.35, 0.11, 8); kit.cone(igloo, '#ffffff', 0.16, 0.28, s * 0.55, 0.6, 0.35, 8) }
    kit.ball(igloo, '#2f6f96', 0.2, 0, 0.02, 0.55, 0.32, 0.07); kit.halo(igloo, '#59c8ff', 2, 0, 0.4, 0.6, { strength: 0.5 })

    // ---------- the bobsleigh track ----------
    const run = new T.CatmullRomCurve3(bends.map(([x, z], i) => new T.Vector3(x, Math.max(up(x, z) + 0.16, 3.4 - i * 0.255), z)))
    const cold = '#cdeaf6', N = 150, tilt = (k: number) => { const a = run.getTangentAt(Math.max(0, k - 0.02)), b = run.getTangentAt(Math.min(1, k + 0.02)); return Math.max(-0.75, Math.min(0.75, (a.z * b.x - a.x * b.z) * 1.6)) }
    for (let i = 0; i < N; i++) {
      const k = (i + 0.5) / N, v = run.getPointAt(k), d = run.getTangentAt(k), g = kit.group(root, v.x, v.y, v.z), len = run.getLength() / N + 0.05
      g.rotation.order = 'YXZ'; g.rotation.set(-Math.asin(d.y), Math.atan2(d.x, d.z), -tilt(k))
      kit.box(g, cold, 0.4, 0.05, len, 0, -0.06, 0)
      for (const s of [-1, 1]) { const w = kit.box(g, i % 22 < 2 ? '#c8372d' : '#ffffff', 0.05, 0.2, len, s * 0.21, -0.06, 0); w.rotation.z = -s * 0.25 }
      if (i % 9 === 4) kit.disk(root, '#9aa6b2', 0.05, Math.max(0.1, v.y - up(v.x, v.z) + 0.1), v.x, up(v.x, v.z) - 0.15, v.z, 0.05, 6)
    }
    const start = run.getPointAt(0); kit.box(root, '#c8553d', 0.8, 0.55, 0.6, start.x - 0.6, start.y - 0.25, start.z); kit.box(root, '#ffffff', 0.92, 0.08, 0.72, start.x - 0.6, start.y + 0.3, start.z)
    const rink = kit.live(root), bob = kit.live(rink) // faces +z
    kit.ball(bob, '#ffcf24', 0.17, 0, 0.12, 0.12, 0.12, 0.42); kit.box(bob, '#ffcf24', 0.3, 0.12, 0.45, 0, 0.03, -0.15); for (const s of [-1, 1]) kit.box(bob, '#39424e', 0.02, 0.03, 0.75, s * 0.12, -0.01, 0)
    kit.rod(bob, '#39424e', [0, 0.1, -0.35], [0, 0.6, -0.35], 0.014); const cab = kit.sign(bob, 'TAXI', 0.17, 0, 0.66, -0.35, { bg: '#22242e', ink: '#ffd23c', font: '700 88px Arial, sans-serif' }); cab.rotation.y = Math.PI / 2; const cab2 = kit.sign(bob, 'TAXI', 0.17, 0, 0.66, -0.35, { bg: '#22242e', ink: '#ffd23c', font: '700 88px Arial, sans-serif' }); cab2.rotation.y = -Math.PI / 2
    const heads = [0.16, -0.05, -0.24].map((z, i) => { const g = kit.live(bob, 0, 0.24, z); kit.ball(g, ['#22242e', '#f0c09a', '#f0c09a'][i], 0.09, 0, 0.04, 0); if (i) for (const s of [-1, 1]) kit.ball(g, '#241d2b', 0.014, s * 0.035, 0.05, 0.08); return g })
    const riders = ['#c8372d', '#2b5f9e'].map((c, i) => kit.person(rink, 0, 0, 0, { coat: c, hair: ['#e0b04a', '#5a3a28'][i], size: 1.35 }))
    const hats = ['#6f9e5b', '#e9802c'].map((c) => { const g = kit.live(rink); kit.lathe(g, c, [[0.13, 0], [0.13, 0.04], [0.11, 0.12], [0, 0.17]]); kit.ball(g, '#ffffff', 0.04, 0, 0.19, 0); return g })
    const last = run.getPointAt(1), quay: P3[] = [[last.x + 0.55, 0, last.z + 0.45], [last.x + 0.95, 0, last.z + 0.42]].map(([x, , z]) => [x, up(x, z), z] as P3)
    { const d = run.getTangentAt(1), g = kit.group(root, last.x + d.x * 0.3, up(last.x, last.z) - 0.05, last.z + d.z * 0.3); g.rotation.y = Math.atan2(d.x, d.z); kit.ball(g, '#ffffff', 0.4, 0, 0.1, 0.12, 0.3, 0.26); for (const s of [-1, 1]) kit.rod(g, '#c8372d', [s * 0.3, 0, -0.25], [s * 0.3, 0.95, -0.25], 0.02); kit.box(g, '#c8372d', 0.64, 0.14, 0.03, 0, 0.82, -0.25) } // the finish, and a bank of snow to stop in
    const place2 = (o: T.Object3D, k: number) => { const v = run.getPointAt(k), d = run.getTangentAt(k); o.position.copy(v); o.rotation.order = 'YXZ'; o.rotation.set(-Math.asin(d.y), Math.atan2(d.x, d.z), -tilt(k)) }
    const eyes2 = kit.live(root)
    act('bobtrack', rink, {
      seconds: 10,
      cues: [[0.4, () => sound.tune('76:.4 76:.4', { bpm: 260, voice: 'brass', vol: 0.06 })], [1.5, () => sound.hiss({ from: 500, to: 2600, dur: 3.4, vol: 0.17 })], [2.2, () => sound.glide(700, 1200, { dur: 0.9, vol: 0.04 })], [3.3, () => sound.glide(800, 1400, { dur: 0.9, vol: 0.04 })], [4.9, () => { sound.hiss({ from: 1200, to: 300, dur: 0.6, vol: 0.2 }); puff(last.clone(), { n: 40, colors: ['#ffffff', '#cdeaf6'], up: 1.8, speed: 1.3 }) }], [5.9, () => sound.glide(420, 260, { dur: 0.5, vol: 0.06, type: 'triangle' })], [7.55, () => sound.note(76, { voice: 'wood', dur: 0.15 })], [7.95, () => sound.note(79, { voice: 'wood', dur: 0.15 })], [8.2, () => sound.tune('72:.5 76:.5 79:1', { bpm: 240, voice: 'wood' })]],
      play(t) {
        const k = 0.02 + 0.95 * part(t, 1.2, 4.9) ** 1.5
        place2(bob, t > 9.6 ? 0.02 : k); bob.updateMatrixWorld(); eyes2.position.lerpVectors(bob.position, tmp.set(-9, 1.4, 9), 0.4 - 0.4 * ramp(t, 4, 5.2)); if (t > 9.6) eyes2.position.copy(last)
        heads.forEach((g, i) => { g.visible = i === 0 || (t > 0.1 && t < 5.6); g.rotation.z = 0.5 * Math.sin(t * 6 + i) * hold(t, 1.6, 2, 4.6, 4.9) })
        // The passengers get out at the bottom. Their hats are still on the way.
        riders.forEach((p, i) => { const s = 5.5 + i * 0.3, out = part(t, s, s + 0.5), dizzy = hold(t, s + 0.4, s + 0.6, 7.6, 8.1); p.g.visible = t > s && t < 9.8; p.g.position.set(lerp(last.x, quay[i][0], out) + 0.12 * dizzy * Math.sin(t * 5 + i * 2), lerp(last.y, quay[i][1], out) + 0.5 * hop(t, s, s + 0.5), lerp(last.z, quay[i][2], out)); p.g.rotation.z = 0.25 * dizzy * Math.sin(t * 5 + i * 2); p.g.scale.setScalar(1.35 * (1 - ramp(t, 9.4, 9.75)) + 0.001); p.armL.rotation.z = -2.6 * hold(t, 8.1, 8.4, 9, 9.4); p.armR.rotation.z = 2.6 * hold(t, 8.1, 8.4, 9, 9.4) })
        hats.forEach((g, i) => { const a = 5.6 + i * 0.4, slip = part(t, a - 4.2, a + 1.4), land = part(t, a + 1.4, a + 1.95), v = run.getPointAt(Math.min(1, slip ** 1.4)); g.visible = t > a - 4.2 && t < 9.8; g.position.copy(v); g.position.y += 0.05; g.rotation.y = t * 9 * (land < 1 ? 1 : 0); if (land > 0) { g.position.lerp(tmp.set(quay[i][0], quay[i][1] + 0.62, quay[i][2]), land); g.position.y += 0.7 * 4 * land * (1 - land) } g.scale.setScalar(land >= 1 ? 1.02 * (1 - ramp(t, 9.4, 9.75)) + 0.001 : 1.5) })
      },
      walk: [[0, 12, 36, 1.3], [4, 12, 36, 1.3], [5.6, 20, 28], [10, 20, 28]], focus: 0.17 * NEAR, look: eyes2,
    })

    // ---------- Bjerkebæk, late at night ----------
    const UX = -5, UZ = 0.9, study = kit.live(root)
    const manor = kit.group(study, UX, 1, UZ); manor.rotation.y = 0.12
    kit.cut(manor, wood, [[-0.42, 0], [0.42, 0], [0.42, 0.85], [0, 1.3], [-0.42, 0.85]], 1.5).rotation.y = Math.PI / 2
    for (const s of [-1, 1]) { const r = kit.box(manor, '#ffffff', 1.66, 0.09, 0.72, 0, 1.03, s * 0.24); r.rotation.x = s * 0.82 }
    for (let i = 0; i < 5; i++) kit.box(manor, '#5d3823', 1.52, 0.02, 0.87, 0, 0.12 + i * 0.16, 0)
    kit.box(manor, '#9c5a48', 0.16, 0.45, 0.16, 0.42, 1.1, -0.1); kit.box(manor, dark, 0.2, 0.42, 0.05, -0.02, 0, 0.42)
    for (const x of [-0.5, 0.5]) { kit.box(manor, '#fff6df', 0.3, 0.32, 0.03, x, 0.36, 0.43); kit.box(manor, x < 0 ? kit.window : kit.windowOff, 0.25, 0.27, 0.05, x, 0.385, 0.43) }
    for (const x of [-0.95, -0.55, 0.45, 0.85]) kit.box(manor, '#f4f8fa', 0.32, 0.2, 0.12, x, -0.02, 0.95)
    kit.tree(study, UX + 1, UZ + 0.35, 1, 1, '#dfe9ef') // the birch
    const book = kit.live(study, UX + 0.25, ground(UX + 0.25, UZ + 1.75) + 0.05, UZ + 1.75), page = kit.glow('#fff0c0', '#fff8e4', 0.75); book.rotation.x = 0.12
    const covers = [-1, 1].map((s) => { const g = kit.live(book); kit.box(g, '#8f2f3a', 1.06, 0.05, 1.34, s * 0.53, -0.03, 0); kit.box(g, page, 0.98, 0.09, 1.24, s * 0.5, 0.01, 0); for (let i = 0; i < 6; i++) kit.box(g, '#8b7a63', 0.7 - 0.12 * dice(i, s), 0.012, 0.03, s * 0.5, 0.095, -0.45 + i * 0.17); return g })
    kit.halo(book, '#ffd98a', 3.4, 0, 0.6, 0, { strength: 0.55 })
    const kristin = kit.person(book, -0.45, 0.1, 0.1, { coat: '#b3203a', hair: '#e9c25a', size: 1.6 }); kit.cone(kristin.g, '#b3203a', 0.19, 0.34, 0, 0, 0); kit.ball(kristin.head, '#e9c25a', 0.07, 0, -0.03, -0.075, 0.17, 0.04); kit.ring(kristin.head, '#f7d23e', 0.09, 0.016, 0, 0.135, 0).rotation.x = Math.PI / 2
    const steed = kit.live(book), pony = kit.live(steed); kit.ball(pony, '#8a6448', 0.32, 0, 0.5, 0, 0.17, 0.15); const legs = [[-0.2, -1], [-0.2, 1], [0.2, -1], [0.2, 1]].map(([x, s]) => { const l = kit.live(pony, x, 0.42, s * 0.08); kit.rod(l, '#8a6448', [0, 0, 0], [0, -0.4, 0], 0.04); return l })
    kit.rod(pony, '#8a6448', [0.22, 0.58, 0], [0.4, 0.92, 0], 0.085); kit.ball(pony, '#8a6448', 0.16, 0.5, 0.93, 0, 0.08, 0.07); kit.rod(pony, '#f0e2c8', [-0.3, 0.55, 0], [-0.42, 0.2, 0], 0.045)
    const erlend = kit.person(pony, -0.02, 0.42, 0, { coat: '#2f5f8f', hair: '#2b2024', size: 1.35, turn: Math.PI / 2 }); erlend.legL.rotation.z = -0.5; erlend.legR.rotation.z = 0.5; kit.box(erlend.g, '#c8372d', 0.24, 0.3, 0.03, 0, 0.08, -0.1)
    const sigrid = kit.person(study, UX - 1.15, ground(UX - 1.15, UZ + 1.6), UZ + 1.6, { turn: 1.1, coat: '#4a5a4a', trousers: '#4a5a4a', hair: '#5a4030', size: 1.45 }); kit.cone(sigrid.g, '#4a5a4a', 0.15, 0.3, 0, 0, 0); kit.ball(sigrid.head, '#5a4030', 0.05, 0, 0.17, -0.05)
    const pen = kit.live(sigrid.armR, 0.03, -0.17, 0); kit.rod(pen, '#ffffff', [0, 0, 0], [0.02, -0.02, 0.2], 0.018)
    secret('undset', study, {
      seconds: 10, when: 'night', otherwise: 'The curtains are drawn. She sleeps late, and works when the children are in bed. Come back after dark.',
      cues: [[0.3, () => sound.tune('88:.2 90:.2 86:.2 88:.2 90:.2', { bpm: 260, voice: 'wood', vol: 0.05 })], [1.2, () => { sound.hiss({ from: 900, to: 2200, dur: 0.6, vol: 0.09 }); puff(book.position.clone().setY(1.4), { n: 30, colors: ['#ffe9a0', '#ffffff'], up: 1.8, speed: 1, gravity: 1 }) }], [2, () => sound.tune('62:1 69:1 67:.5 65:.5 64 62 69:2', { bpm: 150, voice: 'organ', vol: 0.09 })], ...[3, 3.5, 4].map((s): [number, () => void] => [s, () => sound.tune('60:.25 60:.25 55:.25', { bpm: 200, voice: 'wood', vol: 0.12 })]), [5.6, () => { sparks.burst(kristin.g.getWorldPosition(new T.Vector3()).add(new T.Vector3(0.2, 1, 0)), { n: 16, colors: ['#ff6d8a', '#ffb0c0'], up: 1, speed: 0.6, gravity: -0.3, life: 1.5 }); sound.tune('74:.5 77:.5 81:1', { bpm: 200, voice: 'glass' }) }], [8.5, () => { sound.note(40, { voice: 'wood', dur: 0.3, vol: 0.28 }); puff(book.position.clone().setY(1.2), { n: 18, colors: ['#ffffff'], up: 0.8, speed: 1.4 }) }]],
      play(t) {
        const open = hold(t, 0.8, 1.6, 8, 8.5), girl = hold(t, 1.7, 2.3, 7.3, 7.9), ride = ramp(t, 2.6, 4.7), man = hold(t, 2.5, 2.8, 7.4, 8)
        book.visible = t > 0.3 && t < 9.4; book.scale.setScalar(Math.max(0.01, pop(part(t, 0.3, 0.8)) * (1 - ramp(t, 9, 9.35))))
        covers.forEach((g, i) => { g.rotation.z = (i ? 1 : 0) * Math.PI * 0.97 * (1 - open); g.position.y = i ? 0.16 * (1 - open) : 0 })
        kristin.g.visible = girl > 0.02; kristin.g.scale.setScalar(Math.max(0.01, 1.6 * girl)); kristin.g.position.set(-0.45 + 0.1 * ride, 0.1, 0.1); kristin.g.rotation.y = 0.75 * hold(t, 3, 3.5, 7, 7.4) + TAU * ramp(t, 2, 2.8); kristin.armR.rotation.x = -1.6 * hold(t, 4.6, 5, 7, 7.4); kristin.armL.rotation.z = -1.1 * hold(t, 2, 2.3, 2.7, 3)
        steed.visible = man > 0.02; steed.scale.setScalar(Math.max(0.01, 1.1 * man)); const a = lerp(-0.6, 1.5, ride); steed.position.set(0.76 + 0.1 * Math.cos(a), 0.1, 0.1 - 0.6 * Math.cos(a) * (1 - ride)); steed.rotation.y = lerp(0.4, Math.PI + 0.45, ride); pony.rotation.z = -0.55 * hop(t, 4.7, 5.6) ; pony.position.y = 0.06 * Math.abs(Math.sin(t * 8)) * (1 - ride) + 0.12 * hop(t, 4.7, 5.6); legs.forEach((l, i) => (l.rotation.z = 0.5 * Math.sin(t * 11 + (i % 3 ? Math.PI : 0)) * hold(t, 2.6, 2.9, 4.4, 4.7)))
        erlend.armL.rotation.z = -2.4 * hold(t, 4.8, 5.1, 5.8, 6.2); erlend.armR.rotation.x = -1.4 * hold(t, 5.4, 5.8, 7, 7.4)
        // The author has seen enough.
        sigrid.g.visible = t > 0 && t < 9.7; sigrid.armR.rotation.x = -1.3 - 0.25 * Math.sin(t * 16) * hold(t, 0.1, 0.3, 6, 6.3); sigrid.armR.rotation.z = 0.9 * hold(t, 6.4, 6.8, 7.8, 8.2) * Math.sin(t * 9); sigrid.head.rotation.x = 0.25; sigrid.head.rotation.y = 0.3 * hold(t, 6.3, 6.6, 8, 8.4) * Math.sin(t * 9); sigrid.g.position.y = ground(UX - 1.15, UZ + 1.6) + 0.12 * hop(t, 8.45, 8.7)
      },
      focus: 0.17 * NEAR, walk: [[0, -8, 26], [10, -8, 26]], look: [UX + 0.05, 1.6, UZ + 1.6], photo: 5.8,
    })

    // ---------- a medal of stone ----------
    const QX = 9.5, QZ = -6, qy = ground(QX, QZ), quarry = kit.live(root), stone = '#9a8f8c'
    const half = [-1, 1].map((s) => { const g = kit.live(quarry, QX, qy - 0.05, QZ); const r = kit.mesh(g, new T.IcosahedronGeometry(0.62, 1), stone, s * 0.16, 0.42, 0); r.scale.set(0.72, 1, 0.95); kit.ball(g, '#ffffff', 0.3, s * 0.17, 0.98, 0, 0.09, 0.32); return g })
    kit.box(half[0], '#f2c230', 0.03, 0.34, 0.03, 0.13, 0.55, 0.58)
    const disc = kit.live(quarry), wheel = kit.live(disc); { const m = kit.disk(wheel, '#b8adaa', 0.46, 0.13, 0, 0, 0, 0.46, 26); m.rotation.x = Math.PI / 2; m.position.z = -0.065; kit.ring(wheel, '#f2c230', 0.46, 0.065); for (let i = 0; i < 9; i++) kit.ball(wheel, dice(i) > 0.5 ? '#857a78' : '#d8d0cc', 0.035, 0.28 * Math.cos(i * 2.4) * dice(i, 3), 0.28 * Math.sin(i * 2.4), 0.066, 0.03, 0.01); for (let i = 0; i < 3; i++) { const b = kit.box(wheel, '#f2c230', 0.44, 0.035, 0.02, 0, 0, 0.07); b.geometry = b.geometry.clone().translate(0, -0.5, 0); b.rotation.z = (i * Math.PI) / 3 } }
    const mason = kit.person(quarry, QX - 1.02, ground(QX - 1.02, QZ + 0.3), QZ + 0.3, { coat: '#4f7f98', trousers: '#5a4a3a', hat: '#c8372d', size: 1.45, turn: 1.8 }), hammer = kit.live(mason.armR, 0.03, -0.15, 0); kit.rod(hammer, '#c98f4e', [0, 0, -0.05], [0, 0, 0.3], 0.017); kit.box(hammer, '#4b5260', 0.07, 0.15, 0.08, 0, -0.075, 0.3)
    const VX = 8.7, VZ = -4.4, vy = ground(VX, VZ)
    ;[[0, 0.34, '#f2c230'], [-0.5, 0.22, '#c7d0d8'], [0.5, 0.15, '#c98a52']].forEach(([x, h, c]) => { kit.box(root, '#f7fafc', 0.48, h as number, 0.44, VX + (x as number), vy - 0.03, VZ); kit.box(root, c as string, 0.49, 0.045, 0.45, VX + (x as number), vy - 0.08 + (h as number), VZ) })
    const winners = [[0, 0.31, '#c8372d'], [-0.5, 0.19, '#2f7fb7'], [0.5, 0.12, '#6f9e5b']].map(([x, h, c]) => kit.person(quarry, VX + (x as number), vy + (h as number), VZ, { coat: c as string, hat: c as string, size: 1.3 }))
    const chip = () => { sound.note(83, { voice: 'glass', dur: 0.15, vol: 0.15 }); puff([QX - 0.35, qy + 0.6, QZ + 0.5], { n: 8, colors: ['#ffe08a', '#b8adaa'], up: 1, speed: 1 }) }
    secret('medal', quarry, {
      seconds: 8.6,
      cues: [[0.5, chip], [1.1, chip], [1.8, () => { chip(); sound.note(40, { voice: 'wood', dur: 0.5, vol: 0.25 }); puff([QX, qy + 0.5, QZ], { n: 34, colors: ['#ffffff', '#9a8f8c', '#ffe08a'], up: 2, speed: 1.4 }) }], [2.6, () => sound.hiss({ from: 300, to: 180, dur: 1.4, vol: 0.18 })], [4.6, () => sound.tune('67:.5 72:.5 76:.5 79:1', { bpm: 240, voice: 'brass', vol: 0.09 })], [5.4, () => { sound.note(38, { voice: 'wood', dur: 0.5, vol: 0.28 }); puff([VX, vy + 0.2, VZ + 0.6], { n: 34, colors: ['#ffffff'], up: 1.6, speed: 1.5 }) }], [6.1, () => sound.tune('72:.25 74:.25 76:.25 74:.25', { bpm: 200, voice: 'wood' })]],
      play(t) {
        const split = hold(t, 1.8, 2.3, 7.8, 8.3), swing = t < 2 ? [0.5, 1.1, 1.8].reduce((s, a) => s + hop(t, a - 0.42, a + 0.05), 0) : 0
        mason.armR.rotation.x = -1 - 1.5 * swing; mason.armL.rotation.z = -2.5 * hold(t, 4.6, 4.9, 5.4, 5.8); mason.g.rotation.y = 1.8 - 1.2 * hold(t, 2.4, 2.8, 7.4, 8); mason.g.position.x = QX - 1.02 - 0.25 * split
        half.forEach((g, i) => { const s = i ? 1 : -1; g.position.x = QX + s * 0.38 * split; g.rotation.z = -s * 0.5 * split })
        const roll = part(t, 2.2, 4) ** 1.4, up2 = part(t, 4, 4.7), fall = ramp(t, 4.95, 5.4), done = t > 8
        disc.visible = t > 1.8 && !done; // It rolls out between the halves and round the podium.
        const x = lerp(lerp(QX, QX + 0.85, roll), lerp(QX + 0.85, VX + 0.2, roll), roll), z = lerp(lerp(QZ, VZ + 0.2, roll), lerp(VZ + 0.2, VZ + 0.75, roll), roll), dx = lerp(0.85, VX + 0.2 - QX - 0.85, roll), dz = lerp(VZ + 0.2 - QZ, 0.55, roll); disc.rotation.y = Math.atan2(dz, -dx) * (1 - up2); wheel.rotation.z = roll * 6.5 * (1 - up2)
        disc.position.set(lerp(x, VX, up2), Math.max(ground(x, z), 0) + 0.5 + 0.06 * Math.abs(Math.sin(t * 7)) * (up2 ? 0 : 1) + (vy + 0.62 - ground(x, z) - 0.5) * up2 + 0.9 * hop(t, 4, 4.7) - 0.4 * fall, lerp(z, VZ + 0.24, up2) + 0.22 * fall); disc.rotation.x = -1.35 * fall
        disc.scale.setScalar(lerp(1, 0.56, up2) * (1 - ramp(t, 7.7, 8)) + 0.001)
        // Gold is heavier than it looks.
        const w = winners[0], up3 = done ? 0 : fall * (1 - ramp(t, 7.6, 8)); w.g.position.set(VX, vy + 0.31 - 0.26 * up3, VZ + 0.3 * up3); w.g.rotation.x = 1.4 * up3; w.legL.rotation.x = 0.8 * Math.sin(t * 14) * hold(t, 5.5, 5.7, 7.2, 7.5); w.legR.rotation.x = -w.legL.rotation.x; w.armL.rotation.z = -2.5 * hold(t, 4, 4.3, 7.4, 7.9); w.armR.rotation.z = -w.armL.rotation.z
        for (const [i, s] of [[1, 1], [2, -1]]) { const p = winners[i]; p.g.rotation.y = s * 0.7 * hold(t, 5.3, 5.6, 7.4, 7.9); p.head.rotation.x = 0.4 * hold(t, 5.4, 5.7, 7.4, 7.9); p.armL.rotation.x = p.armR.rotation.x = -1.2 * hold(t, 5.9, 6.1, 7.2, 7.5) - 0.25 * Math.sin(t * 16) * hold(t, 5.9, 6.1, 7.2, 7.5) }
      },
      focus: 0.17 * NEAR, look: [9, 2.1, -4.9], photo: 5.6,
    })

    // ---------- Hamar: the Viking Ship ----------
    const hall = kit.live(root, 40.6, 0.32, -8.4); hall.rotation.y = 0.12; hall.scale.setScalar(0.95)
    const L = 1.95, W = 0.92
    kit.disk(hall, '#e9f2f7', 1, 0.05).scale.set(1.8, 1, 0.8); { const o = kit.ring(hall, '#bfe0ee', 1, 0.13, 0, 0.045, 0); o.rotation.x = Math.PI / 2; o.scale.set(1.35, 0.52, 0.1) }
    const lid = kit.live(hall), pos: number[] = [], col: number[] = [], tone = new T.Color()
    const wide = (u: number) => W * (1 - Math.abs(u) ** 2.6 * 0.93), high = (u: number) => 1.02 - 0.32 * u * u, shell = (u: number, v: number): P3 => { const s = v * 2 - 1, a = Math.abs(s); return [u * L, 0.22 + high(u) * (1 - a ** 1.75), Math.sign(s) * a * wide(u)] }
    for (let i = 0; i < 28; i++) for (let j = 0; j < 14; j++) {
      const q = [shell(i / 14 - 1, j / 14), shell((i + 1) / 14 - 1, j / 14), shell(i / 14 - 1, (j + 1) / 14), shell((i + 1) / 14 - 1, (j + 1) / 14)]
      tone.set(j % 2 ? '#9fb2c0' : '#cfdbe3')
      for (const k of [0, 1, 2, 1, 3, 2, 0, 2, 1, 1, 2, 3]) { pos.push(...q[k]); col.push(tone.r, tone.g, tone.b) }
    }
    kit.mesh(lid, kit.colored(pos, col), '#ffffff')
    for (let i = 0; i < 18; i++) { const u = (i + 0.5) / 9 - 1, u2 = 1 / 18, w = wide(u) - 0.03; for (const s of [-1, 1]) { const len = Math.hypot(2 * u2 * L, wide(u + u2) - wide(u - u2)) + 0.02, b = kit.box(lid, i % 3 ? kit.window : wood, len, 0.24, 0.05, u * L, 0, s * w); b.rotation.y = -s * Math.atan2(wide(u + u2) - wide(u - u2), 2 * u2 * L) } }
    kit.tube(lid, wood, [[-2.2, 1.12, 0], [-1.95, 0.95, 0], [-1, 1.19, 0], [0, 1.27, 0], [1, 1.19, 0], [1.95, 0.95, 0], [2.2, 1.12, 0]], 0.06)
    const skaters = ['#c8372d', '#e9802c'].map((c, i) => kit.person(hall, 0, 0.06, 0, { coat: c, trousers: i ? '#e9802c' : '#1d3a72', hair: c, size: 1.25 }))
    const gifts = ['#f2c230', '#6f9e5b', '#5aa9d6', '#ff8fa8'].map((c) => { const g = kit.live(hall); kit.box(g, c, 0.2, 0.17, 0.2); kit.box(g, '#ffffff', 0.21, 0.175, 0.05); kit.box(g, '#ffffff', 0.05, 0.175, 0.21); return g })
    act('vikingship', hall, {
      seconds: 10,
      cues: [[0.3, () => sound.glide(90, 180, { dur: 1.1, type: 'sawtooth', vol: 0.07 })], ...[1.4, 2, 2.6, 3.2, 3.8, 4.4].map((s): [number, () => void] => [s, () => sound.hiss({ from: 3200, to: 1800, dur: 0.4, vol: 0.08 })]), [5.1, () => { cheer(); sound.tune('67:.5 67:.5 72:1.5', { bpm: 230, voice: 'brass', vol: 0.09 }); sparks.burst(hall.localToWorld(new T.Vector3(0.3, 0.7, 0.5)), { colors: ['#f2c230', '#fff6dd'] }) }], ...[6.2, 6.6, 7, 7.4].map((s, i): [number, () => void] => [s, () => sound.note(72 + i * 3, { voice: 'glass', dur: 0.4 })])],
      play(t) {
        const off = hold(t, 0.2, 1.2, 8.8, 9.8); lid.position.set(0, 1.75 * off, -0.35 * off); lid.rotation.x = -0.4 * off
        skaters.forEach((p, i) => {
          const lap = i ? 2.05 * part(t, 1.1, 5.3) : 2.25 * part(t, 1.1, 5) ** 1.05, a = -TAU * lap + 0.6, rx = i ? 1 : 1.4, rz = i ? 0.24 : 0.64, x = Math.cos(a) * rx, z = -Math.sin(a) * rz, moving = t > 1.1 && t < 5.1
          p.g.visible = off > 0.3; p.g.position.set(x, 0.06, z); p.g.rotation.set(0, Math.atan2(Math.sin(a) * rx, Math.cos(a) * rz), 0); p.g.rotateX(moving ? 0.55 : 0)
          const s = Math.sin(t * 7 + i); p.legL.rotation.x = moving ? 0.7 * s : 0; p.legR.rotation.x = -p.legL.rotation.x; p.armL.rotation.set(moving ? 0.9 : 0, 0, i ? 0 : -2.6 * hold(t, 5, 5.3, 8.4, 8.8)); p.armR.rotation.set(moving ? 0.9 : 0, 0, i ? 0 : 2.6 * hold(t, 5, 5.3, 8.4, 8.8))
          if (!moving && t > 5) { const k = ramp(t, 5.1, 5.6); p.g.position.lerp(tmp.set(i ? -0.75 : 0.2, 0.06, 0.35), k); p.g.rotation.y = lerp(p.g.rotation.y, -0.2, k) }
        })
        // The prize goes straight out of the door again, to children in Sarajevo.
        gifts.forEach((g, i) => { const k = part(t, 6.1 + i * 0.4, 8 + i * 0.35); g.visible = k > 0 && k < 1; g.position.set(0.2 - 3.6 * k, 0.8 + 2.2 * Math.sin(k * Math.PI * 0.7), 0.35 + 2.6 * k); g.rotation.set(k * 2, k * 4, 0); g.scale.setScalar(1.35 * ramp(k, 0, 0.12) * (1 - ramp(k, 0.85, 1)) + 0.001) })
      },
      focus: 0.22 * NEAR, look: [0, 1.05, 0.1],
    })

    // ---------- Hamar: the ruin in its glass tent ----------
    const nave = kit.live(root, 33.6, 0.3, -6.5), chalk = '#d2c09c'; nave.rotation.y = 0.12
    kit.box(nave, '#d6dde0', 2.1, 0.03, 1.2)
    for (let i = 0; i < 4; i++) { const x = -0.66 + i * 0.44; kit.disk(nave, chalk, 0.065, 0.42, x, 0.03, 0, 0.055, 10); if (i < 3) { const a = kit.mesh(nave, new T.TorusGeometry(0.22, 0.05, 6, 14, Math.PI), chalk, x + 0.22, 0.45, 0); a.scale.z = 1.6 } }
    kit.box(nave, chalk, 0.12, 0.3, 0.12, -0.85, 0.03, 0.02); for (const [x, h] of [[-0.8, 0.14], [-0.3, 0.09], [0.35, 0.12], [0.8, 0.1]]) kit.box(nave, chalk, 0.28, h, 0.09, x, 0.03, -0.36)
    const tent = kit.live(nave), pane = kit.glass('#6fbfe0', 0.34); { const m = kit.cut(tent, pane, [[-0.62, 0], [0.62, 0], [0.12, 1.12], [0, 1.16], [-0.12, 1.12]], 2); m.rotation.y = Math.PI / 2; for (let i = 0; i < 7; i++) { const x = -1 + i / 3; for (const s of [-1, 1]) kit.rod(tent, '#3f6f88', [x, 0, s * 0.62], [x, 1.16, 0], 0.013) } for (const [y, z] of [[1.16, 0], [0.58, 0.31], [0.58, -0.31]]) kit.rod(tent, '#3f6f88', [-1, y, z], [1, y, z], 0.013) }
    kit.halo(tent, '#bfe9ff', 2.2, 0, 0.5, 0.3, { strength: 0.35 })
    // What it was, in pieces that grow up out of the stones.
    const old = ([[0, 1.5, 0.5, 0.72, 0], [-0.62, 0.42, 1.3, 0.42, 0], [0.62, 0.42, 1.3, 0.42, 0], [0, 0.5, 1.05, 0.5, 0]] as const).map(([x, w, h, d], i) => { const g = kit.live(nave, x, 0.03, 0); kit.box(g, chalk, w, h, d); if (i) { kit.cone(g, '#8d6a56', w * 0.78, i === 3 ? 0.65 : 0.5, 0, h, 0, 4).rotation.y = Math.PI / 4; kit.box(g, '#6a6470', 0.09, 0.2, d + 0.02, 0, h * 0.68, 0) } else { kit.cut(g, '#8d6a56', [[-0.4, 0], [0.4, 0], [0, 0.34]], w + 0.05, 0, h, 0).rotation.y = Math.PI / 2; for (const u of [-0.32, 0, 0.32]) kit.box(g, '#6a6470', 0.08, 0.22, d + 0.02, u, 0.18, 0) } return g })
    const monks = kit.live(nave); for (let i = 0; i < 5; i++) { const g = kit.group(monks, -0.4 * i, 0, 0); kit.cone(g, i ? '#5a4636' : '#f4f1e6', 0.17, 0.52, 0, 0, 0, 10); kit.ball(g, '#f0c09a', 0.1, 0, 0.56, 0); kit.ball(g, i ? '#5a4636' : '#e2b04a', 0.11, -0.025, 0.6, 0, 0.1); if (!i) kit.rod(g, '#e2b04a', [0.2, 0, 0.05], [0.2, 0.85, 0.05], 0.018); else kit.ball(g, kit.lit('#ffdc7a'), 0.035, 0.17, 0.36, 0, 0.055) }
    act('hamardom', nave, {
      seconds: 10,
      cues: [[0.4, () => sound.tune('91:.5 88:.5 84:.5', { bpm: 200, voice: 'glass', vol: 0.07 })], ...[1.2, 1.7, 2.2, 2.7].map((s, i): [number, () => void] => [s, () => { sound.glide(80 + i * 20, 160 + i * 30, { dur: 0.6, type: 'triangle', vol: 0.12 }); sparks.burst(nave.localToWorld(new T.Vector3([0, -0.6, 0.6, 0][i], 0.1, 0.5)), { n: 12, colors: ['#ffffff', chalk], up: 0.9, speed: 0.8 }) }]), [3.4, () => sound.tune('60:2 60:1 62:2 64:2 62:1 60:3', { bpm: 170, voice: 'organ', vol: 0.12 })], [7, () => sound.hiss({ from: 400, to: 200, dur: 1.2, vol: 0.12 })], [8.6, () => sound.tune('84:.5 88:.5 91:1', { bpm: 200, voice: 'glass', vol: 0.08 })]],
      play(t) {
        const bare = hold(t, 0.3, 1, 8.3, 9.2); tent.position.y = 2.6 * bare; tent.visible = bare < 0.97
        old.forEach((g, i) => { const k = pop(part(t, 1.1 + i * 0.5, 1.8 + i * 0.5)) * (1 - ramp(t, 6.8 + (3 - i) * 0.25, 7.5 + (3 - i) * 0.25)); g.visible = k > 0.01; g.scale.set(1, Math.max(0.01, k), 1) })
        monks.visible = t > 3.2 && t < 7; monks.rotation.y = Math.PI; monks.position.set(lerp(0.9, -0.9, part(t, 3.2, 7)), 0.04 + 0.03 * Math.abs(Math.sin(t * 6)), 0.78); monks.scale.setScalar(Math.max(0.01, hold(t, 3.2, 3.6, 6.5, 7)))
      },
      focus: 0.17 * NEAR, look: [0.1, 0.75, 0.1],
    })
    // A few homes and trees in Hamar.
    for (const [c, x, z, a] of [['#c8473a', 32.2, -8.9, 0.1], ['#e4b04a', 33.3, -9.6, -0.1], ['#7c9cb8', 34.6, -9.7, 0], ['#f4ead4', 37.6, -9.5, 0.1], ['#4f8d86', 32.4, -12.8, 0.1], ['#dd8a5c', 33.6, -13.3, 0], ['#e9d9b0', 34.8, -12.9, -0.1], ['#c8473a', 36, -13.4, 0.1], ['#7c9cb8', 37.2, -12.8, -0.1], ['#e4b04a', 34.3, -14.6, 0], ['#f4ead4', 35.6, -14.9, 0.1], ['#dd8a5c', 22.9, -9.4, 0.2], ['#4f8d86', 25.7, -11.7, -0.2], ['#e4b04a', 24.3, -11.6, 0]] as const) kit.house(root, c, x, z, { roof: '#eaf1f8', w: 0.6, d: 0.66, h: 0.5, y: ground(x, z) - 0.03, turn: a })
    for (const [x, z, h] of [[31.4, -9.7, 0.9], [38.4, -12.9, 1]]) snowy(root, x, z, h, ground(x, z) - 0.03)
    // ---------- Mjøstårnet, all of wood, or nearly ----------
    const EX = 24.6, EZ = -7.3, ey = ground(EX, EZ), tower = kit.live(root, EX, ey, EZ), timber = '#b98350', SEG = 0.56
    tower.rotation.y = 0.12
    kit.box(root, timber, 0.7, 0.24, 0.5, EX - 0.62, ey - 0.04, EZ + 0.1); kit.box(root, '#ffffff', 0.74, 0.05, 0.54, EX - 0.62, ey + 0.2, EZ + 0.1); kit.box(root, kit.window, 0.56, 0.1, 0.51, EX - 0.62, ey + 0.06, EZ + 0.1)
    const floors = [0, 1, 2, 3, 4].map((i) => {
      const g = kit.live(tower)
      kit.box(g, i % 2 ? timber : '#c08b57', 0.74, SEG, 0.46)
      for (let f = 0; f < 4; f++) { kit.box(g, kit.window, 0.62, 0.065, 0.475, 0, 0.045 + f * 0.137, 0); kit.box(g, kit.window, 0.755, 0.065, 0.32, 0, 0.045 + f * 0.137, 0) }
      for (const x of [-0.16, 0.14]) kit.box(g, timber, 0.05, SEG, 0.48, x, 0, 0)
      if (i === 4) { for (const x of [-0.33, 0.33]) for (const z of [-0.19, 0.19]) kit.box(g, timber, 0.05, 0.3, 0.05, x, SEG, z); for (const z of [-0.19, 0.19]) kit.box(g, timber, 0.74, 0.05, 0.05, 0, SEG + 0.28, z); kit.box(g, '#8a5f3a', 0.4, 0.14, 0.26, 0, SEG, 0) }
      return g
    })
    const slabs = [0, 1].map(() => { const g = kit.live(tower); kit.box(g, '#aab0b6', 0.84, 0.09, 0.56); return g })
    const gazer = kit.person(tower, 0.75, 0.02, 0.62, { coat: '#2b5f9e', hat: '#c8372d', size: 1.15, turn: -2.3 })
    const boardOf = (text: string) => { const g = kit.live(tower, 0, 3.75, 0.2), s = kit.sign(g, text, 0.42); s.rotation.x = -0.3; return g }, ranks = [boardOf('2019: No. 1'), boardOf('2022: No. 2')]
    const show2 = (g: T.Object3D, k: number) => { g.visible = k > 0.01; g.scale.setScalar(Math.max(0.01, k)) }
    act('mjostarnet', tower, {
      seconds: 11,
      cues: [[0.3, () => sound.glide(500, 160, { dur: 0.5, vol: 0.06 })], ...[0, 1, 2, 3, 4].map((i): [number, () => void] => [1.35 + i * 0.5, () => { sound.note(48 + i * 3, { voice: 'wood', dur: 0.3, vol: 0.22 }); sparks.burst(tower.localToWorld(new T.Vector3(0, i * SEG, 0.3)), { n: 8, colors: ['#d9a86a', '#ffffff'], up: 0.6, speed: 0.8, size: 0.05 }) }]), [4, () => sound.hiss({ from: 350, to: 800, dur: 2.6, vol: 0.18 })], [5, () => sound.glide(160, 120, { dur: 0.6, type: 'sawtooth', vol: 0.04 })], [6.5, () => { sound.note(34, { voice: 'wood', dur: 0.5, vol: 0.28 }) }], [6.9, () => { sound.note(32, { voice: 'wood', dur: 0.5, vol: 0.28 }) }], [7.6, () => sound.tune('67:.5 72:.5 76:1', { bpm: 220, voice: 'brass', vol: 0.09 })], [9.2, () => sound.tune('67:.5 66:.5 65:1', { bpm: 200, voice: 'brass', vol: 0.07 })]],
      play(t) {
        // It comes down and goes up again in five lifts. Then the wind gets hold of it, until something heavy is put on top.
        const bend = (0.05 * Math.sin(t * 3.1) + 0.02 * Math.sin(t * 5.3)) * (hold(t, 4, 4.8, 6.5, 7.1) + 0.1 * hold(t, 7, 7.4, 8.4, 8.8))
        let x = 0, y = 0
        floors.forEach((g, i) => { const on = part(t, 0.95 + i * 0.5, 1.4 + i * 0.5), gone = t > 0.2 && on === 0 ? ramp(t, 0.2 + (4 - i) * 0.08, 0.5 + (4 - i) * 0.08) : 0, a = bend * (i + 1) * 0.55; g.visible = gone < 0.98; g.scale.setScalar(1 - 0.97 * gone); g.position.set(x, y + (t > 0.9 ? 1.6 * (1 - on) ** 2 : 0), 0); g.rotation.z = -a; x += SEG * Math.sin(a); y += SEG * Math.cos(a) })
        slabs.forEach((g, i) => { const fall = part(t, 6.1 + i * 0.4, 6.5 + i * 0.4), at = floors[3 + i]; g.visible = t > 6.1 + i * 0.4 && t < 10.4; g.position.set(at.position.x, at.position.y + 0.24 + 2.4 * (1 - fall) ** 2, 0); g.rotation.z = at.rotation.z; g.scale.setScalar(1 - ramp(t, 9.9, 10.3) * 0.98) })
        gazer.head.rotation.x = -0.6 * hold(t, 0.9, 1.4, 10, 10.6); gazer.armR.rotation.x = -2.8 * hold(t, 4, 4.4, 6.8, 7.2); gazer.g.rotation.x = -0.18 * hold(t, 4, 4.6, 6.4, 6.9); gazer.armL.rotation.z = -2.4 * hold(t, 7.5, 7.8, 8.9, 9.2)
        show2(ranks[0], pop(part(t, 7.5, 7.9)) * (1 - ramp(t, 8.8, 9))); show2(ranks[1], pop(part(t, 9.1, 9.5)) * (1 - ramp(t, 10.4, 10.8)))
      },
      focus: 0.235 * NEAR, look: [0, 2.4, 0.2], photo: 5.2,
    })

    // ---------- Gjøvik: the hall inside the mountain ----------
    const JX = 31.2, JZ = 15.8, jy = ground(JX, JZ) + 0.02, cave = kit.live(root, JX, jy, JZ)
    const arch = (p: T.Object3D, c: Parameters<Kit['cut']>[1], w: number, h: number, d: number, z: number) => kit.cut(p, c, Array.from({ length: 13 }, (_, i): [number, number] => { const a = (i / 12) * Math.PI; return [w * Math.cos(a), h * (0.35 + 0.65 * Math.sin(a)) * (i % 12 ? 1 : 0)] }), d, 0, 0, z)
    const gate = kit.live(cave) // sinks with that side of the mountain
    arch(gate, '#c3cbd2', 0.78, 0.98, 0.7, 0).position.set(0, -0.05, -0.2)
    arch(gate, '#22262f', 0.6, 0.8, 0.02, 0.17); arch(gate, kit.glow('#8fd4ff', '#2f4a60'), 0.4, 0.56, 0.02, 0.185)
    kit.sign(gate, 'FJELLHALLEN', 0.2, 0, 1.1, 0.12, { bg: '#22376b', ink: '#ffffff', font: '700 84px Arial, sans-serif' })
    const tip = kit.live(cave, 1.32, 0, 0.5); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.62 * Math.sqrt(i / 26); kit.ball(tip, i % 3 ? '#8f959c' : '#767c84', 0.13 + 0.05 * dice(i), r * Math.cos(a), 0.62 - r * 0.9, r * Math.sin(a) * 0.8, 0.12) } kit.cone(tip, '#858b93', 0.68, 0.7, 0, 0, 0, 9)
    const lorry = (c: string) => { const g = kit.car(cave, c); g.scale.setScalar(1.05); kit.box(g, '#5b6470', 0.32, 0.17, 0.24, -0.12, 0.15, 0); for (let i = 0; i < 4; i++) kit.ball(g, '#8f959c', 0.07, -0.22 + i * 0.065, 0.34, 0.05 * (i % 2 ? 1 : -1)); return g }
    const lorries = ['#e9802c', '#e9b23b', '#c8372d', '#e9802c', '#e9b23b'].map(lorry), haul = new T.CatmullRomCurve3([[0, -0.1], [0, 0.5], [-0.35, 0.95], [-1, 1.2], [-1.75, 1.45]].map(([x, z]) => new T.Vector3(x, 0, z)))
    const count = kit.live(cave, 0, 1.75, 0.2); kit.sign(count, '29,000 lorries', 0.32).rotation.x = -0.3
    // Inside. Seen from the lake: x runs along the rink, +z comes towards you, and the mountain is cut at z = 0.
    const inside = kit.live(root, CUTX, 0, CUTZ); inside.rotation.y = -Math.PI / 2
    const bright = (c: string) => kit.glow(c, c, 0.55) // the lamps are on, whatever the hour
    const over = (x: number, z: number) => berg(CUTX - z, CUTZ + x), HALF = 1.32, H = 0.96, F = 0.6, DEEP = -1.2
    const vault = (x: number, z: number) => { const k = 1 - 0.12 * (z / DEEP); return F + Math.max(0, Math.min(H * k * Math.sqrt(Math.max(0, 1 - (x / HALF) ** 2)), over(x, z) - 0.07 - F)) }
    const arc = (z: number, w = HALF) => Array.from({ length: 25 }, (_, i): [number, number] => { const x = -w * Math.cos((i / 24) * Math.PI); return [x, vault(x, z)] })
    {
      const crest = Array.from({ length: 41 }, (_, i): [number, number] => { const x = -1.9 + i * 0.095; return [x, Math.max(0.02, over(x, 0) - 0.01)] })
      kit.cut(inside, '#8d8784', [[-1.9, 0], ...crest, [1.9, 0], [HALF, 0], ...arc(0).reverse(), [-HALF, 0]], 0.05)
      kit.tube(inside, '#f4f8fb', crest.filter((_, i) => i % 2 === 0).map(([x, y]): P3 => [x, y, 0.03]), 0.035)
      kit.tube(inside, '#5f5a5a', arc(0).map(([x, y]): P3 => [x, y, 0.03]), 0.03)
      for (const [x, y, l, a] of [[-1.25, 0.62, 0.3, 0.5], [1.2, 0.66, 0.34, -0.45], [-0.35, 1.62, 0.5, 0.2], [0.45, 1.72, 0.36, -0.3], [0.1, 1.95, 0.3, 0.1], [-0.75, 1.3, 0.3, 0.6], [0.85, 1.28, 0.32, -0.5]]) if (y < over(x, 0) - 0.12) kit.box(inside, '#747070', l, 0.03, 0.02, x, y, 0.025).rotation.z = a
      const pos: number[] = [], col: number[] = [], tone = new T.Color(), zs = [0, -0.3, -0.6, -0.9, DEEP], arcs = zs.map((q) => arc(q).map(([x, y], i): P3 => [x, y - 0.05 * dice(i, q * 9) * (q ? 1 : 0), q]))
      for (let j = 0; j < 4; j++) for (let i = 0; i < 24; i++) { tone.set('#8a8583').multiplyScalar(0.8 + 0.3 * dice(i, j)); const [a, b, c, d] = [arcs[j][i], arcs[j][i + 1], arcs[j + 1][i], arcs[j + 1][i + 1]]; for (const v of [a, c, b, b, c, d, a, b, c, b, d, c]) { pos.push(...v); col.push(tone.r, tone.g, tone.b) } }
      kit.mesh(inside, kit.colored(pos, col), '#ffffff')
      kit.cut(inside, bright('#6d6867'), [...arc(DEEP), [HALF, 0], [-HALF, 0]], 0.03, 0, 0, DEEP)
      // The rink, with its near side left open, and the stand behind it.
      kit.box(inside, '#8d8784', 2.5, F, 1.5, 0, 0, -0.45); kit.box(inside, kit.lit('#e9f4fb'), 2.2, 0.02, 0.86, 0, F, -0.15)
      kit.box(inside, kit.lit('#d2404a'), 0.025, 0.005, 0.84, 0, F + 0.02, -0.15); for (const s of [-1, 1]) { kit.box(inside, kit.lit('#3f74c4'), 0.025, 0.005, 0.84, s * 0.42, F + 0.02, -0.15); kit.box(inside, kit.lit('#d2404a'), 0.012, 0.005, 0.84, s * 0.94, F + 0.02, -0.15) }
      const spot = kit.ring(inside, kit.lit('#3f74c4'), 0.13, 0.008, 0, F + 0.018, -0.15); spot.rotation.x = Math.PI / 2
      kit.box(inside, '#ffffff', 2.26, 0.13, 0.03, 0, F, -0.6); for (const s of [-1, 1]) kit.box(inside, '#ffffff', 0.03, 0.13, 0.86, s * 1.12, F, -0.17); ['#c8372d', '#f2c230', '#22376b', '#3f7f5a', '#c8372d', '#f2c230'].forEach((c, i) => kit.box(inside, c, 0.27, 0.07, 0.01, -0.875 + i * 0.35, F + 0.03, -0.582))
      for (const s of [-1, 1]) { for (const u of [-0.11, 0.11]) kit.rod(inside, '#e0352b', [s * 0.94, F, -0.15 + u], [s * 0.94, F + 0.15, -0.15 + u], 0.011); kit.rod(inside, '#e0352b', [s * 0.94, F + 0.15, -0.26], [s * 0.94, F + 0.15, -0.04], 0.011); kit.box(inside, '#cfdbe3', 0.012, 0.13, 0.21, s * 1.02, F, -0.15) }
      for (let i = 0; i < 5; i++) kit.box(inside, bright(i % 2 ? '#5c6880' : '#525d75'), 2.3 - i * 0.2, 0.1 + i * 0.085, 0.11, 0, F, -0.68 - i * 0.105)
      for (const x of [-0.72, -0.24, 0.24, 0.72]) { const y = vault(x, -0.35) - 0.07; kit.box(inside, kit.lit('#fff6d8'), 0.2, 0.03, 0.09, x, y, -0.35); kit.halo(inside, '#fff0c4', 0.55, x, y, -0.3, { always: true, strength: 0.5 }) }
    }
    const crowd = Array.from({ length: 5 }, () => kit.live(inside))
    for (let i = 0; i < 5; i++) for (let n = Math.round((2.1 - i * 0.2) / 0.105), j = 0; j < n; j++) {
      const x = (j - (n - 1) / 2) * 0.105 + 0.02 * (dice(i, j) - 0.5), y = F + 0.1 + i * 0.085, z = -0.67 - i * 0.105, g = crowd[Math.floor(dice(j, i + 3) * 5)], c = ['#c8372d', '#c8372d', '#2b5f9e', '#f2c230', '#f4f1ea', '#6f9e5b', '#e9802c'][Math.floor(dice(i + 5, j) * 7)]
      if (y + 0.16 > vault(x, z)) continue
      kit.cone(g, bright(c), 0.045, 0.12, x, y, z, 6); kit.mesh(g, new T.IcosahedronGeometry(0.032, 1), bright('#f0c09a'), x, y + 0.115, z); kit.mesh(g, new T.IcosahedronGeometry(0.034, 1), bright(dice(j, i) > 0.5 ? '#c8372d' : '#22376b'), x, y + 0.13, z - 0.008)
    }
    const board = ['0 – 0', '1 – 0'].map((v) => { const g = kit.live(inside, 0, F + 0.66, -0.55); kit.box(g, '#22242e', 0.42, 0.2, 0.05, 0, -0.1, -0.03); const m = kit.sign(g, v, 0.17, 0, 0, 0, { bg: '#22242e', ink: '#ffd23c', font: '700 88px Arial, sans-serif' }).material as T.MeshStandardMaterial; m.emissive = new T.Color('#ffffff'); m.emissiveMap = m.map; m.emissiveIntensity = 0.6; return g }), alarm = kit.live(inside, 1.14, F + 0.2, -0.15); kit.ball(alarm, kit.lit('#ff3b2e'), 0.045); kit.halo(alarm, '#ff5a3c', 0.6, 0, 0, 0, { always: true, strength: 0.8 })
    // Three against three. Where each of them is: [second, x, z].
    const PLAYS: [number, number, number][][] = [
      [[6, -0.6, 0], [7.4, -0.15, 0.1], [8.8, 0.35, 0.12], [9.6, 0.6, 0.12], [10.3, 0.45, -0.02]],
      [[6, -0.45, -0.4], [7.5, 0.1, -0.42], [8.6, 0.5, -0.38], [9.5, 0.62, -0.32], [10.3, 0.33, -0.2]],
      [[6, -0.94, -0.15], [9.7, -0.9, -0.1], [10.6, -0.85, -0.15]],
      [[6, 0, -0.15], [7.4, 0.15, 0], [8.7, 0.6, -0.02], [9.5, 0.72, -0.02], [10.4, 0.7, 0.1]],
      [[6, 0.3, -0.35], [7.6, 0.35, -0.3], [8.8, 0.66, -0.2], [10.4, 0.72, -0.4]],
      [[6, 0.88, -0.15], [8.9, 0.88, -0.05], [9.35, 0.88, -0.2], [10, 0.88, -0.06]],
    ], PUCK: [number, number, number][] = [[6, -0.53, 0.06], [7.4, -0.06, 0.16], [7.75, 0.18, -0.36], [8.6, 0.57, -0.32], [8.95, 0.43, 0.18], [9.15, 0.5, 0.2], [9.4, 1, -0.08]]
    const along = (keys: [number, number, number][], t: number): P2 => { let i = 1; while (i < keys.length - 1 && t > keys[i][0]) i++; const [a, x, z] = keys[i - 1], [b, u, w] = keys[i], k = part(t, a, b); return [lerp(x, u, k), lerp(z, w, k)] }
    const players = PLAYS.map((_, i) => { const red = i < 3, p = kit.person(inside, 0, 0, 0, { coat: red ? '#d8322a' : '#2b5fb0', trousers: red ? '#22376b' : '#f2c230', hat: red ? '#ffffff' : '#f2c230', size: 0.55 }); kit.rod(p.armR, '#d9b37a', [0.02, -0.12, 0], [0, -0.3, 0.2], 0.016); kit.box(p.armR, '#22242e', 0.03, 0.04, 0.13, 0, -0.33, 0.25); if (i % 3 === 2) for (const q of [p.legL, p.legR]) kit.box(q, '#f4f1ea', 0.09, 0.17, 0.04, 0, -0.17, 0.05); return p })
    const puck = kit.live(inside), eyes = kit.live(root); kit.disk(puck, '#17181d', 0.026, 0.02)
    act('fjellhallen', cave, {
      seconds: 15,
      cues: [[0.3, () => { sound.note(30, { voice: 'wood', dur: 0.8, vol: 0.28 }); sound.hiss({ from: 260, to: 70, dur: 1.1, vol: 0.24 }); puff([JX, jy + 0.5, JZ + 0.4], { n: 40, colors: ['#c3cbd2', '#8f959c', '#ffffff'], up: 1.4, speed: 1.7 }) }], ...[0.7, 1.3, 1.9, 2.5, 3.1].map((s): [number, () => void] => [s, () => sound.glide(60, 95, { dur: 0.7, type: 'sawtooth', vol: 0.06 })]), [5.2, () => sound.hiss({ from: 90, to: 240, dur: 1.5, vol: 0.24 })], [7, () => { sound.note(57, { voice: 'brass', dur: 0.7, vol: 0.1 }) }], ...[7.4, 8.6, 9.15].map((s): [number, () => void] => [s, () => sound.note(76, { voice: 'wood', dur: 0.12, vol: 0.22 })]), [9.4, () => { sound.note(57, { voice: 'brass', dur: 1.3, vol: 0.13 }); sound.note(61, { voice: 'brass', dur: 1.3, vol: 0.1 }); cheer() }], [9.6, () => sparks.burst(inside.localToWorld(new T.Vector3(0.3, F + 0.5, -0.1)), { n: 26, colors: ['#c8372d', '#ffffff', '#22376b', '#f2c230'], up: 0.9, speed: 0.8, size: 0.04 })], [10.9, () => cheer()], [12.7, () => sound.hiss({ from: 240, to: 80, dur: 1.2, vol: 0.2 })]],
      play(t) {
        // Everything that came out has to go somewhere.
        lorries.forEach((g, i) => { const k = part(t, 0.6 + i * 0.6, 2.6 + i * 0.6), v = haul.getPointAt(k), d = haul.getTangentAt(k); g.visible = k > 0 && k < 1; g.position.set(v.x, ground(JX + v.x, JZ + v.z) - jy + 0.06, v.z); g.rotation.y = -Math.atan2(d.z, d.x); g.scale.setScalar(1.05 * Math.max(0.01, Math.min(1, k * 8, (1 - k) * 8))) })
        const pile = 0.25 + 0.8 * part(t, 1.2, 4.6) * (1 - ramp(t, 13.9, 14.7)); tip.scale.setScalar(pile)
        show2(count, pop(part(t, 2.2, 2.6)) * (1 - ramp(t, 4.7, 5.1)))
        // The lake side sinks, and there they are.
        const open = hold(t, 5.2, 6.8, 12.6, 13.8); front.scale.y = Math.max(0.001, 1 - open); front.visible = gate.visible = open < 0.995; gate.scale.y = front.scale.y; inside.visible = open > 0
        const goal = hold(t, 9.45, 9.7, 12, 12.6), [px, pz] = along(PUCK, t); puck.position.set(px, F + 0.02 + 0.05 * hop(t, 9.15, 9.4), pz)
        players.forEach((p, i) => {
          const [x, z] = along(PLAYS[i], t), [x2, z2] = along(PLAYS[i], t + 0.05), go = part(Math.hypot(x2 - x, z2 - z), 0, 0.01), joy = i < 3 ? goal : 0, keeps = i % 3 === 2
          p.g.position.set(x, F + 0.02 + 0.06 * joy * Math.abs(Math.sin(t * 9 + i)), z)
          // They follow the puck with their eyes. The winners turn to the stand on this side.
          const to = keeps ? (i < 3 ? Math.PI / 2 : -Math.PI / 2) : Math.atan2(px - x, pz - z); p.g.rotation.set(0.2 * go * (1 - joy), lerp(to, 0.2 * i, joy), 0)
          p.walk(t * 8 + i, 0.6 * go * (1 - joy)); if (!joy) { p.armR.rotation.x = -0.35; p.armL.rotation.x = -0.5 } p.armL.rotation.z = -2.6 * joy; p.armR.rotation.z = 2.5 * joy; p.head.rotation.x = i > 2 ? 0.5 * goal : 0
        })
        crowd.forEach((g, i) => { g.position.y = 0.012 * Math.abs(Math.sin(t * 4 + i * 1.3)) + 0.08 * goal * Math.abs(Math.sin(t * 8 + i * 1.1)) })
        board[0].visible = t < 9.7; board[1].visible = !board[0].visible; alarm.visible = t > 9.4 && t < 12 && Math.sin(t * 14) > -0.3
        // The camera looks at the gate, then into the mountain, then at the gate again.
        const lake = hold(t, 4.6, 7, 12.4, 14.8); eyes.position.set(lerp(JX, CUTX, lake), jy + lerp(0.8, 0.5, lake), lerp(JZ + 0.6, CUTZ, lake))
      },
      walk: [[0, 0, 32], [4.6, 0, 32], [7.2, -91, 24, 0.58], [12.4, -91, 24, 0.58], [14.8, 0, 32]],
      focus: 0.18 * NEAR, look: eyes, photo: 10.4,
    })
    // The town between the hill and the water.
    for (const [c, x, z, a] of [['#c8473a', 22.9, 13.1, 0.1], ['#f4ead4', 23.4, 14.8, -0.1], ['#4f8d86', 28.7, 12.2, 0.1], ['#e4b04a', 19.9, 17.9, -0.1], ['#7c9cb8', 27.4, 18.7, 0.1], ['#dd8a5c', 26.6, 19.9, -0.1], ['#e9d9b0', 22, 17.8, 0.2], ['#f4ead4', 21.4, 19.2, 0], ['#c8473a', 20.4, 16.4, 0.2], ['#e4b04a', 33.4, 12.9, 0.1]] as const) homeAt(c, x, z, { w: 0.6, d: 0.7, h: 0.5, turn: a })
    kit.block(root, '#d9cdb8', 0.8, 0.95, 0.6, 22.1, 21.3, { y: ground(22.1, 21.3) - 0.08, turn: 0.05, roof: '#eaf1f8' })

    south(world, root, { puff, homeAt, line: toOslo, folk: (...a) => folk(kit, ...a) })

    // ---------- Mrs Pepperpot ----------
    const OX = 17.4, OZ = -1.1, oy = ground(OX, OZ), croft = kit.live(root, OX, oy, OZ)
    kit.house(root, '#b5452f', OX - 0.3, OZ - 0.75, { roof: '#eaf1f8', w: 0.75, d: 0.7, h: 0.45, y: oy - 0.05, turn: 0.15 })
    const lady = kit.person(croft, 0.1, 0, 0.1, { coat: '#6a86b5', hair: '#dcd8d2', size: 1.35, turn: 0.1 }); kit.cone(lady.g, '#c8473a', 0.17, 0.3, 0, 0, 0); kit.box(lady.g, '#fffdf4', 0.13, 0.19, 0.02, 0, 0.06, 0.135); kit.ball(lady.head, '#dcd8d2', 0.05, 0, 0.15, -0.06)
    const spoon = kit.live(lady.armR, 0.03, -0.16, 0.02); kit.rod(spoon, '#cfd6da', [0, 0, 0], [0, 0.22, 0.1], 0.012); kit.ball(spoon, '#cfd6da', 0.04, 0, 0.26, 0.12, 0.055, 0.02)
    const puss = kit.live(croft), fur = '#e0903c'; kit.ball(puss, fur, 0.17, 0, 0.17, 0, 0.1, 0.09); const pads = [[-0.1, -1], [-0.1, 1], [0.1, -1], [0.1, 1]].map(([x, s]) => { const l = kit.live(puss, x, 0.13, s * 0.05); kit.rod(l, fur, [0, 0, 0], [0, -0.12, 0], 0.025); return l })
    const mug = kit.live(puss, 0.17, 0.27, 0); kit.ball(mug, fur, 0.085); kit.ball(mug, '#fff6e6', 0.04, 0.06, -0.025, 0, 0.03, 0.045); for (const s of [-1, 1]) { kit.cone(mug, fur, 0.03, 0.08, 0, 0.055, s * 0.05, 5); kit.ball(mug, '#2f5a34', 0.014, 0.07, 0.025, s * 0.035) }
    const brush2 = kit.live(puss, -0.16, 0.2, 0); kit.tube(brush2, fur, [[0, 0, 0], [-0.1, 0.08, 0], [-0.1, 0.24, 0], [-0.04, 0.3, 0]], 0.024)
    kit.lathe(croft, '#3a3d48', [[0, 0], [0.13, 0], [0.16, 0.1], [0.14, 0.17], [0, 0.13]], 0.84, 0, 0.32); kit.ball(croft, '#e9d9a0', 0.12, 0.84, 0.15, 0.32, 0.03)
    secret('pepperpot', croft, {
      seconds: 10,
      cues: [[0.3, () => sound.tune('72:.5 74:.5 76:.5 72:.5', { bpm: 210, voice: 'wood', vol: 0.09 })], [1.6, () => { sound.glide(1300, 260, { dur: 0.45, vol: 0.12 }); sparks.burst(croft.localToWorld(new T.Vector3(0.1, 0.4, 0.15)), { n: 24, colors: ['#ffe08a', '#ffffff', '#ff9fb0'], up: 1.2, speed: 0.8 }) }], [3, () => sound.glide(700, 480, { dur: 0.5, type: 'triangle', vol: 0.08 })], [4, () => sound.tune('88:.3 91:.3 88:.3', { bpm: 260, voice: 'glass', vol: 0.08 })], [4.8, () => sound.tune('67:.25 72:.25 67:.25 72:.25 69:.25 74:.25 69:.25 74:.25 67:.25 72:.25 67:.25 76:.5', { bpm: 210, voice: 'wood', vol: 0.11 })], [8, () => { sound.glide(260, 1300, { dur: 0.35, vol: 0.12 }); sparks.burst(croft.localToWorld(new T.Vector3(0.1, 0.5, 0.35)), { n: 24, colors: ['#ffe08a', '#ffffff', '#ff9fb0'], up: 1.6, speed: 1 }) }], [8.4, () => sound.glide(900, 600, { dur: 0.3, type: 'sawtooth', vol: 0.04 })]],
      play(t) {
        // Small at the worst moment, but on speaking terms with the cat.
        const small = ramp(t, 1.5, 1.8) * (1 - ramp(t, 7.95, 8.2)), wob = boing(t, 1.8, 18, 5) * 0.2 + boing(t, 8.2, 18, 5) * 0.15, ride = part(t, 4.7, 7.6), on = hold(t, 4.1, 4.6, 7.8, 8), near = ramp(t, 2.2, 3.1), away = ramp(t, 8.2, 8.6), back2 = ramp(t, 9, 9.8)
        const a = 0.5 + ride * TAU, r = 0.62
        const px = lerp(lerp(lerp(-0.75, 0.34, near), r * Math.cos(a) * 0.9 - 0.15, ramp(t, 4.5, 4.9)), 0.34, ramp(t, 7.4, 7.8)), pz = lerp(lerp(lerp(0.55, 0.42, near), 0.27 + r * Math.sin(a) * 0.62, ramp(t, 4.5, 4.9)), 0.42, ramp(t, 7.4, 7.8))
        puss.position.set(lerp(lerp(px, 0.85, away), -0.75, back2), 0.05 * Math.abs(Math.sin(t * 12)) * (ride > 0 && ride < 1 ? 1 : 0) + 0.4 * hop(t, 8.15, 8.6), lerp(lerp(pz, 0.8, away), 0.55, back2))
        puss.rotation.y = lerp(lerp(lerp(-0.2, 2.6, ramp(t, 2.6, 3.1)), -a - Math.PI / 2 + TAU, ramp(t, 4.5, 4.9)), TAU - 0.2, ramp(t, 7.5, 7.9)); if (t > 7.95) puss.rotation.y = -0.2
        const step = (near > 0 && near < 1) || (ride > 0 && ride < 1) || (back2 > 0 && back2 < 1); pads.forEach((l, i) => (l.rotation.z = step ? 0.6 * Math.sin(t * 15 + (i % 3 ? Math.PI : 0)) : 0)); brush2.rotation.z = 0.25 * Math.sin(t * 3)
        mug.rotation.z = -0.35 * hold(t, 2.9, 3.2, 4.3, 4.6)
        const s = lerp(1.35, 0.42, small) * (1 + wob); lady.g.scale.setScalar(s)
        if (on > 0) { puss.updateMatrixWorld(); lady.g.position.lerpVectors(new T.Vector3(0.1, 0, 0.1), croft.worldToLocal(puss.localToWorld(new T.Vector3(-0.02, 0.2, 0))), on); lady.g.position.y += 0.2 * hop(t, 4.1, 4.6); lady.g.rotation.y = lerp(0.1, puss.rotation.y + Math.PI / 2, on) } else { lady.g.position.set(0.1, 0, 0.1); lady.g.rotation.y = 0.1 }
        lady.legL.rotation.z = -0.9 * on; lady.legR.rotation.z = 0.9 * on; lady.armR.rotation.x = -1.1 - 0.5 * Math.sin(t * 8) * hold(t, 0.2, 0.5, 1.3, 1.5); lady.armR.rotation.z = 1.5 * on; lady.armL.rotation.z = -2.2 * hold(t, 1.8, 2, 2.6, 3) - 1.6 * hold(t, 4.8, 5, 7.4, 7.7); lady.head.rotation.x = -0.5 * hold(t, 2.8, 3.1, 4, 4.3)
      },
      idle(t) { brush2.rotation.z = 0.3 * Math.sin(t * 1.7); mug.rotation.y = 0.5 * Math.max(0, Math.sin(t * 0.6)); lady.armR.rotation.x = -1.1 + 0.15 * Math.sin(t * 2.4) },
      focus: 0.12 * NEAR, look: [0.05, 0.4, 0.1], photo: 5.6,
    })

    // ---------- Håkons Hall, the other houses, and everyday traffic ----------
    { const x = -5.75, z = -1.75, g = kit.group(root, x, ground(x, z) - 0.05, z); g.rotation.y = 0.06; kit.box(g, '#b9a78c', 1.9, 0.42, 1.1); kit.box(g, kit.window, 1.7, 0.16, 1.12, 0, 0.12, 0); const roof2 = kit.cut(g, '#e4edf4', Array.from({ length: 12 }, (_, i): [number, number] => { const a = (i / 11) * Math.PI; return [0.66 * Math.cos(a), 0.34 * Math.sin(a)] }), 2.05, 0, 0.42, 0); roof2.rotation.y = Math.PI / 2; kit.box(g, '#8f3f33', 0.4, 0.3, 0.12, 0.3, 0, 0.58) }
    for (const [i, x, z, a] of HOMES) homeAt(walls[i], x, z, { w: 0.6, d: 0.7, h: 0.45 + 0.12 * dice(i, x), turn: a })
    // The E6 beside the railway, over the bridge, and down the western shore to Gjøvik.
    const drivers = ['#c8372d', '#e9e4d8', '#2b5f9e', '#6f9e5b'].map((c, i) => { const g = kit.live(root), car = kit.car(g, c); car.rotation.y = -Math.PI / 2; car.scale.setScalar(0.72); car.position.set(-0.1, 0, 0); return { g, off: i * 0.5 } }) // on the right side of the road
    // A train from Trondheim to Oslo. It stops at the station, as it should.
    const wagons = [0, 1, 2].map((i) => { const g = kit.live(root), along = kit.group(g); along.rotation.y = -Math.PI / 2; vehicles.railcar(kit, along, 'dovre', { len: 0.99, h: 0.29, w: 0.26, y: 0.02, nose: ([1, 0, -1] as const)[i] }); return g }), railLen = dovre.len, line = dovre.curve
    const downhill = slopes.map((p, i) => { const c = new T.CatmullRomCurve3(p.map(([x, z]) => new T.Vector3(x, 0, z))), s = kit.person(root, 0, 0, 0, { coat: i ? '#e9802c' : '#2b7fb8', hat: i ? '#22376b' : '#f2c230', size: 0.95 }); skis(s.g, '#22242e', 0.5); return { c, s } })
    let stopAt = 0.5; for (let i = 0; i <= 400; i++) if (Math.hypot(line.getPointAt(i / 400).x - 1.2, line.getPointAt(i / 400).z - 4.6) < Math.hypot(line.getPointAt(stopAt).x - 1.2, line.getPointAt(stopAt).z - 4.6)) stopAt = i / 400
    every((t) => {
      for (const { g, off } of drivers) { const q = (t * 0.0085 + off) % 2, k = q > 1 ? 2 - q : q; e6.at(k, g, q > 1); g.scale.setScalar(Math.max(0.01, Math.min(1, k * 120, (1 - k) * 120))) }
      const q = (t + 14) % 66, k = q < 12 ? lerp(-0.02, stopAt, 1 - (1 - q / 12) ** 2) : q < 22 ? stopAt : lerp(stopAt, 1.06, part(q, 22, 58) ** 1.5)
      wagons.forEach((g, i) => { const u = k - ((i - 1) * 1.0) / railLen, a = Math.min(1, Math.max(0, u)); dovre.at(a, g); g.position.y += 0.03; g.visible = u > 0.004 && u < 0.996 })
      downhill.forEach(({ c, s }, i) => { const u = (t * 0.11 + i * 0.5) % 1, m = part(u, 0, 0.75), v = c.getPointAt(0.03 + 0.94 * m), d = c.getTangentAt(0.03 + 0.94 * m), side = Math.sin(m * 26) * 0.2; s.g.position.set(v.x - d.z * side, up(v.x - d.z * side, v.z + d.x * side) + 0.12, v.z + d.x * side); s.g.rotation.set(0.3, Math.atan2(d.x, d.z) - 0.7 * Math.cos(m * 26), 0.2 * Math.cos(m * 26), 'YXZ'); s.g.scale.setScalar(0.95 * Math.max(0.01, Math.min(1, u * 12, (1 - u) * 9))) })
    })
    const clouds = [[-7, 8.2, -12, 1.2], [11, 8, -12, 1.3]].map(([x, y, z, s]) => kit.cloud(root, x, y, z, s)); every((t) => clouds.forEach((c, i) => (c.position.x = [-7, 11][i] + 0.6 * Math.sin(t * 0.08 + i * 2))))
  },
})
