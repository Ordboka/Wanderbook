import { carries } from '@/core/voyage'
import * as T from 'three'
import * as vehicles from '@/locations/norway/vehicles'
import { defineScene } from '@/core/types'
import { readBorder } from '@/engine/border'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import { onRails } from '@/engine/lane'
import { home } from '@/locations/norway/home'
import border from './border.json'
import place from './location'
import { bear, berryPicker, dogWalker, cup, dancer, express, flyingHill, fridheim, goat, hat, hatGirl, jumper, mossTroll, plough, referee, steamTrain, uvdal, warm, waterwheel } from './models'
import { AWAY, RIM, autumn, doll, limb, readLand, show, trail } from './parts'
import { drive } from './ways'

// Where things stand, and how much level ground they need.
const SITES = {
  kast: [60.79, 9.0, 1.15], hemsedal: [60.815, 8.4, 1.6], ice: [60.475, 8.3, 1.15], heat: [60.575, 9.22, 0.75], bear: [60.435, 9.711, 0.95], steam: [60.1226, 9.8488, 0.5], model: [60.020, 9.418, 1.05],
  blue: [59.9204, 9.77, 1.4], vikersund: [59.918, 10.145, 1.4], view: [60.05, 10.335, 0.9], logs: [60.15, 10.37, 0.3], uvdal: [60.285, 8.8, 1.12], coins: [60.25, 8.91, 0.85], kongsberg: [59.66, 9.65, 0.85], drammen: [59.74, 10.2, 0.65],
  linneslia: [59.8386, 10.2616, 0.45], fyrisjoen: [60.3444, 9.4634, 0.6], hogevarde: [60.2972, 9.4666, 0.12],
} satisfies Record<string, [number, number, number]>
/** The villa in the lake Krøderen, and how much water it needs around it to be on an island. */
const ISLE: [number, number, number] = [60.1672, 9.6316, 1.55]

