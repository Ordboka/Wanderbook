import * as T from 'three'
import { TAU, dice, hold, lerp, part } from '@/engine/ease'
import { PALE, outskirts } from '@/engine/outskirts'
import { home as seeThrough } from '@/locations/norway/home'
import { type Lot, clash, gap, lot } from './lots'
import type place from './location'
import type { World3D } from '@/engine/world'
import type { terrain } from './terrain'

export interface Road { line: T.Vector3[]; side: T.Vector3[]; length: number; width: number }

export function buildings({ kit, root, every, beyond }: World3D<keyof typeof place.secrets>, context: ReturnType<typeof terrain>) {
  const { gorge, H, at, upperEdge, H2, lowerEdge, R, W, bank, water, flow, middle, upper, low } = context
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
  for (let i = 0; i < 6; i++) kit.disk(root, i % 2 ? PALE.wall : PALE.wall2, 0.36, i % 2 ? 1.9 : 1.904, 3.6 + (i % 3) * 0.62, 0, 19.8 + Math.floor(i / 3) * 0.62, 0.36, 12)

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
  return { ...context, mx, mz, folk, millX, millZ, STEP, vogts, maridalsveien, uelands, hegermanns, strolls, onHill, parkX, parkZ, lots, leafy, awnings, coats, hairs, skins, plazaX, plazaZ, around, ux, uz, tone, cx, cz, px, pz, sx, sz, ax, az }
}
