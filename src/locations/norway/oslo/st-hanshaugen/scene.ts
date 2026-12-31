import * as T from 'three'
import { defineScene } from '@/core/types'
import { map } from '@/engine/geo'
import { PALE, outskirts } from '@/engine/outskirts'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import * as vehicles from '@/locations/norway/vehicles'
import { streets } from '../toyen/street'
import { church } from './church'
import { landmarks } from '../landmarks'
import { type Lot, clash, gap, lot } from '../sagene/lots'
import place from './location'

type P2 = [x: number, z: number]

export default defineScene(place, {
  view: { yaw: 10, pitch: 37, distance: 57, target: [-0.6, 1, -0.6], portrait: { yaw: 10, pitch: 44, distance: 54, target: [-0.6, 2.2, -0.8] } },
  build({ kit, root, sound, sparks, secret, act, every, night, beyond }) {
    const R = 17.6
    // Streets and places from the real map. The hill, the church and the pond are bigger than life, so the streets step aside for them.
    const at = map({ center: [59.9242, 10.7443], perKm: 23 })
    /** The top of the park, by the tower house, and the old church. */
    const [HX, HZ] = at(59.92765, 10.74135), [KX, KZ] = [4.3, 1.2]
    kit.island(root, { r: 22.6, top: '#93c06c' })
    const grass = ['#86b963', '#79ad59', '#6fa353']
    const TOP = 3.7, YARD = 1.9
    /** A hill with its top cut off flat, so that something can stand there. */
    const mesa = (x: number, z: number, r: number, h: number, flat: number, look: Parameters<typeof kit.hill>[5]) => {
      const f = kit.hill(root, x, z, r, h, look), p = (root.children.at(-1) as T.Mesh).geometry.attributes.position
      for (let i = 0; i < p.count; i++) p.setY(i, Math.min(p.getY(i), flat - 0.04))
      return (a: number, b: number) => Math.min(f(a, b), flat - 0.04)
    }
    const big = mesa(HX, HZ, 6.3, 4.6, TOP, { rim: R - 0.05, colors: grass, rough: 0.05, seed: 2, stretch: 0.87 })
    const aker = mesa(KX, KZ, 3.9, 2.8, YARD, { rim: R - 0.05, colors: grass, rough: 0.04, seed: 5 })
    const up = (x: number, z: number) => Math.max(0, big(x, z), aker(x, z), Math.hypot(x - HX, z - HZ) < 2.5 ? TOP : 0, Math.hypot(x - KX, z - KZ) < 2.05 ? YARD : 0)
    /** A road that follows the ground. */
    const road = (color: string, points: P2[], width: number, lift = 0.05) => {
      const c = new T.CatmullRomCurve3(points.map(([x, z]) => new T.Vector3(x, 0, z))), n = points.length * 12, pos: number[] = [], ix: number[] = []
      for (let i = 0; i <= n; i++) {
        const v = c.getPointAt(i / n), d = c.getTangentAt(i / n)
        for (const s of [-1, 0, 1]) { const x = v.x - (s * d.z * width) / 2, z = v.z + (s * d.x * width) / 2; pos.push(x, up(x, z) + lift, z) }
        if (i < n) for (const k of [i * 3, i * 3 + 1]) ix.push(k, k + 1, k + 3, k + 1, k + 4, k + 3)
      }
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals()
      kit.mesh(root, g, color)
      return c
    }
    /** A fixed point for the camera, for shows that travel away from what was tapped. */
    const spot = (x: number, y: number, z: number) => kit.live(root, x, y, z)
    /** Walk a person from a to b while k goes from 0 to 1. Coordinates are those of the parent. */
    const stroll = (p: ReturnType<typeof kit.person>, a: T.Vector3, b: T.Vector3, k: number, t: number) => {
      p.g.position.lerpVectors(a, b, k)
      if (k < 1) p.g.rotation.y = Math.atan2(b.x - a.x, b.z - a.z)
      if (k > 0 && k < 1) { p.walk(t * 11, 0.7); p.g.position.y += 0.03 * Math.abs(Math.sin(t * 11)) } else p.walk(0)
    }
    const size = (g: T.Object3D, k: number) => { g.visible = k > 0.01; g.scale.setScalar(Math.max(0.01, k)) }
    const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z)
    const step = (n: number, delay = 0) => () => sound.note(n, { voice: 'wood', dur: 0.1, vol: 0.12, delay })

    // ---------- the top of the hill: the reservoir ----------
    const wall = '#b9b2a4'
    kit.disk(root, wall, 2.55, 1.6, HX, TOP - 1.6, HZ, 2.5, 40); kit.disk(root, '#a4c97c', 2.42, 0.02, HX, TOP, HZ, 2.42, 40)
    for (let i = 0; i < 30; i++) { const a = (i / 30) * TAU; if (Math.abs(a - 1.4) > 0.24) kit.box(root, '#d8d2c4', 0.07, 0.24, 0.07, HX + Math.cos(a) * 2.44, TOP, HZ + Math.sin(a) * 2.44) }
    kit.ring(root, '#d8d2c4', 2.44, 0.025, HX, TOP + 0.24, HZ).rotation.x = Math.PI / 2
    const pool = kit.group(root, HX - 1.15, TOP, HZ + 0.6); pool.rotation.y = Math.PI / 4
    kit.box(pool, '#d8d2c4', 1.75, 0.1, 1.15); kit.box(pool, kit.water('#4d93ad', '#b7e0e6'), 1.55, 0.02, 0.95, 0, 0.09, 0)

    // ---------- the river, roads and paths ----------
    const river = kit.path(root, kit.water('#3d8aa6', '#a8dbe2'), [[13.7, -10.8], [13, -9.4], [11.8, -8], [10.9, -6.8], [11.7, -5], [10.9, -2.2], [12, -0.4], [11.8, 1.8], [10.9, 3.8], [11, 5.2], [12.2, 6.4], [12.4, 7.6], [11.6, 9.4], [12.1, 11.1], [13, 11.7]], 0.75, { y: 0.03 }).curve
    const tar = '#a9a297'
    const keep: [number, number, number][] = [
      [HX, HZ, 4.4], [-5.7, -1.6, 2.2], [-3.6, -4.6, 1.6], [0.35, -10.9, 2], [-0.9, -3.4, 1.4], [KX, KZ, 3.3], // the park and the church hill
      [-2.6, 6.4, 1.5], [0.5, 6.4, 1.9], [-0.6, 8.6, 1.9], [0.4, 10.4, 1.7], [-1, 11, 1.4], [-0.9, 12.5, 1], [-0.6, 14.9, 1.3], // the cemetery and Trinity church
      [8.3, 2.2, 1.6], [3.6, 5.4, 1.5], [5.2, 6.3, 1.5], [7.8, 5.6, 2.4], [3.5, 10.3, 1.4], [5.3, 11, 1.9], [7.9, 12.6, 0.8], [2.55, 13.3, 0.8], // Telthusbakken, the gardens and Damstredet
      [-14.1, -2.9, 1.8], [-13.4, -0.7, 1.8], [-13.4, 1.1, 1.9], [9.1, -11, 1.5], [12.5, -2.6, 1.5], // Bislett, Alexander Kiellands plass, Kuba
    ], st = streets(kit, root, { rim: R, ground: up, keep })
    interface Street { c: T.CatmullRomCurve3; length: number; width: number }
    const kerbs: { v: T.Vector3; half: number }[] = river.getSpacedPoints(120).map((v) => ({ v, half: 0.6 })), lots: Lot[] = []
    st.road([[13.7, -10.8], [13, -9.4], [11.8, -8], [10.9, -6.8], [11.7, -5], [10.9, -2.2], [12, -0.4], [11.8, 1.8], [10.9, 3.8], [11, 5.2], [12.2, 6.4], [12.4, 7.6], [11.6, 9.4], [12.1, 11.1], [13, 11.7]], 1.2)
    const avenue = (pts: P2[], w: number) => { road('#d8cdb8', pts, w + 0.48, 0.03); road(tar, pts, w, 0.055); const r = st.road(pts, w); for (const v of r.c.getSpacedPoints(Math.ceil(r.length / 0.2))) kerbs.push({ v, half: w / 2 }); return r }
    const ullevaal = avenue([[-9.9, -14.3], [-10.5, -12], [-10.2, -9.6], [-9.5, -4.6], [-8.5, -0.6], [-6.9, 1.9], [-5.2, 4.8], [-3.4, 8.6], [-2.4, 11.8], [-1.9, 14.4], [-1.9, 17.2]], 0.62)
    const colletts = avenue([[-13, -7.2], [-9.95, -8.9], [-7.2, -11.8], [-4.6, -16.6]], 0.5), geitmyr = avenue([[-7.9, 0.3], [-4.2, -0.3], [-2, -2.3], [0.4, -5.6], [2.1, -8.8], [2.3, -11.6], [1.3, -16.9]], 0.5)
    const thranes = avenue([[-6.6, 2.4], [-1.8, -0.4], [1, -2.7], [7.6, -9.7]], 0.55), akers = avenue([[-4.6, 5], [-1.4, 3.9], [0.8, 3], [2, 1.4], [2.4, -0.7], [4.2, -3], [6, -4.6], [8, -4.7]], 0.45)
    const akersveien = avenue([[2.05, 1.6], [2.4, 3.5], [2.6, 5], [2.55, 8.4], [2.35, 10.6], [1.2, 13], [0.8, 17.2]], 0.5) // Akersveien
    const uelands = avenue([[7.6, -15.6], [7.75, -9.4], [8.7, -4.4], [9.7, -0.4], [9.9, 2], [9.7, 4.4], [9.6, 6.6], [8.3, 9.4], [6.9, 11.7], [6.6, 16]], 0.6) // with Maridalsveien and Fredensborgveien
    // West of Ullevålsveien: Bislett, with the tram along Pilestredet and Thereses gate.
    const pilestredet = avenue([[-12.1, -12.4], [-14.7, -8.6], [-16, -5.4], [-16.3, -2.4], [-16.1, 0.6], [-15.4, 3.6], [-14.4, 6.5], [-13, 9.1], [-11, 11], [-9.6, 13.4], [-9, 14.8]], 0.62)
    const sofies = avenue([[-12.6, -7.3], [-12, -4.4], [-11.8, -1], [-11.7, 1.2], [-11.2, 4], [-10.2, 6.6], [-9.5, 7.6]], 0.42), stensberg = avenue([[-4.7, 5.5], [-7.4, 7], [-9.5, 7.6], [-11.8, 7.7], [-13.6, 8]], 0.42), dalsberg = avenue([[-6.4, 3], [-8.2, 3.7], [-10.1, 2.8], [-11.6, 2.8], [-15.5, 3.2], [-17.2, 3.3]], 0.42)
    const bislettgata = avenue([[-11.7, 1.4], [-13.4, 1.4], [-14.9, 1], [-16.1, 0]], 0.38), wessels = avenue([[-2.7, 11.1], [-6.5, 11.9], [-10.2, 12.3]], 0.42)
    // Grünerløkka begins on the other bank.
    const markveien = avenue([[14.7, -9.5], [14.9, -7.4], [14.4, -3], [14.5, 2], [14.4, 6.6], [14.9, 8.9]], 0.42)
    // Two streets cross the river: Waldemar Thranes gate past Alexander Kiellands plass, and Møllerveien.
    const sanner = avenue([[7.7, -9.4], [9.2, -9.2], [11, -9.25], [13, -9.5], [14.9, -9.4]], 0.5), moller = avenue([[9.4, 7.1], [11, 7.3], [12.4, 7.4], [14.5, 7.4], [15.9, 7.5]], 0.42)
    for (const [x, z, turn, w, len] of [[13, -9.5, 0.09, 0.5, 1.75], [12.4, 7.4, -0.03, 0.42, 1.2]]) { const g = kit.group(root, x, 0, z); g.rotation.y = turn; kit.box(g, tar, len, 0.09, w + 0.36); for (const s of [-1, 1]) { kit.box(g, '#8f8a80', len, 0.2, 0.06, 0, 0, s * (w / 2 + 0.2)); kit.box(g, '#8f8b84', 0.14, 0.13, w + 0.56, (s * len) / 2) } }
    // ---------- the city around ----------
    // Up the hill is Sagene, over the river is Grünerløkka. The streets run down to the centre, and Bislett is next to Frogner.
    /** From where one of our own streets, or the river, leaves the map, and on. */
    const on = (c: T.CatmullRomCurve3, first: boolean, ...far: P2[]): P2[] => [...[0.35, 0].map((s): P2 => { const u = s / c.getLength(), v = c.getPointAt(first ? u : 1 - u); return [v.x, v.z] }), ...far]
    const thereses = on(pilestredet.c, true, [-11.8, -14.6], [-12.6, -17.6], [-12.4, -20.5]), holberg = on(pilestredet.c, false, [-8, 17], [-7.6, 21.6])
    beyond(outskirts(kit, root, {
      from: R, to: 22.6, height: up, turn: 0.15, own: '#93c06c',
      next: { sagene: [326, 40], grunerlokka: [40, 138], sentrum: [138, 226], frogner: [226, 326] },
      water: [{ line: on(river, true, [14.3, -12.6], [14, -14.6], [15.4, -17.6]), width: 0.75, paint: kit.water('#3d8aa6', '#a8dbe2') }, { line: on(river, false, [13.9, 13.2], [14, 15.4], [15.4, 17.6]), width: 0.75, paint: kit.water('#3d8aa6', '#a8dbe2') }],
      roads: [
        { line: on(colletts.c, false, [-3.7, -18.8], [-3.6, -23]), width: 0.5 }, { line: on(geitmyr.c, false, [1, -19], [1.6, -23]), width: 0.5 }, { line: on(uelands.c, true, [7.6, -18], [9.4, -21.4]), width: 0.6 }, { line: on(ullevaal.c, true, [-9.3, -17], [-9.4, -21.5]), width: 0.62 },
        { line: on(uelands.c, false, [6.5, 18.4], [5.6, 22.8]), width: 0.6 }, { line: on(ullevaal.c, false, [-1.9, 19.4], [-2.6, 23]), width: 0.62 }, { line: on(akersveien.c, false, [0.8, 19.4], [1.6, 23]), width: 0.5 },
        { line: holberg, width: 0.62 }, { line: thereses, width: 0.62 }, { line: on(dalsberg.c, false, [-19.4, 3.5], [-23, 4.6]), width: 0.42 },
        { line: on(sanner.c, false, [17.6, -9.7], [22, -11]), width: 0.5 }, { line: on(moller.c, false, [18.6, 7.8], [22.5, 8]), width: 0.42 }, { line: on(markveien.c, false, [15.8, 11.2], [17.4, 15]), width: 0.42 },
      ],
      green: [[-19.4, -3.4, 2.4]],
      keep: [[-19.6, -3.4, 1.6], [4.8, -20, 1.4], [19.8, -1.4, 1.4], [-4.9, 20, 1.6]],
    }))
    { const { church, silo, cityHall, monolith } = landmarks(kit, root); monolith(-19.6, -3.4); church(4.7, -20.2, 0.1); silo(19.9, -1.4, 1.5); cityHall(-4.9, 20.2, 0.05) }

    // The tram goes on out there.
    for (const line of [thereses, holberg]) { const c = new T.CatmullRomCurve3(line.map(([x, z]) => new T.Vector3(x, 0, z))), pts = c.getSpacedPoints(24), d = pts.map((_, i) => c.getTangentAt(i / 24)); for (const o of [-0.1, 0.1]) kit.path(root, PALE.dark, pts.map((v, i): P2 => [v.x - d[i].z * o, v.z + d[i].x * o]).filter(([x, z]) => Math.hypot(x, z) < 22.5), 0.035, { y: 0.105 }) }

    /** Where people stroll: a street, how far along it, and on which side. No crates or awnings in their way. */
    const strolls = ([[ullevaal, 0.44, 1], [ullevaal, 0.62, 1], [ullevaal, 0.76, 1], [thranes, 0.45, -1], [thranes, 0.7, 1], [stensberg, 0.5, 1], [pilestredet, 0.45, 1], [pilestredet, 0.7, -1], [uelands, 0.42, -1], [dalsberg, 0.5, 1], [markveien, 0.5, -1]] as const).map(([r, k, side]) => { const from = Math.max(0.6, k * r.length - 1.6); return { r, side, from, span: Math.min(3.2, r.length - from - 0.6) } })
    /** Tenements wall to wall along one side of a street, wherever there is room for the whole house. */
    const row = (r: Street, side: number, { from = 0, shops = 0.5 } = {}) => {
      for (let s = from * r.length + 0.2; s < r.length - 0.4;) {
        const w = 0.92 + 0.3 * dice(s, side + r.length), u = Math.min(1, (s + w / 2) / r.length), v = r.c.getPointAt(u), d = r.c.getTangentAt(u), off = r.width / 2 + 0.27 + 0.42, x = v.x - d.z * side * off, z = v.z + d.x * side * off, y = up(x, z), turn = Math.atan2(d.z * side, -d.x * side), here = lot(x, z, turn, w, 0.84)
        const level = [[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]].every(([a, b]) => Math.abs(up(x + a, z + b) - y) < 0.12)
        if (!level || Math.hypot(x, z) > R - 0.75 || kerbs.some((q) => gap(here, q.v.x, q.v.z) < q.half + 0.17) || keep.some(([a, b, k]) => Math.hypot(a - x, b - z) < k + 0.5) || lots.some((p) => clash(p, here))) { s += 0.1; continue }
        const n = lots.length; st.tenement(x, z, turn, w, n, dice(n, 2) < shops && !strolls.some((o) => o.r === r && o.side === side && s + w > o.from - 0.2 && s < o.from + o.span + 0.2)); lots.push(here); s += w + 0.02
      }
    }
    const taken = (x: number, z: number, room?: number) => st.taken(x, z, room) || lots.some((p) => gap(p, x, z) < 0.4)
    row(ullevaal, 1, { from: 0, shops: 0.8 }); row(ullevaal, -1, { from: 0.52, shops: 0.8 }); row(thranes, 1, { from: 0.2, shops: 0.8 }); row(thranes, -1, { from: 0.2, shops: 0.7 }); row(geitmyr, 1, { from: 0.45 }); row(geitmyr, -1, { from: 0.62 })
    for (const r of [colletts, akers, uelands, pilestredet, sofies, stensberg, dalsberg, bislettgata, wessels, markveien, sanner, moller]) for (const s of r === akers ? [-1] : [-1, 1]) row(r, s, { shops: r === uelands || r === pilestredet ? 0.7 : 0.35 })
    const track = road('#c2b8a6', [[2.5, 3.7], [4.4, 4.1], [6, 3.75], [7.7, 2.7], [9.6, 1.7]], 0.75, 0.06)                              // Telthusbakken
    road('#c2b8a6', [[2.4, 10.7], [4, 11.65], [5.6, 11.75], [7, 11.3]], 0.75, 0.06)                                                    // Damstredet
    road('#e3d6b8', [[-7.9, -0.6], [-7.8, -3.4], [-8.1, -6.4], [-8, -8.9], [-6.9, -10.5], [-5.7, -10]], 0.36)
    road('#7fc0d2', [[-3.6, -5.7], [-4, -4.9], [-3.8, -4.2], [-4.7, -3.4], [-5.1, -2.4]], 0.22, 0.06)

// ---------- houses up the slope ----------
    const street = kit.live(root)
    const tone = ['#c8553d', '#efe6cf', '#e2a63c', '#7f9fb0', '#d9886a', '#f0d6a2', '#8fae86', '#b8463a', '#fff4e2']
    // Telthusbakken: houses on the south side at the top and on the north side further down, where the gardens lie across the street.
    const plots: [x: number, z: number, s: number, w: number, h: number, turn: number][] = [
      ...([[0.09, 1, 0.8, 0.62], [0.22, 1, 0.85, 0.7], [0.35, 1, 0.75, 0.6], [0.82, -1, 0.75, 0.66], [0.95, -1, 0.7, 0.72]] as const).map(([u, s, w, h]): [number, number, number, number, number, number] => {
        const v = track.getPointAt(u), d = track.getTangentAt(u)
        return [v.x - s * d.z * 0.95, v.z + s * d.x * 0.95, s, w, h, Math.atan2(-d.z, d.x)]
      }),
      [3.6, 6.35, 1, 0.85, 0.62, -0.1], [4.75, 6.5, 1, 0.8, 0.74, 0.08], [5.75, 6.1, 1, 0.75, 0.6, 0.2]]
    const homes = plots.map(([x, z, s, w, h, turn], i) => {
      const g = kit.live(street, x, up(x, z) + 0.04, z), lean = (dice(i, 5) > 0.5 ? 1 : -1) * (0.035 + 0.045 * dice(i, 2))
      g.rotation.y = turn; g.rotation.z = lean
      kit.box(g, '#8f887c', 0.95, 0.75, w + 0.05, 0, -0.73, 0)
      const face = s > 0 ? Math.PI : 0
      kit.house(g, tone[i], 0, 0, { w, d: 0.9, h, turn: i % 3 === 1 ? face + Math.PI / 2 : face, roof: ['#8d4b3a', '#5a4a4a', '#a35a42'][i % 3], pitch: 0.5, trim: tone[i] === '#efe6cf' || tone[i] === '#fff4e2' ? '#8aa0a8' : '#fff8ec' })
      g.rotation.order = 'YXZ'
      return { g, lean, s }
    })
    // Damstredet, a street of its own further south. Wergeland's yellow house stands beside these.
    for (const [x, z, turn, c, w] of [[3.45, 10.05, -0.45, '#b8463a', 0.8], [4.6, 10.45, -0.2, '#efe6cf', 0.85], [7.9, 12.6, 0.3, '#8fae86', 0.8], [2.55, 13.3, 3.5, '#d9886a', 0.75]] as [number, number, number, string, number][]) kit.house(root, c, x, z, { w, d: 0.85, h: 0.6, turn, roof: '#8d4b3a', pitch: 0.5, trim: c === '#efe6cf' ? '#8aa0a8' : '#fff8ec' })
    for (const [u, s] of [[0.03, -1], [0.3, -1], [0.74, 1], [0.95, 1]]) { const v = track.getPointAt(u), d = track.getTangentAt(u), x = v.x - s * d.z * 0.55, z = v.z + s * d.x * 0.55; kit.lamp(root, x, z, up(x, z), 0.8) }

    // ---------- trees, and the city behind the hill ----------
    const busy: [number, number, number][] = [[-5.7, -1.6, 2], [HX, HZ, 2.8], [HX + 1.9, HZ + 2.2, 1.1], [0.35, -10.9, 2], [-0.1, -9.2, 1.3], [0.4, -7.6, 1.2], [-2.1, -5.4, 1], [-1.5, -4, 1.1], [-0.9, -2.8, 1.2], [-6.1, -5.3, 1.1], [-3.8, -4.8, 0.95], [-4.7, -3.4, 0.95]]
    const free = (x: number, z: number) => Math.hypot(x, z) < R - 0.4 && !busy.some(([a, b, r]) => Math.hypot(x - a, z - b) < r)
    const leafy = (p: T.Object3D, x: number, z: number, h: number, y: number) => kit.tree(p, x, z, h * 1.25, y, ['#5f9a4b', '#6fa653', '#82b35c', '#4f8b4a'][Math.floor(dice(x, z) * 4)])
    // The park is long and narrow, between Ullevålsveien, Colletts gate and Geitmyrsveien.
    kit.forest(root, HX, HZ + 0.6, 7, 95, { height: up, kind: leafy, size: 0.95, skip: (x, z) => !free(x, z) || Math.hypot(x + 5.4, z + 6.7) < 1 || x < -9 || x > 1 || x + z * 0.62 > -4.2 || x + z * 0.9 < -16.6 || (x < -7.2 && x > -8.6), seed: 4 })
    for (const [x, z, h] of [[10, -2.6, 1.2], [13, -3, 1.2], [13, -1.6, 1.1], [12.4, -4.4, 1], [13.3, 0.4, 1], [13.4, 2, 1.2], [12.9, 3.6, 1.1], [13.6, 5, 1.2], [9.9, -6.6, 1.1], [12, 9.6, 1.1], [5.6, 8.4, 1], [4.8, 9, 0.9], [6.3, 7.4, 1], [6.6, -1.6, 1.1], [7.6, -2.6, 1.2], [7.6, -0.6, 1.1], [5.4, -2.2, 1.1], [-10.3, 7.6, 1.1], [-9.2, 9.6, 1.1], [-8, 11.6, 1], [-5, 13.4, 1], [-11.6, 6, 1.1], [4.2, 14.4, 0.9], [5.5, 13.9, 1], [-3.4, 14.6, 0.9]]) if ((!st.taken(x, z, 0.15) || (x > 11.5 && Math.abs(z) < 5)) && !lots.some((p) => gap(p, x, z) < 0.35)) kit.tree(root, x, z, h, up(x, z), '#6fa653')
    const planted = (p: T.Object3D, x: number, z: number, h: number, y: number) => leafy(p, x, z, h, y)
    kit.forest(root, -10, 4, 8, 90, { height: up, kind: planted, size: 0.75, seed: 3, skip: (x, z) => taken(x, z) || x > -4 }); kit.forest(root, 0, 0, R, 150, { height: up, kind: planted, size: 0.8, seed: 9, skip: (x, z) => taken(x, z) || (Math.hypot(x, z) < 11 && x < 8) })
    // The churchyard on the back of the church hill.
    for (const [x, z] of [[5.9, -1.3], [6.5, -0.7], [7.1, -1.5], [6.4, -2.2], [7.1, -0.1], [5, -2]]) kit.box(root, '#a59d8d', 0.17, 0.28, 0.07, x, up(x, z), z)

    // ---------- the weather tower ----------
    const tower = kit.live(root, HX - 0.45, TOP, HZ - 0.8), lodge = kit.group(tower, -0.2, 0, 0)
    lodge.rotation.y = Math.PI / 4
    kit.house(lodge, '#c98a5b', 0.8, 0, { w: 0.9, d: 0.9, h: 0.72, turn: Math.PI / 2, roof: '#5b5e66' })
    kit.box(lodge, '#c98a5b', 0.66, 1.65, 0.66); kit.box(lodge, '#fff4e2', 0.76, 0.07, 0.76, 0, 1.62, 0)
    for (const s of [-1, 1]) for (const y of [0.45, 1.1]) { kit.box(lodge, kit.window, 0.18, 0.28, 0.03, 0, y, s * 0.33); kit.box(lodge, kit.window, 0.03, 0.28, 0.18, s * 0.33, y, 0) }
    kit.cone(lodge, '#5b5e66', 0.56, 0.75, 0, 1.69, 0, 4).rotation.y = Math.PI / 4
    kit.rod(tower, '#f2efe8', [-0.2, 2.2, 0], [-0.2, 3.5, 0], 0.025); kit.rod(tower, '#f2efe8', [-0.95, 3.2, 0], [0.55, 3.2, 0], 0.02)
    const signal = (x: number, make: (g: T.Group) => void) => { const g = kit.live(tower, x, 3.2, 0.03); kit.rod(g, '#8a8378', [0, 0, 0], [0, -0.2, 0], 0.01); make(g); return g }
    const tri = signal(0.35, (g) => kit.cut(g, '#d8402f', [[-0.3, -0.72], [0.3, -0.72], [0, -0.2]], 0.07)), box = signal(-0.75, (g) => kit.box(g, '#2c3f63', 0.46, 0.46, 0.07, 0, -0.66, 0))
    const sky = kit.live(tower, 2, 3, 2), sun = kit.live(sky), grey = kit.cloud(sky, 0, 0.2, 0.3, 1.25, '#8f9aa8'), rain = kit.live(sky), bow = kit.live(sky, 1.5, -1.4, -0.6)
    kit.ball(sun, kit.lit('#ffd14a'), 0.42)
    for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; kit.rod(sun, kit.lit('#ffd14a'), [Math.cos(a) * 0.54, Math.sin(a) * 0.54, 0], [Math.cos(a) * 0.76, Math.sin(a) * 0.76, 0], 0.035) }
    for (let i = 0; i < 22; i++) kit.rod(rain, kit.lit('#4f9ad8'), [dice(i) * 1.7 - 0.85, -dice(i, 2) * 2.6, 0.1 + dice(i, 3) * 0.7], [dice(i) * 1.7 - 0.88, -dice(i, 2) * 2.6 - 0.24, 0.1 + dice(i, 3) * 0.7], 0.02)
    ;['#e4553d', '#f0a63a', '#f5dc5a', '#6fb86a', '#4f8fd0', '#8a63b8'].forEach((c, i) => kit.tube(bow, kit.lit(c), Array.from({ length: 9 }, (_, k): [number, number, number] => { const a = (k / 8) * Math.PI, r = 2.7 - i * 0.09; return [-Math.cos(a) * r, Math.sin(a) * r, 0] }), 0.048))
    const picnic = kit.live(root, HX + 0.75, TOP + 0.03, HZ + 1.65), guest = kit.person(picnic, 0, 0, 0, { coat: '#4f8f86', trousers: '#efe6cf', hair: '#a8562e', size: 1.5, turn: 0.2 }), rug = kit.live(picnic, 0, 0, 0.1), brolly = kit.live(guest.g, 0.17, 0.12, 0.08)
    kit.box(rug, '#e9d9b8', 0.95, 0.02, 0.62, 0.05, 0, 0); for (const x of [-0.25, 0.1, 0.45]) kit.box(rug, '#d8573c', 0.09, 0.025, 0.62, x, 0, 0)
    kit.rod(brolly, '#4a4038', [0, 0, 0], [0, 0.72, 0], 0.012); kit.cone(brolly, '#e2a63c', 0.36, 0.17, 0, 0.62, 0, 10)
    const hoist = (g: T.Object3D, k: number, t: number) => { size(g, k); g.position.y = lerp(1.9, 3.2, k); g.rotation.z = 0.12 * Math.sin(t * 5) }
    secret('weather', tower, {
      seconds: 9.5, solo: true, // rains on the bonfire
      cues: [[0.3, () => sound.glide(300, 620, { dur: 0.5, type: 'triangle' })], [1, () => sound.tune('72 76 79 84:2', { bpm: 320, voice: 'glass' })], [3.2, () => { sound.glide(620, 300, { dur: 0.4, type: 'triangle' }); sound.glide(260, 520, { dur: 0.5, type: 'triangle', delay: 0.3 }) }], [4, () => { sound.hiss({ from: 2600, to: 1800, dur: 2.2, vol: 0.16 }); sound.note(38, { dur: 1.2, vol: 0.15 }) }], [6.4, () => sound.glide(300, 620, { dur: 0.5, type: 'triangle' })], [7, () => sound.tune('67 72 76 79 84 88:3', { bpm: 380, voice: 'glass' })]],
      play(t) {
        const on = t > 0, fine = hold(t, 0.8, 1.3, 3.2, 3.6) + ramp(t, 6.7, 7.2) * (1 - ramp(t, 8.9, 9.4)), wet = hold(t, 3.6, 4.1, 8.8, 9.3), both = hold(t, 6.8, 7.6, 8.8, 9.3)
        hoist(tri, on ? hold(t, 0.2, 0.8, 3, 3.4) + ramp(t, 6.3, 6.8) : 1, t); hoist(box, hold(t, 3.3, 3.9, 9, 9.4), t + 1)
        size(sun, pop(Math.min(1, fine))); sun.position.set(lerp(0, 2.5, both), lerp(0.3, 0.75, both), 0); sun.rotation.z = t * 0.6
        size(grey, 1.25 * pop(wet)); grey.position.x = lerp(1.8, 0.45, ramp(t, 3.6, 4.2)) // clear of the triangle
        rain.visible = t > 4 && t < 8.8; rain.position.set(grey.position.x, 0.1 - ((t * 3) % 0.5), 0.2)
        size(bow, 0.85 * both)
        picnic.visible = on; size(guest.g, 1.5 * hold(t, 0.05, 0.25, 9.1, 9.4)); size(rug, pop(hold(t, 1.2, 1.6, 9, 9.3)))
        const sit = hold(t, 1.6, 2, 3.9, 4.1); guest.g.position.y = -0.24 * sit; guest.legL.rotation.x = guest.legR.rotation.x = -1.45 * sit
        size(brolly, pop(hold(t, 4.2, 4.5, 8.8, 9.1))); guest.armR.rotation.x = -1 * hold(t, 4.1, 4.3, 8.8, 9.1)
        guest.head.rotation.x = -0.45 * hold(t, 6.8, 7.2, 8.6, 9); guest.armL.rotation.z = -2.4 * hold(t, 7.3, 7.6, 8.6, 9)
      },
      idle(t) { tri.rotation.z = 0.2 * Math.sin(t * 1.8) }, walk: [[0, 0, 28]], focus: 0.31, look: [1.5, 1.7, 1.4], photo: 7.9,
    })

    // ---------- the midsummer fire ----------
    const fire = kit.live(root, HX + 1.35, TOP + 0.02, HZ + 0.1)
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; kit.ball(fire, '#8f8a80', 0.09, Math.cos(a) * 0.52, 0.03, Math.sin(a) * 0.52, 0.07) }
    for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; kit.rod(fire, '#7a5a42', [Math.cos(a) * 0.36, 0, Math.sin(a) * 0.36], [Math.cos(a + 0.4) * 0.05, 0.62, Math.sin(a + 0.4) * 0.05], 0.05) }
    const wreck = kit.live(fire), keg = kit.live(fire), flames = kit.live(fire, 0, 0.15, 0)
    kit.ball(wreck, '#4f7f9f', 0.72, 0, 0.1, 0, 0.17, 0.25); kit.box(wreck, '#e9dcc0', 1.24, 0.03, 0.36, 0, 0.14, 0); kit.box(wreck, '#7a5a42', 1.08, 0.04, 0.27, 0, 0.16, 0); for (const x of [-0.25, 0.2]) kit.box(wreck, '#c9a57c', 0.1, 0.03, 0.4, x, 0.18, 0)
    kit.disk(keg, '#3b2f2b', 0.17, 0.42, 0, 0, 0); for (const y of [0.08, 0.3]) kit.disk(keg, '#8b8f96', 0.18, 0.04, 0, y, 0)
    const tongues = [['#ff7a2c', 0.42, 1.5, 0, 0], ['#ff9a3c', 0.3, 1.15, 0.26, 0.12], ['#ff9a3c', 0.3, 1.05, -0.26, 0.1], ['#ffd76a', 0.24, 0.95, 0.05, 0.25], ['#fff0b0', 0.13, 0.6, 0, 0.34]].map(([c, r, h, x, z]) => { const g = kit.live(flames, x as number, 0, z as number); kit.cone(g, kit.lit(c as string), r as number, h as number, 0, 0, 0, 9); return g })
    kit.halo(flames, '#ff9a3c', 5, 0, 0.8, 0.2, { strength: 0.5, always: true })
    const party = [['#d8573c', '#6d4630'], ['#e9dcc0', '#e0b04a'], ['#4f7f9f', '#3b2a26'], ['#8a5a8f', '#a8562e'], ['#6f9e5b', '#c9c3b5'], ['#e2a63c', '#3b2a26']].map(([coat, hair], i) => { const p = kit.person(fire, 0, 0, 0, { coat, hair, size: 1.45 }); if (i % 2) kit.cone(p.g, coat, 0.15, 0.27); return p })
    act('haugen', fire, {
      seconds: 11,
      cues: [...[0.4, 0.9, 1.4, 1.9].map((s, i): [number, () => void] => [s, step(48 + (i % 2) * 3)]), [2.6, () => sound.note(36, { voice: 'wood', vol: 0.3 })], [3.7, () => { sound.hiss({ from: 300, to: 2200, dur: 1.3, vol: 0.28 }); sparks.burst(fire.localToWorld(V(0, 0.8, 0)), { n: 40, colors: ['#ffb347', '#ff7a2c', '#fff0b0'], up: 3.4, gravity: 0.6, life: 2 }) }], [4.6, () => sound.tune('67:.5 71:.5 74 74:.5 76:.5 74:.5 71:.5 67 69:.5 71:.5 69:.5 66:.5 62 67:.5 71:.5 74 79 74:.5 71:.5 69 67:2', { bpm: 210, voice: 'wood', vol: 0.13 })], ...[5.6, 6.8, 8, 9].map((s): [number, () => void] => [s, () => sparks.burst(fire.localToWorld(V(0, 1.6, 0)), { n: 14, colors: ['#ffb347', '#fff0b0'], up: 2.4, gravity: 0.3, life: 2 })])],
      play(t) {
        const on = t > 0, inn = ramp(t, 0.1, 2.1), lay = ramp(t, 2.1, 2.7), burn = hold(t, 3.6, 4.4, 9.8, 10.6)
        wreck.visible = on && t < 9.6; wreck.position.set(lerp(1.9, 0, inn), 0.85 + 0.35 * hop(t, 2.1, 2.7) - 0.4 * lay, 0.02); wreck.rotation.z = -0.2 * lay + 0.04 * Math.sin(t * 11) * (1 - inn); wreck.scale.setScalar(on ? 1 - 0.9 * ramp(t, 5, 9.6) : 1)
        keg.visible = t > 0.4 && t < 6; keg.position.set(lerp(-1.3, -0.3, ramp(t, 0.4, 2.4)), 0.16, 0.5); keg.rotation.set(Math.PI / 2, 0, 0)
        flames.visible = burn > 0.01; flames.scale.setScalar(Math.max(0.01, burn * (1 + 0.25 * hold(t, 6, 6.4, 9, 9.6))))
        tongues.forEach((g, i) => { g.scale.y = 1 + 0.22 * Math.sin(t * (11 + i * 2) + i * 2); g.rotation.z = 0.12 * Math.sin(t * 7 + i) })
        party.forEach((p, i) => {
          p.g.visible = on; const home = (i / 6) * TAU + 0.5, jump = 0.3 * hop(t, 3.7, 4.05), a = home + 0.95 * Math.max(0, t - 4.7), r = lerp(0.88, 1.22, ramp(t, 3.6, 4)), fade = hold(t, 0, 0.15, 10.6, 10.95)
          p.g.scale.setScalar(Math.max(0.01, 1.45 * fade))
          if (i < 2 && t < 2.7) { p.g.position.set(lerp(1.9, 0, inn) + (i ? 0.42 : -0.42), 0, 0.2); p.g.rotation.y = -Math.PI / 2; p.walk(t * 11, inn < 1 ? 0.6 : 0); p.armL.rotation.set(-3, 0, 0); p.armR.rotation.set(-3, 0, 0); return }
          const settle = i < 2 ? ramp(t, 2.7, 3.4) : 1
          p.g.position.set(lerp(i ? 0.42 : -0.42, Math.cos(a) * r, settle), jump + (t > 4.7 && t < 10.4 ? 0.12 * Math.abs(Math.sin(t * 6.3)) : 0), lerp(0.2, Math.sin(a) * r, settle))
          p.g.rotation.y = t > 4.7 ? -a + Math.PI : Math.atan2(-Math.cos(a), -Math.sin(a))
          p.walk(t * 9, t > 4.7 ? 0.8 : 0); const cheer = hold(t, 3.7, 3.9, 10.2, 10.5); p.armL.rotation.set(0, 0, -2.3 * cheer); p.armR.rotation.set(0, 0, 2.3 * cheer)
        })
      },
      focus: 0.29, look: [0, 0.8, 0],
    })

    // ---------- Gamle Aker church ----------
    kit.disk(root, wall, 2.12, 1.4, KX, YARD - 1.4, KZ, 2.05, 36); kit.disk(root, '#a4c97c', 1.97, 0.02, KX, YARD, KZ, 1.97, 36)
    for (const [x, z] of [[KX - 1.2, KZ - 1.3], [KX + 0.4, KZ - 1.65], [KX + 1.35, KZ - 1.1], [KX + 1.65, KZ + 0.7]]) kit.box(root, '#a59d8d', 0.17, 0.26, 0.07, x, YARD, z)
    const kirk = kit.live(root, KX, YARD + 0.02, KZ), nave = church(kit, kirk)
    const storm = kit.cloud(kirk, 0.3, 3.5, 0.2, 1.7, '#5c6472'), bolt = kit.live(kirk, 0.3, 0, 0.3), blaze = kit.live(kirk)
    kit.cut(bolt, kit.lit('#fff3a0'), [[0.1, 3.2], [0.5, 3.2], [0.22, 2.35], [0.46, 2.35], [-0.12, 1.1], [0.06, 1.95], [-0.2, 1.95]], 0.06)
    for (const [x, h] of [[-1.05, 0.7], [-0.55, 1], [0.05, 1.35], [0.5, 1.2], [1, 0.75]]) { kit.cone(blaze, kit.lit('#ff7a2c'), 0.24, h, x, 0.95, 0.22, 8); kit.cone(blaze, kit.lit('#ffd76a'), 0.13, h * 0.6, x, 0.95, 0.4, 8) }
    const board = kit.live(kirk, -0.45, 0, 1.45), years = [['1703', 0], ['FOR SALE', 1], ['1861', 2]].map(([s]) => { const g = kit.live(board); kit.sign(g, s as string, 0.42, 0, 0.62, 0.03); return g })
    for (const x of [-0.3, 0.3]) kit.rod(board, '#6b4a35', [x, 0, 0], [x, 0.7, 0], 0.03)
    const owner = kit.person(kirk, 0.95, 0, 1.3, { coat: '#6a3f5c', trousers: '#2d2a38', hair: '#c9c3b5', size: 1.6, turn: 0.2 }); kit.disk(owner.head, '#2b2430', 0.13, 0.015, 0, 0.13, 0); kit.disk(owner.head, '#2b2430', 0.08, 0.14, 0, 0.14, 0)
    act('church', kirk, {
      seconds: 11, solo: true, // the dragon needs the same church
      cues: [[0.4, () => sound.hiss({ from: 180, to: 90, dur: 1.4, vol: 0.4 })], [1.9, () => { sound.hiss({ from: 5000, to: 200, dur: 0.9, vol: 0.5 }); sound.note(30, { dur: 1.5, vol: 0.3 }); sparks.burst(kirk.localToWorld(V(0.3, 1.9, 0)), { n: 45, colors: ['#ff7a2c', '#5b5e66', '#ffd76a'], speed: 2.4, up: 2.6 }) }], [2.4, () => sound.hiss({ from: 500, to: 1400, dur: 1.6, vol: 0.2 })], [4.4, step(60)], [4.6, step(55)], [6.2, step(57)], [7.6, () => sound.glide(900, 260, { dur: 0.5 })], [8.1, () => { sound.note(40, { voice: 'wood', vol: 0.3 }); sparks.burst(kirk.localToWorld(V(0.3, 1.1, 0.4)), { n: 24, colors: ['#ddd7c8', '#c9c2b2'] }) }], ...[8.5, 9.2, 9.9].map((s): [number, () => void] => [s, () => { sound.note(60, { dur: 1.6, vol: 0.16 }); sound.note(48, { dur: 2, vol: 0.12 }) }])],
      play(t) {
        const on = t > 0, gone = t > 1.95 && t < 7.4
        size(storm, 1.7 * hold(t, 0.05, 0.9, 3.4, 4)); storm.position.x = lerp(-1.2, 0.3, ramp(t, 0.05, 1.4))
        bolt.visible = t > 1.85 && t < 2.35 && Math.sin(t * 60) > -0.5
        nave.roofs.visible = !(t > 3 && t < 7.4); nave.tower.visible = !gone
        const drop = part(t, 7.4, 8.1); nave.tower.position.y = 0.95 + (on && t > 7.3 ? 2.6 * (1 - drop * drop) : 0); nave.roofs.position.y = t > 7.3 ? 1.8 * (1 - ramp(t, 7.4, 7.95)) : 0
        nave.walls.scale.y = 1 + 0.06 * boing(t, 8.1, 20, 5); nave.tower.scale.y = 1 + 0.12 * boing(t, 8.1, 20, 5)
        blaze.visible = t > 1.95 && t < 4; blaze.scale.y = Math.max(0.01, hold(t, 1.95, 2.3, 3.3, 3.95) * (1 + 0.15 * Math.sin(t * 22)))
        size(board, pop(hold(t, 0.3, 0.6, 10.5, 10.9))); years.forEach((g, i) => (g.visible = i === (t < 4.2 ? 0 : t < 7.3 ? 1 : 2)))
        size(owner.g, 1.6 * hold(t, 4.5, 4.8, 6.9, 7.2)); owner.head.rotation.y = 0.7 * Math.sin(t * 3); owner.head.rotation.x = -0.25; owner.armR.rotation.z = 2 * hold(t, 5, 5.3, 6.4, 6.8); owner.armL.rotation.z = -2 * hold(t, 5, 5.3, 6.4, 6.8)
        nave.tower.rotation.z = 0.03 * Math.sin(t * 9) * hold(t, 8.5, 8.7, 10, 10.5)
      },
      focus: 0.29, look: [0, 1.3, 0.2],
    })

    // ---------- and what it stands on ----------
    const cave = kit.live(root, 5.75, up(5.75, 3.05), 3.05), eyes = kit.live(cave, 0, 0.34, 0.24), puffs = [0, 1, 2].map(() => { const g = kit.live(cave); kit.ball(g, '#d9d9a8', 0.16); return g })
    kit.ball(cave, '#1d1a22', 0.44, 0, 0.26, -0.1, 0.42, 0.3)
    for (const [x, y, r] of [[-0.48, 0.1, 0.22], [-0.42, 0.42, 0.2], [-0.2, 0.68, 0.2], [0.12, 0.74, 0.22], [0.42, 0.5, 0.2], [0.52, 0.14, 0.24]]) kit.ball(cave, '#8d877c', r, x, y, 0, r * 0.85)
    for (const s of [-1, 1]) kit.ball(eyes, kit.lit('#ffd14a'), 0.06, s * 0.13, 0, 0, 0.075, 0.03)
    const vault = kit.live(root, KX, YARD + 0.03, KZ), gold = '#eab53a', posts = kit.live(vault), lake = kit.live(vault), lair = kit.live(vault, 0, 0, 0.35)
    for (const x of [-1.05, 0.95]) for (const z of [-0.42, 0.42]) { kit.disk(posts, gold, 0.13, 1, x, 0, z); kit.disk(posts, '#f6d578', 0.2, 0.08, x, 0, z); kit.disk(posts, '#f6d578', 0.2, 0.08, x, 0.92, z) }
    kit.disk(lake, kit.water('#2f7f96', '#9fe0dc'), 1.85, 0.03, 0, 0, 0, 1.85, 40); for (let i = 0; i < 12; i++) kit.disk(lake, i % 3 ? '#f2c84b' : '#e9e4d8', 0.1, 0.05, -0.6 + 1.2 * dice(i), 0.02 + 0.03 * (i % 2), -0.3 + 0.4 * dice(i, 4), 0.1, 10)
    const ducks = Array.from({ length: 5 }, () => { const g = kit.live(vault); kit.ball(g, gold, 0.2, 0, 0.12, 0, 0.12, 0.13); kit.ball(g, gold, 0.09, 0.17, 0.3, 0); kit.cone(g, '#e4752f', 0.04, 0.12, 0.24, 0.28, 0, 6).rotation.z = -Math.PI / 2; kit.cone(g, gold, 0.07, 0.15, -0.17, 0.15, 0, 6).rotation.z = 0.9; for (const s of [-1, 1]) kit.ball(g, '#2b2430', 0.017, 0.21, 0.33, s * 0.06); return g })
    const scale = '#5f8f55', belly = '#c9cf8a', neck = kit.live(lair), snout = kit.live(lair)
    kit.tube(neck, scale, [[-0.5, -0.4, -0.2], [-0.42, 0.25, 0], [0, 0.62, 0.2], [0.06, 1.02, 0.42]], 0.2); for (let i = 0; i < 5; i++) kit.cone(neck, '#e2a63c', 0.08, 0.2, -0.52 + i * 0.14, 0.3 + i * 0.17, -0.02 + i * 0.05, 5)
    kit.ball(snout, scale, 0.3, 0, 0, 0, 0.25, 0.32); kit.ball(snout, scale, 0.23, 0, -0.07, 0.32, 0.15, 0.27); kit.ball(snout, belly, 0.2, 0, -0.16, 0.26, 0.1, 0.25)
    for (const s of [-1, 1]) { kit.ball(snout, '#fff6cf', 0.095, s * 0.15, 0.17, 0.16); kit.ball(snout, '#2b2430', 0.045, s * 0.16, 0.18, 0.245); kit.cone(snout, '#e9dcc0', 0.06, 0.28, s * 0.16, 0.2, -0.1, 6).rotation.x = -0.5; kit.ball(snout, '#3f6a3c', 0.035, s * 0.08, 0.02, 0.55); kit.cone(snout, scale, 0.08, 0.22, s * 0.3, 0.02, -0.08, 5).rotation.z = -s * 1.3 }
    const lids = kit.live(snout); for (const s of [-1, 1]) kit.ball(lids, '#4c7845', 0.105, s * 0.15, 0.175, 0.165)
    secret('dragon', cave, {
      seconds: 9.5,
      cues: [[0.2, () => sound.hiss({ from: 140, to: 260, dur: 1.8, vol: 0.45 })], [0.9, () => sound.tune('60 64 67 72:3', { bpm: 170, voice: 'organ', vol: 0.12 })], ...[2.2, 2.5, 2.8, 5.1].map((s, i): [number, () => void] => [s, () => sound.glide(420 + i * 60, 300, { dur: 0.12, type: 'sawtooth', vol: 0.05 })]), [3.4, () => sound.glide(70, 120, { dur: 1.1, type: 'sawtooth', vol: 0.12 })], [5.6, () => { sound.hiss({ from: 700, to: 200, dur: 0.9, vol: 0.4 }); sparks.burst(snout.localToWorld(V(0, 0, 0.6)), { n: 34, colors: ['#e6e39a', '#d9d9a8', '#fff6cf'], up: 1.1, gravity: -0.7, life: 1.7, size: 0.1 }) }], [8.6, () => { sound.note(33, { voice: 'wood', vol: 0.35 }); sound.note(60, { dur: 1.4 }) }]],
      play(t) {
        const lift = ramp(t, 0.6, 2.1) * (1 - ramp(t, 7.5, 8.6)), rise = ramp(t, 2.8, 4.2) * (1 - ramp(t, 6.8, 7.6)), H = 2.15
        if (!running('church')) { kirk.position.y = YARD + 0.02 + H * lift; kirk.rotation.z = 0.02 * Math.sin(t * 40) * hold(t, 0.1, 0.5, 0.9, 1.5) }
        vault.visible = lift > 0.01; posts.scale.y = Math.max(0.01, H * lift)
        lake.scale.setScalar(Math.max(0.01, ramp(t, 0.6, 1.5) * (1 - ramp(t, 8, 8.6))))
        ducks.forEach((g, i) => { const a = i * 1.1 + t * 0.75, k = pop(hold(t, 1.7 + i * 0.12, 2.1 + i * 0.12, 7.6, 8)); size(g, k); g.position.set(Math.cos(a) * 1.5, 0.03 + 0.02 * Math.sin(t * 5 + i), Math.sin(a) * 1.05); g.rotation.y = Math.atan2(-Math.cos(a) * 1.05, -Math.sin(a) * 1.5) })
        lair.visible = rise > 0.01; lair.position.y = -1.7 * (1 - rise); lair.scale.setScalar(1)
        snout.scale.setScalar(1.35); snout.position.set(0.06, 1.16, 0.66); const look = hold(t, 4.3, 4.6, 6.7, 7); snout.rotation.set(0.15 - 0.35 * hop(t, 5.1, 5.6), 0.55 * Math.sin((t - 4.3) * 1.9) * look, 0); lids.visible = !(t > 4.2 && t < 6.7)
        cave.scale.setScalar(1)
        eyes.visible = t === 0; puffs.forEach((g) => (g.visible = false))
      },
      idle(t) { eyes.visible = (t % 5) < 4.6; eyes.scale.y = (t % 5) > 2.4 && (t % 5) < 2.52 ? 0.1 : 1; puffs.forEach((g, i) => { const k = (t * 0.22 + i / 3) % 1; g.visible = true; g.position.set(0.1 * Math.sin(k * 5 + i), 0.75 + k * 1.3, 0.25); g.scale.setScalar(0.35 + 1.1 * Math.sin(k * Math.PI)) }) },
      focus: 0.29, look: [-1.3, 2.7, -1.6], photo: 5.2,
    })
    const running = (id: string) => id === 'church' && board.visible

    // ---------- the silver mine ----------
    const mine = kit.live(root, 6.8, up(6.8, 1.95) - 0.12, 1.95), leaf = kit.live(mine, -0.24, 0, 0.12)
    mine.rotation.y = 0.35
    kit.cut(mine, '#efe6cf', [[-0.5, 0], [0.5, 0], [0.5, 0.75], [0, 1.15], [-0.5, 0.75]], 0.6, 0, 0, -0.22); kit.box(mine, '#1d1a22', 0.5, 0.62, 0.03, 0, 0, 0.09)
    for (const x of [-0.47, -0.3, 0.3, 0.47]) kit.box(mine, '#5a3b2c', 0.06, 0.76, 0.04, x, 0, 0.09); kit.box(mine, '#5a3b2c', 1, 0.07, 0.05, 0, 0.7, 0.09)
    for (const s of [-1, 1]) kit.box(mine, '#6a4a40', 0.72, 0.06, 0.76, s * 0.29, 0.93, -0.2).rotation.z = -s * 0.67
    kit.box(leaf, '#7a4a35', 0.48, 0.62, 0.04, 0.24, 0, 0); kit.ball(leaf, '#e2b04a', 0.03, 0.4, 0.3, 0.03); kit.box(mine, '#a89f8f', 0.7, 0.13, 0.4, 0, 0, 0.25)
    const digger = kit.person(mine, 0, 0.1, 0.2, { coat: '#5c6b84', trousers: '#3a3430', hair: '#b5713a', size: 1.55 }); kit.cone(digger.head, '#d8573c', 0.1, 0.24, 0, 0.1, -0.02, 10)
    const barrow = kit.live(mine), slosh = kit.live(barrow, 0, 0.3, 0), mug = kit.live(digger.armR, 0.03, -0.19, 0.06)
    kit.box(barrow, '#8f6d4c', 0.42, 0.22, 0.5, 0, 0.14, 0); kit.disk(barrow, '#3a3430', 0.12, 0.05, -0.025, 0.12, 0.34, 0.12, 12).rotation.z = Math.PI / 2; for (const s of [-1, 1]) kit.rod(barrow, '#6b4a35', [s * 0.17, 0.24, -0.2], [s * 0.17, 0.32, -0.55], 0.025)
    kit.box(slosh, '#5fb4d0', 0.36, 0.09, 0.44); kit.disk(mug, '#e9a83a', 0.055, 0.12, 0, 0, 0, 0.06, 10); kit.disk(mug, '#fffaf0', 0.065, 0.045, 0, 0.11, 0, 0.06, 10)
    const barrels = [0, 1, 2, 3].map(() => { const g = kit.live(mine), b = kit.live(g, 0, 0.24, 0), s = kit.group(b); s.rotation.z = Math.PI / 2; s.position.x = 0.25; kit.lathe(s, '#b5813f', [[0, 0], [0.18, 0], [0.24, 0.25], [0.18, 0.5], [0, 0.5]]); for (const y of [0.09, 0.37]) kit.disk(s, '#4b4f58', 0.232, 0.04, 0, y, 0, 0.232, 16); return { g, b } })
    const ends = [V(0.75, 0, 1.45), V(-0.75, 0, 1.4), V(0.12, 0, 1.6), V(0, 0, 0.95)]
    mine.updateMatrixWorld(); for (const e of ends) { const w = mine.localToWorld(e.clone()); e.y = up(w.x, w.z) + 0.07 - mine.position.y }
    secret('mine', mine, {
      seconds: 10, solo: true, // the barrels roll into the street that is being built
      cues: [[0.2, () => sound.glide(180, 320, { dur: 0.6, type: 'sawtooth', vol: 0.05 })], [0.8, step(50)], [1.2, step(53)], [1.6, step(50)], [2.4, () => { sound.hiss({ from: 1800, to: 500, dur: 0.7, vol: 0.28 }); sparks.burst(mine.localToWorld(V(0.1, 0.35, 1.15)), { n: 34, colors: ['#8fd0e6', '#dff4fa', '#5fb4d0'], speed: 1.1, up: 1.4 }) }], [3, () => sound.tune('60 59 58 55:2', { bpm: 200, voice: 'brass', vol: 0.05 })], ...[4.9, 5.4, 5.9, 6.4].map((s, i): [number, () => void] => [s, () => { step(43 + i * 2)(); step(38, 0.35)() }]), [7.3, () => sound.tune('60 64 67 72:2', { bpm: 300, voice: 'brass', vol: 0.08 })], [8, () => sound.note(91, { voice: 'glass' })]],
      play(t) {
        leaf.rotation.y = -1.9 * hold(t, 0.1, 0.6, 9.4, 9.9)
        const out = ramp(t, 0.7, 1.9), tip = hold(t, 2.2, 2.6, 3.4, 3.7), away = ramp(t, 3.7, 4.4), seat = ramp(t, 6.7, 7.1)
        digger.g.visible = t > 0.6 && t < 9.6; digger.g.scale.setScalar(1.55 * Math.max(0.01, 1 - ramp(t, 9.2, 9.55)))
        digger.g.position.set(lerp(0, 0.95, away), 0.12 - 0.28 * ramp(t, 1, 1.9) - 0.12 * away + 0.3 * hop(t, 5.2, 5.6) + 0.3 * hop(t, 5.8, 6.2), lerp(0.1, 0.55, out) + 0.1 * away)
        digger.g.rotation.y = -1.1 * hold(t, 4.3, 4.6, 6.8, 7.1); digger.walk(t * 11, (out > 0 && out < 1) || (away > 0 && away < 1) ? 0.6 : 0)
        if (t < 3.7) digger.armL.rotation.set(-0.9, 0, 0), digger.armR.rotation.set(-0.9, 0, 0); else { const shock = hold(t, 5, 5.2, 6.5, 6.8); digger.armL.rotation.set(0, 0, -2.4 * shock); digger.armR.rotation.set(-1.7 * seat - 0.6 * hold(t, 7.8, 8.1, 8.7, 9), 0, 2.4 * shock) }
        digger.head.rotation.y = 0.5 * Math.sin(t * 9) * hold(t, 2.8, 3, 3.6, 3.8); mug.visible = t > 6.9
        barrow.visible = t > 0.6 && t < 4.3; barrow.position.set(0, 0.05 - 0.3 * ramp(t, 1, 1.9), lerp(0.5, 1.12, out)); barrow.rotation.x = 0.75 * tip; barrow.scale.setScalar(Math.max(0.01, 1 - ramp(t, 3.8, 4.25))); slosh.scale.y = Math.max(0.01, 1 - tip)
        barrels.forEach(({ g, b }, i) => { const k = part(t, 4.6 + i * 0.5, 5.7 + i * 0.5), e = ends[i], gone = ramp(t, 9.1, 9.5); g.visible = k > 0 && gone < 1; g.scale.setScalar(Math.max(0.01, 1 - gone)); g.position.set(e.x * k, lerp(0.1, e.y, k * k) + 0.32 * Math.abs(Math.sin(k * Math.PI * 2)) * (1 - k), lerp(0.1, e.z, k)); b.rotation.x = k * 9 })
      },
      focus: 0.26, look: [0.1, 0.35, 0.8], photo: 7.9,
    })

    // ---------- Sondre Norheim ----------
    /** The run leaves the hill south-eastwards, for the old church. Written as if it went straight south. */
    const slope = (x: number, z: number): P2 => [HX + (x + 1.6) * Math.cos(0.62) + (z + 1.2) * Math.sin(0.62), HZ - (x + 1.6) * Math.sin(0.62) + (z + 1.2) * Math.cos(0.62)]
    const [RX, RZ] = slope(-1.55, 1.75), [SX, SZ] = slope(-1.5, 4.3), mid = slope(-1.6, 3.9)
    const rider = kit.live(root, RX, up(RX, RZ) + 0.03, RZ), sondre = kit.person(rider, 0, 0, 0, { coat: '#3f4a5c', trousers: '#5c4a3a', hair: '#7a5236', size: 1.5, turn: 0.2 }), skis = kit.live(sondre.g)
    kit.ball(sondre.head, '#7a5236', 0.06, 0, 0.01, 0.05, 0.07, 0.045); kit.ball(sondre.head, '#b8263a', 0.093, 0, 0.105, -0.01, 0.07); kit.box(sondre.g, '#b8263a', 0.12, 0.05, 0.02, 0, 0.3, 0.075)
    for (const s of [-1, 1]) { kit.box(skis, '#e0b36a', 0.05, 0.018, 0.95, s * 0.055, -0.018, 0.06); kit.box(skis, '#e0b36a', 0.05, 0.018, 0.13, s * 0.055, 0.005, 0.58).rotation.x = -0.6 }
    const snow = kit.live(root), run: P2[] = [[-1.55, 1.75], [-1.65, 2.2], [-1.6, 2.7], [-1.55, 3.2], [-1.5, 3.6], [-1.55, 4.9], [-1.75, 5.35], [-2.2, 5.65], [-2.75, 5.7]].map(([x, z]) => slope(x, z))
    const line = new T.CatmullRomCurve3(run.map(([x, z]) => V(x, up(x, z) + 0.08, z))), lip = 0.47, touch = 0.72
    const drifts = Array.from({ length: 22 }, (_, i) => { const k = i / 21, v = line.getPointAt(k), g = kit.live(snow, v.x, v.y - 0.09, v.z); g.visible = false; kit.ball(g, '#f7fbff', 0.5, 0, 0, 0, 0.1, 0.36); const d = line.getTangentAt(k); g.rotation.order = 'YXZ'; g.rotation.y = Math.atan2(d.x, d.z); g.rotation.x = -Math.asin(d.y); return { g, k } })
    const ramped = kit.live(snow, line.getPointAt(lip).x, line.getPointAt(lip).y - 0.12, line.getPointAt(lip).z); kit.ball(ramped, '#ffffff', 0.44, 0, 0, 0, 0.36, 0.34)
    const shed = kit.group(root, SX, 0, SZ); kit.house(shed, '#b03a2c', 0, 0, { w: 0.8, d: 0.7, h: 0.42, turn: Math.PI / 2 + 0.62, y: Math.max(0, up(SX, SZ) - 0.03), roof: '#5a4a4a', chimney: false })
    const shaky = [[-2.65, 3.6], [-0.35, 4], [-2.75, 4.65]].map(([x, z]) => slope(x, z)).map(([x, z], i) => { const g = kit.live(root, x, up(x, z) - 0.03, z); kit.spruce(g, 0, 0, 1.35 + 0.2 * (i % 2)); return g })
    secret('norheim', rider, {
      seconds: 8.5,
      cues: [[0.3, () => sound.hiss({ from: 3000, to: 5000, dur: 1, vol: 0.07 })], [1.6, () => sound.hiss({ from: 900, to: 2600, dur: 1.5, vol: 0.22 })], [3, () => sound.glide(420, 900, { dur: 0.7 })], [3.3, () => { shaky.forEach((g) => sparks.burst(g.position.clone().add(V(0, 1.1, 0)), { n: 12, colors: ['#2f6b4a', '#ffffff', '#4f8b5a'], speed: 1.1 })) }], [4.15, () => { sound.note(40, { voice: 'wood', vol: 0.3 }); sparks.burst(line.getPointAt(touch), { n: 26, colors: ['#ffffff', '#dfeef7'] }) }], [5.1, () => { sound.hiss({ from: 2600, to: 700, dur: 0.6, vol: 0.25 }); sparks.burst(line.getPointAt(1), { n: 30, colors: ['#ffffff', '#dfeef7'], speed: 1.8 }) }], [5.6, () => sound.tune('67 72 76 79:2 76 79:3', { bpm: 330, voice: 'brass', vol: 0.08 })]],
      play(t) {
        const melt = ramp(t, 7.4, 8.2); drifts.forEach(({ g, k }) => size(g, pop(part(t, 0.1 + k * 1.1, 0.5 + k * 1.1)) * (1 - melt) * (k > lip + 0.03 && k < touch - 0.04 ? 0 : 1))); size(ramped, pop(part(t, 0.7, 1.1)) * (1 - melt))
        const a = lip * part(t, 1.5, 3) ** 1.7, air = part(t, 3, 4.15)
        const k = t < 3 ? a : t < 4.15 ? lerp(lip, touch, air) : lerp(touch, 1, 1 - (1 - part(t, 4.15, 5.3)) ** 2), p = line.getPointAt(Math.min(1, k)), d = line.getTangentAt(Math.min(1, k)), back = ramp(t, 7.5, 8.3)
        if (t > 3 && t < 4.15) { const p0 = line.getPointAt(lip), p1 = line.getPointAt(touch); p.lerpVectors(p0, p1, air); p.y += 0.3 * (1 - air) + 1.4 * hop(air, 0, 1) + 0.5 * hop(air, 0.35, 1) }
        rider.position.copy(p); rider.position.y -= 0.05; rider.scale.setScalar(Math.max(0.01, t > 7.5 ? Math.abs(1 - 2 * back) : 1)); if (back > 0.5) rider.position.copy(line.getPointAt(0)).y -= 0.05
        const going = t > 1.5 && back < 0.5; sondre.g.rotation.y = going ? (t > 4.9 ? lerp(Math.atan2(d.x, d.z), 0.25, ramp(t, 4.9, 5.4)) : Math.atan2(d.x, d.z)) : 0.2
        sondre.g.rotation.x = going && t < 4.15 ? (t < 3 ? 0.35 : lerp(0.35, 0.1, air)) : 0
        const crouch = going && t < 3 ? 0.7 : 0, tele = hold(t, 4.15, 4.35, 5.2, 5.6); sondre.legL.rotation.x = -crouch - 0.7 * tele; sondre.legR.rotation.x = -crouch * 0.6 + 0.6 * tele
        const fly = hold(t, 3, 3.2, 4.1, 4.4), cheer = hold(t, 5.5, 5.8, 7.2, 7.5); sondre.armL.rotation.set(0, 0, -1.6 * fly - 2.6 * cheer + 0.2 * Math.sin(t * 12) * (fly + cheer)); sondre.armR.rotation.set(0, 0, 1.6 * fly + 2.6 * cheer - 0.2 * Math.sin(t * 12) * (fly + cheer))
        shaky.forEach((g, i) => (g.rotation.z = 0.24 * Math.sin(t * 27 + i) * hold(t, 2.9, 3.2, 4.6, 5.6)))
        rider.updateMatrixWorld()
      },
      idle(t) { sondre.head.rotation.y = 0.4 * Math.sin(t * 0.9) }, focus: 0.31, look: spot(mid[0], 1.6, mid[1]), photo: 3.55,
    })

    // ---------- the bear house ----------
    const zoo = kit.live(root, 0.35, up(0.35, -10.9) + 0.8, -10.9)
    zoo.rotation.y = 0.15
    kit.disk(zoo, '#a4c97c', 1.45, 1.8, 0.15, -1.8, 0.2, 1.38, 30)
    const cabin = kit.group(zoo, -0.15, 0, -0.55); for (let i = 0; i < 6; i++) { for (const z of [-0.36, 0.36]) kit.rod(cabin, i % 2 ? '#8a5f3f' : '#9a6c48', [-0.62, 0.07 + i * 0.12, z], [0.62, 0.07 + i * 0.12, z], 0.066); for (const x of [-0.52, 0.52]) kit.rod(cabin, i % 2 ? '#9a6c48' : '#8a5f3f', [x, 0.12 + i * 0.12, -0.46], [x, 0.12 + i * 0.12, 0.46], 0.062) }
    kit.box(cabin, '#7a5338', 1, 0.72, 0.7); for (const s of [-1, 1]) { const r = kit.box(cabin, '#6f8f57', 1.45, 0.07, 0.66, 0, 0.98, s * 0.26); r.rotation.x = s * 0.62 } ; for (const s of [-1, 1]) kit.cut(cabin, '#8a5f3f', [[-0.42, 0], [0.42, 0], [0, 0.3]], 0.05, s * 0.5, 0.76, 0).rotation.y = Math.PI / 2
    kit.box(cabin, '#3b2a26', 0.34, 0.52, 0.04, 0.05, 0, 0.42); kit.box(cabin, kit.window, 0.18, 0.18, 0.04, -0.34, 0.34, 0.42)
    const fur = '#6d4a35', bear = kit.live(zoo, 0.05, 0, 0.4), torso = kit.live(bear), face = kit.live(bear, 0, 0.72, 0.06)
    kit.ball(torso, fur, 0.28, 0, 0.34, 0, 0.36, 0.25); kit.ball(torso, '#a37a58', 0.18, 0, 0.32, 0.12, 0.25, 0.15); for (const s of [-1, 1]) kit.ball(torso, fur, 0.11, s * 0.17, 0.08, 0.12, 0.09, 0.17)
    kit.ball(face, fur, 0.2, 0, 0.06, 0, 0.18); kit.ball(face, '#c79f78', 0.09, 0, 0.01, 0.17, 0.07); kit.ball(face, '#2b2430', 0.032, 0, 0.04, 0.25); for (const s of [-1, 1]) { kit.ball(face, fur, 0.07, s * 0.15, 0.2, 0); kit.ball(face, '#1f1a22', 0.022, s * 0.075, 0.1, 0.175) }
    const paws = [-1, 1].map((s) => { const g = kit.live(bear, s * 0.24, 0.52, 0.05); kit.rod(g, fur, [0, 0, 0], [s * 0.08, -0.26, 0.05], 0.075); kit.ball(g, fur, 0.09, s * 0.08, -0.28, 0.06); return g })
    const ape = kit.live(zoo, -0.72, 0, 0.5), apeArm = kit.live(ape, 0.09, 0.27, 0); kit.ball(ape, '#8a5a3c', 0.12, 0, 0.17, 0, 0.17); kit.ball(ape, '#8a5a3c', 0.115, 0, 0.4, 0); kit.ball(ape, '#eac29c', 0.08, 0, 0.385, 0.06); for (const s of [-1, 1]) { kit.ball(ape, '#eac29c', 0.045, s * 0.12, 0.41, 0); kit.ball(ape, '#1f1a22', 0.014, s * 0.03, 0.4, 0.135); kit.ball(ape, '#8a5a3c', 0.05, s * 0.08, 0.04, 0.05, 0.04, 0.09) }
    kit.tube(ape, '#8a5a3c', [[0, 0.1, -0.1], [-0.1, 0.12, -0.28], [-0.22, 0.32, -0.3], [-0.14, 0.42, -0.26]], 0.022); kit.rod(apeArm, '#8a5a3c', [0, 0, 0], [0.13, 0.1, 0.06], 0.03)
    const bird = kit.live(zoo, 1, 0, 0.3), fan = kit.live(bird, 0, 0.16, -0.1); kit.ball(bird, '#2f6fb0', 0.13, 0, 0.18, 0, 0.12, 0.17); kit.rod(bird, '#2f6fb0', [0, 0.22, 0.1], [0, 0.46, 0.15], 0.045); kit.ball(bird, '#2f6fb0', 0.07, 0, 0.49, 0.16); kit.cone(bird, '#e2a63c', 0.022, 0.07, 0, 0.485, 0.22, 6).rotation.x = Math.PI / 2; for (const s of [-1, 1]) kit.rod(bird, '#e2a63c', [s * 0.05, 0, 0], [s * 0.05, 0.12, 0], 0.012)
    for (let i = 0; i < 13; i++) { const a = -1.35 + (i / 12) * 2.7; kit.rod(fan, i % 2 ? '#3f9a78' : '#2f8a8a', [0, 0, 0], [Math.sin(a) * 0.62, Math.cos(a) * 0.62, -0.05], 0.05); kit.ball(fan, '#e2b04a', 0.06, Math.sin(a) * 0.6, Math.cos(a) * 0.6, 0.0, 0.06, 0.03); kit.ball(fan, '#2b3f8a', 0.034, Math.sin(a) * 0.6, Math.cos(a) * 0.6, 0.025, 0.034, 0.02) }
    const gent = kit.person(zoo, 0, 0, 0, { coat: '#3f5c4a', trousers: '#c9b28a', hair: '#7a5236', size: 1.5 }), topper = kit.live(zoo); kit.disk(topper, '#2b2430', 0.2, 0.025); kit.disk(topper, '#2b2430', 0.13, 0.24, 0, 0.02, 0, 0.145); kit.disk(topper, '#b8263a', 0.137, 0.05, 0, 0.03, 0)
    kit.ball(gent.head, '#7a5236', 0.03, 0, 0.035, 0.085, 0.015, 0.015)
    secret('bear', zoo, {
      seconds: 9,
      cues: [...[0.3, 0.7, 1.1, 1.5].map((s, i): [number, () => void] => [s, step(55 + (i % 2) * 4)]), [2.2, () => { sound.glide(500, 1300, { dur: 0.18, type: 'square', vol: 0.05 }); sound.glide(700, 1500, { dur: 0.18, type: 'square', vol: 0.05, delay: 0.22 }) }], [3.3, () => sound.glide(1200, 400, { dur: 0.35 })], [4.1, step(48)], [4.6, () => sound.tune('60:.5 64:.5 67:.5 64:.5 60:.5 64:.5 67', { bpm: 240, voice: 'brass', vol: 0.07 })], [6.2, () => { sound.glide(500, 950, { dur: 0.5, type: 'sawtooth', vol: 0.05 }); sound.tune('72 76 79 84:2', { bpm: 420, voice: 'glass' }) }]],
      play(t) {
        const on = t > 0, walk = ramp(t, 0.1, 1.8), gone = ramp(t, 8.3, 8.8)
        gent.g.visible = on; gent.g.scale.setScalar(1.5 * Math.max(0.01, 1 - gone)); stroll(gent, V(1.3, 0, 1.25), V(-0.35, 0, 1), walk, t); if (walk === 1) gent.g.rotation.y = lerp(-1.4, 0.35, ramp(t, 3, 3.4)) + Math.PI * hold(t, 3.4, 3.8, 6, 6.4) * 0.8
        gent.head.rotation.x = 0
        const leap = part(t, 2, 2.6), home = part(t, 2.6, 3.3), headY = 0.79
        ape.position.set(on ? lerp(lerp(-0.72, -0.42, leap), -0.42, home) : -0.72, 0.95 * hop(t, 2, 2.7) + (t > 4.6 && t < 8.2 ? 0.14 * Math.abs(Math.sin(t * 7)) : 0), lerp(0.5, 0.75, hold(t, 2, 2.5, 2.7, 3.3)))
        apeArm.rotation.z = 1.2 * hold(t, 2.2, 2.4, 3.2, 3.6) + 0.5 * Math.sin(t * 14) * hold(t, 4.6, 4.8, 8, 8.3)
        topper.visible = on && gone < 1; const toss = part(t, 2.45, 4.1), b = ramp(t, 4.4, 5)
        if (toss === 0) { topper.position.copy(gent.g.position); topper.position.y += headY - 0.03; topper.rotation.set(0, 0, 0) }
        else { topper.position.set(lerp(-0.35, 0.05, toss), lerp(headY, 0.9, toss) + 1 * hop(toss, 0, 1), lerp(1, 0.46, toss)); topper.rotation.set(0, 0, TAU * 2 * toss) }
        if (toss === 1) { topper.position.y += 0.05 * Math.abs(Math.sin(t * 7)) * b }
        topper.scale.setScalar(Math.max(0.01, 1 - gone))
        bear.position.y = t > 4.4 ? 0.05 * Math.abs(Math.sin(t * 7)) * (1 - ramp(t, 8, 8.4)) : 0; face.rotation.z = 0.14 * Math.sin(t * 7) * hold(t, 4.4, 4.7, 8, 8.4); face.rotation.x = 0
        paws.forEach((g, i) => (g.rotation.z = (i ? 1 : -1) * (2.1 + 0.4 * Math.sin(t * 7)) * hold(t, 4.3, 4.7, 8, 8.4)))
        size(fan, on ? lerp(0.25, 1.25, pop(hold(t, 6.1, 6.6, 8, 8.5))) : 0.25); fan.rotation.x = lerp(-1.4, 0, hold(t, 6.1, 6.5, 8, 8.5)); fan.rotation.z = 0.05 * Math.sin(t * 30) * hold(t, 6.4, 6.6, 7.8, 8)
        gent.armL.rotation.z = -2.6 * hold(t, 3.4, 3.6, 5.9, 6.3); gent.armR.rotation.z = 2.6 * hold(t, 3.4, 3.6, 5.9, 6.3)
      },
      idle(t) { face.rotation.x = 0.16 * Math.sin(t * 1.2); face.rotation.z = 0.1 * Math.sin(t * 0.8); apeArm.rotation.z = 0.9 * Math.max(0, Math.sin(t * 2.2)); bird.rotation.y = 0.4 * Math.sin(t * 0.6) },
      focus: 0.24, look: [0, 1, 0.4], photo: 6.9,
    })

    // ---------- the swan pond ----------
    const PX = -5.7, PZ = -1.6, shore = [[-1.6, -0.75], [-0.4, -1.3], [0.9, -1.05], [1.75, -0.2], [1.5, 0.95], [0.4, 1.35], [-1, 1.1], [-1.75, 0.3]].map(([x, z]): P2 => [x * 0.85, z * 0.85])
    kit.area(root, '#d8d2c0', shore.map(([x, z]): P2 => [PX + x * 1.12, PZ + z * 1.14]), { h: 0.05 }); kit.area(root, kit.water('#3d8aa6', '#a8dbe2'), shore.map(([x, z]): P2 => [PX + x, PZ + z]), { h: 0.075 })
    const pond = kit.live(root, PX, 0.08, PZ), jet = kit.live(pond, -0.6, 0, -0.35), ice = kit.live(pond)
    pond.scale.setScalar(0.85)
    kit.disk(pond, '#b9b2a4', 0.2, 0.12, -0.6, 0, -0.35); for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; kit.tube(jet, '#e6f6fa', [[0, 0.1, 0], [Math.cos(a) * 0.1, 0.75, Math.sin(a) * 0.1], [Math.cos(a) * 0.3, 0.7, Math.sin(a) * 0.3], [Math.cos(a) * 0.42, 0.02, Math.sin(a) * 0.42]], 0.022) }
    const sheet = kit.area(ice, '#e4f1f7', shore.map(([x, z]): P2 => [x / 0.85, z / 0.85]), { h: 0.035 }); sheet.position.y = 0.005
    const swan = (x: number, z: number, s = 1) => { const g = kit.live(pond, x, 0, z); g.scale.setScalar(s); kit.ball(g, '#ffffff', 0.27, 0, 0.13, 0, 0.15, 0.17); kit.cone(g, '#ffffff', 0.1, 0.22, -0.2, 0.18, 0, 7).rotation.z = 0.9; kit.tube(g, '#ffffff', [[0.18, 0.16, 0], [0.3, 0.32, 0], [0.22, 0.5, 0], [0.3, 0.6, 0]], 0.045); kit.ball(g, '#ffffff', 0.07, 0.32, 0.6, 0); kit.cone(g, '#e4752f', 0.03, 0.12, 0.37, 0.59, 0, 6).rotation.z = -Math.PI / 2; for (const u of [-1, 1]) kit.ball(g, '#1f1a22', 0.014, 0.35, 0.62, u * 0.05); return g }
    const swans = [swan(0.3, 0.2, 1.25), swan(-0.4, 0.6, 1.05)], skaters = [['#d8573c', '#fff6df'], ['#4f7f9f', '#e2a63c'], ['#e2a63c', '#4f8f86'], ['#8a5a8f', '#d8573c']].map(([coat, hat]) => kit.person(pond, 0, 0.04, 0, { coat, hat, size: 1.2 }))
    const swim = (t: number) => swans.forEach((g, i) => { const a = t * 0.22 + i * 0.7; g.position.set(0.35 + Math.cos(a) * 0.75, 0.01, 0.15 + Math.sin(a) * 0.55); g.rotation.set(0, -a - Math.PI / 2, 0) })
    let calm = 0
    act('pond', pond, {
      seconds: 10,
      cues: [[0.6, () => sound.tune('84 91 88 95 91 96:2', { bpm: 420, voice: 'glass', vol: 0.06 })], [1.6, () => sound.glide(300, 200, { dur: 0.3, type: 'sawtooth', vol: 0.06 })], ...[2.6, 3.4, 4.2, 5, 5.8, 6.6, 7.4, 8.2].map((s): [number, () => void] => [s, () => sound.hiss({ from: 3200, to: 4800, dur: 0.35, vol: 0.08 })]), [3, () => sound.tune('67 71 74 71 74 79 76 72 76 74 71 74 67:2', { bpm: 170, voice: 'glass', vol: 0.09 })], [6.6, () => { sound.glide(380, 250, { dur: 0.3, type: 'sawtooth', vol: 0.07 }); sound.glide(420, 280, { dur: 0.3, type: 'sawtooth', vol: 0.07, delay: 0.3 }) }]],
      play(t) {
        const frozen = ramp(t, 0.5, 1.5) * (1 - ramp(t, 9, 9.8)); size(ice, frozen); jet.scale.y = Math.max(0.05, 1 - 0.95 * frozen); jet.visible = frozen < 0.9
        skaters.forEach((p, i) => { const k = t - 2.4 - i * 0.35, a = -0.6 + k * 1.15, inn = ramp(t, 2.3 + i * 0.3, 2.9 + i * 0.3) * (1 - ramp(t, 8.5, 9)); p.g.visible = inn > 0.01; p.g.scale.setScalar(Math.max(0.01, 1.2 * inn)); p.g.position.set(0.12 + Math.cos(a) * 1.12, 0.05, 0.08 + Math.sin(a) * 0.82); p.g.rotation.set(0, Math.atan2(-Math.sin(a) * 1.12, Math.cos(a) * 0.82), 0.22); const s = Math.sin(t * 5 + i); p.legL.rotation.x = s * 0.6; p.legR.rotation.x = -s * 0.6; p.armL.rotation.set(0.7, 0, -0.5 + 0.3 * s); p.armR.rotation.set(0.7, 0, 0.5 + 0.3 * s) })
        if (t === 0) { swim(calm); return }
        // The swans take offence, wait on the bank, and then join the back of the queue.
        swans.forEach((g, i) => {
          const from = calm * 0.22 + i * 0.7, sx = 0.35 + Math.cos(from) * 0.75, sz = 0.15 + Math.sin(from) * 0.55, off = ramp(t, 1.3 + i * 0.2, 2.5 + i * 0.2), k = t - 2.4 - (4.2 + i * 1.1) * 0.35, a = -0.6 + k * 1.15, join = ramp(t, 6, 6.7) * (1 - ramp(t, 8.8, 9.6)), bx = 1.35 + i * 0.35, bz = 1.15 - i * 0.55
          const x = lerp(lerp(sx, bx, off), 0.12 + Math.cos(a) * 1.12, join), z = lerp(lerp(sz, bz, off), 0.08 + Math.sin(a) * 0.82, join), leave = ramp(t, 9, 9.9)
          g.position.set(lerp(x, sx, leave), 0.05 * frozen + 0.06 * Math.abs(Math.sin(t * 11)) * (off > 0 && off < 1 ? 1 : 0), lerp(z, sz, leave))
          g.rotation.set(0, join > 0.3 ? -a - Math.PI / 2 : off > 0.05 ? -0.8 + 0.5 * Math.sin(t * 2) : -from - Math.PI / 2, 0.14 * Math.sin(t * 11) * (off > 0 && off < 1 ? 1 : 0))
        })
      },
      idle(t) { calm = t; swim(t); jet.scale.y = 1 + 0.07 * Math.sin(t * 5) }, focus: 0.25, look: [0, 0.3, 0],
    })

    // ---------- the potato plot ----------
    const plots2 = kit.group(root, 9.35, 0, -1.9)
    kit.area(root, '#a9c47e', [[6.2, 4.5], [7.9, 3.4], [9.2, 2.9], [9.3, 6.4], [8.6, 7.7], [7, 7.9], [6.2, 6.9]], { h: 0.04, soft: false })
    kit.area(plots2, '#8a6248', [[-3.1, 6.7], [-0.4, 6.5], [-0.3, 8.6], [-2.7, 8.8]], { h: 0.05, soft: false })
    for (let r = 0; r < 4; r++) { kit.rod(plots2, '#6f4c38', [-2.75 + r * 0.04, 0.05, 6.98 + r * 0.46], [-0.6, 0.05, 6.88 + r * 0.46], 0.09); for (let i = 0; i < 6; i++) if (!(r === 2 && (i === 2 || i === 3 || i === 4))) { const x = -2.6 + i * 0.38, z = 6.97 + r * 0.46; kit.ball(plots2, r % 2 ? '#5f9a4b' : '#7cb05a', 0.12, x, 0.18, z, 0.11); if (r === 1) kit.ball(plots2, '#f0a0b8', 0.05, x, 0.3, z) } }
    for (let i = 0; i <= 7; i++) kit.box(plots2, '#efe6cf', 0.05, 0.3, 0.05, -2.75 + i * 0.36, 0, 8.72 - i * 0.02)
    kit.rod(plots2, '#efe6cf', [-2.75, 0.22, 8.72], [-0.23, 0.22, 8.58], 0.02)
    for (const [x, z] of [[7.9, 4.1], [8.6, 3.7], [7.3, 7.35], [8.2, 7.3]]) { kit.box(root, '#8a6248', 0.55, 0.08, 0.36, x, 0, z); for (const u of [-0.15, 0.1]) kit.ball(root, u > 0 ? '#7cb05a' : '#5f9a4b', 0.1, x + u, 0.13, z) }
    const plot = kit.live(root, 7.8, 0.08, 6), spud = kit.live(plot), plant = kit.live(spud, 0, 0, 0)
    for (let i = 0; i < 6; i++) { const a = i * 1.05; kit.rod(plant, '#4f8b4a', [0, 0, 0], [Math.cos(a) * 0.17, 0.38, Math.sin(a) * 0.17], 0.03); kit.ball(plant, '#5f9a4b', 0.14, Math.cos(a) * 0.19, 0.4, Math.sin(a) * 0.17, 0.09) } kit.ball(plant, '#fffaf0', 0.06, 0, 0.55, 0); kit.ball(plant, '#e2b04a', 0.03, 0, 0.61, 0)
    const tuber = kit.live(spud, 0, -0.52, 0); kit.ball(tuber, '#d9b070', 0.62, 0, 0, 0, 0.48, 0.46); for (const [x, y, z] of [[0.3, 0.2, 0.34], [-0.25, 0.05, 0.43], [0.05, -0.2, 0.42], [-0.42, 0.22, 0.2], [0.45, -0.1, 0.27]]) kit.ball(tuber, '#a88048', 0.045, x, y, z)
    const pullers = [['#4f7f9f', '#c9c3b5'], ['#d8573c', '#e0b04a'], ['#6f9e5b', '#3b2a26']].map(([coat, hair], i) => { const p = kit.person(plot, 0, 0, 0, { coat, hair, size: 1.35 - i * 0.12 }); if (!i) kit.disk(p.head, '#e6cf96', 0.15, 0.02, 0, 0.12, 0), kit.ball(p.head, '#e6cf96', 0.09, 0, 0.13, 0, 0.07); return p })
    secret('potato', spud, {
      seconds: 8.5,
      cues: [...[0.7, 1.1, 2.3, 2.7].map((s): [number, () => void] => [s, () => sound.glide(160, 240, { dur: 0.3, type: 'sawtooth', vol: 0.06 })]), [1.7, step(62)], [3.2, step(66)], ...[3.9, 4.3].map((s): [number, () => void] => [s, () => sound.glide(180, 320, { dur: 0.35, type: 'sawtooth', vol: 0.07 })]), [4.8, () => { sound.glide(200, 900, { dur: 0.25 }); sound.note(43, { voice: 'wood', vol: 0.3 }); sparks.burst(plot.localToWorld(V(0, 0.2, 0)), { n: 40, colors: ['#8a6248', '#6f4c38', '#b08a62'], up: 2.4 }) }], [5.75, () => { sound.note(31, { voice: 'wood', vol: 0.4 }); sparks.burst(plot.localToWorld(V(-0.35, 0.05, 0.1)), { n: 18, colors: ['#8a6248'] }) }], [6.2, () => sound.tune('60 64 67 72:2', { bpm: 330, voice: 'brass', vol: 0.08 })]],
      play(t) {
        const on = t > 0, tug = Math.max(0, Math.sin((t - 0.6) * 7)) * (hold(t, 0.6, 0.7, 1.5, 1.6) + hold(t, 2.2, 2.3, 3, 3.1) * 1.5 + hold(t, 3.8, 3.9, 4.7, 4.8) * 2), fly = part(t, 4.8, 5.75), out = t > 4.8, gone = ramp(t, 7.8, 8.3)
        tuber.visible = out && gone < 1
        spud.position.set(on ? -0.45 * fly : 0, out ? lerp(0, 0.92, fly) + 1.3 * hop(fly, 0, 1) - 0.95 * gone : 0.05 * tug, 0.05 * fly); spud.rotation.z = out ? TAU * fly * (gone ? 1 : 1) : 0.1 * Math.sin(t * 30) * Math.min(1, tug); spud.scale.setScalar(out ? Math.max(0.01, 1 - gone) + (gone === 1 ? 1 : 0) : 1); if (gone === 1) { spud.position.set(0, 0, 0); spud.rotation.z = 0 }
        pullers.forEach((p, i) => {
          const s = 1.35 - i * 0.12, come = ramp(t, i * 1.4, 0.5 + i * 1.4), fall = pop(part(t, 4.8, 5.2)) * (1 - ramp(t, 5.9, 6.3)); p.g.visible = come > 0.01 && gone < 1; p.g.scale.setScalar(Math.max(0.01, s * (1 - gone)))
          p.g.position.set(lerp(1.9, 0.36 + i * 0.33, come) + 0.06 * tug * (i + 1) * 0.6 + 0.28 * fall * (1 + i * 0.2), 0, 0.02 * i); p.g.rotation.set(0, -Math.PI / 2, 0); p.walk(t * 12, come > 0 && come < 1 ? 0.7 : 0)
          p.g.rotation.x = 0; p.g.rotation.order = 'YXZ'; p.g.rotation.x = come === 1 ? -0.3 * Math.min(1.2, tug) * (t < 4.8 ? 1 : 0) - 1.25 * fall : 0; p.g.position.y = 0.05 * fall
          const cheer = hold(t, 6.3, 6.6, 7.6, 7.8); p.armL.rotation.set(come === 1 && t < 4.8 ? -1.5 : 0, 0, -2.5 * cheer); p.armR.rotation.set(come === 1 && t < 4.8 ? -1.5 : 0, 0, 2.5 * cheer); if (t > 6.3) p.g.rotation.y = lerp(-Math.PI / 2, 0.1, ramp(t, 6.3, 6.6))
        })
      },
      idle(t) { plant.rotation.z = 0.07 * Math.sin(t * 2.4) * (Math.sin(t * 0.7) > 0 ? 1 : 0.3) }, focus: 0.23, look: [0.15, 0.6, 0], photo: 6.9,
    })

    // ---------- Veslebrunen ----------
    kit.house(root, '#e9c46a', 5.85, 10.55, { w: 1, d: 1, h: 0.75, turn: -0.1, roof: '#8d4b3a' })
    const team = kit.live(root, 3.05, 0.07, 11.6), rig = kit.live(team), cart = kit.live(rig, 0, 0, 0), horse = kit.live(rig)
    kit.box(cart, '#9a6c48', 0.95, 0.09, 0.58, 0, 0.3, 0); for (const s of [-1, 1]) { kit.box(cart, '#b5814f', 0.95, 0.14, 0.04, 0, 0.38, s * 0.27); kit.ring(cart, '#5a3b2c', 0.23, 0.035, -0.08, 0.25, s * 0.34); for (let i = 0; i < 3; i++) kit.box(cart, '#5a3b2c', 0.42, 0.025, 0.025, -0.08, 0.24, s * 0.34).rotation.z = i * 1.05; kit.rod(cart, '#8a5f3f', [0.42, 0.33, s * 0.2], [1.38, 0.36, s * 0.17], 0.024) }
    for (const [x, y, z] of [[-0.22, 0.4, 0], [0.12, 0.4, 0.02], [-0.05, 0.62, 0]]) kit.box(cart, ['#c9b28a', '#d9c49c', '#bfa678'][Math.round(y * 5) % 3], 0.34, 0.24, 0.4, x, y, z).rotation.y = x
    const brown = '#a4683f', mane = '#4a2f22'; kit.ball(horse, brown, 0.34, 0, 0.52, 0, 0.19, 0.17); kit.rod(horse, brown, [0.22, 0.58, 0], [0.42, 0.9, 0], 0.1); const muzzle = kit.live(horse, 0.44, 0.95, 0); kit.ball(muzzle, brown, 0.13, 0.03, 0, 0, 0.1, 0.085); kit.ball(muzzle, '#d9b48a', 0.085, 0.15, -0.05, 0, 0.075, 0.07); for (const s of [-1, 1]) { kit.ball(muzzle, '#1f1a22', 0.02, 0.07, 0.04, s * 0.075); kit.cone(muzzle, brown, 0.035, 0.12, -0.04, 0.07, s * 0.05, 6) } kit.ball(muzzle, mane, 0.06, 0.03, 0.09, 0, 0.05, 0.05)
    for (let i = 0; i < 5; i++) kit.ball(horse, mane, 0.075, 0.17 + i * 0.055, 0.7 + i * 0.075, 0); kit.tube(horse, mane, [[-0.31, 0.58, 0], [-0.44, 0.5, 0], [-0.45, 0.22, 0]], 0.05)
    const hooves = [[-0.2, -1], [-0.2, 1], [0.18, -1], [0.18, 1]].map(([x, s]) => { const g = kit.live(horse, x, 0.42, s * 0.09); kit.rod(g, brown, [0, 0, 0], [0, -0.36, 0], 0.05); kit.box(g, mane, 0.1, 0.07, 0.1, 0.01, -0.42, 0); return g })
    const specs = kit.live(muzzle), words = kit.live(rig, 0, 1.9, 0); for (const s of [-1, 1]) kit.ring(specs, '#e2b04a', 0.055, 0.012, 0.09, 0.03, s * 0.09)
    kit.ball(words, '#ffffff', 0.62, 0, 0, 0, 0.32, 0.06); kit.cone(words, '#ffffff', 0.12, 0.3, 0.25, -0.52, 0, 4).rotation.x = Math.PI; for (let i = 0; i < 3; i++) kit.box(words, '#33405a', [0.75, 0.9, 0.55][i], 0.055, 0.02, [-0.05, 0, -0.12][i], 0.12 - i * 0.14, 0.07); words.rotation.y = 0
    const carter = kit.person(team, 0, 0, 0, { coat: '#4a5a72', trousers: '#5c4a3a', hair: '#3b2a26', size: 1.5 }); kit.ball(carter.head, '#8a8378', 0.1, 0, 0.12, 0, 0.05); kit.disk(carter.head, '#8a8378', 0.12, 0.012, 0, 0.115, 0.03)
    const poet = kit.person(root, 5.1, 0.03, 11.3, { coat: '#5a2f45', trousers: '#c9b89a', hair: '#7a5236', size: 1.45, turn: -0.35 }); kit.box(poet.g, '#ffffff', 0.09, 0.06, 0.03, 0, 0.32, 0.07); const page = kit.live(poet.armL, -0.02, -0.17, 0.05); kit.box(page, '#fff8e6', 0.15, 0.2, 0.015)
    team.rotation.y = -0.08
    const clop = (s: number): [number, () => void] => [s, step(67 + Math.round(dice(s) * 4))]
    secret('horse', team, {
      seconds: 10,
      cues: [clop(0.3), clop(0.5), clop(0.7), [1.3, () => sound.glide(700, 380, { dur: 0.6, type: 'sawtooth', vol: 0.07 })], [2.6, step(45)], ...[3.2, 3.7, 4.2, 4.7].map((s, i): [number, () => void] => [s, () => sound.glide([380, 440, 520, 600][i], [330, 400, 430, 380][i], { dur: 0.35, type: 'sawtooth', vol: 0.06 })]), [5.4, () => sound.tune('67 71 74', { bpm: 420, voice: 'glass' })], ...[6.2, 6.6, 7, 7.4, 7.8].map((s): [number, () => void] => [s, step(43)]), [6.4, () => sound.tune('60 64 67 72 67 72 76:2', { bpm: 230, voice: 'brass', vol: 0.07 })]],
      play(t) {
        const on = t > 0, strain = hold(t, 0.2, 0.4, 1.2, 1.4), hopUp = part(t, 1.9, 2.7), speech = hold(t, 2.9, 3.2, 5.2, 5.5), ride = ramp(t, 6, 8), fade = hold(t, 8.6, 9, 9.2, 9.7), back = t > 9.1
        rig.position.x = 0.1 * strain * Math.abs(Math.sin(t * 9)) + (back ? 0 : 1.35 * ride); rig.position.y = 0; team.scale.setScalar(Math.max(0.01, 1 - fade))
        const k = back ? 0 : hopUp; horse.position.set(lerp(1.05, -0.05, k), 0.84 * k + 0.75 * hop(k, 0, 1), 0); horse.rotation.z = -0.12 * strain; horse.rotation.y = back ? 0 : -0.35 * hold(t, 2.7, 3, 5.4, 5.8)
        hooves.forEach((g, i) => (g.rotation.z = 0.6 * Math.sin(t * 16 + (i === 0 || i === 3 ? 0 : 3)) * strain + 1.1 * Math.sin(t * 9) * (i === 3 ? speech : 0)))
        muzzle.rotation.z = 0.25 * Math.sin(t * 12) * speech + 0.3 * hold(t, 6, 6.3, 8.4, 8.8); specs.visible = t > 2.8 && !back; size(words, pop(speech)); words.position.set(0.05, 2.45, 0)
        const swap = ramp(t, 5.4, 6); carter.g.position.set(back || !on ? 1.8 : lerp(1.8, 1.3, swap) + 1.35 * ride, 0, back || !on ? 0.2 : lerp(0.2, 0, swap)); carter.g.rotation.y = back || !on ? -1.2 : lerp(-1.2, Math.PI / 2, swap)
        carter.walk(t * 8, t > 6 && t < 8.6 ? 0.7 : 0); const pull = hold(t, 5.8, 6, 8.7, 9); carter.armL.rotation.set(0.7 * pull - 1.4 * strain * Math.abs(Math.sin(t * 9)), 0, 0); carter.armR.rotation.set(0.7 * pull, 0, 2.6 * hold(t, 2.8, 3.1, 4.6, 5))
        poet.armR.rotation.x = -1.2 * hold(t, 3, 3.2, 5.6, 6) + 0.25 * Math.sin(t * 24) * speech; poet.armL.rotation.x = -1.2; poet.head.rotation.x = 0.25 * speech
      },
      idle(t) { muzzle.rotation.z = -0.12 + 0.18 * Math.sin(t * 1.5); hooves[3].rotation.z = 0.5 * Math.max(0, Math.sin(t * 3)) * (Math.sin(t * 0.8) > 0.3 ? 1 : 0); poet.head.rotation.x = -0.25 },
      walk: [[0, -30, 40, 0.78]], focus: 0.25, look: [0.8, 1.6, 0], photo: 4,
    })

    // ---------- the leaning street ----------
    const prop = kit.live(street), helper = kit.person(prop, 0, 0, 0, { coat: '#e2a63c', trousers: '#33405a', hat: '#b8263a', size: 1.6 })
    act('street', street, {
      seconds: 10,
      cues: [...homes.map((_, i): [number, () => void] => [0.75 + i * 0.36, () => { sound.note(48 + i * 2, { voice: 'wood', vol: 0.22 }); sparks.burst(homes[i].g.position.clone().add(V(0, 0.1, 0)), { n: 9, colors: ['#e9d9b8', '#b08a62'], speed: 1.2, up: 0.8 }) }]), [4.6, () => sound.glide(500, 200, { dur: 1.5, type: 'triangle', vol: 0.09 })], [6.3, step(40)], [6.8, () => sound.glide(200, 620, { dur: 1.2, type: 'triangle', vol: 0.09 })], [8.2, () => sound.tune('67 72 76', { bpm: 380, voice: 'glass' })]],
      play(t) {
        // Up they go, one after the other. Then both sides lean in over the street, until somebody has a word with them.
        homes.forEach(({ g, lean, s }, i) => {
          const built = t === 0 ? 1 : 1 - ramp(t, 0, 0.25) + pop(part(t, 0.6 + i * 0.36, 0.95 + i * 0.36)), n = homes.length - 1 - i, tip = hold(t, 4.6 + n * 0.17, 5 + n * 0.17, 7 + i * 0.12, 7.4 + i * 0.12)
          g.scale.set(1, Math.max(0.01, built), 1); g.visible = built > 0.02; g.rotation.z = lean; g.rotation.x = -s * (0.4 * tip - 0.16 * boing(t, 7.3 + i * 0.12, 16, 4))
        })
        const show = hold(t, 5.4, 5.7, 9.3, 9.7), v = track.getPointAt(0.6), arms = hold(t, 5.8, 6.1, 9, 9.3), push = hop(t, 6.6, 7.4), cheer = hold(t, 8.2, 8.5, 9, 9.3)
        prop.visible = show > 0.01; prop.position.set(v.x, up(v.x, v.z) + 0.06 + 0.25 * hop(t, 8.2, 8.6), v.z); helper.g.scale.setScalar(Math.max(0.01, 1.75 * show))
        helper.g.rotation.y = 0.15; helper.armL.rotation.set(0, 0, -1.6 * arms - 0.9 * cheer); helper.armR.rotation.set(0, 0, 1.6 * arms + 0.9 * cheer); helper.legL.rotation.z = -0.4 * arms; helper.legR.rotation.z = 0.4 * arms
        helper.g.rotation.z = 0.14 * Math.sin(t * 16) * push; helper.head.rotation.y = 0.8 * Math.sin(t * 4) * hold(t, 5.8, 6, 6.6, 6.8)
      },
      focus: 0.29, look: [5.6, 1, 3.9],
    })

    // ---------- the cemetery ----------
    const G = 0.04
    // A wedge between Ullevålsveien and Akersveien, pointing south.
    const yard: P2[] = [[-3.95, 5.35], [-1.3, 4.6], [1.95, 4.9], [2, 10.9], [-1.4, 12.1]]
    kit.area(root, '#7fb35f', yard, { h: G, soft: false })
    kit.path(root, '#e3d6b8', [[0, 11.75], [0.25, 10], [0.55, 7.6], [0.2, 5]], 0.42, { y: G + 0.02 }); kit.path(root, '#e3d6b8', [[-2, 9.7], [0.3, 9.75], [1.8, 9.6]], 0.36, { y: G + 0.022 })
    const fence = ([x, z]: P2, [a, b]: P2) => { kit.box(root, '#a89f8f', Math.hypot(a - x, b - z), 0.28, 0.12, (x + a) / 2, 0, (z + b) / 2).rotation.y = -Math.atan2(b - z, a - x) }
    fence(yard[0], yard[1]); fence(yard[1], yard[2]); fence(yard[2], yard[3]); fence(yard[4], yard[0]); fence(yard[3], [0.4, 11.47]); fence([-0.38, 11.74], yard[4])
    for (const [x, z] of [[0.4, 11.47], [-0.38, 11.74]]) { kit.box(root, '#8f887c', 0.17, 0.62, 0.17, x, 0, z); kit.ball(root, '#a89f8f', 0.1, x, 0.68, z) }
    // From north to south: Ibsen's tall stone with the hammer, Bjørnson's draped flag, Munch's bust on a pillar.
    const ibsen = kit.group(root, -0.95, 0, 6.3), bjornson = kit.group(root, -0.35, 0, 7.4), munch = kit.group(root, -0.5, 0, 8.5)
    kit.box(ibsen, '#4b4f58', 0.4, 0.14, 0.4, 0, G, 0); kit.cone(ibsen, '#5b606b', 0.24, 1.45, 0, G + 0.12, 0, 4).rotation.y = Math.PI / 4; kit.rod(ibsen, '#d9b25a', [-0.05, 0.42, 0.16], [0.05, 0.72, 0.1], 0.02); kit.box(ibsen, '#d9b25a', 0.16, 0.06, 0.05, 0.05, 0.7, 0.11).rotation.z = -0.32
    kit.box(bjornson, '#b9b2a4', 0.75, 0.13, 0.55, 0, G, 0); kit.box(bjornson, '#cfc8ba', 0.72, 0.09, 0.52, 0, G + 0.15, 0).rotation.x = 0.16; kit.box(bjornson, '#e3ded2', 0.13, 0.095, 0.53, -0.14, G + 0.155, 0).rotation.x = 0.16; kit.box(bjornson, '#e3ded2', 0.73, 0.095, 0.12, 0, G + 0.158, 0).rotation.x = 0.16
    kit.box(munch, '#cfc8ba', 0.26, 0.6, 0.26, 0, G, 0); kit.ball(munch, '#6b7f6a', 0.12, 0, 0.87, 0, 0.15); kit.ball(munch, '#6b7f6a', 0.17, 0, 0.68, 0, 0.09, 0.1)
    for (const [x, z, h] of [[1.4, 6.4, 0.36], [-1.45, 10.5, 0.34], [-0.7, 10.55, 0.3], [-1.05, 11.1, 0.36], [0.8, 11, 0.32], [1.45, 10.5, 0.4], [-2.2, 6.2, 0.34], [-2.7, 6.9, 0.3], [-1.9, 7.6, 0.36], [1.3, 7.3, 0.32], [-1.6, 8.8, 0.3], [-2.9, 5.8, 0.36]]) { kit.box(root, dice(x, z) > 0.5 ? '#9a958c' : '#b9b2a4', 0.26, h, 0.09, x, G, z); kit.ball(root, dice(x, z) > 0.5 ? '#9a958c' : '#b9b2a4', 0.13, x, G + h, z, 0.1, 0.045) }
    for (const [x, z, h] of [[-3.3, 5.8, 1.1], [-2.4, 8.2, 1.1], [1.5, 5.4, 1.2], [-1.9, 5.3, 1.15], [0.9, 5.3, 1]]) kit.tree(root, x, z, h, 0, '#4f8b4a')
    const grave = kit.live(root, 1.15, G, 8.75); kit.box(grave, '#8b8378', 0.44, 0.13, 0.36); kit.box(grave, '#a39a8c', 0.32, 0.62, 0.24, 0, 0.12, 0); kit.cone(grave, '#8b8378', 0.25, 0.2, 0, 0.72, 0, 4).rotation.y = Math.PI / 4; kit.ball(grave, '#d9b25a', 0.07, 0, 0.52, 0.12, 0.085, 0.02)
    const wreaths = [0, 1].map((i) => { const g = kit.live(grave, i ? 0.32 : -0.08, 0.2, 0.3 - i * 0.05); g.rotation.x = -0.35; kit.ring(g, '#3f7a45', 0.15, 0.05); for (let k = 0; k < 7; k++) kit.ball(g, i ? '#ffffff' : ['#d8402f', '#ffffff', '#3f63b0'][k % 3], 0.036, Math.cos(k * 0.9) * 0.15, Math.sin(k * 0.9) * 0.15, 0.045); return g })
    const guests = [['#2d3a55', '#6d4630'], ['#7a2f3f', '#c9c3b5'], ['#3a4a42', '#3b2a26'], ['#4a3a55', '#a8562e'], ['#c9b28a', '#4a2f22']].map(([coat, hair], i) => { const p = kit.person(grave, 0, 0, 0, { coat, trousers: '#2b2f3c', hair, size: i === 4 ? 1.05 : 1.4 }), f = kit.live(p.armR, 0.03, -0.15, 0.03); if (i > 0) kit.flag(f, 0, 0, 0, { h: 0.52 }).scale.setScalar(0.55); f.rotation.x = 1.1; if (i % 2) kit.cone(p.g, coat, 0.14, 0.26); return p })
    const spots = [V(-0.5, 0, 0.45), V(0.62, 0, 0.35), V(-0.86, 0, 0.05), V(0.78, 0, -0.15), V(0.5, 0, 0.85)], birds = [0, 1, 2, 3].map(() => kit.gull(grave, 0, 0, 0, 1.2))
    act('graves', grave, {
      seconds: 11,
      cues: [...[0.5, 1, 1.5, 2].map((s): [number, () => void] => [s, step(57)]), [2.6, () => sound.tune('60:1.5 65:1.5 69 67:.5 65:.5 72:2 70 69 67:2 65:3', { bpm: 118, voice: 'organ', vol: 0.09 })], [7.6, () => [0, 0.12, 0.3, 0.42].forEach((d, i) => sound.glide(2200 + i * 200, 2900, { dur: 0.1, delay: d, vol: 0.04 }))]],
      play(t) {
        const on = t > 0, out = ramp(t, 9, 10.6)
        guests.forEach((p, i) => {
          p.g.visible = on && out < 1; const from = V(-1 + 0.02 * i, 0, 1.6 + i * 0.4), s = spots[i], inn = ramp(t, 0.1 + i * 0.2, 2.1 + i * 0.2)
          if (out > 0) stroll(p, s, V(-1, 0, 1.7 + i * 0.2), out, t); else { stroll(p, from, s, inn, t); if (inn === 1) p.g.rotation.y = Math.atan2(-s.x, -s.z) }
          p.g.scale.setScalar((i === 4 ? 1.05 : 1.4) * Math.max(0.01, hold(t, 0, 0.2, 10.3, 10.7)))
          p.head.rotation.x = 0.45 * hold(t, 4, 4.5, 7, 7.5) - 0.4 * hold(t, 7.6, 7.9, 8.8, 9); p.armR.rotation.set(-1.1 * hold(t, 0.1, 0.4, 9, 9.4) * (i ? 1 : 0), 0, 0)
          if (!i) { p.g.rotation.x = 0; p.armL.rotation.x = p.armR.rotation.x = t < 3.5 ? -1.2 : 0 }
        })
        const lay = ramp(t, 3, 3.6), g0 = guests[0].g.position; wreaths[0].visible = on && t < 10.4; wreaths[0].position.set(lerp(g0.x, -0.08, lay), lerp(0.5, 0.2, lay), lerp(g0.z - 0.25, 0.3, lay)); wreaths[1].visible = true
        birds.forEach((b, i) => { const k = part(t, 7.4 + i * 0.1, 9.8 + i * 0.1); b.visible = k > 0 && k < 1; b.position.set(-0.4 + i * 0.4 + k * (i - 1.2) * 0.8, 0.8 + k * 3, -0.2 - k * 1.5); b.rotation.y = 0.9 + i * 0.3; b.flap(t * 18 + i) })
      },
      focus: 0.22, look: [0.05, 0.9, -0.2],
    })

    const lantern = kit.live(root, -0.85, 0.02, 12.45), keeper = kit.person(lantern, 0, 0, 0, { coat: '#7a3f4a', trousers: '#2b2f3c', hat: '#e6dcc4', size: 1.5, turn: 0.4 }), lamp = kit.live(keeper.armR, 0.04, -0.2, 0.05)
    kit.box(lamp, '#33394a', 0.1, 0.02, 0.1, 0, -0.14, 0); kit.box(lamp, kit.glow('#ffc766', '#fff0c8', 1.6), 0.08, 0.12, 0.08, 0, -0.12, 0); kit.cone(lamp, '#33394a', 0.08, 0.06, 0, 0, 0, 6); kit.halo(lamp, '#ffb85c', 1.5, 0, -0.06, 0.05, { strength: 0.6 }); keeper.armR.rotation.x = -1
    const places: P2[] = [[0.42, 11.05], [-1.05, 11.32], [0.8, 11.2], [1.45, 10.75], [-1.45, 10.75], [-0.7, 10.8], [1.15, 10.2], [1.15, 9.25], [-0.5, 8.85], [-0.35, 7.8], [-0.95, 6.65], [-1.6, 9.05], [-0.85, 9.95], [0.7, 9.95], [1.7, 9.95], [-1.9, 7.85]]
    const lights = places.map(([x, z], i) => { const g = kit.live(root, x, G, z), wick = kit.live(g, 0, 0.17, 0); kit.disk(g, '#fff6e6', 0.05, 0.16, 0, 0, 0, 0.05, 10); kit.ball(wick, kit.lit('#ffc14a'), 0.05, 0, 0.05, 0, 0.09); if (i % 2 === 0) kit.halo(wick, '#ffa040', 1.7, 0, 0.08, 0.05, { strength: 0.75 }); g.visible = false; return { g, wick } })
    const white = kit.live(root); kit.area(white, '#eef4fa', [[-3.82, 5.42], [-1.3, 4.7], [1.86, 4.98], [1.9, 10.82], [-1.34, 11.98]], { y: G, h: 0.035, soft: false }); white.visible = false
    const flakes = kit.live(root, 0, 0, 9.4); for (let i = 0; i < 70; i++) kit.ball(flakes, kit.lit('#e4ecf6'), 0.024, dice(i) * 5 - 2.5, dice(i, 2) * 4, dice(i, 3) * 4.4 - 2.2); flakes.visible = false
    const kin = [['#3f5c7a', '#d8573c', 1.5], ['#8a5a3c', '#efe6cf', 1.5], ['#c8553d', '#4f7f9f', 1.05]].map(([coat, hat, s]) => { const p = kit.person(root, 0, 0, 0, { coat: coat as string, hat: hat as string, size: s as number }); p.g.visible = false; return p })
    secret('candles', lantern, {
      seconds: 11, solo: true, when: 'night', otherwise: '“We light them when it gets dark,” says the person with the lantern.', // Christmas Eve, among people with flags in May
      cues: [[0.3, () => sound.tune('67:1.5 69:.5 67 64:3 67:1.5 69:.5 67 64:3 74:2 74 71:3 72:2 72 67:3', { bpm: 128, voice: 'glass', vol: 0.1 })], ...lights.map((_, i): [number, () => void] => [1.7 + i * 0.36, () => sound.note([72, 76, 79, 84][i % 4], { voice: 'glass', dur: 0.5, vol: 0.05 })])],
      play(t) {
        const on = t > 0, end = ramp(t, 10.2, 10.9); white.visible = flakes.visible = on; white.scale.y = 1; flakes.position.y = -((t * 0.5) % 1) + 0.4; flakes.position.x = 0.12 * Math.sin(t)
        lights.forEach(({ g, wick }, i) => { const k = pop(part(t, 1.6 + i * 0.36, 2 + i * 0.36)); size(g, k * 1.35 * (1 - end)); wick.scale.y = 1 + 0.2 * Math.sin(t * 11 + i * 2) })
        kin.forEach((p, i) => { const inn = ramp(t, 0.2 + i * 0.25, 1.7 + i * 0.25), a = V([-0.15, 0.2, 0][i], 0.06, 12.6 + i * 0.25), b = V([-0.2, 0.33, 0.07][i], 0.06, [10.8, 10.75, 10.5][i]); p.g.visible = on; stroll(p, a, b, inn, t); if (inn === 1) p.g.rotation.y = Math.PI + (i ? -0.25 : 0.3) - lerp(0, 2.6, ramp(t, 7.4, 8.2)) * (i === 2 ? 1 : 0); p.g.scale.setScalar(Math.max(0.01, [1.5, 1.5, 1.05][i] * hold(t, 0, 0.3, 10.2, 10.8))); p.armL.rotation.z = i === 1 ? -0.7 * hold(t, 2.4, 2.8, 9.6, 10) : 0; p.armR.rotation.z = i === 0 ? 0.7 * hold(t, 2.4, 2.8, 9.6, 10) : 0 })
      },
      idle(t) { keeper.head.rotation.y = 0.35 * Math.sin(t * 0.8); keeper.armR.rotation.z = 0.12 * Math.sin(t * 1.5) },
      focus: 0.29, look: [0.8, 0.5, -1.6], photo: 8.4,
    })
    every(() => { lamp.visible = night() > 0.3 })

    // ---------- Bislett: one oval, two seasons ----------
    const bislett = kit.live(root, -13.7, 0.02, -1.75), LONG = 0.5
    bislett.rotation.y = 0.26
    /** A point on an oval of radius r around the pitch, for k from 0 to 1, and the way it is heading there. */
    const lap = (k: number, r: number): [x: number, z: number, turn: number] => {
      const arc = Math.PI * r, all = 4 * LONG + 2 * arc; let s = (((k % 1) + 1) % 1) * all
      if (s < 2 * LONG) return [r, LONG - s, Math.PI]
      if ((s -= 2 * LONG) < arc) { const a = s / r; return [Math.cos(a) * r, -LONG - Math.sin(a) * r, Math.PI + a] }
      if ((s -= arc) < 2 * LONG) return [-r, -LONG + s, 0]
      const a = (s - 2 * LONG) / r; return [-Math.cos(a) * r, LONG + Math.sin(a) * r, a]
    }
    const oval = (r: number): P2[] => Array.from({ length: 48 }, (_, i) => { const [x, z] = lap(i / 48, r); return [x, z] })
    kit.area(bislett, '#cfc8ba', oval(1.3), { h: 0.03, soft: false }); kit.area(bislett, '#c9573c', oval(0.86), { h: 0.06, soft: false }); kit.area(bislett, '#6fb35a', oval(0.5), { h: 0.075, soft: false })
    for (const r of [0.59, 0.68, 0.77]) kit.tube(bislett, '#fbe9dd', oval(r).map(([x, z]): [number, number, number] => [x, 0.058, z]), 0.006, true)
    const seats = ['#d9d4c8', '#c9c3b5'], shirts = ['#d8573c', '#3b7ea1', '#e9b23b', '#ffffff', '#8a5a9e', '#5b9a63', '#ba1f33']
    const crowd = Array.from({ length: 12 }, () => kit.live(bislett))
    for (let i = 0; i < 48; i++) {
      const put = (r: number) => { const [x, z, turn] = lap((i + 0.5) / 48, r), g = kit.group(bislett, x, 0, z); g.rotation.y = turn; return g }
      const low = put(0.97), high = put(1.12), out = put(1.27)
      kit.box(low, seats[i % 2], 0.17, 0.16, 0.19); kit.box(high, seats[(i + 1) % 2], 0.17, 0.32, 0.2)
      // Outside: pale arches with light behind them, and a thin roof that floats over the top row.
      kit.box(out, '#e9e4d8', 0.1, 0.62, 0.21); kit.box(out, kit.window, 0.112, 0.3, 0.12, 0, 0.12, 0); kit.box(out, '#f6f4ee', 0.36, 0.03, 0.225, 0.08, 0.64, 0)
      for (const [r, y] of [[0.97, 0.2], [1.1, 0.36]]) { const [x, z] = lap((i + 0.3 + 0.4 * dice(i, y)) / 48, r), g = crowd[Math.floor(i / 4)]; kit.ball(g, shirts[(i * 3 + Math.round(y * 10)) % 7], 0.045, x, y, z, 0.055); kit.ball(g, ['#f0c09a', '#8a5a3c', '#e8b48c'][i % 3], 0.032, x, y + 0.075, z) }
    }
    for (const a of [-1, 1]) for (const b of [-1, 1]) { const x = a * 1.32, z = b * 1.25; kit.rod(bislett, '#8f8a80', [x, 0, z], [x, 1.45, z], 0.03); kit.box(bislett, kit.glow('#fff4d0', '#f4f1ea', 1.7), 0.28, 0.16, 0.05, x, 1.42, z).rotation.y = Math.atan2(-x, -z); kit.halo(bislett, '#fff0c8', 1.1, x, 1.5, z, { strength: 0.45 }) }
    const rink = kit.live(bislett); kit.area(rink, '#dff0f8', oval(0.86), { y: 0.02, h: 0.05, soft: false }); kit.area(rink, '#f7fbff', oval(0.5), { y: 0.02, h: 0.07, soft: false })
    const skate = ['#1d3a72', '#ba1f33'].map((coat) => { const p = kit.person(bislett, 0, 0, 0, { coat, trousers: coat, hat: coat, size: 0.85 }); p.g.rotation.order = 'YXZ'; return p })
    const sprint = [['#ba1f33', '#1d3a72', '#e8c98a'], ['#3fa27a', '#2f4f3a', '#2b2024'], ['#e9b23b', '#5a4a2a', '#1f1a22']].map(([coat, trousers, hair], i) => { const p = kit.person(bislett, 0, 0, 0, { coat, trousers, hair, skin: ['#f0c09a', '#8a5a3c', '#c98d62'][i], size: 0.88 }); p.g.rotation.order = 'YXZ'; return p })
    const marks = [0.14, 0.3, 0.46, 0.62, 0.78], fences = marks.map((k) => { const [x, z, turn] = lap(k, 0.68), g = kit.live(bislett, x, 0.06, z); g.rotation.y = turn; kit.box(g, '#ffffff', 0.32, 0.035, 0.02, 0, 0.11, 0); for (const s of [-0.13, 0.13]) kit.rod(g, '#33394a', [s, 0, 0], [s, 0.12, 0], 0.01); return g })
    const board46 = kit.live(bislett, 0, 0.5, 0); kit.sign(board46, '46.70', 0.5, 0, 0.5, 0.03, { bg: '#1c2230', ink: '#ffd24a', font: '900 96px Arial, sans-serif' }).rotation.y = 0; kit.rod(board46, '#33394a', [0, -0.45, 0], [0, 0.4, 0], 0.03)
    act('bislett', bislett, {
      seconds: 12,
      cues: [[0.2, () => sound.tune('88 91 95', { bpm: 420, voice: 'glass', vol: 0.05 })], ...[0.9, 1.5, 2.1, 2.7, 3.3].map((s): [number, () => void] => [s, () => sound.hiss({ from: 3200, to: 4600, dur: 0.4, vol: 0.08 })]), [4, () => sound.hiss({ from: 800, to: 300, dur: 0.8, vol: 0.12 })], [5.3, () => { sound.note(40, { voice: 'wood', vol: 0.35 }); sound.hiss({ from: 5000, to: 1500, dur: 0.12, vol: 0.25 }) }], ...marks.map((k): [number, () => void] => [5.4 + k * 3.9, () => sound.note(62 + Math.round(k * 12), { voice: 'wood', dur: 0.08, vol: 0.18 })]), [6.4, () => sound.hiss({ from: 500, to: 1500, dur: 2.9, vol: 0.13 })], [9.3, () => { sound.tune('67 72 76 79:3', { bpm: 330, voice: 'brass', vol: 0.09 }); sound.hiss({ from: 1500, to: 900, dur: 1.6, vol: 0.24 }); sparks.burst(bislett.localToWorld(V(0, 0.9, 0)), { n: 50, colors: ['#ba1f33', '#ffffff', '#1d3a72', '#ffd24a'], up: 2.4 }) }]],
      play(t) {
        const cold = hold(t, 0.1, 0.7, 3.8, 4.5), run = part(t, 5.3, 9.3), end = ramp(t, 11, 11.7)
        rink.visible = cold > 0.01; rink.position.y = -0.05 * (1 - cold)
        skate.forEach((p, i) => { const [x, z, turn] = lap(0.05 + 0.45 * i + Math.max(0, t - 0.5) * 0.3, 0.62 + 0.14 * i); size(p.g, 0.85 * hold(t, 0.4, 0.7, 3.6, 4)); const w = Math.sin(t * 6 + i * 2); p.g.position.set(x + 0.05 * w * Math.cos(turn), 0.07, z - 0.05 * w * Math.sin(turn)); p.g.rotation.set(0.75, turn, 0.18 * w); p.legL.rotation.x = -0.5 + 0.7 * w; p.legR.rotation.x = -0.5 - 0.7 * w; p.armL.rotation.set(1.1, 0, 0); p.armR.rotation.set(-0.9 * w, 0, 0) })
        fences.forEach((g, i) => size(g, pop(part(t, 4.4 + i * 0.1, 4.8 + i * 0.1)) * (t > 4.4 + i * 0.1 ? 1 : 0) * (1 - ramp(t, 10.8, 11.3))))
        sprint.forEach((p, i) => {
          const k = Math.min(1, run * (i ? 0.92 - 0.05 * i : 1)) * 0.93, [x, z, turn] = lap(k, 0.68 + (i ? [0, -0.1, 0.1][i] : 0)), jump = Math.max(0, ...marks.map((m) => 1 - ((k - m) / 0.035) ** 2)), going = run > 0 && run < 1
          size(p.g, 0.88 * hold(t, 4.5, 4.9, 20, 21) * (1 - end)); p.g.position.set(x, 0.06 + 0.17 * jump, z); p.g.rotation.set(going ? 0.22 : t < 5.3 ? 0.6 : 0, turn, 0)
          const s = Math.sin(t * 17 + i); p.legL.rotation.x = going ? lerp(s * 1, -1.5, jump) : 0; p.legR.rotation.x = going ? lerp(-s, 1, jump) : 0; p.armL.rotation.set(going ? -s * 1.1 : 0, 0, 0); p.armR.rotation.set(going ? s * 1.1 : 0, 0, 0)
          // Hands to the head: that cannot be right. It is.
          if (!i && run === 1) { const w = hold(t, 9.35, 9.6, 10.9, 11.2); p.armL.rotation.set(-0.4 * w, 0, -2.75 * w); p.armR.rotation.set(-0.4 * w, 0, 2.75 * w); p.g.position.y += 0.16 * Math.abs(Math.sin(t * 7)) * w }
        })
        size(board46, pop(part(t, 9.3, 9.8)) * (t > 9.3 ? 1 : 0) * (1 - end)); board46.rotation.y = -bislett.rotation.y + 0.17
        crowd.forEach((g, i) => (g.position.y = 0.07 * Math.max(0, Math.sin(t * 5 - (i / 12) * TAU)) * hold(t, 5.3, 6.4, 10.6, 11.4)))
      },
      idle(t) { crowd.forEach((g, i) => (g.position.y = 0.012 * Math.max(0, Math.sin(t * 2 + i * 1.7)))) },
      focus: 0.13, look: [0, 0.5, 0], photo: 9.8,
    })

    // ---------- Asbjørnsen in bronze ----------
    const AX = -6.35, AZ = -7.3, plinth = kit.live(root, AX, up(AX, AZ) - 0.03, AZ), bronze = '#5f7364', worn = '#8aa08c'
    plinth.rotation.y = 0.1; kit.box(plinth, '#a59d8d', 0.78, 0.6, 0.78, 0, -0.45, 0); kit.box(plinth, '#b9b2a4', 0.56, 0.42, 0.56, 0, 0.15, 0); kit.box(plinth, '#cfc8ba', 0.64, 0.06, 0.64, 0, 0.55, 0)
    const teller = kit.person(plinth, 0, 0.61, 0, { coat: bronze, trousers: bronze, skin: worn, hair: bronze, size: 1.6 }), book = kit.live(teller.armL, -0.02, -0.17, 0.06), quill = kit.live(teller.armR, 0.02, -0.16, 0.05)
    kit.lathe(teller.g, bronze, [[0, 0], [0.13, 0], [0.105, 0.14], [0.07, 0.26]], 0, 0.06, 0, 12); kit.ball(teller.head, bronze, 0.075, 0, 0.0, 0.03, 0.075, 0.06); kit.disk(teller.head, bronze, 0.13, 0.015, 0, 0.12, 0); kit.disk(teller.head, bronze, 0.085, 0.07, 0, 0.13, 0)
    kit.box(book, worn, 0.13, 0.015, 0.1); kit.rod(quill, worn, [0, 0, 0], [0.03, 0.12, 0], 0.008)
    const bush = kit.group(plinth, -0.95, up(AX - 0.95, AZ) - up(AX, AZ), 0.25); for (const [x, z, r] of [[0, 0, 0.3], [0.26, 0.12, 0.22], [-0.25, 0.1, 0.24]]) kit.ball(bush, '#4f8b4a', r, x, r * 0.7, z)
    const troll = kit.live(plinth, -0.95, bush.position.y, 0.05), nose = kit.live(troll, 0, 0.6, 0.1); kit.ball(troll, '#7f8a5f', 0.27, 0, 0.55, 0, 0.29); kit.ball(nose, '#a88a68', 0.08, 0, -0.06, 0.26, 0.09, 0.17); for (const s of [-1, 1]) { kit.ball(nose, '#fff6cf', 0.055, s * 0.1, 0.06, 0.15); kit.ball(nose, '#1f1a22', 0.026, s * 0.1, 0.06, 0.2); kit.ball(troll, '#7f8a5f', 0.08, s * 0.29, 0.58, 0, 0.11, 0.03) } for (let i = 0; i < 7; i++) kit.rod(troll, '#4a3b2c', [-0.18 + i * 0.06, 0.78, 0], [-0.26 + i * 0.087, 1.02 + 0.05 * (i % 2), -0.03], 0.03)
    const words46 = ['Æ', 'Ø', 'Å', 'É', 'Æ', 'Ø'].map((c, i) => { const g = kit.live(plinth); kit.sign(g, c, 0.2, 0, 0, 0, { bg: ['#fff6df', '#ffe3a0'][i % 2] }); return g })
    const sea = kit.live(plinth, 0.95, up(AX + 0.95, AZ + 0.5) - plinth.position.y + 0.06, 0.55), line2 = kit.live(plinth), star = kit.live(plinth); kit.disk(sea, kit.water('#1f5f86', '#7cc9d8'), 0.42, 0.05, 0, 0, 0, 0.42, 20); kit.disk(sea, '#8f8a80', 0.48, 0.5, 0, -0.48, 0, 0.48, 20); kit.rod(line2, '#e9dcc0', [0, 0, 0], [0, 1, 0], 0.012)
    kit.disk(star, '#e8553a', 0.09, 0.05, 0, -0.025, 0).rotation.x = Math.PI / 2; for (let i = 0; i < 11; i++) { const a = (i / 11) * TAU; kit.tube(star, i % 2 ? '#f0703f' : '#ffa04a', [[Math.cos(a) * 0.07, Math.sin(a) * 0.07, 0], [Math.cos(a + 0.1) * 0.25, Math.sin(a + 0.1) * 0.25, 0.03], [Math.cos(a - 0.05) * 0.42, Math.sin(a - 0.05) * 0.42, -0.02]], 0.024); kit.ball(star, kit.lit('#ffe45a'), 0.018, Math.cos(a) * 0.09, Math.sin(a) * 0.09, 0.04) }
    secret('asbjornsen', plinth, {
      seconds: 11,
      cues: [[0.3, () => sound.hiss({ from: 900, to: 1500, dur: 0.4, vol: 0.12 })], ...[1, 1.6, 2.2, 2.8].map((s, i): [number, () => void] => [s, () => sound.glide(110 + 14 * (i % 2), 86, { dur: 0.4, type: 'sawtooth', vol: 0.08 })]), ...Array.from({ length: 8 }, (_, i): [number, () => void] => [1.3 + i * 0.28, () => sound.hiss({ from: 4200, to: 3600, dur: 0.06, vol: 0.09 })]), [4.6, () => { sound.hiss({ from: 1500, to: 400, dur: 0.5, vol: 0.18 }); sound.glide(700, 200, { dur: 0.8, vol: 0.06 }) }], [6.6, () => { sound.hiss({ from: 700, to: 2200, dur: 0.5, vol: 0.2 }); sparks.burst(sea.getWorldPosition(V(0, 0, 0)), { n: 26, colors: ['#ffffff', '#7cc9d8'], up: 2.4 }) }], [7.2, () => { sound.tune('76 79 83 88:3', { bpm: 330, voice: 'glass' }); sparks.burst(plinth.localToWorld(V(0.1, 1.5, 0.4)), { n: 34, colors: ['#ffe45a', '#ffa04a', '#ffffff'], up: 1.2 }) }], [8.2, () => sound.glide(120, 170, { dur: 0.6, type: 'sawtooth', vol: 0.08 })]],
      play(t) {
        const peek = hold(t, 0.3, 0.8, 9.6, 10.2), note = hold(t, 0.9, 1.2, 3.8, 4.2), fishing = hold(t, 4.2, 4.6, 7, 7.3), show = hold(t, 7.1, 7.5, 9.6, 10.1)
        troll.visible = peek > 0.01; troll.position.y = bush.position.y - 0.75 * (1 - peek); troll.position.x = -0.95 + 0.12 * note; nose.rotation.x = 0.12 * Math.sin(t * 9) * note; troll.rotation.y = 0.9 * note - 0.1 + 0.9 * hold(t, 6.8, 7.2, 9.4, 9.8) * (1 - note)
        teller.g.rotation.y = -0.75 * note + 0.95 * fishing; teller.head.rotation.x = 0.25 * note; teller.armL.rotation.x = -1.25 * (1 - fishing) - 1.3 * fishing; teller.armR.rotation.x = -1.2 - 0.12 * Math.sin(t * 24) * note - 0.5 * hold(t, 6.4, 6.6, 6.9, 7.2); quill.visible = t < 4.2 || t > 10.2; book.visible = quill.visible
        words46.forEach((g, i) => { const s = 1.1 + i * 0.42, k = part(t, s, s + 0.9); g.visible = k > 0 && k < 1; g.position.set(lerp(-0.6, -0.12, k), lerp(0.85, 1.05, k) + 0.5 * hop(k, 0, 1), 0.45); g.scale.setScalar(Math.max(0.01, 1 - 0.7 * k)); g.rotation.z = 0.5 * Math.sin(t * 7 + i) })
        size(sea, hold(t, 4.1, 4.6, 7.6, 8.2)); const depth = lerp(0.6, 0, hold(t, 4.6, 5, 6.3, 6.6)); line2.visible = fishing > 0.5
        const from = V(0.28, 1.12, 0.3), to = V(sea.position.x, sea.position.y + depth * 0.4, sea.position.z); line2.position.copy(from); line2.scale.y = from.distanceTo(to); line2.quaternion.setFromUnitVectors(V(0, 1, 0), to.clone().sub(from).normalize())
        const rise = ramp(t, 6.6, 7.3), gone = ramp(t, 9.7, 10.2); star.visible = t > 6.55 && gone < 1; star.position.set(lerp(sea.position.x, 0, rise), lerp(sea.position.y, 1.17, rise) + 0.55 * hop(t, 6.6, 7.3), lerp(sea.position.z, 0.24, rise)); star.scale.setScalar(Math.max(0.01, lerp(0.35, 0.95, rise) * (1 - gone))); star.rotation.z = t * 0.9
        teller.armR.rotation.z = 1.9 * show; teller.armL.rotation.z = -1.9 * show
      },
      idle(t) { teller.head.rotation.y = 0.2 * Math.max(0, Math.sin(t * 0.5)); quill.rotation.z = 0.2 * Math.sin(t * 6) * (Math.sin(t * 0.6) > 0.4 ? 1 : 0) },
      focus: 0.12, look: [0, 0.8, 0.2], photo: 8,
    })

    // ---------- neighbours: Trinity church, and the square with the fountains ----------
    const trinity = kit.group(root, -0.55, 0, 14.95), clay = '#a8553d', copper = '#7fa99a'; trinity.scale.setScalar(0.95)
    kit.disk(trinity, clay, 0.78, 1.05, 0, 0, 0, 0.78, 8); kit.disk(trinity, '#8f4433', 0.83, 0.07, 0, 1.02, 0, 0.83, 8); kit.disk(trinity, clay, 0.5, 0.4, 0, 1.08, 0, 0.5, 8); kit.lathe(trinity, copper, [[0.55, 0], [0.5, 0.2], [0.33, 0.42], [0.1, 0.55], [0.06, 0.75], [0, 0.95]], 0, 1.46, 0, 8)
    for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * TAU, g = kit.group(trinity, Math.cos(a) * 0.72, 0, Math.sin(a) * 0.72); g.rotation.y = Math.PI / 2 - a; kit.box(g, kit.window, 0.16, 0.5, 0.05, 0, 0.32, 0) } for (const s of [-1, 1]) { kit.box(trinity, clay, 0.2, 1.4, 0.2, s * 0.42, 0, 0.66); kit.cone(trinity, copper, 0.17, 0.42, s * 0.42, 1.4, 0.66, 4).rotation.y = Math.PI / 4 } kit.box(trinity, '#5a3b2c', 0.26, 0.5, 0.06, 0, 0, 0.76)
    const square = kit.group(root, 9.15, 0, -11); square.rotation.y = 0.1; kit.box(square, '#d3c9b8', 1.9, 0.05, 2.3); const pale = kit.water('#4d9fb8', '#cdeef4')
    for (let i = 0; i < 3; i++) { kit.box(square, '#b9b2a4', 0.8, 0.26 - i * 0.07, 0.6, 0, 0.03, -0.62 + i * 0.62); kit.box(square, pale, 0.66, 0.02, 0.48, 0, 0.29 - i * 0.07, -0.62 + i * 0.62) }
    const spouts = [-0.62, 0, 0.62].map((z, i) => { const g = kit.live(square, 0, 0.3 - i * 0.07, z); for (const x of [-0.18, 0, 0.18]) kit.cone(g, '#e6f6fa', 0.035, 0.4, x, 0, 0, 6); return g })
    for (const [x, z] of [[-0.75, -0.9], [0.75, -0.9], [-0.75, 0.9], [0.75, 0.9]]) leafy(square, x, z, 0.7, 0.03); st.folk(square, 0.62, 0.05, 0.1, 3, -1.4, true); st.folk(square, 0.62, 0.05, 0.35, 6, -1.6, true); st.folk(square, -0.65, 0.05, 0.2, 2, 1)
    // Kuba, the lawn by the river, with whoever has the afternoon off.
    for (const [x, z, i] of [[12.7, -2.2, 1], [13.3, -2.6, 4], [12.7, -3.5, 2]]) { const g = kit.group(root, x, 0.03, z); g.rotation.y = i; kit.box(g, ['#c8553d', '#3b7ea1', '#e9b23b'][i % 3], 0.56, 0.014, 0.42); st.folk(g, -0.17, 0.01, 0, i, 1, true); st.folk(g, 0.18, 0.01, 0, i + 2, -1.2, true) }

    // ---------- traffic ----------
    const rails = pilestredet.c.getSpacedPoints(90); for (const s of [-0.1, 0.1]) kit.tube(root, '#6b6a6a', rails.filter((_, i) => i % 3 === 0).map((v, i, all): [number, number, number] => { const n = all[Math.min(all.length - 1, i + 1)], m = all[Math.max(0, i - 1)], l = Math.hypot(n.x - m.x, n.z - m.z); return [v.x - ((n.z - m.z) / l) * s, up(v.x, v.z) + 0.052, v.z + ((n.x - m.x) / l) * s] }), 0.012)
    const tram = [0, 1, 2].map((k) => { const g = vehicles.railcar(kit, kit.live(root), 'oslotram', { len: 0.64, h: 0.36, w: 0.28, nose: k === 0 ? 1 : k === 2 ? -1 : 0 }); if (k === 1) kit.rod(g, '#33394a', [0.15, 0.44, 0], [-0.05, 0.64, 0], 0.012); return g }), bus = st.bus()
    const motors = ([['#e9b23b', ullevaal, 0.7, 0.6], ['#3b7ea1', ullevaal, 0.5, 0.6], ['#f4f1ea', thranes, 0.45, 0.3], ['#c8553d', uelands, 0.55, 0.2], ['#5b9a63', uelands, 0.5, 0.7], ['#8a5a9e', sofies, 0.35, 0.4]] as const).map(([c, r, v, from], i) => ({ g: kit.car(root, c), r, v, from, back: i % 2 === 1 })), wheels = [st.cyclist(1), st.cyclist(4), st.cyclist(6)]
    const passers = strolls.map((o, i) => { const g = kit.live(root); st.folk(g, 0, 0, 0, i * 3 + 1, Math.PI / 2); return { ...o, g, i } })
    every((t) => {
      tram.forEach((g, k) => st.ride(g, pilestredet, ((t * 0.85 + 9) % (pilestredet.length + 6)) - k * 0.66, 0, false)); st.ride(bus, ullevaal, (t * 0.7 + 4) % (ullevaal.length + 5), 0.15)
      for (const { g, r, v, from, back } of motors) st.ride(g, r, (t * v + from * r.length) % (r.length + (r === ullevaal ? 5 : 2)), Math.min(0.15, r.width * 0.28), back, 0.85, 0.06) // as fast as the bus, or it drives through it
      wheels.forEach((g, i) => { const r = [ullevaal, thranes, pilestredet][i]; st.ride(g, r, (t * 0.45 + i * 6) % (r.length + 3), r === pilestredet ? 0.29 : 0.21, true, 1, 0.06) })
      for (const { g, r, side, from, span, i } of passers) { const u = (t * (0.2 + 0.04 * (i % 3)) + i * 1.7) % (span * 2), back = u > span; st.ride(g, r, back ? r.length - from - (span * 2 - u) : from + u, (r.width / 2 + 0.11) * side * (back ? -1 : 1), back, 1, 0.04 + 0.025 * Math.abs(Math.sin(t * 6 + i))); g.rotation.z = 0 }
      spouts.forEach((g, i) => (g.scale.y = 1 + 0.25 * Math.sin(t * 4 + i * 1.5)))
    })

    // ---------- a bandstand on the slope, and benches ----------
    const stand = kit.group(root, -6.1, up(-6.1, -5.3) - 0.05, -5.3); kit.disk(stand, '#b9b2a4', 0.72, 0.55, 0, -0.42, 0, 0.68, 8); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.39; kit.rod(stand, '#fffaf0', [Math.cos(a) * 0.58, 0.1, Math.sin(a) * 0.58], [Math.cos(a) * 0.58, 0.85, Math.sin(a) * 0.58], 0.03) } kit.cone(stand, '#6f8f88', 0.82, 0.42, 0, 0.84, 0, 8); kit.ball(stand, '#e2b04a', 0.06, 0, 1.28, 0)
    kit.cloud(root, -11, 6.5, -9, 1.2); const drift = kit.cloud(root, 9, 6.2, -9, 1); every((t) => { drift.position.x = 9 + Math.sin(t * 0.05) * 1.5 })
  },
})
