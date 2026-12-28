import * as T from 'three'
import { defineScene } from '@/core/types'
import { readBorder } from '@/engine/border'
import { dice, hold, lerp, part, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import { readRelief, type ReliefData } from '@/engine/relief'
import border from './border.json'
import { outerCoast } from './coast'
import place from './location'
import { GRANITE, V, WASHED, WHITE, curve, doll, lay, regatta, sail, size, skerry, snekke, type Cue } from './parts'
import data from './relief.json'
import { amli, blindleia, hellesund, lista, loshavn, mandal, railbike, sirdal } from './shows'

const R = 26, AWAY = -36

export default defineScene(place, {
  // Seen from the sea in the south-east, on a summer afternoon: the whole coast lies in front, and the valleys run up behind it.
  view: { yaw: 0, pitch: 44, distance: 64, target: [-1.6, 0, 2.2], portrait: { yaw: 0, pitch: 54, distance: 80, target: [0, 0, 0] } },
  north: -AWAY,
  sky: { day: ['#4fa9e2', '#e6f4f4'] },
  build(world) {
    const { kit, root, sound, secret, every, locate } = world
    kit.island(root, { r: R, top: kit.water('#1f86c2', '#8fdcec'), soil: '#2478a6', rock: '#69707c' })
    const look = { perKm: 0.222, rise: 1.25, rim: R - 0.05, center: [58.71, 7.86] as [number, number], away: AWAY, bank: 0.1 }, raw = readRelief(data as ReliefData, look)
    // Level ground for the stories that need it.
    const lawns = ([[58.12, 6.76, 1.35, 0.14], [58.8, 8.44, 1.3, 0.3], [58.36, 6.72, 1.5, 0.26]] as const).map(([a, b, r, y]) => { const [x, z] = raw.at(a, b); return { x, z, r, y } })
    const land = readRelief(data as ReliefData, { ...look, shape: (y, x, z) => (y <= 0 ? y : lawns.reduce((v, l) => lerp(v, l.y, 1 - ramp(Math.hypot(x - l.x, z - l.z), l.r, l.r + 0.7)), y)) })
    const { at, height } = land, { own: inside, draw } = readBorder(border, land)
    // The border is drawn less finely than the coast, so between the two ends of the county every point and island is ours.
    const [w0] = at(58.2, 6.62), [e0, e1] = at(58.6, 8.95), [, north] = at(58.33, 7), own = (x: number, z: number) => inside(x, z) || (x > w0 && x < e0 && z > (x > 8 ? e1 : north))
    // Bare pink rock by the sea, oak and pine behind it, then heather, and stone and old snow in the far north.
    const shore = (x: number, z: number) => [0, 1, 2, 3, 4, 5].some((k) => height(x + 0.34 * Math.cos(k * 1.047), z + 0.34 * Math.sin(k * 1.047)) <= 0)
    land.build(kit, root, (m, steep, wobble, x, z) => {
      if (!own(x, z)) return m > 1150 ? '#ccd0cb' : wobble > 0.5 ? '#b9bda9' : '#b2b8a4'
      if (m < 90 && shore(x, z)) return wobble > 0.35 ? GRANITE : WASHED
      if (m > 1180 + wobble * 200) return '#f4f7f8'
      if (m > 930 + wobble * 90) return wobble > 0.5 ? '#a5a39a' : '#97988c'
      if (m > 620 + wobble * 120) return wobble > 0.6 ? '#a88f8e' : wobble > 0.3 ? '#939a6e' : '#9c9578' // heather
      if (steep > 1.7) return wobble > 0.5 ? '#8d9085' : '#7f9068'
      return m > 60 ? (wobble > 0.5 ? '#6fa355' : '#679a50') : wobble > 0.5 ? '#94c36c' : '#8abb64'
    }, 0.225)
    draw(kit, root, { inside: (x, z) => land.out(x, z) < R - 0.2 && [0, 1, 2, 3, 4, 5, 6, 7].some((i) => { const u = x + 0.6 * Math.cos(i * 0.785), v = z + 0.6 * Math.sin(i * 0.785); return height(u, v) > 0.1 && !own(u, v) }), lift: 0.07 })
    locate(land.locate); world.beyond({ own, height })

    // ---------- the frames of the stories ----------
    /** A place to build something: `[x, z]` units from the real spot, smaller, and turned. */
    const frame = (lat: number, lon: number, scale: number, turn = 0, [dx, dz]: P2 = [0, 0], y = 0) => { const [x, z] = at(lat, lon), g = kit.group(root, x + dx, y, z + dz); g.rotation.y = turn; g.scale.setScalar(scale); g.updateWorldMatrix(true, false); return g }
    const inner = (g: T.Object3D, x: number, z: number) => kit.group(g, -x, 0, -z)
    const CAPE = frame(57.982, 7.046, 0.5, 0, [0, 0.35]), UNDER = frame(58.035, 7.17, 0.5, 0.55, [0.1, 0.9]), POST = frame(58.21, 6.5, 0.5, 0, [-0.1, 0.9])
    const S = { sheep: frame(58.86, 6.86, 0.56), lista: frame(58.12, 6.76, 0.46, 0, [0, 0], 0.14), loshavn: frame(58.06, 6.85, 0.46, 0, [0.2, 1.1]), krag: frame(58.045, 7.85, 0.5, 0, [-0.5, 0.75]), amli: frame(58.8, 8.44, 0.55, 0, [0, 0], 0.3), mandal: frame(58.02, 7.47, 0.46, 0, [-0.2, 0.35]), blindleia: frame(58.2, 8.33, 0.52, 0, [0.1, 1]), rail: frame(58.36, 6.72, 0.48, 0, [0, 0], 0.26) }
    outerCoast(world, inner(CAPE, -7, 5.8), inner(UNDER, -1.5, 12), inner(POST, -1.7, 2.4), 0.55)
    const sheepBase = S.sheep; sirdal(world, sheepBase, (x, z) => { const p = sheepBase.localToWorld(V(x, 0, z)); return height(p.x, p.z) / 0.56 + 0.02 })
    lista(world, S.lista); loshavn(world, S.loshavn); hellesund(world, S.krag); amli(world, S.amli); mandal(world, S.mandal); blindleia(world, S.blindleia); railbike(world, S.rail)
    const taken: [x: number, z: number, r: number][] = [...Object.entries(S).map(([, g]): [number, number, number] => [g.position.x, g.position.z, 1.5]), [CAPE.position.x, CAPE.position.z, 1.3], [UNDER.position.x, UNDER.position.z - 0.4, 1], [S.mandal.position.x + 1.8, S.mandal.position.z - 0.55, 0.6], ...([[58.1467, 7.9956, 1.1], [59.1, 7.6, 1], [58.46, 8.77, 1]] as const).map(([a, b, r]): [number, number, number] => [...at(a, b), r])]

    // ---------- rivers and railways ----------
    const line = (pts: readonly (readonly [number, number])[]) => pts.map(([a, b]) => at(a, b)), river = kit.water('#3a8fb8', '#a6dcea')
    const OTRA = [[59.6, 7.42], [59.35, 7.4], [59.21, 7.53], [59.02, 7.56], [58.86, 7.75], [58.68, 7.79], [58.59, 7.8], [58.45, 7.86], [58.33, 7.93], [58.24, 7.97], [58.16, 8.02]] as const
    const water = [[OTRA, 0.13], [[[58.98, 7.0], [58.8, 6.79], [58.665, 6.72], [58.5, 6.66]], 0.12], [[[58.85, 7.3], [58.63, 7.42], [58.42, 7.53], [58.22, 7.5], [58.05, 7.47]], 0.1], [[[58.82, 7.1], [58.7, 7.02], [58.5, 7.0], [58.3, 6.95]], 0.09], [[[58.93, 8.27], [58.85, 8.4], [58.7, 8.58], [58.55, 8.68], [58.47, 8.74]], 0.12]] as const
    // Water never goes straight: a bend of its own between every two points.
    const bend = (pts: P2[]) => pts.flatMap(([x, z], i): P2[] => { const n = pts[i + 1]; if (!n) return [[x, z]]; const k = (i % 2 ? 1 : -1) * (0.1 + 0.08 * dice(i, pts.length)); return [[x, z], [(x + n[0]) / 2 - (n[1] - z) * k, (z + n[1]) / 2 + (n[0] - x) * k]] })
    const wet = water.map(([p, w]) => { const l = lay(bend(line(p)), height, 0.045, 4); l.ribbon(kit, root, river, w); return l })
    lay(line([[58.86, 7.75], [58.8, 7.79], [58.74, 7.8], [58.68, 7.79]]), height, 0.045, 4).ribbon(kit, root, river, 0.32) // Byglandsfjord
    lay(line([[58.67, 6.72], [58.56, 6.69], [58.47, 6.66]]), height, 0.045, 4).ribbon(kit, root, river, 0.26) // the lake of Sirdal
    const main = lay(line([[58.43, 6.62], [58.39, 6.85], [58.35, 7.0], [58.34, 7.22], [58.31, 7.42], [58.2, 7.6], [58.17, 7.82], [58.17, 7.98], [58.27, 8.02], [58.4, 8.16], [58.52, 8.36], [58.62, 8.6], [58.74, 8.8], [58.87, 9.03]]), height, 0.05, 5)
    main.ribbon(kit, root, '#a39a90', 0.17); main.ribbon(kit, root, '#5d6068', 0.06, 0.012)
    const old = lay(line([[58.27, 7.94], [58.33, 7.9], [58.42, 7.84], [58.5, 7.78], [58.6, 7.76], [58.67, 7.76]]), height, 0.05, 5)
    old.ribbon(kit, root, '#b0a596', 0.2); old.ribbon(kit, root, '#6d5a4c', 0.09, 0.012)
    const lines = [...wet, main, old].flatMap((l) => { const n = Math.ceil(l.long / 0.15); return Array.from({ length: n + 1 }, (_, i): P2 => { const p = l.at(i / n); return [p.x, p.z] }) })
    const near = (x: number, z: number, r: number) => taken.some(([a, b, c]) => Math.hypot(x - a, z - b) < c + r) || lines.some(([a, b]) => Math.hypot(a - x, b - z) < 0.2 + r)

    // Agder has more lakes than anybody has found names for. A few of them.
    for (let i = 0, n = 0; i < 400 && n < 16; i++) {
      const x = lerp(-13, 17, dice(i, 21)), z = lerp(-14, 11, dice(i, 22)), r = 0.3 + 0.26 * dice(i, 23), m = land.metres(x, z)
      if (!own(x, z) || m < 60 || m > 900 || !land.level(x, z, r, 0.13) || near(x, z, r + 0.15)) continue
      const y = Math.max(...[0, 1, 2, 3, 4, 5, 6, 7].map((k) => height(x + r * Math.cos(k * 0.785), z + r * Math.sin(k * 0.785)))), ring = (k: number): P2[] => Array.from({ length: 11 }, (_, j) => { const a = (j / 11) * 6.283, q = r * k * (0.7 + 0.45 * dice(j, i)); return [x + Math.cos(a) * q, z + Math.sin(a) * q * 0.8] })
      kit.area(root, '#7d9a62', ring(1.16), { y: y - 0.2, h: 0.215 }); kit.area(root, river, ring(1), { y: y - 0.2, h: 0.23 }); taken.push([x, z, r + 0.1]); n++
    }

    // The express to Stavanger: three carriages, and a great many tunnels it does not mention.
    const express = [0, 1, 2].map((i) => { const g = kit.live(root); kit.box(g, i === 1 ? '#c9ced4' : '#d8323c', 0.62, 0.2, 0.2, 0, 0.04, 0); kit.box(g, kit.window, 0.54, 0.07, 0.21, 0, 0.13, 0); kit.box(g, '#6b7078', 0.62, 0.03, 0.19, 0, 0.24, 0); g.scale.setScalar(0.62); return g })
    every((t) => { const u = (t * 0.011) % 2, back = u > 1, k = lerp(0.05, 0.97, back ? 2 - u : u); express.forEach((g, i) => { main.drive(g, k + (back ? 1 : -1) * i * 0.415 / main.long, back) }) })

    // ---------- the steam train to Setesdal ----------
    const train = kit.live(root), engine = kit.live(train), coaches = [0, 1].map(() => kit.live(train)), wheels = (g: T.Object3D, xs: number[], r: number) => { for (const x of xs) for (const s of [-1, 1]) kit.disk(g, '#8c2f2a', r, 0.03, x, r, s * 0.1 - 0.015, r, 12).rotation.x = Math.PI / 2 }
    const barrel = kit.disk(engine, '#23262e', 0.1, 0.42, -0.02, 0.2, 0, 0.1, 14); barrel.rotation.z = -Math.PI / 2; kit.box(engine, '#23262e', 0.6, 0.06, 0.24, 0.05, 0.07, 0); kit.box(engine, '#3f7a58', 0.2, 0.26, 0.26, -0.16, 0.12, 0); kit.box(engine, '#23262e', 0.26, 0.03, 0.31, -0.16, 0.38, 0); kit.disk(engine, '#23262e', 0.035, 0.16, 0.3, 0.28, 0, 0.055, 10); kit.ball(engine, '#e2b04a', 0.05, 0.12, 0.31, 0); kit.ball(engine, kit.glow('#ffe39a', '#fff1c9', 1.8), 0.035, 0.42, 0.22, 0); wheels(engine, [-0.1, 0.1, 0.28], 0.065)
    coaches.forEach((g, i) => { kit.box(g, i ? '#a8502c' : '#c07a38', 0.6, 0.2, 0.25, 0, 0.09, 0); kit.box(g, kit.window, 0.52, 0.08, 0.26, 0, 0.18, 0); kit.box(g, '#e6dfcc', 0.66, 0.04, 0.3, 0, 0.29, 0); wheels(g, [-0.2, 0.2], 0.05) })
    for (const g of [engine, ...coaches]) g.scale.setScalar(0.9)
    const HOME = 0.13, halt = old.at(HOME + 0.03), crew = kit.person(train, halt.x - 0.42, height(halt.x - 0.42, halt.z + 0.3), halt.z + 0.3, { coat: '#23356b', trousers: '#23262e', hair: '#d8d8d8', size: 0.75, turn: 0.4 }); kit.disk(crew.head, '#23262e', 0.09, 0.05, 0, 0.11, 0)
    kit.house(root, '#e2b45c', halt.x - 0.75, halt.z - 0.1, { w: 0.42, d: 0.6, h: 0.3, y: height(halt.x - 0.75, halt.z - 0.1) - 0.05, turn: 0.3, roof: '#54525c' }); taken.push([halt.x - 0.6, halt.z, 0.6])
    const puffs = Array.from({ length: 7 }, () => { const g = kit.live(train); kit.ball(g, '#ffffff', 0.11); return g }), fans = ['#e9b23b', '#d8573c', '#5b9a78'].map((c, i) => doll(kit, train, c, { hair: ['#d8d8d8', '#6d4630', '#e0b04a'][i] }))
    let where = HOME
    const roll = (u: number) => { where = u; [engine, ...coaches].forEach((g, i) => old.drive(g, u - (i ? 0.1 + i * 0.62 : 0) / old.long)) }
    const steam = (t: number, much: number) => puffs.forEach((g, i) => { const f = (t * 0.7 + i / 7) % 1, p = old.at(where + 0.02 - f * 0.05); size(g, much * (0.6 + 1.7 * f) * (1 - f * f)); g.position.set(p.x + 0.06 * f, p.y + 0.4 + 0.8 * f, p.z) }), pant = (from: number, n: number, gap: number): Cue[] => Array.from({ length: n }, (_, i) => [from + i * gap, () => sound.hiss({ from: 700, to: 300, dur: 0.16, vol: 0.12 })]), whistle = (dur: number) => { sound.glide(880, 940, { dur, vol: 0.08 }); sound.glide(1100, 1170, { dur, vol: 0.07 }) }
    const FAR = HOME + 1.9 / old.long
    secret('steam', train, {
      seconds: 12,
      cues: [[0.4, () => whistle(0.5)], ...pant(1.2, 12, 0.26), [5, () => sound.tune('60 57 53:2', { bpm: 120, voice: 'wood' })], ...[6.2, 6.6, 7].map((s): Cue => [s, () => sound.note(76, { voice: 'bell', vol: 0.09 })]), ...pant(7.8, 10, 0.28), [10.6, () => whistle(0.7)]],
      idle(t) { roll(HOME); steam(t, 0.45); fans.forEach((g) => (g.visible = false)) },
      play(t) {
        // Up the line; then it goes quiet, and rusty. Then some people with oil cans arrive.
        roll(t < 5 ? lerp(HOME, FAR, ramp(t, 0.8, 4.6)) : lerp(FAR, HOME, ramp(t, 7.6, 11.4)))
        steam(t, (1 - hold(t, 4.6, 5, 7, 7.5)) * (t > 0 ? 1 : 0.45)); const p = old.at(FAR)
        fans.forEach((g, i) => { size(g, t > 0 ? 0.72 * part(t, 5.2 + i * 0.2, 5.5 + i * 0.2) * (1 - ramp(t, 11.3, 11.8)) : 0); const k = ramp(t, 5.3 + i * 0.2, 6.2 + i * 0.2), x = p.x + lerp(1, 0.26 + 0.16 * ramp(t, 7.2, 7.6), k) + i * 0.05, z = p.z + 0.05 + i * 0.28; g.position.set(x, Math.max(height(x, z), p.y - 0.12) + 0.08 * Math.abs(Math.sin(t * 8 + i)) * hold(t, 7.6, 7.9, 11, 11.3), z); g.rotation.set(0.25 * Math.sin(t * 12 + i) * hold(t, 6, 6.2, 7, 7.3), -Math.PI / 2, 0) })
        if (t > 0) engine.rotation.z += 0.03 * Math.sin(t * 30) * hold(t, 7, 7.2, 7.8, 8); crew.armR.rotation.z = 2.5 * hold(t, 0.3, 0.6, 1.8, 2.2) + 2.5 * hold(t, 10.4, 10.7, 11.5, 11.9)
      },
      focus: 0.13, look: engine, photo: 6.8,
    })

    // ---------- towns, farms, forest ----------
    const paint = [WHITE, WHITE, '#f3dfa6', WHITE, '#d8937a', '#fdf6e6'], roofs = ['#c4573d', '#b9533b', '#54525c']
    const village = (lat: number, lon: number, n: number, white = false) => {
      const [x, z] = at(lat, lon)
      for (let i = 0, built = 0; i < 110 && built < n; i++) {
        const a = i * 2.4, d = 0.19 * Math.sqrt(i * 1.5), u = x + Math.cos(a) * d, v = z + Math.sin(a) * d
        if (!land.level(u, v, 0.17, 0.13) || near(u, v, 0.16) || land.out(u, v) > R - 0.6) continue
        kit.house(root, white ? WHITE : paint[(i + built) % 6], u, v, { w: 0.26, d: 0.32, h: 0.21, y: height(u, v) - 0.05, turn: 0.6 * (dice(i, n) - 0.5) + (dice(i, lat) > 0.6 ? Math.PI / 2 : 0), chimney: false, roof: roofs[Math.floor(dice(i, lon) * 3)] }); taken.push([u, v, 0.25]); built++
      }
    }
    for (const [lat, lon, n, w] of [[58.297, 6.66, 8, 1], [58.32, 6.96, 5], [58.095, 6.8, 7, 1], [58.13, 6.6, 3], [58.137, 7.07, 5], [58.085, 7.3, 4], [58.04, 7.45, 8, 1], [58.09, 7.77, 5], [58.14, 7.9, 6], [58.17, 8.1, 6], [58.27, 7.98, 6], [58.33, 8.23, 4], [58.25, 8.37, 8, 1], [58.34, 8.59, 8, 1], [58.43, 8.7, 6, 1], [58.52, 8.92, 4, 1], [58.62, 8.93, 6, 1], [58.72, 9.22, 7, 1], [58.78, 8.5, 3], [58.59, 7.8, 5], [58.665, 6.75, 4], [58.92, 6.93, 4], [59.21, 7.55, 4], [59.56, 7.38, 5], [58.62, 7.4, 3], [58.37, 7.55, 3], [58.87, 9.05, 3], [58.68, 7.82, 3], [58.96, 8.2, 2], [58.45, 8.35, 2]] as const) village(lat, lon, n, !!w)
    const wood = (lat: number, lon: number, r: number, n: number, pine = false) => { const [x, z] = at(lat, lon); kit.forest(root, x, z, r, n, { height, size: pine ? 0.34 : 0.4, kind: pine ? (p, a, b, h, y) => kit.tree(p, a, b, h, y, '#5f9450') : kit.spruce, seed: Math.round(lat * 100), skip: (u, v) => { const m = land.metres(u, v); return m < 25 || m > 640 || height(u, v) < 0.12 || !own(u, v) || near(u, v, 0.1) || land.out(u, v) > R - 0.5 } }) }
    for (const [lat, lon, r, n, p] of [[58.7, 8.5, 4.2, 120], [58.55, 8.15, 3.6, 90], [58.85, 8.75, 3, 60], [58.42, 7.7, 3, 60], [58.45, 7.3, 3.2, 60], [58.75, 8.05, 2.8, 50], [58.3, 8.25, 2.2, 34, 1], [58.22, 7.35, 2.4, 34, 1], [58.45, 8.55, 2.4, 40, 1], [58.62, 8.8, 2, 30, 1], [58.35, 7.15, 1.8, 24, 1], [58.98, 8.1, 2, 30], [58.22, 7.8, 1.8, 24, 1], [58.8, 7.72, 1.6, 20], [58.4, 6.9, 1.6, 18]] as const) wood(lat, lon, r, n, !!p)

    // ---------- the sea ----------
    // Skerries all along, as many as the map has room for.
    const COAST: P2[] = ([[58.13, 6.5], [58.03, 6.75], [58.0, 7.25], [58.0, 7.35], [58.03, 7.65], [58.08, 8.05], [58.12, 8.18], [58.29, 8.55], [58.36, 8.72], [58.42, 8.85], [58.52, 9.02], [58.6, 9.12], [58.68, 9.28]] as const).map(([a, b]) => at(a, b))
    const [kx, kz] = at(58.12, 8.0), route = curve([[kx + 0.3, kz + 1.4], [kx + 0.6, kz + 3], [kx + 1.4, kz + 5.5], [kx + 1.9, R - 2]]), fairway = route.getPoints(40) // the ferry's way out, kept clear
    COAST.forEach(([x, z], i) => { for (let k = 0; k < 3; k++) { const u = x + 1.1 * (dice(i, k) - 0.5) + 0.2, v = z + 0.55 + 0.5 * k + 0.4 * dice(k, i), r = 0.16 + 0.2 * dice(i, k + 5); if (height(u, v) > -0.05 || height(u, v - r) > -0.02 || taken.some(([a, b, c]) => Math.hypot(a - u, b - v) < c + r) || Math.hypot(u, v) > R - 1.5 || fairway.some((p) => Math.hypot(p.x - u, p.z - v) < r + 0.45)) continue; skerry(kit, root, u, v, r, 0.09 + 0.05 * dice(k, i), dice(i, k + 2) > 0.5 ? 0.5 : 0, i * 5 + k); if (r > 0.29) kit.house(root, k % 2 ? '#b8402f' : WHITE, u, v, { w: 0.17, d: 0.21, h: 0.13, y: 0.1, turn: i, chimney: false, roof: '#54525c' }) } })
    const LIGHTS = ([[58.4, 8.8], [58.05, 7.97]] as const).map(([a, b]) => at(a, b)); for (const [x, z] of LIGHTS) { const v = z + 1; skerry(kit, root, x + 0.3, v, 0.34, 0.12, 0, 7); const l = kit.group(root, x + 0.3, 0.1, v); kit.lathe(l, WHITE, [[0.1, 0], [0.07, 0.5], [0, 0.5]], 0, 0, 0, 12); kit.disk(l, '#d2322c', 0.085, 0.1, 0, 0.2, 0, 0.08, 12); kit.disk(l, kit.glow('#ffe39a', '#fff1c9', 2), 0.055, 0.09, 0, 0.5, 0, 0.055, 10); kit.cone(l, '#d2322c', 0.08, 0.08, 0, 0.59, 0, 12); kit.halo(l, '#ffe39a', 0.9, 0, 0.55, 0) }
    // Everybody has a boat. These go nowhere in particular, and come back for dinner.
    const fleet = ([[-13.6, 17.4, 1.5, 0.7, 0.13, '#b9783c', '#d8573c'], [-4.5, 17.6, 2.2, 0.8, -0.11, '#fffdf6', '#3b7ea1'], [3.2, 16.4, 1.6, 0.8, 0.14, '#a8622f', '#e9b23b'], [10.5, 14.2, 1.9, 0.9, -0.12, '#c58a4a', '#5b9a78'], [16.5, 11, 1.4, 1, 0.13, '#3f7f9f', '#8c4fa0'], [19.6, 6.4, 1, 1.2, -0.15, '#b9783c', '#e8402f']] as const).map(([x, z, a, b, v, wood, coat], i) => ({ ...snekke(kit, root, wood, coat, { len: 0.8, hat: i % 3 === 0 ? '#23356b' : '' }), x, z, a, b, v }))
    const sails = ([[-9, 21, 0.5], [7.5, 20.4, 2.1], [17, 15.4, 4]] as const).map(([x, z, s]) => { const g = kit.live(root), b = kit.boat(g, 0, 0, { color: '#ffffff', len: 0.85, cabin: '' }); b.userData.live = false; kit.rod(b, '#8a6a4a', [0.06, 0, 0], [0.06, 1.05, 0], 0.014); kit.cut(b, '#fffdf6', [[0.03, 0.15], [-0.4, 0.18], [0.03, 1]], 0.012); kit.cut(b, s > 3 ? '#e8546a' : '#fffdf6', [[0.09, 0.14], [0.42, 0.12], [0.09, 0.85]], 0.012); return { g, x, z, s } })
    // The ferry to Denmark leaves Kristiansand, disappears for a while, and is back.
    const ferry = kit.live(root); { const b = kit.boat(ferry, 0, 0, { color: WHITE, len: 1.9, cabin: '' }); b.userData.live = false; kit.box(b, WHITE, 1.25, 0.3, 0.46, -0.18, 0.26, 0); kit.box(b, kit.window, 1.15, 0.07, 0.475, -0.18, 0.4, 0); kit.box(b, '#1d3a72', 1.6, 0.05, 0.62, -0.16, 0.1, 0); kit.disk(b, '#d2322c', 0.1, 0.2, -0.45, 0.56, 0) }
    const gulls = [0, 1, 2].map((i) => kit.gull(root, 0, 0, 0, 0.8))
    const busy = () => !!regatta.root?.visible
    every((t) => {
      const away = busy()
      fleet.forEach(({ g, x, z, a, b, v, smoke }, i) => { const k = t * v * 1.6 + i; g.visible = !away; g.position.set(x + Math.cos(k) * a, 0.05 + 0.012 * Math.sin(t * 2 + i), z + Math.sin(k) * b); g.rotation.set(0.04 * Math.sin(t * 1.7 + i), Math.atan2(-Math.cos(k) * b * Math.sign(v), -Math.sin(k) * a * Math.sign(v)), 0); smoke(t * 1.6 + i * 0.3, 0.9) })
      sails.forEach(({ g, x, z, s }) => { const k = 1.6 * Math.sin(t * 0.07 + s); g.visible = !away; g.position.set(x + k, 0.05, z - k * 0.2); g.rotation.set(-0.14 - 0.04 * Math.sin(t + s), Math.cos(t * 0.07 + s) > 0 ? 0.2 : Math.PI + 0.2, 0) })
      const u = (t * 0.018 + 0.25) % 2, back = u > 1; ferry.visible = !away; sail(ferry, route, back ? 2 - u : u, back); ferry.position.y = 0.06; ferry.scale.setScalar(Math.max(0.01, 0.85 * Math.min(1, (back ? 2 - u : u) * 9, (1 - (back ? 2 - u : u)) * 9)))
      gulls.forEach((g, i) => { const [x, z] = ([[-10, 15], [4, 17], [15, 11]] as P2[])[i], a = t * (0.22 + 0.03 * i) + i * 2; g.position.set(x + Math.cos(a) * 1.8, 2 + 0.3 * i + 0.1 * Math.sin(t + i), z + Math.sin(a) * 1.3); g.rotation.y = -a - Math.PI / 2; g.flap(t * 5 + i) })
    })
    kit.cloud(root, -13, 6, -13, 1.2); kit.cloud(root, 13, 6.6, -12, 1.4); kit.cloud(root, 1, 7, -20, 1)
  },
})
