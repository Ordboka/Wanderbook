import * as T from 'three'
import { defineScene } from '@/core/types'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import { readRelief, type ReliefData } from '@/engine/relief'
import { chute, doll, face, falls, limb, ring, sheep, show, trail, wayfinder } from '../parts'
import place from './location'
import { bottle, cabin, church, coach, dinner, egg, partyHouse } from './models'
import data from './relief.json'

type Cue = [number, () => void]
const R = 9.8

export default defineScene(place, {
  // From the south-east, over the lake and the town, up to Hanguren.
  view: { yaw: 16, pitch: 32, distance: 23.5, target: [0.2, 0.9, 1], portrait: { yaw: 10, pitch: 40, distance: 27, target: [0, 0.6, 0.8] } },
  sky: { day: ['#58a5dc', '#e6f3f3'] },
  build({ kit, root, sound, sparks, secret, act, every, locate }) {
    const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z)
    kit.island(root, { r: R, top: kit.water('#2f7f9f', '#8ad0d6'), soil: '#7c5f46' })
    // The real ground, squeezed a little between the town and the waterfall. The town gets a level floor, and the hills in front of it duck.
    const look = { perKm: 1.1, rise: 2.7, rim: R - 0.05, center: [60.652, 6.43] as [number, number], soft: 2, bank: 0.12 }, raw = readRelief(data as ReliefData, look)
    const LEDGE = [2.75, -5.7] as const, PEAK = [-2.1, -0.75] as const, LAWNS = [[2.75, -5.2, 1.1, 0.42], [2.9, 4.6, 1.15, 0.3], [0.35, 4.5, 0.85, 0.3], [-2.85, 2.6, 0.9, 0.4]] as const
    const land = readRelief(data as ReliefData, { ...look, shape: (y, x, z) => {
      let v = lerp(0.28, y, ramp(Math.hypot((x - 0.55) / 1.75, z - 2.5), 1.35, 2.3))
      v = lerp(v, Math.min(v, 0.3 + 0.28 * (v - 0.3)), ramp(z, 3.6, 5.4))
      for (const [a, b, r, h] of LAWNS) v = lerp(h, v, ramp(Math.hypot(x - a, z - b), r, r + 0.55))
      // The mountain that the waterfall comes down from.
      const back = LEDGE[1] - 0.22 - z, wall = Math.min(1, back / 1.15) * 2.15 * (1 - ramp(Math.abs(x - LEDGE[0]), 1.2, 2.9)); if (back > 0) v = Math.max(v, 0.4 + wall + (Math.abs(x - LEDGE[0]) > 1 ? 0.12 : 0))
      v = Math.max(v, 2.35 * (1 - ramp(Math.hypot((x - PEAK[0]) / 1.2, z - PEAK[1]), 0.35, 1.7))) // Hangurstoppen, clear of the ridge behind it
      // A shelf along the lake for the road and the railway to the west, as there really is.
      if (x < -1.6) { const side = Math.max(0, Math.abs(z - 2.15 - 0.07 * (-2 - x)) - 0.6); v = Math.min(v, lerp(9, 0.42 + 1.3 * side, ramp(-x, 1.6, 2.4)) + 9 * ramp(-x, 7.2, 8.6)) }
      const m = raw.metres(x, z); return x < 0.2 ? lerp(-0.25, v, ramp(m, 48.5, 57)) : v
    } })
    const { height } = land
    land.build(kit, root, (m, steep, w, x, z) => {
      if (m > 1120 + 260 * w && steep < 2) return '#f5f9fb'
      if (steep > 1.9 && m > 90) return w > 0.5 ? '#7b828a' : '#8d9290'
      if (m > 900 + 130 * w) return w > 0.45 ? '#93978d' : '#8b9a72'
      if (m > 600 + 90 * w) return w > 0.5 ? '#8b9f68' : '#7f9d62'
      const field = Math.hypot(x - 1, z - 2.4) < 3.6 || m < 120
      return field ? (w > 0.5 ? '#90c46b' : '#86ba62') : w > 0.5 ? '#6da858' : '#649f52'
    }, 0.15)
    locate(land.locate)
    const foot = (x: number, z: number, up = 0) => V(x, Math.max(0, height(x, z)) + up, z)
    
    // ---------- rivers, rails and roads ----------
    const blue = kit.water('#3a8fb0', '#a8e0e4'), RIVER: P2[] = [[3.0, -5.15], [2.5, -4.2], [2.1, -2.9], [2.3, -1.4], [3.3, -0.2], [3.9, 1.1], [3.6, 2.5], [2.6, 3.35], [1.3, 3.45], [0.3, 3.35], [-0.5, 3.35]], river = trail(kit, root, blue, RIVER, 0.3, height, 0.03)
    trail(kit, root, blue, [[8.9, 1.1], [7.2, 0.7], [5.6, 1], [3.9, 1.1]], 0.24, height, 0.03)
    const find = wayfinder(height, R - 0.6, 0.25, { steep: 30, high: 2 })
    const RAIL: P2[] = [...find([-9, 2.4], [-3.2, 1.75]), [-2.2, 1.7], [-1.2, 1.62], [0, 1.45], [1.4, 1.2], [2.6, 1.0], ...find([4.6, 0.6], [9.1, 1.7])]
    const bed = trail(kit, root, '#8f8a80', RAIL, 0.2, height, 0.05); for (const s of [-0.045, 0.045]) { const line = bed.curve.getPoints(150).map((v, i, a): P2 => { const d = a[Math.min(149, i + 1)].clone().sub(a[Math.max(0, i - 1)]).normalize(); return [v.x - d.z * s, v.z + d.x * s] }); trail(kit, root, '#4c4f58', line, 0.018, height, 0.066) }
    const ROAD: P2[] = [...find([-8.9, 3.2], [-3.4, 2.35]), [-2.2, 2.35], [-1.1, 2.15], [0.4, 1.85], [1.8, 1.65], [2.75, 1.5], ...find([2.75, 0.2], [2.05, -5.0]), ...find([2, -5.8], [3.1, -9])], road = trail(kit, root, '#5c606a', ROAD, 0.2, height, 0.045)
    trail(kit, root, '#5c606a', [[1.8, 1.65], [2.0, 2.6], [1.9, 3.4], [1.95, 4.4], ...find([2, 5], [1.6, 9])], 0.17, height, 0.05)
    { const b = foot(1.9, 3.42); kit.box(root, '#c9c5ba', 0.3, 0.06, 0.62, b.x, b.y + 0.07, b.z); for (const s of [-1, 1]) kit.box(root, '#f4f1ea', 0.03, 0.09, 0.62, b.x + s * 0.14, b.y + 0.12, b.z) }

    // ---------- houses, farms and forest ----------
    const taken: [x: number, z: number, r: number][] = [[0.2, 2.75, 1.1], [-1.2, 1.9, 0.75], [-2.85, 2.6, 0.95], [2.9, 4.6, 1.25], [0.35, 4.55, 0.95], [2.5, 2.3, 0.6], [-1.05, 2.72, 0.4], [4.3, 2.3, 0.7], [4.55, 3.1, 0.6], [2.7, 6.1, 0.75], [0.35, 5.5, 0.85], [0.3, 6.3, 0.7], [-2.6, 4.9, 0.7], [LEDGE[0], LEDGE[1] + 0.6, 1.5], [-2.1, -0.75, 1]]
    const lines = [river.curve, bed.curve, road.curve].map((c) => c.getPoints(160)), free = (x: number, z: number, r: number) => Math.hypot(x, z) < R - 0.8 && taken.every(([a, b, c]) => Math.hypot(x - a, z - b) > c + r) && lines.every((l) => l.every((v) => Math.hypot(v.x - x, v.z - z) > r + 0.14)) && Math.abs(x - 1.9) > (z > 1.6 ? r + 0.12 : -1)
    const paint = ['#f4efe2', '#c8553d', '#f4efe2', '#e6c36a', '#e9e4d8', '#8fb0c4', '#d9b05a'], roofs = ['#5a4f4c', '#6a5550', '#8a4c3a', '#5f6b78', '#4d555f']
    const homes = (x: number, z: number, r: number, n: number, w = 0.3) => { for (let i = 0, built = 0; i < 160 && built < n; i++) { const a = i * 2.4, d = r * Math.sqrt(i / 160), u = x + Math.cos(a) * d, v = z + Math.sin(a) * d; if (!land.level(u, v, w * 0.6, 0.16) || !free(u, v, w * 0.75)) continue; kit.house(root, paint[(i + built) % 7], u, v, { w, d: w * 1.2, h: w * (dice(i, 3) > 0.6 ? 1.15 : 0.85), floors: dice(i, 3) > 0.6 ? 2 : 1, y: height(u, v) - 0.03, turn: 0.5 * (dice(i, n) - 0.5) + (dice(i, x) > 0.5 ? Math.PI / 2 : 0), chimney: false, roof: roofs[Math.floor(dice(i, z) * 5)] }); taken.push([u, v, w * 0.75]); built++ } }
    // The centre was built again after the war: plain blocks of two and three floors.
    for (const [x, z, w, h, d, c, t] of [[0.0, 1.05, 0.55, 0.5, 0.34, '#e8dcc2', 0.12], [0.75, 0.95, 0.5, 0.62, 0.34, '#d9c3a0', 0.14], [1.55, 2.72, 0.36, 0.5, 0.34, '#f0ead8', 0], [2.2, 0.6, 0.4, 0.44, 0.3, '#c9d3d0', 0], [-0.45, 0.98, 0.34, 0.42, 0.3, '#cf8a6a', 0.1]] as const) { kit.block(root, c, w, h, d, x, z, { y: height(x, z) - 0.02, turn: t }); taken.push([x, z, w * 0.7]) }
    homes(1.8, 1.6, 2.4, 16); homes(3, 3, 1.6, 6); homes(4.6, 3.2, 2, 8); homes(-1.6, 2.6, 2.6, 6); homes(-5.3, 2.2, 1.8, 4); homes(4.9, -0.4, 2, 6); homes(2.4, -2.5, 1.7, 5); homes(3.5, -4, 1.4, 3); homes(1.2, 5.6, 2.2, 6); homes(-3, 5, 2.2, 4); homes(6.8, 2.5, 1.7, 4)
    const wood = (x: number, z: number, r: number, n: number, kind: (p: T.Object3D, x: number, z: number, h: number, y: number) => unknown = kit.spruce, size = 0.42) => kit.forest(root, x, z, r, n, { height, size, kind, seed: Math.round(x * 10 + z), skip: (u, v) => { const h = height(u, v); return h < 0.14 || raw.metres(u, v) > 720 || !land.level(u, v, 0.1, 0.24) || !free(u, v, 0.12) } })
    for (const [x, z, r, n] of [[-5, 0.6, 2.6, 60], [-6, 6, 2.6, 60], [-2.6, 6.8, 2.5, 60], [5.2, 6.2, 2.7, 60], [6.6, -1.5, 2.5, 50], [5.4, -5, 2.6, 50], [0.6, -4, 2.2, 36], [0.4, -0.2, 1.6, 30], [1.4, 7.4, 2, 36], [7.6, 3.6, 1.8, 26]]) wood(x, z, r, n)
    for (const [x, z, r, n] of [[1, 3.2, 3.2, 26], [3.4, -2, 2.6, 24], [-3.5, 3.4, 2.4, 18], [3, 5.4, 2.6, 18]]) wood(x, z, r, n, (p, a, b, h, y) => kit.tree(p, a, b, h, y), 0.4)
    for (let i = 0; i < 9; i++) { const x = 5.6 + 1.6 * dice(i, 1), z = 0.9 + 2.2 * dice(i, 2); if (land.level(x, z, 0.15, 0.2) && free(x, z, 0.15)) { const s = sheep(kit, root); s.position.copy(foot(x, z)); s.rotation.y = i; s.scale.setScalar(0.62); s.userData.live = false; s.head.userData.live = false } }

    // ---------- the gondola and the railway station ----------
    const LOW = V(-1.2, height(-1.2, 1.9) + 0.95, 1.86), TOP = foot(PEAK[0], PEAK[1], 0.7), base = kit.live(root), PYLON = [0.27, 0.55, 0.82], cab: ReturnType<typeof cabin>[] = []
    const ropeAt = (k: number, side: number, out = V(0, 0, 0)) => { out.lerpVectors(LOW, TOP, k); out.y += Math.max(0, 0.42 * Math.sin(k * Math.PI)); out.x += side * 0.17; return out }
    { // the station: a long glass hall with the platform under it
      const y = height(-1.2, 1.8), g = kit.group(base, -1.2, y, 1.98)
      kit.box(g, '#d5d1c6', 1.7, 0.09, 0.2, 0.1, 0, -0.2); kit.box(g, '#e8e2d2', 0.95, 0.34, 0.34, 0.1, 0, 0.1); kit.box(g, '#3f5261', 0.97, 0.16, 0.36, 0.1, 0.1, 0.1); kit.box(g, '#8d6a48', 1.05, 0.05, 0.46, 0.1, 0.34, 0.08)
      kit.box(g, '#3d4754', 0.46, 0.34, 0.5, 0, 0.39, -0.06); kit.box(g, kit.windowOff, 0.48, 0.2, 0.52, 0, 0.45, -0.06); kit.box(g, '#8d6a48', 0.62, 0.05, 0.66, 0, 0.98, -0.1); for (const x of [-0.27, 0.27]) for (const z of [-0.36, 0.16]) kit.rod(g, '#5b626d', [x, 0.7, z], [x, 0.98, z], 0.018)
      kit.sign(g, 'VOSS', 0.13, 0.36, 0.24, 0.29, { bg: '#1f3c66', ink: '#ffffff', font: '700 84px Helvetica, Arial, sans-serif' })
      const t = kit.group(base, TOP.x, TOP.y - 0.75, TOP.z); kit.box(t, '#8f979b', 1.2, 0.5, 0.75, -0.08, -0.42, -0.22); kit.box(t, '#7c5a3e', 1.0, 0.3, 0.44, -0.08, 0.08, -0.32); kit.box(t, kit.window, 1.02, 0.17, 0.46, -0.08, 0.14, -0.32); kit.box(t, '#59463a', 1.16, 0.05, 0.6, -0.08, 0.38, -0.3); kit.box(t, '#8d6a48', 0.62, 0.05, 0.56, 0, 0.8, -0.05); for (const x of [-0.27, 0.27]) kit.rod(t, '#5b626d', [x, 0.4, -0.1], [x, 0.8, -0.1], 0.018)
      for (const k of PYLON) { const p = ropeAt(k, 0), low = height(p.x, p.z) - 0.1; kit.rod(base, '#8d949c', [p.x, low, p.z], [p.x, p.y, p.z], 0.03); kit.box(base, '#8d949c', 0.42, 0.03, 0.05, p.x, p.y - 0.02, p.z) }
      for (const s of [-1, 1]) kit.tube(base, '#3c424c', Array.from({ length: 13 }, (_, i) => ropeAt(i / 12, s).toArray()), 0.008)
      for (let i = 0; i < 8; i++) cab.push(cabin(kit, base, i % 2 ? '#d8372f' : '#f4f1ea'))
    }
    let ride = 0
    const spin = () => cab.forEach((c, i) => { const u = (ride + i / 8) % 1, up = u < 0.5; ropeAt(up ? u * 2 : 2 - u * 2, up ? 1 : -1, c.position) })
    const pals = kit.live(base), rider = doll(kit, pals, '#e2453a', { helmet: '#ffd24a' }), walker = doll(kit, pals, '#2f8fd0', { hat: '#ffffff' }), wing = chute(kit, pals, ['#ff5a4e', '#ffc93c', '#ffffff'], '#e2453a', '#ffd24a'), skis = kit.live(walker), eye = kit.live(pals)
    for (const x of [0.13, 0.17]) kit.box(skis, '#ffc93c', 0.02, 0.62, 0.035, x, 0.1, -0.04)
    const deckTop = V(TOP.x + 0.35, TOP.y - 0.66, TOP.z + 0.12), LAND = foot(-0.45, 2.15)
    act('gondola', base, {
      seconds: 10.5,
      cues: [[0.2, () => sound.tune('67:.5 72:.5', { bpm: 220, voice: 'bell', vol: 0.1 })], [1.4, () => sound.glide(120, 210, { dur: 1.2, vol: 0.05, type: 'sawtooth' })], [4.6, () => sound.tune('72:.5 76:.5 79:1', { bpm: 240, voice: 'glass', vol: 0.1 })], [5.7, () => sound.hiss({ from: 500, to: 1500, dur: 1.2, vol: 0.15 })], [9, () => sound.tune('60:.5 64:.5 67:.5 72:1', { bpm: 260, voice: 'wood', vol: 0.14 })]],
      play(t, dt) {
        // Straight off the train and up. One of them has another way down.
        if (dt && t > 0) ride += dt * 0.055
        spin(); pals.visible = t > 0
        const up = part(t, 1.2, 4.6), first = V(LOW.x + 0.17, 0, LOW.z), at = ropeAt(up, 1), inside = t > 1.2 && t < 4.6
        for (const [i, d] of [rider, walker].entries()) {
          const walk = ramp(t, 0.1 + i * 0.12, 1.1); d.visible = !inside && !(i === 0 && t > 5.6)
          if (t < 1.2) { d.position.set(lerp(-0.2 + i * 0.3, first.x, walk), lerp(foot(-0.6, 2.2).y, LOW.y - 0.4, ramp(walk, 0.4, 1)), lerp(2.35, LOW.z + 0.1, walk)); face(d, -1, -0.3) } else { d.position.copy(deckTop).add(V(i * -0.32, 0, i * 0.02)); d.rotation.y = 0.35 }
          d.scale.setScalar(0.72 * Math.max(0.01, Math.min(1, t * 6) * (1 - ramp(t, 10, 10.4))))
        }
        cab[0].visible = true; if (inside) { cab[0].position.copy(at) }
        const fly = part(t, 5.6, 9), a = 0.4 + fly * 5.4; show(wing, t > 5.6 ? 1 - ramp(t, 10, 10.4) : 0, 0.8)
        wing.position.lerpVectors(deckTop, LAND, fly ** 0.85); wing.position.x += Math.sin(a) * 0.9 * hop(fly, 0, 1) + 1.2 * hop(fly, 0, 1); wing.position.z += 1.1 * hop(fly, 0, 1); wing.position.y += 0.75 * hop(fly, 0, 0.8); wing.rotation.set(0.12 * (1 - fly), 0.6 + 0.8 * Math.cos(a) * (1 - fly), -0.35 * Math.cos(a) * hop(fly, 0, 1))
        if (t > 9) { wing.top.rotation.x = -1.4 * ramp(t, 9, 9.5) } else wing.top.rotation.x = 0
        walker.position.y += t > 5.8 && t < 7.5 ? 0.06 * Math.abs(Math.sin(t * 9)) : 0
        eye.position.copy(t < 4.8 ? (t < 1.2 ? LOW : at) : t < 5.6 ? deckTop : wing.position).add(V(0, 0.1, 0)); if (t >= 4.4 && t < 5.4) eye.position.lerpVectors(at, deckTop, ramp(t, 4.4, 5.4))
      },
      idle(_t, dt) { ride += dt * 0.022; spin() },
      focus: 0.27, look: eye, photo: 6.6,
    })

    // ---------- the train ----------
    const train = [0, 1, 2].map((i) => { const c = kit.live(root); kit.box(c, '#c8372d', 0.62, 0.2, 0.17, 0, 0.05, 0); kit.box(c, '#2f3b4c', 0.56, 0.075, 0.176, 0, 0.14, 0); kit.box(c, '#8d949c', 0.6, 0.03, 0.15, 0, 0.25, 0); if (!i) kit.box(c, '#ffd24a', 0.02, 0.09, 0.15, 0.31, 0.06, 0); return c })
    const long = bed.curve.getLength(), onRail = (c: T.Object3D, s: number) => { const k = Math.min(0.999, Math.max(0.001, s / long)), v = bed.curve.getPointAt(k), d = bed.curve.getTangentAt(k), h = (o: number) => { const w = bed.curve.getPointAt(Math.min(1, Math.max(0, k + o / long))); return Math.max(0, height(w.x, w.z)) }; c.position.set(v.x, Math.max(h(0), (h(0.25) + h(-0.25)) / 2) + 0.075, v.z); c.rotation.set(0, Math.atan2(-d.z, d.x), Math.atan2(h(0.25) - h(-0.25), 0.5), 'YXZ'); c.visible = s > 0.35 && s < long - 0.35 }
    const STOP = (() => { let best = 0, d = 9; for (let i = 0; i <= 200; i++) { const v = bed.curve.getPointAt(i / 200), e = Math.hypot(v.x + 1, v.z - 1.65); if (e < d) { d = e; best = i / 200 } } return best * long + 0.7 })()
    const cars = ['#f4f1ea', '#3f7fb8', '#e9b23b', '#5a8a5c'].map((c) => { const m = kit.car(root, c); m.scale.setScalar(0.52); return m }), roadLong = road.curve.getLength()
    // Kayaks on the river, and a boat on the lake.
    const kayaks = ['#ff6a3d', '#ffd24a'].map((c) => { const g = kit.live(root); kit.ball(g, c, 0.26, 0, 0.03, 0, 0.045, 0.06); kit.box(g, '#2f3b4c', 0.06, 0.13, 0.08, -0.02, 0.05, 0); kit.ball(g, '#ffffff', 0.05, -0.02, 0.23, 0); const p = kit.live(g, 0.03, 0.15, 0); kit.rod(p, '#22242e', [0, 0, -0.2], [0, 0, 0.2], 0.008); for (const s of [-1, 1]) kit.box(p, '#ffffff', 0.05, 0.015, 0.08, 0, 0, s * 0.21); return Object.assign(g, { p }) })
    const rowing = kit.boat(root, -2.4, 4.1, { color: '#c8553d', len: 0.5, cabin: '' }), glider = chute(kit, root, ['#7b5bd6', '#ffffff'], '#33405a', '#ffffff'); kit.box(rowing, '#e8c98a', 0.05, 0.16, 0.05, 0, 0.05, 0); kit.ball(rowing, '#f0c09a', 0.045, 0, 0.25, 0); glider.scale.setScalar(0.62)
    every((t) => {
      const LAP = 34, u = t % LAP, s = u < 13 ? STOP * (1 - (1 - u / 13) ** 1.7) : u < 18 ? STOP : STOP + (long - STOP) * ((u - 18) / 16) ** 1.7
      train.forEach((c, i) => onRail(c, s - i * 0.66))
      cars.forEach((c, i) => { const way = i % 2 ? 1 : -1, k = (((t * 0.32) / roadLong + i * 0.27) % 1) * 0.94 + 0.03, q = way > 0 ? k : 1 - k, v = road.curve.getPointAt(q), d = road.curve.getTangentAt(q).multiplyScalar(way), h = (a: number) => Math.max(0, height(v.x + d.x * a, v.z + d.z * a)); c.position.set(v.x - d.z * 0.05, h(0) + 0.055, v.z + d.x * 0.05); c.rotation.set(0, Math.atan2(-d.z, d.x), Math.atan2(h(0.12) - h(-0.12), 0.24), 'YXZ'); c.scale.setScalar(0.52 * hold(k, 0.03, 0.05, 0.95, 0.97) + 0.001) })
      kayaks.forEach((g, i) => { const k = ((t * 0.02 + i * 0.09) % 1) * 0.94 + 0.03, v = river.curve.getPointAt(k), d = river.curve.getTangentAt(k); g.position.set(v.x, Math.max(0, height(v.x, v.z)) + 0.05 + 0.012 * Math.sin(t * 5 + i), v.z); g.rotation.set(0.1 * Math.sin(t * 3), Math.atan2(-d.z, d.x) + 0.12 * Math.sin(t * 2 + i), 0); g.p.rotation.set(0.5 * Math.sin(t * 5), 0, 0); g.scale.setScalar(0.95 * hold(k, 0.03, 0.06, 0.94, 0.97) + 0.001) })
      rowing.position.set(-2.5 + 0.5 * Math.cos(t * 0.12), 0.02, 4.15 + 0.12 * Math.sin(t * 0.12)); rowing.rotation.y = 0.3 + 0.3 * Math.sin(t * 0.12)
      const a = t * 0.16; glider.position.set(-0.2 + Math.cos(a) * 2.6, 3.7 + 0.35 * Math.sin(t * 0.3), 0.2 + Math.sin(a) * 1.5); glider.rotation.set(0, -a, -0.2)
    })

    // ---------- Vangskyrkja ----------
    const kirk = kit.live(root, 0.2, height(0.2, 2.75), 2.72); kirk.rotation.y = 0.05; kirk.scale.setScalar(0.94)
    kit.area(kirk, '#9acb74', [[-1.15, -0.6], [1.1, -0.65], [1.25, 0.5], [0.2, 0.68], [-1.15, 0.6]], { h: 0.02 }); for (let i = 0; i < 9; i++) kit.box(kirk, '#a9a59b', 0.06, 0.12, 0.025, 0.05 + 0.24 * (i % 5), 0.02, i < 5 ? 0.52 : -0.52); kit.tree(kirk, 1.12, 0.18, 0.62);
    const cross = kit.group(kirk, -1.15, 0, -0.42); kit.box(cross, '#8d9095', 0.07, 0.42, 0.05); kit.box(cross, '#8d9095', 0.26, 0.07, 0.05, 0, 0.26, 0)
    const { nave, choir, tower, spire } = church(kit, kirk), CAP = spire.position.y, site = kit.live(kirk), masons = ['#b5653a', '#5b7a4a', '#8c6a3c'].map((c, i) => { const d = doll(kit, site, c, { trousers: '#6b5a48', hair: ['#c99a4c', '#4a342a', '#8a5a34'][i] }), a = limb(kit, d, c, 1); kit.rod(a, '#6b4a35', [0.02, -0.16, 0], [0.02, -0.16, 0.16], 0.012); kit.box(a, '#8d949c', 0.05, 0.05, 0.08, 0.02, -0.18, 0.17); return { d, a } })
    const post = kit.live(site), horse = kit.group(post); kit.ball(horse, '#8a5a3a', 0.24, 0, 0.36, 0, 0.13, 0.11); kit.ball(horse, '#8a5a3a', 0.08, 0.27, 0.53, 0, 0.13, 0.06); kit.ball(horse, '#8a5a3a', 0.12, 0.36, 0.62, 0, 0.055, 0.05); kit.ball(horse, '#33241c', 0.05, 0.2, 0.6, 0, 0.13, 0.03); kit.ball(horse, '#33241c', 0.04, -0.25, 0.32, 0, 0.14, 0.035); for (const x of [-0.14, 0.15]) for (const z of [-0.06, 0.06]) kit.box(horse, '#6d452c', 0.05, 0.28, 0.05, x, 0, z)
    const herald = doll(kit, post, '#c8372d', { trousers: '#2f4a6e', hat: '#c8372d' }), wave = limb(kit, herald, '#c8372d', 1), letter = kit.group(wave, 0.02, -0.24, 0.04); herald.position.set(0, 0.36, 0); herald.rotation.y = Math.PI / 2; kit.box(letter, '#fbf3dc', 0.16, 0.2, 0.015); kit.ball(letter, '#c8372d', 0.03, 0.03, 0.05, 0.01, 0.03, 0.012)
    const grow = (o: T.Object3D, k: number) => { o.visible = k > 0.01; o.scale.y = Math.max(0.01, k) }
    act('church', kirk, {
      seconds: 10,
      cues: [[0.4, () => sound.tune('60:.5 67:.5 72:1', { bpm: 200, voice: 'brass', vol: 0.08 })], ...Array.from({ length: 11 }, (_, i): Cue => [1.6 + i * 0.34, () => sound.note(76 + (i % 3) * 3, { voice: 'wood', dur: 0.08, vol: 0.12 })]), [5.1, () => sound.tune('72:.25 72:.25 72:.5', { bpm: 200, voice: 'brass', vol: 0.08 })], [6.3, () => { sound.note(40, { voice: 'wood', dur: 0.4, vol: 0.3 }); sparks.burst(kirk.localToWorld(V(-0.72, 1.05, 0)), { n: 24, colors: ['#e6dfcf', '#cbbf9f'], up: 0.8, speed: 1 }) }], ...[7, 7.7, 8.4].map((s): Cue => [s, () => { sound.note(62, { voice: 'bell', dur: 1.8, vol: 0.14 }); sound.note(69, { voice: 'bell', dur: 1.4, vol: 0.06 }) }])],
      play(t) {
        // The king would like to know how it is coming along.
        const away = t > 0 ? 1 - ramp(t, 0, 0.7) : 1; site.visible = t > 0
        grow(nave, Math.max(away, part(t, 1.6, 4.2))); grow(choir, Math.max(away, part(t, 2.4, 4.4))); grow(tower, Math.max(away, part(t, 3.2, 5.4)))
        const drop = part(t, 5.7, 6.3); show(spire, t > 0 ? Math.max(away, ramp(t, 5.6, 5.75)) : 1); spire.position.y = CAP + (t > 0.7 && t < 6.3 ? 2.2 * (1 - drop ** 2) : 0); spire.rotation.z = 0.05 * boing(t, 6.3, 16, 4)
        const out = 1 - ramp(t, 8.9, 9.5)
        masons.forEach(({ d, a }, i) => { const s = hold(t, 0.8 + i * 0.15, 1.1 + i * 0.15, 9, 9.4); show(d, s, 0.74); const [x, z] = [[-0.3, 0.62], [0.55, 0.6], [-1.1, 0.55]][i]; d.position.set(x, 0.02 + (t > 6.4 ? 0.09 * Math.abs(Math.sin(t * 8 + i)) : 0), z); d.rotation.y = t > 5 ? 0.3 : Math.PI + 0.3 * (i - 1); a.rotation.x = t > 6.4 ? -2.7 : -1.5 - 0.9 * Math.sin(t * 9 + i * 2) })
        const come = hold(t, 0.1, 1.1, 1.9, 2.8) + hold(t, 4.3, 5.1, 8.6, 9.4); show(post, Math.min(1, come * 3) * out + 0.001, 0.72); post.position.set(lerp(2.6, 1.55, Math.min(1, come)), 0.02 + 0.05 * Math.abs(Math.sin(t * 11)) * (come > 0.02 && come < 0.98 ? 1 : 0), 0.75); post.rotation.y = Math.PI * (t > 1.9 && t < 4 ? 0 : 1); wave.rotation.x = -2.3 + 0.5 * Math.sin(t * 13)
      },
      focus: 0.19, look: [-0.05, 0.8, 0], photo: 7.4,
    })

    // ---------- Finnesloftet ----------
    const farm = kit.live(root, -2.85, height(-2.85, 2.6), 2.62); farm.rotation.y = 0.35; farm.scale.setScalar(0.88)
    kit.area(farm, '#9acb74', [[-0.95, -0.7], [0.95, -0.7], [1.05, 0.6], [0, 0.85], [-1, 0.7]], { y: -0.3, h: 0.31 })
    const { up, lid } = partyHouse(kit, farm), crowd = kit.live(farm), guests = [['#8c3a34', 'x'], ['#2f4a6e', ''], ['#5b7a4a', 'x'], ['#c8892f', ''], ['#6b4a7a', 'x'], ['#3f6a5c', '']].map(([c, s]) => doll(kit, crowd, c, { skirt: s ? '#6b5038' : undefined, trousers: '#6b5a48', hair: ['#c99a4c', '#4a342a'][s ? 0 : 1] })), mug = kit.live(guests[5], 0.13, 0.2, 0.1); kit.disk(mug, '#a5733f', 0.045, 0.09); kit.ball(mug, '#fff8e6', 0.045, 0, 0.1, 0, 0.02)
    const tune = ['62:.5 65:.5 69:.5 65:.5 67:.5 64:.5 62:1', '62:.5 65:.5 69:.5 74:.5 72:.5 69:.5 67:1', '69:.5 72:.5 69:.5 65:.5 67:.5 64:.5 62:1']
    act('loft', farm, {
      seconds: 10,
      cues: [[0.3, () => sound.note(50, { voice: 'wood', dur: 0.2, vol: 0.2 })], ...tune.map((s, i): Cue => [2.2 + i * 1.85, () => sound.tune(s, { bpm: 150, voice: 'organ', vol: 0.06 })]), ...Array.from({ length: 13 }, (_, i): Cue => [2.6 + i * 0.4, () => sound.note(i % 2 ? 43 : 38, { voice: 'wood', dur: 0.12, vol: 0.16 })]), [8.1, () => sound.glide(200, 90, { dur: 0.5, type: 'sawtooth', vol: 0.05 })]],
      play(t) {
        // In they go. After a while it is hard to say who is dancing, the guests or the house.
        crowd.visible = t > 0; const wild = hold(t, 2.4, 3.4, 7.3, 8), beat = Math.abs(Math.sin(t * Math.PI * 2.5))
        up.rotation.z = 0.035 * wild * Math.sin(t * Math.PI * 2.5); up.position.y = 0.42 + 0.045 * wild * beat; lid.position.y = 0.42 + 0.11 * wild * beat; lid.rotation.z = -0.05 * wild * Math.sin(t * Math.PI * 2.5)
        guests.forEach((g, i) => {
          if (i < 5) { const s = 0.1 + i * 0.42, k = part(t, s, s + 1.4), back = part(t, 8 + i * 0.12, 9 + i * 0.12), q = back > 0 ? 1 - back : k; g.visible = q < 1 && t > s; g.scale.setScalar(0.72 * Math.max(0.01, hold(t, s, s + 0.15, 9.5, 9.9))); const climb = ramp(q, 0.45, 1); g.position.set(lerp(1.35, 0.66, climb) + 0.35 * (1 - ramp(q, 0, 0.45)), 0.46 * climb + 0.03 * Math.abs(Math.sin(t * 10 + i)), lerp(0.9, 0.1, ramp(q, 0, 0.5))); face(g, back > 0 ? 1 : -1, back > 0 ? 0.8 : -0.6) }
          else { // somebody needs air, and brought the mug
            const k = hold(t, 4.6, 5.3, 8.9, 9.6); show(g, Math.min(1, k * 2), 0.76); g.position.set(-0.22 - 0.3 * k, 0.02, 0.32 + 0.3 * k); g.rotation.set(0, 0.2, 0.13 * Math.sin(t * 2.6) * k); mug.position.y = 0.2 + 0.16 * hop(t, 6.2, 7.2) }
        })
      },
      focus: 0.17, look: [0.1, 0.55, 0.1], photo: 5.8,
    })

    // ---------- Tvindefossen ----------
    const fossAt = foot(LEDGE[0], LEDGE[1]), foss = kit.live(root, fossAt.x, fossAt.y, fossAt.z); foss.rotation.y = -0.12
    { // a staircase of rock, widest at the foot
      const steps = 9, rock = ['#7f868c', '#8b9196', '#747b82'], silver = kit.lit('#f4fbfd'), pale = kit.lit('#cfe9f3')
      for (let i = 0; i < steps; i++) {
        const w = 2.5 - i * 0.17, y = i * 0.235, z = -0.1 - i * 0.13; for (let j = 0; j < 7; j++) kit.box(foss, rock[(i * 3 + j) % 3], w / 7 + 0.02, 0.26 + 0.05 * dice(i, j), 1.1 - i * 0.07, ((j + 0.5) / 7 - 0.5) * w, y - 0.03, z - 0.35 + 0.05 * dice(j, i + 4))
        for (let j = 0; j < 6 - Math.floor(i / 3); j++) { const n = 6 - Math.floor(i / 3), x = ((j + 0.5) / n - 0.5) * w * 0.66 + 0.05 * (dice(i, j + 8) - 0.5), long = 0.1 + 0.09 * dice(j, i); kit.box(foss, dice(i, j) > 0.35 ? silver : pale, long, 0.26, 0.04, x, y - 0.01, z + 0.2 + 0.01 * j); kit.box(foss, silver, long * 1.25, 0.035, 0.16, x, y + 0.235, z + 0.16) }
      }
      for (let i = 0; i < 9; i++) kit.ball(foss, i % 2 ? '#ffffff' : '#dff1f6', 0.13, -0.8 + i * 0.2, 0.02, 0.2 + 0.05 * dice(i, 3), 0.07, 0.1)
      for (const [x, z, h] of [[-1.35, -0.25, 0.75], [-1.2, -0.75, 0.9], [1.35, -0.3, 0.8], [1.25, -0.8, 0.85], [-1, -1.15, 0.8], [1.02, -1.2, 0.75]]) kit.spruce(foss, x, z, h, 0.1 + Math.max(0, -z - 0.3) * 1.3)
      kit.box(foss, '#8d6a48', 0.5, 0.05, 0.22, 1.15, 0.2, 0.75); for (const s of [-1, 1]) kit.box(foss, '#8d6a48', 0.04, 0.2, 0.2, 1.15 + s * 0.2, 0, 0.75)
    }
    const spa = kit.live(foss), old = [['#8a7f9a', 'x'], ['#7f8a6a', ''], ['#6a8aa5', '']].map(([c, s], i) => {
      const g = kit.live(spa), grey = doll(kit, g, c, { skirt: s ? '#5a5468' : undefined, hair: '#eef0f2', trousers: '#6b6a66' }), young = doll(kit, g, ['#ff6fa3', '#ffb52e', '#3fb6e8'][i], { skirt: s ? '#ff6fa3' : undefined, hair: ['#8a4a24', '#2b2024', '#e0b04a'][i], trousers: '#2f4a8e' }), cane = kit.live(g, 0.14, 0, 0.1); kit.rod(cane, '#6b4a35', [0, 0, 0], [0, 0.27, 0], 0.013); kit.ring(cane, '#6b4a35', 0.03, 0.012, -0.03, 0.27, 0)
      const cup = kit.live(g, -0.1, 0.27, 0.12); kit.disk(cup, '#bfe9f5', 0.035, 0.11); kit.disk(cup, '#ffffff', 0.015, 0.03, 0, 0.11, 0); return { g, grey, young, cane, cup } })
    act('tvinde', foss, {
      seconds: 11,
      cues: [[0.2, () => sound.hiss({ from: 1600, to: 900, dur: 3, vol: 0.12 })], [0.9, () => sound.tune('55:1 53:1 52:1', { bpm: 110, voice: 'wood', vol: 0.14 })], ...[3, 3.9, 4.8].map((s, i): Cue => [s, () => { sound.tune(['72:.25 76:.25 79:.25 84:.5', '74:.25 78:.25 81:.25 86:.5', '76:.25 80:.25 83:.25 88:.5'][i], { bpm: 260, voice: 'glass', vol: 0.12 }); sparks.burst(foss.localToWorld(V(-0.55 + i * 0.5, 0.4, 0.85)), { n: 22, colors: ['#ffffff', '#ffe27a', '#a9ddec'], up: 1.2, speed: 0.7, size: 0.05 }) }]), [6.2, () => sound.glide(700, 1500, { dur: 0.5, vol: 0.08 })], [7.5, () => sound.tune('79:.4 76:.4 79:.6', { bpm: 220, voice: 'glass', vol: 0.11 })]],
      play(t) {
        // One sip each. The third one likes the taste, and has some more.
        spa.visible = t > 0
        old.forEach(({ g, grey, young, cane, cup }, i) => {
          const drink = 3 + i * 0.9, k = ramp(t, 0.1, 2.3), s = hold(t, 0.05, 0.3, 10.3, 10.8), new_ = t > drink; grey.visible = !new_; young.visible = new_
          const kid = i === 2 ? ramp(t, 5.9, 6.7) : 0; g.scale.setScalar(Math.max(0.01, 0.82 * s * (1 - 0.48 * kid) * (1 + 0.25 * boing(t, drink, 14, 4))))
          g.position.set(lerp(-1.3 + i * 0.35, -0.55 + i * 0.5, k), 0.02 + (new_ ? 0.1 * Math.abs(Math.sin(t * 7 + i)) : 0.015 * Math.abs(Math.sin(t * 6 + i))), 0.95 + 0.1 * (i % 2)); g.rotation.set(new_ ? 0 : 0.28 * (1 - 0.4 * k), new_ ? (t - drink) * (i === 2 && t > 6.7 ? 0 : 2.4) * hold(t, drink, drink + 0.5, 9, 10) : lerp(1.4, 2.9, ramp(t, 1.8, 2.6)), 0)
          const toss = part(t, drink + 0.15, drink + 1.1); cane.visible = toss < 1; cane.position.set(0.14 + toss * 0.7, 2.2 * hop(toss, 0, 1), 0.1 + toss * 0.4); cane.rotation.z = -toss * 11
          cup.visible = t > 1.9 && (i === 2 ? t < 9.6 : t < drink + 1.2); const sip = hop(t, drink - 0.5, drink + 0.3) + (i === 2 ? hold(t, 5, 5.4, 6.3, 6.7) : 0); cup.position.set(-0.1 + 0.08 * sip, 0.27 + 0.17 * sip, 0.12); cup.rotation.x = -1.5 * sip
        })
      },
      focus: 0.17, look: [-0.1, 0.55, 0.5], photo: 7,
    })

    // ---------- the week everybody jumps ----------
    const field = kit.live(root, 2.9, height(2.9, 4.6), 4.6)
    kit.disk(field, '#9fd077', 1.18, 0.05, 0, -0.03, 0, 1.12, 30); kit.disk(field, '#ffffff', 0.36, 0.012, 0.05, 0.02, 0.2); kit.disk(field, '#ff5a4e', 0.28, 0.014, 0.05, 0.022, 0.2); kit.disk(field, '#ffffff', 0.17, 0.016, 0.05, 0.024, 0.2); kit.disk(field, '#ff5a4e', 0.07, 0.018, 0.05, 0.026, 0.2)
    const stage = kit.group(field, 0.86, 0.02, -0.5); stage.rotation.y = -0.95; kit.box(stage, '#2f2c3e', 0.95, 0.12, 0.42); kit.box(stage, '#44405a', 0.95, 0.06, 0.5, 0, 0.72, 0); for (const x of [-0.45, 0.45]) { kit.box(stage, '#22242e', 0.05, 0.6, 0.05, x, 0.12, 0.18); kit.box(stage, '#22242e', 0.13, 0.3, 0.12, x * 1.25, 0, 0.2) } kit.box(stage, '#ff8a3d', 0.88, 0.5, 0.02, 0, 0.17, -0.18); for (let i = 0; i < 5; i++) kit.ball(stage, kit.glow(['#ff6fa3', '#ffd24a', '#6fd3ff'][i % 3], '#d9d3c4'), 0.035, -0.36 + i * 0.18, 0.7, 0.22)
    for (const [x, z, c] of [[-0.72, -0.62, '#ffd24a'], [-0.98, -0.2, '#37a7dd']] as const) { kit.cone(field, c, 0.2, 0.2, x, 0.24, z, 4); kit.box(field, '#ffffff', 0.24, 0.22, 0.24, x, 0.02, z) } for (let i = 0; i < 5; i++) { const [x, z] = ring(i * 1.7 + 1, 10, 1.05); kit.rod(field, '#f4f1ea', [x, 0, z], [x, 0.55, z], 0.012); kit.box(field, ['#ff5a4e', '#ffc93c', '#7b5bd6'][i % 3], 0.13, 0.22, 0.012, x + 0.07, 0.31, z) }
    const fans = Array.from({ length: 11 }, (_, i) => { const d = doll(kit, field, ['#e2453a', '#2f8fd0', '#ffc928', '#5b9a5a', '#f4f1ea', '#c76ab0'][i % 6], { hair: ['#6d4630', '#e0b04a', '#2b2024'][i % 3], skirt: i % 4 === 1 ? '#3f6aa8' : undefined }), a = 0.4 + (i / 11) * 4.3; d.position.set(0.05 + Math.cos(a) * 0.72, 0.02, 0.2 + Math.sin(a) * 0.6); d.scale.setScalar(0.62); d.rotation.y = -a - Math.PI / 2; return d })
    const sky = kit.live(field), jumpers = [['#ff5a4e', '#ffffff'], ['#ffc93c', '#ff8a3d'], ['#37a7dd', '#ffffff'], ['#7b5bd6', '#ffc93c'], ['#5fbf6a', '#ffffff']].map((c, i) => chute(kit, sky, c, c[0], ['#ffffff', '#22242e'][i % 2])), plane = kit.live(sky), ice = kit.live(fans[8], 0.12, 0.27, 0.12)
    kit.ball(plane, '#f4f1ea', 0.42, 0, 0, 0, 0.1, 0.1); kit.box(plane, '#d8372f', 0.17, 0.025, 1.15, 0.06, 0.07, 0); kit.box(plane, '#d8372f', 0.1, 0.17, 0.02, -0.37, 0.04, 0); kit.box(plane, '#d8372f', 0.1, 0.02, 0.36, -0.37, 0.05, 0); const prop = kit.live(plane, 0.42, 0, 0); kit.box(prop, '#33405a', 0.015, 0.36, 0.035, 0, -0.18, 0)
    kit.cone(ice, '#d9a15a', 0.035, 0.1, 0, -0.05, 0).rotation.x = Math.PI; kit.ball(ice, '#ffb3cf', 0.05, 0, 0.02, 0)
    const SPOTS: P2[] = [[-0.62, 0.3], [0.62, -0.12], [0.05, 0.2], [0.5, 0.72], [-0.3, 0.82]], OPEN = 4.1, HIGH = 5.4, watch = kit.live(sky)
    act('veko', field, {
      seconds: 12,
      cues: [[0.1, () => sound.glide(95, 120, { dur: 1.8, type: 'sawtooth', vol: 0.06 })], [1.3, () => sound.hiss({ from: 700, to: 1500, dur: 2.8, vol: 0.14 })], ...[0, 1, 2, 3, 4].map((i): Cue => [OPEN + i * 0.16, () => { sound.hiss({ from: 900, to: 200, dur: 0.18, vol: 0.2 }); sound.note([60, 64, 67, 71, 76][i], { voice: 'glass', dur: 0.5, vol: 0.1 }) }]), ...[0, 1, 2, 3, 4].map((i): Cue => [8 + i * 0.28, () => sound.note([60, 64, 67, 72, 76][i], { voice: 'wood', dur: 0.15, vol: 0.17 })]), [9.4, () => { sound.tune('72:.5 76:.5 79:.5 84:1.5', { bpm: 230, voice: 'brass', vol: 0.09 }); sparks.burst(field.localToWorld(V(0, 0.6, 0.2)), { n: 50, colors: ['#ff5a4e', '#ffc93c', '#37a7dd', '#ffffff'], up: 2.4, speed: 1.2, life: 1.5 }) }]],
      play(t) {
        sky.visible = t > 0; const go = part(t, 0, 3); plane.visible = go < 1; plane.position.set(lerp(-5, 4.5, go), HIGH + 0.4, 0); prop.rotation.x = t * 40
        jumpers.forEach((j, i) => {
          const out = 1 + i * 0.12, open = OPEN + i * 0.16, down = 8 + i * 0.28, [sx, sz] = SPOTS[i], a = (i / 5) * TAU + t * 1.1, free = part(t, out, open), hang = part(t, open, down), k = ramp(t, out, out + 1.2)
          show(j, t > out ? 1 - ramp(t, 11, 11.5) : 0, 0.66); show(j.top, pop(part(t, open, open + 0.35)) + 0.012)
          const fx = lerp(-1.6 + i * 0.35, Math.cos(a) * 0.52, k), fz = Math.sin(a) * 0.52 * k, fy = lerp(HIGH, 3.4, free ** 1.3)
          if (t < open) { j.position.set(fx, fy, fz); j.who.rotation.set(1.35 * k, Math.PI + Math.atan2(Math.cos(a), Math.sin(a)), 0, 'YXZ') } else { const w = 0.55 * hop(hang, 0, 1); j.position.set(lerp(fx, sx, hang) + Math.cos(a) * w, lerp(fy + 0.35 * Math.sin(Math.PI * part(t, open, open + 0.8)), 0.03, hang), lerp(fz, sz, hang) + Math.sin(a) * w); j.who.rotation.set(0.12 * Math.sin(t * 3 + i) * (1 - hang), 0, 0) }
          j.rotation.y = t < open ? 0 : 0.5 * Math.sin(t * 0.9 + i) * (1 - hang); j.top.rotation.x = -1.5 * ramp(t, down, down + 0.5); j.top.position.z = -0.5 * ramp(t, down, down + 0.5); j.top.position.y = 0.95 - 0.7 * ramp(t, down, down + 0.5)
          j.arms.forEach((arm) => (arm.rotation.x = t < open ? -2.3 : -2.7)); if (t > 9.4) j.position.y += 0.08 * Math.abs(Math.sin(t * 9 + i))
        })
        watch.position.set(0, lerp(HIGH - 1.1, 0.5, ramp(t, 2.6, 8)), 0)
        fans.forEach((f, i) => { f.position.y = 0.02 + (t > 0 ? 0.09 * Math.abs(Math.sin(t * 7 + i * 1.3)) * hold(t, 4, 4.4, 11, 11.8) : 0); f.rotation.x = -0.3 * hold(t, 0.4, 1, 7.4, 8) })
      },
      idle(t) { fans.forEach((f, i) => (f.position.y = 0.02 + 0.05 * Math.max(0, Math.sin(t * 5 + i * 2)))) },
      focus: 0.26, look: watch, photo: 5.6, walk: [[0, -6, 8, 1.15], [4.4, 4, 14, 1.15], [8.2, 14, 36, 0.62]],
    })

    // ---------- dinner ----------
    const party = kit.live(root, 0.35, height(0.35, 4.55), 4.5); party.scale.setScalar(1.05)
    kit.disk(party, '#9fd077', 0.85, 0.05, 0, -0.03, 0, 0.8, 24); kit.box(party, '#e9e2d0', 0.9, 0.03, 0.5, 0, 0.27, 0.02); kit.box(party, '#c8553d', 0.24, 0.006, 0.52, 0, 0.3, 0.02); for (const x of [-0.36, 0.36]) for (const z of [-0.17, 0.2]) kit.box(party, '#7a5a42', 0.045, 0.27, 0.045, x, 0, z)
    const meal = dinner(kit, party), host = doll(kit, party, '#f4f1ea', { trousers: '#22242e', hair: '#8a8a8e' }), guest = doll(kit, party, '#3f7fb8', { hair: '#2b2024' }), fork = limb(kit, guest, '#3f7fb8', 1), serve = limb(kit, host, '#f4f1ea', -1), witness = sheep(kit, party), eyeball = kit.live(fork, 0.02, -0.25, 0.03)
    meal.plate.position.set(0.02, 0.305, 0.03); meal.plate.rotation.y = -0.5; host.position.set(-0.68, 0.02, 0.0); host.rotation.y = 1.3; guest.position.set(0.12, 0.05, -0.4); witness.position.set(0.95, 0, 0.42); witness.rotation.y = Math.PI * 0.94; witness.scale.setScalar(0.95)
    for (const x of [0.62, 0.72]) kit.rod(party, '#a5835c', [x, 0, 0.72 - (x - 0.62) * 7.5], [x, 0.3, 0.72 - (x - 0.62) * 7.5], 0.02); kit.rod(party, '#a5835c', [0.62, 0.24, 0.74], [0.72, 0.24, -0.04], 0.015); kit.rod(party, '#a5835c', [0.62, 0.12, 0.74], [0.72, 0.12, -0.04], 0.015)
    kit.rod(fork, '#c9ced4', [0.02, -0.17, 0], [0.02, -0.24, 0.03], 0.01); kit.ball(eyeball, '#ffffff', 0.035); kit.ball(eyeball, '#241d2b', 0.017, 0, 0, 0.025); const steam = [0, 1, 2].map(() => { const g = kit.live(party); kit.ball(g, '#ffffff', 0.045); return g })
    secret('smalahove', party, {
      seconds: 10,
      cues: [[0.3, () => sound.tune('67:.5 72:.5', { bpm: 220, voice: 'bell', vol: 0.1 })], [2.4, () => sound.note(84, { voice: 'glass', dur: 0.3, vol: 0.1 })], [3.5, () => sound.glide(300, 180, { dur: 0.5, type: 'sawtooth', vol: 0.06 })], [5, () => sound.tune('60:.5 61:.5 60:.5 61:.5', { bpm: 260, voice: 'wood', vol: 0.13 })], [6.7, () => sound.note(52, { voice: 'wood', dur: 0.12, vol: 0.2 })], [7.4, () => sound.tune('72:.5 76:.5 79:1', { bpm: 240, voice: 'brass', vol: 0.08 })], [8.2, () => { sound.glide(230, 170, { dur: 0.5, type: 'sawtooth', vol: 0.08 }) }]],
      play(t) {
        // The head winks. The guest is brave. Somebody at the fence has questions.
        const lid = hop(t, 2.3, 2.9) + hop(t, 4.2, 4.6); meal.head.rotation.z = 0.12 * hop(t, 2.1, 3.1); meal.ears.forEach((e, i) => (e.rotation.x = (i ? -1 : 1) * 0.6 * Math.abs(Math.sin(t * 9)) * (hold(t, 2.1, 2.3, 2.9, 3.1) + hold(t, 0, 0.1, 0.5, 0.6)))); meal.head.children.forEach((o) => { if (o instanceof T.Mesh && Math.abs(o.position.y - 0.13) < 0.007) o.scale.y = o.scale.x * (1 - 0.85 * lid) })
        guest.position.z = -0.4 - 0.16 * hold(t, 2.5, 2.9, 3.8, 4.6); guest.rotation.x = -0.25 * hold(t, 2.5, 2.9, 3.8, 4.6) + 0.2 * hold(t, 4.8, 5.2, 5.6, 6)
        eyeball.visible = t > 5.3 && t < 6.7; fork.rotation.x = -0.6 - 1.9 * ramp(t, 5.4, 6.6) * (1 - ramp(t, 7, 7.6)); guest.position.y = 0.05 + (t > 7.4 && t < 9 ? 0.09 * Math.abs(Math.sin(t * 8)) : 0)
        serve.rotation.x = -1.5 * hold(t, 0.2, 0.7, 1.6, 2.2) - 2.4 * hold(t, 7.3, 7.7, 8.8, 9.4)
        witness.head.rotation.z = 0.35 * hold(t, 1, 1.5, 4, 4.4) - 0.3 * hold(t, 6.6, 6.8, 7.6, 8); witness.position.x = 0.95 + 0.34 * hold(t, 6.7, 7.1, 9, 9.8); witness.rotation.y = Math.PI * 0.94
        steam.forEach((s, i) => { const k = (t * 0.7 + i / 3) % 1; s.visible = t > 0; s.position.set(0.02 + 0.03 * Math.sin(k * 9 + i), 0.5 + 0.4 * k, 0.02); s.scale.setScalar(Math.max(0.01, 1 - k)) })
      },
      idle(t) { const k = Math.max(0, Math.sin(t * 1.4)) ** 8; meal.ears.forEach((e, i) => (e.rotation.x = (i ? -1 : 1) * 0.7 * k * Math.abs(Math.sin(t * 14)))); steam.forEach((s, i) => { const q = (t * 0.5 + i / 3) % 1; s.visible = true; s.position.set(0.02 + 0.03 * Math.sin(q * 9 + i), 0.5 + 0.4 * q, 0.02); s.scale.setScalar(Math.max(0.01, 1 - q)) }); witness.head.rotation.z = 0.2 * Math.max(0, Math.sin(t * 0.7)) },
      focus: 0.14, look: [0.1, 0.3, 0.05], photo: 6, walk: [[0, 0, 22]],
    })

    // ---------- the coach ----------
    const square = kit.live(root, 2.5, height(2.5, 1.95), 1.97), bronze = coach(kit, square), ball = egg(kit, square), lad = doll(kit, square, '#c8372d', { trousers: '#ffffff', hair: '#e0b04a' }), pal = doll(kit, square, '#2f8fd0', { trousers: '#22242e', hair: '#6d4630' }), HOME = V(0.14, 0.66, 0.08)
    kit.disk(square, '#cfc8b6', 0.38, 0.03, 0, -0.01, 0.04, 0.36); lad.scale.setScalar(0.66); pal.scale.setScalar(0.66); bronze.g.rotation.y = 0.35
    const LADS: P2[] = [[0.06, 1.0], [-0.42, 0.72]]
    lad.position.set(LADS[0][0], 0.02, LADS[0][1]); pal.position.set(LADS[1][0], 0.02, LADS[1][1]); lad.rotation.y = -1.2; pal.rotation.y = 1.2
    secret('rockne', square, {
      seconds: 9,
      cues: [[0.4, () => sound.tune('60:.5 60:.5 67:1', { bpm: 230, voice: 'brass', vol: 0.09 })], [1.5, () => sound.glide(400, 900, { dur: 0.8, vol: 0.07 })], [2.6, () => sound.note(50, { voice: 'wood', dur: 0.15, vol: 0.24 })], ...[3.25, 3.75, 4.1, 4.4].map((s, i): Cue => [s, () => sound.note(62 - i * 2 + (i % 2) * 7, { voice: 'wood', dur: 0.1, vol: 0.15 })]), [5.4, () => sound.tune('67:.5 64:.5', { bpm: 200, voice: 'wood', vol: 0.12 })], [6.7, () => sound.glide(900, 450, { dur: 0.7, vol: 0.06 })], [7.5, () => sound.tune('72:.4 72:.4 76:.4 79:1', { bpm: 260, voice: 'brass', vol: 0.09 })]],
      play(t) {
        // Two boys who know what football is get a perfect pass. One heads it. That is not how it works.
        const arm = bronze.arm, throwing = hold(t, 0.4, 1.1, 1.35, 1.5); arm.rotation.x = -1.4 - 1.5 * throwing + 0.7 * hop(t, 1.45, 2) - 1.3 * hold(t, 6.4, 6.9, 7.8, 8.6); arm.rotation.z = 0
        const p = ball.position; let turn = 0
        if (t < 1.45) { p.copy(HOME); p.y += 0.2 * throwing; p.z -= 0.2 * throwing } else if (t < 2.6) { const k = part(t, 1.45, 2.6); p.set(lerp(HOME.x, LADS[0][0], k), lerp(HOME.y + 0.2, 0.4, k) + 1.3 * hop(k, 0, 1), lerp(HOME.z - 0.2, LADS[0][1], k)); turn = t * 30 }
        else if (t < 4.7) { // it bounces like nothing they have seen
          const marks = [2.6, 3.25, 3.75, 4.1, 4.4, 4.7], i = Math.max(0, marks.findLastIndex((m) => m <= t)), j = Math.min(5, i + 1), k = part(t, marks[i], marks[j]), q: P2[] = [LADS[0], [0.5, 0.75], [0.2, 1.2], [-0.35, 1.02], [-0.1, 0.8], [-0.24, 0.86]]; p.set(lerp(q[i][0], q[j][0], k), (i ? 0.08 : lerp(0.4, 0.08, k)) + [0.5, 0.55, 0.36, 0.24, 0.12, 0][i] * hop(k, 0, 1), lerp(q[i][1], q[j][1], k)); turn = t * 13 }
        else if (t < 6.3) { p.set(-0.24, 0.08, 0.86); p.y += 0.2 * ramp(t, 5.7, 6.2) } else { const k = part(t, 6.3, 7.4); p.lerpVectors(V(-0.24, 0.28, 0.86), HOME, k); p.y += 1.1 * hop(k, 0, 1); turn = k * 25 }
        ball.rotation.set(turn, t < 1.45 || t > 7.4 ? 0.4 : -1.3, t > 2.6 && t < 4.7 ? turn : 0, 'YXZ')
        lad.position.y = 0.02 + 0.25 * hop(t, 2.3, 2.9); lad.rotation.set(-0.4 * boing(t, 2.6, 9, 1.4), lerp(-1.2, -2.9, ramp(t, 0.9, 1.4)) + 1.7 * ramp(t, 8, 8.7), 0); pal.rotation.y = lerp(1.2, 2.5, ramp(t, 0.9, 1.4)) - 1.3 * ramp(t, 8, 8.7); pal.rotation.x = 0.35 * hold(t, 4.8, 5.2, 5.6, 6); pal.position.y = 0.02 + (t > 7.4 && t < 8.2 ? 0.1 * Math.abs(Math.sin(t * 9)) : 0)
      },
      idle(t) { lad.position.y = 0.02 + 0.03 * Math.abs(Math.sin(t * 2.4)) },
      focus: 0.15, look: [0.05, 0.5, 0.5], photo: 2.2,
    })

    // ---------- the bottle that goes home ----------
    const bank = kit.live(root, 4.3, height(4.3, 2.1), 2.0), star = bottle(kit, bank), lady = doll(kit, bank, '#22242e', { skirt: '#22242e', hair: '#c8a24a' }), hand = limb(kit, lady, '#22242e', 1), post2 = kit.live(bank, -0.36, 0, -0.16), arrows = [kit.live(post2, 0, 0.52, 0), kit.live(post2, 0, 0.4, 0)], START = V(0.17, 0.2, 0.2)
    kit.rod(post2, '#d8d4c8', [0, 0, 0], [0, 0.68, 0], 0.02); arrows.forEach((g, i) => { kit.box(g, i ? '#2f5f9a' : '#ffc93c', 0.5, 0.11, 0.025, 0.1, 0, 0); const tip = kit.cone(g, i ? '#2f5f9a' : '#ffc93c', 0.08, 0.1, 0.35, 0.055, 0, 4); tip.rotation.z = -Math.PI / 2; const s = kit.sign(g, i ? '400 KM' : 'IVELAND', 0.1, 0.1, 0.055, 0.015, { bg: i ? '#2f5f9a' : '#ffc93c', ink: i ? '#ffffff' : '#22242e', font: '700 80px Helvetica, Arial, sans-serif' }); s.scale.x = i ? 1 : 0.98 })
    lady.position.set(-0.05, 0, 0.12); lady.rotation.y = 0.5; lady.scale.setScalar(0.86); star.g.scale.setScalar(0.62)
    secret('water', bank, {
      seconds: 10,
      cues: [[0.3, () => sound.tune('76:.5 79:.5 83:1', { bpm: 170, voice: 'glass', vol: 0.09 })], [2.3, () => sound.glide(500, 250, { dur: 0.5, vol: 0.08 })], [3, () => sound.note(58, { voice: 'wood', dur: 0.15, vol: 0.18 })], [3.9, () => sound.tune('72:.4 74:.4 76:.8', { bpm: 240, voice: 'glass', vol: 0.11 })], ...Array.from({ length: 11 }, (_, i): Cue => [4.8 + i * 0.3, () => sound.note(i % 2 ? 79 : 84, { voice: 'wood', dur: 0.06, vol: 0.1 })]), [8.4, () => sound.tune('67:.5 64:1', { bpm: 170, voice: 'wood', vol: 0.12 })]],
      play(t) {
        // She holds it up to the light, reads the label, reads the signpost. The bottle has a long walk ahead.
        const down = part(t, 2.6, 3), k = part(t, 4.6, 8.2), s = 0.62 * (1 - 0.99 * ramp(t, 8.1, 8.5)) * (t > 9.2 ? 0 : 1) + (t > 9.2 ? 0.62 * ramp(t, 9.2, 9.7) : 0), away = t > 4.6 && t < 9.2, feet = t > 3 && t < 9.2
        star.legs.forEach((l, i) => { l.visible = feet; l.rotation.x = away ? 0.8 * Math.sin(t * 10.5 + i * Math.PI) : 0 }); star.arm.visible = feet; star.arm.rotation.x = away ? 0.3 * Math.sin(t * 10.5) : 0
        star.g.scale.setScalar(Math.max(0.01, s)); star.g.position.copy(START); star.g.position.y += 0.13 * hold(t, 0.3, 0.8, 2.3, 2.6)
        if (feet) { star.g.position.set(lerp(START.x, 0.3, down) + 0.25 * k, lerp(START.y, 0.1, down) + 0.02 * Math.abs(Math.sin(t * 10.5)) * (away ? 1 : 0) + 0.3 * hop(t, 2.6, 3.05), lerp(START.z, 0.42, down) + 0.95 * k); star.g.rotation.y = away ? 0.25 : 0.2 * Math.sin(t * 6) } else star.g.rotation.y = 0.5 * hold(t, 0.4, 0.8, 2, 2.4)
        hand.rotation.x = -1.1 - 0.7 * hold(t, 0.3, 0.8, 2.3, 2.7) - (away && t > 7 ? 1 + 0.4 * Math.sin(t * 12) : 0) * (1 - ramp(t, 8.8, 9.2)); lady.rotation.y = lerp(0.5, 0.9, hold(t, 2.8, 3.2, 8.8, 9.6)); arrows[0].rotation.y = arrows[1].rotation.y = -0.75; const spin = TAU * ramp(t, 3, 4.3); arrows[0].rotation.y -= spin; arrows[1].rotation.y += spin
      },
      focus: 0.13, look: [0, 0.38, 0.35], photo: 6.2,
    })

    // ---------- jazz ----------
    const club = kit.live(root, -1.05, height(-1.05, 2.72), 2.72); club.scale.setScalar(0.8)
    kit.disk(club, '#cfc8b6', 0.44, 0.03, 0, -0.01, 0, 0.42); const band = kit.live(club), sax = doll(kit, band, '#33405a', { hat: '#c8372d', trousers: '#22242e' }), fiddler = doll(kit, band, '#c8372d', { trousers: '#22242e', hair: '#e0b04a' }), skier2 = doll(kit, band, '#2f8fd0', { hat: '#ffd24a', trousers: '#33405a' }), horn = kit.group(sax, 0.03, 0.3, 0.12), bass = kit.live(skier2, 0, 0, 0.17), bow = limb(kit, fiddler, '#c8372d', 1), pluck = limb(kit, skier2, '#2f8fd0', 1)
    kit.tube(horn, '#e8b83e', [[0, 0.08, -0.04], [0, 0.05, 0.02], [0, -0.08, 0.05], [0, -0.13, 0.09], [0, -0.05, 0.14]], 0.018); kit.cone(horn, '#e8b83e', 0.05, 0.07, 0, -0.05, 0.14).rotation.x = Math.PI - 0.3
    const fid = kit.group(fiddler, -0.07, 0.34, 0.11); kit.ball(fid, '#a5552e', 0.05, 0, 0, 0, 0.018, 0.07); kit.rod(fid, '#22242e', [0, 0, 0.06], [-0.02, 0, 0.16], 0.01); kit.rod(bow, '#f4f1ea', [0.02, -0.17, -0.1], [-0.05, -0.17, 0.15], 0.007)
    kit.box(bass, '#ffc93c', 0.075, 0.78, 0.022); kit.box(bass, '#ffc93c', 0.07, 0.09, 0.02, 0, 0.76, 0.02).rotation.x = 0.5; for (const x of [-0.015, 0.015]) kit.rod(bass, '#f4f1ea', [x, 0.12, 0.02], [x, 0.72, 0.02], 0.004); kit.box(bass, '#33405a', 0.085, 0.05, 0.05, 0, 0.32, 0.01)
    const other = kit.group(skier2, 0.18, 0, -0.1); kit.box(other, '#ffc93c', 0.07, 0.75, 0.02).rotation.z = -0.15
    const notes = Array.from({ length: 6 }, (_, i) => { const n = kit.live(club); kit.ball(n, ['#ff5a4e', '#ffc93c', '#37a7dd'][i % 3], 0.045, 0, 0, 0, 0.034, 0.03); kit.rod(n, '#22242e', [0.035, 0, 0], [0.035, 0.15, 0], 0.009); kit.box(n, '#22242e', 0.06, 0.025, 0.01, 0.065, 0.125, 0); return n })
    sax.position.set(-0.2, 0.02, -0.05); fiddler.position.set(0.04, 0.02, -0.2); skier2.position.set(0.26, 0.02, 0.02); sax.rotation.y = 0.35; skier2.rotation.y = -0.1
    secret('jazz', club, {
      seconds: 9.5,
      cues: [[0.4, () => sound.tune('74:.33 72:.33 69:.33 72:1', { bpm: 170, voice: 'brass', vol: 0.09 })], [2, () => sound.note(48, { voice: 'wood', dur: 0.3, vol: 0.22 })], ...Array.from({ length: 16 }, (_, i): Cue => [2.6 + i * 0.36, () => sound.note([38, 41, 43, 44, 45, 43, 41, 36][i % 8], { voice: 'wood', dur: 0.25, vol: 0.2 })]), [3.32, () => sound.tune('62:.67 65:.33 69:.67 72:.33 74:1', { bpm: 167, voice: 'brass', vol: 0.08 })], [5.5, () => sound.tune('81:.33 79:.33 77:.33 74:.67 77:.33 79:1', { bpm: 167, voice: 'organ', vol: 0.05 })], [7.2, () => sound.tune('74:.67 72:.33 69:.67 65:.33 62:1', { bpm: 167, voice: 'brass', vol: 0.08 })]],
      play(t) {
        const join = ramp(t, 1.6, 2.4) * (1 - ramp(t, 8.6, 9.2)), beat = t > 0 ? Math.abs(Math.sin((t * Math.PI) / 0.72)) : 0, on = hold(t, 0.2, 0.6, 8.6, 9.2)
        sax.position.y = 0.02 + 0.05 * beat * on; sax.rotation.x = -0.25 * on * Math.sin(t * 2.2) ** 2; fiddler.position.y = 0.02 + 0.05 * beat * join; fiddler.rotation.z = 0.1 * join * Math.sin(t * 4.3); bow.rotation.x = -1.35 + 0.35 * join * Math.sin(t * 17)
        skier2.position.x = 0.26 + 0.08 * join; skier2.rotation.y = -0.1 - 0.25 * join; bass.position.set(-0.05 * join, 0, 0.17); bass.rotation.z = lerp(0.12, -0.12, join); pluck.rotation.x = -0.9 - 0.5 * join * Math.abs(Math.sin(t * 8.7)); bass.rotation.y = TAU * ramp(t, 6.6, 7.3)
        notes.forEach((n, i) => { const k = (t * 0.45 + i / 6) % 1; n.visible = t > 0.6 + i * 0.3 && t < 9; n.position.set(-0.1 + 0.4 * Math.sin(i * 2.1 + k * 3), 0.6 + 0.9 * k, 0.05); n.scale.setScalar(Math.max(0.01, 1.1 * Math.sin(k * Math.PI))) })
      },
      focus: 0.13, look: [0.05, 0.45, 0], photo: 5,
    })

    // Two more waterfalls, because there are always two more.
    for (const [a, b] of [[[-3.4, -1.2], [-3.1, 0.6]], [[6.7, -3.6], [5.7, -3.1]]] as [P2, P2][]) falls(kit, root, a, b, height, 0.045)
  },
})
