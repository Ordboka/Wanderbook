import * as T from 'three'
import { defineScene } from '@/core/types'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import { doll, face, limb, show, trail } from '../../more-romsdal/parts'
import { AWAY, R, RIM, at, crag, height, land, sites } from './land'
import place from './location'
import { bubble, cottage, curve, lighthouse, sail, ship, size, skerry, slate, sloop, splasher, spot, white, type Cue } from './models'
import { whitetowns } from './risor'
import { terjeVigen } from './terje'
import { home as flats } from '../../home'
import { ISLAND_HOUSE, towns } from './towns'

const FAR = 40 // how far the camera stands on the opening view; close-ups are measured from it
export default defineScene(place, {
  // From the sea, as the captains saw it: Grimstad to the left, Risør to the right.
  view: { yaw: 0, pitch: 36, distance: FAR, target: [-0.6, 0.2, 1.3], portrait: { yaw: -38, pitch: 44, distance: 46, target: [0, 0, 1] } },
  outside: {},
  north: -AWAY,
  sky: { day: ['#4fa9e2', '#dff3fb'] },
  air: ['lapping', 'gulls', 'masts', 'snekke'],
  nearby: { arendal: 'crowd', torungen: 'foghorn', lyngor: 'snekke', catiline: 'typing', codbabies: 'children' },
  build(world) {
    const { kit, root, sound, sparks, secret, act, every } = world, splash = splasher(world)
    kit.island(root, { r: R, ...RIM, top: kit.water('#1f86c2', '#8fdcec'), soil: '#2c6d92', rock: '#69707c' })
    land.build(kit, root, (m, steep, wobble, x, z) => (Math.hypot(x - crag.x, z - crag.z) < 0.8 || steep > 1.15 || (z > 0 && m < 14 && wobble > 0.72) ? (wobble > 0.5 ? '#d9c3b2' : '#cbb5a4') : m > 75 + wobble * 50 ? (wobble > 0.5 ? '#5c9355' : '#538a50') : wobble > 0.5 ? '#8cbd68' : '#82b45f'), 0.17)
    for (const s of Object.values(sites)) for (const k of [-0.5, 0.45]) kit.halo(root, '#ffb85c', 2.4, s.x + k * s.w, s.y + 0.4, s.z + 0.25, { strength: 0.7 })

    // ---------- roads, a river and the forest behind it all ----------
    const lie = (pts: P2[]) => pts.map(([a, b]) => at(a, b))
    const nidelva = trail(kit, root, kit.water('#3a8fb8', '#bfe6ee'), [...lie([[58.6, 8.6], [58.565, 8.66], [58.53, 8.68], [58.495, 8.7]]), [-7.2, -1], [-7.65, -0.2], [-8.1, 0.5], [-8.32, 1], [-8.31, 1.42]], 0.16, (x, z) => Math.max(...[[0, 0], [0.09, 0], [-0.09, 0], [0, 0.09], [0, -0.09]].map(([a, b]) => height(x + a, z + b))), 0.03).curve
    // The road keeps to the highest ground around it, so that no corner of a field sticks through, and is laid in short pieces.
    const BRIDGE: P2 = [-5.82, -2.13], deck = (x: number, z: number) => { let y = 0.12; for (const r of [0.1, 0.2]) for (let i = 0; i < 6; i++) y = Math.max(y, height(x + Math.cos(i * 1.047) * r, z + Math.sin(i * 1.047) * r)); return Math.max(y, height(x, z)) }
    const line = curve(lie([[58.35, 8.49], [58.388, 8.55], [58.42, 8.63], [58.484, 8.695], [58.53, 8.785], [58.59, 8.85], [58.655, 8.915], [58.6965, 9.007], [58.745, 9.04], [58.77, 9.08]])), e18 = trail(kit, root, '#6a6d74', line.getSpacedPoints(60).map((p): P2 => [p.x, p.z]), 0.19, deck, 0.03).curve
    // The bridge over the river.
    { const [bx, bz] = BRIDGE; let u = 0; for (let i = 0; i <= 600; i++) { const p = e18.getPointAt(i / 600), q = e18.getPointAt(u); if (Math.hypot(p.x - bx, p.z - bz) < Math.hypot(q.x - bx, q.z - bz)) u = i / 600 } const p = e18.getPointAt(u), d = e18.getTangentAt(u), g = kit.group(root, p.x, deck(p.x, p.z) + 0.03, p.z); g.rotation.y = Math.atan2(-d.z, d.x); for (const k of [-1, 1]) kit.box(g, '#e4ded0', 0.46, 0.12, 0.025, 0, -0.06, k * 0.108) }
    const cars = ['#e8402f', '#f4f1ea', '#3f7fc0'].map((c) => { const g = kit.car(root, c); g.scale.setScalar(0.34); return g })
    every((t) => cars.forEach((g, i) => { const k = (t * 0.018 + i / 3) % 1, u = i % 2 ? 1 - k : k, p = e18.getPointAt(u), d = e18.getTangentAt(u), s = i % 2 ? -1 : 1; g.position.set(p.x - d.z * 0.047 * s, deck(p.x, p.z) + 0.035, p.z + d.x * 0.047 * s); g.rotation.y = Math.atan2(-d.z * s, d.x * s); g.visible = k > 0.02 && k < 0.98 }))
    for (const [lat, lon, r] of [[58.62, 8.7, 0.42], [58.56, 8.76, 0.3], [58.69, 8.83, 0.45], [58.52, 8.6, 0.3]]) { const [x, z] = at(lat, lon), y = Math.max(...[[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].map(([a, b]) => height(x + a * 0.8, z + b * 0.6))); kit.area(root, kit.water('#2f86b0', '#a8dcea'), Array.from({ length: 9 }, (_, i): P2 => { const a = (i / 9) * TAU, q = r * (0.8 + 0.4 * dice(i, lat)); return [x + Math.cos(a) * q * 1.3, z + Math.sin(a) * q * 0.7] }), { y: y - 0.05, h: 0.07 }) }
    const roadside = Array.from({ length: 120 }, (_, i) => e18.getPointAt(i / 119)), banks = Array.from({ length: 60 }, (_, i) => nidelva.getPointAt(i / 59))
    const trees: P2[] = [], clear = (pad: number) => (x: number, z: number) => ![...roadside, ...banks].some((p) => Math.hypot(p.x - x, p.z - z) < pad)
    const homes = towns(kit, root, clear(0.35)), built = (x: number, z: number) => homes.some(([a, b]) => Math.hypot(a - x, b - z) < 0.34)
    const near = (x: number, z: number, pad = 0.3) => Object.values(sites).some((s) => Math.abs(x - s.x) < s.w + pad && Math.abs(z - s.z) < s.d + pad)
    for (let i = 0; i < 330; i++) { const x = -15.5 + 31 * dice(i, 11), z = -8.5 + 11 * dice(i, 12), y = height(x, z); if (y < 0.2 || land.out(x, z) > R - 0.5 || near(x, z) || Math.hypot(x - ISLAND_HOUSE[0], z - ISLAND_HOUSE[1] + 0.9) < 0.6 || Math.hypot(x - crag.x, z - crag.z) < 0.9 || !clear(0.24)(x, z) || built(x, z) || [BRIDGE, [5.3, -2.35]].some(([a, b]) => Math.hypot(a - x, b - z) < 0.6) || trees.some(([a, b]) => Math.hypot(a - x, b - z) < 0.27)) continue; trees.push([x, z]); if (y < 0.42 && dice(i, 13) > 0.45) kit.tree(root, x, z, 0.32 + 0.14 * dice(i, 14), y - 0.02); else kit.spruce(root, x, z, 0.38 + 0.22 * dice(i, 15), y - 0.02, { color: i % 3 ? '#2f6b4a' : '#3b7a4e' }) }

    // In the house on the island a girl sits by the window at the back and draws the lighthouse. Nobody counts her, she is just there.
    { const [x, z] = ISLAND_HOUSE, y = height(x, z), { g, room } = flats(kit, root, '#fbf6ea', x, z + 0.05, { w: 0.5, h: 0.34, d: 0.44, floors: 1, bays: 2, y, turn: Math.PI - 0.12, roof: '#c4573d', floor: 0, view: 0.34, gable: 0.2, paper: kit.glow('#ffd9a0', '#dcebf0') })
      kit.box(g, '#b9ab98', 0.52, 0.1, 0.46, 0, -0.095, 0); kit.box(g, '#9c5a48', 0.075, 0.2, 0.075, 0.13, 0.4, 0.06); kit.halo(room, '#ffb85c', 0.5, 0, 0.2, -0.02, { strength: 0.35 })
      kit.box(room, '#8a5f3e', 0.27, 0.012, 0.13, 0, 0.082, -0.075); for (const s of [-1, 1]) kit.box(room, '#8a5f3e', 0.015, 0.082, 0.11, s * 0.12, 0, -0.075)
      for (const [i, c] of ['#d8433a', '#3f7fc0', '#5f9a4c', '#ffc12e'].entries()) kit.rod(room, c, [0.09 + i * 0.012, 0.098, -0.05], [0.095 + i * 0.012, 0.098, -0.09], 0.004)
      kit.box(room, '#5b7a9a', 0.08, 0.055, 0.05, 0, 0, -0.185); for (const [u, c] of [[-0.11, '#7fb6d6'], [0.11, '#f0b45a']] as const) { kit.box(room, '#ffffff', 0.07, 0.09, 0.004, u, 0.15, -0.2); kit.box(room, c, 0.05, 0.04, 0.006, u, 0.165, -0.2) } // earlier ones, on the wall
      const girl = kit.person(room, 0, 0.012, -0.175, { coat: '#7a5fb0', trousers: '#3b5f8a', hair: '#8a5a34', size: 0.42 }); girl.legL.rotation.x = girl.legR.rotation.x = -1.4
      for (const s of [-1, 1]) kit.ball(girl.head, '#8a5a34', 0.034, s * 0.088, 0, -0.03, 0.06)
      const pad = kit.group(room, 0, 0.122, -0.07); pad.rotation.x = 0.55; kit.box(pad, '#5a4a44', 0.15, 0.008, 0.12); kit.box(pad, '#ffffff', 0.135, 0.01, 0.105, 0, 0.001, 0)
      // Line by line: the rock, the tower, the lamp, the sun.
      const LINES: [string, number, number, number, number][] = [['#5f9a4c', 0.09, 0.012, 0, 0.034], ['#d8433a', 0.022, 0.05, 0, 0.002], ['#33394a', 0.03, 0.007, 0, -0.026], ['#ffc12e', 0.018, 0.018, 0.045, -0.03], ['#3f7fc0', 0.03, 0.006, -0.047, 0.018], ['#3f7fc0', 0.03, 0.006, 0.047, 0.018]]
      const drawn = LINES.map(([c, w, d, u, v]) => { const m = kit.live(pad, u, 0.011, v); kit.box(m, c, w, 0.003, d); return m }), pencil = kit.live(pad); kit.rod(pencil, '#ffb52e', [0, 0.004, 0], [0.018, 0.05, 0.016], 0.005)
      every((t) => { const u = t % 26, n = Math.min(5, Math.floor(u / 3.6)), busy = u < 21.6, [, w, d, a, b] = LINES[n], look = hold(u % 3.6, 0.1, 0.4, 0.9, 1.2)
        drawn.forEach((m, i) => { const k = part(u, i * 3.6 + 1, i * 3.6 + 3.4) * (1 - part(u, 25, 25.6)); m.visible = k > 0.01; m.scale.x = Math.max(0.01, k) })
        pencil.position.set(busy ? a + (w / 2) * Math.sin(t * 5) : 0.05, busy ? 0.012 : 0.02, busy ? b + (d / 2) * Math.sin(t * 9) : 0.03)
        girl.armL.rotation.set(-1, 0, 0.25); girl.armR.rotation.set(-1.05 + (busy ? 0.08 * Math.sin(t * 9) : 0), 0, -0.3); girl.head.rotation.x = 0.4 - 0.45 * (busy ? look : 1); girl.head.rotation.z = busy ? 0 : 0.2 * Math.sin(u * 1.5) }) }

    // ---------- Risør: the white town, and the spot above it ----------
    const Z = sites.risor, WHITE = kit.group(kit.group(root, Z.x - 0.25, Z.y, Z.z + 0.02), 0, -0.3 * 0.56, 0); WHITE.scale.setScalar(0.56)
    whitetowns(world, WHITE, (37 / 68) * (68 * 0.56 / FAR))
    const rock = kit.live(root), on = (x: number, z: number, up = 0.025): [number, number, number] => [crag.x + x, height(crag.x + x, crag.z + z) + up, crag.z + z]
    // The painted patch hugs the rock: strips from left to right, white below and black on top.
    const STRIPS = 8, sheet = (i: number, color: string, up: number) => {
      const g = kit.live(rock), pos: number[] = [], col: number[] = [], c = new T.Color(color), a = -0.42 + (i / STRIPS) * 0.84, b = a + 0.84 / STRIPS, half = (x: number) => 0.27 * Math.sqrt(Math.max(0.02, 1 - (x / 0.43) ** 2)) * (1 + 0.12 * Math.sin(x * 17))
      for (let j = 0; j < 8; j++) { const p = (x: number, k: number) => on(x, 0.42 + half(x) * (k / 4.4 - 1), up), q = [p(a, j), p(b, j), p(a, j + 1), p(b, j + 1)]; for (const k of [0, 2, 1, 1, 2, 3]) { pos.push(...q[k]); col.push(c.r, c.g, c.b) } }
      kit.mesh(g, kit.colored(pos, col), '#ffffff'); return g
    }
    for (let i = 0; i < STRIPS; i++) sheet(i, '#ffffff', 0.03)
    const tar = Array.from({ length: STRIPS }, (_, i) => sheet(i, '#26232b', 0.045))
    const crew = ['#3b7ea1', '#c8553d'].map((c, i) => { const g = doll(kit, rock, c, { hat: i ? '#f0e2bf' : '#4b4438' }), arm = limb(kit, g, c, 1), brush = kit.live(arm, 0.02, -0.18, 0); kit.rod(brush, '#a87a4c', [0, 0, 0], [0, 0, 0.3], 0.012); const wet = kit.box(brush, '#ffffff', 0.09, 0.05, 0.06, 0, -0.02, 0.3), soot = kit.live(brush); kit.box(soot, '#26232b', 0.1, 0.06, 0.07, 0, -0.025, 0.3); void wet; g.scale.setScalar(0.62); const pole = kit.live(rock), stick = kit.live(pole), wet2 = kit.live(pole, 0, 0, 1), black = kit.live(wet2); kit.rod(stick, '#a87a4c', [0, 0, -0.05], [0, 0, 1], 0.009); kit.box(wet2, '#ffffff', 0.13, 0.05, 0.05, 0, -0.025, 0); kit.box(black, '#26232b', 0.14, 0.06, 0.06, 0, -0.03, 0); return { g, arm, brush, soot, pole, stick, wet2, black } }), hand = new T.Vector3(), aim = new T.Vector3()
    const pail = kit.live(rock, ...on(0.62, 0.46, 0)); kit.disk(pail, '#8b98a8', 0.05, 0.09, 0, 0, 0, 0.06, 10); kit.disk(pail, '#ffffff', 0.05, 0.01, 0, 0.088, 0)
    const hunter = kit.live(rock), hull = ship(kit, hunter, '#2f2a35', '#fff8e6', 1.25, 0.9); kit.box(hull, '#e2b04a', 0.8, 0.03, 0.44, -0.08, 0.04, 0); kit.box(hull, '#c8202f', 0.17, 0.1, 0.012, -0.58, 0.42, 0)
    const lookout = doll(kit, hunter, '#c8202f', { hat: '#1b1a22', trousers: '#f4efe2' }), glassy = kit.live(lookout, 0.05, 0.43, 0.06); lookout.position.set(-0.45, 0.17, 0); lookout.scale.setScalar(0.62); kit.rod(glassy, '#e2b04a', [0, 0, 0], [0, 0, 0.3], 0.028)
    const huh = bubble(kit, hunter, '#ffffff', '?', 0.42); huh.position.set(-0.4, 1.02, 0)
    const course = curve([[Z.x + 2.2, Z.z + 4.3], [Z.x + 1.2, Z.z + 3.3], [Z.x - 0.1, Z.z + 2.5], [Z.x - 1.4, Z.z + 2.7], [Z.x - 3, Z.z + 3.8]], 0)
    const strokes = [0, 1, 2, 3, 4, 5, 6, 7]
    secret('fleck', rock, {
      seconds: 11.5,
      cues: [[0.2, () => sound.tune('55:.5 55:.5 55:1.5', { bpm: 200, voice: 'brass', vol: 0.08 })], ...strokes.map((i): Cue => [1.4 + i * 0.24, () => sound.hiss({ from: 500, to: 1100, dur: 0.16, vol: 0.08 })]), [4.9, () => sound.tune('60:.5 64:.5 66:1.5', { bpm: 170, voice: 'wood', vol: 0.14 })], [6.6, () => sound.tune('66:.5 63:.5 60:1', { bpm: 170, voice: 'wood', vol: 0.12 })], ...strokes.map((i): Cue => [8.5 + i * 0.22, () => sound.hiss({ from: 900, to: 1900, dur: 0.16, vol: 0.08 })]), [10.4, () => { sound.tune('72:.5 76:.5 79:1', { bpm: 230, voice: 'glass' }); sparks.burst(new T.Vector3(...on(0, 0.4, 0.2)), { n: 16, colors: ['#ffffff'], up: 1, speed: 0.6, size: 0.035 }) }]],
      play(t) {
        // White goes black when the enemy shows up, and white again when he has gone.
        const dark = part(t, 1.4, 3.3) * STRIPS, light = part(t, 8.5, 10.3) * STRIPS, first = t > 1.4 && t < 3.3, painting = first || (t > 8.5 && t < 10.3)
        tar.forEach((g, i) => (g.visible = dark > STRIPS - i - 0.5 && light < i + 0.5))
        const x = first ? 0.42 - (dark / STRIPS) * 0.84 : painting ? -0.42 + (light / STRIPS) * 0.84 : t >= 3.3 && t < 8.6 ? -0.42 : 0.42, off = 1 - hold(t, 1, 1.4, 3.3, 3.6) - hold(t, 8.1, 8.5, 10.3, 10.7), hide = hold(t, 3.8, 4.1, 7.6, 8)
        // Up and down with long brushes, one from the top and one from below. When there is nothing to paint they stand beside the patch.
        crew.forEach(({ g, arm, brush, soot, pole, stick, wet2, black }, i) => {
          const s = x < 0 ? -1 : 1, u = lerp(x + (i ? 0.03 : -0.03), s * (i ? 0.72 : 0.58), off), v = lerp(i ? 0.76 : 0.1, i ? 0.42 : 0.24, off); g.position.set(...on(u, v, 0)); g.rotation.y = (i ? Math.PI : 0) * (1 - off); g.scale.set(0.62, 0.62 * (1 - 0.35 * hide), 0.62)
          arm.rotation.x = painting ? (i ? -1.9 : -0.9) + 0.25 * Math.sin(t * 13 + i) : -1; brush.visible = !painting; soot.visible = t > 0.6 && t < 8.1; pole.visible = painting
          if (painting) { g.updateMatrixWorld(); rock.worldToLocal(arm.localToWorld(hand.set(0.02, -0.18, 0))); aim.set(...on(x, 0.43 + (i ? 0.13 : -0.13) + 0.12 * Math.sin(t * 13 + i), 0.06)); const l = hand.distanceTo(aim); pole.position.copy(hand); pole.lookAt(rock.localToWorld(aim)); stick.scale.z = l; wet2.position.z = l; black.visible = first }
        })
        const k = ramp(t, 0.1, 4.4) * 0.52 + 0.48 * ramp(t, 6.4, 9.6); size(hunter, t > 0 ? part(t, 0.1, 0.6) * (1 - part(t, 9.2, 9.7)) : 0); sail(hunter, course, k); hunter.rotation.x = 0.03 * Math.sin(t * 2)
        lookout.rotation.y = 0.6 * Math.sin(t * 2.2) * hold(t, 4.2, 4.6, 6.2, 6.5) - 0.9; show(huh, pop(part(t, 4.8, 5.1)) * (1 - ramp(t, 7, 7.3))); huh.rotation.y = -hunter.rotation.y
      },
      idle(t) { crew.forEach(({ arm }, i) => (arm.rotation.x = -1 + 0.35 * Math.sin(t * 2.4 + i * 2))) },
      focus: 6.8 / FAR, look: [crag.x - 0.6, 0.85, crag.z + 1.7], walk: [[0, 0, 27], [3.2, 0, 27], [4.6, 4, 24, 0.95], [11.5, 0, 27]], photo: 5.6,
    })

    // ---------- Arendal: the week when everybody talks ----------
    const A = sites.arendal, pollen = kit.live(root, A.x + 0.2, A.y + 0.015, A.z - 0.1)
    { const g = kit.group(pollen, 0, 0, -0.12); kit.box(g, '#8a6a4c', 1.15, 0.06, 0.2); for (const s of [-1, 1]) kit.rod(g, '#59626b', [s * 0.56, 0, -0.06], [s * 0.56, 0.62, -0.06], 0.014); kit.box(g, '#d8433a', 1.2, 0.1, 0.03, 0, 0.55, -0.06); const s = kit.sign(g, 'ARENDALSUKA', 0.08, 0, 0.6, -0.04, { bg: '#d8433a', ink: '#ffffff' }); void s }
    const suits: [string, string][] = [['#d8433a', '#e0b04a'], ['#2f6fb8', '#6d4630'], ['#4f9a58', '#2b2024'], ['#e9b23b', '#b5642f'], ['#7a4d8c', '#8b8794']]
    const speakers = suits.map(([c, hair], i) => { const x = -0.44 + i * 0.22, g = doll(kit, pollen, '#2f3446', { hair, skirt: i % 2 ? '#2f3446' : undefined, skin: i === 2 ? '#a9714b' : undefined }), says = bubble(kit, pollen, c, '', 0.27), arm = limb(kit, g, '#2f3446', 1); kit.box(g, c, 0.035, 0.12, 0.02, 0, 0.2, 0.1); return { g, says, arm, x, s: 0.5 + i * 0.55 } })
    const SEAT: [number, number][] = [[-0.3, 0], [-0.15, 0.07], [0, -0.06], [0.16, 0.06], [0.32, 0]], common = kit.live(pollen), pram = kit.boat(common, 0, 0, { color: '#c98a4a', len: 0.92, cabin: '' }); kit.box(pram, white, 0.8, 0.02, 0.29, -0.06, 0.12, 0)
    const crowd = Array.from({ length: 22 }, (_, i) => { const g = doll(kit, pollen, ['#e2453a', '#2f7fc0', '#e9b23b', '#5b9a63', '#8a5fae', '#f4efe2'][i % 6], { hair: ['#6d4630', '#e0b04a', '#2b2024', '#b5642f'][i % 4], skin: ['#f0c09a', '#f0c09a', '#8d5a3b'][i % 3], skirt: i % 5 ? undefined : '#5a4a6a' }), s = i % 2 ? 1 : -1, x = s * (0.435 + 0.105 * (Math.floor(i / 2) % 2)), z = 0.26 + Math.floor(i / 4) * 0.155 + 0.05 * (Math.floor(i / 2) % 2); g.scale.setScalar(0.52); g.position.set(x, 0.016, z); face(g, -x, -z - 0.1); return g })
    const child = doll(kit, pollen, '#ffd23f', { hair: '#e0b04a' }), asks = bubble(kit, pollen, '#ffffff', '?', 0.26); child.position.set(0.02, 0, 0.13); child.rotation.y = Math.PI; asks.position.set(0.02, 0.25, 0.15)
    const cheeky = kit.gull(pollen, 0, 0, 0, 0.75), leave = curve([[0, 0.68], [0, 1.1], [0.02, 1.5], [0.35, 2.05], [1.1, 2.35]], -0.2)
    act('arendal', pollen, {
      seconds: 12,
      cues: [...speakers.map(({ s }, i): Cue => [s, () => sound.tune(['50:.3 53:.3 50:.3 55:.3', '57:.3 60:.3 57:.3 62:.3', '52:.3 55:.3 59:.3 55:.3', '60:.3 64:.3 62:.3 65:.3', '48:.3 52:.3 48:.3 53:.3'][i], { bpm: 130, voice: 'brass', vol: 0.06 })]), [3.7, () => { for (const n of [48, 53, 59, 62, 66]) sound.note(n, { voice: 'brass', dur: 0.8, vol: 0.05 }) }], ...speakers.map(({ x }, i): Cue => [4.6 + i * 0.13, () => { sound.note(80 - i * 4, { voice: 'wood', vol: 0.2, dur: 0.08 }); sparks.burst(spot(pollen, x, 0.62, 0), { n: 9, colors: [suits[i][0], '#ffffff'], up: 0.7, speed: 0.6, size: 0.03 }) }]), [4.5, () => sound.glide(900, 1500, { dur: 0.25, type: 'triangle', vol: 0.09 })], [5.8, () => sound.tune('72:.5 76:1', { bpm: 170, voice: 'glass' })], ...speakers.map((_, i): Cue => [7.2 + i * 0.22, () => sound.note(55 + i * 4, { voice: 'wood', vol: 0.15, dur: 0.12 })]), ...Array.from({ length: 11 }, (_, i): Cue => [8.7 + i * 0.27, () => sound.note(38, { voice: 'wood', vol: 0.12, dur: 0.07 })])],
      play(t) {
        const back = t > 11.4 ? part(t, 11.4, 11.9) : 1, off = t > 11.4 ? 0 : ramp(t, 8.6, 11.3)
        sail(common, leave, off); common.position.y = -0.2 + 0.012 * Math.sin(t * 5); common.rotation.x = 0.16 * boing(t, 7.4, 9, 1.6); size(common, t > 11.4 ? back : 1 - part(t, 11, 11.4))
        common.updateMatrix()
        speakers.forEach(({ g, says, arm, x, s }, i) => {
          const talk = t > s && t < 4.6, k = part(t, 7.2 + i * 0.22, 7.6 + i * 0.22), burst = 4.6 + i * 0.13, seat = new T.Vector3(SEAT[i][0], 0.14, SEAT[i][1]).applyMatrix4(common.matrix)
          g.position.set(x, 0.06, -0.08); if (k > 0 && t < 11.4) { g.position.lerp(seat, k); g.position.y += 0.45 * hop(k, 0, 1) }
          g.scale.setScalar(0.6 * (t > 11 && t < 11.4 ? Math.max(0.02, 1 - part(t, 11, 11.4)) : Math.max(0.02, back)))
          g.rotation.y = talk ? 0.35 * Math.sin(t * 5 + i * 2) : k >= 1 && t < 11.4 ? common.rotation.y + Math.PI / 2 : 0; g.rotation.x = 0.3 * hold(t, 5.9, 6.2, 6.9, 7.1)
          arm.rotation.x = talk ? -2.2 + 0.7 * Math.sin(t * 11 + i) : t > 8.8 && t < 11.4 ? -2.6 + 0.4 * Math.sin(t * 8 + i) : 0
          show(says, t < burst ? pop(part(t, s, s + 0.3)) * (1 + 0.55 * part(t, 2.8, 4.4)) * (1 + 0.07 * Math.sin(t * 17 + i)) : 0); says.position.set(x + (x * 0.55) * part(t, 2.8, 4.4), 0.33 + (i % 2) * 0.2 * part(t, 2.4, 3.6), 0.02 + i * 0.012)
        })
        crowd.forEach((g, i) => (g.position.y = 0.016 + 0.03 * Math.abs(Math.sin(t * 6 + i * 1.7)) * (hold(t, 0.4, 0.8, 4.5, 4.7) + 1.6 * hold(t, 7.4, 7.8, 11, 11.4))))
        show(child, t > 0 ? pop(part(t, 5.1, 5.4)) * (1 - ramp(t, 11, 11.4)) : 0, 0.42); show(asks, pop(part(t, 5.7, 6)) * (1 - ramp(t, 7, 7.3)))
        const fly = part(t, 3.6, 4.6), gone = part(t, 5.2, 7); cheeky.visible = t > 3.6 && t < 7; cheeky.position.set(lerp(lerp(-2.2, -0.65, fly), 2.6, gone), lerp(lerp(1.7, 0.72, fly), 1.8, gone), lerp(0.6, 0.05, fly)); cheeky.flap(t * 22)
      },
      focus: 4.6 / FAR, look: [0, 0.5, 0.35], walk: [[0, 0, 30], [7, 0, 30], [9, 12, 34, 1.05], [12, 16, 34, 1.05]], photo: 3.9,
    })

    // ---------- Torungen: two lights, so that nobody guesses wrong ----------
    const [tx, tz] = at(58.402, 8.79), lights = kit.live(root, tx, 0, tz + 0.55)
    skerry(kit, lights, 0.42, 0.2, 0.5, 0.16, 0.45, 3); skerry(kit, lights, -0.62, -0.42, 0.38, 0.13, 0.4, 7)
    const [big, small] = [[0.42, 0.16, 0.2, 1.15], [-0.62, 0.13, -0.42, 0.92]].map(([x, y, z, h]) => { const g = kit.live(lights, x, y, z), lamp = lighthouse(kit, g, h), beam = kit.live(g, 0, lamp, 0), ray = kit.glass('#ffe9a6', 0.42); for (const s of [0, Math.PI]) { const c = kit.live(beam); c.rotation.y = s; kit.cone(c, ray, 0.24, 1.7, 0, 0, 0, 14).rotation.z = Math.PI / 2; c.children[0].position.x = 1.7 } const star = kit.halo(g, '#ffd98a', 0.9, 0, lamp, 0, { strength: 0.9, always: true }); return { beam, star } })
    cottage(kit, lights, white, 0.72, 0.32, { w: 0.22, d: 0.26, h: 0.15, y: 0.15, roof: '#c8372d', turn: 0.5, chimney: false }); { const g = kit.flag(lights, 0.24, 0.15, 0.42, { h: 0.7 }); g.scale.setScalar(0.55); g.rotation.y = Math.PI }
    const barque = kit.live(lights), wood = ship(kit, barque, '#6b4a35', '#fff8e6', 1.05, 0.8); void wood
    const skipper = doll(kit, barque, '#23356b', { hat: '#17171c' }); skipper.position.set(-0.4, 0.15, 0); skipper.scale.setScalar(0.6)
    const lost = bubble(kit, barque, '#ffffff', '?', 0.4), sure = bubble(kit, barque, '#ffd23f', 'ARENDAL!', 0.4); lost.position.set(-0.3, 0.95, 0); sure.position.set(-0.3, 0.95, 0)
    const fog = Array.from({ length: 9 }, (_, i) => { const g = kit.live(lights), m = kit.glass('#eef3f6', 0.62); for (let k = 0; k < 3; k++) kit.ball(g, m, 0.5 + 0.2 * dice(i, k), (k - 1) * 0.5, 0.1 * dice(k, i), 0.2 * k, 0.24, 0.35); return { g, x: -2 + (i % 5) * 1.05, z: i < 5 ? -0.9 : 0.75 } })
    const lane = curve([[3.4, 1.9], [2.4, 1.5], [1.5, 0.75], [0.95, -0.25], [0.6, -1.0], [0.75, -1.7]])
    act('torungen', lights, {
      seconds: 11,
      cues: [[0.2, () => { sound.note(34, { voice: 'brass', dur: 1.4, vol: 0.12 }); sound.hiss({ from: 300, to: 200, dur: 3, vol: 0.06 }) }], [2.6, () => sound.note(76, { voice: 'glass', dur: 1.4, vol: 0.12 })], [3.4, () => sound.tune('60:.5 63:1', { bpm: 150, voice: 'wood', vol: 0.14 })], [5, () => { sound.note(83, { voice: 'glass', dur: 1.6, vol: 0.13 }); sound.note(76, { voice: 'glass', dur: 1.6, vol: 0.1 }) }], [5.8, () => sound.tune('67:.5 71:.5 74:.5 79:1.5', { bpm: 220, voice: 'brass', vol: 0.08 })], [9, () => { sound.note(41, { voice: 'brass', dur: 0.9, vol: 0.1 }) }]],
      play(t) {
        const mist = hold(t, 0.1, 1.2, 7.4, 9.4); fog.forEach(({ g, x, z }, i) => { g.position.set(x + 0.25 * t - 0.8, 0.3 + 0.05 * Math.sin(t + i), z); size(g, t > 0 ? mist * (0.8 + 0.3 * dice(i, 6)) : 0) })
        const one = hold(t, 2.4, 2.8, 10, 10.7), two = hold(t, 4.8, 5.2, 10, 10.7)
        for (const [l, k] of [[big, one], [small, two]] as const) { l.beam.visible = k > 0.01; l.beam.scale.setScalar(Math.max(0.01, k)); l.beam.rotation.y = t * 0.9 + 0.5; l.star.visible = k > 0.01; l.star.scale.setScalar(Math.max(0.01, 1.1 * k)) }
        sail(barque, lane, 0.42 * ramp(t, 0.3, 4.4) + 0.58 * ramp(t, 5.8, 10)); size(barque, t > 0 ? part(t, 0.3, 0.9) * (1 - part(t, 9.7, 10.2)) : 0); barque.position.y = 0.015 * Math.sin(t * 3)
        show(lost, pop(part(t, 3.3, 3.6)) * (1 - ramp(t, 5.2, 5.4))); show(sure, pop(part(t, 5.6, 5.9)) * (1 - ramp(t, 8, 8.3))); lost.rotation.y = sure.rotation.y = -barque.rotation.y
        skipper.rotation.y = 1.5 * Math.sin(t * 2.5) * hold(t, 2.8, 3.2, 4.8, 5) - 1.2
      },
      focus: 6.4 / FAR, look: [0.45, 0.85, 0.1], walk: [[0, 0, 22]], photo: 6.4,
    })

    // ---------- Lyngør: the street is wet ----------
    const L = sites.lyngA, M = sites.lyngB, wx = (L.x + M.x) / 2, wz = L.z + 0.62, village = kit.live(root, wx, 0, wz)
    { const g = kit.live(village, M.x - wx + 0.95, 0, M.z - wz + 0.05); skerry(kit, g, 0, 0, 0.24, 0.12, 0, 5); const l = kit.group(g, 0, 0.11, 0); lighthouse(kit, l, 0.42, 0.07) }
    const street = curve([[-3, 1.1], [-1.8, 0.5], [-0.75, 0.28], [0.2, 0.26], [1.4, 0.55], [2.6, 1.3]])
    const freight = [0, 1, 2, 3].map((i) => {
      const g = kit.live(village); kit.boat(g, 0, 0, { color: ['#c98a4a', white, '#3b7ea1', '#b5703a'][i], len: 0.8, cabin: '' }); const d = doll(kit, g, ['#d8573c', '#4f7a52', '#e9b23b', '#2f3446'][i], { hair: ['#6d4630', '#e8e6e0', '#e0b04a', '#2b2024'][i] }); d.scale.setScalar(0.52); d.rotation.y = Math.PI / 2; d.position.set(i ? -0.3 : -0.18, 0.06, 0)
      if (i === 0) { kit.box(g, '#23212c', 0.13, 0.3, 0.32, 0.07, 0.07, 0); kit.box(g, '#f7f4ea', 0.09, 0.025, 0.3, -0.03, 0.2, 0); kit.box(g, '#23212c', 0.09, 0.1, 0.28, -0.03, 0.08, 0) } // the piano, and somebody who cannot wait
      else if (i === 1) { kit.box(g, '#c0504a', 0.2, 0.13, 0.34, 0.08, 0.07, 0); kit.box(g, '#c0504a', 0.07, 0.26, 0.34, 0.19, 0.07, 0); const a = doll(kit, g, '#7a4d8c', { hair: '#e8e6e0', skirt: '#7a4d8c' }); a.scale.setScalar(0.5); a.position.set(0.07, 0.17, 0); a.rotation.y = -Math.PI / 2 } // a sofa, with the owner in it
      else if (i === 2) kit.spruce(g, 0.12, 0, 0.62, 0.06) // Christmas
      else { for (const [u, v, c] of [[0.02, -0.07, '#fff6df'], [0.02, 0.08, '#c8372d'], [0.18, 0, '#c9a06a']] as [number, number, string][]) kit.box(g, c, 0.13, 0.12, 0.12, u, 0.06, v); kit.box(g, '#3f7fc0', 0.13, 0.1, 0.12, 0.05, 0.18, 0) } // the post
      return g
    })
    const raft = kit.live(village), auto = kit.car(village, '#e8402f'), jx = L.x - wx + 0.3; kit.box(raft, '#a88560', 0.62, 0.05, 0.34); for (const s of [-1, 1]) { const c = kit.disk(raft, '#5f7f8c', 0.05, 0.6, 0, -0.02, s * 0.12, 0.05, 8); c.rotation.z = Math.PI / 2; c.position.x = 0.3 }
    const warden = doll(kit, village, '#4f7a52', { hair: '#8b8794', hat: '#4b4438' }), no = limb(kit, warden, '#4f7a52', 1), sorry = bubble(kit, village, '#ffffff', 'NO ROAD', 0.34); warden.position.set(jx, 0.14, L.z - wz + 0.3); sorry.position.set(jx, 0.42, L.z - wz + 0.3)
    act('lyngor', village, {
      seconds: 13,
      cues: [...[0.6, 1.9, 3.2, 4.5].flatMap((s, i): Cue[] => Array.from({ length: 8 }, (_, k): Cue => [s + k * 0.2, () => sound.note(36 + i, { voice: 'wood', vol: 0.09, dur: 0.06 })])), [1, () => sound.tune('60:.5 64:.5 67:.5 72:.5 67:.5 64:.5 60', { bpm: 210, voice: 'bell', vol: 0.09 })], [8.3, () => { for (const d of [0, 0.22]) sound.note(65, { voice: 'brass', dur: 0.16, vol: 0.1, delay: d }) }], [9.2, () => sound.tune('55:.5 52:1', { bpm: 170, voice: 'wood', vol: 0.18 })], [10, () => { for (let i = 0; i < 4; i++) sound.note(77, { voice: 'glass', dur: 0.12, vol: 0.08, delay: i * 0.45 }) }]],
      play(t) {
        freight.forEach((g, i) => { const k = part(t, 0.2 + i * 1.3, 4.4 + i * 1.3); g.visible = k > 0 && k < 1; sail(g, street, k); g.position.y = 0.012 * Math.sin(t * 5 + i); g.scale.setScalar(Math.max(0.01, Math.min(1, k * 12, (1 - k) * 12))); g.rotation.x = 0.05 * Math.sin(t * 4 + i) })
        // The fifth delivery is a car. There is nowhere to drive it.
        const come = ramp(t, 5.8, 8), go = ramp(t, 10.6, 12.6), z = L.z - wz + 0.79 + 0.6 * (1 - come + go), x = lerp(lerp(-2.6, jx, come), -2.6, go), ashore = ramp(t, 8.3, 8.8) - ramp(t, 9.8, 10.5), here = t > 5.8 ? part(t, 5.8, 6.2) * (1 - part(t, 12.3, 12.7)) : 0
        raft.position.set(x, 0.02, z); size(raft, here); auto.position.set(x, 0.07 + 0.05 * ramp(ashore, 0, 0.3), z - 0.22 * ashore); auto.rotation.y = Math.PI / 2; size(auto, here * 0.62)
        raft.rotation.x = 0.05 * Math.sin(t * 4) * (1 - ashore)
        show(warden, t > 0 ? pop(part(t, 7.9, 8.2)) * (1 - ramp(t, 12.2, 12.6)) : 0, 0.52); no.rotation.x = -2.5; no.rotation.z = 0.5 * Math.sin(t * 13) * hold(t, 9, 9.2, 10.4, 10.6); show(sorry, pop(part(t, 9, 9.3)) * (1 - ramp(t, 11.6, 11.9)))
      },
      focus: 5 / FAR, look: [-0.1, 0.35, 0.25], walk: [[0, 0, 32], [6, 0, 32], [8.4, -8, 28, 0.82], [13, -8, 28, 0.86]], photo: 9.6,
    })

    // ---------- Tvedestrand: the thin house, and rather too many books ----------
    const V = sites.tvede, corner = kit.live(root, V.x + 0.05, V.y, V.z + 0.42), thin = kit.live(corner), lid = kit.live(thin, 0, 0.84, 0)
    const wedge: P2[] = [[-0.055, 0.34], [0.055, 0.34], [0.2, -0.34], [-0.2, -0.34]]
    kit.area(corner, '#c9bfae', [[-0.95, 0.52], [0.95, 0.52], [0.8, 0.08], [0.32, -0.42], [-0.32, -0.42], [-0.8, 0.08]], { y: -0.02, h: 0.035, soft: false })
    kit.area(thin, white, wedge, { h: 0.84, soft: false }); for (const y of [0.28, 0.56]) kit.area(thin, '#d8d2c4', wedge.map(([x, z]): P2 => [x * 1.07, z * 1.03]), { y, h: 0.02, soft: false })
    kit.area(lid, slate, wedge.map(([x, z]): P2 => [x * 1.2, z * 1.08]), { h: 0.05, soft: false }); kit.box(lid, '#9c5a48', 0.06, 0.13, 0.06, 0.03, 0.04, -0.2)
    for (let f = 0; f < 3; f++) { if (f) kit.box(thin, kit.window, 0.06, 0.13, 0.02, 0, 0.06 + f * 0.28, 0.335); else kit.box(thin, '#7a3f35', 0.075, 0.2, 0.02, 0, 0.01, 0.336); for (const s of [-1, 1]) for (const k of [0.15, 0.42, 0.7]) { const z = lerp(0.34, -0.34, k), x = lerp(0.055, 0.2, k), w = kit.box(thin, dice(f, k * 9 + s) > 0.4 ? kit.window : kit.windowOff, 0.02, 0.13, 0.08, s * x, 0.06 + f * 0.28, z); w.rotation.y = s * -0.21 } }
    // The bookshops on each side, with a shelf outside.
    const shops = [[-0.68, -0.12, 0.35, '#e8d9b0', '#4f7a52'], [0.68, -0.12, -0.35, '#dfe6e0', '#a8402f']].map(([x, z, turn, c, awning]) => { const g = kit.group(corner, x as number, 0, z as number); g.rotation.y = turn as number; cottage(kit, g, c as string, 0, 0, { w: 0.44, d: 0.38, h: 0.32, roof: '#c4573d', chimney: false, door: false }); kit.box(g, kit.window, 0.3, 0.15, 0.02, 0, 0.06, 0.195); const a = kit.box(g, awning as string, 0.42, 0.02, 0.13, 0, 0.27, 0.25); a.rotation.x = 0.35; kit.box(g, '#8a6a4c', 0.34, 0.1, 0.09, 0, 0, 0.3); for (let i = 0; i < 8; i++) kit.box(g, ['#c8372d', '#3b6ea1', '#e9b23b', '#4f8f5a'][i % 4], 0.03, 0.08, 0.07, -0.14 + i * 0.04, 0.1, 0.3); return new T.Vector3(x as number, 0.35, (z as number) + 0.3) })
    const books = Array.from({ length: 16 }, (_, i) => { const g = kit.live(corner), wings = [-1, 1].map((s) => { const w = kit.live(g); kit.box(w, ['#c8372d', '#3b6ea1', '#e9b23b', '#4f8f5a', '#7a4d8c'][i % 5], 0.1, 0.012, 0.13, s * 0.05, 0, 0); kit.box(w, '#fffaf0', 0.085, 0.018, 0.115, s * 0.045, 0.01, 0); return w }); return { g, wings, home: shops[i % 2], s: 1 + i * 0.27 } })
    const reader = doll(kit, corner, '#4a6b8a', { hair: '#b5642f' }), novel = kit.live(reader, 0, 0.27, 0.13); for (const s of [-1, 1]) { const b = kit.box(novel, '#c8372d', 0.09, 0.12, 0.014, s * 0.043, 0, 0); b.rotation.y = -s * 0.4 }
    const DOOR = new T.Vector3(0, 0.14, 0.42)
    act('tvedestrand', corner, {
      seconds: 11,
      cues: [[0.2, () => sound.tune('64:.5 67:.5 71', { bpm: 200, voice: 'bell' })], ...books.map(({ s }, i): Cue => [s + 0.65, () => sound.note(60 + ((i * 3) % 14), { voice: 'wood', vol: 0.12, dur: 0.1 })]), [6, () => sound.glide(120, 420, { dur: 0.9, type: 'triangle', vol: 0.12 })], [7, () => { sound.note(36, { voice: 'wood', vol: 0.35, dur: 0.3 }); sound.hiss({ from: 1200, to: 300, dur: 0.6, vol: 0.2 }); sparks.burst(spot(corner, 0, 0.95, 0), { n: 26, colors: ['#fffaf0', '#f0e2bf'], up: 1.6, speed: 0.7, size: 0.035, gravity: 2 }) }], [8.4, () => sound.tune('72:.5 71:.5 67:.5 72:1', { bpm: 190, voice: 'glass' })]],
      play(t) {
        const full = part(t, 1.6, 5.8), out = part(t, 7, 7.25), bulge = full * (1 - out), puff = 1 + 0.75 * bulge + 0.08 * boing(t, 7.05, 16, 3) + 0.04 * bulge * Math.sin(t * 28) * ramp(t, 5.8, 6.9)
        thin.scale.set(puff, 1 + 0.06 * bulge, 1 + 0.18 * bulge); lid.position.y = 0.84 + 0.55 * hop(t, 7, 8); lid.rotation.z = 0.7 * hop(t, 7, 8)
        books.forEach(({ g, wings, home, s }, i) => {
          const a = part(t, s, s + 0.7), b = part(t, 7.02 + i * 0.03, 8.9 + i * 0.05), spin = i * 2.4, r = 0.9 + 0.5 * dice(i, 2)
          g.visible = (a > 0 && a < 1) || (b > 0 && b < 1)
          if (b > 0) { g.position.set(Math.cos(spin + b * 2.5) * r * Math.sin(b * Math.PI) + home.x * b * b, lerp(0.95, home.y - 0.15, b) + 1.15 * hop(b, 0, 1), Math.sin(spin + b * 2.5) * r * 0.5 * Math.sin(b * Math.PI) + home.z * b * b) } else { g.position.lerpVectors(home, DOOR, a); g.position.y += 0.55 * hop(a, 0, 1); g.position.x += 0.2 * Math.sin(a * 6) * (1 - a) }
          g.rotation.y = spin + t * (b > 0 ? 2 : 0.5); wings.forEach((w, k) => (w.rotation.z = (k ? 1 : -1) * (0.45 + 0.6 * Math.sin(t * 20 + i))))
        })
        // The reader comes out of the roof with the only book that mattered.
        const up = hold(t, 7.05, 7.5, 9.6, 10.2); show(reader, t > 0 ? hold(t, 0.1, 0.4, 1, 1.4) + hold(t, 7.05, 7.2, 10, 10.3) : 0, 0.62)
        reader.position.set(0, t < 5 ? 0.02 : 0.56 + 0.28 * up, t < 5 ? 0.6 - 0.2 * ramp(t, 0.5, 1.2) : -0.05); reader.rotation.y = t < 5 ? Math.PI * ramp(t, 0.3, 0.6) : 0; novel.position.y = 0.27 + 0.02 * Math.sin(t * 3)
        if (t > 7.9 && t < 10) lid.position.set(0.0, 0.84, 0); lid.position.x = 0.68 * hold(t, 7.3, 7.8, 9.8, 10.4); lid.position.z = -0.1 * hold(t, 7.3, 7.8, 9.8, 10.4); if (t > 7.5) lid.position.y = 0.84 - 0.245 * hold(t, 7.5, 7.9, 9.7, 10.1) + 0.3 * hop(t, 9.8, 10.4)
      },
      focus: 4 / FAR, look: [0, 0.8, 0.05], photo: 6.6,
    })

    // ---------- Grimstad: Terje Vigen, and the apprentice who should be asleep ----------
    const GR = sites.grimstad, TERJE = kit.group(kit.group(root, GR.x + 1.75, 0.02, GR.z + 2.05), 0, 0, 0); TERJE.parent!.rotation.y = -0.02; TERJE.parent!.scale.setScalar(0.5); TERJE.position.set(6.8, 0, -2.1)
    terjeVigen(world, TERJE, (37 / 68) * ((68 * 0.5) / FAR))
    kit.box(root, '#a88560', 1.1, 0.05, 0.2, GR.x + 0.1, 0.14, GR.z + 1.02); for (const dx of [-0.38, -0.06, 0.26, 0.58]) kit.rod(root, '#7d5f44', [GR.x + dx, -0.1, GR.z + 1.1], [GR.x + dx, 0.19, GR.z + 1.1], 0.016)
    const shop = kit.live(root, GR.x + 0.1, GR.y, GR.z + 0.36), wood2 = '#b98a58'
    kit.box(shop, '#cdbfa6', 1.02, 0.03, 0.7, 0, -0.01, 0.08); kit.box(shop, white, 0.92, 0.5, 0.03, 0, 0, -0.22); for (const s of [-1, 1]) kit.box(shop, white, 0.03, 0.5, 0.42, s * 0.445, 0, -0.02); kit.box(shop, '#e9dcc0', 0.86, 0.48, 0.01, 0, 0.01, -0.2)
    { const s = Math.atan2(0.26, 0.25), r = kit.box(shop, slate, 0.98, 0.03, 0.4, 0, 0.62, -0.15); r.rotation.x = -s; r.position.y = 0.6; kit.cut(shop, white, [[-0.24, 0], [0.02, 0], [0.02, 0.24]], 0.03, 0.445, 0.5, 0).rotation.y = -Math.PI / 2; kit.cut(shop, white, [[-0.24, 0], [0.02, 0], [0.02, 0.24]], 0.03, -0.445, 0.5, 0).rotation.y = -Math.PI / 2 }
    for (const y of [0.24, 0.36]) { kit.box(shop, wood2, 0.8, 0.015, 0.07, 0, y, -0.16); for (let i = 0; i < 9; i++) kit.disk(shop, ['#8a4b2f', '#3f7f6a', '#d9d2c0', '#3b5f8a'][i % 4], 0.022, 0.07, -0.36 + i * 0.09, y + 0.015, -0.16, 0.018, 8) }
    kit.box(shop, wood2, 0.42, 0.16, 0.12, -0.02, 0, 0.06); kit.sign(shop, 'APOTHEK', 0.09, 0, 0.53, 0.02, { bg: '#2f5f4a', ink: '#f7ecd0' })
    const candle = kit.live(shop, 0.14, 0.16, 0.06); kit.disk(candle, '#fffaf0', 0.014, 0.08); kit.ball(candle, kit.lit('#ffd35a'), 0.016, 0, 0.1, 0, 0.028); const glowing = kit.halo(candle, '#ffb85c', 0.7, 0, 0.11, 0, { strength: 0.8, always: true })
    const henrik = doll(kit, shop, '#3a3f5a', { hair: '#2b1d18', trousers: '#2b2430' }), pen = limb(kit, henrik, '#3a3f5a', -1), quill = kit.live(pen, -0.02, -0.18, 0.02); henrik.position.set(-0.06, 0, -0.06); henrik.scale.setScalar(0.62); kit.rod(quill, '#ffffff', [0, 0, 0], [0.02, 0.17, 0.02], 0.012); kit.disk(shop, '#d9d2c0', 0.035, 0.05, -0.14, 0.16, 0.07, 0.045, 10)
    const pages = Array.from({ length: 14 }, () => { const g = kit.live(shop); kit.box(g, '#fffaf0', 0.09, 0.006, 0.12); for (const k of [-1, 0, 1]) kit.box(g, '#8b8794', 0.065, 0.004, 0.012, 0, 0.004, k * 0.03); return g })
    const pile = Array.from({ length: 10 }, (_, i) => { const g = kit.live(shop, 0.66 + 0.012 * (i % 3 - 1), 0.02 + i * 0.045, 0.24); g.rotation.y = 0.2 * (dice(i, 3) - 0.5); kit.box(g, i % 2 ? '#d8b98a' : '#c9a574', 0.17, 0.04, 0.22); return g })
    const strollers = ['#7a4d8c', '#4f7a52', '#23212c'].map((c, i) => { const g = doll(kit, shop, c, { hat: i ? '#23212c' : undefined, tall: i === 2, skirt: i ? undefined : c, hair: '#8b8794' }); return g })
    const monger = doll(kit, shop, '#5f7f8c', { hat: '#f0e2bf', trousers: '#4b4438' }), cod = kit.live(shop), wrap = kit.live(cod); for (const s of [-1, 1]) limb(kit, monger, '#5f7f8c', s).rotation.x = -1.35; for (const k of [-1, 0, 1]) kit.box(wrap, '#8b8794', 0.13, 0.008, 0.01, -0.03, k * 0.03, 0.078 - Math.abs(k) * 0.006); kit.ball(cod, '#7f9a8a', 0.13, 0, 0, 0, 0.055, 0.045); const tail = kit.cone(cod, '#7f9a8a', 0.05, 0.09, -0.17, 0, 0, 6); tail.rotation.z = -Math.PI / 2; for (const s of [-1, 1]) { kit.ball(cod, '#ffffff', 0.018, 0.085, 0.02, s * 0.036); kit.ball(cod, '#17131c', 0.009, 0.093, 0.022, s * 0.05) }
    kit.lathe(wrap, '#fffaf0', [[0.03, -0.16], [0.075, -0.02], [0.085, 0.1], [0.07, 0.1], [0.06, 0]], 0, 0, 0, 12).rotation.z = -Math.PI / 2; wrap.children.at(-1)!.position.x = -0.02
    const applause = bubble(kit, shop, '#fffaf0', 'BRAVO!', 0.26)
    secret('catiline', shop, {
      seconds: 12.5,
      cues: [...[0.3, 0.65, 1].map((s): Cue => [s, () => sound.note(50, { voice: 'wood', vol: 0.15, dur: 0.1 })]), [1.6, () => sound.tune('57:1 60:1 64:2', { bpm: 130, voice: 'glass', vol: 0.09 })], ...pages.map((_, i): Cue => [2.3 + i * 0.2, () => sound.hiss({ from: 2200, to: 3200, dur: 0.1, vol: 0.05 })]), [5.4, () => sound.tune('60:.5 64:.5 67:1', { bpm: 200, voice: 'brass', vol: 0.07 })], ...[6.6, 7.4, 8.2].map((s): Cue => [s, () => sound.note(48, { voice: 'wood', vol: 0.13, dur: 0.15 })]), [9.3, () => sound.hiss({ from: 1800, to: 900, dur: 0.5, vol: 0.12 })], [10.6, () => { sound.tune('72:.5 76:.5 79:1', { bpm: 210, voice: 'glass' }); for (let i = 0; i < 6; i++) sound.hiss({ from: 2500, to: 1500, dur: 0.06, vol: 0.08, delay: 0.3 + i * 0.13 }) }]],
      play(t) {
        const night = hold(t, 1.4, 1.9, 11.6, 12.2); glowing.scale.setScalar(0.35 + 0.55 * night + 0.03 * Math.sin(t * 13) * night)
        henrik.rotation.y = 0; henrik.rotation.x = 0.16 * hold(t, 1.6, 2, 5, 5.3); pen.rotation.x = -1.2 + (t > 0 && t < 5 ? 0.25 * Math.sin(t * 19) : 0); quill.visible = t > 1.5 && t < 5.2
        pages.forEach((g, i) => { const k = part(t, 2.3 + i * 0.2, 3.1 + i * 0.2); g.visible = k > 0 && k < 1; g.position.set(lerp(-0.05, 0.66, k), 0.22 + 0.65 * hop(k, 0, 1), lerp(0.08, 0.24, k)); g.rotation.set(k * 5, k * 3, 0) })
        const sold = ramp(t, 9, 9.6); pile.forEach((g, i) => { const k = pop(part(t, 3 + i * 0.22, 3.3 + i * 0.22)); size(g, t > 0 && t > 3 + i * 0.22 ? k * (1 - (i > 1 ? part(sold, (9 - i) * 0.1, (9 - i) * 0.1 + 0.2) : ramp(t, 11.8, 12.2))) : 0) })
        strollers.forEach((g, i) => { const k = part(t, 5.6 + i * 0.8, 8.4 + i * 0.8), x = lerp(0.84, -0.84, k); g.visible = k > 0 && k < 1; g.position.set(x, 0.02 + 0.015 * Math.abs(Math.sin(t * 9 + i)), 0.41); g.rotation.set(-0.16, -Math.PI / 2, 0); g.scale.setScalar(0.6 * Math.min(1, k * 9, (1 - k) * 9) + 0.01) })
        const here = hold(t, 8.6, 9, 11.8, 12.2); show(monger, t > 0 ? here : 0, 0.62); monger.position.set(0.88, 0, 0.17); monger.rotation.y = -0.6
        const f = ramp(t, 9.7, 10.4); size(cod, t > 0 ? 1.15 * hold(t, 9, 9.3, 11.8, 12.2) : 0); cod.position.set(lerp(0.79, 0.66, f), lerp(0.24, 0.35, f) + 0.12 * hop(f, 0, 1), lerp(0.3, 0.24, f)); cod.rotation.set(0, 0, 1.4 * f + 0.12 * Math.sin(t * 16) * hold(t, 10.6, 10.8, 11.6, 11.8)); size(wrap, pop(part(t, 9.3, 9.7)))
        show(applause, pop(part(t, 10.6, 10.9)) * (1 - ramp(t, 11.7, 12)), 1); applause.position.set(0.72, 0.56, 0.24)
      },
      idle(t) { glowing.scale.setScalar(0.35 + 0.02 * Math.sin(t * 9)) },
      focus: 3.5 / FAR, look: [0.15, 0.5, 0.15], walk: [[0, 0, 24]], photo: 10.9,
    })

    // ---------- Flødevigen: good luck, all of you ----------
    const F = sites.flode, lab = kit.live(root, F.x, F.y, F.z)
    cottage(kit, lab, '#b8402f', -0.3, -0.1, { w: 0.36, d: 0.5, h: 0.28, roof: slate, turn: 0.2 }); cottage(kit, lab, white, 0.22, -0.16, { w: 0.28, d: 0.34, h: 0.22, roof: '#c4573d', turn: -0.1 }); kit.box(lab, '#a88560', 0.16, 0.04, 0.62, 0.02, -0.03, 0.62); for (const z of [0.6, 0.88]) for (const s of [-1, 1]) kit.rod(lab, '#7d5f44', [0.02 + s * 0.07, -0.35, z], [0.02 + s * 0.07, 0.04, z], 0.013)
    const captain = doll(kit, lab, '#23356b', { hat: '#17171c', hair: '#e8e6e0' }), tip = kit.live(captain, 0, 0.27, 0.16); captain.position.set(0.02, 0.01, 0.78); captain.scale.setScalar(0.62); for (const s of [-1, 1]) limb(kit, captain, '#23356b', s).rotation.x = -1.3; kit.disk(tip, '#8b98a8', 0.07, 0.13, 0, -0.06, 0, 0.09, 12); kit.disk(tip, '#9fdce8', 0.08, 0.01, 0, 0.055, 0)
    const SHOAL = 9, fry = Array.from({ length: 6 * SHOAL }, (_, i) => { const g = kit.live(lab); kit.ball(g, i % 3 ? '#e8f3f6' : '#ffd98a', 0.03, 0, 0, 0, 0.013, 0.012); kit.cone(g, '#cfe3ea', 0.012, 0.03, -0.04, 0, 0, 5).rotation.z = -Math.PI / 2; return { g, a: (dice(i, 1) - 0.5) * 2.3, r: 0.9 + 1.1 * dice(i, 2), s: 0.9 + Math.floor(i / SHOAL) * 0.4 + 0.3 * dice(i, 4) } })
    const pals = ['#f4f1ea', '#e8873a'].map((c, i) => { const g = doll(kit, lab, c, { hair: i ? '#e0b04a' : '#2b2024', trousers: '#4f7a52' }); g.scale.setScalar(0.6); for (const s of [-1, 1]) limb(kit, g, c, s).rotation.x = -1.3; return g }), net = kit.live(lab)
    for (let i = 0; i < 7; i++) { const a = (i / 6) * Math.PI; kit.ball(net, '#e8873a', 0.022, Math.cos(a) * 0.5, 0, Math.sin(a) * 0.42) } kit.tube(net, '#f0e2bf', Array.from({ length: 9 }, (_, i): [number, number, number] => { const a = (i / 8) * Math.PI; return [Math.cos(a) * 0.5, 0, Math.sin(a) * 0.42] }), 0.01)
    const ropes = [-1, 1].map((s) => { const g = kit.live(lab); kit.rod(g, '#f0e2bf', [0, 0, 0], [0, 0, 1], 0.008); return { g, s } })
    // A grown cod, upright: pale belly, a fan of a tail, and the beard on its chin.
    const grown = kit.live(lab); kit.ball(grown, '#a3875c', 0.12, 0, 0, 0, 0.2, 0.1); kit.ball(grown, '#e9e2c0', 0.09, 0, -0.05, 0.03, 0.135, 0.08); kit.cut(grown, '#8a7048', [[-0.11, -0.33], [0, -0.28], [0.11, -0.33], [0.035, -0.16], [-0.035, -0.16]], 0.02)
    for (const s of [-1, 1]) { kit.ball(grown, '#ffffff', 0.034, s * 0.058, 0.115, 0.066); kit.ball(grown, '#17131c', 0.017, s * 0.06, 0.115, 0.094) } kit.ball(grown, '#6a4038', 0.036, 0, 0.055, 0.094, 0.012, 0.014); for (const [u, v] of [[-0.08, 0.02], [0.085, 0.0], [0.03, 0.17], [-0.04, 0.165]]) kit.ball(grown, '#7a6240', 0.018, u, v, 0.06, 0.012, 0.012); kit.rod(grown, '#a3875c', [0, 0.035, 0.1], [0, -0.03, 0.12], 0.008); const fins = [-1, 1].map((s) => { const f = kit.live(grown, s * 0.1, -0.02, 0.03); kit.ball(f, '#8a7048', 0.05, s * 0.04, -0.01, 0, 0.026, 0.012); return f })
    const ours = bubble(kit, lab, '#ffffff', 'OURS?', 0.3), beach = new T.Vector3(0.68, -0.23, 0.74)
    secret('codbabies', lab, {
      seconds: 11,
      cues: [[0.4, () => sound.tune('60:.5 64:.5 67', { bpm: 180, voice: 'brass', vol: 0.07 })], ...[1, 1.7, 2.4].map((s, i): Cue => [s, () => { splash(spot(lab, 0.02, -0.15, 1.15), 12, 0.03); sound.tune(`${79 + i * 2}:.2 ${83 + i * 2}:.2 ${86 + i * 2}:.2`, { bpm: 220, voice: 'glass', vol: 0.07 }) }]), [5, () => sound.hiss({ from: 600, to: 900, dur: 1.4, vol: 0.1 })], [6.8, () => { splash(spot(lab, 0.68, -0.1, 0.9), 22, 0.04); sound.note(48, { voice: 'wood', vol: 0.2 }) }], [7.6, () => sound.tune('64:.5 69:1', { bpm: 160, voice: 'wood', vol: 0.15 })], [8.6, () => sound.tune('57:.5 56:.5 55:1.5', { bpm: 170, voice: 'brass', vol: 0.07 })]],
      play(t) {
        const pour = hold(t, 0.8, 1, 2.8, 3); tip.rotation.x = 1.3 * pour + 0.15 * Math.sin(t * 18) * pour; tip.position.y = 0.27 + 0.05 * pour
        captain.rotation.x = 0.12 * pour; captain.rotation.z = 0.1 * Math.sin(t * 9) * hold(t, 3, 3.3, 4.6, 4.9)
        fry.forEach(({ g, a, r, s }, i) => { const f = part(t, s, s + 0.3), k = part(t, s + 0.3, s + 3.6); g.visible = f > 0 && k < 1; const q = r * k ** 0.8; g.position.set(0.02 + Math.sin(a) * q * 1.2, f < 1 ? lerp(0.13, -0.19, f) : -0.175 + 0.02 * Math.sin(t * 9 + i), 1.05 + 0.12 * f + Math.cos(a) * q * 0.8); g.rotation.y = a - Math.PI / 2 + 0.4 * Math.sin(t * 11 + i); g.scale.setScalar((1 + 0.5 * k) * (1 - ramp(k, 0.8, 1)) + 0.01) })
        // Years later, the net comes in.
        const pull = ramp(t, 5, 6.7), there = hold(t, 4.4, 4.8, 9.8, 10.3); pals.forEach((g, i) => { show(g, t > 0 ? there : 0, 0.6); g.position.set(beach.x + (i ? 0.5 : -0.4), beach.y + 0.02, beach.z - 0.02 + 0.02 * Math.sin(t * 9 + i)); g.rotation.set(-0.2 * hold(t, 5, 5.2, 6.6, 6.8), i ? -0.5 : 0.5, 0) })
        size(net, t > 0 ? there * lerp(1.05, 0.75, pull) : 0); net.position.set(beach.x + 0.05, -0.14, lerp(1.25, 0.86, pull)); lab.updateWorldMatrix(true, false)
        ropes.forEach(({ g, s }, i) => { g.visible = t > 4.4 && t < 10.2; g.position.set(pals[i].position.x - s * 0.05, beach.y + 0.17, beach.z + 0.12); const end = new T.Vector3(net.position.x + s * 0.5 * net.scale.x, -0.14, net.position.z); g.scale.set(there, there, Math.max(0.01, g.position.distanceTo(end))); g.lookAt(lab.localToWorld(end)) })
        const jump = hop(t, 6.75, 7.3), shrug = hold(t, 8.5, 8.8, 9.3, 9.6); size(grown, t > 0 ? 0.95 * hold(t, 6.7, 6.95, 9.8, 10.2) : 0); grown.position.set(beach.x + 0.05, 0.09 + 0.3 * jump - 0.32 * ramp(t, 9.7, 10.2), 0.92); grown.rotation.set(0, 0.55, 0.12 * Math.sin(t * 9) * shrug); fins.forEach((f, i) => (f.rotation.z = (i ? 1 : -1) * (0.9 * shrug - 0.5 + 0.12 * Math.sin(t * 12))))
        show(ours, pop(part(t, 7.5, 7.8)) * (1 - ramp(t, 9.6, 9.9))); ours.position.set(beach.x + 0.5, 0.2, beach.z)
      },
      focus: 4.2 / FAR, look: [0.28, 0.1, 0.75], walk: [[0, 52, 30], [4.6, 52, 30], [6.2, 44, 25, 0.8], [11, 44, 25, 0.8]], photo: 9,
    })

    // ---------- the wreck of the Fredensborg ----------
    const [fx, fz] = at(58.452, 8.888), deep = kit.live(root, fx + 0.3, 0, fz + 0.9)
    const mooring = kit.group(deep, 1.2, 0, -0.2); kit.boat(mooring, 0.75, 0, { color: '#e8edf0', len: 0.8, turn: 0.4 }); kit.rod(mooring, '#59626b', [0.35, 0, 0.1], [0.35, 0.36, 0.1], 0.012); kit.box(mooring, '#ffffff', 0.16, 0.11, 0.012, 0.44, 0.24, 0.1); kit.box(mooring, '#1d5fae', 0.07, 0.111, 0.014, 0.49, 0.24, 0.1); kit.ball(mooring, '#e8873a', 0.05, 0.2, 0.01, 0.3)
    const diver = kit.live(deep, 1.2, 0, 0.35); kit.ball(diver, '#23212c', 0.075, 0, 0.07, 0); kit.box(diver, kit.glass('#bfe4f2', 0.8), 0.09, 0.05, 0.03, 0, 0.055, 0.065); kit.ball(diver, '#23212c', 0.11, 0, -0.06, -0.02, 0.07, 0.08); kit.disk(diver, '#e9b23b', 0.035, 0.12, 0, -0.04, -0.09)
    const ghost = kit.live(deep), pale = kit.glass('#dfeef5', 0.5), memory = ship(kit, ghost, '#dfeef5', '#ffffff', 1.9, 0.5); memory.traverse((o) => { if (o instanceof T.Mesh) o.material = pale })
    // One light for each of the 265 people.
    const flame = kit.lit('#ffdf9a'), rows = Array.from({ length: 12 }, (_, i) => { const g = kit.live(deep); for (let k = i; k < 265; k += 12) { const a = k * 2.39996, r = 0.105 * Math.sqrt(k); kit.ball(g, flame, 0.032, Math.cos(a) * r * 1.1, 0.28 * dice(k, 8), Math.sin(a) * r * 0.66) } return g })
    secret('fredensborg', deep, {
      seconds: 14, solo: true,
      cues: [[0.3, () => splash(spot(deep, 1.2, 0, 0.35), 12, 0.03)], [1.8, () => { sound.note(38, { voice: 'organ', dur: 5, vol: 0.09 }); sound.note(45, { voice: 'organ', dur: 5, vol: 0.06 }) }], [5, () => { sound.note(41, { voice: 'organ', dur: 7, vol: 0.09 }); sound.note(48, { voice: 'organ', dur: 7, vol: 0.06 }) }], ...[6, 7.4, 8.8, 10.2].map((s, i): Cue => [s, () => sound.note([65, 69, 72, 77][i], { voice: 'glass', dur: 2.6, vol: 0.07 })])],
      play(t) {
        diver.position.y = -0.25 * hold(t, 0.3, 1.2, 12.6, 13.4); diver.visible = diver.position.y > -0.2
        const rise = ramp(t, 1.6, 4), fade = ramp(t, 6, 8.4); size(ghost, t > 0 ? hold(t, 1.6, 2.4, 7.6, 8.4) : 0); ghost.position.set(-0.4, lerp(-1.4, 0.03, rise) - 1.6 * fade, -0.05); ghost.rotation.set(0.12 * Math.sin(t * 1.1), 0.25, 0.04 * Math.sin(t * 0.9)); pale.opacity = 0.5 * (1 - 0.5 * fade)
        rows.forEach((g, i) => { const k = ramp(t, 4.8 + i * 0.12, 9.5 + i * 0.12), up = ramp(t, 12, 13.6); g.visible = k > 0 && up < 1; g.position.set(-0.55, lerp(-0.4, 0.25, k) + 0.7 * up + 0.03 * Math.sin(t * 1.4 + i), 0.35); g.scale.setScalar(Math.max(0.01, (0.35 + 0.65 * k) * (1 - up))) })
      },
      idle(t) { diver.position.y = 0.012 * Math.sin(t * 2) },
      focus: 5.4 / FAR, look: [0.1, 0.6, 0.15], photo: 10.5,
    })

    // ---------- the rest of the summer ----------
    for (const [x, z, r, s] of [[2.2, 2.1, 0.32, 21], [3.4, 2.6, 0.22, 22], [6.4, 1.75, 0.28, 23], [11.4, 2.6, 0.3, 24], [-9.9, 3.4, 0.3, 25]]) if (height(x, z) < 0) skerry(kit, root, x, z, r, 0.12, s % 2 ? 0.5 : 0, s)
    if (height(2.2, 2.1) < 0) { cottage(kit, root, '#b8402f', 2.2, 2.08, { w: 0.2, d: 0.24, h: 0.14, y: 0.12, roof: slate, chimney: false }); kit.box(root, '#a88560', 0.06, 0.03, 0.26, 2.32, 0.05, 2.42) }
    const outing = ([[1.2, 4.1, 1.1, 0.7, 0.13, 0, '#c98a4a'], [4.9, 4.9, 1.8, 0.7, -0.1, 1, white], [11.2, 5.7, 1.1, 0.4, 0.11, 1, '#3b7ea1'], [8.5, 5, 0.9, 0.5, 0.16, 0, '#fffdf6'], [2.6, 7, 2.4, 0.7, -0.09, 2, '#fffdf6']] as [number, number, number, number, number, number, string][]).map(([x, z, a, b, v, kind, c]) => ({ g: kind === 2 ? ship(kit, root, c, '#ffffff', 1.5, 0.6) : kind ? sloop(kit, root, c, 0.75) : kit.boat(root, 0, 0, { len: 0.6, color: c }), x, z, a, b, v }))
    every((t) => outing.forEach(({ g, x, z, a, b, v }, i) => { const k = t * v + i; g.position.set(x + Math.cos(k) * a, 0.02, z + Math.sin(k) * b); g.rotation.y = Math.atan2(-Math.cos(k) * b * Math.sign(v), -Math.sin(k) * a * Math.sign(v)); g.rotation.x = 0.04 * Math.sin(t * 1.3 + i) }))
    const gulls = [0, 1, 2].map((i) => kit.gull(root, 0, 0, 0, 0.8))
    every((t) => gulls.forEach((g, i) => { const a = t * (0.22 + i * 0.04) + i * 2.1, [cx, cz] = ([[0.6, 2.2], [6.2, 3], [12, 3]] as P2[])[i]; g.position.set(cx + Math.cos(a) * 1.7, 1.7 + i * 0.2 + 0.1 * Math.sin(t + i), cz + Math.sin(a) * 1.1); g.rotation.y = -a - Math.PI / 2; g.flap(t * 5 + i) }))
    kit.cloud(root, -11, 5, -5.5, 0.9); kit.cloud(root, 9, 5.4, -6.5, 0.8)
  },
})
