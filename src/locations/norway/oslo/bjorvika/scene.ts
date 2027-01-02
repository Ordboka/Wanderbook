import { curved, onRails } from '@/engine/lane'
import * as T from 'three'
import { defineScene } from '@/core/types'
import type { P2, P3, Paint } from '@/engine/kit'
import { map } from '@/engine/geo'
import { PALE, outskirts } from '@/engine/outskirts'
import { TAU, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import * as vehicles from '@/locations/norway/vehicles'
import { library, loft } from './library'
import { landmarks } from '../landmarks'
import place from './location'

export default defineScene(place, {
  // From the south-south-west, over the fjord: that is where the opera, The Mother and the bathers all look.
  view: { yaw: -27, pitch: 34, distance: 57, target: [-1.2, 0, -2.4], portrait: { yaw: -27, pitch: 45, distance: 61, target: [0.6, 1.2, -0.8] } },
  sky: { day: ['#8cc8ec', '#f1f6f5'] },
  build({ kit, root, sound, sparks, secret, act, every, beyond, waters }) {
    const R = 18, G = 0.3, OFF = 2.5, WIDE = R + Math.hypot(OFF, OFF), sea = kit.water('#2f86ab', '#97d6e0')
    const rim = (from: number, to: number, r = R, n = 24): P2[] => Array.from({ length: n + 1 }, (_, i) => { const a = lerp(from, to, i / n) * Math.PI / 180; return [Math.cos(a) * r, Math.sin(a) * r] })
    const at = (o: T.Object3D, x: number, y: number, z: number) => o.localToWorld(new T.Vector3(x, y, z))
    type Folk = ReturnType<typeof kit.person>
    /** People who only stand about: melted into the ground they stand on. */
    const extra = (p: T.Object3D, x: number, y: number, z: number, look: Parameters<typeof kit.person>[4]) => { const f = kit.person(p, x, y, z, look); f.g.traverse((o) => (o.userData.live = false)); return f }
    const go = (f: Folk, a: P3, b: P3, k: number, t: number) => {
      f.g.position.set(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k))
      const moving = k > 0.001 && k < 0.999
      f.g.rotation.y = Math.atan2(b[0] - a[0], b[2] - a[2])
      f.walk(t * 12, moving ? 0.8 : 0)
    }
    const cheer = (f: Folk, k: number) => { f.armL.rotation.z = -2.6 * k; f.armR.rotation.z = 2.6 * k }

    /** The real map. Shorelines and houses below are measured from it. */
    const geo = map({ center: [59.9051, 10.7553], perKm: 38, near: 0.28, far: 0.5 })
    const line = (...p: P2[]): P2[] => p.map(([lat, lon]) => geo(59.9 + lat / 1e4, 10.75 + lon / 1e4)), spot = (lat: number, lon: number) => line([lat, lon])[0]
    /** Bjørvika's streets run west-north-west to east-south-east, so its house fronts face south-south-west. */
    const GRID = -0.4
    /** For things that may face as they like: towards the visitor. */
    const HERE = (-30 * Math.PI) / 180

    // ---------- fjord, quays and canals ----------
    kit.island(root, { r: WIDE, x: OFF, z: -OFF, top: sea, soil: '#7b8f98', rock: '#6c757b' })
    const quay = '#e4e1d8', edge = '#f6f4ee', green = '#8fc06a'
    /** The kerb stops where the big street crosses the river. */
    const bridge = (x: number, z: number) => Math.abs((z + 12.25) * 0.951 - (x - 0.6) * 0.31) < 0.54 && x > -2 && x < 3
    const land = (coast: P2[], ground: P2[] = coast) => {
      kit.area(root, quay, ground, { h: G, soft: false })
      coast.forEach((a, i) => {
        const b = coast[i + 1] ?? (ground === coast ? coast[0] : null); if (!b) return
        const p = (k: number): P3 => [lerp(a[0], b[0], k), G, lerp(a[1], b[1], k)], wet = Array.from({ length: 101 }, (_, k) => k / 100).filter((k) => bridge(p(k)[0], p(k)[2]))
        if (!wet.length) return void kit.rod(root, edge, p(0), p(1), 0.045)
        if (wet[0] > 0) kit.rod(root, edge, p(0), p(wet[0]), 0.045); if (wet.at(-1)! < 1) kit.rod(root, edge, p(wet.at(-1)!), p(1), 0.045)
      })
    }
    // From Grønlia in the south, round Bispevika and up the Akerselva, along the beach, to Langkaia in the west.
    const coast = [...line([12, 60], [24, 75], [27, 70], [25, 67], [37, 45], [41, 58], [47, 76], [51, 83], [52, 77], [59, 77], [59, 106], [63, 106]), [6.95, -4.72], [6.95, -6.15], [4.75, -6.85], ...line([67, 70], [66, 65], [51.5, 55], [53, 42], [76, 57], [88, 63], [88, 57], [76, 49.5], [56.5, 38], [61, 19], [60.5, 27], [69, 28], [71, 20], [80, 20], [80, 27], [83, 29], [88, 4], [84, -1], [69, -30]), [-14.1, -4], [-14.8, 0], [-15.3, 2.6]] as P2[]
    land(coast, [...rim(172, 445, R, 70), ...coast])
    land([[3.98, -6.1], [6.25, -5.5], [6.3, -4.72], [4.35, -4.72], [3.95, -5.2]]) // a small island among the canals of Bispevika
    land(line([56, 20], [49, 17], [46.5, 31], [53, 36])) // Sukkerbiten
    land(line([34.5, 41], [21.2, 13.6], [10.9, 32.8], [23.5, 63])) // Sørenga
    // The sea bath at the end of Sørenga: a wooden deck around salt water.
    const bath = (a: number, b: number): P2 => { const [[x, z], [u, v]] = line([21.2, 13.6], [10.9, 32.8]); return [x + (u - x) * a - (v - z) * b, z + (v - z) * a + (u - x) * b] }
    const deck = [bath(0, 0), bath(1, 0), bath(1, 0.5), bath(0, 0.5)], pool = [bath(0.08, 0.1), bath(0.92, 0.1), bath(0.92, 0.4), bath(0.08, 0.4)]
    kit.area(root, '#c39a6b', deck, { h: 0.16, soft: false }); kit.area(root, kit.water('#4fb4cc', '#b8ecf0'), pool, { h: 0.18, soft: false })
    for (const b of [0.2, 0.3]) for (let i = 0; i < 12; i++) { const p = bath(0.1 + i * 0.068, b), q = bath(0.1 + i * 0.068 + 0.05, b); kit.rod(root, i % 2 ? '#ffffff' : '#e4553d', [p[0], 0.25, p[1]], [q[0], 0.25, q[1]], 0.025) }
    { const [x, z] = bath(0.96, 0.25); kit.box(root, '#fbfaf6', 0.22, 0.9, 0.22, x, 0.16, z).rotation.y = -0.7; const [u, v] = bath(0.8, 0.25); kit.rod(root, '#4fa3c7', [x, 1.08, z], [u, 1.08, v], 0.04) }
    for (let i = 0; i < 5; i++) { const [x, z] = bath(0.14 + i * 0.13, 0.045); kit.box(root, i % 2 ? '#f0b23c' : '#e4553d', 0.42, 0.04, 0.18, x, 0.3, z).rotation.y = 0.05 }
    const swimmers = [['#e4553d', 0.15], ['#ffd24a', 0.25], ['#f7f6f2', 0.35]].map(([cap, b]) => { const g = kit.live(root); kit.ball(g, cap as string, 0.085, 0.12, 0.05, 0); kit.ball(g, '#f0c09a', 0.17, -0.05, 0, 0, 0.05, 0.08); const arm = kit.live(g, 0.05, 0.03, 0); for (const s of [-1, 1]) kit.rod(arm, '#f0c09a', [0, 0, s * 0.07], [s * 0.2, 0, s * 0.12], 0.025); return { g, arm, b: b as number } })
    // Floating saunas, moored south of Sukkerbiten.
    const rafts = [[-5.35, 2.75, 0], [-4.4, 3.25, 1.6]].map(([x, z, p]) => { const g = kit.live(root, x, 0, z); g.rotation.y = -0.4; kit.box(g, '#b98f62', 0.85, 0.12, 0.8, 0, 0, 0); kit.house(g, p ? '#8a5a3e' : '#6b5340', -0.05, -0.08, { w: 0.5, d: 0.5, h: 0.34, y: 0.12, door: false }); kit.halo(g, '#ffb35c', 1, 0, 0.4, 0.3, { strength: 0.3 }); return { g, p } })
    every((t) => {
      swimmers.forEach(({ g, arm, b }, i) => { const k = (t * (0.06 + 0.012 * i) + i * 0.4) % 2, back = k > 1, [x, z] = bath(lerp(0.14, 0.86, back ? 2 - k : k), b), [u, v] = bath(back ? 0 : 1, b); g.position.set(x, 0.24, z); g.rotation.y = Math.atan2(-(v - z), u - x); arm.rotation.z = t * 5 + i })
      rafts.forEach(({ g, p }) => { g.position.y = 0.02 * Math.sin(t * 1.2 + p); g.rotation.z = 0.015 * Math.sin(t * 0.9 + p) })
    })
    // The Medieval Park, with the pond that shows where the shore was.
    kit.area(root, green, line([64, 120], [58, 170], [46, 155], [42, 166], [33, 145], [30, 134], [19, 106], [30, 101], [45, 107]), { y: G - 0.03, h: 0.06, soft: false })
    kit.area(root, green, line([33, 82], [32, 94], [24, 97], [17, 90], [24, 85]), { y: G - 0.03, h: 0.06 })
    kit.area(root, '#c9c0ac', line([63.5, 119], [62, 132], [55, 134], [46, 130], [38, 116], [30, 107.5], [28.5, 113], [28.5, 128], [26.5, 128], [22.5, 111], [22, 103], [29, 100.5], [38, 102], [50, 109.5]), { y: G, h: 0.05, soft: false })
    kit.area(root, sea, line([62.5, 120], [61, 130.5], [55, 132.5], [46, 128.5], [38, 114], [30, 105.5], [27.5, 112], [27.5, 127], [23.5, 110.5], [23, 104], [29, 101.7], [38, 103.3], [50, 111]), { y: G, h: 0.07, soft: false })
    // Dronning Eufemias gate, over the river and on towards the old town. The other roads leave it at both ends.
    const along = (lat: number, lon: number, f: (g: T.Object3D) => void, turn = GRID) => { const [x, z] = spot(lat, lon), g = kit.group(root, x, G, z); g.rotation.y = turn; f(g) }
    const road = (pts: P2[], w: number, y = 0.02) => { kit.path(root, '#a9abad', pts, w, { y: G + y }); const c = kit.path(root, '#f4f3ee', pts, 0.035, { y: G + y + 0.008 }).curve; c.arcLengthDivisions = 400; return c }
    const street = road([[-10.4, -15.3], [-9.6, -15.1], [-8.2, -14.85], [-7, -14.62], [-5.4, -14.22], [-2.8, -13.35], [0.6, -12.25], [3.5, -11.25], [6.6, -9.75], [8.7, -8.5], [10.9, -6.8], [12.4, -5.6], [14.5, -4.1], [17.4, -3.1], [18.1, -2.95]], 0.95, 0.033)
    const south = road([[11.9, -5.8], [11.55, -3], [10.8, 0.4], [10.05, 3], [9.2, 5.4], [8.5, 7.5], [8.25, 9.3], [8.3, 11], [8, 12.7], [6.4, 14.3], [5.3, 16.8], [4.95, 17.9]], 0.7, 0.028) // Kong Håkon 5.s gate
    const west = road([[-8.3, -14.75], [-9.15, -13], [-10.7, -10.8], [-12.6, -8.2], [-14.6, -6.1], [-16.9, -4.9], [-17.7, -4.6]], 0.6, 0.028)
    for (const s of [-0.16, 0.16]) for (const r of [-0.055, 0.055]) kit.path(root, '#6d7074', Array.from({ length: 40 }, (_, i): P2 => { const v = street.getPointAt(i / 39), d = street.getTangentAt(i / 39); return [v.x - d.z * (s + r), v.z + d.x * (s + r)] }), 0.02, { y: G + 0.042 })
    { // Tram 12 turns off in front of the central station, towards Storgata.
      const line = new T.CatmullRomCurve3(([[-11.4, -15.6], [-10.4, -15.3], [-9.6, -15.1], [-8.9, -15.06], [-8.3, -15.3], [-7.95, -15.85], [-7.8, -16.6], [-7.75, -18]] as const).map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal')
      for (const s of [-0.07, 0.07]) kit.path(root, '#6d7074', Array.from({ length: 40 }, (_, i): P2 => { const u = 0.3 + 0.7 * (i / 39), v = line.getPointAt(u), d = line.getTangentAt(u); return [v.x - d.z * s, v.z + d.x * s] }), 0.02, { y: G + 0.044 })
      waters('tram-oslo', { lane: onRails([[curved(line, G + 0.05)]], [[-8.95, -15.06, 'Jernbanetorget']]), size: 1.3, far: 2, across: true })
    }
    /** Puts something that faces +x on a road, `off` to the right of its middle. */
    const drive = (g: T.Object3D, c: T.Curve<T.Vector3>, k: number, off: number, y = G + 0.03, back = false) => { const u = Math.min(0.999, Math.max(0.001, back ? 1 - k : k)), v = c.getPointAt(u), d = c.getTangentAt(u), s = back ? -1 : 1; g.position.set(v.x - d.z * off * s, y, v.z + d.x * off * s); g.rotation.y = Math.atan2(-d.z * s, d.x * s) }
    // The railway from Oslo S curves round behind Barcode and dives under the Medieval Park. The main line goes on to the east.
    const main = [[6.2, -14.3], [8.26, -13.45], [10.9, -11.95], [13.2, -10.45], [15.2, -9.4], [16.35, -8.9]] as P2[], onward = [[16.35, -8.9], [18, -8.18], [20.5, -7.25], [24.5, -6]] as P2[]
    const rails = (line: P2[], offs: number[]): P2[][] => { const c = new T.CatmullRomCurve3(line.map(([x, z]) => new T.Vector3(x, 0, z))); return offs.map((s) => Array.from({ length: 30 }, (_, i): P2 => { const v = c.getPointAt(i / 29), d = c.getTangentAt(i / 29); return [v.x - d.z * s, v.z + d.x * s] })) }, PAIR = [-0.33, -0.19, 0.19, 0.33]
    kit.path(root, '#b3a898', main, 1.05, { y: G + 0.028 }); for (const l of rails(main, PAIR)) kit.path(root, '#5d5a60', l, 0.028, { y: G + 0.04 })
    const lineOut: P2[] = [[-5, -16.75], [-3.4, -16.55], [0.5, -15.95], [4, -14.75], [8, -13], [10.9, -11.1], [13, -9], [14.1, -7.4], [14.85, -6.4]], ballast = kit.path(root, '#b3a898', lineOut, 2.1, { y: G + 0.015 }).curve
    ballast.arcLengthDivisions = 400
    for (const s of [-0.78, -0.26, 0.26, 0.78]) for (const r of [-0.07, 0.07]) kit.path(root, '#5d5a60', Array.from({ length: 40 }, (_, i): P2 => { const v = ballast.getPointAt(i / 39), d = ballast.getTangentAt(i / 39); return [v.x - d.z * (s + r), v.z + d.x * (s + r)] }), 0.028, { y: G + 0.04 })
    { const g = kit.group(root, 14.35, G, -7.05); g.rotation.y = -0.95; kit.box(g, '#8f9698', 0.3, 0.72, 2.5, -0.15, 0, 0); kit.box(g, '#23262c', 0.05, 0.55, 2.1, -0.31, 0, 0); kit.cut(g, green, [[0, 0], [2, 0], [0.9, 0.55], [0, 0.72]], 2.5) } // the mouth of the tunnel
    // Oslo S, with its long roof.
    { const g = kit.group(root, -5.35, G, -16.35); g.rotation.y = -0.13; kit.box(g, '#c9b79a', 3.1, 0.75, 1.7); kit.box(g, kit.window, 2.8, 0.32, 1.72, 0, 0.2, 0); for (let i = 0; i < 9; i++) kit.box(g, '#c9b79a', 0.07, 0.4, 1.75, -1.36 + i * 0.34, 0.17, 0); for (let i = 0; i < 4; i++) { const r = kit.cut(g, '#7f8b92', [[-0.4, 0], [0.4, 0], [0, 0.3]], 1.8, -1.16 + i * 0.775, 0.75, 0); r.name = 'roof' }
      kit.box(g, '#2f353c', 0.04, 0.5, 1.5, 1.55, 0, -0.03) } // the trains go in here
    // Its platforms, under narrow roofs.
    { const p = rails([[-3.75, -16.6], [-3.4, -16.55], [0.5, -15.95]], [-1, 0, 1]); for (const l of p) { kit.path(root, '#cfcbc0', l, 0.17, { y: G + 0.09 }); for (const k of [6, 13, 20]) { const [x, z] = l[k], [u, v] = l[k + 1]; kit.rod(root, '#6c757b', [x, G, z], [x, G + 0.55, z], 0.02); kit.box(root, '#aeb7bb', 1, 0.03, 0.26, x, G + 0.55, z).rotation.y = Math.atan2(z - v, u - x) } } }
    /** A flat deck through points in the air, for bridges and ramps. */
    const deckOf = (pts: P3[], w: number, c: string) => pts.slice(1).forEach((q, i) => { const p = pts[i], d = new T.Vector3(...q).sub(new T.Vector3(...p)), m = kit.box(kit.group(root, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2), c, d.length() + 0.03, 0.06, w), h = m.parent!; h.rotation.set(0, Math.atan2(-d.z, d.x), Math.asin(d.y / d.length()), 'YZX') })
    // Nylandsbrua takes the cars over the rails, Akrobaten the people.
    deckOf([[1.42, G - 0.015, -12.62], [1.7, G + 0.3, -13.2], [2.15, 1.2, -14.4], [2.75, 1.3, -15.9], [3.3, 1.3, -17.5]], 0.62, '#a9abad')
    for (const [x, z] of [[2.05, -14.1], [3.0, -16.75]]) kit.box(root, '#c3c8ca', 0.45, 1.25 - G, 0.12, x, G, z)
    deckOf([[6.95, 1.25, -12.1], [7.6, 1.25, -13.8], [8.3, 1.25, -15.6]], 0.36, '#fbfaf6')
    for (let i = 0; i < 7; i++) { const u = i / 6, x = lerp(6.95, 8.3, u), z = lerp(-12.1, -15.6, u); for (const s of [-1, 1]) kit.rod(root, '#e9eef0', [x + s * 0.17, 1.28, z + s * 0.07], [x + s * 0.24 + (i % 2 ? 0.14 : -0.14), 1.72, z + s * 0.1 - (i % 2 ? 0.3 : -0.3)], 0.02) }
    deckOf([[8.3, 1.25, -15.55], [9.9, G, -15]], 0.3, '#e9eef0') // stairs on the Grønland side
    for (const [x, z] of [[7, -12.15], [8.28, -15.5]]) kit.box(root, '#dfe5e6', 0.3, 1.25 - G, 0.3, x, G, z)
    // A white footbridge over the river mouth.
    along(66, 47.5, (g) => { const w = 1.5, up = (u: number) => 0.02 + 0.16 * Math.sin(u * Math.PI); for (let i = 0; i < 7; i++) kit.box(g, '#fbfaf6', w / 6 + 0.02, 0.06, 0.45, (i / 6 - 0.5) * w, up(i / 6), 0); for (const s of [-1, 1]) kit.tube(g, '#cfd6d8', [0, 1, 2, 3, 4, 5, 6].map((i): P3 => [(i / 6 - 0.5) * w, up(i / 6) + 0.25, s * 0.23]), 0.015) })
    // Ekeberg, the wooded ridge in the south-east.
    const ridge = kit.hill(root, 13.2, 12.4, 4, 2, { rim: R - 0.05, colors: ['#86b565', '#6f9e5b', '#5c8d52'], seed: 3 }), up = (x: number, z: number) => Math.max(G, ridge(x, z))
    kit.forest(root, 13.2, 12.5, 3.8, 75, { height: up, size: 0.9, seed: 4, skip: (x, z) => Math.hypot(x, z) > R - 0.4 || ridge(x, z) < 0.35 })
    // ---------- the city around ----------
    // The island is wider on the land side only: the centre in the west, Grønland behind the tracks, and Ekeberg up on the ridge.
    beyond(outskirts(kit, root, {
      from: R, to: WIDE, shift: [OFF, -OFF], height: up, turn: GRID, own: (x, z) => (ridge(x, z) > G || (z > -2.5 && x > 5.8) || (z < -10.5 && x > 1.5) ? '#8fc06a' : quay),
      shores: [[...coast, [-17.8, 2.5], [-40, 3.5], [-40, -40], [40, -40], [40, 40], [1.6, 40]]],
      next: { sentrum: [262, 334], gronland: [334, 78], ekeberg: [102, 182] },
      roads: [
        { line: [[-10.4, -15.3], [-11.6, -15.6], [-13.4, -16.2], [-17, -17.8]], width: 0.95 }, { line: [[18.1, -2.95], [19.6, -2.8], [24.5, -4]], width: 0.95 }, { line: [[4.95, 17.9], [4.5, 19.2], [4.3, 21]], width: 0.7 }, { line: [[-17.7, -4.6], [-18.5, -4.3], [-22, -3.4]], width: 0.6 },
        { line: onward, width: 1.05, color: '#aea796' }, ...rails(onward, PAIR).map((line) => ({ line, width: 0.03, color: '#85837c' })),
        { line: [[4.75, -20.6], [5.2, -21.8], [5.6, -24.5]], width: 0.62 },
      ],
      green: [[16.4, 11.6, 3.2], [15, 15, 3]],
      keep: [[-16.2, -13, 1.6], [3.9, -19.2, 1], [13.4, -17.2, 1.4], [18.5, 9.4, 1.9]],
    }))
    { const { cityHall, church, terrace } = landmarks(kit, root); cityHall(-16.2, -12.6, 0.6, G); church(13.4, -17.2, -0.6, G); terrace(18.4, 9.4, -0.6, up(18.4, 9.4)) }
    deckOf([[3.3, 1.3, -17.4], [3.9, 1.05, -18.9], [4.75, G + 0.06, -20.7]], 0.62, PALE.road) // Nylandsbrua comes down on the far side of the tracks

    // Barcode: slim towers with gaps between them, north of the street. x, z, colour, metres, width, depth, turn.
    const code = kit.live(root), towers = ([[2.95, -12.75, '#39465a', 46, 0.68, 1.25, -0.36], [4.05, -12.3, '#f7f6f2', 67, 0.8, 1.35, -0.45], [5.2, -11.8, '#8fb1c0', 64, 0.52, 1.4, -0.45], [6.3, -11.3, '#dfe5e7', 71, 0.58, 1.5, -0.4], [7.15, -10.95, '#a8604a', 51, 0.36, 1.6, -0.37], [7.85, -10.65, '#f7f6f2', 56, 0.46, 1.75, -0.33], [8.85, -10.15, '#50637a', 64, 0.8, 1.9, -0.32], [9.85, -9.6, '#ffffff', 60, 0.55, 2, -0.3], [10.65, -9.15, '#7b5a4c', 73, 0.34, 1.9, -0.28], [11.25, -8.7, '#cfd9dd', 50, 0.38, 1.5, -0.26], [11.95, -8.3, '#3f6f7c', 43, 0.42, 1.5, -0.2]] as const).map(([x, z, c, m, w, d, turn]) => {
      const g = kit.live(code, x, G, z); g.rotation.y = turn; kit.block(g, c, w, m * 0.055, d, 0, 0, { roof: '#8d989f', trim: '#ffffff', bays: w < 0.5 ? 1 : 2, lit: 0.7, floors: Math.round(m / 8) }); return g
    })
    // The other blocks, measured from the map: seven floors is about 1.1.
    const low = (x: number, z: number, c: string, w: number, h: number, d: number, turn = GRID) => kit.block(root, c, w, h, d, x, z, { y: G, turn, roof: '#8d989f', trim: '#ffffff', lit: 0.5, floors: Math.max(1, Math.round(h / 0.34)) })
    /** Flats on three sides of a green yard, open towards +z. */
    const yard = (x: number, z: number, c: string, c2: string, w: number, h: number, d: number, turn: number) => {
      const q = (u: number, v: number): P2 => [x + u * Math.cos(turn) + v * Math.sin(turn), z - u * Math.sin(turn) + v * Math.cos(turn)], t = 0.46
      kit.area(root, green, [q(-w / 2 + t, -d / 2 + t), q(w / 2 - t, -d / 2 + t), q(w / 2 - t, d / 2), q(-w / 2 + t, d / 2)], { y: G, h: 0.03, soft: false })
      low(...q(0, -d / 2 + t / 2), c, w, h, t, turn); low(...q(-w / 2 + t / 2, t / 2), c2, t, h * 0.85, d - t - 0.04, turn); low(...q(w / 2 - t / 2, t / 2), c, t, h * 0.95, d - t - 0.04, turn)
      kit.tree(root, ...q(0, 0.2), 0.7, G)
    }
    const redbrick = '#b9694c', ochre = '#d9a77f', cream = '#f2ede2', slate = '#8c999f', dark = '#5b6670'
    low(-2.35, -12.0, '#e9e4da', 1.5, 1, 0.85, -0.22); low(-0.95, -11.55, redbrick, 0.8, 0.8, 0.7, -0.2) // between the library and the river
    low(-3.2, -14.75, ochre, 0.9, 1.1, 1.1, -0.27); low(-0.8, -14.1, '#dfe5e7', 2.1, 1.45, 0.95, -0.27) // a hotel and offices by the station
    low(3.2, -10.15, '#d8d4c9', 2.2, 1.4, 0.8, -0.43) // the big hotel
    low(1.0, -6.7, dark, 1.35, 1.15, 1.9, -0.41) // next door to Munch
    yard(5.75, -8.65, cream, ochre, 1.9, 1.15, 1.2, -0.45)
    low(5.2, -7.5, redbrick, 0.75, 1.1, 0.7, -0.45); low(6.35, -7.0, '#e9e4da', 0.65, 1, 0.65, -0.32); low(7.7, -5.1, '#b98a72', 0.8, 0.42, 0.5, -0.05)
    low(10.6, -5.36, slate, 0.75, 1.15, 1.1, 0.1); low(9.65, -5.3, '#c4775a', 0.5, 0.75, 0.8, -0.1)
    low(4.86, -5.42, '#c8553d', 0.66, 1.05, 0.62, -0.5); low(5.72, -5.12, '#e8c987', 0.55, 0.7, 0.5, -0.1) // Vannkunsten, “the art of water”: homes among canals
    low(6.35, -2.35, '#c98f6b', 0.66, 0.85, 0.66, -0.44); low(7.6, -2.6, cream, 0.85, 1.05, 0.8, -0.33); low(6.9, -1.1, slate, 0.8, 0.95, 0.75, -0.21)
    yard(9.45, -1.4, redbrick, ochre, 1.55, 1.15, 1.9, -0.15); yard(8.05, 2.3, cream, redbrick, 2, 1.1, 1.7, -0.25)
    yard(0.65, 6.6, '#8f9aa0', cream, 1.9, 1.2, 2, 0.74); yard(2.55, 5, redbrick, '#e9e4da', 1.8, 1.15, 1.6, -0.25)
    low(3.9, 7.9, '#c9a679', 3.1, 0.62, 0.8, 0.72) // the new school
    // Sørenga: the quay in the middle of the fjord is full of homes.
    for (const [x, z, c, w, h, d, t] of [[-2.2, 7.98, redbrick, 0.95, 1, 0.52, 0.73], [-1.07, 8.78, cream, 0.44, 1.15, 1.05, 0.95], [-2.95, 8.95, '#efe9dc', 0.52, 0.9, 1.15, 0.74], [-1.6, 9.75, dark, 1.2, 1, 0.5, 0.67], [-3.95, 9.65, ochre, 0.5, 1.15, 1.5, 0.74], [-4.85, 10.45, cream, 0.5, 1.05, 1.5, 0.74], [-3.0, 11.05, redbrick, 1.1, 0.95, 0.5, 0.67]] as const) low(x, z, c, w, h, d, t)
    low(-13.75, -8.95, '#c9a27c', 0.8, 1.2, 2.7, -0.72) // the harbour warehouse
    low(-10.75, -13.3, '#d9b98a', 0.95, 0.75, 0.6, -0.29); low(-12, -11.6, '#efe3bd', 0.7, 0.7, 1.2, -0.58) // the custom house and the stock exchange
    low(12.95, 2.6, '#b0664c', 1, 0.45, 1.7, -0.2) // the locomotive workshop
    kit.house(root, '#efe3bd', 16.35, 0.2, { w: 0.75, d: 1.2, h: 0.6, y: G, turn: 0.15, chimney: false }); kit.house(root, '#e8d3a0', 15.4, 2.4, { w: 0.65, d: 0.9, h: 0.5, y: G, turn: -0.3 })
    // Little bridges over the canals.
    for (const [x, z, t] of [[5.3, -6.25, 1.2], [6.62, -5.1, -0.1]]) { const g = kit.group(root, x, G, z); g.rotation.y = t; kit.box(g, '#b98f62', 0.95, 0.05, 0.3); for (const s of [-1, 1]) kit.rod(g, '#7a5f45', [-0.45, 0.2, s * 0.14], [0.45, 0.2, s * 0.14], 0.014) }
    // Trees along the big street, and a strip of them on the way to the park.
    for (let i = 0; i < 17; i++) { const k = 0.216 + i * 0.039, v = street.getPointAt(k), d = street.getTangentAt(k), s = 0.61; if (Math.abs(v.x - 1) > 1.3 && Math.abs(v.x + 1.5) > 0.4 && Math.abs(v.x - 3.2) > 0.4 && Math.abs(v.x - 8.8) > 1.7 && Math.abs(v.x - 11.3) > 0.6) kit.tree(root, v.x - d.z * s, v.z + d.x * s, 0.4, G, i % 3 ? '#6fa653' : '#8fb552') }
    for (const [x, z] of [[9.9, 1], [9.35, 3.7], [8.6, 5.6], [7.75, 6.3], [6.2, 0.6], [5.2, 1.6], [4.7, 2.6], [6.1, 4], [7.2, 4.8], [5.3, 12.2], [6.3, 13]]) kit.tree(root, x, z, 0.85, G)
    kit.area(root, green, [[5, 1.6], [6.3, 0.4], [6.9, 3.6], [7.9, 4.6], [7.4, 6], [5.8, 4.9], [4.4, 3.1]], { y: G - 0.03, h: 0.06 })
    kit.area(root, green, [[5, 11.4], [7.5, 10.7], [7.3, 12.4], [5.7, 13.6]], { y: G - 0.03, h: 0.06 })
    kit.area(root, green, [...rim(-6.5, 71, R - 0.02, 30), [6.05, 16.4], [6.85, 14.65], [8.45, 12.95], [8.78, 11.2], [9.1, 10.3], [11, 8.6], [13, 6.5], [15, 3], [16, 0], [16.6, -2.55]], { y: G - 0.03, h: 0.06, soft: false })
    // Grønlikaia in the south: sheds and rough grass, waiting for its turn.
    kit.area(root, '#b7c18f', [[3.1, 13.4], [4.6, 11.8], [5, 13.4], [4.6, 15.2], [3, 16.6]], { y: G - 0.03, h: 0.06 })
    low(3.3, 14.6, '#8f9aa0', 0.8, 0.45, 1.8, -0.55); low(2.3, 16.5, '#c98f6b', 0.7, 0.4, 0.9, -0.55)
    for (const [x, z] of [[4.4, 12.9], [4.5, 14.4], [4, 15.6], [7, 15.6], [7.7, 14.6]]) kit.tree(root, x, z, 0.75, G, '#8fae62')
    // The small park on Sørenga, and trees on the far side of the rails.
    kit.area(root, green, [[-2.6, 12.2], [-1.6, 10.7], [0.6, 9.9], [1.2, 10.7], [-0.6, 11.9]], { y: G - 0.03, h: 0.06 })
    for (const [x, z] of [[-2, 11.8], [-1.1, 11.3], [0.1, 10.6], [0.7, 10.6], [-5.9, 10.5]]) kit.tree(root, x, z, 0.7, G)
    kit.area(root, green, [...rim(-84, -44, R - 0.08, 20), ...rim(-84, -44, R - 1.05, 20).reverse()], { y: G - 0.03, h: 0.06, soft: false })
    for (let i = 0; i < 16; i++) { const a = lerp(-82, -45, (i + 0.4 * dice(i)) / 16) * Math.PI / 180, r = R - 0.55, x = Math.cos(a) * r, z = Math.sin(a) * r; if (Math.hypot(x - 3.2, z + 17.2) > 0.8 && Math.hypot(x - 8.9, z + 15.3) > 0.95) kit.tree(root, x, z, 0.7 + 0.3 * dice(i, 2), G, i % 3 ? '#6fa653' : '#5c9150') }
    for (const [lat, lon] of [[62, 33], [62, 50], [57, 57.5], [71, 86], [27, 58], [57, 78], [84, -6], [53.5, 28], [49.4, 21], [40, 58]]) kit.lamp(root, ...spot(lat, lon), G)
    for (const [lat, lon] of [[67, 36], [65, 39], [59, 140], [58, 150], [53, 141], [50, 148], [47, 158], [60.2, 134], [33, 136], [37, 141], [40, 152], [34, 151], [27, 130], [53, 30], [48, 28]]) kit.tree(root, ...spot(lat, lon), 1, G)
    const gulls = [0, 1].map((i) => kit.gull(root, 0, 0, 0, 1.4 + 0.2 * i)), sail = kit.boat(root, -14, 1.2, { len: 1.3, color: '#ffffff', cabin: '' })
    kit.rod(sail, '#8a9aa3', [0, 0, 0], [0, 1.3, 0], 0.018); kit.cut(sail, '#ffffff', [[0.03, 0.18], [0.48, 0.18], [0.03, 1.25]], 0.012); kit.cut(sail, '#e4573d', [[-0.4, 0.18], [-0.03, 0.18], [-0.03, 1]], 0.012)
    every((t) => {
      sail.rotation.set(0.06 * Math.sin(t), HERE - 0.4, 0)
      gulls.forEach((g, i) => { const a = t * 0.3 + i * 2.6, r = 2.4 + i; g.position.set(Math.cos(a) * r * 1.6, 5.4 + i * 0.4, -6.6 + Math.sin(a) * r * 0.5); g.rotation.y = -a - Math.PI / 2; g.flap(t * 6 + i) })
    })

    // ---------- traffic ----------
    const wagon = (name: vehicles.Rail, len: number, nose: -1 | 0 | 1, to?: vehicles.To) => vehicles.railcar(kit, kit.live(root), name, { len, h: 0.31, w: 0.32, nose, to })
    const tram = [wagon('oslotram', 0.86, -1, ['13 Ljabru', '13 Øraker']), wagon('oslotram', 0.86, 1, ['13 Ljabru', '13 Øraker'])]
    const far = { len: 1, h: 0.31, w: 0.32 }, trains = [{ off: -0.26, cars: ([-1, 0, 1] as const).map((n) => wagon('flytoget', 1, n)) }, { off: 0.26, cars: vehicles.turns(kit, root, every, 3, [vehicles.consist(kit, 'vy', { ...far, to: 'Oslo S' }, 'gothenburg'), vehicles.consist(kit, 'sj3000', far), vehicles.consist(kit, 'dovre', far)]) }]
    const cars = ([[street, '#e4553d', 0.1], [street, '#f7f6f2', 0.6], [south, '#f0b23c', 0], [south, '#36506e', 0.45], [south, '#4bb0a0', 0.75], [west, '#8a5a9e', 0.3]] as const).map(([c, paint, from], i) => { const g = kit.car(root, paint); g.scale.setScalar(0.8); return { g, c, from, back: i % 2 === 1, off: c === street ? 0.29 : 0.17 } })
    const OUT = ballast.getLength()
    every((t) => {
      // The tram glides over the bridge, waits at the far stop, and comes back.
      const k = 0.5 - 0.5 * Math.cos(Math.PI * part((t / 34) % 1, 0.03, 0.47) + Math.PI * part((t / 34) % 1, 0.53, 0.97))
      tram.forEach((g, i) => { drive(g, street, lerp(0.111, 0.928, k) + (i - 0.5) * 0.031, 0) })
      trains.forEach(({ off, cars: set }, n) => { const u = (t / 21 + n * 0.5) % 1, a = n ? 1.07 - 1.1 * ramp(u, 0.1, 0.75) : -0.03 + 1.1 * ramp(u, 0.25, 0.9); set.forEach((g, i) => { const at = a + (n ? 1 - i : i - 1) * 1.12 / OUT; g.visible = at < 0.978 && at > 0.022; drive(g, ballast, at, off) }) })
      cars.forEach(({ g, c, from, back, off }) => { const len = c.getLength(), u = (from + (t * 0.75) / len) % 1; drive(g, c, u, off, G + 0.03, back); g.scale.setScalar(0.8 * Math.max(0.01, Math.min(1, u * 25, (1 - u) * 25))) })
    })

    // ---------- the library ----------
    const [LX, LZ] = [-5.55, -12.72]
    const house = kit.live(root, LX, G, LZ); house.rotation.y = GRID; house.scale.setScalar(0.78); library(kit, house)
    kit.halo(root, '#ffc070', 5, LX - 0.9, G + 1.4, LZ + 1, { strength: 0.3 })
    const covers = ['#e4553d', '#2f7fa6', '#f0b23c', '#5b9a63', '#8a5a9e', '#e88aa0', '#36506e', '#d98d3c']
    const crowd = kit.live(house, -0.5, 0, -0.5); crowd.rotation.y = -0.75 // by the entrance, on the west side
    const books = covers.map((c) => { const g = kit.live(crowd), wings = [-1, 1].map((s) => { const w = kit.live(g); kit.box(w, c, 0.25, 0.025, 0.36, s * 0.13, 0, 0); kit.box(w, '#fffaf0', 0.22, 0.03, 0.32, s * 0.125, 0.02, 0); return w }); return { g, wings } })
    const kids = [['#f0b23c', '#6d4630'], ['#3b7ea1', '#2b2024'], ['#e4553d', '#e0b04a']].map(([coat, hair]) => kit.person(crowd, 0, 0, 0, { coat, hair, size: 1 }))
    const keeper = kit.person(crowd, 0, 0, 0, { coat: '#36506e', hair: '#c9c4c0', size: 1.25 })
    const nook = kit.live(root, -8.05, G, -12.75); nook.rotation.y = HERE // the Future Library, which makes room for the readers
    crowd.scale.setScalar(1.15)
    act('deichman', house, {
      seconds: 10,
      cues: [[0.3, () => { sound.hiss({ from: 700, to: 2400, dur: 0.6, vol: 0.12 }); sound.tune('67 72 76 79 84', { bpm: 420, voice: 'glass' }) }], ...[1, 1.6, 2.2, 2.8, 3.4, 4, 4.6].map((s): [number, () => void] => [s, () => sound.hiss({ from: 1500, to: 900, dur: 0.18, vol: 0.06 })]), [5.4, () => sound.hiss({ from: 5200, to: 4600, dur: 0.7, vol: 0.13 })], ...books.map((_, i): [number, () => void] => [6.2 + i * 0.12, () => sound.note(55 + i, { voice: 'wood', dur: 0.1 })]), [8.2, () => sound.tune('79 76', { bpm: 260, voice: 'glass' })]],
      play(t) {
        crowd.visible = t > 0 && t < 9.95; nook.visible = !crowd.visible
        const out = 1 - ramp(t, 9.3, 9.9)
        books.forEach(({ g, wings }, i) => {
          const born = part(t, 0.3 + i * 0.16, 1.5 + i * 0.16), a = t * 1.5 + i * 0.78, line = ramp(t, 5.5 + i * 0.12, 6.2 + i * 0.12), flap = 1 - line
          const x = lerp(lerp(0.2, -0.4 + Math.cos(a) * (1.5 + 0.25 * Math.sin(i * 2)), born), -0.85 + i * 0.25, line), y = lerp(lerp(0.4, 1.55 + 0.45 * Math.sin(a * 1.3 + i), born), 0.2, line), z = lerp(lerp(1, 2.5 + Math.sin(a) * 0.75, born), 2.25, line)
          // The last book in the row leaves with the smallest reader.
          const steal = i === 7 ? ramp(t, 8, 8.5) : 0
          g.position.set(lerp(x, lerp(0.8, 1.65, ramp(t, 8.5, 9.4)), steal), lerp(y, 0.42, steal), lerp(z, 3.35, steal))
          g.rotation.set(-Math.PI / 2 * line * (1 - steal) - 0.5 * steal, -a * flap, 0)
          wings.forEach((w, k) => (w.rotation.z = (k ? 1 : -1) * (0.35 + 0.65 * Math.sin(t * 13 + i)) * flap + (k ? 1 : -1) * 1.45 * line * (1 - steal)))
          g.scale.setScalar(Math.max(0.01, Math.min(1, born * 3) * (steal ? out : 1 - ramp(t, 9.2, 9.7))))
        })
        kids.forEach((f, i) => {
          const run = part(t, 0.5, 1.2) * (1 - part(t, 5.4, 5.8)), a = t * 1.5 + i * 2.1 - 0.4
          f.g.visible = t > 0.3
          f.g.position.set(lerp([-0.6, 0.05, 0.7][i], -0.4 + Math.cos(a) * 1.25, run), 0.28 * Math.abs(Math.sin(t * 5 + i)) * run, lerp(3.35, 2.55 + Math.sin(a) * 0.55, run))
          f.g.rotation.y = run > 0.5 ? -a : t > 8.4 && i === 2 ? Math.PI / 2 : 0
          if (i === 2 && t > 8.4) f.g.position.x = lerp(0.7, 1.5, ramp(t, 8.5, 9.4))
          f.walk(t * 13, i === 2 && t > 8.5 ? 0.9 : run * 0.8); cheer(f, run)
          if (i === 2 && t > 7.8) f.armL.rotation.x = f.armR.rotation.x = -1.3
          f.g.scale.setScalar(Math.max(0.01, pop(part(t, 0.3 + i * 0.1, 0.7 + i * 0.1)) * out))
        })
        keeper.g.visible = t > 4.4; keeper.g.position.set(-1.3, 0, lerp(1.3, 2.7, ramp(t, 4.4, 5.2))); keeper.g.rotation.y = 0.9 * ramp(t, 5.1, 5.4); keeper.walk(t * 11, 0.7 * hold(t, 4.4, 4.5, 5.1, 5.2))
        // Finger to the lips.
        const hush = hold(t, 5.2, 5.4, 7.4, 7.7); keeper.armR.rotation.set(-2.5 * hush, 0, -0.55 * hush); keeper.head.rotation.x = 0.25 * hold(t, 7.6, 7.8, 8.1, 8.3)
        keeper.g.scale.setScalar(1.25 * Math.max(0.01, out))
      },
      focus: 0.2, look: [-2, 0.8, 1.2],
    })

    // ---------- the Future Library ----------
    kit.box(nook, '#b98f62', 1.25, 0.16, 0.34, 0, 0, -0.35); kit.box(nook, '#5a4334', 1.15, 0.02, 0.26, 0, 0.155, -0.35)
    const sprouts = [0, 1, 2, 3, 4].map((i) => { const s = kit.live(nook, -0.48 + i * 0.24, 0.16, -0.35); kit.spruce(s, 0, 0, 1); return s })
    kit.box(nook, '#c9a679', 0.5, 0.1, 0.2, -0.38, 0.1, 0.12); for (const s of [-0.18, 0.18]) kit.box(nook, '#7a5f45', 0.04, 0.1, 0.16, -0.38 + s, 0, 0.12)
    const chest = kit.live(nook, 0.18, 0, 0.12); kit.box(chest, '#b98f62', 0.32, 0.2, 0.24); for (const y of [0.05, 0.1, 0.15]) kit.box(chest, '#8d6a45', 0.33, 0.012, 0.25, 0, y, 0)
    const lidL = kit.live(chest, 0, 0.2, -0.12); kit.box(lidL, '#d3ab7c', 0.34, 0.04, 0.26, 0, 0, 0.12)
    const reader = kit.person(nook, -0.38, 0.05, 0.14, { coat: '#d8573c', hair: '#6d4630', size: 1.1 }), beard = kit.live(reader.head, 0, 0.03, 0.055)
    kit.cone(beard, '#f4f2ee', 0.075, 0.3, 0, -0.29, 0).rotation.x = 0; beard.children[0].rotation.x = Math.PI; beard.children[0].position.y = 0.02
    const white = kit.live(reader.head); kit.ball(white, '#f4f2ee', 0.094, 0, 0.092, -0.02, 0.079)
    const poet = kit.person(nook, 1.6, 0, 0.5, { coat: '#5a4f7c', hair: '#d9d4cf', size: 1.2 }), brim = kit.disk(poet.head, '#2f2a3c', 0.15, 0.02, 0, 0.13, 0); brim.rotation.x = -0.08; kit.disk(poet.head, '#2f2a3c', 0.085, 0.09, 0, 0.14, 0)
    const scroll = kit.live(nook); kit.box(scroll, '#fffaf0', 0.17, 0.05, 0.22); kit.box(scroll, '#c8372d', 0.18, 0.055, 0.03)
    const tome = kit.live(nook), pages = [-1, 1].map((s) => { const w = kit.live(tome); kit.box(w, '#2f6b4a', 0.3, 0.03, 0.4, s * 0.155, 0, 0); kit.box(w, '#fffaf0', 0.27, 0.05, 0.36, s * 0.145, 0.02, 0); for (let i = 0; i < 5; i++) kit.box(w, '#6b5a50', i === 4 ? 0.12 : 0.2, 0.052, 0.018, s * 0.145, 0.021, -0.12 + i * 0.06); return w })
    const years = [2014, 2034, 2054, 2074, 2094, 2114].map((y) => { const s = kit.sign(nook, String(y), 0.34, 0, 0, 0, { bg: '#24304a', ink: '#ffe9b8' }); s.position.set(0.1, 1.75, -0.25); const g = kit.live(nook); g.add(s); return g })
    secret('future', nook, {
      seconds: 11, solo: true, // the reader sits where the library lets its books out
      cues: [[1.7, () => sound.tune('72 76', { bpm: 280, voice: 'wood' })], [2.2, () => sound.note(43, { voice: 'wood', vol: 0.25 })], ...[2.7, 3, 3.3].map((s): [number, () => void] => [s, () => sound.note(50, { voice: 'wood', dur: 0.1, vol: 0.15 })]), ...[0, 1, 2, 3, 4].map((i): [number, () => void] => [3.9 + i * 0.7, () => sound.tune(`${60 + i * 3} ${64 + i * 3}`, { bpm: 380, voice: 'glass' })]), [7.4, () => { sparks.burst(at(nook, 0, 0.8, -0.2), { n: 40, colors: ['#2f6b4a', '#fffaf0', '#ffd76a'], up: 2.4 }); sound.tune('72 76 79 84:3', { bpm: 320, voice: 'brass', vol: 0.09 }) }], [9, () => sound.tune('67 72:2', { bpm: 200, voice: 'glass' })]],
      play(t) {
        const come = ramp(t, 0.1, 1.5), leave = ramp(t, 2.3, 3.4), grow = ramp(t, 3.7, 6.9) * (t < 7.4 ? 1 : 0), old = ramp(t, 4, 6.8) * (1 - ramp(t, 10.3, 10.8)), fin = ramp(t, 10.2, 10.8)
        poet.g.visible = t > 0.1 && t < 3.4
        if (t < 2) go(poet, [-1.9, 0, 0.75], [0.2, 0, 0.5], come, t); else go(poet, [0.2, 0, 0.5], [-1.9, 0, 0.75], leave, t)
        if (t > 1.5 && t < 2.3) poet.g.rotation.y = Math.PI
        poet.armL.rotation.x = -1.4 * hold(t, 0.1, 0.2, 1.7, 2)
        scroll.visible = t > 0.1 && t < 2.15; scroll.position.set(lerp(-1.7, 0.18, come), lerp(0.42, 0.18, ramp(t, 1.7, 2.1)), lerp(0.75, 0.14, come))
        lidL.rotation.x = -1.7 * hold(t, 1.1, 1.4, 2, 2.2) - 1.7 * hold(t, 7.3, 7.5, 9.9, 10.4) - 0.12 * Math.abs(Math.sin((t - 2.6) * 10)) * hold(t, 2.6, 2.7, 3.4, 3.5)
        const nosy = hold(t, 2.4, 2.6, 3.4, 3.7)
        reader.g.position.set(lerp(-0.38, -0.12, nosy), 0.05 + 0.25 * hop(t, 7.4, 7.9), 0.14); reader.g.rotation.y = 1.4 * nosy + 0.7 * hold(t, 7.6, 7.9, 9.9, 10.3)
        reader.legL.rotation.x = reader.legR.rotation.x = -1.45 * (1 - nosy)
        reader.armL.rotation.x = reader.armR.rotation.x = -1.2 * nosy - 1.15 * hold(t, 7.6, 7.9, 9.9, 10.3)
        reader.head.rotation.set(0.35 * hold(t, 7.9, 8.1, 8.9, 9.1) - 0.4 * hold(t, 9.1, 9.3, 10, 10.3), 0.3 * Math.sin(t * 3) * hold(t, 4, 4.4, 6.4, 6.8), 0)
        beard.visible = white.visible = old > 0.02; beard.scale.set(Math.max(0.01, Math.min(1, old * 2)), Math.max(0.01, old * 1.15), Math.max(0.01, Math.min(1, old * 2))); white.scale.setScalar(old > 0.3 ? 1 : 0.5)
        sprouts.forEach((s, i) => { const k = 0.17 + grow * (0.95 + 0.3 * dice(i, 4)); s.scale.setScalar(k); s.rotation.z = 0.04 * Math.sin(t * 9 + i) * hold(t, 3.8, 4, 6.8, 7) })
        const n = t < 3.8 ? 0 : Math.min(5, 1 + Math.floor((t - 3.8) / 0.7))
        years.forEach((s, i) => { s.visible = t > 0.4 && t < 10.7 && i === n; s.position.y = 0.12 * hop(t, 3.8 + (i - 1) * 0.7, 4.2 + (i - 1) * 0.7) })
        tome.visible = t > 7.4 && t < 10.8
        const pop1 = pop(part(t, 7.4, 7.9)) * (1 - fin); tome.scale.setScalar(Math.max(0.01, pop1 * 1.15)); tome.position.set(0.2, 0.55 + 0.4 * hop(t, 7.4, 8), 0.16); tome.rotation.x = 0.85
        pages.forEach((w, i) => (w.rotation.z = (i ? 1 : -1) * 0.18))
      },
      focus: 0.18, look: [0, 1.5, 0.1], photo: 8.6,
    })

    // ---------- the opera ----------
    // Measured from the map, in its own directions: -x is west-north-west, where the marble runs down into the
    // water; +z is south-south-west, towards the beach; the workshops are at the +x end.
    const [ox, oz] = spot(73.4, 27), opera = kit.live(root, ox, 0, oz), marble = '#fdfdfb', cool = '#f0f3f3'
    opera.rotation.y = GRID; opera.scale.setScalar(1.36)
    const sheet = (c: Paint, outline: P2[], top: (x: number) => number, bottom = -0.4) => { const m = kit.area(opera, c, outline, { h: 1, soft: false }), p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) > 0.5 ? top(p.getX(i)) : bottom); m.geometry.computeVertexNormals(); return m }
    const slope = (x: number) => 0.3 * (x + 2.75) - 0.1, steep = (x: number) => slope(-1.5) + (x + 1.5) * 0.545
    sheet(marble, [[-2.95, -1.12], [-2.95, 1.3], [-1.5, 1.33], [-1.5, -1.28]], slope) // straight into the water
    sheet(marble, [[-1.5, 1], [-1.5, 1.33], [3.05, 1.4], [3.05, 1.05]], () => 0.225)
    sheet(cool, [[-1.5, 0.5], [-1.5, 1.02], [1.75, 1.08], [1.55, 0.5]], slope) // the long way up
    sheet(cool, [[-1.5, -1.28], [-1.5, 0.55], [-1.2, 0.55], [-1.2, -0.1], [0.35, -0.95], [0.35, -1.75], [-0.25, -1.68]], steep) // the steep way up
    sheet(marble, [[0.2, -1.75], [0.2, 0.7], [1.45, 1.08], [2.31, 1.1], [2.1, 0.5], [1.75, -0.6], [1.25, -1.9]], () => 1.25)
    // The foyer: tall glass towards the west and the south, under a white lip.
    const foyer = kit.glow('#ffcb80', '#9cc3d0', 0.9)
    sheet(foyer, [[-1.21, 0.5], [-1.21, -0.12], [0.3, -0.92], [1.3, 0.62]], () => 1.3, 0.2)
    sheet(marble, [[-1.36, 0.62], [-1.4, -0.2], [0.3, -1.08], [1.6, 0.76]], (x) => 1.42 - 0.03 * (x + 1.4), 1.3)
    for (let i = 0; i < 6; i++) kit.rod(opera, '#f4f7f6', [-1.215, 0.35, 0.5 - i * 0.12], [-1.215, 1.31, 0.5 - i * 0.12], 0.014)
    for (let i = 0; i < 12; i++) { const x = -1.1 + i * 0.2; kit.rod(opera, '#f4f7f6', [x, slope(x), 0.51 + i * 0.01], [x, 1.31, 0.52 + i * 0.01], 0.014) }
    // Workshops and rehearsal rooms.
    const metal = '#cbd4d7'
    sheet(metal, [[1.2, -1.93], [1.6, -0.75], [2.76, -0.75], [2.67, -1.85]], () => 0.95, 0); sheet('#d8dfe1', [[1.7, -0.75], [2, 1.09], [3.02, 1.13], [2.82, -0.75]], () => 1.12, 0)
    for (const y of [0.42, 0.78]) { kit.box(opera, kit.window, 0.85, 0.14, 0.05, 2.5, y, 1.1); const w = kit.box(opera, kit.window, 0.05, 0.14, 1.5, 2.93, y, 0.2); w.rotation.y = 0.1; kit.box(opera, kit.windowOff, 1.2, 0.14, 0.05, 1.98, y, -1.88).rotation.y = -0.05 }
    kit.box(opera, '#dbe2e4', 0.55, 0.3, 0.6, 0.86, 1.2, -1.08)
    // Tower and stage are drawn in their own, larger measure.
    const fly = kit.live(opera, 0.18, 1.25, 0.05); fly.scale.setScalar(0.64)
    // The stage tower, which can open.
    const TZ = 0, TY = 0.1
    for (const [w, h, d, x, y, z] of [[0.08, 1.25, 1.1, -0.96, TY, TZ], [0.08, 1.25, 1.1, 0.96, TY, TZ], [2, 1.25, 0.08, 0, TY, TZ - 0.52], [2.06, 0.08, 1.16, 0, TY + 1.25, TZ]] as const) kit.box(fly, '#dbe2e4', w, h, d, x + 0.2, y, z)
    kit.box(fly, '#3a3046', 1.84, 1.2, 0.03, 0.2, TY, TZ - 0.46)
    kit.box(fly, '#e9eeee', 2.1, 0.2, 1.2, 0.2, -0.1, TZ)
    const door = kit.live(fly, 0.2, TY, TZ + 0.52); kit.box(door, '#dbe2e4', 1.96, 1.25, 0.07); for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) kit.ball(door, (i + j) % 2 ? '#eef2f2' : '#c4ced2', 0.045, -0.84 + i * 0.21, 0.12 + j * 0.2, 0.035, 0.045, 0.012)
    const shows = [0, 1, 2].map(() => { const s = kit.live(fly, 0.2, TY, TZ); kit.box(s, '#8d99a0', 1.8, 0.06, 0.9, 0, -0.06, 0); return s })
    // A moonlit lake with dancers, a castle, and whoever else lives sixteen metres down.
    kit.box(shows[0], '#3f6f9a', 1.7, 1, 0.03, 0, 0, -0.38); kit.disk(shows[0], '#fff3c4', 0.2, 0.02, 0.45, 0.68, -0.35).rotation.x = Math.PI / 2
    const swans = [-0.42, 0.42].map((x) => { const f = kit.person(shows[0], x, 0, 0.1, { coat: '#ffffff', trousers: '#f6d9cf', hair: '#2b2024', size: 1.35 }); kit.disk(f.g, '#ffffff', 0.2, 0.025, 0, 0.2, 0, 0.17); return f })
    kit.box(shows[1], '#c8553d', 1.7, 1, 0.03, 0, 0, -0.38); kit.box(shows[1], '#e9dcb8', 1, 0.45, 0.3, 0, 0, -0.1); for (const x of [-0.5, 0.5]) { kit.disk(shows[1], '#e9dcb8', 0.16, 0.65, x, 0, -0.05); kit.cone(shows[1], '#36506e', 0.21, 0.32, x, 0.65, -0.05) } kit.box(shows[1], '#4a3428', 0.2, 0.28, 0.02, 0, 0, 0.06)
    const tenor = kit.person(shows[1], 0, 0, 0.3, { coat: '#8a2f4a', hair: '#2b2024', size: 1.35 })
    kit.box(shows[2], '#1f6f8c', 1.7, 1, 0.03, 0, 0, -0.38); for (const x of [-0.7, -0.55, 0.62, 0.74]) kit.tube(shows[2], '#4f9a5a', [[x, 0, -0.2], [x + 0.06, 0.25, -0.2], [x - 0.04, 0.5, -0.2]], 0.03)
    const fish = (p: T.Object3D, x: number, y: number, z: number, s: number) => { const g = kit.live(p, x, y, z); g.scale.setScalar(s); kit.ball(g, '#b9a06a', 0.36, 0, 0, 0, 0.17, 0.13); kit.ball(g, '#efe6cc', 0.3, 0.02, -0.05, 0, 0.12, 0.115); kit.rod(g, '#efe6cc', [0.27, -0.13, 0], [0.26, -0.22, 0], 0.012); for (const e of [-1, 1]) { kit.ball(g, '#ffffff', 0.045, 0.24, 0.05, e * 0.085); kit.ball(g, '#1d1a24', 0.024, 0.262, 0.05, e * 0.12) } for (const u of [-0.08, 0.1]) kit.cone(g, '#8f7a4c', 0.07, 0.14, u, 0.13, 0, 4); const tail = kit.live(g, -0.33, 0, 0); const f = kit.cone(tail, '#8f7a4c', 0.15, 0.22, -0.2, 0, 0, 4); f.rotation.z = -Math.PI / 2; f.scale.z = 0.25; return { g, tail } }
    const cod = fish(shows[2], 0, 0.45, 0.1, 1.45)
    const bubbles = () => sparks.burst(at(shows[2], 0.4, 0.6, 0.3), { n: 8, colors: ['#d8f1f7', '#ffffff'], up: 1, speed: 0.4, gravity: -0.4, size: 0.05 })
    act('stage', opera, {
      seconds: 10.5,
      cues: [[0.2, () => sound.glide(90, 160, { dur: 0.8, type: 'sawtooth', vol: 0.05 })], [1.2, () => sound.tune('76:3 69 71 72 74 76:3 72 76:3 72 76:2', { bpm: 330, voice: 'organ', vol: 0.12 })], [4, () => sound.glide(80, 140, { dur: 0.6, type: 'sawtooth', vol: 0.05 })], [4.6, () => sound.tune('67:.5 72 76 79:3', { bpm: 230, voice: 'brass', vol: 0.12 })], [6.6, () => sound.glide(80, 140, { dur: 0.6, type: 'sawtooth', vol: 0.05 })], [7.3, () => { bubbles(); sound.glide(300, 120, { dur: 0.4, vol: 0.12 }) }], [8.2, () => { bubbles(); sound.glide(260, 110, { dur: 0.4, vol: 0.12 }) }], [9, () => sound.tune('55 54 53 52:2', { bpm: 260, voice: 'brass', vol: 0.07 })]],
      play(t) {
        door.position.y = TY + 1.2 * hold(t, 0.2, 1, 9.4, 10.2); door.scale.y = 1 - 0.85 * hold(t, 0.2, 1, 9.4, 10.2)
        const slots: [number, number][] = [[0.6, 3.9], [4, 6.5], [6.6, 9.6]]
        shows.forEach((s, i) => { const [a, b] = slots[i], k = pop(part(t, a, a + 0.8)) * (1 - ramp(t, b - 0.35, b)); s.visible = t > a && t < b; s.position.y = TY - 1.25 * (1 - k) })
        swans.forEach((f, i) => { const a = t * 5; f.g.rotation.y = (i ? 1 : -1) * a; f.g.position.y = 0.06 * Math.abs(Math.sin(a)); f.armL.rotation.z = -2.7; f.armR.rotation.z = 2.7; f.legR.rotation.z = 0.7 })
        const sing = hold(t, 4.6, 4.9, 6, 6.3); cheer(tenor, 0.7 * sing); tenor.head.rotation.x = -0.4 * sing
        cod.g.rotation.y = -0.45 + 0.75 * Math.sin((t - 7) * 2.2); cod.g.position.y = 0.47 + 0.05 * Math.sin(t * 4); cod.tail.rotation.y = 0.6 * Math.sin(t * 11)
      },
      focus: 0.2, look: [0.3, 1.9, 0.4],
    })
    // Strolling on the roof.
    ;[[-2.1, 0.9], [-1.8, -0.7], [-0.9, 0.8], [0.1, 0.8], [1, 0.85], [-0.8, -0.9], [-0.1, -1.3], [-1.75, 0.3], [1.5, -1.2]].forEach(([x, z], i) => { extra(opera, x, z > 0.6 || x < -1.5 ? slope(x) : Math.min(1.25, steep(x)), z, { coat: ['#d8573c', '#3b7ea1', '#e9b23b', '#5b9a63', '#8a5a9e'][i % 5], turn: i * 1.9, size: 0.9 }) })

    // ---------- Barcode, scanned ----------
    const till = kit.live(root, 7.3, 0, -9.6); till.rotation.y = HERE
    const laser = kit.live(root); kit.box(laser, new T.MeshBasicMaterial({ color: '#ff2a3a', transparent: true, opacity: 0.55, depthWrite: false }), 0.05, 4.7, 2.6, 0, G, 0); kit.box(laser, kit.lit('#ff5a5f'), 0.07, 0.05, 2.7, 0, 4.98, 0)
    const receipt = kit.live(till, 0, 0, 0.4); kit.box(receipt, '#fffdf6', 3, 2.3, 0.04)
    for (const [text, h, y] of [['1 x CITY', 0.36, 1.92], ['GAPS: 12 M', 0.3, 1.5], ['VIEW INCLUDED', 0.27, 1.14]] as const) kit.sign(receipt, text, h, 0, y, 0.03, { bg: '#fffdf6', ink: '#1d1a24', font: '700 84px Courier New, monospace' })
    for (let i = 0, x = -1.05; x < 1.05; i++) { const w = 0.03 + 0.09 * dice(i, 6); kit.box(receipt, '#1d1a24', w, 0.66, 0.02, x + w / 2, 0.2, 0.025); x += w + 0.035 + 0.05 * dice(i, 9) }
    const beepAt = towers.map((_, i) => 1 + i * 0.36)
    act('barcode', code, {
      seconds: 10,
      cues: [[0.3, () => sound.glide(300, 420, { dur: 0.5, vol: 0.05 })], ...beepAt.map((s, i): [number, () => void] => [s, () => sound.note(i % 3 === 2 ? 91 : 86, { voice: 'glass', dur: 0.12, vol: 0.13 })]), [5.4, () => sound.hiss({ from: 1800, to: 2600, dur: 1.1, vol: 0.09 })], [6.7, () => { sound.tune('84 91:2', { bpm: 380, voice: 'bell', vol: 0.12 }); sparks.burst(at(till, 0, 6.4, 0.6), { n: 26, colors: ['#ffd76a', '#ffffff'], up: 1.6 }) }]],
      play(t) {
        // Every gap counts: the light goes through between the towers.
        const k = part(t, 0.7, 5), a = towers[0].position, b = towers[10].position
        laser.visible = t > 0.4 && t < 5.2; laser.position.set(lerp(a.x - 0.8, b.x + 0.7, k), 0, lerp(a.z - 0.3, b.z + 0.3, k)); laser.rotation.y = -0.35
        towers.forEach((g, i) => { g.scale.y = 1 + 0.16 * hop(t, beepAt[i], beepAt[i] + 0.4) })
        const up = ramp(t, 5.3, 6.6), off = ramp(t, 9, 9.8); receipt.visible = up > 0 && off < 1
        receipt.position.y = 4.4; receipt.scale.set(1.5 * Math.max(0.01, 1 - off), Math.max(0.01, 1.5 * up * (1 - off)), 1); receipt.rotation.z = 0.03 * Math.sin(t * 5) * up
      },
      focus: 0.42, look: [7.3, 3.6, -10.4], photo: 7.4,
    })

    // ---------- SALT ----------
    // Fish racks from the far north, now with music in them, on the quay at Langkaia.
    const salt = kit.live(root, -16.3, G, -1); salt.rotation.y = -0.35; salt.scale.setScalar(1.1); const wood = '#a98560'
    kit.box(salt, '#b99b75', 3, 0.06, 1.9)
    const racks = [-1.2, -0.6, 0, 0.6, 1.2]
    for (const x of racks) { for (const s of [-1, 1]) kit.rod(salt, wood, [x, 0, s * 0.95], [x, 1.95, -s * 0.12], 0.035); kit.rod(salt, wood, [x, 0.95, -0.47], [x, 0.95, 0.47], 0.025) }
    for (const s of [-1, 1]) for (const [y, z] of [[0.45, 0.72], [0.95, 0.46], [1.4, 0.21]]) kit.rod(salt, wood, [-1.45, y, s * z], [1.45, y, s * z], 0.025)
    kit.rod(salt, wood, [-1.45, 1.74, 0], [1.45, 1.74, 0], 0.035)
    kit.box(salt, '#4a3a34', 0.95, 0.16, 0.7, 0, 0.06, -0.1) // the stage
    const hung = Array.from({ length: 12 }, (_, i) => { const g = kit.live(salt, -1.3 + (i % 6) * 0.52, i < 6 ? 1.4 : 0.95, i < 6 ? 0.21 : 0.47); for (const s of [-1, 1]) kit.ball(g, i % 3 ? '#d8c39a' : '#c9ae80', 0.05, s * 0.045, -0.2, 0, 0.17, 0.025); kit.cone(g, '#c9ae80', 0.06, 0.09, 0, -0.06, 0, 4).scale.z = 0.4; return g })
    // The sauna next door, with a window on the fjord.
    { const g = kit.group(root, -15.2, G, -3.95); g.rotation.y = 0.5; kit.cut(g, '#6b5340', [[-0.62, 0], [0.62, 0], [0, 1.15]], 1.1); kit.cut(g, kit.glow('#ffb35c', '#9cc3d0', 1), [[-0.42, 0.1], [0.42, 0.1], [0, 0.88]], 0.03, 0, 0, 0.56); kit.rod(g, '#3d3a42', [0.15, 0.6, -0.3], [0.15, 1.35, -0.3], 0.05) }
    const party = [['#e4553d', '#6d4630'], ['#2f7fa6', '#e0b04a'], ['#f0b23c', '#2b2024'], ['#8a5a9e', '#a8562e'], ['#5b9a63', '#d9d4cf']].map(([coat, hair], i) => kit.person(salt, -1 + i * 0.5, 0.06, 0, { coat, hair, size: 1.2 }))
    const singer = fish(salt, 0, 0.62, -0.1, 1.05), rays = ['#ff5aa0', '#5ad1ff', '#ffd24a'].map((c, i) => { const g = kit.live(salt, -0.9 + i * 0.9, 1.72, 0); kit.mesh(g, new T.ConeGeometry(0.42, 1.65, 20, 1, true).translate(0, -0.82, 0), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.38, depthWrite: false, side: T.DoubleSide })); return g })
    act('salt', salt, {
      seconds: 10,
      cues: [[0.2, () => sound.hiss({ from: 600, to: 1500, dur: 0.8, vol: 0.08 })], ...Array.from({ length: 14 }, (_, i): [number, () => void] => [1.8 + i * 0.5, () => { sound.note(i % 2 ? 48 : 36, { voice: 'wood', dur: 0.1, vol: 0.2 }) }]), [1.8, () => sound.tune('60 63 67 63 65 63 60:2 60 63 67 70 67 65 63:2', { bpm: 240, voice: 'organ', vol: 0.08 })], [5.6, () => sound.tune('72 70 67 70 72 75 72:2 67 70 72 67 63 60:3', { bpm: 240, voice: 'organ', vol: 0.08 })]],
      play(t) {
        const on = hold(t, 1.4, 1.9, 8.7, 9.4), beat = Math.abs(Math.sin(t * TAU))
        hung.forEach((g, i) => { g.rotation.z = (0.7 * Math.sin(t * TAU + i * 1.1)) * on; g.rotation.y = 0.8 * Math.sin(t * TAU / 2 + i) * on })
        singer.g.visible = on > 0.01; singer.g.scale.setScalar(1.05 * Math.max(0.01, on)); singer.g.position.y = 0.6 + 0.12 * beat * on; singer.g.rotation.set(0, -0.9 + 0.7 * Math.sin(t * 2), 0.5 + 0.2 * Math.sin(t * TAU)); singer.tail.rotation.y = 0.6 * Math.sin(t * 9)
        rays.forEach((g, i) => { g.visible = on > 0.05; g.rotation.set(0.35 * Math.sin(t * 2.6 + i * 2), 0, 0.4 * Math.sin(t * 2.1 + i)) })
        party.forEach((f, i) => { const come = ramp(t, 0.2 + i * 0.15, 1.5 + i * 0.15), go = ramp(t, 9, 9.9); f.g.visible = t > 0.05 && go < 1; f.g.scale.setScalar(1.2 * Math.max(0.01, Math.min(1, come * 4) * (1 - go))); f.g.position.set(-0.95 + i * 0.48, 0.06 + 0.16 * beat * on, lerp(1.35, 0.72 + 0.12 * (i % 2), come)); f.g.rotation.y = Math.PI + 0.5 * Math.sin(t * 3 + i) * on; if (come < 1) f.walk(t * 11, 0.6); else f.walk(0, 0); cheer(f, on * (0.75 + 0.2 * Math.sin(t * TAU + i))) })
      },
      focus: 0.2, look: [0, 1, 0.3], photo: 5.2,
    })

    // ---------- She Lies ----------
    const bay = kit.group(root, spot(60, -5)[0], 0, spot(60, -5)[1]), berg = (bay.rotation.y = HERE, bay.scale.setScalar(1.2), kit.live(bay)), pane = (o: number) => new T.MeshStandardMaterial({ color: '#c9ecf5', roughness: 0.08, transparent: true, opacity: o, side: T.DoubleSide, depthWrite: false }), ice = pane(0.62)
    kit.disk(berg, '#eef4f5', 1.05, 0.1, 0, 0, 0, 0.95, 6)
    const shard = (x: number, z: number, w: number, h: number, tilt: number, turn: number, lean = 0.25) => { const g = kit.group(berg, x, 0.08, z); g.rotation.set(lean, turn, tilt, 'YXZ'); kit.cut(g, ice, [[-w / 2, 0], [w / 2, 0], [w * 0.62, h * 0.7], [w * 0.1, h], [-w * 0.4, h * 0.55]], 0.05); const pts: P3[] = [[-w / 2, 0, 0], [w / 2, 0, 0], [w * 0.62, h * 0.7, 0], [w * 0.1, h, 0], [-w * 0.4, h * 0.55, 0]]; pts.forEach((p, i) => kit.rod(g, '#ffffff', p, pts[(i + 1) % 5], 0.022)); kit.rod(g, '#dfe8ea', pts[0], pts[2], 0.013); kit.rod(g, '#dfe8ea', pts[4], pts[1], 0.013) }
    shard(0, 0, 1.1, 1.75, -0.35, 0.3); shard(-0.35, 0.3, 0.9, 1.15, 0.5, -0.5); shard(0.45, -0.1, 0.85, 1.3, -0.7, 1.4); shard(0.1, -0.4, 1.2, 1, 0.3, 2.3); shard(0.3, 0.45, 0.8, 0.75, -0.9, 0.1, -0.2)
    const raft = kit.live(bay, 2.1, 0.02, 0.3); kit.box(raft, '#b98f62', 1.05, 0.09, 0.85); for (const z of [-0.28, 0, 0.28]) kit.box(raft, '#9c7448', 1.06, 0.095, 0.02, 0, 0, z)
    const painter = kit.person(raft, 0.28, 0.09, 0.1, { coat: '#4a5a3c', hair: '#c8803c', size: 1.3, turn: -1.75 }); kit.ball(painter.head, '#c8803c', 0.075, 0, 0.0, 0.03, 0.07, 0.06); kit.disk(painter.head, '#2f3a52', 0.12, 0.05, 0.02, 0.15, -0.01)
    const easel = kit.live(raft, -0.18, 0.09, 0.12); for (const z of [-0.18, 0.18]) kit.rod(easel, '#7a5a42', [0.05, 0, z], [-0.03, 0.75, z * 0.4], 0.017); kit.rod(easel, '#7a5a42', [-0.28, 0, 0], [-0.03, 0.75, 0], 0.017)
    const canvas = kit.live(easel, 0.06, 0.56, 0); canvas.rotation.y = 0.65
    kit.box(canvas, '#fffdf6', 0.62, 0.5, 0.03, 0, -0.25, 0); const strokes = [0, 1, 2, 3].map((i) => { const g = kit.live(canvas, 0, 0, 0.022); kit.cut(g, '#5fa3bd', [[-0.28, -0.22], [0.28, -0.22], [0.28, -0.14], [-0.28, -0.14]], 0.012); const f = i % 2 ? -1 : 1, k = i > 1 ? 0.6 : 1; kit.cut(g, '#7fc4d8', f > 0 ? [[-0.2, -0.14], [0.16, -0.14], [0.1 * k, 0.2]] : [[0.2, -0.14], [-0.16, -0.14], [-0.12 * k, 0.2]], 0.014); kit.cut(g, '#a9dbe6', f > 0 ? [[0.02, -0.14], [0.25, -0.14], [0.22, 0.08 * k]] : [[-0.02, -0.14], [-0.25, -0.14], [-0.2, 0.1 * k]], 0.016); return g })
    act('shelies', raft, {
      seconds: 10,
      cues: [...[0.6, 0.9, 1.2, 3, 3.3, 5.3, 5.6].map((s): [number, () => void] => [s, () => sound.hiss({ from: 1800, to: 2600, dur: 0.14, vol: 0.08 })]), ...[1.6, 3.7, 6].map((s): [number, () => void] => [s, () => { sound.glide(240, 420, { dur: 0.8, vol: 0.06 }); sound.tune('88 95', { bpm: 300, voice: 'glass', vol: 0.05 }) }]), [2.5, () => sound.tune('60 59', { bpm: 240, voice: 'wood' })], [4.6, () => sound.tune('60 59 58', { bpm: 240, voice: 'wood' })], [7.2, () => sound.tune('60 64 67 72 67 72 76 79', { bpm: 420, voice: 'glass' })]],
      play(t) {
        const turns = ramp(t, 1.6, 2.5) + ramp(t, 3.7, 4.6), wild = ramp(t, 6, 9.6)
        berg.rotation.y = 1.6 * turns + (TAU * 2 - 3.2) * wild; berg.position.y = 0.05 * Math.sin(t * 3) * hold(t, 0.2, 0.6, 9, 9.8)
        const pic = t < 2.7 ? 0 : t < 4.9 ? 1 : 2
        strokes.forEach((g, i) => (g.visible = i === pic && (t > 0.4 || t === 0)))
        const work = hold(t, 0.4, 0.6, 1.4, 1.6) + hold(t, 2.8, 3, 3.5, 3.7) + hold(t, 5.1, 5.3, 5.8, 6)
        painter.armR.rotation.set(-1.5 * work + 0.35 * work * Math.sin(t * 22), 0, 0)
        // He looks up, looks back, and scratches his head.
        const puzzled = hold(t, 2.2, 2.4, 2.7, 2.8) + hold(t, 4.3, 4.5, 4.9, 5)
        painter.armL.rotation.z = -2.6 * puzzled - 2.5 * hold(t, 7, 7.3, 9.2, 9.6); painter.armR.rotation.z = 2.5 * hold(t, 7, 7.3, 9.2, 9.6); painter.head.rotation.z = 0.3 * puzzled
        painter.g.position.y = 0.09 + 0.12 * Math.abs(Math.sin(t * 6)) * hold(t, 7, 7.2, 9.2, 9.5)
        // If you cannot stop the ice, spin the picture.
        canvas.rotation.z = -TAU * 3 * ramp(t, 6.8, 9.6)
      },
      idle(t) { berg.rotation.y = 0.35 * Math.sin(t * 0.35); raft.rotation.z = 0.02 * Math.sin(t * 1.3) },
      focus: 0.18, look: [-0.95, 1, 0], photo: 5.4,
    })

    // ---------- the city beach ----------
    // It faces west: +z is towards the afternoon sun.
    const strand = kit.group(root, spot(65, 24.5)[0], 0, spot(65, 24.5)[1]); strand.rotation.y = -1.38; strand.scale.setScalar(1.1)
    kit.cut(strand, '#f0dfb2', [[-1.9, -0.05], [0.4, 0.36], [0.4, -0.05]], 3.4).rotation.y = Math.PI / 2
    kit.box(strand, '#d8573c', 0.42, 0.015, 0.7, -1.35, 0.24, 0.3).rotation.x = 0.17; kit.box(strand, '#ffffff', 0.12, 0.018, 0.7, -1.35, 0.24, 0.3).rotation.x = 0.17
    const shore = kit.live(strand, -0.1, 0.17, 0.7)
    const dippers = [['#e4553d', '#f0c09a'], ['#2f7fa6', '#8a5a3c'], ['#f0b23c', '#f3cbaa']].map(([hat, skin], i) => {
      const f = kit.person(shore, 0, 0, 0, { coat: ['#5b9a63', '#e88aa0', '#36506e'][i], trousers: skin, skin, hat, size: 1.25 }), blue = kit.live(f.head); kit.ball(blue, '#8fc4e6', 0.089, 0, 0.064, 0); for (const s of [-1, 1]) kit.ball(blue, '#241d2b', 0.012, s * 0.032, 0.07, 0.083); return { f, blue }
    })
    const visitor = kit.person(shore, 0, 0, 0, { coat: '#d9c25a', trousers: '#5b6b7a', hair: '#2b2024', size: 1.25 })
    const cube = kit.live(shore), frost = kit.glass('#bfe9f8', 0.6); kit.box(cube, frost, 0.44, 0.78, 0.44); kit.box(cube, '#f6fbfd', 0.46, 0.06, 0.46, 0, 0.76, 0)
    secret('icebath', shore, {
      seconds: 11,
      cues: [[0.2, () => sound.tune('60 64 67', { bpm: 280, voice: 'brass', vol: 0.07 })], ...[1.3, 1.6, 1.9].map((s, i): [number, () => void] => [s, () => { sound.hiss({ from: 1400, to: 500, dur: 0.4, vol: 0.15 }); sparks.burst(at(shore, -0.8 + i * 0.8, 0, 1.3), { n: 14, colors: ['#cdeef6', '#ffffff'] }) }]), [3, () => sound.glide(900, 1300, { dur: 0.6, vol: 0.05 })], [5.4, () => sound.glide(700, 1500, { dur: 0.15, vol: 0.09 })], [5.6, () => { sound.tune('96 91 98 103', { bpm: 500, voice: 'glass' }); sparks.burst(at(shore, 1.2, 0.5, 0.5), { n: 26, colors: ['#ffffff', '#bfe9f8'] }) }], [6.6, () => sound.tune('67 72 76:2', { bpm: 260, voice: 'brass', vol: 0.08 })], ...[7.6, 8, 8.4, 8.8].map((s, i): [number, () => void] => [s, () => sound.note(48 + (i % 2) * 5, { voice: 'wood', dur: 0.12, vol: 0.15 })])],
      play(t) {
        const back = ramp(t, 9.8, 10.8)
        dippers.forEach(({ f, blue }, i) => {
          const x = -0.8 + i * 0.8, s = i * 0.3, into = ramp(t, 0.4 + s, 2 + s), out = ramp(t, 6.2, 7), haul = ramp(t, 7.5, 9.4)
          const inPos: P3 = [x, -0.5, 1.45], up: P3 = [1.2 + [-0.35, 0, 0.35][i], 0.03, 0.55 + (i === 1 ? 0.3 : -0.1)], home: P3 = [x * 0.75, 0, 0.1 * (i % 2)], off: P3 = [up[0] - 2.6, 0.05, up[2] - 0.5]
          if (t < 6.2) go(f, home, inPos, into, t); else if (t < 7.4) go(f, inPos, up, out, t); else if (t < 9.8) go(f, up, off, haul, t); else go(f, off, home, back, t)
          if (into > 0.99 && t < 6.2) { f.g.position.y += 0.03 * Math.sin(t * 5 + i); f.g.rotation.y = lerp(0, i === 2 ? 1.2 : 0.5, hold(t, 4.8, 5, 6, 6.2)) }
          if (t >= 10.8) f.g.rotation.y = 0
          blue.visible = t > 3 + i * 0.4 && t < 8.6
          const shiver = hold(t, 2.8, 3.2, 5.8, 6.2); f.head.rotation.z = 0.12 * shiver * Math.sin(t * 34 + i)
          cheer(f, hold(t, 0.4 + s, 0.8 + s, 1.6 + s, 2 + s) * 0.9 + 0.95 * hold(t, 7.2, 7.5, 9.4, 9.7))
        })
        // One toe is enough for the visitor.
        const stiff = t > 5.5 && t < 9.7, haul = ramp(t, 7.5, 9.4), lift = 0.68 * ramp(t, 7.1, 7.5)
        visitor.g.visible = t > 3 && t < 9.7
        go(visitor, [1.9, 0.06, -0.5], [1.2, -0.02, 0.55], ramp(t, 3, 4.6), stiff ? 0 : t)
        if (t > 4.6) visitor.g.rotation.y = 0
        visitor.legR.rotation.x = -0.9 * hold(t, 4.8, 5.3, 9.6, 9.7); cheer(visitor, hold(t, 5.35, 5.5, 9.6, 9.7) * 0.8)
        if (stiff) visitor.g.position.set(1.2 - 2.6 * haul, lift - 0.02, 0.55 - 0.5 * haul)
        cube.visible = stiff; cube.position.copy(visitor.g.position); cube.scale.setScalar(Math.max(0.01, pop(part(t, 5.5, 5.8)))); cube.rotation.z = visitor.g.rotation.z = 0.07 * Math.sin(t * 9) * hold(t, 7.5, 7.7, 9.2, 9.4)
      },
      idle(t) { dippers.forEach(({ f }, i) => { f.g.position.y = 0.05 * Math.abs(Math.sin(t * 3 + i)); f.armL.rotation.z = -0.9 - 0.3 * Math.sin(t * 7 + i); f.armR.rotation.z = 0.9 + 0.3 * Math.sin(t * 7 + i) }) },
      focus: 0.2, look: [0.1, 0.6, 0.7], photo: 8,
    })

    // ---------- the Munch museum ----------
    const [mx, mz] = spot(56.8, 52.5), munch = kit.live(root, mx, G, mz), box = (w: number, d: number, x = 0, z = 0): P2[] => [[x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2]]
    munch.rotation.y = -0.45; munch.scale.setScalar(1.12) // the slim end looks down the fjord, the broad side at the opera
    kit.box(munch, '#f3f3ef', 2, 0.5, 2.6, 0, 0, -0.25); kit.box(munch, kit.window, 1.7, 0.28, 0.05, 0, 0.1, 1.04)
    // Upright for two thirds, then it bows west towards the city.
    const lean = (y: number) => (y < 2.7 ? 0 : -(y - 2.7) * 0.42)
    for (let i = 0; i < 20; i++) { const y = 0.5 + i * 0.19, a = lean(y), b = lean(y + 0.19), shade = ['#cfd8db', '#bac6cb', '#dde4e6'][Math.floor(dice(i, 2) * 3)]; loft(kit, munch, shade, box(1.15, 2.3, a, -0.225), y, box(1.15, 2.3, b, -0.225), y + 0.19, true); if (i % 2) for (let k = 0; k < 4; k++) if (dice(i, k) > 0.35) kit.box(munch, dice(k, i) > 0.4 ? kit.window : kit.windowOff, 0.17, 0.09, 0.03, a - 0.4 + k * 0.265, y + 0.05, 0.925) }
    kit.box(munch, '#eef2f3', 1.2, 0.06, 2.35, lean(4.3), 4.3, -0.225)
    for (let i = 0; i < 9; i++) for (const x of [-0.585, 0.585]) kit.rod(munch, '#eaf0f1', [x, 0.5, -1.3 + i * 0.27], [x, 2.7, -1.3 + i * 0.27], 0.012)
    kit.box(munch, '#4a565e', 0.2, 0.98, 0.04, 0.35, 1.62, 0.925); kit.box(munch, '#2b3238', 0.13, 0.92, 0.05, 0.35, 1.65, 0.93)
    const shutter = kit.live(munch, 0.35, 1.62, 0.96); kit.box(shutter, '#cfd8db', 0.24, 1, 0.03)
    const barge = kit.live(munch, 0, -G, 0), sunny = kit.live(munch), tackle = kit.live(munch)
    kit.box(barge, '#33485a', 1.7, 0.2, 0.75, 0, -0.03, 0); kit.box(barge, '#c8553d', 1.72, 0.05, 0.77, 0, 0.14, 0); kit.box(barge, '#f4f1ea', 0.34, 0.34, 0.45, -0.62, 0.18, 0); kit.rod(barge, '#f0b23c', [-0.3, 0.18, 0], [-0.3, 1.2, 0], 0.045)
    // The Sun: rays over the sea.
    kit.box(sunny, '#d9a53c', 1.34, 0.86, 0.06, 0, -0.43, 0); kit.box(sunny, '#3f7fae', 1.24, 0.76, 0.08, 0, -0.38, 0); kit.box(sunny, '#2f5f7a', 1.24, 0.2, 0.09, 0, -0.38, 0)
    for (const f of [-1, 1]) { for (let i = 0; i < 13; i++) { const a = (i / 12) * Math.PI, r = 0.26 + 0.1 * (i % 2); kit.rod(sunny, ['#fff1a8', '#ff9a4a', '#ffd24a'][i % 3], [Math.cos(a) * 0.1, -0.12 + Math.sin(a) * 0.1, f * 0.045], [Math.cos(a) * r * 1.5, -0.12 + Math.sin(a) * r * 1.25, f * 0.045], 0.018) } kit.ball(sunny, kit.lit('#fff6c4'), 0.12, 0, -0.1, f * 0.03, 0.12, 0.03) }
    kit.rod(tackle, '#5b6b7a', [0, 0.02, 0], [0, 2, 0], 0.012); for (const s of [-1, 1]) kit.rod(tackle, '#5b6b7a', [s * 0.45, -0.42, 0], [0, 0.02, 0], 0.012)
    const beams = kit.live(munch, 0.35, 2.15, 0.95); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, b = kit.cone(beams, kit.lit(i % 2 ? '#ffe27a' : '#ffb74a'), 0.09, 1.5, Math.cos(a) * 0.3, Math.sin(a) * 0.3, 0.05, 6); b.rotation.z = a - Math.PI / 2; b.scale.z = 0.3 } kit.ball(beams, kit.lit('#fff3b0'), 0.32, 0, 0, 0.03, 0.32, 0.08)
    const guard = kit.person(munch, -0.7, 0, 1.55, { coat: '#36506e', hair: '#e0b04a', size: 1.3 }), shades = kit.live(guard.head); kit.box(shades, '#16131d', 0.16, 0.045, 0.03, 0, 0.055, 0.075)
    act('sun', munch, {
      seconds: 11,
      cues: [[0.2, () => sound.glide(70, 90, { dur: 1.6, type: 'sawtooth', vol: 0.06 })], [2.1, () => sound.note(45, { voice: 'wood', vol: 0.2 })], [2.3, () => sound.glide(200, 420, { dur: 2, vol: 0.05 })], [5, () => sound.tune('60 59 60 59', { bpm: 300, voice: 'wood' })], [6.3, () => sound.hiss({ from: 900, to: 300, dur: 0.6, vol: 0.12 })], [7, () => sound.note(40, { voice: 'wood', vol: 0.3 })], [7.5, () => { sound.tune('60 64 67 72 76 79 84:4', { bpm: 460, voice: 'brass', vol: 0.1 }); sparks.burst(at(munch, 0.35, 2.2, 1.2), { n: 50, colors: ['#ffe27a', '#ffb74a', '#ffffff'], speed: 2.6, up: 2 }) }], [8.2, () => sound.tune('79 84', { bpm: 300, voice: 'wood' })]],
      play(t) {
        const up = ramp(t, 2.3, 4), over = ramp(t, 4, 5.2), into = ramp(t, 5.7, 6.9)
        barge.visible = t > 0 && t < 10.3; barge.position.set(lerp(-1.9, 1.75, ramp(t, 0, 1.2)) - 3.2 * ramp(t, 8.7, 10.2), -G + 0.03, lerp(7.8, 3, ramp(t, 0.3, 2)) + 3.6 * ramp(t, 7.6, 9.6)) // around The Mother
        sunny.visible = t > 0 && into < 0.98
        sunny.position.set(barge.position.x * (1 - up) + 0.35 * up, lerp(0.42, 2.58, up), lerp(lerp(3, 1.75, over), 0.3, into)); if (t < 2.3) { sunny.position.x = barge.position.x; sunny.position.z = barge.position.z }
        const twist = ramp(t, 4.7, 5.5); sunny.rotation.set(0, (Math.PI / 2) * twist, 0.05 * Math.sin(t * 4) * hold(t, 2.3, 2.6, 5.2, 5.6))
        tackle.visible = t > 2.1 && t < 5.8; tackle.position.copy(sunny.position); tackle.rotation.copy(sunny.rotation)
        shutter.position.y = 1.62 + 1.02 * hold(t, 3.6, 4.4, 6.9, 7.2)
        const shine = hold(t, 7.4, 7.9, 9.7, 10.5); beams.visible = shine > 0.01; beams.scale.setScalar(Math.max(0.01, shine * (1 + 0.06 * Math.sin(t * 9)))); beams.rotation.z = t * 0.5
        guard.g.visible = t > 0.3 && t < 10.8; guard.g.rotation.y = t < 7.4 ? 0.3 : lerp(0.3, 0.75, ramp(t, 8.6, 9)); guard.armL.rotation.z = -2.4 * hold(t, 0.6, 1, 6.6, 7) - 0.3 * Math.sin(t * 7) * hold(t, 0.6, 1, 6.6, 7); guard.armR.rotation.x = -2.6 * hold(t, 7.9, 8.1, 8.4, 8.7)
        shades.visible = t > 8.15
      },
      focus: 0.3, look: [0.3, 1.6, 1.2],
    })

    // ---------- The Mother ----------
    const [px, pz] = spot(47.8, 40), mum = kit.live(root, px, G, pz), bronze = '#7a5f48', bronze2 = '#8c6d52'
    mum.scale.setScalar(1.25); mum.rotation.y = -0.6 // her back to the museum, her face to the fjord
    { const c = Math.cos(-0.6), n = Math.sin(-0.6), pier = ([[-1.4, -0.4], [-1.4, 1.15], [0.95, 1.15], [0.95, -1], [0.7, -1.9], [-0.2, -1.9], [-0.4, -0.9]] as P2[]).map(([x, z]): P2 => [px + x * c + z * n, pz - x * n + z * c]); land(pier) }
    kit.disk(mum, '#cfcabd', 0.72, 0.03)
    for (const s of [-1, 1]) {
      kit.ball(mum, bronze, 0.15, s * 0.3, 0.14, 0.42, 0.14, 0.16); kit.rod(mum, bronze2, [s * 0.29, 0.17, 0.42], [s * 0.18, 0.34, -0.28], 0.145); kit.rod(mum, bronze, [s * 0.3, 0.1, 0.34], [s * 0.2, 0.1, -0.5], 0.09); kit.ball(mum, bronze, 0.09, s * 0.19, 0.09, -0.56, 0.07, 0.14)
      kit.ball(mum, bronze2, 0.13, s * 0.27, 1.16, -0.04, 0.12, 0.12); kit.rod(mum, bronze2, [s * 0.29, 1.15, -0.02], [s * 0.41, 0.82, 0.24], 0.078); kit.ball(mum, bronze, 0.085, s * 0.41, 0.82, 0.24); kit.rod(mum, bronze, [s * 0.41, 0.82, 0.24], [s * 0.13, 0.74, 0.55], 0.062); kit.ball(mum, bronze2, 0.08, s * 0.1, 0.735, 0.58, 0.045, 0.1)
    }
    kit.ball(mum, bronze, 0.33, 0, 0.42, -0.28, 0.23, 0.25); kit.ball(mum, bronze2, 0.245, 0, 0.72, -0.17, 0.32, 0.19); kit.ball(mum, bronze, 0.28, 0, 1.02, -0.07, 0.24, 0.185); kit.rod(mum, bronze, [0, 1.15, -0.05], [0, 1.4, 0.06], 0.085)
    kit.ball(mum, bronze2, 0.15, 0, 1.47, 0.1, 0.175, 0.16); kit.ball(mum, bronze, 0.155, 0, 1.53, 0.04, 0.14, 0.15); kit.ball(mum, bronze, 0.075, 0, 1.52, -0.14)
    const rainy = kit.live(mum), cloud = kit.cloud(rainy, 0, 0, 0, 1.05, '#8a98a6'), rain = kit.live(rainy)
    for (let i = 0; i < 46; i++) kit.rod(rain, '#7fb6d4', [(dice(i) - 0.5) * 1.7, -2.2 * dice(i, 2), (dice(i, 3) - 0.5) * 1.3], [(dice(i) - 0.5) * 1.7 - 0.03, -2.2 * dice(i, 2) - 0.16, (dice(i, 3) - 0.5) * 1.3], 0.011)
    const wet: [string, string, P3, P3][] = [['#e9b23b', '#2b2024', [-1.1, 0, 0.8], [-0.15, 0.03, 0.42]], ['#3b7ea1', '#e0b04a', [-1.1, 0, 0.35], [0.13, 0.03, 0.4]], ['#5a5470', '#a8562e', [-1.2, 0, 0.6], [0, 0.03, 0.72]]]
    const small = wet.map(([coat, hair, from, to], i) => ({ f: kit.person(mum, 0, 0, 0, { coat, hair, size: 0.88 + (i === 2 ? 0.05 : 0) }), from, to }))
    const drawing = kit.live(small[2].f.g, 0, 0.36, 0.13); kit.box(drawing, '#fffaf0', 0.36, 0.44, 0.015); kit.ball(drawing, '#7a5f48', 0.045, 0, 0.35, 0.01, 0.05, 0.01); kit.ball(drawing, '#7a5f48', 0.075, 0, 0.23, 0.01, 0.09, 0.01); kit.ball(drawing, '#7a5f48', 0.12, 0, 0.11, 0.01, 0.05, 0.01); kit.tube(drawing, '#e4553d', [[-0.14, 0.2, 0.015], [-0.1, 0.38, 0.015], [0, 0.42, 0.015], [0.1, 0.38, 0.015], [0.14, 0.2, 0.015]], 0.01)
    act('mother', mum, {
      seconds: 10,
      cues: [[0.4, () => sound.note(33, { voice: 'organ', dur: 1.2, vol: 0.14 })], [1.3, () => sound.hiss({ from: 3200, to: 2200, dur: 4.6, vol: 0.09 })], ...[1.6, 2, 2.4, 2.8].map((s): [number, () => void] => [s, () => sound.hiss({ from: 900, to: 400, dur: 0.12, vol: 0.1 })]), [3.6, () => sound.tune('60:2 64 67:2 64 65:2 62 60:3', { bpm: 170, voice: 'organ', vol: 0.1 })], [6.6, () => { sound.tune('72 76 79 84:2', { bpm: 280, voice: 'glass' }); sparks.burst(at(mum, 0, 1.7, 0.3), { n: 20, colors: ['#ffe27a', '#ffffff'], up: 1.2, gravity: 1 }) }]],
      play(t) {
        const here = ramp(t, 0, 1.2), gone = ramp(t, 5.8, 7.2)
        rainy.visible = t > 0 && t < 7.2; rainy.position.set(lerp(-3.4, 0.05, here) + 3.2 * gone, 2.55 + 0.05 * Math.sin(t * 3), 0.2)
        cloud.scale.setScalar(1.05 * (0.4 + 0.6 * here) * (1 - 0.6 * gone)); rain.visible = t > 1.2 && t < 6; rain.position.y = -((t * 2.4) % 0.5)
        small.forEach(({ f, from, to }, i) => {
          const s = 1.3 + i * 0.45, back = ramp(t, 8.6, 9.8)
          f.g.visible = t > 0.6 + i * 0.15 && t < 9.8
          if (t < 6.4) go(f, from, to, ramp(t, s, s + 1.1), t * 1.2); else go(f, to, from, back, t)
          if (t < s) f.g.rotation.y = 1.2
          if (t > s + 1.1 && back === 0) f.g.rotation.y = 0
          const cover = hold(t, 1.2, 1.4, s + 1, s + 1.3); cheer(f, cover * 0.95 + (i < 2 ? 0.95 * hold(t, 7, 7.3, 8.2, 8.5) : 0))
          f.head.rotation.x = -0.4 * hold(t, 3.4, 3.8, 5.6, 6)
          f.g.scale.setScalar(0.9 * pop(part(t, 0.6 + i * 0.15, 0.95 + i * 0.15)) || 0.01)
        })
        // The boy with the red hair has been drawing all the while.
        const show = hold(t, 6.9, 7.3, 8.4, 8.7), busy = hold(t, 4, 4.2, 6.5, 6.8)
        drawing.visible = t > 3.6; drawing.scale.setScalar(Math.max(0.01, 0.75 * busy + 1.35 * show)); drawing.position.y = 0.2 + 0.4 * show; drawing.rotation.x = -0.7 * busy; small[2].f.armL.rotation.x = small[2].f.armR.rotation.x = -1.1 * busy - 2.7 * show + 0.2 * busy * Math.sin(t * 18)
      },
      focus: 0.22, look: [0, 1.75, 0.2], photo: 4.8,
    })

    // ---------- the first Oslo ----------
    const [kx, kz] = spot(35, 123), old = kit.live(root, kx, G + 0.02, kz), stone = '#b9b0a2', brick = '#b0664c'
    old.rotation.y = -0.07 // towers in the west, altar in the east
    kit.area(old, '#cfc6b2', [[-1.35, -0.75], [1.35, -0.75], [1.35, 0.75], [-1.35, 0.75]], { h: 0.02, soft: false })
    const course = (x: number, z: number, w: number, d: number, i: number) => { const n = Math.max(1, Math.round(Math.max(w, d) / 0.22)); for (let k = 0; k < n; k++) { const u = (k + 0.5) / n - 0.5, h = 0.1 + 0.2 * dice(k, i); kit.box(old, k % 3 ? stone : '#a39a8c', w > d ? w / n : w, h, w > d ? d : d / n, x + (w > d ? u * w : 0), 0, z + (w > d ? 0 : u * d)) } }
    course(0, -0.55, 2.3, 0.14, 1); course(0, 0.55, 2.3, 0.14, 2); course(1.1, 0, 0.14, 1, 3); course(-1.1, 0, 0.14, 1, 4)
    for (const x of [-0.45, 0.1, 0.6]) for (const z of [-0.22, 0.22]) kit.disk(old, stone, 0.075, 0.1 + 0.16 * dice(x, z), x, 0, z, 0.07, 8)
    const kirk = kit.live(old); kit.box(kirk, brick, 1.7, 0.8, 0.9, 0.3, 0, 0); { const r = kit.cut(kirk, '#5f6f72', [[-0.52, 0], [0.52, 0], [0, 0.5]], 1.75, 0.3, 0.8, 0); r.rotation.y = Math.PI / 2 } for (let i = 0; i < 5; i++) for (const z of [-0.46, 0.46]) kit.box(kirk, kit.window, 0.12, 0.42, 0.02, -0.35 + i * 0.32, 0.2, z)
    for (const z of [-0.36, 0.36]) { kit.box(kirk, brick, 0.5, 1.5, 0.5, -0.85, 0, z); kit.box(kirk, '#e6d9c0', 0.54, 0.06, 0.54, -0.85, 1.05, z); kit.box(kirk, kit.window, 0.12, 0.22, 0.52, -0.85, 1.15, z); kit.cone(kirk, '#5f6f72', 0.38, 0.75, -0.85, 1.5, z, 4).rotation.y = Math.PI / 4 }
    const king = kit.person(old, 0, 0, 0, { coat: '#9c2338', hair: '#8a5a34', size: 1.35 }), priest = kit.person(old, 0, 0, 0, { coat: '#3a3f4a', trousers: '#3a3f4a', hair: '#b9b0a2', size: 1.25 })
    const crown = kit.disk(king.head, '#f0b93c', 0.08, 0.07, 0, 0.14, 0, 0.1, 8); crown.userData.live = false; kit.cone(king.g, '#9c2338', 0.17, 0.3)
    const deed = kit.live(old, 0.15, 0, 1.15); kit.box(deed, '#7a5a42', 0.75, 0.24, 0.42); kit.box(deed, '#fff6dc', 0.62, 0.025, 0.34, 0, 0.24, 0); for (const z of [-0.09, -0.02, 0.05]) kit.box(deed, '#5a4a4a', 0.32, 0.028, 0.02, -0.1, 0.24, z)
    const wax = kit.live(deed, 0.2, 0.26, 0.04), stamp = kit.live(old); kit.disk(wax, '#c8372d', 0.11, 0.03); kit.disk(stamp, '#d9a53c', 0.17, 0.08); kit.disk(stamp, '#d9a53c', 0.05, 0.3, 0, 0.08, 0); kit.ball(stamp, '#d9a53c', 0.08, 0, 0.42, 0)
    const walker = kit.person(old, 0, 0, 0, { coat: '#4bb0a0', hair: '#6d4630', size: 1.15 })
    act('oldtown', old, {
      seconds: 11,
      cues: [[0.2, () => sound.hiss({ from: 300, to: 700, dur: 1.4, vol: 0.14 })], [1.6, () => sound.tune('55:2 62:2 55:2 62:2', { bpm: 150, vol: 0.13 })], [4.6, () => { sound.note(36, { voice: 'wood', vol: 0.4 }); sparks.burst(at(old, 0.35, 0.3, 1.2), { n: 22, colors: ['#c8372d', '#f0b93c'], up: 1.3 }) }], [5.1, () => sound.tune('60 64 67 72:3', { bpm: 240, voice: 'brass', vol: 0.1 })], [7.2, () => sound.glide(300, 90, { dur: 1.3, vol: 0.09 })], [9.2, () => sound.tune('72 74 71', { bpm: 260, voice: 'wood' })]],
      play(t) {
        const k = hold(t, 0.2, 1.7, 7, 8.5); kirk.visible = k > 0.01; kirk.scale.y = Math.max(0.01, k)
        const seal = ramp(t, 4.2, 4.6), end = 1 - ramp(t, 7.2, 8)
        king.g.visible = priest.g.visible = t > 1.6 && t < 8; deed.visible = t > 1.4 && t < 8.6; wax.visible = t > 4.6
        king.g.position.set(lerp(-1.6, -0.22, ramp(t, 1.7, 3.2)), 0.35 * hop(t, 3.6, 4.6), 1.2); king.g.rotation.y = t < 3.2 ? Math.PI / 2 : 0.7; king.walk(t * 9, 0.6 * hold(t, 1.7, 1.8, 3.1, 3.2)); priest.g.position.set(lerp(1.9, 0.78, ramp(t, 1.9, 3.2)), 0, 1.2); priest.g.rotation.y = t < 3.2 ? -Math.PI / 2 : -0.7; priest.walk(t * 9, 0.6 * hold(t, 1.9, 2, 3.1, 3.2))
        king.armR.rotation.x = -2.9 * hold(t, 3.2, 3.7, 4.3, 4.6) - 1.1 * hold(t, 4.3, 4.6, 5.1, 5.4); cheer(priest, 0.9 * hold(t, 4.9, 5.2, 6.4, 6.8))
        for (const f of [king, priest]) f.g.scale.setScalar(1.3 * Math.max(0.01, end))
        stamp.visible = t > 3.2 && t < 7.9; stamp.position.set(0.35, lerp(1.0, 0.28, seal) + 0.55 * ramp(t, 5, 5.4), 1.2); stamp.scale.setScalar(Math.max(0.01, pop(part(t, 3.2, 3.6)) * end))
        // Eternity over. Somebody strolls through the nave with a phone.
        walker.g.visible = t > 8.3; go(walker, [-0.9, 0.02, 0], [1.8, 0.02, 0.95], part(t, 8.3, 10.9), t); walker.head.rotation.y = -0.9 * hold(t, 9.1, 9.4, 10, 10.3)
      },
      focus: 0.21, look: [0, 0.75, 0.6],
    })

    // ---------- the queen's book ----------
    const [tx, tz] = [11.65, -0.15]
    for (const [lat, lon] of [[59, 134.5], [41, 121.5]]) { const [x, z] = spot(lat, lon); for (let i = 0; i < 4; i++) kit.rod(root, '#6f9e5b', [x + 0.06 * i, G, z + 0.05 * (i % 2)], [x + 0.07 * i + 0.02, G + 0.3 + 0.1 * dice(i, x), z], 0.012) }
    const tale = kit.live(root, tx, G + 0.03, tz); tale.rotation.y = HERE + 0.1
    kit.box(tale, stone, 0.62, 0.16, 0.36); const tomeQ = kit.live(tale, 0.05, 0.17, 0.05); for (const s of [-1, 1]) { const w = kit.group(tomeQ); w.rotation.z = s * 0.14; kit.box(w, '#8a2f3f', 0.17, 0.02, 0.24, s * 0.085, 0, 0); kit.box(w, kit.glow('#ffe2a0', '#fff6dc', 0.8), 0.155, 0.03, 0.21, s * 0.08, 0.01, 0) }
    kit.halo(tale, '#ffd98a', 1, 0.05, 0.3, 0.05, { strength: 0.35 })
    const pale = kit.glow('#cfe0ff', '#e6ecf5', 0.55), gold = kit.glow('#ffb53c', '#e8a63c', 0.95), scaly = kit.glow('#4fe08a', '#4f9a6a', 0.8), silver = kit.glow('#bcd8ff', '#c9d6e6', 0.9)
    const queen = kit.person(tale, 0, 0.12, -0.02, { coat: '#dfe8f7', skin: '#f3e3da', hair: '#e2c987', size: 1.4, turn: 1.1 }); kit.cone(queen.g, pale, 0.19, 0.34); kit.disk(queen.head, gold, 0.05, 0.075, 0, 0.15, 0, 0.07, 8)
    const pond = kit.live(tale, 1.75, 0.06, -0.02)
    const lion = kit.live(pond), beast = kit.live(pond), ivan = kit.live(pond)
    kit.ball(lion, gold, 0.24, 0, 0.27, 0, 0.12, 0.11); kit.ball(lion, kit.glow('#ff8a2c', '#c8803c', 0.9), 0.19, 0.24, 0.4, 0, 0.19, 0.16); kit.ball(lion, gold, 0.115, 0.34, 0.41, 0); kit.ball(lion, '#3b2420', 0.028, 0.45, 0.42, 0); for (const s of [-1, 1]) { kit.ball(lion, '#1d1a24', 0.02, 0.42, 0.47, s * 0.05); for (const x of [-0.15, 0.15]) kit.rod(lion, gold, [x, 0.22, s * 0.07], [x, 0, s * 0.07], 0.035) } kit.tube(lion, gold, [[-0.22, 0.3, 0], [-0.36, 0.38, 0], [-0.36, 0.55, 0]], 0.02); kit.ball(lion, '#c8803c', 0.045, -0.36, 0.57, 0)
    kit.tube(beast, scaly, [[0.55, 0.02, 0], [0.38, 0.22, 0], [0.2, 0.05, 0], [0, 0.3, 0], [-0.1, 0.62, 0], [-0.28, 0.72, 0]], 0.075); kit.ball(beast, scaly, 0.14, -0.33, 0.72, 0, 0.1, 0.1); kit.cone(beast, '#ff7a3c', 0.05, 0.14, -0.46, 0.7, 0, 6).rotation.z = Math.PI / 2; for (const s of [-1, 1]) { kit.ball(beast, '#fff3a0', 0.028, -0.38, 0.78, s * 0.07); kit.cut(beast, scaly, [[0, 0], [0.42, 0.34], [0.36, 0.08], [0.2, 0.05]], 0.02, 0, 0.32, s * 0.1).rotation.y = s * 0.5 }
    const knight = kit.person(ivan, 0, 0, 0, { coat: '#b9c6d6', trousers: '#8696aa', size: 1.25, turn: Math.PI / 2 }); kit.ball(knight.head, silver, 0.095, 0, 0.09, -0.012, 0.085); kit.cone(knight.head, '#e4553d', 0.03, 0.14, 0, 0.17, -0.02, 6); const sword = kit.live(knight.armR, 0.03, -0.15, 0); kit.rod(sword, silver, [0, 0, 0], [0, 0.02, 0.4], 0.017); kit.rod(sword, gold, [-0.05, 0, 0.06], [0.05, 0, 0.06], 0.015)
    kit.halo(pond, '#9fd0ff', 3, 0, 0.5, 0, { strength: 0.35 })
    pond.visible = false
    const splash = (x: number, n = 16) => sparks.burst(at(pond, x, 0.1, 0), { n, colors: ['#cfe9ff', '#ffffff', '#8fd0ff'], up: 1.5 })
    secret('queen', tale, {
      seconds: 11.5, when: 'night', otherwise: 'A very old book, left open on a stone. Its owner only reads after dark.',
      cues: [[0.2, () => sound.tune('57:2 64 62 60 62 64:3', { bpm: 170, voice: 'glass', vol: 0.09 })], [2, () => { splash(0.5); sound.glide(400, 90, { dur: 0.7, type: 'sawtooth', vol: 0.07 }) }], [2.2, () => { splash(-0.3); sound.glide(180, 80, { dur: 0.6, type: 'sawtooth', vol: 0.09 }) }], [4, () => sound.tune('69 72 76:2', { bpm: 280, voice: 'brass', vol: 0.09 })], ...[4.9, 5.4, 5.9].map((s): [number, () => void] => [s, () => { sound.note(88, { voice: 'glass', dur: 0.3 }); sparks.burst(at(pond, 0.2, 0.5, 0.1), { n: 7, colors: ['#ffffff', '#ffe27a'], life: 0.5 }) }]), [6.4, () => { splash(0.6, 34); sound.hiss({ from: 900, to: 250, dur: 0.7, vol: 0.18 }) }], [7.5, () => { sound.hiss({ from: 500, to: 900, dur: 0.4, vol: 0.1 }) }], [8.1, () => sound.tune('72 76 79 84:2', { bpm: 260, voice: 'glass' })]],
      play(t) {
        const here = hold(t, 0.1, 1, 10.4, 11.3); queen.g.visible = here > 0.01; queen.g.scale.setScalar(1.4 * Math.max(0.01, here)); queen.g.position.y = 0.12 + 0.04 * Math.sin(t * 2); queen.armL.rotation.x = -1.1 * here; queen.armR.rotation.x = -1.1 * here - 0.5 * here * Math.abs(Math.sin(t * 1.3)); queen.head.rotation.x = 0.25 * here - 0.25 * hold(t, 6.4, 6.8, 9.5, 10)
        tomeQ.position.y = 0.17 + 0.3 * here; tomeQ.position.x = 0.05 + 0.22 * here; tomeQ.rotation.y = 1.1 * here
        pond.visible = t > 1.9 && t < 11
        const fight = hold(t, 2.4, 2.8, 6.2, 6.4), done = ramp(t, 6.3, 6.8), fade = 1 - ramp(t, 10, 10.9)
        beast.visible = t > 1.9 && t < 6.8; beast.position.set(0.55 + 0.12 * fight * Math.sin(t * 7), -0.9 * (1 - pop(part(t, 1.9, 2.4))) - 1.1 * done, 0); beast.rotation.z = 0.14 * fight * Math.sin(t * 8)
        const by = ramp(t, 7, 7.5)
        lion.position.set(lerp(-0.18 + 0.12 * fight * Math.sin(t * 7 + 0.6), 0.22, by) - 1.1 * ramp(t, 8.6, 9.6), 0.25 * hop(t, 7, 7.5) - 0.6 * (1 - pop(part(t, 2.1, 2.6))), lerp(0, -0.02, by)); lion.rotation.set(0, 0, 0.35 * fight * Math.max(0, Math.sin(t * 7)) + 0.1 * hold(t, 7.4, 7.6, 8.4, 8.6) * Math.sin(t * 16))
        if (t > 8.6) lion.rotation.y = Math.PI * ramp(t, 8.6, 8.9)
        // Sir Ivan arrives, wins, and is thanked with a very large tongue.
        ivan.visible = t > 3.8; const down = hold(t, 7.4, 7.6, 8.3, 8.6)
        ivan.position.set(lerp(lerp(-1.1, 0.12, ramp(t, 3.8, 4.7)), -0.95, ramp(t, 8.8, 9.9)), 0.12 * fight * Math.abs(Math.sin(t * 6)) * ramp(t, 4.6, 4.8), 0.24); ivan.rotation.set(0, t > 8.7 ? Math.PI * ramp(t, 8.7, 8.9) : 0, -1.4 * down); knight.walk(t * 12, 0.7 * (hold(t, 3.8, 3.9, 4.6, 4.7) + hold(t, 8.8, 8.9, 9.8, 9.9)))
        const cut = hold(t, 4.6, 4.8, 6.2, 6.5); knight.armR.rotation.x = -1.6 * cut + 0.9 * cut * Math.sin((t - 4.6) * 12.5) - 2.6 * hold(t, 6.6, 6.8, 7.2, 7.4)
        for (const o of [lion, ivan]) o.scale.setScalar(Math.max(0.01, fade))
      },
      focus: 0.16, look: [1.1, 0.75, 0], photo: 5.3,
    })

    // ---------- the farm ----------
    const [fx, fz] = [6.5, 9.1], farm = kit.live(root, fx, G + 0.03, fz), soils = ['#4a3226', '#8a5a3a', '#2f2622', '#a5764a', '#6b4636']
    farm.rotation.y = HERE
    kit.area(farm, '#7a5a42', [[-0.25, -1], [1.35, -1], [1.2, 0.75], [-0.25, 0.75]], { h: 0.03, soft: false })
    // The bakehouse, round-backed like a boat turned over.
    const bake = kit.group(farm, -1, 0, -0.25); { const arch: P2[] = Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * Math.PI; return [Math.cos(a) * 0.52, Math.sin(a) * 0.95] }); kit.cut(bake, '#c08a55', arch, 1.15); for (const z of [-0.6, 0.6]) kit.cut(bake, '#9c6b3e', arch.map(([x, y]) => [x * 1.07, y * 1.05]), 0.08, 0, 0, z); kit.box(bake, '#4a3428', 0.4, 0.5, 0.05, 0, 0, 0.63); kit.box(bake, kit.glow('#ff9a3c', '#e0763a', 1.4), 0.26, 0.2, 0.06, 0, 0.18, 0.635); kit.disk(bake, '#6b5a50', 0.09, 0.45, 0.2, 0.8, -0.25) }
    const rows = soils.map((c, i) => { const g = kit.live(farm, -0.06 + i * 0.27, 0.03, -0.12); kit.box(g, c, 0.25, 0.05, 1.5); return g })
    const wheat = soils.map((_, i) => { const g = kit.live(farm, -0.06 + i * 0.27, 0.05, -0.12); for (let k = 0; k < 9; k++) for (const s of [-0.06, 0.06]) { const z = -0.68 + k * 0.17, x = s + 0.04 * (dice(k, i) - 0.5), h = 0.34 + 0.1 * dice(i, k); kit.rod(g, '#d9b04a', [x, 0, z], [x, h, z], 0.012); kit.ball(g, '#f0c65a', 0.03, x, h + 0.04, z, 0.075) } return g })
    const barrow = (p: T.Object3D, c: string) => { const g = kit.live(p); loft(kit, g, '#3f7f6a', box(0.18, 0.2, 0, 0.02), 0.1, box(0.32, 0.36), 0.24, true); const load = kit.live(g, 0, 0.22, 0); kit.ball(load, c, 0.15, 0, 0, 0, 0.1, 0.17); kit.disk(g, '#22202b', 0.075, 0.05, -0.025, 0.075, 0.2, 0.075, 12).rotation.z = -Math.PI / 2; for (const s of [-1, 1]) { kit.rod(g, '#7a5a42', [s * 0.1, 0.17, 0.1], [s * 0.13, 0.24, -0.38], 0.014); kit.rod(g, '#7a5a42', [s * 0.11, 0.18, -0.12], [s * 0.11, 0, -0.14], 0.014) } return { g, load } }
    const parked = barrow(farm, soils[0]); parked.g.position.set(-0.55, 0, 0.98); parked.g.rotation.y = 0.9
    const farmers = soils.map((c, i) => { const f = kit.person(farm, 0, 0, 0, { coat: ['#d8573c', '#3b7ea1', '#e9b23b', '#8a5a9e', '#5b9a63'][i], hair: ['#6d4630', '#e0b04a', '#2b2024'][i % 3], size: 1.15 }), b = barrow(f.g, c); b.g.position.set(0, 0, 0.44); b.g.scale.setScalar(0.85); return { f, b } })
    const bread = kit.live(farm); kit.disk(bread, '#e2b877', 0.82, 0.045, 0, 0, 0, 0.8, 18); for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 0.7 * Math.sqrt(dice(i, 8)); kit.disk(bread, '#a8713c', 0.045 + 0.04 * dice(i), 0.05, Math.cos(a) * r, 0, Math.sin(a) * r, 0.05, 8) }
    secret('soil', farm, {
      seconds: 11,
      cues: [[0.2, () => sound.tune('67:.5 67:.5 72 72:.5 74:.5 76 72 74 71 67 72:2', { bpm: 230, voice: 'wood', vol: 0.12 })], ...soils.map((c, i): [number, () => void] => [2.5 + i * 0.22, () => { sound.hiss({ from: 700, to: 250, dur: 0.3, vol: 0.14 }); sparks.burst(at(farm, -0.06 + i * 0.27, 0.25, 0.4), { n: 9, colors: [c], up: 1 }) }]), [4.4, () => sound.glide(300, 1200, { dur: 1.2, vol: 0.07 })], [6.3, () => { sound.tune('60 67', { bpm: 300, voice: 'brass', vol: 0.09 }); sparks.burst(at(farm, -1, 1, 0.2), { n: 20, colors: ['#ffffff', '#ffb36a'], up: 1.6, gravity: 0.5 }) }], [7.6, () => sound.note(41, { voice: 'wood', vol: 0.3 })], [8.4, () => sound.tune('72 76 79:2', { bpm: 280, voice: 'glass' })]],
      play(t) {
        const grown = ramp(t, 4.3, 5.6), cut = ramp(t, 5.9, 6.3), reset = ramp(t, 10, 10.8)
        parked.g.visible = t < 0.3 || t > 10.7
        farmers.forEach(({ f, b }, i) => {
          const s = i * 0.22, x = -0.06 + i * 0.27, from: P3 = [-3.1 + i * 0.52, 0, 1.45 - i * 0.02], spot: P3 = [x + (i - 2) * 0.13, 0, 1.12]
          f.g.visible = t > 0.05 && t < 10.7; go(f, from, spot, ramp(t, 0.2 + i * 0.05, 1.7 + i * 0.12), t)
          const there = ramp(t, 2 + s, 2.3 + s); if (there > 0) f.g.rotation.y = lerp(f.g.rotation.y, Math.PI, there) + Math.PI * ramp(t, 3.6, 4)
          if (t > 4) f.g.rotation.y = 0
          b.g.visible = t < 3.7; b.g.rotation.x = 0.85 * hold(t, 2.3 + s, 2.6 + s, 3.1 + s, 3.4 + s); b.load.visible = t < 2.6 + s
          f.armL.rotation.x = f.armR.rotation.x = -0.6 * (1 - ramp(t, 3.4, 3.7)); f.armL.rotation.z = -2.5 * (hold(t, 5, 5.3, 5.8, 6) + hold(t, 6.6, 7, 9.9, 10.2)); f.armR.rotation.z = -f.armL.rotation.z
          f.g.position.y = 0.09 * Math.abs(Math.sin(t * 6 + i)) * (hold(t, 5, 5.2, 5.8, 6) + hold(t, 8.3, 8.5, 9.6, 9.9)); f.g.scale.setScalar(1.15 * Math.max(0.01, pop(part(t, 0.05 + i * 0.06, 0.4 + i * 0.06)) * (1 - reset)))
          rows[i].visible = t > 2.6 + s && t < 10.8; rows[i].scale.y = Math.max(0.01, pop(part(t, 2.6 + s, 2.9 + s)) * (1 - reset))
          const stubble = 0.22, h = t < 4.3 ? stubble * (1 - ramp(t, 2.3, 2.6)) : grown * (1 - cut) * 1.25; wheat[i].scale.y = Math.max(0.01, Math.max(h, stubble * reset)); wheat[i].rotation.x = 0.06 * Math.sin(t * 4 + i) * grown
        })
        // One flatbread, big enough for everybody.
        bread.visible = t > 6.2 && t < 10.7; const fly = part(t, 6.3, 7.6), nib = Math.max(0.01, 1 - ramp(t, 9.9, 10.5))
        bread.position.set(lerp(-1, 0.48, ramp(t, 6.3, 7.6)), lerp(0.4, 0.72, fly) + 1.5 * 4 * fly * (1 - fly) * 0.7 + 0.09 * Math.abs(Math.sin(t * 6)) * hold(t, 8.3, 8.5, 9.6, 9.9), lerp(0.4, 0.86, fly)); bread.scale.setScalar(0.85 * pop(part(t, 6.2, 6.7)) * nib || 0.01); bread.rotation.set(0.12 * Math.sin(t * 5) * hold(t, 7.6, 7.8, 9.6, 9.9), t * 3 * (1 - fly), 0.4 * Math.sin(fly * Math.PI))
      },
      focus: 0.19, look: [0, 0.6, 0.4], photo: 8,
    })

    // ---------- the building site ----------
    const [sx, sz] = [8.65, -6.95], site = kit.live(root, sx, G + 0.03, sz); site.rotation.y = HERE + 0.05; site.scale.setScalar(0.92)
    kit.area(site, '#8a6a4c', [[-1.2, -0.9], [0.75, -0.9], [1.2, 0.9], [-1.1, 1]], { h: 0.03 }); kit.area(site, '#5f4632', [[-0.75, -0.55], [0.45, -0.6], [0.6, 0.5], [-0.7, 0.55]], { h: 0.045 })
    for (const [x, z, s] of [[0.62, -0.62, 0.2], [-1.05, -0.75, 0.26]]) kit.ball(site, '#7a5a42', s, x, 0.02, z, s * 0.7)
    for (let i = 0; i < 4; i++) { kit.box(site, i % 2 ? '#ffffff' : '#e4553d', 0.32, 0.09, 0.03, -0.85 + i * 0.32, 0.2, 1.05); kit.rod(site, '#e8e4da', [-1 + i * 0.4, 0, 1.05], [-1 + i * 0.4, 0.28, 1.05], 0.014) }
    const digger = kit.live(site, 0.85, 0.05, 0.35), cabin = kit.live(digger, 0, 0.16, 0)
    for (const z of [-0.15, 0.15]) { kit.box(digger, '#2b2a30', 0.5, 0.13, 0.11, 0, 0, z) }
    kit.box(cabin, '#f0b23c', 0.44, 0.2, 0.34, 0.05); kit.box(cabin, '#f0b23c', 0.22, 0.24, 0.2, 0, 0.2, 0.06); kit.box(cabin, '#7fa9bd', 0.23, 0.15, 0.21, -0.005, 0.24, 0.06)
    const boom = kit.live(cabin, -0.15, 0.2, -0.08); kit.rod(boom, '#e0a030', [0, 0, 0], [-0.42, 0.42, 0], 0.045); const stick = kit.live(boom, -0.42, 0.42, 0); kit.rod(stick, '#e0a030', [0, 0, 0], [-0.2, -0.5, 0], 0.035); const scoop = kit.live(stick, -0.2, -0.5, 0); kit.box(scoop, '#4a4a52', 0.18, 0.14, 0.2, 0.02, -0.12, 0)
    const hulk = (c: string, len: number) => { const g = kit.live(site), a = len / 2, w = len * 0.17, keel: P2[] = [[-a * 0.75, 0], [0, w * 0.35], [a * 0.75, 0], [0, -w * 0.35]], top: P2[] = [[-a, 0], [0, w], [a, 0], [0, -w]]; loft(kit, g, c, keel, 0, top, len * 0.2, true); kit.rod(g, '#3a2a20', [a * 0.75, 0, 0], [a * 1.12, len * 0.38, 0], 0.03); kit.rod(g, '#3a2a20', [-a * 0.75, 0, 0], [-a * 1.08, len * 0.32, 0], 0.03); for (let i = 0; i < 7; i++) { const u = -0.7 + i * 0.233, k = (1 - Math.abs(u)) * w; for (const s of [-1, 1]) kit.rod(g, '#6d5038', [u * a, len * 0.14, s * k * 0.95], [u * a, len * (0.27 + 0.05 * dice(i, s)), s * (k + 0.05)], 0.018) } return g }
    const ships = [hulk('#7a5a3e', 1.35), hulk('#5f4632', 1.05), hulk('#8a6a48', 1.2)], digs: P3[] = [[-0.25, 0, 0.12], [-0.3, 0.3, -0.35], [-0.2, 0.62, -0.05]]
    const digPeople = [0, 1].map((i) => kit.person(site, 0, 0, 0, { coat: i ? '#f08a2c' : '#c8e04a', hat: '#ffffff', size: 1.2 }))
    secret('wrecks', site, {
      seconds: 11,
      cues: [[0.2, () => sound.glide(70, 110, { dur: 0.8, type: 'sawtooth', vol: 0.08 })], ...[1.3, 4, 6.7].flatMap((s, i): [number, () => void][] => [[s, () => { sound.note(38 - i, { voice: 'wood', vol: 0.35 }); sound.glide(1100, 900, { dur: 0.25, vol: 0.08, delay: 0.2 }) }], [s + 0.6, () => { sparks.burst(at(site, -0.3, 0.3, 0), { n: 26, colors: ['#8a6a4c', '#5f4632'], up: 1.8 }); sound.tune('60 64 67', { bpm: 320, voice: 'brass', vol: 0.08 }) }]]), [2.9, () => sound.glide(70, 110, { dur: 0.7, type: 'sawtooth', vol: 0.08 })], [5.6, () => sound.glide(70, 110, { dur: 0.7, type: 'sawtooth', vol: 0.08 })], [8.3, () => sound.glide(200, 45, { dur: 1.4, type: 'sawtooth', vol: 0.1 })], [8.6, () => sound.tune('67 67 72:2', { bpm: 260, voice: 'brass', vol: 0.08 })]],
      play(t) {
        const dig = [1.3, 4, 6.7].reduce((s, a) => s + hold(t, a - 0.7, a, a + 0.25, a + 0.7), 0), give = hold(t, 8.2, 9, 10, 10.6)
        boom.rotation.z = 0.62 * dig + 0.75 * give; stick.rotation.z = -0.5 * dig + 0.5 * give; scoop.rotation.z = 0.5 * dig; cabin.rotation.y = 0.25 * Math.sin(t * 2.2) * hold(t, 2, 2.3, 7.4, 8); cabin.position.y = 0.16 - 0.03 * give + 0.01 * Math.sin(t * 40) * hold(t, 0.1, 0.3, 8, 8.4)
        ships.forEach((g, i) => { const s = [1.9, 4.6, 7.3][i], k = pop(part(t, s, s + 0.6)) * (1 - ramp(t, 10, 10.8)); g.visible = t > s && t < 10.8; g.position.set(digs[i][0], digs[i][1] - 0.4 * (1 - k), digs[i][2]); g.rotation.set(0, [0.25, -0.4, 0.55][i], 0.05 * Math.sin(t * 3 + i) + [0.05, -0.08, 0.1][i]); g.scale.setScalar(Math.max(0.01, k * 1.1)) })
        digPeople.forEach((f, i) => {
          const x = i ? -0.2 : -1; f.g.visible = t > 1.3 && t < 10.7
          go(f, [i ? -0.4 : -1.6, 0, 2], [x, 0.03, i ? 0.92 : 0.6], ramp(t, 1.35, 1.95), t)
          const stop = [1.3, 4, 6.7].reduce((s, a) => s + hold(t, a + 0.1, a + 0.25, a + 0.6, a + 0.8), 0), joy = [1.9, 4.6, 7.3].reduce((s, a) => s + hold(t, a, a + 0.2, a + 0.8, a + 1), 0) + hold(t, 8.5, 8.7, 10, 10.3)
          if (t > 1.95) f.g.rotation.y = joy > 0.3 ? 0.4 : i ? 2.6 : 1.6
          f.armR.rotation.x = -1.6 * stop * (joy > 0.3 ? 0 : 1); cheer(f, Math.min(1, joy)); f.g.position.y += 0.16 * Math.min(1, joy) * Math.abs(Math.sin(t * 8 + i))
        })
      },
      idle(t) { boom.rotation.z = 0.12 * Math.sin(t * 0.8); cabin.rotation.y = 0.15 * Math.sin(t * 0.5) },
      focus: 0.2, look: [0, 0.6, 0.1], photo: 7.9,
    })

    // ---------- the kayak ----------
    const kay = kit.live(root, 1.6, 0.03, 6), hull = kit.live(kay)
    kit.ball(hull, '#f07a2c', 0.72, 0, 0.05, 0, 0.09, 0.17); kit.ball(hull, '#2b2a30', 0.17, -0.05, 0.115, 0, 0.035, 0.11)
    const rower = kit.person(hull, -0.05, -0.06, 0, { coat: '#ffd24a', hat: '#2f7fa6', size: 1.35, turn: Math.PI / 2 }); rower.legL.visible = rower.legR.visible = false
    const paddle = kit.live(hull, 0.18, 0.42, 0); kit.rod(paddle, '#e8e4da', [0, 0, -0.55], [0, 0, 0.55], 0.016); for (const s of [-1, 1]) kit.ball(paddle, '#e4553d', 0.02, 0, 0, s * 0.56, 0.06, 0.12)
    const KX = -9, KZ = 5, paddled = (x: number, z: number): P2 => { const u = x - 1.6, v = z - 5.6; return [KX + u * Math.cos(HERE) + v * Math.sin(HERE), KZ - u * Math.sin(HERE) + v * Math.cos(HERE)] }
    const loop = new T.CatmullRomCurve3([[1.6, 6], [2.9, 6.3], [4.3, 6.2], [5, 5.3], [3.6, 5], [1.9, 4.9], [0.6, 4.5], [-0.8, 4.4], [-1.3, 5.4], [0.1, 6]].map(([x, z]) => new T.Vector3(paddled(x, z)[0], 0.03, paddled(x, z)[1])), true)
    const junk: [number, (g: T.Object3D) => void][] = [
      [0.2, (g) => { kit.disk(g, '#5fae7a', 0.06, 0.2); kit.disk(g, '#5fae7a', 0.03, 0.12, 0, 0.2, 0) }],
      [0.42, (g) => { kit.disk(g, '#4a5a3c', 0.075, 0.24); kit.box(g, '#4a5a3c', 0.24, 0.1, 0.13, 0.07, 0, 0) }],
      [0.66, (g) => { kit.box(g, '#3fc48a', 0.62, 0.05, 0.13, 0, 0.1, 0); kit.rod(g, '#33394a', [0.28, 0.12, 0], [0.2, 0.75, 0], 0.03); kit.rod(g, '#33394a', [0.2, 0.75, -0.17], [0.2, 0.75, 0.17], 0.025); for (const x of [-0.27, 0.32]) kit.disk(g, '#22202b', 0.09, 0.05, x, 0.09, -0.025, 0.09, 12).rotation.x = Math.PI / 2 }],
    ]
    const finds = junk.map(([k, make]) => { const g = kit.live(kay); make(g); return { g, k } }), stowed: P3[] = [[-0.42, 0.12, 0.02], [0.45, 0.12, 0], [-0.42, 0.14, 0]]
    const T0 = 0.3, T1 = 9, when = finds.map(({ k }) => lerp(T0, T1, k))
    const way = (t: number) => { let k = part(t, T0, T1); return k }
    secret('kayak', kay, {
      seconds: 11,
      cues: [...[0.5, 1.2, 1.9, 2.9, 3.6, 4.9, 5.6, 7, 7.7, 8.4].map((s): [number, () => void] => [s, () => sound.hiss({ from: 900, to: 400, dur: 0.25, vol: 0.09 })]), ...when.map((s, i): [number, () => void] => [s, () => { sparks.burst(kay.getWorldPosition(new T.Vector3()).setY(0.2), { n: i === 2 ? 40 : 14, colors: ['#cdeef6', '#ffffff'], up: i === 2 ? 2.4 : 1.4 }); sound.tune(['72 76', '74 77', '48 47 46'][i], { bpm: 300, voice: i === 2 ? 'brass' : 'wood' }) }]), [when[2] + 0.9, () => { sound.note(36, { voice: 'wood', vol: 0.3 }); sound.tune('60 58', { bpm: 200, voice: 'wood' }) }], [9.3, () => sound.tune('67 72 76 79:2', { bpm: 280, voice: 'glass' })]],
      play(t) {
        const k = way(t), p = loop.getPointAt(k % 1), d = loop.getTangentAt(k % 1); kay.position.copy(p); kay.rotation.y = -Math.atan2(d.z, d.x); kay.updateMatrixWorld(true)
        const heavy = ramp(t, when[2] + 0.7, when[2] + 0.9) * (1 - ramp(t, 10.2, 10.8)); hull.position.y = -0.07 * heavy; hull.rotation.z = 0.2 * heavy * (0.8 + 0.2 * Math.sin(t * 5)); hull.rotation.x = 0.07 * Math.sin(t * 5)
        paddle.rotation.x = 0.6 * Math.sin(t * 5.2) * hold(t, 0.2, 0.5, 9, 9.3); paddle.rotation.y = 0.3 * Math.cos(t * 5.2) * hold(t, 0.2, 0.5, 9, 9.3); rower.armL.rotation.x = -1.2 + 0.4 * paddle.rotation.x; rower.armR.rotation.x = -1.2 - 0.4 * paddle.rotation.x
        cheer(rower, 0.9 * hold(t, 9.2, 9.5, 10.2, 10.5)); if (t > 9.2 && t < 10.5) rower.armL.rotation.x = rower.armR.rotation.x = -0.2
        finds.forEach(({ g }, i) => { const s = when[i], up = part(t, s, s + 0.8), to = stowed[i]; g.visible = t > s && t < 10.8; g.position.set(lerp(0.1, to[0], up), lerp(-0.2, to[1], up) + 1.3 * up * (1 - up) * 4 * (i === 2 ? 0.75 : 0.5) - 0.07 * heavy, lerp(0.45, to[2], up)); g.rotation.set(0, 0, TAU * up * (i === 2 ? 0 : 1) + (i === 2 ? 0.15 : 0)); g.scale.setScalar(Math.max(0.01, 1 - ramp(t, 10.3, 10.8))) })
        rower.head.rotation.y = 1.1 * hold(t, when[2] + 0.9, when[2] + 1.1, 8.6, 8.9)
      },
      idle(t) { const [x, z] = paddled(1.6 + 0.25 * Math.sin(t * 0.7), 6 + 0.12 * Math.sin(t * 0.5)); kay.position.set(x, 0.03, z); kay.rotation.y = HERE - 0.25 + 0.15 * Math.sin(t * 0.4); hull.rotation.x = 0.05 * Math.sin(t * 1.7); paddle.rotation.x = 0.5 * Math.sin(t * 1.6) },
      focus: 0.25, look: hull, photo: 7.4,
    })

    // ---------- the motorway under the fjord ----------
    // It crosses the bay from Langkaia in the west and turns south past Losæter; here the island is cut open along it.
    const Q = 7, DEEP = Q + WIDE - R, D = -0.2, A0 = 84, A1 = 170, band = (r0: number, r1: number, a0 = A0, a1 = A1): P2[] => [...rim(a0, a1, r1, 40), ...rim(a0, a1, r0, 40).reverse()]
    const strip = (p: T.Object3D, c: Paint, r0: number, r1: number, y: number, h: number, a0 = A0, a1 = A1, q = DEEP) => kit.area(p, c, band(r0 + q, r1 + q, a0, a1), { y, h, soft: false })
    const under = kit.group(root, OFF, 0, -OFF), bore = kit.group(under, 0, D, 0) // it follows the rim of the island, which has its middle elsewhere
    strip(bore, '#c3cbce', 9.6, 11.25, -0.95, 0.3); strip(bore, '#c3cbce', 9.6, 11.4, -1.85, 0.22); strip(bore, '#56616b', 9.8, 11.3, -1.64, 0.03); strip(bore, '#f4efe0', 10.98, 11.02, -1.62, 0.02); strip(bore, '#f0dcae', 10.4, 10.62, -1.65, 0.72)
    strip(bore, kit.lit('#fff0b8'), 10.62, 10.68, -1.1, 0.07)
    for (let i = 0; i <= 10; i++) { const a = lerp(A0, A1, i / 10) * Math.PI / 180, m = kit.box(bore, '#aab4b9', i % 10 ? 0.09 : 0.35, 1.19, i % 10 ? 0.12 : 0.95, Math.cos(a) * (i % 10 ? 11.28 + DEEP : 10.9 + DEEP), -1.85, Math.sin(a) * (i % 10 ? 11.28 + DEEP : 10.9 + DEEP)); m.rotation.y = -a + Math.PI / 2 }
    const paints = ['#e4553d', '#f0b23c', '#f7f6f2', '#4bb0a0', '#36506e', '#8a5a9e']
    const ride = (g: T.Object3D, deg: number, r: number, y: number, dir = 1) => { const a = deg * Math.PI / 180; g.position.set(Math.cos(a) * r, y, Math.sin(a) * r); g.rotation.y = -Math.atan2(dir * Math.cos(a), -dir * Math.sin(a)) }
    const below = paints.map((c, i) => ({ g: kit.car(under, c), i }))
    /** The old road and what follows lie in the open bay between She Lies and Sørenga. */
    const J = (deg: number) => lerp(131, 168, (deg - 52) / 52)
    const over = kit.live(root); strip(over, '#6a737a', 8.75, 9.85, 0.03, 0.12, J(52), J(104), Q); strip(over, '#f4efe0', 9.28, 9.32, 0.15, 0.01, J(52), J(104), Q)
    const jam = Array.from({ length: 9 }, (_, i) => { const g = kit.car(over, paints[(i * 5 + 1) % 6], 0, 0, 0, 'plain'); g.scale.setScalar(1.15); ride(g, J(55 + (i % 5) * 10.5 + (i > 4 ? 4 : 0)), (i > 4 ? 9.03 : 9.57) + Q, 0.15); return g })
    const nosy = fish(under, 0, 0, 0, 1.5), ring = kit.live(root), floater = kit.person(ring, 0, -0.12, 0, { coat: '#e88aa0', hair: '#6d4630', size: 1.3 }); { const r = kit.ring(ring, '#ffd24a', 0.24, 0.085, 0, 0.1, 0); r.rotation.x = Math.PI / 2 }
    let rush = 0, flow = 0
    every((_, dt) => { flow += dt * (2.8 + 6.5 * rush); below.forEach(({ g, i }) => ride(g, A0 + ((flow + i * 13.6) % (A1 - A0)), (i % 2 ? 11.13 : 10.86) + DEEP, -1.61 + D)) })
    act('tunnel', over, {
      seconds: 11,
      cues: [...[0.4, 0.9, 1.1, 1.6, 2, 2.3].map((s, i): [number, () => void] => [s, () => sound.note([62, 58, 65, 60, 55, 63][i], { voice: 'brass', dur: 0.3, vol: 0.1 })]), [2.9, () => { sound.hiss({ from: 800, to: 180, dur: 1.6, vol: 0.18 }); sound.glide(300, 70, { dur: 1.5, vol: 0.09 }) }], ...[3, 3.4, 3.8, 4.2].map((s, i): [number, () => void] => [s, () => { const a = J(62 + i * 11) * Math.PI / 180; sparks.burst([Math.cos(a) * (9.3 + Q), 0.15, Math.sin(a) * (9.3 + Q)], { n: 22, colors: ['#cdeef6', '#ffffff'], up: 1.5, spread: 0.5 }) }]), [5, () => sound.glide(120, 260, { dur: 2, type: 'sawtooth', vol: 0.04 })], [6.4, () => sound.glide(260, 110, { dur: 0.4, vol: 0.12 })], [8, () => sound.tune('72:.67 74:.33 76 79:2', { bpm: 190, voice: 'glass' })]],
      play(t) {
        over.visible = t > 0 && t < 4.7; over.position.y = lerp(-0.5, 0, ramp(t, 0, 0.4)) - 0.75 * ramp(t, 2.9, 4.5)
        jam.forEach((g, i) => { g.position.y = 0.15 + 0.05 * Math.abs(Math.sin(t * 14 + i * 2)) * (Math.sin(t * 3 + i * 1.9) > 0.3 ? 1 : 0) })
        rush = hold(t, 4.4, 5, 9.6, 10.8)
        const swim = part(t, 5, 9.8); nosy.g.visible = swim > 0 && swim < 1; ride(nosy.g, J(lerp(52, 104, swim)), 12.1 + DEEP, -1.05 + D + 0.1 * Math.sin(t * 3)); nosy.g.rotation.y += 0.5 * Math.sin(t * 1.8); nosy.tail.rotation.y = 0.6 * Math.sin(t * 12); nosy.g.scale.setScalar(1.5 * Math.max(0.01, Math.min(1, swim * 12, (1 - swim) * 12)))
        // Where the queue was: one bather, no engine.
        ring.visible = t > 4.8; const a = J(lerp(72, 82, part(t, 4.8, 11))) * Math.PI / 180, k = pop(part(t, 4.8, 5.4)) * (1 - ramp(t, 10.3, 10.9)); ring.position.set(Math.cos(a) * (9.4 + Q), 0.05 * Math.sin(t * 2.4), Math.sin(a) * (9.4 + Q)); ring.scale.setScalar(Math.max(0.01, k)); ring.rotation.y = 0.5 * Math.sin(t * 0.9); cheer(floater, 0.75 + 0.2 * Math.sin(t * 5))
      },
      focus: 0.34, look: [-13.6, -0.4, 8.6],
    })

    // People out enjoying the place.
    ;[[65, 35], [58, 34], [53.3, 25], [54.5, 45], [63, 49], [77, 75], [79, -9], [51, 23], [46, 82], [23.8, 59], [16, 25], [27, 48], [80, -22], [57, 140], [33, 114], [50, 95]].map(([lat, lon]) => spot(lat, lon)).forEach(([x, z], i) => extra(root, x, G, z, { coat: ['#e4553d', '#2f7fa6', '#f0b23c', '#5b9a63', '#8a5a9e', '#36506e'][i % 6], hair: ['#6d4630', '#e0b04a', '#2b2024'][i % 3], turn: i * 2.1, size: 0.95 }))
  },
})
