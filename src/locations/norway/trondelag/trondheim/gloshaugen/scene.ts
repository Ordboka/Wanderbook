import * as T from 'three'
import { defineScene } from '@/core/types'
import { TAU, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { map } from '@/engine/geo'
import * as vehicles from '@/locations/norway/vehicles'
import place from './location'

// Seen from the north-west, across the river, because that is the way the castle looks. So the city is in front,
// west is on the right, and the campus runs away to the south behind the castle.
const NORTH = 197, UP = ((NORTH - 360) * Math.PI) / 180
const plain = map({ center: [63.4188, 10.4028], perKm: 26, near: 0.55, far: 0.32 })
const at = (lat: number, lon: number): [number, number] => { const [x, z] = plain(lat, lon); return [x * Math.cos(UP) - z * Math.sin(UP), x * Math.sin(UP) + z * Math.cos(UP) - 3] }
const H = 1.5, CX = -0.4, W = -1.1 // the height of the plateau, and the castle on its northern tip
type V3 = [number, number, number]

export default defineScene(place, {
  north: NORTH,
  view: { yaw: 12, pitch: 37, distance: 48, target: [0, 0.6, 0.6], portrait: { yaw: 14, pitch: 52, distance: 44, target: [0, 0.6, -3] } },
  outside: { next: { midtbyen: [290, 5], bakklandet: [5, 60] } },
  build({ kit, root, sound, sparks, secret, act, every }) {
    const R = 17, HALF = Math.PI / 2
    const wall = '#c3beb3', dark = '#a59f94', slate = '#4c5a66', copper = '#7db39c', red = '#b8382f'
    const suits = ['#e2572f', '#f2b632', '#3f8f5a', '#3b78b8', '#8b57a3', '#d94f7d', '#2fa3a0', '#f3efe4']
    const SX = 4.7, SZ = 7.7, SAM = 0.45 // the round house, its door towards the bridge
    kit.island(root, { r: R, top: '#93bf69' })

    // ---------- ground: the plateau, the river, the streets ----------
    // The plateau is a leftover piece of an old river delta: flat on top, steep all round, longest from north to south.
    const PX = -0.6, PZ = -4, edge = (a: number, more = 0) => { const c = Math.cos(a), d = Math.sin(a), k = (Math.abs(c / 5.2) ** 4 + Math.abs(d / (d > 0 ? 7.4 : 5.9)) ** 4) ** -0.25 + more; return [PX + c * k, PZ + d * k] as [number, number] }
    const SLOPE = 1.05, turn = Array.from({ length: 72 }, (_, i) => (i / 72) * TAU)
    const ground = (x: number, z: number) => { const a = Math.atan2(z - PZ, x - PX), [ex, ez] = edge(a), k = Math.hypot(x - PX, z - PZ) - Math.hypot(ex - PX, ez - PZ); return H * Math.min(1, Math.max(0, 1 - k / SLOPE)) }
    const strip = (c: string, a: number, b: number) => { // one strip of the slope
      const pos: number[] = [], p = (t: number, k: number) => { const [x, z] = edge(t, k * SLOPE); pos.push(x, H * (1 - k), z) }
      turn.forEach((t, i) => { const u = turn[(i + 1) % 72]; p(t, a); p(u, b); p(t, b); p(t, a); p(u, a); p(u, b) })
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); g.setIndex([...pos.keys()].slice(0, pos.length / 3)); kit.mesh(root, g, c)
    }
    strip('#86b45f', 0, 0.5); strip('#7dac58', 0.5, 1.02)
    kit.area(root, '#9cc972', turn.map((a) => edge(a)), { y: H - 0.06, h: 0.07, soft: false })
    // Høgskoleringen to the east and Klæbuveien to the west. They meet at both ends of the hill, which makes a lap, with a corner
    // pulled out where Høgskoleveien comes up from the round house and another where the road leaves for Moholt.
    const corner = (a: number, at: number) => 0.85 * Math.max(0, Math.cos(a - at)) ** 10
    const road = Array.from({ length: 32 }, (_, i) => { const a = (i / 32) * TAU; return edge(a, SLOPE + 0.55 + corner(a, 0.85) + corner(a, 4)) })
    for (const link of [[[5.7, 2.6], [6.3, 4.2], [7.3, 5.25], [9.05, 5.5]], [[5, -9.9], [6.2, -10.9], [7.4, -11.7], [8.4, -12.4]], [[-0.9, -11.5], [-0.3, -12.7], [0.6, -14.3], [1.1, -16.9]]] as [number, number][][]) kit.path(root, '#8d8a88', link, 0.6, { y: 0.026 })
    // Sem Sælands vei climbs both sides of the hill and crosses the campus between the tall blocks.
    const CROSS = -6.55
    for (const [x0, z0, x1, z1] of [[-7.2, -2.9, -6.1, CROSS + 0.4], [6, -2.9, 4.9, CROSS + 0.4]]) {
      const run = Math.hypot(x1 - x0, z1 - z0), g = kit.group(root, x0, 0.02, z0); g.rotation.y = Math.atan2(z0 - z1, x1 - x0)
      kit.cut(g, '#86b45f', [[0, -0.02], [run + 0.7, -0.02], [run + 0.7, H - 0.02], [run, H - 0.02], [0, 0]], 0.6); kit.cut(g, '#8d8a88', [[0, 0], [run, H - 0.04], [run + 0.15, H - 0.04], [run + 0.15, H + 0.01], [run, H + 0.01], [0, 0.03]], 0.42)
    }
    kit.path(root, '#8d8a88', [[-6.12, CROSS + 0.45], [-5.85, CROSS + 0.08], [-5.2, CROSS], [-3, CROSS], [2.2, CROSS], [4.1, CROSS], [4.7, CROSS + 0.08], [4.92, CROSS + 0.45]], 0.42, { y: H + 0.036 })
    const lap = kit.path(root, '#8d8a88', road, 0.72, { y: 0.03, closed: true }).curve
    kit.path(root, '#f1eee4', road, 0.05, { y: 0.036, closed: true })
    // Nidelva: past the round house to the north, and again round the far side of Øya to the west.
    const river = kit.water('#3a86a8', '#a5dbe3')
    kit.area(root, river, [at(63.4258, 10.4021), at(63.4250, 10.4014), at(63.4243, 10.4007), at(63.4239, 10.3998), at(63.4235, 10.398), at(63.4233, 10.3966), at(63.4233, 10.3952), at(63.4234, 10.393), at(63.4239, 10.3899), at(63.4244, 10.3873), at(63.4254, 10.3849), at(63.4265, 10.383), [11.6, 17], [9, 17.5], at(63.4262, 10.3879), at(63.4251, 10.3899), at(63.4246, 10.3922), at(63.4246, 10.3941), at(63.4246, 10.3973), at(63.4248, 10.3986), at(63.4252, 10.3995), at(63.4258, 10.4004), at(63.4272, 10.4005), [-4.4, 18], [-6.4, 18], at(63.4265, 10.4029)], { h: 0.045, rim: R - 0.02 })
    kit.area(root, river, [[13.7, 10], [14.6, 7.4], [15.2, 4], [15.7, 0], [15.6, -4], [14.4, -7.4], [13.1, -10.4], [14.5, -14], [19, -8], [20, 0], [18, 9]], { h: 0.045, rim: R - 0.02 })
    // Elgeseter gate, straight as a ruler, and its bridge into town.
    const GATE: [number, number][] = [[8.7, 10.9], [9, 7], [9.3, 1], [9.2, -6], [8.3, -13.8]]
    kit.path(root, '#8d8a88', GATE, 0.62, { y: 0.024 }); kit.path(root, '#f1eee4', GATE, 0.04, { y: 0.03 })
    const span = kit.group(root, 8.25, 0, 11.95); span.rotation.y = -0.4; kit.box(span, '#cfcabd', 0.75, 0.12, 2.75, 0, 0.12, 0); kit.box(span, '#8d8a88', 0.6, 0.02, 2.75, 0, 0.24, 0); for (const z of [-0.7, 0, 0.7]) kit.box(span, '#b5b0a4', 0.6, 0.12, 0.14, 0, 0.03, z); for (const x of [-0.35, 0.35]) kit.box(span, '#e9e4da', 0.04, 0.12, 2.75, x, 0.24, 0)
    // The road climbs to it at both ends.
    for (const [x0, z0, x1, z1] of [[8.8, 10.72, 8.84, 9.7], [7.72, 13.18, 7.33, 14.15]]) { const m = kit.box(root, '#8d8a88', 0.6, 0.2, Math.hypot(x1 - x0, z1 - z0) + 0.05, (x0 + x1) / 2, 0, (z0 + z1) / 2); m.position.y = 0.045; m.lookAt(x1, 0.045 - 0.11, z1) }
    kit.path(root, '#8d8a88', [[7.8, 13], [7.15, 14.6], [6.75, 15.55]], 0.6, { y: 0.024 })
    // The forecourt of the round house, Høgskoleveien up through the park, and the steps to the castle.
    kit.disk(root, '#d8cdb8', 2.75, 0.04, SX, 0, SZ)
    kit.area(root, '#d8cdb8', [[0, 8.8], [3.4, 8.8], [8, 8.4], [8.2, 10.4], [4, 10.8], [0, 10.7]], { h: 0.035 })
    kit.path(root, '#e2d6b8', [[CX, 4.4], [CX, 5.5], [CX - 0.12, 6.6], [CX - 0.2, 7.9], [0.1, 9.6]], 0.5, { y: 0.045 })
    for (let i = 0; i < 9; i++) kit.box(root, '#d6cfbf', 1, (i + 1) * (H / 9) + 0.02, 0.17, CX, 0, 4.42 - i * 0.125)
    kit.path(root, '#e2d6b8', [[CX, 3.5], [CX, 1.6], [CX, -0.1]], 0.85, { y: H + 0.03 })
    // Behind the castle: the old yard, and Stripa, the footpath that everybody uses.
    kit.area(root, '#d3cbbb', [[-3.7, -2.4], [2.6, -2.4], [2.5, -4.3], [1, -4.45], [-3.6, -4.4]], { y: H - 0.03, h: 0.045 })
    kit.path(root, '#e2d6b8', [[CX, -2.2], [0.6, -3.2], [1.25, -4.6], [1.15, -7], [0.7, -8.5]], 0.55, { y: H + 0.03 })

    // ---------- the castle ----------
    const castle = kit.group(root, CX, H, W)
    const slot = (p: T.Object3D, x: number, y: number, z: number, w = 0.16, h = 0.42) => { kit.box(p, '#ece7da', w + 0.07, h + 0.07, 0.04, x, y - 0.035, z); kit.box(p, kit.window, w, h, 0.06, x, y, z); kit.disk(p, kit.window, w / 2, 0.06, x, y + h, z - 0.03, w / 2, 12).rotation.x = HALF }
    const pitched = (p: T.Object3D, x: number, y: number, w: number, d: number, h: number) => { const m = kit.cut(p, slate, [[-d / 2, 0], [d / 2, 0], [0, h]], w, x, y, 0); m.rotation.y = HALF; return m }
    kit.box(castle, dark, 8.3, 0.12, 2.1)
    // The right wing is built in two halves, so that the upper one can wait for its king.
    const upper = kit.live(castle, 2.45, 0.72, 0)
    for (const s of [-1, 1]) {
      const x = s * 2.45
      kit.box(castle, wall, 1.6, s < 0 ? 1.55 : 0.72, 1.4, x, 0, 0)
      for (const k of [-0.5, 0, 0.5]) kit.box(castle, kit.window, 0.18, 0.24, 0.04, x + k, 0.24, s > 0 && k === 0 ? 0.6 : 0.7)
      const p = s < 0 ? castle : upper, ux = s < 0 ? x : 0, uy = s < 0 ? 0 : -0.72
      if (s > 0) kit.box(upper, wall, 1.6, 0.83, 1.4)
      for (const k of [-0.5, 0, 0.5]) slot(p, ux + k, 0.86 + uy, 0.7)
      kit.box(p, dark, 1.66, 0.07, 1.48, ux, 1.52 + uy, 0)
      pitched(p, ux, 1.59 + uy, 1.62, 1.5, 0.62)
      // end pavilions
      kit.box(castle, wall, 0.95, 1.95, 1.8, s * 3.65, 0, 0)
      kit.cut(castle, wall, [[-0.47, 0], [0.47, 0], [0, 0.72]], 1.74, s * 3.65, 1.95, 0)
      for (const q of [-1, 1]) { const r = kit.box(castle, slate, 0.92, 0.07, 1.96, s * 3.65 + q * 0.25, 2.27, 0); r.rotation.z = -q * 0.99 }
      slot(castle, s * 3.65 - 0.2, 1, 0.9, 0.17, 0.5); slot(castle, s * 3.65 + 0.2, 1, 0.9, 0.17, 0.5); kit.box(castle, kit.window, 0.45, 0.26, 0.04, s * 3.65, 0.3, 0.9)
      // the two towers
      const tx = s * 1.2
      kit.box(castle, wall, 1.0, 3.0, 1.35, tx, 0, 0.32); kit.box(castle, dark, 1.1, 0.4, 1.45, tx, 0, 0.32); kit.box(castle, dark, 1.12, 0.1, 1.47, tx, 2.35, 0.32); kit.box(castle, dark, 1.14, 0.1, 1.49, tx, 2.98, 0.32)
      slot(castle, tx, 0.75, 1.0, 0.2, 0.42); slot(castle, tx, 1.5, 1.0, 0.2, 0.5); for (const k of [-0.24, 0, 0.24]) slot(castle, tx + k, 2.55, 1.0, 0.12, 0.24)
      const spire = kit.cone(castle, slate, 0.82, 1.15, tx, 3.08, 0.32, 4); spire.rotation.y = Math.PI / 4; spire.scale.z = 1; kit.cone(castle, copper, 0.14, 0.42, tx, 3.98, 0.32, 8); kit.ball(castle, '#e2b04a', 0.06, tx, 4.42, 0.32)
    }
    kit.box(castle, wall, 1.5, 2.1, 1.5, 0, 0, 0.1); kit.cut(castle, wall, [[-0.72, 0], [0.72, 0], [0.42, 0.45], [0.42, 0.62], [0.18, 0.72], [0.18, 0.95], [-0.18, 0.95], [-0.18, 0.72], [-0.42, 0.62], [-0.42, 0.45]], 0.3, 0, 2.1, 0.75)
    pitched(castle, 0, 2.1, 1.4, 1.5, 0.7); for (const k of [-0.36, 0, 0.36]) slot(castle, k, 1.15, 0.88, 0.2, 0.68)
    kit.disk(castle, '#ece7da', 0.2, 0.05, 0, 2.42, 0.9, 0.2, 20).rotation.x = HALF; kit.disk(castle, '#33394a', 0.15, 0.06, 0, 2.42, 0.905, 0.15, 20).rotation.x = HALF
    kit.box(castle, dark, 0.78, 0.76, 0.1, 0, 0.1, 0.87); kit.box(castle, '#6a4030', 0.54, 0.62, 0.12, 0, 0.12, 0.88); kit.box(castle, '#d6cfbf', 1.3, 0.12, 0.4, 0, 0, 1.15)
    kit.flag(root, CX, H + 4.0, W - 0.2, { h: 1.15 })
    for (const [x, z] of [[-3.1, 0.7], [-2.2, 3], [4, 0.9], [-1.1, 4.7], [0.4, 4.7]]) kit.lamp(root, x, z, ground(x, z))

    // ---------- welcome to the new students ----------
    const crowd = kit.live(root, CX, H, W + 3.25), rector = kit.person(crowd, 0, 0.13, -2.0, { coat: '#2a2838', hair: '#d8d4cc', size: 1.35 })
    kit.box(crowd, '#7a4f35', 0.36, 0.42, 0.16, 0, 0.1, -1.72)
    const fresh = Array.from({ length: 28 }, (_, i) => {
      const row = Math.floor(i / 7), g = kit.live(crowd), home: V3 = [((i % 7) - 3) * 0.58 + (row % 2 ? 0.26 : 0), 0, -0.95 + row * 0.47]
      kit.cone(g, suits[(i * 5) % 8], 0.13, 0.4); kit.ball(g, '#f0c09a', 0.085, 0, 0.44, 0); kit.ball(g, ['#6d4630', '#e0b04a', '#2b2024'][i % 3], 0.09, 0, 0.465, 0.02, 0.07)
      const roof = kit.live(g, 0, 0.62, 0); kit.rod(roof, '#3a3640', [0.02, -0.22, 0], [0.02, 0.1, 0], 0.012); kit.cone(roof, suits[(i * 3 + 1) % 8], 0.29, 0.14, 0, 0.03, 0, 9)
      return { g, roof, home }
    })
    const above = (x: number, y: number, z: number) => crowd.localToWorld(new T.Vector3(x, y, z))
    act('castle', crowd, {
      seconds: 9.5,
      cues: [[0.2, () => sound.tune('60 64 67 72:2 67 72:3', { bpm: 190, voice: 'brass', vol: 0.09 })], [3.5, () => { sound.hiss({ from: 5000, to: 3500, dur: 3.8, vol: 0.07 }); sound.note(38, { dur: 1.2, voice: 'wood', vol: 0.2 }) }], ...Array.from({ length: 8 }, (_, i): [number, () => void] => [3.6 + i * 0.4, () => sparks.burst(above(((i * 5) % 7 - 3) * 0.7, 2.3, ((i * 3) % 4) * 0.5 - 0.6), { n: 14, colors: ['#9fd0ea', '#d4ecf7'], up: -1.5, gravity: 5, speed: 0.4, spread: 0.9, life: 0.9, size: 0.035 })]), [4.1, () => sound.tune('72:.3 74:.3 76:.3 79:.3 83:.3', { bpm: 200, voice: 'wood' })], [7.2, () => { sound.tune('72 76 79 84:3', { bpm: 280, voice: 'brass', vol: 0.09 }); sparks.burst(above(0, 1.4, 0), { n: 50, colors: suits, up: 3.4, speed: 2.4, spread: 1.4 }) }]],
      play(t) {
        crowd.visible = t > 0
        const out = ramp(t, 8.6, 9.4)
        fresh.forEach(({ g, roof, home }, i) => {
          const s = 0.1 + dice(i) * 0.9, k = ramp(t, s, s + 1.6), side = home[0] < 0 ? -1 : 1, joy = hold(t, 7, 7.3, 8.4, 8.8)
          g.position.set(lerp(side * 2.8, home[0], k), Math.abs(Math.sin(t * 9 + i)) * (0.07 * (1 - k) + 0.24 * joy), home[2]); g.scale.setScalar(Math.max(0.01, pop(part(t, s, s + 0.3)) * (1 - out)))
          g.rotation.y = Math.PI + side * (1 - k) * 1.4; const o = pop(part(t, 3.9 + dice(i, 4) * 0.8, 4.3 + dice(i, 4) * 0.8)); roof.visible = t > 3.9 + dice(i, 4) * 0.8; roof.scale.set(Math.max(0.05, o), 1, Math.max(0.05, o)); roof.position.y = 0.62 + 0.15 * joy
        })
        rector.g.scale.setScalar(Math.max(0.01, 1.35 * (ramp(t, 0.1, 0.5) - out))); rector.armR.rotation.z = 1.7 + 0.7 * Math.sin(t * 5); rector.armL.rotation.z = -0.5 - 2 * hold(t, 6.9, 7.3, 8.4, 8.8); rector.head.rotation.y = 0.35 * Math.sin(t * 2)
      },
      focus: 0.32, look: [0, 1, -0.6],
    })

    // ---------- the king's stone ----------
    const stone = kit.live(root, CX + 2.45, H + 0.18, W + 0.72)
    kit.box(stone, '#f6eedb', 0.42, 0.4, 0.09); kit.cut(stone, '#d9a53c', [[-0.12, 0], [0.12, 0], [0.15, 0.17], [0.06, 0.08], [0, 0.2], [-0.06, 0.08], [-0.15, 0.17]], 0.05, 0, 0.1, 0.06)
    const site = kit.live(stone, 0, -0.18, 0), mason = [-1, 1].map((s) => kit.person(site, s * 0.62, 0.12, 0.6, { coat: '#7c6a55', hair: '#4a3a34', size: 1.35, turn: Math.PI - s * 0.5 }))
    const king = kit.person(site, 0, 0.0, 1.15, { coat: '#23345e', trousers: '#1f2430', size: 1.6 }); kit.cone(king.head, '#e2b04a', 0.085, 0.13, 0, 0.13, 0, 6)
    const blocks = Array.from({ length: 12 }, (_, i) => { const b = kit.live(site, -0.6 + (i % 4) * 0.4, 0.72 + Math.floor(i / 4) * 0.28, -0.45); kit.box(b, i % 2 ? wall : '#b2ac9f', 0.38, 0.27, 0.6); return b })
    secret('stone', stone, {
      seconds: 9,
      cues: [[0.2, () => sound.hiss({ from: 500, to: 160, dur: 0.9, vol: 0.16 })], ...[1.7, 2.1, 2.5].map((s): [number, () => void] => [s, () => { sound.note(88, { voice: 'glass', dur: 0.12, vol: 0.12 }); sparks.burst(stone.localToWorld(new T.Vector3(0, 0.3, 0.15)), { n: 9, colors: ['#fff3c4', '#d9a53c'], up: 1.2 }) }]), [3, () => { for (const [i, n] of [55, 62, 67, 55, 62, 71].entries()) sound.note(n, { delay: i * 0.22, dur: 1.4, vol: 0.13 }) }], ...Array.from({ length: 12 }, (_, i): [number, () => void] => [4.75 + i * 0.13, () => sound.note(44 + (i % 3) * 2, { voice: 'wood', dur: 0.12, vol: 0.2 })]), [6.5, () => { sound.tune('67 72 76 79:3', { bpm: 230, voice: 'brass' }); sparks.burst(stone.localToWorld(new T.Vector3(0, 1.8, 0.6)), { n: 45, colors: ['#ba1f33', '#ffffff', '#1d3a72', '#e2b04a'], up: 2.6, speed: 1.8 }) }]],
      play(t) {
        const down = ramp(t, 0.15, 1), gone = t > 1 && t < 6.45
        site.visible = t > 0; upper.visible = !gone; upper.position.y = 0.72 - (t < 1 ? down * 0.8 : 0); upper.scale.y = t > 0 && t < 1 ? Math.max(0.02, 1 - down) : 1 + 0.12 * Math.max(0, hop(t, 6.45, 6.75))
        mason.forEach((m, i) => { const k = pop(part(t, 0.7 + i * 0.2, 1.1 + i * 0.2)) * (1 - ramp(t, 8.1, 8.6)); m.g.scale.setScalar(Math.max(0.01, 1.35 * k)); m.armR.rotation.x = -1.7 + (t < 3 ? 0.8 * Math.sin((t - 1.6) * 15.7) : -0.9); m.armL.rotation.x = t > 3 ? -2.5 : -0.8 })
        blocks.forEach((b, i) => { const a = 4.35 + i * 0.13, k = part(t, a, a + 0.4); b.visible = t > a && t < 6.6; b.position.y = 0.72 + Math.floor(i / 4) * 0.28 + 2.6 * (1 - k * k) })
        const kk = ramp(t, 3.2, 4.4) * (1 - ramp(t, 8.1, 8.7)); king.g.visible = kk > 0.01; king.g.scale.setScalar(Math.max(0.01, 1.6 * Math.min(1, kk * 3))); king.g.position.set(0, 0, 2.3 - 1.05 * kk); king.g.rotation.y = lerp(Math.PI, 0.1, ramp(t, 6.6, 7)); king.walk(t * 9, 0.6 * (kk > 0.02 && kk < 0.98 ? 1 : 0)); if (t > 6.8) king.armR.rotation.z = 2.4 + 0.4 * Math.sin(t * 9); else king.armR.rotation.z = 0
      },
      idle: (t) => { stone.scale.setScalar(1 + 0.035 * Math.max(0, Math.sin(t * 1.4))) },
      focus: 0.23, look: [0, 0.7, 0.3], photo: 3.3,
    })

    // ---------- the round red house ----------
    const sam = kit.group(root, SX, 0.03, SZ); sam.rotation.y = SAM
    // East is to the left. `plan` is squared up with the compass: +z is north, -x is east. The whole outside is one `shell`, so that it can be lifted off.
    const EAST = -0.3, shell = kit.live(sam), wings = kit.group(shell); wings.rotation.y = EAST - SAM
    // The square wings on the east side, and beyond a glass joint the new house from 2024, where the prison used to be.
    kit.block(wings, '#a5332c', 2.25, 0.92, 2.36, -2.66, 0.04, { roof: '#5a4348', floors: 2 }); kit.box(wings, '#8a2a25', 1.1, 0.06, 0.5, -2.7, 1.02, 0.04)
    kit.box(wings, kit.window, 0.1, 0.86, 1.7, -3.84, 0, 0.04); kit.block(wings, '#b5564a', 0.5, 1.12, 2.1, -4.14, 0.04, { roof: '#4d4a50', floors: 3 })
    const round = kit.group(shell)
    kit.disk(round, red, 2.0, 0.95, 0, 0, 0, 2.0, 48); kit.disk(round, '#7f2b28', 2.05, 0.1, 0, 0, 0, 2.05, 48); kit.lathe(round, '#e9ddc6', [[1.3, 0.95], [2.06, 0.95], [2.06, 1.03], [1.3, 1.1]], 0, 0, 0, 48)
    kit.lathe(round, red, [[1.36, 1.0], [1.5, 1.0], [1.5, 1.78], [1.36, 1.78], [1.36, 1.0]], 0, 0, 0, 48)
    kit.disk(round, '#5c2f2b', 1.38, 0.05, 0, 1.05, 0, 1.38, 40)
    for (let i = 0; i < 22; i++) { const a = (i / 22) * TAU; for (const [r, y, h] of [[2.0, 0.34, 0.36], [1.5, 1.28, 0.3]]) { const g = kit.group(round, Math.sin(a) * r, y, Math.cos(a) * r); g.rotation.y = a; if (r > 1.9 && (i === 0 || i === 1 || i === 21)) continue; kit.box(g, '#f3e6cf', 0.24, h + 0.06, 0.03, 0, -0.03, 0); kit.box(g, kit.window, 0.17, h, 0.05) } }
    const porch = kit.group(round, 0, 0, 1.95); kit.box(porch, '#e9ddc6', 1.3, 0.12, 0.7, 0, 0.72, 0.1); for (const x of [-0.58, 0.58]) kit.disk(porch, '#e9ddc6', 0.06, 0.72, x, 0, 0.38); kit.box(porch, '#4a2b24', 0.8, 0.62, 0.1, 0, 0, 0.03); kit.box(porch, kit.window, 0.3, 0.42, 0.12, -0.19, 0.1, 0.03); kit.box(porch, kit.window, 0.3, 0.42, 0.12, 0.19, 0.1, 0.03); kit.sign(porch, 'SAMFUNDET', 0.24, 0, 0.98, 0.42, { bg: '#7f2b28', ink: '#ffe9c8' })
    const ringG = kit.live(shell), crown = kit.live(ringG), lid = kit.live(crown, 0, 1.78, 0) // `crown` is for the show below, `lid` for this one
    kit.cone(lid, '#5a4348', 1.66, 0.52, 0, 0, 0, 48); kit.disk(lid, '#e9ddc6', 1.6, 0.05, 0, -0.03, 0, 1.6, 48); kit.disk(lid, red, 0.34, 0.3, 0, 0.38, 0, 0.34, 20); kit.cone(lid, '#5a4348', 0.42, 0.22, 0, 0.68, 0, 20); kit.ball(lid, '#e2b04a', 0.06, 0, 0.93, 0)
    const floor = kit.live(ringG, 0, 1.12, 0); kit.disk(floor, '#e8c98a', 1.3, 0.08, 0, 0, 0, 1.3, 40); kit.ring(floor, '#f3efe4', 1.24, 0.07, 0, 0.1, 0).rotation.x = HALF
    const horse = kit.live(floor); kit.ball(horse, '#f3efe8', 0.33, 0, 0.5, 0, 0.18, 0.16); kit.rod(horse, '#f3efe8', [0.22, 0.55, 0], [0.4, 0.85, 0], 0.08); kit.ball(horse, '#f3efe8', 0.15, 0.47, 0.87, 0, 0.085, 0.075); kit.cone(horse, '#e4553d', 0.05, 0.22, 0.4, 0.93, 0); kit.rod(horse, '#d8c7a8', [-0.3, 0.56, 0], [-0.46, 0.28, 0], 0.045); kit.box(horse, '#d94f7d', 0.26, 0.05, 0.3, 0, 0.64, 0)
    const hooves = [[0.2, 0.09], [0.2, -0.09], [-0.2, 0.09], [-0.2, -0.09]].map(([x, z]) => { const l = kit.live(horse, x, 0.42, z); kit.rod(l, '#e6e0d4', [0, 0, 0], [0, -0.4, 0], 0.04); return l })
    const rider = kit.person(horse, 0, 0.68, 0, { coat: '#f2b632', trousers: '#f2b632', size: 1.15, turn: HALF })
    const band = [-0.62, 0, 0.62].map((x, i) => { const p = kit.person(floor, x, 0.08, i === 1 ? 0.35 : -0.1, { coat: ['#26222c', '#e4553d', '#2fa3a0'][i], hair: ['#e0b04a', '#2b2024', '#a8562e'][i], size: 1.5 }); if (i !== 1) { const g = kit.group(p.g, 0, 0.24, 0.13); g.rotation.z = 0.5; kit.ball(g, i ? '#f2b632' : '#d94f7d', 0.1, -0.06, 0, 0, 0.075, 0.025); kit.box(g, '#4a2b24', 0.26, 0.025, 0.02, 0.12, -0.01, 0) } else kit.rod(p.g, '#33394a', [0, 0, 0.14], [0, 0.4, 0.14], 0.012); return p })
    const hall = (x: number, y: number, z: number) => ringG.localToWorld(new T.Vector3(x, y, z))
    const oompah = '60 67 64 67 60 67 64 67 62 67 65 67 62 67 65 67'
    act('samfundet', ringG, {
      seconds: 10,
      cues: [[0.1, () => sound.glide(200, 620, { dur: 0.9 })], [1, () => sound.tune(oompah, { bpm: 330, voice: 'wood', vol: 0.12 })], [1, () => sound.tune('84:.5 83:.5 82:.5 83:.5 84:.5 83:.5 82:.5 81:.5 79:2 r:2 81:.5 80:.5 79:.5 80:.5 81:.5 80:.5 79:.5 78:.5 77:2', { bpm: 330, voice: 'brass', vol: 0.07 })], [4.4, () => { sound.hiss({ from: 900, to: 3000, dur: 0.5, vol: 0.18 }); sparks.burst(hall(0, 2.1, 0.2), { n: 50, colors: ['#ffffff', '#d9d4e6'], up: 1.2, speed: 1.6, gravity: 0.6, life: 1 }) }], ...Array.from({ length: 16 }, (_, i): [number, () => void] => [4.9 + i * 0.24, () => { sound.note([40, 40, 43, 45][Math.floor(i / 4)], { voice: 'brass', dur: 0.22, vol: 0.16 }); sound.note([52, 52, 55, 57][Math.floor(i / 4)] + 7, { voice: 'brass', dur: 0.2, vol: 0.1 }); if (i % 2) sound.hiss({ from: 3500, to: 1800, dur: 0.1, vol: 0.14 }) }]), [6, () => sparks.burst(hall(-1, 2.4, 0.4), { n: 24, colors: suits, up: 3 })], [7.4, () => sparks.burst(hall(1, 2.4, 0.4), { n: 24, colors: suits, up: 3 })]],
      play(t) {
        const open = hold(t, 0.1, 1, 8.9, 9.8), rock = t > 4.6
        lid.position.set(-0.3 * open, 1.78 + 1.9 * open, -1.7 * open); lid.rotation.x = -0.75 * open
        floor.position.y = 1.12 + 0.62 * open
        horse.visible = t > 0.3 && !rock; const a = t * 2.1; horse.position.set(Math.cos(a) * 0.78, 0.08 + 0.05 * Math.abs(Math.sin(t * 11)), Math.sin(a) * 0.78); horse.rotation.y = -a - HALF
        hooves.forEach((l, i) => (l.rotation.z = 0.55 * Math.sin(t * 11 + (i % 3 ? Math.PI : 0)))); const flip = hop(t, 2.4, 3.2); rider.g.position.y = 0.68 + 0.55 * flip; rider.g.rotation.x = -TAU * ramp(t, 2.4, 3.2); rider.armL.rotation.z = -1.7; rider.armR.rotation.z = 1.7
        band.forEach((p, i) => { p.g.visible = rock && t < 9.4; p.g.position.y = 0.08 + 0.14 * Math.abs(Math.sin((t - 4.9) * 13.1 / 2 + i)); p.head.rotation.x = 0.45 * Math.sin(t * 13.1); p.armR.rotation.x = -0.9 + 0.5 * Math.sin(t * 26); p.armL.rotation.set(-1, 0, -0.5); p.legL.rotation.z = -0.2; p.legR.rotation.z = 0.2; if (i === 1) p.armL.rotation.set(0, 0, -2.6) })
      },
      focus: 0.28, look: [0, 1.9, 0],
    })

    // ---------- lost in the round house ----------
    // The house comes off like a cake dome. The rooms lie as on the society's own map (samfundet.no/en/information/overview-map), its floors pressed into one:
    // the round entrance hall in the west, a long sloping stair to the east, the party rooms to the north, the club to the south, the smallest stage at the far end.
    const inside = kit.live(sam), plan = kit.group(inside); plan.rotation.y = EAST - SAM
    const cream = '#efe3cb', at2 = (a: number, r: number): [number, number] => [Math.sin(a) * r, Math.cos(a) * r]
    const low = (x0: number, z0: number, x1: number, z1: number, y = 0, h = 0.34, c = cream) => { const w = kit.box(plan, c, Math.hypot(x1 - x0, z1 - z0) + 0.03, h, 0.045, (x0 + x1) / 2, y, (z0 + z1) / 2); w.rotation.y = -Math.atan2(z1 - z0, x1 - x0) }
    const bend = (r: number, from: number, to: number, y = 0, h = 0.34, c = cream) => { const n = Math.max(1, Math.round((to - from) / 0.14)); for (let i = 0; i < n; i++) low(...at2(lerp(from, to, i / n), r), ...at2(lerp(from, to, (i + 1) / n), r), y, h, c) }
    const slab = (c: string, x0: number, x1: number, z0: number, z1: number, h: number) => kit.box(plan, c, x1 - x0, h, z1 - z0, (x0 + x1) / 2, 0, (z0 + z1) / 2)
    const RED = '#b8382f', IN = 1.12, OUT = 1.9
    { // the round part: a hall with pillars, and a ring of little rooms around it
      kit.disk(plan, '#5b5561', OUT, 0.04, 0, 0, 0, OUT, 48); kit.disk(plan, '#8c8577', IN, 0.05, 0, 0, 0, IN, 40); kit.ring(plan, '#5b5561', 0.62, 0.02, 0, 0.05, 0).rotation.x = HALF
      kit.disk(plan, kit.glow('#ffe2a0', '#ffe9b8'), 0.13, 0.06) // the foundation stone, under glass
      for (const [c, a, b] of [['#7d5a45', 1.02, 1.74], ['#9b9184', 1.74, 2.42], ['#c98f7a', 2.42, 3.42], ['#6d4a63', 3.42, 4.48], ['#4d6b73', 4.96, 5.72], ['#b9a676', 5.72, 6.78]] as const) kit.mesh(plan, new T.RingGeometry(IN, OUT, 8, 1, a - HALF, b - a).rotateX(-HALF), c, 0, 0.045, 0)
      for (const a of [0.5, 1.02, 1.74, 2.42, 3.42, 4.48, 4.96, 5.72]) low(...at2(a, IN), ...at2(a, OUT))
      for (const [a, r0, r1] of [[2.95, IN, 1.52], [3.8, 1.45, OUT], [1.38, IN, 1.48], [6.0, 1.42, OUT]]) low(...at2(a, r0), ...at2(a, r1)) // nooks that lead nowhere
      bend(OUT, 0.92, 4.14, 0, 0.36, RED); bend(OUT, 4.4, 4.52, 0, 0.36, RED); bend(OUT, 4.92, 6.86, 0, 0.36, RED)
      for (const [a, b] of [[0.98, 1.1], [1.6, 1.98], [2.2, 2.8], [3.04, 3.7], [3.94, 4.52], [4.92, 5.0], [5.66, 6.1], [6.36, 6.82]]) bend(IN, a, b)
      for (let i = 0; i < 6; i++) { const [x, z] = at2(0.24 + i * TAU / 6, 0.86); kit.disk(plan, '#7a6243', 0.05, 0.34, x, 0.04, z); kit.cone(plan, '#e2b04a', 0.09, 0.09, x, 0.42, z).rotation.x = Math.PI }
      for (let i = 0; i < 7; i++) { const [x, z] = at2(1.12 + i * 0.09, 1.74); kit.cone(plan, suits[i % 8], 0.075, 0.24, x, 0.06, z, 7) } // cloakroom
      for (const [a, r, w, h] of [[1.86, 1.75, 0.2, 0.2], [2.32, 1.72, 0.22, 0.14], [2.32, 1.72, 0.14, 0.26]]) { const [x, z] = at2(a, r); kit.box(plan, '#b98a56', w, h, w, x, 0.05, z) }
      { const [x, z] = at2(2.94, 1.74); const g = kit.group(plan, x, 0.05, z); g.rotation.y = 2.94 + Math.PI; kit.box(g, '#8a5a3c', 0.5, 0.14, 0.14); kit.box(g, kit.window, 0.36, 0.2, 0.02, 0, 0.15, -0.04) } // make-up table
      for (let i = 0; i < 6; i++) { const [x, z] = at2(3.52 + i * 0.1, 1.72); kit.cone(plan, suits[(i * 3 + 2) % 8], 0.08, 0.28, x, 0.06, z, 6) } // costumes
      for (const a of [5.12, 5.3, 5.48]) { const [x, z] = at2(a, 1.42); const b = kit.box(plan, '#2f4a50', 0.27, 0.16, 0.1, x, 0.05, z); b.rotation.y = a } // the bar
      for (const [a, r] of [[5.95, 1.62], [6.28, 1.5], [6.6, 1.66]]) { const [x, z] = at2(a, r); kit.box(plan, '#8a5a3c', 0.3, 0.12, 0.17, x, 0.05, z); kit.box(plan, '#fffaf0', 0.1, 0.1 + 0.12 * dice(a), 0.1, x + 0.06, 0.17, z) } // paperwork
    }
    { // the square part, every room on a level of its own
      for (let i = 0; i < 8; i++) slab(i % 2 ? '#8b8a80' : '#77767c', -1.1 - (i + 1) * 0.18, -1.1 - i * 0.18, -0.24, 0.24, 0.05 + (i + 1) * 0.031)
      slab('#77767c', -3.1, -2.54, -0.42, 0.42, 0.3)
      slab('#c9a15f', -3.1, -1.72, 0.42, 1.2, 0.26); slab('#4b3563', -3.1, -1.72, -1.12, -0.42, 0.18); slab('#7b3f86', -3.76, -3.1, 0.12, 1.2, 0.4); slab('#5f7a5a', -3.76, -3.1, -1.12, 0.12, 0.34); slab('#8c8577', -2.54, -1.8, 0.24, 0.42, 0.12); slab('#8c8577', -2.54, -1.8, -0.42, -0.24, 0.12)
      low(-3.76, 1.2, -1.5, 1.2, 0, 0.6, RED); low(-3.76, -1.12, -1.55, -1.12, 0, 0.7, RED); low(-3.76, -1.12, -3.76, 1.2, 0, 0.72, RED)
      low(-1.72, 0.86, -1.72, 1.2, 0, 0.56); low(-1.72, 0.42, -2.62, 0.42, 0, 0.56); low(-2.98, 0.42, -3.1, 0.42, 0, 0.62); low(-1.8, 0.24, -2.54, 0.24, 0, 0.5); low(-1.8, -0.24, -2.54, -0.24, 0, 0.5); low(-1.72, -0.42, -3.1, -0.42, 0, 0.5); low(-2.54, 0.24, -2.54, 0.42, 0, 0.5); low(-2.54, -0.24, -2.54, -0.42, 0, 0.5)
      low(-3.1, 0.42, -3.1, 0.62, 0, 0.68); low(-3.1, 0.94, -3.1, 1.2, 0, 0.68); low(-3.1, 0.42, -3.1, -0.56, 0, 0.66); low(-3.1, -0.9, -3.1, -1.12, 0, 0.62); low(-3.1, 0.12, -3.26, 0.12, 0, 0.7); low(-3.6, 0.12, -3.76, 0.12, 0, 0.7)
      // Knut Knaus painted people racing along the wall of the stair.
      for (let i = 0; i < 6; i++) { const x = -1.9 - i * 0.12, y = 0.28 + i * 0.016, c = ['#d98a3a', '#7f9a4a', '#c4502f'][i % 3]; kit.rod(plan, c, [x, y, -0.21], [x - 0.05, y + 0.09, -0.21], 0.018); kit.rod(plan, c, [x, y, -0.21], [x + 0.05, y - 0.06, -0.21], 0.01); kit.rod(plan, c, [x, y, -0.21], [x - 0.04, y - 0.07, -0.21], 0.01); kit.ball(plan, '#e8c4a0', 0.022, x - 0.06, y + 0.12, -0.2) }
      for (const x of [-2.0, -2.2, -2.4]) for (const z of [0.33, -0.33]) kit.box(plan, '#b98a56', 0.12, 0.1 + 0.16 * dice(x * 9, z), 0.12, x, 0.12, z)
      for (const x of [-2.05, -2.5]) { kit.disk(plan, '#fffaf0', 0.16, 0.03, x, 0.4, 0.98); kit.disk(plan, '#8a5a3c', 0.03, 0.14, x, 0.26, 0.98); kit.ball(plan, kit.glow('#ffd58a', '#fff3d6'), 0.03, x, 0.47, 0.98) }
      kit.box(plan, '#4a2b24', 0.5, 0.06, 0.34, -3.44, 0.4, 0.98)
      for (let i = 0; i < 5; i++) for (const y of [0, 0.13]) kit.box(plan, suits[(i * 2 + (y ? 3 : 0)) % 8], 0.07, 0.11, 0.16, -3.69, 0.36 + y, -0.98 + i * 0.17)
      kit.box(plan, '#8a5a3c', 0.18, 0.11, 0.3, -3.42, 0.34, -0.82)
      for (const [x, z, c] of [[-1.95, -0.9, '#e2572f'], [-2.25, -0.65, '#2fa3a0'], [-2.55, -0.95, '#f2b632'], [-2.85, -0.62, '#d94f7d']] as const) kit.disk(plan, kit.glow(c), 0.12, 0.012, x, 0.18, z)
    }
    const extra = (x: number, y: number, z: number, coat: string, turn: number, hair = '#2b2024') => kit.person(plan, x, y, z, { coat, turn, hair, size: 0.72 })
    const diners = [extra(-2.27, 0.26, 1.02, '#33394a', -1.2), extra(-2.76, 0.26, 1.04, '#d94f7d', 1.2, '#e0b04a')], trio = [extra(-3.58, 0.46, 1.02, '#e4553d', 2.6), extra(-3.34, 0.46, 1.04, '#2fa3a0', 3.4, '#e0b04a')], reader = extra(-3.58, 0.34, -0.72, '#3f8f5a', HALF, '#c9c4bd')
    const club = [[-2.0, -0.62, '#8fd0e8'], [-2.2, -0.96, '#3b78b8'], [-2.86, -0.96, '#e2572f']].map(([x, z, c], i) => extra(x as number, 0.18, z as number, c as string, i * 1.7, ['#a8562e', '#2b2024', '#e0b04a'][i])), keeper = extra(...((([x, z]) => [x, 0.05, z])(at2(5.3, 1.66)) as V3), '#f3efe4', 5.3 + Math.PI)
    trio.forEach((p, i) => { const g = kit.group(p.g, 0, 0.24, 0.13); g.rotation.z = 0.5; kit.ball(g, i ? '#f2b632' : '#3b78b8', 0.1, -0.06, 0, 0, 0.075, 0.025); kit.box(g, '#4a2b24', 0.26, 0.025, 0.02, 0.12, -0.01, 0) })
    const disco = kit.live(plan, -2.45, 0.95, -0.78); kit.ball(disco, kit.glow('#dfe8ff', '#ffffff'), 0.11); for (let i = 0; i < 10; i++) kit.box(disco, suits[i % 8], 0.05, 0.05, 0.05, ...([Math.sin(i * 2.4) * 0.09, (i / 9 - 0.5) * 0.14, Math.cos(i * 2.4) * 0.09] as V3))
    const brooms = [0, 1, 2].map((i) => { const [x, z] = at2(1.98 + i * 0.1, 1.76), g = kit.live(plan, x, 0.05, z); g.rotation.y = 2.08 + Math.PI; const b = kit.live(g); kit.rod(b, '#c9a15f', [0, 0, 0], [0, 0.5, 0], 0.014); kit.box(b, suits[i], 0.13, 0.1, 0.05); return b })
    // The great hall sits on top of all that: seats in a ring as in a circus, and the stage in the east.
    const hall2 = kit.live(ringG), arena = kit.group(hall2, 0, 1.28, 0); arena.rotation.y = EAST - SAM
    kit.disk(arena, '#c9955a', 1.35, 0.04, 0, 0, 0, 1.35, 40); kit.box(arena, '#7a4a30', 0.62, 0.2, 1.2, -0.92, 0.02, 0); kit.box(arena, '#a3262b', 0.05, 0.62, 1.1, -1.18, 0.1, 0)
    const seated: T.Object3D[] = []
    for (let r = 0; r < 3; r++) for (let i = 0; i < 9 + r * 3; i++) { const a = lerp(-0.75, Math.PI + 0.75, i / (8 + r * 3)), [x, z] = at2(a, 0.62 + r * 0.26); kit.box(arena, '#8f2f2a', 0.24, 0.06 + r * 0.11, 0.2, x, 0.02, z).rotation.y = a; const g = kit.live(arena, x, 0.08 + r * 0.11, z); g.rotation.y = a + Math.PI; kit.cone(g, suits[(i * 3 + r) % 8], 0.075, 0.2, 0, 0, 0, 8); kit.ball(g, ['#f0c09a', '#8d5a3c', '#e0a57a'][(i + r) % 3], 0.055, 0, 0.21, 0); kit.ball(g, ['#2b2024', '#e0b04a', '#a8562e', '#6d4630'][(i * 5 + r) % 4], 0.057, 0, 0.225, -0.014, 0.048); seated.push(g) }

    const seeker = kit.live(sam, 0.85, 0.04, 2.6), who = kit.person(seeker, 0, 0, 0, { coat: '#f2b632', trousers: '#f2b632', hair: '#a8562e', size: 1.35, turn: 0.3 })
    const map = kit.live(who.g, 0, 0.26, 0.17); kit.box(map, '#fffaf0', 0.26, 0.18, 0.012); kit.box(map, '#e4553d', 0.16, 0.02, 0.016, 0, 0.05, 0.002); kit.box(map, '#3b78b8', 0.02, 0.12, 0.016, 0.05, 0.03, 0.002); map.rotation.x = -0.6
    const horsey = kit.live(who.head); kit.ball(horsey, '#f3efe8', 0.125, 0, 0.09, 0, 0.14); kit.ball(horsey, '#f3efe8', 0.075, 0, 0.05, 0.15, 0.065, 0.11); for (const s of [-1, 1]) { kit.cone(horsey, '#f3efe8', 0.035, 0.1, s * 0.07, 0.19, -0.01, 6); kit.ball(horsey, '#241d2b', 0.02, s * 0.085, 0.12, 0.08); kit.ball(horsey, '#6b5148', 0.012, s * 0.03, 0.06, 0.25) } kit.box(horsey, '#a8562e', 0.04, 0.22, 0.1, 0, 0.04, -0.13)
    const hole = kit.live(seeker, 1.45, 0, 0.1); kit.disk(hole, '#4b4a50', 0.24, 0.03); const cover = kit.live(hole, 0, 0.03, 0); kit.disk(cover, '#77757c', 0.23, 0.04); kit.box(cover, '#5f5d65', 0.3, 0.01, 0.04, 0, 0.04, 0)
    // From the plan to the student's own starting point.
    const own = (x: number, y: number, z: number, into = new T.Vector3()) => { const a = EAST - SAM; return into.set(x * Math.cos(a) + z * Math.sin(a) - 0.85, y - 0.04, z * Math.cos(a) - x * Math.sin(a) - 2.6) }
    // Where the poor thing is: second, x, z, height of the floor. The same place twice is a stop.
    const [bx, bz] = at2(2.08, 1.45), [ox, oz] = at2(6.23, 1.36), WAY = [[1.15, 1.36, 1.46, 0.04], [1.75, 0.86, 0.93, 0.05], [2.3, 0.2, 0.3, 0.05], [2.9, 0.2, 0.3, 0.05], [3.5, bx, bz, 0.05], [4.1, bx, bz, 0.05], [4.75, ox, oz, 0.05], [5.3, ox, oz, 0.05], [5.75, -0.4, 0.1, 0.05], [6.05, -1.1, 0, 0.05], [6.75, -2.54, 0, 0.3], [6.95, -2.8, 0.1, 0.3], [7.3, -2.8, 0.7, 0.26], [7.9, -2.8, 0.7, 0.26], [8.15, -3.1, 0.78, 0.35], [8.35, -3.4, 0.6, 0.4], [9, -3.4, 0.6, 0.4], [9.3, -3.43, 0.12, 0.4], [9.6, -3.36, -0.42, 0.34], [10.2, -3.36, -0.42, 0.34], [10.55, -3.1, -0.73, 0.32], [10.9, -2.52, -0.72, 0.18], [11.9, -2.52, -0.72, 0.18], [12.4, -1.72, -0.76, 0.12], [12.65, -1.36, -0.7, 0.05], [13.3, -1.36, -0.7, 0.05]]
    const way = (t: number) => { const n = Math.min(WAY.length - 1, Math.max(1, WAY.findIndex(([s]) => s > t) >>> 0)), [a, x0, z0, y0] = WAY[n - 1], [b, x1, z1, y1] = WAY[n], k = part(t, a, b), still = Math.hypot(x1 - x0, z1 - z0) < 0.01; return { x: lerp(x0, x1, k), z: lerp(z0, z1, k), y: lerp(y0, y1, k), still, since: t - a, turn: still ? Math.atan2(x0 - WAY[Math.max(0, n - 2)][1], z0 - WAY[Math.max(0, n - 2)][2]) : Math.atan2(x1 - x0, z1 - z0) } }
    // The name of the room, as the student enters it.
    const names = ([['RUNDHALLEN', 0, 0.75, 0, 1.75, 2.9], ['CUPBOARD', bx, 0.75, bz - 0.25, 3.35, 4.2], ['OFFICE', ox - 0.1, 0.75, oz - 0.2, 4.6, 5.4], ['SELSKAPSSIDEN', -2.3, 1.05, 0.1, 7.1, 8], ['KNAUS', -3.45, 1.1, 0.6, 8.25, 9.1], ['LIBRARY', -3.45, 1, -0.5, 9.45, 10.35], ['KLUBBEN', -2.45, 1.3, -0.8, 10.75, 12], ['COSTUMES', -1.3, 0.8, -1.05, 12.55, 13.4]] as const).map(([text, x, y, z, a, b]) => { const g = kit.live(plan, x, y, z); g.rotation.set(-0.6, 0.2 - EAST, 0, 'YXZ'); kit.sign(g, text, 0.2, 0, 0, 0, { bg: '#7f2b28', ink: '#ffe9c8' }); return { g, a, b } })
    const crumbs = Array.from({ length: 60 }, (_, i) => { const s = 1.8 + i * 0.18, { x, y, z, still } = way(s), g = kit.live(plan, x, y + 0.012, z); kit.disk(g, '#ffd23f', 0.042, 0.014, 0, 0, 0, 0.042, 8); return { g, s, still } }).filter(({ g, still }) => { if (still) plan.remove(g); return !still })
    const gaze = kit.live(seeker), GAZE = [[0, 0.7, 0.5, 1.2], [1.4, 0.5, 0.6, 0.7], [2.6, -0.1, 0.2, 0], [5.6, -0.2, 0.2, 0.1], [7.2, -2.4, 0.4, -0.1], [9.2, -2.4, 0.4, -0.1], [10.6, -2.4, 0.4, -0.5], [11.9, -2.4, 0.4, -0.5], [12.8, -1.6, 0.4, -0.5], [13.9, -0.2, 1.3, 0], [15.8, -0.2, 1.3, 0], [17, 1.3, 0.4, 1.2]]
    const DOWN = 16.3
    secret('lost', seeker, {
      seconds: 18.8, solo: true, // the round house comes off
      cues: [[0.4, () => sound.tune('72 74 76', { bpm: 260, voice: 'wood' })], [1.3, () => sound.glide(200, 760, { dur: 1.1, vol: 0.12 })], ...WAY.flatMap(([s], i) => (i > 2 && i < WAY.length - 1 && WAY[i + 1][1] !== WAY[i][1] ? [0, 0.14].map((d, k): [number, () => void] => [s + d, () => sound.note(76 + ((i * 3 + k * 2) % 7), { voice: 'wood', dur: 0.05, vol: 0.12 })]) : [])),
        [3.55, () => { sound.glide(700, 160, { dur: 0.35, vol: 0.14 }); [0, 0.12, 0.22].forEach((delay, i) => sound.note(50 - i * 3, { voice: 'wood', delay, dur: 0.1, vol: 0.2 })) }], [4.8, () => sound.tune('60 60', { bpm: 400, voice: 'wood', vol: 0.14 })], [7.3, () => sound.tune('76 79 76', { bpm: 300, voice: 'glass', vol: 0.08 })], [8.3, () => sound.tune('52 55 57 55 52', { bpm: 460, voice: 'brass', vol: 0.1 })], [9.65, () => sound.hiss({ from: 6000, to: 5000, dur: 0.5, vol: 0.14 })],
        ...[0, 1, 2, 3].map((i): [number, () => void] => [10.85 + i * 0.27, () => { sound.note(38, { voice: 'brass', dur: 0.12, vol: 0.2 }); sound.note(62 + [0, 3, 7, 3][i], { voice: 'organ', dur: 0.12, vol: 0.08 }) }]), [12.8, () => sound.glide(300, 900, { dur: 0.2 })], [13.2, () => sound.glide(760, 200, { dur: 1, vol: 0.12 })],
        [14.5, () => { sound.tune('60:.5 60:.5 60:.5 64 67 72:3', { bpm: 300, voice: 'brass', vol: 0.13 }); sound.hiss({ from: 900, to: 3000, dur: 1.4, vol: 0.2 }); sparks.burst(hall(0, 2.2, 0), { n: 50, colors: suits, up: 3 }) }], [15.8, () => sound.glide(900, 120, { dur: 0.6, vol: 0.14 })], [DOWN + 0.05, () => { sound.note(48, { voice: 'wood', dur: 0.3, vol: 0.3 }); sound.tune('67 72 76:2', { bpm: 260, voice: 'brass' }) }]],
      play(t) {
        // The house: up and away, back without its roof, and then the roof.
        const up = ramp(t, 1.3, 2.7) * (1 - ramp(t, 13.2, 14.3)), top = hold(t, 2.7, 2.8, 15.8, 16.8); shell.position.set(0, 5.5 * up, -1.5 * up); shell.visible = up < 0.98; inside.visible = t > 0 && t < 14.4; crown.position.y = 3.4 * top; crown.visible = top < 0.98; hall2.visible = top > 0
        const p = who.g, w = way(t), horse = t > 12.9 && t < 18; horsey.visible = horse; horsey.scale.setScalar(horse ? Math.max(0.01, pop(part(t, 12.9, 13.2)) * (1 - ramp(t, 17.7, 18))) : 1)
        let scale = 1.35; map.visible = t < 12.8 || t > 18; who.head.rotation.set(0, 0, 0); who.walk(0); who.armL.rotation.set(-1.1, 0, 0); who.armR.rotation.set(-1.1, 0, 0)
        if (t < 1.15) { const k = part(t, 0.35, 1.15), d = own(1.36, 0.04, 1.46, new T.Vector3()); p.position.set(d.x * k, 0, d.z * k); p.rotation.y = t > 0.3 ? lerp(0.3, Math.PI + 0.35, ramp(t, 0.3, 0.55)) : 0.3; who.legL.rotation.x = Math.sin(t * 14) * 0.7 * +(k > 0); who.legR.rotation.x = -who.legL.rotation.x }
        else if (t < 13.7) {
          own(w.x, w.y, w.z, p.position); scale = lerp(1.35, 0.86, ramp(t, 1.1, 1.6)); p.rotation.y = w.turn + EAST - SAM
          if (w.still) { who.head.rotation.y = 0.9 * Math.sin(w.since * 9); p.position.y += 0.1 * hop(w.since, 0, 0.25) } else { who.legL.rotation.x = Math.sin(t * 24) * 0.9; who.legR.rotation.x = -who.legL.rotation.x; p.position.y += 0.02 * Math.abs(Math.sin(t * 24)) }
          if (t > 10.9 && t < 11.9) { p.rotation.y += Math.sin(t * 11.6) * 1.2; p.position.y += 0.09 * Math.abs(Math.sin((t - 10.85) * 11.6)); who.armR.rotation.set(0, 0, 2.6); who.armL.rotation.set(0, 0, -0.9) }
          scale *= 1 - 0.99 * ramp(t, 13.45, 13.7)
        } else if (t < DOWN) {
          const bow = hold(t, 14.8, 15.05, 15.25, 15.5); own(-0.78, 1.5, 0, p.position); p.position.y -= 0.5 * ramp(t, 15.8, 16.05); scale = 0.95 * Math.max(0.01, pop(part(t, 14.2, 14.45)) * (1 - ramp(t, 15.9, 16.05)))
          p.rotation.y = 0.75 + EAST - SAM + 0.5 * Math.sin(t * 5) * (1 - ramp(t, 14.7, 14.9)); p.rotation.x = 0; who.head.rotation.x = 1.1 * bow; who.armL.rotation.set(-0.9 * bow, 0, -0.5 - 1.6 * (1 - bow)); who.armR.rotation.set(-0.9 * bow, 0, 0.5 + 1.6 * (1 - bow))
        } else {
          const out = pop(part(t, DOWN + 0.05, DOWN + 0.35)), k = part(t, 17.4, 18.3); p.position.set(1.45 * (1 - k), -0.45 * (1 - out) + 0.45 * hop(t, 17, 17.4) - 0.25 * (1 - ramp(t, 17, 17.4)), 0.1 * (1 - k)); scale = 1.35 * Math.max(0.01, Math.min(1, out))
          p.rotation.y = k > 0 && k < 1 ? -1.4 : k ? lerp(-1.4, 0.3, ramp(t, 18.3, 18.6)) : 0; who.head.rotation.y = k ? 0 : 0.8 * Math.sin((t - DOWN) * 8); if (k > 0 && k < 1) { who.legL.rotation.x = Math.sin(t * 14) * 0.7; who.legR.rotation.x = -who.legL.rotation.x }
        }
        p.scale.setScalar(Math.max(0.001, scale))
        cover.position.set(0.42 * hold(t, DOWN, DOWN + 0.25, 17.7, 18.1), 0.03 + 0.5 * hop(t, DOWN, DOWN + 0.45) + 0.2 * hop(t, 17.7, 18.1), 0)
        // Everybody who knows the way.
        brooms.forEach((b, i) => { const k = part(t, 3.5 + i * 0.12, 3.8 + i * 0.12); b.rotation.set(1.25 * k * k, 0, (i - 1) * 0.35 * k) })
        diners.forEach((d, i) => { const s = hold(t, 7.3, 7.5, 8.1, 8.4); d.head.rotation.y = (i ? 1 : -1) * 0.9 * s; d.armR.rotation.x = -1.2 - 0.3 * Math.sin(t * 3 + i * 2) })
        trio.forEach((d, i) => { const s = Math.sin(t * 11 + i); d.g.position.y = 0.46 + 0.05 * Math.abs(s); d.armR.rotation.x = -0.9 + 0.5 * Math.sin(t * 22); d.armL.rotation.set(-1, 0, -0.5); d.head.rotation.x = 0.3 * s })
        const hush = hold(t, 9.6, 9.75, 10.2, 10.4); reader.armR.rotation.set(-2.5 * hush - 0.9 * (1 - hush), 0, -0.45 * hush); reader.armL.rotation.x = -0.9; reader.head.rotation.x = 0.35 * (1 - hush)
        club.forEach((d, i) => { const b = t * 11.6 + i; d.g.position.y = 0.18 + 0.07 * Math.abs(Math.sin(b)); d.g.rotation.y = i * 1.7 + 0.8 * Math.sin(b / 2); d.armR.rotation.z = 1.6 + Math.sin(b); d.armL.rotation.z = -1.6 + Math.sin(b) }); disco.rotation.y = t * 2; keeper.armR.rotation.x = -1 + 0.4 * Math.sin(t * 7)
        seated.forEach((g, i) => { g.position.y = 0.08 + [0, 0.11, 0.22][i < 9 ? 0 : i < 21 ? 1 : 2] + 0.1 * Math.abs(Math.sin(t * 9 + i * 1.3)) * hold(t, 14.4, 14.7, 15.6, 16.1) })
        names.forEach(({ g, a, b }) => { const k = pop(part(t, a, a + 0.25)) * (1 - ramp(t, b - 0.15, b)); g.visible = k > 0.02 && t < 13.5; g.scale.setScalar(Math.max(0.01, k)) })
        crumbs.forEach(({ g, s }) => (g.visible = t > s))
        const n = Math.max(1, GAZE.findIndex(([s]) => s > t) < 0 ? GAZE.length - 1 : GAZE.findIndex(([s]) => s > t)), A = GAZE[n - 1], B = GAZE[n], k = ramp(t, A[0], B[0]); own(lerp(A[1], B[1], k), lerp(A[2], B[2], k), lerp(A[3], B[3], k), gaze.position)
      },
      idle: (t) => { who.head.rotation.y = 0.6 * Math.sin(t * 1.3); map.rotation.z = Math.floor(t / 2.5) % 2 ? Math.PI * ramp(t % 2.5, 0, 0.3) : Math.PI * (1 - ramp(t % 2.5, 0, 0.3)) },
      focus: 0.32, look: gaze, walk: [[0, 4, 32, 0.8], [1.2, 4, 32, 0.8], [2.9, 2, 56, 0.5], [5.6, 2, 56, 0.5], [7.2, -6, 57, 0.4], [11.9, -6, 57, 0.4], [14.1, 6, 46, 0.56], [15.8, 6, 46, 0.56], [17, 10, 34, 0.58]], photo: 11.2,
    })

    // ---------- the secret name ----------
    const board = kit.live(root, 1.5, 0.04, 9.9)
    board.scale.setScalar(0.88)
    for (const x of [-1.25, 1.25]) { kit.rod(board, '#6a4a38', [x, 0, 0], [x, 2.1, 0], 0.05); kit.rod(board, '#6a4a38', [x, 1, 0], [x, 0, -0.45], 0.035) }
    kit.box(board, '#3a2f3c', 2.6, 0.95, 0.08, 0, 1.05, -0.03)
    const titles = ['BACCARAT', 'DEK-E-DU', 'SPRÆKK!', 'NEXT: ?'].map((s, i) => { const g = kit.live(board, 0, 1.52, 0.03); kit.sign(g, s, 0.52, 0, 0, 0, { bg: ['#f6e3b0', '#ffd0c2', '#ffe14d', '#b6e8dc'][i], ink: '#4a1f2b' }); return g })
    const cloth = kit.live(board, 0, 1.03, 0.09); kit.box(cloth, '#c8372d', 2.7, 1.02, 0.05); kit.sign(cloth, 'UKA', 0.5, 0, 0.5, 0.04, { bg: '#c8372d', ink: '#ffe9c8' })
    kit.halo(board, '#ffd27a', 3.6, 0, 1.6, 0.4, { strength: 0.5 })
    const fans = Array.from({ length: 11 }, (_, i) => { const g = kit.live(board, -1.6 + i * 0.32, 0, 0.75 + (i % 2) * 0.32); kit.cone(g, suits[(i * 3) % 8], 0.13, 0.38); kit.ball(g, '#f0c09a', 0.085, 0, 0.43, 0); kit.ball(g, ['#6d4630', '#e0b04a', '#2b2024'][i % 3], 0.09, 0, 0.455, 0.02, 0.07); return g })
    const over = (x: number) => board.localToWorld(new T.Vector3(x, 2.3, 0.2))
    secret('names', board, {
      seconds: 10, when: 'night', otherwise: 'Shh. Nobody may know the name yet. It is revealed at midnight.',
      cues: [...[0.3, 0.75, 1.2, 1.65].map((s): [number, () => void] => [s, () => sound.note(55, { dur: 1.2, vol: 0.2 })]), [2.2, () => sound.hiss({ from: 2500, to: 500, dur: 0.5, vol: 0.14 })], ...[2.4, 4, 5.6].map((s, i): [number, () => void] => [s, () => { sound.tune(['67 71 74 79:2', '69 73 76 81:2', '71 75 78 83:3'][i], { bpm: 330, voice: 'brass', vol: 0.09 }); sparks.burst(over(i - 1), { n: 40, colors: suits, up: 3.2, speed: 2.2 }) }]), [7.3, () => sound.glide(500, 180, { dur: 0.8 })]],
      play(t) {
        const off = ramp(t, 2.1, 2.6), back = ramp(t, 9.2, 9.8); cloth.visible = t < 2.65 || t > 9.15; cloth.position.y = 1.03 - (t < 5 ? off * 1.0 : 0); cloth.scale.y = t < 5 ? Math.max(0.05, 1 - off) : Math.max(0.05, back)
        if (t >= 5) cloth.position.y = 1.03 + 1.02 * (1 - back)
        titles.forEach((g, i) => { const a = 2.3 + i * 1.6, on = t > a && (i === 3 ? t < 9.9 : t < a + 1.6); g.visible = on; g.scale.set(1, Math.max(0.02, pop(part(t, a, a + 0.35))), 1); g.rotation.z = 0.05 * Math.sin(t * 9) * +(i < 3) })
        fans.forEach((g, i) => { const k = pop(part(t, 0.1 + i * 0.05, 0.5 + i * 0.05)) * (1 - ramp(t, 9.2, 9.8)); g.visible = t > 0; g.scale.setScalar(Math.max(0.01, 1.05 * k)); g.position.y = hold(t, 2.4, 2.6, 7, 7.3) * 0.3 * Math.abs(Math.sin(t * 7 + i)); g.rotation.z = t > 7.3 && t < 9.3 ? 0.3 * Math.sin(i * 2) : 0 })
      },
      focus: 0.27, look: [0, 1.2, 0], photo: 6.2,
    })

    // ---------- the Valley of Death ----------
    const VX = -9.9, VZ = -3.6
    kit.area(root, '#6fae58', [[VX - 2.15, VZ - 1.75], [VX + 2.15, VZ - 1.75], [VX + 2.15, VZ + 1.7], [VX - 2.15, VZ + 1.7]], { h: 0.04, soft: false })
    for (let i = 0; i < 4; i++) kit.box(root, '#7cba63', 0.53, 0.012, 3.4, VX - 1.6 + i * 1.07, 0.04, VZ)
    const line = (x: number, z: number, w: number, d: number) => kit.box(root, '#ffffff', w, 0.02, d, VX + x, 0.045, VZ + z)
    line(0, -1.6, 4, 0.05); line(0, 1.6, 4, 0.05); line(-2, 0, 0.05, 3.2); line(2, 0, 0.05, 3.2); line(0, 0, 0.05, 3.2); kit.ring(root, '#ffffff', 0.5, 0.022, VX, 0.055, VZ).rotation.x = HALF
    const show = kit.live(root, VX, 0.05, VZ)
    const goals = [-1, 1].map((s) => { const g = kit.live(show, s * 1.98, 0, 0); for (const z of [-0.42, 0.42]) kit.rod(g, '#ffffff', [0, 0, z], [0, 0.55, z], 0.03); kit.rod(g, '#ffffff', [0, 0.55, -0.42], [0, 0.55, 0.42], 0.03); return g })
    const kick = [0, 1, 2, 3].map((i) => kit.person(show, 0, 0, 0, { coat: i % 2 ? '#3b78b8' : '#f3efe4', trousers: '#26222c', hair: ['#e0b04a', '#2b2024', '#6d4630', '#a8562e'][i], size: 1.1 }))
    const football = kit.live(show); kit.ball(football, '#ffffff', 0.1)
    const spots: [number, number][] = [[-1.4, 0.7], [0.9, 0.9], [1.3, -0.6], [-0.7, -0.8]]
    const passing = (t: number) => { const k = (t / 1.3) % 4, i = Math.floor(k), a = spots[i], b = spots[(i + 1) % 4], u = part(k - i, 0.15, 0.85); football.position.set(lerp(a[0], b[0], u), 0.1 + 0.5 * hop(u, 0, 1), lerp(a[1], b[1], u) + 0.18); kick.forEach((p, j) => { p.g.position.set(spots[j][0], 0.05 * Math.abs(Math.sin(t * 5 + j)), spots[j][1]); p.g.rotation.y = Math.atan2(football.position.x - spots[j][0], football.position.z - spots[j][1] + 0.01); p.legR.rotation.x = j === i ? -1.1 * hop(k - i, 0, 0.3) : 0 }) }
    const cloths = ['#f7f3e8', '#e4553d', '#f7f3e8', '#3b78b8', '#f7f3e8', '#e4553d', '#f7f3e8'].map((c) => new T.MeshStandardMaterial({ color: c, side: T.DoubleSide, roughness: 0.9, emissive: c, emissiveIntensity: 0.12 }))
    const tent = kit.live(show, 0, 0, 0.1); cloths.forEach((m, i) => kit.mesh(tent, new T.SphereGeometry(1, 6, 14, Math.PI + (i / 7) * Math.PI, Math.PI / 7, 0, HALF), m).scale.set(2.15, 2.2, 1.75))
    const arch = kit.tube(tent, '#f2b632', Array.from({ length: 13 }, (_, i): V3 => [Math.cos((i / 12) * Math.PI) * 2.15, Math.sin((i / 12) * Math.PI) * 2.2, 0]), 0.07); arch.name = 'arch'
    const stage = kit.live(show, 0, 0, -0.55); kit.box(stage, '#33303e', 2.5, 0.42, 1.0); for (const x of [-1.15, 1.15]) { kit.box(stage, '#1f1d26', 0.36, 0.75, 0.3, x, 0.42, 0.25); for (const y of [0.6, 0.95]) kit.disk(stage, '#77757c', 0.12, 0.03, x, y, 0.4, 0.12, 14).rotation.x = HALF }
    kit.box(stage, kit.lit('#ff6fae'), 2.5, 0.05, 0.04, 0, 0.3, 0.51)
    const star = kit.person(stage, 0, 0.42, 0.25, { coat: '#ffe14d', trousers: '#d94f7d', hair: '#2b2024', size: 1.7 }), drummer = kit.person(stage, -0.6, 0.55, -0.15, { coat: '#2fa3a0', hair: '#e0b04a', size: 1.4 }), bass = kit.person(stage, 0.62, 0.42, 0, { coat: '#e2572f', hair: '#6d4630', size: 1.5 })
    kit.disk(stage, '#d94f7d', 0.16, 0.22, -0.6, 0.55, 0.12); kit.ball(bass.g, '#f3efe4', 0.1, -0.05, 0.24, 0.12, 0.08, 0.025); kit.box(bass.g, '#4a2b24', 0.3, 0.025, 0.02, 0.12, 0.23, 0.12)
    const beams = ['#ff7fd0', '#7fd6ff', '#ffe14d'].map((c, i) => { const g = kit.live(show, (i - 1) * 0.9, 1.75, -0.4), m = new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.3, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending }); kit.mesh(g, new T.ConeGeometry(0.42, 2, 16, 1, true).translate(0, -1, 0), m); return g })
    const jump = Array.from({ length: 24 }, (_, i) => { const row = Math.floor(i / 8), g = kit.live(show, ((i % 8) - 3.5) * 0.46 + (row % 2) * 0.2, 0, 0.55 + row * 0.42); kit.cone(g, suits[(i * 5) % 8], 0.13, 0.38); kit.ball(g, ['#6d4630', '#e0b04a', '#2b2024'][i % 3], 0.095, 0, 0.44, 0); for (const s of [-1, 1]) kit.rod(g, '#f0c09a', [s * 0.09, 0.28, 0], [s * 0.15, 0.55, 0], 0.024); return g })
    const front = (x: number, y: number, z: number) => show.localToWorld(new T.Vector3(x, y, z))
    act('valley', show, {
      seconds: 10,
      cues: [[0.2, () => sound.glide(1900, 2100, { dur: 0.35, vol: 0.06 })], [0.9, () => sound.hiss({ from: 300, to: 1100, dur: 1.4, vol: 0.18 })], ...Array.from({ length: 20 }, (_, i): [number, () => void] => [3.1 + i * 0.25, () => { sound.note(i % 2 ? 48 : 36, { voice: 'wood', dur: 0.14, vol: 0.26 }); const n = [64, 67, 71, 67, 69, 72, 71, 67, 62, 66, 69, 66, 67, 71, 74, 76, 79, 76, 74, 71][i]; sound.note(n, { voice: 'brass', dur: 0.22, vol: 0.08 }); if (i % 4 === 0) sparks.burst(front((i % 8 ? -1 : 1) * 1.2, 1.1, 0.1), { n: 16, colors: suits, up: 3, speed: 1.6 }) }]), [8.3, () => sound.hiss({ from: 1200, to: 250, dur: 1, vol: 0.14 })], [9.4, () => sound.glide(1900, 2100, { dur: 0.3, vol: 0.06 })]],
      play(t) {
        const on = t > 0, k = on ? pop(ramp(t, 0.9, 2.4)) * (1 - ramp(t, 8.3, 9.2)) : 0, kicks = !on || t < 0.9 || t > 9.2
        for (const p of kick) p.g.visible = kicks
        football.visible = kicks; goals.forEach((g) => (g.visible = kicks)); passing(t)
        tent.visible = k > 0.01; tent.scale.set(0.6 + 0.4 * Math.min(1, k * 1.5), Math.max(0.01, k), 0.4 + 0.6 * Math.min(1, k * 1.5)); tent.rotation.z = 0.03 * Math.sin(t * 6) * (1 - ramp(t, 2.4, 3))
        const s = hold(t, 2.1, 2.7, 8.2, 8.6); stage.visible = s > 0.01; stage.scale.setScalar(Math.max(0.01, s)); beams.forEach((g, i) => { g.visible = t > 3 && t < 8.3; g.rotation.set(-0.25 + 0.2 * Math.sin(t * 3 + i), 0, 0.5 * Math.sin(t * 2.4 + i * 2)) })
        const beat = Math.abs(Math.sin((t - 3.1) * Math.PI * 2)); star.g.position.y = 0.42 + 0.2 * beat * s; star.armL.rotation.z = -2.7 + 0.3 * Math.sin(t * 12); star.armR.rotation.x = -1.9; star.g.rotation.y = 0.5 * Math.sin(t * 3); drummer.armL.rotation.x = -1 + 0.7 * Math.sin(t * 25); drummer.armR.rotation.x = -1 - 0.7 * Math.sin(t * 25); bass.head.rotation.x = 0.4 * Math.sin(t * 12.5)
        jump.forEach((g, i) => { const a = 2 + dice(i) * 0.7, u = pop(part(t, a, a + 0.3)) * (1 - ramp(t, 8.2, 8.7)); g.visible = u > 0.02 && on; g.scale.setScalar(Math.max(0.01, 1.05 * u)); g.position.y = t > 3 ? 0.26 * Math.abs(Math.sin((t - 3.1) * Math.PI * 2 + (i % 5) * 0.25)) : 0 })
      },
      idle: (t) => passing(t),
      focus: 0.28, look: [0, 0.9, 0],
    })

    // ---------- the towing tank ----------
    const TL = 5.6, TX = -12.1, TZ = 1.5, tank = kit.live(root, TX, 0.03, TZ)
    kit.box(tank, '#c9c4b8', TL + 0.3, 0.14, 1.2); for (const s of [-1, 1]) { kit.box(tank, '#d8d3c6', 0.12, 0.72, 1.1, (s * (TL + 0.1)) / 2, 0.1, 0); kit.box(tank, '#77757c', TL + 0.2, 0.05, 0.06, 0, 0.8, s * 0.52) }
    kit.box(tank, kit.water('#2f86ad', '#8fd2de'), TL - 0.02, 0.5, 0.94, 0, 0.12, 0); kit.box(tank, kit.glass('#cfeaf4', 0.3), TL, 0.66, 0.05, 0, 0.14, 0.5); kit.box(tank, '#b9d7e2', TL, 0.66, 0.05, 0, 0.14, -0.5)
    for (let i = 0; i < 5; i++) { kit.box(tank, '#8d98a3', 0.05, 0.7, 0.07, -2.2 + i * 1.1, 0.12, 0.53) }
    for (let i = 0; i < 11; i++) kit.box(tank, i % 5 ? '#e9e2d3' : '#e4553d', 0.03, i % 5 ? 0.08 : 0.15, 0.02, -2.5 + i * 0.5, 0.17, 0.57)
    const cart = kit.live(tank, -2.1, 0.85, 0); kit.box(cart, '#f2b632', 0.5, 0.1, 1.18); for (const s of [-1, 1]) kit.box(cart, '#33394a', 0.56, 0.08, 0.08, 0, -0.05, s * 0.52); kit.box(cart, '#e0a428', 0.32, 0.26, 0.3, -0.05, 0.1, -0.38); kit.box(cart, kit.window, 0.33, 0.12, 0.24, -0.04, 0.2, -0.38)
    const arm = kit.live(cart, 0.2, 0, 0); kit.rod(arm, '#33394a', [0, 0.05, 0], [0.55, -0.08, 0], 0.025)
    const viking = kit.live(tank, -1.1, 0.62, 0); kit.area(viking, '#8a5a3a', [[-0.5, -0.05], [-0.25, -0.17], [0.25, -0.17], [0.5, -0.05], [0.5, 0.05], [0.25, 0.17], [-0.25, 0.17], [-0.5, 0.05]], { h: 0.14, y: -0.04, soft: false }); for (const s of [-1, 1]) { kit.tube(viking, '#6d4430', [[s * 0.45, 0, 0], [s * 0.6, 0.18, 0], [s * 0.6, 0.36, 0], [s * 0.5, 0.4, 0]], 0.035); for (let i = 0; i < 5; i++) kit.ball(viking, i % 2 ? '#f2b632' : '#33394a', 0.065, -0.28 + i * 0.14, 0.1, s * 0.17, 0.065, 0.02) }
    kit.rod(viking, '#6d4430', [0, 0.05, 0], [0, 0.85, 0], 0.025); for (let i = 0; i < 5; i++) kit.box(viking, i % 2 ? '#fff6e4' : '#c8372d', 0.03, 0.5, 0.13, 0.04, 0.32, -0.26 + i * 0.13)
    const spuds = kit.live(tank, 0, 0.6, 0); for (let i = 0; i < 40; i++) { const r = 0.1 + 0.05 * dice(i); kit.ball(spuds, i % 3 ? '#c49a5a' : '#a87c44', r * 1.2, (dice(i, 2) - 0.5) * 5, 0.02 + 0.16 * dice(i, 3), (dice(i, 4) - 0.5) * 0.75, r * 0.85, r) }
    const troll = kit.live(tank, 0, 0.62, 0); for (let i = 0; i < 7; i++) { const a = (i / 6) * TAU, r = i < 6 ? 0.2 : 0; kit.disk(troll, '#cfcabd', 0.12, 0.22, Math.cos(a) * r, -0.1, Math.sin(a) * r, 0.12, 14) } for (const [x, z] of [[-0.15, -0.15], [0.15, -0.15], [-0.15, 0.15], [0.15, 0.15]]) kit.disk(troll, '#dad5c8', 0.085, 0.95, x, 0.1, z, 0.05, 14)
    kit.box(troll, '#f2b632', 0.62, 0.12, 0.56, 0, 1.05, 0); kit.box(troll, '#e4553d', 0.24, 0.2, 0.3, -0.12, 1.17, 0); kit.box(troll, '#f3efe4', 0.2, 0.14, 0.3, 0.16, 1.17, 0); kit.cone(troll, '#77757c', 0.09, 0.42, -0.2, 1.37, 0, 4); kit.rod(troll, '#e4553d', [0.26, 1.2, 0], [0.55, 1.5, 0], 0.025); kit.ball(troll, kit.glow('#ff9a3c', '#ff9a3c'), 0.07, 0.57, 1.54, 0)
    const boss = kit.person(root, TX + 3.35, 0.03, TZ - 0.25, { coat: '#f3efe4', hair: '#8f8a86', size: 1.35, turn: -0.9 })
    kit.box(boss.g, '#6d4430', 0.16, 0.2, 0.02, 0.06, 0.18, 0.13)
    const wet = (x: number) => tank.localToWorld(new T.Vector3(x, 0.72, 0.1))
    const splash = (x: () => number) => () => { sparks.burst(wet(x()), { n: 14, colors: ['#e8f8ff', '#9fdcf0'], up: 1.6, speed: 0.8 }); sound.hiss({ from: 1400, to: 700, dur: 0.35, vol: 0.09 }) }
    act('tank', tank, {
      seconds: 11,
      cues: [[0.2, () => sound.tune('50:2 57 55 57:2 50:3', { bpm: 170, voice: 'brass', vol: 0.09 })], ...[0.7, 1.1, 1.5, 1.9, 2.3].map((s): [number, () => void] => [s, splash(() => viking.position.x + 0.4)]), [3.4, () => sound.glide(700, 160, { dur: 0.7 })], ...Array.from({ length: 9 }, (_, i): [number, () => void] => [3.7 + i * 0.12, () => { sound.note(50 + (i % 4) * 3, { voice: 'wood', dur: 0.1, vol: 0.18 }); if (i % 3 === 0) splash(() => i * 0.5 - 2)() }]), [6.2, () => sound.tune('43:2 43 48:2 50:3', { bpm: 170, voice: 'brass', vol: 0.12 })], ...[6.6, 7.2, 7.8, 8.4].map((s): [number, () => void] => [s, splash(() => troll.position.x + 0.3)]), [9, () => { sound.tune('72 76 79 84:2', { bpm: 280, voice: 'glass' }); sparks.burst(wet(1.6), { n: 34, colors: suits, up: 3 }) }]],
      play(t) {
        const a = ramp(t, 0.3, 3), b = ramp(t, 6.3, 8.9), away = ramp(t, 9.6, 10.3), x = t < 5 ? lerp(-2.1, 1.55, a) : lerp(-2.1, 0.9, b)
        const back = t > 3.2 && t < 5 ? ramp(t, 3.6, 4.6) : 0; cart.position.x = lerp(t < 5 ? lerp(x, -2.1, back) : x, -2.1, away)
        const v1 = 1 - ramp(t, 3.1, 3.6), v2 = ramp(t, 10.2, 10.8); viking.visible = t < 3.6 || t > 10.2; viking.position.set(t < 5 ? -1.1 + 3.65 * a : -1.1, 0.62 + 0.05 * Math.sin(t * 7) * +(t > 0 && t < 3.5), 0); viking.rotation.z = 0.12 * Math.sin(t * 7) * +(t > 0.1 && t < 3); viking.scale.setScalar(Math.max(0.01, t < 5 ? 1.15 * v1 : 1.15 * v2))
        const p = hold(t, 3.5, 4.1, 5.5, 6.1); spuds.visible = p > 0.01; spuds.position.y = 0.12 + 0.46 * p + 0.03 * Math.sin(t * 8) * p
        const k = hold(t, 5.9, 6.4, 9.7, 10.2); troll.visible = k > 0.01; troll.position.set(lerp(-1.2, 1.8, b), 0.62 + 0.03 * Math.sin(t * 5) * k, 0); troll.rotation.z = 0.05 * Math.sin(t * 5) * k; troll.scale.setScalar(Math.max(0.01, 1.35 * k)); arm.visible = t < 3.5 || (t > 6.2 && t < 9.6) || t > 10.2
      },
      focus: 0.25, look: [0, 0.9, 0],
    })

    // ---------- the wooden towers ----------
    const plank = ['#d8a56a', '#cf9a5e', '#dfb079'], storey = (p: T.Object3D, y: number, f: number, seed: number) => { kit.box(p, plank[f % 3], 0.86, 0.29, 0.86, 0, y, 0); kit.box(p, '#8a5f3a', 0.9, 0.03, 0.9, 0, y + 0.275, 0); for (let i = 0; i < 3; i++) for (const s of [0, 1]) { const on = dice(i + f * 3, seed + s) > 0.4 ? kit.window : kit.windowOff; kit.box(p, on, s ? 0.04 : 0.12, 0.17, s ? 0.12 : 0.04, s ? -0.43 : (i - 1) * 0.26, y + 0.06, s ? (i - 1) * 0.26 : 0.43) } }
    for (const [x, z, a, n] of [[-11.9, -9.6, 0.2, 9], [-10.1, -11.1, -0.1, 9], [-11.5, -11.4, 0.3, 9], [-8.6, -11.9, 0.1, 9]]) { const g = kit.group(root, x, 0, z); g.rotation.y = a; for (let f = 0; f < n; f++) storey(g, f * 0.3, f, x) }
    const tower = kit.live(root, -10.3, 0, -8.9); tower.rotation.y = 0.1
    const floors = Array.from({ length: 9 }, (_, f) => { const g = kit.live(tower, 0, f * 0.3, 0); storey(g, 0, f, 3); return g }), tenant = kit.person(tower, 0, 2.7, 0.1, { coat: '#d94f7d', hair: '#e0b04a', size: 1.5 }); kit.cone(tenant.g, '#c8553d', 0.06, 0.1, 0.13, 0.12, 0.16).rotation.x = Math.PI; kit.ball(tenant.g, '#4f9a55', 0.11, 0.13, 0.3, 0.12, 0.13)
    act('moholt', tower, {
      seconds: 8.5,
      cues: [[0.2, () => sound.hiss({ from: 900, to: 2400, dur: 0.8, vol: 0.12 })], ...floors.map((_, f): [number, () => void] => [1.75 + f * 0.42, () => { sound.note(52 + [0, 2, 4, 7, 9, 12, 14, 16, 19][f], { voice: 'wood', dur: 0.3, vol: 0.24 }); sparks.burst(tower.localToWorld(new T.Vector3(0, f * 0.3 + 0.05, 0.5)), { n: 8, colors: ['#e8c98a', '#cf9a5e'], up: 0.7, speed: 1.3 }) }]), [5.7, () => sound.tune('76 79 84:2', { bpm: 280, voice: 'glass' })]],
      play(t) {
        floors.forEach((g, f) => { const up = ramp(t, 0.1 + (8 - f) * 0.05, 0.7 + (8 - f) * 0.05), a = 1.3 + f * 0.42, k = part(t, a, a + 0.45), h = up * (1 - k * k); g.position.y = f * 0.3 + h * (3.4 - f * 0.12); g.rotation.y = h * (f % 2 ? 1.3 : -1.3); g.visible = h < 0.98 || k > 0; g.scale.setScalar(1 - 0.35 * h) })
        const k = pop(part(t, 5.6, 6)) * (1 - ramp(t, 7.8, 8.3)); tenant.g.visible = k > 0.01 && t > 0; tenant.g.scale.setScalar(Math.max(0.01, 1.5 * k)); tenant.armL.rotation.z = -2.3 + 0.5 * Math.sin(t * 10); tenant.armR.rotation.x = -1
      },
      focus: 0.32, look: [0, 1.7, 0],
    })

    // ---------- the racing car ----------
    const racer = kit.live(root), chassis = kit.live(racer), wheels: T.Object3D[] = []
    kit.box(chassis, '#26222c', 0.95, 0.06, 0.24, 0, 0.09, 0); kit.cut(chassis, '#e2572f', [[-0.3, 0], [0.55, 0], [0.55, 0.05], [0.1, 0.17], [-0.3, 0.2]], 0.2, 0, 0.12, 0); kit.box(chassis, '#f7f3e8', 0.4, 0.13, 0.42, -0.16, 0.1, 0); kit.box(chassis, '#26222c', 0.14, 0.03, 0.6, 0.6, 0.08, 0); kit.box(chassis, '#26222c', 0.2, 0.03, 0.52, -0.52, 0.42, 0); for (const z of [-0.24, 0.24]) kit.box(chassis, '#e2572f', 0.24, 0.2, 0.02, -0.52, 0.27, z); kit.rod(chassis, '#26222c', [-0.45, 0.15, 0], [-0.52, 0.42, 0], 0.03)
    kit.ball(chassis, '#ffe14d', 0.1, -0.02, 0.36, 0); kit.box(chassis, '#26222c', 0.04, 0.05, 0.14, 0.075, 0.345, 0)
    for (const x of [-0.42, 0.38]) for (const z of [-0.27, 0.27]) { const w = kit.live(racer, x, 0.13, z); kit.disk(w, '#1f1d26', 0.13, 0.11, 0, -0.055, 0, 0.13, 14); kit.disk(w, '#c9ccd2', 0.06, 0.12, 0, -0.06, 0, 0.06, 6); w.rotation.x = HALF; wheels.push(w) }
    const START = Array.from({ length: 400 }, (_, i) => i / 400).reduce((a, b) => { const off = (u: number) => { const p = lap.getPointAt(u); return Math.hypot(p.x + 2.1, p.z - 5) }; return off(b) < off(a) ? b : a }), seat = (u: number) => { const q = ((u % 1) + 1) % 1, p = lap.getPointAt(q), d = lap.getTangentAt(q); racer.position.set(p.x, 0.045, p.z); racer.rotation.y = Math.atan2(d.z, -d.x) } // it laps against the curve: left to right in front
    racer.scale.setScalar(1.35)
    const flagger = kit.person(root, -2.9, 0.03, 5.75, { coat: '#3f8f5a', trousers: '#3f8f5a', hair: '#e0b04a', size: 1.4, turn: 0.3 }), rag = kit.live(flagger.armR, 0.03, -0.14, 0); kit.rod(rag, '#f3efe4', [0, 0, 0], [0, -0.4, 0], 0.014); for (let i = 0; i < 12; i++) kit.box(rag, (i + Math.floor(i / 4)) % 2 ? '#26222c' : '#ffffff', 0.07, 0.07, 0.012, 0.045 + (i % 4) * 0.07, -0.4 + Math.floor(i / 4) * 0.07, 0)
    const time = kit.live(root, 0.45, 0.03, 5.75); kit.rod(time, '#33394a', [0, 0, 0], [0, 0.75, 0], 0.03); const clocks = ['0 km/h', '2.2 s'].map((s, i) => { const g = kit.live(time, 0, 0.95, 0.03); kit.sign(g, s, 0.4, 0, 0, 0, { bg: '#1f1d26', ink: i ? '#7fe08a' : '#ffb347' }); return g })
    const blow = new T.Vector3(), aim = kit.live(root, -0.4, 0.8, 4)
    secret('racecar', racer, {
      seconds: 8,
      cues: [[0.3, () => sound.note(60, { voice: 'organ', dur: 0.25 })], [0.8, () => sound.note(60, { voice: 'organ', dur: 0.25 })], [1.3, () => { sound.note(72, { voice: 'organ', dur: 0.6 }); sound.glide(180, 2400, { dur: 2.2, type: 'sawtooth', vol: 0.05 }) }], ...Array.from({ length: 7 }, (_, i): [number, () => void] => [1.35 + i * 0.12, () => sparks.burst(racer.localToWorld(blow.set(-0.6, 0.1, 0)), { n: 7, colors: ['#ffffff', '#d5d2d8'], up: 0.6, speed: 0.6, gravity: -0.3, life: 0.8, size: 0.09 })]), [2.7, () => sound.tune('79 84:2', { bpm: 320, voice: 'glass' })], [5.6, () => { sound.glide(2200, 240, { dur: 1.2, type: 'sawtooth', vol: 0.05 }); sound.hiss({ from: 3200, to: 1600, dur: 0.8, vol: 0.12 }) }]],
      play(t) {
        const u = part(t, 1.3, 6.9), k = u < 0.2 ? (u * u) / 0.2 / 2 : u > 0.8 ? 0.8 - ((1 - u) ** 2) / 0.4 : u - 0.1, go = t > 0 ? k / 0.8 : 0
        seat(START - go); chassis.position.x = t > 0 && t < 1.3 ? 0.02 * Math.sin(t * 60) : 0; chassis.rotation.z = 0.08 * hold(t, 1.3, 1.5, 2, 2.6) - 0.07 * hold(t, 5.8, 6, 6.7, 7)
        for (const w of wheels) w.rotation.y = -go * 110
        flagger.armR.rotation.z = t < 1.2 ? 2.6 : 1.4 + 1.3 * Math.sin(t * 12) * (1 - ramp(t, 2.4, 3)); flagger.armR.rotation.x = 0; flagger.g.rotation.y = 0.3 + hold(t, 1.4, 1.8, 6.6, 7.2) * 1.1 * +(t < 4) + TAU * ramp(t, 1.45, 2.2); if (t === 0) { flagger.g.rotation.y = 0.3; flagger.armR.rotation.z = 2.2 }
        clocks[0].visible = t < 2.6; clocks[1].visible = !clocks[0].visible; time.scale.setScalar(1 + 0.2 * hop(t, 2.6, 3))
      },
      idle: (t) => { flagger.armR.rotation.z = 2.2 + 0.4 * Math.sin(t * 4); chassis.position.x = 0.008 * Math.sin(t * 40) },
      focus: 0.46, look: aim, photo: 1.75,
    })

    // ---------- the echo ----------
    const radio = kit.live(root, -4.05, H, 1.6)
    kit.rod(radio, '#d14b3a', [-0.95, 0, -0.3], [-0.95, 2, -0.3], 0.045); for (let i = 0; i < 4; i++) kit.box(radio, '#f3efe4', 0.11, 0.14, 0.11, -0.95, 0.3 + i * 0.45, -0.3); for (const s of [-1, 1]) kit.rod(radio, '#77757c', [-0.95, 1.2, -0.3], [-0.95 + s * 0.4, 0, -0.55], 0.018); kit.ball(radio, kit.glow('#ff5a48', '#e4553d'), 0.09, -0.95, 2.05, -0.3); for (const y of [1.6, 1.85]) kit.box(radio, '#77757c', 0.5, 0.04, 0.04, -0.95, y, -0.28)
    const caller = kit.person(radio, 0.75, 0, 0.45, { coat: '#7a6a4f', hair: '#6d4630', size: 1.45, turn: -0.35 }); caller.armR.rotation.set(0, 0, 2.5); const brick = kit.live(caller.g, 0.15, 0.42, 0.03); kit.box(brick, '#26222c', 0.07, 0.2, 0.08); kit.rod(brick, '#26222c', [0, 0.2, 0], [0, 0.4, 0], 0.01)
    const box = kit.live(radio, 0.0, 0, 0.55); kit.box(box, '#8b8f9a', 0.52, 0.42, 0.4); kit.box(box, '#4d5260', 0.4, 0.16, 0.02, 0, 0.18, 0.2); for (let i = 0; i < 3; i++) kit.ball(box, [kit.lit('#7fe08a'), kit.lit('#ffd24a'), kit.lit('#ff7f6f')][i], 0.03, -0.12 + i * 0.12, 0.26, 0.22)
    const tiles = [...'HELLO'].map((c, i) => { const g = kit.live(radio); kit.sign(g, c, 0.46, 0, 0, 0, { bg: ['#ffd24a', '#ff9d80', '#9fe0c4', '#a8cdf5', '#e6b3ee'][i], font: '700 104px Georgia, serif' }); return g })
    const bounce: V3[] = [[-1.5, 2.5, -1.6], [1.9, 2.9, -1.3], [0.2, 3.3, -1.9], [2.7, 2.1, -1.2], [-0.6, 3.0, -1.4]], muddle = [3, 1, 4, 0, 2]
    const from = new T.Vector3(-0.95, 2.05, -0.2), v1 = new T.Vector3()
    secret('echo', radio, {
      seconds: 10,
      cues: [...tiles.map((_, i): [number, () => void] => [0.4 + i * 0.2, () => sound.note(72 + [0, 2, 4, 5, 7][i], { voice: 'glass', dur: 0.2 })]), ...tiles.map((_, i): [number, () => void] => [1.4 + i * 0.2, () => { sound.note(50 + i, { dur: 0.4, vol: 0.13 }); sparks.burst(radio.localToWorld(new T.Vector3(...bounce[i])), { n: 9, colors: ['#ffffff', '#ffd24a'], up: 0.5, speed: 1.2 }) }]), [3.3, () => sound.tune('68 61 70 63 66:2', { bpm: 330, voice: 'wood', vol: 0.14 })], [4.9, () => sound.hiss({ from: 600, to: 2600, dur: 1.2, vol: 0.14 })], ...[5.1, 5.35, 5.6, 5.85].map((s): [number, () => void] => [s, () => sound.note(58 + s * 2, { voice: 'wood', dur: 0.1, vol: 0.2 })]), [6.3, () => { sound.tune('72 74 76 77 79:3', { bpm: 420, voice: 'glass', vol: 0.12 }); sparks.burst(radio.localToWorld(new T.Vector3(0, 1.6, 0.6)), { n: 30, up: 2.2 }) }]],
      play(t) {
        tiles.forEach((g, i) => {
          const a = 0.4 + i * 0.2, m = muddle[i], hop1 = part(t, a, a + 1), hop2 = ramp(t, a + 1, a + 2), [bx, by, bz] = bounce[i], suck = ramp(t, 4.6 + m * 0.06, 5 + m * 0.06), out = pop(part(t, 6.2 + i * 0.07, 6.6 + i * 0.07)), end = 1 - ramp(t, 9.2, 9.7)
          g.visible = t > a && t < 9.7 && (t < 5.05 || t > 6.2); g.rotation.set(0, 0, 0)
          if (t < 6.2) {
            v1.copy(from).lerp(new T.Vector3(bx, by, bz), hop1); g.position.set(lerp(v1.x, (m - 2) * 0.56, hop2), lerp(v1.y, 1.55 + 0.16 * (m % 2), hop2), lerp(v1.z, 0.6, hop2)); g.rotation.z = (1 - hop2) * Math.sin(t * 6 + i) + hop2 * [0.5, -0.4, 2.8, 0.35, -0.7][i]
            g.position.lerp(new T.Vector3(0, 0.45, 0.55), suck); g.scale.setScalar(Math.max(0.01, Math.min(1, 0.35 + hop1) * (1 - suck)))
          } else { g.position.set((i - 2) * 0.6 * out, lerp(0.45, 1.65 + 0.06 * Math.sin(t * 5 + i), out), 0.6); g.scale.setScalar(Math.max(0.01, 1.15 * out * end)) }
        })
        const shake = hold(t, 4.8, 5, 6, 6.2); box.rotation.z = 0.12 * Math.sin(t * 40) * shake; box.scale.set(1 + 0.12 * shake * Math.sin(t * 30), 1 + 0.12 * shake * Math.sin(t * 27 + 1), 1)
        const joy = hold(t, 6.4, 6.6, 8.8, 9.2), odd = hold(t, 3.3, 3.6, 4.7, 5); caller.g.position.y = 0.16 * joy * Math.abs(Math.sin(t * 8)); caller.armL.rotation.z = -2.5 * joy - 1.3 * odd; caller.head.rotation.z = 0.35 * odd * Math.sin(t * 5)
      },
      idle: (t) => { box.rotation.z = 0.02 * Math.sin(t * 9); caller.head.rotation.y = 0.3 * Math.sin(t) },
      focus: 0.24, look: [0.2, 1.4, 0], photo: 7.4,
    })

    // ---------- four point oh ----------
    const exam = kit.live(root, CX + 3.45, H + 0.02, W + 3.4)
    const prof = kit.person(exam, -0.85, 0, 0.05, { coat: '#4a4658', hair: '#c9c4bc', size: 1.4, turn: 0.75 }), pupil = kit.person(exam, 0, 0, 0.25, { coat: '#3b78b8', hair: '#e0b04a', size: 1.3 }), boss2 = kit.person(exam, 0.85, 0, 0.05, { coat: '#d9b98a', trousers: '#7a5a42', hair: '#5a4030', size: 1.4, turn: -0.75 })
    kit.disk(boss2.head, '#8a6a4a', 0.14, 0.02, 0, 0.13, 0); kit.disk(boss2.head, '#8a6a4a', 0.085, 0.09, 0, 0.14, 0)
    const paper = kit.live(exam, 0, 0.98, 0.3); kit.box(paper, '#b98a4a', 0.98, 0.54, 0.03, 0, -0.27, -0.03); kit.sign(paper, '4.0', 0.44, 0, 0, 0, { bg: '#fffaf0', ink: '#c8372d', font: '700 112px Georgia, serif' })
    const notes = [['NORWAY: PHEW', '#ffb9a8'], ['USA: TOP!', '#a5e6b4']].map(([s, bg], i) => { const g = kit.live(exam, i ? 0.65 : -0.65, 2.05, 0.3); kit.sign(g, s, 0.4, 0, 0, 0, { bg }); return g })
    const medal = kit.live(exam, 0, 1, 0.55); kit.disk(medal, '#e8b53c', 0.3, 0.06, 0, 0, 0, 0.3, 28).rotation.x = HALF; kit.ring(medal, '#c78f22', 0.27, 0.025, 0, 0, 0.06); kit.ball(medal, '#fff0b0', 0.12, 0, 0.02, 0.06, 0.14, 0.03); for (const s of [-1, 1]) kit.rod(medal, '#ba1f33', [s * 0.1, 0.26, 0], [s * 0.28, 0.75, 0], 0.045)
    secret('grades', exam, {
      seconds: 9.5,
      cues: [[0.6, () => sound.tune('60:2 59:2 58:2 57:4', { bpm: 330, voice: 'brass', vol: 0.09 })], [2.6, () => sound.glide(400, 900, { dur: 0.5 })], [3.4, () => { sound.tune('67 71 74 79:3', { bpm: 300, voice: 'brass', vol: 0.1 }); sparks.burst(exam.localToWorld(new T.Vector3(0.8, 1.4, 0.3)), { n: 26, up: 2.4 }) }], [5.9, () => sound.glide(1500, 500, { dur: 0.6 })], [6.5, () => { sound.tune('72 76 79 84 88:3', { bpm: 320, voice: 'glass', vol: 0.12 }); sparks.burst(exam.localToWorld(new T.Vector3(0, 1.1, 0.6)), { n: 44, colors: ['#ffd76a', '#fff3c4', '#e8b53c'], up: 2.6, speed: 2 }) }]],
      play(t) {
        const l = hold(t, 0.2, 0.7, 2.5, 3.1), r = hold(t, 2.5, 3.1, 5.4, 5.8), won = hold(t, 5.8, 6.5, 8.6, 9.2); paper.position.set(-0.75 * l + 0.75 * r, 0.98 + 0.5 * (l + r) + 0.4 * hop(t, 2.5, 3.1), 0.3 + 0.1 * r); paper.rotation.z = 0.06 * Math.sin(t * 4) * (l + r); paper.scale.setScalar(1 - won * 0.98); paper.visible = won < 0.97
        notes.forEach((g, i) => { const k = i ? hold(t, 3.3, 3.6, 5.4, 5.7) : hold(t, 0.8, 1.1, 2.4, 2.7); g.visible = k > 0.01; g.scale.setScalar(Math.max(0.01, pop(k))) })
        prof.head.rotation.y = 0.65 * Math.sin(t * 7) * hold(t, 0.7, 0.9, 2.3, 2.5); prof.armR.rotation.z = 0.9 * l; prof.armL.rotation.z = -2.6 * won; prof.g.position.y = 0.12 * won * Math.abs(Math.sin(t * 8))
        pupil.g.rotation.y = -0.7 * l + 0.7 * r; pupil.head.rotation.x = 0.4 * l; pupil.armL.rotation.z = -2.5 * won; pupil.armR.rotation.z = 2.5 * won; pupil.g.position.y = 0.2 * won * Math.abs(Math.sin(t * 9))
        const glee = Math.max(r, won); boss2.g.position.y = 0.28 * glee * Math.abs(Math.sin(t * 9 + 1)); boss2.armL.rotation.z = -2.6 * glee; boss2.armR.rotation.z = 2.6 * glee
        medal.visible = won > 0.01; medal.position.y = lerp(3.4, 1.2, won); medal.rotation.y = TAU * 2 * ramp(t, 5.8, 7) + 0.3 * Math.sin(t * 3) * won
      },
      idle: (t) => { prof.head.rotation.y = 0.35 * Math.max(0, Math.sin(t * 1.1)) * Math.sin(t * 6); boss2.g.position.y = 0.05 * Math.max(0, Math.sin(t * 1.1 + 2)) * Math.abs(Math.sin(t * 8)) },
      focus: 0.22, look: [0, 1.1, 0], photo: 4.2,
    })

    // ---------- the spark machine ----------
    const lab = kit.live(root, 3.0, H, -5.9); const steel = new T.MeshStandardMaterial({ color: '#d5dbe2', metalness: 0.55, roughness: 0.25 }), bolt = kit.lit('#cfe6ff')
    kit.disk(lab, '#6a4a38', 0.45, 0.14); kit.disk(lab, '#e6b26a', 0.15, 1.1, 0, 0.12, 0, 0.13); for (let i = 0; i < 4; i++) kit.ring(lab, '#b98a4a', 0.16, 0.022, 0, 0.3 + i * 0.22, 0).rotation.x = HALF
    kit.ball(lab, steel, 0.46, 0, 1.5, 0); kit.disk(lab, '#6a4a38', 0.18, 0.08, -0.95, 0, 0.1); kit.rod(lab, '#77757c', [-0.95, 0, 0.1], [-0.95, 0.95, 0.1], 0.035); kit.ball(lab, steel, 0.17, -0.95, 1.05, 0.1)
    const glare = kit.halo(lab, '#8fc4ff', 2.6, 0, 1.5, 0.2, { strength: 0.4 })
    const brave = kit.person(lab, 0.72, 0, 0.3, { coat: '#f3efe4', hair: '#e0903c', size: 1.4, turn: -0.5 }); const mane = kit.live(brave.head, 0, 0.09, -0.01); for (let i = 0; i < 26; i++) { const y = dice(i, 3) * 0.95, a = i * 2.4, r = Math.sqrt(1 - y * y); kit.rod(mane, '#e0903c', [Math.cos(a) * r * 0.07, y * 0.07, Math.sin(a) * r * 0.07 - 0.01], [Math.cos(a) * r * 0.27, y * 0.27 + 0.02, Math.sin(a) * r * 0.27 - 0.01], 0.014) }
    const cat = kit.live(lab, 1.25, 0, 0.75); const fur = kit.live(cat, 0, 0.13, 0); kit.ball(fur, '#3a3640', 0.15, 0, 0, 0, 0.12, 0.11); const fluff = kit.live(fur); for (let i = 0; i < 24; i++) { const a = i * 2.4, y = 1 - (i / 23) * 1.7, r = Math.sqrt(Math.max(0, 1 - y * y)); const c = kit.cone(fluff, '#3a3640', 0.03, 0.1, Math.cos(a) * r * 0.12, y * 0.1, Math.sin(a) * r * 0.1, 5); c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(Math.cos(a) * r, y, Math.sin(a) * r).normalize()) }
    const face = kit.live(cat, -0.02, 0.25, 0.1); kit.ball(face, '#3a3640', 0.1); for (const s of [-1, 1]) { kit.cone(face, '#3a3640', 0.035, 0.08, s * 0.055, 0.06, 0, 5); kit.ball(face, kit.lit('#ffe14d'), 0.024, s * 0.04, 0.015, 0.085) } const tail = kit.live(cat, 0.13, 0.12, -0.05); kit.rod(tail, '#3a3640', [0, 0, 0], [0.12, 0.26, 0], 0.03)
    const zaps = Array.from({ length: 7 }, (_, i) => { const g = kit.live(lab), ends: V3 = i < 4 ? [-0.82, 1.1, 0.1] : [[0.9, 2.5, 0.3], [-0.3, 2.7, 0.2], [0.35, 2.75, 0.4]][i - 4] as V3, a: V3 = i < 4 ? [-0.42, 1.45, 0.1] : [ends[0] * 0.4, 1.9, 0.2]; let last = a; for (let k = 1; k <= 5; k++) { const u = k / 5, j = k < 5 ? 0.16 : 0, next: V3 = [lerp(a[0], ends[0], u) + j * (dice(i, k) - 0.5) * 2, lerp(a[1], ends[1], u) + j * (dice(k, i + 9) - 0.5) * 2, lerp(a[2], ends[2], u)]; kit.rod(g, bolt, last, next, 0.022); last = next } return g })
    const flash = [1.9, 2.5, 2.9, 3.4, 3.7, 4.2, 4.6, 5.1, 5.5]
    secret('sparks', lab, {
      seconds: 8.5, when: 'night', otherwise: 'A large ball on a stick. The cat keeps its distance. Sparks show best in the dark.',
      cues: [[0.1, () => sound.glide(70, 260, { dur: 1.9, type: 'sawtooth', vol: 0.06 })], ...flash.map((s, i): [number, () => void] => [s, () => { sound.hiss({ from: 5500, to: 1200, dur: 0.16, vol: 0.2 }); sound.note(90 - i, { voice: 'glass', dur: 0.08, vol: 0.06 }); if (i % 2) sparks.burst(lab.localToWorld(new T.Vector3(-0.85, 1.1, 0.15)), { n: 8, colors: ['#cfe6ff', '#ffffff'], up: 1 }) }]), [5.8, () => sound.glide(700, 1500, { dur: 0.25, vol: 0.09, type: 'triangle' })], [7.2, () => sound.glide(300, 70, { dur: 0.9, type: 'sawtooth', vol: 0.05 })]],
      play(t) {
        const k = hold(t, 0.8, 2.2, 7, 8), puff = pop(part(t, 4.9, 5.3)) * (1 - ramp(t, 7.3, 8.1)); brave.armR.rotation.set(0, 0, 0); brave.armL.rotation.set(0, 0, -2.0 * hold(t, 0.2, 0.7, 7.2, 7.8)); brave.g.position.x = 0.72 - 0.08 * hold(t, 0.2, 0.7, 7.2, 7.8)
        mane.visible = k > 0.02; mane.scale.setScalar(Math.max(0.01, k * 1.25)); mane.rotation.y = 0.1 * Math.sin(t * 30) * k; brave.armR.rotation.z = 2.3 * hold(t, 2.2, 2.6, 6.8, 7.2) + 0.3 * Math.sin(t * 12) * k
        zaps.forEach((g, i) => { g.visible = flash.some((s, j) => t > s && t < s + 0.26 && (i + j) % 3 === 0) }); fur.scale.setScalar(1 + 1.15 * puff); fluff.visible = puff > 0.02; cat.position.y = 0.9 * hop(t, 5, 5.5) + 0.1 * puff; face.position.y = 0.25 + 0.1 * puff; face.position.z = 0.1 + 0.12 * puff; tail.scale.setScalar(1 + puff); glare.scale.setScalar(2.6 + 1.2 * k)
      },
      idle: (t) => { tail.rotation.z = 0.35 * Math.sin(t * 2) },
      focus: 0.23, look: [0.1, 1.3, 0], photo: 5.6,
    })

    // ---------- the cabin ----------
    const wood = kit.hill(root, -4.7, -14.6, 3.0, 1.3, { rim: R - 0.05, colors: ['#7fae5a', '#6f9d50', '#64904a'], seed: 4 }), CAB: [number, number] = [-4.45, -13.55], cy = wood(...CAB) - 0.02
    kit.disk(root, '#86a95c', 2.1, 0.6, CAB[0], cy - 0.6, CAB[1] + 0.2, 1.25, 24)
    const koie = kit.live(root, CAB[0], cy, CAB[1]), hut = kit.live(koie); koie.rotation.y = 0.12
    kit.cut(hut, '#7a5236', [[-0.5, 0], [0.5, 0], [0.5, 0.55], [0, 0.92], [-0.5, 0.55]], 0.9); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) kit.rod(hut, '#8f6342', [s * 0.51, 0.07 + i * 0.135, -0.52], [s * 0.51, 0.07 + i * 0.135, 0.52], 0.065); for (const s of [-1, 1]) { const r = kit.box(hut, '#6f9a4f', 0.74, 0.08, 1.12, s * 0.29, 0.72, 0); r.rotation.z = -s * 0.64 } // turf on the roof
    kit.box(hut, '#c8372d', 0.26, 0.45, 0.05, -0.18, 0, 0.45); kit.box(hut, '#fff8ec', 0.26, 0.24, 0.04, 0.22, 0.22, 0.45); kit.box(hut, kit.window, 0.2, 0.18, 0.06, 0.22, 0.25, 0.45); kit.box(hut, '#77757c', 0.12, 0.42, 0.12, 0.2, 0.72, -0.2)
    for (let i = 0; i < 5; i++) { const s = kit.rod(koie, suits[i], [0.84 + i * 0.09, 0, 0.3], [0.88 + i * 0.09, 0.8, 0.24], 0.022); s.scale.z = 0.4 }
    const guests = Array.from({ length: 8 }, (_, i) => { const g = kit.live(koie); kit.cone(g, suits[i], 0.15, 0.44); kit.ball(g, '#f0c09a', 0.1, 0, 0.5, 0); kit.ball(g, suits[(i + 3) % 8], 0.105, 0, 0.54, 0, 0.08); kit.ball(g, '#ffffff', 0.035, 0, 0.64, 0); kit.box(g, suits[(i + 5) % 8], 0.18, 0.24, 0.12, 0, 0.15, -0.14); return g })
    const mouse = kit.live(koie, -0.18, 0, 0.6); kit.ball(mouse, '#a39d98', 0.13, 0, 0.12, 0, 0.12, 0.17); kit.ball(mouse, '#a39d98', 0.09, 0, 0.22, 0.15); for (const s of [-1, 1]) { kit.ball(mouse, '#f0b8b0', 0.07, s * 0.08, 0.31, 0.12, 0.07, 0.02); kit.ball(mouse, '#241d2b', 0.016, s * 0.035, 0.25, 0.23) } kit.ball(mouse, '#e4838a', 0.02, 0, 0.21, 0.245); kit.tube(mouse, '#e4a8a0', [[0, 0.08, -0.15], [0.06, 0.05, -0.28], [-0.04, 0.1, -0.4]], 0.015); kit.box(mouse, '#8a5a3a', 0.09, 0.14, 0.2, 0.19, 0.04, 0.05); kit.box(mouse, '#e2b04a', 0.095, 0.02, 0.2, 0.19, 0.11, 0.05)
    const pipe = () => koie.localToWorld(new T.Vector3(0.2, 1.2, -0.2)); let smoke = 0
    const knock = (i: number) => 0.5 + i * 0.5
    secret('cabin', koie, {
      seconds: 9.5,
      cues: [...guests.map((_, i): [number, () => void] => [knock(i) + 0.75, () => { sound.note(55 + [0, 2, 4, 5, 7, 9, 11, 12][i], { voice: 'wood', dur: 0.16, vol: 0.18 }); if (i > 3) sound.glide(160 + i * 20, 130, { dur: 0.16, type: 'triangle', vol: 0.08 }) }]), [5.4, () => { sound.glide(180, 520, { dur: 0.8, type: 'triangle', vol: 0.08 }) }], [6.3, () => { sound.glide(1300, 1900, { dur: 0.12 }); sound.glide(1300, 1900, { dur: 0.12, delay: 0.2 }) }], [7, () => sound.tune('84 r 83 r 81 r 79', { bpm: 420, voice: 'wood' })]],
      play(t) {
        const n = guests.reduce((s, _, i) => s + ramp(t, knock(i) + 0.6, knock(i) + 0.9), 0) / 8 * +(t > 0), full = n * (1 - ramp(t, 8.6, 9.3)), wob = full * 0.05 * Math.sin(t * 16)
        guests.forEach((g, i) => { const k = part(t, knock(i), knock(i) + 0.8); g.visible = t > knock(i) && k < 1; g.position.set(lerp(1.1, -0.18, k), 0.18 * Math.abs(Math.sin(k * 9)) , lerp(0.95, 0.45, k * k)); g.scale.setScalar(1.2 * Math.max(0.01, Math.min(1, 6 * k)) * (1 - 0.4 * part(k, 0.85, 1))); g.rotation.y = lerp(-1.2, Math.PI, k * k) })
        hut.scale.set(1 + 0.5 * full + wob, 1 + 0.45 * full - wob, 1 + 0.12 * full + wob); hut.position.y = 0.0
        const m = ramp(t, 6.2, 8.6); mouse.visible = t > 6.15 && t < 8.75; mouse.position.set(lerp(-0.2, -0.75, m), 0.07 * Math.abs(Math.sin(t * 11)), 0.6 + 0.65 * m); mouse.rotation.y = t > 6.9 && t < 7.4 ? 0.2 : -0.7; mouse.scale.setScalar(1.45 * (ramp(t, 6.15, 6.4) - ramp(t, 8.5, 8.75)) + 0.01)
      },
      idle: (_, dt) => { if ((smoke += dt) > 0.5) { smoke = 0; sparks.burst(pipe(), { n: 1, colors: ['#ffffff'], up: 0.6, speed: 0.08, gravity: -0.2, life: 1.8, size: 0.09 }) } },
      focus: 0.21, look: [0.1, 1.2, 0.3], photo: 4.4,
    })
    kit.forest(root, -4.9, -14.6, 3.2, 52, { height: wood, size: 0.95, seed: 3, skip: (x, z) => Math.hypot(x, z) > R - 0.35 || Math.hypot(x - CAB[0], z - CAB[1]) < 1.35 || (Math.abs(x - CAB[0] - 0.4) < 1.5 && z > CAB[1]) || z > -12.1 })

    // ---------- the rest of the campus, from north to south ----------
    // The old laboratories round the yard; the two tall central blocks; the old physics building; the science building at the far end.
    kit.block(root, '#d3c9b4', 0.8, 0.85, 1.5, -4.6, -3.1, { y: H, roof: slate }); kit.block(root, '#d3c9b4', 0.8, 0.85, 1.3, 3.2, -3.4, { y: H, roof: slate })
    kit.block(root, '#d9d5cb', 2.3, 2.5, 0.6, -0.55, -4.9, { y: H, floors: 7, roof: '#8d98a3' }); kit.block(root, '#d9d5cb', 2.3, 2.5, 0.6, -0.75, -8, { y: H, floors: 7, roof: '#8d98a3' })
    kit.block(root, '#c99a72', 1.7, 0.9, 0.8, 3.0, -7.5, { y: H, roof: slate }); kit.block(root, '#b8c4c9', 4.6, 0.9, 0.7, -0.9, -9.2, { y: H, roof: '#75808a' })
    for (const [x, z, w, d, h, c] of [[-2.7, -3.2, 1.4, 0.7, 0.85, '#c9b79a'], [2.1, -3.35, 0.8, 1, 0.8, '#b9735a'], [-2.95, -5.5, 1, 0.9, 0.8, '#b9735a'], [2.02, -8.75, 0.9, 0.6, 0.7, '#c9b79a'], [2.1, -5.3, 0.7, 0.7, 0.6, '#d3c9b4']] as const) kit.block(root, c, w, h, d, x, z, { y: H, roof: slate })
    // The wind tunnel: air goes round and round in one closed pipe.
    const wind = kit.group(root, -4.5, H, -4.7); kit.tube(wind, '#a9b8c4', [[-0.6, 0.3, -0.3], [0.6, 0.3, -0.3], [0.75, 0.3, 0], [0.6, 0.3, 0.3], [-0.6, 0.3, 0.3], [-0.75, 0.3, 0]], 0.15, true); kit.box(wind, kit.window, 0.42, 0.26, 0.3, 0, 0.17, 0.3); for (const x of [-0.5, 0.5]) kit.box(wind, '#5f6b78', 0.1, 0.2, 0.75, x, 0, 0)
    // The sound laboratory: one room has walls of foam wedges, which swallow every echo.
    const hush = kit.group(root, -4.1, H, -8.1); kit.box(hush, '#b9a58a', 1.7, 0.95, 0.9); kit.box(hush, slate, 1.78, 0.07, 0.98, 0, 0.95, 0); kit.box(hush, '#33394a', 1.2, 0.7, 0.04, 0, 0.12, 0.45); for (let i = 0; i < 6; i++) for (let k = 0; k < 3; k++) { const c = kit.cone(hush, '#6b7385', 0.13, 0.2, -0.5 + i * 0.2, 0.25 + k * 0.22, 0.46, 4); c.rotation.x = HALF }

    // ---------- trees, homes and a few people ----------
    // Høyskoleparken: the wooded slopes, thickest between the castle and the round house.
    const onRamp = (x: number, z: number) => Math.abs(z + 5) < 2.1 && (x > 3.7 || x < -4.9)
    turn.forEach((a, i) => { const [x, z] = edge(a, 0.25 + 0.55 * dice(i, 2)); if (Math.abs(x - CX) > 0.9 && !onRamp(x, z) && dice(i, 8) > 0.28) kit.tree(root, x, z, 0.55 + 0.35 * dice(i, 5), ground(x, z) - 0.05, i % 3 ? '#6aa14f' : '#7bb05c') })
    for (const [x, z, s] of [[-2.2, 6.7, 1], [-3.6, 6.4, 1.1], [-1.2, 7.8, 0.9], [-4.6, 5.8, 0.9], [-3, 8, 1], [-0.7, 9.3, 0.9], [-5, 7.6, 1], [-1.2, 10.3, 0.9], [-4.3, 9.2, 0.9], [7.6, 6.2, 0.8], [7.4, -0.5, 0.8], [-7.7, 4.1, 0.9], [-12.6, -3.2, 0.9], [-12.7, -4.6, 1], [-13.6, -2, 1], [-14.4, -4.6, 1], [-13.4, -6.7, 0.9], [-14.2, 0, 0.9], [-9.4, -6.6, 0.9], [-15.2, 3.4, 1], [-1.6, -13.2, 0.9], [2, -12.4, 0.9], [-11, -6.4, 0.9], [-12, -7.9, 1], [-9.8, -8.2, 0.9], [11, -12.2, 1.1], [12, -10.3, 1], [14.4, 3, 0.9], [14.6, -1.5, 1], [12.4, 9.6, 1]]) kit.tree(root, x, z, s, 0, s > 0.95 ? '#7bb05c' : '#6aa14f')
    // Singsaker and Bakklandet (left), Elgeseter (right): people live all round the hill.
    const tints = ['#e2b45c', '#c8553d', '#8fb0a4', '#f1e6cf', '#d98f6a', '#9db7cf']
    for (const [i, [x, z, a]] of ([[-9.6, 4, 0.2], [-11.4, 4.2, -0.1], [-9, 6, 0.4], [-7, 7, 0.2], [-10.6, 6.4, 0.1], [-8.8, 8.6, 0.5], [-6.2, 9.4, 0.4], [-7.5, 11.2, 0.6], [-6.3, 11.6, 0.6], [-9.7, 11.7, 0.5], [-7.2, 13.3, 0.4], [-9.2, 13.4, 0.4], [7.5, 3.4, 0], [7.5, 1.6, 0], [7.4, -2.6, 0], [7.2, -7.4, 0], [10.7, -9.6, 0.1], [10.9, -7.7, 0], [10, -11.4, 0.1], [-13.1, -5.6, 0.2], [-14.8, -5.7, 0], [-13.4, -3.3, 0.1], [-15.2, -3.2, 0.1], [-13, -7.8, 0.2], [-14.2, 2.9, -0.2], [-13.6, 7.8, 0.3]] as [number, number, number][]).entries()) kit.house(root, tints[i % 6], x, z, { turn: a, w: 0.8, d: 0.9, h: 0.65 })
    // Singsaker Studenterhjem, a long timber house full of students.
    { const g = kit.group(root, -13.5, 0, 5.7); g.rotation.y = -0.35; for (const [x, z, w, d, turn] of [[0, 0, 0.8, 2.6, HALF], [-0.95, 0.35, 0.75, 1.2, 0], [0.95, 0.35, 0.75, 1.2, 0]]) kit.house(g, '#7a5236', x, z, { w, d, h: 0.75, floors: 2, turn, roof: '#4c5a66', chimney: turn > 0, door: turn === 0 }) }
    kit.path(root, '#a7a29a', [[-7.2, 2.6], [-8, 4.9], [-10, 5.15], [-12.2, 4.7]], 0.36, { y: 0.02 }); kit.path(root, '#a7a29a', [[-8, 4.9], [-7.9, 7.1], [-7.5, 9.3], [-8.55, 10.8], [-8.5, 12.4], [-8, 14.9]], 0.36, { y: 0.022 })
    // ---------- the hospital, and its robots ----------
    // St. Olav's hospital on Øya: a small town of its own, its houses joined by bridges.
    for (const [x, z, c] of [[11.1, 1.7, '#e6e2d8'], [13, 2.3, '#d9c7b4'], [11.1, 4.6, '#dfe3df'], [12.9, 5.2, '#e6e2d8']] as const) { kit.block(root, c, 1.3, 1.25, 1.2, x, z, { roof: '#8d98a3', floors: 3 }); kit.box(root, '#6fae58', 0.7, 0.03, 0.5, x + 0.1, 1.36, z - 0.2) }
    for (const [x, z, w, d] of [[12.05, 2, 0.9, 0.2], [12, 4.9, 0.8, 0.2], [11.1, 3.15, 0.2, 1.8], [12.95, 3.75, 0.2, 1.8]]) kit.box(root, '#b9d7e2', w, 0.2, d, x, 0.62, z)
    { // a landing pad on the roof
      kit.disk(root, '#5f6b78', 0.5, 0.06, 12.9, 1.36, 5.2, 0.5, 24); kit.ring(root, '#ffd24a', 0.42, 0.02, 12.9, 1.43, 5.2).rotation.x = HALF
      const heli = kit.group(root, 12.9, 1.47, 5.2); heli.rotation.y = 0.6; kit.ball(heli, '#e4553d', 0.2, 0, 0.17, 0, 0.15, 0.14); kit.ball(heli, '#33405a', 0.12, 0.12, 0.19, 0, 0.1, 0.11); kit.rod(heli, '#e4553d', [-0.1, 0.2, 0], [-0.5, 0.25, 0], 0.03); kit.box(heli, '#ffffff', 0.05, 0.16, 0.02, -0.5, 0.2, 0); kit.rod(heli, '#33394a', [0, 0.3, 0], [0, 0.38, 0], 0.015); kit.box(heli, '#33394a', 0.95, 0.012, 0.045, 0, 0.38, 0); for (const z of [-0.1, 0.1]) kit.rod(heli, '#33394a', [-0.15, 0.01, z], [0.18, 0.01, z], 0.014)
    }
    kit.area(root, '#d8cdb8', [[10.1, 5.9], [13.5, 6.1], [13.3, 8], [10.1, 7.9]], { h: 0.03 })
    const ward = kit.live(root, 11.7, 0.04, 6.95), robots = [0, 1, 2].map((i) => {
      const g = kit.live(ward); kit.box(g, '#c9d1d8', 0.5, 0.14, 0.36, 0, 0.04, 0); kit.box(g, '#e4553d', 0.52, 0.035, 0.37, 0, 0.1, 0); kit.box(g, ['#f3efe4', '#a9c9d8', '#cfe0b8'][i], 0.44, 0.38, 0.32, 0, 0.18, 0); for (const y of [0.28, 0.42]) kit.box(g, '#8d98a3', 0.4, 0.015, 0.33, 0, y, 0)
      for (const z of [-0.08, 0.08]) { kit.ball(g, '#ffffff', 0.05, 0.25, 0.15, z); kit.ball(g, '#241d2b', 0.025, 0.29, 0.155, z) } const lamp = kit.live(g, 0.16, 0.56, 0.1); kit.ball(lamp, kit.lit('#ffb02e'), 0.045); return { g, lamp }
    })
    const nurse = kit.person(ward, 0.35, 0, 0.12, { coat: '#ffffff', trousers: '#7fb4cf', hair: '#a8562e', size: 1.4, turn: 0.4 }), kids = [['#f2b632', '#2b2024'], ['#d94f7d', '#e0b04a']].map(([coat, hair], i) => kit.person(ward, -0.75 + i * 0.42, 0, 0.72, { coat, hair, size: 1.05, turn: Math.PI - 0.5 + i * 0.5 }))
    const pot = kit.live(ward, 1.12, 0, 0.12); kit.disk(pot, '#c8553d', 0.12, 0.2, 0, 0, 0, 0.15, 12); kit.ball(pot, '#4f9a55', 0.2, 0, 0.42, 0, 0.24)
    const bubbles = [['PASS DÆ!', '#ffd24a'], ['PASS DÆ!', '#ff9d80']].map(([s, bg]) => { const g = kit.live(ward); kit.sign(g, s, 0.34, 0, 0, 0, { bg, font: '800 92px Arial, sans-serif' }); return g })
    act('hospital', ward, {
      seconds: 10.5,
      idle: (t) => { robots.forEach(({ lamp }, i) => lamp.scale.setScalar(0.7 + 0.5 * Math.max(0, Math.sin(t * 5 + i)))) },
      cues: [[0.2, () => sound.tune('64 64 67', { bpm: 260, voice: 'organ', vol: 0.06 })], ...[1.7, 4.3, 5.1, 5.9].map((s): [number, () => void] => [s, () => { sound.tune('58:.5 53:1', { bpm: 260, voice: 'brass', vol: 0.11 }) }]), [2, () => sound.glide(420, 980, { dur: 0.25, vol: 0.1 })], ...[4.2, 5, 5.8].map((s): [number, () => void] => [s, () => sound.note(43, { voice: 'wood', dur: 0.1, vol: 0.25 })]), [6.3, () => sound.tune('76:.5 79:.5 76:.5 79:.5', { bpm: 330, voice: 'glass', vol: 0.08 })], [7.6, () => sound.tune('60 64 67 72:2', { bpm: 260, voice: 'organ', vol: 0.06 })]],
      play(t) {
        // A nurse gives way. A pot plant does not, however often it is told.
        const go = ramp(t, 0.4, 3.9), on = ramp(t, 7.4, 9.2), home = ramp(t, 9.3, 9.8) * (1 - ramp(t, 9.9, 10.4)), knock = [4.2, 5, 5.8].reduce((v, s) => v + hop(t, s - 0.25, s + 0.25), 0)
        robots.forEach(({ g, lamp }, i) => { const k = t > 9.8 ? 0 : 1; g.position.set(-0.75 - i * 0.62 + k * (1.42 * go + 1.7 * on) + 0.13 * knock * (i ? 0.4 : 1) - 0.08 * hold(t, 4, 4.2, 5.9, 6.2), 0, 0.12); g.scale.setScalar(Math.max(0.01, 1 - home)); lamp.scale.setScalar(t > 0 ? 0.8 + 0.6 * Math.max(0, Math.sin(t * 11 + i)) : 0.8) })
        nurse.g.position.set(0.35 + 0.1 * hold(t, 1.9, 2.1, 8, 9), 0.4 * hop(t, 1.9, 2.4), 0.12 - 0.62 * ramp(t, 1.9, 2.35) * (1 - ramp(t, 9.5, 10.2))); nurse.g.rotation.y = lerp(0.4, -0.2, hold(t, 1.7, 1.9, 9.4, 10)); nurse.armL.rotation.z = -2.5 * hold(t, 1.9, 2.1, 2.9, 3.4); nurse.armR.rotation.z = 2.5 * hold(t, 1.9, 2.1, 2.9, 3.4); nurse.head.rotation.x = 0.2 * hold(t, 4.2, 4.5, 6, 6.4)
        kids.forEach((p, i) => { const fun = hold(t, 4.5, 4.7, 7, 7.3); p.g.position.y = 0.1 * fun * Math.abs(Math.sin(t * 10 + i)); p.head.rotation.x = -0.3 * fun; p.armR.rotation.x = p.armL.rotation.x = -1.2 * fun })
        // One of the children has seen this before, and helps.
        const help = hold(t, 6.6, 7.2, 8.9, 9.6); kids[1].g.position.x = -0.33 + 1.3 * help; kids[1].g.position.z = 0.72 - 0.05 * help; kids[1].walk(t * 11, 0.6 * (hold(t, 6.6, 6.7, 7.1, 7.2) + hold(t, 8.9, 9, 9.5, 9.6))); pot.position.set(1.12 + 0.03 * knock, 0, 0.12 + 0.55 * hold(t, 7, 7.4, 9.4, 10)); pot.rotation.z = -0.22 * knock
        const say = [hold(t, 1.6, 1.8, 3, 3.3), hold(t, 4.2, 4.35, 6.3, 6.6)]; bubbles.forEach((g, i) => { g.visible = say[i] > 0.01; g.scale.setScalar(Math.max(0.01, say[i] * (1 + 0.16 * knock))); g.position.set(robots[0].g.position.x + 0.1, 1.02 + 0.06 * Math.sin(t * 9), 0.2); g.rotation.z = 0.06 * Math.sin(t * 15) })
      },
      focus: 0.17, look: [0.2, 0.7, 0], photo: 4.4,
    })

    // ---------- a chip with legs ----------
    const bench2 = kit.live(root, 7.75, 0.03, -5), LED = ['#ff5a48', '#ffd24a', '#7fe08a', '#7fd6ff', '#ff7fd0']
    kit.box(bench2, '#1f7f8c', 1.45, 0.07, 0.95, 0, 0.42, 0); for (const x of [-0.62, 0.62]) for (const z of [-0.38, 0.38]) kit.rod(bench2, '#6a4a38', [x, 0, z], [x, 0.42, z], 0.035); kit.box(bench2, '#8b8f9a', 0.24, 0.14, 0.2, -0.64, 0.49, -0.28); kit.box(bench2, '#26222c', 0.9, 0.07, 0.07, 0.12, 0.49, 0.4); kit.box(bench2, '#26222c', 0.9, 0.07, 0.07, 0.12, 0.49, -0.4)
    for (const [i, x] of [-0.35, -0.2, -0.05].entries()) kit.rod(bench2, '#d9a53c', [x, 0.495, 0.36], [x + 0.25, 0.495, 0.12 - i * 0.05], 0.009)
    const lights = LED.map((c, i) => { const g = kit.live(bench2, -0.2 + i * 0.17, 0.58, -0.4), off = kit.live(g), on = kit.live(g); kit.ball(off, '#d9d4c8', 0.05, 0, 0, 0, 0.065); kit.ball(on, kit.lit(c), 0.056, 0, 0, 0, 0.072); kit.halo(on, c, 0.5, 0, 0, 0, { always: true, strength: 0.55 }); return { on, off } })
    const chip = kit.live(bench2, 0.1, 0.6, 0.02), body = kit.live(chip); kit.box(body, '#26222c', 0.62, 0.13, 0.26); kit.sign(body, 'AVR', 0.15, 0, 0.134, 0.01, { bg: '#26222c', ink: '#e6e2d8', font: '700 90px Arial, sans-serif' }).rotation.x = -HALF; const peep = kit.live(body, 0.3, 0.13, 0); for (const z of [-0.07, 0.07]) { kit.ball(peep, '#ffffff', 0.05, 0, 0, z); kit.ball(peep, '#241d2b', 0.026, 0.035, 0.01, z) }
    const pins = Array.from({ length: 10 }, (_, i) => { const s = i < 5 ? -1 : 1, g = kit.live(chip, -0.24 + (i % 5) * 0.12, 0.05, s * 0.13); kit.rod(g, '#d5dbe2', [0, 0, 0], [0, 0, s * 0.05], 0.013); kit.rod(g, '#d5dbe2', [0, 0, s * 0.05], [0, -0.11, s * 0.06], 0.013); return g })
    const makers = [['#3b78b8', '#e0b04a'], ['#e2572f', '#6d4630']].map(([coat, hair], i) => kit.person(root, 7.15 + i * 1.25, 0.03, -5.75, { coat, hair, size: 1.35, turn: 0.35 - i * 0.6 }))
    const buggy = kit.live(bench2, 1.05, 0, 0.75); kit.box(buggy, '#ffd24a', 0.3, 0.12, 0.22, 0, 0.07, 0); kit.box(buggy, '#1f7f8c', 0.2, 0.03, 0.16, 0, 0.19, 0); for (const z of [-0.06, 0.06]) kit.ball(buggy, '#ffffff', 0.045, 0.12, 0.25, z); for (const x of [-0.09, 0.09]) kit.disk(buggy, '#26222c', 0.065, 0.28, x, 0.065, -0.14, 0.065, 10).rotation.x = HALF
    secret('chip', bench2, {
      seconds: 9.5,
      cues: [[0.3, () => sound.glide(900, 1500, { dur: 0.12, vol: 0.07 })], ...Array.from({ length: 12 }, (_, i): [number, () => void] => [0.9 + i * 0.13, () => sound.note(86 + (i % 3) * 2, { voice: 'wood', dur: 0.03, vol: 0.12 })]), [3.1, () => { sound.note(50, { voice: 'wood', dur: 0.1, vol: 0.3 }); sparks.burst(bench2.localToWorld(new T.Vector3(0.1, 0.65, 0)), { n: 14, colors: ['#ffe08a', '#7fd6ff'], up: 1.2 }) }], ...LED.map((_, i): [number, () => void] => [3.6 + i * 0.22, () => sound.note([60, 64, 67, 72, 76][i], { voice: 'glass', dur: 0.2, vol: 0.12 })]), [4.9, () => sound.tune('72:.5 76:.5 79:.5 76:.5 74:.5 77:.5 81:.5 77:.5 72:.5 76:.5 79:.5 84:1.5', { bpm: 230, voice: 'glass', vol: 0.09 })]],
      play(t) {
        // It wakes, takes a stroll along the edge of the board, and jumps into its socket. Then everything starts.
        const wake = ramp(t, 0.2, 0.7) * (1 - ramp(t, 9, 9.4)), a = part(t, 0.8, 2.6) * TAU, walk = hold(t, 0.8, 0.9, 2.5, 2.6), down = ramp(t, 2.95, 3.1) * (1 - ramp(t, 9, 9.4)), run = hold(t, 4.8, 5, 8.6, 8.9)
        chip.position.set(0.1 + 0.32 * Math.sin(a), 0.6 + 0.3 * hop(t, 2.65, 3.1) - 0.04 * down + 0.03 * walk * Math.abs(Math.sin(t * 24)), 0.02 + 0.13 * (1 - Math.cos(a)) * 0.5); chip.rotation.y = walk > 0 ? -Math.sin(a) * 0.9 : 0; body.rotation.z = 0.16 * hop(t, 0.2, 0.8)
        pins.forEach((g, i) => (g.rotation.x = walk * 0.5 * Math.sin(t * 24 + i * 2.1))); peep.scale.setScalar(Math.max(0.01, wake)); peep.visible = wake > 0.02
        lights.forEach(({ on, off }, i) => { const lit = t > 3.6 + i * 0.22 && t < 8.9 && (t < 4.9 || Math.sin(t * 9 - i * 1.3) > -0.3); on.visible = lit; off.visible = !lit })
        const b = ramp(t, 4.9, 8.5) * TAU; buggy.position.set(1.05 * Math.cos(b), 0.02 * run * Math.abs(Math.sin(t * 20)), 0.75 * Math.cos(b * 2) * 0.12 + 0.66 + 0.55 * Math.sin(b) * 0.5); buggy.rotation.y = b > 0 && b < TAU ? Math.PI / 2 + b : 0
        makers.forEach((p, i) => { p.g.position.y = 0.03 + 0.16 * run * Math.abs(Math.sin(t * 8 + i)); p.armL.rotation.z = -2.4 * run; p.armR.rotation.z = 2.4 * run; p.head.rotation.x = 0.35 * hold(t, 0.4, 0.7, 4.4, 4.8) })
      },
      idle: (t) => { peep.visible = Math.sin(t * 0.8) > 0.55; peep.scale.setScalar(1); body.rotation.z = 0.05 * Math.max(0, Math.sin(t * 0.8)); lights.forEach(({ on, off }, i) => { on.visible = i === 0 && t % 1.4 < 0.5; off.visible = !on.visible }) },
      focus: 0.13, look: [0, 0.7, 0.1], photo: 5.6,
    })

    // ---------- the town all round ----------
    // Elgeseter gate is the main road into town: buses all day long, big apartment blocks on both sides.
    for (const [x, z, w, d, c] of [[10.7, -1.2, 1.5, 0.9, '#d8c3a0'], [10.7, -3.2, 1.4, 1, '#c98f72'], [10.8, -5.3, 1.6, 0.9, '#cdbf9e'], [13.1, -4.4, 1.3, 1, '#c7b08d'], [13.2, -1.9, 1.2, 1, '#d4a27f']] as const) kit.block(root, c, w, 1.15, d, x, z)
    {
      const line = new T.CatmullRomCurve3([[8.38, -14.3], [8.42, -13.2], [9.2, -6], [9.3, 1], [9, 7], [8.75, 10.4], [8.25, 11.95], [7.7, 13.3], [7.15, 14.6], [6.85, 15.7]].map(([x, z]) => new T.Vector3(x, 0, z))), len = line.getLength(), p = new T.Vector3(), d = new T.Vector3()
      // A long bus is two short ones with a joint, so that it can bend.
      const half = (front: boolean, to: string) => { const g = vehicles.bus(kit, kit.live(root), 'atb', { len: 0.8, h: 0.31, w: 0.25, joint: front ? -1 : 1, to }); if (front) kit.box(g, '#33394a', 0.12, 0.26, 0.2, -0.43, 0.08, 0); return g }
      const behind = 0.85 / len, traffic = [[half(true, '3 Lohove'), 0.05, 1], [half(false, '3 Lohove'), 0.05 - behind, 1], [half(true, '3 Hallset'), 0.55, -1], [half(false, '3 Hallset'), 0.55 - behind, -1], [kit.car(root, '#e4553d'), 0.22, 1], [kit.car(root, '#f3efe4'), 0.42, 1], [kit.car(root, '#3b78b8'), 0.15, -1], [kit.car(root, '#f2b632'), 0.8, -1]] as [T.Object3D, number, number][]
      every((t) => { for (const [g, from, way] of traffic) {
        const k = (from + (t * 1.15) / len) % 1, u = way > 0 ? k : 1 - k; line.getPointAt(u, p); line.getTangentAt(u, d).multiplyScalar(way); const climb = (z: number) => 0.25 * part(z, 9.6, 10.72) * (1 - part(z, 13.18, 14.25)), tilt = Math.atan2(climb(p.z + d.z * 0.2) - climb(p.z - d.z * 0.2), 0.4)
        g.position.set(p.x - d.z * 0.16, 0.03 + climb(p.z), p.z + d.x * 0.16); g.rotation.set(0, Math.atan2(-d.z, d.x), tilt, 'YXZ'); g.scale.setScalar(Math.max(0.01, Math.min(1, k * 25, (1 - k) * 25)))
      } })
    }
    // An early crew on the river, up to the bridge and back again.
    {
      const reach = new T.CatmullRomCurve3([[5.6, 11.75], [4.1, 11.85], [2.6, 11.95], [1, 11.95], [-0.6, 12.2], [-2, 12.55], [-3.1, 12.9]].map(([x, z]) => new T.Vector3(x, 0, z))), shell = kit.live(root), oars: T.Object3D[] = []
      kit.area(shell, '#f3efe4', [[-0.75, 0], [-0.4, -0.06], [0.4, -0.06], [0.8, 0], [0.4, 0.06], [-0.4, 0.06]], { h: 0.07, soft: false })
      for (let i = 0; i < 4; i++) { kit.cone(shell, suits[(i * 3) % 8], 0.07, 0.2, -0.36 + i * 0.24, 0.05, 0, 8); kit.ball(shell, '#f0c09a', 0.05, -0.36 + i * 0.24, 0.29, 0); const o = kit.live(shell, -0.3 + i * 0.24, 0.1, 0), s = i % 2 ? 1 : -1; kit.rod(o, '#e9e4da', [0, 0, 0], [0, -0.06, s * 0.42], 0.01); kit.box(o, '#e4553d', 0.06, 0.02, 0.1, 0, -0.08, s * 0.42); oars.push(o) }
      const p = new T.Vector3(), d = new T.Vector3()
      every((t) => { const k = (t / 34) % 1, u = ramp(1 - Math.abs(1 - 2 * k), 0, 1); reach.getPointAt(u, p); reach.getTangentAt(u, d); shell.position.set(p.x, 0.05, p.z); shell.rotation.y = Math.atan2(-d.z, d.x) + Math.PI * (ramp(k, 0.46, 0.5) + ramp(k, 0.96, 1)); oars.forEach((o, i) => { o.rotation.y = (i % 2 ? 1 : -1) * 0.5 * Math.sin(t * 3); o.rotation.x = (i % 2 ? 1 : -1) * -0.1 * Math.max(0, Math.cos(t * 3)) }) })
    }
    // Høyskoleparken on a fine evening: a throwaway grill, a blanket, no plans.
    {
      const g = kit.group(root, -2.6, 0.02, 8.9); kit.box(g, '#d94f7d', 1.15, 0.02, 0.85); kit.box(g, '#f3efe4', 1.15, 0.022, 0.12, 0, 0, 0.1); kit.box(g, '#8d98a3', 0.3, 0.07, 0.22, 0.85, 0, 0.35); kit.box(g, '#33394a', 0.26, 0.02, 0.18, 0.85, 0.065, 0.35); for (const x of [0.78, 0.86, 0.94]) kit.ball(g, '#b5532f', 0.022, x, 0.1, 0.35, 0.022, 0.07)
      const pals = [[-0.35, -0.1, 0.5, 3], [0.1, -0.25, 0.1, 5], [0.42, 0.05, -0.5, 1]].map(([x, z, turn, c]) => { const p = kit.person(root, g.position.x + x, -0.1, g.position.z + z, { coat: suits[c], trousers: suits[c], hair: ['#6d4630', '#e0b04a', '#2b2024'][c % 3], size: 1.1, turn }); p.legL.rotation.x = p.legR.rotation.x = -1.45; return p })
      every((t) => pals.forEach((p, i) => { p.head.rotation.y = 0.5 * Math.sin(t * 0.9 + i * 2); p.armR.rotation.x = -0.6 - 0.5 * Math.max(0, Math.sin(t * 1.3 + i * 2)) }))
    }
    // Between two lectures: always somebody on the steps, and somebody with a bicycle who would rather have been on the bus.
    {
      const up = [0, 1, 2, 3].map((i) => kit.person(root, 0, 0, 0, { coat: suits[(i * 3 + 1) % 8], hair: ['#2b2024', '#e0b04a', '#a8562e', '#6d4630'][i], size: 1.05 })), way = [[0, 9.3], [CX - 0.15, 7.9], [CX - 0.1, 6.6], [CX, 5.6], [CX, 4.6], [CX, 3.4], [CX, 1.2], [CX, 0.4]], line = new T.CatmullRomCurve3(way.map(([x, z]) => new T.Vector3(x, 0, z))), len = line.getLength(), p = new T.Vector3(), d = new T.Vector3()
      up.forEach((q) => kit.box(q.g, '#33405a', 0.13, 0.17, 0.08, 0, 0.18, -0.12))
      every((t) => up.forEach((q, i) => { const k = (t * 0.42 / len + i * 0.27) % 1, back = i % 2 === 1, u = back ? 1 - k : k; line.getPointAt(u, p); line.getTangentAt(u, d); q.g.visible = !crowd.visible; q.g.position.set(p.x + (back ? -0.24 : 0.24), 0.05 + (H - 0.01) * part(p.z, 4.55, 3.4), p.z); q.g.rotation.y = Math.atan2(d.x, d.z) + (back ? Math.PI : 0); q.g.scale.setScalar(1.05 * Math.max(0.01, Math.min(1, k * 14, (1 - k) * 14))); q.walk(t * 5 + i, 0.5) }))
    }
    // Lerkendal, the football stadium south of the campus, and the leaning glass hotel next to it.
    kit.box(root, '#6fae58', 1.9, 0.05, 1.2, 3.8, 0, -13.9); for (const s of [-1, 1]) { kit.box(root, '#e9e4da', 2.2, 0.6, 0.35, 3.8, 0, -13.9 + s * 0.85); kit.box(root, '#33394a', 2.2, 0.06, 0.55, 3.8, 0.6, -13.9 + s * 0.85); kit.box(root, '#e9e4da', 0.35, 0.5, 1.3, 3.8 + s * 1.2, 0, -13.9); for (const q of [-1, 1]) { kit.rod(root, '#8d98a3', [3.8 + s * 1.3, 0, -13.9 + q * 0.95], [3.8 + s * 1.3, 1.25, -13.9 + q * 0.95], 0.03); kit.box(root, kit.glow('#eaf6ff', '#e6ebee', 1.5), 0.2, 0.13, 0.05, 3.8 + s * 1.3, 1.22, -13.9 + q * 0.95) } }
    { const g = kit.group(root, 6.6, 0, -14.4); g.rotation.y = 0.15; kit.cut(g, '#56697a', [[-0.55, 0], [0.55, 0], [0.75, 3], [-0.35, 3.35]], 0.6); for (let i = 0; i < 11; i++) { const y = 0.25 + i * 0.27; kit.box(g, kit.window, 0.85, 0.07, 0.02, -0.02 + y * 0.065, y, 0.305) } }
    // The Tyholt tower keeps an eye on the tank.
    { const g = kit.group(root, -15.3, 0, -0.9); kit.disk(g, '#d9d5cb', 0.22, 2.7, 0, 0, 0, 0.13, 14); kit.lathe(g, '#8d98a3', [[0.13, 2.4], [0.5, 2.7], [0.5, 2.78], [0.13, 2.78]], 0, 0, 0, 18); kit.disk(g, kit.window, 0.47, 0.2, 0, 2.78, 0, 0.47, 18); kit.disk(g, '#e9e4da', 0.52, 0.1, 0, 2.98, 0, 0.34, 18); kit.disk(g, '#d9d5cb', 0.1, 0.7, 0, 3.05, 0, 0.08, 10); for (let i = 0; i < 4; i++) kit.disk(g, i % 2 ? '#ffffff' : '#d14b3a', 0.045, 0.28, 0, 3.7 + i * 0.28, 0, 0.04, 8); kit.ball(g, kit.glow('#ff5a48', '#e4553d', 1.6), 0.06, 0, 4.85, 0); kit.halo(g, '#ff5a4a', 0.9, 0, 4.85, 0, { strength: 0.6 }) }
    // Kristiansten fortress on its hill, and the town over the river with the cathedral, which the castle was drawn to look at.
    const knoll = kit.hill(root, -11.3, 9.8, 2.5, 0.9, { rim: R - 0.05, seed: 5 }), fy = knoll(-11.3, 9.8) - 0.06; kit.disk(root, '#7fae5f', 1.05, 0.5, -11.3, fy - 0.42, 9.8, 0.98, 5); kit.disk(root, '#a59f94', 1.1, 0.42, -11.3, fy - 0.42, 9.8, 1.03, 5); kit.disk(root, '#93bf69', 0.92, 0.02, -11.3, fy, 9.8, 0.92, 5)
    kit.box(root, '#f4f0e6', 0.7, 0.75, 0.6, -11.3, fy, 9.8); for (const x of [-0.2, 0.2]) kit.box(root, kit.window, 0.09, 0.12, 0.62, -11.3 + x, fy + 0.4, 9.8); kit.cone(root, slate, 0.55, 0.28, -11.3, fy + 0.75, 9.8, 4).rotation.y = Math.PI / 4; { const f = kit.group(root, -10.75, fy, 10.2); f.scale.setScalar(0.9); kit.flag(f, 0, 0, 0, { h: 1.2 }) }
    const [nx, nz] = at(63.4269, 10.397), dom = kit.group(root, nx, 0, nz); dom.rotation.y = 0.1; dom.scale.setScalar(1.65); kit.cut(dom, '#a9b3ab', [[-0.24, 0], [0.24, 0], [0.24, 0.45], [0, 0.72], [-0.24, 0.45]], 1.7).rotation.y = HALF; kit.cut(dom, '#a9b3ab', [[-0.2, 0], [0.2, 0], [0.2, 0.45], [0, 0.72], [-0.2, 0.45]], 1.1); kit.box(dom, '#a9b3ab', 0.36, 0.85, 0.36); kit.cone(dom, copper, 0.26, 0.75, 0, 0.85, 0, 8)
    for (const z of [-0.2, 0.2]) { kit.box(dom, '#a9b3ab', 0.22, 0.85, 0.22, 0.8, 0, z); kit.cone(dom, copper, 0.15, 0.2, 0.8, 0.85, z, 4).rotation.y = Math.PI / 4 }
    for (const x of [-0.55, -0.25, 0.3, 0.55]) for (const s of [-1, 1]) kit.box(dom, kit.window, 0.07, 0.22, 0.03, x, 0.14, s * 0.24)
    // The old town bridge with its red gates.
    { const g = kit.group(root, -4.15, 0, 14.9); g.rotation.y = 0.45; kit.box(g, '#a8874f', 2.3, 0.08, 0.46, 0, 0.14, 0); for (const x of [-0.75, 0, 0.75]) kit.box(g, '#8f8a80', 0.12, 0.14, 0.4, x, 0, 0); for (const z of [-0.22, 0.22]) kit.box(g, '#f3efe4', 2.3, 0.1, 0.03, 0, 0.22, z); for (const x of [-0.5, 0.5]) { for (const z of [-0.2, 0.2]) kit.box(g, '#b8382f', 0.09, 0.62, 0.09, x, 0.2, z); kit.cut(g, '#b8382f', [[-0.29, 0], [0.29, 0], [0, 0.2]], 0.12, x, 0.8, 0).rotation.y = HALF } }
    for (const [i, [x, z, a]] of ([[3, 14, 0.1], [4.4, 13.7, 0], [5.6, 13.6, 0.1], [5.7, 15.4, 0.2], [3.1, 15.5, 0.1], [-2, 15.9, 0]] as [number, number, number][]).entries()) kit.house(root, tints[(i + 2) % 6], x, z, { turn: a, w: 0.75, d: 0.8, h: 0.6 })
    kit.lamp(root, 3, 10.5); kit.lamp(root, 7.4, 8.4); kit.lamp(root, -7.7, -1.2); kit.lamp(root, -7.7, -5.6); kit.lamp(root, 8.2, 3); kit.lamp(root, 8.2, -4)
    const bench = kit.person(root, CX + 1.6, H + 0.05, W + 5, { coat: '#d94f7d', hair: '#2b2024', size: 1.15, turn: -0.4 }); bench.legL.rotation.x = bench.legR.rotation.x = -1.4; bench.g.position.y = H - 0.08; bench.armL.rotation.x = bench.armR.rotation.x = -1; kit.box(bench.g, '#fffaf0', 0.2, 0.02, 0.13, 0, 0.24, 0.17)
    // Late-night reading in the castle, and one bird that wants to be a student.
    const gull = kit.gull(root, 0, 6, 0, 1.3)
    every((t) => { const a = t * 0.35; gull.position.set(CX + Math.cos(a) * 4.6, H + 4.6 + 0.3 * Math.sin(t), W + 0.8 + Math.sin(a) * 3); gull.rotation.y = -a - HALF; gull.flap(t * 7) })
  },
})
