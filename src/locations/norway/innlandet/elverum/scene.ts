import * as T from 'three'
import { defineScene } from '@/core/types'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import type { Cue } from '@/engine/party'
import { doll, face, limb, show } from '../../more-romsdal/parts'
import { elk } from '../models'
import place from './location'
import { cabin, horse, pine, school } from './models'

const R = 9.6
export default defineScene(place, {
  // From the south: the river and the town on the left, and forest all the way to Sweden on the right.
  view: { yaw: 8, pitch: 37, distance: 30, target: [0, 0.4, 0.3], portrait: { yaw: 8, pitch: 47, distance: 36, target: [0, 0.4, 0] } },
  sky: { day: ['#6fb1dc', '#e9f2dc'] },
  build({ kit, root, sound, sparks, secret, act, every }) {
    const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z)
    kit.island(root, { r: R, top: '#86b45c', soil: '#8a6b4c', rock: '#77706c' })
    // The Glomma comes from the north, and goes round an island of its own.
    const mid = (z: number) => -4.35 + 0.35 * Math.sin(z * 0.45 + 0.6), half = (z: number) => 0.62 + 0.62 * Math.exp(-(((z - 3.6) / 1.9) ** 2)), steps = Array.from({ length: 23 }, (_, i) => -9.9 + i * 0.9)
    const bank = (w: number): P2[] => [...steps.map((z): P2 => [mid(z) - half(z) - w, z]), ...[...steps].reverse().map((z): P2 => [mid(z) + half(z) + w, z])]
    kit.area(root, '#c9bf94', bank(0.13), { y: -0.02, h: 0.035, rim: R - 0.02, soft: false }); kit.area(root, kit.water('#2f7f9f', '#8fd0d8'), bank(0), { y: -0.02, h: 0.05, rim: R - 0.01, soft: false })
    const wet = (x: number, z: number, r = 0.15) => Math.abs(x - mid(z)) < half(z) + r
    const hills = [[7.3, -4.6, 3.2, 1.5, 3], [8.3, 1.2, 2.6, 1.1, 5], [2.9, -8.2, 2.7, 1.0, 2], [6.6, 6.2, 2.4, 0.9, 7], [-9.2, -4.6, 2.2, 0.9, 4]].map(([x, z, r, h, seed]) => kit.hill(root, x, z, r, h, { colors: ['#7aa854', '#6f9f50', '#66964c'], rim: R - 0.05, seed, rough: 0.08 }))
    const height = (x: number, z: number) => Math.max(0, ...hills.map((h) => h(x, z)))

    // ---------- roads, rails and the town ----------
    const road = '#8b8a8c'; kit.path(root, road, [[-9.2, 0.6], [-7.2, -0.3], [-5.4, -0.75], [-3.4, -0.8], [-1.6, -0.6], [0.6, -0.9], [2.6, -0.3], [4.6, 0.2], [6.4, -0.8], [9.3, -1.4]], 0.34, { y: 0.045 }); kit.path(root, road, [[-2.3, -0.7], [-2.5, -2.4], [-2.1, -4.2]], 0.26, { y: 0.042 }); kit.path(root, road, [[-2.0, -0.6], [-2.1, 1.0], [-2.3, 2.3], [-1.9, 4.6], [-2.4, 8.9]], 0.26, { y: 0.042 })
    const line = new T.CatmullRomCurve3(([[-6.9, -7.1], [-6.5, -4.4], [-6.6, -1.6], [-6.7, 1.4], [-6.9, 4.4], [-6.6, 7.1]] as P2[]).map(([x, z]) => V(x, 0, z))); kit.path(root, '#a39a8c', line.points.map((p): P2 => [p.x, p.z]), 0.36, { y: 0.03 }); for (const s of [-0.07, 0.07]) kit.path(root, '#4c4650', line.points.map((p): P2 => [p.x + s, p.z]), 0.03, { y: 0.075 })
    { // the road bridge, and the hanging bridge to the island of cabins
      const x = mid(-0.8), w = half(-0.8) + 0.3; kit.box(root, '#b9b4aa', w * 2, 0.07, 0.44, x, 0.13, -0.79); for (const s of [-1, 1]) { kit.box(root, '#d8d3c6', w * 2, 0.05, 0.03, x, 0.26, -0.79 + s * 0.2); for (let i = 0; i < 9; i++) kit.box(root, '#d8d3c6', 0.02, 0.09, 0.02, x - w + (i * w) / 4, 0.18, -0.79 + s * 0.2) } for (const s of [-0.35, 0.35]) kit.box(root, '#a29c91', 0.12, 0.2, 0.36, x + s, -0.05, -0.79)
      for (const s of [-1, 1]) { const r = kit.box(root, '#b9b4aa', 0.62, 0.06, 0.4, x + s * (w + 0.27), 0.075, -0.79); r.rotation.z = -s * 0.2 }
    }
    const houses: [number, number, string, number, number?][] = [[-1.2, -1.4, '#f2ead8', 0.1], [-0.2, -1.65, '#c9564a', 0], [0.6, -1.7, '#e6c36a', -0.1], [-1.3, 0.35, '#e6c36a', Math.PI / 2], [-0.3, 0.1, '#f2ead8', 0], [0.5, 0.05, '#9fb3a6', 0.1], [-2.95, -1.6, '#c9564a', 0.05], [-2.95, 0.3, '#f2ead8', Math.PI / 2], [-5.75, -1.7, '#e6c36a', 0.1], [-5.8, 0.25, '#f2ead8', 0], [-7.6, -1.35, '#c9564a', 0.2], [-7.9, 0.95, '#9fb3a6', -0.2], [-7.9, 2.6, '#c9564a', 0.3]]
    for (const [x, z, c, turn] of houses) kit.house(root, c, x, z, { w: 0.5, d: 0.62, h: 0.46, turn, roof: ['#5b5f66', '#7a4438', '#4d4a50'][Math.round(Math.abs(x * 3)) % 3], y: height(x, z) })
    kit.house(root, '#d9a441', -7.25, -3.0, { w: 0.42, d: 0.9, h: 0.4, turn: Math.PI / 2 + 1.5, roof: '#5b5f66', trim: '#8a3f2f', y: height(-7.25, -3) }); kit.box(root, '#b9b2a6', 0.26, 0.09, 1.3, -6.82, 0, -2.7)
    { // Elverum church, white and wooden, on the east side
      const g = kit.group(root, -0.95, 0, 1.75); g.rotation.y = -0.25; kit.house(g, '#f6f2e8', 0, -0.1, { w: 0.56, d: 1.0, h: 0.55, roof: '#4d4a50', pitch: 0.62, chimney: false, door: false }); kit.box(g, '#f6f2e8', 0.34, 0.98, 0.34, 0, 0, 0.55); kit.cone(g, '#4d4a50', 0.27, 0.62, 0, 0.98, 0.55, 4).rotation.y = Math.PI / 4; kit.rod(g, '#d9a83e', [0, 1.55, 0.55], [0, 1.76, 0.55], 0.014); kit.box(g, '#7a5a3c', 0.14, 0.26, 0.03, 0, 0, 0.73); kit.box(g, kit.window, 0.09, 0.14, 0.03, 0, 0.6, 0.73)
    }

    // ---------- the forest ----------
    const clear: [number, number, number][] = [[-2.3, -5.5, 1.8], [-0.2, -3.5, 1.25], [4.1, 2.55, 1.45], [2.7, -3.3, 1.2], [5.4, -2.4, 1.35], [0.5, 5.4, 1.5], [3.3, 6.3, 1.45], [-1.55, 3.35, 1.05], [-4.35, 3.6, 1.3], [-0.95, 1.75, 0.8], ...houses.map(([x, z]): [number, number, number] => [x, z, 0.45]), [-7.1, -2.9, 0.75]]
    const ways: P2[][] = [[[-9.2, 0.6], [-7.2, -0.3], [-5.4, -0.75], [-3.4, -0.8], [-1.6, -0.6], [0.6, -0.9], [2.6, -0.3], [4.6, 0.2], [6.4, -0.8], [9.3, -1.4]], [[-2.3, -0.7], [-2.5, -2.4], [-2.1, -4.2]], [[-2.0, -0.6], [-2.1, 1.0], [-2.3, 2.3], [-1.9, 4.6], [-2.4, 8.9]], [[-6.9, -7.1], [-6.5, -4.4], [-6.6, -1.6], [-6.7, 1.4], [-6.9, 4.4], [-6.6, 7.1]]], onWay = ways.flatMap((w) => new T.CatmullRomCurve3(w.map(([x, z]) => V(x, 0, z))).getPoints(60))
    const free = (x: number, z: number, r: number) => Math.hypot(x, z) < R - 0.25 && !wet(x, z, r + 0.1) && clear.every(([a, b, c]) => Math.hypot(x - a, z - b) > c + r * 0.6) && onWay.every((p) => Math.hypot(p.x - x, p.z - z) > r + 0.22)
    const grown: [number, number][] = []
    for (let i = 0; i < 2600 && grown.length < 330; i++) {
      const x = (dice(i, 3) - 0.5) * 2 * R, z = (dice(i, 8) - 0.5) * 2 * R, deep = ramp(x, -2.4, 2) * 0.95 + (x < -5 ? 0.22 : 0.05); if (dice(i, 1) > deep || !free(x, z, 0.22) || grown.some(([a, b]) => Math.hypot(a - x, b - z) < 0.36)) continue
      // Nobody plants a tall tree in front of a good view.
      const front = clear.slice(0, 7).some(([a, b, c]) => Math.abs(x - a) < c * 0.8 && z > b && z < b + (a > 4 && b > 0 ? 5.2 : 3.4)); if (front && dice(i, 6) > 0.6) continue
      const near = front ? 0.42 : z > 3 ? 0.72 : 1, h = (0.85 + 0.6 * dice(i, 2)) * near, k = dice(i, 4), y = height(x, z) - 0.02; grown.push([x, z])
      if (k < 0.4) pine(kit, root, x, z, h * 0.95, y); else if (k < 0.9) kit.spruce(root, x, z, h, y, { color: ['#2f6148', '#2a5641', '#38694c'][i % 3] }); else kit.tree(root, x, z, h * 0.8, y, '#8fbf5a')
    }
    for (let i = 0; i < 90; i++) { const x = (dice(i, 23) - 0.5) * 18, z = (dice(i, 28) - 0.5) * 18; if (free(x, z, 0.05)) kit.ball(root, ['#5f8f45', '#a9543a', '#6b9a4c'][i % 3], 0.07, x, height(x, z) + 0.01, z, 0.045) } // heather and moss
    for (const [x, z, turn] of [[2.0, 1.1, 0.2], [6.9, 3.2, 1.2], [0.9, -5.4, 0.7]] as const) { const g = kit.group(root, x, height(x, z), z); g.rotation.y = turn; for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++) { const u = (i - (3 - r) / 2) * 0.13; kit.rod(g, i % 2 ? '#b98550' : '#a06c41', [-0.5, 0.07 + r * 0.11, u], [0.5, 0.07 + r * 0.11, u], 0.064); for (const s of [-1, 1]) kit.disk(g, '#e8c890', 0.05, 0.004, s * 0.503, 0.07 + r * 0.11, u, 0.05, 8).rotation.z = Math.PI / 2 } }

    // ---------- the Forest Museum ----------
    {
      const isle = mid(3.6), site = kit.live(root, isle, 0, 3.6), hall = kit.group(root, -1.45, 0, 3.4); hall.rotation.y = -Math.PI / 2 + 0.06
      // The big building on the bank: brown wood, a lot of glass.
      kit.box(hall, '#7a5236', 1.6, 0.5, 0.72, 0, 0, 0); kit.box(hall, '#4d4a50', 1.74, 0.07, 0.86, 0, 0.5, 0); kit.box(hall, '#8a5f3e', 0.7, 0.72, 0.6, 0.55, 0, -0.1); kit.box(hall, '#4d4a50', 0.82, 0.07, 0.72, 0.55, 0.72, -0.1); for (let i = 0; i < 5; i++) kit.box(hall, kit.window, 0.18, 0.3, 0.04, -0.66 + i * 0.23, 0.1, 0.35); kit.sign(hall, 'SKOGMUSEUM', 0.13, 0.42, 0.6, 0.215, { bg: '#2f5a3e', ink: '#fff6df', font: '700 78px Georgia, serif' })
      kit.area(site, '#8fb95f', [[-0.5, -1.05], [0.35, -1.15], [0.62, -0.2], [0.55, 0.9], [0.05, 1.35], [-0.5, 1.0], [-0.68, 0]], { y: -0.02, h: 0.12 })
      for (const [x, z, turn, w] of [[-0.12, -0.7, 0.5, 0.42], [0.3, -0.2, -0.4, 0.38]] as const) cabin(kit, site, x, z, { w, d: 0.3, h: 0.21, y: 0.1, turn }); kit.spruce(site, 0.05, -1.0, 0.5, 0.09); pine(kit, site, -0.42, -0.28, 0.7, 0.09)
      const a = V(0.5, 0.3, 0.2), b = V(1.55, 0.3, 0.15), at = (k: number) => a.clone().lerp(b, k).setY(0.16 + 0.12 * (2 * k - 1) ** 2); for (let i = 0; i < 14; i++) { const p = at((i + 0.5) / 14); kit.box(site, '#a8784a', 0.07, 0.022, 0.22, p.x, p.y, p.z) }
      for (const s of [-0.1, 0.1]) { kit.tube(site, '#5b6270', [0, 0.25, 0.5, 0.75, 1].map((k): [number, number, number] => { const p = at(k); return [p.x, p.y + 0.12 + 0.22 * (2 * k - 1) ** 2, p.z + s] }), 0.01); for (const p of [a, b]) kit.rod(site, '#6b4a35', [p.x, 0, p.z + s], [p.x, 0.66, p.z + s], 0.022) }
      // Two men, one saw, one tree. The cook does not look up.
      const tree = kit.live(site, -0.2, 0.09, 0.28), logs = kit.live(site), saw = kit.live(site, -0.2, 0.2, 0.34), men = ['#b8402f', '#3f6a8a'].map((c, i) => { const d = doll(kit, site, c, { hat: ['#33405a', '#6a4a3a'][i], trousers: '#4a4038' }); d.scale.setScalar(0.62); d.position.set(i ? 0.12 : -0.52, 0.1, 0.36); d.rotation.y = i ? -Math.PI / 2 : Math.PI / 2; return d }), arms = men.map((d, i) => limb(kit, d, ['#b8402f', '#3f6a8a'][i], 1)), cook = doll(kit, site, '#f2efe8', { hat: '#f2efe8', trousers: '#4a4038' }), spoon = limb(kit, cook, '#f2efe8', 1); arms.forEach((q) => (q.rotation.x = -1.2))
      const crown = kit.group(tree); kit.spruce(crown, 0, 0, 1.15); kit.disk(site, '#c99a63', 0.055, 0.06, -0.2, 0.08, 0.28); kit.box(saw, '#c9ced8', 0.44, 0.045, 0.01); cook.scale.setScalar(0.62); cook.position.set(0.34, 0.1, 0.12); cook.rotation.y = 0.2; kit.disk(site, '#3a3a44', 0.075, 0.09, 0.34, 0.13, 0.27); kit.ball(site, kit.lit('#ff9a3c'), 0.05, 0.34, 0.11, 0.27, 0.03)
      for (let i = 0; i < 4; i++) kit.rod(logs, i % 2 ? '#b98550' : '#a06c41', [-0.3, 0.12 + (i > 2 ? 0.07 : 0), 0.62 + (i % 3) * 0.085 + (i > 2 ? 0.04 : 0)], [0.24, 0.12 + (i > 2 ? 0.07 : 0), 0.62 + (i % 3) * 0.085 + (i > 2 ? 0.04 : 0)], 0.04)
      const fish = kit.live(site), body = kit.live(fish); kit.ball(body, '#8a9a6a', 0.13, 0, 0, 0, 0.05, 0.035); kit.ball(body, '#e3c98a', 0.1, 0.01, -0.02, 0, 0.035, 0.03); kit.cut(body, '#c8604a', [[-0.1, 0], [-0.2, 0.07], [-0.17, 0], [-0.2, -0.07]], 0.015); kit.ball(body, '#1d1820', 0.012, 0.09, 0.015, 0.028)
      const jumps = [5.6, 7.1]
      act('museum', site, {
        seconds: 9,
        cues: [...Array.from({ length: 7 }, (_, i): Cue => [0.3 + i * 0.36, () => sound.hiss({ from: i % 2 ? 1500 : 2200, to: i % 2 ? 2400 : 1300, dur: 0.28, vol: 0.12 })]), [2.9, () => sound.tune('55:.5 60:1', { bpm: 170, voice: 'brass', vol: 0.12 })], [3.1, () => sound.glide(420, 90, { dur: 0.8, vol: 0.09 })], [3.95, () => { sound.note(33, { voice: 'wood', dur: 0.4, vol: 0.35 }); sparks.burst(V(isle + 0.05, 0.25, 4.5), { n: 30, colors: ['#4a7a4e', '#8fb95f', '#c99a63'], up: 1.4, speed: 1.1 }) }], ...jumps.flatMap((q): Cue[] => [[q, () => { sound.hiss({ from: 900, to: 2200, dur: 0.2, vol: 0.12 }) }], [q + 0.75, () => sound.hiss({ from: 1800, to: 400, dur: 0.4, vol: 0.16 })]])],
        play(t) {
          const work = hold(t, 0.1, 0.4, 2.7, 2.9), down = part(t, 3.1, 3.95) ** 2.2; saw.position.x = -0.2 + 0.07 * Math.sin(t * 17) * work; saw.visible = t < 3 || t > 8.6; arms.forEach((q, i) => { q.rotation.x = -1.2 + (i ? 1 : -1) * 0.35 * Math.sin(t * 17) * work - 1.5 * hold(t, 2.9, 3.1, 4.3, 4.7) })
          tree.rotation.x = 1.5 * down + 0.09 * boing(t, 3.95, 14, 5); const gone = ramp(t, 4.7, 5.1), grow = ramp(t, 8.1, 8.9); tree.scale.setScalar(Math.max(0.01, gone < 1 ? 1 - gone : grow)); if (gone === 1) tree.rotation.x = 0; show(logs, pop(part(t, 4.9, 5.3)) * (1 - ramp(t, 8.1, 8.6)))
          men.forEach((d, i) => { d.position.y = 0.1 + 0.09 * hop(t, 3.95, 4.25) + 0.06 * Math.abs(Math.sin(t * 8 + i)) * hold(t, 5, 5.2, 6.4, 6.7) }); cook.rotation.x = 0.1; spoon.rotation.x = -1.1; spoon.rotation.z = 0.35 * Math.sin(t * 5); cook.position.y = 0.1 + 0.05 * hop(t, 3.97, 4.2)
          let k = -1; for (const q of jumps) if (t > q && t < q + 0.75) k = (t - q) / 0.75; fish.visible = k >= 0; fish.position.set(-0.45 + 0.9 * k, 0.5 * Math.sin(Math.max(0, k) * Math.PI) - 0.03, 2.05); body.rotation.z = 1.1 * Math.cos(Math.max(0, k) * Math.PI)
        },
        focus: 0.16, look: [0.05, 0.4, 0.3], walk: [[0, -10, 30]], photo: 3.5,
      })
    }

    // ---------- the smoke house ----------
    {
      const site = kit.live(root, 4.1, 0, 2.5), Y = 0.03; cabin(kit, site, 0, 0, { w: 1.5, d: 1.0, h: 0.77, open: true, dark: true, roof: '#6f9a4a' }); kit.box(site, '#8a6a4c', 1.5, 0.05, 1.0, 0, -0.01, 0)
      kit.box(site, '#8f8a83', 0.52, 0.5, 0.5, -0.42, Y, -0.2); kit.box(site, '#7d7871', 0.56, 0.07, 0.54, -0.42, Y + 0.5, -0.2); for (let i = 0; i < 14; i++) kit.ball(site, i % 2 ? '#a19b93' : '#847f78', 0.055, -0.64 + (i % 5) * 0.11, Y + 0.08 + Math.floor(i / 5) * 0.16, 0.055, 0.045, 0.02)
      kit.box(site, '#1f1a1c', 0.2, 0.16, 0.03, -0.42, Y + 0.12, 0.06); const fire = kit.live(site, -0.42, Y + 0.13, 0.08); kit.cone(fire, kit.lit('#ff8a2a'), 0.06, 0.15, 0, 0, 0, 7); kit.cone(fire, kit.lit('#ffe07a'), 0.03, 0.09, 0, 0, 0.02, 7); kit.halo(fire, '#ff9a3c', 0.9, 0, 0.05, 0.05, { always: true, strength: 0.4 })
      kit.box(site, '#9a744c', 0.5, 0.03, 0.26, 0.3, Y + 0.24, 0.02); for (const [x, z] of [[0.1, -0.07], [0.5, -0.07], [0.1, 0.11], [0.5, 0.11]]) kit.rod(site, '#7a5a3c', [x, Y, z], [x, Y + 0.24, z], 0.015); kit.ball(site, '#8a5a32', 0.06, 0.24, Y + 0.29, 0.02, 0.035); kit.ball(site, '#8a5a32', 0.06, 0.38, Y + 0.29, 0.0, 0.035)
      const hatch = kit.live(site, 0.2, 1.24, -0.14); kit.box(hatch, '#5a4030', 0.26, 0.03, 0.2, 0, 0, 0.1); kit.box(site, '#5a4030', 0.24, 0.2, 0.2, 0.2, 1.02, -0.05)
      const gran = doll(kit, site, '#7a3f4a', { skirt: '#4a3a4a', scarf: '#e9dcc0' }), dad = doll(kit, site, '#6a5a3a', { hair: '#c9a05a' }), kid = doll(kit, site, '#4f7a8a', { hair: '#d9b05a' }), poke = limb(kit, dad, '#6a5a3a', 1); gran.position.set(0.33, Y, -0.24); gran.scale.setScalar(0.88); dad.position.set(-0.16, Y, 0.26); dad.rotation.y = -1.9; dad.scale.setScalar(0.95); kid.scale.setScalar(0.62); kid.position.set(0.66, Y, 0.18); kid.rotation.y = -1.2; kid.position.y = Y
      kit.rod(poke, '#6b4a35', [0.02, -0.1, 0], [0.02, -0.34, 0], 0.012); const smoke = Array.from({ length: 26 }, () => { const q = kit.live(site); kit.ball(q, '#a9a6a4', 0.13, 0, 0, 0, 0.075); return q }), bread = kit.live(site); kit.disk(bread, '#8a5a32', 0.09, 0.03, 0, 0, 0, 0.09, 12)
      act('smokehouse', site, {
        seconds: 10,
        cues: [[0.4, () => sound.hiss({ from: 500, to: 1600, dur: 0.8, vol: 0.14 })], [1.4, () => sound.tune('57:1 60:.5 62:.5 64:1 62:.5 60:.5 57:1.5', { bpm: 150, voice: 'wood', vol: 0.12 })], [3.3, () => { for (const d of [0, 0.28, 0.5]) sound.hiss({ from: 700, to: 400, dur: 0.12, vol: 0.18, delay: d }) }], [4.4, () => sound.note(50, { voice: 'wood', dur: 0.2, vol: 0.25 })], [4.6, () => sound.hiss({ from: 900, to: 300, dur: 2.6, vol: 0.12 })], [7.6, () => sound.tune('64:.5 67:.5 72:1', { bpm: 210, voice: 'glass', vol: 0.12 })]],
        play(t) {
          // The fire is lit, the smoke comes down to nose height, somebody stands up too early. Then the hatch.
          const burn = t > 0 ? 0.7 + 0.8 * hold(t, 0.3, 1, 7.5, 9.4) : 0.7; fire.scale.set(burn, burn * (1 + 0.15 * Math.sin(t * 23)), burn); poke.rotation.x = -1.1 + 0.25 * Math.sin(t * 9) * hold(t, 0.2, 0.4, 1.6, 2)
          const open = hold(t, 4.3, 4.6, 9.2, 9.8); hatch.rotation.x = -1.1 * open
          smoke.forEach((q, i) => { const fill = i < 16; if (fill) { const k = ramp(t, 0.8 + i * 0.13, 1.7 + i * 0.13) * (1 - ramp(t, 4.9 + (i % 8) * 0.22, 5.7 + (i % 8) * 0.22)); show(q, k, 1.25); q.position.set(lerp(-0.42, -0.6 + 0.24 * (i % 6) + 0.03 * Math.sin(t + i), ramp(k, 0, 0.6)), lerp(0.4, 0.79 - 0.13 * Math.floor(i / 6) + 0.02 * Math.sin(t * 2 + i), ramp(k, 0, 0.5)), -0.3 + 0.3 * (i % 3)) } else { const k = (t * 0.42 + i / 10) % 1; show(q, t > 4.6 && t < 9 ? Math.sin(k * Math.PI) * hold(t, 4.6, 5.2, 8, 9) : 0, 1 + k); q.position.set(0.2 + k * 0.5, 1.25 + k * 1.3, -0.05) } })
          gran.position.y = Y + 0.17 * hop(t, 3.0, 4.2); gran.rotation.z = 0.1 * Math.sin(t * 30) * hold(t, 3.3, 3.4, 3.9, 4); kid.position.y = Y + 0.07 * Math.abs(Math.sin(t * 9)) * hold(t, 7.4, 7.6, 8.8, 9); const b = part(t, 7, 7.6); show(bread, pop(part(t, 6.9, 7.1)) * (1 - ramp(t, 9, 9.4))); bread.position.set(lerp(-0.42, 0.52, b), lerp(0.25, Y + 0.28, b) + 0.35 * hop(b, 0, 1), lerp(0.12, 0.05, b))
        },
        focus: 0.12, look: [0.05, 0.55, 0.05], walk: [[0, 6, 27]], photo: 4,
      })
    }

    // ---------- 10 April 1940 ----------
    {
      const site = kit.live(root, -2.3, 0, -5.5); school(kit, site); kit.area(site, '#b9b09a', [[-1.3, 0.3], [0.9, 0.3], [1.1, 1.25], [-1.1, 1.3]], { y: 0, h: 0.03 }); const flag = kit.live(site, 0.75, 0, 0.75), cloth = kit.live(flag); kit.rod(flag, '#f2efe8', [0, 0, 0], [0, 1.45, 0], 0.017); const f = kit.group(cloth); f.scale.setScalar(1.05); kit.box(f, '#ba1f33', 0.44, 0.32, 0.012, 0.235, 0, 0); kit.box(f, '#ffffff', 0.44, 0.086, 0.017, 0.235, 0.117, 0); kit.box(f, '#ffffff', 0.08, 0.32, 0.017, 0.16, 0, 0); kit.box(f, '#1d3a72', 0.44, 0.042, 0.022, 0.235, 0.139, 0); kit.box(f, '#1d3a72', 0.04, 0.32, 0.022, 0.16, 0, 0)
      const cast = kit.live(site), king = doll(kit, cast, '#33405a', { hat: '#33405a', trousers: '#33405a' }), envoy = doll(kit, cast, '#4a4a4c', { hat: '#3a3a3c', tall: true, trousers: '#3a3a3c' }), sheet = kit.live(envoy, 0.1, 0.27, 0.12), ministers = ['#5a5048', '#4a5a5a', '#5a4a5a', '#4f5648'].map((c, i) => doll(kit, cast, c, { hat: i % 2 ? '#3a3638' : undefined, trousers: '#3f3a40', hair: '#8a8078' })), car = kit.live(cast), glow = kit.live(site, 1.0, 0.45, 0.35); kit.halo(glow, '#ffc766', 2, 0, 0, 0, { always: true, strength: 0.5 })
      king.scale.setScalar(1.16); kit.box(sheet, '#ffffff', 0.1, 0.13, 0.01); kit.box(king, '#5a4a3a', 0.055, 0.016, 0.02, 0, 0.4, 0.082); kit.car(car, '#26262c'); car.scale.setScalar(1.35)
      act('kingsno', site, {
        solo: true, seconds: 13,
        cues: [[0.2, () => sound.glide(80, 60, { dur: 1.6, type: 'sawtooth', vol: 0.03 })], [2, () => sound.note(43, { voice: 'organ', dur: 3, vol: 0.09 })], [5, () => sound.note(41, { voice: 'organ', dur: 2, vol: 0.09 })], [7, () => { for (const n of [43, 55, 58, 62]) sound.note(n, { voice: 'organ', dur: 2, vol: 0.06 }) }], [9.4, () => sound.tune('62:1 67:1.5 69:.5 71:2.5', { bpm: 110, voice: 'brass', vol: 0.08 })]],
        play(t) {
          // Nothing much to see. A man asks, another man thinks, and shakes his head. Then he is no longer alone.
          cast.visible = t > 0; show(glow, hold(t, 0.2, 1, 11.8, 12.8)); const go = ramp(t, 8.6, 9.8), come = ramp(t, 0.2, 1.6); show(car, hold(t, 0.1, 0.4, 9.9, 11), 1.35); car.position.set(lerp(lerp(2.4, 0.72, come), 3.4, ramp(t, 9.8, 11)), 0.03, 1.35); car.rotation.y = t < 9.7 ? Math.PI : 0
          const near = ramp(t, 1.9, 3.1) - go; show(envoy, hold(t, 1.6, 1.9, 9.7, 9.9)); envoy.position.set(lerp(0.55, -0.02, near), 0.03 + 0.012 * Math.abs(Math.sin(t * 10)) * (near > 0 && near < 1 ? 1 : 0), lerp(1.15, 0.78, near)); face(envoy, t < 8.4 ? -1 : 1, t < 8.4 ? -0.35 : 0.5); sheet.visible = t > 3.2 && t < 8.6
          show(king, hold(t, 1.2, 1.7, 12, 12.6), 1.16); king.position.set(-0.45, 0.05, 0.66); king.rotation.y = 1.15 + 0.42 * Math.sin((t - 6.2) * 5.2) * hold(t, 6.2, 6.5, 7.6, 7.9) - 1.0 * ramp(t, 10, 10.6); king.rotation.x = 0.1 * hold(t, 4, 4.6, 5.6, 6.1)
          ministers.forEach((d, i) => { show(d, hold(t, 7.6 + i * 0.15, 8 + i * 0.15, 12, 12.6), 1.02); d.position.set([-0.85, -0.12, -1.15, 0.2][i], 0.05, lerp(0.32, [0.58, 0.55, 0.62, 0.62][i], ramp(t, 7.8 + i * 0.15, 8.6 + i * 0.15))); d.rotation.y = lerp(0.5, 0.05, ramp(t, 10, 10.6)) })
          cloth.position.y = lerp(1.08, 0.55, hold(t, 0.3, 1.4, 9.4, 11)); cloth.rotation.y = 0.12 * Math.sin(t * 2)
        },
        focus: 0.13, look: [-0.05, 0.5, 0.5], walk: [[0, -14, 33]], photo: 7.2,
      })
    }

    // ---------- the hunt ----------
    {
      const site = kit.live(root, 0.5, 0, 5.4), [tx, tz] = [0.25, -0.15]; pine(kit, site, tx, tz, 1.35); kit.spruce(site, 1.3, -0.75, 1.1); kit.spruce(site, -1.2, -0.7, 1.0); kit.tree(site, -1.35, 0.5, 0.7, 0, '#8fbf5a'); for (const [x, z] of [[0.75, 0.35], [-0.7, -0.25], [0.95, -0.25]]) kit.ball(site, '#6b9a4c', 0.13, x, 0.02, z, 0.09)
      const man = kit.live(site, -0.3, 0, 0.32), him = kit.live(man), hat = kit.live(man, 0, 0.5, 0); for (const s of [-1, 1]) { kit.rod(him, '#4a5236', [s * 0.05, 0.18, 0], [s * 0.055, 0.18, 0.15], 0.042); kit.rod(him, '#4a5236', [s * 0.055, 0.18, 0.15], [s * 0.055, 0.02, 0.17], 0.036) } kit.lathe(him, '#5f6b40', [[0, 0], [0.1, 0], [0.1, 0.1], [0.075, 0.2], [0, 0.23]], 0, 0.15, 0, 10); kit.ball(him, '#f0c09a', 0.09, 0, 0.44, 0); kit.ball(him, '#6d4630', 0.092, 0, 0.45, -0.02, 0.08); for (const s of [-1, 1]) kit.ball(him, '#241d2b', 0.012, s * 0.034, 0.445, 0.084)
      kit.disk(hat, '#ff7a2a', 0.095, 0.07, 0, -0.01, 0, 0.08); kit.disk(hat, '#ff7a2a', 0.13, 0.015, 0, -0.02, 0.01); kit.rod(him, '#6a4630', [-0.2, 0.22, 0.14], [0.05, 0.24, 0.12], 0.018); kit.rod(him, '#3a3d46', [0.02, 0.245, 0.12], [0.34, 0.27, 0.1], 0.011); for (const x of [-0.08, 0.08]) kit.rod(man, '#7a5a3c', [x, 0, -0.06], [-x, 0.16, 0.06], 0.012); kit.box(man, '#4a6a5a', 0.2, 0.02, 0.18, 0, 0.15, 0)
      const cup = limb(kit, man, '#5f6b40', -1), beast = elk(kit, site, { size: 0.92 }), lunch = kit.live(site, -0.72, 0, 0.42); kit.disk(cup, '#d8d3c6', 0.026, 0.05, -0.02, -0.21, 0.02); kit.box(lunch, '#8a6a48', 0.16, 0.1, 0.12); kit.box(lunch, '#e9c98a', 0.12, 0.03, 0.08, 0, 0.1, 0); kit.disk(site, '#4a6a8a', 0.035, 0.16, -0.58, 0, 0.6); const steps = [0.4, 0.75, 1.1, 1.45, 1.8, 2.15]
      const rest = V(1.75, 0, -0.55)
      secret('hunt', site, {
        seconds: 11,
        cues: [...steps.map((q): Cue => [q, () => sound.note(38, { voice: 'wood', dur: 0.08, vol: 0.12 })]), [2.7, () => sound.tune('60:.5 r:.5 59:.5 r:.5 58:1', { bpm: 150, voice: 'wood', vol: 0.12 })], [4.4, () => { for (const d of [0, 0.22, 0.44, 0.66]) sound.hiss({ from: 2200, to: 900, dur: 0.1, vol: 0.13, delay: d }) }], [6.2, () => sound.note(43, { voice: 'brass', dur: 0.35, vol: 0.1 })], [7.6, () => sound.glide(300, 420, { dur: 0.3, vol: 0.08 })], [9, () => sound.tune('55:.5 54:.5 53:1', { bpm: 170, voice: 'wood', vol: 0.12 })]],
        play(t) {
          // It comes round the tree, reads the paper over his shoulder, has his lunch, and is behind the pine again when he turns.
          const inn = ramp(t, 0.3, 2.4), back = ramp(t, 5.6, 7.2), k = inn * (1 - back), bob = (k > 0.01 && k < 0.99 ? 1 : 0) * (t > 0 ? 1 : 0); beast.g.position.set(lerp(rest.x, 0.18, k), 0.02 * Math.abs(Math.sin(t * 9)) * bob, lerp(rest.z, -0.02, k)); beast.g.rotation.y = lerp(Math.PI - 0.25, Math.PI, k) + Math.PI * ramp(t, 5.4, 5.9) * (1 - ramp(t, 9.6, 10.4)); beast.walk(t * 9, 0.45 * bob)
          beast.head.rotation.z = 0.12 - 0.35 * hold(t, 2.5, 2.9, 3.6, 4) - 0.95 * hold(t, 3.9, 4.3, 5.1, 5.5) + 0.05 * Math.sin(t * 26) * hold(t, 4.4, 4.5, 5.5, 5.6); beast.head.rotation.y = -0.5 * hold(t, 3.9, 4.3, 5.1, 5.5)
          show(lunch, t < 4.5 ? 1 : ramp(t, 10, 10.5)); cup.rotation.x = -1 - 1.25 * hold(t, 1, 1.4, 1.9, 2.3) - 1.0 * hold(t, 6.4, 6.8, 7.1, 7.4); man.rotation.y = -0.1 + 2.2 * hold(t, 7.4, 7.8, 8.6, 9) ; hat.position.y = 0.5 + 0.07 * hop(t, 6.15, 6.6); hat.rotation.z = 0.25 * hold(t, 3, 3.2, 5.2, 5.6) * Math.sin(t * 11)
        },
        idle(t) { beast.g.position.copy(rest); beast.g.rotation.y = Math.PI - 0.25; beast.head.rotation.z = Math.sin(t * 0.5) > 0 ? -0.8 * ramp(Math.sin(t * 0.5), 0, 0.4) : 0.1; cup.rotation.x = -1 - 1.2 * ramp(Math.sin(t * 0.7), 0.7, 0.95) },
        focus: 0.13, look: [0.15, 0.5, 0], walk: [[0, -4, 18]], photo: 4.6,
      })
    }

    // ---------- ten grains ----------
    {
      const site = kit.live(root, 2.7, 0, -3.3); kit.area(site, '#4a4340', [[-0.95, -0.6], [0.1, -0.75], [0.95, -0.5], [0.9, 0.55], [0, 0.72], [-0.9, 0.6]], { y: 0, h: 0.04 }); for (let i = 0; i < 9; i++) { const a = i * 2.3, x = 0.98 * Math.cos(a), z = 0.75 * Math.sin(a); kit.disk(site, '#2f2a2a', 0.05, 0.1 + 0.14 * dice(i), x, 0, z, 0.042, 7) } kit.rod(site, '#2f2a2a', [-0.6, 0.07, -0.42], [0.3, 0.07, -0.55], 0.04); cabin(kit, site, -0.15, -1.0, { w: 0.6, d: 0.42, h: 0.35, dark: true, roof: '#7f7768' })
      const man = doll(kit, site, '#8a5a3a', { hair: '#9a9088', trousers: '#4a5a6a' }), arm = limb(kit, man, '#8a5a3a', 1), lens = kit.live(arm, 0.02, -0.19, 0); kit.ring(lens, '#d9a83e', 0.045, 0.008, 0, -0.04, 0); man.position.set(-0.75, 0.03, 0.15); man.rotation.y = 1.4
      const spots = Array.from({ length: 10 }, (_, i): P2 => [-0.5 + (i % 5) * 0.27, i < 5 ? -0.02 : 0.3]), lazy = [2, 5, 9], grains = spots.map(([x, z]) => { const g = kit.live(site, x, 0.05, z); kit.ball(g, kit.lit('#ffd76a'), 0.035, 0, 0.02, 0, 0.02, 0.02); return g }), stalks = spots.map(([x, z], i) => { const g = kit.live(site, x, 0.03, z); for (let k = 0; k < 6; k++) { const a = (k * TAU) / 6 + i, r = 0.075, h = 0.62 + 0.12 * dice(i, k); kit.rod(g, '#c2b04e', [Math.cos(a) * 0.02, 0, Math.sin(a) * 0.02], [Math.cos(a) * r, h, Math.sin(a) * r], 0.008); kit.ball(g, '#e8c25a', 0.022, Math.cos(a) * r * 1.1, h + 0.05, Math.sin(a) * r * 1.1, 0.075) } return g })
      secret('rye', site, {
        seconds: 10,
        cues: [...spots.map((_, i): Cue => [0.6 + i * 0.2, () => sound.note(64 + [0, 2, 4, 5, 7, 9, 11, 12, 14, 16][i], { voice: 'wood', dur: 0.1, vol: 0.13 })]), [3.2, () => sound.hiss({ from: 2400, to: 1400, dur: 1, vol: 0.1 })], ...[0, 1, 3, 4, 6, 7, 8].map((_, n): Cue => [4.4 + n * 0.3, () => sound.note(60 + [0, 4, 7, 12, 16, 19, 24][n], { voice: 'glass', dur: 0.4, vol: 0.12 })]), [7.2, () => sound.tune('72:.5 76:.5 79:.5 84:1.5', { bpm: 230, voice: 'brass', vol: 0.08 })]],
        play(t) {
          let n = 0; const out = 1 - ramp(t, 9, 9.8); grains.forEach((g, i) => show(g, pop(part(t, 0.55 + i * 0.2, 0.8 + i * 0.2)) * (1 - ramp(t, 3, 3.6) * (lazy.includes(i) ? 0 : 1)) * out, 1.35))
          stalks.forEach((g, i) => { if (lazy.includes(i)) return void show(g, 0); const at = 4.4 + n++ * 0.3, k = pop(part(t, at, at + 1)) * out; g.visible = k > 0.01; g.scale.set(Math.max(0.01, Math.min(1, k * 1.6)), Math.max(0.01, k), Math.max(0.01, Math.min(1, k * 1.6))); g.rotation.z = 0.06 * Math.sin(t * 2 + i) })
          man.rotation.x = 0.28 * hold(t, 0.3, 0.6, 4, 4.4); arm.rotation.x = -1.1 - 0.4 * Math.sin(t * 6) * hold(t, 0.5, 0.7, 2.6, 2.8) - 1.8 * hold(t, 6.6, 6.9, 8.6, 9); man.position.y = 0.03 + 0.13 * Math.abs(Math.sin(t * 7)) * hold(t, 6.7, 6.9, 8.4, 8.6); lens.visible = t < 6.5 || t > 9
        },
        focus: 0.12, look: [0, 0.4, 0], photo: 7.4,
      })
    }

    // ---------- the republic ----------
    {
      const site = kit.live(root, 5.4, height(5.4, -2.4), -2.4), Y = 0.2; kit.box(site, '#9a744c', 1.5, Y, 0.72, 0, 0, -0.35); for (let i = 0; i < 6; i++) kit.box(site, '#86623f', 1.5, 0.01, 0.015, 0, Y, -0.66 + i * 0.12); for (const s of [-1, 1]) kit.rod(site, '#7a5a3c', [s * 0.8, 0, -0.55], [s * 0.8, 1.35, -0.55], 0.03); cabin(kit, site, -1.1, 0.35, { w: 0.5, d: 0.36, h: 0.27, turn: 0.4 })
      const board = kit.live(site, 0, 1.12, -0.55), a = kit.live(board), b = kit.live(board); for (const g of [a, b]) kit.box(g, '#6b4a35', 1.42, 0.3, 0.03, 0, -0.15, 0); kit.sign(a, 'NORGE', 0.24, 0, 0, 0.02, { bg: '#fff6df' }); kit.sign(b, 'FINNSKOGEN', 0.23, 0, 0, 0.02, { bg: '#2f6b4a', ink: '#fff6df' })
      const bunting = kit.live(site); const strings: [number, number, number][][] = [[[-0.8, 1.35, -0.55], [-0.95, 1.0, 0.3], [-1.05, 0.95, 0.75]], [[0.8, 1.35, -0.55], [0.95, 1.0, 0.3], [1.05, 0.95, 0.75]]]; for (const s of strings) { kit.tube(bunting, '#efe9da', s, 0.008); const c = new T.CatmullRomCurve3(s.map((p) => V(...p))); for (let i = 1; i < 9; i++) { const p = c.getPointAt(i / 9); kit.cut(bunting, ['#e2453a', '#f0b429', '#3f8fc0', '#3fae6a'][i % 4], [[-0.06, 0], [0.06, 0], [0, -0.13]], 0.01, p.x, p.y, p.z).rotation.y = Math.PI / 2.6 } kit.rod(bunting, '#7a5a3c', [s[2][0], 0, s[2][2]], s[2], 0.02) }
      const boss = doll(kit, site, '#6a3f6a', { skirt: '#6a3f6a', hair: '#c9c4bc' }), say = limb(kit, boss, '#6a3f6a', 1), box = doll(kit, site, '#3f6a4a', { hat: '#4a3a30' }), bellows = kit.live(box, 0, 0.25, 0.13), crowd = Array.from({ length: 9 }, (_, i) => { const d = doll(kit, site, ['#e2453a', '#3f8fc0', '#f0b429', '#7a4ab8', '#3fae6a', '#d8d3c6'][i % 6], { hair: ['#d9b05a', '#6d4630', '#3a2f2a'][i % 3], skirt: i % 3 === 1 ? '#3f5a7a' : undefined }); d.scale.setScalar(i % 4 === 3 ? 0.65 : 0.85); d.position.set(-0.62 + (i % 5) * 0.31 + (i > 4 ? 0.15 : 0), 0, 0.42 + (i > 4 ? 0.32 : 0)); return d })
      boss.position.set(0.12, Y, -0.22); box.position.set(-0.45, Y, -0.28); box.rotation.y = 0.3; const left = kit.live(bellows, -0.07), right = kit.live(bellows, 0.07), folds = kit.live(bellows); for (const g of [left, right]) kit.box(g, '#a8202f', 0.05, 0.16, 0.09, 0, -0.08, 0); kit.box(folds, '#22202a', 0.14, 0.13, 0.07, 0, -0.065, 0)
      secret('republic', site, {
        seconds: 10,
        cues: [[0.3, () => sound.tune('67 67:.5 67:.5 72:2', { bpm: 230, voice: 'brass', vol: 0.09 })], [2, () => { sound.note(48, { voice: 'wood', dur: 0.2, vol: 0.25 }); sound.tune('60 64 67 72', { bpm: 420, voice: 'glass', vol: 0.12 }); sparks.burst(V(5.4, 1.6, -2.7), { n: 50, colors: ['#e2453a', '#f0b429', '#3f8fc0', '#3fae6a'], up: 1.6, speed: 1.3 }) }], [2.6, () => sound.tune('67:.5 72:.5 76:.5 72:.5 74:.5 71:.5 67:1 65:.5 69:.5 74:.5 69:.5 71:.5 74:.5 72:1', { bpm: 170, voice: 'organ', vol: 0.07 })], ...Array.from({ length: 10 }, (_, i): Cue => [2.6 + i * 0.353, () => sound.note(i % 2 ? 60 : 48, { voice: 'wood', dur: 0.1, vol: 0.13 })]), [8.4, () => sound.tune('67:.5 64:.5 60:1', { bpm: 200, voice: 'wood', vol: 0.12 })]],
        play(t) {
          const on = hold(t, 1.8, 2.3, 8.3, 8.9), party = hold(t, 2.2, 2.6, 7.6, 8.2); a.visible = on < 0.5; b.visible = !a.visible; board.scale.y = Math.max(0.05, Math.abs(1 - 2 * on)); show(bunting, 1); bunting.position.y = 0.05 * Math.sin(t * 6) * party
          say.rotation.x = -0.3 - 2.3 * hold(t, 1.3, 1.7, 2.6, 3) - 0.8 * hold(t, 0.3, 0.6, 1.2, 1.4) - 2.2 * hold(t, 8, 8.2, 8.8, 9.2); boss.position.y = Y + 0.05 * Math.abs(Math.sin(t * 8.9)) * party
          const s = 0.05 * Math.sin(t * 8.9) * party; left.position.x = -0.085 - s; right.position.x = 0.085 + s; folds.scale.x = 1 + s * 12
          crowd.forEach((d, i) => { const x = -0.62 + (i % 5) * 0.31 + (i > 4 ? 0.15 : 0); d.position.y = 0.13 * Math.abs(Math.sin(t * 8.9 + (i % 2) * 1.57)) * party; d.position.x = x + 0.07 * Math.sin(t * 4.45 + i) * party; d.rotation.y = Math.PI + 0.7 * Math.sin(t * 4.45 + i * 2) * party })
        },
        idle(t) { const s = 0.012 * Math.sin(t * 2); left.position.x = -0.085 - s; right.position.x = 0.085 + s },
        focus: 0.15, look: [0, 0.72, -0.1], walk: [[0, 6, 26]], photo: 4,
      })
    }

    // ---------- the winter market ----------
    {
      const site = kit.live(root, -0.2, 0, -3.5), snow = kit.live(site), cast = kit.live(site), stalls = [[-0.62, -0.45, '#c8372d'], [0.62, -0.5, '#3f6f9f']].map(([x, z, c]) => { const g = kit.group(site, x as number, 0, z as number); for (const u of [-0.26, 0.26]) { kit.rod(g, '#7a5a3c', [u, 0, -0.14], [u, 0.6, -0.14], 0.018); kit.rod(g, '#7a5a3c', [u, 0, 0.16], [u, 0.5, 0.16], 0.018) } kit.box(g, '#9a744c', 0.6, 0.03, 0.26, 0, 0.22, 0.02); const r = kit.group(g, 0, 0.57, 0.02); r.rotation.x = 0.3; for (let i = 0; i < 6; i++) kit.box(r, i % 2 ? '#f6f0e2' : (c as string), 0.115, 0.02, 0.46, -0.29 + i * 0.116, 0, 0); return g })
      const fox = (p: T.Object3D, c = '#d8743a') => { const g = kit.live(p); kit.ball(g, c, 0.07, 0, -0.03, 0, 0.05, 0.03); kit.rod(g, c, [0, -0.05, 0], [0.01, -0.2, 0], 0.028); kit.ball(g, c, 0.04, 0.01, -0.25, 0, 0.08); kit.ball(g, '#fff6ea', 0.03, 0.01, -0.33, 0, 0.04); return g }
      kit.rod(stalls[0], '#7a5a3c', [-0.26, 0.47, 0.17], [0.26, 0.47, 0.17], 0.01); for (const [i, x] of [-0.17, 0, 0.17].entries()) fox(stalls[0], ['#d8743a', '#c9c4bc', '#d8743a'][i]).position.set(x, 0.43, 0.19); for (let i = 0; i < 5; i++) kit.ball(stalls[1], ['#e2b04a', '#a8402f', '#8a5a32'][i % 3], 0.05, -0.2 + i * 0.1, 0.27, 0.04, 0.04)
      kit.area(snow, '#f7fbfd', [[-1.1, -0.75], [0, -0.95], [1.1, -0.75], [1.2, 0.3], [0.7, 0.95], [-0.7, 0.95], [-1.2, 0.3]], { y: 0, h: 0.05 }); for (const [x, z, r] of [[-1, -0.5, 0.2], [1.02, -0.3, 0.17], [0.9, 0.62, 0.15]]) kit.ball(snow, '#ffffff', r, x, 0.02, z, r * 0.5)
      const pair = [doll(kit, site, '#ba1f33', { hat: '#4a3a30', trousers: '#3a3f4a' }), doll(kit, site, '#1f66a8', { hat: '#d9b05a', trousers: '#4a4238', hair: '#d9b05a' })], hands = pair.map((p, i) => limb(kit, p, ['#ba1f33', '#1f66a8'][i], i ? -1 : 1, 0.16)), pelt = fox(pair[0]); pelt.position.set(-0.13, 0.3, 0.05)
      const team = kit.live(cast), nag = horse(kit, team), sledge = kit.live(team, -0.72, 0, 0), rider = doll(kit, sledge, '#7a5a3a', { hat: '#5a4030' }), flakes = Array.from({ length: 26 }, () => { const q = kit.live(cast); kit.ball(q, '#ffffff', 0.022); return q }), folk = ['#6a3f4f', '#4f6a5a', '#8a6a3a'].map((c, i) => doll(kit, cast, c, { scarf: i % 2 ? undefined : '#e9dcc0', hat: i % 2 ? '#3a3638' : undefined, skirt: i % 2 ? undefined : c }))
      for (const s of [-1, 1]) { kit.tube(sledge, '#8a5a3a', [[-0.28, 0.02, s * 0.12], [0.18, 0.02, s * 0.12], [0.3, 0.12, s * 0.12]], 0.015); kit.rod(sledge, '#8a5a3a', [0.26, 0.12, s * 0.12], [0.84, 0.36, s * 0.13], 0.012) } kit.box(sledge, '#a8402f', 0.5, 0.06, 0.28, -0.03, 0.08, 0); kit.box(sledge, '#a8402f', 0.05, 0.22, 0.28, -0.26, 0.1, 0); rider.position.set(-0.02, 0.06, 0); rider.rotation.y = Math.PI / 2; rider.scale.setScalar(0.9)
      const deal = (t: number, hard: number) => pair.forEach((p, i) => { const g = i ? 1 : -1; p.position.set(g * 0.17, 0.03, 0.42); p.rotation.y = -(g * Math.PI) / 2; hands[i].rotation.x = -1.35 + 0.35 * Math.sin(t * 15) * hard })
      secret('market', site, {
        seconds: 10,
        cues: [[0.2, () => sound.hiss({ from: 1800, to: 700, dur: 1.4, vol: 0.12 })], ...Array.from({ length: 12 }, (_, i): Cue => [1 + i * 0.2, () => sound.note(88 + (i % 2) * 3, { voice: 'glass', dur: 0.15, vol: 0.06 })]), [3.7, () => sound.glide(900, 420, { dur: 0.6, type: 'sawtooth', vol: 0.03 })], [4.4, () => sound.tune('60:.5 64:.5 67:.5 64:.5 62:.5 65:.5 69:1 67:.5 65:.5 64:.5 62:.5 60:1', { bpm: 190, voice: 'wood', vol: 0.13 })], [7.2, () => sound.tune('72:.5 79:1', { bpm: 220, voice: 'brass', vol: 0.08 })]],
        play(t) {
          cast.visible = t > 0; const w = hold(t, 0.1, 1, 8.6, 9.7); snow.visible = w > 0.01; snow.scale.set(Math.max(0.01, w), Math.max(0.01, w), Math.max(0.01, w)); const come = 1 - (1 - part(t, 0.8, 3.6)) ** 2, go = ramp(t, 7.8, 9.3); show(team, hold(t, 0.8, 1.2, 8.8, 9.3)); team.position.set(lerp(-1.5, 0.5, come) + 1.3 * go, 0.05, 0.82); nag.walk(t * 13, 0.6 * (t < 3.4 || t > 7.8 ? 1 : 0)); nag.body.position.y = 0.03 * Math.abs(Math.sin(t * 13)) * (t < 3.4 || t > 7.8 ? 1 : 0); nag.head.rotation.z = 0.4 * hold(t, 3.6, 3.8, 4.2, 4.4) - 0.3 * hold(t, 5.2, 5.6, 6.6, 7)
          flakes.forEach((q, i) => { const k = (t * 0.35 + dice(i, 1)) % 1; q.visible = t > 0.2 && t < 9; q.position.set((dice(i, 2) - 0.5) * 2.2 + 0.06 * Math.sin(t * 2 + i), lerp(1.7, 0.05, k), (dice(i, 3) - 0.5) * 1.7) })
          deal(t, hold(t, 3.9, 4.2, 7, 7.4)); const swap = ramp(t, 7, 7.4) * (1 - ramp(t, 9.4, 9.9)); pelt.position.y = 0.3 + 0.25 * hop(swap, 0, 1); pelt.position.z = lerp(0.05, 0.3, swap); pelt.position.x = -0.13; folk.forEach((d, i) => { show(d, hold(t, 1.4 + i * 0.3, 1.8 + i * 0.3, 8.6, 9.1), 0.85); d.position.set([-0.95, 0.98, 0.15][i], 0.05 + 0.06 * Math.abs(Math.sin(t * 7 + i * 2)) * hold(t, 4.2, 4.5, 7.2, 7.6), [0.12, 0.05, -0.35][i]); d.rotation.y = [0.6, -0.6, 0][i] })
        },
        idle(t) { deal(t, 0.12) },
        focus: 0.13, look: [0, 0.45, 0.15], walk: [[0, 4, 50]], photo: 5.4,
      })
    }

    // ---------- the lake and the sauna ----------
    {
      const site = kit.live(root, 3.3, 0, 6.3), lake = kit.water('#2b6f8f', '#7fc0cc'); kit.area(site, '#a9b27a', [[-1.35, 0.05], [-0.5, -0.32], [0.6, -0.25], [1.2, 0.3], [0.7, 1.05], [-0.6, 1.1]], { y: -0.01, h: 0.03, rim: Infinity }); kit.area(site, lake, [[-1.2, 0.1], [-0.45, -0.2], [0.55, -0.14], [1.05, 0.32], [0.6, 0.92], [-0.55, 0.98]], { y: 0, h: 0.035 })
      cabin(kit, site, 0.15, -0.82, { w: 0.78, d: 0.56, h: 0.42, dark: true, roof: '#6f8a4a' }); kit.box(site, '#9a744c', 0.24, 0.05, 0.75, 0, 0.05, -0.05); for (const z of [0.1, 0.28]) for (const s of [-0.09, 0.09]) kit.rod(site, '#7a5a3c', [s, -0.02, z], [s, 0.08, z], 0.016); for (const [x, z] of [[-0.8, 0.3], [-0.62, 0.62], [0.62, 0.5]]) { kit.disk(site, '#5fa05a', 0.09, 0.008, x, 0.036, z, 0.09, 10); kit.ball(site, '#fbf6f2', 0.03, x + 0.03, 0.06, z, 0.025) }
      const door = kit.live(site, -0.06, 0, -0.5); kit.box(door, '#6b4a35', 0.17, 0.32, 0.03, 0.085, 0, 0); kit.box(site, kit.lit('#ff9a4a'), 0.15, 0.29, 0.01, 0.01, 0.01, -0.515); const steam = Array.from({ length: 14 }, () => { const q = kit.live(site); kit.ball(q, '#e9ecf0', 0.11); return q }), glow = kit.live(site, 0.02, 0.2, -0.35); kit.halo(glow, '#ff9a4a', 1.4, 0, 0, 0, { always: true, strength: 0.6 })
      const two = ['#e8a088', '#e8a088'].map((c, i) => { const d = doll(kit, site, c, { trousers: ['#3f6fa8', '#e8a088'][i], hair: ['#6d4630', '#d9b05a'][i], skin: '#e8a088', skirt: i ? '#c8372d' : undefined }); return d }), arms = two.flatMap((d) => [-1, 1].map((s) => limb(kit, d, '#e8a088', s, 0.17, '#e8a088'))), ripples = [0, 1].map(() => { const q = kit.live(site); kit.ring(q, '#cfeaf0', 0.2, 0.014).rotation.x = Math.PI / 2; return q }), jump = [2.5, 3.2], up = [6.2, 6.6]
      secret('sauna', site, {
        when: 'night', otherwise: 'Cold stones, a bucket and two towels. They light the fire when it gets dark.', seconds: 11,
        cues: [[0.3, () => sound.hiss({ from: 3200, to: 1200, dur: 1.4, vol: 0.2 })], [1.4, () => sound.note(48, { voice: 'wood', dur: 0.15, vol: 0.25 })], ...jump.flatMap((q, i): Cue[] => [[q, () => sound.glide(500 + i * 200, 900 + i * 300, { dur: 0.5, vol: 0.08 })], [q + 0.6, () => { sound.hiss({ from: 1600, to: 300, dur: 0.7, vol: 0.24 }); sparks.burst(V(3.3 + (i ? 0.25 : -0.25), 0.15, 6.85), { n: 34, colors: ['#ffffff', '#a9ddec'], up: 2, speed: 1, gravity: 5, life: 0.9, size: 0.035 }) }]]), [4.6, () => sound.tune('76:.3 79:.3 76:.3 79:.3 76:.3', { bpm: 260, voice: 'wood', vol: 0.1 })], [8, () => sound.note(43, { voice: 'wood', dur: 0.15, vol: 0.25 })], [8.3, () => sound.hiss({ from: 3200, to: 1200, dur: 1.6, vol: 0.16 })]],
        play(t) {
          // Very hot, very cold, and back again before anybody can think about it.
          const open = hold(t, 1.4, 1.7, 7.7, 8.1); door.rotation.y = 1.9 * open; show(glow, open)
          two.forEach((d, i) => {
            const s = i ? 1 : -1, j = part(t, jump[i], jump[i] + 0.6), run = ramp(t, 1.7 + i * 0.6, jump[i]), out = ramp(t, up[i] - 0.4, up[i]), home = ramp(t, up[i], up[i] + 1.1), wet = V(s * 0.27, -0.16, 0.55), deck = V(s * 0.05, 0.1, 0.24), in1 = V(0.02, 0.02, -0.55); d.visible = t > 1.6 && t < up[i] + 1.12
            if (t < jump[i]) d.position.lerpVectors(in1, deck, run); else if (t < up[i] - 0.4) { d.position.lerpVectors(deck, wet, j); d.position.y += 0.55 * hop(j, 0, 1) + 0.025 * Math.sin(t * 8 + i) * (j === 1 ? 1 : 0) } else if (t < up[i]) { d.position.lerpVectors(wet, deck, out); d.position.y += 0.25 * hop(out, 0, 1) } else d.position.lerpVectors(deck, in1, home)
            d.scale.setScalar(0.72); d.rotation.y = t > jump[i] + 0.8 && t < up[i] - 0.4 ? -s * 1.1 : t >= up[i] ? Math.PI : 0; d.rotation.x = 0
            for (const k of [0, 1]) { arms[i * 2 + k].rotation.z = (k ? 1 : -1) * (2.5 * hop(j, 0, 1) + 1.2 * hold(t, jump[i] + 0.6, jump[i] + 0.9, up[i] - 0.6, up[i] - 0.4)); arms[i * 2 + k].rotation.x = Math.sin(t * 24 + k * 3) * 0.5 * (t > jump[i] + 0.6 && t < up[i] - 0.4 ? 1 : 0) }
            const r = part(t, jump[i] + 0.6, jump[i] + 1.7); show(ripples[i], r > 0 && r < 1 ? 0.5 + 1.6 * r : 0); ripples[i].position.set(wet.x, 0.045, wet.z)
          })
          steam.forEach((q, i) => { const k = (t * 0.4 + i / 14) % 1, on = t > 0 ? hold(t, 0.2, 0.8, 9.6, 10.8) : 0; show(q, on * Math.sin(k * Math.PI), 0.7 + k); q.position.set(0.15 + 0.3 * (dice(i) - 0.5) + k * 0.3, 0.55 + k * 1.0, -0.8 + 0.25 * (dice(i, 2) - 0.5)) })
        },
        focus: 0.125, look: [0.02, 0.35, -0.1], walk: [[0, 10, 26]], photo: 3.1,
      })
    }

    // ---------- an ordinary day ----------
    const truck = kit.live(root), canoe = kit.live(root), paddle = kit.live(canoe, 0.05, 0.14, 0), birds = [0, 1, 2].map((i) => kit.gull(root, 0, 0, 0, 0.8, i ? '#3a3f4a' : '#5a5048')), clouds = [[-6, 4.6, -5.5, 0.9], [4.5, 5.2, -7, 1.1], [8, 4.2, 3.5, 0.7]].map(([x, y, z, s]) => ({ g: kit.cloud(root, x, y, z, s), x })), cars = Array.from({ length: 3 }, () => { const c = kit.live(root); kit.box(c, '#c8372d', 0.78, 0.27, 0.24, 0, 0.08, 0); kit.box(c, '#f2ead8', 0.785, 0.04, 0.245, 0, 0.12, 0); kit.box(c, kit.window, 0.66, 0.08, 0.248, 0, 0.21, 0); kit.box(c, '#4d5260', 0.74, 0.03, 0.2, 0, 0.35, 0); return c })
    kit.box(truck, '#2f6f9f', 0.17, 0.2, 0.18, 0.32, 0.05, 0); kit.box(truck, '#22303f', 0.03, 0.08, 0.15, 0.4, 0.15, 0); kit.box(truck, '#3a3f4a', 0.62, 0.04, 0.16, -0.1, 0.06, 0); for (let i = 0; i < 5; i++) kit.rod(truck, i % 2 ? '#c08a56' : '#a06c41', [-0.42, 0.13 + (i > 2 ? 0.065 : 0), ((i % 3) - (i > 2 ? 0.5 : 1)) * 0.062], [0.2, 0.13 + (i > 2 ? 0.065 : 0), ((i % 3) - (i > 2 ? 0.5 : 1)) * 0.062], 0.034); for (const x of [-0.32, -0.16, 0.3]) for (const s of [-1, 1]) kit.disk(truck, '#22202b', 0.05, 0.03, x, 0.05, s * 0.09 - 0.015, 0.05, 10).rotation.x = Math.PI / 2
    kit.ball(canoe, '#c8553d', 0.36, 0, 0.03, 0, 0.055, 0.09); const rower = doll(kit, canoe, '#f0b429', { hair: '#6d4630' }); rower.scale.setScalar(0.55); rower.position.set(-0.06, 0.03, 0); rower.rotation.y = Math.PI / 2; kit.rod(paddle, '#8a6040', [0, 0.06, -0.16], [0, -0.06, 0.18], 0.01)
    const main = new T.CatmullRomCurve3(ways[0].map(([x, z]) => V(x, 0, z))), long = main.getLength(), railway = line.getLength(), over = (x: number) => { const d = Math.abs(x - mid(-0.8)), w = half(-0.8) + 0.3; return d < w ? 0.2 : 0.05 + 0.15 * (1 - ramp(d, w, w + 0.6)) }
    every((t) => {
      const k = ((t * 0.55) % (long + 5)) / long, p = main.getPointAt(Math.min(1, k)), d = main.getTangentAt(Math.min(1, k)); show(truck, k < 1 ? hold(k, 0, 0.03, 0.96, 1) : 0); truck.position.set(p.x, Math.max(over(p.x), height(p.x, p.z) + 0.05), p.z); truck.rotation.y = Math.atan2(-d.z, d.x)
      cars.forEach((c, i) => { const u = (((t * 0.8) % (railway + 14)) - i * 0.86) / railway, on = u > 0.01 && u < 0.99; show(c, on ? hold(u, 0.01, 0.05, 0.93, 0.99) : 0); if (!on) return; const q = line.getPointAt(1 - u), w = line.getTangentAt(1 - u); c.position.set(q.x, 0.05, q.z); c.rotation.y = Math.atan2(w.z, -w.x) })
      const z = -8.6 + ((t * 0.28) % 10.2), u = (z + 8.6) / 10.2; show(canoe, hold(u, 0, 0.05, 0.94, 1)); canoe.position.set(mid(z) - 0.2, 0.05, z); canoe.rotation.y = -Math.PI / 2 - 0.15 * Math.cos(z * 0.45 + 0.6); paddle.rotation.x = 0.7 * Math.sin(t * 2.4)
      birds.forEach((b, i) => { const a = t * 0.22 + i * 2.1, r = 2.2 + i * 0.7; b.position.set(3.5 + Math.cos(a) * r, 2.7 + 0.3 * i + 0.2 * Math.sin(t + i), -0.6 + Math.sin(a) * r); b.rotation.y = -a - Math.PI / 2; b.flap(t * (i ? 5 : 2)) }); clouds.forEach(({ g, x }, i) => { g.position.x = x + 0.5 * Math.sin(t * 0.05 + i) })
    })
  },
})
