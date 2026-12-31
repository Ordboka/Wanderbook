import * as T from 'three'
import { defineScene } from '@/core/types'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import * as vehicles from '@/locations/norway/vehicles'
import { reindeer } from '../../shared'
import { aurora, birch, camper, lavvu, plane, smallCar, smoke, traffic, type Trip } from '../shared'
import { CX, CZ, G, R, makeLand, roads, type V2 } from './land'
import place from './location'
import { resting, stiff, type Rest } from './rest'

type V3 = [number, number, number]
const TINY = 0.001

export default defineScene(place, {
  view: { yaw: -8, pitch: 38, distance: 35, target: [0, 0, 0.4], portrait: { yaw: -8, pitch: 50, distance: 41, target: [0, 1.4, 0] } },
  outside: {},
  sky: { day: ['#5e9fca', '#dcebf0'], night: ['#081029', '#2b4468'] },
  air: ['gale', 'waves', 'gulls'],
  nearby: { bamse: 'dog', fence: 'bells', hammerfest: 'fire', honningsvag: 'foghorn', swim: 'splash', melkoya: 'hum' },
  build({ kit, root: world, sound, sparks: spray, secret: hide, act: stage, every, night }) {
    // The coast has its own measures: its middle lies at (CX, CZ), out in the sea between the towns.
    const root = kit.group(world, -CX, 0, -CZ), sparks = { burst: ([x, y, z]: V3, look?: Parameters<typeof spray.burst>[1]) => spray.burst([x - CX, y, z - CZ], look) }
    // While a show waits, its parts stand still as one piece. `nap` names them, and the few that move all the same.
    const naps = new Map<string, Rest[]>(), nap = (id: string, ...rests: Rest[]) => void naps.set(id, rests)
    const secret: typeof hide = (id, target, show) => hide(id, target, resting(show, ...(naps.get(id) ?? [])))
    const act: typeof stage = (id, target, show) => stage(id, target, resting(show, ...(naps.get(id) ?? [])))
    kit.island(world, { r: R, top: kit.water('#1e6787', '#5fb3c4'), soil: '#2b5f78', rock: '#5f656e' })
    const { height, deck, road } = makeLand(kit, root)
    const along = (pts: V2[], closed = false) => new T.CatmullRomCurve3(pts.map(([x, z]) => new T.Vector3(x, 0, z)), closed)
    /** Puts something on a curve, nose first. `boat` for things that face +x. Give `y` for its height. */
    const ride = (g: T.Object3D, c: T.CatmullRomCurve3, k: number, y: number | ((x: number, z: number) => number), boat = false, back = false) => {
      const v = c.getPointAt(k), d = c.getTangentAt(k), s = back ? -1 : 1
      g.position.set(v.x, typeof y === 'number' ? y : y(v.x, v.z), v.z)
      g.rotation.y = boat ? -Math.atan2(s * d.z, s * d.x) : Math.atan2(s * d.x, s * d.z)
    }
    const splash = (x: number, z: number, n = 14, y = 0.05) => sparks.burst([x, y, z], { n, colors: ['#ffffff', '#c9eef2', '#7fd0dc'], up: 1.3, speed: 0.7, size: 0.04 })
    const show = (o: T.Object3D, k: number) => { o.visible = k > 0.01; o.scale.setScalar(Math.max(TINY, k)) }

    // ---------- roads ----------
    const grey = '#6b6e75', ways = Object.fromEntries(Object.entries(roads).map(([id, p]) => [id, road(grey, p, id.startsWith('e6') ? 0.24 : 0.2)])) as Record<string, T.CatmullRomCurve3>
    // The North Cape Tunnel: two mouths, and seven kilometres of sea bed between them.
    for (const [x, z, turn] of [[6.86, -4.95, 0.35], [6.68, -7.38, Math.PI]] as V3[]) {
      const y = height(x, z), g = kit.group(root, x, y - 0.02, z); g.rotation.y = turn
      kit.hill(g, 0, -0.32, 0.62, 0.46, { colors: ['#87955a', '#8f9e5e', '#83945a'], rough: 0.3 }); kit.disk(g, '#b9b5aa', 0.23, 0.12, 0, 0.17, 0.06, 0.23, 20).rotation.x = Math.PI / 2; kit.box(g, '#b9b5aa', 0.46, 0.18, 0.12, 0, 0, 0.12)
      kit.disk(g, '#17181d', 0.17, 0.02, 0, 0.17, 0.175, 0.17, 18).rotation.x = Math.PI / 2; kit.box(g, '#17181d', 0.34, 0.18, 0.02, 0, 0, 0.185)
    }

    // ---------- houses, trees, stones ----------
    const paints = ['#d9a441', '#c14b38', '#f3efe4', '#5f8aa5', '#6f9a6b', '#e3c9a0', '#b8583f', '#8fb0bd']
    /** The house of the rebuilding: small, simple, and painted in whatever colour you missed most. */
    const home = (p: T.Object3D, x: number, z: number, turn = 0, i = 0, size = 1, y = height(x, z)) => {
      kit.box(p, '#8f8b83', 0.37 * size, 0.4, 0.47 * size, x, y - 0.42, z).rotation.y = turn // a cellar wall, for houses on a slope
      return kit.house(p, paints[i % paints.length], x, z, { w: 0.4 * size, d: 0.5 * size, h: 0.3 * size, y: y - 0.02, turn, roof: ['#4c4f56', '#6a4a42', '#5b5f66'][i % 3], pitch: 0.62 })
    }
    // The town of Hammerfest, along the inside of its bay, with the church from 1961: steep as a rack for drying fish.
    ;([[-2.8, -4.4, 1.3], [-2.85, -5, 1.5], [-2.8, -5.6, 1.7], [-3.5, -6.15, 2.6], [-5, -6.65, 3.1]] as V3[]).forEach(([x, z, t], i) => home(root, x, z, t, i + 2, 0.92))
    for (const [c, w, h, d, x, z, t] of [['#e2ddd0', 0.35, 0.42, 0.5, -3.42, -4.45, 0.15], ['#c96f4a', 0.35, 0.36, 0.5, -3.38, -5.4, -0.1], ['#86a0ad', 0.55, 0.3, 0.3, -4.3, -6.5, -0.45]] as [string, number, number, number, number, number, number][]) kit.block(root, c, w, h, d, x, z, { y: height(x, z) - 0.02, turn: t, roof: '#575c64' })
    { const g = kit.group(root, -3.35, height(-3.35, -3.4), -3.42); g.rotation.y = -0.5; g.scale.setScalar(0.85); kit.cut(g, '#f2efe6', [[-0.3, 0], [0.3, 0], [0, 0.78]], 0.6); kit.cut(g, kit.window, [[-0.2, 0.04], [0.2, 0.04], [0, 0.6]], 0.62); kit.cut(g, '#4c5058', [[0.3, -0.02], [0.37, 0], [0.02, 0.86], [0, 0.78]], 0.7); kit.cut(g, '#4c5058', [[-0.3, -0.02], [-0.37, 0], [-0.02, 0.86], [0, 0.78]], 0.7); kit.box(g, '#e6e1d5', 0.1, 1.05, 0.1, 0.52, 0, 0.25); kit.cone(g, '#4c5058', 0.09, 0.3, 0.52, 1.05, 0.25, 4) }
    // The rest of the coast is a few houses here and a boat there: Skaidi, Kvalsund, Gjesvær, Skarsvåg, Havøysund.
    ;([[2.9, 0.9, 0.6], [4.1, 0.2, 0.1], [2.8, 1.6, -0.6], [1.35, -0.15, 0.5], [4.05, -9.85, 1.4], [4.05, -10.45, 1.6], [7.75, -10.05, -0.2], [8.35, -9.9, -0.1], [4.1, -4.3, 0.3], [4.6, -4.7, 0.2], [7.2, 0.35, 0], [-2, 4, 0.3], [-4.75, -2.3, 1.2]] as V3[]).forEach(([x, z, t], i) => home(root, x, z, t, i + 3, 0.88))
    const lanes = Object.values(roads).map((p) => along(p).getSpacedPoints(60)), houses: V2[] = []; root.traverse((o) => { if (o.type === 'Group' && o.parent === root) houses.push([o.position.x, o.position.z]) })
    const crowded = (x: number, z: number) => Math.hypot(x - CX, z - CZ) > R - 0.4 || height(x, z) < 0.18 || lanes.some((l) => l.some((v) => Math.hypot(x - v.x, z - v.z) < 0.26)) || houses.some(([a, b]) => Math.hypot(x - a, z - b) < 0.45)
    // More of Hammerfest, wherever the slope is kind enough.
    const level = (x: number, z: number) => { const h = [[0, 0], [0.22, 0], [-0.22, 0], [0, 0.25], [0, -0.25]].map(([a, b]) => height(x + a, z + b)); return Math.min(...h) > 0.12 && Math.max(...h) - Math.min(...h) < 0.2 }
    for (let i = 0, built = 0; i < 260 && built < 9; i++) { const a = i * 2.4, d = 0.2 * Math.sqrt(i), x = -3.7 + Math.cos(a) * d, z = -4.9 + Math.sin(a) * d * 1.2; if (crowded(x, z) || !level(x, z) || lanes.some((l) => l.some((v) => Math.hypot(x - v.x, z - v.z) < 0.42)) || houses.some(([u, v]) => Math.hypot(x - u, z - v) < 0.58) || [[-3.35, -3.42], [-4.62, -4.3], [-5.5, -6.35], [-3.42, -4.45], [-3.38, -5.4], [-4.3, -6.5]].some(([u, v]) => Math.hypot(x - u, z - v) < 0.6)) continue; home(root, x, z, 1.4 + 0.4 * Math.sin(i), i, 0.85); houses.push([x, z]); built++ }
    // No forest out here. A few mountain birches hold on in the valley by Skaidi, bent by the wind.
    kit.forest(root, 4.6, 2.4, 2.4, 46, { height, kind: birch(kit), size: 0.6, skip: (a, b) => crowded(a, b) || height(a, b) > 1.1, seed: 11 })
    // Further out: low birch, stones and cotton grass.
    kit.forest(root, 5, 3, 4, 46, { height, kind: (p, x, z, h, y) => kit.ball(p, dice(x, z) > 0.5 ? '#6f8f4a' : '#b08d3c', 0.11 * h, x, y + 0.05, z, 0.09 * h), size: 1, skip: crowded, seed: 5 })
    kit.forest(root, CX, CZ, 11.5, 130, { height, kind: (p, x, z, h, y) => { const m = kit.ball(p, dice(x) > 0.5 ? '#8d8a82' : '#a09c92', 0.09 * h, x, y + 0.03, z, 0.06 * h, 0.075 * h); m.rotation.y = x * 5 }, size: 1, skip: crowded, seed: 9 })
    for (const [x, z] of [[-3.75, -4.75], [-3.62, -4.95], [-4.35, -5.95], [8.1, -8.6], [9.1, -8.05], [3.1, 0.3]]) kit.lamp(root, x, z, height(x, z), 0.42)

    // ---------- traffic ----------
    const cars: Trip[] = [], drive = (g: T.Object3D, id: string, v: number, k: number) => void cars.push({ g, c: ways[id], v: v / ways[id].getLength(), k, dir: 1, side: 0.055 })
    const bus = () => vehicles.bus(kit, kit.live(root), 'snelandia', { len: 0.48, h: 0.17, w: 0.14 })
    drive(smallCar(kit, root, '#d8573c'), 'e6west', 0.5, 0.4); drive(camper(kit, root), 'e6east', 0.42, 0.3); drive(smallCar(kit, root, '#e0b23c'), 'rv94', 0.5, 0.5); drive(smallCar(kit, root, '#4f7fa8'), 'rv94', 0.45, 0.1); drive(camper(kit, root), 'e69south', 0.4, 0.2); drive(bus(), 'e69north', 0.34, 0.1); drive(camper(kit, root), 'e69north', 0.4, 0.75); drive(smallCar(kit, root, '#6f9a6b'), 'honningsvag', 0.3, 0.3)
    traffic(every, cars, deck)

    // ---------- boats, birds, everyday life ----------
    /** The coastal express, on its way round the islands. */
    const liner = (p: T.Object3D, size: number, hull: string, decks: number, funnel: string) => {
      const g = kit.live(p); g.scale.setScalar(size)
      kit.area(g, hull, [[-1, -0.2], [0.55, -0.2], [1.05, 0], [0.55, 0.2], [-1, 0.2]], { h: 0.2, y: -0.04, soft: false }); kit.area(g, '#ffffff', [[-0.98, -0.19], [0.55, -0.19], [1, 0], [0.55, 0.19], [-0.98, 0.19]], { h: 0.07, y: 0.16, soft: false })
      for (let i = 0; i < decks; i++) { const w = 1.35 - i * 0.13; kit.box(g, '#ffffff', w, 0.1, 0.34 - i * 0.02, -0.18 - i * 0.02, 0.23 + i * 0.1, 0); kit.box(g, kit.window, w - 0.06, 0.04, 0.35 - i * 0.02, -0.18 - i * 0.02, 0.26 + i * 0.1, 0) }
      kit.box(g, funnel, 0.17, 0.16, 0.14, -0.45, 0.23 + decks * 0.1, 0)
      return g
    }
    const express = liner(root, 0.62, '#1d2430', 2, '#c8372d'), tour = along([[-8, -0.8], [-7, -3], [-6.5, -4.8], [-6.25, -6.6], [-5.6, -7.7], [-3.4, -7.8], [-1, -7], [0.8, -5.9], [2.2, -5.6], [2.2, -7], [0.2, -8.3], [-3.6, -9.6], [-7.4, -8.9], [-8.9, -7.3], [-9, -5], [-9.2, -2.4], [-9, -0.6]], true)
    every((t) => { ride(express, tour, (t / 150 + 0.02) % 1, 0.01 + 0.01 * Math.sin(t * 1.4), true) })
    const boats: [number, number, number, string, number][] = [[-4.85, -4.75, 0.3, '#2f6fa8', 0.5], [-4.95, -5.15, 0.1, '#c8372d', 0.45], [8.55, -7.3, 1.4, '#c8372d', 0.5], [7.95, -7.02, 1.2, '#2f6fa8', 0.45], [0.2, 5.4, 2.4, '#2f6fa8', 0.55], [9.4, -1.6, 1.7, '#d9e6ea', 0.55], [3.2, -8.8, 2, '#c8372d', 0.45], [-7.6, -2.6, 0.6, '#6f9a6b', 0.45], [0.8, -13.4, 0.5, '#2f6fa8', 0.6]]
    boats.forEach(([x, z, turn, color, len], i) => { const b = kit.boat(root, x, z, { color, len, turn, y: 0.02 }); every((t) => { b.rotation.x = 0.05 * Math.sin(t * 1.5 + i); b.position.y = 0.02 + 0.012 * Math.sin(t * 1.2 + i * 2) }) })
    // The quays, and a fish farm in the fjord.
    for (const [x, z, w, d] of [[-4.62, -4.95, 0.7, 0.12], [8.25, -7.35, 0.12, 0.75], [8.85, -7.18, 0.9, 0.12]]) { kit.box(root, '#a8845d', w, 0.05, d, x, 0.17, z); for (const s of [-1, 1]) kit.box(root, '#5d4636', 0.05, 0.3, 0.05, x + (w > d ? (s * w) / 2.3 : 0), -0.1, z + (w > d ? 0 : (s * d) / 2.3)) }
    for (const [x, z] of [[-1.4, 5.9], [-0.7, 6.2], [-0.8, 5.5]]) { kit.ring(root, '#2b3038', 0.24, 0.022, x, 0.03, z).rotation.x = Math.PI / 2; kit.ring(root, '#e8b23c', 0.24, 0.01, x, 0.12, z).rotation.x = Math.PI / 2 }
    // Bird cliffs off Gjesvær.
    for (const [x, z, h] of [[2.75, -12.3, 0.7], [3.4, -12.7, 0.5], [2.9, -13.1, 0.4]]) { kit.cone(root, '#75716b', h * 0.62, h, x, -0.06, z, 7); kit.cone(root, '#8b9a5e', h * 0.3, h * 0.5, x, h * 0.48, z, 7); for (let i = 0; i < 6; i++) { const a = i * 1.1; kit.ball(root, '#ffffff', 0.025, x + Math.cos(a) * h * 0.36, h * (0.25 + 0.07 * i), z + Math.sin(a) * h * 0.36) } }
    const gulls = Array.from({ length: 8 }, (_, i) => kit.gull(root, 0, 0, 0, 0.7))
    every((t) => gulls.forEach((g, i) => { const [x, z, r, y] = i < 4 ? [3, -12.6, 0.9 + 0.2 * i, 1 + 0.2 * i] : i < 6 ? [8.8, -6.6, 1, 1.4 + 0.2 * i - 0.8] : [-5.2, -5, 0.9, 1.7], a = t * (0.35 + 0.05 * i) + i * 2.1; g.position.set(x + Math.cos(a) * r, y + 0.12 * Math.sin(t + i), z + Math.sin(a) * r); g.rotation.y = -a - Math.PI / 2; g.flap(t * 6 + i) }))
    // Reindeer, everywhere, minding their own business.
    const herd = ([[5.6, 2.6], [6.1, 3], [5.9, 1.6], [5.2, 3.5], [6, -2.8], [5.4, -2.2], [5.6, -9.2], [5.2, -8.6], [8.6, -9.7], [-1.6, -3.1], [-0.9, -3.6], [9.4, -9.8]] as V2[]).map(([x, z], i) => ({ g: reindeer(kit, root, x, height(x, z), z, { size: 0.62, coat: ['#8a6549', '#c9b49a', '#77563f'][i % 3] }), x, z, i }))
    for (const { g } of herd) stiff(g, g.head)
    every((t) => { for (const { g, x, z, i } of herd) { const a = t * 0.05 + i * 2, u = x + 0.25 * Math.cos(a), w = z + 0.25 * Math.sin(a * 1.3); g.position.set(u, height(u, w), w); g.rotation.y = i * 1.7 + 0.5 * Math.sin(t * 0.12 + i); g.head.rotation.z = -1.1 * hold(Math.sin(t * 0.3 + i), -0.5, 0, 2, 3); g.head.position.y = 0.46 + 0.16 * g.head.rotation.z } })
    // A Sámi summer camp on the heath, with smoke.
    lavvu(kit, root, 6.6, height(6.6, 2.4), 2.4); smoke(kit, root, every, 6.6, height(6.6, 2.4) + 0.6, 2.4)

    aurora(kit, root, every, night, [1, 6, -10, 20, 4.2, 0], [4, 8, -15, 22, 4.8, 2])

    // ---------- the North Cape ----------
    {
      const top = (x: number, z: number) => height(x, z), iron = '#3d4650', gy = top(6.55, -12.95)
      const globe = kit.group(root, 6.55, gy, -12.95)
      kit.disk(globe, '#b9b2a6', 0.34, 0.09); kit.disk(globe, '#a59d90', 0.2, 0.14, 0, 0.09); kit.rod(globe, iron, [0, 0.2, 0], [0, 0.36, 0], 0.035)
      for (let i = 0; i < 6; i++) kit.ring(globe, iron, 0.36, 0.014, 0, 0.7, 0).rotation.y = (i / 6) * Math.PI
      for (const [y, r] of [[0.7, 0.36], [0.89, 0.305], [0.51, 0.305]]) kit.ring(globe, iron, r, 0.012, 0, y, 0).rotation.x = Math.PI / 2
      // The hall, half dug into the plateau, and the seven round pictures of Children of the Earth.
      const hx = 5.85, hz = -11.75, hy = top(hx, hz)
      kit.box(root, '#9b958a', 0.95, 0.24, 0.5, hx, hy - 0.04, hz); kit.box(root, kit.window, 0.8, 0.11, 0.51, hx, hy + 0.03, hz); kit.box(root, '#6b6760', 1.02, 0.05, 0.56, hx, hy + 0.2, hz); kit.disk(root, '#e8e4da', 0.17, 0.16, hx - 0.2, hy + 0.25, hz, 0.17, 18); kit.ball(root, '#e8e4da', 0.17, hx - 0.2, hy + 0.41, hz)
      for (let i = 0; i < 7; i++) { const a = lerp(-1.1, 1.1, i / 6), x = 6.02 + Math.sin(a) * 0.38, z = -12.35 - Math.cos(a) * 0.26, y = top(x, z), d = kit.disk(root, '#8c6a45', 0.085, 0.035, x, y + 0.1, z, 0.085, 16); d.rotation.set(Math.PI / 2, 0, a * 0.6, 'YXZ'); d.rotation.y = -a * 0.7; d.rotation.z = 0; kit.ball(root, '#c79a5e', 0.03, x, y + 0.1, z + 0.035) }
      kit.box(root, '#77787c', 0.5, 0.012, 0.45, 5.98, top(5.98, -11.1) + 0.03, -11.1)
      for (const [x, z, c] of [[5.84, -11.12, '#f4f2ea'], [6.02, -11.1, '#5f8aa5'], [6.17, -11.12, '#c14b38']] as [number, number, string][]) kit.box(root, c, 0.12, 0.13, 0.26, x, top(x, z) + 0.045, z)
      const people = [[6.2, -12.75, '#e0342f'], [6.95, -12.8, '#2f7fc0'], [6.55, -12.5, '#e9b23b']].map(([x, z, coat], i) => kit.person(root, x as number, top(x as number, z as number), z as number, { coat: coat as string, hat: ['#fff', '#d8573c', '#5f8aa5'][i], size: 0.62, turn: Math.PI + i * 0.5 - 0.5 }))
      for (const p of people) stiff(p.g, p.head, p.armR)
      every((t) => people.forEach((p, i) => { p.armR.rotation.z = 0.9 * Math.max(0, Math.sin(t * 0.7 + i * 2)); p.head.rotation.y = 0.5 * Math.sin(t * 0.5 + i) }))

      // Before the road: by ship to Hornvika, then up. The path zigzags on the slope above the bay in the east.
      const path = [-0.12, 0, 0.09, 0.18, 0.27, 0.36, 0.5].map((deep, i): V2 => { const s = i === 0 || i === 6 ? 0 : i % 2 ? 0.26 : -0.26; return [7.5 + 0.42 * s - 0.87 * deep, -12.05 - 0.9 * s - 0.3 * deep] }), up = along(path)
      for (let i = 0; i < 46; i++) { const v = up.getPointAt(i / 45); kit.box(root, '#c7b48d', 0.055, 0.03, 0.055, v.x, Math.max(0.05, top(v.x, v.z)) + 0.005, v.z) }
      kit.box(root, '#a8845d', 0.3, 0.04, 0.12, 7.75, 0.09, -11.98)
      const past = kit.live(root, 7.7, 0, -12), steamer = kit.live(past), hull = kit.live(steamer)
      kit.area(hull, '#20242c', [[-0.75, -0.13], [0.45, -0.13], [0.8, 0], [0.45, 0.13], [-0.75, 0.13]], { h: 0.17, y: -0.03, soft: false }); kit.box(hull, '#f3efe4', 0.7, 0.09, 0.19, -0.1, 0.14, 0); kit.box(hull, kit.window, 0.62, 0.035, 0.2, -0.1, 0.17, 0)
      kit.disk(hull, '#d8a53a', 0.055, 0.3, -0.1, 0.22, 0); kit.disk(hull, '#20242c', 0.057, 0.06, -0.1, 0.46, 0); for (const x of [-0.5, 0.42]) kit.rod(hull, '#7a5a42', [x, 0.1, 0], [x, 0.62, 0], 0.012)
      const puffs = [0, 1, 2, 3].map(() => { const g = kit.live(past); kit.ball(g, '#d9d6cf', 0.09); return g })
      const boat = kit.live(past); kit.area(boat, '#8a5a34', [[-0.18, -0.06], [0.1, -0.06], [0.22, 0], [0.1, 0.06], [-0.18, 0.06]], { h: 0.07, soft: false })
      const guests = [['#6b2f4a', 1], ['#2f3a4a', 0], ['#e6d6b8', 1], ['#5b4a3a', 0], ['#3f6b5f', 1]].map(([coat, lady]) => {
        const p = kit.person(past, 0, 0, 0, { coat: coat as string, trousers: lady ? coat as string : '#2b2b33', size: 0.72, hair: '#5a3b28' })
        if (lady) { kit.cone(p.g, coat as string, 0.14, 0.26, 0, 0, 0, 12); kit.disk(p.head, '#f3e6c8', 0.14, 0.02, 0, 0.12, 0); kit.ball(p.head, '#c8372d', 0.03, 0.06, 0.15, 0.02) } else { kit.disk(p.head, '#1f1f26', 0.12, 0.015, 0, 0.12, 0); kit.disk(p.head, '#1f1f26', 0.075, 0.13, 0, 0.12, 0) }
        return p
      })
      const bottle = kit.live(past, -0.75, 0, -0.55), cork = kit.live(past)
      kit.disk(bottle, '#2e5a3a', 0.05, 0.16); kit.disk(bottle, '#2e5a3a', 0.02, 0.1, 0, 0.16, 0); kit.disk(bottle, '#e2b04a', 0.023, 0.04, 0, 0.23, 0); kit.ball(cork, '#d9b98a', 0.03)
      const sea: V2 = [1.3, 0.35], shore: V2 = [0.12, 0], gaze = kit.live(past)
      act('cape', past, {
        seconds: 12,
        cues: [[0.3, () => sound.note(43, { voice: 'brass', dur: 1.1, vol: 0.14 })], [1.9, () => sound.note(43, { voice: 'brass', dur: 0.5, vol: 0.1 })], ...Array.from({ length: 16 }, (_, i): [number, () => void] => [3.4 + i * 0.3, () => sound.note(52 + (i % 8) + Math.floor(i / 4), { voice: 'wood', vol: 0.07 })]), [8.9, () => { sound.note(80, { voice: 'wood', vol: 0.2 }); sound.hiss({ from: 3000, to: 900, dur: 0.7, vol: 0.12 }); sparks.burst([6.95, top(6.95, -12.55) + 0.35, -12.55], { n: 34, colors: ['#fff3c2', '#ffffff', '#ffe08a'], up: 2.3, speed: 0.7, size: 0.035 }) }], [9.2, () => sound.tune('67:.5 72:.5 76:.5 79:1.5', { bpm: 200, voice: 'brass', vol: 0.09 })]],
        play(t) {
          const on = t > 0 && t < 12, here = ramp(t, 0.1, 1.7), gone = ramp(t, 10.6, 11.9)
          steamer.visible = on; steamer.position.set(lerp(2.6, sea[0], here) + gone * 1.6, 0, lerp(1.6, sea[1], here) + gone * 1.5); steamer.rotation.y = lerp(2.5, 1.7, here) - gone * 2.4; hull.rotation.x = 0.04 * Math.sin(t * 2)
          show(steamer, on ? Math.min(ramp(t, 0, 0.4), 1 - ramp(t, 11.5, 11.95)) : 0)
          puffs.forEach((p, i) => { const k = (t * 0.7 + i / 4) % 1; p.visible = on && t < 11.6; p.position.set(steamer.position.x + 0.05 - k * 0.3, 0.55 + k * 0.6, steamer.position.z); p.scale.setScalar(0.5 + k) })
          const seen = ramp(t || 12, 5.2, 8.5); gaze.position.set(-0.5 * seen, lerp(-0.25, 0.6, seen), -0.1); gaze.updateMatrixWorld() // at rest where the show ends: the camera stays there while the card is open
          const row = ramp(t, 1.8, 3), rowBack = ramp(t, 3.6, 4.6)
          boat.visible = t > 1.7 && t < 4.7; boat.position.set(lerp(lerp(sea[0], shore[0] + 0.15, row), sea[0], rowBack), 0.01, lerp(lerp(sea[1], shore[1] + 0.05, row), sea[1], rowBack)); boat.rotation.y = Math.PI + 0.3
          guests.forEach((p, i) => {
            const k = part(t, 2.9 + i * 0.32, 7 + i * 0.32), out = 1 - ramp(t, 10.8, 11.4)
            p.g.visible = t > 1.8 && t < 11.5
            if (k <= 0) { p.g.position.set(boat.position.x - 0.13 + i * 0.065, 0.02, boat.position.z); p.g.rotation.y = -1.5; p.g.scale.setScalar(0.5); p.walk(0, 0); return }
            const v = up.getPointAt(k), d = up.getTangentAt(k), a = -2.3 + i * 0.75, end = ramp(t, 7 + i * 0.32, 7.5 + i * 0.32)
            const x = lerp(v.x, 6.95 + Math.sin(a) * 0.42, end), z = lerp(v.z, -12.55 + Math.cos(a) * 0.3, end), cheer = hold(t, 9, 9.3, 10.6, 11)
            p.g.position.set(x - 7.7, Math.max(0.1, top(x, z)) + 0.1 * cheer * Math.abs(Math.sin(t * 7 + i)), z + 12)
            p.g.rotation.y = end < 1 ? Math.atan2(d.x, d.z) : lerp(-1.5, 0.2 * (i - 2), ramp(t, 7.6, 8.3))
            p.g.scale.setScalar(Math.max(TINY, 0.72 * out)); p.walk(t * 10 + i, end < 1 ? 0.7 : 0)
            // It is steep. Somebody always needs a push.
            p.g.rotation.x = k < 1 ? 0.18 : 0; p.armR.rotation.x = cheer ? -2.7 * cheer : p.armR.rotation.x
          })
          const drink = hold(t, 7.8, 8.2, 10.7, 11.1); show(bottle, drink); bottle.position.y = top(6.95, -12.55); bottle.rotation.z = 0.18 * boing(t, 8.4, 30, 3)
          const f = part(t, 8.9, 10); cork.visible = f > 0 && f < 1; cork.position.set(-0.75 + f * 0.7, top(6.95, -12.55) + 0.3 + 2.6 * f * (1 - f) * 1.4, -0.55 + f * 0.5)
        },
        // From the sea in the east, where the path is. Then round to the north, to see what they were standing on.
        walk: [[0, 58, 24, 0.95], [6.6, 62, 24, 0.95], [8.8, 118, 27, 0.88], [12, 127, 28, 0.88]],
        focus: 0.17, look: gaze, photo: 9.6,
      })

      // The king’s stone, away from the crowd.
      const kx = 5.35, kz = -10.55, ky = top(kx, kz), stone = kit.live(root, kx, ky, kz), rock = kit.live(stone)
      kit.ball(rock, '#8b8a88', 0.2, 0, 0.08, 0, 0.17, 0.15); const mark = kit.live(rock, 0, 0.1, 0.138); kit.sign(mark, '1907', 0.1, 0, 0, 0.012, { bg: '#8b8a88', ink: '#f0d890' })
      const chair = kit.live(stone), seat = kit.live(chair)
      kit.box(seat, '#a8322a', 0.2, 0.05, 0.2, 0, 0.16, 0); kit.box(seat, '#a8322a', 0.2, 0.26, 0.04, 0, 0.18, -0.1); kit.box(seat, '#e2b04a', 0.24, 0.03, 0.05, 0, 0.43, -0.1); for (const s of [-1, 1]) kit.rod(seat, '#c99a45', [s * 0.12, 0.15, -0.42], [s * 0.12, 0.15, 0.42], 0.014)
      const rama = kit.person(chair, 0, 0.1, 0, { coat: '#f4f0e4', trousers: '#f4f0e4', skin: '#c98f62', hair: '#1f1a1c', size: 0.7 }); kit.box(rama.g, '#e2b04a', 0.05, 0.03, 0.02, 0.03, 0.29, 0.075); kit.disk(rama.head, '#f4f0e4', 0.1, 0.05, 0, 0.12, 0, 0.08)
      const chisel = kit.live(rama.armR, 0.03, -0.17, 0); kit.box(chisel, '#7a5a42', 0.02, 0.02, 0.16, 0, 0, 0); kit.box(chisel, '#9aa2ab', 0.05, 0.08, 0.05, 0, -0.03, 0.08)
      const bearers = [-1, 1].map((s) => kit.person(stone, 0, 0, 0, { coat: '#2f4a6b', trousers: '#2b2b33', size: 0.72, hat: '#1f2a3a' }))
      const route = (k: number): V2 => [lerp(0.85, 0.02, k), lerp(0.75, 0.36, k)]
      secret('king', stone, {
        seconds: 9.5,
        cues: [[0.2, () => sound.tune('72 74 77 79 81 79 77 74', { bpm: 170, voice: 'glass', vol: 0.08 })], ...[0, 1, 2, 3, 4, 5].map((i): [number, () => void] => [4.2 + i * 0.38, () => { sound.note(i % 2 ? 88 : 84, { voice: 'glass', vol: 0.12, dur: 0.2 }); sparks.burst([kx, ky + 0.2, kz + 0.2], { n: 6, colors: ['#c9c6bf', '#ffe08a'], up: 0.8, speed: 0.5, size: 0.022 }) }]), [6.7, () => sound.tune('72:.5 77:.5 81:.5 84:2', { bpm: 190, voice: 'bell', vol: 0.12 })]],
        play(t) {
          const on = t > 0 && t < 9.4, come = ramp(t, 0.1, 3), leave = ramp(t, 7.6, 9.3), k = come * (1 - leave), [x, z] = route(k), off = ramp(t, 3.1, 3.6) * (1 - ramp(t, 7, 7.5))
          const y = (u: number, w: number) => top(kx + u, kz + w) - stone.position.y, moving = (t < 3 || t > 7.6) && on
          chair.visible = on; chair.position.set(x + off * 0.22, y(x, z) + (moving ? 0.02 * Math.abs(Math.sin(t * 9)) : 0) + 0.09 * (1 - off), z); chair.rotation.y = -1.25 + (leave > 0 ? Math.PI * ramp(t, 7.4, 7.8) : 0); chair.scale.setScalar(Math.max(TINY, Math.min(ramp(t, 0, 0.3), 1 - ramp(t, 9, 9.35))))
          bearers.forEach((b, i) => { const s = i ? 1 : -1, a = chair.rotation.y, u = chair.position.x + Math.sin(a) * 0.36 * s, w = chair.position.z + Math.cos(a) * 0.36 * s; b.g.visible = on; b.g.position.set(u, y(u, w), w); b.g.rotation.y = a; b.g.scale.setScalar(0.72 * chair.scale.x); b.walk(t * 9 + i * 2, moving ? 0.6 : 0); b.armL.rotation.x = b.armR.rotation.x = -0.5 })
          // He gets up himself for this bit.
          rama.g.position.set(-0.02 * off, 0.1 - 0.09 * off, 0.24 * off); rama.g.rotation.y = -0.6 * off
          rama.legL.rotation.x = rama.legR.rotation.x = -1.4 * (1 - off)
          const tap = t > 3.9 && t < 6.6 ? Math.sin((t - 4.1) * (TAU / 0.38)) : 0; rama.armR.rotation.x = off * -1.3 + 0.5 * tap * off; chisel.visible = off > 0.3
          rama.armL.rotation.z = -2.3 * hold(t, 7.7, 8.1, 9, 9.3) * (1 + 0.1 * Math.sin(t * 12))
          mark.scale.setScalar(t === 0 || t > 9.4 ? 1 : t < 4 ? 0.01 : pop(part(t, 4.2, 6.7)) * 1 + 0.35 * hop(t, 6.7, 7.4)); rock.position.y = 0.02 * boing(t, 4.2, 26, 1.5)
        },
        focus: 0.11, look: [0.25, 0.3, 0.2], photo: 6.9,
      })

      // The headland next door, which nobody looks at. It is a little lower, and a little further north.
      const nx = 4.72, nz = -13.72, tip = kit.live(root, nx, top(nx, nz), nz), low = (x: number, z: number) => top(nx + x, nz + z) - tip.position.y
      kit.disk(tip, '#b9b2a6', 0.11, 0.05); kit.disk(tip, '#a59d90', 0.05, 0.13, 0, 0.05, 0, 0.035, 9); kit.ball(tip, '#c8372d', 0.03, 0, 0.2, 0)
      const walker = kit.person(tip, 0, 0, 0, { coat: '#e08a2a', hat: '#2f6fa8', size: 0.66 }), pack = kit.box(walker.g, '#4f7a4a', 0.13, 0.17, 0.08, 0, 0.17, -0.11); pack.name = 'pack'
      const tape = kit.live(tip, 0, 0.32, 0.36), rule = kit.live(tape); kit.box(rule, kit.lit('#ffd76a'), 1, 0.012, 0.02, -0.5, 0, 0); const gap = kit.live(tip, -0.16, 0.3, 0.18); kit.box(gap, kit.lit('#ff7a4a'), 0.02, 0.012, 0.36); for (const s of [-1, 1]) kit.box(gap, kit.lit('#ff7a4a'), 0.1, 0.012, 0.02, 0, 0, s * 0.18)
      const flashes = [0, 1, 2, 3].map((i) => { const g = kit.live(tip, 1.55 + i * 0.22, 0.75 + 0.05 * (i % 2), 0.86 + 0.12 * (i % 2)); kit.halo(g, '#ffffff', 0.6, 0, 0, 0, { always: true, strength: 0.9 }); return g })
      const fan = kit.gull(tip, 0, 0, 0, 0.75), trail = along([[0.35, 2.1], [0.3, 1.5], [0.12, 1], [0.1, 0.55], [0.12, 0.14]])
      secret('knivskjell', tip, {
        seconds: 10.5,
        cues: [...Array.from({ length: 9 }, (_, i): [number, () => void] => [0.4 + i * 0.34, () => sound.note(i % 2 ? 55 : 52, { voice: 'wood', vol: 0.09, dur: 0.1 })]), [3.8, () => sound.glide(300, 900, { dur: 1, vol: 0.07, type: 'triangle' })], [5, () => sound.tune('79:.5 84:1', { bpm: 200, voice: 'glass', vol: 0.12 })], ...[5.9, 6.2, 6.4, 6.9, 7.2].map((a): [number, () => void] => [a, () => sound.hiss({ from: 5000, to: 2500, dur: 0.07, vol: 0.08 })]), [8, () => { sound.glide(1100, 800, { dur: 0.2, vol: 0.1 }); sound.glide(1100, 780, { dur: 0.25, vol: 0.1, delay: 0.3 }) }]],
        idle(t) { fan.position.set(-0.3, low(-0.3, 0.3) + 0.05, 0.3); fan.rotation.y = 0.8 + 0.5 * Math.sin(t * 0.7); fan.flap(1.5) },
        play(t) {
          // Out to the tip, a measurement, and a bow for the public. The public is on the other cape, and is looking at the globe.
          const go = part(t, 0.3, 3.5), v = trail.getPointAt(go), d = trail.getTangentAt(go), out = 1 - ramp(t, 9.6, 10.2), bow = hold(t, 7.3, 7.7, 8, 8.4), joy = hold(t, 5.1, 5.4, 6.7, 7.1)
          walker.g.visible = t > 0.05 && out > 0.02; walker.g.position.set(v.x, low(v.x, v.z) + 0.1 * joy * Math.abs(Math.sin(t * 8)), v.z); walker.g.rotation.set(0.9 * bow, lerp(Math.atan2(d.x, d.z), 1.9, ramp(t, 3.5, 4)), 0, 'YXZ'); walker.g.scale.setScalar(0.66 * Math.max(0.01, Math.min(ramp(t, 0.05, 0.4), out))); walker.walk(t * 10, go > 0 && go < 1 ? 0.7 : 0)
          walker.armL.rotation.z = -2.6 * joy; walker.armR.rotation.z = 2.6 * joy
          const line = ramp(t, 3.8, 4.8) * (1 - ramp(t, 7, 7.5)); tape.visible = line > 0.01; tape.position.set(2.2, 0.62, 0.36); rule.scale.x = Math.max(0.01, 2.36 * line); show(gap, hold(t, 4.8, 5.1, 7, 7.5)); gap.position.y = 0.62
          flashes.forEach((f, i) => { f.visible = t > 5.6 && t < 7.6 && Math.sin(t * 11 + i * 2.3) > 0.8 })
          // One visitor at least.
          const land = ramp(t, 7.6, 8.5) * (1 - ramp(t, 9.5, 10.3)), y0 = low(-0.3, 0.3) + 0.05; fan.position.set(lerp(-0.3, v.x, land), lerp(y0, low(v.x, v.z) + 0.37, land) + 0.5 * hop(t, 7.6, 8.5) + 0.3 * hop(t, 9.5, 10.3), lerp(0.3, v.z, land)); fan.rotation.y = 0.8; fan.flap((t > 7.6 && t < 8.5) || t > 9.5 ? t * 22 : 1.5)
        },
        focus: 0.13, look: [0.6, 0.4, 0.4], photo: 6.4, walk: [[0, -148, 24, 1]],
      })
    }

    // ---------- the swim across Magerøysundet ----------
    {
      const beach = kit.live(root, 4.9, 0, -7.05), line = along([[4.95, -7.75], [4.9, -7.2], [4.75, -6.6], [4.85, -5.9], [5, -5.35], [5.05, -4.9], [5.25, -4.5]]), n = 9
      const deer = Array.from({ length: n }, (_, i) => reindeer(kit, beach, 0, 0, 0, { size: i % 3 === 2 ? 0.45 : 0.66, coat: ['#8a6549', '#c9b49a', '#77563f'][i % 3] }))
      const at0 = (i: number) => 0.015 + 0.012 * i, rings = deer.map(() => { const g = kit.live(beach); kit.ring(g, '#dff3f5', 0.13, 0.013).rotation.x = Math.PI / 2; return g })
      nap('swim', ...deer.slice(1).map((d): Rest => [d, d.head])) // the first one paws the ground
      secret('swim', beach, {
        seconds: 11,
        cues: [[0.2, () => sound.tune('55 57 60 57', { bpm: 200, voice: 'wood', vol: 0.1 })], ...Array.from({ length: n }, (_, i): [number, () => void] => [1.7 + i * 0.36, () => { sound.hiss({ from: 1400, to: 500, dur: 0.3, vol: 0.09 }); splash(4.88, -6.95, 10) }]), [6, () => sound.tune('60:2 64:2 67:2 72:4', { bpm: 130, voice: 'organ', vol: 0.07 })], [8.4, () => { sound.hiss({ from: 3000, to: 1200, dur: 0.6, vol: 0.1 }); splash(5, -5.1, 26, 0.3) }]],
        idle(t) { deer.forEach((d, i) => { d.head.rotation.z = 0.12 * Math.sin(t * 1.3 + i * 2); d.trot(t * 3 + i, i === 0 ? 0.25 * Math.max(0, Math.sin(t)) : 0) }) },
        play(t) {
          deer.forEach((d, i) => {
            const go = part(t, 0.9 + i * 0.36, 7.4 + i * 0.36), back = ramp(t, 10.3, 10.9), k = lerp(at0(i), 0.97 - i * 0.03, go), v = line.getPointAt(k), dir = line.getTangentAt(k), h = height(v.x, v.z), wet = h < 0.02
            const side = 0.13 * ((i % 3) - 1) * (1 + (go > 0 && go < 1 ? 0 : 0.6))
            d.position.set(v.x + side - 4.9, wet ? -0.19 * d.scale.x / 0.66 + 0.02 * Math.sin(t * 5 + i) : h, v.z + 7.05)
            d.rotation.set(0, -Math.atan2(dir.z, dir.x) + (go > 0 ? 0 : 0.5 * Math.sin(i * 3)), wet ? 0.12 : 0)
            // On the far side: one good shake.
            d.rotation.x = go >= 1 ? 0.35 * Math.sin(t * 30 + i) * hold(t, 7.6 + i * 0.36, 7.7 + i * 0.36, 8.2 + i * 0.36, 8.5 + i * 0.36) * (1 - back) : 0
            d.head.rotation.z = wet ? 0.35 : 0; d.trot(t * 9 + i, go > 0 && go < 1 ? (wet ? 0.35 : 0.6) : 0)
            const size = i % 3 === 2 ? 0.45 : 0.66; d.scale.setScalar(size * (t > 10.3 ? (t < 10.9 ? 1 - back + TINY : 1) : 1))
            rings[i].visible = wet && t > 0; rings[i].position.set(d.position.x, 0.015, d.position.z); rings[i].scale.setScalar(1 + 0.25 * Math.sin(t * 6 + i))
          })
        },
        focus: 0.18, look: [0, 0.3, 1], photo: 5,
      })
    }

    // ---------- Honningsvåg ----------
    {
      const town = kit.live(root, 8.6, 0, -8.7), local = (x: number, z: number): V3 => [x - 8.6, height(x, z), z + 8.7]
      const church = kit.live(town, ...local(8.35, -8.85)), body = kit.live(church)
      kit.house(body, '#fbf8f0', 0, 0, { w: 0.36, d: 0.62, h: 0.34, roof: '#4b5058', pitch: 0.75, chimney: false, door: false }); kit.box(body, '#fbf8f0', 0.2, 0.62, 0.2, 0, 0, 0.36); kit.cone(body, '#4b5058', 0.16, 0.42, 0, 0.62, 0.36, 4).rotation.y = Math.PI / 4; kit.box(body, '#7a3f35', 0.1, 0.17, 0.02, 0, 0, 0.465); kit.box(body, kit.window, 0.06, 0.12, 0.21, 0, 0.34, 0.36); kit.box(body, '#9c5a48', 0.07, 0.3, 0.07, 0.12, 0.45, -0.15)
      const plots: V3[] = [[7.5, -8.75, 0.4], [7.75, -9.15, 0.3], [7.3, -9.2, 0.4], [10.05, -8.55, -0.6], [8.95, -8.55, -0.1], [9.35, -8.75, -0.3], [9.4, -8.1, -0.2], [9.75, -8.95, -0.5], [9, -9.05, 0], [9.85, -8.25, -0.6]]
      const built = plots.map(([x, z, turn], i) => { const g = kit.live(town, ...local(x, z)); home(g, 0, 0, turn, i, 0.95, 0); return g })
      const ash = plots.map(([x, z]) => { const g = kit.live(town, ...local(x, z)); kit.disk(g, '#4a4644', 0.25, 0.03, 0, 0, 0, 0.2, 9); kit.box(g, '#8a6a5c', 0.09, 0.36, 0.09, 0.05, 0, -0.05); return g })
      const folk = Array.from({ length: 6 }, (_, i) => kit.person(town, 0, 0, 0, { coat: ['#6a4a3a', '#4b5b6b', '#8a5a3a', '#5a5a4a', '#7a3f4a', '#3f5a4b'][i], size: 0.6, hat: i % 2 ? '#7a7368' : undefined }))
      const loaves = folk.map((p) => { const g = kit.live(p.g, 0, 0.24, 0.12); kit.ball(g, '#c98a45', 0.085, 0, 0, 0, 0.05, 0.05); return g })
      const steam = [0, 1, 2, 3].map(() => { const g = kit.live(town); kit.ball(g, '#fbf3e4', 0.08); return g }), door = local(8.35, -8.33)
      nap('honningsvag', [town])
      act('honningsvag', town, {
        seconds: 11, solo: true, // the town is gone for most of it
        cues: [[0.1, () => sound.hiss({ from: 900, to: 160, dur: 1.4, vol: 0.12 })], [1.6, () => sound.note(48, { voice: 'organ', dur: 2.4, vol: 0.1 })], [2.6, () => sound.note(76, { voice: 'bell', vol: 0.12, dur: 1.2 })], [3.6, () => sound.tune('60 64 67 64', { bpm: 150, voice: 'wood', vol: 0.12 })], ...plots.map(([x, z], i): [number, () => void] => [6 + i * 0.3, () => { sound.note(60 + [0, 2, 4, 7, 9, 12, 14, 16, 19, 24][i], { voice: 'wood', vol: 0.16 }); sparks.burst([x, height(x, z) + 0.2, z], { n: 8, colors: [paints[i % 8], '#fff6dd'], up: 1.1, speed: 0.6, size: 0.035 }) }])],
        play(t) {
          built.forEach((g, i) => { const k = t < 5 ? 1 - ramp(t, 0.1 + i * 0.09, 0.7 + i * 0.09) : pop(part(t, 6 + i * 0.3, 6.5 + i * 0.3)); g.visible = k > 0.01; g.scale.set(1, Math.max(TINY, k), 1) })
          ash.forEach((g, i) => { const k = hold(t, 0.5 + i * 0.09, 0.9 + i * 0.09, 5.8 + i * 0.3, 6 + i * 0.3); show(g, k) })
          const warm = hold(t, 1.8, 2.4, 9.6, 10.4)
          body.scale.set(1 + 0.03 * warm * Math.sin(t * 7), 1 + 0.05 * warm * Math.sin(t * 7 + 1.5), 1)
          steam.forEach((s, i) => { const k = (t * 0.55 + i / 4) % 1; s.visible = warm > 0.05; s.position.set(church.position.x + 0.12 + k * 0.3, church.position.y + 0.75 + k * 0.8, church.position.z - 0.15); s.scale.setScalar(Math.max(TINY, warm * (0.6 + 1.6 * k) * (1 - k * k))) })
          folk.forEach((p, i) => {
            const out = ramp(t, 3 + i * 0.35, 4.2 + i * 0.35), home2 = ramp(t, 6.6 + i * 0.3, 8 + i * 0.3), a = -0.95 + i * 0.38, x0 = lerp(door[0], door[0] + Math.sin(a) * 0.65, out), z0 = lerp(door[2], door[2] + 0.12 + 0.22 * Math.cos(a), out), to = plots[[0, 1, 2, 3, 6, 4][i]]
            const x = lerp(x0, to[0] - 8.6, home2), z = lerp(z0, to[1] + 8.7 + 0.35, home2)
            p.g.visible = out > 0.02 && t < 10.7; p.g.position.set(x, height(x + 8.6, z - 8.7), z); p.g.rotation.y = home2 > 0 && home2 < 1 ? Math.atan2(to[0] - 8.6 - x0, to[1] + 9.05 - z0) : 0
            p.g.scale.setScalar(Math.max(TINY, 0.6 * ramp(t, 3 + i * 0.35, 3.4 + i * 0.35) * (1 - ramp(t, 10.2, 10.6)))); p.walk(t * 10 + i, (out > 0 && out < 1) || (home2 > 0 && home2 < 1) ? 0.6 : 0)
            const eat = hold(t, 4.6 + i * 0.1, 5, 6.2, 6.6); p.armL.rotation.x = p.armR.rotation.x = -1.1; loaves[i].position.y = 0.24 + 0.1 * eat * Math.abs(Math.sin(t * 5 + i)); loaves[i].scale.setScalar(Math.max(TINY, 1 - 0.6 * ramp(t, 4.8, 6.6)))
          })
        },
        focus: 0.19, look: [0, 0.35, 0.3], photo: 5,
      })
      // A cruise ship, longer than the main street.
      const cruise = liner(root, 0.95, '#f4f4f1', 4, '#2f5f9a'); cruise.position.set(9.6, 0, -6.45); cruise.rotation.y = 0.12
      every((t) => { cruise.position.y = 0.01 * Math.sin(t * 0.8) })

      // Bamse, on the quay.
      const quay = kit.live(root, 7.62, height(7.62, -7.72), -7.72), dog = kit.live(quay), chest = kit.live(dog, -0.12, 0.16, 0)
      quay.scale.setScalar(0.85)
      kit.ball(chest, '#f4efe4', 0.19, 0.1, 0.05, 0, 0.12, 0.115); kit.ball(chest, '#a5562e', 0.15, 0, 0.09, 0, 0.1, 0.112)
      const headD = kit.live(chest, 0.3, 0.16, 0); kit.ball(headD, '#a5562e', 0.1, 0, 0, 0, 0.09, 0.085); kit.ball(headD, '#f4efe4', 0.065, 0.07, -0.02, 0, 0.055, 0.05); kit.box(headD, '#f4efe4', 0.09, 0.05, 0.03, 0.03, 0.04, 0); kit.ball(headD, '#1d1a22', 0.022, 0.13, 0, 0); for (const s of [-1, 1]) { kit.ball(headD, '#6b3820', 0.04, -0.02, -0.02, s * 0.09, 0.07, 0.02); kit.ball(headD, '#1d1a22', 0.012, 0.075, 0.03, s * 0.045) }
      const cap = kit.disk(headD, '#6f7a70', 0.095, 0.06, -0.01, 0.055, 0, 0.06, 14); cap.name = 'helmet'; kit.disk(headD, '#6f7a70', 0.12, 0.012, -0.01, 0.05, 0)
      const fore = [-1, 1].map((s) => { const l = kit.live(chest, 0.2, 0, s * 0.07); kit.box(l, '#f4efe4', 0.06, 0.17, 0.055, 0, -0.16, 0); return l }), hind = kit.live(dog); for (const s of [-1, 1]) kit.box(hind, '#a5562e', 0.065, 0.17, 0.06, -0.12, 0, s * 0.07)
      const tail = kit.live(chest, -0.13, 0.08, 0); kit.rod(tail, '#f4efe4', [0, 0, 0], [-0.13, 0.1, 0], 0.028)
      const sailors = [0, 1].map((i) => { const p = kit.person(quay, 0, 0, 0, { coat: '#22335a', trousers: '#22335a', hair: i ? '#c79a4b' : '#5a3b28', size: 0.85 }); kit.disk(p.head, '#f7f5ef', 0.095, 0.04, 0, 0.12, 0, 0.105); kit.disk(p.head, '#22335a', 0.09, 0.03, 0, 0.1, 0); return p })
      const cloud = kit.live(quay, 0.52, 0.2, 0.05); for (let i = 0; i < 6; i++) kit.ball(cloud, '#e9e4d8', 0.11, Math.cos(i) * 0.13, 0.06 * (i % 3), Math.sin(i * 1.1) * 0.12)
      const heart = kit.live(quay, 0.52, 0.75, 0.05); kit.cut(heart, '#e4455a', [[0, -0.1], [0.1, 0.02], [0.07, 0.09], [0, 0.05], [-0.07, 0.09], [-0.1, 0.02]], 0.04)
      nap('bamse', ...sailors.map((p): Rest => [p.g, p.head, p.armR]))
      secret('bamse', quay, {
        seconds: 9,
        cues: [[0.3, () => sound.hiss({ from: 500, to: 900, dur: 0.3, vol: 0.12 })], [0.8, () => sound.note(45, { voice: 'wood', vol: 0.2 })], [1.3, () => sound.hiss({ from: 700, to: 400, dur: 0.4, vol: 0.12 })], [1.7, () => sound.note(50, { voice: 'wood', vol: 0.2 })], [2.5, () => { sound.glide(170, 90, { dur: 0.22, vol: 0.22, type: 'sawtooth' }); sound.glide(180, 95, { dur: 0.25, vol: 0.22, type: 'sawtooth', delay: 0.35 }) }], [3.7, () => sound.note(40, { voice: 'wood', vol: 0.25 })], [5.2, () => sound.tune('67 71 74:2', { bpm: 170, voice: 'glass', vol: 0.1 })]],
        idle(t) { tail.rotation.y = 0.5 * Math.sin(t * 5); headD.rotation.y = 0.35 * Math.sin(t * 0.8); sailors.forEach((p, i) => { p.armR.rotation.x = -1.1 * Math.max(0, Math.sin(t * 1.6 + i * Math.PI)); p.head.rotation.x = 0.1 * Math.sin(t * 5 + i) }) },
        play(t) {
          const fight = hold(t, 0.2, 0.5, 2.5, 2.9), walk = ramp(t, 2.7, 3.4) * (1 - ramp(t, 7.6, 8.6)), stand = hold(t, 3.3, 3.8, 6.9, 7.4)
          sailors.forEach((p, i) => {
            const s = i ? 1 : -1, apart = ramp(t, 2.6, 3) * (1 - ramp(t, 5, 5.6)), gap = 0.2 - 0.06 * fight + 0.05 * apart - 0.05 * hold(t, 5.4, 5.9, 7, 7.6)
            p.g.position.set(0.52 + 0.02 * fight * Math.sin(t * 25), 0.05 * fight * Math.abs(Math.sin(t * 13 + i)), 0.05 + s * gap); p.g.rotation.set(0, i ? Math.PI : 0, 0)
            p.g.rotation.y += lerp(0, i ? 1.57 - 0.4 : -1.57 + 0.4, stand)
            p.armR.rotation.x = -1.6 * fight * Math.abs(Math.sin(t * 14 + i * 1.5)) - 0.4 * stand; p.armL.rotation.x = -1.6 * fight * Math.abs(Math.cos(t * 14 + i)); p.head.rotation.x = 0.45 * hold(t, 3.8, 4.2, 5.2, 5.6)
          })
          show(cloud, fight * 1.15); cloud.rotation.y = t * 7
          dog.position.set(0.2 * walk, 0, 0.05 * walk); chest.rotation.z = 1.12 * stand; headD.rotation.set(0, 0, -1 * stand + 0.25 * hop(t, 2.4, 2.65) + 0.25 * hop(t, 2.75, 3)); fore.forEach((l, i) => { l.rotation.z = 0.75 * stand + (walk > 0 && walk < 1 ? 0.5 * Math.sin(t * 14 + i * 3) : 0); l.rotation.x = (i ? -1 : 1) * 0.5 * stand })
          tail.rotation.y = 0.8 * Math.sin(t * 14) * ramp(t, 4.4, 5) * (1 - ramp(t, 8.4, 8.9))
          const love = hold(t, 5.2, 5.6, 7.2, 7.8); show(heart, love); heart.position.y = 0.72 + 0.15 * part(t, 5.2, 7.8)
        },
        focus: 0.095, look: [0.35, 0.3, 0.05], photo: 5.6,
      })
    }

    // ---------- Hammerfest: the first electric street lights ----------
    {
      const bay = kit.live(root, -4.2, 0, -4.95), spots: V2[] = [[-4.95, -3.85], [-4.5, -4], [-4.2, -4.35], [-4.08, -4.72], [-4.05, -5.08], [-4.18, -5.42], [-4.5, -5.72], [-4.92, -5.95], [-5.3, -6.15]]
      const lamps = spots.map(([x, z]) => { const g = kit.live(bay, x + 4.2, Math.max(0.12, height(x, z)), z + 4.95); kit.rod(g, '#2f3440', [0, 0, 0], [0, 0.5, 0], 0.016); kit.rod(g, '#2f3440', [0, 0.5, 0], [0.09, 0.53, 0], 0.012); kit.cone(g, '#2f3440', 0.05, 0.05, 0.1, 0.5, 0, 9); kit.ball(g, kit.glow('#ffe2a0', '#fff3d6'), 0.032, 0.1, 0.49, 0); const on = kit.live(g, 0.1, 0.48, 0); kit.ball(on, kit.lit('#fff2b8'), 0.055); kit.halo(on, '#ffc65c', 0.95, 0, 0, 0, { always: true, strength: 0.75 }); return { g, on } })
      // The polar night, lowered over the town for the occasion.
      const dark = new T.MeshBasicMaterial({ color: '#0b1233', transparent: true, opacity: 0, side: T.BackSide, depthWrite: false }), dome = kit.live(bay, 0.35, -0.05, -0.05); const shell = new T.Mesh(new T.SphereGeometry(1.75, 32, 20, 0, TAU, 0, Math.PI / 2), dark); shell.userData.keep = true; dome.add(shell)
      const shade = kit.live(bay, 0.35, 0, -0.05), veil = new T.MeshBasicMaterial({ color: '#0b1233', transparent: true, opacity: 0, depthWrite: false }), front = new T.Mesh(new T.SphereGeometry(1.76, 32, 20, 0, TAU, 0, Math.PI / 2), veil); front.userData.keep = true; shade.add(front)
      const stars = kit.live(dome); for (let i = 0; i < 26; i++) { const a = dice(i, 3) * TAU, e = 0.25 + dice(i, 8) * 1.1; kit.ball(stars, kit.lit('#ffffff'), 0.013, Math.cos(a) * Math.cos(e) * 1.7, Math.sin(e) * 1.7, Math.sin(a) * Math.cos(e) * 1.7) }
      const wheel = kit.live(bay, 1.05, height(-3.15, -4.75) + 0.25, 0.32); kit.ring(wheel, '#6b4a35', 0.2, 0.025); for (let i = 0; i < 4; i++) { const b = kit.box(wheel, '#8a6243', 0.4, 0.05, 0.05, 0, -0.025, 0); b.rotation.z = (i * Math.PI) / 4 }
      const folk = Array.from({ length: 5 }, (_, i) => kit.person(bay, 0, 0, 0, { coat: ['#3b2f3a', '#5b3a2a', '#2f4a4a', '#6b2f3a', '#3a3f5a'][i], size: 0.62, hat: i % 2 ? '#8a7a68' : '#5a3b3b' }))
      nap('hammerfest', [bay])
      act('hammerfest', bay, {
        seconds: 11,
        cues: [[0.2, () => sound.glide(300, 90, { dur: 1.2, vol: 0.09 })], [1.7, () => sound.hiss({ from: 400, to: 900, dur: 1.6, vol: 0.08 })], ...lamps.map((_, i): [number, () => void] => [3 + i * 0.36, () => sound.note(60 + [0, 4, 7, 12, 16, 19, 24, 28, 31][i], { voice: 'glass', vol: 0.12 })]), [6.7, () => { sound.tune('72:.5 76:.5 79:.5 84:2', { bpm: 200, voice: 'brass', vol: 0.08 }); for (const x of [-4.4, -3.8]) sparks.burst([x, 0.9, -5], { n: 14, colors: ['#ffe08a', '#ffffff'], up: 1.3 }) }]],
        play(t) {
          const gloom = hold(t, 0.1, 1.5, 9.4, 10.8)
          dark.opacity = 0.8 * gloom; veil.opacity = 0.5 * gloom; dome.visible = shade.visible = gloom > 0.01; stars.visible = gloom > 0.4
          lamps.forEach(({ on }, i) => { const a = 3 + i * 0.36, k = t > a && t < 10 ? (t < a + 0.3 ? 0.35 + 0.65 * Math.abs(Math.sin((t - a) * 28)) : 1) : 0; show(on, k * (1 - ramp(t, 9.6, 10))) })
          show(wheel, hold(t, 1.2, 1.7, 9.6, 10.2)); wheel.rotation.z = -t * lerp(0.6, 3, ramp(t, 1.8, 3.4))
          folk.forEach((p, i) => { const x = -3.86 + 0.13 * Math.sin(i * 2), z = -5.5 + i * 0.27, k = hold(t, 1.2 + i * 0.15, 1.7 + i * 0.15, 9.5, 10), joy = hold(t, 6.6, 7, 8.8, 9.3); p.g.visible = k > 0.01; p.g.position.set(x + 4.2, height(x, z) + 0.12 * joy * Math.abs(Math.sin(t * 7 + i)), z + 4.95); p.g.scale.setScalar(Math.max(TINY, k * 0.62)); p.g.rotation.y = -1.2 + 0.5 * Math.sin(i); p.head.rotation.x = -0.45 * hold(t, 3, 3.4, 8, 8.6); p.armL.rotation.z = -2.6 * joy; p.armR.rotation.z = 2.6 * joy })
        },
        focus: 0.22, look: [0.2, 0.4, 0.1], photo: 7,
      })

      // The fence, the grate and the reindeer.
      const fx = -3.35, fz = -2.2, gate = kit.live(root, fx, height(fx, fz), fz), y0 = gate.position.y, g = (x: number, z: number) => height(fx + x, fz + z) - y0
      const run = (pts: V2[]) => pts.forEach(([x, z], i) => { kit.rod(gate, '#8a6a4a', [x, g(x, z) - 0.02, z], [x, g(x, z) + 0.26, z], 0.016); if (i) { const [a, b] = pts[i - 1]; for (const h of [0.09, 0.16, 0.23]) kit.rod(gate, '#d9dde0', [a, g(a, b) + h, b], [x, g(x, z) + h, z], 0.006) } })
      const dirX = -0.95, dirZ = -0.31 // the road runs into town this way
      const across = (k: number): V2 => [-dirZ * k, dirX * k]
      run([0.2, 0.42, 0.64, 0.86, 1.08, 1.3].map(across)); run([-0.2, -0.42, -0.62, -0.8].map(across))
      const grate = kit.group(gate, 0, g(0, 0) + 0.05, 0); grate.rotation.y = Math.atan2(dirX, dirZ); kit.box(grate, '#22242a', 0.32, 0.012, 0.3); for (let i = 0; i < 7; i++) kit.box(grate, '#aeb4ba', 0.32, 0.018, 0.018, 0, 0.004, -0.13 + i * 0.043)
      const deer = reindeer(kit, gate, 0, 0, 0, { size: 0.85, coat: '#a98a6a' }), garden = kit.live(gate, -0.78, g(-0.78, 0.26), 0.26), blooms = [0, 1, 2, 3, 4].map((i) => { const b = kit.live(garden, -0.16 + i * 0.08, 0.05, 0.02 * (i % 2)); kit.rod(b, '#5a8a4a', [0, 0, 0], [0, 0.12, 0], 0.01); kit.ball(b, ['#e4455a', '#f2c13c', '#b45ac0', '#f2f0ea', '#ef7f3a'][i], 0.042, 0, 0.14, 0); return b })
      kit.box(garden, '#8a5a3a', 0.46, 0.07, 0.14)
      const lady = kit.person(gate, 0, 0, 0, { coat: '#4f7fa8', hair: '#c9c4bd', size: 0.85 }), broom = kit.live(lady.armR, 0.03, -0.14, 0); kit.rod(broom, '#c9a06a', [0, -0.2, 0], [0, 0.22, 0], 0.012); kit.cone(broom, '#d8b45c', 0.07, 0.14, 0, 0.18, 0, 8)
      const start: V2 = [-dirX * 0.55, -dirZ * 0.55], eat: V2 = [-0.55, 0.04]
      const spot = (k: number): V2 => k < 0.55 ? [lerp(start[0], dirX * 0.3, k / 0.55), lerp(start[1], dirZ * 0.3, k / 0.55)] : [lerp(dirX * 0.3, eat[0], (k - 0.55) / 0.45), lerp(dirZ * 0.3, eat[1], (k - 0.55) / 0.45)]
      nap('fence', [garden])
      secret('fence', gate, {
        seconds: 11,
        cues: [...Array.from({ length: 8 }, (_, i): [number, () => void] => [1 + i * 0.4, () => sound.note([72, 74, 72, 76, 74, 77, 76, 79][i], { voice: 'glass', dur: 0.15, vol: 0.09 })]), ...[4.9, 5.3, 5.7, 6.1, 6.5].map((a): [number, () => void] => [a, () => sound.hiss({ from: 2200, to: 1300, dur: 0.12, vol: 0.12 })]), [7, () => sound.glide(500, 900, { dur: 0.35, vol: 0.1, type: 'triangle' })], ...[7.5, 7.7, 7.9, 8.1, 8.3, 8.5].map((a, i): [number, () => void] => [a, () => sound.note(i % 2 ? 50 : 55, { voice: 'wood', vol: 0.16, dur: 0.1 })])],
        idle(t) { deer.head.rotation.z = -0.35 + 0.35 * Math.sin(t * 0.9); deer.trot(t * 2, 0.1) },
        play(t) {
          const go = part(t, 0.8, 4.4), back = part(t, 7.3, 9.4), k = go * (1 - back), [x, z] = spot(k), [nx, nz] = spot(Math.min(1, k + 0.02)), [px, pz] = spot(Math.max(0, k - 0.02)), s = back > 0 && back < 1 ? -1 : 1
          const over = hold(Math.hypot(x, z), -1, -0.9, 0.18, 0.3), tip = over * (go < 1 ? 1 : 0.2)
          deer.position.set(x, g(x, z) + 0.05 + 0.05 * tip * Math.abs(Math.sin(t * 7.9)) + (back > 0 && back < 1 ? 0.12 * Math.abs(Math.sin(t * 11)) : 0), z)
          deer.rotation.set(0.14 * tip * Math.sin(t * 4), -Math.atan2(s * (nz - pz), s * (nx - px)), 0.1 * tip * Math.sin(t * 7.9))
          deer.trot(t * (back > 0 ? 18 : 6), (go > 0 && go < 1) || (back > 0 && back < 1) ? 0.55 : 0); deer.head.rotation.z = -0.35 - 0.55 * hold(t, 4.5, 4.8, 6.8, 7) + 0.2 * Math.sin(t * 15) * hold(t, 4.8, 4.9, 6.7, 6.9) + 0.5 * hold(t, 7, 7.1, 7.4, 7.6)
          blooms.forEach((b, i) => show(b, t < 4 ? 1 : Math.max(1 - ramp(t, 4.8 + i * 0.4, 4.95 + i * 0.4), pop(part(t, 10 + i * 0.12, 10.5 + i * 0.12)))))
          const come = ramp(t, 6.6, 7.3), chase = ramp(t, 7.4, 8.6), leave = ramp(t, 9.6, 10.4), lx = lerp(-1.05, lerp(-0.95, -0.45, chase), come), lz = lerp(0.12, lerp(0.06, -0.06, chase), come)
          lady.g.visible = t > 6.4 && t < 10.5; lady.g.position.set(lx, g(lx, lz) + 0.03, lz); lady.g.rotation.y = 1.6; lady.g.scale.setScalar(0.85 * Math.max(TINY, ramp(t, 6.4, 6.7) * (1 - leave))); lady.walk(t * 13, come < 1 || (chase > 0 && chase < 1) ? 0.7 : 0)
          lady.armR.rotation.x = -2.2 + 0.6 * Math.sin(t * 12) * (1 - ramp(t, 8.8, 9.2)); lady.armL.rotation.x = -0.9
        },
        focus: 0.12, look: [-0.35, 0.25, 0], photo: 5.6,
      })

      // The Royal and Ancient Polar Bear Society.
      const club = kit.live(root, -4.62, height(-4.62, -4.42), -4.3), bear = kit.live(club, 0.08, 0, 0.12), white = '#f6f4ec'
      kit.lathe(bear, white, [[0, 0], [0.13, 0], [0.16, 0.16], [0.12, 0.34], [0, 0.4]], 0, 0.08, 0, 14); for (const s of [-1, 1]) kit.ball(bear, white, 0.07, s * 0.08, 0.05, 0.03, 0.08)
      const bh = kit.live(bear, 0, 0.5, 0.02); kit.ball(bh, white, 0.1); kit.ball(bh, '#e9e4d6', 0.05, 0, -0.02, 0.09, 0.04, 0.05); kit.ball(bh, '#1d1a22', 0.018, 0, 0, 0.14); for (const s of [-1, 1]) { kit.ball(bh, white, 0.032, s * 0.07, 0.09, 0); kit.ball(bh, '#1d1a22', 0.012, s * 0.04, 0.03, 0.085) }
      const paws = [-1, 1].map((s) => { const a = kit.live(bear, s * 0.12, 0.4, 0.02); kit.rod(a, white, [0, 0, 0], [s * 0.05, -0.18, 0.05], 0.045); return a }), stamp = kit.live(paws[1], 0.06, -0.2, 0.08); kit.box(stamp, '#c8372d', 0.03, 0.3, 0.03, 0, -0.04, 0); const no = kit.live(stamp, 0, 0.3, 0); kit.sign(no, 'NO', 0.17, 0, 0, 0.02, { bg: '#fff6df', ink: '#c8372d', font: '900 100px system-ui, sans-serif' })
      const king = kit.person(club, 0, 0, 0, { coat: '#fbfbf7', trousers: '#fbfbf7', hair: '#1c171c', size: 0.86 }); kit.ball(king.head, '#1c171c', 0.055, 0, 0.16, 0.05, 0.035); for (const s of [-1, 1]) kit.box(king.head, '#1c171c', 0.02, 0.06, 0.04, s * 0.08, 0.03, 0.02); kit.box(king.g, '#e2b04a', 0.17, 0.03, 0.12, 0, 0.19, 0); kit.box(king.head, '#33405a', 0.13, 0.03, 0.02, 0, 0.06, 0.085)
      const mail = kit.live(king.armL, -0.03, -0.17, 0.04); kit.box(mail, '#fff6df', 0.13, 0.09, 0.01, 0, 0, 0); kit.ball(mail, '#c8372d', 0.016, 0, 0.045, 0.01)
      secret('bears', club, {
        seconds: 10, solo: true, // they walk through the winter night in Hammerfest
        cues: [[0.2, () => sound.tune('48 48 51 53 48 48 55 53', { bpm: 250, voice: 'brass', vol: 0.08 })], [2.2, () => sound.tune('60:.5 63:.5 65:.5 66:.5 65:.5 63:.5 60', { bpm: 210, voice: 'wood', vol: 0.14 })], [5.1, () => { sound.note(38, { voice: 'brass', vol: 0.18, dur: 0.6 }); sound.note(37, { voice: 'brass', vol: 0.18, dur: 0.9, delay: 0.5 }) }], [7.2, () => sound.tune('67 65 63 60:2', { bpm: 170, voice: 'glass', vol: 0.09 })]],
        idle(t) { paws[0].rotation.x = -1.2 * hold(Math.sin(t * 0.8), 0.2, 0.5, 2, 3); paws[0].rotation.z = -0.5 * paws[0].rotation.x * -1 + 0.3 * Math.sin(t * 7) * (paws[0].rotation.x < -0.1 ? 1 : 0); bh.rotation.y = 0.25 * Math.sin(t * 0.6) },
        play(t) {
          const on = t > 0.05 && t < 9.7, come = ramp(t, 0.1, 1.9), leave = ramp(t, 7.4, 9.5), dance = hold(t, 2, 2.3, 4.7, 5), sad = hold(t, 5.4, 5.8, 9.6, 9.9), k = come * (1 - leave)
          king.g.visible = on; king.g.position.set(lerp(0.75, 0.18, k), height(-4.62 + lerp(0.75, 0.18, k), -4.3 + lerp(-0.45, 0.46, k)) - club.position.y + 0.05 * dance * Math.abs(Math.sin(t * 9)), lerp(-0.45, 0.46, k))
          king.g.scale.setScalar(0.86 * Math.max(TINY, Math.min(ramp(t, 0.05, 0.3), 1 - ramp(t, 9.3, 9.65)))); king.g.rotation.y = leave > 0 ? 2.6 : lerp(-0.6, 2.9, ramp(t, 1.7, 2.1)) + dance * (0.9 * Math.sin(t * 9)) + TAU * ramp(t, 3.4, 3.9)
          king.walk(t * 11, (come < 1 || (leave > 0 && leave < 1)) ? 0.6 : 0); king.legL.rotation.z = -0.35 * dance * Math.abs(Math.sin(t * 9)); king.legR.rotation.z = 0.35 * dance * Math.abs(Math.cos(t * 9)); if (dance > 0) king.armR.rotation.z = 2.4 * dance * Math.abs(Math.sin(t * 4.5)); else king.armR.rotation.z = 0
          king.armL.rotation.x = -1.5 * hold(t, 4.6, 5, 5.8, 6.2); king.head.rotation.x = 0.5 * sad
          const say = hold(t, 4.8, 5.1, 7.2, 7.6); paws[1].rotation.x = -0.5 * say; paws[1].rotation.z = 0; show(stamp, say); paws[0].rotation.set(0, 0, 0); bh.rotation.y = 0.55 * Math.sin(t * 9) * hold(t, 5, 5.2, 6.4, 6.7); bear.position.y = 0.04 * dance * Math.abs(Math.sin(t * 9)); bear.rotation.y = 0.2
        },
        focus: 0.1, look: [0.15, 0.32, 0.25], photo: 5.6,
      })

      // The meridian column, across the bay at Fuglenes. From here the triangles run south.
      const mx = -5.5, mz = -6.35, pillar = kit.live(root, mx, height(mx, mz), mz)
      kit.box(pillar, '#a7a29a', 0.24, 0.07, 0.24); kit.box(pillar, '#b8786a', 0.15, 0.08, 0.15, 0, 0.07, 0); kit.disk(pillar, '#b8786a', 0.055, 0.42, 0, 0.15, 0, 0.048, 14); kit.disk(pillar, '#c9c3b6', 0.08, 0.03, 0, 0.57, 0); const orb = kit.live(pillar, 0, 0.7, 0); kit.ball(orb, '#4f8a78', 0.1); kit.ring(orb, '#e2b04a', 0.105, 0.008).rotation.x = Math.PI / 2; kit.ring(orb, '#e2b04a', 0.105, 0.008)
      const pts: V3[] = [[0, 0.62, 0], [1.7, 1.9, 1.5], [-0.3, 2.4, 3.6], [2.6, 2.2, 4.6], [1.2, 3.2, 7], [3.9, 2.3, 8.2], [1.4, 1.9, 10.8], [4.6, 1.8, 12.4], [1.6, 2.4, 15.2], [5, 1.4, 17], [2.4, 1.6, 20], [5.8, 1.2, 21.4]].map(([x, y, z]) => [x * 0.8, Math.max(y * 0.8, 0.5), z * 0.6] as V3)
      const beam = kit.lit('#ffe27a'), legs: { g: T.Object3D; at: number }[] = [], ends = pts.map(([x, y, z]) => { const e = kit.live(pillar, x, y, z); kit.ball(e, kit.lit('#ffffff'), 0.09); kit.halo(e, '#ffd76a', 0.7, 0, 0, 0, { always: true, strength: 0.6 }); return e })
      pts.forEach((p, i) => { for (const j of [i - 1, i - 2]) if (j >= 0) { const g = kit.live(pillar, ...pts[j]), d = new T.Vector3(...p).sub(new T.Vector3(...pts[j])); const m = kit.disk(g, beam, 0.028, 1, 0, 0, 0, 0.028, 6); m.scale.y = 1; g.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize()); g.userData.len = d.length(); legs.push({ g, at: 1 + i * 0.42 }) } })
      const sage = kit.person(pillar, 0.26, 0, 0.12, { coat: '#3b3f55', hair: '#d9d4c8', size: 0.8, turn: 0.3 }), glass = kit.live(sage.armR, 0.02, -0.14, 0); kit.rod(glass, '#c99a45', [0, 0, 0], [0, -0.22, 0], 0.022)
      secret('arc', pillar, {
        seconds: 10,
        cues: pts.map((_, i): [number, () => void] => [1 + i * 0.42, () => sound.note(62 + [0, 3, 7, 10, 12, 15, 19, 22, 24, 27, 31, 34][i], { voice: 'glass', vol: 0.11, dur: 0.7 })]).concat([[6.6, () => sound.tune('62:.5 69:.5 74:.5 78:2', { bpm: 180, voice: 'bell', vol: 0.12 })]]),
        idle(t) { orb.rotation.y = t * 0.6 },
        play(t) {
          const off = 1 - ramp(t, 8.8, 9.7)
          legs.forEach(({ g, at }) => { const k = ramp(t, at - 0.35, at); g.visible = k > 0.01 && off > 0.01; g.scale.set(off, Math.max(TINY, k * (g.userData.len as number)), off) })
          ends.forEach((e, i) => show(e, pop(part(t, 1 + i * 0.42, 1.3 + i * 0.42)) * off * (t > 1 + i * 0.42 ? 1 : 0)))
          orb.rotation.y = TAU * 2 * ramp(t, 6, 9.8); const squash = hold(t, 6.6, 7.2, 8.6, 9.2); orb.scale.set(1 + 0.75 * squash, 1 + 0.45 * squash, 1 + 0.75 * squash)
          show(sage.g, hold(t, 0, 0.3, 9.2, 9.8) * 0.8); sage.armR.rotation.x = -1.6 * hold(t, 0.4, 0.8, 8.4, 9); sage.g.rotation.y = 0.3 + 0.4 * Math.sin(t * 0.9)
        },
        focus: 0.55, look: [2, 0.4, 4.2], photo: 6.8,
      })
    }

    // ---------- Melkøya ----------
    {
      const isle = kit.live(root, -7.4, 0, -6.9), steel = '#c3cad0', y = G
      kit.area(isle, '#a5a196', [[-0.72, -0.05], [-0.25, -0.6], [0.4, -0.52], [0.62, 0], [0.32, 0.55], [-0.4, 0.52]], { y: y - 0.02, h: 0.03 })
      for (const x of [-0.38, 0.02]) { kit.disk(isle, '#e9ecec', 0.19, 0.3, x, y, 0.22, 0.19, 24); kit.ball(isle, '#e9ecec', 0.19, x, y + 0.3, 0.22, 0.08) }
      kit.box(isle, '#5e6b76', 0.62, 0.12, 0.26, -0.1, y, -0.2); for (let i = 0; i < 5; i++) { kit.disk(isle, i % 2 ? '#8f9aa3' : steel, 0.045, 0.45 + 0.13 * (i % 3), -0.34 + i * 0.12, y + 0.1, -0.2, 0.045, 10); kit.rod(isle, '#e0a53a', [-0.34 + i * 0.12, y + 0.35, -0.2], [-0.22 + i * 0.12, y + 0.35, -0.2], 0.014) } kit.box(isle, kit.window, 0.56, 0.03, 0.27, -0.1, y + 0.05, -0.2)
      kit.rod(isle, '#8b949b', [0.42, y, -0.28], [0.42, y + 1.05, -0.28], 0.025); for (const s of [-1, 1]) kit.rod(isle, '#8b949b', [0.42 + s * 0.12, y, -0.28], [0.42, y + 0.8, -0.28], 0.01)
      const flame = kit.live(isle, 0.42, y + 1.05, -0.28); kit.cone(flame, kit.lit('#ff8a2a'), 0.055, 0.24, 0, 0, 0, 7); kit.cone(flame, kit.lit('#ffe08a'), 0.03, 0.14, 0, 0, 0.02, 7); kit.halo(flame, '#ff9a3c', 1.1, 0, 0.1, 0, { always: true, strength: 0.55 })
      kit.box(isle, '#8d7a5e', 0.1, 0.05, 0.42, -0.2, 0.14, 0.68)
      // A tanker with four round tanks, and the pipe from the west.
      const ship = kit.live(isle), PW: V3[] = [[-0.62, 0.25, -0.1], [-0.95, 0.06, -0.2], [-1.6, 0.05, -0.7], [-2.4, 0.05, -1.5], [-3.4, 0.05, -2.2]]
      kit.area(ship, '#b0392e', [[-0.62, -0.13], [0.42, -0.13], [0.68, 0], [0.42, 0.13], [-0.62, 0.13]], { h: 0.16, y: -0.03, soft: false }); const tanks = [0, 1, 2, 3].map((i) => { const g = kit.live(ship, -0.28 + i * 0.21, 0.14, 0); kit.ball(g, '#f3f1ea', 0.1); return g }); kit.box(ship, '#ffffff', 0.13, 0.24, 0.2, -0.52, 0.12, 0); kit.box(ship, kit.window, 0.135, 0.04, 0.205, -0.52, 0.28, 0)
      const pipe = kit.live(isle); kit.tube(pipe, '#e8b23c', PW, 0.028)
      const run = new T.CatmullRomCurve3(PW.map((p) => new T.Vector3(...p))), gas = Array.from({ length: 6 }, () => { const g = kit.live(isle); kit.ball(g, kit.lit('#9fe8d8'), 0.09); return g })
      const balloon = kit.live(isle, -0.1, 1.5, -0.1), skin = kit.glass('#9fe8d8', 0.55), sphere = kit.ball(balloon, skin, 1); sphere.name = 'gas'; const frost = kit.live(isle, -0.1, 0, -0.1); kit.ball(frost, kit.lit('#bfeaff'), 0.075); kit.halo(frost, '#9fdcff', 0.6, 0, 0, 0, { always: true, strength: 0.7 })
      const burn = (t: number) => { flame.scale.set(1 + 0.15 * Math.sin(t * 17), 1 + 0.3 * Math.sin(t * 13), 1); flame.rotation.z = -0.25 + 0.15 * Math.sin(t * 7) }
      nap('melkoya', [isle, flame])
      act('melkoya', isle, {
        seconds: 12,
        cues: [[0.2, () => sound.glide(90, 160, { dur: 2, vol: 0.14, type: 'triangle' })], ...[0.8, 1.2, 1.6, 2, 2.4, 2.8].map((a, i): [number, () => void] => [a, () => sound.note(48 + i * 2, { voice: 'organ', dur: 0.3, vol: 0.1 })]), [4.6, () => sound.glide(900, 140, { dur: 1.6, vol: 0.12 })], [6.2, () => { sound.note(96, { voice: 'glass', vol: 0.16 }); sparks.burst([-7.5, 1.5, -7], { n: 22, colors: ['#ffffff', '#bfeaff'], up: 0.8, speed: 1, gravity: 1.5 }) }], ...[7.5, 7.9, 8.3, 8.7].map((a, i): [number, () => void] => [a, () => sound.note(67 + i * 3, { voice: 'wood', vol: 0.14 })]), [9.6, () => sound.note(41, { voice: 'brass', dur: 1.1, vol: 0.14 })]],
        idle: burn,
        play(t) {
          burn(t)
          show(pipe, 1); pipe.visible = t > 0 && t < 11.6
          gas.forEach((g, i) => { const k = part(t, 0.4 + i * 0.4, 2.8 + i * 0.4); g.visible = k > 0 && k < 1; g.position.copy(run.getPointAt(1 - k)); g.position.y += 0.05; g.scale.setScalar(1 + 0.4 * Math.sin(t * 9 + i)) })
          const fill = ramp(t, 2.6, 4.5), cold = ramp(t, 4.7, 6.2), r = 0.75 * fill * (1 - cold) + TINY; balloon.visible = t > 2.6 && t < 6.2; balloon.scale.set(r * (1 + 0.05 * Math.sin(t * 6)), r, r)
          const drop = ramp(t, 6.8, 7.4); frost.visible = t > 6 && t < 7.5; frost.position.set(-0.1, lerp(1.5, 0.5, drop), lerp(-0.1, 0.22, drop)); frost.scale.setScalar(1 + 0.6 * hop(t, 6, 6.6))
          const go = ramp(t, 9.4, 11.7), back = t > 11.75 || t === 0
          ship.position.set(back ? -0.15 : lerp(-0.15, -1.9, go), 0.01, back ? 0.98 : lerp(0.98, 1.25, go)); ship.rotation.y = 0; ship.scale.setScalar(back ? 1 : Math.max(TINY, 1 - ramp(t, 11.3, 11.7)))
          if (go > 0 && !back) ship.rotation.y = -Math.PI * 0.94 * ramp(t, 9.4, 10.6)
          tanks.forEach((k, i) => k.scale.setScalar(t > 7 && t < 11.7 ? 0.7 + 0.3 * pop(part(t, 7.5 + i * 0.4, 8 + i * 0.4)) : t > 0 && t <= 7 ? 1 - 0.3 * ramp(t, 0, 0.5) : 1))
        },
        focus: 0.2, look: [-0.4, 0.7, 0], photo: 4.4,
      })
    }

    // A few clouds, and the small plane that goes from town to town.
    for (const [x, y, z, k] of [[-9, 6.5, -13, 1.1], [11, 7, -15, 1.3], [11.5, 5.2, -1, 0.9]]) { const c = kit.cloud(root, x, y, z, k); every((t) => { c.position.x = x + 0.7 * Math.sin(t * 0.05 + z) }) }
    const wing = plane(kit, root), air = along([[-4, -3], [-1, -8.6], [4, -9.4], [9, -11.4], [11, -8], [8, -4.4], [3, -3], [-1, 0.6], [-4.6, 0]], true)
    every((t) => { const k = (t / 46) % 1, d = air.getTangentAt(k); wing.position.copy(air.getPointAt(k)); wing.position.y = 3.2 + 0.5 * Math.sin(k * TAU * 2); wing.rotation.set(0.25 * Math.sin(k * TAU * 3), -Math.atan2(d.z, d.x), 0.1 * Math.cos(k * TAU * 2), 'YXZ') })
  },
})
