import { carries } from '@/core/voyage'
import { onRails } from '@/engine/lane'
import * as T from 'three'
import { defineScene } from '@/core/types'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { map } from '@/engine/geo'
import { PALE, outskirts } from '@/engine/outskirts'
import { home as seeThrough } from '@/locations/norway/home'
import * as vehicles from '@/locations/norway/vehicles'
import { type Lot, clash, gap, lot } from './lots'
import place from './location'

export default defineScene(place, {
  view: { yaw: -3, pitch: 36, distance: 56, target: [-0.4, 0.4, 0.5], portrait: { yaw: -6, pitch: 44, distance: 54, target: [-0.6, 1.6, -2] } },
  build({ kit, root, sound, sparks, secret, act, every, night, beyond, waters }) {
    // The real river: over the Bjølsen falls in the north-east, a bend around Lilleborg, west along Myraløkka, then
    // south past Hjula, under Beierbrua and over the last big fall. Around that bridge everything is drawn larger.
    const R = 17.5, H = 1.7, H2 = H + 1.1, water = kit.water('#3d8aa6', '#b7e4ea'), bridge: [number, number] = [59.93097, 10.75723]
    const at = map({ center: bridge, perKm: 44, near: 0.1, far: 0.33, shift: [-3.3, 5.3] })
    // `gorge` has the big fall in the middle and the river running towards its +z, which is south-south-west.
    const flow = -0.3, [bx0, bz0] = at(...bridge), gx = bx0 + 1.75 * Math.sin(flow), gz = bz0 + 1.75 * Math.cos(flow)
    const gorge = kit.group(root, gx, 0, gz); gorge.rotation.y = flow
    const W = (x: number, z: number): [number, number] => [gx + x * Math.cos(flow) + z * Math.sin(flow), gz - x * Math.sin(flow) + z * Math.cos(flow)]
    kit.island(root, { r: 22.5, top: '#93bf6e' })
    // Terraces like steps: an edge from west to east, and everything north of it.
    const terrace = (c: string, edge: [number, number][], y: number, h: number) => {
      const reach = (p: [number, number], q: [number, number]): number => { let k = 0; while (Math.hypot(p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k) < R && k < 60) k += 0.02; return Math.atan2(p[1] + (q[1] - p[1]) * k, p[0] + (q[0] - p[0]) * k) }
      const n = edge.length, west = reach(edge[1], edge[0]), east = reach(edge[n - 2], edge[n - 1]), a = east, b = west > east ? west - TAU : west
      kit.area(root, c, [...edge.slice(1, -1), ...Array.from({ length: 49 }, (_, i): [number, number] => { const v = lerp(a, b, i / 48); return [Math.cos(v) * R, Math.sin(v) * R] })], { y, h, soft: false })
    }
    const lowerEdge = [W(-16, -2.4), W(-7, -1.3), W(-1.05, -1), W(1.05, -1), W(6, -1.4), W(12, -2.4)]
    terrace('#9cc777', lowerEdge, 0, H)
    const [fx, fz] = at(59.94078, 10.7692), drop = -0.55, F = (x: number, z: number): [number, number] => [fx + x * Math.cos(drop) + z * Math.sin(drop), fz - x * Math.sin(drop) + z * Math.cos(drop)]
    const upperEdge: [number, number][] = [[-20, -7.8], [-10, -10.4], [-3, -11], [2.6, -13], [5.6, -13.35], F(-0.55, 0), F(0.55, 0), F(3, -0.3), F(9, -1)]
    terrace('#a9cf80', upperEdge, H, H2 - H)
    const run = (pts: [number, number][], width: number, y: number) => { kit.path(root, '#c9bd94', pts, width + 0.34, { y: y + 0.02 }); return kit.path(root, water, pts, width, { y: y + 0.045 }).curve }
    const upper = run([[4.6, -17.4], [4.8, -16.6], at(59.9422, 10.7663), at(59.9417, 10.7675), at(59.94155, 10.7690), F(0, -0.6), F(0, 0)], 0.8, H2)
    const middle = run([F(0, 0), at(59.9402, 10.7682), at(59.9391, 10.7655), at(59.9383, 10.7631), at(59.93748, 10.7634), at(59.9370, 10.7637), at(59.93664, 10.7616), at(59.9365, 10.7603), at(59.9358, 10.7584), at(59.9355, 10.7571), at(59.9343, 10.7568), at(59.9336, 10.75705), at(59.9325, 10.7578), at(59.9320, 10.7575), W(0.25, -3.8), W(0, -2), W(0, -1)], 1.7, H)
    const bed: [number, number][] = [[0, -0.9], [0.1, 1], [-0.2, 2.8], [0, 4.6], [-1, 6.6], [-2.6, 8.6]]
    const low = kit.path(gorge, water, bed, 2, { y: 0.035 }).curve
    const bank = (u: number, off: number): [number, number] => { const v = low.getPointAt(u), d = low.getTangentAt(u); return [v.x + d.z * off, v.z - d.x * off] }
    for (const v of [0.28, 0.42, 0.93]) { const q = middle.getPointAt(v), d = middle.getTangentAt(v), g = kit.group(root, q.x, H + 0.03, q.z); g.rotation.y = Math.atan2(d.x, d.z); kit.box(g, '#8f8b84', 1.72, 0.05, 0.08); for (let i = 0; i < 12; i++) kit.box(g, i % 2 ? '#ffffff' : '#dff3f6', 0.11, 0.035, 0.16 + 0.22 * dice(i, v), -0.77 + i * 0.14, 0, 0.16) }
    for (let i = 0; i < 26; i++) { const x = (i % 2 ? 1 : -1) * (0.85 + 0.4 * dice(i, 5)); kit.ball(gorge, i % 3 ? '#8f8f8c' : '#a5a39c', 0.16 + 0.1 * dice(i), x * 1.05, 0.05 + 1.35 * dice(i, 2) * dice(i, 6), -0.98 + 0.1 * dice(i, 3), 0.15) }
    const fall = kit.live(gorge, 0, 0, -0.78), streaks = Array.from({ length: 26 }, (_, i) => { const s = kit.live(fall, -0.95 + (i / 25) * 1.9, 0, 0.05 * dice(i)); kit.box(s, i % 2 ? '#ffffff' : '#c5eaf1', 0.055, 0.42, 0.05); return s })
    kit.box(fall, '#8fcbd8', 2, H + 0.03, 0.22, 0, 0, -0.09)
    // Bjølsenfossen, up where the river comes into the city.
    const fossen = kit.group(root, fx, H, fz), white = kit.live(fossen); fossen.rotation.y = drop
    kit.box(fossen, '#8fcbd8', 0.9, H2 - H + 0.03, 0.2, 0, 0, 0.06); for (let i = 0; i < 18; i++) kit.box(white, i % 2 ? '#ffffff' : '#c5eaf1', 0.06, 0.2, 0.05, -0.38 + 0.095 * (i % 9), (i > 8 ? 0.45 : 0) + 0.3 * dice(i % 9), 0.17)
    for (let i = 0; i < 10; i++) kit.ball(fossen, i % 3 ? '#8f8f8c' : '#a5a39c', 0.17 + 0.1 * dice(i), (i % 2 ? 1 : -1) * (0.55 + 0.2 * dice(i, 3)), 0.9 * dice(i, 2), 0.1, 0.16)
    let foam = 0
    every((t, dt) => { white.position.y = 0.2 - ((t * 0.9) % 0.45); streaks.forEach((s, i) => (s.position.y = H - 0.45 - ((t * 1.5 + dice(i, 4) * 1.4) % 1.4))); if ((foam += dt) > 0.12) { foam = 0; sparks.burst(gorge.localToWorld(new T.Vector3(-0.9 + 1.8 * Math.random(), 0.08, -0.6)), { n: 2, colors: ['#ffffff'], up: 0.7, speed: 0.3, life: 0.6, size: 0.07 }) } })

    const show = (o: T.Object3D, k: number, size = 1) => { o.visible = k > 0.01; o.scale.setScalar(Math.max(0.01, k * size)) }

    // ---------- mills and church ----------
    const mill = (p: T.Object3D, x: number, z: number, w: number, y: number, tall: number, turn = 0) => { const g = kit.block(p, '#b0543c', w, tall, 1.3, x, z, { y, turn, roof: '#5f4a48', trim: '#e8c9a4', lit: 0.7 }); for (let i = 0; i < 3; i++) kit.cut(g, '#8f4433', [[-w / 6, 0], [w / 6, 0], [w / 6, 0.34]], 1.25, -w / 3 + (i * w) / 3, tall + 0.05, 0); return g }
    const stack = (p: T.Object3D, x: number, y: number, z: number, h = 3.4) => { kit.disk(p, '#a84f38', 0.24, h, x, y, z, 0.16); kit.disk(p, '#f0d9b8', 0.18, 0.16, x, y + h - 0.35, z) }
    // Hjula on the west bank, the horseshoe nail factory across the river, Graah's spinning mill downstream, Myren's workshops on the bend.
    mill(gorge, -3.75, -3.2, 3.2, H, 1.9); stack(gorge, -5.75, H, -3.6); mill(gorge, 3.6, -3.1, 2.4, H, 1.3); mill(gorge, -3.35, 3.95, 2.2, 0, 1.4, 0.08); stack(gorge, -4.85, 0, 3.6, 2.6)
    const myren: [number, number] = [-0.25, -3.25]; mill(root, ...myren, 2.2, H, 1.1, 0.2)
    // Bjølsen flour mill: tall, pale, and still grinding. It stands between the river and Sandakerveien.
    const millX = 7.2, millZ = -10.1
    const silo = kit.group(root, millX, H, millZ); silo.rotation.y = 0.616
    kit.block(silo, '#e4dccb', 1.7, 1.9, 1.1, 0, 0, { roof: '#9a958c', bays: 4, floors: 4 }); kit.box(silo, '#d8cfbc', 0.7, 2.7, 0.9, 1.15, 0, 0); for (let i = 0; i < 3; i++) kit.disk(silo, '#efe9dc', 0.27, 2.1, -1.15, 0, -0.45 + i * 0.45); kit.sign(silo, 'BJØLSEN', 0.24, 0, 1.72, 0.6, { bg: '#c8372d', ink: '#ffffff' })
    // The church has its door in the west-north-west and its big tower over the middle.
    const [cx, cz] = at(59.93764, 10.75311), church = kit.group(root, cx, H, cz), brick = '#b96a4c', slate = '#5d7a72'
    church.rotation.y = -2.04
    kit.box(church, brick, 1.2, 1.15, 2.6, 0, 0, 0); kit.cut(church, slate, [[-0.7, 0], [0.7, 0], [0, 0.8]], 2.7, 0, 1.15, 0); kit.cut(church, brick, [[-0.6, 0], [0.6, 0], [0, 0.72]], 0.04, 0, 1.15, 1.36)
    kit.box(church, brick, 2.1, 1.15, 0.95, 0, 0, -0.1); const cross = kit.cut(church, slate, [[-0.56, 0], [0.56, 0], [0, 0.72]], 2.2, 0, 1.15, -0.1); cross.rotation.y = Math.PI / 2
    for (const s of [-1, 1]) { const g = kit.cut(church, brick, [[-0.47, 0], [0.47, 0], [0, 0.62]], 0.04, s * 1.11, 1.15, -0.1); g.rotation.y = Math.PI / 2; kit.box(church, kit.window, 0.05, 0.75, 0.3, s * 1.05, 0.35, -0.1); for (const z of [-0.95, 0.65, 1]) kit.box(church, kit.window, 0.05, 0.55, 0.17, s * 0.6, 0.4, z); kit.box(church, brick, 0.26, 1.75, 0.26, s * 0.55, 0, 1.25); kit.cone(church, slate, 0.22, 0.6, s * 0.55, 1.75, 1.25, 4).rotation.y = Math.PI / 4 }
    kit.disk(church, brick, 0.5, 0.95, 0, 0, -1.3, 0.5, 8); kit.cone(church, slate, 0.56, 0.5, 0, 0.95, -1.3, 8)
    kit.box(church, brick, 0.72, 2.6, 0.72, 0, 0, -0.1); kit.cone(church, slate, 0.56, 1.75, 0, 2.6, -0.1, 4).rotation.y = Math.PI / 4; for (const s of [-1, 1]) { kit.box(church, '#5a3f34', 0.05, 0.36, 0.2, s * 0.35, 2.1, -0.1); kit.box(church, '#5a3f34', 0.2, 0.36, 0.05, 0, 2.1, -0.1 + s * 0.35) }
    kit.disk(church, kit.window, 0.22, 0.04, 0, 1.25, 1.36).rotation.x = Math.PI / 2; kit.box(church, '#5a3f34', 0.32, 0.55, 0.06, 0, 0, 1.3)

    // ---------- parks ----------
    const [px, pz] = at(59.9376, 10.7606), [sx, sz] = [5.5, -7.4], [ax, az] = at(59.94095, 10.7541), [ux, uz] = at(59.93662, 10.76132)
    const lawn = (c: string, pts: [number, number][], y: number) => kit.area(root, c, pts, { y: y - 0.04, h: 0.058 })
    lawn('#b4d98b', [at(59.9340, 10.7560), at(59.9355, 10.7558), at(59.9370, 10.7562), at(59.9372, 10.7580), at(59.9370, 10.7600), at(59.9367, 10.7601), at(59.9360, 10.7580), at(59.9357, 10.7568), at(59.9343, 10.7564)], H)
    lawn('#b4d98b', [[-10.6, -9.3], [-8, -9.75], [-5.9, -9.2], [-5.7, -6.5], [-5.9, -4.2], [-8.4, -3.9], [-10.4, -4.3], [-10.9, -6.8]], H) // around the church
    // Torshovparken: the city built homes all around and kept the hilltop for everybody.
    const parkX = 11.2, parkZ = -4, heights = kit.group(root, 0, H, 0), onHill = kit.hill(heights, parkX, parkZ, 3, 1.25, { colors: ['#a5d279', '#b4d98b', '#c3e29a'], rough: 0.04, stretch: 1.1 })

    // Hegermanns plass. On the map it lies some 5 units further north, but there the park and Vogts gate leave no room
    // for the homes, and the homes around it are what makes the square. So it stands in the middle of the four blocks.
    const plazaX = 8.92, plazaZ = 3.1

    const [mx, mz] = at(59.9366, 10.7572) // Myraløkka

    // ---------- streets ----------
    // They follow the real ones, and climb from terrace to terrace on ramps.
    const under = (edge: [number, number][], x: number) => { let i = 0; while (i < edge.length - 2 && x > edge[i + 1][0]) i++; const [a, b] = [edge[i], edge[i + 1]]; return lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0])) }
    const ground = (x: number, z: number) => (z < under(upperEdge, x) ? H2 : z < under(lowerEdge, x) ? H : 0)
    interface Road { line: T.Vector3[]; side: T.Vector3[]; length: number; width: number }
    const roads: Road[] = [], STEP = 0.2
    const ribbon = ({ line, side }: Road, c: string, off: number, width: number, lift: number, skirt = false, level = false) => {
      const pos: number[] = [], ix: number[] = []
      line.forEach((v, i) => {
        for (const s of [-1, 1]) { let x = v.x + side[i].x * (off + (s * width) / 2), z = v.z + side[i].z * (off + (s * width) / 2); const k = (R - 0.03) / Math.hypot(x, z); if (k < 1) { x *= k; z *= k } pos.push(x, v.y + lift, z, x, skirt ? Math.min(v.y, ground(x, z)) : v.y + lift, z) }
        const n = line[i + 1], k = i * 4
        if (!n || (level && [v, n].some((q) => q.y > ground(q.x, q.z) + 0.01))) return
        ix.push(k, k + 2, k + 4, k + 2, k + 6, k + 4)
        if (skirt && Math.max(v.y - ground(v.x, v.z), n.y - ground(n.x, n.z)) > 0.02) ix.push(k, k + 4, k + 1, k + 1, k + 4, k + 5, k + 2, k + 3, k + 6, k + 3, k + 7, k + 6)
      })
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix)
      const flat = g.toNonIndexed(); flat.computeVertexNormals(); kit.mesh(root, flat, c)
    }
    const road = (pts: [number, number][], width = 0.5, c = '#a8a095', walk = 1.9) => {
      const curve = new T.CatmullRomCurve3(pts.map(([x, z]) => new T.Vector3(x, 0, z))), line = curve.getSpacedPoints(Math.round(curve.getLength() / STEP)).filter((v) => Math.hypot(v.x, v.z) < R - 0.35)
      const side = line.map((_, i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)]; return new T.Vector3(-(b.z - a.z), 0, b.x - a.x).normalize() })
      // As high as the higher kerb, or a car on that side would sink into the bank.
      const level = line.map((v, i) => Math.max(...[-0.5, 0, 0.5].map((o) => ground(v.x + side[i].x * o * width, v.z + side[i].z * o * width)))), ramp = 0.42 * STEP
      line.forEach((v, i) => (v.y = Math.max(...level.map((y, j) => y - ramp * Math.abs(i - j)))))
      const r = { line, side, length: (line.length - 1) * STEP, width }, up = roads.length * 0.0015
      if (walk) ribbon(r, '#dccfb2', 0, width + walk, 0.006 + up * 0.3, false, true)
      ribbon(r, c, 0, width, 0.034 + up, true)
      roads.push(r)
      return r
    }
    const maridalsveien = road([[1.8, -17.6], [1.1, -15], [-1.2, -11.9], [-3.4, -10], [-4.8, -7.9], [-5, -4.5], [-5.1, -1.6], [-6.9, -0.4], [-9.1, 0.9], [-9.7, 3.4], [-11.6, 6], [-12.7, 9], [-12.4, 11.6], [-11.4, 13.6]], 0.5)
    const vogts = road([[12, -14.8], [10.8, -13], [9.6, -11], [8.6, -9], [7.9, -6.9], [6.4, -4.6], [5, -2.6], [4.2, -0.5], [3.7, 2], [3.2, 4.5], [2.8, 7], [2.1, 11], [1.3, 14], [0.9, 17.4]], 0.75)
    const arendalsgata = road([[-4.8, -7.9], [-3.4, -8.15], [-1.7, -7.75], [-0.6, -7], [ux - 0.7, uz - 0.6]], 0.45), uelands = road([[-9.9, -14.6], [-10.6, -11], [-11.4, -7.7], [-11.8, -4.6], [-12.1, -2]], 0.5)
    const west = road([[-5.1, -1.6], [-7.4, -2], [-9.8, -1.8], [-12.1, -2], [-14.5, -1.9], [-17.4, -2.2]], 0.45); road([W(-1.9, -1.75), W(-1.95, -4.3), [-5, -1.6]], 0.42, '#e4d6b6', 0)
    road([W(1.9, -1.75), W(2.05, -4.2), [-0.3, 0.6], [1.6, 0], [2.2, -2.4], [2.1, -4], [ux + 0.3, uz + 1.1]], 0.42, '#a8a095', 1.2)
    const around = (...deg: number[]) => deg.map((v): [number, number] => [plazaX + 1.2 * Math.cos((v * Math.PI) / 180), plazaZ + 1.2 * Math.sin((v * Math.PI) / 180)])
    const torshov = road([[5, -2.6], [6.6, -1.1], [9, -0.75], [12, -0.7], [17.4, -1.55]], 0.45)
    road([[5, -2.6], [3.6, -2.3], [2.2, -2.4]], 0.4, '#a8a095', 1.2) // Bentsebrugata, from Vogts gate down to the bridge
    // Hegermanns gate runs into the square, around the bull and out again on the other side.
    const hegermanns = road([[3.5, 3.1], [5.4, 3.1], [7.3, 3.1], ...around(165, 140, 115, 90, 65, 40, 15), [10.5, 3.1], [13, 3], [17.4, 2.1]], 0.36)
    road(around(165, 190, 215, 240, 270, 300, 325, 350, 375), 0.36); road([[8.95, -0.8], [8.95, 0.5], ...around(270)], 0.36); road([...around(90), [8.95, 5.6], [8.95, 8.1]], 0.36)
    for (let i = 0; i < 13; i++) kit.box(root, i % 2 ? '#d5c8a8' : '#dccfb2', 0.52, H - 0.03 - (i * (H - 0.08)) / 12, 0.21, 8.95, 0, 8.42 + i * 0.19) // too steep for a street: steps down to Sannergata
    const sanner = road([[2.1, 11.2], [5, 11.4], [9, 11.2], [13.2, 10.6], [14.6, 10.3]], 0.45), dalen = road([[1.3, 14], [4, 14.15], [7, 13.95], [10.2, 13.2], [12.4, 12.6]], 0.42); road([[-12.4, 11.9], [-10.5, 12.35], [-8.1, 12.3]], 0.4, '#a8a095', 0)
    // Two more bridges tie the banks together: Vøyenbrua, and Treschows bru right above the Bjølsen falls.
    road([[-5.1, -1.6], [-3.1, -1.5], [-0.9, -1], [1.4, 0.1], [4, 0.4]], 0.45); const treschow = road([[1, -14.8], [3.8, -14.1], [6.2, -13.65], [7.85, -13.65], [9.4, -13.6], [10.9, -13.2]], 0.4)
    for (const [x, z, y, turn, len] of [[-3.15, -1.5, H, -0.12, 2.35], [7.82, -13.65, H2, 0, 1.35]]) { const g = kit.group(root, x, y, z); g.rotation.y = turn; kit.box(g, '#a8a095', len, 0.09, 0.56, 0, 0.03, 0); for (const s of [-1, 1]) { kit.box(g, '#8f8a80', len, 0.16, 0.06, 0, 0.06, s * 0.3); kit.box(g, '#8f8b84', 0.14, 0.12, 0.7, (s * len) / 2, 0, 0) } }
    for (const o of [-0.13, 0.13]) ribbon(vogts, '#6b6a6a', o, 0.035, 0.05)
    const span2 = kit.group(root, ux, H, uz); span2.rotation.y = 0.15; kit.box(span2, '#a39a8c', 0.62, 0.1, 2.1, 0, 0.12, 0); for (const s of [-0.29, 0.29]) kit.box(span2, '#6e4a36', 0.04, 0.2, 2.1, s, 0.2, 0)
    for (const s of [-1, 1]) kit.path(gorge, '#e4d6b6', [s < 0 ? 0.36 : 0.24, 0.5, 0.64, 0.8, 0.95].map((u) => bank(u, s * 1.5)), 0.42, { y: 0.04 })

    // ---------- the city around ----------
    // Down the river lie Grünerløkka and St. Hanshaugen, one on each bank. North and east of here is more of Oslo, but no page yet.
    const [lx, lz] = W(-2.6, 8.6)
    /** From where one of our own streets leaves, and on. */
    const on = (r: Road, first: boolean, ...far: [number, number][]) => ({ line: [...[1, 0].map((i): [number, number] => { const v = r.line[first ? i : r.line.length - 1 - i]; return [v.x, v.z] }), ...far], width: r.width })
    const north = on(vogts, true, [13.4, -16.8], [15.4, -19.4]), south = on(vogts, false, [0.7, 19.6], [1.2, 23])
    beyond(outskirts(kit, root, {
      from: R, to: 22.5, height: ground, turn: 0.15,
      own: (x, z) => (ground(x, z) === H2 ? '#a9cf80' : ground(x, z) === H ? '#9cc777' : '#93bf6e'),
      next: { grunerlokka: [104, 211], 'st-hanshaugen': [211, 268] },
      water: [{ line: [[4.75, -16.8], [4.6, -17.4], [4.4, -19], [5.2, -21], [5.1, -23]], width: 0.8, paint: water }, { line: [[lx + 0.2, lz - 0.14], [lx - 0.9, lz + 0.8], [lx - 1.6, lz + 2.4], [lx - 1.3, lz + 4.4], [lx - 0.2, lz + 7]], width: 2, paint: water }],
      roads: [north, south, on(maridalsveien, true, [2.2, -19.4], [2, -23]), on(maridalsveien, false, [-12.6, 14.6], [-13.5, 17], [-14, 19.5]), on(uelands, true, [-10.2, -16.6], [-11, -20.5]), on(west, false, [-19.6, -2.5], [-23, -2]), on(torshov, false, [19.6, -2.2], [23, -2]), on(hegermanns, false, [19.6, 1.8], [23, 2.6]), on(sanner, false, [17.4, 9.7], [21.5, 9.2]), on(dalen, false, [14.4, 12.3], [18.5, 12.6])],
      green: [[-17.5, 9.5, 2.4], [9.2, 18.6, 2.2]],
      keep: [[-17.8, 9.4, 1.4], [4.2, 20.1, 1.3]],
    }))
    // The tram goes on out there.
    for (const [{ line }, y] of [[north, H2], [south, 0]] as const) { const c = new T.CatmullRomCurve3(line.map(([x, z]) => new T.Vector3(x, 0, z))), pts = c.getSpacedPoints(24), d = pts.map((_, i) => c.getTangentAt(i / 24)); for (const o of [-0.13, 0.13]) kit.path(root, PALE.dark, pts.map((v, i): [number, number] => [v.x - d[i].z * o, v.z + d[i].x * o]).filter(([x, z]) => Math.hypot(x, z) < 22.45), 0.04, { y: y + 0.105 }) }
    // What you can just make out over there: the tower on the hill in St. Hanshaugen, and the old grain silo on Grünerløkka.
    kit.hill(root, -17.8, 9.4, 1.9, 0.9, { colors: [PALE.green, PALE.ground], seed: 3 }); kit.disk(root, PALE.wall, 0.32, 1.1, -17.8, 0.8, 9.4, 0.27, 10); kit.cone(root, PALE.dark, 0.38, 0.45, -17.8, 1.9, 9.4, 10)
    for (let i = 0; i < 6; i++) kit.disk(root, i % 2 ? PALE.wall : PALE.wall2, 0.36, 1.9, 3.6 + (i % 3) * 0.62, 0, 19.8 + Math.floor(i / 3) * 0.62, 0.36, 12)

    // ---------- people who only stand about: one simple figure, melted into the scenery ----------
    const tone = ['#e6b987', '#f0d6a2', '#d98d6a', '#c9d1b8', '#e8c9b8', '#b9c7cf'], coats = ['#d8573c', '#3b7ea1', '#e9b23b', '#8a5a9e', '#5b9a63', '#e58fa8', '#2f4f7a', '#f4efe2'], hairs = ['#6d4630', '#2b2024', '#e0b04a', '#a8562e', '#c9c3b5'], skins = ['#f0c09a', '#c98d62', '#8a5a3c', '#f4cfae']
    const folk = (p: T.Object3D, x: number, y: number, z: number, i: number, turn = 0, sit = false) => {
      const g = kit.group(p, x, y - (sit ? 0.11 : 0), z), coat = coats[i % 8]; g.rotation.y = turn
      for (const s of [-1, 1]) { sit ? kit.box(g, '#3a4660', 0.06, 0.06, 0.2, s * 0.045, 0.12, 0.1) : kit.box(g, '#3a4660', 0.06, 0.18, 0.07, s * 0.045, 0, 0); kit.rod(g, coat, [s * 0.08, 0.33, 0], [s * 0.12, 0.2, 0.05], 0.026) }
      kit.disk(g, coat, 0.1, 0.22, 0, 0.14, 0, 0.065, 8); kit.ball(g, skins[(i * 3) % 4], 0.08, 0, 0.43, 0); kit.ball(g, hairs[(i * 7) % 5], 0.084, 0, 0.455, -0.02, 0.07)
      return g
    }

    // Round-headed trees with few corners: there are a lot of them. A few are in bloom.
    const crown = new T.SphereGeometry(1, 9, 6)
    const leafy = (p: T.Object3D, x: number, z: number, h: number, y: number) => { const g = kit.group(p, x, y, z), k0 = dice(x, z), c = k0 > 0.9 ? '#f2b6c8' : k0 > 0.8 ? '#a9c25a' : k0 > 0.4 ? '#6fa653' : '#7fb35e'; g.scale.setScalar(h); g.rotation.y = k0 * TAU; kit.disk(g, '#7a5a42', 0.055, 0.45, 0, 0, 0, 0.04, 5); for (const [u, v, w, k] of [[0, 0.68, 0, 0.31], [0.19, 0.55, 0.06, 0.2], [-0.16, 0.58, -0.08, 0.19]]) kit.mesh(g, crown, c, u, v, w).scale.setScalar(k) }

    // ---------- homes: rows with shops below along the streets, and courtyards at Torshov ----------
    const plaster = ['#e2a63c', '#d9795a', '#f0d6a2', '#7fa99b', '#c8553d', '#e9b7a4', '#86a5bf', '#f3e6cc', '#b9c08a'], tiles = ['#8a4a3a', '#5f5560', '#a3563f', '#64707a'], awnings = ['#c8372d', '#2f6b5a', '#24508a', '#e2a63c']
    // Flat panes: there are thousands of them, and nobody sees how thick they are.
    const flat = new T.PlaneGeometry(1, 1)
    const windows = (g: T.Object3D, len: number, off: number, side: boolean, floors: number, each: number, from: number, i: number, frame = '#fff6e6') => {
      const n = Math.max(1, Math.round(len / 0.33)), out = Math.sign(off), turn = side ? (out * Math.PI) / 2 : out < 0 ? Math.PI : 0
      const pane = (c: string | T.Material, w: number, h: number, u: number, y: number, lift: number) => { const m = kit.mesh(g, flat, c, side ? off + out * lift : u, y, side ? u : off + out * lift); m.scale.set(w, h, 1); m.rotation.y = turn }
      for (let f = from; f < floors; f++) for (let k = 0; k < n; k++) { const u = ((k + 0.5) / n - 0.5) * len, y = f * each + each * 0.52; pane(frame, 0.18, each * 0.6, u, y, 0.012); pane(dice(k + i, f * 3 + off) < 0.6 ? kit.window : kit.windowOff, 0.125, each * 0.48, u, y, 0.022) }
    }
    const roof = (g: T.Object3D, c: string, w: number, d: number, y: number, h = 0.36) => { kit.cut(g, c, [[-d / 2 - 0.05, 0], [d / 2 + 0.05, 0], [d * 0.3, h * 0.75], [0, h], [-d * 0.3, h * 0.75]], w, 0, y, 0).rotation.y = Math.PI / 2 }
    /** On a top floor in the north of Bjølsen, east of Maridalsveien, somebody looks after a lot of services, and all of them work. Nearly always. Nobody counts it, and the window is at the back, towards the north. */
    const onCall = (flat: T.Object3D) => {
      const room = kit.group(flat); room.scale.setScalar(0.82) // small and low, so that the frame of the window hides nothing
      const wood = '#a9764c', dark = '#23262e', green = kit.lit('#2fb36a'), amber = kit.lit('#f0a52e'), W = 0.4, H = 0.172
      const text = (p: T.Object3D, s: string, h: number, x: number, y: number, z: number, bg: string, ink: string) => { const m = kit.sign(p, s, h, x, y, z, { bg, ink, font: '700 92px Arial, Helvetica, sans-serif' }), { map } = m.material as T.MeshStandardMaterial; if (map) m.material = new T.MeshBasicMaterial({ map }); return m }
      const desk = kit.group(room, -0.13, -0.022, -0.15); desk.rotation.y = 0.22
      kit.box(desk, wood, 0.5, 0.014, 0.15, 0.03, 0.086, 0.01); for (const s of [-0.21, 0.27]) kit.box(desk, wood, 0.014, 0.064, 0.13, s, 0.022, 0.01)
      kit.box(desk, dark, 0.09, 0.006, 0.05, 0, 0.1, -0.03); kit.box(desk, dark, 0.02, 0.03, 0.012, 0, 0.1, -0.035); kit.box(desk, dark, W + 0.014, H + 0.014, 0.012, 0, 0.113, -0.025)
      const screen = kit.group(desk, 0, 0.12, -0.018); kit.box(screen, kit.lit('#f4f7f9'), W, H, 0.003)
      // The banner that everybody likes to see, and the one that nobody does.
      const banner = (c: T.Material, bg: string, s: string) => { const g = kit.live(screen, 0, H - 0.025, 0.003); kit.box(g, c, W - 0.016, 0.04, 0.002, 0, -0.02, 0); text(g, s, 0.028, 0.014, 0, 0.0028, bg, '#ffffff'); return g }
      const good = banner(green, '#2fb36a', 'All services operational'), bad = banner(amber, '#f0a52e', 'Looking into it …')
      const tick = kit.lit('#ffffff'); kit.rod(good, tick, [-0.179, 0, 0.003], [-0.173, -0.007, 0.003], 0.0018); kit.rod(good, tick, [-0.173, -0.007, 0.003], [-0.161, 0.01, 0.003], 0.0018)
      // One line for each service: its name, ninety good days, and a light.
      const rows = ['Login', 'Payments', 'Reports', 'E-mail', 'Coffee'].map((name, r) => { const y = 0.11 - r * 0.0238; text(screen, name, 0.0165, -0.143, y, 0.0028, '#f4f7f9', '#33405a'); for (let i = 0; i < 20; i++) kit.box(screen, dice(i, r + 40) < 0.04 ? amber : kit.lit('#6fd09a'), 0.007, 0.013, 0.002, -0.07 + i * 0.0103, y - 0.0065, 0.002); const lamp = (c: T.Material) => { const g = kit.live(screen, 0.165, y, 0.003); kit.ball(g, c, 0.006, 0, 0, 0, 0.006, 0.002); return g }; return { on: lamp(green), off: lamp(amber) } })
      kit.box(desk, '#e8ebee', 0.1, 0.007, 0.036, 0.14, 0.1, 0.055); kit.halo(room, '#bfe8d2', 0.6, -0.05, 0.2, -0.1, { strength: 0.3 })
      kit.disk(room, '#c9795a', 0.022, 0.035, -0.4, 0, -0.05, 0.027, 10); for (let i = 0; i < 6; i++) kit.ball(room, i % 2 ? '#4f8f5a' : '#66a868', 0.02, -0.4 + 0.02 * Math.cos(i * 1.05), 0.055 + 0.012 * (i % 3), -0.05 + 0.02 * Math.sin(i * 1.05), 0.03) // a plant that is doing fine too
      // The office chair stands beside the desk, so that the screen can be read past it.
      const seat = kit.live(room, 0.27, 0, -0.15); seat.rotation.y = -1.15; kit.disk(seat, '#3a3f4a', 0.05, 0.01, 0, 0, 0, 0.05, 10); kit.rod(seat, '#3a3f4a', [0, 0, 0], [0, 0.06, 0], 0.01); kit.box(seat, '#3a3f4a', 0.11, 0.018, 0.1, 0, 0.055, 0); kit.box(seat, '#3a3f4a', 0.1, 0.12, 0.014, 0, 0.075, -0.06)
      const p = kit.person(seat, 0, -0.002, 0, { coat: '#3f7f78', trousers: '#2f3a52', hair: '#241d20', size: 0.46 }); p.legL.rotation.x = p.legR.rotation.x = -1.4
      every((time) => {
        // Leans back with both hands behind the head. Once in a while a lamp turns orange, and is dealt with.
        const t = time % 32, fuss = t > 22 && t < 26.4, work = hold(t, 22.2, 22.6, 26.2, 26.5), yes = hold(t, 26.5, 26.8, 28.4, 29), calm = 1 - Math.max(work, yes)
        good.visible = !fuss; bad.visible = fuss; rows.forEach(({ on, off }, r) => { const down = fuss && r === 4; on.visible = !down; off.visible = down && Math.floor(t * 4) % 2 === 0; on.scale.setScalar(1 + 0.18 * Math.sin(time * 2.4 - r * 0.7)) })
        seat.rotation.y = -1.15 + 0.1 * calm * Math.sin(time * 0.7); p.g.rotation.x = -0.1 * calm + 0.12 * work; p.g.position.y = -0.002 + 0.008 * yes * Math.abs(Math.sin(t * 9))
        for (const [arm, s] of [[p.armL, -1], [p.armR, 1]] as const) arm.rotation.set(-3.35 * calm - 1.25 * work - 2.9 * yes + 0.1 * work * Math.sin(time * 18 + s), 0, s * (-0.3 * calm - 0.2 * work + 0.35 * yes))
        p.head.rotation.set(-0.06 * calm + 0.12 * work, 0.12 * Math.sin(time * 0.5) * calm, 0.06 * Math.sin(time * 0.9) * calm)
      })
    }
    const placed: [number, number][] = []
    /** What a house may not run into. */
    const lots: Lot[] = [lot(8.95, 9.55, 0, 0.7, 2.6), lot(...W(-3.75, -3.2), flow, 3.3, 1.4), lot(...W(3.6, -3.1), flow, 2.5, 1.4), lot(...W(-3.35, 3.95), flow + 0.08, 2.3, 1.4), lot(...myren, 0.2, 2.3, 1.4)]
    const townhouse = (x: number, z: number, y: number, turn: number, w: number, i: number, shop: boolean, table: boolean) => {
      const calm = Math.hypot(x - 3.19, z + 15.25) < 0.4 // at Bjølsen, east of Maridalsveien, see onCall
      const g = kit.group(root, x, y, z), c = plaster[(i * 4 + (i >> 3)) % 9], floors = dice(i, 7) > 0.45 ? 4 : 3, each = 0.36, h = floors * each, d = 0.84; g.rotation.y = turn
      if (calm) onCall(seeThrough(kit, g, c, 0, 0, { w, h, d, floors, bays: 1, turn: Math.PI, floor: floors - 1, view: 0.72, paper: kit.glow('#8fa3b8', '#cfdbe2'), bare: true }).room)
      else kit.box(g, c, w, h, d)
      kit.box(g, '#fff2da', w + 0.03, 0.05, d + 0.07, 0, h - 0.03, 0); kit.box(g, '#fff2da', w + 0.015, 0.03, d + 0.03, 0, each, 0); roof(g, tiles[Math.floor(dice(i, 3) * 4)], w, d, h)
      windows(g, w, d / 2, false, floors, each, 1, i); windows(g, w, -d / 2, false, calm ? floors - 1 : floors, each, 0, i + 5); for (const s of [-1, 1]) windows(g, d, (s * w) / 2, true, floors, each, 0, i + s)
      if (i % 3 === 0) { kit.cut(g, c, [[-0.2, 0], [0.2, 0], [0.2, 0.2], [0, 0.38], [-0.2, 0.2]], 0.3, 0, h, d / 2 - 0.12); kit.box(g, kit.window, 0.12, 0.14, 0.03, 0, h + 0.05, d / 2 + 0.03) }
      kit.box(g, '#8f5444', 0.12, 0.26, 0.12, w * 0.28, h + 0.2, -0.12)
      if (!shop) { windows(g, w, d / 2, false, 1, each, 0, i); kit.box(g, '#6a3f35', 0.15, 0.27, 0.05, w * 0.02, 0, d / 2); return g }
      const a = awnings[i % 4]; kit.box(g, '#3a3a44', w * 0.92, 0.31, 0.04, 0, 0, d / 2); for (const s of [-1, 1]) kit.box(g, kit.window, w * 0.28, 0.2, 0.05, s * w * 0.28, 0.06, d / 2 + 0.01); kit.box(g, a, 0.13, 0.27, 0.05, 0, 0, d / 2 + 0.015)
      for (let k = 0; k < 6; k++) kit.box(g, k % 2 ? '#fff6e6' : a, (w * 0.94) / 6, 0.025, 0.24, (k - 2.5) * ((w * 0.94) / 6), 0.31, d / 2 + 0.12).rotation.x = 0.35
      if (i % 2 && table) { const u = w * 0.25, v = d / 2 + 0.27; kit.disk(g, '#f4efe2', 0.09, 0.02, u, 0.2, v, 0.09, 10); kit.rod(g, '#4a4a55', [u, 0, v], [u, 0.5, v], 0.012); kit.cone(g, a, 0.22, 0.13, u, 0.46, v, 8); folk(g, u - 0.19, 0, v, i, Math.PI / 2, true) }
      return g
    }
    const wet0 = [...middle.getPoints(110), ...upper.getPoints(40)], damp = (x: number, z: number) => Math.min(...wet0.map((v) => Math.hypot(v.x - x, v.z - z)))
    const lowWater = Array.from({ length: 41 }, (_, i) => { const v = low.getPoint(i / 40); return W(v.x, v.z) }), dampLow = (x: number, z: number) => Math.min(...lowWater.map(([a, b]) => Math.hypot(a - x, b - z)))
    const busy: [number, number, number][] = [[cx, cz, 2.5], [cx, cz + 3, 1.9], [px, pz, 1.9], [sx, sz, 1.9], [ax, az, 3.6], [millX, millZ, 2.2], [plazaX, plazaZ, 1.7], [8.95, 7.1, 1.75], [...myren, 1.6], [...W(-3.75, -3.2), 2.3], [...W(-5.75, -3.6), 0.8], [...W(3.6, -3.1), 1.9], [...W(-4, 1.2), 2.4], [...W(-2, 1.6), 2], [...W(2.2, 0), 1.9], [...W(-3.35, 3.95), 1.9], [...W(-4.85, 3.6), 0.8], [ux, uz, 1.3], [parkX, parkZ, 3.1], [-10.7, 11.5, 1.7], [3.7, -4.1, 1.7], [4, -2.5, 1.35], [sx - 0.3, sz + 2, 1.3], [px + 0.9, pz + 3.6, 1.3], [-2.4, -6.5, 1.4], [mx - 0.3, mz + 0.1, 1.25], [0.2, 8.2, 1.25], [-0.6, 12.1, 1.5], [-2.4, 14.6, 1.1], [-14.4, 3.2, 1.3]]
    const lane: [number, number][] = [[-1.4, -12], [-1.7, -12.05], [-2.1, -12], [-2.6, -11.9], [-3.2, -11.8], [-4, -11.75]] // somebody walks home here
    /** Where people stroll: a street, how far along it, and on which side. Tables stand elsewhere. */
    const strolls = ([[vogts, 0.28, 1], [vogts, 0.55, -1], [vogts, 0.84, 1], [arendalsgata, 0.4, -1], [maridalsveien, 0.37, 1], [maridalsveien, 0.5, -1], [hegermanns, 0.85, 1], [vogts, 0.4, 1], [uelands, 0.5, 1]] as const).map(([r, k, side]) => { const from = Math.max(0.6, k * r.length - 2); return { r, side, from, span: Math.min(4, r.length - from - 0.6) } })
    const nearRoad = (x: number, z: number, room: number, not?: Road) => roads.some((r) => r !== not && r.line.some((v) => Math.hypot(v.x - x, v.z - z) < r.width / 2 + room))
    const rows = (r: Road, sides = [-1, 1], shops = 0.6) => {
      for (const s of sides) for (let k = 2; k < r.line.length - 3;) {
        const w = 0.86 + 0.3 * dice(k, s + r.length), mid = Math.min(r.line.length - 1, Math.round(k + w / 2 / STEP)), v = r.line[mid], n = r.side[mid], off = r.width / 2 + 0.78, x = v.x + n.x * s * off, z = v.z + n.z * s * off
        const corners = [[-0.6, -0.5], [0.6, -0.5], [-0.6, 0.5], [0.6, 0.5]].map(([a, b]): [number, number] => [x + n.z * a + n.x * b, z - n.x * a + n.z * b])
        const here: Lot = { x, z, nx: n.x, nz: n.z, w, d: 0.84 }
        const ok = Math.hypot(x, z) < R - 0.8 && corners.every(([a, b]) => ground(a, b) === v.y) && v.y === ground(v.x, v.z) && damp(x, z) > 1.7 && dampLow(x, z) > 2.2 && !nearRoad(x, z, 0.6) && !busy.some(([a, b, q]) => Math.hypot(a - x, b - z) < q) && !lots.some((p) => clash(p, here)) && !roads.some((o) => o.line.some((v) => gap(here, v.x, v.z) < o.width / 2 + 0.16)) && !lane.some(([a, b]) => gap(here, a, b) < 0.2)
        if (!ok) { k++; continue }
        townhouse(x, z, v.y, Math.atan2(-n.x * s, -n.z * s), w, placed.length, dice(placed.length, 2) < shops, !strolls.some((o) => o.r === r && o.side === s && k * STEP > o.from - 1.3 && k * STEP < o.from + o.span + 0.3)); placed.push([x, z]); lots.push(here); k += Math.ceil((w + 0.03) / STEP)
      }
    }
    // Torshov, 1917–1925: low blocks around big planted courtyards.
    const washing = (p: T.Object3D, x: number, z: number, len: number, turn = 0) => { const g = kit.group(p, x, 0, z); g.rotation.y = turn; for (const s of [0, len]) kit.rod(g, '#7a5a42', [s, 0, 0], [s, 0.5, 0], 0.018); kit.rod(g, '#fff6df', [0, 0.47, 0], [len, 0.47, 0], 0.007); for (let i = 0; i < len / 0.17 - 1; i++) kit.box(g, coats[(i * 3 + 1) % 8], 0.12, 0.17 + 0.08 * dice(i, x), 0.015, 0.14 + i * 0.17, 0.46 - 0.17 - 0.08 * dice(i, x), 0) }
    // Pale brick, grey stone at the corners, red doors and steep hipped roofs. The corner towards the bull is cut away.
    const court = (x: number, z: number, w: number, d: number, brick: string, i: number) => {
      const g = kit.group(root, x, H, z), t = 0.62, h = 1, each = 0.31, stone = '#b3ada0', sx = Math.sign(plazaX - x), sz = Math.sign(plazaZ - z)
      const cut = 1.85 * Math.SQRT2 - (Math.abs(plazaX - x) - w / 2) - (Math.abs(plazaZ - z) - d / 2)
      const wall = [[-1, 1], [1, 1], [1, -1], [-1, -1]].flatMap(([a, b]): [number, number][] => {
        const p: [number, number] = [(a * w) / 2, (b * d) / 2]
        if (a !== sx || b !== sz) return [p]
        const alongX: [number, number] = [p[0] - a * cut, p[1]], alongZ: [number, number] = [p[0], p[1] - b * cut]
        return a === b ? [alongX, alongZ] : [alongZ, alongX]
      })
      const sides = wall.map((p, k) => { const q = wall[(k + 1) % wall.length], len = Math.hypot(q[0] - p[0], q[1] - p[1]); return { p, q, len, out: [-(q[1] - p[1]) / len, (q[0] - p[0]) / len] } })
      const corner = (k: number, s: number, y: number) => { const a = sides[(k + sides.length - 1) % sides.length].out, b = sides[k % sides.length].out, m = -s / (1 + a[0] * b[0] + a[1] * b[1]), p = wall[k % wall.length]; return [p[0] + (a[0] + b[0]) * m, y, p[1] + (a[1] + b[1]) * m] }
      // One outline, [inwards, up], drawn all the way around the block: the corners of the roof meet by themselves.
      const wrap = (c: string, outline: [number, number][]) => {
        const pos: number[] = []
        sides.forEach((_, k) => outline.slice(1).forEach(([s1, y1], n) => { const [s0, y0] = outline[n], a = corner(k, s0, y0), b = corner(k + 1, s0, y0), e = corner(k, s1, y1), f = corner(k + 1, s1, y1); pos.push(...a, ...b, ...e, ...b, ...f, ...e) }))
        const m = new T.BufferGeometry(); m.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); m.computeVertexNormals(); kit.mesh(g, m, c)
      }
      kit.box(g, '#dccfb2', w + 0.5, 0.012, d + 0.5); kit.area(g, '#a5d279', wall.map((_, k): [number, number] => { const [u, , v] = corner(k, t - 0.02, 0); return [u, v] }), { h: 0.03, soft: false })
      wrap(brick, [[0, 0], [0, h], [t, h], [t, 0]]); wrap(stone, [[-0.025, 0], [-0.025, 0.09], [0, 0.09]]); wrap('#e9e2cf', [[0, h - 0.05], [-0.035, h - 0.03], [-0.035, h]]); wrap('#a04a38', [[-0.07, h - 0.01], [t / 2, h + 0.44], [t + 0.07, h - 0.01]])
      sides.forEach(({ p, q, len, out }, k) => {
        const face = (s: number, l: number, turn: number) => { const f = kit.group(g, (p[0] + q[0]) / 2 - out[0] * s, 0.05, (p[1] + q[1]) / 2 - out[1] * s); f.rotation.y = Math.atan2(out[0], out[1]) + turn; windows(f, l, 0.001, false, 3, each, 0, i + k, '#3f5a63'); return f }
        const front = face(0, len - 0.24, 0), a = corner(k, t, 0), b = corner(k + 1, t, 0), yard = kit.group(g, (a[0] + b[0]) / 2, 0.05, (a[2] + b[2]) / 2); yard.rotation.y = Math.atan2(-out[0], -out[1]); windows(yard, Math.hypot(b[0] - a[0], b[2] - a[2]) - 0.05, 0.001, false, 3, each, 0, i + k + 9, '#3f5a63')
        for (const e of [-1, 1]) kit.box(front, stone, 0.07, h - 0.1, 0.025, e * (len / 2 - 0.035), 0, 0.005)
        kit.box(front, stone, 0.21, 0.27, 0.05, 0, -0.05, 0.01); kit.disk(front, stone, 0.105, 0.05, 0, 0.22, -0.015, 0.105, 14).rotation.x = Math.PI / 2; kit.box(front, '#b8392f', 0.13, 0.27, 0.05, 0, -0.05, 0.02); kit.disk(front, '#b8392f', 0.065, 0.05, 0, 0.22, -0.005, 0.065, 12).rotation.x = Math.PI / 2
        kit.box(front, '#8f5444', 0.12, 0.26, 0.12, (k % 2 ? 0.25 : -0.2) * len, h + 0.2, -t / 2)
        if (Math.abs(out[0] * out[1]) > 0.1) for (const e of [-1, 1]) kit.box(front, '#5f9a4c', len / 2 - 0.24, 0.12, 0.1, e * (len / 4 + 0.05), -0.05, 0.12)
      })
      leafy(g, -sx * 0.55, -sz * 0.35, 1, 0); leafy(g, sx * 0.5, -sz * 0.4, 0.7, 0); washing(g, -sx * 0.2 - 0.35, sz * 0.05, 0.7); kit.box(g, '#f2dfa6', 0.34, 0.05, 0.26, -sx * 0.6, 0.01, sz * 0.42); folk(g, -sx * 0.6, 0.03, sz * 0.42, i, 1); folk(g, -sx * 0.1, 0.03, sz * 0.32, i + 3, 2.4)
      busy.push([x, z, 2.05]); lots.push(lot(x, z, 0, w + 0.1, d + 0.1))
    }
    court(6.75, 1.15, 3.1, 2.7, '#f0dca6', 1); court(11.05, 1.15, 3.1, 2.7, '#f3e0ae', 2); court(6.6, 5.15, 3.1, 2.8, '#f3e0ae', 3); court(11.1, 5.1, 3.1, 2.8, '#eed69a', 4)
    { const x = 3.19, z = -15.25, v = treschow.line.reduce((a, b) => (Math.hypot(b.x - x, b.z - z) < Math.hypot(a.x - x, a.z - z) ? b : a)), turn = Math.atan2(v.x - x, v.z - z); townhouse(x, z, H2, turn, 1, 1, false, false); placed.push([x, z]); lots.push(lot(x, z, turn, 1, 0.84)) } // this one has a tenant, see onCall
    rows(vogts, [-1, 1], 0.85); rows(arendalsgata, [-1, 1], 0.9); rows(maridalsveien); for (const r of roads) if (![vogts, arendalsgata, maridalsveien].includes(r)) rows(r, [-1, 1], 0.4)

    const taken = (x: number, z: number) => Math.hypot(x, z) > R - 0.4 || busy.some(([a, b, r]) => Math.hypot(a - x, b - z) < r) || lots.some((p) => gap(p, x, z) < 0.42) || nearRoad(x, z, 0.35) || damp(x, z) < 1.25 || dampLow(x, z) < 1.95 || ground(x - 0.3, z) !== ground(x + 0.3, z + 0.3)
    const grove = (x: number, z: number, r: number, n: number, y: number, seed: number, more = (_x: number, _z: number) => false) => kit.forest(root, x, z, r, n, { kind: leafy, height: () => y, size: 0.95, seed, skip: (u, v) => ground(u, v) !== y || taken(u, v) || more(u, v) })
    grove(mx, mz, 1.9, 14, H, 2); grove(-9, -4, 9, 60, H, 5); grove(9, -2, 9, 70, H, 9)
    grove(-9, -14, 6, 34, H2, 11); grove(1, -15.4, 5, 24, H2, 12); grove(12, -13, 4, 14, H2, 13); grove(-9, 11, 7, 50, 0, 3); grove(-14, 3, 3, 12, 0, 21); grove(6, 13, 9, 70, 0, 8)
    for (const [x, z] of [[-9.9, -9.2], [-9.8, -4.6], [-6.2, -9.5], [-10.1, -6.9]]) if (!lots.some((p) => gap(p, x, z) < 0.35)) leafy(root, x, z, 1.15, H)
    for (const [r, k, s] of [[vogts, 0.2, 1], [vogts, 0.42, -1], [vogts, 0.58, 1], [vogts, 0.84, -1], [arendalsgata, 0.4, 1], [maridalsveien, 0.3, -1], [maridalsveien, 0.52, 1], [hegermanns, 0.12, -1]] as [Road, number, number][]) { const i = Math.round(k * (r.line.length - 1)), v = r.line[i], n = r.side[i]; kit.lamp(root, v.x + n.x * s * (r.width / 2 + 0.12), v.z + n.z * s * (r.width / 2 + 0.12), v.y) }

    // Just north of the church somebody walks home from the shop. Dinner is sorted: a frozen pizza and a bottle of Pepsi Max. Nobody counts it.
    const homeward = kit.path(root, '#cdd19a', [[-1.05, -11.95], [-1.7, -12.05], [-3.2, -11.8], [-5, -11.75], [-7.2, -11.6], [-8.98, -11.4]], 0.24, { y: H2 + 0.012 }).curve
    { const g = kit.group(root, -9.04, H2, -11.4); g.rotation.y = -0.18; kit.box(g, '#fff2da', 0.05, 0.31, 0.2); kit.box(g, '#2f6b5a', 0.07, 0.28, 0.15) } // the back door
    const shopper = kit.person(root, 0, H2, 0, { coat: '#5f7f6a', trousers: '#33405a', hair: '#6d4630', size: 0.92 }), pizza = kit.live(shopper.g, -0.15, 0.2, 0.03), cola = kit.live(shopper.armR, 0.03, -0.16, 0.02)
    kit.box(pizza, '#c8372d', 0.022, 0.2, 0.2, 0, -0.06, 0); kit.box(pizza, '#fff2da', 0.025, 0.035, 0.2, 0, 0.09, 0); for (const [r, c, w] of [[0.07, '#d99a4a', 0.028], [0.058, '#ffe08a', 0.031]] as const) kit.disk(pizza, c, r, w, w / 2, 0.015, 0, r, 14).rotation.z = Math.PI / 2; for (const [y, z] of [[0.05, 0.012], [0.004, -0.036], [-0.022, 0.02], [0.034, -0.03], [0.014, 0.004], [-0.026, -0.016], [0.022, 0.04]]) kit.box(pizza, '#d8432f', 0.035, 0.018, 0.018, 0, y, z)
    kit.disk(cola, '#17181d', 0.032, 0.1, 0, -0.14, 0, 0.032, 10); kit.cone(cola, '#17181d', 0.032, 0.05, 0, -0.04, 0, 10); kit.disk(cola, '#1f5fc4', 0.013, 0.018, 0, -0.012, 0, 0.013, 8); kit.disk(cola, '#1f5fc4', 0.034, 0.012, 0, -0.065, 0, 0.034, 10); kit.disk(cola, '#1f5fc4', 0.034, 0.012, 0, -0.125, 0, 0.034, 10)
    for (const s of [-1, 1]) { kit.ball(cola, '#ffffff', 0.019, 0, -0.088, s * 0.021, 0.019, 0.016); kit.box(cola, '#d8343c', 0.026, 0.009, 0.004, 0, -0.083, s * 0.037); kit.box(cola, '#1f5fc4', 0.026, 0.009, 0.004, 0, -0.102, s * 0.037) } // the round label
    every((t) => {
      const u = t % 34, k = lerp(0.08, 1, part(u, 0.5, 27)), v = homeward.getPointAt(k), d = homeward.getTangentAt(k)
      shopper.g.visible = u > 0.3 && u < 27.3; shopper.g.scale.setScalar(0.92 * Math.max(0.01, Math.min(1, (u - 0.3) * 3, (27.3 - u) * 3)))
      shopper.g.position.set(v.x, H2 + 0.02, v.z); shopper.g.rotation.y = Math.atan2(d.x, d.z); shopper.walk(u * 6, 0.55); shopper.armL.rotation.x = -0.15; shopper.armR.rotation.x *= 0.35; cola.rotation.x = -shopper.armR.rotation.x
    })

    // ---------- Myraløkka on a warm day ----------
    const meadow = kit.group(root, mx - 0.5, H + 0.02, mz - 0.75)
    ;[[0.4, 0.75, '#c8553d'], [1.15, 0.35, '#3b7ea1'], [-0.35, 1.5, '#e9b23b']].forEach(([x, z, c], i) => { const g = kit.group(meadow, x as number, 0, z as number); g.rotation.y = i * 0.7; kit.box(g, c as string, 0.56, 0.012, 0.42); kit.box(g, '#fff6e6', 0.56, 0.014, 0.07); folk(g, -0.17, 0.01, 0, i * 2 + 1, 1, true); folk(g, 0.18, 0.01, 0.05, i * 2 + 2, -1.2, true); kit.box(g, '#a07c58', 0.13, 0.09, 0.1, 0, 0.01, -0.12) })

    // ---------- Bjølsen: grain in, flour out, and what a Norwegian does with flour ----------
    const grind = kit.live(root, millX, H + 1.95, millZ), steel = '#b9c0c8', corn = '#e9b740'
    grind.rotation.y = 0.2
    const rolls = [-1, 1].map((s) => { const g = kit.live(grind, 0, 0.42, s * 0.31); kit.disk(g, steel, 0.29, 1.1, -0.55, 0, 0).rotation.z = -Math.PI / 2; for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; kit.box(g, '#8b939d', 1.1, 0.03, 0.05, 0, Math.sin(a) * 0.29 - 0.015, Math.cos(a) * 0.29) } return g })
    const sheaf = kit.live(grind); for (let i = 0; i < 13; i++) { const a = i * 2.4, q = 0.12 * Math.sqrt(i / 3), x = Math.cos(a) * q, z = Math.sin(a) * q; kit.rod(sheaf, '#d9a63a', [x * 0.5, 0.75, z * 0.5], [x * 1.6, 0, z * 1.6], 0.018); kit.ball(sheaf, i % 2 ? corn : '#f2cf6a', 0.065, x * 1.8, -0.12, z * 1.8, 0.16) } kit.disk(sheaf, '#c8372d', 0.13, 0.07, 0, 0.42, 0)
    const grains = Array.from({ length: 16 }, () => { const g = kit.live(grind); kit.ball(g, corn, 0.05, 0, 0, 0, 0.075); return g }), dust = Array.from({ length: 16 }, () => { const g = kit.live(grind); kit.ball(g, '#fffdf6', 0.1); return g })
    const waffle = kit.live(grind), bake = '#d99a4a'; for (let i = 0; i < 5; i++) {
      const leaf = kit.live(waffle); leaf.rotation.z = (i / 5) * TAU
      kit.cut(leaf, bake, [[0, 0.03], [0.2, 0.3], [0.25, 0.46], [0.19, 0.58], [0.08, 0.6], [0, 0.52], [-0.08, 0.6], [-0.19, 0.58], [-0.25, 0.46], [-0.2, 0.3]], 0.1)
      for (const x of [-0.12, 0, 0.12]) kit.box(leaf, '#b97733', 0.022, x ? 0.26 : 0.38, 0.12, x, x ? 0.26 : 0.12, 0); for (const y of [0.24, 0.37, 0.49]) kit.box(leaf, '#b97733', y < 0.3 ? 0.26 : 0.38, 0.022, 0.12, 0, y, 0)
    }
    const jam = kit.live(waffle, 0, 0, 0.08); kit.ball(jam, '#c8233a', 0.2, 0, -0.02, 0, 0.17, 0.07); kit.ball(jam, '#fffdf6', 0.12, 0.05, 0.07, 0.05, 0.1, 0.06)
    act('flour', grind, {
      seconds: 10,
      cues: [[0.2, () => sound.glide(160, 320, { dur: 0.6, type: 'triangle', vol: 0.1 })], [1.3, () => sound.hiss({ from: 3600, to: 2600, dur: 3, vol: 0.12 })], ...Array.from({ length: 14 }, (_, i): [number, () => void] => [1.4 + i * 0.24, () => sound.note(i % 2 ? 43 : 36, { voice: 'wood', dur: 0.1, vol: 0.2 })]), [2, () => sound.hiss({ from: 700, to: 1100, dur: 2.9, vol: 0.12 })], [5.2, () => { sound.hiss({ from: 900, to: 3600, dur: 1.1, vol: 0.16 }); sparks.burst(grind.localToWorld(new T.Vector3(0, 0.8, 0.4)), { n: 44, colors: ['#ffffff', '#fff6df'], up: 1.4 }) }], [6.1, () => sound.tune('67 71 74 79:3', { bpm: 330, voice: 'brass', vol: 0.09 })], [7, () => { sound.glide(500, 220, { dur: 0.25, vol: 0.14 }); sparks.burst(grind.localToWorld(new T.Vector3(0, 1.1, 0.4)), { n: 18, colors: ['#c8233a', '#ffffff'], up: 0.9 }) }]],
      play(t) {
        const run = hold(t, 0.3, 1, 5, 5.5), feed = hold(t, 1.2, 1.5, 4.4, 4.7), out = ramp(t, 9, 9.6)
        rolls.forEach((g, i) => { show(g, run); g.rotation.x = (i ? -1 : 1) * t * 4.5; g.position.y = lerp(-0.2, 0.42, run) + 0.012 * Math.sin(t * 50 + i) * feed })
        show(sheaf, hold(t, 0.4, 1, 4.6, 5.1), 1.3); sheaf.position.set(0.08 * Math.sin(t * 9) * feed, 1.75, 0); sheaf.rotation.z = 0.12 * Math.sin(t * 13) * feed
        grains.forEach((g, i) => { const k = (t * 1.5 + i / 16) % 1; g.visible = feed > 0.5; g.position.set(0.7 * (dice(i) - 0.5), lerp(1.5, 0.5, k * k), 0.12 * (dice(i, 2) - 0.5)) })
        // Flour pours over the front edge of the roof.
        dust.forEach((g, i) => { const k = (t * 0.9 + i / 16) % 1; show(g, t > 2 && t < 5.2 ? Math.sin(k * Math.PI) : 0, 0.8 + 0.8 * dice(i)); g.position.set(0.9 * (dice(i, 4) - 0.5) + 0.1 * Math.sin(t * 3 + i), 0.25 - 0.9 * k * k, 0.4 + 0.45 * Math.sqrt(k)) })
        const born = t < 5.2 ? 0 : pop(part(t, 5.2, 5.9)) * (1 - out); show(waffle, born, 1.55); waffle.position.set(0, 0.95 + 0.06 * Math.sin(t * 3), 0.3); waffle.rotation.set(-0.45, 0, 0.12 * Math.sin(t * 1.6) + TAU * (1 - ramp(t, 5.2, 6.4)))
        const plop = part(t, 6.6, 7); jam.visible = t > 6.6; jam.position.set(0, 0.9 * (1 - plop ** 2), 0.08); jam.scale.set(1 + 0.3 * boing(t, 7, 14, 4), 1 - 0.3 * boing(t, 7, 14, 4), 1)
      },
      focus: 0.22, look: [0, 1.15, 0], photo: 7.9,
    })

    // ---------- an afternoon by the lower river ----------
    const swings = kit.group(root, 0.2, 0, 8.2); swings.rotation.y = 0.25
    kit.disk(swings, '#ecd9a8', 1.05, 0.03, 0, 0, 0, 1.05, 18); for (const x of [-0.75, 0.05]) for (const z of [-0.2, 0.2]) kit.rod(swings, '#c8372d', [x, 0, -0.35 + z], [x, 0.75, -0.35], 0.022); kit.rod(swings, '#c8372d', [-0.75, 0.75, -0.35], [0.05, 0.75, -0.35], 0.022)
    const seats = [-0.52, -0.18].map((x, i) => { const g = kit.live(swings, x, 0.75, -0.35); for (const s of [-0.07, 0.07]) kit.rod(g, '#6b6a70', [s, 0, 0], [s, -0.5, 0], 0.007); kit.box(g, '#3b7ea1', 0.18, 0.02, 0.1, 0, -0.52, 0); folk(g, 0, -0.5, 0, i + 2, 0, true).scale.setScalar(0.85); return g })
    kit.box(swings, '#e9b23b', 0.2, 0.03, 0.78, 0.6, 0.27, 0.05).rotation.x = 0.68; kit.box(swings, '#3b7ea1', 0.24, 0.52, 0.2, 0.6, 0, -0.35); folk(swings, 0.6, 0.52, -0.33, 5); folk(swings, -0.35, 0, 0.55, 3, 2.9); folk(swings, 0.15, 0.03, 0.4, 6, 1.2, true)
    // The disposable grill: a tin tray, eight sausages and half the class.
    const smoke = ([[-0.6, 12.1, 0], [-2.4, 14.6, 1.2]] as const).map(([x, z, turn], n) => {
      const g = kit.group(root, x, 0.03, z); g.rotation.y = turn; for (const [u, v, i] of [[-0.6, 0.1, 1], [0.6, 0, 0], [0, -0.62, 4]].slice(0, 3 - n)) { const m = kit.group(g, u, 0, v); m.rotation.y = i; kit.box(m, ['#c8553d', '#3b7ea1', '#e9b23b', '#8a5a9e', '#5b9a63'][i], 0.5, 0.014, 0.4); folk(m, -0.13, 0.01, 0, i * 2 + n, -i + (u < 0 ? 1.4 : -1.4), true); folk(m, 0.14, 0.01, 0.05, i * 2 + 3 + n, -i + (u < 0 ? 1.7 : -1.7), true) }
      kit.box(g, '#c9ced4', 0.3, 0.05, 0.22, 0, 0, 0.02); kit.box(g, '#3a3a40', 0.26, 0.012, 0.18, 0, 0.045, 0.02); for (let i = 0; i < 4; i++) kit.rod(g, '#b5533a', [-0.09 + i * 0.06, 0.07, -0.04], [-0.09 + i * 0.06, 0.07, 0.08], 0.016)
      return [0, 1, 2].map((i) => { const p = kit.live(g, 0, 0.1, 0); kit.ball(p, '#eef0f0', 0.07); return { p, i } })
    }).flat()
    // Somebody throws a stick. Somebody else thinks this is the best day so far.
    const games = kit.group(root, -14.4, 0, 3.2); folk(games, -0.8, 0, 0.2, 7, Math.PI / 2); const rex = kit.live(games); kit.ball(rex, '#a8703f', 0.11, 0, 0.19, 0, 0.085, 0.075); kit.ball(rex, '#a8703f', 0.07, 0.14, 0.27, 0); for (const s of [-1, 1]) { kit.ball(rex, '#6b4428', 0.03, 0.13, 0.28, s * 0.06, 0.05); for (const x of [-0.07, 0.07]) kit.rod(rex, '#a8703f', [x, 0, s * 0.04], [x, 0.16, s * 0.04], 0.02) } kit.rod(rex, '#a8703f', [-0.1, 0.22, 0], [-0.2, 0.36, 0], 0.018)
    const stick = kit.live(games); kit.rod(stick, '#7a5a42', [0, 0, -0.13], [0, 0, 0.13], 0.018)
    every((t) => {
      seats.forEach((g, i) => (g.rotation.x = 0.55 * Math.sin(t * 2.3 + i * 1.3)))
      smoke.forEach(({ p, i }) => { const k = (t * 0.3 + i / 3) % 1; p.position.set(0.1 * Math.sin(k * 5 + i), 0.12 + k * 0.9, 0); p.scale.setScalar(Math.max(0.01, 1.2 * Math.sin(k * Math.PI))) })
      const u = (t * 0.28) % 1, go = part(u, 0.12, 0.45), home = part(u, 0.5, 0.88), x = lerp(-0.5, 0.95, go - home), fly = part(u, 0.05, 0.35)
      rex.position.set(x, 0.07 * Math.abs(Math.sin(t * 13)) * (go > 0 && home < 1 && (go < 1 || home > 0) ? 1 : 0), 0.15); rex.rotation.y = home > 0 && home < 1 ? Math.PI : 0
      if (go < 1) { stick.position.set(lerp(-0.6, 1.1, fly), 0.1 + 0.75 * hop(fly, 0, 1) + 0.2 * (1 - fly), 0.15); stick.rotation.y = fly * 12 } else { stick.position.set(x + (home > 0 && home < 1 ? -0.2 : 0.2), 0.26, 0.15); stick.rotation.y = 0 }
    })

    // ---------- traffic and passers-by ----------
    const ride = (o: T.Object3D, r: Road, s: number, off: number, back: boolean, size = 1) => {
      const u = Math.min(r.length - 0.001, Math.max(0, back ? r.length - s : s)) / STEP, i = Math.floor(u), a = r.line[i], b = r.line[i + 1], n = r.side[i], d = back ? -1 : 1
      o.position.lerpVectors(a, b, u - i); o.position.x += n.x * off * d; o.position.z += n.z * off * d; o.position.y += 0.045
      o.rotation.set(0, Math.atan2(-(b.z - a.z) * d, (b.x - a.x) * d), Math.atan2((b.y - a.y) * d, STEP))
      const edge = Math.min(s, r.length - s); o.visible = edge > 0.05; o.scale.setScalar(size * Math.min(1, Math.max(0.01, edge * 1.6)))
    }
    waters('tram-oslo', { lane: onRails([[{ long: vogts.length, at(d) { const u = Math.min(vogts.length - 0.001, d) / STEP, i = Math.floor(u), { x, y, z } = new T.Vector3().lerpVectors(vogts.line[i], vogts.line[i + 1], u - i); return { x, y: y + 0.05, z } } }, [0.9, 17.4], [12, -14.8]]], [[3.75, 1.8, 'Torshov']]), size: 1.55, far: 2, across: true })
    const trams = [0, 1].map((i) => ({ i, line: carries(kit.live(root), 'tram-oslo') })).map(({ i, line }) => ({ i, cars: [0, 1, 2].map((k) => { const g = vehicles.railcar(kit, kit.live(line), 'oslotram', { len: 0.64, h: 0.36, w: 0.27, nose: k === 0 ? 1 : k === 2 ? -1 : 0, to: i ? '12 Majorstuen' : '12 Kjelsås' }); if (k === 1) kit.rod(g, '#33394a', [0.15, 0.44, 0], [-0.05, 0.64, 0], 0.012); return g }) }))
    const bus = vehicles.bus(kit, kit.live(root), 'oslo', { len: 0.95, h: 0.36, w: 0.27, to: '34 Ekeberg hageby' })
    const cars = ([['#e9b23b', maridalsveien, 0.7, 0], ['#3b7ea1', maridalsveien, 0.7, 0.5], ['#f4f1ea', uelands, 0.45, 0.3], ['#5b9a63', hegermanns, 0.4, 0.6]] as const).map(([c, r, v, start], i) => ({ g: kit.car(root, c), r, v, start, back: i % 2 === 1 }))
    const strollers = strolls.map((o, i) => { const g = kit.live(root); folk(g, 0, 0, 0, i * 3 + 1, Math.PI / 2); return { ...o, g, i } })
    every((t) => {
      for (const { i, cars } of trams) cars.forEach((g, k) => ride(g, vogts, (t * 0.95 + i * 5) % (vogts.length + 4) - k * 0.66, 0.17, i === 1))
      ride(bus, maridalsveien, (t * 0.7 + 9) % (maridalsveien.length + 2), 0.1, false)
      for (const { g, r, v, start, back } of cars) ride(g, r, (t * v + start * r.length) % (r.length + 2), 0.13, back, 0.85)
      for (const { g, r, side, from, span, i } of strollers) { const u = (t * (0.2 + 0.05 * (i % 3)) + i * 1.7) % (span * 2), back = u > span; ride(g, r, back ? r.length - from - (span * 2 - u) : from + u, (r.width / 2 + 0.1) * side * (back ? -1 : 1), back); g.position.y += 0.025 * Math.abs(Math.sin(t * 6 + i)) - 0.03; g.rotation.z = 0 }
    })

    // ---------- Torshovparken: the bandstand, and the school band that comes marching up to it ----------
    const top = onHill(parkX, parkZ), park = kit.live(root, parkX, H, parkZ), py = top - 0.05, hillY = (x: number, z: number) => onHill(parkX + x, parkZ + z)
    kit.disk(park, '#e9e2d3', 0.62, 0.17, 0, py, -0.5, 0.62, 8); kit.cone(park, '#5f7f76', 0.8, 0.42, 0, py + 0.95, -0.5, 8); kit.disk(park, '#fff6e6', 0.7, 0.06, 0, py + 0.9, -0.5, 0.7, 8); kit.ball(park, '#e2b04a', 0.05, 0, py + 1.4, -0.5)
    for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * TAU; kit.rod(park, '#ffffff', [Math.cos(a) * 0.54, py + 0.15, -0.5 + Math.sin(a) * 0.54], [Math.cos(a) * 0.54, py + 0.92, -0.5 + Math.sin(a) * 0.54], 0.025) }
    for (let i = 0; i < 13; i++) { const a = 0.35 + i * 0.47, d = i % 2 ? 2.35 : 1.75; if (Math.sin(a) < 0.82 && !lots.some((p) => gap(p, parkX + Math.cos(a) * d * 1.1, parkZ + Math.sin(a) * d) < 0.3)) leafy(park, Math.cos(a) * d * 1.1, Math.sin(a) * d, 0.9, hillY(Math.cos(a) * d * 1.1, Math.sin(a) * d) - 0.03) }
    ;[[-1.2, 0.9], [1.35, 0.7], [0.75, 1.75], [-0.75, 1.9]].forEach(([x, z], i) => { const y = hillY(x, z); kit.disk(park, awnings[i], 0.24, 0.03, x, y, z, 0.24, 12); folk(park, x - 0.09, y + 0.02, z, i + 2, 2.8, true); folk(park, x + 0.11, y + 0.02, z, i + 5, 3.4, true) })
    const kite = kit.live(park), flyer = folk(park, 1.7, hillY(1.7, -0.6), -0.6, 2, 0.9), kiteAt = [flyer.position.x, flyer.position.y + 0.3, flyer.position.z]; kit.cut(kite, '#d8323f', [[0, -0.3], [0.2, 0.05], [0, 0.22], [-0.2, 0.05]], 0.015); kit.cut(kite, '#ffd24a', [[0, -0.3], [0.2, 0.05], [0, 0.05]], 0.02); for (let i = 0; i < 4; i++) kit.box(kite, coats[i * 2], 0.08, 0.035, 0.015, 0.03 * (i % 2 ? 1 : -1), -0.4 - i * 0.1, 0)
    const string = kit.live(park, ...(kiteAt as [number, number, number])); kit.rod(string, '#fffaf0', [0, 0, 0], [0, 1, 0], 0.006); const pull = new T.Vector3(), skyward = new T.Vector3(0, 1, 0)
    every((t) => { kite.position.set(kiteAt[0] + 0.85 + 0.35 * Math.sin(t * 0.7), kiteAt[1] + 1.75 + 0.2 * Math.sin(t * 1.3), kiteAt[2] - 0.2 + 0.2 * Math.cos(t * 0.9)); kite.rotation.z = -0.35 + 0.25 * Math.sin(t * 1.6); pull.copy(kite.position).sub(string.position); string.scale.y = pull.length(); string.quaternion.setFromUnitVectors(skyward, pull.normalize()) })
    const band = Array.from({ length: 7 }, (_, i) => {
      const p = kit.person(park, 0, 0, 0, { coat: '#24407a', trousers: '#24407a', hair: hairs[i % 5], skin: skins[i % 4], size: 1.05 }), brass = '#e9b740'
      kit.disk(p.head, '#c8372d', 0.075, 0.12, 0, 0.13, 0); kit.ball(p.head, '#ffffff', 0.03, 0, 0.28, 0.05)
      if (i === 0) kit.rod(p.armR, '#f4efe2', [0.03, -0.12, 0], [0.03, -0.12, 0.42], 0.012)
      else if (i === 6) { const b = kit.disk(p.g, '#f6f1e2', 0.16, 0.14, 0, 0.27, 0.13); b.rotation.x = Math.PI / 2; for (const z of [0.13, 0.26]) kit.ring(p.g, '#c8372d', 0.16, 0.012, 0, 0.27, z) }
      else if (i === 5) { kit.lathe(p.g, brass, [[0.02, 0], [0.05, 0.16], [0.08, 0.28], [0.17, 0.36]], 0.13, 0.28, 0.02); kit.ring(p.g, brass, 0.1, 0.03, 0.08, 0.26, 0.1) }
      else { const h = kit.lathe(p.g, brass, [[0.012, 0], [0.016, 0.17], [0.065, 0.25]], 0, 0.42, 0.09); h.rotation.x = Math.PI / 2 }
      return p
    })
    const march = '67 72 72 74 76 72 76 74 71 67 71 74 72:2 67 r 72 76 76 77 79 76 79 77 74 71 74 77 76 74 72:2', beats = 0.23
    let blown = 0
    act('park', park, {
      seconds: 11,
      cues: [
        ...Array.from({ length: 34 }, (_, i): [number, () => void] => [0.3 + i * beats, () => { sound.note(i % 2 ? 58 : 36, { voice: 'wood', dur: 0.09, vol: i % 2 ? 0.08 : 0.24 }); if (i % 4 === 3) sound.hiss({ from: 3200, to: 2600, dur: 0.08, vol: 0.07 }) }]),
        [2.6, () => sound.tune(march, { bpm: 60 / beats, voice: 'brass', vol: 0.09 })], ...Array.from({ length: 15 }, (_, i): [number, () => void] => [2.6 + i * beats * 2, () => sound.note([48, 43, 48, 43, 47, 43, 48, 43][i % 8], { voice: 'brass', dur: 0.2, vol: 0.07 })]),
        [10, () => sparks.burst(park.localToWorld(new T.Vector3(0, py + 1.2, 0.2)), { n: 50, colors: ['#ffd24a', '#c8372d', '#ffffff', '#24407a'], up: 2.6 })],
      ],
      play(t, dt) {
        const on = t > 0 && t < 10.8, away = ramp(t, 10.3, 10.8)
        band.forEach((p, i) => {
          // Up the south slope in single file, then a half circle in front of the bandstand.
          const k = part(t, 0.2 + i * 0.22, 3 + i * 0.22), a = Math.PI * (0.12 + 0.76 * (i / 6)), z = lerp(2.75, 0.25, k), end = ramp(t, 3.4 + i * 0.15, 4.4 + i * 0.15), x = lerp(0.12 * Math.sin(k * 6), i === 0 ? 0 : -Math.cos(a) * 0.85, end), zz = lerp(z, i === 0 ? 0.95 : -0.05 + Math.sin(a) * 0.28, end), moving = k < 1 || (end > 0 && end < 1)
          p.g.visible = on && k > 0; p.g.scale.setScalar(Math.max(0.01, 1.05 * Math.min(1, k * 8) * (1 - away)))
          p.g.position.set(x, Math.max(hillY(x, zz), Math.hypot(x, zz + 0.5) < 0.62 ? py + 0.17 : 0) + (moving ? 0 : 0.05 * Math.abs(Math.sin((t * Math.PI) / beats / 2 + i))), zz); p.g.rotation.y = Math.PI * (1 - (i === 0 ? 0 : end)); p.walk((t * Math.PI) / beats, moving ? 0.6 : 0)
          p.armL.rotation.x = i === 6 ? -1 - 0.4 * Math.sin((t * Math.PI) / beats) : -1.45; p.armR.rotation.x = i === 6 ? -1 + 0.4 * Math.sin((t * Math.PI) / beats) : i === 0 ? -1.2 - 0.7 * Math.sin((t * Math.PI) / beats) : -1.45
        })
        if (t > 3 && t < 10 && (blown += dt) > 0.4) { blown = 0; sparks.burst(park.localToWorld(new T.Vector3((Math.random() - 0.5) * 1.2, py + 0.7, 0.3)), { n: 2, colors: ['#ffd24a', '#ffffff'], up: 1.1, speed: 0.3, gravity: -0.1, life: 1.5, size: 0.05 }) }
      },
      focus: 0.25, look: [0, 1.5, 0.3],
    })

    // ---------- Oksefontenen: the Torshov bull, on its eight-sided square ----------
    const plaza = kit.live(root, plazaX, H, plazaZ), basin = kit.live(plaza, 0, 0.1, 0), bronze = '#5f6f58', dark = '#465343'
    plaza.rotation.y = -0.25
    kit.disk(plaza, '#dccfb2', 1.04, 0.05, 0, 0, 0, 1.04, 8).rotation.y = Math.PI / 8; kit.disk(plaza, '#cbbd9e', 0.88, 0.055, 0, 0, 0, 0.88, 8).rotation.y = Math.PI / 8
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; kit.box(plaza, '#a9a294', 0.56, 0.2, 0.09, Math.cos(a) * 0.64, 0.04, Math.sin(a) * 0.64).rotation.y = Math.PI / 2 - a }
    kit.disk(basin, water, 0.64, 0.08, 0, 0, 0, 0.64, 8).rotation.y = Math.PI / 8
    kit.box(plaza, '#b5ad9d', 0.72, 0.5, 0.4, 0, 0.04, 0); kit.box(plaza, '#c4bcab', 0.8, 0.07, 0.48, 0, 0.52, 0)
    for (const s of [-1, 1]) for (const x of [-0.2, 0.2]) kit.tube(plaza, '#d8f1f6', [[x, 0.38, s * 0.2], [x, 0.41, s * 0.3], [x, 0.18, s * 0.4]], 0.016)
    // `beast` is the animal and `twenty` the bus he turns into; they share one place in the world, `bull`.
    const hide = new T.MeshStandardMaterial({ color: bronze, roughness: 0.75 }), green = new T.Color(bronze), busRed = new T.Color('#d8323f')
    const bull = kit.live(plaza), beast = kit.live(bull), skull = kit.live(beast, 0.3, 0.44, 0), whisk = kit.live(beast, -0.33, 0.42, 0)
    kit.ball(beast, hide, 0.33, 0, 0.35, 0, 0.17, 0.15); kit.ball(beast, hide, 0.19, 0.17, 0.42, 0, 0.19, 0.155); kit.ball(beast, hide, 0.15, -0.22, 0.36, 0, 0.15, 0.135)
    kit.ball(skull, hide, 0.12, 0.08, 0, 0, 0.1, 0.09); kit.ball(skull, dark, 0.07, 0.19, -0.05, 0, 0.055, 0.06)
    const horn = (p: T.Object3D, s: number, x = 0, y = 0) => kit.tube(p, '#d9d2b8', [[x + 0.06, y + 0.07, s * 0.06], [x + 0.08, y + 0.1, s * 0.16], [x + 0.13, y + 0.2, s * 0.18]], 0.02)
    for (const s of [-1, 1]) { horn(skull, s); kit.ball(skull, '#1f2620', 0.014, 0.15, 0.03, s * 0.065); kit.ball(skull, hide, 0.045, 0.02, 0.03, s * 0.12, 0.02, 0.05) }
    kit.rod(whisk, hide, [0, 0, 0], [-0.07, -0.24, 0], 0.014); kit.ball(whisk, dark, 0.03, -0.07, -0.26, 0, 0.05)
    const hooves = [[0.2, -1], [0.2, 1], [-0.22, -1], [-0.22, 1]].map(([x, s]) => { const g = kit.live(beast, x, 0.27, s * 0.08); kit.rod(g, hide, [0, 0, 0], [0, -0.25, 0], 0.036); kit.box(g, dark, 0.085, 0.045, 0.07, 0.005, -0.27, 0); return g })
    const twenty = kit.live(bull); twenty.visible = false
    kit.box(twenty, '#d8323f', 0.98, 0.36, 0.28, 0, 0.06, 0); kit.box(twenty, kit.window, 0.8, 0.14, 0.29, -0.05, 0.22, 0); kit.box(twenty, kit.window, 0.02, 0.17, 0.24, 0.485, 0.17, 0); kit.box(twenty, '#f4f1ea', 0.98, 0.035, 0.29, 0, 0.42, 0); kit.box(twenty, '#33394a', 0.98, 0.03, 0.29, 0, 0.05, 0)
    for (const s of [-1, 1]) { horn(twenty, s, 0.32, 0.36); kit.box(twenty, kit.glow('#fff2b8', '#fff7dd'), 0.02, 0.04, 0.05, 0.49, 0.1, s * 0.1); for (const x of [-0.29, 0.29]) kit.disk(twenty, '#22202b', 0.07, 0.04, x, 0.07, s * 0.13 - 0.02, 0.07, 12).rotation.x = Math.PI / 2; const n = kit.sign(twenty, '20', 0.15, -0.05, 0.14, s * 0.147, { bg: '#d8323f', ink: '#ffffff', font: '700 104px Arial, sans-serif' }); n.rotation.y = s < 0 ? Math.PI : 0 }
    kit.sign(twenty, '20', 0.13, 0.5, 0.39, 0, { bg: '#1f2230', ink: '#ffc94a', font: '700 104px Arial, sans-serif' }).rotation.y = Math.PI / 2
    const fans = [[-0.57, 0.54, 2.4], [0.58, 0.53, -2.4]].map(([x, z, turn], i) => kit.person(plaza, x, 0.05, z, { coat: ['#e9b23b', '#c8553d'][i], hair: hairs[i], size: 0.85, turn }))
    // The way he goes: from the south of the square one and a half times around it, then the route of the real 20: over
    // Vogts gate, Bentsebrugata, the bridge and Arendalsgata to Sagene church. Home over Vøyenbrua, into the square again.
    const lap = Array.from({ length: 28 }, (_, i) => around(90 - i * 20)[0]), tour: [number, number][] = [...lap, [8.95, 1.2], [8.95, 0.1], [8.5, -0.65], [7.6, -0.93], [6.6, -1.1], [5.7, -1.85], [4.9, -2.5], [3.6, -2.3], [2.5, -2.55], [2.1, -4], [ux + 0.17, uz + 1.05], [ux - 0.13, uz - 0.85], [0.55, -8.55], [-0.25, -8.45], [-1, -7.95], [-1.7, -7.75], [-3.4, -8.12], [-4.5, -7.8], [-4.85, -7], [-5, -4.5], [-5.05, -2.2], [-4.5, -1.6], [-3.1, -1.5], [-0.9, -1], [1.4, 0.1], [3.5, 0.4], [3.95, 0.9], [3.7, 2], [3.75, 2.8], [4.4, 3.1], [5.4, 3.1], [6.9, 3.1], ...around(175, 155, 135, 112, 90)]
    const way = new T.CatmullRomCurve3(tour.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal'); way.arcLengthDivisions = 900
    const pace = (t: number) => ramp(t, 2.2, 4.6) * (1 - ramp(t, 13.2, 14.6)), gone = [0]
    for (let i = 1; i <= 300; i++) gone.push(gone[i - 1] + pace(i * 0.05))
    const far = (t: number) => { const u = Math.min(299.99, Math.max(0, t / 0.05)), i = Math.floor(u); return lerp(gone[i], gone[i + 1], u - i) / gone[300] }
    const here = new T.Vector3(), ahead = new T.Vector3(), lens = kit.live(root, plazaX, H + 0.6, plazaZ), traffic = [...trams.flatMap((v) => v.cars), ...cars.map((v) => v.g), bus]
    const snort = (n: number) => sparks.burst(skull.localToWorld(new T.Vector3(0.26, -0.04, 0)), { n, colors: ['#ffffff', '#dfe8ea'], up: 0.6, speed: 0.5, gravity: -0.1, life: 0.8, size: 0.05 })
    const poof = (n: number, colors: string[]) => sparks.burst(bull.localToWorld(new T.Vector3(0, 0.3, 0)), { n, colors, up: 1.3, speed: 1, gravity: -0.1, life: 0.9, size: 0.09 })
    const thud = () => { sound.note(33, { voice: 'wood', vol: 0.35 }); poof(14, ['#e4d6b6', '#cfc3a8']) }, toot = () => sound.tune('67 67:2', { bpm: 330, voice: 'brass', vol: 0.09 })
    let trail = 0
    secret('bull', plaza, {
      seconds: 17,
      cues: [
        [0.4, () => { sound.glide(150, 95, { dur: 0.7, type: 'sawtooth', vol: 0.1 }); snort(14) }], ...[1.1, 1.4, 1.7].map((s): [number, () => void] => [s, () => { sound.note(36, { voice: 'wood', vol: 0.3, dur: 0.12 }); snort(5) }]),
        [2.3, thud], ...Array.from({ length: 11 }, (_, i): [number, () => void] => [2.55 + 1.5 * (i / 11) ** 0.8, () => sound.note(i % 2 ? 43 : 38, { voice: 'wood', vol: 0.22, dur: 0.08 })]),
        [3.95, () => { sound.glide(110, 420, { dur: 0.5, type: 'sawtooth', vol: 0.09 }); poof(46, ['#d8323f', '#ffffff', '#ffc94a']) }], [4.75, toot], [5.2, () => sound.glide(75, 105, { dur: 2.6, type: 'sawtooth', vol: 0.035 })],
        [8.05, () => sound.glide(180, 560, { dur: 0.45, vol: 0.09 })], [8.85, thud],
        [9.05, () => sound.note(72, { voice: 'bell', vol: 0.12 })], [9.6, () => sound.note(67, { voice: 'bell', vol: 0.12 })], [10, () => sound.glide(105, 80, { dur: 3.4, type: 'sawtooth', vol: 0.035 })], [13.5, toot],
        [14.7, () => { sound.glide(420, 110, { dur: 0.45, type: 'sawtooth', vol: 0.09 }); poof(46, ['#5f6f58', '#ffffff', '#ffc94a']) }], [15.95, thud], [16.2, () => { snort(12); sound.tune('60 64 67 72:2', { bpm: 330, voice: 'brass', vol: 0.08 }) }],
      ],
      play(t, dt) {
        const down = ramp(t, 1.8, 2.3), up = ramp(t, 15.35, 15.95), off = down * (1 - up), k = far(t), u = k * way.getLength(), moving = pace(t)
        way.getPointAt(k, here); way.getTangentAt(k, ahead)
        // Keep to the right, except in the square. What is in the way is jumped over, trams included.
        const lane = 0.1 * ramp(Math.hypot(here.x - plazaX, here.z - plazaZ), 1.4, 2.2); here.x -= ahead.z * lane; here.z += ahead.x * lane
        // The paper maker's vat stands right behind the bridge.
        let lift = 1.2 * (1 - ramp(Math.hypot(here.x - 0.6, here.z + 8.6), 0.7, 1.8)) * down
        if (moving > 0) for (const v of traffic) if (v.visible) { const x = v.position.x - here.x, z = v.position.z - here.z; lift = Math.max(lift, 0.55 * (1 - ramp(Math.abs(x * ahead.x + z * ahead.z), 0.8, 1.5)) * (1 - ramp(Math.abs(x * ahead.z - z * ahead.x), 0.24, 0.36))) }
        const bridges = 0.2 * (1 - ramp(Math.hypot(here.x - ux, here.z - uz), 0.9, 1.5)) + 0.1 * (1 - ramp(Math.hypot(here.x + 3.15, here.z + 1.5), 1.1, 1.6))
        const be = part(t, 3.95, 4.45) * (1 - part(t, 14.7, 15.1)), coat = ramp(t, 2.5, 3.95) * (1 - ramp(t, 14.7, 15.5)), run = moving * (1 - be), stride = u * 5.5, turn = plaza.rotation.y, x = here.x - plazaX, z = here.z - plazaZ
        bull.position.set((x * Math.cos(turn) - z * Math.sin(turn)) * off, lerp(0.59, 0.05 + bridges + lift, off) + 0.4 * hop(t, 1.8, 2.3) + 0.45 * hop(t, 15.35, 15.95) + 0.09 * run * Math.abs(Math.sin(stride / 2)), (x * Math.sin(turn) + z * Math.cos(turn)) * off)
        bull.rotation.y = (Math.atan2(-ahead.z, ahead.x) - turn) * (off > 0 ? 1 : 0) * (t < 2.3 ? down : t > 15.35 ? 1 - up : 1); bull.rotation.z = 0.13 * run * Math.sin(stride) + 0.35 * (hop(t, 1.8, 2.05) - hop(t, 2.05, 2.3)) + 0.3 * (hop(t, 15.35, 15.65) - hop(t, 15.65, 15.95))
        // He grows longer and redder while he runs, until the bus takes over. The horns stay.
        hide.color.lerpColors(green, busRed, coat); beast.visible = be < 0.6; beast.scale.set(1 + 0.35 * coat, 1, 1).multiplyScalar(Math.max(0.01, 1 - be * 0.7))
        twenty.visible = be > 0.02; twenty.scale.setScalar(Math.max(0.01, pop(be))); twenty.rotation.x = 0.03 * Math.sin(t * 17) * moving; twenty.position.y = 0.012 * Math.abs(Math.sin(t * 21)) * be
        skull.rotation.z = -0.35 * hold(t, 0.9, 1.1, 1.7, 1.9) - 0.3 * run; skull.rotation.y = 0.35 * Math.sin(t * 11) * hold(t, 0.2, 0.4, 0.8, 1)
        hooves.forEach((h, i) => (h.rotation.z = 0.95 * run * Math.sin(stride + (i > 1 ? 2.2 : 0) + (i % 2) * 0.5))); hooves[1].rotation.z -= 0.9 * Math.max(0, Math.sin((t - 0.95) * (TAU / 0.3))) * hold(t, 0.95, 1, 1.7, 1.8)
        whisk.rotation.x = 0.9 * Math.sin(t * 9) * hold(t, 0.1, 0.4, 16, 16.8); whisk.rotation.z = -1.1 * run
        fans.forEach((p, i) => { const joy = hold(t, 4, 4.3, 5.6, 6.1) + hold(t, 13.9, 14.3, 16.2, 16.8); p.armL.rotation.z = -2.6 * joy + 0.3 * joy * Math.sin(t * 13 + i); p.armR.rotation.z = -p.armL.rotation.z; p.g.position.y = 0.05 + 0.12 * joy * Math.abs(Math.sin(t * 8 + i)) })
        const follow = hold(t, 4.9, 6, 13.2, 14.4); lens.position.set(lerp(plazaX, here.x, follow), H + 0.6 - 0.2 * follow, lerp(plazaZ, here.z, follow))
        if (moving > 0.3 && (trail += dt) > 0.09) { trail = 0; sparks.burst(bull.localToWorld(new T.Vector3(-0.5, 0.06, 0)), { n: 2, colors: be > 0.5 ? ['#ffffff', '#e8e4da'] : ['#e4d6b6', '#cfc3a8'], up: 0.4, speed: 0.3, gravity: -0.05, life: 0.6, size: 0.06 }) }
      },
      focus: 0.17, look: lens, photo: 4.95,
    })

    // ---------- Soria Moria: a cinema named after a castle ----------
    const palace = kit.live(root, 3.7, H, -4.1), stone = '#efd9ae', gold = '#f0b93a'
    palace.rotation.y = 0.4
    kit.box(palace, stone, 1.9, 1.15, 1.5); kit.box(palace, '#fff6e6', 2, 0.07, 1.6, 0, 1.12, 0); kit.box(palace, '#a3563f', 1.8, 0.07, 1.4, 0, 1.18, 0); kit.box(palace, '#e2c691', 1.94, 0.12, 1.54)
    for (let i = 0; i < 4; i++) kit.disk(palace, '#fffaf0', 0.065, 0.78, -0.54 + i * 0.36, 0.12, 0.86, 0.055, 10); kit.box(palace, '#fff6e6', 1.3, 0.1, 0.24, 0, 0.9, 0.83); kit.cut(palace, '#fff6e6', [[-0.66, 0], [0.66, 0], [0, 0.26]], 0.2, 0, 1, 0.84); kit.box(palace, '#cfc3a8', 1.4, 0.1, 0.34, 0, 0, 0.88)
    for (const x of [-0.36, 0, 0.36]) kit.box(palace, kit.window, 0.2, 0.5, 0.03, x, 0.12, 0.76); for (const s of [-1, 1]) { for (const z of [-0.45, 0, 0.45]) for (const y of [0.25, 0.7]) kit.box(palace, kit.window, 0.03, 0.3, 0.17, s * 0.955, y, z); kit.box(palace, kit.window, 0.14, 0.6, 0.03, s * 0.8, 0.3, 0.76) }
    kit.sign(palace, 'SORIA MORIA', 0.2, 0, 0.8, 0.965, { bg: '#7a2233', ink: '#ffe3a0' })
    const towers = [[0, 0, 0.24, 1.35], [-0.5, 0.2, 0.17, 0.9], [0.5, 0.2, 0.17, 0.9], [-0.72, -0.4, 0.14, 0.6], [0.72, -0.4, 0.14, 0.6]].map(([x, z, r, h]) => { const g = kit.live(palace, x, 1.24, z); kit.disk(g, '#ffd873', r, h, 0, 0, 0, r * 0.88, 12); kit.disk(g, gold, r * 1.25, 0.09, 0, h - 0.04, 0, r * 1.25, 12); kit.cone(g, '#d9582f', r * 1.3, r * 3, 0, h + 0.04, 0, 12); kit.ball(g, gold, 0.035, 0, h + 0.05 + r * 3, 0); kit.box(g, '#6a3f2a', r * 0.5, r * 1.1, 0.04, 0, h * 0.5, r * 0.94); kit.box(g, '#c8372d', 0.16, 0.09, 0.012, 0.08, h + 0.1 + r * 3, 0); return g })
    const hero = kit.person(palace, 0, 1.24, 0.5, { coat: '#c8372d', trousers: '#6f5a3a', hair: '#e0b04a', size: 1.15 }), shine = kit.halo(palace, '#ffc94a', 4.2, 0, 2.2, 0, { strength: 0.75, always: true })
    act('soria', palace, {
      seconds: 9,
      cues: [
        [0.2, () => { sound.hiss({ from: 300, to: 900, dur: 0.6, vol: 0.12 }); sound.tune('60 64 67', { bpm: 260, voice: 'organ', vol: 0.08 }) }],
        ...[4, 3, 2, 1, 0].map((n, i): [number, () => void] => [1 + i * 0.4, () => { sound.note([60, 64, 67, 72, 76][i], { voice: 'glass', dur: 0.8 }); sound.note(38 + i, { voice: 'wood', vol: 0.2 }); sparks.burst(towers[n].getWorldPosition(new T.Vector3()), { n: 14, colors: ['#ffd76a', '#fff6dd'], up: 1.8 }) }]),
        [3.7, () => { sound.tune('72:1 72:.5 76:.5 79:2 77:1 76:1 79:3', { bpm: 210, voice: 'brass', vol: 0.09 }); sparks.burst(palace.localToWorld(new T.Vector3(0, 3.2, 0.2)), { n: 70, colors: ['#ffd24a', '#ffffff', '#f0a63a'], up: 2.6 }) }], [7.8, () => sound.tune('79 76 72 67', { bpm: 380, voice: 'glass' })],
      ],
      play(t) {
        towers.forEach((g, i) => { const a = 1 + (4 - i) * 0.4, k = t < a ? 0 : pop(part(t, a, a + 0.5)) * (1 - ramp(t, 7.7 + i * 0.08, 8.3 + i * 0.08)); g.visible = k > 0.01; g.scale.set(1, Math.max(0.01, k), 1) })
        const k = pop(part(t, 3.2, 3.6)) * (t < 3.2 ? 0 : 1 - ramp(t, 7.4, 7.8)); show(hero.g, k, 1.15); hero.g.position.y = 1.24 + 0.16 * Math.abs(Math.sin(t * 5)) * hold(t, 3.7, 3.9, 6.8, 7.2); hero.armL.rotation.z = -2.4 + 0.4 * Math.sin(t * 10); hero.armR.rotation.z = 2.4 + 0.4 * Math.sin(t * 10)
        ;(shine.material as T.SpriteMaterial).opacity = 0.75 * hold(t, 1.5, 3.6, 7.2, 8.2); shine.visible = t > 1.5
      },
      focus: 0.26, look: [0, 1.7, 0.2],
    })

    // ---------- Syverkiosken: twelve square metres of sausages ----------
    const kiosk = kit.live(root, -10.8, 0, 11.45), stand = kit.live(kiosk), red = '#c8372d'
    kit.box(stand, '#f6ecd2', 1.05, 0.72, 0.6); kit.box(stand, red, 1.07, 0.2, 0.62); kit.box(stand, '#3a3036', 0.68, 0.3, 0.05, -0.05, 0.32, 0.29); kit.box(stand, kit.glow('#ffd58a', '#7a5a42'), 0.62, 0.24, 0.05, -0.05, 0.35, 0.295); kit.box(stand, '#e9dcc0', 0.76, 0.035, 0.16, -0.05, 0.3, 0.36); kit.box(stand, red, 1.2, 0.07, 0.78, 0, 0.72, 0.02)
    for (let i = 0; i < 7; i++) kit.box(stand, i % 2 ? '#fff6e6' : red, 0.15, 0.025, 0.26, -0.45 + i * 0.15, 0.66, 0.42).rotation.x = 0.35; kit.sign(stand, 'PØLSER', 0.2, 0, 0.93, 0.2, { bg: '#fff6df', ink: red }); kit.box(stand, red, 0.84, 0.22, 0.03, 0, 0.82, 0.18)
    const cook = kit.person(stand, -0.05, 0.16, 0.12, { coat: '#ffffff', hat: '#ffffff', size: 1 }), guests = [0, 1, 2].map((i) => kit.person(kiosk, -0.3 + i * 0.42, 0, 0.82 + 0.03 * i, { coat: ['#3b7ea1', '#e9b23b', '#8a5a9e'][i], hair: hairs[i], skin: skins[i], size: 1.05, turn: Math.PI }))
    const sausage = (p: T.Object3D) => { const g = kit.live(p); kit.tube(g, '#b5472f', [[-0.15, 0.02, 0], [0, -0.015, 0], [0.15, 0.02, 0]], 0.036); kit.box(g, '#f4e3b8', 0.2, 0.025, 0.1, 0, -0.045, 0); kit.tube(g, '#f2c21c', [[-0.12, 0.05, 0], [-0.06, 0.025, 0.015], [0, 0.03, -0.015], [0.06, 0.025, 0.015], [0.12, 0.05, 0]], 0.009); return g }
    const orders = [0, 1, 2].map(() => sausage(kiosk)), dog = kit.live(kiosk), tail = kit.live(dog, -0.2, 0.17, 0), loot = sausage(dog)
    kit.ball(dog, '#8a5230', 0.22, 0, 0.13, 0, 0.075, 0.075); kit.ball(dog, '#8a5230', 0.075, 0.22, 0.22, 0); kit.ball(dog, '#a56a40', 0.06, 0.29, 0.2, 0, 0.035, 0.035); kit.ball(dog, '#241d2b', 0.016, 0.345, 0.21, 0); for (const s of [-1, 1]) { kit.ball(dog, '#5f3520', 0.03, 0.2, 0.2, s * 0.07, 0.06, 0.015); kit.ball(dog, '#241d2b', 0.011, 0.27, 0.25, s * 0.035); for (const x of [-0.14, 0.13]) kit.rod(dog, '#8a5230', [x, 0, s * 0.045], [x, 0.1, s * 0.045], 0.022) } kit.rod(tail, '#8a5230', [0, 0, 0], [-0.12, 0.1, 0], 0.014); loot.rotation.y = Math.PI / 2
    loot.position.set(0.33, 0.19, 0); loot.scale.setScalar(0.9)
    const spot = new T.Vector3(0.98, 0, 0.85)
    let smell = 0
    secret('syver', kiosk, {
      seconds: 8.5,
      cues: [
        [0.2, () => sound.tune('76 79', { bpm: 400, voice: 'glass' })], ...[0.8, 1.7, 2.6].flatMap((s, i): [number, () => void][] => [[s, () => { sound.hiss({ from: 2600, to: 3800, dur: 0.35, vol: 0.1 }); sound.glide(420, 900, { dur: 0.35, vol: 0.06 }) }], [s + 0.7, () => sound.note(i < 2 ? 67 + i * 4 : 60, { voice: 'wood', vol: 0.2 })]]),
        [3.35, () => { sound.glide(500, 330, { dur: 0.12, type: 'sawtooth', vol: 0.07 }); sound.glide(560, 350, { dur: 0.12, type: 'sawtooth', vol: 0.07, delay: 0.18 }) }], ...Array.from({ length: 12 }, (_, i): [number, () => void] => [3.7 + i * 0.26, () => sound.note([60, 64, 67, 64][i % 4], { voice: 'wood', dur: 0.08, vol: 0.12 })]),
      ],
      play(t) {
        cook.armR.rotation.x = -2.2 * Math.max(...[0.8, 1.7, 2.6].map((s) => hold(t, s - 0.2, s, s + 0.15, s + 0.5)))
        orders.forEach((o, i) => { const s = 0.8 + i * 0.9, k = part(t, s, s + 0.7), stolen = i === 2 && t > 3.25, x = guests[i].g.position.x; o.visible = t > s && !stolen && t < 8; o.position.set(lerp(-0.05, i === 2 ? spot.x : x, k), lerp(0.45, 0.42, k) + 0.75 * hop(k, 0, 1), lerp(0.4, 0.72, k)); o.rotation.z = k < 1 ? k * TAU * 2 : 0; if (k === 1) o.scale.setScalar(Math.max(0.01, 1 - part(t, 5, 7.8))); else o.scale.setScalar(1.2) })
        guests.forEach((p, i) => { const s = 0.8 + i * 0.9, up = hold(t, s + 0.2, s + 0.5, i === 2 ? 3.4 : 7.6, i === 2 ? 3.8 : 8.1); p.armL.rotation.x = p.armR.rotation.x = -1.7 * up; p.g.position.y = 0.14 * hop(t, s + 0.65, s + 1); p.head.rotation.y = i === 2 ? 0.7 * Math.sin(t * 5) * hold(t, 3.6, 3.9, 7, 7.6) : 0 })
        // The last one never lands. Twice round the kiosk with it.
        const leap = hop(t, 2.95, 3.5), run = ramp(t, 3.6, 7), a = run * TAU * 2, r = lerp(0, 1, Math.min(1, run * 8, (1 - run) * 8))
        loot.visible = t > 3.25 && t < 7.8; loot.scale.setScalar(0.9 * (1 - 0.95 * ramp(t, 7, 7.8)))
        const rx = Math.cos(a - 0.6) * 1.15, rz = 0.35 + Math.sin(a - 0.6) * -0.95
        dog.position.set(lerp(spot.x, rx, r), 0.42 * leap + (run > 0 && run < 1 ? 0.06 * Math.abs(Math.sin(t * 17)) : 0), lerp(spot.z, rz, r)); dog.rotation.set(0, run > 0 && run < 1 ? a - 0.6 + Math.PI / 2 : Math.PI * 0.75, 0.5 * leap); tail.rotation.x = 0.7 * Math.sin(t * 22)
      },
      idle(t, dt) { tail.rotation.x = 0.6 * Math.sin(t * 12); dog.position.y = 0.05 * Math.max(0, Math.sin(t * 5)) * (Math.sin(t * 0.7) > 0.5 ? 1 : 0); if ((smell += dt) > 0.6) { smell = 0; sparks.burst(kiosk.localToWorld(new T.Vector3(0.3, 0.95, 0)), { n: 1, colors: ['#ffffff'], up: 0.5, speed: 0.06, gravity: -0.2, life: 1.4, size: 0.06 }) } },
      focus: 0.2, look: [0.1, 0.5, 0.4], photo: 3.2,
    })

    // ---------- the saw ----------
    const yard = kit.live(gorge, -2.35, 0, 1.55), wheel = kit.live(yard, 0.85, 0.72, -0.35), wood = '#8a6a4c'
    kit.house(yard, '#8f6a48', -0.35, -0.3, { w: 1, d: 0.9, h: 0.7, roof: '#5b4a3e', door: false, chimney: false })
    for (const z of [-0.12, 0.12]) kit.ring(wheel, wood, 0.66, 0.04, 0, 0, z)
    for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU, p = kit.box(wheel, i % 2 ? '#a07c58' : wood, 0.26, 0.04, 0.3, 0, 0, 0); p.position.set(Math.cos(a) * 0.66, Math.sin(a) * 0.66, 0); p.rotation.z = a; if (i < 5) kit.rod(wheel, wood, [Math.cos(a) * 0.64, Math.sin(a) * 0.64, 0], [-Math.cos(a) * 0.64, -Math.sin(a) * 0.64, 0], 0.025) }
    const bench = kit.live(yard, -0.35, 0, 0.75); kit.box(bench, wood, 1.3, 0.16, 0.4)
    const blade = kit.live(bench, 0, 0.26, 0); kit.disk(blade, '#d5dce2', 0.27, 0.025, 0, 0, -0.0125, 0.27, 18).rotation.x = Math.PI / 2; for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; kit.cone(blade, '#d5dce2', 0.05, 0.09, Math.cos(a) * 0.25, Math.sin(a) * 0.25, 0, 4).rotation.z = a - Math.PI / 2 }
    const log = kit.live(bench, -0.75, 0.29, 0); kit.rod(log, '#7a5236', [-0.4, 0, 0], [0.4, 0, 0], 0.13); for (const x of [-0.4, 0.4]) kit.rod(log, '#e6c08a', [x - 0.006, 0, 0], [x + 0.006, 0, 0], 0.125)
    const planks = Array.from({ length: 5 }, (_, i) => { const p = kit.live(bench, 0.75, 0.2, 0); kit.box(p, i % 2 ? '#e6c08a' : '#dcb277', 0.8, 0.045, 0.24); return p })
    secret('saw', yard, {
      seconds: 6,
      cues: [[0.2, () => sound.glide(70, 190, { dur: 1, type: 'sawtooth', vol: 0.06 })], [1.2, () => { sound.glide(900, 1500, { dur: 1.7, type: 'sawtooth', vol: 0.045 }); sound.hiss({ from: 3000, to: 2200, dur: 1.7, vol: 0.12 }) }], ...Array.from({ length: 8 }, (_, i): [number, () => void] => [1.3 + i * 0.2, () => sparks.burst(bench.localToWorld(new T.Vector3(0, 0.35, 0)), { n: 7, colors: ['#e6c08a', '#f4dcae'], up: 1.6, size: 0.03 })]), ...[0, 1, 2, 3, 4].map((i): [number, () => void] => [3 + i * 0.2, () => sound.note(60 + i * 3, { voice: 'wood', dur: 0.15 })])],
      play(t) {
        wheel.rotation.z = -7 * ramp(t, 0, 6) * 2; blade.rotation.z = -t * 24 * hold(t, 0.2, 1, 4.6, 5.6)
        const k = part(t, 1.2, 2.9), back = t > 5.2
        log.visible = k < 1 || back; log.position.x = back ? -0.75 : lerp(-0.75, 0.2, k); log.scale.setScalar(back ? Math.max(0.01, part(t, 5.2, 5.8)) : 1)
        planks.forEach((p, i) => { const f = part(t, 2.9 + i * 0.2, 3.4 + i * 0.2); p.visible = t > 2.9 + i * 0.2 && t < 5.4; p.position.set(lerp(0.2, 1.1, f), lerp(0.24, i * 0.05, f) + 0.55 * hop(f, 0, 1), 0.02 * i) })
      },
      idle(t) { wheel.rotation.z = -t * 0.5 },
      focus: 0.27, photo: 2.4,
    })

    // ---------- the hens ----------
    const coop = kit.live(gorge, 2.15, 0, -0.15), home = kit.live(coop)
    coop.rotation.y = -0.35
    kit.house(home, '#b03a2c', 0, 0, { w: 0.95, d: 0.85, h: 0.58, roof: '#a85a42', trim: '#fff6df' })
    const lovisa = kit.person(coop, 0.45, 0, 0.75, { coat: '#4f6f8f', hair: '#c9c3b5', size: 1.1 }); kit.cone(lovisa.g, '#4f6f8f', 0.14, 0.26); kit.ball(lovisa.head, '#c8372d', 0.092, 0, 0.09, -0.02, 0.08)
    const hens = Array.from({ length: 9 }, (_, i) => { const g = kit.live(coop), c = ['#fffaf0', '#b5713a', '#fffaf0'][i % 3]; kit.ball(g, c, 0.1, 0, 0.13, 0, 0.09, 0.08); kit.ball(g, c, 0.05, 0.09, 0.23, 0); kit.ball(g, c, 0.05, -0.1, 0.19, 0, 0.07, 0.03); kit.cone(g, '#f0a63a', 0.018, 0.05, 0.13, 0.22, 0, 5).rotation.z = -Math.PI / 2; kit.ball(g, '#d8323f', 0.024, 0.085, 0.285, 0); for (const s of [-1, 1]) kit.rod(g, '#f0a63a', [0, 0, s * 0.03], [0, 0.07, s * 0.03], 0.008); return g })
    const peck = (t: number) => hens.forEach((g, i) => { const out = i < 2; g.visible = out; g.position.set(-0.75 - i * 0.25, 0, 0.55 + i * 0.3); g.rotation.set(0, i * 2 + 0.3 * Math.sin(t + i), -0.7 * Math.max(0, Math.sin(t * 5 + i * 2)) * (Math.sin(t * 0.8 + i) > 0 ? 1 : 0)) })
    secret('hens', coop, {
      seconds: 6.5,
      cues: [...Array.from({ length: 12 }, (_, i): [number, () => void] => [0.5 + i * 0.32, () => { sound.glide(520 + 90 * (i % 3), 760, { dur: 0.09, type: 'square', vol: 0.03 }); if (i % 4 === 3) sound.glide(700, 1100, { dur: 0.25, type: 'square', vol: 0.035 }) }]), [0.8, () => sparks.burst(coop.localToWorld(new T.Vector3(-0.2, 0.5, 0.6)), { n: 40, colors: ['#ffffff', '#fff3dc', '#d9a06a'], up: 1.8, gravity: 1.2, life: 2 })]],
      play(t) {
        if (t === 0) { peck(0); lovisa.g.visible = false; home.scale.set(1, 1, 1); home.rotation.z = 0; return }
        home.rotation.z = 0.05 * Math.sin(t * 40) * hold(t, 0.05, 0.2, 0.7, 0.9); home.scale.y = 1 + 0.1 * boing(t, 0.8, 18, 4)
        hens.forEach((g, i) => { const k = part(t, 0.8 + i * 0.09, 1.7 + i * 0.09), a = 0.7 + i * 0.55 + (t - 1.6) * 1.5 * (i % 2 ? 1 : 0.8), r = 0.95 + 0.4 * dice(i), away = ramp(t, 5.4, 6.3); g.visible = k > 0 && away < 1; g.position.set(lerp(-0.2, Math.cos(a) * r, k) * (1 - away), 0.9 * hop(k, 0, 1) + (k === 1 ? 0.12 * Math.abs(Math.sin(t * 11 + i)) : 0), lerp(0.4, 0.35 + Math.sin(a) * r * 0.75, k) * (1 - away)); g.rotation.set(0, -a - Math.PI / 2, 0) })
        lovisa.g.visible = t > 1.2 && t < 6; lovisa.g.scale.setScalar(Math.max(0.01, 1.1 * pop(part(t, 1.2, 1.6)) * (1 - ramp(t, 5.6, 6)))); lovisa.armL.rotation.z = -2 - 0.6 * Math.sin(t * 14); lovisa.armR.rotation.z = 2 - 0.6 * Math.sin(t * 14); lovisa.g.rotation.y = 0.5 * Math.sin(t * 5)
      },
      idle: peck, focus: 0.23, photo: 2.4,
    })

    // ---------- the factory girls ----------
    // Beierbrua crosses just above the big fall.
    const span = kit.live(gorge, 0, H + 0.12, -1.75)
    for (const s of [-1, 1]) { kit.box(gorge, '#8f8b84', 0.4, 0.36, 0.78, s * 1.58, H, -1.75); kit.box(gorge, '#a39a8c', 0.3, 0.18, 0.7, s * 1.92, H, -1.75) }
    for (let i = 0; i < 15; i++) { const k = (i - 7) / 7; kit.box(span, i % 2 ? '#a07c58' : '#8f6d4c', 0.24, 0.07, 0.75, k * 1.7, 0.28 + 0.22 * (1 - k * k), 0) }
    for (const z of [-0.36, 0.36]) kit.tube(span, '#6e4a36', [-1, -0.5, 0, 0.5, 1].map((k): [number, number, number] => [k * 1.75, 0.68 + 0.22 * (1 - k * k), z]), 0.028)
    const looks = [['#c8553d', '#6d4630'], ['#4f7f9f', '#e0b04a'], ['#e2a63c', '#3b2a26'], ['#6f9e5b', '#a8562e']], metal = '#6f7f72'
    const deckY = (x: number) => 0.35 + 0.22 * (1 - (x / 1.7) ** 2)
    const girls = looks.map(([c, hair], i) => { const x = -0.42 + i * 0.28, g = kit.live(span, x, deckY(x), 0), make = (coat: string, h: string, skin: string) => { const p = kit.person(g, 0, 0, 0, { coat, trousers: coat, hair: h, skin, size: 1.12 }); kit.cone(p.g, coat, 0.14, 0.27); kit.ball(p.head, h, 0.045, 0, 0.17, -0.04); return p }; return { g, x, cold: make(metal, metal, metal), warm: make(c, hair, '#f0c09a') } })
    secret('girls', span, {
      seconds: 7,
      cues: [[0.2, () => { sound.glide(480, 520, { dur: 1.1, type: 'sawtooth', vol: 0.06 }); sound.hiss({ from: 2400, to: 2000, dur: 1.1, vol: 0.1 }) }], [1.2, () => { sound.tune('72 74 76 72 79:2 76:2', { bpm: 330, voice: 'glass' }); sparks.burst(span.localToWorld(new T.Vector3(0, 1, 0)), { n: 30 }) }], ...Array.from({ length: 11 }, (_, i): [number, () => void] => [1.8 + i * 0.36, () => sound.note(i % 2 ? 52 : 55, { voice: 'wood', dur: 0.1 })])],
      play(t) {
        const on = t > 1.2 && t < 6.5
        girls.forEach((g, i) => {
          g.cold.g.visible = !on; g.warm.g.visible = on
          const k = ramp(t, 1.7, 3.5) - ramp(t, 4.4, 6.2), x = g.x + k * 0.85 * Math.sign(3.95 - t)
          const walking = (t > 1.7 && t < 3.5) || (t > 4.4 && t < 6.2)
          g.g.position.set(x, deckY(x) + (walking ? 0.05 * Math.abs(Math.sin(t * 8.7 + i)) : 0), 0)
          g.warm.g.rotation.y = walking ? (t < 4 ? Math.PI / 2 : -Math.PI / 2) : TAU * ramp(t, 3.5, 4.3)
          g.warm.walk(t * 8.7 + i * Math.PI, walking ? 0.7 : 0)
          if (!walking) { g.warm.armL.rotation.z = -1.3; g.warm.armR.rotation.z = 1.3 } else g.warm.armL.rotation.z = g.warm.armR.rotation.z = 0
        })
        if (t > 3.9 && t < 4.4) girls.forEach((g) => (g.g.position.x = g.x + 0.85))
      },
      focus: 0.24, look: [0, 0.6, 0], photo: 1.7,
    })

    // ---------- the salmon ----------
    const pool = kit.live(gorge, 0.25, 0, 0.3), fish = kit.live(pool), fin = kit.live(fish, -0.3, 0, 0)
    kit.ball(fish, '#8fa3ad', 0.32, 0, 0, 0, 0.115, 0.075); kit.ball(fish, '#f2a08a', 0.28, 0.01, -0.035, 0, 0.085, 0.065); kit.cone(fin, '#7c8f9a', 0.12, 0.17, -0.02, -0.08, 0, 4).scale.z = 0.2; kit.cone(fish, '#7c8f9a', 0.05, 0.1, 0, 0.09, 0, 4); for (const s of [-1, 1]) kit.ball(fish, '#1c1b26', 0.016, 0.23, 0.025, s * 0.05)
    const rings = kit.live(pool, 0, 0.05, 0); kit.ring(rings, '#e8f7fa', 0.3, 0.015).rotation.x = Math.PI / 2
    const wet = () => { sound.hiss({ from: 1700, to: 350, dur: 0.45, vol: 0.18 }); sparks.burst(fish.getWorldPosition(new T.Vector3()), { n: 22, colors: ['#ffffff', '#a9ddec'], up: 1.9 }) }
    secret('salmon', pool, {
      seconds: 6.5,
      cues: [[0.4, wet], [1.25, () => sound.note(43, { voice: 'wood', vol: 0.3 })], [1.8, wet], [2.4, wet], [3.6, () => { wet(); sound.tune('67 72 76 84:2', { bpm: 330, voice: 'glass' }) }]],
      play(t) {
        // One try into the rock, and one that works.
        const a = part(t, 0.4, 1.25), drop = part(t, 1.25, 1.8), b = part(t, 2.4, 3.6)
        fish.visible = (t > 0.4 && t < 1.8) || (t > 2.4 && t < 4.6)
        if (t < 2) { fish.position.set(0, lerp(1.2 * Math.sin((a * Math.PI) / 2), 0, drop ** 2), lerp(0, -1, a)); fish.rotation.set(0, Math.PI / 2, drop > 0 ? 1.4 + drop * 5 : 1.1) }
        else { fish.position.set(0, 2.9 * Math.sin(Math.min(1, b) * Math.PI * 0.72) - (t > 3.6 ? 0.65 : 0) + 0.02, lerp(0, -1.45, b) - 1.9 * part(t, 3.6, 4.6)); fish.rotation.set(0, Math.PI / 2, lerp(1.2, -0.5, b)) }
        fin.rotation.y = Math.sin(t * 24) * 0.7
        rings.visible = !fish.visible
      },
      idle(t) { const k = (t * 0.5) % 1; rings.scale.setScalar(0.3 + k * 1.3) },
      focus: 0.24, look: [0, 1.4, 0], photo: 3,
    })

    // ---------- torches ----------
    const route = ([[0.72, 1], [0.6, 1], [0.5, 1], [0.4, 1], [0.38, -1], [0.48, -1], [0.58, -1], [0.7, -1], [0.82, -1], [0.92, 1], [0.93, -1]] as const).map(([u, s]) => bank(u, s * 1.5))
    const [tx, tz] = bank(0.81, 1.5), guide = kit.person(gorge, tx, 0.04, tz, { coat: '#6d4a7e', hat: '#e9b23b', size: 1.05, turn: 0.4 }), flame = (p: T.Object3D, x: number, y: number, z: number) => { kit.rod(p, '#6e523b', [x, y - 0.3, z], [x, y, z], 0.016); const f = kit.live(p, x, y, z); kit.cone(f, kit.lit('#ff9a3c'), 0.045, 0.14); kit.cone(f, kit.lit('#ffe27a'), 0.025, 0.09); kit.halo(f, '#ff9a3c', 1.3, 0, 0.06, 0, { strength: 0.7 }); return f }
    const mine = flame(guide.g, 0.16, 0.42, 0.06); guide.armR.rotation.x = -1.2
    const others = route.map(([x, z], i) => { const g = kit.live(gorge, x, 0.04, z), f = flame(g, 0, 0.42, 0), p = kit.person(g, 0.12, 0, -0.08, { coat: tone[i % 6], hat: ['#c8553d', '#4f7f9f', '#6f9e5b'][i % 3], turn: i, size: 0.95 }); return { g, f, p } })
    every((t) => { mine.visible = night() > 0.4; mine.scale.y = 1 + 0.25 * Math.sin(t * 12) })
    secret('torches', guide.g, {
      seconds: 9, when: 'night', otherwise: '“Come back when it gets dark,” they say. “And bring good shoes.”',
      cues: [...route.map((_, i): [number, () => void] => [0.5 + i * 0.3, () => { sound.hiss({ from: 900, to: 1800, dur: 0.3, vol: 0.08 }); sound.note([60, 62, 64, 67, 69][i % 5] + (i > 4 ? 12 : 0), { voice: 'glass', vol: 0.08 }) }])],
      play(t) {
        others.forEach(({ g, f, p }, i) => { const k = pop(part(t, 0.5 + i * 0.3, 0.9 + i * 0.3)) * (1 - ramp(t, 8, 8.8)); g.visible = k > 0.02; g.scale.setScalar(Math.max(0.01, k)); f.scale.y = 1 + 0.25 * Math.sin(t * 13 + i * 2); p.g.position.y = 0.04 * Math.abs(Math.sin(t * 4 + i)) })
        guide.armR.rotation.z = 0.3 * Math.sin(t * 3) * hold(t, 0.1, 0.5, 8, 8.8)
      },
      idle(t) { guide.head.rotation.y = 0.6 * Math.sin(t * 0.8) },
      focus: 0.37, look: [-0.6, 0.3, -2.6], photo: 5.5,
    })

    // ---------- a strip of cloth or water that follows a line; one draw, colours per corner ----------
    const strip = (p: T.Object3D, line: [x: number, y: number, z: number][], width: number, stripes: number, m: T.Material) => {
      const pos: number[] = [], ix: number[] = []
      for (let j = 0; j < stripes; j++) line.forEach(([x, y, z], i) => {
        const [ax, , az] = line[Math.max(0, i - 1)], [bx, , bz] = line[Math.min(line.length - 1, i + 1)], len = Math.hypot(bx - ax, bz - az) || 1
        for (const e of [j, j + 1]) { const w = (e / stripes - 0.5) * width; pos.push(x + ((bz - az) / len) * w, y, z - ((bx - ax) / len) * w) }
      })
      // Row by row, so that the draw range can roll it out.
      for (let i = 0; i < line.length - 1; i++) for (let j = 0; j < stripes; j++) { const a = (j * line.length + i) * 2; ix.push(a, a + 2, a + 1, a + 1, a + 2, a + 3) }
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(new Array((pos.length / 3) * 4).fill(1), 4)); g.setIndex(ix); g.computeVertexNormals()
      const o = kit.mesh(p, g, m); o.userData.keep = true
      return { o, tint: g.attributes.color as T.BufferAttribute, rows: line.length, each: stripes * 6 }
    }

    // ---------- the mill at work ----------
    // Cotton goes in, blue cloth comes out, and when the whistle blows the cloth is a slide.
    for (const x of [-4.25, -2.8]) { kit.box(gorge, '#e8c9a4', 0.72, 0.74, 0.06, x, H, -2.54); kit.box(gorge, '#3b3436', 0.6, 0.67, 0.08, x, H, -2.54) }
    const works = kit.live(gorge, -4.25, 0, 0)
    const bales = [0, 1, 2].map(() => { const g = kit.live(works); kit.box(g, '#f3ecdc', 0.5, 0.36, 0.36); for (const x of [-0.14, 0.14]) kit.box(g, '#9a7650', 0.04, 0.375, 0.375, x, -0.005, 0); return g })
    const slope: [number, number, number][] = Array.from({ length: 34 }, (_, i) => { const z = lerp(-2.5, 0.95, i / 33), k = part(z, -1.15, 0.7); return [0, lerp(H + 0.09, 0.07, 1 - (1 - k) ** 1.6), z] })
    const cloth = strip(works, slope, 0.8, 9, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: T.DoubleSide }))
    for (let i = 0; i < cloth.tint.count; i++) { const c = new T.Color(Math.floor(i / (cloth.rows * 2)) % 2 ? '#e9f0f5' : '#2f62a8'); cloth.tint.setXYZW(i, c.r, c.g, c.b, 1) }
    const roll = kit.live(works); kit.rod(roll, '#2f62a8', [-0.42, 0, 0], [0.42, 0, 0], 0.13); kit.rod(roll, '#8a6a4c', [-0.52, 0, 0], [0.52, 0, 0], 0.035)
    const onCloth = (z: number) => lerp(H + 0.09, 0.07, 1 - (1 - part(z, -1.15, 0.7)) ** 1.6)
    const shift = [['#c8553d', '#6d4630'], ['#e2a63c', '#3b2a26'], ['#6f9e5b', '#a8562e'], ['#b86a8c', '#e0b04a'], ['#f0d6a2', '#6d4630']].map(([coat, hair], i) => { const p = kit.person(works, 0, 0, 0, { coat, trousers: coat, hair, size: 1.25 }); kit.cone(p.g, coat, 0.14, 0.27); kit.ball(p.head, '#fff6df', 0.093, 0, 0.1, -0.03, 0.07); return { p, end: [[-0.42, 1.85], [0, 1.9], [0.44, 1.4], [-0.44, 1.35], [0.02, 1.38]][i] } })
    let puff = 0
    act('mill', works, {
      seconds: 10,
      cues: [
        ...[0.5, 1, 1.5].map((s): [number, () => void] => [s + 0.35, () => sound.note(40, { voice: 'wood', vol: 0.25, dur: 0.12 })]),
        ...Array.from({ length: 15 }, (_, i): [number, () => void] => [1.7 + i * 0.24, () => { sound.note(i % 2 ? 50 : 45, { voice: 'wood', dur: 0.07, vol: 0.16 }); sound.hiss({ from: 2600, to: 1500, dur: 0.1, vol: 0.05 }) }]),
        [5.3, () => { sound.glide(560, 640, { dur: 0.9, type: 'sawtooth', vol: 0.06 }); sound.hiss({ from: 2600, to: 2200, dur: 0.9, vol: 0.12 }); sparks.burst(gorge.localToWorld(new T.Vector3(-5.75, H + 3.5, -3.6)), { n: 24, colors: ['#ffffff', '#dfe4e8'], up: 1.8, gravity: -0.1, life: 1.6 }) }],
        ...[0, 1, 2, 3, 4].map((i): [number, () => void] => [6.1 + i * 0.35, () => { sound.glide(1000 + i * 90, 380, { dur: 0.6, vol: 0.05 }); sound.note(64 + [0, 3, 5, 8, 12][i], { voice: 'glass', delay: 0.75, vol: 0.09 }) }]),
      ],
      play(t, dt) {
        const on = t > 0 && t < 9.8, out = ramp(t, 2, 5), away = ramp(t, 9, 9.7)
        bales.forEach((b, i) => { const a = 0.5 + i * 0.5, k = part(t, a, a + 0.6); b.visible = t > 0 && k < 1; b.position.set(lerp(1.75 + i * 0.12, 1.45, k), H + 0.05 + 0.5 * hop(k, 0, 1) + (i === 2 && k === 0 ? 0.36 : 0), lerp(i === 1 ? -1.35 : -1.75, -2.55, k)); b.scale.setScalar(1 - 0.35 * k) })
        cloth.o.visible = on && out > 0.02 && away < 1; cloth.o.geometry.setDrawRange(Math.floor(away * (cloth.rows - 1)) * cloth.each, Math.max(0, Math.floor(out * (cloth.rows - 1)) - Math.floor(away * (cloth.rows - 1))) * cloth.each)
        const z = lerp(-2.5, 0.95, out); roll.visible = on && out > 0.02 && away < 1; roll.position.set(0, onCloth(z) + 0.13, z); roll.rotation.x = out * 26
        shift.forEach(({ p, end }, i) => {
          const a = 5.7 + i * 0.35, walk = part(t, a, a + 0.4), s = part(t, a + 0.4, a + 1.15), run = part(t, a + 1.15, a + 1.6), zz = s === 0 ? lerp(-2.4, -1.2, walk) : lerp(-1.2, 0.85, s ** 1.4)
          p.g.visible = on && walk > 0 && away < 1
          p.g.position.set(end[0] * run, onCloth(zz) + 0.3 * hop(run, 0, 1) - (s > 0 && run === 0 ? 0.12 : 0) + (run === 1 ? 0.09 * Math.abs(Math.sin(t * 9 + i)) : 0), lerp(zz, end[1], run)); p.g.scale.setScalar(Math.max(0.01, 1.25 * (1 - away)))
          const sit = s > 0 && run < 0.5
          if (sit) { p.legL.rotation.x = p.legR.rotation.x = -1.3; p.g.rotation.x = -0.35 } else { p.g.rotation.x = 0; p.walk(t * 16, run < 1 ? 0.7 : 0) }
          p.armL.rotation.z = sit || run === 1 ? -2.6 + 0.3 * Math.sin(t * 12 + i) : 0; p.armR.rotation.z = -p.armL.rotation.z
        })
        if (on && t > 1.5 && t < 5.4 && (puff += dt) > 0.13) { puff = 0; sparks.burst(gorge.localToWorld(new T.Vector3(-5.75, H + 3.5, -3.6)), { n: 3, colors: ['#6d6a70', '#8c898e'], up: 1.1, speed: 0.35, gravity: -0.15, life: 1.7, size: 0.13 }) }
      },
      focus: 0.28, look: [0.6, 1.7, -0.9],
    })

    // ---------- the river in the colour of the day ----------
    const dye = kit.live(gorge, 0, 0, -0.7), dyes = ['#2456b8', '#d62f45', '#f2b61c'].map((c) => new T.Color(c))
    const course: [number, number, number][] = [...Array.from({ length: 12 }, (_, i): [number, number, number] => [lerp(0.2, 0, i / 11), H + 0.062, lerp(-3.4, -0.25, i / 11)]), [0, H + 0.06, 0.1], ...Array.from({ length: 7 }, (_, i): [number, number, number] => [0, lerp(H, 0.08, i / 6), 0.115 + i * 0.006])]
    for (let i = 0; i < 30; i++) { const v = low.getPointAt(0.04 + (i / 29) * 0.95); course.push([v.x, 0.055, v.z + 0.7]) }
    const tint = strip(dye, course, 1.68, 1, new T.MeshStandardMaterial({ vertexColors: true, transparent: true, depthWrite: false, roughness: 0.3, side: T.DoubleSide }))
    const travel = course.map((_, i) => course.slice(1, i + 1).reduce((d, p, k) => d + Math.hypot(...p.map((v, a) => v - course[k][a])), 0))
    const dyer = kit.person(dye, -1.62, H + 0.02, -0.5, { coat: '#4f7f9f', hat: '#e9b23b', size: 1.35, turn: Math.PI / 2 }), vat = kit.live(dye, -1.3, H + 0.35, -0.42), brew = dyes.map((c) => { const g = kit.live(vat); kit.disk(g, `#${c.getHexString()}`, 0.27, 0.05, 0, 0.36, 0); return g })
    kit.disk(vat, '#8a6a4c', 0.24, 0.38, 0, 0, 0, 0.31); for (const y of [0.08, 0.27]) kit.ring(vat, '#4b4a50', 0.265 + y * 0.12, 0.018, 0, y, 0).rotation.x = Math.PI / 2
    const ducks = dyes.map((c) => {
      const g = kit.live(dye), coat = (color: string) => { const b = kit.live(g); kit.ball(b, color, 0.3, 0, 0.12, 0, 0.19, 0.21); kit.ball(b, color, 0.15, 0.22, 0.42, 0); kit.rod(b, color, [0.17, 0.15, 0], [0.21, 0.36, 0], 0.09); kit.cone(b, color, 0.12, 0.24, -0.25, 0.16, 0, 6).rotation.z = 0.9; for (const s of [-1, 1]) kit.ball(b, color, 0.18, -0.04, 0.16, s * 0.19, 0.11, 0.05); return b }
      kit.ball(g, '#f08a24', 0.1, 0.4, 0.4, 0, 0.03, 0.07); for (const s of [-1, 1]) kit.ball(g, '#1c1b26', 0.022, 0.32, 0.47, s * 0.085)
      return { g, clean: coat('#ffffff'), dyed: coat(`#${c.getHexString()}`) }
    })
    const seen = new T.Color(), start = [0.7, 2.7, 4.7], quack = (d = 0) => { sound.glide(420, 250, { dur: 0.13, type: 'sawtooth', vol: 0.07, delay: d }) }
    act('falls', dye, {
      seconds: 11,
      cues: [
        ...start.flatMap((s, i): [number, () => void][] => [[s, () => { sound.hiss({ from: 600, to: 1500, dur: 0.7, vol: 0.14 }); sound.note([60, 64, 67][i], { voice: 'glass' }) }], [s + 1.75, () => { sound.hiss({ from: 1700, to: 350, dur: 0.5, vol: 0.2 }); quack(0.2); sparks.burst(gorge.localToWorld(new T.Vector3(0, 0.3, 0)), { n: 34, colors: [`#${dyes[i].getHexString()}`, '#ffffff'], up: 2.2 }) }]]),
        [7.6, () => { quack(); quack(0.25); quack(0.4) }],
        [8.7, () => { sound.hiss({ from: 900, to: 3000, dur: 0.6, vol: 0.12 }); ducks.forEach(({ g }, i) => sparks.burst(g.getWorldPosition(new T.Vector3()).add(new T.Vector3(0, 0.3, 0)), { n: 30, colors: [`#${dyes[i].getHexString()}`], up: 2 })); sound.tune('72 76 79', { bpm: 320, voice: 'glass', delay: 0.3 }) }],
      ],
      play(t) {
        const on = t > 0, busy = t < 6.7
        tint.o.visible = on
        // Every stretch of water shows what was poured in upstream a moment ago.
        for (let r = 0; r < tint.rows; r++) {
          const then = t - 0.25 - Math.abs(travel[r] - 2.3) / 3.4 * (travel[r] < 2.3 ? 1.6 : 1), a = travel[r] < 2.3 ? 0 : hold(then, start[0], start[0] + 0.35, 7, 7.7)
          seen.copy(dyes[0]).lerp(dyes[1], ramp(then, start[1], start[1] + 0.4)).lerp(dyes[2], ramp(then, start[2], start[2] + 0.4))
          for (const k of [0, 1]) tint.tint.setXYZW(r * 2 + k, seen.r, seen.g, seen.b, a * 0.86)
        }
        tint.tint.needsUpdate = true
        const tip = Math.max(...start.map((s) => hold(t, s - 0.4, s, s + 0.9, s + 1.4))), pop1 = ramp(t, 0, 0.25) * (1 - ramp(t, 7.4, 7.8))
        show(vat, pop1); show(dyer.g, pop1, 1.35); vat.rotation.z = -1.5 * tip; vat.position.y = H + 0.12 + 0.3 * tip
        brew.forEach((b, i) => (b.visible = busy ? (t < 2.2 ? i === 0 : t < 4.2 ? i === 1 : i === 2) : i === 2))
        dyer.armL.rotation.x = dyer.armR.rotation.x = -1.2 - 0.6 * tip; dyer.g.rotation.x = 0.25 * tip
        ducks.forEach(({ g, clean, dyed }, i) => {
          const a = start[i] + 0.2, swim = part(t, a - 0.9, a + 0.9), fall = part(t, a + 0.9, a + 1.55), off = ramp(t, a + 1.7, a + 2.9), end = [-0.62, 0.08, 0.75][i], shake = hold(t, 8.6, 8.7, 9.1, 9.3), dive = ramp(t, 10.1, 10.7)
          g.visible = (i === 0 || swim > 0) && dive < 1; dyed.visible = t > a + 1.5 && t < 8.9; clean.visible = !dyed.visible
          g.position.set(lerp(lerp(0.2, 0, swim), end, off), fall === 0 ? H : lerp(H, 0, fall ** 2) + 0.12 * Math.abs(boing(t, a + 1.55, 9, 2.5)) + 0.02 * Math.sin(t * 3 + i) - 0.5 * dive, lerp(lerp(-3.4, -0.1, swim), 0.42, part(fall, 0, 0.5)) + off * [1.3, 1.75, 1.25][i])
          const gaze = t > 7.3 && t < 8.6 ? 0.8 * Math.sin((t - 7.3) * 5) * (i === 1 ? 1 : i ? 0.6 : -0.6) : 0
          g.rotation.set(shake * 0.35 * Math.sin(t * 38), -Math.PI / 2 + 0.25 + gaze, fall > 0 && fall < 1 ? -1.1 * Math.sin(fall * Math.PI) : -1.2 * dive); g.scale.setScalar(0.95)
        })
      },
      focus: 0.27, look: [0, 1.9, 0.2],
    })

    // ---------- the church: a big organ, and somebody to feed it with air ----------
    const loft = kit.live(root, cx - 0.4, H, cz + 2.9), oak = '#7a4f35'; loft.rotation.y = -0.26
    kit.box(loft, oak, 1.6, 0.42, 0.42, 0, 0, -0.1); kit.box(loft, '#5a3826', 1.7, 0.06, 0.5, 0, 0.42, -0.1); kit.box(loft, '#fff6df', 0.6, 0.03, 0.14, 0, 0.3, 0.17); kit.box(loft, '#241d2b', 0.6, 0.035, 0.05, 0, 0.3, 0.13)
    for (const x of [-0.82, 0.82]) { kit.box(loft, oak, 0.1, 1.05, 0.3, x, 0.42, -0.1); kit.cone(loft, '#d9a53c', 0.09, 0.22, x, 1.47, -0.1, 4) }
    const pipes = Array.from({ length: 9 }, (_, i) => { const g = kit.live(loft, -0.64 + i * 0.16, 0.48, -0.1), h = 0.75 + 0.16 * Math.abs(i - 4) + (i % 2 ? 0 : 0.05); kit.disk(g, i % 2 ? '#d5dce2' : '#c3ccd4', 0.068, h, 0, 0.12, 0, 0.068, 12); kit.cone(g, '#9aa5b0', 0.068, 0.14, 0, 0.12, 0, 12).rotation.x = Math.PI; kit.box(g, '#3a4048', 0.06, 0.05, 0.02, 0, 0.2, 0.066); return g })
    const bellows = kit.live(loft, -1.25, 0, 0.05), lid = kit.live(bellows, 0, 0.1, 0); kit.box(bellows, oak, 0.5, 0.1, 0.5); kit.box(bellows, '#5a3826', 0.3, 0.08, 0.1, 0.32, 0.1, -0.1); const folds = kit.live(bellows, 0, 0.1, 0); for (let i = 0; i < 4; i++) kit.box(folds, i % 2 ? '#e8c9a4' : '#b98a5c', 0.46 - 0.05 * (i % 2), 0.25, 0.46 - 0.05 * (i % 2), 0, i * 0.25, 0); kit.box(lid, oak, 0.5, 0.06, 0.5)
    const player = kit.person(loft, 0, 0.12, 0.45, { coat: '#2b2a3a', hair: '#e8e4da', size: 1.3, turn: Math.PI }), boy = kit.person(bellows, 0, 0, 0, { coat: '#c8553d', hair: '#e0b04a', hat: '#4f7f9f', size: 1.2 })
    const hymn: [number, number][] = [[65, 1], [65, 0.5], [65, 0.5], [67, 1], [64, 0.5], [65, 1], [69, 1], [69, 0.5], [69, 0.5], [70, 1], [67, 0.5], [69, 1]]
    let when = 1
    const keys = hymn.map(([n, d]) => { const k = { n, at: when, d: d * 0.44 }; when += k.d; return k })
    let flakes = 0
    act('church', loft, {
      seconds: 10.5,
      cues: [
        ...keys.map(({ n, at, d }): [number, () => void] => [at, () => { sound.note(n, { voice: 'organ', dur: d * 1.05, vol: 0.13 }); sound.note(n - 12, { voice: 'organ', dur: d, vol: 0.07 }) }]),
        [when, () => { sound.glide(523, 90, { dur: 1.5, vol: 0.12 }); sound.glide(349, 60, { dur: 1.6, type: 'triangle', vol: 0.1 }) }],
        ...[7.1, 7.4, 7.7].map((s): [number, () => void] => [s, () => { sound.note(38, { voice: 'wood', vol: 0.25 }); sound.hiss({ from: 400, to: 1200, dur: 0.25, vol: 0.12 }) }]),
        [8.1, () => { for (const n of [41, 53, 60, 65, 69, 72, 77]) sound.note(n, { voice: 'organ', dur: 1.7, vol: 0.09 }); sparks.burst(loft.localToWorld(new T.Vector3(0, 1.7, 0)), { n: 60, colors: ['#ffd76a', '#ffffff', '#d5dce2'], up: 3 }) }],
      ],
      play(t, dt) {
        show(loft, t === 0 ? 0 : pop(part(t, 0, 0.5)) * (1 - ramp(t, 10, 10.4)))
        const sad = hold(t, when, when + 1.3, 7.1, 8.05), grand = hold(t, 8.05, 8.25, 9.6, 10)
        const now = keys.find((k) => t >= k.at && t < k.at + k.d)
        pipes.forEach((p, i) => { const mine = now && Math.abs(i - (now.n - 63)) < 1.2; p.position.y = 0.48 + (mine ? 0.2 * Math.sin((Math.PI * (t - now.at)) / now.d) : 0) + grand * (0.24 + 0.05 * Math.sin(t * 40 + i)); p.scale.y = 1 - 0.45 * sad + 0.2 * grand; p.rotation.z = -sad * (i - 4) * 0.13; p.rotation.x = 0.5 * sad })
        // Three jumps, or no music.
        const beat = t < when ? Math.abs(Math.sin(t * 5.5)) * (t > 0.4 ? 1 : 0) : t > 7 && t < 8 ? Math.abs(Math.sin(((t - 7.1) * Math.PI) / 0.3)) : grand * Math.abs(Math.sin(t * 8)), air = t < when ? 0.75 : lerp(0.75, 0.2, sad)
        folds.scale.y = 0.55 * air * (1 - 0.2 * beat); lid.position.y = 0.1 + folds.scale.y; boy.g.position.y = lid.position.y + 0.06 + 0.32 * beat * (1 - sad)
        const tired = hold(t, when + 0.1, when + 0.5, 6.7, 6.95); boy.legL.rotation.x = boy.legR.rotation.x = -1.4 * tired; boy.g.position.y -= 0.17 * tired; boy.head.rotation.x = 0.55 * tired; boy.armL.rotation.z = -2.4 * beat; boy.armR.rotation.z = 2.4 * beat
        const cross = hold(t, when + 0.7, when + 1, 6.9, 7.3); player.g.rotation.y = Math.PI + 1.9 * -cross; player.armL.rotation.x = player.armR.rotation.x = -1.35 - 0.25 * Math.sin(t * 15) * (1 - cross); player.armL.rotation.z = -1.6 * cross; player.armR.rotation.z = 1.2 * cross
        player.g.position.set(0, 0.12 + 0.5 * hop(t, 8.1, 8.6), 0.45 + 0.45 * ramp(t, 8.1, 8.6)); player.g.rotation.x = -0.25 * grand; player.head.rotation.x = 0.2 * Math.sin(t * 7) * (1 - sad)
        if (t > 0 && t < 9.5 && (flakes += dt) > 0.035) { flakes = 0; sparks.burst([cx + (Math.random() - 0.5) * 4.6, H + 4.6, cz + 1.4 + (Math.random() - 0.5) * 4], { n: 2, spread: 0.6, colors: ['#ffffff'], up: 0, speed: 0.25, gravity: 0.28, life: 3.8, size: 0.095 }) }
      },
      focus: 0.27, look: [0.1, 2, 0],
    })

    // ---------- paper from trousers ----------
    const papery = kit.live(root, px, H, pz), hut = kit.live(papery, 0.5, 0, -0.5)
    papery.rotation.y = -0.15
    kit.house(hut, '#d9c39a', 0, 0, { w: 0.95, d: 0.75, h: 0.62, roof: '#7d4a3c', door: false })
    const tub = kit.live(papery, 0.5, 0, 0.35); kit.disk(tub, '#8a6a4c', 0.34, 0.36, 0, 0, 0, 0.38); kit.disk(tub, '#f1ead8', 0.35, 0.02, 0, 0.345, 0); kit.ring(tub, '#4b4a50', 0.375, 0.02, 0, 0.27, 0).rotation.x = Math.PI / 2
    const stamps = [-0.13, 0.13].map((x) => { const g = kit.live(tub, x, 0.55, 0); kit.rod(g, '#8a6a4c', [0, 0, 0], [0, 0.55, 0], 0.035); kit.box(g, '#5b4a3e', 0.2, 0.16, 0.24, 0, -0.08, 0); return g })
    ;['#c8553d', '#e2a63c', '#6f9e5b', '#b86a8c', '#4f7f9f', '#fff6df'].forEach((c, i) => { const b = kit.ball(papery, c, 0.17, 1.1 + 0.16 * (i % 3), 0.09 + 0.13 * (i > 2 ? 1 : 0), 0.35 + 0.13 * (i % 2), 0.1, 0.14); b.rotation.y = i })
    for (const x of [-1.3, -0.15]) kit.rod(papery, '#7a5a42', [x, 0, -0.1], [x, 0.95, -0.1], 0.025); kit.rod(papery, '#fff6df', [-1.3, 0.9, -0.1], [-0.15, 0.9, -0.1], 0.01)
    const slacks = kit.live(papery); kit.box(slacks, '#2f62a8', 0.3, 0.12, 0.09, 0, -0.12, 0); for (const s of [-1, 1]) kit.box(slacks, '#2f62a8', 0.13, 0.4, 0.09, s * 0.085, -0.5, 0); kit.box(slacks, '#e2a63c', 0.31, 0.03, 0.1, 0, -0.03, 0)
    const owner = kit.person(papery, -0.72, 0, 0.35, { coat: '#6f9e5b', trousers: '#f6eee0', hair: '#5a3f34', size: 1.4 }); for (const s of [-1, 1]) for (const y of [-0.06, -0.12]) kit.ball(s < 0 ? owner.legL : owner.legR, '#d8323f', 0.018, 0, y, 0.037)
    const news = kit.live(papery); kit.box(news, '#f6f1e2', 0.92, 0.56, 0.02, 0, -0.28, 0); kit.sign(news, 'MY TROUSERS!', 0.13, 0, 0.18, 0.015, { bg: '#f6f1e2', ink: '#241d2b' }); for (let i = 0; i < 4; i++) for (const x of [-0.3, 0, 0.3]) if (!(x === 0 && i < 3)) kit.box(news, '#9a968c', 0.24, 0.018, 0.024, x, 0.06 - i * 0.07, 0); kit.box(news, '#2f62a8', 0.11, 0.05, 0.026, 0, 0.03, 0); for (const s of [-1, 1]) kit.box(news, '#2f62a8', 0.045, 0.15, 0.026, s * 0.032, -0.12, 0)
    secret('paper', papery, {
      seconds: 9,
      cues: [
        [0.4, () => sound.tune('72 74 77', { bpm: 420, voice: 'wood' })], [1.75, () => { sound.hiss({ from: 1500, to: 400, dur: 0.4, vol: 0.18 }); sparks.burst(tub.localToWorld(new T.Vector3(0, 0.45, 0)), { n: 24, colors: ['#f1ead8', '#2f62a8'], up: 1.8 }) }],
        ...Array.from({ length: 8 }, (_, i): [number, () => void] => [2.15 + i * 0.25, () => { sound.note(i % 2 ? 41 : 38, { voice: 'wood', vol: 0.26, dur: 0.12 }); sparks.burst(tub.localToWorld(new T.Vector3(0, 0.4, 0)), { n: 4, colors: ['#f1ead8'], up: 1.1 }) }]),
        [4.3, () => sound.hiss({ from: 1200, to: 4200, dur: 0.7, vol: 0.12 })], [5.6, () => sound.tune('67:.5 67:.5 67:.5 63:2', { bpm: 260, voice: 'brass', vol: 0.09 })],
      ],
      play(t) {
        const go = part(t, 0.5, 1.75), back = ramp(t, 8.3, 8.8)
        slacks.visible = go < 1 || back > 0; slacks.scale.setScalar(back > 0 ? back : 1)
        // They walk off on their own.
        const free = back > 0 ? 0 : go; slacks.position.set(lerp(-0.72, 0.5, free), 0.9 + 0.85 * hop(free, 0, 1) - 0.1 * free, lerp(-0.1, 0.35, free)); slacks.rotation.set(0, 0, free > 0 && free < 1 ? 0.5 * Math.sin(t * 13) : 0)
        stamps.forEach((s, i) => (s.position.y = 0.55 - 0.18 * Math.max(0, Math.sin((t - 2.02) * 12.5 + i * Math.PI)) * hold(t, 2, 2.1, 4, 4.2)))
        const f = part(t, 4.3, 5.4); news.visible = f > 0 && back < 1; news.position.set(lerp(0.5, -0.72, f), lerp(0.4, 0.38, f) + 0.9 * hop(f, 0, 1), lerp(0.4, 0.62, f)); news.rotation.set(0, TAU * f, 0.1 * Math.sin(t * 9) * (f < 1 ? 1 : 0)); news.scale.setScalar(Math.max(0.01, Math.min(1, f * 2) * (1 - back)) * 1.3)
        const got = f === 1 && back === 0, panic = hold(t, 1.2, 1.4, 4.9, 5.3)
        owner.armL.rotation.set(got ? -1.3 : 0, 0, -2.7 * panic + 0.3 * panic * Math.sin(t * 22)); owner.armR.rotation.set(got ? -1.3 : 0, 0, -owner.armL.rotation.z)
        owner.g.position.y = 0.12 * panic * Math.abs(Math.sin(t * 10)) + (got ? 0.34 * Math.abs(Math.sin((t - 5.4) * 2.6)) * (1 - ramp(t, 8, 8.3)) : 0); owner.g.rotation.y = 0.7 * hold(t, 0.6, 1.2, 4.6, 5.3); owner.head.rotation.y = got ? 0.6 * Math.sin((t - 5.4) * 3) : 0
      },
      idle(t) { slacks.position.set(-0.72, 0.9, -0.1); slacks.rotation.set(0.12 * Math.sin(t * 2), 0, 0.05 * Math.sin(t * 1.4)) },
      focus: 0.18, look: [-0.1, 0.9, 0], photo: 6,
    })

    // ---------- soap ----------
    const boilery = kit.live(root, sx, H, sz), shed = kit.live(boilery, 0.55, 0, -0.55)
    boilery.rotation.y = -0.2
    kit.house(shed, '#e9dfc4', 0, 0, { w: 1.15, d: 0.8, h: 0.75, roof: '#4f7f8f', door: false }); kit.sign(shed, 'SÅPE', 0.21, 0, 0.88, 0.47, { bg: '#4f7f8f', ink: '#ffffff' })
    kit.disk(boilery, '#6b6a70', 0.44, 0.1, -0.35, 0, 0.35); kit.lathe(boilery, '#3b3a42', [[0, 0.06], [0.32, 0.1], [0.45, 0.32], [0.43, 0.52], [0.48, 0.56]], -0.35, 0, 0.35); kit.disk(boilery, '#f4f8f4', 0.43, 0.03, -0.35, 0.48, 0.35)
    ;[0, 1, 2, 3, 4].forEach((i) => kit.box(boilery, ['#f2d98a', '#e9b7c0', '#bfe0c8'][i % 3], 0.24, 0.12, 0.16, 0.95 + 0.27 * (i < 3 ? i - 1 : i - 3.5), i < 3 ? 0 : 0.12, 0.45))
    const boiler = kit.person(boilery, -1.05, 0, 0.3, { coat: '#ffffff', trousers: '#5f7f8f', hair: '#6d4630', size: 1.35, turn: Math.PI / 2 }), paddle = kit.live(boilery, -0.75, 0.62, 0.35); kit.rod(paddle, '#a07c58', [-0.15, 0.3, 0], [0.3, -0.2, 0], 0.03); boiler.armL.rotation.x = boiler.armR.rotation.x = -1.4
    const lather = kit.live(boilery, -0.35, 0.5, 0.35); for (let i = 0; i < 15; i++) { const a = i * 2.4, q = 0.4 * Math.sqrt(i / 15); kit.ball(lather, i % 4 ? '#ffffff' : '#e3f3f7', 0.16 + 0.07 * dice(i), Math.cos(a) * q, 0.34 - q * 0.6 + 0.06 * dice(i, 2), Math.sin(a) * q) }
    const drift = [0, 1, 2, 3].map(() => { const b = kit.live(boilery); kit.ball(b, kit.glass('#d9f4ff', 0.5), 0.09); kit.ball(b, '#ffffff', 0.018, -0.03, 0.045, 0.06); return b })
    const globe = kit.live(boilery); kit.ball(globe, kit.glass('#c8efff', 0.34), 0.5); kit.ball(globe, '#ffffff', 0.05, -0.2, 0.26, 0.34, 0.08); kit.ball(globe, '#ffc4e0', 0.03, 0.24, -0.2, 0.37)
    const cat = kit.live(boilery), fur = (c: string, fluff: number) => { const g = kit.live(cat); kit.ball(g, c, 0.17 * fluff, 0, 0.16, 0, 0.11 * fluff, 0.1 * fluff); kit.ball(g, c, 0.1 * fluff, 0.17, 0.27, 0); for (const s of [-1, 1]) { kit.cone(g, c, 0.04, 0.09, 0.17, 0.33 + 0.02 * fluff, s * 0.055, 4); for (const x of [-0.1, 0.1]) kit.rod(g, c, [x, 0, s * 0.05], [x, 0.14, s * 0.05], 0.027); kit.ball(g, c === '#ffffff' ? '#3f8fc0' : '#ffd24a', 0.02, 0.255 + 0.09 * (fluff - 1), 0.29, s * 0.04) } kit.tube(g, c, [[-0.14, 0.18, 0], [-0.26, 0.26, 0], [-0.26, 0.42, 0]], 0.028 * fluff); return g }, sooty = fur('#2b2a30', 1), snowy = fur('#ffffff', 1.3)
    const simmer = (t: number) => { drift.forEach((b, i) => { const k = (t * 0.28 + i * 0.25) % 1; b.position.set(-0.35 + 0.35 * Math.sin(i * 2.3 + k * 3), 0.55 + k * 1.5, 0.35 + 0.25 * Math.cos(i * 4)); b.scale.setScalar(Math.max(0.01, k < 0.92 ? 0.5 + k : 0.01)) }); paddle.rotation.y = 0.35 * Math.sin(t * 2) }
    const rim = new T.Vector3(-0.35, 0.55, 0.35), floor = new T.Vector3(0.35, 0, 0.75)
    secret('soap', boilery, {
      seconds: 9,
      cues: [
        [0.5, () => sound.glide(700, 950, { dur: 0.25, type: 'triangle', vol: 0.08 })], [1.5, () => { sound.hiss({ from: 1500, to: 500, dur: 0.5, vol: 0.18 }); sparks.burst(boilery.localToWorld(rim.clone()), { n: 26, colors: ['#ffffff', '#d9f4ff'], up: 1.8 }) }],
        ...Array.from({ length: 9 }, (_, i): [number, () => void] => [1.8 + i * 0.17, () => sound.glide(300 + i * 60, 500 + i * 90, { dur: 0.1, vol: 0.07 })]),
        [3.4, () => sound.tune('67 71 74 79 78 74', { bpm: 190, voice: 'glass' })], [6, () => { sound.note(88, { voice: 'wood', vol: 0.2, dur: 0.08 }); sparks.burst(boilery.localToWorld(new T.Vector3(-0.15, 2.2, 0.6)), { n: 40, colors: ['#d9f4ff', '#ffc4e0', '#ffffff'], up: 1 }) }],
        [6.7, () => sound.glide(900, 620, { dur: 0.4, type: 'triangle', vol: 0.09 })],
      ],
      play(t) {
        simmer(t)
        const jump = part(t, 0.7, 1.5), up = ramp(t, 3.2, 5.6), drop = part(t, 6, 6.5), done = ramp(t, 8.4, 8.8)
        const grow = hold(t, 1.5, 3.2, 5.6, 7.2); lather.scale.set(0.75 + 0.5 * grow, 0.4 + 0.8 * grow + 0.06 * grow * Math.sin(t * 9), 0.75 + 0.5 * grow)
        globe.visible = t > 3 && t < 6; globe.scale.setScalar(Math.max(0.01, pop(part(t, 3, 3.6))))
        const bx = lerp(-0.35, -0.15, up), by = lerp(0.95, 2.2, up) + 0.05 * Math.sin(t * 3); globe.position.set(bx, by, lerp(0.35, 0.6, up)); globe.rotation.z = 0.2 * Math.sin(t * 2)
        sooty.visible = t < 1.55 || t > 8.6; snowy.visible = !sooty.visible; cat.visible = !(t > 1.5 && t < 3.1)
        if (t < 2) cat.position.copy(floor).lerp(rim, jump).setY(lerp(0, 0.4, jump) + 0.8 * hop(jump, 0, 1))
        else if (t < 6) cat.position.set(bx, by - 0.28, lerp(0.35, 0.6, up))
        else cat.position.set(lerp(-0.15, 0.35, drop), lerp(1.92, 0, drop ** 2), lerp(0.6, 0.75, drop))
        cat.rotation.set(0, t < 1.5 ? Math.PI * jump : t < 6 ? t * 1.2 : lerp(7.2, TAU - 0.7, drop), 0); cat.scale.set(1.3, 1.3 * (1 - 0.35 * boing(t, 6.5, 16, 5)), 1.3)
        if (done > 0 && t > 0) cat.scale.setScalar(1.3 * (1 - hop(done, 0, 1) * 0.9))
        boiler.head.rotation.x = -0.45 * hold(t, 3.2, 4, 6, 6.6); boiler.armL.rotation.z = -1.4 * hold(t, 6.6, 6.8, 8, 8.4); boiler.armR.rotation.z = -boiler.armL.rotation.z
      },
      idle(t) { simmer(t); cat.rotation.y = 0.25 * Math.sin(t * 0.8) },
      focus: 0.24, look: [0, 1.5, 0.3], photo: 5.6,
    })

    // ---------- the garden that came with a magazine ----------
    const plot = kit.live(root, ax, H2 + 0.02, az), page = '#fff8e8'
    plot.rotation.y = -0.2
    // The neighbours' cabins, each with its own patch.
    ;[[-2.7, 0.7], [-2.75, -0.5], [-1.15, -1.6], [0.6, -2.2], [2.5, -1.6], [2.6, 0.2], [4.2, -0.9]].forEach(([x, z], i) => { const g = kit.group(root, ax + x, H2, az + z); g.rotation.y = -0.2 + 0.3 * dice(i); kit.house(g, ['#c8553d', '#fff6df', '#6f9e8b', '#e2b84c', '#8fb0c4'][i % 5], 0, 0, { w: 0.5, d: 0.45, h: 0.32, roof: '#7d4a3c', chimney: false }); kit.box(g, '#7a5a42', 0.4, 0.04, 0.5, 0.52, 0, 0.1); for (let k = 0; k < 4; k++) kit.ball(g, ['#6fae55', '#e86a8a', '#ffc928'][(i + k) % 3], 0.07, 0.42 + 0.2 * (k % 2), 0.08, -0.05 + 0.3 * (k >> 1)) })
    for (let i = 0; i < 9; i++) for (const z of [-1, 0.95]) kit.box(plot, '#ffffff', 0.07, 0.24, 0.03, -1.2 + i * 0.3, 0, z === 0.95 && i > 2 && i < 6 ? -1 : z); kit.box(plot, '#ffffff', 2.5, 0.03, 0.02, 0, 0.13, -1)
    kit.box(plot, page, 1.15, 0.07, 1.5, 0.58, 0, 0); kit.box(plot, '#93c06c', 1.05, 0.02, 1.4, 0.56, 0.065, 0)
    const cover = kit.live(plot, 0, 0.09, 0); kit.box(cover, '#c8372d', 1.17, 0.03, 1.54, 0.58, 0.01, 0); kit.box(cover, page, 1.13, 0.012, 1.48, 0.57, -0.002, 0); kit.box(cover, '#93c06c', 1.05, 0.012, 1.4, 0.55, -0.01, 0); const title = kit.sign(cover, 'HJEMMET', 0.25, 0.58, 0.045, -0.5, { bg: '#c8372d', ink: '#ffffff' }); title.rotation.x = -Math.PI / 2
    kit.box(cover, '#f6e7c0', 0.86, 0.012, 0.8, 0.58, 0.035, 0.2); const picture = kit.cut(cover, '#c8372d', [[-0.22, -0.2], [0.22, -0.2], [0.22, 0.08], [0, 0.3], [-0.22, 0.08]], 0.012, 0.58, 0.05, 0.22); picture.rotation.x = -Math.PI / 2
    const cabin = kit.live(plot, 0.55, 0.09, -0.3); kit.house(cabin, '#e2b84c', 0, 0, { w: 0.72, d: 0.6, h: 0.45, roof: '#a85a42' }); kit.flag(cabin, 0.48, 0, 0.1, { h: 1.05 })
    const blooms = [0, 1, 2, 3].map((i) => { const g = kit.live(plot, -0.98 + i * 0.26, 0.09, -0.5 + 0.08 * (i % 2)); kit.rod(g, '#5b8f45', [0, 0, 0], [0, 0.6, 0], 0.022); kit.disk(g, '#ffc928', 0.15, 0.03, 0, 0.62, 0, 0.15, 9).rotation.x = Math.PI / 2; kit.disk(g, '#6b4428', 0.075, 0.05, 0, 0.62, 0, 0.075, 10).rotation.x = Math.PI / 2; return g })
    const grower = kit.person(plot, -0.05, 0.09, 0.35, { coat: '#4f7f9f', hat: '#f0d6a2', size: 1.25, turn: -Math.PI / 2 }), can = kit.live(grower.g, 0, 0.22, 0.2); kit.disk(can, '#5b9a63', 0.07, 0.12); kit.rod(can, '#5b9a63', [0, 0.04, 0.05], [0, 0.13, 0.16], 0.014); grower.armL.rotation.x = grower.armR.rotation.x = -1.1
    const sprout = kit.live(plot, -0.66, 0.09, 0.3); kit.ball(sprout, '#a9d47c', 0.2, 0, 0.17, 0); for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; const l = kit.ball(sprout, i % 2 ? '#6fae55' : '#86c166', 0.16, Math.cos(a) * 0.17, 0.13, Math.sin(a) * 0.17, 0.17, 0.05); l.rotation.y = -a + Math.PI / 2 }
    secret('garden', plot, {
      seconds: 9,
      cues: [
        [0.2, () => sound.hiss({ from: 900, to: 2800, dur: 0.6, vol: 0.14 })], ...[1.1, 1.4, 1.55, 1.7, 1.85, 2.1].map((s, i): [number, () => void] => [s, () => sound.note([60, 64, 67, 69, 72, 76][i], { voice: 'wood', vol: 0.2 })]),
        ...[2.8, 3.5, 4.2].map((s, i): [number, () => void] => [s, () => { sound.hiss({ from: 3200, to: 2400, dur: 0.5, vol: 0.08 }); sound.glide(150 + i * 50, 260 + i * 80, { dur: 0.45, type: 'triangle', vol: 0.12, delay: 0.25 }); sparks.burst(plot.localToWorld(new T.Vector3(-0.66, 0.6 + i * 0.2, 0.3)), { n: 12, colors: ['#8fd0ee'], up: 0.5 }) }]),
        [4.9, () => sound.tune('67 72 76 79:2', { bpm: 300, voice: 'brass', vol: 0.08 })], [7.9, () => { sound.hiss({ from: 2600, to: 500, dur: 0.4, vol: 0.18 }); sound.note(36, { voice: 'wood', vol: 0.3, delay: 0.35 }) }],
      ],
      play(t) {
        const fold = 1 - ramp(t, 7.4, 7.9)
        cover.rotation.z = Math.PI * hold(t, 0.2, 1, 7.8, 8.3)
        const rise = (a: number) => Math.max(0.01, (t < a ? 0 : pop(part(t, a, a + 0.45))) * fold)
        const c = rise(1.1); cabin.visible = c > 0.02; cabin.scale.set(1, c, 1); cabin.rotation.x = -1.3 * (1 - Math.min(1, c))
        blooms.forEach((b, i) => { const k = rise(1.4 + i * 0.15); show(b, k); b.rotation.z = 0.1 * Math.sin(t * 3 + i) })
        const g = rise(2.1), shoved = ramp(t, 4.2, 4.8); show(grower.g, g, 1.25); grower.g.position.set(lerp(-0.05, 0.22, shoved), 0.09 + 0.3 * hop(t, 4.4, 4.8), lerp(0.35, 0.75, shoved)); grower.g.rotation.y = lerp(-Math.PI / 2, 0, ramp(t, 4.8, 5.1)); can.visible = t < 4.8; can.rotation.x = 0.5 * Math.abs(Math.sin((t - 2.8) * 4.5)) * hold(t, 2.7, 2.8, 4.6, 4.8)
        const proud = hold(t, 4.9, 5.2, 7, 7.4); grower.armL.rotation.set(-1.1 * (1 - proud), 0, -2.6 * proud + 0.25 * proud * Math.sin(t * 12)); grower.armR.rotation.set(-1.1 * (1 - proud), 0, -grower.armL.rotation.z)
        const s = 0.45 + 0.55 * ramp(t, 3, 3.4) + 0.6 * ramp(t, 3.7, 4.1) + 0.45 * ramp(t, 4.4, 4.8) + 0.08 * boing(t, 4.8, 16, 3); show(sprout, rise(1.85), s)
      },
      focus: 0.21, look: [0, 0.65, 0], photo: 6,
    })
  },
})
