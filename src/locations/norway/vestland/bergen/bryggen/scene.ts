import * as T from 'three'
import { defineScene } from '@/core/types'
import type { PersonLook } from '@/engine/kit'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import place from './location'

type V3 = [x: number, y: number, z: number]
/** Walks through [second, position] stops, and stands still between equal ones. */
const route = (t: number, stops: [at: number, ...p: V3][]): V3 => {
  let i = 0
  while (i < stops.length - 2 && t > stops[i + 1][0]) i++
  const a = stops[i], b = stops[i + 1], k = part(t, a[0], b[0])
  return [lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(a[3], b[3], k)]
}
/** Which way somebody on that route is heading. Keeps `rest` when standing. */
const heading = (t: number, stops: [at: number, ...p: V3][], rest = 0) => {
  const a = route(t - 0.05, stops), b = route(t + 0.05, stops), dx = b[0] - a[0], dz = b[2] - a[2]
  return Math.hypot(dx, dz) < 0.005 ? rest : Math.atan2(dx, dz)
}

export default defineScene(place, {
  // Built along the quay: the fronts face +z, which is south-west (bearing 221.5), so north lies 41.5 degrees to the left of -z.
  north: -41.5,
  view: { yaw: 28, pitch: 36, distance: 42.5, target: [-1, 0.6, -1.7], portrait: { yaw: 34, pitch: 40, distance: 50, target: [-0.6, 0.6, -4] } },
  outside: { gap: 4 },
  sky: { day: ['#7ba6c0', '#e6ebe4'] },
  air: ['lapping', 'gulls', 'rain', 'church'],
  nearby: { smoke: 'fire', hakon: 'brass', mary: 'organ', openhouse: 'carpenter', schotstue: 'crowd', alley: 'hens' },
  build({ kit, root, sound, sparks, secret, act, every, night }) {
    // Metres from the middle of the old row (60.3974, 5.3233), along the quay towards the Fish Market / out towards the water:
    //   Finnegården, the Hanseatic Museum 215 / 0      Meat Bazaar 300 / 15      Fish Market 290 / 125
    //   Bryggens Museum, the dig -90 / -60             St Mary's -110 / -125     Schøtstuene -40 / -125
    //   Rosenkrantz Tower -350 / 30                    Håkon's Hall -400 / 0
    //   The brick row, which took the place of the southern half of the wharf around 1900, 60 to 200 / 0
    // Same order and directions here, with the empty stretches of quay squeezed.
    const R = 17, G = 0.3, TY = G + 0.3
    const oak = '#6e523b', plank = '#a88560', dark = '#4a3428', tan = '#dcc48e', stone = '#aaa79d', black = '#26232e'
    kit.island(root, { r: R, top: kit.water('#2f6f8c', '#8cc6d0') })
    // The inner end of the harbour bends round to the Fish Market.
    kit.area(root, '#8bb067', [[-20, 3.1], [-12, 3.1], [0, 3.1], [11.2, 3.1], [11.2, 8.2], [22, 8.2], [22, 0], [16, -14], [8, -22], [-8, -22], [-16, -14], [-20, -6]], { h: G, rim: R, soft: false })
    // Cobbles, the plank quay, and the plank floors of the alleys.
    kit.area(root, '#c4b59a', [[-15.8, 3.05], [11.25, 3.05], [11.25, 8.15], [14.7, 8.15], [15.8, 3], [15.4, -2.2], [9.6, -3], [7, -5.4], [2.4, -7], [-5, -5], [-9.4, -3], [-12, -2.8], [-15.9, -2]], { y: G, h: 0.03, soft: false })
    kit.area(root, '#9dae78', [[-11, -2.9], [-6.5, -2.9], [-5.6, -5.2], [0.1, -5.6], [0.3, -10.6], [-3, -11.6], [-8, -11.6], [-11, -9.6]], { y: G, h: 0.3, soft: false })
    kit.box(root, '#c4b59a', 6, 0.02, 1.5, -3.2, TY, -6.5)
    kit.box(root, plank, 26.8, 0.1, 0.95, -2.3, G - 0.03, 2.72)
    for (let i = 0; i < 67; i++) kit.box(root, '#8a6a4c', 0.025, 0.012, 0.95, -15.5 + i * 0.4, G + 0.07, 2.72)
    for (let i = 0; i < 34; i++) kit.rod(root, oak, [-15.5 + i * 0.79, -0.1, 3.22], [-15.5 + i * 0.79, G + 0.16, 3.22], 0.06)
    kit.box(root, '#8f7050', 1.35, 0.05, 7.4, 1.18, G + 0.01, -2.3)
    for (let i = 0; i < 28; i++) kit.box(root, '#775a40', 1.35, 0.012, 0.025, 1.18, G + 0.06, -5.9 + i * 0.27)

    // ---------- the slopes behind: Fløyen to the east, Sandviken to the north-east ----------
    const greens = ['#8bb067', '#729d59', '#5f8d50']
    const slopes = [kit.hill(root, 8.6, -11, 7, 4.2, { rim: R - 0.05, colors: greens, seed: 6 }), kit.hill(root, -2.6, -15.6, 5.6, 2.4, { rim: R - 0.05, colors: greens, seed: 3 })]
    const up = (x: number, z: number) => G + Math.max(0, Math.max(...slopes.map((f) => f(x, z))) - 0.27)
    const homes = ([[2.6, -8.6, 0], [4.1, -8, 1], [5.5, -7.35, 0], [6.9, -6.85, 2], [8.2, -6.2, 0], [9.6, -5.5, 3], [11, -5, 0], [12.4, -4.6, 1], [13.8, -4.3, 0], [3.4, -9.8, 2], [4.9, -9.2, 0], [6.3, -8.5, 4], [7.7, -7.9, 0], [9.2, -7.2, 1], [10.6, -6.6, 0], [12, -6.1, 2], [13.4, -5.8, 0], [1.6, -10.4, 0], [2.4, -11.4, 1], [4.2, -10.9, 0], [5.8, -10.2, 3], [7.3, -9.5, 0], [8.8, -8.8, 0], [10.3, -8.2, 4], [11.8, -7.5, 0], [13.2, -7.2, 1], [1.2, -12.2, 2], [14.6, -5.6, 3]] as [number, number, number][]).map(([x, z, c]): [number, number, string] => [x, z, ['#fdf8ec', '#f5e3bb', '#e6c9ae', '#cfdbd8', '#d98d6a'][c]])
    const off = (x: number, z: number) => Math.hypot(x, z) > R - 0.5 || homes.some(([a, b]) => Math.hypot(x - a, z - b) < 0.95) || (z > -11.8 && x < 1.6) || z > -6.2
    kit.forest(root, 8.8, -11, 6, 44, { height: up, skip: off, kind: kit.tree, size: 0.85, seed: 8 })
    kit.forest(root, -2.6, -14.6, 4.6, 24, { height: up, skip: off, kind: kit.tree, size: 0.85, seed: 4 })
    // Small wooden houses on the slope, each on a wall of stone where the ground falls away.
    homes.forEach(([x, z, c], i) => {
      const corners = [[-0.4, 0.5], [0.4, 0.5], [-0.4, -0.5], [0.4, -0.5]].map(([a, b]) => up(x + a, z + b)), low = Math.min(...corners), y = low + (Math.max(...corners) - low) * 0.45, turn = 0.3 * (dice(x) - 0.5) - 0.1
      kit.box(root, '#98938a', 0.82, y - low + 0.2, 0.92, x, low - 0.18, z).rotation.y = turn
      kit.house(root, c, x, z, { w: 0.8, d: 0.9, h: 0.72 + 0.22 * dice(i, 2), y, roof: dice(i, 5) > 0.3 ? '#a85a42' : '#5b5560', turn })
    })
    // Øvregaten, the street behind the wharf, from the church to the market.
    kit.path(root, '#a8a297', [[0.9, -7], [2.2, -7.3], [4.6, -6.5], [7.2, -5.4], [9.8, -4], [12.6, -3.2], [15.3, -2.9]], 0.62, { y: G + 0.045 })
    for (const [x, z] of [[4.2, -6], [9.2, -3.7], [13.2, -2.6]]) kit.lamp(root, x, z, G, 0.8)
    // Bryggens Museum, low and brown, built over the ruins that the diggers found.
    { const g = kit.group(root, -8, G, -1.5); kit.box(g, '#8d6f58', 2.5, 0.62, 0.95); kit.box(g, '#6d5646', 2.6, 0.08, 1.05, 0, 0.62, 0); kit.box(g, kit.window, 1.7, 0.3, 0.97, -0.2, 0.12, 0); for (let i = 0; i < 6; i++) kit.box(g, '#8d6f58', 0.06, 0.32, 1, -0.9 + i * 0.3, 0.12, 0); kit.box(g, '#8d6f58', 0.9, 0.3, 0.6, 0.6, 0.7, -0.1); kit.box(g, '#6d5646', 0.96, 0.06, 0.66, 0.6, 1, -0.1) }
    // Koengen, the park of the fortress, and the churchyard.
    for (const [x, z, h] of [[-11.9, -6.2, 1], [-13, -7.4, 0.9], [-12.2, -8.9, 1.1], [-10.4, -10.9, 1], [-14.6, -5.6, 0.9], [-9, -12.6, 0.9], [-13.6, -8.6, 0.8], [-11.6, -10.2, 0.9], [-7, -12.9, 1], [-12.6, -4, 0.8]]) kit.tree(root, x, z, h, G)
    for (const [x, z, h] of [[-9.8, -9.2, 1], [-5, -10.6, 0.9], [-0.4, -10, 0.8], [-6.7, -10.9, 0.8], [-10.4, -7.4, 0.7]]) kit.tree(root, x, z, h, TY)
    kit.path(root, '#8f8a7e', [[-11.2, -3.6], [-11.7, -4.9], [-13.4, -5], [-15.6, -4.4]], 0.24, { y: G + 0.14 })

    // ---------- the meat bazaar and the Fish Market, at the inner end of the harbour ----------
    { const g = kit.group(root, 13, G, -0.9), brick = '#b5563c', band = '#e6c79a'; g.rotation.y = -0.12
      kit.box(g, brick, 2.3, 1.45, 1.8); for (const y of [0.55, 1.05, 1.42]) kit.box(g, band, 2.34, 0.06, 1.84, 0, y, 0)
      kit.cut(g, '#6a6d74', [[-0.95, 0], [0.95, 0], [0, 0.6]], 2.2, 0, 1.46, 0).rotation.y = Math.PI / 2
      for (const x of [-0.75, 0, 0.75]) { kit.box(g, brick, 0.66, 0.4, 0.16, x, 1.45, 0.84); kit.box(g, brick, 0.4, 0.26, 0.16, x, 1.85, 0.84); kit.box(g, band, 0.18, 0.18, 0.17, x, 2.11, 0.84); kit.box(g, kit.window, 0.3, 0.36, 0.03, x, 1.12, 0.91); kit.box(g, kit.window, 0.4, 0.42, 0.03, x, 0.06, 0.91) } }
    for (const [x, z, c] of [[12.2, 5.7, '#d8453a'], [13.8, 5.5, '#f3ead6'], [12.2, 7.4, '#e07a3a'], [13.7, 7.2, '#d8453a']] as const) {
      const g = kit.group(root, x, G, z); g.rotation.y = -Math.PI / 2
      for (const a of [-0.42, 0.42]) for (const b of [-0.32, 0.32]) kit.rod(g, '#e4e0d2', [a, 0, b], [a, 0.72, b], 0.025)
      kit.cut(g, c, [[-0.5, 0], [0.5, 0], [0, 0.32]], 1, 0, 0.7, 0).rotation.y = Math.PI / 2
      kit.box(g, '#dfeef0', 0.85, 0.32, 0.4, 0, 0, 0.12); for (let i = 0; i < 4; i++) kit.ball(g, i % 2 ? '#f0906a' : '#b9c6cc', 0.05, -0.3 + i * 0.2, 0.35, 0.12, 0.03, 0.13) }

    for (const [x, z, t, c] of [[13, 6.4, 1.8, '#ffc928'], [13.1, 4.6, -1.2, '#2f8fd0'], [14.35, 6.4, -1.6, '#5b9a63'], [12.9, 8, 1.2, '#8a5a9e'], [12, 4.4, 2.6, '#e0442f'], [13.9, 3.6, 0.4, '#f3ead6'], [13.9, 2.6, -2, '#e0442f']] as const) kit.person(root, x, G + 0.03, z, { coat: c, hat: x > 13.9 ? '#ffc928' : undefined, size: 1.2, turn: t }).g.traverse((o) => { o.userData.live = false })

    // ---------- the row of gables ----------
    const tile = '#8f4f3c'
    const wharf = (p: T.Object3D, c: string, x: number, z: number, h = 2.2, roof = tile, d = 2) => {
      const g = kit.house(p, c, x, z, { w: 1.34, d, h, roof, pitch: 0.7, floors: 3, y: G, chimney: false })
      for (let i = 1; i < 9; i++) kit.box(g, new T.Color(c).multiplyScalar(0.86).getStyle(), 1.355, 0.018, d + 0.015, 0, (i * h) / 9, 0) // cladding
      return g
    }
    /** The beam and rope under a gable, for winching goods up. */
    const winch = (x: number, z: number, y: number) => { kit.box(root, dark, 0.09, 0.09, 0.45, x, y, z + 0.1); kit.rod(root, '#efe2c0', [x, y, z + 0.28], [x, y - 0.55, z + 0.28], 0.013); kit.box(root, oak, 0.1, 0.08, 0.05, x, y - 0.6, z + 0.28) }
    // From the north: Bredsgården, Enhjørningen with its unicorn, Svensgården with its king, Jacobsfjorden, Bellgården.
    wharf(root, '#8f3527', -5.6, 1.2, 2.2)
    wharf(root, '#e0a53e', -4.25, 1.2, 2.1)
    wharf(root, '#f0e4cb', -2.9, 1.2, 2.25).rotation.z = 0.015
    wharf(root, '#b8402f', -1.55, 1.2, 2.3).rotation.z = -0.025
    wharf(root, '#e2b25c', -0.2, 1.2, 2.15).rotation.z = 0.02
    for (const [x, y] of [[-5.6, 3.05], [-4.25, 2.95], [-2.9, 3.1], [-1.55, 3.2], [-0.2, 3]]) winch(x, 2.3, y)
    { const g = kit.group(root, -2.9, G + 1.02, 2.3); kit.ball(g, '#f0c09a', 0.13, 0, 0, 0, 0.16, 0.1); kit.ball(g, '#8a5a34', 0.12, 0, -0.13, 0.02, 0.1, 0.09); kit.disk(g, '#f2c14e', 0.12, 0.09, 0, 0.12, 0, 0.15, 8); for (const x of [-0.05, 0.05]) kit.ball(g, black, 0.018, x, 0.03, 0.09) }
    // What stands behind: lower, older, and none of it straight.
    wharf(root, '#a5662f', -5.6, -1.05, 1.6); wharf(root, '#8f3527', -4.25, -1.05, 1.55); wharf(root, '#b56a35', -2.9, -1.05, 1.7).rotation.z = -0.02
    wharf(root, '#a5662f', -1.55, -1.1, 1.75).rotation.z = 0.03
    wharf(root, '#b56a35', -0.2, -1.35, 1.85, tile, 2.7).rotation.z = -0.02
    const back = kit.group(root, -0.2, 0, -3.9)
    wharf(back, '#a23b2b', 0, 0, 1.75, '#5b3a2e', 2.3)
    // The merchants' sign on the red house: half an eagle, and a stockfish with a crown.
    const arms = kit.group(root, -1.55, G + 0.98, 2.27)
    kit.cut(arms, '#f2c14e', [[-0.2, 0.2], [0.2, 0.2], [0.2, -0.05], [0, -0.24], [-0.2, -0.05]], 0.03); kit.cut(arms, '#c23a2c', [[0.005, 0.17], [0.17, 0.17], [0.17, -0.04], [0.005, -0.2]], 0.045)
    kit.ball(arms, tan, 0.05, 0.09, 0, 0.03, 0.12, 0.02); kit.cone(arms, '#f2c14e', 0.05, 0.05, 0.09, 0.11, 0.03, 5).rotation.x = Math.PI
    kit.cut(arms, black, [[-0.01, 0.15], [-0.08, 0.15], [-0.07, 0.08], [-0.17, 0.1], [-0.13, -0.02], [-0.06, -0.06], [-0.01, -0.17]], 0.045)

    // The southern half: tall brick houses from around 1900. They kept the gables, so that the row still looks like a row.
    const merchant = (x: number, wall: string, trim: string, h: number, stepped: boolean, awning: string) => {
      const g = kit.group(root, x, G, 1.2), w = 1.24, d = 1.9
      kit.box(g, wall, w, h, d); kit.cut(g, '#5f5a5c', [[-w / 2, 0], [w / 2, 0], [0, 0.6]], d - 0.1, 0, h, -0.06)
      if (stepped) for (let k = 0; k < 4; k++) { kit.box(g, wall, w - k * 0.3, 0.21, 0.14, 0, h + k * 0.2, d / 2 - 0.07); kit.box(g, trim, w - k * 0.3 + 0.04, 0.03, 0.18, 0, h + 0.2 + k * 0.2, d / 2 - 0.07) }
      else { kit.cut(g, wall, [[-w / 2, 0], [w / 2, 0], [w * 0.36, 0.36], [w * 0.2, 0.5], [w * 0.14, 0.8], [-w * 0.14, 0.8], [-w * 0.2, 0.5], [-w * 0.36, 0.36]], 0.14, 0, h, d / 2 - 0.07); kit.box(g, trim, 0.42, 0.04, 0.2, 0, h + 0.79, d / 2 - 0.07); kit.ball(g, trim, 0.06, 0, h + 0.87, d / 2 - 0.07) }
      for (const y of [0.62, h - 0.05]) kit.box(g, trim, w + 0.05, 0.05, d + 0.05, 0, y, 0)
      for (const y of [0.8, 0.8 + (h - 0.7) / 2]) for (const u of [-0.38, 0, 0.38]) { kit.box(g, trim, 0.27, 0.42, 0.03, u, y - 0.03, d / 2 + 0.005); kit.box(g, dice(x + u, y) > 0.35 ? kit.window : kit.windowOff, 0.2, 0.36, 0.05, u, y, d / 2 + 0.005) }
      kit.box(g, kit.window, 0.2, 0.26, 0.05, 0, h + 0.14, d / 2 + 0.005)
      for (const u of [-0.36, 0.36]) kit.box(g, kit.window, 0.42, 0.42, 0.04, u, 0.08, d / 2 + 0.005); kit.box(g, '#4a3428', 0.2, 0.5, 0.05, 0, 0, d / 2)
      kit.box(g, awning, w - 0.1, 0.03, 0.3, 0, 0.55, d / 2 + 0.12).rotation.x = 0.35
    }
    merchant(2.75, '#b5563c', '#ecd8b0', 1.8, true, '#2f5f4c'); merchant(4.03, '#e3cfa2', '#fff6df', 1.65, false, '#a8332a'); merchant(5.31, '#a2483a', '#e6cfa6', 1.75, true, '#33506e')
    // Two tables outside, one parasol each. In Bergen it works for both kinds of weather.
    const calm = (o: T.Object3D) => o.traverse((c) => { c.userData.live = false }) // people who only sit and stand
    for (const [x, c] of [[2.45, '#e8394a'], [3.15, '#ffd24a']] as const) { const g = kit.group(root, x, G + 0.07, 2.62); kit.disk(g, '#f6f1e2', 0.15, 0.03, 0, 0.25, 0); kit.rod(g, '#4a3f38', [0, 0, 0], [0, 0.95, 0], 0.016); kit.lathe(g, c, [[0.36, 0.8], [0.2, 0.92], [0, 1]], 0, 0, 0, 8); for (const s of [-1, 1]) { const p = kit.person(g, s * 0.25, 0.02, 0, { coat: s > 0 ? '#3f7f94' : '#e07a3a', size: 1.05, turn: -s * Math.PI / 2 }); p.legL.rotation.x = p.legR.rotation.x = -1.4; p.armR.rotation.x = -1.2; calm(p.g) } }

    const hatted = (p: T.Object3D, x: number, y: number, z: number, look: PersonLook = {}) => {
      const m = kit.person(p, x, y, z, { coat: black, trousers: black, size: 1.35, ...look })
      kit.disk(m.head, black, 0.13, 0.02, 0, 0.115, 0); kit.disk(m.head, black, 0.085, 0.12, 0, 0.13, 0); kit.disk(m.g, '#fffaf0', 0.1, 0.03, 0, 0.345, 0)
      return m
    }
    const cod = (p: T.Object3D, x: number, y: number, z: number, s = 1) => { const g = kit.group(p, x, y, z); g.scale.setScalar(s); kit.ball(g, tan, 0.055, 0, -0.2, 0, 0.19, 0.03); kit.cone(g, '#c4a566', 0.06, 0.1, 0, -0.06, 0, 5).rotation.x = Math.PI; return g }
    const cask = (p: T.Object3D, x: number, y: number, z: number, s = 1) => { const g = kit.group(p, x, y, z); g.scale.setScalar(s); kit.lathe(g, '#9a6b3f', [[0, 0], [0.13, 0], [0.165, 0.18], [0.13, 0.36], [0, 0.36]], 0, 0, 0, 12); for (const y of [0.08, 0.28]) kit.disk(g, dark, 0.158, 0.03, 0, y, 0, 0.158, 12); return g }
    const chest = (p: T.Object3D, x: number, y: number, z: number) => { const g = kit.group(p, x, y, z); kit.box(g, '#8a5a34', 0.4, 0.2, 0.26); kit.box(g, '#a4703f', 0.42, 0.07, 0.28, 0, 0.2, 0); kit.box(g, '#f2c14e', 0.07, 0.09, 0.29, 0, 0.13, 0); return g }
    const say = (s: string, h: number, p: T.Object3D, y: number, z = 0) => { const g = kit.live(p, 0, y, z); kit.sign(g, s, h, 0, 0, 0); return g }
    const at = (o: T.Object3D, x = 0, y = 0, z = 0) => { o.updateWorldMatrix(true, false); return o.localToWorld(new T.Vector3(x, y, z)) }
    const thud = (n = 40, vol = 0.2) => sound.note(n, { voice: 'wood', vol })

    // ---------- the unicorn ----------
    const perch = kit.live(root, -4.25, G + 1.08, 2.36), gold = '#f6cf63'
    kit.box(perch, dark, 0.62, 0.06, 0.24, 0, -0.42, -0.02)
    const uni = kit.live(perch), trunk = kit.live(uni)
    kit.ball(trunk, gold, 0.27, 0, 0, 0, 0.13, 0.12); kit.rod(trunk, gold, [0.18, 0.04, 0], [0.32, 0.27, 0], 0.075); kit.ball(trunk, gold, 0.12, 0.39, 0.3, 0, 0.075, 0.065)
    kit.rod(trunk, '#fffaf0', [0.4, 0.36, 0], [0.62, 0.66, 0], 0.022); kit.ball(trunk, black, 0.014, 0.42, 0.33, 0.06)
    kit.tube(trunk, '#fff3d6', [[0.32, 0.4, 0], [0.22, 0.32, 0], [0.16, 0.18, 0], [0.08, 0.13, 0]], 0.045); kit.tube(trunk, '#fff3d6', [[-0.26, 0.05, 0], [-0.38, 0.08, 0], [-0.44, -0.1, 0]], 0.04)
    const hooves = [[-0.17, -1], [-0.17, 1], [0.17, 1], [0.17, -1]].map(([x, s]) => { const l = kit.live(trunk, x, -0.06, s * 0.07); kit.rod(l, gold, [0, 0, 0], [0, -0.3, 0], 0.033); kit.box(l, dark, 0.07, 0.05, 0.06, 0.01, -0.34, 0); return l })
    const loot = kit.live(trunk, 0.6, 0.72, 0); for (let i = 0; i < 3; i++) cod(loot, 0, 0.06, (i - 1) * 0.05, 1.25).rotation.z = 0.5 * (i - 1)
    const crate = kit.group(root, 1.5, G + 0.08, 2.72); kit.box(crate, oak, 0.5, 0.2, 0.36); for (let i = 0; i < 5; i++) cod(crate, -0.18 + i * 0.09, 0.42, 0.04 * (i % 2), 1).rotation.z = 0.25 * (i - 2)
    const RUN: [number, ...V3][] = [[0.9, 0, 0, 0], [1.5, 0.7, -0.63, 0.36], [3.4, 4.95, -0.63, 0.36], [3.9, 4.95, -0.63, 0.36], [5.8, 0.1, -0.63, 0.36], [6.5, 0, 0, 0]]
    const uniPose = (rear: number) => { trunk.rotation.z = 0.35 * rear; hooves[2].rotation.z = 1.1 * rear; hooves[3].rotation.z = 0.7 * rear; hooves[0].rotation.z = hooves[1].rotation.z = -0.35 * rear }
    secret('unicorn', perch, {
      seconds: 7.8,
      cues: [[0.2, () => sound.glide(500, 1100, { dur: 0.5, type: 'triangle' })], [1.45, () => { thud(48); sparks.burst(at(perch, 0.7, -0.95, 0.36), { n: 14, colors: ['#d9c7a6'] }) }], ...Array.from({ length: 12 }, (_, i): [number, () => void] => [(i < 6 ? 1.7 : 2.3) + i * 0.3, () => thud(62 + (i % 2) * 5, 0.13)]), [3.45, () => { sound.tune('79:.5 84:1', { bpm: 260, voice: 'glass' }); sparks.burst(at(root, 1.5, 1, 2.72), { colors: [tan, '#fff6df'] }) }], [6.5, () => { thud(45); sound.tune('67:.5 72:.5 76', { bpm: 240, voice: 'brass', vol: 0.08 }) }]],
      play(t) {
        const [x, y, z] = route(t, RUN), leap = hop(t, 0.9, 1.5) * 0.5 + hop(t, 5.8, 6.5) * 0.7, run = hold(t, 1.4, 1.6, 3.3, 3.5) + hold(t, 3.9, 4.1, 5.7, 5.9)
        uni.position.set(x, y + leap + run * 0.09 * Math.abs(Math.sin(t * 10)), z)
        // Turns round towards us, and goes home the other way.
        uni.rotation.y = -Math.PI * ramp(t, 3.55, 3.95) + Math.PI * ramp(t, 6.5, 6.9)
        uniPose(1 - ramp(t, 0.8, 1) + ramp(t, 6.4, 6.8) + 0.35 * boing(t, 0.15, 18, 4))
        if (run > 0) { hooves.forEach((h, i) => (h.rotation.z = run * 0.8 * Math.sin(t * 20 + (i > 1 ? 1.4 : 0) + (i % 2) * 0.6))); trunk.rotation.z = -0.1 * run * Math.cos(t * 20) - 0.7 * hop(t, 3.2, 3.7) }
        loot.visible = t > 3.45 && t < 7.6
        loot.rotation.z = 0.4 * Math.sin(t * 13) * run
      },
      idle(t) { uniPose(1 + 0.25 * Math.max(0, Math.sin(t * 1.3)) ** 6 * Math.sin(t * 14)) },
      focus: 0.31, look: [2.4, -0.3, 0.2], photo: 4.1,
    })

    // ---------- the house with its side off ----------
    const open = kit.live(root, 9.4, G, 1.1), red = '#b8402f', F = [0.06, 1.02, 1.98, 2.9], EDGE = [1.3, 1.1, 0.95, 0.35]
    open.rotation.y = -0.32 // turned a little, so that one can see in
    const gable: [number, number][] = [[-0.86, 0], [0.86, 0], [0.86, 2.9], [0, 3.62], [-0.86, 2.9]]
    kit.cut(open, red, gable, 0.08, 0, 0, 1.22); kit.cut(open, '#8f5b3a', gable, 0.08, 0, 0, -1.22)
    for (let i = 1; i < 11; i++) kit.box(open, '#9d3627', 1.725, 0.018, 0.03, 0, i * 0.27, 1.255)
    for (const f of [1, 2]) for (const x of [-0.42, 0.42]) { kit.box(open, '#fff8ec', 0.36, 0.5, 0.03, x, F[f] + 0.2, 1.26); kit.box(open, kit.window, 0.29, 0.42, 0.04, x, F[f] + 0.24, 1.265) }
    kit.box(open, '#fff8ec', 0.5, 0.72, 0.03, -0.4, 0, 1.26); kit.box(open, '#3f5f4c', 0.4, 0.66, 0.05, -0.4, 0, 1.265)
    kit.box(open, '#fff8ec', 0.4, 0.44, 0.03, 0, 2.86, 1.26); kit.box(open, '#3f5f4c', 0.32, 0.38, 0.05, 0, 2.88, 1.265); kit.box(open, dark, 0.09, 0.09, 0.5, 0, 3.36, 1.42)
    kit.box(open, '#7a4a30', 0.08, 2.9, 2.4, -0.82, 0, 0)
    for (const [f, c] of [[0, '#c9a06e'], [1, '#4f8a78'], [2, '#d9b45c'], [3, '#b98a5a']] as const) { if (f < 3) { kit.box(open, c, 0.02, 0.88, 2.36, -0.775, F[f], 0); for (const s of [-1, 1]) kit.box(open, c, 1.6, 0.88, 0.02, 0, F[f], s * 1.175) } kit.box(open, '#caa06c', EDGE[f] + 0.86, 0.07, 2.44, (EDGE[f] - 0.86) / 2, F[f] - 0.07, 0) }
    { const r = kit.box(open, tile, 1.2, 0.07, 2.62, -0.47, 3.2, 0); r.rotation.z = Math.atan2(0.72, 0.86) } // the other half of the roof is on holiday
    kit.box(open, dark, 0.08, 0.08, 2.5, 0, 3.52, 0)
    const ladder = (f: number, z: number, lean: number) => { const y = F[f], h = 1; for (const s of [-1, 1]) kit.rod(open, oak, [0.55 + s * 0.13, y, z - lean], [0.55 + s * 0.13, y + h, z], 0.022); for (let i = 1; i < 6; i++) kit.rod(open, oak, [0.42, y + i * 0.17, z - lean + (lean * i) / 6], [0.68, y + i * 0.17, z - lean + (lean * i) / 6], 0.016) }
    ladder(0, -1.05, -0.3); ladder(1, 1.05, 0.3)
    // Ground floor: goods. First: the office. Second: beds. Loft: fish.
    cask(open, -0.5, F[0], -0.3, 1.1); cask(open, -0.5, F[0], 0.1, 1.1); cask(open, -0.5, F[0] + 0.4, -0.1, 1); cask(open, 0.45, F[0], 0.02, 1.05)
    for (let i = 0; i < 7; i++) cod(open, -0.55, F[0] + 0.85, 0.42 + i * 0.09, 1.3)
    kit.box(open, '#7a4a30', 0.55, 0.4, 0.75, 0.05, F[1], 0.1); kit.box(open, '#fffaf0', 0.24, 0.03, 0.34, 0.17, F[1] + 0.4, 0.1).rotation.z = -0.1; kit.disk(open, '#f2c14e', 0.05, 0.06, 0.05, F[1] + 0.4, 0.38, 0.05, 10)
    kit.box(open, '#c23a2c', 0.24, 0.75, 0.5, -0.63, F[1], -0.7); for (const z of [-0.82, -0.58]) kit.box(open, '#f2c14e', 0.02, 0.6, 0.18, -0.5, F[1] + 0.08, z)
    kit.box(open, '#7d4c2c', 1.35, 0.2, 1.25, -0.1, F[2], -0.35); kit.box(open, '#f7f0df', 1.28, 0.07, 1.15, -0.08, F[2] + 0.19, -0.35)
    kit.box(open, '#5b7f9a', 0.92, 0.05, 1.3, -0.28, F[2] + 0.86, -0.35); for (const z of [-1, 0.3]) kit.box(open, '#5b7f9a', 0.92, 0.88, 0.05, -0.28, F[2], z)
    for (let i = 0; i < 9; i++) for (const x of [-0.25, 0.12]) cod(open, x, F[3] + 0.5 - (x < 0 ? 0.08 : 0), -0.98 + i * 0.24, 1.05)
    for (const x of [-0.25, 0.12]) kit.rod(open, oak, [x, F[3] + 0.48, -1.1], [x, F[3] + 0.48, 1.1], 0.018)
    // The lower floors stick out like drawers, and people stand near the edge.
    kit.halo(open, '#ffc878', 2, 0.5, 0.6, 0.2, { strength: 0.3 }); kit.halo(open, '#ffc878', 2, 0.5, 1.6, 0.2, { strength: 0.35 }); kit.halo(open, '#ffc878', 1.8, 0.5, 2.5, 0.2, { strength: 0.3 })
    const porter = kit.person(open, 0.42, F[0], 0.02, { coat: '#6d8f4a', hair: '#d9893a', size: 1.35, turn: 1.4 }), clerk = kit.person(open, 0.55, F[1], 0.12, { coat: '#7a5aa0', hair: '#e0b04a', size: 1.35, turn: 1.2 })
    const lads = ['#d8573c', '#e9b23b'].map((c, i) => kit.person(open, 0, 0, 0, { coat: c, hair: ['#4a2e1e', '#d9893a'][i], size: 1.25 }))
    const quilt = kit.live(open, 0, F[2] + 0.3, -0.2); kit.box(quilt, '#4d7fa8', 1.2, 0.16, 0.7, -0.04, 0, 0); kit.box(quilt, '#e8e2cf', 1.21, 0.165, 0.1, -0.04, 0, -0.3)
    const pack = kit.live(open); for (let i = 0; i < 5; i++) cod(pack, 0, 0.1, (i - 2) * 0.06, 1.25)
    const boss = hatted(open, 0.45, F[0], 1, { size: 1.4 }), zz = say('Zzz', 0.2, open, 0)
    zz.rotation.y = Math.PI / 2 - 0.5
    const ROUND: [number, ...V3][] = [[0.2, 1.05, F[0], 0.85], [0.9, 1.05, F[0], 0.85], [2.2, 1.05, F[0], -0.7], [3, 0.8, F[1], -0.9], [3.4, 0.88, F[1], -0.5], [4.5, 0.88, F[1], 0.75], [5.3, 0.75, F[2], 0.95], [6, 0.72, F[2], 0.7], [7, 0.72, F[2], 0.1], [7.5, 0.32, F[2] + 0.34, 0.12]]
    act('openhouse', open, {
      seconds: 12,
      cues: [[0.3, () => sound.tune('48:.5 48:.5', { bpm: 200, voice: 'wood', vol: 0.25 })], [0.9, () => sound.glide(300, 900, { dur: 0.2 })], ...[1.2, 1.6, 2, 3.6, 4, 4.4].map((s): [number, () => void] => [s, () => thud(43, 0.16)]), [3.1, () => sound.glide(300, 900, { dur: 0.2 })], [5.7, () => sound.tune('60:.5 60:.5 55', { bpm: 240, voice: 'brass', vol: 0.08 })], [6, () => sound.glide(400, 1200, { dur: 0.25 })], [7.5, () => thud(36, 0.3)], ...[8.1, 9.3, 10.5].map((s): [number, () => void] => [s, () => sound.glide(110, 70, { dur: 0.7, type: 'sawtooth', vol: 0.06 })]), [9.2, () => sound.tune('72:.4 76:.4 79:.6', { bpm: 220, voice: 'wood' })]],
      play(t) {
        const show = t > 0.2 && t < 11.7, p = route(t, ROUND), bed = ramp(t, 7, 7.5)
        // Everybody works while he looks, and stops when he has gone.
        const seen0 = hold(t, 0.8, 1, 2.6, 2.9), seen1 = hold(t, 3, 3.15, 5, 5.3), awake = ramp(t, 5.9, 6.3) * (1 - ramp(t, 11.3, 11.7))
        porter.g.position.set(lerp(0.5, 0.8, seen0), F[0] + lerp(0.25, 0, seen0) + 0.2 * hop(t, 0.8, 1.05), 0.02)
        porter.legL.rotation.x = porter.legR.rotation.x = -1.4 * (1 - seen0); porter.head.rotation.x = 0.6 * (1 - seen0)
        porter.armL.rotation.x = porter.armR.rotation.x = -(1.5 + 0.7 * Math.sin(t * 8)) * seen0
        pack.visible = seen0 > 0.3; pack.position.set(1.08, F[0] + 0.62 + 0.14 * Math.sin(t * 8) * seen0, 0.08)
        clerk.head.rotation.x = 0.75 * (1 - seen1); clerk.g.rotation.x = 0; clerk.g.rotation.y = lerp(1.2, -1.45, seen1); clerk.armR.rotation.x = -1.2 * seen1 - 0.5 * seen1 * Math.sin(t * 22); clerk.armL.rotation.x = -1 * seen1
        clerk.g.position.y = F[1] + 0.15 * hop(t, 3, 3.2)
        lads.forEach((l, i) => {
          const z = lerp(0.12, [0.85, 0.5][i], awake), x = lerp([-0.1, 0.35][i], [0.42, 0.78][i], awake)
          l.g.position.set(x, lerp(F[2] + 0.32, F[2], awake) + 0.3 * hop(t, 5.9, 6.3), z)
          l.g.rotation.set(lerp(-Math.PI / 2, 0, awake), awake * lerp(1.2, 2.4, ramp(t, 7, 7.6)), 0)
          l.armL.rotation.x = l.armR.rotation.x = -2.6 * hold(t, 6, 6.2, 6.8, 7.1); l.head.rotation.z = 0.25 * Math.sin(t * 2 + i * 2) * awake
          l.armR.rotation.z = 0.5 * hold(t, 8.6, 9, 10.8, 11.2)
          if (awake > 0.99) l.g.position.y += 0.05 * Math.abs(Math.sin(t * 9 + i)) * hold(t, 8.8, 9.2, 10.8, 11)
        })
        quilt.position.y = F[2] + 0.3 + 0.35 * hop(t, 5.9, 6.4) + 0.25 * hop(t, 8.2, 8.9) + 0.03 * Math.sin(t * 2.5)
        boss.g.visible = show; boss.g.position.set(...p)
        boss.g.scale.setScalar(1.4 * Math.max(0.01, pop(part(t, 0.2, 0.6)) * (1 - ramp(t, 11.3, 11.7))))
        const dir = heading(t, ROUND, t < 1 ? Math.PI : t < 5.9 ? 0 : Math.PI)
        boss.g.rotation.set(-Math.PI / 2 * bed, bed ? 0 : dir, 0)
        boss.walk(t * 9, show && t > 0.9 && t < 7 ? 0.6 : 0)
        boss.armR.rotation.x = -2.2 * hold(t, 5.6, 5.9, 6.6, 7) - 0.0001
        zz.visible = t > 7.8 && t < 11.3; zz.position.set(0.7, F[2] + 0.55 + 0.25 * ((t * 0.5) % 1), 0.1); zz.scale.setScalar(0.7 + 0.5 * ((t * 0.5) % 1))
        if (t === 0) { boss.armR.rotation.x = 0 }
      },
      focus: 0.24, look: [0.5, 1.95, 0],
    })

    // ---------- the alley, upstairs and downstairs ----------
    const AX = -0.42, deck = G + 1.02
    const lane = kit.live(root, 0.9, 0, 0), wood = '#9c7046'
    kit.box(lane, wood, 0.5, 0.07, 5.2, AX + 0.25, deck - 0.07, -2.5)
    for (let i = 0; i < 7; i++) { const z = -5.05 + i * 0.85; kit.box(lane, oak, 0.07, deck - G, 0.07, AX + 0.46, G, z); kit.box(lane, oak, 0.06, 0.42, 0.06, AX + 0.47, deck, z) }
    kit.box(lane, oak, 0.05, 0.05, 5.2, AX + 0.47, deck + 0.4, -2.5); kit.box(lane, oak, 0.04, 0.04, 5.2, AX + 0.47, deck + 0.2, -2.5)
    kit.box(lane, wood, 0.42, 0.06, 2.3, AX + 0.2, G + 1.72, -3.9); kit.box(lane, oak, 0.05, 0.05, 2.3, AX + 0.4, G + 1.98, -3.9); for (let i = 0; i < 4; i++) kit.box(lane, oak, 0.05, 0.28, 0.05, AX + 0.4, G + 1.74, -4.95 + i * 0.7)
    for (let i = 0; i < 8; i++) kit.box(lane, wood, 0.46, 0.05, 0.2, AX + 0.25, G + 0.08 + i * 0.125, -6.1 + i * 0.13) // the stairs
    for (const x of [AX + 0.02, AX + 0.48]) kit.rod(lane, oak, [x, G, -6.25], [x, deck, -5.1], 0.035)
    const lad = kit.person(lane, 0.3, G + 0.06, -6, { coat: '#6d8f4a', hair: '#d9893a', size: 1.3 }), tower = kit.live(lane); for (let i = 0; i < 9; i++) { const c = cod(tower, 0.19, i * 0.075, 0, 1.25); c.rotation.z = Math.PI / 2; c.rotation.y = 0.35 * (dice(i) - 0.5) }
    const push = kit.live(lane, 0.45, G + 0.06, 1.5), wife = kit.person(push, 0, 0, 0.62, { coat: '#3b6ea1', hair: '#e8ddc8', size: 1.3, turn: Math.PI })
    kit.cone(wife.g, '#3b6ea1', 0.17, 0.3, 0, 0, 0); kit.box(push, oak, 0.62, 0.09, 0.8, 0, 0.24, -0.05); for (const s of [-1, 1]) { kit.disk(push, dark, 0.2, 0.05, s * 0.33 + 0.025, 0.2, -0.05, 0.2, 14).rotation.z = Math.PI / 2; kit.rod(push, oak, [s * 0.2, 0.3, 0.3], [s * 0.15, 0.48, 0.6], 0.02) }
    for (const x of [-0.17, 0.17]) cask(push, x, 0.33, -0.25, 0.75)
    const WALK: [number, ...V3][] = [[0.2, 0.45, G + 0.06, -6.3], [2, 0.45, G + 0.06, -4.95], [3.1, 0.45, G + 0.06, -4.95], [4.2, 0.45, G + 0.06, -6.2], [4.5, AX + 0.25, G + 0.06, -6.2], [5.7, AX + 0.25, deck, -5], [7.1, AX + 0.25, deck, -4.15], [11, AX + 0.25, deck, -4.15]]
    act('alley', lane, {
      seconds: 11,
      cues: [[2, () => sound.tune('55:.5 55:.5', { bpm: 260, voice: 'brass', vol: 0.09 })], [2.6, () => sound.tune('48:.5 48:.5', { bpm: 260, voice: 'brass', vol: 0.09 })], ...[4.7, 5, 5.3, 5.6].map((s, i): [number, () => void] => [s, () => thud(50 + i * 3)]), [7.4, () => sound.glide(600, 1000, { dur: 0.3, vol: 0.05 })], [8.1, () => sound.glide(900, 250, { dur: 0.5 })], [8.55, () => { thud(36, 0.3); sparks.burst(at(push, 0, 0.6, 0.05), { n: 26, colors: [tan, '#fff6df'], up: 2 }) }], [9, () => sound.tune('67:.5 72', { bpm: 240, voice: 'wood', vol: 0.16 })]],
      play(t) {
        const live = t > 0.15 && t < 10.8, p = route(t, WALK), end = 1 - ramp(t, 10.4, 10.75)
        lad.g.visible = tower.visible = push.visible = live
        lad.g.position.set(...p)
        lad.g.rotation.y = t > 2 && t < 3.1 ? 0.35 * Math.sin(t * 6) : t < 7.1 ? heading(t, WALK) : ramp(t, 7.1, 7.5) * 1.45
        const go = t < 2 || (t > 3.1 && t < 7.1)
        lad.walk(t * 10, go ? 0.6 : 0)
        const drop = part(t, 8.1, 8.55) ** 2, held = 1 - ramp(t, 8.05, 8.15)
        lad.armL.rotation.x = lad.armR.rotation.x = -2.8 * held - 0.001
        lad.armL.rotation.z = -1.1 * hold(t, 9, 9.2, 9.8, 10.1); lad.armR.rotation.z = -lad.armL.rotation.z
        // The fish ride on his head, and then take the short way down.
        const halt = -3.95, cz = t < 2 ? lerp(1.4, halt, ramp(t, 0.2, 2)) : t < 8.9 ? lerp(halt, -4.25, ramp(t, 4.7, 7)) : lerp(-4.25, -5.9, ramp(t, 8.9, 10.7))
        push.position.z = cz; wife.walk(t * 10, t < 2 || t > 8.9 ? 0.5 : 0); wife.armL.rotation.x = wife.armR.rotation.x = -1.2; wife.head.rotation.x = -0.6 * hold(t, 5.6, 6, 8.3, 8.6); wife.head.rotation.y = 0.4 * Math.sin(t * 9) * hold(t, 2.1, 2.3, 2.9, 3.1)
        const landed = drop >= 1
        tower.position.set(landed ? 0.45 : lerp(p[0], 0.45, drop), landed ? G + 0.42 + 0.1 * boing(t, 8.55, 18, 6) : lerp(p[1] + 0.8, G + 0.42, drop), landed ? cz + 0.12 : lerp(p[2], cz + 0.12, drop))
        tower.rotation.z = go ? 0.12 * Math.sin(t * 7) : 0; tower.rotation.y = lerp(lad.g.rotation.y, 0, drop)
        for (const o of [lad.g, push]) o.scale.setScalar((o === push ? 1 : 1.3) * Math.max(0.01, end)); tower.scale.setScalar(Math.max(0.01, end))
      },
      focus: 0.24, look: [0.3, 1.25, -4.6],
    })

    // ---------- the grey roof ----------
    const steps = Math.atan2(1.34 * 0.7, 0.67), patch = kit.live(back, 0, G + 1.75 + 0.938, 0), slate = '#a9b4ba'
    const bare = kit.live(patch); for (let i = 0; i < 7; i++) { const b = kit.box(bare, '#d9b27a', 1.2, 0.05, 0.07, 0.35, -0.42, -1.05 + i * 0.35); b.rotation.z = -steps } for (const k of [0.25, 0.7]) kit.box(bare, '#c79c63', 0.06, 0.05, 2.35, k * 0.72 + 0.03, -k * 1.0 + 0.09, 0)
    const sheets = Array.from({ length: 6 }, (_, i) => {
      const s = kit.live(patch), row = i % 2, col = Math.floor(i / 2), g = kit.group(s); g.rotation.z = -steps
      kit.box(g, i % 3 ? slate : '#98a5ac', 0.6, 0.035, 0.8); for (let k = 0; k < 5; k++) kit.box(g, '#8896a0', 0.6, 0.05, 0.05, 0, 0, -0.32 + k * 0.16)
      return { s, x: row ? 0.21 : 0.56, y: row ? -0.12 : -0.61, z: -0.78 + col * 0.78, order: col * 2 + row }
    })
    const crew = [['#4f6f8f', 0.45, -0.38, 1.35], ['#8a6a4c', 0.52, -0.55, -1.3]].map(([c, x, y, z]) => kit.person(patch, x as number, y as number, z as number, { coat: c as string, hat: '#5a5048', size: 1.25, turn: (z as number) > 0 ? Math.PI : 0 }))
    const bringer = kit.person(patch, 1.25, -2.6, 0, { coat: '#a24c4c', hair: '#6d4630', size: 1.3, turn: -Math.PI / 2 }), tray = kit.live(patch)
    kit.box(tray, slate, 0.5, 0.04, 0.6)
    const flame = kit.live(patch, 0.92, -0.9, 0.05); kit.box(flame, dark, 0.16, 0.03, 0.16, 0, -0.03, 0); kit.disk(flame, '#fff6df', 0.05, 0.16); kit.ball(flame, kit.lit('#ffc04d'), 0.045, 0, 0.22, 0, 0.08); kit.halo(flame, '#ffc06a', 1.1, 0, 0.22, 0, { always: true, strength: 0.5 })
    secret('roof', patch, {
      seconds: 9, solo: true, // people died here, and it blocks the alley
      cues: [...[0, 1, 2, 3, 4, 5].flatMap((i): [number, () => void][] => [[1.35 + i * 0.9, () => thud(74, 0.12)], [1.5 + i * 0.9, () => thud(76, 0.12)], [1.65 + i * 0.9, () => thud(74, 0.12)]]), [7, () => sound.note(60, { dur: 3, vol: 0.12 })], [8, () => sound.note(55, { dur: 2, vol: 0.1 })]],
      play(t) {
        const on = t > 0
        bare.visible = on && t < 6.9
        sheets.forEach(({ s, x, y, z, order }) => {
          const a = 0.6 + order * 0.9, k = ramp(t, a, a + 0.7)
          s.visible = !on || t > a
          s.position.set(on ? lerp(1.15, x, k) : x, on ? lerp(-1.4, y, k) + 0.45 * hop(t, a, a + 0.7) : y, on ? lerp(0.2, z, k) : z)
          s.rotation.z = on ? 0.5 * (1 - k) : 0
        })
        crew.forEach((c, i) => { c.g.visible = t > 0.1 && t < 8.7; const hit = Math.max(0, Math.sin(((t - 1.2) * TAU) / 0.3)) * (t > 1.2 && t < 6.4 && (t - 0.6) % 0.9 > 0.6 ? 1 : 0); c.armR.rotation.x = -1.1 - hit; c.armL.rotation.x = -0.7; c.g.rotation.x = 0.25 * (1 - ramp(t, 6.6, 7.1)); c.head.rotation.x = 0; if (t > 6.6) { c.armL.rotation.x = c.armR.rotation.x = 0; c.head.rotation.x = 0.45 * ramp(t, 6.8, 7.4) } c.g.rotation.y = (i ? 0 : Math.PI) + (i ? 1 : -1) * 0.9 * ramp(t, 6.6, 7.2) })
        bringer.g.visible = t > 0.1 && t < 8.7; bringer.armL.rotation.x = bringer.armR.rotation.x = -2.5 * (1 - ramp(t, 6.3, 6.8)); bringer.head.rotation.x = -0.4 + 0.8 * ramp(t, 6.8, 7.4)
        tray.visible = t > 0.1 && t < 5.3 && (t - 0.6 + 0.9) % 0.9 > 0.25; tray.position.set(1.15, -1.62, 0)
        flame.visible = t > 6.8
        flame.scale.setScalar(Math.max(0.01, pop(part(t, 6.8, 7.2)) * (1 - ramp(t, 8.7, 9))))
      },
      focus: 0.25, look: [0.6, -0.7, 0], photo: 4,
    })

    // ---------- the warm rooms ----------
    const hall = kit.live(root, -3.8, TY, -8.2), log = '#8a5f3c'
    kit.box(hall, '#caa06c', 2.7, 0.06, 1.8, 0, 0, 0)
    for (let i = 0; i < 6; i++) { const c = i % 2 ? log : '#7b5434'; kit.box(hall, c, 2.8, 0.17, 0.12, 0, i * 0.17, -0.9); for (const s of [-1, 1]) kit.box(hall, c, 0.12, 0.17, 1.9, s * 1.35, i * 0.17, 0); for (const s of [-1, 1]) kit.box(hall, c, s < 0 ? 1.55 : 0.75, 0.17, 0.12, s < 0 ? -0.62 : 1.02, i * 0.17, 0.9) }
    for (const x of [-1, -0.35]) { kit.box(hall, '#fff8ec', 0.36, 0.42, 0.03, x, 0.32, 0.97); kit.box(hall, kit.window, 0.28, 0.34, 0.05, x, 0.36, 0.97) }
    kit.box(hall, '#7a4a30', 1.7, 0.08, 0.42, -0.25, 0.3, 0); kit.box(hall, stone, 0.5, 0.3, 0.5, 1, 0.06, -0.5)
    for (const x of [-0.8, -0.25, 0.3]) { kit.disk(hall, '#e9dcc0', 0.1, 0.02, x, 0.39, 0); kit.ball(hall, '#b5603a', 0.07, x, 0.42, 0, 0.03, 0.03) }
    const roof = kit.live(hall, 0, 1.02, -0.9)
    kit.cut(roof, tile, [[-1.08, 0], [1.08, 0], [0, 0.72]], 2.95, 0, 0, 0.9).rotation.y = Math.PI / 2
    const fire = kit.live(hall, 1, 0.36, -0.5); for (const [x, h, c] of [[-0.1, 0.3, '#ff8a2c'], [0.1, 0.34, '#ff6a2c'], [0, 0.46, '#ffc04d']] as const) kit.cone(fire, kit.lit(c), 0.1, h, x, 0, c === '#ffc04d' ? 0.08 : 0, 7)
    const guests = ['#3b4f6b', '#6b3f3b', '#4b5f43', '#5b4668'].map((c, i) => hatted(hall, 0, 0, 0, { coat: c, size: 1.25, hair: ['#e0b04a', '#6d4630', '#d9893a', '#4a2e1e'][i] }))
    const cups = guests.map((m) => { const g = kit.live(m.armR, 0.03, -0.17, 0.03); g.rotation.x = 1.5; kit.disk(g, '#c98f3e', 0.05, 0.1, 0, 0, 0, 0.05, 10); kit.disk(g, '#fffaf0', 0.052, 0.03, 0, 0.1, 0, 0.05, 10); return g })
    const seats: V3[] = [[-0.85, 0.06, -0.36], [-0.3, 0.06, -0.36], [0.25, 0.06, -0.36], [0.72, 0.06, 0.1]]
    act('schotstue', hall, {
      seconds: 11,
      cues: [[0.4, () => sound.hiss({ from: 700, to: 1600, dur: 2, vol: 0.12 })], ...[0.6, 1, 1.4, 1.8].map((s): [number, () => void] => [s, () => sound.tune('88:.2 88:.2 88:.2 88:.2', { bpm: 420, voice: 'wood', vol: 0.05 })]), [4, () => sound.glide(200, 700, { dur: 0.6 })], [4.6, () => sound.hiss({ from: 400, to: 900, dur: 1, vol: 0.1 })], [5.6, () => sound.tune('60 64 67 72:2 67 72:2 67 64 60:2', { bpm: 240, voice: 'brass', vol: 0.08 })], ...[6.2, 7.6].map((s): [number, () => void] => [s, () => { sound.note(88, { voice: 'glass' }); sparks.burst(at(hall, 0, 1.1, 0.1), { n: 18, colors: ['#fffaf0', '#ffd76a'], up: 1.4 }) }]), [10.2, () => thud(40, 0.3)]],
      play(t) {
        // Outside they shiver. Then the lid comes off.
        const lid = hold(t, 3.9, 4.6, 9.7, 10.3)
        roof.rotation.x = -1.25 * lid; roof.position.y = 1.02 + 0.15 * lid
        fire.visible = t > 3.8 && t < 10.3; fire.scale.y = 1 + 0.2 * Math.sin(t * 17); fire.scale.x = 1 + 0.1 * Math.sin(t * 23)
        guests.forEach((m, i) => {
          const s = 0.3 + i * 0.35, W: [number, ...V3][] = [[s, -2.3 - i * 0.12, 0.03, 1.75], [s + 1.6, 0.45, 0.03, 1.6], [s + 2, 0.45, 0.06, 0.8], [s + 2.5, ...seats[i]]]
          m.g.visible = t > s - 0.1 && t < 10.3
          m.g.position.set(...route(t, W))
          const cold = 1 - ramp(t, 3.8, 4.4), sat = t > s + 2.5, party = hold(t, 5.4, 5.8, 9.3, 9.7)
          m.g.position.x += 0.018 * Math.sin(t * 55 + i) * cold; m.g.position.y += party * 0.07 * Math.abs(Math.sin(t * 6.3))
          m.g.rotation.y = sat ? (i === 3 ? -0.3 : 0.25) : heading(t, W, 0)
          m.walk(t * 11, sat ? 0 : 0.6)
          if (cold > 0.5) { m.armL.rotation.x = m.armR.rotation.x = -1.25; m.armL.rotation.z = 0.5; m.armR.rotation.z = -0.5 }
          else { m.armL.rotation.set(0, 0, 0); m.armR.rotation.set(-1.4 * party - 0.7 * party * Math.max(0, Math.sin(t * 3.1)), 0, 0) }
          m.g.rotation.z = 0.12 * party * Math.sin(t * 3.1); cups[i].visible = t > 5
        })
      },
      focus: 0.25, look: [-0.2, 0.7, 0.3],
    })

    // ---------- the smoke game ----------
    const flue = kit.live(root, -1.65, TY, -8.4), brick = '#a4634c', TOP = 2.05
    for (let i = 0; i < 8; i++) kit.box(flue, i % 2 ? brick : '#94563f', 0.72 - i * 0.01, 0.26, 0.72 - i * 0.01, 0, i * 0.255, 0)
    kit.box(flue, '#7d4a38', 0.86, 0.12, 0.86, 0, TOP - 0.06, 0); kit.box(flue, '#2b2226', 0.5, 0.02, 0.5, 0, TOP + 0.055, 0)
    kit.box(flue, '#2b2226', 0.4, 0.34, 0.04, 0, 0, 0.36); kit.ball(flue, kit.lit('#ff8a2c'), 0.13, 0, 0.1, 0.36, 0.1, 0.05)
    // A platform for the older men, and a pole with a pulley.
    kit.box(flue, wood, 0.75, 0.07, 0.8, -0.85, TOP - 0.45, 0.05); for (const x of [-1.16, -0.54]) for (const z of [-0.28, 0.38]) kit.rod(flue, oak, [x, 0, z], [x, TOP - 0.42, z], 0.035)
    kit.rod(flue, dark, [-0.52, TOP - 0.4, -0.3], [-0.52, TOP + 1.35, -0.3], 0.04); kit.rod(flue, dark, [-0.62, TOP + 1.3, -0.33], [0.1, TOP + 1.3, 0.03], 0.035)
    const rope = kit.live(flue, 0, TOP + 1.3, 0); kit.rod(rope, '#efe2c0', [0, 0, 0], [0, -1, 0], 0.016)
    const boy = kit.live(flue), clean = kit.person(boy, 0, 0, 0, { coat: '#d8a03c', hair: '#d9893a', size: 1.35, turn: 0.55 }), sooty = kit.person(boy, 0, 0, 0, { coat: '#3a3338', trousers: '#2b2628', skin: '#5a4a48', hair: '#1f1a1c', size: 1.35, turn: 0.55 })
    for (const s of [-1, 1]) kit.ball(sooty.head, '#ffffff', 0.024, s * 0.034, 0.075, 0.073)
    const judge = hatted(flue, -0.85, TOP - 0.38, 0.08, { size: 1.4, turn: 0.9 }), ask = say('?', 0.4, flue, 0)
    const puffs = Array.from({ length: 7 }, () => { const g = kit.live(flue); kit.ball(g, '#8d8a90', 0.2); return g })
    const smoke = (t: number, much: number) => puffs.forEach((p, i) => { const k = (t * 0.33 + i / 7) % 1; p.position.set(0.25 * Math.sin(i * 2.4 + t) * k + 0.5 * k * k, TOP + 0.1 + k * (1.1 + 0.5 * much), 0.2 * Math.cos(i * 3.1) * k); p.scale.setScalar(Math.max(0.01, (0.35 + 0.9 * k) * Math.sin(Math.PI * Math.min(1, k * 1.05)) * (0.7 + 0.8 * much))) })
    const cough = (s: number): [number, () => void] => [s, () => { sound.hiss({ from: 700, to: 300, dur: 0.16, vol: 0.3 }); sparks.burst(at(flue, 0, TOP + 0.15, 0), { n: 14, colors: ['#4a4548', '#8d8a90'], up: 2.2, speed: 0.7, gravity: 1.5, size: 0.1 }) }]
    secret('smoke', flue, {
      seconds: 9.8,
      cues: [[0.9, () => sound.glide(700, 250, { dur: 1.1 })], [2.5, () => sound.tune('55:.5 57:.5 62', { bpm: 200, voice: 'brass', vol: 0.09 })], cough(3.4), cough(3.75), cough(4.1), [4.6, () => sound.tune('55:.5 57:.5 62', { bpm: 200, voice: 'brass', vol: 0.09 })], cough(5.3), cough(5.6), [6.1, () => sound.glide(250, 800, { dur: 0.7 })], [7, () => sound.tune('67:.5 67:.5 69 67 72 71:2', { bpm: 230, voice: 'organ', vol: 0.12 })], [8.9, () => sound.found()]],
      play(t) {
        const down = ramp(t, 1, 2) * (1 - ramp(t, 6.1, 6.9)), y = lerp(TOP + 0.55, TOP - 0.85, down)
        boy.visible = rope.visible = t > 0.3 && t < 9.6; judge.g.visible = t > 0.2 && t < 9.6
        boy.position.y = y; rope.scale.y = Math.max(0.05, TOP + 1.3 - (y + 0.55)); boy.rotation.y = 0.3 * Math.sin(t * 2.2) * (1 - down); boy.rotation.z = 0.08 * Math.sin(t * 4)
        clean.g.visible = t < 3; sooty.g.visible = t >= 3
        clean.legL.rotation.x = 0.7 * Math.sin(t * 13); clean.legR.rotation.x = -clean.legL.rotation.x
        const sing = hold(t, 6.9, 7.2, 8.8, 9.2)
        for (const p of [clean, sooty]) { p.armL.rotation.z = -2.7 + 1 * sing + 0.3 * sing * Math.sin(t * 7); p.armR.rotation.z = -p.armL.rotation.z }
        sooty.head.rotation.x = -0.35 * sing
        smoke(t, hold(t, 1.8, 2.4, 5.8, 6.3))
        ask.visible = (t > 2.4 && t < 3.3) || (t > 4.5 && t < 5.2); ask.position.set(-0.75, TOP + 0.75, 0.25); ask.rotation.y = 0.6; ask.scale.setScalar(1 + 0.15 * Math.sin(t * 9))
        judge.armR.rotation.x = -1.5 * hold(t, 2.4, 2.6, 5.8, 6.1); judge.armL.rotation.z = -2.6 * sing * Math.abs(Math.sin(t * 7)); judge.armR.rotation.z = 2.6 * sing * Math.abs(Math.sin(t * 7)); judge.head.rotation.x = 0.25 * hold(t, 2.4, 2.6, 5.8, 6.1)
      },
      idle(t) { smoke(t, 0.25) },
      focus: 0.25, look: [-0.25, 2.75, 0], photo: 7.8,
    })

    // ---------- the stone cellar, and the wooden shed beside it ----------
    const vault = kit.live(root, 4.9, G, -4.2)
    kit.box(vault, stone, 1.5, 1.15, 1.25); for (let i = 0; i < 22; i++) { const s = i % 2; kit.box(vault, i % 3 ? '#bdb9ae' : '#8f8d85', s ? 0.02 : 0.27, 0.14, s ? 0.27 : 0.02, s ? 0.755 : -0.6 + 1.2 * dice(i, 1), 0.08 + 0.9 * dice(i, 2), s ? -0.45 + 0.9 * dice(i, 3) : 0.63) }
    kit.cut(vault, '#6a6d74', [[-0.72, 0], [0.72, 0], [0, 0.5]], 1.62, 0, 1.15, 0).rotation.y = Math.PI / 2
    kit.box(vault, '#1f1b1f', 0.52, 0.72, 0.03, -0.1, 0, 0.625)
    const iron = kit.live(vault, -0.37, 0, 0.65); kit.box(iron, '#4d5560', 0.54, 0.74, 0.05, 0.27, 0, 0); for (const y of [0.15, 0.5]) kit.box(iron, '#2f353d', 0.5, 0.05, 0.07, 0.27, y, 0)
    const SX = -1.5, shed = kit.live(vault, SX, 0, 0.05); kit.house(shed, '#c98a45', 0, 0, { w: 0.85, d: 1, h: 0.8, chimney: false, roof: tile }); shed.rotation.z = 0
    const ash = kit.live(vault, SX, 0, 0.05); kit.box(ash, '#3a3236', 0.8, 0.05, 0.95); for (const [x, z, a] of [[-0.25, -0.2, 0.4], [0.2, 0.2, -0.5], [0, 0.35, 1]]) kit.box(ash, '#2b2528', 0.08, 0.3, 0.08, x, 0, z).rotation.z = a
    const blaze = Array.from({ length: 6 }, (_, i) => { const g = kit.live(vault, SX + (i % 3 - 1) * 0.3, 0, i < 3 ? 0.62 : -0.1); kit.cone(g, kit.lit('#ff6a2c'), 0.25, 1.15 + 0.3 * dice(i), 0, 0, 0, 7); kit.cone(g, kit.lit('#ffc04d'), 0.15, 0.75, 0, 0, 0.12, 7); return g })
    const saver = hatted(vault, 0, 0, 0, { size: 1.35 }), saved = kit.live(vault), smith = kit.person(vault, SX - 0.15, 0, 1.05, { coat: '#6d8f4a', hair: '#d9893a', size: 1.35, turn: 2.6 })
    chest(saved, 0, 0, 0); for (let i = 0; i < 4; i++) { const c = cod(saved, -0.14 + i * 0.1, 0.42, 0.02, 1); c.rotation.z = 0.2 * (i - 1.5) }
    const SAVE: [number, ...V3][] = [[0.2, -2.1, 0, 1.75], [1.5, -0.1, 0, 1.35], [2, -0.1, 0, 0.35], [5.4, -0.1, 0, 0.35], [6, -0.05, 0, 1.05], [10, -0.05, 0, 1.05]]
    secret('cellar', vault, {
      seconds: 10,
      cues: [...[0.1, 0.45, 0.8, 1.15].map((s): [number, () => void] => [s, () => sound.note(81, { vol: 0.13 })]), [2.3, () => thud(33, 0.35)], [2.1, () => sound.hiss({ from: 500, to: 1500, dur: 2.8, vol: 0.25 })], [5.2, () => sound.glide(200, 320, { dur: 0.4, type: 'sawtooth', vol: 0.05 })], [6.1, () => { sound.tune('72:.5 76:.5 79', { bpm: 240, voice: 'glass' }); sparks.burst(at(saved, 0, 0.4, 0), { n: 14 }) }], ...[7, 7.25, 7.5].map((s): [number, () => void] => [s, () => thud(70)]), [7.8, () => { sound.glide(300, 900, { dur: 0.3 }); sparks.burst(at(vault, SX, 0.4, 0.6), { colors: ['#d9b27a', '#fff6df'] }) }]],
      play(t) {
        const shut = 1 - hold(t, 1.1, 1.5, 2, 2.3) - hold(t, 5.1, 5.5, 8.9, 9.4), p = route(t, SAVE)
        iron.rotation.y = -1.9 * (1 - shut)
        saver.g.visible = saved.visible = (t > 0.2 && t < 2.2) || (t > 5.2 && t < 9.3)
        saver.g.position.set(...p); saver.g.rotation.y = t < 2.4 ? heading(t, SAVE, Math.PI) : 0.3; saver.walk(t * 13, t < 2 || (t > 5.4 && t < 6) ? 0.8 : 0)
        saver.armL.rotation.x = saver.armR.rotation.x = -1.3; saver.head.rotation.y = 0.9 * hold(t, 6.6, 6.9, 8.4, 8.8)
        const out = ramp(t, 6, 6.3); saved.position.set(p[0] + 0.3 * Math.sin(saver.g.rotation.y) * (1 - out) - 0.62 * out, 0.3 * (1 - out), p[2] + 0.3 * Math.cos(saver.g.rotation.y) * (1 - out) + 0.1 * out)
        // It burns, and is built again exactly as it was.
        const burn = ramp(t, 3, 4.6), again = part(t, 7.7, 8.2)
        shed.visible = t < 4.6 || t > 7.7; shed.scale.set(1, Math.max(0.02, t < 6 ? 1 - 0.95 * burn : pop(again)), 1)
        ash.visible = t > 3.2 && t < 7.8
        const heat = hold(t, 2.1, 2.9, 4.5, 5.2)
        blaze.forEach((b, i) => { b.visible = heat > 0.01; b.scale.set(0.6 + 0.5 * heat, Math.max(0.01, heat * (0.95 + 0.25 * Math.sin(t * 14 + i * 2))), 0.6 + 0.5 * heat) })
        smith.g.visible = t > 6.5 && t < 9.7; smith.armR.rotation.x = -1.3 - Math.sin(t * 25) * hold(t, 6.7, 6.9, 7.6, 7.7); smith.armL.rotation.z = -2.6 * hold(t, 8, 8.2, 9.2, 9.5)
      },
      focus: 0.22, look: [-0.7, 0.75, 0.3], photo: 3.6,
    })

    // ---------- the dig ----------
    const dig = kit.live(root, -8.2, G, 0.7)
    kit.box(dig, '#8a6a4c', 2.3, 0.1, 1.7); kit.box(dig, '#5b4436', 2, 0.03, 1.4, 0, 0.09, 0); kit.box(dig, '#6f5644', 1, 0.05, 1.4, -0.5, 0.1, 0)
    for (const [x, z, a] of [[-0.6, -0.4, 0.1], [0.4, -0.45, -0.1], [0.65, 0.35, 0.3]]) kit.box(dig, '#3d2e26', 0.75, 0.08, 0.13, x, 0.1, z).rotation.y = a
    for (const [x, z] of [[-1.1, -0.8], [1.1, -0.8], [1.1, 0.8], [-1.1, 0.8], [0, 0.8], [0, -0.8]]) kit.rod(dig, '#fff6df', [x, 0, z], [x, 0.4, z], 0.025)
    for (const [a, b] of [[[-1.1, -0.8], [1.1, -0.8]], [[1.1, -0.8], [1.1, 0.8]], [[-1.1, 0.8], [-1.1, -0.8]]]) kit.rod(dig, '#e4553d', [a[0], 0.36, a[1]], [b[0], 0.36, b[1]], 0.014)
    kit.cone(dig, '#6b5040', 0.45, 0.36, -1.5, 0, -0.5); kit.disk(dig, '#d8573c', 0.11, 0.2, -0.85, 0.1, 0.35, 0.14, 12)
    const finder = kit.person(dig, -0.35, 0.12, 0.3, { coat: '#f0a03a', trousers: '#4d6076', hat: '#f6d34a', hair: '#6d4630', size: 1.3, turn: 0.9 })
    const stick = kit.live(dig, 0.2, 0.15, 0.3); kit.box(stick, '#c08a55', 0.13, 1.1, 0.13)
    // Thorir's own name, in runes.
    const letters: [number, number, number, number][][] = [[[0, 0, 0, 1], [0, 0.8, 0.35, 0.55], [0.35, 0.55, 0, 0.3]], [[0, 0, 0, 1], [0, 1, 0.35, 0]], [[0, 0, 0, 1], [0, 1, 0.35, 0.75], [0.35, 0.75, 0, 0.5], [0, 0.5, 0.35, 0]], [[0, 0, 0, 1]], [[0, 0, 0, 1], [0, 0.4, 0.25, 0], [0, 0.4, -0.25, 0]]]
    letters.forEach((l, i) => l.forEach(([a, b, c, d]) => kit.rod(stick, '#3a2418', [(b - 0.5) * 0.085, 0.95 - i * 0.18 - a * 0.25, 0.066], [(d - 0.5) * 0.085, 0.95 - i * 0.18 - c * 0.25, 0.066], 0.011)))
    const ghost = '#cfe6ee', thorir = kit.person(dig, 0.75, 0, -0.1, { coat: ghost, trousers: '#a9ccd8', skin: '#e6f3f6', hair: '#b7d8e2', size: 1.75, turn: 0.55 })
    kit.ball(thorir.head, '#b7d8e2', 0.06, 0, 0.01, 0.055, 0.08, 0.035)
    const mug = kit.live(thorir.armR, 0.03, -0.17, 0.02); kit.disk(mug, '#8fb9c6', 0.07, 0.15, 0, -0.03, 0.03, 0.07, 12); kit.ring(mug, '#8fb9c6', 0.045, 0.014, 0.08, 0.05, 0.03)
    const bones = kit.live(thorir.armL, -0.03, -0.18, 0.03); kit.rod(bones, '#ffffff', [0, 0.02, 0], [0, -0.3, 0], 0.012); for (let i = 0; i < 4; i++) kit.rod(bones, '#ffffff', [-0.06 + i * 0.008, -0.07 - i * 0.05, 0], [0.06 - i * 0.008, -0.07 - i * 0.05, 0], 0.009); kit.ball(bones, '#ffffff', 0.045, 0, -0.33, 0)
    const mitts = [thorir.armL, thorir.armR].map((a, i) => { const g = kit.live(a, (i ? 1 : -1) * 0.03, -0.16, 0); kit.ball(g, '#e4452f', 0.055, 0, 0, 0, 0.07); kit.disk(g, '#fff6df', 0.045, 0.03, 0, 0.04, 0, 0.045, 10); return g })
    const gift = kit.live(dig); for (const s of [-1, 1]) { kit.ball(gift, '#e4452f', 0.075, s * 0.08, 0, 0, 0.1); kit.disk(gift, '#fff6df', 0.06, 0.04, s * 0.08, 0.06, 0, 0.06, 10) }
    const drop = kit.live(dig); kit.ball(drop, '#e2a63c', 0.05, 0, 0, 0, 0.07)
    secret('beer', dig, {
      seconds: 11,
      cues: [[0.2, () => sound.hiss({ from: 900, to: 500, dur: 0.4 })], [1.3, () => { sound.glide(300, 900, { dur: 0.4 }); sparks.burst(at(dig, 0.2, 0.4, 0.3), { n: 20, colors: ['#6f5644', '#8a6a4c'] }) }], [2.4, () => sound.tune('57:.7 64:.7 62:.7 57:1.5', { bpm: 170, voice: 'organ', vol: 0.1 })], [4.5, () => sound.note(96, { voice: 'glass', vol: 0.12 })], [5.6, () => sound.tune('60:.6 59:.6 58:1.4', { bpm: 170, voice: 'brass', vol: 0.07 })], [7.8, () => { sound.found(); sparks.burst(at(dig, 0.8, 1, 0.2), { n: 16 }) }]],
      play(t) {
        const rise = ramp(t, 0.9, 1.6) * (1 - ramp(t, 10.3, 10.8)), big = 1 + 0.35 * rise
        stick.position.set(0.2 - 0.05 * rise, 0.15 - 0.72 * (1 - rise), 0.45); stick.scale.setScalar(big); stick.rotation.set(0, 0.6 * rise, lerp(0.35, 0.06 * Math.sin(t * 2), rise))
        finder.g.rotation.y = 0.9; finder.armR.rotation.x = -1 - 0.4 * Math.sin(t * 16) * (t > 0 && t < 1 ? 1 : 0); finder.armL.rotation.x = -0.7; finder.g.rotation.x = 0.35 * (1 - rise)
        const look = hold(t, 2.4, 2.8, 10, 10.4); finder.g.rotation.y = 0.9 + 0.7 * look; finder.head.rotation.x = -0.35 * look
        const up = hold(t, 2.3, 3.1, 9.7, 10.5); thorir.g.visible = up > 0.01; thorir.g.position.y = lerp(-0.95, 0.14, up); thorir.g.position.x = 0.75 + 0.04 * Math.sin(t * 1.7); thorir.g.scale.setScalar(1.75 * lerp(0.6, 1, up))
        const mugUp = hold(t, 3.4, 3.8, 5.1, 5.4), fishUp = hold(t, 5.4, 5.8, 6.7, 7), cold = hold(t, 6.8, 7, 7.5, 7.7), glad = hold(t, 7.9, 8.2, 9.6, 9.9)
        thorir.armR.rotation.set(-1.5 * mugUp - 1.2 * cold, 0, -0.35 * cold + 2.5 * glad + 0.35 * glad * Math.sin(t * 12)); mug.rotation.z = Math.PI * hold(t, 4, 4.3, 4.9, 5.1); mug.rotation.x = 1.5 * mugUp; mug.visible = bones.visible = t < 7
        thorir.armL.rotation.set(-1.5 * fishUp - 1.2 * cold, 0, 0.35 * cold - 2.5 * glad - 0.35 * glad * Math.sin(t * 12)); bones.rotation.x = 1.5 * fishUp
        thorir.g.position.x += 0.02 * cold * Math.sin(t * 60); thorir.head.rotation.z = 0.25 * Math.sin(t * 2) * mugUp; thorir.head.rotation.x = 0.35 * hold(t, 4.2, 4.5, 6.6, 6.9)
        drop.visible = t > 4.35 && t < 4.95; const m = part(t, 4.35, 4.95); drop.position.set(1.08, lerp(0.75, 0.12, m * m), 0.18)
        const give = ramp(t, 7, 7.7); gift.visible = t > 6.9 && t < 7.8; gift.position.set(lerp(-0.1, 0.85, give), 0.7 + 0.35 * hop(t, 7, 7.7), lerp(0.4, 0.15, give)); mitts.forEach((g) => (g.visible = t >= 7.8))
        finder.armR.rotation.x -= 1 * hold(t, 6.9, 7.1, 7.8, 8.1)
      },
      idle(t) { finder.armR.rotation.x = -1 - 0.35 * Math.max(0, Math.sin(t * 5)) * (Math.sin(t * 0.7) > 0 ? 1 : 0) },
      focus: 0.21, look: [0.25, 0.75, 0.1], photo: 4.4,
    })

    // ---------- St Mary's Church ----------
    const church = kit.live(root, -7.9, TY, -7.5), pale = '#cfc8b6', lead = '#5f6f74'
    church.rotation.y = -0.85 // towers in the west, choir in the east
    kit.box(church, pale, 1.5, 1.7, 2.6, 0, 0, -0.3); kit.cut(church, lead, [[-0.85, 0], [0.85, 0], [0, 0.75]], 2.7, 0, 1.7, -0.3)
    for (const z of [-1.2, -0.5, 0.2]) { kit.box(church, kit.window, 0.04, 0.6, 0.2, 0.75, 0.7, z); kit.ball(church, kit.window, 0.1, 0.75, 1.3, z, 0.1, 0.1) }
    const bells = [-0.62, 0.62].map((x) => {
      kit.box(church, '#c2baa7', 0.72, 2.7, 0.72, x, 0, 1.1); kit.box(church, '#ddd6c4', 0.78, 0.06, 0.78, x, 1.8, 1.1)
      for (const s of [-1, 1]) { kit.box(church, '#3a3438', 0.24, 0.4, 0.02, x, 2.05, 1.1 + s * 0.36); kit.box(church, '#3a3438', 0.02, 0.4, 0.24, x + s * 0.36, 2.05, 1.1) }
      kit.cone(church, lead, 0.62, 1.05, x, 2.7, 1.1, 4).rotation.y = Math.PI / 4; kit.rod(church, '#e2b04a', [x, 3.7, 1.1], [x, 3.95, 1.1], 0.018); kit.box(church, '#e2b04a', 0.13, 0.025, 0.025, x, 3.84, 1.1)
      const b = kit.live(church, x + 0.1, 2.42, 1.5); kit.lathe(b, '#d9a53c', [[0, 0], [0.07, -0.02], [0.1, -0.2], [0.16, -0.32], [0, -0.28]]); return b
    })
    kit.box(church, pale, 0.62, 1.6, 0.5, 0, 0, 1.05); kit.cut(church, '#a69e8b', [[-0.27, 0], [0.27, 0], [0.27, 0.62], [0, 0.9], [-0.27, 0.62]], 0.06, 0, 0, 1.32); kit.cut(church, '#6b3f2c', [[-0.2, 0], [0.2, 0], [0.2, 0.58], [0, 0.8], [-0.2, 0.58]], 0.09, 0, 0, 1.32)
    const pulpit = kit.live(church), gilt = '#f4c542'
    kit.box(pulpit, '#7a4a30', 1.5, 0.05, 0.12, 0, 0, -0.22); kit.box(pulpit, '#7a4a30', 1.5, 0.05, 0.12, 0, 0, 0.22)
    kit.lathe(pulpit, '#2f4a6b', [[0, 0.02], [0.14, 0.04], [0.33, 0.28], [0.38, 0.3], [0.38, 0.62], [0, 0.62]], 0, 0, 0, 8); kit.disk(pulpit, gilt, 0.41, 0.06, 0, 0.6, 0, 0.41, 8); kit.disk(pulpit, gilt, 0.4, 0.05, 0, 0.27, 0, 0.4, 8)
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; kit.rod(pulpit, gilt, [Math.cos(a) * 0.37, 0.3, Math.sin(a) * 0.37], [Math.cos(a) * 0.37, 0.62, Math.sin(a) * 0.37], 0.025); kit.ball(pulpit, '#fff3d6', 0.05, Math.cos(a + 0.39) * 0.36, 0.45, Math.sin(a + 0.39) * 0.36, 0.1) }
    kit.rod(pulpit, gilt, [0, 0.6, -0.3], [0, 1.2, -0.25], 0.04); kit.disk(pulpit, '#2f4a6b', 0.46, 0.1, 0, 1.2, 0, 0.46, 8); kit.disk(pulpit, gilt, 0.48, 0.04, 0, 1.28, 0, 0.48, 8); kit.cone(pulpit, gilt, 0.22, 0.32, 0, 1.32, 0, 8); kit.ball(pulpit, gilt, 0.07, 0, 1.68, 0)
    const bearers = [[-0.72, -0.2], [-0.72, 0.22], [0.72, -0.2], [0.72, 0.22]].map(([x, z], i) => ({ x, z, m: hatted(church, 0, 0, 0, { size: 1.3, hair: ['#e0b04a', '#6d4630', '#d9893a', '#4a2e1e'][i] }) }))
    act('mary', church, {
      seconds: 11,
      cues: [...[0.3, 1.1, 1.9, 2.7, 8.2, 8.9, 9.6].map((s, i): [number, () => void] => [s, () => sound.note(i % 2 ? 60 : 64, { dur: 1.2, vol: 0.13 })]), ...[3.4, 4.5].map((s): [number, () => void] => [s, () => { thud(34, 0.35); sparks.burst(at(church, 0, 0.6, 1.5), { n: 14, colors: ['#cfc8b6', gilt] }) }]), [5.6, () => sound.tune('55:.5 58:.5 61', { bpm: 200, voice: 'wood', vol: 0.15 })], [6.9, () => sound.glide(300, 1400, { dur: 0.4 })], [7.3, () => { sound.tune('72:.5 76:.5 79:.5 84:2', { bpm: 230, voice: 'organ', vol: 0.12 }); sparks.burst(at(church, 0, 1.4, 1.6), { n: 50, colors: [gilt, '#fff3d6', '#ffe08a'], up: 2.6, life: 1.7 }) }]],
      play(t) {
        // Twice too wide for the door. The third time they think.
        const come = ramp(t, 0.3, 3), bump = hop(t, 3, 3.8) + hop(t, 4.1, 4.9), tip = ramp(t, 5.7, 6.5), into = part(t, 6.6, 7.3) ** 2, vis = t > 0.2 && t < 7.3
        const x = lerp(2.9, 0, come), z = lerp(4.2, 2.2, come) - 0.42 * bump
        pulpit.visible = vis; pulpit.position.set(x, 0.42 + 0.05 * Math.sin(t * 11) * (come < 1 ? 1 : 0) + 0.28 * tip, z - 1.5 * into); pulpit.rotation.set(-1.45 * tip, 0, 0.09 * Math.sin(t * 5) * (1 - tip)); pulpit.scale.setScalar(1 - 0.62 * into)
        bearers.forEach(({ x: a, z: b, m }, i) => {
          m.g.visible = t > 0.2 && t < 10.7; const wide = ramp(t, 7, 7.6)
          m.g.position.set(x + a * (1 + 0.35 * wide), 0, z + b + (i % 2 ? 0.35 : 0) * wide); m.g.rotation.y = come < 1 ? -2.4 : wide ? lerp(Math.PI, 0.55, wide) : Math.PI; m.walk(t * 10, come < 1 ? 0.6 : 0)
          m.armL.rotation.x = m.armR.rotation.x = vis ? -1.9 : 0
          m.armL.rotation.z = -2.6 * hold(t, 7.5, 7.9, 9.9, 10.4); m.armR.rotation.z = -m.armL.rotation.z
          m.head.rotation.z = 0.35 * Math.sin(t * 5 + i) * hold(t, 5, 5.2, 5.6, 5.8); m.g.position.y = 0.12 * Math.abs(Math.sin(t * 8 + i)) * hold(t, 7.6, 7.9, 9.9, 10.3)
        })
        bells.forEach((b, i) => (b.rotation.z = 0.7 * Math.sin(t * 5 + i) * (hold(t, 0.1, 0.5, 2.8, 3.4) + hold(t, 7.9, 8.3, 10, 10.8))))
      },
      focus: 0.34, look: [0.6, 1.1, 2],
    })

    // ---------- Håkon's Hall ----------
    const keep = kit.live(root, -14.4, G, -0.5), grey = '#b4b0a5'
    keep.rotation.y = 0.42
    const bulk = kit.live(keep)
    kit.box(bulk, grey, 1.45, 1.75, 2.8); kit.cut(bulk, '#59666b', [[-0.8, 0], [0.8, 0], [0, 1.05]], 2.7, 0, 1.75, 0)
    for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) kit.box(bulk, '#c3bfb3', 1.5 - i * 0.3, 0.25, 0.14, 0, 1.75 + i * 0.25, s * 1.4); kit.box(bulk, kit.window, 0.24, 0.55, 0.03, 0, 1.55, s * 1.42 + s * 0.05) }
    for (const z of [-0.95, -0.32, 0.32, 0.95]) { kit.box(bulk, '#8f8b81', 0.03, 0.8, 0.36, 0.73, 0.7, z); kit.box(bulk, kit.window, 0.05, 0.7, 0.26, 0.73, 0.75, z); kit.box(bulk, kit.window, 0.05, 0.16, 0.16, 0.73, 0.2, z) }
    kit.cut(bulk, '#5a3a2a', [[-0.24, 0], [0.24, 0], [0.24, 0.6], [0, 0.84], [-0.24, 0.6]], 0.08, 0, 0, 1.42)
    const glad = kit.live(keep); for (const z of [-0.95, -0.32, 0.32, 0.95]) kit.box(glad, kit.lit('#ffcf6b'), 0.04, 0.7, 0.26, 0.745, 0.75, z)
    const king = kit.person(keep, 0.85, 0, 1.75, { coat: '#a8283a', hair: '#d9893a', size: 1.5, turn: 0.3 }); kit.disk(king.head, gilt, 0.08, 0.08, 0, 0.13, 0, 0.095, 8); kit.ball(king.head, '#d9893a', 0.06, 0, 0.01, 0.055, 0.075, 0.035)
    const pair = [kit.person(keep, 0, 0, 0, { coat: '#2f4a8b', hair: '#6d4630', size: 1.45 }), kit.person(keep, 0, 0, 0, { coat: '#fffaf0', hair: '#e0b04a', size: 1.45 })]; kit.cone(pair[1].g, '#fffaf0', 0.2, 0.34); for (const p of pair) kit.disk(p.head, gilt, 0.07, 0.06, 0, 0.14, 0, 0.085, 8)
    const crowd = Array.from({ length: 12 }, (_, i) => { const g = kit.live(keep), c = ['#c0573c', '#4f7f5a', '#d9a53c', '#6b5a94', '#3f7f94'][i % 5]; kit.lathe(g, c, [[0, 0], [0.18, 0], [0.12, 0.45], [0, 0.48]], 0, 0.05, 0, 10); kit.ball(g, '#f0c09a', 0.12, 0, 0.6, 0); kit.ball(g, ['#6d4630', '#e0b04a', '#d9893a'][i % 3], 0.125, 0, 0.64, -0.03, 0.1); if (i % 4 === 1) kit.box(g, '#9a6b3f', 0.3, 0.2, 0.22, 0, 0.75, 0); return g })
    const count = say('2,000', 0.42, keep, 3.1, 0.6); count.rotation.y = 0.07
    act('hakon', keep, {
      seconds: 11,
      cues: [[0.2, () => sound.tune('60:.5 60:.5 67:1 60:.5 67:1.5', { bpm: 200, voice: 'brass', vol: 0.1 })], [1.6, () => sound.tune('72 74 76 72 77 76 74:2 72 74 76 72 74 71 72:2 72 74 76 72 77 76 74:2', { bpm: 230, voice: 'wood', vol: 0.12 })], [8.6, () => { thud(36, 0.3); sparks.burst(at(keep, 0, 2.9, 0), { n: 40, colors: [gilt, '#fff6df', '#e4553d'], up: 2.6 }) }], [8.7, () => sound.complete()]],
      play(t) {
        const on = t > 0.1 && t < 10.7
        king.g.visible = on; king.armL.rotation.z = -2.4 * hold(t, 0.2, 0.5, 10, 10.4) - 0.3 * Math.sin(t * 6) * (on ? 1 : 0); king.armR.rotation.z = 0.8 * (on ? 1 : 0)
        pair.forEach((p, i) => { const W: [number, ...V3][] = [[0.2, 3.1 - i * 0.4, 0.08, 4.9 - i * 0.18], [1.5, 1.07, 0.08, 3.98], [2.5, 0, 0, 1.3]]; p.g.visible = t > 0.15 && t < 2.5; p.g.position.set(...route(t, W)); p.g.rotation.y = heading(t, W, Math.PI); p.walk(t * 9 + i, 0.5) })
        // The queue that never ends, along the quay and in front of the tower. The walls do their best.
        crowd.forEach((g, i) => { const s = 1.2 + i * 0.42, W: [number, ...V3][] = [[s, 4.97, 0.08, 5.78], [s + 1.7, 1.07, 0.08, 3.98], [s + 2.7, 0, 0, 1.3]]; g.visible = t > s && t < s + 2.7; g.position.set(...route(t, W)); g.position.y += 0.1 * Math.abs(Math.sin(t * 10 + i)); g.rotation.z = 0.12 * Math.sin(t * 10 + i) })
        const full = hold(t, 3, 8.4, 9.4, 10.3), beat = Math.sin(t * 12) * hold(t, 2.6, 3.2, 9.4, 10.2)
        bulk.scale.set(1 + 0.16 * full + 0.02 * beat, 1 + 0.03 * full - 0.025 * beat, 1 + 0.03 * full); glad.visible = t > 2.4 && t < 10.4; glad.scale.set(1 + 0.17 * full + 0.02 * beat, 1, 1)
        const n = pop(part(t, 8.5, 8.9)) * (1 - ramp(t, 10.3, 10.7)); count.visible = n > 0.01; count.scale.setScalar(Math.max(0.01, n))
      },
      focus: 0.37, look: [1.2, 1.5, 2],
    })

    // ---------- the tower and the late letter ----------
    const fort = kit.live(root, -10.7, G, 1.6), TH = 3.1
    kit.box(fort, '#c5beae', 1.5, TH, 1.4); kit.box(fort, '#b8b1a1', 0.75, TH + 0.8, 0.7, -0.35, 0, -0.3)
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { kit.box(fort, '#d6cfbf', 0.2, 0.2, 0.12, -0.64 + i * 0.32, TH, s * 0.65); kit.box(fort, '#d6cfbf', 0.12, 0.2, 0.2, s * 0.7, TH, -0.6 + i * 0.3) }
    kit.lathe(fort, '#6f9c8c', [[0.45, 0], [0.42, 0.2], [0.22, 0.34], [0.16, 0.5], [0, 0.72]], -0.35, TH + 0.8, -0.3, 8); kit.ball(fort, gilt, 0.05, -0.35, TH + 1.55, -0.3)
    for (const [y, z] of [[2.2, 0.3], [2.2, -0.3], [1.3, 0.3], [1.3, -0.3]]) kit.box(fort, kit.window, 0.04, 0.32, 0.2, 0.75, y, z)
    for (const x of [-0.4, 0.4]) for (const y of [2.2, 1.3]) kit.box(fort, kit.window, 0.2, 0.32, 0.04, x, y, 0.7)
    const guns = [0.05, 0.5].map((x) => { const g = kit.live(fort, x, TH + 0.2, 0.62); const b = kit.disk(g, '#33363f', 0.1, 0.55, 0, 0, -0.05, 0.085, 12); b.rotation.x = Math.PI / 2; kit.ball(g, '#33363f', 0.1, 0, 0, -0.06); return g })
    const chief = kit.person(fort, 0.42, TH + 0.02, 0.1, { coat: '#a8283a', hair: '#6d4630', size: 1.5, turn: 0.5 }); kit.disk(chief.head, black, 0.15, 0.03, 0, 0.12, 0); kit.ball(chief.head, black, 0.08, 0, 0.15, 0); kit.ball(chief.head, '#f3f0e4', 0.05, -0.08, 0.2, -0.05, 0.03)
    const galleon = (flagC: string, hullC: string) => {
      const g = kit.live(fort); kit.boat(g, 0, 0, { len: 1.7, color: hullC, cabin: '' }); kit.box(g, '#d9a53c', 0.45, 0.26, 0.4, -0.55, 0.18, 0)
      for (const x of [-0.35, 0.25]) { kit.rod(g, oak, [x, 0.1, 0], [x, 1.35, 0], 0.03); for (const y of [0.42, 0.88]) kit.cut(g, '#fff8e6', [[-0.05, 0], [0.05, 0.05], [0.05, 0.33], [-0.05, 0.38]], 0.62, x + 0.08, y, 0) }
      kit.box(g, '#ffffff', 0.3, 0.2, 0.015, -0.52, 1.3, 0); kit.box(g, flagC, 0.3, 0.06, 0.02, -0.52, 1.37, 0); kit.box(g, flagC, 0.06, 0.2, 0.02, -0.52, 1.3, 0); return g
    }
    const english = galleon('#cf2b2b', '#6b4630')
    const post = kit.person(fort, 0, 0, 0, { coat: '#2f5fa0', hat: '#e4553d', size: 1.5 }), letter = kit.live(post.armR, 0.03, -0.22, 0.03); kit.box(letter, '#fffdf4', 0.26, 0.18, 0.02, 0, -0.1, 0); kit.ball(letter, '#c23a2c', 0.035, 0, -0.01, 0.015)
    const balls = [0, 1, 2].map(() => { const g = kit.live(fort); kit.ball(g, '#26282f', 0.11); return g })
    // Seen from the tower's own corner: the harbour is at +x, +z.
    const SHOT = [3, 3.7, 4.4], sea = -G, POST: [number, ...V3][] = [[1, 8.2, 0.08, 1.12], [6.4, 1.8, 0.08, 1.12], [11, 1.8, 0.08, 1.12]]
    const SAIL: [number, ...V3][] = [[0.2, 8.6, sea, 6.4], [2.8, 3.7, sea, 5.2], [5, 3.3, sea, 5], [8.4, 8.6, sea, 6.8]]
    secret('guns', fort, {
      seconds: 11, solo: true, // the messenger runs through the wedding guests
      cues: [[0.3, () => sound.tune('60:.5 60:.5 60:.5 65:1', { bpm: 230, voice: 'brass', vol: 0.09 })], ...SHOT.flatMap((s, i): [number, () => void][] => [[s, () => { thud(28, 0.5); sound.hiss({ from: 500, to: 90, dur: 0.6, vol: 0.4 }); sparks.burst(at(fort, 0.05 + 0.45 * (i % 2), TH + 0.25, 1.1), { n: 18, colors: ['#ffffff', '#c9c9cf'], size: 0.12, up: 0.7, gravity: -0.3 }) }], [s + 0.7, () => { sound.hiss({ from: 1600, to: 300, dur: 0.5, vol: 0.2 }); sparks.burst(at(fort, 3.2 + (i - 1) * 0.95, sea + 0.1, 4.2 + (i % 2) * 0.4), { n: 26, colors: ['#ffffff', '#a9ddec'], up: 3 }) }]]), [6.5, () => sound.tune('79:.5 79:.5', { bpm: 300, voice: 'glass' })], [7.6, () => sound.tune('67 66 65 64:2.5', { bpm: 170, voice: 'brass', vol: 0.09 })]],
      play(t) {
        const on = t > 0.15 && t < 10.7
        chief.g.visible = english.visible = on; chief.armR.rotation.x = -1.6 * hold(t, 2.6, 2.9, 4.6, 5); chief.armL.rotation.z = -2.6 * hold(t, 5, 5.3, 6.4, 6.7) ; chief.armR.rotation.z = 2.6 * hold(t, 5, 5.3, 6.4, 6.7)
        chief.g.position.y = TH + 0.02 + 0.1 * Math.abs(Math.sin(t * 8)) * hold(t, 5, 5.3, 6.3, 6.5); chief.head.rotation.x = 0.55 * hold(t, 7.5, 8, 10, 10.4)
        // He finds out, and covers his eyes.
        const oops = hold(t, 8, 8.4, 10, 10.4); chief.armL.rotation.x = -2.5 * oops; if (oops > 0) { chief.armL.rotation.z = 0.35 * oops }
        const s = route(t, SAIL), flee = ramp(t, 4.6, 5.6); english.position.set(s[0], s[1] + 0.03 * Math.sin(t * 3), s[2]); english.rotation.set(0.1 * boing(t, 3.7, 9, 1.4), lerp(3.05, -0.25, flee), 0.05 * Math.sin(t * 2.4))
        english.scale.setScalar(1.25 * Math.max(0.01, ramp(t, 0.15, 0.6) * (1 - ramp(t, 8, 8.6))))
        guns.forEach((g, i) => { g.rotation.x = 0.16; g.position.z = 0.62 - 0.25 * SHOT.reduce((k, s, j) => k + (j % 2 === i ? hold(t, s, s + 0.05, s + 0.1, s + 0.5) : 0), 0) })
        balls.forEach((b, i) => { const k = part(t, SHOT[i], SHOT[i] + 0.7); b.visible = k > 0 && k < 1; b.position.set(lerp(0.05 + 0.45 * (i % 2), 3.2 + (i - 1) * 0.95, k), lerp(TH + 0.2, sea, k) + 0.9 * 4 * k * (1 - k), lerp(1, 4.2 + (i % 2) * 0.4, k)) })
        const run = t > 1 && t < 6.4; post.g.visible = t > 0.9 && t < 10.7; post.g.position.set(...route(t, POST)); post.g.position.y += run ? 0.08 * Math.abs(Math.sin(t * 12)) : 0; post.g.rotation.y = run ? -Math.PI / 2 : 0.6
        post.walk(t * 13, run ? 1 : 0); post.armR.rotation.x = 0; post.armR.rotation.z = 2.9 - 0.9 * ramp(t, 7.4, 8); letter.rotation.z = 3.1; post.head.rotation.x = 0.4 * ramp(t, 7.4, 8)
      },
      focus: 0.42, look: [2.4, 2, 2], photo: 4,
    })

    // ---------- the house that is lifted ----------
    const old = kit.live(root, 7.3, G, 1.2), frame = kit.live(old), shell = kit.group(frame, 0, -G, 0)
    wharf(shell, '#f3ead6', 0, 0, 2)
    kit.box(frame, dark, 0.09, 0.09, 0.45, 0, 2.68, 1.1)
    const pit = kit.live(old); kit.box(pit, '#4a3a30', 1.3, 0.02, 1.9, 0, 0.035, 0); kit.box(pit, '#6fb4c8', 1, 0.02, 1.5, 0, 0.05, 0)
    const jacks = [[-0.6, 1.02], [0, 1.02], [0.6, 1.02]].map(([x, z]) => { const g = kit.live(old, x, 0, z); kit.box(g, '#f0b429', 0.2, 0.1, 0.2); const r = kit.live(g, 0, 0.08, 0); kit.disk(r, '#c9ced4', 0.055, 1, 0, 0, 0, 0.055, 10); return { g, r } })
    const team = [-1.15, -0.62, 0.72].map((x, i) => kit.person(old, x, 0.08, 1.5, { coat: ['#e8772e', '#e8772e', '#3f7f94'][i], trousers: '#3f4a5c', hat: '#f6d34a', size: 1.35, turn: Math.PI }))
    const cat = kit.live(old, 0, 0.07, 0.5); { const c = '#e08a3c'; kit.ball(cat, c, 0.17, 0, 0.16, 0, 0.09, 0.08); kit.ball(cat, c, 0.085, 0.17, 0.25, 0); for (const s of [-1, 1]) { kit.cone(cat, c, 0.03, 0.06, 0.17, 0.31, s * 0.045, 4); kit.ball(cat, black, 0.012, 0.245, 0.27, s * 0.03) } kit.tube(cat, c, [[-0.15, 0.18, 0], [-0.24, 0.26, 0], [-0.22, 0.4, 0]], 0.022); for (const x of [-0.1, 0.1]) for (const s of [-1, 1]) kit.rod(cat, c, [x, 0.12, s * 0.04], [x, 0, s * 0.04], 0.02) }
    // The clue: one jack is already standing there.
    { const g = kit.group(old, 0.62, 0.05, 1.28); kit.box(g, '#f0b429', 0.2, 0.12, 0.2); kit.disk(g, '#c9ced4', 0.05, 0.14, 0, 0.1, 0, 0.05, 10) }
    const heaves = [1, 1.7, 2.4, 3.1, 3.8]
    secret('lift', old, {
      seconds: 10.5,
      cues: [[0.2, () => sound.tune('60:.5 60:.5', { bpm: 260, voice: 'wood' })], ...heaves.map((s, i): [number, () => void] => [s, () => { sound.glide(110 + i * 14, 160 + i * 14, { dur: 0.45, type: 'sawtooth', vol: 0.07 }); thud(40 + i) }]), [5.1, () => sound.tune('84:.4 86:.4 84:.6', { bpm: 260, voice: 'glass' })], [7.2, () => sound.glide(300, 120, { dur: 1, vol: 0.06 })], [8.2, () => { thud(33, 0.3); sound.tune('67:.5 71:.5 74:1', { bpm: 220, voice: 'brass', vol: 0.09 }) }]],
      play(t) {
        const h = 0.95 * (heaves.reduce((k, s) => k + ramp(t, s, s + 0.45) / 5, 0) - ramp(t, 7.1, 8.2)), end = ramp(t, 9.7, 10.4), busy = t > 0.1 && t < 10.3
        frame.position.y = h; frame.rotation.z = lerp(0.075, 0, ramp(t, 1.2, 4) * (1 - end)) + 0.02 * boing(t, 8.2, 20, 5)
        pit.visible = h > 0.05
        jacks.forEach(({ g, r }) => { g.visible = h > 0.02; r.scale.y = Math.max(0.02, h - 0.06) })
        const pump = heaves.reduce((k, s) => k + hop(t, s - 0.05, s + 0.5), 0)
        team.forEach((m, i) => { m.g.visible = busy; m.armL.rotation.x = m.armR.rotation.x = -1.1 - 0.9 * pump; m.g.rotation.x = 0.2 * pump; const joy = hold(t, 8.3, 8.6, 9.7, 10); m.g.rotation.y = Math.PI * (1 - ramp(t, 8.2, 8.6)) + 0.4 * ramp(t, 8.2, 8.6); if (joy > 0) { m.armL.rotation.x = m.armR.rotation.x = -1.1 * (1 - joy); } m.armL.rotation.z = -2.6 * joy; m.armR.rotation.z = 2.6 * joy; m.g.position.y = 0.08 + 0.13 * joy * Math.abs(Math.sin(t * 8 + i)); m.g.scale.setScalar(1.35 * Math.max(0.01, pop(part(t, 0.1, 0.5)))) })
        // Somebody has to inspect the work.
        const k = part(t, 4.6, 6.9); cat.visible = k > 0 && k < 1; cat.position.set(lerp(-0.9, 1.2, ramp(k, 0, 1)), 0.09 + 0.02 * Math.abs(Math.sin(t * 14)), 0.55)
      },
      idle(t) { frame.rotation.z = 0.075 + 0.006 * Math.sin(t * 0.9) },
      focus: 0.28, look: [0.3, 1.9, 0.6], photo: 6,
    })

    // ---------- after dark ----------
    const tryst = kit.live(root, 11.6, G + 0.06, 2.1), keg = kit.live(tryst)
    kit.group(tryst); const body = kit.group(keg); cask(body, 0, 0, 0, 1.75)
    const lid = kit.live(keg, 0, 0.63, 0); kit.disk(lid, '#b98a5a', 0.25, 0.05, 0, 0, 0, 0.25, 14)
    const eyes = kit.live(keg, 0, 0.36, 0.265); eyes.rotation.y = 0; for (const s of [-1, 1]) { kit.ball(eyes, '#ffffff', 0.045, s * 0.065, 0, 0.015, 0.05, 0.03); kit.ball(eyes, black, 0.02, s * 0.065, 0, 0.045) }
    const feet = [-1, 1].map((s) => { const g = kit.live(keg, s * 0.1, 0.02, 0); kit.box(g, black, 0.09, 0.2, 0.09, 0, -0.18, 0); kit.box(g, '#4a3428', 0.1, 0.06, 0.18, 0, -0.2, 0.04); return g })
    const lover = kit.person(tryst, 0, 0, 0, { coat: '#5b7fb0', trousers: black, hair: '#e0b04a', size: 1.5 }), she = kit.person(tryst, 0, 0, 0, { coat: '#c0392f', hair: '#8a4a28', size: 1.5 }); kit.cone(she.g, '#c0392f', 0.19, 0.32); kit.ball(she.head, '#8a4a28', 0.05, 0, 0.13, -0.08)
    const snoop = hatted(tryst, 0, 0, 0, { size: 1.6 }), lantern = (p: T.Object3D) => { const g = kit.live(p, 0.03, -0.24, 0.04); kit.box(g, dark, 0.1, 0.03, 0.1, 0, 0.05, 0); kit.box(g, kit.lit('#ffd77a'), 0.08, 0.12, 0.08, 0, -0.07, 0); kit.halo(g, '#ffc06a', 2, 0, 0, 0, { strength: 0.7, always: true }); return g }
    lantern(snoop.armR); lantern(she.armR)
    const heart = kit.live(tryst); { const c = kit.lit('#ff5a6e'); for (const s of [-1, 1]) kit.ball(heart, c, 0.1, s * 0.075, 0.06, 0, 0.1, 0.05); const k = kit.cut(heart, c, [[-0.165, 0.03], [0.165, 0.03], [0, -0.2]], 0.08); k.position.z = 0 }
    kit.halo(tryst, '#ffcf8a', 3.4, 0, 0.9, 0.6, { strength: 0.35 }); kit.lamp(root, 12.2, 1.6, G, 1)
    const HER: [number, ...V3][] = [[0.2, 2.3, 0, 0.45], [1.3, 0.75, 0, 0.4], [7.6, 0.75, 0, 0.4], [10.6, 3.4, 0, 0.5]], HIM: [number, ...V3][] = [[1.9, 0.05, 0, 0.45], [3, 0.05, 0, 0.45], [3.35, 0, 0.1, 0]], BOSS: [number, ...V3][] = [[3.1, -1.6, 0, 0.75], [4.4, 0, 0, 0.55], [6.6, 0, 0, 0.55], [8, -2, 0, 0.75]]
    secret('barrel', tryst, {
      seconds: 11,
      when: 'night',
      otherwise: 'Just a barrel, in broad daylight. Some things on the wharf wait until nobody is looking. Try after dark.',
      cues: [[0.7, () => sound.tune('79:.5 83:.5', { bpm: 220, voice: 'wood' })], [1.5, () => { sound.glide(300, 800, { dur: 0.25 }); thud(60) }], [2, () => sound.tune('72:.5 76:.5 79:1', { bpm: 170, voice: 'glass' })], ...[3.2, 3.6, 4, 4.4].map((s): [number, () => void] => [s, () => thud(38, 0.22)]), [3.35, () => sound.glide(700, 200, { dur: 0.25 })], [4.8, () => thud(33, 0.3)], [5.3, () => sound.tune('48:.5 51:.5 48', { bpm: 180, voice: 'brass', vol: 0.08 })], [5.7, () => sound.tune('79 76 79', { bpm: 240, voice: 'glass', vol: 0.06 })], ...[8.4, 8.7, 9, 9.3, 9.6, 9.9].map((s, i): [number, () => void] => [s, () => thud(65 + (i % 2) * 4, 0.12)]), [8.2, () => sound.tune('72:.5 74:.5 76:.5 77:.5 79:2', { bpm: 230, voice: 'wood', vol: 0.12 })]],
      play(t) {
        const on = t > 0.15 && t < 10.7, sit = hold(t, 4.5, 4.8, 6.3, 6.6), out = part(t, 1.45, 1.9), inn = part(t, 3, 3.35)
        she.g.visible = on; she.g.position.set(...route(t, HER)); she.g.rotation.y = t > 1.3 && t < 7.6 ? lerp(-1.3, -0.3, hold(t, 3.4, 3.8, 6.4, 7)) : heading(t, HER, 0); she.walk(t * 9, t < 1.3 || t > 7.6 ? 0.5 : 0); she.armR.rotation.x = -0.9; she.head.rotation.z = 0.2 * Math.sin(t * 3) * hold(t, 4.4, 4.7, 6.3, 6.6)
        lover.g.visible = t > 1.5 && t < 3.33; const L = t < 1.95 ? ([0.05 * out, 0.15 * (1 - out) + 0.75 * hop(t, 1.45, 1.95), 0.45 * out] as V3) : route(t, HIM); lover.g.position.set(L[0], L[1] + 0.85 * hop(t, 3, 3.38), L[2]); lover.g.rotation.y = 1.4 - 1.4 * inn; lover.armL.rotation.x = lover.armR.rotation.x = -1.2 * hold(t, 1.9, 2.1, 2.8, 3)
        heart.visible = t > 2 && t < 3.05; heart.position.set(0.4, 1.1 + 0.25 * ramp(t, 2, 3), 0.45); heart.rotation.y = 0.6; heart.scale.setScalar(Math.max(0.01, 1.2 * pop(part(t, 2, 2.3))))
        snoop.g.visible = t > 3 && t < 8; const B = route(t, BOSS); snoop.g.position.set(B[0], B[1] + 0.5 * sit, lerp(B[2], 0.03, sit)); snoop.g.rotation.y = sit > 0.1 ? 0.5 : heading(t, BOSS, 0.4); snoop.walk(t * 9, sit > 0.1 ? 0 : 0.55); if (sit > 0) snoop.legL.rotation.x = snoop.legR.rotation.x = -1.4 * sit; snoop.armR.rotation.x = -1.3; snoop.head.rotation.y = 0.8 * Math.sin(t * 3.2) * sit
        // The barrel sees her home.
        const go = ramp(t, 8.3, 10.6), hopUp = hold(t, 8, 8.3, 10.7, 10.95); keg.position.set(2.5 * go, 0.2 * hopUp + 0.05 * Math.abs(Math.sin(t * 11)) * (go > 0 && go < 1 ? 1 : 0), 0.3 * go); keg.rotation.y = 1.1 * hold(t, 8, 8.3, 10.5, 10.8); keg.rotation.z = 0.12 * Math.sin(t * 11) * (go > 0 && go < 1 ? 1 : 0)
        if (t > 10.7) keg.position.set(0, 0, 0)
        keg.scale.setScalar(t > 10.4 && t <= 10.7 ? Math.max(0.01, 1 - part(t, 10.4, 10.7)) : t > 10.7 ? pop(part(t, 10.7, 11)) || 0.01 : 1)
        body.scale.y = 1 - 0.09 * sit
        feet.forEach((f, i) => { f.visible = t > 8; f.rotation.x = 0.7 * Math.sin(t * 11 + i * Math.PI) }); eyes.visible = (t > 5 && t < 6.3) || t > 7.9
        lid.position.y = 0.63 + 0.5 * hop(t, 1.4, 2) + 0.4 * hop(t, 2.95, 3.4) - 0.05 * sit; lid.rotation.z = 0
      },
      idle(t) { const k = night() > 0.5 ? Math.max(0, Math.sin(t * 1.1)) ** 4 : 0; lid.position.y = 0.63 + 0.09 * k; eyes.visible = k > 0.15; lid.rotation.z = 0.12 * k },
      focus: 0.21, look: [0.6, 1, 0.3], photo: 5.8,
    })

    // ---------- the harbour ----------
    const jekt = kit.boat(root, 3.6, 6.4, { len: 2.3, color: '#7d5538', cabin: '', turn: 0.12 }); kit.box(jekt, '#e0a53e', 0.45, 0.32, 0.5, -0.85, 0.3, 0)
    kit.rod(jekt, oak, [0.1, 0.1, 0], [0.1, 2.3, 0], 0.045); kit.rod(jekt, oak, [0.13, 2.1, -0.62], [0.13, 2.1, 0.62], 0.03); for (let i = 0; i < 4; i++) kit.box(jekt, i % 2 ? '#c8553d' : '#fff3dc', 0.04, 1.3, 0.3, 0.16, 0.78, -0.45 + i * 0.3)
    for (let i = 0; i < 6; i++) cod(jekt, -0.4 + (i % 3) * 0.12, 0.62 + 0.07 * Math.floor(i / 3), 0, 1.3).rotation.x = Math.PI / 2
    const skiff = kit.boat(root, 5.6, 4.5, { len: 0.9, color: '#e4e0d2', cabin: '', turn: -0.3 }), skiff2 = kit.boat(root, -3.5, 10.5, { len: 0.8, color: '#4f8a78', cabin: '', turn: 0.5 }), rower = kit.person(skiff2, -0.1, 0.06, 0, { coat: '#e9b23b', hat: '#3b6ea1', size: 0.95, turn: Math.PI / 2 })
    const gulls = [0, 1, 2].map((i) => kit.gull(root, 0, 3, 0, 1.2 + i * 0.1))
    every((t) => {
      jekt.position.y = 0.03 * Math.sin(t * 0.9); jekt.rotation.x = 0.03 * Math.sin(t * 0.8); skiff.position.y = 0.03 * Math.sin(t * 1.3); skiff2.position.y = 0.03 * Math.sin(t * 1.1 + 1); rower.armL.rotation.x = rower.armR.rotation.x = -1 + 0.35 * Math.sin(t * 1.6)
      gulls.forEach((g, i) => { const a = t * 0.32 + i * 2.1, r = 2.8 + i * 0.9; g.position.set(2 + Math.cos(a) * r, 2.6 + i * 0.35, 8 + Math.sin(a) * r); g.rotation.y = -a - Math.PI / 2; g.flap(t * 7 + i) })
    })
    // Beffen, the little electric ferry that has crossed the harbour since 1894. Over, a rest, and back.
    const beffen = kit.boat(root, 1.1, 4.2, { len: 1.5, color: '#2c6b4d', cabin: '' }); kit.box(beffen, '#f3f0e6', 1.05, 0.04, 0.52, -0.2, 0.13, 0); kit.box(beffen, '#b8362b', 0.8, 0.26, 0.36, -0.2, 0.17, 0); kit.box(beffen, kit.window, 0.82, 0.12, 0.38, -0.2, 0.26, 0); kit.box(beffen, '#f3f0e6', 0.98, 0.04, 0.46, -0.2, 0.43, 0); kit.flag(beffen, -0.7, 0.2, 0, { h: 0.5 }).rotation.y = Math.PI
    every((t) => { const w = (t / 44) % 1, k = ramp(w, 0.08, 0.42) - ramp(w, 0.58, 0.92); beffen.position.set(lerp(1.1, -0.6, k), 0.02 * Math.sin(t * 1.4), lerp(4.2, 14.6, k)); beffen.rotation.y = -1.73 * ramp(w, 0.05, 0.14) + Math.PI * (ramp(w, 0.5, 0.6)) - 1.41 * ramp(w, 0.88, 0.97) })
    kit.boat(root, 9.4, 6.6, { len: 1.3, color: '#c8553d', turn: 1.45 }); kit.boat(root, 7.4, 9.4, { len: 0.9, color: '#e4e0d2', cabin: '', turn: 0.9 })
    for (const x of [-14.3, -9.3, -6.6, -2.2, 4.4, 8.25]) kit.lamp(root, x, 2.35, G + 0.05, 0.85)
    kit.lamp(root, 6.7, -4, G, 0.9); kit.lamp(root, 2.4, -5.6, G, 0.9); kit.lamp(root, -5.7, -6.4, TY, 0.9)
    cask(root, 4.9, G + 0.06, 2.3, 1.1); cask(root, 5.25, G + 0.06, 2.45, 1.1); chest(root, 4, G + 0.06, 2.62).rotation.y = 0.3
    kit.flag(root, -16, G, 2.2, { h: 1.9 })
  },
})
