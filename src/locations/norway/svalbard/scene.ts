import * as T from 'three'
import { defineScene } from '@/core/types'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { bearSign, polarBear } from './animals'
import place from './location'

type At = [t: number, x: number, z: number, face?: number]

export default defineScene(place, {
  // Seen from the north, as if from the Pole: the fjords open this way, the mountains stand behind the town, and the door of
  // the seed vault faces us. So the scene is built with north towards the camera (+z), west to the right.
  north: 180,
  view: { yaw: 8, pitch: 38, distance: 50, target: [0, 0.4, 0.5], portrait: { yaw: 6, pitch: 47, distance: 52, target: [0, 0, -2.4] } },
  sky: { day: ['#6aaed8', '#f7e2d6'], night: ['#050a22', '#1d4560'] },
  air: ['gale', 'lapping'],
  nearby: { bear: 'bear', walrus: 'walrus', reindeer: 'bells', glacier: 'glacier', cableway: 'gondola', svalsat: 'satellite', airship: 'plane', vault: 'hum', nyalesund: 'huskies' },
  build({ kit, root, sound, sparks, secret, act, every, night }) {
    const R = 18.6, G = 0.3
    kit.island(root, { r: R, top: kit.water('#2b6f94', '#8fd3e0'), soil: '#2f6f8f', rock: '#6d7480' })
    const snow = '#f1f6f9', tundra = '#b3a878', moss = '#94a06a', stone = '#c3beb6'
    // The whole archipelago, from its real coastline, with Longyearbyen as the centre. Distances shrink the farther out you get
    // (as the 0.4th power of the kilometres), so there is room for the town. Directions are true.
    const TX = 3, TZ = -2, HOME = [78.22, 15.65]
    const spot = (lat: number, lon: number): [number, number] => {
      const east = (lon - HOME[1]) * 111.32 * Math.cos((lat * Math.PI) / 180), north = (lat - HOME[0]) * 110.57, km = Math.hypot(east, north) || 1e-6, k = 1.95 * km ** (0.4 - 1)
      return [TX - east * k, TZ + north * k]
    }
    // [latitude, longitude], and in between a few plain [x, z] where a fjord had to be wide enough for a ship: Grønfjorden by
    // Barentsburg, Adventfjorden by Longyearbyen, Billefjorden by Pyramiden, Kongsfjorden by Ny-Ålesund.
    const coast = (points: number[][]) => points.map(([a, b]): [number, number] => (a > 70 ? spot(a, b) : [a, b]))
    const lands = [
      coast([[78.64, 20.21], [78.6, 20.03], [78.61, 19.68], [78.51, 19.68], [78.47, 18.99], [78.23, 19.09], [78.18, 18.92], [78.1, 19.1], [78.03, 18.81], [78.06, 18.58], [78.05, 18.49], [77.77, 18.46], [77.49, 18.24], [77.5, 17.75], [77.05, 17.34], [77.06, 17.1], [76.98, 17.33], [76.79, 16.92], [76.7, 17.19], [76.57, 16.81], [76.57, 16.34], [76.71, 16.28], [76.88, 15.5], [77, 16.53], [76.99, 16.24], [77.09, 16.03], [77.07, 15.86], [77.01, 15.89], [77.01, 15.35], [77.13, 15.04], [77.18, 14.45], [77.3, 14.14], [77.53, 13.91], [77.59, 14.44], [77.49, 14.58], [77.57, 15.04], [77.53, 15.85], [77.44, 16.22], [77.49, 16.27], [77.51, 16.03], [77.58, 15.85], [77.62, 14.87], [77.66, 14.74], [77.75, 15.86], [77.81, 16.87], [77.77, 17.11], [77.8, 17.08], [77.82, 16.88], [77.88, 16.79], [77.9, 16.99], [77.94, 17.01], [77.87, 16.68], [77.85, 16.23], [77.84, 15.78], [77.88, 15.6], [77.86, 15.31], [77.79, 15.09], [77.79, 14.57], [77.76, 14.6], [77.78, 14.18], [77.72, 13.96], [77.73, 13.77], [12.4, -9], [13.8, -7.2], [13.9, -5], [13, -4.7], [12.8, -7.4], [12.2, -7.4], [12.2, -3.9], [11, -3.2], [10.4, -2.7], [10.6, -0.8], [10.2, 0.5], [9, 1], [7.9, 0.7], [7.3, -0.6], [6.6, -0.95], [5.1, -0.8], [3.4, -0.35], [1, -0.3], [-1.8, -0.7], [-2.8, -0.5], [-2, 0.6], [0, 1.2], [2, 1.7], [3.2, 2.3], [78.34, 15.8], [78.36, 16.09], [78.34, 16.3], [78.35, 16.94], [78.43, 17.3], [78.45, 17.26], [78.38, 16.85], [78.45, 16.57], [78.43, 16.41], [78.45, 16.33], [78.48, 16.43], [-2.5, 5.4], [-3.3, 7], [-2.9, 8.6], [-0.6, 9.6], [2, 9.8], [2.9, 9.1], [1.6, 7.6], [0.2, 6.6], [-0.4, 6], [0, 5.2], [78.48, 15.34], [78.52, 15.1], [78.6, 14.98], [78.64, 14.8], [78.73, 14.82], [78.68, 14.45], [78.65, 14.55], [78.55, 14.59], [78.5, 14.38], [78.46, 14.48], [78.46, 14.6], [78.44, 14.68], [78.39, 14.73], [78.37, 14.4], [78.39, 14.29], [78.24, 14.07], [78.29, 14.1], [78.28, 14.02], [78.29, 13.98], [78.23, 13.94], [78.27, 13.75], [78.21, 13.85], [78.23, 13.15], [78.2, 13.01], [78.22, 12.96], [78.35, 12.89], [78.4, 12.57], [78.49, 12.36], [78.51, 13], [78.55, 13.15], [78.54, 12.43], [78.6, 12.35], [78.61, 12.02], [78.64, 11.88], [78.75, 11.64], [13.2, 3.4], [13.3, 5.6], [12.7, 7], [11, 7.3], [9.6, 7.6], [9.7, 8.2], [11.4, 8], [12.4, 8.2], [79.01, 12.08], [79.07, 11.68], [79.3, 12.12], [79.23, 11.85], [79.32, 11.69], [79.31, 11.59], [79.17, 11.7], [79.1, 11.23], [79.56, 10.71], [79.6, 11.7], [79.62, 12.2], [79.81, 12.5], [79.75, 12.54], [79.88, 13.84], [79.74, 13.9], [79.69, 13.01], [79.57, 12.45], [79.59, 13.48], [79.47, 13.26], [79.49, 13.58], [79.39, 13.88], [79.28, 13.92], [79.27, 14.07], [79.34, 14.16], [79.54, 13.88], [79.62, 14.28], [79.81, 14.55], [79.61, 15.28], [79.33, 15.5], [79.22, 15.79], [79.11, 15.68], [79.16, 15.88], [79.25, 16.2], [79.31, 15.96], [79.56, 15.92], [79.77, 15.64], [79.88, 15.72], [79.87, 16.14], [79.95, 15.96], [80.07, 16.3], [79.87, 16.85], [79.96, 16.97], [79.95, 17.27], [79.73, 18.1], [79.55, 17.59], [79.49, 17.78], [79.37, 17.65], [79.4, 17.88], [79.59, 18.11], [79.63, 18.35], [79.44, 18.88], [79.32, 18.88], [79.26, 18.59], [79.16, 18.95], [79.15, 19.84], [79.01, 19.91], [78.85, 21.54], [78.66, 21.38], [78.64, 21.04], [78.69, 20.69], [78.63, 20.6], [78.64, 20.21]]), // Spitsbergen
      coast([[80.07, 27.17], [79.87, 27.21], [79.63, 25.82], [79.44, 25.83], [79.34, 25.18], [79.38, 24.92], [79.31, 24.29], [79.19, 24.05], [79.22, 22.93], [79.42, 22.89], [79.38, 20.82], [79.46, 20.73], [79.57, 19.66], [79.64, 19.82], [79.65, 20.21], [79.57, 21.16], [79.69, 20.48], [79.71, 21.86], [79.75, 21.89], [79.77, 22.28], [79.81, 22.29], [79.79, 20.17], [79.72, 18.78], [79.91, 18.11], [79.96, 18.66], [80.01, 18.67], [79.97, 18.79], [80.06, 18.93], [80.05, 18.21], [80.14, 17.78], [80.19, 18.01], [80.2, 18.86], [80.08, 19.27], [80.15, 19.59], [80.36, 19.04], [80.22, 19.85], [80.39, 19.91], [80.41, 19.47], [80.51, 19.66], [80.32, 20.8], [80.21, 20.85], [80.27, 21.85], [80.13, 21.6], [79.98, 22.28], [80.3, 22.58], [80.37, 22.33], [80.43, 22.39], [80.43, 22.68], [80.33, 22.75], [80.52, 22.83], [80.43, 23.36], [80.11, 23.19], [80.19, 23.23], [80.18, 23.81], [80.31, 23.77], [80.29, 24.33], [80.38, 24.26], [80.07, 27.17]]), // Nordaustlandet
      coast([[77.83, 24.42], [77.52, 23.92], [77.26, 23.23], [77.26, 22.43], [77.56, 22.78], [77.51, 22.58], [77.58, 22.45], [77.5, 22.19], [77.44, 20.92], [77.57, 20.87], [77.61, 21.22], [77.92, 21.66], [78.1, 20.88], [78.21, 21.7], [78.2, 22.4], [78.26, 22.97], [78.16, 23.47], [77.99, 23.12], [77.87, 23.61], [77.85, 23.94], [77.91, 24.31], [77.83, 24.42]]), // Edgeøya
      coast([[78.22, 21.03], [78.23, 20.8], [78.19, 20.65], [78.39, 20.66], [78.48, 20.15], [78.56, 20.87], [78.54, 21.02], [78.63, 21.3], [78.57, 21.5], [78.6, 21.81], [78.56, 21.94], [78.6, 22.08], [78.27, 22.27], [78.2, 21.06], [78.22, 21.03]]), // Barentsøya
      coast([[78.24, 12.14], [78.2, 12.16], [78.23, 11.89], [78.45, 11.35], [78.44, 11.12], [78.86, 10.55], [78.91, 10.52], [78.88, 10.85], [78.53, 11.26], [78.55, 11.45], [78.48, 11.57], [78.45, 11.87], [78.24, 12.14]]), // Prins Karls Forland
    ]
    const ashore = (x: number, z: number) => lands.some((poly) => poly.reduce((n, [a, b], i) => { const [c, d] = poly[(i + 1) % poly.length]; return b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a ? !n : n }, false))
    for (const land of lands) { kit.area(root, snow, land, { h: G, soft: false }); kit.path(root, '#cfe0e8', land, 0.22, { y: 0.03, closed: true }) }
    // Bare ground, where the wind has taken the snow.
    for (const [x, z, w, d] of [[-2.1, -2.6, 1.7, 0.95], [0.9, -4.2, 2.7, 1.5], [7.6, -0.7, 1.7, 0.8], [11, -4.8, 1.1, 0.8], [11, 5.4, 1.5, 1.2]]) kit.area(root, tundra, [[x - w, z], [x - w * 0.5, z - d], [x + w * 0.6, z - d * 0.9], [x + w, z + d * 0.1], [x + w * 0.4, z + d], [x - w * 0.6, z + d * 0.8]], { y: G, h: 0.012 })
    // Longyearelva, down the valley between the old town on the west bank and the new one on the east.
    kit.path(root, kit.water('#7fb6cf', '#d5eef5'), [[6, -9.6], [4.7, -7.6], [4.2, -5.2], [3.9, -3], [4, -0.7]], 0.3, { y: G + 0.016 })
    // Ny-Ålesund on its peninsula in the north-west, and the whalers' island, Amsterdamøya, in the far corner.
    const NX = 11.2, NZ = 5.1, WX = 10.2, WZ = 12.4
    { const x = WX, z = WZ, r = 2.2, shape = (k: number): [number, number][] => [[x - r * k, z - 0.1], [x - r * 0.5 * k, z - r * 0.75 * k], [x + r * 0.6 * k, z - r * 0.7 * k], [x + r * k, z + 0.1], [x + r * 0.45 * k, z + r * 0.72 * k], [x - r * 0.6 * k, z + r * 0.66 * k]]
      kit.area(root, '#c9bfa9', shape(1), { h: 0.16 }); kit.area(root, '#ddd3bd', shape(0.88), { h: 0.22 }) }

    // ---------- mountains: old sea floor in layers, cut flat on top ----------
    const heights: ((x: number, z: number) => number)[] = []
    const rocks = ['#8c8079', '#a39488', '#77706f', '#94877d'].map((c) => new T.Color(c)), white = new T.Color('#f6fafc'), blue = new T.Color('#d3e2ec')
    function mesa(x: number, z: number, r: number, h: number, flat: number, seed: number, layers = 9) {
      const rings = 24, seg = 90, gullies = Math.round(r * 4.2)
      const gully = (a: number) => Math.abs(Math.sin((a * gullies) / 2 + seed + 0.5 * Math.sin(a * 3 + seed)))
      const y = (k: number, a: number) => {
        const reach = 1 + 0.13 * Math.sin(a * 2 + seed) + 0.07 * Math.sin(a * 5 + seed * 3), s = part(k * reach, flat, 1)
        return s === 0 ? h * (1 + 0.02 * Math.sin(a * 4 + k * 9)) : h * (1 - s) ** 1.2 * (1 - 0.24 * (1 - gully(a)) * Math.sin(Math.PI * Math.sqrt(s)))
      }
      const height = (px: number, pz: number) => { const k = Math.hypot(px - x, pz - z) / r; return k < 1 ? y(k, Math.atan2(pz - z, px - x)) : 0 }
      heights.push(height)
      const at = (i: number, j: number) => {
        const a = ((j % seg) / seg) * TAU, k = i / rings, out = [x + Math.cos(a) * k * r, G + y(k, a) - (i === rings ? 0.1 : 0.01), z + Math.sin(a) * k * r], d = Math.hypot(out[0], out[2])
        if (d > R - 0.06) { out[0] *= (R - 0.06) / d; out[2] *= (R - 0.06) / d }
        return out
      }
      const pos: number[] = [], col: number[] = [], c = new T.Color()
      for (let i = 0; i < rings; i++) for (let j = 0; j < seg; j++) {
        const q = [at(i, j), at(i, j + 1), at(i + 1, j), at(i + 1, j + 1)]
        for (const tri of i ? [[0, 1, 2], [1, 3, 2]] : [[0, 3, 2]]) {
          const v = (q[tri[0]][1] + q[tri[1]][1] + q[tri[2]][1]) / 3 - G, k = v / h, band = Math.floor(k * layers + 0.25 * dice(j, 3)), a = ((j + 0.5) / seg) * TAU
          if (k > 0.965) c.copy(white)
          else if (gully(a) < 0.17 || v < 0.2 + 0.2 * dice(j, i)) c.copy(blue)
          else if (band % 2) c.copy(white).lerp(blue, dice(j, i) * 0.6)
          else c.copy(rocks[(band / 2 + seed) % 4 | 0])
          c.multiplyScalar(0.95 + 0.08 * dice(i, j))
          for (const n of tri) { pos.push(...q[n]); col.push(c.r, c.g, c.b) }
        }
      }
      kit.mesh(root, kit.colored(pos, col), '#ffffff')
      return height
    }
    mesa(0.2, -9.7, 3.6, 3, 0.45, 2) // Gruvefjellet, east of the valley
    mesa(9, -8.7, 2.8, 2.5, 0.5, 5) // Platåberget, west of it
    mesa(4.7, -11.6, 2.3, 2.4, 0.4, 1, 8) // Sarkofagen, at the top of the valley
    mesa(5.3, 6.7, 2.1, 2.5, 0.07, 3, 12) // Pyramiden, "the pyramid"
    mesa(-11.7, -5.4, 1.5, 0.8, 0.6, 4, 4)
    const icy = ['#dfe9f0', '#e6eef2', '#b9aea5', '#e9f1f5', '#f5f9fb', '#f8fbfd'], alps = ['#d3e2ec', '#8c8079', '#94877d', '#f6fafc']
    const range = [[3.8, -15.6, 1.6, 2.1, 3, 2], [0.6, -14.2, 1.7, 1.5, 6, 2], [-5.3, -7.4, 1.9, 1, 8, 1], [-4.6, 2.6, 2, 1, 4, 1], [-5.4, 6.6, 1.9, 1.5, 9, 2], [-10.2, 0.4, 0.9, 0.4, 5, 1], [8.6, 9.2, 1.4, 1.5, 7, 2], [6.3, 10.6, 1.2, 1, 2, 2], [1.6, 12.4, 1, 0.7, 1, 2], [-3.9, 10.9, 1, 0.6, 3, 1], [8.7, 4, 1.3, 1.2, 5, 2]]
    for (const [x, z, r, h, seed, peak] of range) kit.hill(kit.group(root, 0, G - 0.01, 0), x, z, r, h, { colors: peak > 1 ? alps : icy, seed, peak })
    // The slopes behind the town, high enough to see over the roofs.
    for (const [x, z, seed] of [[2.2, -6.9, 2], [8.3, -6.2, 4]]) heights.push(kit.hill(kit.group(root, 0, G - 0.01, 0), x, z, 2.2, 1.25, { colors: ['#dfe9f0', '#e9f1f5', '#f4f9fc'], rough: 0.05, seed }))
    // And all the other peaks. Spitsbergen means "pointed mountains", and Willem Barentsz was not exaggerating.
    const lots = [[2.6, -2.7, 7.6], [-5, -2.6, 2.9], [10.4, -2.8, 3.4], [2.2, 6.4, 2.6], [-8, 11.4, 3.5], [11.2, 5.4, 2.3], [WX, WZ, 2.3], [5.3, 6.7, 2.2], [7.8, 4, 1.9]], ranges: [number, number, number][] = []
    for (let i = 0; i < 420 && ranges.length < 34; i++) {
      const x = -13 + 27 * dice(i, 61), z = -16 + 29 * dice(i, 62), r = 0.55 + 0.45 * dice(i, 63)
      if (Math.max(...heights.map((f) => f(x, z))) > 0.02 || !Array.from({ length: 8 }, (_, k) => (k / 8) * TAU).every((a) => ashore(x + Math.cos(a) * r * 0.85, z + Math.sin(a) * r * 0.85))) continue
      if (lots.some(([a, b, d]) => Math.hypot(x - a, z - b) < d + r * 0.7) || ranges.some(([a, b, d]) => Math.hypot(x - a, z - b) < (d + r) * 0.62) || range.some(([a, b, d]) => Math.hypot(x - a, z - b) < d * 0.8 + r * 0.6)) continue
      ranges.push([x, z, r]); kit.hill(kit.group(root, 0, G - 0.01, 0), x, z, r, r * (0.8 + 0.7 * dice(i, 64)), { colors: alps, seed: i, peak: 2 })
    }
    const up = (x: number, z: number) => G + Math.max(...heights.map((f) => f(x, z)))

    // A trapper's hut on the empty land across the fjord, with the tracks of the last visitor.
    for (const [x, z, a, tracks] of [[-1.7, 1.5, 0.5, [[-1.9, 1.95], [-2.7, 1.7], [-3.6, 0.9], [-4.4, -0.6], [-4.2, -1.8]]], [-7.8, 5.9, -0.3, [[-7.7, 6.4], [-7.5, 6.8], [-7.5, 7.1], [-7.65, 7.5]]]] as [number, number, number, [number, number][]][]) {
      const g = kit.group(root, x, up(x, z), z); g.rotation.y = a
      kit.house(g, '#6f5744', 0, 0, { w: 0.4, d: 0.5, h: 0.24, roof: '#eef4f8', pitch: 0.5 }); kit.box(g, '#b98d5e', 0.09, 0.14, 0.36, -0.27, 0, 0); kit.rod(g, '#7a5a42', [0.42, 0, 0.1], [0.42, 0.5, 0.1], 0.014); kit.rod(g, '#7a5a42', [0.42, 0.46, -0.12], [0.42, 0.46, 0.32], 0.012)
      for (const s of [-0.05, 0.05]) kit.path(root, '#c3d6e2', tracks.map(([u, w]): [number, number] => [u + s, w + s]), 0.035, { y: G + 0.012 })
    }

    // ---------- the fjord ----------
    const floe = (p: T.Object3D, r: number, x = 0, z = 0) => { kit.disk(p, '#bfe0ec', r, 0.05, x, -0.02, z, r, 9).rotation.y = x; kit.disk(p, '#f7fbfd', r * 0.95, 0.06, x, 0.03, z, r * 0.88, 9).rotation.y = x }
    for (let i = 0; i < 95; i++) {
      const x = -17.5 + 35 * dice(i, 51), z = -17.5 + 35 * dice(i, 52), r = 0.2 + 0.32 * dice(i, 53)
      const keep = [[5.4, 2.2, 2.7], [4.4, 15.6, 2.8], [WX, WZ, 2.4], [-8.2, 14.6, 2.7], [6, 0.4, 1.7], [0.6, 8.6, 2.6], [14.6, 9, 1.6]].every(([a, b, d]) => Math.hypot(x - a, z - b) > d + r)
      if (keep && Math.hypot(x, z) < R - r - 0.2 && ![[0, 0], [r + 0.15, 0], [-r - 0.15, 0], [0, r + 0.15], [0, -r - 0.15]].some(([a, b]) => ashore(x + a, z + b))) floe(root, r, x, z)
    }
    for (const [x, z, r] of [[-6.4, -6.4, 0.5], [6.4, 3.3, 0.35], [-4.6, 15.8, 0.45]]) { const m = kit.cone(root, '#cfeaf5', r, r * 1.9, x, -0.05, z, 5); m.rotation.z = 0.14; kit.cone(root, '#f4fbfe', r * 0.6, r * 1.1, x + r * 0.55, -0.05, z + 0.12, 5) }

    // ---------- small helpers ----------
    const show = (g: T.Object3D, k: number, full = 1) => { g.visible = k > 0.01; g.scale.setScalar(Math.max(0.01, k * full)) }
    type Dress = { trousers?: string; hair?: string; hat?: string; skin?: string }
    /** A simple body in one piece, so that a crowd stays cheap. */
    const doll = (p: T.Object3D, coat: string, { trousers = '#3a4660', hair = '#6d4630', hat, skin = '#f0c09a' }: Dress = {}, size = 1) => {
      const g = kit.live(p); g.scale.setScalar(size)
      for (const s of [-1, 1]) kit.box(g, trousers, 0.065, 0.18, 0.08, s * 0.045, 0, 0)
      kit.lathe(g, coat, [[0, 0], [0.105, 0], [0.1, 0.09], [0.075, 0.19], [0, 0.22]], 0, 0.14, 0, 10)
      kit.ball(g, skin, 0.09, 0, 0.43, 0)
      if (hat) { kit.ball(g, hat, 0.096, 0, 0.462, -0.012, 0.078); kit.ball(g, '#ffffff', 0.028, 0, 0.545, 0) } else kit.ball(g, hair, 0.093, 0, 0.455, -0.022, 0.078)
      for (const s of [-1, 1]) { kit.ball(g, '#241d2b', 0.012, s * 0.034, 0.435, 0.084); kit.rod(g, coat, [s * 0.08, 0.32, 0], [s * 0.115, 0.2, 0.04], 0.028) }
      return g
    }
    /** Walks a list of [second, x, z, which way to face while standing there]. Returns whether it is moving. */
    const go = (g: T.Object3D, t: number, way: At[], nose = 0) => {
      let i = 0
      while (i < way.length - 1 && t >= way[i + 1][0]) i++
      const a = way[i], b = way[i + 1], moved = b && (a[1] !== b[1] || a[2] !== b[2])
      const k = moved ? part(t, a[0], b[0]) : 0
      g.position.x = moved ? lerp(a[1], b[1], k) : a[1]
      g.position.z = moved ? lerp(a[2], b[2], k) : a[2]
      if (moved) g.rotation.y = Math.atan2(b[1] - a[1], b[2] - a[2]) + nose
      else if (a[3] !== undefined) g.rotation.y = a[3] + nose
      return !!moved && k > 0 && k < 1
    }
    const FROM_X = -Math.PI / 2 // for animals, which look along +x
    const puff = (at: [number, number, number], n = 12) => sparks.burst(at, { n, colors: ['#ffffff', '#e3edf3'], up: 0.9, speed: 0.8, gravity: 1.6, size: 0.06, life: 0.9 })
    const steps = (from: number, to: number): [number, () => void][] => Array.from({ length: Math.floor((to - from) / 0.35) }, (_, i) => [from + i * 0.35, () => sound.hiss({ from: 1800, to: 900, dur: 0.09, vol: 0.05 })])

    // ---------- the bear sign ----------
    const bearSpot = kit.live(root, -2.2, G, -2.8), sx = -2.2, sz = -2.8
    const post = kit.group(bearSpot); post.scale.setScalar(1.45); bearSign(kit, post)
    kit.ball(bearSpot, '#ffffff', 0.3, 0, 0, 0, 0.07, 0.24)
    kit.ball(bearSpot, '#ffffff', 0.62, 1.45, 0, -0.62, 0.4, 0.36); kit.ball(bearSpot, '#eef4f8', 0.4, 1, 0, -0.55, 0.24, 0.28)
    const bear = polarBear(kit, bearSpot, 1.4, 0, -1.05, { size: 1.2 })
    const hiker = kit.person(bearSpot, 0, 0, 0, { coat: '#e8722e', hat: '#2f5d8c', size: 1.35 })
    kit.box(hiker.g, '#3f6b4f', 0.16, 0.2, 0.1, 0, 0.16, -0.12); kit.rod(hiker.g, '#4a3527', [0.11, 0.1, -0.17], [-0.06, 0.5, -0.17], 0.014)
    const camera = kit.live(hiker.g, 0, 0.42, 0.13); kit.box(camera, '#24242c', 0.12, 0.07, 0.05); kit.disk(camera, '#8fc3d8', 0.026, 0.03, 0, 0.035, 0.02).rotation.x = Math.PI / 2
    const flare = kit.live(bearSpot); kit.ball(flare, kit.lit('#ff4a3a'), 0.09); kit.halo(flare, '#ff3b2a', 1.5, 0, 0, 0, { always: true, strength: 0.6 })
    secret('bear', bearSpot, {
      seconds: 10.5, solo: true, // needs the same spot as the reindeer
      cues: [...steps(0.1, 1.2), [1.9, () => sound.note(96, { dur: 0.05, voice: 'wood' })], [4.1, () => sound.note(96, { dur: 0.05, voice: 'wood' })], [4.9, () => sound.glide(500, 1300, { dur: 0.25 })], [6.1, () => { sound.hiss({ from: 700, to: 3000, dur: 0.7, vol: 0.18 }); sound.glide(400, 1800, { dur: 0.7, vol: 0.06 }) }], [6.9, () => { sound.hiss({ from: 300, to: 90, dur: 0.6, vol: 0.4 }); sparks.burst([sx - 0.9, G + 2.9, sz + 0.5], { n: 40, colors: ['#ff4a3a', '#ffb08a', '#fff1d8'], up: 1, speed: 1.9, gravity: 1.4 }) }], [7.5, () => sound.glide(150, 85, { dur: 0.9, type: 'sawtooth', vol: 0.07 })]],
      play(t) {
        hiker.g.visible = t > 0 && t < 10.3
        // In from the left, a picture of the sign, then a look at who is standing beside it.
        const walking = go(hiker.g, t, [[0, -2.1, 1.2], [1.3, -0.55, 1.15, 2.75]])
        if (t >= 1.3) hiker.g.rotation.y = lerp(2.75, 2.2, ramp(t, 3.3, 3.7))
        const back = ramp(t, 5.2, 6), off = ramp(t, 8.6, 10.2)
        if (t > 5) { hiker.g.position.x = lerp(-0.55, -1.15, back); hiker.g.position.z = lerp(1.15, 1.35, back) }
        if (off > 0) { hiker.g.position.x = lerp(-1.15, -2.2, off); hiker.g.rotation.y = -Math.PI / 2 }
        hiker.g.position.y = 0.16 * hop(t, 4.85, 5.1)
        hiker.walk(t * 11, walking || (back > 0 && back < 1) || off > 0 ? 0.6 : 0)
        const snap = hold(t, 1.4, 1.7, 4.5, 4.8), shoot = hold(t, 5.9, 6.1, 7, 7.4)
        if (snap > 0) hiker.armL.rotation.x = hiker.armR.rotation.x = -2.1 * snap
        if (shoot > 0) hiker.armR.rotation.x = -2.9 * shoot
        camera.visible = snap > 0.3
        camera.scale.setScalar(1 + 0.6 * (hop(t, 1.85, 2) + hop(t, 4.05, 4.2)))
        const moving = go(bear.g, t, [[0, 1.4, -1.05, 0.5], [2, 1.4, -1.05], [2.5, 1.95, -0.6], [3.4, 0.72, 0.35, 0.62], [7.8, 0.72, 0.35], [9, 2.1, -0.5], [9.7, 1.4, -1.05, 0.5]], FROM_X)
        bear.walk(t * 9, moving ? 0.5 : 0)
        const peek = t === 0 ? 0 : 1 - hold(t, 0.4, 1.8, 9.9, 10.4)
        bear.body.position.y = 0.32
        bear.g.position.y = -0.02 * peek
        bear.head.rotation.z = 0.35 * hold(t, 6.7, 7, 7.5, 7.8); bear.head.rotation.y = 0.35 * hold(t, 3.6, 3.9, 6.4, 6.7)
        const fly = part(t, 6.1, 6.9), fall = part(t, 6.9, 9.6)
        flare.visible = t > 6.1 && t < 9.6
        flare.position.set(-0.95 + 0.1 * fly, fall > 0 ? lerp(2.9, 1.7, fall) : lerp(0.75, 2.9, fly), lerp(1.3, 0.5, fly))
        flare.scale.setScalar(Math.max(0.01, 1.2 - fall))
      },
      idle(t) { bear.g.position.y = -0.1 + 0.14 * Math.sin(t * 1.1); bear.head.rotation.y = 0.5 * Math.sin(t * 0.7) },
      focus: 0.244, look: [0.1, 0.95, 0.2], photo: 4.3,
    })

    // ---------- walruses: off Moffen, their sandbank in the far north ----------
    const wx = 4.4, wz = 15.5, haul = kit.live(root, wx, 0, wz), ice = kit.live(haul)
    kit.disk(ice, '#a9d6e6', 1.12, 0.12, 0, -0.08, 0, 1.2, 11); kit.disk(ice, '#f7fbfd', 1.2, 0.09, 0, 0.04, 0, 1.12, 11)
    const walrus = (size: number, color: string) => {
      const g = kit.live(ice); g.scale.setScalar(size)
      kit.ball(g, color, 0.4, 0, 0.19, 0, 0.2, 0.23); kit.ball(g, color, 0.22, 0.24, 0.3, 0, 0.24, 0.2); kit.ball(g, color, 0.14, -0.4, 0.1, 0, 0.08, 0.16)
      kit.ball(g, color, 0.14, 0.38, 0.47, 0, 0.13, 0.135); kit.ball(g, '#d9b79c', 0.085, 0.49, 0.43, 0, 0.07, 0.105); kit.ball(g, '#2b2024', 0.028, 0.56, 0.475, 0)
      for (const s of [-1, 1]) { kit.rod(g, '#fffaf0', [0.53, 0.4, s * 0.05], [0.58, 0.14, s * 0.075], 0.021); kit.ball(g, '#241d22', 0.018, 0.47, 0.54, s * 0.075); kit.ball(g, color, 0.15, 0.2, 0.05, s * 0.25, 0.04, 0.09) }
      return g
    }
    const heap: [size: number, x: number, z: number, turn: number, from: number, color: string][] = [[1.05, -0.25, -0.35, -0.7, 0, '#8d6250'], [0.95, 0.35, 0.35, -0.95, 0.5, '#a0705a'], [1, -0.6, 0.35, -1.9, 1.7, '#7f5848'], [0.9, 0.7, -0.35, -0.3, 2.9, '#96674f'], [0.5, 0.05, 0.85, -1.3, 4.5, '#6b4a40']]
    const herd = heap.map(([size, , , , , color]) => walrus(size, color))
    const grunt = (low: number) => { sound.glide(low, low * 0.6, { dur: 0.45, type: 'sawtooth', vol: 0.09 }); sound.hiss({ from: 500, to: 250, dur: 0.4, vol: 0.12 }) }
    const splash = (x: number, z: number, n = 26) => { sound.hiss({ from: 1500, to: 250, dur: 0.6, vol: 0.2 }); sparks.burst([wx + x, 0.1, wz + z], { n, colors: ['#ffffff', '#bfe6f2', '#8fd3e0'], up: 1.9, speed: 1.1 }) }
    secret('walrus', haul, {
      seconds: 9,
      cues: [...heap.slice(1).flatMap(([size, x, z, , from]): [number, () => void][] => [[from, () => splash(x * 2.1, z * 2.1, 16)], [from + 0.55, () => grunt(size > 0.6 ? 120 - from * 8 : 420)]]), [5.8, () => sound.glide(160, 60, { dur: 0.8, vol: 0.12 })], [6.35, () => { splash(0.9, 0.7, 60); splash(-0.5, 0.9, 40) }], [7.6, () => grunt(110)]],
      play(t) {
        const tip = hold(t, 5.6, 6.3, 6.9, 7.6), here = herd.filter((_, i) => i && t > heap[i][4] + 0.8).length
        ice.position.y = t > 6.8 ? 0 : -0.035 * here + 0.05 * boing(t, 5.2, 12, 3)
        ice.rotation.set(0.62 * tip, 0, -0.12 * tip)
        herd.forEach((g, i) => {
          const [, x, z, turn, from] = heap[i], k = i ? ramp(t, from, from + 1) : 1, slide = part(t, 6, 6.6)
          g.visible = (i === 0 || t > from) && !(slide === 1 && (i > 0 || t < 7.4))
          const far = i ? lerp(2.1, 1, k) : 1
          g.position.set(x * far, 0.13 + (1 - k) * -0.45 + 0.18 * hop(t, from + 0.45, from + 1) * (i ? 1 : 0), z * far + slide * (2.1 - z))
          g.rotation.set(0, turn + (i && k < 1 ? Math.PI : 0) * (1 - k), 0.05 * Math.sin(t * 3 + i) * (t > 0 ? 1 : 0))
          if (slide > 0) g.position.y -= slide * 0.25
          if (i === 0 && t >= 7.4) { const r = ramp(t, 7.4, 8.4); g.position.set(x, lerp(-0.4, 0.13, r) + 0.2 * hop(t, 7.7, 8.4), lerp(1.6, z, r)) }
        })
      },
      idle(t) { ice.position.y = 0.015 * Math.sin(t * 1.2); herd[0].rotation.z = 0.05 * Math.sin(t * 1.6) },
      focus: 0.185, look: [0, 0.35, 0.1], photo: 5,
    })

    // ---------- the reindeer ----------
    const rx = -4.6, rz = -1.3, meadow = kit.live(root, rx, G, rz)
    kit.area(meadow, moss, [[-1.1, -0.1], [-0.4, -0.6], [0.7, -0.6], [1.15, 0], [0.6, 0.6], [-0.6, 0.6]], { h: 0.03 })
    const cover = kit.live(meadow, 0, 0.03, 0); kit.disk(cover, '#ffffff', 0.98, 0.05, 0, 0, 0, 0.85, 16)
    const flowers = Array.from({ length: 9 }, (_, i) => { const f = kit.live(meadow, -0.85 + i * 0.21, 0.03, 0.42 - 0.2 * (i % 2)); kit.rod(f, '#6f8a4c', [0, 0, 0], [0, 0.13, 0], 0.012); kit.ball(f, ['#e873a8', '#ffd24a', '#ffffff'][i % 3], 0.045, 0, 0.14, 0, 0.032); return f })
    const deer = (p: T.Object3D) => {
      const g = kit.live(p), coat = '#cdbfa8', pale = '#efe6d6', body = kit.live(g, 0, 0.3, 0)
      kit.ball(body, coat, 0.25, 0, 0, 0, 0.15, 0.145); kit.ball(body, pale, 0.12, -0.17, 0.02, 0, 0.11)
      const head = kit.live(g, 0.24, 0.38, 0)
      kit.rod(head, pale, [-0.08, -0.05, 0], [0.04, 0.05, 0], 0.075); kit.ball(head, coat, 0.095, 0.08, 0.06, 0, 0.075, 0.07); kit.ball(head, '#4a3a36', 0.034, 0.165, 0.045, 0)
      for (const s of [-1, 1]) { kit.ball(head, '#1f1a22', 0.013, 0.12, 0.09, s * 0.055); kit.tube(head, '#a98862', [[0.03, 0.11, s * 0.03], [-0.06, 0.24, s * 0.12], [0.02, 0.38, s * 0.15]], 0.016); kit.rod(head, '#a98862', [-0.05, 0.23, s * 0.11], [0.07, 0.31, s * 0.09], 0.012) }
      const legs = [[-0.14, -1], [-0.14, 1], [0.13, -1], [0.13, 1]].map(([x, s]) => { const l = kit.live(g, x, 0.2, s * 0.07); kit.box(l, coat, 0.055, 0.2, 0.055, 0, -0.2, 0); kit.box(l, '#2e2226', 0.07, 0.04, 0.07, 0.008, -0.2, 0); return l })
      return { g, body, head, legs, walk(k: number, m = 0.5) { legs.forEach((l, i) => (l.rotation.z = Math.sin(k + (i === 0 || i === 3 ? 0 : Math.PI)) * m)) } }
    }
    const rudi = deer(meadow); rudi.g.scale.setScalar(1.7)
    const munch = (i: number) => 0.7 + i * 0.42
    secret('reindeer', meadow, {
      seconds: 10,
      cues: [...flowers.map((_, i): [number, () => void] => [munch(i), () => { sound.hiss({ from: 2200, to: 900, dur: 0.12, vol: 0.12 }); sound.note(50 + i, { voice: 'wood', dur: 0.12, vol: 0.14 }) }]), [4.8, () => sound.glide(200, 70, { dur: 0.6, vol: 0.1 })], [5.5, () => sound.hiss({ from: 400, to: 900, dur: 2.4, vol: 0.12 })], ...[5.5, 6, 6.5, 7].map((s): [number, () => void] => [s, () => sparks.burst([rx, G + 1.9, rz], { n: 34, colors: ['#ffffff'], up: -0.2, speed: 1, gravity: 1.1, spread: 0.9, life: 1.7, size: 0.045 })]), [9.1, () => sound.tune('72:.5 76:.5 79', { bpm: 240, voice: 'glass' })]],
      play(t) {
        const eaten = flowers.reduce((n, _, i) => n + ramp(t, munch(i), munch(i) + 0.2), 0) / flowers.length, winter = ramp(t, 6, 8.6), fat = 1 + eaten * 0.95 * (1 - winter)
        const x = lerp(-0.45, 0.55, part(t, 0.6, 4.4)) , home = ramp(t, 8.9, 9.8)
        rudi.g.position.set(lerp(x, -0.45, home), 0.03 + 0.1 * eaten * (1 - winter) + 0.02 * boing(t, 4.8, 30, 4), -0.15)
        rudi.g.rotation.y = -0.35
        rudi.body.scale.set(1 + (fat - 1) * 0.45, fat, fat)
        rudi.body.position.y = 0.3 + (fat - 1) * 0.06
        rudi.head.position.set(0.24 + (fat - 1) * 0.12, 0.38, 0)
        const chew = hold(t, 0.4, 0.7, 4.2, 4.5)
        rudi.head.rotation.z = -0.75 * chew + 0.2 * chew * Math.sin(t * 15) - 0.4 * hold(t, 6, 6.6, 8.4, 8.9)
        rudi.walk(t * 9, (chew + hop(t, 8.9, 9.8)) * 0.35)
        flowers.forEach((f, i) => show(f, 1 - ramp(t, munch(i), munch(i) + 0.15) + (t > 8.8 ? pop(part(t, 8.9 + i * 0.05, 9.4 + i * 0.05)) : 0)))
        show(cover, hold(t, 5.6, 6.8, 8.3, 8.9)); cover.scale.y = Math.max(0.01, hold(t, 5.6, 7.4, 8.3, 8.9)) * 2
      },
      idle(t) { rudi.head.rotation.z = -0.35 + 0.35 * Math.sin(t * 0.9) },
      focus: 0.222, look: [0, 0.5, 0], photo: 4.9,
    })

    // ---------- the town ----------
    // On legs: the ground must stay frozen.
    const stilts = (p: T.Object3D, w: number, d: number, h: number, x = 0, z = 0) => { for (const u of [-0.42, 0.42]) for (const v of [-0.4, 0, 0.4]) kit.box(p, '#6b584a', 0.05, h, 0.05, x + u * w, 0, z + v * d) }
    const paint = ['#c9512f', '#e0a52e', '#4f8a72', '#3e6f97', '#a63a3a', '#d98236', '#7b9a4c', '#5b7fa8', '#e3bd57', '#8c4a55']
    const spiss = (p: T.Object3D, c: string, x: number, z: number) => { stilts(p, 0.62, 0.8, 0.17, x, z); return kit.house(p, c, x, z, { w: 0.62, d: 0.82, h: 0.62, y: 0.17, roof: '#e9f0f4', pitch: 0.95, floors: 1, chimney: false }) }
    for (let i = 0; i < 5; i++) for (const row of [0, 1]) if (row || i < 9) { const g = kit.group(root, -1.5 + i * 1.02 + row * 0.12, G, -5.3 + row * 1.4); if (row ? i > 2 : i > 3) continue; spiss(g, paint[(i * 3 + row * 4) % 10], 0, 0) }
    kit.path(root, stone, [[-3.9, -3], [-2.6, -4.2], [-0.5, -4.55], [2, -4.6], [3.6, -4.3], [4.6, -3.9], [4.7, -2.4], [6.2, -2.3], [7.4, -1]], 0.28, { y: G + 0.02 })
    for (const [x, z] of [[-1.9, -4.7], [0.6, -4.75], [3.2, -4.6], [6.2, -2.6], [-0.7, -2.4], [3.3, -2]]) kit.lamp(root, x, z, G)
    // More of the town: homes at the edge of it, the old miners' houses up the valley (Huset and Sverdrupbyen west of the river, Nybyen east of it), and the university centre by the river.
    for (const [x, z, k] of [[-2.55, -5.35, 7], [-3.55, -5.1, 2], [-5.2, -5.35, 5], [-4.35, -5, 0], [1.75, -2.55, 6]]) spiss(kit.group(root, x, G, z), paint[k], 0, 0)
    for (const [x, z, c, turn] of [[5.6, -7.1, '#c9a24a', 1.35], [5.95, -8.4, '#b5674a', 1.3], [3.8, -6.9, '#7d8f6a', 1.75]] as const) { const g = kit.group(root, x, G, z); g.rotation.y = turn; stilts(g, 1.1, 0.42, 0.1); kit.house(g, c, 0, 0, { w: 0.44, d: 1.1, h: 0.4, y: 0.1, roof: '#e9f0f4', pitch: 0.4, turn: Math.PI / 2, chimney: false }) }
    const unis = kit.group(root, 2.45, G, -1.15); unis.rotation.y = 0.08; stilts(unis, 1.5, 0.55, 0.12)
    kit.cut(unis, '#a5673f', [[-0.8, 0.12], [0.75, 0.12], [0.86, 0.5], [0.35, 0.66], [-0.1, 0.48], [-0.6, 0.62], [-0.86, 0.42]], 0.56); kit.cut(unis, '#e9f0f4', [[0.87, 0.5], [0.35, 0.665], [-0.1, 0.485], [-0.6, 0.625], [-0.87, 0.42], [-0.87, 0.46], [-0.6, 0.67], [-0.1, 0.53], [0.35, 0.71], [0.88, 0.54]], 0.6)
    for (let i = 0; i < 6; i++) kit.box(unis, kit.window, 0.14, 0.1, 0.02, -0.6 + i * 0.24, 0.24, 0.285)
    kit.path(root, stone, [[-3.9, -3], [-4.6, -3.1], [-5.3, -3.35]], 0.24, { y: G + 0.018 }); kit.path(root, stone, [[4.7, -4], [4.92, -5.4], [5, -7], [5.15, -8.9]], 0.2, { y: G + 0.02 })
    // The airport, on the point by the fjord. Now and then a plane comes in, and leaves again.
    const strip = kit.group(root, 8.8, G, 0.22); strip.rotation.y = 0.17; kit.box(strip, '#6d757c', 2, 0.02, 0.36); for (let i = 0; i < 6; i++) kit.box(strip, '#ffffff', 0.16, 0.004, 0.025, -0.8 + i * 0.32, 0.02, 0); kit.box(strip, '#3e6f97', 0.5, 0.16, 0.16, -0.5, 0, -0.3); kit.box(strip, '#e9f0f4', 0.54, 0.03, 0.2, -0.5, 0.16, -0.3); kit.box(strip, '#e8722e', 0.09, 0.34, 0.09, -0.16, 0, -0.3); kit.box(strip, kit.window, 0.11, 0.07, 0.11, -0.16, 0.25, -0.3)
    const plane = kit.live(strip); kit.ball(plane, '#f7fafb', 0.27, 0, 0.09, 0, 0.05, 0.05); kit.box(plane, '#dfe5e8', 0.09, 0.012, 0.5, 0, 0.075, 0); kit.box(plane, '#dfe5e8', 0.06, 0.012, 0.2, -0.22, 0.11, 0); kit.cut(plane, '#1f3468', [[-0.27, 0.1], [-0.16, 0.1], [-0.22, 0.24], [-0.28, 0.24]], 0.014)
    // A boat goes round the fjord, and a team of huskies round their yard.
    const tour = new T.CatmullRomCurve3([[3.5, 1.25], [5.4, 1.35], [7.2, 1.7], [6.9, 2.5], [5.4, 2.7], [4.4, 3.7], [3.7, 3.6], [3.7, 2.4]].map(([x, z]) => new T.Vector3(x, 0.03, z)), true), cutter = kit.boat(root, 0, 0, { len: 0.95, color: '#1f4e79' }), dir = new T.Vector3()
    const yard = kit.live(root, -5.9, G, -3.8), husky = (p: T.Object3D, c: string, x: number, y: number, z: number) => { const g = kit.live(p, x, y, z); kit.ball(g, c, 0.1, 0, 0.12, 0, 0.055, 0.05); kit.ball(g, '#f4f4f2', 0.05, 0.1, 0.17, 0, 0.045, 0.042); kit.ball(g, c, 0.042, 0.09, 0.19, 0, 0.036, 0.04); kit.ball(g, '#241d22', 0.012, 0.152, 0.17, 0); for (const q of [-1, 1]) { kit.cone(g, c, 0.014, 0.04, 0.08, 0.21, q * 0.025, 4); for (const u of [-0.06, 0.06]) kit.rod(g, '#f4f4f2', [u, 0.1, q * 0.03], [u, 0.01, q * 0.03], 0.012) } kit.tube(g, c, [[-0.09, 0.14, 0], [-0.14, 0.2, 0], [-0.1, 0.24, 0]], 0.016); return g }
    for (const [x, z] of [[-0.5, -0.15], [0, -0.3], [0.5, -0.15], [-0.25, 0.2], [0.3, 0.22]]) { kit.box(yard, '#8a6f58', 0.17, 0.13, 0.16, x, 0, z); kit.box(yard, '#e9f0f4', 0.21, 0.03, 0.2, x, 0.13, z); kit.box(yard, '#2a262b', 0.08, 0.08, 0.01, x, 0.01, z + 0.081) }
    for (const [x, z, c] of [[-0.02, 0.05, '#6b6f78'], [0.55, 0.12, '#8a6a52']] as const) delete husky(yard, c, x, 0, z).userData.live
    const team = kit.live(yard), pack = [[0.5, 0.08], [0.5, -0.08], [0.76, 0.08], [0.76, -0.08]].map(([x, z], i) => husky(team, ['#5b6470', '#8a6a52', '#3f444d', '#a9adb3'][i], x, 0, z))
    kit.box(team, '#b98a55', 0.42, 0.03, 0.16, -0.02, 0.05, 0); for (const q of [-1, 1]) { kit.rod(team, '#8a5f38', [-0.28, 0.015, q * 0.08], [0.24, 0.015, q * 0.08], 0.012); kit.rod(team, '#8a5f38', [-0.22, 0.02, q * 0.08], [-0.26, 0.3, q * 0.06], 0.012) } kit.rod(team, '#c8202f', [0.2, 0.06, 0], [0.84, 0.12, 0], 0.007)
    const musher = doll(team, '#c8202f', { hat: '#2f5d8c' }, 0.8); musher.position.set(-0.34, 0.02, 0); musher.rotation.y = Math.PI / 2; delete musher.userData.live
    every((t) => {
      tour.getPointAt((t / 46) % 1, cutter.position); tour.getTangentAt((t / 46) % 1, dir); cutter.rotation.set(0.04 * Math.sin(t * 1.6), Math.atan2(-dir.z, dir.x), 0)
      const a = -t * 0.42; team.position.set(Math.cos(a) * 1.35, 0.01, Math.sin(a) * 0.66); team.rotation.y = Math.atan2(Math.cos(a) * 0.66, Math.sin(a) * 1.35); pack.forEach((d, i) => (d.position.y = 0.035 * Math.abs(Math.sin(t * 9 + i * 1.3))))
      // Out over the sea to the west, and home the same way.
      const u = (t / 40) % 1, home = u > 0.5, k = home ? 1 - part(u, 0.6, 0.85) : part(u, 0.1, 0.35), gone = k >= 1
      plane.visible = !gone; plane.position.set(-0.75 + 12 * k * k, 0.03 + 7 * Math.max(0, k - 0.32) ** 1.5, 0); plane.rotation.set(0, home && u < 0.88 ? Math.PI : 0, (home ? 0.12 : 0.3) * hold(k, 0.28, 0.4, 0.8, 1)); plane.scale.setScalar(Math.max(0.01, 1 - part(k, 0.8, 1)))
    })
    // The church, up at the edge of town.
    const church = kit.group(root, 6.6, G, -3.9); kit.house(church, '#8f3f33', 0, 0, { w: 0.62, d: 1, h: 0.45, roof: '#e9f0f4', pitch: 0.9, chimney: false }); kit.box(church, '#8f3f33', 0.24, 1, 0.24, 0.42, 0, 0.35); kit.cone(church, '#e9f0f4', 0.22, 0.55, 0.42, 1, 0.35, 4).rotation.y = Math.PI / 4
    // Snowmobiles, parked.
    for (const [x, z, c] of [[-0.9, -3.05, '#d8382e'], [-0.55, -2.95, '#2f5d8c'], [3.4, -3.5, '#e0a52e']] as const) { const m = kit.group(root, x, G, z); m.rotation.y = 0.9; kit.box(m, '#2a2a33', 0.42, 0.05, 0.13, -0.03, 0, 0); kit.box(m, c, 0.2, 0.1, 0.14, 0.1, 0.05, 0); kit.box(m, '#2a2a33', 0.2, 0.05, 0.11, -0.1, 0.06, 0); kit.box(m, '#8fb4c4', 0.02, 0.09, 0.12, 0.13, 0.14, 0) }

    // One house forgets why it has legs.
    const hx = 2.7, hz = -3.4, plot = kit.live(root, hx, G, hz), home = kit.live(plot), legs = kit.live(plot), cab = kit.live(home)
    stilts(legs, 0.8, 0.95, 0.32); kit.house(cab, '#3f8fb0', 0, 0, { w: 0.8, d: 0.95, h: 0.68, roof: '#e9f0f4', pitch: 0.85 })
    const heat = kit.live(plot); kit.disk(heat, kit.glass('#ff8a4a', 0.55), 0.72, 0.03, 0, 0, 0.05)
    const mud = kit.live(plot); kit.disk(mud, '#5e7f92', 0.82, 0.035, 0, 0, 0.05, 0.78); kit.disk(mud, '#7c6a57', 0.93, 0.025, 0, 0, 0.05)
    const family = [doll(plot, '#e0a52e', { hat: '#c9512f' }, 1.15), doll(plot, '#7a5aa0', { hair: '#e0b04a' }, 1.1), doll(plot, '#4f8a72', { hat: '#ffffff' }, 0.8)]
    const wind = [0, 1, 2].map((i) => { const g = kit.live(plot); kit.tube(g, '#cfe9f5', [[-0.45, 0, 0], [-0.15, 0.03, 0], [0.15, -0.03, 0], [0.45, 0.02, 0]], 0.018); g.position.set(0, 0.1 + i * 0.07, 0.35 - i * 0.2); return g })
    act('houses', plot, {
      seconds: 10.5,
      cues: [[0.5, () => sound.glide(500, 200, { dur: 0.5 })], [1.1, () => sound.note(40, { voice: 'wood', dur: 0.2, vol: 0.2 })], [2, () => sound.hiss({ from: 300, to: 700, dur: 2, vol: 0.1 })], [2.8, () => sound.glide(130, 55, { dur: 1.6, type: 'sawtooth', vol: 0.09 })], [3.9, () => sound.glide(600, 1200, { dur: 0.2 })], [6.3, () => { sound.glide(200, 800, { dur: 0.5 }); puff([hx, G + 0.2, hz + 0.6], 24) }], [7.2, () => sound.hiss({ from: 900, to: 1800, dur: 2, vol: 0.08 })], [8.2, () => sound.tune('67:.5 72:.5 76', { bpm: 240, voice: 'glass' })]],
      play(t) {
        const down = hold(t, 0.4, 1.1, 6.2, 6.7), melt = hold(t, 1.8, 4.6, 6.9, 7.8), sink = hold(t, 2.4, 5, 6.2, 6.7)
        legs.scale.y = Math.max(0.01, 1 - down)
        home.position.y = 0.32 * (1 - down) - 0.36 * sink + 0.14 * hop(t, 6.4, 7)
        home.rotation.set(0.1 * sink, 0, 0.27 * sink + 0.02 * sink * Math.sin(t * 9))
        show(heat, hold(t, 1.1, 1.8, 6, 6.4)); show(mud, melt)
        family.forEach((f, i) => {
          const s = 3.7 + i * 0.35
          f.visible = t > s && t < 10.2 - i * 0.2
          go(f, t, [[s, -0.2, 0.55], [s + 0.8, -0.5 + i * 0.5, 1.15 + 0.1 * (i % 2), Math.PI], [8 + i * 0.1, -0.5 + i * 0.5, 1.15 + 0.1 * (i % 2), 0], [9.4, -0.5 + i * 0.5, 1.15 + 0.1 * (i % 2)], [10.2 - i * 0.2, -0.2, 0.55]])
          f.position.y = 0.05 * Math.abs(Math.sin(t * 10 + i)) + 0.12 * Math.abs(Math.sin(t * 7 + i)) * hold(t, 8, 8.2, 9.2, 9.4)
        })
        wind.forEach((w, i) => { const k = ((t * 0.8 + i * 0.33) % 1); w.visible = t > 7 && t < 9.8; w.position.x = lerp(-0.9, 0.9, k) })
      },
      focus: 0.2, look: [0, 0.45, 0.2],
    })

    // ---------- the hotel ----------
    const ix = 0.4, iz = -1.95, inn = kit.live(root, ix, G, iz)
    stilts(inn, 1.6, 0.8, 0.12); kit.house(inn, '#b13f31', 0, 0, { w: 1.7, d: 0.8, h: 0.72, y: 0.12, roof: '#e9f0f4', pitch: 0.3, turn: 0 }); kit.box(inn, '#8a6f58', 1.9, 0.08, 0.42, 0, 0.06, 0.6); kit.box(inn, '#8a6f58', 0.6, 0.05, 0.2, -0.4, 0, 0.88)
    kit.sign(inn, 'HOTEL', 0.15, 0.4, 0.78, 0.44, { bg: '#fff6df' })
    const boot = (p: T.Object3D, c: string) => { const g = kit.live(p); kit.box(g, c, 0.07, 0.14, 0.08); kit.box(g, c, 0.07, 0.055, 0.14, 0, 0, 0.03); return g }
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const b = boot(inn, ['#3b2f2a', '#5a6b46', '#8a4a35'][i]); b.position.set(0.72 + s * 0.04 - (i === 2 ? 0.02 : 0), 0.14, 0.47 + i * 0.13); b.rotation.y = -Math.PI / 2 + s * 0.08; b.position.set(0.72 + (i % 2) * 0.05, 0.14, 0.45 + i * 0.13 + s * 0.045); delete b.userData.live }
    const guests = [{ coat: '#2f3640', hat: '#e0a52e', skin: '#8d6a54' }, { coat: '#e4553d', hat: '#ffffff' }, { coat: '#3e8f8a', hat: '#d8382e' }].map((o) => kit.person(inn, 0, 0, 0, { ...o, size: 1.15 }))
    const pairs = ['#1f1d24', '#a35a35', '#3a6b8c'].map((c) => [boot(inn, c), boot(inn, c)]), guest4 = deer(inn), wellies = [0, 1, 2, 3].map(() => boot(inn, '#f2b91f'))
    guest4.g.scale.setScalar(1.35)
    const DX = -0.41, off = (i: number) => 1.1 + i * 1.35
    secret('shoes', inn, {
      seconds: 11,
      cues: [...guests.flatMap((_, i): [number, () => void][] => [[off(i), () => sound.glide(300, 700, { dur: 0.15 })], [off(i) + 0.45, () => { sound.note(52, { voice: 'wood', dur: 0.1, vol: 0.16 }); sound.note(50, { voice: 'wood', dur: 0.1, vol: 0.16, delay: 0.08 }) }]]), [6.1, () => sound.glide(300, 180, { dur: 0.4, type: 'triangle' })], ...wellies.map((_, i): [number, () => void] => [7 + i * 0.45, () => { sound.glide(250 + i * 60, 900 + i * 100, { dur: 0.14, vol: 0.12 }); sound.note(55 + i * 3, { voice: 'wood', dur: 0.12, vol: 0.15, delay: 0.35 }) }]), [9.3, () => sound.tune('72:.5 76:.5 79:.5 84', { bpm: 280, voice: 'glass' })]],
      play(t) {
        guests.forEach((g, i) => {
          const s = off(i)
          g.g.visible = t > i * 1.35 && t < s + 1.1
          const walking = go(g.g, t, [[i * 1.35, -2, 1.05], [s - 0.15, DX, 1, Math.PI], [s + 0.6, DX, 1], [s + 1.05, DX, 0.5]])
          g.g.position.y = t > s ? 0.13 : 0
          g.walk(t * 11, walking ? 0.6 : 0)
          g.armL.rotation.z = -1.4 * hold(t, s, s + 0.15, s + 0.4, s + 0.55); g.armR.rotation.z = -g.armL.rotation.z
          pairs[i].forEach((b, j) => {
            const k = part(t, s + j * 0.08, s + 0.42 + j * 0.08), gone = ramp(t, 10.3, 10.8)
            b.visible = t > i * 1.35 && gone < 1
            if (k === 0) { b.position.set(g.g.position.x + (j ? 0.05 : -0.05), 0, g.g.position.z); b.rotation.set(0, g.g.rotation.y, 0) }
            else { b.position.set(lerp(DX, 0 + i * 0.22 + j * 0.09, k), 0.14 * k + 0.7 * hop(k, 0, 1), lerp(1, 0.62, k)); b.rotation.set(TAU * k * (k < 1 ? 1 : 0), 0, 0) }
            b.scale.setScalar(1.2 * Math.max(0.01, 1 - gone))
          })
        })
        guest4.g.visible = t > 4.3 && t < 9.9
        const walking = go(guest4.g, t, [[4.3, -2.4, 1.25], [5.9, -0.45, 1.25, 1.35], [9, -0.45, 1.25], [9.8, DX, 0.55]], FROM_X)
        guest4.walk(t * 9, walking ? 0.45 : 0)
        guest4.g.position.y = t > 9 ? 0.13 * ramp(t, 9, 9.3) : 0.03 * hold(t, 4.4, 4.5, 8.4, 8.6) + 0.1 * wellies.reduce((n, _, i) => n + hop(t, 7 + i * 0.45, 7.3 + i * 0.45), 0)
        guest4.g.scale.setScalar(1.35 * (1 - 0.5 * ramp(t, 9.2, 9.8)))
        guest4.head.rotation.z = -0.8 * hold(t, 6, 6.3, 6.8, 7); guest4.head.rotation.y = -0.9 * hold(t, 8.5, 8.7, 9, 9.2)
        const c = Math.cos(guest4.g.rotation.y), s = Math.sin(guest4.g.rotation.y)
        wellies.forEach((b, i) => {
          const at = 7 + i * 0.45, k = part(t, at, at + 0.4), gone = ramp(t, 10.3, 10.8), u = [-0.14, -0.14, 0.13, 0.13][i] * 1.35, v = [-0.095, 0.095, -0.095, 0.095][i]
          const x = guest4.g.position.x + u * c + v * s, z = guest4.g.position.z - u * s + v * c
          b.visible = t > 4.3 && gone < 1
          b.position.set(lerp(x, -0.02 + i * 0.17, k), 0.14 * k + 0.8 * hop(k, 0, 1), lerp(z, 0.78, k)); b.rotation.set(TAU * (k < 1 ? k : 0), k > 0 ? 0 : guest4.g.rotation.y + Math.PI / 2, 0)
          b.scale.setScalar(1.35 * Math.max(0.01, 1 - gone))
        })
      },
      focus: 0.178, look: [-0.25, 0.5, 0.5], photo: 8.3,
    })

    // ---------- the seed vault, by the airport west of town ----------
    // Only the door sticks out of the mountain. The hillside behind it has a slice that can be taken off, to look in from the west.
    const vx = 8.45, vz = -2.3, vault = kit.live(root, vx, G, vz), concrete = '#9aa1a6', CUT = 0.31, DEEP = -2.4, bright = (c: string) => new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.4, roughness: 0.9 }), steel = bright('#c3ced4'), frost = bright('#dcebf3'); vault.rotation.y = 0.25
    const slab = (p: T.Object3D, c: string | T.Material, outline: [z: number, y: number][], x0: number, x1: number) => { const m = kit.cut(p, c, outline, x1 - x0, (x0 + x1) / 2); m.rotation.y = -Math.PI / 2; return m }
    const crest: [number, number][] = [[0.8, 0], [0.35, 0.55], [-0.2, 1.15], [-0.75, 1.62], [-1.6, 1.72], [-2.3, 1.5], [-2.75, 0.75], [-3.2, 0]]
    const ridge = (z: number) => { const i = Math.max(1, crest.findIndex(([c]) => c <= z)), [a, p] = crest[i - 1], [b, q] = crest[i]; return z > 0.8 || z < -3.2 ? 0 : lerp(p, q, part(-z, -a, -b)) }
    const slope = (x: number, z: number) => { const k = x < 0 ? 1 - ramp(-x, 0.5, 1.05) : 1 - ramp(x, 0.35, 1.5); return ridge(z) * k * (1 + 0.5 * (1 - k) * Math.sin(z * 5 + x * 4) * Math.sin(x * 7 + 1)) }
    heights.push((x, z) => { const u = x - vx, w = z - vz, c = Math.cos(0.25), n = Math.sin(0.25); return slope(u * c - w * n, u * n + w * c) })
    const hillside = (p: T.Object3D, x0: number, x1: number, z1 = 0.8) => {
      const pos: number[] = [], col: number[] = [], c = new T.Color(), nx = Math.round((x1 - x0) / 0.13), nz = Math.round((z1 + 3.2) / 0.143), at = (i: number, j: number) => { const x = lerp(x0, x1, i / nx), z = lerp(-3.2, z1, j / nz); return [x, slope(x, z) - 0.01, z] }
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) for (const tri of [[at(i, j), at(i, j + 1), at(i + 1, j)], [at(i + 1, j), at(i, j + 1), at(i + 1, j + 1)]]) {
        const y = tri.map((v) => v[1]), steep = Math.max(...y) - Math.min(...y)
        if (Math.max(...y) < 0) continue
        c.set(steep > 0.17 && dice(i + 9 * x0, j) > 0.45 ? ['#8c8079', '#a39488', '#94877d'][(i + j) % 3] : dice(j, i) > 0.5 ? '#f1f6f9' : '#e2ecf2')
        for (const v of tri) { pos.push(...v); col.push(c.r, c.g, c.b) }
      }
      kit.mesh(p, kit.colored(pos, col), '#ffffff')
    }
    hillside(vault, -1.05, -CUT); hillside(vault, -CUT, CUT, -0.74); const bank = kit.live(vault); hillside(bank, CUT, 1.5); slab(bank, concrete, [[-0.76, 0], [0.9, 0], [0.9, 1.95], [-0.76, 1.55]], CUT, CUT + 0.03)
    slab(vault, concrete, [[-0.76, 0], [0.9, 0], [0.9, 1.95], [-0.76, 1.55], [-0.76, 0.98], [0.86, 0.98], [0.86, 0.12], [-0.76, 0.03]], -CUT, CUT)
    const back = Array.from({ length: 13 }, (_, i) => lerp(-3.1, -0.76, i / 12)), top = back.map((z): [number, number] => [z, ridge(z) - 0.03])
    slab(vault, bright('#7f7672'), [[-0.76, 0], [-3.1, 0], ...top.map(([z, y]): [number, number] => [z, Math.max(0.01, y - 0.09)]), [-0.76, 0.98], [DEEP, 0.98], [DEEP, 0.03], [-0.76, 0.03]], -0.5, CUT)
    slab(vault, '#e9f2f7', [...top, ...top.map(([z, y]): [number, number] => [z, Math.max(0, y - 0.09)]).reverse()], 0.2, CUT)
    // Layers of rock, with ice in the cracks.
    for (const [y, c] of [[1.16, '#958a83'], [1.36, '#6d6561']] as const) slab(vault, c, back.slice(y > 1.2 ? 4 : 3).flatMap((z): [number, number][] => [[z, y + 0.05 * Math.sin(z * 4)]]).concat(back.slice(y > 1.2 ? 4 : 3).reverse().map((z): [number, number] => [z, y + 0.07 + 0.04 * Math.sin(z * 4 + 0.6)])), 0.2, CUT + 0.004)
    for (let i = 0; i < 16; i++) { const z = i < 9 ? -0.9 - i * 0.17 : -2.5 - 0.09 * (i % 4), y = i < 9 ? 1.06 + 0.4 * dice(i, 4) : 0.12 + 0.12 * (i - 9); if (y < ridge(z) - 0.15) kit.box(vault, '#cfeaf5', 0.01, 0.02 + 0.03 * dice(i), 0.07, CUT + 0.002, y, z).rotation.x = 2 * dice(i, 7) }
    // The tunnel down, in a tube of steel at first, and three rooms side by side at the end of it.
    kit.box(vault, steel, 0.03, 0.96, 1.62, -0.29, 0.02, 0.05); for (let i = 0; i < 6; i++) kit.box(vault, '#93a1a9', 0.05, 0.94, 0.035, -0.27, 0.04, 0.66 - i * 0.25)
    kit.box(vault, frost, 0.02, 0.95, 1.64, -0.49, 0.03, -1.58); kit.box(vault, steel, 0.22, 0.95, 0.04, -0.4, 0.03, -0.77); kit.box(vault, '#aebdc6', 0.8, 0.012, 1.63, -0.095, 0.025, -1.58)
    const rooms = [-1.03, -1.58, -2.13], tones = ['#3f8f5a', '#e8722e', '#3b7ec1', '#e9c13b', '#8a5a3c', '#a63a3a', '#e8e2d4', '#5a7f8f']
    for (const z of [-1.305, -1.855]) { kit.box(vault, '#9fb0ba', 0.42, 0.95, 0.06, -0.28, 0.03, z) }
    rooms.forEach((z, r) => {
      kit.box(vault, kit.lit('#eafaff'), 0.3, 0.02, 0.05, 0, 0.955, z)
      for (const y of [0.1, 0.36, 0.62]) { kit.box(vault, '#5f7887', 0.24, 0.02, 0.47, -0.36, y, z); for (let i = 0; i < 3; i++) if (y !== 0.36 || i !== 1) { kit.box(vault, tones[Math.floor(dice(i + r * 3, y * 50) * 8)], 0.17, 0.12, 0.125, -0.33, y + 0.02, z - 0.15 + i * 0.15); kit.box(vault, '#fff8e6', 0.005, 0.045, 0.07, -0.243, y + 0.055, z - 0.15 + i * 0.15) } }
      for (const s of [-0.225, 0.225]) kit.box(vault, '#5f7887', 0.02, 0.8, 0.02, -0.25, 0.03, z + s)
    })
    const cold = kit.live(vault, CUT + 0.03, 1.2, -1.58), plate = kit.sign(cold, '−18 °C', 0.2, 0, 0, 0.012, { bg: '#1d4f7d', ink: '#d8f4ff', font: '800 84px system-ui, sans-serif' }); cold.rotation.y = Math.PI / 2
    { const m = plate.material as T.MeshStandardMaterial; if (m.map) { m.emissive.set('#ffffff'); m.emissiveMap = m.map; m.emissiveIntensity = 0.5 } }
    kit.box(vault, '#7d858b', 1.3, 0.12, 0.9, 0, 0, 1.2); kit.box(vault, '#5a6268', 0.42, 0.72, 0.04, 0, 0.1, 0.9)
    const doors = [-1, 1].map((s) => { const d = kit.live(vault, s * 0.2, 0.12, 0.93); kit.box(d, '#c3cbd0', 0.2, 0.66, 0.03, -s * 0.1, 0, 0); return d }), inside = kit.box(vault, kit.lit('#d8f4ff'), 0.36, 0.64, 0.01, 0, 0.12, 0.922)
    inside.name = 'light'
    // The glittering art above the door: mirrors by day, its own light by night.
    for (let i = 0; i < 34; i++) { const a = -0.24 + 0.16 * (i % 4) + 0.05 * (dice(i) - 0.5), b = 0.92 + Math.floor(i / 4) * 0.115; const m = kit.box(vault, kit.glow(i % 3 ? '#63f2e4' : '#d6fff6', i % 2 ? '#bfe9ee' : '#8cc9d6', 2), 0.12, 0.08, 0.03, a, b, 0.9); m.rotation.z = dice(i, 2) }
    kit.halo(vault, '#4fe8dc', 2.6, 0, 1.4, 1.1, { strength: 0.6 })
    const plotX = 1.2, plotZ = 2.05, seedCoats = ['#e0a52e', '#3e6f97', '#4f8a72', '#7a5aa0'], boxes = ['#3f8f5a', '#e8722e', '#3b7ec1', '#e9c13b']
    const couriers = seedCoats.map((c, i) => { const g = doll(vault, c, { hat: i % 2 ? '#ffffff' : '#c9512f', skin: ['#f0c09a', '#8a5a3c', '#e0ac7e', '#5f3d2b'][i] }, 1.3); return g }), loads = couriers.map((_, i) => { const g = kit.live(vault); kit.box(g, boxes[i], 0.35, 0.22, 0.26); kit.box(g, '#fff8e6', 0.16, 0.1, 0.01, 0, 0.06, 0.135); return g })
    const farmer = doll(vault, '#a63a3a', { hair: '#241d22', skin: '#d9a27a' }, 1.4), crate = kit.live(vault); kit.box(crate, '#c9512f', 0.3, 0.19, 0.22); kit.box(crate, '#fff8e6', 0.16, 0.09, 0.01, 0, 0.05, 0.115)
    const field = kit.live(vault, plotX, 0, plotZ - 0.2); kit.box(field, '#6f5238', 1.1, 0.05, 0.62)
    const wheat = [0, 1, 2].map((r) => { const g = kit.live(vault, plotX, 0.04, plotZ - 0.4 + r * 0.2); for (let i = 0; i < 8; i++) { const x = -0.46 + i * 0.13; kit.rod(g, '#d9b13f', [x, 0, 0], [x + 0.02, 0.36, 0], 0.012); kit.ball(g, '#f2c94c', 0.035, x + 0.02, 0.4, 0, 0.085) } return g })
    const lane = [-2.13, -1.72, -1.4, -1.03], shelf = [[-2.13, 0.38], [-1.58, 0.38], [-1.58, 0.76], [-1.03, 0.38]], gaze = kit.live(vault), OUT = 9.3
    act('vault', vault, {
      seconds: 15.5,
      cues: [[0.4, () => sound.hiss({ from: 200, to: 500, dur: 0.6, vol: 0.14 })], [3, () => sound.hiss({ from: 260, to: 120, dur: 1.4, vol: 0.2 })], [4.9, () => sound.tune('84:.5 79', { bpm: 200, voice: 'glass', vol: 0.09 })], ...couriers.map((_, i): [number, () => void] => [5.75 + i * 0.35, () => sound.note([60, 64, 67, 72][i], { voice: 'glass', dur: 0.5 })]), [7.4, () => sound.tune('57 60', { bpm: 150, voice: 'organ', vol: 0.08 })], ...[11.5, 11.9, 12.3].map((s, i): [number, () => void] => [s, () => { sound.glide(300 + i * 100, 700 + i * 150, { dur: 0.3 }); sparks.burst([vx + plotX + 0.45, G + 0.4, vz + plotZ - 0.3], { n: 10, colors: ['#f2c94c', '#fff0b8'], up: 1.2 }) }]), [14.4, () => sound.tune('60:.5 64:.5 67:.5 72:1.5', { bpm: 240, voice: 'glass' })]],
      play(t) {
        const open = hold(t, 0.3, 0.9, 14.6, 15.2), big = (z: number) => lerp(0.82, 1.3, part(z, 0, 1)), floor = (z: number) => (z > 0.9 ? 0.12 * part(z, 1.85, 1.6) : lerp(0.03, 0.12, part(z, -0.76, 0.86)))
        doors.forEach((d, i) => (d.rotation.y = (i ? 1 : -1) * 1.75 * open))
        const off = hold(t, 2.9, 4.5, 8.7, 9.9); bank.position.y = -2.1 * off; bank.visible = off < 0.99
        show(cold, hold(t, 4.7, 5.1, 8.3, 8.7))
        couriers.forEach((g, i) => {
          const s = i * 0.6, there = 5.1 + i * 0.35, put = part(t, there + 0.25, there + 0.7), load = loads[i]
          g.visible = load.visible = t > s && t < 9.9
          const moving = go(g, t, [[s, 1.9, 2.9], [s + 1.25, 0, 1.75], [s + 1.9, 0, 0.98], [there, 0.1, lane[i], -Math.PI / 2], [there + 0.9, 0.1, lane[i], 0.9]]), a = g.rotation.y, z = g.position.z
          g.scale.setScalar(big(z)); g.position.y = floor(z) + (moving ? 0.05 * Math.abs(Math.sin(t * 9 + i)) : 0.09 * (hop(t, there + 0.9, there + 1.2) + hop(t, there + 1.2, there + 1.5)))
          const r = 0.22 * big(z) / 1.3
          load.position.set(lerp(g.position.x + Math.sin(a) * r, -0.33, put), lerp(g.position.y + 0.2 * big(z), shelf[i][1], put) + 0.12 * hop(put, 0, 1), lerp(z + Math.cos(a) * r, shelf[i][0], put))
          load.rotation.y = put > 0 ? Math.PI / 2 : a; load.scale.setScalar(lerp(big(z) / 1.3, 0.5, put))
          if (i === 2) load.visible = load.visible && put < 1 // the top shelf is full: it goes behind
        })
        // Somebody whose own seeds are lost comes for a box, and carries it home.
        farmer.visible = crate.visible = t > 2.7 && t < 14.6
        const moving = go(farmer, t, [[2.7, 1.9, 2.9], [3.9, 0, 1.75], [4.5, 0, 0.98], [6.3, 0.16, -0.72, -1.9], [7.6, 0.16, -0.72], [OUT, 0, 0.98], [OUT + 0.5, 0.1, 1.95], [OUT + 1.2, plotX - 0.85, 2.35, 1.9], [OUT + 4, plotX - 0.85, 2.35], [OUT + 4.6, 0, 1.85], [OUT + 5.2, 0, 0.98]])
        const fz = farmer.position.z, size = big(fz) * 1.06, take = ramp(t, 6.6, 7.2)
        farmer.scale.setScalar(size); farmer.position.y = floor(fz) + (moving ? 0.05 * Math.abs(Math.sin(t * 9)) : 0.14 * (hop(t, 12.9, 13.1) + hop(t, 13.1, 13.3)))
        // The box is put down by the field, and filled again.
        const put = hold(t, OUT + 1.2, OUT + 1.5, OUT + 3.7, OUT + 4), a = farmer.rotation.y, r = 0.24 * size / 1.4
        crate.position.set(lerp(-0.33, farmer.position.x + Math.sin(a) * r, take), lerp(0.64, lerp(farmer.position.y + 0.19 * size, 0, put), take) + 0.1 * hop(take, 0, 1), lerp(-0.88, fz + Math.cos(a) * r, take)); crate.rotation.y = lerp(Math.PI / 2, a, take); crate.scale.setScalar(lerp(0.55, size / 1.4, take))
        show(field, hold(t, 10.4, 10.9, 14.7, 15.3))
        wheat.forEach((w, i) => { const k = pop(part(t, 11.5 + i * 0.4, 12.1 + i * 0.4)) * (1 - ramp(t, 14.6 + i * 0.1, 15.1 + i * 0.1)); w.visible = t > 11.5 + i * 0.4 && k > 0.01; w.scale.set(1, Math.max(0.01, k), 1); w.rotation.z = 0.07 * Math.sin(t * 2.5 + i) })
        const inn = hold(t, 2.6, 4.7, 7.9, 10); gaze.position.set(lerp(0.4, 0.1, inn), lerp(-0.1, 0.42, inn), lerp(1.2, -0.95, inn)); gaze.updateMatrixWorld()
      },
      // The door, then the slice of mountain from the west, then the door again for the one who goes home with seeds.
      walk: [[0, 0, 28, 0.9], [2.6, 0, 28, 0.9], [4.7, 72, 15, 0.42], [7.9, 80, 15, 0.42], [10, 6, 28, 0.9]],
      focus: 0.229, look: gaze, photo: 6.9,
    })

    // ---------- the coal cableway ----------
    const mx = 7, mz = -7.7, my = up(mx, mz) - 0.1
    const timber = '#75604f', adit = (x: number, y: number, z: number, w = 0.8) => { const g = kit.group(root, x, y, z); kit.box(g, '#8d8178', w * 1.5, 1.1, 0.9, 0, -0.7, 0); kit.box(g, timber, w, 0.62, 0.72, 0, 0.35, 0); kit.box(g, '#e9f0f4', w + 0.14, 0.06, 0.86, 0, 0.95, 0).rotation.x = 0.16; kit.box(g, '#2a262b', 0.34, 0.4, 0.02, 0, 0.36, 0.37); for (const s of [-1, 1]) { kit.rod(g, timber, [s * w * 0.45, 0.4, 0.4], [s * w * 0.6, -0.9, 0.75], 0.035); kit.box(g, kit.window, 0.1, 0.12, 0.02, s * w * 0.36, 0.62, 0.37) } return g }
    adit(mx, my, mz)
    const cx = 5.2, cz = -1.95, cable = new T.CatmullRomCurve3([[mx, my + 0.75, mz + 0.45], [6.2, 2.05, -5.9], [5.7, 1.85, -4.5], [5.4, 1.8, -3.2], [cx, 1.95, cz - 0.3]].map((v) => new T.Vector3(...(v as [number, number, number]))))
    for (const s of [-0.16, 0.16]) kit.tube(root, '#3b3f46', cable.getPoints(20).map((v) => [v.x + s, v.y, v.z]), 0.012)
    for (const k of [0.27, 0.53, 0.77]) {
      const v = cable.getPointAt(k), g = kit.group(root, v.x, G, v.z), h = v.y - G
      for (const s of [-1, 1]) for (const d of [-1, 1]) kit.rod(g, timber, [s * 0.34, 0, d * 0.16], [s * 0.1, h, 0], 0.035)
      kit.box(g, timber, 0.56, 0.06, 0.08, 0, h - 0.03, 0); kit.rod(g, timber, [-0.27, h * 0.33, 0.1], [0.2, h * 0.62, 0.05], 0.022); kit.rod(g, timber, [0.27, h * 0.33, 0.1], [-0.2, h * 0.62, 0.05], 0.022)
    }
    const works = kit.live(root, cx, G, cz)
    // The junction house: a grey box on tall legs, like something about to walk away.
    for (const u of [-0.38, 0.38]) for (const v of [-0.32, 0.32]) kit.rod(works, '#5d6468', [u * 1.25, 0, v * 1.25], [u, 0.95, v], 0.05)
    kit.box(works, '#7f888c', 1.1, 0.62, 0.95, 0, 0.92, 0); kit.box(works, '#6b7478', 0.62, 0.3, 0.7, -0.1, 1.54, 0); kit.box(works, '#e9f0f4', 1.16, 0.04, 1, 0, 1.53, 0); kit.box(works, '#e9f0f4', 0.68, 0.04, 0.76, -0.1, 1.84, 0)
    for (const u of [-0.3, 0, 0.3]) kit.box(works, kit.window, 0.16, 0.14, 0.02, u, 1.18, 0.48)
    kit.rod(works, '#5d6468', [0.35, 1.1, 0.4], [0.95, 0.42, 1.45], 0.09)
    const coal = new T.Vector3(cx + 0.95, G + 0.42, cz + 1.5)
    const ship = kit.boat(works, 0.9, 1.75, { len: 1.7, color: '#26303c', cabin: '#ffffff', turn: 0.12, y: 0.03 - G }), pile = kit.live(ship, 0.28, 0.24, 0); kit.cone(pile, '#1c1a20', 0.24, 0.24, 0, 0, 0, 9)
    kit.disk(ship, '#d2232e', 0.07, 0.2, -0.36, 0.44, 0)
    const buckets = Array.from({ length: 7 }, (_, i) => { const g = kit.live(works); kit.rod(g, '#3b3f46', [0, 0, 0], [0, -0.16, 0], 0.014); kit.lathe(g, i === 6 ? '#d2232e' : '#8a4a35', [[0, -0.36], [0.1, -0.36], [0.14, -0.16], [0.12, -0.16], [0, -0.2]], 0, 0, 0, 8); kit.ball(g, '#1c1a20', 0.1, 0, -0.17, 0, 0.05); return g })
    const miner = kit.person(works, 0, 0, 0, { coat: '#3a5570', trousers: '#2a3038', hat: '#f2b91f', size: 1.5 }), headlamp = kit.live(miner.head, 0, 0.12, 0.09); kit.ball(headlamp, kit.lit('#fff3b8'), 0.035); kit.halo(headlamp, '#ffe08a', 0.9, 0, 0, 0.03, { always: true, strength: 0.8 })
    const tmp = new T.Vector3()
    act('cableway', works, {
      seconds: 11.5,
      cues: [[0.2, () => sound.note(43, { voice: 'brass', dur: 0.4 })], ...Array.from({ length: 12 }, (_, i): [number, () => void] => [0.6 + i * 0.6, () => sound.note(i % 2 ? 58 : 55, { voice: 'wood', dur: 0.08, vol: 0.1 })]), ...[0, 1, 2, 3, 4, 5].map((i): [number, () => void] => [3.1 + i * 0.7, () => { sound.hiss({ from: 500, to: 250, dur: 0.45, vol: 0.16 }); sparks.burst(coal, { n: 12, colors: ['#1c1a20', '#3a3640'], up: 0.6, speed: 0.4, size: 0.06 }) }]), [9.7, () => { sound.glide(900, 300, { dur: 0.3, vol: 0.05 }) }], [10, () => { sound.note(41, { voice: 'brass', dur: 1.1, vol: 0.14 }) }]],
      play(t) {
        const run = Math.max(0, t - 0.4) * 0.355
        buckets.forEach((b, i) => {
          const k = t === 0 ? 0.12 + i * 0.13 : t < 0.4 ? 0.12 + i * 0.13 : run - i * 0.249
          b.visible = k >= 0 && k <= 1 && !(t === 0 && i === 6)
          cable.getPointAt(Math.min(1, Math.max(0, k)), tmp)
          b.position.set(tmp.x - cx + (i % 2 ? 0.16 : -0.16), tmp.y - G, tmp.z - cz)
          b.rotation.x = 0.12 * Math.sin(t * 5 + i)
        })
        pile.scale.setScalar(Math.max(0.01, (0.15 + 1.1 * ramp(t, 3, 7)) * (t === 0 ? 1 : 1)) * (1 - 0.85 * ramp(t, 10.8, 11.4)))
        // The last bucket is red. After it comes the last miner, who turns off the light.
        miner.g.visible = t > 6.6 && t < 11.2
        const walking = go(miner.g, t, [[6.6, -1.1, -0.9], [8.2, -0.75, 1, 0.1]])
        miner.walk(t * 10, walking ? 0.6 : 0)
        miner.armR.rotation.x = -2.7 * hold(t, 9.3, 9.6, 10, 10.5); headlamp.visible = t < 9.75
        miner.head.rotation.x = 0.45 * hold(t, 9.9, 10.2, 10.8, 11.1)
        ship.position.y = 0.03 - G + 0.02 * Math.sin(t * 2)
      },
      focus: 0.296, look: [-0.35, 1, -0.7],
    })

    // ---------- the old hospital steps ----------
    const hopeX = 8.4, hopeZ = -5.5, base = up(hopeX, hopeZ), stairs = kit.live(root, hopeX, base - 0.05, hopeZ)
    for (let i = 0; i < 6; i++) kit.box(stairs, i % 2 ? '#a88a6c' : '#957a60', 0.24, 0.16 * (i + 1) + 0.3, 1.15, 0.55 - i * 0.24, -0.3, 0)
    for (const s of [-1, 1]) { kit.rod(stairs, '#7d6650', [0.62, 0.5, s * 0.6], [-0.68, 1.36, s * 0.6], 0.03); for (const k of [0, 0.5, 1]) kit.rod(stairs, '#7d6650', [lerp(0.6, -0.66, k), 0, s * 0.6], [lerp(0.6, -0.66, k), lerp(0.5, 1.35, k), s * 0.6], 0.03) }
    kit.lamp(root, 7.4, -5, up(7.4, -5) - 0.03)
    const fans = Array.from({ length: 8 }, (_, i) => { const g = doll(stairs, ['#e9b23b', '#d8573c', '#3b7ea1', '#6f9e5b'][i % 4], { hat: i % 2 ? '#f6d03c' : undefined, hair: '#e0b04a' }, i % 3 ? 0.95 : 1.2); if (i % 2 === 0) for (let r = 0; r < 9; r++) { const a = (r / 9) * TAU; kit.rod(g, '#ffd23c', [Math.sin(a) * 0.08, 0.44 + Math.cos(a) * 0.08, 0.02], [Math.sin(a) * 0.17, 0.44 + Math.cos(a) * 0.17, 0.02], 0.022) } g.position.set(0.5 - (i % 5) * 0.24, 0.16 * ((i % 5) + 1), i < 5 ? 0.28 : -0.25); g.rotation.y = 1.15; return g })
    const sunrise = kit.live(stairs, 3.4, 0, -4.2), sunBall = kit.live(sunrise)
    kit.ball(sunBall, kit.lit('#ffd23c'), 0.85); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; kit.rod(sunBall, kit.lit('#ffb52e'), [Math.cos(a) * 1, Math.sin(a) * 1, 0], [Math.cos(a) * 1.35, Math.sin(a) * 1.35, 0], 0.07) }
    kit.halo(sunBall, '#ffb347', 9, 0, 0, 0.4, { always: true, strength: 0.85 })
    const beam = kit.live(stairs), ray = new T.Mesh(new T.CylinderGeometry(0.75, 0.5, 1, 20, 1, true).translate(0, 0.5, 0), new T.MeshBasicMaterial({ color: '#ffcf5a', transparent: true, opacity: 0.32, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending }))
    ray.userData.keep = true; beam.add(ray); beam.position.set(-0.1, 0.8, 0)
    const sunTop = new T.Vector3(3.5, 4.3, -4.2); beam.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), sunTop.clone().normalize())
    const shout = [1, 2.2, 3.4]
    secret('sun', stairs, {
      seconds: 10, when: 'night', otherwise: 'The sun is already up. Come back in the dark, and help them call.',
      cues: [...shout.map((s, i): [number, () => void] => [s, () => { for (const n of [0, 4, 7]) sound.note(67 + i * 2 + n, { voice: 'organ', dur: 0.5, vol: 0.07 }) }]), [4.3, () => sound.tune('60:.5 64:.5 67:.5 72:1 76:.5 79:2.5', { bpm: 170, voice: 'brass', vol: 0.08 })], ...[5.8, 6.6, 7.4].map((s): [number, () => void] => [s, () => sparks.burst([hopeX, base + 1.7, hopeZ], { n: 30, colors: ['#ffd23c', '#ffb52e', '#fff3c4'], up: 1.6 })])],
      play(t) {
        const rise = ramp(t, 3.7, 5.6) * (1 - ramp(t, 8.6, 9.7))
        // Each call lifts it a little. Then it comes by itself.
        const tries = 0.12 * (hop(t, 1.2, 2.1) + 1.4 * hop(t, 2.4, 3.3))
        sunrise.visible = t > 0.3 && t < 9.8
        sunBall.position.y = lerp(1.6, 4.3, Math.min(1, rise + tries)); sunBall.rotation.z = t * 0.4
        beam.visible = rise > 0.5; beam.scale.set(rise, sunTop.length() * 0.74 * rise, rise)
        fans.forEach((f, i) => { const jump = shout.reduce((n, s) => n + hop(t, s + i * 0.02, s + 0.4 + i * 0.02), 0), party = hold(t, 5.2, 5.5, 8.4, 8.8) * Math.abs(Math.sin(t * 7 + i)); f.position.y = 0.16 * ((i % 5) + 1) + 0.2 * jump + 0.2 * party })
      },
      focus: 0.37, look: [1.3, 2.3, -1], photo: 6.4,
    })

    // ---------- mine 2b and the small red postbox ----------
    const ax = 2.5, az = -7.9, ay = up(ax, az) - 0.05
    adit(ax, ay, az, 0.95)
    const bx = 3, bz = -6, by = up(bx, bz), mail = kit.live(root, bx, by - 0.02, bz)
    kit.rod(mail, '#6b584a', [0, 0, 0], [0, 0.32, 0], 0.03); kit.box(mail, '#d2232e', 0.3, 0.32, 0.2, 0, 0.3, 0); kit.box(mail, '#ffffff', 0.34, 0.04, 0.25, 0, 0.62, 0); kit.box(mail, '#2a1416', 0.18, 0.03, 0.01, 0, 0.5, 0.102); kit.ball(mail, kit.glow('#ffd58a', '#fff3d6'), 0.045, 0.24, 0.62, 0.1); kit.halo(mail, '#ffb85c', 1, 0.24, 0.62, 0.12)
    const kids = ['#e9b23b', '#3b7ea1', '#c94f7c', '#6f9e5b'].map((c, i) => { const g = doll(mail, c, { hat: ['#d2232e', '#ffffff', '#3e6f97', '#e9b23b'][i] }, 1.05); kit.rod(g, '#6b4a35', [0.12, 0.2, 0.05], [0.16, 0.5, 0.1], 0.016); const f = kit.live(g, 0.165, 0.56, 0.1); kit.ball(f, kit.lit('#ffb52e'), 0.045, 0, 0, 0, 0.07); kit.halo(f, '#ff9a3c', 0.8, 0, 0, 0, { always: true, strength: 0.7 }); return g })
    const letters = [0, 1, 2, 3].map((i) => { const g = kit.live(mail); kit.box(g, kit.lit('#fffdf2'), 0.2, 0.13, 0.012, 0, -0.065, 0); kit.ball(g, '#d2232e', 0.025, 0, 0, 0.01); g.rotation.z = 0.2 * i; return g })
    const lights = kit.live(mail, ax - bx, ay - by, az - bz); for (const s of [-1, 1]) kit.box(lights, kit.lit('#ffd76a'), 0.13, 0.15, 0.02, s * 0.34, 0.6, 0.385); kit.box(lights, kit.lit('#ffcf6a'), 0.34, 0.4, 0.02, 0, 0.36, 0.385); kit.halo(lights, '#ffc04a', 3.4, 0, 0.6, 0.6, { always: true, strength: 0.75 })
    const santa = kit.person(mail, ax - bx, ay - by + 0.34, az - bz + 0.5, { coat: '#c8202f', trousers: '#c8202f', hair: '#ffffff', size: 1.7 }); kit.ball(santa.head, '#ffffff', 0.08, 0, 0.015, 0.045, 0.09, 0.06); kit.cone(santa.head, '#c8202f', 0.095, 0.24, 0, 0.1, -0.01); kit.ball(santa.head, '#ffffff', 0.032, 0, 0.34, -0.01)
    const posted = (i: number) => 1.5 + i * 0.75, mouthAt = new T.Vector3(ax - bx, ay - by + 0.6, az - bz + 0.5)
    secret('santa', mail, {
      seconds: 10.5, when: 'night', otherwise: 'A small red box, and nobody at home in the mine. Come back when it is dark.',
      cues: [[0.2, () => sound.tune('67:.5 69:.5 67:.5 64 67:.5 69:.5 67:.5 64', { bpm: 170, voice: 'glass', vol: 0.07 })], ...kids.map((_, i): [number, () => void] => [posted(i), () => { sound.note(60 + i * 4, { voice: 'wood', dur: 0.12, vol: 0.14 }); sound.glide(500, 1500, { dur: 0.6, vol: 0.04, delay: 0.25 }) }]), [6.1, () => { sound.tune('60:.5 64:.5 67:.5 72:1.5', { bpm: 220, vol: 0.12 }) }], [6.9, () => sparks.burst([ax, ay + 1.5, az + 0.6], { n: 40, colors: ['#ffffff', '#ffd76a', '#ff6b5e'], up: 1.8 })], [7.4, () => { for (const d of [0, 0.35, 0.7]) sound.note(48, { voice: 'brass', dur: 0.22, vol: 0.1, delay: d }) }]],
      play(t) {
        kids.forEach((k, i) => {
          const p = posted(i), x = [-0.7, -0.35, 0.45, 0.8][i], z = [0.35, 0.62, 0.62, 0.35][i]
          k.visible = t > 0.05 + i * 0.3 && t < 10.1
          const moving = go(k, t, [[i * 0.3, 2.3, 0.9], [p - 0.05, 0, 0.36, Math.PI], [p + 0.2, 0, 0.36], [p + 0.75, x, z, Math.PI], [9.1, x, z], [10.1, 2.4, 1]])
          k.position.y = up(bx + k.position.x, bz + k.position.z) - by + (moving ? 0.05 * Math.abs(Math.sin(t * 10 + i)) : 0.18 * hold(t, 6.8, 7, 8.8, 9) * Math.abs(Math.sin(t * 8 + i)))
          const l = part(t, p + 0.25, p + 1.25)
          letters[i].visible = l > 0 && l < 1
          letters[i].position.set(lerp(0, mouthAt.x, l), lerp(0.7, mouthAt.y, l) + 1 * hop(l, 0, 1), lerp(0, mouthAt.z, l)); letters[i].rotation.y = l * 9
        })
        lights.visible = t > 6 && t < 9.9
        santa.g.visible = t > 6.5 && t < 9.7
        santa.g.scale.setScalar(1.7 * Math.max(0.01, pop(part(t, 6.5, 7)) * (1 - ramp(t, 9.3, 9.7))))
        santa.armR.rotation.z = hold(t, 7, 7.3, 9, 9.3) * (2.5 + 0.35 * Math.sin(t * 9)); santa.armL.rotation.z = -0.5 * hold(t, 7, 7.3, 9, 9.3)
      },
      focus: 0.266, look: [-0.05, 1.1, -0.8], photo: 7.8,
    })

    // ---------- Barentsburg and its fox ----------
    const kx = 11, kz = -4.6
    const brick = kit.group(root, kx + 0.1, G + 0.8, kz - 1.35)
    kit.block(brick, '#b5674a', 1.25, 1.15, 0.65, 0, 0, { roof: '#e9f0f4', floors: 3 }); kit.box(brick, '#e9c13b', 1.29, 0.1, 0.69, 0, 0.36, 0); kit.sign(brick, 'БАРЕНЦБУРГ', 0.17, 0, 1.31, 0.34, { bg: '#a63a3a', ink: '#fff6df', font: '700 80px Arial, sans-serif' })
    const den = kit.live(root, kx, G, kz); kit.box(den, '#a88a6c', 0.5, 0.2, 0.34); kit.box(den, '#8a6f58', 0.52, 0.03, 0.36, 0, 0.17, 0)
    const cat = kit.live(den, 0, 0.2, 0), ginger = '#ef8a2c'; cat.scale.setScalar(1.15)
    kit.lathe(cat, ginger, [[0, 0], [0.13, 0], [0.12, 0.12], [0.07, 0.24], [0, 0.27]], 0, 0, 0, 12); kit.ball(cat, '#fff2dc', 0.06, 0, 0.12, 0.08, 0.09, 0.05)
    for (const s of [-1, 1]) { kit.ball(cat, '#fff2dc', 0.035, s * 0.05, 0.02, 0.12, 0.025); kit.box(cat, '#c4631a', 0.05, 0.02, 0.12, s * 0.1, 0.13, 0) }
    const face = kit.live(cat, 0, 0.32, 0.01); kit.ball(face, ginger, 0.1, 0, 0, 0, 0.088, 0.085); kit.ball(face, '#fff2dc', 0.04, 0, -0.025, 0.07, 0.03); kit.ball(face, '#d96a6a', 0.013, 0, -0.008, 0.108)
    for (const s of [-1, 1]) { kit.cone(face, ginger, 0.036, 0.075, s * 0.06, 0.06, 0, 4); kit.ball(face, '#2c5a35', 0.017, s * 0.04, 0.018, 0.08) }
    const tail = kit.live(cat, 0.08, 0.05, -0.08); kit.tube(tail, ginger, [[0, 0, 0], [0.16, 0.02, 0], [0.22, 0.14, 0], [0.18, 0.26, 0]], 0.03)
    const papers = kit.live(den, -0.42, 0.72, 0.12), front = kit.sign(papers, 'FOX', 0.3, 0, 0, 0.012, { ink: '#a63a3a' }), rear = kit.sign(papers, 'MIAOW', 0.24, 0, 0, -0.012); rear.rotation.y = Math.PI; front.name = 'paper'
    const officer = kit.person(den, 0, 0, 0, { coat: '#26384f', trousers: '#1f2a3a', hair: '#26384f', size: 1.45 }); kit.disk(officer.head, '#1b2738', 0.1, 0.05, 0, 0.13, 0); kit.box(officer.head, '#1b2738', 0.14, 0.012, 0.07, 0, 0.13, 0.1); kit.ball(officer.head, '#e2b04a', 0.018, 0, 0.155, 0.1)
    kit.box(officer.armL, '#fff8e6', 0.15, 0.2, 0.015, -0.02, -0.24, 0.05)
    const query = kit.live(den); kit.sign(query, '?', 0.34, 0, 0, 0, { bg: '#ffffff', ink: '#26384f' })
    const stamp = kit.live(papers, 0.24, -0.13, 0.03); kit.ring(stamp, '#3f8f5a', 0.1, 0.016); kit.rod(stamp, '#3f8f5a', [-0.05, 0, 0], [-0.01, -0.045, 0], 0.014); kit.rod(stamp, '#3f8f5a', [-0.01, -0.045, 0], [0.06, 0.05, 0], 0.014)
    secret('fox', den, {
      seconds: 10,
      cues: [...steps(0.1, 1.5), [1.7, () => sound.glide(300, 480, { dur: 0.3, type: 'triangle' })], [3, () => sound.tune('72:.25 76:.25', { bpm: 200, voice: 'glass' })], [5.5, () => { sound.note(38, { voice: 'wood', dur: 0.15, vol: 0.25 }) }], [6.2, () => sound.tune('60:.5 67', { bpm: 240, voice: 'brass', vol: 0.07 })], [8.5, () => { sound.glide(600, 1000, { dur: 0.22, type: 'triangle', vol: 0.1 }); sound.glide(1000, 520, { dur: 0.4, type: 'triangle', vol: 0.1, delay: 0.2 }) }]],
      play(t) {
        officer.g.visible = t > 0 && t < 8.6
        const walking = go(officer.g, t, [[0, -1.9, 0.8], [1.15, 0.2, 0.95], [1.5, 0.62, 0.42, -1.15], [6.9, 0.62, 0.42], [7.3, 0.2, 0.95], [8.5, -1.9, 0.8]])
        officer.walk(t * 10, walking ? 0.6 : 0)
        // Cat, paper, cat, paper.
        officer.head.rotation.y = -0.35 * hold(t, 3.4, 3.6, 4, 4.2) + 0.35 * hold(t, 4.2, 4.4, 4.7, 4.9)
        officer.head.rotation.x = -0.25 * hold(t, 3.4, 3.6, 5, 5.2)
        officer.armL.rotation.x = -1.2 * hold(t, 1.6, 1.8, 6.8, 7); officer.armR.rotation.x = -1.9 * hop(t, 5.2, 5.8); officer.armR.rotation.z = 2.5 * hold(t, 6, 6.2, 6.6, 6.8)
        query.visible = t > 1.6 && t < 3.1; query.position.set(0.62, 1.1, 0.42); query.scale.setScalar(Math.max(0.01, pop(part(t, 1.6, 1.9)) * (1 - ramp(t, 2.9, 3.1))))
        papers.visible = t > 2.9 && t < 9.8; papers.scale.setScalar(1.15 * Math.max(0.01, pop(part(t, 2.9, 3.3)) * (1 - ramp(t, 9.4, 9.8))))
        papers.rotation.y = Math.PI * ramp(t, 8.3, 8.7)
        stamp.visible = t > 5.5 && t < 8.5; stamp.scale.setScalar(lerp(2.4, 1, part(t, 5.5, 5.7)))
        face.rotation.y = 0.5 * hold(t, 1.2, 1.6, 6.8, 7.2); face.rotation.z = 0.25 * hold(t, 3.3, 3.6, 5, 5.3); tail.rotation.z = 0.2 * Math.sin(t * 5) * hold(t, 0, 0.3, 9.6, 10)
      },
      idle(t) { tail.rotation.z = 0.25 * Math.sin(t * 1.7); face.rotation.y = 0.3 * Math.sin(t * 0.6) },
      focus: 0.185, look: [0.1, 0.6, 0.2], photo: 5.9,
    })

    // The rest of Barentsburg: a town on a shelf above the water, and the stairs up to it.
    const quay = kit.live(root, kx, G, -5.1), RISE = 0.8
    { const shelf = (q: number): [number, number][] => [[-1.45, 0.05], [1.02, 0.05], [1.12, -1.6], [-1.6, -1.6]].map(([x, z]) => [x * q, (z + 0.8) * q - 0.8]); kit.area(quay, '#8c8079', shelf(1), { h: RISE - 0.03, soft: false }); kit.area(quay, snow, shelf(0.985), { h: RISE, soft: false }) }
    for (let i = 0; i < 14; i++) { const x = 1.22 - i * 0.075; kit.box(quay, '#a88a6c', 0.085, 0.03, 0.26, x, 0.02 + (i * RISE) / 14, 0.2); if (i % 3 === 0) for (const q of [0.08, 0.32]) kit.rod(quay, '#6b584a', [x, 0, q], [x, 0.24 + (i * RISE) / 14, q], 0.012) }
    for (const q of [0.08, 0.32]) kit.rod(quay, '#6b584a', [1.22, 0.24, q], [0.245, 0.24 + (13 * RISE) / 14, q], 0.012)
    kit.box(quay, '#8a6f58', 0.5, 0.05, 0.4, 1.42, -0.06, 0.2); kit.boat(quay, 1.78, 0.35, { len: 0.7, color: '#e9c13b', y: 0.03 - G }).rotation.y = Math.PI / 2
    kit.box(quay, '#a3574a', 0.2, 0.34, 0.18, -0.98, RISE, -0.22); kit.box(quay, '#8c8f94', 0.19, 0.07, 0.12, -0.98, RISE + 0.34, -0.22); kit.ball(quay, '#8c8f94', 0.08, -0.98, RISE + 0.49, -0.22, 0.095); kit.cone(quay, '#7b7e84', 0.03, 0.06, -0.98, RISE + 0.41, -0.155, 5).rotation.x = Math.PI
    for (const [text, y] of [['НАША ЦЕЛЬ –', 0.74], ['КОММУНИЗМ!', 0.56]] as const) kit.sign(quay, text, 0.16, -0.98, RISE + y, -0.5, { bg: '#c5332e', ink: '#fff6df', font: '800 80px Arial, sans-serif' })
    for (const q of [-0.4, 0.4]) kit.rod(quay, '#5d6468', [-0.98 + q, RISE, -0.52], [-0.98 + q, RISE + 0.82, -0.52], 0.02)
    const guest = kit.person(quay, 0, 0, 0, { coat: '#e8722e', hat: '#3e6f97', size: 0.95 }); kit.box(guest.g, '#3f6b4f', 0.17, 0.24, 0.12, 0, 0.16, -0.13)
    const nina = kit.person(quay, 0, 0, 0, { coat: '#a63a6a', trousers: '#3b3b46', hair: '#c8202f', size: 0.95 }); kit.ball(nina.head, '#c8202f', 0.1, 0, 0.03, -0.02); for (const arm of [nina.armL, nina.armR]) kit.box(arm, '#e9e2d3', 0.1, 0.13, 0.08, 0, -0.34, 0.02)
    const words = (['Phew!', 'Чай?'] as const).map((text) => { const g = kit.live(quay); kit.sign(g, text, 0.24, 0, 0, 0, { bg: '#ffffff', ink: '#26384f' }); return g }), cup = kit.live(quay); kit.disk(cup, '#ffffff', 0.05, 0.08, 0, 0, 0, 0.06, 12); kit.disk(cup, '#b5672a', 0.05, 0.01, 0, 0.075, 0, 0.05, 12)
    /** Up the stairs: 0 is on the quay, 1 is on the shelf. */
    const climb = (g: T.Object3D, k: number, t: number, z: number, moving: boolean) => { g.position.set(lerp(1.3, 0.12, k), RISE * Math.min(1, Math.ceil(k * 14) / 14) + (moving ? 0.03 * Math.abs(Math.sin(t * 10)) : 0), z); g.rotation.y = -Math.PI / 2 }
    act('barentsburg', quay, {
      seconds: 11,
      cues: [...[0.5, 0.75, 1, 1.25, 1.5, 2.9, 3.25, 3.6, 5, 5.4, 5.8, 6.2].map((s, i): [number, () => void] => [s, () => sound.note(52 + i * 2, { voice: 'wood', dur: 0.12, vol: 0.13 })]), ...[1.9, 2.3, 4.1, 4.5].map((s): [number, () => void] => [s, () => sound.hiss({ from: 700, to: 300, dur: 0.3, vol: 0.09 })]), [3.9, () => sound.tune('72:.25 74:.25 76:.25 77:.25 79:.25 81:.25 83:.25 84', { bpm: 260, voice: 'glass', vol: 0.08 })], [6.9, () => sound.glide(420, 160, { dur: 0.6, type: 'triangle' })], [8.2, () => sound.tune('64:.5 69:.5 72', { bpm: 220, voice: 'bell', vol: 0.09 })]],
      play(t) {
        const k = 0.36 * part(t, 0.4, 1.7) + 0.3 * part(t, 2.8, 3.8) + 0.34 * part(t, 4.9, 6.4), up1 = [[0.4, 1.7], [2.8, 3.8], [4.9, 6.4]].some(([a, b]) => t > a && t < b), flop = hold(t, 6.8, 7.1, 9.2, 9.6)
        guest.g.visible = t > 0.1 && t < 10.7; climb(guest.g, k, t, 0.2 - 0.32 * ramp(t, 6.2, 6.7), up1); guest.walk(t * 11, up1 ? 0.6 : 0)
        guest.head.rotation.x = 0.45 * (hold(t, 1.7, 1.9, 2.6, 2.8) + hold(t, 3.8, 4, 4.7, 4.9)); guest.g.position.y += up1 || t < 1.7 || t > 5 ? 0 : 0.012 * Math.sin(t * 13)
        guest.g.rotation.x = -1.35 * flop; guest.g.position.y += 0.08 * flop; if (t > 9.6) guest.g.scale.setScalar(0.95 * Math.max(0.01, 1 - ramp(t, 10.3, 10.7))); else guest.g.scale.setScalar(0.95)
        // Nina does this every day, with the shopping. She goes over the top of him.
        const n = part(t, 3.7, 5.2); nina.g.visible = t > 3.5 && t < 10.7; climb(nina.g, n, t * 1.6, 0.2, n > 0 && n < 1); nina.g.position.y += 0.5 * hop(t, 4.2, 4.85); nina.walk(t * 18, n > 0 && n < 1 ? 0.7 : 0)
        if (n >= 1) { const w = ramp(t, 5.2, 5.9); nina.g.position.set(lerp(0.12, -0.42, w), RISE, lerp(0.2, -0.12, w)); nina.g.rotation.y = lerp(-Math.PI / 2, 1.3, ramp(t, 5.9, 6.4)) } nina.g.scale.setScalar(0.95 * Math.max(0.01, 1 - ramp(t, 10.3, 10.7)))
        const tea = hold(t, 7.7, 8, 10, 10.3); nina.armR.rotation.x = -1.3 * tea; show(cup, tea); cup.position.set(-0.24, RISE + 0.3, -0.16)
        show(words[0], hold(t, 6.9, 7.2, 8, 8.2)); words[0].position.set(0.2, RISE + 0.55, 0); show(words[1], hold(t, 8, 8.3, 9.9, 10.2)); words[1].position.set(-0.42, RISE + 0.75, 0)
      },
      focus: 0.19, look: [0.1, 1, 0.1], photo: 4.5,
    })

    // ---------- the satellite station on Platåberget ----------
    const plateau = kit.live(root, 9, G + 2.48, -8.7)
    const domes = ([[-0.78, 0.3, 0.3], [-0.2, 0.75, 0.22], [0.35, 0.35, 0.38], [0.95, 0.45, 0.22], [-0.3, -0.3, 0.34], [0.75, -0.5, 0.3], [0.1, -0.95, 0.2], [-0.95, -0.55, 0.2]] as const).map(([x, z, q]) => { kit.disk(plateau, '#aab2b8', q * 0.85, 0.12, x, -0.03, z, q * 0.8, 14); const g = kit.live(plateau, x, 0.05, z); kit.ball(g, '#fbfcfd', q, 0, q * 0.68, 0); for (const a of [0, 1, 2]) kit.ring(g, '#d5dde2', q, 0.006, 0, q * 0.68, 0).rotation.y = (a * Math.PI) / 3; const h = kit.ring(g, '#d5dde2', q, 0.006, 0, q * 0.68, 0); h.rotation.x = Math.PI / 2; return g })
    kit.house(plateau, '#c9512f', -0.65, 0.95, { w: 0.4, d: 0.3, h: 0.2, roof: '#e9f0f4', chimney: false }); kit.box(plateau, kit.glow('#ff5a4a', '#c8372d'), 0.04, 0.04, 0.04, 0.35, 0.68, 0.35)
    const sat = kit.live(plateau); kit.box(sat, '#e2b04a', 0.2, 0.22, 0.2, 0, -0.11, 0); for (const q of [-1, 1]) { kit.box(sat, '#2f5fa8', 0.38, 0.2, 0.02, q * 0.33, -0.1, 0); kit.box(sat, '#8fb4e0', 0.38, 0.012, 0.025, q * 0.33, 0, 0) } kit.ball(sat, '#f2f4f5', 0.06, 0, 0.16, 0)
    const count = Array.from({ length: 14 }, (_, i) => { const a = Math.PI * (0.84 - (0.68 * i) / 13), g = kit.live(plateau, Math.cos(a) * 2.35, 0.1 + Math.sin(a) * 2.35, 0); kit.ball(g, kit.lit('#ffd24a'), 0.07); return g })
    const link = kit.live(plateau, 0.35, 0.55, 0.35); kit.disk(link, kit.glass('#8fe8ff', 0.3), 0.05, 1, 0, 0, 0, 0.16, 14)
    const news = kit.live(plateau, 0, 1.55, 0.9); kit.sign(news, 'TOMORROW: SNOW', 0.3, 0, 0, 0, { bg: '#1d4f7d', ink: '#ffffff' })
    // Fourteen times round the Earth, and over this mountain every time: a whole day in six seconds.
    const rounds = (t: number) => 14 * part(t, 0.4, 6.8), lap = (i: number) => 0.4 + ((i + 0.5) / 14) * 6.4, aim = new T.Vector3(), upright = new T.Vector3(0, 1, 0), dish = new T.Vector3(0.35, 0.55, 0.35)
    act('svalsat', plateau, {
      seconds: 11,
      cues: [...count.map((_, i): [number, () => void] => [lap(i), () => sound.note([72, 74, 76, 79, 81, 84, 86, 72, 74, 76, 79, 81, 84, 88][i], { voice: 'glass', dur: 0.25, vol: 0.09 })]), [7.1, () => sound.tune('79:.5 84:.5 88', { bpm: 260, voice: 'bell', vol: 0.1 })], [8.2, () => sound.hiss({ from: 500, to: 900, dur: 2, vol: 0.1 })], ...[8.2, 8.6, 9, 9.4].map((s): [number, () => void] => [s, () => sparks.burst([9, G + 5, -8.2], { n: 40, colors: ['#ffffff', '#e3edf3'], up: -0.2, speed: 1.3, gravity: 1.2, spread: 1, life: 1.8, size: 0.05 })])],
      play(t) {
        const n = rounds(t), a = Math.PI / 2 - (n - 0.5) * TAU, near = Math.max(0, Math.sin(a) - 0.75) * 4
        sat.visible = n > 0 && n < 14; sat.position.set(-Math.cos(a) * 1.9, Math.sin(a) * 1.75, 0.1); sat.rotation.z = t * 0.6
        link.visible = sat.visible && near > 0; aim.copy(sat.position).sub(dish); link.scale.set(1, Math.max(0.01, aim.length()), 1); link.quaternion.setFromUnitVectors(upright, aim.normalize())
        count.forEach((g, i) => show(g, pop(part(t, lap(i), lap(i) + 0.25)) * (1 - ramp(t, 9.8, 10.3))))
        domes.forEach((g, i) => g.scale.setScalar(1 + 0.09 * [0, 1].reduce((m, q) => m + (i + q * 8 < 14 ? hop(t, lap(i + q * 8), lap(i + q * 8) + 0.35) : 0), 0)))
        show(news, pop(part(t, 7.1, 7.5)) * (1 - ramp(t, 10.3, 10.7)))
      },
      focus: 0.27, look: [0, 0.95, 0], photo: 7.6,
    })

    // ---------- the glacier ----------
    // Austfonna on Nordaustlandet, the largest ice cap in the archipelago.
    const gx = -8.2, gz = 12
    const flow = new T.CatmullRomCurve3([[gx + 0.7, 1.2, gz - 4.1], [gx + 0.5, 1.8, gz - 3], [gx + 0.2, 1.6, gz - 1.7], [gx, 1.15, gz - 0.1]].map((v) => new T.Vector3(...(v as [number, number, number]))))
    { const pos: number[] = [], col: number[] = [], n = 34, m = 12, c = new T.Color(), pale = new T.Color('#f4fafd'), crack = new T.Color('#86c4e0'), grit = new T.Color('#a8aeb4')
      const at = (i: number, j: number) => { const p = flow.getPoint(i / n), u = (j / m) * 2 - 1, w = 1.75 + 0.25 * Math.sin(i * 0.5); return [p.x + u * w, p.y - (p.y - 0.28) * u ** 4 + 0.09 * (dice(i, j) - 0.5) - (i % 3 === 0 && i > 14 ? 0.12 : 0), p.z + 0.35 * u * u * -1] }
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const q = [at(i, j), at(i + 1, j), at(i, j + 1), at(i + 1, j + 1)]; for (const tri of [[0, 1, 2], [1, 3, 2]]) { c.copy(j === 4 || j === 8 ? grit : i % 3 === 0 && i > 14 ? crack : pale).multiplyScalar(0.96 + 0.06 * dice(j, i)); if (j === 4 || j === 8) c.lerp(pale, 0.45); for (const k of tri) { pos.push(...q[k]); col.push(c.r, c.g, c.b) } } }
      kit.mesh(root, kit.colored(pos, col), '#ffffff') }
    const tongue = kit.live(root, gx, 0, gz), ices = ['#a8dcf0', '#c8ecf8', '#7fc3e2', '#e4f6fc']
    const shard = (p: T.Object3D, i: number, x: number, h: number, z: number) => { const m = kit.disk(p, ices[i % 4], 0.24, h, x, -0.05, z, 0.19, 5); m.rotation.y = i * 1.3; kit.disk(p, '#f7fcfe', 0.19, 0.05, x, h - 0.06, z, 0.15, 5).rotation.y = i * 1.3 }
    for (let i = 0; i < 10; i++) { const x = -1.6 + i * 0.355; if (i < 4 || i > 6) shard(tongue, i, x, 1.22 - 0.35 * Math.abs(x / 1.7) ** 3 + 0.18 * (dice(i, 5) - 0.5), 0.1 + 0.12 * dice(i, 2)); shard(tongue, i + 2, x + 0.17, 1.1 - 0.3 * Math.abs(x / 1.7) ** 3, -0.12) }
    const block = kit.live(tongue, 0.18, 0, 0.2); for (let i = 0; i < 3; i++) shard(block, i + 4, -0.36 + i * 0.36, 1.24 + 0.12 * (i % 2), 0)
    const wave = kit.live(tongue); { const w = kit.tube(wave, '#d9f2f8', Array.from({ length: 9 }, (_, i) => { const a = 0.35 + (i / 8) * (Math.PI - 0.7); return [Math.cos(a), 0, Math.sin(a)] as [number, number, number] }), 0.1); w.scale.y = 1.4 }
    const raft = kit.live(tongue, 0.75, 0, 2.55); floe(raft, 0.62)
    const seal = kit.live(raft, 0, 0.08, 0); kit.ball(seal, '#7c8791', 0.3, 0, 0.12, 0, 0.13, 0.14); kit.ball(seal, '#7c8791', 0.12, 0.27, 0.27, 0, 0.13, 0.11); kit.rod(seal, '#7c8791', [0.12, 0.13, 0], [0.26, 0.25, 0], 0.1); kit.ball(seal, '#d6dde2', 0.06, 0.36, 0.25, 0, 0.045, 0.06); for (const s of [-1, 1]) { kit.ball(seal, '#1d1a22', 0.02, 0.345, 0.32, s * 0.06); kit.ball(seal, '#6a747e', 0.09, 0.05, 0.03, s * 0.16, 0.02, 0.05); kit.ball(seal, '#6a747e', 0.09, -0.32, 0.12, s * 0.06, 0.03, 0.04) } kit.ball(seal, '#1d1a22', 0.02, 0.415, 0.265, 0)
    act('glacier', tongue, {
      seconds: 9,
      cues: [[0.4, () => sound.hiss({ from: 2400, to: 1200, dur: 0.2, vol: 0.16 })], [1.1, () => sound.hiss({ from: 2600, to: 900, dur: 0.3, vol: 0.2 })], [1.7, () => { sound.hiss({ from: 260, to: 60, dur: 2.2, vol: 0.5 }); sound.glide(90, 40, { dur: 1.6, vol: 0.2 }) }], [2.6, () => { for (const x of [-0.3, 0.3, 0.8]) sparks.burst([gx + x, 0.1, gz + 1], { n: 40, colors: ['#ffffff', '#bfe6f2', '#8fd3e0'], up: 3, speed: 1.4, size: 0.08 }); sound.hiss({ from: 1200, to: 200, dur: 1.4, vol: 0.3 }) }], [4, () => sound.glide(400, 1100, { dur: 0.5 })], [5.2, () => { sound.glide(500, 330, { dur: 0.25, type: 'sawtooth', vol: 0.07 }); sound.glide(500, 330, { dur: 0.25, type: 'sawtooth', vol: 0.07, delay: 0.35 }) }]],
      play(t) {
        const crackle = hold(t, 0.4, 0.6, 1.6, 1.8), fall = part(t, 1.7, 2.7) ** 1.8, float = part(t, 2.7, 4), grow = ramp(t, 8, 8.9)
        // Breaks off, topples, bobs, and drifts away as an iceberg. A new front moves up.
        const back = t > 7.9
        block.position.set(0.18 + 0.02 * crackle * Math.sin(t * 60), back ? -1.3 * (1 - grow) : -0.45 * fall + 0.25 * boing(t, 2.7, 5, 1), back ? 0.2 : 0.2 + 0.75 * fall + 0.5 * float)
        block.rotation.set(back ? 0 : 1.15 * fall + 0.12 * boing(t, 2.7, 5, 1), 0, 0)
        if (t > 6.8 && !back) block.position.y -= ramp(t, 6.8, 7.8) * 1.2
        const w = part(t, 2.7, 5.2)
        wave.visible = w > 0 && w < 1; wave.position.set(0.25, -0.03, 0.7); wave.scale.set(0.4 + w * 2.6, 1.6 * (1 - w) + 0.1, 0.4 + w * 2.6)
        const ride = hold(t, 3.5, 4, 4.3, 5.1), surf = ramp(t, 3.6, 5) * (1 - ramp(t, 7, 8.6))
        raft.position.set(0.75 + 0.2 * surf, 0.5 * ride + 0.03 * Math.sin(t * 2) * (t > 0 ? 1 : 0), 2.55 + 0.85 * surf); raft.rotation.set(-0.45 * hold(t, 3.4, 3.8, 4, 4.4) + 0.35 * hold(t, 4.3, 4.6, 4.8, 5.2), 0, 0)
        seal.rotation.set(0, -0.6, 0.35 * hold(t, 5, 5.2, 5.9, 6.2)); seal.position.y = 0.08 + 0.28 * hop(t, 4.2, 4.8)
      },
      idle(t) { raft.position.y = 0.02 * Math.sin(t * 1.3) },
      focus: 0.296, look: [0.3, 0.6, 1],
    })

    // ---------- Pyramiden ----------
    const px = 2.2, pz = 6.2, square = kit.live(root, px, G, pz); square.rotation.y = -0.6 // down to Billefjorden, on its east side
    kit.block(square, '#c08a6c', 1.5, 0.95, 0.6, -0.55, -1.15, { floors: 3, roof: '#e9f0f4', lit: 0 }); kit.block(square, '#d9cbb0', 1.1, 0.95, 0.6, 1.15, -0.85, { floors: 3, roof: '#e9f0f4', lit: 0, turn: -0.35 })
    kit.area(square, stone, [[-1.25, -0.7], [1.5, -0.4], [1.4, 1.35], [-1, 1.3]], { h: 0.02 })
    const lawn = kit.live(square, 0, 0.02, 0.15); kit.box(lawn, '#a79c6c', 1.3, 0.035, 0.75)
    const green = kit.live(square, 0, 0.055, 0.15); kit.box(green, '#6fae4c', 1.3, 0.02, 0.75)
    // A small, thoughtful bust on a tall plinth.
    const bust = kit.group(square, 0, 0.02, -0.42); kit.box(bust, '#a3574a', 0.26, 0.62, 0.24); kit.box(bust, '#8c8f94', 0.22, 0.08, 0.14, 0, 0.62, 0); kit.ball(bust, '#8c8f94', 0.095, 0, 0.8, 0, 0.115); kit.cone(bust, '#7b7e84', 0.035, 0.07, 0, 0.72, 0.075, 5).rotation.x = Math.PI
    const lit = kit.live(square); for (const [x, z, n, turn] of [[-0.55, -0.83, 4, 0], [1.05, -0.54, 3, -0.35]]) { const g = kit.group(lit, x, 0, z); g.rotation.y = turn; for (let i = 0; i < n; i++) for (const f of [0, 1, 2]) kit.box(g, kit.lit('#ffd98a'), 0.15, 0.15, 0.02, (i - (n - 1) / 2) * 0.33, 0.1 + f * 0.31, 0) }
    const piano = kit.live(square, -0.75, 0.03, 0.55); kit.area(piano, '#4a1f1c', [[-0.32, -0.2], [0.05, -0.22], [0.3, -0.05], [0.12, 0.1], [0, 0.24], [-0.32, 0.24]], { y: 0.2, h: 0.1 }); kit.box(piano, '#fffaf0', 0.09, 0.02, 0.4, -0.36, 0.23, 0.02); for (const [x, z] of [[-0.24, -0.14], [-0.24, 0.18], [0.18, -0.06]]) kit.box(piano, '#33120f', 0.035, 0.2, 0.035, x, 0, z); { const lid = kit.box(piano, '#5a2622', 0.5, 0.02, 0.38, 0.02, 0.42, -0.1); lid.rotation.x = 0.7 } piano.scale.setScalar(1.35); piano.rotation.y = -0.4
    const pianist = doll(square, '#23262f', { hair: '#241d22' }, 1.2), folk = ['#c8202f', '#3b7ea1', '#e9b23b', '#6f9e5b', '#c94f7c', '#7a5aa0'].map((c, i) => doll(square, c, { hair: i % 2 ? '#e0b04a' : '#4a3226', hat: i === 2 ? '#8a6a4a' : undefined }, i > 3 ? 0.8 : 1.15))
    const boat = kit.boat(square, -1.6, 2.6, { len: 1.5, color: '#a63a3a', y: 0.03 - G }), gull = kit.gull(square, 0, 2, 0, 1.5)
    act('pyramiden', square, {
      seconds: 13,
      cues: [[0.3, () => sound.glide(200, 500, { dur: 0.6 })], [1.3, () => sound.tune('57:.5 64:.5 64:.5 62:.5 64:.5 60:.5 57:.5 57:.5 64:.5 64:.5 65:.5 62:.5 67:2 60:.5 69:.5 69:.5 67:.5 65:.5 64:1.5', { bpm: 210, voice: 'glass', vol: 0.1, faster: 0 })], [7.2, () => sound.note(43, { voice: 'brass', dur: 1.2, vol: 0.14 })], [9.6, () => sound.hiss({ from: 400, to: 800, dur: 2.6, vol: 0.1 })], [10.9, () => { for (const d of [0, 0.25, 0.5]) sound.glide(1100, 700, { dur: 0.18, vol: 0.06, delay: d, type: 'triangle' }) }], [12.1, () => sound.note(69, { voice: 'glass', dur: 0.9, vol: 0.1 })]],
      play(t) {
        const life = hold(t, 0.2, 1, 6.8, 9.2)
        lit.visible = t > 0.3 && t < 9; green.visible = life > 0.02; green.scale.set(Math.max(0.01, life), 1, Math.max(0.01, life))
        pianist.visible = t > 0.6 && t < 9
        go(pianist, t, [[0.6, -1.32, 0.35, 1.2], [7.3, -1.32, 0.35], [8.9, -1.55, 2.2]]); pianist.position.y = 0.05 * Math.abs(Math.sin(t * 9)) * hold(t, 1.2, 1.4, 6.8, 7)
        folk.forEach((f, i) => {
          // They dance round the lawn. Then the ship calls, and they go.
          const s = 0.5 + i * 0.12, a = t * 0.9 + (i / 6) * TAU, leave = 7.3 + i * 0.2, x = Math.cos(a) * 0.85 + 0.05, z = 0.42 + Math.sin(a) * 0.55
          f.visible = t > s && t < leave + 1.6
          const k = ramp(t, leave, leave + 1.6)
          f.position.set(lerp(x, -1.55, k), 0.06 + 0.11 * Math.abs(Math.sin(t * 6 + i * 1.6)) * (1 - k), lerp(z, 2.2, k)); f.rotation.y = k > 0 ? -0.7 : -a + 0.3
        })
        const off = ramp(t, 9.3, 11.5)
        boat.visible = t > 5.8 && t < 11.6; boat.position.set(lerp(lerp(1.2, -1.6, ramp(t, 5.8, 7.2)), -2.8, off), 0.03 - G, lerp(2.75, 4.2, off)); boat.rotation.y = lerp(Math.PI, 3.9, ramp(t, 9.2, 10)); boat.scale.setScalar(Math.max(0.01, 1 - ramp(t, 11, 11.6)) * Math.max(0.01, ramp(t, 5.8, 6.4)))
        // Only the piano stays, and the new tenants.
        const land = ramp(t, 10, 12); gull.visible = t > 9.6 && t < 12.95; gull.position.set(lerp(2.6, 0, land), lerp(2.6, 1, land), lerp(1.6, -0.42, land)); gull.rotation.y = lerp(2.6, 3.6, land); gull.flap(t * 14 * (land < 1 ? 1 : 0))
      },
      focus: 0.207, look: [-0.25, 0.45, 0.3],
    })

    // ---------- Ny-Ålesund: the big ear ----------
    const IY = G, dx = NX + 0.75, dz = NZ + 0.1, scope = kit.live(root, dx, IY, dz)
    kit.disk(scope, '#eef2f4', 0.42, 0.28, 0, 0, 0, 0.34); kit.disk(scope, '#d6dde2', 0.16, 0.6, 0, 0.28, 0, 0.13)
    const neck = kit.live(scope, 0, 0.92, 0), ear = kit.live(neck); kit.box(neck, '#c3ccd2', 0.26, 0.22, 0.24, 0, -0.12, 0)
    kit.lathe(ear, '#f6f9fb', [[0, 0.1], [0.35, 0.17], [0.62, 0.34], [0.75, 0.52], [0.72, 0.53], [0.58, 0.39], [0.33, 0.23], [0, 0.17]], 0, 0, 0, 26); kit.ball(ear, '#aab5bc', 0.16, 0, 0.06, 0)
    for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU; kit.rod(ear, '#9aa5ad', [Math.cos(a) * 0.6, 0.4, Math.sin(a) * 0.6], [0, 0.85, 0], 0.014) } kit.ball(ear, '#d2232e', 0.05, 0, 0.86, 0)
    for (const [x, z, c] of [[-1.4, -0.35, '#c9512f'], [-0.95, -0.75, '#e0a52e'], [-0.3, -1, '#4f8a72']] as const) kit.house(root, c, NX + x, NZ + z, { w: 0.44, d: 0.5, h: 0.32, y: IY, roof: '#e9f0f4', chimney: false })
    const chatty = kit.person(scope, 0, 0, 0, { coat: '#c94f7c', hat: '#f6d03c', size: 1.4 }), phone = kit.live(chatty.armR, 0.03, -0.17, 0.03); kit.box(phone, '#1d1d26', 0.07, 0.13, 0.02); const screen = kit.live(phone); kit.box(screen, kit.lit('#7fd8ff'), 0.055, 0.1, 0.004, 0, 0.015, 0.013)
    const arcs = [0, 1, 2].map((i) => { const g = kit.live(scope), r = 0.13 + i * 0.13; kit.tube(g, kit.lit('#1f9fff'), Array.from({ length: 7 }, (_, j) => { const a = Math.PI * (0.25 + (j / 6) * 0.5); return [Math.cos(a) * r, Math.sin(a) * r, 0] as [number, number, number] }), 0.028); return g })
    const quasar = kit.live(scope, -1.15, 2.75, -0.7); kit.ball(quasar, kit.lit('#fff4c9'), 0.09); for (const [a, b] of [[0.28, 0], [0, 0.28]]) kit.rod(quasar, kit.lit('#fff4c9'), [-a, -b, 0], [a, b, 0], 0.014); kit.halo(quasar, '#b9a6ff', 1.6, 0, 0, 0, { always: true, strength: 0.9 })
    const pings = [0, 1, 2, 3].map(() => { const g = kit.live(scope); kit.ring(g, kit.lit('#b79cff'), 0.2, 0.022); return g })
    const listen = 5.6
    secret('radio', scope, {
      seconds: 11, solo: true, // needs the same village as the bear alarm
      cues: [...steps(0.1, 1.1), ...[1.4, 2, 2.6].map((s): [number, () => void] => [s, () => { sound.tune('84:.25 88:.25 84:.25', { bpm: 240, voice: 'glass', vol: 0.06 }) }]), [2.4, () => sound.glide(120, 240, { dur: 1, vol: 0.1, type: 'triangle' })], [3.9, () => sound.glide(300, 120, { dur: 0.5, type: 'sawtooth', vol: 0.07 })], [4.6, () => sound.glide(900, 150, { dur: 0.4 })], [5, () => sound.glide(220, 130, { dur: 1, vol: 0.08, type: 'triangle' })], ...[0, 1, 2, 3].map((i): [number, () => void] => [listen + 1.5 + i * 0.7, () => sound.note([88, 91, 86, 93][i], { voice: 'glass', dur: 0.7, vol: 0.09 })])],
      play(t) {
        const stare = hold(t, 2.2, 3.2, 5, 6), up2 = ramp(t, 5, 6) * (1 - ramp(t, 10, 10.9))
        // Towards the phone, a stern shake, then back to the sky.
        neck.rotation.y = -0.1 * stare + 0.18 * hold(t, 3.4, 3.5, 4.3, 4.5) * Math.sin(t * 14)
        ear.rotation.set(1.62 * stare - 0.42 * up2, 0, 0.42 * up2)
        chatty.g.visible = t > 0 && t < 10.7
        const walking = go(chatty.g, t, [[0, -1.6, 1.25], [1.2, -0.15, 1.35, 0.35], [3, -0.15, 1.35, 2.9], [5.6, -0.15, 1.35, 0.3], [9.4, -0.15, 1.35], [10.7, -1.6, 1.25]])
        chatty.walk(t * 10, walking ? 0.6 : 0)
        chatty.g.position.y = 0.12 * hop(t, 3.1, 3.35)
        const on = t < 4.7
        chatty.armR.rotation.x = -1.9 * hold(t, 1.2, 1.5, 4.7, 5.1); phone.visible = t < 5.1; screen.visible = on
        if (t > 6 && t < 9.4) { chatty.head.rotation.x = -0.4 * hold(t, 6, 6.4, 9, 9.4); chatty.armL.rotation.z = -2.4 * hold(t, 6.2, 6.6, 9, 9.3) } else chatty.head.rotation.x = 0
        arcs.forEach((a, i) => { const k = (t * 1.7 + 1 - i * 0.22) % 1; a.visible = t > 1.4 && on && k > 0.25; a.position.set(0.12, 1 + 0.05 * i, 1.55) })
        quasar.visible = t > listen && t < 10.6; quasar.scale.setScalar(Math.max(0.01, hold(t, listen, listen + 0.4, 10, 10.6) * (1 + 0.15 * Math.sin(t * 9))))
        pings.forEach((p, i) => { const k = part(t, listen + 0.4 + i * 0.7, listen + 1.6 + i * 0.7); p.visible = k > 0 && k < 1; p.position.set(lerp(-1.15, -0.2, k), lerp(2.75, 1.4, k), lerp(-0.7, -0.1, k)); p.scale.setScalar(1.6 - k * 0.9) })
      },
      idle(t) { neck.rotation.y = 0.35 * Math.sin(t * 0.25); ear.rotation.set(0.35, 0, 0.12) },
      focus: 0.244, look: [-0.3, 1.5, 0.1], photo: 3.7,
    })

    // The village itself: the little coal train, and a house with room for all.
    const village = kit.live(root, 10.7, IY, 6.2)
    for (const [x, z, c, turn] of [[NX + 0.4, NZ - 1.15, '#3e6f97', 0], [NX - 2.35, NZ + 1.9, '#4f8a72', 0.2], [NX - 1.35, NZ - 1.75, '#e6e0d0', 0], [NX + 1.35, NZ - 0.95, '#c9512f', -0.2]] as const) kit.house(root, c, x, z, { w: 0.44, d: 0.5, h: 0.32, y: IY, roof: '#e9f0f4', chimney: false, turn })
    for (const q of [-0.07, 0.07]) kit.box(village, '#6b5a50', 2.5, 0.02, 0.018, 0.35, 0.035, 0.6 + q); for (let i = 0; i < 13; i++) kit.box(village, '#7a6552', 0.05, 0.025, 0.24, -0.82 + i * 0.195, 0.012, 0.6)
    const train = kit.live(village, 0, 0.055, 0.6), black = '#2b2d33'
    kit.box(train, black, 0.42, 0.07, 0.17, 0, 0.04, 0); kit.disk(train, '#2f5a45', 0.075, 0.27, -0.06, 0.18, 0, 0.075, 14).rotation.z = -Math.PI / 2; kit.box(train, '#2f5a45', 0.15, 0.2, 0.18, -0.13, 0.1, 0); kit.box(train, black, 0.2, 0.025, 0.22, -0.13, 0.3, 0); kit.disk(train, black, 0.025, 0.13, 0.15, 0.24, 0, 0.04, 10); kit.ball(train, '#e2b04a', 0.03, 0.04, 0.26, 0)
    for (const u of [-0.12, 0.1]) for (const q of [-1, 1]) kit.disk(train, '#a63a3a', 0.055, 0.02, u, 0.05, q * 0.095 + 0.01, 0.055, 12).rotation.x = Math.PI / 2
    for (const u of [-0.42, -0.74]) { kit.box(train, '#7a5a42', 0.26, 0.11, 0.18, u, 0.06, 0); for (const e of [-0.07, 0.07]) for (const q of [-1, 1]) kit.disk(train, black, 0.035, 0.02, u + e, 0.035, q * 0.085 + 0.01, 0.035, 10).rotation.x = Math.PI / 2; for (const [e, f] of [[-0.06, 0.03], [0.05, -0.03], [0, 0.04], [0.07, 0.04], [-0.05, -0.04]]) kit.ball(train, '#26262c', 0.05, u + e, 0.17, f, 0.035) }
    const refuge = kit.live(village, -1.25, 0, -0.05); kit.house(refuge, '#c9512f', 0, 0, { w: 0.5, d: 0.52, h: 0.36, roof: '#e9f0f4', chimney: false })
    const neighbours = ['#3e6f97', '#e0a52e', '#4f8a72', '#c94f7c', '#ffffff'].map((c, i) => doll(village, c, { hat: ['#c8202f', '#3e6f97', '#ffffff', '#e0a52e', '#3b3b46'][i] }, 0.95)), visitor = polarBear(kit, village, 2, 0, 0.2, { size: 0.72 })
    const alarm = kit.live(village, 0.1, 0.85, 0.1); kit.sign(alarm, '!', 0.36, 0, 0, 0, { bg: '#d2232e', ink: '#ffffff' })
    const chuff = () => { const v = new T.Vector3(0.15, 0.4, 0); train.localToWorld(v); sparks.burst([v.x, v.y, v.z], { n: 5, colors: ['#ffffff', '#cfd6da'], up: 0.8, speed: 0.25, gravity: -0.3, size: 0.09, life: 1 }) }, safe = (i: number) => 3.7 + i * 0.32
    act('nyalesund', village, {
      seconds: 12,
      cues: [[0.3, () => sound.tune('79:.5 79', { bpm: 200, voice: 'brass', vol: 0.07 })], ...[0.5, 0.9, 1.3, 1.7, 7.9, 8.3, 8.7, 9.1].map((s): [number, () => void] => [s, () => { chuff(); sound.hiss({ from: 900, to: 400, dur: 0.18, vol: 0.09 }) }]), [2.6, () => sound.glide(500, 1300, { dur: 0.3 })], ...neighbours.map((_, i): [number, () => void] => [safe(i), () => sound.note(58 + i * 3, { voice: 'wood', dur: 0.12, vol: 0.15 })]), [5.4, () => sound.note(43, { voice: 'wood', dur: 0.2, vol: 0.25 })], [7.6, () => sound.tune('79:.5 84', { bpm: 200, voice: 'brass', vol: 0.07 })]],
      play(t) {
        train.position.x = 0.75 * (ramp(t, 0.4, 2) - ramp(t, 2.6, 4)) + 0.85 * (ramp(t, 7.8, 9.4) - ramp(t, 10.6, 11.7))
        neighbours.forEach((g, i) => {
          const x = -0.35 + i * 0.3, z = 0.12 + 0.13 * (i % 2)
          g.visible = t > 0.1 && t < safe(i)
          const running = go(g, t, [[0, x, z, 0.6 - i * 0.3], [2.75, x, z], [safe(i) - 0.25, -1.25, 0.34], [safe(i), -1.25, 0.12]])
          g.position.y = running ? 0.06 * Math.abs(Math.sin(t * 14 + i)) : 0.25 * hop(t, 2.5, 2.75)
        })
        show(alarm, hold(t, 2.5, 2.7, 3.3, 3.5))
        // Each one that squeezes in makes the walls bulge a little more.
        const full = neighbours.reduce((n, _, i) => n + pop(part(t, safe(i), safe(i) + 0.25)), 0) * 0.045 * (1 - ramp(t, 10.9, 11.6)), shiver = t > 5.4 && t < 9.5 ? 0.012 * Math.sin(t * 40) : 0
        refuge.scale.set(1 + full, 1 + full * 0.5, 1 + full * 0.6); refuge.rotation.z = shiver
        // The bear looks at the house, looks at the train, and takes the train.
        const aboard = hop(t, 6.7, 7.3), ride = t > 7 && t < 9.7
        visitor.g.visible = t > 2 && t < 11.8
        const walking = go(visitor.g, t, [[2, 2.2, 0.2], [5, -0.5, 0.2], [5.9, -0.5, 0.2], [6.7, -0.55, 0.36], [7.3, -0.6, 0.6], [9.7, 0.25, 0.6], [10.2, 0.45, 0.2], [11.8, 2.2, 0.2]], FROM_X)
        visitor.walk(t * 10, walking && !ride ? 0.5 : 0); visitor.g.position.y = 0.35 * aboard + 0.18 * hold(t, 6.95, 7.3, 9.6, 9.9)
        if (ride) { visitor.g.position.x = train.position.x - 0.6; visitor.g.rotation.y = 0 }
        visitor.g.scale.setScalar(0.72 * Math.max(0.01, hold(t, 2, 2.3, 11.4, 11.8))); visitor.head.rotation.y = 0.5 * hold(t, 5, 5.2, 5.7, 5.9) - 0.5 * Math.sin(t * 2) * hold(t, 7.6, 7.9, 9.2, 9.5)
      },
      focus: 0.175, look: [0.1, 0.65, 0.2], photo: 8.7,
    })

    // ---------- the airship ----------
    const ux = NX - 0.95, uz = NZ + 0.55, mast = kit.live(root, ux, IY, uz), rust = '#a8492f', TOP = 2.3
    for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + 0.5, b = ((i + 1) / 3) * TAU + 0.5, at = (q: number, k: number): [number, number, number] => [Math.cos(q) * lerp(0.36, 0.06, k), k * TOP, Math.sin(q) * lerp(0.36, 0.06, k)]; kit.rod(mast, rust, at(a, 0), at(a, 1), 0.026); for (let k = 0; k < 5; k++) { kit.rod(mast, rust, at(a, k / 5), at(b, k / 5), 0.015); kit.rod(mast, rust, at(a, k / 5), at(b, (k + 1) / 5), 0.013) } }
    kit.disk(mast, '#8c8f94', 0.12, 0.07, 0, TOP, 0)
    const sky = kit.live(mast), zep = kit.live(sky), silver = '#cfd4d6'
    kit.ball(zep, silver, 1.35, 0, 0, 0, 0.36, 0.36); for (let i = 0; i < 5; i++) { const x = -0.8 + i * 0.4, q = kit.ring(zep, '#aeb5b9', 0.362 * Math.sqrt(1 - (x / 1.35) ** 2), 0.01, x, 0, 0); q.rotation.y = Math.PI / 2 }
    for (const s of [-1, 1]) { kit.cut(zep, '#b9443a', [[-1.4, 0], [-0.85, 0], [-1.05, s * 0.4], [-1.4, s * 0.4]], 0.03); const f = kit.cut(zep, '#b9443a', [[-1.4, 0], [-0.85, 0], [-1.05, s * 0.4], [-1.4, s * 0.4]], 0.03); f.rotation.x = Math.PI / 2; kit.sign(zep, 'NORGE', 0.2, 0.15, 0.02, s * 0.366, { bg: silver, ink: '#22303c', font: '700 90px Arial, sans-serif' }).rotation.y = s < 0 ? Math.PI : 0; kit.ball(zep, '#5d6468', 0.09, -0.5, -0.36, s * 0.2, 0.06, 0.05) }
    kit.box(zep, '#4a3a2e', 0.6, 0.2, 0.24, 0.35, -0.54, 0); for (const x of [0.17, 0.35, 0.53]) kit.box(zep, kit.window, 0.1, 0.08, 0.25, x, -0.46, 0)
    const dog = kit.live(zep, 0.42, -0.42, 0.17); kit.ball(dog, '#ffffff', 0.1); kit.ball(dog, '#ffffff', 0.055, 0.03, -0.02, 0.09, 0.045); kit.ball(dog, '#241d22', 0.022, 0.03, -0.005, 0.142); for (const s of [-1, 1]) { kit.ball(dog, '#7a5236', 0.045, s * 0.075, 0.07, 0, 0.05, 0.03); kit.ball(dog, '#241d22', 0.015, s * 0.035 + 0.02, 0.03, 0.09) }
    // The Pole, somewhat closer than in real life.
    const PX = 4.4, PZ = 3.4, pole = kit.live(mast, PX, 0.03 - IY, PZ); floe(pole, 0.8); for (let i = 0; i < 6; i++) kit.disk(pole, i % 2 ? '#ffffff' : '#d2232e', 0.045, 0.12, 0, 0.08 + i * 0.12, 0); kit.ball(pole, '#e2b04a', 0.08, 0, 0.86, 0); { const s = kit.sign(pole, '90° N', 0.17, 0, 0.56, 0.06); s.rotation.y = 0.15 }
    const flags = [['#ba1f33', '#ffffff', '#1d3a72'], ['#3c3b6e', '#ffffff', '#b22234'], ['#2f8f4f', '#ffffff', '#ce2b37']].map((c, i) => { const g = kit.live(mast); kit.rod(g, '#f2efe8', [0, 0, 0], [0, 0.62, 0], 0.016); if (i === 0) kit.flag(g, 0, 0, 0, { h: 0.64 }); else if (i === 1) { for (let k = 0; k < 7; k++) kit.box(g, k % 2 ? '#ffffff' : '#b22234', 0.44, 0.042, 0.014, 0.235, 0.32 + k * 0.042, 0); kit.box(g, '#3c3b6e', 0.19, 0.168, 0.02, 0.11, 0.446, 0) } else c.forEach((q, k) => kit.box(g, q, 0.147, 0.3, 0.014, 0.09 + k * 0.147, 0.31, 0)); return g })
    const engines = (d: number): [number, () => void] => [d, () => { sound.glide(88, 92, { dur: 1.1, vol: 0.09, type: 'triangle' }) }], yap = (d: number): [number, () => void] => [d, () => { sound.glide(900, 600, { dur: 0.1, vol: 0.09, type: 'triangle' }); sound.glide(950, 600, { dur: 0.1, vol: 0.09, type: 'triangle', delay: 0.18 }) }]
    const route = new T.CatmullRomCurve3([[-3.6, 3.6, -4.2], [-2.2, 2.9, -1.6], [-1.1, 2.5, -0.75]].map((v) => new T.Vector3(...(v as [number, number, number])))), away = new T.CatmullRomCurve3([[-1.1, 2.5, -0.75], [1.6, 3.1, 0.9], [PX - 0.1, 2.25, PZ - 0.35]].map((v) => new T.Vector3(...(v as [number, number, number])))), alaska = new T.Vector3(9.5, 5, 6)
    const eye = kit.live(mast)
    secret('airship', mast, {
      seconds: 12,
      cues: [...[0.2, 1.2, 3.2, 4.2, 8.6, 9.6].map(engines), [2.4, () => sound.note(76, { voice: 'bell', dur: 0.4 })], yap(2.7), ...[0, 1, 2].flatMap((i): [number, () => void][] => [[5.7 + i * 0.6, () => sound.glide(1100, 500, { dur: 0.45, vol: 0.06 })], [6.3 + i * 0.6, () => { sound.note(55 + i * 4, { voice: 'wood', dur: 0.2, vol: 0.18 }); puff([ux + PX - 0.6 + i * 0.52, 0.2, uz + PZ + 0.32], 8) }]]), yap(8.1)],
      play(t) {
        sky.visible = t > 0 && t < 11.6
        const a = ramp(t, 0, 2.3), b = ramp(t, 3.1, 5.4), c = ramp(t, 8.4, 11.6)
        if (c > 0) sky.position.lerpVectors(away.getPoint(1), alaska, c); else if (b > 0) away.getPoint(b, sky.position); else route.getPoint(a, sky.position)
        // Backwards onto the mast would be rude: it comes in from the south-east, nose first.
        sky.rotation.y = lerp(lerp(-0.7, -0.35, a), -0.5, b) ; sky.position.y += 0.05 * Math.sin(t * 1.7)
        zep.rotation.z = 0.07 * Math.sin(t * 1.3) + 0.12 * hop(b, 0, 1)
        sky.scale.setScalar(Math.max(0.01, ramp(t, 0, 0.5) * (1 - ramp(t, 10.9, 11.6))))
        // The dog looks out on the near side.
        dog.position.set(0.42, -0.42 + 0.03 * Math.abs(Math.sin(t * 9)) * hold(t, 2.5, 2.7, 3.2, 3.4), 0.17); dog.scale.setScalar(1.25)
        flags.forEach((f, i) => { const s = 5.7 + i * 0.6, k = part(t, s, s + 0.6), x = PX - 0.6 + i * 0.52; f.visible = k > 0 && t < 11.7; f.position.set(x, lerp(1.7, 0.1 - IY, k * k), PZ + 0.32); f.rotation.z = 0.25 * boing(t, s + 0.6, 18, 4); f.scale.setScalar(1.1 * Math.max(0.01, 1 - ramp(t, 11.2, 11.7))) })
        show(pole, hold(t, 3, 3.6, 11.3, 11.9))
        const l = ramp(t + 0.3, 3.1, 5); eye.position.set(lerp(0.2, PX + 0.35, l), lerp(1.7, 1.15, l) + 0.5 * ramp(t, 8.6, 10), lerp(0, PZ - 0.2, l)); eye.updateMatrixWorld()
      },
      focus: 0.252, look: eye, photo: 7.9,
    })

    // ---------- Smeerenburg ----------
    const beach = kit.live(root, WX, 0.22, WZ)
    for (const [x, z] of [[-0.95, 0.35], [0.05, 0.75], [0.95, 0.4]]) { kit.disk(beach, '#8a7a6c', 0.32, 0.24, x, 0, z, 0.28, 12); kit.disk(beach, '#c07a45', 0.24, 0.1, x, 0.22, z, 0.29, 16); kit.disk(beach, '#3b2c24', 0.25, 0.02, x, 0.31, z); kit.box(beach, '#2a1c18', 0.14, 0.12, 0.04, x, 0.02, z + 0.29) }
    kit.house(beach, '#8a7059', -1.05, -0.55, { w: 0.55, d: 0.6, h: 0.22, roof: '#6d6250', pitch: 0.6, turn: 0.5, chimney: false })
    // Whale bones, taller than a man.
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) kit.tube(beach, '#efe8d6', [[0.75 + i * 0.22, 0, -0.55 + s * 0.05], [0.75 + i * 0.22, 0.24, -0.55 + s * 0.27], [0.75 + i * 0.22, 0.52 - Math.abs(i - 1.5) * 0.07, -0.55 + s * 0.12]], 0.024)
    kit.rod(beach, '#efe8d6', [0.6, 0.04, -0.55], [1.6, 0.04, -0.55], 0.05)
    // The city of the storybooks: stage scenery, propped up from behind.
    const cardboard = (x: number, z: number, c: string, outline: [number, number][], more: (g: T.Group) => void) => { 
      const g = kit.live(beach, x, 0, z), w = outline[1][0], h = outline[2][1]; kit.cut(g, c, outline, 0.05); more(g)
      // Behind: bare boards, and a strut to hold it all up.
      kit.cut(g, '#e6c48e', outline, 0.016, 0, 0, -0.033); for (const u of [-0.5, 0, 0.5]) kit.box(g, '#b8905c', 0.012, h, 0.01, u * w, 0, -0.042); for (const y of [0.16, h - 0.12]) kit.box(g, '#a97f4e', w * 2 - 0.04, 0.06, 0.025, 0, y, -0.052)
      const strut = kit.live(g, 0, h - 0.1, -0.06), foot = h * 0.55; for (const s of [-1, 1]) kit.rod(strut, '#8f6b42', [s * w * 0.6, 0, 0], [s * w * 0.6, 0.1 - h, -foot], 0.022); kit.rod(strut, '#8f6b42', [-w * 0.6, (0.1 - h) * 0.6, -foot * 0.6], [w * 0.6, (0.1 - h) * 0.6, -foot * 0.6], 0.016)
      return Object.assign(g, { strut, lean: Math.atan2(foot, h - 0.1) })
    }
    const gable = (w: number, h: number): [number, number][] => [[-w, 0], [w, 0], [w, h], [w * 0.65, h], [w * 0.65, h + 0.14], [w * 0.3, h + 0.14], [w * 0.3, h + 0.28], [-w * 0.3, h + 0.28], [-w * 0.3, h + 0.14], [-w * 0.65, h + 0.14], [-w * 0.65, h], [-w, h]]
    const panes = (g: T.Group, w: number, rows: number) => { for (let r = 0; r < rows; r++) for (const s of [-1, 1]) kit.box(g, '#fff4d6', 0.11, 0.15, 0.02, s * w * 0.5, 0.34 + r * 0.26, 0.03); kit.box(g, '#5a3a2c', 0.13, 0.24, 0.02, 0, 0, 0.03) }
    const props = [
      cardboard(-1.2, 0.05, '#d98a5a', gable(0.27, 0.72), (g) => { panes(g, 0.27, 2); kit.sign(g, 'BAKER', 0.13, 0, 0.92, 0.04) }),
      cardboard(-0.62, 0, '#6f9cb0', gable(0.27, 0.9), (g) => panes(g, 0.27, 2)),
      cardboard(0.05, -0.08, '#f1e6cf', [[-0.36, 0], [0.36, 0], [0.36, 0.7], [0.16, 0.9], [0.16, 1.25], [0, 1.85], [-0.16, 1.25], [-0.16, 0.9], [-0.36, 0.7]], (g) => { panes(g, 0.4, 1); kit.disk(g, '#e2b04a', 0.1, 0.02, 0, 1.02, 0.03).rotation.x = Math.PI / 2; kit.box(g, '#e2b04a', 0.03, 0.2, 0.03, 0, 1.84, 0); kit.box(g, '#e2b04a', 0.12, 0.03, 0.03, 0, 1.94, 0) }),
      cardboard(0.72, 0, '#c9a13f', gable(0.27, 0.86), (g) => { panes(g, 0.27, 2); kit.sign(g, 'TAVERN', 0.12, 0, 1.04, 0.04) }),
      cardboard(1.28, 0.05, '#a86a78', gable(0.25, 0.7), (g) => panes(g, 0.25, 2)),
    ]
    const digger = kit.person(beach, 0, 0, 0, { coat: '#5b7f5a', hair: '#c9a86a', size: 1.45 }); kit.disk(digger.head, '#c9a86a', 0.125, 0.02, 0, 0.12, 0); kit.rod(digger.armR, '#6b4a35', [0.03, -0.14, 0], [0.03, -0.15, 0.14], 0.014); kit.cone(digger.armR, '#aeb6bd', 0.04, 0.11, 0.03, -0.15, 0.14, 4).rotation.x = Math.PI / 2
    const crew = ['#7a5a42', '#5a6470', '#8a4a35'].map((c, i) => doll(beach, c, { hat: ['#3b4a5c', '#6b4a35', '#a63a3a'][i], trousers: '#3b3230' }, 1.2))
    const glance = kit.live(beach), drop = (i: number) => 7 + [0, 0.45, 2.1, 0.9, 1.35][i]
    secret('blubber', beach, {
      seconds: 14.2,
      cues: [[0.3, () => sound.tune('60:.5 60:.5 60:.5 64 67 64:.5 67:.5 72:2', { bpm: 230, voice: 'brass', vol: 0.08 })], ...props.map((_, i): [number, () => void] => [0.4 + i * 0.3, () => sound.note(60 + i * 3, { voice: 'wood', dur: 0.12, vol: 0.12 })]), ...steps(2.4, 3.6), [6.5, () => sound.note(84, { voice: 'wood', dur: 0.1, vol: 0.15 })], ...props.map((_, i): [number, () => void] => [drop(i) + 0.45, () => { sound.hiss({ from: 500, to: 150, dur: 0.35, vol: 0.25 }); sparks.burst([WX + props[i].position.x, 0.27, WZ - 0.6], { n: 16, colors: ['#ddd3bd', '#efe8d6'], up: 0.9, speed: 1 }) }]), [11.2, () => { sound.glide(420, 300, { dur: 0.3, type: 'triangle' }) }], [10.9, () => sound.hiss({ from: 600, to: 1200, dur: 2, vol: 0.09 })]],
      play(t) {
        props.forEach((p, i) => { const s = 0.4 + i * 0.3, k = pop(part(t, s, s + 0.45)), f = part(t, drop(i), drop(i) + 0.45) ** 2; p.visible = t > s && t < drop(i) + 1.1; p.scale.set(1.12, 1.12 * Math.max(0.01, k), 1.12); p.rotation.x = -1.55 * f + 0.02 * Math.sin(t * 5 + i) * (t > 0 ? 1 : 0) - 0.09 * (i === 3 || i === 2 ? 1 : 0) * boing(t, 6.5, 14, 3); p.strut.rotation.x = -p.lean * Math.min(1, f * 4); p.position.y = f === 1 ? 0.03 - 0.12 * part(t, drop(i) + 0.6, drop(i) + 1.1) : 0 })
        const behind = hold(t, 3.4, 5.9, 9.7, 12); glance.position.set(0.05, lerp(-0.1, 0.35, behind), lerp(0.7, 0, behind)); glance.updateMatrixWorld()
        digger.g.visible = t > 2.3 && t < 13.9
        const walking = go(digger.g, t, [[2.3, 1.55, 0.85], [3.7, 0.45, 1.15, 2.9], [5, 0.45, 1.15], [5.6, 0.42, 0.2, Math.PI], [9.7, 0.42, 0.2], [10.6, 0.55, 1.15, 0.2], [12.5, 0.55, 1.15], [13.9, 1.6, 0.85]])
        digger.g.scale.setScalar(1.45 * Math.max(0.01, hold(t, 2.3, 2.6, 13.5, 13.9)))
        digger.walk(t * 10, walking ? 0.6 : 0)
        digger.armR.rotation.x = -1.5 * hold(t, 6.1, 6.3, 6.9, 7.1) - 0.4 * Math.sin(t * 18) * hold(t, 6.3, 6.4, 6.8, 6.9)
        const shrug = hold(t, 11, 11.2, 12, 12.3); digger.armL.rotation.z = -1.3 * shrug; if (shrug > 0) digger.armR.rotation.z = 1.3 * shrug; else digger.armR.rotation.z = 0
        digger.head.rotation.x = -0.35 * hold(t, 8.2, 8.4, 9.3, 9.5)
        crew.forEach((g, i) => { const s = 10.4 + i * 0.2, x = [-0.55, -0.25, 1.35][i]; show(g, pop(part(t, s, s + 0.4)) * (t > s ? 1 : 0) * (1 - ramp(t, 13.3, 13.8)), 1.2); g.position.set(x + 0.012 * Math.sin(t * 40 + i), 0, [0.1, 0.25, 0.05][i]); g.rotation.y = 0.15 * (i - 1) })
      },
      // From the front a city, as in the old books. From behind it is only boards.
      walk: [[0, 0, 34], [3.2, 0, 34], [5.9, 145, 25, 0.7], [9.7, 145, 25, 0.7], [12.1, 8, 35, 0.85]],
      focus: 0.185, look: glance, photo: 6.6,
    })

    // ---------- the northern lights, over the mountains in the south ----------
    const curtain = (z: number, tint: string, top: string, lift: number, phase: number) => {
      const n = 60, geo = new T.PlaneGeometry(24, 1, n, 3), colors = new Float32Array(geo.attributes.position.count * 3), a = new T.Color(tint), b = new T.Color(top), c = new T.Color()
      for (let row = 0; row < 4; row++) for (let i = 0; i <= n; i++) { c.copy(row < 2 ? b : a).multiplyScalar([0, 0.35, 0.8, 0][row] * Math.sin((i / n) * Math.PI) ** 2.5 * 0.75); c.toArray(colors, (row * (n + 1) + i) * 3) }
      geo.setAttribute('color', new T.BufferAttribute(colors, 3))
      const m = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, opacity: 0, fog: false }), sheet = new T.Mesh(geo, m), g = kit.live(root, 0, 0, z)
      sheet.userData.keep = true; sheet.frustumCulled = false; g.add(sheet)
      every((t) => {
        const k = night(); g.visible = k > 0.02; if (!g.visible) return
        m.opacity = k * (0.62 + 0.14 * Math.sin(t * 0.7 + phase))
        const p = geo.attributes.position as T.BufferAttribute
        for (let row = 0; row < 4; row++) for (let i = 0; i <= n; i++) { const u = i / n, w = Math.sin(u * 7 + t * 0.35 + phase) + 0.5 * Math.sin(u * 17 - t * 0.6 + phase); p.setXYZ(row * (n + 1) + i, (u - 0.5) * 46, lift + 0.4 * w + [3.6 + 0.7 * Math.sin(u * 40 + t), 1.7, 0.35, 0][row], w * 0.9) }
        p.needsUpdate = true
      })
    }
    curtain(-17, '#4dffa6', '#6a5cff', 2.9, 0); curtain(-20, '#38e6b0', '#c85cd8', 3.6, 2.2)

    // Two fulmars that never seem to flap.
    const birds = [0, 1].map((i) => kit.gull(root, 0, 3, 0, 1.2 + i * 0.1, '#e9eef1'))
    every((t) => birds.forEach((b, i) => { const a = t * 0.22 + i * 2.6, r = 3.4 + i * 1.2; b.position.set(5 + Math.cos(a) * r * 1.4, 3 + 0.4 * Math.sin(t * 0.5 + i), 3 + Math.sin(a) * r * 0.6); b.rotation.y = -a - Math.PI / 2; b.flap(0.4 * Math.sin(t * 0.9 + i)) }))
  },
})
