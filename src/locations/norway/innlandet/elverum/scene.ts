import * as T from 'three'
import { defineScene } from '@/core/types'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import type { Cue } from '@/engine/party'
import * as vehicles from '@/locations/norway/vehicles'
import { doll, face, limb, show, trail } from '../../more-romsdal/parts'
import { elk } from '../models'
import place from './location'
import { cabin, horse, pine, school } from './models'

const R = 9.6
export default defineScene(place, {
  // From the south: the river and the town on the left, and forest all the way to Sweden on the right.
  view: { yaw: 8, pitch: 37, distance: 30, target: [0, 0.4, 0.3], portrait: { yaw: 8, pitch: 47, distance: 36, target: [0, 0.4, 0] } },
  outside: {},
  sky: { day: ['#6fb1dc', '#e9f2dc'] },
  air: ['river', 'birds', 'cuckoo', 'owl'],
  nearby: { hunt: 'elk', smokehouse: 'fire', market: 'accordion', museum: 'carpenter', republic: 'typing' },
  build({ kit, root, sound, sparks, secret, act, every }) {
    const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z)
    kit.island(root, { r: R, top: '#86b45c', soil: '#8a6b4c', rock: '#77706c' })
    // The Glomma comes from the north, and goes round an island of its own.
    // It leaves the island straight across the rim, or it would run into the river of the grey land at a corner.
    const mid = (z: number) => -4.35 + 0.35 * Math.sin(z * 0.45 + 0.6) - (z > 0 ? 0.085 : 0.1) * Math.max(0, Math.abs(z) - 4.8) ** 2, half = (z: number) => 0.62 + 0.62 * Math.exp(-(((z - 3.6) / 1.9) ** 2)), steps = Array.from({ length: 41 }, (_, i) => -9 + i * 0.45)
    const bank = (w: number): P2[] => [...steps.map((z): P2 => [mid(z) - half(z) - w, z]), ...[...steps].reverse().map((z): P2 => [mid(z) + half(z) + w, z])]
    kit.area(root, '#c9bf94', bank(0.13), { y: -0.02, h: 0.035, rim: R - 0.02, soft: false }); kit.area(root, kit.water('#2f7f9f', '#8fd0d8'), bank(0), { y: -0.02, h: 0.05, rim: R - 0.01, soft: false })
    const wet = (x: number, z: number, r = 0.15) => Math.abs(x - mid(z)) < half(z) + r
    const hills = [[7.6, -4.9, 2.7, 1.4, 3], [8.3, 1.2, 2.6, 1.1, 5], [2.9, -8.2, 2.7, 1.0, 2], [6.6, 6.2, 2.4, 0.9, 7], [-9.2, -4.6, 2.2, 0.9, 4]].map(([x, z, r, h, seed]) => kit.hill(root, x, z, r, h, { colors: ['#7aa854', '#6f9f50', '#66964c'], rim: R - 0.05, seed, rough: 0.08 }))
    const height = (x: number, z: number) => Math.max(0, ...hills.map((h) => h(x, z)))

    // ---------- roads, rails and the town ----------
    const road = '#8b8a8c', ways: P2[][] = [[[-9.2, 0.6], [-7.2, -0.3], [-5.4, -0.75], [-3.4, -0.8], [-1.6, -0.6], [0.6, -0.9], [2.6, -0.3], [4.6, 0.2], [6.4, -0.8], [9.3, -1.4]], [[-2.3, -0.7], [-2.5, -2.4], [-2.1, -4.3]], [[-2.0, -0.6], [-2.1, 1.0], [-2.3, 2.3], [-1.9, 4.6], [-2.4, 8.9]], [[-7.55, -6.1], [-6.7, -4.2], [-6.57, -1.6], [-6.7, 1.4], [-6.95, 4.2], [-7.5, 6.2]]]
    const main = new T.CatmullRomCurve3(ways[0].map(([x, z]) => V(x, 0, z))), long = main.getLength(), span = mid(-0.8), rise = (x: number) => 0.31 * (1 - ramp(Math.abs(x - span), 0.5, 1.75))
    { const all = main.getSpacedPoints(120).map((p): P2 => [p.x, p.z]); for (const s of [-1, 1]) kit.path(root, road, all.filter(([x]) => (x - span) * s > 1.68), 0.34, { y: 0.045 }) }
    kit.path(root, road, ways[1], 0.26, { y: 0.042 }); kit.path(root, road, ways[2], 0.26, { y: 0.042 })
    const line = new T.CatmullRomCurve3(ways[3].map(([x, z]) => V(x, 0, z))); kit.path(root, '#a39a8c', line.points.map((p): P2 => [p.x, p.z]), 0.36, { y: 0.03 }); for (const s of [-0.07, 0.07]) kit.path(root, '#4c4650', line.points.map((p): P2 => [p.x + s, p.z]), 0.03, { y: 0.075 })
    { // the road bridge: high enough for somebody in a canoe
      const deck = main.getSpacedPoints(220).filter((p) => Math.abs(p.x - span) < 1.76)
      deck.slice(1).forEach((q, i) => {
        const p = deck[i], y = 0.05 + rise(p.x), up = rise(q.x) - rise(p.x), l = Math.hypot(q.x - p.x, q.z - p.z), g = kit.group(root, p.x, y, p.z); g.rotation.order = 'YZX'; g.rotation.set(0, Math.atan2(p.z - q.z, q.x - p.x), Math.atan2(up, l)); kit.box(g, '#a9a49a', l * 1.12, 0.07, 0.42, l / 2, -0.07, 0)
        if (Math.abs(p.x - span) > half(-0.8) + 0.1) { const f = kit.group(root, p.x, 0, p.z); f.rotation.y = g.rotation.y; kit.box(f, '#a29c91', l * 1.12, Math.max(0.01, y - 0.05), 0.38, l / 2, 0, 0) }
      })
      trail(kit, root, road, deck.map((p): P2 => [p.x, p.z]), 0.33, rise, 0.056)
      for (const s of [-1, 1]) { const rail = deck.filter((p) => Math.abs(p.x - span) < 1.3).map((p): [number, number, number] => [p.x, 0.17 + rise(p.x), p.z + s * 0.195]); kit.tube(root, '#d8d3c6', rail, 0.014); rail.forEach(([x, y, z], i) => { if (i % 3 === 0) kit.rod(root, '#d8d3c6', [x, y - 0.13, z], [x, y, z], 0.01) }) }
      for (const s of [-0.47, 0.47]) kit.box(root, '#a29c91', 0.1, 0.33, 0.34, span + s, -0.05, -0.79)
    }
    const houses: [number, number, string, number, number?][] = [[-1.2, -1.4, '#f2ead8', 0.1], [-0.2, -1.52, '#c9564a', 0], [0.6, -1.58, '#e6c36a', -0.1], [-1.3, 0.35, '#e6c36a', Math.PI / 2], [-0.3, 0.1, '#f2ead8', 0], [0.5, 0.05, '#9fb3a6', 0.1], [-2.95, -1.6, '#c9564a', 0.05], [-2.95, 0.3, '#f2ead8', Math.PI / 2], [-5.75, -1.7, '#e6c36a', 0.1], [-5.8, 0.25, '#f2ead8', 0], [-7.6, -1.35, '#c9564a', 0.2], [-7.9, 0.95, '#9fb3a6', -0.2], [-7.9, 2.6, '#c9564a', 0.3]]
    for (const [x, z, c, turn] of houses) kit.house(root, c, x, z, { w: 0.5, d: 0.62, h: 0.46, turn, roof: ['#5b5f66', '#7a4438', '#4d4a50'][Math.round(Math.abs(x * 3)) % 3], y: height(x, z) })
    kit.house(root, '#d9a441', -7.25, -3.0, { w: 0.42, d: 0.9, h: 0.4, turn: Math.PI / 2 + 1.5, roof: '#5b5f66', trim: '#8a3f2f', y: height(-7.25, -3) }); kit.box(root, '#b9b2a6', 0.26, 0.09, 1.3, -6.86, 0, -2.7)
    { // Elverum church, white and wooden, on the east side
      const g = kit.group(root, -0.95, 0, 1.75); g.rotation.y = -0.25; kit.house(g, '#f6f2e8', 0, -0.1, { w: 0.56, d: 1.0, h: 0.55, roof: '#4d4a50', pitch: 0.62, chimney: false, door: false }); kit.box(g, '#f6f2e8', 0.34, 0.98, 0.34, 0, 0, 0.55); kit.cone(g, '#4d4a50', 0.27, 0.62, 0, 0.98, 0.55, 4).rotation.y = Math.PI / 4; kit.rod(g, '#d9a83e', [0, 1.55, 0.55], [0, 1.76, 0.55], 0.014); kit.box(g, '#7a5a3c', 0.14, 0.26, 0.03, 0, 0, 0.73); kit.box(g, kit.window, 0.09, 0.14, 0.03, 0, 0.6, 0.73)
    }

    // ---------- the forest ----------
    const clear: [number, number, number][] = [[-2.3, -5.5, 1.8], [-0.2, -3.5, 1.35], [4.1, 2.55, 1.35], [2.7, -3.3, 1.2], [5.4, -2.4, 1.45], [0.5, 5.4, 1.5], [3.3, 6.3, 1.45], [-1.55, 3.35, 1.05], [-4.35, 3.6, 1.3], [-0.95, 1.75, 0.85], ...houses.map(([x, z]): [number, number, number] => [x, z, 0.56]), [-7.1, -2.9, 0.8]]
    clear.push([1.3, -2.6, 0.6], [1.2, -3.55, 0.6], [-1.6, -3.2, 0.75], [2.1, 4.35, 1.1], [2.55, -4.35, 0.65], [4.3, -2.05, 0.6], [3.45, 5.45, 0.75], [3.3, 7.6, 1.1], [4.6, 7.1, 0.9], [1.9, 5.9, 0.7], [0.35, 6.7, 0.75]) // the way of the sledge, of the elk, three cabins, and the shore of the lake
    const piles = [[2.0, 1.1, 0.2], [6.9, 3.2, 1.2], [0.9, -5.4, 0.7]] as const; for (const [x, z] of piles) clear.push([x, z, 0.65])
    // Nobody plants a tall tree in front of a good view: where the camera of a show looks in, and how far away it stands.
    const views = [[0.9, 5.4, 1.5, 4.4], [4.1, 2.5, 1.15, 3.8], [5.4, -2.4, 1.2, 4.6], [2.7, -3.3, 1.1, 2.3], [3.3, 6.3, 1.4, 3.4], [-3.9, 3.6, 1.6, 3.5], [-0.2, -3.5, 1.2, 1.4]]
    const onWay = ways.flatMap((w) => new T.CatmullRomCurve3(w.map(([x, z]) => V(x, 0, z))).getPoints(60))
    const free = (x: number, z: number, r: number) => Math.hypot(x, z) < R - 0.25 && !wet(x, z, r + 0.1) && clear.every(([a, b, c]) => Math.hypot(x - a, z - b) > c + r * 0.6) && onWay.every((p) => Math.hypot(p.x - x, p.z - z) > r + 0.22)
    const grown: { x: number; z: number; h: number; tall: boolean }[] = []
    for (let i = 0; i < 5000 && grown.length < 330; i++) {
      const x = (dice(i, 3) - 0.5) * 2 * R, z = (dice(i, 8) - 0.5) * 2 * R, deep = ramp(x, -2.4, 2) * 0.95 + (x < -5 ? 0.22 : 0.05); if (dice(i, 1) > deep || !free(x, z, 0.22)) continue
      const front = views.some(([a, b, w, l]) => Math.abs(x - a) < w && z > b && z < b + l); if (front && dice(i, 6) > 0.4) continue
      const h = (0.85 + 0.6 * dice(i, 2)) * (front ? 0.36 : z > 3 ? 0.72 : 1), k = dice(i, 4), tall = k < 0.4, y = height(x, z) - 0.02
      // Crowns may touch, but not grow through each other. A pine has room for a spruce below.
      if (grown.some((o) => Math.hypot(o.x - x, o.z - z) < (o.h + h) * (o.tall !== tall && Math.max(o.h, h) > 0.6 ? 0.2 : 0.255))) continue
      grown.push({ x, z, h, tall })
      if (tall) pine(kit, root, x, z, h * 0.95, y); else if (k < 0.9) kit.spruce(root, x, z, h, y, { color: ['#2f6148', '#2a5641', '#38694c'][i % 3] }); else kit.tree(root, x, z, h * 0.8, y, '#8fbf5a')
    }
    for (let i = 0; i < 90; i++) { const x = (dice(i, 23) - 0.5) * 18, z = (dice(i, 28) - 0.5) * 18; if (free(x, z, 0.05)) kit.ball(root, ['#5f8f45', '#a9543a', '#6b9a4c'][i % 3], 0.07, x, height(x, z) + 0.01, z, 0.045) } // heather and moss
    for (const [x, z, turn] of piles) { const g = kit.group(root, x, height(x, z), z); g.rotation.y = turn; for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++) { const u = (i - (3 - r) / 2) * 0.13; kit.rod(g, i % 2 ? '#b98550' : '#a06c41', [-0.5, 0.07 + r * 0.11, u], [0.5, 0.07 + r * 0.11, u], 0.064); for (const s of [-1, 1]) kit.disk(g, '#e8c890', 0.05, 0.004, s * 0.503, 0.07 + r * 0.11, u, 0.05, 8).rotation.z = Math.PI / 2 } }

    /** Stories from before our time: the traffic of today stays away while they are told. */
    const past = new Set<string>()
    // ---------- the Forest Museum ----------
    {
      const isle = mid(3.6), site = kit.live(root, isle, 0, 3.6), hall = kit.group(root, -1.45, 0, 3.4); hall.rotation.y = -Math.PI / 2 + 0.06
      // The big building on the bank: brown wood, a lot of glass.
      kit.box(hall, '#7a5236', 1.6, 0.5, 0.72, 0, 0, 0); kit.box(hall, '#4d4a50', 1.74, 0.07, 0.86, 0, 0.5, 0); kit.box(hall, '#8a5f3e', 0.7, 0.72, 0.6, 0.55, 0, -0.1); kit.box(hall, '#4d4a50', 0.82, 0.07, 0.72, 0.55, 0.72, -0.1); for (let i = 0; i < 5; i++) kit.box(hall, kit.window, 0.18, 0.3, 0.04, -0.66 + i * 0.23, 0.1, 0.35); kit.sign(hall, 'SKOGMUSEUM', 0.13, 0.42, 0.6, 0.215, { bg: '#2f5a3e', ink: '#fff6df', font: '700 78px Georgia, serif' })
      kit.area(site, '#8fb95f', [[-0.5, -1.05], [0.35, -1.15], [0.62, -0.2], [0.55, 0.9], [0.05, 1.35], [-0.5, 1.0], [-0.68, 0]], { y: -0.02, h: 0.12 })
      for (const [x, z, turn, w] of [[-0.12, -0.7, 0.5, 0.42], [0.3, -0.2, -0.4, 0.38]] as const) cabin(kit, site, x, z, { w, d: 0.3, h: 0.21, y: 0.1, turn }); kit.spruce(site, 0.27, -0.78, 0.45, 0.09); pine(kit, site, -0.42, -0.28, 0.7, 0.09)
      const a = V(0.5, 0, 0.2), b = V(1.55, 0, 0.15), at = (k: number) => a.clone().lerp(b, k).setY(0.1 + 0.05 * k + 0.05 * (2 * k - 1) ** 2); kit.rod(site, '#a8784a', [1.52, 0.18, 0.07], [1.76, 0.03, 0.07], 0.012); kit.rod(site, '#a8784a', [1.52, 0.18, 0.23], [1.76, 0.03, 0.23], 0.012); for (let i = 0; i < 4; i++) kit.box(site, '#a8784a', 0.07, 0.022, 0.22, 1.56 + i * 0.06, 0.165 - i * 0.0375, 0.15); for (let i = 0; i < 14; i++) { const p = at((i + 0.5) / 14); kit.box(site, '#a8784a', 0.07, 0.022, 0.22, p.x, p.y, p.z) }
      for (const s of [-0.1, 0.1]) { kit.tube(site, '#5b6270', [0, 0.25, 0.5, 0.75, 1].map((k): [number, number, number] => { const p = at(k); return [p.x, p.y + 0.12 + 0.22 * (2 * k - 1) ** 2, p.z + s] }), 0.01); for (const p of [a, b]) kit.rod(site, '#6b4a35', [p.x, 0, p.z + s], [p.x, 0.66, p.z + s], 0.022) }
      // Two men, one saw, one tree. The cook does not look up.
      const tree = kit.live(site, -0.2, 0.09, 0.28), logs = kit.live(site), saw = kit.live(site, -0.2, 0.225, 0.31), men = ['#b8402f', '#3f6a8a'].map((c, i) => { const d = doll(kit, site, c, { hat: ['#33405a', '#6a4a3a'][i], trousers: '#4a4038' }); d.scale.setScalar(0.62); d.position.set(i ? 0.12 : -0.52, 0.1, 0.35); d.rotation.order = 'YXZ'; d.rotation.y = i ? -Math.PI / 2 : Math.PI / 2; return d }), arms = men.map((d, i) => limb(kit, d, ['#b8402f', '#3f6a8a'][i], i ? -1 : 1)), cook = doll(kit, site, '#f2efe8', { hat: '#f2efe8', trousers: '#4a4038' }), spoon = limb(kit, cook, '#f2efe8', 1)
      const crown = kit.group(tree); pine(kit, crown, 0, 0, 0.95); kit.disk(site, '#c99a63', 0.055, 0.06, -0.2, 0.08, 0.28); kit.box(saw, '#c9ced8', 0.42, 0.04, 0.01, 0, -0.02, 0); for (const s of [-0.21, 0.21]) kit.rod(saw, '#8a5a3a', [s, -0.03, 0], [s, 0.05, 0], 0.011); cook.scale.setScalar(0.62); cook.position.set(0.34, 0.1, 0.12); cook.rotation.y = 0.2; kit.disk(site, '#3a3a44', 0.075, 0.09, 0.34, 0.13, 0.27); kit.ball(site, kit.lit('#ff9a3c'), 0.05, 0.34, 0.11, 0.27, 0.03)
      for (let i = 0; i < 4; i++) kit.rod(logs, i % 2 ? '#b98550' : '#a06c41', [-0.3, 0.12 + (i > 2 ? 0.07 : 0), 0.62 + (i % 3) * 0.085 + (i > 2 ? 0.04 : 0)], [0.24, 0.12 + (i > 2 ? 0.07 : 0), 0.62 + (i % 3) * 0.085 + (i > 2 ? 0.04 : 0)], 0.04)
      const fish = kit.live(site), body = kit.live(fish); kit.ball(body, '#8a9a6a', 0.13, 0, 0, 0, 0.05, 0.035); kit.ball(body, '#e3c98a', 0.1, 0.01, -0.02, 0, 0.035, 0.03); kit.cut(body, '#c8604a', [[-0.1, 0], [-0.2, 0.07], [-0.17, 0], [-0.2, -0.07]], 0.015); kit.ball(body, '#1d1820', 0.012, 0.09, 0.015, 0.028)
      const jumps = [5.6, 7.1]
      act('museum', site, {
        seconds: 9,
        cues: [...Array.from({ length: 10 }, (_, i): Cue => [0.3 + i * 0.242, () => sound.hiss({ from: i % 2 ? 1500 : 2200, to: i % 2 ? 2400 : 1300, dur: 0.28, vol: 0.12 })]), [2.9, () => sound.tune('55:.5 60:1', { bpm: 170, voice: 'brass', vol: 0.12 })], [3.1, () => sound.glide(420, 90, { dur: 0.8, vol: 0.09 })], [3.95, () => { sound.note(33, { voice: 'wood', dur: 0.4, vol: 0.35 }); sparks.burst(V(isle + 0.05, 0.25, 4.5), { n: 30, colors: ['#4a7a4e', '#8fb95f', '#c99a63'], up: 1.4, speed: 1.1 }) }], ...jumps.flatMap((q): Cue[] => [[q, () => { sound.hiss({ from: 900, to: 2200, dur: 0.2, vol: 0.12 }) }], [q + 0.75, () => sound.hiss({ from: 1800, to: 400, dur: 0.4, vol: 0.16 })]])],
        play(t) {
          const work = hold(t, 0.1, 0.4, 2.7, 2.9), down = part(t, 3.1, 3.95) ** 2.2; const pull = Math.sin(t * 13) * work; saw.position.x = -0.2 + 0.045 * pull; saw.position.z = 0.335 - 0.06 * part(t, 0.3, 2.8) * (1 - part(t, 8.2, 8.6)); saw.visible = t < 3 || t > 8.6; arms.forEach((q) => { q.rotation.x = -0.95 - 1.7 * hold(t, 2.9, 3.1, 4.3, 4.7) })
          tree.rotation.x = 1.38 * down + 0.05 * boing(t, 3.95, 14, 5); const gone = ramp(t, 4.7, 5.1), grow = ramp(t, 8.1, 8.9); tree.scale.setScalar(Math.max(0.01, gone < 1 ? 1 - gone : grow)); if (gone === 1) tree.rotation.x = 0; show(logs, pop(part(t, 4.9, 5.3)) * (1 - ramp(t, 8.1, 8.6)))
          men.forEach((d, i) => { d.rotation.x = (i ? -1 : 1) * 0.22 * pull; d.position.y = 0.1 + 0.09 * hop(t, 3.95, 4.25) + 0.06 * Math.abs(Math.sin(t * 8 + i)) * hold(t, 5, 5.2, 6.4, 6.7) }); cook.rotation.x = 0.1; spoon.rotation.x = -1.1; spoon.rotation.z = 0.35 * Math.sin(t * 5); cook.position.y = 0.1 + 0.05 * hop(t, 3.97, 4.2)
          let k = -1; for (const q of jumps) if (t > q && t < q + 0.75) k = (t - q) / 0.75; fish.visible = k >= 0; fish.position.set(-0.35 + 0.65 * k, 0.5 * Math.sin(Math.max(0, k) * Math.PI) - 0.03, 2.05); body.rotation.z = 1.1 * Math.cos(Math.max(0, k) * Math.PI)
        },
        focus: 0.125, look: [0.05, 0.35, 0.45], walk: [[0, -10, 30]], photo: 3.5,
      })
    }

    // ---------- the smoke house ----------
    {
      const site = kit.live(root, 4.1, 0, 2.5), Y = 0.03; cabin(kit, site, 0, 0, { w: 1.5, d: 1.0, h: 0.77, open: true, dark: true, roof: '#6f9a4a' }); kit.box(site, '#8a6a4c', 1.5, 0.05, 1.0, 0, -0.01, 0)
      kit.box(site, '#8f8a83', 0.52, 0.5, 0.5, -0.42, Y, -0.2); kit.box(site, '#7d7871', 0.56, 0.07, 0.54, -0.42, Y + 0.5, -0.2); for (let i = 0; i < 14; i++) kit.ball(site, i % 2 ? '#a19b93' : '#847f78', 0.055, -0.64 + (i % 5) * 0.11, Y + 0.08 + Math.floor(i / 5) * 0.16, 0.055, 0.045, 0.02)
      kit.box(site, '#1f1a1c', 0.2, 0.16, 0.03, -0.42, Y + 0.12, 0.06); const fire = kit.live(site, -0.42, Y + 0.13, 0.08); kit.cone(fire, kit.lit('#ff8a2a'), 0.06, 0.15, 0, 0, 0, 7); kit.cone(fire, kit.lit('#ffe07a'), 0.03, 0.09, 0, 0, 0.02, 7); kit.halo(fire, '#ff9a3c', 0.9, 0, 0.05, 0.05, { always: true, strength: 0.4 })
      kit.box(site, '#9a744c', 0.5, 0.03, 0.26, 0.3, Y + 0.24, 0.02); for (const [x, z] of [[0.1, -0.07], [0.5, -0.07], [0.1, 0.11], [0.5, 0.11]]) kit.rod(site, '#7a5a3c', [x, Y, z], [x, Y + 0.24, z], 0.015); kit.ball(site, '#8a5a32', 0.06, 0.4, Y + 0.29, 0.05, 0.035); kit.ball(site, '#8a5a32', 0.06, 0.45, Y + 0.29, -0.06, 0.035)
      const hatch = kit.live(site, 0.2, 1.24, -0.14); kit.box(hatch, '#5a4030', 0.26, 0.03, 0.2, 0, 0, 0.1); kit.box(site, '#5a4030', 0.24, 0.2, 0.2, 0.2, 1.02, -0.05)
      const gran = doll(kit, site, '#7a3f4a', { skirt: '#4a3a4a', scarf: '#e9dcc0' }), dad = doll(kit, site, '#6a5a3a', { hair: '#c9a05a' }), kid = doll(kit, site, '#4f7a8a', { hair: '#d9b05a' }), poke = limb(kit, dad, '#6a5a3a', 1); gran.position.set(0.33, Y, -0.24); gran.scale.setScalar(0.88);  dad.scale.setScalar(0.95); kid.scale.setScalar(0.62); kid.position.set(0.6, Y, 0.3); kid.rotation.y = -1.5; kid.position.y = Y
      // What he has in his hand is a peel: for the fire, and for the bread.
      kit.rod(poke, '#9a744c', [0.02, -0.08, 0], [0.02, -0.34, 0], 0.012); kit.box(poke, '#9a744c', 0.1, 0.11, 0.012, 0.02, -0.43, 0); const haze = kit.glass('#b9b5b1', 0.8); haze.roughness = 1
      const smoke = Array.from({ length: 26 }, (_, i) => { const q = kit.live(site); kit.ball(q, haze, i < 16 ? 0.17 : 0.13, 0, 0, 0, i < 16 ? 0.095 : 0.1, i < 16 ? 0.16 : 0.13); return q }), loaf = (p: T.Object3D) => { const g = kit.live(p); kit.ball(g, '#8a5a32', 0.065, 0, 0, 0, 0.035); return g }, hot = loaf(poke), bread = loaf(site); hot.position.set(0.02, -0.375, 0.03); hot.rotation.x = Math.PI / 2; bread.position.set(0.25, Y + 0.29, 0.095)
      act('smokehouse', site, {
        seconds: 10,
        cues: [[0.4, () => sound.hiss({ from: 500, to: 1600, dur: 0.8, vol: 0.14 })], [1.4, () => sound.tune('57:1 60:.5 62:.5 64:1 62:.5 60:.5 57:1.5', { bpm: 150, voice: 'wood', vol: 0.12 })], [3.3, () => { for (const d of [0, 0.28, 0.5]) sound.hiss({ from: 700, to: 400, dur: 0.12, vol: 0.18, delay: d }) }], [4.4, () => sound.note(50, { voice: 'wood', dur: 0.2, vol: 0.25 })], [4.6, () => sound.hiss({ from: 900, to: 300, dur: 2.6, vol: 0.12 })], [7.6, () => sound.tune('64:.5 67:.5 72:1', { bpm: 210, voice: 'glass', vol: 0.12 })]],
        play(t) {
          // The fire is lit, the smoke comes down to nose height, somebody stands up too early. Then the hatch.
          const burn = t > 0 ? 0.7 + 0.8 * hold(t, 0.3, 1, 7.5, 9.4) : 0.7; fire.scale.set(burn, burn * (1 + 0.15 * Math.sin(t * 23)), burn); const turn = hold(t, 6.7, 7.5, 8.2, 9.2), stir = hold(t, 0.2, 0.4, 1.6, 2); poke.rotation.x = -1.1 - 0.35 * turn - 0.12 * hold(t, 6.7, 7.1, 7.6, 7.9) + 0.1 * Math.sin(t * 9) * stir; dad.rotation.y = -2.3 + 4 * turn; dad.position.set(-0.13 + 0.04 * turn, Y, 0.24)
          const open = hold(t, 4.3, 4.6, 9.2, 9.8); hatch.rotation.x = -1.1 * open
          smoke.forEach((q, i) => {
            if (i > 15) { const k = (t * 0.42 + i / 10) % 1; show(q, t > 4.6 && t < 9 ? Math.sin(k * Math.PI) * hold(t, 4.6, 5.2, 8, 9) : 0, 0.8 + k); q.position.set(0.2 + k * 0.45, 1.25 + k * 1.1, -0.05); return }
            // From the oven to the ceiling, lower and lower, and in the end up through the hatch.
            const low = i > 7, come = ramp(t, 0.8 + i * 0.13, 1.9 + i * 0.13), away = ramp(t, 4.7 + (i % 8) * 0.2 + (low ? 0.4 : 0), 5.6 + (i % 8) * 0.2 + (low ? 0.4 : 0)), x = -0.6 + 0.171 * (i % 8) + 0.02 * Math.sin(t + i), y = (low ? 0.66 : 0.84) + 0.015 * Math.sin(t * 2 + i), z = ((i * 3) % 8 < 4 ? -0.3 : -0.02) + (low ? 0.06 : 0)
            show(q, (0.3 + 0.7 * come) * (come > 0 ? 1 : 0) * (1 - 0.6 * away) * (away < 1 ? 1 : 0)); q.position.set(lerp(lerp(-0.42, x, come), 0.2, away), lerp(lerp(0.5, y, ramp(come, 0, 0.6)), 1.12, away), lerp(z, -0.05, away))
          })
          gran.position.y = Y + 0.13 * hold(t, 2.9, 3.2, 3.9, 4.3); gran.rotation.z = 0.1 * Math.sin(t * 30) * hold(t, 3.3, 3.4, 3.9, 4); kid.position.y = Y + 0.07 * Math.abs(Math.sin(t * 9)) * hold(t, 7.4, 7.6, 8.8, 9); show(hot, t > 6.4 && t < 7.9 ? 1 : 0); show(bread, t < 7.9 ? 0 : 1 - ramp(t, 9.2, 9.6))
        },
        focus: 0.15, look: [0, 0.9, 0.05], walk: [[0, -6, 22]], photo: 4,
      })
    }

    // ---------- 10 April 1940 ----------
    {
      const site = kit.live(root, -2.3, 0, -5.5), door = school(kit, site); kit.area(site, '#b9b09a', [[-1.3, 0.3], [0.9, 0.3], [1.1, 1.25], [-1.1, 1.3]], { y: 0, h: 0.045 }); const flag = kit.live(site, 0.75, 0, 0.75), cloth = kit.live(flag); kit.rod(flag, '#f2efe8', [0, 0, 0], [0, 1.45, 0], 0.017); const f = kit.group(cloth); f.scale.setScalar(1.05); kit.box(f, '#ba1f33', 0.44, 0.32, 0.012, 0.235, 0, 0); kit.box(f, '#ffffff', 0.44, 0.086, 0.017, 0.235, 0.117, 0); kit.box(f, '#ffffff', 0.08, 0.32, 0.017, 0.16, 0, 0); kit.box(f, '#1d3a72', 0.44, 0.042, 0.022, 0.235, 0.139, 0); kit.box(f, '#1d3a72', 0.04, 0.32, 0.022, 0.16, 0, 0)
      const cast = kit.live(site), king = doll(kit, cast, '#33405a', { hat: '#33405a', trousers: '#33405a' }), envoy = doll(kit, cast, '#4a4a4c', { hat: '#3a3a3c', tall: true, trousers: '#3a3a3c' }), sheet = kit.live(envoy, 0.1, 0.27, 0.12), ministers = ['#5a5048', '#4a5a5a', '#5a4a5a', '#4f5648'].map((c, i) => doll(kit, cast, c, { hat: i % 2 ? '#3a3638' : undefined, trousers: '#3f3a40', hair: '#8a8078' })), car = kit.live(cast), glow = kit.live(site, 1.0, 0.45, 0.35); kit.halo(glow, '#ffc766', 2, 0, 0, 0, { always: true, strength: 0.5 })
      king.scale.setScalar(1.1); ministers.forEach((d) => d.scale.setScalar(0.95)); const drive = new T.CatmullRomCurve3([V(0.05, 0, 4.4), V(-0.2, 0, 3.1), V(0.1, 0, 1.75), V(0.28, 0, 1.22), V(0.68, 0, 1.03)]); kit.box(sheet, '#ffffff', 0.1, 0.13, 0.01); kit.box(king, '#5a4a3a', 0.055, 0.016, 0.02, 0, 0.4, 0.082); kit.car(car, '#26262c'); car.scale.setScalar(1.35)
      act('kingsno', site, {
        solo: true, seconds: 14,
        cues: [[0.2, () => sound.glide(80, 60, { dur: 1.6, type: 'sawtooth', vol: 0.03 })], [2, () => sound.note(43, { voice: 'organ', dur: 3, vol: 0.09 })], [5, () => sound.note(41, { voice: 'organ', dur: 2, vol: 0.09 })], [7, () => { for (const n of [43, 55, 58, 62]) sound.note(n, { voice: 'organ', dur: 2, vol: 0.06 }) }], [9.4, () => sound.tune('62:1 67:1.5 69:.5 71:2.5', { bpm: 110, voice: 'brass', vol: 0.08 })]],
        play(t, dt) {
          // Nothing much to see. A man asks, another man thinks, and shakes his head. Then he is no longer alone.
          cast.visible = t > 0; show(glow, hold(t, 0.2, 1, 12.8, 13.8)); door.rotation.y = -1.75 * hold(t, 0.7, 1.1, 13.55, 13.95); if (dt) { if (t > 0) past.add('kingsno'); else past.delete('kingsno') }
          // The car comes up the road, and backs out the same way.
          const at = hold(t, 0.1, 2, 9.9, 11.7), p = drive.getPointAt(at), d = drive.getTangentAt(at); show(car, hold(t, 0.1, 0.35, 11.4, 11.7), 1.35); car.position.set(p.x, 0.045, p.z); car.rotation.y = Math.atan2(-d.z, d.x)
          const near = ramp(t, 2.3, 3.2) - ramp(t, 8.6, 9.5), out = hold(t, 2, 2.3, 9.5, 9.8), step = near > 0 && near < 1 ? 1 : 0; show(envoy, out > 0 ? 0.55 + 0.45 * out : 0); envoy.position.set(lerp(lerp(0.62, 0.45, out), 0.02, near), 0.045 + 0.015 * Math.abs(Math.sin(t * 10)) * step, lerp(lerp(0.98, 0.74, out), 0.95, near)); face(envoy, t < 8.5 ? -1 : 1, t < 8.5 ? -0.25 : -0.4); sheet.visible = t > 3.2 && t < 8.6
          // Everybody comes out of the door, and goes back in through it.
          const walk = (o: T.Object3D, k: number, x: number, z: number, turn: number, back: boolean) => {
            const a = Math.min(1, k * 2), b = Math.max(0, k * 2 - 1), side = Math.atan2(x + 0.35, z - 0.62), half = side > 0 ? -Math.PI : Math.PI, leg = ramp(k, 0.4, 0.6); o.visible = k > 0; o.position.set(lerp(-0.35, x, b), 0.05 + 0.015 * Math.abs(Math.sin(k * 14)), lerp(lerp(0.04, 0.62, a), z, b))
            o.rotation.y = back ? lerp(half, lerp(side + half, turn, ramp(k, 0.88, 1)), leg) : lerp(side * leg, turn, ramp(k, 0.85, 1))
          }
          walk(king, ramp(t, 1, 2.3) * (1 - ramp(t, 11, 12.1)), -0.48, 0.86, 1.3 + 0.42 * Math.sin((t - 6.2) * 5.2) * hold(t, 6.2, 6.5, 7.6, 7.9) - 1.15 * ramp(t, 10, 10.6), t > 11); king.rotation.x = 0.1 * hold(t, 4, 4.6, 5.6, 6.1)
          ministers.forEach((d, i) => { const w = i * 0.4, v = (3 - i) * 0.35; walk(d, ramp(t, 7.5 + w, 8.5 + w) * (1 - ramp(t, 11.5 + v, 12.5 + v)), [-1.18, 0.2, -0.86, -0.1][i], [0.72, 0.6, 0.6, 0.52][i], 0.1, t > 11) })
          cloth.position.y = lerp(1.08, 0.55, hold(t, 0.3, 1.4, 9.4, 11)); cloth.rotation.y = 0.12 * Math.sin(t * 2)
        },
        idle() { past.delete('kingsno') },
        focus: 0.125, look: [-0.1, 0.5, 0.6], walk: [[0, -10, 32]], photo: 7.2,
      })
    }

    // ---------- the hunt ----------
    {
      const site = kit.live(root, 0.5, 0, 5.4), rest = V(1.6, 0, -0.85), toward = Math.PI + 0.44; pine(kit, site, -0.8, -0.72, 1.35); kit.spruce(site, 1.5, -0.2, 1.1); kit.spruce(site, -1.35, -0.3, 0.9); kit.tree(site, -1.35, 0.6, 0.6, 0, '#8fbf5a'); for (const [x, z] of [[0.75, 0.45], [-1.0, 0.25], [1.0, 0.3]]) kit.ball(site, '#6b9a4c', 0.13, x, 0.02, z, 0.09)
      const man = kit.live(site, -0.1, 0, 0.42), him = kit.live(man), hat = kit.live(man, 0, 0.5, 0); for (const s of [-1, 1]) { kit.rod(him, '#4a5236', [s * 0.05, 0.18, 0], [s * 0.055, 0.18, 0.15], 0.042); kit.rod(him, '#4a5236', [s * 0.055, 0.18, 0.15], [s * 0.055, 0.02, 0.17], 0.036) } kit.lathe(him, '#5f6b40', [[0, 0], [0.1, 0], [0.1, 0.1], [0.075, 0.2], [0, 0.23]], 0, 0.15, 0, 10); kit.ball(him, '#f0c09a', 0.09, 0, 0.44, 0); kit.ball(him, '#6d4630', 0.092, 0, 0.45, -0.02, 0.08); for (const s of [-1, 1]) kit.ball(him, '#241d2b', 0.012, s * 0.034, 0.445, 0.084)
      kit.disk(hat, '#ff7a2a', 0.095, 0.07, 0, -0.01, 0, 0.08); kit.disk(hat, '#ff7a2a', 0.13, 0.015, 0, -0.02, 0.01); kit.rod(him, '#6a4630', [-0.2, 0.22, 0.14], [0.05, 0.24, 0.12], 0.018); kit.rod(him, '#3a3d46', [0.02, 0.245, 0.12], [0.34, 0.27, 0.1], 0.011); for (const x of [-0.08, 0.08]) kit.rod(man, '#7a5a3c', [x, 0, -0.06], [-x, 0.16, 0.06], 0.012); kit.box(man, '#4a6a5a', 0.2, 0.02, 0.18, 0, 0.15, 0)
      const cup = limb(kit, man, '#5f6b40', -1), beast = elk(kit, site, { size: 0.92 }), lunch = kit.live(site, -0.6, 0.27, -0.04), rest_ = limb(kit, man, '#5f6b40', 1, 0.13); rest_.rotation.set(-0.75, 0, -0.35); kit.disk(site, '#7a5a42', 0.14, 0.26, -0.6, 0, -0.04, 0.125, 10); kit.disk(site, '#e0bd88', 0.115, 0.012, -0.6, 0.26, -0.04, 0.115, 10); kit.disk(cup, '#d8d3c6', 0.026, 0.05, -0.02, -0.21, 0.02); kit.box(lunch, '#8a6a48', 0.16, 0.1, 0.12); kit.box(lunch, '#e9c98a', 0.12, 0.03, 0.08, 0, 0.1, 0); kit.disk(site, '#4a6a8a', 0.035, 0.16, -0.4, 0, 0.6); const steps = [0.4, 0.75, 1.1, 1.45, 1.8, 2.15]
      secret('hunt', site, {
        seconds: 11,
        cues: [...steps.map((q): Cue => [q, () => sound.note(38, { voice: 'wood', dur: 0.08, vol: 0.12 })]), [2.7, () => sound.tune('60:.5 r:.5 59:.5 r:.5 58:1', { bpm: 150, voice: 'wood', vol: 0.12 })], [4.4, () => { for (const d of [0, 0.22, 0.44, 0.66]) sound.hiss({ from: 2200, to: 900, dur: 0.1, vol: 0.13, delay: d }) }], [6.2, () => sound.note(43, { voice: 'brass', dur: 0.35, vol: 0.1 })], [7.6, () => sound.glide(300, 420, { dur: 0.3, vol: 0.08 })], [9, () => sound.tune('55:.5 54:.5 53:1', { bpm: 170, voice: 'wood', vol: 0.12 })]],
        play(t) {
          // It comes out from behind the spruce, looks over his shoulder, has his lunch, and is behind the spruce again when he turns.
          const k = ramp(t, 0.3, 2.4) * (1 - ramp(t, 5.4, 7.3)), round = ramp(t, 5.3, 6.5), again = ramp(t, 9.7, 10.7), step = 0.45 * Math.max(Math.sqrt(Math.max(0, Math.sin(k * Math.PI))), 0.6 * Math.sin(again * Math.PI)); beast.g.position.set(lerp(rest.x, -0.1, k), 0.02 * Math.abs(Math.sin(t * 9)) * step, lerp(rest.z, -0.05, k)); beast.g.rotation.y = lerp(toward, Math.PI, ramp(k, 0.75, 1)); if (t > 5.3) beast.g.rotation.y = lerp(lerp(Math.PI, 0.44, round), toward, again); beast.walk(t * 9, step)
          beast.head.rotation.z = 0.12 - 0.3 * hold(t, 2.5, 2.9, 3.6, 4) - 1.2 * hold(t, 3.8, 4.3, 5, 5.3) + 0.05 * Math.sin(t * 26) * hold(t, 4.3, 4.4, 5, 5.2)
          show(lunch, t < 4.5 ? 1 - 0.6 * part(t, 4.3, 4.5) : ramp(t, 10, 10.5)); cup.rotation.x = -1 - 1.25 * hold(t, 1, 1.4, 1.9, 2.3) - 1.0 * hold(t, 6.4, 6.8, 7.1, 7.4); man.rotation.y = -0.1 + 2.2 * hold(t, 7.4, 7.8, 8.6, 9) ; hat.position.y = 0.5 + 0.07 * hop(t, 6.15, 6.6); hat.rotation.z = 0.25 * hold(t, 3, 3.2, 5.2, 5.6) * Math.sin(t * 11)
        },
        idle(t) { beast.g.position.copy(rest); beast.g.rotation.y = toward; beast.head.rotation.z = Math.sin(t * 0.5) > 0 ? -0.8 * ramp(Math.sin(t * 0.5), 0, 0.4) : 0.1; cup.rotation.x = -1 - 1.2 * ramp(Math.sin(t * 0.7), 0.7, 0.95) },
        focus: 0.13, look: [0.3, 0.5, 0], walk: [[0, -4, 22]], photo: 4.6,
      })
    }

    // ---------- ten grains ----------
    {
      const site = kit.live(root, 2.7, 0, -3.3); kit.area(site, '#4a4340', [[-0.95, -0.6], [0.1, -0.75], [0.95, -0.5], [0.9, 0.55], [0, 0.72], [-0.9, 0.6]], { y: 0, h: 0.04 }); for (let i = 0; i < 9; i++) { const a = i * 2.3, x = 0.98 * Math.cos(a), z = 0.75 * Math.sin(a); kit.disk(site, '#2f2a2a', 0.05, 0.1 + 0.14 * dice(i), x, 0, z, 0.042, 7) } kit.rod(site, '#2f2a2a', [-0.6, 0.07, -0.42], [0.3, 0.07, -0.55], 0.04); cabin(kit, site, -0.15, -1.0, { w: 0.6, d: 0.42, h: 0.35, dark: true, roof: '#7f7768' })
      const man = doll(kit, site, '#8a5a3a', { hair: '#9a9088', trousers: '#4a5a6a' }), shins = kit.live(man), other = limb(kit, man, '#8a5a3a', -1), arm = limb(kit, man, '#8a5a3a', 1), lens = kit.live(arm, 0.02, -0.19, 0); kit.ring(lens, '#d9a83e', 0.045, 0.008, 0, -0.04, 0); man.rotation.order = 'YXZ'; for (const s of [-1, 1]) { kit.box(shins, '#4a5a6a', 0.06, 0.055, 0.17, s * 0.045, 0.09, -0.09); kit.box(shins, '#3a2f2a', 0.06, 0.075, 0.035, s * 0.045, 0.085, -0.185) }
      const spots = Array.from({ length: 10 }, (_, i): P2 => [i < 5 ? -0.5 + i * 0.27 : 0.58 - (i - 5) * 0.27, i < 5 ? -0.04 : 0.32]), lazy = [2, 5, 9], grains = spots.map(([x, z]) => { const g = kit.live(site, x, 0.05, z); kit.ball(g, kit.lit('#ffd76a'), 0.035, 0, 0.02, 0, 0.02, 0.02); return g }), stalks = spots.map(([x, z], i) => { const g = kit.live(site, x, 0.03, z); for (let k = 0; k < 6; k++) { const a = (k * TAU) / 6 + i, r = 0.075, h = 0.62 + 0.12 * dice(i, k); kit.rod(g, '#c2b04e', [Math.cos(a) * 0.02, 0, Math.sin(a) * 0.02], [Math.cos(a) * r, h, Math.sin(a) * r], 0.008); kit.ball(g, '#e8c25a', 0.022, Math.cos(a) * r * 1.1, h + 0.05, Math.sin(a) * r * 1.1, 0.075) } return g })
      secret('rye', site, {
        seconds: 10,
        cues: [...spots.map((_, i): Cue => [0.6 + i * 0.2, () => sound.note(64 + [0, 2, 4, 5, 7, 9, 11, 12, 14, 16][i], { voice: 'wood', dur: 0.1, vol: 0.13 })]), [3.2, () => sound.hiss({ from: 2400, to: 1400, dur: 1, vol: 0.1 })], ...[0, 1, 3, 4, 6, 7, 8].map((_, n): Cue => [4.4 + n * 0.3, () => sound.note(60 + [0, 4, 7, 12, 16, 19, 24][n], { voice: 'glass', dur: 0.4, vol: 0.12 })]), [7.2, () => sound.tune('72:.5 76:.5 79:.5 84:1.5', { bpm: 230, voice: 'brass', vol: 0.08 })]],
        play(t) {
          let n = 0; const out = 1 - ramp(t, 9, 9.8); grains.forEach((g, i) => show(g, pop(part(t, 0.55 + i * 0.2, 0.8 + i * 0.2)) * (1 - ramp(t, 3, 3.6) * (lazy.includes(i) ? 0 : 1)) * out, 1.35))
          stalks.forEach((g, i) => { if (lazy.includes(i)) return void show(g, 0); const at = 4.4 + n++ * 0.3, k = pop(part(t, at, at + 1)) * out; g.visible = k > 0.01; g.scale.set(Math.max(0.01, Math.min(1, k * 1.6)), Math.max(0.01, k), Math.max(0.01, Math.min(1, k * 1.6))); g.rotation.z = 0.06 * Math.sin(t * 2 + i) })
          // On his knees, out along one row and back along the other. On his feet when there is something to cheer.
          const up = hold(t, 6.4, 6.8, 8.5, 8.9), away = part(t, 0.55, 1.45), home = part(t, 1.75, 2.65), crawl = (away > 0 && away < 1) || (home > 0 && home < 1) ? 1 : 0, cheer = hold(t, 6.7, 7, 8.4, 8.7); shins.visible = up < 0.5
          man.position.set(lerp(-0.76, 0.32, away - home), 0.03 - 0.09 * (1 - up) + 0.12 * Math.abs(Math.sin(t * 7)) * cheer, 0.14); man.rotation.y = 1.4 - 2.8 * hold(t, 1.45, 1.75, 2.65, 2.95); man.rotation.x = 0.3 * (1 - up)
          arm.rotation.x = -1.2 + 0.25 * Math.sin(t * 15.7) * crawl - 1.6 * cheer; other.rotation.x = -0.5 - 0.3 * Math.sin(t * 15.7) * crawl - 2.2 * cheer
        },
        focus: 0.12, look: [0, 0.4, 0], photo: 7.4,
      })
    }

    // ---------- the republic ----------
    {
      const site = kit.live(root, 5.4, height(5.4, -2.4), -2.4), Y = 0.2; kit.box(site, '#9a744c', 1.5, Y, 0.72, 0, 0, -0.35); for (let i = 0; i < 6; i++) kit.box(site, '#86623f', 1.5, 0.01, 0.015, 0, Y, -0.66 + i * 0.12); for (const s of [-1, 1]) kit.rod(site, '#7a5a3c', [s * 0.8, 0, -0.55], [s * 0.8, 1.35, -0.55], 0.03); cabin(kit, site, -1.1, 0.35, { w: 0.5, d: 0.36, h: 0.27, turn: 0.4 })
      const board = kit.live(site, 0, 1.12, -0.55), a = kit.live(board), b = kit.live(board); for (const g of [a, b]) kit.box(g, '#6b4a35', 1.62, 0.3, 0.03, 0, -0.15, 0.03); kit.sign(a, 'NORGE', 0.24, 0, 0, 0.05, { bg: '#fff6df' }); kit.sign(b, 'FINNSKOGEN', 0.23, 0, 0, 0.05, { bg: '#2f6b4a', ink: '#fff6df' })
      const pennants: T.Object3D[] = [], strings: [number, number, number][][] = [[[-0.8, 1.35, -0.55], [-0.95, 1.0, 0.3], [-1.05, 0.95, 0.75]], [[0.8, 1.35, -0.55], [0.95, 1.0, 0.3], [1.05, 0.95, 0.75]]]; for (const s of strings) { kit.tube(site, '#efe9da', s, 0.008); const c = new T.CatmullRomCurve3(s.map((p) => V(...p))); for (let i = 1; i < 9; i++) { const p = c.getPointAt(i / 9); const g = kit.live(site, p.x, p.y, p.z); g.rotation.order = 'YXZ'; g.rotation.y = Math.PI / 2.1; kit.cut(g, ['#e2453a', '#f0b429', '#3f8fc0', '#3fae6a'][i % 4], [[-0.06, 0], [0.06, 0], [0, -0.13]], 0.01); pennants.push(g) } kit.rod(site, '#7a5a3c', [s[2][0], 0, s[2][2]], s[2], 0.02) }
      const boss = doll(kit, site, '#6a3f6a', { skirt: '#6a3f6a', hair: '#c9c4bc' }), say = limb(kit, boss, '#6a3f6a', 1), box = doll(kit, site, '#3f6a4a', { hat: '#4a3a30' }), bellows = kit.live(box, 0, 0.25, 0.13), hands = [-1, 1].map((s) => limb(kit, box, '#3f6a4a', s, 0.12)), crowd = Array.from({ length: 9 }, (_, i) => { const d = doll(kit, site, ['#e2453a', '#3f8fc0', '#f0b429', '#7a4ab8', '#3fae6a', '#d8d3c6'][i % 6], { hair: ['#d9b05a', '#6d4630', '#3a2f2a'][i % 3], skirt: i % 3 === 1 ? '#3f5a7a' : undefined }); d.scale.setScalar(i % 4 === 3 ? 0.65 : 0.85); d.position.set(-0.62 + (i % 5) * 0.31 + (i > 4 ? 0.15 : 0), 0, 0.42 + (i > 4 ? 0.32 : 0)); return d })
      boss.position.set(0.12, Y, -0.22); box.position.set(-0.45, Y, -0.28); box.rotation.y = 0.3; const left = kit.live(bellows, -0.07), right = kit.live(bellows, 0.07), folds = kit.live(bellows); for (const g of [left, right]) kit.box(g, '#a8202f', 0.05, 0.16, 0.09, 0, -0.08, 0); kit.box(folds, '#22202a', 0.14, 0.13, 0.07, 0, -0.065, 0)
      secret('republic', site, {
        seconds: 10,
        cues: [[0.3, () => sound.tune('67 67:.5 67:.5 72:2', { bpm: 230, voice: 'brass', vol: 0.09 })], [2, () => { sound.note(48, { voice: 'wood', dur: 0.2, vol: 0.25 }); sound.tune('60 64 67 72', { bpm: 420, voice: 'glass', vol: 0.12 }); sparks.burst(V(5.4, 1.6, -2.7), { n: 50, colors: ['#e2453a', '#f0b429', '#3f8fc0', '#3fae6a'], up: 1.6, speed: 1.3 }) }], [2.6, () => sound.tune('67:.5 72:.5 76:.5 72:.5 74:.5 71:.5 67:1 65:.5 69:.5 74:.5 69:.5 71:.5 74:.5 72:1', { bpm: 170, voice: 'organ', vol: 0.07 })], ...Array.from({ length: 10 }, (_, i): Cue => [2.6 + i * 0.353, () => sound.note(i % 2 ? 60 : 48, { voice: 'wood', dur: 0.1, vol: 0.13 })]), [8.4, () => sound.tune('67:.5 64:.5 60:1', { bpm: 200, voice: 'wood', vol: 0.12 })]],
        play(t) {
          const on = hold(t, 1.8, 2.3, 8.3, 8.9), party = hold(t, 2.2, 2.6, 7.6, 8.2); a.visible = on < 0.5; b.visible = !a.visible; board.scale.y = Math.max(0.05, Math.abs(1 - 2 * on)); pennants.forEach((g, i) => (g.rotation.x = 0.5 * Math.sin(t * 6 + i) * party))
          say.rotation.x = -0.3 - 2.3 * hold(t, 1.3, 1.7, 2.6, 3) - 0.8 * hold(t, 0.3, 0.6, 1.2, 1.4) - 2.2 * hold(t, 8, 8.2, 8.8, 9.2); boss.position.y = Y + 0.05 * Math.abs(Math.sin(t * 8.9)) * party
          const s = 0.05 * Math.sin(t * 8.9) * party; left.position.x = -0.085 - s; right.position.x = 0.085 + s; folds.scale.x = 1 + s * 12; hands.forEach((h, i) => { h.rotation.x = -1.1; h.rotation.z = (i ? 1 : -1) * s * 5 })
          crowd.forEach((d, i) => { const x = -0.62 + (i % 5) * 0.31 + (i > 4 ? 0.15 : 0); d.position.y = 0.13 * Math.abs(Math.sin(t * 8.9 + (i % 2) * 1.57)) * party; d.position.x = x + 0.05 * Math.sin(t * 4.45) * party; d.rotation.y = Math.PI + 0.7 * Math.sin(t * 4.45 + i * 2) * party })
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
      kit.area(snow, '#f7fbfd', [[-1.1, -0.75], [0, -0.95], [1.1, -0.75], [1.45, 0.3], [1.15, 1.2], [0, 1.36], [-1.1, 1.25], [-1.4, 0.3]], { y: 0, h: 0.05 }); for (const [x, z, r] of [[-1, -0.5, 0.2], [1.02, -0.3, 0.17], [-0.95, 0.72, 0.13]]) kit.ball(snow, '#ffffff', r, x, 0.02, z, r * 0.5)
      const pair = [doll(kit, site, '#ba1f33', { hat: '#4a3a30', trousers: '#3a3f4a' }), doll(kit, site, '#1f66a8', { hat: '#d9b05a', trousers: '#4a4238', hair: '#d9b05a' })], hands = pair.map((p, i) => limb(kit, p, ['#ba1f33', '#1f66a8'][i], i ? -1 : 1, 0.16)), pelt = fox(pair[0]); pelt.position.set(-0.13, 0.3, 0.05)
      const team = kit.live(cast), nag = horse(kit, team), sledge = kit.live(team), rider = doll(kit, sledge, '#7a5a3a', { hat: '#5a4030' }), flakes = Array.from({ length: 26 }, () => { const q = kit.live(cast); kit.ball(q, '#ffffff', 0.022); return q }), folk = ['#6a3f4f', '#4f6a5a', '#8a6a3a'].map((c, i) => doll(kit, cast, c, { scarf: i % 2 ? undefined : '#e9dcc0', hat: i % 2 ? '#3a3638' : undefined, skirt: i % 2 ? undefined : c }))
      for (const s of [-1, 1]) { kit.tube(sledge, '#8a5a3a', [[-0.28, 0.02, s * 0.12], [0.18, 0.02, s * 0.12], [0.3, 0.12, s * 0.12]], 0.015); kit.rod(sledge, '#8a5a3a', [0.26, 0.12, s * 0.12], [0.84, 0.36, s * 0.13], 0.012) } kit.box(sledge, '#a8402f', 0.5, 0.06, 0.28, -0.03, 0.08, 0); kit.box(sledge, '#a8402f', 0.05, 0.22, 0.28, -0.26, 0.1, 0); rider.position.set(-0.02, 0.06, 0); rider.rotation.y = Math.PI / 2; rider.scale.setScalar(0.9)
      // From the road, round the two of them, and back to the road.
      const lane = new T.CatmullRomCurve3(([[-2.15, 0.35], [-1.2, 0.15], [0, 0.1], [0.7, 0.1], [1.16, 0.5], [0.8, 1.0], [-0.2, 1.06], [-1.3, 1.02], [-2.05, 0.95]] as P2[]).map(([x, z]) => V(x, 0.05, z))), way = lane.getLength(), first = 0.73 / way, halt = Array.from({ length: 100 }, (_, i) => i / 100).find((u) => lane.getPointAt(u).x > 0.62)!
      const deal = (t: number, hard: number) => pair.forEach((p, i) => { const g = i ? 1 : -1; p.position.set(g * 0.17, 0.03, 0.58); p.rotation.y = -(g * Math.PI) / 2; hands[i].rotation.x = -1.35 + 0.35 * Math.sin(t * 15) * hard })
      secret('market', site, {
        seconds: 11,
        cues: [[0.2, () => sound.hiss({ from: 1800, to: 700, dur: 1.4, vol: 0.12 })], ...Array.from({ length: 12 }, (_, i): Cue => [1 + i * 0.2, () => sound.note(88 + (i % 2) * 3, { voice: 'glass', dur: 0.15, vol: 0.06 })]), [3.7, () => sound.glide(900, 420, { dur: 0.6, type: 'sawtooth', vol: 0.03 })], [4.4, () => sound.tune('60:.5 64:.5 67:.5 64:.5 62:.5 65:.5 69:1 67:.5 65:.5 64:.5 62:.5 60:1', { bpm: 190, voice: 'wood', vol: 0.13 })], [7.2, () => sound.tune('72:.5 79:1', { bpm: 220, voice: 'brass', vol: 0.08 })]],
        play(t, dt) {
          cast.visible = t > 0; if (dt) { if (t > 0) past.add('market'); else past.delete('market') } const w = hold(t, 0.1, 1, 10, 10.9); snow.visible = w > 0.01; snow.scale.set(Math.max(0.01, w), Math.max(0.01, w), Math.max(0.01, w)); const u = first + (halt - first) * (1 - (1 - part(t, 0.8, 3.6)) ** 2) + (1 - halt) * ramp(t, 7.5, 9.9), p = lane.getPointAt(u), d = lane.getTangentAt(u), q = lane.getPointAt(Math.max(0, u - first)), here = hold(t, 0.75, 0.9, 9.75, 9.9)
          show(nag.g, here); show(sledge, here); nag.g.position.copy(p); nag.g.rotation.y = Math.atan2(-d.z, d.x); sledge.position.copy(q); sledge.rotation.y = Math.atan2(q.z - p.z, p.x - q.x); nag.walk(t * 13, 0.6 * (1 - hold(t, 3, 3.6, 7.5, 7.8))); nag.body.position.y = 0.03 * Math.abs(Math.sin(t * 13)) * (1 - hold(t, 3, 3.6, 7.5, 7.8)); nag.head.rotation.z = 0.4 * hold(t, 3.6, 3.8, 4.2, 4.4) - 0.3 * hold(t, 5.2, 5.6, 6.6, 7)
          flakes.forEach((q, i) => { const k = (t * 0.35 + dice(i, 1)) % 1; q.visible = t > 0.2 && t < 10; q.position.set((dice(i, 2) - 0.5) * 2.2 + 0.06 * Math.sin(t * 2 + i), lerp(1.7, 0.05, k), (dice(i, 3) - 0.5) * 1.7) })
          deal(t, hold(t, 3.9, 4.2, 7, 7.4)); const swap = ramp(t, 7, 7.4) * (1 - ramp(t, 10.3, 10.8)); pelt.position.y = 0.3 + 0.25 * hop(swap, 0, 1); pelt.position.z = lerp(0.05, 0.3, swap); pelt.position.x = -0.13; folk.forEach((d, i) => { show(d, hold(t, 1.4 + i * 0.3, 1.8 + i * 0.3, 9.8, 10.3), 0.85); d.position.set([-1.08, 1.1, 0.02][i], 0.05 + 0.06 * Math.abs(Math.sin(t * 7 + i * 2)) * hold(t, 4.2, 4.5, 7.2, 7.6), [-0.33, -0.33, -0.45][i]); d.rotation.y = [0.6, -0.6, 0][i] })
        },
        idle(t) { deal(t, 0.12); past.delete('market') },
        focus: 0.13, look: [0, 0.45, 0.35], walk: [[0, 4, 54]], photo: 5.4,
      })
    }

    // ---------- the lake and the sauna ----------
    {
      const site = kit.live(root, 3.3, 0, 6.3), lake = kit.water('#2b6f8f', '#7fc0cc'); kit.area(site, '#a9b27a', [[-1.35, 0.05], [-0.5, -0.32], [0.6, -0.25], [1.2, 0.3], [0.7, 1.05], [-0.6, 1.1]], { y: -0.01, h: 0.03, rim: Infinity }); kit.area(site, lake, [[-1.2, 0.1], [-0.45, -0.2], [0.55, -0.14], [1.05, 0.32], [0.6, 0.92], [-0.55, 0.98]], { y: 0, h: 0.035 })
      cabin(kit, site, 0.15, -0.82, { w: 0.78, d: 0.56, h: 0.42, dark: true, roof: '#6f8a4a' }); kit.box(site, '#9a744c', 0.24, 0.05, 0.75, 0, 0.05, -0.05); for (const z of [0.1, 0.28]) for (const s of [-0.09, 0.09]) kit.rod(site, '#7a5a3c', [s, -0.02, z], [s, 0.08, z], 0.016); for (const [x, z] of [[-0.8, 0.3], [-0.62, 0.62], [0.62, 0.5]]) { kit.disk(site, '#5fa05a', 0.09, 0.008, x, 0.036, z, 0.09, 10); kit.ball(site, '#fbf6f2', 0.03, x + 0.03, 0.06, z, 0.025) }
      const door = kit.live(site, -0.06, 0, -0.5); kit.box(door, '#6b4a35', 0.17, 0.32, 0.03, 0.085, 0, 0); kit.box(site, kit.lit('#ff9a4a'), 0.15, 0.29, 0.01, 0.01, 0.01, -0.515); const steam = Array.from({ length: 14 }, () => { const q = kit.live(site); kit.ball(q, '#e9ecf0', 0.11); return q }), glow = kit.live(site, 0.02, 0.2, -0.35); kit.halo(glow, '#ff9a4a', 1.4, 0, 0, 0, { always: true, strength: 0.6 })
      const two = ['#e8a088', '#e8a088'].map((c, i) => { const d = doll(kit, site, c, { trousers: ['#3f6fa8', '#e8a088'][i], hair: ['#6d4630', '#d9b05a'][i], skin: '#e8a088', skirt: i ? '#c8372d' : undefined }); return d }), arms = two.flatMap((d) => [-1, 1].map((s) => limb(kit, d, '#e8a088', s, 0.17, '#e8a088'))), ripples = [0, 1].map(() => { const q = kit.live(site); kit.ring(q, '#cfeaf0', 0.2, 0.014).rotation.x = Math.PI / 2; return q }), jump = [2.5, 3.2], up = [5.9, 7]
      secret('sauna', site, {
        when: 'night', otherwise: 'Cold stones, a bucket and two towels. They light the fire when it gets dark.', seconds: 11,
        cues: [[0.3, () => sound.hiss({ from: 3200, to: 1200, dur: 1.4, vol: 0.2 })], [1.4, () => sound.note(48, { voice: 'wood', dur: 0.15, vol: 0.25 })], ...jump.flatMap((q, i): Cue[] => [[q, () => sound.glide(500 + i * 200, 900 + i * 300, { dur: 0.5, vol: 0.08 })], [q + 0.6, () => { sound.hiss({ from: 1600, to: 300, dur: 0.7, vol: 0.24 }); sparks.burst(V(3.3 + (i ? 0.25 : -0.25), 0.15, 6.85), { n: 34, colors: ['#ffffff', '#a9ddec'], up: 2, speed: 1, gravity: 5, life: 0.9, size: 0.035 }) }]]), [4.6, () => sound.tune('76:.3 79:.3 76:.3 79:.3 76:.3', { bpm: 260, voice: 'wood', vol: 0.1 })], [8.4, () => sound.note(43, { voice: 'wood', dur: 0.15, vol: 0.25 })], [8.7, () => sound.hiss({ from: 3200, to: 1200, dur: 1.6, vol: 0.16 })]],
        play(t) {
          // Very hot, very cold, and back again before anybody can think about it.
          const open = hold(t, 1.4, 1.7, 8.1, 8.5); door.rotation.y = 1.9 * open; show(glow, open)
          two.forEach((d, i) => {
            const s = i ? 1 : -1, j = part(t, jump[i], jump[i] + 0.6), run = ramp(t, 1.7 + i * 0.6, jump[i]), out = ramp(t, up[i] - 0.6, up[i]), home = ramp(t, up[i], up[i] + 1.1), wet = V(s * 0.27, -0.16, 0.55), deck = V(s * 0.05, 0.1, 0.24), in1 = V(0.02, 0.02, -0.62); d.visible = t > 1.65 + i * 0.6 && t < up[i] + 1.12
            if (t < jump[i]) d.position.lerpVectors(in1, deck, run); else if (t < up[i] - 0.6) { d.position.lerpVectors(deck, wet, j); d.position.y += 0.4 * hop(j, 0, 1) + 0.025 * Math.sin(t * 8 + i) * (j === 1 ? 1 : 0) } else if (t < up[i]) { d.position.lerpVectors(wet, deck, out); d.position.y = lerp(wet.y, deck.y, Math.min(1, out * 1.6)) + 0.06 * hop(out, 0, 1) } else d.position.lerpVectors(deck, in1, home)
            d.scale.setScalar(0.72); d.rotation.y = t > jump[i] + 0.8 && t < up[i] - 0.6 ? -s * 1.1 : t >= up[i] ? Math.PI : 0; d.rotation.x = 0
            for (const k of [0, 1]) { arms[i * 2 + k].rotation.z = (k ? 1 : -1) * (2.5 * hop(j, 0, 1) + 1.2 * hold(t, jump[i] + 0.6, jump[i] + 0.9, up[i] - 0.8, up[i] - 0.6)); arms[i * 2 + k].rotation.x = Math.sin(t * 24 + k * 3) * 0.5 * (t > jump[i] + 0.6 && t < up[i] - 0.6 ? 1 : 0) }
            const r = part(t, jump[i] + 0.6, jump[i] + 1.7); show(ripples[i], r > 0 && r < 1 ? 0.5 + 1.6 * r : 0); ripples[i].position.set(wet.x, 0.045, wet.z)
          })
          steam.forEach((q, i) => { const k = (t * 0.4 + i / 14) % 1, on = t > 0 ? hold(t, 0.2, 0.8, 9.6, 10.8) : 0; show(q, on * Math.sin(k * Math.PI), 0.7 + k); q.position.set(0.15 + 0.3 * (dice(i) - 0.5) + k * 0.3, 0.55 + k * 1.0, -0.8 + 0.25 * (dice(i, 2) - 0.5)) })
        },
        focus: 0.115, look: [0.02, 0.35, -0.1], walk: [[0, 10, 26]], photo: 3.1,
      })
    }

    // ---------- an ordinary day ----------
    const truck = kit.live(root), canoe = kit.live(root), paddle = kit.live(canoe, 0.05, 0.12, 0), birds = [0, 1, 2].map((i) => kit.gull(root, 0, 0, 0, 0.8, i ? '#3a3f4a' : '#5a5048')), clouds = [[-6, 4.6, -5.5, 0.9], [4.5, 5.2, -7, 1.1], [8, 4.2, 3.5, 0.7]].map(([x, y, z, s]) => ({ g: kit.cloud(root, x, y, z, s), x })), cars = Array.from({ length: 3 }, (_, i) => vehicles.railcar(kit, kit.live(root), 'roros', { len: 0.82, h: 0.27, w: 0.24, y: 0.07, nose: ([1, 0, -1] as const)[i] }))
    kit.box(truck, '#2f6f9f', 0.17, 0.2, 0.18, 0.32, 0.05, 0); kit.box(truck, '#22303f', 0.03, 0.08, 0.15, 0.4, 0.15, 0); kit.box(truck, '#3a3f4a', 0.62, 0.04, 0.16, -0.1, 0.06, 0); for (let i = 0; i < 5; i++) kit.rod(truck, i % 2 ? '#c08a56' : '#a06c41', [-0.42, 0.13 + (i > 2 ? 0.065 : 0), ((i % 3) - (i > 2 ? 0.5 : 1)) * 0.062], [0.2, 0.13 + (i > 2 ? 0.065 : 0), ((i % 3) - (i > 2 ? 0.5 : 1)) * 0.062], 0.034); for (const x of [-0.32, -0.16, 0.3]) for (const s of [-1, 1]) kit.disk(truck, '#22202b', 0.05, 0.03, x, 0.05, s * 0.09 - 0.015, 0.05, 10).rotation.x = Math.PI / 2
    kit.ball(canoe, '#c8553d', 0.36, 0, 0.03, 0, 0.055, 0.09); kit.ball(canoe, '#7d3426', 0.22, 0, 0.062, 0, 0.03, 0.06); const rower = doll(kit, canoe, '#f0b429', { hair: '#6d4630' }); rower.scale.setScalar(0.5); rower.position.set(-0.06, -0.05, 0); rower.rotation.y = Math.PI / 2; kit.rod(paddle, '#8a6040', [0, 0.06, -0.16], [0, -0.06, 0.18], 0.01)
    const railway = line.getLength(), ground = (x: number, z: number) => Math.max(0.05 + rise(x), height(x, z) + 0.05), stream = (z: number) => mid(z) - 0.95 * Math.exp(-(((z - 3.65) / 2) ** 2)); truck.rotation.order = 'YZX'; let old = 0 // past the island on its western side
    every((t, dt) => {
      old += ((past.size ? 1 : 0) - old) * Math.min(1, dt * 6); const now = old > 0.97 ? 0 : 1 - old
      const k = ((t * 0.55) % (long + 5)) / long, p = main.getPointAt(Math.min(1, k)), d = main.getTangentAt(Math.min(1, k)); show(truck, now * (k < 1 ? hold(k, 0, 0.03, 0.96, 1) : 0)); truck.position.set(p.x, ground(p.x, p.z), p.z); truck.rotation.set(0, Math.atan2(-d.z, d.x), Math.atan2(ground(p.x + d.x * 0.3, p.z + d.z * 0.3) - ground(p.x - d.x * 0.3, p.z - d.z * 0.3), 0.6))
      cars.forEach((c, i) => { const u = (((t * 0.8) % (railway + 14)) - i * 0.86) / railway, on = u > 0.01 && u < 0.99; show(c, on ? now * hold(u, 0.01, 0.05, 0.93, 0.99) : 0); if (!on) return; const q = line.getPointAt(1 - u), w = line.getTangentAt(1 - u); c.position.set(q.x, 0.05, q.z); c.rotation.y = Math.atan2(w.z, -w.x) })
      const z = -8 + ((t * 0.28) % 16), u = (z + 8) / 16; show(canoe, now * hold(u, 0, 0.03, 0.96, 1)); canoe.position.set(stream(z), 0.05 + 0.04 * ramp(Math.abs(z), 5.8, 6.6), z); canoe.rotation.y = Math.atan2(-0.1, stream(z + 0.05) - stream(z - 0.05)); paddle.rotation.x = 0.7 * Math.sin(t * 2.4)
      birds.forEach((b, i) => { const a = t * 0.22 + i * 2.1, r = 2.2 + i * 0.7; b.position.set(3.5 + Math.cos(a) * r, 4.5 + 0.3 * i + 0.2 * Math.sin(t + i), -0.6 + Math.sin(a) * r); b.rotation.y = -a - Math.PI / 2; b.flap(t * (i ? 5 : 2)) }); clouds.forEach(({ g, x }, i) => { g.position.x = x + 0.5 * Math.sin(t * 0.05 + i) })
    })
  },
})
