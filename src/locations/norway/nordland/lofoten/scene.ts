import * as T from 'three'
import { defineScene } from '@/core/types'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp, smooth } from '@/engine/ease'
import * as vehicles from '@/locations/norway/vehicles'
import place from './location'

type V2 = [number, number]
type V3 = [number, number, number]

export default defineScene(place, {
  // Built along the chain: +x is north-east, towards Svolvær, and +z is south-east, out into Vestfjorden. So north is 31° to the right of -z.
  north: 31,
  view: { yaw: 0, pitch: 36, distance: 46, target: [0, 2.2, 0.4], portrait: { yaw: -24, pitch: 48, distance: 55, target: [0.6, 5, 0] } },
  outside: { gap: 0, coast: [[42, 82]] },
  sky: { day: ['#5f9fca', '#f6e2cc'], night: ['#0a1130', '#3b4a72'] },
  build({ kit, root, sound, sparks, secret, act, every }) {
    // An oval, as long as the chain. Places stand in their real order and on their real side of the islands,
    // with the hundred and ten kilometres from Moskstraumen to Trollfjorden squeezed to about thirty units.
    const R = 10.7, LONG = 1.88, G = 0.25
    const out = (x: number, z: number, m = 0.35) => Math.hypot(x / LONG, z) > R - m
    kit.island(root, { r: R, squeeze: LONG, top: kit.water('#1f6f92', '#5fb6c6'), soil: '#2b5f78', rock: '#5f656e' })
    kit.land.reach = R * LONG
    const moskenes: V2[] = [[-14.5, 3.2], [-14.9, 1.7], [-14.9, 0.2], [-14.2, -1.1], [-13, -2.2], [-11.8, -2.9], [-10, -2.8], [-9.5, -1.4], [-9.45, 0.3], [-9.55, 1.6], [-10.2, 2.05], [-11.1, 2.3], [-11.6, 2.9], [-11.7, 3.6], [-12.2, 4.2], [-13.6, 4.5]]
    const flakstad: V2[] = [[-8.75, -1.6], [-8.3, -2.9], [-7.2, -3.3], [-6.2, -2.9], [-5.75, -1.5], [-5.7, 0.4], [-6, 1.6], [-6.7, 1.4], [-7.4, 2.15], [-8.4, 1.8], [-8.75, 0.4]]
    const vest: V2[] = [[-4.95, 1.6], [-5, -0.5], [-4.9, -2.4], [-5.8, -3.8], [-6.7, -5.6], [-6.2, -7], [-5.4, -7.1], [-4.9, -6.4], [-3.8, -6], [-2.8, -6.3], [-2, -7.4], [-0.6, -8], [0.8, -7.4], [1.3, -5.6], [1.6, -4.3], [2.6, -3.9], [3.4, -4.3], [3.7, -5.6], [4.6, -5.6], [4.95, -3.7], [4.75, -1.8], [4, 0], [2.4, 1.4], [1, 2], [0.2, 2.75], [-0.9, 2.8], [-2.2, 2.2], [-2.9, 0.6], [-3.3, -0.7], [-3.7, 0.6], [-4, 2.2]]
    const gimsoy: V2[] = [[5.65, -5.2], [6, -6.9], [7.4, -7.6], [8.6, -6.9], [8.75, -5], [8.1, -3.5], [6.7, -3.2], [5.7, -3.8]]
    const austvag: V2[] = [[5.05, 0.4], [5.6, -1.4], [6.8, -2.1], [8.6, -2.4], [9.4, -4.2], [9.8, -6.4], [11.4, -7.2], [13.3, -7.1], [15.3, -6.4], [16.8, -4.4], [17.4, -2.6], [17.1, -0.9], [16.3, 0.1], [15.7, -0.4], [15.6, -2.5], [15.5, -4.8], [14.7, -5.7], [13.9, -4.8], [13.8, -2.5], [13.7, -0.2], [13.5, 1.3], [13.35, 2.6], [12.3, 2.95], [10.9, 2.85], [9.9, 2.1], [8, 1.75], [6.6, 1.95], [5.5, 1.7]]
    const hinnoy: V2[] = [[17.2, 1.7], [18.1, 1.1], [18.9, 1.7], [18.7, 2.7], [17.9, 3.3], [17.1, 2.7]] // the far side of the strait Raftsundet, where Trollfjorden opens
    const islets: V2[][] = [
      [[-11.2, 3.1], [-10.7, 2.65], [-9.95, 2.75], [-9.8, 3.3], [-10.4, 3.75], [-11, 3.6]], [[-9.45, 2.4], [-8.95, 2.35], [-8.85, 2.85], [-9.3, 3]], // Reine and Hamnøy
      [[12.9, 6.5], [13.5, 6], [14.3, 6.2], [14.4, 6.9], [13.7, 7.3], [13, 7.1]], // Skrova
      [[-18.95, -0.6], [-18.3, -1.35], [-17.4, -1], [-17.3, -0.1], [-17.9, 0.45], [-18.8, 0.2]], // Røst, flat as a plate and far out
    ]
    const lands = [moskenes, flakstad, vest, gimsoy, austvag, hinnoy, ...islets]
    const shallow = kit.water('#35aeb6', '#a5ebdf')
    const wider = (o: V2[], by: number) => { const side = Math.sign(o.reduce((a, [x, z], i) => { const [u, v] = o[(i + 1) % o.length]; return a + x * v - z * u }, 0)); return o.map(([x, z], i): V2 => { const [a, b] = o[(i + o.length - 1) % o.length], [c, d] = o[(i + 1) % o.length], n = Math.hypot(c - a, d - b); return [x + (side * (d - b) * by) / n, z - (side * (c - a) * by) / n] }) }
    lands.forEach((o, i) => kit.area(root, shallow, wider(o, 0.55), { y: 0.01 + i * 0.0015, h: 0.01 }))

    // ---------- the road ----------
    // The E10 from Svolvær to the last letter: over Gimsøya on two bridges, under the sea to Flakstadøya, round its outer coast, and on.
    const e10: V2[][] = [
      [[13, 0.2], [12.75, 1.1], [11.8, 1.75], [9.8, 1.45], [8.3, 1.35], [7.95, 0.5], [7.95, -0.9], [7.6, -2.1]],
      [[7.35, -3.45], [6.8, -3.65], [5.9, -4.05]],
      [[4.75, -3.8], [4.62, -2.6], [4.2, -1.4], [2.6, -1.2], [0.6, -1.5], [-1.6, -1.9], [-3.4, -1.7], [-4.7, -1.75]],
      [[-6, -1.7], [-6.5, -2.45], [-7.4, -2.75], [-8.2, -2.2], [-8.45, -0.9], [-8.4, 0.9]],
      [[-9.7, 1.1], [-10, 1.6], [-10.7, 1.95], [-11.4, 2.35], [-11.9, 3], [-12.4, 3.75]],
    ]
    const side: V2[][] = [[[8.3, 1.35], [6.6, 1.6], [5.35, 1.15]], [[-1.6, -1.9], [-2.6, -3.2], [-3.4, -4.6]], [[-2.4, -1.85], [-2.7, -0.6], [-2.3, 1.2], [-1.2, 2.25], [0, 2.3]], [[-3.4, -1.7], [-4.2, -0.4], [-4.45, 1.2]], [[-8.4, 0.4], [-8.2, 1.3], [-7.7, 1.85]]] // to Henningsvær, Unstad, Stamsund, Ballstad and Nusfjord
    const bridges: [V2, V2, number][] = [[[7.6, -2.1], [7.35, -3.45], 0.42], [[5.9, -4.05], [4.75, -3.8], 0.34], [[-8.4, 0.9], [-9.7, 1.1], 0.34], [[5.3, 1.35], [4.3, 3.6], 0.35], [[-11.3, 2.35], [-10.75, 2.85], 0.1], [[-9.9, 3], [-9.35, 2.75], 0.16]]
    const verge = [...e10, ...side].flatMap((pts) => new T.CatmullRomCurve3(pts.map(([x, z]) => new T.Vector3(x, 0, z))).getSpacedPoints(pts.length * 6))

    // ---------- the wall ----------
    // Every peak is [x, z, radius, height, seed]. One jagged sheet of rock is stretched over them all.
    const FX = 14.65
    const peaks: [number, number, number, number, number][] = [
      [-12.6, -0.3, 1.9, 4.1, 1], [-11.2, -1.1, 2.4, 5.9, 2], [-10.3, 0.2, 1.5, 3.6, 3], [-13.2, 1.7, 1.3, 2.4, 17], [-11.75, 1.05, 1.15, 2.7, 18], // Moskenesøya: Hermannsdalstinden behind, Olstinden and Reinebringen above Reine
      [-7.1, -0.9, 2.1, 4.7, 4], [-6.4, 0.3, 1.6, 3, 5], [-7.6, 0.4, 1.1, 2.3, 19], // Flakstadøya
      [-5.6, -5.5, 1.7, 3.6, 6], [-0.6, -6.2, 1.6, 2.8, 7], [-1.2, 0.3, 2.1, 3.5, 8], [0.7, 0.7, 1.7, 2.6, 9], [2.3, 0.1, 1.3, 1.8, 20], [-3.95, -4.1, 0.9, 1.3, 21], // Vestvågøya: mountains north and south, farmland between
      [7.95, -4.75, 0.95, 1.3, 22], // Hoven, alone on flat Gimsøya
      [6.3, 0, 1.8, 3.9, 10], [9.8, -1.4, 2, 5.1, 11], [12.3, -2.5, 2.7, 7, 12], [11.1, -5, 2.3, 4.3, 13], [16.4, -2.7, 1.9, 5, 14], [14.2, -6.1, 1.5, 3.4, 15], [11, -1.2, 1.7, 3.9, 23], // Austvågøya: Vågakallen, and Higravstinden above Trollfjorden
      [18, 2.2, 1.1, 1.8, 24],
    ]
    const bare: [number, number, number][] = [[-14.2, 0.5, 0.75], [-3.9, -5.4, 1.1], [6.9, -5.7, 1], [12.7, 1.1, 0.7], [9.3, 0.5, 0.75]] // beaches, a golf green, a town square and a churchyard
    let rocks: T.Mesh
    const height = (x: number, z: number) => {
      let y = 0
      for (const [px, pz, r, h, s] of peaks) {
        const dx = x - px, dz = z - pz, d = Math.hypot(dx, dz), a = Math.atan2(dz, dx), k = d / (r * (0.88 + 0.17 * Math.sin(a * 3 + s * 2) + 0.12 * Math.sin(a * 7 + s * 5)))
        if (k < 1) y = Math.max(y, h * (1 - k) ** 1.5)
      }
      if (z > -5.6) y *= ramp(Math.abs(x - FX), 0.75, 1.35)
      if (y > 0) { let near = 9; for (const v of verge) near = Math.min(near, Math.hypot(x - v.x, z - v.z)); y *= ramp(near, 0.3, 0.95); for (const [u, v, r] of bare) y *= ramp(Math.hypot(x - u, z - v), r * 0.8, r * 1.5) }
      return out(x, z) ? 0 : y
    }
    {
      const step = 0.36, X0 = -15.4, Z0 = -8.8, nx = 97, nz = 34, pts: V3[] = []
      for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
        const x = X0 + i * step + (dice(i, j) - 0.5) * 0.22, z = Z0 + j * step + (dice(j, i) - 0.5) * 0.22, y = height(x, z)
        pts.push([x, y * (0.86 + 0.28 * dice(i + 3, j + 5)) + (y > 0 ? 0.1 : -0.02), z])
      }
      for (const [px, pz, , h] of peaks) { const i = Math.round((px - X0) / step), j = Math.round((pz - Z0) / step); pts[j * (nx + 1) + i] = [px, h, pz] }
      const pos: number[] = [], col: number[] = [], a = new T.Vector3(), b = new T.Vector3(), n = new T.Vector3(), c = new T.Color()
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
        const q = [j * (nx + 1) + i, (j + 1) * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1].map((k) => pts[k])
        for (const tri of (i + j) % 2 ? [[0, 1, 2], [2, 1, 3]] : [[0, 1, 3], [0, 3, 2]]) {
          const [u, v, w] = tri.map((k) => q[k]), y = (u[1] + v[1] + w[1]) / 3
          if (y < 0.02) continue
          n.crossVectors(a.set(v[0] - u[0], v[1] - u[1], v[2] - u[2]), b.set(w[0] - u[0], w[1] - u[1], w[2] - u[2])).normalize()
          const d = dice(i * 3 + tri[1], j)
          c.set(y < 0.5 + 0.5 * d ? (d > 0.5 ? '#7d9f55' : '#6a8f4d') : y < 1.3 && n.y > 0.45 ? '#75895a' : y > 2.4 && d > 0.76 ? '#eef3f6' : d > 0.5 ? '#767d86' : '#646b75').multiplyScalar(0.88 + 0.24 * dice(j, i))
          if (y > 1.3) c.multiplyScalar(0.9 + 0.05 * y)
          for (const p of [u, v, w]) { pos.push(...p); col.push(c.r, c.g, c.b) }
        }
      }
      rocks = kit.mesh(root, kit.colored(pos, col), '#ffffff')
    }
    /** The ground as it was really drawn, rocks included. */
    const ray = new T.Raycaster(), down = new T.Vector3(0, -1, 0)
    const ground = (x: number, z: number) => { ray.set(new T.Vector3(x, 20, z), down); return Math.max(G, ray.intersectObject(rocks)[0]?.point.y ?? 0) }
    // The strip people live on.
    const green = '#8db560', sand = '#f1e6c6', stone = '#8f959b'
    for (const o of lands) kit.area(root, green, o, { h: G })
    kit.area(root, sand, [[-5.2, -5], [-4, -4.6], [-2.6, -4.9], [-2.2, -5.7], [-2.7, -6.5], [-3.7, -6.35], [-4.7, -6.6], [-5.2, -6]], { h: G + 0.015 }) // Unstad, open to the north-west
    kit.area(root, sand, [[-8.2, -3.05], [-7.4, -2.98], [-6.5, -2.95], [-6.4, -3.3], [-7.2, -3.55], [-8.1, -3.35]], { h: G + 0.012 }) // Ramberg, on the outer coast of Flakstadøya
    kit.area(root, sand, [[-14.95, 1.1], [-14.3, 1.15], [-13.75, 0.7], [-13.9, 0], [-14.5, -0.35], [-15.05, 0]], { h: G + 0.012 }) // a bay nobody will name
    // Farmland behind Leknes and Borg: hay, and more hay.
    for (const [x, z, w, d, t, c] of [[-0.6, -3.35, 1.1, 0.5, 0.35, '#b9c766'], [-0.4, -4.1, 1, 0.45, 0.3, '#a3bf5c'], [0.7, -4.5, 0.6, 0.9, 0.1, '#b9c766'], [-2.6, -0.95, 0.35, 0.6, 0.1, '#b9c766'], [1.4, -0.75, 1.2, 0.3, -0.1, '#a3bf5c'], [3.3, -0.75, 0.9, 0.35, 0.2, '#b9c766'], [7.1, -4.35, 0.8, 0.35, 0.2, '#b9c766'], [-1.5, -3, 0.5, 0.8, 0.5, '#c6cf74']] as [number, number, number, number, number, string][]) { const f = kit.group(root, x, G - 0.01, z); f.rotation.y = t; kit.box(f, c, w, 0.025, d); for (let i = 0; i < 3; i++) kit.ball(f, i % 2 ? '#f4f4ee' : '#e9dba0', 0.055, (i - 1) * w * 0.3, 0.06, (i % 2 ? 0.25 : -0.2) * d) }
    for (const pts of [...e10, ...side]) kit.path(root, '#6d7078', pts, 0.22, { y: G + 0.03 })
    for (const [a, b, lift] of bridges) { const n = 10; for (let i = 0; i < n; i++) { const p = (k: number) => new T.Vector3(lerp(a[0], b[0], k), G + lift * Math.sin(k * Math.PI), lerp(a[1], b[1], k)), u = p(i / n), v = p((i + 1) / n), m = kit.box(root, '#c9c4b8', 0.26, 0.06, u.distanceTo(v) + 0.02); m.position.copy(u).lerp(v, 0.5); m.lookAt(v); if (i && i % 3 === 0 && lift > 0.2) kit.box(root, '#b3aea3', 0.08, u.y, 0.08, u.x, -0.02, u.z) } }
    // The tunnel under Nappstraumen: a mouth on either side, and nothing in between.
    for (const [x, z, t] of [[-4.72, -1.75, Math.PI / 2], [-5.98, -1.7, -Math.PI / 2 - 0.4]]) { const g = kit.group(root, x, G, z); g.rotation.y = t; kit.ball(g, '#6a8f4d', 0.34, 0, 0, -0.14, 0.42, 0.24); kit.box(g, '#b9b4a8', 0.44, 0.36, 0.12, 0, 0, 0.06); kit.box(g, '#17191f', 0.28, 0.25, 0.02, 0, 0.01, 0.125) }

    // ---------- small helpers ----------
    /** A figure in one piece: oilskin, face and sou’wester. Cheap enough for a crew. */
    const man = (p: T.Object3D, x: number, y: number, z: number, coat = '#e0a92e', size = 1, hat = coat) => {
      const g = kit.live(p, x, y, z)
      g.scale.setScalar(size)
      kit.lathe(g, coat, [[0, 0], [0.12, 0], [0.105, 0.16], [0.07, 0.3], [0, 0.33]], 0, 0, 0, 9)
      kit.ball(g, '#f0c09a', 0.082, 0, 0.4, 0.01); kit.ball(g, hat, 0.088, 0, 0.44, -0.015, 0.06); kit.disk(g, hat, 0.115, 0.018, 0, 0.42, -0.02, 0.115, 10)
      return g
    }
    /** A cod. Faces +x. */
    const cod = (p: T.Object3D, x = 0, y = 0, z = 0, size = 1) => {
      const g = kit.live(p, x, y, z)
      g.scale.setScalar(size)
      kit.ball(g, '#8b8650', 0.3, 0, 0, 0, 0.105, 0.085); kit.ball(g, '#f1ead6', 0.25, 0.03, -0.035, 0, 0.085, 0.075)
      kit.cut(g, '#77733f', [[-0.25, 0], [-0.42, 0.12], [-0.39, 0], [-0.42, -0.12]], 0.02)
      for (const u of [-0.12, 0, 0.12]) kit.cut(g, '#77733f', [[u - 0.05, 0.08], [u + 0.04, 0.085], [u - 0.05, 0.16]], 0.015)
      for (const s of [-1, 1]) { kit.ball(g, '#ffffff', 0.03, 0.2, 0.035, s * 0.055); kit.ball(g, '#1d1a22', 0.016, 0.215, 0.038, s * 0.075) }
      kit.rod(g, '#f1ead6', [0.24, -0.06, 0], [0.25, -0.13, 0], 0.008)
      return g
    }
    /** The old open boat of the north: high at both ends. Faces +x. */
    const hull = (p: T.Object3D, len: number, color: string, wide = 0.15, rise = 0.24) => {
      const n = 10, pos: number[] = [], col: number[] = [], out = new T.Color(color), inn = new T.Color('#b98a58')
      const at = (i: number) => { const u = (i / n) * 2 - 1, w = wide * len * (1 - u * u) ** 0.65, y = len * (0.13 + rise * u ** 4); return { x: u * len * (0.5 + 0.03 * u * u), w, y, k: len * (-0.03 + (rise + 0.09) * u ** 6) } }
      const face = (c: T.Color, ...q: V3[]) => { for (const v of [q[0], q[1], q[2], q[0], q[2], q[3]]) { pos.push(...v); col.push(c.r, c.g, c.b) } }
      for (let i = 0; i < n; i++) {
        const a = at(i), b = at(i + 1)
        face(out, [a.x, a.k, 0], [b.x, b.k, 0], [b.x, b.y, b.w], [a.x, a.y, a.w])
        face(out, [b.x, b.k, 0], [a.x, a.k, 0], [a.x, a.y, -a.w], [b.x, b.y, -b.w])
        face(inn, [a.x, a.y - 0.03, a.w], [b.x, b.y - 0.03, b.w], [b.x, b.y - 0.03, -b.w], [a.x, a.y - 0.03, -a.w])
      }
      return kit.mesh(p, kit.colored(pos, col), '#ffffff')
    }
    // The fleet out in Vestfjorden.
    for (const [x, z, t, c, sail] of [[-10.2, 7.6, 0.4, '#54392a', '#fbf3e0'], [-1.4, 9, -0.3, '#3f3029', '#e9d6ae'], [6.4, 8.9, 0.2, '#6d4a33', '#fbf3e0'], [11.4, -8.4, 0.5, '#54392a', '#fbf3e0']] as [number, number, number, string, string][]) {
      const g = kit.group(root, x, 0, z); g.rotation.y = t; hull(g, 1.4, c, 0.17, 0.26); kit.rod(g, '#8a6a48', [0.05, 0.05, 0], [0.05, 1.5, 0], 0.025); kit.box(g, sail, 0.02, 1, 0.85, 0.08, 0.45, 0).rotation.y = 0.95
    }
    const along = (pts: V2[]) => new T.CatmullRomCurve3(pts.map(([x, z]) => new T.Vector3(x, 0, z)))
    /** Walk somebody down a curve. Returns true while under way. */
    const walk = (g: T.Object3D, c: T.CatmullRomCurve3, k: number, y: number, boat = false) => {
      const v = c.getPointAt(k), d = c.getTangentAt(k)
      g.position.set(v.x, y, v.z)
      g.rotation.y = boat ? -Math.atan2(d.z, d.x) : Math.atan2(d.x, d.z)
      return k > 0 && k < 1
    }
    const splash = (x: number, z: number, n = 16) => sparks.burst([x, 0.1, z], { n, colors: ['#ffffff', '#c9eef2', '#7fd0dc'], up: 1.6, speed: 0.9 })

    // ---------- red cabins ----------
    const red = '#b92f27'
    const cabin = (p: T.Object3D, x: number, z: number, turn = 0, size = 1, color = red, stilts = true) => {
      const g = kit.group(p, x, 0, z)
      g.rotation.y = turn; g.scale.setScalar(size)
      if (stilts) { for (const u of [-0.36, 0.36]) for (const v of [-0.3, 0.1, 0.5]) kit.box(g, '#5d4636', 0.05, 0.36, 0.05, u, -0.02, v); kit.box(g, '#9a7a58', 0.86, 0.05, 1.24, 0, 0.32, 0.1) }
      kit.house(g, color, 0, 0, { w: 0.68, d: 0.8, h: 0.42, y: stilts ? 0.36 : G, roof: '#454a52', pitch: 0.6 })
      return g
    }
    // Racks with last winter's cod, wherever there is wind. Every village has them.
    const rack = (x: number, z: number, len: number, turn: number, y = G) => {
      const g = kit.group(root, x, y, z), n = Math.round(len / 0.45); g.rotation.y = turn
      for (let i = 0; i <= n; i++) { const u = (i / n - 0.5) * len; for (const s of [-1, 1]) kit.box(g, '#8a7358', 0.03, 0.62, 0.03, u, 0, s * 0.17).rotation.x = -s * 0.42 }
      for (const [h, d] of [[0.5, 0], [0.33, -0.1], [0.33, 0.1]]) { kit.box(g, '#a08a6b', len + 0.1, 0.022, 0.022, 0, h, d); for (let i = 0; i < len / 0.075; i++) kit.box(g, ['#cdb98c', '#b8a272', '#dccb9f'][(i * 7 + Math.round(h * 9)) % 3], 0.038, 0.15 + 0.04 * dice(i, h), 0.02, (i + 0.5) * 0.075 - len / 2, h - 0.17, d) }
    }
    for (const [x, z, l, t, y] of [[12.75, 2.55, 0.9, 0.1], [13.7, 6.85, 0.9, 0.1], [-10.35, 3.45, 0.9, -0.25], [-4.4, 1.65, 0.7, 1.3], [-13.75, 2.9, 0.9, 1.2], [-12.9, 4.25, 0.9, 0.05], [-18.5, 0.0, 0.5, 0.2], [0.25, 2.2, 0.8, -0.5]] as [number, number, number, number, number?][]) rack(x, z, l, t, y)
    // Cabins on poles with their feet in the sea: Svolvær, Reine and Hamnøy, Ballstad, Stamsund, Skrova.
    for (const [x, z, t, s, c] of [[10.35, 2.85, 0.1, 0.7, red], [11.05, 3.15, 0, 0.7, '#d3a03c'], [11.75, 3.2, -0.05, 0.7, red], [-11, 3.65, -0.35, 0.58, red], [-10.4, 3.9, 0, 0.58, red], [-9.8, 3.55, 0.6, 0.58, red], [-11.35, 3.1, -1.2, 0.58, '#c03a2c'], [-9.25, 3, 0.1, 0.58, red], [-8.8, 2.75, 0.7, 0.58, red], [-5.15, 1.95, -0.5, 0.6, red], [-4.05, 2.35, 0.2, 0.6, '#d3a03c'], [-0.75, 2.95, 0, 0.7, red], [-1.45, 2.75, -0.35, 0.65, '#d3a03c'], [-6.2, 1.8, 0.2, 0.75, '#d3a03c'], [13.05, 7.25, -0.3, 0.6, red], [12.75, 6.7, -1.1, 0.6, '#f3efe4']] as [number, number, number, number, string][]) cabin(root, x, z, t, s, c)
    // Houses behind them. [x, z, colour, turn, size]
    for (const [x, z, c, t, k] of [
      [13.34, 0.74, '#f3efe4', -0.3, 0.62], [13.05, 1.75, '#5f8aa5', -0.2, 0.6], [11.94, 1.21, '#d9a441', 0.1, 0.55], [10.50, 2.09, '#f3efe4', 0.1, 0.6], [9.60, 1.80, '#7d9b6a', 0, 0.45], // Svolvær
      [6.91, 1.12, '#b92f27', 0.3, 0.55], // Kabelvåg
      [-3.90, -2.30, '#f0ead9', 0.3, 0.7], [-3.02, -1.12, '#d9a441', -0.2, 0.65], [-4.42, -1.16, '#b92f27', 0.2, 0.65], [-3.14, -2.27, '#e8e1cf', 0.1, 0.65], [-3.45, -2.81, '#b92f27', 0.6, 0.6], [-4.55, -2.50, '#7d9b6a', -0.3, 0.6], [-2.54, -2.31, '#f0ead9', 0, 0.55], // Leknes
      [-1.1, -2.65, '#f0ead9', 0.3, 0.6], [-0.35, -2.35, '#b92f27', 1.2, 0.8], [0.30, -5.10, '#b92f27', 0.4, 0.65], [3.02, -1.70, '#b92f27', 1.4, 0.6],
      [-1.98, 2.14, '#f3efe4', 0.2, 0.55], [-0.21, 2.67, '#5f8aa5', -0.1, 0.5], // Stamsund
      [6.40, -4.50, '#b92f27', 0.3, 0.6], [-7.30, -2.27, '#f0ead9', 2.9, 0.55], [-6.35, -2.98, '#b92f27', 2.7, 0.45], [-7.75, -3.03, '#d9a441', 3.1, 0.4], // Hov, and Ramberg
      [-10.79, 3.07, '#f3efe4', 0.2, 0.5], [-10.10, 2.95, '#d9a441', -0.1, 0.45], // Reine
      [-13.29, 2.50, '#f3efe4', 0.2, 0.55], [-12.44, 2.94, '#d9a441', 0.1, 0.5], // Å
      [13.39, 6.36, '#d9a441', 0.1, 0.5], [13.89, 6.31, '#f3efe4', -0.2, 0.5], [-18.40, -0.75, '#b92f27', 0.3, 0.5], [-17.75, -0.80, '#f3efe4', -0.3, 0.5], [18.16, 2.91, '#b92f27', 0.3, 0.45],
    ] as [number, number, string, number, number][]) kit.house(root, c, x, z, { w: 0.62 * k * 1.15, d: 0.75 * k * 1.15, h: 0.5 * k * 1.1, y: ground(x, z), roof: '#4a4f57', turn: t })
    // Svolvær is a small town, with a quay, a tall hotel and people who have been to the shops.
    kit.box(root, '#a9a69c', 2.3, 0.2, 0.3, 11.5, 0.06, 2.8)
    for (const [x, z, w, h, d, c] of [[12.25, 2.25, 0.42, 1.25, 0.42, '#e6e3da'], [11.65, 2.25, 0.5, 0.55, 0.42, '#c98a5a'], [11.05, 2.3, 0.45, 0.42, 0.42, '#d9dfe0']] as [number, number, number, number, number, string][]) kit.block(root, c, w, h, d, x, z, { y: G, roof: '#5b626b' })
    for (const [x, z] of [[11.35, 2.75], [12.7, 2.05], [8.85, 1.65], [7.7, 1.6], [6, 1.75], [-10.3, 1.98], [-12.15, 2.95], [-4.6, 0.6], [-7.95, 1.75], [-1, 2.45], [2.6, -1.45], [6.4, -3.6], [13.2, 6.9]]) kit.lamp(root, x, z, G, 0.5)
    // The coastal ship outside Svolvær. Closer in she would be in the way of the boats that fight for the Trollfjord.
    { const g = kit.live(root, 15.9, 0.02, 4.3); vehicles.coastalShip(kit, g); g.rotation.y = 0.5; g.scale.setScalar(3.6) }
    // Skrova's lighthouse keeps an eye on the ferry.
    kit.disk(root, '#f7f4ea', 0.15, 0.75, 14.15, G, 6.6, 0.11, 14); kit.disk(root, '#c8372d', 0.137, 0.17, 14.15, G + 0.3, 6.6, 0.128, 14); kit.disk(root, kit.glow('#ffe9a8', '#dfeef2', 1.4), 0.09, 0.13, 14.15, G + 0.75, 6.6, 0.09, 12); kit.cone(root, '#c8372d', 0.13, 0.13, 14.15, G + 0.88, 6.6, 12); kit.halo(root, '#ffe2a0', 2, 14.15, G + 0.82, 6.6, { strength: 0.7 })
    for (const [x, z, h] of [[-18.75, -0.95, 0.5], [-17.6, -0.85, 0.35], [-16.7, -2.6, 0.7], [-17.1, -2.95, 0.45]]) kit.cone(root, '#7d838a', h * 0.6, h, x, 0.05, z, 6)
    for (const [x, z, t] of [[-1.1, -2.85, 0.4], [-0.1, -3.7, 2], [1.7, -0.95, 1], [2.9, -0.6, 2.6], [7.4, -3.95, 0.5], [0.9, -5.4, 1.4]]) { const g = kit.group(root, x, G, z); g.rotation.y = t; kit.ball(g, '#f6f1e6', 0.1, 0, 0.13, 0, 0.08, 0.075); kit.ball(g, '#2f2a2c', 0.04, 0.11, 0.17, 0); for (const u of [-0.05, 0.05]) kit.box(g, '#2f2a2c', 0.02, 0.08, 0.08, u, 0, 0) }
    // Skerries.
    for (const [x, z, s] of [[-1.6, 8.4, 0.35], [-8.3, 8, 0.35], [8.6, 8.4, 0.3], [1.2, 10, 0.3], [16.2, 5, 0.3], [-12, 6.8, 0.3], [-9.6, -5.6, 0.35], [2.7, 7.5, 0.4], [-5.6, 8.6, 0.35], [10.2, 5.9, 0.3], [-7.2, 4.6, 0.28], [-0.8, -9.4, 0.25], [6, -9, 0.25], [11.2, 7.4, 0.45], [-16.2, -4.2, 0.3], [-14.6, 5.9, 0.3]]) { const m = kit.ball(root, stone, s, x, 0, z, s * 0.5, s * 0.8); m.rotation.y = x; kit.ball(root, '#a7adb0', s * 0.6, x + s * 0.7, 0, z + 0.1, s * 0.3, s * 0.5) }

    // ---------- rorbu: a king builds bunks ----------
    {
      const site = kit.live(root, 8.3, 0, 2.7), posts = kit.live(site), hut = kit.live(site, 0, 0.42, 0)
      for (const u of [-0.5, 0.5]) for (const v of [-0.45, 0.15, 0.75]) kit.box(posts, '#5d4636', 0.075, 0.46, 0.075, u, -0.03, v)
      kit.box(posts, '#a8845d', 1.2, 0.06, 1.65, 0, 0.38, 0.15)
      kit.house(hut, red, 0, -0.05, { w: 0.95, d: 1.1, h: 0.58, roof: '#454a52', pitch: 0.6 })
      const rock = kit.live(site, -1.8, 0, 0.55)
      kit.ball(rock, stone, 0.75, 0, 0, 0, 0.26, 0.5); kit.box(root, '#a8845d', 0.36, 0.05, 1.7, 5.95, 0.21, 2.5)
      const upturned = kit.live(site, -1.8, 0.62, 0.45), keel = hull(upturned, 1.15, '#4a3a30', 0.2)
      keel.rotation.x = Math.PI
      const crew = ['#e0a92e', '#5c7a8c', '#c97b3b', '#6f8a55'].map((c) => man(site, 0, 0, 0, c, 0.95))
      const king = kit.person(site, 0, 0, 0, { coat: '#6b2f7a', trousers: '#3b2b4a', hair: '#c79a4b', size: 1.55 })
      kit.disk(king.head, '#e9b93c', 0.085, 0.05, 0, 0.13, 0, 0.1, 8); for (let i = 0; i < 5; i++) kit.cone(king.head, '#e9b93c', 0.022, 0.06, Math.cos(i * TAU / 5) * 0.09, 0.17, Math.sin(i * TAU / 5) * 0.09, 5)
      kit.rod(king.armR, '#8a5a34', [0.03, -0.32, 0.02], [0.03, 0.2, 0.02], 0.014); kit.ball(king.armR, '#e9b93c', 0.035, 0.03, 0.22, 0.02)
      const zs = [0, 1, 2].map(() => { const g = kit.live(site); for (const [a, b] of [[[-0.1, 0.24, 0], [0.1, 0.24, 0]], [[0.1, 0.24, 0], [-0.1, 0, 0]], [[-0.1, 0, 0], [0.1, 0, 0]]] as [V3, V3][]) kit.rod(g, '#ffffff', a, b, 0.025); return g })
      const door: V2 = [-0.25, 0.75], home = crew.map((_, i): V2 => [-1.4 - i * 0.27, 0.95 - (i % 2) * 0.06])
      const paths = home.map(([x, z], i) => along([[x, z], [-1.15, 1.1 + i * 0.03], [-0.55, 0.9], door]))
      const enter = along([[-2.4, -1], [-2.35, -0.2], [-2.3, 0.5]])
      act('rorbu', site, {
        seconds: 10,
        cues: [[0.2, () => sound.hiss({ from: 400, to: 900, dur: 1.4, vol: 0.09 })], [2.3, () => sound.tune('60:.5 67:.5 72', { bpm: 200, voice: 'brass', vol: 0.09 })], [2.9, () => sound.note(43, { voice: 'wood', vol: 0.2 })], [3.5, () => { sound.note(38, { voice: 'wood', vol: 0.25 }); sparks.burst([8.3, 0.4, 3.6], { n: 22, colors: ['#e8dcc4', '#c9b08a'], up: 0.8 }) }], ...[4.2, 4.5, 4.8, 5.1].map((s): [number, () => void] => [s, () => sound.tune('64:.3 67:.3', { bpm: 300, voice: 'wood', vol: 0.07 })]), ...[6.9, 8.3].map((s): [number, () => void] => [s, () => { sound.glide(70, 105, { dur: 0.6, type: 'sawtooth', vol: 0.07 }); sound.hiss({ from: 900, to: 400, dur: 0.6, vol: 0.05, delay: 0.65 }) }])],
        play(t) {
          const past = t > 0 && t < 9.6, gone = ramp(t, 0.05, 0.5)
          posts.scale.y = t < 2.8 ? Math.max(0.01, 1 - gone) : pop(part(t, 2.8, 3.2))
          posts.visible = posts.scale.y > 0.02
          const drop = part(t, 3.1, 3.5), snore = hold(t, 6.4, 6.9, 9.2, 9.7)
          hut.visible = t < 0.5 || t > 3.1
          hut.position.y = t > 3.1 ? 0.42 + 2.6 * (1 - drop * drop) : 0.42
          const breath = snore * Math.sin((t - 6.7) * 4.5)
          hut.scale.set(t < 0.5 ? 1 - gone : 1 + 0.05 * breath + 0.1 * boing(t, 3.5), t < 0.5 ? Math.max(0.01, 1 - gone) : 1 + 0.12 * breath - 0.25 * boing(t, 3.5), t < 0.5 ? 1 - gone : 1)
          // Sleeping under the boat, feet in the rain. Then a bed, at last.
          crew.forEach((m, i) => {
            const k = part(t, 3.9 + i * 0.3, 5.1 + i * 0.3)
            m.visible = past && t > 0.4 && k < 1
            walk(m, paths[i], k, k > 0.35 ? 0.42 : 0.24)
            m.position.y += k > 0 ? 0.09 * Math.abs(Math.sin(k * 22)) : 0
            const up = ramp(t, 3.5, 3.8)
            m.rotation.x = -1.35 * (1 - up)
            if (k === 0) m.rotation.y = 0.5 * Math.sin(t * 2 + i) * 0.2
          })
          upturned.position.y = 0.62 + 0.03 * (past ? Math.sin(t * 5) * (1 - ramp(t, 3, 3.5)) : 0)
          king.g.visible = past && t > 0.9
          const kk = ramp(t, 0.9, 2.2)
          walk(king.g, enter, kk, 0.26)
          king.walk(t * 9, kk < 1 ? 0.6 : 0)
          king.armR.rotation.x = -1.9 * hold(t, 2.2, 2.6, 2.75, 2.9)
          if (kk === 1) king.g.rotation.y = lerp(1.1, 0.6, ramp(t, 3.4, 4))
          king.head.rotation.x = -0.3 * hold(t, 2.8, 3.1, 3.6, 4)
          zs.forEach((z, i) => { const k = ((t - 6.6 - i * 0.5) / 1.6 + 5) % 1; z.visible = t > 6.6 + i * 0.5 && t < 9.5; z.position.set(-0.75 - k * 0.6, 1.1 + k * 0.75, 0.5); z.scale.setScalar(0.5 + 0.9 * k); z.rotation.z = -0.2 })
        },
        focus: 0.2, look: [-0.8, 1, -0.4],
      })
    }

    // ---------- the fishery ----------
    {
      const bay = kit.live(root, 13.1, 0, 4.3), D = 5
      const boats = Array.from({ length: D }, (_, i) => {
        const g = kit.live(bay), roll = kit.live(g)
        hull(roll, 1.15, i % 2 ? '#3f3029' : '#54392a', 0.17, 0.26)
        kit.rod(roll, '#8a6a48', [0.05, 0.05, 0], [0.05, 1.25, 0], 0.022)
        const sail = kit.live(roll, 0.08, 1.2, 0)
        const cloth = kit.box(sail, '#fbf3e0', 0.02, 0.86, 0.72, 0, -0.88, 0); cloth.name = 'sail'
        kit.rod(sail, '#8a6a48', [0, 0, -0.4], [0, 0, 0.4], 0.018)
        sail.rotation.y = 0.95
        const crew = man(roll, -0.33, 0.1, 0, ['#e0a92e', '#c97b3b', '#5c7a8c', '#d8573c', '#6f8a55'][i], 0.95)
        crew.rotation.y = Math.PI / 2
        const heap = kit.live(roll, 0.12, 0.13, 0)
        for (let k = 0; k < 7; k++) { const f = kit.ball(heap, k % 2 ? '#8b8650' : '#e6dfc4', 0.15, (dice(k, i) - 0.5) * 0.45, 0.02 + (k % 3) * 0.05, (dice(i, k) - 0.5) * 0.16, 0.055, 0.05); f.rotation.y = dice(k, 5) * 3 }
        return { g, roll, sail, crew, heap }
      })
      const rest: V2[] = [[-1.35, -0.3], [-0.5, -0.75], [0.45, -0.75], [1.35, -0.55], [0, 0.2]]
      const lanes = rest.map(([x, z], i) => along([[x, z], [x * 0.9 - 0.4, z + 0.7], [-1.5 + (i - 2) * 0.95, 1.2 + (i % 2) * 0.7], [-2.5 + (i - 2) * 1.05, 1.35 + (i % 2) * 0.85]]))
      const fish = Array.from({ length: 10 }, (_, i) => ({ f: cod(bay, 0, 0, 0, 1.15), at: 2.9 + i * 0.34, b: i % D }))
      const slap = cod(bay, 0, 0, 0, 1.5)
      act('fishery', bay, {
        seconds: 10,
        cues: [[0.2, () => sound.hiss({ from: 300, to: 1100, dur: 1.4, vol: 0.12 })], [0.3, () => sound.tune('55 60:.5 62:.5 64 60 67:2', { bpm: 210, voice: 'organ', vol: 0.1 })], ...fish.flatMap(({ at }, i): [number, () => void][] => [[at, () => sound.hiss({ from: 1500, to: 500, dur: 0.2, vol: 0.09 })], [at + 0.55, () => sound.note(50 + (i % 5) * 2, { voice: 'wood', vol: 0.12 })]]), [7, () => { sound.glide(500, 160, { dur: 0.25, vol: 0.12 }); sound.note(45, { voice: 'wood', vol: 0.22 }) }], [7.6, () => sound.tune('67:.5 64:.5 60', { bpm: 220, voice: 'brass', vol: 0.07 })]],
        idle(t) { boats.forEach((b, i) => { b.roll.rotation.x = 0.05 * Math.sin(t * 1.3 + i) }) },
        play(t) {
          const go = ramp(t, 0.5, 2.8), back = ramp(t, 8, 9.7), k = go * (1 - back), up = hold(t, 0.1, 0.7, 2.6, 3)
          boats.forEach((b, i) => {
            const v = lanes[i].getPointAt(k), d = lanes[i].getTangentAt(k)
            const load = fish.filter((f) => f.b === i && t > f.at + 0.55).length / 2 * (t < 9.6 ? 1 : 0)
            b.g.position.set(v.x, -0.045 * load, v.z)
            const away = -Math.atan2(d.z, d.x), face = 0.12 * (i - 2)
            b.g.rotation.y = lerp(lerp(face, away, hold(t, 0.4, 1, 2.4, 3)), 0, 0)
            b.roll.rotation.x = 0.05 * Math.sin(t * 1.3 + i) + 0.12 * go * Math.sin(t * 3 + i)
            b.sail.scale.y = 0.12 + 0.88 * Math.max(up, hold(t, 7.8, 8.2, 9.4, 9.8))
            b.heap.visible = load > 0; b.heap.scale.setScalar(Math.max(0.01, 0.6 + load * 0.55))
            b.crew.position.y = 0.1 + 0.13 * load + 0.08 * Math.abs(Math.sin(t * 7 + i)) * hold(t, 3, 3.3, 6, 6.5)
            b.crew.rotation.z = i === 2 ? 1.1 * hold(t, 7, 7.15, 7.5, 7.9) : 0
          })
          fish.forEach(({ f, at, b }, i) => {
            const q = part(t, at, at + 0.55), to = boats[b].g.position
            f.visible = q > 0 && q < 1
            f.position.set(to.x + (1 - q) * (i % 2 ? 0.9 : -0.9), -0.1 + 0.4 * q + 1.5 * hop(q, 0, 1), to.z + (1 - q) * 0.6)
            f.rotation.set(0, i % 2 ? Math.PI : 0, 1 - 2.2 * q)
          })
          // The last one aims for the skipper.
          const q = part(t, 6.4, 7), fall = part(t, 7, 7.5), s = boats[2].g.position
          slap.visible = t > 6.4 && t < 7.5
          slap.position.set(s.x - 0.33 + (1 - q) * 1.6 - fall * 0.8, -0.1 + 0.75 * q + 1 * hop(q, 0, 1) + 0.5 * hop(fall, 0, 1) - 0.8 * fall, s.z + 0.15 + 0.4 * (1 - q) + 0.5 * fall)
          slap.rotation.set(fall * 6, Math.PI, 0.9 - 1.7 * q + fall * 5)
        },
        focus: 0.26, look: [-1.9, 0.4, 1.4],
      })
    }

    // ---------- the battle of Trollfjord ----------
    {
      const fjord = kit.live(root, FX, 0, -1.4)
      const steamer = (x: number, z: number, turn: number, c: string) => {
        const g = kit.live(fjord, x, 0, z)
        g.rotation.y = turn
        hull(g, 1.5, c, 0.15, 0.09)
        kit.box(g, '#f0e6d2', 0.5, 0.2, 0.24, -0.1, 0.14, 0); kit.box(g, kit.window, 0.42, 0.07, 0.26, -0.1, 0.22, 0)
        kit.disk(g, '#26282e', 0.075, 0.5, 0.02, 0.32, 0); kit.disk(g, '#c8402f', 0.08, 0.1, 0.02, 0.66, 0)
        kit.rod(g, '#8a6a48', [0.48, 0.1, 0], [0.48, 0.85, 0], 0.018)
        const master = man(g, -0.5, 0.17, 0, '#27304a', 0.95, '#1c2234')
        return { g, master }
      }
      const big = steamer(0.05, 0, 0.25, '#2f3440'), second = steamer(0.1, -1.9, -2.7, '#3a3032')
      const mist = kit.glass('#ffffff', 0.6), steam = Array.from({ length: 8 }, () => { const p = kit.live(fjord); kit.ball(p, mist, 0.2); kit.ball(p, mist, 0.14, 0.16, 0.08, 0.05); return p })
      const rope = [-1, 1].map((s) => { const g = kit.live(fjord, s * 1.05, 0.16, 0.75); kit.rod(g, '#d9b878', [0, 0, 0], [-s * 1.05, 0, 0], 0.03); for (let i = 0; i < 4; i++) kit.ball(g, i % 2 ? '#f3efe4' : '#e4553d', 0.075, -s * (0.12 + i * 0.27), 0, 0); return g })
      const N = 7, fleet = Array.from({ length: N }, (_, i) => {
        const g = kit.live(fjord)
        hull(g, 0.95, i % 2 ? '#6d4a33' : '#8a5a38', 0.19, 0.28)
        for (const x of [-0.18, 0.16]) { const m = man(g, x, 0.06, 0, ['#e0a92e', '#d8573c', '#5c7a8c'][(i + (x > 0 ? 1 : 0)) % 3], 0.95); m.rotation.y = Math.PI / 2 }
        const oars = kit.live(g, 0, 0.17, 0)
        for (const s of [-1, 1]) for (const x of [-0.12, 0.14]) kit.rod(oars, '#d9b98a', [x, 0, s * 0.1], [x - 0.05, -0.1, s * 0.48], 0.014)
        return { g, oars }
      })
      const leap = Array.from({ length: 6 }, (_, i) => cod(fjord, 0, 0, 0, 1 + (i % 2) * 0.2))
      const line = (i: number): V2 => [(i % 4) * 0.62 - 0.93 + (i > 3 ? 0.31 : 0), 1.45 + (i > 3 ? 0.75 : 0)]
      act('trollfjord', fjord, {
        seconds: 10,
        cues: [[0.2, () => sound.note(45, { voice: 'brass', dur: 1, vol: 0.14 })], ...[0.8, 1.4, 2, 2.6].map((s): [number, () => void] => [s, () => sound.note(48, { voice: 'wood', vol: 0.14 })]), [3, () => sound.hiss({ from: 3000, to: 1200, dur: 1.8, vol: 0.16 })], [4.2, () => sound.tune('48:.5 48:.5 48:.5 53:.5', { bpm: 170, voice: 'brass', vol: 0.09 })], [5.3, () => { sound.note(36, { voice: 'wood', vol: 0.3 }); sound.glide(900, 200, { dur: 0.3, vol: 0.12 }); splash(FX, -0.6, 34) }], [5.8, () => sound.tune('60:.5 65:.5 69:.5 72:2', { bpm: 190, voice: 'brass', vol: 0.1 })], [7.6, () => sound.glide(420, 240, { dur: 0.7, vol: 0.09, type: 'square' })]],
        idle(t) { steam.forEach((p, i) => { const k = (t * 0.25 + i / 3) % 1; p.visible = i < 3; p.position.set(0.05 + k * 0.5, 0.8 + k * 1.1, -0.1 * k); p.scale.setScalar(0.35 + 0.9 * k * (1 - k * 0.6)) }) },
        play(t) {
          const on = t > 0.1 && t < 9.7, broke = t > 5.3
          rope.forEach((g, i) => { g.visible = on; g.scale.x = pop(part(t, 0.1, 0.6)) || 0.01; const s = i ? 1 : -1, a = ramp(t, 5.3, 5.9); g.position.z = 0.75 + 0.06 * Math.sin(t * 9) * hold(t, 3, 3.2, 5.2, 5.3) - 0.25 * hold(t, 3.4, 5.2, 5.3, 5.4); g.rotation.y = s * 1.5 * a; g.position.y = 0.16 - 0.3 * ramp(t, 7, 9) })
          fleet.forEach(({ g, oars }, i) => {
            const [x, z] = line(i), row = ramp(t, 0.6 + (i % 3) * 0.15, 3), heave = broke ? 0 : 0.14 * Math.abs(Math.sin((t - 3) * 3.4)) * hold(t, 3, 3.4, 5.1, 5.3), rush = ramp(t, 5.3 + (i > 3 ? 0.35 : 0) + (i % 2) * 0.15, 7.4 + (i % 3) * 0.2)
            const deep = -3.5 + (i % 4) * 0.75 + (i > 3 ? 1 : 0), side = (i % 2 ? 0.42 : -0.42) * (1 - 0.1 * i)
            g.visible = on
            g.position.set(lerp(x * 1.7, x, row) + (side - x) * ramp(rush, 0, 0.45), 0.02 * Math.sin(t * 4 + i), lerp(z + 2.7, z, row) - heave + (deep - z) * rush)
            g.rotation.y = Math.PI / 2 + 0.12 * Math.sin(i * 3)
            oars.rotation.y = 0.45 * Math.sin(t * 9 + i) * (t < 8 ? 1 : 0)
            oars.rotation.x = 0; oars.scale.y = t > 7.8 ? -2.4 * ramp(t, 7.8, 8.2) || 1 : 1
          })
          // Steam at the rowers, for all the good it does.
          steam.forEach((p, i) => {
            const k = (t * 0.9 + i / 8) % 1, hot = t > 3 && t < 5.4
            p.visible = t === 0 ? i < 3 : hot || i < 3
            if (hot) { p.position.set(lerp(0, (i % 4) * 0.6 - 0.9, k), 0.5 + 0.5 * hop(k, 0, 1), k * 1.7 + 0.1); p.scale.setScalar(0.4 + 1.1 * k) }
            else { const q = (t * 0.25 + i / 3) % 1; p.position.set(0.05 + q * 0.5, 0.8 + q * 1.1, -0.1 * q); p.scale.setScalar(0.35 + 0.9 * q * (1 - q * 0.6)) }
          })
          const push = hold(t, 5.3, 6.2, 9, 9.7)
          big.g.position.set(0.05 + 0.75 * push, 0, 0.05 * push); big.g.rotation.set(0.35 * boing(t, 5.3, 9, 1.5), 0.25 + 1.15 * push, 0)
          big.master.position.y = 0.17 + 0.16 * Math.abs(Math.sin(t * 11)) * hold(t, 2.6, 2.9, 8.8, 9.2)
          second.g.rotation.x = 0.25 * boing(t, 6.4, 8, 1.5)
          second.g.position.x = 0.1 - 0.75 * push; second.g.rotation.y = -2.7 + 1.1 * push
          leap.forEach((f, i) => { const at = 6.4 + i * 0.32, q = part(t, at, at + 0.7); f.visible = q > 0 && q < 1; f.position.set((i % 3) * 0.5 - 0.5, -0.15 + 1.1 * hop(q, 0, 1), -0.2 - i * 0.4); f.rotation.set(0, i % 2 ? Math.PI : 0, 1.2 - 2.4 * q) })
        },
        focus: 0.24, look: [0, 0.4, 0.4],
      })
    }

    // ---------- Borg ----------
    {
      const hall = kit.live(root, 2.3, G, -2.6), L = 2.25, n = 14
      hall.rotation.y = Math.PI - 0.12; hall.scale.setScalar(0.88) // the door and the ship are on the inlet, which opens to the north-west
      const shell = kit.live(hall) // the house by itself: it has to sink into the field and come up again
      const pos: number[] = [], col: number[] = [], wall = new T.Color('#7a5638'), roof = new T.Color('#4f4336')
      const at = (i: number) => { const u = (i / n) * 2 - 1, k = 1 - 0.3 * u * u; return { x: u * L, w: 0.52 * k, e: 0.36, r: 1.02 * (1 - 0.14 * u * u) } }
      const quad = (c: T.Color, k: number, ...q: V3[]) => { for (const v of [q[0], q[1], q[2], q[0], q[2], q[3]]) { pos.push(...v); col.push(c.r * k, c.g * k, c.b * k) } }
      for (let i = 0; i < n; i++) {
        const a = at(i), b = at(i + 1), k = 0.9 + 0.2 * dice(i, 2)
        for (const s of [1, -1]) {
          const w: V3[] = [[a.x, 0, s * a.w], [b.x, 0, s * b.w], [b.x, b.e, s * b.w], [a.x, a.e, s * a.w]], r: V3[] = [[a.x, a.e - 0.06, s * (a.w + 0.1)], [b.x, b.e - 0.06, s * (b.w + 0.1)], [b.x, b.r, 0], [a.x, a.r, 0]]
          if (s > 0) { quad(wall, k, ...w); quad(roof, k, ...r) } else { quad(wall, k, ...(w.reverse() as V3[])); quad(roof, k, ...(r.reverse() as V3[])) }
        }
      }
      kit.mesh(shell, kit.colored(pos, col), '#ffffff')
      for (const s of [-1, 1]) {
        const e = at(s > 0 ? n : 0), g = kit.cut(shell, '#6d4c33', [[-e.w, 0], [e.w, 0], [e.w, e.e], [0, e.r], [-e.w, e.e]], 0.06, e.x, 0, 0)
        g.rotation.y = Math.PI / 2
        kit.tube(shell, '#8a6238', [[e.x, e.r - 0.05, 0], [e.x + s * 0.13, e.r + 0.12, 0], [e.x + s * 0.12, e.r + 0.3, 0], [e.x + s * 0.24, e.r + 0.34, 0]], 0.035)
      }
      const fire = kit.glow('#ff9a3c', '#3b2a20')
      for (const x of [-1.5, -0.9, 1, 1.6]) kit.box(shell, fire, 0.12, 0.14, 0.03, x, 0.14, at((x / L + 1) * n / 2).w)
      kit.box(shell, '#a57a4c', 0.44, 0.44, 0.08, 0.1, 0, 0.5); kit.box(shell, fire, 0.3, 0.36, 0.03, 0.1, 0, 0.54)
      const leaf = kit.live(shell, -0.05, 0, 0.56); kit.box(leaf, '#5c3d28', 0.3, 0.36, 0.03, 0.15, 0, 0)
      const smoke = [0, 1, 2].map(() => { const p = kit.live(shell); kit.ball(p, '#e9e6df', 0.13); return p })
      const ship = kit.live(hall, -0.3, -G, 2.3), body = kit.live(ship)
      hull(body, 1.9, '#5b3b26', 0.11, 0.26)
      kit.rod(body, '#8a6a48', [0, 0.05, 0], [0, 1.5, 0], 0.028)
      for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const d = kit.disk(body, i % 2 ? '#d9a53c' : '#a5322a', 0.085, 0.02, -0.5 + i * 0.2, 0.24, s * 0.2, 0.085, 12); d.rotation.x = Math.PI / 2 }
      kit.tube(body, '#8a6238', [[0.95, 0.6, 0], [1.02, 0.85, 0], [1.15, 0.92, 0]], 0.04)
      const sail = kit.live(body, 0, 1.42, 0); sail.rotation.y = 0.9
      for (let i = 0; i < 6; i++) kit.box(sail, i % 2 ? '#f3e9d2' : '#b0392e', 0.02, 0.8, 0.17, 0, -0.82, -0.425 + i * 0.17)
      kit.rod(sail, '#8a6a48', [0, 0, -0.55], [0, 0, 0.55], 0.02)
      const chief = kit.person(hall, 0, 0, 0, { coat: '#2f5d7c', hair: '#c9773a', size: 1.35 }), wife = kit.person(hall, 0, 0, 0, { coat: '#b5482f', hair: '#e2bd6a', size: 1.25 })
      kit.cone(wife.g, '#b5482f', 0.15, 0.3); kit.ball(chief.head, '#c9773a', 0.06, 0, 0.01, 0.06, 0.07)
      const post = (p: T.Object3D) => { const g = kit.live(p); kit.box(g, '#b98238', 0.1, 0.72, 0.1); for (const y of [0.12, 0.3, 0.48]) kit.box(g, '#e9b93c', 0.115, 0.05, 0.115, 0, y, 0); kit.ball(g, '#e9b93c', 0.085, 0, 0.76, 0); return g }
      const seat = post(hall), herd = man(hall, 0, 0, 0, '#7a8a55', 1, '#6b4a35')
      const down = along([[0.1, 0.65], [0.02, 1.1], [-0.12, 1.6], [-0.2, 2.05]]), sea = along([[-0.3, 2.3], [-0.7, 3], [-0.6, 4], [-1.3, 5.2]])
      // 1981: the same ground, a thousand years later. Half of it is ploughed already, two furrows follow the tractor. All of it seen from -z.
      const field = kit.live(hall), F = 1.95; kit.box(field, '#b7a558', 2 * F + 0.2, 0.03, 1.3)
      const furrow = (p: T.Object3D, z: number, w: number) => { for (const [d, c] of [[0, '#5a3d29'], [0.07, '#6f4c33']] as const) { const m = kit.box(p, c, w, 0.09, 0.09, -w / 2, -0.03, z + d); m.rotation.x = Math.PI / 4 } }
      for (const z of [0.12, 0.27, 0.42]) furrow(field, z, 0.001 + 2 * F), (field.children.slice(-2).forEach((m) => (m.position.x = 0)))
      const fresh = kit.live(field, F, 0, 0); for (const z of [-0.18, -0.03]) furrow(fresh, z, 2 * F)
      const tractor = kit.live(field), wheel = (x: number, z: number, r: number) => { const g = kit.live(tractor, x, r, z); for (const [c, q, w] of [['#26262b', r, 0.09], ['#e8d9a8', r * 0.55, 0.1]] as const) kit.disk(g, c, q, w, 0, -w / 2, 0, q, 14).rotation.set(0, 0, 0); g.rotation.x = Math.PI / 2; for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; kit.box(g, '#8a7c50', 0.03, 0.11, 0.03, Math.cos(a) * r * 0.36, -0.055, Math.sin(a) * r * 0.36) } return g }
      kit.box(tractor, '#c8362b', 0.42, 0.16, 0.2, 0.2, 0.2, 0); kit.box(tractor, '#f3efe4', 0.02, 0.1, 0.16, 0.415, 0.22, 0); kit.rod(tractor, '#3a3a40', [0.25, 0.34, 0.05], [0.25, 0.55, 0.05], 0.018)
      kit.box(tractor, '#c8362b', 0.26, 0.08, 0.36, -0.12, 0.3, 0); for (const x of [-0.22, 0.04]) for (const z of [-0.14, 0.14]) kit.rod(tractor, '#3a3a40', [x, 0.36, z], [x, 0.72, z], 0.014); kit.box(tractor, '#c8362b', 0.34, 0.035, 0.36, -0.09, 0.72, 0)
      const wheels = [-0.21, 0.21].flatMap((z) => [wheel(-0.12, z, 0.2), wheel(0.32, z * 0.85, 0.12)])
      for (const z of [-0.14, 0.02]) { kit.rod(tractor, '#4b515c', [-0.3, 0.2, z], [-0.62, 0.16, z], 0.02); kit.cut(tractor, '#aeb9c4', [[-0.66, 0.15], [-0.5, 0.15], [-0.44, 0], [-0.56, 0]], 0.03, 0, 0, z) }
      const farmer = kit.person(field, 0, 0, 0, { coat: '#3f6fa8', hat: '#8a4a32', size: 1.2 }), finds = [0, 1].map((i) => { const g = kit.live(field); kit.cut(g, i ? '#c98a4b' : kit.glow('#7fe6d6', '#3fc4b6', 0.8), i ? [[-0.12, -0.08], [0.02, -0.12], [0.13, 0.02], [0.05, 0.12], [-0.1, 0.09]] : [[-0.09, -0.1], [0.08, -0.06], [0.1, 0.1], [-0.02, 0.15]], 0.035); if (i) for (const y of [-0.02, 0.05]) kit.box(g, '#6f4426', 0.16, 0.018, 0.045, 0, y, 0.0175); return g })
      const eye = kit.live(hall), S0 = 6, PACE = 1.12, at2 = (s: number) => S0 + s / PACE, soil = (n: number) => { for (let i = 0; i < 6; i++) { const v = hall.localToWorld(new T.Vector3(-1.9 + i * 0.76, 0.1, -0.4)); sparks.burst([v.x, v.y, v.z], { n, colors: ['#5a3d29', '#6f4c33', '#8db560'], up: 1.5, speed: 0.7 }) } }
      act('borg', hall, {
        seconds: 15,
        cues: [[0.2, () => sound.glide(220, 70, { dur: 0.7, type: 'sawtooth', vol: 0.05 })], ...Array.from({ length: 9 }, (_, i): [number, () => void] => [0.8 + i * 0.2, () => sound.note(33 + (i % 2) * 2, { voice: 'wood', dur: 0.12, vol: 0.12 })]), [1.95, () => sound.tune('88:.5 95:1', { bpm: 260, voice: 'glass', vol: 0.12 })], [2.5, () => { const v = finds[0].getWorldPosition(new T.Vector3()); sparks.burst([v.x, v.y, v.z], { n: 14, colors: ['#bff7ee', '#ffffff', '#ffe9a8'], up: 0.7, speed: 0.6 }) }], [3.8, () => { soil(7); sound.hiss({ from: 200, to: 500, dur: 1.1, vol: 0.2 }); sound.glide(55, 130, { dur: 1.1, type: 'sawtooth', vol: 0.07 }) }], [4.7, () => sound.note(38, { voice: 'wood', vol: 0.25 })], [at2(0.3), () => sound.glide(120, 260, { dur: 0.5, type: 'sawtooth', vol: 0.05 })], [at2(0.6), () => sound.tune('50 57 55 53 50 57:2', { bpm: 170, voice: 'organ', vol: 0.12 })], [at2(4.1), () => sound.note(43, { voice: 'wood', vol: 0.22 })], [at2(4.6), () => sound.hiss({ from: 300, to: 1000, dur: 1.4, vol: 0.12 })], [at2(5), () => sound.tune('50:.5 53:.5 57 62:2', { bpm: 170, voice: 'brass', vol: 0.09 })], [at2(7.6), () => { sound.hiss({ from: 1600, to: 400, dur: 0.4, vol: 0.18 }); const v = hall.localToWorld(new T.Vector3(-2.1, 0, 5.9)); splash(v.x, v.z, 28) }], [at2(8.2), () => sound.tune('62:.5 64:.5 69', { bpm: 200, vol: 0.09 })]],
        idle(t) { ship.rotation.x = 0.03 * Math.sin(t * 1.2); smoke.forEach((p, i) => { const k = (t * 0.2 + i / 3) % 1; p.position.set(-0.6 + 0.4 * k, 1 + k, 0); p.scale.setScalar(0.3 + k * (1.2 - k * 0.8)) }) },
        play(t) {
          // 1981. The house is gone, and he only wants to plough.
          const s = Math.max(0, (t - S0) * PACE), gone = ramp(t, 0.1, 0.8) * (1 - pop(part(t, 3.8, 4.7))), now = Math.min(pop(part(t, 0.5, 0.85)), 1 - part(t, 3.85, 4.3)), drive = part(t, 0.7, 3), x = lerp(F - 0.35, -F + 0.55, drive)
          shell.position.y = -1.55 * gone; shell.rotation.z = 0.012 * Math.sin(t * 40) * hold(t, 3.8, 3.9, 4.4, 4.7); shell.visible = gone < 0.99
          field.visible = t > 0.3 && t < 4.7; field.position.y = -0.12 * (1 - hold(t, 0.3, 0.7, 4, 4.6))
          tractor.position.set(x, 0.03 + 0.012 * Math.sin(t * 30) * (drive < 1 ? 1 : 0), -0.1); tractor.rotation.y = Math.PI; tractor.scale.setScalar(Math.max(0.01, 1.15 * now)); wheels.forEach((w, i) => (w.rotation.y = -((F - x) / (i % 2 ? 0.12 : 0.2))))
          fresh.scale.x = Math.max(0.001, (F - x - 0.5) / (2 * F)); fresh.visible = F - x > 0.5
          // Something shines behind the plough. He climbs down to look.
          finds.forEach((g, i) => { const k = pop(part(t, 1.95 + i * 0.35, 2.35 + i * 0.35)); g.visible = k > 0 && t < 4.3; g.scale.setScalar(Math.max(0.01, 1.5 * k * (1 - part(t, 3.9, 4.3)))); g.position.set(0.8 - i * 0.5, 0.05 + 0.55 * k + 0.03 * Math.sin(t * 4 + i), -0.2); g.rotation.set(0, Math.PI + 0.35 * Math.sin(t * 2.4 + i), 0.2 * Math.sin(t * 3 + i)) })
          const off = part(t, 2.75, 3.2), wow = hold(t, 3.15, 3.35, 3.9, 4.1)
          farmer.g.scale.setScalar(Math.max(0.01, 1.2 * now)); farmer.g.position.set(off ? lerp(x + 0.1, -0.1, off) : x + 0.1, off ? lerp(0.32, 0.03, ramp(off, 0, 0.5)) : 0.33, off ? lerp(-0.1, -0.42, ramp(off, 0, 0.4)) : -0.1); farmer.g.rotation.y = off ? lerp(-Math.PI / 2, 2.4, part(off, 0, 0.4)) : -Math.PI / 2
          farmer.walk(t * 11, off > 0 && off < 1 ? 0.8 : 0); farmer.armL.rotation.z = -2.5 * wow; farmer.armR.rotation.z = 2.5 * wow; farmer.armL.rotation.x = farmer.armR.rotation.x = off ? 0 : -1.1
          const round = ramp(t, 4.9, 8.2); eye.position.set(lerp(0, -0.3, round), lerp(0.45, 1, round), lerp(0, 1.4, round) + 2.4 * hold(t, 9.8, 11.8, 14, 15))
          const afloat = t < 0.5 ? 1 - part(t, 0.1, 0.5) : pop(part(t, 5.2, 5.7)); ship.scale.setScalar(Math.max(0.01, afloat))
          // A thousand years earlier, on the other side.
          const on = s > 0.4 && s < 9.7
          leaf.rotation.y = -1.9 * hold(s, 0.1, 0.5, 9.4, 9.8)
          smoke.forEach((p, i) => { const k = (t * 0.2 + i / 3) % 1; p.position.set(-0.6 + 0.4 * k, 1 + k, 0); p.scale.setScalar((0.3 + k * (1.2 - k * 0.8)) * Math.max(0.01, 1 - 0.98 * hold(s, 4, 6, 9, 9.7) - gone)) })
          const sailing = ramp(s, 4.8, 7.6), v = sea.getPointAt(sailing), d = sea.getTangentAt(sailing), end = ramp(s, 9.3, 9.7)
          ship.position.set(lerp(v.x, -0.3, end), -G, lerp(v.z, 2.3, end)); ship.rotation.set(0.03 * Math.sin(s * 1.2) + 0.06 * Math.sin(s * 3) * hold(s, 4.8, 5.2, 7.4, 8), lerp(0, -Math.atan2(d.z, d.x), hold(s, 4.8, 5.4, 9.2, 9.6)), 0)
          sail.scale.y = 0.14 + 0.86 * hold(s, 4.3, 4.9, 9, 9.5)
          const aboard = s > 4.1
          ;[chief, wife].forEach((p, i) => {
            const k = part(s, 0.7 + i * 0.7, 3.4 + i * 0.7)
            p.g.visible = on && k > 0
            walk(p.g, down, k, 0)
            p.walk(s * 9, k < 1 ? 0.6 : 0)
            if (k === 1) { p.g.position.set(...ship.localToWorld(new T.Vector3(i ? -0.38 : 0.35, 0.2, 0)).toArray()); hall.worldToLocal(p.g.position); p.g.rotation.y = ship.rotation.y + (i ? 1.2 : 0.7) }
          })
          chief.armL.rotation.x = chief.armR.rotation.x = -2.6 * hold(s, 0.8, 1, 3.4, 3.6) - 2.6 * hold(s, 6.9, 7.2, 7.4, 7.6)
          wife.armR.rotation.z = 2.4 * hold(s, 5, 5.3, 6.4, 6.7) * (1 + 0.15 * Math.sin(s * 12))
          // The carved post: on his shoulder, on board, and overboard, to choose the new home.
          const fly = part(s, 7.2, 7.7), c = chief.g.position
          seat.visible = on && s > 0.7
          seat.rotation.set(0, chief.g.rotation.y, fly > 0 ? lerp(1.57, 5.6, fly) : 1.57)
          seat.position.set(c.x + 0.4, c.y + 0.78, c.z)
          if (aboard && s < 7) seat.position.set(c.x + 0.25, c.y + 0.32, c.z)
          if (fly > 0) seat.position.set(lerp(c.x, -2.1, fly), lerp(c.y + 0.8, -G - 0.15, fly) + 0.9 * hop(fly, 0, 1) + (fly === 1 ? 0.07 * Math.sin(s * 4) : 0), lerp(c.z, 5.9, fly))
          herd.visible = on && s > 5; herd.position.set(0.5, 0, 0.9); herd.rotation.z = 0.15 * Math.sin(s * 6) * hold(s, 5, 5.3, 8.5, 9); herd.rotation.y = 0.6
          herd.scale.setScalar(Math.max(0.01, pop(part(s, 5, 5.3)) || 0.01))
        },
        // The field from the road; then round the end of the house to the water, a thousand years back.
        walk: [[0, 0, 46, 0.62], [4.9, 0, 46, 0.62], [8.3, 170, 46, 0.7], [9.8, 170, 46, 0.7], [11.8, 170, 46, 0.82]],
        focus: 0.26, look: eye, photo: at2(5.6),
      })
    }

    // ---------- how the wall was made ----------
    {
      const ages = kit.live(root, 0.2, 0, -1.4), old = kit.live(ages), ice = kit.live(ages)
      ages.scale.set(1.42, 1, 0.85)
      for (const [x, z, r, h] of [[-8.6, 1, 3.6, 7], [-3.6, -0.7, 4.3, 6.6], [0.7, 0.6, 4, 7], [4, -0.8, 3.7, 6.4], [8, -0.8, 4, 7.8], [11, -0.6, 3, 6.4], [-5.6, -2.4, 3, 4.6]]) kit.hill(old, x, z, r, h, { colors: ['#86a35c', '#93a86a', '#a0ad7c', '#a9b08c'], rough: 0.02, seed: x })
      const slab = (y: number, k: number, c: string, h: number) => kit.area(ice, c, ([[-11, 1.4], [-8, 4], [-3, 3.6], [0.4, 4.3], [3.5, 3.6], [6, 4.1], [9.5, 3.2], [11.6, 0.4], [9.4, -3.2], [4, -5.6], [-3, -5.8], [-9.8, -3.2]] as V2[]).map(([x, z]): V2 => [x * k + 0.6, z * k]), { y, h })
      slab(0, 1, '#a9d6e8', 3.2); slab(3.2, 0.95, '#c8e8f2', 2.6); slab(5.8, 0.88, '#e4f4f9', 1.5); slab(7.3, 0.8, '#ffffff', 0.5)
      for (let i = 0; i < 16; i++) { const a = 0.2 + i * 0.18; kit.box(ice, '#7fb9d4', 0.06, 2.6, 0.06, 0.8 + Math.cos(a) * 9.4, 0.3, Math.sin(a) * 3.7) }
      act('wall', ages, {
        seconds: 9.5, solo: true, // the ice covers all the others
        cues: [[0.2, () => sound.tune('55 62 67', { bpm: 130, voice: 'organ', vol: 0.09 })], [2.3, () => sound.hiss({ from: 250, to: 90, dur: 2.2, vol: 0.2 })], [4.2, () => sound.glide(90, 40, { dur: 0.7, type: 'sawtooth', vol: 0.09 })], [5.1, () => sound.glide(120, 45, { dur: 0.5, type: 'sawtooth', vol: 0.09 })], [5.6, () => sound.hiss({ from: 700, to: 2200, dur: 2.4, vol: 0.1 })], [8, () => { sound.tune('60:.5 67:.5 72:.5 76:2', { bpm: 170, voice: 'glass', vol: 0.1 }); for (const [x, , z] of [[-11.3, 0, -1], [6.3, 0, 0.1], [12.3, 0, -2.5]]) sparks.burst([x, 6.3, z], { n: 14, colors: ['#ffffff', '#dff4ff'], up: 1.2 }) }]],
        play(t) {
          const grow = ramp(t, 0.2, 1.4), cold = hold(t, 2.2, 4, 5.4, 8.2)
          old.visible = t > 0.2 && t < 4.6; old.scale.y = Math.max(0.01, grow)
          ice.visible = cold > 0.01; ice.scale.set(1 + 0.012 * Math.sin(t * 13) * hold(t, 4, 4.2, 5.2, 5.4), Math.max(0.01, cold), 0.92 + 0.08 * cold)
        },
        focus: 0.95, look: [0.5, 2.2, 1.5],
      })
    }

    // ---------- the goat ----------
    {
      const goat = kit.live(root, 10.9, 0, 0.1); goat.scale.setScalar(1.22)
      const stack = (x: number, z: number, r: number, h: number, top: number, seed: number) => {
        const pos: number[] = [], col: number[] = [], rows = 6, n = 9, c = new T.Color()
        const at = (i: number, j: number): V3 => { if (i > rows) return [x, h, z]; const k = i / rows, a = ((j % n) / n) * TAU, w = lerp(r, top, k ** 0.8) * (0.8 + 0.4 * dice(seed * 3, j % n)) * (0.86 + 0.28 * dice(i, (j % n) + seed)); return [x + Math.cos(a) * w, k * h * (i && i < rows ? 0.94 + 0.12 * dice(j % n, i * 3 + seed) : 1), z + Math.sin(a) * w] }
        for (let i = 0; i <= rows; i++) for (let j = 0; j < n; j++) for (const q of [[at(i, j), at(i + 1, j), at(i, j + 1)], [at(i, j + 1), at(i + 1, j), at(i + 1, j + 1)]]) {
          c.set(i === 0 ? '#7f8c66' : dice(j, i + seed) > 0.5 ? '#8a8f96' : '#777d86').multiplyScalar(0.9 + 0.25 * dice(i, j))
          for (const v of q) { pos.push(...v); col.push(c.r, c.g, c.b) }
        }
        kit.mesh(goat, kit.colored(pos, col), '#ffffff')
      }
      stack(0, 0, 1.3, 2.35, 0.5, 1); stack(-0.42, 0, 0.72, 3.5, 0.15, 2); stack(0.5, 0, 0.62, 3.02, 0.16, 3); stack(0.62, 0.5, 0.6, 1.3, 0.12, 4); stack(-0.5, 0.5, 0.52, 1.5, 0.1, 5)
      const A = new T.Vector3(-0.42, 3.5, 0), B = new T.Vector3(0.5, 3.02, 0)
      const hero = kit.person(goat, A.x, A.y, A.z, { coat: '#ff7a2f', trousers: '#2f4f7a', hat: '#ffd23f', size: 1.25, turn: 0.5 })
      const billy = kit.live(goat), legs = [[-0.13, 1], [-0.13, -1], [0.13, 1], [0.13, -1]].map(([x, s]) => { const l = kit.live(billy, x, 0.22, s * 0.06); kit.rod(l, '#e9e2d2', [0, 0, 0], [0, -0.22, 0], 0.025); return l })
      kit.ball(billy, '#fbf6ea', 0.22, 0, 0.32, 0, 0.13, 0.11); kit.ball(billy, '#fbf6ea', 0.09, 0.24, 0.5, 0, 0.08, 0.065); kit.ball(billy, '#d9cdb8', 0.045, 0.32, 0.47, 0); kit.cone(billy, '#d9cdb8', 0.03, 0.12, 0.29, 0.31, 0, 6)
      for (const s of [-1, 1]) { kit.tube(billy, '#7a6a55', [[0.22, 0.56, s * 0.03], [0.18, 0.7, s * 0.05], [0.08, 0.76, s * 0.07]], 0.018); kit.ball(billy, '#1d1a22', 0.014, 0.3, 0.52, s * 0.045) }
      kit.rod(billy, '#fbf6ea', [-0.2, 0.38, 0], [-0.28, 0.46, 0], 0.025)
      // Up the crag in hops: [second, x, y, z].
      const hops: [number, number, number, number][] = [[4.3, 1.5, 0.3, 0.9], [4.7, 0.75, 1.3, 0.75], [5.1, -0.1, 2.35, 0.45], [5.6, B.x, B.y, 0], [6.3, A.x, A.y, 0]]
      const bleat = () => sound.glide(620, 520, { dur: 0.5, type: 'sawtooth', vol: 0.05 })
      act('geita', goat, {
        seconds: 9,
        cues: [[0.3, () => sound.tune('50:.5 50:.5 50:.5 50:.5', { bpm: 200, voice: 'wood', vol: 0.13 })], [1.9, () => sound.glide(300, 900, { dur: 0.4, vol: 0.09 })], [2.75, () => { sound.note(48, { voice: 'wood', vol: 0.2 }); sparks.burst([11.5, 3.8, 0.1], { n: 14, colors: ['#c9c9c9', '#ffffff'], up: 0.8 }) }], [3.2, () => sound.tune('67:.5 72:.5 76', { bpm: 220, voice: 'brass', vol: 0.09 })], ...hops.slice(1).map(([s]): [number, () => void] => [s, () => sound.note(74, { voice: 'wood', vol: 0.1 })]), [6.7, bleat], [7.5, bleat]],
        idle(t) { hero.armL.rotation.z = -0.9 - 0.5 * Math.sin(t * 5); hero.armR.rotation.z = 0.9 - 0.5 * Math.sin(t * 5); hero.g.rotation.z = 0.07 * Math.sin(t * 2.5); hero.head.rotation.x = 0.35 },
        play(t) {
          const j = part(t, 2, 2.75), air = j > 0 && j < 1, bow = hold(t, 6.8, 7.2, 8.3, 8.7), home = t > 8.75
          hero.g.position.lerpVectors(A, B, home ? 0 : j); hero.g.position.y += 0.85 * hop(j, 0, 1) - 0.07 * hold(t, 1.4, 1.8, 1.9, 2.05)
          hero.g.rotation.set(bow * 0.5, home ? 0.5 : lerp(0.5, 1.35, ramp(t, 0.4, 0.9)) - 1 * ramp(t, 3, 3.3) - 1.4 * ramp(t, 6.2, 6.5), (air ? -0.15 : 0) + 0.25 * boing(t, 2.75, 14, 3))
          const wind = air ? 1 : 0, flap = 0.9 + 0.5 * Math.sin(t * 9) * hold(t, 0, 0.3, 1.6, 1.9)
          const cheer = hold(t, 3.1, 3.4, 5.4, 5.7)
          hero.armL.rotation.set(wind * t * 20, 0, -flap * (1 - cheer) - 2.6 * cheer); hero.armR.rotation.set(wind * t * 20, 0, flap * (1 - cheer) + 2.6 * cheer)
          hero.legL.rotation.x = wind * -0.9; hero.legR.rotation.x = wind * 0.8
          hero.head.rotation.x = 0.35 * (1 - ramp(t, 2.8, 3)) + 0.35 * (home ? 1 : 0)
          billy.visible = t > 4.3 && t < 8.75
          const i = Math.max(0, hops.findLastIndex(([s]) => t >= s)), a = hops[i], b = hops[Math.min(i + 1, hops.length - 1)], k = part(t, b[0] - 0.36, b[0])
          const at = (n: number) => lerp(a[n], b[n], i === hops.length - 1 ? 0 : k)
          billy.position.set(at(1), at(2) + 0.45 * hop(k, 0, 1) * (i < hops.length - 1 ? 1 : 0), at(3))
          billy.rotation.y = i === hops.length - 1 ? -0.7 * ramp(t, 6.4, 6.7) : b[1] < a[1] ? Math.PI - 0.5 : -0.5
          billy.scale.setScalar(1.15)
          legs.forEach((l, n) => (l.rotation.z = (n < 2 ? -1 : 1) * 0.7 * hop(k, 0, 1) * (i < hops.length - 1 ? 1 : 0)))
        },
        focus: 0.3, look: [0, 3.6, 0], photo: 2.35,
      })
    }

    // ---------- Henningsvær ----------
    {
      const PX = 2.9, PZ = 5.4, H = 0.3
      kit.area(root, '#a2a7aa', ([[1.7, 5.4], [2.5, 3.8], [4.4, 3.5], [6.5, 3.8], [7, 5.2], [6.6, 6.6], [4.6, 7.1], [2.6, 6.7]] as V2[]).map(([x, z]): V2 => [x + PX - 4.6, z + PZ - 5.3]), { h: H - 0.05 })
      kit.box(root, '#5d626a', 3.7, 0.03, 2.3, PX, H - 0.05, PZ); kit.box(root, '#4fae4a', 3.3, 0.03, 1.95, PX, H - 0.03, PZ)
      for (let i = 0; i < 5; i++) kit.box(root, '#5cbf55', 0.33, 0.006, 1.95, PX - 1.32 + i * 0.66, H, PZ)
      const line = (w: number, d: number, x: number, z: number) => kit.box(root, '#ffffff', w, 0.012, d, PX + x, H + 0.001, PZ + z)
      line(3.1, 0.035, 0, -0.88); line(3.1, 0.035, 0, 0.88); line(0.035, 1.76, -1.55, 0); line(0.035, 1.76, 1.55, 0); line(0.035, 1.76, 0, 0)
      for (const s of [-1, 1]) { line(0.4, 0.03, s * 1.35, -0.45); line(0.4, 0.03, s * 1.35, 0.45); line(0.03, 0.93, s * 1.15, 0) }
      const circle = kit.ring(root, '#ffffff', 0.32, 0.016, PX, H + 0.01, PZ); circle.rotation.x = Math.PI / 2; circle.scale.z = 0.4
      const goals = [-1, 1].map((s) => { const g = kit.live(root, PX + s * 1.56, H, PZ); for (const z of [-0.36, 0.36]) kit.rod(g, '#ffffff', [0, 0, z], [0, 0.42, z], 0.022); kit.rod(g, '#ffffff', [0, 0.42, -0.36], [0, 0.42, 0.36], 0.022); for (let i = 0; i < 5; i++) kit.rod(g, '#dfe6ea', [0, 0.42, -0.3 + i * 0.15], [s * 0.25, 0, -0.3 + i * 0.15], 0.006); return g })
      for (const [x, z, c, t] of [[2.35, 4.3, '#b92f27', 0.3], [3.2, 3.85, '#f3efe4', 0.1], [6.35, 4.05, '#d9a441', -0.3], [2.2, 5.3, '#5f8aa5', 0.4]] as [number, number, string, number][]) kit.house(root, c, x + PX - 4.6, z + PZ - 5.3, { w: 0.5, d: 0.55, h: 0.4, y: H - 0.06, turn: t })
      // The harbour is the main street, with houses on both sides.
      { const o: V2[] = [[1.75, 2.95], [2.5, 2.5], [3.6, 2.55], [3.95, 3], [3.3, 3.3], [2.2, 3.35]]; kit.area(root, shallow, wider(o, 0.4), { y: 0.004, h: 0.008 }); kit.area(root, '#a2a7aa', o, { h: H - 0.05 }) }
      for (const [x, z, c, t] of [[2.05, 2.95, '#f3efe4', 0.2], [2.5, 2.85, '#b92f27', 0], [2.95, 2.85, '#d9a441', 0.1], [3.4, 2.85, '#5f8aa5', -0.1]] as [number, number, string, number][]) kit.house(root, c, x, z, { w: 0.3, d: 0.38, h: 0.32, y: H - 0.06, turn: t })
      kit.box(root, '#c9c4b8', 0.2, 0.05, 0.5, 3.75, H - 0.08, 3.4)
      for (const [x, z, c, t] of [[2.3, 3.55, '#e4573d', 0.1], [3, 3.5, '#2f6fb0', 3.2]] as [number, number, string, number][]) kit.boat(root, x, z, { color: c, len: 0.55, turn: t })
      rack(4.75, 6.05, 0.75, 1.5, H - 0.06); rack(2.2, 6.75, 0.9, 0.1, H - 0.06)
      const field = kit.live(root, PX, H, PZ), A = '#e23b34', B = '#2f62c9'
      const striker = kit.person(field, 0.1, 0, 0.1, { coat: A, trousers: '#ffffff', size: 1.25, turn: Math.PI / 2 }), mate = kit.person(field, -0.75, 0, -0.45, { coat: A, trousers: '#ffffff', hair: '#e0b04a', size: 1.2, turn: 1.3 })
      const keeper = kit.person(field, 1.38, 0, 0, { coat: '#ffd23f', trousers: '#2b2f3c', size: 1.25, turn: -Math.PI / 2 }), lone = kit.person(field, -1.38, 0, 0, { coat: B, trousers: '#ffffff', hair: '#2b2028', size: 1.2, turn: Math.PI / 2 })
      const ball = kit.live(field, 0.32, 0.12, 0.12), core = kit.live(ball); core.scale.setScalar(1.45); kit.ball(core, '#ffffff', 0.085); for (const [x, y, z] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) kit.ball(core, '#1d1a22', 0.03, x * 0.064, y * 0.064, z * 0.064)
      const smack = kit.live(field, 3.15, -H, -0.75); smack.rotation.y = -2.5
      hull(smack, 1.1, '#2f7a6a', 0.19, 0.16)
      const skipper = man(smack, 0, 0.1, 0, '#e0a92e', 1.3), net = kit.live(smack, 0.05, 0.42, 0.12)
      kit.rod(net, '#8a6a48', [0, 0, 0], [0, 0.55, 0.4], 0.018); const hoop = kit.ring(net, '#d9e2e6', 0.15, 0.018, 0, 0.62, 0.5); hoop.rotation.x = 1.2; kit.cone(net, '#c9d6da', 0.14, 0.18, 0, 0.45, 0.5).rotation.x = Math.PI
      const wet = new T.Vector3(2.55, -H, -0.35), start = new T.Vector3(0.32, 0.12, 0.12), scoop = new T.Vector3(2.95, 0.55, -0.55), far = new T.Vector3(-1.68, 0.12, 0.05)
      act('pitch', field, {
        seconds: 9,
        cues: [[0.2, () => sound.note(88, { dur: 0.4, vol: 0.09 })], [1.2, () => sound.note(45, { voice: 'wood', vol: 0.22 })], [1.25, () => sound.glide(400, 1200, { dur: 0.9, vol: 0.06 })], [2.3, () => { sound.hiss({ from: 1400, to: 400, dur: 0.4, vol: 0.18 }); splash(PX + wet.x, PZ + wet.z, 26); sound.tune('60:.5 57:.5 53', { bpm: 170, voice: 'brass', vol: 0.07 }) }], [4.4, () => { sound.hiss({ from: 600, to: 1800, dur: 0.3, vol: 0.12 }); splash(PX + wet.x, PZ + wet.z, 12) }], [5, () => sound.glide(500, 1300, { dur: 1, vol: 0.06 })], [6.1, () => { sound.tune('72:.5 72:.5 76:.5 79:2', { bpm: 240, voice: 'brass', vol: 0.1 }); sound.hiss({ from: 700, to: 1100, dur: 1.4, vol: 0.12 }); sparks.burst([PX - 1.5, H + 0.4, PZ], { n: 34, colors: ['#ffd23f', '#e23b34', '#ffffff'], up: 1.8 }) }]],
        idle(t) { ball.position.y = 0.12 + 0.12 * Math.abs(Math.sin(t * 3)); smack.rotation.x = 0.05 * Math.sin(t * 1.5) },
        play(t) {
          const shot = part(t, 1.2, 2.3), lob = part(t, 5, 6.1), lift = ramp(t, 4.3, 4.8)
          if (t < 1.2) ball.position.copy(start)
          else if (t < 2.3) { ball.position.lerpVectors(start, wet, shot); ball.position.y += 1.9 * hop(shot, 0, 1) }
          else if (t < 4.3) ball.position.set(wet.x, wet.y + 0.05 + 0.04 * Math.sin(t * 6), wet.z)
          else if (t < 5) ball.position.lerpVectors(wet, scoop, lift)
          else { ball.position.lerpVectors(scoop, far, lob); ball.position.y += 2.1 * hop(lob, 0, 1) + (lob === 1 ? 0.1 * Math.abs(boing(t, 6.1, 9, 2)) : 0) }
          if (t > 8.8) ball.position.copy(start)
          core.rotation.z = -t * 9 * (shot > 0 && shot < 1 ? 1 : 0) + t * 9 * (lob > 0 && lob < 1 ? 1 : 0)
          striker.legR.rotation.x = -1.4 * hold(t, 1.1, 1.22, 1.35, 1.6) + 0.8 * hold(t, 0.7, 1, 1.08, 1.15)
          const oh = hold(t, 2.3, 2.6, 4.4, 4.8), yes = hold(t, 6.1, 6.3, 8.2, 8.6)
          for (const [i, p] of [striker, mate].entries()) { p.armL.rotation.z = -2.5 * Math.max(oh, yes) + 0.5 * oh; p.armR.rotation.z = 2.5 * Math.max(oh, yes) - 0.5 * oh; p.g.position.y = 0.32 * Math.abs(Math.sin(t * 8 + i)) * yes; p.head.rotation.x = 0.4 * oh; p.g.rotation.y = (i ? 1.3 : Math.PI / 2) - 2.2 * yes }
          keeper.g.position.set(1.38, 0.3 * hop(t, 1.6, 2.1), 0); keeper.armL.rotation.z = -2.9 * hold(t, 1.5, 1.7, 2.1, 2.5); keeper.armR.rotation.z = -keeper.armL.rotation.z; keeper.g.rotation.y = -Math.PI / 2 + 2.4 * hold(t, 2.2, 2.6, 4.8, 5.3)
          lone.g.rotation.set(0, Math.PI / 2, 0); lone.g.position.set(-1.38, 0, -0.05 + 0.5 * hold(t, 5.6, 6, 8.2, 8.7)); lone.g.rotation.z = -1.2 * hold(t, 5.8, 6.05, 7.6, 8); lone.armL.rotation.z = -2.6 * hold(t, 5.6, 5.9, 7.6, 8)
          smack.rotation.x = 0.05 * Math.sin(t * 1.5)
          net.rotation.x = 1.3 * hold(t, 3.6, 4.2, 4.4, 4.9) - 0.9 * hold(t, 4.8, 5.05, 5.4, 5.9)
          skipper.rotation.x = 0.35 * hold(t, 3.6, 4.2, 4.4, 4.9) + 0.5 * hop(t, 6.6, 7.1) + 0.5 * hop(t, 7.2, 7.7)
          goals[0].rotation.z = 0.12 * boing(t, 6.1, 16, 3)
        },
        focus: 0.25, look: [0.7, 0.3, 0], photo: 6.5,
      })
    }

    // ---------- the beach at Unstad ----------
    {
      const beach = kit.live(root, -3.8, G + 0.02, -5.1); beach.rotation.y = 1.2
      const flock = [[-0.95, -0.9, 0.4], [-0.9, 1.15, -0.5], [-1.3, 0.15, 0.2]].map(([x, z, r], i) => {
        const g = kit.live(beach, x, 0, z); g.rotation.y = r; g.scale.setScalar(1.15)
        const wool = kit.live(g); for (const [u, v, w, s] of [[0, 0.24, 0, 0.17], [-0.12, 0.25, 0.04, 0.12], [0.1, 0.27, -0.03, 0.12], [0, 0.32, 0, 0.12], [0, 0.22, 0.08, 0.12]]) kit.ball(wool, i === 1 ? '#6b5f55' : '#f6f1e6', s, u, v, w)
        kit.ball(g, '#f0c9b4', 0.14, 0, 0.23, 0, 0.085, 0.085)
        for (const u of [-0.09, 0.09]) for (const v of [-0.05, 0.05]) kit.rod(g, '#2f2a2c', [u, 0.18, v], [u, 0, v], 0.018)
        const head = kit.live(g, 0.2, 0.32, 0); kit.ball(head, '#2f2a2c', 0.075, 0.04, 0, 0, 0.06, 0.05); for (const s of [-1, 1]) { kit.ball(head, '#2f2a2c', 0.035, -0.01, 0.03, s * 0.07, 0.015, 0.02); kit.ball(head, '#ffffff', 0.015, 0.09, 0.025, s * 0.03) }
        return { g, wool, head }
      })
      // A breaker, highest in the middle and curling towards the beach.
      const wave = kit.live(beach, 2.6, -G, 0.15)
      {
        const side: V2[] = [[-0.62, 0], [-0.4, 0.07], [-0.24, 0.2], [-0.18, 0.38], [-0.24, 0.56], [-0.38, 0.68], [-0.5, 0.66], [-0.42, 0.8], [-0.24, 0.88], [0, 0.84], [0.22, 0.68], [0.45, 0.45], [0.7, 0.24], [1, 0.09], [1.3, 0]]
        const pos: number[] = [], col: number[] = [], c = new T.Color(), m = 14
        const at = (i: number, j: number): V3 => { const u = (j / m) * 2 - 1, k = (1 - u * u) ** 0.8; return [side[i][0] * (0.45 + 0.55 * k) + 0.35 * u * u, side[i][1] * k, u * 1.45] }
        for (let i = 0; i < side.length - 1; i++) for (let j = 0; j < m; j++) for (const q of [[at(i, j), at(i, j + 1), at(i + 1, j)], [at(i, j + 1), at(i + 1, j + 1), at(i + 1, j)]]) {
          c.set(i > 4 && i < 9 ? '#ffffff' : i < 5 ? '#4fd0cf' : i < 11 ? '#2fa3b4' : '#2a94ac').multiplyScalar(0.94 + 0.1 * dice(i, j))
          for (const v of q) { pos.push(...v); col.push(c.r, c.g, c.b) }
        }
        kit.mesh(wave, kit.colored(pos, col), '#ffffff')
        for (let k = 0; k < 9; k++) { const u = (k - 4) / 5; kit.ball(wave, '#ffffff', 0.1 + 0.05 * dice(k, 3), -0.62 + 0.45 * u * u, 0.05, u * 1.25) }
      }
      const ripples = [0, 1, 2].map((i) => { const g = kit.live(beach, 1.2 + i, -G + 0.02, 0.2); kit.box(g, '#ffffff', 0.05, 0.02, 2 - i * 0.3); return g })
      const thor = kit.person(beach, 0.2, 0, 0.55, { coat: '#f0c09a', trousers: '#f0c09a', hair: '#d9a84e', size: 1.45 })
      kit.lathe(thor.g, '#d8342c', [[0, 0], [0.108, 0], [0.104, 0.07], [0, 0.075]], 0, 0.13, 0, 12)
      const knit = kit.live(thor.g); kit.lathe(knit, '#3f5f8f', [[0.12, 0], [0.12, 0.09], [0.095, 0.21], [0.03, 0.24]], 0, 0.15, 0, 12); for (const y of [0.2, 0.27]) kit.lathe(knit, '#ffffff', [[0.119 - (y - 0.2) * 0.2, 0], [0.115 - (y - 0.2) * 0.2, 0.025]], 0, y, 0, 12); for (const s of [-1, 1]) kit.rod(knit, '#3f5f8f', [s * 0.085, 0.33, 0], [s * 0.115, 0.2, 0.0], 0.038)
      const board = kit.live(beach), deck = kit.live(board)
      const plank = kit.ball(deck, '#f3ead2', 0.62, 0, 0, 0, 0.03, 0.17); plank.name = 'board'
      for (let i = 0; i < 6; i++) kit.box(deck, '#8c8a84', 0.13, 0.008, 0.16, -0.38 + i * 0.15, 0.024, 0)
      kit.box(deck, '#d8342c', 0.05, 0.01, 0.26, 0.42, 0.018, 0)
      const cube = kit.live(beach); kit.box(cube, kit.glass('#8fd6f0', 0.6), 0.62, 1, 0.5); for (let i = 0; i < 5; i++) kit.cone(cube, '#e6f8ff', 0.05, 0.22, -0.24 + i * 0.12, 0.98, 0.1 * (i % 2)).rotation.x = Math.PI 
      const star = flock[0]
      secret('surf', beach, {
        seconds: 10,
        cues: [[0.2, () => sound.tune('64:.5 64:.5 67:.5 64:.5 69:.5 67:.5 64', { bpm: 230, voice: 'glass', vol: 0.09 })], [1.9, () => sound.hiss({ from: 500, to: 900, dur: 1.2, vol: 0.12 })], [3.2, () => { sound.hiss({ from: 900, to: 300, dur: 2.6, vol: 0.2 }); sound.tune('69:.5 71:.5 73:.5 76 73:.5 71:.5 69', { bpm: 250, voice: 'brass', vol: 0.08 }) }], [6, () => { sound.tune('96:.3 91:.3 88:.5', { bpm: 260, voice: 'glass', vol: 0.12 }); const p = beach.localToWorld(new T.Vector3(0.45, 0.6, 0.5)); sparks.burst(p, { n: 20, colors: ['#ffffff', '#bfeaf5'], up: 1 }) }], [7.8, () => { sound.glide(300, 800, { dur: 0.2, vol: 0.1 }); const p = beach.localToWorld(new T.Vector3(0.35, 0.5, 0.5)); sparks.burst(p, { n: 26, colors: ['#ffffff', '#f6f1e6', '#3f5f8f'], up: 1.3 }) }], [8.3, () => sound.glide(420, 330, { dur: 0.6, type: 'sawtooth', vol: 0.05 })]],
        idle(t) { ripples.forEach((r, i) => { const k = (t * 0.12 + i / 3) % 1; r.position.x = lerp(3.4, 0.75, k); r.scale.set(1, 1, Math.max(0.01, Math.sin(k * Math.PI))) }); thor.g.rotation.z = 0.04 * Math.sin(t * 18) },
        play(t) {
          ripples.forEach((r, i) => { const k = (t * 0.12 + i / 3) % 1; r.position.x = lerp(3.4, 0.75, k); r.scale.set(1, 1, Math.max(0.01, Math.sin(k * Math.PI))) })
          const out = ramp(t, 0.9, 2.9), ride = ramp(t, 3.3, 5.6), wx = lerp(3.2, 0.95, ride), up = hold(t, 2.8, 3.3, 5.3, 5.8)
          wave.visible = up > 0.01; wave.position.x = wx; wave.scale.set(1, Math.max(0.01, up), 0.6 + 0.4 * up)
          const wet = t > 0.9 && t < 5.7, sea = -G + 0.09, onWave = part(t, 3.2, 3.6) * (1 - part(t, 5.3, 5.7))
          const x = t < 3.3 ? lerp(0.2, 3, out) : lerp(3, 0.45, ramp(t, 3.3, 5.7)), z = lerp(0.55, 0.15, hold(t, 0.9, 2, 5, 5.7)) + 0.5 * Math.sin((t - 3.3) * 2.6) * onWave
          const y = wet ? lerp(sea, 0.62 * up, onWave) + 0.04 * Math.sin(t * 7) : 0
          const lying = hold(t, 0.95, 1.2, 3.25, 3.5)
          board.position.set(x + (wet ? 0 : 0.36), wet ? y : 0.55, wet ? z : z - 0.28); board.rotation.set(0, wet ? (t > 3.3 ? Math.PI : 0) : 0.25, wet ? -0.3 * onWave : 1.45)
          thor.g.position.set(x - 0.3 * lying, wet ? y + 0.02 + 0.06 * lying : 0, z)
          const shiver = 0.05 * Math.sin(t * 40) * (hold(t, 0, 0.1, 0.8, 0.9))
          thor.g.rotation.set(lying * 1.45, wet ? (lying > 0.5 ? Math.PI / 2 : -Math.PI / 2 + 0.9) : lerp(0, 0.2, 0), shiver + 0.18 * onWave * Math.sin(t * 5))
          const frozen = t > 5.95 && t < 7.8, warm = t > 7.8 && t < 9.75
          thor.armL.rotation.set(lying * (-2.4 + Math.sin(t * 9)), 0, -1.5 * onWave - 1.2 * (frozen ? 1 : 0) - 2.5 * hold(t, 8, 8.2, 9.2, 9.5)); thor.armR.rotation.set(lying * (-2.4 - Math.sin(t * 9)), 0, 1.5 * onWave + 1.2 * (frozen ? 1 : 0) + 2.5 * hold(t, 8, 8.2, 9.2, 9.5))
          thor.legL.rotation.x = 0.5 * onWave; thor.legR.rotation.x = -0.5 * onWave
          cube.visible = frozen; cube.position.set(0.45, -0.02, 0.53); cube.rotation.z = 0.02 * Math.sin(t * 45)
          knit.visible = warm
          // The donor walks up, thinks, and gives.
          const go = hold(t, 6.2, 7.3, 9.3, 9.9), g = star.g
          g.position.set(lerp(-0.95, -0.25, go), 0.07 * Math.abs(Math.sin(t * 9)) * (go > 0 && go < 1 ? 1 : 0), lerp(-0.9, 0.75, go)); g.rotation.y = lerp(0.4, 0.1, go) - 1 * hold(t, 6.2, 6.4, 7.1, 7.3)
          star.wool.visible = !warm; star.head.rotation.z = 0.5 * hold(t, 7.3, 7.5, 7.7, 7.9) - 0.9 * hold(t, 8.2, 8.5, 9.2, 9.4); star.head.rotation.y = -1.3 * hold(t, 8.2, 8.5, 9.2, 9.4)
          for (const i of [1, 2]) flock[i].g.position.y = 0.2 * hop(t, 5.9 + i * 0.1, 6.2 + i * 0.1)
        },
        focus: 0.23, look: [2, 0.8, 0.3], photo: 4.4,
      })
    }

    // ---------- Å ----------
    {
      const spot = kit.live(root, -12.9, G, 3.4), post = kit.live(spot)
      spot.rotation.y = 0.1
      for (const x of [-0.25, 0.25]) kit.rod(post, '#8b9299', [x, 0, 0], [x, 1.02, 0], 0.022)
      const plate = () => { const g = kit.live(spot), f = kit.live(g); kit.box(f, '#1c1c20', 0.7, 0.52, 0.025, 0, -0.26, 0); kit.box(f, '#aeb5ba', 0.7, 0.52, 0.01, 0, -0.26, -0.016); for (const y of [-0.16, 0.12]) kit.box(f, '#8b9299', 0.62, 0.04, 0.02, 0, y, -0.03); kit.sign(f, 'Å', 0.46, 0, 0, 0.016, { bg: '#ffffff', ink: '#111111', font: '800 104px Arial, sans-serif' }).scale.x = 1.15; return g }
      const up = plate(), next = plate(), spares = kit.live(spot)
      for (let i = 0; i < 6; i++) { const g = kit.group(spares, 0.015 * (i % 2), i * 0.06, 0); kit.box(g, '#ffffff', 0.62, 0.035, 0.46); kit.box(g, '#1c1c20', 0.66, 0.02, 0.5, 0, -0.005, 0) }
      const thief = kit.person(spot, 0, 0, 0, { coat: '#3fa7d6', hat: '#ff8fa8', size: 1.35 }); kit.box(thief.g, '#e2562f', 0.17, 0.2, 0.1, 0, 0.17, -0.11)
      const owner = kit.person(spot, 0, 0, 0, { coat: '#5a6b4a', hair: '#d9d9d9', size: 1.35 }); kit.ball(owner.head, '#e6e6e6', 0.06, 0, 0.01, 0.06, 0.06)
      const second = kit.person(spot, 0, 0, 0, { coat: '#b25ac9', hat: '#ffd23f', size: 1.35 })
      const come = along([[0.95, -0.5], [0.8, 0], [0.45, 0.28], [0.12, 0.3]]), flee = along([[0.12, 0.3], [-0.7, 0.35], [-1.5, 0.1], [-2.2, -0.35]]), out = along([[-1.05, -0.75], [-0.75, 0], [-0.1, 0.32]]), sneak = along([[1, -0.6], [0.85, -0.1], [0.62, 0.2]])
      secret('asign', spot, {
        seconds: 10,
        cues: [...[0.4, 0.8, 1.2, 1.6].map((s, i): [number, () => void] => [s, () => sound.note(57 + (i % 2) * 3, { voice: 'wood', dur: 0.15, vol: 0.12 })]), [2.5, () => sound.glide(300, 900, { dur: 0.25, vol: 0.1 })], [2.9, () => sound.tune('72:.3 76:.3 72:.3 76:.3 79:.3 76:.3', { bpm: 300, voice: 'wood', vol: 0.1 })], [4.6, () => sound.glide(260, 180, { dur: 0.4, type: 'sawtooth', vol: 0.04 })], [6.8, () => sound.note(60, { voice: 'wood', vol: 0.2 })], [7, () => sound.note(60, { voice: 'wood', vol: 0.2 })], [8.2, () => sound.note(57, { voice: 'wood', dur: 0.15, vol: 0.12 })], [8.6, () => sound.note(60, { voice: 'wood', dur: 0.15, vol: 0.12 })]],
        idle(t) { up.rotation.z = 0.06 * Math.sin(t * 2) },
        play(t) {
          const tip = part(t, 0.3, 2.1), run = part(t, 2.8, 4.1), hung = pop(part(t, 6.6, 7)), done = t > 9.7
          thief.g.visible = t > 0.2 && run < 1 && t < 5
          if (run === 0) { walk(thief.g, come, tip, 0.05 * Math.abs(Math.sin(t * 8)) * (tip < 1 ? 1 : 0)); if (tip === 1) thief.g.rotation.y = Math.PI + 1.9 * hold(t, 2.1, 2.2, 2.35, 2.45) - 2.6 * hold(t, 2.35, 2.4, 2.45, 2.5) } else walk(thief.g, flee, run, 0.1 * Math.abs(Math.sin(t * 14)))
          thief.walk(run > 0 ? t * 18 : t * 8, tip < 1 || run > 0 ? 0.8 : 0)
          const held = t > 2.6
          thief.armL.rotation.x = thief.armR.rotation.x = held ? -2.7 : t > 2.1 ? -2.4 : -0.9
          // The plate on the post, until it is not.
          up.visible = t < 4.1 || done; up.rotation.set(0, 0, 0); up.position.set(0, 0.95, 0.04)
          if (held && !done) { const g = thief.g.position; up.position.set(g.x, g.y + 1.32, g.z + 0.05); up.rotation.z = 0.15 * Math.sin(t * 14) }
          const k = part(t, 4.3, 5.9)
          owner.g.visible = t > 4.3 && !done; walk(owner.g, out, k, 0); owner.walk(t * 8, k < 1 ? 0.6 : 0)
          if (k === 1) owner.g.rotation.y = lerp(0.6, Math.PI, hold(t, 5.9, 6.2, 7, 7.4))
          if (t > 7.4) { owner.g.position.x = lerp(-0.1, -0.62, ramp(t, 7.4, 7.9)); owner.g.rotation.y = 0.35 }
          owner.armL.rotation.x = -1.5 * hold(t, 4.2, 4.3, 7.8, 8.1); owner.armR.rotation.x = -1.5 * hold(t, 4.2, 4.3, 6, 6.2) - 2.6 * hold(t, 6.2, 6.5, 7, 7.3)
          owner.head.rotation.y = 0.9 * hold(t, 8.6, 8.8, 9.4, 9.6); owner.head.rotation.x = 0
          spares.visible = t > 4.3 && !done
          const o = owner.g, a = o.rotation.y, down = ramp(t, 7.6, 8)
          spares.position.set(o.position.x + Math.sin(a) * 0.32 * (1 - down) - 0.5 * down * 1.2, lerp(0.42, 0.02, down), o.position.z + Math.cos(a) * 0.32 * (1 - down) + 0.05 * down)
          spares.rotation.y = down > 0.5 ? 0 : a
          next.visible = t > 6.2 && !done; next.position.set(0, lerp(0.8, 0.95, hung), 0.04 + 0.25 * (1 - part(t, 6.4, 6.7))); next.rotation.z = 0.25 * boing(t, 7, 12, 3)
          const s = part(t, 7.9, 9)
          second.g.visible = t > 7.9 && !done; walk(second.g, sneak, s, 0.05 * Math.abs(Math.sin(t * 8)) * (s < 1 ? 1 : 0)); second.walk(t * 8, s < 1 ? 0.7 : 0); second.armL.rotation.x = second.armR.rotation.x = -0.9 - 1.5 * hold(t, 9, 9.2, 9.6, 9.7)
          if (s === 1) second.g.rotation.y = -2.2
        },
        focus: 0.24, look: [-0.3, 0.6, 0], photo: 3,
      })
    }

    // ---------- the maelstrom ----------
    {
      const sea = kit.live(root, -16.8, 0, 3.4), W = 1.9, disc = kit.live(sea), spin = kit.live(disc)
      for (const [r, c, y] of [[1, '#2c87a4', 0.02], [0.78, '#1f6f8e', 0.026], [0.56, '#175773', 0.032], [0.36, '#0f3f58', 0.038], [0.17, '#071f30', 0.044]] as [number, string, number][]) kit.disk(disc, c, W * r, 0.008, 0, y, 0, W * r, 40)
      for (let i = 0; i < 5; i++) kit.tube(spin, i % 2 ? '#d8f3f6' : '#8fd3df', Array.from({ length: 9 }, (_, k): V3 => { const a = (i / 5) * TAU + k * 0.42, r = W * (0.97 - k * 0.1); return [Math.cos(a) * r, 0.05, Math.sin(a) * r] }), 0.03).scale.y = 0.6
      const boat = kit.live(sea), hold0 = kit.live(boat)
      hull(hold0, 1.35, '#6b3f2a', 0.19, 0.22); kit.rod(hold0, '#8a6a48', [0.1, 0.05, 0], [0.1, 1.3, 0], 0.025)
      const canvas = kit.live(hold0, 0.12, 1.22, 0); canvas.rotation.y = 0.8; kit.box(canvas, '#d9c79c', 0.02, 0.75, 0.7, 0, -0.78, 0)
      const float = kit.live(sea), tub = kit.live(float); const keg = kit.lathe(tub, '#a8713e', [[0, -0.34], [0.2, -0.34], [0.26, 0], [0.2, 0.34], [0, 0.34]], 0, 0, 0, 14); keg.rotation.z = Math.PI / 2
      for (const x of [-0.2, 0.2]) { const h = kit.ring(tub, '#3d3a3c', 0.235, 0.022, x, 0, 0); h.rotation.y = Math.PI / 2 }
      const poe = kit.person(float, -0.05, 0.16, 0, { coat: '#3d5570', hair: '#15131a', size: 1.45, turn: 0.3 })
      const white = kit.live(poe.head); kit.ball(white, '#ffffff', 0.098, 0, 0.095, -0.02, 0.085); for (let i = 0; i < 12; i++) kit.ball(white, i % 2 ? '#ffffff' : '#e9f1f5', 0.045, Math.cos(i * TAU / 12) * 0.1, 0.1 + 0.05 * Math.sin(i * 5), Math.sin(i * TAU / 12) * 0.085 - 0.03); kit.ball(white, '#ffffff', 0.045, 0.03, 0.19, 0)
      const roar = () => { sound.hiss({ from: 180, to: 500, dur: 3.4, vol: 0.22 }); sound.glide(55, 90, { dur: 3, type: 'sawtooth', vol: 0.06 }) }
      act('maelstrom', sea, {
        seconds: 10,
        cues: [[0.2, roar], [3.4, roar], [5.5, () => { sound.glide(500, 60, { dur: 1, vol: 0.14 }) }], [6.4, () => { sound.hiss({ from: 900, to: 200, dur: 0.6, vol: 0.2 }); splash(-16.8, 3.4, 40) }], [7.7, () => sound.tune('48 r:.5 60:.5 67', { bpm: 170, voice: 'glass', vol: 0.12 })]],
        idle(t) { spin.rotation.y = t * 0.8; disc.scale.setScalar(0.42 + 0.03 * Math.sin(t)); disc.scale.y = 1 },
        play(t) {
          const big = hold(t, 0.1, 1.2, 7, 8.4), size = 0.42 + 0.58 * big
          disc.scale.set(size, 1, size); spin.rotation.y = 0.8 * t + 9 * ramp(t, 0.3, 8)
          const k = part(t, 0.6, 6.4), a = -0.4 + 15 * k * (0.55 + 0.45 * k), r = lerp(W * 1.02, 0.12, k ** 1.25), sink = ramp(t, 5.3, 6.4)
          boat.visible = t > 0.5 && t < 6.4
          boat.scale.setScalar(Math.max(0.01, pop(part(t, 0.5, 0.8)) || 0.01) * (1 - 0.35 * sink))
          boat.position.set(Math.cos(a) * r, 0.03 - 1.25 * sink, -Math.sin(a) * r); boat.rotation.y = a + Math.PI / 2
          hold0.rotation.set(0.3 * k + 0.12 * Math.sin(t * 5), 0, -0.9 * sink)
          // He leaves the boat on a barrel at the last moment, and the barrel floats.
          const off = ramp(t, 4.4, 5.2), ride = -0.4 + 15 * part(4.4, 0.6, 6.4) * (0.55 + 0.45 * part(4.4, 0.6, 6.4)) + 3.4 * ramp(t, 4.4, 8)
          float.visible = t > 0.6 && t < 9.8
          const br = lerp(1.1, 0.95, ramp(t, 5, 8)), bx = Math.cos(ride) * br, bz = -Math.sin(ride) * br
          float.position.set(lerp(boat.position.x, bx, off), (off < 1 && t < 4.4 ? 0.36 : lerp(0.36, 0.2, off)) + 0.7 * hop(t, 4.4, 5.2) + 0.05 * Math.sin(t * 4), lerp(boat.position.z, bz, off))
          tub.visible = t > 0.6; float.rotation.y = t < 4.4 ? a + 0.6 : lerp(ride, 0, ramp(t, 6.8, 7.8)); float.rotation.z = 0.12 * Math.sin(t * 5) * (1 - 0.6 * ramp(t, 7, 8))
          float.scale.setScalar(boat.visible && t < 0.8 ? boat.scale.x : 1)
          const panic = hold(t, 1.2, 1.6, 4.2, 4.5), shrug = hold(t, 8.2, 8.5, 9.4, 9.7)
          poe.armL.rotation.z = -2.4 * panic + 0.4 * panic * Math.sin(t * 17) - 1.1 * shrug; poe.armR.rotation.z = 2.4 * panic + 0.4 * panic * Math.sin(t * 17) + 1.1 * shrug
          white.visible = t > 7.6; white.scale.setScalar(Math.max(0.01, pop(part(t, 7.6, 7.9)) || 0.01))
          poe.head.rotation.x = -0.25 * hold(t, 7.6, 7.8, 9.4, 9.6)
        },
        focus: 0.25, look: [0, 0.4, 0], photo: 5,
      })
    }

    // ---------- cod heads for Lagos ----------
    {
      const QX = -7.7, QZ = 2.75 // Nusfjord
      kit.box(root, '#9a7a58', 1.75, 0.06, 1.05, QX + 0.05, 0.24, QZ); for (const x of [-0.7, 0.05, 0.8]) for (const z of [-0.4, 0.45]) kit.box(root, '#5d4636', 0.06, 0.32, 0.06, QX + x, -0.05, QZ + z)
      const quay = kit.live(root, QX, 0.3, QZ), crate = kit.live(quay, 0.38, 0, 0)
      for (const s of [-1, 1]) { kit.box(crate, '#c79a63', 0.72, 0.4, 0.035, 0, 0, s * 0.24); kit.box(crate, '#b98a55', 0.035, 0.4, 0.5, s * 0.35, 0, 0) }
      kit.box(crate, '#7b5a3a', 0.7, 0.03, 0.48); kit.sign(crate, 'LAGOS', 0.17, 0, 0.21, 0.262, { bg: '#c79a63', ink: '#3b2416', font: '800 84px Arial, sans-serif' })
      const head = (x: number, y: number, z: number, r: number) => {
        const g = kit.live(quay, x, y, z); g.rotation.y = r; g.scale.setScalar(1.2)
        kit.ball(g, '#c9a55e', 0.13, 0, 0.09, 0, 0.09, 0.075); kit.cone(g, '#b08c48', 0.09, 0.12, -0.1, 0.09, 0, 8).rotation.z = Math.PI / 2
        for (const s of [-1, 1]) { kit.ball(g, '#fff8e6', 0.034, 0.05, 0.13, s * 0.055); kit.ball(g, '#2a2024', 0.018, 0.066, 0.135, s * 0.075) }
        const jaw = kit.live(g, -0.02, 0.06, 0); kit.ball(jaw, '#e2c98c', 0.12, 0.04, -0.02, 0, 0.028, 0.06)
        return { g, jaw, x, y, z, r }
      }
      const heads = [head(0.24, 0.32, 0.06, -0.7), head(0.52, 0.34, -0.04, -1.3), head(0.4, 0.42, 0.1, -1), head(-0.2, 0, 0.25, -0.9)]
      const kitchen = kit.live(quay, -0.38, 0, -0.05), cook = kit.person(kitchen, -0.12, 0, -0.42, { coat: '#e08a1e', trousers: '#7a2f6b', skin: '#6b4028', hair: '#1a1418', size: 1.6, turn: 0.25 })
      kit.cone(cook.g, '#1f8a5b', 0.13, 0.28); kit.ball(cook.head, '#1f8a5b', 0.105, 0, 0.125, -0.02, 0.075); kit.ball(cook.head, '#ffd23f', 0.05, 0.05, 0.2, 0, 0.055); kit.ring(cook.head, '#ffd23f', 0.085, 0.016, 0, 0.1, 0).rotation.x = 1.4
      kit.rod(cook.armR, '#c79a63', [0.03, -0.1, 0.02], [0.03, -0.32, 0.2], 0.014)
      const pot = kit.live(kitchen, 0.02, 0, 0.1); kit.lathe(pot, '#3a3d44', [[0, 0], [0.2, 0], [0.26, 0.12], [0.24, 0.27], [0.27, 0.3], [0.22, 0.3], [0, 0.25]], 0, 0.05, 0, 18); kit.disk(pot, '#d9662a', 0.22, 0.02, 0, 0.3, 0); for (let i = 0; i < 4; i++) kit.cone(pot, '#ff9a3c', 0.05, 0.1, Math.cos(i * 1.6) * 0.14, 0, Math.sin(i * 1.6) * 0.14, 6)
      const puffs = [0, 1, 2].map(() => { const g = kit.live(kitchen); kit.ball(g, '#ffffff', 0.1); return g })
      const clack = (s: number, i: number): [number, () => void] => [s, () => sound.note([62, 57, 65, 57][i % 4], { voice: 'wood', dur: 0.12, vol: 0.2 })]
      secret('heads', quay, {
        seconds: 9.5,
        cues: [...[0.4, 0.6, 0.8, 1].map(clack), [1.6, () => { sound.glide(300, 900, { dur: 0.25, vol: 0.09 }); sparks.burst([QX - 0.4, 0.8, QZ - 0.05], { n: 18, colors: ['#ffd23f', '#1f8a5b', '#ffffff'], up: 1.1 }) }], ...[2.9, 3.4, 3.9, 4.4].map((s): [number, () => void] => [s, () => { sound.hiss({ from: 900, to: 300, dur: 0.2, vol: 0.12 }); sparks.burst([QX - 0.36, 0.7, QZ + 0.05], { n: 7, colors: ['#d9662a', '#ffb066'], up: 0.9, speed: 0.6 }) }]), ...[4.9, 5.1, 5.3, 5.5, 5.9, 6.1, 6.3, 6.5].map(clack), [7.4, () => sound.tune('67:.5 71:.5 74:.5 79', { bpm: 230, voice: 'glass', vol: 0.11 })]],
        idle(t) { const k = Math.max(0, Math.sin(t * 0.9) - 0.85) * 6; heads.forEach((h, i) => (h.jaw.rotation.z = -0.5 * k * Math.abs(Math.sin(t * 9 + i)))) },
        play(t) {
          const here = pop(part(t, 1.5, 1.9)) * (1 - ramp(t, 9, 9.3)), rattle = hold(t, 4.8, 4.9, 6.6, 6.8), taste = hold(t, 6.9, 7.2, 8.6, 9)
          kitchen.visible = here > 0.02; kitchen.scale.setScalar(Math.max(0.01, here || 0.01))
          heads.forEach((h, i) => {
            const q = part(t, 2.4 + i * 0.5, 2.9 + i * 0.5), back = t > 9.3
            h.jaw.rotation.z = -0.6 * Math.abs(Math.sin(t * 15 + i)) * hold(t, 0.3, 0.4, 1.1, 1.3)
            h.g.visible = back || q < 1
            h.g.position.set(lerp(h.x, -0.36, back ? 0 : q), (back ? h.y : lerp(h.y, 0.3, q)) + 0.65 * hop(q, 0, 1) * (back ? 0 : 1) + 0.05 * Math.abs(Math.sin(t * 15 + i)) * hold(t, 0.3, 0.4, 1.1, 1.3), lerp(h.z, 0.05, back ? 0 : q)); h.g.rotation.z = back ? 0 : q * 5
          })
          pot.rotation.z = 0.09 * Math.sin(t * 31) * rattle; pot.position.y = 0.05 * Math.abs(Math.sin(t * 15.7)) * rattle
          cook.armR.rotation.x = -1 + 0.35 * Math.sin(t * 6) * (1 - taste) - 1.5 * hold(t, 6.8, 7.1, 7.5, 7.8); cook.armL.rotation.z = -2.4 * hold(t, 7.5, 7.8, 8.6, 8.9); cook.g.position.y = 0.09 * Math.abs(Math.sin(t * 9)) * hold(t, 7.5, 7.7, 8.6, 8.8); cook.g.rotation.y = 0.25 + 0.25 * Math.sin(t * 5) * rattle
          puffs.forEach((p, i) => { const k = (t * 0.6 + i / 3) % 1; p.visible = t > 2.9; p.position.set(0.12 + 0.35 * k, 0.42 + k * 0.6, 0.12); p.scale.setScalar(0.35 + 0.7 * k) })
        },
        focus: 0.19, look: [-0.05, 0.9, -0.7], photo: 7.9,
      })
    }

    // ---------- the bass section ----------
    {
      const choir = kit.live(root, -4.4, 0, 5.8), at: V2[] = [[-1.15, -0.1], [-0.6, -0.5], [0, -0.65], [0.6, -0.5], [1.15, -0.1]]
      choir.scale.setScalar(1.3)
      const men = at.map(([x, z], i) => {
        const g = kit.live(choir, x, 0, z); g.rotation.y = -0.18 * (i - 2); g.scale.setScalar([1.05, 1.2, 1.5, 1.2, 1.05][i])
        kit.ball(g, '#8b8650', 0.17, 0, 0.1, 0, 0.5, 0.17); kit.ball(g, '#f3ecd8', 0.145, 0, 0.05, 0.045, 0.46, 0.14)
        for (const s of [-1, 1]) { kit.ball(g, '#ffffff', 0.05, s * 0.1, 0.42, 0.09); kit.ball(g, '#1d1a22', 0.026, s * 0.105, 0.425, 0.13); const f = kit.cut(g, '#77733f', [[0, 0], [s * 0.18, -0.05], [s * 0.16, 0.08]], 0.02, s * 0.13, 0.12, 0.05); f.name = 'fin' }
        kit.rod(g, '#d9cfae', [0, 0.27, 0.17], [0, 0.17, 0.2], 0.012)
        const mouth = kit.live(g, 0, 0.33, 0.135); kit.ball(mouth, '#5a2328', 0.065, 0, 0, 0, 0.05, 0.03)
        const ring = kit.live(choir, x, 0.025, z), r = kit.ring(ring, '#d8f3f6', 0.27, 0.018); r.rotation.x = Math.PI / 2
        return { g, mouth, ring }
      })
      const lady = cod(choir, 0, 0, 0, 1.6); kit.ball(lady, '#ff9fb5', 0.05, 0.1, 0.13, 0.03, 0.035)
      const heart = kit.live(choir); for (const s of [-1, 1]) { kit.ball(heart, '#ff5d7a', 0.11, s * 0.075, 0.1, 0, 0.11, 0.06) } kit.cone(heart, '#ff5d7a', 0.165, 0.22, 0, -0.14, 0, 12).rotation.x = Math.PI; heart.children[2].position.y = 0.07
      const orbit = along([[-2.6, 0.5], [-1.4, 0.75], [-0.3, 0.6], [0.8, 0.75], [1.5, 0.55], [1, 0.95], [0.35, 0.35]])
      const low = (s: number, n: number): [number, () => void] => [s, () => sound.note(n, { voice: 'brass', dur: 0.32, vol: 0.13 })]
      secret('choir', choir, {
        seconds: 9.5,
        cues: [[0.3, () => { splash(-4.6, 5.4, 20); sound.hiss({ from: 400, to: 1100, dur: 0.5, vol: 0.12 }) }], low(1.2, 36), low(1.6, 36), low(1.8, 36), low(2.4, 31), low(2.8, 36), low(3.2, 38), low(3.4, 38), low(4, 31), low(4.4, 36), low(4.8, 36), low(5, 36), low(5.6, 29), [6.2, () => sound.tune('72:.5 76:.5 79', { bpm: 200, voice: 'glass', vol: 0.1 })], [7.5, () => { splash(-4.6, 5.4, 24); sparks.burst([-4.6, 0.3, 5.6], { n: 40, colors: ['#ffd9a0', '#fff0cf', '#ffb870'], up: 1.6, speed: 1.2 }); sound.hiss({ from: 1100, to: 300, dur: 0.5, vol: 0.16 }) }], [8, () => sound.glide(130, 70, { dur: 0.7, type: 'sawtooth', vol: 0.06 })]],
        idle(t) { men.forEach((m, i) => { m.g.position.y = i === 2 ? -0.62 : -0.44; m.g.position.y += 0.05 * Math.sin(t * 1.6 + i); const k = (t * 0.5 + i * 0.37) % 1; m.ring.scale.setScalar(0.4 + 0.9 * k) }) },
        play(t) {
          const sing = hold(t, 1, 1.2, 5.9, 6.1)
          men.forEach((m, i) => {
            const solo = i === 2, up = ramp(t, 0.2 + Math.abs(i - 2) * 0.12, 0.9), sad = solo ? 0 : ramp(t, 6.4, 7.4), dive = solo ? ramp(t, 7.2, 7.6) : 0, back = ramp(t, 8.9, 9.4)
            const low = solo ? -0.62 : -0.44, high = 0.12
            m.g.position.y = lerp(low + (high - low) * up - 0.4 * sad - 1.1 * dive, low, back)
            const beat = Math.abs(Math.sin(t * 7.85 + (i % 2) * 0.6)) * sing
            m.mouth.scale.set(1 + 0.3 * beat, 0.35 + 1.5 * beat, 1); m.g.rotation.z = 0.1 * Math.sin(t * 3.9 + (solo ? 1.5 : 0)) * sing; m.g.rotation.x = -0.12 * beat + 0.35 * sad * (1 - back)
            m.ring.scale.setScalar(0.4 + 0.9 * ((t * (0.5 + sing) + i * 0.37) % 1))
          })
          const k = ramp(t, 1.4, 6), v = orbit.getPointAt(k), d = orbit.getTangentAt(k), dive = part(t, 7.2, 7.6)
          lady.visible = t > 1.3 && dive < 1
          lady.position.set(v.x, 0.1 + 0.07 * Math.sin(t * 5) - 0.6 * dive - 0.4 * (1 - part(t, 1.4, 1.8)), v.z); lady.rotation.set(0, k < 1 ? -Math.atan2(d.z, d.x) + 0.2 * Math.sin(t * 9) : 1.9, 0.2 * hold(t, 6, 6.3, 7, 7.2) - 1 * dive)
          heart.visible = t > 6.1 && t < 7.5; heart.position.set(0.15, 1.15 + 0.35 * part(t, 6.1, 7.5), 0); heart.scale.setScalar(Math.max(0.01, 1.5 * (pop(part(t, 6.1, 6.4)) || 0.01)))
        },
        focus: 0.22, look: [0, 0.7, -0.9], photo: 5,
      })
    }

    // ---------- golf at midnight ----------
    {
      const GX = 6.9, GZ = -5.6
      const here = (o: V2[]) => o.map(([x, z]): V2 => [x + GX - 9.5, z + GZ - 5.9])
      kit.area(root, '#5fc25a', here([[8.7, 5.9], [9.2, 5.3], [10.1, 5.3], [10.4, 6], [9.9, 6.6], [9, 6.5]]), { y: G, h: 0.02 }); kit.area(root, sand, here([[8.55, 6.35], [8.8, 6.2], [9.1, 6.5], [8.9, 6.75]]), { y: G, h: 0.025 })
      const tee = kit.live(root, GX, G + 0.02, GZ)
      kit.rod(tee, '#f7f4ea', [-0.55, 0, -0.2], [-0.55, 0.85, -0.2], 0.016); kit.cut(tee, '#e4342c', [[0, 0], [0.32, 0.1], [0, 0.22]], 0.02, -0.55, 0.62, -0.2); kit.disk(tee, '#26302a', 0.055, 0.006, -0.55, 0, -0.2)
      const player = kit.person(tee, 0.1, 0, 0.2, { coat: '#f3d25a', trousers: '#6a8fbf', hat: '#e4342c', size: 1.4, turn: 0.2 }), club = kit.live(player.g, 0, 0.27, 0.12)
      kit.rod(club, '#c9d2d8', [0, 0, 0], [0.03, -0.24, 0.12], 0.012); kit.box(club, '#5b636b', 0.07, 0.04, 0.035, 0.05, -0.27, 0.12)
      const ball = kit.live(tee), glow = kit.halo(ball, '#fff2c0', 0.8, 0, 0, 0, { strength: 0.7 }); glow.name = 'glow'; kit.ball(ball, '#ffffff', 0.05)
      const sun = kit.live(tee), disc = kit.live(sun); kit.ball(disc, kit.lit('#ffb347'), 0.62); kit.halo(disc, '#ff9440', 5.2, 0, 0, 0, { strength: 0.75, always: true }); kit.halo(disc, '#ffd9a0', 2.2, 0, 0, 0, { strength: 0.8, always: true })
      const T0 = new T.Vector3(0.42, 0.05, 0.36), edge = new T.Vector3(1.6, -0.7, -3), cup = new T.Vector3(-0.55, 0.03, -0.2)
      secret('golf', tee, {
        seconds: 10,
        when: 'night',
        otherwise: 'Playing golf in the afternoon? Anyone can do that. Come back at midnight.',
        cues: [[0.4, () => sound.tune(Array(6).fill('76:.5').join(' '), { bpm: 150, vol: 0.05 })], [1.9, () => { sound.note(79, { voice: 'wood', vol: 0.2 }); sound.glide(500, 1500, { dur: 0.7, vol: 0.06 }) }], [2.9, () => { const p = tee.localToWorld(edge.clone()); splash(p.x, p.z, 14) }], [3.4, () => sound.tune('55 62 67 71 74:3', { bpm: 150, voice: 'organ', vol: 0.12 })], [7.5, () => sound.note(72, { voice: 'wood', vol: 0.12 })], [8.2, () => { sound.tune('84:.5 88:.5 91', { bpm: 240, voice: 'glass', vol: 0.1 }); sparks.burst([GX - 0.55, G + 0.2, GZ - 0.2], { n: 16, colors: ['#ffd98a', '#ffffff'], up: 1.1 }) }], [8.7, () => sound.glide(330, 150, { dur: 0.8, vol: 0.06 })]],
        idle(t) { club.rotation.x = 0.12 * Math.sin(t * 2) },
        play(t) {
          const back = hold(t, 0.8, 1.6, 1.75, 1.9), through = hold(t, 1.85, 2, 3, 3.6), fly = part(t, 1.9, 2.9), putt = part(t, 7.5, 8.2)
          club.rotation.set(0, 0, -2.3 * back + 2.4 * through + 0.4 * hold(t, 7, 7.3, 7.5, 7.7)); player.g.rotation.y = 0.2 - 0.5 * back + 0.9 * through + 0.4 * ramp(t, 3.6, 4) * (1 - ramp(t, 6.4, 6.9)) - 0.0
          player.armL.rotation.x = player.armR.rotation.x = -0.7 - 0.9 * Math.max(back, through); player.head.rotation.y = 0.7 * hold(t, 2, 2.4, 6.2, 6.8)
          player.head.rotation.x = -0.5 * hold(t, 8.6, 8.9, 9.4, 9.8); player.armL.rotation.x -= 1.5 * hold(t, 8.6, 8.9, 9.4, 9.8)
          ball.visible = t < 2.9 || t > 6.6
          if (t < 1.9 || t > 9.7) ball.position.copy(T0)
          else if (t < 2.9) { ball.position.lerpVectors(T0, edge, fly); ball.position.y += 2.4 * hop(fly, 0, 1) }
          else { ball.position.lerpVectors(T0, cup, putt); ball.position.y += 0.25 * hop(t, 6.6, 7) - (putt === 1 ? 0.06 : 0) }
          // Something comes up where the ball went down, rolls along the edge of the world, and will not set.
          const up = hold(t, 3.2, 4.4, 9.1, 9.8), roll = part(t, 3.2, 9.8)
          sun.visible = up > 0.01; sun.position.set(lerp(edge.x, 2.3, roll), lerp(-2, 1.25 - 0.75 * hop(t, 4.4, 9), up), lerp(edge.z, -0.6, roll))
        },
        focus: 0.23, look: [0.8, 0.7, -0.9], photo: 5.4,
      })
    }

    // ---------- Reine: everybody takes the same picture ----------
    {
      // The stone stairs up Reinebringen, laid on the mountain as it is.
      const S = 34, stair = Array.from({ length: S + 1 }, (_, i) => { const k = i / S, x = -11.75 + 0.42 * (1 - k) * Math.sin(k * 11 + 0.6), z = lerp(2, 1.06, k); return new T.Vector3(x, ground(x, z) + 0.02, z) })
      stair.forEach((v) => kit.box(root, '#d3cfc4', 0.15, 0.05, 0.06, v.x, v.y - 0.03, v.z))
      const village = kit.live(root, -10.4, 0, 3.2), way = new T.CatmullRomCurve3(stair.map((v) => v.clone().sub(village.position)))
      const walkers = ['#e4573d', '#3fa7d6', '#ffd23f'].map((c, i) => { const p = kit.person(village, 0, 0, 0, { coat: c, hat: ['#ffd23f', '#e4573d', '#5c7a8c'][i], size: 0.95 }); p.g.visible = false; p.g.position.copy(way.getPointAt(0)); kit.box(p.g, '#33405a', 0.14, 0.16, 0.08, 0, 0.18, -0.1); return p })
      const cameras = walkers.map((p) => { const g = kit.live(p.g, 0, 0.42, 0.17); kit.box(g, '#1d1a22', 0.13, 0.08, 0.05); kit.disk(g, '#5b636b', 0.03, 0.05, 0, 0.04, 0.02).rotation.x = Math.PI / 2; return g })
      // The famous picture, with a white edge all round, like the ones people send home.
      // It hangs between the hikers and the roofs, and leans back to face the people behind the hikers: us.
      const VIEW = (-105 * Math.PI) / 180, card = kit.live(village, -0.95, 2.1, -0.35); card.rotation.order = 'YXZ'; for (const s of [-1, 1]) { kit.box(card, '#ffffff', 2.5, 0.13, 0.05, 0, s * 0.8 - 0.065, 0); kit.box(card, '#ffffff', 0.13, 1.6, 0.05, s * 1.19, -0.8, 0) }
      const words = kit.live(card, 0, -1.02, 0.03); for (const s of [0, 1]) kit.sign(words, 'WISH YOU WERE HERE', 0.2, 0, 0, s * -0.06, { bg: '#ffffff', ink: '#b92f27' }).rotation.y = s * Math.PI
      const eye = kit.live(village)
      const smoke = [0, 1, 2].map(() => { const g = kit.live(village); kit.ball(g, '#eef0ef', 0.08); return g }), puff = (t: number) => smoke.forEach((g, i) => { const k = (t * 0.22 + i / 3) % 1; g.position.set(0.05 + 0.25 * k, 0.95 + 0.6 * k, 0.5); g.scale.setScalar(0.4 + k * (1.4 - k)) })
      const flashes = [7.2, 7.6, 7.9, 8.8]
      act('reine', village, {
        seconds: 12.5,
        cues: [...Array.from({ length: 11 }, (_, i): [number, () => void] => [0.4 + i * 0.4, () => sound.note(55 + i * 2, { voice: 'wood', dur: 0.1, vol: 0.1 })]), ...flashes.map((s, i): [number, () => void] => [s, () => { sound.hiss({ from: 5000, to: 2500, dur: 0.07, vol: 0.12 }); const v = stair[S - 1 - (i % 3) * 3]; sparks.burst([v.x, v.y + 0.55, v.z + 0.2], { n: 9, colors: ['#ffffff', '#fff6c9'], up: 0.5, speed: 0.6 }) }]), [8.7, () => sound.tune('67:.5 72:.5 76:.5 79:2', { bpm: 230, voice: 'glass', vol: 0.1 })]],
        idle: puff,
        play(t) {
          puff(t)
          walkers.forEach((p, i) => {
            const k = ramp(t, 0.3 + i * 0.35, 4.6 + i * 0.35) * (0.98 - i * 0.09), v = way.getPointAt(k), up = hold(t, 6.6, 7, 9.2, 9.5), yes = hold(t, 9.6, 9.8, 11, 11.3)
            p.g.visible = t > 0.1 && t < 12.2
            p.g.position.set(v.x, v.y + 0.02 + 0.12 * Math.abs(Math.sin(t * 8 + i)) * yes, v.z); p.g.rotation.y = lerp(Math.PI, 0.9, ramp(t, 4.6 + i * 0.1, 5 + i * 0.1))
            p.walk(t * 13, t < 4.6 + i * 0.35 ? 0.7 : 0)
            if (t > 4.95) { p.armL.rotation.x = p.armR.rotation.x = -1.7 * up; p.armL.rotation.z = -2.6 * yes; p.armR.rotation.z = 2.6 * yes } else { p.armL.rotation.z = p.armR.rotation.z = 0 }
            cameras[i].visible = up > 0.4
          })
          const drop = pop(part(t, 8.3, 8.75)), off = ramp(t, 11.7, 12.2); card.visible = t > 8.3 && off < 1
          card.position.y = 1.5 + 2.2 * (1 - drop) + 2.4 * off; card.rotation.set(-0.6, VIEW, -0.04 * drop + 0.1 * boing(t, 8.75, 14, 4))
          const round = ramp(t, 4.7, 7.4); eye.position.set(lerp(-0.4, -0.75, round), lerp(1.9 + 0.7 * ramp(t, 1.5, 4.6), 1.7, round), lerp(-0.4, -0.5, round))
        },
        // First up the mountain with them, then over their shoulders: this is the picture.
        walk: [[0, 0, 36], [4.6, 0, 36], [7.4, -105, 52, 0.5]],
        focus: 0.24, look: eye, photo: 10,
      })
    }

    // ---------- the church that was built for visitors ----------
    {
      const nave = kit.live(root, 9.3, G, 0.6), wood = '#e0b04c', slate = '#3f454d'; nave.rotation.y = 0.12
      const hall = kit.live(nave)
      kit.house(hall, wood, 0, -0.15, { w: 0.62, d: 1.15, h: 0.52, roof: slate, pitch: 0.75, chimney: false, door: false })
      { const g = kit.group(hall, 0, 0, -0.3); g.rotation.y = Math.PI / 2; kit.house(g, wood, 0, 0, { w: 0.5, d: 1.05, h: 0.5, roof: slate, pitch: 0.75, chimney: false, door: false }) }
      kit.box(hall, wood, 0.3, 1.1, 0.3, 0, 0, 0.5); kit.box(hall, '#fff8ec', 0.33, 0.05, 0.33, 0, 1.08, 0.5); kit.cone(hall, slate, 0.24, 0.75, 0, 1.12, 0.5, 4).rotation.y = Math.PI / 4
      for (const s of [-1, 1]) kit.cone(hall, slate, 0.07, 0.24, s * 0.31, 0.62, 0.42, 4)
      kit.box(hall, kit.window, 0.09, 0.2, 0.02, 0, 0.7, 0.65); kit.box(hall, '#5c3d28', 0.18, 0.3, 0.03, 0, 0, 0.65); kit.rod(hall, '#e9b93c', [0, 1.85, 0.5], [0, 2.02, 0.5], 0.012); kit.rod(hall, '#e9b93c', [-0.05, 1.96, 0.5], [0.05, 1.96, 0.5], 0.012)
      const flock = Array.from({ length: 12 }, (_, i) => man(nave, 0, 0, 0, ['#e0a92e', '#c97b3b', '#5c7a8c', '#d8573c', '#6f8a55'][i % 5], 0.8)), late = flock[11]
      const fish = cod(late, 0.12, 0.2, 0.1, 0.55); fish.rotation.y = -0.5
      const notes = [0, 1, 2, 3].map((i) => { const g = kit.live(nave); kit.ball(g, '#ffd23f', 0.06, 0, 0, 0, 0.045); kit.rod(g, '#ffd23f', [0.05, 0, 0], [0.05, 0.24, 0], 0.012); if (i % 2) kit.rod(g, '#ffd23f', [0.05, 0.24, 0], [0.13, 0.17, 0], 0.014); return g })
      const lane = [-1, 1].map((s) => along([[s * 1.15, 1.15], [s * 0.7, 1.05], [s * 0.15, 0.95], [0, 0.6]]))
      act('vagan', nave, {
        seconds: 10,
        cues: [[0.2, () => sound.note(67, { voice: 'bell', dur: 1.6, vol: 0.14 })], [1.1, () => sound.note(62, { voice: 'bell', dur: 1.6, vol: 0.14 })], [2, () => sound.note(67, { voice: 'bell', dur: 1.6, vol: 0.12 })], [5, () => sound.tune('55 59 62 67 66 62 64 62:3', { bpm: 150, voice: 'organ', vol: 0.13 })], [8, () => sound.note(45, { voice: 'wood', vol: 0.2 })]],
        play(t) {
          const sing = hold(t, 4.8, 5.2, 7.7, 8.1)
          flock.forEach((m, i) => {
            const slow = m === late, a = 0.2 + i * 0.3, k = part(t, a, a + (slow ? 4.4 : 1.7)) * (slow ? 0.93 : 1)
            m.visible = t > a && k < 1 && t < 9.7
            walk(m, lane[i % 2], k, 0); m.position.y = 0.07 * Math.abs(Math.sin(t * 10 + i)) * (k < 0.92 ? 1 : 0)
          })
          // No room for the last one. He listens from the steps, with his dinner.
          if (t > 7.8) late.rotation.y += 2.8 * ramp(t, 7.8, 8.1)
          late.rotation.z = 0.14 * Math.sin(t * 5) * hold(t, 5.3, 5.6, 7.6, 7.9)
          hall.scale.set(1 + 0.05 * sing * Math.sin(t * 5), 1 + 0.06 * sing * Math.sin(t * 5 + 1.5), 1)
          notes.forEach((g, i) => { const k = ((t - 5) / 1.7 + i / 4) % 1; g.visible = t > 5 && t < 7.9; g.position.set((i - 1.5) * 0.35 + 0.1 * Math.sin(k * 7), 1 + 1.1 * Math.max(0, k), 0.5); g.scale.setScalar(Math.max(0.01, 1.5 * Math.sin(Math.max(0, k) * Math.PI))) })
        },
        focus: 0.24, look: [0, 0.7, 0.8], photo: 5.8,
      })
    }

    // ---------- Røst: a gentleman from Venice ----------
    {
      const shore = kit.live(root, -18.05, G, -0.25)
      const wreck = kit.live(shore, 1.35, -G, 0.75), planks = hull(wreck, 1, '#6d4a33', 0.2, 0.3); planks.rotation.x = 0.35; kit.rod(wreck, '#8a6a48', [0.05, 0.1, 0], [0.18, 0.6, 0.2], 0.022)
      const lord = kit.person(shore, 0, 0, 0, { coat: '#8f1f3a', trousers: '#2b2028', hair: '#3b2416', size: 1.35 }); kit.disk(lord.head, '#8f1f3a', 0.12, 0.07, 0, 0.12, -0.01, 0.1, 12); kit.tube(lord.head, '#e9b93c', [[0.08, 0.17, 0], [0.13, 0.26, -0.02], [0.08, 0.32, -0.06]], 0.016); kit.ball(lord.g, '#f3ead2', 0.075, 0, 0.33, 0, 0.03)
      const local = kit.person(shore, 0, 0, 0, { coat: '#6f7a55', trousers: '#4a4038', hair: '#d9a84e', hat: '#b92f27', size: 1.3 })
      const cow = kit.live(shore); kit.ball(cow, '#f3ece0', 0.26, 0, 0.3, 0, 0.15, 0.14); kit.ball(cow, '#5b3a2a', 0.13, -0.08, 0.36, 0.05, 0.09, 0.11); kit.ball(cow, '#5b3a2a', 0.1, 0.29, 0.42, 0, 0.08, 0.075); kit.ball(cow, '#e8b8a8', 0.055, 0.37, 0.39, 0)
      for (const s of [-1, 1]) { kit.cone(cow, '#efe6d2', 0.02, 0.09, 0.27, 0.48, s * 0.06, 5); for (const u of [-0.15, 0.15]) kit.rod(cow, '#f3ece0', [u, 0.22, s * 0.07], [u, 0, s * 0.07], 0.026) }
      const bundle = kit.live(lord.g, 0, 0.3, 0.17); for (let i = 0; i < 5; i++) kit.ball(bundle, i % 2 ? '#cdb98c' : '#b8a272', 0.17, 0, i * 0.045, 0, 0.022, 0.05).rotation.y = i * 0.35
      const heart = kit.live(shore); for (const s of [-1, 1]) kit.ball(heart, '#ff5d7a', 0.09, s * 0.06, 0.06, 0, 0.09, 0.05); kit.cone(heart, '#ff5d7a', 0.13, 0.18, 0, -0.12, 0, 10).rotation.x = Math.PI; heart.children[2].position.y = 0.04
      const steam = [0, 1].map(() => { const g = kit.live(shore); kit.ball(g, '#ffffff', 0.07); return g })
      secret('querini', shore, {
        seconds: 10,
        cues: [[0.2, () => sound.hiss({ from: 700, to: 250, dur: 1.2, vol: 0.14 })], [0.9, () => sound.tune('76:.3 77:.3 76:.3 77:.3', { bpm: 300, voice: 'wood', vol: 0.08 })], [2.7, () => sound.glide(170, 120, { dur: 0.8, type: 'sawtooth', vol: 0.06 })], [4.6, () => sound.tune('60:.5 64:.5 67', { bpm: 200, voice: 'wood', vol: 0.12 })], [6.2, () => sound.note(45, { voice: 'wood', vol: 0.22 })], [7, () => sound.tune('67:.5 72:.5 76:.5 74:.5 72:.5 76:2', { bpm: 210, voice: 'brass', vol: 0.09 })]],
        idle(t) { lord.g.rotation.z = 0.035 * Math.sin(t * 22) * Math.max(0, Math.sin(t * 0.8)); wreck.rotation.x = 0.06 * Math.sin(t * 1.3); cow.visible = false },
        play(t) {
          const cold = 1 - ramp(t, 4.6, 5.2), come = ramp(t, 1.6, 3.2), give = ramp(t, 5.6, 6.2), joy = hold(t, 6.8, 7, 8.8, 9.1), home = ramp(t, 9.2, 9.8)
          wreck.rotation.x = 0.06 * Math.sin(t * 1.3)
          lord.g.position.set(0.55, 0.1 * Math.abs(Math.sin(t * 8)) * joy, 0.35); lord.g.rotation.set(0, 0.2 - 1.2 * hold(t, 3, 3.4, 9.2, 9.7), 0.045 * Math.sin(t * 38) * cold * (t > 0 ? 1 : 0))
          lord.armL.rotation.set(-1 * cold - 1.5 * give * (1 - home), 0, 0.5 * cold); lord.armR.rotation.set(-1 * cold - 1.5 * give * (1 - home), 0, -0.5 * cold)
          if (t > 9.8) { lord.armL.rotation.set(-1, 0, 0.5); lord.armR.rotation.set(-1, 0, -0.5) }
          // Out looking for a cow, he finds an Italian. The cow finds him too.
          local.g.visible = t > 1.5 && t < 9.7; local.g.position.set(lerp(-1.35, -0.12, come), 0.1 * Math.abs(Math.sin(t * 8 + 1)) * joy, lerp(-0.3, 0.5, come)); local.g.rotation.y = 1.4; local.walk(t * 11, come > 0 && come < 1 ? 0.7 : 0)
          local.armR.rotation.x = -1.5 * hold(t, 5, 5.5, 6.1, 6.4)
          const trot = ramp(t, 2, 3.8); cow.visible = t > 1.9 && t < 9.7; cow.position.set(lerp(-1.4, 0.02, trot), 0.04 * Math.abs(Math.sin(t * 9)) * (trot < 1 ? 1 : 0), lerp(0, 0.05, trot)); cow.rotation.set(0, -0.35, 0.18 * hold(t, 4, 4.2, 5.2, 5.5))
          heart.visible = t > 4.3 && t < 6; heart.position.set(0.35, 0.95 + 0.25 * part(t, 4.3, 6), 0.2); heart.scale.setScalar(Math.max(0.01, 1.3 * (pop(part(t, 4.3, 4.6)) || 0.01)))
          bundle.visible = give > 0.5 && home < 1
          steam.forEach((g, i) => { const k = (t * 0.9 + i / 2) % 1; g.visible = t > 0 && t < 4.5; g.position.set(0.6, 0.62 + 0.3 * k, 0.5); g.scale.setScalar(0.3 + 0.7 * k) })
        },
        focus: 0.17, look: [0.2, 0.7, 0.2], photo: 7.6,
      })
    }

    // ---------- the bay with no name ----------
    {
      const bay = kit.live(root, -14.35, G + 0.02, 0.4); bay.rotation.y = 0.12
      const hues = ['#9a7a58', '#5f8aa5', '#b98a58', '#d98b3a', '#8a6a4c', '#6f9a8f', '#c9a878', '#b5482f']
      // Twenty-two bits of flotsam: where each lies on the sand, and where it ends up in the cabin.
      const bits = Array.from({ length: 22 }, (_, i) => {
        const g = kit.live(bay), roof = i > 15, side = i % 4, row = Math.floor(i / 4)
        if (roof) kit.box(g, hues[(i * 3) % 8], 0.15, 0.03, 0.48); else kit.box(g, hues[(i * 5) % 8], side > 1 ? 0.04 : 0.62, 0.085, side > 1 ? 0.5 : 0.04)
        const to: V3 = roof ? [(i - 18.5) * 0.13, 0.36 + 0.03 * (i - 16), -0.28] : side > 1 ? [side === 2 ? -0.3 : 0.3, row * 0.09, -0.28] : [0, row * 0.09, side ? -0.05 : -0.52]
        return { g, to, from: [(dice(i, 1) - 0.5) * 1.15 - 0.05, 0.01, 0.15 + dice(i, 2) * 0.55] as V3, turn: dice(i, 3) * 5 }
      })
      const inside = kit.live(bay, 0, 0, -0.28); kit.box(inside, kit.glow('#ffb45c', '#4a3a2e'), 0.16, 0.17, 0.02, 0.12, 0.13, 0.255); kit.box(inside, '#3b2a20', 0.13, 0.27, 0.02, -0.13, 0, 0.255); kit.rod(inside, '#4a4f58', [0.2, 0.4, -0.05], [0.2, 0.68, -0.05], 0.028)
      const smoke = [0, 1, 2].map(() => { const g = kit.live(bay); kit.ball(g, '#f2f3f2', 0.09); return g })
      const lads = ['#d8573c', '#3f6d8f'].map((c, i) => { const p = kit.person(bay, 0, 0, 0, { coat: c, trousers: '#3a4038', hair: i ? '#c9a05a' : '#5a4030', size: 1.1 }); kit.ball(p.head, i ? '#c9a05a' : '#5a4030', 0.07, 0, 0.02, 0.035, 0.06, 0.05); return p })
      const litter = Array.from({ length: 9 }, (_, i) => { const g = kit.live(bay); if (i % 3 === 0) kit.ball(g, '#ff8a3c', 0.08); else if (i % 3 === 1) { kit.disk(g, '#4fb0d8', 0.035, 0.13, 0, 0, 0); kit.disk(g, '#ffffff', 0.018, 0.04, 0, 0.13, 0) } else kit.box(g, '#f2c230', 0.17, 0.09, 0.11); return g })
      const sacks = [0, 1, 2].map((i) => { const g = kit.live(bay, 0.5 + (i % 2) * 0.3, 0, 0.25 + i * 0.17); kit.ball(g, '#f7f7f2', 0.17, 0, 0.13, 0, 0.17); kit.cone(g, '#f7f7f2', 0.07, 0.12, 0, 0.27, 0, 7); return g })
      const tally = kit.live(bay, 0.1, 1.35, 0.1); kit.sign(tally, '3 TONNES', 0.26, 0, 0, 0, { font: '800 84px Arial, sans-serif' })
      const smoking = (t: number, k = 1) => smoke.forEach((g, i) => { const q = (t * 0.25 + i / 3) % 1; g.position.set(0.2 + 0.3 * q, 0.72 + 0.7 * q, -0.33); g.scale.setScalar(Math.max(0.01, k * (0.3 + q * (1.5 - q)))) })
      const built = (i: number) => 2 + i * 0.13
      secret('flotsam', bay, {
        seconds: 10.5,
        cues: [[0.2, () => sound.hiss({ from: 900, to: 300, dur: 1.4, vol: 0.18 })], ...bits.filter((_, i) => i % 2).map((_, i): [number, () => void] => [built(i * 2) + 0.35, () => sound.note(50 + i * 2, { voice: 'wood', dur: 0.08, vol: 0.15 })]), [5.3, () => sound.tune('60:.5 64:.5 67', { bpm: 220, voice: 'wood', vol: 0.12 })], ...[6.2, 6.8, 7.4].map((s): [number, () => void] => [s, () => sound.hiss({ from: 700, to: 300, dur: 0.25, vol: 0.12 })]), [7.8, () => sound.tune('67:.5 71:.5 74:.5 79:2', { bpm: 230, voice: 'glass', vol: 0.11 })]],
        idle: (t) => smoking(t),
        play(t) {
          const on = t > 0 && t < 9.9, stand = on ? 1 - part(t, 0.05, 0.4) + ramp(t, 4.9, 5.2) : 1
          // One storm, and it is all over the beach. Then it goes up again, plank by plank.
          bits.forEach(({ g, to, from, turn }, i) => { const k = on ? 1 - ramp(t, 0.1, 0.8) + ramp(t, built(i), built(i) + 0.4) : 1; g.position.set(lerp(from[0], to[0], k), lerp(from[1], to[1], k) + (k > 0 && k < 1 ? 0.5 * hop(k, 0, 1) : 0), lerp(from[2], to[2], k)); g.rotation.y = turn * (1 - k) })
          inside.visible = stand > 0.5; smoking(t, on ? 1 - hold(t, 0, 0.3, 5, 5.6) : 1)
          lads.forEach((p, i) => {
            const s = i ? 1 : -1, here = hold(t, 0.9, 1.3, 9.4, 9.8), tidy = hold(t, 5.6, 6, 7.4, 7.8), yes = hold(t, 7.8, 8, 9, 9.3)
            p.g.visible = here > 0.02; p.g.scale.setScalar(1.1 * Math.max(0.01, here)); p.g.position.set(s * 0.5 + 0.13 * Math.sin(t * 2.6 + i * 2) * (1 - yes) + 0.2 * tidy * Math.sin(t * 5 + i), 0.1 * Math.abs(Math.sin(t * 8 + i)) * yes, 0.12 + 0.3 * tidy); p.g.rotation.y = lerp(Math.PI + s * 0.9, -s * 0.3, ramp(t, 5, 5.5)); p.walk(t * 9, t < 7.6 ? 0.5 : 0)
            if (yes > 0) { p.armL.rotation.x = p.armR.rotation.x = 0 } else if (t < 5) p.armL.rotation.x = p.armR.rotation.x = -1.4 + 0.5 * Math.sin(t * 14 + i)
            p.armL.rotation.z = -2.6 * yes; p.armR.rotation.z = 2.6 * yes
          })
          litter.forEach((g, i) => { const a = 5.8 + (i % 3) * 0.6 + Math.floor(i / 3) * 0.14, k = part(t, a, a + 0.45), v = sacks[i % 3].position; g.visible = on && t > 0.3 && k < 1; g.position.set(lerp((dice(i, 7) - 0.6) * 1.1, v.x, k), 0.04 + 0.6 * hop(k, 0, 1) + 0.1 * k, lerp(0.35 + dice(i, 8) * 0.4, v.z, k)); g.rotation.z = 1.4 + k * 6 })
          sacks.forEach((g, i) => { const k = pop(part(t, 6.15 + i * 0.6, 6.5 + i * 0.6)) * (1 - ramp(t, 9.4, 9.8)); g.visible = on && t > 6.15 + i * 0.6; g.scale.setScalar(Math.max(0.01, k || 0.01)) })
          const k = pop(part(t, 7.7, 8.1)) * (1 - ramp(t, 9.3, 9.6)); tally.visible = t > 7.7 && k > 0.02; tally.scale.setScalar(Math.max(0.01, k || 0.01))
        },
        focus: 0.18, look: [0, 0.6, 0.1], photo: 8.3,
      })
    }

    // ---------- traffic ----------
    // One line from Svolvær to Å and back. Whoever is in the tunnel cannot be seen.
    const drive = new T.CatmullRomCurve3(e10.flat().map(([x, z]) => new T.Vector3(x, 0, z)))
    const lifted = ({ x, z }: T.Vector3) => { for (const [a, b, lift] of bridges) { const dx = b[0] - a[0], dz = b[1] - a[1], q = dx * dx + dz * dz, k = ((x - a[0]) * dx + (z - a[1]) * dz) / q; if (k > 0 && k < 1 && Math.abs((x - a[0]) * dz - (z - a[1]) * dx) < 0.25 * Math.sqrt(q)) return G + 0.06 + lift * Math.sin(k * Math.PI) } return G + 0.04 }
    const cars = ['#e4573d', '#f3efe4', '#2f6fb0', '#e0a92e'].map((c, i) => { const g = i === 1 ? kit.car(root, c, 0, 0, 0, 'plain') : kit.car(root, c); if (i === 1) { kit.box(g, '#f3efe4', 0.44, 0.2, 0.22, -0.04, 0.14, 0); kit.box(g, kit.window, 0.2, 0.07, 0.23, -0.08, 0.22, 0) } g.scale.setScalar(0.4); return g }) // the white one is a camper van, of course
    const spot = new T.Vector3(), dir = new T.Vector3()
    const working = ['#e4573d', '#2f7a6a', '#f3efe4'].map((c) => kit.boat(root, 0, 0, { color: c, len: 0.95 }))
    const ferry = kit.live(root); kit.cut(ferry, '#1f3f66', [[-0.95, 0.24], [-0.9, 0], [0.8, 0], [1.05, 0.26]], 0.52); kit.box(ferry, '#ffffff', 1.65, 0.2, 0.46, -0.05, 0.24, 0); kit.box(ferry, kit.window, 1.5, 0.06, 0.47, -0.05, 0.31, 0); kit.box(ferry, '#ffffff', 0.75, 0.16, 0.38, 0.2, 0.44, 0); kit.box(ferry, kit.window, 0.6, 0.06, 0.39, 0.24, 0.5, 0); kit.box(ferry, '#1f3358', 0.16, 0.22, 0.2, -0.35, 0.44, 0) // from Bodø to Moskenes
    const lineOut = along([[-11.3, 5.1], [-9, 5.7], [-7.6, 7.3], [-4, 8], [0, 7.95], [3.2, 9.3], [5.6, 9.5], [8, 9.4]])

    // ---------- air ----------
    const gulls = [0, 1, 2].map((i) => kit.gull(root, 0, 3, 0, 1.2 + i * 0.1))
    const eagle = kit.gull(root, 0, 5, 0, 2.4, '#5b4636')
    every((t) => {
      gulls.forEach((g, i) => { const a = t * 0.33 + i * 2.1, r = 2.4 + i * 0.7; g.position.set(8 + Math.cos(a) * r, 3.7 + i * 0.35 + 0.2 * Math.sin(t + i), 5.5 + Math.sin(a) * r); g.rotation.y = -a - Math.PI / 2; g.flap(t * 7 + i) })
      cars.forEach((g, i) => { const k = (t * 0.011 + i * 0.27) % 1, back = i % 2 > 0, u = back ? 1 - k : k; drive.getPointAt(u, spot); drive.getTangentAt(u, dir); if (back) dir.negate(); g.visible = !(spot.x > -5.95 && spot.x < -4.75) && k > 0.01 && k < 0.99; g.position.set(spot.x - dir.z * 0.055, lifted(spot), spot.z + dir.x * 0.055); g.rotation.y = -Math.atan2(dir.z, dir.x) })
      working.forEach((g, i) => { const a = (t * 0.09 + i * 2.2) * (i % 2 ? -1 : 1), [u, v, p, q] = [[-4.2, 9.7, 0.9, 0.35], [8.3, 6.5, 1.5, 0.6], [-12.6, 7.6, 0.9, 0.4]][i]; g.position.set(u + Math.cos(a) * p, 0.05 + 0.02 * Math.sin(t * 2 + i), v + Math.sin(a) * q); g.rotation.y = -Math.atan2(Math.cos(a) * q, -Math.sin(a) * p) + (i % 2 ? Math.PI : 0); g.rotation.x = 0.05 * Math.sin(t * 1.7 + i) })
      { const k = (t * 0.012) % 2, u = k < 1 ? k : 2 - k, w = smooth(u); lineOut.getPointAt(w, spot); lineOut.getTangentAt(w, dir); ferry.position.set(spot.x, 0.02, spot.z); ferry.rotation.y = -Math.atan2(dir.z, dir.x) + Math.PI * smooth(part(k, 0.98, 1.02)) * (k < 1.98 ? 1 : 1 - part(k, 1.98, 2)) }
      const a = -t * 0.17; eagle.position.set(-9.5 + Math.cos(a) * 3, 5 + 0.3 * Math.sin(t * 0.4), 0 + Math.sin(a) * 1.6); eagle.rotation.y = -a + Math.PI / 2; eagle.flap(Math.sin(t * 0.5) > 0.6 ? t * 5 : 0.4)
    })
    kit.cloud(root, -11, 6.4, -6.5, 1.1); kit.cloud(root, 13.5, 7.4, -7, 0.9)
  },
})
