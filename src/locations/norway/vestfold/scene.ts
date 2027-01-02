import * as T from 'three'
import { defineScene } from '@/core/types'
import { fade, within } from '@/engine/border'
import { map } from '@/engine/geo'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import * as vehicles from '@/locations/norway/vehicles'
import place from './location'
import { doll, hull, lantern, lighthouse, longship, spinnaker, whale } from './parts'
import * as ships from '../ships'

type P2 = [x: number, z: number]
type Cue = [at: number, run: () => void]

// Seen from the south-east, out in the Oslofjord. The coast runs from Holmestrand in the north past Horten, Åsgårdstrand
// and Tønsberg, then turns west to Sandefjord and Larvik. Traced from the real coastline, with the fjords drawn a little
// wider. Beyond 20 km from the middle the distances shrink.
const at = map({ center: [59.22, 10.28], perKm: 0.65, near: 20, far: 0.6, shift: [1.5, 1] })

export default defineScene(place, {
  view: { yaw: 36, pitch: 42, distance: 58, target: [1.6, 0, 1.6], portrait: { yaw: 36, pitch: 50, distance: 64, target: [0.2, 0, -0.5] } },
  build({ kit, root, sound, sparks, secret, act, every, night, locate, beyond }) {
    const R = 22, SQ = 0.88, G = 0.28
    locate(at.spot(G))
    const sea = kit.water('#23789a', '#79c6d2'), lake = kit.water('#2f86a3', '#93d2da')
    kit.island(root, { r: R, squeeze: SQ, top: sea, soil: '#7d6249' })
    // The island is an oval, so everything that is cut off at its rim is drawn in a squeezed group.
    const oval = kit.group(root); oval.scale.x = SQ
    const wide = (pts: P2[]): P2[] => pts.map(([x, z]) => [x / SQ, z])
    const inside = (x: number, z: number, k = 0.95) => Math.hypot(x / SQ, z) < R * k
    const spot = (g: T.Object3D, x = 0, y = 0, z = 0) => { g.updateWorldMatrix(true, false); return g.localToWorld(new T.Vector3(x, y, z)) }
    const size = (g: T.Object3D, k: number) => { g.visible = k > 0.01; g.scale.setScalar(Math.max(0.01, k)) }

    // ---------- land ----------
    const GRASS = '#93bf69', SAND = '#dcc7a6'
    const coast: P2[] = [
      // Svelvik, which is in Buskerud, and the bay by Sande. Then Holmestrand, Horten, Åsgårdstrand, Slagen, Tønsberg.
      [5, -23.5], [4.7, -21.6], [4.9, -20.2], [4.5, -19.3], [3.8, -19.1], [3.3, -18.6], [3.95, -17.9], [4.45, -16.9], [4.7, -15.6], [5, -14.2], [6.6, -13.8], [8.3, -13.4], [8.9, -12.2], [8.6, -10.8], [8.4, -9.6], [8.6, -8.2], [9.5, -6.6], [10.6, -5.9], [10.5, -4.3], [9.7, -3.2], [9.3, -1.9], [8.2, -1.6], [6.8, -1.75], [5.5, -1.85],
      // Down the west side of the strait to Sandefjord, with the two long peninsulas.
      [4.6, -1.7], [4.4, -0.4], [4, 1.2], [3.4, 2.8], [3.2, 4.6], [3, 6.4], [2.9, 8.6], [2.9, 10.8], [2.4, 11.9], [1.9, 10.6], [1.7, 8.9], [1.3, 8.3], [1, 9.2], [1, 11.4], [0.6, 12.7], [0.1, 11.8], [0, 10], [-0.1, 8.6], [-0.5, 7.85], [-1.2, 7.85], [-1.6, 8.7],
      // West to Larvik and Stavern.
      [-1.7, 10], [-1.5, 11.6], [-1.3, 13], [-2, 14.3], [-3.3, 14.9], [-4.3, 14.6], [-4.8, 13.8], [-5.3, 13], [-6.1, 12.7], [-6.9, 12.9], [-7.2, 13.8], [-6.7, 15], [-7, 16], [-7.7, 16.35], [-8.4, 16.5],
      // Past Stavern, and across the fjord into Telemark.
      [-9.6, 16.6], [-11.1, 16.2], [-12.2, 15.3], [-12.5, 13.7], [-13.1, 12.2], [-13.9, 12.5], [-14.3, 13.7], [-15.3, 14.9], [-15, 16.4], [-16.6, 18.4]], CROSS = coast.length - 6
    const west: P2[] = [[-24, 14], [-26, 0], [-21, -16], [-10, -25], [0, -26], [5, -26]]
    kit.area(oval, GRASS, wide([...coast, ...west]), { h: G, rim: R - 0.02 })
    kit.path(root, SAND, coast.slice(3, CROSS + 1), 0.4, { y: 0.05 })
    for (const far of [coast.slice(0, 4), coast.slice(CROSS)]) kit.path(root, '#cdc7b2', far.filter(([x, z]) => inside(x, z, 0.99)), 0.4, { y: 0.052 })
    const isle = (pts: P2[], color = GRASS, h = G) => { kit.area(root, color, pts, { h }); kit.path(root, SAND, pts, 0.36, { y: 0.05, closed: true }) }
    isle([[5.6, -0.15], [7, -0.35], [7.9, 0.8], [8.1, 2.4], [7.6, 3.8], [6.8, 4.6], [5.5, 4.5], [5, 3.1], [5, 1.2]]) // Nøtterøy
    isle([[5.6, 5.5], [7, 5.5], [7.4, 7], [7.2, 9], [7.2, 11.2], [6.9, 12.9], [5.8, 12.9], [5.7, 10.8], [5.4, 8.4], [5.3, 6.6]]) // Tjøme
    isle([[7.85, 9.9], [8.6, 9.8], [8.8, 11], [8.2, 11.8], [7.7, 11.1]]) // Hvasser
    isle([[3.9, 5.6], [4.4, 5.3], [4.7, 6.3], [4.3, 7.1], [3.9, 6.6]]) // Veierland
    isle([[9.6, -11.2], [10.6, -11.5], [11.7, -10.7], [12, -9], [11.2, -8.1], [10, -9]]) // Bastøy
    // Skerries: smooth pink rock, licked round by the ice.
    const skerry = (x: number, z: number, r: number, h = 0.5) => { const m = kit.ball(root, ['#cdb09d', '#c3a593', '#d5bdab'][Math.floor(dice(x, z) * 3)], r, x, 0.01, z, r * h, r * 0.7); m.rotation.y = dice(z, x) * 3 }
    for (const [x, z, r] of [[9.6, 1.7, 0.3], [10.1, 2.1, 0.22], [9.2, 3.2, 0.34], [9.9, 3.6, 0.2], [9, 5.2, 0.3], [8.4, 6.4, 0.24], [9.3, 6.9, 0.18], [8.5, 8.3, 0.32], [4.8, 8.6, 0.2], [4.3, 9.7, 0.3], [4.8, 13.4, 0.26], [3.3, 13.1, 0.2], [5.5, 14, 0.28], [6.9, 13.8, 0.22], [7.5, 13, 0.18], [2.3, 13, 0.24], [-0.6, 14.3, 0.2], [-1.9, 15, 0.22], [-6.7, 17.4, 0.22], [-6, 16.7, 0.24], [9.8, -7.4, 0.2], [11.6, -5, 0.22]] as const) skerry(x, z, r)

    // Farmland. Vestfold is small, flat and fertile: grain, potatoes and vegetables between low wooded hills.
    const tones = ['#e3c46a', '#d9b75c', '#a8c65e', '#7fb35a', '#b08a5c', '#c7d27a']
    const field = (x: number, z: number, w: number, d: number, turn: number, k: number) => {
      const g = kit.group(root, x, G, z); g.rotation.y = turn
      kit.box(g, tones[k], w, 0.025, d)
      const dark = ['#cfae55', '#c5a24c', '#98b853', '#70a34d', '#9d794e', '#b7c369'][k]
      for (let i = 0; i < Math.floor(w / 0.24); i++) kit.box(g, dark, 0.07, 0.04, d * 0.94, -w / 2 + 0.16 + i * 0.24, 0, 0)
    }
    for (const [x, z, w, d, t, k] of [
      [-4.6, -18.9, 1.8, 1.4, 0.1, 1], [-3, -20.45, 1.4, 1.1, 0.2, 3], [0.2, -19.9, 1.5, 1.3, 0, 0], [-6.6, -18.7, 1.4, 1.3, 0.2, 5], [-3.6, -14.6, 1.9, 1.5, 0.1, 0], [-3.05, -12.7, 1.5, 1.6, 0.05, 2], [-6.35, -13.4, 1.4, 1.1, 0.2, 4], [-6.3, -11.4, 1.9, 1.8, 0.1, 1], [-3, -10.4, 1.5, 1.8, -0.15, 5], [0.6, -11.2, 1.5, 1.5, 0.3, 0], [3.25, -10.7, 1.2, 1, 0.2, 3],
      [3.45, -8.4, 1.6, 1.5, 0.1, 1], [-1.3, -7.9, 1.8, 1.7, -0.25, 3], [-4.2, -7.6, 1.6, 1.9, -0.1, 0], [-6.2, -8.4, 1.5, 2, 0.05, 2], [-1.3, -5, 1.7, 1.4, -0.2, 4], [-4.2, -4.8, 2, 1.8, 0, 5], [-0.9, -2.7, 1.5, 1.6, 0.1, 0], [-3.4, -2.4, 1.8, 1.7, 0.2, 1], [-5.9, -2.6, 1.6, 1.8, 0.1, 3],
      [2.4, -2.6, 1.0, 1.3, -0.3, 2], [-3.35, 0.5, 1.5, 1.3, 0.35, 2], [-5.5, 0.65, 1.4, 1.4, 0.2, 0], [1.12, 0.8, 0.75, 1.1, 0.4, 1], [2.6, 2.5, 0.9, 1.4, 0.2, 5], [-4.9, 2.8, 1.8, 1.6, 0.4, 4], [-3.4, 7.5, 0.7, 0.9, 0.3, 3], [-3.1, 10.2, 1.3, 1.4, 0.2, 0], [9.35, -5.05, 1, 0.75, 0.2, 0]] as const) field(x, z, w, d, t, k)

    // The wooded hills in the west and north, and Farris, the lake behind Larvik.
    const PALE = '#b7c0a2'
    const EDGE: P2[] = [[-13.1, 12.2], [-12.6, 11.2], [-12.6, 9], [-13.5, 6.4], [-12.3, 4.2], [-12.8, 0.5], [-13.9, -3], [-14.4, -5.5], [-14.1, -8], [-13.7, -11.6], [-11.4, -13.1], [-8.9, -14], [-6.7, -14.1], [-5.5, -14.7], [-6.2, -16.2], [-7.3, -17.6], [-8.6, -19.2], [-8.4, -20.4], [-7.6, -21.4]]
    const SVELVIK: P2[] = [[2.4, -22.8], [3.1, -21.6], [3.4, -20.1], [3.8, -19.1]], HURUM: P2[] = [[6.4, -26], [6.5, -21.4], [6, -19.6], [5.9, -17.7], [6.9, -16.8], [8.4, -16.7], [9.9, -17.3], [11.1, -18.4], [12.5, -26]]
    const main = [...coast, ...west], ours: P2[] = [...EDGE, [-9, -26], [2.4, -26], ...SVELVIK, [5.3, -18], [5.4, -15.8], [30, -15.8], [30, 30], [-13.1, 30]], own = (x: number, z: number) => within(ours, x, z)
    const tree3 = ['#8bb763', '#7fae5c', '#74a355']
    const slopes = oval.children.length, hills = [[-10.7, -8.6, 3.6, 1.5, 2], [-11.8, -2.6, 3.2, 1.7, 5], [-8.3, -14, 3, 1.2, 3], [-12.3, 4.2, 2.6, 1.5, 4], [-6.3, 5.6, 1.7, 0.75, 6], [-11.4, 12.4, 1.7, 1.05, 7]].map(([x, z, r, h, seed]) => kit.hill(oval, x / SQ, z, r, h + G, { rim: R - 0.05, seed, colors: tree3, rough: 0.1, stretch: 1 / SQ }))
    for (const hill of oval.children.slice(slopes)) if (hill instanceof T.Mesh) fade(hill, (x, z) => own(x * SQ, z), PALE)
    hills.push(...[[-17.2, -3.4, 2.6, 1.1, 8], [-16.2, 3.4, 2.2, 0.8, 9], [-13.4, -15.6, 2.6, 0.9, 10], [-16.4, 9, 1.5, 0.5, 11], [8.6, -19.2, 1.5, 0.5, 12]].map(([x, z, r, h, seed]) => kit.hill(oval, x / SQ, z, r, h + G, { rim: R - 0.05, seed, colors: [PALE, '#afb99b'], rough: 0.1, stretch: 1 / SQ })))
    const land = (x: number, z: number) => Math.max(G, ...hills.map((f) => f(x / SQ, z)))
    kit.area(root, lake, [[-8.7, 11], [-8.4, 10.2], [-8.5, 8.4], [-8.1, 6.2], [-8.3, 4], [-8.9, 3.3], [-9.4, 4.4], [-9.3, 6.4], [-9.8, 8.6], [-9.7, 10.3], [-9.2, 11]], { y: G - 0.01, h: 0.03 })
    kit.path(root, lake, [[-8.7, 10.8], [-8.3, 11.8], [-7.5, 12.5], [-7, 13.2]], 0.22, { y: G + 0.015 })
    kit.area(root, lake, [[0.3, 0.9], [0.6, 0.2], [0.4, -0.7], [0, -0.5], [-0.2, 0.4]], { y: G - 0.01, h: 0.03 }) // Akersvannet
    // Where Vestfold ends: Telemark in the west, Buskerud in the north and a corner of Akershus across the fjord lie outside, paler, behind a dashed line.
    kit.area(oval, PALE, wide([...coast.slice(CROSS).reverse(), ...EDGE.slice(1), [-9, -26], [-21, -16], [-26, 0], [-24, 14]]), { h: 0.012, y: G, rim: R - 0.03 })
    kit.area(oval, PALE, wide([...SVELVIK, ...coast.slice(0, 4).reverse(), [5, -26], [2.4, -26]]), { h: 0.012, y: G, rim: R - 0.03 })
    kit.area(oval, PALE, wide(HURUM), { h: G + 0.012, rim: R - 0.03 }); kit.path(root, '#cdc7b2', HURUM.slice(1, -2), 0.36, { y: 0.05 })
    for (const pts of [EDGE, SVELVIK]) { const line = new T.CatmullRomCurve3(pts.map(([x, z]) => new T.Vector3(x, 0, z))), n = Math.round(line.getLength() / 0.55), v = (k: number): [number, number, number] => { const p = line.getPointAt(k); return [p.x, land(p.x, p.z) + 0.05, p.z] }; for (let i = 0; i < n; i++) if (inside(v(i / n)[0], v(i / n)[2], 0.985)) kit.rod(root, '#fff3d6', v(i / n), v((i + 0.55) / n), 0.03) }
    beyond({ own, height: (x, z) => (within(main, x, z) || within(HURUM, x, z) ? land(x, z) : -1) })
    // Numedalslågen, the big river, comes down from the hills and reaches the sea just east of Larvik.
    const LAGEN: P2[] = [[-7.7, -6.9], [-7.2, -4.8], [-7.35, -2.6], [-7.6, -0.4], [-8, 1.4], [-7.4, 2.9], [-6.1, 3.85], [-4.95, 4.4], [-4.3, 5.4], [-4.2, 6.8], [-4.05, 8], [-3.92, 9.3], [-4.3, 10.6], [-4.75, 11.8], [-4.95, 13.6]]
    kit.path(root, SAND, LAGEN, 0.46, { y: G + 0.008 }); kit.path(root, lake, LAGEN, 0.34, { y: G + 0.015 })

    // ---------- roads and rails ----------
    const E18: P2[] = [[-1.7, -21.6], [-1.3, -18.5], [-1.6, -15.5], [-1, -12.4], [0.6, -8.7], [1.3, -5.4], [0.7, -2.6], [-1.1, 0.2], [-1.9, 2.9], [-3.3, 5.6], [-5.4, 8.2], [-7.4, 9.3], [-9, 9.5], [-11, 9.6], [-13.3, 9.9], [-15, 10.6], [-16.4, 11.1]]
    const road = '#5c6068', lane = '#8b8d90'
    const motorway = kit.path(root, road, E18, 0.42, { y: G + 0.035 })
    kit.path(root, '#f1e9c9', E18, 0.03, { y: G + 0.045 })
    for (const [pts, w] of [
      [[[1.3, -5.4], [2.2, -6.6], [3.9, -7.1], [6, -6.2], [7.5, -5.1], [8.05, -4], [8.15, -3.1]], 0.2], [[[3.75, -15], [4.1, -13.9], [4.9, -12.95], [6.4, -12.6], [7.85, -12.6]], 0.2], [[[7.85, -12.55], [7.8, -11.6], [7.68, -10], [7.65, -8.6], [7.45, -6.8], [7.3, -5]], 0.17],
      [[[4.9, -2], [5.5, -1.1], [6.1, 0.2], [6.45, 1.9], [6.3, 3.6], [6.22, 5.1], [6.35, 7.2], [6.35, 9.4], [6.5, 11.6]], 0.18], [[[6.4, 10.2], [7.2, 10.55], [8, 10.8]], 0.13], [[[-2.4, 4.1], [-1.9, 5.3], [-1.3, 6.4]], 0.2], [[[-6.2, 8.8], [-6.1, 10.2], [-6.1, 11.5]], 0.18], [[[-8, 12.9], [-8, 14], [-7.9, 15.3]], 0.16]] as [P2[], number][]) kit.path(root, lane, pts, w, { y: G + 0.03 })
    // The canal bridge, the bridges to Tjøme and Hvasser, and the new one over the end of Farris.
    const span = (x: number, z: number, len: number, w: number, turn: number, y = G) => { const g = kit.group(root, x, y, z); g.rotation.y = turn; kit.box(g, '#c9ccd0', w, 0.07, len, 0, -0.02, 0); for (const s of [-1, 1]) { kit.box(g, '#e9edf0', 0.025, 0.1, len, (s * w) / 2, 0.04, 0); kit.box(g, '#a9acb2', w * 0.8, G, 0.1, 0, -G - 0.02, s * len * 0.2) } return g }
    span(5.45, -1.05, 1.7, 0.3, 0.48); span(6.22, 5, 1.1, 0.26, 0); span(7.3, 10.5, 0.9, 0.2, 1.35)
    span(-4.2, 6.7, 0.9, 0.5, -0.68, G - 0.02); span(-4.72, 11.72, 0.75, 0.32, -0.95, G - 0.02) // the motorway and the railway over the Lågen
    const farris = span(-9.05, 9.5, 1.5, 0.5, Math.PI / 2, G - 0.02)
    for (const s of [-1, 1]) { kit.rod(farris, '#eef2f4', [s * 0.24, 0, 0], [0, 1.15, 0], 0.03); for (const k of [-0.62, -0.35, 0.35, 0.62]) kit.rod(farris, '#eef2f4', [0, 1.05, 0], [s * 0.24, 0.05, k], 0.008) }
    // In the north it runs along the platform inside the cliff at Holmestrand (`inHall` counts from the middle of the hall), in the south well into the hill, so that the whole train is gone before it stops.
    const inHall = (x: number, z: number): P2 => [2.3 + 0.4976 * x + 0.8674 * z, -15.75 - 0.8674 * x + 0.4976 * z]
    const RAIL: P2[] = [inHall(1.55, -0.3), inHall(0.4, -0.3), inHall(-0.4, -0.3), inHall(-1.1, -0.3), inHall(-1.55, -0.48), [0.62, -14.22], [0.3, -13.6], [1, -12.8], [3.2, -12], [4.9, -10.3], [5.2, -8.4], [4.9, -6.4], [4.1, -4.9], [3.6, -3.2], [3, -1.3], [2.1, 0.6], [1.3, 3], [0.3, 4.6], [-1.5, 5], [-2.6, 6.4], [-2.9, 8.6], [-4, 11.2], [-5.4, 12.2], [-7, 12.35], [-8.6, 12.55], [-9.9, 12.55], [-11.4, 12.5]]
    kit.path(root, '#8a7c6d', RAIL, 0.26, { y: G + 0.05 })
    const track = kit.path(root, '#6c5a4b', RAIL, 0.16, { y: G + 0.06 })
    for (const s of [-0.045, 0.045]) kit.path(root, '#d4d6d8', RAIL.map(([x, z], i): P2 => { const [a, b] = RAIL[Math.max(0, i - 1)], [c, d] = RAIL[Math.min(RAIL.length - 1, i + 1)], l = Math.hypot(c - a, d - b); return [x - (s * (d - b)) / l, z + (s * (c - a)) / l] }), 0.018, { y: G + 0.07 })
    const portal = (x: number, z: number, turn: number) => { const g = kit.group(root, x, G, z); g.rotation.y = turn; kit.box(g, '#b3aca2', 0.7, 0.62, 0.3, 0, 0, -0.1); kit.box(g, '#1d1c22', 0.36, 0.42, 0.04, 0, 0, 0.05) }
    portal(0.43, -13.88, -0.52); portal(-10.05, 12.55, Math.PI / 2)

    // ---------- towns ----------
    const WHITE = '#fbf7ee', RED = '#b5452f', YEL = '#e7bd5c', BLUE = '#8fb0c4', GREEN = '#9bb58f', PINK = '#e3b9a5'
    const roofs = ['#a24f38', '#8d4433', '#5b5557', '#6f4a3e']
    const town = (list: readonly (readonly [number, number, number, string, number?])[]) => { for (const [x, z, turn, c, s = 1] of list) kit.house(root, c, x, z, { w: 0.58 * s, d: 0.72 * s, h: 0.5 * s, y: land(x, z), turn, roof: roofs[Math.floor(dice(x, z) * 4)], chimney: dice(z, x) > 0.4 }) }
    town([
      // Tønsberg, east of the castle hill. The wharf, Bryggen, comes further down.
      [7.48, -4.25, 0.2, YEL], [7.48, -3.28, 0, WHITE], [8.6, -4.35, 0.3, WHITE], [8.8, -3.25, 0.3, BLUE], [9.6, -3.95, 0.2, WHITE], [6.85, -4.95, 0.5, RED, 0.8],
      // Horten and Åsgårdstrand.
      [6.75, -13.15, 0.1, WHITE], [7.65, -13.1, -0.1, YEL], [7.15, -12.05, 0.1, RED], [6.2, -12.05, 0.1, BLUE], [8.4, -12.2, 1.4, WHITE, 0.9], [8.4, -11.45, 1.4, YEL, 0.7],
      [8.12, -9.3, 1.5, WHITE, 0.8], [6, -8.35, 0.2, WHITE], [6.85, -7.55, 0.1, YEL], [10, -5.85, 0.7, RED, 0.7],
      // Nøtterøy, Tjøme and Hvasser: summer houses, most of them white.
      [6.95, 0.4, 0.3, WHITE], [7.3, 1.5, 1.4, YEL], [5.65, 0.95, 1.6, WHITE], [5.55, 2, 1.55, RED], [7.3, 2.7, 1.4, WHITE], [5.6, 3.2, 1.6, WHITE], [7, 3.6, 0.6, BLUE], [5.78, 6.5, 1.55, WHITE, 0.8], [6.9, 7.3, 1.5, RED, 0.8], [5.85, 8.5, 1.6, WHITE, 0.7], [6.85, 9.3, 1.5, YEL, 0.75], [8.25, 10.3, 0.4, WHITE, 0.6], [8.2, 11.2, 0.9, RED, 0.6], [4.3, 6.2, 0.2, RED, 0.7],
      // Sandefjord.
      [-2.25, 7.3, 1.6, WHITE, 0.8], [-2.25, 8.15, 1.5, YEL, 0.9], [-0.68, 5.56, 0.1, PINK], [0.14, 5.46, -0.1, RED], [0.95, 5, -0.1, WHITE, 0.8], [0.52, 6.42, -0.2, WHITE], [0.75, 7.35, -0.9, YEL, 0.9], [2.35, 6.7, -0.4, BLUE, 0.9], [2.3, 7.95, -0.9, WHITE], [2.35, 9.6, 1.6, WHITE, 0.8], [0.5, 9.6, 1.6, YEL, 0.75], [0.52, 11.1, 1.55, WHITE, 0.7], [-2.1, 11.3, 1.6, WHITE, 0.8],
      // Larvik and Stavern.
      [-6.6, 10.35, 0.1, YEL, 0.9], [-6.5, 11.35, 0, WHITE, 0.8], [-4.5, 9.2, 0.3, WHITE], [-5.45, 9.45, -0.2, BLUE], [-7.42, 14.45, 1.45, YEL, 0.75], [-7.35, 15.15, 1.5, WHITE, 0.7], [-8.6, 14.5, 1.5, RED, 0.8], [-8.6, 13.7, 1.5, WHITE, 0.8]])
    // Farms: a white house, a red barn and a silo.
    for (const [x, z, t] of [[-5.2, -20.4, 0.3], [1.9, -20.2, 0.1], [-4.7, -13.1, 0.2], [-4.7, -10.1, 0.5], [-1.35, -10.4, -0.3], [1.9, -9.6, 0.2], [-2.6, -6.4, 0.1], [-6, -5.6, 0.4], [-2.1, -0.9, 0.7], [-4.6, -0.9, 0.2], [-6.9, 1.6, 0.3], [3.65, -0.1, -1.25], [-3.4, 3.6, 0.6]] as const) {
      const g = kit.group(root, x, G, z); g.rotation.y = t
      kit.house(g, WHITE, -0.42, 0.1, { w: 0.46, d: 0.6, h: 0.42, roof: '#5b5557' }); kit.house(g, '#a8402e', 0.35, 0, { w: 0.55, d: 0.95, h: 0.42, roof: '#6b655f', chimney: false, door: false, pitch: 0.6 }); kit.disk(g, '#d9dde0', 0.11, 0.62, 0.78, 0, -0.2); kit.ball(g, '#c3c8cc', 0.11, 0.78, 0.62, -0.2, 0.07)
    }
    // Høyjord, the only stave church in the county.
    { const g = kit.group(root, -7.6, land(-7.6, -9.9) - 0.02, -9.9); g.rotation.y = 1.5; kit.house(g, '#5d3f2b', 0, 0, { w: 0.62, d: 0.95, h: 0.42, roof: '#4a3426', pitch: 0.95, chimney: false }); kit.box(g, '#5d3f2b', 0.2, 0.4, 0.2, 0, 0.85, 0.1); kit.cone(g, '#4a3426', 0.18, 0.5, 0, 1.22, 0.1, 4).rotation.y = Math.PI / 4 }
    // Churches in Sandefjord and Larvik, brick and wood.
    const church = (x: number, z: number, turn: number, wall: string, roof: string) => { const g = kit.group(root, x, G, z); g.rotation.y = turn; kit.house(g, wall, 0, -0.35, { w: 0.6, d: 1, h: 0.55, roof, chimney: false, door: false, pitch: 0.75 }); kit.box(g, wall, 0.34, 1, 0.34, 0, 0, 0.3); kit.cone(g, roof, 0.27, 0.65, 0, 1, 0.3, 4).rotation.y = Math.PI / 4; kit.box(g, kit.window, 0.12, 0.2, 0.02, 0, 0.6, 0.475) }
    church(1.5, 6.2, -0.3, '#a8553f', '#4f6b62'); church(-5.4, 11.35, 0.1, WHITE, '#6d3f33') // Larvik’s stands down by the harbour
    // The mound of Gokstad. Its ship is in Oslo now, like the one from Oseberg.
    for (const [x, z, r] of [[1.5, 7.35, 0.38]] as const) { kit.lathe(root, '#7fae55', [[r, 0], [r * 0.88, 0.1], [r * 0.6, 0.23], [r * 0.25, 0.29], [0, 0.29]], x, G - 0.01, z, 18); kit.box(root, '#8b857c', 0.1, 0.16, 0.06, x + r + 0.06, G, z + 0.1) }
    // Minnehallen in Stavern: a pyramid with the names of the sailors who did not come home from two world wars.
    kit.disk(root, '#a39c92', 0.62, 0.08, -7.55, G, 15.85, 0.62, 4).rotation.y = Math.PI / 4; kit.cone(root, '#8f887e', 0.5, 0.62, -7.55, G + 0.08, 15.85, 4).rotation.y = Math.PI / 4
    // Bryggen in Tønsberg: old warehouses with their gables to the water, and tables in front.
    ;(['#b5452f', '#e7bd5c', '#fbf7ee', '#8c3f2f', '#c98a4b'] as const).forEach((c, i) => kit.house(root, c, 7 + i * 0.56, -2.4 + 0.02 * i, { w: 0.42, d: 0.6, h: 0.55 + 0.1 * (i % 2), y: G, roof: roofs[i % 4], chimney: false, pitch: 0.75 }))
    kit.box(root, '#a07c57', 2.7, 0.07, 0.3, 7.9, G - 0.05, -1.72)
    for (let i = 0; i < 5; i++) { kit.disk(root, '#ffffff', 0.07, 0.12, 6.75 + i * 0.52, G + 0.02, -1.75, 0.07, 8); kit.cone(root, ['#d8573c', '#fffaf0'][i % 2], 0.17, 0.09, 6.75 + i * 0.52, G + 0.33, -1.75, 8); kit.rod(root, '#eeeeee', [6.75 + i * 0.52, G, -1.75], [6.75 + i * 0.52, G + 0.38, -1.75], 0.01) }
    // Horten: the navy's old yard, with a grey ship at the quay.
    kit.block(root, '#c79a5e', 1.2, 0.5, 0.45, 5.6, -13.3, { floors: 2, turn: 0.1, roof: '#8d4433' })
    { const g = kit.live(root, 6.6, 0, -14.45); g.rotation.y = 0.15; hull(kit, g, ['#7f8a92', '#929da5'], { len: 1.7, beam: 0.34, side: 0.2, rise: 0.06, sharp: 3 }); kit.box(g, '#8f9aa2', 0.6, 0.18, 0.22, -0.05, 0.16, 0); kit.box(g, '#a4aeb5', 0.24, 0.16, 0.18, 0.05, 0.34, 0); kit.rod(g, '#5f6a72', [0.02, 0.5, 0], [0.02, 0.85, 0], 0.015); kit.rod(g, '#6d7880', [0.45, 0.22, 0], [0.68, 0.27, 0], 0.02) }
    for (const [x, z] of [[8.45, -3.6], [6.15, -1.95], [9.1, -1.95], [8.25, -8.7], [8.1, -12.9], [-1.95, 6.7], [0.1, 7.75], [-5.8, 12.3], [4.15, -15.3], [6.6, 12.1], [5.95, 0], [-8.2, 14.9]] as const) kit.lamp(root, x, z, G)
    for (const [x, z, h] of [[-1.9, 7.75, 1], [6.9, 11.2, 0.9], [10.2, -10.5, 1], [-7.45, 13.6, 0.9]] as const) kit.flag(root, x, G, z, { h })

    // ---------- trees ----------
    const busy: [number, number, number][] = [[5.6, -3.5, 1.7], [2.9, -5.3, 1.2], [7.4, -10.6, 1.6], [2, -15.8, 2.2], [-3.3, 12.8, 1.4], [-7.9, 11.1, 1.1], [-7.6, -9.9, 1], [-10, 12.5, 1.2], [-9, 7, 1.2]]
    const onWay = [E18, RAIL, LAGEN].map((p) => new T.CatmullRomCurve3(p.map(([x, z]) => new T.Vector3(x, 0, z))).getPoints(160)).flat()
    const taken = (x: number, z: number) => !inside(x, z) || !own(x, z) || busy.some(([a, b, r]) => Math.hypot(x - a, z - b) < r) || onWay.some((v) => Math.hypot(x - v.x, z - v.z) < 0.5) || (x > -9.9 && x < -8 && z > 3 && z < 11.3)
    for (const [x, z, r, n, s] of [[-10, -8.4, 3, 34, 1], [-11, -2.6, 2.8, 32, 2], [-8.2, -13.8, 2.6, 26, 3], [-11.4, 4.4, 2.4, 28, 4], [-6.4, 5.7, 1.5, 15, 5], [-11, 12, 1.6, 9, 6], [-12, 8, 1.3, 7, 7], [-2.8, -16.6, 1.5, 10, 8], [-7.4, 3.4, 0.9, 5, 9], [-6.8, 8, 0.7, 4, 10], [-8.6, -5.6, 1.4, 11, 11], [-9.4, 1.2, 1.3, 11, 12], [-4.7, -16.4, 1.2, 9, 13], [-7.6, -11.9, 1, 5, 14], [-7.4, -20.4, 1, 6, 15], [-2.9, -18.4, 0.8, 4, 16]] as const) kit.forest(root, x, z, r, n, { height: land, size: 0.85, seed: s, skip: taken })
    const leafy = (x: number, z: number, h: number) => kit.tree(root, x, z, h, land(x, z) - 0.02, ['#7fae55', '#6fa04c', '#8dbb5f'][Math.floor(dice(x, z) * 3)])
    for (const [x, z] of [[5.9, 4], [6.6, 6.4], [6.55, 8.5], [5.95, 9.6], [6.75, 10.4], [4.32, 5.52], [4.2, 6.88], [2.2, 10.4], [2.5, 4.6], [0.6, 10.4], [0.4, 12], [-2, 9.4], [5.7, -7.3], [3.1, 1.6], [3.6, -9.7], [1.8, -7.6], [-0.4, -4.1], [-2.3, -3.8], [-4.8, -6.4], [-4.7, -11.95], [-2, -12], [-1.8, -14], [0, -6.4], [-2, 1.6], [-4.1, 1.7], [-0.6, 3.1], [-4.3, 7], [-9.2, 15], [-8.7, 15.8], [-9.6, 13.9], [5.2, -12], [-3.9, -9.1], [-0.6, -14.2]] as const) if (!onWay.some((v) => Math.hypot(x - v.x, z - v.z) < 0.4)) leafy(x, z, 0.75 + 0.35 * dice(x, z))

    // ---------- the castle hill in Tønsberg ----------
    const CX = 5.6, CZ = -3.5, TOP = 1.05
    const rock = kit.group(root, CX, G - 0.02, CZ); rock.scale.set(0.92, 1, 1.12)
    kit.lathe(rock, '#8b857c', [[1.42, 0], [1.24, 0.35], [1.12, 0.8], [1.02, TOP], [0, TOP]], 0, 0, 0, 13)
    kit.lathe(rock, '#8fbb64', [[1.04, TOP], [0.9, TOP + 0.05], [0, TOP + 0.05]], 0, 0, 0, 13)
    for (let i = 0; i < 15; i++) { const a = i * 1.7, r = 1.32 - 0.12 * (i % 3); kit.ball(rock, ['#7f9d58', '#6f9450', '#9a948a'][i % 3], 0.2, Math.cos(a) * r, 0.12 + 0.24 * (i % 3), Math.sin(a) * r, 0.16) }
    const castle = kit.live(root, CX, G + TOP + 0.03, CZ)
    const tower = kit.live(castle, 0, 0, -0.1)
    kit.box(tower, '#a7a198', 0.52, 0.12, 0.52); kit.box(tower, '#b8b2a7', 0.4, 1.02, 0.4, 0, 0.1, 0); kit.box(tower, '#a7a198', 0.48, 0.1, 0.48, 0, 1.08, 0)
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (i !== 1 || j !== 1) kit.box(tower, '#b8b2a7', 0.12, 0.12, 0.12, (i - 1) * 0.175, 1.18, (j - 1) * 0.175)
    for (const y of [0.35, 0.72]) for (let s = 0; s < 4; s++) { const p = kit.box(tower, kit.window, 0.08, 0.2, 0.03, Math.sin((s * TAU) / 4) * 0.2, y, Math.cos((s * TAU) / 4) * 0.2); p.rotation.y = (s * TAU) / 4 }
    kit.flag(tower, 0, 1.2, 0, { h: 0.7 })
    const old = kit.live(castle), stones: { g: T.Group; at: number; h: number }[] = []
    const raise = (x: number, z: number, turn: number, at: number, h: number, make: (g: T.Group) => void) => { const g = kit.live(old, x, 0, z); g.rotation.y = turn; make(g); stones.push({ g, at, h }) }
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; raise(Math.sin(a) * 0.86, Math.cos(a) * 1.02, a, 1 + i * 0.13, 0.5, (g) => { kit.box(g, '#aaa396', 0.5, 0.32, 0.1); for (const k of [-0.17, 0, 0.17]) kit.box(g, '#b8b1a4', 0.09, 0.09, 0.1, k, 0.32, 0) }) }
    raise(-0.3, 0.05, 0, 2.5, 1.2, (g) => { kit.box(g, '#a9543c', 0.46, 0.95, 0.42); for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) kit.box(g, '#a9543c', 0.13, 0.12, 0.12, u * 0.165, 0.95, v * 0.15); kit.box(g, '#ffcf73', 0.07, 0.16, 0.02, 0, 0.55, 0.21) })
    raise(0.4, 0.2, 0.4, 2.8, 0.9, (g) => kit.house(g, '#b9b2a6', 0, 0, { w: 0.38, d: 0.6, h: 0.36, roof: '#6d4a35', pitch: 0.9, chimney: false }))
    raise(0.08, -0.5, -0.3, 3.1, 1, (g) => { kit.house(g, '#d2ccc0', 0, 0, { w: 0.34, d: 0.44, h: 0.36, roof: '#5b5557', pitch: 1, chimney: false }); kit.box(g, '#e2b04a', 0.02, 0.18, 0.02, 0, 0.72, 0.2); kit.box(g, '#e2b04a', 0.1, 0.02, 0.02, 0, 0.83, 0.2) })
    act('castle', castle, {
      seconds: 10,
      cues: [[0.1, () => sound.glide(500, 160, { dur: 0.6 })], ...stones.map((s, i): Cue => [s.at + 0.1, () => sound.note(48 + (i % 5) * 2, { dur: 0.12, voice: 'wood', vol: 0.12 })]), [3.7, () => sound.tune('60:.5 67:.5 72:1', { bpm: 170, voice: 'brass', vol: 0.09 })],
        [5.2, () => sound.hiss({ from: 500, to: 1600, dur: 1.8, vol: 0.16 })], ...[5.2, 5.6, 6, 6.4].map((t, i): Cue => [t, () => sparks.burst(spot(old, [-0.3, 0.36, 0.1, -0.2][i], 0.4, [0.05, 0.25, -0.6, 0.4][i]), { n: 34, colors: ['#ff8a2b', '#ffd34d', '#8d8781'], speed: 0.7, up: 1.7, gravity: -0.3, life: 1.1, size: 0.08 })]), [8, () => { sound.tune('67:.5 72:.5 76:.5 79:1.5', { bpm: 220, voice: 'glass' }); sparks.burst(spot(castle, 0, 1.7, 0), { n: 30, colors: ['#ba1f33', '#ffffff', '#3f64a8'], speed: 1.1, up: 1.4 }) }]],
      play(t) {
        // 1300: a king's castle. 1503: burnt down. 1888: somebody misses it.
        tower.scale.set(1, Math.max(0.01, 1 - ramp(t, 0.1, 0.7) + pop(part(t, 7.4, 8.1)) * (t > 7.4 ? 1 : 0)), 1)
        tower.visible = t < 0.7 || t > 7.4
        stones.forEach(({ g, at, h }, i) => { const k = pop(part(t, at, at + 0.4)) * (1 - ramp(t, 5.6 + (i % 5) * 0.15, 6.8 + (i % 5) * 0.12)); g.visible = t > at && k > 0.01; g.position.y = 0; g.scale.y = Math.max(0.01, k); void h })
      },
      focus: 0.19, look: [0, 0.45, 0], photo: 4.4,
    })

    // ---------- Jarlsberg ----------
    const JX = 2.9, JZ = -5.3
    { const g = kit.group(root, JX - 0.35, G, JZ - 0.35); g.rotation.y = 0.7; kit.block(g, '#f1dfae', 1.3, 0.55, 0.5, 0, 0, { floors: 2, roof: '#a24f38', bays: 5 }); kit.box(g, '#f1dfae', 0.2, 0.85, 0.2, 0, 0, 0); kit.cone(g, '#4f6b62', 0.17, 0.3, 0, 0.85, 0, 8) }
    const dairy = kit.live(root, JX + 0.3, G, JZ + 0.6)
    const cow = (p: T.Object3D, x: number, z: number, turn: number, c = '#8c4a2f') => { const g = kit.live(p, x, 0, z); g.rotation.y = turn; kit.ball(g, c, 0.2, 0, 0.25, 0, 0.12, 0.1); kit.ball(g, '#f3ece0', 0.09, -0.05, 0.28, 0.05, 0.08, 0.07); for (const u of [-0.12, 0.12]) for (const v of [-0.05, 0.05]) kit.box(g, c, 0.04, 0.17, 0.04, u, 0, v); const head = kit.live(g, 0.19, 0.31, 0); kit.ball(head, c, 0.075, 0.05, 0.02, 0, 0.06, 0.055); kit.ball(head, '#efd9c5', 0.035, 0.115, 0.005, 0); for (const s of [-1, 1]) kit.cone(head, '#efe6d3', 0.012, 0.05, 0.03, 0.07, s * 0.035, 5); return { g, head } }
    const cows = [cow(dairy, -1.05, 0.4, 0.4), cow(dairy, -0.4, 0.95, 1.1, '#5b3a2c')]
    const wheel = kit.live(dairy, 0, 0.27, 0); kit.box(dairy, '#8a6238', 0.62, 0.06, 0.5, 0, 0.2, 0); for (const [u, v] of [[-0.26, -0.2], [0.26, -0.2], [-0.26, 0.2], [0.26, 0.2]]) kit.box(dairy, '#6d4c39', 0.05, 0.2, 0.05, u, 0, v)
    // A wheel with a slice cut out, so that the holes can be seen.
    const cheese = new T.CylinderGeometry(0.26, 0.26, 0.17, 26, 1, false, 0.75, TAU - 1).translate(0, 0.085, 0); kit.mesh(wheel, cheese, '#e9b93f')
    for (const a of [0.75, 0.75 + TAU - 1]) { const f = kit.group(wheel); f.rotation.y = a; const m = kit.box(f, '#f7e08a', 0.012, 0.168, 0.255, 0, 0.001, 0.129); m.name = 'cut' }
    const wedge = kit.live(wheel); kit.mesh(wedge, new T.CylinderGeometry(0.26, 0.26, 0.17, 6, 1, false, -0.23, 0.92).translate(0, 0.085, 0), '#f0c754')
    const holes = Array.from({ length: 9 }, (_, i) => { const f = kit.group(wheel); f.rotation.y = i % 2 ? 0.75 : 0.75 + TAU - 1; const h = kit.live(f, i % 2 ? 0.01 : -0.01, 0.035 + 0.1 * dice(i, 2), 0.05 + 0.17 * dice(i, 5)); kit.ball(h, '#c08f2c', 0.018 + 0.016 * dice(i, 8), 0, 0, 0, undefined, 0.02); return h })
    const mouse = kit.live(wheel, 0.05, 0.17, -0.06); kit.ball(mouse, '#9b9188', 0.035, 0, 0.02, 0); for (const s of [-1, 1]) kit.ball(mouse, '#d9b3a8', 0.017, s * 0.025, 0.055, 0, 0.017, 0.006); kit.ball(mouse, '#2b2430', 0.008, 0, 0.02, 0.036)
    const maker = kit.person(dairy, -0.76, 0, 0, { coat: '#ffffff', trousers: '#4a5a70', hat: '#ffffff', turn: 1.2 })
    secret('jarlsberg', dairy, {
      seconds: 9,
      cues: [[0.5, () => sound.glide(300, 620, { dur: 0.9 })], ...holes.map((_, i): Cue => [1.8 + i * 0.3, () => sound.note(67 + ((i * 5) % 12), { dur: 0.09, voice: 'wood', vol: 0.14 })]), [5, () => { sound.tune('76:.4 79:.4 84:.8', { bpm: 260, voice: 'glass' }); sparks.burst(spot(wheel, 0, 0.3, 0.3), { n: 16, colors: ['#f7e08a', '#ffffff'], speed: 0.6, up: 1 }) }], [6.6, () => { sound.glide(1800, 2600, { dur: 0.12, vol: 0.05 }); sound.glide(1900, 2700, { dur: 0.12, vol: 0.05, delay: 0.2 }) }]],
      play(t) {
        const big = 1 + 1.25 * ramp(t, 0.4, 1.4) * (1 - ramp(t, 8, 8.8))
        wheel.scale.setScalar(big); wheel.rotation.y = 0.65 * ramp(t, 0.4, 1.4) * (1 - ramp(t, 8, 8.8)); wheel.position.y = 0.27
        wedge.visible = t < 0.8 || t > 8.6
        holes.forEach((h, i) => size(h, t ? pop(part(t, 1.8 + i * 0.3, 2.1 + i * 0.3)) * (1 - ramp(t, 8.2, 8.7)) : 0))
        mouse.position.y = 0.1 + 0.075 * hold(t, 6.3, 6.6, 7.6, 7.9); mouse.visible = t > 6.2 && t < 7.95; mouse.rotation.y = 0.5 * Math.sin(t * 7)
        maker.armR.rotation.x = -1.6 * hold(t, 0.2, 0.6, 5, 5.4) + 0.3 * Math.sin(t * 8) * hold(t, 0.4, 0.8, 4.8, 5.2); maker.armL.rotation.x = -2.6 * hold(t, 6.4, 6.6, 7.8, 8.1); maker.g.position.y = 0.09 * hop(t, 6.45, 6.75)
        cows.forEach((c, i) => (c.head.rotation.z = 0.5 * hold(t, 1.2, 1.7, 7.8, 8.4) * (i ? 0.8 : 1)))
      },
      idle(t) { cows.forEach((c, i) => (c.head.rotation.z = -0.7 * Math.max(0, Math.sin(t * 0.5 + i * 2)))); maker.armR.rotation.x = -0.6 + 0.25 * Math.sin(t * 2) },
      focus: 0.14, look: [0, 0.3, 0], photo: 5.2,
    })

    // ---------- the mound at Oseberg ----------
    // It opens like a box. The finale takes the whole mound away for a while, and brings one of its own.
    const oseberg = kit.live(root, 8.35, G - 0.02, -6), tomb = { r: 0.58, h: 0.42 }
    kit.disk(oseberg, '#6b86a0', tomb.r * 0.9, 0.03); kit.box(oseberg, '#8b857c', 0.11, 0.2, 0.06, 0.5, 0, 0.42).rotation.y = 0.5
    const faces: T.Object3D[] = [] // the blue clay inside, hidden while the mound is shut
    const turf = [0, 1].map((i) => {
      const side = kit.group(oseberg); side.rotation.y = 0.65 + i * Math.PI
      const g = kit.live(side, -tomb.r), half: P2[] = [[tomb.r, 0], [tomb.r * 0.9, tomb.h * 0.36], [tomb.r * 0.62, tomb.h * 0.8], [tomb.r * 0.28, tomb.h], [0, tomb.h]]
      const cap = kit.group(g, tomb.r); kit.mesh(cap, new T.LatheGeometry(half.map(([a, b]) => new T.Vector2(Math.max(a, 1e-4), b)), 12, Math.PI, Math.PI), '#7fae55'); const face = kit.live(cap); faces.push(face); kit.cut(face, '#7b8c9c', [...half.map(([a, b]): P2 => [-a, b]), ...half.slice(0, -1).reverse()], 0.02, -0.014, -0.004).rotation.y = Math.PI / 2
      return g
    })
    const relic = kit.live(oseberg, 0, 0.12, 0); relic.rotation.y = 0.65 + Math.PI / 2
    // The ship as a jigsaw: planks along both sides, frames, and the two carved ends.
    const jig = Array.from({ length: 26 }, (_, i) => {
      const g = kit.live(relic), tone = ['#6b4227', '#7d5030', '#8a5c38'][i % 3]
      if (i < 18) { const s = i % 2 ? 1 : -1, row = Math.floor(i / 2) % 3, col = Math.floor(i / 6) - 1; g.position.set(col * 0.29, 0.03 + row * 0.055, s * (0.07 + row * 0.035) * (col ? 0.75 : 1)); g.rotation.y = -s * col * 0.32; kit.box(g, tone, 0.3, 0.05, 0.02) } else if (i < 24) { g.position.set((i - 20.5) * 0.13, 0.02, 0); kit.box(g, '#a8713f', 0.03, 0.03, 0.2) } else { const s = i === 24 ? 1 : -1; g.position.set(s * 0.42, 0.05, 0); kit.tube(g, '#c98f4c', [[0, 0, 0], [s * 0.09, 0.13, 0], [s * 0.09, 0.3, 0], [s * 0.01, 0.37, 0], [-s * 0.05, 0.31, 0], [0, 0.26, 0]], 0.022) }
      return { g, x: g.position.x, y: g.position.y, z: g.position.z, turn: g.rotation.y }
    })
    const digger = doll(kit, oseberg, '#3f64a8', 0.12, tomb.h - 0.03, 0.05, { hat: '#d9bd7a', hair: '#a5532f' }); digger.scale.setScalar(0.8)
    const fox = kit.live(oseberg); kit.ball(fox, '#d9702e', 0.12, 0, 0.12, 0, 0.065, 0.055); kit.ball(fox, '#d9702e', 0.055, 0.14, 0.17, 0); kit.cone(fox, '#f7efe0', 0.03, 0.07, 0.17, 0.16, 0, 7).rotation.z = -Math.PI / 2; for (const s of [-1, 1]) { kit.cone(fox, '#8a3f1c', 0.018, 0.05, 0.13, 0.21, s * 0.03, 4); for (const u of [-0.07, 0.07]) kit.box(fox, '#5a2f1c', 0.02, 0.09, 0.02, u, 0, s * 0.03) } const brush = kit.live(fox, -0.1, 0.13, 0); kit.ball(brush, '#d9702e', 0.09, -0.08, 0, 0, 0.035, 0.035); kit.ball(brush, '#f7efe0', 0.03, -0.16, 0, 0)
    every(() => { oseberg.visible = !oseberg.userData.away; oseberg.userData.away = false })
    act('oseberg', oseberg, {
      seconds: 11, solo: true,
      cues: [[0.3, () => sound.tune('79:.3 82:.3', { bpm: 220, voice: 'glass' })], ...[1.6, 2.1, 2.6].map((s, i): Cue => [s, () => { sound.hiss({ from: 700, to: 260, dur: 0.15, vol: 0.18 }); if (i === 2) sound.note(84, { voice: 'glass' }); sparks.burst(spot(oseberg, 0.15, tomb.h, 0.15), { n: 6, colors: ['#6a4a34', '#7fae55'], up: 1, speed: 0.5 }) }]), [3.2, () => { sound.glide(60, 130, { dur: 0.9, type: 'sawtooth', vol: 0.07 }); sound.hiss({ from: 200, to: 600, dur: 0.9, vol: 0.18 }) }], [4.3, () => sound.glide(300, 900, { dur: 0.7, vol: 0.07 })], ...Array.from({ length: 13 }, (_, i): Cue => [5.6 + i * 0.14, () => sound.note([62, 64, 65, 69, 67, 69, 72, 74, 72, 74, 77, 79, 81][i], { voice: 'wood', dur: 0.12, vol: 0.16 })]), [7.6, () => sound.tune('74:.5 77:.5 81:1.5', { bpm: 190, voice: 'glass' })], [9.5, () => sound.note(38, { voice: 'wood', dur: 0.3, vol: 0.26 })]],
      play(t) {
        const open = hold(t, 3.1, 4.1, 8.9, 9.6), up = hold(t, 3.8, 5, 8.2, 9.1); turf.forEach((g) => (g.rotation.z = 1.5 * open)); for (const f of faces) f.visible = open > 0.01; relic.visible = open > 0.02; relic.position.y = 0.03 + 0.62 * up; relic.scale.setScalar(1 + 0.5 * up)
        // Up it comes, all over the place, and somebody has to find out what goes where.
        jig.forEach(({ g, x, y, z, turn }, i) => { const loose = hold(t, 4.3, 4.9, 5.5 + i * 0.07, 5.85 + i * 0.07), a = i * 2.4; g.position.set(x + Math.cos(a) * 0.45 * loose, y + (0.1 + 0.45 * dice(i, 3)) * loose, z + Math.sin(a) * 0.4 * loose); g.rotation.set(5 * dice(i, 5) * loose, turn + 4 * dice(i, 6) * loose, 3 * dice(i, 7) * loose) })
        const flee = part(t, 1, 1.9), back = ramp(t, 9.8, 10.7); fox.visible = t < 1.9 || t > 9.8; fox.position.set(t < 5 ? 0.02 + 1.1 * flee : lerp(1.2, 0.02, back), t < 5 ? lerp(tomb.h - 0.01, 0, Math.min(1, flee * 2)) + 0.12 * Math.abs(Math.sin(flee * 12)) : lerp(0, tomb.h - 0.01, ramp(back, 0.4, 1)), 0.1); fox.rotation.y = t < 5 || back >= 1 ? 0 : Math.PI; brush.rotation.z = 0.25 * Math.sin(t * 6)
        size(digger, 0.8 * hold(t, 1.2, 1.5, 9.4, 9.8)); digger.position.set(lerp(0.12, 0.72, ramp(t, 2.8, 3.3)), lerp(tomb.h - 0.03, 0, ramp(t, 2.9, 3.3)) + 0.1 * Math.max(...[2.8, 7.7, 8].map((s) => hop(t, s, s + 0.3))), lerp(0.05, 0.62, ramp(t, 2.8, 3.3))); digger.rotation.set(0.45 * Math.max(...[1.5, 2, 2.5].map((s) => hop(t, s, s + 0.3))), lerp(0.6, -2.4, ramp(t, 3, 3.4)), 0)
      },
      idle(t) { for (const f of faces) f.visible = false; brush.rotation.z = 0.2 * Math.sin(t * 2.2) },
      focus: 0.14, look: [0, 0.45, 0], photo: 7.8,
    })

    // ---------- the ship in Tønsberg ----------
    const yard = kit.live(root, 9.5, 0, -0.85)
    kit.box(root, '#a07c57', 1.1, 0.07, 0.24, 9.05, 0.16, -1.42).rotation.y = 0.1
    const saga = longship(kit, yard); saga.position.set(0.1, 0, 0); saga.rotation.y = -0.1
    const twin = longship(kit, yard, { wood: '#8f7a63', light: '#b9a78f', sail: '#6f8ea6' })
    const crew = ['#2f7fc1', '#e0b04a', '#7a4fa0', '#3f8f6a'].map((c, i) => { const g = doll(kit, saga, c, -0.5 + i * 0.3, 0.06, i % 2 ? 0.06 : -0.06, { turn: Math.PI / 2, hair: ['#e0b04a', '#6d4630', '#2b2024', '#a5532f'][i] }); g.scale.setScalar(0.72); return g })
    const twenty = kit.live(yard, 1.5, 1.75, 0.6); kit.sign(twenty, '20 seconds', 0.3); twenty.rotation.y = 0.7
    const route = new T.CatmullRomCurve3([[0.1, 0], [1.1, 0], [1.9, 0.45], [1.7, 1.15], [0.9, 1.3], [0, 1], [-0.45, 0.4], [0.1, 0]].map(([x, z]) => new T.Vector3(x, 0, z)))
    secret('saga', yard, {
      seconds: 12,
      cues: [[0.3, () => sound.tune('60:.5 64:.5 67:.8', { bpm: 200, voice: 'brass', vol: 0.07 })], [2.2, () => sound.glide(420, 90, { dur: 1.5, vol: 0.1 })], [2.7, () => { sound.hiss({ from: 900, to: 260, dur: 1.4, vol: 0.2 }); sparks.burst(spot(yard, 0.9, 0.1, 0.8), { n: 36, colors: ['#ffffff', '#a9ddec'], up: 1.7, speed: 0.9 }) }], ...[3.7, 4, 4.3, 4.6].map((s, i): Cue => [s, () => { sound.glide(300 + i * 60, 700, { dur: 0.1, vol: 0.05 }); sparks.burst(spot(yard, 0.9, 0.05, 0.8), { n: 5, colors: ['#ffffff'], up: 0.6, speed: 0.3, size: 0.05 }) }]), [5.6, () => sound.tune('60:.5 64:.5 67:.5 72:.5 76:1.5', { bpm: 190, voice: 'brass', vol: 0.08 })], [6, () => sound.hiss({ from: 400, to: 1300, dur: 4, vol: 0.07 })]],
      play(t) {
        // 1987: straight to the bottom. 2012: straight ahead.
        const sink = part(t, 2.5, 4.6)
        twin.visible = t > 0.15 && t < 4.7
        twin.scale.setScalar(Math.max(0.01, pop(part(t, 0.1, 0.5))))
        twin.position.set(lerp(-0.1, 0.9, ramp(t, 0.2, 2.2)), -1.75 * sink * sink, 0.85); twin.rotation.set(1.1 * ramp(t, 1.9, 3.4), 0, 0.45 * ramp(t, 2.4, 4))
        size(twenty, pop(part(t, 2.6, 3)) * (1 - ramp(t, 5, 5.4)))
        const k = ramp(t, 5.8, 11.4), v = route.getPointAt(k), d = route.getTangentAt(k), under = k > 0 && k < 1
        saga.position.set(v.x, 0.02 * Math.sin(t * 3) * hold(t, 0, 1, 11, 12), v.z)
        saga.rotation.set(0.09 * Math.sin(t * 2.4) * hold(t, 5.8, 6.4, 10.9, 11.5), under ? Math.atan2(-d.z, d.x) + (k > 0.93 ? 0 : 0) : -0.1, 0)
        saga.cloth.scale.y = lerp(0.18, 1, hold(t, 5.2, 5.9, 11, 11.7)); saga.cloth.scale.x = 1 + 3 * hold(t, 5.8, 6.6, 10.6, 11.4)
        crew.forEach((g, i) => (g.position.y = 0.06 + 0.1 * Math.max(hop(t, 4.9 + i * 0.1, 5.3 + i * 0.1), hop(t, 11.3 + i * 0.05, 11.7 + i * 0.05))))
      },
      focus: 0.21, look: [0.9, 0.35, 0.6], photo: 7.6,
    })

    // ---------- Åsgårdstrand: three girls and a painter ----------
    const HX = 8.2, HZ = -7.25
    kit.house(root, '#e9b640', HX, HZ, { w: 0.5, d: 0.72, h: 0.36, y: G, turn: 1.4, roof: '#b26648', trim: '#fffaf0' })
    const pier = kit.group(root, 9.35, 0, -8.55); pier.rotation.y = -0.12
    kit.box(pier, '#b98f62', 2.1, 0.06, 0.42, 0, 0.27, 0); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) kit.rod(pier, '#7d6146', [-0.95 + i * 0.38, -0.02, s * 0.17], [-0.95 + i * 0.38, 0.28, s * 0.17], 0.025)
    for (const y of [0.42, 0.56]) kit.rod(pier, '#efe4cf', [-1, y, -0.2], [1, y, -0.2], 0.016); for (let i = 0; i < 6; i++) kit.rod(pier, '#efe4cf', [-1 + i * 0.4, 0.3, -0.2], [-1 + i * 0.4, 0.57, -0.2], 0.016)
    const girls = kit.live(root, 9.35, 0.33, -8.55); girls.rotation.y = -0.12
    const dresses = [['#ffffff', '#d23b2f', '#4f9a4a'], ['#d23b2f', '#4f9a4a', '#ffffff'], ['#4f9a4a', '#ffffff', '#e2b04a']]
    const trio = [0, 1, 2].map((i) => { const g = kit.live(girls, -0.4 + i * 0.32, 0, -0.03); g.rotation.y = Math.PI + 0.12 * (i - 1); const looks = [0, 1, 2].map((v) => { const l = kit.live(g); doll(kit, l, dresses[v][i], 0, 0, 0, { skirt: true, hair: ['#e0b04a', '#a5532f', '#6d4630'][i], hat: i === 0 ? '#f3e2ae' : '' }); return l }); return { g, looks } })
    const fourth = kit.live(girls, 0.56, 0, -0.03); doll(kit, fourth, '#3f64a8', 0, 0, 0, { skirt: true, hair: '#2b2024' }); fourth.rotation.y = Math.PI
    const frame = kit.live(girls, 0.05, 0.42, 0.36); frame.rotation.y = 0.45
    for (const [w, h, x, y] of [[1.62, 0.12, 0, 0.66], [1.62, 0.12, 0, -0.66], [0.12, 1.44, -0.75, 0], [0.12, 1.44, 0.75, 0]]) { kit.box(frame, '#d9a83c', w, h, 0.07, x, y - h / 2, 0); kit.box(frame, '#f3d27c', w * (w > h ? 0.96 : 0.4), h * (h > w ? 0.96 : 0.4), 0.09, x, y - h * (h > w ? 0.48 : 0.2), 0) }
    const moon = kit.live(girls, -0.2, 1.15, -0.9); kit.ball(moon, kit.lit('#ffe9a0'), 0.17); kit.halo(moon, '#ffe9a0', 1, 0, 0, 0, { always: true, strength: 0.4 })
    const munch = kit.person(girls, -0.98, 0, 0.75, { coat: '#3b3a45', trousers: '#2f2f3a', hair: '#4a3527', turn: 2.6 }); munch.g.position.set(-1.25, -0.03, 0.66)
    const easel = kit.group(girls, -1.0, -0.03, 0.42); easel.rotation.y = 0.1; for (const s of [-1, 1]) kit.rod(easel, '#7d6146', [s * 0.14, 0, 0], [0, 0.55, 0], 0.014); kit.box(easel, '#fdf8ec', 0.3, 0.3, 0.02, 0, 0.2, 0.02)
    const shots = [1.2, 3.6, 6]
    secret('girls', girls, {
      seconds: 9,
      cues: shots.flatMap((s, i): Cue[] => [[s - 0.8, () => { for (let k = 0; k < 4; k++) sound.hiss({ from: 2500, to: 1500, dur: 0.12, vol: 0.07, delay: k * 0.18 }) }], [s, () => { sound.tune(['72 76 79', '71 74 79', '72 77 81'][i], { bpm: 420, voice: 'glass' }); sparks.burst(spot(frame, 0, 0, 0.1), { n: 18, colors: ['#f3d27c', '#ffffff'], speed: 1, up: 0.6, gravity: 0.5 }) }]]),
      play(t) {
        const v = t < 3.6 ? 0 : t < 6 ? 1 : t < 8.4 ? 2 : 0
        trio.forEach(({ g, looks }, i) => { looks.forEach((l, k) => (l.visible = k === v)); g.position.y = 0.07 * Math.max(...[3.6, 6, 8.4].map((s) => hop(t, s - 0.12 + i * 0.04, s + 0.2 + i * 0.04))); g.rotation.y = Math.PI + 0.12 * (i - 1) + (i === 0 ? Math.PI * hold(t, 3.5, 3.8, 5.7, 6) : 0) })
        size(fourth, pop(part(t, 5.95, 6.3)) * (1 - ramp(t, 8.3, 8.6)))
        size(frame, Math.max(...shots.map((s) => pop(part(t, s - 0.2, s + 0.15)) * (1 - ramp(t, s + 1.7, s + 2.05)))) * (t > 0 ? 1 : 0))
        size(moon, hold(t, 0.3, 0.9, 8, 8.7))
        munch.armR.rotation.x = -1.6 * hold(t, 0.1, 0.4, 8.2, 8.7) + 0.35 * Math.sin(t * 13) * hold(t, 0.2, 0.5, 8, 8.4); munch.armR.rotation.z = 0
        munch.head.rotation.y = 0.5 * Math.sin(t * 1.9) * hold(t, 0.2, 0.6, 8, 8.6)
      },
      focus: 0.16, look: [0, 0.3, 0.1], photo: 1.9,
    })

    // ---------- Borre ----------
    const mounds = [[7.08, -11.2, 0.46, 0.42], [8.2, -10.75, 0.4, 0.36], [7.12, -9, 0.4, 0.36], [8.15, -9.95, 0.38, 0.33], [6.2, -11.2, 0.36, 0.3]]
    for (const [x, z, r, h] of mounds) kit.lathe(root, '#77a84c', [[r, 0], [r * 0.9, h * 0.4], [r * 0.6, h * 0.85], [r * 0.25, h], [0, h]], x, G - 0.01, z, 18)
    const dig = kit.live(root, 6.25, G, -10.05); dig.rotation.y = 0.45
    kit.box(dig, '#a6cc79', 1.9, 0.02, 1)
    const cart = kit.live(dig, -0.8, 0.02, 0.62); kit.box(cart, '#e2632f', 0.26, 0.1, 0.18, 0, 0.07, 0); kit.box(cart, '#33405a', 0.12, 0.12, 0.15, -0.03, 0.17, 0); for (const u of [-0.1, 0.1]) kit.rod(cart, '#22202b', [u, 0.05, -0.11], [u, 0.05, 0.11], 0.05); kit.box(cart, '#f4f4f0', 0.08, 0.06, 0.46, 0.25, 0.03, 0)
    const ray = kit.lit('#6fe8ff'), posts = Array.from({ length: 16 }, (_, i) => { const g = kit.live(dig, -0.77 + (i % 8) * 0.22, 0.02, i < 8 ? -0.3 : 0.3); kit.disk(g, ray, 0.045, 0.02, 0, 0, 0, 0.045, 10); return g })
    const hall = kit.live(dig, 0, 0.02, 0); kit.house(hall, '#8a6238', 0, 0, { w: 0.62, d: 1.7, h: 0.28, roof: '#7d6a45', pitch: 0.85, chimney: false, turn: Math.PI / 2, trim: '#c99a5a' }); for (const s of [-1, 1]) { kit.rod(hall, '#6d4c30', [s * 0.92, 0.7, -0.14], [s * 0.92, 1, 0.12], 0.025); kit.rod(hall, '#6d4c30', [s * 0.92, 0.7, 0.14], [s * 0.92, 1, -0.12], 0.025) }
    const guests = ['#b23a2e', '#3f64a8', '#d9a441'].map((c, i) => doll(kit, dig, c, -0.4 + i * 0.45, 0.02, 0.62, { hair: ['#e0b04a', '#a5532f', '#6d4630'][i] }))
    act('borre', dig, {
      seconds: 11,
      cues: [...Array.from({ length: 11 }, (_, i): Cue => [0.4 + i * 0.3, () => sound.note(88, { dur: 0.05, voice: 'glass', vol: 0.06 })]), ...posts.slice(0, 8).map((_, i): Cue => [0.8 + i * 0.32, () => sound.note(60 + i * 2, { dur: 0.3, voice: 'glass', vol: 0.09 })]), [4.6, () => { sound.glide(110, 330, { dur: 1.1, vol: 0.14, type: 'triangle' }); sparks.burst(spot(dig, 0, 0.1, 0.4), { n: 26, colors: ['#a58a52', '#8fbf6c'], speed: 1, up: 1 }) }], [6, () => sound.tune('62:.5 62:.25 65:.25 69:.5 67:.5 65:.5 62:1', { bpm: 170, voice: 'wood', vol: 0.15 })], [8.9, () => sound.glide(330, 100, { dur: 1.1, vol: 0.1, type: 'triangle' })]],
      play(t) {
        const k = part(t, 0.3, 3.6)
        cart.position.x = lerp(-0.8, 0.92, k) - 1.72 * ramp(t, 9.6, 10.8); cart.position.z = 0.62 - 0.62 * hold(t, 0, 0.3, 3.6, 4) + 0.35 * hold(t, 3.8, 4.4, 9.4, 9.8)
        posts.forEach((g, i) => size(g, t ? pop(part(t, 0.7 + (i % 8) * 0.36, 1 + (i % 8) * 0.36)) * (1 - ramp(t, 9.8, 10.4)) : 0))
        const up = hold(t, 4.5, 5.6, 8.8, 9.8); hall.visible = up > 0.01; hall.scale.set(1, Math.max(0.01, up), 1)
        guests.forEach((g, i) => { size(g, pop(part(t, 5.7 + i * 0.2, 6 + i * 0.2)) * (t > 5.7 ? 1 : 0) * (1 - ramp(t, 8.6, 8.9))); g.position.y = 0.02 + 0.1 * Math.abs(Math.sin((t + i * 0.2) * 5)) * hold(t, 6.2, 6.4, 8.4, 8.6); g.rotation.y = Math.sin(t * 3 + i) })
      },
      focus: 0.17, look: [0, 0.3, 0], photo: 7,
    })

    // ---------- Bastøy ----------
    const farm = kit.live(root, 10.75, G, -9.75); farm.rotation.y = 0.5
    for (const [x, z, c] of [[-0.52, -0.75, RED], [0.14, -0.88, YEL], [0.78, -0.55, GREEN]] as const) kit.house(farm, c, x, z, { w: 0.42, d: 0.5, h: 0.34, roof: '#5b5557' })
    kit.box(farm, '#7a5a3c', 0.62, 0.03, 0.4, -0.45, 0, -0.1); for (let i = 0; i < 10; i++) kit.ball(farm, '#6fae4a', 0.045, -0.66 + (i % 5) * 0.11, 0.05, i < 5 ? -0.2 : -0.03)
    // The gate: they do have one of those.
    for (const s of [-1, 1]) kit.box(farm, '#8d949b', 0.06, 0.5, 0.06, 0.85 + s * 0.2, 0, 0.12); const gate = kit.live(farm, 0.68, 0.06, 0.12); for (let i = 0; i < 5; i++) kit.rod(gate, '#c3c9ce', [0.03 + i * 0.07, 0, 0], [0.03 + i * 0.07, 0.36, 0], 0.012); for (const y of [0.04, 0.34]) kit.rod(gate, '#c3c9ce', [0, y, 0], [0.34, y, 0], 0.014)
    const horse = kit.live(farm, 0.1, 0, 0.35); kit.ball(horse, '#c99a5a', 0.19, 0, 0.3, 0, 0.11, 0.09); for (const u of [-0.12, 0.12]) for (const v of [-0.05, 0.05]) kit.box(horse, '#b98a4c', 0.04, 0.23, 0.04, u, 0, v); kit.rod(horse, '#c99a5a', [0.14, 0.34, 0], [0.24, 0.52, 0], 0.05); kit.ball(horse, '#c99a5a', 0.08, 0.3, 0.52, 0, 0.045, 0.04); kit.rod(horse, '#f0e6cf', [0.1, 0.42, 0], [0.22, 0.58, 0], 0.028); kit.rod(horse, '#f0e6cf', [-0.18, 0.34, 0], [-0.24, 0.12, 0], 0.025)
    kit.box(horse, '#9c6b42', 0.34, 0.1, 0.24, -0.52, 0.14, 0); for (const s of [-1, 1]) { kit.rod(horse, '#6d4c39', [-0.38, 0.2, s * 0.1], [0.05, 0.28, s * 0.1], 0.01); const w = kit.disk(horse, '#4a3a30', 0.1, 0.03, -0.52, 0.1, s * 0.14, 0.1, 12); w.rotation.x = Math.PI / 2 } for (let i = 0; i < 4; i++) kit.ball(horse, ['#6fae4a', '#e2873a'][i % 2], 0.055, -0.62 + i * 0.07, 0.27, i % 2 ? 0.05 : -0.05)
    const men = ['#4f7fae', '#c96a3d', '#6d8f58', '#8a6fa3'].map((c, i) => kit.person(farm, -0.62 + i * 0.3, 0, 0.72, { coat: c, hair: ['#e0b04a', '#2b2024', '#6d4630', '#8c8c8c'][i], skin: ['#f0c09a', '#8a5a3c', '#f0c09a', '#e3b08a'][i], turn: 0.2 }))
    const guard = kit.person(farm, 0.75, 0, 0.62, { coat: '#26344f', trousers: '#1f2433', hat: '#26344f', turn: -1.3 })
    const launch = kit.boat(farm, 0.3, 1.75, { color: '#26344f', len: 0.8, y: -G + 0.02 })
    secret('bastoy', farm, {
      seconds: 11,
      cues: [...[0, 1, 2, 3].map((i): Cue => [0.7 + i * 0.5, () => sound.note(72 + i * 2, { dur: 0.12, voice: 'wood', vol: 0.14 })]), [2.9, () => sound.tune('79:.4 84:.8', { bpm: 240, voice: 'glass' })], [3.9, () => sound.note(50, { dur: 0.15, voice: 'wood', vol: 0.2 })], [5.2, () => sound.hiss({ from: 300, to: 600, dur: 3, vol: 0.09 })], ...Array.from({ length: 12 }, (_, i): Cue => [5.6 + i * 0.27, () => sound.note(i % 2 ? 64 : 60, { dur: 0.05, voice: 'wood', vol: 0.09 })])],
      play(t) {
        men.forEach((m, i) => { m.armR.rotation.z = 2.4 * hold(t, 0.6 + i * 0.5, 0.75 + i * 0.5, 1 + i * 0.5, 1.2 + i * 0.5); m.g.position.y = 0.1 * hop(t, 0.6 + i * 0.5, 0.95 + i * 0.5); m.armL.rotation.z = -(2.3 + 0.4 * Math.sin(t * 9 + i)) * hold(t, 5.4, 5.8, 7.6, 8.1) })
        guard.armR.rotation.x = -1.5 * hold(t, 0.4, 0.6, 2.7, 3)
        // Four, all present. He locks the gate that has no fence, and goes home for the day.
        gate.rotation.y = -1.3 * (1 - ramp(t, 3.4, 3.9)) - 1.3 * 0 + (t === 0 ? 0 : 0) + 1.3 * 0
        if (t > 9.8) gate.rotation.y = -1.3 * ramp(t, 9.8, 10.6)
        const go = ramp(t, 4.2, 5), sail = ramp(t, 5.2, 8), home = ramp(t, 9.9, 10.9)
        const aboard = go * (1 - home)
        launch.position.x = 0.3 + 1.15 * sail * (1 - home); launch.position.z = 1.75 + 0.1 * sail * (1 - home); launch.rotation.y = -0.2 * sail * (1 - home)
        guard.g.position.set(lerp(0.75, launch.position.x + 0.12, aboard), 0.02 - 0.12 * aboard + 0.12 * hop(t, 4.2, 5) + 0.1 * hop(t, 9.9, 10.9), lerp(0.62, launch.position.z, aboard)); guard.g.rotation.y = lerp(-1.3, 1.4, aboard); guard.walk(t * 12, 0.5 * hold(t, 4.2, 4.4, 4.9, 5))
        const trot = hold(t, 5.4, 6.6, 8.2, 9.6); horse.position.set(0.1 - 0.0 * trot + 0.3 * trot, 0.03 * Math.abs(Math.sin(t * 11)) * (trot > 0 && trot < 1 ? 1 : 0), 0.35)
      },
      focus: 0.17, look: [0.2, 0.2, 0.4], photo: 7,
    })

    // ---------- Holmestrand: the station inside the mountain ----------
    // The cliff is cut open lengthwise, as in a doll's house. Local +x is north along the track, +z out over the town.
    const mount = kit.group(root, 2.3, G - 0.02, -15.75); mount.rotation.y = 1.05
    const TOP2 = 1.95, WALL = '#9a8d80', WALL2 = '#85796d', LAWN = '#8fbb64', RX = 0.88
    kit.box(mount, WALL, 1, 0.78, 2.3, -1.65, 0, -1.15); kit.box(mount, WALL, 0.7, 0.78, 2.3, 1.55, 0, -1.15); kit.box(mount, WALL, 2.35, 0.78, 1.5, 0.025, 0, -1.55); kit.box(mount, WALL2, 2.35, 0.1, 0.8, 0.025, 0, -0.4)
    kit.box(mount, WALL, 2.9, TOP2 - 0.78, 2.3, -0.7, 0.78, -1.15); kit.box(mount, WALL, 0.92, TOP2 - 0.78, 2.3, 1.44, 0.78, -1.15); kit.box(mount, WALL2, 0.24, TOP2 - 0.78, 2, 0.865, 0.78, -1.3)
    kit.box(mount, LAWN, 4.1, 0.08, 2.36, -0.1, TOP2, -1.15)
    // Columns of rock all round, so that it is a cliff and not a crate.
    const CLIFF = ['#a89a8c', '#94877b', '#b3a597', '#8b7f73', '#a0917f']
    const column = (x: number, z: number, w: number, y: number, i: number, side = false) => { const out = 0.1 + 0.26 * dice(i, 4), top = TOP2 - 0.45 * dice(i, 5) ** 2, b = kit.box(mount, CLIFF[i % 5], side ? out * 2 : w, top - y, side ? w : out * 2, x, y, z); b.rotation.y = 0.3 * (dice(i, 6) - 0.5); if (dice(i, 7) > 0.55) kit.ball(mount, ['#7fa552', '#6f9648'][i % 2], 0.15, x + (side ? Math.sign(x) * out * 0.7 : 0), top, z + (side ? 0 : (z < -1 ? -1 : 1) * out * 0.7), 0.1) }
    for (let i = 0; i < 14; i++) { const x = -2.1 + i * 0.3; if (Math.abs(x - RX) > 0.3) column(x, -0.02, 0.36, x > -1.4 && x < 1.45 ? 0.78 : 0, i) }
    for (let i = 0; i < 8; i++) { column(-2.12, -0.2 - i * 0.29, 0.36, i > 1 && i < 6 ? 0.7 : 0, i + 20, true); column(1.88, -0.2 - i * 0.29, 0.36, 0, i + 30, true) }
    for (let i = 0; i < 13; i++) column(-1.95 + i * 0.31, -2.28, 0.37, 0, i + 40)
    // The arch of the hall, the light at the back, the platform and the yellow line.
    kit.box(mount, '#c9ced3', 2.3, 0.66, 0.02, 0.025, 0.1, -0.79); for (let i = 0; i < 9; i++) kit.box(mount, kit.lit('#fff0c4'), 0.14, 0.05, 0.02, -0.98 + i * 0.25, 0.6, -0.775)
    for (const s of [-1, 1]) kit.cut(mount, WALL2, [[0, 0], [0, 0.22], [-s * 0.3, 0.22]], 0.8, 0.025 + s * 1.17, 0.57, -0.4)
    kit.box(mount, '#4b4a50', 2.3, 0.02, 0.24, 0.025, 0.1, -0.62); kit.box(mount, '#4b4a50', 2.3, 0.02, 0.24, 0.025, 0.1, -0.3); kit.box(mount, '#b9bdc2', 2.3, 0.07, 0.17, 0.025, 0.1, -0.08); kit.box(mount, '#f0c22e', 2.3, 0.012, 0.025, 0.025, 0.17, -0.145)
    const wagon = (p: T.Object3D, x: number, nose: -1 | 0 | 1) => vehicles.railcar(kit, p, 'vy', { len: 0.64, h: 0.24, w: 0.17, x, nose, to: 'RE11 Skien' })
    const station = kit.live(mount, 0, 0, 0)
    const cabin = kit.live(station, RX, 0.17, -0.09); kit.box(cabin, kit.glass('#d5f0f7', 0.5), 0.2, 0.36, 0.17); kit.box(cabin, kit.lit('#fff0c4'), 0.2, 0.02, 0.17, 0, 0.36, 0); kit.box(cabin, '#6a7078', 0.2, 0.02, 0.17, 0, 0, 0)
    for (const s of [-1, 1]) kit.box(mount, '#dfe3e6', 0.025, TOP2 - 0.1, 0.03, RX + s * 0.12, 0.17, 0)
    kit.box(mount, '#e9edf0', 0.42, 0.05, 0.42, RX, TOP2 + 0.5, -0.15); for (const [u, v] of [[-0.17, -0.3], [0.17, -0.3], [-0.17, 0.02], [0.17, 0.02]]) kit.box(mount, '#aab2b8', 0.03, 0.46, 0.03, RX + u, TOP2 + 0.05, v)
    const rider = kit.person(station, 0.45, 0.17, -0.08, { coat: '#e2b04a', trousers: '#33405a', hair: '#a5532f', size: 0.72 })
    const waiting = [-0.75, -0.25].map((x, i) => doll(kit, station, ['#3f8f7a', '#8a5a9c'][i], x, 0.17, -0.07, { hair: '#2b2024' })); waiting.forEach((g) => g.scale.setScalar(0.68))
    for (const [x, z, c, t] of [[-1.5, -0.7, WHITE, 0.1], [-0.6, -1.1, YEL, 0], [0.1, -0.6, RED, 0.2], [-1.3, -1.7, WHITE, 0.2], [0.5, -1.7, BLUE, 0], [1.5, -1.0, WHITE, -0.2]] as const) kit.house(mount, c, x, z, { w: 0.46, d: 0.56, h: 0.4, y: TOP2 + 0.07, roof: roofs[Math.floor(dice(x, z) * 4)], turn: t })
    for (const [x, z] of [[-0.1, -1.8], [-1.9, -1.35], [1.6, -1.8], [1.02, -2]]) kit.tree(mount, x, z, 0.75, TOP2 + 0.05)
    // The old town at the foot of the cliff.
    for (const [x, z, c] of [[-1.75, 0.8, WHITE], [-2, 1.5, YEL], [1.45, 0.62, WHITE], [1.4, 1.32, RED], [-1.22, 1.65, BLUE]] as const) kit.house(mount, c, x, z, { w: 0.44, d: 0.5, h: 0.4, y: 0.02, roof: roofs[Math.floor(dice(z, x) * 4)], turn: 0.1 * x })
    kit.path(mount, lane, [[-2.1, 0.32], [0, 0.42], [1.9, 0.3]], 0.16, { y: 0.045 })
    let called = 0 // the second of the show, while it runs
    act('station', station, {
      seconds: 12,
      cues: [[6.6, () => sound.hiss({ from: 260, to: 1600, dur: 1.8, vol: 0.13 })], [0.4, () => sound.tune('76:.5 72:.8', { bpm: 150, voice: 'glass', vol: 0.09 })], [2.2, () => sound.hiss({ from: 1800, to: 260, dur: 1.9, vol: 0.18 })], [3.7, () => sound.tune('79:.3 76:.4', { bpm: 200, voice: 'glass', vol: 0.06 })], [5.7, () => sound.note(84, { dur: 0.3, voice: 'glass' })], [5.9, () => sound.glide(180, 760, { dur: 2, vol: 0.06, type: 'triangle' })], [8.1, () => sound.note(88, { dur: 0.4, voice: 'glass' })], [8.7, () => { sound.tune('91:.3 93:.3 91:.5', { bpm: 280, voice: 'wood', vol: 0.06 }); sparks.burst(spot(rider.g, 0, 0.6, 0), { n: 12, colors: ['#ffe99a', '#ffffff'], speed: 0.6, up: 0.6, gravity: 0.3 }) }]],
      play(t, dt) {
        // The next train comes in, somebody gets off, and then the lift: seventy metres up through the rock. The train is the one that runs on the map; see `called` below.
        if (dt) called = t // without dt it is only the camera looking ahead
        waiting.forEach((g, i) => { g.position.y = 0.17 + 0.05 * hop(t, 3.7 + i * 0.2, 4 + i * 0.2); g.rotation.y = -0.9 * hold(t, 1.6, 2, 3.3, 3.7) })
        const s = Math.max(0, t - 1.1)
        const off = ramp(s, 2.7, 3.3), walk = ramp(s, 3.8, 4.6), lift = ramp(s, 4.9, 7), down = ramp(s, 8.9, 10.4), out = ramp(s, 7.1, 7.8), home = ramp(s, 9, 9.7)
        cabin.position.y = lerp(0.17, TOP2 + 0.09, lift * (1 - down)); rider.g.visible = s > 2.7 && s < 9.7
        rider.g.position.set(lerp(0.45, RX, walk) - 0.4 * out - 0.25 * home, lerp(0.17, TOP2 + 0.09, lift) + 0.015 + 0.1 * hop(s, 7.9, 8.2) + 0.1 * hop(s, 8.2, 8.5), lerp(-0.2, -0.08, off)); rider.g.scale.setScalar(0.72 * Math.max(0.01, off * (1 - ramp(s, 9.3, 9.7))))
        rider.walk(s * 13, 0.6 * (hold(s, 2.7, 2.8, 3.2, 3.3) + hold(s, 3.8, 3.9, 4.5, 4.6) + hold(s, 7.1, 7.2, 7.7, 7.8) + hold(s, 9, 9.1, 9.6, 9.7))); rider.g.rotation.y = 1.4 * hold(s, 3.8, 3.95, 4.5, 4.7) - 1.4 * hold(s, 7, 7.2, 7.7, 7.9) - 1.4 * ramp(s, 8.9, 9.1)
        rider.armR.rotation.z = 2.5 * hold(s, 7.8, 8.1, 8.7, 9); rider.armL.rotation.z = -rider.armR.rotation.z
      },
      idle() { called = 0 },
      focus: 0.2, look: [0, 0.8, 0], photo: 3.9, walk: [[0, 14, 20, 0.6], [6.4, 14, 20, 0.6], [8.2, 8, 30, 1]],
    })

    // ---------- Sandefjord: the monument that turns ----------
    const MX = -0.85, MZ = 6.95
    kit.disk(root, '#c9c1b4', 0.98, 0.05, MX, G, MZ); kit.disk(root, '#a89f92', 0.82, 0.12, MX, G, MZ, 0.82, 30); kit.disk(root, lake, 0.74, 0.02, MX, G + 0.12, MZ)
    const whaling = kit.live(root, MX, G + 0.12, MZ), BRONZE = '#77703f', BRONZE2 = '#988f58'
    whaling.scale.setScalar(1.2)
    const turning = kit.live(whaling)
    // A wave, or a tail: a bronze boat with four men climbs it.
    for (const s of [-1, 1]) kit.cut(turning, BRONZE, [[-0.1, 0], [0.12, 0], [0.16, 0.35], [0.34, 0.62], [0.05, 0.56], [-0.22, 0.72], [-0.1, 0.4]], 0.05, 0, 0, s * 0.09).rotation.y = s * 0.35
    const skiff = kit.group(turning, 0, 0.72, 0); skiff.rotation.z = 0.42; hull(kit, skiff, [BRONZE, BRONZE2], { len: 1.15, beam: 0.3, depth: 0.1, side: 0.12, rise: 0.14, sharp: 3 })
    for (let i = 0; i < 4; i++) { const x = -0.32 + i * 0.2, tall = i === 3; kit.lathe(skiff, BRONZE2, [[0.06, 0.02], [0.065, tall ? 0.3 : 0.18], [0, tall ? 0.34 : 0.22]], x, 0, 0, 8); kit.ball(skiff, BRONZE2, 0.05, x, tall ? 0.39 : 0.27, 0); if (!tall) for (const s of [-1, 1]) kit.rod(skiff, BRONZE, [x, 0.14, 0], [x - 0.12, -0.08, s * 0.34], 0.012) }
    kit.rod(skiff, BRONZE, [0.02, 0.4, 0.07], [0.62, 0.46, 0.05], 0.014)
    for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.4; kit.cone(turning, kit.glass('#e9f8fc', 0.6), 0.05, 0.34, Math.cos(a) * 0.4, 0, Math.sin(a) * 0.4, 7) }
    const mist = kit.glass('#7fd0ee', 0.8), herd = Array.from({ length: 12 }, () => whale(kit, whaling, mist, 0.62)), calf = whale(kit, whaling, mist, 0.34)
    let angle = 0.5
    act('monument', whaling, {
      seconds: 14,
      cues: [[0.2, () => { sound.hiss({ from: 500, to: 1500, dur: 1.6, vol: 0.13 }); sparks.burst(spot(whaling, 0, 0.2, 0), { n: 40, colors: ['#ffffff', '#bfe9f5'], up: 2.4, speed: 0.8 }) }], [1.4, () => sound.glide(180, 330, { dur: 1.4, vol: 0.12 })], [2.8, () => sound.glide(300, 150, { dur: 1.6, vol: 0.1 })], ...Array.from({ length: 11 }, (_, i): Cue => [4.6 + i * 0.42, () => sound.note(69 - i, { dur: 0.5, voice: 'glass', vol: 0.07 })]), [10.4, () => sound.glide(200, 280, { dur: 1.2, vol: 0.1 })], [11.4, () => sound.glide(420, 560, { dur: 0.7, vol: 0.07 })]],
      play(t, dt) {
        // Twelve whales made of fountain water. One by one they are gone. One is left, and then there are two.
        angle += dt * (0.12 + 0.35 * hold(t, 0.3, 1.5, 12, 13.6)); turning.rotation.y = angle
        const ride = (g: ReturnType<typeof whale>, a: number, k: number, y = 0) => { g.visible = k > 0.01; const r = 0.74 + 0.05 * Math.sin(a * 3); g.position.set(Math.cos(a) * r, 0.62 + 0.13 * Math.sin(a * 2 + t) + y - 0.5 * (1 - Math.min(1, k)), -Math.sin(a) * r); g.rotation.set(0, a + Math.PI / 2, 0.16 * Math.cos(a * 2 + t)); g.tail.rotation.z = 0.35 * Math.sin(t * 4 + a) }
        herd.forEach((g, i) => { const a = (i / 12) * TAU + t * 0.55, k = pop(part(t, 0.7 + i * 0.09, 1.3 + i * 0.09)) * (1 - (i ? ramp(t, 4.4 + (11 - i) * 0.42, 5 + (11 - i) * 0.42) : ramp(t, 13, 13.7))); ride(g, a, t ? k : 0); g.scale.setScalar(0.4 * Math.max(0.01, k)) })
        const c = part(t, 10.6, 11.3) * (1 - ramp(t, 13, 13.7)); ride(calf, t * 0.55 - 0.5, c, -0.06); calf.scale.setScalar(0.25 * Math.max(0.01, pop(c)))
      },
      idle(_, dt) { angle += dt * 0.12; turning.rotation.y = angle; for (const g of [...herd, calf]) g.visible = false },
      focus: 0.19, look: [0, 0.55, 0], photo: 3.6,
    })
    // Southern Actor, the last of the small steamers that hunted for the factory ships. Now a museum.
    { const g = kit.live(root, -0.75, 0, 8.95); g.rotation.y = -1.5; hull(kit, g, ['#2b2f38', '#e9e4d6'], { len: 1.7, beam: 0.36, side: 0.17, rise: 0.12, sharp: 4 }); kit.box(g, WHITE, 0.4, 0.2, 0.22, -0.05, 0.12, 0); kit.box(g, '#a8743f', 0.2, 0.12, 0.2, 0.02, 0.32, 0); kit.disk(g, '#c9a13b', 0.075, 0.34, -0.22, 0.3, 0, 0.07, 12); kit.disk(g, '#24262d', 0.078, 0.07, -0.22, 0.6, 0, 0.075, 12); kit.rod(g, '#7d6146', [0.32, 0.1, 0], [0.32, 1, 0], 0.018); kit.disk(g, '#e9e4d6', 0.06, 0.09, 0.32, 0.82, 0, 0.07, 10) }

    // ---------- the ladies from Sandefjord ----------
    const ice = kit.live(root, 0.9, 0, 15.2)
    kit.lathe(ice, '#e8f4fa', [[0.95, -0.05], [0.9, 0.12], [0.82, 0.17], [0, 0.18]], 0, 0, 0, 9); kit.lathe(ice, '#bfe0ee', [[1, -0.05], [0.96, 0.05], [0, 0.06]], 0, 0, 0, 9)
    kit.cut(ice, '#d8ecf6', [[-0.42, 0], [0.42, 0], [0.3, 0.42], [0.1, 0.5], [0, 0.82], [-0.2, 0.6], [-0.3, 0.3]], 0.4, -0.35, 0.15, -0.4); kit.cut(ice, '#f6fbfd', [[-0.3, 0], [0.3, 0], [0.12, 0.42], [-0.1, 0.55]], 0.3, 0.15, 0.15, -0.55)
    const ladies = ['#8f2d3a', '#2f5d7a', '#6b5a86', '#4b6b4a'].map((c, i) => { const g = doll(kit, ice, c, 0, 0.17, 0, { skirt: true, hair: ['#8c6a4a', '#e0b04a', '#4a3527', '#a5532f'][i], hat: ['#e9dfd0', '#5a4638', '#e9dfd0', '#3b3440'][i] }); return g })
    const dinghy = kit.live(ice, 1.8, 0.02, 0.35); hull(kit, dinghy, ['#a87a4a', '#c99a62'], { len: 1.5, beam: 0.44, side: 0.13, rise: 0.12, sharp: 4 })
    const pennant = kit.live(ice, 0, 0.17, -0.06); kit.flag(pennant, 0, 0, 0, { h: 0.85 })
    // The residents keep to their half of the floe.
    const pengs = ([[-0.66, 0.06], [-0.62, 0.32], [-0.44, 0.16], [-0.4, 0.46], [-0.22, 0.3]] as P2[]).map(([x, z]) => { const g = kit.live(ice, x, 0.17, z); kit.ball(g, '#23242c', 0.075, 0, 0.12, 0, 0.12, 0.07); kit.ball(g, '#fbfbf6', 0.06, 0, 0.11, 0.022, 0.095, 0.058); kit.ball(g, '#23242c', 0.05, 0, 0.255, 0); kit.cone(g, '#f0a63a', 0.014, 0.05, 0, 0.245, 0.04, 6).rotation.x = Math.PI / 2; g.rotation.y = 0.9; return g })
    const slots: P2[] = [[0.24, 0.16], [0.18, 0.56], [0.6, 0], [0.54, 0.4]]
    secret('ingrid', ice, {
      seconds: 11,
      cues: [[0.3, () => sound.hiss({ from: 300, to: 900, dur: 1.4, vol: 0.1 })], ...[0, 1, 2, 3].map((i): Cue => [2.3 + i * 0.7, () => { sound.note(67 + [0, 4, 7, 12][i], { dur: 0.4, voice: 'glass', vol: 0.11 }); sparks.burst(spot(ice, ...([slots[i][0], 0.2, slots[i][1]] as [number, number, number])), { n: 9, colors: ['#ffffff'], speed: 0.5, up: 0.6, size: 0.05 }) }]), [5.3, () => sound.tune('67:.5 72:1', { bpm: 200, voice: 'brass', vol: 0.08 })], [6.4, () => sound.tune('58:.2 58:.2 60:.3 58:.2 60:.2 58:.4', { bpm: 170, voice: 'brass', vol: 0.05 })]],
      play(t) {
        const come = ramp(t, 0.1, 1.9), leave = ramp(t, 9.9, 10.9)
        dinghy.visible = t > 0.02 && t < 10.9; dinghy.position.x = 1.78 + 1.1 * (1 - come) + 1.1 * leave; dinghy.position.z = 0.35 + 0.1 * (1 - come) + 0.1 * leave; dinghy.rotation.y = Math.PI
        // Ingrid goes first. She has been on the way for six years.
        ladies.forEach((g, i) => { const a = part(t, 1.9 + i * 0.7, 2.5 + i * 0.7), b = part(t, 8.5 + (3 - i) * 0.25, 9.1 + (3 - i) * 0.25), k = a * (1 - b), [x, z] = slots[i], sx = dinghy.position.x - 0.47 + i * 0.31; g.visible = dinghy.visible; g.position.set(lerp(sx, x, k), lerp(0.08, 0.17, k) + 0.3 * (hop(a, 0, 1) + hop(b, 0, 1)), lerp(dinghy.position.z, z, k)); g.rotation.y = k < 1 ? -Math.PI / 2 : 0.5 + 0.3 * Math.sin(t * 1.5 + i) })
        pennant.scale.y = Math.max(0.01, pop(part(t, 5, 5.4)) * (1 - ramp(t, 8.5, 8.9))); pennant.visible = t > 5 && t < 8.9
        pengs.forEach((g, i) => { g.rotation.z = 0.12 * Math.sin(t * 9 + i) * hold(t, 2.3, 2.7, 4.8, 5.2); g.rotation.x = 0.7 * hold(t, 6.2 + i * 0.08, 6.5 + i * 0.08, 7.2, 7.6); g.position.y = 0.17 + 0.06 * hop(t, 5.3 + i * 0.05, 5.6 + i * 0.05) })
      },
      idle(t) { pengs.forEach((g, i) => { g.rotation.set(0, 0.9 + 0.5 * Math.sin(t * 0.7 + i * 2), 0.09 * Math.sin(t * 5 + i)); g.position.y = 0.17 }) },
      focus: 0.18, look: [0.2, 0.3, 0.1], photo: 6.9,
    })

    // ---------- the World's End ----------
    kit.ball(root, '#cdb09d', 0.95, 6.25, 0.02, 12.95, 0.34, 0.62); kit.ball(root, '#c3a593', 0.5, 5.7, 0.02, 13.0, 0.2, 0.4); kit.ball(root, '#d5bdab', 0.45, 6.9, 0.02, 12.75, 0.24, 0.4)
    kit.house(root, '#e8e2d5', 6.05, 11.7, { w: 0.66, d: 0.8, h: 0.42, y: G, turn: 0.3, roof: '#5b5557' })
    const tip = kit.live(root, 6.3, 0.33, 12.95); tip.rotation.y = 0.35
    const { arm, basket } = lantern(kit, tip)
    const fire = kit.live(basket, 0, -0.2, 0); for (const [x, y, r, c] of [[0, 0, 0.1, '#ff7a1f'], [0.03, 0.09, 0.07, '#ffb52e'], [-0.02, 0.17, 0.04, '#ffe27a']] as const) kit.ball(fire, kit.lit(c), r, x, y, 0, r * 1.4); kit.halo(fire, '#ff9a3c', 2.2, 0, 0.05, 0, { always: true, strength: 0.6 })
    const menu = kit.live(arm, 0.62, -0.06, 0); kit.sign(menu, 'Dinner!', 0.26, 0, -0.26, 0.02, { bg: '#8f2d3a', ink: '#fff2d6' }); kit.sign(menu, 'Dinner!', 0.26, 0, -0.26, -0.02, { bg: '#8f2d3a', ink: '#fff2d6' }).rotation.y = Math.PI; for (const s of [-1, 1]) kit.rod(menu, '#2f3138', [s * 0.3, -0.14, 0], [s * 0.3, 0.06, 0], 0.01)
    const cook = kit.person(tip, 0.95, -0.03, 0.42, { coat: '#ffffff', trousers: '#33405a', hat: '#ffffff', turn: 0.4 })
    const hungry = [0, 1, 2].map((i) => { const g = kit.boat(tip, 0, 0, { color: ['#d8573c', '#f4f1e8', '#3f64a8'][i], len: 0.62 }); return g })
    act('worldsend', tip, {
      seconds: 11,
      cues: [[0.4, () => sound.glide(420, 260, { dur: 0.9, vol: 0.06, type: 'triangle' })], [1.9, () => { sound.hiss({ from: 900, to: 2600, dur: 0.7, vol: 0.14 }); sparks.burst(spot(tip, 1.25, 0.5, 0), { n: 22, colors: ['#ffb52e', '#ff7a1f'], speed: 0.6, up: 1.2, gravity: -0.3 }) }], [2.6, () => sound.glide(220, 470, { dur: 1.3, vol: 0.07, type: 'triangle' })], [4.4, () => { sound.note(55, { dur: 0.2, voice: 'wood', vol: 0.2 }); sound.tune('72:.5 76:.5 79:.5 84', { bpm: 260, voice: 'glass', delay: 0.15 }) }], ...[5.4, 6.1, 6.7].map((s, i): Cue => [s, () => sound.note(48 + i * 5, { dur: 0.5, voice: 'brass', vol: 0.07 })])],
      play(t) {
        const a = 0.42 - 0.82 * hold(t, 0.3, 1.3, 2.4, 3.8); arm.rotation.z = a + 0.05 * boing(t, 3.8, 9, 2); basket.rotation.z = -arm.rotation.z
        size(fire, pop(part(t, 1.8, 2.2)) * (1 + 0.12 * Math.sin(t * 23)) * (1 - ramp(t, 9.6, 10.2)))
        menu.visible = t > 4.2 && t < 10.2; menu.rotation.z = -arm.rotation.z + 1.6 * boing(t, 4.2, 8, 2); menu.scale.setScalar(Math.max(0.01, pop(part(t, 4.2, 4.5)) * (1 - ramp(t, 9.8, 10.2))))
        cook.armR.rotation.x = -1.5 * hold(t, 1.1, 1.5, 2, 2.4); for (const [i, s] of [cook.armL, cook.armR].entries()) s.rotation.z = (i ? 1 : -1) * (2.3 + 0.4 * Math.sin(t * 10)) * hold(t, 4.6, 5, 8.6, 9.2)
        // No ship was ever guided by it. Guests were.
        hungry.forEach((g, i) => { const k = ramp(t, 4.9 + i * 0.5, 7.6 + i * 0.5), q = ramp(t, 9.4, 10.6), ang = 0.9 - i * 0.75, r = lerp(2.5, 1.35, k) + 1.2 * q; g.visible = t > 4.9 + i * 0.5 && q < 1; g.position.set(0.15 + Math.sin(ang) * r, -0.31, Math.cos(ang) * r * 0.75 + 0.25); g.rotation.y = Math.atan2(Math.cos(ang), -Math.sin(ang)) + 0; g.scale.setScalar(Math.max(0.01, pop(part(t, 4.9 + i * 0.5, 5.2 + i * 0.5)) * (1 - ramp(t, 10, 10.6)))) })
      },
      focus: 0.19, look: [0.4, 0.75, 0.1], photo: 7.5,
    })
    const ember = kit.live(basket, 0, -0.2, 0); kit.ball(ember, kit.glow('#ff9a3c', '#6d4a3a', 2), 0.075)

    // ---------- Færder and the race ----------
    const FX = 9, FZ = 13.1
    for (const [x, z, r] of [[0, 0, 0.62], [0.42, 0.25, 0.32], [-0.45, 0.12, 0.34], [0.1, -0.4, 0.34]]) skerry(FX + x, FZ + z, r, 0.3)
    const light = kit.group(root, FX, 0.14, FZ); lighthouse(kit, light)
    kit.house(root, WHITE, FX - 0.42, FZ + 0.02, { w: 0.34, d: 0.36, h: 0.24, y: 0.08, roof: '#a24f38', turn: 0.4 })
    const beam = kit.live(root, FX, 2.02, FZ), shaft = new T.MeshBasicMaterial({ color: '#fff0b8', transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending })
    for (const s of [0, Math.PI]) { const c = kit.cone(beam, shaft, 0.4, 4.2, 0, 0, 0, 10); c.position.set(Math.cos(s) * 4.2, 0, Math.sin(s) * 4.2); c.rotation.z = s ? -Math.PI / 2 : Math.PI / 2 }
    const sailboat = (p: T.Object3D, c: string, spin: boolean, s = 1) => { const g = kit.live(p); g.scale.setScalar(s); hull(kit, g, ['#f4f1e8', c], { len: 0.62, beam: 0.17, depth: 0.05, side: 0.07, rise: 0.04, sharp: 3 }); kit.rod(g, '#dfe3e6', [0.04, 0, 0], [0.04, 0.72, 0], 0.01); kit.cut(g, '#ffffff', [[0.02, 0.12], [-0.27, 0.12], [0.02, 0.7]], 0.012); if (spin) spinnaker(kit, g, c); else kit.cut(g, c, [[0.06, 0.1], [0.3, 0.1], [0.06, 0.62]], 0.012); return g }
    const race = kit.live(root, FX, 0, FZ), course = new T.CatmullRomCurve3(([[1.9, -5.6], [1.75, -3], [1.45, -0.8], [0.95, 0.75], [0, 1.25], [-0.95, 0.85], [-1.12, -0.2], [-0.35, -1.15], [0.75, -3], [0.9, -5.6]] as P2[]).map(([x, z]) => new T.Vector3(x, 0, z)))
    const fleet = ['#e0402f', '#f0b429', '#2f7fc1', '#3f9d6a', '#e36fa0', '#7a4fa0', '#f07a2e', '#2bb3b0', '#c9d23a', '#d8573c', '#3f64a8'].map((c, i) => sailboat(race, c, true, 0.9 + 0.2 * dice(i, 2)))
    act('faerder', race, {
      seconds: 12,
      cues: [[0.2, () => { sound.note(38, { dur: 0.3, voice: 'wood', vol: 0.3 }); sound.hiss({ from: 1500, to: 300, dur: 0.5, vol: 0.2 }) }], [0.8, () => sound.hiss({ from: 500, to: 1200, dur: 8, vol: 0.07 })], [4.6, () => sound.note(43, { dur: 1, voice: 'brass', vol: 0.09 })], [6, () => sound.note(43, { dur: 1, voice: 'brass', vol: 0.09 })], [9.6, () => sound.tune('67:.5 72:.5 76:.5 79:1', { bpm: 230, voice: 'brass', vol: 0.07 })]],
      play(t) {
        fleet.forEach((g, i) => {
          const k = part(t, 0.3 + i * 0.36, 7.4 + i * 0.4); g.visible = k > 0 && k < 1
          const v = course.getPointAt(k), d = course.getTangentAt(k), side = 0.16 * (dice(i, 4) - 0.5)
          g.position.set(v.x + side, 0.02 * Math.sin(t * 4 + i), v.z + side); g.rotation.set(0.2 + 0.1 * Math.sin(t * 2.2 + i), Math.atan2(-d.z, d.x), 0); g.scale.setScalar(0.95 * Math.max(0.01, Math.min(1, k * 14, (1 - k) * 14)))
        })
      },
      focus: 0.25, look: [0.3, 0.6, -0.8], photo: 5.4,
    })

    // ---------- the sea that lights up ----------
    const cove = kit.live(root, 4.1, 0, 11.35)
    kit.ball(cove, '#cdb09d', 0.55, 0.15, 0.02, -0.15, 0.24, 0.4); kit.ball(cove, '#c3a593', 0.34, -0.3, 0.01, -0.2, 0.14, 0.26)
    const kid = kit.person(cove, 0.1, 0.23, -0.02, { coat: '#f0b429', trousers: '#2f7fc1', hair: '#e0b04a', turn: 0.3, size: 0.85 })
    kit.box(cove, '#3f8f7a', 0.12, 0.1, 0.12, -0.2, 0.13, -0.1)
    const blue = kit.lit('#58f0ff'), pebble = kit.live(cove); kit.ball(pebble, '#8a8178', 0.045)
    const hits: [number, number, number][] = [[1.1, -0.1, 0.75], [3, 0.6, 0.85], [4.9, -0.55, 0.6]]
    const rings = hits.flatMap(([at, x, z]) => [0, 0.35, 0.7].map((late) => { const g = kit.live(cove, x, 0.035, z), m = new T.MeshBasicMaterial({ color: '#58f0ff', transparent: true, opacity: 0, depthWrite: false }); kit.ring(g, m, 0.3, 0.028).rotation.x = Math.PI / 2; return { g, m, at: at + late } }))
    const fish = kit.live(cove), trail = Array.from({ length: 12 }, () => { const g = kit.live(cove); kit.ball(g, blue, 0.05, 0, 0, 0, 0.012); return g }); kit.ball(fish, blue, 0.13, 0, 0.03, 0, 0.02, 0.045)
    const swim = (k: number): P2 => [-1.2 + 2.6 * k, 0.75 + 0.3 * Math.sin(k * 9)]
    secret('glow', cove, {
      seconds: 10, when: 'night', otherwise: 'A child throws stones in the water. Plop. It is just water. Try again when it is properly dark.',
      cues: [...hits.map(([s, x, z], i): Cue => [s, () => { sound.glide(500, 180, { dur: 0.16, vol: 0.12 }); sound.tune(['76 79 83', '78 81 85', '79 83 86'][i], { bpm: 420, voice: 'glass', vol: 0.08, delay: 0.08 }); sparks.burst(spot(cove, x, 0.05, z), { n: 26, colors: ['#58f0ff', '#c9fbff'], speed: 0.5, up: 1.3, size: 0.055 }) }]), [6.4, () => sound.tune('83:.5 86:.5 90:.5 88:.5 86:.5 83:.5 81:1', { bpm: 230, voice: 'glass', vol: 0.06 })]],
      play(t) {
        pebble.visible = false; pebble.position.set(0, 0, 0)
        for (const [s, x, z] of hits) { const k = part(t, s - 0.45, s); if (k > 0 && k < 1) { pebble.visible = true; pebble.position.set(lerp(0.15, x, k), lerp(0.6, 0, k) + 0.5 * hop(k, 0, 1), lerp(0.05, z, k)) } }
        kid.armR.rotation.x = hits.reduce((a, [s]) => a - 2.9 * hold(t, s - 0.9, s - 0.6, s - 0.45, s - 0.25), 0); kid.g.position.y = 0.23 + 0.1 * hop(t, 8.4, 8.7) + 0.1 * hop(t, 8.7, 9)
        for (const { g, m, at } of rings) { const k = part(t, at, at + 1.5); g.visible = k > 0 && k < 1; g.scale.setScalar(0.2 + 1.5 * k); m.opacity = 0.95 * (1 - k) }
        const f = part(t, 6.2, 8.8), [x, z] = swim(f); fish.visible = f > 0 && f < 1; fish.position.set(x, 0.01, z); fish.rotation.y = -Math.atan2(0.3 * 9 * Math.cos(f * 9), 2.6)
        trail.forEach((g, i) => { const k = f - 0.03 - i * 0.032, [u, v] = swim(Math.max(0, k)); g.visible = k > 0 && f < 1; g.position.set(u, 0.025, v); g.scale.setScalar(1 - i / 13) })
      },
      focus: 0.15, look: [0.1, 0.15, 0.4], photo: 3.4,
    })

    // ---------- Larvik: the beech forest ----------
    const wood = kit.live(root, -7.75, G, 11.05), CROWN = ['#8ec94c', '#a3d65a', '#79b843']
    const beeches = ([[-0.55, -0.5], [0, -0.7], [0.42, -0.5], [-0.2, -0.05], [0.3, 0.05], [0.52, 0.32], [-0.08, 0.5], [0.38, 0.74], [-0.64, 0.2]] as P2[]).map(([x, z], i) => { const g = kit.live(wood, x, 0, z), h = 0.95 + 0.35 * dice(i, 6); kit.disk(g, '#a9a49a', 0.05 * h, 0.62 * h, 0, 0, 0, 0.035 * h, 7); const top = kit.live(g, 0, 0.55 * h, 0); for (const [u, v, w, r] of [[0, 0.22, 0, 0.28], [0.17, 0.08, 0.05, 0.2], [-0.16, 0.1, -0.06, 0.2], [0.02, 0.1, 0.18, 0.18]]) kit.ball(top, CROWN[(i + (u > 0 ? 1 : 0)) % 3], r * h, u * h, v * h, w * h); return { g, top, at: 2 + i * 0.42 } })
    for (const [x, z] of [[-0.35, 0.62], [0.12, -0.32]]) kit.ball(wood, '#7fae55', 0.17, x, 0, z, 0.1)
    const traveller = kit.person(wood, 0, 0, 0, { coat: '#8a4b32', trousers: '#5b4a3a', hair: '#e0b04a' }); kit.box(traveller.g, '#b98f5a', 0.12, 0.13, 0.08, -0.12, 0.13, 0.03)
    const stroll = new T.CatmullRomCurve3(([[-0.5, 1.0], [0.1, 0.25], [0.1, -0.35], [-0.38, -0.32], [-0.43, 0.15], [-0.25, 0.27], [0.14, 0.3], [0.16, 1.0]] as P2[]).map(([x, z]) => new T.Vector3(x, 0, z)))
    secret('beech', wood, {
      seconds: 9,
      cues: [[0.1, () => sound.glide(600, 200, { dur: 0.7, vol: 0.08 })], ...beeches.map((b, i): Cue => [b.at, () => { sound.note([60, 62, 64, 67, 69, 72, 74, 76, 79][i], { dur: 0.25, voice: 'wood', vol: 0.14 }); sparks.burst(spot(b.g, 0, 0.7, 0), { n: 10, colors: ['#a3d65a', '#8ec94c'], speed: 0.6, up: 0.5, size: 0.05 }) }]), [6.8, () => sound.tune('91:.3 88:.3 91:.3 95:.5', { bpm: 260, voice: 'glass', vol: 0.05 })]],
      play(t) {
        // Once there was not a single beech here. Then somebody came from the south with nuts in the bag.
        beeches.forEach(({ g, top, at }) => { const k = t < 0.8 ? 1 - ramp(t, 0.05, 0.7) : pop(part(t, at, at + 0.7)); g.visible = k > 0.01; g.scale.setScalar(Math.max(0.01, k)); top.rotation.z = 0.3 * boing(t, at + 0.4, 12, 3) })
        const k = part(t, 0.9, 6.6), v = stroll.getPointAt(k), d = stroll.getTangentAt(k); traveller.g.visible = t > 0.8 && t < 6.7; traveller.g.position.set(v.x, 0, v.z); traveller.g.rotation.y = Math.atan2(d.x, d.z); traveller.walk(t * 11, 0.6); traveller.armR.rotation.x = -1.2 * Math.abs(Math.sin(t * 3.7))
      },
      focus: 0.16, look: [0, 0.45, 0], photo: 5.2,
    })

    // ---------- the blue stone ----------
    const QX = -3.35, QZ = 12.75
    kit.area(root, '#b9b3a8', [[QX - 1.05, QZ - 0.8], [QX + 0.9, QZ - 0.85], [QX + 1.1, QZ + 0.6], [QX - 0.2, QZ + 1], [QX - 1.1, QZ + 0.5]], { y: G - 0.02, h: 0.035 })
    const STONE = ['#66788a', '#5a6b7d', '#73869a', '#4f6072']
    for (let r = 0; r < 3; r++) for (let i = 0; i < 6 - r; i++) kit.box(root, STONE[(i + r * 2) % 4], 0.33, 0.27, 0.34, QX - 0.85 + i * 0.335 + r * 0.02, G + r * 0.27, QZ - 0.72 - 0.1 * r + 0.2 * (2 - r) * 0)
    for (const [x, z, t] of [[-0.82, 0.32, 0.3], [-0.5, -0.26, -0.2], [-0.93, -0.2, 0.1]]) kit.box(root, STONE[1], 0.3, 0.26, 0.24, QX + x, G, QZ + z).rotation.y = t
    kit.rod(root, '#e2b02e', [QX + 1.13, G, QZ - 0.65], [QX + 1.13, G + 1.5, QZ - 0.65], 0.04); kit.rod(root, '#e2b02e', [QX + 1.28, G + 1.46, QZ - 0.77], [QX + 0.05, G + 1.72, QZ + 0.23], 0.03); kit.rod(root, '#4a4f57', [QX + 0.12, G + 1.7, QZ + 0.17], [QX + 0.12, G + 1.2, QZ + 0.17], 0.008); kit.ball(root, '#e2b02e', 0.04, QX + 0.12, G + 1.18, QZ + 0.17)
    const cut = kit.live(root, QX + 0.12, G, QZ + 0.1)
    // A wire set with diamonds runs over two wheels and eats its way down through the block. What it cuts off tips over and shows its blue side.
    const TALL = 0.44, CUT = 0.1, LOW = 0.05, block = kit.live(cut); kit.box(block, STONE[0], 0.4, TALL, 0.4, -0.1, 0, 0); for (let i = 0; i < 4; i++) kit.box(block, STONE[3], 0.016, TALL * 0.8, 0.008, -0.25 + i * 0.09, 0.05, 0.201)
    const slab = kit.live(block, 0.3, 0, 0); kit.box(slab, STONE[0], 0.2, TALL, 0.4, -0.1, 0, 0)
    const polish = kit.live(slab, -0.2, 0, 0); kit.box(polish, '#33557a', 0.012, TALL * 0.98, 0.39, 0, 0.005, 0); for (let i = 0; i < 9; i++) kit.box(polish, kit.lit(['#7fc4ff', '#b7e2ff', '#5aa3e8'][i % 3]), 0.016, 0.03, 0.035, 0, 0.04 + 0.35 * dice(i, 11), -0.16 + 0.32 * dice(i, 12))
    const groove = kit.live(block, CUT, TALL + 0.002, 0); kit.box(groove, '#26303a', 0.016, 1, 0.406, 0, -1, 0)
    for (const s of [-1, 1]) { kit.rod(cut, '#e2632f', [CUT, 0, s * 0.33], [CUT, 0.86, s * 0.33], 0.02); kit.box(cut, '#5d6670', 0.24, 0.035, 0.08, CUT, 0, s * 0.33) } kit.rod(cut, '#e2632f', [CUT, 0.86, -0.33], [CUT, 0.86, 0.33], 0.02)
    const saw = kit.live(cut, CUT, TALL - LOW, 0); kit.rod(saw, '#dfe3e6', [0, 0, -0.27], [0, 0, 0.27], 0.007)
    const wheels = [-1, 1].map((s) => { const g = kit.live(saw, 0.03, 0.065, s * 0.27); kit.disk(g, '#dfe3e6', 0.065, 0.022, 0.011, 0, 0, 0.065, 18).rotation.z = Math.PI / 2; kit.box(g, '#33405a', 0.026, 0.11, 0.018, 0, -0.055, 0); kit.box(g, '#33405a', 0.026, 0.018, 0.11, 0, -0.009, 0); return g })
    const diamonds = Array.from({ length: 9 }, () => { const g = kit.live(saw); kit.ball(g, '#ffd98a', 0.013); return g })
    const run = (t: number, speed: number) => { wheels.forEach((g) => (g.rotation.x = -t * speed)); diamonds.forEach((g, i) => (g.position.z = -0.27 + 0.54 * ((((i / 9 + t * speed * 0.12) % 1) + 1) % 1))) }
    const shop = kit.live(cut, 0.26, 0, 0.74); shop.rotation.y = 0.55
    const blues = ['#2f4a66', '#3b5d80', '#27405a'], glint = ['#7fc4ff', '#b7e2ff', '#5aa3e8']
    for (const s of [-1, 1]) kit.box(shop, blues[0], 0.22, 0.95, 0.12, s * 0.5, 0, 0); kit.box(shop, blues[1], 1.22, 0.24, 0.12, 0, 0.95, 0); kit.box(shop, blues[2], 1.3, 0.06, 0.16, 0, 0, 0.02); kit.box(shop, kit.lit('#ffe2a0'), 0.78, 0.89, 0.02, 0, 0.06, -0.03); kit.box(shop, '#3a2c22', 0.03, 0.89, 0.04, 0, 0.06, 0); kit.sign(shop, 'LONDON', 0.17, 0, 1.07, 0.065, { bg: '#27405a', ink: '#f3d27c' }); kit.cut(shop, '#3f7a55', [[0, 0], [0.26, -0.12], [0, 0.03]], 0.8, 0, 0.93, 0.06).rotation.y = -Math.PI / 2
    const flakes = Array.from({ length: 22 }, (_, i) => { const side = i % 3, g = kit.live(shop, side < 2 ? (side ? 1 : -1) * (0.42 + 0.16 * dice(i, 1)) : -0.55 + 1.1 * dice(i, 2), side < 2 ? 0.1 + 0.8 * dice(i, 3) : 0.98 + 0.18 * dice(i, 4), 0.063); const m = kit.box(g, kit.lit(glint[i % 3]), 0.055, 0.04, 0.008); m.rotation.z = dice(i, 5) * 3; return g })
    secret('stone', cut, {
      seconds: 11,
      cues: [...Array.from({ length: 9 }, (_, i): Cue => [0.3 + i * 0.29, () => { sound.hiss({ from: i % 2 ? 3200 : 2600, to: 2900, dur: 0.3, vol: 0.08 }); sparks.burst(spot(saw, 0, 0, i % 2 ? 0.22 : -0.22), { n: 5, colors: ['#ffffff', '#cfd8e0'], speed: 0.35, up: 0.35, size: 0.035, life: 0.5 }) }]), [4.05, () => { sound.note(43, { dur: 0.3, voice: 'wood', vol: 0.24 }); sparks.burst(spot(cut, 0.55, 0.05, 0), { n: 14, colors: ['#cfd8e0', '#b9b3a8'], speed: 0.6, up: 0.5, size: 0.05 }) }], [5, () => { sound.tune('74:.4 78:.4 81:.4 86:1', { bpm: 260, voice: 'glass' }); sparks.burst(spot(shop, 0, 0.8, 0.2), { n: 30, colors: ['#7fc4ff', '#ffffff', '#5aa3e8'], speed: 1, up: 0.8, gravity: 0.4 }) }], ...[6, 7, 8, 9].map((s, i): Cue => [s, () => sound.note(93 + ((i * 4) % 7), { dur: 0.5, voice: 'glass', vol: 0.05 })])],
      play(t) {
        const deep = lerp(LOW, TALL, part(t, 0.3, 2.9)), fresh = t > 10; run(t < 2.9 ? t : 2.9 + 0.6 * ramp(t, 2.9, 3.5), 9)
        saw.position.y = TALL - lerp(deep, LOW, ramp(t, 2.95, 3.6)); groove.scale.y = fresh ? LOW : deep
        const fall = part(t, 3.6, 4.05) ** 2; groove.visible = fall === 0 || fresh; slab.rotation.z = fresh ? 0 : (-Math.PI / 2) * (fall - 0.06 * hop(t, 4.05, 4.3)); polish.visible = fall > 0 && !fresh
        // Off it goes to London. The next block takes its place.
        size(block, t < 9.6 ? 1 : fresh ? pop(part(t, 10.1, 10.6)) : 1 - ramp(t, 9.6, 9.95))
        size(shop, t > 4.6 ? pop(part(t, 4.6, 5.2)) * (1 - ramp(t, 9.2, 9.8)) : 0); shop.rotation.y = 0.55 + 0.12 * Math.sin(t * 1.4) * hold(t, 5.2, 6, 8.6, 9.2)
        flakes.forEach((g, i) => { const b = Math.max(0, Math.sin(t * 3.2 + i * 1.9)) ** 3 * hold(t, 5.2, 5.6, 8.8, 9.2); size(g, b) })
      },
      idle(t) { run(t, 3) },
      focus: 0.16, look: [0.15, 0.5, 0.35], photo: 6.6,
    })

    // ---------- Kaupang, the first town ----------
    const market = kit.live(root, -3.75, G, 14.2); market.rotation.y = -0.15
    const thatch = (p: T.Object3D, x: number, z: number, turn: number, s = 1) => { const g = kit.group(p, x, 0, z); g.rotation.y = turn; g.scale.setScalar(s); kit.house(g, '#8a6238', 0, 0, { w: 0.4, d: 0.62, h: 0.16, roof: '#c2a560', pitch: 1, chimney: false, trim: '#6d4c30' }); return g }
    thatch(market, 0.62, -0.05, 1.2) // the one that was built again, for visitors
    kit.box(market, '#a07c57', 0.16, 0.06, 0.6, -0.62, -0.08, 0.55)
    const flock = [[-0.1, 0.1, 0.4], [0.2, 0.32, 2.4], [-0.38, -0.02, 1.5]].map(([x, z, a]) => { const g = kit.live(market, x, 0, z); g.rotation.y = a; kit.ball(g, '#f3eee2', 0.085, 0, 0.12, 0, 0.065, 0.06); kit.ball(g, '#4a403c', 0.032, 0.09, 0.15, 0); for (const u of [-0.04, 0.04]) for (const v of [-0.025, 0.025]) kit.box(g, '#4a403c', 0.015, 0.07, 0.015, u, 0, v); return g })
    const booths = [[-0.58, 0.2, 0.2], [0.16, -0.12, 1.3], [-0.12, 0.16, 0.3], [0.2, 0.4, 1.2]].map(([x, z, a], i) => { const g = kit.live(market, x, 0, z); if (i === 2) thatch(g, 0, 0, a, 0.72); else { const b = kit.group(g); b.rotation.y = a; kit.box(b, '#8a6238', 0.3, 0.12, 0.14); for (const s of [-1, 1]) kit.rod(b, '#6d4c30', [s * 0.15, 0, -0.08], [s * 0.15, 0.32, -0.08], 0.012); const c = kit.box(b, ['#c33b2e', '#e2b04a', '', '#3f8f7a'][i], 0.38, 0.015, 0.3, 0, 0.3, 0.02); c.rotation.x = 0.35; for (let k = 0; k < 4; k++) kit.ball(b, ['#3fa9e0', '#ffd23f', '#e2352c', '#7fd6a0'][k], 0.03, -0.1 + k * 0.07, 0.14, 0.03) } return g })
    const knarrs = [0, 1, 2].map((i) => { const g = longship(kit, market, { sail: ['#d9a441', '#3f64a8', '#c33b2e'][i], light: '#a97a48' }); g.scale.setScalar(0.4); return g })
    const folk = ['#b23a2e', '#3f64a8', '#d9a441', '#3f8f6a', '#7a4fa0', '#c96a3d', '#5a6b7d'].map((c, i) => { const g = doll(kit, market, c, -0.5 + (i % 4) * 0.24, 0, [0.14, 0.02, 0.44, 0.2, 0.5, -0.12, 0.62][i], { skirt: i % 3 === 1, hair: ['#e0b04a', '#a5532f', '#6d4630'][i % 3] }); g.scale.setScalar(0.62); return g })
    // The glass maker's best string of beads, hung up on a rack for everybody to see.
    const rack = kit.live(market, -0.3, 0, -0.32); rack.rotation.y = 0.55; for (const s of [-1, 1]) { kit.rod(rack, '#6d4c30', [s * 0.4, 0, 0], [s * 0.4, 0.86, 0], 0.022); kit.rod(rack, '#6d4c30', [s * 0.4, 0.3, 0], [s * 0.4, 0, -0.14], 0.014) } kit.rod(rack, '#8a6238', [-0.47, 0.82, 0], [0.47, 0.82, 0], 0.02)
    const pearls = Array.from({ length: 11 }, (_, i) => { const u = i / 5 - 1, g = kit.live(rack, u * 0.34, 0.74 - 0.34 * (1 - u * u), 0.03); kit.ball(g, kit.lit(['#2f8fe0', '#ffcf3a', '#e2402f', '#3fbf9a', '#fff3dc'][i % 5]), i === 5 ? 0.072 : 0.046); if (i % 2 === 0) kit.ring(g, '#fffaf0', i === 5 ? 0.066 : 0.042, 0.01); return g }), string = kit.live(rack)
    kit.tube(string, '#c9a878', [[-0.36, 0.82, 0.02], ...pearls.map((g): [number, number, number] => [g.position.x, g.position.y, 0.03]), [0.36, 0.82, 0.02]], 0.009)
    act('kaupang', market, {
      seconds: 11,
      cues: [[0.3, () => sound.hiss({ from: 400, to: 900, dur: 2, vol: 0.1 })], ...booths.map((_, i): Cue => [1.7 + i * 0.28, () => sound.note(48 + i * 3, { voice: 'wood', dur: 0.12, vol: 0.16 })]), ...Array.from({ length: 10 }, (_, i): Cue => [3.3 + i * 0.32, () => sound.note(i % 2 ? 91 : 86, { voice: 'glass', dur: 0.06, vol: 0.06 })]), ...pearls.map((_, i): Cue => [4.6 + i * 0.16, () => sound.note([62, 65, 67, 69, 72, 74, 72, 69, 67, 65, 74][i], { voice: 'glass', dur: 0.3, vol: 0.1 })]), [8.9, () => sound.hiss({ from: 900, to: 250, dur: 1.4, vol: 0.12 })], [10.2, () => sound.glide(330, 270, { dur: 0.35, vol: 0.05, type: 'sawtooth' })]],
      play(t) {
        // Ships come in, a town pops up, everybody sells something to everybody. Then it is over, and the sheep are back.
        knarrs.forEach((g, i) => { const come = ramp(t, 0.2 + i * 0.35, 1.9 + i * 0.35), go = ramp(t, 8.6 + i * 0.2, 10.2 + i * 0.15); g.visible = t > 0.2 && come > 0 && go < 1; g.position.set(lerp(-2.4, [-0.95, -0.55, -0.15][i], come) - 1.8 * go, -G + 0.02 + 0.01 * Math.sin(t * 3 + i), [1.06, 1.32, 1.58][i] + 0.1 * (1 - come)); g.rotation.y = go > 0 ? Math.PI * ramp(go, 0, 0.25) : 0; g.scale.setScalar(0.4 * Math.max(0.03, Math.min(1, come * 5) * (1 - ramp(go, 0.8, 1)))); g.cloth.scale.y = lerp(1, 0.2, ramp(t, 1.7 + i * 0.35, 2.2 + i * 0.35) * (1 - ramp(t, 8.3, 8.7))) })
        booths.forEach((g, i) => size(g, t > 1.6 ? pop(part(t, 1.6 + i * 0.28, 1.95 + i * 0.28)) * (1 - ramp(t, 8.6 + i * 0.12, 9.1 + i * 0.12)) : 0))
        folk.forEach((g, i) => { size(g, t > 2.2 ? 0.62 * pop(part(t, 2.2 + i * 0.16, 2.5 + i * 0.16)) * (1 - ramp(t, 8.4 + i * 0.07, 8.7 + i * 0.07)) : 0); g.rotation.y = i * 1.7 + 1.1 * Math.sin(t * 1.6 + i * 2); g.position.y = 0.05 * Math.abs(Math.sin(t * 5 + i)) * hold(t, 3, 3.4, 8, 8.4) })
        flock.forEach((g, i) => size(g, t > 0 ? 1 - hold(t, 1.3 + i * 0.1, 1.6 + i * 0.1, 9.6 + i * 0.15, 10 + i * 0.15) : 1))
        pearls.forEach((g, i) => { size(g, t > 4.5 ? pop(part(t, 4.6 + i * 0.16, 4.9 + i * 0.16)) * (1 - ramp(t, 8.2, 8.6)) : 0) }); size(rack, t > 3.6 ? pop(part(t, 3.7, 4.2)) * (1 - ramp(t, 8.3, 8.8)) : 0)
      },
      idle(t) { flock.forEach((g, i) => (g.rotation.z = -0.12 * Math.max(0, Math.sin(t * 0.8 + i * 2)))) },
      focus: 0.11, look: [-0.25, 0.35, 0.4], photo: 6.6,
    })

    // ---------- Colin Archer's boat ----------
    const rescue = kit.live(root, -4.2, 0, 16.5)
    const RS = kit.live(rescue); hull(kit, RS, ['#f7f4ec', '#c33b2e'], { len: 1.15, beam: 0.42, depth: 0.13, side: 0.17, rise: 0.13, sharp: 3 })
    kit.rod(RS, '#a97a48', [0.12, 0.05, 0], [0.12, 1.05, 0], 0.02); kit.rod(RS, '#a97a48', [-0.4, 0.05, 0], [-0.4, 0.7, 0], 0.016); kit.rod(RS, '#a97a48', [0.5, 0.24, 0], [0.8, 0.3, 0], 0.014)
    kit.cut(RS, '#c98a52', [[0.1, 0.27], [-0.34, 0.27], [-0.22, 0.86], [0.1, 0.74]], 0.012); kit.cut(RS, '#c98a52', [[-0.42, 0.25], [-0.66, 0.25], [-0.42, 0.64]], 0.012); kit.cut(RS, '#c98a52', [[0.16, 0.3], [0.76, 0.31], [0.14, 0.92]], 0.012)
    for (const s of [-1, 1]) { const c = kit.ring(RS, '#c33b2e', 0.05, 0.016, 0.3, 0.19, s * 0.17); c.name = 'lifebuoy' } kit.disk(RS, '#c33b2e', 0.075, 0.015, -0.12, 0.52, 0.008, 0.075, 16).rotation.x = Math.PI / 2
    const skipper = doll(kit, RS, '#e2b02e', -0.52, 0.07, 0, { turn: Math.PI / 2, hat: '#e2b02e' }); skipper.scale.setScalar(0.7)
    const wreck = kit.live(rescue, 1.35, 0, 0.1); hull(kit, wreck, ['#6d5a4a', '#8a7460'], { len: 0.75, beam: 0.28, side: 0.13, rise: 0.12, sharp: 3 }); kit.rod(wreck, '#8a7460', [0, 0.05, 0], [0.22, 0.42, 0.06], 0.015)
    const saved = ['#3f64a8', '#8f2d3a', '#4b6b4a'].map((c, i) => { const g = doll(kit, rescue, c, 0, 0, 0, { hair: ['#6d4630', '#e0b04a', '#2b2024'][i] }); g.scale.setScalar(0.62); return g })
    const swell = [0, 1, 2, 3, 4].map((i) => { const g = kit.live(rescue, -1 + i * 0.62, 0, i % 2 ? 0.42 : -0.38); const w = kit.ball(g, '#2f86a3', 0.42, 0, 0, 0, 0.2, 0.2); w.name = 'wave'; kit.ball(g, '#f2fafc', 0.24, 0.05, 0.14, 0, 0.055, 0.15); return g })
    const storm = kit.cloud(rescue, 0.2, 2, -0.3, 0.85, '#6d7884'), tally = kit.live(rescue, 0.1, 1.45, 0.3); kit.sign(tally, '36', 0.42, 0, 0, 0, { bg: '#c33b2e', ink: '#ffffff' }); tally.rotation.y = 0.6
    secret('archer', rescue, {
      seconds: 12,
      cues: [[0.2, () => sound.hiss({ from: 300, to: 1100, dur: 4.5, vol: 0.17 })], [1.2, () => { sound.note(33, { dur: 0.9, voice: 'wood', vol: 0.3 }); sound.hiss({ from: 200, to: 90, dur: 1.2, vol: 0.2 }) }], ...[1, 1.6, 2.2, 2.8, 5.6, 6.2, 6.8].map((s): Cue => [s, () => sparks.burst(spot(RS, 0.5, 0.15, 0), { n: 12, colors: ['#ffffff', '#cfeef5'], up: 1.1, speed: 0.7 })]), ...[0, 1, 2].map((i): Cue => [3.7 + i * 0.45, () => sound.note(64 + i * 4, { dur: 0.2, voice: 'wood', vol: 0.16 })]), [5.2, () => sound.hiss({ from: 1100, to: 300, dur: 3.4, vol: 0.14 })], [8.4, () => sound.tune('60:.5 64:.5 67:.5 72:1.5', { bpm: 190, voice: 'brass', vol: 0.09 })]],
      play(t) {
        const rage = hold(t, 0.2, 1.2, 7.2, 8.4), go = ramp(t, 0.8, 3.4), back = ramp(t, 5.3, 7.8), x = lerp(-0.55, 0.42, go) - 0.97 * back
        RS.position.set(x, 0.03 + 0.1 * Math.sin(t * 4.2) * rage, 0); RS.rotation.set(0.22 * Math.sin(t * 3.1) * rage, 0, 0.2 * Math.cos(t * 4.2) * rage)
        size(storm, rage * 0.85); storm.position.x = 0.2 + 0.1 * Math.sin(t * 2)
        swell.forEach((g, i) => { g.visible = rage > 0.02; g.position.y = -0.2 + (0.14 + 0.1 * Math.sin(t * 4.2 + i * 1.7)) * rage; g.position.x = -1 + i * 0.62 + 0.18 * Math.cos(t * 4.2 + i * 1.7) })
        const gone = ramp(t, 5.4, 6.4); wreck.visible = t > 0.3 && gone < 1; wreck.scale.setScalar(Math.max(0.01, ramp(t, 0.3, 0.9))); wreck.position.y = 0.05 * Math.sin(t * 4.2 + 1) - 0.45 * gone; wreck.rotation.set(0.3 * gone, 0.3, -0.35 * ramp(t, 1, 3))
        saved.forEach((g, i) => { const k = part(t, 3.6 + i * 0.45, 4.1 + i * 0.45); g.visible = t > 0.6 && t < 11.6; g.position.set(lerp(1.2 + i * 0.14, x + [-0.28, -0.08, 0.28][i], k), lerp(0.08, 0.12 + RS.position.y, k) + 0.35 * hop(k, 0, 1), lerp(0.1, 0.12, k)); g.scale.setScalar(0.62 * Math.max(0.01, ramp(t, 0.5, 0.9) * (1 - ramp(t, 11.2, 11.6)))); g.position.y += 0.1 * Math.abs(Math.sin(t * 6 + i)) * hold(t, 8.4, 8.6, 10.4, 10.7) })
        size(tally, pop(part(t, 8.3, 8.8)) * (1 - ramp(t, 10.8, 11.3)))
      },
      focus: 0.19, look: [0.2, 0.55, 0], photo: 4.4,
    })

    // ---------- everyday life ----------
    // The train from Holmestrand to Larvik and on into the mountain towards Porsgrunn.
    const L = track.curve.getLength(), train = [0, 1, 2].map((i) => { return wagon(kit.live(root), 0, ([1, 0, -1] as const)[i]) })
    // Where the middle of the train stands when it is at the platform, and how it gets going.
    const HALT = new T.Vector2(...inHall(0, -0.3)), STOP = L * Array.from({ length: 401 }, (_, i) => i / 4000).reduce((a, b) => { const far = (k: number) => { const v = track.curve.getPointAt(k); return Math.hypot(v.x - HALT.x, v.z - HALT.y) }; return far(b) < far(a) ? b : a })
    const speedUp = (k: number) => (k < 0.14 ? (k * k) / 0.28 : k - 0.07) / 0.93
    let middle = STOP, from = STOP, late = 10, mode: 'free' | 'leave' | 'come' | 'arrive' | 'done' = 'free'
    const cars = ['#c33b2e', '#f4f1e8', '#3f64a8', '#e2b04a'].map((c, i) => { const g = kit.car(root, c); g.scale.setScalar(0.7); return { g, way: i % 2 ? 1 : -1, off: i * 0.27 } })
    const place3 = (g: T.Object3D, curve: T.Curve<T.Vector3>, k: number, side: number, y: number, back = false) => { const v = curve.getPointAt(k), d = curve.getTangentAt(k); g.position.set(v.x - d.z * side, y, v.z + d.x * side); g.rotation.y = Math.atan2(-d.z, d.x) + (back ? Math.PI : 0) }
    const ferry = kit.live(root, 9.4, 0, -12.6); ships.carFerry(kit, ferry, 'Moss–Horten', 1.35)
    kit.box(root, '#8f959b', 0.5, 0.08, 0.34, 8.85, 0.18, -12.6)
    const yachts = ([[10.8, 4.6, '#2f7fc1', 1.1], [3.2, 14.4, '#e0402f', 0.8], [11.5, -2.6, '#f0b429', 0.9], [-0.4, 12.9 + 0.2, '#3f9d6a', 0.6]] as const).map(([x, z, c, r], i) => ({ g: sailboat(root, c, i % 2 === 0), x, z, r, s: 0.1 + 0.03 * i }))
    // A freighter on its way in to Oslo, and three porpoises that keep it company.
    const cargo = kit.live(root); hull(kit, cargo, ['#a53a2e', '#2c4a6b'], { len: 2.3, beam: 0.46, side: 0.2, rise: 0.05, sharp: 6 }); kit.box(cargo, '#fbf7ee', 0.28, 0.46, 0.34, -0.8, 0.12, 0); kit.box(cargo, kit.window, 0.29, 0.07, 0.35, -0.8, 0.46, 0)
    for (let i = 0; i < 12; i++) kit.box(cargo, ['#d8573c', '#3f8f7a', '#e2b04a', '#4f7fae', '#e9e4d6'][Math.floor(dice(i, 3) * 5)], 0.34, 0.14, 0.17, -0.42 + (i % 4) * 0.37 - (i % 4 === 3 ? 0.04 : 0), 0.12 + 0.14 * Math.floor(i / 8), (i % 8 < 4 ? -1 : 1) * 0.09)
    const pod = [0, 1, 2].map(() => { const g = kit.live(root); kit.ball(g, '#5b6b78', 0.17, 0, 0, 0, 0.06, 0.055); kit.cone(g, '#4c5a66', 0.035, 0.07, -0.02, 0.045, 0, 5); return g })
    const gulls = [[6.3, 12.6, 1.4, 2.6], [8.2, -1, 1.2, 2], [-0.8, 9, 1.1, 1.8], [9, 13, 1, 2.9]].map(([x, z, r, y], i) => ({ g: kit.gull(root, x, y, z, 0.8), x, z, r, y, i }))
    const tractor = kit.live(root, -3.4, G + 0.03, -2.4); kit.box(tractor, '#3f8f4f', 0.2, 0.1, 0.12, 0.06, 0.09, 0); kit.box(tractor, '#3f8f4f', 0.14, 0.22, 0.15, -0.09, 0.09, 0); kit.box(tractor, '#33405a', 0.13, 0.09, 0.155, -0.09, 0.19, 0); for (const [x, r] of [[-0.09, 0.09], [0.12, 0.055]]) kit.rod(tractor, '#22202b', [x, r, -0.1], [x, r, 0.1], r)
    const smoke = [0, 1, 2].map(() => { const g = kit.live(root); kit.ball(g, '#eef2f4', 0.09); return g })
    const bathers = [[7.35, 11.55 - 0.1, '#e0402f'], [4.8, 12.85, '#2f7fc1']].map(([x, z, c], i) => { const g = kit.live(root, x as number, 0, z as number); kit.ball(g, '#f0c09a', 0.06, 0, 0.09, 0); kit.ball(g, c as string, 0.062, 0, 0.12, 0, 0.045); return { g, i } })
    // People in the towns.
    for (const [x, z, c, t, s] of [[7.01, -1.72, '#d8573c', 0.3, 0], [8.05, -1.72, '#2f7fc1', 2, 1], [8.57, -1.72, '#e2b04a', 1, 0], [-1.65, 7.65, '#7a4fa0', 1, 1], [0.02, 7.95, '#3f8f7a', -0.6, 0], [-5.9, 11.85, '#e36fa0', 0.6, 1], [7.75, -8.8, '#d8573c', 1.4, 0], [6.65, 11.9, '#2f7fc1', 0.4, 0], [8.2, -12.95 + 0.1, '#e2b04a', 1.2, 1], [3.75, -15.85, '#3f64a8', 1.4, 0], [3.95, -15.1, '#d8573c', 1.6, 1]] as const) { const g = doll(kit, root, c, x, G, z, { turn: t, skirt: !!s, hair: ['#6d4630', '#e0b04a', '#2b2024'][Math.floor(dice(x, z) * 3)] }); g.scale.setScalar(0.72); g.userData.live = false }
    // On a bench by the shore, a little east of Tønsberg, two people have come to look at the sea. Mostly they look at each other. Nobody counts them.
    {
      const nook = kit.group(root, 10.08, G, -4.85), wood = '#9a6b42', iron = '#33394a'; nook.rotation.y = 0.95; nook.scale.setScalar(0.74)
      for (const z of [-0.055, 0.005, 0.065]) kit.box(nook, wood, 0.62, 0.02, 0.05, 0, 0.12, z)
      for (const y of [0.19, 0.25]) kit.box(nook, wood, 0.62, 0.045, 0.018, 0, y, -0.115)
      for (const s of [-1, 1]) { kit.box(nook, iron, 0.025, 0.12, 0.025, s * 0.26, 0, 0.065); kit.box(nook, iron, 0.025, 0.3, 0.02, s * 0.26, 0, -0.095); kit.box(nook, iron, 0.025, 0.02, 0.17, s * 0.26, 0.105, -0.015) }
      const sit = (x: number, coat: string, trousers: string, hair: string, size: number) => {
        const one = kit.person(nook, x, 0.14 * (1 - size), 0, { coat, trousers, hair, size }); one.legL.visible = one.legR.visible = false
        const floor = -one.g.position.y / size
        for (const s of [-1, 1]) { kit.rod(one.g, trousers, [s * 0.045, 0.178, 0.02], [s * 0.047, 0.178, 0.155], 0.035); kit.rod(one.g, trousers, [s * 0.047, 0.178, 0.155], [s * 0.047, floor + 0.03, 0.165], 0.03); kit.box(one.g, '#2b2430', 0.065, 0.035, 0.11, s * 0.047, floor, 0.185) }
        return one
      }
      const she = sit(-0.108, '#e8b04a', '#4f6f9c', '#70452a', 0.94), he = sit(0.108, '#3f64a8', '#3a3f4c', '#2a1f1e', 1.02), brown = '#70452a'
      kit.ball(she.head, brown, 0.078, 0, 0.0, -0.045, 0.115, 0.05); for (const s of [-1, 1]) kit.ball(she.head, brown, 0.026, s * 0.076, 0.03, 0.005, 0.085, 0.036) // long hair
      for (const a of [she.armL, she.armR, he.armR]) a.rotation.x = -0.85; she.armL.rotation.z = 0.25; he.armR.rotation.z = -0.2
      he.armL.visible = false; kit.tube(he.g, '#3f64a8', [[-0.07, 0.315, -0.01], [-0.12, 0.3, -0.085], [-0.21, 0.285, -0.095], [-0.285, 0.265, -0.035]], 0.027); kit.ball(he.g, '#f0c09a', 0.028, -0.292, 0.255, -0.01) // his arm around her
      every((now) => {
        // A look at the sea, a look at each other that goes on a bit too long, and then her head on his shoulder.
        const t = now % 18, hers = hold(t, 2, 2.7, 7.4, 8.2), his = hold(t, 3.2, 3.9, 7.8, 8.6), rest = hold(t, 8.8, 10.2, 16.4, 17.6), b = Math.sin(now * 1.6)
        she.head.rotation.set(0.05 * rest - 0.1 * hers, 0.78 * hers + 0.15 * rest, -0.1 - 0.4 * rest); he.head.rotation.set(0.1 * his, -0.78 * his - 0.12 * rest, 0.05 + 0.2 * rest)
        she.g.rotation.z = -0.03 - 0.05 * rest + 0.006 * b; he.g.rotation.z = 0.006 * b
      })
    }
    every((t) => {
      // It waits at the platform, goes to Larvik and into the hill, and comes back. When somebody taps the station, whatever stands there leaves northwards through the rock,
      // the next train comes in from the tunnel, and once the passenger is off it goes on as usual.
      if (!called) mode = 'free'
      else if (mode === 'free') mode = middle < STOP + 0.5 ? 'leave' : 'come'
      if (called >= 2.1 && (mode === 'leave' || mode === 'come')) { from = mode === 'come' && (t + late) % 84 > 45 ? Math.min(middle, STOP + 6) : STOP + 6; mode = 'arrive' }
      if (called >= 6.6 && mode === 'arrive') { mode = 'done'; late = 90 - (t % 84) }
      const u = (t + late) % 84, away = u < 45 ? speedUp(part(u, 6, 41)) : speedUp(1 - part(u, 45, 80))
      middle = mode === 'leave' ? STOP - 3 * part(called, 0.6, 2.1) ** 2 : mode === 'arrive' ? lerp(STOP, from, (1 - part(called, 2.1, 3.7)) ** 2) : lerp(STOP, L + 0.75, away)
      train.forEach((g, i) => { const d = middle + (1 - i) * 0.72; g.visible = d > 0 && d < L; if (g.visible) place3(g, track.curve, d / L, 0, G + 0.04 + 0.06 * (1 - ramp(d, STOP + 1.15, STOP + 1.95))) })
      cars.forEach(({ g, way, off }) => { const w = (t * 0.022 + off) % 1; place3(g, motorway.curve, 0.012 + 0.976 * (way > 0 ? w : 1 - w), way * 0.12, land(motorway.curve.getPointAt(way > 0 ? w : 1 - w).x, motorway.curve.getPointAt(way > 0 ? w : 1 - w).z) + 0.05, way < 0) })
      const f = (t * 0.035) % 1, over = f < 0.5 ? ramp(f, 0.05, 0.45) : 1 - ramp(f, 0.55, 0.95); ferry.position.x = 9.75 + 1.4 * over; ferry.position.y = 0.012 * Math.sin(t * 1.5)
      yachts.forEach(({ g, x, z, r, s }, i) => { const a = t * s + i * 2; g.position.set(x + Math.cos(a) * r * 0.5, 0.012 * Math.sin(t * 2 + i), z - Math.sin(a) * r); g.rotation.set(0.12, Math.atan2(Math.cos(a) * r, -Math.sin(a) * r * 0.5), 0) })
      const c = (t * 0.012) % 2, north = c < 1, q = ramp(north ? c : c - 1, 0.03, 0.97), z = north ? lerp(8, -6, q) : lerp(-6, 8, q), swing = 1 - ramp(north ? c : c - 1, 0, 0.05), cx = 12.9 - 0.011 * (z - 1) ** 2
      cargo.position.set(cx, 0.012 * Math.sin(t), z); cargo.rotation.y = (north ? Math.PI / 2 : -Math.PI / 2) - swing * Math.PI
      pod.forEach((g, i) => { const w = t * 0.9 - i * 0.55, a = t * 0.16 - i * 0.36; g.position.set(12.6 + 1.2 * Math.cos(a), 0.14 * Math.sin(w * 2.4) - 0.05, 12.2 - 1.4 * Math.sin(a)); g.rotation.set(0, Math.atan2(1.4 * Math.cos(a), -1.2 * Math.sin(a)), 0.6 * Math.cos(w * 2.4)) })
      gulls.forEach(({ g, x, z, r, y, i }) => { const a = t * 0.45 + i * 2; g.position.set(x + Math.cos(a) * r, y + 0.15 * Math.sin(t * 0.8 + i), z - Math.sin(a) * r); g.rotation.y = a + Math.PI / 2; g.flap(t * 6 + i) })
      const p = (t * 0.05) % 1, row = Math.floor((t * 0.05) % 6), dir = row % 2 ? -1 : 1; tractor.position.set(-3.4 + dir * (0.62 - 1.24 * ((p * 6) % 1)) * -1, G + 0.05, -3 + row * 0.24); tractor.rotation.y = dir > 0 ? 0 : Math.PI
      smoke.forEach((g, i) => { const q = (t * 0.25 + i / 3) % 1; g.position.set(-0.73 + 0.2 * q, 0.75 + 0.7 * q, 8.75); g.scale.setScalar(0.4 + 1.1 * q * (1 - q) * 3) })
      bathers.forEach(({ g, i }) => { g.position.y = 0.02 * Math.sin(t * 2 + i * 2) - 0.02; g.rotation.y = Math.sin(t * 0.4 + i) })
      const n = night(); shaft.opacity = 0.17 * n; beam.visible = n > 0.05; beam.rotation.y = t * 0.6
    })
  },
})
