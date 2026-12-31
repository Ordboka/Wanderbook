import * as T from 'three'
import { defineScene } from '@/core/types'
import { TAU, dice, hold, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import * as vehicles from '@/locations/norway/vehicles'
import { reindeer } from '../shared'
import { makeStage } from './alta/stage'
import { divorce } from './border-show'
import { coast } from './coast'
import { OVAL, at, makeGround, type Site, type Village } from './ground'
import { inland } from './inland'
import place from './location'
import { stiff } from './nordkapp/rest'
import { aurora, birch, camper, lavvu, pine, plane, smoke } from './shared'
import { tour, traffic } from './ways'

const spots = {
  vidda: at(69.66, 24.35), kautokeino: at(69.08, 23.8), silver: at(69.12, 22.6), pines: at(70.17, 24.45), trolls: at(70.29, 25.08), whales: at(71.0, 27.95),
  kinnarodden: at(71.12, 27.6), berlevag: at(70.9, 29.05), tana: at(70.2, 28.187), plane: at(70.62, 29.55), divorce: at(69.68, 22.52),
} satisfies Record<string, P2>
const site = ([x, z]: P2, r: number, y: number, soft?: number): Site => ({ x, z, r, y, soft })

export default defineScene(place, {
  // The whole of it, with north at the top: five fingers in the Barents Sea, and a high plain that burns.
  view: { yaw: 0, pitch: 47, distance: 55, target: [0, 0, -0.6], portrait: { yaw: 0, pitch: 58, distance: 72, target: [0, 0, -1] } },
  sky: { day: ['#5b97c4', '#e9ece4'], night: ['#060d26', '#24405f'] },
  air: ['gale', 'waves', 'bells'],
  nearby: { plane: 'plane', berlevag: 'choir', kinnarodden: 'kittiwakes', trolls: 'troll', tana: 'river', whales: 'whale' },
  build(world) {
    const { kit, root, every, night } = world
    kit.island(root, { ...OVAL, top: kit.water('#1f5f86', '#6fb4c6'), soil: '#7a5a48', rock: '#5f656e' })
    const doors = [[69.93, 23.3], [71.08, 25.75], [69.4, 25.5], [69.7, 30]].map(([a, b]) => at(a, b))
    const villages: Village[] = [[69.01, 23.1, 7], [69.44, 23.62, 4], [70.05, 25.05, 6], [70.97, 27.85, 4], [70.94, 27.35, 4], [70.86, 29.45, 4], [70.55, 30.0, 4], [70.36, 31.0, 5], [70.08, 29.72, 7], [70.18, 28.4, 4], [70.48, 22.2, 3], [70.98, 24.7, 3], [70.24, 22.4, 3], [70.42, 24.6, 3], [70.45, 27.2, 3], [70.32, 25.65, 3], [69.96, 29.6, 3], [69.69, 29.35, 3], [70.17, 28.58, 3], [70.67, 23.75, 6], [69.5, 25.6, 5], [70.05, 23.1, 3], [70.9, 25.6, 4], [71.06, 28.2, 3], [69.4, 26.0, 2], [69.35, 29.55, 2], [70.45, 25.15, 2], [70.02, 27.35, 2]]
    const herds = [[69.53, 24.92, 6, 1], [69.13, 25.25, 6, 2], [70.02, 26.0, 7, 3], [70.25, 27.2, 5, 4], [70.432, 28.93, 4, 5], [70.6, 26.35, 5, 6], [69.78, 25.55, 5, 7], [69.05, 24.66, 6, 8], [70.58, 24.79, 4, 9]].map(([la, lo, n, s]) => { const [x, z] = at(la, lo); return { x, z, n, s } })
    const pickers = [[69.3, 25.05], [70.2, 26.55]].map(([a, b]) => at(a, b)), tents = [[69.42, 24.45], [69.31, 24.72], [70.3, 26.35], [69.55, 23.15], [70.42, 29.3]].map(([a, b]) => at(a, b))
    const keep = [...doors.map(([x, z]): [number, number, number] => [x, z, 0.75]), ...([['vidda', 1.65], ['kautokeino', 1.5], ['silver', 1.5], ['pines', 1.05], ['trolls', 1], ['whales', 1.5], ['kinnarodden', 0.7], ['berlevag', 1.35], ['tana', 1.3], ['plane', 1.25], ['divorce', 1.3]] as const).map(([id, r]): [number, number, number] => [...spots[id], r]), [spots.kautokeino[0] - 1.3, spots.kautokeino[1] + 0.4, 1.4], [spots.kautokeino[0] + 1.3, spots.kautokeino[1] + 0.4, 1.4], [spots.berlevag[0], spots.berlevag[1] + 1.7, 1.3], [spots.whales[0] - 0.55, spots.whales[1] + 1.6, 1.4], [spots.pines[0] + 0.1, spots.pines[1] + 1.7, 1.2], [spots.silver[0] + 1.2, spots.silver[1] + 1.2, 0.45], [spots.plane[0] + 1.25, spots.plane[1] - 0.2, 1.1], [spots.plane[0] - 1.1, spots.plane[1] + 0.4, 0.8], [...at(70.38, 30.81), 0.45], ...herds.map(({ x, z, n }) => [x, z, 0.62 * Math.sqrt(n) - 0.15]), ...pickers.map(([x, z]) => [x, z, 0.75]), ...tents.map(([x, z]) => [x, z, 0.4])] as [number, number, number][]
    const ground = makeGround(kit, root, [site(spots.vidda, 1.6, 0.62), site(spots.kautokeino, 1.75, 0.62, 0.6), site([spots.kautokeino[0] - 1.2, spots.kautokeino[1]], 0.95, 0.62, 0.5), site([spots.kautokeino[0] + 1.2, spots.kautokeino[1]], 1.1, 0.62, 0.8), site(spots.silver, 1.35, 0.7), site(spots.pines, 0.95, 0.4), site(spots.trolls, 0.8, 0.16, 0.4), site(spots.whales, 1.25, 0.14, 0.5), site(spots.kinnarodden, 0.55, 0.5, 0.35), site([spots.berlevag[0], spots.berlevag[1] + 1.05], 0.85, 0.03, 0.4), site(spots.tana, 1.25, 0.12), site(spots.plane, 1.1, 0.2, 0.6), site(spots.divorce, 1.15, 0.7), ...doors.map((d) => site(d, 0.5, 0.2, 0.5))], villages, keep)
    const { height, drawn, clear, full, ways } = ground
    world.locate(ground.locate); world.beyond(ground)
    // Some shows need the road for themselves for a while: `busy` says which one plays.
    const calm = makeStage(world, height, spots), playing: Record<string, number> = {}, busy = (id: string) => (playing[id] ?? 0) > 0, watched = (f: typeof calm.act): typeof calm.act => (id, target, show) => f(id, target, { ...show, play(t, dt) { if (t > 0 && dt > 0) playing[id] = 3; show.play(t, dt) } }), stage = { ...calm, act: watched(calm.act), secret: watched(calm.secret as typeof calm.act) as typeof calm.secret }
    every(() => { for (const id in playing) playing[id]-- })
    inland(stage); coast(stage); divorce(stage)

    // ---------- villages ----------
    const paints = ['#d9a441', '#c14b38', '#f3efe4', '#5f8aa5', '#6f9a6b', '#e3c9a0', '#b8583f'], roofs = ['#4c4f56', '#6a4a42', '#5b5f66']
    for (const { x, z, y, turn, i, seed } of ground.homes) { kit.box(root, '#8f8b83', 0.25, 0.16, 0.32, x, y - 0.14, z).rotation.y = turn; kit.house(root, paints[(i + seed) % 7], x, z, { w: 0.26, d: 0.33, h: 0.21, y: y + 0.015, turn, roof: roofs[i % 3], pitch: 0.55, chimney: i % 3 === 0 }) }
    // Vardø, the easternmost town, and the big white balls that listen to the neighbours.
    { const [x, z] = at(70.38, 30.85), y = drawn(x, z); if (y > 0) { kit.disk(root, '#d8d6cc', 0.1, 0.16, x, y - 0.04, z); kit.ball(root, '#fbfbf7', 0.17, x, y + 0.24, z); kit.disk(root, '#d8d6cc', 0.08, 0.12, x - 0.34, y - 0.04, z + 0.08); kit.ball(root, '#fbfbf7', 0.12, x - 0.34, y + 0.16, z + 0.08) } }

    // ---------- trees, stones and tents ----------
    for (const [x, z] of tents) { const y = drawn(x, z); lavvu(kit, root, x, y, z, 1.05); smoke(kit, root, every, x, y + 0.72, z, 3, 0.9) }
    const gold = birch(kit, ['#e0a83a', '#d98a2e', '#c9b03f']), dark = pine(kit), rooted = (kind: typeof gold): typeof gold => (p, x, z, h, y) => { full.push([x, z, 0.1]); return kind(p, x, z, h, y) }
    const wood = (la: number, lo: number, r: number, n: number, kind: typeof gold, size: number, seed: number, high = 0.8) => { const [x, z] = at(la, lo); kit.forest(root, x, z, r, n, { height: drawn, kind: rooted(kind), size, seed, skip: (u, v) => { const h = height(u, v); return h < 0.13 || h > high || !ground.own(u, v) || !clear(u, v, 0.17) || !ground.level(u, v, 0.12, 0.22) } }) }
    for (const [la, lo, r, n, s] of [[69.35, 25.3, 2.6, 50, 1], [69.9, 23.5, 1.6, 34, 2], [69.35, 29.6, 2.2, 46, 3], [69.62, 25.3, 1.8, 26, 4], [70.1, 24.6, 1.3, 14, 5]]) wood(la, lo, r, n, dark, 0.5, s)
    for (const [la, lo, r, n, s] of [[69.3, 24.6, 4.2, 64, 11], [69.2, 23.2, 3.4, 50, 12], [69.75, 24.9, 3.6, 46, 13], [70.05, 26.3, 3.6, 44, 14], [70.2, 27.5, 3.2, 40, 15], [70.3, 28.6, 2.6, 26, 16], [69.7, 22.9, 2.6, 24, 17], [68.85, 24.0, 3, 36, 18], [69.85, 29.2, 2.2, 22, 19]]) wood(la, lo, r, n, gold, 0.5, s)
    kit.forest(root, 0, -2, 20, 170, { height: drawn, size: 1, seed: 9, skip: (x, z) => !clear(x, z, 0.1) || !ground.own(x, z) || drawn(x, z) < 0.05, kind: (p, x, z, h, y) => { kit.ball(p, dice(x) > 0.5 ? '#8d8a82' : '#a8a49a', 0.1 * h, x, y + 0.03, z, 0.065 * h, 0.08 * h).rotation.y = x * 5 } })

    // ---------- reindeer: more of them than people, for part of the year ----------
    // A herd grazes with its nose the same way, walks a few steps, and grazes again.
    for (const { x, z, n, s } of herds) {
      const deer = Array.from({ length: n }, (_, i) => { const a = i * 2.4 + s, d = 0.46 * Math.sqrt(i + 0.3); return { g: stiff(reindeer(kit, root, 0, 0, 0, { size: 0.72 * (i % 4 === 3 ? 0.7 : 1), coat: ['#8a6549', '#c9b49a', '#77563f', '#e4dccd'][(i + s) % 4] })), u: Math.cos(a) * d, v: Math.sin(a) * d, i } })
      every((t) => {
        const c = t / 13 + s * 0.37, k = c % 1, a = (Math.floor(c) + ramp(k, 0, 0.3)) * 0.85 + s, step = hold(k, 0, 0.03, 0.27, 0.3), x0 = x + 0.42 * Math.cos(a), z0 = z + 0.42 * Math.sin(a)
        for (const { g, u, v, i } of deer) { const px = x0 + u, pz = z0 + v, r = -a - Math.PI / 2 + 0.5 * (dice(i, s) - 0.5), dx = Math.cos(r) * 0.12, dz = -Math.sin(r) * 0.12, front = drawn(px + dx, pz + dz), rear = drawn(px - dx, pz - dz); g.position.set(px, (front + rear) / 2 + 0.03 * step * Math.abs(Math.sin(t * 6 + i * 1.7)), pz); g.rotation.set(0, r, Math.atan2(front - rear, 0.24) - 0.1 * (1 - step) * hold(Math.sin(t * 0.5 + i * 1.3), -0.2, 0.1, 2, 3), 'YXZ') }
      })
    }

    // ---------- people with a bucket each ----------
    const folk = pickers.map(([x, z], i) => { const p = kit.person(root, x, drawn(x, z), z, { coat: i ? '#4f7fa8' : '#d8573c', hat: i ? '#ffd24a' : '#2f5fa8', size: 0.85 }); stiff(p.g, p.armR); kit.disk(p.armL, '#e8e4da', 0.05, 0.08, -0.03, -0.24, 0, 0.06, 12); kit.ball(p.armL, '#f0913a', 0.045, -0.03, -0.155, 0, 0.02); return { p, x, z, i } })
    // Six steps, stop, bend down for one more berry.
    every((t) => folk.forEach(({ p, x, z, i }) => { const s = t / 5 + i * 0.4, k = s % 1, c = (Math.floor(s) + ramp(k, 0, 0.45)) * 0.6 + i * 2, u = x + 0.5 * Math.sin(c), w = z + 0.3 * Math.sin(c * 2), dip = hold(k, 0.5, 0.6, 0.85, 0.95), walk = hold(k, 0, 0.05, 0.4, 0.45); p.g.position.set(u, drawn(u, w) + 0.02 * walk * Math.abs(Math.sin(t * 8)), w); p.g.rotation.set(0.75 * dip, Math.atan2(0.5 * Math.cos(c), 0.6 * Math.cos(c * 2)), 0.05 * walk * Math.sin(t * 8), 'YXZ'); p.armR.rotation.x = -1.1 * dip }))

    // ---------- roads ----------
    const bus = () => vehicles.bus(kit, kit.live(root), 'snelandia', { len: 0.3, h: 0.12, w: 0.09, y: 0.03 }), van = () => { const g = camper(kit, root); g.scale.setScalar(0.6); return g }, car = (color: string) => { const g = kit.live(root); kit.car(g, color).scale.setScalar(0.4); return g }
    const west = [-7.85, -5.32] as P2, south = [-5.54, -0.35] as P2, tana = [7.45, -2.32] as P2
    traffic(every, [
      { on: tour(ways, [['e6']], true), cars: [van(), car('#d8573c'), bus(), car('#f0efe9'), van(), car('#4f7fa8')] },
      { on: tour(ways, [['e69', null, null], ['e6', [-5.7, -5.5], south], ['r98'], ['e6', tana, [10.33, -2.0]], ['e75']]), cars: [van(), car('#6f9a6b'), van(), car('#e0b23c')] },
      { on: tour(ways, [['r94', null, null], ['e6', west, [-12.7, 1.8]], ['r93']]), cars: [car('#4f7fa8'), bus(), car('#d8573c')], first: 2 },
      { on: tour(ways, [['r890', null, null], ['e6', [10.02, -2.58]]]), cars: [car('#d8573c'), car('#f0efe9')], first: 5 },
    ], () => busy('tana'), () => busy('trolls'))

    // ---------- the sea ----------
    // The coastal ship: out from Hammerfest, round every cape, to Kirkenes, and home again.
    const ship = kit.live(root), hull = kit.group(ship); hull.scale.setScalar(0.72)
    kit.area(hull, '#1d2430', [[-1, -0.2], [0.55, -0.2], [1.05, 0], [0.55, 0.2], [-1, 0.2]], { h: 0.2, y: -0.04, soft: false }); kit.area(hull, '#c8372d', [[-1.005, -0.205], [0.55, -0.205], [1.06, 0], [0.55, 0.205], [-1.005, 0.205]], { h: 0.03, y: 0.1, soft: false }); kit.area(hull, '#ffffff', [[-0.98, -0.19], [0.55, -0.19], [1, 0], [0.55, 0.19], [-0.98, 0.19]], { h: 0.07, y: 0.16, soft: false })
    for (let i = 0; i < 3; i++) { const w = 1.35 - i * 0.16; kit.box(hull, '#ffffff', w, 0.1, 0.34 - i * 0.02, -0.18 - i * 0.02, 0.23 + i * 0.1, 0); kit.box(hull, kit.window, w - 0.06, 0.04, 0.35 - i * 0.02, -0.18 - i * 0.02, 0.26 + i * 0.1, 0) } kit.box(hull, '#c8372d', 0.17, 0.18, 0.15, -0.45, 0.53, 0)
    const cruise = new T.CatmullRomCurve3(([[-11.45, -11.45], [-11, -11.9], [-10.95, -13], [-10.5, -14.6], [-8.6, -15.9], [-5, -16.4], [-1.9, -16.1], [2, -16], [6.1, -15.9], [9.4, -15.3], [13.2, -13.8], [16.5, -12], [19.3, -9.9], [21.3, -7.3], [22, -5], [21.5, -2.6], [20, -0.9], [18.5, -0.35], [17.95, 0.2], [18.35, 0.7], [19.2, 0.65], [20.7, -0.2], [22.1, -1.9], [22.75, -4.4], [22, -7.6], [20.2, -10.3], [17.2, -12.8], [13.8, -14.6], [9.8, -16.2], [6.2, -16.8], [2, -17], [-2, -17.1], [-5.2, -17.4], [-8.6, -16.7], [-10.9, -15.1], [-12.1, -13.8], [-12.5, -12.7], [-12.05, -11.75]] as P2[]).map(([x, z]) => new T.Vector3(x, 0, z)), true, 'centripetal')
    every((t) => { stage.ride(ship, cruise, (t / 230 + 0.12) % 1, 0.01 + 0.012 * Math.sin(t * 1.3), true) })
    for (const [i, [la, lo, turn, color, len]] of ([[71.06, 24.35, 0.4, '#c8372d', 0.7], [70.93, 26.6, 2.4, '#2f6fa8', 0.65], [70.4, 26.0, 1, '#d9e6ea', 0.55], [70.85, 29.65, 0.2, '#6f9a6b', 0.7], [70.0, 29.3, 0.1, '#c8372d', 0.6], [70.8, 27.05, 1.3, '#2f6fa8', 0.55], [70.75, 28.35, 1.2, '#d9e6ea', 0.55], [70.75, 22.3, 2.7, '#c8372d', 0.65], [70.03, 29.85, 2.9, '#2f6fa8', 0.6], [70.78, 30.26, 0.5, '#c8372d', 0.75]] as [number, number, number, string, number][]).entries()) { const [x, z] = at(la, lo); if (height(x, z) > 0) continue; const b = kit.boat(root, x, z, { color, len, turn, y: 0.02 }); every((t) => { b.rotation.x = 0.05 * Math.sin(t * 1.5 + i); b.position.y = 0.02 + 0.012 * Math.sin(t * 1.2 + i * 2) }) }
    // A whale off the west coast, and one off Mehamn that has heard about 1903.
    for (const [i, [la, lo]] of [[71.25, 23.05], [71.04, 28.52]].entries()) {
      const [x, z] = at(la, lo), whale = kit.live(root), puff = kit.live(whale, 0.35, 0.22, 0), fluke = kit.live(root); kit.ball(whale, '#2f3a48', 0.62, 0, 0, 0, 0.2, 0.2); kit.cone(whale, '#2f3a48', 0.07, 0.13, -0.16, 0.15, 0, 5); for (let j = 0; j < 11; j++) { const k = j / 10, a = j * 2.4; kit.ball(puff, '#eef8fb', 0.018 + 0.025 * k, Math.cos(a) * 0.08 * k * k, 0.45 * k, Math.sin(a) * 0.08 * k * k) } kit.ball(fluke, '#2f3a48', 0.06, 0, 0, 0, 0.26, 0.06); for (const s of [-1, 1]) kit.ball(fluke, '#2f3a48', 0.06, 0, 0.26, s * 0.13, 0.035, 0.17).rotation.x = -s * 0.35
      every((time) => { const c = (time + i * 11) % 24, k = hold(c, 2, 5, 8, 10), dive = hold(c, 9.6, 10.6, 11.4, 12.6); whale.visible = k > 0.02; whale.position.set(x + c * 0.11, -0.28 + 0.27 * k, z); whale.rotation.z = 0.25 * (1 - k) * (c < 6 ? 1 : -1); puff.scale.setScalar(Math.max(0.001, hold(c, 5, 5.4, 5.9, 7.2))); fluke.visible = dive > 0.02; fluke.position.set(x + 0.7, -0.4 + 0.48 * dive, z) })
    }
    const flocks = [at(71.15, 25.0), at(70.95, 28.75), at(70.3, 31.0)], gulls = flocks.flatMap(([x, z], j) => Array.from({ length: 3 }, (_, i) => ({ g: kit.gull(root, 0, 0, 0, 0.8), x, z, i: i + j * 3 })))
    every((t) => { for (const { g, x, z, i } of gulls) { const a = t * (0.35 + 0.03 * i) + i * 2.1, r = 0.8 + 0.22 * (i % 3); g.position.set(x + Math.cos(a) * r, 1.3 + 0.2 * (i % 3) + 0.1 * Math.sin(t + i), z + Math.sin(a) * r); g.rotation.y = -a - Math.PI / 2; g.flap(t * 6 + i) } })

    // ---------- the air ----------
    const wing = plane(kit, root), air = new T.CatmullRomCurve3([[69.98, 23.3], [70.5, 23.2], [70.75, 24.5], [70.95, 26.2], [70.9, 27.9], [70.6, 29.5], [70.2, 30.3], [69.8, 29.6], [70.0, 28.1], [70.2, 26.7], [69.95, 25.1]].map(([a, b], i) => { const [x, z] = at(a, b); return new T.Vector3(x, 2.6 + 0.4 * Math.sin(i * 1.9), z) }), true)
    wing.scale.setScalar(1.25); every((t) => { const k = (t / 80) % 1, d = air.getTangentAt(k); wing.position.copy(air.getPointAt(k)); wing.rotation.set(0.15 * Math.sin(k * TAU * 2), -Math.atan2(d.z, d.x), Math.asin(d.y), 'YXZ') })
    aurora(kit, root, every, night, [-2, 6.5, -9, 34, 5.6, 0], [5, 9, -16, 36, 6.4, 2])
    for (const [x, y, z, s] of [[-19, 6.5, -13, 1.5], [19, 7.2, -15, 1.7], [21, 5.4, 9, 1.2]]) { const c = kit.cloud(root, x, y, z, s); every((t) => { c.position.x = x + 0.9 * Math.sin(t * 0.05 + z) }) }
  },
})
