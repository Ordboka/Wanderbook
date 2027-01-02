import { curved, onRails } from '@/engine/lane'
import * as T from 'three'
import { defineScene } from '@/core/types'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { map } from '@/engine/geo'
import { PALE_SNOW, outskirts } from '@/engine/outskirts'
import * as vehicles from '@/locations/norway/vehicles'
import { landmarks } from '../landmarks'
import place from './location'
import * as ships from '../../ships'

type V3 = [number, number, number]

// Karl Johans gate runs from the palace (WNW) down to the station (ESE), 30 degrees off the compass. The scene is
// built along the street: +x is towards the station, -z is the university's side. `north` tells the compass.
const TILT = -30, D = 55, close = 31 / D
const plain = map({ center: [59.9141, 10.7382], perKm: 54 })
/** Where a real spot stands along the street. */
const real = (lat: number, lon: number): [x: number, z: number] => {
  const [e, s] = plain(lat, lon), a = (-TILT * Math.PI) / 180
  return [e * Math.cos(a) + s * Math.sin(a) - 2, s * Math.cos(a) - e * Math.sin(a) + 1.2]
}

export default defineScene(place, {
  view: { yaw: -26, pitch: 38, distance: D, target: [-0.4, 0, 1.6], portrait: { yaw: -62, pitch: 46, distance: 57, target: [-0.6, 5.6, 1.4] } },
  north: TILT,
  sky: { day: ['#8fb4d6', '#f3e6dc'] },
  build({ kit, root, sound, sparks, secret, act, every, beyond, waters }) {
    const snow = '#f1f5f8', slate = '#59646e', brick = '#e0b260', stone = '#f0dfba', road = '#c3bcb4'
    kit.island(root, { r: 20, top: snow, squeeze: 1.19, z: 2 }); kit.land.reach = 23.8
    // Karl Johans gate, Stortingsgata with the trams, and the park with the ice between them.
    const KJ = real(59.9145653, 10.7362326)[1], TRAM = 7.95 // the street's own z, and Stortingsgata's
    const UG = real(59.9145653, 10.7362326)[0] // Universitetsgata crosses here, and is Roald Amundsens gate south of it
    kit.path(root, road, [[UG, -11.6], [UG, -4], [UG, 4], [UG, 9.4]], 0.6, { y: 0.02 })
    kit.path(root, road, [[-0.95, -12.9], [-0.95, -6], [-0.95, KJ]], 0.5, { y: 0.02 }); kit.path(root, road, [[9.25, -11], [9.25, -3], [9.25, 5], [9.25, 15]], 0.55, { y: 0.02 })
    kit.path(root, road, [[-12.4, -9.55], [-11, -9.55], [-9.5, -9.52], [-8.4, -9.2], [-7.2, -8.95], [-4, -8.95], [2, -8.95], [12.6, -8.95]], 0.42, { y: 0.017 }); kit.path(root, road, [[-6.3, 12.7], [2, 12.7], [13.2, 12.7]], 0.55, { y: 0.017 }) // the streets behind; the first one passes north of the National Gallery
    kit.path(root, road, [[UG, -5], [-4, -5], [4, -5], [16, -5]], 0.45, { y: 0.018 })
    kit.path(root, '#cdbfae', [[-18.15, KJ], [-10, KJ], [0, KJ], [6, KJ], [9.5, KJ - 0.02], [13.7, KJ - 0.27], [18.2, KJ - 0.6]], 1.2, { y: 0.03 })
    kit.path(root, '#b9b4b0', [[-16.7, TRAM], [-6, TRAM], [2, TRAM], [16.7, TRAM]], 0.8, { y: 0.028 })
    kit.area(root, '#dcd2c2', [[-16.1, -2.6], [-10.7, -2.6], [-10.7, 1.2], [-16.1, 1.2]], { h: 0.035, soft: false })
    kit.area(root, '#dcd2c2', [[-12, 2.6], [-9, 2.6], [-9, 7.4], [-12, 7.4]], { h: 0.032, soft: false })
    kit.area(root, '#d6cdbf', [[-2.4, 2.5], [4.6, 2.5], [4.6, 7.4], [-2.4, 7.4]], { h: 0.035 })

    const at = (o: T.Object3D, x = 0, y = 0, z = 0) => o.localToWorld(new T.Vector3(x, y, z))
    const size = (g: T.Object3D, k: number) => { g.visible = k > 0.01; g.scale.setScalar(Math.max(0.01, k)) }
    /** One still body, one draw: for crowds. Faces +z. */
    const doll = (p: T.Object3D, coat: string, { trousers = '#3a4660', hair = '#6d4630', hat = '', skin = '#f0c09a', skirt = false, topper = false, scarf = '' } = {}) => {
      const g = kit.live(p)
      if (skirt) kit.lathe(g, coat, [[0, 0], [0.15, 0], [0.09, 0.2], [0, 0.22]], 0, 0.02, 0, 10)
      else for (const s of [-1, 1]) kit.box(g, trousers, 0.065, 0.18, 0.08, s * 0.045, 0, 0)
      kit.lathe(g, coat, [[0, 0], [0.105, 0], [0.1, 0.09], [0.075, 0.19], [0, 0.22]], 0, 0.14, 0, 10)
      kit.ball(g, skin, 0.09, 0, 0.43, 0); kit.ball(g, hair, 0.093, 0, 0.455, -0.022, 0.078)
      for (const s of [-1, 1]) { kit.ball(g, '#241d2b', 0.012, s * 0.034, 0.435, 0.084); kit.rod(g, coat, [s * 0.085, 0.32, 0], [s * 0.12, 0.18, 0.03], 0.028) }
      if (scarf) kit.ring(g, scarf, 0.065, 0.026, 0, 0.35, 0).rotation.x = Math.PI / 2
      if (hat) { kit.ball(g, hat, 0.096, 0, 0.47, -0.01, 0.08); kit.ball(g, '#ffffff', 0.028, 0, 0.56, -0.01) }
      if (topper) { kit.disk(g, '#26222e', 0.075, 0.13, 0, 0.5, -0.005, 0.08, 12); kit.disk(g, '#26222e', 0.13, 0.015, 0, 0.5, -0.005, 0.13, 14) }
      return g
    }

    // ---------- the city around ----------
    // The whole picture is turned: the palace and Frogner are to the left, the station and Grønland to the right, and the fjord is in front.
    beyond(outskirts(kit, root, {
      from: 15.5, to: 20, oval: { x: 0, z: 2, squeeze: 1.19, turn: 0 }, own: snow, tones: PALE_SNOW,
      next: { frogner: [216, 288], 'st-hanshaugen': [288, 20], gronland: [20, 88], bjorvika: [88, 176] },
      shores: [[[-60, -60], [60, -60], [60, 60], [6, 60], [3.4, 22], [1.4, 17.6], [1.4, 14.1], [-10.9, 14.1], [-14.5, 17.8], [-16.5, 20], [-20, 60], [-60, 60]]],
      roads: [
        { line: [[UG, -11.6], [UG, -14], [UG, -19]], width: 0.6 }, { line: [[-0.95, -12.9], [-0.95, -15], [-0.95, -19]], width: 0.5 }, { line: [[9.25, -11], [9.25, -14], [9.25, -18]], width: 0.55 }, { line: [[9.25, 14.9], [9.25, 17], [9.25, 21.5]], width: 0.55 },
        { line: [[12.6, -8.95], [15, -8.95], [22, -8.95]], width: 0.42 }, { line: [[-12.2, -9.55], [-16, -9.6], [-22, -9.6]], width: 0.42 }, { line: [[13.2, 12.7], [16, 12.7], [22, 12.7]], width: 0.55 }, { line: [[16, -5], [19, -5], [24, -5]], width: 0.45 },
        { line: [[-18.15, KJ], [-20, KJ], [-21.2, KJ]], width: 1.2 }, { line: [[18.2, KJ - 0.6], [20, KJ - 0.75], [24, KJ - 1]], width: 1.2 }, { line: [[-16.7, TRAM], [-20, TRAM], [-24, TRAM]], width: 0.8 }, { line: [[16.7, TRAM], [20, TRAM], [24, TRAM]], width: 0.8 },
      ],
      green: [[-19.6, 3.8, 2.2], [4.6, -15.8, 1.6]],
      keep: [[-21.6, KJ, 1.8], [4.6, -15.8, 1.75], [17.6, -2.4, 1.2], [20.9, -1.6, 1.4], [16, 15, 1.9], [5.4, 19.4, 2]],
    }))
    for (const s of [-1, 1]) for (const d of [-0.13, 0.13]) kit.path(root, PALE_SNOW.dark, [[s * 16.7, TRAM + d], [s * 19, TRAM + d], [s * 21, TRAM + d], [s * 22.4, TRAM + d]], 0.035, { y: 0.105 }) // the tram goes on out there
    { const { palace, tower, plaza, opera, fortress } = landmarks(kit, root, PALE_SNOW); palace(-21.7, KJ, Math.PI / 2); tower(4.6, -15.8); plaza(20.9, -2.2); opera(16, 15.2, 0.3); fortress(5.4, 19.4, 0.2) }

    // ---------- the parliament ----------
    const PX = real(59.913, 10.74015)[0], PZ = KJ + 0.62 + 2.35, hall = kit.live(root, PX, 0, PZ)
    hall.rotation.y = -Math.PI / 2 // its front looks up the street, to the palace
    hall.scale.setScalar(0.87)
    kit.box(hall, '#b8b0a4', 5.3, 0.16, 2.5, 0, 0, -0.35)
    kit.box(hall, brick, 5, 1.5, 1.9, 0, 0.12, -0.45); kit.box(hall, stone, 5.06, 0.07, 1.96, 0, 0.82, -0.45); kit.box(hall, stone, 5.1, 0.07, 2, 0, 1.58, -0.45); kit.box(hall, snow, 4.96, 0.07, 1.86, 0, 1.65, -0.45)
    const arch = (p: T.Object3D, x: number, y: number, z: number, w: number, h: number, turn = 0, c: string | T.Material = kit.window) => {
      const g = kit.group(p, x, y, z); g.rotation.y = turn
      const shape = (k: number): [number, number][] => [[-w / 2 - k, 0], [w / 2 + k, 0], [w / 2 + k, h - w / 2], ...Array.from({ length: 7 }, (_, i): [number, number] => { const a = (i / 6) * Math.PI; return [Math.cos(a) * (w / 2 + k), h - w / 2 + Math.sin(a) * (w / 2 + k)] }), [-w / 2 - k, h - w / 2]]
      kit.cut(g, stone, shape(0.035), 0.05); kit.cut(g, c, shape(0), 0.075)
      return g
    }
    for (const s of [-1, 1]) {
      kit.box(hall, brick, 1.05, 1.85, 2.4, s * 2.15, 0.12, -0.4); kit.box(hall, stone, 1.13, 0.08, 2.48, s * 2.15, 1.95, -0.4); kit.box(hall, snow, 1, 0.09, 2.34, s * 2.15, 2.02, -0.4)
      for (const k of [-0.27, 0.27]) for (const y of [0.26, 1.05]) arch(hall, s * 2.15 + k, y, 0.81, 0.24, 0.58, 0, (k > 0) === (y > 1) ? kit.window : kit.windowOff)
      for (const k of [1.25, 1.52]) for (const y of [0.26, 1]) arch(hall, s * k, y, 0.51, 0.18, 0.46)
      for (let i = 0; i < 5; i++) for (const y of [0.26, 1.05]) arch(hall, s * 2.69, y, -1.3 + i * 0.45, 0.2, 0.52, Math.PI / 2, (i + (y > 1 ? 1 : 0)) % 3 ? kit.window : kit.windowOff)
    }
    const RZ = 0.55, RR = 1.18
    kit.disk(hall, '#b8b0a4', RR + 0.16, 0.12, 0, 0, RZ, RR + 0.12, 40); kit.disk(hall, brick, RR, 0.92, 0, 0.1, RZ, RR, 40); kit.disk(hall, stone, RR + 0.05, 0.08, 0, 0.98, RZ, RR + 0.05, 40)
    kit.disk(hall, '#a8433f', RR - 0.1, 0.03, 0, 1.06, RZ)
    for (let i = -4; i <= 4; i++) { const a = i * 0.34; arch(hall, Math.sin(a) * RR, 0.14, RZ + Math.cos(a) * RR, 0.27, 0.7, a, '#7a4a35') }
    const lid = kit.live(hall, 0, 1.06, RZ)
    kit.disk(lid, brick, RR, 0.95, 0, 0, 0, RR, 40); kit.disk(lid, stone, RR + 0.09, 0.09, 0, 0.92, 0, RR + 0.09, 40)
    for (let i = -4; i <= 4; i++) { const a = i * 0.34; arch(lid, Math.sin(a) * RR, 0.12, Math.cos(a) * RR, 0.25, 0.72, a) }
    kit.cone(lid, slate, RR + 0.04, 0.42, 0, 1.01, 0, 40); kit.cone(lid, snow, RR * 0.72, 0.31, 0, 1.15, 0, 40); kit.disk(lid, brick, 0.22, 0.25, 0, 1.3, 0, 0.22, 16); kit.disk(lid, slate, 0.27, 0.05, 0, 1.55, 0)
    const pole = kit.group(lid, 0, 1.58, 0); pole.rotation.y = 0.9; kit.flag(pole, 0, 0, 0, { h: 0.95 })
    const party = ['#c8372d', '#2f6fae', '#3f8f5b', '#e2a63c', '#7a4d8c', '#d9708a', '#24406e']
    const members = Array.from({ length: 13 }, (_, i) => {
      const back = i > 4, n = back ? 8 : 5, k = back ? i - 5 : i, a = (k / (n - 1) - 0.5) * 2.5, r = back ? 0.97 : 0.62, g = doll(hall, party[(i * 3) % 7], { hair: ['#6d4630', '#e0b04a', '#2b2024', '#b9b2a6'][i % 4], skirt: i % 3 === 0 })
      g.position.set(Math.sin(a) * r, 1.08, RZ + Math.cos(a) * r - 0.05); g.rotation.y = a + Math.PI
      const card = kit.live(g, 0.13, 0.5, 0); kit.rod(card, party[(i * 3) % 7], [-0.03, -0.2, 0], [0, 0, 0], 0.026); kit.box(card, i % 2 ? '#3fae5a' : '#e0402f', 0.2, 0.24, 0.03, 0.02, 0, 0)
      return { g, card, a, r }
    })
    const chair = doll(hall, '#2b2f45', { hair: '#cfc9bf' }); chair.position.set(0, 1.26, RZ + 0.1); kit.box(chair, '#7a4a2a', 0.5, 0.2, 0.3, 0, -0.19, 0); kit.box(chair, '#8a5a34', 0.44, 0.2, 0.1, 0, 0, 0.17)
    const gavel = kit.live(chair, 0.13, 0.36, 0.05); kit.rod(gavel, '#7a4a2a', [0, 0, 0], [0, 0.3, 0], 0.02); kit.box(gavel, '#7a4a2a', 0.12, 0.12, 0.22, 0, 0.26, 0)
    const bangs = [1.7, 5.4]
    act('storting', hall, {
      seconds: 8.5,
      cues: [[0.2, () => sound.glide(180, 520, { dur: 1.1, vol: 0.07 })], ...bangs.map((s): [number, () => void] => [s, () => { sound.note(43, { voice: 'wood', vol: 0.3, dur: 0.2 }); sound.note(43, { voice: 'wood', vol: 0.3, dur: 0.2, delay: 0.18 }) }]), ...Array.from({ length: 13 }, (_, i): [number, () => void] => [2.3 + i * 0.12, () => sound.note(60 + ((i * 5) % 12), { voice: 'wood', vol: 0.08, dur: 0.1 })]), [5.7, () => { sound.tune('67:.5 72:.5 76:1.5', { bpm: 240, voice: 'brass', vol: 0.08 }); sparks.burst(at(hall, 0, 1.8, RZ), { n: 40, colors: ['#ba1f33', '#ffffff', '#1d3a72'], up: 2.6 }) }], [7.75, () => sound.note(36, { voice: 'wood', vol: 0.3 })]],
      play(t) {
        const open = ramp(t, 0.2, 1.4) * (1 - ramp(t, 6.8, 7.75))
        lid.position.set(-0.5 * open, 1.06 + 2.3 * open + 0.05 * boing(t, 7.75, 18, 4), RZ - 1.5 * open); lid.rotation.x = -0.3 * open; lid.rotation.z = 0.12 * open * Math.sin(t * 2)
        const inside = t > 0.3 && t < 7.7
        chair.visible = inside; chair.scale.setScalar(1.05)
        gavel.rotation.x = bangs.reduce((s, b) => s + 1.3 * (hop(t, b - 0.22, b + 0.05) + hop(t, b + 0.02, b + 0.24)), 0) - 0.4
        members.forEach(({ g, card }, i) => {
          const up = ramp(t, 2.3 + i * 0.12, 2.5 + i * 0.12) * (1 - ramp(t, 5.4, 5.6))
          g.visible = inside; g.position.y = 1.08 + 0.16 * up + 0.22 * Math.abs(Math.sin(t * 9 + i)) * hold(t, 5.6, 5.8, 6.4, 6.7)
          size(card, up)
        })
      },
      focus: 0.42 * close, look: [0, 1.5, RZ],
    })
    // The slope, Løvebakken, and its two lions.
    for (const s of [-1, 1]) { const r = kit.path(hall, '#cbb9a0', [[s * 0.3, 2.7], [s * 1.2, 2.45], [s * 1.9, 1.6]], 0.42, { y: 0.06 }); r.name = 'ramp' }
    const pride = kit.live(root, PX - 2.4, 0, PZ), granite = '#a29d97', mane = '#857f79'
    const lion = (z: number) => {
      kit.box(pride, '#bdb6ab', 1.05, 0.3, 0.56, 0, 0, z); kit.box(pride, '#d3ccc0', 1.13, 0.05, 0.64, 0, 0.3, z)
      const g = kit.live(pride, 0, 0.35, z); g.rotation.y = Math.PI
      const b = kit.live(g)
      kit.ball(b, granite, 0.36, -0.08, 0.2, 0, 0.19, 0.2); kit.ball(b, granite, 0.2, -0.3, 0.18, 0, 0.19, 0.22); kit.ball(b, mane, 0.2, 0.16, 0.32, 0, 0.25, 0.22)
      for (const s of [-1, 1]) { kit.rod(b, granite, [0.12, 0.06, s * 0.13], [0.44, 0.05, s * 0.13], 0.055); kit.ball(b, granite, 0.07, 0.45, 0.05, s * 0.13, 0.055, 0.065); kit.rod(b, granite, [-0.35, 0.05, s * 0.2], [-0.08, 0.05, s * 0.22], 0.05) }
      const head = kit.live(b, 0.27, 0.5, 0)
      kit.ball(head, mane, 0.2, -0.05, 0, 0, 0.22, 0.22); kit.ball(head, granite, 0.145, 0.06, 0, 0); kit.ball(head, '#b7b2ac', 0.075, 0.17, -0.05, 0, 0.055, 0.085); kit.ball(head, '#4a4346', 0.026, 0.24, -0.02, 0)
      for (const s of [-1, 1]) { kit.ball(head, granite, 0.05, 0.06, 0.15, s * 0.12); kit.ball(head, '#2b2630', 0.02, 0.18, 0.05, s * 0.065) }
      for (let i = 0; i < 11; i++) { const a = (i / 11) * TAU; kit.ball(head, i % 2 ? '#6f6963' : '#7b756f', 0.075, 0.015, Math.cos(a) * 0.19, Math.sin(a) * 0.19, 0.08) }
      const tongue = kit.live(head, 0.22, -0.08, 0); kit.ball(tongue, '#e58a94', 0.06, 0.04, 0, 0, 0.018, 0.04)
      const jaw = kit.live(b, -0.45, 0.12, 0); kit.tube(jaw, granite, [[0, 0, 0], [-0.13, 0, 0.05], [-0.16, 0.12, 0.1]], 0.03); kit.ball(jaw, mane, 0.055, -0.16, 0.16, 0.11)
      return { g, b, head, tongue, tail: jaw }
    }
    const near = lion(1.55), far = lion(-1.55)
    const block = kit.live(pride, 0, 0.35, 1.55), lump = kit.mesh(block, new T.DodecahedronGeometry(0.52, 0), '#b3aea8', 0, 0.42, 0); lump.scale.set(1.05, 0.85, 0.72)
    const mason = kit.person(pride, 0, 0, 0, { coat: '#8f98a3', trousers: '#6f7782', hair: '#5a4030', size: 1.45 })
    kit.ball(mason.head, '#5a4030', 0.075, 0, 0.02, 0.035, 0.06, 0.06)
    for (const y of [0.2, 0.27]) kit.disk(mason.g, '#e9e6df', 0.1, 0.02, 0, y, 0, 0.09, 12)
    kit.rod(mason.armR, '#7a4a2a', [0.03, -0.15, 0], [0.03, -0.15, 0.17], 0.014); kit.box(mason.armR, '#4b5260', 0.08, 0.08, 0.13, 0.03, -0.19, 0.17); kit.rod(mason.armL, '#4b5260', [-0.03, -0.14, 0], [-0.03, -0.2, 0.17], 0.015)
    const iron = kit.live(pride); kit.ball(iron, '#34323c', 0.13, 0, 0.13, 0); const chain = kit.live(iron); for (let i = 0; i < 4; i++) kit.ring(chain, '#6b6a75', 0.035, 0.012, -0.12 - i * 0.055, 0.06, 0).rotation.y = i % 2 ? 1.5 : 0.2
    const pardon = kit.live(pride); kit.box(pardon, '#fff3d2', 0.52, 0.66, 0.02); kit.rod(pardon, '#d9b26a', [-0.29, 0, 0], [0.29, 0, 0], 0.04); kit.rod(pardon, '#d9b26a', [-0.29, 0.66, 0], [0.29, 0.66, 0], 0.04); for (let i = 0; i < 3; i++) kit.box(pardon, '#8a7660', 0.36 - i * 0.05, 0.025, 0.03, 0, 0.5 - i * 0.1, 0); kit.ball(pardon, '#c8202f', 0.07, 0.1, 0.13, 0.02, 0.07, 0.02); kit.cut(pardon, '#d9a53c', [[-0.1, 0], [0.1, 0], [0.13, 0.12], [0.05, 0.06], [0, 0.14], [-0.05, 0.06], [-0.13, 0.12]], 0.04, 0, 0.72, 0)
    pardon.rotation.y = -0.45
    const chips = [1.4, 1.95, 2.5, 3.05]
    secret('lions', pride, {
      seconds: 9,
      cues: [[0.3, () => sound.hiss({ from: 300, to: 120, dur: 0.6, vol: 0.2 })], ...chips.map((s, i): [number, () => void] => [s, () => { sound.note(84 + i * 2, { voice: 'glass', vol: 0.14, dur: 0.12 }); sparks.burst(at(block, -0.35, 0.5, 0.25), { n: 14, colors: ['#b3aea8', '#d3ccc0', '#8f8a84'], up: 1.8, speed: 1.4 }) }]), [3.2, () => { sound.glide(150, 80, { dur: 0.7, type: 'sawtooth', vol: 0.1 }); sparks.burst(at(block, 0, 0.5, 0), { n: 30, colors: ['#d3ccc0', '#ffffff'] }) }], [4.4, () => sound.hiss({ from: 900, to: 1500, dur: 0.4, vol: 0.07 })], [5.2, () => sound.tune('67:.5 67:.5 72:2', { bpm: 260, voice: 'brass', vol: 0.09 })], [6.2, () => { sound.tune('88 91', { bpm: 400, voice: 'glass' }); sparks.burst(at(iron, 0, 0.2, 0), { n: 14, colors: ['#ffe27a', '#6b6a75'] }) }], [6.6, () => sound.tune('72:.5 74:.5 76:.5 79:.5 84', { bpm: 300, voice: 'wood', vol: 0.1 })]],
      play(t) {
        const hits = chips.filter((s) => t > s).length, raw = t > 0.35 && t < 3.2
        size(block, raw ? pop(part(t, 0.35, 0.65)) * (1.12 - hits * 0.08) : 0); block.rotation.y = hits * 0.25
        near.g.scale.setScalar(raw ? 0.01 : 1 + 0.16 * boing(t, 3.2, 16, 4)); near.g.visible = !raw
        const lick = hold(t, 4.1, 4.5, 5, 5.3), away = ramp(t, 6.5, 8.6)
        near.head.rotation.y = 0.75 * lick; near.head.rotation.z = -0.25 * lick * Math.abs(Math.sin(t * 6)) + 0.35 * hold(t, 7, 7.3, 8.2, 8.6); near.head.position.x = 0.27 + 0.1 * lick
        size(near.tongue, lick); size(far.tongue, 0); far.head.rotation.y = -0.6 * hold(t, 3.4, 3.8, 8, 8.6)
        near.tail.rotation.x = 0.5 * Math.sin(t * 7) * hold(t, 3.4, 3.7, 8.2, 8.7)
        // He stands on the camera's side of the lion, turned a little so you can see his work.
        size(mason.g, 1.45 * pop(part(t, 0.4, 0.8)) * (1 - ramp(t, 8.3, 8.7)))
        mason.g.position.set(-0.75 - 1.1 * away, 0.35 * Math.abs(Math.sin(t * 8)) * hold(t, 6.5, 6.7, 8.2, 8.5), 2 + 2.3 * away)
        mason.g.rotation.y = lerp(lerp(2.1, -0.6, ramp(t, 5.1, 5.5)), -0.45, away)
        const swing = t < 3.2 ? Math.max(...chips.map((s) => hop(t, s - 0.4, s + 0.04)), 0) : 0
        const joy = ramp(t, 6.2, 6.6)
        mason.armR.rotation.set(-0.9 - 1.5 * swing + 0.9 * ramp(t, 3.3, 3.6), 0, 2.7 * joy); mason.armL.rotation.set(-1.1 + 1.1 * ramp(t, 3.3, 3.6), 0, -2.7 * joy)
        mason.legL.rotation.x = 0.8 * Math.sin(t * 14) * hold(t, 6.5, 6.7, 8.2, 8.5); mason.legR.rotation.x = -mason.legL.rotation.x
        size(iron, pop(part(t, 0.5, 0.9)) * (1 - ramp(t, 8.1, 8.6))); const fly = part(t, 6.2, 7)
        iron.position.set(-0.4 + 0.5 * fly, 1.1 * 4 * fly * (1 - fly), 2.35 + 0.5 * fly); iron.rotation.z = -6 * fly
        size(pardon, pop(part(t, 5.1, 5.5)) * (1 - ramp(t, 7.9, 8.4)) * 1.25); pardon.position.set(-0.25, 1.2 - 0.05 * Math.sin(t * 3), 1.9)
      },
      idle(t) { near.tail.rotation.x = 0.6 * Math.max(0, Math.sin(t * 1.3)) * Math.sin(t * 6); far.tail.rotation.x = 0.6 * Math.max(0, Math.sin(t * 1.3 + 2)) * Math.sin(t * 6) },
      focus: 0.24 * close, look: [-0.3, 1.65, 1.6], photo: 4.8,
    })

    // ---------- the Grand Hotel ----------
    const GX = real(59.9141, 10.7395)[0], GZ = -0.8, FRONT = GZ + 0.85
    const grand = kit.live(root, GX, 0, GZ), cream = '#f3e8d6'
    kit.box(grand, cream, 3.7, 2.35, 1.7); kit.box(grand, '#d9cbb4', 3.76, 0.62, 1.76)
    for (const y of [0.62, 2.32]) kit.box(grand, '#ffffff', 3.84, 0.06, 1.84, 0, y, 0)
    const roof = kit.cut(grand, '#6b7780', [[-0.85, 0], [0.85, 0], [0.45, 0.55], [-0.45, 0.55]], 3.6, 0, 2.38, 0); roof.rotation.y = Math.PI / 2; kit.box(grand, snow, 3.5, 0.06, 0.86, 0, 2.92, 0)
    for (let i = 0; i < 9; i++) for (let f = 0; f < 3; f++) { const x = -1.6 + i * 0.4; if (f === 0 && i === 4) continue; kit.box(grand, '#ffffff', 0.2, 0.42, 0.03, x, 0.78 + f * 0.53, 0.85); kit.box(grand, dice(i, f) > 0.3 ? kit.window : kit.windowOff, 0.15, 0.36, 0.05, x, 0.81 + f * 0.53, 0.85) }
    for (let i = 0; i < 4; i++) for (let f = 0; f < 3; f++) kit.box(grand, dice(i, f + 5) > 0.3 ? kit.window : kit.windowOff, 0.05, 0.36, 0.15, -1.85, 0.81 + f * 0.53, -0.6 + i * 0.4)
    for (const x of [-1.2, 0, 1.2]) { kit.box(grand, cream, 0.42, 0.42, 0.3, x, 2.38, 0.6); kit.cut(grand, '#6b7780', [[-0.27, 0], [0.27, 0], [0, 0.24]], 0.4, x, 2.8, 0.6); kit.box(grand, kit.window, 0.18, 0.26, 0.04, x, 2.44, 0.76) }
    // The round corner tower, with its clock.
    kit.disk(grand, cream, 0.4, 2.75, -1.75, 0, 0.72, 0.4, 20); kit.disk(grand, '#ffffff', 0.45, 0.06, -1.75, 2.72, 0.72); kit.lathe(grand, '#5f8a80', [[0.42, 0], [0.4, 0.18], [0.24, 0.42], [0.1, 0.5], [0.09, 0.7], [0, 0.95]], -1.75, 2.78, 0.72)
    for (let f = 0; f < 3; f++) for (const a of [-1.2, -0.4, 0.4]) { const w = kit.box(grand, kit.window, 0.15, 0.36, 0.04, -1.75 + Math.sin(a) * 0.4, 0.81 + f * 0.53, 0.72 + Math.cos(a) * 0.4); w.rotation.y = a }
    kit.sign(grand, 'GRAND HOTEL', 0.3, 0.45, 3.13, 0.44, { bg: '#24304a', ink: '#ffe2a0' }); kit.flag(grand, 1.6, 2.95, 0.1, { h: 0.9 })
    for (const x of [-1.05, -0.45]) { kit.box(grand, kit.window, 0.46, 0.4, 0.04, x, 0.1, 0.88); kit.box(grand, '#8a2432', 0.52, 0.06, 0.24, x, 0.53, 0.98) }
    for (const x of [0.62, 1.2, 1.62]) kit.box(grand, kit.window, 0.3, 0.4, 0.04, x, 0.1, 0.88)
    kit.box(grand, '#5a2f2a', 0.36, 0.5, 0.05, 0.08, 0, 0.88)
    // The balcony.
    const BY = 0.72; kit.box(grand, '#ffffff', 0.95, 0.07, 0.42, 0, BY, 1.05); kit.box(grand, kit.window, 0.3, 0.52, 0.05, 0, BY + 0.06, 0.85)
    for (let i = 0; i < 8; i++) kit.rod(grand, '#d9a53c', [-0.42 + i * 0.12, BY + 0.06, 1.24], [-0.42 + i * 0.12, BY + 0.24, 1.24], 0.012); kit.rod(grand, '#d9a53c', [-0.46, BY + 0.25, 1.24], [0.46, BY + 0.25, 1.24], 0.018)
    const laureate = kit.person(grand, 0, BY + 0.07, 1.02, { coat: '#d9791f', skin: '#8a5a3c', hair: '#d9d5cf', size: 1.35 }); kit.cone(laureate.g, '#d9791f', 0.16, 0.26, 0, 0.02, 0)
    const medal = kit.live(laureate.g, 0, 0.27, 0.1); kit.disk(medal, '#ffd24a', 0.05, 0.02).rotation.x = Math.PI / 2
    const dove = kit.gull(grand, 0, 0, 0, 1.5), torchlit = kit.lit('#ffb347')
    kit.halo(laureate.g, '#ffe0a0', 1.6, 0, 0.3, 0.2, { strength: 0.35 })
    const marchers = Array.from({ length: 13 }, (_, i) => {
      const g = doll(root, ['#c8553d', '#2f6fae', '#e2a63c', '#3f8f5b', '#7a4d8c', '#d9708a', '#e9e2d3'][i % 7], { hat: i % 2 ? ['#c8202f', '#24406e', '#ffffff'][i % 3] : '', hair: ['#6d4630', '#e0b04a', '#2b2024'][i % 3], skirt: i % 4 === 0, skin: ['#f0c09a', '#8a5a3c', '#f0c09a', '#d9a06a'][i % 4] })
      const torch = kit.live(g, 0.13, 0.3, 0.06); kit.rod(torch, '#7a4a2a', [0, -0.05, 0], [0, 0.32, 0], 0.02); const fire = kit.live(torch, 0, 0.3, 0); kit.cone(fire, torchlit, 0.055, 0.2, 0, 0, 0, 7); kit.halo(fire, '#ff9a3c', 0.85, 0, 0.1, 0, { strength: 0.55, always: true })
      const row = i < 6 ? 0 : 1, k = row ? i - 6 : i, spotX = GX + (k - (row ? 3 : 2.5)) * 0.48, spotZ = FRONT + 1.35 + row * 0.5
      return { g, torch, fire, from: GX - 9.8 - i * 0.42, x: spotX, z: spotZ }
    })
    act('grand', grand, {
      seconds: 11,
      cues: [...Array.from({ length: 9 }, (_, i): [number, () => void] => [0.2 + i * 0.5, () => sound.hiss({ from: 500, to: 300, dur: 0.12, vol: 0.06 })]), [0.4, () => sound.tune('60:2 64:1 67:2 65:1 64:2 62:1 60:3', { bpm: 170, voice: 'organ', vol: 0.09 })], [5.3, () => sound.tune('72:.5 76:.5 79:.5 84:2', { bpm: 200, voice: 'bell', vol: 0.12 })], [6.2, () => { sound.hiss({ from: 1500, to: 2500, dur: 1.8, vol: 0.1 }); sparks.burst(at(grand, 0, 2, 1.2), { n: 40, colors: ['#ffd76a', '#ffffff', '#ffb347'], up: 1.6, gravity: 1.2, life: 2 }) }], [7, () => sound.tune('79 81 83 86:2', { bpm: 280, voice: 'glass' })]],
      play(t) {
        marchers.forEach(({ g, torch, fire, from, x, z }, i) => {
          const s = 0.1 + i * 0.12, k = part(t, s, s + 4.1 + 0.05 * i), e = 1 - (1 - k) ** 1.4
          g.visible = t > 0.05 && t < 10.9
          g.position.set(lerp(from + 1.5, x, e), 0.05 + 0.05 * Math.abs(Math.sin(t * 8 + i)) * (k < 1 ? 1 : 0) + 0.12 * Math.abs(Math.sin(t * 7 + i)) * hold(t, 6.1, 6.4, 8.6, 9), lerp(KJ - 0.25 + (i % 3) * 0.3, z, ramp(k, 0.55, 1)))
          g.rotation.y = lerp(Math.PI / 2, Math.PI, ramp(k, 0.85, 1)); size(g, 1.2 * part(t, 0.02, 0.4) * (1 - ramp(t, 10.2, 10.8)))
          torch.position.y = 0.3 + 0.16 * hold(t, 5.8, 6.2, 9, 9.6); fire.scale.set(1, 1 + 0.25 * Math.sin(t * 17 + i * 2), 1)
        })
        const out = hold(t, 4.9, 5.4, 9.6, 10.2)
        laureate.g.visible = out > 0.01; laureate.g.scale.setScalar(1.35); laureate.g.position.z = lerp(0.7, 1.05, out)
        laureate.armR.rotation.z = hold(t, 5.6, 5.9, 9.2, 9.6) * (2.5 + 0.35 * Math.sin(t * 9)); laureate.armL.rotation.z = -hold(t, 6.4, 6.8, 7.6, 8) * 2.3
        const f = part(t, 6.8, 10); dove.visible = f > 0 && f < 1; dove.position.set(-0.1 - 3.6 * f + 0.4 * Math.sin(f * 9), 1.5 + 2.6 * f, 1.4 + 1.6 * f); dove.rotation.y = Math.PI + 0.5; dove.scale.setScalar(1.5 * Math.min(1, f * 8, (1 - f) * 8) + 0.01); dove.flap(t * 14)
      },
      focus: 0.42 * close, look: [-0.4, 0.8, 1.4],
    })

    // ---------- the painting in the café ----------
    const cafe = kit.live(root, GX - 0.75, 0, FRONT + 0.06), frame = kit.live(cafe)
    const gold = '#d9a53c'
    // At rest it is a small picture in the café window; in the show it is as large as the real one feels.
    kit.box(frame, gold, 1.5, 0.92, 0.06); kit.box(frame, '#7d3b32', 1.36, 0.78, 0.07, 0, 0.07, 0); kit.box(frame, '#4a2b2a', 1.36, 0.2, 0.08, 0, 0.07, 0); kit.box(frame, '#e8c98a', 0.34, 0.42, 0.075, 0.42, 0.4, 0); kit.box(frame, '#9fc0cf', 0.28, 0.36, 0.08, 0.42, 0.43, 0)
    const sitters = ([[-0.5, '#26283a', '#2b2024', true, false], [-0.17, '#5a6b4a', '#8a4a2a', false, true], [0.17, '#8a2f3c', '#c98a3c', false, false], [0.5, '#33405a', '#b9b2a6', true, true]] as [number, string, string, boolean, boolean][]).map(([x, coat, hair, tall, beard], i) => {
      const g = kit.live(frame, x, 0.2, 0.05)
      kit.ball(g, coat, 0.15, 0, 0.06, 0, 0.17, 0.035); kit.ball(g, '#f0c9a4', 0.08, 0, 0.3, 0.02, 0.09, 0.035); kit.ball(g, hair, 0.085, 0, 0.35, 0.01, 0.055, 0.035)
      if (beard) kit.ball(g, hair, 0.065, 0, 0.245, 0.035, 0.065, 0.03)
      if (tall) { kit.box(g, '#1d1a26', 0.12, 0.13, 0.05, 0, 0.38, 0.01); kit.box(g, '#1d1a26', 0.2, 0.02, 0.06, 0, 0.375, 0.01) }
      for (const s of [-1, 1]) kit.ball(g, '#241d2b', 0.011, s * 0.03, 0.31, 0.055)
      const arm = kit.live(g, 0.11, 0.12, 0.05); kit.rod(arm, coat, [0, 0, 0], [0.03, 0.13, 0.02], 0.028); kit.ball(arm, '#f0c9a4', 0.028, 0.03, 0.15, 0.02); kit.disk(arm, ['#e2a63c', '#b3203a', '#5fae6a', '#e2a63c'][i], 0.03, 0.07, 0.03, 0.17, 0.02, 0.035, 8)
      return { g, arm }
    })
    // The table outside, and a guest who only looked away for a second.
    kit.disk(root, '#f3efe6', 0.27, 0.035, GX - 0.75, 0.34, FRONT + 0.95); kit.rod(root, '#4a3a34', [GX - 0.75, 0, FRONT + 0.95], [GX - 0.75, 0.34, FRONT + 0.95], 0.03)
    const guest = kit.person(cafe, 0.45, 0, 0.98, { coat: '#3f8f8b', hat: '#e2a63c', size: 1.2, turn: -1.2 }), cake = kit.live(cafe, -0.02, 0.39, 0.9)
    kit.disk(cake, '#ffffff', 0.13, 0.015); kit.cut(cake, '#f3d9a0', [[-0.09, 0], [0.09, 0], [0.09, 0.11], [-0.09, 0.11]], 0.11, 0, 0.015, 0); kit.box(cake, '#d9506a', 0.19, 0.03, 0.12, 0, 0.12, 0); kit.ball(cake, '#c8202f', 0.03, 0, 0.17, 0)
    const reach = kit.live(cafe); kit.rod(reach, '#8a2f3c', [0, 0, 0], [0, 0, 1], 0.05); kit.ball(reach, '#f0c9a4', 0.075, 0, 0, 1.02)
    secret('mural', cafe, {
      seconds: 9.5,
      cues: [[0.2, () => sound.tune('60 64 67 71 74:2', { bpm: 320, voice: 'wood', vol: 0.12 })], [1.7, () => sound.tune('76:.67 74:.33 72:.67 71:.33 72 67 69:.67 71:.33 72:2', { bpm: 170, voice: 'brass', vol: 0.06 })], [2.6, () => sound.tune('91 95', { bpm: 420, voice: 'glass', vol: 0.12 })], [4.6, () => sound.glide(300, 900, { dur: 0.6, vol: 0.06 })], [6, () => { sound.hiss({ from: 1500, to: 700, dur: 0.25, vol: 0.13 }); sparks.burst(at(frame, 0.17, 0.5, 0.2), { n: 14, colors: ['#f3d9a0', '#d9506a'] }) }], [6.8, () => sound.tune('55 54:2', { bpm: 260, voice: 'wood', vol: 0.12 })], [8.2, () => sound.tune('74 71 67', { bpm: 340, voice: 'wood', vol: 0.1 })]],
      play(t) {
        const k = pop(part(t, 0.2, 0.9)) * (1 - ramp(t, 8.2, 8.9)), sc = lerp(0.27, 1.5, k)
        frame.scale.setScalar(sc); frame.position.set(0.3 - 0.45 * k, lerp(0.2, 0.62, k), 0.02 + 0.2 * k); frame.rotation.set(-0.08 * k, -0.35 * k, 0)
        const toast = hold(t, 2.1, 2.6, 3.4, 3.8), steal = hold(t, 4.4, 5, 5.2, 5.8), gone = t > 5.02
        sitters.forEach(({ g, arm }, i) => { g.rotation.z = 0.07 * Math.sin(t * 5 + i * 1.7) * hold(t, 1, 1.4, 7.8, 8.2) - (i < 2 ? 0.12 : -0.12) * toast; arm.rotation.z = 0.5 * toast * (i < 2 ? -1 : 1); arm.position.y = 0.12 + 0.13 * toast; g.position.y = 0.2 + 0.03 * Math.abs(Math.sin(t * 14)) * hold(t, 6.4, 6.6, 7.6, 7.9) })
        // An arm comes out of the picture.
        const from = new T.Vector3(0.05, 0.98, 0.35), to = new T.Vector3(-0.02, 0.5, 0.86), len = from.distanceTo(to) * steal
        reach.visible = steal > 0.02; reach.position.copy(from); reach.scale.set(1, 1, Math.max(0.01, len)); reach.rotation.set(Math.atan2(from.y - to.y, to.z - from.z), 0, 0)
        const c = part(t, 5.05, 5.9); cake.position.set(lerp(-0.02, 0.05, c), 0.39 + 0.6 * c, lerp(0.9, 0.35, c)); cake.visible = !gone || t < 6 || t > 8.9; if (t > 8.9) cake.position.set(-0.02, 0.39, 0.9)
        guest.g.rotation.y = lerp(lerp(-1.2, 0.9, hold(t, 3.6, 4.2, 5.8, 6.4)), -2.5, hold(t, 6.6, 7, 8.4, 9.1))
        guest.armL.rotation.z = -1.9 * hold(t, 6.7, 7, 8, 8.5); guest.armR.rotation.z = -guest.armL.rotation.z; guest.g.position.y = 0.12 * hop(t, 6.6, 6.95)
      },
      focus: 0.24 * close, look: [0.1, 1.75, 0.5], photo: 5.1,
    })

    // ---------- the Freia clock ----------
    const FX = real(59.9127, 10.7428)[0] - 1.1, FZ = -0.35, egg = kit.live(root, FX, 0, FZ)
    kit.block(egg, '#c9836a', 2.3, 2.5, 1.7, 0, 0, { roof: snow, floors: 5 }); kit.box(egg, '#33405a', 2.2, 0.1, 0.3, 0, 0.5, 0.95)
    const board = kit.live(egg, 0, 2.6, 0.45); board.rotation.y = -0.62
    for (const x of [-1, -0.35, 0.35, 1]) kit.rod(board, '#4b5260', [x, 0, -0.1], [x, 0.75, -0.02], 0.025)
    kit.box(board, '#2a2230', 2.5, 0.78, 0.1, 0, 0.18, 0); kit.disk(board, '#2a2230', 0.6, 0.12, 0, 1.36, -0.06, 0.6, 32).rotation.x = Math.PI / 2
    const red = kit.glow('#ff4a38', '#e8503c', 1.9), face = kit.glow('#fff0c4', '#fff6e0', 1.1)
    const strokes: Record<string, [number, number, number, number][]> = { F: [[-1, 0, -1, 2], [-1, 2, 0.7, 2], [-1, 1.05, 0.4, 1.05]], R: [[-1, 0, -1, 2], [-1, 2, 0.6, 2], [0.7, 2, 0.7, 1], [-1, 1, 0.6, 1], [-0.1, 1, 0.8, 0]], E: [[-1, 0, -1, 2], [-1, 2, 0.8, 2], [-1, 1, 0.5, 1], [-1, 0, 0.8, 0]], I: [[0, 0, 0, 2]], A: [[-0.9, 0, 0, 2], [0, 2, 0.9, 0], [-0.5, 0.75, 0.5, 0.75]] }
    const letters = [...'FREIA'].map((c, i) => {
      const x = [-0.96, -0.47, 0.02, 0.4, 0.82][i], on = kit.live(board, x, 0.32, 0.08), draw = (g: T.Object3D, m: string | T.Material, r: number) => { for (const [a, b, d, e] of strokes[c]) kit.rod(g, m, [a * 0.155, b * 0.25, 0], [d * 0.155, e * 0.25, 0], r) }
      draw(on, red, 0.045); const off = kit.group(board, x, 0.32, 0.055); draw(off, '#6a4a50', 0.035)
      return on
    })
    const dial = kit.live(board, 0, 1.36, 0.06); { const d = kit.disk(dial, face, 0.5, 0.03, 0, 0, 0, 0.5, 32); d.rotation.x = Math.PI / 2; kit.ring(dial, red, 0.55, 0.045, 0, 0, 0.02); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; kit.ball(dial, '#4a2430', 0.028, Math.sin(a) * 0.41, Math.cos(a) * 0.41, 0.035) } }
    const dead = kit.group(board, 0, 1.36, 0.04); kit.disk(dead, '#7d7478', 0.5, 0.03, 0, 0, 0, 0.5, 32).rotation.x = Math.PI / 2
    const hands = kit.live(board, 0, 1.36, 0.12), big = kit.live(hands), small = kit.live(hands); kit.box(big, '#33202b', 0.045, 0.4, 0.02); kit.box(small, '#33202b', 0.06, 0.27, 0.02)
    const shine = kit.live(board, 0, 0.9, 0.3); kit.halo(shine, '#ff6a4a', 4.2, 0, 0, 0, { strength: 0.5 })
    const past = kit.live(egg), folk = ([[-1.75, 1.75, '#6a5f94', { topper: true }], [-1.15, 2, '#d0566a', { skirt: true, hair: '#c98a3c' }], [-0.6, 1.7, '#6f9068', { topper: true, hair: '#b9b2a6' }], [-1.5, 2.45, '#86a4e0', { skirt: true }]] as [number, number, string, object][]).map(([x, z, c, look]) => { const g = doll(past, c, look); g.position.set(x, 0.05, z); g.rotation.y = 2.7; return { g, z } })
    const lighter = kit.person(past, 0, 0.05, 2, { coat: '#8f86a8', hair: '#8a7a6a', size: 1.35 }), wick = kit.live(lighter.armR, 0.03, -0.15, 0); kit.disk(lighter.head, '#2b2733', 0.11, 0.05, 0, 0.12, 0.02)
    kit.rod(wick, '#7a5a42', [0, -0.25, 0], [0, 0.95, 0], 0.018); const flame = kit.live(wick, 0, 0.95, 0); kit.cone(flame, torchlit, 0.05, 0.16); kit.halo(flame, '#ffb347', 0.9, 0, 0.08, 0, { always: true, strength: 0.6 })
    const on = [2.4, 2.8, 3.2, 3.6, 4]
    const glare = kit.live(past, -0.9, 0.9, 2.6); kit.halo(glare, '#ff9a6a', 3.2, 0, 0, 0, { always: true, strength: 0.3 })
    let ticking = 1.35
    const tell = (h: number) => { big.rotation.z = -h * TAU; small.rotation.z = (-h * TAU) / 12 }
    secret('neon', board, {
      seconds: 9.5, when: 'night', otherwise: 'A fine clock, and a fine sign. It was built to be looked at in the dark, though.',
      cues: [[0.3, () => sound.glide(500, 60, { dur: 0.8, type: 'triangle', vol: 0.12 })], ...[0.8, 1, 1.2, 1.4, 1.6, 1.8].map((s): [number, () => void] => [s, () => sound.note(91, { voice: 'wood', vol: 0.09, dur: 0.05 })]), ...on.map((s, i): [number, () => void] => [s, () => { sound.note([60, 64, 67, 71, 72][i], { voice: 'glass', vol: 0.16 }); sparks.burst(letters[i].getWorldPosition(new T.Vector3()).add(new T.Vector3(0, 0.3, 0.2)), { n: 10, colors: ['#ff8a6a', '#ffe27a'], up: 0.9, speed: 0.8 }) }]), [4.6, () => { sound.tune('72:.5 76:.5 79:.5 84:2', { bpm: 240, voice: 'bell', vol: 0.14 }); sparks.burst(at(dial, 0, 0, 0.2), { n: 40, colors: ['#ffe27a', '#ffffff', '#ff6a4a'], up: 1.8 }) }], [6.6, () => sound.glide(700, 200, { dur: 0.6, vol: 0.08 })]],
      play(t) {
        const show = t > 0.3 && t < 9.4
        letters.forEach((g, i) => { g.visible = !show || t > on[i]; g.scale.setScalar(1 + 0.3 * boing(t, on[i], 14, 4) * (show ? 1 : 0)) })
        dial.visible = shine.visible = !show || t > 4.6; dial.scale.setScalar(show ? 1 + 0.2 * boing(t, 4.6, 14, 4) : 1); shine.scale.setScalar(1 + 0.4 * hold(t, 4.6, 5, 7, 8))
        tell(ticking - 5 * ramp(t, 0.6, 2.2) + 5 * ramp(t, 8.2, 9.3))
        const here = hold(t, 0.7, 1.3, 8.7, 9.3)
        folk.forEach(({ g, z }, i) => { size(g, 1.5 * here); g.position.set(g.position.x, 0.05 + 0.3 * hop(t, 4.6 + i * 0.07, 5.1 + i * 0.07) + 0.07 * Math.abs(Math.sin(t * 8 + i)) * hold(t, 5.4, 5.6, 7.5, 8), z); g.rotation.x = -0.22 * hold(t, 2.4, 2.7, 8, 8.4) })
        size(glare, hold(t, 4.5, 4.8, 8.4, 9))
        // The man who lights the gas lamps sees where this is going.
        size(lighter.g, 1.6 * here); lighter.g.position.set(lerp(0.9, 0, ramp(t, 1, 2.6)), 0.05, 2.1); lighter.g.rotation.y = lerp(-1.4, lerp(2.7, -0.5, ramp(t, 5.8, 6.3)), ramp(t, 2.4, 2.8)); lighter.walk(t * 9, 0.6 * (1 - ramp(t, 2.3, 2.6)))
        lighter.armR.rotation.x = lerp(-0.1, -0.9, ramp(t, 6, 6.6)); lighter.head.rotation.x = -0.4 * hold(t, 2.8, 3.1, 5.6, 6) + 0.45 * hold(t, 6.7, 7.1, 8.8, 9.2)
        size(flame, t < 6.6 ? 1 + 0.12 * Math.sin(t * 15) : 1 - ramp(t, 6.6, 7))
      },
      idle(t) { tell(ticking = 1.35 + t / 60) },
      focus: 0.38 * close, look: [-0.4, 0.7, 0.8], photo: 5,
    })

    // ---------- the City Hall ----------
    const rad = kit.live(root, -8.3, 0, 12.1), tegl = '#a5563f', tegl2 = '#8f4836'
    // The square in front is to the north; to the south it looks at the harbour.
    kit.disk(root, '#d6cdbf', 1.7, 0.03, -8.4, 0, 10.6, 1.7, 32); kit.box(root, '#cfc6b8', 6.6, 0.05, 1.5, -7.4, 0, 13.3)
    kit.area(root, kit.water('#4f86a3', '#bfe0ea'), [[-10.9, 14.15], [1.4, 14.15], [1.4, 17.6], ...Array.from({ length: 14 }, (_, i): [number, number] => { const x = 3.4 - (17.9 * i) / 13; return [x, 2 + Math.sqrt(19.95 ** 2 - (x / 1.19) ** 2)] })], { h: 0.035, soft: false }); kit.box(root, '#b9b2a6', 12.4, 0.12, 0.14, -4.75, 0, 14.1); kit.box(root, '#b9b2a6', 0.14, 0.12, 3.3, 1.38, 0, 15.75)
    kit.box(rad, '#b8b0a4', 3.5, 0.1, 2.9, 0, 0, -0.1); kit.box(rad, tegl, 2.1, 1.25, 1.1, 0, 0.1, 0.6); kit.box(rad, tegl, 1.5, 1.5, 0.7, 0, 0.1, -0.2); kit.box(rad, snow, 2.04, 0.06, 1.04, 0, 1.35, 0.6); kit.box(rad, '#e9dcc6', 2.16, 0.05, 1.16, 0, 1.28, 0.6)
    for (let i = 0; i < 6; i++) { kit.box(rad, '#e9dcc6', 0.2, 0.74, 0.03, -0.8 + i * 0.32, 0.34, 1.15); kit.box(rad, kit.window, 0.15, 0.68, 0.05, -0.8 + i * 0.32, 0.37, 1.15) }
    for (const s of [-1, 1]) { kit.box(rad, tegl2, 0.55, 0.9, 1.1, s * 1.3, 0.1, -1); kit.box(rad, snow, 0.5, 0.06, 1.05, s * 1.3, 1, -1); for (let i = 0; i < 3; i++) for (const y of [0.25, 0.62]) for (const w of [-1, 1]) kit.box(rad, (i + (y > 0.5 ? 1 : 0)) % 3 ? kit.window : kit.windowOff, 0.04, 0.22, 0.16, s * 1.3 + w * 0.27, y, -1.35 + i * 0.35) }
    kit.disk(rad, '#24406e', 0.3, 0.04, 0, 1.15, -0.55, 0.3, 28).rotation.x = Math.PI / 2; kit.ring(rad, '#e2b04a', 0.3, 0.03, 0, 1.15, -0.58); kit.rod(rad, '#e2b04a', [0, 1.15, -0.61], [0.12, 1.32, -0.61], 0.016) // the clock of the stars, over the door
    // Two towers. Each goes a good way into the ground, for when it wants to stand on its toes.
    const towers = [-1, 1].map((s) => {
      const g = kit.live(rad, s * 1.28, 0, 0.05), h = s > 0 ? 3.45 : 3.3; kit.box(g, tegl, 0.95, h + 1.3, 0.95, 0, -1.3, 0); kit.box(g, tegl2, 1.01, 0.12, 1.01, 0, h - 0.12, 0); kit.box(g, snow, 0.9, 0.05, 0.9, 0, h, 0)
      for (let f = 0; f < 7; f++) for (const u of [-0.27, 0, 0.27]) { const w = () => (dice(f, u * 10 + s) > 0.35 ? kit.window : kit.windowOff), y = 0.35 + f * 0.33; if (s < 0 || f < 5) kit.box(g, w(), 0.12, 0.2, 0.03, u, y, 0.475); kit.box(g, w(), 0.12, 0.2, 0.03, u, y, -0.475); for (const q of [-1, 1]) kit.box(g, w(), 0.03, 0.2, 0.12, q * 0.475, y, u) }
      if (s > 0) { kit.disk(g, kit.glow('#fff0c4', '#f7efdc'), 0.36, 0.04, 0, 2.3, 0.48, 0.36, 32).rotation.x = Math.PI / 2; kit.ring(g, '#e2b04a', 0.36, 0.03, 0, 2.3, 0.51); kit.rod(g, '#33202b', [0, 2.3, 0.54], [0, 2.56, 0.54], 0.02); kit.rod(g, '#33202b', [0, 2.3, 0.54], [0.15, 2.22, 0.54], 0.024) }
      const eyes = kit.live(g, 0, h - 0.42, 0.5); for (const q of [-1, 1]) { kit.ball(eyes, '#ffffff', 0.14, q * 0.19, 0, 0, 0.15, 0.06); kit.ball(eyes, '#241d2b', 0.06, q * 0.19 - s * 0.05, 0.02, 0.05, 0.07, 0.03) }
      const tape = kit.live(g, s * 0.36, 0, 0.56), end = kit.live(g, 0, h + 0.1, 0.1); kit.box(tape, '#ffd447', 0.12, h, 0.02); for (let i = 1; i < 16; i++) kit.box(tape, '#33202b', i % 5 ? 0.06 : 0.11, 0.014, 0.03, 0, (i * h) / 16, 0); kit.sign(end, s > 0 ? '66 m' : '63 m', 0.52, 0, 0.32, 0, s > 0 ? { bg: '#ffd447' } : {}); end.rotation.y = -0.45
      return { g, eyes, tape, end, s }
    })
    const jumps = [[1.3, 2.9], [2.1, 3.7]], taller = [0.35, 0.65, 0.95, 1.25]
    act('cityhall', rad, {
      seconds: 10,
      cues: [[0.3, () => sound.tune('60 67', { bpm: 300, voice: 'bell', vol: 0.1 })], ...[1.3, 2.1, 2.9, 3.7].map((s, i): [number, () => void] => [s, () => sound.glide(160 + i * 50, 320 + i * 90, { dur: 0.45, type: 'triangle', vol: 0.1 })]), [5.1, () => { sound.note(31, { voice: 'wood', vol: 0.34 }); sparks.burst(at(rad, 0, 0.2, 1.4), { n: 40, colors: ['#ffffff', '#e6edf1'], up: 1.6 }) }], [5.5, () => sound.glide(700, 1400, { dur: 0.8, vol: 0.05 })], [6.6, () => sound.note(67, { voice: 'bell', vol: 0.15 })], [7.2, () => { sound.tune('72:.5 76:.5 79:.5 84:2', { bpm: 260, voice: 'bell', vol: 0.14 }); sparks.burst(at(rad, 1.3, 3.8, 0.3), { n: 40, colors: ['#ffd447', '#ffffff', '#c8202f'], up: 2 }) }]],
      play(t) {
        const down = 1 - part(t, 4.8, 5.1) ** 2, toes = hold(t, 1.5, 3.9, 4.6, 4.9)
        towers.forEach(({ g, eyes, tape, end, s }, i) => {
          const [a, b] = jumps[i], up = taller[i] * pop(part(t, a, a + 0.5)) + (taller[i + 2] - taller[i]) * pop(part(t, b, b + 0.5))
          g.position.y = up * down + 0.25 * i * Math.abs(Math.sin((t - 7.2) * 6)) * hold(t, 7.2, 7.3, 8.4, 8.7); g.rotation.z = 0.025 * Math.sin(t * 13 + i * 2) * toes
          size(eyes, pop(part(t, 0.3, 0.7)) * (1 - ramp(t, 9.3, 9.7))); if (eyes.visible) eyes.scale.y *= i || t < 7.3 ? (Math.abs(t - 6.2 - i * 0.4) < 0.08 ? 0.15 : 1) : 0.35; eyes.rotation.y = -s * 0.25 * hold(t, 1, 1.3, 5, 5.3)
          const m = ramp(t, 5.5, 6.4) * (1 - ramp(t, 8.8, 9.3)); tape.visible = m > 0.01; tape.scale.y = Math.max(0.01, m)
          size(end, pop(part(t, 6.5 + i * 0.65, 6.9 + i * 0.65)) * (1 - ramp(t, 8.9, 9.4)))
        })
      },
      focus: 0.5 * close, look: [0.3, 2.9, 0],
    })

    // ---------- the cathedral ----------
    const dom = kit.live(root, 16.7, 0, -2.3), rust = '#b0604a', verdigris = '#6fa392'
    kit.box(root, '#d6cdbf', 2.5, 0.04, 2.1, 16.6, 0, -0.55); kit.box(dom, '#b8b0a4', 2.5, 0.08, 1.4, 0.05, 0, 0)
    kit.box(dom, rust, 1.8, 1, 0.95, 0.2, 0.06, 0); kit.box(dom, rust, 0.75, 1, 1.4, 0.3, 0.06, 0)
    const gable = (w: number, d: number, x: number, turn: number) => { const g = kit.group(dom, x, 1.06, 0); g.rotation.y = turn; kit.cut(g, rust, [[-w / 2, 0], [w / 2, 0], [0, w * 0.45]], d); for (const s of [-1, 1]) { const q = kit.box(g, s * (turn || 1) > 0 ? snow : '#e4ebf0', w * 0.72, 0.05, d + 0.08, s * w * 0.27, w * 0.2, 0); q.rotation.z = -s * 0.73 } }
    gable(0.95, 1.8, 0.2, Math.PI / 2); gable(0.75, 1.42, 0.3, 0)
    kit.box(dom, rust, 0.72, 2, 0.72, -0.85, 0.06, 0); kit.box(dom, '#e9dcc6', 0.78, 0.07, 0.78, -0.85, 2.04, 0); kit.lathe(dom, verdigris, [[0.5, 0], [0.46, 0.14], [0.3, 0.32], [0.24, 0.36], [0.24, 0.58], [0.3, 0.6], [0.2, 0.78], [0.07, 0.95], [0.03, 1.5], [0, 1.55]], -0.85, 2.1, 0, 8); kit.ball(dom, '#e2b04a', 0.05, -0.85, 3.66, 0)
    for (const q of [[-0.85, 0.37, 0], [-1.22, 0, -Math.PI / 2]] as const) { const c = kit.group(dom, q[0], 1.62, q[1]); c.rotation.y = q[2]; kit.disk(c, kit.glow('#fff0c4', '#f7efdc'), 0.2, 0.03, 0, 0, 0, 0.2, 24).rotation.x = Math.PI / 2; kit.rod(c, '#33202b', [0, 0, 0.03], [0, 0.14, 0.03], 0.014); kit.rod(c, '#33202b', [0, 0, 0.03], [0.09, 0, 0.03], 0.014) }
    for (const x of [-0.2, 0.86]) arch(dom, x, 0.3, 0.48, 0.2, 0.6); arch(dom, 0.3, 0.1, 0.71, 0.3, 0.62, 0, '#6a3f30'); arch(dom, 0.3, 0.86, 0.71, 0.18, 0.3); arch(dom, -0.85, 0.7, 0.36, 0.2, 0.5); arch(dom, -1.21, 0.1, 0, 0.3, 0.65, -Math.PI / 2, '#6a3f30')
    const yard = kit.live(root, 16.5, 0.04, -0.45), heartC = kit.lit('#ff5a78'); yard.rotation.y = -0.4
    const heart = (p: T.Object3D, k: number) => kit.cut(p, heartC, [[0, -0.5 * k], [0.45 * k, 0], [0.42 * k, 0.28 * k], [0.2 * k, 0.38 * k], [0, 0.2 * k], [-0.2 * k, 0.38 * k], [-0.42 * k, 0.28 * k], [-0.45 * k, 0]], 0.05)
    const prince = kit.person(yard, 0.6, 0, 0.3, { coat: '#24304a', trousers: '#1b2233', hair: '#c99a5a', size: 1.45 }), bride = kit.person(yard, -0.6, 0, 0.3, { coat: '#4f8fc4', hair: '#4a3026', size: 1.4 })
    const olav = kit.person(yard, 0, 0.12, -0.35, { coat: '#33284a', trousers: '#24202e', hair: '#d9d5cf', size: 1.5 }); kit.cut(olav.head, '#ffcf3f', [[-0.09, 0], [0.09, 0], [0.12, 0.13], [0.05, 0.07], [0, 0.15], [-0.05, 0.07], [-0.12, 0.13]], 0.14, 0, 0.13, 0); kit.box(olav.g, '#c8283c', 0.05, 0.24, 0.02, 0.05, 0.11, 0.1).rotation.z = 0.5; const step = kit.live(yard, 0, 0, -0.35); kit.box(step, '#b8b0a4', 0.5, 0.12, 0.4)
    const gown = kit.live(bride.g); kit.cone(gown, '#ffffff', 0.21, 0.38, 0, 0.02, 0, 14); kit.ball(gown, '#ffffff', 0.12, 0, 0.26, 0, 0.13); kit.ball(gown, '#ffffff', 0.1, 0, 0.46, -0.03, 0.09); kit.cut(gown, '#f4f7fb', [[-0.09, 0.5], [0.09, 0.5], [0.2, 0], [-0.2, 0]], 0.02, 0, 0, -0.13); const posy = kit.live(bride.g, 0, 0.22, 0.17); for (let i = 0; i < 6; i++) kit.ball(posy, ['#f2648a', '#ffffff', '#ffd24a'][i % 3], 0.045, 0.05 * Math.cos(i), 0.05 * Math.sin(i), 0.02 * (i % 2))
    const years = Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (0.88 - i * 0.095), g = kit.live(yard, Math.cos(a) * 1.15, 0.75 + Math.sin(a) * 0.75, 0.1); heart(g, 0.24); return g }), sum = kit.live(yard, 0, 1.75, 0.1); heart(sum, 0.9); kit.sign(sum, '1968', 0.2, 0, -0.06, 0.05, { bg: '#ff5a78', ink: '#ffffff' })
    act('cathedral', yard, {
      seconds: 10.5,
      cues: [...Array.from({ length: 9 }, (_, i): [number, () => void] => [1 + i * 0.35, () => sound.note([60, 62, 64, 65, 67, 69, 71, 72, 74][i], { voice: 'glass', vol: 0.12 })]), ...[1.6, 2.6, 3.6].map((s): [number, () => void] => [s, () => sound.tune('48 47', { bpm: 320, voice: 'wood', vol: 0.12 })]), [4.9, () => sound.tune('60 64 67:2', { bpm: 280, voice: 'wood', vol: 0.12 })], [5.6, () => { sound.tune('72 71 69 67 65 64 62 60 72 67 72:2', { bpm: 330, voice: 'bell', vol: 0.13 }); sparks.burst(at(yard, 0, 1, 0.3), { n: 50, colors: ['#ffffff', '#ff8aa0', '#ffd24a'], up: 2.4 }) }], [7.4, () => { sound.tune('76 79 84:2', { bpm: 260, voice: 'bell', vol: 0.12 }); sparks.burst(at(yard, 0, 1.2, 0.3), { n: 50, colors: ['#ffffff', '#ff8aa0', '#ffd24a'], up: 2.4 }) }]],
      play(t) {
        const here = pop(part(t, 0.1, 0.6)) * (1 - ramp(t, 9.8, 10.3)), yes = ramp(t, 5, 5.5), glad = hold(t, 5.6, 5.8, 9.2, 9.7), shy = hold(t, 0.8, 1.2, 4.6, 5)
        size(prince.g, 1.45 * here); size(bride.g, 1.4 * here); size(olav.g, 1.5 * here); size(step, here)
        prince.g.position.set(lerp(0.75, 0.2, yes), 0.13 * Math.abs(Math.sin(t * 6)) * glad, 0.35); bride.g.position.set(lerp(-0.75, -0.2, yes), 0.13 * Math.abs(Math.sin(t * 6 + 0.4)) * glad, 0.35)
        prince.g.rotation.y = lerp(-1.1 * shy, 0.15, yes); bride.g.rotation.y = lerp(1.1 * shy, -0.15, yes); prince.armR.rotation.x = prince.armL.rotation.x = -0.5 * shy
        prince.armL.rotation.z = -2.5 * glad * (0.8 + 0.2 * Math.sin(t * 9)); bride.armL.rotation.x = bride.armR.rotation.x = -0.9 * yes
        size(gown, pop(part(t, 5.3, 5.7))); size(posy, pop(part(t, 5.5, 5.9)))
        // No, no, no. Then a long sigh, and yes.
        olav.head.rotation.y = 0.55 * Math.sin(t * 9) * hold(t, 1.2, 1.5, 4, 4.3); olav.head.rotation.x = 0.35 * Math.abs(Math.sin(t * 6)) * hold(t, 4.7, 4.9, 5.7, 6); olav.armL.rotation.z = -2.4 * glad; olav.armR.rotation.z = 2.4 * glad
        years.forEach((g, i) => { size(g, pop(part(t, 1 + i * 0.35, 1.3 + i * 0.35)) * (1 - ramp(t, 5.4, 5.7))); g.rotation.z = 0.15 * Math.sin(t * 4 + i) }); size(sum, pop(part(t, 5.6, 6.1)) * (1 + 0.06 * Math.sin(t * 7)) * (1 - ramp(t, 9.5, 10)))
      },
      focus: 0.27 * close, look: [0, 1.15, 0],
    })

    // ---------- the university ----------
    const uni = kit.live(root, real(59.9157, 10.7355)[0] + 0.4, 0, -3.4), ochre = '#efd49a', white = '#fffaf0'
    // The two lower houses that close the square, one on each side.
    for (const s of [-1, 1]) {
      const g = kit.group(uni, s * 3.1, 0, 2.55); kit.box(g, '#cfc6b6', 1.1, 0.1, 2.6); kit.box(g, ochre, 1, 0.95, 2.5, 0, 0.08, 0); kit.box(g, white, 1.08, 0.06, 2.58, 0, 1.01, 0); kit.box(g, snow, 0.96, 0.08, 2.46, 0, 1.07, 0)
      for (let i = 0; i < 5; i++) for (const y of [0.18, 0.6]) for (const w of [-1, 1]) kit.box(g, (i + (y > 0.5 ? 1 : 0)) % 3 ? kit.window : kit.windowOff, 0.04, 0.28, 0.16, w * 0.5, y, -0.96 + i * 0.48)
      for (const x of [-0.27, 0, 0.27]) for (const y of [0.18, 0.6]) kit.box(g, x ? kit.window : kit.windowOff, 0.15, 0.28, 0.04, x, y, 1.25)
    }
    kit.box(uni, '#cfc6b6', 4.9, 0.12, 1.8); kit.box(uni, ochre, 4.6, 1.35, 1.4, 0, 0.1, -0.1); kit.box(uni, white, 4.7, 0.08, 1.5, 0, 1.42, -0.1); kit.box(uni, snow, 4.56, 0.08, 1.36, 0, 1.5, -0.1)
    for (const s of [-1, 1]) for (const x of [1.25, 1.62, 1.99]) for (const y of [0.24, 0.86]) { kit.box(uni, white, 0.2, 0.42, 0.03, s * x, y, 0.6); kit.box(uni, (x * 7 + y) % 2 > 0.7 ? kit.window : kit.windowOff, 0.15, 0.36, 0.05, s * x, y + 0.03, 0.6) }
    for (let i = 0; i < 3; i++) kit.box(uni, '#d9d0c0', 2.1 + (2 - i) * 0.16, 0.06, 0.5 + (2 - i) * 0.14, 0, i * 0.06, 0.95)
    for (let i = 0; i < 6; i++) { const x = -0.85 + i * 0.34; kit.disk(uni, white, 0.065, 1.24, x, 0.18, 1.02, 0.055, 12); kit.box(uni, white, 0.17, 0.05, 0.17, x, 1.4, 1.02) }
    kit.box(uni, '#7a5a3a', 0.3, 0.75, 0.04, 0, 0.18, 0.62); for (const x of [-0.5, 0.5]) kit.box(uni, kit.window, 0.22, 0.6, 0.04, x, 0.3, 0.61)
    kit.box(uni, white, 2.1, 0.14, 0.72, 0, 1.45, 0.82); kit.cut(uni, ochre, [[-1.05, 0], [1.05, 0], [0, 0.44]], 0.7, 0, 1.59, 0.82); for (const s of [-1, 1]) { const r = kit.box(uni, snow, 1.18, 0.07, 0.8, s * 0.53, 1.79, 0.82); r.rotation.z = -s * 0.4 }
    kit.ball(uni, '#d9a53c', 0.1, 0, 1.75, 1.18, 0.1, 0.03)
    // Munch's sun, which normally stays indoors.
    const sun = kit.live(uni, 0, 0, -0.2), rays = kit.live(sun), rainbow = ['#ffd23f', '#ff8a3c', '#7fd0e8', '#ffe88a', '#f2648a', '#8fd67a', '#ffffff', '#5a9be0']
    for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU, r = kit.group(rays); r.rotation.z = a; kit.cut(r, kit.lit(rainbow[i % 8]), [[-0.05, 0.62], [0.05, 0.62], [0.17, i % 2 ? 1.65 : 2.1], [-0.17, i % 2 ? 1.65 : 2.1]], 0.04) }
    for (const [r, c, z] of [[0.62, '#ffb52e', 0.05], [0.5, '#ffd84a', 0.08], [0.34, '#fffbe0', 0.11]] as const) kit.disk(sun, kit.lit(c), r, 0.03, 0, 0, z, r, 32).rotation.x = Math.PI / 2
    kit.halo(sun, '#ffcf5a', 5.5, 0, 0, 0.3, { strength: 0.5, always: true })
    const melt = kit.live(uni, 0, 0.04, 2.05); kit.disk(melt, '#8fc466', 1.5, 0.02).scale.z = 0.42; for (let i = 0; i < 9; i++) kit.ball(melt, ['#ffd24a', '#ffffff', '#f2648a'][i % 3], 0.045, -1.1 + i * 0.28, 0.05, 0.4 * Math.sin(i * 2.3))
    const students = [-0.95, 0, 0.95].map((x, i) => {
      const g = kit.live(uni, x, 0.05, 2.05), p = kit.person(g, 0, 0, 0, { coat: ['#c8372d', '#2f6fae', '#e2a63c'][i], hair: ['#e0b04a', '#2b2024', '#8a4a2a'][i], skin: ['#f0c09a', '#8a5a3c', '#f0c09a'][i], size: 1.35 })
      const shades = kit.live(p.head, 0, 0.07, 0.085); for (const s of [-1, 1]) kit.box(shades, '#17141f', 0.07, 0.045, 0.02, s * 0.04, -0.02, 0); kit.box(shades, '#17141f', 0.16, 0.012, 0.02, 0, 0.015, 0)
      const deck = kit.live(g); kit.box(deck, ['#ffd24a', '#f2648a', '#7fd0e8'][i], 0.36, 0.03, 0.72, 0, 0.17, 0.1).rotation.x = 0.5; for (const s of [-1, 1]) kit.rod(deck, '#a5784a', [s * 0.17, 0, 0.35], [s * 0.17, 0.4, -0.2], 0.018), kit.rod(deck, '#a5784a', [s * 0.17, 0, -0.15], [s * 0.17, 0.25, 0.1], 0.018)
      return { g, p, shades, deck, x }
    })
    act('aula', uni, {
      seconds: 10,
      cues: [[0.3, () => { sound.glide(110, 440, { dur: 2.4, type: 'triangle', vol: 0.1 }); sound.tune('48:2 55:2 60:2 64:1 67:1 72:4', { bpm: 200, voice: 'organ', vol: 0.12 }) }], [2.8, () => { sound.tune('72 76 79 84:3', { bpm: 260, voice: 'bell', vol: 0.12 }); sparks.burst(at(sun, 0, 0, 0.3), { n: 60, colors: rainbow, up: 1.6, speed: 2.4, gravity: 1, life: 1.8 }) }], [4, () => sound.hiss({ from: 700, to: 1600, dur: 1, vol: 0.07 })], [5.2, () => sound.tune('67 64 60', { bpm: 420, voice: 'wood', vol: 0.12 })], [8.7, () => sound.glide(440, 110, { dur: 1, type: 'triangle', vol: 0.07 })]],
      play(t) {
        const up = pop(part(t, 0.3, 2.6)) * (1 - ramp(t, 8.6, 9.7))
        sun.visible = up > 0.01; sun.position.y = lerp(0.6, 2.75, up); sun.scale.setScalar(0.35 + 0.65 * up); rays.rotation.z = t * 0.22; rays.scale.setScalar(0.4 + 0.6 * ramp(t, 1.6, 2.9) * (1 - ramp(t, 8.4, 9)) + 0.03 * Math.sin(t * 5))
        size(melt, ramp(t, 3, 4.6) * (1 - ramp(t, 8.9, 9.8)))
        students.forEach(({ g, p, shades, deck }, i) => {
          const s = 5 + i * 0.25, lie = ramp(t, s, s + 0.4) * (1 - ramp(t, 8.8, 9.2)), shy = hold(t, 2.7, 3, 4, 4.4)
          size(g, pop(part(t, 0.1 + i * 0.1, 0.6 + i * 0.1)) * (1 - ramp(t, 9.4, 9.8)))
          size(deck, pop(part(t, 4.6 + i * 0.25, 5 + i * 0.25)) * (1 - ramp(t, 9, 9.3))); shades.visible = t > 4.3 + i * 0.2 && t < 9.4
          p.g.rotation.set(-0.95 * lie, lerp(Math.PI * 0.95, 0, ramp(t, 4.2, 4.8)), 0, 'YXZ'); p.g.position.set(0, 0.24 * lie + 0.35 * hop(t, s, s + 0.4), 0.18 * lie)
          p.legL.rotation.x = p.legR.rotation.x = -0.5 * lie
          p.armR.rotation.set(-2.2 * shy, 0, 1.9 * lie); p.armL.rotation.z = -1.9 * lie; p.head.rotation.x = -0.3 * hold(t, 1, 2, 4, 4.4)
        })
      },
      walk: [[0, 22, 28]], focus: 0.5 * close, look: [0, 2.2, 0.6], photo: 6.5,
    })

    // ---------- the National Gallery ----------
    const gal = kit.live(root, UG - 1.45, 0, -7.6); gal.rotation.y = Math.PI / 2 // its door is in Universitetsgata
    kit.box(gal, '#a89a8a', 3, 0.3, 1.6); kit.box(gal, '#b06a4c', 2.8, 1.45, 1.45, 0, 0.3, 0); kit.box(gal, '#e9dcc6', 2.92, 0.1, 1.56, 0, 1.72, 0); kit.box(gal, snow, 2.76, 0.08, 1.4, 0, 1.82, 0); kit.box(gal, '#e9dcc6', 2.86, 0.06, 1.5, 0, 0.95, 0)
    for (const x of [-1.05, -0.62, 0.62, 1.05]) { kit.box(gal, '#e9dcc6', 0.27, 0.5, 0.04, x, 1.08, 0.73); kit.box(gal, kit.windowOff, 0.2, 0.42, 0.06, x, 1.12, 0.73); kit.box(gal, kit.windowOff, 0.2, 0.36, 0.06, x, 0.46, 0.73) }
    kit.box(gal, '#e9dcc6', 0.72, 1.52, 0.24, 0, 0.3, 0.75); kit.box(gal, '#5a3a2c', 0.32, 0.56, 0.05, 0, 0.3, 0.87); kit.cut(gal, '#e9dcc6', [[-0.45, 0], [0.45, 0], [0, 0.26]], 0.4, 0, 1.82, 0.7); arch(gal, 0, 1.05, 0.87, 0.3, 0.55)
    for (let i = 0; i < 3; i++) kit.box(gal, '#c9bfb0', 0.8 + (2 - i) * 0.12, 0.1, 0.3 + (2 - i) * 0.12, 0, i * 0.1, 0.95)
    kit.lamp(gal, -1.35, 1.3)
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { if (i !== 1 || s > 0) { kit.box(gal, '#e9dcc6', 0.04, 0.5, 0.27, s * 1.4, 1.08, -0.45 + i * 0.45); kit.box(gal, kit.windowOff, 0.06, 0.42, 0.2, s * 1.4, 1.12, -0.45 + i * 0.45) } kit.box(gal, kit.windowOff, 0.06, 0.36, 0.2, s * 1.4, 0.46, -0.45 + i * 0.45) }
    kit.box(gal, '#e9dcc6', 0.05, 0.5, 0.27, -1.4, 1.08, 0)
    // The ladder leans round the side, where you can see it.
    const job = kit.live(root, UG - 1.45, 0, -7.6 + 1.42), pane = kit.live(job, 0, 1.12, 0); kit.box(job, '#241d2b', 0.2, 0.42, 0.03, 0, 1.12, -0.03); kit.box(pane, '#8fb0c4', 0.2, 0.42, 0.03)
    const top: V3 = [0.02, 1.3, 0.1], foot: V3 = [0.02, 0.02, 0.75]
    for (const s of [-1, 1]) kit.rod(job, '#e2b04a', [foot[0] + s * 0.12, foot[1], foot[2]], [top[0] + s * 0.12, top[1], top[2]], 0.024)
    for (let i = 1; i < 9; i++) { const k = i / 9; kit.rod(job, '#e2b04a', [foot[0] - 0.12, lerp(foot[1], top[1], k), lerp(foot[2], top[2], k)], [foot[0] + 0.12, lerp(foot[1], top[1], k), lerp(foot[2], top[2], k)], 0.018) }
    const thief = (coat: string, cap: string) => { const p = kit.person(job, 0, 0, 0, { coat, trousers: '#4a5270', hat: cap, size: 1.25 }); kit.box(p.head, '#1b1822', 0.155, 0.045, 0.05, 0, 0.05, 0.06); for (const s of [-1, 1]) kit.ball(p.head, '#ffffff', 0.016, s * 0.032, 0.072, 0.09); return p }
    const one = thief('#5f86b8', '#c8553d'), two = thief('#b87a4a', '#3f8f8b')
    const loot = kit.live(job); { kit.box(loot, gold, 0.62, 0.78, 0.05); kit.box(loot, '#f07a35', 0.52, 0.68, 0.06, 0, 0.05, 0); kit.box(loot, '#ffc24a', 0.52, 0.08, 0.065, 0, 0.58, 0); kit.box(loot, '#e8472e', 0.52, 0.06, 0.065, 0, 0.48, 0); kit.box(loot, '#3f5f8f', 0.52, 0.16, 0.065, 0, 0.24, 0); const r = kit.box(loot, '#8a5a3a', 0.56, 0.07, 0.07, 0, 0.18, 0); r.rotation.z = 0.35; kit.ball(loot, '#26283a', 0.1, 0.02, 0.16, 0.03, 0.14, 0.02); kit.ball(loot, '#f0e2b0', 0.07, 0.02, 0.36, 0.035, 0.1, 0.02); kit.ball(loot, '#3b2430', 0.02, 0.02, 0.32, 0.055, 0.035, 0.01); for (const s of [-1, 1]) kit.ball(loot, '#26283a', 0.013, 0.02 + s * 0.027, 0.385, 0.055) }
    const card = kit.live(job); kit.box(card, '#fffdf4', 2.3, 1.25, 0.04)
    const note = { bg: '#fffdf4', ink: '#2a3a78', font: 'italic 700 84px Georgia, serif' }; kit.sign(card, 'Thanks for the', 0.27, -0.02, 0.92, 0.03, note); kit.sign(card, 'poor security!', 0.27, -0.02, 0.6, 0.03, note); kit.box(card, '#c8202f', 0.26, 0.3, 0.05, 0.92, 0.12, 0); kit.box(card, '#ffffff', 0.18, 0.06, 0.055, 0.92, 0.24, 0); for (const s of [0.18, 0.3]) kit.box(card, '#c9c2b4', 1.4, 0.015, 0.045, -0.3, s, 0)
    kit.halo(card, '#ffe9c0', 2.6, 0, 0.6, 0.3, { strength: 0.07 })
    const spot = kit.live(job, 0, 1.2, 0.7); kit.halo(spot, '#fff0c0', 2.4, 0, 0, 0, { strength: 0.4, always: true })
    const climb = (k: number): V3 => [0.02, lerp(0.02, 0.98, k), lerp(0.86, 0.42, k)]
    secret('heist', job, {
      seconds: 12, when: 'night', otherwise: 'Just a ladder. A window cleaner’s, surely. Nobody would try anything in broad daylight.',
      cues: [...[0.8, 1, 1.2, 1.4].map((s, i): [number, () => void] => [s, () => sound.note(48 + i * 2, { voice: 'wood', vol: 0.13, dur: 0.1 })]), [1.6, () => sound.glide(900, 200, { dur: 0.5, vol: 0.1 })], [2.05, () => { sound.note(33, { voice: 'wood', vol: 0.3 }); sparks.burst(at(job, 0, 0.1, 1.05), { n: 20, colors: ['#ffffff'] }) }], ...[2.7, 2.9, 3.1, 3.3, 3.5].map((s, i): [number, () => void] => [s, () => sound.note(48 + i * 2, { voice: 'wood', vol: 0.13, dur: 0.1 })]), [3.9, () => { sound.hiss({ from: 5000, to: 3000, dur: 0.3, vol: 0.18 }); sound.tune('96 91 98', { bpm: 700, voice: 'glass', vol: 0.1 }); sparks.burst(at(job, 0, 1.3, 0.1), { n: 26, colors: ['#d8eef5', '#8fb0c4', '#ffffff'], up: 1.6 }) }], [5.2, () => sound.glide(300, 900, { dur: 0.7, vol: 0.08 })], [6.1, () => sound.tune('57:.5 60:.5 57:.5 60:.5 62:.5 63:.5 62:.5 60:.5 57', { bpm: 300, voice: 'brass', vol: 0.08 })], [8, () => { sound.tune('79 76 72:2', { bpm: 260, voice: 'glass', vol: 0.12 }); sparks.burst(at(job, 0, 1.6, 0.6), { n: 24, colors: ['#ffffff', '#c8202f'] }) }]],
      play(t) {
        const live = t > 0.15 && t < 11.4, off = part(t, 6, 8)
        const first = ramp(t, 0.6, 1.55) * 0.62 * (1 - part(t, 1.6, 2.05)), second = ramp(t, 2.6, 3.6), inside = hold(t, 4.1, 4.4, 4.9, 5.1), down = ramp(t, 5.2, 5.9)
        const c = climb(first + second * (1 - down))
        one.g.visible = live && inside < 0.95 && off < 1
        one.g.position.set(c[0] + 2.5 * off + 0.45 * down * (1 - off), c[1] + 0.1 * Math.abs(Math.sin(t * 12)) * (off > 0 && off < 1 ? 1 : 0), c[2] - 0.35 * inside + 0.25 * down + 1.5 * off)
        const fell = hold(t, 1.9, 2.05, 2.35, 2.6)
        one.g.rotation.set(-1.2 * fell, lerp(Math.PI, 0.95, ramp(t, 5.7, 6)), 0, 'YXZ'); one.g.scale.setScalar(1.25 * (1 - 0.4 * inside))
        const step = (first > 0 && t < 1.6) || (second > 0 && second < 1) ? 1 : 0
        one.legL.rotation.x = -0.6 * step * Math.max(0, Math.sin(t * 14)) + (off > 0 ? 0.9 * Math.sin(t * 15) : 0); one.legR.rotation.x = -0.6 * step * Math.max(0, -Math.sin(t * 14)) - (off > 0 ? 0.9 * Math.sin(t * 15) : 0)
        one.armL.rotation.x = one.armR.rotation.x = off > 0 ? -1.5 : -2 * Math.max(first > 0 ? 1 : 0, second * (1 - down)) - 1.4 * fell
        two.g.visible = live && off < 1; two.g.position.set(0.65 + 2.4 * off, 0.02 + 0.1 * Math.abs(Math.cos(t * 12)) * (off > 0 ? 1 : 0), 1 + 1.4 * off); two.g.rotation.y = lerp(lerp(-2.3, 0.4, hold(t, 0.9, 1.2, 1.5, 1.7)), 0.95, ramp(t, 5.8, 6.05))
        two.armL.rotation.x = two.armR.rotation.x = off > 0 ? -1.5 : -2.3 * hold(t, 4.8, 5.2, 6, 6.2) - 0.8 * hold(t, 1.7, 1.9, 2.3, 2.6); two.legL.rotation.x = off > 0 ? 0.9 * Math.sin(t * 15 + 1) : 0; two.legR.rotation.x = -two.legL.rotation.x
        pane.visible = t < 3.9 || t > 11.6
        loot.visible = t > 4.7 && off < 1; const l = part(t, 4.8, 5.7), q = climb(1 - l); loot.position.set(lerp(q[0], 0.3, l) + 2.45 * off, q[1] + 0.35 + 0.05 * Math.sin(t * 12) * (off > 0 ? 1 : 0), q[2] + 0.12 + 0.45 * l + 1.75 * off); loot.rotation.set(-0.35 * (1 - l), -0.35 * ramp(t, 5.4, 6), 0); loot.scale.setScalar(0.5 + 0.55 * ramp(t, 4.7, 5.5))
        size(card, pop(part(t, 7.9, 8.4)) * (1 - ramp(t, 11, 11.5))); card.position.set(0, 0.75 + 0.03 * Math.sin(t * 2), 1.05); card.rotation.set(-0.12, -0.3, 0.05 * boing(t, 8, 12, 2)); spot.visible = live
      },
      focus: 0.27 * close, look: [0.3, 1.55, 0.8], photo: 9.4,
    })

    // ---------- the National Theatre ----------
    const [TX, TZ] = real(59.91438, 10.73446), th = kit.live(root, TX, 0, TZ); th.rotation.y = Math.PI / 2 // its doors look down the park, to parliament
    const buff = '#e5c08a', trim = '#cfd3cf'
    kit.box(th, '#b8b0a4', 2.9, 0.16, 3, 0, 0, 0); kit.box(th, buff, 2.6, 1.15, 2.7, 0, 0.12, 0); kit.box(th, trim, 2.72, 0.08, 2.82, 0, 1.25, 0); kit.box(th, snow, 2.56, 0.07, 2.66, 0, 1.32, 0)
    kit.box(th, buff, 1.7, 0.85, 1.7, 0, 1.3, -0.35); kit.lathe(th, '#6f9a8c', [[1.02, 0], [0.98, 0.18], [0.72, 0.42], [0.3, 0.55], [0, 0.58]], 0, 2.13, -0.35, 4).rotation.y = Math.PI / 4;
    kit.box(th, trim, 1.78, 0.07, 1.78, 0, 2.1, -0.35)
    kit.box(th, buff, 1.5, 1.4, 0.4, 0, 0.12, 1.35); kit.cut(th, trim, [[-0.85, 0], [0.85, 0], [0, 0.42]], 0.46, 0, 1.5, 1.35); kit.box(th, trim, 1.64, 0.07, 0.5, 0, 1.45, 1.35)
    kit.ball(th, '#d9a53c', 0.1, -0.09, 1.68, 1.6, 0.11, 0.03); kit.ball(th, '#d9a53c', 0.1, 0.12, 1.65, 1.6, 0.11, 0.03)
    for (const x of [-0.6, -0.2, 0.2, 0.6]) kit.disk(th, white, 0.05, 0.62, x, 0.82, 1.6, 0.045, 10); for (const x of [-0.4, 0, 0.4]) { arch(th, x, 0.84, 1.56, 0.22, 0.52); if (x) arch(th, x, 0.16, 1.56, 0.24, 0.52, 0, '#7a4a35') }
    for (const s of [-1, 1]) { for (const x of [0.98]) for (const y of [0.24, 0.78]) arch(th, s * x, y, 1.36, 0.2, 0.42); for (let i = 0; i < 5; i++) for (const y of [0.24, 0.78]) arch(th, s * 1.31, y, -1.05 + i * 0.5, 0.2, 0.42, Math.PI / 2, i % 2 ? kit.window : kit.windowOff) }
    kit.box(th, '#33202b', 0.34, 0.56, 0.04, 0, 0.16, 1.55)
    const curtains = [-1, 1].map((s) => { const c = kit.live(th, s * 0.17, 0.16, 1.6); for (let i = 0; i < 3; i++) kit.disk(c, i % 2 ? '#a81f33' : '#c8283c', 0.035, 0.56, -s * (0.03 + i * 0.055), 0, 0, 0.03, 8); return c })
    const king = kit.person(root, 0, 0, 0, { coat: '#8a2342', trousers: '#33284a', hair: '#e9e4da', size: 1.55 }); kit.ball(king.head, '#e9e4da', 0.07, 0, 0.005, 0.05, 0.075, 0.05); kit.cut(king.head, '#ffcf3f', [[-0.09, 0], [0.09, 0], [0.12, 0.13], [0.05, 0.07], [0, 0.15], [-0.05, 0.07], [-0.12, 0.13]], 0.14, 0, 0.14, -0.01); kit.box(king.g, '#c8283c', 0.26, 0.36, 0.03, 0, 0.03, -0.1); kit.box(king.g, '#ffffff', 0.26, 0.04, 0.035, 0, 0.02, -0.1)
    const TENT: V3 = [TX + 3.9, 0, TZ + 0.75], tent = kit.live(root, ...TENT)
    { const n = 12, r = 1.15; for (let i = 0; i < n; i++) { const a = (i / n) * TAU, b = ((i + 1) / n) * TAU, c = i % 2 ? '#fff4e0' : '#d8372f', tri = (y0: number, r0: number, y1: number, r1: number) => { const g = new T.BufferGeometry(); const P = [[Math.cos(a) * r0, y0, Math.sin(a) * r0], [Math.cos(b) * r0, y0, Math.sin(b) * r0], [Math.cos(a) * r1, y1, Math.sin(a) * r1], [Math.cos(b) * r1, y1, Math.sin(b) * r1]]; g.setAttribute('position', new T.Float32BufferAttribute([...P[0], ...P[2], ...P[1], ...P[1], ...P[2], ...P[3]], 3)); g.computeVertexNormals(); kit.mesh(tent, g, c) }; if (i !== 9) tri(0, r, 0.72, r); tri(0.72, r * 1.08, 1.55, 0.24) } kit.disk(tent, '#5a3040', r - 0.08, 0.03); kit.disk(tent, '#d9a53c', 0.25, 0.07, 0, 1.52, 0) }
    const ringmaster = kit.live(tent, 0, 1.58, 0); kit.rod(ringmaster, '#f2efe8', [0.2, 0, 0], [0.2, 0.7, 0], 0.014); kit.box(ringmaster, '#ffd24a', 0.3, 0.16, 0.012, 0.36, 0.52, 0)
    const public_ = Array.from({ length: 7 }, (_, i) => doll(root, ['#2f6fae', '#e2a63c', '#3f8f5b', '#d9708a', '#7a4d8c', '#c8553d', '#4f8f8b'][i], { skirt: i % 2 === 0, scarf: ['#ffffff', '#c8202f', '#ffd24a'][i % 3], hair: ['#6d4630', '#e0b04a', '#2b2024', '#b9b2a6'][i % 4] }))
    const door: V3 = [TX + 2.7, 0.05, TZ - 0.5], mouth: V3 = [TENT[0] - 0.1, 0.05, TENT[2] - 1.15]
    const smoke = (n: number) => sparks.burst(at(th, 0, 2.6, -0.35), { n, colors: ['#8b8790', '#b9b5bb', '#5f5b66'], up: 1.5, speed: 0.5, gravity: -0.6, life: 1.8, size: 0.13 })
    const roofFire = kit.live(th, 0, 2.3, -0.35), tongues = Array.from({ length: 7 }, (_, i) => { const a = i * 2.4, r = i ? 0.42 : 0, g = kit.live(roofFire, Math.cos(a) * r, 0, Math.sin(a) * r); kit.cone(g, kit.lit('#ff7a2c'), 0.2, i ? 0.6 : 0.95); kit.cone(g, kit.lit('#ffd24a'), 0.11, i ? 0.72 : 1.1); return g }); kit.halo(roofFire, '#ff8a3c', 3, 0, 0.4, 0, { strength: 0.5, always: true }); roofFire.visible = false
    act('theatre', th, {
      seconds: 11.5,
      cues: [[0.2, () => sound.tune('60 64 67 72:2', { bpm: 300, voice: 'brass', vol: 0.08 })], [1.2, () => sound.glide(260, 420, { dur: 0.5, vol: 0.07, type: 'triangle' })], ...[2.3, 2.6, 2.9, 3.2, 3.5].map((s): [number, () => void] => [s, () => smoke(12)]), [2.4, () => sound.hiss({ from: 400, to: 900, dur: 1.4, vol: 0.12 })], [4.1, () => { sound.glide(200, 900, { dur: 0.4, vol: 0.1 }); sparks.burst(at(tent, 0, 0.8, 0), { n: 34, colors: ['#d8372f', '#fff4e0', '#ffd24a'], up: 2.4 }) }], [4.6, () => sound.tune('72:.5 71:.25 70:.25 71:.5 70:.5 69:.5 68:.25 69:.25 68:.5 67 67:.5 72', { bpm: 210, voice: 'brass', vol: 0.07 })], [8, () => { sound.tune('67:.5 72:.5 76:.5 79:2', { bpm: 260, voice: 'brass', vol: 0.09 }); sparks.burst(at(tent, 0, 2.6, 0), { n: 40, colors: ['#ffd24a', '#ffffff', '#d8372f'], up: 1.8 }) }], [8.6, () => sound.hiss({ from: 2200, to: 2600, dur: 1.6, vol: 0.1 })]],
      play(t) {
        const draw = hold(t, 0.3, 0.8, 10.6, 11.2); curtains.forEach((c, i) => c.scale.set(1 - 0.75 * draw, 1, 1 + 0 * i))
        size(roofFire, hold(t, 2.2, 2.7, 3.9, 4.7)); tongues.forEach((g, i) => g.scale.set(1, 0.85 + 0.3 * Math.sin(t * 13 + i * 2), 1))
        const run = ramp(t, 3.4, 5.5), top = ramp(t, 7.3, 7.9), end = 1 - ramp(t, 10.6, 11.1), hidden = t > 5.5 && t < 7.3
        king.g.visible = t > 0.4 && end > 0.01 && !hidden
        king.g.scale.setScalar(1.55 * Math.max(0.01, pop(part(t, 0.4, 0.8)) * end))
        king.g.position.set(top > 0 ? TENT[0] : lerp(door[0], mouth[0], run), top > 0 ? lerp(0.9, 1.6, top) : door[1] + 0.12 * Math.abs(Math.sin(t * 11)) * (run > 0 ? 1 : 0), top > 0 ? TENT[2] : lerp(door[2], mouth[2], run))
        king.g.rotation.set(0.55 * hold(t, 8.5, 8.8, 9.2, 9.6), top > 0 ? 1.75 : lerp(-0.6 + Math.PI * 0.95 * hold(t, 2.5, 2.8, 3.1, 3.4), 1.4, run), 0, 'YXZ')
        king.armR.rotation.z = 2.2 * hold(t, 0.9, 1.3, 2, 2.4) + 2.5 * hold(t, 7.8, 8.1, 10, 10.5) + 2.6 * hold(t, 2.6, 2.8, 5, 5.4); king.armL.rotation.z = -2.6 * hold(t, 2.6, 2.8, 5, 5.4) - 2.5 * hold(t, 7.8, 8.1, 10, 10.5)
        king.legL.rotation.x = 0.8 * Math.sin(t * 14) * (run > 0 && run < 1 ? 1 : 0); king.legR.rotation.x = -king.legL.rotation.x
        const up = pop(part(t, 4, 4.6)) * end; tent.visible = up > 0.01; tent.scale.set(Math.max(0.01, up), Math.max(0.01, up * (1 + 0.12 * boing(t, 4.4, 14, 3))), Math.max(0.01, up)); tent.rotation.y = 0.15
        public_.forEach((g, i) => {
          const s = 4.6 + i * 0.32, k = ramp(t, s, s + 1.7), side = (i % 2 ? 1 : -1) * 0.22, sx = TX + 2.75 + (i % 2) * 0.36, sz = TZ - 3 + i * 0.3
          size(g, 1.2 * pop(part(t, 0.5 + i * 0.05, 0.9 + i * 0.05)) * (1 - part(k, 0.93, 1)))
          g.position.set(lerp(sx, mouth[0] + side * (1 - k), k), 0.05 + 0.1 * Math.abs(Math.sin(t * 9 + i)) * (k > 0 ? 1 : 0) + 0.1 * hop(t, 2.5 + i * 0.05, 2.9 + i * 0.05), lerp(sz, mouth[2] + 0.1, k)); g.rotation.y = lerp(0.1, 0.9, k > 0 ? Math.min(1, k * 5) : 0)
        })
      },
      // From the park: first its front doors, then a little further round, to see the tent and the burnt theatre side by side.
      walk: [[0, 116, 22, 0.78], [3.9, 116, 22, 0.78], [5.8, 140, 24, 0.74]],
      focus: 0.42 * close, look: [0.1, 1.95, 3], photo: 8.3,
    })

    // ---------- the ice ----------
    const IX = -5.15, IZ = 5
    kit.area(root, '#c9c2b6', [[IX - 2.7, IZ - 1.55], [IX + 2.7, IZ - 1.55], [IX + 2.7, IZ + 1.55], [IX - 2.7, IZ + 1.55]], { h: 0.08 }); kit.area(root, '#bfe3f0', [[IX - 2.45, IZ - 1.32], [IX + 2.45, IZ - 1.32], [IX + 2.45, IZ + 1.32], [IX - 2.45, IZ + 1.32]], { h: 0.1 })
    for (const [x, z, r] of [[-1.2, 0.1, 0.55], [0.6, -0.2, 0.7], [1.5, 0.3, 0.4]]) { const c = kit.ring(root, '#e9f7fc', r, 0.012, IX + x, 0.1, IZ + z); c.rotation.x = Math.PI / 2 }
    const skaters = ['#c8372d', '#ffd24a', '#2f6fae', '#d9708a', '#3f8f5b'].map((c, i) => { const g = doll(root, c, { hat: ['#ffffff', '#c8372d', '#ffd24a', '#7a4d8c', '#e2a63c'][i], scarf: ['#ffd24a', '#2f6fae', '#ffffff', '#ffd24a', '#c8202f'][i] }); for (const s of [-1, 1]) kit.box(g, '#dfe6ea', 0.02, 0.03, 0.17, s * 0.045, -0.02, 0.01); return g })
    every((t) => skaters.forEach((g, i) => {
      const a = t * (0.42 + 0.05 * (i % 3)) + i * 1.3, rx = 2 - (i % 3) * 0.45, rz = 0.95 - (i % 3) * 0.27
      g.position.set(IX + Math.cos(a) * rx, 0.13, IZ + Math.sin(a) * rz); g.rotation.set(0.12, Math.atan2(-Math.sin(a) * rx, Math.cos(a) * rz) + 0.25 * Math.sin(t * 3 + i), 0.12 * Math.sin(t * 3 + i), 'YXZ'); g.scale.setScalar(i === 1 ? 0.95 : 1.25)
    }))

    // ---------- soup on a nail ----------
    const cook = kit.live(root, -1.75, 0, 5.75), steel = '#8f9aa6'
    for (let i = 0; i < 3; i++) { const a = i * 2.1 + 0.4; kit.rod(cook, '#5a4438', [Math.cos(a) * 0.42, 0, Math.sin(a) * 0.42], [0, 1.05, 0], 0.025) } kit.rod(cook, '#33303a', [0, 1.02, 0], [0, 0.6, 0], 0.012)
    for (let i = 0; i < 4; i++) { const a = i * 0.8; kit.rod(cook, '#7a5236', [Math.cos(a) * 0.24, 0.05, Math.sin(a) * 0.24], [-Math.cos(a) * 0.24, 0.05, -Math.sin(a) * 0.24], 0.035) }
    const kettle = kit.live(cook, 0, 0.2, 0); kit.lathe(kettle, '#3b3944', [[0, 0], [0.2, 0.02], [0.3, 0.16], [0.28, 0.32], [0.31, 0.36], [0.27, 0.36], [0.25, 0.3], [0, 0.28]])
    const broth = [ '#b9d6df', '#e2a63c', '#8fae4a', '#c8653a'].map((c, i) => { const g = kit.live(kettle, 0, 0.3 + i * 0.012, 0); kit.disk(g, c, 0.255, 0.02); return g })
    const blaze = kit.live(cook, 0, 0.04, 0); for (const [x, z, h] of [[0, 0.12, 0.26], [-0.13, 0.02, 0.2], [0.12, 0, 0.22], [0.02, -0.1, 0.2]]) kit.cone(blaze, torchlit, 0.075, h, x, 0, z, 7); kit.halo(blaze, '#ff9a3c', 1.8, 0, 0.2, 0, { always: true, strength: 0.45 })
    const nail = kit.live(cook), rest = new T.Vector3(-0.78, 0.62, 0.15); kit.cone(nail, steel, 0.06, 0.2, 0, -0.62, 0, 10).rotation.x = Math.PI; kit.disk(nail, steel, 0.065, 0.75, 0, -0.45, 0, 0.065, 10); kit.disk(nail, '#a9b4be', 0.17, 0.06, 0, 0.3, 0, 0.17, 14)
    const tramp = kit.person(cook, 0, 0, 0, { coat: '#6f6a4c', trousers: '#5a4a5c', hair: '#a5683f', size: 1.5 }); kit.disk(tramp.head, '#7a5236', 0.17, 0.02, 0, 0.12, 0, 0.17, 14); kit.disk(tramp.head, '#7a5236', 0.095, 0.1, 0, 0.13, 0, 0.07, 12); kit.ball(tramp.head, '#a5683f', 0.07, 0, 0.01, 0.045, 0.06, 0.05); kit.box(tramp.g, '#c8553d', 0.07, 0.07, 0.03, 0.05, 0.2, 0.09)
    const gifts = ([[0.95, 0.25, '#d9708a', '#e0b04a'], [0.75, 0.85, '#2f6fae', '#2b2024'], [0.05, 1.05, '#3f8f5b', '#b9b2a6']] as [number, number, string, string][]).map(([x, z, coat, hair], i) => {
      const p = kit.person(cook, x, 0, z, { coat, hair, size: 1.3, turn: Math.atan2(-x, -z) }), f = kit.live(cook)
      if (i === 0) { kit.cone(f, '#f0802c', 0.075, 0.36, 0, -0.18, 0, 10).rotation.x = Math.PI; for (const s of [-1, 0, 1]) kit.rod(f, '#4f9a4a', [0, 0.16, 0], [s * 0.07, 0.32, 0], 0.018) }
      else if (i === 1) { kit.ball(f, '#8fc466', 0.15); for (let k = 0; k < 4; k++) kit.ball(f, '#6fae4a', 0.12, Math.cos(k * 1.57) * 0.06, -0.02, Math.sin(k * 1.57) * 0.06, 0.13) }
      else { kit.rod(f, '#b5482f', [-0.16, 0, 0], [0.16, 0, 0], 0.075); for (const s of [-1, 1]) kit.ball(f, '#b5482f', 0.075, s * 0.16, 0, 0) }
      const bowl = kit.live(p.g, 0, 0.27, 0.16); kit.lathe(bowl, '#f3efe6', [[0, 0], [0.05, 0], [0.1, 0.08], [0.085, 0.08], [0, 0.03]]); kit.disk(bowl, '#c8653a', 0.085, 0.01, 0, 0.065, 0)
      return { p, f, bowl, x, z, s: 3.3 + i * 0.85 }
    })
    const lid2 = new T.Vector3(0, 0.62, 0)
    secret('soup', cook, {
      seconds: 11,
      cues: [[0.3, () => sound.tune('60:.5 62:.5 64:.5 67', { bpm: 260, voice: 'wood', vol: 0.12 })], [1.75, () => { sound.note(88, { voice: 'glass', vol: 0.2 }); sound.hiss({ from: 1200, to: 500, dur: 0.3, vol: 0.14 }); sparks.burst(at(cook, 0, 0.6, 0), { n: 16, colors: ['#b9d6df', '#ffffff'] }) }], [2.1, () => sound.hiss({ from: 500, to: 900, dur: 5, vol: 0.05 })], ...[4, 4.85, 5.7].map((s, i): [number, () => void] => [s, () => { sound.note([67, 71, 74][i], { voice: 'wood', vol: 0.16 }); sound.hiss({ from: 1400, to: 400, dur: 0.3, vol: 0.16 }); sparks.burst(at(cook, 0, 0.6, 0), { n: 18, colors: [['#f0802c', '#e2a63c'], ['#8fc466', '#6fae4a'], ['#c8653a', '#b5482f']][i], up: 2 }) }]), [6.9, () => sound.tune('72 76 79:2', { bpm: 300, voice: 'bell', vol: 0.12 })], [8.1, () => sound.tune('60:.5 64:.5 67:.5 72:.5 67:.5 72', { bpm: 280, voice: 'brass', vol: 0.07 })], [9.6, () => sound.note(52, { voice: 'wood', vol: 0.25 })], ...[2.6, 3.4, 4.4, 5.2, 6.2, 7, 7.8].map((s): [number, () => void] => [s, () => sparks.burst(at(cook, 0, 0.75, 0), { n: 5, colors: ['#ffffff'], up: 0.8, speed: 0.15, gravity: -0.3, life: 1.6, size: 0.09 })])],
      play(t) {
        const here = pop(part(t, 0.2, 0.6)) * (1 - ramp(t, 10.2, 10.7)), into = part(t, 1.1, 1.75), out = part(t, 9, 9.6)
        size(tramp.g, 1.5 * here); tramp.g.position.set(-0.72, 0, -0.05 + 0.35 * 0); tramp.g.rotation.y = lerp(0.9, -0.3, hold(t, 6.8, 7.1, 10, 10.3))
        // The nail hops into the pot, stirs, and is put back where it was. It will do for next time.
        const k = into * (1 - out), arc = 1.1 * 4 * k * (1 - k), stir = t > 1.75 && t < 9 ? 1 : 0
        nail.position.set(lerp(rest.x, lid2.x, k) + 0.09 * Math.cos(t * 5) * stir, lerp(rest.y, 0.95, k) + arc, lerp(rest.z, lid2.z, k) + 0.09 * Math.sin(t * 5) * stir); nail.rotation.set(0.16 * Math.sin(t * 5) * stir, 0, lerp(0.12, 0, k) + TAU * (into > 0 && into < 1 ? into : 0) - 0.16 * Math.cos(t * 5) * stir)
        tramp.armR.rotation.set(-1.5 * hold(t, 0.8, 1.2, 9.6, 9.9) + 0.25 * Math.sin(t * 5) * stir, 0, 0); tramp.armL.rotation.z = -2.3 * hold(t, 6.9, 7.2, 8.2, 8.6); tramp.head.rotation.x = 0.35 * hold(t, 6, 6.3, 6.7, 6.9)
        broth.forEach((b, i) => { b.visible = i === 0 ? t > 1 && t < 10.5 : t > [0, 4, 4.85, 5.7][i] && t < 10.4 })
        size(blaze, hold(t, 1.9, 2.3, 9.2, 9.8) * (1 + 0.15 * Math.sin(t * 16))); kettle.rotation.z = 0.05 * Math.sin(t * 11) * hold(t, 2.4, 3, 8.6, 9)
        gifts.forEach(({ p, f, bowl, x, z, s }, i) => {
          const come = pop(part(t, 2.5 + i * 0.15, 2.9 + i * 0.15)) * (1 - ramp(t, 10.2 + i * 0.05, 10.6 + i * 0.05)), th = part(t, s, s + 0.7), eat = hold(t, 7.2 + i * 0.12, 7.5 + i * 0.12, 9.7, 10)
          size(p.g, 1.3 * come); f.visible = t > 2.9 + i * 0.15 && th < 1; f.position.set(lerp(x * 0.95, 0, th), lerp(1.05, 0.55, th) + 0.75 * 4 * th * (1 - th), lerp(z * 0.95, 0, th)); f.rotation.z = 7 * th; f.scale.setScalar(1.25)
          p.armL.rotation.x = p.armR.rotation.x = th < 1 ? -2.9 * (1 - th) : -1.25 * eat; size(bowl, eat); bowl.position.y = 0.27 + 0.07 * Math.max(0, Math.sin(t * 5 + i)) * eat; p.g.position.y = 0.1 * Math.abs(Math.sin(t * 7 + i)) * hold(t, 7.8, 8, 9.4, 9.7)
        })
      },
      focus: 0.25 * close, look: [0.1, 1.35, -0.1], photo: 5.4,
    })

    // ---------- the Christmas market ----------
    const FU = 0.75, FV = 6.15, fair = kit.live(root, FU, 0, FV), WR = 1.12, WY = 1.4
    for (const z of [-0.2, 0.2]) { for (const s of [-1, 1]) kit.rod(fair, '#d8372f', [s * 0.62, 0, z * 1.5], [0, WY, z], 0.04); }
    kit.box(fair, '#8a5a3a', 1.6, 0.07, 0.85)
    const wheel = kit.live(fair, 0, WY, 0); for (const z of [-0.15, 0.15]) { kit.ring(wheel, '#ffffff', WR, 0.03, 0, 0, z); for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI + 0.39; kit.rod(wheel, '#ffffff', [Math.cos(a) * WR, Math.sin(a) * WR, z], [-Math.cos(a) * WR, -Math.sin(a) * WR, z], 0.018) } for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; kit.ball(wheel, kit.glow(i % 2 ? '#ffd76a' : '#ff6a5a', i % 2 ? '#f2d58a' : '#e0705f', 1.7), 0.045, Math.cos(a) * WR, Math.sin(a) * WR, z * 1.25) } } kit.disk(wheel, '#d9a53c', 0.13, 0.42, 0, 0, 0, 0.13, 14).geometry.translate(0, -0.21, 0); wheel.children[wheel.children.length - 1].rotation.x = Math.PI / 2
    kit.halo(fair, '#ffb85c', 3.6, 0, WY, 0.3, { strength: 0.28 })
    const cabins = Array.from({ length: 7 }, (_, i) => { const g = kit.live(fair); kit.box(g, ['#c8372d', '#3f8f5b', '#e2a63c', '#2f6fae'][i % 4], 0.3, 0.15, 0.24, 0, -0.32, 0); for (const s of [-1, 1]) kit.rod(g, '#e9e2d3', [s * 0.14, -0.2, 0], [0, 0, 0], 0.013); kit.ball(g, ['#f0c09a', '#8a5a3c', '#d9a06a'][i % 3], 0.065, 0, -0.1, 0); kit.ball(g, ['#ffd24a', '#ffffff', '#d9708a'][i % 3], 0.068, 0, -0.07, -0.01, 0.055); return g })
    const riding = 8, slot = TAU / riding // seven cabins and one empty place
    let turn = 0, held = 0, going = false
    const pose = () => { wheel.rotation.z = turn; cabins.forEach((c, i) => { const a = turn + (i + 1) * slot - Math.PI / 2; c.position.set(Math.cos(a) * WR, WY + Math.sin(a) * WR, 0) }) }
    pose()
    const stall = (x: number, z: number, turnY: number, roofC: string, ware: string) => { const g = kit.group(root, x + FU - 1.4, 0.03, z + FV - 2.4); g.rotation.y = turnY + 0.2; kit.box(g, '#a5714a', 0.85, 0.36, 0.5); kit.box(g, '#c99a6a', 0.92, 0.04, 0.6, 0, 0.36, 0.03); kit.box(g, '#7d5236', 0.85, 0.5, 0.05, 0, 0.36, -0.23); for (const s of [-1, 1]) kit.rod(g, '#7d5236', [s * 0.4, 0.36, 0.22], [s * 0.4, 0.85, 0.22], 0.02); const r = kit.cut(g, roofC, [[-0.45, 0], [0.45, 0], [0, 0.3]], 1, 0, 0.84, 0); r.rotation.y = Math.PI / 2; const w = kit.cut(g, snow, [[-0.36, 0.1], [0.36, 0.1], [0, 0.35]], 1.03, 0, 0.84, 0); w.rotation.y = Math.PI / 2; for (let i = 0; i < 5; i++) { kit.ball(g, ware, 0.06, -0.3 + i * 0.15, 0.44, 0.1); kit.ball(g, kit.glow('#ffd76a', '#f6e2a8', 1.7), 0.03, -0.4 + i * 0.2, 0.8, 0.42) } kit.halo(g, '#ffb85c', 1.3, 0, 0.6, 0.4, { strength: 0.45 }); return g }
    stall(3.3, -0.5, -0.75, '#c8372d', '#e2a63c'); stall(1.6, -0.45, -0.5, '#3f8f5b', '#c8372d'); stall(0.3, 0.15, -0.6, '#2f6fae', '#d9a06a'); const fry = stall(3.4, 0.75, -0.75, '#e2a63c', '#c98a4a')
    kit.lathe(fry, '#4b4853', [[0, 0], [0.12, 0], [0.16, 0.16], [0.13, 0.16], [0, 0.1]], 0.05, 0.4, 0.12)
    const cookie = kit.live(root); kit.ring(cookie, '#c98a4a', 0.24, 0.105); for (let i = 0; i < 9; i++) kit.ball(cookie, '#ffffff', 0.022, Math.cos(i * 0.7) * 0.24, Math.sin(i * 0.7) * 0.24, 0.1)
    const kid = kit.person(root, 0, 0, 0, { coat: '#d9708a', hat: '#ffd24a', trousers: '#4a5a8a', size: 1.15 })
    const track = new T.CatmullRomCurve3([[3.4, 0.55, 0.9], [2.9, 0.95, 1.4], [2.8, 0.38, 2.2], [2.5, 0.38, 3.1], [1.9, 0.38, 3.35], [1.4, 0.42, 2.75]].map((v) => new T.Vector3(v[0] + FU - 1.4, v[1], v[2] + FV - 2.4)))
    act('market', fair, {
      seconds: 12,
      cues: [[0.2, () => sound.hiss({ from: 2500, to: 3500, dur: 0.7, vol: 0.1 })], [0.8, () => sound.glide(300, 900, { dur: 0.3, vol: 0.09 })], [1.3, () => sound.tune('67:.5 69:.5 71:.5 72:.5 74:.5 76:.5 77:.5 79', { bpm: 260, voice: 'wood', vol: 0.12 })], [3.6, () => sound.tune('72 79', { bpm: 400, voice: 'glass' })], [4, () => sound.tune('72:1 76:.5 79:1 76:.5 77:1 74:.5 72:1.5 71:1 74:.5 77:1 74:.5 76:1 72:.5 67:1.5', { bpm: 190, voice: 'bell', vol: 0.11 })], ...[5.2, 6.2, 7.2, 8.2].map((s): [number, () => void] => [s, () => { sound.hiss({ from: 1800, to: 900, dur: 0.12, vol: 0.14 }); sparks.burst(cookie.getWorldPosition(new T.Vector3()), { n: 10, colors: ['#c98a4a', '#ffffff'], up: 1, speed: 0.8 }) }]), [9.9, () => sound.tune('48 45:2', { bpm: 260, voice: 'brass', vol: 0.09 })]],
      play(t) {
        if (t > 0 && !going) held = turn
        going = t > 0
        const next = Math.ceil(held / TAU) * TAU, ride = part(t, 3.9, 9.6), spin = ride * TAU
        if (going) { turn = lerp(held, next, ramp(t, 0, 3.4)) + spin; pose() }
        const a = spin - Math.PI / 2, aboard = t > 3.7, off = ramp(t, 9.7, 10.2), sx = FU + Math.cos(a) * WR, sy = WY + Math.sin(a) * WR
        const bites = [5.2, 6.2, 7.2, 8.2].filter((s) => t > s).length
        const roll = part(t, 0.7, 3.6), v = track.getPoint(roll)
        cookie.visible = t > 0.3 && bites < 4 && t < 11.9
        cookie.position.set(aboard ? sx : v.x, aboard ? sy - 0.2 : v.y + 0.12 * Math.abs(Math.sin(t * 7)) * (roll > 0.3 ? 1 : 0), aboard ? FV + 0.38 : v.z); cookie.rotation.set(0, aboard ? 0 : -0.6, aboard ? 0 : -t * 7); cookie.scale.setScalar(Math.max(0.01, (part(t, 0.3, 0.7) * 1.15) * (1 - bites * 0.2)))
        const chase = part(t, 1.2, 3.75), w = track.getPoint(0.12 + 0.88 * chase), full = 1 + 0.6 * ramp(t, 5.2, 8.4) * (1 - ramp(t, 11, 11.6))
        kid.g.visible = t > 0.6 && t < 11.7
        kid.g.position.set(aboard ? lerp(sx, FU + 0.35, off) : w.x, aboard ? lerp(sy - 0.32, 0.05, off) + 0.25 * hop(t, 9.7, 10.2) : 0.05 + 0.12 * Math.abs(Math.sin(t * 10)), aboard ? lerp(FV + 0.4, FV + 0.95, off) : w.z + 0.15)
        kid.g.scale.set(1.15 * full, 1.15 * part(t, 0.6, 0.9) * (1 - ramp(t, 11.3, 11.7)) + 0.01, 1.15 * full); kid.g.rotation.y = aboard ? -0.4 : lerp(0.2, -1.9, ramp(chase, 0.45, 0.85))
        kid.legL.rotation.x = aboard ? -1.3 * (1 - off) : 0.9 * Math.sin(t * 14); kid.legR.rotation.x = aboard ? -1.3 * (1 - off) : -0.9 * Math.sin(t * 14)
        kid.armL.rotation.x = kid.armR.rotation.x = aboard ? -1.6 * (1 - off) - 0.3 * Math.sin(t * 9) * (1 - off) - 0.7 * off : -1.6
      },
      idle(_, dt) { turn += dt * 0.25; pose() },
      walk: [[0, 18, 27, 0.68]], focus: 0.42 * close, look: [0.2, 1.4, 0], photo: 6.5,
    })

    // ---------- the hot dog ----------
    const kiosk = kit.live(root, -4.6, 0, 10.1); kiosk.rotation.y = -0.42
    kit.box(kiosk, '#c9ccd0', 1.8, 0.05, 1.2); kit.box(kiosk, '#2f5f8f', 1.55, 1, 0.95, 0, 0.03, 0); kit.box(kiosk, kit.glow('#ffe0a0', '#e9dcc0'), 1.1, 0.42, 0.04, -0.08, 0.42, 0.47); kit.box(kiosk, '#ffffff', 1.25, 0.05, 0.24, -0.08, 0.37, 0.55); kit.box(kiosk, '#24304a', 1.75, 0.1, 1.2, 0, 1.02, 0.04); kit.box(kiosk, snow, 1.68, 0.05, 1.12, 0, 1.12, 0.04); kit.sign(kiosk, 'PØLSER', 0.2, -0.08, 0.95, 0.58, { bg: '#ffd24a', ink: '#8a2432' })
    const cookie2 = kit.person(kiosk, -0.1, 0.12, 0.33, { coat: '#ffffff', hair: '#6d4630', size: 1.2 }); cookie2.g.visible = true
    const HOME: V3 = [0, 1.36, 0.1], dog = kit.live(kiosk, ...HOME), meat = kit.live(dog); kit.rod(meat, '#b84a2e', [-0.62, 0, 0], [0.62, 0, 0], 0.17); for (const s of [-1, 1]) kit.ball(meat, '#b84a2e', 0.17, s * 0.62, 0, 0)
    for (const x of [-0.45, 0, 0.45]) { const m = kit.box(meat, '#8a2f1e', 0.05, 0.02, 0.18, x, 0.155, 0.02); m.rotation.y = 0.5 }
    const wrap = kit.live(dog); kit.mesh(wrap, new T.CylinderGeometry(0.21, 0.21, 0.86, 18, 1, false).rotateZ(Math.PI / 2), '#f0dcae'); for (const [x, y, z] of [[-0.2, 0.19, 0.08], [0.15, 0.17, 0.12], [0.3, 0.2, -0.03], [-0.05, 0.12, 0.17]]) kit.ball(wrap, '#c99a5a', 0.05, x, y, z, 0.02, 0.04)
    const sauce = kit.live(dog); for (const [c, z] of [['#d8202a', -0.05], ['#ffc72e', 0.08]] as const) kit.tube(sauce, c, Array.from({ length: 11 }, (_, i): V3 => [-0.6 + i * 0.12, 0.215 - Math.abs(z) * 0.25, z + (i % 2 ? 0.045 : -0.045)]), 0.028)
    const blanket = kit.live(kiosk); kit.disk(blanket, '#f0dcae', 0.6, 0.035); for (let i = 0; i < 8; i++) kit.ball(blanket, '#c99a5a', 0.07, Math.cos(i * 2.1) * (0.15 + 0.05 * i), 0.035, Math.sin(i * 2.1) * (0.15 + 0.05 * i), 0.01)
    const eaters = [[-0.62, '#c8372d', '#ffd24a'], [0, '#3f8f5b', ''], [0.62, '#7a4d8c', '#ffffff']].map(([x, coat, hat], i) => ({ p: kit.person(kiosk, x as number, 0.04, 1.3, { coat: coat as string, hat: (hat as string) || undefined, hair: ['#e0b04a', '#2b2024', '#8a4a2a'][i], size: 1.35, turn: [0.3, 2.9, -0.3][i] }), x: x as number }))
    const munch = [5.2, 5.7, 6.2, 6.7, 7.2]
    secret('polse', kiosk, {
      seconds: 9.5,
      cues: [[0.2, () => sound.hiss({ from: 3000, to: 4500, dur: 0.6, vol: 0.1 })], [0.5, () => sound.glide(250, 900, { dur: 0.7, vol: 0.1 })], [1.6, () => sound.glide(700, 400, { dur: 0.7, vol: 0.06 })], [2.6, () => { sound.note(50, { voice: 'wood', vol: 0.25 }); sparks.burst(at(kiosk, 0, 1.1, 1.3), { n: 22, colors: ['#f0dcae', '#ffffff'] }) }], [3.3, () => sound.hiss({ from: 400, to: 900, dur: 0.6, vol: 0.16 })], [4.2, () => sound.tune('72 76 79:2', { bpm: 320, voice: 'brass', vol: 0.09 })], ...munch.map((s): [number, () => void] => [s, () => { sound.hiss({ from: 1500, to: 700, dur: 0.14, vol: 0.18 }); sparks.burst(at(kiosk, 0, 1, 1.4), { n: 12, colors: ['#b84a2e', '#f0dcae', '#ffc72e'], up: 1.4 }) }]), [7.7, () => sound.tune('48 43:2', { bpm: 260, voice: 'brass', vol: 0.09 })], [8.8, () => sound.glide(200, 700, { dur: 0.25, vol: 0.09 })]],
      play(t) {
        const jump = part(t, 0.5, 2.6), eaten = munch.filter((s) => t > s).length / munch.length, back = t > 8.7
        const over: V3 = [0, 0.98, 1.36]
        dog.visible = eaten < 1 || back
        if (back) { dog.position.set(...HOME); dog.scale.setScalar(Math.max(0.01, pop(part(t, 8.8, 9.3)))); dog.rotation.set(0, 0, 0) }
        else { dog.position.set(0, lerp(HOME[1], over[1], jump) + 0.75 * 4 * jump * (1 - jump) + 0.08 * hop(t, 4.1, 4.5), lerp(HOME[2], over[2], jump)); dog.rotation.set(TAU * 2 * ramp(jump, 0, 1), 0, 0.05 * Math.sin(t * 9) * (jump < 1 ? 0 : 1)); dog.scale.set(Math.max(0.01, 1.15 - eaten * 1), 1.15, 1.15) }
        // The flatbread comes out of the hatch like a flying carpet, and closes round it.
        const fly = part(t, 1.3, 2.55); blanket.visible = t > 1.3 && t < 2.62; blanket.position.set(0, lerp(0.6, 0.82, fly) + 0.5 * 4 * fly * (1 - fly), lerp(0.6, 1.36, fly)); blanket.rotation.set(0.35 * Math.sin(t * 9) * (1 - fly), t * 3, 0); blanket.scale.setScalar(0.3 + 0.75 * fly)
        const tight = t > 2.6 && !back ? pop(part(t, 2.6, 3)) : 0; wrap.visible = tight > 0; wrap.scale.set(1, Math.max(0.01, tight), Math.max(0.01, tight)); const sq = back ? 0 : ramp(t, 3.3, 3.9); sauce.visible = sq > 0; sauce.scale.x = Math.max(0.01, sq)
        eaters.forEach(({ p, x }, i) => { const face = ramp(t, 0.9, 1.4) * (1 - ramp(t, 8.7, 9.3)), carry = hold(t, 2, 2.4, 7.2, 7.5), full = 1 + 0.45 * ramp(t, 5.2, 7.2) * (1 - ramp(t, 8.7, 9.3)); p.g.rotation.y = lerp([0.3, 2.9, -0.3][i], 0, face); p.g.position.set(x, 0.04 + 0.06 * Math.abs(Math.sin(t * 12 + i)) * hold(t, 5, 5.2, 7, 7.2), 1.3); p.g.scale.set(1.35 * full, 1.35, 1.35 * full); p.armL.rotation.x = p.armR.rotation.x = -2.9 * carry - 0.9 * hold(t, 7.6, 7.9, 8.6, 9); p.head.rotation.x = -0.4 * hold(t, 0.7, 1, 7, 7.3) })
      },
      idle(t) { dog.position.y = HOME[1] + 0.05 * Math.abs(Math.sin(t * 2.2)); dog.rotation.z = 0.06 * Math.sin(t * 2.2) },
      focus: 0.27 * close, look: [0, 1.5, 0.5], photo: 4.5,
    })

    // ---------- russ ----------
    const lot = kit.live(root, 3.3, 0, 10); lot.rotation.y = -0.38
    const van = kit.live(lot, 0, 0.05, 0), vred = '#d0202c'
    kit.box(van, vred, 1.9, 0.62, 0.8, 0, 0.14, 0); kit.box(van, vred, 1.45, 0.36, 0.76, -0.2, 0.74, 0); kit.box(van, '#a8d3e2', 1.3, 0.24, 0.79, -0.2, 0.79, 0); kit.box(van, vred, 0.06, 0.26, 0.8, -0.2, 0.78, 0); kit.box(van, vred, 0.06, 0.26, 0.8, -0.62, 0.78, 0); kit.box(van, '#a8d3e2', 0.06, 0.26, 0.66, 0.52, 0.79, 0); kit.box(van, '#e9e6df', 0.05, 0.1, 0.84, 0.95, 0.16, 0)
    for (const x of [-0.6, 0.6]) for (const s of [-1, 1]) { const w = kit.disk(van, '#22202b', 0.18, 0.1, x, 0.14, s * 0.4 - 0.05, 0.18, 16); w.rotation.x = Math.PI / 2; const h = kit.disk(van, '#c9ccd0', 0.09, 0.115, x, 0.14, s * 0.4 - 0.056, 0.09, 12); h.rotation.x = Math.PI / 2 }
    for (const s of [-1, 1]) kit.ball(van, kit.glow('#fff2b8', '#fff7dd'), 0.07, 0.95, 0.4, s * 0.28)
    kit.sign(van, 'RUSS', 0.34, -0.1, 0.45, 0.41, { bg: '#d0202c', ink: '#ffffff', font: '900 104px Arial, sans-serif' })
    const drift = kit.live(van, 0, 1.08, 0); kit.ball(drift, snow, 0.8, -0.2, 0.02, 0, 0.15, 0.4); kit.ball(drift, snow, 0.2, 0.78, -0.3, 0, 0.07, 0.34)
    const mound = kit.live(lot); for (const [x, z, r] of [[-0.9, 0.5, 0.26], [0.95, 0.5, 0.24], [0.25, 0.58, 0.18]]) kit.ball(mound, snow, r, x, 0.02, z, r * 0.6)
    const horn = kit.live(van, -0.2, 1.1, 0); for (const s of [-1, 1]) { kit.box(horn, '#2b2833', 0.36, 0.3, 0.3, s * 0.32, 0, 0); kit.disk(horn, '#8b8790', 0.1, 0.02, s * 0.32, 0.15, 0.15).rotation.x = Math.PI / 2 }
    const may = kit.live(lot, 0.1, 0.03, 0.6); kit.disk(may, '#86c25c', 1.75, 0.03, 0, 0, 0, 1.75, 40); for (let i = 0; i < 22; i++) { const a = i * 2.4, r = 0.45 + 0.055 * i; kit.ball(may, i % 3 ? '#ffd93b' : '#ffffff', 0.045, Math.cos(a) * r, 0.05, Math.sin(a) * r) }
    const grads = ([[-1.15, 0.95, vred, '#e0b04a'], [-0.4, 1.3, vred, '#2b2024'], [0.4, 1.3, '#2456a8', '#8a4a2a'], [1.15, 0.95, vred, '#6d4630']] as [number, number, string, string][]).map(([x, z, c, hair], i) => {
      const p = kit.person(lot, x, 0.05, z, { coat: '#f4f1ea', trousers: c, hair, skin: ['#f0c09a', '#8a5a3c', '#f0c09a', '#d9a06a'][i], size: 1.4 })
      kit.lathe(p.g, c, [[0, 0], [0.108, 0], [0.102, 0.1], [0, 0.12]], 0, 0.135, 0, 12); for (const s of [-1, 1]) kit.rod(p.g, c, [s * 0.05, 0.23, 0.085], [s * 0.045, 0.34, 0.05], 0.014)
      kit.disk(p.head, c, 0.095, 0.05, 0, 0.115, -0.01, 0.12, 14); kit.box(p.head, '#1d1a26', 0.13, 0.012, 0.08, 0, 0.11, 0.1); const tie = kit.live(p.head, 0.09, 0.14, 0); kit.rod(tie, '#1d1a26', [0, 0, 0], [0.09, -0.12, 0.02], 0.01); kit.ball(tie, c, 0.025, 0.09, -0.14, 0.02)
      return { p, x, z }
    })
    const kids = [[-0.95, 2.1, '#ffd24a', '#2f6fae'], [0.85, 2.15, '#7fd0e8', '#d9708a']].map(([x, z, coat, hair], i) => ({ p: kit.person(lot, 0, 0, 0, { coat: coat as string, trousers: hair as string, hair: i ? '#e0b04a' : '#2b2024', size: 1.02 }), x: x as number, z: z as number }))
    const flyers = Array.from({ length: 14 }, (_, i) => { const g = kit.live(lot); kit.box(g, '#ffffff', 0.17, 0.11, 0.015); kit.box(g, i % 4 === 2 ? '#2456a8' : vred, 0.06, 0.07, 0.02, -0.04, 0.02, 0); return g })
    const pile = kit.live(kids[1].p.g, 0, 0.3, 0.17); for (let i = 0; i < 16; i++) kit.box(pile, i % 3 ? '#ffffff' : i % 2 ? vred : '#ffd24a', 0.2, 0.05, 0.14, 0.015 * Math.sin(i * 2.2), i * 0.055, 0)
    secret('russ', lot, {
      seconds: 11.5,
      cues: [[0.2, () => { sound.note(58, { voice: 'brass', dur: 0.25, vol: 0.14 }); sound.note(62, { voice: 'brass', dur: 0.25, vol: 0.14 }) }], [0.6, () => { sound.note(58, { voice: 'brass', dur: 0.6, vol: 0.14 }); sound.note(62, { voice: 'brass', dur: 0.6, vol: 0.14 }) }], [0.9, () => { sound.hiss({ from: 400, to: 1500, dur: 0.6, vol: 0.14 }); sparks.burst(at(van, -0.2, 1.2, 0), { n: 40, colors: ['#ffffff'], up: 2.4, speed: 1.8 }) }], ...Array.from({ length: 28 }, (_, i): [number, () => void] => [2 + i * 0.24, () => { sound.note(i % 2 ? 62 : 36, { voice: 'wood', dur: 0.08, vol: i % 2 ? 0.07 : 0.26 }); if (i % 4 === 0) sound.note([69, 72, 67, 74][(i / 4) % 4], { voice: 'brass', dur: 0.3, vol: 0.05 }) }]), [4, () => sparks.burst(at(lot, 0, 1.2, 1.2), { n: 30, colors: [vred, '#ffffff', '#2456a8'], up: 2.4 })], [8.8, () => { sound.glide(500, 150, { dur: 0.6, vol: 0.09 }); sparks.burst(kids[1].p.g.localToWorld(new T.Vector3(0, 0.9, 0.2)), { n: 24, colors: ['#ffffff', vred, '#ffd24a'], up: 1.4 }) }], [10.2, () => sound.hiss({ from: 900, to: 300, dur: 0.9, vol: 0.09 })]],
      play(t) {
        const spring = ramp(t, 0.9, 2) * (1 - ramp(t, 10.2, 11.2)), beat = Math.abs(Math.sin((t - 2) * (Math.PI / 0.48)))
        drift.scale.setScalar(Math.max(0.01, 1 - spring)); mound.scale.setScalar(Math.max(0.01, 1 - spring)); drift.visible = mound.visible = spring < 0.98
        size(may, spring); size(horn, pop(part(t, 1.4, 1.8)) * (1 - ramp(t, 9.9, 10.3)) * (1 + 0.1 * beat)); van.position.y = 0.05 + 0.05 * beat * hold(t, 2, 2.2, 9.6, 9.9) + 0.03 * Math.sin(t * 40) * hold(t, 0.1, 0.2, 0.8, 0.9)
        grads.forEach(({ p, x, z }, i) => {
          const s = 1.6 + i * 0.2, k = part(t, s, s + 0.6) * (1 - ramp(t, 9.6 + i * 0.1, 10.2 + i * 0.1)), dance = hold(t, 2.8, 3.1, 9.2, 9.6), throwing = hold(t, 3.8, 4.1, 7.6, 7.9)
          size(p.g, 1.4 * k); p.g.position.set(lerp(x * 0.5, x, k), 0.05 + 0.9 * 4 * k * (1 - k) * 0.6 + 0.2 * dance * Math.abs(Math.sin((t - 2) * 6.5 + i)), lerp(0.3, z, k)); p.g.rotation.y = 0.35 * dance * Math.sin(t * 3.2 + i)
          p.armL.rotation.set(0, 0, -dance * (2.3 + 0.4 * Math.sin(t * 13 + i))); p.armR.rotation.set(-0.6 * throwing * Math.sin(t * 9 + i), 0, dance * (2.2 + 0.4 * Math.sin(t * 13 + i)))
        })
        flyers.forEach((g, i) => { const s = 3.9 + i * 0.28, k = part(t, s, s + 0.95), who = grads[i % 4], to = kids[i % 2]; g.visible = k > 0 && k < 1; g.position.set(lerp(who.x, to.x, k), lerp(0.9, 0.4, k) + 1.1 * 4 * k * (1 - k), lerp(who.z, to.z, k)); g.rotation.set(t * 7 + i, t * 5, 0); g.scale.setScalar(1.25) })
        kids.forEach(({ p, x, z }, i) => {
          const come = part(t, 2.6 + i * 0.2, 3.7 + i * 0.2), go = ramp(t, 9.8, 10.7), far_ = i ? 1.7 : -2.1, home = i ? 0.3 : 1.2; size(p.g, 1.02 * Math.min(1, come * 4) * (1 - part(go, 0.8, 1)))
          p.g.position.set(lerp(lerp(far_, x, ramp(come, 0, 1)), far_, go), 0.05 + 0.16 * Math.abs(Math.sin(t * 8 + i)) * hold(t, 3.8, 4, 7.6, 8), lerp(lerp(home, z, ramp(come, 0, 0.8)), home, go)); p.g.rotation.y = i ? lerp(-1.6, lerp(-2.5, -0.35, ramp(t, 7.7, 8.1)), come) : lerp(1.6, lerp(2.5, 0.35, ramp(t, 7.7, 8.1)), come); p.walk(t * 13, come < 1 || go > 0 ? 0.8 : 0)
          if (come === 1 && go === 0) p.armL.rotation.x = p.armR.rotation.x = i ? -1.35 : -2.6 + 0.3 * Math.sin(t * 10)
        })
        const tall = ramp(t, 4.6, 8); pile.visible = t > 4.6 && t < 9.4; pile.scale.set(1, Math.max(0.02, tall), 1); pile.rotation.z = 0.12 * Math.sin(t * 5) * tall - 1.4 * ramp(t, 8.5, 8.95)
      },
      focus: 0.29 * close, look: [0, 1, 0.4], photo: 6.6,
    })

    // ---------- trees, lamps, people ----------
    const frosted = (x: number, z: number, h: number) => {
      const g = kit.group(root, x, 0, z); g.scale.setScalar(h); g.rotation.y = dice(x, z) * TAU
      kit.disk(g, '#6b5548', 0.06, 0.55, 0, 0, 0, 0.045, 6); for (let i = 0; i < 4; i++) { const a = i * 1.6; kit.rod(g, '#6b5548', [0, 0.45, 0], [Math.cos(a) * 0.25, 0.85, Math.sin(a) * 0.25], 0.025) }
      kit.ball(g, '#dfe9ef', 0.3, 0, 0.95, 0, 0.28); kit.ball(g, '#eef4f7', 0.2, 0.22, 0.8, 0.05); kit.ball(g, '#d3e0e8', 0.2, -0.19, 0.82, -0.08)
      for (let i = 0; i < 7; i++) { const a = i * 2.4, y = 0.75 + 0.06 * i, r = 0.31 - 0.02 * i; kit.ball(g, kit.glow('#ffd98a', '#f7ecd2', 1.7), 0.026, Math.cos(a) * r, y, Math.sin(a) * r) }
    }
    // Avenues on both sides of the ice, the edge of the palace park in the west, and a few by the southern street.
    for (const [x, z, h] of [[-7.6, 2.85, 1.05], [-6.1, 2.8, 1.15], [-4.5, 2.85, 1.05], [-2.9, 2.8, 1.1], [-7.5, 7.1, 1], [-4.6, 7.1, 1], [-16.3, 3.3, 1.2], [-16.2, 5.9, 1.15], [-15.9, 7.4, 1.05], [-17.4, 0.3, 1.1], [-1.6, 9.6, 1.05], [0.6, 9.3, 1], [6.1, 9.5, 1.05], [6.4, 11.4, 1.1]]) frosted(x, z, h)
    for (const [x, z, h] of [[-13.4, -6.4, 1.5], [-14.8, -5.7, 1.3], [-12.3, -7.9, 1.3], [17.2, 3.7, 1.1], [15.3, 5.7, 1.1], [16.2, 6.4, 1.3], [-4.6, -7.1, 1.2], [3.2, -7.3, 1.2], [-2.6, -12, 1.4], [3.6, -12.1, 1.3], [9.9, -9.7, 1.1], [-7.4, -11, 1.2], [13.6, -6.1, 1.2], [14.7, -6.4, 1], [15.7, 10, 1.2], [14.6, 11.4, 1.1], [-15.2, 9.9, 1.2], [-12, 12.4, 1.3]]) kit.spruce(root, x, z, h, 0, { snow: true })
    // The rest of the town: plain houses, low enough to look over.
    for (const [x, z, w, d, h, c] of [
      [-7, -0.35, 1.9, 1.7, 1.5, '#d9c3a5'], [-4.75, -0.35, 2.1, 1.7, 1.75, '#c9b8b0'], [-2.45, -0.35, 1.9, 1.7, 1.6, '#e3d3b4'], [5.1, -0.5, 2, 1.7, 2, '#d6b79a'], [7.3, -0.5, 1.9, 1.7, 1.8, '#dcd3c4'], [10.8, -0.6, 1.9, 1.7, 1.75, '#cdbfae'],
      [-6.2, -3.4, 1.7, 1.7, 1.3, '#c7a18c'], [-3.6, -3.4, 2.8, 1.7, 1.45, '#ddd0ba'], [1.6, -3.4, 3, 1.6, 1.6, '#c4ccd0'], [6.1, -3.5, 3.2, 1.6, 1.5, '#d9c3a5'], [11.9, -3.5, 2.8, 1.6, 1.5, '#c9b8b0'],
      [-6.6, -7, 2.4, 2, 1.25, '#dcd3c4'], [1.3, -7.4, 2.8, 2, 1.2, '#e3d3b4'], [-2.8, -7.2, 2.4, 1.9, 1.35, '#c7a18c'], [5.2, -7.2, 2.3, 1.9, 1.3, '#c4ccd0'], [7.7, -7.2, 1.9, 1.9, 1.45, '#d9b98f'], [11.3, -7, 2.7, 1.7, 1.25, '#ddd0ba'],
      [-4.9, -10.4, 2.6, 1.6, 1.3, '#d6b79a'], [0.9, -10.6, 2.5, 1.7, 1.45, '#c9b8b0'], [5.7, -10.5, 2.8, 1.6, 1.25, '#e3d3b4'],
      [12.1, 4.3, 2.6, 1.6, 1.15, '#c7a18c'], [11.4, 6.4, 2.4, 1.4, 1.1, '#dcd3c4'],
      [-11.3, 9.75, 1.7, 1.2, 1.05, '#e3d3b4'], [-13.6, 9.9, 2, 1.5, 1.7, '#e9dcc6'], [14, 9.5, 1.7, 1.2, 1.1, '#e3d3b4'], [3.4, 14.6, 2.5, 1.3, 0.95, '#c7a18c'], [6.6, 14.5, 2.4, 1.3, 0.9, '#d9c3a5'], [7.9, 9.6, 1.6, 1.3, 0.95, '#c4ccd0'], [11, 9.4, 2, 1.1, 1, '#c9a992'],
    ] as [number, number, number, number, number, string][]) kit.block(root, c, w, h, d, x, z, { roof: snow, floors: h > 1.7 ? 3 : 2, bays: Math.round(w * 1.4) }), kit.box(root, kit.glow('#ffd590', '#a9bcc2'), w * 0.86, 0.26, 0.05, x, 0.04, z + d / 2 + 0.015), kit.box(root, ['#8a2432', '#2f6b5a', '#24406e', '#c98a3c'][Math.floor(dice(x, z) * 4)], w * 0.9, 0.05, 0.2, x, 0.34, z + d / 2 + 0.09)
    // The big Christmas tree on the university square.
    kit.spruce(root, -11.5, 0.1, 2.1, 0, { snow: true }); for (let i = 0; i < 26; i++) { const k = i / 26, a = i * 2.4, r = 0.62 * (1 - k) + 0.04; kit.ball(root, i % 3 ? kit.glow('#ffd98a', '#f2d58a', 1.8) : '#c8202f', i % 3 ? 0.045 : 0.055, -11.5 + Math.cos(a) * r, 0.5 + k * 1.6, 0.1 + Math.sin(a) * r) } kit.ball(root, kit.lit('#ffe27a'), 0.11, -11.5, 2.35, 0.1); kit.halo(root, '#ffcf7a', 2.6, -11.5, 1.3, 0.2, { strength: 0.35 })
    // Garlands over the street.
    for (const x of [-9.4, -1, 9.2]) { for (const z of [KJ - 0.78, KJ + 0.78]) kit.rod(root, '#33394a', [x, 0, z], [x, 1.75, z], 0.025); kit.tube(root, '#3f7f55', [[x, 1.72, KJ - 0.78], [x, 1.45, KJ - 0.38], [x, 1.38, KJ], [x, 1.45, KJ + 0.38], [x, 1.72, KJ + 0.78]], 0.045); for (let i = 0; i < 7; i++) { const k = i / 6; kit.ball(root, kit.glow('#ffd76a', '#f6e2a8', 1.8), 0.05, x, 1.72 - 0.34 * Math.sin(k * Math.PI) - 0.06, lerp(KJ - 0.78, KJ + 0.78, k)) } const s = kit.cone(root, kit.glow('#ffb347', '#e2b04a', 1.6), 0.13, 0.17, x, 1.12, KJ, 5); s.name = 'star' }
    for (const [x, z] of [[-15.6, 2.7], [-12.4, 2.7], [-5.3, 2.75], [-1.9, 2.7], [4.2, 2.65], [-9, 7.3], [-5.3, 7.2], [2.3, 7.35], [-6.4, 8.7], [-2.6, 8.7], [1.4, 8.7], [5.6, 8.7], [15.6, 2]]) kit.lamp(root, x, z, 0, 0.95)
    for (const [x, z, c, a, hat] of [[-3.2, 1.78, '#7a4d8c', 1.4, '#ffd24a'], [-7, 1.78, '#2f6fae', -1.2, ''], [1.7, 4.2, '#3f8f5b', 0.6, '#c8202f'], [0.5, 4.3, '#c8553d', 2.2, ''], [7, 1.78, '#e2a63c', -1.5, '#ffffff'], [-10.6, 3.4, '#8a5a9e', 2.4, '#3f8f5b'], [2.2, 8.7, '#4f8f8b', 1.2, '#e2a63c'], [11.4, 1.7, '#c8553d', -1.5, '#ffd24a'], [-14.2, 1.78, '#3f8f8b', 1.5, ''], [-8.4, -1, '#d9708a', 0.2, '#ffffff']] as [number, number, string, number, string][]) { const g = doll(root, c, { hat, scarf: '#ffffff' }); g.position.set(x, 0.05, z); g.rotation.y = a; g.scale.setScalar(1.15) }
    // The blue tram goes up and down Stortingsgata, and somebody has been busy with the snow.
    const tram = kit.live(root)
    for (const d of [-0.13, 0.13]) kit.path(root, '#7d7a7a', [[-16.7, TRAM + d], [-6, TRAM + d], [2, TRAM + d], [16.7, TRAM + d]], 0.035, { y: 0.04 })
    for (const n of [-1, 0, 1] as const) { vehicles.railcar(kit, tram, 'oslotram', { len: 1.18, h: 0.42, w: 0.44, y: 0.11, x: n * 1.2, nose: n, to: ['12 Kjelsås', '12 Majorstuen'] }); kit.box(tram, snow, n ? 0.85 : 1.05, 0.04, 0.38, n * 1.12, 0.56, 0) }
    kit.rod(tram, '#33394a', [0.15, 0.6, 0], [-0.1, 0.9, 0], 0.014)
    { // Tram 12 goes between the City Hall and the harbour.
      const QUAY = [[-16, 12.4], [-13.6, 13.3], [-11.4, 13.66], [-8.4, 13.66], [-5, 13.64], [-3, 13.45], [0, 13.4], [6, 13.4], [14.6, 13.4]] as const, line = new T.CatmullRomCurve3(QUAY.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal')
      for (const s of [-0.12, 0.12]) kit.path(root, '#7d7a7a', Array.from({ length: 81 }, (_, i): [number, number] => { const v = line.getPointAt(i / 80), d = line.getTangentAt(i / 80); return [v.x - d.z * s, v.z + d.x * s] }), 0.035, { y: 0.045 })
      waters('tram-oslo', { lane: onRails([[curved(line, 0.05)]], [[0.2, 13.4, 'Kontraskjæret']]), size: 1.55, far: 2, across: true })
    }
    // Christmas trees for sale, by the kiosk.
    for (const [x, z, h] of [[-0.75, 10.9, 0.62], [-0.2, 10.75, 0.78], [0.4, 10.85, 0.66], [0.95, 10.75, 0.72], [-0.45, 11.45, 0.55], [0.75, 11.4, 0.58]]) kit.spruce(root, x, z, h, 0, { snow: true })
    for (const x of [-1.1, 1.3]) kit.rod(root, '#6b5548', [x, 0, 11.1], [x, 1.05, 11.1], 0.025); for (let i = 0; i < 9; i++) kit.ball(root, kit.glow(['#ffd76a', '#ff8a6a', '#8fe0b0'][i % 3], '#f6e2a8', 1.7), 0.045, -1.1 + i * 0.3, 1.03 - 0.24 * Math.sin((i / 8) * Math.PI), 11.1); kit.sign(root, 'JULETRÆR', 0.22, 0.1, 0.28, 11.75, { bg: '#2f6b4a', ink: '#ffffff' })
    // Everybody who is just passing: trams, cars, people with parcels.
    for (const [x, z, a, c] of [[9.25, 3.4, Math.PI / 2, '#3b7ea1'], [9.25, -7, Math.PI / 2, '#c8553d'], [-0.95, -2.6, Math.PI / 2, '#e9e6df'], [-8.5, -10.7, Math.PI / 2, '#4f8f8b'], [9.25, 10.8, -Math.PI / 2, '#e2a63c'], [3.4, -8.95, 0, '#7a4d8c']] as const) { const g = kit.car(root, c, x, 0.03, z); g.rotation.y = a; g.userData.live = false }
    for (const [x, z, c, a] of [[-7.6, 10.2, '#c8372d', 2.6], [-9.2, 10.4, '#3b7ea1', -2.4], [-9, 9.8, '#e2a63c', 0.8], [-5.6, 13.1, '#3f8f5b', 0.3], [-10.6, 12.9, '#d9708a', 0.2], [-1.3, 11.8, '#4a6a3a', 0.8], [1.5, 11.6, '#c8553d', -1.2], [14.6, 2.55, '#2f6fae', 2.6], [6.2, 12.2, '#8a5a9e', 0.5], [-3.6, -8.6, '#4f8f8b', 1.2], [2.6, -4.6, '#c8372d', -1.3], [12.9, 1.66, '#24406e', 0.4]] as const) { const g = doll(root, c, { hat: ['#ffffff', '#c8202f', '#ffd24a'][Math.floor(dice(x, z) * 3)], scarf: '#ffffff' }); g.position.set(x, 0.04, z); g.rotation.y = a; g.scale.setScalar(1.15); g.userData.live = false }
    for (const [x, z] of [[-10.4, 10.7], [-6.2, 10.4], [-5.4, 13.05], [-1.6, 13.08], [5, 12.2], [11.4, 12.2], [15.3, -1.35], [12.4, -9.3], [-1.7, -9.3]]) kit.lamp(root, x, z, 0, 0.95)
    const ferry = ships.nesoddenBoat(kit, kit.live(root, 0, 0, 15.5), 1.9), cars = ['#c8372d', '#f4f1ea', '#2f6fae', '#3a3f4a'].map((c) => kit.car(root, c))
    const busy = Array.from({ length: 9 }, (_, i) => { const p = kit.person(root, 0, 0.05, 0, { coat: ['#c8553d', '#2f6fae', '#3f8f5b', '#e2a63c', '#7a4d8c'][i % 5], hat: ['#ffffff', '#c8202f', '#ffd24a', '#24406e'][i % 4], size: 1.1 }); if (i % 3 === 0) { kit.box(p.armR, '#c8202f', 0.1, 0.13, 0.13, 0.04, -0.3, 0); kit.box(p.armR, '#ffd76a', 0.105, 0.13, 0.025, 0.04, -0.3, 0) } return p })
    const ends = (g: T.Object3D, k: number, sc = 1) => g.scale.setScalar(sc * Math.max(0.01, Math.min(1, k * 14, (1 - k) * 14)))
    every((t) => {
      const w = (t * 0.028 + 0.35) % 2, k = w % 1; tram.position.set(lerp(-14.8, 14.8, w < 1 ? k : 1 - k), 0, TRAM); ends(tram, k)
      cars.forEach((g, i) => { const far = i > 1, u = (t * 0.045 + i * 0.37) % 1, back = i % 2; g.position.set(lerp(far ? -7.8 : -5.8, far ? 15 : 12.6, back ? 1 - u : u), 0.03, (far ? -5 : 12.7) + (back ? -0.16 : 0.16)); g.rotation.y = back ? Math.PI : 0; ends(g, u) })
      // One stream each way, at one pace: the street is too narrow to overtake.
      busy.forEach((p, i) => { const back = i % 2, u = (t * (back ? 0.0115 : 0.013) + ((i >> 1) + 0.25 * dice(i)) / (back ? 4 : 5)) % 1; p.g.position.set(lerp(-16.8, 16.4, back ? 1 - u : u), 0.05, (back ? KJ - 0.36 : KJ + 0.42) - 0.1 * ramp(back ? 1 - u : u, 0.8, 1)); p.g.rotation.y = back ? -Math.PI / 2 : Math.PI / 2; p.walk(t * 6 + i * 2, 0.6); ends(p.g, u, 1.1) })
      const f = (t * 0.02) % 1; ferry.position.set(lerp(-7.6, 0, 0.5 - 0.5 * Math.cos(f * TAU)), 0.06 + 0.015 * Math.sin(t * 1.6), 15.2 + 0.25 * Math.sin(f * TAU)); ferry.rotation.y = f < 0.5 ? 0 : Math.PI
    })
    const man = kit.group(root, -2.5, 0, 11.2); man.rotation.y = -0.42; man.scale.setScalar(1.25); kit.ball(man, '#ffffff', 0.32, 0, 0.26, 0); kit.ball(man, '#ffffff', 0.23, 0, 0.68, 0); kit.ball(man, '#ffffff', 0.16, 0, 1, 0); kit.cone(man, '#f0802c', 0.035, 0.18, 0, 1, 0.14, 8).rotation.x = Math.PI / 2; for (const d of [-1, 1]) { kit.ball(man, '#241d2b', 0.02, d * 0.055, 1.05, 0.14); kit.rod(man, '#6b5548', [d * 0.18, 0.72, 0], [d * 0.48, 0.92, 0.05], 0.018) } kit.disk(man, '#26222e', 0.17, 0.02, 0, 1.11, 0); kit.disk(man, '#26222e', 0.11, 0.17, 0, 1.12, 0); kit.ring(man, '#c8202f', 0.15, 0.035, 0, 0.87, 0).rotation.x = Math.PI / 2
    // A soft snowfall that never settles on anything.
    const flakes = Array.from({ length: 4 }, (_, k) => { const g = kit.live(root); for (let i = 0; i < 26; i++) { const a = dice(i, k) * TAU, r = Math.sqrt(dice(i, k + 9)) * 12.5; kit.mesh(g, new T.OctahedronGeometry(0.04), '#ffffff', Math.cos(a) * r * 1.3, dice(i, k + 4) * 1.5, Math.sin(a) * r) } return g })
    every((t) => flakes.forEach((g, i) => { const k = (t * 0.07 + i / 4) % 1; g.position.set(0.4 * Math.sin(t * 0.5 + i), 6 - 6 * k, 0.3 * Math.cos(t * 0.4 + i)); g.scale.setScalar(Math.min(1, k * 8, (1 - k) * 8) + 0.001) }))
  },
})
