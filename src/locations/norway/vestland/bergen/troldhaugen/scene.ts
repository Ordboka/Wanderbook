import * as T from 'three'
import { defineScene } from '@/core/types'
import { map } from '@/engine/geo'
import type { P2, Paint } from '@/engine/kit'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import * as vehicles from '@/locations/norway/vehicles'
import { villa } from './villa'
import place from './location'

type Cue = [number, () => void]

// Grieg's own notes, from the scores (all long out of copyright). One beat is a quarter note.
const WEDDING = '69:.17 71:.17 69:.16 66:.5 69:.5 74:.5 78:.5 76:.5 74:.5 66:.5 69:.5 71:1 71:.75 71:.25 71:1 66:.5 68:.5 69:.5 71:.5 66:.5 68:.5 69:.5 71:.5 66:.5 68:.5 69:1 69:.75 69:.25 69:1 r:.5 73:.17 74:.17 73:.16 71:.5 74:.5 79:.5 83:.5 81:.5 79:.5 71:.5 74:.5 78:1 78:.75 78:.25 78:1 71:.5 73:.5 74:.5 76:.5 71:.5 73:.5 74:.5 76:.5 71:.5 73:.5 74:1 74:.75 74:.25 74:1'
const LOVE = '65:.5 66:.5 69:.5 69:.5 67:.5 62:.5 64:.5 65:.5 67:.5 65:1 63:1 r:1'
const LOVE_END = '72:.5 75:.75 66:.25 66:.5 65:.5 69:.5 74:.5 72:.75 70:.25 70:2'
const KING = '47:.5 49:.5 50:.5 52:.5 54:.5 50:.5 54:1 53:.5 49:.5 53:1 52:.5 48:.5 52:1 47:.5 49:.5 50:.5 52:.5 54:.5 50:.5 54:.5 59:.5 57:.5 54:.5 50:.5 54:.5 57:2 59:.5 61:.5 62:.5 64:.5 66:.5 62:.5 66:1 65:.5 61:.5 65:1 64:.5 60:.5 64:1 59:.5 61:.5 62:.5 64:.5 66:.5 62:.5 66:.5 71:.5 69:.5 66:.5 62:.5 66:.5 69:2'
const MORNING = '83 80 78 76 78 80 83 80 78 76 78:.5 80:.5 78:.5 80:.5 83 80 83 85 80 85 83 80 78 76:3'
const MARCH = '62:.125 64:.125 65:.125 67:.125 69:.5 74:.5 74:.5 73:.5 73:.5 72:.5 72:.5 71:.5 71:.5 70:.5 70:.5 69:.5 68:.5 68:1 67:.125 69:.125 70:.125 72:.125 74:.5 79:.5 79:.5 78:.5 78:.5 77:.5 77:.5 76:.5 76:.5 75:.5 75:.5 74:.5 73:.5 73:1 r:.5 74:.125 76:.125 77:.125 79:.125 81:.5 79:.125 77:.125 76:.125 74:.125 72:.5 70:.125 72:.125 74:.125 76:.125 77:.5 76:.125 74:.125 72:.125 70:.125 69:.5'
const ANITRA = '64:1 69:.5 68:.5 69:.5 71:.5 72:.5 74:.5 76:.5 81:.5 76:1 74:.25 76:.25 74:.25 76:.25 72:.5 81:.5 72:1 71:.25 72:.25 71:.25 72:.25 69:2 r:1 69:.5 72:.5 69:1 67:.25 69:.25 67:.25 69:.25 66:.5 72:.5 66:2'

