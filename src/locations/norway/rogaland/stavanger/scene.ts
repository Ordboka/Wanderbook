import * as T from 'three'
import { defineScene } from '@/core/types'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { carries } from '@/core/voyage'
import { map } from '@/engine/geo'
import type { P2 } from '@/engine/kit'
import { curved, onRails, sketch } from '@/engine/lane'
import * as vehicles from '@/locations/norway/vehicles'
import place from './location'
import { concertHall, geopark, iron, ironMan, nuart, sloop, vagen } from './town'

// True to the map: north is -z. Seen from the south-south-west, over the roofs: Vågen in the middle, with the old white town on its left bank, Hafrsfjord far left and the Gandsfjord on the right.
const real = map({ center: [58.9715, 5.73], perKm: 22, near: 0.47, far: 0.04, shift: [-4, 0.3] })
const HEAD: P2 = [-2.5, 3.3], VX = Math.sin(0.576), VZ = Math.cos(0.576) // the harbour Vågen runs north-west from its head
/** A point in the harbour: `s` out from the head, `n` to the east of the middle. */
const quay = (s: number, n: number): P2 => [HEAD[0] - VX * s + VZ * n, HEAD[1] - VZ * s - VX * n]
/** The Stavanger peninsula and Jæren: Byfjord in the north, Hafrsfjord in the west, the North Sea in the south-west, Gandsfjord in the east. */
const LAND: P2[] = [
  [-22, 0.4], [-21.6, -4], [-18, -6.6], [-15, -9.4], real(59.0, 5.69), [-10.5, -9.2], real(58.9777, 5.7195), quay(10.3, -1.15), quay(6, -1), quay(3, -0.95), quay(0.4, -0.9), quay(-0.25, 0), quay(0.4, 0.9), quay(3, 0.95), quay(6, 1), quay(9.4, 1.15),
  [-5, -6.4], [-2.6, -6.2], [-0.7, -5.9], [1.7, -5.3], [3.4, -4.8], [4.05, -4.3], [4.15, -3.2], [4.7, -3], [5.6, -4.4], [7, -4.1], [8.5, -2], [8.9, 1], [8.5, 5], [8.1, 8], [8.6, 11.6], [9.6, 14.4], [10.8, 14.2], [11.3, 12], [13.6, 11.6], [16.4, 13], [19, 13],
  [17, 20], [5, 25.5], [1.6, 24.8], [-3.3, 21], [-10.2, 16.8], [-16.6, 12.9], [-19.8, 9.8], [-17.6, 9.2], [-16.2, 9.7], [-15.6, 8.4], [-14.9, 6.4], [-15.6, 4.6], [-17.6, 3.3], [-20, 2.6],
]
const inside = (x: number, z: number) => LAND.reduce((yes, [a, b], i) => { const [c, d] = LAND[(i || LAND.length) - 1]; return b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a ? !yes : yes }, false)

/** The middle of the island on the page. */
const MID: P2 = [-4, -0.6], R = 17.6, DIST = 45

