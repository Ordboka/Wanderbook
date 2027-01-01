import * as T from 'three'
import { defineScene } from '@/core/types'
import { readBorder } from '@/engine/border'
import { TAU, dice, lerp, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import { readRelief, type ReliefData } from '@/engine/relief'
import { fairway, onRails } from '@/engine/lane'
import * as vehicles from '@/locations/norway/vehicles'
import border from './border.json'
import { jaeren } from './jaeren'
import place from './location'
import { V, sheep, trail } from './parts'
import data from './relief.json'
import { blasjo, helleren, jossing, lobster, moon, rig, tomato, utsira } from './shows'
import seaways from './seaways.json'

const R = 24, AWAY = 75, OVAL = 0.84

export default defineScene(place, {
  // Seen from an oil platform: the sea in front, the flat fields on the right, the fjords in the middle, and the mountains at the back. East-north-east is away from us.
  view: { yaw: 0, pitch: 43, distance: 49, target: [0.4, 0, 1.6], portrait: { yaw: 0, pitch: 54, distance: 66, target: [0.5, 0, 0.5] } },
  north: 360 - AWAY,
  sky: { day: ['#6fb0d6', '#e8f1ee'] },
  build(world) {
    const { kit, root, every, locate } = world
    kit.island(root, { r: R, squeeze: OVAL, turn: Math.PI / 2, top: kit.water('#256f97', '#7cc6d6'), soil: '#2c6d92', rock: '#69707c' })
    const look = { perKm: 0.24, rise: 1.15, rim: R - 0.05, squeeze: OVAL, turn: Math.PI / 2, center: [59.02, 6.12] as [number, number], bank: 0.1, away: AWAY, soft: 0 }, raw = readRelief(data as ReliefData, look)

    // ---------- the ground, with a little help ----------
    // On a map this small the two narrow fjords would close up, so they are opened with a chisel.
    const line = (p: [number, number][]) => p.map(([a, b]) => raw.at(a, b)), LYSE = line([[58.893, 6.0], [58.93, 6.1], [58.962, 6.165], [58.986, 6.2], [59.0, 6.35], [59.02, 6.45], [59.04, 6.55], [59.055, 6.64]]), JOSS = line([[58.285, 6.29], [58.3, 6.33], [58.31, 6.335]])
    const near = (p: P2[], x: number, z: number) => { let m = 9; for (let i = 1; i < p.length; i++) { const [a, b] = p[i - 1], [c, d] = p[i], u = c - a, v = d - b, k = Math.min(1, Math.max(0, ((x - a) * u + (z - b) * v) / (u * u + v * v))); m = Math.min(m, Math.hypot(x - a - u * k, z - b - v * k)) } return m }
    const LAKE: P2 = [-5.3, -11.4], BOWL = 0.98, FULL = 1.2, LOW = 0.58
    const HOUSES: P2 = [18.7, 0.7], ROCK: P2 = [14.6, 2.2], GLASS: P2 = [-5, 2.75], WORD: P2 = [17.5, 4.1], FARM: P2 = [8.1, 6.9], PITCH: P2 = [5.35, 7.3], BEACH: P2[] = [[3.4, 9.6], [4.5, 9.85], [5.6, 9.95]], AIR: P2 = [1.41, 7.55]
    const MILLS: [x: number, z: number, size: number][] = [[8.2, 5.35, 1], [8.95, 5.25, 0.9], [10.65, 5.35, 1], [11.1, 5.95, 0.85]] // on the first hills behind the fields, where the real ones stand
    const lawns: [P2, number, number][] = [[HOUSES, 1.5, 0.26], [ROCK, 1.15, 0.5], [GLASS, 0.95, 0.2], [WORD, 0.95, 0.2], [FARM, 1.2, 0.15], [[9.7, 7.05], 1.15, 0.15], [PITCH, 1.3, 0.14], [AIR, 0.85, 0.14]]
    const shape = (y: number, x: number, z: number) => {
      for (const [[a, b], r, h] of lawns) y = lerp(y, h, 1 - ramp(Math.hypot(x - a, z - b), r, r + 0.6))
      if (z > -9 && z < 4 && Math.abs(x - 1.5) < 4) y = Math.min(y, -0.3 + 6 * Math.max(0, near(LYSE, x, z) - 0.17)); if (x > 14) y = Math.min(y, -0.3 + 5 * Math.max(0, near(JOSS, x, z) - 0.12))
      if (z > 8 && x > 1 && x < 8) y = Math.max(y, 0.12 - 0.9 * Math.max(0, near(BEACH, x, z) - 0.42)); const u = x - LAKE[0], v = z - LAKE[1], d = Math.hypot(u / 1.25, v)
      if (d < 3 && Math.abs(u) < 3.4) {
        const front = ramp(v, BOWL - 0.1, BOWL + 0.15), rim = FULL + 0.2 + 0.25 * dice(Math.round(x * 3), Math.round(z * 3))
        const hills = lerp(Math.max(y, rim), y, ramp(d, BOWL * 1.5, BOWL * 2.4)), bowl = lerp(LOW - 0.15, hills, ramp(d, BOWL * 0.84, BOWL * 1.12) * (1 - ramp(v, 0.4, 0.65) * (1 - ramp(Math.abs(u), 1.2, 1.45)))), out = Math.max(0, Math.abs(u) - 1.35) // the lake goes right up to the dam
        const yard = v > BOWL + 1.05 ? Math.min(y, LOW - 0.2 + 0.3 * (v - BOWL - 1.05)) : LOW - 0.2; y = lerp(lerp(bowl, lerp(yard, hills, ramp(out, 0, 0.5)), front), y, ramp(d, 2.2, 3)) // and the valley below it is open towards us
      }
      return y
    }
    const land = readRelief(data as ReliefData, { ...look, shape }), { own: exact, draw } = readBorder(border, land, 0.5), { at, height } = land, spot = land.locate
    // The border has thousands of corners, so every spot is looked up only once.
    const known = new Map<number, boolean>(), lookUp = (x: number, z: number, step: number) => { const i = Math.round(x / step), j = Math.round(z / step), key = (i * 4096 + j) * 2 + (step > 0.3 ? 1 : 0); let v = known.get(key); if (v === undefined) known.set(key, (v = exact(i * step, j * step))); return v }
    // Far from the border the four corners of a big square agree, and that will do.
    const inside = (x: number, z: number) => { const a = Math.floor(x / 0.5) * 0.5, b = Math.floor(z / 0.5) * 0.5, n = [[a, b], [a + 0.5, b], [a, b + 0.5], [a + 0.5, b + 0.5]].filter(([u, v]) => lookUp(u, v, 0.5)).length; return n % 4 ? lookUp(x, z, 0.17) : n > 0 }
    const around = (x: number, z: number, r: number) => [0, 1, 2, 3, 4, 5, 6, 7].map((i): P2 => [x + r * Math.cos((i * TAU) / 8), z + r * Math.sin((i * TAU) / 8)])
    const fringe = (x: number, z: number) => { const far = around(x, z, 0.65).filter(([a, b]) => !lookUp(a, b, 0.5)); return far.length < 8 && far.filter(([a, b]) => height(a, b) > 0).length < 3 }
    // Shores that the border misses by a little are ours as well: a neighbour is dry ground on several sides.
    const claimed = (x: number, z: number) => (x > -9 && x < 10.5 && z > -3.5) || inside(x, z) || fringe(x, z) || near(BEACH, x, z) < 0.8 || lawns.some(([[a, b], r]) => Math.hypot(x - a, z - b) < r + 0.6)
    // On the inside of the border lie specks that the coarse border gives to nobody. A small patch with our land around it is ours.
    const CELL = 0.3, SIDE = 160, far = new Uint8Array(SIDE * SIDE), seen = new Uint8Array(SIDE * SIDE), mid = (i: number) => (i - SIDE / 2) * CELL, pale = (k: number) => { const x = mid(k % SIDE), z = mid(Math.floor(k / SIDE)); return land.out(x, z) < R + 0.8 && height(x, z) > 0 && !claimed(x, z) }
    for (let k = 0; k < SIDE * SIDE; k++) if (!seen[k]) { seen[k] = 1; if (!pale(k)) continue; const patch = [k]; for (let i = 0; i < patch.length; i++) for (const n of [patch[i] - 1, patch[i] + 1, patch[i] - SIDE, patch[i] + SIDE]) if (n >= 0 && n < SIDE * SIDE && !seen[n]) { seen[n] = 1; if (pale(n)) patch.push(n) }
      const small = patch.length < 30 && patch.some((c) => around(mid(c % SIDE), mid(Math.floor(c / SIDE)), 0.6).filter(([a, b]) => height(a, b) > 0 && claimed(a, b)).length > 4); if (!small) patch.forEach((c) => (far[c] = 1)) }
    const own = (x: number, z: number) => { if (claimed(x, z)) return true; const i = Math.floor(x / CELL), j = Math.floor(z / CELL); return [[i, j], [i + 1, j], [i, j + 1], [i + 1, j + 1]].every(([a, b]) => !far[(b + SIDE / 2) * SIDE + a + SIDE / 2]) }
    // Jæren is a patchwork, the south is bare grey rock, the mountains wear snow, and everywhere else is grass and heather.
    const plain = (x: number, z: number) => x > 2.6 && x < 11.2 && z > 4.6, patch = (x: number, z: number) => { const a = x * 0.94 + z * 0.34, b = z * 0.94 - x * 0.34, i = Math.floor(a / 0.62), j = Math.floor(b / 0.5 + 0.5 * dice(i, 1)); return ['#8cc05a', '#a5cd68', '#74ad4b', '#c9cf74', '#93c563', '#7fb653', '#b8a56a'][Math.floor(dice(i, j) * 7)] }
    land.build(kit, root, (m, steep, wobble, x, z) => {
      if (near(BEACH, x, z) < 0.62) return wobble > 0.5 ? '#f0dfb0' : '#e8d4a0'
      if (!own(x, z)) return wobble > 0.5 ? '#b9bfad' : '#b2b9a6'
      if (Math.hypot((x - LAKE[0]) / 1.25, z - LAKE[1]) < 1.02) return wobble > 0.5 ? '#aba292' : '#9f9686' // the bed of the lake, for when it is low
      if (!(Math.abs(x - LAKE[0]) < 1.7 && z > LAKE[1] + 0.7 && z < LAKE[1] + 3) && m + 170 * Math.sin(x * 1.7 + z) * Math.sin(z * 2.3 - x * 0.6) + 60 * wobble > 1130) return wobble > 0.5 ? '#f4f8fa' : '#e9f0f3'; if (steep > 2.2) return wobble > 0.5 ? '#868c8b' : '#7b8180'
      if (plain(x, z) && m < 170) return patch(x, z)
      if (x > 11.4 + wobble && z > -1.5 && m > 25) return ['#b3b6b6', '#a4a8a9', '#c0c2c1', '#9aa58c'][Math.floor(wobble * 4)]
      if (m > 950) return wobble > 0.5 ? '#a3a89a' : '#979d8c'; if (m > 600) return wobble > 0.5 ? '#97a083' : '#8a9678'
      return m > 300 ? (wobble > 0.5 ? '#83ab62' : '#78a05c') : wobble > 0.5 ? '#84b861' : '#79ad5a'
    }, 0.17)
    draw(kit, root, { inside: (x, z) => { const round = around(x, z, 0.8); return land.out(x, z) < R - 0.2 && round.every(([a, b]) => height(a, b) > 0.02) && round.filter(([a, b]) => !own(a, b)).length > 2 } }) // only where there is a neighbour, not along the shore
    locate(land.locate); world.beyond({ own, height })

    // ---------- villages, farms and forest ----------
    const doors = ([[58.97, 5.73, 1.15], [59.41, 5.27, 1.15], [59.02, 6.33, 1.1]] as const).map(([a, b, r]): [number, number, number] => [...at(a, b), r])
    const taken: [x: number, z: number, r: number][] = [...doors, ...lawns.map(([[a, b], r]): [number, number, number] => [a, b, r]), [LAKE[0], LAKE[1] + 0.5, 2.1], [HOUSES[0], HOUSES[1] - 0.5, 2.3], [PITCH[0], PITCH[1], 1.6], [9.85, 5.8, 0.6], [-4.1, 3.6, 0.5], ...BEACH.map(([a, b]): [number, number, number] => [a, b, 0.62]), ...MILLS.map(([a, b]): [number, number, number] => [a, b, 0.25]), [7.26, 9.75, 0.25], [14.14, 7.2, 0.25]]
    const free = (x: number, z: number, r: number) => taken.every(([a, b, c]) => Math.hypot(x - a, z - b) > c + r) && land.out(x, z) < R - 0.7
    const paint = ['#f7f4ec', '#f4efe2', '#c8553d', '#f7f4ec', '#e6c36a', '#f4efe2', '#8fb0c4'], roofs = ['#b5563c', '#6a5550', '#8a4c3a', '#5f6b78', '#c06a44']
    const RAIL = line([[58.932, 5.733], [58.91, 5.725], [58.852, 5.727], [58.8, 5.62], [58.735, 5.61], [58.68, 5.615], [58.614, 5.655], [58.56, 5.715], [58.535, 5.76], [58.515, 5.83], [58.49, 5.91], [58.452, 6.0]])
    const road = line([[58.936, 5.756], [58.87, 5.77], [58.82, 5.8], [58.765, 5.875], [58.68, 5.95], [58.6, 5.98], [58.52, 6.02], [58.47, 6.05]])
    const village = (lat: number, lon: number, n: number) => {
      const [x, z] = at(lat, lon)
      for (let i = 0, built = 0; i < 90 && built < n; i++) {
        const a = i * 2.4, d = 0.19 * Math.sqrt(i * 1.6), u = x + Math.cos(a) * d, v = z + Math.sin(a) * d
        if (!land.level(u, v, 0.24, 0.13) || height(u, v) > 0.5 || !own(u, v) || !free(u, v, 0.26) || near(RAIL, u, v) < 0.4 || near(road, u, v) < 0.42 || near(LYSE, u, v) < 0.6) continue
        const turn = 0.5 * (dice(i, n) - 0.5) + (dice(i, lat) > 0.6 ? Math.PI / 2 : 0), y = Math.max(...around(u, v, 0.2).map(([a, b]) => height(a, b))) + 0.01, base = kit.box(root, '#98948c', 0.3, 0.2, 0.35, u, y - 0.19, v); base.rotation.y = turn
        kit.house(root, paint[(i + built) % 7], u, v, { w: 0.27, d: 0.32, h: 0.24, y, turn, chimney: false, roof: roofs[Math.floor(dice(i, lon) * 5)] }); taken.push([u, v, 0.27]); built++
      }
    }
    for (const [a, b, n] of [[58.852, 5.74, 9], [58.88, 5.62, 5], [58.735, 5.64, 4], [58.765, 5.85, 5], [58.666, 5.63, 4], [58.614, 5.64, 4], [58.45, 6.0, 9], [58.458, 6.55, 3], [58.905, 6.07, 3], [59.06, 5.93, 4], [59.235, 6.18, 4], [59.35, 5.85, 2], [59.485, 6.25, 5], [59.49, 6.5, 3], [59.65, 6.35, 6], [59.48, 5.77, 4], [59.31, 5.3, 4], [59.17, 5.65, 2], [59.55, 5.95, 3], [58.67, 6.7, 3]] as const) village(a, b, n)
    const wood = (lat: number, lon: number, r: number, n: number, kind: (p: T.Object3D, x: number, z: number, h: number, y: number) => unknown = kit.spruce) => { const [x, z] = at(lat, lon); kit.forest(root, x, z, r, n, { height, kind, size: 0.35, seed: Math.round(lat * 100), skip: (u, v) => { const h = height(u, v), no = h < 0.12 || h > 0.8 || !own(u, v) || !land.level(u, v, 0.12, 0.22) || !free(u, v, 0.12) || near(RAIL, u, v) < 0.24 || near(road, u, v) < 0.24; if (!no) taken.push([u, v, 0.1]); return no } }) }
    for (const [a, b, r, n] of [[58.85, 6.0, 2.4, 46], [59.2, 6.3, 2.6, 50], [59.35, 6.1, 2.6, 50], [59.5, 6.0, 2.6, 46], [59.55, 5.75, 2, 26], [59.6, 6.4, 2.4, 30], [58.75, 6.3, 2.4, 30], [59.05, 6.05, 1.6, 26], [58.55, 6.3, 2, 14]] as const) wood(a, b, r, n)
    wood(58.72, 5.95, 2, 22, kit.tree); wood(59.1, 5.95, 1.6, 16, kit.tree)

    // ---------- the stories ----------
    const F = 38 / 49 * 0.6
    jaeren(world, { size: 0.6, F, fields: [FARM[0], 0.15, FARM[1]], pitch: [PITCH[0], 0.14, PITCH[1]], beach: [4.6, 10.45] })
    const [ux, uz] = at(59.305, 4.885), HELI = V(AIR[0], 0.14, AIR[1])
    utsira(world, [ux + 0.4, 0, uz - 0.2]); rig(world, [9.4, 0, 14.4], [HELI.x, HELI.y + 0.05, HELI.z]); helleren(world, [HOUSES[0], 0.24, HOUSES[1]]); blasjo(world, [LAKE[0], LOW, LAKE[1]], FULL, BOWL)
    moon(world, [ROCK[0], 0.5, ROCK[1]]); lobster(world, [-3.9, 0, 9.5]); tomato(world, [GLASS[0], 0.2, GLASS[1]]); jossing(world, [WORD[0], 0.2, WORD[1]])

    // ---------- things that stand about ----------
    const lighthouse = (x: number, z: number, y: number, h = 0.7) => { const g = kit.group(root, x, y - 0.05, z); kit.disk(g, '#ffffff', 0.12, h, 0, 0, 0, 0.09, 12); kit.disk(g, '#c8372d', 0.115, h * 0.2, 0, h * 0.4, 0, 0.105, 12); kit.disk(g, kit.glow('#ffe39a', '#fff1c9', 1.6), 0.08, 0.1, 0, h, 0, 0.08, 10); kit.cone(g, '#c8372d', 0.11, 0.1, 0, h + 0.1, 0, 10); kit.halo(g, '#ffd88a', 1.8, 0, h + 0.05, 0, { strength: 0.7 }) }
    const obre = spot(58.66, 5.565), eig = spot(58.435, 5.88); lighthouse(obre.x, obre.z - 0.1, obre.y); lighthouse(eig.x, eig.z, eig.y, 0.8)
    // The wind from the sea is used on the way past.
    const mills = MILLS.map(([a, b, s]) => { const v = V(a, height(a, b), b), g = kit.group(root, v.x, v.y - 0.04, v.z); g.scale.setScalar(s * 0.75); kit.disk(g, '#f7f9fa', 0.06, 1.4, 0, 0, 0, 0.035, 10); kit.box(g, '#f7f9fa', 0.08, 0.09, 0.2, 0, 1.36, 0.02); const r = kit.live(g, 0, 1.4, 0.14); kit.ball(r, '#ffffff', 0.05); for (let i = 0; i < 3; i++) { const b = kit.group(r); b.rotation.z = (i * TAU) / 3; kit.box(b, '#ffffff', 0.05, 0.62, 0.015, 0, 0.03, 0) } return r })
    // An airport at Sola: one runway, and a good place to wait for a helicopter.
    const strip = kit.group(root, HELI.x, HELI.y - 0.02, HELI.z); strip.rotation.y = 0.5; kit.box(strip, '#8a8f94', 1.3, 0.05, 0.2, 0.1, 0, 0.22); for (let i = 0; i < 6; i++) kit.box(strip, '#ffffff', 0.09, 0.055, 0.02, -0.4 + i * 0.2, 0, 0.22); kit.disk(strip, '#8a8f94', 0.24, 0.05, 0, 0, 0)
    kit.box(strip, '#dfe3e2', 0.5, 0.17, 0.2, 0.35, 0, -0.14)
    // The grey sea stones on the beach, and sheep that go where they like.
    const flock = Array.from({ length: 16 }, (_, i) => { const [a, b] = [[58.55, 5.85], [59.12, 5.8], [59.0, 6.02], [58.5, 6.15], [59.3, 6.25], [59.45, 5.6]][i % 6], [x, z] = at(a, b), u = x + 1.1 * (dice(i, 1) - 0.5), v = z + 1.1 * (dice(i, 2) - 0.5); return { u, v, i } }).filter(({ u, v }) => land.level(u, v, 0.12, 0.15) && free(u, v, 0.3) && taken.push([u, v, 0.05])).map(({ u, v, i }) => { const s = sheep(kit, root); s.scale.setScalar(0.6); s.position.set(u, height(u, v), v); s.rotation.y = i * 2.3; return { s, i, turn: i * 2.3 } })

    // ---------- the train along the coast ----------
    trail(kit, root, '#6d5c52', RAIL, 0.12, height, 0.05); const track = new T.CatmullRomCurve3(RAIL.map(([x, z]) => V(x, 0, z)), false, 'catmullrom', 0.5), LONG = track.getLength()
    const wagons = [0, 1, 2].map((i) => { return vehicles.railcar(kit, kit.live(root), 'sorlandet', { len: 0.38, h: 0.13, w: 0.13, y: 0.03, nose: (i - 1) as -1 | 0 | 1 }) }), p = V(), q = V()
    const onRail = (g: T.Object3D, d: number) => { const k = Math.min(1, Math.max(0, d / LONG)); track.getPointAt(k, p); track.getTangentAt(k, q); const y = height(p.x, p.z), y2 = height(p.x + q.x * 0.16, p.z + q.z * 0.16); g.position.set(p.x, Math.max(0, y) + 0.085, p.z); g.rotation.set(0, Math.atan2(-q.z, q.x), Math.atan2(Math.max(-0.05, Math.min(0.05, y2 - y)), 0.16), 'YXZ') }
    world.waters('fjord', { lane: fairway(seaways.fjord), size: 1.3, far: 1.4 }); world.waters('sorland', { lane: onRails([[{ long: LONG, at: (d) => { track.getPointAt(Math.min(1, d / LONG), p); return { x: p.x, y: Math.max(0, height(p.x, p.z)) + 0.085, z: p.z } } }, at(58.452, 6), at(58.932, 5.733)]], [[...at(58.47, 5.95), 'Egersund']]), size: 1.3, far: 1.4 })

    // ---------- on the water and in the air ----------
    const ferries = ([[59.0, 5.8, 59.05, 5.9], [59.05, 5.6, 59.065, 5.47], [59.31, 5.86, 59.27, 6.02], [59.27, 5.4, 59.2, 5.55]] as const).map(([a, b, c, d], i) => { const p = spot(a, b).setY(0), q = spot(c, d).setY(0), g = kit.live(root); kit.area(g, '#2f6f9e', [[-0.25, -0.09], [0.25, -0.09], [0.32, 0], [0.25, 0.09], [-0.25, 0.09], [-0.32, 0]], { h: 0.07, soft: false }); kit.box(g, '#ffffff', 0.3, 0.07, 0.15, 0, 0.07, 0); kit.box(g, '#ffffff', 0.1, 0.08, 0.12, 0, 0.14, 0); g.rotation.y = Math.atan2(-(q.z - p.z), q.x - p.x); return { g, p, q, i } })
    const smacks = ([[-7.5, 13, 0.7, '#c8372d'], [0.4, 17, 0.7, '#2f6f9e'], [14.2, 11, 0.7, '#c8372d'], [-15.8, 12.7, 0.4, '#2f6f9e']] as const).map(([x, z, r, color]) => ({ g: kit.boat(root, 0, 0, { len: 0.55, color }), x, z, r })); smacks.forEach(({ g }) => (g.name = 'at sea'))
    // A supply ship keeps the platform in potatoes.
    const supply = kit.live(root); supply.name = 'at sea'; // the finale needs the water to itself
    kit.area(supply, '#d8573c', [[-0.62, -0.15], [0.4, -0.15], [0.7, 0], [0.4, 0.15], [-0.62, 0.15]], { h: 0.15, soft: false }); kit.box(supply, '#ffffff', 0.26, 0.26, 0.24, 0.3, 0.14, 0); kit.box(supply, kit.window, 0.27, 0.06, 0.2, 0.3, 0.3, 0); for (const [x, c] of [[-0.45, '#3f6f9a'], [-0.22, '#f2c23a'], [0, '#5b7a4a']] as const) kit.box(supply, c, 0.18, 0.1, 0.2, x, 0.14, 0)
    const gulls = [0, 1, 2, 3, 4, 5].map((i) => kit.gull(root, 0, 3, 0, 0.75 + i * 0.05)), nests = [V(ux + 0.4, 0, uz), V(-3.9, 0, 9.5), V(12.4, 0.2, 14)]
    const clouds = ([[-14, 5, -9, 1.2], [9, 5.2, -11, 1.3], [16.5, 4.6, -5, 1]] as const).map(([x, y, z, s]) => ({ g: kit.cloud(root, x, y, z, s), x }))
    // At either end they turn round, and nobody meets anybody head on.
    const cars = ['#e2453a', '#f2c23a', '#3f8fbf'].map((c) => { const g = kit.car(root, c); g.scale.setScalar(0.4); return g }); trail(kit, root, '#8d8f90', road, 0.17, height, 0.045); const way = new T.CatmullRomCurve3(road.map(([x, z]) => V(x, 0, z)))
    every((t) => {
      const go = 0.5 - 0.5 * Math.cos(t * 0.075); wagons.forEach((g, i) => onRail(g, 0.6 + go * (LONG - 1.3) + (i - 1) * 0.39))
      cars.forEach((g, i) => { const k = (t * 0.017 + i / 3) % 2, f = k < 1 ? k : 2 - k, j = ((k + 0.5) % 2) - 0.5, back = ramp(j, 0.985, 1.015) + 1 - ramp(j, -0.015, 0.015), side = 0.045 * Math.cos(back * Math.PI); way.getPointAt(f, p); way.getTangentAt(f, q); const y = height(p.x, p.z), y2 = height(p.x + q.x * 0.14, p.z + q.z * 0.14); g.position.set(p.x - q.z * side, y + 0.055, p.z + q.x * side); g.rotation.set(0, Math.atan2(-q.z, q.x) + back * Math.PI, Math.atan2(y2 - y, 0.14) * Math.cos(back * Math.PI), 'YXZ') })
      mills.forEach((r, i) => (r.rotation.z = -t * (1.3 + i * 0.13) - i))
      ferries.forEach(({ g, p, q, i }) => g.position.lerpVectors(p, q, 0.5 - 0.5 * Math.cos(t * 0.2 + i * 1.3)))
      smacks.forEach(({ g, x, z, r }, i) => { const a = t * 0.13 + i * 2; g.position.set(x + Math.cos(a) * r * 1.6, 0.012 * Math.sin(t * 2 + i), z + Math.sin(a) * r); g.rotation.y = -a - Math.PI / 2 })
      { const a = t * 0.05 + 0.6; supply.position.set(10.6 + Math.cos(a) * 3.2, 0.01 * Math.sin(t * 1.3), 14.2 + Math.sin(a) * 1.9); supply.rotation.y = -Math.atan2(Math.cos(a) * 1.9, -Math.sin(a) * 3.2) }
      gulls.forEach((g, i) => { const n = nests[i % 3], a = t * 0.4 + i * 1.9, r = 1.1 + i * 0.2; g.position.set(n.x + Math.cos(a) * r, 2.1 + n.y * 1.6 + 0.12 * i + 0.1 * Math.sin(t + i), n.z + Math.sin(a) * r * 0.7); g.rotation.y = -a - Math.PI / 2; g.flap(t * 7 + i) })
      flock.forEach(({ s, i, turn }) => { s.rotation.y = turn + 0.5 * Math.sin(t * 0.21 + i * 2); s.rotation.z = -0.14 * Math.max(0, Math.sin(t * 0.7 + i)) })
      clouds.forEach(({ g, x }, i) => (g.position.x = x + 0.7 * Math.sin(t * 0.08 + i * 2)))
    })
  },
})