export default defineScene(place, {
  view: { yaw: -42, pitch: 34, distance: 39, target: [0, 0.2, -0.2], portrait: { yaw: -42, pitch: 50, distance: 41, target: [0.9, 0.4, 0.7] } },
  outside: {},
  sky: { day: ['#7fa3bd', '#f6dfc2'], night: ['#0d1730', '#3a3a5e'] },
  air: ['lapping', 'birds', 'leaves'],
  nearby: { villa: 'piano', troldsalen: 'piano', frog: 'frogs', fanakirke: 'bell', fantoft: 'crows', gamlehaugen: 'horses', paradis: 'tram', lysoen: 'fiddle', statue: 'children' },
  build({ kit, root, sound, sparks, secret, act, hear, every }) {
    const R = 17, G = 0.15, lake = kit.water('#2f6b7c', '#8dc3c4')
    kit.island(root, { r: R, top: lake })

    // ---------- the lie of the land ----------
    // The villa stands at its real spot, 100 units to the kilometre. The headland is true to scale; past 75 metres the
    // distances shrink more and more, and the directions stay true.
    const VX = -2.5, VZ = 2.5, P = 2.3
    const metres = map({ center: [60.31962, 5.32946], perKm: 100 })
    const at = (lat: number, lon: number): P2 => {
      const [x, z] = metres(lat, lon), d = Math.hypot(x, z), k = d < 7.5 ? 1 : (7.5 + 2.27 * Math.log(d / 7.5)) / d
      return [x * k + VX, z * k + VZ]
    }
    // The shore of Nordåsvannet, from Hop in the north, round the bay and the headland, to Skiparvika in the south-east.
    const shore: P2[] = [
      [-2.9, -20], [-2.4, -15], [-2.1, -11.6], [0.4, -10],
      ...([[60.3265, 5.32981], [60.32395, 5.32843], [60.32223, 5.32806], [60.32174, 5.32703], [60.32125, 5.32734], [60.32064, 5.32703], [60.3211, 5.32889], [60.32161, 5.3293], [60.3219, 5.33012], [60.32195, 5.33141], [60.32105, 5.33012], [60.32059, 5.33002], // Hopsneset and the bay
        [60.3203, 5.32957], [60.32036, 5.32923], [60.32026, 5.32875], [60.32012, 5.3286], [60.3199, 5.32846], [60.31965, 5.32829], [60.31962, 5.3285], [60.31955, 5.32851], [60.31942, 5.32867], [60.31926, 5.32877], [60.31925, 5.32903], [60.31919, 5.32931], [60.31916, 5.3297], [60.31909, 5.32972], [60.31909, 5.32989], [60.31916, 5.33006], [60.31923, 5.33039], [60.31928, 5.33057], [60.31939, 5.3306], [60.31945, 5.33103], [60.31951, 5.33137], // the headland
        [60.31938, 5.33161], [60.31894, 5.33166], [60.31848, 5.33279]] as P2[]).map(([lat, lon]) => at(lat, lon)),
      [3.7, 10.6], [2.9, 12.6], [2.9, 15], [4, 20],
    ]
    const bank = new T.SplineCurve(shore.map(([x, z]) => new T.Vector2(x, z))).getPoints(170).map((v): P2 => [v.x, v.y])
    const outline: P2[] = [...bank, ...Array.from({ length: 40 }, (_, i): P2 => { const a = 1.2 - (i / 39) * 2.9; return [22 * Math.cos(a), 22 * Math.sin(a)] })]
    kit.area(root, '#86ad5e', outline, { h: G, rim: R - 0.02, soft: false })
    const inland = (x: number, z: number) => {
      let on = false, d = Infinity
      for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
        const [a, b] = outline[i], [c, e] = outline[j]
        if (b > z !== e > z && x < ((c - a) * (z - b)) / (e - b) + a) on = !on
        const u = c - a, v = e - b, k = Math.min(1, Math.max(0, ((x - a) * u + (z - b) * v) / (u * u + v * v || 1)))
        d = Math.min(d, Math.hypot(x - a - u * k, z - b - v * k))
      }
      return on ? d : -d
    }
    const swell = (d: number, flat: number, foot: number) => 1 - ramp(d, flat, foot)
    // [x, z, height, flat radius, radius at the foot]
    const hills = [[-3.6, 2.4, P, 2.2, 5.4], [1.6, -1, 1.95, 1.4, 4.6], [5.4, 0.4, 1.75, 1.6, 4], [-6.3, -1.5, 1.5, 0.3, 2.6], [-0.4, 5, 1.35, 0.8, 3.6], [13.2, -1.5, 2.6, 0, 3.8], [12.6, 9.6, 2.4, 0, 4.2], [12, -9, 2.8, 0, 4.4], [7.3, -13.2, 0.75, 1.6, 3.2], [-3.4, -7.3, 0.7, 0.5, 2.2]]
    // Level ground for what stands there: [x, z, height, radius].
    const HALL: P2 = [1.5, 1.6], HUT: P2 = at(60.31928, 5.32993), STATUE: P2 = [-0.1, 3.6], ARBOUR: P2 = [-2.8, 5.3], MEADOW: P2 = [-6.85, 0.4], MOUND: P2 = [8.3, 3.9], MUSEUM: P2 = [5.2, 0.8], KIRK: P2 = [7.3, -12.8], CASTLE: P2 = [0.8, -12.6], FANA: P2 = [5.6, 12.7], SHEEP: P2 = [6.6, 7.4], BOATS: P2 = at(60.31924, 5.33025)
    const pads: [number, number, number, number][] = [[...HALL, 1.3, 1.5], [...HUT, 0.95, 0.7], [...STATUE, 1.5, 0.95], [...ARBOUR, 1.35, 0.8], [...MEADOW, 0.5, 1.3], [...MOUND, G, 1.7], [...BOATS, 0.22, 0.4], [...KIRK, 0.66, 1.3]]
    const way = (pts: P2[]) => new T.CatmullRomCurve3(pts.map(([x, z]) => new T.Vector3(x, 0, z)))
    // The tram line and the road into town need level ground, so the hills keep their distance.
    const rail = way([[5, -20], [4.9, -15], [4.75, -12], [4.6, -9.6], [6, -7.6], [8.2, -5.2], [10, -1.6], [11, 2.5], [11.2, 6.5], [12.6, 12.5], [14, 18]])
    const road = way([[15.4, 17], [13.6, 12.2], [12.2, 6.3], [11.95, 2.4], [10.95, -2], [9.05, -5.8], [6.7, -8.3], [5.4, -9.9], [4.75, -11.1], [3.6, -12.2], [3.3, -14], [3.6, -20]])
    const tracks = rail.getSpacedPoints(70), lanes = road.getSpacedPoints(80)
    const level = (x: number, z: number) => ramp(Math.min(...[...tracks, ...lanes].map((v) => Math.hypot(x - v.x, z - v.z))), 0.6, 2.3)
    const height = (x: number, z: number) => {
      const d = inland(x, z)
      if (d <= 0) return 0
      let h = 0
      for (const [a, b, top, flat, foot] of hills) h = Math.max(h, top * swell(Math.hypot(x - a, z - b), flat, foot))
      h = Math.max(G, h * ramp(d, 0.05, 1.1))
      if (h > G && x > 2.4) h = lerp(G, h, level(x, z))
      for (const [a, b, y, q] of pads) h = lerp(h, y, swell(Math.hypot(x - a, z - b), q, q + 0.7))
      return h
    }
    const STEP = 0.3, N = Math.ceil(R / STEP) + 1, grid = Array.from({ length: 2 * N + 1 }, (_, i) => Array.from({ length: 2 * N + 1 }, (_, j) => { const x = (i - N) * STEP, z = (j - N) * STEP; return Math.hypot(x, z) > R ? 0 : height(x, z) }))
    const ground = (x: number, z: number) => {
      const u = Math.min(2 * N - 0.001, Math.max(0, x / STEP + N)), v = Math.min(2 * N - 0.001, Math.max(0, z / STEP + N)), i = Math.floor(u), j = Math.floor(v)
      return Math.max(G, lerp(lerp(grid[i][j], grid[i + 1][j], u - i), lerp(grid[i][j + 1], grid[i + 1][j + 1], u - i), v - j))
    }
    {
      const pos: number[] = [], col: number[] = [], tones = ['#86ad5e', '#82a95b', '#7aa455', '#80a959'].map((c) => new T.Color(c)), rocky = [new T.Color('#7d8074'), new T.Color('#74776c')]
      for (let i = 0; i < 2 * N; i++) for (let j = 0; j < 2 * N; j++) {
        const q = [[i, j], [i, j + 1], [i + 1, j], [i + 1, j + 1]].map(([a, b]) => { const x = (a - N) * STEP, z = (b - N) * STEP, k = Math.min(1, (R - 0.06) / Math.hypot(x, z)); return [x * k, grid[a][b] > G + 0.01 ? grid[a][b] : G - 0.05, z * k] }), ys = q.map((v) => v[1]), hi = Math.max(...ys), lo = Math.min(...ys)
        if (hi <= G) continue
        const c = hi - lo > 0.36 && Math.hypot(i - N, j - N) * STEP < 14 ? rocky[Math.floor(dice(i, j + 3) * 2)] : tones[Math.floor(dice(i, j) * 2) + (hi > 1.9 ? 2 : 0)]
        for (const t of [[0, 1, 2], [1, 3, 2]]) for (const k of t) { pos.push(...q[k]); col.push(c.r, c.g, c.b) }
      }
      kit.mesh(root, kit.colored(pos, col), '#ffffff')
    }
    const edge = (x: number, z: number) => Math.hypot(x, z) > R - 0.5
    const near = (x: number, z: number, a: number, b: number, r: number) => Math.hypot(x - a, z - b) < r

    // Troldhaugvegen, the road the wedding guests come by: past the north side of the house to the flower bed at its front.
    const drive = way([[1.8, -1.3], [0, -0.2], [-1.6, 0.5], [-3.2, 0.6], [-4.8, 1.1], [-5.5, 2.4], [-4.9, 3.6], [-4, 3.3], [-3.5, 2.6]])
    const down = way([[2.6, -0.9], [4.1, -1.4], [5.8, -2.3], [6.9, -3.6], [7.4, -4.8]])
    const toHut = way([[-1, 4.9], [-0.7, 5.6], [-0.9, 6.3], [-0.45, 6.6], [0.3, 7], [1.3, 7.05]]), toGrave = way([[-5.5, 1.5], [-6, 1.75], [-6.7, 1.95], [-7.4, 2.1], [-7.8, 2.6], [-7.6, 3.2]])
    const roadIn = way([[1.8, -1.3], [2.6, -0.9]])
    for (const [c, n] of [[drive, 46], [down, 26], [toHut, 15], [toGrave, 10], [roadIn, 4]] as const) for (let i = 0; i < n; i++) { const v = c.getPointAt(i / (n - 1)); kit.disk(root, i % 2 ? '#d8c9a8' : '#cdbd9b', 0.18, 0.09, v.x, Math.max(ground(v.x - 0.1, v.z), ground(v.x + 0.1, v.z)) - 0.055, v.z, 0.17, 8) }
    // The round flower bed in front of the veranda.
    kit.disk(root, '#6f9a50', 0.52, 0.07, -4.55, P - 0.02, 2.5, 0.5, 18); for (let i = 0; i < 26; i++) { const a = i * 2.4, q = 0.085 * Math.sqrt(i); kit.ball(root, ['#ffb52e', '#fff6e0', '#ffd24a'][i % 3], 0.055, -4.55 + q * Math.cos(a), P + 0.07, 2.5 + q * Math.sin(a), 0.045) }

    // Woods, the neighbours' houses, old broad trees round the garden, rhododendrons between them.
    const keep: [number, number, number][] = [[VX, VZ, 2.6], [-4.6, 2.5, 1.6], [...HALL, 1.9], [...HUT, 1], [...STATUE, 1.4], [...ARBOUR, 1.3], [...MEADOW, 1.7], [...MOUND, 2.3], [...MUSEUM, 1.9], [...KIRK, 2.1], [KIRK[0] - 1.3, KIRK[1] + 0.6, 1.6], [...CASTLE, 1.7], [-1.2, -12.6, 1.6], [...BOATS, 0.6], [-6.4, 3.9, 1.6], [4, -8.8, 1.7], [3.2, -8, 1.3], [7.4, -4.5, 1.6], [6.5, -3.6, 1], [...FANA, 2.1], [...SHEEP, 1.5], [5.85, -14.6, 0.95], [6.9, -14.75, 0.95]]
    const free = (x: number, z: number, m = 0) => !edge(x, z) && inland(x, z) > 0.4 && !keep.some(([a, b, q]) => near(x, z, a, b, q + m)) && ![...tracks, ...lanes].some((v) => near(x, z, v.x, v.z, 0.62 + m)) && ![drive, down, toGrave, toHut].some((c) => c.getPoints(16).some((v) => near(x, z, v.x, v.z, 0.45 + m)))
    /** The lowest ground under a house, so that no corner hangs in the air. */
    const foot = (x: number, z: number, m: number) => Math.min(...[-m, 0, m].flatMap((a) => [-m, 0, m].map((b) => ground(x + a, z + b)))) - 0.03
    ;([[60.32037, 5.33058, 0], [60.32049, 5.3313, 0.4], [60.3206, 5.33072, 1.1], [60.32135, 5.33208, 0.5], [60.32186, 5.32778, 0.7], [60.322, 5.32914, 0.2], [60.32262, 5.32945, 0.9], [60.32226, 5.3302, 0.5], [60.32055, 5.33298, 0.3], [60.31925, 5.33246, 0], [60.319, 5.3355, 0.2], [60.3222, 5.3336, 1], [60.3247, 5.3345, 0.3], [60.3255, 5.3395, 0.8], [60.3295, 5.3405, 0.2], [60.3318, 5.3487, 0.4], [60.3352, 5.3421, 1.2], [60.3225, 5.349, 0.5], [60.3186, 5.347, 0.2], [60.3143, 5.341, 0.6], [60.334, 5.353, 0]] as const).forEach(([lat, lon, turn], i) => { const [x, z] = at(lat, lon); if (free(x, z, 0.35)) { kit.house(root, ['#f2e6cd', '#c4553f', '#e2b257', '#f5f2ea', '#8fa9a4'][i % 5], x, z, { w: 0.62, d: 0.78, h: 0.5, y: foot(x, z, 0.36), turn, roof: i % 2 ? '#6b5a5c' : '#8a5648' }); keep.push([x, z, 0.75]) } })
    // Hop, Paradis and Fantoft are suburbs: villas in gardens on both sides of the line, all the way into town.
    const paints = ['#fdf8ec', '#e9c46a', '#b5452f', '#dfe6e0', '#f2d9b8', '#8fa9a4', '#fdf8ec']
    for (let i = 0; i < 46; i++) {
      const v = lanes[4 + Math.floor((i / 46) * 66)], w = lanes[5 + Math.floor((i / 46) * 66)], out = (i % 2 ? 1 : -1) * (1.15 + 1.1 * dice(i, 21)), l = Math.hypot(w.x - v.x, w.z - v.z), x = v.x - ((w.z - v.z) / l) * out, z = v.z + ((w.x - v.x) / l) * out
      if (v.z > 9 || !free(x, z, 0.12) || ground(x, z) > 1.1) continue
      kit.house(root, paints[i % 7], x, z, { w: 0.58, d: 0.7, h: 0.46 + 0.14 * dice(i, 22), y: foot(x, z, 0.34), turn: Math.atan2(w.x - v.x, w.z - v.z) + (i % 3 ? 0 : Math.PI / 2), roof: ['#6b5a5c', '#a5523c', '#4f4a48'][i % 3] }); keep.push([x, z, 0.62])
      const [a, b]: P2 = [x + 0.5, z + 0.42]; if (free(a, b, -0.1)) kit.tree(root, a, b, 0.6, ground(a, b) - 0.03, i % 3 ? '#6f9a50' : '#c79a3e')
    }
    // The tall student flats at Fantoft, which everybody on the tram knows.
    for (const [x, z, h] of [[5.85, -14.6, 1.7], [6.9, -14.75, 1.45]]) { kit.block(root, '#d9d5cb', 0.72, h, 0.62, x, z, { y: foot(x, z, 0.4), floors: Math.round(h / 0.2), roof: '#75808a', turn: 0.5, bays: 3 }) }
    {
      const at2 = lanes.filter((v) => Math.hypot(v.x, v.z) < R - 0.1), pos: number[] = [], ix: number[] = []
      at2.forEach((v, i) => { const a = at2[Math.max(0, i - 1)], b = at2[Math.min(at2.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z); for (const q of [-0.22, 0.22]) pos.push(v.x - ((b.z - a.z) / l) * q, G + 0.075, v.z + ((b.x - a.x) / l) * q); if (i) { const k = i * 2; ix.push(k - 2, k - 1, k, k - 1, k + 1, k) } })
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); kit.mesh(root, g, '#77757a')
    }
    const woods = (x: number, z: number, q: number, n: number, seed: number, size = 0.95) => kit.forest(root, x, z, q, n, { height: ground, size, seed, skip: (a, b) => !free(a, b) })
    woods(-6.2, -1.6, 2.4, 26, 5); woods(12.6, -8.6, 4.4, 46, 2); woods(13.4, -1.4, 3.4, 34, 9); woods(12.8, 8.6, 4.2, 40, 3); woods(1.6, -13.5, 3.4, 20, 7); woods(8.6, -10, 2.6, 14, 8); woods(-2.6, -4.2, 2.6, 20, 11); woods(3, -4.6, 2.6, 18, 12); woods(8.2, 0.6, 2, 18, 13); woods(7.4, 9.4, 2.6, 18, 14, 0.85); woods(-5.6, -7.4, 2.4, 14, 15, 0.8); woods(1.5, -7.4, 2.4, 14, 16)
    const leaves = ['#7f9f4a', '#c79a3e', '#5f8a4c', '#a9a24a']
    ;([[-1.1, -1.2, 1.7], [-0.2, 0.9, 1.4], [0, -1.9, 1.5], [-2.7, -0.5, 1.6], [-4.2, -0.4, 1.4], [3.4, 2.4, 1.1], [3.3, 4.4, 1.3], [2.3, 5, 1.1], [4.5, 3.1, 1], [1.5, 5.6, 0.9], [-5.6, 5.6, 0.9], [-1.9, 7, 0.9], [-3.9, 6.6, 0.8], [6.8, -0.7, 1.4], [8.7, 6.5, 1.1], [9.7, 6.4, 1.2], [-7.6, -1.5, 1]] as const).forEach(([x, z, h], i) => kit.tree(root, x, z, h, ground(x, z) - 0.05, leaves[i % 4]))
    const bush = (x: number, z: number, s: number, c: string) => { const y = ground(x, z); kit.ball(root, '#4d7a48', 0.26 * s, x, y + 0.08 * s, z, 0.2 * s); for (let k = 0; k < 6; k++) kit.ball(root, c, 0.055 * s, x + 0.21 * s * Math.cos(k * 1.1), y + (0.17 + 0.07 * dice(k, x)) * s, z + 0.19 * s * Math.sin(k * 1.1)) }
    ;([[-2.5, 4.3, 1.1], [-3.6, 4.5, 1], [-1.3, 4, 0.9], [-4.6, 4.8, 1], [-1.6, 5.8, 1.1], [0.9, 4.4, 1], [1.9, 4.2, 1.1], [1, 5.3, 0.9], [-5.8, 1.5, 1], [-0.4, 0.2, 1.1], [3.2, 3.4, 1], [-1.3, 7.4, 0.9], [4, 2.4, 0.9]] as const).forEach(([x, z, s], i) => bush(x, z, s, ['#d77fa8', '#b56fb8', '#f2e4ea', '#d8566f'][i % 4]))
    for (const [x, z] of [[-5.9, 6.7], [-4.3, 7.5], [-2.2, 7.9], [0.3, 8.6], [2.6, 7.3], [-8.8, 1.8], [-7.9, 3.2], [6, 5.6], [-9, -3.9], [-10.3, 6], [-10, 6.4]]) for (let k = 0; k < 3; k++) kit.ball(root, k % 2 ? '#8b8a84' : '#77766f', 0.15 + 0.12 * dice(x, k), x + 0.3 * (dice(k, z) - 0.5), 0.02, z + 0.3 * (dice(z, k) - 0.5), 0.12)
    for (const [x, z] of [[-3.5, 8.6], [-3, 8.9], [-3.8, 9.1], [5, 6.5], [5.2, 7]]) { kit.disk(root, '#5f9a58', 0.16, 0.015, x, 0.01, z); kit.ball(root, '#fff4f7', 0.05, x + 0.04, 0.05, z, 0.04) }
    // Marmorøyen across the sound, and little Ulvøyna.
    for (const [x, z, a, b, n, seed] of [[-10.2, -8.3, 1.1, 2.6, 26, 3], [-14.2, 3.4, 0.7, 1.3, 7, 4]]) {
      const g = kit.group(root, x, 0, z); g.rotation.y = -0.65
      kit.area(g, '#9a9488', [[-a, 0], [-a * 0.6, b * 0.7], [0.1, b], [a * 0.7, b * 0.6], [a, -0.1], [a * 0.6, -b * 0.8], [-0.2, -b], [-a * 0.7, -b * 0.6]], { h: 0.09 })
      kit.area(g, '#7fa858', [[-a, 0], [-a * 0.6, b * 0.7], [0.1, b], [a * 0.7, b * 0.6], [a, -0.1], [a * 0.6, -b * 0.8], [-0.2, -b], [-a * 0.7, -b * 0.6]].map(([u, v]): P2 => [u * 0.9, v * 0.93]), { h: 0.2 })
      kit.forest(g, 0, 0, b, n, { size: 0.85, seed, height: () => 0.2, skip: (u, v) => Math.hypot(u / a, v / b) > 0.75 })
    }

    // The little hut where he composed: the door towards the villa's path, the desk window over the water.
    kit.house(root, '#9c3f32', HUT[0], HUT[1], { w: 0.72, d: 0.86, h: 0.54, y: 0.93, roof: '#5d5a52', turn: Math.PI })
    kit.box(root, '#fff8ec', 0.36, 0.36, 0.05, HUT[0], 1.08, HUT[1] + 0.43); kit.box(root, kit.window, 0.29, 0.29, 0.07, HUT[0], 1.115, HUT[1] + 0.43)
    // The Griegs' boathouse.
    kit.house(root, '#8a5a3a', BOATS[0], BOATS[1], { w: 0.5, d: 0.62, h: 0.3, y: 0.16, roof: '#4f4a48', turn: 0.75, chimney: false, floors: 1 })

    // ---------- the museum ----------
    {
      const m = kit.group(root, MUSEUM[0], 1.7, MUSEUM[1]); m.rotation.y = 0.42
      kit.box(m, '#8f8a80', 3.1, 0.9, 1.15, 0, -0.75, 0); kit.box(m, '#6f5d4c', 3, 0.72, 1.05, 0, 0.12, 0)
      kit.box(m, kit.window, 2.5, 0.42, 0.06, -0.12, 0.27, 0.52); for (let i = 0; i < 9; i++) kit.box(m, '#3f3a3a', 0.045, 0.52, 0.09, -1.37 + i * 0.313, 0.22, 0.53)
      kit.box(m, kit.window, 0.06, 0.42, 0.6, -1.5, 0.27, 0.05)
      kit.box(m, '#4a4744', 3.35, 0.09, 1.4, 0, 0.84, 0.02); kit.box(m, '#79a84e', 3.15, 0.06, 1.2, 0, 0.92, 0.02); kit.box(m, '#8f8a80', 0.7, 0.3, 0.6, 0.95, 0.93, -0.1)
      const board = kit.group(m, -1.2, 1.02, 0.62); board.rotation.y = -0.8; for (const s of [1, -1]) kit.sign(board, 'MUSEUM', 0.3, 0, 0.16, s * 0.03, { bg: '#3a3f3c', ink: '#f6e9c6' }).rotation.y = s > 0 ? 0 : Math.PI; kit.box(board, '#3a3f3c', 1.17, 0.34, 0.03, 0, -0.01, 0)
    }

    // ---------- the people and things that turn up again and again ----------
    const wild = (p: ReturnType<typeof kit.person>, c: string) => { kit.ball(p.head, c, 0.1, 0, 0.1, -0.035, 0.085, 0.09); for (const s of [-1, 1]) { kit.ball(p.head, c, 0.038, s * 0.07, 0.06, -0.035, 0.055); const m = kit.ball(p.head, c, 0.035, s * 0.027, 0.036, 0.082, 0.014, 0.016); m.rotation.z = -s * 0.35 } return p }
    const edvard = (p: T.Object3D, x: number, y: number, z: number, size = 1.3, hair = '#b9b2a8', coat = '#4a4f63') => wild(kit.person(p, x, y, z, { coat, trousers: '#33313c', hair, size }), hair)
    const lady = (p: T.Object3D, x: number, y: number, z: number, dress: string, hair: string, size = 1.25) => { const w = kit.person(p, x, y, z, { coat: dress, trousers: dress, hair, size }); kit.cone(w.g, dress, 0.15, 0.3, 0, 0.01, 0); kit.ball(w.head, hair, 0.05, 0, 0.17, -0.03); return w }
    /** A grand piano. The keys face +z, about 0.8 wide. */
    const grand = (p: T.Object3D, x: number, y: number, z: number, s = 1) => {
      const g = kit.live(p, x, y, z), black = '#211d26'
      g.scale.setScalar(s)
      const body: P2[] = [[-0.4, 0.3], [0.4, 0.3], [0.4, -0.05], [0.22, -0.3], [0.02, -0.6], [-0.22, -0.72], [-0.4, -0.6]]
      kit.area(g, black, body, { y: 0.3, h: 0.14, soft: false })
      kit.area(g, '#c99a3f', body.map(([a, b]) => [a * 0.88, b * 0.88 - 0.03]), { y: 0.442, h: 0.004, soft: false })
      kit.box(g, black, 0.8, 0.05, 0.16, 0, 0.3, 0.36); kit.box(g, '#fffdf4', 0.7, 0.03, 0.12, 0, 0.35, 0.36)
      for (let i = 0; i < 9; i++) kit.box(g, black, 0.03, 0.02, 0.07, -0.3 + i * 0.075, 0.378, 0.33)
      for (const [a, b] of [[-0.34, 0.24], [0.34, 0.24], [-0.24, -0.58]]) kit.rod(g, black, [a, 0, b], [a, 0.32, b], 0.028)
      const lid = kit.area(g, black, body.map(([a, b]) => [a + 0.4, b]), { h: 0.02, soft: false }); lid.position.set(-0.4, 0.45, 0); lid.rotation.z = 0.75
      kit.rod(g, '#c99a3f', [0.3, 0.44, -0.05], [0.12, 0.85, -0.05], 0.01)
      return g
    }
    const stool = (p: T.Object3D, x: number, y: number, z: number) => { kit.box(p, '#7a3f35', 0.34, 0.06, 0.24, x, y + 0.2, z); for (const s of [-1, 1]) kit.rod(p, '#3a2a26', [x + s * 0.12, y, z], [x + s * 0.12, y + 0.2, z], 0.02) }
    /** A troll about 0.9 tall. Faces +z. */
    const troll = (p: T.Object3D, s: number, skin: Paint, moss: Paint) => {
      const g = kit.live(p), body = kit.live(g)
      g.scale.setScalar(s)
      kit.ball(body, skin, 0.24, 0, 0.27, 0, 0.27, 0.2)
      kit.ball(body, moss, 0.25, 0, 0.2, -0.01, 0.16, 0.21)
      kit.ball(body, skin, 0.19, 0, 0.62, 0.03, 0.18, 0.17)
      kit.ball(body, skin, 0.055, 0, 0.58, 0.23, 0.06, 0.12)
      kit.ball(body, moss, 0.2, 0, 0.74, -0.03, 0.12, 0.18)
      for (const q of [-1, 1]) { kit.ball(body, skin, 0.09, q * 0.21, 0.63, 0, 0.055, 0.03); kit.ball(body, '#fff7d6', 0.056, q * 0.075, 0.67, 0.165, 0.058); kit.ball(body, '#241d2b', 0.024, q * 0.075, 0.67, 0.205); kit.rod(body, skin, [q * 0.22, 0.38, 0.02], [q * 0.3, 0.12, 0.08], 0.055); kit.ball(body, skin, 0.085, q * 0.11, 0.03, 0.05, 0.05, 0.12); kit.rod(body, moss, [q * 0.05, 0.8, 0], [q * 0.12, 0.97, -0.02], 0.02) }
      return { g, body }
    }
    /** Where an actor stands on a path up or down the hill, and which way it faces. */
    const walkOn = (g: T.Object3D, c: T.CatmullRomCurve3, k: number, side = 0) => {
      const v = c.getPointAt(Math.min(1, Math.max(0, k))), d = c.getTangentAt(Math.min(0.999, Math.max(0, k)))
      const x = v.x - d.z * side, z = v.z + d.x * side
      g.position.set(x, ground(x, z) + 0.03, z)
      g.rotation.y = Math.atan2(d.x, d.z)
    }
    const applause = (delay = 0) => { for (let i = 0; i < 14; i++) sound.hiss({ from: 1800 + 900 * dice(i, 3), to: 1200, dur: 0.07, vol: 0.09, delay: delay + i * 0.09 + 0.05 * dice(i, 4) }) }

    // ---------- the villa: the well-wishers are coming ----------
    const home = kit.live(root, VX, P, VZ), front = kit.live(home), house = kit.live(front)
    front.rotation.y = -Math.PI / 2 // the tower and the veranda look west, to the flower bed and the evening sun
    villa(kit, house); house.scale.setScalar(1.25)
    const heads = ([[-0.78, 2.45, 0.6], [-0.05, 1.12, 0.85], [0.38, 1.12, 0.85], [0.95, 0.95, 0.55], [-0.78, 1.95, 0.72], [0.62, 1.62, 0.3], [0.2, 1.62, 0.72]] as const).map(([x, y, z], i) => { const h = kit.live(front, x, y, z), c = ['#d8573c', '#3b7ea1', '#e9b23b', '#8a5a9e', '#5b9a63', '#d77fa8', '#4a4f63'][i]; kit.ball(h, '#f0c09a', 0.13, 0, 0.14, 0); kit.ball(h, ['#6d4630', '#e0b04a', '#2b2024'][i % 3], 0.137, 0, 0.18, -0.03, 0.11); kit.ball(h, c, 0.15, 0, -0.04, 0, 0.12, 0.1); for (const s of [-1, 1]) { kit.ball(h, '#241d2b', 0.018, s * 0.05, 0.15, 0.125); kit.rod(h, c, [s * 0.1, -0.02, 0], [s * 0.24, 0.2, 0.05], 0.035) } return h })
    const guests = Array.from({ length: 15 }, (_, i) => {
      const g = kit.live(home), c = ['#d8573c', '#3b7ea1', '#e9b23b', '#8a5a9e', '#5b9a63', '#d77fa8', '#4a4f63', '#c8553d', '#2f8fa0'][(i * 4) % 9]
      g.scale.setScalar(1.35)
      kit.cone(g, c, 0.14, 0.38, 0, 0, 0); kit.ball(g, '#f0c09a', 0.085, 0, 0.43, 0); kit.ball(g, ['#6d4630', '#e0b04a', '#2b2024'][i % 3], 0.09, 0, 0.455, -0.02, 0.075)
      if (i % 3 === 0) { kit.disk(g, '#2b2430', 0.12, 0.02, 0, 0.5, 0); kit.disk(g, '#2b2430', 0.075, 0.14, 0, 0.5, 0) }
      if (i % 3 === 1) kit.flag(g, 0.14, 0.12, 0.04, { h: 0.62 })
      if (i % 3 === 2) for (let k = 0; k < 5; k++) kit.ball(g, ['#e8506a', '#ffd24a', '#ffffff'][k % 3], 0.045, 0.05 * Math.cos(k * 1.3), 0.3 + 0.05 * Math.sin(k * 1.3), 0.15)
      return g
    })
    const gift = grand(home, 0, 0, 0, 1.05), bow = kit.live(gift, 0, 0.5, 0.1)
    for (const s of [-1, 1]) kit.ball(bow, '#e8394a', 0.13, s * 0.12, 0.06, 0, 0.08, 0.04)
    const bearers = [-1, 1].map((s) => kit.person(gift, s * 0.55, 0, -0.1, { coat: s < 0 ? '#7a5a42' : '#5f7a80', size: 1.25 }))
    const arrive = (i: number) => 0.2 + i * 0.38
    const swallow = (i: number) => arrive(i) + 3.1
    act('villa', home, {
      seconds: 12,
      cues: [[0.1, () => sound.tune(WEDDING, { bpm: 176, voice: 'glass', vol: 0.13 })], ...Array.from({ length: 22 }, (_, i): Cue => [0.27 + i * 0.341 * 1.0, () => sound.note(i % 2 ? 57 : 50, { voice: 'wood', dur: 0.2, vol: 0.12 })]), ...guests.map((_, i): Cue => [swallow(i), () => sound.glide(260 + i * 30, 520 + i * 40, { dur: 0.12, vol: 0.05 })]), [9.7, () => { sound.note(38, { voice: 'wood', vol: 0.3 }); sound.note(33, { voice: 'organ', vol: 0.12, dur: 0.4 }); sparks.burst([VX - 0.6, P + 1.6, VZ], { n: 46, colors: ['#ffd76a', '#e8506a', '#ffffff', '#3b7ea1'], up: 2.6 }) }], [10.1, () => sound.tune('62 66 69 74:2', { bpm: 260, voice: 'brass', vol: 0.08 })]],
      play(t) {
        guests.forEach((g, i) => {
          const k = part(t, arrive(i), swallow(i))
          g.visible = t > arrive(i) && k < 1
          walkOn(g, drive, k, i % 2 ? 0.14 : -0.14); g.position.sub(home.position); g.position.y += 0.07 * Math.abs(Math.sin(t * 9.2 + i)); g.rotation.z = 0.09 * Math.sin(t * 9.2 + i)
          g.scale.setScalar(1.35 * (1 - 0.35 * ramp(k, 0.93, 1)))
        })
        const g = part(t, 5.9, 9.6)
        gift.visible = t > 5.9 && t < 9.9
        { walkOn(gift, drive, g); gift.position.sub(home.position); gift.rotation.y += Math.PI; gift.position.y += 0.1 + 0.05 * Math.abs(Math.sin(t * 7)); gift.scale.setScalar(1.05 * (1 - 0.7 * ramp(t, 9.4, 9.9))); bearers.forEach((b) => { b.g.rotation.y = Math.PI; b.walk(t * 9); b.armL.rotation.x = b.armR.rotation.x = -1.1 }) }
        const full = 0.008 * guests.filter((_, i) => t > swallow(i)).length * (1 - ramp(t, 11.2, 11.9))
        const gulp = guests.reduce((a, _, i) => a + 0.05 * boing(t, swallow(i), 22, 7), 0) + 0.2 * boing(t, 9.6, 14, 3)
        house.scale.set(1.25 * (1 + full + gulp), 1.25 * (1 + full * 0.4 - gulp * 0.6), 1.25 * (1 + full * 0.5 + gulp * 0.5))
        heads.forEach((h, i) => { const k = pop(part(t, 9.75 + i * 0.06, 10.05 + i * 0.06)) * (1 - ramp(t, 11.3, 11.8)); h.visible = t > 9.75 && k > 0.02; h.scale.setScalar(Math.max(0.01, 1.25 * k)); h.rotation.z = 0.2 * Math.sin(t * 9 + i) })
      },
      focus: 0.39, look: [-0.9, 1.1, 0.4],
    })

    // ---------- the lucky frog ----------
    const stage = kit.live(root, MEADOW[0], 0.48, MEADOW[1]); stage.rotation.y = -0.65
    kit.disk(stage, '#a9825a', 0.98, 0.09, 0, 0, 0, 0.98, 20); kit.disk(stage, '#c59a6a', 0.9, 0.11, 0, 0, 0, 0.9, 20)
    const concert = grand(stage, 0.32, 0.11, -0.05, 0.95); concert.rotation.y = -1.15
    const seat = new T.Vector3(-0.3, 0.11, 0.24)
    stool(stage, seat.x, 0.11, seat.z)
    const frog = kit.live(stage, seat.x, 0.37, seat.z), green = '#5fae3f'
    kit.ball(frog, green, 0.17, 0, 0.12, 0, 0.125, 0.18); kit.ball(frog, '#e3efae', 0.13, 0, 0.09, 0.075, 0.085, 0.11)
    for (const s of [-1, 1]) { kit.ball(frog, green, 0.06, s * 0.08, 0.25, 0.07); kit.ball(frog, '#fffbe6', 0.042, s * 0.085, 0.262, 0.1); kit.ball(frog, '#1c1a20', 0.022, s * 0.087, 0.265, 0.135); kit.ball(frog, '#4d9534', 0.08, s * 0.16, 0.06, -0.05, 0.06, 0.12); kit.ball(frog, '#4d9534', 0.05, s * 0.13, 0.015, 0.13, 0.018, 0.07) }
    kit.tube(frog, '#3f7a2b', [[-0.08, 0.13, 0.17], [0, 0.105, 0.19], [0.08, 0.13, 0.17]], 0.009)
    const player = edvard(stage, 0, 0, 0, 1.45)
    const roses = Array.from({ length: 6 }, (_, i) => { const f = kit.live(stage); kit.ball(f, ['#e8394a', '#ffd24a', '#ff9ac0'][i % 3], 0.06); kit.rod(f, '#4d7a48', [0, 0, 0], [0.03, -0.16, 0], 0.014); return f })
    const spark = (n: number, up: number) => sparks.burst(stage.localToWorld(new T.Vector3(0.1, 0.9, 0)), { n, colors: ['#ffd76a', '#bfe58a', '#ffffff'], up })
    secret('frog', stage, {
      seconds: 9.5,
      cues: [
        ...[0.35, 0.75, 1.15].map((s): Cue => [s, () => sound.note(43, { voice: 'wood', dur: 0.15, vol: 0.12 })]),
        [1.7, () => sound.glide(220, 520, { dur: 0.25, vol: 0.09, type: 'triangle' })],
        ...[2.3, 2.75, 3.2].map((s, i): Cue => [s, () => { sound.glide(150 + i * 30, 240 + i * 50, { dur: 0.3, vol: 0.1, type: 'sawtooth' }); spark(6, 1.2) }]),
        [3.75, () => { for (let i = 0; i < 16; i++) sound.note(45, { delay: i * 0.05, dur: 0.12, voice: 'wood', vol: 0.03 + i * 0.012 }) }],
        [4.6, () => { for (const [i, n] of [81, 80, 76, 72, 69, 68, 64, 60, 57, 56, 52, 48].entries()) { sound.note(n, { delay: i * 0.158, dur: 0.4, voice: 'wood', vol: 0.22 }); sound.note(n - 12, { delay: i * 0.158, dur: 0.4, voice: 'bell', vol: 0.08 }) } }],
        [6.5, () => { for (const n of [33, 45, 57, 60, 64, 69]) sound.note(n, { dur: 1.2, voice: 'wood', vol: 0.12 }) }],
        ...[4.6, 5.2, 5.8, 6.5].map((s): Cue => [s, () => spark(14, 2.2)]),
        [7.1, () => applause()], [8, () => sound.glide(170, 300, { dur: 0.3, vol: 0.11, type: 'sawtooth' })],
      ],
      play(t) {
        const on = t > 0 && t < 9.45
        player.g.visible = on
        const come = part(t, 0.15, 1.5), leave = part(t, 8.5, 9.4), shake = hold(t, 0.2, 0.4, 2.2, 3)
        const px = lerp(lerp(-1.75, -0.62, come), -1.75, leave), pz = lerp(lerp(1, 0.5, come), 1, leave), sit = ramp(t, 3.7, 4.1) * (1 - ramp(t, 6.9, 7.3))
        player.g.position.set(lerp(px, seat.x - 0.02, sit) + 0.02 * shake * Math.sin(t * 55), lerp(Math.abs(px) > 1 ? 0 : 0.11, 0.24, sit), lerp(pz, seat.z, sit))
        player.g.rotation.y = lerp(leave > 0 ? -1.9 : come < 1 ? 1.9 : lerp(0.4, 0.4, 1), 1.95, sit)
        player.walk(t * 9, (come > 0 && come < 1) || (leave > 0 && leave < 1) ? 0.7 : 0)
        const cup = hold(t, 1.8, 2.1, 3.5, 3.8), rub = cup * Math.sin((t - 2) * 14)
        if (cup > 0) { player.armL.rotation.x = -1.35 * cup; player.armR.rotation.x = -1.5 * cup; player.armR.rotation.z = 0.35 * rub }
        else { player.armR.rotation.z = 0; if (sit > 0.5) { player.armL.rotation.x = -1.25 + 0.45 * Math.sin(t * 15) * hold(t, 4.5, 4.6, 6.4, 6.6); player.armR.rotation.x = -1.25 - 0.45 * Math.sin(t * 15) * hold(t, 4.5, 4.6, 6.4, 6.6) } }
        player.legL.rotation.x = sit > 0.5 ? -1.4 : player.legL.rotation.x; player.legR.rotation.x = sit > 0.5 ? -1.4 : player.legR.rotation.x
        player.head.rotation.x = -0.4 * hold(t, 4.4, 4.6, 6.6, 7)
        // From the stool into his hands, up on the piano, and back to the stool for the bows.
        const a = ramp(t, 1.6, 2), b = ramp(t, 3.45, 3.95), c = ramp(t, 8.5, 9.2), glow = 1 + 0.3 * hold(t, 2.2, 3.3, 8.6, 9.2)
        frog.position.set(lerp(lerp(lerp(seat.x, -0.5, a), 0.42, b), seat.x, c), lerp(lerp(lerp(0.37, 0.4, a), 0.6, b), 0.37, c) + 0.5 * hop(t, 1.6, 2) + 0.5 * hop(t, 3.45, 3.95) + 0.4 * hop(t, 8.5, 9.2) + 0.12 * Math.abs(Math.sin(t * 7)) * hold(t, 4.6, 4.7, 6.3, 6.5), lerp(lerp(lerp(seat.z, 0.72, a), 0.02, b), seat.z, c))
        const squash = 0.18 * cup * Math.max(0, rub), bowing = hold(t, 7.5, 7.7, 7.9, 8.1) + hold(t, 8.05, 8.2, 8.3, 8.5)
        frog.scale.set(glow * (1 + squash), glow * (1 - squash), glow * (1 + squash)); frog.rotation.set(0.55 * bowing, lerp(-0.2, 0.1, a), 0)
        roses.forEach((f, i) => { const s = 7.1 + i * 0.13, k = part(t, s, s + 0.55); f.visible = t > s && t < 9.4; f.position.set(lerp(-1.4 + i * 0.5, 0.22 + 0.4 * dice(i, 2), k), lerp(0.4, 0.62, k) + 1.1 * k * (1 - k) * 2, lerp(1.9, 0.05 + 0.35 * dice(i, 5), k)); f.rotation.z = k * 5 + i })
      },
      idle(t) { const h = Math.max(0, Math.sin(t * 2.2)); frog.position.y = 0.37 + 0.24 * h * h; frog.scale.set(1, 1 + 0.12 * h, 1); frog.rotation.y = 0.5 * Math.sin(t * 0.7) },
      focus: 0.22, look: [-0.1, 0.5, 0.1], photo: 7.8,
    })

    // ---------- what her mother said ----------
    const arbour = kit.live(root, ARBOUR[0], 1.32, ARBOUR[1]); arbour.rotation.y = -0.65
    kit.disk(arbour, '#d8c9a8', 0.72, 0.12, 0.05, -0.08, 0.1, 0.7, 18)
    for (const s of [-1, 1]) for (const z of [-0.22, 0.12]) kit.rod(arbour, '#ffffff', [0.3 + s * 0.27, 0.03, z], [0.3 + s * 0.27, 0.78, z], 0.022)
    for (const z of [-0.22, 0.12]) kit.tube(arbour, '#ffffff', [[0.03, 0.76, z], [0.12, 0.96, z], [0.3, 1.05, z], [0.48, 0.96, z], [0.57, 0.76, z]], 0.022)
    for (let i = 0; i < 11; i++) { const a = (i / 10) * Math.PI; kit.ball(arbour, i % 3 ? '#6f9a50' : '#e8748f', 0.075, 0.3 - Math.cos(a) * 0.29, 0.76 + 0.29 * Math.sin(a), -0.05, 0.065) }
    const nina = lady(arbour, 0.3, 0.05, -0.02, '#e9dff0', '#7a5230', 1.25), young = edvard(arbour, -0.4, 0.05, 0.28, 1.2, '#d8b06a', '#6f5a48')
    nina.g.rotation.y = -0.75; young.g.rotation.y = 1.5
    kit.box(young.armL, '#fffdf4', 0.13, 0.17, 0.012, 0, -0.24, 0.03)
    const mother = kit.live(arbour, -0.1, 0, -0.62)
    const mum = lady(mother, 0, 0, 0, '#3f4a44', '#cfc8bd', 1.35)
    kit.ball(mum.head, '#2f3834', 0.12, 0, 0.13, -0.01, 0.04, 0.12)
    kit.ball(arbour, '#4d7a48', 0.42, -0.12, 0.05, -0.55, 0.36, 0.3); for (let k = 0; k < 9; k++) kit.ball(arbour, k % 2 ? '#d77fa8' : '#e8a0c0', 0.07, -0.12 + 0.36 * Math.cos(k * 0.75), 0.22 + 0.15 * dice(k, 1), -0.5 + 0.22 * Math.sin(k * 0.75))
    const loves = Array.from({ length: 5 }, (_, i) => { const h = kit.live(arbour), c = i % 2 ? '#ff8fa8' : '#e8394a'; for (const s of [-1, 1]) kit.ball(h, c, 0.06, s * 0.042, 0.03, 0, 0.06, 0.035); const p = kit.cone(h, c, 0.095, 0.14, 0, -0.11, 0, 10); p.rotation.x = Math.PI; p.position.y = 0.025; p.scale.z = 0.4; return h })
    secret('song', arbour, {
      seconds: 10,
      cues: [[0.3, () => sound.tune(LOVE, { bpm: 108, voice: 'organ', vol: 0.13 })], [2.3, () => sound.hiss({ from: 900, to: 2400, dur: 0.25, vol: 0.14 })], ...[3.1, 3.5, 3.9].map((s): Cue => [s, () => sound.note(41, { voice: 'brass', dur: 0.2, vol: 0.09 })]), [4.7, () => { sound.tune(LOVE_END, { bpm: 108, voice: 'organ', vol: 0.14 }); sound.tune('58:1.5 63:1.5 58:1 53:1 58:2', { bpm: 108, voice: 'glass', vol: 0.09 }) }], ...[5.2, 6, 6.8, 7.6].map((s): Cue => [s, () => sparks.burst(arbour.localToWorld(new T.Vector3(0.1, 1.2, 0)), { n: 9, colors: ['#ff8fa8', '#ffd1dc', '#ffffff'], up: 1.1, speed: 0.6, gravity: 0.3, life: 1.5 })])],
      play(t) {
        const up = pop(part(t, 2.2, 2.7)) * (1 - ramp(t, 9, 9.7)), sing = hold(t, 0.2, 0.5, 2.6, 2.9) + hold(t, 4.6, 5, 8.6, 9.2), sad = hold(t, 2.9, 3.2, 4.3, 4.7), melt = hold(t, 6.6, 7.4, 8.8, 9.2)
        mother.visible = t > 2.2 && t < 9.7; mother.position.y = lerp(-0.45, 0.22, up)
        mum.head.rotation.y = 0.75 * Math.sin(t * 15.7) * hold(t, 3, 3.1, 4.2, 4.4); mum.head.rotation.z = 0.22 * melt * Math.sin(t * 3.4)
        const ears = hold(t, 4.8, 5.1, 6.3, 6.8), cross = hold(t, 2.8, 3, 4.6, 4.8)
        mum.armL.rotation.set(-0.7 * cross, 0, -2.7 * ears + 0.7 * cross); mum.armR.rotation.set(-0.7 * cross, 0, 2.7 * ears - 0.7 * cross); mum.g.rotation.z = 0.12 * melt * Math.sin(t * 3.4)
        young.armR.rotation.z = 1.9 * sing + 0.25 * sing * Math.sin(t * 4); young.armL.rotation.x = -1.2 * sing; young.head.rotation.x = -0.3 * sing + 0.7 * sad; young.g.position.y = 0.05 - 0.08 * sad; young.g.rotation.x = 0.2 * sad
        nina.g.rotation.y = -0.75 - 0.6 * hold(t, 4.3, 4.8, 8.8, 9.4); nina.armL.rotation.x = nina.armR.rotation.x = -1.2 * hold(t, 4.6, 5, 8.8, 9.3); nina.g.position.y = 0.05 + 0.03 * Math.abs(Math.sin(t * 5)) * hold(t, 4.6, 5, 8.8, 9.3)
        loves.forEach((h, i) => { const s = 4.8 + i * 0.6, k = part(t, s, s + 2.2); h.visible = k > 0 && k < 1; h.position.set(-0.05 + 0.24 * Math.sin(i * 2 + t), 0.75 + 1.2 * k, 0.3); h.scale.setScalar(Math.max(0.01, 1.5 * Math.min(1, k * 5) * (1 - ramp(k, 0.8, 1)))) })
      },
      idle(t) { young.armR.rotation.z = 0.5 + 0.35 * Math.sin(t * 1.6); young.head.rotation.x = -0.12 },
      focus: 0.21, look: [0, 0.65, 0], photo: 5.8,
    })

    // ---------- Troldsalen, under its lawn ----------
    // The wall of glass looks south, over the hut and the lake.
    const hall = kit.live(root, HALL[0], 1.31, HALL[1]), hw = 1.25, hd = 0.98
    hall.rotation.y = Math.PI
    kit.box(hall, '#8f8676', hw * 2 + 0.12, 0.1, hd * 2 + 0.12, 0, -0.02, 0); kit.box(hall, '#c8a273', hw * 2 - 0.1, 0.1, hd * 2 - 0.1, 0, 0, 0)
    for (const s of [-1, 1]) kit.box(hall, '#a89e8c', 0.12, 0.78, hd * 2, s * hw, 0.05, 0)
    // The wall behind the audience sinks into the slope, so that we can sit down with them.
    const rear = kit.live(hall); kit.box(rear, '#a89e8c', hw * 2, 0.42, 0.1, 0, 0.05, hd); for (let i = 0; i < 6; i++) kit.box(rear, '#6d5a48', 0.05, 0.76, 0.12, -hw + 0.1 + i * 0.47, 0.05, hd)
    for (let i = 0; i < 5; i++) kit.box(rear, kit.window, 0.4, 0.28, 0.05, -hw + 0.335 + i * 0.47, 0.5, hd)
    for (let i = 0; i < 5; i++) kit.box(hall, '#6d5a48', 0.04, 0.78, 0.06, -hw + i * 0.625, 0.05, -hd)
    kit.box(hall, kit.glass('#bfe4ea', 0.22), hw * 2, 0.7, 0.02, 0, 0.08, -hd)
    const roof = kit.live(hall, -hw - 0.08, 0.84, 0)
    kit.box(roof, '#6d5a48', hw * 2 + 0.3, 0.07, hd * 2 + 0.3, hw + 0.08, 0, 0); kit.box(roof, '#79a84e', hw * 2 + 0.24, 0.12, hd * 2 + 0.24, hw + 0.08, 0.06, 0)
    for (let i = 0; i < 46; i++) { const x = 0.1 + dice(i, 1) * (hw * 2), z = (dice(i, 2) - 0.5) * hd * 2.1; if (x > 0.75 && x < 1.5 && Math.abs(z - 0.25) < 0.35) continue; if (i % 4 === 0) kit.ball(roof, ['#ffd24a', '#ffffff', '#d77fa8'][i % 3], 0.04, x, 0.25, z); else kit.cone(roof, i % 2 ? '#8fbf5c' : '#6a9a45', 0.035, 0.15, x, 0.16, z, 5) }
    const gardener = kit.live(roof, 1.1, 0.18, 0.25), mowMan = kit.person(gardener, -0.22, 0, 0, { coat: '#d9742f', trousers: '#4a5a40', hair: '#6d4630', turn: Math.PI / 2, size: 1.3 })
    mowMan.armL.rotation.x = mowMan.armR.rotation.x = -1.15
    kit.box(gardener, '#c8372d', 0.26, 0.12, 0.24, 0.24, 0.03, 0); kit.rod(gardener, '#33394a', [0.16, 0.12, 0], [-0.06, 0.34, 0], 0.014); for (const u of [0.14, 0.34]) for (const v of [-0.12, 0.12]) { const w = kit.disk(gardener, '#22202b', 0.055, 0.03, u, 0.055, v - 0.015, 0.055, 10); w.rotation.x = Math.PI / 2 }
    const inside = kit.live(hall), hallPiano = grand(inside, 0.2, 0.1, -0.5, 0.85); hallPiano.rotation.y = -Math.PI / 2 - 0.25
    const pianist = kit.person(inside, -0.42, 0.22, -0.48, { coat: '#b8324a', trousers: '#241d2b', hair: '#2b2024', size: 1.15, turn: Math.PI / 2 - 0.2 }); pianist.legL.rotation.x = pianist.legR.rotation.x = -1.45; stool(inside, -0.44, 0.08, -0.48)
    const rows = [0, 1].map((r) => { const g = kit.live(inside, 0, 0.24, 0.24 + r * 0.36); for (let i = 0; i < 6; i++) { const c = ['#3b7ea1', '#e9b23b', '#5b9a63', '#8a5a9e', '#d8573c', '#efe6d4'][(i * 5 + r) % 6], x = -0.95 + i * 0.38 + r * 0.05; kit.cone(g, c, 0.14, 0.3, x, 0, 0); kit.ball(g, ['#6d4630', '#e0b04a', '#2b2024', '#b9b2a8'][(i + r) % 4], 0.09, x, 0.36, 0) } return g })
    kit.halo(inside, '#ffc874', 2.4, 0.1, 0.75, -0.3, { strength: 0.5 })
    act('troldsalen', hall, {
      seconds: 10,
      cues: [[0.2, () => sound.hiss({ from: 300, to: 700, dur: 0.9, vol: 0.12 })], [1.2, () => { sound.tune(ANITRA, { bpm: 168, voice: 'wood', vol: 0.2 }); sound.tune(ANITRA, { bpm: 168, voice: 'glass', vol: 0.06 }) }], ...[1.6, 2.7, 3.8, 4.9, 6].map((s, i): Cue => [s, () => { sound.note(i % 2 ? 40 : 45, { voice: 'wood', dur: 0.4, vol: 0.12 }); sparks.burst(hall.localToWorld(new T.Vector3(0.1, 0.8, -0.4)), { n: 7, colors: ['#ffd76a', '#ffffff'], up: 1.5, speed: 0.6, gravity: 0.3 }) }]), [1.5, () => sound.glide(700, 240, { dur: 0.9, vol: 0.06 })], [7.6, () => applause()], [8.9, () => sound.note(36, { voice: 'wood', vol: 0.25 })]],
      play(t) {
        const open = ramp(t, 0.2, 1.4) * (1 - ramp(t, 8.1, 8.9)), slide = ramp(t, 0.9, 2.2) * (1 - ramp(t, 8.6, 9.3))
        roof.rotation.z = 1.02 * open; rear.position.y = -0.62 * ramp(t, 1.6, 2.6) * (1 - ramp(t, 9, 9.7)); inside.visible = t > 0
        gardener.position.x = lerp(1.1, 0.52, slide); gardener.rotation.z = -0.25 * open + 0.05 * Math.sin(t * 20) * hold(t, 0.8, 1, 2, 2.4)
        mowMan.legL.rotation.x = 0.7 * Math.sin(t * 18) * hold(t, 0.8, 1, 2.2, 2.5); mowMan.legR.rotation.x = -mowMan.legL.rotation.x; mowMan.head.rotation.y = -0.9 * hold(t, 2.4, 2.8, 7.8, 8.2); mowMan.g.rotation.z = 0.1 * Math.sin(t * 5.6) * hold(t, 2.8, 3.2, 7.4, 7.8)
        const busy = hold(t, 1.2, 1.4, 7, 7.3)
        pianist.armL.rotation.x = -1.3 + 0.4 * busy * Math.sin(t * 17); pianist.armR.rotation.x = -1.3 - 0.4 * busy * Math.sin(t * 17); pianist.g.rotation.z = 0.1 * busy * Math.sin(t * 2.8)
        rows.forEach((g, i) => { g.position.x = 0.06 * busy * Math.sin(t * 2.8 + i * Math.PI); g.position.y = 0.24 + 0.12 * Math.abs(Math.sin(t * 11 + i)) * hold(t, 7.4, 7.6, 8.1, 8.4) })
      },
      idle(t) { mowMan.legL.rotation.x = 0.3 * Math.sin(t * 4); mowMan.legR.rotation.x = -mowMan.legL.rotation.x; gardener.position.x = 1.1 + 0.3 * Math.sin(t * 0.6) },
      // From above, while the lawn opens. Then down to the back row, for what the audience came to see.
      walk: [[0, 0, 44, 0.9], [0.4, 0, 44, 0.9], [2.2, -60, 60, 0.8], [2.7, -60, 60, 0.8], [5.3, -150, 30, 0.66]],
      focus: 0.29, look: [0, 0.4, -0.1], photo: 6,
    })

    // ---------- the bronze ----------
    const spot = kit.live(root, STATUE[0], 1.5, STATUE[1]), bz = '#7a6038'
    spot.rotation.y = -Math.PI / 2
    kit.box(spot, '#a9a498', 0.5, 0.36, 0.42, 0, -0.03, 0); kit.box(spot, '#bdb8ab', 0.58, 0.05, 0.5, 0, 0.32, 0)
    const bronze = wild(kit.person(spot, 0, 0.37, 0, { coat: bz, trousers: bz, skin: '#b8965c', hair: '#58452a', size: 1.45 }), '#58452a')
    kit.cone(bronze.g, bz, 0.13, 0.3, 0, 0.1, -0.02)
    const puffs = kit.live(bronze.head); kit.ball(puffs, '#efeae0', 0.13, 0, 0.13, -0.05, 0.11, 0.1); for (let i = 0; i < 9; i++) { const a = -0.3 + (i / 8) * (Math.PI + 0.6); kit.cone(puffs, '#efeae0', 0.04, 0.17, 0.1 * Math.cos(a), 0.11 + 0.08 * Math.sin(a), -0.03, 6).rotation.z = a - Math.PI / 2 }
    const cigar = kit.live(bronze.head, 0.03, 0.02, 0.09); kit.rod(cigar, '#6b4630', [0, 0, 0], [0.04, 0.01, 0.13], 0.016); kit.ball(cigar, '#ff7a3a', 0.018, 0.04, 0.01, 0.135)
    const fans = [['#3b7ea1', '#e0b04a', 'TWAIN?', -0.95], ['#5b9a63', '#6d4630', 'EINSTEIN?', 0.95], ['#e9b23b', '#2b2024', 'GRIEG!', 0]].map(([coat, hair, text, x], i) => {
      const p = kit.person(spot, x as number, 0, i === 2 ? 0.85 : 0.45, { coat: coat as string, hair: hair as string, size: i === 2 ? 1.1 : 1.6 }), board = kit.live(spot)
      kit.sign(board, text as string, 0.27, 0, 0.14, 0.02, { font: '700 80px Georgia, serif' }); kit.box(board, '#8a5a3a', 0.27 * (0.7 + (text as string).length * 0.5) + 0.05, 0.31, 0.03, 0, -0.015, 0); kit.rod(board, '#8a5a3a', [0, -0.35, 0], [0, 0, 0], 0.02)
      return { p, board, x: x as number }
    })
    const asks: [number, number][] = [[0.7, 3.2], [3.4, 6.1], [6.4, 9.3]]
    secret('statue', spot, {
      seconds: 9.8,
      cues: [[0.8, () => sound.tune('64 67 72', { bpm: 330, voice: 'wood' })], [1.9, () => sound.tune('60 57', { bpm: 280, voice: 'brass', vol: 0.07 })], [3.5, () => sound.tune('66 69 74', { bpm: 330, voice: 'wood' })], [4.8, () => sound.tune('59 56', { bpm: 280, voice: 'brass', vol: 0.07 })], [6.5, () => sound.tune('69 72 77', { bpm: 330, voice: 'wood' })], [7.2, () => { sound.tune(WEDDING.split(' ').slice(0, 14).join(' '), { bpm: 200, voice: 'glass', vol: 0.12 }); sparks.burst(spot.localToWorld(new T.Vector3(0, 1.4, 0)), { n: 40, colors: ['#e2b04a', '#ffe9b0', '#ffffff'], up: 2.2 }) }]],
      play(t) {
        fans.forEach(({ p, board, x }, i) => {
          const [a, b] = asks[i], from = i === 2 ? 0 : Math.sign(x) * 0.9, k = ramp(t, a - 0.6, a) * (1 - ramp(t, b, b + 0.45))
          p.g.visible = board.visible = k > 0.01
          p.g.position.x = x + from * (1 - k); p.g.position.z = (i === 2 ? 0.85 : 0.45) + (i === 2 ? 0.45 * (1 - k) : 0)
          p.g.rotation.y = i === 2 ? Math.PI : Math.sign(-x) * 1.1; p.walk(t * 10, k < 0.98 ? 0.7 : 0); p.armL.rotation.z = -2.6 * k; p.armR.rotation.z = 2.6 * k
          board.position.set(p.g.position.x + (i === 2 ? 0.75 : 0), i === 2 ? 0.85 : 1.22, p.g.position.z + 0.05); board.scale.setScalar(Math.max(0.01, pop(part(t, a, a + 0.3)) * (1 - ramp(t, b - 0.1, b + 0.2)))); board.rotation.set(0, 0.8, 0.06 * Math.sin(t * 8))
        })
        const no = hold(t, 1.8, 1.9, 2.8, 3) + hold(t, 4.7, 4.8, 5.7, 5.9), yes = hold(t, 7, 7.3, 9, 9.6)
        bronze.head.rotation.y = 0.8 * no * Math.sin(t * 14); bronze.head.rotation.x = 0.25 * yes * Math.sin(t * 9)
        const smoke = hold(t, 1, 1.2, 2.9, 3.1), hair = hold(t, 3.8, 4.1, 5.8, 6.1)
        cigar.visible = smoke > 0.02; cigar.scale.setScalar(Math.max(0.01, smoke)); puffs.visible = hair > 0.02; puffs.scale.setScalar(Math.max(0.01, hair * 1.15))
        bronze.armR.rotation.z = 2.2 * yes + 0.5 * yes * Math.sin(t * 10.5); bronze.armL.rotation.z = -2.2 * yes + 0.5 * yes * Math.sin(t * 10.5)
        bronze.g.position.y = 0.37 + 0.13 * yes * Math.abs(Math.sin(t * 5.2)); bronze.armL.rotation.x = bronze.armR.rotation.x = -0.6 * no
      },
      focus: 0.22, look: [0, 1, 0.2], photo: 4.5,
    })

    // ---------- the hall of the mountain king ----------
    const mound = kit.live(root, MOUND[0], G, MOUND[1]); mound.rotation.y = -0.65
    const heap = (c: string, x: number, y: number, z: number, r: number, ry: number) => { const m = kit.mesh(mound, new T.IcosahedronGeometry(1, 1), c, x, y, z); m.scale.set(r, ry, r * 0.85); m.rotation.y = x * 7 }
    heap('#77766f', 0, 0.2, -0.15, 0.78, 0.8); heap('#85847c', 0.55, 0.08, -0.05, 0.45, 0.5); heap('#6d6c66', -0.55, 0.08, -0.1, 0.42, 0.55); kit.ball(mound, '#6f9a50', 0.68, 0, 0.62, -0.2, 0.42, 0.52); kit.ball(mound, '#86ad5e', 0.34, 0.5, 0.42, -0.1, 0.2, 0.3)
    kit.spruce(mound, 0.15, -0.3, 0.6, 0.95); kit.spruce(mound, -0.3, -0.2, 0.45, 0.88)
    kit.disk(mound, '#1f1a20', 0.3, 0.06, 0, 0.3, 0.55, 0.3, 14).rotation.x = Math.PI / 2; kit.box(mound, '#1f1a20', 0.6, 0.32, 0.06, 0, 0, 0.55)
    const gate = kit.live(mound, -0.3, 0, 0.6); kit.box(gate, '#8a5a3a', 0.6, 0.54, 0.05, 0.3, 0, 0); for (const y of [0.12, 0.38]) kit.box(gate, '#33313c', 0.6, 0.045, 0.07, 0.3, y, 0)
    const tailOf = (p: T.Object3D) => { const g = kit.live(p); kit.tube(g, '#a5683f', [[0, 0, 0], [0.06, -0.02, 0.14], [-0.03, 0.08, 0.28], [0.05, 0.2, 0.36]], 0.024); kit.ball(g, '#6b4630', 0.055, 0.05, 0.23, 0.37, 0.07); for (const s of [-1, 1]) kit.ball(g, '#e8394a', 0.07, 0.05 + s * 0.065, 0.16, 0.35, 0.05, 0.03); kit.ball(g, '#ff8fa0', 0.03, 0.05, 0.16, 0.38); return g }
    const lure = tailOf(mound); lure.position.set(0.2, 0.05, 0.62); lure.scale.setScalar(1.15)
    const king = troll(mound, 1.45, '#86a35e', '#42602f'); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; kit.cone(king.body, '#e2b04a', 0.05, 0.17, 0.13 * Math.cos(a), 0.8, -0.02 + 0.12 * Math.sin(a), 5) } kit.disk(king.body, '#e2b04a', 0.17, 0.06, 0, 0.78, -0.02, 0.17, 12)
    const imps = [['#c09a72', '#6b4a2f'], ['#8fa8a6', '#47645e'], ['#c4ad5c', '#7a5a2a']].map(([a, b]) => troll(mound, 0.85, a, b))
    const peer = kit.person(mound, 0, 0, 0, { coat: '#d8453a', trousers: '#e6d9b8', hair: '#d8a94a', size: 1.6 }), badge = tailOf(peer.g)
    kit.cone(peer.head, '#b8322c', 0.085, 0.16, 0, 0.13, -0.02)
    badge.position.set(0, 0.2, -0.08); badge.rotation.y = Math.PI
    const lap = (g: T.Object3D, a: number, r = 1.18) => { g.position.set(Math.sin(a) * r * 1.05, 0, -0.1 + Math.cos(a) * r); g.rotation.y = a + Math.PI / 2 }
    secret('tail', mound, {
      seconds: 11,
      cues: [[0.2, () => sound.tune(KING, { bpm: 150, faster: 0.0125, voice: 'wood', vol: 0.24 })], [1.6, () => sound.hiss({ from: 300, to: 180, dur: 0.5, vol: 0.18 })], [3, () => { sound.glide(300, 900, { dur: 0.18, vol: 0.1 }); sparks.burst(mound.localToWorld(new T.Vector3(-0.7, 0.4, 1.2)), { n: 14, colors: ['#e8394a', '#ffd76a'], up: 1.3 }) }], [5, () => sound.glide(700, 250, { dur: 0.35, vol: 0.09, type: 'sawtooth' })], ...[8.6, 9.2, 9.8].map((s): Cue => [s, () => { sound.note(62, { voice: 'bell', dur: 1.4, vol: 0.2 }); sound.note(50, { voice: 'bell', dur: 1.4, vol: 0.14 }) }]), [8.7, () => { for (const d of [0, 0.12, 0.25]) sound.note(38, { voice: 'wood', vol: 0.25, delay: d }) }], [10.4, () => sound.note(34, { voice: 'wood', vol: 0.3 })]],
      play(t) {
        const open = hold(t, 1.4, 1.9, 10.1, 10.5), run = part(t, 5.2, 8.6), a0 = -0.6, spin = run * run * 0.45 + run * 0.55
        gate.position.y = -0.62 * open
        lure.visible = t <= 0 || t > 10.6 || t < 1.7
        peer.g.visible = t > 0
        const on = part(t, 0.1, 1.5), off = ramp(t, 9.6, 10.8)
        if (t < 5.2) { peer.g.position.set(lerp(-1.7, -0.65, on), 0.04 * Math.abs(Math.sin(t * 9)) * (on < 1 ? 1 : 0), lerp(1.2, 0.88, on)); peer.g.rotation.y = on < 1 ? 1.6 : lerp(1.3, 3.6, hold(t, 3.1, 3.5, 4.2, 4.5)) }
        else if (t < 8.6) lap(peer.g, a0 + spin * TAU * 2)
        else { lap(peer.g, a0); peer.g.position.x -= 1.05 * off; peer.g.position.y = 0.12 * Math.abs(Math.sin(t * 9)) * hold(t, 8.8, 9, 9.5, 9.7); peer.g.rotation.y = lerp(0, -1.5, ramp(t, 9.4, 9.8)) }
        peer.walk(t * (t < 5.2 ? 9 : 20), (on < 1 && t > 0) || (t > 5.2 && t < 8.6) || t > 9.6 ? 0.9 : 0)
        const no = hold(t, 4.4, 4.5, 5, 5.2); peer.head.rotation.y = 0.8 * no * Math.sin(t * 16)
        badge.visible = t > 3; badge.scale.setScalar(Math.max(0.01, 1.15 * pop(part(t, 3, 3.3)))); badge.rotation.z = 0.5 * Math.sin(t * 13) * hold(t, 3.2, 3.4, 11, 11.2)
        const cheer = hold(t, 8.8, 9, 9.5, 9.7); peer.armL.rotation.z = -2.7 * cheer; peer.armR.rotation.z = 2.7 * cheer
        const fall = ramp(t, 8.6, 8.95)
        ;[king, ...imps].forEach(({ g, body }, i) => {
          const s = 1.9 + i * 0.3, out = ramp(t, s, s + 0.7) * (1 - ramp(t, 9.6 + i * 0.1, 10.2 + i * 0.05)), dx = [0.35, 1, 1.15, -1.2][i], dz = [1, 0.7, 1.25, 1.35][i]
          g.visible = t > s && t < 10.3
          if (run > 0 && run < 1) { lap(g, a0 - 0.75 - i * 0.55 + spin * TAU * 2 + 0.75 * (1 - Math.min(1, run * 6)) * 0, 1.2) }
          else { const c = t >= 8.6, ang = a0 - 0.75 - i * 0.55; g.position.set(lerp(0, c ? Math.sin(ang) * 1.25 : dx, out), 0, lerp(0.4, c ? -0.1 + Math.cos(ang) * 1.2 : dz, out)); g.rotation.y = c ? ang + Math.PI / 2 : lerp(0, -0.8 + (i === 3 ? 1.6 : 0), out) }
          body.position.y = 0.12 * Math.abs(Math.sin(t * (run > 0 ? 17 : 8) + i)) * (1 - fall) * out; body.rotation.x = -1.35 * fall * (1 - ramp(t, 9.5, 9.8)); body.rotation.z = 0.18 * Math.sin(t * (run > 0 ? 17 : 8) + i) * (1 - fall)
        })
      },
      idle(t) { lure.rotation.y = 0.5 * Math.sin(t * 2.6) * (Math.sin(t * 0.7) > -0.2 ? 1 : 0.1); lure.rotation.x = -0.12 * Math.max(0, Math.sin(t * 5.2)) },
      focus: 0.25, look: [-0.1, 0.5, 0.3], photo: 6.9,
    })

    // ---------- the grave in the cliff ----------
    const cliff = kit.live(root, -6.45, G - 0.05, 3.95), rock = (c: string, x: number, y: number, z: number, r: number, ry: number, rz: number, a = 0) => { const m = kit.mesh(cliff, new T.IcosahedronGeometry(1, 1), c, x, y, z); m.scale.set(r, ry, rz); m.rotation.y = a }
    cliff.rotation.y = -1.3 // towards the evening sun
    rock('#6f706e', 0, 0.35, -0.25, 0.95, 1.05, 0.72, 0.4); rock('#7c7d79', -0.72, 0.1, -0.1, 0.55, 0.72, 0.55, 1); rock('#64655f', 0.75, 0.1, -0.2, 0.55, 0.85, 0.6, 2)
    kit.ball(cliff, '#6f9a50', 0.75, 0, 1.2, -0.35, 0.25, 0.5); kit.spruce(cliff, -0.35, -0.4, 0.8, 1.3); kit.spruce(cliff, 0.5, -0.35, 0.65, 1.15);
    kit.box(cliff, '#565752', 0.98, 0.86, 0.2, 0, 0.12, 0.42); kit.box(cliff, '#8d8e88', 0.82, 0.62, 0.06, 0, 0.24, 0.52); kit.box(cliff, '#75766f', 1.06, 0.13, 0.26, 0, 0.93, 0.44)
    kit.sign(cliff, 'EDVARD', 0.17, 0, 0.67, 0.556, { bg: '#8d8e88', ink: '#2f302d' }); kit.sign(cliff, 'NINA GRIEG', 0.13, 0, 0.45, 0.556, { bg: '#8d8e88', ink: '#2f302d' })
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) kit.cone(cliff, '#5f8a4c', 0.03, 0.24, s * (0.6 + k * 0.05), 0.1, 0.5, 5).rotation.z = -s * (0.2 + k * 0.22)
    const skiff = kit.live(cliff, 0, -0.1, 0), light = kit.live(cliff, 0, 0.62, 0.7), halo = kit.halo(light, '#ffc074', 2.6, 0, 0, 0, { strength: 0.75, always: true })
    kit.area(skiff, '#a8764a', [[-0.62, -0.2], [0.35, -0.22], [0.78, 0], [0.35, 0.22], [-0.62, 0.2]], { h: 0.17, soft: false, y: 0 }); kit.area(skiff, '#6b4630', [[-0.54, -0.14], [0.32, -0.16], [0.62, 0], [0.32, 0.16], [-0.54, 0.14]], { h: 0.02, soft: false, y: 0.16 })
    const fisher = edvard(skiff, -0.3, 0.1, 0, 1.35), frants = kit.person(skiff, 0.22, 0.02, 0, { coat: '#5f7a50', hair: '#6d4630', turn: -Math.PI / 2, size: 1.3 }); frants.legL.rotation.x = frants.legR.rotation.x = -1.4
    const line = kit.live(skiff, -0.3, 0.55, 0.12); kit.rod(line, '#c9a57c', [0, 0, 0], [-0.35, 0.35, 0.5], 0.012); kit.rod(line, '#e9e4d6', [-0.35, 0.35, 0.5], [-0.4, -0.5, 0.62], 0.005); kit.ball(line, '#e8394a', 0.035, -0.4, -0.5, 0.62)
    const oars = [-1, 1].map((s) => { const o = kit.live(skiff, 0.1, 0.2, s * 0.2); kit.rod(o, '#d8b98a', [0, 0, -s * 0.1], [0.05, -0.12, s * 0.62], 0.016); kit.ball(o, '#d8b98a', 0.06, 0.05, -0.13, s * 0.66, 0.015, 0.1); return o })
    act('grave', cliff, {
      seconds: 10,
      cues: [...[0.3, 1.1, 1.9].map((s): Cue => [s, () => sound.hiss({ from: 700, to: 350, dur: 0.5, vol: 0.07 })]), [3.1, () => sound.tune('62:1 66:1 69:2 74:3', { bpm: 90, voice: 'organ', vol: 0.09 })], [5.2, () => sound.tune('67:1 71:1 74:2 78:3', { bpm: 90, voice: 'organ', vol: 0.08 })], [7.2, () => sound.tune('62:4', { bpm: 90, voice: 'organ', vol: 0.1 })], ...[8, 8.8].map((s): Cue => [s, () => sound.hiss({ from: 700, to: 350, dur: 0.5, vol: 0.06 })])],
      play(t) {
        const come = ramp(t, 0.1, 2.7), go = ramp(t, 7.7, 9.8), sun = hold(t, 3, 4.6, 7.2, 9)
        skiff.visible = t > 0; skiff.position.set(lerp(lerp(-3.6, 0.1, come), 2.4, go), -0.1 + 0.02 * Math.sin(t * 2.2), lerp(3.1, 2.15, come) + 0.8 * go); skiff.rotation.set(0.03 * Math.sin(t * 1.7), lerp(0.2, 0, come) - 0.15 * go, 0)
        const row = hold(t, 0, 0.2, 2.4, 2.7) + hold(t, 7.7, 7.9, 9.8, 9.9); oars.forEach((o) => { o.rotation.y = 0.55 * row * Math.sin(t * 7.8); o.rotation.x = 0 }); frants.armL.rotation.x = frants.armR.rotation.x = -1 + 0.4 * row * Math.sin(t * 7.8)
        const stand = hold(t, 2.8, 3.4, 6.9, 7.5); fisher.g.position.y = lerp(0.02, 0.17, stand); fisher.legL.rotation.x = fisher.legR.rotation.x = -1.4 * (1 - stand); fisher.g.rotation.y = lerp(0, Math.PI, stand)
        const point = hold(t, 3.5, 4, 6.6, 7); fisher.armL.rotation.x = -1.75 * point; line.visible = stand < 0.5; frants.head.rotation.y = -1.1 * point; frants.g.rotation.y = -Math.PI / 2 - 0.5 * point
        light.visible = sun > 0.01; halo.scale.setScalar(Math.max(0.01, 2.8 * sun))
      },
      focus: 0.27, look: [0, 0.5, 0.9],
    })

    // ---------- Fantoft stave church ----------
    const church = kit.live(root, KIRK[0], ground(...KIRK) - 0.04, KIRK[1]), tar = '#5a3a28', dark = '#3b2a24', shingle = '#4a342a'
    church.rotation.y = -Math.PI / 2 // the door is in the west, as in most old churches
    kit.disk(church, '#8d8a82', 1.32, 0.16, 0, -0.08, 0, 1.25, 20)
    const tier = () => kit.live(church), gable = (p: T.Object3D, w: number, rise: number, d: number, y: number) => { kit.cut(p, shingle, [[-w / 2, 0], [w / 2, 0], [0, rise]], d, 0, y, 0); kit.cut(p, tar, [[-w * 0.36, 0.02], [w * 0.36, 0.02], [0, rise * 0.74]], d + 0.03, 0, y, 0) }
    const skirt = (p: T.Object3D, w: number, d: number, y: number, h: number, inner: number) => { const m = kit.mesh(p, new T.CylinderGeometry(inner / Math.SQRT2, 1 / Math.SQRT2, 1, 4).rotateY(Math.PI / 4).translate(0, 0.5, 0), shingle, 0, y, 0); m.scale.set(w, h, d) }
    const parts = [0, 1, 2, 3, 4, 5].map(tier)
    kit.box(parts[0], dark, 1.5, 0.42, 1.72, 0, 0.07, 0); for (let i = 0; i < 7; i++) { for (const s of [-1, 1]) { kit.box(parts[0], '#7a5238', 0.05, 0.42, 0.05, -0.72 + i * 0.24, 0.07, s * 0.87); kit.box(parts[0], '#7a5238', 0.05, 0.42, 0.05, s * 0.76, 0.07, -0.78 + i * 0.26) } } skirt(parts[0], 1.75, 1.98, 0.48, 0.26, 0.66)
    kit.box(parts[0], '#7a5238', 0.4, 0.5, 0.1, 0, 0.07, 0.88); kit.box(parts[0], '#1f1a20', 0.24, 0.36, 0.12, 0, 0.07, 0.89); gable(parts[0], 0.62, 0.42, 0.34, 0.55); parts[0].children[parts[0].children.length - 1].position.z = parts[0].children[parts[0].children.length - 2].position.z = 0.8
    kit.box(parts[1], tar, 0.98, 0.62, 1.16, 0, 0.68, 0); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) kit.box(parts[1], '#7a5238', 0.04, 0.6, 0.04, -0.44 + i * 0.22, 0.68, s * 0.585); kit.box(parts[1], kit.window, 0.12, 0.14, 1.2, 0, 0.98, 0)
    gable(parts[2], 1.3, 0.82, 1.38, 1.26)
    kit.box(parts[3], tar, 0.44, 0.42, 0.5, 0, 1.8, 0); skirt(parts[3], 0.66, 0.72, 2.16, 0.2, 0.62)
    kit.box(parts[4], tar, 0.28, 0.28, 0.32, 0, 2.32, 0); skirt(parts[4], 0.44, 0.48, 2.56, 0.62, 0.02); kit.rod(parts[4], '#e2b04a', [0, 3.1, 0], [0, 3.42, 0], 0.016); kit.rod(parts[4], '#e2b04a', [-0.08, 3.3, 0], [0.08, 3.3, 0], 0.014)
    for (const [y, z, s] of [[2.05, 0.68, 1], [2.05, -0.68, -1], [0.95, 0.96, 1]]) { kit.tube(parts[5], '#9a6a42', [[0, y - 0.05, z - 0.12 * s], [0, y + 0.16, z + 0.02 * s], [0, y + 0.32, z + 0.18 * s], [0, y + 0.27, z + 0.36 * s]], 0.055); kit.cone(parts[5], '#9a6a42', 0.065, 0.16, 0, y + 0.27, z + 0.33 * s, 6).rotation.x = s * 1.7; for (const q of [-1, 1]) kit.ball(parts[5], '#e2b04a', 0.018, q * 0.035, y + 0.33, z + 0.24 * s) }
    kit.box(church, '#a9a498', 0.1, 0.55, 0.08, -1.12, 0, 0.75); kit.box(church, '#a9a498', 0.32, 0.1, 0.08, -1.12, 0.33, 0.75)
    const ruin = kit.live(church); for (let i = 0; i < 12; i++) kit.box(ruin, i % 2 ? '#241f22' : '#332c2e', 0.09, 0.2 + 0.5 * dice(i, 3), 0.09, -0.66 + (i % 4) * 0.44, 0.05, -0.7 + Math.floor(i / 4) * 0.7).rotation.z = 0.3 * (dice(i, 5) - 0.5)
    const builders = [[-1.05, 1.2, '#d9742f'], [1.1, 1.05, '#3b7ea1'], [0, 1.5, '#e9b23b']].map(([x, z, c]) => { const p = kit.person(church, x as number, 0.05, z as number, { coat: c as string, hat: '#f4e6b0', size: 1.45 }); kit.rod(p.armR, '#8a5a3a', [0.03, -0.15, 0], [0.03, -0.15, 0.2], 0.018); kit.box(p.armR, '#55535c', 0.05, 0.12, 0.06, 0.03, -0.2, 0.2); return p })
    const lands = (i: number) => 3.7 + i * 0.75
    act('fantoft', church, {
      seconds: 10.5,
      cues: [[0.2, () => sound.tune('50:3 45:3', { bpm: 100, voice: 'organ', vol: 0.12 })], ...[0.4, 0.8, 1.2, 1.6].map((s): Cue => [s, () => sparks.burst(church.localToWorld(new T.Vector3(0, 1, 0)), { n: 22, colors: ['#6b6668', '#8d888a', '#4a4649'], up: 1.4, speed: 0.5, gravity: -0.5, life: 1.8, size: 0.16 })]), ...Array.from({ length: 18 }, (_, i): Cue => [2.8 + i * 0.3, () => sound.note(i % 3 ? 74 : 69, { voice: 'wood', dur: 0.08, vol: 0.12 })]), ...parts.map((_, i): Cue => [lands(i), () => { sound.note(40 + i * 3, { voice: 'wood', dur: 0.3, vol: 0.25 }); sparks.burst(church.localToWorld(new T.Vector3(0, 0.4 + i * 0.5, 0.6)), { n: 8, colors: ['#d8b98a', '#a8764a'], up: 0.9 }) }]), [8.2, () => { sound.tune('62:2 69:2 74:3', { bpm: 130, voice: 'bell', vol: 0.16 }) }]],
      play(t) {
        const gone = ramp(t, 0.3, 1.8)
        ruin.visible = t > 0.9 && t < 4.4
        parts.forEach((g, i) => { const k = part(t, lands(i) - 0.55, lands(i)), back = k > 0; g.visible = back || gone < 0.98; g.position.y = back ? 1.5 * (1 - k) * (1 - k) + 0.06 * hop(t, lands(i), lands(i) + 0.2) : 0; g.scale.set(1, back ? 1 : Math.max(0.01, 1 - gone), 1) })
        const work = hold(t, 2.6, 2.9, 8, 8.3), glad = hold(t, 8.3, 8.6, 9.6, 10)
        builders.forEach((b, i) => { const k = hold(t, 2.2, 2.8, 9.7, 10.4), dir = [-1, 1, 0][i]; b.g.visible = k > 0.01; b.g.position.set([-1.05, 1.1, 0.25][i] + dir * 0.9 * (1 - k), 0.05 + 0.1 * glad * Math.abs(Math.sin(t * 9 + i)), [1.2, 1.05, 1.45][i] + 0.6 * (1 - k)); b.g.rotation.y = lerp([2.4, -2.4, Math.PI][i], 0, glad); b.armR.rotation.x = -1.4 * work - 0.8 * work * Math.sin(t * 20.9 + i * 2); b.armL.rotation.z = -2.6 * glad; b.armR.rotation.z = 2.6 * glad })
      },
      focus: 0.33, look: [0, 1.3, 0.3],
    })

    // ---------- Gamlehaugen ----------
    const royal = kit.live(root, CASTLE[0], G, CASTLE[1]), pale = '#efe7d6', slate = '#59606c'
    royal.rotation.y = -Math.PI / 2 // the lawn runs west, down to the lake
    kit.area(royal, '#d8c9a8', [[-1.4, 0.6], [1.6, 0.6], [3.2, 0.5], [3.2, 1], [1.6, 1.25], [-1.2, 1.25]], { h: 0.02 })
    kit.block(royal, pale, 1.35, 1.15, 0.9, -0.2, 0, { floors: 2, roof: slate, bays: 3 }); kit.cut(royal, slate, [[-0.47, 0], [0.47, 0], [0, 0.45]], 1.38, -0.2, 1.2, 0).rotation.y = Math.PI / 2
    const step: [number, number][] = [[-0.34, 0], [0.34, 0], [0.34, 1.3], [0.23, 1.3], [0.23, 1.5], [0.12, 1.5], [0.12, 1.7], [-0.12, 1.7], [-0.12, 1.5], [-0.23, 1.5], [-0.23, 1.3], [-0.34, 1.3]]
    kit.cut(royal, pale, step, 0.3, -0.5, 0, 0.42); for (const y of [0.24, 0.78]) { kit.box(royal, '#fff8ec', 0.3, 0.32, 0.05, -0.5, y - 0.02, 0.56); kit.box(royal, kit.window, 0.23, 0.26, 0.07, -0.5, y, 0.56) }
    kit.box(royal, pale, 0.62, 2, 0.62, 0.62, 0, 0.18); for (const y of [0.32, 0.92, 1.5]) { kit.box(royal, '#fff8ec', 0.24, 0.34, 0.65, 0.62, y - 0.03, 0.18); kit.box(royal, kit.window, 0.17, 0.27, 0.68, 0.62, y, 0.18) } kit.box(royal, '#d8cfbb', 0.74, 0.1, 0.74, 0.62, 2, 0.18); for (const u of [-1, 1]) for (const v of [-1, 1]) { kit.disk(royal, pale, 0.09, 0.32, 0.62 + u * 0.32, 1.9, 0.18 + v * 0.32, 0.09, 10); kit.cone(royal, slate, 0.12, 0.26, 0.62 + u * 0.32, 2.22, 0.18 + v * 0.32, 10) } const tip = kit.cone(royal, slate, 0.4, 0.62, 0.62, 2.1, 0.18, 4); tip.rotation.y = Math.PI / 4
    kit.box(royal, '#7a3f35', 0.24, 0.42, 0.06, 0.05, 0, 0.47); kit.box(royal, '#c9c1b0', 0.42, 0.08, 0.3, 0.05, 0, 0.62)
    kit.rod(royal, '#f2efe8', [0.62, 2.65, 0.18], [0.62, 3.35, 0.18], 0.016)
    const standard = kit.live(royal, 0.62, 2.7, 0.18); kit.box(standard, '#c4202f', 0.62, 0.4, 0.02, 0.33, 0, 0); kit.ball(standard, '#ffd24a', 0.09, 0.33, 0.21, 0, 0.11, 0.03); kit.ball(standard, '#ffd24a', 0.05, 0.42, 0.31, 0, 0.05, 0.03); kit.rod(standard, '#ffd24a', [0.26, 0.2, 0], [0.18, 0.33, 0], 0.02)
    // The bathing jetty, open to everybody.
    kit.box(royal, '#a8825c', 0.5, 0.07, 1.4, -0.4, 0.02, 3.35); for (const z of [3.1, 3.85]) for (const s of [-1, 1]) kit.rod(royal, '#7a5a42', [-0.4 + s * 0.22, -0.2, z], [-0.4 + s * 0.22, 0.1, z], 0.03)
    const limo = kit.car(royal, '#23222c', 0, 0.02, 0.95); limo.scale.setScalar(1.5); kit.flag(limo, 0.18, 0.12, 0.09, { h: 0.3 }).scale.setScalar(0.6)
    const majesty = kit.person(royal, 0.05, 0.08, 0.7, { coat: '#26324e', trousers: '#26324e', hair: '#d8d2c6', size: 1.35 })
    const bathers = [['#f0c09a', '#3b7ea1', '#e0b04a'], ['#a8714a', '#e9b23b', '#2b2024'], ['#e8b58c', '#d8453a', '#a8562e']].map(([skin, suit, hair]) => { const p = kit.person(royal, 0, 0, 0, { coat: suit, trousers: skin, skin, hair, size: 1.2 }), r = kit.live(p.g, 0, 0.16, 0); kit.ring(r, '#ff9a4a', 0.13, 0.045).rotation.x = Math.PI / 2; return p })
    const jumpAt = (i: number) => 4.2 + i * 0.8
    act('gamlehaugen', royal, {
      seconds: 10,
      cues: [[0.2, () => sound.glide(90, 130, { dur: 1.7, vol: 0.09, type: 'sawtooth' })], [2.4, () => sound.tune('67 72 76 79:2', { bpm: 260, voice: 'brass', vol: 0.09 })], [3.4, () => sound.tune('76 79 76 79', { bpm: 420, voice: 'wood', vol: 0.12 })], ...[0, 1, 2].map((i): Cue => [jumpAt(i) + 0.7, () => { sound.hiss({ from: 2400, to: 400, dur: 0.6, vol: 0.2 }); sparks.burst(royal.localToWorld(new T.Vector3(-0.65 + i * 0.28, 0, 4.5)), { n: 34, colors: ['#ffffff', '#bfe6ea', '#8dc3c4'], up: 2.6, speed: 1.2 }) }]), [7.2, () => { sound.tune('72 76 79 84:2', { bpm: 300, voice: 'glass' }) }]],
      play(t) {
        const car = ramp(t, 0.1, 2.1), away = ramp(t, 8.6, 9.9)
        limo.visible = t > 0; limo.position.set(lerp(2.6, 0.75, car) + 2 * away, 0.02, 0.95); limo.rotation.y = away > 0 ? 0 : Math.PI
        const up = ramp(t, 2.3, 3.3) * (1 - ramp(t, 8.8, 9.7)); standard.visible = up > 0.01; standard.position.y = lerp(2.35, 2.92, up); standard.scale.setScalar(Math.max(0.01, up)); standard.rotation.y = 0.18 * Math.sin(t * 6)
        majesty.g.visible = t > 2.2 && t < 8.9; const step2 = ramp(t, 2.4, 3.2); majesty.g.position.set(lerp(0.75, -0.05, step2), 0.05, lerp(0.95, 1.3, step2)); majesty.g.rotation.y = step2 < 1 ? -1.2 : 0.1; majesty.walk(t * 10, step2 < 1 ? 0.6 : 0)
        const wave = hold(t, 3.3, 3.6, 8.2, 8.6); majesty.armR.rotation.z = 2.5 * wave + 0.3 * wave * Math.sin(t * 10); majesty.head.rotation.x = 0.15 * wave
        bathers.forEach((p, i) => {
          const s = jumpAt(i), run = part(t, s - 1, s), air = part(t, s, s + 0.7), swim = part(t, s + 1.1, s + 1.7) * (1 - ramp(t, 8.8, 9.6))
          p.g.visible = (t > s - 1 && air < 1) || swim > 0.02
          if (air < 1) { p.g.position.set(lerp(-1.6, -0.4, run) + air * (i * 0.28 - 0.25), 0.12 * (run < 1 ? 1 : 1 - air) + 1.7 * air * (1 - air) * 2 - 0.3 * air, lerp(1.6, 3.9, run) + air * 0.65); p.g.rotation.set(0, run < 0.4 ? 0.8 : 0, 0); p.walk(t * 16, run < 1 ? 0.9 : 0); p.armL.rotation.z = -2.6 * (air > 0 ? 1 : 0); p.armR.rotation.z = -p.armL.rotation.z; if (air > 0) { p.legL.rotation.x = p.legR.rotation.x = -1.4; p.g.rotation.x = -0.3 * air } }
          else { p.g.position.set(-0.85 + i * 0.5, -0.42 + 0.05 * Math.sin(t * 4 + i) - 0.3 * (1 - swim), 4.6 + 0.15 * (i % 2)); p.g.rotation.set(0, Math.PI * 0.9, 0); p.armR.rotation.z = 2.5 + 0.4 * Math.sin(t * 9 + i); p.armL.rotation.z = 0 }
        })
      },
      focus: 0.35, look: [-0.2, 1.2, 1.7],
    })

    // ---------- next stop: Paradise ----------
    // The line comes from Nesttun in the south-east and goes north. `beside` counts along the track (north is plus) and out to the lake side.
    const find = (ok: (v: T.Vector3) => number) => { let best = 0, d = Infinity; for (let i = 0; i <= 400; i++) { const e = ok(rail.getPointAt(i / 400)); if (e < d) { d = e; best = i / 400 } } return best }
    const TOP = find((v) => (v.z < 0 ? Math.abs(Math.hypot(v.x, v.z) - (R - 0.15)) : 99)), END = find((v) => (v.z > 0 ? Math.abs(Math.hypot(v.x, v.z) - (R - 0.15)) : 99)), long = rail.getLength()
    const HOP = find((v) => Math.hypot(v.x - 8, v.z + 5.4)), PAR = find((v) => Math.hypot(v.x - 4.6, v.z + 9.6))
    const beside = (u: number, along: number, out: number): P2 => { const v = rail.getPointAt(u - along / long), d = rail.getTangentAt(u - along / long); return [v.x - d.z * out, v.z + d.x * out] }
    for (const o of [-0.12, 0.12]) kit.path(root, '#6d6a70', Array.from({ length: 22 }, (_, i) => { const v = rail.getPointAt(TOP + ((END - TOP) * i) / 21), d = rail.getTangentAt(TOP + ((END - TOP) * i) / 21); return [v.x - d.z * o, v.z + d.x * o] as P2 }), 0.05, { y: G + 0.055 })
    kit.path(root, '#b5aa98', Array.from({ length: 16 }, (_, i) => { const v = rail.getPointAt(TOP + ((END - TOP) * i) / 15); return [v.x, v.z] as P2 }), 0.55, { y: G + 0.03 })
    const stop = (x: number, z: number, turn: number, text: string) => { const g = kit.group(root, x, G, z); g.rotation.y = turn; kit.box(g, '#cfc8ba', 1.15, 0.09, 0.36); kit.box(g, '#4a5560', 0.5, 0.04, 0.32, -0.3, 0.72, 0); for (const s of [-0.5, -0.1]) kit.rod(g, '#4a5560', [s, 0.08, -0.1], [s, 0.72, -0.1], 0.018); for (const s of [0.18, 0.44]) kit.rod(g, '#4a5560', [s, 0.08, 0], [s, 0.9, 0], 0.016); kit.sign(g, text, 0.28, 0.31, 1.04, 0.03, { bg: '#24507a', ink: '#ffffff', font: '700 84px Arial, sans-serif' }); kit.box(g, '#24507a', 0.28 * (0.7 + text.length * 0.5) + 0.05, 0.32, 0.03, 0.31, 0.88, 0) }
    for (const [u, text] of [[HOP, 'HOP'], [PAR, 'PARADIS']] as const) { const [x, z] = beside(u, 0, 0.62), d = rail.getTangentAt(u); stop(x, z, Math.atan2(-d.z, d.x), text) }
    const line1 = kit.live(root, 0, G + 0.06, 0), cars = [0, 1].map((i) => { return vehicles.railcar(kit, kit.live(line1), 'bybanen', { len: 1, h: 0.42, w: 0.36, nose: i ? -1 : 1 }) })
    hear(cars[0], 'tram')
    const hoppers = ['#d8573c', '#e9b23b', '#3b7ea1'].map((c, i) => { const p = kit.person(line1, 0, 0, 0, { coat: c, hair: ['#6d4630', '#e0b04a', '#2b2024'][i], size: 1.35 }), a = kit.live(p.g); kit.ring(a, '#ffe08a', 0.085, 0.014, 0, 0.6, 0).rotation.x = Math.PI / 2; for (const s of [-1, 1]) { const w = kit.ball(a, '#ffffff', 0.12, s * 0.16, 0.32, -0.08, 0.075, 0.03); w.rotation.z = s * 0.6 } return { p, a } })
    const clouds = Array.from({ length: 7 }, (_, i) => { const [x, z] = beside(PAR, -1.1 + i * 0.36, 0.75 + 0.28 * (i % 2)), c = kit.live(line1, x, -0.02, z); kit.ball(c, '#ffffff', 0.24, 0, 0, 0, 0.17, 0.2); kit.ball(c, '#fdf3e6', 0.16, 0.17, 0.02, 0.05, 0.12, 0.14); return c })
    const heaven = beside(PAR, 0, 0.8), beam = kit.live(line1, heaven[0], 0.7, heaven[1]), ray = kit.halo(beam, '#ffe9a8', 3.2, 0, 0, 0, { strength: 0.6, always: true })
    const ride = (k: number) => cars.forEach((c, i) => { const u = k + (i ? 0.5 : -0.5) / long, v = rail.getPointAt(Math.min(1, Math.max(0, u))), d = rail.getTangentAt(Math.min(1, Math.max(0, u))); c.position.set(v.x, 0, v.z); c.rotation.y = Math.atan2(d.z, -d.x) })
    secret('paradis', line1, {
      seconds: 10,
      cues: [[0.2, () => sound.tune(WEDDING.split(' ').slice(0, 11).join(' '), { bpm: 190, voice: 'glass', vol: 0.14 })], ...[0, 1, 2].map((i): Cue => [2 + i * 0.35, () => sound.glide(320 + i * 90, 720 + i * 120, { dur: 0.2, vol: 0.08 })]), [3.4, () => sound.tune('79 76', { bpm: 260, voice: 'bell' })], [3.7, () => sound.glide(120, 260, { dur: 1.4, vol: 0.06, type: 'triangle' })], [5.2, () => { for (let i = 0; i < 15; i++) sound.note([60, 64, 67, 71, 74][i % 5] + 12 * Math.floor(i / 5), { delay: i * 0.06, voice: 'glass', dur: 0.7, vol: 0.09 }) }], [6.4, () => sound.tune('72:2 77:2 76:3', { bpm: 150, voice: 'organ', vol: 0.12 })], [6.3, () => sparks.burst([heaven[0], 1.2, heaven[1]], { n: 26, colors: ['#ffe08a', '#ffffff'], up: 1.4, speed: 0.7, gravity: 0.2, life: 1.6 })]],
      play(t) {
        const k = lerp(HOP, PAR, ramp(t, 3.5, 5.3)); ride(lerp(k, HOP, ramp(t, 8.5, 9.8)))
        hoppers.forEach(({ p, a }, i) => {
          const s = 2 + i * 0.35, board = part(t, s, s + 0.5), leave = ramp(t, 5.7 + i * 0.25, 6.3 + i * 0.25), away = ramp(t, 8.2, 9.6)
          p.g.visible = t > 0 && (board < 1 || (leave > 0 && away < 0.98)); a.visible = leave > 0
          if (board < 1) { const w = 0.16 * Math.abs(Math.sin(t * 7 + i)) * (1 - Math.min(1, board * 9)); const [x, z] = beside(HOP, 0.45 - i * 0.42, lerp(0.68, 0, board)); p.g.position.set(x, 0.04 + w + 1.1 * hop(t, s, s + 0.5), z); p.g.rotation.y = -0.7 + board * 2.6; p.armL.rotation.z = -2 * board; p.armR.rotation.z = 2 * board; p.g.scale.setScalar(1.35) }
          else { const [x, z] = beside(PAR, 0.55 - i * 0.55, lerp(0.2, 1.05, leave)); p.g.position.set(x, 0.06 + 0.2 * leave + 0.07 * Math.sin(t * 3.2 + i) + 1.6 * away, z); p.g.rotation.y = -0.7; p.armL.rotation.z = -0.9 - 0.7 * Math.sin(t * 9 + i); p.armR.rotation.z = -p.armL.rotation.z; p.g.scale.setScalar(Math.max(0.01, 1.35 * leave * (1 - away))) }
        })
        clouds.forEach((c, i) => { const q = pop(part(t, 5.1 + i * 0.07, 5.5 + i * 0.07)) * (1 - ramp(t, 8.4, 9.3)); c.visible = t > 5.1 && q > 0.02; c.scale.setScalar(Math.max(0.01, q)) })
        const b = hold(t, 5.2, 5.9, 8.2, 9); beam.visible = b > 0.01; ray.scale.setScalar(Math.max(0.01, 3.4 * b))
      },
      idle(t) { ride(HOP - (1 - Math.cos(t * 0.35)) / long) },
      focus: 0.34, look: [5.7, 0.5, -7.2], photo: 7,
    })

    // ---------- Ole Bull's island ----------
    // Really 12 km away. It lies due south, so that is where it stands.
    const isle = kit.live(root, -0.8, 0, 12.6); isle.rotation.y = -0.6
    kit.disk(isle, '#9a9488', 1.72, 0.1, 0, -0.02, 0, 1.66, 26); kit.disk(isle, '#7fa858', 1.6, 0.17, 0, 0, 0, 1.52, 26)
    for (const [x, z, h] of [[-1.2, -0.4, 1], [-0.9, -1, 1.1], [1.1, -0.8, 0.9], [-1.3, 0.3, 0.8], [0.2, -1.3, 1]]) kit.spruce(isle, x, z, h, 0.13)
    const pal = '#dfc08c', carve = '#a86f42'
    kit.box(isle, '#a39c90', 1.75, 0.1, 0.95, 0, 0.15, 0); kit.box(isle, pal, 1.55, 0.72, 0.8, 0, 0.23, 0); kit.box(isle, carve, 1.66, 0.05, 0.9, 0, 0.93, 0)
    kit.cut(isle, '#7a5a4a', [[-0.5, 0], [0.5, 0], [0, 0.36]], 1.7, 0, 0.97, 0).rotation.y = Math.PI / 2
    for (const s of [-1, 1]) for (const x of [0.36, 0.63]) { kit.box(isle, '#fff6e0', 0.17, 0.4, 0.04, s * x, 0.38, 0.4); kit.box(isle, kit.window, 0.12, 0.32, 0.06, s * x, 0.4, 0.4); const a = kit.ball(isle, '#fff6e0', 0.085, s * x, 0.78, 0.4, 0.085, 0.02); a.position.z = 0.4 }
    kit.box(isle, pal, 0.52, 1.35, 0.5, 0, 0.23, 0.28); kit.box(isle, carve, 0.6, 0.05, 0.58, 0, 1.55, 0.28); kit.box(isle, '#fff6e0', 0.24, 0.42, 0.04, 0, 1.02, 0.53); kit.box(isle, kit.window, 0.18, 0.36, 0.06, 0, 1.05, 0.53); kit.box(isle, '#7a3f35', 0.2, 0.4, 0.06, 0, 0.23, 0.53)
    const onion: [number, number][] = [[0, 0], [0.17, 0], [0.27, 0.1], [0.29, 0.2], [0.22, 0.33], [0.1, 0.43], [0.035, 0.55], [0, 0.72]]
    const dome = kit.live(isle, 0, 1.6, 0.28); kit.lathe(dome, '#5f8f8a', onion); kit.rod(dome, '#e2b04a', [0, 0.7, 0], [0, 0.92, 0], 0.014); kit.ball(dome, '#e2b04a', 0.035, 0, 0.92, 0)
    kit.box(isle, carve, 1.3, 0.05, 0.4, 0, 0.23, 0.68)
    for (const s of [-1, 1]) for (const x of [0.28, 0.6]) { kit.rod(isle, '#fff6e0', [s * x, 0.27, 0.84], [s * x, 0.85, 0.84], 0.03); for (let k = 0; k < 5; k++) kit.ring(isle, carve, 0.034, 0.012, s * x, 0.33 + k * 0.11, 0.84).rotation.set(Math.PI / 2 + 0.5, 0, 0) } for (const s of [-1, 1]) kit.box(isle, '#7a5a4a', 0.46, 0.05, 0.42, s * 0.44, 0.85, 0.68)
    const extras = ([[-0.65, 0.95, 0.15, 0.85, '#d8708a'], [0.65, 0.95, 0.15, 0.85, '#e2b04a'], [-0.44, 0.9, 0.7, 0.62, '#7f6fc0'], [0.44, 0.9, 0.7, 0.62, '#4fa3b8'], [-0.98, 0.17, 0.42, 1.05, '#e2783c'], [0.98, 0.17, 0.42, 1.05, '#6fae5a']] as const).map(([x, y, z, s, c]) => { const g = kit.live(isle, x, y, z); kit.disk(g, pal, 0.15, 0.55, 0, 0, 0, 0.13, 12); kit.disk(g, carve, 0.2, 0.05, 0, 0.55, 0, 0.2, 12); const o = kit.lathe(g, c, onion, 0, 0.59, 0, 14); o.scale.setScalar(0.85); kit.ball(g, '#ffe9a8', 0.035, 0, 1.2, 0); return { g, s } })
    const bull = kit.person(isle, 0.12, 0.17, 1.2, { coat: '#2f2a3a', trousers: '#2f2a3a', hair: '#efeae0', size: 1.4 }), bowArm = kit.live(bull.armR, 0.03, -0.15, 0.02)
    kit.ball(bull.head, '#efeae0', 0.1, 0, 0.06, -0.05, 0.1, 0.07); kit.ball(bull.g, '#b0642a', 0.075, -0.12, 0.34, 0.12, 0.03, 0.09); kit.rod(bull.g, '#7a3f1c', [-0.14, 0.34, 0.18], [-0.2, 0.34, 0.33], 0.014); kit.rod(bowArm, '#fff3d0', [0, 0, -0.05], [-0.3, 0.06, 0.1], 0.011)
    const ferry = kit.boat(isle, 0, 0, { color: '#c8553d', len: 1.15, cabin: '' }), callers = ['#3b7ea1', '#e9b23b'].map((c, i) => kit.person(ferry, -0.25 + i * 0.42, 0.06, 0, { coat: c, hair: i ? '#2b2024' : '#e0b04a', size: 1.2 }))
    const strokes = [1.3, 2.2, 3.1, 4, 4.9, 5.8]
    act('lysoen', isle, {
      seconds: 10,
      cues: [[0.4, () => sound.tune('74:.5 76:.5 77:.5 80:.5 81:1.4 80:.3 81:.3 80:.5 77:.5 76:.5 74:1 69:.5 74:.5 76:.5 77:.5 80:.5 81:.5 82:.5 81:1 80:.5 77:.5 76:.3 77:.3 76:.4 73:.5 74:2 81:.5 86:2', { bpm: 210, voice: 'brass', vol: 0.06 })], ...strokes.map((s, i): Cue => [s, () => { sound.glide(300 + i * 70, 760 + i * 110, { dur: 0.2, vol: 0.08 }); sparks.burst(isle.localToWorld(new T.Vector3(extras[i].g.position.x, extras[i].g.position.y + 0.8, extras[i].g.position.z)), { n: 12, colors: ['#ffe9a8', '#ffffff', '#e2b04a'], up: 1.4 }) }]), [6.8, () => { sound.tune('62 66 69 74 78 81:3', { bpm: 420, voice: 'glass', vol: 0.13 }); for (const x of [-0.7, 0, 0.7]) sparks.burst(isle.localToWorld(new T.Vector3(x, 3, 0)), { n: 26, colors: ['#ffd24a', '#e8506a', '#4fa3b8', '#ffffff'], up: 1.8 }) }], [7.3, () => applause()]],
      play(t) {
        const play = hold(t, 0.2, 0.5, 6.8, 7.1), bow2 = hold(t, 7.3, 7.7, 8.3, 8.7)
        bull.armL.rotation.set(-1.45 * play, 0, 0); bull.armR.rotation.set(-1.3 * play + 0.4 * play * Math.sin(t * 13), 0, -0.5 * play); bull.head.rotation.z = 0.28 * play; bull.g.rotation.x = 0.7 * bow2; bull.g.rotation.z = 0.08 * play * Math.sin(t * 6.5)
        extras.forEach(({ g, s }, i) => { const k = pop(part(t, strokes[i], strokes[i] + 0.35)) * (1 - ramp(t, 8.9 + i * 0.08, 9.3 + i * 0.08)); g.visible = t > strokes[i] && k > 0.01; g.scale.set(s * Math.max(0.01, k), s * Math.max(0.01, k), s * Math.max(0.01, k)) })
        const grow = hold(t, 6.6, 6.9, 8.8, 9.4); dome.scale.setScalar(1 + 0.45 * grow + 0.06 * play * Math.sin(t * 13)); dome.rotation.y = t * 1.5 * play
        const come = ramp(t, 0.3, 4.4), go = ramp(t, 8.6, 9.9); ferry.visible = t > 0; ferry.position.set(lerp(3.4, 1.35, come) + 1.9 * go, 0.02 + 0.03 * Math.sin(t * 3), lerp(1.6, 1.75, come) - 0.3 * go); ferry.rotation.y = lerp(Math.PI, Math.PI, 1)
        callers.forEach((p, i) => { const wow = hold(t, 4.6, 5, 8.4, 8.8); p.g.rotation.y = lerp(-Math.PI / 2, -Math.PI * 0.75, 0) + Math.PI; p.armL.rotation.z = -2.7 * wow; p.armR.rotation.z = 2.7 * wow; p.g.position.y = 0.06 + 0.12 * wow * Math.abs(Math.sin(t * 8 + i * 1.5)); p.g.rotation.y = lerp(-Math.PI / 2 + Math.PI, Math.PI / 2 + 0.4, 0) + 0.9 * wow })
      },
      focus: 0.29, look: [0.2, 0.8, 0.6], photo: 6.6,
    })

    // ---------- the wrong sunrise ----------
    const theatre = kit.live(root, -7.9, 0.1, 9.1), gold = '#d9a53c', red = '#a8283a'
    theatre.rotation.y = -0.7 // on the skerry off the headland
    for (const [x, z, r] of [[-0.4, 0.1, 0.8], [0.6, 0, 0.75], [0.1, 0.4, 0.7]]) kit.ball(theatre, '#7c7d79', r, x, -0.15, z, 0.2, r * 0.8)
    kit.box(theatre, '#6b4630', 2.3, 0.14, 1, 0, 0, 0); kit.box(theatre, gold, 2.34, 0.05, 0.06, 0, 0.1, 0.5)
    kit.box(theatre, kit.lit('#2a3560'), 2.06, 1.26, 0.03, 0, 0.14, -0.42)
    const dawn = kit.live(theatre, 0, 0.14, -0.4); kit.box(dawn, kit.lit('#ffb36b'), 2.04, 1.26, 0.02)
    for (const s of [-1, 1]) { kit.box(theatre, gold, 0.17, 1.62, 0.2, s * 1.08, 0.12, 0.4); kit.ball(theatre, gold, 0.12, s * 1.08, 1.82, 0.4) } kit.box(theatre, gold, 2.34, 0.2, 0.2, 0, 1.62, 0.4); kit.cut(theatre, gold, [[-0.7, 0], [0.7, 0], [0.4, 0.22], [0, 0.32], [-0.4, 0.22]], 0.16, 0, 1.8, 0.4); kit.sign(theatre, 'MORNING', 0.17, 0, 1.73, 0.51, { bg: '#7a1f2b', ink: '#ffe2a0' })
    for (let i = 0; i < 6; i++) kit.ball(theatre, kit.glow('#ffd58a', '#fff3d6'), 0.045, -0.85 + i * 0.34, 0.18, 0.5); kit.halo(theatre, '#ffb85c', 2.2, 0, 0.5, 0.6, { strength: 0.4 })
    const curtains = [-1, 1].map((s) => { const c = kit.live(theatre, s * 1, 0.14, 0.36); for (let i = 0; i < 6; i++) kit.disk(c, i % 2 ? red : '#8f1f30', 0.1, 1.48, -s * (0.08 + i * 0.165), 0, 0, 0.1, 8); return c })
    const sun = kit.live(theatre, 0.35, 0, -0.36); kit.disk(sun, kit.lit('#fff0a8'), 0.27, 0.02, 0, 0, 0, 0.27, 28).rotation.x = Math.PI / 2; const glare = kit.halo(sun, '#ffd27a', 1.6, 0, 0, 0.05, { strength: 0.6, always: true }); glare.position.z = 0.06
    const flat = (z: number, c: string, pts: [number, number][]) => { const g = kit.live(theatre, 0, 0.14, z); kit.cut(g, kit.lit(c), pts, 0.03); return g }
    const fjord = [flat(-0.3, '#4f6f9a', [[-1, 0], [1, 0], [1, 0.95], [0.78, 0.72], [0.5, 0.3], [0.2, 0.22], [-0.15, 0.3], [-0.5, 0.86], [-0.72, 0.7], [-1, 1]]), flat(-0.2, '#2f4f78', [[-1, 0], [1, 0], [1, 0.6], [0.75, 0.44], [0.5, 0.12], [-0.1, 0.1], [-0.42, 0.42], [-0.7, 0.55], [-1, 0.42]]), flat(-0.1, '#7fc0c8', [[-0.95, 0], [0.95, 0], [0.7, 0.12], [-0.7, 0.12]])]
    kit.cut(fjord[0], kit.lit('#ffffff'), [[-0.6, 0.78], [-0.5, 0.86], [-0.4, 0.68], [-0.5, 0.72]], 0.04); kit.cut(fjord[0], kit.lit('#ffffff'), [[0.82, 0.77], [1, 0.95], [1, 0.8], [0.9, 0.74]], 0.04)
    const desert = flat(-0.18, '#e09a4a', [[-1, 0], [1, 0], [1, 0.24], [0.6, 0.38], [0.2, 0.2], [-0.3, 0.3], [-0.7, 0.42], [-1, 0.3]]); kit.cut(desert, kit.lit('#f2bd6a'), [[-1, 0], [1, 0], [1, 0.12], [0.4, 0.2], [-0.2, 0.1], [-1, 0.2]], 0.03, 0, 0, 0.06)
    const palm = kit.live(theatre, -0.3, 0.14, 0.05); kit.tube(palm, kit.lit('#7a4f30'), [[0, 0, 0], [0.05, 0.3, 0], [0.02, 0.46, 0], [0.09, 0.62, 0]], 0.05); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.3; kit.tube(palm, kit.lit(i % 2 ? '#3f8a4a' : '#56a55a'), [[0.09, 0.62, 0], [0.09 + 0.22 * Math.cos(a), 0.74, 0.16 * Math.sin(a)], [0.09 + 0.45 * Math.cos(a), 0.55, 0.3 * Math.sin(a)]], 0.035) }
    const stuck = kit.live(palm, 0.08, 0.66, 0.1), tint = kit.lit
    kit.cone(stuck, tint('#e8483a'), 0.12, 0.27, 0, 0, 0); kit.ball(stuck, tint('#ffd3ad'), 0.1, 0, 0.33, 0); kit.ball(stuck, tint('#b8322c'), 0.105, 0, 0.38, -0.02, 0.075); kit.cone(stuck, tint('#b8322c'), 0.07, 0.14, 0, 0.42, -0.02)
    for (const s of [-1, 1]) { kit.ball(stuck, tint('#2b2024'), 0.016, s * 0.04, 0.34, 0.092); kit.rod(stuck, tint('#fff0cf'), [s * 0.05, 0.03, 0.03], [s * 0.08, -0.03, 0.2], 0.035) }
    const swats = [-1, 1].map((s) => { const a = kit.live(stuck, s * 0.08, 0.2, 0.02); kit.rod(a, tint('#e8483a'), [0, 0, 0], [s * 0.17, 0, 0.03], 0.03); kit.ball(a, tint('#ffd3ad'), 0.035, s * 0.18, 0, 0.03); if (s > 0) kit.rod(a, tint('#4fa35a'), [0.18, 0, 0.03], [0.45, 0.06, 0.06], 0.022); return a })
    const monkeys = [-0.78, 0.35, 0.72].map((x, i) => { const g = kit.live(theatre, x, 0.14, 0.12), c = tint('#8f5830'), f = tint('#ffd9ab'); kit.ball(g, c, 0.1, 0, 0.12, 0, 0.12, 0.09); kit.ball(g, c, 0.09, 0, 0.3, 0.01); kit.ball(g, f, 0.062, 0, 0.285, 0.05, 0.055, 0.05); for (const s of [-1, 1]) { kit.ball(g, f, 0.036, s * 0.09, 0.31, 0); kit.ball(g, tint('#241d2b'), 0.014, s * 0.025, 0.305, 0.095); kit.rod(g, c, [s * 0.08, 0.18, 0.02], [s * 0.17, 0.32, 0.05], 0.022) } kit.tube(g, c, [[0, 0.05, -0.07], [0.12, 0.06, -0.12], [0.18, 0.2, -0.1]], 0.016); return { g, x, i } })
    const fruit = Array.from({ length: 9 }, (_, i) => { const g = kit.live(theatre); kit.ball(g, kit.lit(i % 2 ? '#ff8a3a' : '#ffd24a'), 0.055); return g })
    const throwAt = (i: number) => 5.9 + i * 0.38
    secret('morning', theatre, {
      seconds: 11.5, when: 'night', otherwise: 'The poster says: “Morning. The curtain rises before sunrise.” It is much too late for that now.',
      cues: [[0.2, () => sound.hiss({ from: 700, to: 1500, dur: 0.8, vol: 0.08 })], [0.7, () => sound.tune(MORNING, { bpm: 208, voice: 'glass', vol: 0.16 })], [0.7, () => sound.tune('52:6 52:6 52:6 52:8', { bpm: 208, voice: 'organ', vol: 0.06 })], [4.5, () => { for (const d of [0, 0.15, 0.3]) sound.note(40, { voice: 'wood', delay: d, vol: 0.24 }) }], ...fruit.map((_, i): Cue => [throwAt(i) + 0.4, () => sound.note(76 - (i % 3) * 5, { voice: 'wood', dur: 0.08, vol: 0.2 })]), ...[5.5, 6.7, 8].map((s): Cue => [s, () => { for (let i = 0; i < 4; i++) sound.glide(700 + i * 60, 1300, { delay: i * 0.12, dur: 0.09, vol: 0.05, type: 'triangle' }) }]), [9.7, () => applause()]],
      play(t) {
        const open = ramp(t, 0.2, 1.1) * (1 - ramp(t, 10.3, 11.1)), rise = ramp(t, 0.9, 4), flip = ramp(t, 4.5, 5)
        curtains.forEach((c) => (c.scale.x = 1 - 0.88 * open))
        dawn.scale.y = Math.max(0.01, rise); dawn.visible = rise > 0.01
        sun.visible = t > 0.9 && t < 11; sun.position.y = lerp(0.1, 1.08, rise); sun.position.x = 0.35 + 0.15 * flip
        fjord.forEach((g, i) => { const f = ramp(t, 4.4 + i * 0.14, 4.8 + i * 0.14) * (1 - ramp(t, 11, 11.2)); g.rotation.x = 1.5 * f; g.visible = f < 0.95 })
        const show = pop(part(t, 4.9, 5.3)); desert.visible = palm.visible = t > 4.9 && t < 11.1; desert.scale.y = palm.scale.y = Math.max(0.01, show); palm.rotation.z = 0.06 * Math.sin(t * 13) * hold(t, 5.8, 6, 9.3, 9.6)
        swats[1].rotation.z = 0.3 + 0.9 * Math.sin(t * 14); swats[0].rotation.z = -0.4 - 0.6 * Math.sin(t * 11); stuck.rotation.y = 0.5 * Math.sin(t * 6)
        monkeys.forEach(({ g, x, i }) => { const k = pop(part(t, 5.2 + i * 0.15, 5.5 + i * 0.15)); g.visible = t > 5.2 && t < 11.1; g.scale.setScalar(Math.max(0.01, 1.3 * k)); g.position.set(x, 0.14 + 0.13 * Math.abs(Math.sin(t * 8 + i * 2)), 0.14); g.rotation.y = -Math.sign(x + 0.3) * 0.7; g.rotation.z = 0.2 * Math.sin(t * 8 + i) })
        fruit.forEach((g, i) => { const m = monkeys[i % 3].x, k = part(t, throwAt(i), throwAt(i) + 0.4), f = part(t, throwAt(i) + 0.4, throwAt(i) + 0.8); g.visible = k > 0 && f < 1; g.position.set(lerp(m, -0.2, k) + 0.3 * f * (i % 2 ? 1 : -1), lerp(0.5, 1.02, k) + 0.35 * k * (1 - k) * 2 - 0.85 * f * f, 0.22) })
      },
      focus: 0.22, look: [0, 1.45, 0.3], photo: 7.4,
    })

    // ---------- the walk to the last train ----------
    const walkers = kit.live(root), her = lady(walkers, 0, 0, 0, '#b58fd0', '#8a6a4a', 1.3), him = edvard(walkers, 0, 0, 0, 1.35, '#d8d2c6', '#7f8fb8')
    kit.ball(her.head, '#3f3358', 0.12, 0, 0.14, -0.01, 0.045, 0.12); kit.disk(him.head, '#2b2430', 0.12, 0.02, 0, 0.15, 0); kit.disk(him.head, '#2b2430', 0.075, 0.12, 0, 0.16, 0)
    const lantern = kit.live(him.armR, 0.03, -0.2, 0.02); kit.box(lantern, '#33313c', 0.11, 0.02, 0.11, 0, -0.17, 0); kit.box(lantern, kit.glow('#ffd070', '#fff0c8', 2), 0.085, 0.12, 0.085, 0, -0.15, 0); kit.cone(lantern, '#33313c', 0.085, 0.06, 0, -0.03, 0, 4); kit.halo(lantern, '#ffb84a', 2, 0, -0.1, 0, { strength: 0.8 })
    const gang = ([['#9db56a', '#4f7a3a', 0.95], ['#c99a6e', '#7a5230', 0.75], ['#86b0a8', '#3f6f63', 1.05], ['#c9b45e', '#80602c', 0.65]] as const).map(([p, q, s]) => { const a = kit.glow(p, p, 0.55), b = kit.glow(q, q, 0.6), m = troll(walkers, s, a, b), eyes = kit.live(m.body); for (const q of [-1, 1]) { kit.ball(eyes, kit.lit('#ffe57a'), 0.052, q * 0.075, 0.67, 0.168); kit.ball(eyes, '#241d2b', 0.022, q * 0.075, 0.67, 0.215) } const hankie = kit.live(m.body, 0.3, 0.12, 0.08); kit.rod(hankie, a, [0, 0, 0], [0.12, 0.45, 0], 0.05); kit.box(hankie, kit.lit('#ffffff'), 0.2, 0.14, 0.015, 0.2, 0.4, 0); const hide = kit.live(m.g); const hedge = kit.glow('#3f7a48', '#3f7a48', 0.45); kit.ball(hide, hedge, 0.36, 0, 0.18, 0, 0.32, 0.3); kit.ball(hide, hedge, 0.24, 0.2, 0.14, 0.1, 0.22); return { ...m, eyes, hankie, hide, s } })
    const AHEAD = 0.28 // they wait a little way down the path, clear of the concert hall
    const looks: [number, number][] = [[2.9, 4], [5.2, 6.2]]
    const rest = (g: T.Object3D, x: number, z: number, turn: number) => { g.position.set(x, ground(x, z), z); g.rotation.y = turn }
    secret('lantern', walkers, {
      seconds: 11, when: 'night', otherwise: 'They have packed the lantern, but it is broad daylight. Come back when it is dark.',
      cues: [[0.3, () => sound.tune(MARCH, { bpm: 126, voice: 'wood', vol: 0.2 })], ...looks.flatMap(([a, b]): Cue[] => [[a, () => sound.glide(500, 900, { dur: 0.12, vol: 0.07 })], [b, () => sound.tune('57 57', { bpm: 380, voice: 'wood', vol: 0.12 })]]), [8.6, () => sound.tune('79:1 74:2', { bpm: 160, voice: 'bell', vol: 0.13 })], [9.2, () => sound.tune('65 69 74:2', { bpm: 200, voice: 'brass', vol: 0.06 })]],
      play(t) {
        const pause = looks.reduce((a, [f, u]) => a + Math.min(u - f, Math.max(0, t - f)), 0), gone = lerp(AHEAD, 1, part(t, 0.4 + pause, 6.1 + pause)), back = looks.reduce((a, [f, u]) => a + hold(t, f, f + 0.2, u - 0.2, u), 0), moving = back < 0.05 && gone > AHEAD && gone < 1, home = ramp(t, 10.2, 10.9)
        if (t <= 0) { rest(him.g, 4.35, -1.42, 0.3); rest(her.g, 3.93, -1.2, 0.2); him.walk(0, 0); her.walk(0, 0) }
        else { walkOn(him.g, down, gone, 0.1); walkOn(her.g, down, Math.max(0, gone - 0.075), -0.14); him.walk(t * 9, moving ? 0.6 : 0); her.walk(t * 9 + 1, moving ? 0.6 : 0); him.g.rotation.y -= 2.6 * back; her.g.rotation.y += 2.7 * back }
        him.g.scale.setScalar(1.35 * (1 - home)+0.001); her.g.scale.setScalar(1.3 * (1 - home)+0.001)
        him.armR.rotation.x = -1 - 0.4 * back; lantern.rotation.x = -him.armR.rotation.x
        const adieu = hold(t, 8.6, 9, 10.1, 10.4)
        gang.forEach(({ g, body, eyes, hankie, hide, s }, i) => {
          const wake = pop(part(t, 0.9 + i * 0.25, 1.3 + i * 0.25)) * (1 - ramp(t, 10.3, 10.8)), k = Math.max(0, Math.min(0.86 - i * 0.15, gone - 0.17 - i * 0.13))
          g.visible = t > 0.9 && wake > 0.01
          walkOn(g, down, k, i % 2 ? 0.34 : -0.3); if (back > 0.05 || adieu > 0) g.rotation.y = lerp(g.rotation.y, 1.2, 0.5)
          g.scale.setScalar(Math.max(0.01, s * 1.15 * wake))
          const duck = Math.min(1, back * 1.3); hide.visible = duck > 0.05; hide.scale.set(1.25 * duck + 0.01, 1.35 * duck + 0.01, 1.25 * duck + 0.01); eyes.visible = duck < 0.5
          body.scale.y = 1 - 0.55 * duck; body.position.y = moving ? 0.14 * Math.abs(Math.sin(t * 6.6 + i)) : 0; body.rotation.z = moving ? 0.16 * Math.sin(t * 6.6 + i) : 0
          hankie.visible = adieu > 0.05; hankie.rotation.z = 0.5 * Math.sin(t * 9 + i)
        })
      },
      focus: 0.25, look: [5.1, 1.1, -3], photo: 6.6,
    })

    // ---------- Fana church ----------
    // Really six kilometres to the south, just beyond this map. The tower is in the west, the choir in the east.
    const fana = kit.live(root, FANA[0], G, FANA[1]), grey = '#a5a196', slab = '#54565c'
    kit.disk(fana, '#93b868', 1.95, 0.03, 0, -0.01, 0, 1.92, 26)
    const roofed = (x: number, y: number, len: number, w: number, h: number, rise: number) => { kit.box(fana, grey, len, h, w, x, y, 0); kit.cut(fana, grey, [[-w / 2, 0], [w / 2, 0], [0, rise]], len, x, y + h, 0).rotation.y = Math.PI / 2; for (const s of [-1, 1]) kit.box(fana, slab, len + 0.12, 0.06, Math.hypot(w / 2, rise) + 0.1, x, y + h + rise / 2 - 0.01, (s * w) / 4 + s * 0.02).rotation.x = s * Math.atan2(rise, w / 2) }
    roofed(0.05, 0, 1.35, 0.86, 0.62, 0.55); roofed(0.98, 0, 0.62, 0.62, 0.5, 0.4)
    for (const s of [-1, 1]) for (const x of [-0.3, 0.1, 0.5, 1]) { kit.box(fana, kit.window, 0.1, 0.26, 0.04, x, 0.24, s * (x > 0.9 ? 0.31 : 0.43)); kit.ball(fana, kit.window, 0.05, x, 0.5, s * (x > 0.9 ? 0.31 : 0.43), 0.05, 0.02) }
    for (let i = 0; i < 26; i++) kit.box(fana, i % 2 ? '#8f8b81' : '#b7b3a8', 0.13, 0.07, 0.02, -0.5 + 1.15 * dice(i, 1), 0.05 + 0.5 * dice(i, 2), (i % 3 ? 1 : -1) * 0.428)
    kit.box(fana, grey, 0.66, 1.05, 0.66, -0.92, 0, 0); kit.box(fana, '#f3eee0', 0.56, 0.36, 0.56, -0.92, 1.05, 0); for (const s of [-1, 1]) kit.box(fana, '#4f4a55', 0.2, 0.2, 0.58, -0.92 + s * 0.12, 1.12, 0).scale.x = 0.09
    kit.cone(fana, slab, 0.46, 0.68, -0.92, 1.41, 0, 4).rotation.y = Math.PI / 4; kit.rod(fana, '#e2b04a', [-0.92, 2.05, 0], [-0.92, 2.32, 0], 0.015); kit.box(fana, '#e2b04a', 0.16, 0.08, 0.015, -0.86, 2.22, 0)
    kit.box(fana, '#7a3f35', 0.26, 0.42, 0.05, -0.92, 0, 0.33)
    for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU; if (Math.abs(a - 1.95) > 0.5) kit.box(fana, i % 2 ? '#8b8a84' : '#9c9a92', 0.42, 0.13, 0.13, 1.78 * Math.cos(a), 0, 1.78 * Math.sin(a)).rotation.y = Math.PI / 2 - a }
    for (const [x, z] of [[0.1, 0.85], [0.45, 1.05], [0.8, 0.8], [1.1, 1], [0.3, -0.9], [0.8, -1], [-0.4, -1]]) kit.box(fana, '#c3c1b9', 0.13, 0.2, 0.05, x, 0, z)
    kit.halo(fana, '#ffc874', 1.7, -0.92, 0.5, 0.6, { strength: 0.4 })
    // The knoll of the crutches, outside the gate.
    kit.ball(fana, '#7fa858', 0.6, -1.75, -0.05, 1.45, 0.3, 0.5)
    const stick = (p: T.Object3D) => { const g = kit.live(p); kit.rod(g, '#9a6a42', [0, 0, 0], [0, 0.42, 0], 0.018); kit.rod(g, '#9a6a42', [-0.07, 0.42, 0], [0.07, 0.42, 0], 0.02); return g }
    const crutches = Array.from({ length: 16 }, () => stick(fana)), silver = kit.live(fana, -0.92, 0.75, 0.62)
    kit.box(silver, kit.lit('#f4f8ff'), 0.07, 0.42, 0.04, 0, -0.2, 0); kit.box(silver, kit.lit('#f4f8ff'), 0.28, 0.07, 0.04, 0, 0, 0); kit.halo(silver, '#cfe4ff', 1.5, 0, 0, 0.05, { strength: 0.75, always: true })
    const faithful = [['#8a5a3a', '#6d4630'], ['#6a7a5a', '#b9b2a8'], ['#7a4a4a', '#e0b04a'], ['#4f6478', '#3a2c2a']].map(([coat, hair]) => { const p = kit.person(fana, 0, 0, 0, { coat, hair, size: 1.25 }); return { p, aid: stick(p.g) } })
    const priest = kit.person(fana, 0, 0, 0, { coat: '#26242c', trousers: '#26242c', hair: '#b9b2a8', size: 1.3 }); kit.disk(priest.g, '#ffffff', 0.085, 0.03, 0, 0.33, 0)
    act('fanakirke', fana, {
      seconds: 11,
      cues: [[0.2, () => sound.tune('62:3 65:3 69:3 67:4', { bpm: 130, voice: 'organ', vol: 0.09 })], ...[0, 1, 2, 3].flatMap((i): Cue[] => [[0.5 + i * 1.3, () => { for (let k = 0; k < 4; k++) sound.note(48, { voice: 'wood', delay: k * 0.3, dur: 0.07, vol: 0.12 }) }], [2.5 + i * 1.3, () => { sound.tune('74 81', { bpm: 360, voice: 'glass', vol: 0.12 }); sparks.burst(fana.localToWorld(new T.Vector3(-0.92, 0.7, 0.7)), { n: 14, colors: ['#ffffff', '#cfe4ff'], up: 1.2 }) }], [3.3 + i * 1.3, () => sound.note(55 + i * 2, { voice: 'wood', dur: 0.1, vol: 0.2 })]]), [8.4, () => sound.glide(420, 210, { dur: 0.6, vol: 0.08, type: 'triangle' })]],
      play(t) {
        // They come limping, touch the silver cross, and leave the crutch on the heap. The priest has to do something about the heap.
        silver.visible = t > 0.4 && t < 10.4; silver.scale.setScalar(Math.max(0.01, pop(part(t, 0.4, 0.8)) * (1 - ramp(t, 9.9, 10.4)))); silver.rotation.y = -0.6
        faithful.forEach(({ p, aid }, i) => {
          const s = 0.3 + i * 1.3, come = part(t, s, s + 2), out = part(t, s + 2.4, s + 3.1), off = part(t, s + 3.3, s + 4.4), up = 1 - ramp(off, 0.75, 1)
          p.g.visible = t > s && up > 0.01; p.g.scale.setScalar(Math.max(0.01, 1.25 * Math.min(1, come * 8) * up))
          p.g.position.set(off > 0 ? lerp(-1.05, -0.8, off) : out > 0 ? lerp(-0.92, -1.05, out) : lerp(0.35, -0.92, come), 0.02 + (out > 0 ? 0.16 * Math.abs(Math.sin(t * 9)) : 0.03 * Math.abs(Math.sin(t * 5))), off > 0 ? lerp(1.25, 2.6, off) : out > 0 ? lerp(0.62, 1.25, out) : lerp(2.35, 0.62, come))
          p.g.rotation.set(0, off > 0 || out > 0 ? 0.2 : Math.PI + 0.6, out > 0 ? 0 : 0.14 * Math.sin(t * 5)); p.walk(t * (out > 0 ? 12 : 5), out > 0 ? 0.8 : 0.35)
          const free2 = out > 0 && off < 1; p.armL.rotation.z = free2 ? -2.6 : 0; p.armR.rotation.z = free2 ? 2.6 : 0.3
          aid.visible = out <= 0.6; aid.position.set(0.16, 0, 0.05)
        })
        crutches.forEach((g, i) => { const s = i < 12 ? 2.6 + i * 0.44 : 3.2 + (i - 12) * 1.3, k = part(t, s, s + 0.35); g.visible = k > 0 && t < 10.5; const a = i * 2.4; g.position.set(-1.75 + 0.2 * Math.cos(a), 0.2 + 0.02 * i + 1.2 * (1 - k), 1.45 + 0.16 * Math.sin(a)); g.rotation.set(1.25 * Math.sin(a), a, 1.25 * Math.cos(a)); g.scale.setScalar(Math.max(0.01, 1.1 * (1 - ramp(t, 9.9, 10.5)))) })
        const p = ramp(t, 7.6, 8.3) * (1 - ramp(t, 10.2, 10.7)); priest.g.visible = p > 0.01; priest.g.scale.setScalar(Math.max(0.01, 1.3 * p)); priest.g.position.set(-1, 0.02, 1.35); priest.g.rotation.y = -1.45 + 1.1 * hold(t, 9.1, 9.4, 10, 10.3); priest.armL.rotation.z = -1.1 * hold(t, 9.1, 9.4, 10, 10.3); priest.armR.rotation.z = 1.1 * hold(t, 9.1, 9.4, 10, 10.3); priest.head.rotation.y = 0.5 * Math.sin(t * 5) * hold(t, 8.3, 8.5, 8.9, 9.1)
      },
      focus: 0.29, look: [-0.5, 0.8, 0.6], photo: 6.2,
    })

    // ---------- the Fana cardigan ----------
    const farm = kit.live(root, SHEEP[0], G, SHEEP[1]); farm.rotation.y = -0.65
    for (const s of [-1, 1]) { kit.rod(farm, '#8a5a3a', [s * 0.95, 0, -0.35], [s * 0.95, 0.95, -0.35], 0.03); kit.rod(farm, '#8a5a3a', [s * 0.95 - 0.12, 0.86, -0.35], [s * 0.95 + 0.12, 0.86, -0.35], 0.02) } kit.rod(farm, '#fffaf0', [-0.95, 0.88, -0.35], [0.95, 0.88, -0.35], 0.009)
    /** A cardigan on the line, 0.5 wide: checks at the bottom, stripes, and stars on the shoulders. */
    const NAVY = '#26335a', CREAM = '#f8f2e2', wool = (p: T.Object3D, dark: string, light: string) => {
      const g = kit.live(p), rows2 = Array.from({ length: 8 }, (_, i) => { const r = kit.live(g, 0, -0.5 + i * 0.062, 0); if (i < 2) for (let k = 0; k < 6; k++) kit.box(r, (i + k) % 2 ? dark : light, 0.068, 0.064, 0.05, -0.17 + k * 0.068, 0, 0); else { kit.box(r, i % 2 ? dark : light, 0.41, 0.064, 0.05); if (i > 3) for (const s of [-1, 1]) { const a = kit.box(r, i % 2 ? dark : light, 0.15, 0.062, 0.05, s * (0.21 + (7 - i) * 0.03), 0, 0); a.rotation.z = -s * 0.5 } } return r })
      kit.box(rows2[7], light, 0.012, 0.01, 0.06); for (let i = 1; i < 7; i++) kit.ball(rows2[i], '#d5dade', 0.014, 0, 0.03, 0.03)
      return { g, rows: rows2 }
    }
    for (const [x, d, l] of [[-0.62, '#a8283a', '#c8485a'], [0.62, '#2f6b4a', '#4f8f68']] as const) wool(farm, d, l).g.position.set(x, 0.86, -0.35)
    const best = wool(farm, NAVY, CREAM), dots = Array.from({ length: 10 }, (_, i) => { const g = kit.live(farm); kit.ball(g, i % 2 ? CREAM : NAVY, 0.022); for (const s of [-1, 1]) kit.ball(g, i % 2 ? NAVY : CREAM, 0.006, s * 0.009, 0.008, 0.019); return g })
    const ewe = kit.live(farm, -0.35, 0, 0.45), fleece = kit.live(ewe, 0, 0.3, 0), jersey = kit.live(ewe, 0, 0.3, 0)
    for (const [x, y, z, r] of [[0, 0, 0, 0.21], [-0.15, 0.03, 0, 0.17], [0.13, 0.04, 0, 0.17], [0, 0.1, 0.05, 0.15], [-0.05, 0.02, 0.1, 0.15], [0.05, 0.02, -0.1, 0.15]]) kit.ball(fleece, '#f6f1e6', r, x, y, z)
    kit.ball(ewe, '#f0cdbb', 0.2, 0, 0.29, 0, 0.13, 0.12); for (const x of [-0.13, 0.13]) for (const z of [-0.07, 0.07]) kit.rod(ewe, '#3a3236', [x, 0, z], [x, 0.22, z], 0.024)
    for (let i = 0; i < 7; i++) { const r = kit.disk(jersey, i % 2 ? NAVY : CREAM, 0.17, 0.055, 0, 0, 0, 0.17, 16); r.rotation.z = Math.PI / 2; r.position.x = -0.13 + i * 0.053 }
    const face = kit.live(ewe, 0.28, 0.38, 0); kit.ball(face, '#3a3236', 0.1, 0.03, 0, 0, 0.08, 0.07); kit.ball(face, '#f6f1e6', 0.07, -0.03, 0.07, 0, 0.05); for (const s of [-1, 1]) { kit.ball(face, '#3a3236', 0.05, -0.02, 0.02, s * 0.1, 0.02, 0.035); kit.ball(face, '#fffaf0', 0.018, 0.09, 0.03, s * 0.045); kit.ball(face, '#15121a', 0.01, 0.104, 0.03, s * 0.048) }
    const needles = [-1, 1].map((s) => { const g = kit.live(farm); kit.rod(g, '#c9ced4', [0, 0, 0], [s * 0.42, 0.24, 0.02], 0.014); kit.ball(g, '#e8503f', 0.03, s * 0.42, 0.24, 0.02); return g }), yarn = kit.live(farm); kit.disk(yarn, '#f6f1e6', 0.012, 1, 0, 0, 0, 0.012, 5)
    const UPY = new T.Vector3(0, 1, 0), stretch = (a: T.Vector3, b: T.Vector3) => { const d = b.clone().sub(a); yarn.position.copy(a); yarn.scale.set(1, Math.max(0.01, d.length()), 1); yarn.quaternion.setFromUnitVectors(UPY, d.normalize()) }
    secret('cardigan', farm, {
      seconds: 11,
      cues: [[0.2, () => sound.glide(380, 300, { dur: 0.5, type: 'sawtooth', vol: 0.05 })], ...Array.from({ length: 20 }, (_, i): Cue => [1 + i * 0.2, () => sound.note(i % 2 ? 84 : 79, { voice: 'wood', dur: 0.04, vol: 0.13 })]), ...dots.map((_, i): Cue => [5.4 + i * 0.12, () => sound.note(72 + i, { voice: 'glass', dur: 0.1, vol: 0.08 })]), [7.8, () => { sound.glide(300, 900, { dur: 0.3, vol: 0.1 }); sparks.burst(farm.localToWorld(new T.Vector3(-0.35, 0.5, 0.5)), { n: 24, colors: [NAVY, CREAM, '#e8503f'], up: 1.4 }) }], [8.4, () => sound.glide(360, 470, { dur: 0.5, type: 'sawtooth', vol: 0.05 })], [9, () => sound.tune('67 71 74:2', { bpm: 280 })]],
      play(t) {
        // The sheep is knitted into a cardigan, the little "lice" take their seats, and then she wants it back.
        const knit = part(t, 1, 5), give = ramp(t, 7.1, 7.8), end = ramp(t, 10.1, 10.8), at2 = (k: number) => 0.36 + 0.5 * k
        best.g.visible = t <= 0 || t > 0.6 ? give < 1 || end > 0 : false; best.g.position.set(lerp(0, -0.35, give * (1 - Math.sign(end))), lerp(0.86, 0.6, give * (1 - Math.sign(end))) + 0.5 * hop(give, 0, 1), lerp(-0.35, 0.45, give * (1 - Math.sign(end)))); best.g.scale.setScalar(end > 0 ? Math.max(0.01, end) : 1 - 0.35 * give)
        best.rows.forEach((r, i) => (r.visible = t <= 0 || t > 5 || knit * 8 > i))
        fleece.scale.setScalar(t <= 0 ? 1 : Math.max(0.01, end > 0 ? end : 1 - knit)); fleece.visible = t <= 0 || knit < 0.98 || end > 0.02
        jersey.visible = give >= 1 && end < 1; jersey.scale.setScalar(1 + 0.15 * boing(t, 7.8, 16, 4) - 0.3 * end)
        const busy = t > 0.8 && t < 5.1; needles.forEach((g, i) => { g.visible = busy; g.position.set((i ? 1 : -1) * 0.03 + 0.12 * Math.sin(t * 7), at2(knit) + 0.02, -0.28); g.rotation.z = (i ? 1 : -1) * 0.3 * Math.sin(t * 16) })
        yarn.visible = busy; if (busy) stretch(new T.Vector3(-0.35, 0.38, 0.45), new T.Vector3(0.12 * Math.sin(t * 7), at2(knit), -0.28))
        dots.forEach((g, i) => { const s = 5.2 + i * 0.12, k = part(t, s, s + 0.4); g.visible = k > 0 && give < 0.05; g.position.set(lerp(-1 + i * 0.22, -0.16 + (i % 5) * 0.08, k), lerp(0.05, 0.52 + Math.floor(i / 5) * 0.124, k) + 0.4 * hop(k, 0, 1) + 0.02 * Math.abs(Math.sin(t * 9 + i)) * (k === 1 ? 1 : 0), lerp(0.3, -0.31, k)); g.scale.setScalar(1.35) })
        ewe.position.y = 0.12 * Math.abs(Math.sin(t * 7)) * hold(t, 8, 8.2, 9.7, 10); ewe.rotation.y = -0.25 * hold(t, 8, 8.4, 9.8, 10.2); face.rotation.z = 0.25 * hold(t, 1.5, 2, 6.6, 7) + 0.3 * Math.sin(t * 9) * hold(t, 8.2, 8.4, 9.6, 9.9); face.rotation.y = 0.6 * hold(t, 1.5, 2, 6.6, 7)
      },
      idle(t) { face.rotation.z = -0.35 * Math.max(0, Math.sin(t * 0.8)); best.g.rotation.x = 0.08 * Math.sin(t * 1.6) },
      focus: 0.2, look: [0, 0.5, 0], photo: 6.6,
    })

    // Life on the lake, and cars on the road into town.
    const swans = [0, 1].map((i) => { const g = kit.live(root); kit.ball(g, '#ffffff', 0.17, 0, 0.08, 0, 0.1, 0.11); kit.tube(g, '#ffffff', [[0.12, 0.1, 0], [0.2, 0.2, 0], [0.16, 0.32, 0], [0.23, 0.36, 0]], 0.028); kit.cone(g, '#f0862e', 0.02, 0.07, 0.24, 0.355, 0, 6).rotation.z = -1.7; kit.cone(g, '#ffffff', 0.07, 0.15, -0.14, 0.09, 0, 6).rotation.z = 1; g.scale.setScalar(1.15 - i * 0.15); return g })
    const rower = kit.boat(root, 2.8, 9.1, { color: '#7f9aa0', len: 0.9, cabin: '' }), leisure = kit.person(rower, -0.1, 0.02, 0, { coat: '#e9b23b', hat: '#d8453a', turn: Math.PI / 2, size: 1.05 }); leisure.legL.rotation.x = leisure.legR.rotation.x = -1.4
    const traffic = ['#c8372d', '#f2f0ea', '#2f6fb0', '#e9b23b'].map((c) => { const g = kit.car(root, c); g.scale.setScalar(0.85); return g }), spans = lanes.filter((v) => Math.hypot(v.x, v.z) < R - 0.6), highway = new T.CatmullRomCurve3(spans)
    every((t) => {
      // Two each way, keeping right. They shrink away at the edge of the map.
      traffic.forEach((g, i) => { const k = (t * 0.032 + i * 0.27) % 1, s = i % 2 ? -1 : 1, u = s > 0 ? k : 1 - k, v = highway.getPointAt(u), d = highway.getTangentAt(u); g.position.set(v.x - d.z * 0.11 * s, G + 0.085, v.z + d.x * 0.11 * s); g.rotation.y = Math.atan2(-d.z * s, d.x * s); g.scale.setScalar(0.85 * Math.max(0.01, hold(k, 0, 0.03, 0.97, 1))) })
      swans.forEach((g, i) => { const a = t * 0.12 + i * 0.35; g.position.set(-4.8 + 1.2 * Math.cos(a), 0, 9.3 + 0.7 * Math.sin(a)); g.rotation.y = Math.atan2(-0.7 * Math.cos(a), -1.2 * Math.sin(a)) })
      rower.position.set(2.8 + 0.8 * Math.sin(t * 0.11), 0.01, 9.1 + 0.2 * Math.sin(t * 0.17)); rower.rotation.z = 0.03 * Math.sin(t * 1.3)
    })
  },
})
