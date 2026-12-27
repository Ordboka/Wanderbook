import * as T from 'three'
import { defineScene } from '@/core/types'
import type { P2, P3, Paint } from '@/engine/kit'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import place from './location'

// True to the map: north is -z, about 1.1 units per kilometre, with the outskirts pulled in. The Glomma comes down from the
// north, over the falls at Sarpsborg, and bends south-west to the sea at Fredrikstad. The Old Town lies on its east bank,
// the rest of the city on the west bank. Moss is far up in the north-west, Halden and the Swedish border in the south-east.
const R = 26, G = 0.3
const arc = (from: number, to: number): P2[] => Array.from({ length: 13 }, (_, i) => { const a = ((from + ((to - from) * i) / 12) * Math.PI) / 180; return [Math.sin(a) * (R + 0.6), -Math.cos(a) * (R + 0.6)] })
const WEST: P2[] = [[-13.2, -19.4], [-13.3, -17], [-14, -14.5], [-14.6, -11], [-14.4, -8.6], [-12.7, -9.3], [-12.5, -7.2], [-13.4, -4], [-13.4, -0.8], [-12.6, 1.8], [-11.9, 4.9], [-10.7, 4.4], [-10.2, 2.2], [-9.7, 1.1], [-8.6, 0.8], [-8, 0], [-6.9, -1.6], [-4.8, -3.8], [-2.7, -5.8], [-0.4, -7.1], [2.4, -7.5], [4.3, -7.9], [5.1, -8.7], [5.3, -12], [6.2, -17], [7.4, -21], ...arc(17, -29)]
const EAST: P2[] = [[6.8, -8.2], [6.1, -7], [3.7, -5.8], [0.5, -5.3], [-1.4, -4.1], [-3.4, -2.1], [-5.1, -0.3], [-6, 1], [-6.1, 2.8], [-5.7, 4.2], [-5, 5.6], [-4.1, 5.2], [-3.2, 4.4], [-2.3, 3.9], [-1.6, 5.4], [0.5, 7.6], [2.8, 8.2], [3.7, 6.3], [4.4, 4.2], [5.6, 5.2], [6.9, 6.8], [8, 5.6], [8.4, 3], [9.3, 5.5], [9.5, 8.6], [9.9, 10.2], [11, 10.9], [12.7, 10.9], [14, 9.9], [15.2, 8.9], [15.7, 9.9], [16, 11.3], [16.9, 13.1], [17.7, 15.4], [18.6, 18], ...arc(133, 17), [6.6, -20], [5, -14], [5, -9]]
const SWEDEN: P2[] = [[10.4, 13.6], [12.7, 13.3], [13.8, 12.8], [14.5, 12.8], [14.9, 13.6], [15.2, 15], [15.7, 17.4], ...arc(140, 169), [5.2, 21.6], [5.6, 18.8], [6.8, 16.5], [8.6, 14.8]]
const KRAKEROY: P2[] = [[-8.7, 1.9], [-7.6, 2.3], [-7.2, 4.6], [-6.5, 6.4], [-6.9, 8.4], [-8.2, 8.4], [-9.1, 6.6], [-9, 4], [-9.3, 2.6]]
const JELOY: P2[] = [[-15.3, -20.6], [-14.2, -18.3], [-14.35, -16.7], [-14.9, -15.4], [-16, -14.6], [-17.4, -15.5], [-17.6, -17.8]]
const VESTER: P2[] = [[-8.6, 10.2], [-7.4, 11], [-7, 12.7], [-8, 13.8], [-9.4, 13], [-10, 11.4]], SPJAER: P2[] = [[-5.9, 10.8], [-5, 12.4], [-5.4, 13.6], [-6.4, 12.9], [-6.5, 11.4]], ASMAL: P2[] = [[-5, 14.3], [-3.9, 15.1], [-3.3, 16.9], [-4.4, 17.2], [-5.6, 15.6]]
const KIRK: P2[] = [[-1.3, 12.8], [0.9, 12.9], [2.1, 14.4], [2.5, 16.4], [0.7, 17.9], [-1, 18.4], [-2.1, 16.9], [-2, 14.6]], SANDS: P2[] = [[3, 18.4], [3.8, 19.4], [3.1, 20.5], [2.2, 19.4]], SANDN: P2[] = [[3.5, 15.9], [4.2, 16.8], [3.7, 17.7], [3.1, 16.8]], SINGEL: P2[] = [[5.2, 10.4], [6.2, 11], [6.1, 12.6], [5.2, 12.7], [4.7, 11.5]]
const RAUOY: P2[] = [[-16.5, -4.6], [-15.6, -4.3], [-15.3, -2], [-15.7, 0.3], [-16.5, -0.2], [-16.8, -2.6]]
const LANDS = [WEST, EAST, SWEDEN, KRAKEROY, JELOY, VESTER, SPJAER, ASMAL, KIRK, SANDS, SANDN, SINGEL, RAUOY]
const inside = (land: P2[], x: number, z: number) => land.reduce((yes, [a, b], i) => { const [c, d] = land[(i || land.length) - 1]; return b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a ? !yes : yes }, false)
/** The same outline, `d` wider all round. A minus makes it narrower. */
const wider = (o: P2[], d: number) => o.map(([x, z], i): P2 => { const [a, b] = o[(i + o.length - 1) % o.length], [e, f] = o[(i + 1) % o.length], n = Math.hypot(e - a, f - b) || 1, u = (f - b) / n, v = -(e - a) / n, s = inside(o, x + u * 0.1, z + v * 0.1) ? -d : d; return [x + u * s, z + v * s] })
/** Height of the shelf in the north. The ice left a ridge of gravel right across the county, and the Glomma has to jump off it. */
const EDGE: P2[] = [[0, -10.6], [3.9, -9.7], [4.6, -8.7], [6.9, -8.4], [8, -8.2], [11, -7], [17, -4.4], [27, -2.4]], SHELF = 1.15
const shelf = (x: number, z: number) => {
  if (x < 0.2 || z > -2) return 0
  const i = Math.max(1, EDGE.findIndex(([a]) => a > x)), [a, b] = EDGE[i - 1], [c, d] = EDGE[i], brink = b + ((d - b) * (x - a)) / (c - a)
  return SHELF * ramp(brink - z, 0, 0.3 + 1.7 * ramp(Math.abs(x - 5.75), 1, 2.4)) * ramp(x, 0.2, 2.3)
}

