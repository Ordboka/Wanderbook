import * as T from 'three'
import { defineScene } from '@/core/types'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { map } from '@/engine/geo'
import { clock, type P2 } from '@/engine/kit'
import * as vehicles from '@/locations/norway/vehicles'
import place from './location'
import { reindeer } from '../../shared'
import { hall } from './hall'

export default defineScene(place, {
  view: { yaw: 4, pitch: 38, distance: 45, target: [-0.3, 0.9, -0.1], portrait: { yaw: 4, pitch: 50, distance: 43, target: [-1.4, 3, -1.4] } },
  outside: { snow: true },
  sky: { day: ['#7f9fd6', '#f7dccf'], night: ['#060a24', '#1b3a63'] },
  build({ kit, root, sound, sparks, secret, act, every, night }) {
    const R = 18, snow = '#dbe6f3', wool = ['#d8573c', '#2f7fb8', '#e9b23b', '#4f9a68', '#8a5a9e', '#e6e0d4']
    const at = (g: T.Object3D, x = 0, y = 0, z = 0) => g.localToWorld(new T.Vector3(x, y, z))
    const size = (g: T.Object3D, k: number) => { g.visible = k > 0.02; g.scale.setScalar(Math.max(0.01, k)) }
    kit.island(root, { r: R, top: snow, soil: '#a9b9cf', rock: '#6f7687' })

    // The village lies on both sides of the river. North bank: the parliament in the west, the church from 1974 in the
    // middle, the museum in the north-east. South bank: the old church. Coordinates from Wikipedia.
    const spot = map({ center: [69.4695, 25.506], perKm: 17, near: 0.6, far: 0.7 })
    const ting = spot(69.47083, 25.49611), museum = spot(69.47361, 25.52028), oldChurch = spot(69.46666, 25.50373), newChurch = spot(69.47, 25.50889)
    // The river is as wide as it looks from the bridge, so the houses on its banks step back a little.
    ting[1] -= 1.95; oldChurch[1] += 0.9; newChurch[1] -= 1.6

    // ---------- the plateau: low, round hills, and a river ----------
    const white = ['#d3e0ef', '#dde8f4', '#eaf1f9', '#f8fbfe']
    const hills = [[-2, -13.2, 4.7, 1.9, 5], [-9.6, -13, 4.4, 1.4, 2], [-14.2, -8, 3.9, 1.2, 4], [14.4, -10.2, 3.5, 1.6, 8], [15.6, 6.6, 2.6, 0.8, 3]].map(([x, z, r, h, seed]) => kit.hill(root, x, z, r, h, { colors: white, rim: R - 0.03, seed, rough: 0.08 }))
    const up = (x: number, z: number) => Math.max(0, ...hills.map((h) => h(x, z) - 0.03))
    const course: P2[] = [[17.3, -3.8], [12.8, -2.6], [8.4, -0.9], [4.4, 0.5], [1, 1.6], [-3, 3], [-7.5, 5], [-12.2, 6.7], [-15.9, 7.8]]
    kit.path(root, '#c9dcec', course, 2.6, { y: 0.012 })
    const stream = kit.path(root, '#a9cde4', course, 2.2, { y: 0.02 })
    kit.path(root, kit.water('#2a6791', '#8fc6dd'), course.slice(2, 6), 1.25, { y: 0.03 }); for (const [x, z] of [course[2], course[5]]) kit.disk(root, kit.water('#2a6791', '#8fc6dd'), 0.625, 0.03, x, 0, z) // where the current keeps it open; the rest is ice
    const wet = (x: number, z: number, r = 1.65) => { for (let i = 0; i <= 60; i++) { const v = stream.curve.getPointAt(i / 60); if (Math.hypot(v.x - x, v.z - z) < r) return true } return false }
    // Drifts, so that the plain is not flat.
    for (let i = 0; i < 44; i++) { const a = dice(i, 1) * TAU, d = 3 + 13.5 * Math.sqrt(dice(i, 2)), x = Math.cos(a) * d, z = Math.sin(a) * d; if (!wet(x, z, 1.9)) kit.ball(root, '#e4edf7', 0.7 + 0.5 * dice(i, 3), x, up(x, z) - 0.05, z, 0.12, 0.35 + 0.2 * dice(i, 4)) }

    // The roads: along the north bank to Finland, over the bridge, and along the south bank.
    const roads: P2[][] = [
      [[-17.5, -0.4], [-13.6, -0.8], [-9.5, -0.3], [-5.5, -0.7], [-2, -0.6], [0.45, -0.3], [4.6, -1.9], [8.6, -4.6], [12.4, -6], [17.2, -6.6]],
      [[0.45, -0.3], [1.5, 3.1], [2.7, 4.6], [3, 7], [1.6, 9.7], [-3, 10.4], [-8.6, 8.9], [-15, 10.2]],
      [[2.2, 3.9], [6.5, 3], [11, 1.1], [17.9, -0.2]],
      [[2.6, -1.2], [3.6, -4.4], [2.5, -6.6], [3.6, -9.2], [4.6, -12.4], [5, -17.2]], // north over the plateau, to Lakselv
      [[2.9, 7.9], [6.2, 9.3], [9.8, 8.1], [12.3, 6.2], [13.4, 3.4], [13.5, 0.6]],
    ]
    roads.forEach((p, i) => { kit.path(root, '#e9f0f7', p, i > 3 ? 0.66 : 0.86, { y: 0.017 + i * 0.001 }); kit.path(root, '#b4c3d4', p, i > 3 ? 0.42 : 0.6, { y: 0.024 + i * 0.002 }) }) // ploughed, with a bank of snow on each side
    const bridge = kit.group(root, 1, 0, 1.6)
    bridge.rotation.y = -1.255
    kit.box(bridge, '#6f7b8d', 3.3, 0.1, 0.78, 0, 0.2, 0); kit.box(bridge, '#8f9bab', 3.3, 0.02, 0.6, 0, 0.3, 0)
    for (const x of [-0.75, 0.75]) kit.box(bridge, '#8b94a3', 0.16, 0.22, 0.6, x, 0, 0)
    for (const s of [-1, 1]) { kit.box(bridge, '#5f6b7d', 3.3, 0.03, 0.03, 0, 0.55, s * 0.36); for (let i = 0; i < 9; i++) kit.box(bridge, '#5f6b7d', 0.03, 0.26, 0.03, (i - 4) * 0.4, 0.3, s * 0.36); const ramp = kit.box(bridge, '#d9e3ee', 0.8, 0.04, 0.6, s * 1.95, 0.13, 0); ramp.rotation.z = -s * 0.36 }

    // Houses, most of them built in the years after 1945.
    const lived: [number, number, string, number][] = [[-1.6, -7, '#c8553d', 0.3], [3.1, -12.3, '#e2a63c', 0.2], [1.7, -10.4, '#6f9ab5', -0.2], [11, -4.1, '#dfe3d2', 0.2], [13.6, -4.7, '#7fa37a', 0.1], [4.9, 5.6, '#e2a63c', -0.3], [6.9, 4.7, '#dfe3d2', -0.25], [9, 3.6, '#c8553d', -0.3], [5.4, 7.7, '#6f9ab5', -0.2], [7.8, 6.6, '#7fa37a', -0.35], [11.6, 2.9, '#6f9ab5', -0.2], [-1.2, -5, '#c8553d', 0.2],
      [5.7, -8.6, '#dfe3d2', 0.4], [13.3, -7.5, '#c8553d', 0.15], [15.7, -5.1, '#e2a63c', 0.05], [-12.7, -3.4, '#6f9ab5', 0.15],
      [9.7, 5.7, '#dfe3d2', -0.5], [11.4, 4.6, '#e2a63c', -0.9], [6.6, 10.9, '#c8553d', 0.2], [8.6, 10, '#6f9ab5', -0.4], [10.8, 8.9, '#7fa37a', -0.6], [15.1, 2.2, '#c8553d', -1.3], [-7.3, 7.2, '#e2a63c', 0.3], [-10.3, 8, '#dfe3d2', 0.2]]
    const village = kit.live(root)
    lived.forEach(([x, z, c, turn], i) => {
      kit.house(village, c, x, z, { w: 0.85, d: 1.05, h: 0.6, roof: '#f4f8fc', pitch: 0.7, turn })
      // A shed, and firewood along the wall. Every second yard will do.
      if (i % 2) return
      const g = kit.group(village, x, 0, z); g.rotation.y = turn
      kit.house(g, '#8d4a3a', 0.78, -0.35, { w: 0.42, d: 0.5, h: 0.32, roof: '#f4f8fc', pitch: 0.5, chimney: false })
      kit.box(g, '#b98d5e', 0.1, 0.2, 0.6, -0.48, 0, 0.05); kit.box(g, '#f7fafd', 0.14, 0.05, 0.64, -0.48, 0.2, 0.05)
    })
    for (const [x, z] of [[-3.9, -1.35], [1.3, -1.35], [6.6, -2.4], [10.2, -6.1], [14.7, -5.9], [3.6, 3], [8.8, 2.8], [3.7, 6.2], [0.6, 9.2], [-5.4, 9.1], [8.1, 8.4], [12.7, 7], [-8.4, -1.1], [2.9, -8.9]]) kit.lamp(root, x, z)
    // The name in the two languages of the town, at the way in from the north.
    { const g = kit.group(root, 5.9, 0, -15.1); for (const s of [-0.7, 0.7]) kit.rod(g, '#7b8492', [s, 0, 0], [s, 1.02, 0], 0.025); kit.box(g, '#ffffff', 1.86, 0.62, 0.03, 0, 0.4, 0); kit.sign(g, 'Kárášjohka', 0.29, 0, 0.86, 0.02, { bg: '#ffffff', ink: '#16181d', font: '700 88px Arial, sans-serif' }); kit.sign(g, 'Karasjok', 0.27, 0, 0.57, 0.02, { bg: '#ffffff', ink: '#16181d', font: '700 88px Arial, sans-serif' }) }
    // The church from 1974: square, of wood.
    { const g = kit.group(root, newChurch[0], 0, newChurch[1]); kit.box(g, '#8a6f57', 1.35, 0.6, 1.35); kit.box(g, kit.window, 0.9, 0.26, 1.38, 0, 0.2, 0); kit.box(g, '#6d3f33', 0.24, 0.42, 1.42, 0, 0, 0); kit.cone(g, '#f4f8fc', 1.1, 0.95, 0, 0.58, 0, 4).rotation.y = Math.PI / 4; kit.rod(g, '#3a3f4c', [0, 1.45, 0], [0, 1.95, 0], 0.02); kit.rod(g, '#3a3f4c', [-0.11, 1.8, 0], [0.11, 1.8, 0], 0.02) }
    // The hotel by the road north, where the coaches to the North Cape stop, and the tent-shaped theatre next to it.
    {
      const g = kit.group(root, 0.5, 0, -8.3); g.rotation.y = 0.12
      kit.box(g, '#a8694a', 2.3, 0.62, 0.75, -0.1, 0, 0); kit.box(g, '#f4f8fc', 2.42, 0.1, 0.87, -0.1, 0.62, 0); for (const y of [0.1, 0.37]) kit.box(g, kit.window, 2.05, 0.13, 0.77, -0.1, y, 0); for (let i = 0; i < 9; i++) kit.box(g, '#a8694a', 0.07, 0.6, 0.79, -1.1 + i * 0.25, 0, 0)
      kit.box(g, '#6d3f33', 0.4, 0.34, 0.2, 0.3, 0, 0.45); kit.box(g, '#f4f8fc', 0.5, 0.05, 0.34, 0.3, 0.34, 0.48)
      kit.cone(g, '#aebccb', 0.55, 1.05, 1.62, 0, 0.35, 9); kit.cone(g, '#f4f8fc', 0.2, 0.38, 1.62, 0.7, 0.35, 9); kit.cut(g, kit.window, [[-0.13, 0], [0.13, 0], [0, 0.42]], 0.02, 1.62, 0.02, 0.86).rotation.x = -0.42
      const coach = kit.group(root, 0.2, 0, -7.05); coach.rotation.y = 0.12; vehicles.bus(kit, coach, 'snelandia', { len: 0.98, h: 0.3, w: 0.28, y: 0.07, to: '140 Hammerfest' }); kit.box(coach, '#f4f8fc', 0.92, 0.03, 0.26, 0, 0.39, 0)
      kit.path(root, '#b4c3d4', [[-0.6, -7], [1.2, -7.05], [2.6, -6.9]], 0.42, { y: 0.0235 })
    }
    // RiddoDuottarMuseat, the Sámi museum: a low house, and old buildings in the open air.
    {
      const g = kit.group(root, museum[0], 0, museum[1]), turf = '#7d7a58'
      kit.box(g, '#c4b7a4', 2.3, 0.55, 1); kit.box(g, '#f4f8fc', 2.42, 0.12, 1.12, 0, 0.55, 0); kit.box(g, kit.window, 1.6, 0.28, 0.05, 0.2, 0.16, 0.5); kit.box(g, '#6d3f33', 0.24, 0.42, 0.05, -0.85, 0, 0.5)
      for (const [x, z, k] of [[2.1, 0.5, 1], [2.7, -0.7, 0.8]]) { kit.ball(g, turf, 0.52 * k, x, 0, z, 0.5 * k); kit.ball(g, '#f4f8fc', 0.4 * k, x, 0.22 * k, z - 0.04, 0.33 * k); kit.box(g, '#6b4a35', 0.2 * k, 0.32 * k, 0.1, x, 0, z + 0.47 * k) }
      // A storehouse on legs, out of reach of mice and wolverines.
      for (const u of [-0.2, 0.2]) for (const v of [-0.2, 0.2]) kit.rod(g, '#7a5a42', [-1.9 + u, 0, 0.3 + v], [-1.9 + u, 0.42, 0.3 + v], 0.035)
      kit.house(g, '#8d6a4c', -1.9, 0.3, { y: 0.4, w: 0.6, d: 0.65, h: 0.34, roof: '#f4f8fc', chimney: false, trim: '#6b4a35' })
    }

    // ---------- the drum that came home ----------
    const yardM = kit.live(root, museum[0] - 0.1, 0, museum[1] + 1.35)
    kit.box(yardM, '#e4ecf4', 2.3, 0.03, 0.7, 0, 0, 0)
    const drum = kit.live(yardM), skin = '#ecdcb9', ink = '#a8402a'
    kit.cut(drum, '#7a4f32', Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * TAU; return [Math.cos(a) * 0.36, 0.46 + Math.sin(a) * 0.46] }), 0.14); kit.cut(drum, skin, Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * TAU; return [Math.cos(a) * 0.315, 0.46 + Math.sin(a) * 0.415] }), 0.155)
    // Five rows of small signs, only hinted at: what they meant is for the owner to tell, and he did.
    for (let row = 0; row < 5; row++) { const y = 0.16 + row * 0.15, n = [2, 4, 5, 4, 2][row]; if (row < 4) kit.box(drum, ink, 0.62 * Math.sin(((row + 1) / 5) * Math.PI) ** 0.6 * 0.9, 0.01, 0.01, 0, y + 0.075, 0.08); for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 0.105; kit.box(drum, ink, 0.014, 0.075, 0.01, x, y - 0.03, 0.08); kit.box(drum, ink, 0.05, 0.013, 0.01, x, y + 0.012 * (i % 3), 0.08) } }
    const calm = kit.live(yardM, 0, 0.75, -0.15); kit.halo(calm, '#ffcf7a', 2.6, 0, 0, 0, { always: true, strength: 0.6 })
    const stand = kit.group(yardM); kit.box(stand, '#6b4a35', 0.8, 0.22, 0.26, 0, 0.02, 0)
    const chest = kit.live(yardM); kit.box(chest, '#8d6a4c', 0.86, 0.5, 0.34, 0, 0, 0); kit.box(chest, '#4b3a30', 0.9, 0.05, 0.38, 0, 0.24, 0); kit.box(chest, '#c9a25a', 0.12, 0.13, 0.03, 0, 0.26, 0.18)
    const taker = kit.person(yardM, 0, 0, 0, { coat: '#23242c', trousers: '#23242c', hair: '#c9c4bb', size: 1.35 }); kit.disk(taker.head, '#1b1c22', 0.15, 0.02, 0, 0.13, 0); kit.disk(taker.head, '#1b1c22', 0.08, 0.1, 0, 0.14, 0)
    const keepers = ['#1f4fa8', '#23356e', '#c8372d', '#1f4fa8'].map((coat, i) => { const p = kit.person(yardM, 0, 0, 0, { coat, hair: ['#dfe1e6', '#2f2320', '#5a3a28', '#c08a4a'][i], size: i === 2 ? 1 : 1.35 }); return Object.assign(p, { full: i === 2 ? 1 : 1.35 }) })
    /** What somebody says, over their head. Faces the opening camera. */
    const says = (p: T.Object3D, text: string, x: number, y: number, z: number, h = 0.42, ink = '#1f3f94', bg = '#fffdf4') => {
      const g = kit.live(p, x, y, z), w = h * (0.7 + text.length * 0.5)
      kit.box(g, ink, w + 0.07, h + 0.07, 0.04, 0, -0.035, -0.03)
      kit.sign(g, text, h, 0, h / 2, 0, { bg, ink, font: '700 84px system-ui, sans-serif' })
      kit.cone(g, ink, 0.09, 0.17, 0, -0.17, -0.03, 4).rotation.z = 0
      g.children[g.children.length - 1].scale.y = -1; g.children[g.children.length - 1].position.y = -0.02
      return g
    }
    const years = [['1691', 0.3, 2.6], ['1979: on loan', 4.4, 6], ['2022: home', 6.3, 10]].map(([text, a, b]) => ({ g: says(yardM, text as string, 0, 0, 0, 0.4, '#7a4f32'), a: a as number, b: b as number }))
    act('museum', yardM, {
      seconds: 11,
      cues: [[0.4, () => sound.tune('45:2 43:3', { bpm: 110, voice: 'organ', vol: 0.1 })], [1.9, () => sound.note(38, { voice: 'wood', dur: 0.4, vol: 0.22 })], [2.3, () => sound.hiss({ from: 500, to: 200, dur: 1.4, vol: 0.09 })], [4.3, () => sound.hiss({ from: 200, to: 500, dur: 0.8, vol: 0.08 })], [5.3, () => sound.note(50, { voice: 'wood', dur: 0.3, vol: 0.18 })], [6.4, () => { sound.tune('57:1 60:1 64:1 67:1 69:3', { bpm: 150, voice: 'organ', vol: 0.1 }); sparks.burst(at(yardM, 0, 1.2, 0.1), { n: 24, colors: ['#ffcf7a', '#d42a24', '#1f5fa8'], up: 1.1, gravity: 0.8, life: 1.6 }) }]],
      play(t) {
        // Locked in a chest, away over the sea, back on loan in the same chest, and then out of it for good.
        const shut = hold(t, 1.4, 1.9, 5.2, 5.8), gone = ramp(t, 2.2, 3.6) - ramp(t, 4.1, 5.1), free = hold(t, 6.2, 7, 10.1, 10.8)
        drum.position.set(3.2 * gone, 0.24 - 0.16 * shut + 0.28 * free, 0); drum.scale.setScalar(Math.max(0.01, (1 - 0.6 * shut) * (1 + 0.25 * free) * (1 - hold(t, 3.4, 3.6, 4.1, 4.3)))); drum.visible = shut < 0.98
        chest.visible = shut > 0.02 && gone < 0.99; chest.scale.setScalar(Math.max(0.01, shut * (1 - ramp(t, 3.4, 3.6) + ramp(t, 4.1, 4.4)))); chest.position.set(3.2 * gone, 0.02 + (gone > 0 && gone < 1 ? 0.04 * Math.abs(Math.sin(t * 9)) : 0), 0.05)
        const come = ramp(t, 0.1, 1.2)
        size(taker.g, 1.35 * part(t, 0.02, 0.3) * (1 - ramp(t, 3.3, 3.6))); taker.g.position.set(t < 2.1 ? lerp(2.4, 0.75, come) : 0.75 + 3.2 * ramp(t, 2.2, 3.6), 0.03, 0.12); taker.g.rotation.y = t < 1.3 ? -1.57 : t < 2.1 ? -1.1 : 1.57
        taker.walk(t * 9, (come > 0 && come < 1) || (t > 2.2 && t < 3.6) ? 0.55 : 0); taker.armR.rotation.x = taker.armL.rotation.x = -1.2 * hold(t, 1.2, 1.5, 3.3, 3.6)
        keepers.forEach((p, i) => {
          const k = ramp(t, 5.4 + i * 0.15, 6.6 + i * 0.15), x = [-0.62, -1, 0.6, 0.98][i]
          size(p.g, p.full * part(t, 5.3 + i * 0.15, 5.6 + i * 0.15) * (1 - ramp(t, 10.3, 10.8)))
          p.g.position.set(x * lerp(2.1, 1, k), 0.03, lerp(0.35, 0.12, k)); p.g.rotation.y = lerp(x < 0 ? 1.4 : -1.4, x < 0 ? 0.55 : -0.55, ramp(t, 6.6, 7)); p.walk(t * 8 + i, k > 0 && k < 1 ? 0.5 : 0)
          p.head.rotation.x = -0.2 * hold(t, 6.8, 7.2, 9.8, 10.2)
        })
        for (const { g, a, b } of years) { g.position.set(t > 4 && t < 6.2 ? 0.2 : 0, 1.62, 0.1); size(g, pop(part(t, a, a + 0.35)) * (1 - ramp(t, b, b + 0.3))) }
        size(calm, free)
      },
      focus: 0.26, look: [0, 0.95, 0],
    })

    // Mountain birches: low, crooked and white with frost.
    const tuft = new T.IcosahedronGeometry(1, 1)
    const birch = (p: T.Object3D, x: number, z: number, h: number, y: number) => {
      const g = kit.group(p, x, y, z), lean = 0.12 * (dice(x, z) - 0.5)
      g.scale.setScalar(h); g.rotation.y = dice(z, x) * TAU
      kit.rod(g, '#d9d3cd', [0, 0, 0], [lean, 0.55, 0], 0.03)
      for (let i = 0; i < 3; i++) { const a = i * 2.1; kit.rod(g, '#6d5a64', [lean * 0.7, 0.3 + i * 0.07, 0], [lean + Math.cos(a) * 0.24, 0.62 + i * 0.09, Math.sin(a) * 0.24], 0.014) }
      kit.rod(g, '#d9d3cd', [0.02, 0, 0], [0.2, 0.44, 0.06], 0.024)
      for (const [bx, by, bz, br, c] of [[lean, 0.74, 0, 0.16, '#d5d6e6'], [0.24, 0.55, 0.08, 0.13, '#eef1f8'], [-0.19, 0.62, 0.05, 0.12, '#e3e4ef'], [0.06, 0.65, -0.18, 0.12, '#c9c9dc'], [0.12, 0.78, 0.1, 0.09, '#f4f6fb']] as const) kit.mesh(g, tuft, c, bx, by, bz).scale.set(br, br * 0.72, br)
    }
    // The pine is the big tree in this valley: a red trunk, and a crown that holds its snow.
    const pine = (p: T.Object3D, x: number, z: number, h: number, y: number) => {
      const g = kit.group(p, x, y, z); g.scale.setScalar(h); g.rotation.y = dice(z, x) * TAU
      kit.rod(g, '#a5694a', [0, 0, 0], [0.05, 0.95, 0], 0.045)
      for (const [bx, by, bz, br] of [[0.17, 0.72, 0.05, 0.2], [-0.14, 0.86, -0.06, 0.22], [0.06, 1.08, 0.02, 0.22]]) { kit.mesh(g, tuft, '#40705a', bx, by, bz).scale.set(br, br * 0.62, br); kit.mesh(g, tuft, '#f4f8fc', bx, by + br * 0.24, bz).scale.set(br * 0.82, br * 0.46, br * 0.82) }
    }
    const clear: [number, number, number][] = [[-0.9, 13, 2.3], [-0.6, 15, 2.2], [12.4, 13.4, 1.6], [5.4, 14.4, 1.6], [5.5, -15.1, 1.5], [ting[0], ting[1], 4.3], [-0.9, -3.4, 1.7], [1.2, -2.6, 1.5], [-4.9, 1, 2.4], [-11.6, 1, 2.6], [0.4, -8, 2.6], [5.4, -5.6, 2.6], [7.6, -12.2, 2.9], [3.4, -15.2, 1.3], [oldChurch[0], oldChurch[1], 3.6], [5, 12.2, 2.6], [-15.2, 3.5, 2.3], [-6.9, 12.2, 2.6], [-5.4, 13.8, 1.7], [-15.6, -3, 1.7], [12, 11, 2.2], [-0.9, -11.2, 1.6], [8.5, -3, 1.6], [museum[0], museum[1], 2.4], [newChurch[0], newChurch[1], 1.4], [-10.4, 11, 1], ...lived.map(([x, z]): [number, number, number] => [x, z, 1.1])]
    const trail: P2[] = [[14.4, 10.3], [11, 13.7], [5, 15.8], [-1.6, 15.7], [-6.6, 15.4], [-9.7, 14.7]]
    const lanes = roads.flatMap((p) => new T.CatmullRomCurve3(p.map(([x, z]) => new T.Vector3(x, 0, z))).getSpacedPoints(30))
    const spots = [...clear, ...lanes.map((v): [number, number, number] => [v.x, v.z, 0.65]), ...new T.CatmullRomCurve3(trail.map(([x, z]) => new T.Vector3(x, 0, z))).getSpacedPoints(50).map((v): [number, number, number] => [v.x, v.z, 0.85])]
    const taken = (x: number, z: number) => Math.hypot(x, z) > R - 0.45 || wet(x, z) || spots.some(([a, b, r]) => Math.hypot(a - x, b - z) < r)
    for (const [x, z, r, n, seed] of [[-4, -12.6, 4.6, 26, 3], [-13.2, -8.4, 4, 18, 5], [13.8, -9.6, 3.4, 16, 7], [0, 0, 17.2, 88, 11], [-12.4, 12, 2.6, 9, 13], [9.4, 13.4, 2.6, 8, 17], [14.6, 6.4, 2.6, 8, 19]]) kit.forest(root, x, z, r, n, { kind: birch, size: 1.05, height: up, skip: taken, seed })
    for (const [x, z, r, n, seed] of [[-11.8, 11.4, 4.4, 26, 31], [12.6, 11, 4.6, 24, 33], [0, 0, 17.3, 46, 35], [14.6, -8.6, 3.4, 14, 37], [-13.4, -6.6, 3.6, 16, 39], [1.6, 12.4, 4.6, 12, 41]]) kit.forest(root, x, z, r, n, { kind: pine, size: 1.25, height: up, skip: taken, seed })
    for (const [x, z, r, n, seed] of [[-7.8, -9.6, 3, 16, 21], [13.6, -11, 2.2, 7, 23], [-12, -4.6, 2.2, 7, 25]]) kit.forest(root, x, z, r, n, { kind: (p, a, b, s, y) => kit.spruce(p, a, b, s, y, { snow: true, color: '#3b6a5c' }), size: 1.35, height: up, skip: taken, seed })

    /** A Sámi tent, with light inside and the poles sticking out. */
    const lavvu = (p: T.Object3D, x: number, z: number, h: number, cloth: string, turn = 0) => {
      const g = kit.group(p, x, 0, z)
      g.scale.setScalar(h); g.rotation.y = turn
      kit.mesh(g, new T.CylinderGeometry(0.07, 0.56, 1, 9).translate(0, 0.5, 0), cloth)
      kit.disk(g, '#f7fafd', 0.64, 0.05, 0, 0, 0, 0.56)
      for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + 0.2; kit.rod(g, '#7a5a42', [Math.cos(a) * 0.06, 0.96, Math.sin(a) * 0.06], [Math.cos(a) * -0.09, 1.2, Math.sin(a) * -0.09], 0.012) }
      kit.cut(g, kit.glow('#ffb347', '#5b4636', 1.4), [[-0.15, 0], [0.15, 0], [0, 0.62]], 0.02, 0, 0.04, 0.51).rotation.x = -0.45
      kit.halo(g, '#ffb35c', 2, 0, 0.45, 0.6, { strength: 0.45 })
      return g
    }
    /** Smoke that never stops. */
    const smoke = (p: T.Object3D, x: number, y: number, z: number, k = 1) => {
      const puffs = [0, 1, 2, 3, 4].map(() => { const g = kit.live(p, x, y, z); kit.ball(g, '#f4f1f4', 0.085 * k); return g })
      every((t) => puffs.forEach((g, i) => { const s = (t * 0.2 + i / 5) % 1; g.position.set(x + 0.3 * k * s * s + 0.05 * Math.sin(t + i * 2), y + 1.15 * k * s, z); g.scale.setScalar(Math.max(0.01, Math.sin(s * Math.PI) * (0.6 + s))) }))
    }
    const fire = (p: T.Object3D, x: number, z: number) => {
      const g = kit.group(p, x, 0, z), flame = kit.live(g)
      for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; kit.ball(g, '#7f8592', 0.075, Math.cos(a) * 0.24, 0.03, Math.sin(a) * 0.24, 0.055) }
      for (const a of [0.4, 1.5, 2.6]) kit.rod(g, '#6b4a35', [Math.cos(a) * 0.17, 0.05, Math.sin(a) * 0.17], [-Math.cos(a) * 0.17, 0.1, -Math.sin(a) * 0.17], 0.035)
      kit.cone(flame, kit.lit('#ff8a2b'), 0.13, 0.34, 0, 0.06, 0, 7); kit.cone(flame, kit.lit('#ffd257'), 0.075, 0.22, 0.02, 0.06, 0.06, 7)
      kit.halo(g, '#ff9a45', 2.6, 0, 0.35, 0, { strength: 0.6 })
      every((t) => flame.scale.set(1 + 0.12 * Math.sin(t * 9), 1 + 0.22 * Math.sin(t * 13 + x), 1))
    }
    const star: [number, number][] = Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * TAU + Math.PI / 4, q = i % 2 ? 0.07 : 0.135; return [Math.cos(a) * q, Math.sin(a) * q] })
    /** The gákti, the Sámi dress, for the days when people wear it: bands of red and yellow on blue. `hat` adds the
     *  čiehgahpir, the men's hat with four corners. */
    const gakti = (p: ReturnType<typeof kit.person>, hat = false) => { if (hat) { const crown = kit.cut(p.head, '#1b3f8f', star, 0.05, 0, 0.205, -0.015); crown.rotation.x = Math.PI / 2; const band = kit.ring(p.head, '#d42a24', 0.083, 0.018, 0, 0.14, -0.015); band.rotation.x = Math.PI / 2 } for (const [r, y, c] of [[0.105, 0.17, '#d42a24'], [0.103, 0.2, '#f6c21c'], [0.074, 0.34, '#d42a24']] as const) kit.ring(p.g, c, r, 0.012, 0, y, 0).rotation.x = Math.PI / 2; return p }

    keepers.forEach((p, i) => gakti(p, i === 1))

    // Tracks across the snow: skis, and the snowmobile trail along the southern edge.
    for (const [pts, w] of [[trail, 0.16], [[[-14.6, 1.6], [-13.4, 0.2], [-10, -1.4]], 0.05]] as [P2[], number][]) for (const o of [-0.09, 0.09]) kit.path(root, '#b9cbe0', pts.map(([x, z]): P2 => [x + o, z + o]), w * 0.6, { y: 0.02 })

    // ---------- the parliament ----------
    // After its footprint in OpenStreetMap: the bend of the arc in the west, one end in the north-east and one in the
    // south, and the hall between the arms, near the southern one. The yard opens to the east.
    const house = kit.live(root, ting[0] - 0.1, 0, ting[1]); house.scale.setScalar(1.18)
    for (let i = 0; i < 16; i++) {
      const a = 1.02 + (i / 15) * 3.38, g = kit.group(house, Math.cos(a) * 2.95, 0, -Math.sin(a) * 2.95)
      g.rotation.y = a - Math.PI / 2 // its back to the outside
      kit.box(g, i % 2 ? '#a58b6f' : '#ad9478', 0.74, 0.92, 0.8); kit.box(g, '#6f6257', 0.77, 0.05, 0.9, 0, 0.92, 0); kit.box(g, '#f7fafd', 0.76, 0.09, 0.84, 0, 0.97, 0)
      kit.box(g, kit.window, 0.52, 0.5, 0.05, 0, 0.2, 0.4)
      kit.box(g, '#7d6852', 0.03, 0.54, 0.07, 0, 0.18, 0.4)
      for (const s of [-1, 1]) kit.box(g, (i + s) % 3 ? kit.window : kit.windowOff, 0.2, 0.2, 0.05, s * 0.17, 0.56, -0.4)
      kit.box(g, '#8d755c', 0.7, 0.05, 0.07, 0, 0.47, -0.4); kit.box(g, i % 4 ? kit.windowOff : kit.window, 0.56, 0.2, 0.05, 0, 0.16, -0.4)
    }
    // The wing with the library fills the northern half of the arc. Its long front of glass and red wood looks at the hall.
    const wing = kit.group(house, -0.38, 0, -1.23), books = ['#c8372d', '#1f5fa8', '#e9b23b', '#3f8a5a', '#f3ead6']
    kit.area(house, '#8d755c', [[-2.3, -0.42], [1.5, -2.14], [1.3, -2.6], [0.4, -2.8], [-0.7, -2.75], [-1.7, -2.2], [-2.4, -1.3]], { h: 1.12, soft: false }); kit.area(house, '#f7fafd', [[-2.42, -0.3], [1.6, -2.1], [1.4, -2.75], [0.4, -2.95], [-0.75, -2.9], [-1.85, -2.3], [-2.55, -1.35]], { y: 1.12, h: 0.1, soft: false })
    wing.rotation.y = 0.424
    kit.box(wing, '#a9503a', 4.1, 0.5, 0.06, 0, 0.62, 0.05); for (const y of [0.7, 0.8, 0.9, 1]) kit.box(wing, '#8a3f30', 4.1, 0.02, 0.02, 0, y, 0.085)
    kit.box(wing, kit.window, 4.05, 0.56, 0.05, 0, 0.05, 0.03); for (let i = 0; i < 13; i++) kit.box(wing, '#e0cfae', 0.035, 0.6, 0.05, -2 + i * 0.333, 0.02, 0.06)
    kit.box(wing, '#6f6257', 4.2, 0.05, 0.3, 0, 1.12, 0.12); kit.box(wing, '#c9a878', 0.1, 1.55, 0.62, 2.12, 0, -0.1) // the wall that ends it, like the fin of a boat
    // The library: shelves behind the glass.
    kit.box(wing, '#6b4a35', 1.62, 0.92, 0.05, 1.12, 0.06, 0.09); for (let r = 0; r < 3; r++) { kit.box(wing, '#8d6a4c', 1.56, 0.03, 0.09, 1.12, 0.08 + r * 0.3, 0.13); for (let i = 0; i < 15; i++) kit.box(wing, books[Math.floor(dice(i, r) * 5)], 0.08, 0.17 + 0.06 * dice(r, i), 0.05, 0.41 + i * 0.101, 0.11 + r * 0.3, 0.13) }
    // The hall. The gap between its halves runs from the bridge to the stairs in the yard.
    const TENT: P2 = [0.12, 1.28], TURN = -0.3
    hall(kit, house, TENT[0], 0, TENT[1], TURN)
    { const g = kit.group(house, TENT[0], 0, TENT[1]); g.rotation.y = TURN + Math.PI; kit.box(g, kit.glow('#ffd58a', '#9fc0d2'), 0.3, 1.3, 0.34, 0, 0.02, 0.98); kit.box(g, '#6f6257', 0.42, 0.07, 0.5, 0, 1.32, 1); for (let i = 0; i < 5; i++) kit.box(g, '#a9b0ba', 0.28, 0.04, 0.1, 0, 0.06 + i * 0.08, 1.62 - i * 0.1) }
    { const g = kit.group(house, -1.55, 0, 1.55); g.rotation.y = 0.18; kit.box(g, kit.glow('#ffd58a', '#b9d3e2'), 1.7, 0.3, 0.34, 0, 0.5, 0); kit.box(g, '#f7fafd', 1.74, 0.05, 0.4, 0, 0.8, 0); for (const x of [-0.35, 0.3]) kit.rod(g, '#6f6257', [x, 0, 0], [x, 0.5, 0], 0.03) }
    kit.halo(house, '#ffc766', 4.2, TENT[0] + 0.3, 1.2, TENT[1] + 0.9, { strength: 0.4 }); kit.halo(house, '#ffc766', 4, 0.9, 0.7, -1.2, { strength: 0.35 })
    const VIEW = 1.16 // the way the guests look at the end, out of the yard and into the camera
    const talk = [['Bures!', '#c8372d'], ['Buoris!', '#1f5fa8'], ['Buaregh!', '#2f7a4f']].map(([word, c], i) => {
      const p = kit.person(house, 0, 0, 0, { coat: c, size: 1.5, hair: ['#4a3226', '#c08a4a', '#8d8d94'][i], trousers: '#2f3444' }), b = says(house, word, 0, 0, 0, 0.38, c)
      b.rotation.y = VIEW
      return { p, b }
    })
    const sled = kit.live(talk[1].p.g) // a kick sled, the northern way to the office
    for (const s of [-1, 1]) { kit.rod(sled, '#3a3f4c', [s * 0.12, 0.02, -0.3], [s * 0.12, 0.02, 0.5], 0.012); kit.rod(sled, '#c98d4e', [s * 0.12, 0.02, 0.14], [s * 0.12, 0.34, 0.12], 0.014) }
    kit.box(sled, '#c98d4e', 0.28, 0.025, 0.2, 0, 0.16, 0.26); kit.rod(sled, '#c98d4e', [-0.14, 0.34, 0.12], [0.14, 0.34, 0.12], 0.014)
    const votes = talk.map(({ p }) => { const v = kit.live(p.armR, 0.03, -0.2, 0); kit.box(v, '#4fae5b', 0.13, 0.17, 0.02, 0, -0.13, 0); return v })
    // Up from the road in the south, past the hall and round it into the yard.
    const come = [[0, 4.7], [0.5, 4.9], [1.05, 4.6]].map(([x, z], i) => { const [a, b] = [[1.55, 0.42], [1.95, -0.42], [2.35, -1.26]][i]; return new T.CatmullRomCurve3([[x, z], [x + 0.75, 3.3], [2.1 + i * 0.35, 1.7 - i * 0.1], [a, b]].map(([u, v]) => new T.Vector3(u, 0.03, v))) })
    const passed = kit.live(house, TENT[0], 3.05, TENT[1]); kit.halo(passed, '#ffd27a', 3.4, 0, 0, 0, { always: true, strength: 0.8 })
    const focal = kit.live(house) // from the hall down to the people in the yard
    act('parliament', house, {
      seconds: 13,
      cues: [[0.3, () => sound.hiss({ from: 1500, to: 900, dur: 2.6, vol: 0.05 })], ...[[5.6, '60 64'], [6.6, '62 67'], [7.6, '64 69']].map(([s, n]): [number, () => void] => [s as number, () => sound.tune(n as string, { bpm: 260, voice: 'wood', vol: 0.16 })]), [9.7, () => sound.note(76, { voice: 'wood', dur: 0.2, vol: 0.2 })], [10, () => { sound.tune('60 64 67 72:3', { bpm: 230, voice: 'glass', vol: 0.1 }); sparks.burst(at(house, TENT[0], 3.1, TENT[1]), { n: 46, colors: ['#d42a24', '#1f5fa8', '#f6c21c', '#2f7a4f'], up: 2 }) }]],
      play(t) {
        talk.forEach(({ p, b }, i) => {
          const s = 0.2 + i * 0.2, e = 5 + i * 0.15, k = ramp(t, s, e), gone = ramp(t, 12.4, 12.9), v = come[i].getPointAt(k), d = come[i].getTangentAt(k)
          size(p.g, 1.5 * part(t, 0, 0.35) * (1 - gone))
          p.g.position.copy(v)
          p.g.rotation.y = Math.atan2(d.x, d.z)
          { let turn = VIEW - Math.atan2(d.x, d.z); turn -= TAU * Math.round(turn / TAU); p.g.rotation.y += turn * ramp(t, e - 0.4, e + 0.2) }
          const going = t > s && t < e
          i === 1 ? p.legR.rotation.set(going ? 0.8 * Math.sin(t * 7) : 0, 0, 0) : p.walk(t * 10, going ? 0.7 : 0)
          const vote = hold(t, 9.3, 9.7, 11.8, 12.3)
          p.armL.rotation.set(0, 0, 0); p.armR.rotation.set(0, 0, 2.9 * vote)
          if (i === 1 && going) p.armL.rotation.x = p.armR.rotation.x = -0.9
          votes[i].visible = vote > 0.05
          const end = come[i].points[3]
          b.position.set(end.x, 1.3 + (i === 1 ? 0.46 : 0) + 0.03 * Math.sin(t * 4 + i), end.z)
          size(b, pop(part(t, 5.6 + i, 5.95 + i)) * (1 - ramp(t, 9, 9.3)))
        })
        focal.position.set(0.7, lerp(1.05, 0.5, ramp(t, 2, 5)), 0.5)
        size(passed, hold(t, 9.8, 10.3, 11.8, 12.6))
      },
      focus: 0.3, look: focal, walk: [[0, -6, 22], [1.8, -6, 22], [5.2, 64, 26, 0.96], [13, 64, 26, 0.96]], photo: 10.4,
    })

    // ---------- 1979: the tent in front of the parliament ----------
    const camp = kit.live(root, ting[0] + 2.35, 0, ting[1] + 4.9), HALL: P2 = [TENT[0] * 1.18 - 2.45, TENT[1] * 1.18 - 4.9] // where the hall is from here
    lavvu(camp, 0, 0, 1.35, '#efe6d2'); smoke(camp, 0, 1.55, 0)
    const young = Array.from({ length: 7 }, (_, i) => { const p = kit.person(camp, 0, 0, 0, { coat: ['#1f3f94', '#8a3b2e', '#1f3f94', '#3f6b52', '#1f3f94', '#b98a3a', '#5a4a6e'][i], hair: ['#2f2320', '#5a3a28', '#c08a4a'][i % 3], size: 1.25 }); if (i % 2 === 0) gakti(p); return p })
    const crowd = Array.from({ length: 14 }, (_, i) => { const g = kit.live(camp); kit.lathe(g, wool[(i * 5) % 6], [[0, 0], [0.13, 0], [0.12, 0.2], [0.08, 0.42], [0, 0.46]], 0, 0, 0, 9); kit.ball(g, '#f0c09a', 0.1, 0, 0.55, 0); kit.ball(g, ['#4a3226', '#8d5a3a', '#d8b06a', '#c8372d'][i % 4], 0.105, 0, 0.59, -0.02, 0.085); kit.ball(g, kit.lit('#ffd257'), 0.035, 0.12, 0.33, 0.12); return g })
    const cloth = kit.live(camp, 0, 0, 0.62)
    kit.sign(cloth, 'LA ELVA LEVE', 0.34, 0, 0.52, 0.02, { bg: '#fffdf4', ink: '#1d5f9a', font: '800 84px system-ui, sans-serif' })
    kit.box(cloth, '#fffdf4', 2.26, 0.35, 0.02, 0, 0.345, 0); for (const s of [-1, 1]) kit.rod(cloth, '#7a5a42', [s * 1.14, 0, 0], [s * 1.14, 0.75, 0], 0.02)
    const shine = kit.live(camp, HALL[0], 1.3, HALL[1] + 0.5)
    kit.halo(shine, '#ffd27a', 5.5, 0, 0, 1, { always: true, strength: 0.75 })
    const spark = kit.live(camp); kit.ball(spark, kit.lit('#ffe08a'), 0.07); kit.halo(spark, '#ffd27a', 0.9, 0, 0, 0, { always: true, strength: 0.8 })
    act('alta', camp, {
      seconds: 10.5,
      cues: [[0.3, () => sound.tune('57:2 60:2 62:2 60:3', { bpm: 130, voice: 'organ', vol: 0.09 })], [2.4, () => sound.note(50, { voice: 'wood', dur: 0.4, vol: 0.2 })], [3.4, () => sound.tune('57:1 60:1 62:1 64:1 67:3', { bpm: 130, voice: 'organ', vol: 0.12 })], [7.9, () => { sound.tune('60:1 64:1 67:1 72:3', { bpm: 170, voice: 'bell', vol: 0.13 }); sparks.burst(at(camp, HALL[0], 3.3, HALL[1]), { n: 40, colors: ['#ffe08a', '#fff6dd', '#1f5fa8', '#d42a24'], up: 1.4, gravity: 1.5, life: 1.9 }) }]],
      play(t) {
        const gone = ramp(t, 9.8, 10.4)
        young.forEach((p, i) => {
          const a = lerp(-1.15, 1.15, i / 6), x = Math.sin(a) * 1.55, z = 0.25 + Math.cos(a) * 0.95, k = ramp(t, 0.15 + i * 0.1, 1.5 + i * 0.1), sit = ramp(t, 1.7 + i * 0.05, 2.2 + i * 0.05)
          size(p.g, 1.25 * part(t, 0.02, 0.4) * (1 - gone))
          p.g.position.set(lerp(x * 0.35, x, k), 0.03 - 0.17 * sit, lerp(0.7, z, k)); p.g.rotation.y = a * 0.5
          p.walk(t * 9, k > 0 && k < 1 ? 0.6 : 0)
          if (sit > 0) { p.legL.rotation.x = p.legR.rotation.x = -1.5 * sit; p.armL.rotation.x = p.armR.rotation.x = -0.7 * sit }
        })
        size(cloth, pop(part(t, 2.4, 2.9)) * (1 - gone)); cloth.position.y = 0.52
        crowd.forEach((g, i) => {
          const row = i % 2, side = i % 4 < 2 ? -1 : 1, n = Math.floor(i / 4), k = ramp(t, 3.2 + i * 0.14, 4.7 + i * 0.14), x = side * (1.15 + row * 0.42 + n * 0.12), z = 0.75 - n * 0.55 - row * 0.12
          size(g, 1.15 * part(t, 3.1 + i * 0.14, 3.4 + i * 0.14) * (1 - gone))
          g.position.set(lerp(side * 3.1, x, k), 0.03 + (k < 1 ? 0.05 * Math.abs(Math.sin(t * 9 + i)) : 0), lerp(z + 0.8, z, k)); g.rotation.y = side * -0.35
        })
        // A light goes from the tent to the hall that came of it.
        const f = ramp(t, 6.4, 7.9)
        size(spark, f > 0 && f < 1 ? 1.5 : 0); spark.position.set(lerp(0, HALL[0], f), lerp(1.6, 3.2, f) + 0.9 * hop(f, 0, 1), lerp(0, HALL[1], f))
        size(shine, ramp(t, 7.8, 8.4) * (1 - gone))
      },
      focus: 0.34, look: [0.4, 0.95, 0],
    })

    // ---------- the school ----------
    // On the north bank, a little downriver of the church and the bridge.
    const yard = kit.live(root, 4.9, 0, -6.2)
    kit.house(yard, '#c9983f', 0, -0.1, { w: 1.15, d: 2, h: 1.15, floors: 2, roof: '#f4f8fc', pitch: 0.45, turn: 1.25, trim: '#fffaf0' })
    kit.box(yard, '#fffaf0', 0.42, 0.72, 0.42, 0.72, 0, 0.42).rotation.y = 0.32; kit.cone(yard, '#f4f8fc', 0.4, 0.22, 0.72, 0.72, 0.42, 4).rotation.y = 0.32 + Math.PI / 4
    const door = kit.live(yard, 0.72, 0, 0.42); door.rotation.y = 0.32
    kit.box(door, '#7a3f35', 0.24, 0.52, 0.04, 0, 0.02, 0.21)
    kit.path(yard, '#cfdbe8', [[0.8, 0.7], [1.2, 1.4], [1.5, 2.4]], 0.4, { y: 0.028 })
    const small = kit.person(yard, 0, 0, 0, { coat: '#3f8a5a', size: 1.15, hair: '#5a3a28' }), elder = kit.person(yard, 0, 0, 0, { coat: '#3f8a5a', size: 1.5, hair: '#dfe1e6' }), kid = kit.person(yard, 0, 0, 0, { coat: '#e9b23b', hat: '#d8573c', size: 1.15 })
    const hello = says(yard, 'Bures!', 0, 0, 0, 0.4, '#2f7a4f'), grey = says(yard, '…', 0, 0, 0, 0.4, '#8b92a0', '#dfe3ea'), loud = says(yard, 'Bures, áhkku!', 0, 0, 0, 0.42, '#c8372d'), reply = says(yard, 'Bures!', 0, 0, 0, 0.42, '#2f7a4f')
    act('school', yard, {
      seconds: 10.5,
      cues: [[0.5, () => sound.tune('72 76', { bpm: 300, voice: 'wood', vol: 0.14 })], [2.1, () => sound.note(45, { voice: 'wood', dur: 0.5, vol: 0.2 })], [3.2, () => sound.glide(330, 180, { dur: 0.6, vol: 0.05 })], [6, () => sound.tune('72 76 79 76:2', { bpm: 300, voice: 'wood', vol: 0.15 })], [7.6, () => sound.tune('67 72:3', { bpm: 200, voice: 'glass', vol: 0.12 })], [8.2, () => sparks.burst(at(yard, 1.5, 1.1, 1.7), { n: 24, colors: ['#d42a24', '#f6c21c', '#1f5fa8', '#3f8a5a'], up: 1.6 })]],
      play(t) {
        // A child goes in talking, and falls silent at the door.
        const k = ramp(t, 0.9, 3.1)
        size(small.g, 1.15 * part(t, 0, 0.3) * (1 - ramp(t, 2.9, 3.2)))
        small.g.position.set(lerp(1.6, 0.85, k), 0.03, lerp(2.3, 0.75, k)); small.g.rotation.y = lerp(0.2, Math.PI + 0.4, ramp(t, 0.8, 1.2)); small.walk(t * 9, t > 0.9 && t < 3.1 ? 0.6 : 0); small.head.rotation.x = 0.5 * ramp(t, 1.9, 2.3)
        hello.position.set(small.g.position.x, 1, small.g.position.z); size(hello, pop(part(t, 0.4, 0.75)) * (1 - ramp(t, 1.9, 2.1)))
        grey.position.set(small.g.position.x, 1 - 0.35 * ramp(t, 2.5, 3.2), small.g.position.z); size(grey, part(t, 2.1, 2.2) * (1 - ramp(t, 2.8, 3.2)))
        // Two generations later.
        const old = ramp(t, 3.8, 5)
        size(elder.g, 1.5 * part(t, 3.7, 4) * (1 - ramp(t, 10, 10.4)))
        elder.g.position.set(lerp(3.2, 2.05, old), 0.03, lerp(2.7, 1.75, old)); elder.g.rotation.y = lerp(-2.2, -0.95, ramp(t, 5, 5.4)); elder.walk(t * 6, old > 0 && old < 1 ? 0.4 : 0)
        const run = ramp(t, 5.3, 6.6)
        size(kid.g, 1.15 * part(t, 5.2, 5.4) * (1 - ramp(t, 10, 10.4)))
        kid.g.position.set(lerp(0.85, 1.4, run), 0.03 + 0.12 * Math.abs(Math.sin(t * 7)) * hold(t, 6.6, 6.7, 9.6, 9.9), lerp(0.75, 1.8, run)); kid.g.rotation.y = lerp(0.45, 1.05, run); kid.walk(t * 14, run > 0 && run < 1 ? 0.9 : 0)
        kid.armL.rotation.z = -2.3 * hold(t, 6.4, 6.7, 9.5, 9.9); kid.armR.rotation.z = -kid.armL.rotation.z
        elder.armR.rotation.z = 2.2 * hold(t, 7.4, 7.7, 9.5, 9.9) * (0.85 + 0.15 * Math.sin(t * 9))
        loud.position.set(0.95, 1.12, 1.9); size(loud, pop(part(t, 5.9, 6.3)) * (1 - ramp(t, 9.8, 10.1)))
        reply.position.set(2.25, 1.66, 1.75); size(reply, pop(part(t, 7.5, 7.9)) * (1 - ramp(t, 9.8, 10.1)))
        door.scale.x = 1 - 0.75 * (hold(t, 2.6, 2.8, 3.2, 3.4) + hold(t, 5, 5.2, 5.8, 6.1))
      },
      focus: 0.29, look: [1.1, 0.75, 1],
    })

    // ---------- the round-up ----------
    const pen = kit.live(root, 7.6, 0, -12.2), RP = 2.05, open = 2.5 // the gate, as an angle
    kit.disk(pen, '#d7e1ec', RP - 0.05, 0.02, 0, 0.005, 0, RP - 0.05, 40)
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * TAU, b = ((i + 1) / 26) * TAU, mid = Math.abs((a + b) / 2 - (TAU - open))
      kit.rod(pen, '#7a5a42', [Math.cos(a) * RP, 0, Math.sin(a) * RP], [Math.cos(a) * RP, 0.52, Math.sin(a) * RP], 0.025)
      if (mid > 0.16) for (const y of [0.2, 0.44]) kit.rod(pen, '#a08062', [Math.cos(a) * RP, y, Math.sin(a) * RP], [Math.cos(b) * RP, y, Math.sin(b) * RP], 0.016)
    }
    const deer = Array.from({ length: 11 }, (_, i) => reindeer(kit, pen, 0, 0, 0, { size: 1.35 + 0.2 * dice(i), coat: ['#8a6549', '#c9b49a', '#77563f', '#e9e2d6'][i % 4] }))
    const drone = kit.live(pen), rotors = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => { kit.rod(drone, '#2b2f3c', [0, 0.05, 0], [a * 0.24, 0.08, b * 0.24], 0.022); const r = kit.live(drone, a * 0.24, 0.11, b * 0.24); kit.box(r, '#8b98a8', 0.28, 0.012, 0.035); return r })
    kit.box(drone, '#e9503a', 0.22, 0.1, 0.16); kit.ball(drone, '#22202b', 0.045, 0, -0.01, 0.07)
    /** A snowmobile, facing +x. */
    const scooter = (p: T.Object3D, c: string) => {
      const g = kit.live(p)
      kit.box(g, '#22242e', 0.62, 0.09, 0.2, -0.08, 0.03, 0); kit.box(g, c, 0.36, 0.13, 0.22, 0.2, 0.11, 0); kit.box(g, '#2b2f3c', 0.4, 0.09, 0.15, -0.16, 0.12, 0); kit.box(g, '#bfe4f2', 0.03, 0.15, 0.18, 0.2, 0.24, 0).rotation.z = 0.5
      for (const s of [-1, 1]) { kit.box(g, c, 0.36, 0.02, 0.05, 0.32, 0.005, s * 0.15); kit.rod(g, '#3a3f4c', [0.28, 0.02, s * 0.15], [0.24, 0.12, s * 0.08], 0.012) }
      kit.ball(g, kit.lit('#fff3c4'), 0.035, 0.38, 0.17, 0)
      return g
    }
    const ride = scooter(pen, '#e9b23b'); ride.scale.setScalar(1.7)
    // Everyday traffic. Everything keeps to the same clock, so nobody ever meets at the crossing.
    const deck = (x: number, z: number) => { const u = (x - 1) * 0.31 + (z - 1.6) * 0.951; return Math.abs((x - 1) * 0.951 - (z - 1.6) * 0.31) < 0.6 ? 0.32 * (1 - part(Math.abs(u), 1.6, 2.35)) : 0.03 }
    const lane = (pts: P2[]) => new T.CatmullRomCurve3(pts.map(([x, z]) => new T.Vector3(x, 0, z)))
    const north = lane([...roads[3].slice().reverse(), [1.5, -0.7], [0.62, 0.1], [1, 1.6], [1.55, 3.2], ...roads[1].slice(2)]), east = lane(roads[0]), ski = lane(trail), street = lane(roads[4].slice(1))
    const go = new T.Vector3(), along = (g: T.Object3D, way: T.CatmullRomCurve3, k: number, side: number, full: number, nose = 0) => {
      way.getPointAt(k, g.position); way.getTangentAt(k, go)
      g.position.x += -go.z * side; g.position.z += go.x * side; g.position.y = deck(g.position.x, g.position.z)
      g.rotation.y = Math.atan2(-go.z, go.x) + nose; g.scale.setScalar(full * Math.max(0.01, hold(k, 0, 0.03, 0.97, 1)))
    }
    const sno = scooter(root, '#3f7fc0'), rider = kit.person(sno, -0.1, 0.05, 0, { coat: '#d8573c', hat: '#24304a', size: 0.8, turn: Math.PI / 2 }), cart = kit.live(sno, -0.62, 0, 0)
    rider.legL.rotation.x = rider.legR.rotation.x = -1.2; rider.armL.rotation.x = rider.armR.rotation.x = -1
    kit.box(cart, '#a5764c', 0.42, 0.06, 0.2, 0, 0.04, 0); kit.box(cart, '#b98d5e', 0.3, 0.1, 0.16, 0, 0.1, 0); kit.rod(cart, '#3a3f4c', [0.2, 0.06, 0], [0.32, 0.08, 0], 0.01)
    const drives = [{ g: kit.car(root, '#c8372d'), way: north, at: 0, back: false }, { g: kit.car(root, '#e6e8ec'), way: north, at: 0.45, back: true }, { g: kit.car(root, '#2f5d8c'), way: east, at: 0.62, back: false }]
    const kicker = kit.person(root, 0, 0, 0, { coat: '#4f9a68', hat: '#e9b23b', size: 1.35 }), kick = kit.live(kicker.g)
    for (const s of [-1, 1]) { kit.rod(kick, '#3a3f4c', [s * 0.1, 0.02, -0.25], [s * 0.1, 0.02, 0.45], 0.012); kit.rod(kick, '#c98d4e', [s * 0.1, 0.02, 0.15], [s * 0.1, 0.32, 0.13], 0.014) } kit.box(kick, '#c98d4e', 0.24, 0.025, 0.18, 0, 0.15, 0.24); kit.rod(kick, '#c98d4e', [-0.12, 0.32, 0.13], [0.12, 0.32, 0.13], 0.014)
    every((t) => {
      for (const { g, way, at: from, back } of drives) { const k = (t / 46 + from) % 1; along(g, way, back ? 1 - k : k, back ? -0.14 : 0.14, 1.05, back ? Math.PI : 0) }
      along(sno, ski, 1 - ((t / 26) % 1), 0, 1.6, Math.PI); cart.rotation.y = 0.06 * Math.sin(t * 3)
      along(kicker.g, street, (t / 38) % 1, 0.1, 1.35, Math.PI / 2); kicker.legR.rotation.x = 0.7 * Math.sin(t * 5); kicker.armL.rotation.x = kicker.armR.rotation.x = -0.9
    })
    // Fishing through the ice, where the river is frozen from bank to bank.
    const hole = kit.live(root, -8.7, 0.03, 5.5); kit.disk(hole, '#eef5fa', 0.27, 0.05); kit.disk(hole, '#1f5277', 0.18, 0.055); kit.box(hole, '#8a6549', 0.42, 0.14, 0.32, -0.62, 0, -0.05)
    const angler = kit.person(hole, -0.6, 0.02, -0.03, { coat: '#8a5a9e', hat: '#e9b23b', size: 1.4, turn: Math.PI / 2 }), rod = kit.live(angler.armR, 0.03, -0.14, 0); angler.legL.rotation.x = angler.legR.rotation.x = -1.35; angler.armR.rotation.x = -1.1; kit.rod(rod, '#c98d4e', [0, 0, 0], [0, -0.26, 0.12], 0.01)
    const catchy = kit.live(hole, 0.02, 0, 0); kit.ball(catchy, '#8fa3b3', 0.13, 0, 0, 0, 0.05, 0.04); kit.cone(catchy, '#7c909f', 0.05, 0.08, -0.17, -0.03, 0, 4); catchy.rotation.z = 1.4
    every((t) => { const u = t % 14, pull = hold(u, 10, 10.4, 12.2, 12.8); angler.armR.rotation.x = -1.1 - 0.7 * pull + 0.08 * Math.max(0, Math.sin(t * 3)); catchy.visible = pull > 0.05; catchy.position.y = -0.1 + 0.6 * pull; catchy.rotation.y = 0.5 * Math.sin(t * 11) * pull })
    for (let i = 0; i < 9; i++) { const l = kit.disk(root, '#8d6a4c', 0.08, 0.6, -10.6 + (i % 4) * 0.16 + (i > 3 ? 0.08 : 0) + (i > 6 ? 0.08 : 0), 0.08 + (i > 3 ? 0.14 : 0) + (i > 6 ? 0.14 : 0), 11.2, 0.08, 8); l.rotation.x = Math.PI / 2 }
    const driver = kit.person(ride, -0.1, 0.05, 0, { coat: '#2f7fb8', hat: '#d8573c', size: 0.8, turn: Math.PI / 2 })
    driver.legL.rotation.x = driver.legR.rotation.x = -1.2
    const graze = [[0.7, 0.6, 0.5], [-0.6, 0.8, 2.6], [0.1, -0.7, 4]]
    const herd = (t: number, idle = 0) => {
      const quiet = ramp(t, 8.8, 9.6)
      deer.forEach((d, i) => {
        const rest = graze[i], wrong = i === 6 ? t > 4.6 && t < 6.6 ? 1 : 0 : 0
        d.visible = !!rest || (t > 0.3 && quiet < 0.98)
        // In through the gate, one after the other, and round.
        const enter = 0.5 + Math.max(0, i - 3) * 0.36, k = part(t, enter, enter + 1.5), gx = Math.cos(-open), gz = Math.sin(-open)
        const te = i !== 6 || t < 4.6 ? t : t < 6.6 ? 4.6 - (t - 4.6) * 0.6 : 3.4 + t - 6.6, a = open + Math.max(0, te - enter - 1.5) * 2.1, r = 1.5 - 0.35 * (i % 2)
        let x = Math.cos(a) * r, z = -Math.sin(a) * r, dx = -Math.sin(a), dz = -Math.cos(a)
        if (wrong > 0.5) { dx = -dx; dz = -dz }
        if (k < 1) { const s = lerp(5.4, r, k); x = gx * s; z = gz * s + 0.5 * Math.sin(k * Math.PI); dx = -gx; dz = -gz }
        if (rest) { const w = ramp(t, 0.4, 1.2) * (1 - quiet); const a2 = open + t * 2.1 + i * 2.1; const cx = Math.cos(a2) * 0.7, cz = -Math.sin(a2) * 0.7; x = lerp(rest[0], cx, w); z = lerp(rest[1], cz, w); d.rotation.y = w > 0.02 ? Math.atan2(Math.cos(a2), -Math.sin(a2)) : rest[2] }
        else d.rotation.y = Math.atan2(-dz, dx)
        const going = t > 0 ? 1 - quiet : 0
        d.position.set(x, 0.02 + going * 0.06 * Math.abs(Math.sin(t * 9 + i)), z)
        d.scale.setScalar((1.35 + 0.2 * dice(i)) * (rest ? 1 : Math.max(0.01, part(t, enter - 0.1, enter + 0.3) * (1 - quiet))))
        d.trot(t * 13 + i, going * 0.8)
        d.head.rotation.z = going ? 0 : -0.95 * Math.max(0, Math.sin(idle * 0.7 + i * 2))
      })
      // The snowmobile comes in behind them, the drone keeps an eye on things.
      const go = ramp(t, 1.8, 4.6), s = lerp(6, 2.75, go)
      size(ride, 1.7 * part(t, 1.7, 2) * (1 - quiet)); ride.position.set(Math.cos(-open) * s, 0.02, Math.sin(-open) * s + 0.15); ride.rotation.y = -open - Math.PI + 0.02 * Math.sin(t * 30) * (go < 1 ? 1 : 0); ride.rotation.y = Math.atan2(Math.sin(-open), -Math.cos(-open))
      driver.armR.rotation.x = -1 - 1.6 * hold(t, 6.4, 6.8, 8.4, 8.7); driver.armL.rotation.x = -1
      const fly = hold(t, 0.1, 1, 8.6, 9.5)
      size(drone, 1.7 * fly); drone.position.set(1.1 * Math.cos(t * 0.8 + 2.4), 0.6 + 1.5 * fly, 1.1 * Math.sin(t * 0.8 + 2.4)); drone.rotation.z = 0.12 * Math.sin(t * 2)
      rotors.forEach((o) => (o.rotation.y = t * 40))
    }
    act('herd', pen, {
      seconds: 10,
      cues: [[0.1, () => sound.glide(180, 260, { dur: 2.4, type: 'sawtooth', vol: 0.02 })], ...Array.from({ length: 24 }, (_, i): [number, () => void] => [0.7 + i * 0.33, () => sound.note(41 + (i % 3) * 2, { voice: 'wood', dur: 0.08, vol: 0.13 })]), [1.9, () => sound.glide(70, 120, { dur: 2.6, type: 'sawtooth', vol: 0.07 })], [4.7, () => sound.glide(300, 420, { dur: 0.3, type: 'triangle' })], [6.6, () => sound.tune('55 52 60', { bpm: 320, voice: 'wood', vol: 0.18 })]],
      play: (t) => herd(t), idle: (t) => herd(0, t), focus: 0.34, look: [-0.5, 0.4, 0.2],
    })

    // ---------- the old church, and the town that was built again ----------
    const parish = kit.live(root, oldChurch[0], 0, oldChurch[1]), cream = '#f6f1e2'
    const church = kit.group(parish); church.rotation.y = -0.35; church.scale.setScalar(1.15)
    kit.house(church, cream, 0, 0, { w: 0.95, d: 1.6, h: 0.75, roof: '#f4f8fc', pitch: 0.6, chimney: false, trim: '#8a9097' })
    kit.house(church, cream, 0, 0, { w: 0.8, d: 1.75, h: 0.7, roof: '#f4f8fc', pitch: 0.6, chimney: false, door: false, turn: Math.PI / 2, trim: '#8a9097' })
    kit.box(church, cream, 0.42, 0.5, 0.42, 0, 1.2, 0); kit.box(church, kit.window, 0.16, 0.2, 0.44, 0, 1.38, 0); kit.cone(church, '#8a9097', 0.36, 0.55, 0, 1.7, 0, 4).rotation.y = Math.PI / 4
    kit.rod(church, '#2b2f3c', [0, 2.2, 0], [0, 2.5, 0], 0.018); kit.rod(church, '#2b2f3c', [-0.08, 2.4, 0], [0.08, 2.4, 0], 0.018)
    const warm = kit.live(parish, 0, 0.6, 1); kit.halo(warm, '#ffb040', 3.2, 0, 0, 0, { always: true, strength: 0.32 })
    const plots: [number, number, string, number][] = [[-2.1, 1.7, '#c8553d', 0.3], [2.7, -0.3, '#e2a63c', -0.5], [2.6, 1, '#6f9ab5', -0.35], [2.1, 2.2, '#dfe3d2', -0.4], [0.4, -2, '#7fa37a', 0.2]]
    const homes = plots.map(([x, z, c, turn]) => { const g = kit.live(parish, x, 0, z); kit.house(g, c, 0, 0, { w: 0.85, d: 1.05, h: 0.62, roof: '#f4f8fc', pitch: 0.7, turn }); return g })
    const lamps = homes.map((g) => { const l = kit.live(g, 0, 0.4, 0.7); kit.halo(l, '#ffc766', 1.7, 0, 0, 0, { always: true, strength: 0.7 }); return l })
    const back = [0, 1, 2, 3].map((i) => kit.person(parish, 0, 0, 0, { coat: wool[i], hat: i % 2 ? wool[(i + 2) % 6] : undefined, size: i === 3 ? 0.95 : 1.35 }))
    const load = kit.live(back[0].g, 0, 0, -0.75); kit.box(load, '#a5764c', 0.26, 0.04, 0.5, 0, 0.06, 0); for (const s of [-1, 1]) kit.rod(load, '#6b4a35', [s * 0.1, 0.02, -0.3], [s * 0.1, 0.02, 0.33], 0.016); kit.box(load, '#d8b98a', 0.2, 0.08, 0.46, 0, 0.1, 0); kit.box(load, '#8a3b2e', 0.17, 0.14, 0.18, 0, 0.18, -0.1); kit.rod(load, '#3a3f4c', [0, 0.1, 0.3], [0, 0.26, 0.72], 0.008)
    act('church', parish, {
      seconds: 11.5, solo: true, // the village is gone for most of it
      cues: [[0.2, () => sound.hiss({ from: 500, to: 180, dur: 2.6, vol: 0.12 })], [2.6, () => sound.note(55, { dur: 1.6, vol: 0.14 })], [3.7, () => sound.note(55, { dur: 1.6, vol: 0.12 })], ...plots.flatMap((_, i) => [0, 0.17, 0.34].map((d): [number, () => void] => [5.7 + i * 0.75 + d, () => sound.note(64 + i * 2, { voice: 'wood', dur: 0.09, vol: 0.2 })])), [9.7, () => sound.tune('60 64 67 72:3', { bpm: 220, voice: 'bell', vol: 0.12 })]],
      play(t, dt) {
        homes.forEach((g, i) => {
          const fall = ramp(t, 0.3 + i * 0.2, 1.7 + i * 0.2), rise = pop(part(t, 5.7 + i * 0.75, 6.3 + i * 0.75)), k = t < 5 ? 1 - fall : rise
          g.scale.set(1, Math.max(0.01, k), 1); g.visible = k > 0.02
          size(lamps[i], ramp(t, 6.3 + i * 0.75, 6.8 + i * 0.75) * (1 - ramp(t, 10.8, 11.4)))
          if (dt && t > 5.7 + i * 0.75 && t - dt <= 5.7 + i * 0.75) sparks.burst(at(parish, plots[i][0], 0.2, plots[i][1] + 0.5), { n: 14, colors: ['#ffffff', '#d8b98a'], up: 1.3 })
        })
        // The rest of the village goes and comes back with them.
        const left = t < 5 ? 1 - ramp(t, 0.5, 2.2) : pop(part(t, 6.6, 7.6)); village.scale.y = Math.max(0.01, left); village.visible = left > 0.02
        size(warm, hold(t, 2, 3, 10.8, 11.4))
        back.forEach((p, i) => {
          const k = ramp(t, 3.6 + i * 0.3, 5.6 + i * 0.2), x1 = [-0.75, -0.1, 0.5, 0.15][i], z1 = [1.75, 1.5, 1.7, 2][i] + (i > 0 ? -0.2 : 0)
          size(p.g, (i === 3 ? 0.95 : 1.35) * part(t, 3.5 + i * 0.3, 3.8 + i * 0.3) * (1 - ramp(t, 10.8, 11.4)))
          p.g.position.set(lerp(-3.4 - i * 0.1, x1, k), 0.03 + (t > 9.6 ? 0.1 * Math.abs(Math.sin(t * 7 + i)) * hold(t, 9.6, 9.8, 10.7, 11) : 0), lerp(2.6 - i * 0.15, z1, k)); p.g.rotation.y = lerp(1.7, 0.1, ramp(t, 5.6, 6.1))
          p.walk(t * 8 + i, k > 0 && k < 1 ? 0.55 : 0)
          const wave = hold(t, 9.6, 9.9, 10.7, 11); p.armR.rotation.z = 2.4 * wave; p.armL.rotation.z = -2.4 * wave
        })
      },
      focus: 0.34, look: [0, 0.8, 0.6],
    })

    // ---------- the flag ----------
    const green = kit.live(root, -11.6, 0, 1), W = 2.35, H = 1.74, poleH = 3.5
    kit.disk(green, '#dbe5f0', 1.25, 0.02, 0, 0.006, 0); kit.disk(green, '#8f959e', 0.16, 0.12); kit.rod(green, '#f2efe8', [0, 0, 0], [0, poleH, 0], 0.035); kit.ball(green, '#e2b04a', 0.07, 0, poleH + 0.04, 0)
    // Red, green, yellow, blue, with the ring of sun and moon, painted once and then waved.
    const banner = kit.live(green, 0.04, poleH - H - 0.08, 0), sheet = new T.PlaneGeometry(W, H, 18, 4).translate(W / 2, H / 2, 0), still = sheet.attributes.position.clone()
    let look: T.Material = new T.MeshStandardMaterial({ color: '#1f3f94', side: T.DoubleSide })
    if (typeof document !== 'undefined') {
      const a = document.createElement('canvas'); a.width = 808; a.height = 600
      const c = a.getContext('2d')!
      for (const [x, w, k] of [[0, 258, '#dd1f19'], [258, 56, '#007324'], [314, 56, '#ffcf00'], [370, 438, '#0032ae']] as const) { c.fillStyle = k; c.fillRect(x, 0, w, 600) }
      c.lineWidth = 40
      for (const [k, s] of [['#0032ae', 1], ['#dd1f19', -1]] as const) { c.strokeStyle = k; c.beginPath(); c.arc(314, 300, 150, (Math.PI / 2) * s, (Math.PI / 2) * s + Math.PI); c.stroke() }
      const map = new T.CanvasTexture(a); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4
      look = new T.MeshStandardMaterial({ map, side: T.DoubleSide, roughness: 0.9 })
    }
    const flag = new T.Mesh(sheet, look); flag.userData.keep = true; flag.castShadow = true; banner.add(flag)
    let gust = 0
    every((t) => {
      const p = sheet.attributes.position
      for (let i = 0; i < p.count; i++) { const x = still.getX(i), k = x / W; p.setZ(i, k * (0.13 + 0.12 * gust) * Math.sin(x * 3.6 - t * (3 + gust * 2))); p.setY(i, still.getY(i) - 0.1 * k * k * (1 - gust)) }
      p.needsUpdate = true
    })
    const dress = ['#1f4fa8', '#1f4fa8', '#c8372d', '#1f4fa8', '#2f3f7a', '#1f4fa8', '#c8372d', '#1f4fa8']
    const folk = dress.map((c, i) => gakti(kit.person(green, 0, 0, 0, { coat: c, hat: undefined, hair: ['#4a3226', '#c08a4a', '#2f2320', '#dfe1e6'][i % 4], size: i % 4 === 1 ? 1 : 1.4 }), i % 4 === 0))
    secret('flag', green, {
      seconds: 8.5,
      cues: [[0.2, () => sound.hiss({ from: 1400, to: 900, dur: 1.8, vol: 0.05 })], [2.6, () => sound.tune('60:1 60:.5 62:.5 64:1 67:1 65:1 64:1 62:1 60:2', { bpm: 170, voice: 'brass', vol: 0.09 })], [3, () => sparks.burst(at(green, 1.2, 3, 0), { n: 60, colors: ['#dd1f19', '#007324', '#ffcf00', '#0032ae'], up: 2.2, speed: 2, spread: 0.6, life: 1.7 })], [6.2, () => sound.tune('67 72 76 79:2', { bpm: 300, voice: 'glass', vol: 0.1 })]],
      play(t) {
        // From four sides, one meeting.
        folk.forEach((p, i) => {
          const g = Math.floor(i / 2), a = 0.75 + g * (TAU / 4), k = ramp(t, 0.1 + (i % 2) * 0.15, 2.4), r = lerp(2.9, 0.98, k), s = (i % 2 - 0.5) * 0.75, gone = ramp(t, 7.8, 8.4)
          const x = Math.cos(a) * r - Math.sin(a) * s, z = Math.sin(a) * r + Math.cos(a) * s, joy = hold(t, 2.8, 3.1, 7.2, 7.6)
          size(p.g, (i % 4 === 1 ? 1 : 1.4) * part(t, 0.02, 0.35) * (1 - gone))
          p.g.position.set(x, 0.03 + 0.16 * joy * Math.abs(Math.sin(t * 5 + i * 0.8)), z)
          p.g.rotation.y = lerp(Math.atan2(-Math.cos(a), -Math.sin(a)), 0.05, ramp(t, 2.4, 2.8)); p.walk(t * 10 + i, k < 1 && t > 0 ? 0.7 : 0)
          p.armL.rotation.z = -2.5 * joy; p.armR.rotation.z = 2.5 * joy
        })
        gust = hold(t, 2.4, 3.2, 7, 8)
        banner.scale.setScalar(1 + 0.22 * gust); banner.position.y = poleH - 0.08 - H * (1 + 0.22 * gust)
      },
      focus: 0.34, look: [0.5, 1.7, 0], photo: 4.6,
    })

    // ---------- the lasso ----------
    const ring = kit.live(root, 5, 0, 12.2), RL = 1.35
    const buck = kit.live(ring), bull = reindeer(kit, buck, 0, 0, 0, { size: 1.9, coat: '#8a6549' })
    const herder = kit.person(ring, 0, 0, 0, { coat: '#d8573c', hat: '#24304a', size: 1.6 })
    const loop = kit.live(ring); kit.ring(loop, '#f39a2b', 0.27, 0.025).rotation.x = Math.PI / 2
    const rope = kit.live(ring); kit.disk(rope, '#f39a2b', 0.02, 1, 0, 0, 0, 0.02, 6)
    const hand = new T.Vector3(), tip = new T.Vector3(), Y = new T.Vector3(0, 1, 0), dir = new T.Vector3()
    const cast = (t: number, idle = 0) => {
      const drag = ramp(t, 4.7, 7.5), turn = drag * TAU, pulling = drag > 0 && drag < 1, taut = ramp(t, 4.4, 4.8) * (1 - ramp(t, 7.4, 7.8))
      const am = Math.PI - turn, ad = am - 2.25 - 0.9 * (1 - taut) // the person follows the reindeer round
      const pose = (g: T.Object3D, a: number) => g.position.set(Math.cos(a) * RL, 0.03, Math.sin(a) * RL)
      pose(buck, ad); pose(herder.g, am)
      const face = (from: T.Object3D, to: T.Object3D) => Math.atan2(to.position.x - from.position.x, to.position.z - from.position.z)
      const look = face(herder.g, buck), ahead = Math.atan2(Math.cos(ad), Math.sin(ad)) // tangent, for something that faces +x
      herder.g.rotation.set(-0.42 * taut, look, 0)
      // It would rather look at the view, and turns when it has had enough.
      const back2 = ramp(t, 4.3, 4.8) * (1 - ramp(t, 7.5, 8))
      buck.rotation.y = lerp(-0.5, ahead + (ahead < -2 ? TAU : 0) - (drag > 0.99 ? 0 : 0), 0)
      buck.rotation.y = pulling ? -ad + Math.PI / 2 : lerp(-0.6, -ad + Math.PI / 2 - (drag >= 1 ? TAU : 0), back2)
      bull.trot(t * 12, pulling ? 0.8 : 0); bull.position.y = pulling ? 0.05 * Math.abs(Math.sin(t * 12)) : 0
      const duck = hold(t, 1.9, 2.15, 2.6, 2.9), chew = t ? 0 : 0.12 * Math.sin(idle * 3)
      bull.head.rotation.z = -1.1 * duck + chew; bull.head.rotation.y = 0.5 * hold(t, 3.95, 4.1, 4.4, 4.6)
      if (pulling) { herder.legL.rotation.x = -0.35; herder.legR.rotation.x = -0.2 } else herder.walk(0, 0)
      const swing = (hold(t, 0.4, 0.7, 1.5, 1.7) + hold(t, 2.8, 3.1, 3.5, 3.7)), reach = Math.max(hold(t, 1.6, 1.8, 2.5, 2.8), ramp(t, 3.6, 3.8) * (1 - ramp(t, 7.6, 7.9)))
      herder.armR.rotation.set(-2.7 * swing - 1.5 * reach + (t ? 0 : -0.4), 0, 0); herder.armL.rotation.set(-1.4 * taut, 0, 0)
      ring.updateWorldMatrix(true, true)
      ring.worldToLocal(herder.armR.localToWorld(hand.set(0.03, -0.15, 0)))
      const horns = ring.worldToLocal(bull.head.localToWorld(tip.set(-0.05, 0.13, 0))).clone(), over = herder.g.position.clone().setY(1.55).add(new T.Vector3(Math.cos(t * 11) * 0.16, 0, Math.sin(t * 11) * 0.16)), rest = hand.clone().add(new T.Vector3(0.05, -0.12, 0.12))
      const flat = horns.clone().setY(0.05).add(new T.Vector3(0.55, 0, 0.15)), a1 = part(t, 1.6, 2.15), a2 = part(t, 3.6, 4.05), off = part(t, 7.5, 8.1)
      const p = rest.clone().lerp(over, ramp(t, 0.3, 0.6))
      if (t > 1.6) p.copy(over).lerp(flat, a1).setY(lerp(1.55, 0.06, a1 * a1) + 0.5 * hop(a1, 0, 1))
      if (t > 2.6) p.copy(flat).lerp(over, ramp(t, 2.6, 3))
      if (t > 3.6) p.copy(over).lerp(horns, a2).setY(lerp(1.55, horns.y, a2) + 0.4 * hop(a2, 0, 1))
      if (t > 7.5) p.copy(horns).lerp(rest, off).setY(lerp(horns.y, rest.y, off) + 0.7 * hop(off, 0, 1))
      loop.position.copy(p); loop.rotation.set(swing ? 0.25 : t < 0.3 ? 1.2 : 0.2 * boing(t, 2.15, 12, 4), t * 9 * swing, 0); loop.scale.setScalar(t > 4 && t < 7.5 ? 0.62 : t < 0.3 || off > 0.9 ? 0.55 : 1)
      dir.copy(p).sub(hand); const len = Math.max(0.02, dir.length()); rope.position.copy(hand); rope.quaternion.setFromUnitVectors(Y, dir.normalize()); rope.scale.set(1, len, 1)
    }
    secret('lasso', ring, {
      seconds: 9,
      cues: [[0.5, () => sound.hiss({ from: 500, to: 1100, dur: 1, vol: 0.09 })], [1.65, () => sound.glide(500, 1000, { dur: 0.35 })], [2.2, () => sound.note(43, { voice: 'wood', dur: 0.2, vol: 0.2 })], [3, () => sound.hiss({ from: 500, to: 1100, dur: 0.6, vol: 0.09 })], [3.65, () => sound.glide(500, 1200, { dur: 0.35 })], [4.05, () => sound.tune('72 76', { bpm: 400, voice: 'glass' })], [4.75, () => sound.glide(700, 220, { dur: 0.7, type: 'triangle', vol: 0.1 })], ...Array.from({ length: 13 }, (_, i): [number, () => void] => [4.9 + i * 0.2, () => sound.note(41 + (i % 2) * 3, { voice: 'wood', dur: 0.08, vol: 0.2 })]), [8.1, () => sound.tune('60 57 55:2', { bpm: 280, voice: 'wood', vol: 0.16 })]],
      play(t, dt) { cast(t); if (dt && t > 4.8 && t < 7.4) sparks.burst(at(ring, herder.g.position.x, 0.05, herder.g.position.z), { n: 3, colors: ['#ffffff', '#dbe8f4'], up: 1.1, speed: 0.7, life: 0.6, size: 0.06 }) },
      idle: (t) => cast(0, t), focus: 0.32, look: [0, 0.8, -0.8], photo: 5.7,
    })

    // ---------- the joik ----------
    const shore = kit.live(root, -15.2, 0, 3.4)
    fire(shore, 0.5, 0.75)
    kit.box(shore, '#b99a7c', 0.75, 0.05, 0.5, -0.45, 0, 0.15); kit.ball(shore, '#8a6549', 0.42, -0.45, 0.06, 0.15, 0.05, 0.3)
    const singer = kit.person(shore, -0.45, -0.05, 0.2, { coat: '#1f4fa8', hair: '#2f2320', size: 1.9, turn: 0.55 }); gakti(singer, true)
    singer.legL.rotation.x = singer.legR.rotation.x = -1.4
    const pal = kit.person(shore, 0, 0, 0, { coat: '#e9b23b', hat: '#d8573c', trousers: '#3f6b52', size: 2 })
    for (const s of [-1, 1]) kit.box(pal.g, '#c8372d', 0.045, 0.015, 0.75, s * 0.05, -0.005, 0.08)
    const wait = new T.Vector3(1.55, 0.03, 0.05), outline: [number, number][] = [[-0.09, 0], [-0.1, 0.14], [-0.15, 0.27], [-0.16, 0.4], [-0.1, 0.53], [-0.13, 0.66], [-0.12, 0.8], [-0.05, 0.9], [0.05, 0.9], [0.12, 0.8], [0.13, 0.66], [0.1, 0.53], [0.16, 0.4], [0.15, 0.27], [0.1, 0.14], [0.09, 0]]
    const beads = outline.map((_, i) => { const g = kit.live(shore); kit.ball(g, kit.lit(['#ff8f5b', '#ffd257', '#7fd1ff', '#9be08a'][i % 4]), 0.068); return g })
    const joik = '64:.6 67:.6 69:.8 67:.4 64:.6 62:.6 64:1.2 64:.6 67:.6 69:.8 72:.4 69:.6 67:.6 64:1.4'
    secret('joik', shore, {
      seconds: 9.5,
      cues: [[0.3, () => sound.tune(joik, { bpm: 175, voice: 'brass', vol: 0.055 })], [0.3, () => sound.tune(joik, { bpm: 175, voice: 'organ', vol: 0.07 })], [4.4, () => sound.hiss({ from: 1800, to: 700, dur: 1.2, vol: 0.06 })], [5.8, () => { sound.tune('64 67 69 72:3', { bpm: 260, voice: 'glass', vol: 0.12 }); sparks.burst(at(shore, wait.x, 0.7, wait.z), { n: 50, colors: ['#ff8f5b', '#ffd257', '#7fd1ff', '#9be08a'], up: 1.8, spread: 0.3 }) }]],
      play(t) {
        // The song draws the friend, and the friend turns up.
        const sing = hold(t, 0.2, 0.5, 5, 5.5), here = ramp(t, 4.2, 5.8), bye = ramp(t, 8.7, 9.4)
        singer.head.rotation.set(-0.3 * sing, 0.25 * Math.sin(t * 2.2) * sing, 0.12 * Math.sin(t * 4) * sing)
        singer.armR.rotation.set(-0.8 - 0.35 * sing * Math.sin(t * 4), 0, 0.3); singer.armL.rotation.set(-0.8, 0, 0)
        const wave = hold(t, 6.2, 6.5, 8.4, 8.8); singer.armR.rotation.z = 0.3 + 2.1 * wave
        beads.forEach((g, i) => {
          const k = ramp(t, 0.5 + i * 0.13, 2.1 + i * 0.13), a = k * 5 + i, r = 0.4 * Math.sin(k * Math.PI), [x, y] = outline[i]
          size(g, part(t, 0.5 + i * 0.13, 0.7 + i * 0.13) * (1 - ramp(t, 5.7, 5.9)))
          g.position.set(lerp(-0.3, wait.x + x * 2.3, k) + Math.cos(a) * r, lerp(0.72, 0.06 + y * 1.22, k) + 0.7 * Math.sin(k * Math.PI) + 0.02 * Math.sin(t * 5 + i), lerp(0.35, wait.z + 0.12, k) + Math.sin(a) * r)
        })
        size(pal.g, 2 * part(t, 4.1, 4.3) * (1 - bye))
        pal.g.position.set(lerp(3.5, wait.x, here), 0.05 + 0.14 * wave * Math.abs(Math.sin(t * 6)), lerp(-1.7, wait.z, here)); pal.g.rotation.y = lerp(-0.85, -0.5, ramp(t, 5.8, 6.2))
        pal.walk(t * 9, here > 0 && here < 1 ? 0.45 : 0); pal.armL.rotation.z = -2.4 * wave; pal.armR.rotation.z = 2.4 * wave
      },
      idle(t) { singer.head.rotation.set(0, 0.15 * Math.sin(t * 0.7), 0.06 * Math.sin(t * 1.6)) },
      focus: 0.22, look: [0.7, 0.7, -0.4], photo: 3.9,
    })

    // ---------- the coffee ----------
    const nook = kit.live(root, -6.6, 0, 12.4)
    lavvu(nook, -0.9, -0.75, 1.5, '#b98a5c', 0.35); smoke(nook, -0.9, 1.75, -0.75)
    fire(nook, 0.35, -0.35)
    for (const s of [-1, 1]) kit.rod(nook, '#6b4a35', [0.35 + s * 0.42, 0, -0.35], [0.35, 0.98, -0.35], 0.022); kit.rod(nook, '#6b4a35', [0.35, 0, -0.8], [0.35, 0.98, -0.35], 0.022)
    const pot = kit.live(nook, 0.35, 0.5, -0.35), black = '#2b2d36'
    kit.lathe(pot, black, [[0, 0], [0.17, 0], [0.15, 0.17], [0.09, 0.25], [0, 0.27]], 0, -0.1, 0, 14); kit.rod(pot, black, [0.12, -0.02, 0], [0.27, 0.13, 0], 0.028); kit.ball(pot, '#c8372d', 0.03, 0, 0.19, 0); kit.tube(pot, '#8b98a8', [[-0.12, 0.08, 0], [0, 0.4, 0], [0.12, 0.08, 0]], 0.01)
    kit.disk(nook, '#8d6a4c', 0.62, 0.2, 1, 0, 0.55, 0.6, 14); kit.disk(nook, '#d9bd93', 0.57, 0.02, 1, 0.2, 0.55, 0.57, 14) // a slice of tree for a table
    const cup = kit.live(nook, 1.2, 0.22, 0.6), wood = '#b3763f'
    kit.lathe(cup, wood, [[0, 0], [0.15, 0], [0.27, 0.12], [0.29, 0.27], [0.25, 0.27], [0.24, 0.2], [0, 0.2]], 0, 0, 0, 18); kit.box(cup, wood, 0.26, 0.05, 0.15, 0.38, 0.2, 0); kit.ring(cup, '#f3ead6', 0.045, 0.014, 0.43, 0.25, 0).rotation.x = Math.PI / 2; kit.disk(cup, '#3b2116', 0.245, 0.012, 0, 0.205, 0)
    const bits = [0, 1, 2, 3].map((i) => { const g = kit.live(nook, 0.62 + 0.03 * (i % 2), 0.22, 0.32 + i * 0.15), meat = i === 3; kit.box(g, meat ? '#7a2f28' : '#fbf0c9', meat ? 0.2 : 0.14, meat ? 0.05 : 0.13, meat ? 0.08 : 0.14); if (!meat) for (const s of [-1, 1]) { kit.ball(g, '#2b2430', 0.014, s * 0.03, 0.08, 0.075) } return { g, x: g.position.x, z: g.position.z } })
    const guest = kit.person(nook, 1.55, 0.02, -0.25, { coat: '#4f9a68', hat: '#e9b23b', size: 1.6, turn: -0.25 })
    const pour = kit.live(nook); kit.disk(pour, '#3b2116', 0.025, 1, 0, 0, 0, 0.025, 6)
    const spoon = kit.live(guest.armR, 0.03, -0.17, 0); kit.rod(spoon, '#e6d9c6', [0, 0, 0], [0, -0.13, 0.08], 0.01); kit.ball(spoon, '#e6d9c6', 0.035, 0, -0.15, 0.1, 0.015); const crumb = kit.live(spoon, 0, -0.15, 0.1); kit.box(crumb, '#fbf0c9', 0.07, 0.07, 0.07)
    const steam = () => sparks.burst(at(cup, 0, 0.35, 0), { n: 12, colors: ['#ffffff', '#efe9ea'], up: 0.9, speed: 0.2, gravity: -0.4, life: 1.5, size: 0.07 })
    const plop = (n: number) => { sound.note(n, { voice: 'wood', dur: 0.12, vol: 0.18 }); sound.hiss({ from: 900, to: 300, dur: 0.18, vol: 0.1 }); sparks.burst(at(cup, 0, 0.25, 0), { n: 12, colors: ['#3b2116', '#6b4128'], up: 1.6, speed: 0.6, size: 0.035 }) }
    secret('coffee', nook, {
      seconds: 9,
      cues: [[1, () => sound.glide(300, 700, { dur: 0.9, vol: 0.06 })], [1.9, steam], ...[0, 1, 2, 3].map((i): [number, () => void] => [2.95 + i * 0.6, () => plop(60 - i * 3)]), [5.2, steam], [6.7, () => sound.tune('67 72 76:2', { bpm: 300, voice: 'glass' })], [6.8, () => sparks.burst(at(guest.g, 0, 0.7, 0.1), { n: 18, colors: ['#ff8f6b', '#ffd76a'], up: 1.5 })]],
      play(t) {
        const over = hold(t, 0.2, 0.8, 1.9, 2.4), tilt = hold(t, 0.7, 0.95, 1.8, 2.05)
        pot.position.set(lerp(0.35, 0.86, over), lerp(0.5, 0.95, over), lerp(-0.35, 0.6, over)); pot.rotation.z = -0.95 * tilt
        const mouth = [1.14, 0.88], len = mouth[1] - 0.42; size(pour, tilt > 0.9 ? 1 : 0); pour.position.set(mouth[0], 0.42, 0.6); pour.scale.y = Math.max(0.01, len * (tilt > 0.9 ? 1 : 0))
        // The cheese goes first. It has done this before.
        bits.forEach(({ g, x, z }, i) => {
          const s = 2.4 + i * 0.6, k = part(t, s, s + 0.55), home = ramp(t, 8.4, 8.9)
          g.position.set(lerp(x, 1.2, k), 0.22 + (0.16 * k + 0.55 * hop(k, 0, 1)) - (k >= 1 ? 0.03 - 0.025 * Math.sin(t * 5 + i) : 0), lerp(z, 0.6 + (i - 1.5) * 0.06, k)); g.position.x += k >= 1 ? (i % 2 - 0.5) * 0.16 : 0
          g.rotation.set(0, 0, -TAU * k); g.scale.set(1, 1 - 0.3 * hold(t, s - 0.25, s - 0.05, s, s + 0.1), 1)
          if (t > 8.4) { g.position.set(x, 0.22, z); g.scale.setScalar(Math.max(0.01, home)) }
        })
        const dip = hold(t, 5.3, 5.7, 6, 6.4), eat = hold(t, 6, 6.5, 7, 7.4), glad = hold(t, 6.8, 7, 8.2, 8.6)
        spoon.visible = t > 4.9 && t < 8.2; crumb.visible = t > 5.8 && t < 6.7
        guest.g.position.z = -0.25 + 0.16 * hold(t, 5, 5.4, 7.6, 8.2); guest.g.position.y = 0.02 + 0.13 * glad * Math.abs(Math.sin(t * 7))
        guest.armR.rotation.set(-0.9 * dip - 2.3 * eat, 0, -0.35 * eat); guest.armL.rotation.set(0, 0, -2.2 * glad); guest.head.rotation.x = 0.3 * dip - 0.2 * glad
        cup.rotation.z = 0.05 * boing(t, 2.95, 18, 3) + 0.05 * boing(t, 4.15, 18, 3)
      },
      focus: 0.22, look: [0.6, 0.7, -0.5], photo: 3.75,
    })

    // ---------- socks made of hay ----------
    const porch = kit.live(root, -0.9, 0, 13), fur = '#a98a68', pale = '#efe3cf'
    kit.box(porch, '#8d6a4c', 1.5, 0.07, 0.3, -0.35, 0.2, -0.25); for (const x of [-0.95, 0.25]) kit.box(porch, '#6b4a35', 0.08, 0.2, 0.26, x, 0, -0.25)
    // The grass is cut in late summer, dried, and hung in plaits until it is needed.
    for (const x of [-1.5, 0.75]) kit.rod(porch, '#7a5a42', [x, 0, -0.75], [x, 1.15, -0.75], 0.03); kit.rod(porch, '#7a5a42', [-1.6, 1.1, -0.75], [0.85, 1.1, -0.75], 0.022)
    for (let i = 0; i < 6; i++) { const x = -1.25 + i * 0.35; kit.lathe(porch, i % 2 ? '#c9b25c' : '#b5a550', [[0, 0], [0.1, 0.02], [0.06, 0.25], [0.035, 0.42], [0.05, 0.5], [0, 0.52]], x, 0.58, -0.75, 7) }
    const boot = (p: T.Object3D) => { const g = kit.live(p); kit.ball(g, fur, 0.13, 0, 0.09, 0.08, 0.09, 0.2); kit.disk(g, fur, 0.115, 0.36, 0, 0.08, -0.03, 0.105, 12); kit.disk(g, pale, 0.12, 0.06, 0, 0.26, -0.03, 0.12, 12); kit.tube(g, '#d42a24', [[-0.12, 0.38, -0.03], [0, 0.38, 0.09], [0.12, 0.38, -0.03], [0, 0.38, -0.15]], 0.02, true); kit.tube(g, pale, [[0, 0.07, 0.22], [0, 0.1, 0.33], [0, 0.2, 0.36], [0, 0.25, 0.3]], 0.04); return g }
    const boots = [-1, 1].map((side) => Object.assign(boot(porch), { side }))
    const wearer = kit.person(porch, -0.85, 0.16, -0.22, { coat: '#1f4fa8', hair: '#8d5a3a', size: 1.6, turn: 0.2 }); gakti(wearer, true)
    const wisps = Array.from({ length: 10 }, (_, i) => { const g = kit.live(porch); for (let k = 0; k < 4; k++) kit.rod(g, k % 2 ? '#d3bd68' : '#b5a550', [0.02 * (k - 1.5), -0.12, 0], [0.05 * (k - 1.5), 0.13, 0.02 * (k % 2)], 0.012); return Object.assign(g, { i }) })
    const skis = [-1, 1].map((side) => { const g = kit.live(porch); kit.box(g, '#c98d4e', 0.1, 0.025, 1.25, 0, 0, 0.05); kit.box(g, '#c98d4e', 0.1, 0.025, 0.2, 0, 0.03, 0.74).rotation.x = -0.5; kit.tube(g, '#3a2a22', [[-0.08, 0.03, 0.2], [0, 0.14, 0.2], [0.08, 0.03, 0.2]], 0.014); return Object.assign(g, { side }) })
    secret('hay', porch, {
      seconds: 9,
      cues: [...wisps.map((_, i): [number, () => void] => [0.7 + i * 0.2, () => sound.hiss({ from: 3200, to: 1500, dur: 0.14, vol: 0.08 })]), [3.2, () => sound.tune('55 57', { bpm: 260, voice: 'wood', vol: 0.18 })], [4, () => sound.tune('60 64 67:2', { bpm: 280, voice: 'glass', vol: 0.12 })], [5.1, () => sound.hiss({ from: 600, to: 1500, dur: 0.7, vol: 0.12 })], [6.1, () => sound.hiss({ from: 1500, to: 600, dur: 0.7, vol: 0.12 })]],
      play(t, dt) {
        const on = ramp(t, 2.9, 3.4) * (1 - ramp(t, 8.3, 8.8)), up2 = hold(t, 3.5, 4, 7.9, 8.3), slide = ramp(t, 4.9, 6) - ramp(t, 6.2, 7.5), turned = hold(t, 4.3, 4.7, 7.5, 7.8), glad = hold(t, 4, 4.2, 4.6, 4.9)
        const px = lerp(-0.85, -0.55, up2) + 1.7 * slide, pz = lerp(-0.22, 0.42, up2)
        wearer.g.position.set(px, lerp(0.16, 0.11, up2) + 0.12 * glad * Math.abs(Math.sin(t * 8)), pz); wearer.g.rotation.y = lerp(0.2, 1.4, turned)
        wearer.legL.rotation.x = wearer.legR.rotation.x = -1.35 * (1 - up2); wearer.walk(t * 6, 0); wearer.legL.rotation.x = -1.35 * (1 - up2) + 0.35 * slide * Math.sin(t * 7); wearer.legR.rotation.x = -1.35 * (1 - up2) - 0.35 * slide * Math.sin(t * 7)
        wearer.armL.rotation.set(-0.9 * hold(t, 0.4, 0.7, 3.2, 3.5), 0, -2 * glad); wearer.armR.rotation.set(-0.9 * hold(t, 0.4, 0.7, 3.2, 3.5), 0, 2 * glad); wearer.head.rotation.x = 0.3 * hold(t, 0.4, 0.8, 3.2, 3.6)
        // Full of hay, the boots walk over and are put on.
        const a = wearer.g.rotation.y, c = Math.cos(a), sn = Math.sin(a)
        boots.forEach((b) => {
          const sx = px + c * b.side * 0.1 + sn * (1 - up2) * 0.3, sz = pz - sn * b.side * 0.1 + c * (1 - up2) * 0.3, rx = 0.32 + b.side * 0.17, rz = 0.4
          b.position.set(lerp(rx, sx, on), 0.02 + 0.22 * hop(on, 0, 1) + (up2 > 0.9 ? wearer.g.position.y - 0.11 : 0), lerp(rz, sz, on)); b.rotation.y = lerp(0.15 + 0.12 * b.side, a, on); b.scale.setScalar(lerp(1.25, 0.8, on) * (1 + 0.05 * Math.sin(t * 14) * hold(t, 0.7, 0.9, 2.7, 2.9)))
        })
        wisps.forEach((g) => { const s = 0.5 + g.i * 0.2, k = part(t, s, s + 0.6), b = boots[g.i % 2]; g.visible = t > s && k < 1; g.position.set(lerp(-1.1 + (g.i % 5) * 0.35, b.position.x, k), lerp(0.8, 0.5, k) + 0.6 * hop(k, 0, 1), lerp(-0.6, b.position.z, k)); g.rotation.z = 5 * k })
        skis.forEach((g) => { const k = hold(t, 4.3, 4.7, 7.6, 7.9); size(g, k); g.position.set(px - sn * 0 + c * g.side * 0.1, 0.03, pz - sn * g.side * 0.1); g.rotation.y = a })
        if (dt && slide > 0.05 && slide < 0.95) sparks.burst(at(porch, px, 0.05, pz), { n: 2, colors: ['#ffffff', '#dbe8f4'], up: 0.7, speed: 0.5, life: 0.5, size: 0.05 })
      },
      idle(t) { wearer.head.rotation.x = 0.12 + 0.1 * Math.sin(t * 0.8); boots[1].rotation.x = -0.18 * Math.max(0, Math.sin(t * 2.4)) },
      focus: 0.2, look: [0.1, 0.75, 0], photo: 5.6,
    })

    // ---------- the cold ----------
    const mast = kit.live(root, -15.7, 0, -2.4)
    mast.rotation.y = 0.1
    kit.box(mast, '#fffdf6', 0.62, 2.75, 0.1, 0, 0.25, 0); kit.box(mast, '#c8372d', 0.72, 0.1, 0.16, 0, 3, 0); kit.box(mast, '#f7fafd', 0.78, 0.09, 0.22, 0, 3.1, 0); for (const s of [-1, 1]) kit.box(mast, '#8d6a4c', 0.08, 0.5, 0.08, s * 0.2, 0, -0.04)
    for (let i = 0; i <= 10; i++) kit.box(mast, '#3a4660', i % 5 ? 0.1 : 0.17, 0.018, 0.02, 0.17, 0.62 + i * 0.22, 0.055)
    for (const [n, y] of [['0', 2.72], ['-25', 1.72], ['-50', 0.68]] as const) kit.sign(mast, n, 0.17, -0.17, y, 0.056, { bg: '#fffdf6', ink: '#3a4660', font: '700 92px system-ui, sans-serif' })
    kit.ball(mast, '#c8372d', 0.1, 0.02, 0.42, 0.07); kit.box(mast, '#dfe6ee', 0.07, 2.3, 0.02, 0.02, 0.45, 0.05)
    const column = kit.live(mast, 0.02, 0.45, 0.06); kit.box(column, '#e0342f', 0.055, 1, 0.03)
    const record = says(mast, '−51.4 °C', 0, 0, 0, 0.5, '#1f5fa8')
    const thrower = kit.person(mast, 1.15, 0.02, 0.35, { coat: '#8a5a9e', hat: '#f2ecdf', size: 1.6, turn: 0.15 }), mug = kit.live(thrower.armR, 0.03, -0.18, 0.02); kit.disk(mug, '#c8372d', 0.05, 0.1, 0, -0.06, 0)
    const puff = Array.from({ length: 9 }, (_, i) => { const g = kit.live(mast); kit.ball(g, i % 2 ? '#ffffff' : '#eaf3fb', 0.2 + 0.1 * dice(i)); return g })
    const pile = kit.live(thrower.head, 0, 0.13, 0); kit.ball(pile, '#ffffff', 0.13, 0, 0.02, 0, 0.09); kit.ball(pile, '#ffffff', 0.08, 0.02, 0.1, 0, 0.06)
    secret('cold', mast, {
      seconds: 9,
      cues: [[0.4, () => sound.glide(900, 160, { dur: 2, vol: 0.07 })], [2.5, () => sound.tune('48 47 46:2', { bpm: 260, voice: 'wood', vol: 0.18 })], [4.4, () => { sound.hiss({ from: 5000, to: 1800, dur: 1.6, vol: 0.16 }); sparks.burst(at(mast, 1.35, 1.9, 0.5), { n: 90, colors: ['#ffffff', '#dff0ff', '#bfe0f7'], up: 1.9, speed: 1.5, gravity: 1.3, life: 2.1, size: 0.045, spread: 0.3 }) }], [6.4, () => sound.note(38, { voice: 'wood', dur: 0.3, vol: 0.22 })], [7.5, () => sound.hiss({ from: 1500, to: 600, dur: 0.4, vol: 0.12 })]],
      play(t) {
        const k = ramp(t, 0.3, 2.3) * (1 - ramp(t, 8.1, 8.8))
        column.scale.y = lerp(1.75, 0.16, k); mast.children[0] && (mast.rotation.z = 0.02 * boing(t, 2.4, 40, 3))
        record.position.set(0.05, 3.42, 0.1); size(record, pop(part(t, 2.4, 2.8)) * (1 - ramp(t, 8.1, 8.5)))
        const wind = hold(t, 3.5, 4, 4.1, 4.35), flung = hold(t, 4.1, 4.4, 5.4, 5.9), shiver = hold(t, 1.5, 2, 3.2, 3.5)
        thrower.g.rotation.z = 0.05 * Math.sin(t * 45) * shiver; thrower.armR.rotation.x = -0.9 + 1.3 * wind - 2 * flung; thrower.armL.rotation.x = -0.9 * shiver - 0.4; thrower.head.rotation.x = -0.45 * hold(t, 4.3, 4.6, 6, 6.3)
        mug.visible = true
        puff.forEach((g, i) => { const s = part(t, 4.35 + i * 0.03, 6.6), a = i * 2.4, r = 0.15 + 0.75 * Math.sqrt(s) * dice(i, 2); size(g, s > 0 && s < 1 ? 1.5 * Math.min(1, s * 6) * (1 - s ** 2) : 0); g.position.set(1.35 + Math.cos(a) * r, 1.45 + 1.15 * hop(s, 0, 1.25) + 0.3 * dice(i, 5), 0.5 + Math.sin(a) * r * 0.6) })
        // What goes up comes down as a hat.
        const land = pop(part(t, 6.3, 6.6)), shake = hold(t, 7.3, 7.5, 7.8, 8)
        size(pile, t < 7.7 ? land * (t > 6.3 ? 1 : 0) : 0); thrower.head.rotation.y = 0.7 * Math.sin(t * 28) * shake
      },
      focus: 0.36, look: [0.6, 1.7, 0.2], photo: 5,
    })

    // ---------- half a reindeer ----------
    const pit = kit.live(root, 12, 0, 11)
    kit.ball(pit, '#eef4fa', 1, 0.35, -0.1, -0.05, 0.42, 0.8); kit.ball(pit, '#cbd8e6', 0.32, -0.1, 0.12, 0.35, 0.2, 0.3); kit.ball(pit, '#ffffff', 0.5, 0.95, 0, -0.35, 0.3, 0.4)
    const digger = kit.live(pit, -0.5, 0.02, 0.4), hungry = reindeer(kit, digger, 0, 0, 0, { size: 2, coat: '#77563f' })
    const moss = kit.live(hungry.head, 0.12, -0.03, 0); for (const [x, y, z] of [[0, 0, 0], [0.03, 0.03, 0.03], [0.02, -0.03, -0.03], [-0.02, 0.05, -0.02]]) kit.ball(moss, '#d8dfa6', 0.035, x, y, z)
    const slabs = [['VAHCA: new', '#ffffff'], ['ČEARGA: wind-hard', '#a9cbe8'], ['SEAŊÁŠ: grainy', '#6fa0cc']].map(([word, c]) => { const g = kit.live(pit); kit.box(g, c, 2.05, 0.4, 0.42); kit.sign(g, word, 0.21, 0, 0.2, 0.216, { bg: c, ink: '#16305c', font: '800 88px system-ui, sans-serif' }); return g })
    const nose = (t: number, idle = 0) => {
      const out = hold(t, 5.4, 5.8, 8.2, 8.8), dig = t ? hold(t, 0.1, 0.4, 5, 5.3) : 0
      digger.rotation.z = lerp(-0.42, 0.05, out); digger.position.y = lerp(0.1, 0.03, out); digger.position.x = lerp(-0.42, -0.75, out) + 0.04 * Math.sin(t * 18) * dig
      hungry.head.rotation.z = lerp(-1.6, 0.15 + 0.1 * Math.sin(t * 9), out); hungry.head.position.y = lerp(0.3, 0.46, out)
      hungry.rotation.y = -0.75 * out; hungry.trot(t * 16, 0.45 * dig)
      digger.rotation.x = t ? 0 : 0.05 * Math.sin(idle * 5) * Math.max(0, Math.sin(idle * 0.7))
      moss.visible = out > 0.3
    }
    secret('snow', pit, {
      seconds: 9,
      cues: [...[0.4, 1.8, 3.2].flatMap((s, i): [number, () => void][] => [[s, () => { sound.hiss({ from: 2600 - i * 700, to: 600, dur: 0.6, vol: 0.14 }); sparks.burst(at(pit, 0, 0.4, 0.45), { n: 34, colors: ['#ffffff', '#d5e4f2'], up: 2.4, speed: 1.2 }) }], [s + 0.9, () => sound.note(60 - i * 5, { voice: 'wood', dur: 0.2, vol: 0.2 })]]), [5.6, () => { sound.tune('60 64 67:2', { bpm: 280, voice: 'glass' }) }], [6.4, () => { sound.note(50, { voice: 'wood', dur: 0.1 }); sound.note(50, { voice: 'wood', dur: 0.1, delay: 0.25 }) }]],
      play(t) {
        nose(t)
        // Whatever comes out of the hole lands in a tidy pile, newest snow on top, as it lay.
        slabs.forEach((g, i) => {
          const s = 0.5 + i * 1.4, k = part(t, s, s + 0.85), lift = (i < 1 ? ramp(t, 1.9, 2.6) : 0) + (i < 2 ? ramp(t, 3.3, 4) : 0)
          size(g, Math.min(1, k * 3) * (1 - ramp(t, 8.3, 8.9)))
          g.position.set(lerp(0, 1.15, k), 0.12 + (t > s ? lerp(0.3, 0.12, k) + 1.3 * hop(k, 0, 1) : 0) + lift * 0.42, lerp(0.4, 0.4, k)); g.rotation.z = -TAU * k + 0.05 * boing(t, s + 0.85, 16, 4)
        })
      },
      idle: (t) => nose(0, t), focus: 0.26, look: [0.3, 0.8, -0.6], photo: 6.2,
    })

    // ---------- the gold ----------
    const bank = kit.live(root, 8, 0, -2.6)
    const panner = kit.person(bank, -0.2, 0.02, -0.1, { coat: '#2f7fb8', hat: '#8a6a4c', size: 1.8, turn: 0.5 }), pan = kit.live(panner.g, 0, 0.24, 0.24)
    kit.lathe(pan, '#3f9a5f', [[0, 0], [0.1, 0], [0.19, 0.06], [0.17, 0.06], [0.09, 0.015], [0, 0.015]], 0, 0, 0, 16); kit.disk(pan, '#8b8272', 0.1, 0.02, 0, 0.012, 0)
    for (let i = 0; i < 5; i++) kit.ball(pan, kit.lit('#ffd24a'), 0.013, 0.06 * Math.cos(i * 2.3), 0.036, 0.06 * Math.sin(i * 2.3))
    const tree = kit.group(bank, 1.75, 0, 0.05); kit.rod(tree, '#d9d3cd', [0, 0, 0], [0.05, 1.25, 0], 0.055); kit.rod(tree, '#6d5a64', [0.03, 0.8, 0], [-0.5, 1.2, 0.1], 0.025); kit.rod(tree, '#6d5a64', [0.03, 0.9, 0], [0.45, 1.45, 0], 0.025); for (const [x, y, z, q, c] of [[0.08, 1.5, -0.1, 0.26, '#d5d6e6'], [0.42, 1.55, 0.05, 0.2, '#eef1f8'], [-0.2, 1.62, -0.2, 0.17, '#e3e4ef'], [0.15, 1.78, 0, 0.17, '#f4f6fb'], [0.3, 1.25, -0.25, 0.16, '#c9c9dc']] as const) kit.ball(tree, c, q, x, y, z, q * 0.75)
    const perch = new T.Vector3(1.37, 1.27, 0.17), jay = kit.live(bank), rust = '#c8703a', dun = '#8a7a6c'
    jay.scale.setScalar(1.5)
    kit.ball(jay, dun, 0.13, 0, 0, 0, 0.085, 0.085); kit.ball(jay, '#4f443e', 0.07, 0.11, 0.075, 0, 0.06, 0.06); kit.cone(jay, '#2b2430', 0.018, 0.07, 0.17, 0.07, 0, 6).rotation.z = -Math.PI / 2; const tail = kit.box(jay, rust, 0.17, 0.02, 0.07, -0.18, -0.03, 0); tail.rotation.z = 0.25
    for (const s of [-1, 1]) kit.ball(jay, '#0f0d14', 0.011, 0.14, 0.09, s * 0.045)
    const wings = [-1, 1].map((s) => { const w = kit.live(jay, 0, 0.03, s * 0.06); kit.ball(w, dun, 0.075, 0, 0, s * 0.11, 0.014, 0.13); kit.ball(w, rust, 0.05, 0.02, -0.004, s * 0.07, 0.016, 0.07); return w })
    const nugget = kit.live(bank); kit.ball(nugget, kit.lit('#ffcf3a'), 0.085, 0, 0, 0, 0.07); kit.ball(nugget, kit.lit('#ffe07a'), 0.05, 0.05, 0.03, 0.02); kit.halo(nugget, '#ffd24a', 0.9, 0, 0, 0, { always: true, strength: 0.7 })
    const thief = (t: number, idle = 0) => {
      const show = ramp(t, 2.6, 3), held = panner.g.position.clone().add(new T.Vector3(0.28, 1.05, 0.2)), out = part(t, 3.4, 4.05), home = part(t, 4.05, 5.2), fly = (out > 0 && out < 1) || (home > 0 && home < 1)
      if (home > 0) jay.position.lerpVectors(held, perch, ramp(home, 0, 1)).setY(lerp(held.y + 0.05, perch.y, home) + 0.75 * hop(home, 0, 1)); else jay.position.lerpVectors(perch, held, ramp(out, 0, 1)).setY(lerp(perch.y, held.y + 0.05, out) + 0.25 * hop(out, 0, 1))
      jay.rotation.set(0, home > 0 && home < 1 ? 1 : home >= 1 && t ? lerp(1, -2.2, ramp(t, 5.2, 5.5)) : -2.2, fly ? 0.15 : 0.35 + 0.25 * Math.max(0, Math.sin(idle * 2)) + 0.3 * boing(t, 5.3, 14, 1.2))
      wings.forEach((w, i) => { w.rotation.x = (i ? -1 : 1) * (fly ? 0.9 * Math.sin(t * 34) : 1.25); w.scale.z = fly ? 1.4 : 0.8 })
      size(nugget, t > 2.5 ? pop(part(t, 2.6, 2.9)) * (1 - ramp(t, 7.4, 7.8)) * (home > 0 ? 0.75 : 1) : 0)
      nugget.position.copy(home > 0 || out >= 1 ? jay.localToWorld(new T.Vector3(0.2, 0.05, 0)) : held); if (home > 0 || out >= 1) bank.worldToLocal(nugget.position)
      const swirl = t ? hold(t, 0.2, 0.5, 2.2, 2.6) : 0.35, cross = hold(t, 4.3, 4.6, 6.8, 7.4)
      pan.position.set(0.05 * Math.cos(t * 9 + idle * 2) * swirl, 0.24, 0.24 + 0.05 * Math.sin(t * 9 + idle * 2) * swirl); pan.rotation.set(0.15 * Math.sin(t * 9 + idle * 2) * swirl, 0, 0.15 * Math.cos(t * 9) * swirl)
      const both = 1 - Math.max(show, cross)
      panner.armL.rotation.set(-1.2, 0, 0); panner.armR.rotation.set(-1.2 * both - 2.7 * show * (1 - cross), 0, 2.5 * cross - 0.15 * cross * Math.sin(t * 16))
      panner.g.rotation.y = lerp(0.5, 2.3, hold(t, 4.3, 4.8, 6.9, 7.5)); panner.g.position.y = 0.02 + 0.14 * Math.abs(Math.sin(t * 6)) * Math.max(cross, hold(t, 2.9, 3, 3.3, 3.4)); panner.head.rotation.x = -0.25 * cross
    }
    secret('gold', bank, {
      seconds: 8,
      cues: [[0.2, () => sound.hiss({ from: 1100, to: 1700, dur: 2, vol: 0.09 })], [2.6, () => { sound.tune('76 79 84:2', { bpm: 300, voice: 'glass', vol: 0.12 }); sparks.burst(at(bank, 0.1, 1.1, 0.1), { n: 30, colors: ['#ffd24a', '#fff2b0'], up: 1.5 }) }], [3.5, () => sound.glide(1500, 2300, { dur: 0.2, vol: 0.07 })], [4.1, () => { sound.glide(1100, 700, { dur: 0.25, type: 'triangle', vol: 0.09 }); sound.hiss({ from: 700, to: 1200, dur: 0.8, vol: 0.08 }) }], [5.4, () => { sound.glide(1400, 1900, { dur: 0.12, vol: 0.07 }); sound.glide(1500, 2000, { dur: 0.12, vol: 0.07, delay: 0.2 }) }]],
      play: (t) => thief(t), idle: (t) => thief(0, t), focus: 0.29, look: [0.25, 0.8, -0.3], photo: 3.2,
    })

    // ---------- eyes in the dark ----------
    const slope: [number, number, number, number][] = [[-1.6, -11.4, 0.6, 2.2], [-2.8, -12.3, 0.2, 1.7], [-0.4, -12.7, 0.9, 1.7], [-1.7, -13.8, 0.5, 1.7], [0.2, -14.3, 0.3, 1.6]]
    const watch = kit.live(root)
    const dark = slope.map(([x, z, turn, s], i) => {
      const d = reindeer(kit, watch, x, up(x, z), z, { size: s, coat: '#6b4f3d' }); d.rotation.y = -turn - 0.35
      const eyes = kit.live(d.head), gold = kit.live(eyes), blue = kit.live(eyes)
      for (const [g, c, h] of [[gold, '#ffc62e', '#ffb020'], [blue, '#4aa8ff', '#2f86ff']] as const) for (const q of [-1, 1]) { kit.ball(g, kit.lit(c), 0.03, 0.058, 0.026, q * 0.04); kit.halo(g, h, 0.34, 0.07, 0.026, q * 0.055, { always: true, strength: 0.7 }) }
      d.visible = i === 0
      return { d, gold, blue, eyes, turn }
    })
    secret('eyes', watch, {
      seconds: 8, when: 'night', otherwise: 'Just a reindeer on a hill, minding its own business. It has a different look after dark.',
      cues: [[0.4, () => sound.glide(220, 160, { dur: 0.5, type: 'triangle', vol: 0.08 })], [1.7, () => sound.tune('72:2 79:4', { bpm: 200, voice: 'glass', vol: 0.1 })], ...[1, 2, 3, 4].map((i): [number, () => void] => [3 + i * 0.5, () => sound.note(64 + i * 3, { voice: 'glass', dur: 0.4, vol: 0.09 })]), [6.3, () => sound.tune('55 55', { bpm: 300, voice: 'wood', vol: 0.12 })]],
      play(t) {
        dark.forEach(({ d, gold, blue, eyes, turn }, i) => {
          const s = i ? 3 + i * 0.5 : 0, seen = i ? hold(t, s, s + 0.3, 7.4, 7.9) : 1, change = ramp(t, i ? s : 1.6, i ? s + 0.1 : 2.6), blink = 1 - hold(t, 6.2 + i * 0.05, 6.28 + i * 0.05, 6.36 + i * 0.05, 6.45 + i * 0.05)
          if (i) size(d, slope[i][3] * seen)
          d.rotation.y = lerp(-turn - 0.35, -1.1, hold(t, i ? s : 0.2, i ? s + 0.2 : 0.9, 7.2, 7.8)); d.head.rotation.z = i ? 0 : -0.2 * (1 - hold(t, 0.2, 0.8, 7.2, 7.8))
          eyes.visible = night() > 0.3 || t > 0; eyes.scale.y = Math.max(0.05, blink)
          const open = 1 + 0.5 * hold(t, 1.6, 2.6, 6.8, 7.6), k = i ? 1 : change * (1 - ramp(t, 7.4, 7.9))
          size(gold, k > 0.5 ? 0 : open); size(blue, k > 0.5 ? open : 0)
        })
      },
      idle(t) { const f = dark[0]; f.eyes.visible = night() > 0.3; f.d.head.rotation.y = 0.25 * Math.sin(t * 0.6); f.eyes.scale.y = Math.sin(t * 0.9) > 0.985 ? 0.05 : 1 },
      focus: 0.32, look: [-1.2, 1.7, -12.2], photo: 5.5,
    })

    // ---------- northern lights, only as weather ----------
    const line = new T.CatmullRomCurve3(Array.from({ length: 7 }, (_, i) => new T.Vector3(-21 + i * 7, 4 + 0.7 * Math.sin(i * 1.7), -19 + 1.8 * Math.sin(i * 1.2)))), n = 90, pos: number[] = [], uv: number[] = [], ix: number[] = []
    for (let i = 0; i <= n; i++) { const v = line.getPoint(i / n); pos.push(v.x, v.y, v.z, v.x, v.y + 5, v.z - 1); uv.push(i / n, 0, i / n, 1); if (i < n) { const k = i * 2; ix.push(k, k + 2, k + 1, k + 1, k + 2, k + 3) } }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex(ix)
    const veil = new T.Mesh(geo, new T.ShaderMaterial({
      transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { time: clock.time, night: clock.night },
      vertexShader: 'varying vec2 v;uniform float time;void main(){v=uv;vec3 p=position;p.z+=sin(uv.x*11.+time*.5)*.6;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
      fragmentShader: 'varying vec2 v;uniform float time,night;void main(){float s=.6+.25*sin(v.x*52.+time*.7+sin(v.x*19.)*3.);float e=smoothstep(0.,.1,v.y)*pow(1.-v.y,1.8)*smoothstep(0.,.2,v.x)*smoothstep(1.,.8,v.x);gl_FragColor=vec4(mix(vec3(.2,.9,.6),vec3(.35,.45,1.),v.y),s*e*night*.42);}',
    }))
    veil.userData.keep = true; veil.frustumCulled = false; veil.visible = false; root.add(veil)
    every(() => (veil.visible = night() > 0.3))
  },
})
