import * as T from 'three'
import { defineScene } from '@/core/types'
import { TAU, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { Kit } from '@/engine/kit'
import * as vehicles from '@/locations/norway/vehicles'
import place from './location'
import { borgund, english, hopperstad, urnes } from './church'
import { G, R, buildLand, fallPaint, glacier, height, laerdal, mouth, pass, ribbon, river as bend, track, waterfall } from './land'

const EAST = Math.PI / 2
const v3 = (x: number, y: number, z: number) => new T.Vector3(x, y, z)

/** About 0.45 tall, faces +x. */
function goat(kit: Kit, p: T.Object3D, x: number, y: number, z: number, { coat = '#f6f1e6', size = 1, turn = 0 } = {}) {
  const g = kit.live(p, x, y, z), horn = '#8d7a62'
  g.scale.setScalar(size); g.rotation.y = turn
  kit.ball(g, coat, 0.16, 0, 0.25, 0, 0.095, 0.085); kit.rod(g, coat, [0.11, 0.27, 0], [0.18, 0.38, 0], 0.045); kit.cone(g, coat, 0.03, 0.09, -0.16, 0.29, 0, 6)
  const head = kit.live(g, 0.19, 0.4, 0)
  kit.ball(head, coat, 0.075, 0.03, 0, 0, 0.05, 0.045); kit.cone(head, coat, 0.022, 0.09, 0.07, -0.12, 0, 6).rotation.x = Math.PI; kit.ball(head, '#d79a90', 0.02, 0.1, -0.005, 0)
  head.children[1].position.y = -0.03
  for (const s of [-1, 1]) { kit.ball(head, '#1f1a22', 0.012, 0.055, 0.02, s * 0.038); kit.ball(head, coat, 0.035, -0.02, 0.01, s * 0.065, 0.014, 0.03); kit.tube(head, horn, [[0, 0.04, s * 0.02], [-0.03, 0.12, s * 0.03], [-0.09, 0.15, s * 0.04]], 0.012) }
  const legs = [[-0.1, -1], [-0.1, 1], [0.1, -1], [0.1, 1]].map(([u, s]) => { const l = kit.live(g, u, 0.2, s * 0.05); kit.box(l, coat, 0.035, 0.2, 0.035, 0, -0.2, 0); kit.box(l, '#3a2f2c', 0.04, 0.03, 0.04, 0, -0.2, 0); return l })
  return { g, head, walk(k: number, amount = 0.6) { legs.forEach((l, i) => (l.rotation.z = Math.sin(k + (i === 0 || i === 3 ? 0 : Math.PI)) * amount)) } }
}

export default defineScene(place, {
  view: { yaw: 22, pitch: 42, distance: 43, target: [-2, 0.6, 0.3], portrait: { yaw: 22, pitch: 48, distance: 50, target: [0, 0.6, -2] } },
  outside: {},
  sky: { day: ['#86b4d4', '#e3ede8'] },
  air: ['lapping', 'birds', 'bells'],
  nearby: { flam: 'train', goats: 'goats', kviknes: 'piano', borgund: 'crows', urnes: 'bell', cheese: 'goats', naeroy: 'waterfall', tunnel: 'car', huldra: 'cows', books: 'clock' },
  build({ kit, root, sound, sparks, secret, act, every }) {
    kit.island(root, { r: R - 0.1, top: kit.water('#1f7f86', '#7ccfc4'), soil: '#6f7475', rock: '#666c70' })
    buildLand(kit, root)
    const falls = fallPaint(), place3 = (o: T.Object3D, x = 0, y = 0, z = 0) => o.localToWorld(v3(x, y, z))
    const spray = (at: T.Vector3 | [number, number, number], n = 16, up = 1) => sparks.burst(at, { n, colors: ['#ffffff', '#d7eef5'], up, speed: 0.6, gravity: 2.4, life: 1 })

    // The arm of Jostedalsbreen at the head of the fjord, and the waterfalls.
    glacier(kit, root)
    for (const [x, z, r] of [[-7.9, -12.5, 0.13], [-8.6, -11.9, 0.1], [-8, -11.3, 0.08]]) kit.ball(root, '#dff2f9', r, x, 0.01, z, r * 0.7)
    const falling: [number, number][][] = [[[-6, -11.6], [-6.7, -11.5], [-7.3, -11.4], [-7.9, -11.3]], [[-6.7, 4.8], [-6.1, 5.5], [-5.5, 6.3]], [[5.4, -11.7], [5.1, -11.5], [4.75, -11.3]], [[16.9, -1.6], [16.6, -0.4], [15.95, 1], [15.6, 2.1]]] // the second one falls into the Nærøyfjord
    const kjos: [number, number][] = [[-5.7, 15], [-4.6, 14.95], [-3.5, 14.95], [-2.4, 14.9], [-1.2, 14.85], [0.35, 14.7]]
    // It runs under the railway twice on the way down, below small stone bridges.
    for (const [a, b, w] of [[-5.7, -4.9, 0.5], [-4.3, -2.7, 0.44], [-2.1, -0.68, 0.38], [-0.14, 0.35, 0.36]]) waterfall(kit, root, falls, Array.from({ length: 5 }, (_, i): [number, number] => { const x = lerp(a, b, i / 4); return [x, lerp(15, 14.72, (x + 5.7) / 6.05)] }), w)
    falling.forEach((l, i) => waterfall(kit, root, falls, l, [0.22, 0.2, 0.18, 0.32][i]))
    const river = kit.water('#3f9db0', '#b5e6e6')
    kit.path(root, river, [[0.3, 14.7], [0.9, 14.1], [1.15, 13], [1, 11.9], [0.85, 11.05]], 0.34, { y: G + 0.075 }); mouth(kit, root, river, [[0.86, 11.1], [0.8, 10.9], [0.6, 10.45]], 0.34, G + 0.075)
    // Lærdalselva, the salmon river, down from the mountains to the fjord.
    const dale = kit.group(root, laerdal.x, 0, laerdal.z); dale.rotation.y = laerdal.turn; dale.scale.set(laerdal.size, 1, laerdal.size)
    const bed = kit.path(dale, river, bend, 0.85, { y: G + 0.035 }), stream = bed.curve; bed.userData.way.width *= laerdal.size // as wide on the grey land
    mouth(kit, root, river, [[8.34, -0.45], [8.26, -0.75], [8.15, -1.3]], 0.85 * laerdal.size, G + 0.035)

    // ---------- woods and farms ----------
    const wet = (x: number, z: number) => kjos.some(([a, b]) => Math.hypot(x - a, z - b) < 0.6) || falling.flat().some(([a, b]) => Math.hypot(x - a, z - b) < 0.65)
    const steep = (x: number, z: number) => Math.abs(height(x + 0.2, z) - height(x - 0.2, z)) + Math.abs(height(x, z + 0.2) - height(x, z - 0.2)) > 1.5
    const rails = [...track.getSpacedPoints(80), ...pass.getSpacedPoints(70)]
    // Nothing grows between the camera and a show.
    const stages = [[-12.15, 0.75], [5.5, -8], [5.2, -11.2], [4.8, -6.4], [4.9, 6], [11, 0.7], [-11.1, -11], [-3.1, 8.75], [-14.6, -6.3], [10.3, -0.9], [-5.8, 7.2], [-14.5, 1.75], [-16.4, 1.9], [-13.4, 3.4], [-15.9, -6.6], [1.2, 6.6]]
    const bare = (x: number, z: number) => { const h = height(x, z); return stages.some(([a, b]) => Math.hypot(x - a - 0.7, z - b - 1.75) < 2.2) || Math.hypot(x, z) > R - 0.5 || h < 0.62 || h > 2.95 || wet(x, z) || steep(x, z) || Math.hypot(x + 4.9, z - 4.1) < 0.9 || Math.hypot(x + 7.1, z - 6.5) < 0.7 || Math.hypot(x + 3.4, z - 14.9) < 1.6 || Math.hypot(x + 2.5, z - 13.4) < 1 || Math.hypot(x - 4.9, z - 5.9) < 2.7 || rails.some((v) => Math.hypot(v.x - x, v.z - z) < 0.45) }
    for (const [x, z, q, n, seed] of [[-10.5, 5.5, 5.5, 100, 3], [-5.5, -9, 4, 60, 5], [-13.5, -10, 4, 45, 6], [0.5, -7, 4, 45, 9], [9, -7.5, 5, 75, 8], [6, 3.4, 4.5, 60, 11], [8.8, 10, 6.5, 100, 12], [-4.5, 1.5, 3, 45, 14], [-6.5, 13, 3.2, 40, 16]]) kit.forest(root, x, z, q, n, { height, skip: bare, size: 0.55, seed })
    for (const [x, z, h] of [[-16.2, 0.6, 0.8], [-15, -0.3, 0.7], [-10.6, 1.3, 0.7], [-16.7, -5.3, 0.7], [-10.5, -6.9, 0.7], [-12.8, -10.3, 0.7], [7.75, -9.3, 0.8], [7.6, -7, 0.7], [15, 0, 0.8], [12.6, -2.9, 0.7], [2.3, 12.8, 0.8], [2.1, 11.3, 0.7], [1.8, 15.6, 0.8], [1.5, 16.6, 0.7], [-11.6, 2.7, 0.7], [2, -9.2, 0.6]]) kit.tree(root, x, z, h, height(x, z) - 0.02, ['#6fa653', '#83b45a', '#5e9a4e'][Math.floor(dice(x, z) * 3)])
    // The villages between the famous places: Sogndal, Aurland, Gudvangen, Lærdal, Vangsnes.
    for (const [c, x, z, t] of [['#f4efe2', -1.6, -7.2, 0.2], ['#b8433a', -0.8, -6.75, -0.1], ['#e8c04f', -0.5, -7.6, 0.3], ['#e6c36a', 1.95, 8.2, 0.2], ['#b8433a', 1.15, 9.5, 0.3], ['#f4efe2', 1.9, 9.6, 0.2], // Aurland's white church is built below
      ['#f4efe2', 1.4, -9.1, 1.2], ['#e8c04f', 1.35, -8.25, 1.5], ['#b8433a', -1.3, -8, 0.4], ['#f4efe2', 0.1, -7.05, 0.2],
      ['#8a6242', -9.45, 11.7, 0.3], ['#6f5540', -8.65, 11.45, 0.1], ['#f4efe2', 8.75, 1.38, 0.3], ['#e8c04f', 9.12, 2.1, 0.25], ['#f4efe2', -11.4, -1.9, 0.3]] as [string, number, number, number][]) kit.house(root, c, x, z, { w: 0.44, d: 0.52, h: 0.36, y: height(x, z) - 0.02, turn: t })

    // Kaupanger's stave church, brown and plain, and the white stone church in Aurland.
    for (const [x, z, t, wall, roof, spire] of [[1.5, -2.9, 0.2, '#7a5238', '#4a352a', '#4a352a'], [1.1, 8.65, -1.2, '#f7f4ea', '#6a6f72', '#5f6568']] as [number, number, number, string, string, string][]) {
      const g = kit.group(root, x, height(x, z) - 0.02, z); g.rotation.y = t; g.scale.setScalar(0.85)
      kit.house(g, wall, 0, 0, { w: 0.46, d: 0.85, h: 0.4, pitch: 0.7, roof, trim: '#e6dcc8', chimney: false }); kit.box(g, wall, 0.2, 0.3, 0.2, 0, 0.66, 0.15); kit.cone(g, spire, 0.17, 0.42, 0, 0.95, 0.15, 4).rotation.y = Math.PI / 4
    }
    // Lærdalsøyri: one long street of old wooden houses.
    for (let i = 0; i < 4; i++) { kit.house(root, ['#fbf6ea', '#d9b86a', '#fbf6ea', '#c9d3c4'][i], 6.93 + i * 0.42, 0.15 + i * 0.25, { w: 0.32, d: 0.4, h: 0.34, y: G - 0.02, turn: -0.5, roof: '#6b5b57' }); kit.box(root, '#8d8f88', 0.33, 0.27, 0.41, 6.93 + i * 0.42, 0.03, 0.15 + i * 0.25).rotation.y = -0.5 }
    // Gudvangen: tents, a fire and a longship for the Vikings of today.
    for (const [x, z, t] of [[-9.85, 10.35, 0.7], [-10.2, 11.15, 2]]) { const g = kit.group(root, x, G - 0.02, z); g.rotation.y = t; kit.cut(g, '#efe3c4', [[-0.24, 0], [0.24, 0], [0, 0.4]], 0.5); kit.cut(g, '#b8433a', [[-0.245, 0], [-0.15, 0], [0.03, 0.4], [-0.03, 0.4]], 0.2); for (const s of [-1, 1]) { kit.rod(g, '#7a5a42', [-0.26, -0.02, s * 0.26], [0.05, 0.5, s * 0.26], 0.014); kit.rod(g, '#7a5a42', [0.26, -0.02, s * 0.26], [-0.05, 0.5, s * 0.26], 0.014) } }
    kit.cone(root, kit.glow('#ff8a2b', '#d8632a', 1.6), 0.07, 0.17, -9.35, G, 10.75, 6); kit.halo(root, '#ff9a4a', 1.2, -9.35, G + 0.15, 10.75, { strength: 0.5 })
    for (const [x, z, c, t] of [[-9.68, 10.92, '#7a6a4a', 2], [-9.05, 10.65, '#4f6b8a', -1.25]] as [number, number, string, number][]) kit.person(root, x, G, z, { coat: c, trousers: '#5a4632', hair: '#c9803a', size: 0.95, turn: t })
    // A summer farm on the mountain, with the animals outside.
    for (const [c, x, z, t] of [['#7a5a40', 6.7, 6.5, 0.3], ['#6b4c36', 6.1, 7.05, 0.5]] as [string, number, number, number][]) kit.house(root, c, x, z, { w: 0.44, d: 0.56, h: 0.27, y: height(x, z) - 0.02, turn: t, roof: '#86ad58', trim: '#d9c8a8' })
    const grazing = ([[5.1, 6.95, 0.4], [4.5, 7.1, 2.6], [5.5, 7.2, -0.6], [3.9, 6.95, 1.2]] as const).map(([x, z, t], i) => goat(kit, root, x, height(x, z), z, { coat: ['#fbf7ee', '#c99a6a', '#8d6f57', '#f3ead8'][i], size: 0.85, turn: t }))
    every((t) => grazing.forEach((b, i) => (b.head.rotation.z = -0.9 * Math.max(0, Math.sin(t * 0.6 + i * 1.9)))))

    // ---------- the Snow Road, over the tunnel ----------
    ribbon(kit, root, '#6f7276', pass, 0.27)
    // Walls of snow where the plough has been, and sticks to show it the way.
    for (let i = 0; i < 26; i++) for (const s of [-1, 1]) {
      const k = 0.42 + i * 0.012, v = pass.getPointAt(k), d = pass.getTangentAt(k), high = hold(i, -1, 6, 18, 26), x = v.x - s * d.z * 0.27, z = v.z + s * d.x * 0.27
      kit.box(root, i % 3 ? '#f6fafc' : '#e3edf3', 0.17, 0.08 + 0.42 * high + 0.05 * dice(i, s), 0.17, x, v.y - 0.04, z).rotation.y = Math.atan2(-d.z, d.x)
      if (i % 5 === 2) kit.rod(root, '#d8573c', [x - s * d.z * 0.1, v.y, z + s * d.x * 0.1], [x - s * d.z * 0.1, v.y + 0.85, z + s * d.x * 0.1], 0.012)
    }
    const tourists = (['#e9b23b', '#f4f1ea'] as const).map((c) => { const g = kit.car(root, c); g.scale.setScalar(0.6); return g })
    kit.box(tourists[1], '#f4f1ea', 0.34, 0.13, 0.2, -0.06, 0.24, 0) // a camper van
    every((t) => tourists.forEach((g, i) => {
      // There and back on the right-hand side; they turn where nobody sees it, at the last house.
      const c = (t / 52 + i * 0.9) % 2, back = c > 1, k = part(back ? 2 - c : c, 0.03, 0.97), s = back ? -1 : 1, v = pass.getPointAt(k), d = pass.getTangentAt(k)
      g.position.set(v.x - s * d.z * 0.065, v.y + 0.03, v.z + s * d.x * 0.065); g.rotation.set(0, Math.atan2(-d.z * s, d.x * s), Math.asin(d.y * s), 'YZX')
      g.scale.setScalar(0.6 * Math.max(0.01, hold(k, 0, 0.02, 0.98, 1)))
    }))

    // ---------- the Flåm railway ----------
    for (const s of [-1, 1]) kit.mesh(root, new T.TubeGeometry(new T.CatmullRomCurve3(track.getSpacedPoints(200).map((v, i) => { const d = track.getTangentAt(i / 200), l = Math.hypot(d.x, d.z); return v3(v.x + (s * 0.095 * d.z) / l, v.y, v.z - (s * 0.095 * d.x) / l) })), 400, 0.02, 5), '#5b4a44')
    // Up here it meets the line between Oslo and Bergen, and stops.
    kit.house(root, '#c9803a', -4.98, 16.3, { w: 0.34, d: 0.46, h: 0.3, y: 3.72, turn: EAST }); kit.box(root, '#8f9089', 0.54, 0.26, 0.42, -4.98, 3.48, 16.3); { const v = track.getPointAt(1), g = kit.group(root, v.x, v.y, v.z); g.rotation.y = 0.2; for (const s of [-1, 1]) kit.rod(g, '#4a4038', [s * 0.1, -0.05, 0], [s * 0.1, 0.17, 0], 0.02); kit.box(g, '#c8372d', 0.34, 0.07, 0.05, 0, 0.13, 0) }
    for (let i = 0; i < 150; i++) { const k = i / 149, v = track.getPointAt(k), d = track.getTangentAt(k); if (height(v.x, v.z) < v.y + 0.12) kit.box(root, '#7a5f4c', 0.08, 0.05, 0.36, v.x, v.y - 0.06, v.z).rotation.y = Math.atan2(-d.z, d.x) }
    const portal = (k: number, out: number) => { const v = track.getPointAt(k), d = track.getTangentAt(k).multiplyScalar(out), g = kit.group(root, v.x, v.y - 0.05, v.z); g.rotation.y = Math.atan2(d.x, d.z); for (let i = 0; i < 7; i++) { const a = (i / 6) * Math.PI, s = kit.box(g, i % 2 ? '#a5a59c' : '#8f9089', 0.17, 0.2, 0.26, Math.cos(a) * 0.3, 0.24 + Math.sin(a) * 0.32, 0); s.rotation.z = a - Math.PI / 2 } for (const s of [-1, 1]) kit.box(g, '#989990', 0.15, 0.34, 0.26, s * 0.32, 0, 0); kit.box(g, '#1c1a20', 0.5, 0.52, 0.04, 0, 0, 0.08); return g }
    // Where the line goes in and comes out: found by asking the ground.
    const inside = (k: number) => { const v = track.getPointAt(k); return height(v.x, v.z) > v.y + 0.42 }
    let was = false
    const doors: number[] = []
    for (let i = 0; i <= 400; i++) { const now = inside(i / 400); if (now !== was) { if (i) { doors.push(i / 400); portal(i / 400, now ? -1 : 1) } was = now } }
    kit.house(root, '#e8c04f', 1.6, 12, { w: 0.55, d: 0.9, h: 0.5, y: G - 0.02, turn: 0 }); kit.box(root, '#b9b2a6', 0.28, 0.07, 1.5, -0.2, G - 0.02, 11.75)
    kit.lamp(root, 1.3, 10.95, G)
    for (const x of [-4.62, -2.38, -0.41]) { const k = Array.from({ length: 200 }, (_, i) => i / 199).filter((u) => Math.abs(track.getPointAt(u).z - 14.9) < 0.12).sort((a, b) => Math.abs(track.getPointAt(a).x - x) - Math.abs(track.getPointAt(b).x - x))[0], v = track.getPointAt(k), d = track.getTangentAt(k), g = kit.group(root, v.x, v.y - 0.1, v.z); g.rotation.y = Math.atan2(d.x, d.z); for (const s of [-1, 1]) { kit.box(g, '#a5a59c', 0.07, 0.2, 0.75, s * 0.24, -0.03, 0); kit.box(g, '#8f9089', 0.09, 0.03, 0.8, s * 0.24, 0.16, 0) } }
    // Most of them came by ship. It is taller than anything in the village.
    const liner = kit.live(root, 0.12, 0, 9.4); liner.rotation.y = EAST - 0.05
    kit.area(liner, '#fbfcfd', [[-0.95, -0.18], [0.6, -0.19], [1.05, 0], [0.6, 0.19], [-0.95, 0.18]], { y: -0.03, h: 0.26, soft: false }); kit.box(liner, '#26436b', 1.5, 0.035, 0.385, -0.15, 0.06, 0)
    for (let f = 0; f < 3; f++) { kit.box(liner, '#ffffff', 1.4 - f * 0.14, 0.1, 0.33, -0.16 - f * 0.02, 0.23 + f * 0.11, 0); kit.box(liner, kit.window, 1.32 - f * 0.14, 0.04, 0.34, -0.16 - f * 0.02, 0.26 + f * 0.11, 0) }
    kit.box(liner, '#dfe6ea', 1.05, 0.02, 0.3, -0.22, 0.56, 0); kit.box(liner, '#58b7cf', 0.3, 0.02, 0.16, -0.05, 0.575, 0); kit.disk(liner, '#c8372d', 0.09, 0.2, -0.5, 0.56, 0, 0.07, 12)
    for (const [x, z, c, t] of [[-0.2, 11.35, '#e2453a', 1.2], [-0.24, 11.7, '#e9b23b', 1.6], [-0.18, 12.1, '#5b9a63', 1.4], [1.42, 11.3, '#7a4fa0', -1.9]] as [number, number, string, number][]) kit.person(root, x, G + 0.05, z, { coat: c, size: 0.8, turn: t })
    const train = [0, 1, 2].map((i) => {
      const g = kit.live(root), c = '#1f5a3f'
      kit.box(g, c, 0.62, 0.27, 0.26, 0, 0.06, 0); kit.box(g, kit.window, 0.5, 0.09, 0.27, 0, 0.18, 0); kit.box(g, '#e9d9a8', 0.625, 0.02, 0.265, 0, 0.13, 0); kit.box(g, '#2c3336', 0.6, 0.035, 0.22, 0, 0.33, 0); for (const x of [-0.2, 0.2]) kit.box(g, '#23262a', 0.15, 0.06, 0.2, x, 0.01, 0)
      if (!i) for (const s of [-1, 1]) kit.ball(g, kit.glow('#fff2b8', '#fff7dd'), 0.035, 0.31, 0.13, s * 0.08)
      return g
    })
    const len = track.getLength()
    /** Puts the train with its front at k (0–1). `up` 1 climbs, -1 comes down. */
    const roll = (k: number) => train.forEach((g, i) => { const u = Math.min(1, Math.max(0, k - (i * 0.68 + 0.35) / len)); track.getPointAt(u, g.position); const d = track.getTangentAt(u); g.rotation.set(0, Math.atan2(-d.z, d.x), Math.asin(d.y), 'YZX') })
    // After its show it hurries back to where the timetable wants it.
    let borrowed = false, front = -1
    every((t, dt) => {
      if (borrowed) return
      const c = (t / 46) % 2, k = c < 1 ? c : 2 - c, due = lerp(2.06 / len, 1, ramp(k, 0.06, 0.96)), most = dt * 0.08
      front = front < 0 ? due : front + Math.min(most, Math.max(-most, due - front))
      roll(front); train.forEach((g) => (g.visible = true))
    })

    // How a tunnel was made: a metre a month.
    // The second tunnel: its mouth looks south, over the valley.
    const mouthK = doors.find((k) => k > 0.5)!, gate = track.getPointAt(mouthK), out = track.getTangentAt(mouthK).multiplyScalar(-1)
    const waiting = doors.find((k) => k > mouthK)! - 0.12 / len // all of the train inside the rock, as far in as it goes
    const dig = kit.live(root, gate.x, gate.y - 0.06, gate.z); dig.rotation.y = Math.atan2(out.x, out.z)
    kit.disk(dig, '#9a9a90', 0.17, 0.12, -0.5, 0, 0.2, 0.1, 7); kit.disk(dig, '#86877e', 0.13, 0.1, -0.62, 0, 0.36, 0.08, 6)
    const crew = kit.live(dig), navvy = kit.person(crew, 0.02, 0, 0.62, { coat: '#b8473a', trousers: '#4a4038', hair: '#7a4a28', size: 1.7, turn: Math.PI })
    kit.disk(navvy.head, '#5a4632', 0.13, 0.02, 0, 0.12, 0, 0.13, 12); kit.disk(navvy.head, '#5a4632', 0.085, 0.07, 0, 0.13, 0, 0.07, 12)
    const beard = kit.live(navvy.head, 0, 0.035, 0.055); kit.cone(beard, '#b06a35', 0.07, 0.2, 0, -0.2, 0.02, 9).rotation.x = 0; beard.children[0].rotation.z = Math.PI; beard.children[0].position.y = 0.02
    const pick = kit.live(navvy.armR, 0.028, -0.145, 0); kit.rod(pick, '#a5794d', [0, -0.08, 0], [0, 0.24, 0], 0.014); kit.box(pick, '#59606c', 0.05, 0.06, 0.18, 0, 0.21, 0)
    const plug = kit.live(crew); kit.ball(plug, '#83857c', 0.36, 0, 0.27, 0.02, 0.36, 0.2); kit.ball(plug, '#95978d', 0.17, -0.14, 0.38, 0.15, 0.15, 0.12); kit.ball(plug, '#75776f', 0.15, 0.14, 0.18, 0.16, 0.14, 0.12)
    const months = ['JAN', 'MAR', 'MAY', 'JUL', 'SEP', 'NOV', '11 M'].map((m, i) => { const s = kit.live(crew, 0.85, 0.75, 0.15); kit.sign(s, m, 0.42, 0, 0, 0.02, i > 5 ? { bg: '#e8c04f' } : {}); return s })
    const post = kit.live(crew); kit.rod(post, '#7a5f4c', [0.85, -0.7, 0.12], [0.85, 0.98, 0.12], 0.03)
    act('flam', dig, {
      seconds: 10.5,
      cues: [...Array.from({ length: 12 }, (_, i): [number, () => void] => [0.75 + i * 0.5, () => { sound.note(88, { voice: 'wood', dur: 0.12, vol: 0.12 }); sparks.burst(place3(dig, 0, 0.45, 0.2), { n: 6, colors: ['#9a9a90', '#ffd98a'], up: 0.9, speed: 0.7 }) }]), [0.5, () => sparks.burst(place3(dig, 0, 1.6, 0.6), { n: 30, colors: ['#ffffff'], up: 0.2, speed: 0.5, gravity: 0.7, life: 2, spread: 0.8 })], [5.5, () => sparks.burst(place3(dig, 0, 1.6, 0.6), { n: 30, colors: ['#ffffff'], up: 0.2, speed: 0.5, gravity: 0.7, life: 2, spread: 0.8 })], [6.9, () => { sound.glide(900, 940, { dur: 0.7, type: 'triangle', vol: 0.1 }); sound.glide(1130, 1180, { dur: 0.7, type: 'triangle', vol: 0.07 }) }], [7.5, () => { sound.hiss({ from: 300, to: 1200, dur: 2, vol: 0.16 }); sparks.burst(place3(dig, 0, 0.35, 0.2), { n: 40, colors: ['#9a9a90', '#83857c', '#cfcfc4'], up: 1.6, speed: 1.6 }) }]],
      play(t, dt) {
        // The train belongs to everybody: a rehearsal leaves it alone.
        if (t <= 0) borrowed = false
        else if (dt) { borrowed = true; front = lerp(waiting, 0.28, part(t, 7.5, 10)); roll(front); train.forEach((g) => (g.visible = t > 7.5)) }
        crew.visible = t > 0
        const strike = part(t, 0.5, 6.5) > 0 && t < 6.5, dodge = ramp(t, 7.05, 7.45), swing = Math.max(0, Math.sin((t - 0.5) * TAU * 2 - 1.2))
        navvy.g.position.set(0.02 - dodge * 0.62, 0, 0.62 - 0.16 * part(t, 0.5, 6.5) + dodge * 0.2)
        navvy.g.rotation.y = Math.PI - 0.35 * (1 - dodge) - dodge * 2.6
        navvy.armR.rotation.x = strike ? -1.1 - 1.4 * swing : -0.4; navvy.armL.rotation.x = strike ? -1 - 0.9 * swing : -2.6 * hold(t, 7.9, 8.2, 9.7, 10)
        navvy.g.position.y = 0.2 * hop(t, 7.05, 7.4)
        beard.scale.set(1 + 0.5 * part(t, 0.5, 6.5), lerp(0.25, 1.9, part(t, 0.5, 6.5)), 1)
        beard.rotation.z = 0.9 * hold(t, 7.5, 7.7, 8.9, 9.4) + 0.2 * Math.sin(t * 20) * hold(t, 7.5, 7.7, 8.9, 9.4)
        plug.visible = t < 7.5; plug.position.z = -0.12 * part(t, 0.5, 6.5)
        const m = t < 6.5 ? Math.min(5, Math.floor(Math.max(0, t - 0.5))) : 6
        months.forEach((s, i) => { s.visible = t > 0 && i === m; s.scale.setScalar(pop(part(t, 0.5 + i, 0.7 + i)) || 0.01) })
      },
      focus: 0.23, look: [0.15, 0.6, 0.5],
    })

    // ---------- the huldra at Kjosfossen ----------
    const stage = kit.live(root, -3.4, 2.7, 14.2); stage.rotation.y = 0.35
    kit.ball(stage, '#7f8b80', 0.24, 0.42, 0.05, -0.12, 0.2); kit.ball(stage, '#8d998c', 0.15, 0.62, 0.02, 0.08, 0.12)
    const maiden = (x: number, y: number, z: number, size: number) => {
      const p = kit.person(stage, x, y, z, { coat: '#c8202f', trousers: '#c8202f', hair: '#edc564', size })
      kit.lathe(p.g, '#c8202f', [[0.17, 0], [0.13, 0.12], [0.075, 0.24], [0, 0.25]], 0, 0.02, 0, 14)
      kit.ball(p.head, '#edc564', 0.085, 0, -0.03, -0.07, 0.17, 0.045); for (const s of [-1, 1]) kit.ball(p.head, '#edc564', 0.03, s * 0.085, -0.01, 0, 0.12, 0.04)
      const tail = kit.live(p.g, 0, 0.17, -0.1); kit.tube(tail, '#d9a878', [[0, 0, 0], [0.01, -0.01, -0.06], [0.05, -0.07, -0.1], [0.12, -0.1, -0.1], [0.19, -0.07, -0.08]], 0.016); kit.ball(tail, '#8a5a38', 0.035, 0.225, -0.045, -0.07, 0.03, 0.03) // a cow's: it hangs down and peeps out at the side
      return { ...p, tail, size }
    }
    const lady = maiden(-0.05, 0, 0.1, 1.9), twin = maiden(-0.55, 0.26, 1.45, 1.9)
    const sway = (p: typeof lady, t: number, much: number) => { p.armL.rotation.z = -much * (1.5 + 0.6 * Math.sin(t * 2.2)); p.armR.rotation.z = much * (1.5 - 0.6 * Math.sin(t * 2.2)); p.head.rotation.z = 0.2 * Math.sin(t * 2.2); p.tail.rotation.z = 0.2 * Math.sin(t * 5) }
    const tune = '69 72 76:1.5 74:.5 72 71 69:2 67 71 74:1.5 72:.5 71 67 69:3'
    secret('huldra', stage, {
      seconds: 9,
      cues: [[0.2, () => sound.tune(tune, { bpm: 165, voice: 'organ', vol: 0.09 })], [0.1, () => sound.hiss({ from: 900, to: 700, dur: 7, vol: 0.05 })], [3.1, () => sound.glide(500, 900, { dur: 0.3, vol: 0.07 })], [4.5, () => spray(place3(stage, -0.05, 0.3, 0.1), 34, 1.6)], [5.2, () => { spray(place3(stage, -0.55, 0.5, 1.5), 34, 1.6); sound.tune('81:.5 84:.5 88:2', { bpm: 260, voice: 'glass' }) }], [7.6, () => spray(place3(stage, -0.55, 0.5, 1.5), 30, 1.4)], [8.1, () => spray(place3(stage, -0.05, 0.3, 0.1), 24, 1.2)]],
      play(t) {
        const here = t < 4.6 ? 1 - ramp(t, 4.4, 4.6) : pop(part(t, 8.1, 8.6)), there = pop(part(t, 5.2, 5.6)) * (1 - ramp(t, 7.5, 7.7))
        sway(lady, t, 1); sway(twin, t + 1, 1)
        // She dances, forgets herself, and turns her back.
        lady.g.rotation.y = TAU * ramp(t, 0.4, 1.8) + (Math.PI - 0.5) * hold(t, 2.4, 3, 4.1, 4.4)
        lady.tail.rotation.z += 0.45 * Math.sin(t * 9) * hold(t, 2.8, 3.1, 4.2, 4.4); lady.tail.scale.setScalar(1 + 0.5 * hold(t, 2.8, 3.1, 4.2, 4.4))
        lady.head.rotation.y = 0.9 * hold(t, 3.3, 3.5, 4.1, 4.3)
        lady.g.position.x = -0.05 + 0.15 * Math.sin(t * 2) * hold(t, 0.2, 1, 2, 2.4)
        lady.g.scale.setScalar(Math.max(0.01, here * lady.size)); lady.g.visible = here > 0.02
        twin.g.scale.setScalar(Math.max(0.01, there * twin.size)); twin.g.visible = t > 5.2 && there > 0.02
        twin.g.rotation.y = TAU * ramp(t, 5.3, 6.6)
      },
      idle(t) { sway(lady, t * 0.7, 0.8); lady.g.rotation.y = 0.4 * Math.sin(t * 0.7) },
      focus: 0.21, look: [-0.1, 0.65, 0.7], walk: [[0, 40, 32]], photo: 3.6,
    })

    // ---------- Undredal ----------
    const farm = kit.live(root, -3.1, G, 8.75); farm.rotation.y = -0.1
    const chapel = kit.group(root, -3.3, G - 0.02, 7.85); chapel.rotation.y = 0.35
    kit.house(chapel, '#fbf8ef', 0, 0, { w: 0.62, d: 0.9, h: 0.46, pitch: 0.75, roof: '#4c5257', chimney: false }); kit.box(chapel, '#fbf8ef', 0.2, 0.32, 0.2, 0, 0.82, 0.12); kit.cone(chapel, '#4c5257', 0.18, 0.34, 0, 1.14, 0.12, 4).rotation.y = Math.PI / 4
    kit.house(root, '#b8433a', -4.45, 8.1, { w: 0.6, d: 0.75, h: 0.5, y: G - 0.02, turn: 0.5 })
    const keeper = kit.person(farm, 0.9, 0, 0.35, { coat: '#3f6fa3', trousers: '#4b4038', hair: '#c9a25a', size: 1.5, turn: EAST })
    const pail = kit.live(keeper.armR, 0.03, -0.17, 0); kit.disk(pail, '#d9dde0', 0.045, 0.09, 0, -0.12, 0, 0.055, 12); kit.rod(pail, '#8b9298', [0, 0.02, 0], [0, -0.05, 0], 0.008)
    const cap = kit.live(farm); kit.ball(cap, '#c8372d', 0.14, 0, 0, 0, 0.1); kit.ball(cap, '#fff6e0', 0.035, 0, 0.11, 0)
    const herd = [0, 1, 2, 3, 4].map((i) => goat(kit, farm, 0, 0, 0, { coat: ['#fbf7ee', '#c99a6a', '#f3ead8', '#8d6f57', '#fbf7ee'][i], size: 1.15 + 0.12 * dice(i) }))
    const stops = [1.6, 3.2, 4.8] // when she turns round
    const walkTo = (t: number) => part(t, 0.4, 1.5) + part(t, 2.2, 3.1) + part(t, 3.8, 4.7) // steps taken
    secret('goats', farm, {
      seconds: 9,
      cues: [...[0.5, 0.9, 1.3, 2.3, 2.7, 3.9, 4.3].map((s): [number, () => void] => [s, () => sound.note(52, { voice: 'wood', dur: 0.1, vol: 0.12 })]), ...stops.map((s): [number, () => void] => [s, () => sound.glide(300, 760, { dur: 0.12, type: 'triangle', vol: 0.08 })]), [5.6, () => sound.glide(420, 380, { dur: 0.5, type: 'sawtooth', vol: 0.06 })], [6.2, () => { sound.glide(520, 470, { dur: 0.5, type: 'sawtooth', vol: 0.05 }); sound.tune('60:.5 60:.5 64', { bpm: 260, voice: 'wood', delay: 0.2 }) }]],
      play(t) {
        const back = ramp(t, 7.6, 8.8), k = walkTo(t) * (1 - back), turned = stops.reduce((s, a) => s + hold(t, a - 0.1, a, a + 0.45, a + 0.6), 0), looks = t > 4.7 && t < 7.6 ? hold(t, 4.7, 4.8, 7.2, 7.6) : Math.min(1, turned)
        const px = 0.55 + k * 0.42
        keeper.g.position.set(px, 0, 0.35)
        keeper.g.rotation.y = EAST - Math.PI * 0.86 * looks
        const moving = (t > 0.4 && t < 1.5) || (t > 2.2 && t < 3.1) || (t > 3.8 && t < 4.7)
        keeper.walk(moving ? t * 12 : 0, moving ? 0.5 : 0)
        const swap = ramp(t, 5.4, 6) * (1 - back)
        herd.forEach((b, i) => {
          // Closer at every step, and perfectly innocent whenever she looks.
          const near = walkTo(t) / 3, gap = lerp(0.95 + i * 0.4, [0.62, 0.95, 1.1, 1.5, 1.65][i], near * (1 - back)), sneak = moving && t < 4.8
          b.g.position.set(px - gap, sneak ? 0.04 * Math.abs(Math.sin(t * 12 + i)) : 0, 0.35 + lerp((i % 2 ? 0.16 : -0.12), [0.05, 0.5, -0.5, 0.2, -0.3][i], near * (1 - back)))
          b.g.rotation.y = 0; b.walk(t * 13 + i, sneak ? 0.6 : 0)
          b.head.rotation.z = sneak ? -0.45 : looks > 0.5 && t < 5 ? 0.35 : 0
          b.head.rotation.y = looks > 0.5 && t < 5 ? [1.1, -0.9, 0.9, -1.1, 1][i] : 0
        })
        // The hat changes owner.
        const kh = v3(px, 0.8, 0.33), gh = v3(px - 0.62 + 0.24, 0.72 - 0.06, 0.4)
        cap.position.lerpVectors(kh, gh, swap); cap.position.y += 0.35 * hop(t, 5.4, 6)
        cap.scale.setScalar(1 - 0.25 * swap)
        keeper.armL.rotation.x = -2.7 * hold(t, 6, 6.3, 7.2, 7.5); keeper.armR.rotation.x = -0.5 * hold(t, 6, 6.3, 7.2, 7.5)
        keeper.head.rotation.z = 0.25 * hold(t, 6.2, 6.4, 7.2, 7.5)
      },
      idle(t) { herd.forEach((b, i) => (b.head.rotation.z = -0.9 * Math.max(0, Math.sin(t * 0.8 + i * 1.7)))) },
      focus: 0.2, look: [0, 1, -0.1], photo: 6.6,
    })

    // ---------- Fjærland, the book town ----------
    const shop = kit.live(root, -11.1, G, -11.2); shop.rotation.y = 0.4
    kit.house(root, '#9a4034', -12.05, -12, { w: 0.9, d: 0.8, h: 0.6, y: G - 0.02, turn: 0.3, roof: '#6d7b5c' })
    const oak = '#a97b4e', tints = ['#c8372d', '#2f6f9f', '#e2b04a', '#4d8f5a', '#7a4f94', '#e07b3c', '#2b3a5c', '#d96b84', '#3f9a94']
    kit.box(shop, '#8a6038', 1.7, 1.02, 0.05, 0, 0, -0.17)
    for (const x of [-0.85, 0, 0.85]) kit.box(shop, oak, 0.05, 1.06, 0.34, x, 0, -0.02)
    for (const y of [0.05, 0.4, 0.75]) kit.box(shop, oak, 1.7, 0.035, 0.32, 0, y, -0.02)
    const lid = kit.box(shop, '#6d7b5c', 1.95, 0.06, 0.62, 0, 1.08, 0.02); lid.rotation.x = 0.16
    for (let r = 0; r < 3; r++) for (let i = 0; i < 17; i++) { if (r === 1 && i > 3 && i < 13) continue; const h = 0.2 + 0.09 * dice(i, r); kit.box(shop, tints[Math.floor(dice(r + 2, i) * 9)], 0.075, h, 0.2, -0.76 + i * 0.095, 0.085 + r * 0.35, 0.02).rotation.z = dice(i + 9, r) > 0.85 ? 0.12 : 0 }
    kit.sign(shop, 'BØKER', 0.2, 0, 1.17, 0.36, { bg: '#fff3d4' }).rotation.x = -0.1
    kit.rod(shop, oak, [1.2, 0, 0.1], [1.2, 0.4, 0.1], 0.03); kit.box(shop, '#c8372d', 0.24, 0.24, 0.2, 1.2, 0.4, 0.1); kit.box(shop, '#2b2430', 0.12, 0.02, 0.06, 1.2, 0.635, 0.1)
    const reader = kit.person(shop, -1.1, 0, 0.75, { coat: '#e2b04a', trousers: '#39546b', hair: '#5a3a2c', size: 1.5, turn: 0.4 })
    kit.ring(reader.head, '#2b2430', 0.028, 0.006, -0.034, 0.072, 0.088); kit.ring(reader.head, '#2b2430', 0.028, 0.006, 0.034, 0.072, 0.088)
    const coin = kit.live(shop); kit.disk(coin, '#e9b93c', 0.06, 0.02, 0, 0, 0, 0.06, 14).rotation.x = Math.PI / 2
    const books = tints.map((c, i) => {
      const b = kit.live(shop), wings = [-1, 1].map((s) => { const w = kit.live(b); kit.box(w, c, 0.035, 0.26, 0.2, s * 0.02, 0, 0); kit.box(w, '#fff8e6', 0.02, 0.23, 0.17, s * 0.006, 0.015, 0); return w })
      return { b, wings, home: v3(-0.38 + i * 0.095, 0.435, 0.02) }
    })
    const shelved = kit.live(shop); tints.forEach((c, i) => kit.box(shelved, c, 0.075, 0.26, 0.2, -0.38 + i * 0.095, 0.435, 0.02))
    secret('books', shop, {
      seconds: 10.5,
      cues: [...books.map((_, i): [number, () => void] => [0.9 + i * 0.32 * (1 - i * 0.03), () => sound.note(60 + i * 2, { voice: 'wood', dur: 0.15 })]), [4.6, () => sound.tune('91:.5 96:1.5', { bpm: 320, voice: 'glass' })], [6.7, () => sound.glide(300, 90, { dur: 0.6, type: 'triangle', vol: 0.08 })], ...[7.1, 7.5, 7.9, 8.3, 8.7].map((s): [number, () => void] => [s, () => sound.hiss({ from: 1800, to: 900, dur: 0.18, vol: 0.07 })]), [9.8, () => sound.tune('72:.5 67:.5 60', { bpm: 320, voice: 'wood' })]],
      play(t) {
        // One book. Well, nine.
        shelved.visible = t <= 0
        const go = ramp(t, 0.1, 0.8), pay = ramp(t, 3.9, 4.5), home = ramp(t, 9.2, 10.3), away = ramp(t, 5.2, 6.6)
        reader.g.position.set(lerp(lerp(lerp(-1.1, -0.35, go), 1.05, pay), 0.2, away) * (1 - home) - 1.1 * home, 0, lerp(0.75, lerp(0.6, 1.15, away), go) * (1 - home) + 0.75 * home)
        reader.g.rotation.y = 0.4 * (1 - go) + (Math.PI * 0.75) * hold(t, 0.1, 0.8, 3.8, 4) + 2.4 * hold(t, 4, 4.3, 5, 5.3) + 0.2 * hold(t, 5.2, 5.6, 9.2, 9.6)
        reader.walk(t * 12, 0.5 * (hold(t, 0.1, 0.3, 0.7, 0.9) + hold(t, 3.9, 4, 4.4, 4.5) + hold(t, 5.2, 5.3, 6.4, 6.6) + hold(t, 9.2, 9.3, 10.2, 10.3)))
        const lift = hold(t, 0.8, 1, 6.7, 6.9); reader.armL.rotation.x += -1.4 * lift; reader.armR.rotation.x += -1.4 * lift
        reader.armL.rotation.z = -2.4 * hold(t, 6.9, 7.1, 8.8, 9.1); reader.armR.rotation.z = 2.4 * hold(t, 6.9, 7.1, 8.8, 9.1)
        const face = reader.g.rotation.y, px = reader.g.position.x + Math.sin(face) * 0.31, pz = reader.g.position.z + Math.cos(face) * 0.31
        books.forEach(({ b, wings, home: h }, i) => {
          const start = 0.6 + i * 0.32 * (1 - i * 0.03), take = ramp(t, start, start + 0.35), fly = part(t, 6.7 + (8 - i) * 0.13, 8.6 + (8 - i) * 0.13)
          const wob = Math.sin(t * 5) * 0.012 * i * i * 0.35 * hold(t, 4, 5, 6.5, 6.9)
          const stack = v3(px + wob, 0.36 + i * 0.085, pz)
          b.position.lerpVectors(h, stack, take); b.position.y += 0.3 * 4 * take * (1 - take)
          b.rotation.set(0, take * (0.4 * dice(i) - 0.2), take * EAST)
          let open = 0
          if (fly > 0) {
            // The pile decides that it would rather be a flock.
            const a = fly * TAU * 1.1 + 0.6, ring = v3(Math.sin(a) * 1.25, 1.35 + 0.5 * Math.sin(fly * Math.PI) + 0.12 * Math.sin(i * 2), 0.75 + Math.cos(a) * 0.6), e = hold(fly, 0, 0.2, 0.75, 1)
            b.position.lerpVectors(fly < 0.5 ? stack : h, ring, e)
            open = hold(fly, 0, 0.12, 0.85, 1); b.rotation.set(-EAST * open * 0.9, 0, EAST * (1 - ramp(fly, 0, 0.12)))
          }
          b.scale.setScalar(1 + 0.35 * open)
          wings.forEach((w, s) => (w.rotation.y = (s ? 1 : -1) * open * (0.9 + 0.55 * Math.sin(t * 16 + i))))
          b.visible = t > 0
        })
        coin.visible = t > 4.1 && t < 4.75; coin.position.set(lerp(1.05, 1.2, part(t, 4.1, 4.6)), 0.68 + 0.4 * hop(t, 4.1, 4.75), 0.15); coin.rotation.y = t * 14
        reader.head.rotation.x = -0.4 * hold(t, 6.9, 7.2, 8.8, 9.2)
      },
      focus: 0.23, look: [0, 1.25, 0.3], photo: 7.9,
    })

    // ---------- the dairy in Vik ----------
    const dairy = kit.live(root, -12.15, G, 0.75); dairy.rotation.y = 0.2
    kit.house(root, '#e9e3d2', -13.6, -0.4, { w: 1, d: 1.2, h: 0.7, y: G - 0.02, turn: 0.3, roof: '#a3513f', chimney: true })
    kit.box(dairy, '#b98a5a', 1.15, 0.05, 0.6, 0, 0.3, 0); for (const x of [-0.5, 0.5]) for (const z of [-0.22, 0.22]) kit.box(dairy, '#96693f', 0.06, 0.3, 0.06, x, 0, z)
    const wheel = kit.live(dairy, 0, 0.35, 0); kit.disk(wheel, '#8a5a2c', 0.27, 0.34, 0, 0, 0, 0.27, 24); kit.disk(wheel, '#a26c36', 0.24, 0.02, 0, 0.335, 0)
    const eyes = kit.live(wheel, 0, 0.2, 0.27); for (const s of [-1, 1]) { kit.ball(eyes, '#ffffff', 0.055, s * 0.085, 0, 0); kit.ball(eyes, '#1f1a22', 0.026, s * 0.08, 0, 0.045) }
    const strand = (g: T.Object3D, a: number, y: number, l: number, c: string) => { const o = kit.group(g, Math.cos(a) * 0.25, y, Math.sin(a) * 0.25); o.rotation.y = -a; kit.cone(o, c, 0.022, l, 0, 0, 0, 4).rotation.z = -2.7 }
    const fur = kit.live(wheel), comb = kit.live(wheel), hairs = ['#cfc6b4', '#e6dfd0', '#b9ae9a']
    for (let i = 0; i < 230; i++) { const a = i * 2.4; if (Math.sin(a) > 0.75 && i % 3) continue; strand(fur, a, 0.04 + (i % 11) * 0.031, 0.17 + 0.12 * dice(i), hairs[i % 3]) }
    for (let i = 0; i < 120; i++) { const r = 0.24 * Math.sqrt(dice(i, 2)), a = i * 2.4; kit.cone(fur, hairs[i % 3], 0.022, 0.16 + 0.1 * dice(i, 5), Math.cos(a) * r, 0.32, Math.sin(a) * r, 5).rotation.set(Math.sin(a) * 1.15, 0, -Math.cos(a) * 1.15) }
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const o = kit.ball(comb, hairs[i % 3], 0.15, s * 0.14, 0.36 - i * 0.004, -0.2 + i * 0.075, 0.045, 0.05); o.rotation.z = -s * 0.35 }
    const maker = kit.person(dairy, 0.75, 0, -0.1, { coat: '#ffffff', trousers: '#dfe6ea', hair: '#5a3a2c', size: 1.6, turn: -EAST })
    kit.ball(maker.head, '#ffffff', 0.1, 0, 0.11, -0.01, 0.06)
    const brush = kit.live(maker.armR, 0.028, -0.15, 0); kit.box(brush, '#a5794d', 0.05, 0.03, 0.16, 0, 0, 0.05); kit.box(brush, '#f2e6c8', 0.045, 0.04, 0.13, 0, -0.035, 0.06)
    secret('cheese', dairy, {
      seconds: 9,
      cues: [[0.4, () => sound.glide(180, 520, { dur: 0.7, type: 'triangle', vol: 0.08 })], ...[1.6, 1.9, 2.2, 2.5, 5, 5.3, 5.6, 5.9].map((s): [number, () => void] => [s, () => sound.hiss({ from: 2600, to: 1600, dur: 0.2, vol: 0.09 })]), [3.2, () => { sound.glide(140, 700, { dur: 0.5, type: 'triangle', vol: 0.1 }) }], [3.9, () => sound.tune('76:.5 76', { bpm: 300, voice: 'wood' })], [6.3, () => { sound.tune('72:.5 76:.5 79', { bpm: 280, voice: 'glass' }) }], [7.2, () => { sound.glide(120, 90, { dur: 0.8, type: 'sawtooth', vol: 0.06 }); sparks.burst(place3(dairy, 0, 0.6, 0), { n: 50, colors: hairs, up: 1.4, speed: 1.6, gravity: 1.4, life: 1.6 }) }]],
      play(t) {
        const one = pop(part(t, 0.4, 1)) * (1 - 0.75 * ramp(t, 1.5, 2.8)), two = 1.9 * pop(part(t, 3.2, 3.7)), long = t < 3.2 ? 0.45 + 0.75 * one * (t > 0.4 ? 1 : 0) : Math.max(0.5, two)
        const tidy = ramp(t, 5, 6.2), shake = hold(t, 6.9, 7, 7.7, 7.9)
        fur.scale.set(1 + 0.32 * (long - 0.45) * (1 - tidy), Math.max(0.3, 0.8 + 0.35 * (long - 0.45) * (1 - tidy)), 1 + 0.32 * (long - 0.45) * (1 - tidy))
        comb.visible = tidy > 0.5 && t < 7.4; fur.visible = !comb.visible
        eyes.scale.setScalar(Math.max(0.01, pop(part(t, 3.8, 4.1)) * (1 - ramp(t, 8.2, 8.5)))); eyes.visible = t > 3.8 && t < 8.6; eyes.position.z = 0.27 + 0.1 * hold(t, 3.8, 4, 5.2, 6)
        wheel.rotation.y = 0.45 * Math.sin(t * 34) * shake; wheel.position.y = 0.35 + 0.1 * hop(t, 3.2, 3.6)
        const rub = hold(t, 1.4, 1.6, 2.7, 2.9) + hold(t, 4.9, 5.1, 6.1, 6.3), shock = hold(t, 3.2, 3.4, 4.5, 4.8) + hold(t, 7, 7.1, 8, 8.3)
        maker.armR.rotation.x = -1.25 - 0.5 * rub + 0.45 * rub * Math.sin(t * 20); maker.armL.rotation.x = -0.9 * rub - 2.4 * shock
        maker.g.position.x = 0.75 - 0.16 * rub + 0.12 * shock; maker.g.position.y = 0.15 * hop(t, 3.2, 3.5); maker.g.rotation.z = -0.15 * shock
      },
      idle(t) { const k = 0.5 + 0.5 * Math.sin(t * 0.9); fur.scale.set(1 + 0.1 * k, 0.8 + 0.12 * k, 1 + 0.1 * k) },
      focus: 0.2, look: [0.15, 0.95, 0], photo: 4.4,
    })

    // ---------- Borgund ----------
    const line = { value: -1 } // everything above it is freshly tarred
    const weather = (tar: string, bleached: string) => {
      const m = new T.MeshStandardMaterial({ color: tar, roughness: 0.62 })
      m.onBeforeCompile = (s) => {
        s.uniforms.line = line; s.uniforms.old = { value: new T.Color(bleached) }
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWood;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWood=position;')
        s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWood;uniform float line;uniform vec3 old;').replace('#include <color_fragment>', '#include <color_fragment>\nfloat edge=line+.09*sin(vWood.x*9.+vWood.z*7.)+.05*sin(vWood.x*23.-vWood.z*17.);diffuseColor.rgb=mix(old,diffuseColor.rgb,smoothstep(-.02,.02,vWood.y-edge));')
      }
      return m
    }
    // The front looks west, as in most old churches, and the work goes on along the south wall.
    const church = kit.live(root, 13, G + 0.08, -1.1), job = kit.live(church); church.rotation.y = -EAST; job.rotation.y = EAST; church.scale.setScalar(1.05)
    kit.area(root, '#a9cf7c', [[10.9, -2], [12.8, -2.7], [15, -2.2], [15.3, -0.6], [13.6, 0.4], [11.2, 0]], { y: G - 0.04, h: 0.12 })
    borgund(kit, church, { wall: weather('#4a3024', '#b9b3a6'), roof: weather('#2a1d1a', '#a29c92'), ridge: weather('#7a4f30', '#cfc8b8') })
    const crew2 = [-1, 1].map((s) => {
      const g = kit.live(job), p = kit.person(g, 0, 0, 0, { coat: s < 0 ? '#e2b04a' : '#3f7fa8', trousers: '#4a4038', size: 1.25, turn: Math.PI })
      kit.disk(p.head, '#f2f2ee', 0.095, 0.06, 0, 0.1, 0, 0.05, 12); kit.rod(p.armR, '#a5794d', [0.028, -0.14, 0], [0.028, -0.3, 0], 0.014); kit.box(p.armR, '#17110f', 0.09, 0.07, 0.04, 0.028, -0.36, 0)
      const rope = kit.live(job); kit.rod(rope, '#e8dcc0', [0, 0, 0], [0, 1, 0], 0.014)
      return { g, p, rope, s }
    })
    const guest = kit.person(job, 0.15, -0.05, 1.75, { coat: '#fbfbf6', trousers: '#fbfbf6', hair: '#c9a25a', size: 1.45, turn: 2.9 }), dipped = kit.person(job, 0.15, -0.05, 1.75, { coat: '#1a1412', trousers: '#1a1412', hair: '#1a1412', skin: '#2a1f1a', size: 1.45, turn: 0.3 })
    for (const s of [-1, 1]) kit.ball(dipped.head, '#ffffff', 0.024, s * 0.032, 0.07, 0.072)
    const glob = kit.live(job); kit.ball(glob, '#17110f', 0.13, 0, 0, 0, 0.19); kit.cone(glob, '#17110f', 0.09, 0.2, 0, 0.12, 0, 8)
    act('borgund', church, {
      seconds: 10,
      cues: [[0.2, () => sound.hiss({ from: 500, to: 900, dur: 1.4, vol: 0.12 })], ...[2.4, 2.9, 3.4, 3.9, 4.4, 4.9, 5.4, 5.9].map((s, i): [number, () => void] => [s, () => sound.tune(i % 2 ? '50:.5' : '53:.5', { voice: 'wood', bpm: 200, vol: 0.13 })]), [6.7, () => sound.glide(900, 200, { dur: 0.6, vol: 0.08 })], [7.3, () => { sound.note(38, { voice: 'wood', vol: 0.25 }); sparks.burst(place3(job, 0.15, 0.6, 1.75), { n: 30, colors: ['#17110f', '#3a2a22'], up: 1.1, speed: 1.2 }) }], [8, () => sound.tune('60:.5 57', { bpm: 200, voice: 'brass', vol: 0.06 })]],
      play(t) {
        // Eight hundred summers bleach it; two people and a bucket turn it black again.
        line.value = t <= 0 ? -1 : t < 1.8 ? lerp(-1, 4, ramp(t, 0.1, 1.5)) : lerp(3.9, -0.4, part(t, 2.1, 6.6))
        const y = Math.min(2.2, Math.max(0.25, line.value - 0.35))
        crew2.forEach(({ g, p, rope, s }, i) => {
          g.visible = rope.visible = t > 1.6 && t < 7
          const wide = y > 1.6 ? lerp(0.62, 0.3, (y - 1.6) / 0.6) : y > 0.9 ? 0.85 : 1.1, sx = s * 0.36
          g.position.set(sx + 0.06 * Math.sin(t * 2 + i), y, wide + 0.12); p.armR.rotation.x = -1.7 + 0.5 * Math.sin(t * 12 + i * 2); p.armL.rotation.x = -2.6
          p.legL.rotation.x = -0.6; p.legR.rotation.x = -0.6
          rope.position.set(sx, y + 0.5, wide + 0.08); rope.scale.y = Math.max(0.1, 2.5 - y); rope.rotation.x = -Math.atan2(wide, Math.max(0.4, 2.5 - y)) * 0.9
        })
        guest.g.visible = t > 4 && t < 7.3; dipped.g.visible = t >= 7.3 && t < 9.7
        guest.g.position.set(lerp(1.7, 0.15, ramp(t, 4, 5.4)), -0.05, 1.75); guest.walk(t * 12, 0.5 * hold(t, 4, 4.1, 5.3, 5.4)); guest.g.rotation.y = lerp(-EAST, 0.62 - Math.PI, ramp(t, 5.3, 5.6)); guest.head.rotation.x = -0.5 * ramp(t, 5.7, 6)
        glob.visible = t > 6.5 && t < 7.3; glob.position.set(0.15, 2.7 - 2.1 * part(t, 6.6, 7.3) ** 2, 0.9 + 0.85 * part(t, 6.6, 7.1)); glob.scale.setScalar(1.2)
        dipped.g.rotation.y = 0.62; dipped.armL.rotation.z = -0.9 * hold(t, 7.6, 7.9, 9.3, 9.6); dipped.armR.rotation.z = 0.9 * hold(t, 7.6, 7.9, 9.3, 9.6); dipped.head.rotation.y = 0.5 * Math.sin(t * 5) * hold(t, 8, 8.2, 9.2, 9.4)
      },
      focus: 0.27, look: [0.5, 2.1, 0],
    })

    // Tor, his knife, and three women with a thread.
    const sill = kit.live(root, 10.3, G + 0.02, -0.95); sill.rotation.y = 0.2
    kit.box(sill, '#3a2820', 0.95, 0.8, 0.09, 0, 0, 0); for (const x of [-0.48, 0.48]) kit.disk(sill, '#6e462c', 0.07, 0.95, x, 0, 0, 0.06, 10); kit.box(sill, '#54392b', 1.15, 0.06, 0.24, 0, 0.86, 0)
    const rune = kit.glow('#ffc766', '#c9a06a')
    const cuts2: [number, number, number, number][][] = [[[0, 0, 0, 0.24], [0, 0.24, -0.06, 0.16], [0, 0.24, 0.06, 0.16]], [[0, 0, 0, 0.24], [0, 0.24, 0.08, 0.15], [0, 0.04, 0.08, 0.13]], [[0, 0, 0, 0.24], [0, 0.23, 0.08, 0.17], [0.08, 0.17, 0, 0.12], [0, 0.12, 0.08, 0]], [[0, 0, 0, 0.24], [-0.06, 0.15, 0.06, 0.09]], [[0, 0, 0, 0.24], [0, 0.18, 0.07, 0.24], [0, 0.1, 0.07, 0.16]]]
    const letters = cuts2.map((l, i) => { const g = kit.live(sill, -0.33 + i * 0.16, 0.36, 0.052); for (const [a, b, c, d] of l) kit.rod(g, rune, [a, b, 0], [c, d, 0], 0.014); return g })
    kit.rod(sill, '#4b4038', [0.72, 0, 0.2], [0.72, 0.62, 0.2], 0.022); kit.box(sill, kit.glow('#ffb347', '#e8c98a'), 0.12, 0.16, 0.12, 0.72, 0.6, 0.2); kit.halo(sill, '#ffb85c', 1.7, 0.72, 0.68, 0.2, { strength: 0.6 })
    const tor = kit.person(sill, -0.05, 0, 0.42, { coat: '#5d7a4a', trousers: '#5a4632', hair: '#a8632e', size: 1.6, turn: Math.PI })
    const hood = kit.live(sill); kit.cone(hood, '#8a3a2e', 0.16, 0.24, 0, 0, 0, 10); kit.ring(hood, '#8a3a2e', 0.145, 0.03, 0, 0.02, 0).rotation.x = EAST
    const mist = new T.MeshStandardMaterial({ color: '#cfe4ff', transparent: true, opacity: 0.72, emissive: '#8fb8ff', emissiveIntensity: 0.75, depthWrite: false })
    const norns = [-1, 0, 1].map((s) => { const g = kit.live(sill, s * 0.62, 1.05, -0.3); kit.lathe(g, mist, [[0, 0], [0.16, 0.02], [0.22, 0.12], [0.1, 0.5], [0, 0.56]]); kit.ball(g, mist, 0.11, 0, 0.63, 0); kit.ball(g, mist, 0.14, 0, 0.62, -0.04, 0.15); const a = kit.live(g, 0, 0.42, 0.06); kit.rod(a, mist, [0, 0, 0], [-s * 0.12, -0.05, 0.26], 0.035); return { g, a } })
    const thread = kit.live(sill); kit.tube(thread, kit.lit('#ffe9a8'), [[-0.55, 1.5, 0.05], [-0.2, 1.38, 0.1], [0.2, 1.42, 0.1], [0.55, 1.5, 0.05]], 0.014); const hook = kit.live(sill); kit.rod(hook, kit.lit('#ffe9a8'), [0, 0, 0], [0, 1, 0], 0.01)
    secret('runes', sill, {
      seconds: 10, when: 'night', otherwise: 'Scratches in old wood, and a lantern nobody has lit yet. The man with the knife arrived in the evening.',
      cues: [...[1, 1.5, 2, 2.5, 3].map((s): [number, () => void] => [s, () => { sound.note(83, { voice: 'wood', dur: 0.12, vol: 0.12 }); sparks.burst(place3(sill, -0.33 + (s - 1) * 0.32, 0.5, 0.1), { n: 7, colors: ['#e0b67a', '#a5794d'], up: 0.6, speed: 0.4, size: 0.035 }) }]), [3.7, () => sound.tune('57:2 64:2 69:4', { bpm: 130, voice: 'organ', vol: 0.08 })], [5.4, () => sound.glide(400, 1200, { dur: 0.7, vol: 0.06 })], [6.9, () => sound.tune('88:.5 91:.5 88:.5 95', { bpm: 330, voice: 'glass', vol: 0.06 })], [8.3, () => sound.note(45, { voice: 'wood', vol: 0.2 })]],
      play(t) {
        letters.forEach((l, i) => { const k = t <= 0 ? 1 : pop(part(t, 0.95 + i * 0.5, 1.2 + i * 0.5)); l.scale.setScalar(Math.max(0.01, k)) })
        tor.g.visible = hood.visible = t > 0
        const x = lerp(-0.42, 0.3, part(t, 1, 3.2)), z = 0.45 + 0.95 * (1 - ramp(t, 0, 0.8) + ramp(t, 8.9, 9.8)) // he comes and goes on the open grass in front
        tor.g.position.set(x, 0, z); tor.g.rotation.y = Math.PI + 0.3 * ramp(t, 0.6, 0.9) + (Math.PI + 0.2) * ramp(t, 6.1, 6.4) - 0.5 * ramp(t, 8.6, 8.9)
        tor.walk(t * 12, 0.5 * (hold(t, 0, 0.1, 0.7, 0.8) + hold(t, 8.9, 9, 9.7, 9.8)))
        tor.armR.rotation.x = -1.5 + 0.25 * Math.sin(t * 25) * hold(t, 0.9, 1, 3.2, 3.4) + 1.2 * ramp(t, 3.4, 3.6)
        // They have been at it all day. Now they take his hat.
        const come = hold(t, 3.6, 4.4, 8, 8.8)
        norns.forEach(({ g, a }, i) => { g.visible = come > 0.01; g.scale.setScalar(Math.max(0.01, 1.35 * come)); g.position.y = 0.75 + 0.35 * come + 0.05 * Math.sin(t * 2 + i); a.rotation.x = -0.4 * Math.sin(t * 5 + i) })
        thread.visible = come > 0.6; thread.position.y = 0.12 + 0.03 * Math.sin(t * 6)
        const up = hold(t, 5.4, 6.3, 7.9, 8.3), hy = 0.84 + up * 0.62
        hood.position.set(x, hy, z - 0.01 - 0.1 * up); hood.rotation.z = 0.25 * Math.sin(t * 6) * up
        hook.visible = t > 5 && t < 8; hook.position.set(x, hy + 0.2, 0.4 - 0.1 * up); hook.scale.y = Math.max(0.05, 1.52 - hy)
        tor.head.rotation.x = -0.6 * hold(t, 6.3, 6.6, 7.8, 8.1); tor.armL.rotation.x = -2.7 * hold(t, 6.6, 6.8, 7.8, 8.1)
        tor.armL.rotation.z = -0.4 * Math.sin(t * 12) * hold(t, 6.6, 6.8, 7.8, 8.1)
      },
      focus: 0.22, look: [0.1, 1.6, 0.1], photo: 7,
    })

    // ---------- Urnes ----------
    const old = kit.live(root, 5.7, G + 0.28, -8.3); old.rotation.y = -0.1
    kit.disk(root, '#86b861', 1.98, 0.35 + G, 5.92, -0.05, -8.3, 1.8, 32)
    urnes(kit, old)
    const pale = '#e3b57c', dark = '#5a3a26'
    // The north wall: a narrow door, and beside it the planks that everybody comes for.
    kit.box(old, dark, 1, 0.86, 0.04, -0.15, 0.08, -0.46); kit.box(old, '#a87446', 0.92, 0.79, 0.045, -0.15, 0.11, -0.465); kit.box(old, dark, 0.22, 0.52, 0.05, -0.48, 0.05, -0.47); kit.box(old, '#1c1210', 0.15, 0.47, 0.055, -0.48, 0.05, -0.472)
    const beast = kit.live(old), body = kit.live(beast), legs = [[-0.17, -1], [-0.13, 1], [0.15, -1], [0.19, 1]].map(([x, s]) => { const l = kit.live(body, x, 0.26, s * 0.04); kit.tube(l, pale, [[0, 0, 0], [0.04, -0.1, 0], [-0.02, -0.18, 0], [0.03, -0.26, 0]], 0.022); return l })
    kit.tube(body, pale, [[-0.24, 0.24, 0], [-0.16, 0.32, 0], [0, 0.26, 0], [0.16, 0.32, 0], [0.24, 0.44, 0]], 0.048)
    kit.tube(body, pale, [[-0.24, 0.26, 0], [-0.34, 0.34, 0], [-0.3, 0.48, 0], [-0.18, 0.46, 0]], 0.022)
    const muzzle = kit.live(body, 0.25, 0.46, 0); kit.ball(muzzle, pale, 0.075, 0.02, 0, 0, 0.055, 0.045); kit.cone(muzzle, pale, 0.05, 0.1, 0.05, 0, 0, 7).rotation.z = -1.7; kit.tube(muzzle, pale, [[-0.02, 0.03, 0], [-0.1, 0.1, 0], [-0.17, 0.06, 0]], 0.02); for (const s of [-1, 1]) kit.ball(muzzle, '#3a2418', 0.018, 0.03, 0.015, s * 0.045)
    const links = Array.from({ length: 46 }, (_, i) => { const l = kit.live(old); kit.ball(l, '#a8502c', i ? 0.05 - i * 0.00055 : 0.07, 0, 0, 0, i ? undefined : 0.05); if (!i) for (const s of [-1, 1]) kit.ball(l, '#3a2418', 0.016, 0.03, 0.03, s * 0.035); return l })
    // Their pose on the wall: one knot, carved flat.
    const CARVED = 0.02, carved = (i: number) => { const a = i * 0.42; return v3(CARVED - 0.28 * Math.sin(a * 1.9 + 0.4), 0.5 + 0.31 * Math.cos(a * 1.3), -0.5) }
    const still = kit.live(old); kit.tube(still, '#a8502c', Array.from({ length: 16 }, (_, i) => carved(i).toArray()), 0.026); kit.ball(still, '#a8502c', 0.06, ...carved(0).toArray(), 0.045, 0.04)
    // Once round the church: from the north wall past the west end to the lawn in front, and home behind the chancel.
    const lap = new T.CatmullRomCurve3(([[CARVED, -1.05], [-0.75, -1.1], [-1.3, -0.65], [-1.4, 0], [-1.25, 0.75], [-0.6, 1.15], [0.2, 1.15], [1, 1.05], [1.5, 0.55], [1.55, -0.3], [1.2, -0.95], [0.6, -1.05]] as const).map(([x, z]) => v3(x, 0, z)), true), LAP = lap.getLength()
    const ARENA = Array.from({ length: 101 }, (_, i) => 0.3 + i * 0.004).reduce((a, k) => (lap.getPointAt(k).distanceTo(v3(0.2, 0, 1.15)) < lap.getPointAt(a).distanceTo(v3(0.2, 0, 1.15)) ? k : a), 0.3)
    const beside = kit.live(old)
    act('urnes', old, {
      seconds: 15.5,
      cues: [[3.6, () => { sound.glide(120, 240, { dur: 0.6, type: 'sawtooth', vol: 0.06 }); sparks.burst(place3(old, CARVED, 0.5, -0.6), { n: 26, colors: ['#e3b57c', '#a87446'], up: 1, speed: 0.9 }) }], ...[5.4, 5.8, 6.2, 6.6, 7, 7.4, 7.8, 8.2].map((s): [number, () => void] => [s, () => sound.tune('48:.5 51:.5', { bpm: 330, voice: 'wood' })]), [6, () => sound.hiss({ from: 3500, to: 2500, dur: 0.8, vol: 0.08 })], [9.9, () => { sound.glide(300, 120, { dur: 0.4, type: 'sawtooth', vol: 0.1 }); sound.note(40, { voice: 'wood', vol: 0.2 }) }], [11, () => sound.tune('57:.5 60:.5 64:.5 69:2', { bpm: 220, voice: 'organ', vol: 0.08 })], [15.1, () => sound.note(43, { voice: 'wood', vol: 0.25 })]],
      play(t) {
        const off = ramp(t, 3.7, 4.9) * (1 - ramp(t, 14.6, 15.3)), size = lerp(1.05, 1.65, off), go = ARENA * ramp(t, 5, 8.7) + (1 - ARENA) * ramp(t, 12.6, 14.8)
        const at = (k: number) => lap.getPointAt(((k % 1) + 1) % 1), here = at(go), d = lap.getTangentAt(go % 1), walk = Math.max(hold(t, 5, 5.3, 8.3, 8.7), hold(t, 12.6, 12.9, 14.4, 14.8)), face = off ? Math.atan2(-d.z, d.x) : Math.PI
        beast.position.lerpVectors(v3(CARVED, 0.17, -0.5), v3(here.x, 0.02, here.z), off); beast.scale.set(size, size, lerp(0.37, 1.65, off)); beast.rotation.y = face
        legs.forEach((l, i) => (l.rotation.z = walk * 0.6 * Math.sin(t * 10 + (i === 0 || i === 3 ? 0 : Math.PI))))
        body.position.y = walk * 0.03 * Math.abs(Math.sin(t * 10)); muzzle.rotation.z = -0.5 * hold(t, 9.5, 9.9, 11.9, 12.2) + 0.15 * Math.sin(t * 4) * walk
        const knot = hold(t, 8.5, 9.9, 11.8, 12.6), c = Math.cos(face), s = Math.sin(face)
        still.visible = t <= 0
        links.forEach((l, j) => {
          // It follows, winds itself round the beast, and bites.
          const i = j / 3, k = go - (0.6 + i * 0.09) / LAP, p = at(k), q = lap.getTangentAt(((k % 1) + 1) % 1), sway = 0.07 * Math.sin(t * 7 - i * 0.6) * (1 - knot), trail = v3(p.x - q.z * sway, 0.07, p.z + q.x * sway)
          const w = i * 0.62 - 0.5, u = i ? 0.39 - i * 0.053 : 0.49, y = i ? 0.49 + 0.21 * Math.cos(w) : 0.5, v = i ? 0.21 * Math.sin(w + 0.4) + 0.02 : 0.16, coil = v3(here.x + u * c + v * s, y, here.z - u * s + v * c)
          l.visible = t > 0; l.position.lerpVectors(carved(i), trail.lerp(coil, knot), off); l.rotation.y = off ? face : Math.PI; l.scale.setScalar(lerp(1, 1.3, off)); l.scale.z = lerp(0.5, 1.3, off)
        })
        beside.position.set(0, 0, lerp(0.9, -0.7, hold(t, 0.6, 3, 5.4, 8.4)))
      },
      // First round to the north wall, where the carving is. Then back with the two of them, for the bite.
      focus: 0.22, look: beside, walk: [[0, -14, 36, 0.9], [0.4, -14, 36, 0.9], [1.9, -90, 58, 0.8], [3.4, -162, 48, 0.58], [5.3, -162, 44, 0.58], [6.9, -90, 46, 0.66], [8.5, -20, 36, 0.72], [12.4, -20, 36, 0.72], [14, -14, 36, 0.85]], photo: 10.6,
    })

    // ---------- the Lærdal tunnel ----------
    const cave = kit.live(root, 4.9, 0.5, 5.6); cave.rotation.y = 0.5
    const rock = kit.cut(cave, '#7d8580', [[-2.85, -0.1], [-2.8, 0.6], [-1.9, 1.15], [-1.2, 1.35], [-0.7, 1.75], [0, 1.95], [0.8, 1.75], [1.3, 1.3], [2, 1.1], [2.8, 0.6], [2.85, -0.1], [1.95, -0.1], [1.95, 0.62], [1.15, 0.7], [0.85, 1.12], [0.35, 1.38], [-0.35, 1.38], [-0.85, 1.12], [-1.15, 0.7], [-1.95, 0.62], [-1.95, -0.1]], 0.95, 0, 0, -0.3)
    rock.name = 'mountain'
    kit.box(cave, '#2f3338', 4.4, 0.05, 0.85, 0, 0, -0.2); kit.box(cave, '#33363c', 4.2, 0.8, 0.05, 0, 0, -0.72)
    for (let i = 0; i < 9; i++) kit.box(cave, '#f2efe0', 0.22, 0.012, 0.03, -2 + i * 0.5, 0.045, -0.25)
    const blue = kit.lit('#2f7de8'); kit.cut(cave, blue, [[-1.12, 0.05], [1.12, 0.05], [1.05, 0.72], [0.8, 1.1], [0.35, 1.34], [-0.35, 1.34], [-0.8, 1.1], [-1.05, 0.72]], 0.02, 0, 0, -0.68)
    kit.box(cave, kit.lit('#7fc0ff'), 1.9, 0.16, 0.02, 0, 0.5, -0.66); kit.box(cave, kit.lit('#ffd75e'), 2.1, 0.13, 0.05, 0, 0.05, -0.65)
    for (const x of [-1.7, -1.4, 1.4, 1.7]) kit.box(cave, kit.lit('#ffdf9a'), 0.12, 0.03, 0.05, x, 0.55, -0.66)
    kit.halo(cave, '#4f9bff', 2.6, 0, 0.7, 0.1, { strength: 0.35 })
    const sun = kit.live(cave, 0, 0, -0.6); kit.disk(sun, kit.lit('#ffe27a'), 0.3, 0.03, 0, 0, 0, 0.3, 28).rotation.x = EAST; for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; kit.rod(sun, kit.lit('#ffe27a'), [Math.cos(a) * 0.36, Math.sin(a) * 0.36, 0], [Math.cos(a) * 0.48, Math.sin(a) * 0.48, 0], 0.022) }
    const auto = kit.live(cave), shell = kit.car(auto, '#e4553d', 0, 0, 0); shell.scale.setScalar(1.5)
    const lids = [-1, 1].map((s) => { kit.ball(shell, '#ffffff', 0.05, 0.2, 0.17, s * 0.06); kit.ball(shell, '#1f1a22', 0.024, 0.238, 0.17, s * 0.055); const l = kit.live(shell, 0.2, 0.17, s * 0.06); kit.ball(l, '#b83c2a', 0.057, 0, 0, 0, 0.057); return l })
    const zs = [0, 1, 2].map(() => { const z = kit.live(cave); kit.cut(z, '#fff6e0', [[0, 0], [0.16, 0], [0.16, 0.035], [0.06, 0.035], [0.16, 0.13], [0.16, 0.165], [0, 0.165], [0, 0.13], [0.1, 0.13], [0, 0.035]], 0.02); return z })
    const cock = kit.live(cave, 0.62, 0.05, -0.44); kit.ball(cock, '#fff6e6', 0.13, 0, 0.18, 0, 0.11, 0.09); kit.ball(cock, '#fff6e6', 0.065, 0.1, 0.34, 0); kit.rod(cock, '#fff6e6', [0.06, 0.2, 0], [0.1, 0.33, 0], 0.045); kit.cone(cock, '#f0a63a', 0.022, 0.07, 0.15, 0.34, 0, 6).rotation.z = -EAST; for (let i = 0; i < 3; i++) kit.ball(cock, '#d8322a', 0.025, 0.07 + i * 0.03, 0.41, 0); for (let i = 0; i < 3; i++) kit.tube(cock, ['#2f6b4a', '#b8433a', '#2b3a5c'][i], [[-0.1, 0.2, 0], [-0.2 - i * 0.02, 0.36 - i * 0.05, 0], [-0.3, 0.28 - i * 0.07, 0]], 0.022)
    act('tunnel', cave, {
      seconds: 9.5,
      cues: [[0.1, () => sound.glide(110, 80, { dur: 2.6, type: 'sawtooth', vol: 0.045 })], [1.4, () => sound.tune('55:2 52:2 50:3', { bpm: 150, voice: 'organ', vol: 0.05 })], [3.5, () => sound.tune('60:.5 64:.5 67:.5 72:.5 76:2', { bpm: 230, voice: 'glass' })], [4.4, () => { sound.glide(620, 900, { dur: 0.18, type: 'sawtooth', vol: 0.06 }); sound.glide(900, 980, { dur: 0.22, type: 'sawtooth', vol: 0.06, delay: 0.2 }); sound.glide(1100, 640, { dur: 0.6, type: 'sawtooth', vol: 0.06, delay: 0.42 }) }], [6.3, () => sound.glide(120, 320, { dur: 1.6, type: 'sawtooth', vol: 0.05 })], [6.4, () => sound.tune('79:.4 79:.6', { bpm: 260, voice: 'brass', vol: 0.05 })]],
      play(t) {
        const x = t <= 0 ? -1.45 : t < 3.7 ? lerp(-1.45, -0.25, part(t, 0.1, 3.7)) : lerp(-0.25, 2.42, part(t, 6.2, 8.2) ** 1.5), sleepy = ramp(t, 0.3, 2.6) * (1 - ramp(t, 3.9, 4.1))
        auto.visible = t < 8.2 || t > 8.8
        if (t > 8.2) { auto.position.set(lerp(-2.42, -1.45, ramp(t, 8.8, 9.5)), 0.05, -0.02); auto.rotation.set(0, 0, 0) } else {
          auto.position.set(x, 0.05 + 0.18 * hop(t, 4, 4.4) + 0.05 * Math.abs(Math.sin(t * 9)) * hold(t, 6.2, 6.4, 8, 8.2), -0.02 + 0.14 * sleepy * Math.sin(t * 2.6)); auto.rotation.set(0, -0.28 * sleepy * Math.cos(t * 2.6), -0.06 * sleepy + 0.12 * hold(t, 6.2, 6.4, 7, 7.4)) }
        const shut = 0.25 + 0.75 * sleepy - 0.25 * ramp(t, 3.9, 4.1) * (1 - ramp(t, 8.2, 8.9))
        lids.forEach((l) => { l.rotation.z = lerp(1.7, 0, shut); l.scale.setScalar(shut < 0.05 ? 0.01 : 1); l.position.y = 0.17 + 0.03 * (1 - shut) })
        zs.forEach((z, i) => { const k = ((t * 0.6 + i / 3) % 1); z.visible = sleepy > 0.45 && t < 3.8; z.position.set(auto.position.x - 0.05 + k * 0.3, 0.5 + k * 0.65, 0.3); z.scale.setScalar(0.7 + k * 1.1); z.rotation.z = 0.3 * Math.sin(t * 3 + i) })
        const rise = hold(t, 3.4, 4.3, 7.4, 8.2); sun.visible = rise > 0.01; sun.position.y = lerp(-0.4, 0.82, rise); sun.rotation.z = t * 0.5; sun.scale.setScalar(Math.max(0.01, rise))
        const c = pop(part(t, 4, 4.3)) * (1 - ramp(t, 8, 8.4)); cock.visible = c > 0.01 && t > 4; cock.scale.setScalar(Math.max(0.01, c * 1.35)); cock.rotation.y = Math.PI - 0.5; cock.rotation.z = 0.4 * hold(t, 4.4, 4.5, 5.4, 5.6)
      },
      focus: 0.22, look: [0, 1.15, 0], photo: 5,
    })

    // ---------- the salmon lord ----------
    const beat = kit.live(dale, 7, G, 5.3); beat.scale.y = laerdal.size
    const lord = kit.person(beat, -0.15, -0.07, -0.35, { coat: '#8d7a4c', trousers: '#6b5a3c', hair: '#8a4a28', size: 1.6, turn: 0.3 })
    kit.disk(lord.head, '#6b5a3c', 0.13, 0.02, 0, 0.12, 0, 0.13, 14); kit.ball(lord.head, '#8d7a4c', 0.085, 0, 0.14, 0, 0.07); for (const s of [-1, 1]) kit.ball(lord.head, '#8a4a28', 0.035, s * 0.035, 0.03, 0.085, 0.015, 0.015)
    const rod = kit.live(lord.armR, 0.028, -0.145, 0); kit.tube(rod, '#6b4226', [[0, -0.05, -0.03], [0, 0.3, 0.16], [0, 0.6, 0.42]], 0.011)
    const nett = kit.person(beat, -3.12, 0, 0.79, { coat: '#3f5f8a', trousers: '#4a4038', hair: '#d9b56a', size: 1.6, turn: EAST })
    const hoop = kit.live(nett.armR, 0.028, -0.145, 0); kit.rod(hoop, '#a5794d', [0, 0, 0], [0, 0.42, 0], 0.013); const mouthful = kit.ring(hoop, '#a5794d', 0.17, 0.013, 0, 0.58, 0); mouthful.rotation.y = 0; for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU, b = a + TAU / 9, [c, s, c2, s2] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b)]; kit.rod(hoop, '#f4efdc', [c * 0.165, 0.58 + s * 0.165, 0], [c * 0.12, 0.58 + s * 0.12, -0.14], 0.006); kit.rod(hoop, '#f4efdc', [c * 0.12, 0.58 + s * 0.12, -0.14], [0, 0.58, -0.26], 0.006); for (const [r, d] of [[0.142, 0.07], [0.12, 0.14], [0.06, 0.2]]) kit.rod(hoop, '#f4efdc', [c * r, 0.58 + s * r, -d], [c2 * r, 0.58 + s2 * r, -d], 0.005) }
    const lax = kit.live(beat), fin = kit.live(lax, -0.26, 0, 0); kit.ball(lax, '#93a9b8', 0.32, 0, 0, 0, 0.13, 0.085); kit.ball(lax, '#f0d9cf', 0.27, 0.02, -0.035, 0, 0.1, 0.075); kit.cone(fin, '#7f94a3', 0.13, 0.17, 0, -0.085, 0, 4).scale.z = 0.25; fin.children[0].position.x = -0.08; kit.cone(lax, '#7f94a3', 0.06, 0.12, -0.02, 0.1, 0, 4); for (const s of [-1, 1]) kit.ball(lax, '#1f1a22', 0.02, 0.22, 0.03, s * 0.065)
    const cord = kit.live(root); kit.rod(cord, '#f6f6ee', [0, 0, 0], [0, 1, 0], 0.008)
    const tip = v3(0, 0, 0), way = v3(0, 0, 0), spot = v3(0, 0, 0)
    const along = (k: number) => { stream.getPointAt(0.235 + k * 0.765, spot); return spot.sub(beat.position).setY(0) }
    const splash = (at: T.Vector3) => { sound.hiss({ from: 1700, to: 500, dur: 0.4, vol: 0.12 }); sparks.burst(at, { n: 22, colors: ['#ffffff', '#bfe6ee'], up: 1.7, speed: 0.8 }) }
    secret('salmon', beat, {
      seconds: 10,
      cues: [[0.7, () => splash(place3(lax))], [1.5, () => splash(place3(lax))], [1.7, () => sound.glide(700, 1500, { dur: 1.6, type: 'triangle', vol: 0.05 })], [2.8, () => splash(place3(lord.g))], [3.7, () => splash(place3(lax))], [4.4, () => splash(place3(lord.g))], [5.9, () => { sound.tune('48:.5 43', { bpm: 260, voice: 'wood', vol: 0.18 }); splash(place3(lord.g)) }], [7.1, () => splash(place3(lax))], [7.9, () => { splash(place3(lax)); sound.tune('72:.5 72:.5 79', { bpm: 280, voice: 'glass' }) }]],
      play(t) {
        const k0 = 0.44, pull = part(t, 1.9, 5.6), eased = pull * pull * (3 - 2 * pull) , back = ramp(t, 8.6, 9.7), lk = lerp(k0, 0.655, eased)
        const p = along(lk).clone(), rest = v3(-0.15, -0.07, -0.35), onWater = hold(t, 1.8, 2.1, 5.5, 5.8)
        lord.g.position.copy(rest).lerp(p, ramp(t, 1.5, 2) * (1 - back)); lord.g.position.y = -0.07 * (1 - onWater) + 0.06 * onWater * Math.abs(Math.sin(t * 9)) + 0.25 * hop(t, 5.5, 6) * 0.5
        way.copy(along(Math.min(1, lk + 0.03))).sub(p)
        const dir = Math.atan2(way.x, way.z)
        lord.g.rotation.y = lerp(0.3, dir, ramp(t, 1.5, 1.9) * (1 - ramp(t, 5.7, 6.1))) ; lord.g.rotation.x = -0.45 * onWater
        lord.armR.rotation.x = -1.15 - 0.25 * hold(t, 0.4, 0.7, 5.6, 5.9) + 0.1 * Math.sin(t * 14) * hold(t, 0.4, 0.6, 5.4, 5.6); lord.armL.rotation.x = -1 * hold(t, 0.4, 0.7, 5.6, 5.9)
        lord.legL.rotation.x = -0.35 * onWater; lord.legR.rotation.x = -0.1 * onWater
        // The salmon leads, and leaps when it feels like it.
        const fk = lerp(k0 + 0.13, 0.83, ramp(t, 1.6, 5.8)), f = along(fk).clone(), leap = hop(t, 0.6, 1.5) + hop(t, 2.9, 3.7) + hop(t, 7.1, 7.9)
        lax.position.copy(f); lax.position.y = -0.1 + 0.95 * leap; lax.visible = leap > 0.02
        const phase = t < 2 ? part(t, 0.6, 1.5) : t < 5 ? part(t, 2.9, 3.7) : part(t, 7.1, 7.9); way.copy(along(Math.min(1, fk + 0.03))).sub(f); lax.rotation.set(0, Math.atan2(-way.z, way.x), lerp(0.9, -0.9, phase), 'YZX'); fin.rotation.y = 0.6 * Math.sin(t * 24); lax.scale.setScalar(1.25)
        // The local guide knows what to do with a big catch.
        const scoop = hold(t, 5.6, 5.9, 7.8, 8.3), q = along(0.655)
        nett.g.position.set(lerp(-3.12, q.x - 1.7, ramp(t, 3, 4.6) * (1 - back)), 0, lerp(0.79, q.z + 0.1, ramp(t, 3, 4.6) * (1 - back)))
        nett.walk(t * 11, 0.45 * (hold(t, 3, 3.2, 4.5, 4.6) + hold(t, 8.7, 8.9, 9.6, 9.7)))
        nett.armR.rotation.x = -0.35 * (1 - scoop) - 1.3 * scoop; hoop.scale.setScalar(1 + 0.75 * scoop); hoop.rotation.x = 2.75 * scoop
        const hooked = t > 0.4 && t < 5.7; cord.visible = hooked
        if (hooked) { lord.g.updateMatrixWorld(true); rod.localToWorld(tip.set(0, 0.6, 0.42)); const end = beat.localToWorld(lax.position.clone().setY(Math.max(-0.02, lax.position.y))); cord.position.copy(tip); end.sub(tip); cord.scale.y = Math.max(0.01, end.length()); cord.quaternion.setFromUnitVectors(v3(0, 1, 0), end.normalize()) }
      },
      idle(t) { lord.armR.rotation.x = -1.15 + 0.09 * Math.sin(t * 1.4) },
      focus: 0.22, look: [-0.5, 1.2, 0.9], photo: 3.4,
    })

    // ---------- the Nærøyfjord: a ship breathes in ----------
    // Stigen, high above the place where the fjord begins.
    kit.house(root, '#a8452f', -4.7, 3.95, { w: 0.42, d: 0.46, h: 0.32, y: 1.73, roof: '#7da35a', turn: 0.4 }); kit.house(root, '#8a6242', -5.38, 4.1, { w: 0.3, d: 0.34, h: 0.24, y: 1.73, roof: '#7da35a', turn: 0.4, chimney: false })
    const strait = kit.live(root), route = new T.CatmullRomCurve3(([[-2.25, 2.6], [-2.6, 3.7], [-3.4, 4.85], [-4.6, 5.8], [-5.5, 6.65], [-6.2, 7.4], [-6.85, 8.1], [-7.4, 8.7], [-7.95, 9.2]] as [number, number][]).map(([x, z]) => v3(x, 0, z)))
    const boat = kit.live(strait), body2 = kit.live(boat), shape = (w: number): [number, number][] => [[-1.05, -w * 0.85], [0.6, -w], [1.2, 0], [0.6, w], [-1.05, w * 0.85]]
    kit.area(body2, '#26436b', shape(0.42), { y: -0.05, h: 0.2, soft: false }); kit.area(body2, '#fbfaf5', shape(0.45), { y: 0.15, h: 0.07, soft: false }); kit.area(body2, '#c9a06a', shape(0.36), { y: 0.2, h: 0.03, soft: false })
    kit.box(body2, '#ffffff', 0.85, 0.3, 0.5, -0.5, 0.22, 0); kit.box(body2, kit.window, 0.75, 0.11, 0.52, -0.5, 0.33, 0); kit.box(body2, '#26436b', 0.95, 0.05, 0.6, -0.5, 0.52, 0); kit.disk(body2, '#c8372d', 0.08, 0.24, -0.78, 0.56, 0, 0.07, 12)
    const guests = [['#e2453a', '#6d4630'], ['#e9b23b', '#2b2024'], ['#5b9a63', '#d9b56a']].map(([coat, hair], i) => kit.person(boat, 0.12 + i * 0.32, 0.23, i % 2 ? 0.1 : -0.02, { coat, hair, size: 1.25, turn: 0.5 }))
    const cheeks = guests.map((p) => [-1, 1].map((s) => { const c = kit.live(p.head, s * 0.05, 0.035, 0.055); kit.ball(c, '#f29a86', 0.05); return c }))
    const nanny = goat(kit, strait, -7.05, 0.95, 6.5, { size: 1.2, turn: -0.9 }), perch = nanny.g.position.clone(), roof2 = v3(0, 0, 0), on = v3(0, 0, 0)
    const horn = (s: number): [number, () => void] => [s, () => { sound.note(45, { voice: 'brass', dur: 0.7, vol: 0.12 }); sound.note(52, { voice: 'brass', dur: 0.7, vol: 0.08 }) }]
    act('naeroy', strait, {
      seconds: 11,
      cues: [horn(0.4), [2.9, () => sound.glide(200, 700, { dur: 0.9, type: 'triangle', vol: 0.09 })], ...[4.3, 4.9, 5.5, 6.1].map((s): [number, () => void] => [s, () => { sound.glide(500, 420, { dur: 0.25, type: 'sawtooth', vol: 0.04 }); spray(route.getPointAt(0.66).setY(0.15), 6, 0.6) }]), [6.6, () => sound.note(50, { voice: 'wood', vol: 0.2 })], [6.9, () => { sound.note(72, { voice: 'wood', vol: 0.25 }); sound.hiss({ from: 900, to: 300, dur: 1.1, vol: 0.16 }); spray(route.getPointAt(0.8).setY(0.3), 40, 1.6) }], [8, () => sound.glide(430, 380, { dur: 0.6, type: 'sawtooth', vol: 0.07 })], [8.7, () => sound.tune('72:.5 76:.5 79', { bpm: 260, voice: 'glass' })]],
      play(t) {
        boat.visible = t > 0
        // In she comes, wider than the gap. Everybody holds their breath, and through she goes.
        const k = 0.02 + 0.4 * ramp(t, 0, 2.7) + 0.36 * part(t, 4.1, 6.9) + 0.05 * ramp(t, 6.9, 8.2), p = route.getPointAt(k), d = route.getTangentAt(k)
        const thin = ramp(t, 3, 4) * (1 - pop(part(t, 6.9, 7.3))), size = pop(part(t, 0, 0.4)) * (1 - ramp(t, 10, 10.7))
        boat.position.copy(p).setY(0.03 * Math.sin(t * 3)); boat.rotation.y = Math.atan2(-d.z, d.x) + 0.05 * Math.sin(t * 16) * hold(t, 4.2, 4.5, 6.5, 6.9)
        boat.scale.setScalar(Math.max(0.01, size)); body2.scale.set(1 + 0.08 * thin, 1 + 0.45 * thin, 1 - 0.5 * thin)
        guests.forEach((g, i) => {
          const joy = hold(t, 8.4, 8.8, 9.8, 10.2)
          g.g.scale.set(1.25 * (1 - 0.32 * thin), 1.25 * (1 + 0.38 * thin), 1.25 * (1 - 0.32 * thin)); g.g.position.y = 0.23 * (1 + 0.45 * thin) + 0.12 * joy * Math.abs(Math.sin(t * 9 + i)); g.g.position.z = (i % 2 ? 0.1 : -0.02) * (1 - thin)
          g.armL.rotation.z = -2.9 * thin - 2.4 * joy; g.armR.rotation.z = 2.9 * thin + 2.4 * joy; g.g.rotation.x = 0.4 * hold(t, 7.1, 7.3, 7.7, 8)
          cheeks[i].forEach((c) => c.scale.setScalar(Math.max(0.01, thin)))
          g.g.rotation.y = 0.5 - 2 * hold(t, 7.9, 8.2, 9.6, 10)
        })
        // The goat on the ledge does not need to breathe in. She just changes to the ship.
        boat.updateMatrixWorld(); boat.localToWorld(roof2.set(-0.42, 0.57 * (1 + 0.45 * thin), 0))
        const leap = part(t, 6.15, 6.6), home = ramp(t, 10, 10.7)
        if (t < 6.15 || t >= 10.7) nanny.g.position.copy(perch); else nanny.g.position.lerpVectors(on.copy(perch), roof2, leap)
        nanny.g.position.y += 0.5 * hop(t, 6.15, 6.6); nanny.g.rotation.y = t > 6.15 && t < 10.7 ? lerp(-0.9, boat.rotation.y + 0.5, leap) : -0.9
        nanny.g.scale.setScalar(1.2 * Math.max(0.01, t > 10 && t < 10.7 ? 1 - home : t >= 10.7 ? ramp(t, 10.7, 11) : 1)); nanny.walk(t * 14, 0.5 * hold(t, 5.9, 6.1, 6.5, 6.6))
        nanny.head.rotation.z = t > 0 ? 0.4 * hold(t, 7.9, 8.1, 8.6, 8.8) - 0.4 * hold(t, 2, 2.4, 5.6, 5.9) : 0
      },
      idle(t) { nanny.head.rotation.z = -0.7 * Math.max(0, Math.sin(t * 0.7)) },
      focus: 0.25, look: [-5.7, 1.5, 7],
    })

    // ---------- Fridtjof ----------
    const giant = kit.live(root, -10.6, G, -2.1), bronze = '#5f8576', shade = '#4b6c60'
    kit.disk(giant, '#8d8f88', 0.62, 0.35, 0, -0.05, 0, 0.5, 8); kit.disk(giant, '#a2a49b', 0.4, 0.75, 0, 0.28, 0, 0.32, 8); kit.disk(giant, '#8d8f88', 0.38, 0.07, 0, 1, 0, 0.38, 8)
    const hero = kit.group(giant, 0, 1.05, 0); hero.scale.setScalar(1.2); hero.rotation.y = -2.46 // towards Balestrand, but he looks out the fjord
    for (const s of [-1, 1]) { kit.rod(hero, bronze, [s * 0.1, 0, s * 0.03], [s * 0.07, 0.55, 0], 0.062); kit.ball(hero, bronze, 0.07, s * 0.1, 0.03, s * 0.03 + 0.05, 0.04, 0.11) }
    kit.lathe(hero, bronze, [[0, 0], [0.2, 0], [0.13, 0.2], [0.19, 0.5], [0.12, 0.62], [0, 0.65]], 0, 0.48, 0, 14); kit.cut(hero, shade, [[-0.24, 0], [0.24, 0], [0.15, 0.95], [-0.15, 0.95]], 0.05, 0, 0.12, -0.17).rotation.x = 0.06
    const gazing = kit.group(hero); gazing.rotation.y = 0.9; kit.ball(gazing, bronze, 0.115, 0, 1.23, 0, 0.13); kit.cone(gazing, shade, 0.13, 0.17, 0, 1.28, 0, 10); kit.cone(gazing, bronze, 0.075, 0.16, 0, 1.19, 0.07, 8).rotation.x = Math.PI; kit.ball(gazing, bronze, 0.022, 0, 1.235, 0.118)
    kit.rod(hero, bronze, [-0.17, 1.05, 0], [-0.33, 0.82, 0.1], 0.05); kit.rod(hero, bronze, [-0.33, 0.82, 0.1], [-0.24, 0.62, 0.2], 0.042); kit.rod(hero, bronze, [0.17, 1.05, 0], [0.33, 0.78, 0.06], 0.05); kit.rod(hero, bronze, [0.33, 0.78, 0.06], [0.34, 0.6, 0.2], 0.042); kit.rod(hero, shade, [0.34, 0.68, 0.2], [0.34, 0, 0.22], 0.025); kit.box(hero, shade, 0.17, 0.03, 0.04, 0.34, 0.58, 0.2)
    // The saga is played out in the fjord beside him.
    const bay = kit.group(root, -8, 0, -3.55); bay.rotation.y = -0.3; const waters = kit.group(bay, 0.3, 0, -8.8)
    const ellida = kit.live(waters), keel = kit.live(ellida)
    const deck = (w: number) => [[-0.95, -0.02], [-0.6, -w], [0.45, -w], [1, 0], [0.45, w], [-0.6, w], [-0.95, 0.02]] as [number, number][]
    kit.area(keel, '#6b4226', deck(0.24), { y: -0.05, h: 0.14, soft: false }); kit.area(keel, '#b07a48', deck(0.27), { y: 0.09, h: 0.05, soft: false }); kit.area(keel, '#8a5a35', deck(0.2), { y: 0.12, h: 0.025, soft: false })
    kit.tube(keel, '#8a5a35', [[0.85, 0.02, 0], [1.05, 0.25, 0], [1.04, 0.5, 0], [1.18, 0.62, 0]], 0.045); kit.ball(keel, '#d9a53c', 0.085, 1.2, 0.62, 0, 0.055, 0.05); kit.tube(keel, '#8a5a35', [[-0.85, 0.02, 0], [-1.05, 0.25, 0], [-1, 0.52, 0], [-0.88, 0.5, 0]], 0.04)
    kit.rod(keel, '#7a5a42', [0, 0.1, 0], [0, 1.15, 0], 0.028); const sail = kit.live(keel, 0, 0.42, 0); sail.rotation.y = -0.65; for (let i = 0; i < 6; i++) { const s = kit.box(sail, i % 2 ? '#fff4dc' : '#c8372d', 0.03, 0.68, 0.15, 0.06 + 0.045 * Math.sin(((i + 0.5) / 6) * Math.PI), 0, -0.375 + i * 0.15); s.rotation.y = (i - 2.5) * 0.12 }
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) kit.disk(keel, ['#e2b04a', '#c8372d', '#2f6f9f'][i % 3], 0.085, 0.025, -0.52 + i * 0.24, 0.14, s * 0.28, 0.085, 12).rotation.x = EAST
    const bold = kit.person(keel, 0.62, 0.13, 0, { coat: '#2f6f9f', trousers: '#5a4632', hair: '#edc564', size: 1.35, turn: EAST }); kit.cone(bold.head, '#b9c2c8', 0.095, 0.13, 0, 0.1, 0, 10); kit.lathe(bold.g, '#c8372d', [[0.14, 0], [0.1, 0.16], [0.06, 0.2]], 0, 0.14, -0.03, 10)
    const whale = kit.live(waters), back = kit.live(whale); kit.ball(back, '#3f5a70', 0.95, 0, 0, 0, 0.42, 0.45); kit.ball(back, '#dfe6e8', 0.8, -0.18, -0.12, 0, 0.34, 0.4); kit.ball(back, '#1b2029', 0.035, -0.62, 0.12, 0.34); for (const s of [-1, 1]) { const f = kit.ball(back, '#3f5a70', 0.3, 1.05, 0.12, s * 0.2, 0.05, 0.14); f.rotation.y = -s * 0.7 }
    const witches = [0, 1].map((i) => { const p = kit.person(back, -0.15 + i * 0.5, 0.36, 0, { coat: ['#6b4f8a', '#4f7a5a'][i], trousers: '#33303f', skin: '#a9c08a', hair: ['#d9d4c4', '#c8602e'][i], size: 1.35, turn: -EAST + 0.3 }); kit.ball(p.head, '#a9c08a', 0.025, 0, 0.045, 0.1, 0.025, 0.05); kit.ball(p.head, ['#d9d4c4', '#c8602e'][i], 0.09, 0, 0, -0.07, 0.17, 0.05); return p })
    const gale = [0, 1, 2].map((i) => kit.cloud(waters, 0, -9, 0, 1, i % 2 ? '#7b8794' : '#69747f'))
    const berth = v3(-0.55, 0, 8.3), arena = v3(-0.3, 0, 8.8), foe = v3(2.05, 0, 8.8)
    const wet2 = (x: number, n = 30) => sparks.burst(place3(waters, x, 0.1, 8.9), { n, colors: ['#ffffff', '#bfe6ee'], up: 2, speed: 1.2 })
    act('fridtjof', giant, {
      seconds: 11,
      cues: [[0.3, () => sound.tune('57 60 64 69:2', { bpm: 200, voice: 'brass', vol: 0.07 })], [1.7, () => { sound.hiss({ from: 300, to: 700, dur: 3.5, vol: 0.12 }); sound.glide(90, 60, { dur: 1.2, type: 'sawtooth', vol: 0.1 }) }], [2.2, () => wet2(2.1, 44)], [3.4, () => { sound.glide(700, 1300, { dur: 0.3, type: 'sawtooth', vol: 0.05 }); sound.glide(1300, 800, { dur: 0.4, type: 'sawtooth', vol: 0.05, delay: 0.3 }) }], [4.7, () => sound.tune('69:.5 69:.5 76', { bpm: 260, voice: 'brass', vol: 0.09 })], [6.45, () => { sound.note(33, { voice: 'wood', vol: 0.35, dur: 0.6 }); sound.hiss({ from: 1400, to: 300, dur: 0.9, vol: 0.2 }); wet2(1.5, 60) }], [7.7, () => wet2(2.3, 40)], [8.4, () => sound.tune('69:.5 73:.5 76:.5 81:2', { bpm: 230, voice: 'brass', vol: 0.08 })]],
      play(t) {
        const away2 = ramp(t, 0.3, 1.8) * (1 - ramp(t, 9.3, 10.8)), storm = hold(t, 1.6, 2.4, 6.8, 7.8), ram = part(t, 5.4, 6.5), hit = part(t, 6.45, 6.9)
        ellida.position.lerpVectors(berth, arena, away2); ellida.position.x += -0.55 * hold(t, 4.9, 5.4, 5.4, 6.3) + 0.95 * ram * ram * (1 - ramp(t, 7.2, 8.6))
        ellida.rotation.y = lerp(0.5, 0, away2)
        keel.position.y = 0.09 * Math.sin(t * 4) * storm + 0.42 * hop(t, 5.7, 6.5); keel.rotation.z = 0.16 * Math.sin(t * 4 + 1) * storm + 0.3 * hop(t, 5.6, 6.2) - 0.25 * hop(t, 6.2, 6.7); keel.rotation.x = 0.12 * Math.sin(t * 3) * storm
        sail.scale.x = 1 + 1.2 * away2
        // Two witches, one whale. He tells the ship what he wants, and she does it.
        bold.armR.rotation.x = -1.6 * hold(t, 4.6, 4.8, 6.4, 6.8); bold.armL.rotation.x = -2.7 * hold(t, 8.2, 8.5, 9.6, 10); bold.armR.rotation.x -= 2.7 * hold(t, 8.2, 8.5, 9.6, 10)
        const rise = hold(t, 2, 2.9, 6.6, 7.8); whale.visible = rise > 0.01; whale.position.set(foe.x + 0.7 * hit, -0.75 + 0.86 * rise + 0.05 * Math.sin(t * 3), foe.z); back.rotation.z = -0.25 * hit + 0.05 * Math.sin(t * 3)
        witches.forEach((p, i) => { const h2 = hop(t, 6.5, 7.6); p.g.position.set(-0.15 + i * 0.5 + hit * 0.3, 0.36 + 1.5 * h2 - 1.6 * ramp(t, 7.2, 7.7), 0); p.g.rotation.z = -4 * part(t, 6.5, 7.6) * (i ? 1 : 0.7); p.armL.rotation.z = -(1.9 + 0.5 * Math.sin(t * 9 + i)) * storm; p.armR.rotation.z = (1.9 + 0.5 * Math.cos(t * 9 + i)) * storm; p.head.rotation.x = -0.2 * storm })
        gale.forEach((c, i) => { c.visible = storm > 0.02; c.scale.setScalar(Math.max(0.01, storm * (0.85 + 0.2 * i))); c.position.set(-0.4 + i * 1.5 + 0.1 * Math.sin(t * 2 + i), 2.75 + 0.25 * (i % 2), 8) })
      },
      idle(t) { keel.position.y = 0.02 * Math.sin(t * 1.4); keel.rotation.x = 0.03 * Math.sin(t * 1.1) },
      focus: 0.27, look: [3, 0.75, -0.7],
    })

    // ---------- Kviknes Hotel and the chair ----------
    const hotel = kit.live(root, -12.2, G - 0.02, -7.05); hotel.rotation.y = 0.12; hotel.scale.setScalar(0.85)
    kit.box(hotel, '#fdfbf3', 2.4, 1, 0.75, 0, 0, 0); kit.box(hotel, '#8a5648', 2.5, 0.07, 0.85, 0, 1, 0)
    for (const x of [-0.95, 0, 0.95]) { kit.box(hotel, '#fdfbf3', 0.55, 1.15, 0.85, x, 0, 0.03); kit.cut(hotel, '#fdfbf3', [[-0.28, 0], [0.28, 0], [0, 0.4]], 0.85, x, 1.15, 0.03); for (const s of [-1, 1]) kit.box(hotel, '#8a5648', 0.53, 0.05, 0.95, x + s * 0.17, 1.33, 0.03).rotation.z = -s * 0.96 }
    for (let f = 0; f < 3; f++) for (let i = 0; i < 9; i++) kit.box(hotel, dice(i, f) > 0.35 ? kit.window : kit.windowOff, 0.12, 0.17, 0.03, -1.08 + i * 0.27, 0.12 + f * 0.33, i % 4 < 1 || i === 4 ? 0.455 : 0.44)
    for (const y of [0.32, 0.65]) kit.box(hotel, '#e9dcc0', 2.35, 0.03, 0.18, 0, y, 0.48)
    kit.flag(hotel, 1.35, 0, 0.55, { h: 1.3 })
    const lawn = kit.live(root, -14.6, G, -6.35); lawn.rotation.y = 0.1
    const seat = kit.live(lawn, 0.1, 0, 0); { const w = '#6b3f26'; kit.box(seat, '#9c2f34', 0.34, 0.05, 0.32, 0, 0.26, 0); kit.box(seat, w, 0.36, 0.03, 0.34, 0, 0.235, 0); for (const x of [-0.15, 0.15]) { for (const z of [-0.14, 0.14]) kit.box(seat, w, 0.035, 0.25, 0.035, x, 0, z); kit.box(seat, w, 0.035, 0.46, 0.035, x, 0.26, -0.15) } kit.box(seat, w, 0.34, 0.09, 0.03, 0, 0.62, -0.15); kit.box(seat, '#9c2f34', 0.24, 0.24, 0.02, 0, 0.35, -0.15); const s = kit.sign(seat, '25.7.1914', 0.075, 0, 0.228, 0, { bg: '#fff3d4' }); s.rotation.x = EAST }
    kit.disk(lawn, '#fffaf0', 0.2, 0.02, 0.6, 0.32, -0.42, 0.2, 18); kit.rod(lawn, '#8a6242', [0.6, 0, -0.42], [0.6, 0.32, -0.42], 0.025); kit.disk(lawn, '#ffffff', 0.04, 0.06, 0.6, 0.34, -0.38, 0.05, 12)
    const emperor = kit.person(lawn, 0, 0, 0, { coat: '#1f2f56', trousers: '#f3f1ea', hair: '#7a5a3a', size: 1.6 }); kit.disk(emperor.head, '#ffffff', 0.095, 0.05, 0, 0.115, 0, 0.115, 14); kit.box(emperor.head, '#1f2430', 0.12, 0.015, 0.07, 0, 0.115, 0.075); for (const s of [-1, 1]) { kit.ball(emperor.g, '#e2b04a', 0.03, s * 0.075, 0.33, 0); kit.ball(emperor.g, '#e2b04a', 0.012, s * 0.03, 0.27, 0.075) }
    const whisk = [-1, 1].map((s) => { const m = kit.live(emperor.head, s * 0.008, 0.035, 0.086); kit.tube(m, '#6b4a2c', [[0, 0, 0], [s * 0.045, 0, 0.004], [s * 0.075, 0.045, -0.005]], 0.013); return m })
    const herald = kit.person(lawn, 0, 0, 0, { coat: '#fbfbf6', trousers: '#fbfbf6', hair: '#c9a25a', size: 1.35 }); kit.disk(herald.head, '#2b3a5c', 0.085, 0.04, 0, 0.13, 0, 0.1, 12); const wire = kit.live(herald.armR, 0.03, -0.16, 0); kit.box(wire, '#ffe9a8', 0.13, 0.17, 0.012, 0, -0.16, 0)
    const waiter = kit.person(lawn, 0.98, 0, 0, { coat: '#22202b', trousers: '#22202b', hair: '#3a2a22', size: 1.5, turn: -0.5 }); kit.box(waiter.g, '#ffffff', 0.08, 0.13, 0.02, 0, 0.2, 0.09)
    const yacht = kit.live(root, -14, 0, -3.75); yacht.rotation.y = Math.PI; { kit.area(yacht, '#ffffff', [[-1, -0.17], [0.55, -0.19], [1.15, 0], [0.55, 0.19], [-1, 0.17]], { y: -0.03, h: 0.2, soft: false }); kit.box(yacht, '#d9b56a', 1.5, 0.025, 0.36, -0.2, 0.17, 0); kit.box(yacht, '#ffffff', 0.95, 0.13, 0.22, -0.15, 0.19, 0); kit.box(yacht, kit.window, 0.85, 0.04, 0.23, -0.15, 0.24, 0); for (const x of [-0.35, 0.08]) kit.disk(yacht, '#e8c04f', 0.07, 0.3, x, 0.32, 0, 0.06, 12); for (const x of [-0.75, 0.45]) kit.rod(yacht, '#c9a06a', [x, 0.17, 0], [x, 0.95, 0], 0.016) }
    kit.box(root, '#a58a68', 0.3, 0.05, 1.3, -13.1, 0.24, -4.65); for (const z of [-4.7, -4.1]) kit.box(root, '#7a5f4c', 0.05, 0.36, 0.05, -13.1, -0.1, z)
    secret('chair', lawn, {
      seconds: 11,
      cues: [[0.2, () => sound.tune('60:.5 64:.5 67 64:.5 67:.5 72:2', { bpm: 150, voice: 'glass', vol: 0.07 })], [2.6, () => sound.note(57, { voice: 'wood' })], ...[3.7, 3.9, 4.1, 4.3].map((s): [number, () => void] => [s, () => sound.note(48, { voice: 'wood', dur: 0.08 })]), [5, () => { sound.note(45, { voice: 'brass', dur: 1.2, vol: 0.1 }); sound.note(48, { voice: 'brass', dur: 1.2, vol: 0.08 }) }], [7.1, () => { sound.note(41, { voice: 'brass', dur: 1.1, vol: 0.14 }); sparks.burst(place3(yacht, -0.2, 0.7, 0), { n: 24, colors: ['#8b8f96', '#c6c9cc'], up: 1, speed: 0.3, gravity: -0.4, life: 1.6, size: 0.08 }) }], [8.4, () => sound.tune('55:2 52:3', { bpm: 110, voice: 'organ', vol: 0.07 })]],
      play(t) {
        const walk = ramp(t, 0.1, 1.9), sit = hold(t, 2.1, 2.5, 5, 5.15), run = ramp(t, 5.4, 6.9)
        emperor.g.visible = t > 0 && t < 6.95
        emperor.g.position.set(lerp(-1.5, 0.1, walk) - run * 0.95, 0.09 * sit + 0.22 * hop(t, 5, 5.35), lerp(0.5, lerp(0.35, 0.07, sit), walk) + run * 0.9)
        emperor.g.rotation.y = lerp(EAST, 0, ramp(t, 1.7, 2.1)) - 0.8 * ramp(t, 5.3, 5.5)
        emperor.walk(t * (t > 5 ? 20 : 10), 0.5 * hold(t, 0.1, 0.2, 1.7, 1.9) + 0.8 * hold(t, 5.4, 5.5, 6.8, 6.9)); emperor.legL.rotation.x -= 1.45 * sit; emperor.legR.rotation.x -= 1.45 * sit
        emperor.armR.rotation.x -= 1.1 * hold(t, 4.4, 4.6, 5.3, 5.5)
        whisk.forEach((m, i) => { m.rotation.z = (i ? 1 : -1) * (0.7 * hold(t, 4.8, 5, 6.9, 7) - 0.12); m.scale.setScalar(1 + 0.6 * hold(t, 4.8, 5, 6.9, 7)) })
        herald.g.visible = t > 3.3 && t < 7; const hin = ramp(t, 3.4, 4.4); herald.g.position.set(lerp(-1.5, -0.42, hin) - run, 0, lerp(1.1, 0.4, hin) + run * 0.7); herald.g.rotation.y = lerp(1.9, 1.7, hin) - 2.2 * ramp(t, 5.4, 5.6); herald.walk(t * 18, 0.7 * (hold(t, 3.4, 3.5, 4.3, 4.4) + hold(t, 5.5, 5.6, 6.8, 6.9))); herald.armR.rotation.x -= 1.5 * hold(t, 4.2, 4.4, 5.3, 5.5)
        yacht.position.x = -14 - 2.6 * ramp(t, 7, 9.2) + 2.6 * ramp(t, 9.8, 10.9)
        const sink = hold(t, 8.6, 9.2, 9.6, 10); yacht.scale.setScalar(1 - 0.98 * sink); yacht.visible = sink < 0.97
        // The waiter turns the chair over. There it is.
        const tip2 = hold(t, 7.7, 8.4, 10.1, 10.7); seat.rotation.x = -EAST * 1.02 * tip2; seat.position.y = 0.42 * tip2; seat.position.z = 0.05 * tip2; seat.scale.setScalar(1 + 0.55 * tip2); seat.position.x = 0.1 - 0.12 * tip2
        const near = hold(t, 7, 7.7, 10.4, 10.9); waiter.g.position.set(lerp(0.98, 0.62, near), 0, -0.05 * near); waiter.g.rotation.y = -0.5 - 0.6 * near; waiter.armR.rotation.x = -1.4 * near; waiter.armL.rotation.x = -1.4 * near; waiter.head.rotation.x = 0.3 * near
      },
      focus: 0.2, look: [-0.05, 0.5, 0.1], walk: [[0, -14, 38], [6.8, -14, 38], [8.3, -14, 30, 0.55], [10.2, -14, 30, 0.55], [11, -14, 38]], photo: 9.3,
    })
    // After dark somebody leaves a light on by the churches.
    for (const [x, y, z, s] of [[-14.2, 1, 2.9, 2.4], [5.6, 1, -7.2, 2.4], [12, 1, 0.1, 3], [-15.7, 0.7, -6.1, 1.6], [1.5, 0.8, -2.3, 1.4]]) kit.halo(root, '#ffb85c', s, x, y, z, { strength: 0.4 })
    for (const [x, z] of [[-13.85, -7.3], [-11.05, 0.2], [11.35, 0.2], [-8.75, 10.75], [-13, 3], [0.7, 8.1], [-2.2, 7.9]]) kit.lamp(root, x, z, G)

    // Before it was a palace it was an inn with four beds. Then it grew, and grew.
    const inn = kit.live(root, -12.2, G, -5.9), beds = Array.from({ length: 16 }, () => { const b = kit.live(inn); kit.box(b, '#8a6242', 0.2, 0.05, 0.34, 0, 0.05, 0); kit.box(b, '#8a6242', 0.2, 0.17, 0.03, 0, 0, -0.17); kit.box(b, '#ffffff', 0.18, 0.05, 0.31, 0, 0.09, 0); kit.box(b, '#c8372d', 0.19, 0.03, 0.19, 0, 0.12, 0.06); kit.ball(b, '#ffffff', 0.06, 0, 0.15, -0.1, 0.03, 0.04); return b })
    const host = kit.person(inn, 1.05, 0, 0.05, { coat: '#26436b', trousers: '#3a3a44', hair: '#6d4630', size: 1.3, turn: 0.2 })
    const board = kit.live(inn, 1.35, 1, 0), counts = ['4 beds', '40 beds', '200 beds'].map((s, i) => { const g = kit.live(board); kit.sign(g, s, 0.3, 0, 0, 0, i > 1 ? { bg: '#e8c04f' } : {}); return g })
    act('kviknes', inn, {
      seconds: 10.5,
      cues: [[0.3, () => sound.glide(700, 200, { dur: 0.5, type: 'triangle', vol: 0.08 })], [1.2, () => sound.tune('60:.5 64', { bpm: 240, voice: 'wood' })], ...Array.from({ length: 16 }, (_, i): [number, () => void] => [2.75 + i * 0.27, () => sound.note(60 + i, { voice: 'wood', dur: 0.1, vol: 0.12 })]), [4.1, () => sound.note(43, { voice: 'wood', vol: 0.2 })], [5.5, () => sound.note(48, { voice: 'wood', vol: 0.2 })], [7.1, () => { sound.tune('72:.5 76:.5 79:.5 84:2', { bpm: 240, voice: 'brass', vol: 0.07 }); sparks.burst(place3(hotel, 0, 1.6, 0.4), { n: 40, colors: ['#ffffff', '#c8372d', '#26436b'], up: 1.8, speed: 1.4 }) }]],
      play(t) {
        const small = ramp(t, 0.3, 0.9), grow = [[4, 4.4], [5.4, 5.8], [7, 7.5]].map(([a, b]) => pop(part(t, a, b)))
        const wide = lerp(1, lerp(lerp(lerp(0.3, 0.52, grow[0]), 0.76, grow[1]), 1, grow[2]), small), tall = lerp(1, lerp(lerp(lerp(0.45, 0.62, grow[0]), 0.8, grow[1]), 1, grow[2]), small)
        hotel.scale.set(0.85 * wide, 0.85 * tall, 0.85 * lerp(1, 0.7, 1 - part(wide, 0.3, 0.95)))
        inn.visible = t > 0
        // Four beds stand on the lawn. Soon there is a queue.
        beds.forEach((b, i) => {
          const first = i < 4, start = 2.6 + i * 0.27, k = part(t, start, start + 0.45), seen = first ? pop(part(t, 1 + i * 0.12, 1.3 + i * 0.12)) : i < 10 ? pop(part(t, 1.9 + i * 0.12, 2.2 + i * 0.12)) : pop(part(t, start - 1.1, start - 0.8))
          const wait = i < 4 ? v3(-0.75 + i * 0.4, 0, -0.18) : v3(-1.15 + ((i - 4) % 6) * 0.38, 0, 0.24)
          b.position.lerpVectors(wait, v3(0, 0.1, -0.85), k); b.position.y += 0.6 * hop(k, 0, 1); b.visible = seen > 0.02 && k < 1; b.scale.setScalar(Math.max(0.01, seen * (1 - 0.6 * k)))
        })
        const n = t < 4 ? 0 : t < 7 ? 1 : 2, up = hold(t, 0.9, 1.3, 9.6, 10.2); board.scale.setScalar(Math.max(0.01, up)); counts.forEach((c, i) => (c.visible = i === n))
        host.g.scale.setScalar(1.3 * Math.max(0.01, up)); host.armL.rotation.z = -2.3 * hold(t, 7.1, 7.4, 9, 9.5); host.armR.rotation.x = -1.3 * hold(t, 2.5, 2.8, 6.6, 7) + 0.3 * Math.sin(t * 9) * hold(t, 2.5, 2.8, 6.6, 7)
      },
      focus: 0.24, look: [0, 0.8, -0.4], photo: 5,
    })

    // ---------- the English church ----------
    const chapel2 = kit.live(root, -15.9, G - 0.02, -7); chapel2.rotation.y = 0.3; english(kit, chapel2)
    const green = kit.live(chapel2), mags = kit.person(green, 0, 0, 0, { coat: '#6f8a5a', trousers: '#4a4038', hair: '#8a4a28', size: 1.15 }); kit.lathe(mags.g, '#5a4632', [[0.15, 0], [0.09, 0.17], [0.07, 0.2]], 0, 0.03, 0, 12); kit.disk(mags.head, '#c9b28a', 0.13, 0.018, 0, 0.12, 0, 0.13, 14); kit.rod(mags.armR, '#a5794d', [0.028, 0.02, 0.02], [0.028, -0.42, 0.02], 0.012)
    const vicar = kit.person(green, 0, 0, 0, { coat: '#23202b', trousers: '#23202b', hair: '#c9c2b8', size: 1.15 }); kit.box(vicar.g, '#ffffff', 0.05, 0.025, 0.02, 0, 0.33, 0.075); kit.box(vicar.armR, '#8a5a35', 0.05, 0.12, 0.18, 0.03, -0.29, 0)
    const ice = kit.live(chapel2), frost = Array.from({ length: 11 }, (_, i) => { const a = (i / 11) * TAU, g = kit.live(ice, Math.cos(a) * 0.62, 0, Math.sin(a) * 0.8 - 0.05); kit.cone(g, i % 2 ? '#a5dcf2' : '#d9f3fb', 0.09, 0.5 + 0.4 * dice(i, 3), 0, 0, 0, 5).rotation.set(Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25); return g })
    const crown2 = kit.live(chapel2, 0, 0, 0.1); kit.disk(crown2, '#e8c04f', 0.17, 0.07, 0, 0, 0, 0.19, 12); for (let i = 0; i < 7; i++) kit.cone(crown2, '#e8c04f', 0.045, 0.15, Math.cos((i / 7) * TAU) * 0.17, 0.05, Math.sin((i / 7) * TAU) * 0.17, 5); kit.ball(crown2, '#5cc8ff', 0.05, 0, 0.06, 0.18)
    secret('english', chapel2, {
      seconds: 10,
      cues: [[0.2, () => sound.tune('67 71 74:2', { bpm: 150, voice: 'glass', vol: 0.07 })], ...[2.9, 3.4, 3.9, 4.4].map((s, i): [number, () => void] => [s, () => sound.note([76, 72, 74, 67][i], { voice: 'glass', dur: 0.9, vol: 0.12 })]), [5.4, () => sound.hiss({ from: 3000, to: 6000, dur: 1.6, vol: 0.06 })], ...[5.6, 6.2, 6.8, 7.4].map((s): [number, () => void] => [s, () => sparks.burst(place3(chapel2, 0, 1.9, 0), { n: 24, colors: ['#ffffff', '#cfeefb'], up: 0.3, speed: 0.8, gravity: 0.6, life: 2, spread: 0.7 })]), [7, () => sound.tune('79:.5 83:.5 86:.5 91:2', { bpm: 220, voice: 'glass' })]],
      play(t) {
        // She comes down from the mountain with a wish. A clergyman comes up from the boat with a suitcase. Then Hollywood has a look.
        const come = ramp(t, 0.1, 1.9), fade = 1 - ramp(t, 2.6, 3.4), arrive = ramp(t, 3, 5), off = ramp(t, 9, 9.7)
        green.visible = t > 0
        mags.g.visible = fade > 0.02; mags.g.scale.setScalar(1.15 * Math.max(0.01, fade)); mags.g.position.set(lerp(0.95, 0.62, come), 0.5 * ramp(t, 2.6, 3.4), lerp(-0.2, 0.95, come)); mags.g.rotation.y = lerp(-0.28, -2.4, ramp(t, 1.7, 2.1)); mags.walk(t * 10, 0.5 * hold(t, 0.1, 0.2, 1.7, 1.9)); mags.armL.rotation.x = -2 * hold(t, 2, 2.3, 2.9, 3.2)
        vicar.g.visible = t > 3 && off < 1; vicar.g.position.set(lerp(-0.1, -0.45, arrive), 0, lerp(2, 1, arrive)); vicar.g.rotation.y = lerp(-2.8, 0.1, ramp(t, 4.8, 5.2)); vicar.walk(t * 11, 0.45 * hold(t, 3, 3.1, 4.8, 5)); vicar.g.scale.setScalar(1.15 * (1 - off) * pop(part(t, 3, 3.3)) + 0.01); vicar.g.position.x += 0.012 * Math.sin(t * 45) * hold(t, 6, 6.4, 8.4, 8.8); vicar.head.rotation.x = -0.5 * hold(t, 5.4, 5.8, 8.6, 9)
        frost.forEach((g, i) => { const k = pop(part(t, 5.4 + i * 0.1, 5.9 + i * 0.1)) * (1 - ramp(t, 8.7, 9.4)); g.visible = k > 0.01; g.scale.setScalar(Math.max(0.01, k)) })
        const land = pop(part(t, 6.9, 7.5)); crown2.visible = t > 6.6 && t < 9.3; crown2.position.y = lerp(3, 1.3, land); crown2.rotation.y = t * 0.8; crown2.scale.setScalar(1 - 0.99 * ramp(t, 8.9, 9.3))
      },
      focus: 0.2, look: [0, 0.8, 0.3], photo: 7.8,
    })

    // ---------- Hopperstad, and its twin ----------
    kit.disk(root, '#86b861', 1.6, 0.32, -14.25, G - 0.02, 1.75, 1.35, 28) // it stands on a mound above the village
    const vik = kit.live(root, -14.5, G + 0.29, 1.75); const WEST = -1.64, tarred = kit.group(vik); tarred.scale.setScalar(0.75); tarred.rotation.y = WEST // the door looks west, as in every church of its age
    hopperstad(kit, tarred, { wall: '#4e3325', roof: '#33241e', ridge: '#8a5a38' })
    const twin2 = kit.live(vik), copy = kit.group(twin2); copy.scale.setScalar(0.75); copy.rotation.y = WEST; hopperstad(kit, copy, { wall: '#d9aa6c', roof: '#b98a52', ridge: '#f0cf98' })
    const pole = kit.group(twin2, 0.05, 0.4, 0.75); kit.rod(pole, '#f2efe8', [0.6, -0.6, 0.75], [0.6, 1.15, 0.75], 0.014); for (let i = 0; i < 7; i++) kit.box(pole, i % 2 ? '#ffffff' : '#b22234', 0.44, 0.04, 0.014, 0.83, 0.85 + i * 0.04, 0.75); kit.box(pole, '#26356b', 0.19, 0.16, 0.02, 0.71, 0.97, 0.75)
    const beam = kit.live(vik); kit.box(beam, kit.lit('#9fffd0'), 0.05, 0.04, 1.4)
    const farmer = kit.person(vik, 0, 0, 0, { coat: '#b8433a', trousers: '#3b5a8c', hair: '#c9a25a', size: 1.1 }); kit.disk(farmer.head, '#e6d3a0', 0.17, 0.02, 0, 0.12, 0, 0.17, 14); kit.disk(farmer.head, '#e6d3a0', 0.085, 0.1, 0, 0.12, 0, 0.075, 12)
    const blix = kit.person(vik, 1.3, -0.29, 1.4, { coat: '#4a4a58', trousers: '#33313c', hair: '#4a3a30', size: 1.1, turn: 0.4 }); kit.box(blix.armR, '#dbe7f2', 0.2, 0.26, 0.012, -0.05, -0.24, 0.04)
    act('hopperstad', vik, {
      seconds: 10,
      cues: [[0.6, () => sound.glide(300, 900, { dur: 1.6, type: 'triangle', vol: 0.06 })], [2.4, () => sound.glide(200, 500, { dur: 1.6, type: 'sawtooth', vol: 0.03 })], ...[2.6, 3, 3.4, 3.8].map((s): [number, () => void] => [s, () => sound.note(55, { voice: 'wood', dur: 0.12, vol: 0.16 })]), [4.5, () => { sound.tune('67:.5 67:.5 72:.5 76:2', { bpm: 230, voice: 'brass', vol: 0.07 }); sparks.burst(place3(vik, -1, 1.4, 1.95), { n: 30, colors: ['#ffffff', '#b22234', '#26356b'], up: 1.4, speed: 1.2 }) }], [7.4, () => sound.tune('60:.5 64', { bpm: 220, voice: 'wood' })]],
      play(t) {
        // A light passes over the old church, as in a copying machine, and out comes another.
        const scan = part(t, 0.6, 2.2), out = ramp(t, 2.4, 4.3), gone = ramp(t, 8.8, 9.6)
        beam.visible = t > 0.6 && t < 2.2; beam.position.set(lerp(-0.9, 1.3, scan), 0.02 + 1.95 * hop(scan, 0, 1), 0)
        twin2.visible = t > 2.4 && gone < 1; twin2.position.set(-1 * out, -0.29 * out + 0.1 * Math.abs(Math.sin(t * 8)) * hold(t, 2.4, 2.6, 4, 4.3), 1.95 * out); twin2.scale.setScalar(Math.max(0.01, (0.8 + 0.2 * pop(part(t, 4.3, 4.7))) * (1 - gone)))
        const here = pop(part(t, 4.6, 5)) * (1 - gone); farmer.g.visible = here > 0.02; farmer.g.scale.setScalar(1.1 * Math.max(0.01, here)); farmer.g.position.set(0.6, -0.29, 2.05); farmer.g.rotation.y = 0.4 + 1.1 * hold(t, 7, 7.3, 8.6, 8.9); farmer.armL.rotation.z = -(2.3 + 0.3 * Math.sin(t * 11)) * hold(t, 5, 5.3, 6.8, 7.1); farmer.armR.rotation.x = -1.4 * hold(t, 7.1, 7.4, 8.4, 8.7)
        const b = hold(t, 0, 0.3, 9.4, 9.8); blix.g.visible = t > 0; blix.g.scale.setScalar(1.1 * Math.max(0.01, b)); blix.g.rotation.y = lerp(2.8, 4.6, ramp(t, 4.2, 4.6)); blix.armR.rotation.x = -1.4; blix.head.rotation.y = 0.6 * Math.sin(t * 2.4) * hold(t, 4.6, 5, 7, 7.4); blix.g.position.x = lerp(1.3, 1.08, ramp(t, 6.8, 7.3) * (1 - ramp(t, 8.6, 9.2))); blix.g.position.z = 1.95; blix.g.position.y = -0.29
      },
      focus: 0.25, look: [-0.3, 0.6, 1.5], photo: 6,
    })

    // ---------- Stegastein ----------
    const ledge = kit.live(root, 1.6, 2.2, 6.6); ledge.rotation.y = Math.PI + 0.12 // out over the fjord, to the west
    const pine = '#d9a865', bow: [number, number][] = [[-0.45, 0], [1.42, 0], [1.6, -0.05], [1.68, -0.2], [1.62, -0.38], [0.2, -1.05]], inner: [number, number][] = [[0.14, -0.95], [1.5, -0.34], [1.55, -0.21], [1.5, -0.12], [1.4, -0.09], [-0.45, -0.09]]
    for (const s of [-1, 1]) kit.cut(ledge, pine, [...bow, ...inner], 0.05, 0, 0.06, s * 0.2)
    kit.cut(ledge, '#eccb94', [[-0.45, -0.05], [1.42, -0.05], [1.42, 0], [-0.45, 0]], 0.36)
    for (const s of [-1, 1]) { kit.rod(ledge, '#8b9298', [-0.4, 0.24, s * 0.2], [1.42, 0.24, s * 0.2], 0.012); for (let i = 0; i < 7; i++) kit.rod(ledge, '#8b9298', [-0.35 + i * 0.29, 0, s * 0.2], [-0.35 + i * 0.29, 0.24, s * 0.2], 0.008) }
    const pane2 = kit.box(ledge, kit.glass('#cdeef8', 0.5), 0.02, 0.3, 0.38, 1.46, 0, 0); pane2.rotation.z = -0.25
    const looker = kit.person(ledge, 0.25, 0, 0, { coat: '#e2453a', trousers: '#3a4660', hair: '#6d4630', size: 0.95, turn: EAST }), pal = kit.person(ledge, -0.2, 0, 0.05, { coat: '#e9b23b', trousers: '#4a5a44', hair: '#2b2024', size: 0.95, turn: EAST + 0.5 })
    const bonnet = kit.live(ledge); kit.disk(bonnet, '#fff3d4', 0.13, 0.02, 0, 0, 0, 0.13, 14); kit.disk(bonnet, '#fff3d4', 0.08, 0.08, 0, 0, 0, 0.065, 12); kit.disk(bonnet, '#2f6f9f', 0.083, 0.025, 0, 0.015, 0, 0.081, 12)
    const thief = kit.gull(ledge, 0, 0, 0, 1.1)
    act('stegastein', ledge, {
      seconds: 11,
      cues: [...[0.6, 0.9, 1.2, 1.5, 1.8].map((s): [number, () => void] => [s, () => sound.note(57, { voice: 'wood', dur: 0.08, vol: 0.12 })]), [2.7, () => sound.glide(900, 220, { dur: 1.1, vol: 0.06 })], [3.5, () => sound.hiss({ from: 500, to: 1100, dur: 0.6, vol: 0.12 })], [3.8, () => sound.glide(1000, 250, { dur: 3, vol: 0.05 })], [6.9, () => { sound.glide(900, 1400, { dur: 0.18, vol: 0.08 }); sound.glide(1300, 850, { dur: 0.25, vol: 0.08, delay: 0.2 }) }], [9.4, () => sound.tune('72:.5 76:.5 79', { bpm: 260, voice: 'glass' })]],
      play(t) {
        // Out along the boards, where the floor simply ends. Look down. Oh.
        const walk = ramp(t, 0.4, 2.2), back = ramp(t, 9.9, 10.8), x = lerp(lerp(0.25, 1.24, walk), 0.25, back)
        looker.g.position.set(x, 0.01, 0); looker.walk(t * 11, 0.5 * (hold(t, 0.4, 0.5, 2, 2.2) + hold(t, 9.9, 10, 10.6, 10.8))); looker.g.rotation.y = back > 0 && back < 1 ? -EAST : EAST; looker.g.rotation.z = -0.32 * hold(t, 2.4, 2.9, 3.6, 3.9)
        const oh = hold(t, 3.7, 3.9, 6.6, 7); looker.armL.rotation.x = -2.2 * oh; looker.armR.rotation.x = -2.2 * oh - 2.6 * hold(t, 9.2, 9.4, 9.7, 9.9); looker.head.rotation.x = 0.5 * hold(t, 2.5, 2.9, 3.4, 3.7) + 0.35 * oh
        const head = v3(x, 0.5, 0), f = part(t, 3.6, 7), low = v3(2.5, -1.55, 0.35), b = part(t, 7, 9.2)
        if (f <= 0 || t > 9.2) bonnet.position.copy(head)
        else if (b <= 0) { bonnet.position.lerpVectors(head, low, f); bonnet.position.x += 0.45 * Math.sin(f * 13) * hop(f, 0, 1); bonnet.position.z += 0.4 * Math.sin(f * 9) * hop(f, 0, 1); bonnet.rotation.z = 0.5 * Math.cos(f * 13) * hop(f, 0, 1) }
        else { bonnet.position.lerpVectors(low, head, b); bonnet.position.y += 0.9 * hop(b, 0, 1); bonnet.rotation.z = 0 }
        // The gulls here are used to it.
        const fly = part(t, 5.6, 7), leave = part(t, 9.2, 10.4); thief.visible = t > 5.6 && t < 10.4
        thief.position.copy(bonnet.position); thief.position.y += 0.13; if (fly < 1) thief.position.lerp(v3(4, 1.8, -2), 1 - fly); if (leave > 0) thief.position.lerp(v3(4, 2.2, 2.5), leave)
        thief.rotation.y = b > 0 && leave === 0 ? Math.PI : fly < 1 ? Math.PI - 0.6 : -0.6; thief.flap(t * 16)
      },
      idle(t) { pal.head.rotation.y = 0.5 * Math.sin(t * 0.5) },
      focus: 0.23, look: [0.8, 0.1, 0], photo: 4.3,
    })

    // ---------- traffic in the fjord, clouds along the walls ----------
    const ferry = vehicles.carFerry(kit, kit.live(root), 'fjord1', 1)
    const lane = new T.CatmullRomCurve3(([[7.6, -1.9], [5, -1], [1.5, -0.8], [-1.1, 0], [-1.4, 2], [-1.2, 4.2], [-0.6, 6.6], [-0.45, 7.5]] as [number, number][]).map(([x, z]) => v3(x, 0, z))) // Lærdal to Flåm
    // The little ferry between Solvorn and Urnes, and people in kayaks.
    const shuttle = kit.boat(root, 0, 0, { len: 0.62, color: '#ffffff' }); kit.box(root, '#a58a68', 0.4, 0.05, 0.16, 2.05, 0.12, -8.7); kit.box(root, '#a58a68', 0.4, 0.05, 0.16, 3.6, 0.12, -7.35)
    const kayaks = (['#e9b23b', '#d8573c'] as const).map((c) => { const g = kit.live(root); kit.ball(g, c, 0.27, 0, 0.03, 0, 0.045, 0.06); kit.ball(g, '#2f5d8a', 0.05, -0.02, 0.1, 0, 0.075); kit.ball(g, '#f0c09a', 0.04, -0.02, 0.2, 0); const o = kit.live(g, 0, 0.13, 0); kit.rod(o, '#33302e', [0.05, 0, -0.2], [0.05, 0, 0.2], 0.009); for (const s of [-1, 1]) kit.ball(o, c, 0.022, 0.05, 0, s * 0.21, 0.008, 0.045); return { g, o } })
    const clouds = [[-12.5, 5.6, -13.5, 1.1], [2, 5.2, -14.5, 1.1], [12, 4.8, -9.5, 0.9]].map(([x, y, z, s]) => ({ c: kit.cloud(root, x, y, z, s), x }))
    const birds = [0, 1, 2].map((i) => kit.gull(root, 0, 3, 0, 1.2 + i * 0.1))
    every((t) => {
      const c = (t / 60) % 2, k = ramp(c < 1 ? c : 2 - c, 0.04, 0.96), d = lane.getTangentAt(k)
      lane.getPointAt(k, ferry.position); ferry.position.y = 0.02 * Math.sin(t * 2); ferry.rotation.y = Math.atan2(-d.z, d.x) // she has a bow at both ends
      const s = (t / 24) % 2, over = ramp(s < 1 ? s : 2 - s, 0.12, 0.88)
      shuttle.position.set(lerp(2.55, 3.15, over), 0.015 * Math.sin(t * 2.3), lerp(-8.45, -7.35, over)); shuttle.rotation.y = -1.07 + Math.PI * (ramp(s, 0.9, 1.1) + ramp(s, 1.9, 2.1) + ramp(s, -0.1, 0.1) - 1)
      kayaks.forEach(({ g, o }, i) => { const a = t * 0.22 + i * Math.PI, u = 0.75 * Math.sin(a), w = 0.3 * Math.cos(a); g.position.set(-1.6 + u * 0.32 + w * 0.95, 0.01, 5.6 + u * 0.95 - w * 0.32); g.rotation.y = Math.atan2(-(0.75 * Math.cos(a) * 0.95 + 0.3 * Math.sin(a) * 0.32), 0.75 * Math.cos(a) * 0.32 - 0.3 * Math.sin(a) * 0.95); o.rotation.x = 0.55 * Math.sin(t * 2.4 + i) })
      clouds.forEach(({ c: o, x }, i) => (o.position.x = x + 0.7 * Math.sin(t * 0.06 + i * 2)))
      birds.forEach((g, i) => { const a = t * 0.3 + i * 2.1, r = 1.7 + i * 0.5; g.position.set(-0.8 + Math.cos(a) * r, 3.3 + i * 0.4 + 0.2 * Math.sin(t + i), 0.6 + Math.sin(a) * r); g.rotation.y = -a - EAST; g.flap(t * 6 + i) })
    })
  },
})