export default defineScene(place, {
  view: { yaw: -20, pitch: 37, distance: DIST, target: [-3.4, 0.2, -0.4], portrait: { yaw: -20, pitch: 46, distance: 56, target: [-4, 0.4, 0.4] } },
  outside: {},
  sky: { day: ['#6fa8cf', '#f4e9d2'], night: ['#0a1030', '#2b3f66'] },
  build(world) {
    const { kit, root, sound, sparks, secret, act, every } = world, G = 0.3, F = 38 / DIST
    const at = (o: T.Object3D, x: number, y: number, z: number) => { o.updateWorldMatrix(true, false); return o.localToWorld(new T.Vector3(x, y, z)) }
    const show = (o: T.Object3D, k: number) => { o.visible = k > 0.01; o.scale.setScalar(Math.max(0.01, k)) }
    /** A piece of the scene with its own drawing: `from` on the drawing lands on `to` on the map, turned and scaled about the ground. */
    const frame = (from: P2, to: P2, turn: number, size = 1) => { const g = kit.group(root, to[0], G, to[1]); g.rotation.y = turn; g.scale.setScalar(size); return kit.group(g, -from[0], -G, -from[1]) }
    /** A person who only has to stand there: all in one piece, so a whole queue costs a single draw. */
    const statue = (...a: Parameters<typeof kit.person>) => { const p = kit.person(...a); for (const o of [p.g, p.head, p.armL, p.armR, p.legL, p.legR]) o.userData.live = false; return p }
    const HARBOUR = frame([-3.1, 1.5], HEAD, 0.576, 1.2), OLD = frame([-3.18, 1.5], quay(5.5, 0), 0.576, 1.2)
    kit.island(root, { r: R, x: MID[0], z: MID[1], top: kit.water('#2b6f8f', '#7fc3cf'), soil: '#7d6a5c', rock: '#77716f' })

    // ---------- the land ----------
    // Drawn from the middle of the island, so that everything ends neatly at its rim.
    const ground = kit.group(root, MID[0], 0, MID[1]), out = (x: number, z: number) => Math.hypot(x - MID[0], z - MID[1])
    kit.area(ground, '#9cc070', LAND.map(([x, z]): P2 => [x - MID[0], z - MID[1]]), { h: G, rim: R - 0.02 })
    // The old centre around the harbour, the square and the shopping streets.
    kit.area(root, '#d8d0bf', [quay(-0.5, -1.4), quay(2.5, -1.1), quay(2.5, -1.8), quay(-1.2, -2.6), [-3.4, 6], [0.8, 6], [2.2, 4.4], [3.1, 1], [3.1, -2.6], [1.4, -5], [-3, -5.8], quay(9, 1.25), quay(5, 1.1), quay(2.5, 1.05), quay(0.2, 1.1), quay(-0.6, 0)], { y: G - 0.03, h: 0.05, soft: false })
    // Lakes: Breiavatnet behind the cathedral, Mosvatnet and Stokkavatnet further out.
    const lake = kit.water('#3f8fae', '#a5dbe2'), pond = (x: number, z: number, w: number, d: number, turn = 0) => kit.area(root, lake, Array.from({ length: 9 }, (_, i): P2 => { const a = (i / 9) * TAU, k = 0.9 + 0.2 * dice(i, x), u = Math.cos(a) * w * k, v = Math.sin(a) * d * k; return [x + u * Math.cos(turn) + v * Math.sin(turn), z - u * Math.sin(turn) + v * Math.cos(turn)] }), { y: G - 0.03, h: 0.05 })
    const BREIA = real(58.96806, 5.733)
    pond(BREIA[0], BREIA[1] + 0.2, 1.5, 1.7); pond(-7.9, 9, 1.5, 1.2, 0.4); pond(-16.6, 0.9, 1.7, 0.8, 0.5)
    // The islands in the north, and the City Bridge.
    kit.area(root, '#9cc070', [[-1.8, -10.4], [-0.6, -8.8], [1.4, -8.6], [3.2, -9.2], [3.6, -11], [2.8, -13], [0.6, -14], [-1.4, -12.8]], { h: G }); kit.area(root, '#9cc070', [[4.1, -7.6], [5, -8.3], [5.7, -7.5], [5, -6.8]], { h: 0.24 })
    // One road all the way: the motorway from the south, past the square, over the bridge and into the village on the other side.
    const LOW = G + 0.03, MAIN = new T.CatmullRomCurve3(([[4, LOW, 14.1], [3.7, LOW, 11.6], [3.6, LOW, 8.6], [3.7, LOW, 5], [3.55, LOW, 2.2], [3.7, LOW, 0.2], [4.6, LOW, -1.5], [5.3, LOW, -3], [5.4, 0.63, -4.7], [5, 0.63, -7.5], [3.5, 0.63, -9.6], [2.5, LOW, -10.8], [1.25, LOW, -11.35]] as const).map((p) => new T.Vector3(...p)))
    const main = MAIN.getSpacedPoints(180).map((p) => p.setY(Math.max(LOW, p.y))), off = main.findIndex((p) => p.z < -2.9), on = main.findIndex((p) => p.z < -10.7), flat = (from: number, to: number) => main.slice(from, to + 1).filter((_, i, all) => i % 6 === 0 || i === all.length - 1).map((p): P2 => [p.x, p.z])
    for (let i = off; i < on; i++) { const a = main[i], b = main[i + 1], n = Math.hypot(b.x - a.x, b.z - a.z), g = kit.group(root, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); g.rotation.set(-Math.atan2(b.y - a.y, n), Math.atan2(b.x - a.x, b.z - a.z), 0, 'YXZ'); kit.box(g, '#d9dcdc', 0.54, 0.08, n + 0.05, 0, -0.085, 0); kit.box(g, '#7f8489', 0.46, 0.012, n + 0.05, 0, -0.008, 0) }
    const mast = main.findIndex((p) => p.z < -6), side = (i: number, s: number, y: number): [number, number, number] => { const d = main[i + 1].clone().sub(main[i]).setY(0).normalize(); return [main[i].x + d.z * s, y, main[i].z - d.x * s] }
    for (const s of [-1, 1]) { kit.rod(root, '#eceeed', side(mast, s * 0.44, -0.1), side(mast, s * 0.03, 2.1), 0.055); for (const k of [-8, -4, 4, 8]) kit.rod(root, '#c5cccd', side(mast, s * 0.05, 1.98), side(mast + k, s * 0.26, 0.6), 0.012) }
    for (const i of [mast - 9, mast + 17]) for (const s of [-1, 1]) kit.rod(root, '#d9dcdc', side(i, s * 0.16, -0.1), side(i, s * 0.16, main[i].y - 0.05), 0.05)

    // ---------- the white town ----------
    /** Grass behind a low stone wall. */
    const terrace = (p: T.Object3D, c: string, pts: P2[], h: number) => { kit.area(p, '#b7b0a4', pts, { y: G, h: h - 0.04, soft: false }); kit.area(p, c, pts, { y: G + h - 0.04, h: 0.04, soft: false }) }
    terrace(OLD, '#a3bd84', [[-5.36, -3.7], [-5.36, 1.85], [-7.5, 2.05], [-7.5, -3.7]], 0.28); terrace(OLD, '#abc48d', [[-6.36, -3.65], [-6.36, 1.8], [-7.42, 1.95], [-7.42, -3.65]], 0.56)
    const white = ['#ffffff', '#fbf7ee', '#fffdf8', '#f6f3ea']
    for (let i = 0; i < 3; i++)
      for (let j = -1; j < 4; j++) {
        if ((i === 0 && j === 2) || (i > 0 && j === 3) || (i === 1 && j === 2)) continue // the house that comes by sea, and gardens
        kit.house(OLD, white[(i + j + 4) % 4], -4.82 - i * 1.02, -1.95 + j * 1.1, { w: 0.66, d: 0.7, h: 0.54 + 0.1 * dice(i, j), pitch: 0.62, roof: ['#c0593b', '#b04c33', '#cc6a45'][(i * 2 + j + 3) % 3], y: G + i * 0.28, turn: (j & 1 ? 0 : 0.06) + (i === 1 && j & 1 ? Math.PI / 2 : 0) })
      }
    for (const [x, z, y] of [[-5.32, -1.6, 0], [-5.32, 0.9, 0], [-6.27, -0.8, 0.28], [-6.27, 1.5, 0.28]]) kit.lamp(OLD, x, z, G + y, 0.7)
    for (let i = 0; i < 9; i++) kit.ball(OLD, ['#e4537a', '#f2c23a', '#e8402f'][i % 3], 0.05, -4.42 - (i % 3) * 1.02, G + 0.05 + (i % 3) * 0.28, -1.9 + i * 0.42)

    // The cathedral at the head of the harbour.
    const dom = kit.group(HARBOUR, -1.9, G, 3), stone = '#b3aca0', slate = '#5f8074'; dom.rotation.y = -0.576 // the altar and the two towers in the east
    const nave = kit.group(dom, 0.05, 0, 0); nave.rotation.y = Math.PI / 2
    kit.cut(nave, stone, [[-0.4, 0], [0.4, 0], [0.4, 0.75], [0, 1.25], [-0.4, 0.75]], 1.75)
    for (const s of [-1, 1]) { const r = kit.box(nave, slate, 0.72, 0.05, 1.8, s * 0.2, 0.985, 0); r.rotation.z = -s * 0.896; kit.box(nave, stone, 0.18, 0.42, 1.5, s * 0.46, 0, 0) }
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) kit.box(dom, kit.window, 0.12, 0.3, 0.04, -0.62 + i * 0.32, 0.4, s * 0.4)
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) kit.box(dom, kit.window, 0.1, 0.17, 0.02, -0.62 + i * 0.32, 0.14, s * 0.555)
    kit.box(dom, '#6b4a35', 0.04, 0.4, 0.24, -0.84, 0, 0); kit.box(dom, kit.window, 0.04, 0.24, 0.16, -0.84, 0.62, 0)
    for (const s of [-1, 1]) { kit.box(dom, '#a8a195', 0.28, 1.25, 0.28, 0.92, 0, s * 0.3); kit.cone(dom, slate, 0.23, 0.62, 0.92, 1.25, s * 0.3, 8) }
    kit.box(dom, kit.window, 0.04, 0.5, 0.2, 1.0, 0.35, 0)
    for (const [x, z, h] of [[-2.3, 7.5, 0.8], [1.9, 6.9, 0.8], [-2.4, 8.6, 0.75], [1.8, 9.2, 0.7]]) kit.tree(root, x, z, h, G)

    // Festival tents along the quay.
    for (const [z, c] of [[0.3, '#e4573d'], [-0.32, '#f2c23a'], [-0.94, '#3f8fae']] as const) { const x = -1.8; kit.box(HARBOUR, '#fffaf0', 0.42, 0.24, 0.42, x, G, z); kit.cone(HARBOUR, c, 0.4, 0.26, x, G + 0.38, z, 4).rotation.y = Math.PI / 4; for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) kit.rod(HARBOUR, '#d9d2c4', [x + u * 0.2, G, z + v * 0.2], [x + u * 0.2, G + 0.4, z + v * 0.2], 0.014) }
    // Boats, gulls.
    const ferry = kit.live(root), smack = kit.boat(HARBOUR, -3.78, 0.1, { len: 0.62, color: '#d8573c', turn: 1.5 }), gulls = [0, 1, 2].map((i) => kit.gull(root, 0, 3, 0, 1.1 + i * 0.1))
    vehicles.fjordLine(kit, ferry); ferry.scale.setScalar(3.4); world.waters('fjord', { lane: sketch([[-6.6, -13.4, 'Stavanger'], [-7.5, -17], [-9, -21], [-10, -28]]), size: 3.4, far: 2.6 })
    every((t) => {
      const k = t * 0.09
      ferry.position.set(-6.6 + 2.3 * Math.cos(k), 0.02, -13.4 + 1.1 * Math.sin(k)); ferry.rotation.y = -Math.atan2(1.1 * Math.cos(k), -2.3 * Math.sin(k)); smack.rotation.x = 0.05 * Math.sin(t * 1.3)
      gulls.forEach((g, i) => { const a = t * 0.3 + i * 2.1, r = 2.2 + i; g.position.set(-7.5 + Math.cos(a) * r, 4.5 + i * 0.4, -10 + Math.sin(a) * r * 0.7); g.rotation.y = -a - Math.PI / 2; g.flap(t * 7 + i) })
    })

    // ---------- Gamle Stavanger: moving house ----------
    const SLOT: [number, number, number] = [-4.82, G, 0.25]
    const mover = kit.live(OLD), home = kit.live(mover, ...SLOT)
    kit.house(home, '#ffffff', 0, 0, { w: 0.66, d: 0.7, h: 0.58, pitch: 0.62, roof: '#c0593b' })
    const lady = kit.person(home, 0.02, 0.9, 0.05, { coat: '#3b7ea1', hair: '#e0b04a', size: 1.15 }); kit.cone(lady.g, '#3b7ea1', 0.14, 0.24, 0, 0.02, 0)
    const raft = kit.live(mover); for (let i = 0; i < 6; i++) { const l = kit.rod(raft, '#8a6242', [-0.4 + i * 0.16, 0.05, -0.5], [-0.4 + i * 0.16, 0.05, 0.5], 0.08); l.name = 'log' }
    const tug = kit.live(mover); kit.ball(tug, '#8a5a3a', 0.24, 0, 0.08, 0, 0.14, 0.42); const rower = kit.person(tug, 0, 0.1, 0, { coat: '#e9b23b', size: 1.2, turn: Math.PI }); for (const s of [-1, 1]) kit.rod(tug, '#e2c79a', [s * 0.12, 0.3, 0], [s * 0.55, 0.02, 0.15], 0.02); const tow = kit.live(tug, 0, 0.16, -0.36); kit.rod(tow, '#d9c7a0', [0, 0, 0], [0, -0.05, -1], 0.012)
    const hosts = [[-4.25, 0.95, '#d8573c'], [-4.2, -0.6, '#6f9e5b']].map(([x, z, coat], i) => kit.person(mover, x as number, G + 0.06, z as number, { coat: coat as string, size: 1.15, turn: i ? 0.9 : 2.2 }))
    act('oldtown', mover, {
      seconds: 9.5,
      cues: [[0.1, () => sound.glide(500, 250)], [1.2, () => sound.tune('55 62 59 62 55 62 59 62', { bpm: 150, voice: 'wood' })], [5.1, () => sound.glide(250, 800, { dur: 0.6 })], [6.05, () => { sound.note(40, { voice: 'wood', vol: 0.3 }); sparks.burst(at(OLD, -4.82, G + 0.1, 0.8), { colors: ['#e9dcc0', '#cdbf9f'], n: 20 }) }], [7, () => sound.tune('67 71 74:2', { bpm: 220 })], ...[7, 7.6, 8.2].map((s): [number, () => void] => [s, () => sparks.burst(at(OLD, -4.65, G + 1.1, 0.4), { n: 7, colors: ['#ffffff', '#e6e6e6'], up: 0.9, speed: 0.15, gravity: -0.3, life: 1.4, size: 0.09 })])],
      play(t) {
        const away = t > 0.35 && t < 0.95, sail = ramp(t, 0.9, 4.9), z = lerp(-4.4, 0.25, sail), jump = ramp(t, 5.1, 6.05), bob = 0.03 * Math.sin(t * 4)
        const moving = t > 0.35
        const here = moving ? ramp(t, 0.35, 0.8) * (1 - ramp(t, 8.8, 9.2)) : 0; show(raft, here); show(tug, here)
        raft.position.set(-3.18, 0.05 + bob, z); tug.position.set(-3.18, bob, z + 1.35 - 0.05 * Math.sin(t * 4))
        // There is no room to turn, so on the way out the boat pushes.
        const gone = 4.4 * ramp(t, 7.3, 9.1), near = 0.36 * ramp(t, 6.6, 7.2); raft.position.z -= gone; tug.position.z -= gone + near; tow.scale.z = 0.5 - near
        rower.g.rotation.x = 0.3 * Math.sin(t * 4); rower.armL.rotation.x = rower.armR.rotation.x = -1.2 + 0.4 * Math.sin(t * 4)
        home.visible = !away; lady.g.visible = moving && t < 9.2
        const k = t < 0.36 ? 1 - ramp(t, 0.1, 0.35) : 1
        if (moving) home.position.set(lerp(-3.18, SLOT[0], jump), lerp(0.16 + bob, G, jump) + 1.3 * hop(t, 5.1, 6.05), z); else home.position.set(...SLOT)
        const squash = boing(t, 6.05, 18, 5) * 0.25
        home.scale.set(k * (1 + squash), Math.max(0.01, k * (1 - squash)), k * (1 + squash)); home.rotation.z = 0.05 * Math.sin(t * 3) * (moving ? 1 - jump : 0)
        lady.armR.rotation.z = moving ? 2.3 + 0.4 * Math.sin(t * 9) : 0; lady.g.position.y = 0.9
        for (const [i, p] of hosts.entries()) { p.armL.rotation.z = -hold(t, 1.5, 2, 9, 9.4) * (2.2 + 0.4 * Math.sin(t * 8 + i)); p.g.visible = t > 0; p.g.position.y = G + 0.06 + 0.12 * Math.abs(Math.sin(t * 7 + i)) * hold(t, 6.1, 6.3, 8, 8.4) }
      },
      solo: true, // the cruise ship needs the same water
      focus: 0.25 * F * 1.2, look: [-4, 1.2, -0.1],
    })

    // ---------- labels on the wind ----------
    const WORKS = frame([0, 0], [-13.1, -0.4], -0.1, 1.2)
    terrace(WORKS, '#a3bd84', [[-1.3, -1.15], [1.15, -1.15], [1.6, 2.7], [-1.3, 2.7]], 0.24)
    const cannery = kit.live(WORKS, 0, G + 0.24, 0)
    kit.house(cannery, '#fbf6ea', 0, 0, { w: 1.5, d: 1.7, h: 1.05, floors: 2, pitch: 0.34, roof: '#7d8790', chimney: false }); kit.disk(cannery, '#a8553f', 0.14, 2.1, -0.95, 0, -0.5, 0.1, 12)
    kit.sign(cannery, 'IDDIS', 0.24, 0.25, 0.42, 0.89, { bg: '#b8263a', ink: '#ffe9b0' })
    const thrower = kit.person(cannery, 0.05, 1.5, 0.5, { coat: '#3f6f9a', size: 1.3 }), pile = kit.live(thrower.g, 0, 0.25, 0.15)
    ;['#e8402f', '#f2c23a', '#3fa7a0'].forEach((c, i) => kit.box(pile, c, 0.2, 0.035, 0.14, 0, i * 0.04, 0))
    const labels = Array.from({ length: 16 }, (_, i) => { const g = kit.live(cannery), c = ['#e8402f', '#f2c23a', '#2f8f8a', '#3b5fa8', '#e98a2c'][i % 5]; kit.box(g, '#fff3d0', 0.32, 0.22, 0.012, 0, -0.11, 0); kit.box(g, c, 0.27, 0.17, 0.02, 0, -0.085, 0); kit.ball(g, '#fff3d0', 0.055, 0.01, 0, 0, 0.03, 0.018); return g })
    const kids = ([[-0.95, 2.5, '#d8573c'], [-0.3, 2.75, '#f2c23a'], [0.5, 2.55, '#5b9a63']] as const).map(([x, z, coat], i) => kit.person(cannery, x, 0.06, z - 0.55, { coat, size: 1.05, turn: Math.PI, hair: ['#e0b04a', '#6d4630', '#c9803a', '#2f2420'][i] }))
    const playing = kit.live(cannery); ([[-0.95, 2.5, '#d8573c'], [-0.3, 2.75, '#f2c23a'], [0.5, 2.55, '#5b9a63']] as const).forEach(([x, z, coat], i) => { const k = statue(playing, x, 0.06, z - 0.55, { coat, size: 1.05, turn: Math.PI, hair: ['#e0b04a', '#6d4630', '#c9803a'][i] }); k.head.rotation.x = -0.6 }) // the same three, at rest
    const thief = kit.gull(cannery, 0, 0, 0, 1.8)
    secret('iddis', cannery, {
      seconds: 9,
      cues: [[0.5, () => sound.glide(300, 900, { dur: 0.3 })], [0.9, () => sound.hiss({ from: 500, to: 1400, dur: 2.2, vol: 0.09 })], ...[2.6, 3, 3.5, 4, 4.4].map((s, i): [number, () => void] => [s, () => sound.note(72 + i * 2, { voice: 'glass', dur: 0.2 })]), [5.9, () => { sound.glide(1100, 700, { dur: 0.2, type: 'sawtooth', vol: 0.05 }); sound.glide(1100, 700, { dur: 0.2, delay: 0.25, type: 'sawtooth', vol: 0.05 }) }], [7.1, () => sound.tune('67 64 60:2', { bpm: 220, voice: 'wood' })]],
      idle(t) { playing.position.y = 0.06 * Math.max(0, Math.sin(t * 3)); thrower.head.rotation.y = 0.5 * Math.sin(t) },
      play(t) {
        pile.visible = t < 0.8; playing.visible = t === 0; kids.forEach((k) => (k.g.visible = t > 0))
        thrower.armL.rotation.x = thrower.armR.rotation.x = t < 0.8 ? -1.3 - 1.4 * ramp(t, 0.3, 0.8) : -2.7 * (1 - ramp(t, 6, 7)) - 1.3 * ramp(t, 8.6, 9)
        labels.forEach((g, i) => {
          const s = 0.8 + 0.06 * (i % 6), f = Math.max(0, t - s), fall = 1.9 + 1.7 * dice(i, 4), k = Math.min(1, f / fall), prize = i === 7
          const tx = -1.05 + 2.2 * dice(i, 1), tz = 1.4 + 1 * dice(i, 2)
          g.visible = t > s && t < 8.7 && !(prize && t > 7.6)
          g.position.set(lerp(0.05, tx, ramp(k, 0, 1)) + 0.3 * Math.sin(t * 2.6 + i) * (1 - k), lerp(1.95, 0.09, k) + 1.15 * hop(f, 0, fall * 0.75) + (prize ? 0 : 0), lerp(0.7, tz, k))
          const spin = k < 1 ? t * (3 + 3 * dice(i, 6)) : i
          g.rotation.set(k < 1 ? 0.6 * Math.sin(spin) : -Math.PI / 2, k < 1 ? 0.7 * Math.sin(spin * 0.7) : 0, k < 1 ? Math.sin(t * 3 + i) * 0.7 : i)
          g.scale.setScalar(prize ? 1.7 : 1)
          if (prize) { const w = ramp(t, 3.4, 4.2); if (t > 1) g.position.lerp(new T.Vector3(0.1, 0.95 + 0.06 * Math.sin(t * 5), 2.35), w); if (w > 0) g.rotation.set(0, 0, 0.15 * Math.sin(t * 5)) }
        })
        // The best one of all is held up for everyone to see. Everyone includes the gull.
        thief.visible = t > 4.8 && t < 8.2
        const g = part(t, 4.8, 6), a = part(t, 6, 8.2)
        thief.position.set(lerp(-3, 0.1, g) + 4 * a, 1.2 + 1.6 * (1 - g) ** 2 + 2.6 * a, 2.35 + 2.4 * a); thief.flap(t * 16)
        if (t > 5.95) { const l = labels[7]; l.position.copy(thief.position).add(new T.Vector3(0.1, -0.22, 0)) }
        kids.forEach((k, i) => {
          const run = hold(t, 1.6, 2, 4.2, 4.6), [hx, hz] = [[-0.95, 1.95], [-0.3, 2.2], [0.5 + 0.45 * hold(t, 2.8, 3.4, 8.4, 9), 2]][i], me = i === 1
          const close = me ? ramp(t, 3.2, 3.7) : 0
          k.g.position.set(hx + run * 0.25 * Math.sin(t * 3.1 + i * 1.9) + (me ? 0.4 * close - 0.4 * ramp(t, 8.4, 9) : 0), 0.06 + 0.38 * run * Math.abs(Math.sin(t * 5 + i)) + 0.45 * (me ? hop(t, 6.2, 6.7) + hop(t, 6.8, 7.3) : 0), hz + run * 0.3 * Math.cos(t * 2.6 + i))
          k.g.rotation.y = t === 0 ? Math.PI : lerp(Math.PI, i === 0 ? 0.6 : i === 1 ? 0 : -0.6, hold(t, 3.6, 4.2, 8.3, 8.9)) + run * Math.sin(t * 3 + i)
          const reach = Math.max(run * (0.7 + 0.3 * Math.sin(t * 9 + i)), me ? hold(t, 3.6, 4, 7.3, 7.7) : hold(t, 6, 6.2, 7.2, 7.6) * 0.8)
          k.armL.rotation.z = -2.6 * reach; k.armR.rotation.z = 2.6 * reach; k.head.rotation.x = t === 0 ? -0.6 : -0.5 * run - 0.4 * hold(t, 6, 6.2, 7.6, 8)
          k.walk(t * 14, 0.6 * run)
        })
      },
      focus: 0.23 * F * 1.2, look: [0.15, 1.6, 1.3], photo: 2.3,
    })

    // ---------- the colour street ----------
    const street = kit.live(frame([1.6, 0], [real(58.9727, 5.7331)[0] + 0.4, -2.9], -0.12), 0, G, 0), paints = ['#f07fae', '#f4c02c', '#35a79c', '#e4553d', '#6b5bc4']
    const row = paints.map((c, i) => {
      const look = { w: 0.62, d: 0.75, h: 0.66 + 0.14 * dice(i, 8), floors: 2, pitch: 0.5, chimney: i % 2 === 0 }, both = [c, '#d3d0c8'].map((col, k) => { const g = kit.live(street, i * 0.8, 0, 0); kit.house(g, col, 0, 0, { ...look, roof: k ? '#8c8a88' : ['#3d4a63', '#7c3f55', '#e8a23a', '#2f5f6a', '#c94f7a'][i], trim: k ? '#bdbab2' : '#ffffff' }); return g })
      return { fresh: both[0], dull: both[1] }
    })
    for (let i = 0; i < 2; i++) { const x = 0.55 + i * 1.05; kit.disk(street, '#ffffff', 0.13, 0.03, x, 0.24, 1.35); kit.rod(street, '#8a93a0', [x, 0, 1.35], [x, 0.25, 1.35], 0.02); for (const s of [-1, 1]) kit.disk(street, paints[(i * 2 + (s > 0 ? 1 : 0)) % 5], 0.07, 0.14, x + s * 0.22, 0, 1.35) }
    const barber = kit.person(street, -0.35, 0, 0.75, { coat: '#22202b', trousers: '#e4537a', hair: '#e4537a', size: 1.45 })
    const bottle = kit.live(barber.armR, 0.03, -0.17, 0.03); kit.disk(bottle, '#f4c02c', 0.035, 0.13, 0, -0.02, 0, 0.03, 10); kit.cone(bottle, '#ffffff', 0.02, 0.07, 0, 0.1, 0, 8)
    const doubter = kit.person(street, 2.5, 0, 1.35, { coat: '#6f7480', trousers: '#4b4f5a', hair: '#e8e6e0', size: 1.4, turn: -1.1 }), bun = kit.live(doubter.head), cane = kit.live(doubter.armR, 0.03, -0.15, 0)
    kit.ball(bun, '#ff5fa2', 0.105, 0, 0.1, -0.02, 0.085); for (let i = 0; i < 5; i++) kit.cone(bun, ['#ff5fa2', '#f4c02c', '#35a79c'][i % 3], 0.03, 0.12, -0.06 + i * 0.03, 0.15, -0.01, 6)
    kit.rod(cane, '#7a5a42', [0, 0, 0], [0, -0.18, 0.05], 0.013)
    const dab = (i: number) => 1.1 + i * 0.85
    act('dye', street, {
      seconds: 9.5,
      cues: [[0.2, () => sound.glide(600, 200, { dur: 0.5 })], ...paints.map((c, i): [number, () => void] => [dab(i) + 0.35, () => { sound.hiss({ from: 3000, to: 1800, dur: 0.25, vol: 0.08 }); sound.note([60, 64, 67, 72, 76][i], { voice: 'glass' }); sparks.burst(at(street, i * 0.8, 0.6, 0.6), { n: 16, colors: [c, '#ffffff'], up: 1.6, speed: 0.9 }) }]), [6.3, () => { sound.hiss({ from: 3000, to: 1800, dur: 0.4, vol: 0.1 }); sparks.burst(at(street, 2.5, 0.95, 1.35), { n: 26, colors: ['#ff5fa2', '#f4c02c', '#35a79c'], up: 1.8 }) }], [7, () => sound.tune('72:.5 76:.5 79:.5 76:.5 84', { bpm: 210 })]],
      idle(t) { barber.armR.rotation.z = 0.9 + 0.4 * Math.sin(t * 3); barber.head.rotation.y = 0.4 * Math.sin(t) },
      play(t) {
        row.forEach(({ fresh, dull }, i) => {
          const done = t < 0.3 || t > dab(i) + 0.35
          fresh.visible = done; dull.visible = !done
          const b = t > 1 ? boing(t, dab(i) + 0.35, 16, 5) * 0.2 : 0; fresh.scale.set(1 - b, 1 + b, 1 - b)
        })
        const steps = ramp(t, 1, 6), x = lerp(-0.35, 3.1, part(t, 0.9, 5.6)), back = ramp(t, 8.4, 9.4)
        barber.g.position.set(lerp(x, -0.35, back), 0, 0.75 + 0.05 * hold(t, 0.5, 1, 8, 9)); barber.walk(t * 9, 0.5 * (hold(t, 0.8, 1, 5.5, 5.7) + hold(t, 8.3, 8.5, 9.2, 9.4)))
        barber.g.rotation.y = (steps > 0 ? 1 : 0) * (2.3 * hold(t, 0.7, 1, 5.5, 5.8) - 0.9 * hold(t, 5.7, 5.9, 7.8, 8.2) - 1.57 * hold(t, 8.3, 8.4, 9.2, 9.4))
        const spray = paints.reduce((s, _, i) => s + hold(t, dab(i), dab(i) + 0.2, dab(i) + 0.4, dab(i) + 0.6), 0) + hold(t, 5.9, 6.1, 6.6, 6.9); barber.armR.rotation.z = 0.9; barber.armR.rotation.x = -1.7 * spray
        // The sceptic shakes his head. Then it is his turn.
        const pink = t > 6.35 && t < 9.2; bun.visible = pink; cane.visible = !(t > 7 && t < 9)
        doubter.g.visible = t > 0; doubter.head.rotation.y = 0.6 * Math.sin(t * 7) * hold(t, 1, 1.4, 5.6, 6); doubter.g.rotation.y = -1.1 * (1 - hold(t, 6.4, 6.8, 9, 9.4))
        const joy = hold(t, 6.8, 7.1, 8.8, 9.2); doubter.g.position.y = 0.25 * joy * Math.abs(Math.sin(t * 7)); doubter.armL.rotation.z = -2.5 * joy; doubter.armR.rotation.z = 2.5 * joy; doubter.g.rotation.z = 0.15 * joy * Math.sin(t * 7)
      },
      focus: 0.2 * F, look: [1.6, 1.1, 0.6], photo: 6.8,
    })

    // ---------- the cathedral: a saint and his weather ----------
    const saint = kit.live(HARBOUR)
    const cog = kit.live(saint); kit.ball(cog, '#7a4f33', 0.32, 0, 0.12, 0, 0.18, 0.66); kit.rod(cog, '#7a5a42', [0, 0.1, -0.1], [0, 1.25, -0.1], 0.03); kit.box(cog, '#f4ead2', 0.7, 0.55, 0.03, 0, 0.6, -0.14); kit.box(cog, '#b8263a', 0.1, 0.55, 0.035, 0, 0.6, -0.14); kit.box(cog, '#b8263a', 0.7, 0.1, 0.035, 0, 0.82, -0.14)
    const bishop = kit.person(saint, 0, 0, 0, { coat: '#f4efe2', trousers: '#c9a03c', hair: '#9b948c', size: 1.45 })
    kit.cone(bishop.head, '#f4efe2', 0.085, 0.2, 0, 0.12, 0, 4); kit.box(bishop.head, '#d9a53c', 0.13, 0.03, 0.13, 0, 0.11, 0); kit.box(bishop.g, '#d9a53c', 0.05, 0.2, 0.02, 0, 0.14, 0.1)
    const relic = kit.live(bishop.g, 0.13, 0.42, 0.08); kit.disk(relic, '#cfd6dd', 0.04, 0.22, 0, 0, 0, 0.032, 10); kit.disk(relic, '#e2b04a', 0.055, 0.04); kit.ball(relic, '#dfe5ea', 0.04, 0, 0.25, 0); for (let i = 0; i < 3; i++) kit.rod(relic, '#dfe5ea', [-0.022 + i * 0.022, 0.26, 0], [-0.03 + i * 0.03, 0.36, 0], 0.011)
    const storm = kit.live(saint), rain = kit.live(storm); for (const [u, v, r] of [[0, 0, 0.55], [0.55, -0.06, 0.4], [-0.55, -0.05, 0.42], [0.2, 0.2, 0.4]]) kit.ball(storm, '#7f8b9c', r, u, v, 0, r * 0.65, r * 0.8)
    for (let i = 0; i < 34; i++) { const x = -0.8 + 1.6 * dice(i, 1), y = -0.3 - 1.5 * dice(i, 2), z = -0.4 + 0.8 * dice(i, 3); kit.rod(rain, '#a9d8f0', [x, y, z], [x, y - 0.17, z], 0.014) }
    const flock = ([[-4.0, 2.3, '#3b7ea1', '#e8402f'], [-3.95, 3.35, '#6f9e5b', '#f2c23a'], [-0.35, 3.7, '#d8573c', '#3fa7a0']] as const).map(([x, z, coat, c], i) => { const p = kit.person(saint, x, G, z, { coat, size: 1.25, turn: [1.1, 1.7, -1.9][i] }), u = kit.live(p.g, 0.02, 0.62, 0); kit.lathe(u, c, [[0.3, 0], [0.24, 0.09], [0.1, 0.15], [0, 0.16]], 0, 0, 0, 10); kit.rod(u, '#5a4a40', [0, -0.3, 0.06], [0, 0.15, 0], 0.012); return { p, u } })
    const brolly = kit.live(saint, -1.9, G + 1.45, 3); kit.lathe(brolly, '#b8263a', [[1.5, 0], [1.25, 0.32], [0.7, 0.6], [0, 0.72]], 0, 0.35, 0, 10); kit.rod(brolly, '#4a3a34', [0, 0, 0], [0, 1.2, 0], 0.04)
    act('cathedral', saint, {
      seconds: 11,
      cues: [[0.2, () => sound.tune('60:2 64:2 62:2 67:3', { bpm: 130, voice: 'organ', vol: 0.09 })], [1, () => sound.hiss({ from: 2600, to: 2200, dur: 4.5, vol: 0.05 })], [5.5, () => sound.hiss({ from: 3200, to: 2400, dur: 4.5, vol: 0.09 })], ...[4.8, 5.1, 5.4].map((s): [number, () => void] => [s, () => sound.glide(200, 500, { dur: 0.12 })]), [7.6, () => { sound.glide(120, 500, { dur: 0.4, vol: 0.12 }); sound.tune('60 67 72 76:3', { bpm: 170, voice: 'organ', vol: 0.12, delay: 0.3 }) }]],
      play(t) {
        const on = t > 0.05 && t < 10.7, sail = ramp(t, 0.1, 3.4), walk = ramp(t, 3.8, 6.2)
        cog.visible = on; bishop.g.visible = on; storm.visible = on; storm.scale.setScalar(on ? 1 + 0.35 * ramp(t, 6.6, 7.4) : 1)
        cog.position.set(-3.15, 0.02 * Math.sin(t * 3), lerp(-4.6, 0.75, sail)); cog.rotation.z = 0.05 * Math.sin(t * 2.4)
        const ashore = ramp(t, 3.4, 3.9)
        bishop.g.position.set(lerp(-3.15, -3.0, walk), lerp(0.2, G, ashore) + 0.35 * hop(t, 3.4, 3.9), lerp(cog.position.z + 0.35, 1.95, ashore) + 1.05 * walk)
        bishop.g.rotation.y = 0.15 * hold(t, 3.8, 4.1, 6, 6.4); bishop.walk(t * 9, 0.6 * hold(t, 3.8, 4, 6, 6.2)); bishop.armR.rotation.x = -2.2; bishop.armR.rotation.z = 0.2
        relic.position.y = 0.42 + 0.12 * hold(t, 6.4, 6.8, 10, 10.5)
        const over = ramp(t, 6.3, 7.2)
        storm.position.set(lerp(bishop.g.position.x, -1.9, over), 2.5 + 1.1 * over, lerp(bishop.g.position.z, 3, over)); rain.position.y = -((t * 2.4) % 0.35)
        flock.forEach(({ p, u }, i) => { p.g.visible = on; const o = pop(part(t, 4.8 + i * 0.3, 5.1 + i * 0.3)) * (1 - ramp(t, 10.3, 10.6)); show(u, t > 4.8 ? o : 0); p.armR.rotation.x = t > 4.7 ? -2 : 0; p.armL.rotation.z = -2.4 * hold(t, 1.5, 1.8, 4.2, 4.6) * (0.9 + 0.1 * Math.sin(t * 9)) })
        const big = t > 7.6 ? pop(part(t, 7.6, 8.1)) * (1 - ramp(t, 10.2, 10.6)) : 0; show(brolly, big * 0.82)
      },
      focus: 0.25 * F * 1.2, look: [-2.5, 2.2, 2.2],
    })

    // ---------- the tower ----------
    const VALBERG = real(58.97197, 5.73126), knoll = kit.hill(root, VALBERG[0], VALBERG[1], 1, 0.6, { colors: ['#9cc070', '#a9a496', '#b7b0a4'], seed: 3 }), TY = Math.max(G, knoll(...VALBERG) - 0.05)
    const watch = kit.live(root, VALBERG[0], TY, VALBERG[1]); watch.rotation.y = -0.35; watch.scale.setScalar(1.15)
    kit.disk(watch, '#c9beac', 0.46, 1.35, 0, 0, 0, 0.42, 8); kit.disk(watch, '#aea391', 0.54, 0.1, 0, 1.33, 0, 0.54, 8); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; kit.box(watch, '#c9beac', 0.16, 0.16, 0.16, Math.cos(a) * 0.46, 1.43, Math.sin(a) * 0.46) }
    for (const y of [0.4, 0.88]) kit.box(watch, kit.window, 0.13, 0.22, 0.06, 0, y, 0.42)
    kit.disk(watch, '#b3a895', 0.2, 0.32, -0.16, 1.43, -0.16, 0.2, 10); kit.cone(watch, '#5f8074', 0.26, 0.24, -0.16, 1.75, -0.16, 10)
    const old = kit.person(watch, 0.1, 1.43, 0.2, { coat: '#3f5f8a', hair: '#e8e6e0', size: 1.3 }); kit.ball(old.head, '#f2f0ea', 0.075, 0, -0.03, 0.06, 0.13, 0.05); kit.ball(old.head, '#26324a', 0.1, 0, 0.13, -0.01, 0.05)
    const glassy = kit.live(old.head, 0.02, 0.07, 0.09); kit.rod(glassy, '#d9a53c', [0, 0, 0], [0, 0, 0.26], 0.028); kit.rod(glassy, '#8a5a2c', [0, 0, 0.14], [0, 0, 0.34], 0.036)
    const smokery = kit.live(watch, 2.5, G - TY, 0.9); kit.house(smokery, '#a5432e', 0, 0, { w: 0.62, d: 0.66, h: 0.44, roof: '#4b4a50', door: true }); const smoke = [0, 1, 2, 3].map((i) => { const g = kit.live(smokery); kit.ball(g, '#6d6a70', 0.17); g.name = 's' + i; return g })
    const crew = ['#e8402f', '#e8402f', '#e8402f'].map((coat, i) => { const p = kit.person(watch, 0, 0, 0, { coat, size: 1.15, hair: '#d9a53c' }); const b = kit.live(p.g, 0, 0.2, 0.17); kit.disk(b, '#8b98a8', 0.06, 0.11, 0, 0, 0, 0.075, 10); return { p, b, i } })
    const cook = kit.person(watch, 2.35, 0, 0.9, { coat: '#f4efe2', size: 1.25, hair: '#8a5a2c' }), kipper = kit.live(cook.armR, 0.04, -0.16, 0.05); kit.rod(kipper, '#8a6242', [0, 0, 0], [0, 0, 0.3], 0.013); for (let i = 0; i < 3; i++) { kit.ball(kipper, '#d99a3a', 0.035, 0, -0.1, 0.08 + i * 0.1, 0.1, 0.03); kit.cone(kipper, '#d99a3a', 0.04, 0.05, 0, -0.22, 0.08 + i * 0.1, 6) }
    const hut = (x: number, y: number, z: number) => at(watch, x, y, z)
    secret('tobias', watch, {
      seconds: 10,
      cues: [[2, () => sound.tune('50:.6 57:.6 50:.6 57:.6 50:.6 57:.6', { bpm: 230, voice: 'brass', vol: 0.12 })], ...[4.5, 4.85, 5.2].map((s): [number, () => void] => [s, () => { sound.hiss({ from: 1800, to: 500, dur: 0.5, vol: 0.18 }); sparks.burst(hut(2.45, 0.3, 1.35), { n: 24, colors: ['#8fd3ee', '#ffffff', '#5ab0d8'], up: 1.8, speed: 1.3, size: 0.06 }) }]), [6.2, () => sound.note(80, { voice: 'wood' })], [7.2, () => sound.tune('60 57 53:2', { bpm: 170, voice: 'wood', vol: 0.14 })]],
      idle(t) { old.g.rotation.y = 0.9 * Math.sin(t * 0.6) },
      play(t) {
        const see = ramp(t, 0.9, 1.4) * (1 - ramp(t, 9.4, 9.9))
        old.g.rotation.y = 0.9 * Math.sin(t * 2.4) * (1 - ramp(t, 0.7, 1.2)) * (t > 0 ? 1 : 0) + 1 * see; old.g.position.y = 1.43 + 0.12 * Math.abs(Math.sin(t * 9)) * hold(t, 1.8, 2, 3.6, 3.9)
        old.armL.rotation.z = -2.5 * hold(t, 1.8, 2, 3.7, 4); old.armR.rotation.x = -2 + 1.2 * hold(t, 6.8, 7, 9.2, 9.6); glassy.visible = t < 6.8 || t > 9.6; old.head.rotation.x = 0.5 * hold(t, 7, 7.3, 9, 9.4); old.head.rotation.z = 0.25 * Math.sin(t * 5) * hold(t, 7, 7.3, 9, 9.4)
        smoke.forEach((g, i) => { const f = (t * 0.6 + i / 4) % 1, big = hold(t, 0.5, 1.2, 5, 5.8); g.position.set(0.12 + 0.35 * f, 0.92 + 1.3 * f, -0.13); show(g, big * (0.5 + 1.3 * f) * (1 - f * 0.5)) })
        crew.forEach(({ p, b, i }) => {
          // From behind the tower, round its foot, to the door.
          const k = ramp(t, 2.5 + i * 0.35, 4.2 + i * 0.35), round = part(k, 0, 0.55), on = part(k, 0.55, 1), wx = lerp(lerp(-0.1, 1.25, round), 2 - i * 0.25, on), wz = lerp(lerp(-0.95, 0.5, round), 1.62, on) + (i % 2) * 0.1 * on, floor = hut(wx, 0, wz), throwing = hold(t, 4.3 + i * 0.35, 4.5 + i * 0.35, 4.8 + i * 0.35, 5.1 + i * 0.35)
          p.g.visible = t > 2.5 + i * 0.35 && t < 9.7
          p.g.position.set(wx, (Math.max(G, knoll(floor.x, floor.z)) - TY) / 1.15, wz); p.g.rotation.y = lerp(0.75, 1.95, part(k, 0.8, 1)); p.walk(t * 14 + i, 0.8 * (k > 0 && k < 1 ? 1 : 0))
          p.armL.rotation.x = p.armR.rotation.x = -0.9 - 1.1 * throwing; b.rotation.x = 1.6 * throwing; b.position.y = 0.2 + 0.15 * throwing
        })
        // Not a fire. Supper.
        cook.g.visible = t > 5.7 && t < 9.7
        cook.g.position.set(2.35, (G - TY) / 1.15, lerp(0.9, 1.6, ramp(t, 5.7, 6.3))); cook.g.rotation.y = -0.6; cook.armR.rotation.x = -1.6 * ramp(t, 6, 6.4); cook.head.rotation.y = 0.35 * Math.sin(t * 9) * hold(t, 6.2, 6.4, 7.2, 7.5)
      },
      focus: 0.24 * F * 1.15, look: [1.1, 1.5, 1.1], photo: 6.9,
    })

    // ---------- the oil ----------
    const steel = '#c9d0d4', museum = kit.group(root, real(58.97361, 5.73472)[0], 0.35, real(58.97361, 5.73472)[1]); museum.rotation.y = 0.9; museum.scale.setScalar(1.15)
    kit.box(museum, '#8f8a84', 1.5, 0.5, 0.75, -0.1, 0, 0.35); kit.box(museum, '#dfe3e2', 1.35, 0.6, 0.55, -0.1, 0.5, 0.35); kit.box(museum, kit.window, 1.2, 0.2, 0.57, -0.1, 0.72, 0.35)
    for (const [x, z, h] of [[0.75, -0.25, 1], [0.75, 0.45, 1.15], [0.3, -0.6, 0.85]]) { kit.disk(museum, steel, 0.27, h, x, 0.1, z, 0.27, 18); kit.disk(museum, '#7d878e', 0.3, 0.06, x, 0.1 + h, z, 0.3, 18); kit.rod(museum, '#6d6a66', [x, -0.4, z], [x, 0.1, z], 0.06) }
    const rig = kit.live(root, 10.6, 0, 4.6), yellow = '#f2b92e'; rig.rotation.y = -0.3; rig.scale.setScalar(1.15)
    for (const [x, z] of [[-0.6, -0.42], [0.6, -0.42], [-0.6, 0.42], [0.6, 0.42]]) kit.disk(rig, yellow, 0.1, 0.8, x, -0.05, z, 0.1, 12)
    const deck = kit.live(rig, 0, 0.72, 0)
    kit.box(deck, '#d8573c', 1.6, 0.16, 1.15); kit.box(deck, '#f4f1ea', 0.5, 0.34, 0.5, -0.5, 0.16, -0.25); kit.box(deck, kit.window, 0.4, 0.1, 0.52, -0.5, 0.3, -0.25); kit.disk(deck, '#4b7a5a', 0.3, 0.04, -0.5, 0.54, -0.25)
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) kit.rod(deck, yellow, [0.2 + a * 0.22, 0.16, -0.12 + b * 0.22], [0.2 + a * 0.06, 1.55, -0.12 + b * 0.06], 0.022)
    for (let i = 0; i < 4; i++) { const w = 0.22 - i * 0.04, y = 0.3 + i * 0.34; for (const s of [-1, 1]) { kit.rod(deck, yellow, [0.2 - w * s, y, -0.12 + w], [0.2 + w * s, y + 0.3, -0.12 + w], 0.014); kit.rod(deck, yellow, [0.2 + w, y, -0.12 - w * s], [0.2 + w, y + 0.3, -0.12 + w * s], 0.014) } }
    kit.rod(deck, steel, [0.75, 0.16, -0.4], [1.35, 0.75, -0.55], 0.025)
    const flame = kit.live(deck, 1.38, 0.76, -0.55); kit.ball(flame, kit.lit('#ff8a1f'), 0.16, 0, 0.16, 0, 0.25); kit.ball(flame, kit.lit('#ffe07a'), 0.09, 0, 0.12, 0.08, 0.15); kit.halo(flame, '#ff9a3a', 1.6, 0, 0.2, 0, { always: true, strength: 0.5 })
    const drill = kit.live(deck, 0.2, 0.16, -0.12); kit.box(drill, '#6d7680', 0.05, 1.3, 0.05); kit.box(drill, '#e8402f', 0.24, 0.05, 0.05, 0, 0.3, 0)
    const gush = kit.live(deck, 0.2, 1.6, -0.12); kit.lathe(gush, '#2a1c17', [[0, 0], [0.07, 0], [0.09, 0.7], [0.26, 1.0], [0.2, 1.12], [0, 1.15]], 0, 0, 0, 12); for (let i = 0; i < 6; i++) kit.ball(gush, '#2a1c17', 0.1, Math.cos(i * 1.05) * 0.32, 0.86 - (i % 2) * 0.12, Math.sin(i * 1.05) * 0.32)
    const boss = kit.person(deck, -0.35, 0.16, 0.35, { coat: '#8b98a8', trousers: '#5a6472', hair: '#c9803a', size: 1.3 }), bag = kit.live(deck); kit.box(bag, '#7a4a2c', 0.24, 0.17, 0.08); kit.box(bag, '#4a2c1a', 0.08, 0.04, 0.03, 0, 0.17, 0); kit.cone(boss.head, '#f3e3bd', 0.13, 0.05, 0, 0.13, 0)
    const hands = [0.38, 0.7].map((x, i) => { const p = kit.person(deck, x, 0.16, 0.42, { coat: '#e98a2c', trousers: '#e98a2c', size: 1.15, turn: i ? -0.5 : 0.4 }); kit.ball(p.head, '#f2c23a', 0.098, 0, 0.1, 0, 0.075); return p })
    const oily = kit.group(hands[0].g, 0, 0, 0); oily.name = 'oily'
    act('oil', rig, {
      seconds: 10,
      cues: [[0.4, () => sound.glide(70, 95, { dur: 4, type: 'sawtooth', vol: 0.05 })], [1.4, () => sound.tune('60 58 55:2', { bpm: 150, voice: 'wood' })], [4.3, () => { sound.note(33, { voice: 'wood', vol: 0.35, dur: 1 }); sound.hiss({ from: 200, to: 700, dur: 1.2, vol: 0.25 }) }], [5, () => { sound.hiss({ from: 500, to: 1200, dur: 3, vol: 0.15 }); sparks.burst(at(rig, 0.2, 3.2, -0.12), { n: 50, colors: ['#2a1c17', '#4a3024'], up: 2.4, speed: 1.8, size: 0.09, life: 1.6 }) }], [5.8, () => { sound.tune('60:.5 64:.5 67:.5 72', { bpm: 190, voice: 'brass' }); sparks.burst(at(rig, 0.2, 3.2, -0.12), { n: 40, colors: ['#2a1c17'], up: 2, speed: 1.6, size: 0.08, life: 1.5 }) }], [7, () => { sound.tune('84:.5 88:.5 91:.5 96', { bpm: 240, voice: 'glass' }); sparks.burst(at(rig, 0.2, 3.2, -0.12), { n: 60, colors: ['#ffd23f', '#f2b92e', '#fff0a8'], up: 2.6, speed: 2, size: 0.1, life: 1.8 }) }], [8, () => sparks.burst(at(rig, 0.2, 3.2, -0.12), { n: 50, colors: ['#ffd23f', '#f2b92e', '#fff0a8'], up: 2.4, speed: 2.2, size: 0.1, life: 1.6 })]],
      idle(t) { drill.rotation.y = t * 0.8 },
      play(t) {
        const work = t > 0 && t < 4.2, struck = ramp(t, 4.9, 5.3) * (1 - ramp(t, 9, 9.7)), shake = hold(t, 4.2, 4.4, 5.2, 5.6)
        drill.rotation.y = t * 9; drill.position.y = 0.16 - 0.12 * (work ? Math.abs(Math.sin(t * 1.5)) : 0)
        deck.rotation.set(0.02 * Math.sin(t * 50) * shake, 0, 0.025 * Math.sin(t * 43) * shake)
        gush.visible = struck > 0.01; gush.scale.set(1 + 0.1 * Math.sin(t * 17), Math.max(0.01, struck * (0.9 + 0.12 * Math.sin(t * 13))), 1 + 0.1 * Math.sin(t * 19)); gush.rotation.y = t * 3
        show(flame, struck * (1 + 0.15 * Math.sin(t * 21))); if (!struck) flame.visible = false
        // The boss has packed. He looks at his watch, leaves … and comes back rather fast.
        const leave = ramp(t, 2.2, 4) * (1 - ramp(t, 4.6, 5)), joy = hold(t, 5.1, 5.4, 9, 9.5)
        boss.g.visible = t > 0; boss.g.position.set(-0.35 - 0.3 * leave, 0.16 + 0.3 * joy * Math.abs(Math.sin(t * 8)), 0.35); boss.g.rotation.y = -1.4 * hold(t, 2.1, 2.3, 4.3, 4.6); boss.walk(t * 9, 0.6 * hold(t, 2.2, 2.4, 3.8, 4))
        boss.armL.rotation.x = -1.6 * hold(t, 0.8, 1, 1.9, 2.1); boss.head.rotation.x = 0.4 * hold(t, 0.8, 1, 1.9, 2.1); boss.head.rotation.y = 0.5 * Math.sin(t * 6) * hold(t, 1.2, 1.3, 1.8, 2)
        boss.armL.rotation.z = -2.6 * joy; boss.armR.rotation.z = 2.6 * joy
        const fly = part(t, 5.2, 7); bag.visible = t > 0 && (t < 6.95 || t > 9.6); bag.position.set(t < 5.2 || t > 9.6 ? boss.g.position.x + 0.2 * Math.cos(boss.g.rotation.y) : -0.15 - 1.8 * fly, t < 5.2 || t > 9.6 ? 0.17 + 0.05 : 0.3 + 4.4 * fly * (1 - fly) - 1.1 * fly * fly, 0.42 + 0.7 * (t < 9.6 ? fly : 0)); bag.rotation.z = t < 9.6 ? fly * 9 : 0
        hands.forEach((p, i) => { p.g.visible = t > 0; p.armL.rotation.z = -2.6 * joy; p.armR.rotation.z = 2.6 * joy; p.g.position.y = 0.16 + 0.28 * joy * Math.abs(Math.sin(t * 8 + 1 + i)); p.head.rotation.z = 0.35 * hold(t, 0.4, 1, 4, 4.2); p.armR.rotation.x = 0 })
      },
      focus: 0.26 * F * 1.15, look: [0, 2.2, 0],
    })

    // ---------- the swords ----------
    const field = kit.live(frame([0, 0], [-13, 8.3], -0.35, 1.25), 0, G, 0)
    kit.ball(field, '#a29a90', 1.5, 0, -0.05, 0, 0.42, 0.8); kit.ball(field, '#b5ada1', 0.8, 0.7, 0, 0.15, 0.4, 0.6); kit.ball(field, '#8f8881', 0.7, -0.85, 0, 0.1, 0.36, 0.6)
    const bronze = '#7f7a52', gilt = '#b0913f', blades = ([[-0.85, 0.2, 2.5], [0.05, 0.28, 2], [0.8, 0.3, 1.9]] as const).map(([x, y, h], i) => {
      const g = kit.live(field, x, y, 0), k = h / 2.5
      kit.cut(g, i ? '#8d8a68' : '#a08c4c', [[-0.045, -0.7], [0.045, -0.7], [0.14 * k, 0], [0.15 * k, h * 0.7], [-0.15 * k, h * 0.7], [-0.14 * k, 0]], 0.07); kit.box(g, bronze, 0.035, h * 0.62, 0.085, 0, 0.05, 0)
      kit.box(g, i ? bronze : gilt, 0.62 * k, 0.12, 0.16, 0, h * 0.7, 0); kit.disk(g, '#5d4636', 0.06, h * 0.2, 0, h * 0.7 + 0.1, 0, 0.055, 10); kit.ball(g, i ? bronze : gilt, 0.17 * k, 0, h * 0.94, 0, 0.13 * k, 0.09)
      return { g, y, h }
    })
    const vikings = [['#b8263a', '#e2b04a'], ['#3b6ea1', '#8a5a2c'], ['#4f8a54', '#c9803a']].map(([coat, hair], i) => { const p = kit.person(field, -1.4 + i * 0.5, 0.1, 1.1, { coat, hair, size: 1.35 }); kit.ball(p.head, hair, 0.07, 0, 0, 0.055, 0.09, 0.05); kit.cone(p.head, '#8b98a8', 0.095, 0.13, 0, 0.11, -0.01, 10); p.g.rotation.order = 'YXZ'; return p })
    const clang = [1.3, 1.95, 2.6], drop = [3.3, 3.75, 4.2]
    act('swords', field, {
      seconds: 10.5,
      cues: [[0.3, () => sound.glide(120, 500, { dur: 0.7, type: 'triangle' })], ...clang.map((s): [number, () => void] => [s, () => { sound.note(84, { vol: 0.16, dur: 0.6 }); sound.note(79, { voice: 'glass', dur: 0.5 }); sparks.burst(at(field, -0.1, 2.5, 0.1), { n: 18, colors: ['#fff3b0', '#ffd23f'], speed: 2, up: 1.2, life: 0.6 }) }]), ...drop.map((s, i): [number, () => void] => [s + 0.25, () => { sound.note(38 + i * 2, { voice: 'wood', vol: 0.35, dur: 0.8 }); sparks.burst(at(field, blades[i].g.position.x, 0.4, 0.3), { n: 20, colors: ['#b5ada1', '#8f8881'], up: 1.8 }) }]), ...[5.6, 6.2, 6.8].map((s): [number, () => void] => [s, () => sound.glide(140, 190, { dur: 0.3, type: 'sawtooth', vol: 0.05 })]), [7.3, () => sound.glide(500, 150, { dur: 0.3 })], [8.7, () => sound.tune('60 64 67:2', { bpm: 180, voice: 'brass', vol: 0.08 })]],
      play(t) {
        blades.forEach(({ g, y, h }, i) => {
          const up = t < drop[i] ? ramp(t, 0.3, 1) : 1 - part(t, drop[i], drop[i] + 0.25) ** 2, hit = clang.reduce((s, c) => s + Math.max(0, 1 - Math.abs(t - c) / 0.3), 0)
          g.position.y = y + 1.25 * up; g.rotation.z = up * (i === 0 ? -0.5 * hit + 0.25 : i === 1 ? 0.5 * hit - 0.25 : 0.65 * hit - 0.35) * (t < 3 ? 1 : 1 - ramp(t, 2.9, 3.2)) + boing(t, drop[i] + 0.25, 40, 6) * 0.06
          g.name = 'sword' + h
        })
        const on = t > 0.2 && t < 10.2, tug = hold(t, 5.3, 5.5, 7.2, 7.3), fallen = hold(t, 7.25, 7.5, 8.2, 8.6), peace = hold(t, 8.6, 8.9, 10, 10.3)
        vikings.forEach((p, i) => {
          const s = ramp(t, 4.6, 5.3), back = ramp(t, 8.2, 8.7)
          p.g.visible = on
          // Two take hold of the biggest blade, the third takes hold of the second. Then they lose their grip, and lie on their backs below the rock.
          const drop = ramp(t, 7.2, 7.45), [x0, x1, x2, x3] = [-1.4 + i * 1.3, [-1.1, -0.58, -0.22][i], -1.45 + i * 0.75, -0.7 + i * 0.62]
          p.g.position.set(lerp(lerp(lerp(x0, x1, s), x2, drop), x3, back), lerp(0.3 * s, 0.14, drop) * (1 - back) + 0.3 * hop(t, 7.2, 7.45), lerp(lerp(1.25, [0.2, 0.22, 0.5][i], s), 1.1, drop) + 0.15 * back)
          p.g.rotation.y = lerp(lerp(0, Math.PI, hold(t, 0.3, 0.6, 8.2, 8.7)), [2.2, 4, 4.1][i], s * (1 - drop)) + peace * (i === 0 ? 1.3 : i === 2 ? -1.3 : 0)
          p.g.rotation.x = -0.45 * tug * (0.7 + 0.3 * Math.sin(t * 10)) - 1.45 * fallen
          p.armL.rotation.x = p.armR.rotation.x = -1.5 * tug - 1.4 * peace * (1 + 0.15 * Math.sin(t * 14)); p.armL.rotation.z = -2.4 * (fallen + hold(t, 1.2, 1.3, 3, 3.2) * 0.8); p.armR.rotation.z = -p.armL.rotation.z
          p.walk(t * 10, 0.6 * hold(t, 4.6, 4.8, 5.2, 5.3)); if (tug || fallen || peace) p.armL.rotation.x = p.armR.rotation.x = -1.5 * tug - 1.4 * peace * (1 + 0.15 * Math.sin(t * 14))
        })
      },
      focus: 0.25 * F * 1.25, look: [-0.1, 2.1, 0.3],
    })

    // ---------- Shaggy Harald ----------
    const shore = kit.live(frame([0, 0], [-14.4, 4.9], -0.15, 1.1), 0, G, 0), HAIR = '#a8662c'
    kit.ball(shore, '#8f8881', 0.34, 0, 0.05, 0, 0.24, 0.3)
    const harald = kit.person(shore, 0, 0.12, 0.12, { coat: '#b8263a', trousers: '#4a3a34', hair: HAIR, size: 1.75 }); kit.box(harald.g, '#e2b04a', 0.2, 0.025, 0.16, 0, 0.2, 0)
    harald.legL.rotation.x = harald.legR.rotation.x = -1.2
    const mop = kit.live(harald.head, 0, 0.09, -0.03), train = kit.live(shore, 0.18, 0, -0.08), tidy = kit.live(harald.head), crown = kit.live(harald.head)
    for (let i = 0; i < 26; i++) { const a = dice(i, 1) * TAU, e = dice(i, 2) * 1.7 - 0.55, r = 0.1, x = Math.cos(a) * Math.cos(e) * r, y = Math.sin(e) * r, z = Math.sin(a) * Math.cos(e) * r; if (z > 0.035 && y < 0.05) continue; kit.ball(mop, ['#a8662c', '#8f5423', '#bb7a38'][i % 3], 0.045 + 0.02 * dice(i, 3), x, y, z) }
    for (let i = 0; i < 9; i++) { const a = -0.5 + i * 0.5; const c = kit.cone(mop, '#bb7a38', 0.025, 0.11, Math.cos(a) * 0.1, 0.06, -0.05, 6); c.rotation.z = -1.4 + a * 0.75 - 0.3 }
    for (let i = 0; i < 24; i++) { const k = i / 23; kit.ball(train, ['#a8662c', '#8f5423', '#bb7a38'][i % 3], 0.2 - 0.06 * k, 0.1 + 2.5 * k, 0.13 + 0.05 * dice(i, 1) + (k < 0.12 ? 0.2 : 0), 0.32 * Math.sin(k * 7) + 0.12 * (dice(i, 2) - 0.5), 0.13 - 0.04 * k, 0.15) }
    kit.ball(tidy, '#f3cf5a', 0.105, 0, 0.09, -0.02, 0.09); for (const s of [-1, 1]) kit.ball(tidy, '#f3cf5a', 0.045, s * 0.085, 0.01, -0.03, 0.1, 0.05); kit.ball(tidy, '#f3cf5a', 0.085, 0, 0, -0.07, 0.12, 0.045); kit.ball(tidy, '#f3cf5a', 0.05, 0.03, 0.155, 0.045, 0.03)
    kit.disk(crown, '#e2b04a', 0.085, 0.045, 0, 0.165, -0.01, 0.095, 12); for (let i = 0; i < 6; i++) kit.cone(crown, '#e2b04a', 0.025, 0.07, Math.cos(i * 1.047) * 0.08, 0.2, -0.01 + Math.sin(i * 1.047) * 0.08, 6)
    const years = ['Year 1', 'Year 5', 'Year 10'].map((s) => { const g = kit.live(shore, 0, 1.75, 0); kit.sign(g, s, 0.36); return g })
    const earl = kit.person(shore, -1.4, 0, 0.2, { coat: '#3b6ea1', hair: '#6d4630', size: 1.55, turn: Math.PI / 2 }), shears = kit.live(earl.g, 0.06, 0.34, 0.24)
    const jaws = [-1, 1].map((s) => { const j = kit.live(shears, 0, 0, 0); kit.box(j, '#cfd6dd', 0.03, 0.04, 0.38, 0, s * 0.012, 0.18); kit.ring(j, '#e8402f', 0.05, 0.014, 0, s * -0.03, -0.06).rotation.y = Math.PI / 2; return j })
    const nester = kit.gull(shore, 0, 0, 0, 1.3)
    secret('hair', shore, {
      seconds: 10,
      cues: [[0.5, () => sound.glide(200, 500, { dur: 3, type: 'triangle', vol: 0.05 })], ...[0.4, 1.6, 2.8].map((s, i): [number, () => void] => [s, () => sound.note(55 + i * 5, { voice: 'wood' })]), [3.7, () => sound.glide(900, 600, { dur: 0.2, type: 'sawtooth', vol: 0.04 })], ...[5.5, 5.8, 6.1].map((s): [number, () => void] => [s, () => { sound.note(90, { voice: 'wood', dur: 0.06, vol: 0.16 }); sparks.burst(at(shore, 0, 1.2, 0), { n: 14, colors: ['#a8662c', '#bb7a38'], up: 1.6 }) }]), [6.6, () => { sound.tune('67:.5 72:.5 76:.5 79:.5 84:2', { bpm: 220, voice: 'glass', vol: 0.13 }); sparks.burst(at(shore, 0, 1.35, 0.1), { n: 30, colors: ['#fff3b0', '#f3cf5a', '#ffffff'], up: 1.5, speed: 1.4 }) }]],
      idle(t) { mop.rotation.z = 0.1 * Math.sin(t * 2.2); harald.head.rotation.z = 0.08 * Math.sin(t * 1.1) },
      play(t) {
        const grow = ramp(t, 0.4, 4), cut = t > 6.25 && t < 9.8, off = part(t, 6.25, 7)
        mop.scale.setScalar(1.35 + 2.1 * grow * (t > 9.8 ? 0 : 1)); mop.position.set(cut ? 2.4 * off * 0.5 : 0, 0.09 + 0.1 * grow * (t < 9.8 ? 1 : 0) + (cut ? 0.7 * hop(off, 0, 1) - 0.5 * off : 0), -0.03 - 0.16 * grow * (t < 9.8 ? 1 : 0)); mop.visible = !(cut && off >= 1)
        mop.rotation.z = cut ? -2 * off : 0; harald.head.rotation.set(0, 0, 0)
        train.visible = t > 0.8 && t < 9.7; train.scale.set(Math.max(0.01, ramp(t, 0.8, 4.2)), 1, 1); train.position.x = 0.18 + 0.35 * ramp(t, 6.3, 6.8)
        tidy.visible = cut; crown.visible = cut
        years.forEach((g, i) => { const s = 0.4 + i * 1.2; show(g, t > s && t < (i < 2 ? s + 1.2 : 5) ? pop(part(t, s, s + 0.3)) * 1 : 0) })
        years.forEach((g) => (g.position.y = 1.55 + 0.75 * grow))
        nester.visible = t > 2.6 && t < 8; const land = ramp(t, 2.6, 3.7), flee = ramp(t, 6.2, 8)
        nester.position.set(lerp(3, 0.05, land) - 3 * flee, lerp(2.6, 1.78, land) + 1.6 * flee, -0.1); nester.flap(t * 14 * (land < 1 || flee > 0 ? 1 : 0)); nester.rotation.y = flee > 0 || land < 1 ? Math.PI : 2.4
        earl.g.visible = t > 3.8 && t < 9.7
        // He lives just behind, and comes round the corner of his house.
        const come = part(t, 3.8, 5.2), bend = part(come, 0, 0.3), on = part(come, 0.3, 1); earl.g.position.set(lerp(lerp(-1.68, -1.06, bend), -0.85, on) - 0.25 * ramp(t, 6.4, 6.8), 0, lerp(lerp(-2.28, -2.05, bend), 0.15, on)); earl.g.rotation.y = lerp(lerp(1.3, 0.1, part(come, 0.35, 0.45)), Math.PI / 2, part(come, 0.85, 1)); earl.walk(t * 10, 0.6 * (come > 0 && come < 1 ? 1 : 0)); earl.armL.rotation.x = earl.armR.rotation.x = -1.6; const snip = hold(t, 5.2, 5.4, 6.2, 6.3); shears.position.y = 0.34 + 0.14 * snip; jaws.forEach((j, i) => (j.rotation.x = (i ? 1 : -1) * (0.12 + 0.3 * snip * Math.abs(Math.sin(t * 10)))))
        harald.g.position.y = 0.12 + 0.12 * Math.abs(Math.sin(t * 7)) * hold(t, 7, 7.2, 9, 9.4); harald.head.rotation.y = 0.55 * Math.sin(t * 3.5) * hold(t, 6.7, 7, 9, 9.5); harald.armR.rotation.z = 2.7 * hold(t, 7, 7.3, 9, 9.5); harald.armL.rotation.z = -2.7 * hold(t, 7, 7.3, 9, 9.5)
      },
      focus: 0.22 * F * 1.1, look: [0.6, 1.9, 0], photo: 4.6,
    })
    kit.house(root, '#fbf7ee', -15.95, 2.9, { w: 0.7, d: 0.84, h: 0.5, pitch: 0.6, y: G, turn: 0.3, roof: '#5a5f66' })
    // His ship waits below.
    const ship = kit.live(root, -17.7, 0, 6.2); ship.rotation.y = 0.2; ship.scale.setScalar(1.2)
    kit.ball(ship, '#7a4f33', 0.95, 0, 0.1, 0, 0.17, 0.27); for (const s of [-1, 1]) { kit.tube(ship, '#7a4f33', [[s * 0.8, 0.15, 0], [s * 1.02, 0.35, 0], [s * 1.02, 0.62, 0], [s * 0.9, 0.7, 0]], 0.045); for (let i = 0; i < 6; i++) kit.ball(ship, ['#e2b04a', '#b8263a'][i % 2], 0.09, -0.52 + i * 0.21, 0.2, s * 0.25, 0.09, 0.03) }
    kit.rod(ship, '#7a5a42', [0, 0.1, 0], [0, 1.3, 0], 0.03); for (let i = 0; i < 5; i++) kit.box(ship, i % 2 ? '#b8263a' : '#fff3e0', 0.19, 0.66, 0.03, -0.38 + i * 0.19, 0.55, 0.04)
    every((t) => { ship.position.y = 0.03 * Math.sin(t * 1.4); ship.rotation.z = 0.03 * Math.sin(t * 1.1) })

    // ---------- roads ----------
    // The main road on both sides of the bridge, one out to the swords, and a short one to the square. The trains start behind Breiavatnet.
    const ROADS: P2[][] = [flat(0, off + 1), [[-3.3, 5.8], [-5.4, 6.9], [-8.2, 6.7], [-10.4, 7.2]], [[2.9, 1.3], [3.55, 1.3]], flat(on - 1, main.length - 1)]
    const tar = ROADS.map((r, i) => kit.path(root, '#7f8489', r, i === 2 ? 0.4 : 0.5, { y: G + (i === 2 ? 0.018 : 0.024) }).curve.getSpacedPoints(40)), onRoad = (x: number, z: number, d: number) => tar.some((c) => c.some((p) => Math.hypot(p.x - x, p.z - z) < d))
    tar.push(main); kit.path(root, '#e9e4d6', ROADS[0], 0.03, { y: G + 0.03 }); kit.disk(root, '#7f8489', 0.6, 0.02, -10.7, G, 7.2); kit.disk(root, '#7f8489', 0.36, 0.02, main.at(-1)!.x, G, main.at(-1)!.z)
    const RAILS: P2[] = [[5.2, 7.5], [6.4, 8.6], [7, 10.2], [6.9, 12.6]], railway = kit.path(root, '#a39a90', RAILS, 0.4, { y: G + 0.034 }).curve; tar.push(railway.getSpacedPoints(50))
    world.waters('sorland', { lane: onRails([[curved(railway, G + 0.05), [6.9, 12.6], [5.2, 7.5]]], [[5.2, 7.5, 'Stavanger']]), size: 2.6, far: 2 })
    for (let i = 0; i < 26; i++) { const p = railway.getPointAt((i + 0.5) / 26), d = railway.getTangentAt((i + 0.5) / 26); kit.box(root, '#6b5344', 0.07, 0.012, 0.34, p.x, G + 0.036, p.z).rotation.y = Math.atan2(-d.z, d.x) }
    for (const s of [-0.1, 0.1]) kit.path(root, '#5d6068', railway.getSpacedPoints(24).map((p, i): P2 => { const d = railway.getTangentAt(i / 24); return [p.x - d.z * s, p.z + d.x * s] }), 0.028, { y: G + 0.054 })
    kit.house(carries(kit.group(root), 'sorland'), '#e8dcc4', 4.8, 8.55, { w: 0.6, d: 1.1, h: 0.45, y: G, turn: 0.75, roof: '#6d6a6a' }) // the station, with its platform and the end of the line
    const quayside = railway.getSpacedPoints(24).slice(1, 11), beside = (s: number) => quayside.map((p, i): P2 => { const d = railway.getTangentAt((i + 1) / 24); return [p.x - d.z * s, p.z + d.x * s] })
    kit.area(root, '#cfc9bb', [...beside(0.24), ...beside(0.52).reverse()], { y: G, h: 0.07, soft: false })
    { const g = kit.group(root, 5.2, G, 7.5), d = railway.getTangentAt(0); g.rotation.y = Math.atan2(-d.z, d.x); kit.box(g, '#b8263a', 0.07, 0.17, 0.36, -0.06, 0.03, 0); kit.box(g, '#f4f1ea', 0.08, 0.05, 0.37, -0.06, 0.11, 0) }

    // ---------- the newer guests ----------
    const SLOOP: P2 = [10.3, -1.5], SEA: P2 = quay(10.2, 1.72), SHORE: P2 = quay(8.95, 1.72), WALL: P2 = [6.3, 2.6], HALL = quay(12.2, -2.5), PARK: P2 = [2.95, -3.75]
    vagen(world, quay, F); sloop(world, SLOOP, -0.35, F); iron(world, SEA, SHORE, F); nuart(world, WALL, -0.3, F); concertHall(kit, root, HALL, 0.576); const play = geopark(kit, root, PARK); every(play)

    // ---------- homes around the centre ----------
    const LAMPS: P2[] = [[3, 3.6], [4.2, 6.8], [3.1, 10], [4.3, 12.4], [-6.9, 7.3], [4.1, -2.1], [-2.9, -5.6], [2.7, 1.8]]
    // Iron men, on their way from the art museum by the lake to the harbour. With the one in the sea there are 23.
    const route = new T.CatmullRomCurve3([[-6.3, 8.1], [-4.4, 7.4], [-1.5, 6.5], [1.1, 5.9], [2.1, 3.4], [1.7, 0], [-0.4, -0.8], [-1.35, -1.55], [-3, -3.2], [-4.3, -4.7]].map(([x, z]) => new T.Vector3(x, 0, z))), men = Array.from({ length: 22 }, (_, i) => route.getPointAt(i / 21))
    const busy: [number, number, number][] = [...men.map(({ x, z }): [number, number, number] => [x, z, 0.75]), [0.2, -3.2, 1.7], [-0.05, 1.1, 1.55], [-11.6, 5.3, 1.3], [-15.95, 2.9, 1.27], [-12.2, -3.5, 1.3], [5.7, 4.6, 1.5], [6.9, 4.5, 1.3], [-14, 10.2, 1.7], [-12.4, 10.2, 1.7], [-11.2, 9.6, 1.2], [-9.5, 2.1, 1], [-8.5, 1.3, 1], [-7.4, 0.4, 0.9], [8.3, -2.2, 1], ...[...LAMPS, [-2.3, 7.5], [1.9, 6.9], [-2.4, 8.6], [1.8, 9.2]].map(([a, b]): [number, number, number] => [a, b, 0.72]), [-0.3, 4, 2.3], [-3.2, 4.9, 1.6], [...quay(5.6, 1.85), 1.1], [...quay(7.4, 1.85), 1.5], [VALBERG[0], VALBERG[1], 1.9], [-0.7, 0.8, 1.9], [-1.2, -2.6, 1.4], [0.4, -2.4, 1.7], [2, -2.4, 1.3], [1.95, -4.8, 1.5], [BREIA[0], BREIA[1] + 0.2, 2.5], [-7.9, 9, 2.6], [-16.6, 0.9, 2.5], [-13, 0.9, 3.2], [-13, 8.3, 2.9], [-14.2, 4.9, 1.5], [-12.4, 4.7, 1.4], [-9.8, -1.8, 3.5], [-7, 2, 1.6], [4.8, 8.55, 1.3], [...WALL, 2.35], [...SHORE, 0.95], [...HALL, 1.9], [...PARK, 1.2], [...quay(4, 1.75), 0.7]]
    const homes: P2[] = [], plain = ['#ffffff', '#fbf7ee', '#f0d9a8', '#fffdf8', '#e3b98f', '#c9d3cf', '#ffffff'], edge = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [0.75 * Math.cos((i * TAU) / 8), 0.75 * Math.sin((i * TAU) / 8)])
    const free = (x: number, z: number) => out(x, z) < R - 0.95 && !busy.some(([a, b, d]) => Math.hypot(a - x, b - z) < d) && !onRoad(x, z, 0.8) && !homes.some(([a, b]) => Math.hypot(a - x, b - z) < 1.27) && edge.every(([a, b]) => inside(x + a, z + b))
    for (let i = -14; i < 9; i++) for (let j = -9; j < 12; j++) {
      const x0 = i * 1.42 + (j % 2) * 0.6 + 0.4 * dice(i + 20, j + 9), z0 = j * 1.38 + 0.4 * dice(j + 20, i + 9), spot = [[0, 0], [0.4, 0], [-0.4, 0], [0, 0.4], [0, -0.4], [0.5, 0.5], [-0.5, 0.5], [0.5, -0.5], [-0.5, -0.5]].find(([a, b]) => free(x0 + a, z0 + b)) // squeezed in where there is room
      if (!spot || dice(i + 30, j + 40) < (x0 < -14 ? 0.55 : 0.1)) continue
      const x = x0 + spot[0], z = z0 + spot[1]
      if (dice(i + 11, j + 3) < 0.13) homes.push([x, z]), kit.tree(root, x, z, 0.75, G)
      else homes.push([x, z]), kit.house(root, plain[Math.floor(dice(i + 5, j + 60) * 7)], x, z, { w: 0.7, d: 0.84, h: 0.46 + 0.15 * dice(i + 9, j + 9), pitch: 0.6, y: G, turn: 0.576 - Math.PI / 2 * Math.round(dice(i + 7, j + 13)), roof: ['#c0593b', '#6d6a6a', '#b04c33', '#5a5f66'][Math.floor(dice(i + 2, j + 77) * 4)], chimney: dice(i, j + 5) > 0.5 })
    }
    // Skagen: warehouses with their gables to the harbour.
    ;[['#e3b98f', 5.6], ['#ffffff', 6.65], ['#c9d3cf', 7.7]].forEach(([c, d]) => { const [x, z] = quay(d as number, 1.85); kit.house(root, c as string, x, z, { w: 0.8, d: 0.95, h: 0.75, floors: 2, y: G, turn: 0.576 - Math.PI / 2, roof: '#6d6a6a' }) })
    const far: [number, number, string][] = [[-0.3, -10.4, '#ffffff'], [1.1, -10.1, '#c0452f'], [1.1, -12.7, '#ffffff'], [0.24, -11.65, '#f0d9a8'], [-0.9, -11.5, '#fbf7ee'], [2.35, -12.2, '#ffffff'], [-0.2, -12.9, '#e3b98f']]
    for (const [x, z, c] of far) kit.house(root, c, x, z, { w: 0.72, d: 0.86, h: 0.5, y: G, turn: dice(x, z) * 3, roof: '#6d6a6a' })
    kit.forest(root, -17.4, -3, 4.4, 46, { size: 0.8, height: () => G, seed: 9, skip: (x, z) => !inside(x, z) || out(x, z) > R - 0.6 || onRoad(x, z, 0.5) || x > -14.2 || Math.hypot(x + 16.6, z - 0.9) < 2.4 || homes.some(([a, b]) => Math.hypot(a - x, b - z) < 0.95) })
    for (let i = 0; i < 11; i++) { const a = (i / 11) * TAU, x = -7.9 + 1.85 * Math.cos(a), z = 9 + 1.6 * Math.sin(a); if (men.every((p) => Math.hypot(p.x - x, p.z - z) > 0.45)) kit.tree(root, x, z, 0.6 + 0.2 * dice(i, 2), G) } // the park round Mosvatnet
    // The town is flat here, so pieces of a stone column show how each man stands lower than the one before.
    men.forEach((p, i) => { const d = route.getTangentAt(i / 21), h = 0.05 + 0.045 * (21 - i); kit.disk(root, i % 2 ? '#b3b0a8' : '#a5a29b', 0.15, h, p.x, G, p.z, 0.135, 12); ironMan(kit, root, p.x, G + h, p.z, Math.atan2(d.x, d.z), 0.95) })

    // ---------- traffic and other everyday things ----------
    const cars = ['#e8402f', '#f4f1ea', '#2f6f8f', '#f2c23a'].map((c) => kit.car(root, c))
    for (const [x, z] of LAMPS) kit.lamp(root, x, z, G)
    // The local train to Jæren: out over the edge of the map, and back.
    const wagons = [0, 1].map((i) => { return vehicles.railcar(kit, kit.live(root), 'sorlandet', { len: 0.84, h: 0.2, w: 0.22, y: 0.06, nose: i ? -1 : 1 }) }), LONG = railway.getLength()
    every((t) => {
      const h = 0.5 - 0.5 * Math.cos(t * 0.16), at0 = 0.98 + Math.min(1, Math.max(0, h * 1.5 - 0.1)) * (LONG - 1.38)
      wagons.forEach((g, i) => { const d0 = at0 + (i ? -0.43 : 0.43), k = Math.min(1, Math.max(0, d0 / LONG)), p = railway.getPointAt(k), d = railway.getTangentAt(k); g.position.set(p.x, G + 0.05, p.z); g.rotation.y = Math.atan2(-d.z, d.x); g.scale.setScalar(Math.max(0.01, Math.min(1, (LONG - d0) * 2.2))) })
      cars.forEach((g, i) => { // all at one speed, so that nobody drives through the car in front
        const u = (t * 0.028 + 0.15 + [0, 0.62, 1.1, 1.62][i]) % 2, back = u > 1, k = back ? 2 - u : u, p = MAIN.getPointAt(k), d = MAIN.getTangentAt(k), s = back ? -1 : 1; if (p.y < LOW + 0.01) { p.y = LOW; d.y = 0 }
        g.position.set(p.x - s * d.z * 0.12, p.y, p.z + s * d.x * 0.12); g.rotation.set(0, Math.atan2(-d.z * s, d.x * s), Math.asin(d.y * s), 'YZX'); g.scale.setScalar(Math.max(0.01, 0.8 * Math.min(1, k * 40, (1 - k) * 40)))
      })
    })

    // ---------- the island of palms ----------
    const isle: P2 = [0, 0], FLOR = frame(isle, [6.3, -11.1], -0.3, 1.2)
    kit.area(FLOR, '#e9dcb4', [[-1.5, 0], [-0.8, -1.2], [0.7, -1.25], [1.6, -0.2], [1.1, 1.1], [-0.5, 1.35]].map(([x, z]): P2 => [isle[0] + x, isle[1] + z]), { h: 0.12 })
    kit.area(FLOR, '#92bd66', [[-1.25, 0], [-0.65, -1], [0.6, -1.05], [1.35, -0.15], [0.9, 0.9], [-0.4, 1.1]].map(([x, z]): P2 => [isle[0] + x, isle[1] + z]), { h: 0.22 })
    const eden = kit.live(FLOR, isle[0], 0.22, isle[1])
    kit.house(FLOR, '#ffffff', isle[0] + 0.46, isle[1] - 0.42, { w: 0.42, d: 0.44, h: 0.32, y: 0.22, roof: '#c0593b' })
    const pines = [[[-1.0, 0.1], [-0.82, -0.45]], [[-0.5, -0.82], [-0.08, -0.98]], [[1.2, -0.08], [1.02, -0.62]]].map((pair, i) => { const g = kit.live(eden); for (const [x, z] of pair) kit.spruce(g, x, z, 1.0 + 0.2 * dice(i, x), 0, { color: '#2c6347' }); return g })
    const palmAt = ([[-0.42, 0.12, 1.15], [0.12, 0.3, 0.95], [-0.05, -0.28, 1.3]] as const).map(([x, z, h]) => { const g = kit.live(eden, x, 0, z); kit.tube(g, '#a5794e', [[0, 0, 0], [0.05, h * 0.5, 0], [0.02, h, 0]], 0.045); for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; kit.tube(g, i % 2 ? '#4fa550' : '#63b85a', [[0.02, h, 0], [0.02 + Math.cos(a) * 0.24, h + 0.12, Math.sin(a) * 0.24], [0.02 + Math.cos(a) * 0.46, h - 0.1, Math.sin(a) * 0.46]], 0.04) } kit.ball(g, '#8a5a2c', 0.05, 0.07, h - 0.05, 0.04); return { g, x, z } })
    const blooms = kit.live(eden); for (let i = 0; i < 16; i++) kit.ball(blooms, ['#ff5fa2', '#f4c02c', '#ffffff', '#e8402f'][i % 4], 0.055, -0.6 + 1.3 * dice(i, 1), 0.06, 0.4 + 0.4 * dice(i, 2))
    const green = kit.live(eden, 0.75, 0, 0.42); kit.box(green, kit.glass('#d6f1f0', 0.4), 0.55, 0.62, 0.6); for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) kit.rod(green, '#ffffff', [u * 0.27, 0, v * 0.3], [u * 0.27, 0.62, v * 0.3], 0.018); for (const v of [-1, 1]) { kit.rod(green, '#ffffff', [-0.27, 0.62, v * 0.3], [0, 0.85, v * 0.3], 0.018); kit.rod(green, '#ffffff', [0.27, 0.62, v * 0.3], [0, 0.85, v * 0.3], 0.018) } kit.rod(green, '#ffffff', [0, 0.85, -0.3], [0, 0.85, 0.3], 0.018)
    const owner = kit.person(eden, -0.15, 0, 0.75, { coat: '#ff8f3a', trousers: '#f3ead6', hair: '#d8d4cc', size: 1.3 }), hat = kit.live(eden); kit.disk(hat, '#f0d58a', 0.16, 0.02); kit.disk(hat, '#f0d58a', 0.085, 0.07, 0, 0.01, 0, 0.07, 12)
    const gale = [0, 1, 2, 3].map((i) => { const g = kit.live(eden); kit.tube(g, '#ffffff', [[-0.5, 0, 0], [-0.1, 0.06, 0], [0.25, 0, 0], [0.42, 0.1, 0], [0.32, 0.18, 0]], 0.022); g.name = 'wind' + i; return g })
    const lounger = kit.live(eden, -0.15, 0, 0.62); kit.box(lounger, '#e8402f', 0.24, 0.05, 0.34, 0, 0.1, 0.16); const lean = kit.box(lounger, '#ffffff', 0.24, 0.38, 0.05, 0, 0.1, -0.02); lean.rotation.x = -0.45
    const snow = kit.live(eden, 0, 2, 0); for (const [u, v, r] of [[0, 0, 0.5], [0.5, -0.05, 0.36], [-0.5, -0.05, 0.38], [0.15, 0.18, 0.36]]) kit.ball(snow, '#e3e9f0', r, u, v, 0, r * 0.6, r * 0.8)
    const flakes = kit.live(snow); for (let i = 0; i < 30; i++) kit.ball(flakes, '#ffffff', 0.035, -0.9 + 1.8 * dice(i, 1), -0.35 - 1.4 * dice(i, 2), -0.6 + 1.3 * dice(i, 3))
    secret('palms', eden, {
      seconds: 11.5,
      cues: [[0.3, () => sound.hiss({ from: 500, to: 900, dur: 2, vol: 0.18 })], [1.2, () => sound.glide(700, 250, { dur: 0.6 })], ...pines.map((_, i): [number, () => void] => [2.5 + i * 0.4, () => sound.note(48 + i * 2, { voice: 'wood', dur: 0.2 })]), ...[4.4, 4.7, 5].map((s, i): [number, () => void] => [s, () => { sound.glide(300 + i * 100, 800 + i * 100, { dur: 0.25 }); sparks.burst(at(eden, palmAt[i].x, 0.8, palmAt[i].z), { n: 12, colors: ['#63b85a', '#ff5fa2', '#f4c02c'] }) }]), [5.4, () => sound.tune('67:.5 71:.5 74 71:.5 74:.5 79:2', { bpm: 170, voice: 'wood' })], [8, () => sound.hiss({ from: 1200, to: 700, dur: 1, vol: 0.06 })], ...[8.7, 9, 9.3].map((s): [number, () => void] => [s, () => sound.glide(300, 500, { dur: 0.12 })])],
      idle(t) { palmAt.forEach(({ g }, i) => (g.rotation.z = 0.05 * Math.sin(t * 1.2 + i))) },
      play(t) {
        const bare = t > 0.25
        pines.forEach((g, i) => show(g, !bare ? 1 : pop(part(t, 2.5 + i * 0.4, 2.8 + i * 0.4)) * (t > 2.5 + i * 0.4 ? 1 : 0)))
        palmAt.forEach(({ g, x, z }, i) => { const s = 4.4 + i * 0.3, in_ = part(t, 8.6 + i * 0.3, 9.4 + i * 0.3), out = t > 11 ? 1 - ramp(t, 11, 11.4) : 1; show(g, !bare ? 1 : t > s ? pop(part(t, s, s + 0.35)) * lerp(1, 0.55, in_ * out) : 0); g.position.set(lerp(x, 0.62 + i * 0.13, in_ * out), 0.35 * hop(in_, 0, 1) * out, lerp(z, 0.32 + (i % 2) * 0.2, in_ * out)); g.rotation.z = 0 })
        show(blooms, !bare ? 1 : t > 4.6 ? pop(part(t, 4.6, 5)) : 0)
        const blow = hold(t, 0.3, 0.6, 3.6, 4)
        gale.forEach((g, i) => { const k = (t * 0.7 + i * 0.27) % 1, wall = ramp(t, 3.1, 3.7); g.visible = blow > 0.05; g.position.set(lerp(-2.6, lerp(2.2, -1.2, wall), k), 0.3 + i * 0.28 + wall * k * 1, 0.5 - i * 0.25); g.scale.setScalar(Math.max(0.01, blow * Math.sin(Math.PI * k) * 1.2)) })
        const sit = ramp(t, 5.4, 5.8) * (1 - ramp(t, 11, 11.4)), lost = part(t, 1, 2.2), cold = ramp(t, 7.8, 8.4)
        owner.g.position.set(lerp(-0.15 + 0.12 * Math.sin(t * 3) * hold(t, 2.4, 2.6, 4.2, 4.4), -0.15, sit), 0.02 * sit, 0.75 - 0.02 * sit); owner.g.rotation.x = -0.3 * sit; owner.g.rotation.z = -0.28 * blow * (1 - ramp(t, 3, 3.6)) * (0.8 + 0.2 * Math.sin(t * 14)); owner.legL.rotation.x = owner.legR.rotation.x = -1.3 * sit
        owner.armR.rotation.z = 2.4 * hold(t, 1.1, 1.3, 2, 2.3) + 1.8 * hold(t, 5.9, 6.2, 7.5, 7.8); owner.armL.rotation.z = -1.8 * hold(t, 5.9, 6.2, 7.5, 7.8); owner.armL.rotation.x = owner.armR.rotation.x = -1.4 * cold * (1 - ramp(t, 11, 11.4))
        hat.visible = t < 2.2 || t > 5.6; const on = t < 1 || t > 5.6
        if (on) hat.position.set(owner.g.position.x - Math.sin(owner.g.rotation.z) * 0.66, 0.665 - 0.05 * sit, 0.72 - 0.2 * sit); else hat.position.set(-0.15 + 3 * lost, 0.665 + 1.2 * Math.sin(lost * 3), 0.75); hat.rotation.z = on ? 0 : -9 * lost
        lounger.visible = t > 5.2 && t < 11.3
        snow.visible = t > 7.4 && t < 11.3; snow.scale.setScalar(Math.max(0.01, ramp(t, 7.4, 8) * (1 - ramp(t, 10.8, 11.3)))); flakes.position.y = -((t * 0.5) % 0.4)
      },
      focus: 0.22 * F * 1.2, look: [0, 1.4, 0.2], photo: 6.6,
    })
  },
})
