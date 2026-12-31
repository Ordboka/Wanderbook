import { carries } from '@/core/voyage'
import { sketch } from '@/engine/lane'
import * as T from 'three'
import { defineScene } from '@/core/types'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { map } from '@/engine/geo'
import { clock } from '@/engine/kit'
import place from './location'
import { resident } from './magic'
import { home as flats } from '../../home'
import { reindeer } from '../../shared'

export default defineScene(place, {
  // Seen from Kvaløya in the west: the city, the sound, the bridge, and the mountains behind the cathedral.
  view: { yaw: -75, pitch: 31, distance: 58, target: [1.5, 1, 0.5], portrait: { yaw: -75, pitch: 44, distance: 56, target: [2, 3, 0.5] } },
  outside: { snow: true },
  sky: { day: ['#7fb4d6', '#f3e3d6'], night: ['#070c26', '#1f3a5c'] },
  build({ kit, root, sound, sparks, secret, act, every, night, locate, waters }) {
    const R = 22, G = 0.3, snow = '#f1f6fa', ice = '#dfe9f1', FACE = -1.309 // FACE: turned towards the opening camera
    const at = map({ center: [69.6485, 18.962], perKm: 7.5, near: 1.95, far: 0.15, shift: [1.5, 0] })
    locate(at.spot(G))
    kit.island(root, { r: R, top: kit.water('#255d7d', '#6fa9bd'), soil: '#7c7f8a', rock: '#666b78' })
    // Tromsøya, ten kilometres from north to south, with the city on its east side. Coastlines after OpenStreetMap.
    const isle = [[69.627, 18.917], [69.6268, 18.911], [69.636, 18.9025], [69.646, 18.8962], [69.658, 18.903], [69.669, 18.911], [69.6784, 18.8955], [69.6892, 18.9085], [69.694, 18.934], [69.6995, 18.9702], [69.709, 18.984], [69.7149, 19.0098], [69.7095, 19.0234], [69.6965, 19.0241], [69.6822, 19.0049], [69.6711, 18.9753], [69.66, 18.9685], [69.6545, 18.9665], [69.6528, 18.967], [69.6518, 18.9635], [69.6507, 18.967], [69.6495, 18.967], [69.6475, 18.962], [69.6452, 18.953], [69.643, 18.9495], [69.635, 18.932]].map(([a, b]) => at(a, b))
    kit.area(root, snow, isle, { h: G })
    // Kvaløya, the big island in the west, with its white beaches, and little Håkøya in front of it.
    const west = [[69.7235, 18.935], [69.714, 18.93], [69.7045, 18.912], [69.698, 18.887], [69.6935, 18.88], [69.6856, 18.8607], [69.6833, 18.797], [69.676, 18.75], [69.6648, 18.757], [69.64, 18.73], [69.637, 18.791], [69.6246, 18.814], [69.6061, 18.8206], [69.6, 18.838], [69.55, 18.75], [69.6485, 18.4], [69.79, 18.6]].map(([a, b]) => at(a, b))
    const hakoya = [[69.6655, 18.802], [69.668, 18.83], [69.658, 18.833], [69.648, 18.812], [69.652, 18.782]].map(([a, b]) => at(a, b))
    const wider = (ps: [number, number][], d: number) => ps.map(([x, z]): [number, number] => { const k = 1 - d / Math.hypot(x, z); return [x * k, z * k] })
    kit.area(root, '#58a9b4', wider(west, 0.35), { h: 0.02, rim: R - 0.02 })
    kit.area(root, '#f3e6c8', wider(west, 0.15), { h: 0.12, rim: R - 0.01 })
    kit.area(root, snow, west, { h: G, rim: R })
    kit.area(root, snow, hakoya, { h: G * 0.8, rim: R })
    const alps = ['#e6eef4', '#b3bbc4', '#c3cbd2', '#eef4f8', '#ffffff'], range = (x: number, z: number, r: number, h: number, peak: number, seed: number) => kit.hill(root, x, z, r, h, { rim: R - 0.05, colors: alps, peak, rough: 0.2, seed })
    range(-16.4, -13.2, 2.3, 2.7, 1.3, 3); range(-8.2, -19.3, 2.2, 2.4, 1.4, 9); range(-17.8, 10.4, 1.9, 1.3, 1.2, 5)
    // The mainland. Storsteinen is a ledge on the near side of Fløya, and Tromsdalstinden stands behind.
    const main = [[69.56, 18.94], [69.6, 18.934], [69.6265, 18.9445], [69.636, 18.965], [69.645, 18.9822], [69.6504, 18.982], [69.6545, 18.999], [69.6683, 19.0184], [69.6862, 19.0685], [69.7095, 19.092], [69.75, 19.14], [69.72, 19.8], [69.45, 19.8], [69.4, 18.98]].map(([a, b]) => at(a, b))
    kit.area(root, snow, main, { h: G, rim: R })
    const wall = kit.hill(root, 13.6, 12.4, 7, 6, { rim: R - 0.05, colors: ['#e6eef4', '#c3cbd2', '#9aa2ab', '#eef4f8', '#ffffff'], rough: 0.14, seed: 4 })
    range(17.5, 7.4, 4.3, 7.4, 1.35, 7); range(17.8, -6.4, 4, 3.6, 1.2, 8); range(17.2, -12, 2.6, 2.4, 1.2, 2); range(4.6, 19.6, 2.2, 1.5, 1.2, 6)
    const up = (x: number, z: number) => G + Math.max(0, wall(x, z) - 0.25)
    { // the bridge to Kvaløya, from the north-west corner by the airport
      const [ax, az] = at(69.6885, 18.909), [bx, bz] = at(69.6962, 18.8845)
      const arc = (k: number) => new T.Vector3(lerp(ax, bx, k), G + 0.06 + 0.6 * Math.sin(k * Math.PI), lerp(az, bz, k))
      for (let i = 0; i < 12; i++) { const a = arc(i / 12), b = arc((i + 1) / 12), m = kit.box(root, '#d5dbe0', 0.3, 0.07, a.distanceTo(b) + 0.02); m.position.copy(a).lerp(b, 0.5); m.lookAt(b); if (i % 3 === 1) kit.disk(root, '#b5bdc6', 0.05, a.y, a.x, 0, a.z) }
      kit.path(root, '#5b6470', [at(69.6765, 18.917), at(69.683, 18.918), at(69.69, 18.919)], 0.42, { y: G + 0.02 }) // the runway
    }

    // ---------- the city ----------
    const paint = ['#c8553d', '#e2a63c', '#f3ead6', '#4d8f8b', '#d98d6a', '#7f9ab0', '#b9c79a']
    const inside = (x: number, z: number) => { let k = false; isle.forEach(([a, b], i) => { const [c, d] = isle[(i + 1) % isle.length]; if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) k = !k }); return k }
    const dry = (x: number, z: number, m: number) => [[m, 0], [-m, 0], [0, m], [0, -m]].every(([a, b]) => inside(x + a, z + b))
    const lake = at(69.6592, 18.9355), clear = [[-6.5, -0.3, 2.6], [-8.6, 0.4, 2], [-6.5, 4.6, 2.4], [-2.9, 1.9, 1.7], [-3.9, 2.2, 1.4], [-4.7, 4, 1.7], [-3.4, 9, 2], [-5.4, 8.4, 1.4], [-6, 9.9, 1.4], [-9.6, 9.4, 1.9], [4.9, -16.3, 1.7], [3.2, -15.9, 1.3], [2.5, -17.3, 1.7], [6.9, -17.5, 1.6], [-5.3, -15.4, 1.7], [-7, -14, 1.1], [-8, -8.4, 1.3], [0.9, 0.2, 1.1], [1.7, -2.5, 1.3], [2.1, -3.6, 1.5], [0.9, -3.6, 1], [...lake, 1.9], [2.2, -4.8, 0.9]]
    const lane = (x: number, z: number) => Math.abs((x - 0.22) * 0.93 + (z + 2.1) * 0.37) // how far from the main street
    const free = (x: number, z: number, m: number) => dry(x, z, m) && clear.every(([a, b, r]) => Math.hypot(x - a, z - b) > r) && (z > 3.5 || z < -11 || lane(x, z) > 0.95)
    // Streets on Tromsøya follow the shore, so the houses do too.
    const lots: [number, number][] = [], home = (x: number, z: number, w: number, d: number, h: number, turn: number, floors = 1) => { lots.push([x, z]); kit.house(root, paint[Math.floor(dice(x, z) * 7)], x, z, { w, d, h, y: G, roof: '#ffffff', turn, floors }) }
    for (let i = -10; i < 26; i++) for (let j = 0; j < 10; j++) {
      const u = 6 - i * 1.02, v = 0.95 + j * 1.18 + 0.2 * dice(i, j), x = 0.22 - 0.37 * u - 0.93 * v, z = -2.1 + 0.93 * u - 0.37 * v
      if (!free(x, z, 0.72) || dice(i, j + 40) < 0.1 + j * 0.055 + (i < 0 ? 0.12 : Math.abs(u) > 8 ? 0.2 : 0) || (j === 0 && Math.abs(u) < 3.2)) continue
      home(x, z, 0.66, 0.78, 0.5 + 0.3 * dice(i, j + 3), 0.39 + 0.12 * (dice(i, j + 2) - 0.5) + (dice(i, j + 5) > 0.5 ? Math.PI / 2 : 0), dice(i, j + 3) > 0.6 ? 2 : 1)
    }
    // By the harbour, with the window towards the sound: somebody and a jigsaw puzzle. The winter is long enough. Nobody counts it.
    { const x = 2.4, z = -0.7; lots.push([x, z]); const { room } = flats(kit, root, '#4d8f8b', x, z, { w: 0.84, h: 0.74, d: 0.66, floors: 2, bays: 3, y: G, turn: Math.PI / 2 + 0.15, roof: '#ffffff', floor: 1, view: 0.46, paper: kit.glow('#ffd9a0', '#f3e3c0') })
      kit.halo(room, '#ffb85c', 0.6, 0, 0.2, -0.02, { strength: 0.4 }); kit.box(room, '#8a5f3e', 0.36, 0.014, 0.15, 0, 0.085, -0.095); for (const s of [-1, 1]) kit.box(room, '#8a5f3e', 0.02, 0.085, 0.13, s * 0.16, 0, -0.095)
      const puzzler = kit.person(room, 0, 0.012, -0.215, { coat: '#d8573c', trousers: '#3a4660', hair: '#e0b04a', size: 0.46 }); puzzler.legL.rotation.x = puzzler.legR.rotation.x = -1.4; kit.box(room, '#5b7a9a', 0.1, 0.06, 0.08, 0, 0, -0.225)
      // Northern lights over a mountain, in 24 pieces.
      const COLS = 6, ROWS = 4, W = 0.03, SKY = ['#1d2f5c', '#3fc79a', '#2f6f8f', '#eef4f8'], bits = Array.from({ length: COLS * ROWS }, (_, i) => { const c = i % COLS, r = Math.floor(i / COLS), g = kit.live(room); kit.box(g, r === 3 ? SKY[3] : r === 2 ? (c === 2 || c === 3 ? '#ffffff' : SKY[2]) : (c + r) % 3 === 0 ? SKY[1] : r ? '#27507a' : SKY[0], W * 0.92, 0.005, W * 0.92); kit.ball(g, '#17223f', 0.003, 0, 0.005, 0); return { g, x: (c - 2.5) * W, z: -0.095 + (r - 1.5) * W, from: [(i % 2 ? 1 : -1) * (0.115 + 0.045 * dice(i, 3)), -0.095 + 0.11 * (dice(i, 4) - 0.5)] } }), order = bits.map((_, i) => (i * 7 + 3) % bits.length)
      every((t) => { const EACH = 1.9, all = bits.length * EACH, u = t % (all + 8), away = ramp(u, all + 6, all + 7.6), n = Math.floor(u / EACH), k = ramp(u - n * EACH, 0.7, 1.5), side = n < order.length && order[n] % 2 ? 1 : -1, joy = hold(u, all, all + 0.4, all + 4, all + 4.6)
        order.forEach((b, i) => { const { g, x, z, from } = bits[b], q = (i < n ? 1 : i === n ? k : 0) * (1 - away); g.position.set(lerp(from[0], x, q), 0.1 + 0.03 * hop(q, 0, 1), lerp(from[1], z, q)); g.rotation.y = (1 - q) * (b * 1.7) })
        const reach = n < order.length ? hold(u - n * EACH, 0.3, 0.7, 1.4, 1.8) : 0; puzzler.armL.rotation.set(-0.9 - 0.35 * (side < 0 ? reach : 0), 0, -2.4 * joy); puzzler.armR.rotation.set(-0.9 - 0.35 * (side > 0 ? reach : 0), 0, 2.4 * joy); puzzler.head.rotation.set(0.35 * (1 - joy), 0.3 * side * reach, 0.12 * Math.sin(t * 0.9) * (1 - joy)) }) }
    // Breivika in the north: the university, with the round planetarium of the science centre, and the hospital.
    for (const [x, z, w, h, c] of [[2, -17.2, 1.3, 0.75, '#c9805f'], [3.3, -17.7, 1, 0.95, '#d9cbb6'], [6.5, -17.9, 1.4, 1.05, '#e6ddcc'], [7.6, -17.1, 0.9, 0.75, '#d9cbb6']] as const) { lots.push([x, z]); kit.block(root, c, w, h, 0.7, x, z, { y: G, roof: '#ffffff', turn: -0.35, lit: 0.8 }) }
    kit.disk(root, '#8f9aa8', 0.36, 0.22, 2.7, G, -16.5); kit.ball(root, '#e9eef3', 0.36, 2.7, G + 0.22, -16.5, 0.3)
    // Kvaløysletta, the suburb at the other end of the western bridge.
    for (const [x, z] of [[-10.6, -15.7], [-9.9, -16.5], [-11.2, -16.6], [-10.6, -17.5], [-9.3, -17.3], [-12.4, -17.2], [-13.3, -15.9]]) home(x, z, 0.62, 0.74, 0.5, 0.7 + (dice(x) > 0.5 ? Math.PI / 2 : 0))
    kit.path(root, '#cfd9e2', [at(69.644, 18.9478), at(69.6454, 18.9496), at(69.6478, 18.9539), at(69.6504, 18.9568), at(69.6526, 18.9592), at(69.6543, 18.9612), at(69.6568, 18.9639)], 0.95, { y: G + 0.03 }) // Storgata
    for (let i = 0; i < 6; i++) kit.lamp(root, 0.22 - 0.37 * (i - 2.5) + 0.57, -2.1 + 0.93 * (i - 2.5) + 0.23, G)
    { // Tromsø's own cathedral, of yellow wood, next to the main street
      const c = kit.group(root, 0.95, G, 0.2); c.rotation.y = FACE - 0.4
      kit.house(c, '#e8cf7a', 0, 0, { w: 0.75, d: 1.2, h: 0.62, roof: '#6d7f78', chimney: false, pitch: 0.7 }); kit.box(c, '#e8cf7a', 0.38, 1.15, 0.38, 0, 0, 0.68); kit.box(c, kit.window, 0.14, 0.24, 0.02, 0, 0.75, 0.87); kit.cone(c, '#6d7f78', 0.27, 0.8, 0, 1.15, 0.68, 4).rotation.y = Math.PI / 4
    }
    { // a few farms and trees on Håkøya
      const [hx, hz] = [0, 1].map((k) => hakoya.reduce((sum, p) => sum + p[k], 0) / hakoya.length)
      home(hx - 0.1, hz - 0.9, 0.5, 0.6, 0.4, 0.3); home(hx + 0.1, hz + 0.6, 0.5, 0.6, 0.4, 1.4); for (const [x, z] of [[0.15, -0.2], [-0.25, 0.1], [0.05, -1.7], [-0.2, 1.3]]) kit.spruce(root, hx + x, hz + z, 0.55, G, { snow: true })
    }
    // Tromsdalen, and the houses along the shore north and south of it.
    for (const [x, z, t] of [[10.4, -2.4, 0.4], [11.7, -1.7, 0.2], [13, -1.2, 0.5], [12.1, -3.2, 0.3], [14, -0.1, 0.1], [12.6, 0.2, 0.4], [13, -4.7, 0.2], [13.5, -6.2, 0.1], [13.6, -7.7, 0], [13.7, -9.2, 0.1], [9.9, 4.3, 0.5], [11, 4, 0.2], [12, 3.3, 0.6], [7.5, 8.3, 0.6], [6.6, 9.3, 0.6], [6.7, 10.5, 0.5], [5.4, 10.6, 0.6], [4.2, 11.7, 0.6], [5.4, 11.7, 0.6], [3.1, 13, 0.6], [4.2, 13, 0.7], [1.7, 14.7, 0.7], [0.5, 16.2, 0.8]]) home(x, z, 0.64, 0.78, 0.5, t)
    kit.path(root, '#cfd9e2', [[8.6, 4.9], [7.4, 6.9], [5.3, 9.3], [2.3, 12.9], [-0.3, 16.2], [-1, 19.2]], 0.36, { y: G + 0.02 })
    const trees = (x: number, z: number, r: number, n: number, ok: (a: number, b: number) => boolean) => kit.forest(root, x, z, r, n, { height: up, kind: (p, a, b, s, y) => kit.spruce(p, a, b, s, y, { snow: true }), size: 0.9, skip: (a, b) => !ok(a, b) || lots.some(([c, d]) => Math.hypot(a - c, b - d) < 0.72), seed: n })
    trees(...lake, 3.4, 26, (a, b) => free(a, b, 0.4)); trees(-9.5, 2.5, 3.6, 24, (a, b) => free(a, b, 0.4)); trees(-7, 9.4, 2.2, 13, (a, b) => free(a, b, 0.4) && b > 7.6); trees(-1.5, -14.5, 3, 18, (a, b) => free(a, b, 0.6)); trees(7.5, -18, 2, 9, (a, b) => free(a, b, 0.5))
    trees(6.2, 14.4, 1.9, 12, () => true); trees(1.5, 18.6, 1.6, 7, () => true); trees(-13.4, 16.3, 0.7, 4, () => true)
    trees(14.5, 2, 2.6, 20, (a, b) => Math.hypot(a, b) < R - 1 && Math.hypot(a - 13.4, b - 2.3) > 2.1); trees(8.6, 9.4, 1.9, 12, (a, b) => Math.hypot(a - 10, b - 8.4) > 1.4); trees(14, -4.5, 1.6, 9, () => true); trees(-12.6, -16.6, 0.8, 4, () => true)

    // ---------- the bridge ----------
    const [wx, wz] = at(69.6543, 18.9645), [ex, ez] = at(69.6489, 18.9853)
    const span = new T.CatmullRomCurve3(Array.from({ length: 11 }, (_, i) => new T.Vector3(lerp(wx, ex, i / 10), G + 0.08 + 1.5 * Math.sin((i / 10) * Math.PI), lerp(wz, ez, i / 10))))
    const beside = new T.Vector3(wz - ez, 0, ex - wx).normalize() // across the road, to the south-west
    for (let i = 0; i < 44; i++) { const a = span.getPointAt(i / 44), b = span.getPointAt((i + 1) / 44), m = kit.box(root, '#d5dbe0', 0.52, 0.09, a.distanceTo(b) + 0.03); m.position.copy(a).lerp(b, 0.5); m.position.y -= 0.09; m.lookAt(b.clone().setY(b.y - 0.09)); if (i % 4 === 2) kit.disk(root, '#b5bdc6', 0.07, a.y, a.x, 0, a.z) }
    kit.path(root, '#cfd9e2', [[ex, ez], [ex + 0.7, ez + 0.25], [ex + 0.75, ez + 2.6], [8.6, 4.9]], 0.42, { y: G + 0.03 })

    // ---------- the cathedral ----------
    const church = kit.live(root, 10.3, G, 1), frames: T.Group[] = [], glassy = kit.glow('#ffd58a', '#7fb0c6', 1.4)
    church.rotation.y = at.turn([69.648, 18.9875], [69.6515, 18.965]); church.scale.setScalar(1.35) // the glass front looks over the sound to the city
    // Eleven panels, and a strip of glass between each two.
    for (let i = 0; i < 11; i++) { const s = 1.05 - Math.abs(i - 2) * 0.056, f = kit.live(church, 0, 0, 0.95 - i * 0.222), n = s * (i < 2 ? 0.97 : 0.93); kit.cut(f, i % 2 ? ice : '#ffffff', [[-0.85 * s, 0], [0.85 * s, 0], [0.07, 1.95 * s], [-0.07, 1.95 * s]], 0.18); if (i < 10) kit.cut(church, glassy, [[-0.85 * n, 0], [0.85 * n, 0], [0, 1.95 * n]], 0.05, 0, 0, 0.839 - i * 0.222); frames.push(f) }
    kit.cut(church, glassy, [[-0.62, 0], [0.62, 0], [0, 1.45]], 0.03, 0, 0.04, 1.1); kit.box(church, '#ffffff', 0.05, 1.5, 0.05, 0, 0, 1.13); kit.box(church, '#ffffff', 0.72, 0.05, 0.05, 0, 0.62, 1.13)
    kit.halo(church, '#ffc766', 3, 0, 0.7, 1.3, { strength: 0.35 })
    // At the back, "The Return of Christ" by Victor Sparre: a hand at the top sends out three rays, through Christ, a woman
    // and a man. Pieces from the ground up, twice: as it looks by day from outside, and lit.
    const WIDE = 0.47, TALL = 1.05, rose = kit.live(frames[10], 0, 0.03, -0.105), upto = { k: 0 }
    kit.cut(rose, '#2a3040', [[-WIDE - 0.035, -0.02], [WIDE + 0.035, -0.02], [0, TALL + 0.07]], 0.02)
    const tone = (u: number, v: number, k: number) => {
      const ray = [-0.56, 0, 0.56].some((x) => Math.abs(u - (x * (0.88 - v)) / 0.8) < 0.045 + 0.03 * (1 - v)), any = (c: string[]) => c[Math.floor(k * c.length)]
      if (v > 0.76) return any(['#fff0c4', '#ffd98a'])
      if (Math.abs(u) < 0.17 && v > 0.1 && v < 0.5) return v > 0.42 ? '#ffd3a0' : u > 0.03 ? any(['#e23a2e', '#c42a34']) : any(['#fff6de', '#ffe9c0'])
      if (Math.abs(Math.abs(u) - 0.54) < 0.12 && v < 0.29) return v > 0.21 ? '#f7c08c' : u < 0 ? any(['#c2408f', '#9a3aa8']) : any(['#f07a2c', '#d8572c'])
      return ray ? any(['#ffc637', '#ffdf6e', '#ffb02c']) : any(['#1c49b4', '#2a78d8', '#163a94', '#37a6d0', '#5a45b0', '#1f5fc8'])
    }
    const tiles: number[] = [], col: number[] = [], ROWS = 19, hue = new T.Color()
    for (let j = 0; j < ROWS; j++) {
      const y0 = (j / ROWS) * TALL, y1 = ((j + 1) / ROWS) * TALL, w0 = WIDE * (1 - y0 / TALL), w1 = WIDE * (1 - y1 / TALL), n = Math.max(1, Math.round((w0 * 2) / 0.053)), cut = (i: number) => (i < 1 || i >= n ? i : i + 0.5 * (dice(i, j + 60) - 0.5)) / n
      for (let i = 0; i < n; i++) {
        const l = cut(i) * 2 - 1, r = cut(i + 1) * 2 - 1, g = 0.004, p = [[l * w0 + g, y0 + g], [r * w0 - g, y0 + g], [Math.max(l * w1 + g, r * w1 - g), y1 - g], [Math.min(l * w1 + g, r * w1 - g), y1 - g]]
        const v = (j + 0.5) / ROWS, u = ((l + r) / 2) * (1 - v); hue.set(tone(u, v, dice(i, j)))
        for (const q of [0, 1, 2, 0, 2, 3]) { tiles.push(p[q][0], p[q][1], 0); col.push(hue.r, hue.g, hue.b) }
      }
    }
    const panes = new T.BufferGeometry(), shine = panes.clone()
    for (const [g, k] of [[panes, 0.42], [shine, 1.15]] as const) { g.setAttribute('position', new T.Float32BufferAttribute(tiles, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col.map((c) => c * k), 3)); g.computeVertexNormals() }
    const dull = new T.Mesh(panes, new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.4 })), bright = new T.Mesh(shine, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }))
    dull.position.z = -0.013; bright.position.z = -0.016; dull.userData.keep = bright.userData.keep = true; rose.add(dull, bright)
    const spill = kit.live(church, 0, 0.55, -1.75); kit.halo(spill, '#8fa8ff', 2.6, 0, 0, 0, { always: true, strength: 0.5 })
    const light = () => { const k = Math.max(upto.k, night() > 0.5 ? 1 : 0); shine.setDrawRange(0, Math.floor((k * tiles.length) / 18) * 6); bright.visible = k > 0.01; spill.visible = upto.k > 0.02; spill.scale.setScalar(Math.max(0.01, upto.k)) }
    every(light)
    const focal = kit.live(church) // from the middle of the church to the window
    act('cathedral', church, {
      seconds: 13.5,
      cues: [[0.2, () => sound.tune('48:2 55:2 60:1 64:1 67:4', { bpm: 170, voice: 'organ', vol: 0.15 })], [4.4, () => sound.tune('53:2 57:2 60:2 65:2 67:1 65:1 62:3', { bpm: 170, voice: 'organ', vol: 0.12 })], [9.2, () => sound.tune('36:1 48:1 55:1 60:1 64:1 67:1 72:6', { bpm: 260, voice: 'organ', vol: 0.15 })],
        ...[0.5, 1.1, 1.7, 2.3].map((s): [number, () => void] => [s, () => sparks.burst(church.localToWorld(new T.Vector3(0, 2, 0.4)), { n: 14, colors: ['#ffffff', '#cfeaff', '#ffe9b8'], up: 1.4, gravity: 0.7, life: 1.8 })]), [10.9, () => sparks.burst(church.localToWorld(new T.Vector3(0, 1.3, -1.5)), { n: 26, colors: ['#ffdf6e', '#2a78d8', '#e23a2e', '#37a6d0'], up: 1.2, gravity: 0.8, life: 1.9 })]],
      play(t) {
        const k = hold(t, 0.1, 0.8, 7.6, 9)
        frames.forEach((f, i) => { const w = Math.sin(t * 5 - i * 0.6); f.position.y = k * 0.24 * Math.max(0, w); f.scale.set(1 + k * 0.05 * w, 1 + k * 0.13 * w, 1) })
        focal.position.set(0, 0.6 + 0.4 * ramp(t, 4.2, 6) - 0.5 * ramp(t, 6.6, 9), -1.2 * ramp(t, 5, 9)); upto.k = part(t, 9.2, 10.9) * (1 - ramp(t, 12.9, 13.4)); light()
      },
      focus: 0.31, look: focal, walk: [[0, -30, 20, 0.6], [4, -32, 20, 0.5], [9, -222, 24, 0.3], [13.5, -222, 24, 0.3]], photo: 11.4,
    })

    // ---------- the cable car and the stairs ----------
    const [lx, lz] = at(69.64103, 18.98636), [px, pz] = at(69.63602, 18.99531), sx = px + 0.55, sz = pz - 0.15
    const low = new T.Vector3(lx, G + 1.15, lz), peak = new T.Vector3(px, up(sx, sz) + 0.95, pz)
    const foot = kit.group(root, lx, G - 0.05, lz), ledge = kit.group(root, sx, peak.y - 0.8, sz); foot.rotation.y = ledge.rotation.y = FACE
    kit.box(foot, '#c8553d', 1.3, 1.05, 0.8); kit.box(foot, '#ffffff', 1.4, 0.08, 0.9, 0, 1.05); kit.box(foot, kit.window, 0.9, 0.3, 0.82, 0, 0.45)
    kit.box(ledge, '#8f8a86', 1.9, 1.1, 0.95, 0, -1.05); kit.box(ledge, '#5b4a44', 1.8, 0.5, 0.8); kit.box(ledge, kit.window, 1.6, 0.22, 0.82, 0, 0.18); kit.box(ledge, '#ffffff', 1.9, 0.08, 0.95, 0, 0.5)
    // Two cabins on one rope: the seal goes up while the bear comes down.
    const lift = kit.live(root), cabins = [-1, 1].map((s) => {
      const side = new T.Vector3(pz - lz, 0, lx - px).setLength(s * 0.33), a = low.clone().add(side), b = peak.clone().add(side), g = kit.live(lift); g.rotation.y = FACE
      kit.rod(root, '#3a3f4c', a.toArray(), b.toArray(), 0.014)
      kit.rod(g, '#3a3f4c', [0, 0, 0], [0, -0.24, 0], 0.018); kit.box(g, '#f2c01f', 0.36, 0.26, 0.34, 0, -0.5, 0); kit.box(g, '#2a2d33', 0.365, 0.04, 0.345, 0, -0.5, 0); kit.box(g, kit.window, 0.37, 0.12, 0.35, 0, -0.4, 0)
      return { a, b, g }
    })
    const seal = kit.live(cabins[0].g, 0, -0.24, 0.1), grey = '#7d8ea0'
    kit.ball(seal, grey, 0.13, 0, 0.13, 0, 0.17, 0.12); kit.ball(seal, '#c9d3dc', 0.09, 0, 0.12, 0.06, 0.13, 0.08); kit.ball(seal, grey, 0.095, 0, 0.32, 0.03); kit.ball(seal, '#c9d3dc', 0.05, 0, 0.295, 0.1, 0.035, 0.04); kit.ball(seal, '#1f1a22', 0.018, 0, 0.32, 0.14)
    for (const s of [-1, 1]) { kit.ball(seal, '#1f1a22', 0.018, s * 0.04, 0.35, 0.11); kit.ball(seal, grey, 0.08, s * 0.07, 0.02, -0.12, 0.02, 0.05) }
    const flips = [-1, 1].map((s) => { const f = kit.live(seal, s * 0.11, 0.18, 0.03); kit.ball(f, grey, 0.09, s * 0.07, -0.03, 0, 0.022, 0.045); return f })
    const teddy = kit.live(cabins[1].g, 0, -0.24, 0.08), white = '#fbf6e8'
    kit.ball(teddy, white, 0.15, 0, 0.15, 0, 0.19, 0.14); const nod = kit.live(teddy, 0, 0.38, 0.02); kit.ball(nod, white, 0.12); kit.ball(nod, white, 0.06, 0, -0.03, 0.11, 0.045); kit.ball(nod, '#1f1a22', 0.022, 0, -0.01, 0.165)
    for (const s of [-1, 1]) { kit.ball(nod, white, 0.035, s * 0.08, 0.1, 0); kit.ball(nod, '#1f1a22', 0.015, s * 0.045, 0.035, 0.108); kit.ball(teddy, white, 0.065, s * 0.09, 0.04, 0.13) }
    const reach = [-1, 1].map((s) => { const f = kit.live(teddy, s * 0.12, 0.24, 0.03); kit.rod(f, white, [0, 0, 0], [s * 0.2, -0.02, 0.02], 0.045); return f })
    const terrace = kit.live(lift, sx, peak.y - 0.22, sz); terrace.rotation.y = FACE
    const guests = ['#ffc928', '#2f8fd0', '#e0442f'].map((c, i) => kit.person(terrace, (i - 1) * 0.55, 0, 0.3, { coat: c, hat: ['#c8372d', '#ffffff', '#24304a'][i], size: 1.1 }))
    let phase = Math.PI
    const hang = (k: number) => cabins.forEach(({ a, b, g }, i) => g.position.lerpVectors(a, b, i ? 1 - k : k))
    act('cablecar', lift, {
      seconds: 9.5,
      cues: [[0.3, () => sound.tune('79 84', { bpm: 240, vol: 0.08 })], [3.4, () => sound.glide(150, 80, { dur: 0.6, type: 'sawtooth', vol: 0.08 })], [4.3, () => sound.hiss({ from: 900, to: 300, dur: 0.25, vol: 0.12 })], [4.9, () => { sound.glide(500, 760, { dur: 0.14, type: 'triangle' }); sound.glide(520, 800, { dur: 0.16, type: 'triangle', delay: 0.22 }) }], [7.5, () => { sound.tune('72 76 79 84:2', { bpm: 330, voice: 'glass' }); sparks.burst(peak.clone().add(new T.Vector3(-0.3, 0.6, 0.2)), { n: 40, up: 2.2 }) }]],
      play(t) {
        if (t === 0) phase = Math.PI
        const from = 0.5 - 0.46 * Math.cos(phase), k = t < 0.7 ? lerp(from, 0.04, ramp(t, 0, 0.7)) : t < 5.8 ? lerp(0.04, 0.42, ramp(t, 0.9, 3.2)) : lerp(0.42, 0.96, ramp(t, 5.8, 7.4))
        hang(k)
        const on = t > 0 ? pop(part(t, 0.3, 0.8)) * (1 - ramp(t, 9.1, 9.45)) : 0, meet = hold(t, 3.1, 3.5, 5.4, 5.9), lunge = hold(t, 4, 4.3, 4.6, 5)
        for (const g of [seal, teddy]) { g.visible = on > 0.02; g.scale.setScalar(Math.max(0.01, on * 1.25)) }
        cabins.forEach(({ g }, i) => (g.rotation.z = 0.12 * boing(t, 3.1, 7, 1) + (i ? 0.2 * lunge : -0.07 * lunge)))
        // The bear leans over for a snack and misses. The seal waves.
        nod.rotation.y = -1.15 * meet; seal.rotation.y = 0.9 * meet * (1 - ramp(t, 4.7, 4.9)); seal.position.x = -0.06 * lunge
        reach[0].rotation.z = -0.45 * meet + 0.25 * Math.sin(t * 16) * lunge; reach[0].scale.setScalar(1 + 0.35 * lunge); reach[1].rotation.z = 0.5 * meet
        const bye = hold(t, 4.7, 4.9, 9, 9.3); flips[1].rotation.z = bye * (0.9 + 0.5 * Math.sin(t * 15)); flips[0].rotation.z = -hold(t, 7.3, 7.5, 9, 9.3) * (0.9 + 0.5 * Math.sin(t * 15))
        guests.forEach((p, i) => { p.g.visible = t > 5.6; p.g.scale.setScalar(Math.max(0.01, 1.1 * part(t, 5.6 + i * 0.15, 6 + i * 0.15) * (1 - part(t, 9.1, 9.4)))); p.g.position.y = 0.14 * hold(t, 7.4, 7.5, 8.8, 9) * Math.abs(Math.sin(t * 8 + i)); p.armL.rotation.z = -2.4 * ramp(t, 7.3, 7.6); p.armR.rotation.z = 2.4 * ramp(t, 7.3, 7.6) })
      },
      idle(_, dt) { phase += dt * 0.16; hang(0.5 - 0.46 * Math.cos(phase)) },
      focus: 0.3, look: [(lx + px) / 2, 3.1, (lz + pz) / 2],
    })
    const climb = kit.live(root), steps = Array.from({ length: 30 }, (_, i) => { const k = i / 29, z = lerp(5.7, sz - 1.35, k), x = lerp(12.3, sx - 0.05, k) + 0.3 * Math.sin(k * 9); return new T.Vector3(x, up(x, z) + 0.02, z) })
    const slabs = steps.map((v, i) => { const s = kit.live(climb, v.x, v.y, v.z); kit.box(s, i % 2 ? '#8f8a86' : '#a39d97', 0.44, 0.12, 0.2); return s })
    const sherpas = ['#e0442f', '#2f8fd0', '#ffc928'].map((c) => { const p = kit.person(climb, 0, 0, 0, { coat: c, hat: '#5b3a6e', skin: '#c98d62', size: 1.5 }); kit.box(p.g, '#8a6a4c', 0.17, 0.2, 0.1, 0, 0.17, -0.12); kit.ball(p.g, '#a39d97', 0.08, 0, 0.42, -0.12); return p })
    secret('sherpa', climb, {
      seconds: 8,
      cues: [...Array.from({ length: 14 }, (_, i): [number, () => void] => [0.5 + i * 0.4, () => sound.note(55 + i, { voice: 'wood', dur: 0.12, vol: 0.14 })]), [6.3, () => { sound.tune('72 74 76 79 81:2', { bpm: 320, voice: 'glass' }); sparks.burst(steps[29], { n: 40, colors: ['#2f8fd0', '#ffffff', '#e0442f', '#5b9a63', '#ffc928'], up: 2.4 }) }]],
      play(t) {
        sherpas.forEach((p, i) => {
          const end = 28.99 - i * 4, k = part(t, 0.3 + i * 0.35, 6 + i * 0.2) * end, done = k >= end, a = steps[Math.floor(k)], b = steps[Math.ceil(k)], f = k % 1
          p.g.visible = t > 0.3 + i * 0.35 && t < 7.7
          p.g.position.lerpVectors(a, b, f); p.g.position.y = Math.max(lerp(a.y, b.y, f), a.y) + 0.12
          p.g.rotation.y = done ? FACE : b === a ? 0 : Math.atan2(b.x - a.x, b.z - a.z)
          p.walk(t * 11 + i, done ? 0 : 0.8)
          p.armL.rotation.z = done ? -2.6 : 0; p.armR.rotation.z = -p.armL.rotation.z
        })
        slabs.forEach((s, i) => (s.position.y = steps[i].y + 0.14 * hop(t, 0.3 + i * 0.195, 0.8 + i * 0.195)))
      },
      focus: 0.25, look: [11.7, 2.6, 7.6], photo: 3.6,
    })

    // ---------- the orca ----------
    const pod = kit.live(root, 0.7, 0, 6.9), whale = kit.live(pod), fluke = kit.live(whale, -0.75, 0, 0), black = '#1c2230'
    kit.ball(whale, black, 0.8, 0, 0, 0, 0.27, 0.27); kit.ball(whale, '#ffffff', 0.6, 0.12, -0.12, 0, 0.18, 0.2); kit.cut(whale, black, [[-0.14, 0], [0.14, 0], [-0.1, 0.5]], 0.05, 0, 0.2, 0)
    for (const s of [-1, 1]) { kit.ball(whale, '#ffffff', 0.12, 0.45, 0.1, s * 0.2, 0.055, 0.05).rotation.y = s * 0.3; kit.ball(whale, '#ffffff', 0.02, 0.6, 0.03, s * 0.165); const f = kit.ball(whale, black, 0.12, 0.2, -0.15, s * 0.3, 0.03, 0.22); f.rotation.x = s * 0.5; kit.ball(fluke, black, 0.13, -0.05, 0, s * 0.15, 0.03, 0.2) }
    pod.rotation.y = -1.93; pod.scale.setScalar(1.25) // up and down the sound
    const spray = (x: number) => { sound.hiss({ from: 1500, to: 250, dur: 0.8, vol: 0.24 }); sparks.burst(pod.localToWorld(new T.Vector3(x, 0.05, 0)), { n: 50, colors: ['#ffffff', '#a9ddec'], up: 3, speed: 1.4, spread: 0.3 }) }
    const lurk = (t: number) => { whale.position.set(Math.cos(t * 0.35) * 1.1, 0.02 + 0.13 * Math.sin(t * 0.9), Math.sin(t * 0.35) * 0.7); whale.rotation.set(0, -t * 0.35 - Math.PI / 2, 0) }
    secret('orca', pod, {
      seconds: 5,
      cues: [[0.4, () => { sound.glide(900, 1700, { dur: 0.4, vol: 0.06 }); sound.glide(1700, 700, { dur: 0.6, vol: 0.06, delay: 0.4 }) }], [0.9, () => spray(-1.4)], [2.9, () => spray(1.4)]],
      play(t) { if (t === 0) return lurk(0); const k = part(t, 0.8, 2.9); whale.position.set(lerp(-1.6, 1.6, k), -0.6 + 2.9 * 4 * k * (1 - k), 0); whale.rotation.set(TAU * k, 0, lerp(1.1, -1.1, k)); whale.position.y -= t > 2.9 ? 0.5 : 0; fluke.rotation.z = 0.5 * Math.sin(t * 9) },
      idle(t) { lurk(t); fluke.rotation.z = 0.25 * Math.sin(t * 3) },
      focus: 0.3, look: [0, 0.9, 0], photo: 1.85,
    })

    // ---------- the pub bear ----------
    const pub = kit.live(root, -2.9, G, 1.9)
    pub.rotation.y = -0.95; pub.scale.setScalar(1.2) // the corner of the brewery, at the south end of Storgata
    kit.box(pub, '#e8c23a', 1.7, 0.85, 0.75); kit.box(pub, '#39465e', 1.8, 0.1, 0.85, 0, 0.85, 0); kit.sign(pub, 'ØLHALLEN', 0.2, 0, 0.7, 0.39, { bg: '#24304a', ink: '#ffe9a8' }); for (const x of [-0.55, 0.55]) kit.box(pub, kit.window, 0.34, 0.3, 0.05, x, 0.2, 0.37); kit.box(pub, '#5a2f24', 0.3, 0.5, 0.06, 0, 0, 0.37)
    const bear = kit.live(pub, 0.98, 0, 0.55), fur = '#fbf6e8'
    kit.ball(bear, fur, 0.2, 0, 0.36, 0, 0.3, 0.18); for (const s of [-1, 1]) { kit.ball(bear, fur, 0.09, s * 0.1, 0.08, 0.04, 0.09, 0.12); kit.ball(bear, fur, 0.04, s * 0.09, 0.86, -0.01) }
    kit.ball(bear, fur, 0.14, 0, 0.75, 0.02); kit.ball(bear, fur, 0.075, 0, 0.71, 0.14, 0.06); kit.ball(bear, '#1f1a22', 0.025, 0, 0.735, 0.205); for (const s of [-1, 1]) kit.ball(bear, '#1f1a22', 0.014, s * 0.05, 0.79, 0.145)
    const paws = [-1, 1].map((s) => { const a = kit.live(bear, s * 0.17, 0.52, 0.03); kit.rod(a, fur, [0, 0, 0], [s * 0.05, -0.12, 0.17], 0.06); kit.ball(a, fur, 0.07, s * 0.05, -0.13, 0.19); return a })
    const mug = kit.live(paws[1], 0.05, -0.08, 0.27); kit.disk(mug, '#e9a92f', 0.07, 0.15); kit.ball(mug, '#fffdf2', 0.075, 0, 0.16, 0, 0.04)
    secret('bear', pub, {
      seconds: 6,
      cues: [[0.4, () => { sound.glide(140, 90, { dur: 0.7, type: 'sawtooth', vol: 0.1 }) }], [1.3, () => sound.tune('60 64 67:2 60 64 67:2 67 65 64 62 60:2', { bpm: 300, voice: 'brass', vol: 0.08 })], [1.6, () => sparks.burst(bear.localToWorld(new T.Vector3(0.2, 0.9, 0.3)), { n: 20, colors: ['#fffdf2', '#ffd76a'] })]],
      play(t) {
        const on = hold(t, 0.3, 0.7, 5, 5.6)
        mug.visible = on > 0.3
        bear.position.set(0.98, 0.14 * on * Math.abs(Math.sin(t * 5)), 0.55 + 0.35 * on); bear.rotation.y = on * 0.5 * Math.sin(t * 2.5); bear.rotation.z = on * 0.13 * Math.sin(t * 5)
        paws[1].rotation.x = -1.3 * on; paws[0].rotation.x = -0.7 * on * (1 + 0.4 * Math.sin(t * 10))
      },
      focus: 0.2, look: [0.3, 1.2, 0], photo: 2.4,
    })

    // ---------- the reindeer race ----------
    const track = kit.live(root, 0.22, G + 0.04, -2.1), xs = [-2.5, 2.7], stand = kit.group(root, 0.22, G + 0.02, -2.1)
    track.rotation.y = stand.rotation.y = -1.95 // southwards down Storgata
    for (const z of [-0.45, 0.45]) kit.rod(track, '#c8372d', [2.3, 0, z], [2.3, 0.95, z], 0.025); const cloth = kit.sign(track, 'MÅL', 0.24, 2.3, 0.88, 0, { bg: '#c8372d', ink: '#ffffff', font: '800 96px system-ui, sans-serif' }); cloth.rotation.y = -Math.PI / 2; const back = kit.sign(track, 'MÅL', 0.24, 2.28, 0.88, 0, { bg: '#c8372d', ink: '#ffffff', font: '800 96px system-ui, sans-serif' }); back.rotation.y = Math.PI / 2
    const teams = [0, 1].map((i) => { const g = kit.live(track, xs[0], 0, i ? 0.22 : -0.22), d = reindeer(kit, g, 0, 0, 0, { coat: i ? '#c9b49a' : '#7a5a44', size: 1.05 }), s = kit.person(g, -0.75, 0.02, 0, { coat: i ? '#1f62a8' : '#c8372d', hat: i ? '#c8372d' : '#1f62a8', turn: Math.PI / 2, size: 0.9 }); for (const u of [-0.05, 0.05]) kit.box(s.g, '#ffd24a', 0.04, 0.012, 0.55, u, -0.01, 0.05); kit.rod(g, '#2b2a33', [-0.1, 0.3, 0], [-0.62, 0.27, 0], 0.008); s.armL.rotation.x = s.armR.rotation.x = -1.5; return { g, d, s } })
    ;['#e9b23b', '#5b9a63', '#8a5a9e', '#d8573c', '#3b7ea1', '#e9b23b'].forEach((c, i) => kit.person(stand, -2.1 + i * 0.8, 0, 0.68 + 0.1 * dice(i), { coat: c, hat: c, turn: Math.PI, size: 0.85 }).g.traverse((o) => { o.userData.live = false })) // they only watch, so they can be merged
    secret('race', track, {
      seconds: 5.5,
      cues: [[0.2, () => sound.tune('72 72 72 84:2', { bpm: 260, voice: 'wood' })], ...Array.from({ length: 11 }, (_, i): [number, () => void] => [1.2 + i * 0.17, () => sound.note(43 + (i % 2) * 3, { voice: 'wood', dur: 0.08, vol: 0.22 })]), [3.1, () => { sound.tune('67 72 76 79:2', { bpm: 330, voice: 'brass', vol: 0.09 }); sparks.burst(track.localToWorld(new T.Vector3(2.3, 0.9, 0)), { n: 50, colors: ['#c8372d', '#1f62a8', '#ffd24a', '#5b9a63'], up: 2.4 }) }]],
      play(t, dt) {
        teams.forEach(({ g, d, s }, i) => {
          const k = part(t, 1.1 + i * 0.06, 3 + i * 0.28) ** 1.4, home = t > 4.7
          g.position.x = home ? xs[0] : lerp(xs[0], xs[1] + 1 - i * 0.55, k)
          g.scale.setScalar(home ? Math.max(0.01, part(t, 4.7, 5.4)) : 1 - 0.99 * ramp(t, 4.3, 4.7))
          d.trot(t * 26 + i, k > 0 && k < 1 ? 0.95 : 0); d.position.y = k > 0 && k < 1 ? 0.06 * Math.abs(Math.sin(t * 13)) : 0
          s.g.rotation.x = 0.35 * hop(k, 0, 1)
          if (dt && k > 0.05 && k < 1) sparks.burst(g.localToWorld(new T.Vector3(-0.1, 0.03, 0)), { n: 1, colors: ['#ffffff'], up: 0.8, speed: 0.4, life: 0.5 })
        })
        if (t === 0) teams.forEach(({ g }) => g.scale.setScalar(1))
      },
      idle(t) { teams.forEach(({ d }, i) => (d.head.rotation.z = 0.25 * Math.sin(t * 1.7 + i * 2))) },
      focus: 0.26, look: [0.2, 0.3, 0], photo: 2.5,
    })

    // ---------- the midnight runner ----------
    const jog = kit.person(root, 0, 0, 0, { coat: '#ff6f3c', trousers: '#24304a', hair: '#e0b04a', size: 1.3 }), sunny = kit.live(root, 0, 6.6, -12), gaze = kit.live(root, 3.6, 2.2, -7.2); sunny.rotation.y = FACE + 0.3
    kit.box(jog.head, '#15131c', 0.14, 0.035, 0.03, 0, 0.055, 0.075); kit.box(jog.g, '#ffffff', 0.12, 0.09, 0.02, 0, 0.21, 0.09)
    kit.ball(sunny, kit.lit('#ffd45e'), 0.95); kit.halo(sunny, '#ffd98a', 5, 0, 0, 0, { always: true, strength: 0.7 }); const smile = kit.live(sunny, 0, 0, 0.9); for (const s of [-1, 1]) kit.ball(smile, '#5a3a22', 0.09, s * 0.3, 0.12, 0, 0.12, 0.05); kit.tube(smile, '#5a3a22', [[-0.25, -0.16, 0.03], [0, -0.32, 0.06], [0.25, -0.16, 0.03]], 0.035)
    const run = (t: number) => { const k = 0.5 - 0.5 * Math.cos(t * 0.14), way = Math.sin(t * 0.14) > 0 ? 1 : -1, d = span.getTangentAt(k); span.getPointAt(k, jog.g.position); jog.g.position.addScaledVector(beside, 0.14); jog.g.position.y += 0.03 + 0.04 * Math.abs(Math.sin(t * 7)); jog.g.rotation.y = Math.atan2(d.x * way, d.z * way); jog.walk(t * 7, 0.9); jog.armL.rotation.z = jog.armR.rotation.z = 0 }
    secret('runner', jog.g, {
      seconds: 7.5, when: 'day', otherwise: 'Even marathon runners go home in the dark half of the year. Try by daylight.',
      cues: [[0.2, () => sound.tune('60 60 60 60', { bpm: 190, vol: 0.1 })], [1.7, () => sound.tune('64 67 72:2 71 72 76:3', { bpm: 230, voice: 'glass' })], [3.6, () => { sound.glide(300, 640, { dur: 0.35, type: 'triangle' }); sparks.burst(jog.g.position, { n: 30, colors: ['#ffd45e', '#ff6f3c', '#ffffff'] }) }]],
      play(t) {
        // The sun sinks towards midnight, thinks better of it, and bounces.
        const seen = hold(t, 0.1, 0.9, 6.4, 7.4), k = part(t, 0.6, 6.8)
        sunny.visible = seen > 0.01; sunny.scale.setScalar(Math.max(0.01, seen))
        { const a = lerp(-0.85, 0.75, k); sunny.position.set(5 + 10.5 * Math.sin(a), 2.4 + 4.6 * Math.abs(Math.cos(k * Math.PI)), -2.5 - 10.5 * Math.cos(a)) } // from north-west to north-east
        smile.rotation.z = 0.2 * Math.sin(t * 4)
        if (t > 0) { jog.walk(0); jog.g.rotation.y = FACE; jog.armL.rotation.z = -2.5 - 0.3 * Math.sin(t * 8); jog.armR.rotation.z = 2.5 + 0.3 * Math.sin(t * 8) }
      },
      idle: run,
      focus: 0.6, look: gaze, photo: 5.4,
    })

    // ---------- 1960: the bridge puts the ferry out of work ----------
    let opening = false // everyday traffic waits for the ribbon
    const crossing = kit.live(root), drive = (g: T.Object3D, k: number) => { const d = span.getTangentAt(k); span.getPointAt(k, g.position); g.position.addScaledVector(beside, -0.1); g.position.y += 0.01; g.rotation.set(0, Math.atan2(-d.z, d.x), Math.asin(d.y), 'YZX') }
    const ferry = kit.live(crossing); kit.cut(ferry, '#24304a', [[-0.7, 0.24], [-0.56, 0], [0.56, 0], [0.7, 0.24]], 0.56, 0, -0.08); kit.box(ferry, '#ffffff', 1.4, 0.05, 0.58, 0, 0.15); kit.box(ferry, '#ffffff', 0.34, 0.42, 0.46, -0.32, 0.18); kit.box(ferry, kit.window, 0.36, 0.13, 0.48, -0.32, 0.4); kit.disk(ferry, '#c8372d', 0.07, 0.24, -0.4, 0.6)
    const fare = kit.car(ferry, '#e2a63c', 0.28, 0.2, 0), captain = kit.person(ferry, -0.22, 0.6, 0, { coat: '#1f2c4a', hair: '#ffffff', size: 1.15 })
    const cars = ['#c8372d', '#4d8f8b', '#f3ead6', '#e2a63c', '#7f9ab0'].map((c) => kit.car(crossing, c)), ribbon = kit.live(crossing), mid = span.getPointAt(0.5), halves = [-1, 1].map((s) => { const h = kit.live(ribbon, 0, 0.32, s * 0.3); kit.box(h, '#e0342f', 0.03, 0.1, 0.3, 0, 0, -s * 0.15); kit.rod(ribbon, '#ffffff', [0, 0, s * 0.3], [0, 0.5, s * 0.3], 0.02); return h })
    ribbon.position.copy(mid); ribbon.rotation.y = Math.atan2(wz - ez, ex - wx)
    const bus = kit.live(crossing); kit.box(bus, '#e0342f', 0.85, 0.2, 0.28, 0, 0.06); kit.box(bus, '#ffffff', 0.85, 0.2, 0.28, 0, 0.26); kit.box(bus, kit.window, 0.86, 0.12, 0.29, 0, 0.29); for (const u of [-0.27, 0.27]) for (const v of [-0.13, 0.1]) kit.disk(bus, '#22202b', 0.065, 0.04, u, 0.065, v, 0.065, 12).rotation.x = Math.PI / 2
    const driver = kit.person(bus, 0.1, 0.44, 0, { coat: '#1f2c4a', hair: '#ffffff', size: 1 })
    const quay = new T.Vector3(4.1, 0.02, -1.1), shore = new T.Vector3(6.5, 0.02, 0.9)
    act('bridge', crossing, {
      seconds: 10.5,
      cues: [[0.3, () => sound.note(41, { voice: 'brass', dur: 0.9, vol: 0.14 })], [2.9, () => { sound.tune('67 72 76 79:2', { bpm: 330, voice: 'brass', vol: 0.09 }); sparks.burst(mid.clone().setY(mid.y + 0.4), { n: 40, colors: ['#ba1f33', '#ffffff', '#1d3a72'], up: 2 }) }], ...[3.6, 4.2, 5].map((s, i): [number, () => void] => [s, () => sound.tune('71 71', { bpm: 420, voice: 'brass', vol: 0.05, delay: i * 0.03 })]), [5.9, () => sound.glide(220, 130, { dur: 0.9, type: 'triangle', vol: 0.12 })], [7, () => { sound.tune('60 67 72 76:2', { bpm: 420, voice: 'glass' }); sparks.burst([quay.x, 0.5, quay.z], { n: 45, colors: ['#ffffff', '#e0342f', '#cfe3ee'], up: 2 }) }], [7.7, () => sound.tune('64 67 r 64 67:2', { bpm: 380, voice: 'brass', vol: 0.09 })]],
      play(t) {
        opening = t > 0
        const over = ramp(t, 0.5, 2.8), back = ramp(t, 3.3, 5), home = ramp(t, 6.2, 7)
        ferry.visible = t > 0 && t < 7.05; ferry.position.lerpVectors(quay, shore, over - 0.45 * back - 0.55 * home); ferry.position.y = 0.02 + 0.025 * Math.sin(t * 3); ferry.rotation.set(0.03 * Math.sin(t * 2.3), Math.atan2(quay.z - shore.z, shore.x - quay.x), 0); ferry.scale.setScalar(t < 6.8 ? 0.01 + 0.99 * ramp(t, 0, 0.35) : 1 - 0.98 * part(t, 6.8, 7.05))
        fare.visible = t < 3.2; fare.position.x = 0.28
        // The captain watches the cars go by overhead, and has an idea.
        captain.g.rotation.y = lerp(Math.PI / 2 + 0.3, Math.PI, ramp(t, 3.4, 4)); captain.head.rotation.x = -0.6 * hold(t, 3.6, 4, 5.4, 5.7) + 0.5 * hold(t, 5.5, 5.8, 6.1, 6.3); captain.armR.rotation.x = -2.6 * hold(t, 6.2, 6.4, 6.9, 7)
        ribbon.visible = t > 0.4 && t < 3.6; halves.forEach((h, i) => (h.rotation.x = (i ? -1 : 1) * -1.5 * ramp(t, 2.9, 3.2)))
        cars.forEach((c, i) => { const k = part(t, 2.95 + i * 0.6, 5.5 + i * 0.6); c.visible = k > 0 && k < 1; drive(c, k); c.position.y += 0.02 * Math.abs(Math.sin(t * 14 + i)) })
        const k = part(t, 7.2, 10.2) * 0.98 + 0.01; bus.visible = t > 7.1 && t < 10.25; drive(bus, k); bus.scale.setScalar(0.3 + 0.8 * part(t, 7.1, 7.5))
        driver.g.rotation.y = -0.2; driver.armL.rotation.z = -2.4 + 0.5 * Math.sin(t * 9); driver.armR.rotation.z = 2.4 - 0.5 * Math.sin(t * 9)
      },
      focus: 0.27, look: [5.2, 0.75, -1.3],
    })

    // ---------- Sun Day, 21 January ----------
    // On the south shore of the town: the sun comes back in the south, at the end of the sound.
    const feast = kit.live(root, -4.6, 0, 4.6); feast.rotation.y = FACE
    const sugar = '#f6d48a', bun = (p: T.Object3D, s = 1) => { const b = kit.live(p); kit.ball(b, '#d9913f', 0.1 * s, 0, 0, 0, 0.07 * s); kit.ball(b, sugar, 0.085 * s, 0, 0.025 * s, 0, 0.055 * s); kit.ball(b, '#c8372d', 0.03 * s, 0, 0.075 * s, 0); return b }
    const kids = ['#2f8fd0', '#e0442f', '#5b9a63', '#8a5a9e'].map((c, i) => { const p = kit.person(feast, -1.9 + i * 0.66, G + 0.02, (i % 2) * 0.2, { turn: 0.75, coat: c, size: 1.35, hair: ['#e0b04a', '#6d4630', '#33251d', '#b0562f'][i] }); kit.disk(p.head, '#ffd45e', 0.075, 0.06, 0, 0.13, 0, 0.085, 10); for (let j = 0; j < 7; j++) kit.cone(p.head, '#ffd45e', 0.03, 0.09, Math.cos(j * 0.9) * 0.075, 0.18, Math.sin(j * 0.9) * 0.075, 5); const b = bun(p.g, 1.2); b.position.set(0, 0.62, 0.05); return { p, b } })
    const dawn = kit.live(feast), gold = kit.lit('#ffd45e'), face = kit.live(dawn, 0, 0, 0.92)
    kit.ball(dawn, gold, 1); kit.halo(dawn, '#ffd98a', 5, 0, 0, 0, { always: true, strength: 0.65 })
    const eyes = [-1, 1].map((s) => { const e = kit.live(face, s * 0.33, 0.24, -0.04); kit.ball(e, '#5a3a22', 0.09, 0, 0, 0, 0.13, 0.05); kit.ball(face, '#ff9d5c', 0.13, s * 0.56, -0.04, -0.14, 0.09, 0.05); return e }), mouth = kit.live(face, 0, -0.24, 0.01); kit.ball(mouth, '#5a2a1c', 0.2, 0, 0, 0, 0.2, 0.05)
    const thrown = bun(feast, 2), hands = new T.Vector3(-0.58, 1.15, 0.1), dusk = new T.Vector3(4.6, 0, 0.1), bite = new T.Vector3(3.95, 0.75, 0.95)
    act('town', feast, {
      seconds: 10,
      cues: [[0.3, () => sound.tune('60 60 60', { bpm: 200, voice: 'wood', vol: 0.1 })], [1.6, () => sound.tune('55:2 60:2 64:2 67:3 72:4', { bpm: 260, voice: 'organ', vol: 0.12 })], [3.3, () => sound.tune('72 76 79 76 84:2', { bpm: 330, voice: 'glass' })], [4.7, () => sound.glide(300, 800, { dur: 0.8, vol: 0.07 })], [5.7, () => { sound.note(48, { voice: 'wood', dur: 0.2, vol: 0.2 }); sparks.burst(feast.localToWorld(bite.clone()), { n: 26, colors: [sugar, '#ffffff', '#c8372d'], up: 1.4 }) }], [6.2, () => sound.tune('50 r 50 r 50', { bpm: 300, voice: 'wood', vol: 0.12 })], [7.6, () => sound.tune('79 76 72 67:2', { bpm: 260, voice: 'glass' })]],
      play(t) {
        feast.visible = t > 0
        const rise = hold(t, 1.4, 3.1, 7.6, 9.1), chew = hold(t, 5.75, 5.9, 7.2, 7.4)
        dawn.position.set(dusk.x, lerp(-2.3, 0.95, rise), dusk.z); dawn.rotation.set(-0.3, -0.55, 0.08 * Math.sin(t * 3)); dawn.scale.set(1 + 0.09 * chew * Math.sin(t * 14), 1 - 0.07 * chew * Math.sin(t * 14), 1)
        const open = hold(t, 4.7, 5.2, 5.68, 5.78); mouth.scale.set(0.8 + 0.7 * open, lerp(0.35, 1.5, open) * (1 - 0.5 * chew * Math.abs(Math.sin(t * 7))), 1); eyes.forEach((e) => e.scale.set(1, chew > 0.5 ? 0.25 : 1, 1))
        kids.forEach(({ p, b }, i) => {
          const s = pop(part(t, 0.1 + i * 0.12, 0.5 + i * 0.12)) * (1 - ramp(t, 9.4, 9.8)), cheer = hold(t, 2.7, 3, 4.2, 4.5) + hold(t, 5.8, 6, 6.8, 7), eat = hold(t, 7, 7.3, 9, 9.3)
          p.g.scale.setScalar(Math.max(0.01, 1.35 * s)); p.g.position.y = G + 0.02 + 0.22 * cheer * Math.abs(Math.sin(t * 7 + i))
          const up = lerp(2.75, 0, eat); p.armL.rotation.set(-1.9 * eat, 0, -up); p.armR.rotation.set(-1.9 * eat, 0, up)
          b.visible = !(i === 2 && t > 4.65); b.position.set(0, lerp(0.62, 0.41, eat), lerp(0.05, 0.16, eat)); b.scale.setScalar(1 - 0.6 * ramp(t, 7.4, 8.8))
          p.head.rotation.x = -0.12 * eat * Math.sin(t * 12)
        })
        // One bun is for the guest of honour.
        const fly = part(t, 4.65, 5.72); thrown.visible = fly > 0 && fly < 1; thrown.position.set(lerp(hands.x, bite.x, fly), lerp(hands.y, bite.y, fly) + 1.7 * hop(fly, 0, 1), lerp(hands.z, bite.z, fly)); thrown.rotation.x = fly * 9
      },
      focus: 0.22, look: [1.5, 1.4, 0],
    })

    // ---------- Tromsø against Chelsea, 1997 ----------
    const match = kit.live(root, -6.5, G, -0.3), W = 1.12, D = 0.68
    match.rotation.y = -Math.PI / 2; match.scale.setScalar(1.25) // Romssa Arena lies north to south
    kit.box(match, '#5d9a58', 2.5, 0.05, 1.55); for (const s of [-1, 1]) { kit.box(match, '#ffffff', 2.24, 0.055, 0.025, 0, 0, s * D); kit.box(match, '#ffffff', 0.025, 0.055, 1.36, s * W, 0, 0); for (const z of [-0.26, 0.26]) kit.rod(match, '#ffffff', [s * W, 0, z], [s * W, 0.42, z], 0.022); kit.rod(match, '#ffffff', [s * W, 0.42, -0.26], [s * W, 0.42, 0.26], 0.022) }
    kit.box(match, '#ffffff', 0.025, 0.055, 1.36); const spot = kit.ring(match, '#ffffff', 0.22, 0.012, 0, 0.05, 0); spot.rotation.x = Math.PI / 2
    for (const s of [-1, 1]) { kit.rod(match, '#8b96a5', [s * 1.2, 0, -0.85], [s * 1.2, 1.15, -0.85], 0.025); kit.box(match, kit.glow('#fff4cf', '#e8eef2'), 0.3, 0.16, 0.06, s * 1.2, 1.12, -0.83); kit.halo(match, '#fff0c0', 1.6, s * 1.2, 1.2, -0.7, { strength: 0.5 }) }
    const drift = kit.live(match); kit.box(drift, '#fbfdff', 2.52, 0.1, 1.57)
    const football = kit.live(match); kit.ball(football, '#ff7a1f', 0.085); const lump = kit.live(match); kit.ball(lump, '#fbfdff', 0.17, 0, 0, 0, 0.13)
    const reds = [[-0.55, 0.25], [0.25, -0.3]].map(([x, z]) => ({ x, z, p: kit.person(match, x, 0.05, z, { coat: '#d8232f', trousers: '#ffffff', size: 1.1, hair: '#e0b04a' }) }))
    const blues = [[-0.05, 0.42], [0.72, 0.3]].map(([x, z]) => { const p = kit.person(match, x, 0.05, z, { coat: '#1f4fb0', trousers: '#1f4fb0', size: 1.1 }), s = kit.live(match, x, 0.05, z); kit.ball(s, '#ffffff', 0.21, 0, 0.16, 0); kit.ball(s, '#ffffff', 0.155, 0, 0.43, 0); kit.ball(s, '#ffffff', 0.12, 0, 0.64, 0); kit.cone(s, '#f0862f', 0.028, 0.15, 0, 0.64, 0.1, 8).rotation.x = Math.PI / 2; for (const u of [-0.045, 0.045]) kit.ball(s, '#241d2b', 0.018, u, 0.68, 0.105); kit.box(s, '#1f4fb0', 0.27, 0.06, 0.27, 0, 0.53, 0); return { x, z, p, s } })
    const boss = kit.person(match, 0.35, 0.02, 0.88, { coat: '#2a2f42', trousers: '#2a2f42', skin: '#a8714c', hair: '#2a1d1a', size: 1.15 }), board = kit.live(match, 0, 0, -0.85), text = kit.sign(board, 'TROMSØ 3–2 CHELSEA', 0.27, 0, 1.4, 0.02, { bg: '#ffd45e', ink: '#1c2230', font: '800 84px system-ui, sans-serif' }); text.name = 'score'; kit.box(board, '#1c2230', 2.72, 0.35, 0.03, 0, 1.225, 0); for (const s of [-0.8, 0.8]) kit.rod(board, '#1c2230', [s, 0, 0], [s, 1.25, 0], 0.03)
    secret('blizzard', match, {
      seconds: 10,
      cues: [[0.2, () => sound.tune('96:1 96:2', { bpm: 420, vol: 0.05, voice: 'glass' })], [1.1, () => sound.hiss({ from: 500, to: 1500, dur: 4.5, vol: 0.13 })], [0.7, () => sound.note(50, { voice: 'wood', dur: 0.1, vol: 0.2 })], [1.5, () => sound.note(50, { voice: 'wood', dur: 0.1, vol: 0.2 })], [4.1, () => sound.tune('67 64', { bpm: 200, vol: 0.07 })], [4.9, () => sound.glide(180, 420, { dur: 1.1, type: 'triangle', vol: 0.09 })], [6.15, () => { sound.tune('60 64 67 72:3', { bpm: 380, voice: 'brass', vol: 0.1 }); sound.hiss({ from: 700, to: 1100, dur: 2, vol: 0.12 }); sparks.burst(match.localToWorld(new T.Vector3(W, 0.4, 0)), { n: 55, colors: ['#ffffff', '#d8232f', '#ff7a1f'], up: 2.6 }) }], [8.5, () => { sound.hiss({ from: 1800, to: 500, dur: 0.4 }); for (const b of blues) sparks.burst(match.localToWorld(new T.Vector3(b.x, 0.5, b.z)), { n: 26, colors: ['#ffffff'], up: 1.6 }) }]],
      play(t, dt) {
        const depth = hold(t, 1.2, 3.8, 8.6, 9.7), lost = hold(t, 3.7, 4, 4.8, 5.1), joy = hold(t, 6.1, 6.3, 8.2, 8.6), top = lerp(-0.12, 0.09, depth) + 0.1
        drift.visible = depth > 0.02; drift.position.y = top - 0.1
        if (dt && t > 1 && t < 5.9) sparks.burst(match.localToWorld(new T.Vector3((dice(t, 1) - 0.5) * 2.5, 2.1, (dice(t, 2) - 0.5) * 1.6)), { n: 2, colors: ['#ffffff'], up: 0.1, speed: 0.5, gravity: 1.3, life: 1.7, size: 0.055, spread: 0.9 })
        // One pass, two passes, and the ball is gone. Then the snow scores.
        const a = ramp(t, 0.6, 1.3), b = ramp(t, 1.5, 2.6), under = ramp(t, 4.9, 6.1), done = ramp(t, 8.6, 9.6)
        const bx = lerp(lerp(lerp(lerp(-0.42, 0.25, a), -0.42, b), W + 0.02, under), -0.42, done), bz = lerp(lerp(lerp(lerp(0.36, -0.18, a), 0.36, b), 0, under), 0.36, done)
        football.position.set(bx, 0.13 + 0.2 * hop(t, 0.6, 1.3) + 0.2 * hop(t, 1.5, 2.6) + 1 * hop(t, 6.15, 7.3), bz); football.visible = t < 3 || t > 6.12; football.rotation.z = -t * 6 * (t < 2.6 ? 1 : 0)
        lump.visible = t > 2.9 && t < 6.15; lump.position.set(bx, top, bz); lump.scale.setScalar(1 + 0.25 * Math.sin(t * 20) * hold(t, 4.8, 5, 6, 6.1))
        reds.forEach(({ x, z, p }, i) => { p.g.position.set(x, 0.05 + 0.3 * joy * Math.abs(Math.sin(t * 7 + i)), z); p.head.rotation.y = lost * 0.9 * Math.sin(t * 7 + i); p.legR.rotation.x = -1.1 * (i ? hop(t, 1.35, 1.65) : hop(t, 0.45, 0.75)); p.armL.rotation.z = -2.6 * joy - 0.7 * lost; p.armR.rotation.z = 2.6 * joy + 0.7 * lost; p.g.rotation.y = 0.9 * hold(t, 0.1, 0.4, 2.5, 3) * (i ? -1 : 1) })
        blues.forEach(({ x, p, s }, i) => { const k = hold(t, 2.6 + i * 0.5, 4.2 + i * 0.5, 8.45, 8.55); s.visible = k > 0.02; s.scale.setScalar(Math.max(0.01, k * 1.1)); s.position.y = 0.05 + top * 0.5 * depth; p.g.visible = k < 0.9; p.g.position.x = x + 0.012 * Math.sin(t * 50) * hold(t, 1.6, 2, 4, 4.4); p.armL.rotation.z = p.armR.rotation.z = 0; p.armL.rotation.x = p.armR.rotation.x = -0.9 * hold(t, 1.6, 2, 8.6, 9.4) })
        const cross = hold(t, 2.6, 2.9, 7.8, 8.4); boss.g.visible = t > 0; boss.g.scale.setScalar(Math.max(0.01, 1.15 * hold(t, 0, 0.3, 9.5, 9.9))); boss.g.rotation.y = Math.PI * ramp(t, 0.3, 0.8) * (1 - ramp(t, 9.2, 9.8)); boss.g.position.y = 0.02 + 0.16 * cross * Math.abs(Math.sin(t * 9)); boss.armL.rotation.z = -cross * (1.9 + 0.7 * Math.sin(t * 13)); boss.armR.rotation.z = cross * (1.9 - 0.7 * Math.sin(t * 13))
        const show = hold(t, 6.3, 6.7, 8.8, 9.4); board.visible = show > 0.02; board.scale.setScalar(Math.max(0.01, show))
      },
      focus: 0.2, look: [0, 1.7, 0], photo: 7.3,
    })

    // ---------- Raketten ----------
    const pad = kit.live(root, 1.75, G, -2.15), kiosk = kit.live(pad), yolk = '#f2c230'
    pad.rotation.y = FACE - 0.35; pad.scale.setScalar(1.25) // on the square, facing the main street
    kit.disk(pad, '#cfd9e2', 0.42, 0.03)
    kit.disk(kiosk, yolk, 0.27, 0.52, 0, 0.03, 0, 0.27, 8); kit.disk(kiosk, '#ffffff', 0.29, 0.05, 0, 0.03, 0, 0.29, 8); kit.disk(kiosk, '#ffffff', 0.36, 0.05, 0, 0.54, 0, 0.33, 8); kit.cone(kiosk, '#a8382c', 0.33, 0.42, 0, 0.59, 0, 8); kit.cone(kiosk, '#a8382c', 0.12, 0.34, 0, 0.86, 0, 8); kit.ball(kiosk, '#e2b04a', 0.035, 0, 1.21, 0)
    kit.box(kiosk, kit.window, 0.26, 0.2, 0.04, 0, 0.27, 0.245); kit.box(kiosk, '#ffffff', 0.32, 0.03, 0.12, 0, 0.23, 0.28); for (const s of [-1, 1]) kit.box(kiosk, kit.window, 0.04, 0.18, 0.18, s * 0.245, 0.28, 0)
    const fins = [0, 1, 2, 3].map((i) => { const h = kit.live(kiosk); h.rotation.y = (i + 0.5) * (Math.PI / 2); const f = kit.live(h, 0.2, 0.05, 0); kit.cut(f, '#c8372d', [[0, 0], [0.24, -0.1], [0.24, 0.08], [0, 0.3]], 0.04); return f })
    const flame = kit.live(kiosk, 0, 0.02, 0); kit.cone(flame, kit.lit('#ff8a2a'), 0.2, 0.75).rotation.x = Math.PI; kit.cone(flame, kit.lit('#ffe27a'), 0.12, 0.5, 0, 0.01, 0).rotation.x = Math.PI
    const cook = kit.live(kiosk, 0, 0.36, 0.23); kit.ball(cook, '#f0c09a', 0.075, 0, 0, 0); kit.ball(cook, '#ffffff', 0.075, 0, 0.075, -0.01, 0.05); for (const s of [-1, 1]) kit.ball(cook, '#241d2b', 0.012, s * 0.028, 0.01, 0.07)
    const hungry = kit.person(pad, 0.62, 0.02, 0.32, { coat: '#2f8fd0', hat: '#c8372d', size: 1.15, turn: -0.5 }), stick = kit.live(hungry.armR, 0.03, -0.14, 0), raw = kit.live(stick), done = kit.live(stick)
    kit.rod(stick, '#8a6a4c', [0, 0, 0], [0, -0.05, 0.22], 0.01); for (const [g, c] of [[raw, '#e79a86'], [done, '#7a3a22']] as const) kit.rod(g, c, [-0.09, -0.05, 0.23], [0.09, -0.05, 0.23], 0.035)
    const loop = new T.CatmullRomCurve3([[0, 0, 0], [0, 1.6, 0], [0.4, 3.4, -0.6], [2.4, 4.4, -2], [3.6, 3.4, 0], [2, 2.7, 1.6], [0.2, 2.9, 0.6], [0, 1.5, 0], [0, 0, 0]].map((v) => new T.Vector3(...(v as [number, number, number]))))
    secret('rocket', pad, {
      seconds: 9.5,
      cues: [...[0.4, 1, 1.6].map((s): [number, () => void] => [s, () => sound.note(76, { voice: 'glass', dur: 0.2, vol: 0.1 })]), [2.2, () => { sound.note(88, { voice: 'glass', dur: 0.6, vol: 0.1 }); sound.hiss({ from: 300, to: 1400, dur: 2.6, vol: 0.26 }); sparks.burst(pad.localToWorld(new T.Vector3(0, 0.1, 0)), { n: 60, colors: ['#ffffff', '#dfe5ea', '#ffb347'], speed: 2.4, up: 0.8, size: 0.09 }) }], [4.4, () => sound.glide(400, 1100, { dur: 0.5, vol: 0.06 })], [6.6, () => sound.hiss({ from: 1200, to: 250, dur: 0.9, vol: 0.22 })], [7.2, () => { sound.note(38, { voice: 'wood', dur: 0.3, vol: 0.25 }); sparks.burst(pad.localToWorld(new T.Vector3(0, 0.1, 0)), { n: 40, colors: ['#ffffff', '#dfe5ea'], speed: 2, up: 0.7, size: 0.08 }) }], [7.7, () => sound.tune('72 76 79:2', { bpm: 330 })]],
      play(t, dt) {
        const k = part(t, 2.2, 7.2), e = k < 0.5 ? 2 * k * k * 0.5 + k * 0.5 : 1 - (2 * (1 - k) * (1 - k) * 0.5 + (1 - k) * 0.5), shake = 0.018 * Math.sin(t * 60) * hold(t, 0.5, 2, 2.5, 3)
        loop.getPoint(e, kiosk.position); kiosk.position.x += shake
        const lean = hold(t, 2.9, 3.7, 5.8, 6.6), d = loop.getTangent(Math.min(0.999, Math.max(0.001, e))); kiosk.rotation.set(d.z * lean * 0.8, 0, -d.x * lean * 0.9)
        const burn = hold(t, 2, 2.3, 7.05, 7.2); flame.visible = burn > 0.02; flame.scale.set(1, Math.max(0.01, burn * (0.9 + 0.25 * Math.sin(t * 45))), 1)
        if (dt && t > 2.3 && t < 6.9) sparks.burst(pad.localToWorld(kiosk.position.clone()), { n: 1, colors: ['#ffffff', '#e6ebef'], up: -0.3, speed: 0.3, gravity: 0, life: 1.4, size: 0.12 })
        const wing = hold(t, 0.3, 0.9, 7.8, 8.4); fins.forEach((f) => { f.visible = wing > 0.02; f.scale.setScalar(Math.max(0.01, wing)) })
        cook.position.z = 0.2 + 0.09 * hold(t, 0.2, 0.5, 9, 9.4); cook.rotation.z = 0.25 * Math.sin(t * 6) * hold(t, 2.5, 3, 7, 7.4)
        // The customer brought a sausage, and gets it grilled at lift-off.
        const wait = hold(t, 0.3, 0.8, 3, 3.6), yum = hold(t, 7.5, 7.9, 9, 9.4); hungry.armR.rotation.x = -1.35 * wait - 1.5 * yum; hungry.g.rotation.y = -0.5 - 0.9 * wait; hungry.g.rotation.z = -0.25 * hold(t, 2.2, 2.4, 2.9, 3.3); hungry.head.rotation.x = -0.6 * hold(t, 3, 3.5, 6.8, 7.2); hungry.g.position.y = 0.02 + 0.16 * yum * Math.abs(Math.sin(t * 7)); hungry.armL.rotation.z = -2.5 * yum
        raw.visible = !(t > 2.5 && t < 9.4); done.visible = !raw.visible
      },
      focus: 0.26, look: [0.8, 1.6, 0], photo: 3.2,
    })

    // ---------- the kittiwake hotel ----------
    const colony = kit.live(root, 1.2, 0, 3.3), hx = 0, hz = 0
    colony.rotation.y = FACE + 0.1; colony.scale.setScalar(1.15); root.updateMatrixWorld(true)
    const roof = (i: number) => colony.worldToLocal(pub.localToWorld(new T.Vector3(-0.72 + i * 0.29, 1.04, 0.05 + 0.2 * dice(i))))
    kit.box(colony, '#9b7a5c', 1.3, 0.06, 0.42, hx - 1.3, 0.24, hz + 0.1); kit.box(colony, '#9b7a5c', 1.7, 0.06, 0.95, hx, 0.24, hz); for (const u of [-0.75, 0.75]) for (const v of [-0.35, 0.35]) kit.disk(colony, '#6d5644', 0.05, 0.3, hx + u, 0, hz + v)
    const hy = 0.3, bz = hz - 0.2; kit.box(colony, '#2f8f8b', 1.24, 1.15, 0.08, hx, hy, bz); kit.box(colony, '#e8604c', 1.34, 0.07, 0.36, hx, hy + 1.15, bz + 0.1); for (const u of [-0.62, 0, 0.62]) kit.box(colony, '#f3ead6', 0.05, 1.15, 0.26, hx + u, hy, bz + 0.12); for (const v of [0.12, 0.45, 0.78]) kit.box(colony, '#f3ead6', 1.24, 0.045, 0.28, hx, hy + v, bz + 0.13)
    kit.sign(colony, 'HOTEL', 0.2, hx, hy + 1.33, bz + 0.12, { bg: '#1c2230', ink: '#ffd45e', font: '800 90px system-ui, sans-serif' }); for (const u of [-0.25, 0.25]) kit.rod(colony, '#33394a', [hx + u, hy + 1.2, bz + 0.1], [hx + u, hy + 1.3, bz + 0.1], 0.02)
    const kitty = (p: T.Object3D) => { const g = kit.gull(p, 0, 0, 0, 1.6, '#ffffff'), wings = g.children.slice(-2); g.scale.y = 2.1; kit.ball(g, '#8fa3b8', 0.1, -0.045, 0.018, 0, 0.045, 0.06); kit.ball(g, '#1f1a22', 0.012, 0.165, 0.045, 0.035); kit.ball(g, '#1f1a22', 0.012, 0.165, 0.045, -0.035); return Object.assign(g, { fold(k: number) { for (const w of wings) w.scale.z = k } }) }
    const beds: [number, number][] = [[-0.31, 0.5], [0.31, 0.83], [-0.31, 0.83], [0.31, 0.17], [-0.31, 0.17], [0.31, 0.5]]
    const birds = beds.map(([u, v], i) => { const g = kitty(colony), c = kit.live(g, 0.02, -0.12, 0); kit.box(c, ['#c8372d', '#e2a63c', '#5b9a63', '#8a5a9e', '#2f8fd0', '#d98d6a'][i], 0.11, 0.08, 0.05, 0, -0.06, 0); kit.rod(c, '#33251d', [0, 0.02, 0], [0, 0.08, 0], 0.01); return { g, bag: c, from: roof(i), to: new T.Vector3(hx + u, hy + v + 0.07, bz + 0.22) } })
    const porter = kit.person(colony, hx + 1.0, G - 0.0, hz + 0.18, { coat: '#a8382c', trousers: '#24304a', size: 1.2, hair: '#33251d' }), brolly = kit.live(porter.g, 0.13, 0.32, 0.05); kit.rod(brolly, '#33251d', [0, 0, 0], [0, 0.4, 0], 0.012); kit.cone(brolly, '#24304a', 0.3, 0.15, 0, 0.34, 0, 10); const mess = kit.live(brolly, 0, 0.42, 0); kit.ball(mess, '#ffffff', 0.13, 0.05, 0, 0.06, 0.04); kit.ball(mess, '#ffffff', 0.05, 0.17, -0.03, 0.1, 0.03); kit.box(colony, '#9b7a5c', 0.5, 0.06, 0.6, hx + 1, 0.24, hz + 0.1)
    const full = kit.live(colony, hx, hy + 1.33, bz + 0.15); kit.sign(full, 'FULL', 0.24, 0, 0, 0, { bg: '#c8372d', ink: '#ffffff', font: '800 90px system-ui, sans-serif' })
    const cry = (d = 0) => { sound.glide(900, 1500, { dur: 0.1, vol: 0.05, delay: d, type: 'triangle' }); sound.glide(900, 1500, { dur: 0.1, vol: 0.05, delay: d + 0.13, type: 'triangle' }); sound.glide(1600, 1000, { dur: 0.28, vol: 0.06, delay: d + 0.27, type: 'triangle' }) }
    secret('kittiwake', colony, {
      seconds: 9.5,
      cues: [[0.2, () => cry()], ...birds.map((_, i): [number, () => void] => [2 + i * 0.6, () => sound.note(84, { vol: 0.09, dur: 0.4 })]), [2.7, () => cry()], [4.6, () => cry()], [5.7, () => { sound.tune('60 60', { bpm: 380, voice: 'wood', vol: 0.15 }) }], [7, () => { sound.hiss({ from: 700, to: 200, dur: 0.2, vol: 0.2 }); sparks.burst(colony.localToWorld(new T.Vector3(hx + 1.15, 1.35, hz + 0.25)), { n: 12, colors: ['#ffffff'], up: 0.8, speed: 0.7 }) }], [7.4, () => cry()]],
      play(t) {
        birds.forEach(({ g, bag, from, to }, i) => {
          const s = 0.5 + i * 0.6, k = ramp(t, s, s + 1.5), back = ramp(t, 8.2 + i * 0.05, 9.2 + i * 0.05), f = k * (1 - back), air = hop(t, s, s + 1.5) + hop(t, 8.2 + i * 0.05, 9.2 + i * 0.05)
          g.position.lerpVectors(from, to, f); g.position.y += 0.9 * air; g.position.x += 0.35 * air * (i % 2 ? 1 : -1)
          const go = Math.atan2(from.z - to.z, to.x - from.x), rest = i % 2 ? -0.5 : -2.6; g.rotation.y = back > 0 && back < 1 ? go - Math.PI : back === 1 ? rest : t < s + 1.2 ? lerp(rest, go, ramp(t, s - 0.2, s + 0.2)) : lerp(go, -1.35, ramp(t, s + 1.2, s + 1.6)); g.flap(air > 0.02 ? t * 22 + i : Math.PI); g.fold(0.3 + 0.7 * Math.min(1, air * 4)); bag.visible = t > 0.2 + i * 0.1 && t < s + 1.5
          g.position.y += 0.04 * Math.abs(Math.sin(t * 9 + i)) * hold(t, 6, 6.2, 7.8, 8)
        })
        const no = hold(t, 5.7, 6, 8.2, 8.5); full.visible = no > 0.02; full.scale.set(1, Math.max(0.01, no), 1); full.rotation.z = 0.12 * no
        // Reception knows its guests, and has brought an umbrella.
        const open = hold(t, 6.1, 6.4, 8.6, 9); porter.armR.rotation.x = -1.2 * open; porter.armL.rotation.z = -2.2 * hold(t, 0.4, 0.8, 5.4, 5.8) * (1 + 0.15 * Math.sin(t * 8)); brolly.visible = open > 0.02; brolly.scale.set(Math.max(0.01, open), 1, Math.max(0.01, open)); mess.visible = t > 7 && t < 9
      },
      idle(t) { birds.forEach(({ g, from }, i) => { g.position.y = from.y + 0.05 * Math.max(0, Math.sin(t * 5 + i * 2)); const busy = Math.sin(t * 0.9 + i * 1.7) > 0.8; g.flap(busy ? t * 18 : Math.PI); g.fold(busy ? 0.8 : 0.3) }) },
      focus: 0.23, look: [-0.8, 0.9, 0.9], photo: 6.6,
    })

    // ---------- Prestvannet: skaters in winter, divers in summer ----------
    const pond = kit.live(root, lake[0], G, lake[1]), rim: [number, number][] = [[-1.35, -1.05], [-0.25, -1.4], [0.8, -0.6], [0.95, 0.4], [0.2, 1.15], [-1.1, 0.95], [-1.6, 0]]
    kit.area(pond, kit.water('#3f8fae', '#a5d9e2'), rim, { h: 0.04 }); const cover = kit.live(pond, -0.3, 0.03, 0); kit.area(cover, '#d3e6f0', rim.map(([x, z]): [number, number] => [x + 0.3, z]), { h: 0.05 })
    for (let i = 0; i < 26; i++) { const a = [0.35, 2.5, 4.4][i % 3] + 0.5 * dice(i, 3), x = -0.3 + 1.3 * Math.cos(a), z = 1.25 * Math.sin(a) - 0.1; kit.rod(pond, i % 2 ? '#c2a366' : '#a98d58', [x, 0, z], [x + 0.1 * (dice(i, 5) - 0.5), 0.16 + 0.2 * dice(i, 7), z + 0.08 * (dice(i, 9) - 0.5)], 0.013) } // reeds, in three clumps
    const skaters = ['#c8372d', '#24304a', '#5b9a63'].map((c, i) => { const p = kit.person(pond, 0, 0, 0, { coat: c, size: 1.05, hat: i ? undefined : '#f3ead6' }); for (const s of [-0.045, 0.045]) kit.box(p.g, '#dfe5ea', 0.015, 0.02, 0.15, s, -0.015, 0.02); if (i === 1) { kit.disk(p.head, '#1c2230', 0.12, 0.015, 0, 0.13, 0); kit.disk(p.head, '#1c2230', 0.075, 0.13, 0, 0.14, 0) } return p })
    /** Round the ice, leaning into the bend. The gentleman in the top hat glides on one leg. */
    const skate = (t: number, spin = 0) => skaters.forEach((p, i) => { const a = t * (0.5 + i * 0.12) + i * 2.1, r = 0.42 + i * 0.2; p.g.position.set(-0.3 + r * 1.15 * Math.cos(a), 0.095, r * Math.sin(a)); p.g.rotation.set(0, -a + spin * (8 + i * 3), -0.14); p.legL.rotation.x = i === 1 ? 0.95 : 0.5 * Math.sin(t * 3 + i); p.legR.rotation.x = i === 1 ? 0 : -0.5 * Math.sin(t * 3 + i); p.armL.rotation.z = -1.1; p.armR.rotation.z = 1.1 })
    const loon = (size: number) => { const g = kit.live(pond), slate = '#5f6b78'; g.scale.setScalar(size); kit.ball(g, '#4b4a4c', 0.24, 0, 0.05, 0, 0.1, 0.12); kit.ball(g, '#eef1f3', 0.16, 0.06, 0.015, 0, 0.07, 0.1); kit.rod(g, slate, [0.17, 0.08, 0], [0.24, 0.26, 0], 0.045); kit.ball(g, '#a8322b', 0.04, 0.245, 0.17, 0, 0.07, 0.036); kit.ball(g, slate, 0.06, 0.26, 0.29, 0, 0.05, 0.045); kit.cone(g, '#2b2f36', 0.02, 0.13, 0.31, 0.3, 0, 6).rotation.z = -1.25; for (const s of [-1, 1]) kit.ball(g, '#a8322b', 0.012, 0.29, 0.305, s * 0.037); const wings = [-1, 1].map((s) => { const w = kit.live(g, 0, 0.1, s * 0.08); kit.ball(w, '#4b4a4c', 0.075, -0.01, 0, s * 0.17, 0.014, 0.19); return w }); return Object.assign(g, { flap(k: number, out: number) { wings.forEach((w, i) => { w.rotation.x = (i ? -1 : 1) * k; w.scale.z = 0.25 + 0.75 * out }) } }) }
    const loons = [loon(1.35), loon(1.25)], fluff = kit.live(loons[0], -0.05, 0.14, 0); kit.ball(fluff, '#6b5a4c', 0.06, 0, 0.02, 0); kit.ball(fluff, '#6b5a4c', 0.04, 0.05, 0.075, 0); kit.cone(fluff, '#2b2f36', 0.01, 0.04, 0.085, 0.08, 0, 5).rotation.z = -Math.PI / 2
    const watcher = kit.person(pond, -1.75, 0, 0.75, { coat: '#5b9a63', hat: '#e2a63c', size: 1.15, turn: 1.9 }); kit.box(watcher.head, '#1c2230', 0.12, 0.05, 0.09, 0, 0.045, 0.1)
    const wail = (d = 0) => { sound.glide(420, 760, { dur: 0.5, type: 'triangle', vol: 0.09, delay: d }); sound.glide(760, 520, { dur: 0.6, type: 'triangle', vol: 0.09, delay: d + 0.5 }) }, plash = (x: number, z: number) => { sound.hiss({ from: 1500, to: 400, dur: 0.6, vol: 0.13 }); sparks.burst(pond.localToWorld(new T.Vector3(x, 0.1, z)), { n: 22, colors: ['#ffffff', '#a5d9e2'], up: 1.3, speed: 0.8, size: 0.05 }) }
    act('prestvannet', pond, {
      seconds: 10.5,
      cues: [[0.2, () => sound.tune('67:2 64 67 72:2 71 69 67:3', { bpm: 210, voice: 'glass', vol: 0.09 })], ...[0.5, 1.1, 1.7].map((s): [number, () => void] => [s, () => sound.hiss({ from: 3800, to: 2400, dur: 0.3, vol: 0.05 })]), [2.7, () => { sound.note(40, { voice: 'wood', dur: 0.2, vol: 0.2 }); sound.hiss({ from: 900, to: 300, dur: 0.7, vol: 0.12 }) }], [4.1, () => plash(-0.9, 0.2)], [4.5, () => plash(-0.6, -0.5)], [5.3, () => wail()], [6.1, () => sound.tune('88 91 88', { bpm: 420, vol: 0.06 })], [7.1, () => wail()], [9.2, () => sound.tune('79 84', { bpm: 300, voice: 'glass', vol: 0.07 })]],
      play(t) {
        const cold = 1 - hold(t, 2.6, 3.4, 9, 9.9), on = t < 5 ? 1 - ramp(t, 2.2, 2.6) : ramp(t, 9.9, 10.4)
        cover.scale.set(Math.max(0.01, cold), 1, Math.max(0.01, cold)); cover.visible = cold > 0.02
        skate(t * (t < 5 ? 2.4 : 1), t < 5 ? ramp(t, 0.9, 2.2) : 0); skaters.forEach((p) => { p.g.visible = on > 0.02; p.g.scale.setScalar(Math.max(0.01, 1.05 * on)) })
        loons.forEach((g, i) => {
          const a = 3.2 + i * 0.4, land = part(t, a, a + 1), leave = part(t, 8.2 + i * 0.2, 9.1 + i * 0.2), glide = ramp(t, a + 0.9, a + 1.9), swim = t - a - 1.5
          g.visible = land > 0 && leave < 1
          const x = -0.3 + 0.5 * Math.cos(swim * 0.55 + i * 2.6), z = 0.48 * Math.sin(swim * 0.55 + i * 2.6), sx = -1 + i * 0.3, sz = 0.2 - i * 0.7
          g.position.set(lerp(lerp(-4.2, sx, land), x, glide) + 4.4 * leave ** 2, 0.06 + 1.9 * (1 - land) ** 1.5 + 2.2 * leave ** 1.5, lerp(lerp(1.4 - i, sz, land), z, glide) - leave)
          g.rotation.set(0, leave > 0 || glide < 0.5 ? 0.1 : -(swim * 0.55 + i * 2.6) - Math.PI / 2, 0.25 * (land < 1 ? 1 : 0) + 0.3 * hop(leave, 0, 1)); const air = land < 1 || leave > 0 ? 1 : 0; g.flap(air ? Math.sin(t * 24 + i) * 0.7 : 0, air)
        })
        const small = pop(part(t, 5.9, 6.3)) * (1 - ramp(t, 7.9, 8.2)); fluff.visible = small > 0.02; fluff.scale.setScalar(Math.max(0.01, small))
        const peep = hold(t, 5, 5.4, 9, 9.4); watcher.g.visible = peep > 0.02; watcher.g.scale.setScalar(Math.max(0.01, 1.15 * peep)); watcher.armL.rotation.x = watcher.armR.rotation.x = -2; watcher.g.rotation.x = 0.12 * Math.sin(t * 3)
      },
      idle: (t) => skate(t),
      focus: 0.2, look: [-0.3, 0.5, 0], photo: 6.9,
    })

    // ---------- the botanic garden: a year in a hurry ----------
    const bed = kit.live(root, 4.9, G, -16.3); bed.rotation.y = FACE; bed.scale.setScalar(1.15)
    kit.disk(bed, '#86ad62', 1.2, 0.05, 0, 0, 0, 1.15, 28); kit.path(bed, '#d9cdb4', [[-1.1, 0.35], [-0.4, 0.15], [0.2, 0.5], [1, 0.45]], 0.16, { y: 0.06 })
    for (const [x, z, k] of [[-0.75, -0.35, 0.26], [-0.45, -0.6, 0.34], [0.35, -0.55, 0.38], [0.7, -0.2, 0.24], [-0.15, -0.2, 0.2], [0.55, 0.75, 0.18]]) { kit.ball(bed, '#8b8f93', k, x, 0.06, z, k * 0.8, k * 0.85); kit.ball(bed, '#a7a86f', k * 0.45, x + k * 0.5, k * 0.6, z + k * 0.35, k * 0.12, k * 0.3) }
    const quilt = kit.live(bed); kit.disk(quilt, '#fbfdff', 1.24, 0.09, 0, 0, 0, 1.18, 28); for (const [x, z, k] of [[-0.45, -0.6, 0.3], [0.35, -0.55, 0.34], [-0.75, -0.35, 0.2], [0.7, -0.2, 0.2]]) kit.ball(quilt, '#fbfdff', k, x, k * 0.62, z, k * 0.42, k * 0.8)
    kit.rod(bed, '#6b4a35', [-0.95, 0, 0.72], [-0.95, 0.42, 0.72], 0.02); kit.sign(bed, 'BOTANISK HAGE', 0.13, -0.8, 0.46, 0.74, { bg: '#2f6f4a', ink: '#ffffff', font: '700 84px system-ui, sans-serif' })
    // Blue poppies from the Himalayas, cushions of pink from the high Arctic, and yellow ones from everywhere.
    const plants = Array.from({ length: 20 }, (_, i) => {
      const a = i * 2.4, d = 0.28 + 0.75 * Math.sqrt((i + 0.5) / 20), g = kit.live(bed, d * Math.cos(a), 0.05, d * Math.sin(a) * 0.95), tall = i % 3 === 0
      if (tall) { kit.rod(g, '#5f8f4a', [0, 0, 0], [0.02, 0.36, 0], 0.014); for (let k = 0; k < 5; k++) kit.ball(g, '#3f7fe0', 0.055, 0.02 + 0.06 * Math.cos(k * 1.257), 0.38, 0.06 * Math.sin(k * 1.257), 0.025, 0.05); kit.ball(g, '#ffd45e', 0.032, 0.02, 0.4, 0) }
      else { kit.ball(g, '#6b9a4d', 0.12, 0, 0.02, 0, 0.07); for (let k = 0; k < 5; k++) kit.ball(g, i % 3 === 1 ? '#d9468f' : '#ffd23c', 0.034, 0.08 * Math.cos(k * 1.257), 0.09, 0.08 * Math.sin(k * 1.257), 0.026) }
      return g
    })
    const months = ['APRIL', 'MAY', 'JULY', 'OCTOBER', 'NOVEMBER'].map((m, i) => { const g = kit.live(bed, 0, 1.45, -0.35); kit.sign(g, m, 0.26, 0, 0, 0, { bg: ['#dfe9f1', '#cfe6b8', '#ffd45e', '#d98d4a', '#3a4a70'][i], ink: i === 4 ? '#ffffff' : '#24304a', font: '800 88px system-ui, sans-serif' }); g.visible = false; return g }), from = [0.2, 1.5, 3, 6.3, 8.2, 9.7]
    const gardener = kit.person(bed, 0.95, 0.05, 0.75, { coat: '#3f7f5a', trousers: '#5b4a3a', hat: '#e2c27a', size: 1.05, turn: -0.4 }), can = kit.live(gardener.armR, 0.03, -0.2, 0.05); kit.disk(can, '#d8573c', 0.05, 0.09); kit.rod(can, '#d8573c', [0, 0.03, 0.04], [0, 0.1, 0.13], 0.012)
    const noon = kit.live(bed); kit.ball(noon, kit.lit('#ffd45e'), 0.16); kit.halo(noon, '#ffd98a', 1.2, 0, 0, 0, { always: true, strength: 0.6 })
    const bees = [0, 1, 2].map(() => { const g = kit.live(bed); kit.ball(g, '#e9b23b', 0.035, 0, 0, 0, 0.028, 0.028); kit.box(g, '#2b2430', 0.016, 0.058, 0.058, 0, -0.029, 0); kit.ball(g, '#ffffff', 0.016, 0, 0.035, 0, 0.012, 0.045); return g })
    act('garden', bed, {
      seconds: 10,
      cues: [[0.3, () => sound.tune('60:2 64:2', { bpm: 130, voice: 'glass', vol: 0.08 })], [1.5, () => sound.hiss({ from: 700, to: 1800, dur: 1.1, vol: 0.07 })], ...plants.map((_, i): [number, () => void] => [2.4 + i * 0.09, () => sound.note(60 + [0, 2, 4, 7, 9][i % 5] + 12 * Math.floor(i / 7), { voice: 'glass', dur: 0.25, vol: 0.07 })]), [4.4, () => sound.tune('79 76 79 84 79 76 79 84', { bpm: 420, voice: 'glass', vol: 0.05 })], [6.3, () => sound.glide(520, 260, { dur: 1.2, type: 'triangle', vol: 0.07 })], [8.3, () => sound.tune('64:2 60:3', { bpm: 130, voice: 'glass', vol: 0.08 })]],
      play(t) {
        const bare = hold(t, 1.4, 2.7, 8.2, 9.4), k = 1 - bare; quilt.scale.set(Math.max(0.01, k), Math.max(0.01, k), Math.max(0.01, k)); quilt.visible = k > 0.02
        plants.forEach((g, i) => { const up = pop(part(t, 2.4 + i * 0.09, 2.9 + i * 0.09)), gone = ramp(t, 6.5 + i * 0.05, 7.6 + i * 0.05); g.visible = up * (1 - gone) > 0.02; g.scale.set(Math.max(0.01, up), Math.max(0.01, up * (1 - gone)), Math.max(0.01, up)); g.rotation.z = 0.09 * Math.sin(t * 4 + i) + 0.6 * gone })
        months.forEach((g, i) => { const s = t > from[i] && t < from[i + 1] ? pop(part(t, from[i], from[i] + 0.25)) * (1 - ramp(t, from[i + 1] - 0.15, from[i + 1])) : 0; g.visible = s > 0.02; g.scale.setScalar(Math.max(0.01, s)) })
        // In July the sun goes round and round, and nobody gets any sleep.
        const high = hold(t, 2.8, 3.3, 6.2, 6.7), a = t * 4.2; noon.visible = high > 0.02; noon.scale.setScalar(Math.max(0.01, high)); noon.position.set(1.5 * Math.cos(a), 1 + 0.18 * Math.sin(a), 1.2 * Math.sin(a))
        bees.forEach((g, i) => { g.visible = high > 0.3; g.position.set(0.8 * Math.sin(t * 2.3 + i * 2), 0.6 + 0.1 * Math.sin(t * 9 + i), 0.7 * Math.cos(t * 1.9 + i * 2.6)); g.rotation.y = t * 3 + i })
        const busy = hold(t, 2.6, 2.9, 6, 6.3), b = 0.7 + ramp(t, 2.6, 6.3) * TAU * 2, x = lerp(0.95, 1.02 * Math.cos(b), busy), z = lerp(0.75, 1.02 * Math.sin(b), busy); gardener.g.position.set(x, 0.05, z); gardener.g.rotation.y = lerp(-0.4, -b, busy > 0.5 ? 1 : 0); gardener.walk(t * 16, busy * 0.9); gardener.armR.rotation.x = busy > 0.5 ? -1.2 : 0
        const tired = hold(t, 7, 7.4, 9.2, 9.7); gardener.head.rotation.x = 0.55 * tired; gardener.armL.rotation.z = -0.9 * hold(t, 6.6, 6.9, 7.2, 7.6)
      },
      focus: 0.19, look: [0, 0.6, 0], photo: 4.9,
    })

    // ---------- Telegrafbukta: every other day ----------
    const bay = kit.live(root, -10.35, 0, 10.05), suits = ['#24304a', '#c8372d']; bay.rotation.y = -0.95; bay.scale.setScalar(1.12) // +z is out to sea
    kit.area(bay, '#e9dcbd', [[-2.3, -0.5], [2.3, -0.5], [2, 0.35], [0.8, 0.75], [-0.7, 0.75], [-2, 0.35]], { h: 0.14 }); kit.area(bay, '#4f9fb0', [[-2.4, 0], [2.4, 0], [2, 1], [0, 1.6], [-2, 1]], { h: 0.02 })
    for (const s of [-1, 1]) { kit.ball(bay, '#80858c', 0.42, s * 1.55, 0.1, 0.75, 0.3, 0.36); kit.ball(bay, '#969ba1', 0.3, s * 1.2, 0.06, 0.95, 0.24, 0.28); kit.rod(bay, '#f2efe8', [s * 1.6, 0.35, 0.75], [s * 1.6, 1, 0.75], 0.014); kit.box(bay, s < 0 ? suits[0] : suits[1], 0.26, 0.16, 0.012, s * 1.6 + 0.14, 0.82, 0.75) }
    kit.house(bay, '#b8322a', -1.35, -1.15, { w: 0.5, d: 0.6, h: 0.4, y: G, roof: '#ffffff', chimney: false }) // where the cable came ashore
    kit.box(bay, '#9b7a5c', 0.7, 0.05, 1.5, 0, 0.24, 0.55); for (const x of [-0.28, 0.28]) for (const z of [0.3, 1.2]) kit.disk(bay, '#6d5644', 0.035, 0.3, x, -0.02, z)
    kit.house(bay, '#f3ead6', 0, 0.12, { w: 0.62, d: 0.55, h: 0.5, y: 0.28, roof: '#4d8f8b', chimney: false })
    const today = kit.live(bay, 0, 1.28, 0.42), boards = [['MEN', suits[0]], ['WOMEN', suits[1]], ['EVERYBODY', '#5b9a63']].map(([w, c]) => { const g = kit.live(today); kit.sign(g, w, 0.2, 0, 0, 0, { bg: c, ink: '#ffffff', font: '800 88px system-ui, sans-serif' }); return g }), notice = (i: number) => boards.forEach((g, j) => (g.visible = i === j))
    const swimmers = Array.from({ length: 6 }, (_, i) => { const s = i < 3 ? -1 : 1, p = kit.person(bay, 0, 0, 0, { coat: i < 3 ? suits[0] : suits[1], trousers: '#f0c09a', hair: ['#6d4630', '#e0b04a', '#33251d'][i % 3], size: 1.15 }); kit.ring(p.g, '#ffffff', 0.09, 0.013, 0, 0.24, 0).rotation.x = Math.PI / 2; if (s > 0) kit.ball(p.head, ['#ffd45e', '#ffffff', '#5fb0a8'][i % 3], 0.095, 0, 0.1, -0.012, 0.07); return { p, s, n: i % 3, turns: (s < 0 ? [[0.9, 2.9], [6.5, 8.5]] : [[3.7, 5.6], [6.5, 8.5]]) as [number, number][] } })
    const dunk = (s: number, d: number) => { sound.hiss({ from: 1600, to: 300, dur: 0.4, vol: 0.12, delay: d }); sparks.burst(bay.localToWorld(new T.Vector3(s * 1.05, 0.1, 1.75)), { n: 26, colors: ['#ffffff', '#a9ddec'], up: 2, speed: 0.9, size: 0.06 }) }
    secret('bathing', bay, {
      seconds: 9.8,
      cues: [[0.2, () => sound.tune('55 60', { bpm: 260, voice: 'brass', vol: 0.09 })], [1.5, () => dunk(-1, 0)], [1.8, () => dunk(-1, 0)], [3.1, () => sound.tune('60 67', { bpm: 260, voice: 'brass', vol: 0.09 })], [4.3, () => dunk(1, 0)], [4.6, () => dunk(1, 0)], [5.9, () => sound.tune('60 64 67 72:2', { bpm: 320, voice: 'brass', vol: 0.09 })], [7.1, () => { dunk(-1, 0); dunk(1, 0.05) }], [7.4, () => { dunk(1, 0); sound.tune('72 76 79 84:2', { bpm: 380, voice: 'glass' }) }]],
      play(t) {
        const act = t > 0 && t < 3.1 ? 0 : t < 5.9 && t > 0 ? 1 : t > 0 && t < 9.5 ? 2 : 0; notice(act); today.rotation.x = 0.5 * (boing(t, 3.1, 14, 4) + boing(t, 5.9, 14, 4))
        for (const { p, s, n, turns } of swimmers) {
          const on = hold(t, 0.1 + n * 0.1, 0.5 + n * 0.1, 9.1, 9.6), x = s * (0.72 + n * 0.34); p.g.visible = on > 0.02; p.g.scale.setScalar(Math.max(0.01, 1.15 * on))
          let wet = 0, air = 0
          for (const [a, b] of turns) { const o = n * 0.15; wet += ramp(t, a + o, a + o + 0.6) - ramp(t, b + o, b + o + 0.5); air += hop(t, a + o, a + o + 0.6) + 0.5 * hop(t, b + o, b + o + 0.5) }
          p.g.position.set(x, lerp(0.15, -0.24 + 0.03 * Math.sin(t * 5 + n), wet) + 0.75 * air, lerp(0.45, 1.75 + 0.1 * n, wet)); p.g.rotation.y = wet > 0.9 ? Math.PI + 0.6 * Math.sin(t * 2 + n) : air > 0.05 ? 0 : -s * 0.7 * hold(t, 1, 1.4, 5.6, 6.2)
          const glee = Math.max(air, wet > 0.9 ? 0.8 + 0.2 * Math.sin(t * 13 + n) : 0); p.armL.rotation.z = -2.6 * glee; p.armR.rotation.z = 2.6 * glee; p.walk(t * 15, 0.5 * Math.min(1, air * 2)) ; p.g.position.x += wet < 0.05 && glee < 0.05 ? 0.01 * Math.sin(t * 40) : 0
        }
      },
      idle(t) { notice(Math.sin(t * 0.7) > 0 ? 0 : 1); today.rotation.x = 0.06 * Math.sin(t * 2) },
      focus: 0.22, look: [0, 0.6, 0.7], photo: 7.5,
    })

    // ---------- everyday life: the coastal steamer, the plane from the south and the traffic on the bridge ----------
    const steamer = carries(kit.live(root), 'coast'); kit.cut(steamer, '#23262f', [[-1.05, 0.3], [-1, 0], [0.85, 0], [1.2, 0.34]], 0.5, 0, -0.06); kit.box(steamer, '#c8372d', 1.9, 0.04, 0.52, -0.08, 0.1); kit.box(steamer, '#ffffff', 1.75, 0.2, 0.46, -0.12, 0.26); kit.box(steamer, kit.window, 1.65, 0.05, 0.47, -0.12, 0.34); kit.box(steamer, '#ffffff', 1.35, 0.17, 0.42, -0.1, 0.46); kit.box(steamer, kit.window, 1.28, 0.05, 0.43, -0.1, 0.52); kit.box(steamer, '#ffffff', 0.4, 0.13, 0.4, 0.3, 0.63); kit.box(steamer, kit.window, 0.41, 0.05, 0.41, 0.3, 0.67); kit.box(steamer, '#c8372d', 0.2, 0.24, 0.2, -0.35, 0.63); kit.box(steamer, '#ffffff', 0.205, 0.06, 0.205, -0.35, 0.73); kit.rod(steamer, '#d5dbe0', [0.85, 0.3, 0], [0.85, 0.85, 0], 0.015)
    const lane2 = new T.CatmullRomCurve3([[-11, 17.3], [-6.2, 14.6], [-1.6, 12.6], [2.4, 8.7], [5, 4.6], [5.2, 0.6], [5.25, -2.6], [6.6, -6.4], [8.9, -11], [11, -14.6], [11.6, -17.6]].map(([x, z]) => new T.Vector3(x, 0, z)))
    waters('coast', { lane: sketch([[-11, 17.3], [-6.2, 14.6], [-1.6, 12.6], [2.4, 8.7], [4.1, 4.8], [3.7, 1.6, 'Tromsø'], [4.9, -1], [5.6, -3.6], [6.8, -6.6], [8.9, -11], [9.9, -14.4], [10, -17.6], [10.5, -20.4], [11.7, -22.6], [12.4, -24.4], [13, -28]]), size: 4, far: 2.8 })
    const jet = (p: T.Object3D, tail: string) => { const g = kit.live(p); kit.ball(g, '#ffffff', 0.42, 0, 0.12, 0, 0.085, 0.085); kit.box(g, '#e3e8ec', 0.17, 0.02, 0.86, 0, 0.09, 0); kit.box(g, '#e3e8ec', 0.09, 0.016, 0.32, -0.34, 0.15, 0); kit.cut(g, tail, [[-0.42, 0.14], [-0.26, 0.14], [-0.38, 0.36], [-0.46, 0.36]], 0.025); for (const s of [-0.2, 0.2]) kit.ball(g, '#7d8791', 0.07, 0.05, 0.055, s, 0.035, 0.035); return g }
    const [r0x, r0z] = at(69.6765, 18.917), [r1x, r1z] = at(69.69, 18.919), way = Math.atan2(r0z - r1z, r1x - r0x), arrival = jet(root, '#1f3468'), parked = jet(root, '#2f8f5a'); parked.position.set(-5, G + 0.02, -14.7); parked.rotation.y = way + 1.5
    { const g = kit.group(root, -4.35, G, -14.7); g.rotation.y = way; kit.block(g, '#dfe4e8', 1.5, 0.4, 0.45, 0, 0, { roof: '#ffffff', floors: 1, lit: 0.9 }); kit.disk(g, '#ffffff', 0.08, 0.75, -0.95, 0, 0); kit.disk(g, kit.window, 0.14, 0.12, -0.95, 0.75, 0, 0.17, 10) }
    const commuters = ['#f3ead6', '#c8372d', '#4d8f8b'].map((c) => kit.car(root, c)), onward = new T.Vector3()
    every((t) => {
      const s = (t / 70 + 0.3) % 1; lane2.getPointAt(s, steamer.position); steamer.position.y = 0.02 * Math.sin(t * 1.4); lane2.getTangentAt(s, onward); steamer.rotation.set(0.02 * Math.sin(t * 1.1), Math.atan2(-onward.z, onward.x), 0); steamer.scale.setScalar(Math.max(0.01, Math.min(1, s * 25, (1 - s) * 25)))
      // Down from the south, along the runway, and gone behind the hangar until the next one.
      const f = (t % 26) / 26, down = part(f, 0.05, 0.4), roll = 1 - (1 - part(f, 0.4, 0.6)) ** 2, k = lerp(-1.6, 0.12, down) + 0.72 * roll; arrival.visible = f > 0.05 && f < 0.75
      arrival.position.set(lerp(r0x, r1x, k), G + 0.03 + 4.2 * (1 - down) ** 1.3, lerp(r0z, r1z, k)); arrival.rotation.set(0, way, down < 1 ? -0.12 + 0.2 * ramp(down, 0.8, 1) : 0); arrival.scale.setScalar(Math.max(0.01, Math.min(1, (f - 0.05) * 30, (0.75 - f) * 20)))
      commuters.forEach((c, i) => { const q = (t / 17 + i / 3) % 1; c.visible = !opening && q > 0.02 && q < 0.98; if (c.visible) drive(c, q) })
    })

    // ---------- the northern lights ----------
    const cur = new T.CatmullRomCurve3(Array.from({ length: 9 }, (_, i) => new T.Vector3(-27 + i * 6.75, 7 + 1.1 * Math.sin(i * 1.3), -20 + 3 * Math.sin(i * 1.7)))), n = 140, pos: number[] = [], uv: number[] = [], ix: number[] = []
    for (let i = 0; i <= n; i++) { const v = cur.getPoint(i / n); pos.push(v.x, v.y, v.z, v.x, v.y + 8, v.z - 2); uv.push(i / n, 0, i / n, 1); if (i < n) { const k = i * 2; ix.push(k, k + 2, k + 1, k + 1, k + 2, k + 3) } }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex(ix)
    const wild = { value: 0 }, shown = { value: 1 }
    const glow = new T.ShaderMaterial({
      transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { time: clock.time, night: clock.night, wild, shown },
      vertexShader: 'varying vec2 v;uniform float time,wild;void main(){v=uv;vec3 p=position;p.z+=(sin(uv.x*14.+time*.8)+sin(uv.x*31.-time*1.3)*.4)*(.7+wild);p.y+=sin(uv.x*9.+time*.6)*(.3+wild*.9);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
      fragmentShader: `varying vec2 v;uniform float time,night,wild,shown;
        void main(){
          float s=.55+.25*sin(v.x*70.+time*1.1+sin(v.x*23.)*3.)+.2*sin(v.x*151.-time*1.9);
          float up=smoothstep(0.,.09,v.y)*pow(1.-v.y,1.7),ends=smoothstep(0.,.15,v.x)*smoothstep(1.,.85,v.x);
          vec3 c=mix(vec3(.2,1.,.55),mix(vec3(.45,.3,1.),vec3(1.,.25,.6),wild),smoothstep(.12,.8,v.y));
          gl_FragColor=vec4(c,s*up*ends*night*shown*(.75+wild*.7));
        }`,
    })
    const sky = kit.live(root), sheet = new T.Mesh(geo, glow)
    sky.rotation.y = FACE; sheet.userData.keep = true; sheet.frustumCulled = false
    sky.add(sheet)
    every(() => { shown.value = 1 - resident.hidden; resident.hidden = 0; sheet.visible = night() > 0.3 && shown.value > 0 })
    secret('aurora', sky, {
      seconds: 7, when: 'night',
      cues: [[0.1, () => sound.tune('76:2 83:2 81:1 79:1 83:3 88:4', { bpm: 150, voice: 'glass', vol: 0.09 })], [0.3, () => sound.hiss({ from: 700, to: 2400, dur: 4, vol: 0.05 })]],
      play(t) { wild.value = hold(t, 0.1, 1.6, 5, 6.8) },
      focus: 1, photo: 3,
    })
  },
})
