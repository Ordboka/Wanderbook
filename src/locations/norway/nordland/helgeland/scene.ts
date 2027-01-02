import { carries } from '@/core/voyage'
import * as T from 'three'
import { defineScene } from '@/core/types'
import { TAU, dice, lerp, part, ramp } from '@/engine/ease'
import type { P2, P3 } from '@/engine/kit'
import * as vehicles from '@/locations/norway/vehicles'
import { eagle } from '../bodo/parts'
import { reindeer } from '../../shared'
import { cave, ducks, sisters, torghatten } from './coast'
import { circle, mosjoen, svartisen, vault } from './inland'
import { dass, lovund, registers, skier } from './isles'
import { AWAY, LAKES, R, RAIL, RIVER, ROAD, ROW, SPOT, STREAM, at, drawn, height, icy, land, wide } from './land'
import place from './location'
import type { Tools } from './tools'
import { rails, strip, way } from './ways'
import * as ships from '../../ships'

export default defineScene(place, {
  // Seen from the open sea in the west-north-west: islands in front, the Seven Sisters in the middle, ice behind. North is to the left.
  view: { yaw: 4, pitch: 37, distance: 63, target: [-1.3, 0, 3.6], portrait: { yaw: 4, pitch: 50, distance: 74, target: [1, 0, 1] } },
  outside: {},
  north: 360 - AWAY,
  sky: { day: ['#4f9fd4', '#f6ecd6'], night: ['#0b1233', '#4a4c80'] },
  build(world) {
    const { kit, root, sound, sparks, every, night } = world
    const sea = kit.water('#1c6a96', '#62bccd')
    kit.island(root, { r: R, top: sea, soil: '#2c6d92', rock: '#69707c' })
    const pick = (c: string[], k: number) => c[Math.floor(k * c.length)]
    land.build(kit, root, (real, steep, w, x, z) => {
      // Where the ground has been made level for something, it is no longer a snowy top.
      const m = Math.min(real, (height(x, z) / 1.6) * 1000 + 130)
      if (icy(x, z) && m > 820) return steep > 2.6 ? '#bfe2ef' : pick(['#f4fafc', '#e6f4f9', '#fbfdfe'], w)
      if (m > 1150) return pick(['#dfe6e8', '#c6ced1', '#eef3f4'], w)
      if (steep > 1.7) return pick(['#7c827f', '#8a8f8e', '#70776f'], w)
      if (m > 720) return pick(['#99a07f', '#8f9684', '#a5a67c'], w)
      if (m > 330) return pick(['#86a35b', '#93a862', '#7d9a58'], w)
      return m < 60 && w > 0.86 ? '#c6cf74' : pick(['#74ab55', '#82b55c', '#6ba14f'], w)
    })

    const tools: Tools = {
      ...world,
      yard(ox, oz, x, z, size = 1) { const g = kit.group(root, x, 0, z); g.scale.setScalar(size); return kit.group(g, -ox, 0, -oz) },
      over: (p, x, y = 0, z = 0) => p.localToWorld(new T.Vector3(x, y, z)),
      seen(g, k, size = 1) { g.visible = k > 0.02; g.scale.setScalar(Math.max(0.01, k * size)) },
      mini(p, coat, { hat = '#6d4630', size = 1 } = {}) { const g = kit.live(p); g.scale.setScalar(size); kit.lathe(g, coat, [[0, 0], [0.12, 0], [0.12, 0.14], [0.08, 0.34], [0, 0.37]], 0, 0, 0, 10); kit.ball(g, '#f0c09a', 0.085, 0, 0.43, 0.01); kit.ball(g, hat, 0.09, 0, 0.465, -0.015, 0.07); return g },
      splash(v, n = 24, up = 2) { sound.hiss({ from: 1600, to: 300, dur: 0.5, vol: 0.16 }); sparks.burst(v, { n, colors: ['#ffffff', '#d4f5f2', '#8fdbe0'], up, speed: 1.1, spread: 0.2, size: 0.06 }) },
    }
    for (const show of [torghatten, ducks, cave, sisters, svartisen, circle, vault, mosjoen, lovund, dass, skier, registers]) show(tools)

    // ---------- Engabreen: one arm of the glacier, which flows down to the laboratory and almost to the sea ----------
    {
      const curve = new T.CatmullRomCurve3(([[-16.1, 1.3], [-16.35, 2.1], [-16.85, 2.9], [-17.1, 3.6], [-17.16, 4.4]] as P2[]).map(([x, z]) => new T.Vector3(x, 0, z))), n = 34, across = [-1, -0.6, -0.2, 0.2, 0.6, 1]
      const rows = Array.from({ length: n + 1 }, (_, i) => { const v = curve.getPointAt(i / n), d = curve.getTangentAt(i / n), w = lerp(0.6, 0.95, i / n), on = across.map((k): P2 => [v.x - d.z * k * w, v.z + d.x * k * w]); return { on, own: on.map(([x, z]) => drawn(x, z)) } })
      // Ice fills the hollows: every row is a low arch over the ground under it, and the rows follow each other smoothly down.
      const middle = rows.map(({ own }) => Math.max(...own.slice(1, 5)) + 0.1); for (let k = 0; k < 6; k++) for (let i = 1; i < n; i++) middle[i] = Math.max(middle[i], (middle[i - 1] + middle[i + 1]) / 2)
      const at3 = (i: number, k: number) => { const { on, own } = rows[i], edge = Math.abs(across[k]) > 0.9, crack = i % 5 === 2 && !edge && dice(i, k) > 0.25 ? 0.07 : 0; return [on[k][0], edge ? own[k] - 0.06 : Math.max(own[k] + 0.05, middle[i] - 0.14 * across[k] ** 2) - crack, on[k][1]] }
      const pos: number[] = [], col: number[] = [], c = new T.Color()
      for (let i = 0; i < n; i++) for (let k = 0; k < 5; k++) for (const f of [[at3(i, k), at3(i + 1, k), at3(i, k + 1)], [at3(i + 1, k), at3(i + 1, k + 1), at3(i, k + 1)]]) {
        c.set((i % 5 === 1 || i % 5 === 2) && dice(i, k + 7) > 0.45 ? '#b4e0f0' : ['#f4fafc', '#e3f3f9', '#d3ecf5'][Math.floor(dice(i, k) * 3)]); const up = (f[1][2] - f[0][2]) * (f[2][0] - f[0][0]) - (f[1][0] - f[0][0]) * (f[2][2] - f[0][2]) > 0
        for (const v of up ? f : [f[0], f[2], f[1]]) { pos.push(...v); col.push(c.r, c.g, c.b) }
      }
      kit.mesh(root, kit.colored(pos, col), '#ffffff')
    }
    // ---------- the Vefsna and the lakes ----------
    {
      const pos: number[] = [], ix: number[] = []
      RIVER.forEach(([x, z], i) => { const [a, b] = RIVER[Math.max(0, i - 1)], [c, d] = RIVER[Math.min(RIVER.length - 1, i + 1)], l = Math.hypot(c - a, d - b); for (const s of [-wide(i) - 0.18, wide(i) + 0.18]) pos.push(x - ((d - b) / l) * s, STREAM[i], z + ((c - a) / l) * s); if (i) { const k = i * 2; ix.push(k - 2, k - 1, k, k - 1, k + 1, k) } })
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.setAttribute('normal', new T.Float32BufferAttribute(pos.map((_, i) => +(i % 3 === 1)), 3)); kit.mesh(root, g, sea)
      for (const { line, y, wide: half } of LAKES) { const w = half + 0.18; line.slice(1).forEach((b, i) => kit.path(root, sea, [line[i], b], w * 2, { y })); for (const [x, z] of line) kit.disk(root, sea, w, 0.01, x, y - 0.01, z) }
    }

    // ---------- the railway ----------
    const track = way(RAIL, 0.13)
    // At both ends of the map it goes into the mountain.
    const inside = track.points.map(({ x, z }) => land.out(x, z) < R - 1.45), mouths = [inside.indexOf(true), inside.lastIndexOf(true)]
    rails(kit, root, { ...track, points: track.points.slice(mouths[0] - 2, mouths[1] + 3) })
    mouths.forEach((i, end) => {
      const { x, y, z, dx, dz } = track.points[i], g = kit.group(root, x, y - 0.03, z), arch = (w: number, h: number): [number, number][] => [[-w, 0], [w, 0], [w, h * 0.5], ...Array.from({ length: 9 }, (_, k): [number, number] => { const a = (k / 8) * Math.PI; return [Math.cos(a) * w, h * 0.5 + Math.sin(a) * h * 0.5] }), [-w, h * 0.5]]
      g.rotation.y = Math.atan2(end ? -dx : dx, end ? -dz : dz) // +z is out of the mountain
      kit.cut(g, '#8f8b86', arch(0.3, 0.56), 0.96, 0, 0, -0.42); kit.cut(g, '#17161c', arch(0.2, 0.42), 0.13)
      kit.hill(g, 0, -0.98, 0.92, 0.95, { colors: ['#82b55c', '#7d9a58', '#8a8f8e'], peak: 0.7, rough: 0.2, seed: 3 + end })
    })
    const ENTER = (mouths[0] - 4) * (track.len / (track.points.length - 1)), LEAVE = (mouths[1] + 4) * (track.len / (track.points.length - 1))
    const train = [0, 1, 2].map((i) => { const g = kit.live(root), size = { len: 0.58, h: 0.24, w: 0.2, y: 0.05 }; return i ? vehicles.railcar(kit, g, 'nordland', size) : vehicles.engine(kit, g, 'nordland', size) })
    vehicles.station(kit, root, 'nordland', 'MOSJØEN', [6.13, 0.16, -3.46], 0.04, 1.15)

    // ---------- villages, forest and several thousand islands ----------
    const taken: [x: number, z: number, r: number][] = [...Object.entries(SPOT).map(([id, [x, z]]): [number, number, number] => [x, z, { torghatten: 2.6, vega: 2.9, traena: 2.8, mosjoen: 2.75, mo: 3.3, circle: 2.7, bronnoysund: 2.1, sandnessjoen: 0, dass: 2.3 }[id] ?? 2]), ...ROW.map(([x, z]): [number, number, number] => [x, z, 1.15]), ...LAKES.flatMap(({ line, wide }) => line.map(([x, z]): [number, number, number] => [x, z, wide + 0.4])), [-11.1, -3.9, 1]]
    const road = way(ROAD, 0.09, { over: 0.02, rise: (x, z) => 0.34 * Math.sin(Math.PI * part(Math.hypot(x - 3.2, z - 5.05), 0, 1.4)) ** 0.8 * (z < 5.05 ? 1 : 0) }), lines = [...track.points, ...road.points, ...RIVER.map(([x, z], i) => ({ x, z, half: wide(i) }))] as { x: number; z: number; half?: number }[]
    const free = (x: number, z: number, r: number) => land.out(x, z) < R - 0.8 && taken.every(([a, b, d]) => Math.hypot(x - a, z - b) > d + r) && lines.every((v) => Math.hypot(v.x - x, v.z - z) > r + 0.14 + (v.half ?? 0))
    const paint = ['#f4efe2', '#c8553d', '#e6c36a', '#f4efe2', '#8fb0c4', '#d9b05a'], roofs = ['#565b63', '#6a5550', '#8a4c3a']
    const village = (x: number, z: number, n: number, room = 0.27) => {
      for (let i = 0, built = 0; i < 160 && built < n; i++) {
        const a = i * 2.4, d = 0.17 * Math.sqrt(i * 1.7), u = x + Math.cos(a) * d, v = z + Math.sin(a) * d, turn = 0.4 * (dice(i, n) - 0.5) + (dice(i, x) > 0.6 ? Math.PI / 2 : 0)
        const corners = [-0.17, 0, 0.17].flatMap((p) => [-0.17, 0, 0.17].map((q) => drawn(u + p, v + q))), low = Math.min(...corners), high = Math.max(...corners)
        if (low < 0.05 || high - low > 0.16 || !free(u, v, room)) continue
        // Level on a stone foundation, whatever the hill does.
        kit.box(root, '#8b8f92', 0.25, high - low + 0.1, 0.31, u, low - 0.08, v).rotation.y = turn
        kit.house(root, paint[(i + built) % 6], u, v, { w: 0.26, d: 0.32, h: 0.24, y: high + 0.01, turn, chimney: false, roof: roofs[i % 3] }); taken.push([u, v, room]); built++
      }
    }
    village(...SPOT.sandnessjoen, 11, 0.21); village(1.75, 3.45, 4)
    // Alstahaug, Herøy, Dønna, Nesna, Lurøy, Rødøy, Glomfjord, Korgen, Hemnes, Hattfjelldal, Trofors, Sømna, Berg, Velfjord …
    for (const [a, b, n] of [[65.89, 12.4, 3], [65.97, 12.28, 5], [66.12, 12.5, 6], [66.2, 13.02, 7], [66.41, 13.0, 4], [66.65, 13.1, 3], [66.81, 13.95, 5], [66.08, 13.82, 4], [66.22, 13.62, 4], [65.6, 13.99, 6], [65.53, 13.4, 4], [65.3, 12.2, 5], [65.42, 12.6, 4], [66.52, 12.85, 3], [66.33, 13.1, 3], [65.76, 12.6, 3], [66.42, 14.95, 2], [66.78, 13.6, 4], [65.95, 14.0, 2]] as const) village(...at(a, b), n)
    // The bridge to Sandnessjøen, which hangs in the air by its strings.
    {
      strip(kit, root, road, -0.075, 0.075, 0, '#8d8c8a', { bank: '#a7a29a', deck: 0.05 })
      const over = (k: number) => { const i = road.points.findIndex((v) => Math.hypot(v.x - 3.2, v.z - 5.05) > k * 1.4 && v.z < 5.05); return road.points[i] }
      for (const k of [0.3, 0.68]) {
        const v = over(k), on = (q: number, s: number, y: number): P3 => [v.x + v.dx * q - v.dz * s, y, v.z + v.dz * q + v.dx * s]
        for (const s of [-1, 1]) { kit.rod(root, '#dfe2de', on(0, s * 0.13, -0.15), on(0, 0, 1.15), 0.032); for (const q of [-0.32, -0.21, -0.1, 0.1, 0.21, 0.32]) { const u = over(k + q / 1.4); if (u) kit.rod(root, '#ffffff', on(0, 0, 1.08), [u.x - u.dz * s * 0.07, u.y, u.z + u.dx * s * 0.07], 0.007) } }
      }
    }
    const birch = (p: T.Object3D, x: number, z: number, h: number, y: number) => { const c = dice(x, z) > 0.5 ? '#6f9f4c' : '#93b757'; kit.rod(p, '#e6e0d4', [x, y, z], [x, y + 0.4 * h, z], 0.035 * h); kit.mesh(p, leaf, c, x, y + 0.62 * h, z).scale.setScalar(0.32 * h); kit.mesh(p, leaf, c, x + 0.15 * h, y + 0.48 * h, z).scale.setScalar(0.2 * h) }, leaf = new T.IcosahedronGeometry(1, 0)
    const wood = (lat: number, lon: number, r: number, n: number, kind = kit.spruce as typeof birch) => { const [x, z] = at(lat, lon); kit.forest(root, x, z, r, n, { height: (u, v) => drawn(u, v) - 0.02, kind, size: 0.34, seed: Math.round(lat * 100 + lon), skip: (u, v) => { const h = height(u, v); return h < 0.13 || h > 1.05 || !land.level(u, v, 0.15, 0.2) || !free(u, v, 0.12) } }) }
    for (const [a, b, r, n] of [[65.65, 13.35, 3, 80], [65.95, 13.3, 2.4, 45], [65.6, 13.9, 3, 70], [66.05, 13.8, 2.4, 50], [66.35, 14.5, 2.4, 40], [65.4, 13.3, 2.4, 50], [65.45, 12.7, 2, 34], [65.95, 14.1, 2, 30], [65.8, 13.0, 1.6, 22]] as const) wood(a, b, r, n)
    for (const [a, b, r, n] of [[66.25, 13.3, 2.6, 44], [66.5, 13.3, 2.6, 40], [66.1, 12.55, 1.6, 20], [66.75, 13.7, 2.4, 34], [66.45, 15.1, 3, 26], [65.75, 14.4, 3, 34], [66.1, 14.8, 3, 34], [65.95, 12.55, 1.6, 14], [65.3, 14.2, 3, 30], [66.6, 14.6, 2.4, 20]] as const) wood(a, b, r, n, birch)
    // Where boats go, there are no rocks: the coastal express passes outside Vega and in between Herøy and Lovund, the fishing boats keep to the fish.
    const edge = (x: number, z: number): P2 => { const k = (kit.land.reach - 0.5) / Math.hypot(x, z); return [x * k, z * k] }
    const lead = new T.CatmullRomCurve3(([edge(33, 11), [25, 10.4], [19, 11.6], [13, 11.3], [8.5, 12.1], [3.6, 11.5], [0.4, 10.75], [-2.4, 10.2], [-5.6, 11.1], [-9.2, 12], [-12.5, 13], [-17, 14], edge(-28, 17)] as P2[]).map(([x, z]) => new T.Vector3(x, 0, z)))
    const grounds = ([[5.5, 15.6, 1.3, 1], [1.5, 20.6, 1.5, 0.8], [14.4, 14.4, 1.1, 1.3], [-6.5, 14.4, 1, 0.8], [20.6, 14.4, 1, 0.8]] as const).map(([x, z, p, q]) => ({ c: [x, z], p, q })), farms: P2[] = [[1.3, 12.5], [-9.6, 16.4], [23, 7.7]]
    const lanes: [x: number, z: number, wide: number][] = [/* where the ducklings swim */ [20.2, 9.3, 0.8], ...lead.getSpacedPoints(160).map((v): [number, number, number] => [v.x, v.z, 0.55]), ...grounds.flatMap(({ c, p, q }) => Array.from({ length: 24 }, (_, i): [number, number, number] => [c[0] + Math.cos((i / 24) * TAU) * p, c[1] + Math.sin((i / 24) * TAU) * q, 0.4])), ...farms.flatMap(([x, z]) => [-0.6, 0, 0.6, 1.2].map((d): [number, number, number] => [x + d, z + 0.3, 0.75]))]

    // ---------- a line that only exists on maps ----------
    for (let i = 0; i <= 96; i++) {
      const on = (k: number) => at(66.56, lerp(10.9, 15.7, k / 96)), [x, z] = on(i), c = i % 2 ? '#e0442f' : '#ffffff', far = Math.hypot(x - SPOT.circle[0], z - SPOT.circle[1])
      if (land.out(x, z) > R - 0.5 || far < 2.75 || Math.hypot(x - SPOT.traena[0], z - SPOT.traena[1]) < 2.6 || lanes.some(([u, v, w]) => Math.hypot(u - x, v - z) < w)) continue
      const dash = Array.from({ length: 5 }, (_, k): P3 => { const [u, v] = on(i + (k - 2) * 0.11); return [u, Math.max(0, drawn(u, v)) + 0.03, v] })
      if (dash.every(([, y]) => y <= 0.05)) kit.ball(root, c, 0.075, x, 0.03, z); else kit.tube(root, c, dash, 0.045)
    }

    // Most of Helgeland's islands are knee-high. Each swarm belongs to a real one: Vega, Træna, Lovund, Herøy, Rødøy, Torget.
    let rocks = 0
    for (const [a, b, r, n] of [[65.72, 11.75, 3.6, 26], [66.45, 12.0, 4.2, 24], [66.32, 12.2, 3.2, 16], [65.96, 12.05, 3, 22], [66.62, 12.7, 3, 14], [65.5, 11.9, 3.2, 18], [66.12, 11.9, 3, 12], [65.86, 11.95, 2, 10]] as const) {
      const [x0, z0] = at(a, b)
      for (let i = 0; i < n; i++) {
        const q = dice(i, a * 7) * TAU, d = Math.sqrt(dice(i, b * 9)) * r, x = x0 + Math.cos(q) * d, z = z0 + Math.sin(q) * d, s = 0.15 + 0.24 * dice(i, a) ** 2, pool = s * 1.7
        if (!free(x, z, pool + 0.05) || !lanes.every(([u, v, w]) => Math.hypot(u - x, v - z) > w + s) || Array.from({ length: 12 }, (_, k) => height(x + pool * Math.cos(k * 0.524), z + pool * Math.sin(k * 0.524))).some((y) => y > -0.1)) continue
        taken.push([x, z, pool]); kit.disk(root, '#4fb0b4', pool, 0.016, x, 0, z, pool, 14); kit.ball(root, '#8a8c90', s, x, 0.02, z, 0.11, s * 0.8); kit.ball(root, '#93b562', s * 0.8, x, 0.06, z, 0.09, s * 0.62)
        if (s > 0.27 && rocks++ % 2 === 0) kit.house(root, rocks % 4 === 1 ? '#c8553d' : '#f1ead8', x, z, { w: 0.18, d: 0.22, h: 0.16, y: 0.13, turn: dice(i, 2), roof: '#4c5058', chimney: false })
      }
    }
    // Salmon, by the hundred thousand, in rings.
    for (const [x, z] of farms) { for (let i = 0; i < 6; i++) { const u = x + (i % 3) * 0.6, v = z + Math.floor(i / 3) * 0.6; kit.disk(root, '#2f86a3', 0.23, 0.012, u, 0.008, v); kit.ring(root, '#dfe6e8', 0.24, 0.02, u, 0.05, v).rotation.x = Math.PI / 2 } kit.box(root, '#e4573d', 0.24, 0.2, 0.22, x - 0.55, 0, z + 0.3) }

    // ---------- life in general ----------
    const ship = carries(kit.live(root), 'coast'); ships.liner(kit, ship, 'hurtigruten', 2.6); ship.scale.setScalar(0.46)
    const boats = ['#e4573d', '#ffffff', '#2f7a6a', '#f2c230', '#2f6fb0'].map((c) => kit.boat(root, 0, 0, { color: c, len: 0.6 }))
    const soar = eagle(kit, root, 0.7), gulls = [0, 1, 2, 3].map((i) => kit.gull(root, 0, 0, 0, 0.95 - i * 0.08)), herd = [0, 1, 2, 3].map((i) => reindeer(kit, root, 0, 0, 0, { size: i === 3 ? 0.42 : 0.6 })), feed = at(66.28, 15.15)
    const mist = [kit.cloud(root, -8, 5.2, -7, 1.2), kit.cloud(root, 14, 5.6, -12, 1.4), kit.cloud(root, 25, 5, -4, 1)], home = mist.map((m) => m.position.x), spot = new T.Vector3(), dir = new T.Vector3()
    every((t) => {
      const go = (t * 0.0065) % 1; lead.getPointAt(go, spot); lead.getTangentAt(go, dir); ship.position.set(spot.x, 0.03 + 0.015 * Math.sin(t * 1.6), spot.z); ship.rotation.y = Math.atan2(-dir.z, dir.x); ship.scale.setScalar(0.46 * Math.min(1, go * 60, (1 - go) * 60) + 0.01)
      train.forEach((g, i) => { const far = ENTER + ((t * 0.55) % (LEAVE - ENTER + 9)) - i * 0.62; g.visible = far > ENTER && far < LEAVE; if (g.visible) track.at(far, g) })
      boats.forEach((g, i) => { const a = t * 0.09 + i * 1.9, { c, p, q } = grounds[i]; g.position.set(c[0] + Math.cos(a) * p, 0.05 + 0.015 * Math.sin(t * 2 + i), c[1] + Math.sin(a) * q); g.rotation.y = -Math.atan2(Math.cos(a) * q, -Math.sin(a) * p) })
      { const a = t * 0.32; soar.position.set(12 + Math.cos(a) * 2.2, 3.4 + 0.2 * Math.sin(t * 0.7), 6.5 + Math.sin(a) * 1.6); soar.rotation.set(-0.22, -a - Math.PI / 2, 0, 'YXZ'); soar.flap(-0.12 + 0.4 * Math.sin(t * 6) * Math.max(0, Math.sin(t * 0.6))) }
      gulls.forEach((g, i) => { const a = t * 0.4 + i * 1.6; g.visible = night() < 0.5; g.position.set(2.5 + Math.cos(a) * 1.8, 1.5 + 0.25 * i, 15.5 + Math.sin(a) * 1.4); g.rotation.y = -a - Math.PI / 2; g.flap(t * 8 + i) })
      herd.forEach((g, i) => { const x = feed[0] + i * 0.42 - 0.6 + 0.35 * Math.sin(t * 0.12 + i), z = feed[1] + 0.3 * (i % 2) + 0.2 * Math.cos(t * 0.1 + i); g.position.set(x, height(x, z), z); g.rotation.y = Math.PI * ramp(-Math.cos(t * 0.12 + i), -0.3, 0.3); g.head.rotation.z = -0.7 * Math.max(0, Math.sin(t * 0.5 + i * 1.7)); g.trot(t * 3 + i, 0.18) })
      mist.forEach((m, i) => (m.position.x = home[i] + Math.sin(t * 0.06 + i * 2)))
    })
  },
})