export default defineScene(place, {
  // Seen from Telemark in the south-west: the roof of southern Norway on the left, the fjord on the right, and everything that runs from one to the other.
  view: { yaw: 13, pitch: 51, distance: 53, target: [0.4, 0, 0.2], portrait: { yaw: -58, pitch: 52, distance: 70, target: [5.6, 0, -6.6] } },
  north: 360 - AWAY,
  sky: { day: ['#6aa7cf', '#f3e6cf'] },
  build({ kit, root, sound, sparks, secret, act, every, locate, beyond, night, waters }) {
    const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z), blue = kit.water('#2f6f95', '#86c4d4')
    kit.island(root, { ...RIM, top: kit.water('#256f97', '#7cc6d6'), soil: '#2c6d92', rock: '#69707c' })
    const land = readLand(Object.values(SITES) as [number, number, number][], [ISLE]), { at, ways } = land, { own, draw } = readBorder(border, land)
    locate(land.locate); beyond({ own, height: land.height })

    // ---------- who lives where ----------
    // The footpath from the cabins by Fyrisjøen, in Flå, to the top of Høgevarde. The trees keep off it.
    const [topX, topZ] = at(60.2972, 9.4666), HIKE: P2[] = ([[-0.65, -1.19], [-0.3, -1.12], [-0.17, -0.84], [-0.3, -0.54], [-0.15, -0.29], [-0.05, -0.12]] as P2[]).map(([x, z]) => [topX + x, topZ + z]), hike = new T.CatmullRomCurve3(HIKE.map(([x, z]) => V(x, 0, z))), steps = hike.getSpacedPoints(30)
    const [fx, fz] = at(ISLE[0], ISLE[1]), LIER = land.locate(59.8386, 10.2616), LOOK = 1, bergen = ways.main, snowAt = bergen.near(-15.45, -0.5), taken: [x: number, z: number, r: number][] = Object.values(SITES).map(([a, b, r]) => [...at(a, b), r + 0.2] as [number, number, number])
    waters('bergen', { lane: onRails([[ways.main]], [[19.8, 3.2, 'Drammen'], [-13.47, -2.4, 'Geilo']]), size: 1.4, far: 1.4 }); waters('sorland', { lane: onRails([[ways.main, undefined, [15.96, 3.9]], [ways.kongsberg]], [[19.8, 3.2, 'Drammen'], [14.76, 8.79, 'Kongsberg']]), size: 1.4, far: 1.4 })
    taken.push([LIER.x + Math.sin(LOOK) * 0.75, LIER.z + Math.cos(LOOK) * 0.75, 0.2], [fx, fz, ISLE[2] + 0.35]) // nothing in front of the bedroom window
    taken.push([8.7, -1.6, 0.3], [17.3, -7, 0.3]) // nor in front of the troll's bridge and the Kjerraten
    for (let i = -2; i < 3; i++) { const p = bergen.at(snowAt + i * 0.55); taken.push([p.x, p.z, 0.75]) } // the snow drift
    const KJERRAT = [at(60.122, 10.345), at(60.165, 10.5)]; for (let i = 0; i < 9; i++) taken.push([lerp(KJERRAT[0][0], KJERRAT[1][0], i / 8), lerp(KJERRAT[0][1], KJERRAT[1][1], i / 8), 0.5])
    const free = (x: number, z: number, r: number) => ways.free(x, z) > r + 0.04 && taken.every(([a, b, c]) => Math.hypot(x - a, z - b) > c + r) && steps.every((v) => Math.hypot(v.x - x, v.z - z) > r + 0.06) && land.out(x, z) < RIM.r - 0.7
    const homes: { x: number; z: number; turn: number; i: number; n: number; k: number }[] = []
    for (const [k, [lat, lon, n]] of ([[60.533, 8.23, 9], [60.69, 8.97, 8], [60.63, 8.58, 6], [60.565, 9.08, 6], [60.43, 9.5, 5], [60.17, 10.29, 13], [59.95, 9.96, 6], [59.88, 9.93, 5], [59.77, 9.93, 8], [59.745, 10.08, 9], [59.755, 10.25, 8], [59.71, 10.15, 7], [60.86, 8.56, 7], [60.27, 8.95, 4], [59.86, 9.49, 4], [59.49, 10.0, 4], [59.68, 9.7, 8], [59.65, 9.58, 5], [60.06, 9.56, 4], [60.24, 9.95, 3], [60.03, 10.28, 5], [60.02, 9.3, 3], [60.52, 8.02, 4], [59.61, 10.4, 5], [59.8, 10.25, 5], [59.8386, 10.2616, 5]] as const).entries()) {
      const [x, z] = at(lat, lon)
      for (let i = 0, built = 0; i < 200 && built < n; i++) {
        const a = i * 2.4, d = 0.24 * Math.sqrt(i), u = x + Math.cos(a) * d, v = z + Math.sin(a) * d
        if (!own(u, v) || !land.level(u, v, 0.24, 0.2) || !land.level(u, v, 0.42, 0.4) || land.height(u, v) < 0.1 || land.wet(u, v, 0.34) || !free(u, v, 0.29)) continue
        homes.push({ x: u, z: v, turn: dice(k, 5) * 1.2 - 0.6 + (dice(i, lat) > 0.6 ? Math.PI / 2 : 0), i, n: built, k }); taken.push([u, v, 0.29]); land.plot(u, v, 0.27); built++
      }
    }
    const height = land.dress(kit, root, land.build(kit, root, (m, steep, wobble, x, z) => (own(x, z) ? autumn(m, steep, wobble, x, z) : m > 1420 ? '#e4e8e6' : wobble > 0.5 ? '#b9bba8' : '#b4b6a3'), 0.21), blue)
    draw(kit, root, { inside: (x, z) => land.out(x, z) < RIM.r - 0.2 && !land.wet(x, z) && ways.free(x, z) > 0.12 && taken.every(([a, b, c]) => Math.hypot(a - x, b - z) > c) })
    const paint = ['#f4efe2', '#b5452f', '#e6c36a', '#f4efe2', '#a33c2a', '#d9b05a', '#8a4a2c']
    for (const { x, z, turn, i, n, k } of homes) {
      const cos = Math.cos(turn), sin = Math.sin(turn), hs = [-1, 0, 1].flatMap((a) => [-1, 0, 1].map((b) => height(x + 0.15 * a * cos + 0.18 * b * sin, z - 0.15 * a * sin + 0.18 * b * cos))), y = Math.max(...hs), low = Math.min(...hs); if (y - low > 0.015) kit.box(root, '#8d8678', 0.29, y - low + 0.03, 0.35, x, low - 0.03, z).rotation.y = turn
      kit.house(root, paint[(i + n) % 7], x, z, { w: 0.27, d: 0.33, h: 0.23, y, turn, chimney: false, roof: ['#4f4a4c', '#6a5550', '#8a4c3a', '#5f6b78'][Math.floor(dice(i, k + 40) * 4)] })
    }
    // Spruce wherever there is no reason for something else, and yellow birches up to where the trees give up. Room for each.
    const woods = new Map<string, P2[]>(), packed = (x: number, z: number) => { const a = Math.floor(x), b = Math.floor(z); for (let i = a - 1; i < a + 2; i++) for (let j = b - 1; j < b + 2; j++) if (woods.get(`${i} ${j}`)?.some(([u, v]) => Math.hypot(u - x, v - z) < 0.29)) return true; return false }
    for (let i = 0; i < 6400; i++) {
      const x = (dice(i, 1) * 2 - 1) * RIM.r, z = (dice(i, 2) * 2 - 1) * RIM.r; if (land.out(x, z) > RIM.r - 0.6) continue
      const m = land.metres(x, z), spruce = m > 120 && m < 760 && dice(i, 3) < 0.62, birch = !spruce && m > 60 && m < 960 && dice(i, 4) < 0.3
      if ((!spruce && !birch) || !own(x, z) || land.wet(x, z, 0.2) || !free(x, z, 0.16) || packed(x, z) || !land.level(x, z, 0.12, 0.3)) continue
      const s = 0.3 + 0.2 * dice(i, 5), key = `${Math.floor(x)} ${Math.floor(z)}`, foot = Math.min(...[[0, 0], [0.03, 0], [-0.03, 0], [0, 0.03], [0, -0.03]].map(([a, b]) => height(x + a, z + b))); woods.set(key, [...(woods.get(key) ?? []), [x, z]])
      if (spruce) kit.spruce(root, x, z, s, foot, { color: dice(i, 6) > 0.5 ? '#2f6048' : '#3a6b46' }); else kit.tree(root, x, z, s * 0.9, foot, dice(i, 6) > 0.3 ? '#e0b03c' : '#cf7f35')
    }

    const spot = (id: keyof typeof SITES) => { const [a, b] = SITES[id], [x, z] = at(a, b); return V(x, height(x, z), z) }
    /** A live group on its own site. */
    const stand = (id: keyof typeof SITES, turn = 0, size = 1) => { const g = kit.live(root); g.position.copy(spot(id)); g.rotation.y = turn; g.scale.setScalar(size); return g }
    const puff = (v: T.Vector3, colors: string[], n = 10, up = 0.9, size = 0.07) => sparks.burst(v, { n, colors, up, speed: 0.35, gravity: -0.3, life: 1.6, size, spread: 0.06 })

    let busy = false
    const fast = express(kit, root, 3), ride = (g: T.Object3D, d: number, back = false) => drive(g, bergen, d, back)

    // ---------- the Bergen Line ----------
    vehicles.station(kit, root, 'bergen', 'GEILO', [-13.37, 1.32, -3.22], 1.19)
    // Between Geilo and Haugastøl there is a drift on the rails.
    const snowy = kit.live(root), drift = carries(kit.live(root), 'bergen'), cutter = plough(kit, snowy), late = express(kit, snowy, 3), mark = kit.live(root); drift.userData.train = snowy.userData.train = true; ride(drift, snowAt); ride(mark, snowAt)
    const heaps = Array.from({ length: 9 }, (_, i) => { const h = kit.live(drift, -0.72 + i * 0.18, 0, 0); kit.ball(h, '#f7fafc', 0.17, 0, 0.02, 0.03 * Math.sin(i * 3), 0.16 + 0.07 * dice(i, 3), 0.24); return h })
    for (let i = 0; i < 40; i++) { const v = drift.localToWorld(V((dice(i, 8) - 0.5) * 2.6, 0, (i % 2 ? 1 : -1) * (0.3 + 0.6 * dice(i, 9)))), r = 0.1 + 0.08 * dice(i, 4), hs = [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].map(([a, b]) => height(v.x + a, v.z + b)), low = Math.min(...hs), high = Math.max(...hs); if (high - low < 0.09 && !land.wet(v.x, v.z, 0.15)) kit.ball(root, '#f7fafc', r, v.x, low, v.z, high - low + 0.035, r * 0.9) }
    act('train', drift, {
      seconds: 10,
      cues: [[0.2, () => sound.glide(90, 170, { dur: 2, type: 'sawtooth', vol: 0.05 })], ...[1.6, 2.4, 3.2, 4].map((s): [number, () => void] => [s, () => { sound.hiss({ from: 900, to: 2400, dur: 0.9, vol: 0.15 }) }]), ...Array.from({ length: 14 }, (_, i): [number, () => void] => [1.5 + i * 0.2, () => sparks.burst(cutter.g.localToWorld(V(0.3, 0.3, 0.1)), { n: 9, colors: ['#ffffff', '#e6f1f7'], up: 2.2, speed: 0.9, gravity: 3.6, life: 1, size: 0.05, spread: 0.08 })]), [5.6, () => sound.tune('64:.5 60:1', { bpm: 150, voice: 'brass', vol: 0.09 })], [6, () => sound.glide(120, 200, { dur: 2.6, type: 'triangle', vol: 0.06 })]],
      play(t) {
        busy = t > 0; snowy.visible = t > 0
        const k = lerp(-2.4, 4.4, part(t, 0.1, 7.3)), go = (g: T.Object3D, d: number) => { ride(g, snowAt + d); const s = ramp(d, -2.7, -2.1); g.visible &&= s > 0.01; g.scale.setScalar(Math.max(0.01, s)) }
        go(cutter.g, k); cutter.wheel.rotation.x = -t * 16
        heaps.forEach((h, i) => { const gone = ramp(k, -0.98 + i * 0.18, -0.8 + i * 0.18) * (1 - ramp(t, 9, 9.9)); h.scale.set(1, Math.max(0.02, 1 - gone), 1); h.position.y = -0.1 * gone })
        late.forEach((c, i) => go(c, lerp(-2.9, 4.8, part(t, 4.8, 9.2)) - i * 0.56))
      },
      focus: 0.13, look: [0, 0.35, 0], photo: 3,
    })

    // ---------- Hemsedal ----------
    const slope = stand('hemsedal'), peakAt = kit.group(slope), top = kit.hill(peakAt, 0, 0, 1.75, 2.05, { colors: ['#a98250', '#b98a45', '#a8784c', '#a39a83', '#f3f7fa', '#f7fafc'], peak: 1.35, rough: 0.2, seed: 4 })
    const run = (a: number, wave: number, wide: number, from: number) => { const pts = Array.from({ length: 12 }, (_, i): P2 => { const r = lerp(from, 1.5, i / 11), b = a + (wave * Math.sin(i * 0.9)) / (0.6 + r); return [Math.cos(b) * r, Math.sin(b) * r] }); return { m: trail(kit, slope, '#f8fbfd', pts, wide, top, 0.03), pts } }
    const pistes = [run(1.75, 0.13, 0.24, 0.22), run(1.1, -0.12, 0.2, 0.25), run(2.45, 0.1, 0.18, 0.3)], lift: P2[] = [[0.3, 1.42], [0.09, 0.42]], pole = (k: number) => { const x = lerp(lift[0][0], lift[1][0], k), z = lerp(lift[0][1], lift[1][1], k); return V(x, top(x, z) + 0.34, z) }
    for (const k of [0, 0.33, 0.66, 1]) { const v = pole(k); kit.rod(slope, '#5d6470', [v.x, v.y - 0.4, v.z], [v.x, v.y, v.z], 0.018); kit.box(slope, '#5d6470', 0.16, 0.02, 0.02, v.x, v.y, v.z) }
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const a = pole(i / 3), b = pole((i + 1) / 3); kit.rod(slope, '#33394a', [a.x + s * 0.07, a.y, a.z], [b.x + s * 0.07, b.y, b.z], 0.007) }
    const chairs = Array.from({ length: 6 }, (_, i) => { const c = kit.live(slope); kit.rod(c, '#33394a', [0, 0, 0], [0, -0.12, 0], 0.008); kit.box(c, '#c8372d', 0.09, 0.02, 0.05, 0, -0.14, 0); if (i % 2) kit.ball(c, '#2f6fb0', 0.035, 0, -0.09, 0, 0.05); return c })
    const skiers = ['#e2352c', '#2f8fd0', '#ffc93c', '#7a4fb0', '#ff8a2e'].map((c) => { const g = kit.live(slope), b = kit.live(g); kit.ball(b, c, 0.06, 0, 0.13, 0, 0.08); kit.ball(b, '#f4f1ea', 0.045, 0, 0.23, 0); for (const s of [-1, 1]) { kit.box(b, '#22262e', 0.018, 0.01, 0.26, s * 0.035, 0.015, 0.02); kit.rod(b, '#22262e', [s * 0.07, 0.15, 0], [s * 0.1, 0.02, -0.06], 0.006) } return { g, b } })
    act('hemsedal', slope, {
      seconds: 9,
      cues: [[0.2, () => sound.hiss({ from: 400, to: 1500, dur: 2, vol: 0.09 })], ...Array.from({ length: 9 }, (_, i): [number, () => void] => [1.4 + i * 0.68, () => sound.hiss({ from: 2600, to: 900, dur: 0.4, vol: 0.09 })]), [7.6, () => sound.tune('72:.5 76:.5 79:1', { bpm: 220, voice: 'glass' })]],
      play(t) {
        // The first run of the year, in turns that would do for a postcard.
        skiers.forEach(({ g, b }, i) => {
          const line = pistes[i % 3].pts, k = part(t, 0.8 + i * 0.62, 5.6 + i * 0.62), q = k * 10.99, j = Math.min(10, Math.floor(q)), sway = 0.075 * Math.sin(k * 30 + i), x = lerp(line[j][0], line[j + 1][0], q - j) + sway, z = lerp(line[j][1], line[j + 1][1], q - j)
          show(g, k > 0 ? hold(k, 0, 0.05, 0.96, 1) * (t < 8.9 ? 1 : 0) : 0, 1.05); g.position.set(x, top(x, z) + 0.03, z); g.rotation.y = 0.8 * Math.cos(k * 30 + i); b.rotation.z = -0.45 * Math.cos(k * 30 + i)
          if (k > 0.02 && k < 0.95 && Math.abs(Math.cos(k * 30 + i)) < 0.16 && Math.floor(t * 20) % 2) sparks.burst(g.getWorldPosition(V(0, 0, 0)), { n: 2, colors: ['#ffffff'], up: 0.5, speed: 0.4, life: 0.5, size: 0.03, spread: 0.02 })
        })
      },
      focus: 0.16, look: [0, 0.9, 0.5], photo: 4.4,
    })

    // ---------- Geilo: music on ice ----------
    const rink = stand('ice', 0.25), ICE = new T.MeshStandardMaterial({ color: '#bfe6f4', emissive: '#5fb4d6', emissiveIntensity: 0.28, roughness: 0.12, transparent: true, opacity: 0.88 })
    kit.disk(rink, '#f5f9fb', 1.12, 0.09, 0, -0.03, 0, 1.02, 30); kit.disk(rink, '#cfe8f2', 0.8, 0.05, 0, 0.03, 0.08, 0.8, 30)
    for (let i = 0; i < 9; i++) { const a = (i / 8) * Math.PI, b = kit.group(rink, Math.cos(a) * 0.72, 0.06 + Math.sin(a) * 0.9, -0.5); b.rotation.z = a; kit.box(b, i % 2 ? '#eef6fa' : '#dcecf4', 0.2, 0.25, 0.3, 0, -0.12, 0) } // an arch of snow
    const harp = kit.live(rink, -0.36, 0.08, 0.02), drums = kit.live(rink, 0.38, 0.08, 0.1), horn = kit.live(rink, 0.02, 0.08, 0.3), band = [warm(kit, rink, '#c8372d', '#f4f1ea'), warm(kit, rink, '#2f6fb0', '#e9b23b'), warm(kit, rink, '#5b7a4a', '#c8372d')]
    kit.tube(harp, ICE, [[-0.14, 0, 0], [-0.17, 0.3, 0], [-0.1, 0.56, 0], [0.03, 0.52, 0], [0.16, 0.6, 0]], 0.035); kit.rod(harp, ICE, [-0.14, 0.02, 0], [0.17, 0.6, 0], 0.03); for (let i = 0; i < 6; i++) kit.rod(harp, '#f4f8fb', [-0.13 + i * 0.045, 0.06 + i * 0.075, 0], [-0.13 + i * 0.045, 0.45 + 0.02 * Math.sin(i), 0], 0.005)
    for (let i = 0; i < 5; i++) kit.box(drums, ICE, 0.09, 0.025, 0.3 - i * 0.03, -0.2 + i * 0.1, 0.17, 0); for (const x of [-0.18, 0.18]) kit.box(drums, '#eef6fa', 0.05, 0.17, 0.2, x, 0, 0)
    kit.lathe(horn, ICE, [[0.02, 0], [0.028, 0.2], [0.05, 0.36], [0.11, 0.46], [0.13, 0.48]], 0, 0.3, 0.06, 16).rotation.x = 1.35
    band[0].position.set(-0.68, 0.07, 0.02); band[0].rotation.y = 1.3; band[1].position.set(0.38, 0.07, -0.18); band[2].position.set(0.02, 0.07, 0.26)
    const sticks = [-1, 1].map((s) => { const a = limb(kit, band[1], '#2f6fb0', s); kit.rod(a, '#9a6a3e', [s * 0.02, -0.17, 0], [s * 0.01, -0.2, 0.16], 0.01); return a }), plink = [76, 79, 83, 86, 91, 88], notes = Array.from({ length: 6 }, (_, i) => { const n = kit.live(rink); kit.ball(n, ICE, 0.045, 0, 0, 0, 0.036); kit.rod(n, '#8fcbe0', [0.04, 0, 0], [0.04, 0.17, 0], 0.01); kit.box(n, '#8fcbe0', 0.07, 0.025, 0.012, 0.07, 0.15, 0); return n })
    kit.halo(rink, '#8fd8ff', 2.6, 0, 0.5, 0, { strength: 0.6 })
    secret('ice', rink, {
      seconds: 9.5,
      cues: [...Array.from({ length: 14 }, (_, i): [number, () => void] => [0.6 + i * 0.4, () => sound.note(plink[(i * 5) % 6], { voice: 'glass', dur: 1.2, vol: 0.09 })]), [2.2, () => sound.note(52, { voice: 'organ', dur: 2, vol: 0.09 })], [4.6, () => sound.note(55, { voice: 'organ', dur: 1.8, vol: 0.09 })], [6.5, () => sound.glide(700, 180, { dur: 1.3, vol: 0.06 })], [7.7, () => { sound.hiss({ from: 1800, to: 500, dur: 0.4, vol: 0.1 }); sparks.burst(rink.localToWorld(V(-0.36, 0.2, 0.1)), { n: 22, colors: ['#8fd0e8', '#ffffff'], up: 1, speed: 0.6 }) }], [8, () => sound.tune('72:.5 67:.5', { bpm: 160, voice: 'wood', vol: 0.12 })]],
      play(t) {
        // It goes beautifully, until the harp starts to drip.
        const on = hold(t, 0.4, 0.8, 6, 6.6), melt = ramp(t, 6.2, 7.7) * (1 - ramp(t, 9, 9.5)); harp.scale.set(1 + 0.35 * melt, 1 - 0.86 * melt, 1 + 0.8 * melt); harp.rotation.z = 0.2 * melt
        sticks.forEach((s, i) => (s.rotation.x = -0.75 - 0.4 * on * Math.abs(Math.sin(t * 7.85 + i * 1.57)))); band.forEach((b, i) => (b.position.y = 0.07 + 0.03 * on * Math.abs(Math.sin(t * 4 + i)))); band[0].rotation.y = 1.3 - 0.9 * melt; band[0].rotation.x = 0.2 * melt
        horn.rotation.x = -0.12 * on * Math.sin(t * 3)
        notes.forEach((n, i) => { const k = part((t - 0.7 + i * 0.35) % 2.4, 0, 2.1); show(n, on * Math.sin(k * Math.PI)); n.position.set(-0.55 + i * 0.22 + 0.06 * Math.sin(t * 3 + i), 0.6 + 0.9 * k, 0.2); n.rotation.z = 0.25 * Math.sin(t * 4 + i) })
      },
      idle(t) { sticks.forEach((s, i) => (s.rotation.x = -0.75 - 0.25 * Math.max(0, Math.sin(t * 5 + i * Math.PI)))) },
      focus: 0.115, look: [0, 0.6, 0], photo: 4,
    })

    // ---------- Hallingdal: mind your hat ----------
    const floor = stand('kast', 0.12); kit.disk(floor, '#c79a5e', 0.98, 0.08, 0, 0, 0, 0.98, 32); for (let i = -4; i < 5; i++) kit.box(floor, '#a87c45', 0.012, 0.005, 1.9 * Math.sqrt(1 - (i / 4.7) ** 2), i * 0.2, 0.08, 0)
    // An old storehouse, narrow at the foot and wide above.
    const loft = kit.group(floor, -0.55, 0.06, -0.95); kit.box(loft, '#5f4030', 0.5, 0.32, 0.46); kit.box(loft, '#6e4a35', 0.66, 0.34, 0.6, 0, 0.32, 0); kit.cut(loft, '#6e4a35', [[-0.33, 0], [0.33, 0], [0, 0.3]], 0.56, 0, 0.66, 0); for (const s of [-1, 1]) kit.box(loft, '#7f9a4c', 0.47, 0.05, 0.72, s * 0.19, 0.8, 0).rotation.z = -s * 0.74; kit.box(loft, '#c23a2c', 0.14, 0.24, 0.02, 0, 0, 0.24); for (let i = 0; i < 4; i++) kit.box(loft, '#4b3326', 0.09, 0.2, 0.02, -0.225 + i * 0.15, 0.4, 0.31)
    const man = dancer(kit, floor), girl = hatGirl(kit, floor), target = kit.live(floor), fiddler = doll(kit, floor, '#23262f', { hair: '#8a6a4a', hat: '#22242e' }), bow = limb(kit, fiddler, '#23262f', 1), hold2 = limb(kit, fiddler, '#23262f', -1), K = [2.9, 5.7, 8.5], HIGH = [0.22, 0.4, 0.78]
    man.g.scale.setScalar(1.1); girl.g.position.set(0.52, 0.08, -0.12); girl.g.rotation.y = -1.25; hat(kit, target); fiddler.position.set(0.12, 0.08, -0.72); kit.ball(fiddler, '#9a5a2c', 0.055, -0.1, 0.36, 0.12, 0.02, 0.09); hold2.rotation.x = -1.2; bow.rotation.x = -1.3; kit.rod(bow, '#f4efe2', [-0.16, -0.17, 0.02], [0.14, -0.17, 0.02], 0.007)
    const stick = kit.live(girl.stick); kit.rod(stick, '#8a5f3a', [0, -0.12, 0], [0, 0.5, 0], 0.013)
    const fans = ['#b5452f', '#2f5f73', '#5b7a4a', '#d9b05a'].map((c, i) => { const d = doll(kit, floor, c, i % 2 ? { skirt: '#23262f', hair: '#d9b05a' } : { hair: '#6d4630' }); d.position.set(-0.86 + (i > 1 ? 0.14 * i : 0), 0.06, -0.3 + i * 0.27); d.rotation.y = 1.3; d.scale.setScalar(0.85); return d })
    const tip = V(0, 0, 0), rests = V(0.17, 0, 0.05), TUNE = '74:.5 78:.25 81:.25 79:.5 76:.5 74:.5 73:.25 74:.25 69:1'
    const pose = (t: number) => {
      const n = K.findIndex((k) => t < k + 1.25), i = n < 0 ? 2 : n, from = i ? K[i - 1] + 1.25 : 0, up = lerp(i ? HIGH[i - 1] : HIGH[0], HIGH[i], ramp(t, from, from + 0.5)) * (1 - ramp(t, 10.6, 11.3)) + HIGH[0] * ramp(t, 10.6, 11.3)
      stick.scale.y = 0.75 + up * 1.05; tip.set(0.06, 0.08 + 0.86 + 0.62 * (0.75 + up * 1.05), 0.02); floor.updateWorldMatrix(true, false); stick.updateWorldMatrix(true, false); floor.worldToLocal(stick.localToWorld(tip.set(0, 0.5, 0)))
      const k = K[i], fly = part(t, k, k + 1.05), home = part(t, k + 0.95, k + 1.25)
      if (fly > 0 && home < 1) { target.position.set(lerp(tip.x, i === 2 ? 0.02 : 0.5, fly), 0, lerp(tip.z, i === 2 ? 0 : 0.75, fly)); target.position.y = lerp(tip.y, i === 2 ? 1.0 : 0.12, fly) + (0.6 + 0.35 * i) * hop(fly, 0, 1); target.rotation.set(fly * TAU * 2, 0, fly * TAU) } else { target.position.copy(tip); target.rotation.set(0, 0, 0.08) }
      if (i === 2 && fly >= 1 && t < 11) { target.position.set(man.g.position.x, 0.08 + 1.1 * (man.body.position.y + 0.49), man.g.position.z); target.rotation.set(0, 0, 0) } // the last one lands where hats belong
      const spin = (K.reduce((a, q) => a + ramp(t, q - 1.6, q - 0.75), 0) + ramp(t, 10, 10.8)) * TAU, rx = tip.x - 0.22, rz = tip.z + 0.1
      man.trick(t < 10 ? t : 0, k, HIGH[i] * 0.95 + 0.12); if (i === 2 && t > K[2] + 1.1) man.pose({ low: 0.35 * hop(t, 9.8, 10.6), arms: 0.25 + 1.6 * hold(t, 9.7, 9.9, 10.5, 10.8) })
      const go = hold(t, 0.1, 0.8, 10.6, 11.4); man.g.position.set(lerp(rests.x - 0.45, rx, go) - 0.28 * go * (1 - ramp(t, k - 1, k - 0.3)) * (t < k + 0.6 ? 1 : 0), 0.08, lerp(rests.z + 0.25, rz, go)); man.g.rotation.y = 1.2 + spin
    }
    secret('kast', floor, {
      seconds: 11.8,
      cues: [...[0.2, 3.4, 6.2].map((s, i): [number, () => void] => [s, () => { sound.tune(TUNE, { bpm: 230 + i * 14, voice: 'brass', vol: 0.05 }); sound.tune('50:.5 57:.5 50:.5 57:.5', { bpm: 230 + i * 14, voice: 'organ', vol: 0.05 }) }]), ...K.flatMap((k): [number, () => void][] => [[k - 0.62, () => sound.note(38, { voice: 'wood', dur: 0.2, vol: 0.3 })], [k, () => { sound.note(62, { voice: 'wood', dur: 0.1, vol: 0.3 }); sound.glide(500, 1500, { dur: 0.45, vol: 0.05 }) }], [k + 0.4, () => sound.note(41, { voice: 'wood', dur: 0.2, vol: 0.2 })]]), [9.6, () => { sound.tune('74:.5 78:.5 81:.5 86:1.5', { bpm: 260, voice: 'brass', vol: 0.07 }); sparks.burst(floor.localToWorld(V(-0.1, 1.5, 0)), { n: 34, colors: ['#c8492e', '#e8b84a', '#2f7f93', '#f4e7c4'], up: 1.8 }) }]],
      play(t) { pose(t); bow.rotation.y = 0.5 * Math.sin(t * 13) * hold(t, 0.1, 0.3, 9, 9.4); girl.arm.rotation.x = -0.1 * boing(t, 8.5, 16, 3); fans.forEach((f, i) => (f.position.y = 0.06 + 0.09 * Math.abs(Math.sin(t * 9 + i)) * Math.max(...K.map((k) => hold(t, k + 0.05, k + 0.2, k + 0.7, k + 1.1))))) },
      idle(t) { const s = Math.max(0, Math.sin(t * 0.9)); man.pose({ low: 0.35 * s * Math.abs(Math.sin(t * 5)), step: t * 9, amount: 0.35 * s }); man.g.rotation.y = 1.2 + 0.5 * Math.sin(t * 0.9); bow.rotation.y = 0.4 * Math.sin(t * 6) },
      focus: 0.13, look: [0.05, 0.85, 0], walk: [[0, 0, 20]], photo: 8.5,
    })

    // ---------- Nesbyen ----------
    const yard = stand('heat', 0.1), chair = kit.live(yard, -0.1, 0, 0.05), sunny = doll(kit, chair, '#3fa9e0', { hair: '#d9b05a', trousers: '#f0c09a' }), shade = kit.live(yard, -0.5, 0, -0.1), gauge = kit.live(yard, 0.5, 0, -0.05), red = kit.live(gauge, 0, 0.24, 0.045), cone = kit.live(chair)
    kit.disk(yard, '#d6cf72', 0.72, 0.03, 0, 0, 0, 0.68, 24); kit.box(chair, '#f4f1ea', 0.62, 0.04, 0.26, 0, 0.12, 0); const back = kit.box(chair, '#f4f1ea', 0.3, 0.03, 0.26, -0.38, 0.17, 0); back.rotation.z = -0.7; for (let i = 0; i < 4; i++) kit.box(chair, '#e2452f', 0.06, 0.045, 0.262, -0.2 + i * 0.14, 0.12, 0); for (const x of [-0.22, 0.24]) for (const z of [-0.1, 0.1]) kit.box(chair, '#8d9097', 0.02, 0.12, 0.02, x, 0, z)
    sunny.position.set(0.2, 0.2, 0); sunny.rotation.set(-1.25, Math.PI / 2, 0, 'YXZ'); sunny.scale.setScalar(1.15); kit.box(sunny, '#1b1820', 0.13, 0.035, 0.02, 0, 0.42, 0.09); cone.position.set(-0.02, 0.42, 0.16); kit.cone(cone, '#d9a765', 0.035, 0.12, 0, -0.1, 0, 10).rotation.x = Math.PI
    const scoop = kit.live(cone); kit.ball(scoop, '#ffb3c8', 0.05, 0, 0.04, 0); kit.ball(scoop, '#fff3d8', 0.045, 0, 0.1, 0)
    kit.rod(shade, '#f4f1ea', [0, 0, 0], [0, 0.85, 0], 0.018); for (let i = 0; i < 8; i++) kit.mesh(shade, new T.ConeGeometry(0.46, 0.2, 4, 1, true, (i / 8) * TAU, TAU / 8), i % 2 ? '#f4f1ea' : '#e2452f', 0, 0.86, 0).userData.keep = false
    kit.box(gauge, '#f8f5ec', 0.26, 1.16, 0.06, 0, 0.05, 0); kit.ball(gauge, '#e2352c', 0.075, 0, 0.2, 0.04); kit.box(gauge, '#dcd8cc', 0.05, 0.86, 0.02, 0, 0.24, 0.03); kit.box(red, '#e2352c', 0.05, 0.86, 0.024, 0, 0, -0.008); for (let i = 0; i < 9; i++) kit.box(gauge, '#6b6a72', i % 2 ? 0.05 : 0.08, 0.008, 0.02, 0.075, 0.27 + i * 0.1, 0.026)
    const board = kit.live(yard, 0.5, 1.36, -0.05); kit.sign(board, '35.6°', 0.24, 0, 0, 0.02, { bg: '#e2352c', ink: '#ffffff' }); kit.box(board, '#a8241d', 0.77, 0.27, 0.02, 0, -0.135, 0)
    const sun = kit.live(yard, 0.1, 2, -0.5); kit.ball(sun, kit.lit('#ffd24a'), 0.2); for (let i = 0; i < 10; i++) { const r = kit.group(sun); r.rotation.z = (i / 10) * TAU; kit.box(r, kit.lit('#ffb52e'), 0.035, 0.13, 0.02, 0, 0.26, 0) }
    secret('heat', yard, {
      seconds: 9,
      cues: [[0.2, () => sound.glide(200, 900, { dur: 3.6, vol: 0.05, type: 'triangle' })], [4, () => { sound.tune('84:.5 84:.5 84:1', { bpm: 300, voice: 'glass', vol: 0.12 }); sparks.burst(gauge.localToWorld(V(0, 1.25, 0.1)), { n: 26, colors: ['#e2352c', '#ffd24a', '#ffffff'] }) }], [5.6, () => sound.glide(600, 160, { dur: 0.5, vol: 0.09 })], [6.1, () => { sound.hiss({ from: 1500, to: 300, dur: 0.3, vol: 0.12 }); sparks.burst(chair.localToWorld(V(0, 0.3, 0.15)), { n: 12, colors: ['#ffb3c8', '#fff3d8'], up: 0.7, speed: 0.4 }) }], [6.6, () => sound.tune('60:.5 58:.5 55:1', { bpm: 170, voice: 'wood', vol: 0.12 })]],
      play(t) {
        const hot = hold(t, 0.2, 4, 7.4, 8.8); red.scale.y = 0.42 + 0.58 * hot; gauge.rotation.z = 0.05 * Math.sin(t * 40) * hold(t, 3.4, 3.9, 4.3, 5); show(board, pop(part(t, 3.9, 4.3)) * (1 - ramp(t, 8.3, 8.8)))
        sun.position.y = lerp(1.35, 1.95, ramp(t, 0.2, 3.5)) ; show(sun, hold(t, 0.2, 0.9, 8, 8.7), 1 + 0.12 * Math.sin(t * 6)); sun.rotation.z = t * 0.5
        const melt = ramp(t, 2.6, 5.6); scoop.scale.set(1 + 0.6 * melt * (1 - ramp(t, 8, 8.8)), 1 - 0.5 * melt * (1 - ramp(t, 8, 8.8)), 1 + 0.6 * melt * (1 - ramp(t, 8, 8.8))); scoop.position.y = -0.62 * part(t, 5.6, 6.1) ** 2 * (1 - ramp(t, 8, 8.8)); scoop.position.z = 0.06 * part(t, 5.6, 6.1)
        sunny.rotation.z = 0.3 * boing(t, 6.15, 14, 2.5); shade.rotation.y = 0.4 * Math.sin(t)
      },
      focus: 0.115, look: [0.05, 0.75, 0], photo: 4.6,
    })

    // ---------- Vassfaret ----------
    const den = stand('bear', -0.15), itchy = kit.live(den, 0.12, 0, -0.16), trunk = kit.live(itchy); kit.disk(trunk, '#7a573f', 0.09, 2.2, 0, 0, 0, 0.03, 8); for (let i = 0; i < 6; i++) kit.cone(trunk, i % 2 ? '#2f6048' : '#38694a', 0.48 - i * 0.065, 0.5, 0, 1.34 + i * 0.22, 0, 9) // no branches where a bear has to stand
    for (const [x, z, s] of [[-0.62, -0.32, 0.9], [0.72, -0.4, 1], [-0.36, -0.66, 1.1], [0.5, 0.25, 0.5]]) kit.spruce(den, x, z, s, -0.03); for (const [x, z] of [[-0.45, 0.35], [0.55, 0.5], [-0.65, 0.1]]) { kit.ball(den, '#c8372d', 0.05, x, 0.09, z, 0.025); kit.rod(den, '#f4efe2', [x, 0, z], [x, 0.08, z], 0.014) }
    const bruin = bear(kit, den); bruin.g.position.set(0.12, 0, 0.13); const hiker = doll(kit, den, '#e9b23b', { hat: '#c8372d' }); hiker.rotation.y = 0.7
    secret('bear', den, {
      seconds: 9.5,
      cues: [...Array.from({ length: 7 }, (_, i): [number, () => void] => [0.6 + i * 0.5, () => { sound.hiss({ from: 700, to: 320, dur: 0.3, vol: 0.13 }); if (i % 2) sparks.burst(den.localToWorld(V(0.12, 1.5, -0.1)), { n: 8, colors: ['#6b4a35', '#2f6048'], up: 0.2, speed: 0.5, gravity: 3.5, life: 1.2, size: 0.035, spread: 0.3 }) }]), [4.4, () => sound.note(43, { voice: 'brass', dur: 1.1, vol: 0.08 })], [6, () => sound.tune('67:.3 r:.3 67:.3', { bpm: 200, voice: 'wood', vol: 0.14 })], [7.2, () => sound.tune('48:1 52:1 55:2', { bpm: 190, voice: 'organ', vol: 0.06 })]],
      play(t) {
        // A hiker comes round the tree. They look at each other. It is too nice a day to make a fuss.
        const rub = hold(t, 0.2, 0.7, 4.1, 4.6), k = Math.sin(t * 6.2) * rub; bruin.g.position.y = 0.09 * k; bruin.body.rotation.z = 0.1 * k; bruin.head.rotation.x = -0.35 * rub; bruin.head.rotation.y = lerp(0, -0.85, hold(t, 5.5, 5.8, 7.4, 7.9)); trunk.rotation.z = 0.045 * Math.sin(t * 6.2 + 1) * rub
        bruin.arms.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * (0.15 + 0.4 * rub); a.rotation.x = i ? 0 : -2.4 * hold(t, 6.6, 7, 8, 8.4) + 0.3 * Math.sin(t * 12) * hold(t, 7, 7.1, 7.9, 8) })
        const walk = part(t, 4.6, 5.6), off = part(t, 8, 9.3); show(hiker, hold(t, 4.5, 4.8, 9, 9.4), 0.95); hiker.position.set(lerp(-1.05, -0.42, walk) - 0.7 * off, 0.02 + 0.03 * Math.abs(Math.sin(t * 9)) * (walk < 1 || off > 0 ? 1 : 0) + 0.2 * hop(t, 5.7, 5.95), lerp(0.35, 0.5, walk)); hiker.rotation.y = off > 0 ? -1.5 : lerp(1.4, 1.9, walk); hiker.rotation.x = 0.35 * hop(t, 7.1, 7.7)
      },
      idle(t) { const k = Math.sin(t * 5) * Math.max(0, Math.sin(t * 0.8)); bruin.g.position.y = 0.05 * k; trunk.rotation.z = 0.03 * k },
      focus: 0.115, look: [0, 0.7, 0], photo: 3,
    })

    // ---------- Høgevarde ----------
    // Somebody walks up from her cabin and picks cloudberries on the way. Nobody counts her.
    const bog = hike.getPointAt(0.46), trip = kit.live(root, bog.x, height(bog.x, bog.z), bog.z), lady = berryPicker(kit, trip), SIZE = 0.5, low = (x: number, z: number) => height(x + bog.x, z + bog.z) - trip.position.y
    trail(kit, root, '#8f7558', HIKE, 0.06, (x, z) => Math.max(...[[0, 0], [0.06, 0], [-0.06, 0], [0, 0.06], [0, -0.06]].map(([a, b]) => height(x + a, z + b))), 0.02)
    // Fyrisjøen, a small lake with a field of cabins around it. Hers is the one the path starts from.
    const tarn = [topX - 0.63, topZ - 0.89], shore = spot('fyrisjoen').y, summit = spot('hogevarde'), inTarn = (x: number, z: number, near = 0) => Math.hypot((x - tarn[0]) / (0.27 + near), (z - tarn[1]) / (0.17 + near)) < 1
    kit.area(root, blue, Array.from({ length: 14 }, (_, i): P2 => { const a = (i / 14) * TAU, q = 0.86 + 0.14 * Math.sin(a * 3 + 1); return [tarn[0] + Math.cos(a) * 0.27 * q, tarn[1] + Math.sin(a) * 0.17 * q] }), { y: shore - 0.01, h: 0.025, soft: true })
    for (const [x, z, turn, wall, roof, s] of [[-0.7, -1.47, 0.2, '#5a3d2b', '#7f9a4c', 1], [-1.12, -1.3, 0.9, '#4a3a30', '#4f4a4c', 0.8], [-0.28, -1.5, -0.3, '#6a4630', '#5f6b78', 0.8], [-1.14, -0.86, 1.4, '#5f4030', '#7f9a4c', 0.75]] as const) kit.house(root, wall, topX + x, topZ + z, { w: 0.26 * s, d: 0.2 * s, h: 0.14 * s, y: shore - 0.01, turn, roof, trim: '#f4efe2', chimney: false })
    for (let i = 0; i < 13; i++) { const ring = i < 6 ? 0 : i < 10 ? 1 : i < 12 ? 2 : 3, a = i * 1.05 + ring, q = [0.075, 0.05, 0.026, 0][ring]; kit.ball(root, i % 2 ? '#8d8f8c' : '#777b7e', 0.052 - ring * 0.005, summit.x + 0.13 + Math.cos(a) * q, summit.y + 0.025 + ring * 0.055, summit.z + 0.02 + Math.sin(a) * q, 0.036) } // the cairn, “varde”
    const STOPS = [0.42, 0.47, 0.52], PICK = [3.4, 4.8, 6.2], WALK = [[0.4, 0], [3.4, STOPS[0]], [4.5, STOPS[0]], [4.8, STOPS[1]], [5.9, STOPS[1]], [6.2, STOPS[2]], [7.3, STOPS[2]], [10.7, 1], [15, 1], [22, 0], [26, 0]]
    const stalk = (x: number, z: number, y: number, color: string) => { const b = kit.live(trip, x, y, z), f = low(x, z); kit.rod(trip, '#7a8f45', [x, f - 0.02, z], [x, y, z], 0.005); for (const s of [-1, 1]) kit.ball(trip, '#5f8a3f', 0.026, x + s * 0.022, f + 0.022, z + 0.008 * s, 0.006, 0.02); kit.ball(b, color, 0.017); return b }
    const stroll = (t: number) => {
      const n = WALK.findIndex(([s]) => t < s), k = n < 0 ? 1 : n ? lerp(WALK[n - 1][1], WALK[n][1], part(t, WALK[n - 1][0], WALK[n][0])) : 0, moving = n > 0 && WALK[n][1] !== WALK[n - 1][1] ? 1 : 0, v = hike.getPointAt(k), w = hike.getTangentAt(k), x = v.x - bog.x, z = v.z - bog.z
      const over = (f: (s: number) => number) => Math.max(0, ...PICK.map(f)), aside = over((s) => hold(t, s, s + 0.2, s + 0.95, s + 1.1)), there = ramp(t, 10.7, 11.1), down = ramp(t, 14.7, 15.1), home = ramp(t, 22, 22.4), way = Math.atan2(w.x, w.z)
      lady.g.position.set(x, low(x, z) + 0.03, z); lady.g.rotation.y = lerp(lerp(way + 1.1 * aside, 0.25, there), way + Math.PI * (1 - home), down)
      lady.pose({ step: k * 62, stride: moving, bend: over((s) => hold(t, s + 0.1, s + 0.4, s + 0.45, s + 0.75)), drop: over((s) => hold(t, s + 0.5, s + 0.8, s + 0.9, s + 1.1)), eat: hold(t, 11.2, 11.5, 11.9, 12.1), cheer: hold(t, 12.1, 12.35, 12.8, 13.05) })
    }
    // The berries stand exactly where her hand comes down.
    lady.g.scale.setScalar(SIZE); trip.updateMatrixWorld(true)
    const ripe = PICK.map((s) => { stroll(s + 0.42); trip.updateMatrixWorld(true); const v = trip.worldToLocal(lady.hand.getWorldPosition(V(0, 0, 0))); return stalk(v.x, v.z, v.y, '#f59a23') })
    for (let i = 0; i < 15; i++) { const v = hike.getPointAt(0.36 + 0.24 * dice(i, 21)), w = hike.getTangentAt(0.46), s = (i % 3 ? 1 : -1) * (0.13 + 0.2 * dice(i, 22)), x = v.x - bog.x + w.z * s, z = v.z - bog.z - w.x * s; if (!inTarn(x + bog.x, z + bog.z, 0.03) && ripe.every((b) => Math.hypot(b.position.x - x, b.position.z - z) > 0.06)) stalk(x, z, low(x, z) + 0.05, i % 4 ? '#f59a23' : '#d5402f') }
    every((now) => {
      // Three berries for the bucket, one of them eaten at the top, and home again. New ones are ripe when she comes back.
      const t = now % 26, back = ramp(t, 23, 25.5); stroll(t); lady.head.rotation.y = 0.5 * Math.sin(now * 0.9) * hold(t, 12.9, 13.3, 14.4, 14.8)
      ripe.forEach((b, i) => show(b, t > PICK[i] + 0.43 ? back : 1)); show(lady.haul, t < 22.5 ? PICK.filter((s) => t > s + 0.85).length / 3 : 0)
      lady.held.visible = PICK.some((s) => t > s + 0.43 && t <= s + 0.85) || (t > 11.2 && t < 11.75)
    })

    // ---------- Linneslia in Lier ----------
    // Two referees from American football are asleep, and somebody takes the dog out. Nobody counts them. The bedroom window faces away, towards the county line.
    {
      const SIZE = 0.66, w = 0.72, d = 0.62, h = 0.36, floor0 = height(LIER.x, LIER.z), plot = kit.group(root, LIER.x, floor0, LIER.z); plot.rotation.y = LOOK; plot.scale.setScalar(SIZE)
      const { g, room } = home(kit, plot, '#a33c2a', 0, 0, { w, h, d, floors: 1, bays: 2, y: 0.01, floor: 0, view: 0.6, roof: '#5a4a4a', gable: 0.3, paper: kit.glow('#8f9fd0', '#cfd9e6') }); kit.box(g, '#9c5a48', 0.08, 0.2, 0.08, 0.17, 0.5, -0.12)
      const beds = [-0.146, 0.146].map((x, i) => {
        const bed = kit.group(room, x, 0, -0.115), wood = '#a5774a', quilt = ['#3f6fa8', '#b5483c'][i]; bed.rotation.y = i ? -Math.PI / 2 : Math.PI / 2 // foot to foot, along the window
        kit.box(bed, wood, 0.17, 0.04, 0.29); kit.box(bed, wood, 0.17, 0.12, 0.015, 0, 0, -0.142); kit.box(bed, '#ffffff', 0.155, 0.025, 0.275, 0, 0.04, 0); kit.ball(bed, '#ffffff', 0.065, 0, 0.075, -0.1, 0.02, 0.036)
        const man = referee(kit, bed, i ? '#23262f' : '#ffffff', i ? '#4a3428' : '#c9954a'); man.g.position.set(0, 0.088, 0.1); man.g.rotation.x = -Math.PI / 2 + 0.06; man.g.scale.setScalar(0.42)
        const cover = kit.live(bed, 0, 0.065, 0.055); kit.ball(cover, quilt, 0.07, 0, 0.022, 0, 0.034, 0.07); kit.box(cover, quilt, 0.165, 0.03, 0.17, 0, -0.005, 0); kit.ball(cover, quilt, 0.055, 0, 0.022, 0.05, 0.05, 0.035); kit.box(cover, '#ffffff', 0.167, 0.032, 0.022, 0, -0.005, -0.08)
        return { man, cover }
      })
      kit.box(room, '#7a5038', 0.09, 0.07, 0.06, 0, 0, -0.27); kit.ball(room, '#8a4a2c', 0.034, 0, 0.09, -0.27, 0.02, 0.02) // and their ball
      kit.box(room, '#f7d21e', 0.05, 0.006, 0.04, 0.02, 0.01, -0.015).rotation.y = 0.5 // a penalty flag on the floor
      kit.halo(room, '#b9c8ff', 0.7, 0, 0.2, -0.1, { strength: 0.22 })
      // The front door is on the other side. It opens outwards.
      kit.box(plot, '#2a2430', 0.09, 0.225, 0.052, 0, 0.01, -d / 2); const leaf = kit.live(plot, 0.047, 0.01, -d / 2 - 0.03); kit.box(leaf, '#7a3f35', 0.092, 0.225, 0.01, -0.046, 0, 0); kit.ball(leaf, '#e2b04a', 0.006, -0.08, 0.11, -0.008); kit.box(plot, '#b9b2a6', 0.17, 0.02, 0.1, 0, -0.01, -d / 2 - 0.05)
      const { all, move } = dogWalker(kit, plot), WAY = new T.CatmullRomCurve3(([[0, -0.1], [0, -0.3], [0.01, -0.46], [0.2, -0.62], [0.5, -0.5], [0.62, -0.08], [0.56, 0.38], [0.28, 0.64], [-0.12, 0.7], [-0.5, 0.48], [-0.62, 0.05], [-0.5, -0.45], [-0.2, -0.62], [-0.01, -0.46], [0, -0.3], [0, -0.1]] as P2[]).map(([x, z]) => V(x, 0, z))), long = WAY.getLength()
      const cos = Math.cos(LOOK), sin = Math.sin(LOOK), ground = (x: number, z: number) => Math.max(0, height(LIER.x + SIZE * (x * cos + z * sin), LIER.z + SIZE * (z * cos - x * sin)) - floor0) / SIZE, OUT = 4, SNIFF = 19, BACK = 31, PULL = 1.5
      every((now) => {
        // Four seconds indoors, and then the dog has to be dragged along, one pull at a time. Halfway something smells interesting, and from there it leads the way home.
        const t = (now + 6) % 34, pulls = part(t, OUT, SNIFF) * (SNIFF - OUT) / PULL, tug = pulls % 1, step = ramp(tug, 0.4, 1), far = 0.42 * (Math.floor(pulls) + step) * PULL / (SNIFF - OUT) + 0.58 * part(t, SNIFF + 3.5, BACK), out = t > OUT && t < BACK, drag = 1 - ramp(t, SNIFF + 0.4, SNIFF + 1.4), sniff = hold(t, SNIFF + 1.3, SNIFF + 1.7, SNIFF + 3.1, SNIFF + 3.5), v = WAY.getPointAt(far), q = WAY.getTangentAt(far)
        leaf.rotation.y = -1.9 * Math.max(hold(t, OUT - 0.6, OUT, OUT + 5.4, OUT + 6), hold(t, BACK - 2.4, BACK - 1.8, BACK, BACK + 0.6))
        all.visible = out; all.position.set(v.x, ground(v.x, v.z), v.z); all.rotation.y = Math.atan2(q.x, q.z); move(now, far * long, t < SNIFF ? hold(tug, 0.35, 0.5, 0.9, 1) : ramp(t, SNIFF + 3.4, SNIFF + 3.8), sniff, drag, t < SNIFF ? 1 - step : 0)
        beds.forEach(({ man, cover }, i) => { const b = Math.sin(now * 1.5 + i * 2); cover.scale.y = 1 + 0.09 * b; man.g.position.y = 0.088 + 0.002 * b; man.head.rotation.y = (i ? -0.3 : 0.3) + 0.25 * Math.sin(now * 0.21 + i * 3) })
      })
    }

    // ---------- Krøderen: villa, goats, and the railway that was left over ----------
    const lake = height(fx, fz) + 0.16, isle = kit.live(root, fx, lake, fz), villa = kit.group(isle, 0.1, 0.13, -0.12); isle.rotation.y = 0.15; fridheim(kit, villa)
    kit.disk(isle, '#8d8f8c', 1.06, 0.26, 0, -0.22, 0, 1.0, 18); kit.disk(isle, '#93b05a', 1.0, 0.1, 0, 0.035, 0, 0.94, 18); for (const [x, z, c] of [[-0.66, -0.36, '#e0b03c'], [0.8, -0.24, '#cf7f35'], [-0.1, -0.72, '#e0b03c'], [-0.62, 0.52, '#cf7f35']] as const) kit.tree(isle, x, z, 0.5, 0.12, c)
    const span = Array.from({ length: 9 }, (_, i) => { const k = i / 8; return V(lerp(0.6, 1.5, k), 0.12 + 0.17 * Math.sin(k * Math.PI), lerp(0.66, 1.06, k)) }); for (let i = 0; i < 8; i++) { const a = span[i], b = span[i + 1], g = kit.group(isle, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); g.rotation.set(0, -Math.atan2(b.z - a.z, b.x - a.x), Math.atan2(b.y - a.y, Math.hypot(b.x - a.x, b.z - a.z)), 'YXZ'); kit.box(g, '#a5774a', 0.16, 0.03, 0.26); for (const s of [-1, 1]) { kit.box(g, '#8a5f3a', 0.16, 0.02, 0.02, 0, 0.13, s * 0.13); kit.box(g, '#8a5f3a', 0.02, 0.13, 0.02, 0, 0.02, s * 0.13) } }
    const deck = new T.CatmullRomCurve3([V(0.2, 0.135, 0.52), ...span, V(1.85, 0.1, 1.2)]), under = mossTroll(kit, isle, '#74805c'), goats = [0.62, 0.8, 1.15].map((s, i) => goat(kit, isle, s, ['#f3efe6', '#cdb48e', '#8a7458'][i])); under.g.scale.setScalar(0.72); under.g.rotation.y = 0.1
    act('fridheim', isle, {
      seconds: 11,
      cues: [...Array.from({ length: 6 }, (_, i): [number, () => void] => [0.5 + i * 0.22, () => sound.note(80, { voice: 'wood', dur: 0.06, vol: 0.12 })]), ...Array.from({ length: 6 }, (_, i): [number, () => void] => [3 + i * 0.25, () => sound.note(68, { voice: 'wood', dur: 0.08, vol: 0.16 })]), ...Array.from({ length: 5 }, (_, i): [number, () => void] => [5.8 + i * 0.3, () => sound.note(44, { voice: 'wood', dur: 0.12, vol: 0.3 })]), [1.4, () => sound.glide(130, 80, { dur: 0.7, type: 'sawtooth', vol: 0.07 })], [3.9, () => sound.glide(130, 80, { dur: 0.7, type: 'sawtooth', vol: 0.07 })], [7.35, () => { sound.note(36, { voice: 'wood', dur: 0.4, vol: 0.4 }); sound.glide(300, 1100, { dur: 0.8, vol: 0.09 }) }], [8.6, () => { sound.hiss({ from: 1600, to: 300, dur: 0.6, vol: 0.2 }); sparks.burst(isle.localToWorld(V(0.1, 0.1, 1.32)), { n: 34, colors: ['#ffffff', '#a9ddec'], up: 2 }) }], [9, () => sound.tune('67:.5 72:.5 76:1', { bpm: 220, voice: 'bell' })]],
      play(t) {
        const pass = [part(t, 0.4, 2.7), part(t, 2.8, 5.2), t < 7.3 ? 0.55 * part(t, 5.6, 7.3) : lerp(0.55, 1, part(t, 8, 9.8))]
        goats.forEach(({ g, trot }, i) => { const k = pass[i], v = deck.getPointAt(1 - Math.min(1, k)), w = deck.getTangentAt(1 - Math.min(1, k)); const s = hold(k, 0, 0.06, 0.93, 1); show(g, s, [0.62, 0.8, 1.15][i]); g.position.copy(v); g.position.y += 0.03; g.rotation.y = Math.atan2(w.z, -w.x); trot(k > 0 && k < 1 && !(i === 2 && t > 7.3 && t < 8) ? t * 14 : 0); g.position.x -= i === 2 ? 0.12 * hop(t, 7.2, 7.5) : 0 })
        // The troll comes up twice and lets himself be talked out of it. The third time it is too late.
        const up = Math.max(hold(t, 1.1, 1.5, 2.2, 2.6), hold(t, 3.6, 4, 4.8, 5.2), ramp(t, 6.2, 6.8)), fly = part(t, 7.35, 8.6); show(under.g, t > 0.8 && fly < 1 ? 1 : 0, 0.72); under.wake(up); under.g.position.set(lerp(0.98, 0.1, fly), lerp(-0.75, -0.02, up) + 1.5 * hop(fly, 0, 1), lerp(1.2, 1.32, fly)); under.g.rotation.set(fly * 7, 0.1, fly * 2); under.mouth.scale.setScalar(1 + 0.5 * Math.sin(t * 16) * up)
      },
      focus: 0.14, look: [0.6, 0.5, 0.45], photo: 7.8,
    })
    const old = steamTrain(kit, root), stop = ways.kroder.at(0.86), station = kit.live(root, stop.x, stop.y - 0.02, stop.z); station.rotation.y = Math.atan2(-stop.dz, stop.dx) // in the middle of the track, which runs along x
    kit.house(station, '#d9b05a', 0, -0.68, { w: 0.5, d: 0.34, h: 0.34, roof: '#5f6b78', turn: Math.PI / 2, trim: '#7a3b2c' }); kit.box(station, '#c9bda6', 1.2, 0.1, 0.24, 0, -0.05, -0.27); kit.box(station, '#8d8678', 0.5, 0.2, 0.62, 0, -0.2, -0.68)
    const guard = doll(kit, station, '#1f2b4a', { hat: '#1f2b4a' }); guard.position.set(0.12, 0.05, -0.27)
    const rideOld = (d: number) => old.forEach((g, i) => drive(g, ways.kroder, Math.max(0.35, d) + (2 - i) * 0.5 - (i ? 0 : 0.02))), smoke = () => puff(old[0].localToWorld(V(0.14, 0.4, 0)), ['#ffffff', '#e8ecef'], 7, 0.8, 0.075)
    secret('steam', old[0], {
      seconds: 9.6,
      cues: [[0.2, () => { sound.glide(900, 880, { dur: 0.7, vol: 0.09, type: 'triangle' }); sound.glide(1130, 1100, { dur: 0.7, vol: 0.07, type: 'triangle' }); smoke() }], ...Array.from({ length: 22 }, (_, i): [number, () => void] => { const s = 1 + 8 * (i / 22) ** 0.86; return [s, () => { sound.hiss({ from: 900, to: 420, dur: 0.16, vol: 0.12 }); smoke() }] }), [8.7, () => sound.tune('76:.4 76:.8', { bpm: 240, voice: 'glass', vol: 0.09 })]],
      play(t) { const k = t < 6 ? 2.6 * ramp(t, 0.8, 5) : 2.6 * (1 - ramp(t, 6, 9.2)); rideOld(k); old.forEach((g, i) => (g.position.y += t ? 0.008 * Math.sin(t * 22 + i) : 0)); guard.rotation.z = 0.12 * Math.sin(t * 9) * hold(t, 0.2, 0.5, 2, 2.4) },
      idle(t, dt) { if (dt && Math.floor(t * 0.8) !== Math.floor((t - dt) * 0.8)) puff(old[0].localToWorld(V(0.14, 0.38, 0)), ['#ffffff'], 3, 0.6, 0.06) },
      focus: 0.13, look: [0, 0.3, 0], photo: 3.4,
    })

    // ---------- Lauvlia ----------
    const glade = stand('model', 0.1), easel = kit.live(glade, 0.3, 0, 0.28), painter = doll(kit, glade, '#5b4a3a', { hair: '#5a3f2a', hat: '#d9c08a' }), hand = limb(kit, painter, '#5b4a3a', 1), stump = mossTroll(kit, glade), bird = kit.live(glade)
    kit.house(glade, '#8a4a2c', 0.72, -0.55, { w: 0.46, d: 0.6, h: 0.34, turn: -0.5, roof: '#4f5a4a' }); for (const [x, z, s, c] of [[-0.75, -0.5, 0.8, 0], [-0.98, -0.1, 0.7, 1], [-0.45, -0.85, 0.95, 0], [0.08, -0.95, 0.75, 1]] as const) (c ? kit.tree(glade, x, z, s, -0.03, '#e0b03c') : kit.spruce(glade, x, z, s, -0.03))
    stump.g.position.set(-0.42, 0, -0.05); stump.g.rotation.y = 0.75; painter.position.set(0.52, 0, 0.5); painter.rotation.y = -2.05; painter.scale.setScalar(1.05); hand.rotation.x = -1.45; kit.rod(hand, '#d9a765', [0.02, -0.17, 0], [0.02, -0.29, 0.02], 0.009)
    for (const s of [-1, 1]) kit.rod(easel, '#9a6a3e', [s * 0.14, 0, 0.02], [s * 0.05, 0.62, 0], 0.014); easel.rotation.y = 0.95; kit.box(easel, '#fbf6e8', 0.36, 0.3, 0.02, 0, 0.27, 0.03); const pic = kit.live(easel, 0, 0.3, 0.045); kit.ball(pic, '#64793f', 0.1, 0, 0.13, 0, 0.09, 0.006); kit.ball(pic, '#7d6a4e', 0.085, 0, 0.09, 0.003, 0.075, 0.006); kit.ball(pic, '#95805e', 0.03, 0, 0.07, 0.009, 0.028, 0.006); for (const s of [-1, 1]) kit.ball(pic, '#fff3c4', 0.017, s * 0.034, 0.11, 0.009, 0.017, 0.006)
    kit.ball(bird, '#d8572f', 0.045, 0, 0.05, 0, 0.045, 0.06); kit.ball(bird, '#7a5a42', 0.045, 0, 0.065, -0.02, 0.04, 0.055); kit.ball(bird, '#7a5a42', 0.03, 0, 0.1, 0.03); kit.cone(bird, '#33302c', 0.01, 0.03, 0, 0.095, 0.055, 5).rotation.x = Math.PI / 2
    secret('model', glade, {
      seconds: 10,
      cues: [...Array.from({ length: 9 }, (_, i): [number, () => void] => [0.5 + i * 0.38, () => sound.hiss({ from: 3000, to: 2200, dur: 0.12, vol: 0.04 })]), [3.7, () => sound.tune('88:.3 91:.3 88:.3', { bpm: 280, voice: 'glass', vol: 0.09 })], [5, () => sound.glide(110, 190, { dur: 1.1, type: 'sawtooth', vol: 0.05 })], [6.2, () => { sound.hiss({ from: 700, to: 2600, dur: 0.35, vol: 0.3 }); sound.note(40, { voice: 'brass', dur: 0.4, vol: 0.14 }); sparks.burst(glade.localToWorld(V(-0.15, 0.55, 0.2)), { n: 30, colors: ['#e0b03c', '#cf7f35', '#64793f'], up: 1.4, speed: 1.5 }) }], [7.3, () => sound.tune('60:.5 63:.5 60:1', { bpm: 170, voice: 'wood', vol: 0.12 })]],
      play(t) {
        const sneeze = hop(t, 6.05, 6.5), hold1 = ramp(t, 4.9, 6.05) * (t < 6.05 ? 1 : 0); stump.wake(hold(t, 1.6, 2.1, 9.2, 9.7)); stump.head.rotation.set(-0.3 * hold1 + 0.45 * sneeze, 0, 0); stump.mouth.scale.set(1, 0.4 + 0.8 * hold1 + 1.4 * sneeze, 1); stump.g.position.y = 0.06 * sneeze
        const here = part(t, 2.8, 3.8), off = part(t, 6.1, 7.4), nose = V(-0.15, 0.4, 0.2); bird.visible = t > 2.7 && t < 7.4; bird.position.set(lerp(lerp(1.2, nose.x, ramp(here, 0, 1)), 1.4, off), lerp(1.6, nose.y, ramp(here, 0, 1)) + 1.4 * off, lerp(-0.4, nose.z, here)); bird.rotation.y = here < 1 ? -1.6 : 0.6 + (off ? 1 : 0); bird.position.y += here > 0 && here < 1 ? 0.05 * Math.sin(t * 40) : 0
        // The easel blows over, the hat too. The painter has seen worse.
        easel.rotation.x = -1.4 * ramp(t, 6.2, 6.6) * (1 - ramp(t, 8.6, 9.3)); painter.rotation.x = -0.35 * hold(t, 6.2, 6.4, 7, 7.6); hand.rotation.z = 0.18 * Math.sin(t * 11) * hold(t, 0.4, 0.6, 4.8, 5.2); show(pic, Math.max(0.01, t ? ramp(t, 0.4, 4.6) : 1))
      },
      idle(t) { stump.wake(Math.max(0, Math.sin(t * 0.7) * 6 - 5.2)); hand.rotation.z = 0.12 * Math.sin(t * 6) * Math.max(0, Math.sin(t)) },
      focus: 0.12, look: [0, 0.5, 0.05], photo: 5.8,
    })

    // ---------- the blue works ----------
    const works = stand('blue', 0.05), smelt = kit.live(works), tea = cup(kit, works), ore = kit.live(works), brush = kit.live(works), smith = doll(kit, works, '#6a5a48', { hat: '#3a3530', trousers: '#3b4660' })
    kit.house(works, '#e8d9b0', -0.62, -0.42, { w: 0.62, d: 1, h: 0.5, roof: '#8a4c3a', turn: Math.PI / 2, floors: 1, chimney: false }); kit.house(works, '#b5452f', -0.66, -1.16, { w: 0.42, d: 0.5, h: 0.36, roof: '#5a4a4a', turn: Math.PI / 2 }); for (const x of [-0.85, -0.4]) { kit.box(works, '#a3553c', 0.17, 1.3, 0.17, x, 0, -0.62); kit.box(works, '#7f3f2c', 0.21, 0.06, 0.21, x, 1.28, -0.62) }
    // The waterfall beside it, and the pot where the blue is boiled.
    kit.ball(works, '#83878a', 0.42, 0.52, 0.1, -1.17, 0.72, 0.34); kit.ball(works, '#777b7e', 0.36, 1.0, 0.1, -1.07, 0.62, 0.32); const fall = kit.box(works, kit.lit('#d3edf5'), 0.2, 0.7, 0.04, 0.77, 0.03, -0.82); fall.rotation.x = -0.12; kit.disk(works, blue, 0.3, 0.04, 0.8, 0.02, -0.64, 0.3, 18)
    const pot = kit.live(works, -0.62, 0, 0.42); kit.disk(pot, '#3f434c', 0.16, 0.2, 0, 0.03, 0, 0.2, 14); const brew = kit.live(pot, 0, 0.2, 0); kit.disk(brew, kit.lit('#2748d0'), 0.18, 0.02, 0, 0, 0, 0.18, 14)
    tea.g.position.set(0.42, 0, 0.35); tea.g.scale.setScalar(1.55); tea.g.rotation.y = -0.1; kit.box(ore, '#7a573f', 0.26, 0.12, 0.18, 0, 0.06, 0); for (let i = 0; i < 5; i++) kit.ball(ore, i % 2 ? '#8b8f98' : '#a39aa8', 0.06, -0.08 + i * 0.04, 0.2 + 0.02 * (i % 2), i % 2 ? 0.04 : -0.03); for (const x of [-0.08, 0.08]) kit.ball(ore, '#22262e', 0.04, x, 0.04, 0.1, 0.04, 0.015); for (const z of [0.36, 0.5]) kit.box(works, '#6b6a72', 1, 0.02, 0.02, -1.0, 0.005, z)
    kit.rod(brush, '#d9a765', [0, 0, 0], [0.16, 0.62, 0.26], 0.022); kit.cone(brush, '#1c3fae', 0.04, 0.12, 0, -0.03, 0, 8).rotation.x = Math.PI; smith.position.set(-0.36, 0, 0.62); smith.rotation.y = -0.8
    act('blue', works, {
      seconds: 10,
      cues: [[0.2, () => sound.hiss({ from: 300, to: 700, dur: 1.4, vol: 0.13 })], [1.7, () => { sound.note(40, { voice: 'wood', dur: 0.3, vol: 0.3 }); sparks.burst(works.localToWorld(V(-0.62, 0.35, 0.42)), { n: 14, colors: ['#8b8f98', '#a39aa8'], up: 0.9, speed: 0.5 }) }], [2.4, () => sound.hiss({ from: 200, to: 900, dur: 1.4, vol: 0.18 })], ...[2.4, 2.8, 3.2, 3.6, 4, 4.4].map((s): [number, () => void] => [s, () => { for (const x of [-0.85, -0.4]) puff(works.localToWorld(V(x, 1.4, -0.62)), ['#3f63e0', '#7f9bf0', '#c9d5fb'], 7) }]), ...Array.from({ length: 9 }, (_, i): [number, () => void] => [4.4 + i * 0.4, () => sound.note([64, 67, 71, 74, 76, 79, 83, 86, 88][i], { voice: 'glass', dur: 0.8, vol: 0.1 })]), [8.3, () => { sound.tune('88:.5 91:1', { bpm: 220, voice: 'bell', vol: 0.1 }); sparks.burst(tea.g.localToWorld(V(0, 0.6, 0)), { n: 24, colors: ['#1c3fae', '#ffffff', '#7f9bf0'] }) }]],
      play(t) {
        const roll = part(t, 0.1, 1.6), blank = t > 0 && t < 9.99 ? 1 - ramp(t, 0.1, 0.5) : 1; show(ore, hold(t, 0, 0.2, 1.6, 1.8)); ore.position.set(lerp(-1.55, -0.86, roll), 0, 0.43); ore.rotation.z = -0.9 * ramp(t, 1.5, 1.75)
        brew.scale.setScalar(Math.max(0.01, t ? ramp(t, 2, 4) : 1)); brew.position.y = 0.2 + 0.012 * Math.sin(t * 9); smelt.position.y = 0; smith.rotation.x = 0.2 * Math.sin(t * 5) * hold(t, 1.8, 2.2, 4, 4.3)
        // The painting comes on, flower by flower.
        const n = part(t, 4.3, 8) * 9; tea.strokes.forEach((s, i) => { const k = Math.max(blank, pop(part(n, i, i + 1)) * (n > i ? 1 : 0)); s.scale.setScalar(Math.max(0.01, k)); s.visible = k > 0.02 }); show(tea.rim, Math.max(blank, ramp(t, 7.9, 8.3)))
        const a = -1.35 + (Math.min(8.5, n) / 9) * 2.9 - 0.1, on = hold(t, 4, 4.4, 8, 8.5); show(brush, on); brush.position.set(0.42 + Math.sin(a) * 0.53, 0.46 + 0.07 * Math.sin(t * 13), 0.35 + Math.cos(a) * 0.53); brush.rotation.y = a - 0.4
      },
      focus: 0.145, look: [0, 0.6, 0.1], photo: 7.4,
    })

    // ---------- Vikersund ----------
    // The jumpers come down towards the river in the west, so the board with the length is turned round to us.
    const hillG = stand('vikersund', Math.PI + 0.05, 0.95), fly = flyingHill(kit, hillG), flier = jumper(kit, hillG), crowd = kit.live(hillG), chute = new T.CatmullRomCurve3(fly.up.map(([x, y]) => V(x, y, 0))), run2 = new T.CatmullRomCurve3(fly.down.slice(4).map(([x, y]) => V(x, y, 0)))
    for (let i = 0; i < 26; i++) { const x = 0.7 + 1.25 * dice(i, 1), s = i % 2 ? 1 : -1, b = kit.group(crowd, x, 0.06 + 0.24 * Math.max(0, 0.95 - x), s * (0.42 + 0.26 * dice(i, 2))); kit.ball(b, ['#c8372d', '#1d3a72', '#e9b23b', '#f4f1ea', '#2f8fd0'][i % 5], 0.05, 0, 0.07, 0, 0.08); kit.ball(b, '#f0c09a', 0.034, 0, 0.17, 0) }
    for (const [x, z] of [[0.75, -0.72], [1.6, -0.72], [2.0, 0.42]]) kit.flag(hillG, x, 0.02, z, { h: 0.55 })
    const sign = kit.live(hillG, 1.55, 0.95, 0.72); sign.rotation.y = Math.PI; kit.box(sign, '#1b2230', 1.02, 0.34, 0.04, 0, 0, -0.01); kit.sign(sign, '253.5 m', 0.28, 0, 0.17, 0.02, { bg: '#1b2230', ink: '#ffd24a' }); for (const x of [-0.4, 0.4]) kit.rod(sign, '#8d9097', [x, 0, -0.02], [x, -0.95, -0.02], 0.02)
    act('vikersund', hillG, {
      seconds: 9.5,
      cues: [[0.3, () => sound.tune('60:.5 60:.5 60:.5 72:1', { bpm: 110, voice: 'wood', vol: 0.12 })], [2.2, () => sound.hiss({ from: 300, to: 1600, dur: 1.2, vol: 0.18 })], [3.3, () => { sound.note(50, { voice: 'wood', dur: 0.1, vol: 0.25 }); sound.hiss({ from: 1700, to: 700, dur: 3, vol: 0.09 }) }], [3.5, () => sound.glide(320, 520, { dur: 2.6, vol: 0.05 })], [6.3, () => { sound.hiss({ from: 2400, to: 500, dur: 0.8, vol: 0.22 }); sparks.burst(hillG.localToWorld(V(1.0, 0.25, 0)), { n: 30, colors: ['#ffffff', '#dcebf3'], up: 1, speed: 1 }) }], [7.2, () => { sound.tune('67:.5 72:.5 76:.5 79:1.5', { bpm: 230, voice: 'brass', vol: 0.09 }); sparks.burst(hillG.localToWorld(V(1.5, 1.2, -0.4)), { n: 36, colors: ['#ffd24a', '#c8372d', '#ffffff'] }) }]],
      play(t) {
        // Long, low and calm. The hill runs out before he does.
        const a = part(t, 2.1, 3.3) ** 1.7, b = part(t, 3.3, 6.3), c = ramp(t, 6.3, 8); flier.g.visible = t > 0
        if (b <= 0) { const v = chute.getPointAt(a); flier.g.position.set(v.x, v.y + 0.04, 0); flier.g.rotation.z = lerp(-0.85, -0.15, a); flier.b.rotation.z = -0.1 } else if (c <= 0) { flier.g.position.set(lerp(-0.72, 0.98, b), lerp(1.21, 0.22, b ** 1.35) + 0.16 * hop(b, 0, 1), 0); flier.g.rotation.z = lerp(0.12, -0.42, b) + 0.02 * Math.sin(t * 9); flier.b.rotation.z = lerp(0.6, 0.16, ramp(b, 0, 0.2)) } else { const v = run2.getPointAt(Math.min(1, c)); flier.g.position.set(v.x + 0.02, v.y + 0.04, 0); flier.g.rotation.z = lerp(-0.42, 0, c); flier.b.rotation.z = lerp(0.2, 1.25, ramp(c, 0, 0.3)) }
        flier.g.scale.setScalar(Math.max(0.01, 1.1 * hold(t, 0, 0.3, 9, 9.4))); show(sign, pop(part(t, 7, 7.4)) * (1 - ramp(t, 9, 9.5))); crowd.position.y = 0.05 * Math.abs(Math.sin(t * 10)) * hold(t, 6.2, 6.6, 8.6, 9.2)
      },
      focus: 0.15, look: [0.15, 0.9, 0], photo: 5,
    })

    // ---------- Tyrifjorden ----------
    const cliff = stand('view', 0.2), king = doll(kit, cliff, '#1f3a78', { trousers: '#f4f1ea', hair: '#3b2f2a' }), guide = doll(kit, cliff, '#6a5a48', { hat: '#3a3530' }), barrels = Array.from({ length: 4 }, (_, i) => { const b = kit.live(cliff); kit.disk(b, '#a5774a', 0.085, 0.18, 0, -0.3, 0, 0.085, 12); kit.disk(b, '#5a4a3a', 0.09, 0.02, 0, -0.26, 0, 0.09, 12); kit.disk(b, '#5a4a3a', 0.09, 0.02, 0, -0.18, 0, 0.09, 12); kit.rod(b, '#33394a', [0, -0.12, 0], [0, 0, 0], 0.01); if (i % 2) { kit.ball(b, '#f0c09a', 0.05, 0, -0.07, 0); kit.ball(b, ['#c8372d', '#e9b23b'][i >> 1], 0.055, 0, -0.045, -0.005, 0.04) } return b })
    kit.disk(cliff, '#8d8f8c', 0.5, 0.42, 0, -0.06, 0, 0.42, 9); kit.disk(cliff, '#93a05a', 0.42, 0.03, 0, 0.35, 0, 0.42, 16); for (let i = 0; i < 9; i++) { const a = (i / 8) * Math.PI + Math.PI * 0.62; kit.rod(cliff, '#e9e4da', [Math.cos(a) * 0.4, 0.36, Math.sin(a) * 0.4], [Math.cos(a) * 0.4, 0.52, Math.sin(a) * 0.4], 0.014) }
    kit.flag(cliff, 0.3, 0.36, -0.2, { h: 0.9 }); kit.lathe(king, '#c8372d', [[0.12, 0], [0.13, 0.1], [0.09, 0.3]], 0, 0.06, -0.04, 10).scale.z = 0.7; const crown = kit.live(king, 0, 0.5, 0); kit.disk(crown, kit.lit('#f2c14a'), 0.07, 0.05, 0, 0, 0, 0.085, 8); for (let i = 0; i < 6; i++) kit.cone(crown, kit.lit('#f2c14a'), 0.02, 0.05, Math.cos(i * 1.047) * 0.072, 0.045, Math.sin(i * 1.047) * 0.072, 5)
    // The view: the lake is to the west and south-west. The fog lies on it until the king is up.
    const ropeA = V(-0.2, 0.86, 0.3), around = Array.from({ length: 24 }, (_, i): [number, number, number] => { const a = (i / 24) * TAU, x = cliff.position.x + Math.cos(a) * 0.95, z = cliff.position.z + Math.sin(a) * 0.95; return [x, z, land.wet(x, z, 0.08) ? 9 : height(x, z)] }), [bx, bz] = around.reduce((a, b) => (b[2] < a[2] ? b : a)), foot = cliff.worldToLocal(V(bx, height(bx, bz) + 0.5, bz)); for (const v of [ropeA, foot]) kit.rod(cliff, '#6b6a72', [v.x, v.y - (v === foot ? 0.5 : 0.5), v.z], [v.x, v.y, v.z], 0.022); kit.rod(cliff, '#33394a', [ropeA.x, ropeA.y, ropeA.z], [foot.x, foot.y, foot.z], 0.008)
    const mist = Array.from({ length: 9 }, (_, i) => { const [x, z] = at(60.07 - 0.028 * (i % 5) - 0.02 * (i > 4 ? 1 : 0), 10.17 + 0.03 * (i % 3) + (i > 4 ? 0.04 : 0)), c = kit.cloud(root, x, 0.5, z, 0.62 + 0.2 * dice(i, 3), '#f4f6f5'); return { c, x, z, s: 0.7 + 0.25 * dice(i, 3), a: i * 2.4 } })
    kit.rod(king, '#1f3a78', [0.1, 0.32, 0], [0.12, 0.16, 0.05], 0.03); const arm = limb(kit, king, '#1f3a78', -1); king.scale.setScalar(1.15)
    act('view', cliff, {
      seconds: 10,
      cues: [...Array.from({ length: 7 }, (_, i): [number, () => void] => [0.4 + i * 0.35, () => sound.note(50 + (i % 2) * 3, { voice: 'wood', dur: 0.1, vol: 0.1 })]), [3, () => sound.hiss({ from: 300, to: 160, dur: 1, vol: 0.12 })], [4, () => { sound.tune('60:1 64:1 67:1 72:2', { bpm: 150, voice: 'organ', vol: 0.07 }); sound.tune('72:1 76:1 79:1 84:3', { bpm: 150, voice: 'glass', vol: 0.09 }) }], [7.4, () => sound.tune('67:.5 67:.25 67:.25 72:1.5', { bpm: 160, voice: 'brass', vol: 0.08 })]],
      play(t) {
        const up = part(t, 0.3, 2.9); guide.position.set(lerp(0.75, 0.12, up), 0.38 * ramp(up, 0.35, 0.75) + 0.03 * Math.abs(Math.sin(t * 9)) * (up < 1 ? 1 : 0), lerp(0.5, 0.02, up)); king.position.set(lerp(1.05, -0.1, up), 0.38 * ramp(up, 0.5, 0.85) + 0.03 * Math.abs(Math.sin(t * 9 + 1)) * (up < 1 ? 1 : 0), lerp(0.62, 0.06, up)); guide.rotation.y = king.rotation.y = lerp(-2, -1.2, up)
        for (const d of [guide, king]) show(d, hold(t, 0.05, 0.4, 9.4, 9.9), d === king ? 1.15 : 0.95); arm.rotation.x = -2.7 * hold(t, 5, 5.6, 7, 7.4); crown.position.y = 0.5 + 0.1 * hop(t, 4.4, 5); limbUp(guide, t)
        const lift = hold(t, 3.4, 5.6, 8.8, 9.9), thick = t > 0 ? hold(t, 0, 0.5, 9.6, 10) : 0; mist.forEach(({ c, x, z, s, a }) => { c.position.set(x + Math.cos(a) * 2.2 * lift, 0.45 + 1.1 * lift, z + Math.sin(a) * 2.2 * lift); show(c, thick * (1 - 0.95 * lift) + 0.001, s) })
      },
      focus: 0.2, look: [-0.9, 0.2, 0.7], photo: 6.4,
    })
    function limbUp(d: T.Object3D, t: number) { d.rotation.z = 0.06 * Math.sin(t * 3) }

    // ---------- Åsa: uphill timber ----------
    const chain = kit.live(root), [ax, az] = at(60.122, 10.345), [bx2, bz2] = at(60.165, 10.5), climb = Array.from({ length: 21 }, (_, i) => { const k = i / 20, x = lerp(ax, bx2, k), z = lerp(az, bz2, k); return V(x, Math.max(height(x, z), land.lakes[0].y) + 0.14, z) }); for (let n = 0; n < 3; n++) for (let i = 1; i < 20; i++) climb[i].y = Math.max(climb[i].y, (climb[i - 1].y + climb[i + 1].y) / 2)
    const base = climb[7].clone(); chain.position.copy(base); const track = new T.CatmullRomCurve3(climb.map((v) => v.clone().sub(base))), dirA = Math.atan2(-(bz2 - az), bx2 - ax)
    for (let i = 0; i < 20; i++) { const a = climb[i].clone().sub(base), b = climb[i + 1].clone().sub(base), g = kit.group(chain, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2), l = a.distanceTo(b); g.rotation.set(0, dirA, Math.asin((b.y - a.y) / l), 'YXZ'); for (const s of [-1, 1]) kit.box(g, '#a5774a', l + 0.02, 0.05, 0.025, 0, -0.03, s * 0.08); kit.box(g, '#5d5148', l + 0.02, 0.02, 0.1, 0, -0.04, 0); if (i % 2) kit.box(g, '#8a5f3a', 0.03, 0.397, 0.2, 0, -0.42, 0) }
    const wheels = [0.22, 0.52, 0.82].map((k) => { const v = track.getPoint(k), w = waterwheel(kit, chain, 0.34); w.position.set(v.x + Math.sin(dirA) * 0.3, v.y + 0.24, v.z + Math.cos(dirA) * 0.3); w.rotation.y = dirA; const hx = v.x - Math.sin(dirA) * 0.28, hz = v.z - Math.cos(dirA) * 0.28, foot = Math.min(v.y - 0.16, height(base.x + hx, base.z + hz) - base.y - 0.06); kit.box(chain, '#8a4a2c', 0.24, v.y + 0.18 - foot, 0.24, hx, foot, hz); kit.cone(chain, '#5a4a4a', 0.22, 0.16, v.x - Math.sin(dirA) * 0.28, v.y + 0.18, v.z - Math.cos(dirA) * 0.28, 4).rotation.y = Math.PI / 4 + dirA; return w })
    const logs = Array.from({ length: 6 }, () => { const g = kit.live(chain), l = kit.disk(g, '#b98a5a', 0.05, 0.42, -0.21, 0.02, 0, 0.044, 9); l.rotation.z = -Math.PI / 2; for (const x of [-0.212, 0.205]) kit.disk(g, '#f0d9a8', 0.044, 0.008, x, 0.02, 0, 0.044, 9).rotation.z = -Math.PI / 2; return g }), rider = doll(kit, chain, '#b5452f', { hat: '#3a3530' })
    const ship = (s: number, all: number) => logs.forEach((g, i) => { const k = (s + i / 6) % 1, v = track.getPoint(k), w = track.getTangent(k); g.position.copy(v); g.rotation.set(0, dirA, Math.asin(w.y), 'YXZ'); show(g, all * hold(k, 0, 0.05, 0.94, 1)) })
    secret('logs', chain, {
      seconds: 9,
      cues: [[0.2, () => sound.hiss({ from: 500, to: 900, dur: 7.5, vol: 0.08 })], ...Array.from({ length: 20 }, (_, i): [number, () => void] => [0.5 + i * 0.38, () => sound.note(i % 2 ? 45 : 48, { voice: 'wood', dur: 0.12, vol: 0.14 })]), [5.4, () => sound.tune('72:.5 74:.5 76:1', { bpm: 200, voice: 'bell', vol: 0.08 })], [8.2, () => { sound.hiss({ from: 1500, to: 300, dur: 0.5, vol: 0.16 }); sparks.burst(chain.localToWorld(track.getPoint(1)), { n: 22, colors: ['#ffffff', '#a9ddec'], up: 1.2 }) }]],
      play(t) { ship(0.02 * 0 + t / 9, 1); wheels.forEach((w) => (w.rotation.z = t * 2.8)); const k = 0.08 + 0.86 * part(t, 0.4, 8.2), v = track.getPoint(k); show(rider, hold(t, 0.3, 0.7, 8, 8.4), 0.8); rider.position.set(v.x, v.y + 0.06, v.z); rider.rotation.y = dirA + Math.PI / 2; rider.rotation.z = 0.12 * Math.sin(t * 5) },
      idle(t) { ship((t * 0.05) % 1, 1); wheels.forEach((w) => (w.rotation.z = t * 1.3)) },
      focus: 0.13, look: [0.3, 0.35, 0], photo: 5,
    })

    // ---------- Uvdal ----------
    const yardU = stand('uvdal', 0.2, 1.12), church = uvdal(kit, yardU); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; if (Math.sin(a) < 0.92) kit.ball(yardU, '#8d8f8c', 0.09, Math.cos(a) * 0.92, 0.02, Math.sin(a) * 0.95 - 0.05, 0.06) } kit.path(yardU, '#c9bda6', [[0, 0.52], [0.05, 0.8], [0, 1.1]], 0.2, { y: 0.015 })
    act('uvdal', yardU, {
      seconds: 9,
      cues: [[0.2, () => sound.note(57, { dur: 2.4, vol: 0.12 })], [0.9, () => sound.glide(160, 90, { dur: 1.1, type: 'sawtooth', vol: 0.035 })], [1.8, () => sound.tune('60:1 64:1 67:1 71:1 72:3', { bpm: 130, voice: 'organ', vol: 0.06 })], ...Array.from({ length: 6 }, (_, i): [number, () => void] => [2 + i * 0.5, () => sound.note([72, 76, 79, 83, 84, 88][i], { voice: 'glass', dur: 1, vol: 0.09 })]), [8, () => sound.note(45, { voice: 'wood', dur: 0.4, vol: 0.2 })]],
      play(t) {
        const open = hold(t, 0.8, 2, 7.2, 8); church.doors.forEach((d, i) => (d.rotation.y = (i ? 1 : -1) * 1.95 * open))
        church.vines.forEach((v, i) => { const k = pop(part(t, 1.9 + i * 0.35, 3.4 + i * 0.35)) * (1 - ramp(t, 6.6 + i * 0.06, 7.3)); show(v, k); v.rotation.z = 0.05 * Math.sin(t * 2.4 + i) })
      },
      focus: 0.13, look: [0, 0.72, 0.2], walk: [[0, 0, 27]], photo: 5.4,
    })
    // The floor of the same church, lifted up so that we can see under it.
    const crypt = stand('coins', 0.1), boy = doll(kit, crypt, '#2f8fd0', { hair: '#d9b05a', trousers: '#3b4660' }), walkers = [['#8a4a2c', '#6a5a48'], ['#4f6b52', undefined], ['#6a4a6a', '#5a4a5a']].map(([c, s]) => doll(kit, crypt, c!, { skirt: s, scarf: s ? '#f4efe2' : undefined, hair: '#6d4630' }))
    for (let i = 0; i < 8; i++) kit.box(crypt, i % 2 ? '#8a5f3a' : '#96693f', 0.145, 0.045, 0.62, -0.6 + i * 0.17, 0.52, -0.12); for (const x of [-0.6, 0, 0.6]) for (const z of [-0.36, 0.12]) kit.box(crypt, '#6b4630', 0.06, 0.52, 0.06, x, 0, z); kit.disk(crypt, '#6d5a42', 0.8, 0.03, 0, 0, 0, 0.76, 22); kit.box(crypt, '#6b4630', 0.05, 0.7, 0.05, 0.66, 0.5, -0.4); kit.box(crypt, '#d9a53a', 0.2, 0.13, 0.16, 0.6, 0.56, -0.16)
    const gold = new T.MeshStandardMaterial({ color: '#e6e9ee', metalness: 0.4, roughness: 0.3 }), coins = Array.from({ length: 6 }, () => { const c = kit.live(crypt); kit.disk(c, gold, 0.055, 0.014, 0, -0.007, 0, 0.055, 14).rotation.x = Math.PI / 2; return c }), arm2 = limb(kit, boy, '#2f8fd0', 1); boy.position.set(-0.05, 0.05, 0.62)
    secret('coins', crypt, {
      seconds: 9.6,
      cues: [...Array.from({ length: 6 }, (_, i): [number, () => void] => [1.4 + i * 0.95, () => sound.note(91 - i, { voice: 'glass', dur: 0.4, vol: 0.12 })]), ...Array.from({ length: 6 }, (_, i): [number, () => void] => [1.95 + i * 0.95, () => sound.note(60, { voice: 'wood', dur: 0.08, vol: 0.12 })]), [7.6, () => { sound.tune('79:.5 84:.5 88:1', { bpm: 240, voice: 'bell', vol: 0.1 }); sparks.burst(crypt.localToWorld(V(-0.05, 0.6, 0.6)), { n: 18, colors: ['#e6e9ee', '#ffd76a'] }) }]],
      play(t) {
        // Everybody means well. The gaps between the boards take their share.
        walkers.forEach((w, i) => { const k = part(t, 0.3 + i * 1.7, 4.6 + i * 1.7); show(w, hold(k, 0, 0.06, 0.94, 1), 0.86); w.position.set(lerp(-0.68, 0.66, k), 0.565 + 0.02 * Math.abs(Math.sin(k * 40)), -0.1 - 0.05 * i); w.rotation.y = 1.4 })
        coins.forEach((c, i) => { const s = 1.4 + i * 0.95, k = part(t, s, s + 0.55), x = -0.515 + ((i * 3) % 7) * 0.17; show(c, t > s && t < 9.2 ? 1 - ramp(t, 8.8, 9.2) : 0); c.position.set(x + 0.02 * boing(t, s + 0.55, 14, 4), lerp(0.85, 0.09, k * k), 0.16 + 0.12 * k); c.rotation.set(k * 9 + (k === 1 ? 1.2 : 0), i, 0) })
        const crawl = ramp(t, 6.4, 7.2) * (1 - ramp(t, 8.8, 9.5)); boy.rotation.set(lerp(1.25, 0.1, crawl), Math.PI, 0, 'YXZ'); boy.position.y = 0.05 + 0.08 * crawl; arm2.rotation.x = lerp(-2.4, -2.9, crawl) + 0.2 * Math.sin(t * 6) * (1 - crawl)
      },
      idle(t) { arm2.rotation.x = -2.4 + 0.25 * Math.sin(t * 4) },
      focus: 0.105, look: [0, 0.5, 0.1], photo: 5.2,
    })

    // ---------- every day ----------
    const steamer = kit.boat(root, 0, 0, { len: 0.5, color: '#f4efe2', y: 0 }), [jx, jz] = at(60.02, 10.2), /** The roomiest round (an oval, `flat` times as deep as it is wide) of open water near a spot. */ round = (cx: number, cz: number, flat: number, open: (x: number, z: number) => boolean) => { let best = [cx, cz, 0.15]; for (let r = 1; r > 0.15; r -= 0.1) for (let i = -30; i <= 30; i++) for (let k = -30; k <= 30; k++) { const x = cx + i * 0.15, z = cz + k * 0.15; if (best[2] < r && Array.from({ length: 20 }, (_, n) => [x + Math.cos(n * 0.314) * r, z + Math.sin(n * 0.314) * r * flat]).every(([a, b]) => open(a, b))) best = [x, z, r] } return best }, [tx, tz, tr] = round(jx, jz, 0.7, (x, z) => land.wet(x, z)), smacks = [0, 1].map((i) => kit.boat(root, 0, 0, { len: 0.42, color: i ? '#c8372d' : '#f4efe2' })), [sx, sz] = at(59.66, 10.4), [hx, hz, hr] = round(sx, sz, 1.5, (x, z) => land.height(x, z) < -0.06 && !land.wet(x, z) && land.out(x, z) < RIM.r - 0.6), geese = Array.from({ length: 7 }, () => kit.gull(root, 0, 0, 0, 0.8, '#b8ab98')), clouds = [[-13, -11, 1], [4, -14, 0.8], [16, -3, 0.7]].map(([x, z, s]) => ({ g: kit.cloud(root, x, 6.2, z, s), x }))
    const reindeer = Array.from({ length: 9 }, (_, i) => { const g = kit.live(root); kit.ball(g, i % 3 ? '#8f7a62' : '#b8a892', 0.1, 0, 0.17, 0, 0.065, 0.06); kit.ball(g, '#d8ccb8', 0.045, 0.11, 0.24, 0, 0.055, 0.04); for (const x of [-0.06, 0.06]) kit.box(g, '#5f4f3f', 0.025, 0.13, 0.06, x, 0, 0); kit.tube(g, '#7a6248', [[0.11, 0.28, 0], [0.07, 0.38, 0.04], [0.12, 0.44, 0.06]], 0.01); return g })
    // At night the villages glow and a light burns in the tower of the villa.
    kit.halo(isle, '#ffc873', 1.8, -0.36, 1.1, 0.3, { strength: 0.5 })
    every((t) => {
      chairs.forEach((c, i) => { const q = (t * 0.05 + i / 3) % 1, down = i > 2, v = pole(down ? 1 - q : q); c.position.set(v.x + (down ? 0.07 : -0.07), v.y, v.z) })
      barrels.forEach((b, i) => { const q = (t * 0.045 + i / 4) % 1; b.position.set(lerp(ropeA.x, foot.x, q), lerp(ropeA.y, foot.y, q), lerp(ropeA.z, foot.z, q)); b.rotation.z = 0.08 * Math.sin(t * 2 + i); show(b, hold(q, 0.02, 0.08, 0.92, 0.98), 0.8) })
      const lap = 78, k = (t % (lap * 2)) / lap, back = k > 1, d = lerp(-1.4, bergen.long + 1.4, back ? 2 - k : k); fast.forEach((c, i) => { ride(c, d + (back ? 1 : -1) * i * 0.56, back); c.visible &&= !busy })
      const a = t * 0.05; steamer.position.set(tx + Math.cos(a) * (tr - 0.12), land.lakes[0].y + 0.01, tz + Math.sin(a) * (tr - 0.12) * 0.7); steamer.rotation.y = -a - Math.PI / 2
      smacks.forEach((b, i) => { const q = t * 0.07 + i * Math.PI; b.position.set(hx + Math.cos(q) * (hr - 0.12), 0.01 * Math.sin(t * 2 + i), hz + Math.sin(q) * (hr - 0.12) * 1.5); b.rotation.y = Math.atan2(-Math.cos(q) * 1.5, -Math.sin(q)) })
      // Geese on their way south, as they are in October.
      const gx = ((t * 0.5) % 46) - 23; geese.forEach((g, i) => { const w = Math.ceil(i / 2), s = i % 2 ? 1 : -1; g.position.set(gx * 0.55 - w * 0.5 + s * w * 0.16, 4.6 + 0.08 * Math.sin(t * 2 + i), gx * 0.75 + s * w * 0.44 - w * 0.25); g.rotation.y = -0.94; g.flap(t * 7 + i * 0.7); g.visible = Math.abs(gx) < 22 && night() < 0.7 })
      clouds.forEach(({ g, x }, i) => (g.position.x = x + 0.8 * Math.sin(t * 0.06 + i * 2)))
      const roam = t * 0.02; reindeer.forEach((g, i) => { const [rx, rz] = at(60.2 + 0.05 * Math.sin(roam) + 0.022 * (i % 3), 7.85 + 0.1 * Math.cos(roam * 0.8) + 0.05 * Math.floor(i / 3) + 0.01 * (i % 2)); g.position.set(rx, height(rx, rz), rz); g.rotation.y = 2.4 + Math.sin(i * 7) * 0.5 + 0.3 * Math.sin(t * 0.3 + i) })
    })
  },
})
