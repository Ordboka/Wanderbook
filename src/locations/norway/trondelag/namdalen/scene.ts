import * as T from 'three'
import { defineScene } from '@/core/types'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { P2, P3 } from '@/engine/kit'
import * as vehicles from '@/locations/norway/vehicles'
import { rowboat, show } from '../../more-romsdal/parts'
import { farm, local, spectator } from '../parts'
import place from './location'
import { log, rockCity, salmon, swimmer } from './parts'
import { CROSS, EAST, MAIN, RING, WEST, WIDE, bridge, drive, rounds } from './ways'

type Cue = [number, () => void]
const G = 0.15, TOP = 1.95, RIM = 9.42

// The mouth of the Namsen: the town on the north bank, Spillum on the south one, and the bridge between them. Only the waterfall has been moved.
export default defineScene(place, {
  view: { yaw: -8, pitch: 38, distance: 28, target: [0.2, 0, -0.2], portrait: { yaw: 0, pitch: 50, distance: 31, target: [0, 0, 0] } },
  outside: {},
  sky: { day: ['#74b0d8', '#f6e6c6'] },
  build({ kit, root, sound, sparks, secret, act, every }) {
    const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z), foam = ['#ffffff', '#cfeaf4']
    kit.island(root, { r: 9.5, top: kit.water('#2b7497', '#8accd8'), soil: '#2f6f8f', rock: '#6d737c' })
    const NORTH: P2[] = [[-4.6, -9.4], [-7.1, -6.5], [-7.7, -4.4], [-7.1, -2.4], [-6.8, -0.4], [-4.7, -0.12], [-2.2, -0.25], [0.6, -0.4], [2.4, -0.6], [3.3, -1.5], [3.55, -2.9], [3.85, -4.1], [4.2, -5], [5.2, -7.5], [6, -9.5], [1, -14]]
    const SOUTH: P2[] = [[11, -1.2], [8.6, -0.7], [7, 0.1], [5.4, 1.3], [3.4, 2.0], [1.2, 2.1], [-0.9, 2.7], [-2.2, 3.8], [-2.4, 5.4], [-1.7, 7], [-2.6, 11], [6, 13], [13, 5]]
    for (const land of [NORTH, SOUTH]) { kit.area(root, '#d9c79a', land.map(([x, z]): P2 => [x * 1.012, z * 1.012 + (land === NORTH ? 0.1 : -0.1)]), { y: -0.1, h: 0.16, rim: RIM - 0.01 }); kit.area(root, '#8cbd66', land, { y: -0.1, h: G + 0.1, rim: RIM }) }

    // ---------- roads and the bridge ----------
    const grey = '#c9c2b6', road = (pts: P2[], w = 0.26) => kit.path(root, grey, pts, w, { y: G + 0.02 })
    road([[-6.6, -3.98], [-5, -3.98], [-3.55, -3.98]], 0.2); road([[-6.5, CROSS], [-4.5, CROSS], [EAST, CROSS]], 0.2); road([[WEST, -2.18], [-3.5, -2.18], [EAST, -2.18]], 0.15); for (const [x, z] of [[WEST, -3.98], [EAST, -4.1]]) road([[x, z], [x, -2.6], [x, -0.75]], 0.22)
    const main = road(MAIN, WIDE); main.userData = { road: main.userData.way }; road([[1.45, -1.15], [1.55, -1.9], [1.3, -2.7], [1.1, -3.3]]); road([[7.8, 1.86], [8.6, 1.6], [9.3, 1.38]]); road([[1.5, 2.75], [1.25, 3.12], [0.9, 3.5], [0.5, 4.4], [0.6, 5.6], [0.9, 7], [0.6, 9.2]])
    kit.disk(root, grey, RING.r + 0.11, 0.02, RING.x, G + 0.003, RING.z, RING.r + 0.11, 36); kit.disk(root, '#8cbd66', RING.r - 0.11, 0.035, RING.x, G + 0.005, RING.z); kit.tree(root, RING.x, RING.z, 0.42, G + 0.03); bridge(kit, root)

    // ---------- the town: rebuilt after the war, straight and tidy ----------
    const free = (x: number, z: number) => !(x < -5.3 && z > -2.3) && !(x > -3.5 && z < -2.7)
    const paint = ['#f3e6c8', '#e9c9a0', '#c8d4c8', '#f7f2e6', '#d98f6a', '#b9cbd6', '#e6c36a', '#e9b9a4']
    for (const [j, z] of [-3.52, -2.62, -1.76, -1.12].entries()) for (let i = 0; i < 6; i++) { const x = [-6.16, -5.48, -4.42, -3.74, -3.06, -2.38][i]; if (!free(x, z)) continue; const n = i + j * 6, tall = 0.36 + 0.26 * dice(n, 2); if (dice(n, 5) > 0.4) kit.block(root, paint[n % 8], 0.56, tall + 0.1, j === 3 ? 0.34 : 0.5, x, z, { y: G }); else kit.house(root, paint[(n + 3) % 8], x, z, { w: 0.42, d: j === 3 ? 0.34 : 0.5, h: 0.36, y: G, roof: ['#8a5648', '#5f6b78', '#6a5550'][n % 3] }) }
    for (const [x, z, t] of [[2.6, -2.3, 0.2], [2.9, -3.3, -0.2], [-1.35, -4.5, 0.4], [-7, -4.6, 0.1], [-6.4, -5.2, 0.5], [2.75, 4.8, 0.2], [-0.4, 6.9, 0.3], [0.1, 7.9, -0.2], [1.35, 6.4, 0.1], [1.4, 5.2, -0.1], [1.98, 4.17, 0.3], [-0.5, 5.9, -0.2], [4.05, 2.6, 0.15]] as const) kit.house(root, paint[Math.floor(dice(x, z) * 8)], x, z, { w: 0.4, d: 0.5, h: 0.34, y: G, turn: t, roof: '#6a5550' })
    // The church of 1960: a tall grey hall, and a tower that stands on its own.
    const church = kit.group(root, -2.95, G, -3.82); kit.box(church, '#cfc8ba', 0.62, 0.5, 0.95); for (const s of [-1, 1]) { kit.cut(church, '#cfc8ba', [[-0.31, 0], [0.31, 0], [0, 0.42]], 0.05, 0, 0.5, s * 0.45); const r = kit.box(church, '#5d6b68', 0.56, 0.05, 1.04, s * 0.165, 0.69, 0); r.rotation.z = -s * 0.935 } kit.box(church, kit.glow('#ffd98a'), 0.09, 0.5, 0.03, 0, 0.15, 0.48); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) kit.box(church, kit.glow('#ffd98a'), 0.02, 0.28, 0.06, s * 0.31, 0.12, -0.32 + i * 0.21)
    kit.box(church, '#d8d1c3', 0.2, 1.25, 0.2, 0.55, 0, 0.42); kit.box(church, '#3a3f46', 0.21, 0.16, 0.12, 0.55, 0.98, 0.42); kit.cone(church, '#5d6b68', 0.16, 0.3, 0.55, 1.25, 0.42, 4).rotation.y = Math.PI / 4; kit.rod(church, '#e2b04a', [0.55, 1.5, 0.42], [0.55, 1.68, 0.42], 0.01); kit.rod(church, '#e2b04a', [0.5, 1.62, 0.42], [0.6, 1.62, 0.42], 0.01)
    kit.flag(root, -3.42, G, -0.34, { h: 0.9 }); for (const [x, z] of [[-4.6, -0.33], [-2.4, -0.4], [0.4, -0.75]]) kit.lamp(root, x, z, G, 0.5)
    for (const [x, z] of [[-3.75, -0.32], [-2.75, -0.35], [-6.9, -3.2], [-1.35, -3.3], [0.55, -1.7], [2.1, -1.2], [2.7, -1.5], [3.2, -2.4], [3.3, 2.3], [6.9, 0.7], [7.6, 0.2], [8.0, -0.25], [0.1, 2.75], [-0.6, 3.1], [-1.4, 6.6], [-1.1, 7.6], [-1.6, 8.2], [0.2, 6.6], [1.2, 4.3], [-7.2, -3.9], [-5.75, -4.95]]) kit.tree(root, x, z, 0.5, G)
    // The quay, and boats that are staying in today.
    kit.box(root, '#a58a68', 2.5, 0.08, 0.3, -4.3, 0.05, -0.05); for (let i = 0; i < 7; i++) kit.disk(root, '#6b4a35', 0.03, 0.22, -5.45 + i * 0.38, -0.05, 0.1); kit.boat(root, -4.9, 0.36, { color: '#ffffff', len: 0.75 }); kit.boat(root, -3.6, 0.38, { color: '#c8553d', len: 0.6, turn: Math.PI })

    // ---------- hills and woods ----------
    const klomp = kit.hill(root, -4.5, -6.5, 2.1, 2.0, { colors: ['#7bab5b', '#6b9a55', '#7c8f68', '#8d918a'], rim: RIM - 0.1, seed: 4, rough: 0.2 }), wood = (x: number, z: number, r: number, n: number, height: (x: number, z: number) => number, seed: number, size = 0.6) => kit.forest(root, x, z, r, n, { height: (a, b) => Math.max(G, height(a, b)), size, seed, skip: (a, b) => Math.hypot(a, b) > RIM - 0.35 })
    kit.rod(root, '#c9ccd2', [-4.5, 1.9, -6.5], [-4.5, 2.75, -6.5], 0.02); for (const y of [2.3, 2.6]) kit.rod(root, '#c8372d', [-4.65, y, -6.5], [-4.35, y, -6.5], 0.015)
    const [h1, h2, h3] = [kit.hill(root, 4.6, 6.4, 2.6, 1.5, { colors: ['#79a957', '#659350', '#5d8a4c'], rim: RIM - 0.1, seed: 2 }), kit.hill(root, 7.6, 3.7, 1.7, 0.9, { colors: ['#79a957', '#659350'], rim: RIM - 0.1, seed: 7 }), kit.hill(root, -1.6, -7.4, 1.8, 1.3, { colors: ['#79a957', '#659350', '#7c8f68'], rim: RIM - 0.1, seed: 5 })]
    wood(-4.5, -6.5, 1.85, 34, (a, b) => Math.max(klomp(a, b), h3(a, b)), 3); kit.forest(root, 4.7, 6.5, 2.4, 64, { height: (a, b) => Math.max(G, h1(a, b)), size: 0.6, seed: 6, skip: (a, b) => Math.hypot(a, b) > RIM - 0.35 || b < 5.1 }); wood(7.6, 4, 1.35, 22, h2, 8); wood(-1.6, -7.3, 1.7, 26, (a, b) => Math.max(klomp(a, b), h3(a, b)), 11); wood(1.9, 7.8, 0.9, 8, () => G, 14)
    for (const [x, z, c, t] of [[3.75, 4.17, '#e3c264', 0.1], [6.2, 1.9, '#d8b354', -0.55], [5.0, 2.5, '#a9cf74', -0.4]] as const) { const f = kit.group(root, x, G, z); f.rotation.y = -t; kit.box(f, c, 0.95, 0.03, 0.55); for (let i = 0; i < 6; i++) kit.box(f, '#c9a548', 0.95, 0.04, 0.015, 0, 0, -0.22 + i * 0.09) }
    farm(kit, root, -0.9, 8.5, G, 0.3); farm(kit, root, 8.1, 0.95, G, -0.4, '#f0d489', false)
    // Grong, where the Nordland Line stops, is further up the river. A corner of it has to do: the station, and the train that waits there.
    { const X = 8.8; vehicles.station(kit, root, 'nordland', 'GRONG', [X + 0.32, G, 0.05], -Math.PI / 2); kit.box(root, '#8f8578', 0.22, 0.03, 3.05, X, G, 0.92); for (let i = 0; i < 22; i++) kit.box(root, '#5d4a3c', 0.19, 0.012, 0.045, X, G + 0.03, -0.54 + i * 0.139); for (const s of [-1, 1]) kit.box(root, '#c9ccd2', 0.014, 0.018, 3.05, X + s * 0.055, G + 0.04, 0.92)
      for (const z of [-0.58, 2.42]) { kit.box(root, '#c8372d', 0.2, 0.05, 0.03, X, G + 0.09, z); for (const s of [-1, 1]) kit.rod(root, '#5d626b', [X + s * 0.06, G, z], [X + s * 0.06, G + 0.1, z], 0.01) }
      for (const i of [0, 1]) { const g = kit.live(root, X, G + 0.02, -0.2 + i * 0.62); (i ? vehicles.railcar : vehicles.engine)(kit, g, 'nordland', { len: 0.58, h: 0.18, w: 0.15, y: 0.03 }); g.rotation.y = Math.PI / 2 } }
    // An elk, as everywhere.
    const elk = kit.live(root, 6.35, G, 1.15), fur = '#5b4334'; kit.ball(elk, fur, 0.2, 0, 0.36, 0, 0.12, 0.09); for (const [x, z] of [[-0.12, -0.05], [-0.12, 0.05], [0.12, -0.05], [0.12, 0.05]]) kit.rod(elk, '#a8998a', [x, 0, z], [x, 0.3, z], 0.018); const nod = kit.live(elk, 0.17, 0.42, 0); kit.rod(nod, fur, [0, 0, 0], [0.1, 0.07, 0], 0.05); kit.ball(nod, fur, 0.09, 0.17, 0.06, 0, 0.045, 0.045); for (const s of [-1, 1]) { kit.ball(nod, '#d9c39c', 0.05, 0.09, 0.15, s * 0.11, 0.02, 0.09); for (let i = 0; i < 3; i++) kit.cone(nod, '#d9c39c', 0.012, 0.07, 0.05 + i * 0.04, 0.15, s * (0.13 + i * 0.02), 5) }

    // ---------- the plateau with the falls ----------
    const EDGE: P2[] = [[3.7, -5.3], [7.5, -2.3], [9.6, -2.0], [12, -5], [9, -12], [4.2, -10], [3.5, -7.3]]
    kit.area(root, '#7d8186', EDGE, { h: TOP - 0.1, soft: false, rim: RIM - 0.05 }); kit.area(root, '#7fae5c', EDGE, { y: TOP - 0.1, h: 0.1, soft: false, rim: RIM })
    const river = kit.water('#3a86a8', '#a5dbe4'); kit.path(root, river, [[5.41, -5.35], [5.08, -4.93], [4.67, -4.41]], 0.78, { y: TOP + 0.02 }).userData = {}; kit.path(root, river, [[6.78, -6.8], [6.4, -6.3], [5.77, -5.72]], 0.5, { y: TOP + 0.058 }); kit.disk(root, river, 0.68, 0.02, 5.41, TOP, -5.35, 0.68, 28)
    const wet = (x: number, z: number) => Math.hypot(x - 5.41, z + 5.35) < 0.9 || Math.hypot(x - 5.1, z + 4.95) < 0.62 || Math.hypot(x - 6, z + 5.95) < 0.55 || Math.hypot(x - 6.4, z + 6.35) < 0.5 || Math.hypot(x - 6.7, z + 6.75) < 0.5
    const cliff = kit.live(root, 5.6, 0, -3.8), TURN = -0.668; cliff.rotation.y = TURN
    for (let i = 0; i < 26; i++) { const x = -2.35 + i * 0.19; if ((x > -1.65 && x < -0.55) || x > 2.3) continue; const y = 0.15 + 1.5 * dice(i, 1); if (x > -0.2 && x < 2.3) { const s = 0.12 + ((x - 0.12) / 0.255) * 0.215; for (const h of [s + 0.75, s - 0.62]) if (h > 0.1 && h < TOP - 0.3 && !(h < s && x > 1.25)) kit.ball(cliff, i % 2 ? '#8b9095' : '#72767c', 0.2, x, h, -0.02, 0.24, 0.11); continue } kit.ball(cliff, ['#8b9095', '#72767c', '#989a98'][i % 3], 0.24, x, y, 0, 0.3, 0.13) }
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) kit.ball(cliff, i % 2 ? '#8b9095' : '#6f747a', 0.17, -1.1 + s * 0.56, 0.08 + i * 0.34, 0.06, 0.2, 0.16)
    kit.box(cliff, '#d8eff6', 0.94, TOP + 0.02, 0.1, -1.1, 0.02, 0.05); for (let i = 0; i < 8; i++) kit.box(cliff, i % 2 ? '#ffffff' : '#a9d8e6', 0.05, TOP - 0.04, 0.05, -1.5 + i * 0.115, 0.02, 0.1 + 0.03 * dice(i, 2))
    const spray = Array.from({ length: 16 }, (_, i) => { const g = kit.live(cliff); kit.ball(g, i % 3 ? '#ffffff' : '#c4e6f0', 0.07 + 0.05 * dice(i, 1)); return g }); for (let i = 0; i < 9; i++) kit.ball(cliff, '#f4fbfd', 0.13, -1.52 + i * 0.105, 0.03, 0.28 + 0.1 * dice(i, 4), 0.09)
    kit.box(cliff, '#e9e2d2', 0.8, 0.36, 0.4, -2.35, 0, 0.42); kit.box(cliff, '#7a4a3a', 0.86, 0.05, 0.46, -2.35, 0.36, 0.42); for (let i = 0; i < 3; i++) kit.box(cliff, kit.glow('#ffe0a0'), 0.13, 0.17, 0.02, -2.6 + i * 0.25, 0.1, 0.63) // the power station
    const behind = (x: number, z: number) => (z + 3.8) * 0.785 - (x - 5.6) * 0.619
    kit.forest(root, 6.6, -5, 3.8, 190, { height: () => TOP, size: 0.62, seed: 21, skip: (x, z) => Math.hypot(x, z) > RIM - 0.4 || behind(x, z) > -0.4 || wet(x, z) || x < 4.2 || (x < 6.6 && behind(x, z) > -1.4 && dice(x, z) > 0.4) })

    // ---------- the ladder, cut open ----------
    const STEPS = 8, step = (i: number): P3 => [0.12 + i * 0.255, 0.12 + i * 0.215, 0.09]
    for (let i = 0; i < STEPS; i++) { const [x, y] = step(i); kit.box(cliff, '#262b35', 0.262, 0.5, 0.05, x, y - 0.04, 0); kit.box(cliff, '#b7b2a6', 0.262, 0.05, 0.2, x, y - 0.09, 0.09); kit.box(cliff, kit.glass('#5fb6d2', 0.72), 0.24, 0.17, 0.15, x, y - 0.04, 0.09); kit.box(cliff, '#d9d4c6', 0.024, 0.24, 0.2, x + 0.13, y - 0.06, 0.09) }
    kit.box(cliff, '#262b35', 0.62, 0.44, 0.05, 1.72, 0.05, 0.01); kit.box(cliff, kit.glow('#ffd98a', '#8a7a5a'), 0.54, 0.34, 0.03, 1.72, 0.08, 0.03); kit.sign(cliff, 'TRAPP →', 0.15, -0.28, 0.55, 0.2, { bg: '#2f6b4a', ink: '#ffffff', font: '700 80px Arial, sans-serif' }); kit.rod(cliff, '#6b4a35', [-0.28, 0, 0.17], [-0.28, 0.5, 0.17], 0.02)
    const climbers = [0, 1, 2].map((i) => { const g = salmon(kit, cliff, { spots: 4, side: i ? '#c9d3da' : '#f0a890', back: i ? '#4d6478' : '#a85a48' }); g.scale.setScalar(i ? 0.24 : 0.34); return g }), watchers = [0, 1].map((i) => { const g = local(kit, cliff, i ? '#e6c36a' : '#c8553d', { hair: i ? '#4a2f1d' : '#d9b36a' }); g.scale.setScalar(i ? 0.42 : 0.62); g.position.set(1.62 + i * 0.22, 0.06, 0.13); g.rotation.y = -0.5; return g })
    /** Up the stairs, one step after the other. k runs from 0 to the number of steps. */
    const climb = (g: ReturnType<typeof salmon>, k: number) => { const i = Math.min(STEPS - 1, Math.floor(k)), f = k - i, a = i ? step(i - 1) : ([-0.25, 0.0, 0.34] as P3), b = step(i), go = ramp(f, 0.25, 0.8); g.position.set(lerp(a[0], b[0], go), lerp(a[1], b[1], go) + 0.04 + 0.2 * hop(f, 0.25, 0.8), lerp(a[2], b[2], go)); g.rotation.set(0, 0, 1.1 * Math.cos(part(f, 0.2, 0.85) * Math.PI) * (f > 0.2 && f < 0.85 ? 1 : 0)) }
    act('ladder', cliff, {
      seconds: 11,
      cues: [[0.5, () => sound.glide(300, 800, { dur: 0.3, vol: 0.09 })], [1.15, () => sound.note(38, { voice: 'wood', dur: 0.2, vol: 0.25 })], [1.8, () => sound.glide(300, 950, { dur: 0.35, vol: 0.09 })], [2.55, () => { sound.note(36, { voice: 'wood', dur: 0.2, vol: 0.25 }); sound.tune('60 59 58:2', { bpm: 280, voice: 'brass', vol: 0.05 }) }], [3.6, () => sound.note(84, { voice: 'bell', dur: 0.3, vol: 0.1 })], ...Array.from({ length: STEPS }, (_, i): Cue => [4.1 + i * 0.62, () => { sound.note([60, 62, 64, 65, 67, 69, 71, 72][i], { voice: 'glass', dur: 0.35, vol: 0.13 }); sound.hiss({ from: 1800, to: 900, dur: 0.12, vol: 0.06 }) }]), [9.1, () => sound.tune('72:.5 76:.5 79:.5 84:1.5', { bpm: 260, voice: 'bell', vol: 0.09 })]],
      play(t, dt) {
        const [hero, ...rest] = climbers, a = hop(t, 0.4, 1.3), b = hop(t, 1.7, 2.7), up = part(t, 3.9, 8.9) * STEPS; show(hero, t > 0 ? Math.min(1, t * 5) * (1 - ramp(t, 9.5, 9.9)) : 0, 0.42)
        if (t < 3.3) { const big = b > 0 ? 1.45 : 1; hero.position.set(-1.1 + 0.12 * Math.sin(t * 3), 0.06 + (a * 0.95 + b) * big * 0.85, 0.42); hero.rotation.set(0, 0, a + b > 0 ? lerp(1.35, -1.5, part(t, t < 1.5 ? 0.4 : 1.7, t < 1.5 ? 1.3 : 2.7)) : 0) }
        else if (t < 3.95) { hero.position.set(lerp(-1.1, -0.3, ramp(t, 3.3, 3.8)), 0.06, 0.42); hero.rotation.set(0, 0, 0.5 * hold(t, 3.5, 3.6, 3.8, 3.9)) }
        else if (up < STEPS) climb(hero, up)
        else { const k = part(t, 8.9, 9.7), l = step(STEPS - 1); hero.position.set(l[0] - 0.3 * k, l[1] + 0.05 + 0.45 * hop(k, 0, 1) + 0.25 * k, 0.09 - 0.7 * k); hero.rotation.set(0, Math.PI * k, 1.2 * (1 - 2 * k)) }
        hero.tail.rotation.y = 0.6 * Math.sin(t * 22)
        rest.forEach((g, i) => { const k = (t * 1.35 + 3 + i * 3.2) % (STEPS + 1); show(g, k < STEPS ? 1 : 0, 0.24); climb(g, Math.min(STEPS - 0.01, k)); g.tail.rotation.y = 0.5 * Math.sin(t * 20 + i) })
        watchers.forEach((g, i) => { g.position.y = 0.06 + 0.05 * Math.abs(Math.sin(t * 8 + i)) * hold(t, 6.4, 6.7, 9.6, 10); g.arms[1].rotation.z = 2.4 * hold(t, 6.4, 6.8, 9.6, 10); g.rotation.y = -0.5 - 0.3 * hold(t, 0.4, 0.9, 3, 3.5) })
        if (dt && [1.3, 2.7, 9.65].some((s) => Math.abs(t - s) < 0.04)) sparks.burst(cliff.localToWorld(hero.position.clone()), { n: 14, colors: foam, up: 1.6, speed: 0.8 })
      },
      idle: (t) => climbers.forEach((g, i) => { const k = (t * 0.8 + i * 2.9) % (STEPS + 1); show(g, k < STEPS ? 1 : 0, i ? 0.24 : 0.28); climb(g, Math.min(STEPS - 0.01, k)); g.tail.rotation.y = 0.5 * Math.sin(t * 16 + i) }),
      focus: 0.2, walk: [[0, -31, 17]], look: [0.4, 1.65, 0], photo: 6.6,
    })

    // ---------- the small ones above ----------
    const home = kit.live(root, 5.41, TOP + 0.02, -5.35), tiny = Array.from({ length: 9 }, (_, i) => { const g = salmon(kit, home, { back: '#7a6a3c', side: '#e6d9a0', spots: 4 }); g.scale.setScalar(0.15 + 0.05 * dice(i, 2)); return g }), giant = salmon(kit, home), glint = kit.halo(home, '#fff2b8', 0.5, 0, 0.26, 0, { always: true, strength: 0.7 }); giant.scale.setScalar(1.3)
    for (const [x, z, r] of [[-0.72, 0.05, 0.14], [0.5, 0.55, 0.17], [0.7, 0.3, 0.1], [-0.66, 0.27, 0.09]]) kit.ball(home, '#8f9498', r, x, 0.02, z, r * 0.7)
    const circle = (t: number) => tiny.forEach((g, i) => { const a = (i / 9) * TAU + t * 0.7, r = 0.28 + 0.2 * dice(i, 1), leap = hop((t * 0.4 + i * 0.29) % 1, 0, 0.16); g.position.set(Math.cos(a) * r, 0.02 + 0.2 * leap, Math.sin(a) * r); g.rotation.set(0, -a - Math.PI / 2, leap > 0 ? 0.8 * Math.cos((((t * 0.4 + i * 0.29) % 1) / 0.16) * Math.PI) : 0, 'YXZ'); g.tail.rotation.y = 0.6 * Math.sin(t * 24 + i) })
    secret('blank', home, {
      seconds: 9,
      cues: [[0.3, () => sound.tune('88:.5 91:.5 95:.5 91:.5 88:.5 91:.5 96:1', { bpm: 330, voice: 'glass', vol: 0.09 })], [2.7, () => sound.glide(60, 130, { dur: 0.9, type: 'sawtooth', vol: 0.05 })], [3.2, () => sound.hiss({ from: 300, to: 900, dur: 0.7, vol: 0.18 })], [4.3, () => sound.tune('36 35:2', { bpm: 170, voice: 'brass', vol: 0.09 })], [5.4, () => sound.tune('91:.5 95:.5 98:1', { bpm: 330, voice: 'glass', vol: 0.1 })], [6.9, () => sound.hiss({ from: 900, to: 250, dur: 0.6, vol: 0.16 })], [7.6, () => sound.tune('88:.5 91:.5 95:.5 100:1', { bpm: 330, voice: 'glass', vol: 0.08 })]],
      play(t, dt) {
        circle(t); const here = hold(t, 2.7, 3.7, 6.6, 7.4), line = hold(t, 4.6, 5.2, 6.4, 7)
        // The big one puts its head up, and is looked at.
        show(giant, here); giant.position.set(-0.36, lerp(-0.85, -0.04, here) + 0.03 * Math.sin(t * 4), -0.12); giant.rotation.set(0, -0.35, 0.62 * here + 0.05 * Math.sin(t * 3)); giant.tail.rotation.y = 0.2 * Math.sin(t * 8)
        tiny.forEach((g, i) => { if (line > 0) { g.position.lerp(V(0.1 + (i % 3) * 0.19, 0.025 + 0.02 * Math.abs(Math.sin(t * 9 + i)), -0.14 + Math.floor(i / 3) * 0.19), line); g.rotation.y = lerp(g.rotation.y % TAU, Math.PI + 0.35, line); g.rotation.z = lerp(g.rotation.z, 0.5, line) } })
        show(glint, (0.6 + 0.4 * Math.sin(t * 9)) * (1 - here), 0.55); glint.position.set(0.3 * Math.cos(t * 2.2), 0.26, 0.3 * Math.sin(t * 2.2)); if (dt && (Math.abs(t - 3.1) < 0.04 || Math.abs(t - 7) < 0.04)) sparks.burst(V(5.12, TOP + 0.1, -5.44), { n: 22, colors: foam, up: 1.7, speed: 0.9 })
      },
      idle: (t) => { circle(t); show(giant, 0); show(glint, 0.35 + 0.35 * Math.max(0, Math.sin(t * 1.7)), 0.55); glint.position.set(0.3 * Math.cos(t), 0.26, 0.3 * Math.sin(t)) },
      focus: 0.085, walk: [[0, -16, 34]], look: [0.05, 0.2, 0.05], photo: 5.8,
    })

    // ---------- harling on the Namsen ----------
    const water = kit.live(root, 4.75, 0, 0.15), boat = rowboat(kit, water, '#7a4a2c', 1.25), rower = local(kit, boat, '#5b7a4a', { hat: '#4a4038', bart: '#8a8078', vest: '#3a3a30' }), gent = local(kit, boat, '#b08a5a', { hat: '#8a6a42', hair: '#d9b36a', trousers: '#6b5a42' }), king = salmon(kit, water, { spots: 14 })
    rower.scale.setScalar(0.85); rower.position.set(0.12, 0.08, 0); rower.rotation.y = -Math.PI / 2; gent.scale.setScalar(0.85); gent.position.set(-0.3, 0.08, 0); gent.rotation.y = -Math.PI / 2
    const oars = [-1, 1].map((s) => { const g = kit.live(boat, 0.05, 0.22, s * 0.17); kit.rod(g, '#d9b98a', [0, 0.06, -s * 0.12], [0, -0.2, s * 0.62], 0.014); kit.ball(g, '#d9b98a', 0.05, 0, -0.21, s * 0.66, 0.012, 0.09); return g })
    const rods = [-0.28, 0, 0.28].map((a) => { const g = kit.live(boat, -0.48, 0.2, 0); g.rotation.y = a; const j = kit.live(g); kit.rod(j, '#3a2c24', [0, 0, 0], [-0.75, 0.32, 0], 0.01); kit.rod(j, '#f4f6f8', [-0.75, 0.32, 0], [-1.02, -0.16, 0], 0.004); return j }), flash = kit.halo(water, '#ffffff', 1.6, 0, 0.7, 0.7, { always: true, strength: 1 })
    const drift = (t: number) => { boat.position.set(0.14 * Math.sin(t * 0.5), 0.03 + 0.012 * Math.sin(t * 2), 0.3 * Math.sin(t * 0.35)); boat.rotation.set(0.03 * Math.sin(t * 1.7), 0.15 + 0.12 * Math.sin(t * 0.35), 0); oars.forEach((g) => { g.rotation.y = 0.45 * Math.sin(t * 2.4); g.rotation.x = 0 }); rower.arms.forEach((a) => (a.rotation.x = -1.1 + 0.4 * Math.sin(t * 2.4))) }
    act('namsen', water, {
      seconds: 11,
      cues: [...[0.3, 1.1, 1.9].map((s): Cue => [s, () => { sound.note(50, { voice: 'wood', dur: 0.1, vol: 0.12 }); sound.hiss({ from: 700, to: 400, dur: 0.25, vol: 0.07 }) }]), [2.6, () => { for (let i = 0; i < 7; i++) sound.note(96, { voice: 'wood', dur: 0.03, vol: 0.13, delay: i * 0.06 }) }], [3.2, () => sound.tune('55:.5 59:.5 62:.5 67:.5 62:.5 67:.5 71:.5 74:1.5', { bpm: 270, voice: 'brass', vol: 0.07 })], [3.5, () => sound.hiss({ from: 500, to: 1800, dur: 0.4, vol: 0.2 })], [4.8, () => { sound.hiss({ from: 1500, to: 300, dur: 0.6, vol: 0.24 }); sound.note(34, { voice: 'wood', dur: 0.4, vol: 0.24 }) }], [7.4, () => { sound.note(91, { voice: 'glass', dur: 0.1, vol: 0.15 }); sound.hiss({ from: 5000, to: 3000, dur: 0.1, vol: 0.1 }) }], [8.5, () => sound.hiss({ from: 1400, to: 400, dur: 0.5, vol: 0.2 })], [8.9, () => sound.tune('67:.5 71:.5 74:.5 79:1.5', { bpm: 230, voice: 'wood', vol: 0.13 })]],
      play(t, dt) {
        drift(t); const bite = hold(t, 2.5, 2.7, 5.2, 5.6), leap = part(t, 3.4, 4.9), hug = hold(t, 5.6, 6.1, 8, 8.2), off = part(t, 8, 8.7), k = 1 - ramp(t, 10, 10.9)
        const x = 0.9 * hold(t, 2.8, 3.5, 5, 6.5); boat.position.x = boat.position.x * k - 0.2 * x; boat.position.z *= k; boat.rotation.y = lerp(0.15, boat.rotation.y, k); boat.rotation.z = 0.12 * bite * Math.sin(t * 9); rods.forEach((g, i) => { g.rotation.z = (i === 1 ? 0.55 : 0.05) * bite * (0.8 + 0.2 * Math.sin(t * 30)); if (i === 1) g.position.y = 0.16 * bite; g.visible = !(i === 1 && t > 5.4 && t < 10.5) }); oars.forEach((g, i) => (g.rotation.y = lerp(g.rotation.y, i ? 1.2 : -1.2, hold(t, 5.1, 5.7, 8.8, 9.4)))) // in with the oars while there is a fish on board
        gent.position.y = 0.08 + 0.1 * Math.abs(Math.sin(t * 9)) * hold(t, 2.6, 2.8, 5, 5.3); gent.arms.forEach((a, i) => { a.rotation.x = -1.3 * Math.max(bite, hug); a.rotation.z = (i ? 1 : -1) * (0.5 * hug + 2.5 * hold(t, 8.5, 8.8, 9.9, 10.3)) }); gent.rotation.y = -Math.PI / 2 + 1.5 * ramp(t, 5.4, 6) * (1 - ramp(t, 9.9, 10.5))
        // The rower has seen it all before.
        rower.rotation.y = -Math.PI / 2 + 1.35 * hold(t, 6.6, 6.9, 8.6, 9.2)
        show(king, t > 3.3 && t < 8.75 ? 1 : 0, 1); if (t < 5.3) { king.position.set(lerp(-1.35, 0.95, leap), -0.25 + 1.15 * hop(leap, 0, 1), 0.55); king.rotation.set(0.3 * Math.sin(t * 7), 0, leap > 0 ? lerp(1.15, -1.15, leap) : 0) } else { king.position.set(boat.position.x - 0.26 + 0.5 * off, lerp(-0.3, 0.25, hug) + 0.7 * hop(off, 0, 0.8) - (t > 8 ? 0.4 * off - 0.72 * (1 - hug) * (1 - off) : 0), boat.position.z + lerp(0.42, 0.18, ramp(t, 5.9, 6.4)) + 0.55 * off); king.rotation.set(0, 0, 0.1 * Math.sin(t * 12) * hug - 1.1 * off) } king.tail.rotation.y = 0.7 * Math.sin(t * 20)
        show(flash, hold(t, 7.36, 7.42, 7.46, 7.7), 1.2); if (dt && [3.45, 4.85, 8.68].some((s) => Math.abs(t - s) < 0.035)) sparks.burst(V(4.75 + king.position.x, 0.05, 0.15 + king.position.z), { n: 26, colors: foam, up: 2, speed: 1.1 })
      },
      idle: (t) => { drift(t); show(king, 0); show(flash, 0) },
      focus: 0.13, walk: [[0, 10, 34]], look: [-0.15, 0.6, 0], photo: 4.15,
    })

    // ---------- Rock City ----------
    const rock = kit.live(root, -6.05, G, -1.35), cube = kit.group(rock, 0.05, 0, -0.45); rockCity(kit, cube); kit.box(rock, '#3a3640', 1.2, 0.12, 0.6, 0.05, 0, 0.32); kit.box(rock, '#c8372d', 1.22, 0.03, 0.62, 0.05, 0.12, 0.32); for (const x of [-0.5, 0.6]) { kit.box(rock, '#22242e', 0.16, 0.36, 0.14, x, 0.15, 0.16); for (const y of [0.24, 0.41]) kit.ball(rock, '#6b6a72', 0.055, x, y, 0.23, 0.055, 0.02) }
    const crew = [['#c8553d', '#2b1f18'], ['#e6c36a', '#6d4630'], ['#6f5a9a', '#3a2a20'], ['#3f8f8a', '#c98a3a']].map(([coat, hair], i) => { const g = local(kit, rock, coat, { hair, bart: i % 2 ? undefined : hair, trousers: '#33405a' }); g.scale.setScalar(0.66); g.position.set(-0.32 + i * 0.25, 0.15, 0.36 - 0.1 * (i % 2)); kit.ball(g, hair, 0.09, 0, 0.36, -0.045, 0.13, 0.06); return g })
    const folds = kit.live(crew[0], 0, 0.27, 0.13); for (let i = 0; i < 7; i++) kit.box(folds, i % 2 ? '#22242e' : '#e8474a', 0.045, 0.15, 0.09, (i - 3) * 0.045, -0.075, 0); for (const [i, body] of [[1, '#c98a4a'], [2, '#22242e'], [3, '#c8372d']] as const) { const g = kit.group(crew[i], -0.03, 0.24, 0.12); g.rotation.z = 0.35; kit.ball(g, body, i === 1 ? 0.075 : 0.1, -0.04, 0, 0, i === 1 ? 0.085 : 0.07, 0.03); kit.rod(g, '#8a5a34', [0, 0, 0.01], [i === 1 ? 0.2 : 0.3, 0, 0.01], 0.013) }
    const crowd = Array.from({ length: 9 }, (_, i) => { const g = kit.live(rock, -0.42 + (i % 5) * 0.23 + (i > 4 ? 0.1 : 0), 0, 0.77 + (i > 4 ? 0.17 : 0)); spectator(kit, g, ['#e2453a', '#3f8f8a', '#e6c36a', '#fbf7ec', '#5a7bb5'][(i * 3) % 5], 0, 0, 0, ['#d9b36a', '#4a2f1d', '#8a5a34'][i % 3], Math.PI); return g }), notes = Array.from({ length: 7 }, (_, i) => { const g = kit.live(rock), c = ['#ffd76a', '#ff8f6b', '#ffffff'][i % 3]; kit.ball(g, c, 0.05, 0, 0, 0, 0.038, 0.02); kit.rod(g, c, [0.04, 0, 0], [0.04, 0.17, 0], 0.01); kit.box(g, c, 0.07, 0.03, 0.012, 0.07, 0.14, 0); return g })
    const BEAT = 0.44, swing = (t: number, k: number) => { crew.forEach((g, i) => { const b = Math.abs(Math.sin((t / BEAT) * Math.PI)); g.position.y = 0.15 + 0.06 * b * k; g.rotation.z = 0.1 * Math.sin((t / BEAT) * Math.PI * 0.5 + i) * k; g.arms[0].rotation.x = -1; g.arms[1].rotation.x = -0.95 + 0.4 * Math.sin((t / BEAT) * TAU) * k }); folds.scale.x = 1.1 + 0.6 * Math.sin((t / BEAT) * Math.PI) * k; crowd.forEach((g, i) => { g.position.y = 0.09 * k * Math.abs(Math.sin((t / BEAT) * Math.PI + (i % 3) * 0.4)); g.rotation.z = 0.12 * k * Math.sin((t / BEAT) * Math.PI + i) }) }
    act('rock', rock, {
      seconds: 10,
      cues: [...[0.2, 0.42, 0.64].map((s): Cue => [s, () => sound.note(90, { voice: 'wood', dur: 0.05, vol: 0.14 })]), [0.88, () => sound.tune('67:.5 69:.5 71:1 74:1 71:.5 69:.5 67:1 64:1 67:2 67:.5 69:.5 71:1 76:1 74:.5 71:.5 69:1 71:.5 69:.5 67:2.5', { bpm: 60 / BEAT, voice: 'organ', vol: 0.06 })], ...[43, 43, 48, 43, 40, 48, 50, 50, 43].map((n, i): Cue => [0.88 + i * 2 * BEAT, () => { sound.note(n, { voice: 'brass', dur: 0.36, vol: 0.09 }); sound.note(n + 7, { voice: 'brass', dur: 0.36, vol: 0.06 }) }]), ...Array.from({ length: 18 }, (_, i): Cue => [0.88 + i * BEAT, () => (i % 2 ? sound.hiss({ from: 2600, to: 1200, dur: 0.1, vol: 0.12 }) : sound.note(32, { voice: 'wood', dur: 0.15, vol: 0.24 }))])],
      play(t) {
        const k = hold(t, 0.8, 0.9, 8.8, 9.6); swing(t - 0.88, k); crew.forEach((g) => (g.position.y += 0.25 * hop(t, 8.4, 8.9))); crew[3].arms[0].rotation.z = -2.6 * hold(t, 8.6, 8.8, 9.4, 9.8); crowd.forEach((g) => (g.position.y += 0.08 * hop(t, 8.5, 9)))
        notes.forEach((g, i) => { const n = ((t - 1.2) / 2.4 + i / 7) % 1; show(g, k > 0.5 && t > 1.2 ? Math.min(1, n * 6) * (1 - ramp(n, 0.75, 1)) : 0, 1.2); g.position.set(-0.4 + i * 0.16 + 0.1 * Math.sin(t * 3 + i), 0.6 + 0.95 * n, 0.4); g.rotation.z = 0.25 * Math.sin(t * 5 + i) })
      },
      idle: (t) => { swing(t * 0.6, 0.25); notes.forEach((g) => show(g, 0)) },
      focus: 0.12, walk: [[0, -2, 22]], look: [0.05, 0.66, 0.1], photo: 4.4,
    })

    // ---------- Oasen, the mountain with a lid ----------
    const oasis = kit.live(root, 1.1, G, -5.3), tile = '#eaf6f8', R = 1.9; kit.disk(oasis, '#5d5f66', R * 0.95, 0.02, 0, 0, 0, R * 0.95, 40); kit.box(oasis, tile, 2.75, 0.05, 1.7, 0, 0.02, 0.05); kit.box(oasis, kit.water('#38b3d6', '#b6f0fa'), 2.3, 0.03, 1.1, 0, 0.06, 0.15); for (let i = 0; i < 4; i++) for (let j = 0; j < 14; j++) kit.box(oasis, j % 2 ? '#ffffff' : '#e2453a', 0.14, 0.022, 0.022, -1.06 + j * 0.163, 0.085, -0.18 + i * 0.22); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) kit.box(oasis, '#ffffff', 0.09, 0.07, 0.11, s * 1.22, 0.07, -0.29 + i * 0.22)
    for (const x of [-0.7, 0, 0.7]) kit.halo(oasis, '#ffe6b0', 1.1, x, 0.5, -0.4); kit.rod(oasis, '#9fb0b8', [0.95, 0.05, -0.62], [0.95, 0.62, -0.62], 0.025); kit.box(oasis, '#ffffff', 0.18, 0.03, 0.42, 0.95, 0.6, -0.48)
    const lid = kit.live(oasis, 0, 0, -R), dome = kit.hill(lid, 0, R, R, 1.75, { colors: ['#79a957', '#6b9a55', '#7c8f68', '#8f938c'], seed: 3, rough: 0.22 }); kit.forest(lid, 0, R, R * 0.9, 38, { height: dome, size: 0.5, seed: 9, skip: (x, z) => z > R + 1.15 && Math.abs(x) < 0.45 }); kit.disk(lid, '#9a9da3', R * 0.985, 0.03, 0, -0.005, R, R * 0.985, 40); for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) kit.box(lid, kit.lit('#fff0c4'), 0.3, 0.02, 0.09, (i - 2) * 0.52, -0.02, R - 0.5 + j * 0.5)
    const gate = kit.group(oasis, 0, 0, R - 0.02); kit.box(gate, '#c9c4ba', 0.78, 0.5, 0.24); kit.box(gate, '#2a3440', 0.5, 0.36, 0.02, 0, 0, 0.12); kit.box(gate, '#a9a499', 0.9, 0.06, 0.32, 0, 0.5, 0); kit.sign(gate, 'OASEN', 0.14, 0, 0.66, 0.1, { bg: '#1d7f9f', ink: '#ffffff', font: '800 88px Arial, sans-serif' }); const flaps = [-1, 1].map((s) => { const d = kit.live(oasis, s * 0.125, 0, R + 0.115); kit.box(d, kit.glow('#ffe6b0', '#9ccbd8'), 0.24, 0.35, 0.02); return d })
    const bather = kit.person(oasis, 0, 0, 2.9, { coat: '#f7f2e6', trousers: '#f0c09a', hair: '#8a5a34', size: 0.95 }); kit.box(bather.armL, '#ff8f6b', 0.05, 0.2, 0.16, -0.05, -0.26, 0.02); kit.ring(bather.g, '#ffd23e', 0.15, 0.045, 0, 0.21, 0).rotation.x = Math.PI / 2
    const racers = ['#e2453a', '#ffd23e', '#5a7bb5', '#5bb06a'].map((c, i) => { const s = swimmer(kit, oasis, c); s.g.scale.setScalar(1.15); s.g.position.set(-0.9, 0.1, -0.29 + i * 0.22); return s }), diver = kit.person(oasis, 0.95, 0.63, -0.42, { coat: '#1d7f9f', trousers: '#f0c09a', hair: '#e6cf8a', size: 0.75 }), swim = (t: number) => racers.forEach(({ g, stroke }, i) => { const k = (t * (0.2 + 0.02 * i) + i * 0.13) % 2, back = k > 1; g.position.x = lerp(-0.98, 0.98, back ? 2 - k : k); g.rotation.y = Math.PI * (ramp(k, 0.94, 1) + ramp(k, 1.94, 2)); stroke(t * 7 + i) })
    // The bather comes up the road from the bridge, and has time.
    const FROM = V(0.45, 0, 3.4), GATE = V(0, 0, R + 0.34), ahead = Math.atan2(GATE.x - FROM.x, GATE.z - FROM.z), stroll = (t: number) => { const u = (t * 0.17) % 2, on = u < 1 ? ramp(u, 0, 0.85) : 1 - ramp(u, 1, 1.85); bather.g.position.lerpVectors(FROM, GATE, 0.6 * on); bather.g.rotation.y = ahead + Math.PI * (ramp(u, 0.85, 1) + ramp(u, 1.85, 2)); bather.walk(t * 6, 0.5 * hold(u % 1, 0, 0.08, 0.77, 0.85)) }
    secret('pool', oasis, {
      seconds: 13,
      cues: [...Array.from({ length: 6 }, (_, i): Cue => [0.3 + i * 0.27, () => sound.note(i % 2 ? 79 : 76, { voice: 'wood', dur: 0.08, vol: 0.1 })]), [2.0, () => sound.tune('72:.5 76:1', { bpm: 240, voice: 'bell', vol: 0.09 })], [2.9, () => { sound.glide(60, 130, { dur: 1.3, type: 'sawtooth', vol: 0.05 }); sound.hiss({ from: 200, to: 600, dur: 1.4, vol: 0.16 }) }], [4.3, () => sound.tune('67:.5 72:.5 76:.5 79:.5 76:.5 79:.5 84:1.5', { bpm: 240, voice: 'glass', vol: 0.1 })], [5.4, () => sound.glide(700, 1300, { dur: 0.35, vol: 0.06 })], [6.35, () => sound.hiss({ from: 1600, to: 400, dur: 0.5, vol: 0.24 })], [9.3, () => sound.hiss({ from: 500, to: 180, dur: 1, vol: 0.14 })], [10.3, () => sound.note(33, { voice: 'wood', dur: 0.4, vol: 0.28 })]],
      play(t, dt) {
        const walk = ramp(t, 0, 2.1), open = pop(part(t, 2.9, 4.3)) * (1 - ramp(t, 9.2, 10.3)), inside = ramp(t, 2.1, 2.7); lid.rotation.x = -1.12 * open
        flaps.forEach((d, i) => (d.position.x = (i ? 1 : -1) * (0.125 + 0.12 * (hold(t, 1.8, 2.1, 2.7, 3) + hold(t, 10.4, 10.7, 11.5, 11.8)))))
        const out = ramp(t, 10.8, 12.5), first = t < 6; bather.g.position.lerpVectors(FROM, GATE, first ? walk : 1 - out); bather.g.position.z -= 0.3 * (first ? inside : 1 - ramp(t, 10.6, 11.1)); bather.g.rotation.y = ahead + (first ? 0 : Math.PI * (1 + ramp(t, 12.5, 12.95))); bather.walk(t * 10, first ? (t < 2.6 ? 0.7 * ramp(t, 0, 0.2) : 0) : 0.7 * hold(t, 10.8, 11, 12.3, 12.5)); show(bather.g, first ? 1 - inside : ramp(t, 10.5, 10.8), 0.95)
        swim(t * 1.5); const d = part(t, 5.4, 6.4), up = hold(t, 4.6, 5, 5.3, 5.5); show(diver.g, t > 4 && t < 6.42 ? 1 : 0, 0.75); diver.g.position.set(0.95 - 0.35 * d, 0.63 + 0.9 * hop(d, 0, 1) - 0.62 * d + 0.05 * up, -0.4 + 0.72 * d); diver.g.rotation.set(TAU * 0.98 * d + (d > 0 ? 0.6 * d : 0), 0, 0); diver.armL.rotation.z = -2.8 * Math.max(up, d); diver.armR.rotation.z = 2.8 * Math.max(up, d)
        if (dt && Math.abs(t - 6.4) < 0.035) sparks.burst(V(1.7, 0.35, -5.0), { n: 30, colors: foam, up: 2, speed: 0.9 })
      },
      idle: (t) => { stroll(t); swim(t); show(diver.g, 0); lid.rotation.x = 0 },
      focus: 0.185, walk: [[0, 4, 33]], look: [0.1, 0.8, 0.3], photo: 5.9,
    })

    // ---------- matches ----------
    const yard = kit.live(root, -0.75, G, -2.1); kit.disk(yard, '#d9c9a4', 0.85, 0.02, 0, 0, 0, 0.85, 26); const GAP = 0.51, rows = [0, 1, 2].map((n) => [-GAP, 0, GAP].map((x, i) => { const g = kit.live(yard, x, 0, -0.3); kit.house(g, [['#a8583a', '#8a5a34', '#b5733f'], ['#c8553d', '#e6c36a', '#fbf7ec'], ['#f3e6c8', '#c8d4c8', '#e9c9a0']][n][i], 0, 0, { w: 0.36, d: 0.42, h: n === 2 ? 0.42 : 0.3, roof: ['#5a4a3a', '#5f6b78', '#8a5648'][n], floors: n === 2 ? 2 : 1 }); return g }))
    let past = false // today's cars stay away while the old town burns
    const boys = [-1, 1].map((s) => { const g = local(kit, yard, s < 0 ? '#6b7a8a' : '#8a6a42', { hat: '#4a4038', hair: s < 0 ? '#d9b36a' : '#6d4630' }); g.scale.setScalar(0.62); g.position.set(s * 0.17, 0, 0.42); g.rotation.y = -s * 1.2; return g })
    // One of them holds the match out: with the arm up, the z of the hand points to the sky.
    const hand = boys[0].arms[0], stick = kit.live(hand, -0.02, -0.185, 0.02); kit.rod(stick, '#e9d9b4', [0, 0, -0.03], [0, 0, 0.13], 0.014); kit.ball(stick, '#c8372d', 0.025, 0, 0, 0.14); const flame = kit.live(hand, -0.02, -0.185, 0.16); flame.rotation.x = Math.PI / 2; kit.cone(flame, kit.lit('#ffb03a'), 0.035, 0.11, 0, 0, 0, 8); kit.halo(flame, '#ffb45a', 0.5, 0, 0.05, 0, { always: true })
    const fires = [-GAP, 0, GAP].map((x) => { const g = kit.live(yard, x, 0.02, -0.03); for (let i = 0; i < 6; i++) kit.cone(g, kit.lit(['#ff8a2a', '#ffc04a', '#f2562a'][i % 3]), 0.09 - 0.005 * i, 0.4 - 0.04 * i, 0.055 * (i - 2.5), 0.02 * (i % 2), 0.05 * (i % 2), 7); kit.halo(g, '#ff9a4a', 1, 0, 0.25, 0.1, { always: true, strength: 0.55 }); return g }), smoke = Array.from({ length: 10 }, (_, i) => { const g = kit.live(yard); kit.ball(g, i % 2 ? '#6f6b70' : '#8d898c', 0.12); return g })
    secret('matches', yard, {
      seconds: 11, solo: true,
      cues: [[0.9, () => sound.hiss({ from: 6000, to: 2500, dur: 0.25, vol: 0.12 })], [1.9, () => sound.hiss({ from: 700, to: 1100, dur: 1.9, vol: 0.13 })], [2.2, () => { for (let i = 0; i < 5; i++) sound.note(67, { voice: 'bell', dur: 0.3, vol: 0.08, delay: i * 0.3 }) }], ...[4.4, 4.7, 5].map((s): Cue => [s, () => sound.note(64, { voice: 'wood', dur: 0.08, vol: 0.2 })]), [5.7, () => sound.hiss({ from: 700, to: 1100, dur: 1.5, vol: 0.12 })], [5.9, () => { for (let i = 0; i < 4; i++) sound.note(65, { voice: 'bell', dur: 0.3, vol: 0.07, delay: i * 0.3 }) }], ...[7.7, 8.0, 8.3, 8.6].map((s): Cue => [s, () => sound.note(67, { voice: 'wood', dur: 0.08, vol: 0.2 })]), [9, () => sound.tune('60:1 64:1 67:2', { bpm: 170, voice: 'organ', vol: 0.05 })]],
      play(t, dt) {
        if (dt) past = t > 0.3 && t < 10.5
        const burn = [hold(t, 1.9, 2.4, 3.5, 4.1), hold(t, 5.6, 6, 6.9, 7.4)], fall = [ramp(t, 2.8, 3.7), ramp(t, 6.2, 7)], grow = (a: number, i: number) => pop(part(t, a + i * 0.3, a + 0.45 + i * 0.3))
        // They burn down to the ground, and are put up again one after the other, to the sound of the hammer.
        rows.forEach((row, n) => row.forEach((g, i) => { const k = n === 2 ? (t > 7 ? grow(7.65, i) : 1 - ramp(t, 0, 0.3)) : n ? grow(4.35, i) : ramp(t, 0.1, 0.4), down = n < 2 ? 1 - fall[n] : 1; g.visible = k > 0.03 && down > 0.12; g.scale.set(Math.max(0.03, k), Math.max(0.03, k * down), Math.max(0.03, k)) }))
        fires.forEach((g, i) => { show(g, Math.max(...burn) * (0.85 + 0.15 * Math.sin(t * 17 + i * 2))); g.rotation.z = 0.08 * Math.sin(t * 13 + i) }); smoke.forEach((g, i) => { const n = (t * 0.45 + i / 10) % 1, on = Math.max(hold(t, 2, 2.6, 3.9, 4.6), hold(t, 5.7, 6.2, 7.2, 7.8)); show(g, on * Math.sin(n * Math.PI), 1 + n); g.position.set(-0.5 + 0.11 * i + 0.3 * n, 0.35 + 1.5 * n, -0.3) })
        show(flame, hold(t, 0.9, 1.05, 1.7, 1.9), 1.5); show(stick, t < 1.9 || t > 10.4 ? 1 : 0); stick.rotation.y = 0.5 * Math.sin(t * 20) * hold(t, 0.6, 0.7, 0.85, 0.9)
        boys.forEach((g, i) => { const s = i ? 1 : -1, run = ramp(t, 1.9, 2.7) * (1 - ramp(t, 9.3, 10.2)); g.position.set(s * lerp(0.17, 0.62, run), 0.06 * Math.abs(Math.sin(t * 12)) * hold(t, 1.9, 2, 2.7, 2.8), 0.42 + 0.1 * run); g.rotation.y = -s * lerp(1.2, 2.5, run); g.arms.forEach((a, n) => (a.rotation.z = (n ? 1 : -1) * 2.7 * hold(t, 2, 2.3, 3.8, 4.2))); if (!i) hand.rotation.x = -1.5 * (1 - hold(t, 1.8, 2.1, 9.9, 10.3)); g.rotation.x = 0.15 * hold(t, 4.4, 5, 9, 9.6) })
      },
      idle: (t) => { past = false; hand.rotation.x = -1.5; rows.forEach((r, n) => r.forEach((g) => { g.visible = n === 2; g.scale.setScalar(n === 2 ? 1 : 0.02) })); fires.forEach((g) => show(g, 0)); smoke.forEach((g) => show(g, 0)); show(flame, Math.max(0, Math.sin(t * 0.9)) > 0.75 ? 1 : 0, 1.5); show(stick, 1); boys.forEach((g, i) => { g.rotation.x = 0.1 * Math.sin(t * 1.2 + i) }) },
      focus: 0.11, walk: [[0, 2, 30]], look: [0, 0.35, 0.05], photo: 3,
    })

    // ---------- Spillum ----------
    const mill = kit.live(root, -1.35, G, 4.75), ochre = '#c9782f'; kit.box(mill, ochre, 1.5, 0.55, 0.75, 0.15, 0, -0.62); for (const s of [-1, 1]) { const r = kit.box(mill, '#6f6a6c', 1.62, 0.05, 0.56, 0.15, 0.67, -0.62 + s * 0.22); r.rotation.x = s * 0.62 } for (const s of [-1, 1]) kit.cut(mill, ochre, [[-0.375, 0], [0.375, 0], [0, 0.27]], 0.05, 0, 0, 0).applyMatrix4(new T.Matrix4().makeTranslation(0.15 + s * 0.725, 0.54, -0.62).multiply(new T.Matrix4().makeRotationY(Math.PI / 2))); for (let i = 0; i < 5; i++) { kit.box(mill, '#fff8ec', 0.17, 0.2, 0.02, -0.42 + i * 0.28, 0.24, -0.24); kit.box(mill, kit.glow('#ffd98a'), 0.13, 0.16, 0.03, -0.42 + i * 0.28, 0.26, -0.24) }
    kit.box(mill, '#a5523c', 0.42, 0.42, 0.4, 1.2, 0, -0.62); kit.lathe(mill, '#b5593f', [[0, 0], [0.13, 0], [0.085, 1.5], [0.11, 1.52], [0.11, 1.6], [0, 1.6]], 1.25, 0, -0.62, 12); kit.sign(mill, 'SPILLUM', 0.13, 0.15, 0.6, -0.17, { bg: '#fff6df' })
    kit.box(mill, '#8a6a4c', 1.8, 0.14, 0.24, 0.25, 0, 0.12); for (const z of [0.05, 0.19]) kit.rod(mill, '#6b4a35', [-1.55, -0.14, z], [-0.62, 0.125, z], 0.018); for (const x of [-1.25, -0.95]) kit.rod(mill, '#6b4a35', [x, 0.13 + (x + 0.62) * 0.285, 0.02], [x, 0.13 + (x + 0.62) * 0.285, 0.22], 0.016) // logs come up out of the water on the slide
    const blade = kit.live(mill, 0.1, 0.16, 0.12), teeth = Array.from({ length: 40 }, (_, i): [number, number] => { const a = (i / 40) * TAU, r = i % 2 ? 0.235 : 0.2; return [Math.cos(a) * r, Math.sin(a) * r] }); kit.cut(blade, '#dfe3e6', teeth, 0.012); kit.ball(blade, '#8b9098', 0.045, 0, 0, 0, 0.045, 0.02)
    for (const [x, y, z] of [[0.95, 0, 0.52], [0.95, 0.09, 0.52], [1.36, 0, 0.12], [1.36, 0.09, 0.12], [1.36, 0.18, 0.12]]) { kit.box(mill, '#e6c48a', 0.34, 0.07, 0.5, x, y, z); kit.box(mill, '#b98f55', 0.345, 0.015, 0.04, x, y + 0.07, z + 0.1) }
    for (let i = 0; i < 9; i++) { const g = log(kit, root, 0.62); g.position.set(-3.1 - 0.17 * (i % 4), 0.02, 6.1 + 0.3 * Math.floor(i / 4) + 0.05 * dice(i, 1)); g.rotation.y = 1.45 + 0.2 * dice(i, 2) }
    const trunk = log(kit, mill, 0.72, 0.075), boards = Array.from({ length: 8 }, (_, i) => { const g = kit.live(mill); kit.box(g, i % 2 ? '#e9c98f' : '#dcb879', 0.62, 0.025, 0.09); return g }), barge = kit.live(mill, -1.95, -G, 0.62); kit.boat(barge, 0, 0, { color: '#33405a', len: 1.35, cabin: '' }); kit.box(barge, '#8a6a4c', 0.9, 0.03, 0.34, -0.05, 0.15, 0); kit.box(barge, '#ffffff', 0.18, 0.2, 0.22, -0.52, 0.16, 0); kit.disk(barge, '#c8372d', 0.045, 0.16, -0.52, 0.36, 0)
    const cabin = kit.live(barge, 0.12, 0.18, 0); kit.house(cabin, '#e6c48a', 0, 0, { w: 0.42, d: 0.5, h: 0.32, roof: '#8a6a4c', turn: 0.35 }); const puffs = Array.from({ length: 9 }, (_, i) => { const g = kit.live(mill); kit.ball(g, i % 2 ? '#ffffff' : '#e9edf0', 0.13); return g }), dust = Array.from({ length: 10 }, () => { const g = kit.live(mill); kit.ball(g, '#f0d49a', 0.02); return g }), sawyer = local(kit, mill, '#5a7bb5', { hat: '#4a4038', bart: '#4a2f1d', vest: '#3a2a20' }); sawyer.scale.setScalar(0.8); sawyer.position.set(-0.55, 0, 0.42); sawyer.rotation.y = 2.4
    const steam = (t: number, k: number) => puffs.forEach((g, i) => { const n = (t * 0.35 + i / 9) % 1; show(g, k * Math.sin(Math.PI * Math.min(1, n * 1.1)), 0.7 + 1.5 * n); g.position.set(1.25 + 0.5 * n * n, 1.62 + 1.15 * n, -0.62) })
    act('sawmill', mill, {
      seconds: 13,
      cues: [[0.2, () => { sound.note(79, { voice: 'organ', dur: 0.6, vol: 0.06 }); sound.note(83, { voice: 'organ', dur: 0.6, vol: 0.05 }) }], ...Array.from({ length: 9 }, (_, i): Cue => [0.9 + i * 0.36, () => sound.hiss({ from: 900, to: 400, dur: 0.16, vol: 0.08 })]), [1.6, () => sound.glide(420, 760, { dur: 0.5, type: 'sawtooth', vol: 0.025 })], [2.1, () => sound.glide(760, 560, { dur: 1.6, type: 'sawtooth', vol: 0.035 })], ...Array.from({ length: 8 }, (_, i): Cue => [4.2 + i * 0.3, () => sound.note([60, 62, 64, 67, 69, 72, 74, 76][i], { voice: 'wood', dur: 0.12, vol: 0.2 })]), [7, () => sound.tune('67:.5 72:.5 76:1', { bpm: 230, voice: 'bell', vol: 0.09 })], [7.9, () => { sound.note(50, { voice: 'brass', dur: 0.7, vol: 0.09 }); sound.note(57, { voice: 'brass', dur: 0.7, vol: 0.06 }) }]],
      play(t) {
        steam(t * 1.6, 1); const run = part(t, 1.5, 3.8), spin = hold(t, 0.8, 1.6, 4, 5), away = ramp(t, 7.9, 10.1) - ramp(t, 10.4, 12.7), at = lerp(-1.75, 0.82, run), tail = at - 0.36, nose = at + 0.36, left = Math.min(nose, 0.1) - tail, done = nose - Math.max(tail, 0.1); blade.rotation.z = -(t * 3 + 40 * ramp(t, 0.8, 5)); blade.position.y = 0.16 + 0.05 * spin
        // What has passed the blade is boards, the rest is still a log.
        const mid = tail + left / 2, fat = Math.min(1, Math.max(0.05, (t - 0.6) * 4)); trunk.visible = t > 0.6 && left > 0.015; trunk.scale.set((Math.max(0.015, left) / 0.72) * fat, fat, fat); trunk.position.set(mid, 0.218 + 0.285 * Math.min(0, mid + 0.65), 0.12); trunk.rotation.z = 0.277 * (1 - ramp(mid, -0.95, -0.4)); dust.forEach((g, i) => { const n = (t * 1.9 + i / 10) % 1; show(g, left > 0.015 && done > 0.01 ? 1 : 0); g.position.set(0.12 + 0.2 * n * (dice(i, 1) - 0.2), 0.32 + 0.4 * hop(n, 0, 1.1), 0.14 + 0.35 * n) })
        // Eight boards, and by the time the last one lands it is a house.
        boards.forEach((g, i) => { const k = part(t, 4 + i * 0.3, 4.65 + i * 0.3), to = V(-1.83 + 0.03 * (i % 2), 0.05 + i * 0.05, 0.62); show(g, done > 0.02 && k < 1 ? 1 : 0); g.scale.x = lerp(Math.max(0.02, done) / 0.62, 1, k); g.position.set(lerp(nose - done / 2, to.x, k), lerp(0.145 + (7 - i) * 0.02, to.y, k) + 0.75 * hop(k, 0, 1), lerp(0.12, to.z, k)); g.rotation.set(0, k * 0.35, TAU * k) })
        const grown = ramp(t, 4.5, 6.9); show(cabin, grown > 0 && t < 10.25 ? 0.25 + 0.75 * grown : 0); cabin.position.y = 0.18 + 0.05 * boing(t, 6.9, 18, 5)
        barge.position.set(-1.95 - 3.2 * away, -G + 0.02 * Math.sin(t * 2.5), 0.62 - 0.15 * away); // out to sea with the house, and back for the next one
        sawyer.arms[1].rotation.z = 2.6 * hold(t, 7.7, 8, 9.6, 10) + 0.4 * Math.sin(t * 9) * hold(t, 7.9, 8.1, 9.4, 9.7); sawyer.arms[0].rotation.x = -1.2 * hold(t, 1.3, 1.6, 3.7, 4); sawyer.rotation.y = lerp(2.4, -1.4, hold(t, 4, 4.5, 10, 10.7))
      },
      idle: (t) => { steam(t, 0.75); blade.rotation.z = -t * 0.8; for (const g of [trunk, cabin, ...boards, ...dust]) show(g, 0); barge.position.y = -G + 0.02 * Math.sin(t * 1.3) },
      focus: 0.145, walk: [[0, -4, 26]], look: [-0.4, 0.5, 0], photo: 5.7,
    })

    // ---------- an ordinary day ----------
    const lane = rounds(), traffic = ['#c8372d', '#e6c36a', '#5a7bb5', '#fbf7ec'].map((c) => { const g = kit.live(root); kit.car(g, c).scale.setScalar(0.55); return g })
    const rafts = Array.from({ length: 4 }, () => log(kit, root, 0.45, 0.04)), course = new T.CatmullRomCurve3(([[4.42, -3.85], [4.2, -2.6], [3.72, -1.45], [3.0, -0.62], [2.2, 0.2], [1.5, 0.44], [0.4, 0.8], [-1.6, 1.5], [-2.9, 2.9], [-3.45, 4.2], [-3.1, 4.87]] as P2[]).map(([x, z]) => V(x, 0.02, z)))
    const coaster = kit.live(root); kit.boat(coaster, 0, 0, { color: '#c8553d', len: 1.15 }); kit.box(coaster, '#e6c48a', 0.42, 0.1, 0.22, 0.12, 0.13, 0); const birds = Array.from({ length: 5 }, (_, i) => ({ b: kit.gull(root, 0, 0, 0, 0.9), i })), clouds = [[-3, 5.4, -5, 0.8], [4.5, 6, -1.5, 0.7]].map(([x, y, z, s]) => { const c = kit.live(root, x, y, z); kit.cloud(c, 0, 0, 0, s); return c })
    every((t) => {
      traffic.forEach((g, i) => { g.visible = !past; drive(g, lane, (t * 0.0105 + i / 4) % 1) })
      rafts.forEach((g, i) => { const n = (t * 0.018 + i / 4) % 1, p = course.getPointAt(n), d = course.getTangentAt(n); g.position.copy(p); g.rotation.y = Math.atan2(-d.z, d.x) + 0.3 * Math.sin(t * 0.3 + i) * hold(n, 0.05, 0.15, 0.85, 0.95); g.position.y = lerp(-0.12, 0.02, hold(n, 0, 0.03, 0.98, 1)) })
      const a = t * 0.06; coaster.position.set(-6.2 + 1.25 * Math.cos(a), 0.02 * Math.sin(t * 1.5), 2.5 + 1.2 * Math.sin(a)); coaster.rotation.y = -a - Math.PI / 2
      birds.forEach(({ b, i }) => { const w = t * 0.35 + i * 1.4, r = 1.2 + 0.4 * i; b.position.set(-4.8 + Math.cos(w) * r, 1.9 + 0.25 * i, 1.6 + Math.sin(w) * r); b.rotation.y = -w - Math.PI / 2; b.flap(t * 7 + i) }); clouds.forEach((c, i) => (c.position.x = (i ? 4.5 : -3) + 0.7 * Math.sin(t * 0.05 + i))); nod.rotation.z = -0.55 * Math.max(0, Math.sin(t * 0.5)); spray.forEach((g, i) => { const n = (t * 0.7 + i / 16) % 1; g.position.set(-1.52 + 0.84 * dice(i, 3), i % 2 ? TOP * (1 - n * n) : 0.05 + 0.4 * n, i % 2 ? 0.14 : 0.3 + 0.22 * n); g.scale.setScalar(i % 2 ? 0.8 : 1.25 * Math.max(0.01, 1 - n)) })
    })
  },
})
