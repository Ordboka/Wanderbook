import * as T from 'three'
import { defineScene } from '@/core/types'
import { TAU, dice, lerp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import * as vehicles from '@/locations/norway/vehicles'
import { eagle } from '../bodo/parts'
import { reindeer } from '../../shared'
import { cave, ducks, sisters, torghatten } from './coast'
import { circle, mosjoen, svartisen, vault } from './inland'
import { dass, lovund, registers, skier } from './isles'
import { AWAY, R, RAIL, ROW, SPOT, at, height, icy, lake, land } from './land'
import { coaster } from './models'
import place from './location'
import type { Tools } from './tools'

export default defineScene(place, {
  // Seen from the open sea in the west-north-west: islands in front, the Seven Sisters in the middle, ice behind. North is to the left.
  view: { yaw: 4, pitch: 37, distance: 63, target: [-1.3, 0, 3.6], portrait: { yaw: 4, pitch: 50, distance: 74, target: [1, 0, 1] } },
  outside: {},
  north: 360 - AWAY,
  sky: { day: ['#4f9fd4', '#f6ecd6'], night: ['#0b1233', '#4a4c80'] },
  build(world) {
    const { kit, root, sound, sparks, every, night } = world
    kit.island(root, { r: R, top: kit.water('#1c6a96', '#62bccd'), soil: '#2c6d92', rock: '#69707c' })
    const pick = (c: string[], k: number) => c[Math.floor(k * c.length)]
    land.build(kit, root, (m, steep, w, x, z) => {
      if (lake(x, z, m)) return '#3a8fb0'
      if (icy(x, z) && m > 820) return steep > 2.6 ? '#bfe2ef' : pick(['#f4fafc', '#e6f4f9', '#fbfdfe'], w)
      if (m > 1150) return pick(['#dfe6e8', '#a3a9aa', '#eef3f4'], w)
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

    // ---------- Engabreen: one blue arm of the glacier, almost down to the sea ----------
    {
      const arm: P2[] = ([[66.635, 13.78], [66.655, 13.79], [66.672, 13.77], [66.686, 13.745], [66.695, 13.72]] as const).map(([a, b]) => at(a, b)), curve = new T.CatmullRomCurve3(arm.map(([x, z]) => new T.Vector3(x, 0, z))), n = 18
      const pos: number[] = [], col: number[] = [], c = new T.Color(), tops = Array.from({ length: n + 1 }, (_, i) => { const v = curve.getPoint(i / n); return Math.max(0.1, height(v.x, v.z)) })
      const on = (i: number, k: number) => { const v = curve.getPoint(i / n), d = curve.getTangent(i / n), w = lerp(0.62, 0.3, i / n); return [v.x - d.z * k * w, Math.max(height(v.x - d.z * k * w, v.z + d.x * k * w) - 0.02, tops[i] + 0.12 * (1 - k * k)) + 0.05 * dice(i, k * 3), v.z + d.x * k * w] }
      for (let i = 0; i < n; i++) for (let k = -1; k < 1; k += 0.5) { const q = [on(i, k), on(i + 1, k), on(i, k + 0.5), on(i + 1, k + 0.5)]; for (const f of [[0, 2, 1], [2, 3, 1]]) { const [A, B, C] = f.map((j) => q[j]), t = (B[2] - A[2]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[2] - A[2]) > 0 ? f : [f[0], f[2], f[1]]; c.set(i % 4 === 3 ? '#7fc4e2' : i % 2 ? '#c6e8f4' : '#e6f5fa'); for (const j of t) { pos.push(...q[j]); col.push(c.r, c.g, c.b) } } }
      kit.mesh(root, kit.colored(pos, col), '#ffffff')
    }

    // ---------- a line that only exists on maps ----------
    for (let i = 0; i <= 96; i++) {
      const [x, z] = at(66.56, lerp(10.9, 15.7, i / 96)), y = height(x, z); if (land.out(x, z) > R - 0.3 || Math.hypot(x - SPOT.circle[0], z - SPOT.circle[1]) < 2.5) continue
      if (y <= 0.02) { if (i % 2) kit.ball(root, '#e0442f', 0.075, x, 0.03, z); else kit.ball(root, '#ffffff', 0.075, x, 0.03, z) } else if (i % 2) { const b = kit.box(root, i % 4 === 1 ? '#e0442f' : '#ffffff', 0.09, 0.07, 0.3, x, y, z); b.rotation.y = 0.48 }
    }

    // ---------- the railway ----------
    const curve = new T.CatmullRomCurve3(RAIL.map(([x, z]) => new T.Vector3(x, 0, z))), LONG = curve.getLength(), N = 260
    const line = Array.from({ length: N + 1 }, (_, i) => { const v = curve.getPointAt(i / N); return v.setY(Math.max(0.12, height(v.x, v.z), height(v.x + 0.12, v.z), height(v.x - 0.12, v.z), height(v.x, v.z + 0.12), height(v.x, v.z - 0.12)) + 0.02) })
    for (let k = 0; k < 2; k++) line.forEach((v, i) => { if (i && i < N) v.y = Math.max(v.y, (line[i - 1].y + line[i + 1].y) / 2) })
    {
      const pos: number[] = [], ix: number[] = [], d = new T.Vector3()
      line.forEach((v, i) => { d.subVectors(line[Math.min(N, i + 1)], line[Math.max(0, i - 1)]).setY(0).normalize(); for (const s of [-0.09, 0.09]) pos.push(v.x - d.z * s, v.y, v.z + d.x * s); if (i < N && land.out(v.x, v.z) < R - 0.1) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2) } })
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); kit.mesh(root, g, '#6b5847').userData.way = { curve, width: 0.2 }
    }
    const onRail = (k: number, out: T.Vector3) => { const f = Math.min(N - 0.001, Math.max(0, k * N)), i = Math.floor(f); return out.lerpVectors(line[i], line[i + 1], f - i) }
    const train = [0, 1, 2].map((i) => { const g = kit.live(root), size = { len: 0.58, h: 0.24, w: 0.22, y: 0.03 }; return i ? vehicles.railcar(kit, g, 'nordland', size) : vehicles.engine(kit, g, 'nordland', size) })

    // ---------- villages, forest and several thousand islands ----------
    const taken: [x: number, z: number, r: number][] = [...Object.entries(SPOT).map(([id, [x, z]]): [number, number, number] => [x, z, { torghatten: 2.6, vega: 2.9, traena: 2.8, mosjoen: 2.6, mo: 3.3, circle: 2.7, bronnoysund: 1.5, sandnessjoen: 0 }[id] ?? 2]), ...ROW.map(([x, z]): [number, number, number] => [x, z, 0.75]), ...[2.3, 2.8, 3.3, 3.8, 4.3].map((x): [number, number, number] => [x, 4.3, 0.28])]
    const free = (x: number, z: number, r: number) => land.out(x, z) < R - 0.8 && taken.every(([a, b, d]) => Math.hypot(x - a, z - b) > d + r) && line.every((v) => Math.hypot(v.x - x, v.z - z) > r + 0.15)
    const paint = ['#f4efe2', '#c8553d', '#e6c36a', '#f4efe2', '#8fb0c4', '#d9b05a'], roofs = ['#565b63', '#6a5550', '#8a4c3a']
    const village = (lat: number, lon: number, n: number, wide = 1) => {
      const [x, z] = at(lat, lon)
      for (let i = 0, built = 0; i < 110 && built < n; i++) {
        const a = i * 2.4, d = 0.17 * wide * Math.sqrt(i * 1.7), u = x + Math.cos(a) * d, v = z + Math.sin(a) * d
        if (!land.level(u, v, 0.19, 0.13) || !free(u, v, 0.2)) continue
        kit.box(root, '#8b8f92', 0.27, 0.42, 0.27, u, height(u, v) - 0.44, v)
        kit.house(root, paint[(i + built) % 6], u, v, { w: 0.28, d: 0.34, h: 0.25, y: Math.max(0.05, Math.min(height(u, v), ...[-0.16, 0.16].flatMap((a) => [height(u + a, v - 0.16), height(u + a, v + 0.16)])) - 0.02), turn: 0.4 * (dice(i, n) - 0.5) + (dice(i, lat) > 0.6 ? Math.PI / 2 : 0), chimney: false, roof: roofs[i % 3] }); taken.push([u, v, 0.18]); built++
      }
    }
    // Sandnessjøen, Alstahaug, Herøy, Dønna, Nesna, Lurøy, Rødøy, Glomfjord, Korgen, Hemnes, Leirfjord, Hattfjelldal, Trofors, Sømna, Berg, Velfjord …
    for (const [a, b, n] of [[66.02, 12.62, 14], [65.89, 12.4, 3], [65.97, 12.28, 6], [66.12, 12.5, 6], [66.2, 13.02, 8], [66.41, 13.0, 4], [66.65, 13.1, 3], [66.81, 13.95, 6], [66.08, 13.82, 5], [66.22, 13.62, 5], [66.06, 12.95, 4], [65.6, 13.99, 6], [65.53, 13.4, 4], [65.3, 12.2, 5], [65.42, 12.6, 4], [66.52, 12.85, 3], [66.33, 13.1, 3], [65.76, 12.6, 3], [66.42, 14.95, 2], [66.78, 13.6, 4], [66.08, 12.75, 3], [65.95, 14.0, 2]] as const) village(a, b, n)
    // The bridge to Sandnessjøen, which hangs in the air by its strings.
    {
      const g = kit.group(root, 3.3, 0, 4.3), long = 1.9 // across the sound, just north of the town
      kit.box(g, '#e4e6e2', long, 0.05, 0.16, 0, 0.42, 0); for (const s of [-1, 1]) { kit.rod(g, '#dfe2de', [s * 0.38, -0.1, -0.09], [s * 0.38, 1.05, 0], 0.035); kit.rod(g, '#dfe2de', [s * 0.38, -0.1, 0.09], [s * 0.38, 1.05, 0], 0.035); for (const k of [0.12, 0.24, 0.35]) for (const q of [-1, 1]) kit.rod(g, '#ffffff', [s * 0.38, 1, 0], [s * 0.38 + q * k, 0.45, 0], 0.008); kit.box(g, '#dfe2de', 0.08, 0.45, 0.1, s * 0.86, 0, 0); kit.box(g, '#e4e6e2', 0.45, 0.05, 0.16, s * 1.1, 0.33, 0).rotation.z = -s * 0.42 }
    }
    const birch = (p: T.Object3D, x: number, z: number, h: number, y: number) => { const c = dice(x, z) > 0.5 ? '#6f9f4c' : '#93b757'; kit.rod(p, '#e6e0d4', [x, y, z], [x, y + 0.4 * h, z], 0.035 * h); kit.mesh(p, leaf, c, x, y + 0.62 * h, z).scale.setScalar(0.32 * h); kit.mesh(p, leaf, c, x + 0.15 * h, y + 0.48 * h, z).scale.setScalar(0.2 * h) }, leaf = new T.IcosahedronGeometry(1, 0)
    const wood = (lat: number, lon: number, r: number, n: number, kind = kit.spruce as typeof birch) => { const [x, z] = at(lat, lon); kit.forest(root, x, z, r, n, { height, kind, size: 0.34, seed: Math.round(lat * 100 + lon), skip: (u, v) => { const h = height(u, v); return h < 0.13 || h > 1.05 || !land.level(u, v, 0.15, 0.2) || !free(u, v, 0.12) } }) }
    for (const [a, b, r, n] of [[65.65, 13.35, 3, 80], [65.95, 13.3, 2.4, 45], [65.6, 13.9, 3, 70], [66.05, 13.8, 2.4, 50], [66.35, 14.5, 2.4, 40], [65.4, 13.3, 2.4, 50], [65.45, 12.7, 2, 34], [65.95, 14.1, 2, 30], [65.8, 13.0, 1.6, 22]] as const) wood(a, b, r, n)
    for (const [a, b, r, n] of [[66.25, 13.3, 2.6, 44], [66.5, 13.3, 2.6, 40], [66.1, 12.55, 1.6, 20], [66.75, 13.7, 2.4, 34], [66.45, 15.1, 3, 26], [65.75, 14.4, 3, 34], [66.1, 14.8, 3, 34], [65.95, 12.55, 1.6, 14], [65.3, 14.2, 3, 30], [66.6, 14.6, 2.4, 20]] as const) wood(a, b, r, n, birch)
    // Most of Helgeland's islands are knee-high. Each swarm belongs to a real one: Vega, Træna, Lovund, Herøy, Rødøy, Torget.
    let rocks = 0
    for (const [a, b, r, n] of [[65.72, 11.75, 3.6, 26], [66.45, 12.0, 4.2, 24], [66.32, 12.2, 3.2, 16], [65.96, 12.05, 3, 22], [66.62, 12.7, 3, 14], [65.5, 11.9, 3.2, 18], [66.12, 11.9, 3, 12], [65.86, 11.95, 2, 10]] as const) {
      const [x0, z0] = at(a, b)
      for (let i = 0; i < n; i++) {
        const q = dice(i, a * 7) * TAU, d = Math.sqrt(dice(i, b * 9)) * r, x = x0 + Math.cos(q) * d, z = z0 + Math.sin(q) * d, s = 0.13 + 0.24 * dice(i, a) ** 2
        if (height(x, z) > -0.2 || !free(x, z, 0.35)) continue
        taken.push([x, z, s]); kit.disk(root, '#4fb0b4', s * 1.8, 0.016, x, 0, z, s * 1.8, 12); kit.ball(root, '#8a8c90', s, x, 0.02, z, 0.11, s * 0.75); kit.ball(root, '#93b562', s * 0.72, x, 0.06, z, 0.1, s * 0.5)
        if (s > 0.2 && rocks++ % 3 === 0) kit.house(root, rocks % 2 ? '#c8553d' : '#f1ead8', x, z, { w: 0.2, d: 0.26, h: 0.18, y: 0.13, turn: dice(i, 2), roof: '#4c5058', chimney: false })
      }
    }
    // Salmon, by the hundred thousand, in rings.
    for (const [a, b] of [[66.27, 12.45], [66.42, 12.62], [65.6, 12.5]]) { const [x, z] = at(a, b); for (let i = 0; i < 6; i++) { const u = x + (i % 3) * 0.6, v = z + Math.floor(i / 3) * 0.6; kit.disk(root, '#2f86a3', 0.23, 0.012, u, 0.008, v); kit.ring(root, '#dfe6e8', 0.24, 0.02, u, 0.05, v).rotation.x = Math.PI / 2 } kit.box(root, '#e4573d', 0.24, 0.2, 0.22, x - 0.55, 0, z + 0.3) }

    // ---------- life in general ----------
    // The coastal express keeps to the inner lead, the fishing boats keep to the fish.
    const ship = coaster(kit, root); ship.scale.setScalar(0.46)
    const lead = new T.CatmullRomCurve3(([[65.32, 11.7], [65.5, 11.82], [65.72, 12.28], [65.9, 12.2], [66.08, 12.12], [66.25, 12.62], [66.45, 12.62], [66.6, 12.88], [66.76, 12.95]] as const).map(([a, b]) => { const [x, z] = at(a, b); return new T.Vector3(x, 0, z) }))
    const boats = ['#e4573d', '#ffffff', '#2f7a6a', '#f2c230', '#2f6fb0'].map((c) => kit.boat(root, 0, 0, { color: c, len: 0.6 })), grounds = ([[66.2, 11.9, 1.3, 1], [66.4, 11.65, 1.5, 0.8], [65.85, 11.6, 1.1, 1.3], [66.3, 13.0, 0.35, 0.25], [65.66, 11.6, 1, 0.8]] as const).map(([a, b, p, q]) => ({ c: at(a, b), p, q }))
    const soar = eagle(kit, root, 0.7), gulls = [0, 1, 2, 3].map((i) => kit.gull(root, 0, 0, 0, 0.95 - i * 0.08)), herd = [0, 1, 2, 3].map((i) => reindeer(kit, root, 0, 0, 0, { size: i === 3 ? 0.42 : 0.6 })), feed = at(66.28, 15.15)
    const mist = [kit.cloud(root, -8, 5.2, -7, 1.2), kit.cloud(root, 14, 5.6, -12, 1.4), kit.cloud(root, 25, 5, -4, 1)], home = mist.map((m) => m.position.x), spot = new T.Vector3(), dir = new T.Vector3()
    every((t) => {
      const go = (t * 0.008) % 1; lead.getPointAt(go, spot); lead.getTangentAt(go, dir); ship.position.set(spot.x, 0.03 + 0.015 * Math.sin(t * 1.6), spot.z); ship.rotation.y = Math.atan2(-dir.z, dir.x); ship.scale.setScalar(0.46 * Math.min(1, go * 25, (1 - go) * 25) + 0.01)
      train.forEach((g, i) => { const k = ((t * 0.009) % 1.2) - (i * 0.62) / LONG; g.visible = k > 0.09 && k < 0.92; if (!g.visible) return; onRail(k, spot); onRail(Math.min(1, k + 0.004), dir).sub(spot); g.position.copy(spot); g.rotation.set(0, Math.atan2(-dir.z, dir.x), Math.atan2(dir.y, Math.hypot(dir.x, dir.z)), 'YXZ') })
      boats.forEach((g, i) => { const a = t * 0.09 + i * 1.9, { c, p, q } = grounds[i]; g.position.set(c[0] + Math.cos(a) * p, 0.05 + 0.015 * Math.sin(t * 2 + i), c[1] + Math.sin(a) * q); g.rotation.y = -Math.atan2(Math.cos(a) * q, -Math.sin(a) * p) })
      { const a = t * 0.32; soar.position.set(12 + Math.cos(a) * 2.2, 3.4 + 0.2 * Math.sin(t * 0.7), 6.5 + Math.sin(a) * 1.6); soar.rotation.set(-0.22, -a - Math.PI / 2, 0, 'YXZ'); soar.flap(-0.12 + 0.4 * Math.sin(t * 6) * Math.max(0, Math.sin(t * 0.6))) }
      gulls.forEach((g, i) => { const a = t * 0.4 + i * 1.6; g.visible = night() < 0.5; g.position.set(2.5 + Math.cos(a) * 1.8, 1.5 + 0.25 * i, 15.5 + Math.sin(a) * 1.4); g.rotation.y = -a - Math.PI / 2; g.flap(t * 8 + i) })
      herd.forEach((g, i) => { const x = feed[0] + i * 0.42 - 0.6 + 0.35 * Math.sin(t * 0.12 + i), z = feed[1] + 0.3 * (i % 2) + 0.2 * Math.cos(t * 0.1 + i); g.position.set(x, height(x, z), z); g.rotation.y = Math.cos(t * 0.12 + i) > 0 ? 0 : Math.PI; g.head.rotation.z = -0.7 * Math.max(0, Math.sin(t * 0.5 + i * 1.7)); g.trot(t * 3 + i, 0.18) })
      mist.forEach((m, i) => (m.position.x = home[i] + Math.sin(t * 0.06 + i * 2)))
    })
  },
})