export default defineScene(place, {
  view: { yaw: -16, pitch: 41, distance: 64, target: [0.4, 0, 3.4], portrait: { yaw: -16, pitch: 50, distance: 74, target: [0.5, 3, 1] } },
  sky: { day: ['#4a9fdd', '#e2f3f6'] },
  build({ kit, root, sound, sparks, secret, act, every, night }) {
    const pink = '#d9b7a4', pink2 = '#c19c8b', turf = '#93c06e', white = '#fffdf6', tile = '#c4573d', slate = '#54525c', wood = '#8a5a3a', barn = '#a8392f', skin = '#f0c09a'
    kit.island(root, { r: R, top: kit.water('#2580b4', '#8fd6e6'), soil: '#8a6248' })

    // ---------- small helpers ----------
    const size = (g: T.Object3D, k: number) => { g.visible = k > 0.01; g.scale.setScalar(Math.max(0.01, k)) }
    const spot = (g: T.Object3D, x = 0, y = 0, z = 0) => g.localToWorld(new T.Vector3(x, y, z))
    const curve = (pts: P3[]) => new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p)))
    /** Puts something that faces +x on a curve, nose first. */
    const sail = (g: T.Object3D, c: T.CatmullRomCurve3, k: number, back = false) => {
      const u = Math.min(1, Math.max(0, k)), d = c.getTangentAt(u)
      g.position.copy(c.getPointAt(u))
      g.rotation.y = Math.atan2(-d.z, d.x) + (back ? Math.PI : 0)
    }
    const splash = (at: T.Vector3, n = 26) => { sound.hiss({ from: 1500, to: 400, dur: 0.5, vol: 0.16 }); sparks.burst(at, { n, colors: ['#ffffff', '#bfeaf5'], up: 2.2, speed: 0.8, gravity: 5, size: 0.08 }) }
    type Dress = { trousers?: string; hair?: string; skirt?: string; hat?: string }
    /** One still body, for the crowds. */
    const doll = (p: T.Object3D, coat: Paint, { trousers = '#3a4660', hair = '#6d4630', skirt, hat }: Dress = {}, x = 0, z = 0, turn = 0) => {
      const g = kit.live(p, x, 0, z)
      g.rotation.y = turn
      if (skirt) kit.lathe(g, skirt, [[0, 0], [0.13, 0], [0.09, 0.17], [0, 0.2]], 0, 0.02, 0, 10)
      else for (const s of [-1, 1]) kit.box(g, trousers, 0.065, 0.18, 0.08, s * 0.045, 0, 0)
      kit.lathe(g, coat, [[0, 0], [0.105, 0], [0.1, 0.09], [0.075, 0.19], [0, 0.22]], 0, 0.14, 0, 10)
      kit.ball(g, skin, 0.09, 0, 0.43, 0); kit.ball(g, hair, 0.093, 0, 0.455, -0.022, 0.078)
      if (hat) { kit.disk(g, hat, 0.12, 0.02, 0, 0.5, 0, 0.12, 12); kit.disk(g, hat, 0.075, 0.07, 0, 0.51, 0, 0.06, 12) }
      for (const s of [-1, 1]) { kit.ball(g, '#241d2b', 0.012, s * 0.034, 0.435, 0.084); kit.rod(g, coat, [s * 0.08, 0.32, 0], [s * 0.115, 0.19, 0.03], 0.026) }
      return g
    }
    /** A low, ice-polished rock with some heather on top. */
    const skerry = (p: T.Object3D, x: number, z: number, r: number, h = 0.25, green = 0.55, seed = 1) => {
      const ringOf = (k: number, s: number): P2[] => Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * TAU, q = r * k * (0.84 + 0.3 * dice(i, seed + s)); return [x + Math.cos(a) * q, z + Math.sin(a) * q * 0.86] })
      kit.area(p, pink2, ringOf(1, 0), { y: -0.02, h: h * 0.5 }); kit.area(p, pink, ringOf(0.84, 0), { h })
      if (green) kit.area(p, '#8fae66', ringOf(green, 3), { h: h + 0.03 })
    }

    // ---------- the land ----------
    for (const o of LANDS) { kit.area(root, pink2, wider(o, 0.26), { h: 0.13, rim: R - 0.01 }); kit.area(root, turf, o, { h: G, rim: R }) }
    const green = ['#86b364', '#6f9f58', '#7ca45f'], hills = [
      kit.hill(root, -17, -17.2, 1.7, 0.55, { rim: R - 0.05, colors: green, seed: 2 }), // Jeløya
      kit.hill(root, -10.6, -7.2, 2.6, 0.7, { rim: R - 0.05, colors: green, seed: 3 }),
      kit.hill(root, -1.8, -14.8, 3.4, 0.9, { rim: R - 0.05, colors: green, seed: 4 }),
      kit.hill(root, -4, -20.5, 3.6, 1, { rim: R - 0.05, colors: green, seed: 5 }),
      kit.hill(root, 1.3, 3.8, 1.9, 0.6, { rim: R - 0.05, colors: green, seed: 8 }),
      kit.hill(root, 19.4, 0, 4.2, 0.95, { rim: R - 0.05, colors: green, seed: 6 }),
      kit.hill(root, 13.4, 0.2, 2.5, 0.6, { rim: R - 0.05, colors: green, seed: 9 }),
      kit.hill(root, 19.3, 11.7, 2.7, 2.3, { rim: R - 0.05, colors: ['#86b364', '#8d9a78', '#a39d95', '#a39d95'], peak: 1, rough: 0.14, seed: 3 }), // the fortress stands on this one
      kit.hill(root, 22.8, 3.9, 2.1, 1.5, { rim: R - 0.05, colors: ['#86b364', '#7b9a66', '#8b8a84'], rough: 0.2, seed: 7 }), // Månefjellet, with something inside
      kit.hill(root, 13.15, 9, 1.3, 1.2, { rim: R - 0.05, colors: ['#86b364', '#7ca45f', '#a39d95'], seed: 2 }), // the ends of the two Svinesund bridges
      kit.hill(root, 10.7, 9.1, 1.55, 1.2, { rim: R - 0.05, colors: ['#86b364', '#7ca45f', '#a39d95'], seed: 5 }),
      kit.hill(root, 13.2, 15.2, 1.8, 1.2, { rim: R - 0.05, colors: ['#86b364', '#7ca45f', '#a39d95'], seed: 4 }),
      kit.hill(root, 10.5, 15.4, 1.75, 1.2, { rim: R - 0.05, colors: ['#86b364', '#7ca45f', '#a39d95'], seed: 6 }),
      kit.hill(root, 9, 20.4, 3, 0.8, { rim: R - 0.05, colors: green, seed: 8 }),
      kit.hill(root, 0.3, 14.6, 1.4, 0.4, { rim: R - 0.05, colors: ['#86b364', '#b9a48f'], seed: 8 }),
      kit.hill(root, -8.6, 12, 1.1, 0.35, { rim: R - 0.05, colors: ['#86b364', '#b9a48f'], seed: 4 }),
    ], up = (x: number, z: number) => G + Math.max(shelf(x, z), Math.max(...hills.map((h) => h(x, z))) - 0.02)
    { // the shelf: one skin over the flat land, with a wall where the island ends
      const pos: number[] = [], col: number[] = [], c = new T.Color(), n = 0.42
      const tri = (q: number[][], tone: string, k: number) => { c.set(tone).multiplyScalar(k); for (const v of q) { pos.push(...v); col.push(c.r, c.g, c.b) } }
      const at = (i: number, j: number) => { let x = i * n, z = -j * n; const out = Math.hypot(x, z); if (out > R) { x *= R / out; z *= R / out } return [x, G - 0.03 + shelf(x, z) * 1.02, z] }
      for (let i = 0; i < R / n; i++) for (let j = 4; j < R / n + 1; j++) {
        if (Math.hypot(i * n, j * n) > R) continue
        const q = [at(i, j), at(i + 1, j), at(i, j + 1), at(i + 1, j + 1)], hs = q.map((v) => v[1])
        if (Math.max(...hs) < G) continue
        const steep = Math.max(...hs) - Math.min(...hs) > 0.42
        for (const t of [[0, 1, 2], [1, 3, 2]]) tri(t.map((k) => q[k]), steep && i * n > 4.2 && i * n < 8.6 ? '#a39d95' : hs[0] > G + 1 ? '#8fbc6b' : '#84b161', 0.96 + 0.08 * dice(i + t[0], j))
      }
      for (let i = 0; i < 90; i++) { const [a, b] = [i, i + 1].map((k) => { const w = (k / 90) * (Math.PI / 2), x = Math.sin(w) * R, z = -Math.cos(w) * R; return [x, z, G - 0.03 + shelf(x, z) * 1.02] }); tri([[a[0], 0, a[1]], [b[0], 0, b[1]], [a[0], a[2], a[1]]], '#8a6248', 1); tri([[b[0], 0, b[1]], [b[0], b[2], b[1]], [a[0], a[2], a[1]]], '#8a6248', 1) }
      const m = kit.mesh(root, kit.colored(pos, col), '#ffffff'); m.name = 'shelf'
    }
    /** A ribbon that follows the ground, or `lift`. Returns the line, for whoever drives on it. */
    const drape = (c: Paint, pts: P2[], width: number, over = 0.05, lift: (x: number, z: number) => number = up) => {
      const flat = new T.CatmullRomCurve3(pts.map(([x, z]) => new T.Vector3(x, 0, z))), n = Math.ceil(flat.getLength() / 0.22), pos: number[] = [], nor: number[] = [], ix: number[] = [], line: T.Vector3[] = []
      for (let i = 0; i <= n; i++) {
        const v = flat.getPointAt(i / n), d = flat.getTangentAt(i / n), l: P2 = [v.x + (d.z * width) / 2, v.z - (d.x * width) / 2], r: P2 = [v.x - (d.z * width) / 2, v.z + (d.x * width) / 2]
        const y = Math.max(lift(...l), lift(...r), lift(v.x, v.z)) + over
        pos.push(l[0], y, l[1], r[0], y, r[1]); nor.push(0, 1, 0, 0, 1, 0); line.push(new T.Vector3(v.x, y, v.z))
        if (i < n) { const k = i * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2) }
      }
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(ix)
      kit.mesh(root, g, c)
      return new T.CatmullRomCurve3(line)
    }

    // ---------- water on land ----------
    const river = kit.water('#2a7fa8', '#86cfdf'), calm = kit.water('#2f86ad', '#9bdcea')
    const upper: P2[] = [[5.75, -8.72], [5.6, -10.6], [6.4, -13.5], [6.6, -17], [7.8, -21], [8.5, -24.5]]
    drape('#b7a88c', upper, 1.75, 0.03, (x, z) => Math.max(up(x, z), G + SHELF)); drape(river, upper, 1.4, 0.05, (x, z) => Math.max(up(x, z), G + SHELF))
    kit.area(root, calm, [[-10.2, -16.6], [-8.4, -17.6], [-6.8, -16.6], [-7.2, -15.2], [-8.6, -13.8], [-10.2, -14.2], [-9.4, -15.4]], { y: G - 0.02, h: 0.05 }) // Vansjø
    kit.path(root, calm, [[-10, -16.2], [-11.4, -16.9], [-13.6, -17.2]], 0.42, { y: G + 0.035 }) // Mosseelva
    const tista: P2[] = [[24.2, 7.4], [22.4, 7.2], [20.2, 7.2], [18.2, 7.7], [16.6, 8.2], [15.6, 8.5], [15.25, 8.85], [15.22, 9.2]]
    kit.path(root, river, tista, 0.72, { y: G + 0.035 })

    // ---------- roads ----------
    const asphalt = '#6d6a70', bridges: [x: number, from: number, to: number][] = [[10.6, 9.5, 14.9], [13.2, 9.6, 14.8]], DECK = 1.5
    const roadY = (x: number, z: number) => { const b = bridges.find(([a, f, t]) => Math.abs(a - x) < 0.6 && z > f && z < t); return b ? DECK : up(x, z) }
    const E6 = drape(asphalt, [[-11.4, -23.2], [-11.7, -19], [-11.3, -14.4], [-9.4, -12.2], [-5.6, -11], [-1.8, -10.2], [-0.2, -8.6], [0.9, -6.4], [2.4, -3.4], [5.2, -1], [8.6, 0.7], [10.4, 3], [10.8, 6], [10.6, 9], [10.6, 12], [10.6, 15], [10.9, 18.5], [11.6, 23.2]], 0.52, 0.06, roadY)
    drape('#f3ead2', [[-11.4, -23.2], [-11.7, -19], [-11.3, -14.4], [-9.4, -12.2], [-5.6, -11], [-1.8, -10.2], [-0.2, -8.6], [0.9, -6.4], [2.4, -3.4], [5.2, -1], [8.6, 0.7], [10.4, 3], [10.8, 6], [10.6, 9], [10.6, 12], [10.6, 15], [10.9, 18.5], [11.6, 23.2]], 0.03, 0.075, roadY)
    kit.box(root, '#b9b2a6', 0.62, 0.12, 2.9, 0.75, G - 0.09, -6.7).rotation.y = 0.45; for (const z of [-7.1, -6.3]) kit.box(root, '#a39d95', 0.3, 0.32, 0.2, 0.75 - (z + 6.7) * -0.45, -0.05, z)
    const OLDROAD = drape(asphalt, [[10.9, 5.4], [12.2, 7.9], [13.2, 9.6], [13.2, 12.2], [13.2, 14.8], [12.8, 17], [11.2, 18.6]], 0.36, 0.055, roadY)
    drape(asphalt, [[10.6, 3.9], [12, 4], [13.8, 4.15], [15.4, 4.75], [16.4, 5.6], [16.9, 6.6]], 0.32) // to Halden
    const R110 = drape(asphalt, [[-3.2, -1.95], [-1.4, -0.7], [-0.6, 0.5], [2.4, 1.4], [4.4, -0.4], [5.4, -0.85]], 0.34) // Fredrikstad to the E6
    drape(asphalt, [[-10.3, -13], [-11.5, -9.8], [-9, -6.2], [-8.2, -4.4], [-6.75, -4.25]], 0.34) // and from the city to Moss
    drape(asphalt, [[-8.6, -3.2], [-9.3, -0.6], [-9.2, 0.8]], 0.3)
    drape(asphalt, [[-1.6, -10.3], [0.8, -11.3], [2.8, -11.2], [4.9, -9.5], [5.75, -9.25], [6.8, -9.4], [8.6, -7.2], [9.4, -3], [9, 0.5]], 0.32, 0.075) // through Sarpsborg and over the falls
    const HVALER: P2[] = [[-9.1, 2.6], [-8.4, 4], [-8, 6.2], [-7.7, 8.2], [-8.2, 10.4], [-7.7, 11.8], [-6.2, 12], [-5.7, 12.6], [-5, 14.6], [-4.6, 15.4]]
    drape(asphalt, HVALER, 0.24, 0.055, (x, z) => LANDS.some((o) => inside(o, x, z)) ? up(x, z) : G)
    for (const [x, z, w, turn] of [[-9.2, 1.5, 1.7, 1.45], [-7.95, 9.3, 1.9, -1.79], [-6.75, 11.95, 0.9, 0], [-5.19, 13.95, 1.1, -1.25]]) kit.box(root, '#d8d2c6', w, 0.08, 0.34, x, G - 0.05, z).rotation.y = turn
    // The road dives under the sea to the last island. A tunnel mouth on each side.
    for (const [x, z, turn] of [[-4.45, 15.75, 3.4], [-1.35, 15.6, 0.75]]) { const g = kit.group(root, x, G, z); g.rotation.y = turn; kit.ball(g, '#a89a86', 0.42, 0, 0, -0.12, 0.4, 0.36); kit.cut(g, '#d8d2c6', [[-0.26, 0], [-0.26, 0.16], [-0.15, 0.3], [0.15, 0.3], [0.26, 0.16], [0.26, 0]], 0.12, 0, 0, 0.2); kit.cut(g, '#26222c', [[-0.19, 0], [-0.19, 0.14], [-0.1, 0.23], [0.1, 0.23], [0.19, 0.14], [0.19, 0]], 0.12, 0, 0, 0.21) }
    drape(asphalt, [[-1.2, 15.9], [-0.4, 16.7], [0.9, 16.4], [1.7, 15.8]], 0.24)

    // ---------- fields and farms ----------
    const wheat = '#e3c667', rape = '#eedb52', plough = '#b08b66', hay = '#b6cf74'
    const field = (c: string, x: number, z: number, w: number, d: number, turn = 0) => { const s = Math.sin(turn), k = Math.cos(turn); kit.area(root, c, ([[-w, -d], [w, -d], [w, d], [-w, d]] as P2[]).map(([a, b]) => [x + a * k + b * s, z - a * s + b * k]), { y: G - 0.02, h: 0.045, soft: false }) }
    for (const [c, x, z, w, d, t] of [[wheat, -9.6, -10, 1, 0.7, 0.5], [hay, -7.6, -9.4, 0.9, 0.7, 0.3], [wheat, -5.8, -9.4, 0.8, 0.6, 0.2], [plough, -5.2, -7.6, 1, 0.6, 0.6], [rape, -7.4, -7.5, 0.9, 0.6, 0.5], [wheat, -3.4, -8.6, 0.9, 0.7, 0.4], [hay, -12, -12.4, 0.5, 1.1, 0.1],
      [wheat, 0.4, -2.4, 1, 0.8, 0.5], [hay, 2.3, -0.8, 0.9, 0.7, 0.6], [plough, 4.6, -3.6, 0.9, 0.7, 0.4], [wheat, 6.6, -3.9, 0.9, 0.8, 0.4], [rape, 7.6, -1.9, 0.8, 0.6, 0.5], [hay, -1.6, 2.2, 0.8, 0.8, 0.1], [wheat, 3.6, 2.6, 0.5, 0.9, 0], [wheat, 11, 0.9, 0.7, 0.5, 0.7], [hay, 14.8, 3.4, 0.9, 0.6, 0.2], [plough, 17, 4.4, 0.8, 0.5, 0.1]] as [string, number, number, number, number, number][]) field(c, x, z, w, d, t)
    const farm = (x: number, z: number, turn: number) => { const g = kit.group(root, x, up(x, z), z); g.rotation.y = turn; kit.house(g, barn, 0, 0, { w: 0.6, d: 1, h: 0.42, roof: slate, chimney: false }); kit.house(g, white, 0.85, 0.2, { w: 0.5, d: 0.62, h: 0.4, roof: tile }); kit.disk(g, '#cfd6d8', 0.13, 0.62, -0.5, 0, -0.3) }
    const farms: P2[] = [[-8.6, -8.5], [-4.6, -9.1], [-6.3, -8.6], [1.6, -1.7], [5.9, -2.8], [16, 3], [11.9, -3.2], [15.5, -8], [11, -11.5]]
    farms.forEach(([x, z], i) => farm(x, z, dice(i, 3) * 3))

    // ---------- homes and forest ----------
    const busy: [number, number, number][] = [[-3.9, 1.8, 2.9], [-0.3, -3, 2], [6, 1.5, 1.8], [12.8, 6.5, 1.6], [18.9, 11.4, 2.7], [21.9, 5.2, 2.3], [2.6, -8.7, 1.9], [-12.4, -18.4, 1.4], [-12.7, -15.6, 1.4], [18.6, 15.6, 1.7], [-9, -2.2, 2.6], [3, -12.4, 2.4], [16.8, 7.4, 2.4], [13.2, 9, 1.3], [10.6, 9, 1.3], [13.2, 15, 1.3], [10.6, 15, 1.3], [7.6, -7.4, 1], [-8.6, -15.6, 2.2], [1.6, 16, 1], [-1.1, 3.6, 0.9], [7.7, 1.3, 0.6], ...farms.map(([x, z]): [number, number, number] => [x, z, 1.2])]
    const lines = [E6, OLDROAD, R110].map((c) => c.getSpacedPoints(90)).flat(), wet = [...upper, [6.1, -12], [6.5, -15.4], [7.2, -19.2], [8.2, -23], ...tista, [23.3, 7.3], [21.3, 7.2], [19.2, 7.4], [17.4, 8], [15.8, 8.4]] as P2[]
    const land = (x: number, z: number, d = 0.4) => Math.hypot(x, z) < R - 0.4 && LANDS.some((o) => [[-d, 0], [d, 0], [0, -d], [0, d]].every(([a, b]) => inside(o, x + a, z + b)))
    const free = (x: number, z: number, d = 0) => !busy.some(([a, b, c]) => Math.hypot(a - x, b - z) < c + d) && !lines.some((p) => Math.hypot(p.x - x, p.z - z) < 0.45 + d) && !wet.some(([a, b]) => Math.hypot(a - x, b - z) < 1.35 + d)
    const homes: P2[] = [], home = (x: number, z: number, i: number, y = up(x, z) - 0.03, s = 1) => { homes.push([x, z]); kit.house(root, [white, '#f0d9a0', barn, '#fdf6e6', '#dfe6df', '#d98e62'][Math.floor(dice(i, 91) * 6)], x, z, { w: 0.52 * s, d: 0.62 * s, h: 0.4 * s, y, turn: dice(i, 17) * 3, pitch: 0.58, roof: dice(i, 5) > 0.45 ? tile : slate }) }
    /** Scatters houses over a neighbourhood, on dry land and off the roads. */
    const village = (x: number, z: number, r: number, n: number, seed: number, gap = 0.72) => { for (let i = 0, made = 0; i < n * 9 && made < n; i++) { const a = dice(i, seed) * TAU, d = Math.sqrt(dice(i, seed + 4)) * r, u = x + Math.cos(a) * d, v = z + Math.sin(a) * d; if (land(u, v, 0.4) && !homes.some(([p, q]) => Math.hypot(p - u, q - v) < gap) && !lines.some((p) => Math.hypot(p.x - u, p.z - v) < 0.6) && !wet.some(([p, q]) => Math.hypot(p - u, q - v) < 1.1) && free2(u, v)) { home(u, v, i + seed * 40); made++ } } }
    const free2 = (x: number, z: number) => !keep.some(([a, b, c]) => Math.hypot(a - x, b - z) < c)
    const keep: [number, number, number][] = [[-3.9, 1.8, 3], [-0.3, -3, 1.95], [6, 1.5, 2], [12.8, 6.5, 1.8], [18.9, 11.4, 2.6], [21.9, 5.2, 2.2], [2.6, -8.7, 2], [-12.4, -18.4, 1.5], [-12.7, -15.4, 1.3], [18.6, 15.6, 1.8], [-8.6, -15.6, 2.4], [-7.6, -2.2, 1.6], [-4.6, -2.8, 2.5], [2.9, -12.3, 1.9], [-12.6, -13.6, 1.25], [-14, -14, 0.6], [1.7, 16.2, 0.4], [-8.4, 1, 0.7], [-0.95, 18, 0.5], [16.4, 8.4, 0.5]]

    // Fredrikstad west of the river: the newer, bigger half.
    ;[[-9.2, -2.2, 0.9, 0.9, 0.8, '#d8937a'], [-8.2, -2.3, 0.8, 1.15, 0.8, '#efe6d2'], [-7.75, -1.2, 0.9, 0.8, 0.7, '#e8c79a'], [-8.75, -1.15, 0.7, 0.7, 0.8, '#c9d1c8'], [-7.3, -3.2, 0.8, 1.6, 0.7, '#e9eef0'], [-8.2, -0.25, 0.7, 0.55, 0.6, '#f0d9a0'], [-7.6, -2.3, 0.35, 0.7, 0.6, '#b9533b']].forEach(([x, z, w, h, d, c]) => kit.block(root, c as string, w as number, h as number, d as number, x as number, z as number, { y: G - 0.02, turn: 0.78 }))
    { const g = kit.group(root, -9.9, G - 0.02, -1.6); g.rotation.y = 0.3; kit.house(g, '#a9583f', 0, -0.35, { w: 0.55, d: 1, h: 0.6, roof: '#5f7d74', pitch: 0.9, chimney: false, door: false }); kit.box(g, '#a9583f', 0.36, 1.2, 0.36, 0, 0, 0.3); kit.cone(g, '#5f9a86', 0.27, 0.8, 0, 1.2, 0.3, 4).rotation.y = Math.PI / 4 } // the cathedral
    village(-10.6, -1.6, 2.6, 26, 11); village(-9.4, -4.6, 1.6, 9, 12); village(-8.1, 3.6, 1.7, 9, 13); village(-2, -1.6, 1.7, 6, 14); village(-11.6, 2.6, 1.6, 6, 15)
    // Sarpsborg, above the falls.
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (i !== 1 || j !== 1) kit.block(root, ['#efe6d2', '#d8937a', '#e8c79a', '#c9d1c8', '#f0d9a0'][(i * 2 + j) % 5], 0.72, 0.6 + 0.5 * dice(i + 3, j + 8), 0.66, 2.1 + i * 0.95, -13.5 + j * 0.92, { y: up(2.1 + i * 0.95, -13.5 + j * 0.92) - 0.03 })
    { const g = kit.group(root, 3.05, G + SHELF - 0.02, -12.6); kit.house(g, '#b9b2a6', 0, -0.1, { w: 0.42, d: 0.6, h: 0.4, roof: slate, pitch: 0.9, chimney: false }); kit.box(g, '#b9b2a6', 0.26, 0.85, 0.26, 0, 0, 0.25); kit.cone(g, '#5f9a86', 0.2, 0.6, 0, 0.85, 0.25, 4).rotation.y = Math.PI / 4 }
    village(2.4, -14.6, 2.6, 18, 21); village(8.6, -9, 1.7, 9, 22); village(9.6, -5.4, 1.3, 5, 24)
    { const g = kit.group(root, 7.75, up(7.75, -7.35), -7.2); g.rotation.y = -0.7; kit.house(g, white, 0, 0, { w: 0.5, d: 1.15, h: 0.45, roof: tile, pitch: 0.7, turn: Math.PI / 2, floors: 2 }); kit.box(g, white, 0.3, 0.62, 0.55, 0, 0, 0.1) } // Hafslund manor
    // Moss and the island Jeløya, with the canal between them.
    ;[[-12.1, -13.3, 0.6, 0.85, 0.7, '#d8937a'], [-12.15, -14.3, 0.6, 0.6, 0.7, '#e8c79a'], [-13.05, -13.9, 0.7, 0.7, 0.6, '#efe6d2'], [-13, -12.9, 0.7, 0.6, 0.7, '#c9d1c8']].forEach(([x, z, w, h, d, c]) => kit.block(root, c as string, w as number, h as number, d as number, x as number, z as number, { y: G - 0.02 }))
    village(-13, -11.2, 1.9, 9, 31); village(-12.5, -20.6, 1.3, 6, 32); village(-15.8, -17.6, 1.9, 13, 33)
    kit.box(root, '#d8d2c6', 1.5, 0.08, 0.3, -13.8, G - 0.03, -16.45)
    // Halden, on both sides of the little river Tista. The bigger half is on the north bank.
    ;[[15.6, 6.6, 0.7, 0.7, 0.6, '#efe6d2'], [16.7, 7.25, 0.8, 0.8, 0.6, '#d8937a'], [17.8, 6.75, 0.7, 0.7, 0.6, '#e8c79a'], [16.6, 6.3, 0.5, 0.5, 0.5, '#f0d9a0']].forEach(([x, z, w, h, d, c]) => kit.block(root, c as string, w as number, h as number, d as number, x as number, z as number, { y: G - 0.02, turn: 0.35 }))
    village(16.6, 5.8, 2.2, 13, 41); village(18.4, 5.6, 1.6, 8, 42); village(17.8, 13.6, 1, 2, 43)
    for (const [x, z] of [[17.35, 8.2], [18.9, 7.7]]) { const t = kit.box(root, '#d8d2c6', 0.3, 0.07, 1.1, x, G + 0.04, z - 0.2); t.rotation.y = 0.35 }
    // Skjærhalden, the harbour at the end of the road, and cabins on the islands.
    ;[[1.75, 15.3], [1.15, 15.75], [0.7, 15.9], [1.9, 14.7], [-0.7, 14], [-8.3, 11.2], [-7.7, 12.9], [-9.2, 12.3], [-5.9, 11.7], [-4.3, 16.4], [3.55, 16.7], [3, 19.3], [5.5, 11.4], [-0.4, 17.3]].forEach(([x, z], i) => home(x, z, [2, 0, 1, 3, 8, 2, 14, 5, 11, 2, 2, 7, 1, 2][i] + 300, up(x, z) - 0.03, 0.85))
    { homes.push([0.35, 13.7]); const g = kit.group(root, 0.35, up(0.35, 13.7) - 0.03, 13.7); kit.house(g, '#d8d2c6', 0, 0, { w: 0.42, d: 0.8, h: 0.34, roof: slate, pitch: 0.9, chimney: false }); kit.box(g, '#6b4a3a', 0.16, 0.3, 0.16, 0, 0.6, 0.2); kit.cone(g, '#6b4a3a', 0.13, 0.35, 0, 0.88, 0.2, 4) } // the stone church from the Middle Ages
    kit.box(root, wood, 1, 0.07, 0.2, 2.65, 0.14, 15.55); kit.boat(root, 2.9, 15.2, { len: 0.7, color: '#fffdf6', turn: 1.2, y: 0.03 }).userData.live = false; kit.boat(root, 2.75, 15.95, { len: 0.8, color: '#3b7ea1', turn: 1.8, y: 0.03 }).userData.live = false

    const clear = (x: number, z: number) => !land(x, z, 0.35) || !free(x, z) || homes.some(([a, b]) => Math.hypot(a - x, b - z) < 0.7) || (Math.abs(shelf(x, z) - SHELF / 2) < SHELF * 0.42 && x < 9)
    const fields = (x: number, z: number) => [[-9.6, -10, 1.3], [-7.6, -9.4, 1.2], [-5.8, -9.4, 1.1], [-5.2, -7.6, 1.2], [-7.4, -7.5, 1.2], [-3.4, -8.6, 1.2], [0.4, -2.4, 1.3], [2.3, -0.8, 1.2], [4.6, -3.6, 1.2], [6.6, -3.9, 1.2], [7.6, -1.9, 1.1], [-1.6, 2.2, 1.2], [3.6, 2.6, 1.1], [11, 0.9, 1], [14.8, 3.4, 1.2], [17, 4.4, 1.1], [-12, -12.4, 1.2], [9.2, -3, 0.7], [-10.5, -9, 0.7], [13.4, 4.8, 0.6], [-9, -5.6, 0.7], [7.2, -9, 0.6], [1.6, -11.4, 0.6]].some(([a, b, r]) => Math.hypot(a - x, b - z) < r)
    const woods = (x: number, z: number, r: number, n: number, seed: number, s = 0.8, kind: (p: T.Object3D, x: number, z: number, h: number, y: number) => unknown = kit.spruce) => kit.forest(root, x, z, r, n, { height: up, size: s, seed, kind, skip: (a, b) => clear(a, b) || fields(a, b) })
    woods(-3, -17.5, 6.5, 150, 1, 0.85); woods(-10.6, -7, 2.7, 34, 2); woods(18.5, -1, 6.5, 150, 3, 0.85); woods(15, -11, 8, 190, 4, 0.85); woods(-8.5, -20.5, 3.5, 40, 5); woods(1.2, 4.4, 3, 40, 6); woods(9.6, 20, 5.5, 90, 7); woods(14, 18, 3.5, 34, 8); woods(22, 9.5, 3.4, 34, 9); woods(21, 13, 4, 26, 10); woods(11.8, -2, 3, 34, 11); woods(-16, -17.5, 2.4, 18, 12); woods(-7.9, 6.4, 1.9, 24, 13); woods(-12.4, -3.8, 2.6, 24, 14); woods(0.3, 14.8, 1.8, 26, 15, 0.65); woods(-8.7, 12, 1.6, 16, 16, 0.65); woods(-4.4, 15.9, 1, 5, 17, 0.6); woods(8.6, -19, 3, 24, 18); woods(3, 6.4, 1.5, 12, 19, 0.7); woods(9, 7.4, 1.2, 8, 20)
    woods(-16.1, -2.1, 2, 16, 21, 0.7); woods(-1, 0, 3.5, 12, 31, 0.75, kit.tree); woods(4, -1, 3.5, 14, 32, 0.75, kit.tree); woods(-6, -8, 4.5, 18, 33, 0.75, kit.tree); woods(-10, -2, 3, 12, 34, 0.75, kit.tree); woods(16.5, 6, 2.6, 10, 35, 0.7, kit.tree); woods(2.5, -13, 3, 9, 36, 0.7, kit.tree)
    // Bare rock and open sea outside the islands.
    ;[[-11.5, 14.6, 0.7], [-10.6, 15.8, 0.45], [-6.2, 17.4, 0.85], [-12.4, 9.2, 0.5], [-16.2, 2.6, 0.5], [-14.6, 3.6, 0.35], [-5.4, 18.6, 0.4], [0.9, 20.2, 0.6], [1.3, 21.4, 0.35], [4.2, 21.8, 0.5], [-16.4, -7.6, 0.6], [-3.4, 8.3, 0.4], [-0.9, 9, 0.5], [2, 10.2, 0.55], [7.6, 9.4, 0.5], [-13.6, 18, 0.5], [-3, 11.6, 0.35], [3.7, 13.4, 0.4]].forEach(([x, z, r], i) => skerry(root, x, z, r, 0.16 + 0.1 * dice(i, 2), r > 0.44 ? 0.5 : 0, i))

    // ---------- the Old Town of Fredrikstad ----------
    const STAR: P2[] = [[-1.65, -1.75], [-1.15, -2.15], [-0.35, -1.95], [-0.25, -1.3], [0.75, -1.05], [0.85, -1.65], [1.75, -1.55], [1.85, -0.7], [1.25, -0.55], [1.25, 0.5], [1.85, 0.65], [1.75, 1.5], [0.85, 1.6], [0.75, 1], [-0.25, 1.25], [-0.35, 1.9], [-1.15, 2.1], [-1.65, 1.7]]
    const town = kit.live(root, -3.9, G, 1.8), fort = kit.group(town), river1 = -1.65
    town.scale.setScalar(1.1)
    const west = (o: P2[], x: number) => o.map(([a, b]): P2 => [Math.max(a, x), b])
    kit.area(fort, '#a9c983', west(wider(STAR, 0.72), river1), { soft: false, y: -0.02, h: 0.045 }); kit.area(fort, calm, west(wider(STAR, 0.5), river1), { soft: false, h: 0.045 })
    { // the ramparts: a ring of grass with stone at its foot
      const ringOf = (o: P2[], i: P2[], h: number, c: string) => { const v = ([a, b]: P2) => new T.Vector2(a, -b), s = new T.Shape(o.map(v)); s.holes.push(new T.Path(i.map(v))); kit.mesh(fort, new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }).rotateX(-Math.PI / 2), c) }
      ringOf(wider(STAR, 0.05), wider(STAR, -0.3), 0.16, '#9b958c'); ringOf(STAR, wider(STAR, -0.27), 0.36, '#7fb05c'); ringOf(wider(STAR, -0.12), wider(STAR, -0.27), 0.4, '#a6c980')
    }
    kit.area(fort, '#cfc4b0', wider(STAR, -0.28), { soft: false, h: 0.06 })
    const cottages = ['#f0c763', '#fffdf6', '#c8604a', '#e9b98a', '#8fb0a8', '#f7f1df', '#d98e62', '#e3d28a']
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (!(i === 1 && j === 1)) kit.house(fort, cottages[(i * 3 + j * 5) % 8], -1.12 + i * 0.5, -0.86 + j * 0.56, { w: 0.34, d: 0.42, h: 0.26, y: 0.06, turn: (i + j) % 2 ? Math.PI / 2 : 0, roof: (i + j) % 3 ? tile : slate, pitch: 0.6 })
    kit.house(fort, '#e9d9a8', -0.62, -1.42, { w: 0.4, d: 0.62, h: 0.34, y: 0.06, turn: Math.PI / 2, roof: '#8c9a94', pitch: 0.8, chimney: false }); kit.box(fort, '#e9d9a8', 0.2, 0.62, 0.2, -1, 0.06, -1.42); kit.cone(fort, '#5f9a86', 0.17, 0.45, -1, 0.68, -1.42, 4) // the church
    kit.disk(fort, '#a39d95', 0.09, 0.12, -0.62, 0.06, -0.3); kit.lathe(fort, '#5d7a70', [[0, 0], [0.05, 0], [0.045, 0.13], [0.02, 0.17], [0.03, 0.22], [0, 0.25]], -0.62, 0.18, -0.3, 8) // King Frederik II on the square
    for (const [x, z] of [[0.85, -0.6], [0.95, 0.35], [-1.35, 1.35], [0.5, 0.85]]) kit.tree(fort, x, z, 0.4, 0.05)
    // The gate on the land side, with a drawbridge that still can.
    kit.box(fort, '#9b958c', 0.42, 0.42, 0.34, 1.12, 0, 0); kit.box(fort, '#3a2f35', 0.44, 0.24, 0.17, 1.12, 0.02, 0); kit.box(fort, tile, 0.46, 0.06, 0.38, 1.12, 0.42, 0)
    kit.path(fort, '#cfc4b0', [[1.72, 0], [2.4, -0.1], [2.9, -0.75]], 0.2, { y: 0.045 })
    const draw = kit.live(town, 1.32, 0.09, 0); kit.box(draw, wood, 0.46, 0.035, 0.22, 0.23, -0.02, 0); for (const s of [-1, 1]) kit.rod(draw, '#33394a', [0.02, 0.02, s * 0.1], [0.44, 0.02, s * 0.1], 0.012)
    const guns = ([[1.45, -1.2, 0.55, 0.62], [1.45, 1.15, 0.55, -0.62], [-0.75, -1.8, 0, 0], [-0.75, 1.75, 0, 0]] as number[][]).map(([x, z]) => { const g = kit.live(town, x, 0.36, z); g.rotation.y = z < 0 ? -Math.PI / 2 + 0.05 : Math.PI / 2 - 0.05; const m = kit.live(g); kit.disk(m, '#2b2d36', 0.05, 0.3, 0, 0, 0, 0.035, 10).rotation.z = -Math.PI / 2; kit.box(m, wood, 0.16, 0.05, 0.12, 0.02, -0.06, 0); return { g, m } })
    guns[0].g.rotation.y = -1.05; guns[1].g.rotation.y = 1.05; guns[2].g.rotation.y = 1.9; guns[3].g.rotation.y = -1.9 // the two in the east look along the wall between them
    const squad = [0, 1, 2, 3, 4].map((i) => { const g = doll(town, '#2f5fa0', { trousers: '#e9d58a', hat: '#23283a' }); kit.rod(g, '#6d4630', [0.13, 0.1, 0.04], [0.13, 0.55, 0.04], 0.012); return g })
    const sights = [-1, 1].map((s) => { const g = kit.live(town, 1.5, 0.42, s * 1.15); for (let i = 0; i < 12; i++) kit.ball(g, '#e8402f', 0.028, 0.1 + i * 0.03, -0.012 * i, -s * i * 0.095); return g })
    const attack = [2.7, 3.2]
    act('oldtown', town, {
      seconds: 10,
      cues: [
        [0.2, () => sound.tune('55:.5 55:.5 60:.5 55:.5 55:.5 60', { voice: 'wood', bpm: 170, vol: 0.14 })], [1.3, () => sound.glide(160, 90, { dur: 0.8, type: 'sawtooth', vol: 0.05 })],
        [3.3, () => { sound.note(79, { voice: 'glass' }); sound.note(79, { voice: 'glass', delay: 0.4 }) }],
        ...[4.4, 4.9, 5.4].map((s, i): [number, () => void] => [s, () => { sound.hiss({ from: 500, to: 70, dur: 0.5, vol: 0.28 }); sparks.burst(spot(guns[i % 2].g, 0.35, 0.05, 0), { n: 16, colors: ['#ffffff', '#d8d4cc', '#ffd76a'], up: 0.7, speed: 0.7, gravity: -0.4, size: 0.09 }) }]),
        [6.1, () => sound.tune('72:.4 70:.4 67:.4 65:.4 60:.8', { voice: 'wood', bpm: 200 })], [8.2, () => sound.glide(90, 160, { dur: 0.7, type: 'sawtooth', vol: 0.05 })],
      ],
      play(t) {
        draw.rotation.z = 1.25 * hold(t, 1.2, 2.2, 8, 9)
        const near = ramp(t, 0.3, attack[0]), flee = ramp(t, 5.8, 8.4)
        squad.forEach((g, i) => {
          size(g, t > 0 ? 0.95 * part(t, 0, 0.3) * (1 - ramp(t, 8.1, 8.6)) : 0)
          g.position.set(lerp(3.1, 2.05, near) + flee * 1.1, 0.03 + 0.04 * Math.abs(Math.sin(t * 11 + i)) * (near < 1 || flee > 0 ? 1 : 0) + 0.12 * hop(t, 4.4, 4.7), (i - 2) * 0.24 + flee * (i - 2) * 0.25)
          g.rotation.y = -Math.PI / 2 + Math.PI * ramp(t, 5.5, 5.8) + 0.9 * Math.sin(t * 5 + i) * hold(t, 3.2, 3.5, 5.2, 5.5) // which wall is safe? none of them
        })
        sights.forEach((g) => { const k = ramp(t, 3.2, 3.9) * (1 - ramp(t, 5.8, 6.2)); g.visible = k > 0.01; g.scale.set(k || 0.01, 1, k || 0.01) })
        guns.forEach(({ m }, i) => (m.position.x = -0.1 * [4.4, 4.9, 5.4].reduce((v, s, j) => v + (j % 2 === i ? hop(t, s, s + 0.3) : 0), 0)))
      },
      focus: 0.16, look: [0.9, 0.3, 0.1], photo: 4.95,
    })
    // Isegran, the islet in the river, and Kongsten, a small fort on a rock outside the walls.
    kit.area(root, pink2, [[-7.3, 2.6], [-6.7, 2.4], [-6.55, 3.3], [-6.8, 4], [-7.05, 3.4]], { h: 0.18 }); kit.area(root, turf, [[-7.15, 2.7], [-6.8, 2.6], [-6.65, 3.3], [-6.8, 3.8], [-7, 3.3]], { h: 0.24 }); kit.house(root, '#b8402f', -6.85, 3.05, { w: 0.24, d: 0.42, h: 0.22, y: 0.23, roof: slate, chimney: false })
    { const g = kit.group(root, -1.1, G, 3.6); kit.lathe(g, '#a39d95', [[0.55, 0], [0.42, 0.3], [0, 0.3]], 0, 0, 0, 9); kit.disk(g, '#c9c2b6', 0.34, 0.2, 0, 0.3, 0, 0.32, 8); kit.disk(g, '#7fb05c', 0.29, 0.03, 0, 0.5, 0, 0.29, 8); kit.house(g, white, 0, 0, { w: 0.2, d: 0.3, h: 0.16, y: 0.5, roof: tile, chimney: false }) }
    // The high steel bridge from 1957.
    { const g = kit.group(root, -5, 0, -3.1), y = 1.05, steel = '#8fa7a0'; g.rotation.y = -0.72
      kit.box(g, '#b9b2a6', 2.6, 0.08, 0.44, 0, y, 0)
      for (const s of [-1, 1]) { const m = kit.box(g, '#b9b2a6', 1.75, 0.08, 0.44, s * 2.08, y / 2 + 0.17, 0); m.rotation.z = -s * 0.45; for (const x of [1.25, 1.9]) kit.box(g, '#c9c2b6', 0.12, x < 1.5 ? y : 0.68, 0.36, s * x, 0, 0) }
      for (const s of [-1, 1]) { const hoop = Array.from({ length: 9 }, (_, i): P3 => [(-1 + i / 4) * 1.3, y - 0.35 + 1.15 * Math.sin((i / 8) * Math.PI), s * 0.2]); kit.tube(g, steel, hoop, 0.045); for (let i = 1; i < 8; i++) if (hoop[i][1] > y) kit.rod(g, steel, [hoop[i][0], y, s * 0.2], hoop[i], 0.016) }
      for (let i = 2; i < 7; i++) { const x = (-1 + i / 4) * 1.3, h = y - 0.35 + 1.15 * Math.sin((i / 8) * Math.PI); kit.rod(g, steel, [x, h, -0.2], [x, h, 0.2], 0.022) } }

    // ---------- Fredriksten ----------
    const keepY = up(19.3, 11.7), castle = kit.live(root, 19.3, keepY - 0.12, 11.7), stone = '#b7b0a5', stone2 = '#938c83'
    {
      const walls: P2[] = [[-1.05, -0.35], [-0.75, -0.85], [-0.1, -0.7], [0.35, -1.05], [0.95, -0.75], [0.9, -0.1], [1.15, 0.4], [0.6, 0.85], [0.05, 0.6], [-0.45, 0.95], [-1, 0.6], [-0.85, 0.1]]
      kit.area(castle, stone2, wider(walls, 0.34), { soft: false, y: -0.85, h: 0.9 }); kit.area(castle, '#7fb05c', wider(walls, 0.24), { soft: false, y: 0, h: 0.09 })
      kit.area(castle, stone, walls, { soft: false, h: 0.42 }); kit.area(castle, '#8fb96c', wider(walls, -0.14), { soft: false, h: 0.45 }); kit.area(castle, '#cfc4b0', [[-0.5, -0.3], [0.5, -0.35], [0.5, 0.3], [-0.45, 0.35]], { h: 0.47 })
      kit.house(castle, '#f0c763', -0.1, -0.3, { w: 0.34, d: 0.9, h: 0.3, y: 0.45, turn: Math.PI / 2, roof: tile }); kit.house(castle, white, 0.62, 0.1, { w: 0.3, d: 0.62, h: 0.3, y: 0.45, roof: tile })
      kit.box(castle, white, 0.24, 0.6, 0.24, 0.42, 0.45, -0.42); kit.cone(castle, '#5f9a86', 0.2, 0.26, 0.42, 1.05, -0.42, 4).rotation.y = Math.PI / 4; kit.box(castle, kit.lit('#fff6df'), 0.12, 0.12, 0.26, 0.42, 0.85, -0.42) // the clock tower
      kit.box(castle, '#3a2f35', 0.2, 0.26, 0.06, -0.62, 0.1, 0.8).rotation.y = -0.6; kit.flag(castle, -0.55, 0.45, 0.45, { h: 1.05 })
      kit.lathe(root, stone, [[0.42, 0], [0.38, 0.34], [0.3, 0.34], [0.3, 0.26], [0, 0.26]], 21.4, up(21.4, 12.9) - 0.1, 12.9, 10); kit.lathe(root, stone, [[0.36, 0], [0.33, 0.3], [0.26, 0.3], [0.26, 0.22], [0, 0.22]], 21.5, up(21.5, 10.5) - 0.1, 10.5, 10) // forts further out
    }
    // The quarter between the river and the hill, where the show takes place.
    const lots: P2[] = [[-2.95, -2.15], [-2.15, -2.6], [-2.5, -1.4], [-2.7, -0.5], [-1.3, -2.75], [-2.2, 0.35]]
    const quarter = kit.live(root, 19.3, 0, 11.7), still = kit.live(quarter)
    const lotY = (x: number, z: number) => up(19.3 + x, 11.7 + z) - 0.04
    const cottage = (p: T.Object3D, i: number, x = 0, y = 0, z = 0, dark = false) => kit.house(p, dark ? '#2d2628' : [white, '#f0c763', '#d98e62', barn, '#dfe6df', '#e9b98a'][i], x, z, { w: 0.46, d: 0.54, h: 0.36, y, turn: 0.5 + i * 0.4, roof: dark ? '#1f1b1f' : i % 2 ? tile : slate })
    lots.forEach(([x, z], i) => cottage(still, i, x, lotY(x, z), z))
    const plots = lots.map(([x, z], i) => {
      const g = kit.live(quarter, x, lotY(x, z), z), fresh = kit.live(g), ruin = kit.live(g), fire = kit.live(g, 0, 0.12, 0)
      cottage(fresh, i); for (const [a, b] of [[-0.18, -0.2], [0.18, -0.2], [-0.18, 0.2], [0.18, 0.2]]) kit.rod(ruin, '#2d2628', [a, 0, b], [a * 0.8, 0.24 + 0.14 * dice(a, b + i), b * 0.8], 0.025); kit.box(ruin, '#7d5a4e', 0.1, 0.5, 0.1); kit.box(ruin, '#3a3234', 0.42, 0.04, 0.48)
      for (const [a, b, h] of [[0, 0, 0.75], [-0.16, 0.14, 0.5], [0.16, -0.1, 0.55]]) { kit.cone(fire, kit.lit('#ff7a2a'), 0.15, h, a, 0, b, 7); kit.cone(fire, kit.lit('#ffe27a'), 0.085, h * 0.6, a, 0, b + 0.06, 7) }
      return { fresh, ruin, fire, at: 1.7 + i * 0.35 }
    })
    const citizens = ['#a8433a', '#3b7ea1', '#c9a14f', '#6b7a55'].map((c, i) => { const g = doll(quarter, c, i % 2 ? { skirt: '#5b4a6b', hair: '#e0b04a' } : { hat: '#3a2f35' }); const f = kit.live(g, 0.13, 0.3, 0.05); kit.rod(f, wood, [0, -0.12, 0], [0, 0.16, 0], 0.016); kit.cone(f, kit.lit('#ff9a3a'), 0.05, 0.16, 0, 0.14, 0, 6); return { g, f } })
    const raiders = [0, 1, 2, 3].map(() => { const g = doll(quarter, '#2f5fa0', { trousers: '#e9d58a', hat: '#23283a' }); kit.rod(g, '#6d4630', [0.13, 0.1, 0.04], [0.13, 0.55, 0.04], 0.012); return g })
    const ways = citizens.map((_, i) => curve([[lots[i][0] - 0.1, 0, lots[i][1] + 0.55], [-1.8 + i * 0.12, 0, -1.5], [-1.6, 0, -0.5 + i * 0.1], [-1.25, 0, 0.4]]))
    const foot = (g: T.Object3D) => (g.position.y = up(19.3 + g.position.x, 11.7 + g.position.z) + 0.02)
    act('fortress', quarter, {
      seconds: 12, solo: true, // the town burns for most of it
      cues: [
        [0.2, () => sound.tune('48:.5 48:.5 48:.5 48:.5 48:.5 48:.5', { voice: 'wood', bpm: 200, vol: 0.18 })],
        ...plots.map((p): [number, () => void] => [p.at, () => { sound.hiss({ from: 700, to: 1700, dur: 0.9, vol: 0.14 }) }]),
        [4.6, () => sound.hiss({ from: 900, to: 500, dur: 3, vol: 0.13 })], [5.6, () => sound.tune('60:.5 58:.5 55:.5 51', { voice: 'brass', bpm: 150 })],
        ...plots.map((_, i): [number, () => void] => [8.6 + i * 0.25, () => sound.note(60 + i * 2, { voice: 'wood', dur: 0.2 })]),
        [10.4, () => sound.tune('67:1 67:.5 65:.5 64:.5 65:.5 67:2', { voice: 'brass', bpm: 170, vol: 0.09 })], // how the anthem begins
      ],
      play(t) {
        still.visible = t <= 0
        plots.forEach(({ fresh, ruin, fire, at }, i) => {
          const burn = hold(t, at, at + 0.7, 5.6 + i * 0.2, 7 + i * 0.2), gone = ramp(t, at + 1.2, at + 3), back = part(t, 8.6 + i * 0.25, 9 + i * 0.25)
          size(fire, burn * (1.5 + 0.25 * Math.sin(t * 15 + i * 2)))
          fresh.visible = t > 0 && (gone < 1 || back > 0); fresh.scale.y = Math.max(0.01, back > 0 ? pop(back) : 1 - 0.95 * gone)
          size(ruin, t > 0 ? ramp(t, at + 0.9, at + 1.6) * (1 - ramp(t, 8.4 + i * 0.25, 8.7 + i * 0.25)) : 0)
        })
        citizens.forEach(({ g, f }, i) => {
          sail(g, ways[i], ramp(t, 2 + i * 0.4, 5.4 + i * 0.4)); g.rotation.y += Math.PI / 2; foot(g); g.position.y += 0.04 * Math.abs(Math.sin(t * 12 + i))
          size(g, t > 0 ? 1.1 * part(t, 0, 0.3) * (1 - ramp(t, 5.3 + i * 0.4, 5.8 + i * 0.4)) : 0); f.rotation.x = 0.9 * hold(t, 1 + i * 0.35, 1.4 + i * 0.35, 1.9 + i * 0.35, 2.3 + i * 0.35)
        })
        raiders.forEach((g, i) => {
          const k = ramp(t, 0.6, 3.2), back = ramp(t, 5.4, 8)
          size(g, t > 0 ? 1.1 * part(t, 0.4, 0.8) * (1 - ramp(t, 7.4, 8)) : 0)
          g.position.set(lerp(-5.2, -3.9, k) - back * 1.4 + (i - 1.5) * 0.28, 0, lerp(-4.2, -4, k) - back * 0.2); g.position.y = G + 0.03 + 0.05 * Math.abs(Math.sin(t * 11 + i)) * (k < 1 || back > 0 ? 1 : 0)
          g.rotation.y = lerp(1.4, 0.5, ramp(t, 3, 3.4)) - 2 * ramp(t, 5, 5.4)
        })
      },
      focus: 0.17, look: [-2, 0.9, -1.3], photo: 4.2,
    })

    // ---------- Sarpsfossen ----------
    const falls = kit.live(root, 5.75, 0, -8.1), lip = G + SHELF + 0.05
    for (const [x, z, w, h, d, t] of [[-1, -0.35, 0.7, 1.25, 0.8, 0.3], [-1.3, 0.05, 0.5, 0.75, 0.6, 0.8], [1.1, -0.35, 0.8, 1.3, 0.7, -0.2], [1.25, 0.2, 0.5, 0.8, 0.5, 0.4], [0.05, 0.3, 0.3, 0.5, 0.35, 0.5]]) kit.box(falls, stone2, w, h, d, x, 0, z).rotation.y = t
    const sheet = (p: T.Object3D, c: Paint, w: number, x: number, out: number, push = 0) => { const prof: [number, number][] = [[-0.62, lip + 0.02], [-0.42, lip], [-0.3, lip - 0.16], [-0.2, lip - 0.5], [0.05, lip - 0.75], [0.12, lip - 1.2], [0.3 + push, 0.03]], pos: number[] = [], ix: number[] = []; prof.forEach(([z, y], i) => { for (const s of [-1, 1]) pos.push(x + (s * w) / 2, y + out, z + out); if (i) { const k = i * 2; ix.push(k - 2, k, k - 1, k - 1, k, k + 1) } }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); return kit.mesh(p, g, c) }
    sheet(falls, '#8fcfe2', 1.45, 0, 0); for (let i = 0; i < 6; i++) sheet(falls, '#e9f7fa', 0.09 + 0.06 * dice(i, 3), -0.6 + i * 0.24, 0.02 + 0.01 * dice(i, 8))
    const flood = kit.live(falls, 0, 0, 0); sheet(flood, '#ffffff', 1.5, 0, 0.12, 0.3); for (let i = 0; i < 4; i++) sheet(flood, '#cdeaf2', 0.12, -0.5 + i * 0.34, 0.15, 0.3)
    const drops = Array.from({ length: 12 }, (_, i) => { const g = kit.live(falls); kit.ball(g, '#ffffff', 0.08 + 0.05 * dice(i, 2), 0, 0, 0, 0.12, 0.05); return g })
    const foam = Array.from({ length: 7 }, (_, i) => { const g = kit.live(falls, -0.75 + i * 0.25, 0.04, 0.45 + 0.2 * dice(i, 4)); kit.ball(g, '#ffffff', 0.15 + 0.07 * dice(i, 6), 0, 0, 0, 0.08); return g })
    every((t) => { const wild = flood.visible ? 1.9 : 1; drops.forEach((g, i) => { const k = (t * 0.8 * wild + dice(i, 1)) % 1; g.position.set(-0.6 + 1.2 * dice(i, 7), lip - 1.3 * k * k - 0.05, lerp(-0.3, 0.35, k) + 0.06); g.scale.setScalar(wild * (0.6 + 0.6 * k)) }); foam.forEach((g, i) => g.scale.setScalar(wild * (0.8 + 0.3 * Math.sin(t * 5 + i * 2)))) })
    // The pool that the falls fill in the time it takes to say so.
    const pool = kit.live(falls, 0.55, 0.45, 2.1)
    kit.box(pool, '#e9eef0', 2.3, 0.1, 1.2); for (const [w, d, x, z] of [[2.3, 0.1, 0, 0.55], [2.3, 0.1, 0, -0.55], [0.1, 1.2, 1.1, 0], [0.1, 1.2, -1.1, 0]]) kit.box(pool, '#ffffff', w, 0.52, d, x, 0, z)
    const fill = kit.live(pool, 0, 0.1, 0); kit.box(fill, '#3fb4dc', 2.1, 0.36, 1)
    const swimmers = kit.live(pool); for (let i = 0; i < 3; i++) kit.tube(swimmers, i % 2 ? '#ffd23f' : '#e8402f', [[-1.05, 0, -0.3 + i * 0.3], [0, 0, -0.3 + i * 0.3], [1.05, 0, -0.3 + i * 0.3]], 0.018)
    const divers = [0, 1].map((i) => { const g = kit.live(pool); kit.ball(g, skin, 0.075, 0.16, 0.03, 0); kit.ball(g, i ? '#e8402f' : '#1f62a8', 0.078, 0.155, 0.055, 0, 0.055); kit.ball(g, skin, 0.17, 0, -0.02, 0, 0.05, 0.08); return g })
    const hose = kit.live(falls); kit.tube(hose, '#cdeaf2', [[0.1, 1, 0.1], [0.35, 1.5, 0.7], [0.5, 1.3, 1.4], [0.55, 0.7, 2.05]], 0.13)
    const logs = [0, 1, 2, 3].map(() => { const g = kit.live(falls); kit.disk(g, '#9b6b45', 0.06, 0.62, 0, 0, 0, 0.06, 8).rotation.z = Math.PI / 2; g.children[0].position.x = 0.31; return g })
    const bells = [2.3, 3.4, 4.5, 5.6]
    act('falls', falls, {
      seconds: 11,
      cues: [
        [0.1, () => sound.hiss({ from: 300, to: 900, dur: 5, vol: 0.2 })], ...logs.map((_, i): [number, () => void] => [0.9 + i * 0.5, () => sound.note(45 + i * 2, { voice: 'wood', vol: 0.16 })]),
        ...bells.map((s, i): [number, () => void] => [s, () => sound.note(72 + i * 2, { voice: 'glass' })]),
        [6.65, () => { sound.tune('79:.5 84', { voice: 'brass', bpm: 170 }); splash(spot(pool, 0, 0.5, 0), 40) }], [7.7, () => splash(spot(pool, -0.3, 0.5, 0.15), 16)], [8.2, () => splash(spot(pool, 0.3, 0.5, -0.15), 16)],
      ],
      play(t) {
        const wild = hold(t, 0.1, 1, 8.8, 9.8), show = hold(t, 1.2, 1.8, 9.8, 10.6)
        flood.visible = wild > 0.02; flood.scale.set(1, Math.max(0.01, wild), 1); flood.position.y = (1 - wild) * -0.02
        logs.forEach((g, i) => { const k = part(t, 0.6 + i * 0.5, 2 + i * 0.5), a = part(k, 0, 0.4), b = part(k, 0.4, 0.75), c = part(k, 0.75, 1); g.visible = k > 0 && k < 1; g.position.set(-0.7 + i * 0.32, lerp(lip + 0.08, 0.05, b * b), lerp(-1.4, -0.4, a) + 0.75 * b + 1.1 * c); g.rotation.set(0, Math.PI / 2 - 1.3 * c, -1.3 * hop(b, 0, 1)) })
        size(pool, show); hose.visible = t > 2 && t < 6.7
        const level = ramp(t, 2.3, 6.6) * (1 - ramp(t, 9.4, 9.9)); fill.visible = level > 0.01; fill.scale.y = Math.max(0.01, level); swimmers.position.y = 0.12 + 0.36 * level; swimmers.visible = level > 0.3
        divers.forEach((g, i) => { const s = i ? -1 : 1, k = part(t, 7.1 + i * 0.5, 7.7 + i * 0.5), go = part(t, 7.7 + i * 0.5, 9.5); g.visible = k > 0 && t < 9.6; g.position.set(s * (lerp(-1.3, -0.4, k) + 1.1 * go), 0.5 + 0.7 * hop(k, 0, 1) + 0.02 * Math.sin(t * 14), i ? -0.15 : 0.15); g.rotation.set(0, i ? Math.PI : 0, k < 1 ? 0.8 - 1.6 * k : 0) })
      },
      focus: 0.15, look: [0.2, 0.9, 0.9], photo: 6.2,
    })

    // ---------- Borregaard ----------
    const mill = kit.live(root, 2.5, G, -8.75), works = kit.group(mill)
    works.rotation.y = 0.1
    for (const [x, z, w, h, d, c] of [[-1, 0, 0.8, 0.7, 0.8, '#b9624a'], [-0.3, -0.1, 0.5, 1.15, 0.6, '#d9dee0'], [0.3, 0.1, 0.6, 0.55, 0.7, '#b9624a'], [0.95, -0.1, 0.5, 0.8, 0.5, '#e9e2d2']] as [number, number, number, number, number, string][]) kit.block(works, c, w, h, d, x, z, { roof: '#6f7d78' })
    for (const x of [-0.45, -0.15]) kit.disk(works, '#cfd6d8', 0.11, 0.5, x, 1.2, -0.1)
    kit.disk(works, '#a9583f', 0.12, 2.3, 0.62, 0, -0.35, 0.08, 14); kit.disk(works, '#fffdf6', 0.085, 0.12, 0.62, 2.12, -0.35, 0.082, 14)
    for (let i = 0; i < 9; i++) { const m = kit.disk(works, i % 2 ? '#9b6b45' : '#b58358', 0.055, 0.6, -1.55 + (i % 4) * 0.115 + (i > 3 ? 0.06 : 0) + (i > 6 ? 0.06 : 0), 0.06 + (i > 3 ? 0.1 : 0) + (i > 6 ? 0.1 : 0), 0.3, 0.055, 8); m.rotation.x = Math.PI / 2 }
    const fir = kit.live(mill, -1.75, 0, 0.75); kit.spruce(fir, 0, 0, 1.1)
    const lorry = kit.live(mill, 0.4, 0, 0.75), bun = kit.live(lorry, 0, 0.24, 0)
    kit.disk(lorry, '#ffffff', 0.62, 0.05, 0, 0.12, 0); kit.disk(lorry, '#d8d2c6', 0.4, 0.13, 0, 0, 0, 0.46)
    kit.ball(bun, '#d99a52', 0.48, 0, 0.08, 0, 0.26, 0.48); kit.ball(bun, '#fff8ea', 0.4, 0, 0.17, 0, 0.21, 0.4); kit.ball(bun, '#ffd23f', 0.22, 0, 0.27, 0, 0.16, 0.22); for (let i = 0; i < 22; i++) { const a = i * 2.4, r = 0.24 + 0.12 * dice(i, 3); kit.box(bun, '#ffffff', 0.05, 0.02, 0.02, Math.cos(a) * r, 0.31 - r * 0.16, Math.sin(a) * r).rotation.y = a }
    const eaters = [doll(mill, '#e9b23b', { skirt: '#3b7ea1', hair: '#e0b04a' }), doll(mill, '#3f9a94', { hair: '#2b2024' })]
    const puff = (big = 1, colors = ['#ffffff', '#eef2f4']) => sparks.burst(spot(works, 0.62, 2.35, -0.35), { n: Math.round(9 * big), colors, up: 0.9, speed: 0.22, gravity: -0.5, life: 1.8, size: 0.1 })
    let smoke = 0
    secret('vanilla', mill, {
      seconds: 10,
      cues: [
        [0.3, () => sound.glide(120, 210, { dur: 1, type: 'sawtooth', vol: 0.06 })], [1.4, () => sound.glide(300, 900, { dur: 0.9 })], [2.4, () => { sound.note(40, { voice: 'wood', vol: 0.22 }); puff(2) }],
        ...[2.9, 3.4, 3.9, 4.4].map((s, i): [number, () => void] => [s, () => { sound.note(48 + (i % 2) * 5, { voice: 'wood' }); puff(1.4, ['#fff3c4', '#ffe9a0', '#ffffff']) }]),
        [5.2, () => { sound.tune('67:.5 71:.5 74:.5 79', { voice: 'glass', bpm: 190 }); sparks.burst(spot(lorry, 0, 0.6, 0), { n: 26, colors: ['#ffd23f', '#fff8ea', '#d99a52'] }) }], [7, () => sound.tune('72:.5 76', { voice: 'wood', bpm: 180 })],
      ],
      play(t) {
        const cut = ramp(t, 0.8, 1.3), fly = part(t, 1.4, 2.4)
        fir.visible = fly < 1 || t > 9.2
        fir.position.set(lerp(-1.75, 0.62, t > 9 ? 0 : fly), t > 9 ? 0 : 1.7 * fly + 1.9 * hop(fly, 0, 1), lerp(0.75, -0.42, t > 9 ? 0 : fly)); fir.rotation.z = t > 9 ? 0 : -0.35 * cut - (Math.PI - 0.35) * fly
        fir.scale.setScalar(t > 9 ? 0.01 + pop(part(t, 9.3, 9.9)) * 0.99 : 1 - 0.55 * fly)
        works.scale.set(1 + 0.03 * Math.sin(t * 22) * hold(t, 2.4, 2.6, 4.8, 5), 1 + 0.05 * Math.sin(t * 22) * hold(t, 2.4, 2.6, 4.8, 5), 1)
        size(lorry, t > 5 ? 1.1 * pop(part(t, 5.1, 5.6)) * (1 - ramp(t, 9, 9.5)) : 0); bun.rotation.y = t * 0.8; bun.scale.setScalar(1 - 0.5 * ramp(t, 7.2, 8.8))
        eaters.forEach((g, i) => { size(g, t > 0 ? 1.15 * part(t, 5.9, 6.2) * (1 - ramp(t, 9.2, 9.6)) : 0); g.position.set(0.4 + (i ? 0.95 : -0.95), 0.06 * Math.abs(Math.sin(t * 9 + i)) * hold(t, 7, 7.2, 8.8, 9), 0.95); g.rotation.y = i ? -1.1 : 1.1; g.rotation.x = 0.22 * Math.max(0, Math.sin(t * 8 + i * 2)) * hold(t, 7, 7.2, 8.8, 9) })
      },
      idle(_, dt) { if ((smoke += dt) > 1.7) { smoke = 0; puff(0.6) } },
      focus: 0.14, look: [0, 1.1, 0.2], photo: 6.6,
    })

    // ---------- the rock carvings ----------
    const slab = kit.live(root, 6, G, 1.5)
    slab.rotation.y = -0.1
    { const o: P2[] = [[-1.5, 0.3], [-1.2, -0.7], [-0.2, -1], [1, -0.8], [1.5, 0], [1.1, 0.8], [0, 1], [-1.1, 0.9]]; kit.area(slab, '#8f8a84', wider(o, 0.12), { y: -0.05, h: 0.14 }) }
    const rock = kit.live(slab, 0, 0.12, 0.35); rock.rotation.x = -0.98 // tilted, so that you can read it from the south
    kit.cut(rock, '#a49e97', [[-1.35, 0], [-1.3, 0.75], [-0.9, 1.15], [0, 1.3], [0.95, 1.2], [1.35, 0.7], [1.3, 0]], 0.3, 0, -0.35, -0.16)
    kit.ball(slab, '#8f8a84', 1.2, 0, -0.05, -0.55, 0.62, 0.55)
    const red = '#a62b20', draught = (p: T.Object3D, k = 1, crew = 6) => {
      const g = kit.live(p), line = (pts: [number, number][], r = 0.02) => kit.tube(g, red, pts.map(([x, y]): P3 => [x * k, y * k, 0]), r)
      line([[-0.52, 0.16], [-0.44, 0.06], [-0.3, 0], [0.3, 0], [0.44, 0.06], [0.56, 0.24]]); line([[-0.42, 0.1], [0, 0.09], [0.42, 0.1]], 0.016); line([[0.42, 0.1], [0.5, 0.2], [0.46, 0.27]], 0.016); line([[-0.42, 0.1], [-0.52, 0.22], [-0.48, 0.3]], 0.016)
      const rowers = kit.live(g); for (let i = 0; i < crew; i++) kit.rod(rowers, red, [(-0.3 + (i * 0.6) / (crew - 1)) * k, 0.09 * k, 0], [(-0.3 + (i * 0.6) / (crew - 1)) * k, 0.21 * k, 0], 0.014)
      return { g, rowers }
    }
    const fleet = [draught(rock, 1, 7), draught(rock, 0.75, 5), draught(rock, 0.62, 4)], moor: [number, number][] = [[-0.55, 0.12], [0.55, 0.32], [-0.4, 0.55]]
    const wheel = kit.live(rock, 0.75, -0.08, 0.02); kit.ring(wheel, red, 0.13, 0.018); for (const a of [0, Math.PI / 2]) kit.rod(wheel, red, [-Math.cos(a) * 0.13, -Math.sin(a) * 0.13, 0], [Math.cos(a) * 0.13, Math.sin(a) * 0.13, 0], 0.014)
    const dancer = kit.live(rock, 0.02, 0.52, 0.02); { const l = (a: P3, b: P3) => kit.rod(dancer, red, a, b, 0.016); l([0, 0.1, 0], [0, 0.24, 0]); l([0, 0.1, 0], [-0.06, 0, 0]); l([0, 0.1, 0], [0.06, 0, 0]); l([0, 0.2, 0], [-0.1, 0.27, 0]); l([0, 0.2, 0], [0.1, 0.27, 0]); kit.ball(dancer, red, 0.03, 0, 0.28, 0) }
    for (const [x, y] of [[-1.05, 0.25], [-0.95, 0.4], [0.2, -0.12], [0.35, -0.16], [1.1, 0.55]]) kit.disk(rock, red, 0.03, 0.012, x, y, 0, 0.03, 8).rotation.x = Math.PI / 2
    const sun = kit.live(slab, 0, 0, 0); kit.ball(sun, kit.lit('#ffd447'), 0.3); kit.halo(sun, '#ffb03a', 2.4, 0, 0, 0, { always: true, strength: 0.5 }); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; kit.rod(sun, kit.lit('#ffb03a'), [Math.cos(a) * 0.36, Math.sin(a) * 0.36, 0], [Math.cos(a) * 0.48, Math.sin(a) * 0.48, 0], 0.025) }
    const carver = doll(slab, '#8a6a4a', { trousers: '#6b5238', hair: '#7a4a2c' }, -1.75, 0.95, 1.2); carver.scale.setScalar(1.05)
    act('carvings', slab, {
      seconds: 11,
      cues: [
        ...[0.2, 0.5, 0.8].map((s): [number, () => void] => [s, () => sound.note(84, { voice: 'wood', dur: 0.12, vol: 0.14 })]), [1.3, () => sound.tune('45:2 52:2 50:2 57:3', { voice: 'organ', bpm: 100, vol: 0.09 })],
        ...[2.5, 3.3, 4.1, 4.9, 5.7, 6.5, 7.3].map((s): [number, () => void] => [s, () => sound.note(43, { voice: 'wood', dur: 0.2, vol: 0.2 })]), [8, () => sound.tune('57:.5 60:.5 64', { voice: 'glass', bpm: 120 })],
      ],
      play(t) {
        const go = hold(t, 1.2, 2, 8.6, 9.6), r = ramp(t, 2, 8.4)
        fleet.forEach(({ g, rowers }, i) => {
          const [x, y] = moor[i], a = Math.PI * (1.12 - 1.24 * r) + (i - 1) * 0.36
          g.position.set(lerp(x, Math.cos(a) * 1.75, go), lerp(y, 0.3 + Math.sin(a) * 0.55, go) + 0.03 * Math.sin(t * 5 + i) * go, 0.02 + (0.55 + i * 0.12) * go)
          g.rotation.set(0.75 * go, 0, 0.1 * Math.sin(t * 4 + i) * go); g.scale.setScalar(1 + 0.3 * go); rowers.rotation.z = 0.35 * Math.sin(t * 7.8) * go
        })
        const w = Math.PI * (1.02 - 1.04 * r)
        wheel.position.set(lerp(0.75, Math.cos(w) * 1.9, go), lerp(-0.08, 0.35 + Math.sin(w) * 1.25, go), 0.02 + 0.25 * go); wheel.rotation.set(0.6 * go, 0, -t * 2.5 * go)
        size(sun, go * (0.7 + 0.5 * hop(t, 2, 8.6))); sun.position.set(Math.cos(w) * 2.3, 0.5 + Math.sin(w) * 1.9, -0.9); sun.rotation.z = -t
        dancer.position.y = 0.52 + 0.16 * Math.abs(Math.sin(t * 3.9)) * go; dancer.position.z = 0.02 + 0.3 * go; dancer.rotation.x = 0.8 * go
        carver.rotation.x = 0.3 * (hop(t, 0.1, 0.3) + hop(t, 0.4, 0.6) + hop(t, 0.7, 0.9))
      },
      focus: 0.13, look: [0, 0.95, 0.2], photo: 5.2,
    })
    { // Solbergtårnet, the lookout by the motorway
      const g = kit.group(root, 7.75, G, 1.35); kit.lathe(g, '#8a8f94', [[0.2, 0], [0.17, 1.5], [0.24, 1.6], [0.24, 1.75], [0, 1.75]], 0, 0, 0, 10); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; kit.rod(g, '#b9c0c4', [Math.cos(a) * 0.23, 0, Math.sin(a) * 0.23], [Math.cos(a + 0.6) * 0.21, 1.6, Math.sin(a + 0.6) * 0.21], 0.014) }
    }

    // ---------- Hvaler ----------
    const reef = kit.live(root, -2.4, 0, 21.4), buoy = kit.live(reef), deep = kit.live(reef)
    kit.disk(buoy, '#ffd23f', 0.13, 0.12); kit.rod(buoy, '#33394a', [0, 0.1, 0], [0, 0.55, 0], 0.02); kit.box(buoy, '#ffd23f', 0.13, 0.12, 0.13, 0, 0.5, 0); kit.ball(buoy, kit.glow('#fff2b8', '#fff7dd'), 0.045, 0, 0.67, 0)
    skerry(reef, -1.1, -1.3, 0.75, 0.24, 0.45, 5); skerry(reef, 1.2, -1.5, 0.45, 0.18, 0, 7)
    { // a cube cut out of the sea, dark at the bottom, with a garden in it
      kit.box(deep, '#3b4a5c', 3.1, 0.2, 1.7); kit.ball(deep, '#5b5f66', 1.2, -0.2, 0.15, -0.1, 0.32, 0.6)
      const branch = (x: number, y: number, z: number, h: number, c: string, seed: number) => { for (let i = 0; i < 7; i++) { const a = dice(i, seed) * TAU, l = 0.35 + 0.65 * dice(i, seed + 1), k: P3 = [x + Math.cos(a) * h * 0.55 * l, y + h * l, z + Math.sin(a) * h * 0.45 * l]; kit.rod(deep, c, [x, y, z], k, 0.035); kit.ball(deep, c, 0.065, ...k); for (const s of [-1, 1]) { const e: P3 = [k[0] + s * 0.1, k[1] + 0.12, k[2] + 0.05 * s]; kit.rod(deep, c, k, e, 0.022); kit.ball(deep, '#fff3ea', 0.04, ...e) } } }
      branch(-0.95, 0.25, 0.05, 0.6, '#ffffff', 1); branch(-0.4, 0.38, -0.15, 0.75, '#ff9d7a', 2); branch(0.2, 0.36, 0.1, 0.6, '#fff3ea', 3); branch(0.72, 0.28, -0.15, 0.7, '#ffb58f', 4); branch(1.15, 0.2, 0.2, 0.42, '#ffffff', 5)
      kit.box(deep, '#17507a', 3.1, 1.75, 0.05, 0, 0.2, -0.86); kit.box(deep, '#1d5f8c', 0.05, 1.75, 1.7, 1.55, 0.2, 0)
      kit.box(deep, kit.glass('#4aa3cf', 0.28), 3.1, 1.75, 1.7, 0, 0.2, 0); kit.box(deep, kit.water('#2580b4', '#8fd6e6'), 3.14, 0.04, 1.76, 0, 1.95, 0)
    }
    const redfish = [0, 1, 2].map((i) => { const g = kit.live(deep), c = ['#e8543a', '#ff7a52', '#e8543a'][i]; kit.ball(g, c, 0.15, 0, 0, 0, 0.085, 0.05); kit.cone(g, c, 0.07, 0.12, -0.24, 0, 0, 4).rotation.z = -Math.PI / 2; kit.cone(g, c, 0.05, 0.08, 0, 0.06, 0, 4); for (const s of [-1, 1]) { kit.ball(g, '#fff', 0.028, 0.09, 0.025, s * 0.04); kit.ball(g, '#1c1b26', 0.016, 0.1, 0.027, s * 0.062) } return g })
    const crab = kit.live(deep); kit.ball(crab, '#d2502f', 0.13, 0, 0.08, 0, 0.06, 0.09); for (const s of [-1, 1]) { kit.rod(crab, '#d2502f', [s * 0.1, 0.08, 0.05], [s * 0.2, 0.16, 0.12], 0.018); kit.ball(crab, '#d2502f', 0.045, s * 0.2, 0.18, 0.13); for (const z of [-0.06, 0, 0.06]) kit.rod(crab, '#d2502f', [s * 0.1, 0.07, z], [s * 0.19, 0, z * 1.6], 0.011); kit.ball(crab, '#1c1b26', 0.014, s * 0.04, 0.15, 0.06) }
    const diver = kit.live(deep, 0, 0, 0); kit.ball(diver, '#2b2d36', 0.2, 0, 0, 0, 0.075, 0.08); kit.ball(diver, skin, 0.075, 0.23, 0.04, 0); kit.ball(diver, '#2b2d36', 0.08, 0.21, 0.055, 0); kit.box(diver, '#8fd4ee', 0.03, 0.05, 0.09, 0.295, 0.03, 0); kit.disk(diver, '#ffd23f', 0.045, 0.24, 0.1, 0.09, 0).rotation.z = Math.PI / 2; for (const s of [-1, 1]) { kit.rod(diver, '#2b2d36', [-0.15, 0, s * 0.04], [-0.36, -0.03, s * 0.06], 0.03); kit.box(diver, '#ffd23f', 0.13, 0.015, 0.07, -0.42, -0.04, s * 0.07) }
    act('hvaler', reef, {
      seconds: 12,
      cues: [
        [0.2, () => sound.glide(90, 260, { dur: 1.6, type: 'triangle', vol: 0.12 })], [0.5, () => splash(spot(reef, -1, 0.1, 0.7))], [1.1, () => splash(spot(reef, 1, 0.1, 0.7))],
        ...[2.4, 3.2, 4, 5.2, 6.1, 7, 8.2].map((s, i): [number, () => void] => [s, () => sound.note([84, 79, 88, 81, 86, 91, 83][i], { voice: 'glass', dur: 0.9, vol: 0.08 })]),
        ...[3, 4.6, 6.2, 7.8].map((s): [number, () => void] => [s, () => { sound.glide(500, 900, { dur: 0.15, vol: 0.05 }); sparks.burst(diver.getWorldPosition(new T.Vector3()).add(new T.Vector3(0.1, 0.15, 0)), { n: 7, colors: ['#ffffff', '#bfeaf5'], up: 0.8, speed: 0.1, gravity: -0.7, size: 0.045, life: 0.9 }) }]),
        [10, () => splash(spot(reef, 0, 0.1, 0.6), 34)],
      ],
      play(t) {
        const k = hold(t, 0.2, 2, 9.4, 11.2)
        deep.visible = k > 0.005; deep.position.y = lerp(-2.15, 0.12, k); deep.position.z = 0.55
        buoy.position.set(-0.35, lerp(0, 2, k) + 0.02 * Math.sin(t * 3) * (t > 0 ? 1 : 0), lerp(0.4, 0.2, k))
        redfish.forEach((g, i) => { const a = t * (0.7 + i * 0.1) + i * 2.1; g.position.set(Math.cos(a) * 1.1, 1.1 + i * 0.18 + 0.08 * Math.sin(t * 2 + i), Math.sin(a) * 0.5); g.rotation.y = -a - Math.PI / 2; g.rotation.z = 0.1 * Math.sin(t * 9) })
        crab.position.set(-0.2 + 0.7 * Math.sin(t * 0.9), 0.3, 0.68); crab.rotation.z = 0.1 * Math.sin(t * 16)
        const s = ramp(t, 2, 9); diver.position.set(lerp(-1.2, 1.1, s), 1.45 - 0.35 * hop(t, 2.5, 8.5), 0.35); diver.rotation.z = -0.35 * Math.cos(Math.PI * s); diver.rotation.x = 0.1 * Math.sin(t * 6)
      },
      focus: 0.14, look: [0, 1.15, 0.4], photo: 5.4,
    })
    // Summer at the smooth rocks: towels, a dip, and a boat with too many people in it.
    const bathers = [[-0.35, 18.1, '#e8402f'], [0.05, 18, '#ffd23f'], [-6.3, 17.3, '#3f9a94']] as [number, number, string][]
    bathers.forEach(([x, z, c]) => { const y = x < -5 ? 0.24 : G; kit.box(root, c, 0.2, 0.015, 0.44, x, y, z); kit.ball(root, skin, 0.055, x, y + 0.05, z - 0.14); kit.ball(root, skin, 0.06, x, y + 0.04, z + 0.03, 0.04, 0.16) })
    { const g = kit.group(root, -1.35, G - 0.05, 18.35); kit.disk(g, white, 0.16, 0.42); kit.disk(g, '#d2322c', 0.17, 0.1, 0, 0.42, 0); kit.ball(g, kit.glow('#fff2b8', '#fff7dd'), 0.09, 0, 0.58, 0); kit.cone(g, '#d2322c', 0.14, 0.14, 0, 0.63, 0); kit.halo(g, '#ffe6a0', 2, 0, 0.6, 0, { strength: 0.7 }); kit.house(g, white, 0.5, 0, { w: 0.34, d: 0.42, h: 0.28, roof: tile }) } // Homlungen lighthouse
    { const g = kit.group(root, -4.7, G, 16.75); for (const [r, y] of [[0.17, 0], [0.13, 0.12], [0.09, 0.22], [0.05, 0.3]]) kit.ball(g, y ? '#a39d95' : stone2, r, 0, y + 0.05, 0, 0.09) } // a cairn, to steer by

    // ---------- the island that is not ----------
    const whale = kit.live(root, -9.2, 0, 18), body = kit.live(whale), hump = kit.live(body)
    kit.ball(hump, '#a48b7e', 1.15, 0, -0.1, 0, 0.44, 0.62); kit.ball(hump, '#a48b7e', 0.7, 0.85, -0.16, 0, 0.34, 0.5); kit.ball(hump, '#8fae66', 0.62, -0.1, 0.13, 0, 0.24, 0.36)
    kit.ball(hump, '#dccfc2', 0.95, 0.4, -0.3, 0, 0.35, 0.56); for (const s of [-1, 1]) { kit.ball(hump, '#fffdf6', 0.075, 1.2, -0.02, s * 0.36); kit.ball(hump, '#1c1b26', 0.045, 1.24, -0.01, s * 0.41) }
    kit.house(hump, barn, -0.3, 0, { w: 0.32, d: 0.4, h: 0.24, y: 0.33, roof: slate }); kit.spruce(hump, -0.62, 0.1, 0.45, 0.25); kit.spruce(hump, 0.1, -0.2, 0.38, 0.3); kit.flag(hump, 0.12, 0.33, 0.12, { h: 0.6 })
    const fluke = kit.live(body, -1.05, -0.2, 0); kit.ball(fluke, '#a48b7e', 0.4, -0.25, 0, 0, 0.16, 0.2); for (const s of [-1, 1]) kit.ball(fluke, '#8d766b', 0.18, -0.66, 0.08, s * 0.24, 0.05, 0.28).rotation.y = s * 0.5
    const camper = doll(hump, '#ffd23f', { trousers: '#3b7ea1', hair: '#e0b04a' }, 0.32, 0.2, 0.4); camper.position.y = 0.3; camper.scale.setScalar(0.8)
    secret('whale', whale, {
      seconds: 9,
      cues: [
        [0.2, () => { sound.glide(140, 90, { dur: 1.2, type: 'triangle', vol: 0.16 }); splash(spot(whale, 1, 0.1, 0)) }],
        ...[1.9, 3.5].map((s): [number, () => void] => [s, () => { sound.hiss({ from: 900, to: 2600, dur: 0.7, vol: 0.2 }); sparks.burst(spot(hump, 0.55, 0.45, 0), { n: 40, colors: ['#ffffff', '#cdeefa'], up: 3.4, speed: 0.4, gravity: 4.6, size: 0.075 }) }]),
        [4.7, () => sound.glide(220, 420, { dur: 1.1, type: 'triangle', vol: 0.1 })], [5.9, () => splash(spot(whale, -1.6, 0.1, 0), 50)], [6.7, () => sound.glide(260, 130, { dur: 1.3, type: 'triangle', vol: 0.1 })],
      ],
      play(t) {
        const rise = hold(t, 0.1, 1.2, 7.2, 8.6)
        body.position.y = 0.34 * rise + 0.05 * Math.sin(t * 3) * rise; body.position.x = 0.35 * hop(t, 1.2, 7.4); body.rotation.z = 0.12 * hold(t, 0.6, 1.4, 4.4, 5.2) - 0.13 * hold(t, 4.6, 5.2, 6, 6.8)
        fluke.rotation.z = 0.25 - 0.25 * (1 - rise) - 1.15 * hold(t, 4.5, 5.2, 5.6, 5.9) + 0.1 * boing(t, 5.9, 12, 2)
        camper.position.y = 0.3 + 0.28 * hop(t, 0.3, 0.8) + 0.2 * hop(t, 1.9, 2.3) + 0.2 * hop(t, 3.5, 3.9); camper.rotation.y = 0.4 + 5.5 * ramp(t, 0.8, 3) - 5.5 * ramp(t, 6.6, 8.6)
      },
      idle(t) { body.position.y = 0.04 * Math.sin(t * 1.1); fluke.rotation.z = 0.12 * Math.max(0, Math.sin(t * 0.8)) },
      focus: 0.13, look: [0, 0.6, 0], photo: 2.1,
    })

    // ---------- the bridges at Svinesund ----------
    const concrete = '#c9c5bd', granite = '#b3ada6'
    { // the new one: a single arch, with the lanes hung on either side
      const g = kit.group(root, 10.6, 0, 12.2); kit.box(g, '#b4bac0', 0.66, 0.1, 5.5, 0, DECK - 0.07, 0)
      kit.tube(g, '#dcd9d2', Array.from({ length: 11 }, (_, i): P3 => { const k = i / 10; return [0, 0.15 + 3.1 * Math.sin(k * Math.PI) ** 0.8, -2 + 4 * k] }), 0.085); for (let i = 3; i < 8; i++) for (const s of [-1, 1]) kit.rod(g, '#e9eef0', [s * 0.3, DECK, -2 + 0.4 * i], [0, 0.15 + 3.1 * Math.sin((i / 10) * Math.PI) ** 0.8, -2 + 0.4 * i], 0.012)
      for (const z of [-2.1, 2.1]) kit.box(g, concrete, 0.34, DECK - 0.1, 0.2, 0, 0, z)
    }
    const oldBridge = kit.live(root, 13.2, 0, 12.2), span = 1.15 // x is across, z runs to Sweden
    kit.box(oldBridge, concrete, 0.44, 0.09, 1.6, 0, DECK - 0.065, -1.95)
    const swede = kit.live(oldBridge), middle = kit.live(oldBridge); kit.box(swede, concrete, 0.44, 0.09, 1.5, 0, DECK - 0.065, 1.9); kit.box(middle, concrete, 0.44, 0.09, 2.36, 0, DECK - 0.065, 0)
    const ribs = (p: T.Object3D, from: number, to: number) => { for (const s of [-1, 1]) kit.tube(p, concrete, Array.from({ length: 7 }, (_, i): P3 => { const z = lerp(from, to, i / 6); return [s * 0.14, 0.12 + 1.24 * (1 - (z / span) ** 2), z] }), 0.06); for (const z of [-0.8, -0.5, 0.5, 0.8]) if (z >= from && z <= to) for (const s of [-1, 1]) kit.rod(p, concrete, [s * 0.14, 1.36 - 1.24 * (z / span) ** 2, z], [s * 0.14, DECK - 0.05, z], 0.025) }
    ribs(oldBridge, -span, -0.38); ribs(swede, 0.38, span); ribs(middle, -0.38, 0.38)
    const vault = (p: T.Object3D, z: number, h: number) => kit.box(p, granite, 0.38, h, 0.13, 0, DECK - 0.1 - h, z)
    for (const z of [-1.2, -1.6]) vault(oldBridge, z, DECK - 0.1); const pillars = [1.2, 1.65].map((z) => { const g = kit.live(swede); vault(g, z, DECK - 0.1); return g })
    for (const [z, f] of [[-2.55, {}], [2.5, { field: '#1f62a8', edge: '#1f62a8', cross: '#f4c72f' }]] as [number, object][]) kit.flag(oldBridge, 0.36, DECK - 0.02, z, { h: 0.85, ...f })
    const storm = kit.live(oldBridge, 0.2, 3.5, 0.9), bolt = kit.live(oldBridge, 0, 0, 0)
    for (const [x, y, z, r] of [[0, 0, 0, 0.55], [0.1, -0.05, 0.6, 0.42], [-0.05, 0, -0.6, 0.42], [0.2, 0.25, 0.15, 0.4]]) kit.ball(storm, '#5d6472', r, x, y, z, r * 0.62)
    kit.cut(bolt, kit.lit('#fff3a0'), [[0.1, 3.3], [-0.16, 2.4], [0, 2.4], [-0.14, 1.65], [0.22, 2.6], [0.06, 2.6], [0.26, 3.3]], 0.05, 0, 0, 1.2).rotation.y = 0.8
    const crate = kit.live(oldBridge, 0.02, DECK, 1.2); kit.box(crate, '#c8372d', 0.2, 0.14, 0.2); kit.sign(crate, '!', 0.12, 0, 0.07, 0.105, { bg: '#ffd23f' })
    const boss = [doll(oldBridge, '#23283a', { hat: '#23283a' }), doll(oldBridge, '#1f62a8', { hat: '#23283a', hair: '#d9b26a' })]
    act('svinesund', oldBridge, {
      seconds: 12,
      cues: [
        [0.8, () => sound.note(76, { voice: 'wood' })], [2, () => sound.hiss({ from: 200, to: 120, dur: 1.4, vol: 0.2 })],
        [3.3, () => { sound.hiss({ from: 3000, to: 200, dur: 0.4, vol: 0.3 }) }], [3.55, () => { sound.hiss({ from: 600, to: 50, dur: 1.4, vol: 0.4 }); sound.note(28, { voice: 'wood', vol: 0.3, dur: 1 }); sparks.burst(spot(oldBridge, 0, DECK, 1.2), { n: 70, colors: ['#ffd76a', '#ff8f3a', '#8d8a86', '#d8d4cc'], up: 2.6, speed: 1.8, size: 0.1 }) }], [4.4, () => splash(spot(oldBridge, 0, 0.1, 0.7), 40)],
        ...[6.4, 6.9, 7.4].map((s, i): [number, () => void] => [s, () => sound.note(55 + i * 5, { voice: 'wood', dur: 0.2 })]),
        [9.2, () => { sound.tune('67:.5 67:.5 72 76 79:2', { voice: 'brass', bpm: 190 }); sparks.burst(spot(oldBridge, 0, DECK + 0.6, 0), { n: 40, colors: ['#ba1f33', '#ffffff', '#1f62a8', '#f4c72f'] }) }],
      ],
      play(t) {
        const fall = part(t, 3.55, 4.5), gone = t > 0 && fall >= 1, back = t > 6 ? part(t, 6.1, 7.9) : 0
        middle.visible = t <= 0 || t > 6.9; middle.position.y = t > 0 ? 1.1 * (1 - ramp(t, 7, 7.9)) : 0; middle.scale.setScalar(t > 0 ? 0.01 + 0.99 * ramp(t, 6.9, 7.4) : 1) // not there yet in 1942
        swede.visible = !gone || back > 0; swede.position.y = back ? 0 : -1.8 * fall * fall; swede.rotation.x = back ? 0 : 0.5 * fall; swede.scale.y = back ? Math.max(0.01, pop(part(t, 6.1, 6.9))) : 1
        pillars.forEach((g, i) => (g.rotation.z = back ? 0 : (i ? -0.5 : 0.7) * fall))
        size(crate, t > 0 ? pop(part(t, 0.5, 0.9)) * (t < 3.55 ? 1 : 0) : 0)
        size(storm, t > 0 ? ramp(t, 1.4, 2.4) * (1 - ramp(t, 4.6, 5.8)) : 0); storm.position.z = 0.9 + 0.1 * Math.sin(t * 2); bolt.visible = (t > 3.3 && t < 3.42) || (t > 3.48 && t < 3.62)
        boss.forEach((g, i) => { const s = i ? 1 : -1, k = ramp(t, 7.9, 9.1); size(g, t > 0 ? 1.05 * part(t, 7.6, 7.9) * (1 - ramp(t, 11.3, 11.8)) : 0); g.position.set(0, DECK + 0.02 + 0.03 * Math.abs(Math.sin(t * 10)) * (k < 1 ? 1 : 0), s * lerp(1.9, 0.17, k)); g.rotation.y = i ? Math.PI : 0; g.rotation.x = 0.16 * hop(t, 9.2, 9.7) + 0.16 * hop(t, 9.8, 10.3) })
      },
      focus: 0.16, look: [0, 1.7, 0.1], photo: 3.6,
    })

    // ---------- "Hello, beautiful" ----------
    const crossing = curve([[-7.95, 0.02, 0.75], [-7.3, 0.02, 1.25], [-6.4, 0.02, 1.45]])
    for (const [x, z, t] of [[-8.25, 0.6, -0.5], [-6.1, 1.5, -0.15]]) { const m = kit.box(root, wood, 0.5, 0.06, 0.24, x, 0.22, z); m.rotation.y = t; kit.lamp(root, x - 0.05, z - 0.15, 0.25, 0.42) }
    const ferry = kit.live(root), hullF = kit.live(ferry); hullF.scale.setScalar(0.8)
    kit.area(hullF, '#fffdf6', [[-0.55, -0.24], [0.4, -0.24], [0.62, 0], [0.4, 0.24], [-0.55, 0.24]], { soft: false, y: -0.03, h: 0.17 }); kit.area(hullF, '#c8372d', [[-0.57, -0.25], [0.41, -0.25], [0.64, 0], [0.41, 0.25], [-0.57, 0.25]], { soft: false, y: -0.01, h: 0.05 })
    kit.box(hullF, kit.window, 0.62, 0.17, 0.38, -0.08, 0.14, 0); kit.box(hullF, '#fffdf6', 0.72, 0.04, 0.44, -0.08, 0.31, 0); kit.box(hullF, '#fffdf6', 0.2, 0.13, 0.24, 0.12, 0.34, 0); kit.box(hullF, kit.window, 0.21, 0.06, 0.22, 0.12, 0.38, 0)
    const skipper = doll(hullF, '#23283a', { hair: '#e0b04a', hat: '#ffffff' }, 0.44, 0, Math.PI / 2); skipper.position.y = 0.13; skipper.scale.setScalar(0.75)
    const cyclist = doll(hullF, '#3f9a94', { hair: '#6d4630' }, -0.42, 0, Math.PI / 2); cyclist.position.y = 0.13; cyclist.scale.setScalar(0.75)
    { const b = kit.group(hullF, -0.36, 0.14, 0.13); for (const x of [-0.1, 0.1]) kit.ring(b, '#33394a', 0.06, 0.01, x, 0.07, 0); kit.rod(b, '#e8402f', [-0.1, 0.07, 0], [0.06, 0.13, 0], 0.012); kit.rod(b, '#e8402f', [0.1, 0.07, 0], [0.06, 0.17, 0], 0.012) }
    const speech = kit.live(ferry, 0, 1.2, 0), words = ['Go’vakker!', 'Hello, beautiful!'].map((w) => { const g = kit.live(speech); g.rotation.y = -0.28; kit.sign(g, w, 0.36, 0, 0, 0, { bg: '#ffffff', ink: '#a8433a', font: '700 104px Georgia, serif' }); return g })
    kit.cone(speech, '#ffffff', 0.09, 0.24, 0, -0.4, -0.02, 4).rotation.x = Math.PI; speech.children[2].position.y = -0.18
    const queue = [doll(root, '#e9b23b', { skirt: '#a8433a' }, -8.2, 0.42, 0.9), doll(root, '#6b7a55', {}, -6.02, 1.32, -1.2)]; queue.forEach((g) => { g.position.y = 0.28; g.scale.setScalar(0.62) })
    const route = (k: number) => { const u = 0.5 - 0.5 * Math.cos(k), v = Math.min(1, Math.max(0, u * 1.24 - 0.12)); ferry.position.copy(crossing.getPointAt(v)); const d = crossing.getTangentAt(v); ferry.rotation.y = Math.atan2(-d.z, d.x) }
    let phase = 0
    secret('ferry', ferry, {
      seconds: 8,
      cues: [
        [0.2, () => { sound.note(55, { voice: 'brass', dur: 0.5 }); sound.note(59, { voice: 'brass', dur: 0.5 }) }], [1.2, () => sound.tune('72:.5 76:.5 79', { voice: 'glass', bpm: 170 })], [2.6, () => sound.note(88, { voice: 'bell' })], [2.8, () => sound.note(88, { voice: 'bell' })],
        [4, () => { sound.tune('79:.5 76:.5 84', { voice: 'glass', bpm: 170 }); sparks.burst(spot(ferry, 0, 0.8, 0), { n: 24, colors: ['#ff7fa8', '#e8402f', '#ffd0dc'], up: 1.4, gravity: 1, size: 0.06 }) }],
      ],
      play(t) {
        route(phase + (t < 7.99 ? TAU * ramp(t, 0.3, 7.7) : 0))
        words.forEach((g, i) => size(g, i ? pop(part(t, 3.9, 4.3)) * (t > 3.9 ? 1 : 0) * (1 - ramp(t, 7.2, 7.6)) : pop(part(t, 1.1, 1.5)) * (t > 1.1 ? 1 : 0) * (1 - ramp(t, 3.6, 3.9))))
        speech.children[2].visible = t > 1.2 && t < 7.4; speech.rotation.y = -ferry.rotation.y
        skipper.position.y = 0.13 + 0.12 * Math.abs(Math.sin(t * 6)) * hold(t, 1, 1.2, 2.6, 2.8); cyclist.position.y = 0.13 + 0.12 * Math.abs(Math.sin(t * 6)) * hold(t, 4, 4.2, 6, 6.2)
      },
      idle(_, dt) { route(phase += dt * 0.32); speech.children[2].visible = false },
      focus: 0.12, look: [0, 0.7, 0], photo: 5,
    })

    // ---------- a radar in the grass ----------
    const dig = kit.live(root, 12.7, G, 6.4)
    kit.area(dig, '#c9b36c', [[-1.25, -0.8], [1.25, -0.8], [1.25, 0.95], [-1.25, 0.95]], { soft: false, y: -0.02, h: 0.05 }); for (let i = 0; i < 7; i++) kit.box(dig, '#b59f5c', 2.4, 0.012, 0.03, 0, 0.03, -0.68 + i * 0.25)
    { const g = kit.group(dig, 1, 0, -1.3); kit.lathe(g, '#7fae5f', [[0.62, 0], [0.5, 0.25], [0.24, 0.42], [0, 0.45]], 0, 0, 0, 16); kit.tree(g, 0.05, 0, 0.45, 0.42) } // Jellhaugen, the mound that everybody could see
    const ghost = kit.live(dig, 0, 0.05, 0.05), glowing = kit.lit('#7dffd0'), frame: T.Object3D[] = []
    const shipLine = (p: T.Object3D, y: number, k: number) => { for (const s of [-1, 1]) kit.tube(p, glowing, Array.from({ length: 9 }, (_, i): P3 => { const u = -1 + i / 4; return [u * k, y + 0.28 * Math.abs(u) ** 3 * (y > 0.02 ? 1 : 0), s * 0.36 * (1 - Math.abs(u) ** 2.4) * (y > 0.02 ? 1 : 0.8)] }), 0.02) }
    for (let i = 0; i < 6; i++) { const g = kit.live(ghost, 0, 0, 0), x = -0.75 + i * 0.3; kit.rod(g, glowing, [x, 0.005, -0.3 * (1 - Math.abs(x) ** 2.4)], [x, 0.005, 0.3 * (1 - Math.abs(x) ** 2.4)], 0.016); frame.push(g) }
    const outlineG = kit.live(ghost); shipLine(outlineG, 0.005, 0.95); kit.rod(outlineG, glowing, [-0.95, 0.005, 0], [0.95, 0.005, 0], 0.02)
    const spirit = kit.live(dig, 0, 0, 0); shipLine(spirit, 0.22, 1.05); shipLine(spirit, 0.12, 0.98); for (const s of [-1, 1]) kit.tube(spirit, glowing, [[s * 1.02, 0.42, 0], [s * 1.16, 0.7, 0], [s * 1.08, 0.88, 0], [s * 0.98, 0.8, 0]], 0.025); for (let i = 0; i < 5; i++) { const x = -0.6 + i * 0.3, w = 0.36 * (1 - Math.abs(x) ** 2.4); kit.tube(spirit, glowing, [[x, 0.24, -w], [x, 0.03, 0], [x, 0.24, w]], 0.016) } kit.rod(spirit, glowing, [0, 0.05, 0], [0, 1.15, 0], 0.022); kit.box(spirit, kit.glass('#7dffd0', 0.35), 0.03, 0.62, 0.9, 0.04, 0.45, 0); spirit.children[spirit.children.length - 1].rotation.y = 0.5
    const quad = kit.live(dig), wheels: [number, number][] = [[-0.12, -0.1], [0.12, -0.1], [-0.12, 0.1], [0.12, 0.1]]
    kit.box(quad, '#d8573c', 0.3, 0.09, 0.14, 0, 0.09, 0); for (const [x, z] of wheels) { const w = kit.disk(quad, '#22202b', 0.07, 0.05, x, 0.07, z - 0.025, 0.07, 10); w.rotation.x = Math.PI / 2 } kit.rod(quad, '#33394a', [0.1, 0.16, -0.08], [0.1, 0.24, 0.08], 0.014); kit.box(quad, '#ffd23f', 0.14, 0.08, 0.36, 0.34, 0.03, 0)
    { const m = doll(quad, '#ffb03a', { hat: '#ffffff' }, -0.05, 0, Math.PI / 2); m.position.y = 0.1; m.scale.setScalar(0.72) }
    const lanes: P2[] = [[-1.05, -0.6], [1.0, -0.6], [1.05, -0.2], [-1, -0.2], [-1.05, 0.2], [1, 0.2], [1.05, 0.6], [-1.05, 0.75]], sweep = curve(lanes.map(([x, z]): P3 => [x, 0.03, z]))
    secret('radar', dig, {
      seconds: 11,
      cues: [
        [0.2, () => sound.glide(90, 130, { dur: 4.6, type: 'sawtooth', vol: 0.035 })], ...[0.8, 1.5, 2.1, 2.6, 3, 3.4, 3.8, 4.2, 4.6].map((s, i): [number, () => void] => [s, () => sound.note(i > 2 ? 88 : 76, { voice: 'glass', dur: 0.12, vol: 0.09 })]),
        [5.4, () => sound.tune('50:1 57:1 62:2', { voice: 'organ', bpm: 100, vol: 0.12 })], [8.4, () => sound.hiss({ from: 700, to: 250, dur: 1.4, vol: 0.08 })],
      ],
      play(t) {
        const k = ramp(t, 0.2, 5.2) - (t > 9.6 ? 1 : 0), u = Math.max(0.001, Math.min(0.999, k))
        sail(quad, sweep, u); size(quad, t > 9 && t < 9.6 ? 1 - part(t, 9, 9.5) : t >= 9.6 ? pop(part(t, 9.7, 10.3)) : 1)
        const fade = 1 - ramp(t, 9, 9.8)
        frame.forEach((g, i) => { const v = ramp(t, 1.6 + i * 0.4, 2.1 + i * 0.4) * fade; g.visible = v > 0.02; g.scale.z = Math.max(0.01, v) })
        const o = ramp(t, 3.4, 5) * fade; outlineG.visible = o > 0.02; outlineG.scale.set(Math.max(0.01, o), 1, Math.max(0.01, o))
        const s = ramp(t, 5.2, 6.4) * (1 - ramp(t, 8.4, 9.4)); size(spirit, s); spirit.position.set(0.05 * Math.sin(t * 1.3), 0.12 + 0.4 * s + 0.05 * Math.sin(t * 2.4), 0.05); spirit.rotation.set(0.07 * Math.sin(t * 1.9), 0, 0.06 * Math.sin(t * 2.4 + 1))
      },
      focus: 0.12, look: [0, 0.6, 0], photo: 7,
    })

    // ---------- the first raincoat ----------
    const wharf = kit.live(root, -13.3, G, -15.3)
    wharf.rotation.y = -0.35
    kit.area(root, '#c9c2b6', [[-14, -16.1], [-12.5, -16], [-12.5, -14.8], [-13.9, -14.7]], { soft: false, y: 0.05, h: G - 0.03 })
    kit.house(wharf, '#b8402f', 0.95, -0.1, { w: 0.6, d: 0.75, h: 0.5, roof: slate, chimney: false }); kit.sign(wharf, 'OILSKINS', 0.15, 0.95, 0.42, 0.4)
    for (const x of [0.62, 1.3]) kit.rod(wharf, wood, [x - 0.35, 0, 0.75], [x - 0.35, 0.62, 0.75], 0.02); kit.rod(wharf, wood, [0.22, 0.6, 0.75], [1, 0.6, 0.75], 0.014)
    const coat = (p: T.Object3D, c: string) => { const g = kit.live(p); kit.lathe(g, c, [[0, 0], [0.13, 0], [0.12, 0.1], [0.085, 0.2], [0, 0.23]], 0, 0, 0, 10); for (const s of [-1, 1]) kit.rod(g, c, [s * 0.08, 0.19, 0], [s * 0.15, 0.05, 0.01], 0.032); return g }
    const drying = [0, 1].map((i) => { const g = coat(wharf, '#f4bd2a'); g.position.set(0.45 + i * 0.34, 0.34, 0.75); return g }) // hung out to dry between coats of oil
    const captain = kit.person(wharf, -0.15, 0, 0.35, { coat: '#3f5e86', trousers: '#33394a', hair: '#8a5a3a', size: 1.35 }); kit.ball(captain.head, '#8a5a3a', 0.075, 0, 0.01, 0.045, 0.05, 0.05)
    const oilskin = coat(captain.g, '#f4bd2a'); oilskin.position.y = 0.1; const hood = kit.live(captain.head, 0, 0.115, 0); kit.disk(hood, '#f4bd2a', 0.15, 0.02, 0, 0, -0.03, 0.13, 12); kit.ball(hood, '#f4bd2a', 0.095, 0, 0.02, -0.01, 0.075)
    const maren = kit.person(wharf, 0.62, 0, 0.42, { coat: '#7a4d8c', hair: '#c9a14f', size: 1.3 }); kit.lathe(maren.g, '#5b3a6b', [[0, 0], [0.15, 0], [0.1, 0.2], [0, 0.22]], 0, 0, 0, 10); kit.box(maren.g, '#fffdf6', 0.12, 0.22, 0.02, 0, 0.03, 0.12)
    const brush = kit.live(maren.armR, 0.03, -0.15, 0); kit.rod(brush, wood, [0, 0, 0], [0, 0, 0.2], 0.014); kit.box(brush, '#e2b04a', 0.05, 0.08, 0.08, 0, -0.04, 0.22); kit.disk(wharf, '#8fa3ad', 0.08, 0.14, 0.42, 0, 0.6, 0.1, 12); kit.disk(wharf, '#e2b04a', 0.085, 0.01, 0.42, 0.13, 0.6, 0.085, 12)
    const shower = kit.cloud(wharf, -0.15, 1.75, 0.35, 0.75, '#8b95a5'), rain = Array.from({ length: 14 }, (_, i) => { const g = kit.live(wharf); kit.rod(g, '#bfe4f2', [0, 0, 0], [0, 0.14, 0], 0.013); return g })
    secret('raincoat', wharf, {
      seconds: 11,
      cues: [
        [0.5, () => sound.hiss({ from: 2600, to: 2200, dur: 2.6, vol: 0.09 })], [1.6, () => sound.glide(420, 240, { dur: 0.4, type: 'triangle' })], [2.9, () => splash(spot(captain.g, 0, 0.3, 0), 22)],
        ...[3.8, 4.3, 4.8].map((s, i): [number, () => void] => [s, () => sound.note(64 + i * 3, { voice: 'wood', dur: 0.15 })]), [5.6, () => sound.tune('67:.5 72:.5 76', { voice: 'glass', bpm: 190 })],
        [6.4, () => sound.hiss({ from: 3000, to: 2600, dur: 3, vol: 0.1 })], ...[7, 7.5, 8, 8.5].map((s): [number, () => void] => [s, () => sound.note(91, { voice: 'wood', dur: 0.06, vol: 0.1 })]), [8.8, () => sound.tune('60:.5 64:.5 67:.5 72', { voice: 'brass', bpm: 200 })],
      ],
      play(t) {
        const wet1 = hold(t, 0.4, 0.7, 2.7, 3), wet2 = hold(t, 6.2, 6.5, 9, 9.4), on = hold(t, 5.3, 5.6, 9.8, 10.2)
        size(shower, 0.75 * (hold(t, 0.1, 0.5, 2.9, 3.4) + hold(t, 5.9, 6.3, 9.2, 9.8)))
        rain.forEach((g, i) => { const k = (t * 1.9 + dice(i, 3)) % 1, a = dice(i, 5) * TAU, r = 0.36 * Math.sqrt(dice(i, 6)), hit = wet2 > 0.1 && r < 0.2 && k > 0.62; g.visible = wet1 + wet2 > 0.1; g.position.set(-0.15 + Math.cos(a) * r * (hit ? 1 + (k - 0.62) * 5 : 1), hit ? 0.72 + 0.3 * hop(k, 0.62, 1) : 1.6 - 1.5 * k, 0.35 + Math.sin(a) * r * (hit ? 1 + (k - 0.62) * 5 : 1)); g.rotation.z = hit ? 1.2 * Math.cos(a) : 0 })
        size(oilskin, on); size(hood, on)
        const sad = hold(t, 0.7, 1.2, 2.6, 2.9); captain.head.rotation.x = 0.45 * sad; captain.armL.rotation.z = -0.4 * sad; captain.armR.rotation.z = 0.4 * sad + 2.6 * hold(t, 8.7, 9, 9.7, 10); captain.g.rotation.y = 0.5 * Math.sin(t * 26) * hold(t, 2.9, 3, 3.4, 3.5) + 0.6 * hold(t, 3.6, 3.9, 5, 5.3); captain.g.position.y = 0.12 * Math.abs(Math.sin(t * 7)) * hold(t, 7, 7.2, 8.6, 8.8)
        drying[0].position.set(lerp(0.45, 0.2, hold(t, 5, 5.3, 10.2, 10.6)), 0.34, 0.75); size(drying[0], 1 - on)
        const paintIt = hold(t, 3.6, 3.9, 5, 5.3); maren.g.rotation.y = -0.3 + 0.1 * Math.sin(t * 9) * paintIt; maren.armR.rotation.x = -(1.1 + 0.5 * Math.sin(t * 12)) * paintIt; maren.armL.rotation.z = -2.4 * hold(t, 8.7, 9, 9.7, 10)
      },
      focus: 0.11, look: [0.2, 0.85, 0.35], photo: 7.6,
    })

    // ---------- the Convention House ----------
    const manor = kit.live(root, -12.3, G, -18.5); manor.rotation.y = -0.15
    kit.box(manor, '#f2d58e', 1.6, 0.62, 0.6, 0, 0, -0.35); kit.cut(manor, '#4b4a55', [[-0.36, 0], [0.36, 0], [0.2, 0.3], [-0.2, 0.3]], 1.7, 0, 0.62, -0.35).rotation.y = Math.PI / 2; kit.box(manor, '#fffdf6', 1.66, 0.05, 0.66, 0, 0.59, -0.35)
    for (let i = 0; i < 7; i++) for (const y of [0.1, 0.37]) if (i !== 3 || y > 0.2) for (const z of [-0.655, -0.045]) { kit.box(manor, '#fffdf6', 0.13, 0.19, 0.03, -0.66 + i * 0.22, y - 0.02, z); kit.box(manor, kit.window, 0.09, 0.15, 0.05, -0.66 + i * 0.22, y, z) }
    kit.box(manor, '#fffdf6', 0.2, 0.32, 0.04, 0, 0, -0.045); kit.box(manor, '#5b4334', 0.14, 0.27, 0.06, 0, 0, -0.045); kit.cut(manor, '#f2d58e', [[-0.26, 0], [0.26, 0], [0, 0.22]], 0.3, 0, 0.62, -0.18); for (const x of [-0.5, 0.5]) kit.box(manor, '#9c5a48', 0.1, 0.24, 0.1, x, 0.86, -0.35)
    kit.box(manor, stone, 0.3, 0.05, 0.16, 0, 0, 0.05); for (const x of [-0.62, 0.62]) kit.tree(manor, x, 0.25, 0.5)
    const tableG = kit.live(manor, 0, 0, 0.62); kit.box(tableG, '#6b4a3a', 0.62, 0.03, 0.3, 0, 0.24, 0); for (const x of [-0.26, 0.26]) kit.box(tableG, '#6b4a3a', 0.04, 0.24, 0.22, x, 0, 0)
    const paper = kit.live(tableG, 0, 0.275, 0); kit.box(paper, '#fff6df', 0.26, 0.012, 0.2); for (let i = 0; i < 4; i++) kit.box(paper, '#8a7f70', 0.18, 0.004, 0.008, 0, 0.012, -0.06 + i * 0.035)
    const quill = kit.live(tableG, 0.05, 0.29, 0.04); kit.cone(quill, '#ffffff', 0.025, 0.24, 0, 0.02, 0, 5); quill.rotation.z = -0.5
    const clerks = [doll(tableG, '#2b2d36', { hair: '#d8d4cc' }, -0.18, -0.26), doll(tableG, '#5b4334', { hair: '#6d4630' }, 0.18, -0.26)], seal = kit.live(tableG, 0.07, 0.29, 0.06); kit.disk(seal, '#c8202f', 0.035, 0.015)
    const kings = [['#a8202f', '#8a5a3a'], ['#1f62a8', '#4b3a2c']].map(([c, h], i) => { const p = kit.person(manor, i ? 0.95 : -0.95, 0, 0.7, { coat: c, trousers: '#fffdf6', hair: h, size: 1.35 }); if (i) kit.ball(p.head, '#23283a', 0.13, 0, 0.17, 0, 0.05, 0.06); else for (let j = 0; j < 6; j++) { const a = (j / 6) * TAU; kit.cone(p.head, '#e2b04a', 0.022, 0.09, Math.cos(a) * 0.07, 0.13, Math.sin(a) * 0.07 - 0.01, 5) } kit.box(p.g, '#e2b04a', 0.13, 0.02, 0.02, 0, 0.3, 0.085); return p })
    secret('treaty', manor, {
      seconds: 11,
      cues: [
        [0.3, () => sound.tune('60:.5 60:.5 64', { voice: 'brass', bpm: 180, vol: 0.08 })], [1.6, () => sound.glide(300, 180, { dur: 0.3, type: 'triangle' })], [2.1, () => sound.glide(260, 160, { dur: 0.3, type: 'triangle' })],
        ...[3.4, 3.8, 4.2, 4.6].map((s): [number, () => void] => [s, () => sound.hiss({ from: 3400, to: 2400, dur: 0.2, vol: 0.08 })]), [5.4, () => { sound.note(43, { voice: 'wood', vol: 0.25 }); sparks.burst(spot(tableG, 0.07, 0.36, 0.1), { n: 10, colors: ['#c8202f'] }) }], [6.6, () => sound.note(79, { voice: 'glass' })], [7.4, () => sound.tune('67:.5 71:.5 74:.5 79', { voice: 'glass', bpm: 180 })],
      ],
      play(t) {
        const here = hold(t, 0.1, 0.6, 9.8, 10.4)
        size(tableG, here)
        quill.position.set(-0.08 + 0.13 * part(t, 3.3, 4.8), 0.29 + 0.015 * Math.sin(t * 30) * hold(t, 3.3, 3.4, 4.7, 4.8), 0.04); size(seal, t > 5.3 ? pop(part(t, 5.35, 5.7)) : 0)
        paper.position.y = 0.275 + 0.45 * hold(t, 6.4, 7, 8.8, 9.3); paper.rotation.x = 1.1 * hold(t, 6.4, 7, 8.8, 9.3); paper.scale.setScalar(1 + 0.9 * hold(t, 6.4, 7, 8.8, 9.3)); seal.visible = t > 5.3 && t < 6.4
        clerks.forEach((g, i) => { g.position.y = 0.08 * Math.abs(Math.sin(t * 8 + i)) * hold(t, 7.2, 7.4, 8.8, 9); g.rotation.x = 0.25 * hold(t, 3.2, 3.5, 5, 5.3) })
        kings.forEach((p, i) => { // neither will look at the other, so neither may sign
          const s = i ? 1 : -1, huff = ramp(t, 1.5 + i * 0.4, 1.9 + i * 0.4), peek = hold(t, 5.8, 6.1, 6.7, 7)
          size(p.g, 1.35 * here); p.g.position.set(s * (1.35 - 0.4 * ramp(t, 0.5, 1.4)), 0, 0.7); p.walk(t * 10, 0.6 * hold(t, 0.4, 0.6, 1.2, 1.4)); p.g.rotation.y = s * (-Math.PI / 2 + Math.PI * huff) * (1 - ramp(t, 9.4, 9.8)); p.head.rotation.y = s * 0.9 * peek; p.armL.rotation.set(-1.2 * huff, 0, 0.8 * huff); p.armR.rotation.x = p.armR.rotation.x * (1 - huff) - 1.2 * huff; p.armR.rotation.z = -0.8 * huff; p.head.rotation.x = -0.25 * huff * (1 - peek)
        })
      },
      focus: 0.11, look: [0, 0.75, 0.4], photo: 4.4,
    })

    // ---------- the youngest traveller ----------
    const yard = kit.live(root, -0.2, G, -3.9)
    yard.rotation.y = -0.2
    kit.house(yard, white, -0.45, -0.35, { w: 0.62, d: 1, h: 0.5, roof: tile, turn: Math.PI / 2, pitch: 0.7, floors: 1 }); kit.box(yard, stone, 0.18, 0.42, 0.1, 0.55, 0, -0.35); kit.disk(yard, '#6d6158', 0.07, 0.03, 0.55, 0.28, -0.3).rotation.x = Math.PI / 2; for (const x of [-1, 0.25]) kit.tree(yard, x, -0.75, 0.6)
    const cradle = kit.live(yard, 0.3, 0, 0.42), sled = kit.live(cradle)
    for (const s of [-1, 1]) { kit.tube(sled, wood, [[-0.3, 0.02, s * 0.12], [0.2, 0.02, s * 0.12], [0.34, 0.12, s * 0.12]], 0.018); kit.rod(sled, wood, [-0.18, 0.02, s * 0.12], [-0.18, 0.12, s * 0.11], 0.014); kit.rod(sled, wood, [0.12, 0.02, s * 0.12], [0.12, 0.12, s * 0.11], 0.014) }
    kit.box(sled, '#c98a4a', 0.44, 0.13, 0.24, -0.04, 0.11, 0); kit.box(sled, '#ffffff', 0.4, 0.06, 0.2, -0.04, 0.2, 0); kit.box(sled, '#7fb4d8', 0.26, 0.05, 0.22, 0.05, 0.235, 0)
    const baby = kit.live(cradle, -0.14, 0.32, 0); kit.ball(baby, '#e9d9c0', 0.115, 0, 0, 0); kit.ball(baby, skin, 0.09, 0.045, 0, 0); for (const s of [-1, 1]) { kit.ball(baby, '#241d2b', 0.013, 0.125, 0.02, s * 0.035) } kit.ball(baby, '#e88a80', 0.02, 0.135, -0.03, 0); kit.cone(baby, '#c98a4a', 0.07, 0.1, 0, 0.08, 0, 8)
    const pups = [0, 1, 2, 3].map((i) => { const g = kit.live(cradle, 0.62 + Math.floor(i / 2) * 0.32, 0, (i % 2 ? 1 : -1) * 0.12), c = ['#6d6158', '#fffdf6', '#4b3a2c', '#a39d95'][i]; kit.ball(g, c, 0.11, 0, 0.13, 0, 0.065, 0.06); kit.ball(g, c, 0.055, 0.12, 0.19, 0); kit.ball(g, '#2b2024', 0.018, 0.175, 0.185, 0); for (const s of [-1, 1]) { kit.cone(g, c, 0.022, 0.05, 0.1, 0.225, s * 0.03, 4); for (const x of [-0.07, 0.07]) kit.rod(g, c, [x, 0.12, s * 0.035], [x, 0, s * 0.035], 0.018) } kit.tube(g, c, [[-0.1, 0.16, 0], [-0.17, 0.22, 0], [-0.13, 0.28, 0]], 0.02); return g }), traces = kit.live(cradle); for (const s of [-1, 1]) kit.rod(traces, '#8a5a3a', [0.3, 0.12, s * 0.06], [0.98, 0.14, s * 0.12], 0.008)
    const banner = kit.live(cradle, -0.3, 0.2, 0); kit.flag(banner, 0, 0, 0, { h: 0.7 })
    const parents = [doll(yard, '#33394a', { hat: '#23283a' }), doll(yard, '#a8433a', { skirt: '#5b4a6b', hair: '#8a5a3a' })]
    const loopY = curve([[0.3, 0, 0.42], [0.75, 0, 0.5], [0.85, 0, 0.88], [0.4, 0, 1.18], [-0.5, 0, 1.12], [-0.9, 0, 0.78], [-0.5, 0, 0.44], [0.3, 0, 0.42]])
    secret('traveller', yard, {
      seconds: 9.5,
      cues: [
        [0.3, () => sound.glide(700, 950, { dur: 0.3 })], [1, () => sound.glide(700, 950, { dur: 0.3 })], [1.8, () => { sound.tune('72:.5 76:.5 79', { voice: 'glass', bpm: 200 }); sparks.burst(spot(cradle, 0.7, 0.2, 0), { n: 24, colors: ['#ffffff', '#e8f4fa'], up: 0.8 }) }],
        ...[2.4, 3.1, 3.8, 4.5, 5.2, 5.9].map((s, i): [number, () => void] => [s, () => { sound.glide(500 + (i % 3) * 90, 300, { dur: 0.09, type: 'square', vol: 0.045 }); sound.glide(560, 320, { dur: 0.09, delay: 0.16, type: 'square', vol: 0.045 }) }]), [7.2, () => sound.tune('67:.5 72:.5 76:.5 79', { voice: 'brass', bpm: 200 })],
      ],
      play(t) {
        const k = ramp(t, 2.1, 7), snow = hold(t, 1.7, 2.1, 7.9, 8.5)
        if (t > 0 && k > 0 && k < 1) sail(cradle, loopY, k); else { cradle.position.set(0.3, 0, 0.42); cradle.rotation.y = 0 }
        cradle.rotation.z = 0.35 * Math.sin(t * 4) * hold(t, 0, 0.2, 1.3, 1.6) * 0.4; cradle.scale.setScalar(1 + 0.15 * snow)
        pups.forEach((g, i) => { size(g, snow * pop(part(t, 1.7 + i * 0.08, 2.2 + i * 0.08))); g.position.y = 0.05 * Math.abs(Math.sin(t * 13 + i * 1.6)) * snow }); traces.visible = snow > 0.5; size(banner, snow)
        baby.position.y = 0.32 + 0.05 * snow + 0.09 * Math.abs(Math.sin(t * 9)) * hold(t, 7, 7.2, 7.9, 8.1); baby.rotation.y = 0.4 * Math.sin(t * 2.2)
        parents.forEach((g, i) => { size(g, t > 0 ? 1.05 * part(t, 0, 0.3) * (1 - ramp(t, 8.8, 9.3)) : 0); g.position.set(-0.05 + i * 0.32, 0.1 * hop(t, 2.2, 2.6), 0.12); g.rotation.y = 0.2 + 1.2 * Math.sin(k * TAU) * (t > 2 ? 1 : 0) })
      },
      idle(t) { cradle.rotation.z = 0.09 * Math.sin(t * 1.8); baby.rotation.y = 0.5 * Math.sin(t * 0.9) },
      focus: 0.1, look: [0, 0.45, 0.3], photo: 4,
    })

    // ---------- something inside the mountain ----------
    const papermill = kit.group(root, 20.95, G, 5.45); papermill.rotation.y = 0.2
    for (const [x, z, w, h, d, c] of [[-0.55, 0, 0.6, 0.55, 0.6, '#b9624a'], [0.1, 0, 0.7, 0.42, 0.6, '#d9dee0']] as [number, number, number, number, number, string][]) kit.block(papermill, c, w, h, d, x, z, { roof: '#6f7d78' }); kit.disk(papermill, '#a9583f', 0.08, 1.35, -0.3, 0, -0.38, 0.06, 12)
    const cave = kit.live(root, 22.6, G, 5.55); cave.rotation.y = -0.15
    kit.ball(cave, '#8b8a84', 0.75, 0, 0.1, -0.55, 0.85, 0.5); kit.box(cave, '#c9c5bd', 0.86, 0.68, 0.2, 0, 0, -0.1); kit.box(cave, '#2b2d36', 0.58, 0.5, 0.06, 0, 0, 0.0)
    const doors = [-1, 1].map((s) => { const g = kit.live(cave, s * 0.29, 0, 0.05); kit.box(g, '#d9a23a', 0.28, 0.48, 0.04, -s * 0.14, 0, 0); for (let i = 0; i < 3; i++) kit.box(g, '#33394a', 0.27, 0.04, 0.045, -s * 0.14, 0.06 + i * 0.16, 0); return g })
    const core = kit.live(cave, 0, 0.05, -0.02), halo = kit.live(cave, 0, 0.3, 0.25); kit.box(core, kit.lit('#59c8ff'), 0.52, 0.4, 0.05); for (let i = 0; i < 5; i++) kit.box(core, '#e8f9ff', 0.03, 0.36, 0.06, -0.2 + i * 0.1, 0.02, 0); kit.halo(halo, '#59b8ff', 1.7, 0, 0, 0, { always: true, strength: 0.75 })
    const pipe = kit.live(cave), pipeline: P3[] = [[-0.5, 0.35, 0.05], [-0.62, 0.5, 0.2], [-0.85, 0.5, 0.25], [-1.1, 0.4, 0.2], [-1.25, 0.3, 0.12]]; kit.tube(pipe, '#cfd6d8', pipeline, 0.045); for (const x of [-0.7, -1]) kit.rod(pipe, '#8a8f94', [x, 0, 0.24], [x, 0.46, 0.24], 0.014)
    const lump = [0, 1, 2].map(() => { const g = kit.live(cave); kit.ball(g, '#e9f4f8', 0.085); return g }), steamway = curve(pipeline)
    const roll = kit.live(cave, -1.5, 0, 0.75), sheetP = kit.live(roll, 0, 0, 0); { const m = kit.disk(roll, '#ffffff', 0.2, 0.5, -0.25, 0.2, 0, 0.2, 18); m.rotation.z = -Math.PI / 2; const c = kit.disk(roll, '#c9a87a', 0.05, 0.54, -0.27, 0.2, 0, 0.05, 8); c.rotation.z = -Math.PI / 2 } kit.box(sheetP, '#ffffff', 0.46, 0.015, 1, 0, 0.012, 0.5); for (let i = 0; i < 7; i++) kit.box(sheetP, '#8a7f70', 0.34, 0.004, 0.03, 0, 0.027, 0.18 + i * 0.11)
    const scientist = kit.person(cave, 0.62, 0, 0.35, { coat: '#ffffff', trousers: '#3a4660', hair: '#4b3a2c', size: 1.05 }); kit.disk(scientist.head, '#ffd23f', 0.1, 0.05, 0, 0.12, 0, 0.07, 12)
    secret('reactor', cave, {
      seconds: 11,
      cues: [
        [0.3, () => sound.tune('76:.5 72:.5 76:.5 72:.5', { voice: 'brass', bpm: 190, vol: 0.06 })], [1.1, () => sound.glide(70, 120, { dur: 1.2, type: 'sawtooth', vol: 0.07 })], [2.4, () => sound.tune('45:4 52:4', { voice: 'organ', bpm: 100, vol: 0.12 })],
        ...[3.4, 4.2, 5, 5.8].map((s): [number, () => void] => [s, () => sound.hiss({ from: 1600, to: 700, dur: 0.6, vol: 0.13 })]), ...[4.8, 5.3, 5.8, 6.3, 6.8].map((s, i): [number, () => void] => [s, () => sound.note(50 + (i % 2) * 7, { voice: 'wood', dur: 0.15 })]), [7.4, () => sound.tune('72:.5 76:.5 79', { voice: 'glass', bpm: 190 })], [8.8, () => sound.note(36, { voice: 'wood', vol: 0.25, dur: 0.8 })],
      ],
      play(t) {
        const open = hold(t, 0.8, 2, 8, 8.8), hot = hold(t, 1.6, 2.6, 7.4, 8.4)
        doors.forEach((g, i) => (g.rotation.y = (i ? 1 : -1) * 1.7 * open))
        core.visible = hot > 0.02; core.scale.y = Math.max(0.01, hot * (1 + 0.04 * Math.sin(t * 13))); size(halo, hot)
        lump.forEach((g, i) => { const k = ((t - 3.2) * 0.75 + i / 3) % 1, on = t > 3.2 && t < 7.4; g.visible = on && k > 0; g.position.copy(steamway.getPointAt(on ? Math.min(1, Math.max(0, k)) : 0)) })
        pipe.position.y = 0.012 * Math.sin(t * 34) * hold(t, 3.2, 3.4, 7.2, 7.4)
        size(roll, t > 0 ? pop(part(t, 4.3, 4.7)) * (t > 4.3 ? 1 : 0) * (1 - ramp(t, 9.6, 10.2)) : 0); sheetP.scale.z = 0.02 + 1.2 * ramp(t, 4.7, 7.2)
        scientist.g.rotation.y = -0.7 * hold(t, 0.4, 0.7, 7.6, 8); scientist.armR.rotation.x = -1.7 * hold(t, 0.5, 0.8, 1.6, 2); scientist.armL.rotation.z = -2.5 * hold(t, 7.3, 7.6, 8.4, 8.7)
      },
      focus: 0.12, look: [-0.4, 0.55, 0.3], photo: 6.4,
    })

    // ---------- the block that became a crowd ----------
    const quarry = kit.live(root, 18.9, G, 15.7); quarry.rotation.y = -0.5
    kit.area(quarry, '#cfc9c1', [[-0.9, -0.9], [0.9, -0.95], [1, 0.8], [-0.95, 0.85]], { soft: false, h: 0.035 }); for (const [x, z, w, h, d] of [[0.55, -0.85, 1.1, 0.75, 0.4], [-0.35, -0.95, 0.8, 0.5, 0.3], [1.05, -0.2, 0.4, 0.5, 0.9]]) kit.box(quarry, '#bdb7af', w, h, d, x, 0, z)
    for (const [x, z] of [[0.6, 0.6], [0.85, 0.45], [0.7, 0.8]]) kit.box(quarry, '#d6d1ca', 0.2, 0.14, 0.18, x, 0.03, z).rotation.y = x * 3
    kit.rod(quarry, wood, [-0.75, 0, -0.55], [-0.75, 1.05, -0.55], 0.035); kit.rod(quarry, wood, [-0.75, 0.2, -0.55], [0, 1.15, -0.25], 0.028); kit.rod(quarry, '#33394a', [-0.75, 1.05, -0.55], [0, 1.15, -0.25], 0.01) // a derrick
    const block = kit.live(quarry, 0, 0.05, 0.1), raw = kit.live(block), done = kit.live(block); kit.box(raw, '#d6d1ca', 0.4, 1.3, 0.4); kit.box(raw, '#c5bfb7', 0.42, 0.12, 0.42, 0.01, 0.3, 0); kit.box(raw, '#c5bfb7', 0.42, 0.1, 0.42, -0.01, 0.85, 0)
    kit.disk(done, '#cbc5bd', 0.19, 1.24, 0, 0, 0, 0.12, 10); for (let i = 0; i < 34; i++) { const h = 0.07 + (i / 34) * 1.18, a = i * 2.1, r = 0.19 - 0.06 * (i / 34), x = Math.cos(a) * r, z = Math.sin(a) * r, s = 1 - 0.35 * (i / 34); kit.ball(done, i % 3 ? '#dcd7d0' : '#cfc9c1', 0.055 * s, x * 1.12, h + 0.07, z * 1.12); kit.ball(done, i % 2 ? '#d6d1ca' : '#c5bfb7', 0.07 * s, x, h - 0.03, z, 0.1 * s) } kit.ball(done, '#e4dfd8', 0.07, 0, 1.28, 0)
    const masons = [0, 1, 2].map((i) => { const a = [2.6, 0.5, 1.6][i], g = doll(quarry, ['#6b7a55', '#3b7ea1', '#a8433a'][i], { hat: i === 1 ? '#3a2f35' : undefined, hair: ['#8a5a3a', '#6d4630', '#d9b26a'][i] }, Math.cos(a) * 0.5, 0.1 + Math.sin(a) * 0.45, -a - Math.PI / 2); g.position.y = 0.03; return g }), taps = Array.from({ length: 10 }, (_, i) => 3 + i * 0.3)
    secret('block', quarry, {
      seconds: 11,
      cues: [
        [0.3, () => sound.glide(80, 140, { dur: 1.6, type: 'sawtooth', vol: 0.07 })], [2.2, () => sound.note(33, { voice: 'wood', vol: 0.3, dur: 0.8 })],
        ...taps.map((s, i): [number, () => void] => [s, () => { sound.note(86 + (i % 3) * 2, { voice: 'bell', dur: 0.1, vol: 0.09 }); sparks.burst(spot(block, 0, 0.2 + i * 0.1, 0), { n: 7, colors: ['#e4dfd8', '#ffffff'], up: 0.8, speed: 0.9, size: 0.035 }) }]), [6.2, () => sound.tune('60:1 64:1 67:1 72:2', { voice: 'organ', bpm: 140, vol: 0.11 })],
      ],
      play(t) {
        const down = t <= 0 ? 1 : 1 - ramp(t, 0.3, 2.2) + ramp(t, 9.6, 10.6), k = ramp(t, 2.9, 6) * (1 - ramp(t, 9, 9.6))
        block.rotation.z = (-Math.PI / 2) * down; block.position.set(-0.62 * down, 0.05 + 0.2 * down, 0.1 + 0.1 * down) // it lies there until somebody raises it
        raw.visible = k < 0.98; raw.scale.set(1 - 0.35 * k, 1 - 0.1 * k, 1 - 0.35 * k); done.visible = k > 0.02; done.scale.set(0.5 + 0.55 * k, 0.55 + 0.5 * k, 0.5 + 0.55 * k); done.rotation.y = 2.4 * ramp(t, 6, 9)
        masons.forEach((g, i) => { g.rotation.x = 0.26 * Math.max(0, Math.sin(t * 21 + i * 2)) * hold(t, 2.8, 3, 5.9, 6.1); g.position.y = 0.03 + 0.09 * Math.abs(Math.sin(t * 7 + i)) * hold(t, 6.2, 6.4, 8.2, 8.4) })
      },
      focus: 0.11, look: [0, 0.8, 0], photo: 7,
    })

    // ---------- every day ----------
    // The E6: Oslo one way, Gothenburg the other.
    const cars = ['#e8402f', '#3f78b5', '#f4f1e8', '#e9b23b', '#3f9a94', '#8a8f94', '#c8573c'].map((c, i) => ({ g: kit.car(root, c), line: i < 5 ? E6 : i < 6 ? OLDROAD : R110, v: (i % 2 ? -1 : 1) * (i < 5 ? 0.012 : 0.028), off: i * 0.21, lane: i < 5 ? 0.13 : 0.09 }))
    cars.forEach(({ g }) => g.scale.setScalar(0.62))
    const eye = new T.Vector3(), way = new T.Vector3()
    every((t) => cars.forEach(({ g, line, v, off, lane }) => {
      const k = (((t * v + off) % 1) + 1) % 1, s = v > 0 ? 1 : -1; line.getPointAt(k, eye); line.getTangentAt(k, way)
      g.position.set(eye.x - way.z * lane * s, eye.y + 0.01, eye.z + way.x * lane * s); g.rotation.set(0, Math.atan2(-way.z * s, way.x * s), Math.asin(Math.max(-1, Math.min(1, way.y))) * s); g.visible = k > 0.012 && k < 0.988 && !(line === OLDROAD && !middle.visible)
    }))
    // The ferry between Moss and Horten, the busiest in the country, and the traffic in the skerries.
    const basto = kit.live(root); kit.area(basto, '#fffdf6', [[-0.95, 0], [-0.7, -0.26], [0.7, -0.26], [0.95, 0], [0.7, 0.26], [-0.7, 0.26]], { soft: false, y: -0.04, h: 0.24 }); kit.area(basto, '#2f7f5f', [[-0.97, 0], [-0.71, -0.27], [0.71, -0.27], [0.97, 0], [0.71, 0.27], [-0.71, 0.27]], { soft: false, y: -0.02, h: 0.08 }); kit.box(basto, '#fffdf6', 1.05, 0.2, 0.44, 0, 0.2, 0); kit.box(basto, kit.window, 1, 0.07, 0.46, 0, 0.28, 0); kit.box(basto, '#fffdf6', 0.26, 0.14, 0.34, 0, 0.4, 0); kit.box(basto, kit.window, 0.28, 0.06, 0.32, 0, 0.45, 0)
    const fjord = curve([[-14.75, 0, -13.7], [-16.6, 0, -12.9], [-22.6, 0, -12.2]]); kit.box(root, '#8a8f94', 0.7, 0.1, 0.36, -14, 0.2, -13.95).rotation.y = -0.25
    every((t) => { const k = 0.5 - 0.5 * Math.cos(t * 0.13), v = Math.min(1, Math.max(0, k * 1.16 - 0.08)); sail(basto, fjord, v) })
    const trawler = kit.boat(root, 0, 0, { len: 1, color: '#c8372d' }); kit.rod(trawler, '#33394a', [-0.32, 0.1, 0], [-0.32, 0.62, 0], 0.016); for (const s of [-1, 1]) kit.rod(trawler, '#33394a', [-0.32, 0.5, 0], [-0.45, 0.3, s * 0.3], 0.012)
    const gulls = [0, 1, 2].map((i) => kit.gull(trawler, 0, 0.7, 0, 0.6 + i * 0.08))
    const sailboats = ['#fffdf6', '#f4c72f'].map((c) => { const g = kit.boat(root, 0, 0, { len: 0.8, color: '#fffdf6', cabin: '' }); kit.rod(g, '#8a5a3a', [0.05, 0.05, 0], [0.05, 1, 0], 0.014); kit.cut(g, c, [[0.02, 0.16], [0.02, 0.95], [-0.36, 0.18]], 0.012); kit.cut(g, '#ffffff', [[0.08, 0.16], [0.08, 0.8], [0.36, 0.14]], 0.012); return g })
    const ringOf = (pts: P2[]) => new T.CatmullRomCurve3(pts.map(([x, z]) => new T.Vector3(x, 0.02, z)), true)
    const seas = [ringOf([[-14, 7], [-13.7, 12], [-15.2, 15.6], [-17.6, 11], [-16.8, 6]]), ringOf([[-1.8, 10.3], [0.6, 11], [3.2, 11], [3.7, 11.8], [1, 12], [-1.5, 11.2]]), ringOf([[5.4, 14.6], [6.3, 14.1], [5, 16.2], [4.8, 18], [4.5, 19.5], [4.75, 17]])]
    const loop = (g: T.Object3D, c: T.CatmullRomCurve3, k: number) => { const u = ((k % 1) + 1) % 1; c.getPointAt(u, eye); c.getTangentAt(u, way); g.position.copy(eye); g.rotation.y = Math.atan2(-way.z, way.x) }
    every((t) => {
      loop(trawler, seas[0], t * 0.012); trawler.rotation.z = 0.04 * Math.sin(t * 1.6)
      gulls.forEach((g, i) => { const a = t * 0.9 + i * 2.1; g.position.set(-0.3 + Math.cos(a) * 0.6, 0.75 + 0.12 * Math.sin(t + i), Math.sin(a) * 0.45); g.rotation.y = -a - Math.PI / 2; g.flap(t * 9 + i) })
      sailboats.forEach((g, i) => { loop(g, seas[i + 1], t * 0.014 + i * 0.4); g.rotation.x = 0.12 + 0.05 * Math.sin(t * 1.3 + i) })
    })
    // The overnight ferry from Kiel, on its way up to Oslo.
    const liner = kit.live(root), up0 = curve([[-9, 0, 23.4], [-15.6, 0, 19], [-20, 0, 8], [-21.8, 0, -4], [-21.4, 0, -12.4]]); kit.area(liner, '#fffdf6', [[-1.5, -0.27], [0.9, -0.27], [1.6, 0], [0.9, 0.27], [-1.5, 0.27]], { soft: false, y: -0.04, h: 0.32 }); kit.area(liner, '#1d3a72', [[-1.52, -0.28], [0.91, -0.28], [1.63, 0], [0.91, 0.28], [-1.52, 0.28]], { soft: false, y: -0.02, h: 0.12 })
    for (const [w, y, d] of [[2.2, 0.28, 0.48], [2, 0.46, 0.44], [1.7, 0.64, 0.4]]) { kit.box(liner, '#fffdf6', w, 0.18, d, -0.3, y, 0); kit.box(liner, kit.window, w - 0.06, 0.06, d + 0.02, -0.3, y + 0.07, 0) } kit.disk(liner, '#1d3a72', 0.16, 0.26, -0.8, 0.82, 0, 0.13, 12)
    every((t) => { const k = (t * 0.011 + 0.35) % 1; sail(liner, up0, k); size(liner, ramp(k, 0, 0.05) * (1 - ramp(k, 0.95, 1))) })
    // A tractor on the ploughland: this is one of the granaries of the country.
    const tractor = kit.live(root); kit.box(tractor, '#3f8a4f', 0.26, 0.12, 0.14, 0.05, 0.09, 0); kit.box(tractor, '#3f8a4f', 0.13, 0.17, 0.15, -0.09, 0.1, 0); kit.box(tractor, kit.window, 0.135, 0.09, 0.155, -0.09, 0.2, 0); for (const z of [-0.1, 0.1]) { for (const [x, r] of [[-0.1, 0.09], [0.14, 0.055]]) { const w = kit.disk(tractor, '#22202b', r, 0.045, x, r, z - 0.022, r, 12); w.rotation.x = Math.PI / 2 } } kit.box(tractor, '#d8573c', 0.12, 0.05, 0.4, -0.3, 0.05, 0)
    const furrow = ringOf([[4, -3.7], [4.5, -4], [5, -3.85], [5.15, -3.45], [4.6, -3.2], [4.1, -3.35]])
    every((t) => { loop(tractor, furrow, t * 0.02); tractor.position.y = G + 0.03 })
    // Street lamps where the nights are long.
    for (const [x, z] of [[-9.3, -3.1], [-7.2, -1.9], [-9.4, 0.2], [-2.6, -1.35], [1.4, -11.55], [4.2, -10.6], [-13.1, -14.5], [-12, -17.3], [15.9, 6.05], [17.1, 8.1], [18.2, 8.9], [2.05, 15.35], [-1, -1]] as P2[]) if (!homes.some(([a, b]) => Math.hypot(a - x, b - z) < 0.5)) kit.lamp(root, x, z, up(x, z) - 0.02, 0.6)
    // The lighthouse turns its beam when it is dark.
    const beam = kit.live(root, -1.35, 0.85, 18.35), ray = new T.MeshBasicMaterial({ color: '#ffe9a8', transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide }); { const m = kit.cone(beam, ray, 0.42, 3.4, 0, 0, 0, 12); m.rotation.z = Math.PI / 2; m.position.x = 3.4 }
    every((t) => { beam.visible = night() > 0.05; ray.opacity = 0.3 * night(); beam.rotation.y = t * 0.8 })
  },
})
